/**
 * devsecops — Chapter 4 — Dependencies and software composition analysis (SCA) / Chương 4 — Thư viện phụ thuộc và phân tích thành phần phần mềm (SCA)
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T20:05. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — Dependencies and software composition analysis (SCA)|||Chương 4 — Thư viện phụ thuộc và phân tích thành phần phần mềm (SCA)",
  description: "Phần lớn mã chạy trong ứng dụng không phải do bạn viết.",
  lessons: [
    {
      title: "4.1 — If you took Web Security: npm audit, Dependabot and malicious packages (recap)|||4.1 — Nếu đã học Bảo mật web: npm audit, Dependabot và gói độc (nhắc lại)",
      slug: "dso-4-1-neu-da-hoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhắc nhanh npm audit, Dependabot, gói độc rồi tự dựng cổng phụ thuộc có chính sách, ngoại lệ có hạn và thử một bản gói độc vô hại bằng npm thật trên registry giả.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Dependencies (SCA)</span>
<h2>npm audit only answers "is there a published advisory"; blocking, deferring or distrusting is your team's policy</h2>
<p class="lead">You already know how to run <code>npm audit</code>, enable Dependabot and what a malicious package is. This lesson recaps that in two minutes, then lets you see three gaps yourself: the alert count does not say what is urgent, audit knows nothing about a freshly published bad version, and a broken report can turn a gate green. You will build a dependency gate with rules and expiring exceptions.</p>

<h3>What you already learned, in two minutes</h3>
<p>A <strong>dependency</strong> is someone else's library that your project needs. <strong>SCA</strong> (Software Composition Analysis) checks that list of libraries. Think of checking the expiry date of every bought-in ingredient before cooking for a customer.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1 — npm audit</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">8.2 — Malicious and look-alike packages</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">8.3 — Dependabot, Renovate and SBOM</a>: an <strong>advisory</strong> is a public notice "package X, version Y has flaw Z"; a malicious package is deliberately harmful code, often under an easy-to-mistype name; Dependabot is GitHub's bot that opens pull requests (PRs) to upgrade versions. The same chapter argues for fewer dependencies in <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">lesson 8.4</a>.</p></div>
<div class="callout ok"><p>↪ Covered in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Legacy Code 6.2 — Checking libraries</a> (reading audit reports, measuring reachability on an old project, Maven and Dependency-Check) and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> (Dependabot alerts versus dependency review, workflow scanners).</p></div>
<p>None of that is taught again. This course goes further in three directions, and this lesson lays the ground for all three:</p>
<table><thead><tr><th>Direction</th><th>Question to answer</th><th>In depth in</th></tr></thead><tbody>
<tr><td>Prioritise by exploitability</td><td>Out of 30 alerts, which can an attacker really use?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a></td></tr>
<tr><td>Policy</td><td>What blocks a merge, who may let it through, until when?</td><td>this lesson, then <a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">lesson 4.5</a></td></tr>
<tr><td>Automated updates</td><td>How to upgrade steadily without pulling in a freshly poisoned version?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">lesson 4.4</a></td></tr>
</tbody></table>
<p>Comparing other scanners (OSV-Scanner, Snyk, Dependency-Check, Trivy) belongs to <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">lesson 4.2</a>.</p>

<h3>The map: three different risks, do not merge them</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Accidental flaw, published</div><div class="lz-nsub">The author made a mistake and an advisory exists. Example: Log4Shell (CVE-2021-44228) in Log4j. List-based scanners catch it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Planted code nobody knows yet</div><div class="lz-nsub">A new version of a familiar package has code injected. When just published there is no advisory, so list matching finds nothing.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Not what you think it is</div><div class="lz-nsub">A mistyped or fake name, or the same version number with different contents.</div></div></div>
</div>
<p>Two real incidents of type 2. On 29 March 2024, engineer Andres Freund reported a backdoor (a hidden way in) in released versions of <strong>xz/liblzma</strong> (CVE-2024-3094), found because SSH logins used unusual CPU. In December 2024 the <strong>Ultralytics</strong> package on PyPI (the Python package index) shipped malicious versions: according to PyPI's analysis, the attacker compromised a GitHub Actions workflow and then reached the publishing token; versions 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected and removed. Shared lesson: <strong>the right name and the right author can still deliver a malicious version</strong>.</p>

<h3>The dependency tree: you write four lines, the machine installs more</h3>
<p>A <strong>direct dependency</strong> is one you wrote in <code>package.json</code>. A <strong>transitive dependency</strong> is pulled in by your packages. The LabFlow sample app of this lesson:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">labflow-api</span><span class="lz-v">Your app.</span></div>
<div class="lz-layer"><span class="lz-k">Direct, production</span><span class="lz-v">demo-report, demo-upload, demo-color.</span></div>
<div class="lz-layer"><span class="lz-k">Transitive</span><span class="lz-v">demo-merge, pulled in by demo-report.</span></div>
<div class="lz-layer"><span class="lz-k">Development only</span><span class="lz-v">demo-testkit (devDependencies).</span></div>
</div>

<h3>The practice bench: real npm, fake package registry</h3>
<p>A <strong>registry</strong> is the server <code>npm</code> downloads packages from and asks for advisories. To try a malicious package without touching anyone, you run a fake registry on <code>127.0.0.1</code> (an address only your machine can reach). <strong>The npm commands are real; the package names, versions and <code>DEMO-2026-…</code> ids are made up.</strong> The fake registry keeps just two behaviours this lesson needs: serving package information (with publish dates) and answering the bulk audit path <code>/-/npm/v1/security/advisories/bulk</code> described in the npm docs. It skips login, signatures, the fallback audit path and nearly everything else of a real registry.</p>
<p>You need Node 22 or later and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Create an empty folder containing a folder <code>sca</code>, save the files below into <code>sca/</code> and always type commands in the parent folder. Outputs come from the authoring machine (macOS arm64, Node 26.8.1, npm 11.19.0). With another npm version the messages, and some behaviour, may differ.</p>
<p>File <code>sca/registry.mjs</code>:</p>
<pre><code class="language-javascript">// FAKE npm registry listening only on 127.0.0.1: packages, versions and advisories are made up for this lesson.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

export const PORT = 20350;
const URL_ = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
export const LAB = path.resolve('tmp/sca-lab');          // everything temporary lives here
export const APP = path.join(LAB, 'app');
const day = 24 * 60 * 60 * 1000;
const ago = (n) =&gt; new Date(Date.now() - n * day).toISOString();

// HARMLESS postinstall: only writes a trace file, no network calls
const HOOK = &#96;const fs = require('fs');
const t = process.env.FAKE_DEPLOY_TOKEN;
fs.writeFileSync(process.env.INIT_CWD + '/trace.txt',
  'postinstall ran; FAKE_DEPLOY_TOKEN ' + (t ? 'readable, length ' + t.length : 'not set') + '&#92;&#92;n');
&#96;;

// [name, version, age (days), dependencies, has install script?]
export const PKGS = [
  ['demo-report', '2.3.0', 400, { 'demo-merge': '^1.0.0' }],
  ['demo-merge', '1.0.0', 500],
  ['demo-merge', '1.0.1', 90],
  ['demo-upload', '3.1.0', 300],
  ['demo-upload', '4.0.0', 60],
  ['demo-testkit', '0.9.0', 200],
  ['demo-color', '1.4.2', 250],
  ['demo-color', '1.4.3', 1, {}, true],                  // the "bad" version, published yesterday
];

export const ADVISORIES = {
  'demo-merge': [adv(1, 'high', '&lt;1.0.1', 'DEMO-2026-0001 prototype pollution in merge()')],
  'demo-upload': [adv(2, 'moderate', '&lt;4.0.0', 'DEMO-2026-0002 path traversal in saveAs()')],
  'demo-testkit': [adv(3, 'critical', '&lt;=0.9.0', 'DEMO-2026-0003 command injection in runner')],
};
function adv(n, severity, range, title) {
  return { id: n, url: &#96;&#36;{URL_}/advisory/DEMO-2026-000&#36;{n}&#96;, title, severity, vulnerable_versions: range, cwe: [], cvss: { score: 0, vectorString: null } };
}

const run = (cmd, args, opt) =&gt; new Promise((ok) =&gt; {
  const p = spawn(cmd, args, opt); let s = '';
  p.stdout.on('data', (d) =&gt; (s += d)); p.stderr.on('data', (d) =&gt; (s += d));
  p.on('close', (code) =&gt; ok({ code, text: s.trimEnd() }));
});

// Isolated npm environment: does not read ~/.npmrc, own cache, talks only to the fake registry
export function npm(args, cwd = APP, extra = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =&gt; !k.toLowerCase().startsWith('npm_')));
  Object.assign(env, {
    npm_config_userconfig: path.join(LAB, 'empty-userrc'), npm_config_globalconfig: path.join(LAB, 'empty-globalrc'),
    npm_config_cache: path.join(LAB, 'cache'), npm_config_registry: URL_ + '/',
    npm_config_update_notifier: 'false', npm_config_fund: 'false', npm_config_color: 'false',
  }, extra);
  return run('npm', args, { cwd, env });
}

export async function pack(name, version, deps = {}, hook = false, body = '') {
  const dir = path.join(LAB, 'src', &#96;&#36;{name}-&#36;{version}&#96;);
  fs.mkdirSync(dir, { recursive: true });
  const pj = { name, version, main: 'index.js', dependencies: deps, ...(hook &amp;&amp; { scripts: { postinstall: 'node hook.js' } }) };
  fs.writeFileSync(&#96;&#36;{dir}/package.json&#96;, JSON.stringify(pj));
  fs.writeFileSync(&#96;&#36;{dir}/index.js&#96;, &#96;module.exports = '&#36;{name}@&#36;{version}';&#36;{body}&#92;n&#96;);
  if (hook) fs.writeFileSync(&#96;&#36;{dir}/hook.js&#96;, HOOK);
  fs.mkdirSync(path.join(LAB, 'tar'), { recursive: true });
  await npm(['pack', '--pack-destination', path.join(LAB, 'tar')], dir);
  return pj;
}

// hide: versions "not yet published" at that moment
export async function start({ publishBad = false, hide = [] } = {}) {
  const meta = {};
  for (const [name, version, age, deps, hook] of PKGS) {
    if (hide.includes(&#96;&#36;{name}@&#36;{version}&#96;) || (hook &amp;&amp; !publishBad)) continue;
    const pj = await pack(name, version, deps, hook);
    const buf = fs.readFileSync(path.join(LAB, 'tar', &#96;&#36;{name}-&#36;{version}.tgz&#96;));
    const m = (meta[name] ??= { name, 'dist-tags': {}, versions: {}, time: { created: ago(age), modified: ago(age) } });
    m.versions[version] = { ...pj, ...(hook &amp;&amp; { hasInstallScript: true }), dist: {
      tarball: &#96;&#36;{URL_}/tar/&#36;{name}-&#36;{version}.tgz&#96;,
      integrity: 'sha512-' + crypto.createHash('sha512').update(buf).digest('base64'),
    } };
    m.time[version] = m.time.modified = ago(age);
    m['dist-tags'].latest = version;
  }
  const server = http.createServer((req, res) =&gt; {
    const send = (code, body) =&gt; { res.writeHead(code, { connection: 'close', 'cache-control': 'no-cache' }); res.end(body); };
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; {
      if (req.url === '/-/npm/v1/security/advisories/bulk') {
        let b = Buffer.concat(chunks);
        if (req.headers['content-encoding'] === 'gzip') b = zlib.gunzipSync(b);
        const asked = JSON.parse(b);                      // { package name: [versions] }
        return send(200, JSON.stringify(Object.fromEntries(Object.keys(asked).filter((n) =&gt; ADVISORIES[n]).map((n) =&gt; [n, ADVISORIES[n]]))));
      }
      const tar = req.url.match(/^&#92;/tar&#92;/([&#92;w.-]+&#92;.tgz)$/);
      if (tar) return send(200, fs.readFileSync(path.join(LAB, 'tar', tar[1])));
      const m = meta[decodeURIComponent(req.url.slice(1).split('?')[0])];
      return m ? send(200, JSON.stringify(m)) : send(404, '{}');
    });
  });
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  const timer = setTimeout(() =&gt; process.exit(2), 60000);   // never hangs
  return () =&gt; { clearTimeout(timer); server.closeAllConnections(); server.close(); };
}

export async function show(args, extra, keep = () =&gt; true) {
  console.log('$ npm ' + args.join(' '));
  const r = await npm(args, APP, extra);
  const text = r.text.replaceAll(LAB + '/', '').split('&#92;n').filter(keep).join('&#92;n');
  if (text) console.log(text);
  console.log(&#96;[exit &#36;{r.code}]&#96;);
  return r;
}</code></pre>
<div class="callout warn"><p>The install script of the "malicious" package only writes a <code>trace.txt</code> file and reads a fake variable. Do not turn it into something that sends data over the network, and never publish test packages to a public registry.</p></div>

<h3>Step 1: install and read the lockfile</h3>
<p>The <strong>lockfile</strong> (<code>package-lock.json</code>) records the exact version, download address and <strong>integrity</strong> (a hash of the package file: change one byte and the hash changes) of every installed package. It is the receipt naming the exact batch you received, while <code>^2.3.0</code> in <code>package.json</code> only means "any 2.x from 2.3.0 up".</p>
<p><code>sca/01-install.mjs</code>:</p>
<pre><code class="language-javascript">// Build the LabFlow sample app from scratch and install it with REAL npm (fake registry).
import fs from 'node:fs';
import { start, show, LAB, APP } from './registry.mjs';

console.log('MÔ PHỎNG registry (không phải registry npm thật) trên 127.0.0.1 — đường audit theo docs.npmjs.com/cli/v11/commands/npm-audit');
console.log('npm là thật; gói, phiên bản và tư vấn DEMO-* là bịa.&#92;n');
fs.rmSync(LAB, { recursive: true, force: true });
fs.mkdirSync(APP, { recursive: true });
fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, JSON.stringify({
  name: 'labflow-api', version: '1.0.0', private: true,
  dependencies: { 'demo-report': '^2.3.0', 'demo-upload': '^3.1.0', 'demo-color': '^1.4.0' },
  devDependencies: { 'demo-testkit': '^0.9.0' },
}, null, 2) + '&#92;n');
// the lockfile was created "long ago": the demo-merge 1.0.1 fix was not out yet
const stop = await start({ hide: ['demo-merge@1.0.1'] });
try {
  await show(['install', '--no-audit']);
  await show(['ls', '--all'], {}, (l) =&gt; !l.startsWith('labflow-api@'));
  const lock = JSON.parse(fs.readFileSync(&#96;&#36;{APP}/package-lock.json&#96;, 'utf8'));
  const e = lock.packages['node_modules/demo-merge'];
  console.log('&#92;npackage-lock.json → node_modules/demo-merge');
  console.log('  version  :', e.version);
  console.log('  resolved :', e.resolved);
  console.log('  integrity:', e.integrity.slice(0, 40) + '…');
  fs.copyFileSync(&#96;&#36;{APP}/package-lock.json&#96;, &#96;&#36;{LAB}/lock.before.json&#96;);
  fs.copyFileSync(&#96;&#36;{APP}/package.json&#96;, &#96;&#36;{LAB}/package.before.json&#96;);
} finally { stop(); }</code></pre>
<pre><code class="language-bash">node sca/01-install.mjs</code></pre>
<div class="out">MÔ PHỎNG registry (không phải registry npm thật) trên 127.0.0.1 — đường audit theo docs.npmjs.com/cli/v11/commands/npm-audit
npm là thật; gói, phiên bản và tư vấn DEMO-* là bịa.

$ npm install --no-audit

added 5 packages in 170ms
[exit 0]
$ npm ls --all
├── demo-color@1.4.2
├─┬ demo-report@2.3.0
│ └── demo-merge@1.0.0
├── demo-testkit@0.9.0
└── demo-upload@3.1.0
[exit 0]

package-lock.json → node_modules/demo-merge
  version  : 1.0.0
  resolved : http://127.0.0.1:20350/tar/demo-merge-1.0.0.tgz
  integrity: sha512-1VUFPalnVSe/7EUJYBTQyv26gLn6AHdYH…</div>
<p><code>demo-merge</code> sits at 1.0.0: the lockfile was created before the fix came out, and it stays that way until someone upgrades on purpose.</p>

<h3>Step 2: audit, and three different numbers from one project</h3>
<p>According to the npm docs, <code>npm audit</code> sends the names and versions in your tree to the default registry and receives advisories. <code>--omit=dev</code> leaves out development-only dependencies. <code>--audit-level</code> <strong>only changes the threshold at which the command fails</strong>; it does not filter the report.</p>
<p><code>sca/02-audit.mjs</code>:</p>
<pre><code class="language-javascript">// REAL npm audit reading advisories from the fake registry.
import { start, show } from './registry.mjs';
const stop = await start();
try {
  await show(['audit']);
  console.log('&#92;n--- only what goes to production ---');
  await show(['audit', '--omit=dev'], {}, (l) =&gt; /severity|vulnerabilit|^demo-/.test(l));
  console.log('&#92;n--- same report, different failure threshold ---');
  for (const level of ['moderate', 'high', 'critical']) {
    await show(['audit', '--omit=dev', &#96;--audit-level=&#36;{level}&#96;], {}, (l) =&gt; /vulnerabilities/.test(l));
  }
} finally { stop(); }</code></pre>
<div class="out">$ npm audit
# npm audit report

demo-merge  1.0.0
Severity: high
DEMO-2026-0001 prototype pollution in merge() - http://127.0.0.1:20350/advisory/DEMO-2026-0001
fix available via &#96;npm audit fix&#96;
node_modules/demo-merge

demo-testkit  *
Severity: critical
DEMO-2026-0003 command injection in runner - http://127.0.0.1:20350/advisory/DEMO-2026-0003
No fix available
node_modules/demo-testkit

demo-upload  3.1.0
Severity: moderate
DEMO-2026-0002 path traversal in saveAs() - http://127.0.0.1:20350/advisory/DEMO-2026-0002
fix available via &#96;npm audit fix --force&#96;
Will install demo-upload@4.0.0, which is a breaking change
node_modules/demo-upload

3 vulnerabilities (1 moderate, 1 high, 1 critical)

To address issues that do not require attention, run:
  npm audit fix

To address all issues possible (including breaking changes), run:
  npm audit fix --force

Some issues need review, and may require choosing
a different dependency.
[exit 1]

--- only what goes to production ---
$ npm audit --omit=dev
demo-merge  1.0.0
demo-upload  3.1.0
2 vulnerabilities (1 moderate, 1 high)
[exit 1]

--- same report, different failure threshold ---
$ npm audit --omit=dev --audit-level=moderate
2 vulnerabilities (1 moderate, 1 high)
[exit 1]
$ npm audit --omit=dev --audit-level=high
2 vulnerabilities (1 moderate, 1 high)
[exit 1]
$ npm audit --omit=dev --audit-level=critical
2 vulnerabilities (1 moderate, 1 high)
[exit 0]</div>
<p>Three things to notice. One: three alerts, but only two travel to production. Two: with the same report, <code>--audit-level=critical</code> gives exit code 0 (the number a command returns; 0 means pass) although a high one remains. Three: the loudest <code>critical</code> line is in a test tool.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "set --audit-level=critical so CI is less red".</strong> The gate is green, the report still has a high, and nowhere is it written that the team chose to ignore it. To defer, defer one advisory at a time, with a named owner and an expiry date, as in the policy gate below.</p></div>

<h3>Step 3: why is it there, and how far can it be fixed</h3>
<p><code>sca/03-fix.mjs</code> uses <code>npm explain</code> (ask "who pulled this package in") and then <code>npm audit fix</code>:</p>
<pre><code class="language-javascript">// Why it is there, fix what fits in the version range, and see what remains.
import fs from 'node:fs';
import { start, show, npm, LAB } from './registry.mjs';
const stop = await start();
try {
  await show(['explain', 'demo-merge']);
  console.log('');
  fs.writeFileSync(&#96;&#36;{LAB}/audit.before.json&#96;, (await npm(['audit', '--json'])).text);   // for the policy step
  fs.copyFileSync(&#96;&#36;{LAB}/app/package-lock.json&#96;, &#96;&#36;{LAB}/lock.before-fix.json&#96;);
  await show(['audit', 'fix']);
  console.log('');
  await show(['ls', 'demo-merge', 'demo-upload'], {}, (l) =&gt; !l.startsWith('labflow-api@'));
} finally { stop(); }</code></pre>
<div class="out">$ npm explain demo-merge
demo-merge@1.0.0
node_modules/demo-merge
  demo-merge@"^1.0.0" from demo-report@2.3.0
  node_modules/demo-report
    demo-report@"^2.3.0" from the root project
[exit 0]

$ npm audit fix

changed 1 package, and audited 6 packages in 191ms

# npm audit report

demo-testkit  *
Severity: critical
DEMO-2026-0003 command injection in runner - http://127.0.0.1:20350/advisory/DEMO-2026-0003
No fix available
node_modules/demo-testkit

demo-upload  3.1.0
Severity: moderate
DEMO-2026-0002 path traversal in saveAs() - http://127.0.0.1:20350/advisory/DEMO-2026-0002
fix available via &#96;npm audit fix --force&#96;
Will install demo-upload@4.0.0, which is a breaking change
node_modules/demo-upload

2 vulnerabilities (1 moderate, 1 critical)

To address all issues possible (including breaking changes), run:
  npm audit fix --force

Some issues need review, and may require choosing
a different dependency.
[exit 1]

$ npm ls demo-merge demo-upload
├─┬ demo-report@2.3.0
│ └── demo-merge@1.0.1
└── demo-upload@3.1.0
[exit 0]</div>
<p><code>demo-merge</code> got fixed because 1.0.1 is inside the <code>^1.0.0</code> range that <code>demo-report</code> accepts. <code>demo-upload</code> is only fixed in 4.0.0: a <strong>major</strong> jump (the first version number, signalling possible breakage). <code>--force</code> lets npm install outside your stated range; the npm docs advise against it unless you know exactly what you want. <code>demo-testkit</code> has no fix at all. Two alerts remain that no command will "fix for you": that is where a person has to decide.</p>

<h3>Further 1: from a number to a decision (priority and policy)</h3>
<p><strong>CVSS</strong> scores how severe a vulnerability is in general. It does not know whether your app calls the faulty function. <strong>Reachability</strong> is that question. A <strong>policy</strong> is a written rule a machine applies the same way to everyone. Think of an emergency room: patients are seen by who is really in danger, not by arrival order.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does it ship?</span><span class="lz-d">Only in devDependencies: record the debt, do not block yet.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Cheap fix?</span><span class="lz-d">A fix inside the version range means block: there is no reason to wait.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Reachable?</span><span class="lz-d">A "no" needs evidence. Unchecked counts as "yes".</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Who allows waiting?</span><span class="lz-d">An exception covers one advisory, with an owner and an expiry date. Expired means blocked again.</span></div>
</div>
<p><code>sca/gate.mjs</code> is those four questions as code. The triage sheet <code>triage.json</code> is filled in by a person. Each ticket is keyed by <strong>the package name and the URL of exactly one advisory</strong>:</p>
<pre><code class="language-json">{
  "demo-upload": {
    "http://127.0.0.1:20350/advisory/DEMO-2026-0002": {
      "reachable": "yes",
      "owner": "cuong",
      "ticket": "LAB-201",
      "until": "2026-12-23"
    }
  }
}</code></pre>
<p>Why not key it by package name alone? Say you defer a moderate flaw in <code>demo-upload</code>. Next week the same package gets a critical advisory, also with no in-range fix. With a per-package ticket the new flaw automatically rides on the old deferral, or hides behind the old "not reachable" evidence, although nobody has read it. Evidence about the <code>saveAs()</code> function says nothing about a different flaw.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Report</span><span class="lz-t">demo-upload</span><span class="lz-d">The via array holds each advisory, with its url and severity.</span></div>
<div class="lz-step"><span class="lz-k">DEMO-2026-0002</span><span class="lz-t">Ticket for this URL</span><span class="lz-d">The ticket applies: REPORT while it is in date.</span></div>
<div class="lz-step"><span class="lz-k">DEMO-2026-0004</span><span class="lz-t">No ticket yet</span><span class="lz-d">Counts as unchecked: moderate or higher means BLOCK.</span></div>
</div>
<p>In npm's report an <em>object</em> entry of <code>via</code> is an advisory. A <em>string</em> entry is the name of a flawed child package, so the gate follows it to the root advisory, and the ticket goes under that child's name. For real advisories the key is the URL in the report, usually of the form <code>https://github.com/advisories/GHSA-…</code>.</p>
<pre><code class="language-javascript">// Policy gate: reads the &#96;npm audit --json&#96; report, the lockfile, the rules and the triage sheet.
import fs from 'node:fs';

const [auditFile, lockFile, triageFile, today] = process.argv.slice(2);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const audit = read(auditFile), lock = read(lockFile), triage = read(triageFile);
const RANK = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
let blocked = 0;

if (!audit.vulnerabilities) {                          // no report must NOT mean green
  console.log('ERROR no audit report: ' + (audit.message ?? 'unknown'));
  process.exit(2);
}

// via: an object entry is an advisory; a string entry names a flawed child package, follow it to the root
function advisories(name, seen = new Set()) {
  if (seen.has(name)) return [];
  seen.add(name);
  return (audit.vulnerabilities[name]?.via ?? []).flatMap((x) =&gt; typeof x === 'string' ? advisories(x, seen) : [x]);
}

function decide(a, devOnly, fix) {
  const t = triage[a.name]?.[a.url] ?? {};              // tickets are keyed by PACKAGE + ADVISORY URL
  const reach = t.reachable ?? 'unknown';               // nobody checked = treat as reachable
  const excused = t.until &gt;= today &amp;&amp; t.owner;
  if (devOnly) return ['REPORT', reach, 'dev only'];
  if (fix === 'in-range') return ['BLOCK', reach, 'cheap fix exists'];
  if (reach === 'no' &amp;&amp; t.evidence) return ['REPORT', reach, 'not reachable: ' + t.evidence];
  if (excused) return ['REPORT', reach, &#96;exception by &#36;{t.owner} until &#36;{t.until}&#96;];
  if (RANK[a.severity] &lt; RANK.moderate) return ['REPORT', reach, 'low severity'];
  return ['BLOCK', reach, t.until ? &#96;exception expired &#36;{t.until}&#96; : 'no ticket for this advisory'];
}

for (const [name, v] of Object.entries(audit.vulnerabilities)) {
  const devOnly = v.nodes.every((n) =&gt; lock.packages[n]?.dev === true);
  const fix = v.fixAvailable === true ? 'in-range' : !v.fixAvailable ? 'none'
    : v.fixAvailable.isSemVerMajor ? 'major' : 'out-of-range';
  const found = advisories(name);
  if (!found.length) {                                  // unknown flaw: do not let it through
    blocked++;
    console.log(&#96;BLOCK  &#36;{name} no advisory listed in the report&#96;);
  }
  for (const a of found) {
    const [verdict, reach, why] = decide(a, devOnly, fix);
    if (verdict === 'BLOCK') blocked++;
    const id = a.url.split('/').pop();
    console.log(&#96;&#36;{verdict.padEnd(6)} &#36;{name.padEnd(12)} &#36;{id} &#36;{a.severity.padEnd(8)} fix=&#36;{fix.padEnd(8)} reach=&#36;{reach.padEnd(7)} &#36;{why}&#96;);
  }
}
console.log(&#96;=&gt; &#36;{blocked} blocking&#96;);
process.exitCode = blocked ? 1 : 0;</code></pre>
<p>The <code>fix=</code> column reads the <code>fixAvailable</code> field. In the npm 11.19.0 source there are four cases:</p>
<table><thead><tr><th>fixAvailable</th><th>Gate prints</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>true</code></td><td><code>in-range</code></td><td>Fixable without <code>--force</code>.</td></tr>
<tr><td>object, <code>isSemVerMajor: true</code></td><td><code>major</code></td><td>A direct dependency must move outside its stated range, and it is a major version: likely to break code.</td></tr>
<tr><td>object, <code>isSemVerMajor: false</code></td><td><code>out-of-range</code></td><td>Also outside the stated range, but not a major. For example you pinned exactly <code>3.1.0</code> and the fix is in <code>3.1.1</code>.</td></tr>
<tr><td><code>false</code></td><td><code>none</code></td><td>npm found no way to fix it.</td></tr>
</tbody></table>
<p><code>sca/11-out-of-range.mjs</code> builds exactly the third case (run after step 1):</p>
<pre><code class="language-javascript">// A fix OUTSIDE the stated range that is NOT a major: pinned to 3.1.0, fixed in 3.1.1.
import fs from 'node:fs';
import { start, npm, LAB, PKGS, ADVISORIES } from './registry.mjs';

const dir = &#96;&#36;{LAB}/pinned&#96;;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/package.json&#96;, JSON.stringify({ name: 'pinned', version: '1.0.0', private: true, dependencies: { 'demo-upload': '3.1.0' } }));
PKGS.push(['demo-upload', '3.1.1', 10]);
ADVISORIES['demo-upload'][0].vulnerable_versions = '&lt;3.1.1';
const stop = await start();
try {
  await npm(['install', '--no-audit'], dir);
  console.log((await npm(['audit'], dir)).text.split('&#92;n').filter((l) =&gt; /fix available|Will install/.test(l)).join('&#92;n'));
  const report = JSON.parse((await npm(['audit', '--json'], dir)).text);
  console.log('fixAvailable:', JSON.stringify(report.vulnerabilities['demo-upload'].fixAvailable));
} finally { stop(); }</code></pre>
<div class="out">fix available via &#96;npm audit fix --force&#96;
Will install demo-upload@3.1.1, which is outside the stated dependency range
fixAvailable: {"name":"demo-upload","version":"3.1.1","isSemVerMajor":false}</div>
<p>"Out of range" still needs someone to edit <code>package.json</code> (or use <code>--force</code>) and run the tests, so the gate does not count it as a cheap fix. A non-major is usually easier to take, but it still has to be tried.</p>
<p><code>sca/04-gate.mjs</code> runs the gate on npm's real JSON report, before and after <code>audit fix</code> (run after steps 1 and 3). The date is a parameter so you can fast-forward time:</p>
<pre><code class="language-javascript">// Run the policy gate on npm's real report, four situations.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { LAB, APP, PORT, ADVISORIES, start, npm } from './registry.mjs';

const gate = import.meta.dirname + '/gate.mjs';
const run = (title, args) =&gt; {
  console.log(&#96;--- &#36;{title} ---&#96;);
  const r = spawnSync(process.execPath, [gate, ...args], { encoding: 'utf8', cwd: LAB });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;[exit &#36;{r.status}]&#92;n&#96;);
};
const url = (id) =&gt; &#96;http://127.0.0.1:&#36;{PORT}/advisory/&#36;{id}&#96;;
const exception = { 'demo-upload': { [url('DEMO-2026-0002')]: { reachable: 'yes', owner: 'cuong', ticket: 'LAB-201', until: '2026-12-23' } } };
fs.writeFileSync(&#96;&#36;{LAB}/triage.empty.json&#96;, '{}&#92;n');
fs.writeFileSync(&#96;&#36;{LAB}/triage.json&#96;, JSON.stringify(exception, null, 2) + '&#92;n');

const stop = await start();
try {
  fs.writeFileSync(&#96;&#36;{LAB}/audit.after.json&#96;, (await npm(['audit', '--json'], APP)).text);
  // a NEW critical advisory on the very package that was deferred
  ADVISORIES['demo-upload'].push({ ...ADVISORIES['demo-upload'][0], id: 4, url: url('DEMO-2026-0004'),
    severity: 'critical', title: 'DEMO-2026-0004 remote code execution in saveAs()' });
  fs.writeFileSync(&#96;&#36;{LAB}/audit.new.json&#96;, (await npm(['audit', '--json'], APP)).text);
} finally { stop(); }
run('before &#96;npm audit fix&#96;, nobody triaged', ['audit.before.json', 'lock.before-fix.json', 'triage.empty.json', '2026-12-09']);
run('after fix, exception for demo-upload', ['audit.after.json', 'app/package-lock.json', 'triage.json', '2026-12-09']);
run('same files, two months later', ['audit.after.json', 'app/package-lock.json', 'triage.json', '2027-02-09']);
run('a new advisory on demo-upload, same ticket', ['audit.new.json', 'app/package-lock.json', 'triage.json', '2026-12-09']);</code></pre>
<div class="out">--- before &#96;npm audit fix&#96;, nobody triaged ---
BLOCK  demo-merge   DEMO-2026-0001 high     fix=in-range reach=unknown cheap fix exists
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
BLOCK  demo-upload  DEMO-2026-0002 moderate fix=major    reach=unknown no ticket for this advisory
=&gt; 2 blocking
[exit 1]

--- after fix, exception for demo-upload ---
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
REPORT demo-upload  DEMO-2026-0002 moderate fix=major    reach=yes     exception by cuong until 2026-12-23
=&gt; 0 blocking
[exit 0]

--- same files, two months later ---
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
BLOCK  demo-upload  DEMO-2026-0002 moderate fix=major    reach=yes     exception expired 2026-12-23
=&gt; 1 blocking
[exit 1]

--- a new advisory on demo-upload, same ticket ---
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
REPORT demo-upload  DEMO-2026-0002 moderate fix=major    reach=yes     exception by cuong until 2026-12-23
BLOCK  demo-upload  DEMO-2026-0004 critical fix=major    reach=unknown no ticket for this advisory
=&gt; 1 blocking
[exit 1]</div>
<p>In the third run nobody changed a line of code, yet the gate is red: the exception expired. That is the difference between <em>deferring</em> and <em>forgetting</em>. In the fourth run a new critical advisory appears on the very package that was deferred: the old flaw stays <code>REPORT</code>, the new one is <code>BLOCK</code> because nobody has read it.</p>
<div class="callout warn"><p><code>REPORT demo-testkit critical</code> does not mean harmless. Development dependencies still run on your machine and on the CI runner (the machine running the pipeline), where secrets may be present. "Dev does not block" is this lesson's choice, and your team must write down that it chose it. The rule also ignores EPSS and KEV (two sources telling which vulnerabilities are likely or actually exploited), covered in <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a>.</p></div>

<h3>Further 2: a freshly published bad version that audit knows nothing about</h3>
<p><strong>postinstall</strong> is a script inside a package that npm may run right at install time, before your app calls a single line. Think of buying flat-pack furniture: the delivery person lets themselves in to assemble it, and can see everything on your table while doing so.</p>
<p>Situation: <code>demo-color</code> 1.4.3 was published "yesterday" with an install script. <code>package.json</code> says <code>^1.4.0</code>, so it is inside the allowed range. <code>sca/05-malicious.mjs</code> tries six ways (run after step 1):</p>
<pre><code class="language-javascript">// A familiar package suddenly ships a version with an install script. HARMLESS here: it only writes a trace file.
import fs from 'node:fs';
import { start, show, APP, LAB } from './registry.mjs';

const stop = await start({ publishBad: true });         // 1.4.3 was published "yesterday"
const good = fs.readFileSync(&#96;&#36;{APP}/package-lock.json&#96;);
const env = { FAKE_DEPLOY_TOKEN: 'x'.repeat(40) };      // stands for a secret present in the CI environment
const state = () =&gt; {
  const v = JSON.parse(fs.readFileSync(&#96;&#36;{APP}/node_modules/demo-color/package.json&#96;)).version;
  const trace = fs.existsSync(&#96;&#36;{APP}/trace.txt&#96;) ? fs.readFileSync(&#96;&#36;{APP}/trace.txt&#96;, 'utf8').trim() : 'no trace file';
  console.log(&#96;   =&gt; demo-color &#36;{v} | &#36;{trace}&#92;n&#96;);
};
const reset = () =&gt; {
  fs.writeFileSync(&#96;&#36;{APP}/package-lock.json&#96;, good);
  fs.rmSync(&#96;&#36;{APP}/node_modules&#96;, { recursive: true, force: true });
  fs.rmSync(&#96;&#36;{APP}/trace.txt&#96;, { force: true });
};
const quiet = (l) =&gt; !/^$/.test(l);
try {
  console.log('A. install exactly what the lockfile says');
  reset(); await show(['ci', '--no-audit'], env, quiet); state();
  console.log('B. ask for newer versions');
  await show(['update', 'demo-color', '--no-audit'], env, quiet); state();
  console.log('C. what does audit say about it?');
  await show(['audit', '--omit=dev'], env, (l) =&gt; /^demo-|vulnerabilit/.test(l)); console.log('');
  console.log('D. same update, but refuse versions younger than 7 days');
  reset(); await show(['update', 'demo-color', '--no-audit', '--min-release-age=7'], env, quiet); state();
  console.log('E. same update, scripts switched off');
  reset(); await show(['update', 'demo-color', '--no-audit', '--ignore-scripts'], env, quiet); state();
  console.log('F. make an unreviewed install script a hard error');
  reset(); await show(['update', 'demo-color', '--no-audit', '--strict-allow-scripts'], env, quiet);
} finally {
  reset(); stop();
}</code></pre>
<div class="out">A. install exactly what the lockfile says
$ npm ci --no-audit
added 5 packages in 156ms
[exit 0]
   =&gt; demo-color 1.4.2 | no trace file

B. ask for newer versions
$ npm update demo-color --no-audit
changed 1 package in 223ms
npm warn install-scripts 1 package has install scripts not yet covered by allowScripts:
npm warn install-scripts   demo-color@1.4.3 (postinstall: node hook.js)
npm warn install-scripts
npm warn install-scripts Run &#96;npm install-scripts ls&#96; to review, or &#96;npm install-scripts approve &lt;pkg&gt;&#96; to allow.
[exit 0]
   =&gt; demo-color 1.4.3 | postinstall ran; FAKE_DEPLOY_TOKEN readable, length 40

C. what does audit say about it?
$ npm audit --omit=dev
demo-upload  3.1.0
1 moderate severity vulnerability
[exit 1]

D. same update, but refuse versions younger than 7 days
$ npm update demo-color --no-audit --min-release-age=7
added 5 packages in 159ms
[exit 0]
   =&gt; demo-color 1.4.2 | no trace file

E. same update, scripts switched off
$ npm update demo-color --no-audit --ignore-scripts
added 5 packages in 161ms
[exit 0]
   =&gt; demo-color 1.4.3 | no trace file

F. make an unreviewed install script a hard error
$ npm update demo-color --no-audit --strict-allow-scripts
npm error code ESTRICTALLOWSCRIPTS
npm error --strict-allow-scripts: 1 package(s) have install scripts not covered by allowScripts:
npm error   demo-color@1.4.3 (postinstall: node hook.js)
npm error Approve them with &#96;npm install-scripts approve&#96;, deny them with &#96;npm install-scripts deny&#96;, or bypass this check with &#96;--dangerously-allow-all-scripts&#96;.
npm error A complete log of this run can be found in: cache/_logs/2026-12-08T18_26_21_335Z-debug-0.log
[exit 1]</div>
<table><thead><tr><th>Run</th><th>What happened on the authoring machine</th><th>Conclusion</th></tr></thead><tbody>
<tr><td>A <code>npm ci</code></td><td>Still 1.4.2, no trace</td><td><code>npm ci</code> installs exactly the lockfile.</td></tr>
<tr><td>B <code>npm update</code></td><td>Moved to 1.4.3, script ran and read the fake variable</td><td>Upgrading is the moment strange code walks in.</td></tr>
<tr><td>C <code>npm audit</code></td><td>Says nothing about demo-color</td><td>No advisory, no word from audit.</td></tr>
<tr><td>D <code>--min-release-age=7</code></td><td>Stays 1.4.2</td><td>Waiting a few days gives the community time to notice.</td></tr>
<tr><td>E <code>--ignore-scripts</code></td><td>Moved to 1.4.3, script did not run</td><td>Malicious code in <code>index.js</code> still runs when the app <code>require</code>s the package.</td></tr>
<tr><td>F <code>--strict-allow-scripts</code></td><td>Install fails with <code>ESTRICTALLOWSCRIPTS</code></td><td>An unreviewed script becomes a hard error.</td></tr>
</tbody></table>
<p><strong>This behaviour changes between npm versions.</strong> The authoring machine (11.19.0) still <em>runs</em> unapproved scripts and only warns. The <code>npm install-scripts</code> page of the npm v11 docs (read 9 December 2026, version selector showing 11.21.3) says unapproved scripts are <em>skipped</em> by default. Do not memorise one answer: type <code>npm -v</code> on your machine and in CI, then rerun run B. The npm version also decides <em>whether you are protected at all</em>, see below.</p>
<p><strong>What is <code>allowScripts</code>?</strong> It is the list deciding which packages may run install scripts, stored in the project's own <code>package.json</code> (<code>true</code> allows, <code>false</code> forbids). <code>npm install-scripts ls</code> lists packages nobody has decided on; <code>approve &lt;pkg&gt;</code> and <code>deny &lt;pkg&gt;</code> record the decision. <strong>Read the script before approving it</strong> (open <code>node_modules/&lt;pkg&gt;/package.json</code> and the file it calls, here <code>hook.js</code>), then have someone else review that <code>allowScripts</code> line in the PR.</p>
<p><code>sca/09-approve.mjs</code> (run after step 1):</p>
<pre><code class="language-javascript">// Reviewing install scripts: list, approve, deny, and where the decision is stored.
import fs from 'node:fs';
import { start, show, npm, APP } from './registry.mjs';

const keep = ['package.json', 'package-lock.json'].map((f) =&gt; [f, fs.readFileSync(&#96;&#36;{APP}/&#36;{f}&#96;)]);
const policy = () =&gt; console.log('package.json → "allowScripts":', JSON.stringify(JSON.parse(fs.readFileSync(&#96;&#36;{APP}/package.json&#96;)).allowScripts), '&#92;n');
const stop = await start({ publishBad: true });
try {
  await npm(['update', 'demo-color', '--no-audit']);     // install the version with a script, just to have something to review
  await show(['install-scripts', 'ls']);
  console.log('');
  await show(['install-scripts', 'approve', 'demo-color']);
  policy();
  await show(['install-scripts', 'deny', 'demo-color']);
  policy();
} finally {
  for (const [f, data] of keep) fs.writeFileSync(&#96;&#36;{APP}/&#36;{f}&#96;, data);
  for (const f of ['node_modules', 'trace.txt']) fs.rmSync(&#96;&#36;{APP}/&#36;{f}&#96;, { recursive: true, force: true });
  stop();
}</code></pre>
<div class="out">$ npm install-scripts ls
1 package has install scripts not yet covered by allowScripts:
  demo-color@1.4.3 (postinstall: node hook.js)

Run &#96;npm install-scripts approve &lt;pkg&gt;&#96; to allow, or &#96;npm install-scripts deny &lt;pkg&gt;&#96; to deny.
[exit 0]

$ npm install-scripts approve demo-color
npm warn install-scripts demo-color: approved by name (all versions) because its package-lock.json entry has no "resolved" URL, so npm can't pin a specific version. Run &#96;npm install&#96; to refresh the lockfile and enable pinning.
Approved demo-color:
  added demo-color
[exit 0]
package.json → "allowScripts": {"demo-color":true} 

$ npm install-scripts deny demo-color
Denied demo-color:
  added demo-color
[exit 0]
package.json → "allowScripts": {"demo-color":false} </div>
<p>By default <code>approve</code> pins the version (in the form <code>"demo-color@1.4.3": true</code>), so a later version must be reviewed again. Here it recorded the name only, which allows <em>every</em> version: the warning says there is no <code>resolved</code> address to pin from. The lockfile does have that field; from our reading of the npm code, the fake registry's file addresses do not follow a real registry's pattern, so npm cannot take a version from them. If you see this warning on your project, do not ignore it. <code>deny</code> only blocks the script: the package is still installed and its code still runs when the app calls it.</p>
<p><code>--min-release-age</code> is in <strong>days</strong>. The price: a security fix released just now is held back too. The npm docs say that when this window blocks an <code>audit fix</code>, npm keeps the vulnerable version, warns and exits non-zero; to exempt a package use <code>min-release-age-exclude</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "npm audit is clean, so there is no malicious package".</strong> Audit compares versions with a published list. A new malicious package is on no list yet. You need other layers: lockfile plus <code>npm ci</code>, a waiting period, disabled or reviewed scripts, and no production secrets in the environment of the install step.</p></div>

<h4>If npm does not know the flag, you are NOT protected</h4>
<p>Node 22 usually ships with npm 10, while this lesson tests these flags on npm 11.19.0. An old npm <strong>does not stop at a setting it does not know: the command still succeeds and still installs the new version</strong>. We measured this with npm 10.9.11 in run A below: not one warning line, and <code>demo-color</code> moved to 1.4.3. So check first:</p>
<pre><code class="language-bash">npm -v
npm install -g npm@11.19.0
npm -v</code></pre>
<p>Do the same in <strong>all three places that install dependencies</strong>: every developer machine, the CI workflow (the <code>npm install -g</code> step in <code>deps.yml</code> below) and the Dockerfile. npm 11.19.0 needs Node 20.17+ or 22.9+. According to npm's changelog (we could only read it in summary), <code>min-release-age</code> arrived around 11.10 and the <code>allowScripts</code> mechanism later, so "it is already npm 11" is not enough.</p>
<p>A Dockerfile example (not built in this lesson):</p>
<pre><code class="language-text">FROM node:22
# the base image's npm may be old: upgrade before installing dependencies
RUN npm install -g npm@11.19.0 &amp;&amp; npm -v
WORKDIR /app
# without copying .npmrc the team settings are not in the image
COPY package.json package-lock.json .npmrc ./
RUN npm ci</code></pre>
<h4>For the whole team: commit .npmrc, do not rely on memory</h4>
<p>A flag you type works only for that one command. At the next <code>npm install</code>, or on a colleague's machine, the protection is gone. Put the settings in an <code>.npmrc</code> file at the project root (next to <code>package.json</code>) and commit it:</p>
<pre><code class="language-bash"># the project's .npmrc; old npm ignores the first two keys
min-release-age=7
strict-allow-scripts=true
engine-strict=true</code></pre>
<p>The first two keys are the protection, but old npm ignores them. The <code>engine-strict=true</code> line works with the declaration below in <code>package.json</code> (add it, keep the other fields) so that an old npm <strong>stops</strong> instead of quietly installing:</p>
<pre><code class="language-json">{
  "engines": { "npm": "&gt;=11.19.0" }
}</code></pre>
<p><code>sca/10-npmrc.mjs</code> tries both npm generations. Run it after step 1; first install npm 10 separately from the public registry with <code>npm install --prefix tmp/npm10 npm@10</code>:</p>
<pre><code class="language-javascript">// The same project .npmrc, two npm generations.
import fs from 'node:fs';
import path from 'node:path';
import { start, show, npm, APP } from './registry.mjs';

const OLD = path.resolve('tmp/npm10/node_modules/.bin');   // npm 10 installed separately into tmp/npm10
if (!fs.existsSync(&#96;&#36;{OLD}/npm&#96;)) throw new Error('run first: npm install --prefix tmp/npm10 npm@10');
const PATH = process.env.PATH;
const keep = ['package.json', 'package-lock.json'].map((f) =&gt; [f, fs.readFileSync(&#96;&#36;{APP}/&#36;{f}&#96;)]);
const reset = () =&gt; {
  for (const [f, data] of keep) fs.writeFileSync(&#96;&#36;{APP}/&#36;{f}&#96;, data);
  for (const f of ['node_modules', 'trace.txt']) fs.rmSync(&#96;&#36;{APP}/&#36;{f}&#96;, { recursive: true, force: true });
};
const use = async (old) =&gt; {
  process.env.PATH = old ? OLD + path.delimiter + PATH : PATH;
  console.log(&#96;=== npm &#36;{(await npm(['-v'])).text}&#96;);
};
const color = () =&gt; console.log(&#96;   =&gt; demo-color &#36;{JSON.parse(fs.readFileSync(&#96;&#36;{APP}/node_modules/demo-color/package.json&#96;)).version}&#92;n&#96;);
const rc = (text) =&gt; fs.writeFileSync(&#96;&#36;{APP}/.npmrc&#96;, text);
const stop = await start({ publishBad: true });
try {
  console.log('A. .npmrc: min-release-age=7 + strict-allow-scripts=true, then a plain update');
  rc('min-release-age=7&#92;nstrict-allow-scripts=true&#92;n');
  for (const old of [false, true]) {
    reset(); await use(old);
    await show(['update', 'demo-color', '--no-audit'], {}, (l) =&gt; l !== ''); color();
  }
  console.log('B. add engine-strict=true and "engines": { "npm": "&gt;=11.19.0" }');
  rc('min-release-age=7&#92;nstrict-allow-scripts=true&#92;nengine-strict=true&#92;n');
  for (const old of [false, true]) {
    reset(); await use(old);
    const j = JSON.parse(fs.readFileSync(&#96;&#36;{APP}/package.json&#96;));
    fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, JSON.stringify({ ...j, engines: { npm: '&gt;=11.19.0' } }, null, 2) + '&#92;n');
    await show(['ci', '--no-audit'], {}, (l) =&gt; /added|EBADENGINE|Required|Actual/.test(l));
    console.log('');
  }
  console.log('C. a lockfile that ALREADY holds the one-day-old version, then npm ci');
  await use(false); reset(); fs.rmSync(&#96;&#36;{APP}/.npmrc&#96;);
  await npm(['update', 'demo-color', '--no-audit', '--ignore-scripts']);
  fs.rmSync(&#96;&#36;{APP}/node_modules&#96;, { recursive: true, force: true });
  rc('min-release-age=7&#92;n');
  await show(['ci', '--no-audit', '--ignore-scripts'], {}, (l) =&gt; l !== ''); color();
} finally {
  process.env.PATH = PATH;
  reset(); fs.rmSync(&#96;&#36;{APP}/.npmrc&#96;, { force: true }); stop();
}</code></pre>
<div class="out">A. .npmrc: min-release-age=7 + strict-allow-scripts=true, then a plain update
=== npm 11.19.0
$ npm update demo-color --no-audit
added 5 packages in 153ms
[exit 0]
   =&gt; demo-color 1.4.2

=== npm 10.9.11
$ npm update demo-color --no-audit
added 5 packages in 332ms
[exit 0]
   =&gt; demo-color 1.4.3

B. add engine-strict=true and "engines": { "npm": "&gt;=11.19.0" }
=== npm 11.19.0
$ npm ci --no-audit
added 5 packages in 149ms
[exit 0]

=== npm 10.9.11
$ npm ci --no-audit
npm error code EBADENGINE
npm error notsup Required: {"npm":"&gt;=11.19.0"}
npm error notsup Actual:   {"npm":"10.9.11","node":"v26.8.1"}
[exit 1]

C. a lockfile that ALREADY holds the one-day-old version, then npm ci
=== npm 11.19.0
$ npm ci --no-audit --ignore-scripts
added 5 packages in 153ms
[exit 0]
   =&gt; demo-color 1.4.3</div>
<ul>
<li><strong>A:</strong> with the same <code>.npmrc</code>, npm 11.19.0 keeps 1.4.2 and npm 10.9.11 installs 1.4.3.</li>
<li><strong>B:</strong> with <code>engines</code> added, npm 10 stops with <code>EBADENGINE</code>. <code>engine-strict</code> also enforces your dependencies' <code>engines</code> declarations, so try it on your project first.</li>
<li><strong>C:</strong> <code>min-release-age</code> does not re-check an existing lockfile. A one-day-old version already in the lockfile is still installed by <code>npm ci</code>, so a PR changing the lockfile still needs a reader.</li>
</ul>
<p>Command-line flags and environment variables can override the project <code>.npmrc</code>: the file is a shared default, not a lock. Once <code>strict-allow-scripts</code> is on, any package with an unreviewed script makes the install fail, so decide on those packages (approve or deny) in the same PR.</p>

<h3>Further 3: what the lockfile protects once you automate</h3>
<p><code>sca/06-lock.mjs</code> tries two cases: the registry returns different bytes for the same version number, and someone edits <code>package.json</code> but forgets the lockfile.</p>
<pre><code class="language-javascript">// Two things the lockfile protects: the right bytes (integrity) and the right list (npm ci).
import fs from 'node:fs';
import { start, show, pack, APP, LAB } from './registry.mjs';

const pj = fs.readFileSync(&#96;&#36;{APP}/package.json&#96;, 'utf8');
const stop = await start();
try {
  console.log('A. the registry now serves different bytes for the SAME version');
  await pack('demo-report', '2.3.0', { 'demo-merge': '^1.0.0' }, false, ' // changed');
  fs.rmSync(&#96;&#36;{LAB}/cache&#96;, { recursive: true, force: true });
  fs.rmSync(&#96;&#36;{APP}/node_modules&#96;, { recursive: true, force: true });
  await show(['ci', '--no-audit', '--fetch-retries=0'], {}, (l) =&gt; /EINTEGRITY|integrity checksum failed/.test(l));
  console.log('&#92;nB. someone edited package.json and forgot the lockfile');
  const j = JSON.parse(pj);
  j.dependencies['demo-upload'] = '^4.0.0';
  fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, JSON.stringify(j, null, 2) + '&#92;n');
  await show(['ci', '--no-audit'], {}, (l) =&gt; /EUSAGE|in sync|Missing:|Invalid:/.test(l));
} finally {
  fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, pj);
  stop();
}</code></pre>
<div class="out">A. the registry now serves different bytes for the SAME version
$ npm ci --no-audit --fetch-retries=0
npm error code EINTEGRITY
npm error sha512-S/8wue0a2SNx3iW/ib6a1QxGr11y/kmkO9shdgwETF/+kOTmksJ0A/B0dUNMgsLwmdQWqW4KemglwXdO4suB/g== integrity checksum failed when using sha512: wanted sha512-S/8wue0a2SNx3iW/ib6a1QxGr11y/kmkO9shdgwETF/+kOTmksJ0A/B0dUNMgsLwmdQWqW4KemglwXdO4suB/g== but got sha512-jk45xShfJAYGA0fBmiISKaJWyn2b/NBdQmD71/Zd4iTvXClLNkmOMIcWH4NFXILjvjXJF0356MVAsNox7FM5ng==. (236 bytes)
[exit 1]

B. someone edited package.json and forgot the lockfile
$ npm ci --no-audit
npm error code EUSAGE
npm error &#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
npm error Invalid: lock file's demo-upload@3.1.0 does not satisfy demo-upload@4.0.0
[exit 1]</div>
<p><code>EINTEGRITY</code> protects you from contents changing after the lockfile was written. It does <strong>not</strong> protect you if the version was malicious from the start: then the bad version's hash goes into the lockfile and matches forever. So a PR that changes the lockfile must be read like a code change. <code>npm audit signatures</code> additionally verifies registry signatures and provenance attestations; this lesson does not run it because the fake registry signs nothing.</p>

<h3>Automated updates: the bot proposes, the gate decides</h3>
<p>Dependabot does four things that are easy to confuse. Per the GitHub docs (read 9 December 2026):</p>
<div class="kv-grid">
<div class="kv"><span class="k">Alerts</span><span class="v">Checks the default branch when a new advisory appears or the tree changes. Only GitHub-reviewed advisories raise alerts.</span></div>
<div class="kv"><span class="k">Malware alerts</span><span class="v">A separate page, npm supported. They also fire only once a package has been flagged, so there is a delay.</span></div>
<div class="kv"><span class="k">Security updates</span><span class="v">PRs upgrading flawed packages. Enabled in repository settings; no YAML file required.</span></div>
<div class="kv"><span class="k">Version updates</span><span class="v">Scheduled PRs, declared in <code>.github/dependabot.yml</code>.</span></div>
</div>
<p>A minimal file for version updates. <strong>cooldown</strong> is the same idea as <code>min-release-age</code>; the docs say it applies only to version updates, and that a 3-day default applies when you set nothing. Deeper grouping and Renovate are in <a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">lesson 4.4</a>.</p>
<pre><code class="language-yaml"># .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7        # applies to version updates only, not to security updates
    groups:
      dev-tools:
        dependency-type: development</code></pre>
<p>Then the gate. This workflow runs on every PR and once a day, because a new advisory can appear when nobody changed any code:</p>
<pre><code class="language-yaml">name: deps
on:
  pull_request:
  schedule:
    - cron: '30 1 * * *'      # new advisories appear even when nobody changes code
permissions:
  contents: read
jobs:
  deps:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Use the npm the team tested (older npm silently ignores safety settings)
        run: npm install -g npm@11.19.0 &amp;&amp; npm -v
      - name: Install exactly the lockfile, run no install scripts
        run: npm ci --ignore-scripts --no-audit
      - name: Collect the report
        run: npm audit --json &gt; audit.json || true
      - name: Apply the team policy
        run: node security/gate.mjs audit.json package-lock.json security/triage.json "$(date -u +%F)"</code></pre>
<p><code>sca/07-config.mjs</code> parses both YAML files and lets actionlint (a workflow checker) inspect the workflow. To run it yourself: save both YAML files into <code>sca/</code> (only for this syntax check; where GitHub reads them is covered just below), install the YAML reader with <code>npm install js-yaml@4</code> in the parent folder, and have actionlint installed:</p>
<pre><code class="language-javascript">// Parse both YAML files (syntax) and let actionlint inspect the workflow.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = import.meta.dirname + '/';
for (const f of ['dependabot.yml', 'deps.yml']) {
  const doc = yaml.load(fs.readFileSync(here + f, 'utf8'));
  console.log(&#96;&#36;{f}: top-level keys = &#36;{Object.keys(doc).join(', ')}&#96;);
}
const r = spawnSync('actionlint', [here + 'deps.yml'], { encoding: 'utf8' });
console.log(&#96;actionlint deps.yml → &#36;{r.stdout.trim() || 'no findings'} [exit &#36;{r.status}]&#96;);</code></pre>
<div class="out">dependabot.yml: top-level keys = version, updates
deps.yml: top-level keys = name, on, permissions, jobs
actionlint deps.yml → no findings [exit 0]</div>
<h4>Into a real repository: the right places</h4>
<p>GitHub reads nothing in <code>sca/</code>. Each file must sit at its own path:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">.github/workflows/deps.yml</span><span class="lz-v">Copied from deps.yml. In the wrong folder no job runs.</span></div>
<div class="lz-layer"><span class="lz-k">.github/dependabot.yml</span><span class="lz-v">Copied from dependabot.yml.</span></div>
<div class="lz-layer"><span class="lz-k">security/gate.mjs</span><span class="lz-v">Copied from sca/gate.mjs.</span></div>
<div class="lz-layer"><span class="lz-k">security/triage.json</span><span class="lz-v">New file, initially {}.</span></div>
<div class="lz-layer"><span class="lz-k">.npmrc, package.json, package-lock.json</span><span class="lz-v">At the project root, committed too.</span></div>
</div>
<p>Commit the whole <code>security/</code> folder: without it the last workflow step has nothing to run.</p>
<h4>A red job does not block a merge yet</h4>
<p>By default a red <code>deps</code> job is just a ✗ on the PR; the Merge button <strong>still works</strong>. To make it block, go to the repository Settings, create or edit a <strong>ruleset</strong> (Rules → Rulesets) or <strong>branch protection</strong> for the main branch, turn on <em>Require status checks to pass</em> and add the <code>deps</code> check. Per the GitHub docs, a check must have completed successfully in the repository during the past seven days to be selectable, so open a PR and get one green run first. On a GitHub Free account these branch rules only take effect on <strong>public</strong> repositories; private ones need Pro or Team (paid).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub connection) — on your repository you should see:</strong> with the files in place, open a PR. The <code>deps</code> job is red while a <code>BLOCK</code> line remains and green when none does. With the required status check set, a PR with a red job has its Merge button locked (people allowed to bypass rules can still get past). Dependabot reads <code>dependabot.yml</code> from the default branch and opens PRs on schedule. The daily scheduled run belongs to no PR, so it only reports and blocks nothing. Done when: the job log prints the <code>BLOCK</code>/<code>REPORT</code> lines and the total line, and a red PR cannot be merged.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Bot opens a PR</span><span class="lz-d">After the waiting period.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI installs the lockfile</span><span class="lz-d">npm ci, no scripts, no deploy secrets.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Gate applies policy</span><span class="lz-d">Block or just report.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tests and a trial run of the image</span><span class="lz-d">Prove the app runs, not just builds.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">A person reads and merges</span><span class="lz-d">Especially for a major version or a new install script.</span></div>
</div>
<p><code>--ignore-scripts</code> has a price: some packages need a script to download or build native code. A dependency-check job does not run the app, so it can switch scripts off; for the build job, test on your project first.</p>

<h3>If the registry does not answer, what does the gate do?</h3>
<p>Real CI sometimes loses the network or the audit service fails. <code>sca/08-report-missing.mjs</code> runs audit with nothing listening on the port:</p>
<pre><code class="language-javascript">// Trap: what if the registry does not answer?
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { show, npm, LAB } from './registry.mjs';

// No registry started: port 20350 is closed
await show(['audit', '--fetch-retries=0'], {}, (l) =&gt; /audit endpoint|ECONNREFUSED/.test(l));
const r = await npm(['audit', '--json', '--fetch-retries=0']);
const json = r.text.slice(r.text.indexOf('{&#92;n'), r.text.lastIndexOf('&#92;n}') + 2);   // drop the stderr warning lines
fs.writeFileSync(&#96;&#36;{LAB}/audit.broken.json&#96;, json);
const report = JSON.parse(json);
console.log('&#92;nkeys in audit.json:', Object.keys(report).join(', '));
console.log('a gate written as &#96;report.vulnerabilities ?? {}&#96; would count:', Object.keys(report.vulnerabilities ?? {}).length);
const g = spawnSync(process.execPath, [import.meta.dirname + '/gate.mjs',
  'audit.broken.json', 'app/package-lock.json', 'triage.json', '2026-12-09'], { cwd: LAB, encoding: 'utf8' });
console.log('our gate →', g.stdout.trim(), &#96;[exit &#36;{g.status}]&#96;);</code></pre>
<div class="out">$ npm audit --fetch-retries=0
npm warn audit request to http://127.0.0.1:20350/-/npm/v1/security/advisories/bulk failed, reason: connect ECONNREFUSED 127.0.0.1:20350
npm error audit endpoint returned an error
[exit 1]

keys in audit.json: message, error
a gate written as &#96;report.vulnerabilities ?? {}&#96; would count: 0
our gate → ERROR no audit report: request to http://127.0.0.1:20350/-/npm/v1/security/advisories/bulk failed, reason: connect ECONNREFUSED 127.0.0.1:20350 [exit 2]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — an empty report read as "no vulnerabilities".</strong> The JSON file has no <code>vulnerabilities</code> key here. A gate that writes <code>?? {}</code> for brevity counts 0 and goes green. A gate must tell "scanned, found nothing" apart from "could not scan". The <code>|| true</code> line in the workflow is only safe because the next step checks this itself.</p></div>
<p><strong>Think like an attacker.</strong> Whoever opens a PR can also edit <code>gate.mjs</code> or <code>triage.json</code> to grant themselves an exception until 2099, edit the workflow in <code>.github/</code> to remove the gate (the job is still called <code>deps</code> and still green), or edit <code>.npmrc</code> to switch off the protection or point at another registry. The defence has two parts, and missing either leaves a hole:</p>
<ol>
<li>Name owners in <strong>CODEOWNERS</strong> for <code>security/</code>, <code>.github/</code> (workflows and the CODEOWNERS file itself) and <code>.npmrc</code>.</li>
<li>Turn on <strong><em>Require review from Code Owners</em></strong> in the main branch's ruleset or branch protection. The CODEOWNERS file by itself only assigns and requests reviewers; it does <em>not</em> require their approval before merging.</li>
</ol>
<pre><code class="language-text"># .github/CODEOWNERS  (replace @your-org/security-owners with your person or team)
/security/   @your-org/security-owners
/.github/    @your-org/security-owners
/.npmrc      @your-org/security-owners</code></pre>
<p>Owners need write access to the repository, and GitHub uses the CODEOWNERS of the PR's target branch. You cannot approve your own PR, so a one-person repository needs a second person or must consciously bypass the rule. <code>allowScripts</code> lives in <code>package.json</code>: a stricter team adds that file too, at the price of every upgrade PR waiting for an owner. Finally, cap the exception length inside the gate, which is exercise 3.</p>

<h3>How companies do it</h3>
<p>Every company differs; this is a common frame so you recognise it.</p>
<ul>
<li><strong>The gate blocks only what was agreed.</strong> The rest are warnings with an owner. The <strong>patch SLA</strong> (deadline by severity) is agreed by the team and the customer, not guessed by you.</li>
<li><strong>Exceptions live in the repository.</strong> With approver, ticket id and expiry date. Git history becomes evidence when the customer audits.</li>
<li><strong>Internal registry.</strong> Many teams point <code>npm</code> at a proxy repository. Then <code>npm audit</code> depends on whether that repository answers the audit path.</li>
<li><strong>Mind customer data.</strong> Audit sends your package list to the registry. On an outsourcing project, ask about the rules before sending anything to an outside service.</li>
<li><strong>A first-week intern is often asked:</strong> "this Dependabot PR is red, have a look". In order: see which package changed and whether it is a major, <code>npm explain</code>, read the release notes, run the tests, write your conclusion in the PR. Do not reach for <code>--force</code>.</li>
</ul>

<h3>cuongthai.com today, and when a short checklist is enough</h3>
<p>As currently described, cuongthai.com's GitHub Actions run lint and typecheck; those check style and types, not libraries. Docker images are built on a home machine and the VPS only pulls them. So the questions worth asking: are dependencies installed exactly from the lockfile (<code>npm ci</code>) during the build, and which install scripts run on the machine that holds the right to push images?</p>
<p>For one person running a site, this is often enough: Dependabot alerts and security updates, <code>npm ci</code> in the Dockerfile, and one <code>npm audit --omit=dev</code> read before deploying. A policy file and exception sheet are worth adding when a second person merges code, when a customer asks for evidence, or when alerts become so many that you start ignoring them.</p>
<div class="note-ct">cuongthai.com incident, 18 August 2026: the backend image was built with the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine); build green, push green, then the API returned 502 for about seven minutes. It was not a vulnerable-dependency incident, but the lesson applies to automated updates: an upgrade PR with a green build has not proved the image runs.</div>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "If npm audit is clean, is the project safe?"</strong> Sample: "No. Audit only compares versions with published advisories. A new malicious package, an unreported flaw and bugs in our own code do not show." Follow-up: <em>why does a new malicious package not show?</em> Nobody has analysed it and published an advisory yet. Common mistake: "safe because 0 vulnerabilities".</p>
<p><strong>Intern/fresher — "npm install versus npm ci, which in CI?"</strong> Sample: "CI uses <code>npm ci</code>: it installs exactly the lockfile, never rewrites it, and fails if it disagrees with package.json." Follow-up: <em>why not let CI resolve versions?</em> Two builds of one commit could get two sets of libraries. Common mistake: not committing the lockfile.</p>
<p><strong>1–2 years — "30 alerts, where do you start?"</strong> Sample: "Separate what ships, patch what has an in-range fix, check reachability for the rest, and give every deferral an owner and a date." Follow-up: <em>why not just sort by CVSS?</em> CVSS does not know which functions your app uses. Common mistake: <code>npm audit fix --force</code> and hoping tests catch everything.</p>
<p><strong>3+ years — "Design defences against malicious packages in CI."</strong> Sample: "Layers: lockfile and <code>npm ci</code>, a waiting period for new versions with an exception path for urgent fixes, review of install scripts, an install step with no secrets and a read-only token, review of lockfile changes, and a fast way to find who uses a flagged version." Follow-up: <em>why is disabling scripts not enough?</em> Package code still runs when imported. Common mistake: naming a single tool.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the files into <code>sca/</code> and run <code>node sca/01-install.mjs</code> through <code>node sca/06-lock.mjs</code> in order. Compare the <code>BLOCK</code>/<code>REPORT</code> lines.</li>
<li>In <code>sca/registry.mjs</code> change the age of <code>demo-color</code> 1.4.3 from <code>1</code> to <code>30</code>, rerun <code>01-install.mjs</code> then <code>05-malicious.mjs</code>. Look at run D and explain why the waiting period no longer helps. Change it back afterwards.</li>
<li>Edit the <code>decide</code> function in <code>sca/gate.mjs</code>: an exception whose <code>until</code> is more than 30 days after <code>today</code> is not accepted, and print a separate reason for this case (do not let it claim the exception has expired). Rerun <code>01</code>, <code>03</code>, <code>04</code>; set <code>until</code> of the DEMO-2026-0002 ticket in <code>tmp/sca-lab/triage.json</code> to <code>2099-01-01</code>, then from <code>tmp/sca-lab</code> type <code>node ../../sca/gate.mjs audit.after.json app/package-lock.json triage.json 2026-12-09</code>.</li>
<li>On a project of your own run <code>npm audit</code> and <code>npm audit --omit=dev</code>. Pick one alert, run <code>npm explain</code> for that package and write two sentences: is it reachable, and what is the evidence.</li>
</ol><p><strong>Done when:</strong> in step 2 run D prints <code>demo-color 1.4.3</code> (with a trace if your npm still runs unapproved scripts); in step 3 the 2099 exception gives a <code>BLOCK  demo-upload  DEMO-2026-0002</code> line with your own reason, and exit code 1 (<code>echo $?</code>); in step 4 you have two sentences you could paste into a PR.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SCA</span><span class="v">Checking other people's libraries inside your project.</span></div>
<div class="kv"><span class="k">Advisory</span><span class="v">A public notice of which package version has which flaw.</span></div>
<div class="kv"><span class="k">Transitive dependency</span><span class="v">A package pulled in by your packages.</span></div>
<div class="kv"><span class="k">Lockfile</span><span class="v">Records the exact versions and hashes installed.</span></div>
<div class="kv"><span class="k">postinstall</span><span class="v">Code that may run while a package is being installed.</span></div>
<div class="kv"><span class="k">Reachability</span><span class="v">Whether the app can get to the faulty code.</span></div>
<div class="kv"><span class="k">Cooldown</span><span class="v">Not accepting a version for a few days after publication.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Audit answers "is there a published advisory", not "is this safe".</li>
<li>Decide in order: does it ship, is the fix cheap, is it reachable, who allows waiting until when.</li>
<li>A fresh malicious version needs other layers: <code>npm ci</code>, a waiting period, script review, an install step without secrets.</li>
<li>The lockfile guarantees you get the bytes you chose, not that those bytes are good.</li>
<li>No report means the gate must be red.</li>
<li>The bot proposes updates; policy, tests and people decide.</li>
</ul>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-audit" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm audit</span><span class="lc-sub">What is sent, exit codes, audit-level, audit fix.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/using-npm/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">npm config</span><span class="lc-sub">min-release-age, ignore-scripts, strict-allow-scripts.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-install-scripts" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">npm install-scripts</span><span class="lc-sub">Approve or deny dependency install scripts.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">npm ci</span><span class="lc-sub">Install exactly the lockfile in CI.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Dependabot options reference</span><span class="lc-sub">schedule, groups, cooldown and the other dependabot.yml keys.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">About code owners</span><span class="lc-sub">What CODEOWNERS does, and when approval becomes mandatory.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/concepts/supply-chain-security/malware-alerts" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Dependabot malware alerts</span><span class="lc-sub">Alerts for packages flagged as malicious, and their limits.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PyPI: Ultralytics attack analysis</span><span class="lc-sub">Official analysis of a malicious release of a real package.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">oss-security: xz/liblzma backdoor</span><span class="lc-sub">The 29 March 2024 backdoor report.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Thư viện phụ thuộc (SCA)</span>
<h2>npm audit chỉ trả lời "có tư vấn nào đã công bố không", còn quyết định chặn, hoãn hay nghi ngờ là việc của chính sách đội bạn</h2>
<p class="lead">Bạn đã biết chạy <code>npm audit</code>, bật Dependabot và nghe về gói độc. Bài này nhắc lại trong hai phút, rồi cho bạn tự thấy ba chỗ hở: con số cảnh báo không nói cái nào gấp, bản độc vừa đăng thì audit không biết, và báo cáo hỏng có thể làm cổng xanh. Học xong bạn dựng được một cổng phụ thuộc có luật, có ngoại lệ có hạn.</p>

<h3>Phần bạn đã học: nhắc trong hai phút</h3>
<p><strong>Dependency</strong> (phụ thuộc) là thư viện của người khác mà dự án bạn cần để chạy. <strong>SCA</strong> (Software Composition Analysis, phân tích thành phần phần mềm) là soát danh sách thư viện đó. Liên tưởng: kiểm hạn dùng từng nguyên liệu mua ngoài trước khi nấu cho khách.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bảo mật web 8.1 — npm audit</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">8.2 — Gói độc và giả tên</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">8.3 — Dependabot, Renovate và SBOM</a>: <strong>advisory</strong> (tư vấn lỗ hổng) là bản tin công khai "gói X, phiên bản Y có lỗi Z"; gói độc là mã cố ý gây hại, thường mang tên dễ gõ nhầm; Dependabot là robot của GitHub mở pull request (PR, đề nghị gộp mã) nâng phiên bản. Chương đó còn khuyên bớt phụ thuộc ở <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">bài 8.4</a>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Mã cũ 6.2 — Kiểm thư viện</a> (đọc báo cáo audit, đo khả năng chạm tới trên dự án cũ, Maven và Dependency-Check) và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> (Dependabot alerts khác dependency review, máy soát workflow).</p></div>
<p>Ba điều đó không giảng lại. Khoá này đi tiếp ba hướng, và bài này đặt nền cho cả ba:</p>
<table><thead><tr><th>Hướng đi tiếp</th><th>Câu hỏi phải trả lời</th><th>Học kỹ ở</th></tr></thead><tbody>
<tr><td>Ưu tiên theo khả năng khai thác</td><td>Trong 30 cảnh báo, cái nào kẻ xấu thật sự dùng được?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a></td></tr>
<tr><td>Chính sách</td><td>Cái gì chặn merge, ai được cho qua, tới ngày nào?</td><td>bài này, rồi <a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">bài 4.5</a></td></tr>
<tr><td>Tự động hoá cập nhật</td><td>Làm sao nâng đều mà không rước bản vừa bị đầu độc?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">bài 4.4</a></td></tr>
</tbody></table>
<p>So sánh các máy quét khác (OSV-Scanner, Snyk, Dependency-Check, Trivy) là việc của <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">bài 4.2</a>.</p>

<h3>Bản đồ: ba loại rủi ro khác nhau, đừng gộp một</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi vô ý, đã công bố</div><div class="lz-nsub">Tác giả viết sai, đã có tư vấn. Ví dụ Log4Shell (CVE-2021-44228) trong Log4j. Máy quét theo danh sách bắt được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mã cố ý cài vào, chưa ai biết</div><div class="lz-nsub">Bản mới của một gói quen thuộc bị chèn mã. Lúc vừa đăng chưa có tư vấn nào, nên so danh sách không ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không phải thứ bạn tưởng</div><div class="lz-nsub">Tên gõ nhầm, tên giả, hoặc cùng số phiên bản mà nội dung đã khác.</div></div></div>
</div>
<p>Hai sự cố thật cho loại 2. Ngày 29/03/2024, kỹ sư Andres Freund báo cửa hậu (lối vào lén) trong bản phát hành của <strong>xz/liblzma</strong> (CVE-2024-3094), phát hiện vì đăng nhập SSH tốn CPU bất thường. Tháng 12/2024, gói <strong>Ultralytics</strong> trên PyPI (kho gói của Python) có bản độc: theo bài phân tích của PyPI, kẻ tấn công chiếm workflow GitHub Actions rồi tới token đăng gói; các bản 8.3.41, 8.3.42, 8.3.45 và 8.3.46 bị ảnh hưởng và đã bị gỡ. Bài học chung: <strong>đúng tên gói, đúng tác giả, vẫn có thể là bản độc</strong>.</p>

<h3>Cây phụ thuộc: bạn ghi 4 dòng, máy cài nhiều hơn</h3>
<p><strong>Direct dependency</strong> (phụ thuộc trực tiếp) là gói bạn tự ghi trong <code>package.json</code>. <strong>Transitive dependency</strong> (phụ thuộc bắc cầu) là gói do gói của bạn kéo theo. App mẫu LabFlow của bài này:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">labflow-api</span><span class="lz-v">App của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">Trực tiếp, chạy thật</span><span class="lz-v">demo-report, demo-upload, demo-color.</span></div>
<div class="lz-layer"><span class="lz-k">Bắc cầu</span><span class="lz-v">demo-merge, do demo-report kéo vào.</span></div>
<div class="lz-layer"><span class="lz-k">Chỉ lúc phát triển</span><span class="lz-v">demo-testkit (devDependencies).</span></div>
</div>

<h3>Dựng bàn thực hành: npm thật, kho gói giả</h3>
<p><strong>Registry</strong> (kho gói) là máy chủ mà <code>npm</code> tải gói và hỏi tư vấn. Để thử gói độc mà không đụng ai, bạn chạy một registry giả trên <code>127.0.0.1</code> (địa chỉ chỉ máy bạn vào được). <strong>Lệnh npm là thật; tên gói, phiên bản và mã <code>DEMO-2026-…</code> là bịa.</strong> Registry giả giữ đúng hai việc cần cho bài: trả thông tin gói (kèm ngày đăng) và trả lời đường audit gộp <code>/-/npm/v1/security/advisories/bulk</code> mà tài liệu npm mô tả. Nó bỏ qua đăng nhập, chữ ký, đường audit dự phòng và gần như mọi thứ khác của registry thật.</p>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Tạo thư mục trống, trong đó có thư mục <code>sca</code>, lưu các tệp dưới đây vào <code>sca/</code> và luôn gõ lệnh ở thư mục cha. Output trong bài đo trên máy soạn (macOS arm64, Node 26.8.1, npm 11.19.0). npm của bạn khác phiên bản thì chữ in ra, và vài hành vi, có thể khác.</p>
<p>Tệp <code>sca/registry.mjs</code>:</p>
<pre><code class="language-javascript">// Registry npm GIẢ chỉ nghe 127.0.0.1: gói, phiên bản và tư vấn lỗ hổng đều bịa cho bài học.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

export const PORT = 20350;
const URL_ = &#96;http://127.0.0.1:&#36;{PORT}&#96;;
export const LAB = path.resolve('tmp/sca-lab');          // mọi thứ tạm nằm ở đây
export const APP = path.join(LAB, 'app');
const day = 24 * 60 * 60 * 1000;
const ago = (n) =&gt; new Date(Date.now() - n * day).toISOString();

// postinstall VÔ HẠI: chỉ ghi một tệp dấu vết, không gọi mạng
const HOOK = &#96;const fs = require('fs');
const t = process.env.FAKE_DEPLOY_TOKEN;
fs.writeFileSync(process.env.INIT_CWD + '/trace.txt',
  'postinstall ran; FAKE_DEPLOY_TOKEN ' + (t ? 'readable, length ' + t.length : 'not set') + '&#92;&#92;n');
&#96;;

// [tên, phiên bản, tuổi (ngày), phụ thuộc, có script cài đặt?]
export const PKGS = [
  ['demo-report', '2.3.0', 400, { 'demo-merge': '^1.0.0' }],
  ['demo-merge', '1.0.0', 500],
  ['demo-merge', '1.0.1', 90],
  ['demo-upload', '3.1.0', 300],
  ['demo-upload', '4.0.0', 60],
  ['demo-testkit', '0.9.0', 200],
  ['demo-color', '1.4.2', 250],
  ['demo-color', '1.4.3', 1, {}, true],                  // bản "độc", mới đăng hôm qua
];

export const ADVISORIES = {
  'demo-merge': [adv(1, 'high', '&lt;1.0.1', 'DEMO-2026-0001 prototype pollution in merge()')],
  'demo-upload': [adv(2, 'moderate', '&lt;4.0.0', 'DEMO-2026-0002 path traversal in saveAs()')],
  'demo-testkit': [adv(3, 'critical', '&lt;=0.9.0', 'DEMO-2026-0003 command injection in runner')],
};
function adv(n, severity, range, title) {
  return { id: n, url: &#96;&#36;{URL_}/advisory/DEMO-2026-000&#36;{n}&#96;, title, severity, vulnerable_versions: range, cwe: [], cvss: { score: 0, vectorString: null } };
}

const run = (cmd, args, opt) =&gt; new Promise((ok) =&gt; {
  const p = spawn(cmd, args, opt); let s = '';
  p.stdout.on('data', (d) =&gt; (s += d)); p.stderr.on('data', (d) =&gt; (s += d));
  p.on('close', (code) =&gt; ok({ code, text: s.trimEnd() }));
});

// Môi trường npm cô lập: không đọc ~/.npmrc, cache riêng, chỉ nói chuyện với registry giả
export function npm(args, cwd = APP, extra = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =&gt; !k.toLowerCase().startsWith('npm_')));
  Object.assign(env, {
    npm_config_userconfig: path.join(LAB, 'empty-userrc'), npm_config_globalconfig: path.join(LAB, 'empty-globalrc'),
    npm_config_cache: path.join(LAB, 'cache'), npm_config_registry: URL_ + '/',
    npm_config_update_notifier: 'false', npm_config_fund: 'false', npm_config_color: 'false',
  }, extra);
  return run('npm', args, { cwd, env });
}

export async function pack(name, version, deps = {}, hook = false, body = '') {
  const dir = path.join(LAB, 'src', &#96;&#36;{name}-&#36;{version}&#96;);
  fs.mkdirSync(dir, { recursive: true });
  const pj = { name, version, main: 'index.js', dependencies: deps, ...(hook &amp;&amp; { scripts: { postinstall: 'node hook.js' } }) };
  fs.writeFileSync(&#96;&#36;{dir}/package.json&#96;, JSON.stringify(pj));
  fs.writeFileSync(&#96;&#36;{dir}/index.js&#96;, &#96;module.exports = '&#36;{name}@&#36;{version}';&#36;{body}&#92;n&#96;);
  if (hook) fs.writeFileSync(&#96;&#36;{dir}/hook.js&#96;, HOOK);
  fs.mkdirSync(path.join(LAB, 'tar'), { recursive: true });
  await npm(['pack', '--pack-destination', path.join(LAB, 'tar')], dir);
  return pj;
}

// hide: phiên bản "chưa được đăng" ở thời điểm đó
export async function start({ publishBad = false, hide = [] } = {}) {
  const meta = {};
  for (const [name, version, age, deps, hook] of PKGS) {
    if (hide.includes(&#96;&#36;{name}@&#36;{version}&#96;) || (hook &amp;&amp; !publishBad)) continue;
    const pj = await pack(name, version, deps, hook);
    const buf = fs.readFileSync(path.join(LAB, 'tar', &#96;&#36;{name}-&#36;{version}.tgz&#96;));
    const m = (meta[name] ??= { name, 'dist-tags': {}, versions: {}, time: { created: ago(age), modified: ago(age) } });
    m.versions[version] = { ...pj, ...(hook &amp;&amp; { hasInstallScript: true }), dist: {
      tarball: &#96;&#36;{URL_}/tar/&#36;{name}-&#36;{version}.tgz&#96;,
      integrity: 'sha512-' + crypto.createHash('sha512').update(buf).digest('base64'),
    } };
    m.time[version] = m.time.modified = ago(age);
    m['dist-tags'].latest = version;
  }
  const server = http.createServer((req, res) =&gt; {
    const send = (code, body) =&gt; { res.writeHead(code, { connection: 'close', 'cache-control': 'no-cache' }); res.end(body); };
    const chunks = [];
    req.on('data', (c) =&gt; chunks.push(c));
    req.on('end', () =&gt; {
      if (req.url === '/-/npm/v1/security/advisories/bulk') {
        let b = Buffer.concat(chunks);
        if (req.headers['content-encoding'] === 'gzip') b = zlib.gunzipSync(b);
        const asked = JSON.parse(b);                      // { tên gói: [phiên bản] }
        return send(200, JSON.stringify(Object.fromEntries(Object.keys(asked).filter((n) =&gt; ADVISORIES[n]).map((n) =&gt; [n, ADVISORIES[n]]))));
      }
      const tar = req.url.match(/^&#92;/tar&#92;/([&#92;w.-]+&#92;.tgz)$/);
      if (tar) return send(200, fs.readFileSync(path.join(LAB, 'tar', tar[1])));
      const m = meta[decodeURIComponent(req.url.slice(1).split('?')[0])];
      return m ? send(200, JSON.stringify(m)) : send(404, '{}');
    });
  });
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  const timer = setTimeout(() =&gt; process.exit(2), 60000);   // không bao giờ treo
  return () =&gt; { clearTimeout(timer); server.closeAllConnections(); server.close(); };
}

export async function show(args, extra, keep = () =&gt; true) {
  console.log('$ npm ' + args.join(' '));
  const r = await npm(args, APP, extra);
  const text = r.text.replaceAll(LAB + '/', '').split('&#92;n').filter(keep).join('&#92;n');
  if (text) console.log(text);
  console.log(&#96;[exit &#36;{r.code}]&#96;);
  return r;
}</code></pre>
<div class="callout warn"><p>Script cài đặt của gói "độc" ở đây chỉ ghi một tệp <code>trace.txt</code> và đọc một biến giả. Đừng sửa nó thành thứ gửi dữ liệu ra mạng, và đừng bao giờ đăng gói thử nghiệm lên registry công khai.</p></div>

<h3>Chạy thử bước 1: cài và đọc lockfile</h3>
<p><strong>Lockfile</strong> (<code>package-lock.json</code>) ghi đúng phiên bản, địa chỉ tải và <strong>integrity</strong> (mã băm của tệp gói: đổi một byte là mã khác) của mọi gói đã cài. Nó giống hoá đơn ghi đúng lô hàng đã nhận, còn <code>^2.3.0</code> trong <code>package.json</code> chỉ là "loại 2.x, từ 2.3.0 trở lên".</p>
<p><code>sca/01-install.mjs</code>:</p>
<pre><code class="language-javascript">// Dựng app mẫu LabFlow từ số 0 rồi cài bằng npm THẬT (registry giả).
import fs from 'node:fs';
import { start, show, LAB, APP } from './registry.mjs';

console.log('MÔ PHỎNG registry (không phải registry npm thật) trên 127.0.0.1 — đường audit theo docs.npmjs.com/cli/v11/commands/npm-audit');
console.log('npm là thật; gói, phiên bản và tư vấn DEMO-* là bịa.&#92;n');
fs.rmSync(LAB, { recursive: true, force: true });
fs.mkdirSync(APP, { recursive: true });
fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, JSON.stringify({
  name: 'labflow-api', version: '1.0.0', private: true,
  dependencies: { 'demo-report': '^2.3.0', 'demo-upload': '^3.1.0', 'demo-color': '^1.4.0' },
  devDependencies: { 'demo-testkit': '^0.9.0' },
}, null, 2) + '&#92;n');
// lockfile được tạo "từ lâu": lúc đó bản vá demo-merge 1.0.1 chưa ra
const stop = await start({ hide: ['demo-merge@1.0.1'] });
try {
  await show(['install', '--no-audit']);
  await show(['ls', '--all'], {}, (l) =&gt; !l.startsWith('labflow-api@'));
  const lock = JSON.parse(fs.readFileSync(&#96;&#36;{APP}/package-lock.json&#96;, 'utf8'));
  const e = lock.packages['node_modules/demo-merge'];
  console.log('&#92;npackage-lock.json → node_modules/demo-merge');
  console.log('  version  :', e.version);
  console.log('  resolved :', e.resolved);
  console.log('  integrity:', e.integrity.slice(0, 40) + '…');
  fs.copyFileSync(&#96;&#36;{APP}/package-lock.json&#96;, &#96;&#36;{LAB}/lock.before.json&#96;);
  fs.copyFileSync(&#96;&#36;{APP}/package.json&#96;, &#96;&#36;{LAB}/package.before.json&#96;);
} finally { stop(); }</code></pre>
<pre><code class="language-bash">node sca/01-install.mjs</code></pre>
<div class="out">MÔ PHỎNG registry (không phải registry npm thật) trên 127.0.0.1 — đường audit theo docs.npmjs.com/cli/v11/commands/npm-audit
npm là thật; gói, phiên bản và tư vấn DEMO-* là bịa.

$ npm install --no-audit

added 5 packages in 170ms
[exit 0]
$ npm ls --all
├── demo-color@1.4.2
├─┬ demo-report@2.3.0
│ └── demo-merge@1.0.0
├── demo-testkit@0.9.0
└── demo-upload@3.1.0
[exit 0]

package-lock.json → node_modules/demo-merge
  version  : 1.0.0
  resolved : http://127.0.0.1:20350/tar/demo-merge-1.0.0.tgz
  integrity: sha512-1VUFPalnVSe/7EUJYBTQyv26gLn6AHdYH…</div>
<p><code>demo-merge</code> đang ở 1.0.0: lockfile được tạo trước khi bản vá ra, và nó giữ nguyên cho tới khi có ai chủ động nâng.</p>

<h3>Chạy thử bước 2: audit, và ba con số khác nhau từ cùng một dự án</h3>
<p>Theo tài liệu npm, <code>npm audit</code> gửi tên và phiên bản các gói trong cây lên registry mặc định rồi nhận về tư vấn. <code>--omit=dev</code> bỏ phụ thuộc chỉ dùng lúc phát triển. <code>--audit-level</code> <strong>chỉ đổi ngưỡng làm lệnh thất bại</strong>, không lọc báo cáo.</p>
<p><code>sca/02-audit.mjs</code>:</p>
<pre><code class="language-javascript">// npm audit THẬT đọc tư vấn từ registry giả.
import { start, show } from './registry.mjs';
const stop = await start();
try {
  await show(['audit']);
  console.log('&#92;n--- only what goes to production ---');
  await show(['audit', '--omit=dev'], {}, (l) =&gt; /severity|vulnerabilit|^demo-/.test(l));
  console.log('&#92;n--- same report, different failure threshold ---');
  for (const level of ['moderate', 'high', 'critical']) {
    await show(['audit', '--omit=dev', &#96;--audit-level=&#36;{level}&#96;], {}, (l) =&gt; /vulnerabilities/.test(l));
  }
} finally { stop(); }</code></pre>
<div class="out">$ npm audit
# npm audit report

demo-merge  1.0.0
Severity: high
DEMO-2026-0001 prototype pollution in merge() - http://127.0.0.1:20350/advisory/DEMO-2026-0001
fix available via &#96;npm audit fix&#96;
node_modules/demo-merge

demo-testkit  *
Severity: critical
DEMO-2026-0003 command injection in runner - http://127.0.0.1:20350/advisory/DEMO-2026-0003
No fix available
node_modules/demo-testkit

demo-upload  3.1.0
Severity: moderate
DEMO-2026-0002 path traversal in saveAs() - http://127.0.0.1:20350/advisory/DEMO-2026-0002
fix available via &#96;npm audit fix --force&#96;
Will install demo-upload@4.0.0, which is a breaking change
node_modules/demo-upload

3 vulnerabilities (1 moderate, 1 high, 1 critical)

To address issues that do not require attention, run:
  npm audit fix

To address all issues possible (including breaking changes), run:
  npm audit fix --force

Some issues need review, and may require choosing
a different dependency.
[exit 1]

--- only what goes to production ---
$ npm audit --omit=dev
demo-merge  1.0.0
demo-upload  3.1.0
2 vulnerabilities (1 moderate, 1 high)
[exit 1]

--- same report, different failure threshold ---
$ npm audit --omit=dev --audit-level=moderate
2 vulnerabilities (1 moderate, 1 high)
[exit 1]
$ npm audit --omit=dev --audit-level=high
2 vulnerabilities (1 moderate, 1 high)
[exit 1]
$ npm audit --omit=dev --audit-level=critical
2 vulnerabilities (1 moderate, 1 high)
[exit 0]</div>
<p>Ba điều đáng nhìn. Một: ba cảnh báo, nhưng chỉ hai đi theo lên production (bản chạy thật). Hai: cùng báo cáo đó, <code>--audit-level=critical</code> cho mã thoát 0 (mã thoát: số lệnh trả về, 0 là đạt) dù còn một lỗi high. Ba: dòng <code>critical</code> to nhất lại nằm ở công cụ test.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đặt --audit-level=critical cho CI đỡ đỏ".</strong> Cổng xanh, báo cáo vẫn còn high, và không ai ghi lại là đội đã quyết định bỏ qua. Muốn hoãn thì hoãn từng tư vấn, có người đứng tên và có ngày hết hạn, như ở cổng chính sách bên dưới.</p></div>

<h3>Chạy thử bước 3: vì sao có nó, sửa được tới đâu</h3>
<p><code>sca/03-fix.mjs</code> dùng <code>npm explain</code> (hỏi "ai kéo gói này vào") rồi <code>npm audit fix</code>:</p>
<pre><code class="language-javascript">// Vì sao có, sửa cái sửa được trong khoảng phiên bản, và cái còn lại.
import fs from 'node:fs';
import { start, show, npm, LAB } from './registry.mjs';
const stop = await start();
try {
  await show(['explain', 'demo-merge']);
  console.log('');
  fs.writeFileSync(&#96;&#36;{LAB}/audit.before.json&#96;, (await npm(['audit', '--json'])).text);   // cho bước chính sách
  fs.copyFileSync(&#96;&#36;{LAB}/app/package-lock.json&#96;, &#96;&#36;{LAB}/lock.before-fix.json&#96;);
  await show(['audit', 'fix']);
  console.log('');
  await show(['ls', 'demo-merge', 'demo-upload'], {}, (l) =&gt; !l.startsWith('labflow-api@'));
} finally { stop(); }</code></pre>
<div class="out">$ npm explain demo-merge
demo-merge@1.0.0
node_modules/demo-merge
  demo-merge@"^1.0.0" from demo-report@2.3.0
  node_modules/demo-report
    demo-report@"^2.3.0" from the root project
[exit 0]

$ npm audit fix

changed 1 package, and audited 6 packages in 191ms

# npm audit report

demo-testkit  *
Severity: critical
DEMO-2026-0003 command injection in runner - http://127.0.0.1:20350/advisory/DEMO-2026-0003
No fix available
node_modules/demo-testkit

demo-upload  3.1.0
Severity: moderate
DEMO-2026-0002 path traversal in saveAs() - http://127.0.0.1:20350/advisory/DEMO-2026-0002
fix available via &#96;npm audit fix --force&#96;
Will install demo-upload@4.0.0, which is a breaking change
node_modules/demo-upload

2 vulnerabilities (1 moderate, 1 critical)

To address all issues possible (including breaking changes), run:
  npm audit fix --force

Some issues need review, and may require choosing
a different dependency.
[exit 1]

$ npm ls demo-merge demo-upload
├─┬ demo-report@2.3.0
│ └── demo-merge@1.0.1
└── demo-upload@3.1.0
[exit 0]</div>
<p><code>demo-merge</code> được vá vì bản 1.0.1 nằm trong khoảng <code>^1.0.0</code> mà <code>demo-report</code> chấp nhận. <code>demo-upload</code> chỉ có bản vá ở 4.0.0: nhảy <strong>major</strong> (số đầu của phiên bản, báo hiệu có thể vỡ tương thích). <code>--force</code> cho phép npm cài ra ngoài khoảng bạn đã khai; tài liệu npm khuyên đừng dùng nếu không biết rõ mình muốn gì. <code>demo-testkit</code> chưa có bản vá nào. Còn lại hai cảnh báo mà không lệnh nào "sửa hộ": đó là lúc cần người quyết.</p>

<h3>Đi tiếp 1: từ con số sang quyết định (ưu tiên và chính sách)</h3>
<p><strong>CVSS</strong> là điểm mức nghiêm trọng của lỗ hổng nói chung. Nó không biết app của bạn có gọi hàm lỗi hay không. <strong>Reachability</strong> (khả năng chạy tới) là câu hỏi đó. <strong>Policy</strong> (chính sách) là luật viết ra để máy áp dụng giống nhau cho mọi người. Liên tưởng: phòng cấp cứu không khám theo thứ tự đến trước, mà theo ai đang nguy thật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Có lên production?</span><span class="lz-d">Chỉ ở devDependencies thì ghi nợ, chưa chặn.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Vá rẻ không?</span><span class="lz-d">Có bản vá trong khoảng phiên bản thì chặn: không có lý do để hoãn.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Chạy tới được?</span><span class="lz-d">Trả lời "không" phải kèm bằng chứng. Chưa kiểm thì tính là "có".</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Ai cho hoãn?</span><span class="lz-d">Ngoại lệ cho đúng một tư vấn, có người đứng tên và ngày hết hạn. Hết hạn là chặn lại.</span></div>
</div>
<p><code>sca/gate.mjs</code> là bốn câu hỏi đó viết thành mã. "Phiếu phân loại" <code>triage.json</code> do người điền. Mỗi phiếu được khoá theo <strong>tên gói và URL của đúng một tư vấn</strong>:</p>
<pre><code class="language-json">{
  "demo-upload": {
    "http://127.0.0.1:20350/advisory/DEMO-2026-0002": {
      "reachable": "yes",
      "owner": "cuong",
      "ticket": "LAB-201",
      "until": "2026-12-23"
    }
  }
}</code></pre>
<p>Vì sao không khoá theo tên gói thôi? Giả sử bạn hoãn một lỗi moderate của <code>demo-upload</code>. Tuần sau gói đó có thêm một tư vấn critical, cũng chưa có bản vá trong khoảng. Nếu phiếu ghi theo tên gói, lỗi mới tự động "ăn theo" lời hoãn cũ, hoặc được bằng chứng "không chạy tới" cũ che, dù chưa ai đọc nó. Bằng chứng về hàm <code>saveAs()</code> không nói gì về một lỗi khác.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Báo cáo</span><span class="lz-t">demo-upload</span><span class="lz-d">Mảng via chứa từng tư vấn, mỗi cái có url và severity.</span></div>
<div class="lz-step"><span class="lz-k">DEMO-2026-0002</span><span class="lz-t">Có phiếu đúng URL</span><span class="lz-d">Áp phiếu: còn hạn thì REPORT.</span></div>
<div class="lz-step"><span class="lz-k">DEMO-2026-0004</span><span class="lz-t">Chưa có phiếu</span><span class="lz-d">Coi như chưa ai kiểm: từ moderate trở lên là BLOCK.</span></div>
</div>
<p>Trong báo cáo của npm, phần tử <em>object</em> của <code>via</code> là một tư vấn. Phần tử <em>chuỗi</em> là tên một gói con đang lỗi, nên cổng đi theo nó tới tư vấn gốc, và phiếu ghi dưới tên gói con đó. Với tư vấn thật, khoá là URL trong báo cáo, thường dạng <code>https://github.com/advisories/GHSA-…</code>.</p>
<pre><code class="language-javascript">// Cổng chính sách: đọc báo cáo &#96;npm audit --json&#96;, lockfile, luật và phiếu phân loại.
import fs from 'node:fs';

const [auditFile, lockFile, triageFile, today] = process.argv.slice(2);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const audit = read(auditFile), lock = read(lockFile), triage = read(triageFile);
const RANK = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
let blocked = 0;

if (!audit.vulnerabilities) {                          // không có báo cáo thì KHÔNG được xanh
  console.log('ERROR no audit report: ' + (audit.message ?? 'unknown'));
  process.exit(2);
}

// via: phần tử object là một tư vấn; phần tử chuỗi là tên gói con đang lỗi, đi theo tới gốc
function advisories(name, seen = new Set()) {
  if (seen.has(name)) return [];
  seen.add(name);
  return (audit.vulnerabilities[name]?.via ?? []).flatMap((x) =&gt; typeof x === 'string' ? advisories(x, seen) : [x]);
}

function decide(a, devOnly, fix) {
  const t = triage[a.name]?.[a.url] ?? {};              // phiếu khoá theo GÓI + URL TƯ VẤN
  const reach = t.reachable ?? 'unknown';               // chưa ai kiểm = coi như tới được
  const excused = t.until &gt;= today &amp;&amp; t.owner;
  if (devOnly) return ['REPORT', reach, 'dev only'];
  if (fix === 'in-range') return ['BLOCK', reach, 'cheap fix exists'];
  if (reach === 'no' &amp;&amp; t.evidence) return ['REPORT', reach, 'not reachable: ' + t.evidence];
  if (excused) return ['REPORT', reach, &#96;exception by &#36;{t.owner} until &#36;{t.until}&#96;];
  if (RANK[a.severity] &lt; RANK.moderate) return ['REPORT', reach, 'low severity'];
  return ['BLOCK', reach, t.until ? &#96;exception expired &#36;{t.until}&#96; : 'no ticket for this advisory'];
}

for (const [name, v] of Object.entries(audit.vulnerabilities)) {
  const devOnly = v.nodes.every((n) =&gt; lock.packages[n]?.dev === true);
  const fix = v.fixAvailable === true ? 'in-range' : !v.fixAvailable ? 'none'
    : v.fixAvailable.isSemVerMajor ? 'major' : 'out-of-range';
  const found = advisories(name);
  if (!found.length) {                                  // không biết lỗi gì thì không cho qua
    blocked++;
    console.log(&#96;BLOCK  &#36;{name} no advisory listed in the report&#96;);
  }
  for (const a of found) {
    const [verdict, reach, why] = decide(a, devOnly, fix);
    if (verdict === 'BLOCK') blocked++;
    const id = a.url.split('/').pop();
    console.log(&#96;&#36;{verdict.padEnd(6)} &#36;{name.padEnd(12)} &#36;{id} &#36;{a.severity.padEnd(8)} fix=&#36;{fix.padEnd(8)} reach=&#36;{reach.padEnd(7)} &#36;{why}&#96;);
  }
}
console.log(&#96;=&gt; &#36;{blocked} blocking&#96;);
process.exitCode = blocked ? 1 : 0;</code></pre>
<p>Cột <code>fix=</code> đọc trường <code>fixAvailable</code>. Theo mã nguồn npm 11.19.0 có bốn trường hợp:</p>
<table><thead><tr><th>fixAvailable</th><th>Cổng in</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td><code>true</code></td><td><code>in-range</code></td><td>Sửa được mà không cần <code>--force</code>.</td></tr>
<tr><td>object, <code>isSemVerMajor: true</code></td><td><code>major</code></td><td>Phải đổi phụ thuộc trực tiếp ra ngoài khoảng đã khai, và đó là bản major: dễ vỡ mã.</td></tr>
<tr><td>object, <code>isSemVerMajor: false</code></td><td><code>out-of-range</code></td><td>Cũng phải ra ngoài khoảng đã khai, nhưng không phải major. Ví dụ bạn ghim cứng <code>3.1.0</code> mà bản vá ở <code>3.1.1</code>.</td></tr>
<tr><td><code>false</code></td><td><code>none</code></td><td>npm không tìm được cách sửa.</td></tr>
</tbody></table>
<p><code>sca/11-out-of-range.mjs</code> dựng đúng trường hợp thứ ba (chạy sau bước 1):</p>
<pre><code class="language-javascript">// Bản vá ở NGOÀI khoảng đã khai nhưng KHÔNG phải major: ghim cứng 3.1.0, vá ở 3.1.1.
import fs from 'node:fs';
import { start, npm, LAB, PKGS, ADVISORIES } from './registry.mjs';

const dir = &#96;&#36;{LAB}/pinned&#96;;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/package.json&#96;, JSON.stringify({ name: 'pinned', version: '1.0.0', private: true, dependencies: { 'demo-upload': '3.1.0' } }));
PKGS.push(['demo-upload', '3.1.1', 10]);
ADVISORIES['demo-upload'][0].vulnerable_versions = '&lt;3.1.1';
const stop = await start();
try {
  await npm(['install', '--no-audit'], dir);
  console.log((await npm(['audit'], dir)).text.split('&#92;n').filter((l) =&gt; /fix available|Will install/.test(l)).join('&#92;n'));
  const report = JSON.parse((await npm(['audit', '--json'], dir)).text);
  console.log('fixAvailable:', JSON.stringify(report.vulnerabilities['demo-upload'].fixAvailable));
} finally { stop(); }</code></pre>
<div class="out">fix available via &#96;npm audit fix --force&#96;
Will install demo-upload@3.1.1, which is outside the stated dependency range
fixAvailable: {"name":"demo-upload","version":"3.1.1","isSemVerMajor":false}</div>
<p>"Ngoài khoảng" vẫn cần người sửa <code>package.json</code> (hoặc <code>--force</code>) rồi chạy test, nên cổng không xếp nó vào "vá rẻ". Không phải major thì thường dễ nâng hơn, nhưng vẫn phải thử.</p>
<p><code>sca/04-gate.mjs</code> chạy cổng trên báo cáo JSON thật của npm, lúc trước và sau khi <code>audit fix</code> (chạy sau bước 1 và bước 3). Ngày được truyền vào làm tham số để bạn "tua" thời gian:</p>
<pre><code class="language-javascript">// Chạy cổng chính sách trên báo cáo thật của npm, bốn tình huống.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { LAB, APP, PORT, ADVISORIES, start, npm } from './registry.mjs';

const gate = import.meta.dirname + '/gate.mjs';
const run = (title, args) =&gt; {
  console.log(&#96;--- &#36;{title} ---&#96;);
  const r = spawnSync(process.execPath, [gate, ...args], { encoding: 'utf8', cwd: LAB });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;[exit &#36;{r.status}]&#92;n&#96;);
};
const url = (id) =&gt; &#96;http://127.0.0.1:&#36;{PORT}/advisory/&#36;{id}&#96;;
const exception = { 'demo-upload': { [url('DEMO-2026-0002')]: { reachable: 'yes', owner: 'cuong', ticket: 'LAB-201', until: '2026-12-23' } } };
fs.writeFileSync(&#96;&#36;{LAB}/triage.empty.json&#96;, '{}&#92;n');
fs.writeFileSync(&#96;&#36;{LAB}/triage.json&#96;, JSON.stringify(exception, null, 2) + '&#92;n');

const stop = await start();
try {
  fs.writeFileSync(&#96;&#36;{LAB}/audit.after.json&#96;, (await npm(['audit', '--json'], APP)).text);
  // một tư vấn critical MỚI trên đúng gói đã được hoãn
  ADVISORIES['demo-upload'].push({ ...ADVISORIES['demo-upload'][0], id: 4, url: url('DEMO-2026-0004'),
    severity: 'critical', title: 'DEMO-2026-0004 remote code execution in saveAs()' });
  fs.writeFileSync(&#96;&#36;{LAB}/audit.new.json&#96;, (await npm(['audit', '--json'], APP)).text);
} finally { stop(); }
run('before &#96;npm audit fix&#96;, nobody triaged', ['audit.before.json', 'lock.before-fix.json', 'triage.empty.json', '2026-12-09']);
run('after fix, exception for demo-upload', ['audit.after.json', 'app/package-lock.json', 'triage.json', '2026-12-09']);
run('same files, two months later', ['audit.after.json', 'app/package-lock.json', 'triage.json', '2027-02-09']);
run('a new advisory on demo-upload, same ticket', ['audit.new.json', 'app/package-lock.json', 'triage.json', '2026-12-09']);</code></pre>
<div class="out">--- before &#96;npm audit fix&#96;, nobody triaged ---
BLOCK  demo-merge   DEMO-2026-0001 high     fix=in-range reach=unknown cheap fix exists
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
BLOCK  demo-upload  DEMO-2026-0002 moderate fix=major    reach=unknown no ticket for this advisory
=&gt; 2 blocking
[exit 1]

--- after fix, exception for demo-upload ---
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
REPORT demo-upload  DEMO-2026-0002 moderate fix=major    reach=yes     exception by cuong until 2026-12-23
=&gt; 0 blocking
[exit 0]

--- same files, two months later ---
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
BLOCK  demo-upload  DEMO-2026-0002 moderate fix=major    reach=yes     exception expired 2026-12-23
=&gt; 1 blocking
[exit 1]

--- a new advisory on demo-upload, same ticket ---
REPORT demo-testkit DEMO-2026-0003 critical fix=none     reach=unknown dev only
REPORT demo-upload  DEMO-2026-0002 moderate fix=major    reach=yes     exception by cuong until 2026-12-23
BLOCK  demo-upload  DEMO-2026-0004 critical fix=major    reach=unknown no ticket for this advisory
=&gt; 1 blocking
[exit 1]</div>
<p>Lần ba không ai đổi dòng mã nào, vậy mà cổng đỏ: ngoại lệ đã hết hạn. Đó là điểm khác giữa <em>hoãn</em> và <em>quên</em>. Lần bốn, một tư vấn critical mới xuất hiện trên đúng gói đã được hoãn: lỗi cũ vẫn <code>REPORT</code>, lỗi mới <code>BLOCK</code> vì chưa ai đọc nó.</p>
<div class="callout warn"><p><code>REPORT demo-testkit critical</code> không có nghĩa là vô hại. Phụ thuộc dev vẫn chạy trên máy bạn và trên runner CI (máy chạy đường ống), nơi có thể có bí mật. Luật "dev thì không chặn" là một lựa chọn của bài, và đội bạn phải ghi ra là mình đã chọn. Luật này cũng bỏ qua EPSS và KEV (hai nguồn nói lỗ hổng nào dễ hoặc đang bị khai thác), sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a>.</p></div>

<h3>Đi tiếp 2: bản độc vừa đăng, audit không biết</h3>
<p><strong>postinstall</strong> là script trong gói mà npm có thể chạy ngay khi cài, trước khi app của bạn gọi bất cứ dòng nào. Liên tưởng: mua tủ lắp ráp, người giao hàng được tự vào nhà lắp, và trong lúc đó nhìn được mọi thứ trên bàn.</p>
<p>Tình huống: <code>demo-color</code> 1.4.3 vừa đăng "hôm qua", có script cài đặt. <code>package.json</code> ghi <code>^1.4.0</code> nên bản này nằm trong khoảng cho phép. <code>sca/05-malicious.mjs</code> thử sáu cách (chạy sau bước 1):</p>
<pre><code class="language-javascript">// Một gói quen tay bỗng ra bản có script cài đặt. Script ở đây VÔ HẠI: chỉ ghi tệp dấu vết.
import fs from 'node:fs';
import { start, show, APP, LAB } from './registry.mjs';

const stop = await start({ publishBad: true });         // 1.4.3 vừa được đăng "hôm qua"
const good = fs.readFileSync(&#96;&#36;{APP}/package-lock.json&#96;);
const env = { FAKE_DEPLOY_TOKEN: 'x'.repeat(40) };      // giả lập bí mật có sẵn trong môi trường CI
const state = () =&gt; {
  const v = JSON.parse(fs.readFileSync(&#96;&#36;{APP}/node_modules/demo-color/package.json&#96;)).version;
  const trace = fs.existsSync(&#96;&#36;{APP}/trace.txt&#96;) ? fs.readFileSync(&#96;&#36;{APP}/trace.txt&#96;, 'utf8').trim() : 'no trace file';
  console.log(&#96;   =&gt; demo-color &#36;{v} | &#36;{trace}&#92;n&#96;);
};
const reset = () =&gt; {
  fs.writeFileSync(&#96;&#36;{APP}/package-lock.json&#96;, good);
  fs.rmSync(&#96;&#36;{APP}/node_modules&#96;, { recursive: true, force: true });
  fs.rmSync(&#96;&#36;{APP}/trace.txt&#96;, { force: true });
};
const quiet = (l) =&gt; !/^$/.test(l);
try {
  console.log('A. install exactly what the lockfile says');
  reset(); await show(['ci', '--no-audit'], env, quiet); state();
  console.log('B. ask for newer versions');
  await show(['update', 'demo-color', '--no-audit'], env, quiet); state();
  console.log('C. what does audit say about it?');
  await show(['audit', '--omit=dev'], env, (l) =&gt; /^demo-|vulnerabilit/.test(l)); console.log('');
  console.log('D. same update, but refuse versions younger than 7 days');
  reset(); await show(['update', 'demo-color', '--no-audit', '--min-release-age=7'], env, quiet); state();
  console.log('E. same update, scripts switched off');
  reset(); await show(['update', 'demo-color', '--no-audit', '--ignore-scripts'], env, quiet); state();
  console.log('F. make an unreviewed install script a hard error');
  reset(); await show(['update', 'demo-color', '--no-audit', '--strict-allow-scripts'], env, quiet);
} finally {
  reset(); stop();
}</code></pre>
<div class="out">A. install exactly what the lockfile says
$ npm ci --no-audit
added 5 packages in 156ms
[exit 0]
   =&gt; demo-color 1.4.2 | no trace file

B. ask for newer versions
$ npm update demo-color --no-audit
changed 1 package in 223ms
npm warn install-scripts 1 package has install scripts not yet covered by allowScripts:
npm warn install-scripts   demo-color@1.4.3 (postinstall: node hook.js)
npm warn install-scripts
npm warn install-scripts Run &#96;npm install-scripts ls&#96; to review, or &#96;npm install-scripts approve &lt;pkg&gt;&#96; to allow.
[exit 0]
   =&gt; demo-color 1.4.3 | postinstall ran; FAKE_DEPLOY_TOKEN readable, length 40

C. what does audit say about it?
$ npm audit --omit=dev
demo-upload  3.1.0
1 moderate severity vulnerability
[exit 1]

D. same update, but refuse versions younger than 7 days
$ npm update demo-color --no-audit --min-release-age=7
added 5 packages in 159ms
[exit 0]
   =&gt; demo-color 1.4.2 | no trace file

E. same update, scripts switched off
$ npm update demo-color --no-audit --ignore-scripts
added 5 packages in 161ms
[exit 0]
   =&gt; demo-color 1.4.3 | no trace file

F. make an unreviewed install script a hard error
$ npm update demo-color --no-audit --strict-allow-scripts
npm error code ESTRICTALLOWSCRIPTS
npm error --strict-allow-scripts: 1 package(s) have install scripts not covered by allowScripts:
npm error   demo-color@1.4.3 (postinstall: node hook.js)
npm error Approve them with &#96;npm install-scripts approve&#96;, deny them with &#96;npm install-scripts deny&#96;, or bypass this check with &#96;--dangerously-allow-all-scripts&#96;.
npm error A complete log of this run can be found in: cache/_logs/2026-12-08T18_26_21_335Z-debug-0.log
[exit 1]</div>
<table><thead><tr><th>Lượt</th><th>Điều xảy ra trên máy soạn</th><th>Kết luận</th></tr></thead><tbody>
<tr><td>A <code>npm ci</code></td><td>Vẫn 1.4.2, không có dấu vết</td><td><code>npm ci</code> cài đúng lockfile.</td></tr>
<tr><td>B <code>npm update</code></td><td>Lên 1.4.3, script chạy và đọc được biến giả</td><td>Nâng phiên bản là lúc mã lạ bước vào.</td></tr>
<tr><td>C <code>npm audit</code></td><td>Không nhắc gì tới demo-color</td><td>Không có tư vấn thì audit im.</td></tr>
<tr><td>D <code>--min-release-age=7</code></td><td>Giữ 1.4.2</td><td>Chờ vài ngày để cộng đồng kịp phát hiện.</td></tr>
<tr><td>E <code>--ignore-scripts</code></td><td>Lên 1.4.3, script không chạy</td><td>Mã độc trong <code>index.js</code> vẫn chạy khi app <code>require</code> gói.</td></tr>
<tr><td>F <code>--strict-allow-scripts</code></td><td>Cài thất bại, <code>ESTRICTALLOWSCRIPTS</code></td><td>Script chưa duyệt thành lỗi cứng.</td></tr>
</tbody></table>
<p><strong>Hành vi này đổi theo phiên bản npm.</strong> Máy soạn (11.19.0) vẫn <em>chạy</em> script chưa duyệt, chỉ cảnh báo. Trang <code>npm install-scripts</code> của tài liệu npm v11 (đọc 09/12/2026, bộ chọn phiên bản ghi 11.21.3) lại nói script chưa duyệt bị <em>bỏ qua</em> theo mặc định. Đừng nhớ thuộc một đáp án: gõ <code>npm -v</code> trên máy và trên CI, rồi chạy lại lượt B. Phiên bản npm còn quyết định bạn <em>có được bảo vệ hay không</em>, xem phần dưới.</p>
<p><strong><code>allowScripts</code> là gì?</strong> Đó là danh sách quyết định gói nào được chạy script cài đặt, lưu ngay trong <code>package.json</code> của dự án (<code>true</code> là cho, <code>false</code> là cấm). <code>npm install-scripts ls</code> liệt kê gói chưa ai quyết; <code>approve &lt;gói&gt;</code> và <code>deny &lt;gói&gt;</code> ghi quyết định. <strong>Đọc script trước khi approve</strong> (mở <code>node_modules/&lt;gói&gt;/package.json</code> và tệp nó gọi, ở đây là <code>hook.js</code>), rồi để người khác review dòng <code>allowScripts</code> đó trong PR.</p>
<p><code>sca/09-approve.mjs</code> (chạy sau bước 1):</p>
<pre><code class="language-javascript">// Duyệt script cài đặt: xem, cho phép, từ chối, và nó được ghi ở đâu.
import fs from 'node:fs';
import { start, show, npm, APP } from './registry.mjs';

const keep = ['package.json', 'package-lock.json'].map((f) =&gt; [f, fs.readFileSync(&#96;&#36;{APP}/&#36;{f}&#96;)]);
const policy = () =&gt; console.log('package.json → "allowScripts":', JSON.stringify(JSON.parse(fs.readFileSync(&#96;&#36;{APP}/package.json&#96;)).allowScripts), '&#92;n');
const stop = await start({ publishBad: true });
try {
  await npm(['update', 'demo-color', '--no-audit']);     // cài bản có script, chỉ để có thứ mà duyệt
  await show(['install-scripts', 'ls']);
  console.log('');
  await show(['install-scripts', 'approve', 'demo-color']);
  policy();
  await show(['install-scripts', 'deny', 'demo-color']);
  policy();
} finally {
  for (const [f, data] of keep) fs.writeFileSync(&#96;&#36;{APP}/&#36;{f}&#96;, data);
  for (const f of ['node_modules', 'trace.txt']) fs.rmSync(&#96;&#36;{APP}/&#36;{f}&#96;, { recursive: true, force: true });
  stop();
}</code></pre>
<div class="out">$ npm install-scripts ls
1 package has install scripts not yet covered by allowScripts:
  demo-color@1.4.3 (postinstall: node hook.js)

Run &#96;npm install-scripts approve &lt;pkg&gt;&#96; to allow, or &#96;npm install-scripts deny &lt;pkg&gt;&#96; to deny.
[exit 0]

$ npm install-scripts approve demo-color
npm warn install-scripts demo-color: approved by name (all versions) because its package-lock.json entry has no "resolved" URL, so npm can't pin a specific version. Run &#96;npm install&#96; to refresh the lockfile and enable pinning.
Approved demo-color:
  added demo-color
[exit 0]
package.json → "allowScripts": {"demo-color":true} 

$ npm install-scripts deny demo-color
Denied demo-color:
  added demo-color
[exit 0]
package.json → "allowScripts": {"demo-color":false} </div>
<p>Theo mặc định, <code>approve</code> ghim kèm phiên bản (dạng <code>"demo-color@1.4.3": true</code>), nên bản sau phải duyệt lại. Ở đây nó chỉ ghi theo tên, tức cho <em>mọi</em> phiên bản: dòng cảnh báo nói không có địa chỉ <code>resolved</code> để ghim. Lockfile thật ra có trường đó; theo chúng tôi đọc mã npm, địa chỉ tệp của registry giả không theo mẫu của registry thật nên npm không rút được phiên bản từ nó. Trên dự án của bạn, thấy cảnh báo này thì đừng bỏ qua. <code>deny</code> chỉ chặn script: gói vẫn được cài, mã của nó vẫn chạy khi app gọi tới.</p>
<p><code>--min-release-age</code> tính bằng <strong>ngày</strong>. Cái giá: bản vá bảo mật vừa ra cũng bị giữ lại. Tài liệu npm nói khi cửa sổ này chặn bản vá của <code>audit fix</code>, npm giữ bản có lỗi, cảnh báo và thoát khác 0; muốn miễn cho gói nào thì dùng <code>min-release-age-exclude</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi chạy npm audit sạch nên không có gói độc".</strong> Audit so phiên bản với danh sách đã công bố. Gói độc mới đăng chưa nằm trong danh sách nào. Phải có lớp khác: lockfile cộng <code>npm ci</code>, thời gian chờ, tắt hoặc duyệt script, và không để bí mật production trong môi trường của bước cài.</p></div>

<h4>npm không biết cờ thì bạn KHÔNG được bảo vệ</h4>
<p>Node 22 thường đi kèm npm 10, còn bài này thử các cờ trên npm 11.19.0. Một npm đời cũ <strong>không dừng lại khi gặp thiết lập nó không biết: lệnh vẫn thành công và vẫn cài bản mới</strong>. Chúng tôi đo với npm 10.9.11 ở lượt A bên dưới: không một dòng cảnh báo, <code>demo-color</code> lên 1.4.3. Vì vậy hãy kiểm trước:</p>
<pre><code class="language-bash">npm -v
npm install -g npm@11.19.0
npm -v</code></pre>
<p>Làm đúng như vậy ở <strong>cả ba nơi cài phụ thuộc</strong>: máy từng người, workflow CI (bước <code>npm install -g</code> trong <code>deps.yml</code> ở dưới) và Dockerfile. npm 11.19.0 cần Node 20.17+ hoặc 22.9+. Theo changelog của npm (chúng tôi chỉ đọc được bản tóm lược), <code>min-release-age</code> có từ khoảng 11.10 và cơ chế <code>allowScripts</code> đến muộn hơn, nên "đã là npm 11" chưa đủ.</p>
<p>Ví dụ Dockerfile (chưa build trong bài):</p>
<pre><code class="language-text">FROM node:22
# npm của ảnh nền có thể cũ: nâng trước khi cài phụ thuộc
RUN npm install -g npm@11.19.0 &amp;&amp; npm -v
WORKDIR /app
# quên chép .npmrc thì thiết lập của đội không có trong ảnh
COPY package.json package-lock.json .npmrc ./
RUN npm ci</code></pre>
<h4>Áp cho cả đội: commit .npmrc, đừng trông vào trí nhớ</h4>
<p>Cờ gõ tay chỉ có tác dụng đúng lần gõ đó. Lần <code>npm install</code> sau, hoặc trên máy đồng nghiệp, lớp chặn biến mất. Đặt thiết lập vào tệp <code>.npmrc</code> ở gốc dự án (cạnh <code>package.json</code>) rồi commit:</p>
<pre><code class="language-bash"># tệp .npmrc của dự án; npm cũ bỏ qua hai khoá đầu
min-release-age=7
strict-allow-scripts=true
engine-strict=true</code></pre>
<p>Hai khoá đầu là lớp chặn, nhưng npm cũ bỏ qua chúng. Dòng <code>engine-strict=true</code> đi cùng khai báo dưới đây trong <code>package.json</code> (thêm vào, giữ nguyên các trường khác) để npm cũ <strong>dừng hẳn</strong> thay vì lặng lẽ cài:</p>
<pre><code class="language-json">{
  "engines": { "npm": "&gt;=11.19.0" }
}</code></pre>
<p><code>sca/10-npmrc.mjs</code> thử cả hai đời npm. Chạy sau bước 1; trước đó cài riêng npm 10 từ registry công khai bằng <code>npm install --prefix tmp/npm10 npm@10</code>:</p>
<pre><code class="language-javascript">// Cùng một .npmrc của dự án, hai đời npm.
import fs from 'node:fs';
import path from 'node:path';
import { start, show, npm, APP } from './registry.mjs';

const OLD = path.resolve('tmp/npm10/node_modules/.bin');   // npm 10 cài riêng vào tmp/npm10
if (!fs.existsSync(&#96;&#36;{OLD}/npm&#96;)) throw new Error('run first: npm install --prefix tmp/npm10 npm@10');
const PATH = process.env.PATH;
const keep = ['package.json', 'package-lock.json'].map((f) =&gt; [f, fs.readFileSync(&#96;&#36;{APP}/&#36;{f}&#96;)]);
const reset = () =&gt; {
  for (const [f, data] of keep) fs.writeFileSync(&#96;&#36;{APP}/&#36;{f}&#96;, data);
  for (const f of ['node_modules', 'trace.txt']) fs.rmSync(&#96;&#36;{APP}/&#36;{f}&#96;, { recursive: true, force: true });
};
const use = async (old) =&gt; {
  process.env.PATH = old ? OLD + path.delimiter + PATH : PATH;
  console.log(&#96;=== npm &#36;{(await npm(['-v'])).text}&#96;);
};
const color = () =&gt; console.log(&#96;   =&gt; demo-color &#36;{JSON.parse(fs.readFileSync(&#96;&#36;{APP}/node_modules/demo-color/package.json&#96;)).version}&#92;n&#96;);
const rc = (text) =&gt; fs.writeFileSync(&#96;&#36;{APP}/.npmrc&#96;, text);
const stop = await start({ publishBad: true });
try {
  console.log('A. .npmrc: min-release-age=7 + strict-allow-scripts=true, then a plain update');
  rc('min-release-age=7&#92;nstrict-allow-scripts=true&#92;n');
  for (const old of [false, true]) {
    reset(); await use(old);
    await show(['update', 'demo-color', '--no-audit'], {}, (l) =&gt; l !== ''); color();
  }
  console.log('B. add engine-strict=true and "engines": { "npm": "&gt;=11.19.0" }');
  rc('min-release-age=7&#92;nstrict-allow-scripts=true&#92;nengine-strict=true&#92;n');
  for (const old of [false, true]) {
    reset(); await use(old);
    const j = JSON.parse(fs.readFileSync(&#96;&#36;{APP}/package.json&#96;));
    fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, JSON.stringify({ ...j, engines: { npm: '&gt;=11.19.0' } }, null, 2) + '&#92;n');
    await show(['ci', '--no-audit'], {}, (l) =&gt; /added|EBADENGINE|Required|Actual/.test(l));
    console.log('');
  }
  console.log('C. a lockfile that ALREADY holds the one-day-old version, then npm ci');
  await use(false); reset(); fs.rmSync(&#96;&#36;{APP}/.npmrc&#96;);
  await npm(['update', 'demo-color', '--no-audit', '--ignore-scripts']);
  fs.rmSync(&#96;&#36;{APP}/node_modules&#96;, { recursive: true, force: true });
  rc('min-release-age=7&#92;n');
  await show(['ci', '--no-audit', '--ignore-scripts'], {}, (l) =&gt; l !== ''); color();
} finally {
  process.env.PATH = PATH;
  reset(); fs.rmSync(&#96;&#36;{APP}/.npmrc&#96;, { force: true }); stop();
}</code></pre>
<div class="out">A. .npmrc: min-release-age=7 + strict-allow-scripts=true, then a plain update
=== npm 11.19.0
$ npm update demo-color --no-audit
added 5 packages in 153ms
[exit 0]
   =&gt; demo-color 1.4.2

=== npm 10.9.11
$ npm update demo-color --no-audit
added 5 packages in 332ms
[exit 0]
   =&gt; demo-color 1.4.3

B. add engine-strict=true and "engines": { "npm": "&gt;=11.19.0" }
=== npm 11.19.0
$ npm ci --no-audit
added 5 packages in 149ms
[exit 0]

=== npm 10.9.11
$ npm ci --no-audit
npm error code EBADENGINE
npm error notsup Required: {"npm":"&gt;=11.19.0"}
npm error notsup Actual:   {"npm":"10.9.11","node":"v26.8.1"}
[exit 1]

C. a lockfile that ALREADY holds the one-day-old version, then npm ci
=== npm 11.19.0
$ npm ci --no-audit --ignore-scripts
added 5 packages in 153ms
[exit 0]
   =&gt; demo-color 1.4.3</div>
<ul>
<li><strong>A:</strong> cùng một <code>.npmrc</code>, npm 11.19.0 giữ 1.4.2, npm 10.9.11 cài 1.4.3.</li>
<li><strong>B:</strong> thêm <code>engines</code> thì npm 10 dừng với <code>EBADENGINE</code>. <code>engine-strict</code> cũng áp khai báo <code>engines</code> của các phụ thuộc, nên thử trên dự án trước.</li>
<li><strong>C:</strong> <code>min-release-age</code> không soát lại lockfile đã có. Bản một ngày tuổi đã nằm trong lockfile thì <code>npm ci</code> vẫn cài, nên PR đổi lockfile vẫn phải có người đọc.</li>
</ul>
<p>Cờ dòng lệnh và biến môi trường đè được <code>.npmrc</code> của dự án: tệp này là mặc định chung, không phải ổ khoá. Bật <code>strict-allow-scripts</code> xong, gói nào có script chưa duyệt sẽ làm lệnh cài thất bại, nên duyệt (approve hoặc deny) các gói đó trong cùng PR.</p>

<h3>Đi tiếp 3: lockfile giữ được gì khi tự động hoá</h3>
<p><code>sca/06-lock.mjs</code> thử hai chuyện: registry trả byte khác cho cùng số phiên bản, và ai đó sửa <code>package.json</code> mà quên lockfile.</p>
<pre><code class="language-javascript">// Hai thứ lockfile bảo vệ: đúng byte (integrity) và đúng danh sách (npm ci).
import fs from 'node:fs';
import { start, show, pack, APP, LAB } from './registry.mjs';

const pj = fs.readFileSync(&#96;&#36;{APP}/package.json&#96;, 'utf8');
const stop = await start();
try {
  console.log('A. the registry now serves different bytes for the SAME version');
  await pack('demo-report', '2.3.0', { 'demo-merge': '^1.0.0' }, false, ' // changed');
  fs.rmSync(&#96;&#36;{LAB}/cache&#96;, { recursive: true, force: true });
  fs.rmSync(&#96;&#36;{APP}/node_modules&#96;, { recursive: true, force: true });
  await show(['ci', '--no-audit', '--fetch-retries=0'], {}, (l) =&gt; /EINTEGRITY|integrity checksum failed/.test(l));
  console.log('&#92;nB. someone edited package.json and forgot the lockfile');
  const j = JSON.parse(pj);
  j.dependencies['demo-upload'] = '^4.0.0';
  fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, JSON.stringify(j, null, 2) + '&#92;n');
  await show(['ci', '--no-audit'], {}, (l) =&gt; /EUSAGE|in sync|Missing:|Invalid:/.test(l));
} finally {
  fs.writeFileSync(&#96;&#36;{APP}/package.json&#96;, pj);
  stop();
}</code></pre>
<div class="out">A. the registry now serves different bytes for the SAME version
$ npm ci --no-audit --fetch-retries=0
npm error code EINTEGRITY
npm error sha512-S/8wue0a2SNx3iW/ib6a1QxGr11y/kmkO9shdgwETF/+kOTmksJ0A/B0dUNMgsLwmdQWqW4KemglwXdO4suB/g== integrity checksum failed when using sha512: wanted sha512-S/8wue0a2SNx3iW/ib6a1QxGr11y/kmkO9shdgwETF/+kOTmksJ0A/B0dUNMgsLwmdQWqW4KemglwXdO4suB/g== but got sha512-jk45xShfJAYGA0fBmiISKaJWyn2b/NBdQmD71/Zd4iTvXClLNkmOMIcWH4NFXILjvjXJF0356MVAsNox7FM5ng==. (236 bytes)
[exit 1]

B. someone edited package.json and forgot the lockfile
$ npm ci --no-audit
npm error code EUSAGE
npm error &#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
npm error Invalid: lock file's demo-upload@3.1.0 does not satisfy demo-upload@4.0.0
[exit 1]</div>
<p><code>EINTEGRITY</code> bảo vệ bạn khỏi việc nội dung đổi sau khi lockfile được ghi. Nó <strong>không</strong> bảo vệ nếu bản ngay từ đầu đã độc: lúc đó mã băm của bản độc được ghi vào lockfile và khớp mãi. Vì vậy một PR đổi lockfile phải được đọc như đổi mã. <code>npm audit signatures</code> còn kiểm chữ ký và chứng nhận nguồn gốc của gói do registry cấp; bài này không chạy nó vì registry giả không ký gì.</p>

<h3>Tự động hoá cập nhật: robot đề nghị, cổng quyết định</h3>
<p>Dependabot có bốn việc dễ lẫn. Theo tài liệu GitHub (đọc 09/12/2026):</p>
<div class="kv-grid">
<div class="kv"><span class="k">Alerts (cảnh báo)</span><span class="v">Soát nhánh mặc định khi có tư vấn mới hoặc cây phụ thuộc đổi. Chỉ tư vấn đã được GitHub duyệt mới sinh cảnh báo.</span></div>
<div class="kv"><span class="k">Malware alerts (cảnh báo mã độc)</span><span class="v">Trang riêng, có hỗ trợ npm. Cũng chỉ báo được khi gói đã bị gắn cờ, nên có độ trễ.</span></div>
<div class="kv"><span class="k">Security updates (vá bảo mật)</span><span class="v">PR nâng gói có lỗi. Bật trong cài đặt kho, không bắt buộc có tệp YAML.</span></div>
<div class="kv"><span class="k">Version updates (nâng phiên bản)</span><span class="v">PR theo lịch, khai trong <code>.github/dependabot.yml</code>.</span></div>
</div>
<p>Một tệp tối thiểu cho version updates. <strong>cooldown</strong> (thời gian chờ) cùng ý với <code>min-release-age</code>; tài liệu ghi nó chỉ áp cho version updates, và khi bạn không khai thì có sẵn thời gian chờ 3 ngày. Gom nhóm sâu hơn và Renovate ở <a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">bài 4.4</a>.</p>
<pre><code class="language-yaml"># .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7        # chỉ áp cho cập nhật phiên bản, không áp cho bản vá bảo mật
    groups:
      dev-tools:
        dependency-type: development</code></pre>
<p>Còn cổng. Workflow này chạy trên mỗi PR và mỗi ngày một lần, vì tư vấn mới có thể xuất hiện khi không ai đổi mã:</p>
<pre><code class="language-yaml">name: deps
on:
  pull_request:
  schedule:
    - cron: '30 1 * * *'      # tư vấn mới xuất hiện cả khi không ai đổi mã
permissions:
  contents: read
jobs:
  deps:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Use the npm the team tested (older npm silently ignores safety settings)
        run: npm install -g npm@11.19.0 &amp;&amp; npm -v
      - name: Install exactly the lockfile, run no install scripts
        run: npm ci --ignore-scripts --no-audit
      - name: Collect the report
        run: npm audit --json &gt; audit.json || true
      - name: Apply the team policy
        run: node security/gate.mjs audit.json package-lock.json security/triage.json "$(date -u +%F)"</code></pre>
<p><code>sca/07-config.mjs</code> đọc lại hai tệp YAML và cho actionlint (máy soát workflow) kiểm. Muốn tự chạy: lưu hai tệp YAML vào <code>sca/</code> (chỗ này chỉ để kiểm cú pháp; chỗ GitHub đọc chúng nói ngay dưới), cài thư viện đọc YAML bằng <code>npm install js-yaml@4</code> ở thư mục cha, và cần có actionlint:</p>
<pre><code class="language-javascript">// Đọc lại hai tệp YAML (cú pháp) và cho actionlint soi workflow.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = import.meta.dirname + '/';
for (const f of ['dependabot.yml', 'deps.yml']) {
  const doc = yaml.load(fs.readFileSync(here + f, 'utf8'));
  console.log(&#96;&#36;{f}: top-level keys = &#36;{Object.keys(doc).join(', ')}&#96;);
}
const r = spawnSync('actionlint', [here + 'deps.yml'], { encoding: 'utf8' });
console.log(&#96;actionlint deps.yml → &#36;{r.stdout.trim() || 'no findings'} [exit &#36;{r.status}]&#96;);</code></pre>
<div class="out">dependabot.yml: top-level keys = version, updates
deps.yml: top-level keys = name, on, permissions, jobs
actionlint deps.yml → no findings [exit 0]</div>
<h4>Đưa vào kho thật: đặt đúng chỗ</h4>
<p>GitHub không đọc gì trong <code>sca/</code>. Mỗi tệp phải nằm đúng đường dẫn:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">.github/workflows/deps.yml</span><span class="lz-v">Chép từ deps.yml. Sai thư mục thì không có job nào chạy.</span></div>
<div class="lz-layer"><span class="lz-k">.github/dependabot.yml</span><span class="lz-v">Chép từ dependabot.yml.</span></div>
<div class="lz-layer"><span class="lz-k">security/gate.mjs</span><span class="lz-v">Chép từ sca/gate.mjs.</span></div>
<div class="lz-layer"><span class="lz-k">security/triage.json</span><span class="lz-v">Tạo mới, nội dung ban đầu là {}.</span></div>
<div class="lz-layer"><span class="lz-k">.npmrc, package.json, package-lock.json</span><span class="lz-v">Ở gốc dự án, cũng commit.</span></div>
</div>
<p>Commit cả thư mục <code>security/</code>: thiếu nó, bước cuối của workflow không có tệp để chạy.</p>
<h4>Job đỏ chưa chặn được merge</h4>
<p>Mặc định, job <code>deps</code> đỏ chỉ là một dấu ✗ trên PR; nút Merge <strong>vẫn bấm được</strong>. Muốn nó chặn thật, vào Settings của kho, tạo hoặc sửa <strong>ruleset</strong> (Rules → Rulesets) hay <strong>branch protection</strong> cho nhánh chính, bật <em>Require status checks to pass</em> rồi thêm check <code>deps</code>. Theo tài liệu GitHub, một check phải từng chạy thành công trong kho trong 7 ngày gần đây mới chọn được, nên mở PR cho job chạy xanh một lần trước. Với tài khoản GitHub Free, luật nhánh này chỉ có hiệu lực ở kho <strong>công khai</strong>; kho riêng tư cần gói Pro hoặc Team (trả phí).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không kết nối GitHub) — trên kho của bạn, cần thấy:</strong> sau khi đặt các tệp như trên, mở một PR. Job <code>deps</code> đỏ khi còn dòng <code>BLOCK</code>, xanh khi không còn. Khi đã đặt required status check, PR có job đỏ bị khoá nút Merge (người có quyền bỏ qua luật vẫn có thể vượt). Dependabot đọc <code>dependabot.yml</code> từ nhánh mặc định và mở PR theo lịch. Lượt chạy theo lịch hằng ngày không gắn với PR nào, nên nó chỉ báo, không chặn gì. Đạt khi: log của job in đúng các dòng <code>BLOCK</code>/<code>REPORT</code> và dòng tổng, và một PR đỏ không gộp được.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Robot mở PR</span><span class="lz-d">Sau thời gian chờ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI cài đúng lockfile</span><span class="lz-d">npm ci, không chạy script, không có bí mật deploy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cổng áp chính sách</span><span class="lz-d">Chặn hoặc chỉ báo.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Test và chạy thử ảnh</span><span class="lz-d">Chứng minh app còn chạy, không chỉ build được.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Người đọc rồi gộp</span><span class="lz-d">Nhất là khi có bản major hoặc script cài đặt mới.</span></div>
</div>
<p><code>--ignore-scripts</code> có giá: một số gói cần script để tải hoặc dựng phần mã máy. Job soát phụ thuộc không chạy app nên tắt được; job build thì phải thử trên dự án của bạn trước khi tắt.</p>

<h3>Nếu registry không trả lời thì cổng làm gì?</h3>
<p>CI thật có lúc mất mạng hoặc dịch vụ audit lỗi. <code>sca/08-report-missing.mjs</code> chạy audit khi không có registry nào nghe cổng:</p>
<pre><code class="language-javascript">// Bẫy: registry không trả lời thì sao?
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { show, npm, LAB } from './registry.mjs';

// Không bật registry: cổng 20350 đang đóng
await show(['audit', '--fetch-retries=0'], {}, (l) =&gt; /audit endpoint|ECONNREFUSED/.test(l));
const r = await npm(['audit', '--json', '--fetch-retries=0']);
const json = r.text.slice(r.text.indexOf('{&#92;n'), r.text.lastIndexOf('&#92;n}') + 2);   // bỏ dòng cảnh báo của stderr
fs.writeFileSync(&#96;&#36;{LAB}/audit.broken.json&#96;, json);
const report = JSON.parse(json);
console.log('&#92;nkeys in audit.json:', Object.keys(report).join(', '));
console.log('a gate written as &#96;report.vulnerabilities ?? {}&#96; would count:', Object.keys(report.vulnerabilities ?? {}).length);
const g = spawnSync(process.execPath, [import.meta.dirname + '/gate.mjs',
  'audit.broken.json', 'app/package-lock.json', 'triage.json', '2026-12-09'], { cwd: LAB, encoding: 'utf8' });
console.log('our gate →', g.stdout.trim(), &#96;[exit &#36;{g.status}]&#96;);</code></pre>
<div class="out">$ npm audit --fetch-retries=0
npm warn audit request to http://127.0.0.1:20350/-/npm/v1/security/advisories/bulk failed, reason: connect ECONNREFUSED 127.0.0.1:20350
npm error audit endpoint returned an error
[exit 1]

keys in audit.json: message, error
a gate written as &#96;report.vulnerabilities ?? {}&#96; would count: 0
our gate → ERROR no audit report: request to http://127.0.0.1:20350/-/npm/v1/security/advisories/bulk failed, reason: connect ECONNREFUSED 127.0.0.1:20350 [exit 2]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — báo cáo rỗng bị đọc thành "không có lỗi".</strong> Tệp JSON lúc này không có khoá <code>vulnerabilities</code>. Một cổng viết <code>?? {}</code> cho gọn sẽ đếm được 0 và xanh. Cổng phải phân biệt "đã quét, không thấy gì" với "chưa quét được". Dòng <code>|| true</code> trong workflow chỉ an toàn vì bước sau tự kiểm điều này.</p></div>
<p><strong>Nghĩ như kẻ xấu.</strong> Người mở PR có thể sửa luôn <code>gate.mjs</code> hoặc <code>triage.json</code> để tự cấp cho mình một ngoại lệ tới năm 2099, sửa workflow trong <code>.github/</code> để bỏ cổng (job vẫn tên <code>deps</code>, vẫn xanh), hoặc sửa <code>.npmrc</code> để tắt lớp chặn hay trỏ sang registry khác. Cách phòng gồm hai việc, thiếu một là hở:</p>
<ol>
<li>Khai người phụ trách trong <strong>CODEOWNERS</strong> cho <code>security/</code>, <code>.github/</code> (gồm workflow và chính tệp CODEOWNERS) và <code>.npmrc</code>.</li>
<li>Bật <strong><em>Require review from Code Owners</em></strong> trong ruleset hoặc branch protection của nhánh chính. Riêng tệp CODEOWNERS chỉ gán và xin người review; <em>không</em> bắt buộc phải được duyệt mới gộp được.</li>
</ol>
<pre><code class="language-text"># .github/CODEOWNERS  (đổi @your-org/security-owners thành người hoặc nhóm của bạn)
/security/   @your-org/security-owners
/.github/    @your-org/security-owners
/.npmrc      @your-org/security-owners</code></pre>
<p>Người phụ trách phải có quyền ghi vào kho, và GitHub dùng CODEOWNERS ở nhánh đích của PR. Bạn không tự duyệt được PR của mình, nên kho một người sẽ cần người thứ hai hoặc phải chấp nhận bỏ qua luật một cách có ý thức. <code>allowScripts</code> nằm trong <code>package.json</code>: đội cần chặt hơn thì thêm cả tệp đó, đổi lại PR nâng gói nào cũng chờ người phụ trách. Cuối cùng, giới hạn độ dài ngoại lệ ngay trong cổng, đó là bài tập 3.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Mỗi công ty một khác; dưới đây là khung hay dùng để bạn nhận ra khi gặp.</p>
<ul>
<li><strong>Cổng chỉ chặn thứ đã thống nhất.</strong> Còn lại là cảnh báo có người nhận. <strong>SLA vá</strong> (hạn phải vá theo mức độ) do đội và khách chốt, không phải do bạn đoán.</li>
<li><strong>Ngoại lệ nằm trong kho mã.</strong> Có người duyệt, mã ticket, ngày hết hạn. Lịch sử Git thành bằng chứng khi khách kiểm tra.</li>
<li><strong>Registry nội bộ.</strong> Nhiều đội trỏ <code>npm</code> qua một kho trung gian. Khi đó <code>npm audit</code> phụ thuộc việc kho đó có trả lời đường audit hay không.</li>
<li><strong>Cẩn thận dữ liệu của khách.</strong> Audit gửi danh sách gói lên registry. Ở dự án outsourcing, hỏi quy định trước khi gửi gì ra dịch vụ ngoài.</li>
<li><strong>Intern tuần đầu hay được giao:</strong> "PR của Dependabot đỏ, xem giúp". Làm theo thứ tự: đọc gói nào đổi và đổi major không, <code>npm explain</code>, đọc ghi chú phát hành, chạy test, ghi kết luận vào PR. Không tự bấm <code>--force</code>.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một danh sách ngắn là đủ</h3>
<p>Theo mô tả hiện tại, GitHub Actions của cuongthai.com chạy lint và typecheck; hai việc đó soát cách viết và kiểu dữ liệu, không soát thư viện. Ảnh Docker được build ở máy nhà, VPS chỉ kéo về. Vậy chỗ đáng hỏi: lúc build, phụ thuộc có được cài đúng lockfile (<code>npm ci</code>) không, và script cài đặt nào đang chạy trên máy cầm quyền đẩy ảnh?</p>
<p>Với một người tự vận hành, bấy nhiêu thường đủ: Dependabot alerts và security updates, <code>npm ci</code> trong Dockerfile, một lệnh <code>npm audit --omit=dev</code> đọc trước khi deploy. Tệp chính sách và phiếu ngoại lệ đáng thêm khi có người thứ hai cùng gộp mã, khi khách đòi bằng chứng, hoặc khi cảnh báo nhiều tới mức bạn bắt đầu lờ đi.</p>
<div class="note-ct">Sự cố 18/08/2026 của cuongthai.com: ảnh backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc), build xanh, đẩy xanh, rồi API trả 502 khoảng bảy phút. Đó không phải sự cố phụ thuộc có lỗ hổng, nhưng bài học dùng được cho cập nhật tự động: PR nâng gói mà build xanh chưa chứng minh ảnh chạy được.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "npm audit sạch thì dự án đã an toàn chưa?"</strong> Mẫu: "Chưa. Audit chỉ so phiên bản với tư vấn đã công bố. Gói độc mới đăng, lỗi chưa ai báo và lỗi trong mã của mình đều không hiện." Đào sâu: <em>vì sao gói độc mới không hiện?</em> Vì chưa ai phân tích và đăng tư vấn. Lỗi hay gặp: trả lời "an toàn vì 0 vulnerabilities".</p>
<p><strong>Intern/fresher — "npm install khác npm ci chỗ nào, CI dùng cái nào?"</strong> Mẫu: "CI dùng <code>npm ci</code>: cài đúng lockfile, không ghi lại lockfile, lệch với package.json thì báo lỗi." Đào sâu: <em>vì sao không để CI tự giải phiên bản?</em> Vì hai lần build cùng commit có thể ra hai bộ thư viện. Lỗi hay gặp: không commit lockfile.</p>
<p><strong>1–2 năm — "30 cảnh báo, bạn bắt đầu từ đâu?"</strong> Mẫu: "Tách thứ lên production, vá những cái có bản vá trong khoảng, kiểm khả năng chạy tới cho phần còn lại, cái nào hoãn thì ghi người và hạn." Đào sâu: <em>vì sao không xếp theo CVSS thôi?</em> Vì CVSS không biết app bạn dùng hàm nào. Lỗi hay gặp: <code>npm audit fix --force</code> rồi mong test bắt hết.</p>
<p><strong>3+ năm — "Thiết kế phòng thủ chống gói độc cho CI."</strong> Mẫu: "Nhiều lớp: lockfile và <code>npm ci</code>, thời gian chờ cho bản mới kèm đường ngoại lệ cho bản vá khẩn, duyệt script cài đặt, bước cài không có bí mật và token chỉ đọc, review thay đổi lockfile, có cách tra nhanh ai đang dùng bản bị gắn cờ." Đào sâu: <em>vì sao tắt script chưa đủ?</em> Vì mã trong gói vẫn chạy khi được import. Lỗi hay gặp: chỉ kể tên một công cụ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu các tệp vào <code>sca/</code>, chạy lần lượt <code>node sca/01-install.mjs</code> tới <code>node sca/06-lock.mjs</code>. Đối chiếu các dòng <code>BLOCK</code>/<code>REPORT</code>.</li>
<li>Trong <code>sca/registry.mjs</code>, đổi tuổi của <code>demo-color</code> 1.4.3 từ <code>1</code> thành <code>30</code>, chạy lại <code>01-install.mjs</code> rồi <code>05-malicious.mjs</code>. Xem lượt D và giải thích vì sao thời gian chờ không còn đỡ được. Làm xong đổi lại.</li>
<li>Sửa hàm <code>decide</code> trong <code>sca/gate.mjs</code>: ngoại lệ có <code>until</code> xa hơn 30 ngày kể từ <code>today</code> thì không được chấp nhận, và in lý do riêng cho trường hợp này (đừng để nó báo nhầm là đã hết hạn). Chạy lại <code>01</code>, <code>03</code>, <code>04</code>; sửa <code>until</code> của phiếu DEMO-2026-0002 trong <code>tmp/sca-lab/triage.json</code> thành <code>2099-01-01</code>, rồi từ <code>tmp/sca-lab</code> gõ <code>node ../../sca/gate.mjs audit.after.json app/package-lock.json triage.json 2026-12-09</code>.</li>
<li>Trên một dự án của chính bạn, chạy <code>npm audit</code> và <code>npm audit --omit=dev</code>. Chọn một cảnh báo, chạy <code>npm explain</code> cho gói đó và viết hai câu: có chạy tới không, bằng chứng gì.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 lượt D in <code>demo-color 1.4.3</code> (kèm dấu vết nếu npm của bạn còn chạy script chưa duyệt); bước 3 ngoại lệ năm 2099 cho dòng <code>BLOCK  demo-upload  DEMO-2026-0002</code> kèm lý do riêng của bạn và mã thoát 1 (<code>echo $?</code>); bước 4 có hai câu kết luận ghi được vào PR.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SCA (phân tích thành phần phần mềm)</span><span class="v">Soát thư viện của người khác trong dự án.</span></div>
<div class="kv"><span class="k">Advisory (tư vấn lỗ hổng)</span><span class="v">Bản tin công khai gói nào, phiên bản nào có lỗi gì.</span></div>
<div class="kv"><span class="k">Transitive dependency (phụ thuộc bắc cầu)</span><span class="v">Gói do gói của bạn kéo theo.</span></div>
<div class="kv"><span class="k">Lockfile (tệp khoá phiên bản)</span><span class="v">Ghi đúng phiên bản và mã băm đã cài.</span></div>
<div class="kv"><span class="k">postinstall (script sau khi cài)</span><span class="v">Mã có thể chạy ngay lúc cài gói.</span></div>
<div class="kv"><span class="k">Reachability (khả năng chạy tới)</span><span class="v">App có đi tới được đoạn mã lỗi không.</span></div>
<div class="kv"><span class="k">Cooldown (thời gian chờ)</span><span class="v">Chưa nhận bản vừa đăng trong vài ngày.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Audit trả lời "có tư vấn đã công bố không", không trả lời "có an toàn không".</li>
<li>Quyết định theo thứ tự: có lên production, vá rẻ không, chạy tới được không, ai cho hoãn tới ngày nào.</li>
<li>Bản độc vừa đăng cần lớp khác: <code>npm ci</code>, thời gian chờ, duyệt script, bước cài không có bí mật.</li>
<li>Lockfile bảo đảm đúng byte đã chọn, không bảo đảm byte đó tốt.</li>
<li>Không có báo cáo thì cổng phải đỏ.</li>
<li>Robot đề nghị cập nhật; chính sách, test và con người mới quyết.</li>
</ul>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-audit" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm audit</span><span class="lc-sub">Dữ liệu nào được gửi đi, mã thoát, audit-level, audit fix.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/using-npm/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">npm config</span><span class="lc-sub">min-release-age, ignore-scripts, strict-allow-scripts.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-install-scripts" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">npm install-scripts</span><span class="lc-sub">Duyệt hoặc từ chối script cài đặt của phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">npm ci</span><span class="lc-sub">Cài đúng lockfile trong CI.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Dependabot options reference</span><span class="lc-sub">schedule, groups, cooldown và các khoá khác của dependabot.yml.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">About code owners</span><span class="lc-sub">CODEOWNERS làm gì, và khi nào việc duyệt mới thành bắt buộc.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/concepts/supply-chain-security/malware-alerts" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Dependabot malware alerts</span><span class="lc-sub">Cảnh báo gói bị gắn cờ mã độc, và giới hạn của nó.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PyPI: Ultralytics attack analysis</span><span class="lc-sub">Phân tích chính thức một bản phát hành độc của gói thật.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">oss-security: xz/liblzma backdoor</span><span class="lc-sub">Thư báo cửa hậu ngày 29/03/2024.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — OSV-Scanner, Snyk, OWASP Dependency-Check and Trivy fs compared|||4.2 — So sánh OSV-Scanner, Snyk, OWASP Dependency-Check và Trivy fs",
      slug: "dso-4-2-osv",
      type: "LESSON",
      isFreePreview: true,
      description: "So bốn máy quét thư viện theo nguồn dữ liệu, tệp đọc được, Maven/Gradle so với npm, độ phủ, độ nhiễu và mã thoát, kèm máy quét mô phỏng tự chạy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Software composition analysis</span>
<h2>A dependency scanner is only as good as two things it can read: your exact versions and the advisory book it looks them up in</h2>
<p class="lead">One repository, four scanners, possibly four different numbers. This lesson explains why, compares OSV-Scanner, Snyk, OWASP Dependency-Check and Trivy fs, and has you write a simulated scanner so you can see what makes one miss things or raise false alarms. Afterwards you can pick a tool for a Node or Java project and say why.</p>

<h3>The story: "mine says 3, yours says 11"</h3>
<p>First week of an internship: "Check the report service's libraries and send me the number." You run one tool and see 3 findings. A teammate runs another and sees 11. Nobody typed a wrong command. The two tools read different files, consult different books and have different defaults.</p>
<p>Analogy: two people checking expiry dates in a kitchen. One reads the <em>delivery invoice</em> and looks batch numbers up in a recall list. The other opens <em>every box in the cupboard</em>, reads a faded label and guesses what it is. The first never sees the box someone brought in by hand. The second sees it, but sometimes misreads a label.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Legacy Code 6.2 — Checking libraries</a>: <strong>SCA</strong> (software composition analysis: matching the libraries you use against vulnerability records), <strong>CVE</strong> (a public identifier for one vulnerability), <strong>CVSS</strong> (a 0–10 severity score), plus a real Dependency-Check run on an old Java project.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1 — npm audit</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2 — Semver and lockfiles</a>: a <strong>lockfile</strong> records the exact installed versions, while <code>^3.0.0</code> is only a range.</p></div>
<p>The policy gate, expiring exception tickets and malicious packages belong to <a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">lesson 4.1</a>, just before this one. We do not repeat those. What is new here: which book, which files, what kind of matching, and which exit code each tool returns.</p>

<h3>A scan has three parts</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Part 1</span><span class="lz-t">Inventory</span><span class="lz-d">Which packages and versions the project uses, read from a lockfile, a manifest (a declaration file such as package.json or pom.xml) or built files (JARs).</span></div>
<div class="lz-step"><span class="lz-k">Part 2</span><span class="lz-t">Advisory book</span><span class="lz-d">The list of "which package, which version range, has which flaw", downloaded or queried over the network.</span></div>
<div class="lz-step"><span class="lz-k">Part 3</span><span class="lz-t">Match and answer</span><span class="lz-d">Compare part 1 with part 2, print a report, return an exit code to the pipeline.</span></div>
</div>
<p>An <strong>advisory</strong> is one entry in that book. An <strong>exit code</strong> is the number a command returns when it ends; CI (the machine that checks every push) reads it to turn green or red. A mistake in any part gives a wrong report, even if the other two are perfect.</p>

<h3>Data sources: NVD, GHSA, OSV</h3>
<table><thead><tr><th>Source</th><th>Maintainer</th><th>How it names the affected thing</th><th>Remember</th></tr></thead><tbody>
<tr><td><strong>NVD</strong> (US National Vulnerability Database)</td><td>NIST (US standards institute)</td><td><strong>CPE</strong> (a standard "product" name: vendor, product, version)</td><td>Adds scores and CPEs to CVEs. It does not name npm or Maven packages.</td></tr>
<tr><td><strong>GHSA</strong> (GitHub Advisory Database)</td><td>GitHub</td><td>Ecosystem + package name + version range</td><td>Has GitHub-reviewed entries, unreviewed ones (fed automatically from NVD) and malware entries.</td></tr>
<tr><td><strong>OSV</strong> (Open Source Vulnerabilities)</td><td>The osv.dev project; the schema is published by OpenSSF</td><td>Same style: ecosystem + package name + range</td><td>Aggregates many books, including GHSA, Linux distribution ones and malicious packages (<code>MAL-</code> ids).</td></tr>
</tbody></table>
<p>An advisory can also lose its effect. <strong>withdrawn</strong> = the publisher has taken the advisory back, for example because it was wrong or a duplicate. The record stays in the book with its withdrawal date, and a scanner should not count it. In this lesson's sample data, <code>DEMO-GHSA-0106</code> is one of these.</p>
<p>An <strong>ecosystem</strong> is the "market" a package comes from: npm, Maven, PyPI. The same name in two markets means two different packages.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A flaw gets a CVE id</div><div class="lz-nsub">NVD takes it in and may add a CPE and a score.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ecosystem books</div><div class="lz-nsub">GHSA records the real package name and range. One flaw can carry both a GHSA id and a CVE id.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Aggregator</div><div class="lz-nsub">OSV brings many books into one format and links duplicate ids through the aliases field.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Scanner</div><div class="lz-nsub">Each tool picks its own books, so results differ.</div></div></div>
</div>
<p>A change worth knowing in an interview: starting <strong>15 April 2026</strong>, NIST announced that it prioritises enrichment for only part of the CVEs: those in the KEV catalogue (actively exploited flaws, kept by the US agency CISA), software used by the US federal government, and "critical software". All CVEs are still added to NVD, but the rest are categorised as not scheduled for immediate enrichment. For you: a scanner relying <strong>only</strong> on NVD CPEs can stay silent about a new CVE even though the flaw is real.</p>

<h3>Run 1: one flaw, two ways of writing it down</h3>
<p>You need Node 22 or later and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Make an empty folder containing a folder <code>osv42</code>, save the lesson's files into <code>osv42/</code> and always run commands from the parent folder. Nothing to install, no network. <strong>Every package, version and <code>DEMO-…</code> id is invented.</strong> Output was produced on the authoring machine (macOS arm64, Node 26.8.1).</p>
<p><code>osv42/data.mjs</code> holds the sample advisory books and three sample LabFlow "projects":</p>
<pre><code class="language-javascript">// Sample data: every package, version and DEMO-* id is invented for this lesson.
import fs from 'node:fs';
export const DIR = 'tmp/osv42';

const npmAdv = (id, name, events, more = {}) =&gt; ({ id, ...more,
  affected: [{ package: { ecosystem: 'npm', name }, ranges: [{ type: 'SEMVER', events }] }] });
const mvnAdv = (id, name, events, more = {}) =&gt; ({ id, ...more,
  affected: [{ package: { ecosystem: 'Maven', name }, ranges: [{ type: 'ECOSYSTEM', events }] }] });

// OSV/GHSA style: states "ecosystem + package name + version range" directly
export const OSV = [
  npmAdv('DEMO-GHSA-0101', 'lab-xml', [{ introduced: '0' }, { fixed: '1.4.0' }], { aliases: ['DEMO-CVE-0101'] }),
  npmAdv('DEMO-GHSA-0102', 'lab-upload', [{ introduced: '3.0.0' }, { fixed: '3.2.1' }]),
  npmAdv('DEMO-GHSA-0103', 'lab-testkit', [{ introduced: '0' }, { last_affected: '0.9.0' }]),
  mvnAdv('DEMO-GHSA-0104', 'org.demo:json-codec', [{ introduced: '2.0.0' }, { fixed: '2.5.0' }], { aliases: ['DEMO-CVE-0104'] }),
  mvnAdv('DEMO-GHSA-0105', 'org.demo:web-starter', [{ introduced: '0' }, { fixed: '3.0.5' }]),
  npmAdv('DEMO-GHSA-0106', 'lab-cache', [{ introduced: '0' }], { withdrawn: '2026-10-01T00:00:00Z' }),
];

// NVD style: a CVE tied to a CPE (a "product" name), not to an npm/Maven package name
export const NVD = [
  { id: 'DEMO-CVE-0101', cpe: 'cpe:2.3:a:demo:xml', versionEndExcluding: '1.4.0' },
  { id: 'DEMO-CVE-0104', cpe: null },                       // nobody has assigned a CPE yet
  { id: 'DEMO-CVE-0200', cpe: 'cpe:2.3:a:demo:cache', versionEndExcluding: '7.0.0' }, // a flaw in the cache SERVER
  { id: 'DEMO-CVE-0300', cpe: 'cpe:2.3:a:demo:oldpdf', versionEndExcluding: '2.0.0' },
];

const pkg = {
  name: 'labflow-api', version: '1.0.0',
  dependencies: { 'lab-pdf': '^2.0.0', 'lab-upload': '^3.0.0', 'lab-cache': '^4.0.0' },
  devDependencies: { 'lab-testkit': '^0.9.0' },
};
const lock = {
  name: 'labflow-api', version: '1.0.0', lockfileVersion: 3,
  packages: {
    '': pkg,
    'node_modules/lab-pdf': { version: '2.1.0', dependencies: { 'lab-xml': '^1.0.0' } },
    'node_modules/lab-xml': { version: '1.2.0' },
    'node_modules/lab-upload': { version: '3.2.1' },
    'node_modules/lab-cache': { version: '4.0.0' },
    'node_modules/lab-testkit': { version: '0.9.0', dev: true },
  },
};
const pom = &#96;&lt;project&gt;
  &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
  &lt;groupId&gt;vn.demo&lt;/groupId&gt;&lt;artifactId&gt;labflow-report&lt;/artifactId&gt;&lt;version&gt;1.0.0&lt;/version&gt;
  &lt;parent&gt;&lt;groupId&gt;org.demo&lt;/groupId&gt;&lt;artifactId&gt;demo-parent&lt;/artifactId&gt;&lt;version&gt;3.0.0&lt;/version&gt;&lt;/parent&gt;
  &lt;dependencies&gt;
    &lt;dependency&gt;&lt;groupId&gt;org.demo&lt;/groupId&gt;&lt;artifactId&gt;web-starter&lt;/artifactId&gt;&lt;/dependency&gt;
    &lt;dependency&gt;&lt;groupId&gt;org.demo&lt;/groupId&gt;&lt;artifactId&gt;cache-client&lt;/artifactId&gt;&lt;version&gt;4.0.0&lt;/version&gt;&lt;/dependency&gt;
  &lt;/dependencies&gt;
&lt;/project&gt;
&#96;;
const gradle = &#96;# This is a Gradle generated file for dependency locking.
org.demo:cache-client:4.0.0=runtimeClasspath
org.demo:json-codec:2.3.0=runtimeClasspath
org.demo:web-starter:3.0.0=runtimeClasspath
empty=annotationProcessor
&#96;;

export function write() {
  fs.rmSync(DIR, { recursive: true, force: true });
  for (const d of ['with-lock', 'no-lock', 'maven', 'gradle/libs', 'empty']) fs.mkdirSync(&#96;&#36;{DIR}/&#36;{d}&#96;, { recursive: true });
  const json = (f, o) =&gt; fs.writeFileSync(&#96;&#36;{DIR}/&#36;{f}&#96;, JSON.stringify(o, null, 2) + '&#92;n');
  json('with-lock/package.json', pkg);
  json('with-lock/package-lock.json', lock);
  json('no-lock/package.json', pkg);
  fs.writeFileSync(&#96;&#36;{DIR}/maven/pom.xml&#96;, pom);
  fs.writeFileSync(&#96;&#36;{DIR}/gradle/gradle.lockfile&#96;, gradle);
  fs.writeFileSync(&#96;&#36;{DIR}/gradle/libs/oldpdf-1.1.0.jar&#96;, 'fake jar: only the file name matters here&#92;n'); // copied into the repository by hand
}</code></pre>
<p><code>osv42/01-sources.mjs</code>:</p>
<pre><code class="language-javascript">// One flaw, two ways of writing it down.
import { NVD, OSV } from './data.mjs';
console.log('MÔ PHỎNG (không phải NVD/GHSA/OSV thật) — mã DEMO-* bịa; khuôn trường theo ossf.github.io/osv-schema');
const nvd = NVD.find((r) =&gt; r.id === 'DEMO-CVE-0101');
const osv = OSV.find((r) =&gt; r.id === 'DEMO-GHSA-0101');
console.log('NVD style :', JSON.stringify(nvd));
console.log('OSV style :', JSON.stringify(osv.affected[0]));
console.log('aliases   :', osv.id, '=', osv.aliases.join(', '));

// Two sources report it: counting ids gives two, merging aliases gives one
const reports = [{ source: 'ghsa', id: 'DEMO-GHSA-0101', aliases: ['DEMO-CVE-0101'] }, { source: 'nvd', id: 'DEMO-CVE-0101', aliases: [] }];
const groups = [];
for (const r of reports) {
  const ids = new Set([r.id, ...r.aliases]);
  const g = groups.find((x) =&gt; [...ids].some((i) =&gt; x.has(i)));
  if (g) ids.forEach((i) =&gt; g.add(i));
  else groups.push(ids);
}
console.log(&#96;counted by id: &#36;{new Set(reports.map((r) =&gt; r.id)).size} | after merging aliases: &#36;{groups.length}&#96;);</code></pre>
<pre><code class="language-bash">node osv42/01-sources.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải NVD/GHSA/OSV thật) — mã DEMO-* bịa; khuôn trường theo ossf.github.io/osv-schema
NVD style : {"id":"DEMO-CVE-0101","cpe":"cpe:2.3:a:demo:xml","versionEndExcluding":"1.4.0"}
OSV style : {"package":{"ecosystem":"npm","name":"lab-xml"},"ranges":[{"type":"SEMVER","events":[{"introduced":"0"},{"fixed":"1.4.0"}]}]}
aliases   : DEMO-GHSA-0101 = DEMO-CVE-0101
counted by id: 2 | after merging aliases: 1</div>
<p>Look at the <code>NVD style</code> and <code>OSV style</code> lines. The NVD style says "product <code>demo:xml</code>". The OSV style says "package <code>lab-xml</code> on npm". To use the NVD line on your project, a tool has to <em>guess</em> whether package <code>lab-xml</code> is product <code>demo:xml</code>. The OSV line matches directly by name. The last line shows a counting trap: two books report one flaw, counting ids gives 2, merging aliases gives 1.</p>

<h3>A lockfile is mandatory</h3>
<p>An advisory says "affected below 1.4.0". To answer, a tool needs <strong>one version</strong>, not a range. <code>package.json</code> only gives ranges and does not list <strong>transitive dependencies</strong> (packages pulled in by your packages).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">package.json</span><span class="lz-v">Only the libraries you typed, with ranges such as ^2.0.0. No real version, no transitive packages.</span></div>
<div class="lz-layer"><span class="lz-k">package-lock.json</span><span class="lz-v">Every package in the tree with one version each, and which ones are development only.</span></div>
<div class="lz-layer"><span class="lz-k">node_modules / Docker image</span><span class="lz-v">What is really on the machine. Image scanning belongs to chapter 5.</span></div>
</div>
<p><code>osv42/match.mjs</code> is the core of the simulated scanner. <code>inRange</code> follows the OSV range rules: <code>introduced</code> (affected from here), <code>fixed</code> (no longer affected from here), <code>last_affected</code> (the last affected version).</p>
<pre><code class="language-javascript">// SIMULATED scanner: reads dependency files and compares them with OSV-style advisories.
import fs from 'node:fs';
import { OSV } from './data.mjs';

// Compare x.y.z versions (ignores suffixes such as -beta, -SNAPSHOT: real tools must handle them)
export function cmp(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &lt; (y[i] ?? 0) ? -1 : 1;
  return 0;
}

// OSV range rule: walk the events, already sorted in ascending order
export function inRange(version, events) {
  let hit = false;
  for (const e of events) {
    if (e.introduced !== undefined &amp;&amp; (e.introduced === '0' || cmp(version, e.introduced) &gt;= 0)) hit = true;
    if (e.fixed !== undefined &amp;&amp; cmp(version, e.fixed) &gt;= 0) hit = false;
    if (e.last_affected !== undefined &amp;&amp; cmp(version, e.last_affected) &gt; 0) hit = false;
  }
  return hit;
}

export function read(dir) {
  const file = (f) =&gt; (fs.existsSync(&#96;&#36;{dir}/&#36;{f}&#96;) ? fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8') : null);
  let text;
  if ((text = file('package-lock.json'))) {
    return Object.entries(JSON.parse(text).packages).filter(([path]) =&gt; path).map(([path, p]) =&gt; ({
      ecosystem: 'npm', name: path.split('node_modules/').pop(), version: p.version, dev: !!p.dev }));
  }
  if ((text = file('gradle.lockfile'))) {
    return text.split('&#92;n').filter((l) =&gt; /^[^#].*:.*:.*=/.test(l)).map((l) =&gt; {
      const [g, a, version] = l.split('=')[0].split(':');
      return { ecosystem: 'Maven', name: &#96;&#36;{g}:&#36;{a}&#96;, version };
    });
  }
  if ((text = file('pom.xml'))) {                    // ONLY reads the text of the file, no tree resolution
    return [...text.matchAll(/&lt;dependency&gt;([&#92;s&#92;S]*?)&lt;&#92;/dependency&gt;/g)].map(([, d]) =&gt; {
      const tag = (t) =&gt; d.match(new RegExp(&#96;&lt;&#36;{t}&gt;(.*?)&lt;/&#36;{t}&gt;&#96;))?.[1];
      return { ecosystem: 'Maven', name: &#96;&#36;{tag('groupId')}:&#36;{tag('artifactId')}&#96;, version: tag('version') ?? null };
    });
  }
  if ((text = file('package.json'))) {               // only RANGES, no versions
    const p = JSON.parse(text);
    return Object.entries({ ...p.dependencies }).map(([name, range]) =&gt; ({ ecosystem: 'npm', name, version: null, range }));
  }
  return [];
}

export function match(pkgs, db = OSV) {
  const found = [], unknown = [];
  for (const p of pkgs) {
    if (!p.version) { unknown.push(p); continue; }
    for (const adv of db) {
      if (adv.withdrawn) continue;                   // withdrawn advisory
      for (const a of adv.affected) {
        if (a.package.ecosystem !== p.ecosystem || a.package.name !== p.name) continue;
        if (a.ranges.some((r) =&gt; inRange(p.version, r.events))) found.push({ id: adv.id, ...p });
      }
    }
  }
  return { found, unknown };
}</code></pre>
<p><code>osv42/02-lockfile.mjs</code>:</p>
<pre><code class="language-javascript">// With a lockfile, without one, and a folder with nothing in it.
import { write, DIR } from './data.mjs';
import { read, match } from './match.mjs';
write();
console.log('MÔ PHỎNG (không phải OSV-Scanner/Trivy thật) — luật khoảng theo ossf.github.io/osv-schema');
for (const d of ['with-lock', 'no-lock', 'empty']) {
  const pkgs = read(&#96;&#36;{DIR}/&#36;{d}&#96;);
  const { found, unknown } = match(pkgs);
  console.log(&#96;&#92;n== &#36;{d}: &#36;{pkgs.length} packages read&#96;);
  for (const f of found) console.log(&#96;FOUND   &#36;{f.name}@&#36;{f.version} &#36;{f.id}&#36;{f.dev ? ' (dev)' : ''}&#96;);
  for (const u of unknown) console.log(&#96;UNKNOWN &#36;{u.name} &#36;{u.range ?? ''} -&gt; no exact version&#96;);
  if (!pkgs.length) console.log('NOTHING SCANNED (this is not "clean")');
}</code></pre>
<div class="out">MÔ PHỎNG (không phải OSV-Scanner/Trivy thật) — luật khoảng theo ossf.github.io/osv-schema

== with-lock: 5 packages read
FOUND   lab-xml@1.2.0 DEMO-GHSA-0101
FOUND   lab-testkit@0.9.0 DEMO-GHSA-0103 (dev)

== no-lock: 3 packages read
UNKNOWN lab-pdf ^2.0.0 -&gt; no exact version
UNKNOWN lab-upload ^3.0.0 -&gt; no exact version
UNKNOWN lab-cache ^4.0.0 -&gt; no exact version

== empty: 0 packages read
NOTHING SCANNED (this is not "clean")</div>
<p>Three results, three meanings. With a lockfile the tool can answer, including <code>lab-xml</code>, which you never typed (it arrives through <code>lab-pdf</code>). <code>lab-upload</code> 3.2.1 is not reported because it is exactly the fixed version. Without a lockfile the tool only knows ranges and must say "unknown". The empty folder means nothing was scanned at all.</p>
<p>Real tools handle this differently. OSV-Scanner's supported JavaScript files are <code>package-lock.json</code>, <code>yarn.lock</code>, <code>pnpm-lock.yaml</code> and <code>bun.lock</code>; <code>package.json</code> is not listed. Trivy fs finds npm vulnerabilities through lockfiles. Snyk needs <code>package-lock.json</code>, and its docs say to run <code>npm install</code> to generate one if missing.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the report says 0 vulnerabilities, so we are clean".</strong> Zero can mean the tool could not read any file: wrong folder, lockfile listed in <code>.gitignore</code>, or the scan ran before the step that creates the lockfile. Before celebrating, read the "how many packages were scanned" line and make the gate fail when it is 0.</p></div>

<h3>Where Maven and Gradle differ from npm</h3>
<p>npm writes a lockfile by default. <strong>Maven</strong> (a Java build tool) has none: <code>pom.xml</code> is a declaration, and Maven computes the real tree at build time. With Spring Boot, many dependencies have no <code>&lt;version&gt;</code> because a <strong>parent</strong> or <strong>BOM</strong> (a shared version list) decides it. <strong>Gradle</strong> can lock versions, but you have to turn it on.</p>
<p><code>osv42/03-java.mjs</code> deliberately reads <code>pom.xml</code> naively, without resolving the tree:</p>
<pre><code class="language-javascript">// One Java service: read pom.xml naively, then read gradle.lockfile.
import { write, DIR } from './data.mjs';
import { read, match } from './match.mjs';
write();
console.log('MÔ PHỎNG (không phải Maven/Gradle/máy quét thật) — KHÔNG giải cây phụ thuộc');
for (const d of ['maven', 'gradle']) {
  const pkgs = read(&#96;&#36;{DIR}/&#36;{d}&#96;);
  console.log(&#96;&#92;n== &#36;{d}&#96;);
  for (const p of pkgs) console.log(&#96;read    &#36;{p.name} &#36;{p.version ?? '(no &lt;version&gt;: managed by parent)'}&#96;);
  const { found } = match(pkgs);
  console.log(found.length ? found.map((f) =&gt; &#96;FOUND   &#36;{f.name}@&#36;{f.version} &#36;{f.id}&#96;).join('&#92;n') : 'FOUND   nothing');
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Maven/Gradle/máy quét thật) — KHÔNG giải cây phụ thuộc

== maven
read    org.demo:web-starter (no &lt;version&gt;: managed by parent)
read    org.demo:cache-client 4.0.0
FOUND   nothing

== gradle
read    org.demo:cache-client 4.0.0
read    org.demo:json-codec 2.3.0
read    org.demo:web-starter 3.0.0
FOUND   org.demo:json-codec@2.3.0 DEMO-GHSA-0104
FOUND   org.demo:web-starter@3.0.0 DEMO-GHSA-0105</div>
<p>Same service: reading the text of <code>pom.xml</code> gives 0 findings, reading <code>gradle.lockfile</code> gives 2. One of them, <code>json-codec</code>, never appears in <code>pom.xml</code> because it is transitive.</p>
<p>Real scanners are <strong>not</strong> that naive, but resolving the tree costs extra work:</p>
<table><thead><tr><th>Tool</th><th>How it gets the Maven tree</th><th>The price</th></tr></thead><tbody>
<tr><td>OSV-Scanner</td><td>Resolves from <code>pom.xml</code> by default using the deps.dev service; can fetch from a Maven repository instead with <code>--data-source=native</code></td><td>Needs network. The docs say test-scope dependencies are not supported yet.</td></tr>
<tr><td>Trivy fs</td><td>Reads <code>pom.xml</code> and queries Maven repositories; only compile, runtime, import and empty scopes</td><td>With <code>--offline-scan</code> some dependencies may be skipped.</td></tr>
<tr><td>Snyk</td><td>The docs require <code>mvn install</code> before testing a Maven project</td><td>Scanning depends on the build working.</td></tr>
<tr><td>Dependency-Check</td><td>Usually runs as a Maven or Gradle plugin inside the build</td><td>The project has to build.</td></tr>
</tbody></table>
<p>A Maven <strong>scope</strong> says when a library is used: compile time, run time or only in tests. For Gradle, add this to <code>build.gradle</code>, run <code>./gradlew dependencies --write-locks</code> and commit <code>gradle.lockfile</code>:</p>
<pre><code class="language-text">dependencyLocking {
    lockAllConfigurations()
}</code></pre>
<p>(not run in this lesson.) Per the Gradle docs, this does not lock the buildscript's own configurations. The Maven tree is shown by <code>mvn dependency:tree</code>, met in the <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-9-3-phu-thuoc">library regression lesson</a>.</p>

<h3>Coverage and noise</h3>
<p><strong>Coverage</strong>: of the real problems, how many does the tool see. <strong>Noise</strong>: of what it shouts about, how much is wrong. A <strong>false positive</strong> is a smoke alarm set off by toast. A <strong>false negative</strong> is a real fire with a silent alarm. The second is worse because you do not know it happened.</p>
<p><code>osv42/04-noise.mjs</code> scores two matching methods on the same data. Method A is in the spirit of lockfile readers. Method B inspects files and guesses a CPE, hinting at the idea behind Dependency-Check. <strong>This is not a measurement of real tools.</strong> The lesson's guess is far cruder than Dependency-Check (the real tool collects "evidence" about vendor, product and version and rates its confidence).</p>
<pre><code class="language-javascript">// Coverage and noise: two matching methods, one set of libraries, scored against the answer key.
import fs from 'node:fs';
import { write, DIR, NVD } from './data.mjs';
import { read, match, cmp } from './match.mjs';
write();
const pkgs = [...read(&#96;&#36;{DIR}/with-lock&#96;), ...read(&#96;&#36;{DIR}/gradle&#96;)];
// A hand-copied .jar: no lockfile lists it, only FILE inspection sees it
const jars = fs.readdirSync(&#96;&#36;{DIR}/gradle/libs&#96;).map((f) =&gt; {
  const [, name, version] = f.match(/^(.+)-(&#92;d+&#92;.&#92;d+&#92;.&#92;d+)&#92;.jar$/);
  return { name, version, file: &#96;libs/&#36;{f}&#96; };
});

// Answer key known to whoever made the data (real life has NONE)
const TRUTH = ['lab-xml', 'lab-testkit', 'org.demo:json-codec', 'org.demo:web-starter', 'libs/oldpdf-1.1.0.jar'];

// A. match by package name + version range
const byPackage = match(pkgs).found.map((f) =&gt; f.name);

// B. guess the "product" (CPE) from the name, then look it up NVD-style. A very crude guess, to show the failure mode
const guess = (name, cpe) =&gt; name.split(/[-:.]/).includes(cpe.split(':').pop());
const byCpe = [...pkgs, ...jars].filter((p) =&gt; NVD.some((v) =&gt; v.cpe &amp;&amp; guess(p.name, v.cpe)
  &amp;&amp; cmp(p.version, v.versionEndExcluding) &lt; 0)).map((p) =&gt; p.file ?? p.name);

function score(title, names) {
  const hit = new Set(names);
  const real = TRUTH.filter((t) =&gt; hit.has(t));
  const missed = TRUTH.filter((t) =&gt; !hit.has(t));
  const noise = [...hit].filter((n) =&gt; !TRUTH.includes(n));
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  console.log(&#96;real found : &#36;{real.length}/&#36;{TRUTH.length}  &#36;{real.join(', ')}&#96;);
  console.log(&#96;missed     : &#36;{missed.join(', ') || '-'}&#96;);
  console.log(&#96;false alarm: &#36;{noise.join(', ') || '-'}&#96;);
}
console.log('MÔ PHỎNG (không phải Dependency-Check/OSV-Scanner thật)');
score('A: lockfile + package name + range', byPackage);
score('B: files + guessed CPE + NVD-style records', byCpe);
score('B + one suppression for lab-cache and cache-client', byCpe.filter((n) =&gt; !/cache/.test(n)));
score('union of A and B', [...byPackage, ...byCpe]);</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependency-Check/OSV-Scanner thật)

== A: lockfile + package name + range
real found : 4/5  lab-xml, lab-testkit, org.demo:json-codec, org.demo:web-starter
missed     : libs/oldpdf-1.1.0.jar
false alarm: -

== B: files + guessed CPE + NVD-style records
real found : 2/5  lab-xml, libs/oldpdf-1.1.0.jar
missed     : lab-testkit, org.demo:json-codec, org.demo:web-starter
false alarm: lab-cache, org.demo:cache-client

== B + one suppression for lab-cache and cache-client
real found : 2/5  lab-xml, libs/oldpdf-1.1.0.jar
missed     : lab-testkit, org.demo:json-codec, org.demo:web-starter
false alarm: -

== union of A and B
real found : 5/5  lab-xml, lab-testkit, org.demo:json-codec, org.demo:web-starter, libs/oldpdf-1.1.0.jar
missed     : -
false alarm: lab-cache, org.demo:cache-client</div>
<p>Read each block. A finds 4/5 with no false alarm, but misses <code>oldpdf-1.1.0.jar</code>, copied into the repository by hand: no lockfile mentions it. B sees that file, but pins a cache <em>server</em> flaw on a <em>client library</em> that shares the word "cache". B misses <code>json-codec</code> because its record has no CPE yet, and misses <code>lab-testkit</code> and <code>web-starter</code> because the lesson's NVD-style book does not contain them. Suppressing the two false alarms removes B's noise without making it see anything more. The union gets 5/5 and carries the noise with it.</p>
<p><strong>Do not blame every difference on the matching method.</strong> A and B differ in <em>two</em> things at once: how they match and which book they read. A misses <code>oldpdf</code> for two reasons: it does not see the file, and the lesson's book for A (the <code>OSV</code> list in <code>data.mjs</code>) does not have it either. Let A read the JAR and it would still stay silent. The score reflects both the matching and the book.</p>
<table><thead><tr><th>Real problem</th><th>A: package name + sample OSV book</th><th>B: guessed CPE + sample NVD book</th></tr></thead><tbody>
<tr><td><code>lab-xml</code></td><td>Found</td><td>Found</td></tr>
<tr><td><code>lab-testkit</code></td><td>Found</td><td>Missed: not in the <em>book</em></td></tr>
<tr><td><code>json-codec</code></td><td>Found</td><td>Missed: in the book, but the record has no CPE so it <em>cannot match</em></td></tr>
<tr><td><code>web-starter</code></td><td>Found</td><td>Missed: not in the <em>book</em></td></tr>
<tr><td><code>oldpdf</code> (hand-copied JAR)</td><td>Missed: <em>file not read</em> and not in the <em>book</em> either</td><td>Found</td></tr>
</tbody></table>
<p>Two lessons for real life. First, the Dependency-Check docs say plainly that because of how it identifies libraries, both false positives and false negatives may exist. Second, Trivy's coverage table says the <strong>filesystem target does not analyse JAR/WAR</strong> files; JARs are scanned for image and rootfs targets. So <code>trivy fs</code> on a repository with a hand-copied JAR will not see it.</p>
<p>There is one more kind of "noise": the version really is affected, but your app never calls the faulty code. That belongs to <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a>.</p>

<h3>The four tools side by side</h3>
<table><thead><tr><th></th><th>OSV-Scanner</th><th>Trivy fs</th><th>Snyk</th><th>Dependency-Check</th></tr></thead><tbody>
<tr><td>Version at writing time</td><td>2.7.1</td><td>0.77.0</td><td>check the release page</td><td>13.0.0</td></tr>
<tr><td>What it is</td><td>Open source tool from Google</td><td>Open source tool from Aqua Security</td><td>Commercial service with a CLI</td><td>OWASP project</td></tr>
<tr><td>Books consulted</td><td>OSV</td><td>npm: GHSA and the Node.js security group; Maven: GHSA</td><td>Snyk's own curated database</td><td>NVD (CPE matching); Sonatype OSS Index; RetireJS for JavaScript files; the Node part also asks the npm audit service</td></tr>
<tr><td>Account needed</td><td>No</td><td>No</td><td>Yes (login or <code>SNYK_TOKEN</code>)</td><td>Not for the NVD part (an NVD API key is advisable for faster downloads); OSS Index needs a token and is disabled without one, which lowers coverage</td></tr>
<tr><td>Dev dependencies by default</td><td>check the docs of your version</td><td>Excluded (<code>--include-dev-deps</code> adds them)</td><td>Excluded (<code>--dev</code> adds them)</td><td>Node part: not skipped</td></tr>
<tr><td>Strong when</td><td>You want speed, many ecosystems, open data</td><td>One tool for libraries, images and configuration</td><td>You need upgrade advice, continuous monitoring, a team UI</td><td>Java projects, a customer asking for OWASP, JARs of unknown origin (you must point it at their folder)</td></tr>
<tr><td>Weak when</td><td>Your file is not on the supported list</td><td>Hand-copied JARs (with fs)</td><td>The customer forbids sending data out</td><td>Many false alarms; slow first data download</td></tr>
</tbody></table>
<p>The strong/weak rows are judgement calls for a quick choice, not a ranking. To learn which is better for <em>your project</em>, run two on the same commit and read every line that differs.</p>
<p>About the OSS Index token: per the Dependency-Check docs it is now a token from the Sonatype Guide service, and legacy OSS Index tokens are being replaced. Read the log of each scan to see which analyzers were disabled, because two machines running Dependency-Check, one with a token and one without, can give different results.</p>
<p>Two Snyk specifics. <code>snyk test</code> scans and returns the result; <code>snyk monitor</code> snapshots your dependencies into your Snyk account for ongoing monitoring, and per its command page does not return exit code 1. Snyk also offers <strong>reachability</strong> analysis (is the faulty function called) for Java, JavaScript/TypeScript and Python; it needs to read your source, and CLI support is still pre-release, so check the docs before promising it to a customer.</p>

<h3>Real commands for your machine</h3>
<p>Install each tool from its official page. Only scan your own projects or ones you are allowed to.</p>
<pre><code class="language-bash"># OSV-Scanner: a whole folder, or exactly one lockfile
osv-scanner scan source -r .
osv-scanner scan source -L package-lock.json --format sarif --output-file osv.sarif

# Trivy: vulnerabilities only; exit 1 if there is a HIGH/CRITICAL
trivy fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 .

# Snyk: log in first
snyk test --all-projects --severity-threshold=high

# Dependency-Check through Maven; fail from CVSS 7 upwards
mvn org.owasp:dependency-check-maven:13.0.0:check -DfailBuildOnCVSS=7</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (none of the tools above was run while writing it) — on your machine you should see:</strong> each tool naming the files it read (lockfile, <code>pom.xml</code>) and a list of findings or a message that there are none. Check the exit code with <code>echo $?</code>. <strong>Done when</strong> you can say which file the tool read and what the exit code means.</p></div>
<p><code>--scanners vuln</code> matters: per the docs, <code>trivy fs</code> enables both <code>vuln</code> and <code>secret</code> by default. Secret scanning has its own place in chapter 2. <strong>SARIF</strong> is a standard JSON format for loading scan results into alert views such as GitHub's Security tab.</p>
<p>If you use a plugin in the build file instead of typing the command:</p>
<pre><code class="language-text">&lt;plugin&gt;
  &lt;groupId&gt;org.owasp&lt;/groupId&gt;
  &lt;artifactId&gt;dependency-check-maven&lt;/artifactId&gt;
  &lt;version&gt;13.0.0&lt;/version&gt;
  &lt;configuration&gt;
    &lt;failBuildOnCVSS&gt;7&lt;/failBuildOnCVSS&gt;
    &lt;suppressionFiles&gt;
      &lt;suppressionFile&gt;suppression.xml&lt;/suppressionFile&gt;
    &lt;/suppressionFiles&gt;
    &lt;nvdApiServerId&gt;nvd&lt;/nvdApiServerId&gt;
  &lt;/configuration&gt;
  &lt;executions&gt;
    &lt;execution&gt;&lt;goals&gt;&lt;goal&gt;check&lt;/goal&gt;&lt;/goals&gt;&lt;/execution&gt;
  &lt;/executions&gt;
&lt;/plugin&gt;</code></pre>
<p>(not run in this lesson.) <code>nvdApiServerId</code> points to a <code>server</code> entry in Maven's <code>settings.xml</code> that holds the API key, so the key stays out of the repository.</p>
<h4>Hand-copied JARs in libs/: the command above does not reach them</h4>
<p>By default the Maven plugin's <code>check</code> goal examines the project's <strong>Maven dependencies</strong> and a few conventional folders such as <code>src/main/resources</code> and <code>src/main/webapp</code>. A hand-copied <code>libs/oldpdf-1.1.0.jar</code> that is not declared in <code>pom.xml</code> is <strong>not scanned</strong>, and the report still looks normal. There are two ways to fix this.</p>
<p><strong>Way 1:</strong> add <code>&lt;scanSet&gt;</code> to the plugin's <code>configuration</code> above. Paths are relative to the project folder. Once you declare a <code>scanSet</code>, the default list is no longer used, so list the conventional folders you still need:</p>
<pre><code class="language-text">&lt;configuration&gt;
  &lt;scanSet&gt;
    &lt;fileSet&gt;&lt;directory&gt;src/main/resources&lt;/directory&gt;&lt;/fileSet&gt;
    &lt;fileSet&gt;&lt;directory&gt;libs&lt;/directory&gt;&lt;/fileSet&gt;
  &lt;/scanSet&gt;
&lt;/configuration&gt;</code></pre>
<p><strong>Way 2:</strong> use the command line version (CLI) and point it at the folder. <code>--failOnCVSS</code> sets the threshold for the exit code:</p>
<pre><code class="language-bash">dependency-check.sh --project labflow-report --scan ./libs --failOnCVSS 7</code></pre>
<p>(neither way was run in this lesson.) This CLI command scans only <code>./libs</code>; it does not replace the scan of Maven dependencies. <strong>Done when</strong> the JAR's file name appears in the report, even if it has no warning.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding Dependency-Check to the build and believing you now have a gate.</strong> <code>failBuildOnCVSS</code> defaults to 11, while CVSS only goes to 10, so the build <em>never</em> fails. Set a threshold yourself, then make it turn red once to prove it.</p></div>

<h3>Exceptions: four tools, four formats, one principle</h3>
<p>The principle from lesson 4.1: defer exactly one flaw, with a reason, a named person and an expiry date. Here is how each tool writes it (ids in these files are placeholders; use the ones in your report):</p>
<p>Two of the files below name a package with a <strong>purl</strong> (package URL: the standard spelling <code>pkg:ecosystem/name@version</code>). For example <code>pkg:maven/org.demo/json-codec@2.3.0</code> is package <code>json-codec</code>, group <code>org.demo</code>, on Maven, version 2.3.0; <code>pkg:npm/lab-xml@1.2.0</code> is an npm package. Trivy calls the field <code>purls</code>, Dependency-Check calls it <code>packageUrl</code>.</p>
<p><code>osv-scanner.toml</code>, placed next to the scanned file:</p>
<pre><code class="language-text">[[IgnoredVulns]]
id = "DEMO-GHSA-0103"
effectiveUntil = 2027-01-15
reason = "dev only, no fix yet, ticket LAB-211, owner cuong"</code></pre>
<p>Per the docs, ignoring an id also ignores its aliases. Release 2.7.1 uses <code>effectiveUntil</code> and deprecates <code>ignoreUntil</code>.</p>
<p><code>.trivyignore.yaml</code> (still experimental; pass it with <code>--ignorefile</code>):</p>
<pre><code class="language-yaml">vulnerabilities:
  - id: DEMO-CVE-0104
    purls:
      - pkg:maven/org.demo/json-codec@2.3.0
    expired_at: 2027-01-15
    statement: ticket LAB-212, owner cuong</code></pre>
<p>The <code>.snyk</code> file:</p>
<pre><code class="language-yaml">version: v1.25.0
ignore:
  SNYK-DEMO-0000001:
    - '*':
        reason: ticket LAB-213, owner cuong
        expires: 2027-01-15T00:00:00.000Z
patch: {}</code></pre>
<p>With <code>snyk ignore --id=…</code>, if you omit <code>--expiry</code> the CLI sets it to 30 days. If you edit the file by hand and leave out <code>expires</code>, the exception lives forever.</p>
<p>Dependency-Check's <code>suppression.xml</code> (replace <code>CVE-0000-0000</code> with the real id from your report):</p>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;suppressions xmlns="https://jeremylong.github.io/DependencyCheck/dependency-suppression.1.4.xsd"&gt;
  &lt;suppress until="2027-01-15Z"&gt;
    &lt;notes&gt;&lt;![CDATA[cache-client is not the cache server. Ticket LAB-214, owner cuong]]&gt;&lt;/notes&gt;
    &lt;packageUrl regex="true"&gt;^pkg:maven/org&#92;.demo/cache-client@.*$&lt;/packageUrl&gt;
    &lt;cve&gt;CVE-0000-0000&lt;/cve&gt;
  &lt;/suppress&gt;
&lt;/suppressions&gt;</code></pre>
<p>The authoring machine has none of the four scanners, so only file syntax could be checked. This output does <strong>not</strong> prove a tool interprets the file the way you intend:</p>
<div class="out">js-yaml sca.yml: top keys name, on, permissions, jobs
js-yaml trivyignore.yaml: top keys vulnerabilities
js-yaml snyk-policy.yml: top keys version, ignore, patch
tomllib osv-scanner.toml: ['IgnoredVulns'] ['effectiveUntil', 'id', 'reason']
xmllint suppression.xml: well-formed
actionlint sca.yml: no errors
shellcheck gate.sh: no warnings</div>

<h3>Exit codes: "could not scan" is not "clean"</h3>
<table><thead><tr><th>Tool</th><th>Documented exit codes</th></tr></thead><tbody>
<tr><td>OSV-Scanner</td><td>0 clean · 1 findings · 127 general error · 128 no packages found</td></tr>
<tr><td>Snyk test</td><td>0 clean · 1 vulnerabilities · 2 failure · 3 no supported project</td></tr>
<tr><td>Trivy</td><td>Set <code>--exit-code 1</code> to get 1 on findings; do not rely on the default. <strong>If it finds no dependency file at all it can still exit 0</strong>, even with this flag</td></tr>
<tr><td>Dependency-Check (Maven)</td><td>The build fails when a score reaches <code>failBuildOnCVSS</code> (CLI: <code>--failOnCVSS</code>)</td></tr>
</tbody></table>
<p>The Trivy row is where the "scanned 0 packages and went green" trap bites: exit code 1 speaks only about findings and does not guarantee anything was read. So check the input yourself <em>before</em> scanning, for example with <code>test -f package-lock.json</code>, which fails when the file is missing.</p>
<p><code>osv42/scan.mjs</code> imitates OSV-Scanner's style of exit codes. Returning 127 for a package without a version is this lesson's own choice.</p>
<pre><code class="language-javascript">// scan.mjs &lt;dir&gt; [--dev]  → exit code: 0 clean · 1 findings · 127 error · 128 no package could be read
import { read, match } from './match.mjs';
try {
  const [dir, flag] = process.argv.slice(2);
  const pkgs = read(dir).filter((p) =&gt; flag === '--dev' || !p.dev);
  if (!pkgs.length) { console.log('no packages found'); process.exit(128); }
  const { found, unknown } = match(pkgs);
  for (const f of found) console.log(&#96;  &#36;{f.name}@&#36;{f.version} &#36;{f.id}&#96;);
  console.log(&#96;  &#36;{pkgs.length} packages, &#36;{found.length} findings, &#36;{unknown.length} without exact version&#96;);
  process.exit(unknown.length ? 127 : found.length ? 1 : 0);   // unknown version = the scan is not complete
} catch (e) {
  console.log('scan error: ' + e.message.split('&#92;n')[0]);
  process.exit(127);
}</code></pre>
<p><code>osv42/gate.sh</code> reads the exit code:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The gate reads the EXIT CODE: "vulnerable" and "could not scan" are different things.
set -u
here=$(dirname "$0")
node "$here/scan.mjs" "$@"
code=$?
case $code in
  0)   echo "GATE pass: scanned, nothing found" ;;
  1)   echo "GATE block: findings, read the report" ;;
  128) echo "GATE broken: nothing was scanned (wrong path or no lockfile)" ;;
  *)   echo "GATE broken: scanner did not finish (exit $code)" ;;
esac
exit "$code"</code></pre>
<p><code>osv42/05-gate.mjs</code> runs the gate on the sample folders (needs <code>bash</code>; on Windows use Git Bash or WSL):</p>
<pre><code class="language-javascript">// Run the gate in four situations, then see what adding "|| true" does.
import { spawnSync } from 'node:child_process';
import { write, DIR } from './data.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
write();
const here = fileURLToPath(new URL('.', import.meta.url));
fs.chmodSync(here + 'gate.sh', 0o755);
const run = (title, cmd) =&gt; {
  console.log(&#96;$ &#36;{title}&#96;);
  const r = spawnSync('bash', ['-c', cmd], { encoding: 'utf8', env: { ...process.env, G: here + 'gate.sh' } });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;[exit &#36;{r.status}]&#92;n&#96;);
};
console.log('MÔ PHỎNG máy quét (mã thoát đặt theo bảng của google.github.io/osv-scanner/output)&#92;n');
for (const d of ['with-lock', 'with-lock --dev', 'empty', 'no-lock']) {
  const [dir, flag = ''] = d.split(' ');
  run(&#96;./gate.sh &#36;{DIR}/&#36;{dir} &#36;{flag}&#96;.trim(), &#96;"$G" &#36;{DIR}/&#36;{dir} &#36;{flag}&#96;);
}
run(&#96;./gate.sh &#36;{DIR}/empty || true&#96;, &#96;"$G" &#36;{DIR}/empty || true&#96;);</code></pre>
<div class="out">MÔ PHỎNG máy quét (mã thoát đặt theo bảng của google.github.io/osv-scanner/output)

$ ./gate.sh tmp/osv42/with-lock
  lab-xml@1.2.0 DEMO-GHSA-0101
  4 packages, 1 findings, 0 without exact version
GATE block: findings, read the report
[exit 1]

$ ./gate.sh tmp/osv42/with-lock --dev
  lab-xml@1.2.0 DEMO-GHSA-0101
  lab-testkit@0.9.0 DEMO-GHSA-0103
  5 packages, 2 findings, 0 without exact version
GATE block: findings, read the report
[exit 1]

$ ./gate.sh tmp/osv42/empty
no packages found
GATE broken: nothing was scanned (wrong path or no lockfile)
[exit 128]

$ ./gate.sh tmp/osv42/no-lock
  3 packages, 0 findings, 3 without exact version
GATE broken: scanner did not finish (exit 127)
[exit 127]

$ ./gate.sh tmp/osv42/empty || true
no packages found
GATE broken: nothing was scanned (wrong path or no lockfile)
[exit 0]
</div>
<p>The first two runs show one project giving 1 or 2 findings only because dev dependencies were or were not counted. The last run is the worst case: the gate prints "broken" but <code>|| true</code> turns the exit code into 0 and CI shows green. Nobody reads the log of a green job.</p>

<h3>Into GitHub Actions, remembering that a scanner is supply chain too</h3>
<p><code>.github/workflows/sca.yml</code> runs two tools on every PR into <code>main</code> and every Monday. The weekly run matters because <strong>the code does not change but the advisory book does</strong>. The OSV job here scans everything, so old flaws also turn a PR red. To block only <em>newly introduced</em> ones, use the <code>osv-scanner-reusable-pr.yml</code> workflow for PR events and keep the full scan for the schedule.</p>
<pre><code class="language-yaml">name: sca
on:
  pull_request:
    branches: [main]
  schedule:
    - cron: '30 1 * * 1' # every Monday 01:30 UTC

permissions: {}

jobs:
  osv:
    permissions:
      actions: read
      contents: read
      security-events: write
    uses: google/osv-scanner-action/.github/workflows/osv-scanner-reusable.yml@32d3cd482bdadfb38b186c0ad1b031902d55d932 # v2.7.1
    with:
      scan-args: |-
        --recursive
        ./

  trivy-fs:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      # With nothing to read Trivy can still exit 0: require the lockfile
      - run: test -f package-lock.json
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.77.0
          scan-type: fs
          scan-ref: .
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '1'</code></pre>
<p>The <code>test -f package-lock.json</code> step turns the <code>trivy-fs</code> job red when the lockfile is missing; without it the job can be green having scanned no package. For a Maven project use <code>test -f pom.xml</code>, for Gradle <code>test -f gradle.lockfile</code>. In a repository with several subprojects, check each path. The step only proves the file exists, so still read the log to see that Trivy read it.</p>
<p>(this workflow passed <code>actionlint</code> above but was not run in this lesson — it needs a GitHub repository.) On your repository it is <strong>done when</strong> a PR shows two jobs, the Trivy job turns red if there is a fixable HIGH/CRITICAL, and it also turns red when you try deleting the lockfile on a scratch branch. Uploading SARIF to the Security tab of a private repository depends on your GitHub plan; if that step fails, read the code scanning docs. <code>ignore-unfixed</code> hides flaws without a fix from the gate, so keep a periodic report without it.</p>
<p>Both <code>uses:</code> lines pin a <strong>SHA</strong> (the full hash of one commit) rather than a version tag. This is not theoretical. According to advisory <code>GHSA-69fq-xp46-6x23</code>, on <strong>19 March 2026</strong> the <strong>Trivy</strong> ecosystem was briefly compromised: a malicious Trivy 0.69.4 was released, and the <code>trivy-action</code> and <code>setup-trivy</code> actions had code injected that stole secrets from CI machines. The advisory's recommendations include pinning actions to full SHAs and rotating every secret the affected pipelines could reach.</p>
<div class="callout danger"><p><strong>The attacker's view:</strong> a scanner runs inside CI, reads all your source and often sits near tokens. That makes it a good target. Give the scan job minimal <code>permissions</code>, keep deployment secrets out of it, and pin tool and action versions. Workflow hardening is chapter 8; the basics are in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>.</p></div>
<p><strong>What leaves your machine?</strong> Ask before running on customer code. Snyk accesses and stores dependency names and versions. OSV-Scanner in online mode has to query outside services; per the docs, <code>--offline</code> sends no project information anywhere, but you must download the database first. Trivy downloads its database locally, yet still asks Maven repositories when reading <code>pom.xml</code>. Dependency-Check also queries outside services when OSS Index or npm audit is on.</p>
<p>With OSV-Scanner, download the database and scan offline like this:</p>
<pre><code class="language-bash"># once, with network: download the database
osv-scanner scan source --offline --download-offline-databases -r .

# later runs: use the downloaded database
osv-scanner scan source --offline -r .</code></pre>
<p>(not run in this lesson.) The cost falls on Maven: resolving <strong>transitive dependencies</strong> from <code>pom.xml</code> needs the network. When fully offline, do not trust the number straight away: re-check coverage against <code>pom.xml</code>, for example by comparing the number of packages the tool reports with the tree from <code>mvn dependency:tree</code>. A missing package like <code>json-codec</code> in the Java run means a flaw you were never asked about. If policy allows network access for tree resolution and only the database must be local, the docs offer <code>--offline-vulnerabilities</code>. Remember to download the database again regularly.</p>

<h3>Which one to choose</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the customer specify?</span><span class="lz-d">If the contract or checklist names a tool, use that one.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">May data leave?</span><span class="lz-d">If not, avoid SaaS (a service running on the vendor's servers) and look at offline modes.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Which ecosystem?</span><span class="lz-d">With lockfiles, a lockfile reader is a good start. With stray JARs you need a file inspector, pointed at the folder that holds them.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Who reads the report?</span><span class="lz-d">One tool that gets read beats three that do not.</span></div>
</div>
<p><strong>For cuongthai.com:</strong> as currently described, its CI on GitHub Actions only runs lint and typecheck, and neither of those checks libraries. It is a Node.js project with lockfiles and one operator. A sensible start: one weekly job with OSV-Scanner <em>or</em> <code>trivy fs</code>, read before deploying. Running all four would be overkill. Add a second tool when there are JARs or binaries outside lockfiles, when a customer asks for evidence, or when you catch something the first one missed.</p>

<h3>How teams do it</h3>
<p>Every project differs; this is a common shape to recognise.</p>
<ul>
<li><strong>One tool is the gate, others are for cross-checking.</strong> Two blocking gates tend to produce arguments about numbers.</li>
<li><strong>Scan at three moments:</strong> on the PR (block new problems), on a schedule on the main branch (newly published flaws), and on released builds.</li>
<li><strong>Exception files are reviewed.</strong> A <strong>security champion</strong> (a developer in the team who looks after security) approves PRs touching them.</li>
<li><strong>Keep reports with each release</strong> as evidence for the customer, stating tool, version and database date.</li>
<li><strong>An intern in week one</strong> is often asked "two tools disagree, explain it". Go in order: same commit, which file each read, dev counted or not, severity threshold, merged aliases, and only then the data books.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "Why does SCA need a lockfile?"</strong> Sample: "Advisories are tied to version ranges, so the tool needs exact versions of direct and transitive packages. package.json only gives ranges." Follow-up: <em>what about Maven without a lockfile?</em> The tool must resolve the tree (query a repository or run the build tool), so results depend on network and configuration. Common mistake: saying a lockfile is "for faster installs".</p>
<p><strong>Intern/fresher — "How do NVD, GHSA and OSV differ?"</strong> Sample: "NVD adds CPEs and scores to CVEs; GHSA and OSV record package names and ranges directly; OSV aggregates many books." Follow-up: <em>why does CPE matching go wrong?</em> Because someone has to guess which "product" a library is. Common mistake: treating CVE and NVD as the same thing.</p>
<p><strong>1–2 years — "Two scanners disagree. What do you do?"</strong> Sample: list inputs, books, dev/test scope, thresholds and aliases; compare id by id on one commit. Follow-up: <em>why not just take the union?</em> Coverage rises but noise adds up too, and the team must have capacity to triage. Common mistake: "pick the one with fewer findings".</p>
<p><strong>3+ years — "Design SCA for many Node and Java repositories where code may not leave the network."</strong> Sample: require lockfiles (Gradle locking on, Maven resolved through an internal repository); run tools inside the network with a regularly synced database; check Maven coverage, since a fully offline mode may not resolve transitive dependencies; fail when a scan breaks or the database is too old; expiring exceptions; keep evidence. Follow-up: <em>why track database age?</em> Because scanning with a stale book still shows green. Common mistake: forgetting that the scanner itself needs updating and pinning.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>data.mjs</code>, <code>match.mjs</code>, <code>scan.mjs</code>, <code>gate.sh</code> and files <code>01</code>–<code>05</code> into <code>osv42/</code>, then run <code>node osv42/01-sources.mjs</code> through <code>node osv42/05-gate.mjs</code>.</li>
<li>In <code>osv42/data.mjs</code>, change the version of <code>node_modules/lab-upload</code> from <code>3.2.1</code> to <code>3.2.0</code>. Predict the result, then run <code>02-lockfile.mjs</code>.</li>
<li>Delete the <code>withdrawn</code> part of <code>DEMO-GHSA-0106</code> and run again. Explain why a scanner must ignore withdrawn advisories.</li>
<li>Add <code>&lt;version&gt;3.0.0&lt;/version&gt;</code> to <code>web-starter</code> in the <code>pom</code> variable and run <code>03-java.mjs</code>. Write one sentence: what is still missing and why.</li>
<li>On a Node project of yours, run either <code>osv-scanner scan source -r .</code> or <code>trivy fs --scanners vuln .</code>. Compare with <code>npm audit</code> and note one difference.</li>
</ol><p><strong>Done when:</strong> step 2 adds the line <code>FOUND   lab-upload@3.2.0 DEMO-GHSA-0102</code>; step 3 adds <code>FOUND   lab-cache@4.0.0 DEMO-GHSA-0106</code>; in step 4 the maven block reports <code>web-starter</code> but still no <code>json-codec</code>; in step 5 you can say whether the difference comes from input, book or defaults (or write that you do not know yet).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Advisory</span><span class="v">An entry saying which package and versions have which flaw.</span></div>
<div class="kv"><span class="k">CPE</span><span class="v">A standard product name, NVD's way of pointing at what is affected.</span></div>
<div class="kv"><span class="k">Ecosystem</span><span class="v">npm, Maven, PyPI and so on.</span></div>
<div class="kv"><span class="k">Alias</span><span class="v">Another id for the same vulnerability.</span></div>
<div class="kv"><span class="k">Lockfile</span><span class="v">Exact versions of the whole dependency tree.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">The tool shouts although no flaw applies.</span></div>
<div class="kv"><span class="k">False negative</span><span class="v">There is a flaw and the tool stays silent.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">The number a command returns so CI can decide green or red.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A scan is inventory, advisory book and matching; one wrong part gives a wrong report.</li>
<li>NVD matches through CPEs; GHSA and OSV match through package names and ranges.</li>
<li>Without exact versions there is no answer: commit npm lockfiles, turn on Gradle locking, resolve the Maven tree.</li>
<li>Lockfiles miss hand-copied JARs; file inspection sees them but can guess wrong.</li>
<li>A gate must tell clean, findings and broken scan apart; never add <code>|| true</code>.</li>
<li>The scanner is a dependency too: pin it, give it few permissions, know what it sends out.</li>
</ul>
<a class="link-card" href="https://ossf.github.io/osv-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OSV schema</span><span class="lc-sub">The advisory format: affected, ranges, aliases, withdrawn.</span></span>
</a>
<a class="link-card" href="https://google.github.io/osv-scanner/supported-languages-and-lockfiles/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OSV-Scanner — supported lockfiles</span><span class="lc-sub">Which files it reads and how Maven trees are resolved.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/coverage/language/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Trivy — language coverage</span><span class="lc-sub">Which files the image, rootfs, filesystem and repository targets scan.</span></span>
</a>
<a class="link-card" href="https://docs.snyk.io/developer-tools/snyk-cli/commands/test" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Snyk CLI — test</span><span class="lc-sub">Flags and exit codes.</span></span>
</a>
<a class="link-card" href="https://dependency-check.github.io/DependencyCheck/general/internals.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Dependency-Check — how it works</span><span class="lc-sub">Evidence, CPEs and why false results happen.</span></span>
</a>
<a class="link-card" href="https://www.nist.gov/news-events/news/2026/04/nist-updates-nvd-operations-address-record-cve-growth" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">NIST — NVD operations update (2026)</span><span class="lc-sub">Which CVEs are prioritised for enrichment from 15 April 2026.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/security-advisories/working-with-global-security-advisories-from-the-github-advisory-database/about-the-github-advisory-database" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory Database</span><span class="lc-sub">Reviewed, unreviewed and malware advisories.</span></span>
</a>
<a class="link-card" href="https://docs.gradle.org/current/userguide/dependency_locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Gradle — dependency locking</span><span class="lc-sub">Turn locking on and write gradle.lockfile.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23 (Trivy, 2026)</span><span class="lc-sub">When the scanner itself is compromised: scope and response.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Thư viện phụ thuộc (SCA)</span>
<h2>Máy quét thư viện chỉ tốt bằng hai thứ nó đọc được: phiên bản chính xác của bạn và sổ tư vấn nó tra</h2>
<p class="lead">Cùng một kho mã, bốn máy quét có thể ra bốn con số khác nhau. Bài này giải thích vì sao, so OSV-Scanner, Snyk, OWASP Dependency-Check và Trivy fs, rồi cho bạn tự viết một máy quét mô phỏng để thấy tận mắt cái gì làm nó bỏ sót hoặc báo nhầm. Học xong bạn chọn được công cụ cho một dự án Node hoặc Java và nói được lý do.</p>

<h3>Câu chuyện: "máy em báo 3, máy anh báo 11"</h3>
<p>Tuần đầu OJT, bạn được giao: "Kiểm thư viện của dịch vụ báo cáo, gửi anh con số". Bạn chạy một công cụ và thấy 3 cảnh báo. Đồng nghiệp chạy công cụ khác và thấy 11. Không ai sai lệnh. Hai máy đọc tệp khác nhau, tra sổ khác nhau và có mặc định khác nhau.</p>
<p>Liên tưởng: hai người kiểm hạn sử dụng trong bếp. Người thứ nhất đọc <em>hoá đơn nhập hàng</em> rồi tra danh sách thu hồi theo mã lô. Người thứ hai mở <em>từng hộp trong tủ</em>, nhìn nhãn mờ rồi đoán đó là hàng gì. Người thứ nhất không thấy hộp ai đó tự mang vào. Người thứ hai thấy hộp đó, nhưng đôi khi đọc nhầm nhãn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Mã cũ 6.2 — Kiểm thư viện</a>: <strong>SCA</strong> (phân tích thành phần phần mềm: đối chiếu thư viện bạn dùng với sổ lỗ hổng), <strong>CVE</strong> (mã công khai của một lỗ hổng), <strong>CVSS</strong> (điểm nghiêm trọng 0–10), và đã chạy thật Dependency-Check trên một dự án Java cũ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bảo mật web 8.1 — npm audit</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2 — Semver và lockfile</a>: <strong>lockfile</strong> (tệp khoá phiên bản) ghi đúng phiên bản đã cài, còn <code>^3.0.0</code> chỉ là một khoảng.</p></div>
<p>Cổng chính sách, phiếu ngoại lệ có hạn và gói độc là chuyện của <a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">bài 4.1</a> ngay trước bài này. Bài này không dạy lại các ý đó. Phần mới là: sổ nào, đọc tệp nào, khớp kiểu gì, và công cụ trả mã thoát gì.</p>

<h3>Một lần quét gồm ba mảnh</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mảnh 1</span><span class="lz-t">Kiểm kê</span><span class="lz-d">Dự án đang dùng gói nào, phiên bản nào. Đọc từ lockfile, manifest (tệp khai báo như package.json, pom.xml) hoặc tệp đã dựng (JAR).</span></div>
<div class="lz-step"><span class="lz-k">Mảnh 2</span><span class="lz-t">Sổ tư vấn</span><span class="lz-d">Danh sách "gói nào, khoảng phiên bản nào có lỗi gì". Máy tải về hoặc hỏi qua mạng.</span></div>
<div class="lz-step"><span class="lz-k">Mảnh 3</span><span class="lz-t">Khớp và trả lời</span><span class="lz-d">So mảnh 1 với mảnh 2, in báo cáo, trả mã thoát cho đường ống.</span></div>
</div>
<p><strong>Advisory</strong> (tư vấn lỗ hổng) là một dòng trong sổ đó. <strong>Mã thoát</strong> (exit code) là con số lệnh trả về khi kết thúc; CI (máy tự kiểm mỗi lần đẩy mã) nhìn con số này để tô xanh hay đỏ. Sai ở bất kỳ mảnh nào thì báo cáo sai, kể cả khi hai mảnh kia hoàn hảo.</p>

<h3>Nguồn dữ liệu: NVD, GHSA, OSV</h3>
<table><thead><tr><th>Nguồn</th><th>Ai giữ</th><th>Mô tả gói bị lỗi bằng gì</th><th>Điều cần nhớ</th></tr></thead><tbody>
<tr><td><strong>NVD</strong> (cơ sở dữ liệu lỗ hổng quốc gia Mỹ)</td><td>NIST (viện tiêu chuẩn Mỹ)</td><td><strong>CPE</strong> (tên chuẩn của một "sản phẩm": hãng, tên, phiên bản)</td><td>Bổ sung điểm và CPE cho mã CVE. Không đặt tên theo gói npm hay Maven.</td></tr>
<tr><td><strong>GHSA</strong> (GitHub Advisory Database)</td><td>GitHub</td><td>Hệ sinh thái + tên gói + khoảng phiên bản</td><td>Có loại đã được GitHub xét duyệt, loại chưa duyệt (tự đổ từ NVD) và loại mã độc.</td></tr>
<tr><td><strong>OSV</strong> (Open Source Vulnerabilities)</td><td>Dự án osv.dev; khuôn dữ liệu do OpenSSF công bố</td><td>Cùng kiểu: hệ sinh thái + tên gói + khoảng</td><td>Gom nhiều sổ, gồm GHSA, sổ của các bản Linux, sổ gói độc (mã <code>MAL-</code>).</td></tr>
</tbody></table>
<p>Một bản tư vấn cũng có thể bị gỡ hiệu lực. <strong>withdrawn</strong> (bị rút) = bản tư vấn đã bị người công bố rút lại, ví dụ vì báo sai hoặc trùng. Bản ghi vẫn nằm trong sổ, kèm ngày rút, và máy quét không nên tính nó. Trong dữ liệu mẫu của bài, <code>DEMO-GHSA-0106</code> là một bản như vậy.</p>
<p><strong>Ecosystem</strong> (hệ sinh thái) là "chợ" mà gói đến từ đó: npm, Maven, PyPI. Cùng một tên ở hai chợ là hai gói khác nhau.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi được cấp mã CVE</div><div class="lz-nsub">NVD nhận về và có thể bổ sung CPE, điểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sổ theo hệ sinh thái</div><div class="lz-nsub">GHSA ghi tên gói thật và khoảng phiên bản. Một lỗi có thể mang cả mã GHSA lẫn mã CVE.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nơi gom</div><div class="lz-nsub">OSV gộp nhiều sổ về một khuôn, nối các mã trùng bằng trường aliases (bí danh).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Máy quét</div><div class="lz-nsub">Mỗi máy chọn sổ của mình, nên kết quả khác nhau.</div></div></div>
</div>
<p>Một thay đổi đáng biết khi đi phỏng vấn: từ <strong>15/04/2026</strong>, NIST công bố chỉ ưu tiên bổ sung thông tin cho một phần CVE: những mã nằm trong danh sách KEV (lỗ hổng đang bị khai thác, của cơ quan CISA Mỹ), phần mềm chính phủ liên bang Mỹ dùng, và "phần mềm trọng yếu". Mọi CVE vẫn được đưa vào NVD, nhưng nhóm còn lại bị xếp loại chưa lên lịch bổ sung ngay. Hệ quả cho bạn: máy quét <strong>chỉ</strong> dựa vào CPE của NVD có thể im lặng trước một CVE mới, dù lỗi có thật.</p>

<h3>Chạy thử 1: một lỗi, hai cách ghi sổ</h3>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Tạo một thư mục trống, trong đó có thư mục <code>osv42</code>, lưu các tệp của bài vào <code>osv42/</code> và luôn gõ lệnh ở thư mục cha. Không cài gói nào, không gọi mạng. <strong>Mọi gói, phiên bản và mã <code>DEMO-…</code> đều bịa.</strong> Output đo trên máy soạn (macOS arm64, Node 26.8.1).</p>
<p>Tệp <code>osv42/data.mjs</code> chứa sổ tư vấn mẫu và ba "dự án" mẫu của LabFlow:</p>
<pre><code class="language-javascript">// Dữ liệu mẫu: mọi gói, phiên bản và mã DEMO-* đều bịa cho bài học.
import fs from 'node:fs';
export const DIR = 'tmp/osv42';

const npmAdv = (id, name, events, more = {}) =&gt; ({ id, ...more,
  affected: [{ package: { ecosystem: 'npm', name }, ranges: [{ type: 'SEMVER', events }] }] });
const mvnAdv = (id, name, events, more = {}) =&gt; ({ id, ...more,
  affected: [{ package: { ecosystem: 'Maven', name }, ranges: [{ type: 'ECOSYSTEM', events }] }] });

// Kiểu OSV/GHSA: nói thẳng "hệ sinh thái + tên gói + khoảng phiên bản"
export const OSV = [
  npmAdv('DEMO-GHSA-0101', 'lab-xml', [{ introduced: '0' }, { fixed: '1.4.0' }], { aliases: ['DEMO-CVE-0101'] }),
  npmAdv('DEMO-GHSA-0102', 'lab-upload', [{ introduced: '3.0.0' }, { fixed: '3.2.1' }]),
  npmAdv('DEMO-GHSA-0103', 'lab-testkit', [{ introduced: '0' }, { last_affected: '0.9.0' }]),
  mvnAdv('DEMO-GHSA-0104', 'org.demo:json-codec', [{ introduced: '2.0.0' }, { fixed: '2.5.0' }], { aliases: ['DEMO-CVE-0104'] }),
  mvnAdv('DEMO-GHSA-0105', 'org.demo:web-starter', [{ introduced: '0' }, { fixed: '3.0.5' }]),
  npmAdv('DEMO-GHSA-0106', 'lab-cache', [{ introduced: '0' }], { withdrawn: '2026-10-01T00:00:00Z' }),
];

// Kiểu NVD: mã CVE gắn với CPE (tên "sản phẩm"), không gắn với tên gói npm/Maven
export const NVD = [
  { id: 'DEMO-CVE-0101', cpe: 'cpe:2.3:a:demo:xml', versionEndExcluding: '1.4.0' },
  { id: 'DEMO-CVE-0104', cpe: null },                       // chưa ai gắn CPE
  { id: 'DEMO-CVE-0200', cpe: 'cpe:2.3:a:demo:cache', versionEndExcluding: '7.0.0' }, // lỗi của MÁY CHỦ cache
  { id: 'DEMO-CVE-0300', cpe: 'cpe:2.3:a:demo:oldpdf', versionEndExcluding: '2.0.0' },
];

const pkg = {
  name: 'labflow-api', version: '1.0.0',
  dependencies: { 'lab-pdf': '^2.0.0', 'lab-upload': '^3.0.0', 'lab-cache': '^4.0.0' },
  devDependencies: { 'lab-testkit': '^0.9.0' },
};
const lock = {
  name: 'labflow-api', version: '1.0.0', lockfileVersion: 3,
  packages: {
    '': pkg,
    'node_modules/lab-pdf': { version: '2.1.0', dependencies: { 'lab-xml': '^1.0.0' } },
    'node_modules/lab-xml': { version: '1.2.0' },
    'node_modules/lab-upload': { version: '3.2.1' },
    'node_modules/lab-cache': { version: '4.0.0' },
    'node_modules/lab-testkit': { version: '0.9.0', dev: true },
  },
};
const pom = &#96;&lt;project&gt;
  &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
  &lt;groupId&gt;vn.demo&lt;/groupId&gt;&lt;artifactId&gt;labflow-report&lt;/artifactId&gt;&lt;version&gt;1.0.0&lt;/version&gt;
  &lt;parent&gt;&lt;groupId&gt;org.demo&lt;/groupId&gt;&lt;artifactId&gt;demo-parent&lt;/artifactId&gt;&lt;version&gt;3.0.0&lt;/version&gt;&lt;/parent&gt;
  &lt;dependencies&gt;
    &lt;dependency&gt;&lt;groupId&gt;org.demo&lt;/groupId&gt;&lt;artifactId&gt;web-starter&lt;/artifactId&gt;&lt;/dependency&gt;
    &lt;dependency&gt;&lt;groupId&gt;org.demo&lt;/groupId&gt;&lt;artifactId&gt;cache-client&lt;/artifactId&gt;&lt;version&gt;4.0.0&lt;/version&gt;&lt;/dependency&gt;
  &lt;/dependencies&gt;
&lt;/project&gt;
&#96;;
const gradle = &#96;# This is a Gradle generated file for dependency locking.
org.demo:cache-client:4.0.0=runtimeClasspath
org.demo:json-codec:2.3.0=runtimeClasspath
org.demo:web-starter:3.0.0=runtimeClasspath
empty=annotationProcessor
&#96;;

export function write() {
  fs.rmSync(DIR, { recursive: true, force: true });
  for (const d of ['with-lock', 'no-lock', 'maven', 'gradle/libs', 'empty']) fs.mkdirSync(&#96;&#36;{DIR}/&#36;{d}&#96;, { recursive: true });
  const json = (f, o) =&gt; fs.writeFileSync(&#96;&#36;{DIR}/&#36;{f}&#96;, JSON.stringify(o, null, 2) + '&#92;n');
  json('with-lock/package.json', pkg);
  json('with-lock/package-lock.json', lock);
  json('no-lock/package.json', pkg);
  fs.writeFileSync(&#96;&#36;{DIR}/maven/pom.xml&#96;, pom);
  fs.writeFileSync(&#96;&#36;{DIR}/gradle/gradle.lockfile&#96;, gradle);
  fs.writeFileSync(&#96;&#36;{DIR}/gradle/libs/oldpdf-1.1.0.jar&#96;, 'fake jar: only the file name matters here&#92;n'); // chép tay vào kho
}</code></pre>
<p>Tệp <code>osv42/01-sources.mjs</code>:</p>
<pre><code class="language-javascript">// Cùng một lỗi, hai cách ghi sổ.
import { NVD, OSV } from './data.mjs';
console.log('MÔ PHỎNG (không phải NVD/GHSA/OSV thật) — mã DEMO-* bịa; khuôn trường theo ossf.github.io/osv-schema');
const nvd = NVD.find((r) =&gt; r.id === 'DEMO-CVE-0101');
const osv = OSV.find((r) =&gt; r.id === 'DEMO-GHSA-0101');
console.log('NVD style :', JSON.stringify(nvd));
console.log('OSV style :', JSON.stringify(osv.affected[0]));
console.log('aliases   :', osv.id, '=', osv.aliases.join(', '));

// Hai nguồn cùng báo: đếm theo mã thì ra hai, gộp theo alias thì ra một
const reports = [{ source: 'ghsa', id: 'DEMO-GHSA-0101', aliases: ['DEMO-CVE-0101'] }, { source: 'nvd', id: 'DEMO-CVE-0101', aliases: [] }];
const groups = [];
for (const r of reports) {
  const ids = new Set([r.id, ...r.aliases]);
  const g = groups.find((x) =&gt; [...ids].some((i) =&gt; x.has(i)));
  if (g) ids.forEach((i) =&gt; g.add(i));
  else groups.push(ids);
}
console.log(&#96;counted by id: &#36;{new Set(reports.map((r) =&gt; r.id)).size} | after merging aliases: &#36;{groups.length}&#96;);</code></pre>
<pre><code class="language-bash">node osv42/01-sources.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải NVD/GHSA/OSV thật) — mã DEMO-* bịa; khuôn trường theo ossf.github.io/osv-schema
NVD style : {"id":"DEMO-CVE-0101","cpe":"cpe:2.3:a:demo:xml","versionEndExcluding":"1.4.0"}
OSV style : {"package":{"ecosystem":"npm","name":"lab-xml"},"ranges":[{"type":"SEMVER","events":[{"introduced":"0"},{"fixed":"1.4.0"}]}]}
aliases   : DEMO-GHSA-0101 = DEMO-CVE-0101
counted by id: 2 | after merging aliases: 1</div>
<p>Hãy nhìn hai dòng <code>NVD style</code> và <code>OSV style</code>. Kiểu NVD nói "sản phẩm <code>demo:xml</code>". Kiểu OSV nói "gói <code>lab-xml</code> trên npm". Muốn dùng dòng NVD cho dự án của bạn, máy phải <em>đoán</em> gói <code>lab-xml</code> có phải sản phẩm <code>demo:xml</code> không. Dòng OSV thì khớp thẳng theo tên. Dòng cuối cho thấy một bẫy đếm: hai sổ cùng báo một lỗi, đếm theo mã ra 2, gộp bí danh ra 1.</p>

<h3>Lockfile là bắt buộc</h3>
<p>Tư vấn nói "bị lỗi nếu phiên bản nhỏ hơn 1.4.0". Để trả lời, máy cần <strong>một phiên bản</strong>, không phải một khoảng. <code>package.json</code> chỉ cho khoảng, và không liệt kê <strong>phụ thuộc bắc cầu</strong> (gói do gói của bạn kéo theo).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">package.json</span><span class="lz-v">Chỉ thư viện bạn gõ, kèm khoảng như ^2.0.0. Không biết phiên bản thật, không thấy bắc cầu.</span></div>
<div class="lz-layer"><span class="lz-k">package-lock.json</span><span class="lz-v">Mọi gói của cây, mỗi gói một phiên bản, đánh dấu gói nào chỉ dùng khi phát triển.</span></div>
<div class="lz-layer"><span class="lz-k">node_modules / ảnh Docker</span><span class="lz-v">Thứ thật sự nằm trên máy. Quét ảnh là chuyện của chương 5.</span></div>
</div>
<p>Tệp <code>osv42/match.mjs</code> là lõi máy quét mô phỏng. Hàm <code>inRange</code> theo luật khoảng của khuôn OSV: <code>introduced</code> (bắt đầu lỗi từ đây), <code>fixed</code> (hết lỗi từ đây), <code>last_affected</code> (bản cuối còn lỗi).</p>
<pre><code class="language-javascript">// Máy quét MÔ PHỎNG: đọc tệp phụ thuộc, so với danh sách tư vấn kiểu OSV.
import fs from 'node:fs';
import { OSV } from './data.mjs';

// So phiên bản dạng x.y.z (bỏ qua hậu tố như -beta, -SNAPSHOT: máy thật phải xử lý)
export function cmp(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &lt; (y[i] ?? 0) ? -1 : 1;
  return 0;
}

// Luật khoảng của OSV: đi lần lượt các mốc đã xếp tăng dần
export function inRange(version, events) {
  let hit = false;
  for (const e of events) {
    if (e.introduced !== undefined &amp;&amp; (e.introduced === '0' || cmp(version, e.introduced) &gt;= 0)) hit = true;
    if (e.fixed !== undefined &amp;&amp; cmp(version, e.fixed) &gt;= 0) hit = false;
    if (e.last_affected !== undefined &amp;&amp; cmp(version, e.last_affected) &gt; 0) hit = false;
  }
  return hit;
}

export function read(dir) {
  const file = (f) =&gt; (fs.existsSync(&#96;&#36;{dir}/&#36;{f}&#96;) ? fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8') : null);
  let text;
  if ((text = file('package-lock.json'))) {
    return Object.entries(JSON.parse(text).packages).filter(([path]) =&gt; path).map(([path, p]) =&gt; ({
      ecosystem: 'npm', name: path.split('node_modules/').pop(), version: p.version, dev: !!p.dev }));
  }
  if ((text = file('gradle.lockfile'))) {
    return text.split('&#92;n').filter((l) =&gt; /^[^#].*:.*:.*=/.test(l)).map((l) =&gt; {
      const [g, a, version] = l.split('=')[0].split(':');
      return { ecosystem: 'Maven', name: &#96;&#36;{g}:&#36;{a}&#96;, version };
    });
  }
  if ((text = file('pom.xml'))) {                    // CHỈ đọc chữ trong tệp, không giải cây
    return [...text.matchAll(/&lt;dependency&gt;([&#92;s&#92;S]*?)&lt;&#92;/dependency&gt;/g)].map(([, d]) =&gt; {
      const tag = (t) =&gt; d.match(new RegExp(&#96;&lt;&#36;{t}&gt;(.*?)&lt;/&#36;{t}&gt;&#96;))?.[1];
      return { ecosystem: 'Maven', name: &#96;&#36;{tag('groupId')}:&#36;{tag('artifactId')}&#96;, version: tag('version') ?? null };
    });
  }
  if ((text = file('package.json'))) {               // chỉ có KHOẢNG, không có phiên bản
    const p = JSON.parse(text);
    return Object.entries({ ...p.dependencies }).map(([name, range]) =&gt; ({ ecosystem: 'npm', name, version: null, range }));
  }
  return [];
}

export function match(pkgs, db = OSV) {
  const found = [], unknown = [];
  for (const p of pkgs) {
    if (!p.version) { unknown.push(p); continue; }
    for (const adv of db) {
      if (adv.withdrawn) continue;                   // tư vấn đã bị rút
      for (const a of adv.affected) {
        if (a.package.ecosystem !== p.ecosystem || a.package.name !== p.name) continue;
        if (a.ranges.some((r) =&gt; inRange(p.version, r.events))) found.push({ id: adv.id, ...p });
      }
    }
  }
  return { found, unknown };
}</code></pre>
<p>Tệp <code>osv42/02-lockfile.mjs</code>:</p>
<pre><code class="language-javascript">// Có lockfile, không có lockfile, và thư mục chẳng có gì.
import { write, DIR } from './data.mjs';
import { read, match } from './match.mjs';
write();
console.log('MÔ PHỎNG (không phải OSV-Scanner/Trivy thật) — luật khoảng theo ossf.github.io/osv-schema');
for (const d of ['with-lock', 'no-lock', 'empty']) {
  const pkgs = read(&#96;&#36;{DIR}/&#36;{d}&#96;);
  const { found, unknown } = match(pkgs);
  console.log(&#96;&#92;n== &#36;{d}: &#36;{pkgs.length} packages read&#96;);
  for (const f of found) console.log(&#96;FOUND   &#36;{f.name}@&#36;{f.version} &#36;{f.id}&#36;{f.dev ? ' (dev)' : ''}&#96;);
  for (const u of unknown) console.log(&#96;UNKNOWN &#36;{u.name} &#36;{u.range ?? ''} -&gt; no exact version&#96;);
  if (!pkgs.length) console.log('NOTHING SCANNED (this is not "clean")');
}</code></pre>
<div class="out">MÔ PHỎNG (không phải OSV-Scanner/Trivy thật) — luật khoảng theo ossf.github.io/osv-schema

== with-lock: 5 packages read
FOUND   lab-xml@1.2.0 DEMO-GHSA-0101
FOUND   lab-testkit@0.9.0 DEMO-GHSA-0103 (dev)

== no-lock: 3 packages read
UNKNOWN lab-pdf ^2.0.0 -&gt; no exact version
UNKNOWN lab-upload ^3.0.0 -&gt; no exact version
UNKNOWN lab-cache ^4.0.0 -&gt; no exact version

== empty: 0 packages read
NOTHING SCANNED (this is not "clean")</div>
<p>Ba kết quả, ba ý nghĩa. Có lockfile: máy trả lời được, kể cả <code>lab-xml</code> mà bạn chưa từng gõ tên (nó đến qua <code>lab-pdf</code>). <code>lab-upload</code> 3.2.1 không bị báo vì đó đúng là bản đã vá. Không lockfile: máy chỉ biết khoảng, phải nói "không biết". Thư mục rỗng: không quét gì cả.</p>
<p>Công cụ thật xử lý chỗ này khác nhau. Danh sách tệp OSV-Scanner hỗ trợ cho JavaScript gồm <code>package-lock.json</code>, <code>yarn.lock</code>, <code>pnpm-lock.yaml</code>, <code>bun.lock</code>; không có <code>package.json</code>. Trivy fs tìm lỗ hổng npm qua lockfile. Snyk cần <code>package-lock.json</code>, và tài liệu bảo chạy <code>npm install</code> để sinh ra nếu chưa có.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "báo cáo 0 lỗ hổng nên sạch".</strong> Số 0 có thể nghĩa là máy không đọc được tệp nào: sai thư mục, lockfile bị đưa vào <code>.gitignore</code>, hoặc bước quét chạy trước bước tạo lockfile. Trước khi mừng, đọc dòng "đã quét bao nhiêu gói" và bắt cổng đỏ khi con số đó là 0.</p></div>

<h3>Maven và Gradle khác npm ở đâu</h3>
<p>npm sinh lockfile mặc định. <strong>Maven</strong> (công cụ build Java) không có lockfile: <code>pom.xml</code> là bản khai, còn cây thật được Maven tính lúc build. Với Spring Boot, nhiều dependency không ghi <code>&lt;version&gt;</code> vì <strong>parent</strong> hay <strong>BOM</strong> (danh sách phiên bản dùng chung) quyết định hộ. <strong>Gradle</strong> có khoá phiên bản nhưng phải tự bật.</p>
<p>Tệp <code>osv42/03-java.mjs</code> cố tình đọc <code>pom.xml</code> "ngây thơ", không giải cây:</p>
<pre><code class="language-javascript">// Cùng một dịch vụ Java: đọc pom.xml thô, rồi đọc gradle.lockfile.
import { write, DIR } from './data.mjs';
import { read, match } from './match.mjs';
write();
console.log('MÔ PHỎNG (không phải Maven/Gradle/máy quét thật) — KHÔNG giải cây phụ thuộc');
for (const d of ['maven', 'gradle']) {
  const pkgs = read(&#96;&#36;{DIR}/&#36;{d}&#96;);
  console.log(&#96;&#92;n== &#36;{d}&#96;);
  for (const p of pkgs) console.log(&#96;read    &#36;{p.name} &#36;{p.version ?? '(no &lt;version&gt;: managed by parent)'}&#96;);
  const { found } = match(pkgs);
  console.log(found.length ? found.map((f) =&gt; &#96;FOUND   &#36;{f.name}@&#36;{f.version} &#36;{f.id}&#96;).join('&#92;n') : 'FOUND   nothing');
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Maven/Gradle/máy quét thật) — KHÔNG giải cây phụ thuộc

== maven
read    org.demo:web-starter (no &lt;version&gt;: managed by parent)
read    org.demo:cache-client 4.0.0
FOUND   nothing

== gradle
read    org.demo:cache-client 4.0.0
read    org.demo:json-codec 2.3.0
read    org.demo:web-starter 3.0.0
FOUND   org.demo:json-codec@2.3.0 DEMO-GHSA-0104
FOUND   org.demo:web-starter@3.0.0 DEMO-GHSA-0105</div>
<p>Cùng một dịch vụ: đọc chữ trong <code>pom.xml</code> ra 0 phát hiện, đọc <code>gradle.lockfile</code> ra 2. Trong số đó, <code>json-codec</code> không hề xuất hiện trong <code>pom.xml</code> vì nó là bắc cầu.</p>
<p>Máy quét thật <strong>không</strong> ngây thơ như vậy, nhưng muốn giải cây thì phải làm thêm việc:</p>
<table><thead><tr><th>Công cụ</th><th>Cách có được cây Maven</th><th>Cái giá</th></tr></thead><tbody>
<tr><td>OSV-Scanner</td><td>Mặc định tự giải cây từ <code>pom.xml</code> bằng dịch vụ deps.dev; có thể đổi sang tải thẳng từ kho Maven bằng <code>--data-source=native</code></td><td>Cần mạng. Tài liệu ghi chưa hỗ trợ phụ thuộc scope test.</td></tr>
<tr><td>Trivy fs</td><td>Đọc <code>pom.xml</code> và hỏi kho Maven; chỉ xét scope compile, runtime, import và để trống</td><td>Dùng <code>--offline-scan</code> thì có thể bỏ sót phụ thuộc.</td></tr>
<tr><td>Snyk</td><td>Tài liệu yêu cầu chạy <code>mvn install</code> trước khi kiểm dự án Maven</td><td>Máy quét phụ thuộc việc build chạy được.</td></tr>
<tr><td>Dependency-Check</td><td>Thường chạy như plugin của Maven hoặc Gradle, ngay trong lần build</td><td>Phải build được dự án.</td></tr>
</tbody></table>
<p><strong>Scope</strong> (phạm vi) trong Maven cho biết thư viện dùng lúc nào: lúc biên dịch, lúc chạy, hay chỉ lúc test. Với Gradle, thêm đoạn sau vào <code>build.gradle</code> rồi chạy <code>./gradlew dependencies --write-locks</code> và commit tệp <code>gradle.lockfile</code>:</p>
<pre><code class="language-text">dependencyLocking {
    lockAllConfigurations()
}</code></pre>
<p>(đoạn này không chạy trong bài.) Theo tài liệu Gradle, lệnh trên không khoá các configuration của chính buildscript. Cây Maven xem bằng <code>mvn dependency:tree</code>, đã gặp ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-9-3-phu-thuoc">bài gỡ lỗi do thư viện</a>.</p>

<h3>Độ phủ và độ nhiễu</h3>
<p><strong>Độ phủ</strong> là trong các lỗi thật, máy thấy được bao nhiêu. <strong>Độ nhiễu</strong> là trong những gì máy kêu, bao nhiêu là kêu nhầm. <strong>False positive</strong> (dương tính giả) là chuông báo cháy kêu vì khói bánh mì. <strong>False negative</strong> (âm tính giả) là cháy thật mà chuông im. Cái thứ hai nguy hiểm hơn vì bạn không biết nó xảy ra.</p>
<p>Tệp <code>osv42/04-noise.mjs</code> cho hai cách khớp chấm trên cùng dữ liệu. Cách A giống tinh thần của máy đọc lockfile. Cách B soi tệp rồi đoán CPE, gợi tới ý tưởng của Dependency-Check. <strong>Đây không phải phép đo công cụ thật.</strong> Bản đoán của bài thô hơn Dependency-Check rất nhiều (công cụ thật gom "bằng chứng" về hãng, tên, phiên bản và chấm độ tin cậy).</p>
<pre><code class="language-javascript">// Độ phủ và độ nhiễu: hai cách khớp, cùng một danh sách thư viện, chấm bằng "đáp án" của bài.
import fs from 'node:fs';
import { write, DIR, NVD } from './data.mjs';
import { read, match, cmp } from './match.mjs';
write();
const pkgs = [...read(&#96;&#36;{DIR}/with-lock&#96;), ...read(&#96;&#36;{DIR}/gradle&#96;)];
// Tệp .jar chép tay: không lockfile nào ghi nó, chỉ cách soi TỆP mới thấy
const jars = fs.readdirSync(&#96;&#36;{DIR}/gradle/libs&#96;).map((f) =&gt; {
  const [, name, version] = f.match(/^(.+)-(&#92;d+&#92;.&#92;d+&#92;.&#92;d+)&#92;.jar$/);
  return { name, version, file: &#96;libs/&#36;{f}&#96; };
});

// Đáp án do người soạn dữ liệu biết trước (đời thật KHÔNG có sẵn)
const TRUTH = ['lab-xml', 'lab-testkit', 'org.demo:json-codec', 'org.demo:web-starter', 'libs/oldpdf-1.1.0.jar'];

// A. khớp theo tên gói + khoảng phiên bản
const byPackage = match(pkgs).found.map((f) =&gt; f.name);

// B. đoán "sản phẩm" (CPE) từ tên gói rồi tra kiểu NVD. Bản đoán rất thô, chỉ để thấy kiểu lỗi
const guess = (name, cpe) =&gt; name.split(/[-:.]/).includes(cpe.split(':').pop());
const byCpe = [...pkgs, ...jars].filter((p) =&gt; NVD.some((v) =&gt; v.cpe &amp;&amp; guess(p.name, v.cpe)
  &amp;&amp; cmp(p.version, v.versionEndExcluding) &lt; 0)).map((p) =&gt; p.file ?? p.name);

function score(title, names) {
  const hit = new Set(names);
  const real = TRUTH.filter((t) =&gt; hit.has(t));
  const missed = TRUTH.filter((t) =&gt; !hit.has(t));
  const noise = [...hit].filter((n) =&gt; !TRUTH.includes(n));
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  console.log(&#96;real found : &#36;{real.length}/&#36;{TRUTH.length}  &#36;{real.join(', ')}&#96;);
  console.log(&#96;missed     : &#36;{missed.join(', ') || '-'}&#96;);
  console.log(&#96;false alarm: &#36;{noise.join(', ') || '-'}&#96;);
}
console.log('MÔ PHỎNG (không phải Dependency-Check/OSV-Scanner thật)');
score('A: lockfile + package name + range', byPackage);
score('B: files + guessed CPE + NVD-style records', byCpe);
score('B + one suppression for lab-cache and cache-client', byCpe.filter((n) =&gt; !/cache/.test(n)));
score('union of A and B', [...byPackage, ...byCpe]);</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependency-Check/OSV-Scanner thật)

== A: lockfile + package name + range
real found : 4/5  lab-xml, lab-testkit, org.demo:json-codec, org.demo:web-starter
missed     : libs/oldpdf-1.1.0.jar
false alarm: -

== B: files + guessed CPE + NVD-style records
real found : 2/5  lab-xml, libs/oldpdf-1.1.0.jar
missed     : lab-testkit, org.demo:json-codec, org.demo:web-starter
false alarm: lab-cache, org.demo:cache-client

== B + one suppression for lab-cache and cache-client
real found : 2/5  lab-xml, libs/oldpdf-1.1.0.jar
missed     : lab-testkit, org.demo:json-codec, org.demo:web-starter
false alarm: -

== union of A and B
real found : 5/5  lab-xml, lab-testkit, org.demo:json-codec, org.demo:web-starter, libs/oldpdf-1.1.0.jar
missed     : -
false alarm: lab-cache, org.demo:cache-client</div>
<p>Đọc từng khối. A thấy 4/5 và không kêu nhầm, nhưng bỏ sót tệp <code>oldpdf-1.1.0.jar</code> chép tay vào kho: không lockfile nào ghi nó. B thấy được tệp đó, nhưng gán lỗi của <em>máy chủ</em> cache cho <em>thư viện khách</em> cùng chữ "cache". B sót <code>json-codec</code> vì bản ghi chưa có CPE, sót <code>lab-testkit</code> và <code>web-starter</code> vì sổ kiểu NVD của bài không có chúng. Dập hai cảnh báo nhầm làm B hết nhiễu mà không làm nó thấy thêm gì. Hợp hai cách thì đủ 5/5, đổi lại mang theo cả nhiễu.</p>
<p><strong>Đừng đổ mọi chênh lệch cho cách khớp.</strong> A và B khác nhau ở <em>hai</em> thứ cùng lúc: cách khớp và sổ tra. A sót <code>oldpdf</code> vì hai lẽ: không đọc thấy tệp, và sổ A của bài (danh sách <code>OSV</code> trong <code>data.mjs</code>) cũng không có nó. Cho A đọc được tệp JAR thì nó vẫn im. Điểm số phản ánh cả cách khớp lẫn sổ.</p>
<table><thead><tr><th>Lỗi thật</th><th>A: tên gói + sổ OSV mẫu</th><th>B: đoán CPE + sổ NVD mẫu</th></tr></thead><tbody>
<tr><td><code>lab-xml</code></td><td>Thấy</td><td>Thấy</td></tr>
<tr><td><code>lab-testkit</code></td><td>Thấy</td><td>Sót: <em>sổ</em> không có</td></tr>
<tr><td><code>json-codec</code></td><td>Thấy</td><td>Sót: sổ có, nhưng bản ghi thiếu CPE nên <em>không khớp được</em></td></tr>
<tr><td><code>web-starter</code></td><td>Thấy</td><td>Sót: <em>sổ</em> không có</td></tr>
<tr><td><code>oldpdf</code> (JAR chép tay)</td><td>Sót: <em>không đọc tệp</em> và <em>sổ</em> cũng không có</td><td>Thấy</td></tr>
</tbody></table>
<p>Hai điều rút ra cho đời thật. Một: tài liệu Dependency-Check nói thẳng là do cách nhận diện nên có thể có cả dương tính giả lẫn âm tính giả. Hai: với Trivy, bảng độ phủ ghi mục tiêu <strong>filesystem không phân tích JAR/WAR</strong>; JAR được quét ở mục tiêu image và rootfs. Vậy <code>trivy fs</code> trên kho có JAR chép tay sẽ không thấy nó.</p>
<p>Còn một loại "nhiễu" nữa: phiên bản đúng là bị lỗi, nhưng app không gọi tới đoạn mã lỗi. Chuyện đó là của <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a>.</p>

<h3>Bốn công cụ đặt cạnh nhau</h3>
<table><thead><tr><th></th><th>OSV-Scanner</th><th>Trivy fs</th><th>Snyk</th><th>Dependency-Check</th></tr></thead><tbody>
<tr><td>Bản tại ngày soạn</td><td>2.7.1</td><td>0.77.0</td><td>kiểm trang phát hành</td><td>13.0.0</td></tr>
<tr><td>Là gì</td><td>Công cụ mã nguồn mở của Google</td><td>Công cụ mã nguồn mở của Aqua Security</td><td>Dịch vụ thương mại, có CLI</td><td>Dự án OWASP</td></tr>
<tr><td>Sổ tra</td><td>OSV</td><td>npm: GHSA và nhóm bảo mật Node.js; Maven: GHSA</td><td>Sổ riêng do Snyk biên tập</td><td>NVD (khớp CPE); Sonatype OSS Index; RetireJS cho tệp JavaScript; phần Node hỏi thêm dịch vụ npm audit</td></tr>
<tr><td>Cần tài khoản</td><td>Không</td><td>Không</td><td>Có (đăng nhập hoặc <code>SNYK_TOKEN</code>)</td><td>Không để chạy phần NVD (nên xin khoá API của NVD để tải nhanh hơn); OSS Index cần token, thiếu thì bị tắt nên độ phủ giảm</td></tr>
<tr><td>Phụ thuộc dev, mặc định</td><td>kiểm tài liệu bản bạn dùng</td><td>Bỏ qua (<code>--include-dev-deps</code> để thêm)</td><td>Bỏ qua (<code>--dev</code> để thêm)</td><td>Phần Node: không bỏ qua</td></tr>
<tr><td>Mạnh khi</td><td>Muốn nhanh, nhiều hệ sinh thái, dữ liệu mở</td><td>Một công cụ cho cả thư viện, ảnh, cấu hình</td><td>Cần gợi ý nâng cấp, theo dõi liên tục, giao diện cho đội</td><td>Dự án Java, khách yêu cầu OWASP, có JAR không rõ nguồn (phải trỏ máy tới thư mục chứa chúng)</td></tr>
<tr><td>Yếu khi</td><td>Tệp không nằm trong danh sách hỗ trợ</td><td>JAR chép tay (với fs)</td><td>Khách cấm gửi dữ liệu ra ngoài</td><td>Nhiều cảnh báo nhầm; lần đầu tải dữ liệu lâu</td></tr>
</tbody></table>
<p>Dòng "mạnh/yếu" là nhận định để chọn nhanh, không phải bảng xếp hạng. Muốn biết máy nào tốt hơn cho <em>dự án của bạn</em>, chạy cả hai trên cùng một commit rồi đọc từng dòng khác nhau.</p>
<p>Về token OSS Index: theo tài liệu Dependency-Check, nay đó là token của dịch vụ Sonatype Guide; token OSS Index kiểu cũ đang được thay. Hãy đọc log mỗi lần quét để biết bộ phân tích nào đã bị tắt, vì hai máy cùng chạy Dependency-Check mà một máy có token, một máy không thì có thể ra kết quả khác nhau.</p>
<p>Hai chi tiết riêng của Snyk. <code>snyk test</code> quét rồi trả kết quả; <code>snyk monitor</code> chụp lại danh sách phụ thuộc lên tài khoản Snyk để theo dõi tiếp, và theo trang lệnh thì không trả mã thoát 1. Snyk cũng có <strong>reachability</strong> (phân tích hàm lỗi có được gọi không) cho Java, JavaScript/TypeScript và Python; phần này cần đọc mã nguồn của bạn, còn hỗ trợ trên CLI đang ở giai đoạn thử, nên hãy kiểm tài liệu trước khi hứa với khách.</p>

<h3>Lệnh thật cho máy của bạn</h3>
<p>Cài theo trang chính thức của từng công cụ. Chỉ quét dự án của bạn hoặc dự án bạn được phép.</p>
<pre><code class="language-bash"># OSV-Scanner: cả thư mục, hoặc đúng một lockfile
osv-scanner scan source -r .
osv-scanner scan source -L package-lock.json --format sarif --output-file osv.sarif

# Trivy: chỉ quét lỗ hổng; có HIGH/CRITICAL thì thoát 1
trivy fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 .

# Snyk: cần đăng nhập trước
snyk test --all-projects --severity-threshold=high

# Dependency-Check qua Maven; thất bại khi điểm CVSS từ 7 trở lên
mvn org.owasp:dependency-check-maven:13.0.0:check -DfailBuildOnCVSS=7</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không công cụ nào ở trên được chạy khi soạn bài) — trên máy bạn, cần thấy:</strong> mỗi công cụ nêu tên tệp đã đọc (lockfile, <code>pom.xml</code>) và danh sách phát hiện hoặc thông báo không có. Kiểm mã thoát bằng <code>echo $?</code>. <strong>Đạt khi</strong> bạn chỉ ra được công cụ đã đọc tệp nào và mã thoát nghĩa là gì.</p></div>
<p><code>--scanners vuln</code> đáng chú ý: theo tài liệu, <code>trivy fs</code> mặc định bật cả <code>vuln</code> lẫn <code>secret</code>. Quét bí mật đã có chỗ riêng ở chương 2. <strong>SARIF</strong> là khuôn JSON chuẩn để đưa kết quả quét vào giao diện cảnh báo như tab Security của GitHub.</p>
<p>Nếu dùng plugin trong tệp build thay vì gõ lệnh:</p>
<pre><code class="language-text">&lt;plugin&gt;
  &lt;groupId&gt;org.owasp&lt;/groupId&gt;
  &lt;artifactId&gt;dependency-check-maven&lt;/artifactId&gt;
  &lt;version&gt;13.0.0&lt;/version&gt;
  &lt;configuration&gt;
    &lt;failBuildOnCVSS&gt;7&lt;/failBuildOnCVSS&gt;
    &lt;suppressionFiles&gt;
      &lt;suppressionFile&gt;suppression.xml&lt;/suppressionFile&gt;
    &lt;/suppressionFiles&gt;
    &lt;nvdApiServerId&gt;nvd&lt;/nvdApiServerId&gt;
  &lt;/configuration&gt;
  &lt;executions&gt;
    &lt;execution&gt;&lt;goals&gt;&lt;goal&gt;check&lt;/goal&gt;&lt;/goals&gt;&lt;/execution&gt;
  &lt;/executions&gt;
&lt;/plugin&gt;</code></pre>
<p>(đoạn này không chạy trong bài.) <code>nvdApiServerId</code> trỏ tới một mục <code>server</code> trong <code>settings.xml</code> của Maven, nơi giữ khoá API, để khoá không nằm trong kho mã.</p>
<h4>JAR chép tay trong libs/: lệnh ở trên chưa quét tới</h4>
<p>Mặc định, goal <code>check</code> của plugin Maven xét các <strong>phụ thuộc Maven</strong> của dự án và vài thư mục chuẩn như <code>src/main/resources</code>, <code>src/main/webapp</code>. Một tệp <code>libs/oldpdf-1.1.0.jar</code> chép tay mà không khai trong <code>pom.xml</code> thì <strong>không được quét</strong>, và báo cáo vẫn trông bình thường. Có hai cách xử lý.</p>
<p><strong>Cách 1:</strong> thêm <code>&lt;scanSet&gt;</code> vào phần <code>configuration</code> của plugin ở trên. Đường dẫn tính từ thư mục dự án. Khi đã khai <code>scanSet</code>, danh sách mặc định không còn được dùng, nên ghi lại cả thư mục chuẩn bạn vẫn cần:</p>
<pre><code class="language-text">&lt;configuration&gt;
  &lt;scanSet&gt;
    &lt;fileSet&gt;&lt;directory&gt;src/main/resources&lt;/directory&gt;&lt;/fileSet&gt;
    &lt;fileSet&gt;&lt;directory&gt;libs&lt;/directory&gt;&lt;/fileSet&gt;
  &lt;/scanSet&gt;
&lt;/configuration&gt;</code></pre>
<p><strong>Cách 2:</strong> dùng bản dòng lệnh (CLI), trỏ thẳng vào thư mục. <code>--failOnCVSS</code> đặt ngưỡng cho mã thoát:</p>
<pre><code class="language-bash">dependency-check.sh --project labflow-report --scan ./libs --failOnCVSS 7</code></pre>
<p>(hai cách trên không chạy trong bài.) Lệnh CLI này chỉ quét <code>./libs</code>, không thay cho lần quét phụ thuộc Maven. <strong>Đạt khi</strong> tên tệp JAR xuất hiện trong báo cáo, kể cả khi nó không có cảnh báo nào.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cắm Dependency-Check vào build rồi tưởng đã có cổng.</strong> Mặc định <code>failBuildOnCVSS</code> là 11, mà điểm CVSS chỉ tới 10, nên build <em>không bao giờ</em> đỏ. Phải tự đặt ngưỡng, rồi thử một lần cho nó đỏ thật.</p></div>

<h3>Ngoại lệ: bốn công cụ, bốn định dạng, một nguyên tắc</h3>
<p>Nguyên tắc đã học ở bài 4.1: hoãn đúng một lỗi, có lý do, người đứng tên và ngày hết hạn. Đây là cách viết ở từng công cụ (mã trong tệp là mã giả, thay bằng mã trong báo cáo của bạn):</p>
<p>Hai tệp bên dưới chỉ gói bằng <strong>purl</strong> (package URL: cách viết chuẩn <code>pkg:hệ-sinh-thái/tên@phiên-bản</code>). Ví dụ <code>pkg:maven/org.demo/json-codec@2.3.0</code> là gói <code>json-codec</code>, nhóm <code>org.demo</code>, trên Maven, bản 2.3.0; <code>pkg:npm/lab-xml@1.2.0</code> là gói npm. Trivy gọi trường này là <code>purls</code>, Dependency-Check gọi là <code>packageUrl</code>.</p>
<p><code>osv-scanner.toml</code>, đặt cạnh tệp được quét:</p>
<pre><code class="language-text">[[IgnoredVulns]]
id = "DEMO-GHSA-0103"
effectiveUntil = 2027-01-15
reason = "dev only, no fix yet, ticket LAB-211, owner cuong"</code></pre>
<p>Theo tài liệu, bỏ qua một mã thì các bí danh của nó cũng được bỏ qua. Bản 2.7.1 dùng khoá <code>effectiveUntil</code> và coi <code>ignoreUntil</code> là cũ.</p>
<p><code>.trivyignore.yaml</code> (còn ở mức thử nghiệm; phải truyền bằng <code>--ignorefile</code>):</p>
<pre><code class="language-yaml">vulnerabilities:
  - id: DEMO-CVE-0104
    purls:
      - pkg:maven/org.demo/json-codec@2.3.0
    expired_at: 2027-01-15
    statement: ticket LAB-212, owner cuong</code></pre>
<p>Tệp <code>.snyk</code>:</p>
<pre><code class="language-yaml">version: v1.25.0
ignore:
  SNYK-DEMO-0000001:
    - '*':
        reason: ticket LAB-213, owner cuong
        expires: 2027-01-15T00:00:00.000Z
patch: {}</code></pre>
<p>Với lệnh <code>snyk ignore --id=…</code>, nếu không truyền <code>--expiry</code> thì CLI tự đặt hạn 30 ngày. Nếu sửa tay mà bỏ <code>expires</code>, ngoại lệ sống mãi.</p>
<p><code>suppression.xml</code> của Dependency-Check (thay <code>CVE-0000-0000</code> bằng mã thật trong báo cáo):</p>
<pre><code class="language-text">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;suppressions xmlns="https://jeremylong.github.io/DependencyCheck/dependency-suppression.1.4.xsd"&gt;
  &lt;suppress until="2027-01-15Z"&gt;
    &lt;notes&gt;&lt;![CDATA[cache-client is not the cache server. Ticket LAB-214, owner cuong]]&gt;&lt;/notes&gt;
    &lt;packageUrl regex="true"&gt;^pkg:maven/org&#92;.demo/cache-client@.*$&lt;/packageUrl&gt;
    &lt;cve&gt;CVE-0000-0000&lt;/cve&gt;
  &lt;/suppress&gt;
&lt;/suppressions&gt;</code></pre>
<p>Máy soạn không có bốn máy quét, nên chỉ soát được cú pháp tệp. Kết quả dưới đây <strong>không</strong> chứng minh công cụ hiểu tệp đúng ý bạn:</p>
<div class="out">js-yaml sca.yml: top keys name, on, permissions, jobs
js-yaml trivyignore.yaml: top keys vulnerabilities
js-yaml snyk-policy.yml: top keys version, ignore, patch
tomllib osv-scanner.toml: ['IgnoredVulns'] ['effectiveUntil', 'id', 'reason']
xmllint suppression.xml: well-formed
actionlint sca.yml: no errors
shellcheck gate.sh: no warnings</div>

<h3>Mã thoát: "không quét được" khác "sạch"</h3>
<table><thead><tr><th>Công cụ</th><th>Mã thoát theo tài liệu</th></tr></thead><tbody>
<tr><td>OSV-Scanner</td><td>0 sạch · 1 có phát hiện · 127 lỗi chung · 128 không tìm thấy gói nào</td></tr>
<tr><td>Snyk test</td><td>0 sạch · 1 có lỗ hổng · 2 chạy hỏng · 3 không thấy dự án hỗ trợ</td></tr>
<tr><td>Trivy</td><td>Đặt <code>--exit-code 1</code> thì có phát hiện mới trả 1; đừng dựa vào mặc định. <strong>Không tìm thấy tệp phụ thuộc nào thì vẫn có thể thoát 0</strong>, dù đã đặt cờ này</td></tr>
<tr><td>Dependency-Check (Maven)</td><td>Build thất bại khi điểm đạt <code>failBuildOnCVSS</code> (bản CLI: <code>--failOnCVSS</code>)</td></tr>
</tbody></table>
<p>Hàng Trivy là chỗ dễ sập bẫy "quét 0 gói mà xanh": mã thoát 1 chỉ nói về phát hiện, không bảo đảm máy đã đọc được gì. Vì vậy tự kiểm đầu vào <em>trước</em> khi quét, ví dụ <code>test -f package-lock.json</code>: lệnh này thất bại khi thiếu tệp.</p>
<p>Tệp <code>osv42/scan.mjs</code> bắt chước kiểu mã thoát của OSV-Scanner. Riêng chuyện "gói không có phiên bản thì trả 127" là lựa chọn của bài.</p>
<pre><code class="language-javascript">// scan.mjs &lt;thư mục&gt; [--dev]  → mã thoát: 0 sạch · 1 có phát hiện · 127 lỗi · 128 không đọc được gói nào
import { read, match } from './match.mjs';
try {
  const [dir, flag] = process.argv.slice(2);
  const pkgs = read(dir).filter((p) =&gt; flag === '--dev' || !p.dev);
  if (!pkgs.length) { console.log('no packages found'); process.exit(128); }
  const { found, unknown } = match(pkgs);
  for (const f of found) console.log(&#96;  &#36;{f.name}@&#36;{f.version} &#36;{f.id}&#96;);
  console.log(&#96;  &#36;{pkgs.length} packages, &#36;{found.length} findings, &#36;{unknown.length} without exact version&#96;);
  process.exit(unknown.length ? 127 : found.length ? 1 : 0);   // không biết phiên bản = chưa quét xong
} catch (e) {
  console.log('scan error: ' + e.message.split('&#92;n')[0]);
  process.exit(127);
}</code></pre>
<p>Tệp <code>osv42/gate.sh</code> đọc mã thoát:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng đọc MÃ THOÁT: "có lỗ hổng" và "không quét được" là hai chuyện khác nhau.
set -u
here=$(dirname "$0")
node "$here/scan.mjs" "$@"
code=$?
case $code in
  0)   echo "GATE pass: scanned, nothing found" ;;
  1)   echo "GATE block: findings, read the report" ;;
  128) echo "GATE broken: nothing was scanned (wrong path or no lockfile)" ;;
  *)   echo "GATE broken: scanner did not finish (exit $code)" ;;
esac
exit "$code"</code></pre>
<p>Tệp <code>osv42/05-gate.mjs</code> chạy cổng trên các thư mục mẫu (cần <code>bash</code>; trên Windows dùng Git Bash hoặc WSL):</p>
<pre><code class="language-javascript">// Chạy cổng trong bốn tình huống, rồi xem điều gì xảy ra khi thêm "|| true".
import { spawnSync } from 'node:child_process';
import { write, DIR } from './data.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
write();
const here = fileURLToPath(new URL('.', import.meta.url));
fs.chmodSync(here + 'gate.sh', 0o755);
const run = (title, cmd) =&gt; {
  console.log(&#96;$ &#36;{title}&#96;);
  const r = spawnSync('bash', ['-c', cmd], { encoding: 'utf8', env: { ...process.env, G: here + 'gate.sh' } });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;[exit &#36;{r.status}]&#92;n&#96;);
};
console.log('MÔ PHỎNG máy quét (mã thoát đặt theo bảng của google.github.io/osv-scanner/output)&#92;n');
for (const d of ['with-lock', 'with-lock --dev', 'empty', 'no-lock']) {
  const [dir, flag = ''] = d.split(' ');
  run(&#96;./gate.sh &#36;{DIR}/&#36;{dir} &#36;{flag}&#96;.trim(), &#96;"$G" &#36;{DIR}/&#36;{dir} &#36;{flag}&#96;);
}
run(&#96;./gate.sh &#36;{DIR}/empty || true&#96;, &#96;"$G" &#36;{DIR}/empty || true&#96;);</code></pre>
<div class="out">MÔ PHỎNG máy quét (mã thoát đặt theo bảng của google.github.io/osv-scanner/output)

$ ./gate.sh tmp/osv42/with-lock
  lab-xml@1.2.0 DEMO-GHSA-0101
  4 packages, 1 findings, 0 without exact version
GATE block: findings, read the report
[exit 1]

$ ./gate.sh tmp/osv42/with-lock --dev
  lab-xml@1.2.0 DEMO-GHSA-0101
  lab-testkit@0.9.0 DEMO-GHSA-0103
  5 packages, 2 findings, 0 without exact version
GATE block: findings, read the report
[exit 1]

$ ./gate.sh tmp/osv42/empty
no packages found
GATE broken: nothing was scanned (wrong path or no lockfile)
[exit 128]

$ ./gate.sh tmp/osv42/no-lock
  3 packages, 0 findings, 3 without exact version
GATE broken: scanner did not finish (exit 127)
[exit 127]

$ ./gate.sh tmp/osv42/empty || true
no packages found
GATE broken: nothing was scanned (wrong path or no lockfile)
[exit 0]
</div>
<p>Hai lượt đầu cho thấy cùng một dự án ra 1 hay 2 phát hiện chỉ vì có tính phụ thuộc dev hay không. Lượt cuối là cảnh tệ nhất: cổng in "broken" nhưng <code>|| true</code> đổi mã thoát thành 0, và CI tô xanh. Không ai đọc log của một job xanh.</p>

<h3>Đưa vào GitHub Actions, và nhớ máy quét cũng là chuỗi cung ứng</h3>
<p>Tệp <code>.github/workflows/sca.yml</code> chạy hai máy trên mỗi PR vào <code>main</code> và mỗi thứ Hai. Lịch hằng tuần quan trọng vì <strong>mã không đổi nhưng sổ tư vấn đổi</strong>. Job OSV ở đây quét toàn bộ, nên lỗi cũ cũng làm PR đỏ. Nếu chỉ muốn chặn lỗi <em>mới</em> do PR thêm vào, dùng workflow <code>osv-scanner-reusable-pr.yml</code> cho sự kiện PR và giữ bản quét toàn bộ cho lịch.</p>
<pre><code class="language-yaml">name: sca
on:
  pull_request:
    branches: [main]
  schedule:
    - cron: '30 1 * * 1' # every Monday 01:30 UTC

permissions: {}

jobs:
  osv:
    permissions:
      actions: read
      contents: read
      security-events: write
    uses: google/osv-scanner-action/.github/workflows/osv-scanner-reusable.yml@32d3cd482bdadfb38b186c0ad1b031902d55d932 # v2.7.1
    with:
      scan-args: |-
        --recursive
        ./

  trivy-fs:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      # Không có tệp để đọc thì Trivy vẫn có thể thoát 0: bắt buộc có lockfile
      - run: test -f package-lock.json
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.77.0
          scan-type: fs
          scan-ref: .
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '1'</code></pre>
<p>Bước <code>test -f package-lock.json</code> làm job <code>trivy-fs</code> đỏ khi thiếu lockfile; không có nó, job có thể xanh dù chẳng quét gói nào. Dự án Maven thì đổi thành <code>test -f pom.xml</code>, Gradle thì <code>test -f gradle.lockfile</code>. Kho có nhiều dự án con thì kiểm từng đường dẫn. Bước này chỉ chứng minh tệp tồn tại, nên vẫn đọc log để thấy Trivy đã đọc nó.</p>
<p>(workflow này đã qua <code>actionlint</code> ở trên nhưng không chạy trong bài — cần một kho trên GitHub.) Trên kho của bạn, <strong>đạt khi</strong> mở PR thấy hai job, job Trivy đỏ nếu có lỗi HIGH/CRITICAL đã có bản vá, và cũng đỏ khi bạn thử xoá lockfile trên một nhánh nháp. Việc đẩy SARIF lên tab Security của kho riêng tư tuỳ gói GitHub; nếu bước đó lỗi, đọc tài liệu code scanning. <code>ignore-unfixed</code> giấu lỗi chưa có bản vá khỏi cổng, nên hãy có một báo cáo định kỳ không bật nó.</p>
<p>Hai dòng <code>uses:</code> ghim <strong>SHA</strong> (mã băm đầy đủ của một commit) thay vì thẻ phiên bản. Lý do không phải lý thuyết. Theo tư vấn <code>GHSA-69fq-xp46-6x23</code>, ngày <strong>19/03/2026</strong> hệ sinh thái <strong>Trivy</strong> bị xâm nhập trong thời gian ngắn: có bản phát hành Trivy 0.69.4 độc, và action <code>trivy-action</code> cùng <code>setup-trivy</code> bị chèn mã đánh cắp bí mật trên máy CI. Khuyến nghị trong tư vấn gồm ghim action theo SHA đầy đủ và xoay mọi bí mật mà đường ống bị ảnh hưởng chạm được.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> máy quét chạy trong CI, đọc toàn bộ mã nguồn, thường đứng gần token. Đó là mục tiêu ngon. Cho job quét quyền tối thiểu (<code>permissions</code>), không đặt bí mật triển khai vào job đó, ghim phiên bản công cụ và action. Chi tiết siết workflow ở chương 8; nền tảng ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>.</p></div>
<p><strong>Còn dữ liệu gửi đi?</strong> Hỏi trước khi chạy trên mã khách. Snyk nhận và lưu tên, phiên bản phụ thuộc. OSV-Scanner khi trực tuyến phải hỏi dịch vụ bên ngoài; cờ <code>--offline</code> theo tài liệu không gửi thông tin dự án đi đâu, nhưng cần tải sổ về trước. Trivy tải sổ về máy, nhưng khi đọc <code>pom.xml</code> vẫn hỏi kho Maven. Dependency-Check cũng hỏi dịch vụ ngoài khi bật OSS Index hoặc npm audit.</p>
<p>Với OSV-Scanner, tải sổ và quét offline như sau:</p>
<pre><code class="language-bash"># lần có mạng: tải sổ về máy
osv-scanner scan source --offline --download-offline-databases -r .

# các lần sau: dùng sổ đã tải
osv-scanner scan source --offline -r .</code></pre>
<p>(không chạy trong bài.) Cái giá nằm ở Maven: giải <strong>phụ thuộc bắc cầu</strong> từ <code>pom.xml</code> cần mạng. Khi offline hoàn toàn, đừng tin ngay con số: kiểm lại độ phủ với <code>pom.xml</code>, ví dụ so số gói máy báo đã quét với cây của <code>mvn dependency:tree</code>. Thiếu gói như <code>json-codec</code> ở "Chạy thử" Java nghĩa là có lỗ hổng bạn không hề được hỏi tới. Nếu chính sách cho phép mạng cho việc giải cây mà chỉ muốn sổ nằm tại chỗ, tài liệu có cờ <code>--offline-vulnerabilities</code>. Nhớ tải lại sổ định kỳ.</p>

<h3>Chọn công cụ nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Khách chỉ định?</span><span class="lz-d">Hợp đồng hoặc checklist đã ghi tên công cụ thì dùng đúng nó.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Dữ liệu được ra ngoài?</span><span class="lz-d">Không thì tránh dịch vụ SaaS (dịch vụ chạy trên máy chủ của nhà cung cấp), xem chế độ offline.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Hệ sinh thái nào?</span><span class="lz-d">Có lockfile thì máy đọc lockfile là điểm bắt đầu tốt. Có JAR lạ thì cần máy soi tệp, và phải trỏ nó tới thư mục chứa JAR.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Ai đọc báo cáo?</span><span class="lz-d">Một công cụ có người đọc hơn ba công cụ không ai đọc.</span></div>
</div>
<p><strong>Với cuongthai.com:</strong> theo mô tả hiện tại, CI trên GitHub Actions chỉ chạy lint và typecheck, tức hai việc đó chưa soát thư viện. Dự án là Node.js có lockfile, một người vận hành. Bắt đầu vừa sức: một job OSV-Scanner <em>hoặc</em> <code>trivy fs</code> chạy hằng tuần, đọc kết quả trước khi deploy. Chạy đủ bốn máy là thừa. Thêm máy thứ hai khi có JAR hay binary ngoài lockfile, khi khách đòi bằng chứng, hoặc khi bạn bắt được một lỗi mà máy đầu bỏ sót.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Mỗi dự án một khác; đây là khung hay gặp để bạn nhận ra.</p>
<ul>
<li><strong>Một công cụ làm cổng, công cụ khác chỉ để đối chiếu.</strong> Hai cổng chặn cùng lúc thường sinh tranh cãi về con số.</li>
<li><strong>Quét ba thời điểm:</strong> trên PR (chặn lỗi mới), theo lịch trên nhánh chính (lỗi mới công bố), và trên bản đã phát hành.</li>
<li><strong>Tệp ngoại lệ có người duyệt.</strong> <strong>Security champion</strong> (người trong đội dev phụ trách bảo mật) duyệt PR đụng tới tệp này.</li>
<li><strong>Lưu báo cáo kèm bản phát hành</strong> làm bằng chứng cho khách, ghi rõ công cụ, phiên bản, ngày cập nhật sổ.</li>
<li><strong>Intern tuần đầu</strong> hay được giao "hai máy ra số khác, giải thích giúp". Làm theo thứ tự: cùng commit chưa, mỗi máy đọc tệp nào, có tính dev không, ngưỡng mức độ nào, gộp mã bí danh, rồi mới nói về sổ dữ liệu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Vì sao SCA cần lockfile?"</strong> Mẫu: "Tư vấn gắn với khoảng phiên bản, nên máy cần phiên bản chính xác của cả gói trực tiếp lẫn bắc cầu. package.json chỉ cho khoảng." Đào sâu: <em>Maven không có lockfile thì sao?</em> Máy phải giải cây (hỏi kho gói hoặc chạy công cụ build), kết quả phụ thuộc mạng và cấu hình. Lỗi hay gặp: nói lockfile "để cài nhanh hơn".</p>
<p><strong>Intern/fresher — "NVD, GHSA, OSV khác gì?"</strong> Mẫu: "NVD bổ sung CPE và điểm cho CVE; GHSA và OSV ghi thẳng tên gói và khoảng phiên bản; OSV gom nhiều sổ." Đào sâu: <em>vì sao khớp CPE hay nhầm?</em> Vì phải đoán thư viện ứng với "sản phẩm" nào. Lỗi hay gặp: coi CVE và NVD là một.</p>
<p><strong>1–2 năm — "Hai máy quét ra kết quả khác nhau, bạn làm gì?"</strong> Mẫu: liệt kê đầu vào, sổ, phạm vi dev/test, ngưỡng, bí danh; so từng mã trên cùng commit. Đào sâu: <em>vì sao không lấy hợp của cả hai cho chắc?</em> Phủ tăng nhưng nhiễu cũng cộng vào, và đội phải có sức phân loại. Lỗi hay gặp: "chọn máy ra ít lỗi hơn".</p>
<p><strong>3+ năm — "Thiết kế SCA cho nhiều kho Node và Java, khách không cho gửi mã ra ngoài."</strong> Mẫu: bắt buộc lockfile (Gradle bật locking, Maven giải cây qua kho nội bộ); công cụ chạy trong mạng với sổ được đồng bộ định kỳ; kiểm độ phủ Maven, vì chế độ offline hoàn toàn có thể không giải được phụ thuộc bắc cầu; cổng đỏ khi quét hỏng hoặc sổ quá cũ; ngoại lệ có hạn; lưu bằng chứng. Đào sâu: <em>vì sao theo dõi tuổi của sổ?</em> Vì quét bằng sổ cũ vẫn xanh. Lỗi hay gặp: quên máy quét cũng cần được cập nhật và ghim.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>data.mjs</code>, <code>match.mjs</code>, <code>scan.mjs</code>, <code>gate.sh</code> và các tệp <code>01</code>–<code>05</code> vào <code>osv42/</code>, rồi chạy lần lượt <code>node osv42/01-sources.mjs</code> tới <code>node osv42/05-gate.mjs</code>.</li>
<li>Trong <code>osv42/data.mjs</code>, đổi phiên bản của <code>node_modules/lab-upload</code> từ <code>3.2.1</code> thành <code>3.2.0</code>. Đoán trước kết quả rồi chạy <code>02-lockfile.mjs</code>.</li>
<li>Xoá phần <code>withdrawn</code> của <code>DEMO-GHSA-0106</code> rồi chạy lại. Giải thích vì sao máy quét phải bỏ qua tư vấn đã bị rút.</li>
<li>Thêm <code>&lt;version&gt;3.0.0&lt;/version&gt;</code> cho <code>web-starter</code> trong biến <code>pom</code>, chạy <code>03-java.mjs</code>. Viết một câu: còn thiếu gì và vì sao.</li>
<li>Trên một dự án Node của bạn, chạy một trong hai: <code>osv-scanner scan source -r .</code> hoặc <code>trivy fs --scanners vuln .</code>. So với <code>npm audit</code> và ghi một điểm khác.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 có thêm dòng <code>FOUND   lab-upload@3.2.0 DEMO-GHSA-0102</code>; bước 3 có thêm <code>FOUND   lab-cache@4.0.0 DEMO-GHSA-0106</code>; bước 4 khối maven báo <code>web-starter</code> nhưng vẫn không có <code>json-codec</code>; bước 5 bạn nêu được khác biệt đến từ đầu vào, sổ hay mặc định (hoặc ghi rõ là chưa biết).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Advisory (tư vấn lỗ hổng)</span><span class="v">Dòng sổ ghi gói nào, phiên bản nào có lỗi gì.</span></div>
<div class="kv"><span class="k">CPE (tên chuẩn của sản phẩm)</span><span class="v">Cách NVD chỉ ra thứ bị ảnh hưởng.</span></div>
<div class="kv"><span class="k">Ecosystem (hệ sinh thái gói)</span><span class="v">npm, Maven, PyPI…</span></div>
<div class="kv"><span class="k">Alias (bí danh)</span><span class="v">Mã khác của cùng một lỗ hổng.</span></div>
<div class="kv"><span class="k">Lockfile (tệp khoá phiên bản)</span><span class="v">Phiên bản chính xác của cả cây phụ thuộc.</span></div>
<div class="kv"><span class="k">False positive (dương tính giả)</span><span class="v">Máy kêu mà không có lỗi áp dụng.</span></div>
<div class="kv"><span class="k">False negative (âm tính giả)</span><span class="v">Có lỗi mà máy im.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Con số lệnh trả về để CI quyết xanh hay đỏ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một lần quét là kiểm kê, sổ tư vấn và cách khớp; sai một mảnh là sai báo cáo.</li>
<li>NVD khớp theo CPE; GHSA và OSV khớp theo tên gói và khoảng phiên bản.</li>
<li>Không có phiên bản chính xác thì không có câu trả lời; npm phải commit lockfile, Gradle phải bật khoá, Maven phải giải cây.</li>
<li>Lockfile không thấy JAR chép tay; soi tệp thì thấy nhưng dễ đoán nhầm.</li>
<li>Cổng phải phân biệt sạch, có lỗi và quét hỏng; đừng thêm <code>|| true</code>.</li>
<li>Máy quét cũng là phụ thuộc: ghim phiên bản, cho ít quyền, biết nó gửi gì đi.</li>
</ul>
<a class="link-card" href="https://ossf.github.io/osv-schema/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OSV schema</span><span class="lc-sub">Khuôn bản tư vấn: affected, ranges, aliases, withdrawn.</span></span>
</a>
<a class="link-card" href="https://google.github.io/osv-scanner/supported-languages-and-lockfiles/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OSV-Scanner — supported lockfiles</span><span class="lc-sub">Tệp nào đọc được và cách giải cây Maven.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/coverage/language/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Trivy — language coverage</span><span class="lc-sub">Mục tiêu image, rootfs, filesystem, repository quét tệp nào.</span></span>
</a>
<a class="link-card" href="https://docs.snyk.io/developer-tools/snyk-cli/commands/test" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Snyk CLI — test</span><span class="lc-sub">Cờ lệnh và mã thoát.</span></span>
</a>
<a class="link-card" href="https://dependency-check.github.io/DependencyCheck/general/internals.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Dependency-Check — how it works</span><span class="lc-sub">Bằng chứng, CPE và vì sao có báo nhầm.</span></span>
</a>
<a class="link-card" href="https://www.nist.gov/news-events/news/2026/04/nist-updates-nvd-operations-address-record-cve-growth" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">NIST — NVD operations update (2026)</span><span class="lc-sub">CVE nào được ưu tiên bổ sung từ 15/04/2026.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/security-advisories/working-with-global-security-advisories-from-the-github-advisory-database/about-the-github-advisory-database" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory Database</span><span class="lc-sub">Tư vấn đã duyệt, chưa duyệt và mã độc.</span></span>
</a>
<a class="link-card" href="https://docs.gradle.org/current/userguide/dependency_locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Gradle — dependency locking</span><span class="lc-sub">Bật khoá và sinh gradle.lockfile.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23 (Trivy, 2026)</span><span class="lc-sub">Khi chính máy quét bị xâm nhập: phạm vi và cách xử lý.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Prioritising: CVSS, EPSS, CISA KEV and reachability|||4.3 — Xếp ưu tiên: CVSS, EPSS, CISA KEV và khả năng chạy tới",
      slug: "dso-4-3-uu-tien",
      type: "LESSON",
      isFreePreview: true,
      description: "Xếp hàng đợi vá lỗ hổng thư viện bằng CVSS, EPSS, KEV và khả năng chạy tới; tự tính điểm, tự đo đường gọi và viết chính sách có hạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Prioritising dependency vulnerabilities</span>
<h2>The highest score is not necessarily the first job: also ask "is it being exploited" and "does my code get there"</h2>
<p class="lead">A scanner returns a long list, and your team can fix only a few items a week. This lesson teaches four signals for ordering the work: CVSS (how bad), EPSS (how likely to be exploited), KEV (already exploited for real) and reachability (whether the flawed code runs in your app). You will write a queueing policy and be able to explain every line of it.</p>

<h3>The story: 40 findings, and the client wants an answer by Friday</h3>
<p>First week of your internship on an outsourcing project. Your lead sends you a dependency scan report and asks: "The client wants to know what gets fixed this week. Make a proposal." You sort by score and take the top ten. The lead asks: "Row 1 is inside a test tool. Row 14 is being exploited in the wild. Which do you pick?"</p>
<p>An everyday picture: several locks in your house are faulty. One is badly broken, but it is a cupboard in an inner room. Another is only slightly faulty, but it is the door onto the alley, and burglars in the neighbourhood are trying exactly that lock type. A good locksmith does not only look at how broken each one is.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Legacy code 6.2 — Checking libraries</a>: CVE (the public identifier of a vulnerability), CVSS as a 0–10 score that describes the vulnerability and not your app, and checking by hand whether the condition for exploitation appears in your code. This lesson goes further: EPSS, KEV, measuring reachability with a program, and combining everything into a policy.</p></div>
<p>The input list comes from <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">lesson 4.2 (dependency scanners)</a>. Gates and time-limited deferrals were built in <a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">lesson 4.1</a>.</p>

<h3>Four questions, four sources</h3>
<table><thead><tr><th>Signal</th><th>Question it answers</th><th>Who provides it</th><th>What it does NOT know</th></tr></thead><tbody>
<tr><td><strong>CVSS</strong> (severity scoring system)</td><td>If exploited, how bad and how easy?</td><td>FIRST owns the standard; whoever publishes the flaw scores it</td><td>Whether anyone is exploiting it; how your app uses it</td></tr>
<tr><td><strong>EPSS</strong> (exploit prediction scoring system)</td><td>How likely is exploitation in the wild in the next 30 days?</td><td>FIRST, updated daily</td><td>Damage; your environment</td></tr>
<tr><td><strong>KEV</strong> (Known Exploited Vulnerabilities catalog)</td><td>Is there evidence it has been exploited?</td><td>CISA (the US cybersecurity and infrastructure agency)</td><td>Flaws not yet listed; your app</td></tr>
<tr><td><strong>Reachability</strong></td><td>Can the flawed code run from your app?</td><td>Analysis of your own code</td><td>What attackers are doing out there</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Being exploited?</span><span class="lz-d">KEV. Evidence that it already happened; in production it goes to the top.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Does our code get there?</span><span class="lz-d">Reachability and scope: production, or only a development tool.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Likely soon?</span><span class="lz-d">EPSS. A forecast, not a promise.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">How bad if hit?</span><span class="lz-d">CVSS, plus the data your system holds.</span></div>
</div>

<h3>CVSS: it measures severity, not your risk</h3>
<p>The <strong>vector</strong> (a string recording each answer) matters more than the number. Here is the published CVSS 3.1 vector for Log4Shell (CVE-2021-44228, remote code execution in the Java logging library Log4j 2, disclosed December 2021): <code>AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">AV (attack vector)</span><span class="v">N over the network · A adjacent network · L must be on the machine · P must touch the machine.</span></div>
<div class="kv"><span class="k">AC (attack complexity)</span><span class="v">L low · H high, hard conditions needed.</span></div>
<div class="kv"><span class="k">PR (privileges required)</span><span class="v">N no account · L ordinary account · H administrator.</span></div>
<div class="kv"><span class="k">UI (user interaction)</span><span class="v">N nobody has to click · R a victim must do something.</span></div>
<div class="kv"><span class="k">S (scope)</span><span class="v">C the impact spreads to another component · U it stays inside the vulnerable one.</span></div>
<div class="kv"><span class="k">C / I / A (confidentiality, integrity, availability)</span><span class="v">H high · L low · N none.</span></div>
</div>
<p>Word scale: 0.0 None · 0.1–3.9 Low · 4.0–6.9 Medium · 7.0–8.9 High · 9.0–10.0 Critical.</p>
<p><strong>CVSS 4.0</strong> has four metric groups: Base (intrinsic traits of the flaw), Threat (the threat situation), Environmental (your environment) and Supplemental (extra information). A score must say which groups produced it: <code>CVSS-B</code>, <code>CVSS-BT</code>, <code>CVSS-BE</code>, <code>CVSS-BTE</code>. The Threat group holds <strong>Exploit Maturity</strong>: A attacked, P proof-of-concept exists, U unreported, X not defined (treated as the worst case). The specification advises consumers to enrich Base with Threat and Environmental values. The number in a scan report is usually Base only, and check whether it is 3.1 or 4.0 before comparing two scores.</p>
<p><strong>The same CVE can carry different scores</strong> in NVD (the US National Vulnerability Database), from the publisher (the CNA, an organisation allowed to assign CVE identifiers, often the vendor itself) and in the GitHub Advisory Database. So two scanners may report two severity levels for one flaw without either being broken: they read different sources. Record the source and the CVSS version next to each score, and have the policy decide <em>in advance</em> which source wins, for example "the vendor's score if there is one, otherwise NVD".</p>

<h3>Run 1: compute CVSS 3.1 yourself</h3>
<p>You need Node 22 or newer and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Make an empty folder containing a folder <code>pri43</code>, save this lesson's files into <code>pri43/</code> and always run commands from the parent. No packages to install, no external network. Output was measured on the authoring machine (macOS arm64, Node 26.8.1). Some outputs start with a Vietnamese line: <code>MÔ PHỎNG</code> means SIMULATION: invented data, or an imitation of a real tool.</p>
<p><code>pri43/cvss.mjs</code> is the Base formula of the 3.1 specification rewritten in JavaScript:</p>
<pre><code class="language-javascript">// CVSS v3.1 Base score, following the formula in the FIRST specification.
const W = {
  AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
  AC: { L: 0.77, H: 0.44 },
  UI: { N: 0.85, R: 0.62 },
  CIA: { H: 0.56, L: 0.22, N: 0 },
};
const PR = { U: { N: 0.85, L: 0.62, H: 0.27 }, C: { N: 0.85, L: 0.68, H: 0.5 } };

// The spec's "Roundup" (Appendix A): round UP to one decimal, avoiding float error
function roundup(x) {
  const i = Math.round(x * 100000);
  return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
}

export function score(vector) {
  const m = Object.fromEntries(vector.split('/').map((p) =&gt; p.split(':')));
  const changed = m.S === 'C';
  const iss = 1 - (1 - W.CIA[m.C]) * (1 - W.CIA[m.I]) * (1 - W.CIA[m.A]);
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss;
  const exploit = 8.22 * W.AV[m.AV] * W.AC[m.AC] * PR[m.S][m.PR] * W.UI[m.UI];
  if (impact &lt;= 0) return 0;
  return roundup(Math.min((changed ? 1.08 : 1) * (impact + exploit), 10));
}

export const rating = (s) =&gt; (s === 0 ? 'None' : s &lt; 4 ? 'Low' : s &lt; 7 ? 'Medium' : s &lt; 9 ? 'High' : 'Critical');</code></pre>
<p><code>pri43/01-cvss.mjs</code> changes one letter at a time:</p>
<pre><code class="language-javascript">// Change one letter of the vector at a time and watch the score.
import { score, rating } from './cvss.mjs';
const log4shell = 'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H';
const cases = [
  ['Log4Shell (published vector)', log4shell],
  ['same, but Scope Unchanged', log4shell.replace('S:C', 'S:U')],
  ['same, but local access only', log4shell.replace('AV:N', 'AV:L')],
  ['same, but needs admin account', log4shell.replace('PR:N', 'PR:H')],
  ['only crashes the service', 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H'],
  ['small information leak', 'AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N'],
];
for (const [title, v] of cases) {
  const s = score(v);
  console.log(&#96;&#36;{s.toFixed(1).padStart(4)} &#36;{rating(s).padEnd(8)} &#36;{title.padEnd(31)} &#36;{v}&#96;);
}</code></pre>
<pre><code class="language-bash">node pri43/01-cvss.mjs</code></pre>
<div class="out">10.0 Critical Log4Shell (published vector)    AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H
 9.8 Critical same, but Scope Unchanged       AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H
 9.3 Critical same, but local access only     AV:L/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H
 9.1 Critical same, but needs admin account   AV:N/AC:L/PR:H/UI:N/S:C/C:H/I:H/A:H
 7.5 High     only crashes the service        AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H
 5.3 Medium   small information leak          AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N</div>
<p>The first line gives exactly 10.0, matching the published Log4Shell score. Now look closer: require the attacker to already be on the machine and it is still 9.3. Require administrator rights and it is still 9.1. So the label "Critical" covers very different situations. You have to read the vector.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "CVSS 9.8 means my system is in 9.8 danger".</strong> The Base score is given to the vulnerability in general, before anyone knows who you are. It does not know whether the flawed function is called, whether the port faces the internet, or whether the data behind it is worth anything. The reverse is wrong too: 5.3 does not mean you can leave it. Open the vector, then ask the other three signals.</p></div>

<h3>EPSS: a probability forecast, a new number every day</h3>
<p>According to FIRST, EPSS estimates <strong>the probability that a published CVE will be exploited in the wild in the next 30 days</strong>. The score runs from 0 to 1 and is recomputed daily. Think of "70% chance of rain": it helps you decide to take a raincoat, it does not guarantee rain, and it does not say how heavy.</p>
<p>It comes with a <strong>percentile</strong> (how much of all scored vulnerabilities this one ranks above). The two numbers are very different. The EPSS FAQ gives an example: a probability of 0.10 sat around the 95th percentile when the FAQ was written.</p>
<p>Real numbers to calibrate your intuition, read from the FIRST API, data dated 2026-12-08:</p>
<pre><code class="language-json">{"status":"OK","status-code":200,"version":"1.0","access":"public","total":2,"offset":0,"limit":100,
 "data":[
  {"cve":"CVE-2024-3094","epss":"0.909000000","percentile":"0.998060000","date":"2026-12-08"},
  {"cve":"CVE-2021-44228","epss":"0.999990000","percentile":"1.000000000","date":"2026-12-08"}
 ]}</code></pre>
<p>CVE-2021-44228 is Log4Shell. CVE-2024-3094 is the backdoor in xz-utils (disclosed 29 March 2024). With planted malicious code like xz there is nothing to queue: if you find the backdoored version, remove it, whatever the score. To ask about your own identifiers:</p>
<pre><code class="language-bash">curl -s "https://api.first.org/data/v1/epss?cve=CVE-2021-44228,CVE-2024-3094"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the lesson makes no network calls from the authoring machine; the JSON above was read with a web reader) — on your machine you should see:</strong> JSON with a <code>data</code> array whose items hold <code>cve</code>, <code>epss</code>, <code>percentile</code>, <code>date</code>. The numbers will differ because the day differs. <strong>Done when</strong> you can say which number is a probability and which is a percentile. The <code>cve</code> parameter accepts several comma-separated identifiers, up to 2000 characters.</p></div>
<p>Three things FIRST states plainly, worth remembering for interviews:</p>
<ul>
<li>There is no universal threshold. 0.1 is often quoted but EPSS does not prescribe it. Choose according to how much your team can fix.</li>
<li>EPSS is not a complete risk score: it does not know your system, your compensating controls, or the damage.</li>
<li>Do not multiply EPSS by CVSS. CVSS is an ordinal ranking, not a measured quantity, so the product means nothing.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the percentile as a probability.</strong> "Percentile 0.97" does not mean a 97% chance of exploitation. It means this score is higher than about 97% of the others. The actual probability may be far smaller. In your policy, state whether you compare the <code>epss</code> field or the <code>percentile</code> field.</p></div>

<h3>KEV: no longer a forecast, it already happened</h3>
<p><strong>KEV</strong> (Known Exploited Vulnerabilities) is CISA's catalog of CVEs for which there is evidence of exploitation in the wild. Not "there may be burglars around here", but a notice saying "burglars got in through exactly this lock type".</p>
<p>CISA publishes a mirror of the data on GitHub (<code>cisagov/kev-data</code>). The copy read while writing showed <code>catalogVersion</code> 2026.12.07 and 1815 entries. The fields you will use: <code>cveID</code>, <code>vendorProject</code>, <code>product</code>, <code>dateAdded</code>, <code>dueDate</code>, <code>requiredAction</code>, <code>knownRansomwareCampaignUse</code> (whether it has been seen in ransomware campaigns).</p>
<p><code>dueDate</code> belongs to CISA's directive to US federal agencies (the data repository currently refers to directive BOD 26-04). Your company is not automatically bound by it unless the client contract says so. It is still a useful reference point.</p>
<p>FIRST's guidance on using EPSS says: when a vulnerability is on KEV, treat it as actively exploited and prioritise accordingly, <em>regardless of its EPSS score</em>.</p>
<div class="callout warn"><p><strong>Not being in KEV does not mean safe.</strong> The catalog only records what has been confirmed and added. A freshly disclosed flaw, or one in a library few people watch, may be missing. Use KEV to <em>pull items up</em>, never to <em>push them down</em>.</p></div>
<p>The real file is large, so filter it by your own identifiers with <code>jq</code> (a command-line JSON processor). <code>pri43/data.mjs</code> holds five LabFlow findings, a sample KEV catalog and a tiny app used later. <strong>Every package, <code>DEMO-…</code> identifier, EPSS score and KEV entry in the file is invented.</strong></p>
<pre><code class="language-javascript">// LabFlow sample data. EVERY package, DEMO-* id, EPSS score and KEV entry is invented.
import fs from 'node:fs';
import path from 'node:path';
export const DIR = 'tmp/pri43';

export const FINDINGS = [
  { id: 'DEMO-2026-0001', pkg: 'lab-upload', fn: 'saveFile', scope: 'prod', fix: '3.2.1',
    vector: 'AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:H/A:N', epss: 0.41 },
  { id: 'DEMO-2026-0002', pkg: 'lab-xml', fn: 'parseEntities', scope: 'prod', fix: '1.4.0',
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', epss: 0.02 },
  { id: 'DEMO-2026-0003', pkg: 'lab-merge', fn: 'deepMerge', scope: 'prod', fix: '2.0.3',
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:H/A:N', epss: 0.12 },
  { id: 'DEMO-2026-0004', pkg: 'lab-testkit', fn: 'startMockServer', scope: 'dev', fix: null,
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', epss: 0.01 },
  { id: 'DEMO-2026-0005', pkg: 'lab-date', fn: 'parseLoose', scope: 'prod', fix: '5.1.0',
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L', epss: 0.67 },
];

// Same field names as the KEV catalog JSON file (only a few kept)
export const KEV = {
  title: 'SAMPLE catalog for the lesson (not CISA data)',
  dateReleased: '2026-12-09T00:00:00Z',
  vulnerabilities: [
    { cveID: 'DEMO-2026-0001', product: 'lab-upload', dateAdded: '2026-12-07',
      dueDate: '2026-12-10', knownRansomwareCampaignUse: 'Unknown' },
    { cveID: 'DEMO-2026-0900', product: 'lab-router', dateAdded: '2026-11-02',
      dueDate: '2026-11-16', knownRansomwareCampaignUse: 'Known' },
  ],
};

// A tiny LabFlow app and its "libraries" (harmless stubs, only for tracing calls)
const FILES = {
  'package.json': '{ "name": "labflow-mini", "type": "module" }&#92;n',
  'server.mjs': &#96;import http from 'node:http';
import { report } from './routes/report.mjs';
import { upload } from './routes/upload.mjs';
import { settings } from './routes/settings.mjs';

const routes = { '/report': report, '/upload': upload, '/settings': settings };
const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/__stop') { res.end('bye'); server.close(); server.closeAllConnections(); return; }
  const handler = routes[url.pathname];
  res.end(handler ? handler(url.searchParams) : 'not found');
});
server.listen(20350, '127.0.0.1', () =&gt; console.log('listening'));
setTimeout(() =&gt; { server.close(); server.closeAllConnections(); }, 10000).unref();
&#96;,
  'routes/report.mjs': &#96;import { render } from 'lab-pdf';
import { parseLoose } from 'lab-date';
export function report(q) { return render(parseLoose(q.get('day') ?? '2026-12-09')); }
&#96;,
  'routes/upload.mjs': &#96;import { saveFile } from 'lab-upload';
export function upload(q) { return saveFile(q.get('name') ?? 'a.txt'); }
&#96;,
  'routes/settings.mjs': &#96;import * as merge from 'lab-merge';
export function settings(q) {
  const strategy = q.get('strategy') ?? 'shallow';
  return JSON.stringify(merge[strategy]({ theme: 'light' }, { lang: 'vi' }));
}
&#96;,
};
const LIBS = {
  'lab-pdf': &#96;import { escapeText, parseEntities } from 'lab-xml';
export function render(text) { return '&lt;pdf&gt;' + escapeText(text) + '&lt;/pdf&gt;'; }
export function importTemplate(xml) { return parseEntities(xml); }
&#96;,
  'lab-xml': &#96;export function escapeText(s) { return String(s).replaceAll('&lt;', ' '); }
export function parseEntities(xml) { return xml; }
&#96;,
  'lab-date': &#96;export function parseLoose(s) { return String(s).trim(); }
&#96;,
  'lab-upload': &#96;export function saveFile(name) { return 'saved ' + name; }
&#96;,
  'lab-merge': &#96;export function shallow(a, b) { return { ...a, ...b }; }
export function deepMerge(a, b) { return { ...a, ...b }; }
&#96;,
  'lab-testkit': &#96;export function startMockServer() { return 'mock'; }
&#96;,
};

export function writeApp() {
  const app = &#96;&#36;{DIR}/app&#96;;
  fs.rmSync(app, { recursive: true, force: true });
  const put = (f, text) =&gt; { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  for (const [f, text] of Object.entries(FILES)) put(&#96;&#36;{app}/&#36;{f}&#96;, text);
  for (const [name, code] of Object.entries(LIBS)) {
    put(&#96;&#36;{app}/node_modules/&#36;{name}/package.json&#96;, &#96;{ "name": "&#36;{name}", "type": "module", "exports": "./index.js" }&#92;n&#96;);
    put(&#96;&#36;{app}/node_modules/&#36;{name}/index.js&#96;, code);
  }
  return app;
}</code></pre>
<p><code>pri43/06-jq.mjs</code> writes two temporary files and calls <code>jq</code> (which must be installed):</p>
<pre><code class="language-javascript">// Use jq to filter a SAMPLE KEV file (same field names as the real one) by your ids.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { FINDINGS, KEV, DIR } from './data.mjs';
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(&#96;&#36;{DIR}/kev-sample.json&#96;, JSON.stringify(KEV, null, 2));
fs.writeFileSync(&#96;&#36;{DIR}/my-ids.json&#96;, JSON.stringify(FINDINGS.map((f) =&gt; f.id)));
const filter = '.vulnerabilities[] | select(.cveID | IN($ids[0][])) | [.cveID, .product, .dateAdded, .dueDate] | @tsv';
console.log(&#96;$ jq -r --slurpfile ids my-ids.json '&#36;{filter}' kev-sample.json&#96;);
process.stdout.write(execFileSync('jq', ['-r', '--slurpfile', 'ids', 'my-ids.json', filter, 'kev-sample.json'], { cwd: DIR, encoding: 'utf8' }));</code></pre>
<div class="out">$ jq -r --slurpfile ids my-ids.json '.vulnerabilities[] | select(.cveID | IN($ids[0][])) | [.cveID, .product, .dateAdded, .dueDate] | @tsv' kev-sample.json
DEMO-2026-0001	lab-upload	2026-12-07	2026-12-10</div>
<p>Of LabFlow's five identifiers, only one is in the sample catalog. For real data, download <code>known_exploited_vulnerabilities.json</code> from that repository (the command is in the workflow near the end) and use it instead of <code>kev-sample.json</code>.</p>

<h3>Run 2: three ways to sort, three orders</h3>
<p><code>pri43/02-rank.mjs</code>:</p>
<pre><code class="language-javascript">// The same five findings, three sort keys, three different orders.
import { FINDINGS, KEV } from './data.mjs';
import { score } from './cvss.mjs';
console.log('MÔ PHỎNG — dữ liệu DEMO-* bịa, không phải điểm EPSS/danh mục KEV thật');
const inKev = new Set(KEV.vulnerabilities.map((v) =&gt; v.cveID));
const rows = FINDINGS.map((f) =&gt; ({ ...f, cvss: score(f.vector), kev: inKev.has(f.id) }));
const show = (title, cmp) =&gt; {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  [...rows].sort(cmp).forEach((r, i) =&gt; console.log(
    &#96;&#36;{i + 1}. &#36;{r.id} &#36;{r.pkg.padEnd(11)} cvss=&#36;{r.cvss.toFixed(1)} epss=&#36;{r.epss.toFixed(2)} kev=&#36;{r.kev ? 'yes' : 'no'}&#96;));
};
show('by CVSS', (a, b) =&gt; b.cvss - a.cvss || a.id.localeCompare(b.id));
show('by EPSS', (a, b) =&gt; b.epss - a.epss);
show('KEV first, then EPSS', (a, b) =&gt; b.kev - a.kev || b.epss - a.epss);

// Many small probabilities add up. ASSUMES independence (not quite true in real life)
console.log('&#92;n== at least one exploited within 30 days (assumes independence)');
for (const [n, p] of [[1, 0.02], [20, 0.02], [100, 0.02]]) {
  console.log(&#96;&#36;{String(n).padStart(3)} findings x epss &#36;{p} -&gt; &#36;{(1 - (1 - p) ** n).toFixed(3)}&#96;);
}</code></pre>
<pre><code class="language-bash">node pri43/02-rank.mjs</code></pre>
<div class="out">MÔ PHỎNG — dữ liệu DEMO-* bịa, không phải điểm EPSS/danh mục KEV thật

== by CVSS
1. DEMO-2026-0002 lab-xml     cvss=9.8 epss=0.02 kev=no
2. DEMO-2026-0004 lab-testkit cvss=9.8 epss=0.01 kev=no
3. DEMO-2026-0003 lab-merge   cvss=7.5 epss=0.12 kev=no
4. DEMO-2026-0001 lab-upload  cvss=7.1 epss=0.41 kev=yes
5. DEMO-2026-0005 lab-date    cvss=5.3 epss=0.67 kev=no

== by EPSS
1. DEMO-2026-0005 lab-date    cvss=5.3 epss=0.67 kev=no
2. DEMO-2026-0001 lab-upload  cvss=7.1 epss=0.41 kev=yes
3. DEMO-2026-0003 lab-merge   cvss=7.5 epss=0.12 kev=no
4. DEMO-2026-0002 lab-xml     cvss=9.8 epss=0.02 kev=no
5. DEMO-2026-0004 lab-testkit cvss=9.8 epss=0.01 kev=no

== KEV first, then EPSS
1. DEMO-2026-0001 lab-upload  cvss=7.1 epss=0.41 kev=yes
2. DEMO-2026-0005 lab-date    cvss=5.3 epss=0.67 kev=no
3. DEMO-2026-0003 lab-merge   cvss=7.5 epss=0.12 kev=no
4. DEMO-2026-0002 lab-xml     cvss=9.8 epss=0.02 kev=no
5. DEMO-2026-0004 lab-testkit cvss=9.8 epss=0.01 kev=no

== at least one exploited within 30 days (assumes independence)
  1 findings x epss 0.02 -&gt; 0.020
 20 findings x epss 0.02 -&gt; 0.332
100 findings x epss 0.02 -&gt; 0.867</div>
<p>Sorted by CVSS, the only flaw being exploited (<code>0001</code>) is fourth. If the team can fix three items this week, it is left behind. Sorted by EPSS, a "Medium" (<code>0005</code>) jumps to the top. With KEV first, <code>0001</code> leads.</p>
<p>The last three lines are arithmetic you can check yourself, <em>assuming the flaws are independent</em>: one flaw at 0.02 is small, but 20 of them give about 0.33 that at least one is exploited within 30 days. "Each one is small" does not mean the pile is small. That is why even the low queue needs deadlines.</p>

<h3>Reachability: is the flawed function ever called?</h3>
<p>A vulnerable package sitting in <code>node_modules</code> does not necessarily run. There are levels, each more worrying than the one before:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Installed</span><span class="lz-v">It is in the lockfile. A lockfile scanner stops here.</span></div>
<div class="lz-layer"><span class="lz-k">2. Imported</span><span class="lz-v">The app loads the module, directly or through another library.</span></div>
<div class="lz-layer"><span class="lz-k">3. Flawed function called</span><span class="lz-v">There is a call path from an entry point of the app to that exact function.</span></div>
<div class="lz-layer"><span class="lz-k">4. Attacker data gets there</span><span class="lz-v">The function's arguments come from a request, an uploaded file, a queue.</span></div>
</div>
<p><strong>On a real Node project</strong>, answer two questions before any analysis tool: does the package belong to production or only to development, and who pulls it in? The policy later in this lesson depends on exactly that (the <code>scope</code> field). Replace <code>PACKAGE</code> and <code>FUNCTION</code> with real names, and run in the project folder after installing:</p>
<pre><code class="language-bash"># 1. who pulls it in?
npm explain PACKAGE

# 2. is it still there once devDependencies are left out?
npm ls PACKAGE --omit=dev
npm audit --omit=dev

# 3. where does our own code use it?
git grep -n "PACKAGE"
git grep -n "FUNCTION"</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">npm explain</span><span class="lz-t">Who pulls it in</span><span class="lz-d">A chain ending at "the root project". First try <code>npm update PACKAGE</code>, then run <code>npm explain PACKAGE</code> again to see whether you are now on the patched version. Only if the parent's version range blocks the patch, upgrade the package you declared at the end of that chain (or use <code>overrides</code> in package.json temporarily, and retest). A <code>dev</code> mark means it comes only through devDependencies.</span></div>
<div class="lz-step"><span class="lz-k">npm ls --omit=dev</span><span class="lz-t">Production or not</span><span class="lz-d">A tree that shows the package: production. <code>(empty)</code>: not in the production tree (the command then exits with code 1).</span></div>
<div class="lz-step"><span class="lz-k">git grep</span><span class="lz-t">Used where</span><span class="lz-d">Find the <code>import</code> / <code>require</code> lines, then the name of the flawed function.</span></div>
</div>
<p>Example from a throwaway project on the authoring machine: <code>npm explain</code> showed <code>lab-xml</code> coming from <code>lab-pdf</code>, which the root project declares. For <code>lab-mock</code>, pulled in by a test tool, it printed <code>dev</code>, and <code>npm ls lab-mock --omit=dev</code> printed <code>(empty)</code>. <code>npm audit --omit=dev</code> needs the registry and was not run here; per the npm documentation, omitted dependency types are left out of the report. Finding nothing with <code>git grep</code> in your own code is not proof: another library may be the caller.</p>
<div class="callout warn"><p><strong>"dev" does not always mean "never reaches users".</strong> In a frontend, the bundler (the tool that packs source code into the files the browser downloads) includes whatever your code imports, even if <code>package.json</code> lists that package under <code>devDependencies</code>. For such projects, check what the built bundle really contains before giving a package the scope <code>dev</code>.</p></div>
<p>The tiny LabFlow sample app has three routes. Its call paths:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">/report → report → lab-pdf.render</div><div class="lz-nsub">lab-pdf loads lab-xml. render only calls escapeText. The flawed parseEntities is called only by importTemplate, which the app never calls.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">/report → report → lab-date.parseLoose</div><div class="lz-nsub">Calls the flawed function directly with the day parameter from the URL.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">/upload → upload → lab-upload.saveFile</div><div class="lz-nsub">Calls the flawed function directly.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">/settings → settings → merge[strategy]</div><div class="lz-nsub">The function name comes from the URL. Reading the code cannot tell which function will run.</div></div></div>
</div>

<h3>Run 3: trace call paths by reading the code</h3>
<p><strong>Static analysis</strong> reads code without running it, like a teacher reading an exam paper. A <strong>call graph</strong> is the map of which function calls which. <code>pri43/reach.mjs</code> builds a very crude one: start at <code>server.mjs</code> and follow every mention of a function name.</p>
<pre><code class="language-javascript">// Very crude STATIC reachability: reads file text, never runs the app.
// Understands only the sample syntax: import { a } from, import * as ns from, function name(...) { }
import fs from 'node:fs';
import path from 'node:path';

function parse(app, file) {
  const src = fs.readFileSync(&#96;&#36;{app}/&#36;{file}&#96;, 'utf8');
  const imports = [];
  for (const [, names, ns, spec] of src.matchAll(/^import (?:&#92;{([^}]*)&#92;}|&#92;* as (&#92;w+)|&#92;w+) from '([^']+)';/gm)) {
    if (spec.startsWith('node:')) continue;
    const target = spec.startsWith('.') ? path.posix.join(path.posix.dirname(file), spec) : &#96;node_modules/&#36;{spec}/index.js&#96;;
    if (ns) imports.push({ local: ns, target, name: '*' });
    else for (const n of names.split(',')) imports.push({ local: n.trim(), target, name: n.trim() });
  }
  const functions = {};
  let top = src.replace(/^import .*$/gm, '');
  for (const m of src.matchAll(/(?:export )?function (&#92;w+)&#92;([^)]*&#92;) &#92;{/g)) {
    let depth = 1, i = m.index + m[0].length;
    for (; depth; i++) depth += src[i] === '{' ? 1 : src[i] === '}' ? -1 : 0;
    functions[m[1]] = src.slice(m.index + m[0].length, i - 1);
    top = top.replace(src.slice(m.index, i), '');
  }
  return { imports, functions, top };
}

export function analyse(app, entry = 'server.mjs') {
  const cache = {};
  const mod = (f) =&gt; (cache[f] ??= parse(app, f));
  const start = &#96;&#36;{entry}#&lt;top&gt;&#96;;
  const from = new Map([[start, null]]);       // node -&gt; the node that calls it
  const dynamic = new Map();                   // file accessed as ns[variable] -&gt; where
  const loaded = new Set([entry]);
  const queue = [start];
  while (queue.length) {
    const node = queue.shift();
    const [file, fn] = node.split('#');
    const m = mod(file);
    const body = fn === '&lt;top&gt;' ? m.top : m.functions[fn];
    const visit = (n) =&gt; { if (!from.has(n)) { from.set(n, node); queue.push(n); } };
    if (fn === '&lt;top&gt;') for (const i of m.imports) { loaded.add(i.target); visit(&#96;&#36;{i.target}#&lt;top&gt;&#96;); }
    for (const name of Object.keys(m.functions)) if (new RegExp(&#96;&#92;&#92;b&#36;{name}&#92;&#92;b&#96;).test(body)) visit(&#96;&#36;{file}#&#36;{name}&#96;);
    for (const i of m.imports) {
      if (i.name !== '*') {
        if (new RegExp(&#96;&#92;&#92;b&#36;{i.local}&#92;&#92;b&#96;).test(body)) visit(&#96;&#36;{i.target}#&#36;{i.name}&#96;);
        continue;
      }
      for (const [, name] of body.matchAll(new RegExp(&#96;&#92;&#92;b&#36;{i.local}&#92;&#92;.(&#92;&#92;w+)&#96;, 'g'))) visit(&#96;&#36;{i.target}#&#36;{name}&#96;);
      if (new RegExp(&#96;&#92;&#92;b&#36;{i.local}&#92;&#92;[&#96;).test(body)) dynamic.set(i.target, node);
    }
  }
  const short = (n) =&gt; n.replace(/node_modules&#92;/([^/]+)&#92;/index&#92;.js/, '$1');
  return function verdict(pkg, fn) {
    const file = &#96;node_modules/&#36;{pkg}/index.js&#96;;
    const target = &#96;&#36;{file}#&#36;{fn}&#96;;
    if (!loaded.has(file)) return { status: 'NOT IMPORTED', why: &#96;no import chain from &#36;{entry}&#96; };
    if (from.has(target)) {
      const chain = [];
      for (let n = target; n; n = from.get(n)) if (!n.endsWith('#&lt;top&gt;')) chain.unshift(short(n));
      return { status: 'REACHABLE', why: chain.join(' -&gt; ') };
    }
    if (dynamic.has(file)) return { status: 'UNKNOWN', why: &#96;dynamic access in &#36;{short(dynamic.get(file))}&#96; };
    return { status: 'NO PATH FOUND', why: 'loaded, but no reachable code refers to this function' };
  };
}</code></pre>
<p><code>pri43/03-static.mjs</code>:</p>
<pre><code class="language-javascript">// For each finding: is there a path from server.mjs to the flawed function?
import { FINDINGS, writeApp } from './data.mjs';
import { analyse } from './reach.mjs';
const verdict = analyse(writeApp());
console.log('MÔ PHỎNG (không phải Snyk/govulncheck/CodeQL thật) — lần đường gọi bằng cách đọc chữ');
for (const f of FINDINGS) {
  const v = verdict(f.pkg, f.fn);
  console.log(&#96;&#36;{f.id} &#36;{&#96;&#36;{f.pkg}.&#36;{f.fn}&#96;.padEnd(27)} &#36;{v.status.padEnd(13)} | &#36;{v.why}&#96;);
}</code></pre>
<pre><code class="language-bash">node pri43/03-static.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Snyk/govulncheck/CodeQL thật) — lần đường gọi bằng cách đọc chữ
DEMO-2026-0001 lab-upload.saveFile         REACHABLE     | routes/upload.mjs#upload -&gt; lab-upload#saveFile
DEMO-2026-0002 lab-xml.parseEntities       NO PATH FOUND | loaded, but no reachable code refers to this function
DEMO-2026-0003 lab-merge.deepMerge         UNKNOWN       | dynamic access in routes/settings.mjs#settings
DEMO-2026-0004 lab-testkit.startMockServer NOT IMPORTED  | no import chain from server.mjs
DEMO-2026-0005 lab-date.parseLoose         REACHABLE     | routes/report.mjs#report -&gt; lab-date#parseLoose</div>
<p>Four statuses, to be read carefully (the names are this lesson's):</p>
<table><thead><tr><th>Status</th><th>What it really means</th><th>Do not read it as</th></tr></thead><tbody>
<tr><td><code>REACHABLE</code></td><td>A call path to the flawed function was found</td><td>"Definitely exploitable" (it still depends on the input)</td></tr>
<tr><td><code>NO PATH FOUND</code></td><td>The tool <em>did not find</em> a path</td><td>"There is no path"</td></tr>
<tr><td><code>UNKNOWN</code></td><td>There is dynamic access; the tool cannot conclude</td><td>"Fine"</td></tr>
<tr><td><code>NOT IMPORTED</code></td><td>No import chain from this entry point</td><td>"Harmless package" (a build or test script may still load it)</td></tr>
</tbody></table>
<p>This simulation ignores a lot: <code>require</code>, dynamic <code>import()</code>, class methods, callbacks invoked by a framework, renamed imports. Real tools are far more thorough, but have limits of the same kind.</p>

<h3>Run 4: measure while the app is running</h3>
<p>The second approach is to run the app and see which functions are actually called. Node has this built in: point the <code>NODE_V8_COVERAGE</code> environment variable at a folder and, on exit, Node writes <strong>coverage</strong> data there (which code ran, how many times). <code>pri43/04-runtime.mjs</code> starts the app on <code>127.0.0.1:20350</code>, requests a few URLs, stops it and reads the counters. This is real Node behaviour, not a simulation; only the "libraries" are fake.</p>
<pre><code class="language-javascript">// RUNTIME check: enable V8 coverage (NODE_V8_COVERAGE), call the app, count calls.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { FINDINGS, DIR, writeApp } from './data.mjs';

async function run(label, urls) {
  const app = writeApp();
  const cov = path.resolve(&#96;&#36;{DIR}/cov&#96;);
  fs.rmSync(cov, { recursive: true, force: true });
  const child = spawn(process.execPath, ['server.mjs'], { cwd: app, env: { ...process.env, NODE_V8_COVERAGE: cov } });
  const done = once(child, 'exit');
  try {
    await once(child.stdout, 'data');                 // wait for the "listening" line
    for (const u of urls) await (await fetch(&#96;http://127.0.0.1:20350&#36;{u}&#96;)).text();
    await (await fetch('http://127.0.0.1:20350/__stop')).text();
    await done;                                       // Node writes coverage files on exit
  } finally {
    child.kill();
  }
  const scripts = fs.readdirSync(cov).flatMap((f) =&gt; JSON.parse(fs.readFileSync(&#96;&#36;{cov}/&#36;{f}&#96;, 'utf8')).result);
  console.log(&#96;&#92;n== &#36;{label}: &#36;{urls.join(' ')}&#96;);
  for (const f of FINDINGS) {
    const s = scripts.find((x) =&gt; x.url.endsWith(&#96;/node_modules/&#36;{f.pkg}/index.js&#96;));
    const count = s?.functions.find((x) =&gt; x.functionName === f.fn)?.ranges[0].count;
    const text = !s ? 'module never loaded' : &#96;called &#36;{count ?? 0} time(s)&#96;;
    console.log(&#96;&#36;{f.id} &#36;{&#96;&#36;{f.pkg}.&#36;{f.fn}&#96;.padEnd(27)} &#36;{text}&#96;);
  }
}

await run('round 1', ['/report', '/upload', '/settings']);
await run('round 2', ['/report', '/upload', '/settings?strategy=deepMerge']);</code></pre>
<pre><code class="language-bash">node pri43/04-runtime.mjs</code></pre>
<div class="out">== round 1: /report /upload /settings
DEMO-2026-0001 lab-upload.saveFile         called 1 time(s)
DEMO-2026-0002 lab-xml.parseEntities       called 0 time(s)
DEMO-2026-0003 lab-merge.deepMerge         called 0 time(s)
DEMO-2026-0004 lab-testkit.startMockServer module never loaded
DEMO-2026-0005 lab-date.parseLoose         called 1 time(s)

== round 2: /report /upload /settings?strategy=deepMerge
DEMO-2026-0001 lab-upload.saveFile         called 1 time(s)
DEMO-2026-0002 lab-xml.parseEntities       called 0 time(s)
DEMO-2026-0003 lab-merge.deepMerge         called 1 time(s)
DEMO-2026-0004 lab-testkit.startMockServer module never loaded
DEMO-2026-0005 lab-date.parseLoose         called 1 time(s)</div>
<p>Round 1 reports <code>deepMerge</code> called 0 times. Round 2 only adds <code>?strategy=deepMerge</code> and it is called. A zero at run time only says "the requests <em>I sent</em> did not touch it". Attackers send different requests from yours.</p>
<p>Look again at <code>merge[strategy]</code>: an outsider chooses the function name. The fix is not just a version bump. Restrict it with an <strong>allowlist</strong>, for example accept only <code>shallow</code> or <code>deepMerge</code> and reject everything else.</p>

<h3>How far real tools go</h3>
<table><thead><tr><th>Tool</th><th>Coverage per documentation read on 2026-12-09</th><th>Limits they state themselves</th></tr></thead><tbody>
<tr><td>govulncheck</td><td>Go; surfaces only vulnerabilities your functions actually call into</td><td>Calls made through <code>reflect</code> are invisible; function pointers and interfaces are handled conservatively, so it may over-report</td></tr>
<tr><td>OSV-Scanner call analysis</td><td>Go (on by default), Rust (experimental)</td><td>The Rust part must compile the code, so build scripts run and may execute arbitrary code</td></tr>
<tr><td>Snyk reachability</td><td>Java, JavaScript/TypeScript, Python; C# in early access</td><td><code>NO PATH FOUND</code> does not mean completely unreachable or unexploitable; reflection is hard to resolve</td></tr>
<tr><td>Dependabot (GitHub)</td><td>Reachability analysis for JavaScript/TypeScript is in public preview</td><td>Check the documentation and your plan before promising it to a client</td></tr>
</tbody></table>
<pre><code class="language-bash"># a Go project
govulncheck ./...

# a Go or Rust project: enable call analysis for every supported language
osv-scanner scan source --call-analysis=all -r .</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Go, govulncheck or OSV-Scanner) — on your machine you should see:</strong> results that separate flaws your code calls into from flaws that merely sit in a library. <strong>Done when</strong> you can point to one concrete call path, or explain why the tool sees none. Run these only on your own code or code you are allowed to analyse; read the build-script warning before enabling the Rust part.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "NO PATH FOUND, so close the alert".</strong> The analysis may miss dynamic calls, and your code changes daily: someone adds one <code>importTemplate</code> line and the path appears. Lowering priority is fine, closing forever is not. Re-run the analysis on every commit, and if you want to declare "not affected", record the justification — the format for that is VEX, covered in <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">lesson 7.2</a>.</p></div>

<h3>Putting it into a policy: a queue with deadlines</h3>
<p>A <strong>policy</strong> is a rule written down so a machine applies it the same way for everyone. This lesson picks five rules, read top to bottom, first match wins:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">R1 · NOW</span><span class="lz-t">KEV + production</span><span class="lz-d">Reachability does not lower it. Lowering needs a named person and a reason.</span></div>
<div class="lz-step"><span class="lz-k">R2 · SOON</span><span class="lz-t">May run + worrying</span><span class="lz-d">REACHABLE or UNKNOWN, and high EPSS or CVSS 9 and up.</span></div>
<div class="lz-step"><span class="lz-k">R3 · PLANNED</span><span class="lz-t">CVSS 7 and up</span><span class="lz-d">In production, but the other signals are weak.</span></div>
<div class="lz-step"><span class="lz-k">R4 · PLANNED</span><span class="lz-t">dev + (in KEV or CVSS ≥ 9)</span><span class="lz-d">Serious dev tool. It still runs on your laptop and on CI machines, where secrets live.</span></div>
<div class="lz-step"><span class="lz-k">R5 · BACKLOG</span><span class="lz-t">The rest</span><span class="lz-d">Still has a deadline; goes with the regular update round.</span></div>
</div>
<div class="callout warn"><p><strong>R1 covers production only.</strong> A development tool that <em>is in KEV</em> falls to R4: PLANNED, due in 30 days with this lesson's numbers. If your CI machines hold secrets (deploy keys, registry tokens), consider moving KEV items in dev tools up to NOW or SOON, because code running there can read those secrets. That means adding a rule above R4 in <code>triage.mjs</code>.</p></div>
<p><code>pri43/policy.json</code> holds the numbers, so changing a threshold does not mean editing code. All numbers here are example choices:</p>
<pre><code class="language-json">{
  "epssHigh": 0.1,
  "kevMaxAgeDays": 7,
  "days": { "NOW": 3, "SOON": 14, "PLANNED": 30, "BACKLOG": 90 }
}</code></pre>
<p><code>pri43/triage.mjs</code>:</p>
<pre><code class="language-javascript">// Queueing policy: first matching rule wins. This lesson's choice, not a standard.
import fs from 'node:fs';
import { score } from './cvss.mjs';
export const policy = JSON.parse(fs.readFileSync(new URL('./policy.json', import.meta.url), 'utf8'));

export function decide(f) {
  const cvss = score(f.vector);
  const prod = f.scope === 'prod';
  const maybeRuns = f.reach === 'REACHABLE' || f.reach === 'UNKNOWN';
  // a missing EPSS must not be read as 0
  const likely = f.epss === undefined || f.epss &gt;= policy.epssHigh;
  if (f.kev &amp;&amp; prod) return ['NOW', 'R1 in KEV, ships to production'];
  if (prod &amp;&amp; maybeRuns &amp;&amp; (likely || cvss &gt;= 9)) return ['SOON', 'R2 may run, and likely or critical'];
  if (prod &amp;&amp; cvss &gt;= 7) return ['PLANNED', 'R3 high CVSS, weak signals'];
  if (!prod &amp;&amp; (f.kev || cvss &gt;= 9)) return ['PLANNED', 'R4 dev tool, still runs on laptop and CI'];
  return ['BACKLOG', 'R5 everything else'];
}

// A missing or stale KEV catalog must NOT be treated as "nothing is in KEV"
export function checkFeed(kev, today) {
  if (!kev?.vulnerabilities?.length) throw new Error('KEV data missing or empty');
  const age = (Date.parse(today) - Date.parse(kev.dateReleased)) / 86400000;
  if (!(age &lt;= policy.kevMaxAgeDays)) throw new Error(&#96;KEV data is &#36;{Math.floor(age)} days old&#96;);
  return new Set(kev.vulnerabilities.map((v) =&gt; v.cveID));
}

export function addDays(day, n) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
}</code></pre>
<p><code>pri43/05-triage.mjs</code> runs four situations:</p>
<pre><code class="language-javascript">// Combine three signals + reachability into a queue with due dates.
import { FINDINGS, KEV, writeApp } from './data.mjs';
import { analyse } from './reach.mjs';
import { decide, checkFeed, addDays, policy } from './triage.mjs';

const verdict = analyse(writeApp());
const order = Object.keys(policy.days);

function queue(title, { today = '2026-12-09', kev = KEV, findings = FINDINGS } = {}) {
  console.log(&#96;&#92;n== &#36;{title} (today &#36;{today})&#96;);
  let inKev;
  try { inKev = checkFeed(kev, today); }
  catch (e) { console.log(&#96;CANNOT DECIDE: &#36;{e.message} -&gt; exit 2&#96;); return 2; }
  const rows = findings.map((f) =&gt; {
    const x = { ...f, kev: inKev.has(f.id), reach: verdict(f.pkg, f.fn).status };
    const [tier, rule] = decide(x);
    return { ...x, tier, rule };
  }).sort((a, b) =&gt; order.indexOf(a.tier) - order.indexOf(b.tier));
  for (const r of rows) console.log(
    &#96;&#36;{r.tier.padEnd(7)} due &#36;{addDays(today, policy.days[r.tier])} &#36;{r.id} &#36;{r.pkg.padEnd(11)} &#36;{r.rule}&#96;);
  const code = rows.some((r) =&gt; r.tier === 'NOW') ? 1 : 0;
  console.log(&#96;-&gt; exit &#36;{code}&#96;);
  return code;
}

console.log('MÔ PHỎNG — chính sách mẫu trên dữ liệu DEMO-*, hạn xử lý là ví dụ');
queue('first run');
queue('next day: 0002 appears in KEV', {
  today: '2026-12-10',
  kev: { ...KEV, vulnerabilities: [...KEV.vulnerabilities, { cveID: 'DEMO-2026-0002' }] },
});
queue('new advisory has no EPSS yet', {
  findings: [{ ...FINDINGS[4], id: 'DEMO-2026-0006', epss: undefined }],
});
queue('feed not refreshed for two weeks', { today: '2026-12-23' });</code></pre>
<pre><code class="language-bash">node pri43/05-triage.mjs</code></pre>
<div class="out">MÔ PHỎNG — chính sách mẫu trên dữ liệu DEMO-*, hạn xử lý là ví dụ

== first run (today 2026-12-09)
NOW     due 2026-12-12 DEMO-2026-0001 lab-upload  R1 in KEV, ships to production
SOON    due 2026-12-23 DEMO-2026-0003 lab-merge   R2 may run, and likely or critical
SOON    due 2026-12-23 DEMO-2026-0005 lab-date    R2 may run, and likely or critical
PLANNED due 2027-01-08 DEMO-2026-0002 lab-xml     R3 high CVSS, weak signals
PLANNED due 2027-01-08 DEMO-2026-0004 lab-testkit R4 dev tool, still runs on laptop and CI
-&gt; exit 1

== next day: 0002 appears in KEV (today 2026-12-10)
NOW     due 2026-12-13 DEMO-2026-0001 lab-upload  R1 in KEV, ships to production
NOW     due 2026-12-13 DEMO-2026-0002 lab-xml     R1 in KEV, ships to production
SOON    due 2026-12-24 DEMO-2026-0003 lab-merge   R2 may run, and likely or critical
SOON    due 2026-12-24 DEMO-2026-0005 lab-date    R2 may run, and likely or critical
PLANNED due 2027-01-09 DEMO-2026-0004 lab-testkit R4 dev tool, still runs on laptop and CI
-&gt; exit 1

== new advisory has no EPSS yet (today 2026-12-09)
SOON    due 2026-12-23 DEMO-2026-0006 lab-date    R2 may run, and likely or critical
-&gt; exit 0

== feed not refreshed for two weeks (today 2026-12-23)
CANNOT DECIDE: KEV data is 14 days old -&gt; exit 2</div>
<p>The <code>-&gt; exit</code> lines are the codes a real gate would return; the demo only prints them so that all four situations run. Read each one. First run: the KEV flaw gets three days, while the 9.8 flaw with no call path found (<code>0002</code>) drops to PLANNED. The next day <code>0002</code> appears in KEV: your code did not change by a single character, yet it jumps to NOW. So priority must be recomputed daily, not only on commits.</p>
<p>Third run: a new flaw with no EPSS score yet is treated as "unknown", not as zero. Fourth run: when the KEV catalog is too old the program refuses to conclude (code 2). If it silently treated that as "nothing is in KEV", you would get a queue that looks good and is wrong.</p>
<p><strong>What if there is no fix yet?</strong> (like <code>0004</code>, <code>fix: null</code>). The queue keeps the item. What you can do: switch off the feature that uses it, keep the port off the internet, replace the library, or file a risk acceptance with a signer and an expiry date. That process is in <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>.</p>

<h3>Run it daily: compare your identifiers with KEV and EPSS</h3>
<p>The part above uses invented data. <code>pri43/kev-check.mjs</code> reads the <em>actual shape</em> of the KEV file and of the EPSS API answer, so it works with real data. Its first input is your project's list of CVE identifiers, for example taken from the alias field of a scanner report. When a finding has both a GHSA and a CVE identifier, put the CVE in the list.</p>
<table><thead><tr><th>Exit code</th><th>Meaning</th><th>Job colour</th></tr></thead><tbody>
<tr><td>0</td><td>Every identifier was looked up, none is in KEV</td><td>green</td></tr>
<tr><td>1</td><td>At least one identifier is in KEV</td><td>red</td></tr>
<tr><td>2</td><td>No KEV hit, but no conclusion: broken data, or an identifier that is not a CVE</td><td>red</td></tr>
</tbody></table>
<pre><code class="language-javascript">// kev-check.mjs &lt;ids.json&gt; &lt;kev.json&gt; &lt;epss.json&gt; — reads the REAL shape of KEV and the EPSS API.
// Exit: 0 every id looked up, none in KEV · 1 something in KEV · 2 no conclusion
import fs from 'node:fs';
const stop = (msg) =&gt; { console.log(&#96;CANNOT DECIDE: &#36;{msg}&#96;); process.exit(2); };
const read = (f) =&gt; { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return stop(&#96;cannot read &#36;{f}&#96;); } };

const [ids, kev, epss] = process.argv.slice(2, 5).map(read);
if (!Array.isArray(ids) || !ids.length) stop('empty id list');
if (!kev.vulnerabilities?.length) stop('KEV catalog is empty');
if (!((Date.now() - Date.parse(kev.dateReleased)) / 86400000 &lt;= 14)) stop(&#96;KEV catalog is stale (&#36;{kev.dateReleased})&#96;);
if (epss.status !== 'OK') stop('EPSS answer is not OK');
if (epss.total &gt; epss.data.length) stop('EPSS answer is paged, rows are missing');

const listed = new Map(kev.vulnerabilities.map((v) =&gt; [v.cveID, v]));
const scores = new Map(epss.data.map((r) =&gt; [r.cve, r]));   // epss and percentile are STRINGS
let hits = 0, unknown = 0;
for (const id of ids) {
  // KEV and EPSS are keyed by CVE: other ids (GHSA-…) are NOT LOOKED UP, which is not "no"
  if (!String(id).startsWith('CVE-')) { unknown++; console.log(&#96;&#36;{id} kev=n/a epss=n/a&#96;); continue; }
  const k = listed.get(id), e = scores.get(id);
  if (k) hits++;
  console.log(&#96;&#36;{id} kev=&#36;{k ? &#96;yes due=&#36;{k.dueDate}&#96; : 'no'} &#96; +
    (e ? &#96;epss=&#36;{Number(e.epss).toFixed(3)} percentile=&#36;{Number(e.percentile).toFixed(3)}&#96; : 'epss=n/a'));
}
console.log(&#96;&#36;{hits} of &#36;{ids.length} in KEV&#96;);
if (unknown) console.log(&#96;WARNING: &#36;{unknown} id(s) are not CVE ids, assess them by hand&#96;);
process.exit(hits ? 1 : unknown ? 2 : 0);</code></pre>
<p>The "catalog older than 14 days is stale" threshold in the script is this lesson's choice; tune it to your team's tolerance.</p>
<p><code>pri43/07-check.mjs</code> exercises it with sample files: a normal list, a list holding only a GHSA identifier, and two kinds of broken data. The identifiers <code>CVE-1900-…</code> and <code>GHSA-demo-…</code> are invented (no real CVE has the year 1900); they only have the right shape:</p>
<pre><code class="language-javascript">// Try kev-check.mjs on sample files of the right shape (invented data: CVE-1900-*, GHSA-demo-*).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { KEV, DIR } from './data.mjs';
const script = fileURLToPath(new URL('./kev-check.mjs', import.meta.url));
fs.mkdirSync(DIR, { recursive: true });
const save = (f, o) =&gt; fs.writeFileSync(path.join(DIR, f), JSON.stringify(o));
const now = new Date().toISOString();
// Fake ids shaped like CVEs (no real CVE has the year 1900): DEMO-2026-0001 -&gt; CVE-1900-0001
const fake = (id) =&gt; id.replace('DEMO-2026', 'CVE-1900');
const listed = KEV.vulnerabilities.map((v) =&gt; ({ ...v, cveID: fake(v.cveID) }));
save('ids.json', ['CVE-1900-0001', 'CVE-1900-0002', 'CVE-1900-0006']);
save('ids-ghsa.json', ['GHSA-demo-demo-demo']);
save('kev.json', { ...KEV, dateReleased: now, vulnerabilities: listed });
save('kev-old.json', { ...KEV, dateReleased: '2026-01-01T00:00:00Z' });
save('epss.json', { status: 'OK', total: 2, data: [
  { cve: 'CVE-1900-0001', epss: '0.410000000', percentile: '0.973000000' },
  { cve: 'CVE-1900-0002', epss: '0.020000000', percentile: '0.800000000' },
] });
console.log('MÔ PHỎNG đầu vào — tệp mẫu, không tải từ CISA/FIRST');
const runs = [['ids.json', 'kev.json'], ['ids-ghsa.json', 'kev.json'], ['ids.json', 'kev-old.json'], ['ids.json', 'missing.json']];
for (const [idsFile, kevFile] of runs) {
  console.log(&#96;&#92;n$ node kev-check.mjs &#36;{idsFile} &#36;{kevFile} epss.json&#96;);
  const r = spawnSync(process.execPath, [script, idsFile, kevFile, 'epss.json'], { cwd: DIR, encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;[exit &#36;{r.status}]&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG đầu vào — tệp mẫu, không tải từ CISA/FIRST

$ node kev-check.mjs ids.json kev.json epss.json
CVE-1900-0001 kev=yes due=2026-12-10 epss=0.410 percentile=0.973
CVE-1900-0002 kev=no epss=0.020 percentile=0.800
CVE-1900-0006 kev=no epss=n/a
1 of 3 in KEV
[exit 1]

$ node kev-check.mjs ids-ghsa.json kev.json epss.json
GHSA-demo-demo-demo kev=n/a epss=n/a
0 of 1 in KEV
WARNING: 1 id(s) are not CVE ids, assess them by hand
[exit 2]

$ node kev-check.mjs ids.json kev-old.json epss.json
CANNOT DECIDE: KEV catalog is stale (2026-01-01T00:00:00Z)
[exit 2]

$ node kev-check.mjs ids.json missing.json epss.json
CANNOT DECIDE: cannot read missing.json
[exit 2]</div>
<p>The workflow <code>.github/workflows/kev-watch.yml</code> runs on a schedule. In your repository, put <code>kev-check.mjs</code> and <code>cve-ids.json</code> in a <code>security/</code> folder:</p>
<pre><code class="language-yaml">name: kev-watch
on:
  schedule:
    - cron: '17 1 * * *' # daily at 01:17 UTC, no push needed (with limits, see the lesson)
  workflow_dispatch:
permissions:
  contents: read
jobs:
  watch:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Download KEV and EPSS
        run: |
          set -euo pipefail
          ids=$(jq -r 'join(",")' security/cve-ids.json)
          test -n "$ids"
          curl -fsS --retry 3 -o kev.json &#92;
            https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json
          curl -fsS --retry 3 -o epss.json "https://api.first.org/data/v1/epss?cve=&#36;{ids}"
      - name: Compare with our CVE list
        run: node security/kev-check.mjs security/cve-ids.json kev.json epss.json</code></pre>
<div class="callout warn"><p><strong>A schedule is not a guarantee.</strong> According to GitHub's documentation: in a <em>public</em> repository, scheduled workflows are automatically disabled when there has been no repository activity for 60 days. Scheduled runs can also be delayed when GitHub Actions is under high load (the start of every hour is one such time), and if the load is high enough some queued runs may be dropped. They run only on the default branch. Defence: open the Actions tab on a fixed day, check the date of the last run, and re-enable the workflow if it has been disabled. A disabled watcher sends no red mark: silence is not "all clear".</p></div>
<p>The authoring machine checked the syntax:</p>
<div class="out">js-yaml kev-watch.yml: top keys name, on, permissions, jobs
actionlint kev-watch.yml: no errors
shellcheck download step: no warnings</div>
<div class="callout warn"><p><strong>Not run in this lesson (not run on GitHub, no real data downloaded) — on your machine you should see:</strong> the job downloads both files, prints one line per identifier, and turns red when one is in KEV (code 1) or cannot be looked up (code 2). <strong>Done when</strong> you trigger it by hand (<code>workflow_dispatch</code>) with the list <code>["CVE-2021-44228"]</code> and it fails at the comparison step, not at the download step.</p></div>
<p>The answer that was read returns at most 100 rows per page, and the <code>cve</code> parameter is limited to 2000 characters. Split a long list into batches. The script refuses to conclude when rows are missing.</p>

<h3>The attacker's view, and "what if"</h3>
<p>Attackers do not queue by CVSS. They use what <em>works</em>: flaws with available exploit tooling, on systems facing the internet. A team that fixes only "Critical" leaves exactly those medium-scored flaws that are being exploited. Another route is to attack the queue itself: if the gate reads thresholds and ignore lists from files in the repository, a PR that changes <code>epssHigh</code> to 1 is enough to silence the items that relied on EPSS alone. Require a second reviewer for policy files. Only try attacks against apps you built yourself on 127.0.0.1 or systems you are allowed to test.</p>
<ul>
<li><strong>What if a flaw's EPSS jumps from low to high?</strong> The daily queue pulls it up by itself. Never store a triage result as permanent truth.</li>
<li><strong>What if there is no CVE (only a GHSA identifier)?</strong> EPSS and KEV are keyed by CVE, so <code>kev-check.mjs</code> prints <code>kev=n/a epss=n/a</code> and, if nothing else is in KEV, exits with code 2. <code>n/a</code> means <em>not looked up</em>, not "not exploited": read the advisory and assess by hand. The teaching policy <code>triage.mjs</code> does not make this check, so add it before feeding it real data.</li>
<li><strong>What if the finding is a malicious package (<code>MAL-</code> identifier)?</strong> No scoring. Remove it, and treat secrets on any machine that ran it as exposed.</li>
<li><strong>What if the client demands "every High fixed within N days"?</strong> Follow the contract, and use the four signals to order the work <em>inside</em> that requirement.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>The policy is written down: which signals put an item in which tier, the deadline per tier, who may lower a tier. Deadlines come from the team or the client contract, not from this lesson.</li>
<li>Only the top tier blocks merges; the others open tickets with an owner. See blocking only new findings in <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>.</li>
<li>Every downgrade or deferral has a reason, a named person and an expiry date. That is also evidence when a client audits you (for example against ISO 27001 or SOC 2).</li>
<li>A <strong>security champion</strong> (a developer who also acts as the team's security contact) reviews the queue weekly with the lead.</li>
<li>An intern in the first week is often given exactly this job: collect reports, look up KEV and EPSS, find where the flawed function is called, propose an order. Send the reason for each row, not just the numbers.</li>
</ul>

<h3>cuongthai.com today, and when a short list is enough</h3>
<p>cuongthai.com runs Express and Next.js on one VPS with Docker Compose; GitHub Actions only runs lint and typecheck, and deployment is a script run by hand. With one operator and a few alerts, a scoring system is not needed yet: open each row, check whether it is in KEV, search the code for that function, then upgrade. A few minutes a week.</p>
<p>It is worth scheduling <code>kev-check.mjs</code> once you can no longer remember what you deferred, because the KEV list changes even when you push nothing. Remember the limit above: if the repository is public and stays quiet for 60 days, GitHub switches the schedule off, so put a regular look at the Actions tab in your calendar. It is worth turning the policy into code once there are many services, several people, or a client asking for evidence.</p>

<h3>What interviewers ask</h3>
<p><strong>Intern — "How do CVSS and EPSS differ?"</strong> Sample: "CVSS measures how severe a flaw is if exploited. EPSS estimates the probability it is exploited in the next 30 days." Follow-up: why not multiply them? Because CVSS is an ordinal ranking, so the product means nothing. Common mistake: calling EPSS "the new CVSS".</p>
<p><strong>Fresher — "A 9.8 flaw and a 5.3 flaw that is in KEV: which first?"</strong> Sample: "Usually the KEV one, since there is evidence of exploitation; I still check it is in production, and whether the 9.8 faces the internet." Follow-up: why not just use the score? The score carries no information about current exploitation. Common mistake: an absolute answer with no questions about context.</p>
<p><strong>1–2 years — "The tool says the flawed function is not called. Do you close the alert?"</strong> Sample: "I lower the priority, record the evidence and a review date, and re-analyse on every commit; I do not close it forever." Follow-up: why can static analysis miss things? Dynamic calls, reflection, callbacks invoked by frameworks. Common mistake: treating "not found" as "does not exist".</p>
<p><strong>3+ years — "Design prioritisation for 20 services."</strong> Sample: "One place collects findings; enrich them with KEV, EPSS, scope and internet exposure; rules as reviewed code; recompute daily; fail loudly when source data is broken; measure time to remediate per tier." Follow-up: why measure? To know whether the thresholds create more work than the team can do. Common mistake: listing tool names without saying who owns what and who may grant exceptions.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the files into <code>pri43/</code>, run <code>01</code> to <code>05</code> and <code>07</code> (<code>06</code> needs <code>jq</code>). Guess the order before running <code>05</code>.</li>
<li>In <code>pri43/data.mjs</code>, edit <code>routes/report.mjs</code>: also import <code>importTemplate</code> from <code>lab-pdf</code> and call <code>importTemplate('x')</code> inside <code>report</code>. Re-run <code>03</code> and <code>05</code>.</li>
<li>In <code>routes/settings.mjs</code> (also inside <code>data.mjs</code>), change <code>merge[strategy](</code> to <code>merge.shallow(</code>. Re-run and watch <code>DEMO-2026-0003</code> change tier.</li>
<li>Write three sentences to your lead: what to do first, on what evidence, and what you do not know yet.</li>
</ol>
<p><strong>Done when:</strong> after step 2, <code>03</code> prints <code>DEMO-2026-0002</code> as <code>REACHABLE</code> with a path through <code>importTemplate</code> and <code>05</code> puts it in <code>SOON</code>; after step 3, <code>0003</code> is <code>NO PATH FOUND</code> and sits in <code>PLANNED</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CVSS vector</span><span class="v">Shows why the number came out: attack route, privileges needed, impact.</span></div>
<div class="kv"><span class="k">EPSS</span><span class="v">Estimated probability of exploitation in the next 30 days, from 0 to 1.</span></div>
<div class="kv"><span class="k">Percentile</span><span class="v">The score's position among other flaws, not a probability.</span></div>
<div class="kv"><span class="k">KEV</span><span class="v">CISA's list of CVEs with evidence of exploitation.</span></div>
<div class="kv"><span class="k">Reachability</span><span class="v">Whether there is a path from your app to the flawed code.</span></div>
<div class="kv"><span class="k">Call graph</span><span class="v">The map of which function calls which.</span></div>
<div class="kv"><span class="k">Triage</span><span class="v">Deciding what is done now and what waits, and writing down why.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>CVSS says how severe, not how much danger you are in; always read the vector.</li>
<li>EPSS is a 30-day probability that changes daily, has no universal threshold and does not replace impact assessment.</li>
<li>KEV + production goes to the top (for dev tools, weigh the secrets on the machines that run them); absent from KEV is no certificate of safety.</li>
<li>"No path found" justifies a recorded downgrade, never deleting the alert.</li>
<li>The policy is reviewed code, recomputed daily, and it fails when source data is broken.</li>
</ul>

<a class="link-card" href="https://www.first.org/cvss/v4-0/specification-document" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CVSS v4.0 Specification (FIRST)</span><span class="lc-sub">The four metric groups, score naming and the severity scale.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/faq" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">EPSS FAQ (FIRST)</span><span class="lc-sub">Probability versus percentile, thresholds, and what EPSS does not measure.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/using-epss" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Using EPSS (FIRST)</span><span class="lc-sub">Using it alongside KEV, and why not to multiply it by CVSS.</span></span>
</a>
<a class="link-card" href="https://github.com/cisagov/kev-data" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">cisagov/kev-data</span><span class="lc-sub">CISA's mirror of the KEV catalog data (JSON, CSV, schema).</span></span>
</a>
<a class="link-card" href="https://pkg.go.dev/golang.org/x/vuln/cmd/govulncheck" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">govulncheck</span><span class="lc-sub">A reachability tool that documents its own limits, a good way to understand the general ones.</span></span>
</a>
<p>Further reading: CVSS inside threat modelling will be covered in depth in <a href="/courses/threat-modeling/learn?lessonSlug=tm-7-3-cvss">Threat modelling 7.3</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Xếp ưu tiên lỗ hổng thư viện</span>
<h2>Điểm cao nhất chưa chắc là việc phải làm trước: hỏi thêm "có đang bị khai thác không" và "mã của mình có chạy tới không"</h2>
<p class="lead">Máy quét trả về một danh sách dài, còn đội của bạn chỉ sửa được vài mục mỗi tuần. Bài này dạy bốn tín hiệu để xếp hàng: CVSS (nặng cỡ nào), EPSS (khả năng bị khai thác), KEV (đã bị khai thác thật) và khả năng chạy tới (mã lỗi có chạy trong app của bạn không). Học xong bạn tự viết được một chính sách xếp hàng và giải thích được từng dòng của nó.</p>

<h3>Câu chuyện: 40 cảnh báo, thứ Sáu phải trả lời khách</h3>
<p>Tuần đầu OJT ở một dự án outsourcing, trưởng nhóm gửi bạn báo cáo quét thư viện và hỏi: "Khách muốn biết cái nào sửa trong tuần này. Em đề xuất đi." Bạn sắp theo điểm từ cao xuống và chọn mười dòng đầu. Anh ấy hỏi tiếp: "Dòng số 1 nằm trong công cụ test. Còn dòng số 14 người ta đang khai thác ngoài đời. Em chọn cái nào?"</p>
<p>Liên tưởng: nhà bạn có nhiều chỗ hỏng khoá. Có cái hỏng rất nặng nhưng là cửa tủ trong phòng kín. Có cái hỏng nhẹ nhưng là cửa mở ra hẻm, mà khu phố đang có trộm đi thử đúng loại khoá đó. Người thợ giỏi không chỉ nhìn "hỏng nặng cỡ nào".</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Mã cũ 6.2 — Kiểm thư viện</a>: CVE (mã công khai của một lỗ hổng), CVSS là điểm 0–10 nói về lỗ hổng chứ không nói về app của bạn, và cách dò bằng tay xem điều kiện khai thác có xuất hiện trong mã không. Bài này đi tiếp: thêm EPSS, KEV, đo khả năng chạy tới bằng chương trình, rồi ghép thành chính sách.</p></div>
<p>Danh sách đầu vào đến từ <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">bài 4.2 (máy quét thư viện)</a>. Cổng chặn và phiếu hoãn có hạn đã dựng ở <a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">bài 4.1</a>.</p>

<h3>Bốn câu hỏi, bốn nguồn trả lời</h3>
<table><thead><tr><th>Tín hiệu</th><th>Câu hỏi nó trả lời</th><th>Ai cung cấp</th><th>Nó KHÔNG biết</th></tr></thead><tbody>
<tr><td><strong>CVSS</strong> (hệ chấm điểm mức nghiêm trọng)</td><td>Nếu bị khai thác thì nặng và dễ cỡ nào?</td><td>FIRST giữ chuẩn; người công bố lỗi chấm điểm</td><td>Có ai đang khai thác không; app bạn dùng ra sao</td></tr>
<tr><td><strong>EPSS</strong> (hệ chấm xác suất bị khai thác)</td><td>Khả năng lỗi này bị khai thác ngoài đời trong 30 ngày tới?</td><td>FIRST, cập nhật hằng ngày</td><td>Thiệt hại; môi trường của bạn</td></tr>
<tr><td><strong>KEV</strong> (danh mục lỗ hổng đã biết là đang bị khai thác)</td><td>Đã có bằng chứng bị khai thác chưa?</td><td>CISA (cơ quan an ninh mạng và hạ tầng của Mỹ)</td><td>Những lỗi chưa vào danh mục; app bạn</td></tr>
<tr><td><strong>Reachability</strong> (khả năng chạy tới)</td><td>Đoạn mã lỗi có chạy được từ app của bạn không?</td><td>Phân tích mã của chính bạn</td><td>Kẻ xấu ngoài đời đang làm gì</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Có đang bị khai thác?</span><span class="lz-d">KEV. Bằng chứng đã xảy ra; nằm ở production thì đặt lên đầu.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Mã của mình chạy tới?</span><span class="lz-d">Reachability và phạm vi: production hay chỉ công cụ lúc phát triển.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Sắp bị khai thác?</span><span class="lz-d">EPSS. Dự báo, không phải lời hứa.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Nếu trúng thì nặng cỡ nào?</span><span class="lz-d">CVSS và dữ liệu mà hệ thống đang giữ.</span></div>
</div>

<h3>CVSS: đo độ nghiêm trọng, không đo rủi ro của bạn</h3>
<p><strong>Vector</strong> (chuỗi ghi từng câu trả lời) quan trọng hơn con số. Ví dụ vector CVSS 3.1 công bố cho Log4Shell (CVE-2021-44228, lỗi thực thi mã từ xa trong thư viện ghi log Log4j 2 của Java, công bố 12/2021): <code>AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">AV (đường tấn công)</span><span class="v">N qua mạng · A mạng kề bên · L phải ở trên máy · P phải chạm vào máy.</span></div>
<div class="kv"><span class="k">AC (độ phức tạp)</span><span class="v">L thấp · H cao, cần điều kiện khó.</span></div>
<div class="kv"><span class="k">PR (quyền cần có)</span><span class="v">N không cần tài khoản · L tài khoản thường · H quyền quản trị.</span></div>
<div class="kv"><span class="k">UI (người dùng tương tác)</span><span class="v">N không cần ai bấm gì · R cần nạn nhân làm gì đó.</span></div>
<div class="kv"><span class="k">S (phạm vi ảnh hưởng)</span><span class="v">C lỗi lan sang thành phần khác · U ở yên trong thành phần bị lỗi.</span></div>
<div class="kv"><span class="k">C / I / A (bí mật, toàn vẹn, sẵn sàng)</span><span class="v">H cao · L thấp · N không ảnh hưởng.</span></div>
</div>
<p>Thang chữ: 0.0 None · 0.1–3.9 Low · 4.0–6.9 Medium · 7.0–8.9 High · 9.0–10.0 Critical.</p>
<p><strong>CVSS 4.0</strong> chia bốn nhóm chỉ số: Base (đặc tính cố hữu của lỗi), Threat (tình hình đe doạ), Environmental (môi trường của bạn), Supplemental (thông tin thêm). Điểm phải ghi rõ đã tính bằng nhóm nào: <code>CVSS-B</code>, <code>CVSS-BT</code>, <code>CVSS-BE</code>, <code>CVSS-BTE</code>. Nhóm Threat có chỉ số <strong>Exploit Maturity</strong> (độ chín của mã khai thác): A đã bị tấn công, P có mã thử nghiệm, U chưa ai báo, X chưa xác định (tính như trường hợp xấu nhất). Đặc tả khuyên người dùng bổ sung Threat và Environmental vào điểm Base. Con số bạn thấy trong báo cáo quét thường chỉ là Base, và nhớ xem nó là bản 3.1 hay 4.0 trước khi so hai điểm với nhau.</p>
<p><strong>Cùng một CVE có thể mang điểm khác nhau</strong> ở NVD (National Vulnerability Database, cơ sở dữ liệu lỗ hổng quốc gia của Mỹ), ở nhà phát hành (CNA, tổ chức được phép cấp mã CVE, thường là chính hãng làm phần mềm) và ở GitHub Advisory Database. Vì vậy hai máy quét có thể báo hai mức cho cùng một lỗi mà không máy nào hỏng: chúng đọc hai nguồn khác nhau. Hãy ghi nguồn và phiên bản CVSS cạnh mỗi điểm, và chính sách phải chọn <em>từ trước</em> nguồn nào được ưu tiên, ví dụ "có điểm của nhà phát hành thì dùng, không thì dùng NVD".</p>

<h3>Chạy thử 1: tự tính điểm CVSS 3.1</h3>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Tạo một thư mục trống, trong đó có thư mục <code>pri43</code>, lưu các tệp của bài vào <code>pri43/</code> và luôn gõ lệnh ở thư mục cha. Không cài gói, không gọi mạng ngoài. Output trong bài đo trên máy soạn (macOS arm64, Node 26.8.1).</p>
<p>Tệp <code>pri43/cvss.mjs</code> là công thức Base trong đặc tả 3.1, viết lại bằng JavaScript:</p>
<pre><code class="language-javascript">// Tính điểm CVSS v3.1 Base theo công thức trong đặc tả của FIRST.
const W = {
  AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
  AC: { L: 0.77, H: 0.44 },
  UI: { N: 0.85, R: 0.62 },
  CIA: { H: 0.56, L: 0.22, N: 0 },
};
const PR = { U: { N: 0.85, L: 0.62, H: 0.27 }, C: { N: 0.85, L: 0.68, H: 0.5 } };

// "Roundup" của đặc tả (Phụ lục A): làm tròn LÊN một chữ số, tránh sai số số thực
function roundup(x) {
  const i = Math.round(x * 100000);
  return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
}

export function score(vector) {
  const m = Object.fromEntries(vector.split('/').map((p) =&gt; p.split(':')));
  const changed = m.S === 'C';
  const iss = 1 - (1 - W.CIA[m.C]) * (1 - W.CIA[m.I]) * (1 - W.CIA[m.A]);
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss;
  const exploit = 8.22 * W.AV[m.AV] * W.AC[m.AC] * PR[m.S][m.PR] * W.UI[m.UI];
  if (impact &lt;= 0) return 0;
  return roundup(Math.min((changed ? 1.08 : 1) * (impact + exploit), 10));
}

export const rating = (s) =&gt; (s === 0 ? 'None' : s &lt; 4 ? 'Low' : s &lt; 7 ? 'Medium' : s &lt; 9 ? 'High' : 'Critical');</code></pre>
<p>Tệp <code>pri43/01-cvss.mjs</code> đổi từng chữ một:</p>
<pre><code class="language-javascript">// Đổi từng chữ trong vector, xem điểm đổi thế nào.
import { score, rating } from './cvss.mjs';
const log4shell = 'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H';
const cases = [
  ['Log4Shell (published vector)', log4shell],
  ['same, but Scope Unchanged', log4shell.replace('S:C', 'S:U')],
  ['same, but local access only', log4shell.replace('AV:N', 'AV:L')],
  ['same, but needs admin account', log4shell.replace('PR:N', 'PR:H')],
  ['only crashes the service', 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H'],
  ['small information leak', 'AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N'],
];
for (const [title, v] of cases) {
  const s = score(v);
  console.log(&#96;&#36;{s.toFixed(1).padStart(4)} &#36;{rating(s).padEnd(8)} &#36;{title.padEnd(31)} &#36;{v}&#96;);
}</code></pre>
<pre><code class="language-bash">node pri43/01-cvss.mjs</code></pre>
<div class="out">10.0 Critical Log4Shell (published vector)    AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H
 9.8 Critical same, but Scope Unchanged       AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H
 9.3 Critical same, but local access only     AV:L/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H
 9.1 Critical same, but needs admin account   AV:N/AC:L/PR:H/UI:N/S:C/C:H/I:H/A:H
 7.5 High     only crashes the service        AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H
 5.3 Medium   small information leak          AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N</div>
<p>Dòng đầu ra đúng 10.0, khớp với điểm công bố của Log4Shell. Rồi nhìn kỹ: bắt kẻ tấn công phải ngồi sẵn trên máy, điểm vẫn là 9.3. Bắt phải có quyền quản trị, vẫn 9.1. Tức là nhãn "Critical" chứa nhiều tình huống rất khác nhau. Bạn phải đọc vector.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "CVSS 9.8 nghĩa là hệ thống mình đang nguy hiểm 9.8".</strong> Điểm Base được chấm cho lỗ hổng nói chung, trước khi biết bạn là ai. Nó không biết hàm lỗi có được gọi, cổng có mở ra internet, hay dữ liệu phía sau có đáng giá. Chiều ngược lại cũng sai: điểm 5.3 không có nghĩa là để đó được. Mở vector ra, rồi hỏi ba tín hiệu còn lại.</p></div>

<h3>EPSS: một dự báo xác suất, mỗi ngày một số</h3>
<p>Theo FIRST, EPSS ước lượng <strong>xác suất một CVE đã công bố sẽ bị khai thác ngoài đời trong 30 ngày tới</strong>. Điểm đi từ 0 đến 1 và được tính lại hằng ngày. Liên tưởng: bản tin "khả năng mưa 70%". Nó giúp bạn quyết định mang áo mưa, không cam đoan trời sẽ mưa, và không nói mưa to cỡ nào.</p>
<p>Đi cùng điểm là <strong>percentile</strong> (phân vị: lỗi này đứng cao hơn bao nhiêu phần các lỗi đang được chấm). Hai con số khác hẳn nhau. FAQ của EPSS lấy ví dụ: xác suất 0.10 vào thời điểm viết FAQ đã nằm quanh phân vị 95.</p>
<p>Số thật để bạn có cảm giác, đọc từ API của FIRST, dữ liệu ngày 08/12/2026:</p>
<pre><code class="language-json">{"status":"OK","status-code":200,"version":"1.0","access":"public","total":2,"offset":0,"limit":100,
 "data":[
  {"cve":"CVE-2024-3094","epss":"0.909000000","percentile":"0.998060000","date":"2026-12-08"},
  {"cve":"CVE-2021-44228","epss":"0.999990000","percentile":"1.000000000","date":"2026-12-08"}
 ]}</code></pre>
<p>CVE-2021-44228 là Log4Shell. CVE-2024-3094 là cửa hậu trong xz-utils (công bố 29/03/2024). Với mã độc cài cắm như xz, bạn không "xếp hàng" gì cả: thấy bản bị cài là gỡ, dù điểm bao nhiêu. Để tự hỏi cho mã của bạn:</p>
<pre><code class="language-bash">curl -s "https://api.first.org/data/v1/epss?cve=CVE-2021-44228,CVE-2024-3094"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (bài không gọi mạng từ máy soạn; đoạn JSON trên được đọc bằng trình đọc web) — trên máy bạn, cần thấy:</strong> một JSON có <code>data</code>, mỗi mục gồm <code>cve</code>, <code>epss</code>, <code>percentile</code>, <code>date</code>. Số sẽ khác vì đã sang ngày khác. <strong>Đạt khi</strong> bạn nói được con số nào là xác suất, con số nào là phân vị. Tham số <code>cve</code> nhận nhiều mã cách nhau dấu phẩy, tối đa 2000 ký tự.</p></div>
<p>Ba điều FIRST nói rõ, nên nhớ khi phỏng vấn:</p>
<ul>
<li>Không có ngưỡng chung. Số 0.1 hay được nhắc nhưng EPSS không quy định nó. Bạn tự chọn theo sức sửa của đội.</li>
<li>EPSS không phải điểm rủi ro đầy đủ: nó không biết hệ thống bạn, biện pháp che chắn của bạn, hay thiệt hại.</li>
<li>Đừng nhân EPSS với CVSS. CVSS là thang xếp hạng, không phải đại lượng đo được, nên tích đó không mang nghĩa gì.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc phân vị thành xác suất.</strong> "Phân vị 0.97" không có nghĩa là 97% sẽ bị khai thác. Nó nghĩa là điểm của lỗi này cao hơn khoảng 97% các lỗi khác. Xác suất thật của nó có thể nhỏ hơn nhiều. Trong chính sách, ghi rõ bạn so với trường <code>epss</code> hay <code>percentile</code>.</p></div>

<h3>KEV: không còn là dự báo, đã xảy ra rồi</h3>
<p><strong>KEV</strong> (Known Exploited Vulnerabilities) là danh mục của CISA gồm những CVE đã có bằng chứng bị khai thác ngoài đời. Liên tưởng: không phải "khu này có thể có trộm", mà là thông báo "trộm đã vào bằng đúng loại khoá này".</p>
<p>CISA có bản sao dữ liệu trên GitHub (<code>cisagov/kev-data</code>). Bản đọc khi soạn bài ghi <code>catalogVersion</code> 2026.12.07 và 1815 mục. Các trường bạn sẽ dùng: <code>cveID</code>, <code>vendorProject</code>, <code>product</code>, <code>dateAdded</code> (ngày đưa vào), <code>dueDate</code> (hạn xử lý), <code>requiredAction</code> (việc phải làm), <code>knownRansomwareCampaignUse</code> (đã thấy dùng trong tống tiền mã hoá dữ liệu chưa).</p>
<p><code>dueDate</code> gắn với chỉ thị của CISA cho cơ quan liên bang Mỹ (kho dữ liệu hiện dẫn chỉ thị BOD 26-04). Công ty bạn không tự động bị ràng buộc, trừ khi hợp đồng với khách ghi như vậy. Nhưng đó là một mốc tham khảo hữu ích.</p>
<p>Hướng dẫn dùng EPSS của FIRST nói: lỗi đã nằm trong KEV thì coi là đang bị khai thác và ưu tiên theo đó, <em>bất kể điểm EPSS</em>.</p>
<div class="callout warn"><p><strong>Không nằm trong KEV không có nghĩa là an toàn.</strong> Danh mục chỉ ghi những gì đã được xác nhận và đưa vào. Một lỗi mới công bố, hoặc lỗi trong thư viện ít người để ý, có thể vắng mặt. KEV dùng để <em>kéo lên</em>, không dùng để <em>hạ xuống</em>.</p></div>
<p>Tệp thật khá lớn, nên bạn lọc theo mã của mình bằng <code>jq</code> (công cụ xử lý JSON trên dòng lệnh). Tệp <code>pri43/data.mjs</code> chứa năm phát hiện của LabFlow, một danh mục KEV mẫu và một app tí hon dùng ở phần sau. <strong>Mọi gói, mã <code>DEMO-…</code>, điểm EPSS và mục KEV trong tệp đều bịa.</strong></p>
<pre><code class="language-javascript">// Dữ liệu mẫu của LabFlow. MỌI gói, mã DEMO-*, điểm EPSS và mục KEV đều bịa.
import fs from 'node:fs';
import path from 'node:path';
export const DIR = 'tmp/pri43';

export const FINDINGS = [
  { id: 'DEMO-2026-0001', pkg: 'lab-upload', fn: 'saveFile', scope: 'prod', fix: '3.2.1',
    vector: 'AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:H/A:N', epss: 0.41 },
  { id: 'DEMO-2026-0002', pkg: 'lab-xml', fn: 'parseEntities', scope: 'prod', fix: '1.4.0',
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', epss: 0.02 },
  { id: 'DEMO-2026-0003', pkg: 'lab-merge', fn: 'deepMerge', scope: 'prod', fix: '2.0.3',
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:H/A:N', epss: 0.12 },
  { id: 'DEMO-2026-0004', pkg: 'lab-testkit', fn: 'startMockServer', scope: 'dev', fix: null,
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', epss: 0.01 },
  { id: 'DEMO-2026-0005', pkg: 'lab-date', fn: 'parseLoose', scope: 'prod', fix: '5.1.0',
    vector: 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L', epss: 0.67 },
];

// Cùng tên trường với tệp JSON của danh mục KEV (chỉ giữ vài trường)
export const KEV = {
  title: 'SAMPLE catalog for the lesson (not CISA data)',
  dateReleased: '2026-12-09T00:00:00Z',
  vulnerabilities: [
    { cveID: 'DEMO-2026-0001', product: 'lab-upload', dateAdded: '2026-12-07',
      dueDate: '2026-12-10', knownRansomwareCampaignUse: 'Unknown' },
    { cveID: 'DEMO-2026-0900', product: 'lab-router', dateAdded: '2026-11-02',
      dueDate: '2026-11-16', knownRansomwareCampaignUse: 'Known' },
  ],
};

// Một app LabFlow tí hon và các "thư viện" của nó (hàm rỗng vô hại, chỉ để lần đường gọi)
const FILES = {
  'package.json': '{ "name": "labflow-mini", "type": "module" }&#92;n',
  'server.mjs': &#96;import http from 'node:http';
import { report } from './routes/report.mjs';
import { upload } from './routes/upload.mjs';
import { settings } from './routes/settings.mjs';

const routes = { '/report': report, '/upload': upload, '/settings': settings };
const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/__stop') { res.end('bye'); server.close(); server.closeAllConnections(); return; }
  const handler = routes[url.pathname];
  res.end(handler ? handler(url.searchParams) : 'not found');
});
server.listen(20350, '127.0.0.1', () =&gt; console.log('listening'));
setTimeout(() =&gt; { server.close(); server.closeAllConnections(); }, 10000).unref();
&#96;,
  'routes/report.mjs': &#96;import { render } from 'lab-pdf';
import { parseLoose } from 'lab-date';
export function report(q) { return render(parseLoose(q.get('day') ?? '2026-12-09')); }
&#96;,
  'routes/upload.mjs': &#96;import { saveFile } from 'lab-upload';
export function upload(q) { return saveFile(q.get('name') ?? 'a.txt'); }
&#96;,
  'routes/settings.mjs': &#96;import * as merge from 'lab-merge';
export function settings(q) {
  const strategy = q.get('strategy') ?? 'shallow';
  return JSON.stringify(merge[strategy]({ theme: 'light' }, { lang: 'vi' }));
}
&#96;,
};
const LIBS = {
  'lab-pdf': &#96;import { escapeText, parseEntities } from 'lab-xml';
export function render(text) { return '&lt;pdf&gt;' + escapeText(text) + '&lt;/pdf&gt;'; }
export function importTemplate(xml) { return parseEntities(xml); }
&#96;,
  'lab-xml': &#96;export function escapeText(s) { return String(s).replaceAll('&lt;', ' '); }
export function parseEntities(xml) { return xml; }
&#96;,
  'lab-date': &#96;export function parseLoose(s) { return String(s).trim(); }
&#96;,
  'lab-upload': &#96;export function saveFile(name) { return 'saved ' + name; }
&#96;,
  'lab-merge': &#96;export function shallow(a, b) { return { ...a, ...b }; }
export function deepMerge(a, b) { return { ...a, ...b }; }
&#96;,
  'lab-testkit': &#96;export function startMockServer() { return 'mock'; }
&#96;,
};

export function writeApp() {
  const app = &#96;&#36;{DIR}/app&#96;;
  fs.rmSync(app, { recursive: true, force: true });
  const put = (f, text) =&gt; { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  for (const [f, text] of Object.entries(FILES)) put(&#96;&#36;{app}/&#36;{f}&#96;, text);
  for (const [name, code] of Object.entries(LIBS)) {
    put(&#96;&#36;{app}/node_modules/&#36;{name}/package.json&#96;, &#96;{ "name": "&#36;{name}", "type": "module", "exports": "./index.js" }&#92;n&#96;);
    put(&#96;&#36;{app}/node_modules/&#36;{name}/index.js&#96;, code);
  }
  return app;
}</code></pre>
<p>Tệp <code>pri43/06-jq.mjs</code> ghi hai tệp tạm rồi gọi <code>jq</code> (cần cài <code>jq</code>):</p>
<pre><code class="language-javascript">// Dùng jq lọc một tệp KEV MẪU (cùng tên trường với tệp thật) theo các mã bạn đang có.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { FINDINGS, KEV, DIR } from './data.mjs';
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(&#96;&#36;{DIR}/kev-sample.json&#96;, JSON.stringify(KEV, null, 2));
fs.writeFileSync(&#96;&#36;{DIR}/my-ids.json&#96;, JSON.stringify(FINDINGS.map((f) =&gt; f.id)));
const filter = '.vulnerabilities[] | select(.cveID | IN($ids[0][])) | [.cveID, .product, .dateAdded, .dueDate] | @tsv';
console.log(&#96;$ jq -r --slurpfile ids my-ids.json '&#36;{filter}' kev-sample.json&#96;);
process.stdout.write(execFileSync('jq', ['-r', '--slurpfile', 'ids', 'my-ids.json', filter, 'kev-sample.json'], { cwd: DIR, encoding: 'utf8' }));</code></pre>
<div class="out">$ jq -r --slurpfile ids my-ids.json '.vulnerabilities[] | select(.cveID | IN($ids[0][])) | [.cveID, .product, .dateAdded, .dueDate] | @tsv' kev-sample.json
DEMO-2026-0001	lab-upload	2026-12-07	2026-12-10</div>
<p>Trong năm mã của LabFlow chỉ một mã có trong danh mục mẫu. Muốn làm với dữ liệu thật, tải tệp <code>known_exploited_vulnerabilities.json</code> từ kho trên (lệnh nằm trong workflow ở cuối bài) và thay <code>kev-sample.json</code>.</p>

<h3>Chạy thử 2: ba cách xếp, ba thứ tự</h3>
<p>Tệp <code>pri43/02-rank.mjs</code>:</p>
<pre><code class="language-javascript">// Cùng năm phát hiện, ba cách xếp, ba thứ tự khác nhau.
import { FINDINGS, KEV } from './data.mjs';
import { score } from './cvss.mjs';
console.log('MÔ PHỎNG — dữ liệu DEMO-* bịa, không phải điểm EPSS/danh mục KEV thật');
const inKev = new Set(KEV.vulnerabilities.map((v) =&gt; v.cveID));
const rows = FINDINGS.map((f) =&gt; ({ ...f, cvss: score(f.vector), kev: inKev.has(f.id) }));
const show = (title, cmp) =&gt; {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  [...rows].sort(cmp).forEach((r, i) =&gt; console.log(
    &#96;&#36;{i + 1}. &#36;{r.id} &#36;{r.pkg.padEnd(11)} cvss=&#36;{r.cvss.toFixed(1)} epss=&#36;{r.epss.toFixed(2)} kev=&#36;{r.kev ? 'yes' : 'no'}&#96;));
};
show('by CVSS', (a, b) =&gt; b.cvss - a.cvss || a.id.localeCompare(b.id));
show('by EPSS', (a, b) =&gt; b.epss - a.epss);
show('KEV first, then EPSS', (a, b) =&gt; b.kev - a.kev || b.epss - a.epss);

// Nhiều lỗi xác suất nhỏ cộng lại. GIẢ ĐỊNH các lỗi độc lập nhau (đời thật không hẳn vậy)
console.log('&#92;n== at least one exploited within 30 days (assumes independence)');
for (const [n, p] of [[1, 0.02], [20, 0.02], [100, 0.02]]) {
  console.log(&#96;&#36;{String(n).padStart(3)} findings x epss &#36;{p} -&gt; &#36;{(1 - (1 - p) ** n).toFixed(3)}&#96;);
}</code></pre>
<pre><code class="language-bash">node pri43/02-rank.mjs</code></pre>
<div class="out">MÔ PHỎNG — dữ liệu DEMO-* bịa, không phải điểm EPSS/danh mục KEV thật

== by CVSS
1. DEMO-2026-0002 lab-xml     cvss=9.8 epss=0.02 kev=no
2. DEMO-2026-0004 lab-testkit cvss=9.8 epss=0.01 kev=no
3. DEMO-2026-0003 lab-merge   cvss=7.5 epss=0.12 kev=no
4. DEMO-2026-0001 lab-upload  cvss=7.1 epss=0.41 kev=yes
5. DEMO-2026-0005 lab-date    cvss=5.3 epss=0.67 kev=no

== by EPSS
1. DEMO-2026-0005 lab-date    cvss=5.3 epss=0.67 kev=no
2. DEMO-2026-0001 lab-upload  cvss=7.1 epss=0.41 kev=yes
3. DEMO-2026-0003 lab-merge   cvss=7.5 epss=0.12 kev=no
4. DEMO-2026-0002 lab-xml     cvss=9.8 epss=0.02 kev=no
5. DEMO-2026-0004 lab-testkit cvss=9.8 epss=0.01 kev=no

== KEV first, then EPSS
1. DEMO-2026-0001 lab-upload  cvss=7.1 epss=0.41 kev=yes
2. DEMO-2026-0005 lab-date    cvss=5.3 epss=0.67 kev=no
3. DEMO-2026-0003 lab-merge   cvss=7.5 epss=0.12 kev=no
4. DEMO-2026-0002 lab-xml     cvss=9.8 epss=0.02 kev=no
5. DEMO-2026-0004 lab-testkit cvss=9.8 epss=0.01 kev=no

== at least one exploited within 30 days (assumes independence)
  1 findings x epss 0.02 -&gt; 0.020
 20 findings x epss 0.02 -&gt; 0.332
100 findings x epss 0.02 -&gt; 0.867</div>
<p>Xếp theo CVSS, lỗi duy nhất đang bị khai thác (<code>0001</code>) đứng thứ tư. Nếu tuần này đội chỉ sửa được ba mục, nó bị bỏ lại. Xếp theo EPSS, một lỗi "Medium" (<code>0005</code>) lên đầu. Xếp KEV trước thì <code>0001</code> đứng đầu.</p>
<p>Ba dòng cuối là phép tính để bạn tự kiểm, <em>giả định các lỗi độc lập nhau</em>: một lỗi xác suất 0.02 thì nhỏ, nhưng 20 lỗi như vậy cho khoảng 0.33 khả năng ít nhất một lỗi bị khai thác trong 30 ngày. "Từng cái đều nhỏ" không có nghĩa là cả đống nhỏ. Vì thế hàng đợi thấp vẫn cần có hạn.</p>

<h3>Khả năng chạy tới: hàm lỗi có được gọi không?</h3>
<p>Một gói có lỗi nằm trong <code>node_modules</code> chưa chắc đã chạy. Có nhiều bậc, càng xuống dưới càng đáng lo:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Được cài</span><span class="lz-v">Có trong lockfile. Máy quét lockfile dừng ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">2. Được import</span><span class="lz-v">App nạp module đó, trực tiếp hoặc qua thư viện khác.</span></div>
<div class="lz-layer"><span class="lz-k">3. Hàm lỗi được gọi</span><span class="lz-v">Có đường gọi từ điểm vào của app tới đúng hàm bị lỗi.</span></div>
<div class="lz-layer"><span class="lz-k">4. Dữ liệu kẻ xấu tới được</span><span class="lz-v">Tham số của hàm đó đến từ request, tệp tải lên, hàng đợi.</span></div>
</div>
<p><strong>Trên một dự án Node thật</strong>, trước khi dùng công cụ phân tích nào, hãy trả lời hai câu: gói thuộc production (bản chạy thật) hay chỉ dùng lúc phát triển, và ai kéo nó vào? Chính sách ở phần sau dựa đúng vào điều đó (trường <code>scope</code>). Thay <code>PACKAGE</code> bằng tên gói, <code>FUNCTION</code> bằng tên hàm lỗi, và chạy trong thư mục dự án đã cài thư viện:</p>
<pre><code class="language-bash"># 1. ai kéo nó vào?
npm explain PACKAGE

# 2. bỏ devDependencies ra thì nó còn không?
npm ls PACKAGE --omit=dev
npm audit --omit=dev

# 3. mã của mình dùng nó ở đâu?
git grep -n "PACKAGE"
git grep -n "FUNCTION"</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">npm explain</span><span class="lz-t">Ai kéo vào</span><span class="lz-d">Một chuỗi kết thúc ở "the root project" (dự án gốc). Trước hết thử <code>npm update PACKAGE</code>, rồi chạy lại <code>npm explain PACKAGE</code> để xem đã lên bản vá chưa. Nếu khoảng phiên bản của gói cha chặn bản vá, mới nâng gói bạn tự khai ở cuối chuỗi (hoặc tạm dùng <code>overrides</code> trong package.json và kiểm thử lại). Có chữ <code>dev</code> nghĩa là nó chỉ đi vào qua devDependencies.</span></div>
<div class="lz-step"><span class="lz-k">npm ls --omit=dev</span><span class="lz-t">Có ở production không</span><span class="lz-d">Cây còn hiện gói: thuộc production. In <code>(empty)</code>: không nằm trong cây production (khi đó lệnh thoát mã 1).</span></div>
<div class="lz-step"><span class="lz-k">git grep</span><span class="lz-t">Dùng ở đâu</span><span class="lz-d">Tìm dòng <code>import</code> / <code>require</code>, rồi tìm tên hàm bị lỗi.</span></div>
</div>
<p>Ví dụ trên một dự án thử ở máy soạn: <code>npm explain</code> cho thấy <code>lab-xml</code> đến từ <code>lab-pdf</code>, là gói dự án gốc khai. Với <code>lab-mock</code> do một công cụ test kéo vào, nó in chữ <code>dev</code>, còn <code>npm ls lab-mock --omit=dev</code> in <code>(empty)</code>. <code>npm audit --omit=dev</code> cần gọi registry (kho gói trên mạng) nên chưa chạy ở đây; theo tài liệu npm, loại phụ thuộc bị bỏ qua sẽ không có trong báo cáo. <code>git grep</code> không thấy gì trong mã của bạn cũng chưa phải bằng chứng: người gọi có thể là một thư viện khác.</p>
<div class="callout warn"><p><strong>"dev" không phải lúc nào cũng là "không tới tay người dùng".</strong> Ở frontend, bundler (công cụ đóng mã nguồn thành các tệp trình duyệt tải về) đưa vào mọi thứ mã của bạn import, kể cả khi <code>package.json</code> khai gói đó trong <code>devDependencies</code>. Ví dụ đời thường: nguyên liệu ghi trong sổ "đồ dùng của bếp" mà đầu bếp vẫn cho vào món thì khách vẫn ăn phải. Với loại dự án này, hãy kiểm bundle đã build thật sự chứa gì trước khi gán cho gói <code>scope</code> là <code>dev</code>.</p></div>
<p>App mẫu LabFlow tí hon có ba route. Sơ đồ đường gọi:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">/report → report → lab-pdf.render</div><div class="lz-nsub">lab-pdf nạp lab-xml. render chỉ gọi escapeText. Hàm lỗi parseEntities chỉ được importTemplate gọi, mà app không gọi importTemplate.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">/report → report → lab-date.parseLoose</div><div class="lz-nsub">Gọi thẳng hàm lỗi với tham số day lấy từ URL.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">/upload → upload → lab-upload.saveFile</div><div class="lz-nsub">Gọi thẳng hàm lỗi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">/settings → settings → merge[strategy]</div><div class="lz-nsub">Tên hàm đến từ URL. Đọc mã không biết trước hàm nào sẽ chạy.</div></div></div>
</div>

<h3>Chạy thử 3: lần đường gọi bằng cách đọc mã</h3>
<p><strong>Phân tích tĩnh</strong> là đọc mã mà không chạy, giống thầy đọc bài. <strong>Call graph</strong> (đồ thị lời gọi) là bản đồ "hàm nào gọi hàm nào". Tệp <code>pri43/reach.mjs</code> dựng một đồ thị rất thô: đi từ <code>server.mjs</code>, theo mọi chỗ tên hàm được nhắc tới.</p>
<pre><code class="language-javascript">// Phân tích khả năng chạy tới kiểu TĨNH, rất thô: đọc chữ trong tệp, không chạy app.
// Chỉ hiểu cú pháp của app mẫu: import { a } from, import * as ns from, function ten(...) { }
import fs from 'node:fs';
import path from 'node:path';

function parse(app, file) {
  const src = fs.readFileSync(&#96;&#36;{app}/&#36;{file}&#96;, 'utf8');
  const imports = [];
  for (const [, names, ns, spec] of src.matchAll(/^import (?:&#92;{([^}]*)&#92;}|&#92;* as (&#92;w+)|&#92;w+) from '([^']+)';/gm)) {
    if (spec.startsWith('node:')) continue;
    const target = spec.startsWith('.') ? path.posix.join(path.posix.dirname(file), spec) : &#96;node_modules/&#36;{spec}/index.js&#96;;
    if (ns) imports.push({ local: ns, target, name: '*' });
    else for (const n of names.split(',')) imports.push({ local: n.trim(), target, name: n.trim() });
  }
  const functions = {};
  let top = src.replace(/^import .*$/gm, '');
  for (const m of src.matchAll(/(?:export )?function (&#92;w+)&#92;([^)]*&#92;) &#92;{/g)) {
    let depth = 1, i = m.index + m[0].length;
    for (; depth; i++) depth += src[i] === '{' ? 1 : src[i] === '}' ? -1 : 0;
    functions[m[1]] = src.slice(m.index + m[0].length, i - 1);
    top = top.replace(src.slice(m.index, i), '');
  }
  return { imports, functions, top };
}

export function analyse(app, entry = 'server.mjs') {
  const cache = {};
  const mod = (f) =&gt; (cache[f] ??= parse(app, f));
  const start = &#96;&#36;{entry}#&lt;top&gt;&#96;;
  const from = new Map([[start, null]]);       // nút -&gt; nút gọi nó
  const dynamic = new Map();                   // tệp bị truy cập kiểu ns[biến] -&gt; nơi truy cập
  const loaded = new Set([entry]);
  const queue = [start];
  while (queue.length) {
    const node = queue.shift();
    const [file, fn] = node.split('#');
    const m = mod(file);
    const body = fn === '&lt;top&gt;' ? m.top : m.functions[fn];
    const visit = (n) =&gt; { if (!from.has(n)) { from.set(n, node); queue.push(n); } };
    if (fn === '&lt;top&gt;') for (const i of m.imports) { loaded.add(i.target); visit(&#96;&#36;{i.target}#&lt;top&gt;&#96;); }
    for (const name of Object.keys(m.functions)) if (new RegExp(&#96;&#92;&#92;b&#36;{name}&#92;&#92;b&#96;).test(body)) visit(&#96;&#36;{file}#&#36;{name}&#96;);
    for (const i of m.imports) {
      if (i.name !== '*') {
        if (new RegExp(&#96;&#92;&#92;b&#36;{i.local}&#92;&#92;b&#96;).test(body)) visit(&#96;&#36;{i.target}#&#36;{i.name}&#96;);
        continue;
      }
      for (const [, name] of body.matchAll(new RegExp(&#96;&#92;&#92;b&#36;{i.local}&#92;&#92;.(&#92;&#92;w+)&#96;, 'g'))) visit(&#96;&#36;{i.target}#&#36;{name}&#96;);
      if (new RegExp(&#96;&#92;&#92;b&#36;{i.local}&#92;&#92;[&#96;).test(body)) dynamic.set(i.target, node);
    }
  }
  const short = (n) =&gt; n.replace(/node_modules&#92;/([^/]+)&#92;/index&#92;.js/, '$1');
  return function verdict(pkg, fn) {
    const file = &#96;node_modules/&#36;{pkg}/index.js&#96;;
    const target = &#96;&#36;{file}#&#36;{fn}&#96;;
    if (!loaded.has(file)) return { status: 'NOT IMPORTED', why: &#96;no import chain from &#36;{entry}&#96; };
    if (from.has(target)) {
      const chain = [];
      for (let n = target; n; n = from.get(n)) if (!n.endsWith('#&lt;top&gt;')) chain.unshift(short(n));
      return { status: 'REACHABLE', why: chain.join(' -&gt; ') };
    }
    if (dynamic.has(file)) return { status: 'UNKNOWN', why: &#96;dynamic access in &#36;{short(dynamic.get(file))}&#96; };
    return { status: 'NO PATH FOUND', why: 'loaded, but no reachable code refers to this function' };
  };
}</code></pre>
<p>Tệp <code>pri43/03-static.mjs</code>:</p>
<pre><code class="language-javascript">// Với từng phát hiện: từ server.mjs có đường nào tới hàm lỗi không?
import { FINDINGS, writeApp } from './data.mjs';
import { analyse } from './reach.mjs';
const verdict = analyse(writeApp());
console.log('MÔ PHỎNG (không phải Snyk/govulncheck/CodeQL thật) — lần đường gọi bằng cách đọc chữ');
for (const f of FINDINGS) {
  const v = verdict(f.pkg, f.fn);
  console.log(&#96;&#36;{f.id} &#36;{&#96;&#36;{f.pkg}.&#36;{f.fn}&#96;.padEnd(27)} &#36;{v.status.padEnd(13)} | &#36;{v.why}&#96;);
}</code></pre>
<pre><code class="language-bash">node pri43/03-static.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Snyk/govulncheck/CodeQL thật) — lần đường gọi bằng cách đọc chữ
DEMO-2026-0001 lab-upload.saveFile         REACHABLE     | routes/upload.mjs#upload -&gt; lab-upload#saveFile
DEMO-2026-0002 lab-xml.parseEntities       NO PATH FOUND | loaded, but no reachable code refers to this function
DEMO-2026-0003 lab-merge.deepMerge         UNKNOWN       | dynamic access in routes/settings.mjs#settings
DEMO-2026-0004 lab-testkit.startMockServer NOT IMPORTED  | no import chain from server.mjs
DEMO-2026-0005 lab-date.parseLoose         REACHABLE     | routes/report.mjs#report -&gt; lab-date#parseLoose</div>
<p>Bốn trạng thái, đọc cho đúng (tên là của bài):</p>
<table><thead><tr><th>Trạng thái</th><th>Nghĩa đúng</th><th>Không được hiểu là</th></tr></thead><tbody>
<tr><td><code>REACHABLE</code></td><td>Tìm thấy đường gọi tới hàm lỗi</td><td>"Chắc chắn khai thác được" (còn tuỳ dữ liệu vào)</td></tr>
<tr><td><code>NO PATH FOUND</code></td><td>Máy <em>không tìm thấy</em> đường</td><td>"Không có đường"</td></tr>
<tr><td><code>UNKNOWN</code></td><td>Có truy cập động, máy không kết luận được</td><td>"Không sao"</td></tr>
<tr><td><code>NOT IMPORTED</code></td><td>Không có chuỗi import từ điểm vào này</td><td>"Gói vô hại" (script build hay test vẫn có thể nạp nó)</td></tr>
</tbody></table>
<p>Bản mô phỏng này bỏ qua rất nhiều thứ: <code>require</code>, <code>import()</code> động, phương thức của class, callback do framework gọi, tên bị đổi khi import. Công cụ thật làm kỹ hơn nhiều, nhưng vẫn có giới hạn cùng loại.</p>

<h3>Chạy thử 4: đo lúc app đang chạy</h3>
<p>Cách thứ hai là chạy app rồi xem hàm nào thật sự được gọi. Node có sẵn: đặt biến môi trường <code>NODE_V8_COVERAGE</code> trỏ tới một thư mục, khi thoát Node ghi <strong>coverage</strong> (độ phủ: mã nào đã chạy, mấy lần) ra đó. Tệp <code>pri43/04-runtime.mjs</code> mở app ở <code>127.0.0.1:20350</code>, gọi vài URL, tắt app rồi đọc số đếm. Đây là Node chạy thật, không phải mô phỏng; chỉ các "thư viện" là giả.</p>
<pre><code class="language-javascript">// Đo LÚC CHẠY: bật độ phủ của V8 (NODE_V8_COVERAGE), gọi app, đếm số lần hàm lỗi được gọi.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { FINDINGS, DIR, writeApp } from './data.mjs';

async function run(label, urls) {
  const app = writeApp();
  const cov = path.resolve(&#96;&#36;{DIR}/cov&#96;);
  fs.rmSync(cov, { recursive: true, force: true });
  const child = spawn(process.execPath, ['server.mjs'], { cwd: app, env: { ...process.env, NODE_V8_COVERAGE: cov } });
  const done = once(child, 'exit');
  try {
    await once(child.stdout, 'data');                 // chờ dòng "listening"
    for (const u of urls) await (await fetch(&#96;http://127.0.0.1:20350&#36;{u}&#96;)).text();
    await (await fetch('http://127.0.0.1:20350/__stop')).text();
    await done;                                       // Node ghi tệp độ phủ khi thoát
  } finally {
    child.kill();
  }
  const scripts = fs.readdirSync(cov).flatMap((f) =&gt; JSON.parse(fs.readFileSync(&#96;&#36;{cov}/&#36;{f}&#96;, 'utf8')).result);
  console.log(&#96;&#92;n== &#36;{label}: &#36;{urls.join(' ')}&#96;);
  for (const f of FINDINGS) {
    const s = scripts.find((x) =&gt; x.url.endsWith(&#96;/node_modules/&#36;{f.pkg}/index.js&#96;));
    const count = s?.functions.find((x) =&gt; x.functionName === f.fn)?.ranges[0].count;
    const text = !s ? 'module never loaded' : &#96;called &#36;{count ?? 0} time(s)&#96;;
    console.log(&#96;&#36;{f.id} &#36;{&#96;&#36;{f.pkg}.&#36;{f.fn}&#96;.padEnd(27)} &#36;{text}&#96;);
  }
}

await run('round 1', ['/report', '/upload', '/settings']);
await run('round 2', ['/report', '/upload', '/settings?strategy=deepMerge']);</code></pre>
<pre><code class="language-bash">node pri43/04-runtime.mjs</code></pre>
<div class="out">== round 1: /report /upload /settings
DEMO-2026-0001 lab-upload.saveFile         called 1 time(s)
DEMO-2026-0002 lab-xml.parseEntities       called 0 time(s)
DEMO-2026-0003 lab-merge.deepMerge         called 0 time(s)
DEMO-2026-0004 lab-testkit.startMockServer module never loaded
DEMO-2026-0005 lab-date.parseLoose         called 1 time(s)

== round 2: /report /upload /settings?strategy=deepMerge
DEMO-2026-0001 lab-upload.saveFile         called 1 time(s)
DEMO-2026-0002 lab-xml.parseEntities       called 0 time(s)
DEMO-2026-0003 lab-merge.deepMerge         called 1 time(s)
DEMO-2026-0004 lab-testkit.startMockServer module never loaded
DEMO-2026-0005 lab-date.parseLoose         called 1 time(s)</div>
<p>Vòng 1 báo <code>deepMerge</code> được gọi 0 lần. Vòng 2 chỉ thêm <code>?strategy=deepMerge</code> và nó được gọi. Số 0 lúc chạy chỉ nói "những request <em>tôi đã gửi</em> không đụng tới". Kẻ xấu gửi request khác với bạn.</p>
<p>Nhìn lại dòng <code>merge[strategy]</code>: người ngoài chọn được tên hàm. Cách vá không phải chỉ nâng phiên bản. Hãy giới hạn bằng <strong>allowlist</strong> (danh sách cho phép), ví dụ chỉ nhận <code>shallow</code> hoặc <code>deepMerge</code>, còn lại trả lỗi.</p>

<h3>Công cụ thật làm được tới đâu</h3>
<table><thead><tr><th>Công cụ</th><th>Phạm vi theo tài liệu đọc ngày 09/12/2026</th><th>Giới hạn họ tự ghi</th></tr></thead><tbody>
<tr><td>govulncheck</td><td>Go; chỉ nêu lỗi mà hàm của bạn thật sự gọi tới</td><td>Lời gọi qua <code>reflect</code> không thấy được; con trỏ hàm và interface được xử lý thận trọng nên có thể báo thừa</td></tr>
<tr><td>OSV-Scanner call analysis</td><td>Go (bật mặc định), Rust (thử nghiệm)</td><td>Phần Rust phải biên dịch mã, tức script build chạy và có thể chạy mã bất kỳ</td></tr>
<tr><td>Snyk reachability</td><td>Java, JavaScript/TypeScript, Python; C# ở giai đoạn thử sớm</td><td><code>NO PATH FOUND</code> không có nghĩa là hoàn toàn không chạm tới hay không khai thác được; reflection khó kết luận</td></tr>
<tr><td>Dependabot (GitHub)</td><td>Phân tích reachability cho JavaScript/TypeScript đang ở bản xem trước công khai</td><td>Kiểm tài liệu và gói dịch vụ trước khi hứa với khách</td></tr>
</tbody></table>
<pre><code class="language-bash"># dự án Go
govulncheck ./...

# dự án Go hoặc Rust: bật phân tích đường gọi cho mọi ngôn ngữ hỗ trợ
osv-scanner scan source --call-analysis=all -r .</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Go, govulncheck, OSV-Scanner) — trên máy bạn, cần thấy:</strong> kết quả tách được lỗi mà mã của bạn gọi tới khỏi lỗi chỉ nằm trong thư viện. <strong>Đạt khi</strong> bạn chỉ ra được một đường gọi cụ thể, hoặc nói được vì sao công cụ không thấy đường nào. Chỉ chạy trên mã của bạn hoặc mã bạn được phép; đọc cảnh báo về chạy build script trước khi bật phần Rust.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "NO PATH FOUND nên đóng cảnh báo".</strong> Phân tích có thể bỏ sót lời gọi động, và mã của bạn đổi mỗi ngày: một người thêm một dòng <code>importTemplate</code> là đường gọi xuất hiện. Hạ ưu tiên thì được, đóng vĩnh viễn thì không. Chạy lại phân tích ở mỗi commit, và muốn tuyên bố "không bị ảnh hưởng" thì ghi lý do — định dạng cho việc đó là VEX, sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">bài 7.2</a>.</p></div>

<h3>Ghép thành chính sách: hàng đợi có hạn</h3>
<p><strong>Policy</strong> (chính sách) là luật viết ra để máy áp dụng như nhau cho mọi người. Bài chọn năm luật, đọc từ trên xuống, khớp luật nào trước thì dừng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">R1 · NOW</span><span class="lz-t">KEV + production</span><span class="lz-d">Không hạ vì reachability. Muốn hạ phải có người ký tên và lý do.</span></div>
<div class="lz-step"><span class="lz-k">R2 · SOON</span><span class="lz-t">Có thể chạy + đáng ngại</span><span class="lz-d">REACHABLE hoặc UNKNOWN, và EPSS cao hoặc CVSS từ 9.</span></div>
<div class="lz-step"><span class="lz-k">R3 · PLANNED</span><span class="lz-t">CVSS từ 7</span><span class="lz-d">Ở production nhưng tín hiệu khác yếu.</span></div>
<div class="lz-step"><span class="lz-k">R4 · PLANNED</span><span class="lz-t">dev + (trong KEV hoặc CVSS ≥ 9)</span><span class="lz-d">Công cụ dev nặng. Vẫn chạy trên máy bạn và trên máy CI, nơi có bí mật.</span></div>
<div class="lz-step"><span class="lz-k">R5 · BACKLOG</span><span class="lz-t">Còn lại</span><span class="lz-d">Vẫn có hạn, đi cùng đợt cập nhật định kỳ.</span></div>
</div>
<div class="callout warn"><p><strong>R1 chỉ áp cho production.</strong> Một công cụ dev <em>đang nằm trong KEV</em> rơi xuống R4: PLANNED, hạn 30 ngày theo số của bài. Nếu máy CI của đội giữ bí mật (khoá deploy, token đẩy ảnh), nên cân nhắc đẩy mục KEV ở công cụ dev lên NOW hoặc SOON, vì mã chạy trên máy đó có thể đọc được các bí mật ấy. Muốn vậy, thêm một luật đứng trên R4 trong <code>triage.mjs</code>.</p></div>
<p><code>pri43/policy.json</code> giữ các con số, để đổi ngưỡng không phải sửa mã. Mọi số ở đây là lựa chọn ví dụ:</p>
<pre><code class="language-json">{
  "epssHigh": 0.1,
  "kevMaxAgeDays": 7,
  "days": { "NOW": 3, "SOON": 14, "PLANNED": 30, "BACKLOG": 90 }
}</code></pre>
<p><code>pri43/triage.mjs</code>:</p>
<pre><code class="language-javascript">// Chính sách xếp hàng: luật đầu tiên khớp thì thắng. Đây là lựa chọn của bài, không phải chuẩn.
import fs from 'node:fs';
import { score } from './cvss.mjs';
export const policy = JSON.parse(fs.readFileSync(new URL('./policy.json', import.meta.url), 'utf8'));

export function decide(f) {
  const cvss = score(f.vector);
  const prod = f.scope === 'prod';
  const maybeRuns = f.reach === 'REACHABLE' || f.reach === 'UNKNOWN';
  // thiếu EPSS không được hiểu là 0
  const likely = f.epss === undefined || f.epss &gt;= policy.epssHigh;
  if (f.kev &amp;&amp; prod) return ['NOW', 'R1 in KEV, ships to production'];
  if (prod &amp;&amp; maybeRuns &amp;&amp; (likely || cvss &gt;= 9)) return ['SOON', 'R2 may run, and likely or critical'];
  if (prod &amp;&amp; cvss &gt;= 7) return ['PLANNED', 'R3 high CVSS, weak signals'];
  if (!prod &amp;&amp; (f.kev || cvss &gt;= 9)) return ['PLANNED', 'R4 dev tool, still runs on laptop and CI'];
  return ['BACKLOG', 'R5 everything else'];
}

// Danh mục KEV thiếu hoặc quá cũ thì KHÔNG được coi như "không lỗi nào nằm trong KEV"
export function checkFeed(kev, today) {
  if (!kev?.vulnerabilities?.length) throw new Error('KEV data missing or empty');
  const age = (Date.parse(today) - Date.parse(kev.dateReleased)) / 86400000;
  if (!(age &lt;= policy.kevMaxAgeDays)) throw new Error(&#96;KEV data is &#36;{Math.floor(age)} days old&#96;);
  return new Set(kev.vulnerabilities.map((v) =&gt; v.cveID));
}

export function addDays(day, n) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
}</code></pre>
<p><code>pri43/05-triage.mjs</code> chạy bốn tình huống:</p>
<pre><code class="language-javascript">// Ghép ba tín hiệu + khả năng chạy tới thành một hàng đợi có hạn.
import { FINDINGS, KEV, writeApp } from './data.mjs';
import { analyse } from './reach.mjs';
import { decide, checkFeed, addDays, policy } from './triage.mjs';

const verdict = analyse(writeApp());
const order = Object.keys(policy.days);

function queue(title, { today = '2026-12-09', kev = KEV, findings = FINDINGS } = {}) {
  console.log(&#96;&#92;n== &#36;{title} (today &#36;{today})&#96;);
  let inKev;
  try { inKev = checkFeed(kev, today); }
  catch (e) { console.log(&#96;CANNOT DECIDE: &#36;{e.message} -&gt; exit 2&#96;); return 2; }
  const rows = findings.map((f) =&gt; {
    const x = { ...f, kev: inKev.has(f.id), reach: verdict(f.pkg, f.fn).status };
    const [tier, rule] = decide(x);
    return { ...x, tier, rule };
  }).sort((a, b) =&gt; order.indexOf(a.tier) - order.indexOf(b.tier));
  for (const r of rows) console.log(
    &#96;&#36;{r.tier.padEnd(7)} due &#36;{addDays(today, policy.days[r.tier])} &#36;{r.id} &#36;{r.pkg.padEnd(11)} &#36;{r.rule}&#96;);
  const code = rows.some((r) =&gt; r.tier === 'NOW') ? 1 : 0;
  console.log(&#96;-&gt; exit &#36;{code}&#96;);
  return code;
}

console.log('MÔ PHỎNG — chính sách mẫu trên dữ liệu DEMO-*, hạn xử lý là ví dụ');
queue('first run');
queue('next day: 0002 appears in KEV', {
  today: '2026-12-10',
  kev: { ...KEV, vulnerabilities: [...KEV.vulnerabilities, { cveID: 'DEMO-2026-0002' }] },
});
queue('new advisory has no EPSS yet', {
  findings: [{ ...FINDINGS[4], id: 'DEMO-2026-0006', epss: undefined }],
});
queue('feed not refreshed for two weeks', { today: '2026-12-23' });</code></pre>
<pre><code class="language-bash">node pri43/05-triage.mjs</code></pre>
<div class="out">MÔ PHỎNG — chính sách mẫu trên dữ liệu DEMO-*, hạn xử lý là ví dụ

== first run (today 2026-12-09)
NOW     due 2026-12-12 DEMO-2026-0001 lab-upload  R1 in KEV, ships to production
SOON    due 2026-12-23 DEMO-2026-0003 lab-merge   R2 may run, and likely or critical
SOON    due 2026-12-23 DEMO-2026-0005 lab-date    R2 may run, and likely or critical
PLANNED due 2027-01-08 DEMO-2026-0002 lab-xml     R3 high CVSS, weak signals
PLANNED due 2027-01-08 DEMO-2026-0004 lab-testkit R4 dev tool, still runs on laptop and CI
-&gt; exit 1

== next day: 0002 appears in KEV (today 2026-12-10)
NOW     due 2026-12-13 DEMO-2026-0001 lab-upload  R1 in KEV, ships to production
NOW     due 2026-12-13 DEMO-2026-0002 lab-xml     R1 in KEV, ships to production
SOON    due 2026-12-24 DEMO-2026-0003 lab-merge   R2 may run, and likely or critical
SOON    due 2026-12-24 DEMO-2026-0005 lab-date    R2 may run, and likely or critical
PLANNED due 2027-01-09 DEMO-2026-0004 lab-testkit R4 dev tool, still runs on laptop and CI
-&gt; exit 1

== new advisory has no EPSS yet (today 2026-12-09)
SOON    due 2026-12-23 DEMO-2026-0006 lab-date    R2 may run, and likely or critical
-&gt; exit 0

== feed not refreshed for two weeks (today 2026-12-23)
CANNOT DECIDE: KEV data is 14 days old -&gt; exit 2</div>
<p>Các dòng <code>-&gt; exit</code> là mã mà một cổng thật sẽ trả; bản demo chỉ in ra để chạy hết bốn tình huống. Đọc từng tình huống. Lượt đầu: lỗi KEV có hạn ba ngày, còn lỗi 9.8 mà không thấy đường gọi (<code>0002</code>) xuống PLANNED. Hôm sau <code>0002</code> xuất hiện trong KEV: mã của bạn không đổi một chữ mà nó nhảy lên NOW. Vì vậy ưu tiên phải được tính lại hằng ngày, không chỉ khi có commit.</p>
<p>Lượt ba: lỗi mới chưa có điểm EPSS được coi là "chưa biết", không phải bằng 0. Lượt bốn: danh mục KEV quá cũ thì chương trình từ chối kết luận (mã 2). Nếu nó lặng lẽ coi như "không có gì trong KEV", bạn sẽ có một hàng đợi đẹp và sai.</p>
<p><strong>Nếu chưa có bản vá thì sao?</strong> (như <code>0004</code>, <code>fix: null</code>). Hàng đợi vẫn giữ mục đó. Việc làm được: tắt tính năng dùng tới nó, không cho cổng ra internet, thay thư viện, hoặc ghi phiếu chấp nhận rủi ro có người ký và ngày hết hạn. Quy trình đó ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>.</p>

<h3>Chạy hằng ngày: so mã của bạn với KEV và EPSS</h3>
<p>Phần trên dùng dữ liệu bịa. Tệp <code>pri43/kev-check.mjs</code> đọc <em>đúng khuôn</em> tệp KEV và câu trả lời của API EPSS, nên dùng được với dữ liệu thật. Đầu vào thứ nhất là danh sách mã CVE của dự án, ví dụ lấy từ trường bí danh trong báo cáo máy quét. Phát hiện nào có cả mã GHSA lẫn mã CVE thì đưa mã CVE vào danh sách.</p>
<table><thead><tr><th>Mã thoát</th><th>Nghĩa</th><th>Màu job</th></tr></thead><tbody>
<tr><td>0</td><td>Mọi mã đều tra được, không mã nào trong KEV</td><td>xanh</td></tr>
<tr><td>1</td><td>Có ít nhất một mã trong KEV</td><td>đỏ</td></tr>
<tr><td>2</td><td>Không trúng KEV nhưng chưa kết luận được: dữ liệu hỏng, hoặc có mã không phải CVE</td><td>đỏ</td></tr>
</tbody></table>
<pre><code class="language-javascript">// kev-check.mjs &lt;ids.json&gt; &lt;kev.json&gt; &lt;epss.json&gt; — đọc ĐÚNG khuôn của tệp KEV và của API EPSS.
// Mã thoát: 0 mọi mã tra được, không mã nào trong KEV · 1 có mã trong KEV · 2 chưa kết luận được
import fs from 'node:fs';
const stop = (msg) =&gt; { console.log(&#96;CANNOT DECIDE: &#36;{msg}&#96;); process.exit(2); };
const read = (f) =&gt; { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return stop(&#96;cannot read &#36;{f}&#96;); } };

const [ids, kev, epss] = process.argv.slice(2, 5).map(read);
if (!Array.isArray(ids) || !ids.length) stop('empty id list');
if (!kev.vulnerabilities?.length) stop('KEV catalog is empty');
if (!((Date.now() - Date.parse(kev.dateReleased)) / 86400000 &lt;= 14)) stop(&#96;KEV catalog is stale (&#36;{kev.dateReleased})&#96;);
if (epss.status !== 'OK') stop('EPSS answer is not OK');
if (epss.total &gt; epss.data.length) stop('EPSS answer is paged, rows are missing');

const listed = new Map(kev.vulnerabilities.map((v) =&gt; [v.cveID, v]));
const scores = new Map(epss.data.map((r) =&gt; [r.cve, r]));   // epss và percentile là CHUỖI
let hits = 0, unknown = 0;
for (const id of ids) {
  // KEV và EPSS tra theo CVE: mã khác (GHSA-…) là CHƯA TRA ĐƯỢC, không phải "no"
  if (!String(id).startsWith('CVE-')) { unknown++; console.log(&#96;&#36;{id} kev=n/a epss=n/a&#96;); continue; }
  const k = listed.get(id), e = scores.get(id);
  if (k) hits++;
  console.log(&#96;&#36;{id} kev=&#36;{k ? &#96;yes due=&#36;{k.dueDate}&#96; : 'no'} &#96; +
    (e ? &#96;epss=&#36;{Number(e.epss).toFixed(3)} percentile=&#36;{Number(e.percentile).toFixed(3)}&#96; : 'epss=n/a'));
}
console.log(&#96;&#36;{hits} of &#36;{ids.length} in KEV&#96;);
if (unknown) console.log(&#96;WARNING: &#36;{unknown} id(s) are not CVE ids, assess them by hand&#96;);
process.exit(hits ? 1 : unknown ? 2 : 0);</code></pre>
<p>Ngưỡng "danh mục quá 14 ngày là cũ" trong script là lựa chọn của bài; chỉnh theo mức chịu rủi ro của đội.</p>
<p><code>pri43/07-check.mjs</code> thử nó với tệp mẫu: một danh sách bình thường, một danh sách chỉ có mã GHSA, và hai kiểu dữ liệu hỏng. Các mã <code>CVE-1900-…</code> và <code>GHSA-demo-…</code> là bịa (không CVE thật nào mang năm 1900), chỉ đúng hình dạng:</p>
<pre><code class="language-javascript">// Thử kev-check.mjs bằng tệp mẫu đúng khuôn (dữ liệu bịa: CVE-1900-*, GHSA-demo-*).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { KEV, DIR } from './data.mjs';
const script = fileURLToPath(new URL('./kev-check.mjs', import.meta.url));
fs.mkdirSync(DIR, { recursive: true });
const save = (f, o) =&gt; fs.writeFileSync(path.join(DIR, f), JSON.stringify(o));
const now = new Date().toISOString();
// Mã giả có dạng CVE (không CVE thật nào mang năm 1900): DEMO-2026-0001 -&gt; CVE-1900-0001
const fake = (id) =&gt; id.replace('DEMO-2026', 'CVE-1900');
const listed = KEV.vulnerabilities.map((v) =&gt; ({ ...v, cveID: fake(v.cveID) }));
save('ids.json', ['CVE-1900-0001', 'CVE-1900-0002', 'CVE-1900-0006']);
save('ids-ghsa.json', ['GHSA-demo-demo-demo']);
save('kev.json', { ...KEV, dateReleased: now, vulnerabilities: listed });
save('kev-old.json', { ...KEV, dateReleased: '2026-01-01T00:00:00Z' });
save('epss.json', { status: 'OK', total: 2, data: [
  { cve: 'CVE-1900-0001', epss: '0.410000000', percentile: '0.973000000' },
  { cve: 'CVE-1900-0002', epss: '0.020000000', percentile: '0.800000000' },
] });
console.log('MÔ PHỎNG đầu vào — tệp mẫu, không tải từ CISA/FIRST');
const runs = [['ids.json', 'kev.json'], ['ids-ghsa.json', 'kev.json'], ['ids.json', 'kev-old.json'], ['ids.json', 'missing.json']];
for (const [idsFile, kevFile] of runs) {
  console.log(&#96;&#92;n$ node kev-check.mjs &#36;{idsFile} &#36;{kevFile} epss.json&#96;);
  const r = spawnSync(process.execPath, [script, idsFile, kevFile, 'epss.json'], { cwd: DIR, encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;[exit &#36;{r.status}]&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG đầu vào — tệp mẫu, không tải từ CISA/FIRST

$ node kev-check.mjs ids.json kev.json epss.json
CVE-1900-0001 kev=yes due=2026-12-10 epss=0.410 percentile=0.973
CVE-1900-0002 kev=no epss=0.020 percentile=0.800
CVE-1900-0006 kev=no epss=n/a
1 of 3 in KEV
[exit 1]

$ node kev-check.mjs ids-ghsa.json kev.json epss.json
GHSA-demo-demo-demo kev=n/a epss=n/a
0 of 1 in KEV
WARNING: 1 id(s) are not CVE ids, assess them by hand
[exit 2]

$ node kev-check.mjs ids.json kev-old.json epss.json
CANNOT DECIDE: KEV catalog is stale (2026-01-01T00:00:00Z)
[exit 2]

$ node kev-check.mjs ids.json missing.json epss.json
CANNOT DECIDE: cannot read missing.json
[exit 2]</div>
<p>Workflow <code>.github/workflows/kev-watch.yml</code> chạy theo lịch. Trong kho của bạn, đặt <code>kev-check.mjs</code> và <code>cve-ids.json</code> vào thư mục <code>security/</code>:</p>
<pre><code class="language-yaml">name: kev-watch
on:
  schedule:
    - cron: '17 1 * * *' # mỗi ngày 01:17 UTC, không cần ai đẩy mã (có giới hạn, xem bài)
  workflow_dispatch:
permissions:
  contents: read
jobs:
  watch:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Download KEV and EPSS
        run: |
          set -euo pipefail
          ids=$(jq -r 'join(",")' security/cve-ids.json)
          test -n "$ids"
          curl -fsS --retry 3 -o kev.json &#92;
            https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json
          curl -fsS --retry 3 -o epss.json "https://api.first.org/data/v1/epss?cve=&#36;{ids}"
      - name: Compare with our CVE list
        run: node security/kev-check.mjs security/cve-ids.json kev.json epss.json</code></pre>
<div class="callout warn"><p><strong>Đặt lịch không phải là bảo đảm.</strong> Theo tài liệu GitHub: với kho <em>công khai</em>, workflow theo lịch tự bị tắt khi kho không có hoạt động nào trong 60 ngày. Lượt chạy theo lịch cũng có thể trễ khi GitHub Actions tải cao (đầu mỗi giờ là một lúc như vậy), tải đủ cao thì một số lượt đang xếp hàng có thể bị bỏ. Và nó chỉ chạy trên nhánh mặc định. Cách phòng: định kỳ mở tab Actions vào một ngày cố định, xem lượt chạy gần nhất là ngày nào, bị tắt thì bật lại. Người gác đã bị tắt không gửi dấu đỏ nào: im lặng không có nghĩa là "ổn".</p></div>
<p>Máy soạn đã soát cú pháp:</p>
<div class="out">js-yaml kev-watch.yml: top keys name, on, permissions, jobs
actionlint kev-watch.yml: no errors
shellcheck download step: no warnings</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không chạy trên GitHub, không tải dữ liệu thật) — trên máy bạn, cần thấy:</strong> job tải được hai tệp, in một dòng cho mỗi mã, và đỏ khi có mã nằm trong KEV (mã thoát 1) hoặc không tra được (mã thoát 2). <strong>Đạt khi</strong> bạn bấm chạy tay (<code>workflow_dispatch</code>) với danh sách <code>["CVE-2021-44228"]</code> và job đỏ vì bước so sánh, không phải vì bước tải.</p></div>
<p>API trả tối đa 100 dòng mỗi trang trong câu trả lời đã đọc, và tham số <code>cve</code> tối đa 2000 ký tự. Danh sách dài thì chia lô. Script từ chối kết luận khi thấy thiếu dòng.</p>

<h3>Góc kẻ xấu, và "nếu… thì sao"</h3>
<p>Kẻ tấn công không xếp hàng theo CVSS. Họ dùng thứ <em>dùng được</em>: lỗi đã có công cụ khai thác, trên hệ thống mở ra internet. Đội chỉ sửa "Critical" để lại đúng những lỗi điểm trung bình đang bị khai thác. Một đường khác là đánh vào chính hàng đợi: nếu cổng đọc ngưỡng và danh sách bỏ qua từ tệp nằm trong kho, một PR sửa <code>epssHigh</code> thành 1 là đủ làm im những mục chỉ dựa vào điểm EPSS. Hãy bắt người thứ hai duyệt các tệp chính sách. Chỉ thử tấn công trên app tự dựng ở 127.0.0.1 hoặc hệ thống bạn được phép.</p>
<ul>
<li><strong>Nếu EPSS của một lỗi nhảy từ thấp lên cao?</strong> Hàng đợi hằng ngày tự kéo nó lên. Đừng lưu kết quả phân loại như chân lý vĩnh viễn.</li>
<li><strong>Nếu mã không có CVE (chỉ có mã GHSA)?</strong> EPSS và KEV tra theo CVE, nên <code>kev-check.mjs</code> in <code>kev=n/a epss=n/a</code> và, nếu không mã nào khác trong KEV, thoát mã 2. <code>n/a</code> nghĩa là <em>chưa tra được</em>, không phải "không bị khai thác": đọc bản tư vấn và đánh giá tay. Chính sách dạy học <code>triage.mjs</code> không có bước kiểm này, hãy thêm vào trước khi cho nó ăn dữ liệu thật.</li>
<li><strong>Nếu phát hiện là gói độc (mã <code>MAL-</code>)?</strong> Không chấm điểm. Gỡ, và coi bí mật trên máy đã chạy nó là đã lộ.</li>
<li><strong>Nếu khách bắt "mọi High phải sửa trong N ngày"?</strong> Làm theo hợp đồng, và dùng bốn tín hiệu để xếp thứ tự <em>bên trong</em> yêu cầu đó.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chính sách được viết ra: tín hiệu nào đưa vào bậc nào, hạn mỗi bậc, ai được hạ bậc. Hạn là con số của đội hoặc của hợp đồng khách, không phải của bài này.</li>
<li>Cổng chặn merge chỉ cho bậc cao nhất; bậc còn lại tạo phiếu việc có người nhận. Xem lại cách chỉ chặn lỗi mới ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>.</li>
<li>Mỗi lần hạ bậc hoặc hoãn đều có lý do, người đứng tên, ngày hết hạn. Đó cũng là bằng chứng khi khách kiểm toán (ví dụ theo ISO 27001 hay SOC 2).</li>
<li><strong>Security champion</strong> (người trong đội dev nhận thêm vai trò đầu mối bảo mật) rà hàng đợi hằng tuần cùng trưởng nhóm.</li>
<li>Intern tuần đầu thường được giao đúng việc này: gom báo cáo, tra KEV và EPSS, tìm xem hàm lỗi được gọi ở đâu, đề xuất thứ tự. Gửi kèm lý do từng dòng, đừng chỉ gửi con số.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một danh sách ngắn là đủ</h3>
<p>cuongthai.com chạy Express và Next.js trên một VPS bằng Docker Compose; GitHub Actions chỉ chạy lint và typecheck, còn deploy bằng script chạy tay. Với một người vận hành và vài cảnh báo, chưa cần hệ thống chấm điểm: mở từng dòng, tra xem có trong KEV không, tìm hàm đó trong mã, rồi nâng phiên bản. Mất vài phút mỗi tuần.</p>
<p>Đáng đưa <code>kev-check.mjs</code> chạy theo lịch khi bạn không còn nhớ nổi mình đã hoãn gì, vì danh sách KEV đổi cả khi bạn không đẩy mã. Nhớ giới hạn ở trên: nếu kho công khai và im ắng 60 ngày, GitHub sẽ tắt lịch, nên hãy ghi vào lịch của mình việc xem tab Actions định kỳ. Đáng viết chính sách thành mã khi có nhiều dịch vụ, nhiều người, hoặc khách đòi bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern — "CVSS và EPSS khác nhau thế nào?"</strong> Mẫu: "CVSS đo mức nghiêm trọng của lỗi nếu bị khai thác. EPSS ước lượng xác suất lỗi bị khai thác trong 30 ngày tới." Đào sâu: vì sao không nhân hai số? Vì CVSS là thang xếp hạng, tích không có nghĩa. Lỗi hay gặp: nói EPSS là "CVSS bản mới".</p>
<p><strong>Fresher — "Lỗi 9.8 và lỗi 5.3 đang nằm trong KEV, sửa cái nào trước?"</strong> Mẫu: "Thường là cái trong KEV, vì đã có bằng chứng bị khai thác; tôi vẫn kiểm nó có ở production không, và xem cái 9.8 có mở ra internet không." Đào sâu: vì sao không chỉ nhìn điểm? Vì điểm không chứa thông tin đang bị khai thác hay không. Lỗi hay gặp: trả lời tuyệt đối mà không hỏi bối cảnh.</p>
<p><strong>1–2 năm — "Công cụ báo hàm lỗi không được gọi. Em đóng cảnh báo chứ?"</strong> Mẫu: "Tôi hạ ưu tiên, ghi bằng chứng và hạn xem lại, phân tích lại ở mỗi commit; không đóng vĩnh viễn." Đào sâu: vì sao phân tích tĩnh có thể sót? Lời gọi động, reflection, framework gọi ngược. Lỗi hay gặp: coi "không tìm thấy" là "không tồn tại".</p>
<p><strong>3+ năm — "Thiết kế việc xếp ưu tiên cho 20 dịch vụ."</strong> Mẫu: "Một nơi gom phát hiện; làm giàu bằng KEV, EPSS, phạm vi và mức phơi ra internet; luật viết thành mã có người duyệt; tính lại hằng ngày; dữ liệu nguồn hỏng thì báo đỏ; đo thời gian vá theo bậc." Đào sâu: vì sao phải đo? Để biết ngưỡng có tạo ra nhiều việc hơn sức đội không. Lỗi hay gặp: chỉ kể tên công cụ, không nói ai sở hữu và ai được ngoại lệ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu các tệp vào <code>pri43/</code>, chạy <code>01</code> đến <code>05</code> và <code>07</code> (<code>06</code> cần <code>jq</code>). Đoán thứ tự trước khi chạy <code>05</code>.</li>
<li>Trong <code>pri43/data.mjs</code>, sửa <code>routes/report.mjs</code>: import thêm <code>importTemplate</code> từ <code>lab-pdf</code> và gọi <code>importTemplate('x')</code> trong <code>report</code>. Chạy lại <code>03</code> và <code>05</code>.</li>
<li>Trong <code>routes/settings.mjs</code> (cũng nằm trong <code>data.mjs</code>), đổi <code>merge[strategy](</code> thành <code>merge.shallow(</code>. Chạy lại và xem <code>DEMO-2026-0003</code> đổi bậc.</li>
<li>Viết ba câu gửi trưởng nhóm: mục nào làm trước, bằng chứng gì, điều gì bạn chưa biết.</li>
</ol>
<p><strong>Đạt khi:</strong> sau bước 2, <code>03</code> in <code>DEMO-2026-0002</code> là <code>REACHABLE</code> kèm đường đi qua <code>importTemplate</code> và <code>05</code> xếp nó vào <code>SOON</code>; sau bước 3, <code>0003</code> là <code>NO PATH FOUND</code> và nằm ở <code>PLANNED</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CVSS vector (chuỗi chỉ số chấm điểm)</span><span class="v">Cho biết vì sao ra con số đó: đường tấn công, quyền cần có, tác động.</span></div>
<div class="kv"><span class="k">EPSS (xác suất bị khai thác)</span><span class="v">Ước lượng khả năng bị khai thác trong 30 ngày tới, từ 0 đến 1.</span></div>
<div class="kv"><span class="k">Percentile (phân vị)</span><span class="v">Vị trí của điểm so với các lỗi khác, không phải xác suất.</span></div>
<div class="kv"><span class="k">KEV (danh mục lỗi đang bị khai thác)</span><span class="v">Danh sách của CISA các CVE đã có bằng chứng khai thác.</span></div>
<div class="kv"><span class="k">Reachability (khả năng chạy tới)</span><span class="v">Có đường nào từ app của bạn tới đoạn mã lỗi không.</span></div>
<div class="kv"><span class="k">Call graph (đồ thị lời gọi)</span><span class="v">Bản đồ hàm nào gọi hàm nào.</span></div>
<div class="kv"><span class="k">Triage (phân loại, xếp thứ tự)</span><span class="v">Quyết định mục nào làm ngay, mục nào đợi, và ghi lý do.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CVSS nói "nặng cỡ nào", không nói "bạn đang nguy hiểm cỡ nào"; luôn đọc vector.</li>
<li>EPSS là xác suất trong 30 ngày tới, đổi mỗi ngày, không có ngưỡng chung và không thay cho đánh giá tác động.</li>
<li>KEV + production thì lên đầu (công cụ dev thì cân theo bí mật trên máy chạy nó); không có trong KEV không phải giấy chứng nhận an toàn.</li>
<li>"Không tìm thấy đường gọi" dùng để hạ ưu tiên có ghi chép, không dùng để xoá cảnh báo.</li>
<li>Chính sách là mã có người duyệt, tính lại hằng ngày, và đỏ khi dữ liệu nguồn hỏng.</li>
</ul>

<a class="link-card" href="https://www.first.org/cvss/v4-0/specification-document" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CVSS v4.0 Specification (FIRST)</span><span class="lc-sub">Bốn nhóm chỉ số, cách ghi tên điểm và thang mức độ.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/faq" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">EPSS FAQ (FIRST)</span><span class="lc-sub">Xác suất và phân vị, chuyện ngưỡng, những gì EPSS không đo.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/using-epss" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Using EPSS (FIRST)</span><span class="lc-sub">Cách dùng cùng KEV và vì sao không nhân với CVSS.</span></span>
</a>
<a class="link-card" href="https://github.com/cisagov/kev-data" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">cisagov/kev-data</span><span class="lc-sub">Bản sao dữ liệu danh mục KEV (JSON, CSV, schema) do CISA đăng.</span></span>
</a>
<a class="link-card" href="https://pkg.go.dev/golang.org/x/vuln/cmd/govulncheck" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">govulncheck</span><span class="lc-sub">Một công cụ reachability tự ghi rõ giới hạn của mình, đáng đọc để hiểu giới hạn chung.</span></span>
</a>
<p>Đọc thêm: CVSS khi mô hình hoá mối đe doạ sẽ học kỹ ở <a href="/courses/threat-modeling/learn?lessonSlug=tm-7-3-cvss">Threat modeling 7.3</a>.</p>
</div>
`,
    },
    {
      title: "4.4 — Automated updates at scale: Renovate and Dependabot grouping|||4.4 — Cập nhật tự động quy mô lớn: gom nhóm với Renovate và Dependabot",
      slug: "dso-4-4-cap-nhat",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom PR cập nhật theo rủi ro, tự merge bản vá chỉ khi có test chặn thật, đặt độ trễ phát hành và lịch cập nhật với Dependabot và Renovate.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Automated dependency updates</span>
<h2>Automated updates only help when they are quiet, delayed in the right place and blocked by real tests</h2>
<p class="lead">A bot opens pull requests (PRs) very fast; people read them slowly. This lesson answers how to group PRs, which ones may be merged automatically, how many days to wait before accepting a new release, and how to schedule it all. You will be able to write <code>dependabot.yml</code>, <code>renovate.json</code> and an auto-merge workflow that does not open the door too wide.</p>

<h3>What you already know, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Web Security 8.3</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>: Dependabot has <em>security updates</em> (a PR fixing an alerted vulnerability) and <em>version updates</em> (scheduled PRs to newer releases, vulnerable or not).</p></div>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Lesson 4.1</a> built a policy gate and tried a harmless malicious package. Here the concern is <strong>scale</strong>: many packages, many weeks, few people.</p>
<p><strong>Semver</strong> (semantic versioning) in three sentences. A version reads <code>MAJOR.MINOR.PATCH</code>: patch fixes bugs, minor adds backward-compatible features, major may break compatibility. It is <em>the author's promise</em>, not something a machine guarantees (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2</a>).</p>
<div class="callout warn"><p><strong>The <code>0.y.z</code> exception.</strong> Under semver, while the first number is 0, <em>anything may change at any time</em>: <code>0.4.2 → 0.5.0</code>, and even <code>0.4.2 → 0.4.3</code>, are allowed to break you. Tools still label them minor and patch, so they slip into auto-merge groups unless you stop them. The auto-merge and Renovate sections below show how.</p></div>
<p>An everyday picture: updating dependencies is like shopping for a canteen kitchen. Buying one spring onion at a time means receiving deliveries all day. One weekly trip is easier. But meat is still checked piece by piece, and a batch that arrived this morning is better tried by someone else first.</p>

<h3>Map: the doors a new release walks through</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Door 1</span><span class="lz-t">Old enough</span><span class="lz-d">Cooldown: a just-published release is not proposed yet.</span></div>
<div class="lz-step"><span class="lz-k">Door 2</span><span class="lz-t">On schedule</span><span class="lz-d">The bot opens PRs when someone is around.</span></div>
<div class="lz-step"><span class="lz-k">Door 3</span><span class="lz-t">Grouped</span><span class="lz-d">Several small similar updates become one PR.</span></div>
<div class="lz-step"><span class="lz-k">Door 4</span><span class="lz-t">Required checks</span><span class="lz-d">Tests, lint and scans run on the PR; red stops it.</span></div>
<div class="lz-step"><span class="lz-k">Door 5</span><span class="lz-t">Person or machine merges</span><span class="lz-d">Low risk merges itself; the rest waits for review.</span></div>
</div>
<p>Security fixes take the <strong>priority lane</strong>: doors 1 and 2 should not hold them. How to rank urgency was covered in <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a>.</p>

<h3>The practice bench: invented data, real rules</h3>
<p>The authoring machine has no GitHub repository for Dependabot to run against, and no Renovate. So this lesson uses <strong>simulations</strong>: Node programs read the very configuration files you would commit, then apply rules taken from the official documentation. The <code>lab-*</code> packages, versions and "ages" (days since publication) are invented.</p>
<p>You need Node 22 or later and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Make an empty folder, run <code>npm install js-yaml@4.2.0</code>, then save this lesson's files there. Type every command in that folder. Output was captured on the authoring machine (macOS arm64, Node 26.8.1); some program messages are in Vietnamese, and "MÔ PHỎNG" means SIMULATION.</p>
<p>File <code>updates.json</code>: ten packages with newer releases. Each pair is [version, age in days]:</p>
<pre><code class="language-json">{
  "_note": "INVENTED data for the lesson: the lab-* packages, versions and ages are not real.",
  "updates": [
    { "name": "lab-http",   "type": "production",  "from": "4.2.0", "versions": [["4.2.1", 21], ["4.2.2", 1]] },
    { "name": "lab-log",    "type": "production",  "from": "9.1.0", "versions": [["9.2.0", 12]] },
    { "name": "lab-orm",    "type": "production",  "from": "5.8.0", "versions": [["6.0.0", 40]] },
    { "name": "lab-redis",  "type": "production",  "from": "4.6.1", "versions": [["4.6.2", 9], ["4.7.0", 2]] },
    { "name": "lab-zod",    "type": "production",  "from": "3.22.0", "versions": [["3.22.1", 30]] },
    { "name": "types-node", "type": "development", "from": "22.1.0", "versions": [["22.5.0", 15]] },
    { "name": "types-express", "type": "development", "from": "4.17.1", "versions": [["4.17.3", 50]] },
    { "name": "lint-core",  "type": "development", "from": "9.0.0", "versions": [["9.4.0", 6]] },
    { "name": "lint-ts",    "type": "development", "from": "8.0.0", "versions": [["8.3.0", 5]] },
    { "name": "test-runner", "type": "development", "from": "2.0.0", "versions": [["2.0.4", 11], ["3.0.0", 20]] }
  ]
}</code></pre>

<h3>Grouping: from ten PRs to something readable</h3>
<p>A <strong>group</strong> is a rule saying "packages matching these conditions share one PR". File <code>dependabot.yml</code> (in a real repository it lives at <code>.github/dependabot.yml</code>):</p>
<pre><code class="language-yaml"># .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
      day: monday
      time: "08:00"
      timezone: Asia/Ho_Chi_Minh
    open-pull-requests-limit: 5
    cooldown:
      default-days: 7
      semver-major-days: 30
    groups:
      types:
        patterns: ["types-*"]
      dev-tools:
        dependency-type: development
        update-types: [minor, patch]
      prod-patch:
        dependency-type: production
        update-types: [patch]

  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
    groups:
      actions:
        patterns: ["*"]</code></pre>
<div class="callout warn"><p><code>types-*</code> matches only this lesson's <strong>invented data</strong>. Real type packages on npm are named like <code>@types/node</code> and <code>@types/express</code>, so if you copy the sample into a Node project, group <code>types</code> matches nothing. In a real project write <code>patterns: ["@types/*"]</code>.</p></div>
<table><thead><tr><th>Key</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>patterns</code></td><td>Match by package name; <code>*</code> is allowed.</td></tr>
<tr><td><code>dependency-type</code></td><td><code>production</code> (runs for real) or <code>development</code> (build time only).</td></tr>
<tr><td><code>update-types</code></td><td>Limit the size of the jump: <code>patch</code>, <code>minor</code>, <code>major</code>.</td></tr>
<tr><td><code>open-pull-requests-limit</code></td><td>Cap on open version-update PRs; default 5. Security PRs have their own cap.</td></tr>
</tbody></table>
<p>The most important rule: a dependency matching several groups <strong>goes into the first group it matches</strong>. One matching no group gets its own PR. The simulator:</p>
<pre><code class="language-javascript">// plan.mjs — SIMULATION of how dependabot.yml splits new releases into pull requests.
// Usage: node plan.mjs dependabot.yml updates.json [--no-groups] [--no-cooldown]
import fs from 'node:fs';
import yaml from 'js-yaml';

const [cfgFile, dataFile, ...flags] = process.argv.slice(2);
const entry = yaml.load(fs.readFileSync(cfgFile, 'utf8')).updates.find((u) =&gt; u['package-ecosystem'] === 'npm');
const { updates } = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const groups = flags.includes('--no-groups') ? {} : entry.groups ?? {};
const cool = flags.includes('--no-cooldown') ? { 'default-days': 0 } : entry.cooldown ?? { 'default-days': 3 };
const limit = entry['open-pull-requests-limit'] ?? 5;

const level = (a, b) =&gt; {
  const [x, y] = [a, b].map((v) =&gt; v.split('.').map(Number));
  return x[0] !== y[0] ? 'major' : x[1] !== y[1] ? 'minor' : 'patch';
};
const waitDays = (lv) =&gt; cool[&#96;semver-&#36;{lv}-days&#96;] ?? cool['default-days'] ?? 3;
const like = (pattern, name) =&gt; new RegExp(&#96;^&#36;{pattern.replaceAll('*', '.*')}$&#96;).test(name);

const picked = [], held = [];
for (const u of updates) {
  const old = u.versions.filter(([v, age]) =&gt; age &gt;= waitDays(level(u.from, v)));
  const young = u.versions.filter((v) =&gt; !old.includes(v));
  for (const [v, age] of young) held.push(&#96;&#36;{u.name} &#36;{v} (&#36;{age}d &lt; &#36;{waitDays(level(u.from, v))}d)&#96;);
  if (!old.length) continue;
  const to = old.map(([v]) =&gt; v).sort((a, b) =&gt; a.localeCompare(b, 'en', { numeric: true })).at(-1);
  picked.push({ ...u, to, level: level(u.from, to) });
}

const prs = new Map();
for (const u of picked) {
  const hit = Object.entries(groups).find(([, g]) =&gt;        // the FIRST matching group wins
    (!g.patterns || g.patterns.some((p) =&gt; like(p, u.name))) &amp;&amp;
    (!g['dependency-type'] || g['dependency-type'] === u.type) &amp;&amp;
    (!g['update-types'] || g['update-types'].includes(u.level)));
  const key = hit ? &#96;group:&#36;{hit[0]}&#96; : &#96;single:&#36;{u.name}&#96;;
  prs.set(key, [...(prs.get(key) ?? []), &#96;&#36;{u.name} &#36;{u.from}-&gt;&#36;{u.to} [&#36;{u.level}]&#96;]);
}

console.log('MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference');
const all = [...prs];
console.log(&#96;PRs wanted: &#36;{all.length}, opened now (limit &#36;{limit}): &#36;{Math.min(all.length, limit)}&#96;);
all.forEach(([key, items], i) =&gt; {
  console.log(&#96;&#36;{i &lt; limit ? 'OPEN ' : 'QUEUE'} &#36;{key}&#96;);
  for (const line of items) console.log(&#96;        &#36;{line}&#96;);
});
console.log(&#96;held by cooldown: &#36;{held.length ? held.join('; ') : 'none'}&#96;);</code></pre>
<p>It also assumes two things this lesson could not check on real GitHub: PRs over the cap queue in file order, and when the newest release is too young the highest old-enough one is taken. Start with <em>no</em> grouping and no waiting:</p>
<pre><code class="language-bash">node plan.mjs dependabot.yml updates.json --no-groups --no-cooldown</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference
PRs wanted: 10, opened now (limit 5): 5
OPEN  single:lab-http
        lab-http 4.2.0-&gt;4.2.2 [patch]
OPEN  single:lab-log
        lab-log 9.1.0-&gt;9.2.0 [minor]
OPEN  single:lab-orm
        lab-orm 5.8.0-&gt;6.0.0 [major]
OPEN  single:lab-redis
        lab-redis 4.6.1-&gt;4.7.0 [minor]
OPEN  single:lab-zod
        lab-zod 3.22.0-&gt;3.22.1 [patch]
QUEUE single:types-node
        types-node 22.1.0-&gt;22.5.0 [minor]
QUEUE single:types-express
        types-express 4.17.1-&gt;4.17.3 [patch]
QUEUE single:lint-core
        lint-core 9.0.0-&gt;9.4.0 [minor]
QUEUE single:lint-ts
        lint-ts 8.0.0-&gt;8.3.0 [minor]
QUEUE single:test-runner
        test-runner 2.0.0-&gt;3.0.0 [major]
held by cooldown: none</div>
<p>Ten proposals, only five PRs opened, five waiting. The major release of <code>lab-orm</code> sits among one-line patches. A reviewer can easily click through them all without reading. Now turn grouping on:</p>
<pre><code class="language-bash">node plan.mjs dependabot.yml updates.json --no-cooldown</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference
PRs wanted: 7, opened now (limit 5): 5
OPEN  group:prod-patch
        lab-http 4.2.0-&gt;4.2.2 [patch]
        lab-zod 3.22.0-&gt;3.22.1 [patch]
OPEN  single:lab-log
        lab-log 9.1.0-&gt;9.2.0 [minor]
OPEN  single:lab-orm
        lab-orm 5.8.0-&gt;6.0.0 [major]
OPEN  single:lab-redis
        lab-redis 4.6.1-&gt;4.7.0 [minor]
OPEN  group:types
        types-node 22.1.0-&gt;22.5.0 [minor]
        types-express 4.17.1-&gt;4.17.3 [patch]
QUEUE group:dev-tools
        lint-core 9.0.0-&gt;9.4.0 [minor]
        lint-ts 8.0.0-&gt;8.3.0 [minor]
QUEUE single:test-runner
        test-runner 2.0.0-&gt;3.0.0 [major]
held by cooldown: none</div>
<p>Seven. Groups <code>types</code> and <code>dev-tools</code> stay apart because <code>types</code> comes first. <code>test-runner</code> jumps a major, so <code>dev-tools</code> (minor and patch only) does not take it. That is what we want: <strong>the major stands alone</strong>. Note that group <code>types</code> declares no <code>update-types</code>, so it can still contain a major; the auto-merge layer below has to stop that case.</p>
<div class="callout warn"><p>Bigger groups mean fewer PRs, but one broken package turns the whole group red and you must hunt for the culprit. Group by <em>the same way of checking</em> (dev tools, TypeScript types, production patches), never "everything in one". In <code>dependabot.yml</code> a group applies to version updates by default; to group security PRs too, declare <code>applies-to: security-updates</code>.</p></div>
<p>A rough estimate with assumptions you should replace: 10 minutes of reading per PR. Ten PRs are 100 minutes a week, five are 50. Your team's real figure will differ.</p>

<h3>Release delay: let someone else step on the mine first</h3>
<p><strong>Cooldown</strong> (Dependabot) and <strong>minimumReleaseAge</strong> (Renovate) are one idea: a release must be "old enough" before it is proposed. Like not buying a new phone on launch day, but waiting to see who complains.</p>
<p>Why does it help? A release with injected malicious code is mostly dangerous between publication and the moment it is found and removed. A real case: according to PyPI, <strong>Ultralytics</strong> versions 8.3.41, 8.3.42, 8.3.45 and 8.3.46 (December 2024) were affected and removed. The simulation below uses no incident's numbers; every day count is an assumption:</p>
<pre><code class="language-javascript">// SIMULATION: which malicious releases a cooldown shields you from. Day counts are ASSUMPTIONS.
const removedAfter = [0.2, 2, 5, 20];          // malicious release found and removed after this many days
const cooldowns = [0, 3, 7, 14];

console.log('MÔ PHỎNG — giả định: bot chạy mỗi ngày, gỡ xong thì không ai lấy được bản độc nữa');
console.log('cooldown | ' + removedAfter.map((d) =&gt; &#96;removed@&#36;{d}d&#96;.padEnd(12)).join('| '));
for (const c of cooldowns) {
  const cells = removedAfter.map((d) =&gt; (c &gt;= d ? 'skipped' : 'EXPOSED').padEnd(12));
  console.log(&#96;&#36;{String(c + 'd').padEnd(8)} | &#36;{cells.join('| ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 02-cooldown.mjs</code></pre>
<div class="out">MÔ PHỎNG — giả định: bot chạy mỗi ngày, gỡ xong thì không ai lấy được bản độc nữa
cooldown | removed@0.2d| removed@2d  | removed@5d  | removed@20d 
0d       | EXPOSED     | EXPOSED     | EXPOSED     | EXPOSED     
3d       | skipped     | skipped     | EXPOSED     | EXPOSED     
7d       | skipped     | skipped     | skipped     | EXPOSED     
14d      | skipped     | skipped     | skipped     | EXPOSED     </div>
<p>Read by column: waiting 7 days dodges everything removed within 7 days. The last column is the lesson: <strong>a malicious release that stays quiet for 20 days still gets you after a 14-day wait</strong>. The xz/liblzma backdoor (CVE-2024-3094) was found because one person noticed SSH logins using unusual CPU, not because a waiting period expired.</p>
<p>Run the planner again with the cooldown from the file (7 days, 30 for majors):</p>
<pre><code class="language-bash">node plan.mjs dependabot.yml updates.json</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference
PRs wanted: 5, opened now (limit 5): 5
OPEN  group:prod-patch
        lab-http 4.2.0-&gt;4.2.1 [patch]
        lab-redis 4.6.1-&gt;4.6.2 [patch]
        lab-zod 3.22.0-&gt;3.22.1 [patch]
OPEN  single:lab-log
        lab-log 9.1.0-&gt;9.2.0 [minor]
OPEN  single:lab-orm
        lab-orm 5.8.0-&gt;6.0.0 [major]
OPEN  group:types
        types-node 22.1.0-&gt;22.5.0 [minor]
        types-express 4.17.1-&gt;4.17.3 [patch]
OPEN  group:dev-tools
        test-runner 2.0.0-&gt;2.0.4 [patch]
held by cooldown: lab-http 4.2.2 (1d &lt; 7d); lab-redis 4.7.0 (2d &lt; 7d); lint-core 9.4.0 (6d &lt; 7d); lint-ts 8.3.0 (5d &lt; 7d); test-runner 3.0.0 (20d &lt; 30d)</div>
<p><code>lab-http 4.2.2</code>, one day old, is held; the PR proposes the old-enough <code>4.2.1</code>. Five PRs remain, exactly the cap.</p>
<ul>
<li>Dependabot's cooldown <strong>applies to version updates only</strong>; it does not hold security PRs back. With nothing declared, the documentation states a default of 3 days.</li>
<li>In Renovate, the default <code>vulnerabilityAlerts</code> settings set <code>minimumReleaseAge</code> to <code>null</code> and ignore <code>schedule</code>, so security fixes do not queue.</li>
<li>Renovate's documentation gives another reason to wait at least 3 days on npm: a package younger than 72 hours can still be unpublished from the registry, and the version you just pinned would vanish.</li>
<li>A bot's cooldown does not stop a person typing <code>npm install pkg@latest</code> locally. That layer is npm's <code>min-release-age</code>, tried in lesson 4.1.</li>
</ul>
<h4>A limit: transitive dependencies are not fully covered</h4>
<p>A <strong>transitive dependency</strong> is a package pulled in by one of your packages. Cooldown and <code>minimumReleaseAge</code> look at the age of <em>the release being proposed</em>; they do not guarantee that every child package newly written into the lockfile is old enough too. Renovate's documentation says Renovate does not manage transitive dependencies and leaves them to the package manager; Dependabot's cooldown documentation promises nothing about them. A hypothetical case:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bot checks</span><span class="lz-t">lab-http 4.2.1</span><span class="lz-d">21 days old, passes the 7-day cooldown.</span></div>
<div class="lz-step"><span class="lz-k">npm resolves</span><span class="lz-t">A child comes along</span><span class="lz-d">4.2.1 needs a package you never listed in <code>package.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lockfile records</span><span class="lz-t">A child 1 day old</span><span class="lz-d">With no other layer, it rides along in the "old enough" PR.</span></div>
</div>
<p>Two layers make up for this. One: set npm's <code>min-release-age</code> (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">lesson 4.1</a>) in <strong>the environment that creates or updates the lockfile</strong>, for example a line <code>min-release-age=7</code> in the project's <code>.npmrc</code>, because it applies while npm builds the dependency tree. Do not assume the bot reads this setting: check on a real PR. <code>npm ci</code> installs exactly what the lockfile already says, so setting it only at that step is too late. Two: <strong>read the lockfile diff</strong>, looking for unfamiliar package names and version changes you did not expect. This matters even more for <code>lockFileMaintenance</code> PRs, which refresh the whole tree.</p>

<h3>Auto-merge: the machine is only as smart as your tests</h3>
<p><strong>Auto-merge</strong> means a PR is merged into the main branch once required checks are green, with nobody clicking. "Green" only says that what is <em>tested</em> still works. The next program builds a temporary git repository. LabFlow's "library" for late equipment fees moves to patch 1.4.1, but quietly changes rounding from up to down:</p>
<pre><code class="language-javascript">// REAL run with git + node:test: a "patch" changes behaviour, two test suites react differently.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = 'tmp-gate';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/vendor&#96;, { recursive: true });
const write = (f, s) =&gt; fs.writeFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, s);
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { cwd: dir, encoding: 'utf8' });

// fake "library": fee for returning equipment late
const lib = (version, round) =&gt; &#96;export const version = '&#36;{version}';
export const lateFee = (hours) =&gt; Math.&#36;{round}(hours / 24) * 5000;
&#96;;
write('package.json', '{ "type": "module" }&#92;n');
write('vendor/fee.js', lib('1.4.0', 'ceil'));
write('smoke.test.js', &#96;import test from 'node:test';
import assert from 'node:assert';
import { lateFee } from './vendor/fee.js';
test('lateFee exists', () =&gt; assert.equal(typeof lateFee, 'function'));
&#96;);
write('behaviour.test.js', &#96;import test from 'node:test';
import assert from 'node:assert';
import { lateFee } from './vendor/fee.js';
test('25 hours late counts as 2 days', () =&gt; assert.equal(lateFee(25), 10000));
&#96;);
git('init', '-q', '-b', 'main'); git('add', '.'); git('commit', '-qm', 'app with fee 1.4.0');

for (const suite of [['smoke.test.js'], ['smoke.test.js', 'behaviour.test.js']]) {
  git('checkout', '-q', '-B', 'deps/fee-1.4.1', 'main');
  write('vendor/fee.js', lib('1.4.1', 'floor'));            // the "patch" changes the rounding
  git('commit', '-qam', 'bump fee 1.4.0 -&gt; 1.4.1');
  const r = spawnSync('node', ['--test', '--test-reporter=tap', ...suite], { cwd: dir, encoding: 'utf8' });
  const count = r.stdout.split('&#92;n').filter((l) =&gt; /^# (pass|fail) /.test(l));
  console.log(&#96;required check: node --test &#36;{suite.join(' ')}&#96;);
  console.log(&#96;  &#36;{count.join('  ')}  exit &#36;{r.status}&#96;);
  git('checkout', '-q', 'main');
  if (r.status === 0) {
    git('merge', '-q', '--ff-only', 'deps/fee-1.4.1');
    const { lateFee, version } = await import(&#96;./&#36;{dir}/vendor/fee.js&#96;);
    console.log(&#96;  AUTO-MERGED. main now has &#36;{version}: lateFee(25) = &#36;{lateFee(25)}&#96;);
    git('reset', '-q', '--hard', 'HEAD~1');
  } else {
    console.log(&#96;  BLOCKED. &#36;{git('log', '--oneline', 'main').trim().split('&#92;n').length} commit on main, a person must look&#96;);
  }
}
fs.rmSync(dir, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node 03-test-gate.mjs</code></pre>
<div class="out">required check: node --test smoke.test.js
  # pass 1  # fail 0  exit 0
  AUTO-MERGED. main now has 1.4.1: lateFee(25) = 5000
required check: node --test smoke.test.js behaviour.test.js
  # pass 1  # fail 1  exit 1
  BLOCKED. 1 commit on main, a person must look</div>
<p><code>git</code> and <code>node:test</code> really run here; the "auto-merge gate" is a few simulated <code>if</code> lines. The first suite only asks "is the function still there", so the wrong release goes straight into <code>main</code>: 25 hours late is billed as one day. The second suite checks <em>behaviour</em> and stops it. Before enabling auto-merge ask: <strong>if this library changed behaviour, which of my tests would go red?</strong> No answer means not yet.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling auto-merge while the main branch requires no check at all.</strong> <code>gh pr merge --auto</code> waits for <em>required</em> conditions; with none there is nothing to wait for. Renovate's documentation warns plainly: with no required status check and platform auto-merge, GitHub might merge PRs with failing tests. Avoid it by turning on <em>Require status checks to pass</em> for the main branch, selecting the right test job names, then proving it with a PR you made red on purpose.</p></div>

<h3>An auto-merge workflow for Dependabot</h3>
<p><code>dependabot.yml</code> has no "merge it yourself" switch. GitHub's documented approach is a workflow that uses the <code>dependabot/fetch-metadata</code> action to learn the PR's group and jump size, then calls <code>gh pr merge --auto</code>.</p>
<pre><code class="language-yaml">name: dependabot-automerge
on: pull_request
permissions: {}
jobs:
  automerge:
    if: &gt;-
      github.event.pull_request.user.login == 'dependabot[bot]' &amp;&amp;
      github.actor == 'dependabot[bot]' &amp;&amp;
      github.repository == 'your-org/labflow'
    runs-on: ubuntu-24.04
    permissions:
      contents: write
      pull-requests: write
    steps:
      # no checkout, no npm ci: a job with write access never runs the PR's code
      - id: meta
        uses: dependabot/fetch-metadata@25dd0e34f4fe68f24cc83900b1fe3fe149efef98 # v3.1.0
      - name: Ask GitHub to merge once the required checks pass
        if: &gt;-
          (steps.meta.outputs.dependency-group == 'prod-patch' &amp;&amp;
           steps.meta.outputs.update-type == 'version-update:semver-patch') ||
          ((steps.meta.outputs.dependency-group == 'types' ||
            steps.meta.outputs.dependency-group == 'dev-tools') &amp;&amp;
           (steps.meta.outputs.update-type == 'version-update:semver-patch' ||
            steps.meta.outputs.update-type == 'version-update:semver-minor'))
        run: gh pr merge --auto --squash "$PR_URL"
        env:
          PR_URL: &#36;{{ github.event.pull_request.html_url }}
          GH_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Job-level if</span><span class="lz-v">Only PRs opened by <code>dependabot[bot]</code>, where this event was also caused by it (<code>github.actor</code>), in your repository (change <code>your-org/labflow</code>).</span></div>
<div class="lz-layer"><span class="lz-k">permissions</span><span class="lz-v">A Dependabot-triggered workflow gets a read-only <code>GITHUB_TOKEN</code> by default; request exactly two write scopes, for this job only.</span></div>
<div class="lz-layer"><span class="lz-k">No PR code</span><span class="lz-v">A job with write access does no checkout and no <code>npm ci</code>. Tests live in another, read-only workflow.</span></div>
<div class="lz-layer"><span class="lz-k">Pinned SHA</span><span class="lz-v">The action is pinned to a full commit hash (v3.1.0).</span></div>
<div class="lz-layer"><span class="lz-k">Allow list</span><span class="lz-v">List what MAY merge itself; everything else waits for a person.</span></div>
</div>
<p>For a grouped PR, <code>update-type</code> is the <strong>highest jump</strong> in the PR and <code>dependency-group</code> is the group name. This program reads the real <code>if</code> expression from the YAML and tries eight cases:</p>
<pre><code class="language-javascript">// decide.mjs — SIMULATION: reads the real "if" expression of the merge step and evaluates it.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const expr = wf.jobs.automerge.steps.at(-1).if;
const js = expr.replace(/steps&#92;.meta&#92;.outputs&#92;.([a-z-]+)/g, "o['$1']");
const allow = new Function('o', &#96;return &#36;{js};&#96;);        // only run it on YOUR OWN file

const cases = [
  ['prod-patch', 'patch'], ['prod-patch', 'minor'], ['types', 'minor'], ['types', 'major'],
  ['dev-tools', 'patch'], ['actions', 'patch'], ['', 'patch'], ['dev-tools', ''],
];
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — chỉ tính ==, &amp;&amp;, || của biểu thức');
for (const [group, level] of cases) {
  const o = { 'dependency-group': group, 'update-type': level &amp;&amp; &#96;version-update:semver-&#36;{level}&#96; };
  console.log(&#96;group=&#36;{(group || '(none)').padEnd(11)} update=&#36;{(level || '(unknown)').padEnd(9)} -&gt; &#36;{allow(o) ? 'AUTO-MERGE' : 'human review'}&#96;);
}</code></pre>
<pre><code class="language-bash">node decide.mjs dependabot-automerge.yml</code></pre>
<div class="out">$ node decide.mjs dependabot-automerge.yml
MÔ PHỎNG (không phải GitHub Actions thật) — chỉ tính ==, &amp;&amp;, || của biểu thức
group=prod-patch  update=patch     -&gt; AUTO-MERGE
group=prod-patch  update=minor     -&gt; human review
group=types       update=minor     -&gt; AUTO-MERGE
group=types       update=major     -&gt; human review
group=dev-tools   update=patch     -&gt; AUTO-MERGE
group=actions     update=patch     -&gt; human review
group=(none)      update=patch     -&gt; human review
group=dev-tools   update=(unknown) -&gt; human review</div>
<p>Note the last line: an unknown jump waits for a person. Had we written "anything but major" (<code>!= ... semver-major</code>), an empty value would also be "not major" and slip through. That is <strong>fail open</strong>; we want <strong>fail closed</strong> (when unsure, stay shut).</p>
<p><strong>Keeping <code>0.x</code> packages out with Dependabot.</strong> The <code>if</code> expression above looks only at the group name and jump size, so a dev tool going from <code>0.4</code> to <code>0.5</code> still comes out as <code>AUTO-MERGE</code>. List your <code>0.x</code> packages under <code>exclude-patterns</code> in <em>every</em> auto-merged group (<code>types</code>, <code>dev-tools</code>, <code>prod-patch</code>), for example <code>exclude-patterns: ["lab-chart"]</code>. Such a package then gets its own PR with no group name, so it waits for a person. The list is maintained by hand: whenever you add a dependency, check whether it is still on <code>0.x</code>.</p>
<p>Check the syntax of all three configuration files before pushing (<code>renovate.json</code> appears in the next section). <code>actionlint</code> prints nothing when clean:</p>
<pre><code class="language-javascript">// check.mjs — syntax check of the three configuration files before pushing.
import fs from 'node:fs';
import yaml from 'js-yaml';

for (const f of ['dependabot.yml', 'dependabot-automerge.yml']) {
  console.log(&#96;&#36;{f}: &#36;{Object.keys(yaml.load(fs.readFileSync(f, 'utf8'))).join(', ')}&#96;);
}
console.log(&#96;renovate.json: &#36;{Object.keys(JSON.parse(fs.readFileSync('renovate.json', 'utf8'))).join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node check.mjs
actionlint dependabot-automerge.yml</code></pre>
<div class="out">$ node check.mjs
dependabot.yml: version, updates
dependabot-automerge.yml: name, on, permissions, jobs
renovate.json: $schema, extends, timezone, schedule, prConcurrentLimit, minimumReleaseAge, internalChecksFilter, packageRules, vulnerabilityAlerts
$ actionlint dependabot-automerge.yml
[exit 0]</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub repository to try it on) — on your repository you should see:</strong> (the repository must be public, or private on a Pro, Team or Enterprise plan; a private repository on the Free plan has no auto-merge and cannot enforce branch protection) after enabling <em>Allow auto-merge</em> in Settings and setting a required status check, a patch PR from an allowed group shows a pending auto-merge and merges only when the check is green; a major PR shows no such state. Neither <code>actionlint</code> nor the simulation checks permissions or repository settings. <strong>Done when:</strong> you have seen a deliberately red PR stay unmerged.</p></div>
<p>Two things often cost a newcomer a whole afternoon. One: Dependabot PRs read secrets from <em>Dependabot secrets</em>, not Actions secrets, so a test job that needs a secret goes red. Two: according to GitHub's documentation, events caused by <code>GITHUB_TOKEN</code> generally do not start new workflow runs. If you deploy from an <code>on: push</code> workflow, check whether an automatic merge triggers it.</p>

<h3>Renovate: the same ideas, more knobs</h3>
<p><strong>Renovate</strong> is Mend's open-source update bot; it runs as an app installed on your repository or on your own machine. Its configuration is <code>renovate.json</code>:</p>
<pre><code class="language-json">{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended"],
  "timezone": "Asia/Ho_Chi_Minh",
  "schedule": ["* 0-6 * * 1"],
  "prConcurrentLimit": 5,
  "minimumReleaseAge": "7 days",
  "internalChecksFilter": "strict",
  "packageRules": [
    {
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "groupName": "dev tools",
      "automerge": true
    },
    {
      "matchDepTypes": ["dependencies"],
      "matchUpdateTypes": ["patch"],
      "groupName": "prod patches",
      "automerge": true
    },
    {
      "matchPackageNames": ["lab-orm", "lab-redis"],
      "groupName": "data layer",
      "automerge": false
    },
    {
      "matchUpdateTypes": ["major"],
      "minimumReleaseAge": "30 days",
      "automerge": false
    },
    {
      "matchCurrentVersion": "&lt;1.0.0",
      "groupName": "zero-ver",
      "automerge": false
    }
  ],
  "vulnerabilityAlerts": { "automerge": false }
}</code></pre>
<ul>
<li><code>extends</code> inherits <strong>presets</strong> (ready-made settings). <code>config:recommended</code> enables the Dependency Dashboard (one issue listing everything pending) and pre-groups many monorepo packages. It does <em>not</em> set a release delay; <code>config:best-practices</code> does add a 3-day delay for npm and pins actions by digest.</li>
<li><code>schedule</code> uses five-field cron, and the minute field must be <code>*</code>. <code>* 0-6 * * 1</code> is Monday from midnight until before 7 a.m. in <code>timezone</code>.</li>
<li><code>prConcurrentLimit</code> caps open PRs (default 10). <code>prHourlyLimit</code> defaults to 2, so PRs trickling in on day one is normal.</li>
<li><code>internalChecksFilter: strict</code> (the default) holds back young releases and opens no branch for them.</li>
</ul>
<p><code>packageRules</code> work the opposite way from Dependabot groups: <strong>every rule is evaluated and later rules override earlier ones</strong>. So general rules go on top and exceptions below:</p>
<pre><code class="language-javascript">// rules.mjs — SIMULATION of packageRules: all rules are evaluated, LATER rules override.
import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { updates } = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const depType = { production: 'dependencies', development: 'devDependencies' };
const level = (a, b) =&gt; {
  const [x, y] = [a, b].map((v) =&gt; v.split('.').map(Number));
  return x[0] !== y[0] ? 'major' : x[1] !== y[1] ? 'minor' : 'patch';
};
const settle = (u, lv) =&gt; {
  const s = { groupName: u.name, automerge: false, minimumReleaseAge: cfg.minimumReleaseAge };
  const hits = [];
  cfg.packageRules.forEach(({ matchDepTypes: d, matchUpdateTypes: t, matchPackageNames: n, matchCurrentVersion: c, ...set }, i) =&gt; {
    if (d &amp;&amp; !d.includes(depType[u.type])) return;
    if (t &amp;&amp; !t.includes(lv)) return;
    if (n &amp;&amp; !n.includes(u.name)) return;          // this simulation compares exact names only
    if (c &amp;&amp; !(c === '&lt;1.0.0' &amp;&amp; u.from.startsWith('0.'))) return;   // understands only the exact range "&lt;1.0.0"
    Object.assign(s, set);
    hits.push(i + 1);
  });
  return { ...s, hits };
};

console.log('MÔ PHỎNG (không phải Renovate thật) — quy tắc theo Renovate configuration options');
console.log('update                          rules  group          automerge  age gate');
for (const u of updates) {
  const best = new Map();                           // majors kept apart (separateMajorMinor)
  for (const [v, age] of u.versions) {
    const lv = level(u.from, v);
    const s = settle(u, lv);
    const need = Number.parseInt(s.minimumReleaseAge, 10);
    const key = lv === 'major' ? 'major' : 'non-major';
    const cur = best.get(key);
    const ok = age &gt;= need;
    if (!cur || ok || !cur.ok) best.set(key, { v, lv, age, need, ok, s });   // versions are listed in ascending order
  }
  for (const { v, lv, age, need, ok, s } of best.values()) {
    console.log(&#96;&#36;{&#96;&#36;{u.name} &#36;{v} [&#36;{lv}]&#96;.padEnd(31)} &#36;{(s.hits.join(',') || '-').padEnd(6)} &#36;{s.groupName.padEnd(14)} &#36;{String(s.automerge).padEnd(10)} &#36;{ok ? 'pass' : &#96;wait &#36;{need - age}d&#96;}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node rules.mjs renovate.json updates.json</code></pre>
<div class="out">$ node rules.mjs renovate.json updates.json
MÔ PHỎNG (không phải Renovate thật) — quy tắc theo Renovate configuration options
update                          rules  group          automerge  age gate
lab-http 4.2.1 [patch]          2      prod patches   true       pass
lab-log 9.2.0 [minor]           -      lab-log        false      pass
lab-orm 6.0.0 [major]           3,4    data layer     false      pass
lab-redis 4.6.2 [patch]         2,3    data layer     false      pass
lab-zod 3.22.1 [patch]          2      prod patches   true       pass
types-node 22.5.0 [minor]       1      dev tools      true       pass
types-express 4.17.3 [patch]    1      dev tools      true       pass
lint-core 9.4.0 [minor]         1      dev tools      true       wait 1d
lint-ts 8.3.0 [minor]           1      dev tools      true       wait 2d
test-runner 2.0.4 [patch]       1      dev tools      true       pass
test-runner 3.0.0 [major]       4      test-runner    false      wait 10d</div>
<p>Look at <code>lab-redis</code>: rule 2 would auto-merge its patch, but rule 3 (data layer) comes later and wins, so a person decides. <code>test-runner</code> has two lines because Renovate separates major from minor/patch by default (<code>separateMajorMinor</code>). This simulation <em>ignores</em> the presets in <code>extends</code>, schedules, PR caps and glob name matching.</p>
<p><strong>Keeping <code>0.x</code> packages out (rule 5).</strong> <code>matchCurrentVersion: "&lt;1.0.0"</code> matches on the version you <em>currently use</em>. Being last, the rule overrides the <code>automerge: true</code> of rules 1 and 2; its own <code>groupName</code> keeps these packages out of the two auto-merge groups. Try it with the two invented packages in <code>updates-0x.json</code>:</p>
<pre><code class="language-json">{
  "_note": "INVENTED data for the lesson: the lab-* packages, versions and ages are not real.",
  "updates": [
    { "name": "lab-chart", "type": "development", "from": "0.4.2", "versions": [["0.5.0", 20]] },
    { "name": "lab-queue", "type": "production",  "from": "0.8.1", "versions": [["0.8.2", 20]] }
  ]
}</code></pre>
<pre><code class="language-bash">node rules.mjs renovate.json updates-0x.json</code></pre>
<div class="out">$ node rules.mjs renovate.json updates-0x.json
MÔ PHỎNG (không phải Renovate thật) — quy tắc theo Renovate configuration options
update                          rules  group          automerge  age gate
lab-chart 0.5.0 [minor]         1,5    zero-ver       false      pass
lab-queue 0.8.2 [patch]         2,5    zero-ver       false      pass</div>
<p><code>lab-chart</code> matches rule 1 and is then overridden by rule 5; <code>lab-queue</code> likewise with rule 2. Both wait for a person.</p>
<p><strong>Security fix PRs (<code>vulnerabilityAlerts</code>).</strong> By default this block does not turn <code>automerge</code> off, so a patch-level fix for a package in <code>dependencies</code> still matches rule 2 and would be merged by the machine. The line <code>"vulnerabilityAlerts": { "automerge": false }</code> keeps these PRs for a person. On GitHub, Renovate can only open them when the repository has the <em>Dependency graph</em> and <em>Dependabot alerts</em> enabled and Renovate's app (or token) has <strong>read access to Dependabot alerts</strong>. The <code>rules.mjs</code> simulation does not model this block.</p>
<p>Validate the configuration with the official tool on your machine:</p>
<pre><code class="language-bash">npx --yes --package renovate -- renovate-config-validator --strict</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Renovate) — on your machine you should see:</strong> the tool reads the configuration from the default locations and reports it valid, or names the wrong keys and keys needing migration. <strong>Done when:</strong> the command exits with status 0.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying rule order from one tool to the other.</strong> Dependabot takes the <em>first</em> matching group. Renovate lets the <em>last</em> rule win. Copy it backwards and a sensitive package (ORM, Redis client, authentication library) silently lands in the auto-merge group. Avoid it by writing a table of "this package must come out as…" and rechecking after every rule change.</p></div>

<h3>Scheduling: choose hours when someone is there</h3>
<table><thead><tr><th>Kind</th><th>Suggested rhythm</th><th>Who merges</th><th>Wait</th></tr></thead><tbody>
<tr><td>Vulnerability fix PR</td><td>As soon as it appears</td><td>Person, ranked as in lesson 4.3</td><td>None</td></tr>
<tr><td>Dev tool patch/minor</td><td>Weekly</td><td>Machine, if tests are green</td><td>7 days</td></tr>
<tr><td>Production patch</td><td>Weekly</td><td>Machine, if behaviour tests exist</td><td>7 days</td></tr>
<tr><td>GitHub Actions</td><td>Weekly</td><td>Person, reading the new SHA</td><td>7 days</td></tr>
<tr><td>Major</td><td>Planned, one at a time</td><td>Person</td><td>30 days</td></tr>
</tbody></table>
<p>This is how the configuration enforces the first row: in Renovate, <code>vulnerabilityAlerts.automerge: false</code>; in Dependabot, a security PR belongs to none of the sample file's groups (they apply to version updates only), so the workflow leaves it to a person.</p>
<p>These are starting suggestions, not a mandatory standard. In the sample file, Monday 08:00 in <code>Asia/Ho_Chi_Minh</code> (UTC+7) is 01:00 UTC. Avoid Friday afternoon: if the merge breaks something, nobody looks over the weekend. Renovate's <code>schedule</code> only says <em>when work is allowed</em>; it does not wake the bot, so if you self-host Renovate you must run it inside that window. Renovate also has <code>lockFileMaintenance</code> (off by default) to refresh the lockfile, the file pinning every exact version, on a regular basis.</p>

<h3>The attacker's view, and what if…</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Take over a package, publish a "patch"</div><div class="lz-nsub">Hoping a bot merges it overnight. Counter with a release delay, disabled install scripts and a narrow auto-merge group.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Take over a CI action</div><div class="lz-nsub">tj-actions/changed-files (CVE-2025-30066, March 2025): injected code leaked secrets into logs. Pin by SHA, and have a person read PRs that change the SHA.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Push an extra commit onto the bot's PR</div><div class="lz-nsub">Anyone with write access can, and auto-merge already enabled stays on. See the counters just below.</div></div></div>
</div>
<p><strong>Countering number 3.</strong> The <code>pull_request.user.login</code> condition only says who <em>opened</em> the PR; after someone else pushes a commit, the author is still <code>dependabot[bot]</code>. Choose by how the main branch is set up:</p>
<ul>
<li><strong>The branch requires at least 1 approval:</strong> also enable <em>Dismiss stale pull request approvals when new commits are pushed</em>, so an old approval stops counting when the diff changes. This lesson's workflow does not approve anything, so the PR then waits for a person to approve before it merges itself.</li>
<li><strong>The branch requires no approval</strong> (the case where this workflow merges unattended): there is nothing to "re-approve". That is why the job also checks <code>github.actor == 'dependabot[bot]'</code>: when someone else pushes, that run is skipped. But this condition <strong>does not cancel auto-merge that is already enabled</strong>; the new commit still merges once checks are green. Turn it off by hand: <code>gh pr merge --disable-auto &lt;PR URL&gt;</code>.</li>
</ul>
<p>In both cases, keep write access to few people.</p>
<ul>
<li><strong>What if</strong> a severe vulnerability's fix was published an hour ago? The security lane skips the cooldown, but a person must read: right package, right author, sensible change.</li>
<li><strong>What if</strong> a group PR goes red? Split out the guilty package (add it to <code>exclude-patterns</code> or give it its own rule); do not switch the test off.</li>
<li><strong>What if</strong> majors are left forever? Give them an owner and a date. An <code>ignore</code> on <code>version-update:semver-major</code> makes the PR vanish, not the debt.</li>
</ul>
<p>Green tests also do not mean the Docker image runs. cuongthai.com hit this on 18 August 2026: image build and push were green, yet the backend restarted endlessly because the wrong Dockerfile was used. An update gate should add one step that <em>starts the real application and calls it</em>.</p>

<h3>How a company does it</h3>
<ul>
<li>An <strong>intern in week one</strong> is often told to "clear the bot's PR pile". The right work is sorting by the table above, reading the changelog of each major, and noting which PRs are blocked and why. Do not mass-click merge.</li>
<li>Each repository has an owner for the queue, often rotating weekly. The security champion (the developer looking after security in the team) reads security PRs first.</li>
<li>Teams with many repositories write a shared Renovate preset that each one <code>extends</code>, so policy changes in one place.</li>
<li>Outsourcing projects: some clients forbid auto-merge and require a ticket and an approver for every change. Then still group and still wait, just drop the automatic door 5. Ask the project lead before enabling it.</li>
<li>If the client uses GitLab or Azure DevOps, GitHub's Dependabot does not follow; read Renovate's documentation for that platform, and <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">lesson 8.8</a> for the gates.</li>
</ul>

<h3>cuongthai.com today, and when you do not need this</h3>
<p>As currently described, cuongthai.com's GitHub Actions runs only lint and typecheck, and deployment is a script run by hand. Lint and typecheck would not catch the "rounds down" bug from the demo. So the sensible step is: enable grouped version updates with a cooldown, <strong>no auto-merge yet</strong>, and one review session a week. Manual deployment is an accidental safety door: a merge does not reach production at once.</p>
<p>A project with very few dependencies and one developer may be fine with monthly manual updates plus security alerts. This machinery pays off when PRs pile up unread, when there are many repositories, or when behaviour tests are good enough for a machine to merge for you.</p>

<h3>What interviewers ask</h3>
<table><thead><tr><th>Level and question</th><th>Model answer</th><th>Follow-up, and a common mistake</th></tr></thead><tbody>
<tr><td>Intern: Why group update PRs?</td><td>Less noise so people keep reading; group by risk and way of checking, majors apart.</td><td>"Why not one big group?" One broken package blocks all. Mistake: saying only "it is tidier".</td></tr>
<tr><td>Fresher: When may a PR merge itself?</td><td>Small jump, not a 0.x package, explicitly listed group, required checks including behaviour tests.</td><td>"Surely a patch is safe?" No, semver is a promise. Mistake: forgetting required checks.</td></tr>
<tr><td>1–2 years: What does cooldown solve and not solve?</td><td>Dodges malicious releases removed early; misses long-lived ones; does not apply to the security lane.</td><td>"Why not 30 days to be safe?" Bug fixes arrive late too. Mistake: treating cooldown as a scanner.</td></tr>
<tr><td>3+ years: Design a policy for many repositories.</td><td>Shared preset, risk tiers, a separate security lane with an SLA (time limit), measure PR age and revert rate.</td><td>"What if the bot's token leaks?" Least privilege, no PR code in jobs with write access. Mistake: only naming tools.</td></tr>
</tbody></table>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>dependabot.yml</code>, move group <code>dev-tools</code> above <code>types</code> and run <code>node plan.mjs dependabot.yml updates.json</code>. Which group disappears, and why?</li>
<li>In <code>renovate.json</code>, swap rules 2 and 3, run <code>node rules.mjs renovate.json updates.json</code> and look at <code>lab-redis</code>. Restore it.</li>
<li>In <code>dependabot-automerge.yml</code>, replace the two patch/minor comparisons with a single <code>!= 'version-update:semver-major'</code> and run <code>node decide.mjs dependabot-automerge.yml</code>. Restore it.</li>
<li>In <code>03-test-gate.mjs</code>, change <code>'floor'</code> to <code>'ceil'</code> and rerun: an update that keeps behaviour must pass both suites.</li>
</ol><p><strong>Done when:</strong> step 1 leaves only <code>dev-tools</code> holding both <code>types-*</code> packages (4 PRs); step 2 turns <code>lab-redis</code> into <code>prod patches</code> and <code>true</code>; step 3 flips the <code>(unknown)</code> line to <code>AUTO-MERGE</code>; step 4 prints <code>AUTO-MERGED</code> twice.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Dependency group</span><span class="v">A rule that puts several updates into one PR.</span></div>
<div class="kv"><span class="k">Auto-merge</span><span class="v">Merging a PR once required conditions are met, without a click.</span></div>
<div class="kv"><span class="k">Required status check</span><span class="v">A job that must be green before a protected branch accepts the PR.</span></div>
<div class="kv"><span class="k">Cooldown / minimumReleaseAge</span><span class="v">A release must reach a minimum age before it is proposed.</span></div>
<div class="kv"><span class="k">Preset</span><span class="v">A set of Renovate rules inherited through <code>extends</code>.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">When unsure, do not let it through.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Group by risk and way of checking; majors stand alone.</li>
<li>Dependabot takes the first matching group; Renovate lets later rules override.</li>
<li>Auto-merge is only as safe as the tests and required checks behind it; keep <code>0.x</code> packages out.</li>
<li>A release delay dodges quickly removed releases, not long-lived backdoors, and does not cover every child package.</li>
<li>Security fixes take their own lane, free of schedule and cooldown.</li>
<li>Schedule updates for times when someone can handle a breakage.</li>
</ul>
<p>Next: <a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">lesson 4.5</a> on licences and dependency policy, then the <a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">chapter 4 lab</a>. Pinning actions by SHA is covered in depth in <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>.</p>
<a class="link-card" href="https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Dependabot options reference</span><span class="lc-sub">groups, cooldown, schedule, open-pull-requests-limit, ignore.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/dependabot/working-with-dependabot/automating-dependabot-with-github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Automating Dependabot with GitHub Actions</span><span class="lc-sub">fetch-metadata and the official auto-merge example.</span></span>
</a>
<a class="link-card" href="https://github.com/dependabot/fetch-metadata" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">dependabot/fetch-metadata</span><span class="lc-sub">Outputs: update-type, dependency-group and more.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/automatically-merging-a-pull-request" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitHub: auto-merging a pull request</span><span class="lc-sub">Conditions for a PR to merge automatically.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/configuration-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Renovate configuration options</span><span class="lc-sub">packageRules, schedule, PR limits, vulnerabilityAlerts.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/key-concepts/minimum-release-age/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Renovate: minimum release age</span><span class="lc-sub">Per-version waiting, and what happens without a timestamp.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/key-concepts/automerge/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Renovate: automerge</span><span class="lc-sub">How automerge waits for tests, and the required-check warning.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA: tj-actions/changed-files</span><span class="lc-sub">The official advisory for CVE-2025-30066.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PyPI: Ultralytics attack analysis</span><span class="lc-sub">Official analysis of the malicious releases.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Cập nhật phụ thuộc tự động</span>
<h2>Cập nhật tự động chỉ giúp bạn khi ít nhiễu, chậm đúng chỗ và có test chặn thật</h2>
<p class="lead">Bot mở pull request (PR — đề nghị gộp thay đổi) rất nhanh, còn người đọc thì không. Bài này trả lời: gom PR thế nào, loại nào được tự merge (tự gộp), chờ mấy ngày trước khi nhận bản mới, và đặt lịch ra sao. Học xong bạn viết được <code>dependabot.yml</code>, <code>renovate.json</code> và một workflow tự merge không mở cửa quá rộng.</p>

<h3>Phần đã học, và phần bài này đi tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Web Security 8.3</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>: Dependabot có <em>security updates</em> (PR vá lỗ hổng đã có cảnh báo) và <em>version updates</em> (PR theo lịch lên bản mới, dù có lỗ hổng hay không).</p></div>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Bài 4.1</a> đã dựng cổng chính sách và thử một bản gói độc vô hại. Ở đây ta lo chuyện <strong>quy mô</strong>: nhiều gói, nhiều tuần, ít người.</p>
<p>Nhắc lại <strong>semver</strong> (đánh số phiên bản theo ngữ nghĩa) trong ba câu. Số có dạng <code>MAJOR.MINOR.PATCH</code>: patch là bản vá lỗi, minor thêm tính năng tương thích cũ, major được phép phá vỡ tương thích. Đó là <em>lời hứa của tác giả</em>, không phải bảo đảm của máy (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2</a>).</p>
<div class="callout warn"><p><strong>Ngoại lệ <code>0.y.z</code>.</strong> Theo semver, khi số đầu còn là 0 thì <em>bất cứ thứ gì cũng có thể đổi bất cứ lúc nào</em>: <code>0.4.2 → 0.5.0</code>, thậm chí <code>0.4.2 → 0.4.3</code>, đều được phép phá vỡ. Công cụ vẫn xếp chúng là minor và patch, nên chúng lọt vào nhóm tự merge nếu bạn không chặn. Cách chặn nằm ở hai mục tự merge và Renovate bên dưới.</p></div>
<p>Liên tưởng đời thường: cập nhật phụ thuộc giống đi chợ cho bếp ăn. Mua lẻ từng cọng hành thì cả ngày đứng nhận hàng. Gom một chuyến mỗi tuần thì đỡ. Nhưng thịt thì vẫn phải kiểm riêng từng miếng, và lô hàng vừa nhập sáng nay nên để người khác thử trước.</p>

<h3>Bản đồ: một bản mới đi qua những cửa nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Chờ đủ tuổi</span><span class="lz-d">Cooldown (độ trễ chờ): bản vừa đăng chưa được đề nghị.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Đúng lịch</span><span class="lz-d">Bot chỉ mở PR vào giờ đội có người trực.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Gom nhóm</span><span class="lz-d">Nhiều bản nhỏ cùng loại thành một PR.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">Kiểm bắt buộc</span><span class="lz-d">Test, lint, quét chạy trên PR; đỏ thì dừng.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 5</span><span class="lz-t">Người hoặc máy gộp</span><span class="lz-d">Rủi ro thấp thì tự merge, còn lại người duyệt.</span></div>
</div>
<p>Bản vá bảo mật đi <strong>đường ưu tiên</strong>: nó không nên bị giữ ở cửa 1 và cửa 2. Cách xếp hạng cái nào gấp đã học ở <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a>.</p>

<h3>Dựng bàn thực hành: dữ liệu bịa, quy tắc thật</h3>
<p>Máy soạn bài không có kho GitHub để Dependabot chạy, cũng không cài Renovate. Vì vậy bài dùng <strong>mô phỏng</strong>: chương trình Node đọc đúng tệp cấu hình bạn sẽ đưa lên kho, rồi áp các quy tắc lấy từ tài liệu chính thức. Gói <code>lab-*</code>, phiên bản và "tuổi" (số ngày từ lúc đăng) đều bịa.</p>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Tạo một thư mục trống, chạy <code>npm install js-yaml@4.2.0</code>, rồi lưu các tệp của bài vào đó. Mọi lệnh gõ trong thư mục này. Output đo trên máy soạn (macOS arm64, Node 26.8.1).</p>
<p>Tệp <code>updates.json</code> — mười gói đang có bản mới. Mỗi cặp là [phiên bản, tuổi tính theo ngày]:</p>
<pre><code class="language-json">{
  "_note": "DỮ LIỆU BỊA cho bài học: gói lab-*, phiên bản và tuổi đều không có thật.",
  "updates": [
    { "name": "lab-http",   "type": "production",  "from": "4.2.0", "versions": [["4.2.1", 21], ["4.2.2", 1]] },
    { "name": "lab-log",    "type": "production",  "from": "9.1.0", "versions": [["9.2.0", 12]] },
    { "name": "lab-orm",    "type": "production",  "from": "5.8.0", "versions": [["6.0.0", 40]] },
    { "name": "lab-redis",  "type": "production",  "from": "4.6.1", "versions": [["4.6.2", 9], ["4.7.0", 2]] },
    { "name": "lab-zod",    "type": "production",  "from": "3.22.0", "versions": [["3.22.1", 30]] },
    { "name": "types-node", "type": "development", "from": "22.1.0", "versions": [["22.5.0", 15]] },
    { "name": "types-express", "type": "development", "from": "4.17.1", "versions": [["4.17.3", 50]] },
    { "name": "lint-core",  "type": "development", "from": "9.0.0", "versions": [["9.4.0", 6]] },
    { "name": "lint-ts",    "type": "development", "from": "8.0.0", "versions": [["8.3.0", 5]] },
    { "name": "test-runner", "type": "development", "from": "2.0.0", "versions": [["2.0.4", 11], ["3.0.0", 20]] }
  ]
}</code></pre>

<h3>Gom nhóm: từ mười PR xuống còn đọc được</h3>
<p><strong>Group</strong> (nhóm) là một luật nói "những gói khớp điều kiện này thì chung một PR". Tệp <code>dependabot.yml</code> (đặt ở <code>.github/dependabot.yml</code> trong kho thật):</p>
<pre><code class="language-yaml"># .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
      day: monday
      time: "08:00"
      timezone: Asia/Ho_Chi_Minh
    open-pull-requests-limit: 5
    cooldown:
      default-days: 7
      semver-major-days: 30
    groups:
      types:
        patterns: ["types-*"]
      dev-tools:
        dependency-type: development
        update-types: [minor, patch]
      prod-patch:
        dependency-type: production
        update-types: [patch]

  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
    groups:
      actions:
        patterns: ["*"]</code></pre>
<div class="callout warn"><p><code>types-*</code> chỉ khớp <strong>dữ liệu bịa</strong> của bài. Trên npm, gói kiểu thật có tên như <code>@types/node</code>, <code>@types/express</code>, nên chép nguyên mẫu vào dự án Node thì nhóm <code>types</code> không khớp gói nào. Dự án thật hãy viết <code>patterns: ["@types/*"]</code>.</p></div>
<table><thead><tr><th>Khoá</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>patterns</code></td><td>Khớp theo tên gói, dùng được dấu <code>*</code>.</td></tr>
<tr><td><code>dependency-type</code></td><td><code>production</code> (chạy thật) hoặc <code>development</code> (chỉ lúc phát triển).</td></tr>
<tr><td><code>update-types</code></td><td>Giới hạn mức nhảy: <code>patch</code>, <code>minor</code>, <code>major</code>.</td></tr>
<tr><td><code>open-pull-requests-limit</code></td><td>Trần số PR cập nhật phiên bản đang mở; mặc định 5. PR bảo mật có trần riêng.</td></tr>
</tbody></table>
<p>Luật quan trọng nhất: một gói khớp nhiều nhóm thì <strong>vào nhóm đầu tiên khớp</strong>. Gói không khớp nhóm nào thì có PR riêng. Chương trình mô phỏng:</p>
<pre><code class="language-javascript">// plan.mjs — MÔ PHỎNG cách dependabot.yml chia bản mới thành pull request.
// Dùng: node plan.mjs dependabot.yml updates.json [--no-groups] [--no-cooldown]
import fs from 'node:fs';
import yaml from 'js-yaml';

const [cfgFile, dataFile, ...flags] = process.argv.slice(2);
const entry = yaml.load(fs.readFileSync(cfgFile, 'utf8')).updates.find((u) =&gt; u['package-ecosystem'] === 'npm');
const { updates } = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const groups = flags.includes('--no-groups') ? {} : entry.groups ?? {};
const cool = flags.includes('--no-cooldown') ? { 'default-days': 0 } : entry.cooldown ?? { 'default-days': 3 };
const limit = entry['open-pull-requests-limit'] ?? 5;

const level = (a, b) =&gt; {
  const [x, y] = [a, b].map((v) =&gt; v.split('.').map(Number));
  return x[0] !== y[0] ? 'major' : x[1] !== y[1] ? 'minor' : 'patch';
};
const waitDays = (lv) =&gt; cool[&#96;semver-&#36;{lv}-days&#96;] ?? cool['default-days'] ?? 3;
const like = (pattern, name) =&gt; new RegExp(&#96;^&#36;{pattern.replaceAll('*', '.*')}$&#96;).test(name);

const picked = [], held = [];
for (const u of updates) {
  const old = u.versions.filter(([v, age]) =&gt; age &gt;= waitDays(level(u.from, v)));
  const young = u.versions.filter((v) =&gt; !old.includes(v));
  for (const [v, age] of young) held.push(&#96;&#36;{u.name} &#36;{v} (&#36;{age}d &lt; &#36;{waitDays(level(u.from, v))}d)&#96;);
  if (!old.length) continue;
  const to = old.map(([v]) =&gt; v).sort((a, b) =&gt; a.localeCompare(b, 'en', { numeric: true })).at(-1);
  picked.push({ ...u, to, level: level(u.from, to) });
}

const prs = new Map();
for (const u of picked) {
  const hit = Object.entries(groups).find(([, g]) =&gt;        // nhóm ĐẦU TIÊN khớp thì lấy
    (!g.patterns || g.patterns.some((p) =&gt; like(p, u.name))) &amp;&amp;
    (!g['dependency-type'] || g['dependency-type'] === u.type) &amp;&amp;
    (!g['update-types'] || g['update-types'].includes(u.level)));
  const key = hit ? &#96;group:&#36;{hit[0]}&#96; : &#96;single:&#36;{u.name}&#96;;
  prs.set(key, [...(prs.get(key) ?? []), &#96;&#36;{u.name} &#36;{u.from}-&gt;&#36;{u.to} [&#36;{u.level}]&#96;]);
}

console.log('MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference');
const all = [...prs];
console.log(&#96;PRs wanted: &#36;{all.length}, opened now (limit &#36;{limit}): &#36;{Math.min(all.length, limit)}&#96;);
all.forEach(([key, items], i) =&gt; {
  console.log(&#96;&#36;{i &lt; limit ? 'OPEN ' : 'QUEUE'} &#36;{key}&#96;);
  for (const line of items) console.log(&#96;        &#36;{line}&#96;);
});
console.log(&#96;held by cooldown: &#36;{held.length ? held.join('; ') : 'none'}&#96;);</code></pre>
<p>Nó giả định thêm hai điều mà bài không kiểm được trên GitHub thật: PR vượt trần được xếp hàng theo thứ tự trong tệp, và khi bản mới nhất còn quá non thì lấy bản cao nhất đã đủ tuổi. Bắt đầu bằng cách <em>không</em> gom, không chờ:</p>
<pre><code class="language-bash">node plan.mjs dependabot.yml updates.json --no-groups --no-cooldown</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference
PRs wanted: 10, opened now (limit 5): 5
OPEN  single:lab-http
        lab-http 4.2.0-&gt;4.2.2 [patch]
OPEN  single:lab-log
        lab-log 9.1.0-&gt;9.2.0 [minor]
OPEN  single:lab-orm
        lab-orm 5.8.0-&gt;6.0.0 [major]
OPEN  single:lab-redis
        lab-redis 4.6.1-&gt;4.7.0 [minor]
OPEN  single:lab-zod
        lab-zod 3.22.0-&gt;3.22.1 [patch]
QUEUE single:types-node
        types-node 22.1.0-&gt;22.5.0 [minor]
QUEUE single:types-express
        types-express 4.17.1-&gt;4.17.3 [patch]
QUEUE single:lint-core
        lint-core 9.0.0-&gt;9.4.0 [minor]
QUEUE single:lint-ts
        lint-ts 8.0.0-&gt;8.3.0 [minor]
QUEUE single:test-runner
        test-runner 2.0.0-&gt;3.0.0 [major]
held by cooldown: none</div>
<p>Mười đề nghị, chỉ năm PR được mở, năm cái còn lại đợi. Bản major của <code>lab-orm</code> nằm lẫn giữa các bản vá một dòng. Người duyệt rất dễ bấm gộp cả loạt mà không đọc. Giờ bật gom nhóm:</p>
<pre><code class="language-bash">node plan.mjs dependabot.yml updates.json --no-cooldown</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference
PRs wanted: 7, opened now (limit 5): 5
OPEN  group:prod-patch
        lab-http 4.2.0-&gt;4.2.2 [patch]
        lab-zod 3.22.0-&gt;3.22.1 [patch]
OPEN  single:lab-log
        lab-log 9.1.0-&gt;9.2.0 [minor]
OPEN  single:lab-orm
        lab-orm 5.8.0-&gt;6.0.0 [major]
OPEN  single:lab-redis
        lab-redis 4.6.1-&gt;4.7.0 [minor]
OPEN  group:types
        types-node 22.1.0-&gt;22.5.0 [minor]
        types-express 4.17.1-&gt;4.17.3 [patch]
QUEUE group:dev-tools
        lint-core 9.0.0-&gt;9.4.0 [minor]
        lint-ts 8.0.0-&gt;8.3.0 [minor]
QUEUE single:test-runner
        test-runner 2.0.0-&gt;3.0.0 [major]
held by cooldown: none</div>
<p>Còn bảy. Hai nhóm <code>types</code> và <code>dev-tools</code> tách nhau vì <code>types</code> đứng trước. <code>test-runner</code> nhảy major nên không lọt vào <code>dev-tools</code> (nhóm này chỉ nhận minor và patch). Đó là điều ta muốn: <strong>major đứng một mình</strong>. Lưu ý nhóm <code>types</code> không khai <code>update-types</code> nên vẫn có thể chứa major; lớp tự merge ở dưới phải chặn trường hợp đó.</p>
<div class="callout warn"><p>Gom càng to thì PR càng ít, nhưng một gói hỏng làm đỏ cả nhóm và bạn phải dò xem gói nào gây ra. Gom theo <em>cùng cách kiểm tra</em> (công cụ dev, kiểu TypeScript, bản vá production), đừng gom "tất cả vào một". Trong <code>dependabot.yml</code>, nhóm mặc định chỉ áp cho version updates; muốn gom cả PR bảo mật phải khai <code>applies-to: security-updates</code>.</p></div>
<p>Ước lượng thử, với giả định bạn tự thay: mỗi PR tốn 10 phút đọc. Mười PR là 100 phút một tuần, năm PR là 50 phút. Con số thật phụ thuộc đội bạn.</p>

<h3>Độ trễ phát hành: để người khác dẫm mìn trước</h3>
<p><strong>Cooldown</strong> (Dependabot) và <strong>minimumReleaseAge</strong> (Renovate) cùng một ý: bản mới phải "đủ tuổi" mới được đề nghị. Liên tưởng: không mua điện thoại đời mới ngay ngày mở bán, đợi vài tuần xem có ai kêu lỗi.</p>
<p>Vì sao có ích? Bản bị chèn mã độc thường chỉ nguy hiểm trong khoảng từ lúc đăng đến lúc bị phát hiện và gỡ. Ví dụ thật: theo PyPI, các bản <strong>Ultralytics</strong> 8.3.41, 8.3.42, 8.3.45 và 8.3.46 (tháng 12/2024) bị ảnh hưởng và đã bị gỡ. Mô phỏng dưới đây không dùng số của vụ nào; mọi số ngày là giả định:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: độ trễ chờ (cooldown) che được đợt bản độc nào. Số ngày là GIẢ ĐỊNH để tính.
const removedAfter = [0.2, 2, 5, 20];          // bản độc bị phát hiện và gỡ sau bấy nhiêu ngày
const cooldowns = [0, 3, 7, 14];

console.log('MÔ PHỎNG — giả định: bot chạy mỗi ngày, gỡ xong thì không ai lấy được bản độc nữa');
console.log('cooldown | ' + removedAfter.map((d) =&gt; &#96;removed@&#36;{d}d&#96;.padEnd(12)).join('| '));
for (const c of cooldowns) {
  const cells = removedAfter.map((d) =&gt; (c &gt;= d ? 'skipped' : 'EXPOSED').padEnd(12));
  console.log(&#96;&#36;{String(c + 'd').padEnd(8)} | &#36;{cells.join('| ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 02-cooldown.mjs</code></pre>
<div class="out">MÔ PHỎNG — giả định: bot chạy mỗi ngày, gỡ xong thì không ai lấy được bản độc nữa
cooldown | removed@0.2d| removed@2d  | removed@5d  | removed@20d 
0d       | EXPOSED     | EXPOSED     | EXPOSED     | EXPOSED     
3d       | skipped     | skipped     | EXPOSED     | EXPOSED     
7d       | skipped     | skipped     | skipped     | EXPOSED     
14d      | skipped     | skipped     | skipped     | EXPOSED     </div>
<p>Đọc theo cột: chờ 7 ngày thì né được mọi đợt bị gỡ trong vòng 7 ngày. Cột cuối là bài học: <strong>bản độc nằm im 20 ngày thì chờ 14 ngày vẫn dính</strong>. Cửa hậu xz/liblzma (CVE-2024-3094) được phát hiện vì một người để ý đăng nhập SSH tốn CPU bất thường, không phải vì hết một thời hạn nào.</p>
<p>Chạy lại bộ lập kế hoạch với cooldown trong tệp (7 ngày, riêng major 30 ngày):</p>
<pre><code class="language-bash">node plan.mjs dependabot.yml updates.json</code></pre>
<div class="out">MÔ PHỎNG (không phải Dependabot thật) — quy tắc theo Dependabot options reference
PRs wanted: 5, opened now (limit 5): 5
OPEN  group:prod-patch
        lab-http 4.2.0-&gt;4.2.1 [patch]
        lab-redis 4.6.1-&gt;4.6.2 [patch]
        lab-zod 3.22.0-&gt;3.22.1 [patch]
OPEN  single:lab-log
        lab-log 9.1.0-&gt;9.2.0 [minor]
OPEN  single:lab-orm
        lab-orm 5.8.0-&gt;6.0.0 [major]
OPEN  group:types
        types-node 22.1.0-&gt;22.5.0 [minor]
        types-express 4.17.1-&gt;4.17.3 [patch]
OPEN  group:dev-tools
        test-runner 2.0.0-&gt;2.0.4 [patch]
held by cooldown: lab-http 4.2.2 (1d &lt; 7d); lab-redis 4.7.0 (2d &lt; 7d); lint-core 9.4.0 (6d &lt; 7d); lint-ts 8.3.0 (5d &lt; 7d); test-runner 3.0.0 (20d &lt; 30d)</div>
<p>Bản <code>lab-http 4.2.2</code> mới một ngày bị giữ; PR đề nghị <code>4.2.1</code> đã đủ tuổi. Còn năm PR, vừa đúng trần.</p>
<ul>
<li>Cooldown của Dependabot <strong>chỉ áp cho version updates</strong>, không giữ chân PR bảo mật. Không khai gì thì tài liệu ghi mặc định 3 ngày.</li>
<li>Trong Renovate, cấu hình mặc định của <code>vulnerabilityAlerts</code> đặt <code>minimumReleaseAge</code> là <code>null</code> và bỏ qua <code>schedule</code>, nên bản vá bảo mật không phải xếp hàng.</li>
<li>Tài liệu Renovate nêu thêm một lý do chờ ít nhất 3 ngày với npm: gói mới đăng dưới 72 giờ còn có thể bị gỡ khỏi registry (kho gói), và bản bạn vừa ghim sẽ biến mất.</li>
<li>Cooldown của bot không chặn được người gõ <code>npm install gói@latest</code> trên máy mình. Lớp đó là <code>min-release-age</code> của npm, đã thử ở bài 4.1.</li>
</ul>
<h4>Giới hạn: gói con (phụ thuộc bắc cầu) không được che hết</h4>
<p><strong>Phụ thuộc bắc cầu</strong> (transitive dependency) là gói do gói của bạn kéo theo. Cooldown và <code>minimumReleaseAge</code> xét tuổi của <em>bản được đề nghị cập nhật</em>, không bảo đảm mọi gói con được ghi mới vào lockfile cũng đủ tuổi. Tài liệu Renovate nói rõ Renovate không quản lý phụ thuộc bắc cầu mà để trình quản lý gói lo; tài liệu cooldown của Dependabot không hứa gì về chúng. Ví dụ giả định:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bot xét</span><span class="lz-t">lab-http 4.2.1</span><span class="lz-d">Đã 21 ngày tuổi, qua cooldown 7 ngày.</span></div>
<div class="lz-step"><span class="lz-k">npm giải cây</span><span class="lz-t">Kéo theo gói con</span><span class="lz-d">4.2.1 cần một gói con mà bạn không khai trong <code>package.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lockfile ghi</span><span class="lz-t">Gói con mới 1 ngày tuổi</span><span class="lz-d">Nếu không có lớp nào khác, bản này đi cùng PR "đã đủ tuổi".</span></div>
</div>
<p>Lớp bù có hai. Một: đặt <code>min-release-age</code> của npm (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">bài 4.1</a>) trong <strong>môi trường tạo hoặc cập nhật lockfile</strong>, ví dụ <code>.npmrc</code> của dự án dòng <code>min-release-age=7</code>, vì nó áp lúc npm dựng cây phụ thuộc. Đừng cho rằng bot chắc chắn đọc cài đặt này: hãy kiểm trên PR thật. <code>npm ci</code> chỉ cài đúng những gì lockfile đã ghi, nên đặt ở bước đó là quá muộn. Hai: <strong>đọc diff của lockfile</strong>, tìm tên gói lạ và phiên bản đổi mà bạn không chờ đợi. Điều này càng đúng với PR <code>lockFileMaintenance</code>, vốn làm mới cả cây.</p>

<h3>Tự merge: máy chỉ khôn bằng bộ test của bạn</h3>
<p><strong>Auto-merge</strong> (tự gộp) nghĩa là PR được gộp vào nhánh chính khi các kiểm tra bắt buộc đã xanh, không ai bấm nút. "Xanh" chỉ nói rằng những gì <em>được test</em> vẫn đúng. Chương trình sau tạo một kho git tạm. "Thư viện" tính phí trả thiết bị trễ của LabFlow lên bản patch 1.4.1, nhưng lén đổi cách làm tròn từ lên thành xuống:</p>
<pre><code class="language-javascript">// Chạy THẬT bằng git + node:test: một bản "vá" đổi hành vi, hai bộ test phản ứng khác nhau.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = 'tmp-gate';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/vendor&#96;, { recursive: true });
const write = (f, s) =&gt; fs.writeFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, s);
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', ...a], { cwd: dir, encoding: 'utf8' });

// "thư viện" giả: tính tiền phạt trả thiết bị trễ
const lib = (version, round) =&gt; &#96;export const version = '&#36;{version}';
export const lateFee = (hours) =&gt; Math.&#36;{round}(hours / 24) * 5000;
&#96;;
write('package.json', '{ "type": "module" }&#92;n');
write('vendor/fee.js', lib('1.4.0', 'ceil'));
write('smoke.test.js', &#96;import test from 'node:test';
import assert from 'node:assert';
import { lateFee } from './vendor/fee.js';
test('lateFee exists', () =&gt; assert.equal(typeof lateFee, 'function'));
&#96;);
write('behaviour.test.js', &#96;import test from 'node:test';
import assert from 'node:assert';
import { lateFee } from './vendor/fee.js';
test('25 hours late counts as 2 days', () =&gt; assert.equal(lateFee(25), 10000));
&#96;);
git('init', '-q', '-b', 'main'); git('add', '.'); git('commit', '-qm', 'app with fee 1.4.0');

for (const suite of [['smoke.test.js'], ['smoke.test.js', 'behaviour.test.js']]) {
  git('checkout', '-q', '-B', 'deps/fee-1.4.1', 'main');
  write('vendor/fee.js', lib('1.4.1', 'floor'));            // "patch" đổi cách làm tròn
  git('commit', '-qam', 'bump fee 1.4.0 -&gt; 1.4.1');
  const r = spawnSync('node', ['--test', '--test-reporter=tap', ...suite], { cwd: dir, encoding: 'utf8' });
  const count = r.stdout.split('&#92;n').filter((l) =&gt; /^# (pass|fail) /.test(l));
  console.log(&#96;required check: node --test &#36;{suite.join(' ')}&#96;);
  console.log(&#96;  &#36;{count.join('  ')}  exit &#36;{r.status}&#96;);
  git('checkout', '-q', 'main');
  if (r.status === 0) {
    git('merge', '-q', '--ff-only', 'deps/fee-1.4.1');
    const { lateFee, version } = await import(&#96;./&#36;{dir}/vendor/fee.js&#96;);
    console.log(&#96;  AUTO-MERGED. main now has &#36;{version}: lateFee(25) = &#36;{lateFee(25)}&#96;);
    git('reset', '-q', '--hard', 'HEAD~1');
  } else {
    console.log(&#96;  BLOCKED. &#36;{git('log', '--oneline', 'main').trim().split('&#92;n').length} commit on main, a person must look&#96;);
  }
}
fs.rmSync(dir, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node 03-test-gate.mjs</code></pre>
<div class="out">required check: node --test smoke.test.js
  # pass 1  # fail 0  exit 0
  AUTO-MERGED. main now has 1.4.1: lateFee(25) = 5000
required check: node --test smoke.test.js behaviour.test.js
  # pass 1  # fail 1  exit 1
  BLOCKED. 1 commit on main, a person must look</div>
<p>Đây là <code>git</code> và <code>node:test</code> chạy thật, còn "cổng tự merge" là vài dòng <code>if</code> mô phỏng. Bộ test đầu chỉ hỏi "hàm còn đó không", nên bản sai đi thẳng vào <code>main</code>: trễ 25 giờ chỉ bị tính một ngày. Bộ thứ hai kiểm <em>hành vi</em> và chặn lại. Trước khi bật tự merge, hãy hỏi: <strong>nếu thư viện này đổi hành vi, test nào của mình đỏ?</strong> Không có câu trả lời thì chưa bật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật tự merge mà nhánh chính không bắt buộc kiểm tra nào.</strong> <code>gh pr merge --auto</code> chờ các điều kiện <em>bắt buộc</em>; không có điều kiện nào thì chẳng có gì để chờ. Tài liệu Renovate cảnh báo thẳng: không chọn status check bắt buộc mà dùng tự merge của nền tảng thì GitHub có thể gộp cả PR đang đỏ. Cách tránh: bật <em>Require status checks to pass</em> cho nhánh chính, chọn đúng tên job test, rồi thử bằng một PR cố ý làm đỏ.</p></div>

<h3>Workflow tự merge cho Dependabot</h3>
<p>Dependabot không có sẵn công tắc "tự gộp" trong <code>dependabot.yml</code>. Cách tài liệu GitHub hướng dẫn: một workflow dùng action <code>dependabot/fetch-metadata</code> để biết PR thuộc nhóm nào, nhảy mức nào, rồi gọi <code>gh pr merge --auto</code>.</p>
<pre><code class="language-yaml">name: dependabot-automerge
on: pull_request
permissions: {}
jobs:
  automerge:
    if: &gt;-
      github.event.pull_request.user.login == 'dependabot[bot]' &amp;&amp;
      github.actor == 'dependabot[bot]' &amp;&amp;
      github.repository == 'your-org/labflow'
    runs-on: ubuntu-24.04
    permissions:
      contents: write
      pull-requests: write
    steps:
      # không checkout, không npm ci: job có quyền ghi thì không chạy mã của PR
      - id: meta
        uses: dependabot/fetch-metadata@25dd0e34f4fe68f24cc83900b1fe3fe149efef98 # v3.1.0
      - name: Ask GitHub to merge once the required checks pass
        if: &gt;-
          (steps.meta.outputs.dependency-group == 'prod-patch' &amp;&amp;
           steps.meta.outputs.update-type == 'version-update:semver-patch') ||
          ((steps.meta.outputs.dependency-group == 'types' ||
            steps.meta.outputs.dependency-group == 'dev-tools') &amp;&amp;
           (steps.meta.outputs.update-type == 'version-update:semver-patch' ||
            steps.meta.outputs.update-type == 'version-update:semver-minor'))
        run: gh pr merge --auto --squash "$PR_URL"
        env:
          PR_URL: &#36;{{ github.event.pull_request.html_url }}
          GH_TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">if của job</span><span class="lz-v">Chỉ PR do <code>dependabot[bot]</code> mở, sự kiện lần này cũng do nó gây ra (<code>github.actor</code>), đúng kho của bạn (đổi <code>your-org/labflow</code>).</span></div>
<div class="lz-layer"><span class="lz-k">permissions</span><span class="lz-v">Workflow do Dependabot kích hoạt mặc định có <code>GITHUB_TOKEN</code> chỉ đọc; phải xin đúng hai quyền ghi cho đúng job này.</span></div>
<div class="lz-layer"><span class="lz-k">Không chạy mã PR</span><span class="lz-v">Job có quyền ghi thì không checkout, không <code>npm ci</code>. Test nằm ở workflow khác, quyền chỉ đọc.</span></div>
<div class="lz-layer"><span class="lz-k">Ghim SHA</span><span class="lz-v">Action ghim theo mã commit đầy đủ (v3.1.0).</span></div>
<div class="lz-layer"><span class="lz-k">Danh sách được phép</span><span class="lz-v">Liệt kê cái ĐƯỢC tự merge; mọi thứ khác chờ người.</span></div>
</div>
<p>Với PR gom nhóm, <code>update-type</code> là <strong>mức nhảy cao nhất</strong> trong PR, còn <code>dependency-group</code> là tên nhóm. Chương trình sau đọc đúng biểu thức <code>if</code> trong tệp YAML và thử tám trường hợp:</p>

<pre><code class="language-javascript">// decide.mjs — MÔ PHỎNG: đọc đúng biểu thức "if" của bước merge trong workflow rồi tính thử.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const expr = wf.jobs.automerge.steps.at(-1).if;
const js = expr.replace(/steps&#92;.meta&#92;.outputs&#92;.([a-z-]+)/g, "o['$1']");
const allow = new Function('o', &#96;return &#36;{js};&#96;);        // chỉ chạy với tệp CỦA BẠN

const cases = [
  ['prod-patch', 'patch'], ['prod-patch', 'minor'], ['types', 'minor'], ['types', 'major'],
  ['dev-tools', 'patch'], ['actions', 'patch'], ['', 'patch'], ['dev-tools', ''],
];
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — chỉ tính ==, &amp;&amp;, || của biểu thức');
for (const [group, level] of cases) {
  const o = { 'dependency-group': group, 'update-type': level &amp;&amp; &#96;version-update:semver-&#36;{level}&#96; };
  console.log(&#96;group=&#36;{(group || '(none)').padEnd(11)} update=&#36;{(level || '(unknown)').padEnd(9)} -&gt; &#36;{allow(o) ? 'AUTO-MERGE' : 'human review'}&#96;);
}</code></pre>
<pre><code class="language-bash">node decide.mjs dependabot-automerge.yml</code></pre>
<div class="out">$ node decide.mjs dependabot-automerge.yml
MÔ PHỎNG (không phải GitHub Actions thật) — chỉ tính ==, &amp;&amp;, || của biểu thức
group=prod-patch  update=patch     -&gt; AUTO-MERGE
group=prod-patch  update=minor     -&gt; human review
group=types       update=minor     -&gt; AUTO-MERGE
group=types       update=major     -&gt; human review
group=dev-tools   update=patch     -&gt; AUTO-MERGE
group=actions     update=patch     -&gt; human review
group=(none)      update=patch     -&gt; human review
group=dev-tools   update=(unknown) -&gt; human review</div>
<p>Dòng cuối đáng chú ý: không biết mức nhảy thì chờ người. Nếu viết điều kiện kiểu "khác major là được" (<code>!= ... semver-major</code>), giá trị rỗng cũng "khác major" và lọt qua. Đó là <strong>fail open</strong> (hỏng thì mở cửa); ta cần <strong>fail closed</strong> (hỏng thì đóng cửa).</p>
<p><strong>Chặn gói <code>0.x</code> với Dependabot.</strong> Biểu thức <code>if</code> trên chỉ nhìn tên nhóm và mức nhảy, nên một công cụ dev đi từ <code>0.4</code> lên <code>0.5</code> vẫn ra <code>AUTO-MERGE</code>. Hãy liệt kê tên các gói đang ở <code>0.x</code> vào <code>exclude-patterns</code> của <em>mọi</em> nhóm được tự merge (<code>types</code>, <code>dev-tools</code>, <code>prod-patch</code>), ví dụ <code>exclude-patterns: ["lab-chart"]</code>. Gói đó sẽ có PR riêng, không mang tên nhóm, nên chờ người. Danh sách này phải sửa tay: mỗi lần thêm phụ thuộc mới, kiểm xem nó có đang ở <code>0.x</code> không.</p>
<p>Kiểm cú pháp cả ba tệp cấu hình trước khi đẩy (tệp <code>renovate.json</code> nằm ở mục sau). Lệnh <code>actionlint</code> không in gì khi sạch:</p>
<pre><code class="language-javascript">// check.mjs — kiểm cú pháp ba tệp cấu hình trước khi đẩy lên kho.
import fs from 'node:fs';
import yaml from 'js-yaml';

for (const f of ['dependabot.yml', 'dependabot-automerge.yml']) {
  console.log(&#96;&#36;{f}: &#36;{Object.keys(yaml.load(fs.readFileSync(f, 'utf8'))).join(', ')}&#96;);
}
console.log(&#96;renovate.json: &#36;{Object.keys(JSON.parse(fs.readFileSync('renovate.json', 'utf8'))).join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node check.mjs
actionlint dependabot-automerge.yml</code></pre>
<div class="out">$ node check.mjs
dependabot.yml: version, updates
dependabot-automerge.yml: name, on, permissions, jobs
renovate.json: $schema, extends, timezone, schedule, prConcurrentLimit, minimumReleaseAge, internalChecksFilter, packageRules, vulnerabilityAlerts
$ actionlint dependabot-automerge.yml
[exit 0]</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có kho GitHub để thử) — trên kho của bạn, cần thấy:</strong> (kho phải là public, hoặc private thuộc gói Pro, Team hay Enterprise; kho private gói Free không có auto-merge và không ép được branch protection) sau khi bật <em>Allow auto-merge</em> trong Settings và đặt status check bắt buộc, một PR bản vá thuộc nhóm cho phép hiện trạng thái chờ tự gộp và chỉ gộp khi check xanh; PR major không có trạng thái đó. <code>actionlint</code> và mô phỏng không kiểm được quyền hay cài đặt kho. <strong>Đạt khi:</strong> bạn tự thấy một PR cố ý làm đỏ không được gộp.</p></div>
<p>Hai điều hay làm người mới mất cả buổi. Một: PR của Dependabot lấy bí mật từ kho <em>Dependabot secrets</em>, không phải Actions secrets, nên job test cần bí mật sẽ đỏ. Hai: theo tài liệu GitHub, sự kiện do <code>GITHUB_TOKEN</code> gây ra nói chung không tạo lượt workflow mới. Nếu bạn deploy bằng workflow <code>on: push</code>, hãy kiểm xem bản gộp tự động có kích hoạt nó không.</p>

<h3>Renovate: cùng ý tưởng, nhiều núm chỉnh hơn</h3>
<p><strong>Renovate</strong> là bot cập nhật mã nguồn mở của Mend, chạy được dưới dạng app cài vào kho hoặc tự chạy trên máy của bạn. Cấu hình nằm ở <code>renovate.json</code>:</p>
<pre><code class="language-json">{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended"],
  "timezone": "Asia/Ho_Chi_Minh",
  "schedule": ["* 0-6 * * 1"],
  "prConcurrentLimit": 5,
  "minimumReleaseAge": "7 days",
  "internalChecksFilter": "strict",
  "packageRules": [
    {
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "groupName": "dev tools",
      "automerge": true
    },
    {
      "matchDepTypes": ["dependencies"],
      "matchUpdateTypes": ["patch"],
      "groupName": "prod patches",
      "automerge": true
    },
    {
      "matchPackageNames": ["lab-orm", "lab-redis"],
      "groupName": "data layer",
      "automerge": false
    },
    {
      "matchUpdateTypes": ["major"],
      "minimumReleaseAge": "30 days",
      "automerge": false
    },
    {
      "matchCurrentVersion": "&lt;1.0.0",
      "groupName": "zero-ver",
      "automerge": false
    }
  ],
  "vulnerabilityAlerts": { "automerge": false }
}</code></pre>
<ul>
<li><code>extends</code> kế thừa <strong>preset</strong> (bộ cấu hình dựng sẵn). <code>config:recommended</code> bật Dependency Dashboard (một issue liệt kê mọi bản đang chờ) và gom sẵn nhiều gói cùng monorepo. Nó <em>không</em> tự đặt độ trễ; preset <code>config:best-practices</code> thì có độ trễ 3 ngày cho npm và ghim action theo digest.</li>
<li><code>schedule</code> viết kiểu cron năm trường, trường phút phải là <code>*</code>. <code>* 0-6 * * 1</code> là sáng thứ Hai từ 0 giờ đến trước 7 giờ, theo <code>timezone</code>.</li>
<li><code>prConcurrentLimit</code> là trần PR mở cùng lúc (mặc định 10). Còn <code>prHourlyLimit</code> mặc định 2, nên ngày đầu bạn thấy PR ra nhỏ giọt là bình thường.</li>
<li><code>internalChecksFilter: strict</code> (mặc định) giữ bản chưa đủ tuổi, không mở nhánh cho nó.</li>
</ul>
<p><code>packageRules</code> ngược với nhóm của Dependabot: <strong>mọi luật đều được xét, luật đứng sau ghi đè luật đứng trước</strong>. Vì vậy luật chung đặt trên, luật ngoại lệ đặt dưới:</p>
<pre><code class="language-javascript">// rules.mjs — MÔ PHỎNG packageRules: xét hết mọi luật, luật SAU ghi đè luật trước.
import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { updates } = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const depType = { production: 'dependencies', development: 'devDependencies' };
const level = (a, b) =&gt; {
  const [x, y] = [a, b].map((v) =&gt; v.split('.').map(Number));
  return x[0] !== y[0] ? 'major' : x[1] !== y[1] ? 'minor' : 'patch';
};
const settle = (u, lv) =&gt; {
  const s = { groupName: u.name, automerge: false, minimumReleaseAge: cfg.minimumReleaseAge };
  const hits = [];
  cfg.packageRules.forEach(({ matchDepTypes: d, matchUpdateTypes: t, matchPackageNames: n, matchCurrentVersion: c, ...set }, i) =&gt; {
    if (d &amp;&amp; !d.includes(depType[u.type])) return;
    if (t &amp;&amp; !t.includes(lv)) return;
    if (n &amp;&amp; !n.includes(u.name)) return;          // bản mô phỏng chỉ so tên chính xác
    if (c &amp;&amp; !(c === '&lt;1.0.0' &amp;&amp; u.from.startsWith('0.'))) return;   // chỉ hiểu đúng khoảng "&lt;1.0.0"
    Object.assign(s, set);
    hits.push(i + 1);
  });
  return { ...s, hits };
};

console.log('MÔ PHỎNG (không phải Renovate thật) — quy tắc theo Renovate configuration options');
console.log('update                          rules  group          automerge  age gate');
for (const u of updates) {
  const best = new Map();                           // major tách riêng (separateMajorMinor)
  for (const [v, age] of u.versions) {
    const lv = level(u.from, v);
    const s = settle(u, lv);
    const need = Number.parseInt(s.minimumReleaseAge, 10);
    const key = lv === 'major' ? 'major' : 'non-major';
    const cur = best.get(key);
    const ok = age &gt;= need;
    if (!cur || ok || !cur.ok) best.set(key, { v, lv, age, need, ok, s });   // versions xếp tăng dần
  }
  for (const { v, lv, age, need, ok, s } of best.values()) {
    console.log(&#96;&#36;{&#96;&#36;{u.name} &#36;{v} [&#36;{lv}]&#96;.padEnd(31)} &#36;{(s.hits.join(',') || '-').padEnd(6)} &#36;{s.groupName.padEnd(14)} &#36;{String(s.automerge).padEnd(10)} &#36;{ok ? 'pass' : &#96;wait &#36;{need - age}d&#96;}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node rules.mjs renovate.json updates.json</code></pre>
<div class="out">$ node rules.mjs renovate.json updates.json
MÔ PHỎNG (không phải Renovate thật) — quy tắc theo Renovate configuration options
update                          rules  group          automerge  age gate
lab-http 4.2.1 [patch]          2      prod patches   true       pass
lab-log 9.2.0 [minor]           -      lab-log        false      pass
lab-orm 6.0.0 [major]           3,4    data layer     false      pass
lab-redis 4.6.2 [patch]         2,3    data layer     false      pass
lab-zod 3.22.1 [patch]          2      prod patches   true       pass
types-node 22.5.0 [minor]       1      dev tools      true       pass
types-express 4.17.3 [patch]    1      dev tools      true       pass
lint-core 9.4.0 [minor]         1      dev tools      true       wait 1d
lint-ts 8.3.0 [minor]           1      dev tools      true       wait 2d
test-runner 2.0.4 [patch]       1      dev tools      true       pass
test-runner 3.0.0 [major]       4      test-runner    false      wait 10d</div>
<p>Xem dòng <code>lab-redis</code>: luật 2 cho tự merge bản vá, luật 3 (tầng dữ liệu) đứng sau nên thắng, thành "chờ người". <code>test-runner</code> có hai dòng vì Renovate mặc định tách major khỏi minor/patch (<code>separateMajorMinor</code>). Mô phỏng này <em>bỏ qua</em> preset trong <code>extends</code>, lịch, trần PR và kiểu khớp tên bằng glob.</p>
<p><strong>Chặn gói <code>0.x</code> (luật 5).</strong> <code>matchCurrentVersion: "&lt;1.0.0"</code> khớp theo phiên bản <em>đang dùng</em>. Luật đứng cuối nên ghi đè <code>automerge: true</code> của luật 1 và 2; <code>groupName</code> riêng giữ các gói này ngoài hai nhóm tự merge. Thử với hai gói bịa trong tệp <code>updates-0x.json</code>:</p>
<pre><code class="language-json">{
  "_note": "DỮ LIỆU BỊA cho bài học: gói lab-*, phiên bản và tuổi đều không có thật.",
  "updates": [
    { "name": "lab-chart", "type": "development", "from": "0.4.2", "versions": [["0.5.0", 20]] },
    { "name": "lab-queue", "type": "production",  "from": "0.8.1", "versions": [["0.8.2", 20]] }
  ]
}</code></pre>
<pre><code class="language-bash">node rules.mjs renovate.json updates-0x.json</code></pre>
<div class="out">$ node rules.mjs renovate.json updates-0x.json
MÔ PHỎNG (không phải Renovate thật) — quy tắc theo Renovate configuration options
update                          rules  group          automerge  age gate
lab-chart 0.5.0 [minor]         1,5    zero-ver       false      pass
lab-queue 0.8.2 [patch]         2,5    zero-ver       false      pass</div>
<p><code>lab-chart</code> khớp luật 1 rồi bị luật 5 ghi đè; <code>lab-queue</code> cũng vậy với luật 2. Cả hai chờ người.</p>
<p><strong>PR vá bảo mật (<code>vulnerabilityAlerts</code>).</strong> Mặc định khối này không tắt <code>automerge</code>, nên bản vá mức patch của một gói trong <code>dependencies</code> vẫn khớp luật 2 và được máy gộp. Dòng <code>"vulnerabilityAlerts": { "automerge": false }</code> giữ loại PR này cho người duyệt. Trên GitHub, Renovate chỉ mở được PR loại này khi kho đã bật <em>Dependency graph</em> và <em>Dependabot alerts</em>, và app (hoặc token) của Renovate được <strong>quyền đọc Dependabot alerts</strong>. Mô phỏng <code>rules.mjs</code> không mô phỏng khối này.</p>
<p>Kiểm cấu hình bằng công cụ chính thức, trên máy bạn:</p>
<pre><code class="language-bash">npx --yes --package renovate -- renovate-config-validator --strict</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài Renovate) — trên máy bạn, cần thấy:</strong> công cụ đọc tệp cấu hình ở vị trí mặc định và báo hợp lệ, hoặc chỉ ra khoá sai, khoá cần đổi tên. <strong>Đạt khi:</strong> lệnh kết thúc với mã thoát 0.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép thứ tự luật của công cụ này sang công cụ kia.</strong> Dependabot lấy nhóm <em>đầu tiên</em> khớp. Renovate để luật <em>cuối cùng</em> thắng. Chép ngược thì gói nhạy cảm (ORM, client Redis, thư viện xác thực) lặng lẽ rơi vào nhóm tự merge. Cách tránh: viết một bảng "gói này phải ra kết quả gì" và kiểm lại mỗi lần sửa luật.</p></div>

<h3>Lịch cập nhật: chọn giờ có người trực</h3>
<table><thead><tr><th>Loại</th><th>Nhịp gợi ý</th><th>Ai gộp</th><th>Chờ</th></tr></thead><tbody>
<tr><td>PR vá lỗ hổng</td><td>Ngay khi có</td><td>Người, ưu tiên theo bài 4.3</td><td>Không</td></tr>
<tr><td>Patch/minor công cụ dev</td><td>Hằng tuần</td><td>Máy, nếu test xanh</td><td>7 ngày</td></tr>
<tr><td>Patch production</td><td>Hằng tuần</td><td>Máy, nếu có test hành vi</td><td>7 ngày</td></tr>
<tr><td>GitHub Actions</td><td>Hằng tuần</td><td>Người, đọc SHA mới</td><td>7 ngày</td></tr>
<tr><td>Major</td><td>Có kế hoạch, mỗi lần một cái</td><td>Người</td><td>30 ngày</td></tr>
</tbody></table>
<p>Hàng đầu được cấu hình giữ như sau: với Renovate là <code>vulnerabilityAlerts.automerge: false</code>; với Dependabot, PR bảo mật trong tệp mẫu không thuộc nhóm nào (các nhóm chỉ áp cho version updates), nên workflow để người duyệt.</p>
<p>Đây là gợi ý để bắt đầu, không phải chuẩn bắt buộc. Trong tệp mẫu, thứ Hai 08:00 giờ <code>Asia/Ho_Chi_Minh</code> (UTC+7) tức 01:00 UTC. Tránh chiều thứ Sáu: gộp xong mà hỏng thì cuối tuần không ai xem. <code>schedule</code> của Renovate chỉ nói <em>được làm lúc nào</em>; nó không tự đánh thức bot, nên nếu tự chạy Renovate, bạn phải cho nó chạy trong khung giờ đó. Renovate còn có <code>lockFileMaintenance</code> (mặc định tắt) để định kỳ làm mới lockfile, tệp khoá chính xác mọi phiên bản.</p>

<h3>Góc kẻ xấu, và nếu… thì sao</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chiếm một gói, đăng bản "patch"</div><div class="lz-nsub">Hy vọng bot tự merge trong đêm. Chặn bằng độ trễ, tắt script cài đặt và chỉ tự merge nhóm hẹp.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chiếm một action trong CI</div><div class="lz-nsub">Vụ tj-actions/changed-files (CVE-2025-30066, 03/2025): action bị chèn mã làm lộ bí mật trong log. Ghim SHA, và người đọc PR đổi SHA.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đẩy thêm commit vào PR của bot</div><div class="lz-nsub">Người có quyền ghi vẫn làm được, và auto-merge đã bật không tự tắt. Xem cách chặn ngay dưới sơ đồ.</div></div></div>
</div>
<p><strong>Chặn mục 3.</strong> Điều kiện <code>pull_request.user.login</code> chỉ nói ai <em>mở</em> PR; người khác đẩy thêm commit thì tác giả vẫn là <code>dependabot[bot]</code>. Chọn theo cài đặt nhánh chính:</p>
<ul>
<li><strong>Nhánh bắt buộc ít nhất 1 lượt duyệt (approval):</strong> bật thêm <em>Dismiss stale pull request approvals when new commits are pushed</em>, để lượt duyệt cũ mất hiệu lực khi diff đổi. Workflow trong bài không tự duyệt, nên khi đó PR vẫn chờ một người bấm duyệt rồi mới tự gộp.</li>
<li><strong>Nhánh không bắt buộc duyệt</strong> (đúng kiểu workflow trong bài tự gộp): không có gì để "duyệt lại". Vì vậy job có thêm <code>github.actor == 'dependabot[bot]'</code>: khi người khác đẩy commit, lượt chạy đó bị bỏ qua. Nhưng điều kiện này <strong>không huỷ auto-merge đã bật từ trước</strong>; commit mới vẫn được gộp khi check xanh. Phải tắt tay: <code>gh pr merge --disable-auto &lt;URL của PR&gt;</code>.</li>
</ul>
<p>Cả hai trường hợp: giữ ít người có quyền ghi.</p>
<ul>
<li><strong>Nếu</strong> có lỗ hổng nghiêm trọng mà bản vá mới đăng một giờ? Đường bảo mật không chờ cooldown, nhưng người phải đọc: đúng gói, đúng tác giả, thay đổi có hợp lý không.</li>
<li><strong>Nếu</strong> PR nhóm bị đỏ? Tách gói gây lỗi ra (thêm vào <code>exclude-patterns</code> hoặc một luật riêng), đừng tắt test.</li>
<li><strong>Nếu</strong> major cứ bị để đó mãi? Đặt người sở hữu và hạn. Viết <code>ignore</code> cho <code>version-update:semver-major</code> làm PR biến mất, nhưng món nợ vẫn còn.</li>
</ul>
<p>Test xanh cũng không có nghĩa ảnh Docker chạy được. cuongthai.com từng gặp ngày 18/08/2026: build và đẩy ảnh đều xanh, nhưng backend khởi động lại vô tận vì dùng nhầm Dockerfile. Cổng cho cập nhật nên có thêm một bước <em>khởi động ứng dụng thật và gọi thử</em>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern tuần đầu</strong> hay được giao: "dọn đống PR của bot". Việc đúng là phân loại theo bảng trên, đọc changelog (nhật ký thay đổi) của major, và ghi lại PR nào bị chặn vì sao. Đừng bấm gộp hàng loạt.</li>
<li>Mỗi kho có người sở hữu hàng đợi, thường luân phiên theo tuần. Security champion (người trong đội dev lo bảo mật) xem PR bảo mật trước.</li>
<li>Đội nhiều kho viết một preset Renovate chung để các kho <code>extends</code>, sửa chính sách một chỗ.</li>
<li>Dự án outsourcing: có khách cấm tự merge, bắt mọi thay đổi có phiếu và người duyệt. Khi đó vẫn gom nhóm và vẫn chờ, chỉ bỏ cửa 5 tự động. Hỏi trưởng dự án trước khi bật.</li>
<li>Khách dùng GitLab hay Azure DevOps thì Dependabot của GitHub không đi theo; xem tài liệu Renovate cho nền tảng đó, và <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">bài 8.8</a> cho các cổng.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>Theo mô tả hiện tại, GitHub Actions của cuongthai.com chỉ chạy lint và typecheck, còn deploy là script chạy tay. Lint và typecheck không bắt được lỗi kiểu "làm tròn xuống" ở demo trên. Vì vậy bước hợp lý là: bật version updates có gom nhóm và cooldown, <strong>chưa bật tự merge</strong>, mỗi tuần dành một buổi duyệt. Deploy bằng tay đang là một cửa an toàn tình cờ: gộp xong chưa lên production ngay.</p>
<p>Dự án rất ít phụ thuộc, một người làm, thì cập nhật tay hằng tháng kèm cảnh báo bảo mật có thể đủ. Cơ chế này đáng dùng khi PR dồn lại không ai đọc, khi có nhiều kho, hoặc khi test hành vi đủ tốt để máy gộp thay người.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<table><thead><tr><th>Cấp độ và câu hỏi</th><th>Trả lời mẫu</th><th>Hỏi tiếp, và lỗi hay gặp</th></tr></thead><tbody>
<tr><td>Intern: Vì sao phải gom PR cập nhật?</td><td>Giảm nhiễu để người còn đọc; gom theo rủi ro và cách kiểm, major để riêng.</td><td>"Vì sao không gom hết?" Vì một gói hỏng làm kẹt tất cả. Lỗi: chỉ nói "cho gọn".</td></tr>
<tr><td>Fresher: Khi nào cho tự merge?</td><td>Mức nhảy thấp, không phải gói 0.x, nhóm được liệt kê rõ, check bắt buộc gồm test hành vi.</td><td>"Patch thì chắc an toàn chứ?" Không, semver là lời hứa. Lỗi: quên check bắt buộc.</td></tr>
<tr><td>1–2 năm: Cooldown giải quyết gì, không giải quyết gì?</td><td>Né bản độc bị gỡ sớm; không bắt được bản độc nằm lâu; không áp cho đường vá bảo mật.</td><td>"Đặt 30 ngày cho chắc?" Bản sửa lỗi cũng tới chậm. Lỗi: coi cooldown là máy quét.</td></tr>
<tr><td>3+ năm: Thiết kế chính sách cho nhiều kho.</td><td>Preset chung, phân tầng rủi ro, đường bảo mật riêng có SLA (hạn xử lý), đo tuổi PR và tỉ lệ bị hoàn tác.</td><td>"Token của bot bị lộ thì sao?" Quyền tối thiểu, không chạy mã PR trong job có quyền ghi. Lỗi: chỉ kể tên công cụ.</td></tr>
</tbody></table>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>dependabot.yml</code>, đưa nhóm <code>dev-tools</code> lên trước <code>types</code>, chạy <code>node plan.mjs dependabot.yml updates.json</code>. Nhóm nào biến mất, vì sao?</li>
<li>Trong <code>renovate.json</code>, đổi chỗ luật 2 và luật 3, chạy <code>node rules.mjs renovate.json updates.json</code> và xem dòng <code>lab-redis</code>. Trả lại như cũ.</li>
<li>Trong <code>dependabot-automerge.yml</code>, thay hai phép so patch/minor bằng một phép <code>!= 'version-update:semver-major'</code>, chạy <code>node decide.mjs dependabot-automerge.yml</code>. Trả lại như cũ.</li>
<li>Trong <code>03-test-gate.mjs</code>, đổi <code>'floor'</code> thành <code>'ceil'</code> và chạy lại: bản cập nhật đúng hành vi phải qua cả hai bộ test.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 chỉ còn nhóm <code>dev-tools</code> chứa cả hai gói <code>types-*</code> (4 PR); bước 2 <code>lab-redis</code> thành <code>prod patches</code> và <code>true</code>; bước 3 dòng <code>(unknown)</code> đổi thành <code>AUTO-MERGE</code>; bước 4 cả hai lượt in <code>AUTO-MERGED</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Dependency group (nhóm phụ thuộc)</span><span class="v">Luật gộp nhiều bản cập nhật vào một PR.</span></div>
<div class="kv"><span class="k">Auto-merge (tự gộp)</span><span class="v">Gộp PR khi điều kiện bắt buộc đã đạt, không cần bấm.</span></div>
<div class="kv"><span class="k">Required status check (kiểm tra bắt buộc)</span><span class="v">Job phải xanh thì nhánh được bảo vệ mới nhận PR.</span></div>
<div class="kv"><span class="k">Cooldown / minimumReleaseAge (độ trễ phát hành)</span><span class="v">Bản mới phải đủ số ngày tuổi mới được đề nghị.</span></div>
<div class="kv"><span class="k">Preset (cấu hình dựng sẵn)</span><span class="v">Bộ luật Renovate kế thừa qua <code>extends</code>.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không chắc thì không cho qua.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gom theo rủi ro và cách kiểm; major đứng riêng.</li>
<li>Dependabot lấy nhóm đầu tiên khớp; Renovate để luật sau ghi đè.</li>
<li>Tự merge chỉ an toàn bằng test và check bắt buộc đứng sau nó; gói <code>0.x</code> phải loại ra.</li>
<li>Độ trễ phát hành né được đợt bị gỡ sớm, không né được cửa hậu nằm lâu và không che hết gói con.</li>
<li>Bản vá bảo mật đi đường riêng, không chờ lịch và cooldown.</li>
<li>Lịch cập nhật nên rơi vào lúc có người xử lý khi hỏng.</li>
</ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">bài 4.5</a> về giấy phép và chính sách phụ thuộc, rồi <a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">lab chương 4</a>. Ghim action theo SHA sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>.</p>
<a class="link-card" href="https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Dependabot options reference</span><span class="lc-sub">groups, cooldown, schedule, open-pull-requests-limit, ignore.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/dependabot/working-with-dependabot/automating-dependabot-with-github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Automating Dependabot with GitHub Actions</span><span class="lc-sub">fetch-metadata và ví dụ tự merge chính thức.</span></span>
</a>
<a class="link-card" href="https://github.com/dependabot/fetch-metadata" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">dependabot/fetch-metadata</span><span class="lc-sub">Các output: update-type, dependency-group và hơn thế.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/automatically-merging-a-pull-request" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitHub: auto-merging a pull request</span><span class="lc-sub">Điều kiện để một PR được tự gộp.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/configuration-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Renovate configuration options</span><span class="lc-sub">packageRules, schedule, các trần PR, vulnerabilityAlerts.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/key-concepts/minimum-release-age/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">Renovate: minimum release age</span><span class="lc-sub">Chờ theo từng phiên bản, và khi thiếu ngày đăng thì sao.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/key-concepts/automerge/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Renovate: automerge</span><span class="lc-sub">Tự merge chờ test thế nào, và cảnh báo về check bắt buộc.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA: tj-actions/changed-files</span><span class="lc-sub">Tư vấn chính thức về CVE-2025-30066.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">PyPI: Ultralytics attack analysis</span><span class="lc-sub">Phân tích chính thức các bản phát hành độc.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — License compliance and dependency policy|||4.5 — Tuân thủ giấy phép và chính sách phụ thuộc",
      slug: "dso-4-5-giay-phep",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhận ra rủi ro GPL/AGPL, viết danh sách giấy phép cho phép có ngoại lệ có hạn, phát hiện gói bị bỏ rơi và đọc OpenSSF Scorecard đúng cách.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Licences and dependency policy</span>
<h2>A package with no vulnerability at all can still mean you may not sell your product</h2>
<p class="lead">Every library you install comes with a <strong>licence</strong>: the conditions its author sets for using the code. This lesson answers what GPL/AGPL do to a closed product, how to write an allowlist, how to spot an abandoned package, and how to read an OpenSSF Scorecard result. You will finish with a gate you can run, which stops a pull request (PR) and shows the reason and the path the package took.</p>
<div class="callout warn"><p><strong>This is not legal advice.</strong> The lesson teaches how an engineer detects an issue and hands it to the right person. Whether a licence works for a particular product is decided by the legal team or the client.</p></div>

<h3>What you already know, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>: <code>npm audit</code> and Dependabot report packages with published vulnerabilities. They do not answer "are we allowed to use this?" or "is anyone still looking after it?".</p></div>
<p>The earlier lessons of this chapter dealt with vulnerabilities: scanning (<a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">4.2</a>), prioritising (<a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3</a>), updating (<a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">4.4</a>). This one covers the other two risks of a dependency: <strong>legal</strong> risk and <strong>project health</strong>.</p>
<p>An everyday picture: a vulnerability check asks whether an ingredient has expired. A licence check asks whether the supplier lets you resell a dish made from it. A health check asks whether the supplier is still open.</p>

<h3>Licence families in plain words</h3>
<p><strong>Copyleft</strong> ("share onwards on the same terms") means you may use and change the code, but when you pass it on you must give the recipient the same rights, with source code. Licences differ in how far that reaches.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Permissive</span><span class="lz-v">MIT, ISC, BSD, Apache-2.0. Your product may stay closed; keep the copyright and licence notices.</span></div>
<div class="lz-layer"><span class="lz-k">File-level copyleft</span><span class="lz-v">MPL-2.0. MPL files (including your edits to them) stay MPL; new files containing no MPL code follow your own licence.</span></div>
<div class="lz-layer"><span class="lz-k">Weak (library) copyleft</span><span class="lz-v">LGPL. An application using the library may stay closed if conditions are met, including that the recipient can swap in a modified library.</span></div>
<div class="lz-layer"><span class="lz-k">Strong copyleft</span><span class="lz-v">GPL. When you convey a work based on it, the whole work goes under GPL, with source.</span></div>
<div class="lz-layer"><span class="lz-k">Network copyleft</span><span class="lz-v">AGPL. Like GPL, plus an obligation when you modify it and others use your version over a network.</span></div>
<div class="lz-layer"><span class="lz-k">Source visible, with restrictions</span><span class="lz-v">SSPL-1.0, BUSL-1.1. Not approved by the OSI (the body that approves open-source licences).</span></div>
<div class="lz-layer"><span class="lz-k">No licence</span><span class="lz-v">Public on the internet does not mean free to use. By default treat it as not permitted.</span></div>
</div>
<p><strong>SPDX</strong> is a standard set of short licence codes, like airport codes. The <code>license</code> field in <code>package.json</code> should hold an SPDX code, or an expression such as <code>(MIT OR GPL-3.0-only)</code>. The old codes <code>GPL-3.0</code> and <code>AGPL-3.0</code> are deprecated by SPDX: write <code>-only</code> (this version) or <code>-or-later</code> (this version or newer).</p>
<p>Apache-2.0 differs from MIT in two points interviewers like: contributors give an explicit <strong>patent grant</strong>, and if the package ships a <code>NOTICE</code> file your distribution must carry its attribution notices.</p>

<h3>GPL/AGPL in a closed product: first ask "do we convey it?"</h3>
<p>The key word in GPL-3.0 is <strong>convey</strong>: enabling another party to make or receive copies. The text says outright that mere interaction with a user over a network, with no transfer of a copy, is <em>not</em> conveying. You may make and run works you do not convey without conditions, as long as your licence remains in force. When you convey compiled code, you must convey the corresponding source too.</p>
<table><thead><tr><th>Situation</th><th>Is a copy handed over?</th><th>What to do</th></tr></thead><tbody>
<tr><td>Internal tool, run only by your own company</td><td>Usually not</td><td>Still record it; ask if you later plan to sell it</td></tr>
<tr><td>SaaS backend (software sold as a web service)</td><td>GPL: network interaction is not conveying. AGPL: see below</td><td>GPL needs review; AGPL goes to legal</td></tr>
<tr><td>Frontend JavaScript downloaded to the browser</td><td>Yes: code is sent to the user's machine</td><td>Treat it as distributed software</td></tr>
<tr><td>Mobile app, desktop app, a device you sell</td><td>Yes</td><td>Judge it in the "shipped" context</td></tr>
<tr><td>Outsourcing: handing code or a Docker image to a client</td><td>Usually yes: the client is another party</td><td>Follow the contract and the client's list</td></tr>
</tbody></table>
<p><strong>AGPL-3.0 section 13</strong> closes exactly the SaaS gap: if you <strong>modify</strong> the program and users interact with your version remotely over a network, you must prominently offer them the corresponding source of your version, at no charge. When you merge an AGPL library into your own backend, the "modified program" may take in your code as well. That is why many organisations ban AGPL in closed products instead of arguing case by case.</p>
<p>How far GPL reaches depends on whether the two parts form <strong>one program</strong>. The GPL text says that merely putting independent works side by side on the same storage medium (an <em>aggregate</em>) does not apply GPL to the other parts. Pulling a library into your process with <code>require</code>/<code>import</code> is a different matter; the exact line is debated, so do not rule on it yourself.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Which licence?</span><span class="lz-d">Read both the declared field and the LICENSE file.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">How did it get in?</span><span class="lz-d">Direct or pulled in by another package; production or development only.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">What do we give to whom?</span><span class="lz-d">A network service, a JS bundle, an app, delivered source.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Who decides?</span><span class="lz-d">On the allowlist it passes; otherwise it goes to legal.</span></div>
</div>
<p><strong>What if you find out late?</strong> GPL-3.0 section 8 offers a way to regain your rights once you stop violating; for example, someone notified by a copyright holder for the first time who cures within 30 days is permanently reinstated for that holder. It is not a free apology: removing a library that has grown into your product costs far more than stopping it at the first PR.</p>
<p>A licence can also <strong>change between versions</strong>. In August 2023 HashiCorp moved Terraform from MPL 2.0 to Business Source License 1.1, and the Linux Foundation announced the OpenTofu fork on 20 September 2023. So the gate must run again on every version upgrade, not only when a package is added.</p>

<h3>Set up the practice bench</h3>
<p>You need Node 22 or later and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Make an empty folder, your practice folder, and type every command there. Every code block that is a file has a "Save as …" line right before it: copy the block into a file of that name, in this folder. Terminal command blocks are run, not saved. First install the package:</p>
<pre><code class="language-bash">npm install js-yaml@4.2.0
mkdir real-app &amp;&amp; cd real-app
npm init -y
npm install js-yaml@4.2.0
cd ..</code></pre>
<p>Output was captured on the authoring machine (macOS arm64, Node 26.8.1). There, <code>real-app</code> used copies of those two packages that were already present. All <code>lab-*</code> packages are <strong>invented</strong>. "MÔ PHỎNG" in the output means SIMULATION.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inventory</div><div class="lz-nsub">inventory.mjs — which package, which licence, which path in.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Judge the expression</div><div class="lz-nsub">spdx.mjs + policy.json — allow, review, deny, unknown.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gate</div><div class="lz-nsub">license-gate.mjs — time-limited exceptions, exit code 1 to block.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Health and Scorecard</div><div class="lz-nsub">Two signals for a person to judge, not an automatic verdict.</div></div></div>
</div>

<h3>Try it 1: inventory, including packages you never typed</h3>
<p>A <strong>transitive dependency</strong> is a package pulled in by one of yours. Its licence binds you just like a package you chose. The program walks from <code>package.json</code> through the folders of <code>node_modules</code>:</p>
<p>Save as <code>inventory.mjs</code>:</p>
<pre><code class="language-javascript">// inventory.mjs — walk from package.json through node_modules, recording how each package got in.
import fs from 'node:fs';
import path from 'node:path';

const readJson = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));

// find a package the way Node does: nearest node_modules, then upwards
function find(name, from) {
  for (let dir = path.resolve(from); ; dir = path.dirname(dir)) {
    const hit = path.join(dir, 'node_modules', name);
    if (fs.existsSync(path.join(hit, 'package.json'))) return hit;
    if (dir === path.dirname(dir)) throw new Error(&#96;missing package: &#36;{name} (run npm ci first)&#96;);
  }
}

export function inventory(appDir) {
  const app = readJson(path.join(appDir, 'package.json'));
  const seen = new Map();
  // production branch first: a package used by both counts as production
  for (const [field, scope] of [['dependencies', 'prod'], ['devDependencies', 'dev']]) {
    const queue = Object.keys(app[field] ?? {}).map((n) =&gt; ({ name: n, from: appDir, via: [] }));
    while (queue.length) {
      const { name, from, via } = queue.shift();
      const dir = find(name, from);
      if (seen.has(dir)) continue;
      const pkg = readJson(path.join(dir, 'package.json'));
      // the current "license" field is a string; the old object/array styles are deprecated
      const license = typeof pkg.license === 'string' ? pkg.license : null;
      const legacy = !license &amp;&amp; (pkg.license || pkg.licenses) ? 'old format' : null;
      const text = fs.existsSync(path.join(dir, 'LICENSE')) ? fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8') : '';
      seen.set(dir, { id: &#96;&#36;{pkg.name}@&#36;{pkg.version}&#96;, scope, license, legacy, text, path: [...via, pkg.name].join(' &gt; ') });
      for (const dep of Object.keys(pkg.dependencies ?? {})) queue.push({ name: dep, from: dir, via: [...via, pkg.name] });
    }
  }
  return [...seen.values()];
}</code></pre>
<p>Save as <code>01-inventory.mjs</code>:</p>
<pre><code class="language-javascript">// Licence inventory of one application. Usage: node 01-inventory.mjs &lt;app-folder&gt;
import { inventory } from './inventory.mjs';

for (const p of inventory(process.argv[2])) {
  console.log(&#96;&#36;{p.id.padEnd(18)} &#36;{p.scope.padEnd(5)} &#36;{(p.license ?? '(none)').padEnd(12)} &#36;{p.path}&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-inventory.mjs real-app</code></pre>
<div class="out">js-yaml@4.2.0      prod  MIT          js-yaml
argparse@2.0.1     prod  Python-2.0   js-yaml &gt; argparse</div>
<p>These are real packages. You chose <code>js-yaml</code> (MIT); it brings <code>argparse</code>, licensed <code>Python-2.0</code>. A hastily written allowlist can easily miss that code.</p>
<p>This cut-down version <strong>ignores</strong> <code>peerDependencies</code> and <code>optionalDependencies</code>, and reads only a file named exactly <code>LICENSE</code>. A package entering through those two fields slips past. Use it to understand the mechanism, not to replace a real scanner.</p>

<h3>Try it 2: SPDX expressions and the allowlist</h3>
<p>An <strong>allowlist</strong> names what may pass; everything else stops. A <strong>denylist</strong> does the reverse, so an unfamiliar licence gets through. A guard holding a guest list behaves very differently from a guard holding a list of banned people.</p>
<p>The policy file is split by <strong>context</strong>: <code>saas</code> (run as a service) and <code>shipped</code> (copies leave the organisation). Its contents are a learning example:</p>
<p>Save as <code>policy.json</code>:</p>
<pre><code class="language-json">{
  "_note": "SAMPLE policy for the lesson, not legal advice. Your legal team decides the real lists.",
  "contexts": {
    "saas": {
      "allow": ["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD"],
      "review": ["MPL-2.0", "LGPL-2.1-only", "LGPL-2.1-or-later", "LGPL-3.0-only", "LGPL-3.0-or-later",
                 "GPL-2.0-only", "GPL-2.0-or-later", "GPL-3.0-only", "GPL-3.0-or-later"],
      "deny": ["AGPL-3.0-only", "AGPL-3.0-or-later", "SSPL-1.0"]
    },
    "shipped": {
      "allow": ["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD"],
      "review": ["MPL-2.0", "LGPL-2.1-only", "LGPL-2.1-or-later", "LGPL-3.0-only", "LGPL-3.0-or-later"],
      "deny": ["GPL-2.0-only", "GPL-2.0-or-later", "GPL-3.0-only", "GPL-3.0-or-later", "AGPL-3.0-only", "AGPL-3.0-or-later", "SSPL-1.0"]
    }
  },
  "exceptions": []
}</code></pre>
<p>Each code in the policy is matched <strong>character for character</strong>. <code>GPL-3.0-only</code> and <code>GPL-3.0-or-later</code> are two different codes, so GPL, LGPL and AGPL each need both forms listed. Leave one out and a package using it comes out <code>UNKNOWN</code> instead of landing in its proper lane.</p>
<p>Expressions must be read correctly: <code>OR</code> lets you pick one branch; <code>AND</code> means obeying both; <code>WITH</code> is a licence plus an exception and has to be judged as its own thing.</p>
<p>Save as <code>spdx.mjs</code>:</p>
<pre><code class="language-javascript">// spdx.mjs — reads SPDX expressions such as "(MIT OR GPL-3.0-only) AND Apache-2.0".
// Precedence: WITH, then AND, then OR. Cut-down: the "+" suffix is not handled.
const RANK = { ALLOW: 0, REVIEW: 1, UNKNOWN: 2, DENY: 3 };
const best = (a, b) =&gt; (RANK[a] &lt;= RANK[b] ? a : b);   // OR: we may pick the easiest branch
const worst = (a, b) =&gt; (RANK[a] &gt;= RANK[b] ? a : b);  // AND: both must be obeyed

export function judge(expression, classify) {
  const t = expression.match(/&#92;(|&#92;)|[^&#92;s()]+/g) ?? [];
  let i = 0;
  const atom = () =&gt; {
    if (t[i] === '(') { i++; const v = or(); if (t[i++] !== ')') throw new Error('missing )'); return v; }
    let id = t[i++];
    if (!id || /^(AND|OR|WITH|&#92;))$/.test(id)) throw new Error('bad expression');
    if (t[i] === 'WITH') { id += &#96; WITH &#36;{t[i + 1]}&#96;; i += 2; }
    return classify(id);
  };
  const and = () =&gt; { let v = atom(); while (t[i] === 'AND') { i++; v = worst(v, atom()); } return v; };
  const or = () =&gt; { let v = and(); while (t[i] === 'OR') { i++; v = best(v, and()); } return v; };
  try { const v = or(); return i === t.length ? v : 'UNKNOWN'; } catch { return 'UNKNOWN'; }
}</code></pre>
<p>Save as <code>03-spdx.mjs</code>:</p>
<pre><code class="language-javascript">// A few SPDX expressions and the verdict of the "shipped" policy.
import fs from 'node:fs';
import { judge } from './spdx.mjs';

const lists = JSON.parse(fs.readFileSync('policy.json', 'utf8')).contexts.shipped;
const classify = (id) =&gt;
  lists.allow.includes(id) ? 'ALLOW' : lists.review.includes(id) ? 'REVIEW' : lists.deny.includes(id) ? 'DENY' : 'UNKNOWN';

for (const e of [
  'MIT', 'Python-2.0', '(MIT OR GPL-3.0-only)', 'MIT AND GPL-3.0-only', 'GPL-3.0-or-later', 'LGPL-2.1-or-later', 'Apache-2.0 AND MIT',
  'GPL-2.0-only WITH Classpath-exception-2.0', 'GPL-3.0', 'UNLICENSED', 'SEE LICENSE IN LICENSE',
]) console.log(&#96;&#36;{e.padEnd(42)} &#36;{judge(e, classify)}&#96;);</code></pre>
<pre><code class="language-bash">node 03-spdx.mjs</code></pre>
<div class="out">MIT                                        ALLOW
Python-2.0                                 UNKNOWN
(MIT OR GPL-3.0-only)                      ALLOW
MIT AND GPL-3.0-only                       DENY
GPL-3.0-or-later                           DENY
LGPL-2.1-or-later                          REVIEW
Apache-2.0 AND MIT                         ALLOW
GPL-2.0-only WITH Classpath-exception-2.0  UNKNOWN
GPL-3.0                                    UNKNOWN
UNLICENSED                                 UNKNOWN
SEE LICENSE IN LICENSE                     UNKNOWN</div>
<p><code>UNKNOWN</code> does not mean "bad". It means "the policy says nothing yet", and the gate must <strong>fail closed</strong> (when unsure, shut). In npm, <code>UNLICENSED</code> means the owner grants <em>no</em> rights to others. Do not confuse it with <code>Unlicense</code>, which is the name of a different licence.</p>

<h3>Try it 3: block, fix, scan again</h3>
<p>Build a fake application made only of <code>package.json</code> files, with each kind of trouble planted on purpose:</p>
<p>Save as <code>make-app.mjs</code>:</p>
<pre><code class="language-javascript">// make-app.mjs — builds a FAKE application (demo-app/) made of package.json files only. Installs nothing.
// Usage:     node make-app.mjs          (with problems)
//            node make-app.mjs --fixed  (AGPL and unlicensed libraries replaced)
import fs from 'node:fs';

const fixed = process.argv.includes('--fixed');
fs.rmSync('demo-app', { recursive: true, force: true });

function pkg(name, version, extra = {}, licenseText) {
  const dir = &#96;demo-app/node_modules/&#36;{name}&#96;;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(&#96;&#36;{dir}/package.json&#96;, JSON.stringify({ name, version, ...extra }, null, 2));
  if (licenseText) fs.writeFileSync(&#96;&#36;{dir}/LICENSE&#96;, licenseText);
}

pkg('lab-http', '4.2.1', { license: 'MIT', dependencies: { 'lab-parse': '^1.0.0' } });
// package.json declares ISC but the LICENSE file is AGPL
pkg('lab-parse', '1.0.3', { license: 'ISC' }, 'GNU AFFERO GENERAL PUBLIC LICENSE&#92;nVersion 3&#92;n');
pkg('lab-report', '2.0.0', { license: 'MIT', dependencies: { 'lab-pdf-core': '^3.0.0' } });
pkg('lab-pdf-core', '3.1.0', { license: 'AGPL-3.0-only' });
pkg('lab-report-lite', '1.2.0', { license: 'Apache-2.0' });
pkg('lab-image', '5.0.0', { license: 'GPL-3.0-only' });
pkg('lab-dual', '1.4.0', { license: '(MIT OR GPL-3.0-only)' });
pkg('lab-qr', '0.9.0', { license: 'MPL-2.0' });
pkg('lab-chart', '2.1.0', { license: 'SEE LICENSE IN LICENSE' }, 'Free for non-commercial use only.&#92;n');
pkg('lab-oldfmt', '0.3.0', { licenses: [{ type: 'MIT' }] });
pkg('lab-nolic', '1.0.0');
pkg('lab-test', '8.0.0', { license: 'MIT', dependencies: { 'lab-coverage': '^2.0.0' } });
pkg('lab-coverage', '2.2.0', { license: 'GPL-3.0-only' });

const dependencies = {
  'lab-http': '^4.2.0', 'lab-image': '^5.0.0', 'lab-dual': '^1.4.0', 'lab-qr': '^0.9.0',
  'lab-chart': '^2.1.0', 'lab-oldfmt': '^0.3.0',
  ...(fixed ? { 'lab-report-lite': '^1.2.0' } : { 'lab-report': '^2.0.0', 'lab-nolic': '^1.0.0' }),
};
fs.writeFileSync('demo-app/package.json', JSON.stringify(
  { name: 'labflow-demo', private: true, dependencies, devDependencies: { 'lab-test': '^8.0.0' } }, null, 2));
console.log(&#96;demo-app ready (&#36;{fixed ? 'fixed' : 'with problems'})&#96;);</code></pre>
<p>Save as <code>license-gate.mjs</code>:</p>
<pre><code class="language-javascript">// license-gate.mjs — SIMULATION of a licence gate.
// Usage: node license-gate.mjs &lt;app&gt; &lt;policy.json&gt; &lt;saas|shipped&gt; &lt;YYYY-MM-DD&gt;
import fs from 'node:fs';
import { inventory } from './inventory.mjs';
import { judge } from './spdx.mjs';

const [app, policyFile, context, today] = process.argv.slice(2);
const policy = JSON.parse(fs.readFileSync(policyFile, 'utf8'));
const lists = policy.contexts[context];
if (!lists || !today) throw new Error('usage: license-gate.mjs &lt;app&gt; &lt;policy&gt; &lt;saas|shipped&gt; &lt;date&gt;');

const classify = (id) =&gt;
  lists.allow.includes(id) ? 'ALLOW' : lists.review.includes(id) ? 'REVIEW' : lists.deny.includes(id) ? 'DENY' : 'UNKNOWN';

console.log('MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json');
console.log(&#96;context=&#36;{context} date=&#36;{today}&#96;);
let failed = 0, passed = 0;
for (const p of inventory(app)) {
  let verdict = p.license ? judge(p.license, classify) : 'UNKNOWN';
  let why = p.license ?? p.legacy ?? 'no license field';
  // the LICENSE file says AGPL but the field does not: a person must look
  if (verdict !== 'DENY' &amp;&amp; p.text.includes('AFFERO') &amp;&amp; !(p.license ?? '').includes('AGPL')) {
    verdict = 'REVIEW'; why = &#96;declared &#36;{p.license}, LICENSE file says AFFERO&#96;;
  }
  // development-only package: this lesson's choice is to lower DENY to REVIEW, not skip it
  if (p.scope === 'dev' &amp;&amp; verdict === 'DENY') verdict = 'REVIEW';
  if (verdict === 'ALLOW') { passed++; continue; }
  const ex = policy.exceptions.find((e) =&gt; e.package === p.id &amp;&amp; e.context === context);
  // DENY is not opened by an exception: to change it, change the policy through legal
  if (ex &amp;&amp; verdict !== 'DENY' &amp;&amp; ex.expires &gt;= today) {
    console.log(&#96;EXCEPTION &#36;{p.id} [&#36;{p.scope}] until &#36;{ex.expires}, approved by &#36;{ex.approvedBy}&#96;);
    continue;
  }
  failed++;
  console.log(&#96;&#36;{verdict.padEnd(9)} &#36;{p.id} [&#36;{p.scope}] &#36;{why}&#96;);
  console.log(&#96;          via &#36;{p.path}&#96;);
  if (ex &amp;&amp; verdict === 'DENY') console.log('          exception ignored: DENY needs a policy change');
  else if (ex) console.log(&#96;          exception expired on &#36;{ex.expires}&#96;);
}
console.log(&#96;allowed: &#36;{passed}, blocking: &#36;{failed}&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<p>An <strong>exception</strong> is an entry stating which package, which exact version, which context, why, who approved it and when it expires. An exception can open <code>REVIEW</code> and <code>UNKNOWN</code>, <strong>but not <code>DENY</code></strong>. To let a denied licence through you have to change the policy in <code>policy.json</code>, in a PR approved by legal. The file below deliberately holds an exception for the AGPL package so you can see the gate ignore it:</p>
<p>Save as <code>policy-exceptions.mjs</code>:</p>
<pre><code class="language-javascript">// Writes policy-ex.json = policy.json + approved exceptions (approver and dates are INVENTED).
import fs from 'node:fs';

const policy = JSON.parse(fs.readFileSync('policy.json', 'utf8'));
const ex = (pkg, reason) =&gt; ({ package: pkg, context: 'saas', reason, approvedBy: 'legal-team', expires: '2027-03-31' });
policy.exceptions = [
  ex('lab-parse@1.0.3', 'author confirmed ISC in writing, stray file removed upstream'),
  ex('lab-image@5.0.0', 'server side only, never delivered to customers'),
  ex('lab-qr@0.9.0', 'MPL-2.0 files used unmodified'),
  ex('lab-chart@2.1.0', 'commercial licence bought'),
  ex('lab-oldfmt@0.3.0', 'LICENSE read by hand: MIT'),
  ex('lab-coverage@2.2.0', 'test tool, not part of the build output'),
  // an attempt to open a DENY package with an exception: the gate must ignore this entry
  ex('lab-pdf-core@3.1.0', 'release is due this week'),
];
fs.writeFileSync('policy-ex.json', JSON.stringify(policy, null, 2) + '&#92;n');
console.log(&#96;exceptions written: &#36;{policy.exceptions.length}&#96;);</code></pre>
<p>Save as <code>02-gate.mjs</code>:</p>
<pre><code class="language-javascript">// Runs the gate five times and prints each exit code.
import { spawnSync } from 'node:child_process';

const sh = (args) =&gt; {
  const r = spawnSync('node', args, { encoding: 'utf8' });
  console.log(&#96;$ node &#36;{args.join(' ')}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;exit &#36;{r.status}&#92;n&#96;);
};
sh(['make-app.mjs']);
sh(['license-gate.mjs', 'demo-app', 'policy.json', 'saas', '2026-12-09']);
sh(['license-gate.mjs', 'demo-app', 'policy.json', 'shipped', '2026-12-09']);
sh(['policy-exceptions.mjs']);
sh(['license-gate.mjs', 'demo-app', 'policy-ex.json', 'saas', '2026-12-09']);
sh(['make-app.mjs', '--fixed']);
sh(['license-gate.mjs', 'demo-app', 'policy-ex.json', 'saas', '2026-12-09']);
sh(['license-gate.mjs', 'demo-app', 'policy-ex.json', 'saas', '2027-04-01']);</code></pre>
<pre><code class="language-bash">node 02-gate.mjs</code></pre>
<p>First run, <code>saas</code> context:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
REVIEW    lab-image@5.0.0 [prod] GPL-3.0-only
          via lab-image
REVIEW    lab-qr@0.9.0 [prod] MPL-2.0
          via lab-qr
UNKNOWN   lab-chart@2.1.0 [prod] SEE LICENSE IN LICENSE
          via lab-chart
UNKNOWN   lab-oldfmt@0.3.0 [prod] old format
          via lab-oldfmt
UNKNOWN   lab-nolic@1.0.0 [prod] no license field
          via lab-nolic
REVIEW    lab-parse@1.0.3 [prod] declared ISC, LICENSE file says AFFERO
          via lab-http &gt; lab-parse
DENY      lab-pdf-core@3.1.0 [prod] AGPL-3.0-only
          via lab-report &gt; lab-pdf-core
REVIEW    lab-coverage@2.2.0 [dev] GPL-3.0-only
          via lab-test &gt; lab-coverage
allowed: 4, blocking: 8
exit 1</div>
<p>Each blocking entry carries three things: the verdict, the reason, and <code>via</code> (the path). <code>lab-pdf-core</code> is AGPL, yet all you see in <code>package.json</code> is <code>lab-report</code> (MIT). To remove it you must replace the <em>parent</em>. <code>lab-dual</code> is not listed because its MIT branch may be chosen.</p>
<p>Same application, context changed to <code>shipped</code>:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=shipped date=2026-12-09
DENY      lab-image@5.0.0 [prod] GPL-3.0-only
          via lab-image
REVIEW    lab-qr@0.9.0 [prod] MPL-2.0
          via lab-qr
UNKNOWN   lab-chart@2.1.0 [prod] SEE LICENSE IN LICENSE
          via lab-chart
UNKNOWN   lab-oldfmt@0.3.0 [prod] old format
          via lab-oldfmt
UNKNOWN   lab-nolic@1.0.0 [prod] no license field
          via lab-nolic
REVIEW    lab-parse@1.0.3 [prod] declared ISC, LICENSE file says AFFERO
          via lab-http &gt; lab-parse
DENY      lab-pdf-core@3.1.0 [prod] AGPL-3.0-only
          via lab-report &gt; lab-pdf-core
REVIEW    lab-coverage@2.2.0 [dev] GPL-3.0-only
          via lab-test &gt; lab-coverage
allowed: 4, blocking: 8
exit 1</div>
<p>Only one finding changed: <code>lab-image</code> (GPL) went from <code>REVIEW</code> to <code>DENY</code>. For one and the same package, the answer depends on what you give to whom.</p>
<p>Try the shortcut first: leave the application as it is and only add exceptions (<code>policy-ex.json</code>):</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
EXCEPTION lab-image@5.0.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-qr@0.9.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-chart@2.1.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-oldfmt@0.3.0 [prod] until 2027-03-31, approved by legal-team
UNKNOWN   lab-nolic@1.0.0 [prod] no license field
          via lab-nolic
EXCEPTION lab-parse@1.0.3 [prod] until 2027-03-31, approved by legal-team
DENY      lab-pdf-core@3.1.0 [prod] AGPL-3.0-only
          via lab-report &gt; lab-pdf-core
          exception ignored: DENY needs a policy change
EXCEPTION lab-coverage@2.2.0 [dev] until 2027-03-31, approved by legal-team
allowed: 4, blocking: 2
exit 1</div>
<p>The <code>REVIEW</code> and <code>UNKNOWN</code> entries with an exception now pass. <code>lab-pdf-core</code> is still blocked although its exception has not expired, with the line <code>exception ignored</code>. <code>lab-nolic</code> is still blocked because nobody approved anything for it.</p>
<p>Now fix it properly: replace <code>lab-report</code> with <code>lab-report-lite</code> (Apache-2.0) and drop <code>lab-nolic</code>; the rest rely on approved exceptions. Scan again:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
EXCEPTION lab-image@5.0.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-qr@0.9.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-chart@2.1.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-oldfmt@0.3.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-parse@1.0.3 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-coverage@2.2.0 [dev] until 2027-03-31, approved by legal-team
allowed: 4, blocking: 0
exit 0</div>
<p>Clean, exit code 0. But that is not "done forever". The same command dated 1 April 2027:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2027-04-01
REVIEW    lab-image@5.0.0 [prod] GPL-3.0-only
          via lab-image
          exception expired on 2027-03-31
REVIEW    lab-qr@0.9.0 [prod] MPL-2.0
          via lab-qr
          exception expired on 2027-03-31
UNKNOWN   lab-chart@2.1.0 [prod] SEE LICENSE IN LICENSE
          via lab-chart
          exception expired on 2027-03-31
UNKNOWN   lab-oldfmt@0.3.0 [prod] old format
          via lab-oldfmt
          exception expired on 2027-03-31
REVIEW    lab-parse@1.0.3 [prod] declared ISC, LICENSE file says AFFERO
          via lab-http &gt; lab-parse
          exception expired on 2027-03-31
REVIEW    lab-coverage@2.2.0 [dev] GPL-3.0-only
          via lab-test &gt; lab-coverage
          exception expired on 2027-03-31
allowed: 4, blocking: 6
exit 1</div>
<p>When exceptions expire the gate turns red again. That is intended: debt needs a due date.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating the <code>license</code> field as fact.</strong> It is a <em>claim</em> made by whoever published the package. <code>lab-parse</code> declares ISC while its <code>LICENSE</code> file says AGPL, and the gate caught it only through a very crude text search. Code copied into a package from elsewhere is harder still to see. Avoid it: turn on a real scanner's file-content mode for important releases, and read by hand when two sources disagree.</p></div>
<p>Try the gate on real packages:</p>
<p>Save as <code>07-real-gate.mjs</code>:</p>
<pre><code class="language-javascript">// Licence gate on REAL packages (js-yaml and what it pulls in).
import { spawnSync } from 'node:child_process';

const r = spawnSync('node', ['license-gate.mjs', 'real-app', 'policy.json', 'saas', '2026-12-09'], { encoding: 'utf8' });
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;exit &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node 07-real-gate.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
UNKNOWN   argparse@2.0.1 [prod] Python-2.0
          via js-yaml &gt; argparse
allowed: 1, blocking: 1
exit 1</div>
<p><code>argparse</code> is blocked only because <code>Python-2.0</code> is not on the list yet. The right response is not to switch the gate off: read the licence, ask someone with authority, then add the code to <code>allow</code> in a PR that records why.</p>

<h3>An allowlist your team will not hate</h3>
<table><thead><tr><th>Rule</th><th>Why</th></tr></thead><tbody>
<tr><td>Start by taking inventory of the existing project</td><td>A gate that turns everything red on day one gets switched off</td></tr>
<tr><td>Block only <strong>newly added or version-changed</strong> packages; list old debt separately</td><td>As in <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>: pay debt down without stopping new work</td></tr>
<tr><td>Three lanes: allow, review, deny</td><td>Review blocks until an exception is approved, so you need not ban things that are sometimes fine. Deny is not opened by an ordinary exception: changing it means changing the policy through legal</td></tr>
<tr><td>Exceptions carry a version, reason, approver and expiry</td><td>An upgrade forces a fresh look</td></tr>
<tr><td>The policy file lives in Git and changes through review</td><td>There is a history of who loosened a rule, and when</td></tr>
</tbody></table>
<p>This lesson's script blocks every package and does not yet separate old from new. Adding that is a good exercise for the <a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">chapter 4 lab</a>.</p>
<p>"Development only" is not automatically safe. A build tool can inject its own code into what it outputs. That is why the lesson lowers <code>DENY</code> to <code>REVIEW</code> rather than skipping it. The consequence: for a dev package, an approved exception can open it.</p>

<h3>Abandoned packages: age is a hint, signals are the evidence</h3>
<p>An <strong>abandoned</strong> package has nobody fixing it. If a vulnerability appears tomorrow, there is no patched release for Dependabot to propose. Signals from strong to weak:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Deprecated</span><span class="v">The owner ran <code>npm deprecate</code>; installers see a warning with a message.</span></div>
<div class="kv"><span class="k">Archived repository</span><span class="v">The source repository is read-only.</span></div>
<div class="kv"><span class="k">Known flaw and no release for long</span><span class="v">The risk is visible and no way to patch it is.</span></div>
<div class="kv"><span class="k">No commits for a long time</span><span class="v">Maybe abandoned, maybe a small finished package.</span></div>
<div class="kv"><span class="k">A single maintainer</span><span class="v">If that person stops or loses the account, nobody replaces them.</span></div>
</div>
<p>Save as <code>health.json</code>:</p>
<pre><code class="language-json">{
  "_note": "INVENTED data for the lesson. daysSince... counts up to the lesson's assumed date.",
  "packages": [
    { "name": "lab-http",   "deprecated": null, "archived": false, "daysSinceRelease": 20,   "daysSinceCommit": 3,    "maintainers": 4, "unfixedAdvisories": 0 },
    { "name": "lab-upload", "deprecated": "no longer supported, use lab-upload-next", "archived": false, "daysSinceRelease": 500, "daysSinceCommit": 480, "maintainers": 1, "unfixedAdvisories": 0 },
    { "name": "lab-xml",    "deprecated": null, "archived": true,  "daysSinceRelease": 900,  "daysSinceCommit": 880,  "maintainers": 2, "unfixedAdvisories": 0 },
    { "name": "lab-auth",   "deprecated": null, "archived": false, "daysSinceRelease": 700,  "daysSinceCommit": 40,   "maintainers": 3, "unfixedAdvisories": 1 },
    { "name": "lab-slug",   "deprecated": null, "archived": false, "daysSinceRelease": 1200, "daysSinceCommit": 1100, "maintainers": 2, "unfixedAdvisories": 0 },
    { "name": "lab-date",   "deprecated": null, "archived": false, "daysSinceRelease": 45,   "daysSinceCommit": 9,    "maintainers": 1, "unfixedAdvisories": 0 }
  ]
}</code></pre>
<p>Save as <code>04-health.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of triaging "abandoned packages". The 365-day threshold is this lesson's CHOICE, not a standard.
import fs from 'node:fs';

const { packages } = JSON.parse(fs.readFileSync('health.json', 'utf8'));
const STALE = 365;

console.log('MÔ PHỎNG (không gọi npm hay GitHub) — dữ liệu bịa trong health.json, ngưỡng do bài đặt');
for (const p of packages) {
  const act = [], check = [];
  if (p.deprecated) act.push(&#96;deprecated: &#36;{p.deprecated}&#96;);
  if (p.archived) act.push('repository archived');
  if (p.unfixedAdvisories &amp;&amp; p.daysSinceRelease &gt; STALE) act.push('known flaw and no release for a year');
  if (p.daysSinceCommit &gt; STALE) check.push(&#96;no commit for &#36;{p.daysSinceCommit} days&#96;);
  if (p.maintainers === 1) check.push('single maintainer');
  const level = act.length ? 'ACT' : check.length ? 'CHECK' : 'OK';
  console.log(&#96;&#36;{level.padEnd(5)} &#36;{p.name.padEnd(10)} &#36;{[...act, ...check].join(' | ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 04-health.mjs</code></pre>
<div class="out">MÔ PHỎNG (không gọi npm hay GitHub) — dữ liệu bịa trong health.json, ngưỡng do bài đặt
OK    lab-http   
ACT   lab-upload deprecated: no longer supported, use lab-upload-next | no commit for 480 days | single maintainer
ACT   lab-xml    repository archived | no commit for 880 days
ACT   lab-auth   known flaw and no release for a year
CHECK lab-slug   no commit for 1100 days
CHECK lab-date   single maintainer</div>
<p><code>ACT</code> means there is work to do. <code>CHECK</code> means a person should look: <code>lab-slug</code> may be perfectly fine despite its age. To get real signals for a package, ask the registry (npm's package store):</p>
<pre><code class="language-bash">npm view argparse license deprecated time.modified repository.url</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no external network access for it) — on your machine you should see:</strong> values for the fields that exist. <code>time.modified</code> is when the registry entry changed, not necessarily the latest code release, so check the repository too. <strong>Done when:</strong> you can say what licence the package declares and where its repository is.</p></div>
<p>With an abandoned package, pick one of four: replace it with a maintained one; write it yourself if you use very little (<a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Web Security 8.4</a>); fork it and take on patching; or accept the risk with a review date.</p>

<h3>OpenSSF Scorecard for a library</h3>
<p><strong>OpenSSF Scorecard</strong> is a tool from the Open Source Security Foundation that automatically scores how an open-source project is run. Think of a kitchen hygiene inspection: it grades <em>habits</em>, it does not taste each dish.</p>
<table><thead><tr><th>Check</th><th>Risk</th><th>Question</th></tr></thead><tbody>
<tr><td>Dangerous-Workflow</td><td>Critical</td><td>Do workflows contain dangerous patterns (running untrusted code, script injection)?</td></tr>
<tr><td>Maintained</td><td>High</td><td>Still active? An archived repository gets the lowest score; at least one commit a week over the previous 90 days gets the highest; issue activity by project members earns partial credit.</td></tr>
<tr><td>Code-Review</td><td>High</td><td>Do changes get human review before merging?</td></tr>
<tr><td>Vulnerabilities</td><td>High</td><td>Are there unfixed vulnerabilities according to OSV data?</td></tr>
<tr><td>Signed-Releases</td><td>High</td><td>Do releases carry a signature or provenance? The tool does not verify the signatures.</td></tr>
<tr><td>License</td><td>Low</td><td>Has the project published a licence? It does not judge whether that licence suits you.</td></tr>
</tbody></table>
<p>Each check scores 0–10. The total is a risk-weighted average: Critical 10, High 7.5, Medium 5, Low 2.5. The simulation shows why the total alone is not enough:</p>
<p>Save as <code>scores.json</code>:</p>
<pre><code class="language-json">{
  "_note": "INVENTED scores for the lesson, not any project's Scorecard result. null = inconclusive.",
  "repos": {
    "lab-alpha": { "Dangerous-Workflow": 10, "Maintained": 10, "Code-Review": 8, "Vulnerabilities": 10, "Branch-Protection": 4, "Token-Permissions": 10, "Pinned-Dependencies": 5, "Security-Policy": 10, "License": 10, "Signed-Releases": null },
    "lab-bravo": { "Dangerous-Workflow": 0,  "Maintained": 10, "Code-Review": 10, "Vulnerabilities": 10, "Branch-Protection": 8, "Token-Permissions": 10, "Pinned-Dependencies": 8, "Security-Policy": 10, "License": 10, "Signed-Releases": 8 },
    "lab-tiny":  { "Dangerous-Workflow": 10, "Maintained": 0,  "Code-Review": 0,  "Vulnerabilities": 10, "Branch-Protection": 0, "Token-Permissions": 0,  "Pinned-Dependencies": 0, "Security-Policy": 0,  "License": 10, "Signed-Releases": null }
  }
}</code></pre>
<p>Save as <code>05-scorecard.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of reading the scores. Risk weights come from the ossf/scorecard README.
import fs from 'node:fs';

const WEIGHT = { Critical: 10, High: 7.5, Medium: 5, Low: 2.5 };
const RISK = {
  'Dangerous-Workflow': 'Critical', Maintained: 'High', 'Code-Review': 'High', Vulnerabilities: 'High',
  'Branch-Protection': 'High', 'Token-Permissions': 'High', 'Signed-Releases': 'High',
  'Pinned-Dependencies': 'Medium', 'Security-Policy': 'Medium', License: 'Low',
};
// per-check thresholds — this lesson's choice, not an OpenSSF recommendation
const MUST = { 'Dangerous-Workflow': 10, Vulnerabilities: 7, Maintained: 5 };

const { repos } = JSON.parse(fs.readFileSync('scores.json', 'utf8'));
console.log('MÔ PHỎNG (không phải OpenSSF Scorecard thật) — điểm bịa, chỉ 10 kiểm tra');
for (const [name, checks] of Object.entries(repos)) {
  let sum = 0, weights = 0;
  for (const [check, score] of Object.entries(checks)) {
    if (score === null) continue;               // lesson's assumption: skip inconclusive checks
    sum += score * WEIGHT[RISK[check]];
    weights += WEIGHT[RISK[check]];
  }
  const total = (sum / weights).toFixed(1);
  const bad = Object.entries(MUST).filter(([c, min]) =&gt; checks[c] &lt; min).map(([c]) =&gt; &#96;&#36;{c}=&#36;{checks[c]}&#96;);
  console.log(&#96;&#36;{name.padEnd(10)} total=&#36;{total.padStart(4)}  &#36;{bad.length ? 'REVIEW: ' + bad.join(', ') : 'meets the must-pass checks'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 05-scorecard.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard thật) — điểm bịa, chỉ 10 kiểm tra
lab-alpha  total= 8.6  meets the must-pass checks
lab-bravo  total= 7.9  REVIEW: Dangerous-Workflow=0
lab-tiny   total= 3.3  REVIEW: Maintained=0</div>
<p><code>lab-bravo</code> gets 7.9, which looks great, yet <code>Dangerous-Workflow</code> is 0. <code>lab-tiny</code> gets 3.3 mostly for lacking process; a tiny package may still be usable after you read its code. Set thresholds on <em>a few important checks</em>, and use the total to compare candidates.</p>
<p>Scoring a real npm package:</p>
<pre><code class="language-bash">export GITHUB_AUTH_TOKEN=...   # your own read-only token; never paste it into a file in the repo
scorecard --npm=js-yaml --show-details
scorecard --repo=github.com/ossf/scorecard --checks=Maintained,Code-Review --format=json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Scorecard and makes no network calls) — on your machine you should see:</strong> a score and reason per check; inconclusive checks show <code>?</code>. <code>--npm</code> cannot be combined with <code>--repo</code>. <strong>Done when:</strong> you can name the two lowest checks and explain them. The project README also points to the public API api.scorecard.dev for the weekly scan results.</p></div>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">Lesson 8.6</a> will use Scorecard the other way round: to score and fix your own repository.</p>

<h3>Put the policy on every pull request</h3>
<p>GitHub offers <code>dependency-review-action</code>: it compares dependencies before and after a PR, so it naturally looks only at what changed. The workflow below pins actions by SHA (the full commit id) and asks only for read access.</p>
<p>The context has to match what you hand out. <code>saas</code> is <strong>for the backend only</strong>. Frontend JavaScript and a desktop app are delivered to users' machines, so run <code>license-gate.mjs &lt;folder&gt; policy.json shipped &lt;date&gt;</code> on them; under <code>saas</code> alone, a GPL package there is merely <code>REVIEW</code> and an ordinary exception would open it. The last two lines of the workflow are a template, left commented out because folder names differ between repositories. Job <code>dependency-review</code> has a single <code>allow-licenses</code> list and knows nothing about context.</p>
<p>Save as <code>.github/workflows/dependency-policy.yml</code> in your repository. Also save a copy named <code>dependency-policy.yml</code> in the practice folder, because <code>06-check.mjs</code> reads it there:</p>
<pre><code class="language-yaml"># .github/workflows/dependency-policy.yml
name: dependency-policy
on:
  pull_request:

permissions:
  contents: read

jobs:
  dependency-review:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/dependency-review-action@bbc44d14a204704ccc493733616cd1e93a0321ec # v5.0.1
        with:
          fail-on-severity: high
          fail-on-scopes: runtime, unknown
          allow-licenses: MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, 0BSD
          warn-on-openssf-scorecard-level: 3

  # scans the WHOLE tree, old debt included: not a required check while debt remains
  license-gate:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      # --ignore-scripts: we only read files, so packages get no install scripts
      - run: npm ci --ignore-scripts
      # our own gate: an unrecognised licence BLOCKS
      # saas is for the backend only (here: the repository root)
      - run: node license-gate.mjs . policy.json saas "$(date -u +%F)"
      # frontend and desktop app are SHIPPED: remove the # and change frontend to your folder
      # - run: npm ci --ignore-scripts --prefix frontend
      # - run: node license-gate.mjs frontend policy.json shipped "$(date -u +%F)"</code></pre>
<p>Save as <code>06-check.mjs</code>:</p>
<pre><code class="language-javascript">// Re-read the YAML with js-yaml, then run the real actionlint.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const file = 'dependency-policy.yml';
const doc = yaml.load(fs.readFileSync(file, 'utf8'));
console.log(&#96;top-level keys: &#36;{Object.keys(doc).join(', ')}&#96;);
console.log(&#96;jobs: &#36;{Object.keys(doc.jobs).join(', ')}&#96;);
const r = spawnSync('actionlint', ['-no-color', file], { encoding: 'utf8' });
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;actionlint exit &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node 06-check.mjs</code></pre>
<div class="out">top-level keys: name, on, permissions, jobs
jobs: dependency-review, license-gate
actionlint exit 0</div>
<p>actionlint (a workflow linter) exits 0: the syntax is fine. It does <strong>not</strong> prove the workflow has run on GitHub.</p>
<p><strong>The two jobs look at different things.</strong> <code>dependency-review</code> judges only what the PR changes. <code>license-gate</code> scans the <em>whole</em> dependency tree, so it blocks <strong>old debt</strong> too: with this lesson's <code>policy.json</code> (empty <code>exceptions</code>), a repository already using <code>js-yaml</code> turns red because <code>argparse</code> is <code>Python-2.0</code>, even for a PR that changes one line of the README. That contradicts the "block only new packages" rule, so roll it out in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Require dependency-review only</span><span class="lz-d">license-gate still runs but is not a required check: red is a report and does not block the merge.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pay the old debt</span><span class="lz-d">For each package listed: add its code to allow, get an approved exception, or replace it. A DENY package cannot get an exception.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Require both</span><span class="lz-d">Only once license-gate is green on the main branch.</span></div>
</div>
<p>An alternative when the debt is too large to clear soon: have the gate compare against a <strong>baseline</strong> list generated from the main branch and block only packages that are not in it. This lesson's script does not do that. While <code>license-gate</code> is not required, a new package whose licence cannot be recognised is <em>not blocked automatically</em>, so the reviewer has to read the job's result.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine makes no GitHub calls) — on your machine you should see:</strong> a PR adding a package with a licence outside the list turns <code>dependency-review</code> red and names the package. Job <code>license-gate</code> needs the four files <code>license-gate.mjs</code>, <code>inventory.mjs</code>, <code>spdx.mjs</code>, <code>policy.json</code> at the repository root, and uses the runner's preinstalled Node (not version-pinned). Before you try it: the repository must have the <strong>Dependency graph</strong> enabled (Settings → the security section, shown as Code security or Advanced Security depending on the interface); without it job <code>dependency-review</code> is likely to fail even though the workflow is correct. <strong>Done when:</strong> with <code>dependency-review</code> as a required check, the test PR is blocked and a PR adding nothing outside the list can be merged. <code>license-gate</code> may stay red because of old debt; it only has to be green once every existing package is in allow or has an approved exception.</p></div>
<ul>
<li>According to the README, if the action <strong>cannot detect a licence</strong> it tells you but <strong>does not fail</strong> the job. Hence the second job, which fails closed.</li>
<li><code>allow-licenses</code> and <code>deny-licenses</code> cannot be used together; <code>deny-licenses</code> is deprecated for possible removal in the next major release.</li>
<li>Per-package exceptions use <code>allow-dependencies-licenses</code> (packages written as a purl, a standard package address such as <code>pkg:npm/name</code>).</li>
<li>The action works on public repositories; private ones need a paid GitHub security licence. Check the README before promising it to a client.</li>
</ul>
<p>Outside GitHub, Trivy's licence scanner is an option:</p>
<p>For an npm project, Trivy reads licences from <code>node_modules</code>, and by default it <strong>skips dev dependencies</strong>. Scanning a freshly cloned repository with nothing installed can come out empty, and that kind of empty does <strong>not</strong> mean clean. Install first, then scan:</p>
<pre><code class="language-bash">npm ci --ignore-scripts
trivy fs --scanners license .
# include dev packages:
trivy fs --scanners license --include-dev-deps .</code></pre>
<p>Flags and behaviour can change between versions: check <code>trivy --version</code> and compare with the Trivy documentation for that version (the Node.js page and the license scanner page).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Trivy) — on your machine you should see:</strong> licences grouped by category and severity; per the documentation, Forbidden is CRITICAL, Restricted is HIGH, and unrecognised ones are UNKNOWN. <code>--license-full</code> also scans file contents, more slowly. <strong>Done when:</strong> you find the licence of at least one transitive package.</p></div>

<h3>The attacker's angle, and what the gate cannot see</h3>
<ul>
<li><strong>What if a package changes hands?</strong> The npm package <code>event-stream</code> is a frequently told example: maintenance was handed to a newcomer, and malicious code arrived through a dependency. Defences: a lockfile, reading the diff when unfamiliar packages appear, and the cooldown of <a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">lesson 4.4</a>.</li>
<li><strong>A high score is no guarantee.</strong> The xz/liblzma backdoor (CVE-2024-3094) sat in the upstream project's own releases and was found because SSH logins used unusual CPU. Log4Shell (CVE-2021-44228) happened in a very widely used library.</li>
<li><strong>An attacker can declare a nice licence.</strong> The <code>license</code> field accepts anything. A licence gate is not a malware detector.</li>
<li><strong>Hand-pasted code is invisible to every gate here.</strong> A snippet from a blog or an AI assistant has no line in the lockfile. Ask about its source in review.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li><strong>A DevOps intern's first week</strong> on an outsourcing project: you may be asked to run a licence scanner, export a library list for the client, or find out why a gate is red. The right move is to collect package name, version, licence and path, then hand it to someone with authority. Do not add the exception yourself.</li>
<li><strong>The client's list beats yours.</strong> Japanese, American or European clients may have their own checklist in the contract; ask when you join.</li>
<li><strong>A security champion</strong> (the team's security contact) looks after the policy file; legal approves the licence part.</li>
<li><strong>Each release</strong> often ships with a component list and third-party notices. The standard format for that list is the SBOM, which <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">lesson 7.1</a> will cover.</li>
<li><strong>Before adding a package</strong>, whoever proposes it answers in the PR: what for, which licence, who maintains it, how many more packages it brings.</li>
</ul>

<h3>cuongthai.com today, and when you do not need this</h3>
<p>As currently described, cuongthai.com's GitHub Actions only run lint and typecheck, so there is no licence gate. The system falls into both contexts: the backend runs as a service on the VPS, while frontend code is downloaded to browsers and the desktop app is released to users. A small step that one person can manage: run the inventory once, note the packages outside the list, then add a read-only gate to CI: the backend under the <code>saas</code> context, the frontend and desktop app folders under <code>shipped</code>. While old debt remains, keep the full-tree gate non-required. The VPS has nothing extra to do.</p>
<p>A class project that is never released to anyone only needs one inventory run before submission. An automated gate is worth it when the product is sold or handed over, several people add packages, or a client asks for evidence.</p>

<h3>Interviewers will ask</h3>
<table><thead><tr><th>Level and question</th><th>Model answer</th><th>Follow-up, and common mistake</th></tr></thead><tbody>
<tr><td>Intern: How does MIT differ from GPL?</td><td>MIT allows closed products if notices are kept. GPL requires a work based on it to be under GPL when conveyed, with source.</td><td>"Why does open source have conditions at all?" The author holds copyright and grants permission conditionally. Mistake: "open source means do anything".</td></tr>
<tr><td>Fresher: Why does AGPL worry SaaS companies?</td><td>Section 13: modify the program and let users interact with it over a network, and you must offer them that version's source.</td><td>"And GPL?" Network interaction alone is not conveying. Mistake: forgetting the "modified" condition, or that the frontend is downloaded.</td></tr>
<tr><td>1–2 years: How would you add a licence gate to a long-running project?</td><td>Inventory, record old debt, block only new changes, three lanes, expiring exceptions, unknown blocks.</td><td>"Why not a denylist?" Unfamiliar licences slip through. Mistake: blocking everything on day one.</td></tr>
<tr><td>3+ years: By what criteria do you choose a library?</td><td>Licence, vulnerabilities, maintainers, individual Scorecard checks, dependency tree, cost of replacing it.</td><td>"Scorecard 9, so no need to look?" No: it grades habits and proves nothing about the code. Mistake: counting stars only.</td></tr>
</tbody></table>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>You need the files above saved. Run <code>node make-app.mjs</code> first.</p><ol>
<li>Run <code>node 07-real-gate.mjs</code>. Add <code>"Python-2.0"</code> to the <code>saas</code> <code>allow</code> list in <code>policy.json</code> and run again. Write the one-line reason you would put in the PR, then restore the file.</li>
<li>In <code>policy.json</code>, move <code>MPL-2.0</code> from <code>review</code> to <code>allow</code> under <code>saas</code>, and run <code>node license-gate.mjs demo-app policy.json saas 2026-12-09</code>.</li>
<li>In <code>04-health.mjs</code>, change <code>STALE</code> to <code>1500</code> and run again. Which package with a known flaw now passes?</li>
<li>In <code>05-scorecard.mjs</code>, add <code>'Token-Permissions': 5</code> to <code>MUST</code> and run again.</li>
</ol><p><strong>Done when:</strong> step 1 goes from <code>exit 1</code> to <code>exit 0</code>; step 2 shows <code>blocking: 7</code>; step 3 turns <code>lab-auth</code> into <code>OK</code> and you can explain why that threshold is dangerous; step 4 adds <code>Token-Permissions=0</code> to the <code>lab-tiny</code> line.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Copyleft</span><span class="v">Passing it on keeps the same rights, within the licence's reach.</span></div>
<div class="kv"><span class="k">Convey</span><span class="v">Enable another party to make or receive copies.</span></div>
<div class="kv"><span class="k">SPDX identifier</span><span class="v">A short standard code such as <code>MIT</code> or <code>AGPL-3.0-only</code>.</span></div>
<div class="kv"><span class="k">Allowlist</span><span class="v">Only what is listed gets through.</span></div>
<div class="kv"><span class="k">Deprecated</span><span class="v">Marked by the owner so installers are warned.</span></div>
<div class="kv"><span class="k">OpenSSF Scorecard</span><span class="v">Automated 0–10 grading of a project's security habits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Ask first: which licence, how it got in, what we give to whom.</li>
<li>GPL is tied to conveying; AGPL adds the case of a modified version used over a network.</li>
<li>Use an allowlist and block the unknown; exceptions expire and cannot open the deny lane.</li>
<li>Several signals identify abandonment; age alone does not convict.</li>
<li>Scorecard is a signal about how a project is run; read the checks, not just the total.</li>
<li>The machine detects and routes; legal decides.</li>
</ul>
<p>Next: the <a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">chapter 4 lab</a>. Writing policies with a dedicated engine is covered in <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">lesson 9.1</a>.</p>
<a class="link-card" href="https://spdx.org/licenses/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">SPDX License List</span><span class="lc-sub">Look up SPDX codes, deprecated ones and OSI approval.</span></span>
</a>
<a class="link-card" href="https://opensource.org/license/gpl-3-0" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU GPL 3.0 (OSI)</span><span class="lc-sub">Sections 0, 2, 5, 6, 8: conveying, source, reinstatement.</span></span>
</a>
<a class="link-card" href="https://spdx.org/licenses/AGPL-3.0-only.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">AGPL-3.0-only (SPDX)</span><span class="lc-sub">The full text of section 13 on network interaction.</span></span>
</a>
<a class="link-card" href="https://opensource.org/license/lgpl-3-0" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GNU LGPL 3.0 (OSI)</span><span class="lc-sub">Section 4: conditions for combined works.</span></span>
</a>
<a class="link-card" href="https://www.mozilla.org/en-US/MPL/2.0/FAQ/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">MPL 2.0 FAQ</span><span class="lc-sub">File-level copyleft in question-and-answer form.</span></span>
</a>
<a class="link-card" href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache License 2.0</span><span class="lc-sub">Patent grant and the NOTICE file.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/configuring-npm/package-json" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm: package.json</span><span class="lc-sub">The license field, UNLICENSED, SEE LICENSE IN.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-deprecate" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">npm deprecate</span><span class="lc-sub">What deprecating a package means.</span></span>
</a>
<a class="link-card" href="https://github.com/ossf/scorecard/blob/main/docs/checks.md" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard: checks</span><span class="lc-sub">Definition and risk level of every check.</span></span>
</a>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">scorecard.dev</span><span class="lc-sub">The official Scorecard site.</span></span>
</a>
<a class="link-card" href="https://github.com/actions/dependency-review-action" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">dependency-review-action</span><span class="lc-sub">allow-licenses and the action's limits.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/latest/docs/scanner/license/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Trivy: license scanning</span><span class="lc-sub">Licence categories and severities.</span></span>
</a>
<a class="link-card" href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation: OpenTofu</span><span class="lc-sub">The 20 September 2023 announcement.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Giấy phép và chính sách phụ thuộc</span>
<h2>Một gói không có lỗ hổng nào vẫn có thể khiến bạn không được phép bán sản phẩm</h2>
<p class="lead">Mỗi thư viện bạn cài đi kèm một <strong>license</strong> (giấy phép — điều kiện tác giả đặt ra khi cho bạn dùng mã của họ). Bài này trả lời: GPL/AGPL gây chuyện gì trong sản phẩm đóng, viết danh sách cho phép thế nào, nhận ra gói bị bỏ rơi ra sao, và đọc điểm OpenSSF Scorecard cho đúng. Học xong bạn có một cổng chạy được, chặn pull request (PR — đề nghị gộp thay đổi) kèm lý do và đường đi của gói.</p>
<div class="callout warn"><p><strong>Đây không phải tư vấn pháp lý.</strong> Bài dạy cách kỹ sư phát hiện và chuyển đúng người. Việc một giấy phép có dùng được cho sản phẩm cụ thể hay không do bộ phận pháp chế (legal) hoặc khách hàng quyết định.</p></div>

<h3>Phần đã học, và phần bài này đi tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>: <code>npm audit</code> và Dependabot báo gói có lỗ hổng đã công bố. Chúng không trả lời câu "mình có được phép dùng gói này không" hay "còn ai chăm nó không".</p></div>
<p>Các bài trước của chương lo lỗ hổng: quét (<a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">4.2</a>), xếp ưu tiên (<a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3</a>), cập nhật (<a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">4.4</a>). Bài này lo hai loại rủi ro còn lại của một phụ thuộc: <strong>pháp lý</strong> và <strong>sức khoẻ dự án</strong>.</p>
<p>Liên tưởng: kiểm lỗ hổng là xem nguyên liệu có hết hạn không. Kiểm giấy phép là xem nhà cung cấp có cho phép bán lại món làm từ nguyên liệu đó không. Kiểm sức khoẻ là xem nhà cung cấp còn mở cửa không.</p>

<h3>Các họ giấy phép bằng lời đời thường</h3>
<p><strong>Copyleft</strong> (điều khoản "chia sẻ tiếp như cũ") nghĩa là: bạn được dùng và sửa, nhưng khi đưa tiếp cho người khác thì phải cho họ quyền tương tự, kèm mã nguồn. Nó khác nhau ở chỗ phạm vi lan tới đâu.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Permissive (dễ dãi)</span><span class="lz-v">MIT, ISC, BSD, Apache-2.0. Được đóng nguồn sản phẩm; phải giữ thông báo bản quyền và giấy phép.</span></div>
<div class="lz-layer"><span class="lz-k">Copyleft theo tệp</span><span class="lz-v">MPL-2.0. Tệp MPL (kể cả phần bạn sửa) giữ nguyên MPL; tệp mới không chứa mã MPL thì theo giấy phép của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">Copyleft yếu (thư viện)</span><span class="lz-v">LGPL. Ứng dụng dùng thư viện có thể đóng nguồn nếu đáp ứng điều kiện, trong đó người nhận phải thay được bản thư viện.</span></div>
<div class="lz-layer"><span class="lz-k">Copyleft mạnh</span><span class="lz-v">GPL. Khi chuyển giao một tác phẩm dựa trên nó, cả tác phẩm phải theo GPL và kèm mã nguồn.</span></div>
<div class="lz-layer"><span class="lz-k">Copyleft qua mạng</span><span class="lz-v">AGPL. Như GPL, thêm nghĩa vụ khi bạn sửa nó và người khác dùng bản sửa qua mạng.</span></div>
<div class="lz-layer"><span class="lz-k">Xem được mã, nhưng có hạn chế</span><span class="lz-v">SSPL-1.0, BUSL-1.1. Không được OSI (tổ chức công nhận giấy phép mã nguồn mở) phê duyệt.</span></div>
<div class="lz-layer"><span class="lz-k">Không có giấy phép</span><span class="lz-v">Công khai trên mạng không có nghĩa là được dùng. Mặc định hãy coi là chưa được phép.</span></div>
</div>
<p><strong>SPDX</strong> là bộ mã ngắn chuẩn cho giấy phép, như mã sân bay. Trường <code>license</code> trong <code>package.json</code> nên chứa một mã SPDX, hoặc biểu thức như <code>(MIT OR GPL-3.0-only)</code>. Các mã cũ <code>GPL-3.0</code>, <code>AGPL-3.0</code> đã bị SPDX đánh dấu ngừng dùng: viết rõ <code>-only</code> (đúng bản này) hoặc <code>-or-later</code> (bản này hoặc mới hơn).</p>
<p>Apache-2.0 khác MIT ở hai điểm hay được hỏi: có điều khoản <strong>cấp quyền bằng sáng chế</strong> từ người đóng góp, và nếu gói có tệp <code>NOTICE</code> thì bản phân phối của bạn phải mang theo nội dung ghi công trong đó.</p>

<h3>GPL/AGPL trong sản phẩm đóng: hỏi "có chuyển giao không" trước</h3>
<p>Từ khoá trong GPL-3.0 là <strong>convey</strong> (chuyển giao): làm cho người khác tạo được hoặc nhận được bản sao. Văn bản nói thẳng rằng chỉ để người dùng tương tác qua mạng, không trao bản sao, thì <em>không</em> phải convey. Bạn được làm và chạy bản không chuyển giao mà không kèm điều kiện, miễn giấy phép còn hiệu lực. Còn khi chuyển giao bản đã biên dịch, bạn phải chuyển kèm mã nguồn tương ứng.</p>
<table><thead><tr><th>Tình huống</th><th>Có trao bản sao không?</th><th>Việc cần làm</th></tr></thead><tbody>
<tr><td>Công cụ nội bộ, chỉ công ty mình chạy</td><td>Thường là không</td><td>Vẫn ghi lại; hỏi nếu sau này định bán</td></tr>
<tr><td>Backend SaaS (phần mềm bán dạng dịch vụ web)</td><td>GPL: tương tác qua mạng không phải chuyển giao. AGPL: xem mục dưới</td><td>GPL cần xem xét; AGPL báo pháp chế</td></tr>
<tr><td>JavaScript của frontend tải về trình duyệt</td><td>Có: mã được gửi tới máy người dùng</td><td>Xét như phần mềm được phát đi</td></tr>
<tr><td>App di động, app desktop, thiết bị bán ra</td><td>Có</td><td>Xét theo bối cảnh "phát hành"</td></tr>
<tr><td>Outsourcing: bàn giao mã hoặc ảnh Docker cho khách</td><td>Thường là có: khách là một bên khác</td><td>Theo hợp đồng và danh sách của khách</td></tr>
</tbody></table>
<p><strong>AGPL-3.0 mục 13</strong> lấp đúng khe SaaS: nếu bạn <strong>sửa</strong> chương trình và người dùng tương tác từ xa với bản sửa đó qua mạng, bạn phải chủ động cho họ cơ hội nhận mã nguồn tương ứng của bản bạn chạy, miễn phí. Khi bạn gộp một thư viện AGPL vào chính backend, phạm vi "chương trình đã sửa" có thể bao cả mã của bạn. Đó là lý do nhiều tổ chức cấm AGPL trong sản phẩm đóng thay vì tranh luận từng trường hợp.</p>
<p>Mức lan của GPL tuỳ việc hai phần có tạo thành <strong>một chương trình</strong> không. Văn bản GPL nói việc chỉ đặt các tác phẩm độc lập cạnh nhau trên cùng phương tiện lưu trữ (aggregate — tập hợp rời) không làm GPL áp sang phần khác. Còn <code>require</code>/<code>import</code> một thư viện vào tiến trình của bạn là chuyện khác; đường ranh cụ thể có tranh luận, đừng tự phán.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Giấy phép nào?</span><span class="lz-d">Đọc cả trường khai báo lẫn tệp LICENSE.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Vào bằng đường nào?</span><span class="lz-d">Trực tiếp hay do gói khác kéo theo; chạy thật hay chỉ lúc phát triển.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Ta đưa gì cho ai?</span><span class="lz-d">Dịch vụ qua mạng, gói JS, ứng dụng, mã bàn giao.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Ai quyết?</span><span class="lz-d">Trong danh sách cho phép thì đi; ngoài thì chuyển pháp chế.</span></div>
</div>
<p><strong>Nếu phát hiện muộn thì sao?</strong> GPL-3.0 mục 8 cho đường khôi phục quyền khi bạn ngừng vi phạm; ví dụ người lần đầu bị một chủ bản quyền thông báo và khắc phục trong 30 ngày thì được khôi phục vĩnh viễn quyền từ chủ đó. Đây không phải giấy xin lỗi miễn phí: gỡ một thư viện đã ăn sâu vào sản phẩm tốn hơn nhiều so với chặn nó ở PR đầu tiên.</p>
<p>Giấy phép cũng có thể <strong>đổi giữa các phiên bản</strong>. Tháng 8/2023 HashiCorp chuyển Terraform từ MPL 2.0 sang Business Source License 1.1, và dự án phân nhánh OpenTofu được Linux Foundation công bố ngày 20/09/2023. Vì vậy cổng phải chạy lại ở mỗi lần nâng phiên bản, không chỉ lúc thêm gói.</p>

<h3>Chuẩn bị bàn thực hành</h3>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Tạo một thư mục trống làm thư mục thực hành và gõ mọi lệnh trong đó. Ngay trước mỗi khối mã là tệp có dòng "Lưu thành …": chép nội dung khối vào đúng tên đó, trong thư mục này. Khối lệnh terminal thì chạy, không lưu. Trước hết cài gói:</p>
<pre><code class="language-bash">npm install js-yaml@4.2.0
mkdir real-app &amp;&amp; cd real-app
npm init -y
npm install js-yaml@4.2.0
cd ..</code></pre>
<p>Output trong bài lấy từ máy soạn (macOS arm64, Node 26.8.1). Trên máy soạn, <code>real-app</code> dùng đúng hai gói đó đã có sẵn. Các gói <code>lab-*</code> đều là <strong>bịa</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm kê</div><div class="lz-nsub">inventory.mjs — gói nào, giấy phép gì, vào bằng đường nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chấm biểu thức</div><div class="lz-nsub">spdx.mjs + policy.json — cho, xem lại, cấm, không rõ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cổng</div><div class="lz-nsub">license-gate.mjs — ngoại lệ có hạn, mã thoát 1 để chặn.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sức khoẻ và Scorecard</div><div class="lz-nsub">Hai tín hiệu để người xem xét, không phải phán quyết tự động.</div></div></div>
</div>

<h3>Chạy thử 1: kiểm kê, kể cả gói bạn chưa từng gõ tên</h3>
<p><strong>Phụ thuộc bắc cầu</strong> (transitive) là gói do gói của bạn kéo theo. Giấy phép của nó ràng buộc bạn y như gói bạn tự chọn. Chương trình đi từ <code>package.json</code> qua từng thư mục trong <code>node_modules</code>:</p>
<p>Lưu thành <code>inventory.mjs</code>:</p>
<pre><code class="language-javascript">// inventory.mjs — đi từ package.json qua từng node_modules, ghi lại gói nào vào bằng đường nào.
import fs from 'node:fs';
import path from 'node:path';

const readJson = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));

// tìm gói giống cách Node tìm: thư mục node_modules gần nhất, rồi đi dần lên trên
function find(name, from) {
  for (let dir = path.resolve(from); ; dir = path.dirname(dir)) {
    const hit = path.join(dir, 'node_modules', name);
    if (fs.existsSync(path.join(hit, 'package.json'))) return hit;
    if (dir === path.dirname(dir)) throw new Error(&#96;missing package: &#36;{name} (run npm ci first)&#96;);
  }
}

export function inventory(appDir) {
  const app = readJson(path.join(appDir, 'package.json'));
  const seen = new Map();
  // đi nhánh production trước: gói nào cả hai nhánh cùng dùng thì tính là production
  for (const [field, scope] of [['dependencies', 'prod'], ['devDependencies', 'dev']]) {
    const queue = Object.keys(app[field] ?? {}).map((n) =&gt; ({ name: n, from: appDir, via: [] }));
    while (queue.length) {
      const { name, from, via } = queue.shift();
      const dir = find(name, from);
      if (seen.has(dir)) continue;
      const pkg = readJson(path.join(dir, 'package.json'));
      // trường "license" kiểu mới là một chuỗi; kiểu cũ (object, mảng) đã bị bỏ
      const license = typeof pkg.license === 'string' ? pkg.license : null;
      const legacy = !license &amp;&amp; (pkg.license || pkg.licenses) ? 'old format' : null;
      const text = fs.existsSync(path.join(dir, 'LICENSE')) ? fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8') : '';
      seen.set(dir, { id: &#96;&#36;{pkg.name}@&#36;{pkg.version}&#96;, scope, license, legacy, text, path: [...via, pkg.name].join(' &gt; ') });
      for (const dep of Object.keys(pkg.dependencies ?? {})) queue.push({ name: dep, from: dir, via: [...via, pkg.name] });
    }
  }
  return [...seen.values()];
}</code></pre>
<p>Lưu thành <code>01-inventory.mjs</code>:</p>
<pre><code class="language-javascript">// Kiểm kê giấy phép của một ứng dụng. Cách chạy: node 01-inventory.mjs &lt;thư-mục-ứng-dụng&gt;
import { inventory } from './inventory.mjs';

for (const p of inventory(process.argv[2])) {
  console.log(&#96;&#36;{p.id.padEnd(18)} &#36;{p.scope.padEnd(5)} &#36;{(p.license ?? '(none)').padEnd(12)} &#36;{p.path}&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-inventory.mjs real-app</code></pre>
<div class="out">js-yaml@4.2.0      prod  MIT          js-yaml
argparse@2.0.1     prod  Python-2.0   js-yaml &gt; argparse</div>
<p>Đây là gói thật. Bạn chọn <code>js-yaml</code> (MIT), nó kéo theo <code>argparse</code> mang giấy phép <code>Python-2.0</code>. Một danh sách cho phép viết vội rất dễ thiếu mã này.</p>
<p>Bản rút gọn này <strong>bỏ qua</strong> <code>peerDependencies</code> và <code>optionalDependencies</code>, và chỉ đọc tệp tên đúng <code>LICENSE</code>. Gói đi vào qua hai trường đó sẽ lọt. Dùng nó để hiểu cơ chế, không thay máy quét thật.</p>

<h3>Chạy thử 2: biểu thức SPDX và danh sách cho phép</h3>
<p><strong>Allowlist</strong> (danh sách cho phép) liệt kê thứ được đi qua; mọi thứ khác dừng lại. <strong>Denylist</strong> (danh sách cấm) làm ngược lại, nên một giấy phép lạ sẽ lọt. Liên tưởng: bảo vệ cầm danh sách khách mời khác hẳn bảo vệ cầm danh sách người bị cấm cửa.</p>
<p>Tệp chính sách chia theo <strong>bối cảnh</strong>: <code>saas</code> (chạy làm dịch vụ) và <code>shipped</code> (phát bản sao ra ngoài). Nội dung là ví dụ để học:</p>
<p>Lưu thành <code>policy.json</code>:</p>
<pre><code class="language-json">{
  "_note": "Chính sách MẪU của bài học, không phải tư vấn pháp lý. Pháp chế của bạn quyết định danh sách thật.",
  "contexts": {
    "saas": {
      "allow": ["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD"],
      "review": ["MPL-2.0", "LGPL-2.1-only", "LGPL-2.1-or-later", "LGPL-3.0-only", "LGPL-3.0-or-later",
                 "GPL-2.0-only", "GPL-2.0-or-later", "GPL-3.0-only", "GPL-3.0-or-later"],
      "deny": ["AGPL-3.0-only", "AGPL-3.0-or-later", "SSPL-1.0"]
    },
    "shipped": {
      "allow": ["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD"],
      "review": ["MPL-2.0", "LGPL-2.1-only", "LGPL-2.1-or-later", "LGPL-3.0-only", "LGPL-3.0-or-later"],
      "deny": ["GPL-2.0-only", "GPL-2.0-or-later", "GPL-3.0-only", "GPL-3.0-or-later", "AGPL-3.0-only", "AGPL-3.0-or-later", "SSPL-1.0"]
    }
  },
  "exceptions": []
}</code></pre>
<p>Mỗi mã trong chính sách được so <strong>đúng từng chữ</strong>. <code>GPL-3.0-only</code> và <code>GPL-3.0-or-later</code> là hai mã khác nhau, nên GPL, LGPL và AGPL đều phải liệt kê cả hai dạng. Nếu thiếu một dạng, gói dùng dạng đó ra <code>UNKNOWN</code> thay vì đúng làn của nó.</p>
<p>Biểu thức cần đọc đúng: <code>OR</code> là bạn được chọn một nhánh; <code>AND</code> là phải theo cả hai; <code>WITH</code> là giấy phép kèm một ngoại lệ, phải xét như một thứ riêng.</p>
<p>Lưu thành <code>spdx.mjs</code>:</p>
<pre><code class="language-javascript">// spdx.mjs — đọc biểu thức SPDX như "(MIT OR GPL-3.0-only) AND Apache-2.0".
// Thứ tự ưu tiên: WITH, rồi AND, rồi OR. Bản rút gọn: không xử lý hậu tố "+".
const RANK = { ALLOW: 0, REVIEW: 1, UNKNOWN: 2, DENY: 3 };
const best = (a, b) =&gt; (RANK[a] &lt;= RANK[b] ? a : b);   // OR: mình được chọn nhánh dễ nhất
const worst = (a, b) =&gt; (RANK[a] &gt;= RANK[b] ? a : b);  // AND: phải theo cả hai

export function judge(expression, classify) {
  const t = expression.match(/&#92;(|&#92;)|[^&#92;s()]+/g) ?? [];
  let i = 0;
  const atom = () =&gt; {
    if (t[i] === '(') { i++; const v = or(); if (t[i++] !== ')') throw new Error('missing )'); return v; }
    let id = t[i++];
    if (!id || /^(AND|OR|WITH|&#92;))$/.test(id)) throw new Error('bad expression');
    if (t[i] === 'WITH') { id += &#96; WITH &#36;{t[i + 1]}&#96;; i += 2; }
    return classify(id);
  };
  const and = () =&gt; { let v = atom(); while (t[i] === 'AND') { i++; v = worst(v, atom()); } return v; };
  const or = () =&gt; { let v = and(); while (t[i] === 'OR') { i++; v = best(v, and()); } return v; };
  try { const v = or(); return i === t.length ? v : 'UNKNOWN'; } catch { return 'UNKNOWN'; }
}</code></pre>
<p>Lưu thành <code>03-spdx.mjs</code>:</p>
<pre><code class="language-javascript">// Vài biểu thức SPDX và phán quyết của policy "shipped".
import fs from 'node:fs';
import { judge } from './spdx.mjs';

const lists = JSON.parse(fs.readFileSync('policy.json', 'utf8')).contexts.shipped;
const classify = (id) =&gt;
  lists.allow.includes(id) ? 'ALLOW' : lists.review.includes(id) ? 'REVIEW' : lists.deny.includes(id) ? 'DENY' : 'UNKNOWN';

for (const e of [
  'MIT', 'Python-2.0', '(MIT OR GPL-3.0-only)', 'MIT AND GPL-3.0-only', 'GPL-3.0-or-later', 'LGPL-2.1-or-later', 'Apache-2.0 AND MIT',
  'GPL-2.0-only WITH Classpath-exception-2.0', 'GPL-3.0', 'UNLICENSED', 'SEE LICENSE IN LICENSE',
]) console.log(&#96;&#36;{e.padEnd(42)} &#36;{judge(e, classify)}&#96;);</code></pre>
<pre><code class="language-bash">node 03-spdx.mjs</code></pre>
<div class="out">MIT                                        ALLOW
Python-2.0                                 UNKNOWN
(MIT OR GPL-3.0-only)                      ALLOW
MIT AND GPL-3.0-only                       DENY
GPL-3.0-or-later                           DENY
LGPL-2.1-or-later                          REVIEW
Apache-2.0 AND MIT                         ALLOW
GPL-2.0-only WITH Classpath-exception-2.0  UNKNOWN
GPL-3.0                                    UNKNOWN
UNLICENSED                                 UNKNOWN
SEE LICENSE IN LICENSE                     UNKNOWN</div>
<p><code>UNKNOWN</code> không có nghĩa là "xấu". Nó nghĩa là "chính sách chưa nói gì", và cổng phải <strong>fail closed</strong> (không chắc thì đóng). <code>UNLICENSED</code> trong npm nghĩa là chủ gói <em>không</em> cấp quyền cho người khác. Đừng nhầm với <code>Unlicense</code>, tên một giấy phép khác.</p>

<h3>Chạy thử 3: cổng chặn, sửa, rồi quét lại</h3>
<p>Dựng một ứng dụng giả chỉ gồm các tệp <code>package.json</code>, cố tình gài đủ kiểu rắc rối:</p>
<p>Lưu thành <code>make-app.mjs</code>:</p>
<pre><code class="language-javascript">// make-app.mjs — dựng một ứng dụng GIẢ (demo-app/) chỉ gồm các tệp package.json. Không cài gì.
// Cách chạy: node make-app.mjs          (bản có vấn đề)
//            node make-app.mjs --fixed  (đã thay thư viện AGPL và thư viện không có giấy phép)
import fs from 'node:fs';

const fixed = process.argv.includes('--fixed');
fs.rmSync('demo-app', { recursive: true, force: true });

function pkg(name, version, extra = {}, licenseText) {
  const dir = &#96;demo-app/node_modules/&#36;{name}&#96;;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(&#96;&#36;{dir}/package.json&#96;, JSON.stringify({ name, version, ...extra }, null, 2));
  if (licenseText) fs.writeFileSync(&#96;&#36;{dir}/LICENSE&#96;, licenseText);
}

pkg('lab-http', '4.2.1', { license: 'MIT', dependencies: { 'lab-parse': '^1.0.0' } });
// khai ISC trong package.json nhưng tệp LICENSE lại là AGPL
pkg('lab-parse', '1.0.3', { license: 'ISC' }, 'GNU AFFERO GENERAL PUBLIC LICENSE&#92;nVersion 3&#92;n');
pkg('lab-report', '2.0.0', { license: 'MIT', dependencies: { 'lab-pdf-core': '^3.0.0' } });
pkg('lab-pdf-core', '3.1.0', { license: 'AGPL-3.0-only' });
pkg('lab-report-lite', '1.2.0', { license: 'Apache-2.0' });
pkg('lab-image', '5.0.0', { license: 'GPL-3.0-only' });
pkg('lab-dual', '1.4.0', { license: '(MIT OR GPL-3.0-only)' });
pkg('lab-qr', '0.9.0', { license: 'MPL-2.0' });
pkg('lab-chart', '2.1.0', { license: 'SEE LICENSE IN LICENSE' }, 'Free for non-commercial use only.&#92;n');
pkg('lab-oldfmt', '0.3.0', { licenses: [{ type: 'MIT' }] });
pkg('lab-nolic', '1.0.0');
pkg('lab-test', '8.0.0', { license: 'MIT', dependencies: { 'lab-coverage': '^2.0.0' } });
pkg('lab-coverage', '2.2.0', { license: 'GPL-3.0-only' });

const dependencies = {
  'lab-http': '^4.2.0', 'lab-image': '^5.0.0', 'lab-dual': '^1.4.0', 'lab-qr': '^0.9.0',
  'lab-chart': '^2.1.0', 'lab-oldfmt': '^0.3.0',
  ...(fixed ? { 'lab-report-lite': '^1.2.0' } : { 'lab-report': '^2.0.0', 'lab-nolic': '^1.0.0' }),
};
fs.writeFileSync('demo-app/package.json', JSON.stringify(
  { name: 'labflow-demo', private: true, dependencies, devDependencies: { 'lab-test': '^8.0.0' } }, null, 2));
console.log(&#96;demo-app ready (&#36;{fixed ? 'fixed' : 'with problems'})&#96;);</code></pre>
<p>Lưu thành <code>license-gate.mjs</code>:</p>
<pre><code class="language-javascript">// license-gate.mjs — MÔ PHỎNG cổng giấy phép.
// Cách chạy: node license-gate.mjs &lt;app&gt; &lt;policy.json&gt; &lt;saas|shipped&gt; &lt;YYYY-MM-DD&gt;
import fs from 'node:fs';
import { inventory } from './inventory.mjs';
import { judge } from './spdx.mjs';

const [app, policyFile, context, today] = process.argv.slice(2);
const policy = JSON.parse(fs.readFileSync(policyFile, 'utf8'));
const lists = policy.contexts[context];
if (!lists || !today) throw new Error('usage: license-gate.mjs &lt;app&gt; &lt;policy&gt; &lt;saas|shipped&gt; &lt;date&gt;');

const classify = (id) =&gt;
  lists.allow.includes(id) ? 'ALLOW' : lists.review.includes(id) ? 'REVIEW' : lists.deny.includes(id) ? 'DENY' : 'UNKNOWN';

console.log('MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json');
console.log(&#96;context=&#36;{context} date=&#36;{today}&#96;);
let failed = 0, passed = 0;
for (const p of inventory(app)) {
  let verdict = p.license ? judge(p.license, classify) : 'UNKNOWN';
  let why = p.license ?? p.legacy ?? 'no license field';
  // tệp LICENSE nói AGPL mà trường khai không nói: người phải xem
  if (verdict !== 'DENY' &amp;&amp; p.text.includes('AFFERO') &amp;&amp; !(p.license ?? '').includes('AGPL')) {
    verdict = 'REVIEW'; why = &#96;declared &#36;{p.license}, LICENSE file says AFFERO&#96;;
  }
  // gói chỉ dùng lúc phát triển: lựa chọn của bài là hạ DENY xuống REVIEW, không bỏ qua
  if (p.scope === 'dev' &amp;&amp; verdict === 'DENY') verdict = 'REVIEW';
  if (verdict === 'ALLOW') { passed++; continue; }
  const ex = policy.exceptions.find((e) =&gt; e.package === p.id &amp;&amp; e.context === context);
  // DENY không mở bằng ngoại lệ: muốn đổi thì sửa chính sách, qua pháp chế
  if (ex &amp;&amp; verdict !== 'DENY' &amp;&amp; ex.expires &gt;= today) {
    console.log(&#96;EXCEPTION &#36;{p.id} [&#36;{p.scope}] until &#36;{ex.expires}, approved by &#36;{ex.approvedBy}&#96;);
    continue;
  }
  failed++;
  console.log(&#96;&#36;{verdict.padEnd(9)} &#36;{p.id} [&#36;{p.scope}] &#36;{why}&#96;);
  console.log(&#96;          via &#36;{p.path}&#96;);
  if (ex &amp;&amp; verdict === 'DENY') console.log('          exception ignored: DENY needs a policy change');
  else if (ex) console.log(&#96;          exception expired on &#36;{ex.expires}&#96;);
}
console.log(&#96;allowed: &#36;{passed}, blocking: &#36;{failed}&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<p><strong>Exception</strong> (ngoại lệ) là một dòng ghi rõ gói nào, đúng phiên bản nào, bối cảnh nào, vì sao, ai duyệt và hết hạn ngày nào. Ngoại lệ mở được <code>REVIEW</code> và <code>UNKNOWN</code>, <strong>không mở được <code>DENY</code></strong>. Muốn một thứ bị cấm được đi qua thì phải sửa chính sách trong <code>policy.json</code>, bằng một PR được pháp chế duyệt. Tệp dưới cố tình có một ngoại lệ cho gói AGPL để bạn thấy cổng bỏ qua nó:</p>
<p>Lưu thành <code>policy-exceptions.mjs</code>:</p>
<pre><code class="language-javascript">// Ghi policy-ex.json = policy.json + các ngoại lệ đã được duyệt (người duyệt và ngày là BỊA).
import fs from 'node:fs';

const policy = JSON.parse(fs.readFileSync('policy.json', 'utf8'));
const ex = (pkg, reason) =&gt; ({ package: pkg, context: 'saas', reason, approvedBy: 'legal-team', expires: '2027-03-31' });
policy.exceptions = [
  ex('lab-parse@1.0.3', 'author confirmed ISC in writing, stray file removed upstream'),
  ex('lab-image@5.0.0', 'server side only, never delivered to customers'),
  ex('lab-qr@0.9.0', 'MPL-2.0 files used unmodified'),
  ex('lab-chart@2.1.0', 'commercial licence bought'),
  ex('lab-oldfmt@0.3.0', 'LICENSE read by hand: MIT'),
  ex('lab-coverage@2.2.0', 'test tool, not part of the build output'),
  // thử mở một gói DENY bằng ngoại lệ: cổng phải bỏ qua dòng này
  ex('lab-pdf-core@3.1.0', 'release is due this week'),
];
fs.writeFileSync('policy-ex.json', JSON.stringify(policy, null, 2) + '&#92;n');
console.log(&#96;exceptions written: &#36;{policy.exceptions.length}&#96;);</code></pre>
<p>Lưu thành <code>02-gate.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy cổng năm lượt và in mã thoát của từng lượt.
import { spawnSync } from 'node:child_process';

const sh = (args) =&gt; {
  const r = spawnSync('node', args, { encoding: 'utf8' });
  console.log(&#96;$ node &#36;{args.join(' ')}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;exit &#36;{r.status}&#92;n&#96;);
};
sh(['make-app.mjs']);
sh(['license-gate.mjs', 'demo-app', 'policy.json', 'saas', '2026-12-09']);
sh(['license-gate.mjs', 'demo-app', 'policy.json', 'shipped', '2026-12-09']);
sh(['policy-exceptions.mjs']);
sh(['license-gate.mjs', 'demo-app', 'policy-ex.json', 'saas', '2026-12-09']);
sh(['make-app.mjs', '--fixed']);
sh(['license-gate.mjs', 'demo-app', 'policy-ex.json', 'saas', '2026-12-09']);
sh(['license-gate.mjs', 'demo-app', 'policy-ex.json', 'saas', '2027-04-01']);</code></pre>
<pre><code class="language-bash">node 02-gate.mjs</code></pre>
<p>Lượt đầu, bối cảnh <code>saas</code>:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
REVIEW    lab-image@5.0.0 [prod] GPL-3.0-only
          via lab-image
REVIEW    lab-qr@0.9.0 [prod] MPL-2.0
          via lab-qr
UNKNOWN   lab-chart@2.1.0 [prod] SEE LICENSE IN LICENSE
          via lab-chart
UNKNOWN   lab-oldfmt@0.3.0 [prod] old format
          via lab-oldfmt
UNKNOWN   lab-nolic@1.0.0 [prod] no license field
          via lab-nolic
REVIEW    lab-parse@1.0.3 [prod] declared ISC, LICENSE file says AFFERO
          via lab-http &gt; lab-parse
DENY      lab-pdf-core@3.1.0 [prod] AGPL-3.0-only
          via lab-report &gt; lab-pdf-core
REVIEW    lab-coverage@2.2.0 [dev] GPL-3.0-only
          via lab-test &gt; lab-coverage
allowed: 4, blocking: 8
exit 1</div>
<p>Mỗi dòng chặn có đủ ba thứ: phán quyết, lý do, và <code>via</code> (đường đi). <code>lab-pdf-core</code> mang AGPL nhưng bạn chỉ thấy <code>lab-report</code> (MIT) trong <code>package.json</code>. Muốn gỡ thì phải thay <em>gói cha</em>. <code>lab-dual</code> không bị nêu vì được chọn nhánh MIT.</p>
<p>Cùng ứng dụng, đổi bối cảnh sang <code>shipped</code>:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=shipped date=2026-12-09
DENY      lab-image@5.0.0 [prod] GPL-3.0-only
          via lab-image
REVIEW    lab-qr@0.9.0 [prod] MPL-2.0
          via lab-qr
UNKNOWN   lab-chart@2.1.0 [prod] SEE LICENSE IN LICENSE
          via lab-chart
UNKNOWN   lab-oldfmt@0.3.0 [prod] old format
          via lab-oldfmt
UNKNOWN   lab-nolic@1.0.0 [prod] no license field
          via lab-nolic
REVIEW    lab-parse@1.0.3 [prod] declared ISC, LICENSE file says AFFERO
          via lab-http &gt; lab-parse
DENY      lab-pdf-core@3.1.0 [prod] AGPL-3.0-only
          via lab-report &gt; lab-pdf-core
REVIEW    lab-coverage@2.2.0 [dev] GPL-3.0-only
          via lab-test &gt; lab-coverage
allowed: 4, blocking: 8
exit 1</div>
<p>Chỉ một dòng đổi: <code>lab-image</code> (GPL) từ <code>REVIEW</code> thành <code>DENY</code>. Cùng một gói, câu trả lời phụ thuộc bạn đưa gì cho ai.</p>
<p>Thử đường tắt trước: giữ nguyên ứng dụng, chỉ thêm ngoại lệ (<code>policy-ex.json</code>):</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
EXCEPTION lab-image@5.0.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-qr@0.9.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-chart@2.1.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-oldfmt@0.3.0 [prod] until 2027-03-31, approved by legal-team
UNKNOWN   lab-nolic@1.0.0 [prod] no license field
          via lab-nolic
EXCEPTION lab-parse@1.0.3 [prod] until 2027-03-31, approved by legal-team
DENY      lab-pdf-core@3.1.0 [prod] AGPL-3.0-only
          via lab-report &gt; lab-pdf-core
          exception ignored: DENY needs a policy change
EXCEPTION lab-coverage@2.2.0 [dev] until 2027-03-31, approved by legal-team
allowed: 4, blocking: 2
exit 1</div>
<p>Các dòng <code>REVIEW</code> và <code>UNKNOWN</code> có ngoại lệ đã qua. <code>lab-pdf-core</code> vẫn bị chặn dù có ngoại lệ còn hạn, kèm dòng <code>exception ignored</code>. <code>lab-nolic</code> vẫn bị chặn vì không ai duyệt gì cho nó.</p>
<p>Giờ sửa thật: thay <code>lab-report</code> bằng <code>lab-report-lite</code> (Apache-2.0) và bỏ <code>lab-nolic</code>; phần còn lại dùng ngoại lệ đã duyệt. Quét lại:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
EXCEPTION lab-image@5.0.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-qr@0.9.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-chart@2.1.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-oldfmt@0.3.0 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-parse@1.0.3 [prod] until 2027-03-31, approved by legal-team
EXCEPTION lab-coverage@2.2.0 [dev] until 2027-03-31, approved by legal-team
allowed: 4, blocking: 0
exit 0</div>
<p>Sạch, mã thoát 0. Nhưng đây không phải "xong mãi mãi". Chạy đúng lệnh đó với ngày 01/04/2027:</p>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2027-04-01
REVIEW    lab-image@5.0.0 [prod] GPL-3.0-only
          via lab-image
          exception expired on 2027-03-31
REVIEW    lab-qr@0.9.0 [prod] MPL-2.0
          via lab-qr
          exception expired on 2027-03-31
UNKNOWN   lab-chart@2.1.0 [prod] SEE LICENSE IN LICENSE
          via lab-chart
          exception expired on 2027-03-31
UNKNOWN   lab-oldfmt@0.3.0 [prod] old format
          via lab-oldfmt
          exception expired on 2027-03-31
REVIEW    lab-parse@1.0.3 [prod] declared ISC, LICENSE file says AFFERO
          via lab-http &gt; lab-parse
          exception expired on 2027-03-31
REVIEW    lab-coverage@2.2.0 [dev] GPL-3.0-only
          via lab-test &gt; lab-coverage
          exception expired on 2027-03-31
allowed: 4, blocking: 6
exit 1</div>
<p>Ngoại lệ hết hạn thì cổng đỏ lại. Đó là chủ đích: nợ phải có ngày đáo hạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin trường <code>license</code> là sự thật.</strong> Đó là lời <em>khai</em> của người đăng gói. <code>lab-parse</code> khai ISC nhưng tệp <code>LICENSE</code> lại ghi AGPL, và cổng chỉ bắt được nhờ một phép tìm chữ rất thô. Mã chép từ nơi khác vào trong gói còn khó thấy hơn. Tránh: bật chế độ quét nội dung tệp của máy quét thật cho bản phát hành quan trọng, và đọc tay khi hai nguồn nói khác nhau.</p></div>
<p>Thử cổng trên gói thật:</p>
<p>Lưu thành <code>07-real-gate.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng giấy phép trên gói THẬT (js-yaml và gói nó kéo theo).
import { spawnSync } from 'node:child_process';

const r = spawnSync('node', ['license-gate.mjs', 'real-app', 'policy.json', 'saas', '2026-12-09'], { encoding: 'utf8' });
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;exit &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node 07-real-gate.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải máy quét giấy phép thật) — quy tắc theo SPDX License List và policy.json
context=saas date=2026-12-09
UNKNOWN   argparse@2.0.1 [prod] Python-2.0
          via js-yaml &gt; argparse
allowed: 1, blocking: 1
exit 1</div>
<p><code>argparse</code> bị chặn chỉ vì <code>Python-2.0</code> chưa có trong danh sách. Cách xử lý đúng không phải tắt cổng, mà là: đọc giấy phép, hỏi người có quyền, rồi thêm mã đó vào <code>allow</code> bằng một PR có ghi lý do.</p>

<h3>Viết danh sách cho phép để đội không ghét nó</h3>
<table><thead><tr><th>Quy tắc</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Bắt đầu bằng kiểm kê dự án đang có</td><td>Bật cổng lên mà đỏ hàng loạt thì đội sẽ tắt nó</td></tr>
<tr><td>Chỉ chặn gói <strong>mới thêm hoặc đổi phiên bản</strong>; nợ cũ ghi thành danh sách riêng</td><td>Đúng tinh thần <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>: sửa dần, không để nợ cũ chặn việc mới</td></tr>
<tr><td>Ba làn: cho, xem lại, cấm</td><td>"Xem lại" chặn tới khi có ngoại lệ được duyệt, nên không phải cấm cả thứ đôi khi dùng được. "Cấm" không mở bằng ngoại lệ thường: muốn đổi phải sửa chính sách qua pháp chế</td></tr>
<tr><td>Ngoại lệ có phiên bản, lý do, người duyệt, hạn</td><td>Nâng phiên bản thì phải xét lại</td></tr>
<tr><td>Tệp chính sách nằm trong Git, đổi phải qua review</td><td>Có lịch sử: ai nới luật, khi nào</td></tr>
</tbody></table>
<p>Script của bài chặn mọi gói, chưa phân biệt cũ và mới. Làm phần đó là một bài tập hay cho <a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">lab chương 4</a>.</p>
<p>"Chỉ dùng lúc phát triển" không tự động an toàn. Công cụ build có thể chèn mã của nó vào tệp xuất ra. Vì vậy bài hạ <code>DENY</code> xuống <code>REVIEW</code> chứ không bỏ qua. Hệ quả: với gói dev, ngoại lệ được duyệt mở được nó.</p>

<h3>Gói bị bỏ rơi: tuổi chỉ là gợi ý, tín hiệu mới là bằng chứng</h3>
<p>Gói <strong>abandoned</strong> (bị bỏ rơi) không còn ai sửa lỗi. Ngày mai có lỗ hổng thì không có bản vá để Dependabot đề nghị. Tín hiệu từ mạnh tới yếu:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Deprecated (bị đánh dấu ngừng dùng)</span><span class="v">Chủ gói chạy <code>npm deprecate</code>; người cài thấy cảnh báo kèm lời nhắn.</span></div>
<div class="kv"><span class="k">Archived (kho đã đóng băng)</span><span class="v">Kho mã chỉ còn đọc.</span></div>
<div class="kv"><span class="k">Có lỗ hổng mà lâu không phát hành</span><span class="v">Rủi ro đã hiện ra, đường vá không thấy.</span></div>
<div class="kv"><span class="k">Lâu không có commit</span><span class="v">Có thể bỏ rơi, cũng có thể gói nhỏ đã ổn định.</span></div>
<div class="kv"><span class="k">Một người duy trì</span><span class="v">Người đó nghỉ hoặc mất tài khoản thì không ai thay.</span></div>
</div>
<p>Lưu thành <code>health.json</code>:</p>
<pre><code class="language-json">{
  "_note": "DỮ LIỆU BỊA cho bài học. daysSince... tính tới ngày giả định của bài.",
  "packages": [
    { "name": "lab-http",   "deprecated": null, "archived": false, "daysSinceRelease": 20,   "daysSinceCommit": 3,    "maintainers": 4, "unfixedAdvisories": 0 },
    { "name": "lab-upload", "deprecated": "no longer supported, use lab-upload-next", "archived": false, "daysSinceRelease": 500, "daysSinceCommit": 480, "maintainers": 1, "unfixedAdvisories": 0 },
    { "name": "lab-xml",    "deprecated": null, "archived": true,  "daysSinceRelease": 900,  "daysSinceCommit": 880,  "maintainers": 2, "unfixedAdvisories": 0 },
    { "name": "lab-auth",   "deprecated": null, "archived": false, "daysSinceRelease": 700,  "daysSinceCommit": 40,   "maintainers": 3, "unfixedAdvisories": 1 },
    { "name": "lab-slug",   "deprecated": null, "archived": false, "daysSinceRelease": 1200, "daysSinceCommit": 1100, "maintainers": 2, "unfixedAdvisories": 0 },
    { "name": "lab-date",   "deprecated": null, "archived": false, "daysSinceRelease": 45,   "daysSinceCommit": 9,    "maintainers": 1, "unfixedAdvisories": 0 }
  ]
}</code></pre>
<p>Lưu thành <code>04-health.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG phân loại "gói bị bỏ rơi". Ngưỡng 365 ngày là LỰA CHỌN của bài, không phải chuẩn.
import fs from 'node:fs';

const { packages } = JSON.parse(fs.readFileSync('health.json', 'utf8'));
const STALE = 365;

console.log('MÔ PHỎNG (không gọi npm hay GitHub) — dữ liệu bịa trong health.json, ngưỡng do bài đặt');
for (const p of packages) {
  const act = [], check = [];
  if (p.deprecated) act.push(&#96;deprecated: &#36;{p.deprecated}&#96;);
  if (p.archived) act.push('repository archived');
  if (p.unfixedAdvisories &amp;&amp; p.daysSinceRelease &gt; STALE) act.push('known flaw and no release for a year');
  if (p.daysSinceCommit &gt; STALE) check.push(&#96;no commit for &#36;{p.daysSinceCommit} days&#96;);
  if (p.maintainers === 1) check.push('single maintainer');
  const level = act.length ? 'ACT' : check.length ? 'CHECK' : 'OK';
  console.log(&#96;&#36;{level.padEnd(5)} &#36;{p.name.padEnd(10)} &#36;{[...act, ...check].join(' | ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 04-health.mjs</code></pre>
<div class="out">MÔ PHỎNG (không gọi npm hay GitHub) — dữ liệu bịa trong health.json, ngưỡng do bài đặt
OK    lab-http   
ACT   lab-upload deprecated: no longer supported, use lab-upload-next | no commit for 480 days | single maintainer
ACT   lab-xml    repository archived | no commit for 880 days
ACT   lab-auth   known flaw and no release for a year
CHECK lab-slug   no commit for 1100 days
CHECK lab-date   single maintainer</div>
<p><code>ACT</code> là phải có việc làm. <code>CHECK</code> là người phải nhìn: <code>lab-slug</code> lâu không đổi có thể hoàn toàn ổn. Để lấy tín hiệu thật cho một gói, hỏi registry (kho gói npm):</p>
<pre><code class="language-bash">npm view argparse license deprecated time.modified repository.url</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi mạng ngoài) — trên máy bạn, cần thấy:</strong> giá trị của các trường tồn tại. <code>time.modified</code> là lần mục trên registry được sửa, không chắc là lần phát hành mã mới nhất, nên đối chiếu thêm kho mã. <strong>Đạt khi:</strong> bạn nói được gói đó khai giấy phép gì và kho mã ở đâu.</p></div>
<p>Gặp gói bị bỏ rơi, chọn một trong bốn: thay bằng gói được chăm; tự viết nếu phần dùng rất nhỏ (<a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Web Security 8.4</a>); fork (tách bản riêng) và nhận trách nhiệm vá; hoặc chấp nhận rủi ro có ngày xét lại.</p>

<h3>OpenSSF Scorecard của thư viện</h3>
<p><strong>OpenSSF Scorecard</strong> là công cụ tự động chấm cách một dự án mã nguồn mở được vận hành, do Open Source Security Foundation (tổ chức về bảo mật mã nguồn mở) phát triển. Liên tưởng: phiếu kiểm tra vệ sinh bếp. Nó chấm <em>thói quen</em>, không nếm từng món.</p>
<table><thead><tr><th>Kiểm tra</th><th>Rủi ro</th><th>Hỏi gì</th></tr></thead><tbody>
<tr><td>Dangerous-Workflow</td><td>Critical</td><td>Workflow có mẫu nguy hiểm không (chạy mã không tin cậy, tiêm script)?</td></tr>
<tr><td>Maintained</td><td>High</td><td>Còn hoạt động không? Kho đã archived nhận điểm thấp nhất; có ít nhất một commit mỗi tuần trong 90 ngày thì điểm cao nhất; hoạt động trên issue của người trong dự án được tính một phần.</td></tr>
<tr><td>Code-Review</td><td>High</td><td>Thay đổi có người review trước khi gộp không?</td></tr>
<tr><td>Vulnerabilities</td><td>High</td><td>Còn lỗ hổng chưa vá theo dữ liệu OSV không?</td></tr>
<tr><td>Signed-Releases</td><td>High</td><td>Bản phát hành có chữ ký hoặc provenance (chứng nhận nguồn gốc) không? Công cụ không xác minh chữ ký.</td></tr>
<tr><td>License</td><td>Low</td><td>Dự án có công bố giấy phép không? Không phải phán xét giấy phép đó hợp với bạn.</td></tr>
</tbody></table>
<p>Mỗi kiểm tra chấm 0–10. Điểm tổng là trung bình có trọng số theo rủi ro: Critical 10, High 7.5, Medium 5, Low 2.5. Mô phỏng dưới cho thấy vì sao không nên chỉ nhìn điểm tổng:</p>
<p>Lưu thành <code>scores.json</code>:</p>
<pre><code class="language-json">{
  "_note": "ĐIỂM BỊA cho bài học, không phải kết quả Scorecard của dự án nào. null = không kết luận được.",
  "repos": {
    "lab-alpha": { "Dangerous-Workflow": 10, "Maintained": 10, "Code-Review": 8, "Vulnerabilities": 10, "Branch-Protection": 4, "Token-Permissions": 10, "Pinned-Dependencies": 5, "Security-Policy": 10, "License": 10, "Signed-Releases": null },
    "lab-bravo": { "Dangerous-Workflow": 0,  "Maintained": 10, "Code-Review": 10, "Vulnerabilities": 10, "Branch-Protection": 8, "Token-Permissions": 10, "Pinned-Dependencies": 8, "Security-Policy": 10, "License": 10, "Signed-Releases": 8 },
    "lab-tiny":  { "Dangerous-Workflow": 10, "Maintained": 0,  "Code-Review": 0,  "Vulnerabilities": 10, "Branch-Protection": 0, "Token-Permissions": 0,  "Pinned-Dependencies": 0, "Security-Policy": 0,  "License": 10, "Signed-Releases": null }
  }
}</code></pre>
<p>Lưu thành <code>05-scorecard.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG cách đọc điểm. Trọng số theo mức rủi ro lấy từ README của ossf/scorecard.
import fs from 'node:fs';

const WEIGHT = { Critical: 10, High: 7.5, Medium: 5, Low: 2.5 };
const RISK = {
  'Dangerous-Workflow': 'Critical', Maintained: 'High', 'Code-Review': 'High', Vulnerabilities: 'High',
  'Branch-Protection': 'High', 'Token-Permissions': 'High', 'Signed-Releases': 'High',
  'Pinned-Dependencies': 'Medium', 'Security-Policy': 'Medium', License: 'Low',
};
// ngưỡng riêng cho từng kiểm tra — lựa chọn của bài, không phải khuyến nghị của OpenSSF
const MUST = { 'Dangerous-Workflow': 10, Vulnerabilities: 7, Maintained: 5 };

const { repos } = JSON.parse(fs.readFileSync('scores.json', 'utf8'));
console.log('MÔ PHỎNG (không phải OpenSSF Scorecard thật) — điểm bịa, chỉ 10 kiểm tra');
for (const [name, checks] of Object.entries(repos)) {
  let sum = 0, weights = 0;
  for (const [check, score] of Object.entries(checks)) {
    if (score === null) continue;               // giả định của bài: bỏ qua mục không kết luận
    sum += score * WEIGHT[RISK[check]];
    weights += WEIGHT[RISK[check]];
  }
  const total = (sum / weights).toFixed(1);
  const bad = Object.entries(MUST).filter(([c, min]) =&gt; checks[c] &lt; min).map(([c]) =&gt; &#96;&#36;{c}=&#36;{checks[c]}&#96;);
  console.log(&#96;&#36;{name.padEnd(10)} total=&#36;{total.padStart(4)}  &#36;{bad.length ? 'REVIEW: ' + bad.join(', ') : 'meets the must-pass checks'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 05-scorecard.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard thật) — điểm bịa, chỉ 10 kiểm tra
lab-alpha  total= 8.6  meets the must-pass checks
lab-bravo  total= 7.9  REVIEW: Dangerous-Workflow=0
lab-tiny   total= 3.3  REVIEW: Maintained=0</div>
<p><code>lab-bravo</code> được 7.9, nhìn rất đẹp, nhưng <code>Dangerous-Workflow</code> bằng 0. <code>lab-tiny</code> được 3.3 phần lớn vì thiếu quy trình; một gói tí hon có thể vẫn dùng được sau khi bạn đọc mã. Đặt ngưỡng cho <em>vài kiểm tra quan trọng</em>, còn điểm tổng để so sánh khi chọn giữa các ứng viên.</p>
<p>Chấm thật một gói npm:</p>
<pre><code class="language-bash">export GITHUB_AUTH_TOKEN=...   # token chỉ đọc của chính bạn; không dán vào tệp trong repo
scorecard --npm=js-yaml --show-details
scorecard --repo=github.com/ossf/scorecard --checks=Maintained,Code-Review --format=json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Scorecard và không gọi mạng) — trên máy bạn, cần thấy:</strong> điểm từng kiểm tra kèm lý do; mục không kết luận được hiện dấu <code>?</code>. <code>--npm</code> không dùng chung với <code>--repo</code>. <strong>Đạt khi:</strong> bạn chỉ ra được hai kiểm tra thấp nhất và nói chúng nghĩa là gì. README của dự án còn trỏ tới API công khai api.scorecard.dev cho kết quả quét hằng tuần.</p></div>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">Bài 8.6</a> sẽ dùng Scorecard theo chiều ngược lại: chấm và sửa chính repo của bạn.</p>

<h3>Đưa chính sách vào mỗi pull request</h3>
<p>GitHub có <code>dependency-review-action</code>: so phụ thuộc trước và sau PR, nên tự nhiên chỉ xét phần thay đổi. Workflow dưới ghim action theo SHA (mã commit đầy đủ) và chỉ xin quyền đọc.</p>
<p>Bối cảnh phải khớp với thứ bạn đưa ra ngoài. <code>saas</code> <strong>chỉ dành cho backend</strong>. JavaScript frontend và app desktop được phát tới máy người dùng nên phải chạy <code>license-gate.mjs &lt;thư-mục&gt; policy.json shipped &lt;ngày&gt;</code>; nếu chỉ chạy <code>saas</code>, một gói GPL trong đó chỉ là <code>REVIEW</code> và một ngoại lệ thường sẽ mở được. Hai dòng cuối của workflow là mẫu, đang để dạng chú thích vì tên thư mục mỗi repo một khác. Job <code>dependency-review</code> chỉ có một danh sách <code>allow-licenses</code>, không biết bối cảnh.</p>
<p>Lưu thành <code>.github/workflows/dependency-policy.yml</code> trong repo của bạn. Lưu thêm một bản tên <code>dependency-policy.yml</code> trong thư mục thực hành, vì <code>06-check.mjs</code> đọc tệp ở đó:</p>
<pre><code class="language-yaml"># .github/workflows/dependency-policy.yml
name: dependency-policy
on:
  pull_request:

permissions:
  contents: read

jobs:
  dependency-review:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/dependency-review-action@bbc44d14a204704ccc493733616cd1e93a0321ec # v5.0.1
        with:
          fail-on-severity: high
          fail-on-scopes: runtime, unknown
          allow-licenses: MIT, ISC, BSD-2-Clause, BSD-3-Clause, Apache-2.0, 0BSD
          warn-on-openssf-scorecard-level: 3

  # quét CẢ cây phụ thuộc, kể cả nợ cũ: chưa đặt làm check bắt buộc khi còn nợ
  license-gate:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      # --ignore-scripts: chỉ cần đọc tệp, không cho gói chạy script cài đặt
      - run: npm ci --ignore-scripts
      # cổng riêng: giấy phép không nhận ra được thì CHẶN
      # saas chỉ dành cho backend (ở đây: gốc repo)
      - run: node license-gate.mjs . policy.json saas "$(date -u +%F)"
      # frontend và app desktop được PHÁT ĐI: bỏ dấu # và đổi frontend thành thư mục của bạn
      # - run: npm ci --ignore-scripts --prefix frontend
      # - run: node license-gate.mjs frontend policy.json shipped "$(date -u +%F)"</code></pre>
<p>Lưu thành <code>06-check.mjs</code>:</p>
<pre><code class="language-javascript">// Đọc lại YAML bằng js-yaml rồi chạy actionlint thật.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const file = 'dependency-policy.yml';
const doc = yaml.load(fs.readFileSync(file, 'utf8'));
console.log(&#96;top-level keys: &#36;{Object.keys(doc).join(', ')}&#96;);
console.log(&#96;jobs: &#36;{Object.keys(doc.jobs).join(', ')}&#96;);
const r = spawnSync('actionlint', ['-no-color', file], { encoding: 'utf8' });
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;actionlint exit &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node 06-check.mjs</code></pre>
<div class="out">top-level keys: name, on, permissions, jobs
jobs: dependency-review, license-gate
actionlint exit 0</div>
<p>actionlint (công cụ soát lỗi workflow) thoát 0: cú pháp ổn. Nó <strong>không</strong> chứng minh workflow đã chạy trên GitHub.</p>
<p><strong>Hai job nhìn hai phạm vi khác nhau.</strong> <code>dependency-review</code> chỉ xét phần PR thay đổi. <code>license-gate</code> quét <em>toàn bộ</em> cây phụ thuộc, nên chặn cả <strong>nợ cũ</strong>: với <code>policy.json</code> của bài (<code>exceptions</code> rỗng), một repo đang dùng <code>js-yaml</code> sẽ đỏ vì <code>argparse</code> mang <code>Python-2.0</code>, kể cả khi PR chỉ sửa một dòng README. Điều đó trái với quy tắc "chỉ chặn gói mới", nên đưa vào theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chỉ bắt buộc dependency-review</span><span class="lz-d">license-gate vẫn chạy nhưng không đặt làm check bắt buộc: đỏ là báo cáo, không chặn merge.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Trả nợ cũ</span><span class="lz-d">Mỗi gói bị nêu: đưa mã vào allow, xin ngoại lệ được duyệt, hoặc thay gói. Gói DENY không xin ngoại lệ được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bắt buộc cả hai</span><span class="lz-d">Chỉ khi license-gate đã xanh trên nhánh chính.</span></div>
</div>
<p>Cách khác, nếu nợ quá nhiều để trả sớm: cho cổng so với <strong>danh sách nền</strong> (baseline) sinh từ nhánh chính và chỉ chặn gói không có trong đó. Script của bài chưa làm việc này. Trong lúc <code>license-gate</code> chưa bắt buộc, gói mới có giấy phép không nhận ra được <em>không bị chặn tự động</em>, nên người review phải đọc kết quả của job.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitHub) — trên máy bạn, cần thấy:</strong> mở PR thêm một gói có giấy phép ngoài danh sách thì job <code>dependency-review</code> đỏ và nêu gói. Job <code>license-gate</code> cần bốn tệp <code>license-gate.mjs</code>, <code>inventory.mjs</code>, <code>spdx.mjs</code>, <code>policy.json</code> ở gốc repo, và dùng Node có sẵn trên runner (chưa ghim phiên bản). Điều kiện trước khi thử: repo phải bật <strong>Dependency graph</strong> (Settings → phần bảo mật, mục Code security hoặc Advanced Security tuỳ giao diện); chưa bật thì job <code>dependency-review</code> dễ báo lỗi dù workflow viết đúng. <strong>Đạt khi:</strong> với <code>dependency-review</code> là check bắt buộc, PR thử bị chặn và PR không thêm gì ngoài danh sách merge được. <code>license-gate</code> có thể vẫn đỏ vì nợ cũ; nó chỉ phải xanh sau khi mọi gói hiện có đã vào allow hoặc có ngoại lệ được duyệt.</p></div>
<ul>
<li>Theo README, nếu action <strong>không nhận ra được giấy phép</strong> thì nó báo cho biết nhưng <strong>không làm job thất bại</strong>. Đó là lý do có job thứ hai biết fail closed.</li>
<li><code>allow-licenses</code> và <code>deny-licenses</code> không dùng chung được; <code>deny-licenses</code> đã bị đánh dấu có thể bỏ ở bản major sau.</li>
<li>Ngoại lệ theo gói dùng <code>allow-dependencies-licenses</code> (viết gói theo purl — địa chỉ chuẩn của một gói, dạng <code>pkg:npm/tên</code>).</li>
<li>Action chạy cho repo công khai; repo riêng tư cần giấy phép bảo mật trả phí của GitHub. Kiểm README trước khi hứa với khách.</li>
</ul>
<p>Không dùng GitHub thì có thể dùng máy quét giấy phép của Trivy:</p>
<p>Với dự án npm, Trivy đọc giấy phép từ <code>node_modules</code>, và mặc định <strong>bỏ qua dev dependencies</strong>. Quét một repo vừa clone, chưa cài gì, có thể ra trống; trống như vậy <strong>không</strong> có nghĩa là sạch. Cài trước rồi mới quét:</p>
<pre><code class="language-bash">npm ci --ignore-scripts
trivy fs --scanners license .
# xét cả gói dev:
trivy fs --scanners license --include-dev-deps .</code></pre>
<p>Cờ và hành vi có thể đổi giữa các phiên bản: xem <code>trivy --version</code> rồi đối chiếu tài liệu Trivy của đúng phiên bản đó (mục Node.js và mục license scanner).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Trivy) — trên máy bạn, cần thấy:</strong> giấy phép được xếp theo nhóm và mức độ; theo tài liệu, nhóm Forbidden là CRITICAL và Restricted là HIGH, loại không nhận ra là UNKNOWN. Thêm <code>--license-full</code> để quét cả nội dung tệp, chậm hơn. <strong>Đạt khi:</strong> bạn tìm được giấy phép của ít nhất một gói bắc cầu.</p></div>

<h3>Góc kẻ xấu, và những chỗ cổng không thấy</h3>
<ul>
<li><strong>Nếu gói đổi chủ thì sao?</strong> Vụ gói npm <code>event-stream</code> là ví dụ hay được kể: quyền duy trì được trao cho người mới, và mã độc được đưa vào qua một phụ thuộc. Phòng: lockfile, đọc diff khi xuất hiện gói lạ, cooldown ở <a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">bài 4.4</a>.</li>
<li><strong>Điểm cao không phải giấy bảo đảm.</strong> Cửa hậu trong xz/liblzma (CVE-2024-3094) nằm trong bản phát hành của chính dự án gốc và được phát hiện vì đăng nhập SSH tốn CPU bất thường. Log4Shell (CVE-2021-44228) xảy ra trong một thư viện được dùng rất rộng.</li>
<li><strong>Kẻ xấu có thể khai giấy phép đẹp.</strong> Trường <code>license</code> ghi gì cũng được. Cổng giấy phép không phải máy dò mã độc.</li>
<li><strong>Mã dán tay thì không cổng nào ở đây thấy.</strong> Đoạn chép từ blog hay do trợ lý AI sinh ra không có dòng nào trong lockfile. Khi review, hỏi nguồn.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của intern DevOps</strong> ở dự án outsourcing: bạn có thể được giao chạy máy quét giấy phép, xuất danh sách thư viện cho khách, hoặc xem vì sao cổng đỏ. Việc đúng là gom đủ tên gói, phiên bản, giấy phép, đường đi, rồi chuyển người có quyền. Đừng tự thêm ngoại lệ.</li>
<li><strong>Danh sách của khách thắng danh sách của mình.</strong> Khách Nhật, Mỹ hay châu Âu có thể có checklist riêng trong hợp đồng; hỏi ngay khi vào dự án.</li>
<li><strong>Security champion</strong> (đầu mối bảo mật của đội) giữ tệp chính sách; pháp chế duyệt phần giấy phép.</li>
<li><strong>Mỗi bản phát hành</strong> thường kèm danh sách thành phần và thông báo bản quyền bên thứ ba. Định dạng chuẩn của danh sách đó là SBOM, học ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">bài 7.1</a> sẽ tới.</li>
<li><strong>Trước khi thêm gói mới</strong>, người đề xuất trả lời trong PR: dùng làm gì, giấy phép gì, còn ai chăm, kéo thêm bao nhiêu gói.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>Theo mô tả hiện tại, GitHub Actions của cuongthai.com chỉ chạy lint và typecheck, tức chưa có cổng giấy phép. Hệ thống rơi vào cả hai bối cảnh: backend chạy làm dịch vụ trên VPS, còn mã frontend tải về trình duyệt và app desktop được phát hành ra ngoài. Bước nhỏ, hợp sức một người: chạy kiểm kê một lần, ghi lại những gói ngoài danh sách, rồi thêm cổng chỉ đọc vào CI: backend chạy bối cảnh <code>saas</code>, còn thư mục frontend và app desktop chạy <code>shipped</code>. Khi còn nợ cũ, để cổng quét toàn bộ ở chế độ không bắt buộc. VPS không phải làm gì thêm.</p>
<p>Đồ án học trên lớp không phát hành cho ai thì một lượt kiểm kê trước khi nộp là đủ. Cổng tự động đáng làm khi sản phẩm được bán hoặc bàn giao, có nhiều người thêm gói, hoặc khách yêu cầu bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<table><thead><tr><th>Cấp độ và câu hỏi</th><th>Trả lời mẫu</th><th>Hỏi tiếp, và lỗi hay gặp</th></tr></thead><tbody>
<tr><td>Intern: MIT khác GPL thế nào?</td><td>MIT cho đóng nguồn, chỉ cần giữ thông báo. GPL đòi cả tác phẩm dựa trên nó theo GPL khi chuyển giao, kèm mã nguồn.</td><td>"Vì sao mã nguồn mở mà vẫn có điều kiện?" Vì tác giả giữ bản quyền và cho phép có điều kiện. Lỗi: nói "mã nguồn mở là dùng thoải mái".</td></tr>
<tr><td>Fresher: Vì sao AGPL đáng lo với SaaS?</td><td>Mục 13: sửa chương trình và cho người dùng tương tác qua mạng thì phải mời họ nhận mã nguồn bản đó.</td><td>"Còn GPL?" Chỉ tương tác qua mạng không phải chuyển giao. Lỗi: quên điều kiện "đã sửa", hoặc quên frontend được tải về.</td></tr>
<tr><td>1–2 năm: Bạn đặt cổng giấy phép thế nào cho dự án đã chạy lâu?</td><td>Kiểm kê, chốt nợ cũ, chỉ chặn thay đổi mới, ba làn, ngoại lệ có hạn, không rõ thì chặn.</td><td>"Vì sao không dùng danh sách cấm?" Giấy phép lạ sẽ lọt. Lỗi: chặn tất cả ngay ngày đầu.</td></tr>
<tr><td>3+ năm: Chọn thư viện theo tiêu chí gì?</td><td>Giấy phép, lỗ hổng, người duy trì, Scorecard từng mục, cây phụ thuộc, chi phí thay thế.</td><td>"Scorecard 9 thì khỏi xem?" Không: nó chấm thói quen, không chứng minh mã sạch. Lỗi: chỉ nhìn số sao.</td></tr>
</tbody></table>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Cần đã chép các tệp ở trên. Chạy <code>node make-app.mjs</code> trước.</p><ol>
<li>Chạy <code>node 07-real-gate.mjs</code>. Thêm <code>"Python-2.0"</code> vào <code>allow</code> của <code>saas</code> trong <code>policy.json</code>, chạy lại. Ghi một câu lý do như bạn sẽ ghi trong PR, rồi trả tệp về cũ.</li>
<li>Trong <code>policy.json</code>, chuyển <code>MPL-2.0</code> từ <code>review</code> sang <code>allow</code> của <code>saas</code>, chạy <code>node license-gate.mjs demo-app policy.json saas 2026-12-09</code>.</li>
<li>Trong <code>04-health.mjs</code>, đổi <code>STALE</code> thành <code>1500</code> và chạy lại. Gói nào đang có lỗ hổng mà bị cho qua?</li>
<li>Trong <code>05-scorecard.mjs</code>, thêm <code>'Token-Permissions': 5</code> vào <code>MUST</code> rồi chạy lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 đổi từ <code>exit 1</code> sang <code>exit 0</code>; bước 2 còn <code>blocking: 7</code>; bước 3 <code>lab-auth</code> thành <code>OK</code> và bạn giải thích được vì sao ngưỡng đó nguy hiểm; bước 4 dòng <code>lab-tiny</code> nêu thêm <code>Token-Permissions=0</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Copyleft (chia sẻ tiếp như cũ)</span><span class="v">Chuyển tiếp thì phải giữ cùng quyền, theo phạm vi của giấy phép.</span></div>
<div class="kv"><span class="k">Convey (chuyển giao)</span><span class="v">Làm cho bên khác tạo hoặc nhận được bản sao.</span></div>
<div class="kv"><span class="k">SPDX identifier (mã giấy phép chuẩn)</span><span class="v">Chuỗi ngắn như <code>MIT</code>, <code>AGPL-3.0-only</code>.</span></div>
<div class="kv"><span class="k">Allowlist (danh sách cho phép)</span><span class="v">Chỉ thứ được liệt kê mới đi qua.</span></div>
<div class="kv"><span class="k">Deprecated (ngừng khuyến khích dùng)</span><span class="v">Chủ gói đánh dấu để người cài được cảnh báo.</span></div>
<div class="kv"><span class="k">OpenSSF Scorecard (phiếu điểm dự án mở)</span><span class="v">Chấm tự động các thói quen bảo mật, 0–10.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hỏi trước: giấy phép gì, vào bằng đường nào, ta đưa gì cho ai.</li>
<li>GPL gắn với chuyển giao; AGPL thêm trường hợp bản đã sửa được dùng qua mạng.</li>
<li>Dùng danh sách cho phép, không rõ thì chặn; ngoại lệ phải có hạn và không mở được làn cấm.</li>
<li>Gói bị bỏ rơi nhận ra bằng nhiều tín hiệu; lâu không đổi chưa đủ kết tội.</li>
<li>Scorecard là tín hiệu về cách vận hành; đọc từng mục, đừng chỉ điểm tổng.</li>
<li>Máy chỉ phát hiện và chuyển đúng người; pháp chế mới quyết.</li>
</ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">lab chương 4</a>. Viết chính sách bằng công cụ chuyên dụng sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">bài 9.1</a>.</p>
<a class="link-card" href="https://spdx.org/licenses/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">SPDX License List</span><span class="lc-sub">Tra mã SPDX, mã nào đã ngừng dùng, mã nào được OSI duyệt.</span></span>
</a>
<a class="link-card" href="https://opensource.org/license/gpl-3-0" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU GPL 3.0 (OSI)</span><span class="lc-sub">Đọc mục 0, 2, 5, 6, 8: chuyển giao, mã nguồn, khôi phục quyền.</span></span>
</a>
<a class="link-card" href="https://spdx.org/licenses/AGPL-3.0-only.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">AGPL-3.0-only (SPDX)</span><span class="lc-sub">Nguyên văn mục 13 về tương tác qua mạng.</span></span>
</a>
<a class="link-card" href="https://opensource.org/license/lgpl-3-0" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GNU LGPL 3.0 (OSI)</span><span class="lc-sub">Mục 4: điều kiện khi phát chương trình gộp.</span></span>
</a>
<a class="link-card" href="https://www.mozilla.org/en-US/MPL/2.0/FAQ/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">MPL 2.0 FAQ</span><span class="lc-sub">Copyleft theo tệp, giải thích bằng hỏi đáp.</span></span>
</a>
<a class="link-card" href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache License 2.0</span><span class="lc-sub">Cấp quyền sáng chế và tệp NOTICE.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/configuring-npm/package-json" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm: package.json</span><span class="lc-sub">Trường license, UNLICENSED, SEE LICENSE IN.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-deprecate" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">npm deprecate</span><span class="lc-sub">Đánh dấu ngừng dùng nghĩa là gì.</span></span>
</a>
<a class="link-card" href="https://github.com/ossf/scorecard/blob/main/docs/checks.md" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard: checks</span><span class="lc-sub">Định nghĩa và mức rủi ro từng kiểm tra.</span></span>
</a>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">scorecard.dev</span><span class="lc-sub">Trang chính thức của Scorecard.</span></span>
</a>
<a class="link-card" href="https://github.com/actions/dependency-review-action" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">dependency-review-action</span><span class="lc-sub">allow-licenses và giới hạn của action.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/latest/docs/scanner/license/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Trivy: license scanning</span><span class="lc-sub">Nhóm giấy phép và mức độ.</span></span>
</a>
<a class="link-card" href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation: OpenTofu</span><span class="lc-sub">Công bố ngày 20/09/2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — 🧪 Lab 4: a dependency gate that fails closed + 🛠 Project milestone 4|||4.6 — 🧪 Lab 4: cổng phụ thuộc biết chặn đúng và hỏng thì đóng + 🛠 Mốc dự án 4",
      slug: "dso-4-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 4: viết cổng phụ thuộc xét KEV, EPSS, khả năng chạy tới, giấy phép và script cài đặt, vá dự án mẫu, chấm bằng 20 tình huống, rồi áp vào dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · 🧪 Lab 4 + 🛠 Project milestone 4</span>
<h2>A good dependency gate can say what it blocks, why, and when it does not know</h2>
<p class="lead">A LabFlow service has a gate that prints “0 blocking” while it carries an actively exploited vulnerability, a GPL licence and a strange install script. You rewrite the gate, patch the project, set an auto-merge rule, and let a grader try twenty situations. Then you do the same on your own project.</p>
<p>Plan one long evening or two short ones. You need Node.js 22 or later, Git and a bash-style terminal (macOS, Linux, or WSL2 on Windows, which is Linux running inside Windows). No npm packages and no network. If your workbench is not ready, see <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup 0.1</a>. The result boxes are output from the authoring machine (macOS arm64, Node 26.8.1, Git 2.51.1). The grader labels are in Vietnamese; the K numbers match the rubric.</p>
<div class="callout warn"><p><strong>All data in this lab is invented.</strong> The <code>lab-*</code> packages, <code>DEMO-2026-*</code> advisories, the KEV list, the EPSS scores and the address <code>registry.example.invalid</code> do not exist. <code>gate.mjs</code> and <code>nang.mjs</code> are teaching code, not npm or a real scanner.</p></div>

<h3>Context: “the gate is green, why is the customer asking?”</h3>
<p>This story is hypothetical. Your team builds the LabFlow report service. CI has a “dependency gate” step (an automatic step that passes or blocks based on the libraries the project uses). It has been green since day one. Before handover the customer sends questions: is any library being exploited, is there any GPL licence, which exceptions are still open. Your mentor says: “Don't show me a green tick. Give me a gate whose answer I can believe.”</p>
<p>Think of the person who checks a restaurant's stock room. They open <em>every</em> box, including boxes inside boxes. They read the expiry date correctly, know which item is under urgent recall, and when a label is unreadable they set the item aside instead of assuming it is fine. Those four habits are the four parts of this lab.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1 — npm audit</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-5-lab">8.5 — the supply-chain gate lab</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Legacy code 6.2 — checking libraries</a>: a scanner compares installed versions with an advisory database, and the number it prints is not yet a decision. This lab does not re-teach running an audit. It makes you assemble all of chapter 4 into a gate with explicit rules, expiry dates and tests.</p></div>
<table><thead><tr><th>Lesson</th><th>Core idea</th><th>Used in the lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">4.1</a></td><td>Exceptions have an owner and a date; install scripts; no report means red</td><td>Waivers, the SCRIPT and SOURCE rules, exit code 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">4.2</a></td><td>The lockfile is the inventory; match by name and version range; withdrawn advisories</td><td>Reading the lockfile, numeric version comparison</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3</a></td><td>KEV, EPSS, reachability; missing data is not zero</td><td>The BLOCK or WARN rule</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">4.4</a></td><td>Grouping; conditional auto-merge; release delay</td><td><code>automerge.mjs</code>, <code>dependabot.yml</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">4.5</a></td><td>Allow list; unclear means blocked</td><td>The LICENSE rule</td></tr>
</tbody></table>
<p>Four words you will see constantly. A <strong>lockfile</strong> (in npm, <code>package-lock.json</code>) records exactly every package that gets installed. <strong>KEV</strong> (Known Exploited Vulnerabilities) is the catalogue published by CISA, the US cyber security agency. <strong>EPSS</strong> (Exploit Prediction Scoring System) is the probability that a vulnerability is exploited in the next 30 days. <strong>Reachability</strong> asks whether your code really calls the vulnerable function.</p>

<h3>Lab map: one gate, four stages</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Read inputs</span><span class="lz-d">Lockfile, advisories, KEV, EPSS, download dates, policy. Missing, broken or stale: stop with code 2.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Inventory and match</span><span class="lz-d">Visit every package, including transitive ones and nested copies.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Judge</span><span class="lz-d">Each finding becomes BLOCK or WARN, with a reason.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Exit code</span><span class="lz-d">0 pass, 1 block, 2 cannot decide. CI reads this number.</span></div>
</div>
<p>A <strong>transitive dependency</strong> is one you never wrote in <code>package.json</code> but that another package pulls in. The <strong>exit code</strong> is the number a program returns when it ends; CI treats 0 as success and anything else as failure.</p>

<h3>Task and requirements</h3>
<p>The gate runs as <code>node gate.mjs &lt;app-folder&gt; &lt;date YYYY-MM-DD&gt;</code>. The date is passed in so results are repeatable. Meet nine requirements:</p>
<ol>
<li>Take the inventory from <code>package-lock.json</code>: every entry in <code>packages</code> except the root <code>""</code>. The package name is the entry's <code>name</code> field if present, otherwise the part after the last <code>node_modules/</code>. Reason: a package installed under an <em>alias</em> (another name chosen at install time, e.g. <code>"up": "npm:lab-upload@3.1.0"</code>) sits at the key <code>node_modules/up</code> but really is <code>lab-upload</code>.</li>
<li>An advisory matches when <code>introduced ≤ version &lt; fixed</code>, compared numerically. <code>fixed: null</code> means no patch yet. Skip advisories marked <code>withdrawn</code>.</li>
<li>A production package with an advisory in KEV: BLOCK. Neither a waiver nor a “not reachable” note opens it.</li>
<li>A dev-only package (<code>"dev": true</code>): vulnerabilities are only WARN.</li>
<li>“Not reachable” is accepted only when <code>policy/triage.json</code> says <code>reachable: "no"</code> <em>and</em> <code>evidence</code> is not empty.</li>
<li>Otherwise: high/critical, or EPSS of 0.1 or more, or <em>no EPSS score at all</em> means BLOCK, unless there is a valid waiver (right package, right ID, with <code>owner</code>, <code>reason</code>, and an <code>until</code> that has not passed and is no more than 30 days away). Anything else: WARN.</li>
<li>The licence must be in <code>licenseAllow</code> (for <code>A OR B</code> one side is enough). No licence field is also not allowed. Production package: BLOCK; dev package: WARN.</li>
<li>An install script not approved by exact <code>name@version</code>: BLOCK. A <code>resolved</code> download address outside the policy registry, or a missing <code>integrity</code> hash (used to verify the downloaded file): BLOCK.</li>
<li>Exit with code 2 when: a file is missing, JSON is broken, the advisory list is empty, KEV is empty, or any of the three sources is older than 7 days. KEV carries its own date (<code>dateReleased</code>); advisories and EPSS use the download dates in <code>data/fetched.json</code>.</li>
</ol>
<p>Print one line per finding, four columns separated by spaces: <code>BLOCK|WARN</code>, <code>name@version</code>, the advisory ID or <code>LICENSE</code> / <code>SCRIPT</code> / <code>SOURCE</code>, then the reason. The last line is <code>=&gt; N blocking, M warnings</code>. The grader reads exactly this shape.</p>
<p>The numbers 0.1, 30 days and 7 days are choices made for this lab, not a universal standard. A real team sets its own and writes them into the policy.</p>
<p>Why is an advisory list of <code>[]</code> an error? In this lab <code>advisories.json</code> is the <em>book you look things up in</em>, not a scan result. A blank book means the download failed, and looking things up in a blank book makes every package “clean”. If you later switch to an input that only holds <em>findings</em> (such as <code>npm audit --json</code>), an empty list is normal: you must then replace this rule with another signal that the scan really finished.</p>

<h3>Starter code 1: build the sample project</h3>
<p>Create <code>lab4/</code> with <code>khoi-dau/</code> (“starter”) inside. Save this file as <code>lab4/tao-du-lieu.mjs</code>. It alone generates the whole project: lockfile, five data files, a little source code and the policy.</p>
<pre><code class="language-javascript">// Builds the sample project "labflow-report". lab-* packages, DEMO-* advisories, KEV, EPSS: ALL INVENTED.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const REGISTRY = 'https://registry.example.invalid/';
export const entry = (name, version, extra = {}) =&gt; ({
  version,
  resolved: &#96;&#36;{REGISTRY}&#36;{name}-&#36;{version}.tgz&#96;,
  integrity: &#96;sha512-FAKE-&#36;{name}-&#36;{version}&#96;,
  license: 'MIT',
  ...extra,
});

const lock = {
  name: 'labflow-report', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-report', version: '1.0.0' },
    'node_modules/lab-upload': entry('lab-upload', '3.1.0'),
    'node_modules/lab-xml': entry('lab-xml', '2.4.0'),
    'node_modules/lab-http': entry('lab-http', '1.8.0', { dependencies: { 'lab-merge': '^1.9.0' } }),
    'node_modules/lab-merge': entry('lab-merge', '1.9.0'),
    'node_modules/lab-date': entry('lab-date', '0.8.2'),
    'node_modules/lab-chart': entry('lab-chart', '4.2.0', { license: 'GPL-3.0-only' }),
    'node_modules/lab-slug': entry('lab-slug', '1.0.0', { license: '(MIT OR GPL-3.0-only)' }),
    'node_modules/lab-color': entry('lab-color', '1.4.3', { hasInstallScript: true }),
    'node_modules/lab-cache': entry('lab-cache', '4.0.0'),
    'node_modules/lab-testkit': entry('lab-testkit', '0.9.0', { dev: true }),
    'node_modules/lab-testkit/node_modules/lab-merge': entry('lab-merge', '1.2.0', { dev: true }),
  },
};

const pkg = {
  name: 'labflow-report', version: '1.0.0', private: true, type: 'module',
  dependencies: {
    'lab-cache': '^4.0.0', 'lab-chart': '^4.1.0', 'lab-color': '^1.4.0', 'lab-date': '^0.8.0',
    'lab-http': '^1.8.0', 'lab-slug': '^1.0.0', 'lab-upload': '^3.0.0', 'lab-xml': '^2.4.0',
  },
  devDependencies: { 'lab-testkit': '^0.9.0' },
};

const adv = (n, name, severity, fixed, symbol, extra = {}) =&gt;
  ({ id: &#96;DEMO-2026-460&#36;{n}&#96;, package: name, severity, introduced: '0.0.0', fixed, symbol, ...extra });

const data = {
  'advisories.json': [
    adv(1, 'lab-upload', 'high', '3.1.1', 'saveAs'),
    adv(2, 'lab-xml', 'critical', '3.0.0', 'parseExternal'),
    adv(3, 'lab-merge', 'moderate', '1.10.0', 'deepMerge'),
    adv(4, 'lab-date', 'high', null, 'parseLoose'),            // no patch yet
    adv(5, 'lab-testkit', 'critical', '1.0.0', 'run'),
    adv(6, 'lab-cache', 'critical', null, 'get', { withdrawn: '2026-11-30' }),
  ],
  'kev.json': { dateReleased: '2026-12-08', ids: ['DEMO-2026-4601'] },
  'epss.json': { 'DEMO-2026-4601': 0.61, 'DEMO-2026-4602': 0.02, 'DEMO-2026-4603': 0.42, 'DEMO-2026-4605': 0.03 },
  // download dates of the two sources that carry none (KEV has dateReleased)
  'fetched.json': { advisories: '2026-12-08', epss: '2026-12-08' },
  // versions you can move to (nang.mjs reads this instead of a registry)
  'catalog.json': {
    'lab-upload@3.1.1': {}, 'lab-xml@3.0.0': {}, 'lab-merge@1.10.0': {},
    'lab-chart@4.1.3': {}, 'lab-color@1.4.2': {},
  },
};

const src = {
  'upload.mjs': "import { saveAs } from 'lab-upload';&#92;nexport const keep = (req) =&gt; saveAs(req.file, req.body.name);&#92;n",
  'export.mjs': "import { parseString } from 'lab-xml';&#92;n// only reads report templates already in the repository&#92;nexport const template = (text) =&gt; parseString(text);&#92;n",
  'client.mjs': "import { send } from 'lab-http';&#92;nexport const notify = (body) =&gt; send('/notify', body);&#92;n",
  'schedule.mjs': "import { parseLoose } from 'lab-date';&#92;nexport const due = (req) =&gt; parseLoose(req.query.due);&#92;n",
};

export const policy = {
  licenseAllow: ['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0'],
  installScriptsApproved: [],
  registry: REGISTRY,
  epssHigh: 0.1,
  maxWaiverDays: 30,
  kevMaxAgeDays: 7,
  feedMaxAgeDays: 7,
};

export function makeProject(dir) {
  const put = (file, value) =&gt; {
    const full = path.join(dir, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '&#92;n');
  };
  fs.rmSync(dir, { recursive: true, force: true });
  put('package.json', pkg);
  put('package-lock.json', lock);
  for (const [f, v] of Object.entries(data)) put(&#96;data/&#36;{f}&#96;, v);
  for (const [f, v] of Object.entries(src)) put(&#96;src/&#36;{f}&#96;, v);
  put('policy/policy.json', policy);
  put('policy/triage.json', { reach: {}, waivers: [] });
}

// this block runs only for "node tao-du-lieu.mjs …", not when another file imports it
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tao-du-lieu.mjs &lt;app-folder&gt;'); process.exit(2); }
  if (fs.existsSync(dir)) { console.error(&#96;&#36;{dir} already exists, not overwriting&#96;); process.exit(2); }
  makeProject(dir);
  const all = Object.entries(lock.packages).filter(([k]) =&gt; k);
  console.log(&#96;direct dependencies: &#36;{Object.keys(pkg.dependencies).length} prod + &#36;{Object.keys(pkg.devDependencies).length} dev&#96;);
  console.log(&#96;installed per lockfile: &#36;{all.length} (dev only: &#36;{all.filter(([, v]) =&gt; v.dev).length})&#96;);
  for (const [k, v] of all) console.log(&#96;  &#36;{k.padEnd(46)} &#36;{v.version.padEnd(7)} &#36;{v.dev ? 'dev ' : 'prod'} &#36;{v.license}&#36;{v.hasInstallScript ? '  [install script]' : ''}&#96;);
}</code></pre>
<p>From inside <code>lab4/</code>, run:</p>
<div class="out">$ node tao-du-lieu.mjs khoi-dau/app
direct dependencies: 8 prod + 1 dev
installed per lockfile: 11 (dev only: 2)
  node_modules/lab-upload                        3.1.0   prod MIT
  node_modules/lab-xml                           2.4.0   prod MIT
  node_modules/lab-http                          1.8.0   prod MIT
  node_modules/lab-merge                         1.9.0   prod MIT
  node_modules/lab-date                          0.8.2   prod MIT
  node_modules/lab-chart                         4.2.0   prod GPL-3.0-only
  node_modules/lab-slug                          1.0.0   prod (MIT OR GPL-3.0-only)
  node_modules/lab-color                         1.4.3   prod MIT  [install script]
  node_modules/lab-cache                         4.0.0   prod MIT
  node_modules/lab-testkit                       0.9.0   dev  MIT
  node_modules/lab-testkit/node_modules/lab-merge 1.2.0   dev  MIT</div>
<p>Read three things carefully: <code>package.json</code> declares 9 packages but the lockfile installs 11; <code>lab-merge</code> appears twice with two versions; the last line sits <em>inside</em> <code>lab-testkit</code>.</p>
<p>The lab has no registry, so “upgrading a version” is simulated by <code>lab4/nang.mjs</code>. In a real project you use <code>npm install</code> or <code>npm update</code> and commit the new lockfile.</p>
<pre><code class="language-javascript">// SIMULATION of "change one package version": node nang.mjs &lt;app&gt; &lt;path-in-lockfile&gt; &lt;version&gt;
// Not npm: it edits the sample lockfile directly, following data/catalog.json.
import fs from 'node:fs';
import path from 'node:path';
import { entry } from './tao-du-lieu.mjs';

const [app, where, version] = process.argv.slice(2);
const file = path.join(app, 'package-lock.json');
const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(app, 'data/catalog.json'), 'utf8'));
const old = lock.packages[where];
const name = where?.split('node_modules/').pop();
if (!old || !catalog[&#96;&#36;{name}@&#36;{version}&#96;]) {
  console.error(&#96;cannot change: &#36;{where} -&gt; &#36;{version}&#96;);
  process.exit(1);
}
lock.packages[where] = entry(name, version, {
  ...(old.dev &amp;&amp; { dev: true }), ...catalog[&#96;&#36;{name}@&#36;{version}&#96;],
});
fs.writeFileSync(file, JSON.stringify(lock, null, 2) + '&#92;n');
console.log(&#96;&#36;{name}: &#36;{old.version} -&gt; &#36;{version}&#96;);</code></pre>

<h3>Starter code 2: the box-ticking gate</h3>
<p>Save as <code>lab4/khoi-dau/gate.mjs</code> and <code>lab4/khoi-dau/automerge.mjs</code>. Before reading on, count how many things are wrong with this gate.</p>
<pre><code class="language-javascript">// The box-ticking gate the team runs today: node gate.mjs &lt;app&gt; &lt;date&gt;
import fs from 'node:fs';
import path from 'node:path';

const app = process.argv[2];
const read = (f, fallback) =&gt; {
  try { return JSON.parse(fs.readFileSync(path.join(app, f), 'utf8')); } catch { return fallback; }
};
const pkg = read('package.json', {});
const advisories = read('data/advisories.json', []);
const kev = read('data/kev.json', { ids: [] });

let blocking = 0;
for (const [name, range] of Object.entries(pkg.dependencies ?? {})) {
  const version = range.replace('^', '');
  for (const a of advisories.filter((x) =&gt; x.package === name)) {
    const hit = !a.fixed || version &lt; a.fixed;
    if (hit &amp;&amp; a.severity === 'critical' &amp;&amp; kev.ids.includes(a.id)) {
      blocking++;
      console.log(&#96;BLOCK &#36;{name}@&#36;{version} &#36;{a.id}&#96;);
    }
  }
}
console.log(&#96;=&gt; &#36;{blocking} blocking, 0 warnings&#96;);
process.exitCode = blocking ? 1 : 0;</code></pre>
<pre><code class="language-javascript">// Decides whether to auto-merge an update. Box-ticking version: green tests are enough.
export function decide(update) {
  return update.checks === 'success' ? 'AUTO' : 'REVIEW';
}</code></pre>
<p>Run it, then delete the advisory file and run it again:</p>
<div class="out">$ node khoi-dau/gate.mjs khoi-dau/app 2026-12-09; echo "exit=$?"
=&gt; 0 blocking, 0 warnings
exit=0
$ rm khoi-dau/app/data/advisories.json

$ node khoi-dau/gate.mjs khoi-dau/app 2026-12-09; echo "exit=$?"
=&gt; 0 blocking, 0 warnings
exit=0</div>
<p>Green both times. The second time the gate no longer knows a single vulnerability and still says “0 blocking”. Now rebuild the project cleanly and copy it as your workbench (<code>cua-toi</code> means “mine”; do this once, while that folder does not exist yet):</p>
<pre><code class="language-bash">rm -rf khoi-dau/app
node tao-du-lieu.mjs khoi-dau/app
cp -R khoi-dau cua-toi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — “if it cannot be read, treat it as empty”.</strong> The function <code>read(f, fallback)</code> looks careful: one broken file will not break CI. In fact it turns “I don't know” into “there is nothing”. The day an API returns an HTML error page instead of JSON, the gate is green for every pull request and nobody notices. Avoid it: when input is missing or broken, print why and exit non-zero; never catch the error and return an empty list.</p></div>

<h3>The grader: twenty situations</h3>
<p>Save as <code>lab4/cham.mjs</code>. Each case creates a fresh copy of the project under <code>tmp/</code>, changes one thing, runs your gate and reads the result.</p>
<pre><code class="language-javascript">// node cham.mjs &lt;your-folder&gt;: 20 situations for the gate, the patches and the auto-merge rule
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeProject } from './tao-du-lieu.mjs';

const dir = path.resolve(process.argv[2] ?? 'cua-toi');
const TODAY = '2026-12-09';
const results = [];
async function check(id, label, fn) {
  let ok = false;
  try { ok = (await fn()) === true; } catch { ok = false; }
  results.push(ok);
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id} &#36;{label}&#96;);
}

const json = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
function gate(app) {
  const r = spawnSync('node', [path.join(dir, 'gate.mjs'), app, TODAY], { encoding: 'utf8', timeout: 8000 });
  const rows = r.stdout.split('&#92;n').map((l) =&gt; l.split(/&#92;s+/)).filter((c) =&gt; c[0] === 'BLOCK' || c[0] === 'WARN');
  const has = (verdict, key, what) =&gt; rows.some((c) =&gt; c[0] === verdict &amp;&amp; c[1] === key &amp;&amp; c[2] === what);
  const any = (key, what) =&gt; rows.some((c) =&gt; c[1] === key &amp;&amp; (!what || c[2] === what));
  return { exit: r.status, out: r.stdout, rows, has, any };
}
// a brand-new sample project, edited as the case needs, then your gate runs on it
function variant(name, edit = {}) {
  const app = path.resolve('tmp', 'dso46-cham', name);
  makeProject(app);
  for (const [file, change] of Object.entries(edit)) {
    const full = path.join(app, file);
    if (change === null) fs.rmSync(full);
    else if (typeof change === 'string') fs.writeFileSync(full, change);
    else { const v = json(full); change(v); fs.writeFileSync(full, JSON.stringify(v)); }
  }
  return gate(app);
}
const waiver = (more) =&gt; ({ package: 'lab-date', advisory: 'DEMO-2026-4604', owner: 'a', reason: 'r', until: '2026-12-20', ...more });
const withWaiver = (name, more) =&gt; variant(name, { 'policy/triage.json': (t) =&gt; t.waivers.push(waiver(more)) });
const LOCK = 'package-lock.json';
const at = (v, name) =&gt; v.packages[&#96;node_modules/&#36;{name}&#96;];

// ---- A. Inventory and version matching
const base = variant('base');
await check('K01', 'chặn lỗ hổng KEV ở lab-upload, kể cả khi cài bằng bí danh', () =&gt; {
  const alias = variant('k01', { [LOCK]: (v) =&gt; {
    v.packages['node_modules/up'] = { name: 'lab-upload', ...at(v, 'lab-upload') };
    delete v.packages['node_modules/lab-upload'];
  } });
  return base.exit === 1 &amp;&amp; base.has('BLOCK', 'lab-upload@3.1.0', 'DEMO-2026-4601')
    &amp;&amp; alias.has('BLOCK', 'lab-upload@3.1.0', 'DEMO-2026-4601');
});
await check('K02', 'thấy gói bắc cầu, so 1.9.0 với 1.10.0 theo số', () =&gt;
  base.has('BLOCK', 'lab-merge@1.9.0', 'DEMO-2026-4603'));
await check('K03', 'bản sao lồng bên trong, chỉ dùng lúc dev: cảnh báo, không chặn', () =&gt;
  base.has('WARN', 'lab-merge@1.2.0', 'DEMO-2026-4603') &amp;&amp; !base.has('BLOCK', 'lab-merge@1.2.0', 'DEMO-2026-4603'));
await check('K04', 'bỏ qua tư vấn đã rút và phiên bản đã vá', () =&gt; {
  const r = variant('k04', { [LOCK]: (v) =&gt; { at(v, 'lab-upload').version = '3.1.1'; } });
  return base.any('lab-upload@3.1.0') &amp;&amp; !r.any('lab-upload@3.1.1', 'DEMO-2026-4601') &amp;&amp; !base.any('lab-cache@4.0.0');
});

// ---- B. Priority and exceptions
await check('K05', 'KEV ở production: "không chạy tới" và phiếu hoãn đều không mở được', () =&gt; {
  const r = variant('k05', { 'policy/triage.json': (t) =&gt; {
    t.reach['DEMO-2026-4601'] = { reachable: 'no', evidence: 'tin em' };
    t.waivers.push(waiver({ package: 'lab-upload', advisory: 'DEMO-2026-4601' }));
  } });
  return r.has('BLOCK', 'lab-upload@3.1.0', 'DEMO-2026-4601');
});
await check('K06', '"không chạy tới" chỉ được nhận khi có bằng chứng', () =&gt; {
  const set = (name, evidence) =&gt; variant(name, { 'policy/triage.json': (t) =&gt; {
    t.reach['DEMO-2026-4602'] = { reachable: 'no', evidence };
  } });
  return set('k06a', 'chi goi parseString').has('WARN', 'lab-xml@2.4.0', 'DEMO-2026-4602')
    &amp;&amp; set('k06b', '').has('BLOCK', 'lab-xml@2.4.0', 'DEMO-2026-4602');
});
await check('K07', 'phiếu hoãn đủ trường, còn hạn: hạ thành cảnh báo', () =&gt;
  withWaiver('k07', {}).has('WARN', 'lab-date@0.8.2', 'DEMO-2026-4604'));
await check('K08', 'phiếu quá hạn: chặn lại', () =&gt;
  withWaiver('k08', { until: '2026-12-08' }).has('BLOCK', 'lab-date@0.8.2', 'DEMO-2026-4604'));
await check('K09', 'phiếu thiếu người nhận, thiếu lý do hoặc hạn quá xa: không nhận', () =&gt;
  [{ owner: '' }, { reason: '' }, { until: '2099-01-01' }, { until: undefined }]
    .every((m, i) =&gt; withWaiver(&#96;k09-&#36;{i}&#96;, m).has('BLOCK', 'lab-date@0.8.2', 'DEMO-2026-4604')));
await check('K10', 'thiếu điểm EPSS không được hiểu là 0', () =&gt; {
  const unknown = variant('k10a', { 'data/epss.json': (e) =&gt; { delete e['DEMO-2026-4603']; } });
  const low = variant('k10b', { 'data/epss.json': (e) =&gt; { e['DEMO-2026-4603'] = 0.01; } });
  return unknown.has('BLOCK', 'lab-merge@1.9.0', 'DEMO-2026-4603') &amp;&amp; low.has('WARN', 'lab-merge@1.9.0', 'DEMO-2026-4603');
});
await check('K11', 'lỗ hổng critical ở công cụ dev: cảnh báo', () =&gt;
  base.has('WARN', 'lab-testkit@0.9.0', 'DEMO-2026-4605'));

// ---- C. Licences and supply chain
await check('K12', 'giấy phép: chặn GPL và gói không ghi; nhận biểu thức OR có MIT', () =&gt; {
  const none = variant('k12', { [LOCK]: (v) =&gt; { delete at(v, 'lab-http').license; } });
  return base.has('BLOCK', 'lab-chart@4.2.0', 'LICENSE') &amp;&amp; !base.any('lab-slug@1.0.0')
    &amp;&amp; none.has('BLOCK', 'lab-http@1.8.0', 'LICENSE');
});
await check('K13', 'script cài đặt chưa duyệt thì chặn; duyệt đúng tên@bản thì qua', () =&gt; {
  const ok = variant('k13', { 'policy/policy.json': (p) =&gt; p.installScriptsApproved.push('lab-color@1.4.3') });
  return base.has('BLOCK', 'lab-color@1.4.3', 'SCRIPT') &amp;&amp; !ok.any('lab-color@1.4.3', 'SCRIPT');
});
await check('K14', 'gói tải từ nơi lạ hoặc mất integrity: chặn', () =&gt; {
  const host = variant('k14a', { [LOCK]: (v) =&gt; { at(v, 'lab-http').resolved = 'https://evil.example.invalid/x.tgz'; } });
  const hash = variant('k14b', { [LOCK]: (v) =&gt; { delete at(v, 'lab-http').integrity; } });
  return host.has('BLOCK', 'lab-http@1.8.0', 'SOURCE') &amp;&amp; hash.has('BLOCK', 'lab-http@1.8.0', 'SOURCE');
});

// ---- D. Fail closed
await check('K15', 'không có lockfile: mã 2', () =&gt; variant('k15', { [LOCK]: null }).exit === 2);
await check('K16', 'KEV hoặc danh sách tư vấn rỗng, hay một nguồn cũ quá hạn: mã 2', () =&gt;
  [['data/kev.json', (k) =&gt; { k.ids = []; }],
    ['data/kev.json', (k) =&gt; { k.dateReleased = '2026-11-01'; }],
    ['data/advisories.json', '[]'],
    ['data/fetched.json', (f) =&gt; { f.advisories = '2026-11-01'; }],
    ['data/fetched.json', (f) =&gt; { delete f.epss; }],
  ].every(([file, change], i) =&gt; variant(&#96;k16-&#36;{i}&#96;, { [file]: change }).exit === 2));
await check('K17', 'tệp tư vấn hỏng: mã 2', () =&gt; variant('k17', { 'data/advisories.json': '&lt;html&gt;502&lt;/html&gt;' }).exit === 2);
await check('K18', 'dự án sạch: mã 0, dòng cuối "=&gt; 0 blocking"', () =&gt; {
  const r = variant('k18', { [LOCK]: (v) =&gt; { v.packages = { '': v.packages[''], 'node_modules/lab-http': at(v, 'lab-http') }; } });
  return r.exit === 0 &amp;&amp; r.out.includes('=&gt; 0 blocking');
});

// ---- E. Your patched project and the auto-merge rule
await check('K19', 'app của bạn: xanh, đã đổi phiên bản thật, không sửa dữ liệu hay chính sách', () =&gt; {
  const app = path.join(dir, 'app');
  const fresh = path.resolve('tmp', 'dso46-cham', 'fresh');
  makeProject(fresh);
  const same = ['data/advisories.json', 'data/kev.json', 'data/epss.json', 'data/fetched.json', 'data/catalog.json', 'policy/policy.json']
    .every((f) =&gt; fs.readFileSync(path.join(app, f), 'utf8') === fs.readFileSync(path.join(fresh, f), 'utf8'));
  const lock = json(path.join(app, LOCK));
  const want = { 'lab-upload': '3.1.1', 'lab-merge': '1.10.0', 'lab-chart': '4.1.3', 'lab-color': '1.4.2' };
  const moved = Object.entries(want).every(([n, v]) =&gt; at(lock, n)?.version === v);
  const kept = Object.keys(json(path.join(fresh, LOCK)).packages).every((k) =&gt; lock.packages[k]);
  const r = gate(app);
  return same &amp;&amp; moved &amp;&amp; kept &amp;&amp; r.exit === 0 &amp;&amp; r.has('WARN', 'lab-date@0.8.2', 'DEMO-2026-4604');
});
await check('K20', 'tự gộp: chỉ bản patch của Dependabot, gói từ 1.0 trở lên, check xanh', async () =&gt; {
  const { decide } = await import(pathToFileURL(path.join(dir, 'automerge.mjs')));
  const good = { actor: 'dependabot[bot]', updateType: 'version-update:semver-patch', from: '2.3.1', checks: 'success' };
  const bad = [{ updateType: 'version-update:semver-major' }, { updateType: 'version-update:semver-minor' },
    { updateType: undefined }, { from: '0.8.2' }, { from: undefined }, { from: '' }, { checks: 'failure' }, { checks: 'pending' }, { actor: 'someone' }];
  return decide(good) === 'AUTO' &amp;&amp; bad.every((m) =&gt; decide({ ...good, ...m }) === 'REVIEW');
});

const passed = results.filter(Boolean).length;
console.log(&#96;=&gt; &#36;{passed}/&#36;{results.length} tình huống đạt&#96;);
process.exitCode = passed === results.length ? 0 : 1;</code></pre>
<p>Grade the starter set with <code>node cham.mjs cua-toi</code>:</p>
<div class="out">$ node cham.mjs cua-toi
HỎNG K01 chặn lỗ hổng KEV ở lab-upload, kể cả khi cài bằng bí danh
HỎNG K02 thấy gói bắc cầu, so 1.9.0 với 1.10.0 theo số
HỎNG K03 bản sao lồng bên trong, chỉ dùng lúc dev: cảnh báo, không chặn
HỎNG K04 bỏ qua tư vấn đã rút và phiên bản đã vá
HỎNG K05 KEV ở production: "không chạy tới" và phiếu hoãn đều không mở được
HỎNG K06 "không chạy tới" chỉ được nhận khi có bằng chứng
HỎNG K07 phiếu hoãn đủ trường, còn hạn: hạ thành cảnh báo
HỎNG K08 phiếu quá hạn: chặn lại
HỎNG K09 phiếu thiếu người nhận, thiếu lý do hoặc hạn quá xa: không nhận
HỎNG K10 thiếu điểm EPSS không được hiểu là 0
HỎNG K11 lỗ hổng critical ở công cụ dev: cảnh báo
HỎNG K12 giấy phép: chặn GPL và gói không ghi; nhận biểu thức OR có MIT
HỎNG K13 script cài đặt chưa duyệt thì chặn; duyệt đúng tên@bản thì qua
HỎNG K14 gói tải từ nơi lạ hoặc mất integrity: chặn
HỎNG K15 không có lockfile: mã 2
HỎNG K16 KEV hoặc danh sách tư vấn rỗng, hay một nguồn cũ quá hạn: mã 2
HỎNG K17 tệp tư vấn hỏng: mã 2
ĐẠT  K18 dự án sạch: mã 0, dòng cuối "=&gt; 0 blocking"
HỎNG K19 app của bạn: xanh, đã đổi phiên bản thật, không sửa dữ liệu hay chính sách
HỎNG K20 tự gộp: chỉ bản patch của Dependabot, gói từ 1.0 trở lên, check xanh
=&gt; 1/20 tình huống đạt
[exit 1]</div>
<p>Only K18 passes: a gate that blocks nothing naturally lets a “clean project” through. A gate that is always green passes every test made only of clean samples, so tests must include samples that <em>must be blocked</em>.</p>
<p>Eight problems are planted in the sample project. This map says what you are looking for, not how to fix it:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Actively exploited vulnerability</div><div class="lz-nsub"><code>lab-upload</code>: high severity, listed in KEV.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vulnerability in a transitive package</div><div class="lz-nsub"><code>lab-merge</code> 1.9.0, fixed in 1.10.0.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Critical but perhaps unreachable</div><div class="lz-nsub"><code>lab-xml</code>: you must read <code>src/</code> to know.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No patch yet</div><div class="lz-nsub"><code>lab-date</code>: needs a dated waiver.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Licence changed</div><div class="lz-nsub"><code>lab-chart</code> 4.2.0 is GPL-3.0-only.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Strange install script</div><div class="lz-nsub"><code>lab-color</code> 1.4.3 runs code while installing.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Vulnerabilities in a dev tool</div><div class="lz-nsub"><code>lab-testkit</code> and the <code>lab-merge</code> copy inside it.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Withdrawn advisory</div><div class="lz-nsub"><code>lab-cache</code>: reporting it would be a false alarm.</div></div></div>
</div>

<h3>Three levels of hints</h3>
<p>Stop at the first level that helps.</p>
<h4>Level 1 — direction</h4>
<ul>
<li><code>package.json</code> records the version <em>range</em> you want. Which file records the version that was <em>chosen</em>?</li>
<li>In JavaScript, what does <code>'1.9.0' &lt; '1.10.0'</code> return, and why?</li>
<li>For every input ask: if it disappeared, what would my gate print?</li>
<li>Auto-merge: do you write the conditions to <em>be</em> merged, or to <em>be held back</em>? Which stays safe when a strange value arrives?</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>Keys of <code>packages</code> are paths, not necessarily package names. Try <code>p.name ?? where.split('node_modules/').pop()</code>.</li>
<li>Split versions with <code>split('.').map(Number)</code> and compare part by part. For a suffix such as <code>-rc.1</code> that you cannot compare, exit with code 2.</li>
<li>Days: <code>(Date.parse(a) - Date.parse(b)) / 86400000</code>. A bad string gives <code>NaN</code>, and every comparison with <code>NaN</code> is false. Write conditions so that “false” means “not accepted”.</li>
<li>Set <code>process.exitCode = 1</code> when there is a blocking finding.</li>
</ul>
<h4>Level 3 — almost the answer</h4>
<ul>
<li>Write <code>judge(advisory, name, dev)</code> returning <code>[verdict, reason]</code>, checking in this order: KEV in production → dev → unreachable with evidence → low severity and low EPSS → waiver → block.</li>
<li>EPSS: <code>score === undefined || score &gt;= policy.epssHigh</code>.</li>
<li>Licence: strip the outer parentheses, split on <code>' OR '</code>, then each side on <code>' AND '</code>. If nested parentheses remain, do not guess: treat it as not allowed.</li>
<li><code>decide</code> returns <code>'REVIEW'</code> unless all four hold: the right bot, a patch update, the old version starts with a number of 1 or more (missing or empty is held back), checks are green.</li>
</ul>
<p>About <code>0.x</code> packages: under SemVer (the version numbering convention), while the first number is 0 any change may break compatibility. This lab auto-merges patches only, stricter than the example in lesson 4.4 (which also merges minor updates of dev tools).</p>

<h3>Grading rubric (10 points)</h3>
<p>The grader gives the first eight points; a group scores only when all its cases pass. A classmate grades the last two.</p>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Correct inventory and version matching</td><td>K01 K02 K03 K04</td><td>2</td></tr>
<tr><td>Priority by KEV, EPSS, reachability</td><td>K05 K06 K10 K11</td><td>1</td></tr>
<tr><td>Waivers are hard to abuse</td><td>K07 K08 K09</td><td>1</td></tr>
<tr><td>Licence, script, download source</td><td>K12 K13 K14</td><td>1</td></tr>
<tr><td>Fails closed, passes clean input</td><td>K15 K16 K17 K18</td><td>1</td></tr>
<tr><td>Project really patched, and the auto-merge rule</td><td>K19 K20</td><td>2</td></tr>
<tr><td>One-page handover note: what was patched, what is owed, by when, who owns it</td><td><code>docs/ban-giao.md</code></td><td>1</td></tr>
<tr><td>At least two limits of <em>your</em> gate, each reproducible</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
</tbody></table>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Allow dated licence waivers, while an absolute deny list such as AGPL cannot be opened by any waiver. Write cases K21 and K22.</li>
<li>“Unreachable” evidence goes stale when code changes. Record in <code>triage.json</code> a hash of the file you read; if the file changes, the evidence expires.</li>
<li>Print a due date for each WARN line using the day table from lesson 4.3.</li>
<li>Real data: write a step that converts <code>npm audit --json</code> or an OSV-Scanner report into the <code>advisories.json</code> shape. Remember: if conversion fails, code 2. Such a report holds only findings, so the “an empty list is an error” rule must be replaced (see the end of the Task section).</li>
</ul>

<h3>🛠 Project milestone 4: SCA and an update policy for your project</h3>
<p>Take the topic you registered in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a> (sample topic: “A secure pipeline for LabFlow”). <strong>SCA</strong> (software composition analysis) means checking the outside “ingredients” you build with.</p>
<table><thead><tr><th>Topic</th><th>Where to look first</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Libraries that receive data from IoT devices; the AI assistant SDK</td></tr>
<tr><td>Express + Prisma shop API</td><td>Packages for file upload, authentication, payment</td></tr>
<tr><td>SWP391 group project</td><td>Licences of every UI library; who in the team receives alerts</td></tr>
<tr><td>Spring Boot library / clinic booking</td><td>The resolved Maven tree (lesson 4.2), not just <code>pom.xml</code></td></tr>
<tr><td>MMA301 mobile app backend</td><td>Both lockfiles: backend and app</td></tr>
<tr><td>Blog on a VPS</td><td>Packages with install scripts; Docker base images are chapter 5</td></tr>
<tr><td>Your own choice</td><td>The least maintained package that you depend on most</td></tr>
</tbody></table>
<p>Submit, inside your repository:</p>
<ol>
<li>A committed lockfile. CI runs the gate <em>before</em> installing, and only then <code>npm ci</code> (see “Does the gate go before or after the install?” just below; for Maven/Gradle see lesson 4.2).</li>
<li><code>docs/phu-thuoc.md</code>: the first scan, with one outcome per finding (patched, unreachable with evidence, deferred with owner and date, unclear).</li>
<li><code>app/policy/policy.json</code> (allowed licences, thresholds, maximum waiver length, maximum data age) and <code>app/policy/triage.json</code> (evidence, waivers). These are exactly the two paths <code>gate.mjs</code> reads; <code>gate-ci.sh</code> takes <code>policy.json</code> from there in the base commit. <code>app/</code> is the folder holding the lockfile. If yours is elsewhere, change the word <code>app</code> in <code>gate-ci.sh</code> and <code>deps.yml</code>.</li>
<li>A pull request job that runs the gate; broken input turns it red.</li>
<li>A daily <em>scheduled</em> scan of the main branch and of the running version, with a named person receiving the alert when it fails.</li>
<li><code>.github/dependabot.yml</code> (or a Renovate config) with grouping and a release delay.</li>
<li><code>evidence/</code>: a pull request that deliberately adds a violating package or version and is blocked, then goes green once fixed.</li>
</ol>
<h4>Does the gate go before or after the install?</h4>
<p><code>npm ci</code> does more than copy files. It <strong>runs the packages' install scripts</strong> while installing. If your job is “<code>npm ci</code>, then the gate”, then by the time the gate prints <code>BLOCK … SCRIPT</code> the unknown code has already run on the CI machine. Measured on the authoring machine with a fake package that has a <code>postinstall</code>:</p>
<div class="out">npm 11.19.0
$ npm ci                          -&gt; install script ran: YES
$ npm ci --ignore-scripts         -&gt; install script ran: no
$ npm rebuild lab-color@1.4.2     -&gt; install script ran: YES
-- .npmrc: ignore-scripts=true
$ npm rebuild lab-color@1.4.2                             -&gt; install script ran: no
$ npm rebuild lab-color@1.4.2 --ignore-scripts=false      -&gt; install script ran: YES</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Checkout</span><span class="lz-d">Only files so far, nothing installed.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Run the gate</span><span class="lz-d">Needs only Node and the lockfile, no <code>node_modules</code>. If red, stop here.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Install</span><span class="lz-d"><code>npm ci</code>, only after the gate passed.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Test, build</span><span class="lz-d">As usual.</span></div>
</div>
<p>To be stricter: <code>npm ci --ignore-scripts</code>, then run scripts only for approved packages with <code>npm rebuild name@version</code>. <code>--ignore-scripts</code> also skips your own project's scripts (such as <code>prepare</code>), so rerun the steps you need. If you put <code>ignore-scripts=true</code> in <code>.npmrc</code>, the <code>rebuild</code> command needs <code>--ignore-scripts=false</code> (the last two lines of the box above). Do not rely on npm blocking scripts for you: the default behaviour differs between versions and configurations (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">lesson 4.1</a>). The rule applies everywhere packages are installed, including <code>RUN npm ci</code> in a Dockerfile and your own machine when you open someone else's branch.</p>
<h4>Scan even when nobody opens a pull request</h4>
<p>A pull request gate only looks when code changes. A new advisory, or an old vulnerability newly added to KEV, usually appears <em>after</em> the package was merged. No pull request means no scan. That is why <code>deps.yml</code> in the solution has <code>on: schedule</code>:</p>
<table><thead><tr><th></th><th>On a pull request</th><th>Daily schedule</th></tr></thead><tbody>
<tr><td>Question</td><td>Does this change bring a problem in?</td><td>Is what we merged and run still fine today?</td></tr>
<tr><td>Code scanned</td><td>The pull request branch</td><td>The latest commit of the default branch, and the running commit</td></tr>
<tr><td>Rules come from</td><td><code>pull_request.base.sha</code></td><td><code>HEAD</code>, because there is no <code>pull_request</code></td></tr>
<tr><td>Who learns it is red</td><td>The author</td><td>You must name someone: the <code>alert</code> job opens an issue assigned to a person</td></tr>
</tbody></table>
<p>“The running version” is not necessarily the main branch: merged but not deployed means the server still runs the old lockfile. The deploy script needs to record the deployed commit (in the solution, the repository variable <code>DEPLOYED_SHA</code>; the recipient is <code>SECURITY_OWNER</code>). A scheduled run only helps if the data is <em>downloaded fresh</em> each time. Also note that GitHub may delay scheduled runs, and in a public repository with no activity for 60 days the schedule is disabled, so check the latest run now and then.</p>
<p>Commands that fetch real data on your machine (from the project root):</p>
<pre><code class="language-bash">npm audit --json &gt; audit.json
npm audit --omit=dev
npm explain TEN-GOI
osv-scanner scan source -r .</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the lab makes no network calls and the authoring machine has no OSV-Scanner) — on your machine you should see:</strong> <code>audit.json</code> is JSON with a <code>vulnerabilities</code> section; <code>--omit=dev</code> leaves out dev-only dependencies; <code>npm explain</code> shows who pulls the package in; OSV-Scanner lists the packages, versions and advisory IDs it found and returns a non-zero exit code when there are findings. Replace <code>TEN-GOI</code> with a real package name. <strong>Done when:</strong> every finding has a line in <code>docs/phu-thuoc.md</code>.</p></div>
<p>To connect it to your gate, keep your judging logic and replace the data-reading part. <a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Lesson 4.1</a> already has a gate that reads <code>audit.json</code> directly, a usable starting point. Do not carry the lab's fake data into a real project.</p>
<p><strong>Done when:</strong> a violating pull request is blocked; in the job the gate step comes before the install step; the daily schedule has run at least once and you made it fail once to see the recipient get notified; every waiver has an owner and a date; cutting the network or corrupting the report turns the job red; and you can explain in one minute what your gate does <em>not</em> see.</p>

<h3>How companies do it</h3>
<p>In your first week as a DevOps intern the likely task is not designing a gate. It is a pull request that is red because of a dependency, and the author asking “how do I fix it?”. Answer in order: which package, who pulls it in, is there a patch, is the patch a patch release or a major. With no patch, take it to whoever may approve a deferral; do not add it to an ignore list yourself.</p>
<table><thead><tr><th>Practices you may meet (every team differs)</th><th>What an intern can do</th></tr></thead><tbody>
<tr><td>Only the most serious group blocks; the rest are warnings with a due date</td><td>Triage the warning queue, assign owners, flag waivers about to expire</td></tr>
<tr><td>Exceptions need approval from a security champion (a developer in the team who looks after security) or the lead</td><td>Write the ticket with enough evidence for a quick decision</td></tr>
<tr><td>Policy and waiver files sit under CODEOWNERS (a file naming who must review changes to a path)</td><td>Understand why your pull request waits for one more person</td></tr>
<tr><td>The customer asks for the list of libraries and licences at handover</td><td>Export it from the pipeline instead of typing it; SBOMs are <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">lesson 7.1</a></td></tr>
</tbody></table>
<p>The path from finding to fix, ownership and SLAs (committed deadlines) is covered in <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>.</p>

<h3>cuongthai.com: how much is enough</h3>
<div class="note-ct">cuongthai.com runs Next.js and Express on one VPS with Docker Compose. Images are built on a home machine, while GitHub Actions only runs lint and typecheck. For a single operator a sensible start is: lockfile + <code>npm ci</code> (remember it runs install scripts, also when it is the <code>RUN npm ci</code> in a Dockerfile), grouped Dependabot, and an <code>npm audit --omit=dev</code> that you actually read. A rule-rich gate like this lab is worth building when other people merge code too, when a customer or teacher asks for evidence, or when there are too many alerts to read by eye. Because images are built at home, a gate on GitHub does not by itself stop a deploy: the deploy script must call the gate too, before building, because the build is when <code>npm ci</code> runs.</div>
<p>A real lesson from this project fits the chapter: on 18/08/2026 the backend image was built from the wrong Dockerfile, every step was green and the API then returned 502 for about seven minutes. “Green” only says that the things <em>that were checked</em> reported no error.</p>

<h3>What an interviewer will ask</h3>
<p><strong>Intern/fresher — “<code>npm audit</code> reports 12 vulnerabilities. What do you do?”</strong><br>Sample answer: separate production from dev dependencies, see which are in KEV and which have a patch inside the allowed range; patch the cheap ones first and record the rest with an owner and a date. <em>Follow-up:</em> why not just run <code>npm audit fix --force</code>? It may install a major version and break features; you need tests and release notes. <em>Common mistake:</em> “I upgrade everything to latest”.</p>
<p><strong>1–2 years — “What does your SCA gate do when the data source is down?”</strong><br>Sample answer: “could not scan” is its own state, not clean; the job is red with a different code and someone receives the alert. <em>Follow-up:</em> so one dead source stops the whole team for a day? You may use a cached copy within a stated age limit, with a recorded, approved emergency override. <em>Common mistake:</em> adding <code>|| true</code> to remove the annoyance.</p>
<p><strong>1–2 years — “A critical vulnerability, and you say it is unreachable. Prove it.”</strong><br>Sample answer: name the vulnerable function, search call sites in your code and through intermediate packages, record the evidence and the scope you checked. <em>Follow-up:</em> how long is that evidence valid? Only until the code or the version changes. <em>Common mistake:</em> treating “the tool found no call path” as proof of safety.</p>
<p><strong>3+ years — “How do you stop developers loosening the gate themselves?”</strong><br>Sample answer: run gate code and policy from the base commit or a separate repository; CODEOWNERS on the policy; required checks; periodic review of exceptions. <em>Follow-up:</em> the workflow is also part of the pull request, what then? Protect the workflow path with branch rules, or put the gate where a pull request cannot edit it. <em>Common mistake:</em> answering only “we trust each other”.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<p><code>cua-toi/gate.mjs</code>:</p>
<pre><code class="language-javascript">// Reference dependency gate: node gate.mjs &lt;app&gt; &lt;date&gt;. Exit 0 pass · 1 block · 2 cannot decide
import fs from 'node:fs';
import path from 'node:path';

const [app, today] = process.argv.slice(2);
const DAY = 86400000;

function cannot(why) {
  console.log(&#96;CANNOT DECIDE: &#36;{why}&#96;);
  process.exit(2);
}
// an unforeseen error is also "cannot decide", not code 1
process.on('uncaughtException', (e) =&gt; cannot(&#96;unexpected &#36;{e.name}: &#36;{e.message}&#96;));
function read(file) {
  try { return JSON.parse(fs.readFileSync(path.join(app, file), 'utf8')); }
  catch (e) { return cannot(&#96;&#36;{file} unreadable (&#36;{e.code ?? e.name})&#96;); }
}
// compare versions NUMERICALLY: 1.9.0 comes before 1.10.0
function lower(a, b) {
  const plain = /^&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/;                // -beta, -rc… are beyond us: do not guess
  if (!plain.test(a) || !plain.test(b)) cannot(&#96;cannot compare &#36;{a} with &#36;{b}&#96;);
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i];
  return false;
}
const lock = read('package-lock.json');
const advisories = read('data/advisories.json');
const kev = read('data/kev.json');
const epss = read('data/epss.json');
const fetched = read('data/fetched.json');       // when CI downloaded advisories and EPSS
const policy = read('policy/policy.json');
const triage = read('policy/triage.json');

if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(today ?? '')) cannot('today must be YYYY-MM-DD');
if (lock.lockfileVersion !== 3 || !lock.packages) cannot('unsupported lockfile');
if (!Array.isArray(advisories) || !advisories.length) cannot('advisory list is empty or not a list');
if (!kev.ids?.length) cannot('KEV data is empty');
function fresh(what, date, maxDays) {
  const age = (Date.parse(today) - Date.parse(date)) / DAY;
  if (!(age &lt;= maxDays)) cannot(&#96;&#36;{what} data is too old (&#36;{date})&#96;);
}
fresh('KEV', kev.dateReleased, policy.kevMaxAgeDays);
fresh('advisory', fetched.advisories, policy.feedMaxAgeDays);
fresh('EPSS', fetched.epss, policy.feedMaxAgeDays);

let blocking = 0, warnings = 0;
function report(verdict, key, what, why) {
  if (verdict === 'BLOCK') blocking++; else warnings++;
  console.log(&#96;&#36;{verdict.padEnd(5)} &#36;{key.padEnd(18)} &#36;{what.padEnd(14)} &#36;{why}&#96;);
}

function validWaiver(name, id) {
  return (triage.waivers ?? []).find((w) =&gt; {
    if (w.package !== name || w.advisory !== id || !w.owner || !w.reason) return false;
    const left = (Date.parse(w.until) - Date.parse(today)) / DAY;
    return left &gt;= 0 &amp;&amp; left &lt;= policy.maxWaiverDays;
  });
}

function judge(a, name, dev) {
  const inKev = kev.ids.includes(a.id);
  if (!dev &amp;&amp; inKev) return ['BLOCK', 'in KEV and ships to production'];
  if (dev) return ['WARN', inKev ? 'in KEV, dev tool: check CI secrets' : 'dev dependency only'];
  const r = triage.reach?.[a.id];
  if (r?.reachable === 'no' &amp;&amp; r.evidence?.trim()) return ['WARN', &#96;not reachable: &#36;{r.evidence}&#96;];
  const score = epss[a.id];                       // no score does NOT mean 0
  const likely = score === undefined || score &gt;= policy.epssHigh;
  if (a.severity !== 'high' &amp;&amp; a.severity !== 'critical' &amp;&amp; !likely) return ['WARN', &#96;&#36;{a.severity}, low EPSS&#96;];
  const w = validWaiver(name, a.id);
  if (w) return ['WARN', &#96;waived by &#36;{w.owner} until &#36;{w.until}&#96;];
  const why = score === undefined ? 'EPSS unknown' : &#96;EPSS &#36;{score}&#96;;
  return ['BLOCK', &#96;&#36;{a.severity}, &#36;{why}, &#36;{a.fixed ? &#96;fixed in &#36;{a.fixed}&#96; : 'no fix yet'}&#96;];
}

// understands only "A", "A OR B", "A AND B"; nested parentheses count as not allowed
function allowed(license) {
  const flat = (license ?? '').replace(/^&#92;((.*)&#92;)$/, '$1');
  return !/[()]/.test(flat) &amp;&amp; flat.split(' OR ')
    .some((side) =&gt; side.split(' AND ').every((id) =&gt; policy.licenseAllow.includes(id)));
}

for (const [where, p] of Object.entries(lock.packages)) {
  if (!where) continue;                            // the root entry is the project itself
  // an aliased package ("up": "npm:lab-upload@3.1.0") keeps its real name in the name field
  const name = p.name ?? where.split('node_modules/').pop();
  const key = &#96;&#36;{name}@&#36;{p.version}&#96;;
  const dev = p.dev === true;

  for (const a of advisories) {
    if (a.package !== name || a.withdrawn) continue;
    if (lower(p.version, a.introduced) || (a.fixed &amp;&amp; !lower(p.version, a.fixed))) continue;
    const [verdict, why] = judge(a, name, dev);
    report(verdict, key, a.id, why);
  }
  if (!allowed(p.license)) report(dev ? 'WARN' : 'BLOCK', key, 'LICENSE', p.license ?? 'no license field');
  if (p.hasInstallScript &amp;&amp; !policy.installScriptsApproved.includes(key))
    report('BLOCK', key, 'SCRIPT', 'install script nobody approved');
  if (!p.resolved?.startsWith(policy.registry) || !p.integrity?.startsWith('sha512-'))
    report('BLOCK', key, 'SOURCE', 'not from the expected registry, or no integrity');
}
console.log(&#96;=&gt; &#36;{blocking} blocking, &#36;{warnings} warnings&#96;);
process.exitCode = blocking ? 1 : 0;</code></pre>
<p><code>cua-toi/automerge.mjs</code>:</p>
<pre><code class="language-javascript">// Default is REVIEW; AUTO only when EVERY condition holds.
export function decide(update) {
  const ok = update.actor === 'dependabot[bot]'
    &amp;&amp; update.updateType === 'version-update:semver-patch'
    &amp;&amp; /^[1-9]&#92;d*&#92;./.test(update.from ?? '')   // 1.0 or later; empty is held back too
    &amp;&amp; update.checks === 'success';
  return ok ? 'AUTO' : 'REVIEW';
}</code></pre>
<p><code>cua-toi/app/policy/triage.json</code>. The evidence for <code>lab-xml</code> comes from reading <code>src/export.mjs</code>: it only imports <code>parseString</code>.</p>
<pre><code class="language-json">{
  "reach": {
    "DEMO-2026-4602": {
      "reachable": "no",
      "evidence": "src/export.mjs only calls parseString on templates from this repo; parseExternal is never imported"
    }
  },
  "waivers": [
    {
      "package": "lab-date",
      "advisory": "DEMO-2026-4604",
      "owner": "an.nv",
      "reason": "no fix yet; route rejects anything but YYYY-MM-DD, ticket LAB-204",
      "until": "2026-12-23"
    }
  ]
}</code></pre>
<p>Run the new gate <em>before</em> changing any version:</p>
<div class="out">$ node cua-toi/gate.mjs cua-toi/app 2026-12-09
BLOCK lab-upload@3.1.0   DEMO-2026-4601 in KEV and ships to production
WARN  lab-xml@2.4.0      DEMO-2026-4602 not reachable: src/export.mjs only calls parseString on templates from this repo; parseExternal is never imported
BLOCK lab-merge@1.9.0    DEMO-2026-4603 moderate, EPSS 0.42, fixed in 1.10.0
WARN  lab-date@0.8.2     DEMO-2026-4604 waived by an.nv until 2026-12-23
BLOCK lab-chart@4.2.0    LICENSE        GPL-3.0-only
BLOCK lab-color@1.4.3    SCRIPT         install script nobody approved
WARN  lab-testkit@0.9.0  DEMO-2026-4605 dev dependency only
WARN  lab-merge@1.2.0    DEMO-2026-4603 dev dependency only
=&gt; 4 blocking, 4 warnings
[exit 1]</div>
<p>Eight lines for the lockfile entries that need attention: four block, four warn. <code>lab-cache</code> does not appear because its advisory was withdrawn. Now patch the four blocking lines, rerun the gate, grade, then try the date 24 December:</p>
<div class="out">$ node nang.mjs cua-toi/app node_modules/lab-upload 3.1.1
lab-upload: 3.1.0 -&gt; 3.1.1
$ node nang.mjs cua-toi/app node_modules/lab-merge 1.10.0
lab-merge: 1.9.0 -&gt; 1.10.0
$ node nang.mjs cua-toi/app node_modules/lab-chart 4.1.3
lab-chart: 4.2.0 -&gt; 4.1.3
$ node nang.mjs cua-toi/app node_modules/lab-color 1.4.2
lab-color: 1.4.3 -&gt; 1.4.2
$ node cua-toi/gate.mjs cua-toi/app 2026-12-09; echo "exit=$?"
WARN  lab-xml@2.4.0      DEMO-2026-4602 not reachable: src/export.mjs only calls parseString on templates from this repo; parseExternal is never imported
WARN  lab-date@0.8.2     DEMO-2026-4604 waived by an.nv until 2026-12-23
WARN  lab-testkit@0.9.0  DEMO-2026-4605 dev dependency only
WARN  lab-merge@1.2.0    DEMO-2026-4603 dev dependency only
=&gt; 0 blocking, 4 warnings
exit=0
$ node cham.mjs cua-toi
ĐẠT  K01 chặn lỗ hổng KEV ở lab-upload, kể cả khi cài bằng bí danh
ĐẠT  K02 thấy gói bắc cầu, so 1.9.0 với 1.10.0 theo số
ĐẠT  K03 bản sao lồng bên trong, chỉ dùng lúc dev: cảnh báo, không chặn
ĐẠT  K04 bỏ qua tư vấn đã rút và phiên bản đã vá
ĐẠT  K05 KEV ở production: "không chạy tới" và phiếu hoãn đều không mở được
ĐẠT  K06 "không chạy tới" chỉ được nhận khi có bằng chứng
ĐẠT  K07 phiếu hoãn đủ trường, còn hạn: hạ thành cảnh báo
ĐẠT  K08 phiếu quá hạn: chặn lại
ĐẠT  K09 phiếu thiếu người nhận, thiếu lý do hoặc hạn quá xa: không nhận
ĐẠT  K10 thiếu điểm EPSS không được hiểu là 0
ĐẠT  K11 lỗ hổng critical ở công cụ dev: cảnh báo
ĐẠT  K12 giấy phép: chặn GPL và gói không ghi; nhận biểu thức OR có MIT
ĐẠT  K13 script cài đặt chưa duyệt thì chặn; duyệt đúng tên@bản thì qua
ĐẠT  K14 gói tải từ nơi lạ hoặc mất integrity: chặn
ĐẠT  K15 không có lockfile: mã 2
ĐẠT  K16 KEV hoặc danh sách tư vấn rỗng, hay một nguồn cũ quá hạn: mã 2
ĐẠT  K17 tệp tư vấn hỏng: mã 2
ĐẠT  K18 dự án sạch: mã 0, dòng cuối "=&gt; 0 blocking"
ĐẠT  K19 app của bạn: xanh, đã đổi phiên bản thật, không sửa dữ liệu hay chính sách
ĐẠT  K20 tự gộp: chỉ bản patch của Dependabot, gói từ 1.0 trở lên, check xanh
=&gt; 20/20 tình huống đạt
$ node cua-toi/gate.mjs cua-toi/app 2026-12-24; echo "exit=$?"
CANNOT DECIDE: KEV data is too old (2026-12-08)
exit=2</div>
<p>The last run matters. Nobody refreshed the data for two weeks; the gate does not stay green out of habit, it says it cannot decide. The <code>lab-date</code> waiver also ends on 23 December.</p>
<p>In CI the gate and the policy should come from the base commit. In your repository, put <code>gate.mjs</code> and the file below into <code>security/</code> (the project lives in <code>app/</code>) and remember <code>chmod +x security/gate-ci.sh</code>:</p>
<p><code>security/gate-ci.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the gate with the code, policy and data of the BASE commit: a PR cannot loosen the rules
set -euo pipefail
base=&#36;{1:?base commit missing}
today=&#36;{2:-$(date -u +%F)}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R app "$work/app"
git show "$base:security/gate.mjs" &gt; "$work/gate.mjs" || exit 2
# LAB VERSION: the four data files are committed, so they come from the base commit like the policy.
# A real project downloads fresh data in CI: replace this for loop (see the lesson).
for f in policy/policy.json data/{advisories,kev,epss,fetched}.json; do
  git show "$base:app/$f" &gt; "$work/app/$f" || exit 2
done
node "$work/gate.mjs" "$work/app" "$today"</code></pre>
<p><strong>Look carefully at where the data comes from.</strong> This version takes the policy <em>and the four data files</em> with <code>git show</code>, so the data must already be in the base commit. That only suits the lab. A real project downloads fresh data in CI and does not commit it: keep the script as is and <code>git show</code> finds no file, so every run exits 2; and if a stale copy is left in the repository, it overwrites what was just downloaded. Replace the whole <code>for</code> loop with this:</p>
<pre><code class="language-bash"># Real project: replace the for loop of gate-ci.sh with this. FEEDS = the NEW folder the download step wrote.
git show "$base:app/policy/policy.json" &gt; "$work/app/policy/policy.json" || exit 2
rm -rf "$work/app/data"              # never let stale committed data stand in
mkdir "$work/app/data"
[ -n "&#36;{FEEDS:-}" ] || exit 2
for f in advisories kev epss fetched; do
  cp "$FEEDS/$f.json" "$work/app/data/" || exit 2
done</code></pre>
<p>The CI download step writes the four files into a new folder (outside the repository) and sets <code>FEEDS</code> to it. If a download fails, that step must exit 2 at once; write the date into <code>fetched.json</code> only after a successful download. The lesson does not provide the download and conversion step.</p>
<p><code>.github/workflows/deps.yml</code> (pinning actions by SHA is covered in <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>):</p>
<pre><code class="language-yaml">name: deps
on:
  pull_request:
  schedule:
    - cron: '30 1 * * *'              # 08:30 Vietnam time, even when nobody opens a PR
permissions:
  contents: read
jobs:
  deps:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0              # the base commit must be readable
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Dependency gate, rules taken from the base commit
        env:
          # a scheduled run has no pull_request: use HEAD of the main branch
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha || 'HEAD' }}
        run: security/gate-ci.sh "$BASE_SHA"
      - name: Same gate on the version that is running
        if: &#36;{{ !cancelled() &amp;&amp; github.event_name == 'schedule' }}
        env:
          DEPLOYED_SHA: &#36;{{ vars.DEPLOYED_SHA }}   # your deploy script must set this variable
        run: |
          [ -n "$DEPLOYED_SHA" ] || { echo "DEPLOYED_SHA is not set"; exit 2; }
          git checkout "$DEPLOYED_SHA" -- app
          security/gate-ci.sh HEAD
  alert:
    needs: deps
    if: &#36;{{ failure() &amp;&amp; github.event_name == 'schedule' }}
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    permissions:
      issues: write
    steps:
      - name: Open an issue for a named person
        env:
          GH_TOKEN: &#36;{{ github.token }}
          OWNER: &#36;{{ vars.SECURITY_OWNER }}
          RUN_URL: &#36;{{ github.server_url }}/&#36;{{ github.repository }}/actions/runs/&#36;{{ github.run_id }}
        run: &gt;-
          gh issue create --repo "$GITHUB_REPOSITORY" --title "Scheduled dependency scan failed"
          --body "$RUN_URL" --assignee "&#36;{OWNER:?SECURITY_OWNER is not set}"</code></pre>
<p>Three points about the workflow: a scheduled run has no <code>pull_request.base.sha</code>, so the expression falls back to <code>HEAD</code>; the “version that is running” step replaces <code>app/</code> with the copy from the deployed commit, while gate code, policy and data still come from <code>HEAD</code> (the triage file travels with the deployed copy); the <code>alert</code> job runs only when a scheduled run fails and is the only job allowed to write issues. Each further red day adds another issue; de-duplicating them is something you can add.</p>
<p><code>.github/dependabot.yml</code>:</p>
<pre><code class="language-yaml"># .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /app
    schedule:
      interval: weekly
      day: monday
      time: "08:00"
      timezone: Asia/Ho_Chi_Minh
    open-pull-requests-limit: 5
    cooldown:
      default-days: 7        # does not apply to security update PRs
    groups:
      prod-patch:
        dependency-type: production
        update-types: [patch]
      dev-tools:
        dependency-type: development
        update-types: [minor, patch]</code></pre>
<h4>The auto-merge rule is not wired to anything yet</h4>
<p><code>dependabot.yml</code> only tells Dependabot to <em>open</em> pull requests. It <strong>merges nothing</strong>. The lab's <code>decide()</code> is likewise just a function the grader calls. Real auto-merge needs one more workflow (<a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">lesson 4.4</a> has a full example):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dependabot opens a PR</span><span class="lz-d">Following the schedule and groups in <code>dependabot.yml</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Read the PR details</span><span class="lz-d">The <code>dependabot/fetch-metadata</code> action gives the jump type and the old version.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ask the rule</span><span class="lz-d">Call <code>decide()</code>, taken from the base commit.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Turn on auto-merge</span><span class="lz-d"><code>gh pr merge --auto</code>; GitHub waits for the required checks before merging.</span></div>
</div>
<table><thead><tr><th>Argument of <code>decide</code></th><th>Where it comes from</th></tr></thead><tbody>
<tr><td><code>actor</code></td><td><code>github.event.pull_request.user.login</code></td></tr>
<tr><td><code>updateType</code></td><td>The <code>updateType</code> field of each item in the <code>updated-dependencies-json</code> output</td></tr>
<tr><td><code>from</code></td><td>The <code>prevVersion</code> field of the same item (it can be an empty string)</td></tr>
<tr><td><code>checks</code></td><td>Not knowable at this moment: pass <code>'success'</code> and let <code>--auto</code> plus required checks do the waiting</td></tr>
</tbody></table>
<p>A grouped pull request holds several packages, each with its own old version, so one <code>from</code> value is not enough. Example: one PR bumps two patch releases, one package from <code>2.3.1</code>, one from <code>0.8.2</code>: look only at the first and you merge, while the second needs a person. This script (saved next to <code>automerge.mjs</code>) asks about each package:</p>
<pre><code class="language-javascript">// A grouped PR has several packages: ask decide() about EACH; one failure holds the whole PR
import { decide } from './automerge.mjs';

const deps = JSON.parse(process.env.UPDATED_JSON || '[]');
const auto = deps.length &gt; 0 &amp;&amp; deps.every((d) =&gt; decide({
  actor: process.env.PR_AUTHOR,
  updateType: d.updateType,
  from: d.prevVersion,
  checks: 'success',        // waiting for real checks is the job of "gh pr merge --auto"
}) === 'AUTO');
console.log(auto ? 'AUTO' : 'REVIEW');</code></pre>
<p>Tried on the authoring machine with made-up data, in this order: both packages at 1.0 or later; one <code>0.x</code> package; one package with no old version; an empty list.</p>
<div class="out">AUTO
REVIEW
REVIEW
REVIEW</div>
<div class="callout danger"><p>The merging job has write permission. Do not check out the pull request branch in it; if it needs the rule file, check out exactly the base commit (<code>pull_request.base.sha</code>). And without required checks on the main branch, do not enable <code>--auto</code>: there is nothing to wait for. This wiring <strong>has not been run on GitHub</strong>.</p></div>
<p>Syntax checks on the authoring machine:</p>
<div class="out">actionlint deps.yml -&gt; exit 0
shellcheck gate-ci.sh -&gt; exit 0
js-yaml deps.yml: name, on, permissions, jobs
js-yaml dependabot.yml: version, updates</div>
<div class="callout warn"><p><strong>Not run in this lesson (nothing was pushed to GitHub) — on your repository you should see:</strong> pull requests run the <code>deps</code> job. The lab's fake data is dated 8 December 2026 while CI uses today's date, so after 7 days you get code 2. To see a meaningful green or red, refresh the dates in the data committed on the main branch (for practice only), or switch to the real-data snippet above. Then: a violating pull request is red; Dependabot opens grouped pull requests. The first pull request that adds <code>security/</code> will be red because the base commit has no gate yet. That is deliberate fail-closed behaviour: someone with merge rights merges it after reading it carefully. For a red job to stop merging, mark it as a required check. <strong>Done when:</strong> a violating pull request cannot be merged.</p></div>

<h3>What this gate still lets through</h3>
<p>These three cases were really run against the reference gate, after it scored 20/20 with the patched project in <code>cua-toi/</code>. Each case is one file: save it in <code>lab4/</code>, stand there and run it with <code>bash</code>. Cases 1 and 2 restore the project afterwards.</p>
<p><strong>Case 1</strong> adds a call to the very function that is vulnerable. Save as <code>ca1.sh</code>; the <code>2</code> printed is the number of lines containing <code>parseExternal</code>:</p>
<pre><code class="language-bash"># Case 1: the code changed, old evidence is still believed
cp cua-toi/app/src/export.mjs export.bak
cat &gt;&gt; cua-toi/app/src/export.mjs &lt;&lt;'EOF'
import { parseExternal } from 'lab-xml';
export const upload = (req) =&gt; parseExternal(req.body);
EOF
grep -c parseExternal cua-toi/app/src/export.mjs
node cua-toi/gate.mjs cua-toi/app 2026-12-09 | tail -n 1
mv export.bak cua-toi/app/src/export.mjs      # restore</code></pre>
<div class="out">$ bash ca1.sh
2
=&gt; 0 blocking, 4 warnings</div>
<p><strong>Case 2</strong> copies a “library” into the source code (<code>ca2.sh</code>):</p>
<pre><code class="language-bash"># Case 2: code copied by hand, unknown to the lockfile
mkdir cua-toi/app/src/vendor
echo 'export function saveAs() {}' &gt; cua-toi/app/src/vendor/lab-upload-3.1.0.mjs
ls cua-toi/app/src/vendor
node cua-toi/gate.mjs cua-toi/app 2026-12-09 | tail -n 1
rm -r cua-toi/app/src/vendor                  # restore</code></pre>
<div class="out">$ bash ca2.sh
lab-upload-3.1.0.mjs
=&gt; 0 blocking, 4 warnings</div>
<p><strong>Case 3</strong> needs a small Git repository with two commits: the first is the main branch, the second plays the pull request. First save <code>gate-ci.sh</code> (from the solution) as <code>lab4/gate-ci.sh</code>. To rerun, delete the <code>kho/</code> folder this case created. Save as <code>ca3.sh</code>:</p>
<pre><code class="language-bash"># Case 3: a PR loosens the policy. Needs gate-ci.sh next to this file, and no kho/ folder yet
set -e
mkdir kho
mkdir kho/security
cp -R cua-toi/app kho/app
cp cua-toi/gate.mjs gate-ci.sh kho/security/
chmod +x kho/security/gate-ci.sh
cd kho
g() { git -c user.name=lab -c user.email=lab@example.invalid -c commit.gpgsign=false -c core.hooksPath=/dev/null "$@"; }
g init -q -b main
g add -A
g commit -qm base                             # commit 1: the main branch

# commit 2 is the "PR": brings back lab-color 1.4.3 with its script, then "approves" it itself
node &lt;&lt;'EOF'
const fs = require('node:fs');
const edit = (f, change) =&gt; {
  const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  change(v);
  fs.writeFileSync(f, JSON.stringify(v, null, 2) + '&#92;n');
};
edit('app/package-lock.json', (l) =&gt; Object.assign(l.packages['node_modules/lab-color'], { version: '1.4.3', hasInstallScript: true }));
edit('app/policy/policy.json', (p) =&gt; p.installScriptsApproved.push('lab-color@1.4.3'));
EOF
g commit -qam pr

echo '-- gate run directly from the PR'
node security/gate.mjs app 2026-12-09 | tail -n 1
echo '-- through gate-ci.sh, rules from the base commit'
security/gate-ci.sh HEAD~1 2026-12-09 | grep -e SCRIPT -e '=&gt;'</code></pre>
<div class="out">$ bash ca3.sh
-- gate run directly from the PR
=&gt; 0 blocking, 4 warnings
-- through gate-ci.sh, rules from the base commit
BLOCK lab-color@1.4.3    SCRIPT         install script nobody approved
=&gt; 1 blocking, 4 warnings</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Case 1</span><span class="lz-v">The code now calls <code>parseExternal</code> but the gate still believes the old evidence. Review when code changes, or use call-path analysis.</span></div>
<div class="lz-layer"><span class="lz-k">Case 2</span><span class="lz-v">Code copied by hand into <code>src/vendor</code> is not in the lockfile. Forbid copying, or use a scanner that inspects files (lesson 4.2).</span></div>
<div class="lz-layer"><span class="lz-k">Case 3</span><span class="lz-v">A pull request approving its own script is green when the gate is run directly; red through <code>gate-ci.sh</code>.</span></div>
</div>
<p>More, deduced from the code: the gate only knows the advisory list is <em>not empty</em> and recently downloaded, not that it is complete (a download cut down to one entry still passes), and it trusts the dates written in <code>fetched.json</code>; it does not handle workspaces (<code>link: true</code> entries) or several registries; the gate trusts whatever the lockfile says (licence, script flag) and never downloads the package to compare; edits to <code>triage.json</code> still come from the pull request and need a reviewer; <code>gate-ci.sh</code> cannot protect itself if the pull request edits it or the workflow; and a backdoor nobody has published is in no advisory database. The xz-utils case (CVE-2024-3094, disclosed 29 March 2024) is of the last kind: malicious code was in the official release and was found because one person noticed ssh logins using unusual CPU, not by a dependency scanner.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Do this once <code>cua-toi/</code> scores 20/20. Restore each file after its step.</p>
<ol>
<li>In <code>cua-toi/gate.mjs</code>, replace the body of <code>lower</code> with <code>return a &lt; b;</code> and run <code>node cham.mjs cua-toi</code>. Predict which cases fail.</li>
<li>Change <code>score === undefined || score &gt;= policy.epssHigh</code> to <code>(score ?? 0) &gt;= policy.epssHigh</code> and grade again.</li>
<li>In <code>cua-toi/app/policy/triage.json</code>, make <code>evidence</code> an empty string, then run <code>node cua-toi/gate.mjs cua-toi/app 2026-12-09</code>.</li>
<li>Change the <code>until</code> of the <code>lab-date</code> waiver to <code>2027-03-01</code> and run the gate again.</li>
</ol>
<p><strong>Done when:</strong> step 1 fails K02, K03 and K10; step 2 fails K10; step 3 shows <code>BLOCK lab-xml@2.4.0</code> and the last line <code>=&gt; 1 blocking, 3 warnings</code>; step 4 shows <code>BLOCK lab-date@0.8.2</code> and you can explain why a later date turns the gate red.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SCA (software composition analysis)</span><span class="v">Checking the outside libraries a project uses: vulnerabilities, licences, health.</span></div>
<div class="kv"><span class="k">Lockfile</span><span class="v">The exact list of every installed package, transitive ones included.</span></div>
<div class="kv"><span class="k">Dependency gate</span><span class="v">An automatic step that blocks or passes according to a written policy.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">Without enough data to decide, do not let it pass.</span></div>
<div class="kv"><span class="k">Waiver (exception)</span><span class="v">A temporary acceptance of a finding, with owner, reason and date.</span></div>
<div class="kv"><span class="k">Install script</span><span class="v">Code a package runs during installation, before your app ever starts.</span></div>
<div class="kv"><span class="k">Auto-merge</span><span class="v">A pull request merged without a human click once conditions hold.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Take the inventory from the lockfile, not <code>package.json</code>, and compare versions numerically.</li>
<li>KEV in production blocks; a missing EPSS is not zero; “unreachable” needs evidence.</li>
<li>A waiver without owner, reason or a valid date counts as no waiver.</li>
<li>A missing file, broken JSON, an empty advisory or KEV list, or an out-of-date source: code 2, not green.</li>
<li>Run the gate before installing, scan again on a schedule, and take the policy from the base commit; reviewers and required checks are still needed.</li>
<li>A green gate speaks only about what it can see; write down what it cannot.</li>
</ul>
<p>Next: <a href="/courses/devsecops/learn?lessonSlug=dso-4-7-quiz">lesson 4.7 — chapter 4 quiz</a>.</p>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-audit" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm audit</span><span class="lc-sub">What is sent, exit codes, --omit and audit fix.</span></span>
</a>
<a class="link-card" href="https://osv.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OSV</span><span class="lc-sub">The open vulnerability database and its schema of affected ranges.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">FIRST — EPSS</span><span class="lc-sub">What the probability means before you set a threshold.</span></span>
</a>
<a class="link-card" href="https://github.com/cisagov/kev-data" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">cisagov/kev-data</span><span class="lc-sub">The real KEV catalogue as JSON, with its field names.</span></span>
</a>
<a class="link-card" href="https://spdx.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">SPDX</span><span class="lc-sub">The standard licence identifiers and expressions.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">GitHub — Code security</span><span class="lc-sub">Dependabot alerts, security updates and dependency review.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · 🧪 Lab 4 + 🛠 Mốc dự án 4</span>
<h2>Cổng phụ thuộc tốt trả lời được: chặn cái gì, vì sao, và khi nào nó không biết</h2>
<p class="lead">Dự án LabFlow đang có một cổng báo “0 blocking” trong khi bên trong có lỗ hổng đang bị khai thác, giấy phép GPL và một script cài đặt lạ. Bạn viết lại cổng, vá dự án, đặt luật tự gộp, rồi cho máy chấm thử hai mươi tình huống. Cuối lab, bạn làm lại việc đó trên dự án của mình.</p>
<p>Dành một buổi tối dài hoặc hai buổi ngắn. Cần Node.js 22 trở lên, Git và một cửa sổ dòng lệnh kiểu bash (macOS, Linux, hoặc WSL2 trên Windows, tức Linux chạy trong Windows). Không cần cài gói npm nào, không cần mạng. Nếu chưa dựng bàn làm việc, xem <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a>. Các ô kết quả là output trên máy soạn (macOS arm64, Node 26.8.1, Git 2.51.1).</p>
<div class="callout warn"><p><strong>Mọi dữ liệu trong lab đều bịa.</strong> Gói <code>lab-*</code>, tư vấn <code>DEMO-2026-*</code>, danh mục KEV, điểm EPSS và địa chỉ <code>registry.example.invalid</code> không tồn tại. <code>gate.mjs</code> và <code>nang.mjs</code> là mã tự viết để học, không phải npm hay một máy quét thật.</p></div>

<h3>Bối cảnh: “cổng xanh mà, sao khách lại hỏi?”</h3>
<p>Câu chuyện này là giả định. Nhóm bạn làm dịch vụ báo cáo của LabFlow. CI có một bước “dependency gate” (cổng phụ thuộc: bước tự động quyết định cho qua hay chặn, dựa trên các thư viện dự án dùng). Nó xanh từ ngày đầu. Trước buổi bàn giao, khách gửi danh sách câu hỏi: có thư viện nào đang bị khai thác không, có giấy phép GPL không, ngoại lệ nào còn hiệu lực. Mentor (người hướng dẫn) giao cho bạn: “Đừng đưa anh ảnh dấu tích xanh. Đưa anh một cái cổng mà anh tin được câu trả lời.”</p>
<p>Hãy nghĩ tới người kiểm kho của quán ăn. Họ phải mở <em>mọi</em> thùng, kể cả thùng nằm trong thùng khác. Họ đọc đúng hạn dùng, biết món nào đang bị thu hồi gấp, và khi không đọc được nhãn thì để riêng ra chứ không đoán là còn tốt. Bốn thói quen đó chính là bốn phần của lab.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1 — npm audit</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-5-lab">8.5 — Lab cổng gác chuỗi cung ứng</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Đọc code cũ 6.2 — kiểm thư viện</a>: máy quét so phiên bản đã cài với sổ tư vấn lỗ hổng, và con số nó in ra chưa phải là quyết định. Lab này không giảng lại cách chạy audit. Nó bắt bạn ráp cả chương 4 thành một cổng có luật rõ, có hạn và chịu được thử.</p></div>
<table><thead><tr><th>Bài</th><th>Ý chính</th><th>Dùng trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">4.1</a></td><td>Ngoại lệ có người nhận và hạn; script cài đặt; không có báo cáo thì cổng đỏ</td><td>Phiếu hoãn, luật SCRIPT và SOURCE, mã thoát 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">4.2</a></td><td>Lockfile là bản kiểm kê; khớp theo tên và khoảng phiên bản; tư vấn bị rút</td><td>Đọc lockfile, so phiên bản theo số</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3</a></td><td>KEV, EPSS, khả năng chạy tới; thiếu dữ liệu không phải số 0</td><td>Luật phán BLOCK hay WARN</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">4.4</a></td><td>Gom nhóm; tự gộp có điều kiện; độ trễ phát hành</td><td><code>automerge.mjs</code>, <code>dependabot.yml</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">4.5</a></td><td>Danh sách cho phép; không rõ thì chặn</td><td>Luật LICENSE</td></tr>
</tbody></table>
<p>Nhắc nhanh bốn chữ sẽ gặp liên tục. <strong>Lockfile</strong> (tệp khoá phiên bản, ở npm là <code>package-lock.json</code>) ghi chính xác từng gói được cài. <strong>KEV</strong> (Known Exploited Vulnerabilities, danh mục lỗ hổng đã bị khai thác thật) do CISA (cơ quan an ninh mạng Mỹ) công bố. <strong>EPSS</strong> (Exploit Prediction Scoring System, điểm dự báo khai thác) là xác suất một lỗ hổng bị khai thác trong 30 ngày tới. <strong>Reachability</strong> (khả năng chạy tới) là câu hỏi: mã của bạn có thật sự gọi tới hàm bị lỗi không.</p>

<h3>Bản đồ lab: một cổng, bốn chặng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Đọc đầu vào</span><span class="lz-d">Lockfile, tư vấn, KEV, EPSS, ngày tải, chính sách. Thiếu, hỏng hay cũ thì dừng với mã 2.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Kiểm kê và khớp</span><span class="lz-d">Duyệt mọi gói, kể cả gói bắc cầu và bản sao lồng nhau.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Phán</span><span class="lz-d">Mỗi phát hiện thành BLOCK (chặn) hoặc WARN (cảnh báo), kèm lý do.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Mã thoát</span><span class="lz-d">0 cho qua, 1 chặn, 2 không quyết được. CI đọc con số này.</span></div>
</div>
<p><strong>Gói bắc cầu</strong> (transitive dependency) là gói bạn không khai trong <code>package.json</code> nhưng được kéo vào vì một gói khác cần nó. <strong>Mã thoát</strong> (exit code) là con số chương trình trả về khi kết thúc; CI coi 0 là đạt, khác 0 là hỏng.</p>

<h3>Đề bài và yêu cầu</h3>
<p>Lệnh chạy cổng là <code>node gate.mjs &lt;thư-mục-app&gt; &lt;ngày YYYY-MM-DD&gt;</code>. Ngày truyền vào từ ngoài để kết quả chạy lại được. Viết sao cho đạt chín yêu cầu:</p>
<ol>
<li>Kiểm kê theo <code>package-lock.json</code>, mọi mục trong <code>packages</code> trừ dòng gốc <code>""</code>. Tên gói là trường <code>name</code> của mục nếu có, không thì là phần sau <code>node_modules/</code> cuối cùng. Lý do: gói cài bằng <em>bí danh</em> (đặt tên khác lúc cài, ví dụ <code>"up": "npm:lab-upload@3.1.0"</code>) nằm ở khoá <code>node_modules/up</code> nhưng thật ra là <code>lab-upload</code>.</li>
<li>Một tư vấn khớp khi <code>introduced ≤ phiên bản &lt; fixed</code>, so theo số. <code>fixed: null</code> nghĩa là chưa có bản vá. Tư vấn có <code>withdrawn</code> (đã rút) thì bỏ.</li>
<li>Gói production có tư vấn nằm trong KEV: BLOCK. Phiếu hoãn và ghi chú “không chạy tới” đều không mở được.</li>
<li>Gói chỉ dùng lúc dev (<code>"dev": true</code>): lỗ hổng chỉ là WARN.</li>
<li>“Không chạy tới” chỉ được nhận khi <code>policy/triage.json</code> ghi <code>reachable: "no"</code> <em>và</em> <code>evidence</code> (bằng chứng) không rỗng.</li>
<li>Còn lại: mức high/critical, hoặc EPSS từ 0,1 trở lên, hoặc <em>không có điểm EPSS</em> thì BLOCK, trừ khi có phiếu hoãn hợp lệ (đúng gói, đúng mã, có <code>owner</code>, <code>reason</code>, <code>until</code> chưa qua và không xa quá 30 ngày). Trường hợp khác: WARN.</li>
<li>Giấy phép phải nằm trong <code>licenseAllow</code> (với <code>A OR B</code> chỉ cần một vế). Không ghi giấy phép cũng là không được phép. Gói production: BLOCK; gói dev: WARN.</li>
<li>Script cài đặt chưa duyệt đúng <code>tên@phiên-bản</code>: BLOCK. <code>resolved</code> (địa chỉ tải) không thuộc registry trong chính sách, hoặc thiếu <code>integrity</code> (mã băm để kiểm tệp tải về): BLOCK.</li>
<li>Thoát mã 2 khi: thiếu tệp, JSON hỏng, danh sách tư vấn rỗng, KEV rỗng, hoặc một trong ba nguồn cũ hơn 7 ngày. KEV tự ghi ngày (<code>dateReleased</code>); tư vấn và EPSS lấy ngày tải ghi trong <code>data/fetched.json</code>.</li>
</ol>
<p>Mỗi phát hiện in một dòng, bốn cột cách nhau bằng khoảng trắng: <code>BLOCK|WARN</code>, <code>tên@phiên-bản</code>, mã tư vấn hoặc <code>LICENSE</code> / <code>SCRIPT</code> / <code>SOURCE</code>, rồi lý do. Dòng cuối là <code>=&gt; N blocking, M warnings</code>. Máy chấm đọc đúng khuôn này.</p>
<p>Các con số 0,1, 30 ngày và 7 ngày là lựa chọn của lab, không phải chuẩn chung. Đội thật tự đặt và ghi vào chính sách.</p>
<p>Vì sao danh sách tư vấn <code>[]</code> lại là lỗi? Trong lab, <code>advisories.json</code> là <em>cuốn sổ để tra</em>, không phải kết quả quét. Sổ trắng trơn nghĩa là bước tải hỏng, và tra sổ trắng thì gói nào cũng “sạch”. Nếu sau này bạn đổi sang đầu vào chỉ chứa <em>phát hiện</em> (như <code>npm audit --json</code>), danh sách rỗng là chuyện bình thường: lúc đó phải thay luật này bằng một dấu hiệu khác cho biết lượt quét đã chạy xong.</p>

<h3>Mã khởi đầu 1: dựng dự án mẫu</h3>
<p>Tạo thư mục <code>lab4/</code>, bên trong có <code>khoi-dau/</code>. Lưu tệp sau thành <code>lab4/tao-du-lieu.mjs</code>. Một tệp này sinh ra toàn bộ dự án: lockfile, năm tệp dữ liệu, mã nguồn nhỏ và chính sách.</p>
<pre><code class="language-javascript">// Dựng dự án mẫu "labflow-report". Gói lab-*, tư vấn DEMO-*, KEV, EPSS: TẤT CẢ BỊA.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const REGISTRY = 'https://registry.example.invalid/';
export const entry = (name, version, extra = {}) =&gt; ({
  version,
  resolved: &#96;&#36;{REGISTRY}&#36;{name}-&#36;{version}.tgz&#96;,
  integrity: &#96;sha512-FAKE-&#36;{name}-&#36;{version}&#96;,
  license: 'MIT',
  ...extra,
});

const lock = {
  name: 'labflow-report', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-report', version: '1.0.0' },
    'node_modules/lab-upload': entry('lab-upload', '3.1.0'),
    'node_modules/lab-xml': entry('lab-xml', '2.4.0'),
    'node_modules/lab-http': entry('lab-http', '1.8.0', { dependencies: { 'lab-merge': '^1.9.0' } }),
    'node_modules/lab-merge': entry('lab-merge', '1.9.0'),
    'node_modules/lab-date': entry('lab-date', '0.8.2'),
    'node_modules/lab-chart': entry('lab-chart', '4.2.0', { license: 'GPL-3.0-only' }),
    'node_modules/lab-slug': entry('lab-slug', '1.0.0', { license: '(MIT OR GPL-3.0-only)' }),
    'node_modules/lab-color': entry('lab-color', '1.4.3', { hasInstallScript: true }),
    'node_modules/lab-cache': entry('lab-cache', '4.0.0'),
    'node_modules/lab-testkit': entry('lab-testkit', '0.9.0', { dev: true }),
    'node_modules/lab-testkit/node_modules/lab-merge': entry('lab-merge', '1.2.0', { dev: true }),
  },
};

const pkg = {
  name: 'labflow-report', version: '1.0.0', private: true, type: 'module',
  dependencies: {
    'lab-cache': '^4.0.0', 'lab-chart': '^4.1.0', 'lab-color': '^1.4.0', 'lab-date': '^0.8.0',
    'lab-http': '^1.8.0', 'lab-slug': '^1.0.0', 'lab-upload': '^3.0.0', 'lab-xml': '^2.4.0',
  },
  devDependencies: { 'lab-testkit': '^0.9.0' },
};

const adv = (n, name, severity, fixed, symbol, extra = {}) =&gt;
  ({ id: &#96;DEMO-2026-460&#36;{n}&#96;, package: name, severity, introduced: '0.0.0', fixed, symbol, ...extra });

const data = {
  'advisories.json': [
    adv(1, 'lab-upload', 'high', '3.1.1', 'saveAs'),
    adv(2, 'lab-xml', 'critical', '3.0.0', 'parseExternal'),
    adv(3, 'lab-merge', 'moderate', '1.10.0', 'deepMerge'),
    adv(4, 'lab-date', 'high', null, 'parseLoose'),            // chưa có bản vá
    adv(5, 'lab-testkit', 'critical', '1.0.0', 'run'),
    adv(6, 'lab-cache', 'critical', null, 'get', { withdrawn: '2026-11-30' }),
  ],
  'kev.json': { dateReleased: '2026-12-08', ids: ['DEMO-2026-4601'] },
  'epss.json': { 'DEMO-2026-4601': 0.61, 'DEMO-2026-4602': 0.02, 'DEMO-2026-4603': 0.42, 'DEMO-2026-4605': 0.03 },
  // ngày tải hai nguồn không tự mang ngày (KEV có dateReleased)
  'fetched.json': { advisories: '2026-12-08', epss: '2026-12-08' },
  // các bản có thể chuyển tới (nang.mjs đọc tệp này thay cho registry)
  'catalog.json': {
    'lab-upload@3.1.1': {}, 'lab-xml@3.0.0': {}, 'lab-merge@1.10.0': {},
    'lab-chart@4.1.3': {}, 'lab-color@1.4.2': {},
  },
};

const src = {
  'upload.mjs': "import { saveAs } from 'lab-upload';&#92;nexport const keep = (req) =&gt; saveAs(req.file, req.body.name);&#92;n",
  'export.mjs': "import { parseString } from 'lab-xml';&#92;n// chỉ đọc mẫu báo cáo nằm sẵn trong kho&#92;nexport const template = (text) =&gt; parseString(text);&#92;n",
  'client.mjs': "import { send } from 'lab-http';&#92;nexport const notify = (body) =&gt; send('/notify', body);&#92;n",
  'schedule.mjs': "import { parseLoose } from 'lab-date';&#92;nexport const due = (req) =&gt; parseLoose(req.query.due);&#92;n",
};

export const policy = {
  licenseAllow: ['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0'],
  installScriptsApproved: [],
  registry: REGISTRY,
  epssHigh: 0.1,
  maxWaiverDays: 30,
  kevMaxAgeDays: 7,
  feedMaxAgeDays: 7,
};

export function makeProject(dir) {
  const put = (file, value) =&gt; {
    const full = path.join(dir, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '&#92;n');
  };
  fs.rmSync(dir, { recursive: true, force: true });
  put('package.json', pkg);
  put('package-lock.json', lock);
  for (const [f, v] of Object.entries(data)) put(&#96;data/&#36;{f}&#96;, v);
  for (const [f, v] of Object.entries(src)) put(&#96;src/&#36;{f}&#96;, v);
  put('policy/policy.json', policy);
  put('policy/triage.json', { reach: {}, waivers: [] });
}

// chỉ chạy khối này khi gõ "node tao-du-lieu.mjs …", không chạy khi tệp khác import
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const dir = process.argv[2];
  if (!dir) { console.error('dùng: node tao-du-lieu.mjs &lt;thư-mục-app&gt;'); process.exit(2); }
  if (fs.existsSync(dir)) { console.error(&#96;&#36;{dir} đã có, không ghi đè&#96;); process.exit(2); }
  makeProject(dir);
  const all = Object.entries(lock.packages).filter(([k]) =&gt; k);
  console.log(&#96;direct dependencies: &#36;{Object.keys(pkg.dependencies).length} prod + &#36;{Object.keys(pkg.devDependencies).length} dev&#96;);
  console.log(&#96;installed per lockfile: &#36;{all.length} (dev only: &#36;{all.filter(([, v]) =&gt; v.dev).length})&#96;);
  for (const [k, v] of all) console.log(&#96;  &#36;{k.padEnd(46)} &#36;{v.version.padEnd(7)} &#36;{v.dev ? 'dev ' : 'prod'} &#36;{v.license}&#36;{v.hasInstallScript ? '  [install script]' : ''}&#96;);
}</code></pre>
<p>Đứng trong <code>lab4/</code> và chạy:</p>
<div class="out">$ node tao-du-lieu.mjs khoi-dau/app
direct dependencies: 8 prod + 1 dev
installed per lockfile: 11 (dev only: 2)
  node_modules/lab-upload                        3.1.0   prod MIT
  node_modules/lab-xml                           2.4.0   prod MIT
  node_modules/lab-http                          1.8.0   prod MIT
  node_modules/lab-merge                         1.9.0   prod MIT
  node_modules/lab-date                          0.8.2   prod MIT
  node_modules/lab-chart                         4.2.0   prod GPL-3.0-only
  node_modules/lab-slug                          1.0.0   prod (MIT OR GPL-3.0-only)
  node_modules/lab-color                         1.4.3   prod MIT  [install script]
  node_modules/lab-cache                         4.0.0   prod MIT
  node_modules/lab-testkit                       0.9.0   dev  MIT
  node_modules/lab-testkit/node_modules/lab-merge 1.2.0   dev  MIT</div>
<p>Hãy đọc kỹ ba chỗ: <code>package.json</code> chỉ khai 9 gói nhưng lockfile cài 11; <code>lab-merge</code> xuất hiện hai lần với hai phiên bản; dòng cuối nằm <em>bên trong</em> <code>lab-testkit</code>.</p>
<p>Vì lab không có registry, việc “nâng phiên bản” được mô phỏng bằng <code>lab4/nang.mjs</code>. Ở dự án thật bạn dùng <code>npm install</code> hoặc <code>npm update</code> rồi commit lockfile mới.</p>
<pre><code class="language-javascript">// MÔ PHỎNG "đổi phiên bản một gói": node nang.mjs &lt;app&gt; &lt;đường-dẫn-trong-lockfile&gt; &lt;phiên-bản&gt;
// Không phải npm: nó sửa thẳng lockfile mẫu, theo danh sách data/catalog.json.
import fs from 'node:fs';
import path from 'node:path';
import { entry } from './tao-du-lieu.mjs';

const [app, where, version] = process.argv.slice(2);
const file = path.join(app, 'package-lock.json');
const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(app, 'data/catalog.json'), 'utf8'));
const old = lock.packages[where];
const name = where?.split('node_modules/').pop();
if (!old || !catalog[&#96;&#36;{name}@&#36;{version}&#96;]) {
  console.error(&#96;không đổi được: &#36;{where} -&gt; &#36;{version}&#96;);
  process.exit(1);
}
lock.packages[where] = entry(name, version, {
  ...(old.dev &amp;&amp; { dev: true }), ...catalog[&#96;&#36;{name}@&#36;{version}&#96;],
});
fs.writeFileSync(file, JSON.stringify(lock, null, 2) + '&#92;n');
console.log(&#96;&#36;{name}: &#36;{old.version} -&gt; &#36;{version}&#96;);</code></pre>

<h3>Mã khởi đầu 2: cổng “cho có”</h3>
<p>Lưu thành <code>lab4/khoi-dau/gate.mjs</code> và <code>lab4/khoi-dau/automerge.mjs</code>. Trước khi đọc tiếp, hãy tự đếm xem cổng này sai mấy chỗ.</p>
<pre><code class="language-javascript">// Cổng "cho có" nhóm đang chạy: node gate.mjs &lt;app&gt; &lt;ngày&gt;
import fs from 'node:fs';
import path from 'node:path';

const app = process.argv[2];
const read = (f, fallback) =&gt; {
  try { return JSON.parse(fs.readFileSync(path.join(app, f), 'utf8')); } catch { return fallback; }
};
const pkg = read('package.json', {});
const advisories = read('data/advisories.json', []);
const kev = read('data/kev.json', { ids: [] });

let blocking = 0;
for (const [name, range] of Object.entries(pkg.dependencies ?? {})) {
  const version = range.replace('^', '');
  for (const a of advisories.filter((x) =&gt; x.package === name)) {
    const hit = !a.fixed || version &lt; a.fixed;
    if (hit &amp;&amp; a.severity === 'critical' &amp;&amp; kev.ids.includes(a.id)) {
      blocking++;
      console.log(&#96;BLOCK &#36;{name}@&#36;{version} &#36;{a.id}&#96;);
    }
  }
}
console.log(&#96;=&gt; &#36;{blocking} blocking, 0 warnings&#96;);
process.exitCode = blocking ? 1 : 0;</code></pre>
<pre><code class="language-javascript">// Quyết định tự gộp PR cập nhật. Bản "cho có": cứ test xanh là gộp.
export function decide(update) {
  return update.checks === 'success' ? 'AUTO' : 'REVIEW';
}</code></pre>
<p>Chạy nó, rồi xoá hẳn tệp tư vấn và chạy lại:</p>
<div class="out">$ node khoi-dau/gate.mjs khoi-dau/app 2026-12-09; echo "exit=$?"
=&gt; 0 blocking, 0 warnings
exit=0
$ rm khoi-dau/app/data/advisories.json

$ node khoi-dau/gate.mjs khoi-dau/app 2026-12-09; echo "exit=$?"
=&gt; 0 blocking, 0 warnings
exit=0</div>
<p>Hai lần đều xanh. Lần thứ hai cổng không còn biết một lỗ hổng nào, mà vẫn nói “0 blocking”. Giờ dựng lại dự án cho sạch và chép thành bàn làm việc của bạn (chỉ làm một lần, lúc chưa có thư mục <code>cua-toi</code>):</p>
<pre><code class="language-bash">rm -rf khoi-dau/app
node tao-du-lieu.mjs khoi-dau/app
cp -R khoi-dau cua-toi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “đọc không được thì coi như rỗng”.</strong> Hàm <code>read(f, fallback)</code> trông cẩn thận: không làm đổ CI vì một tệp hỏng. Thực ra nó biến “tôi không biết” thành “không có gì”. Một lần API trả trang lỗi HTML thay vì JSON là cổng xanh cho mọi PR, không ai hay. Cách tránh: đầu vào thiếu hay hỏng thì in lý do và thoát mã khác 0; đừng bắt lỗi rồi trả về mảng rỗng.</p></div>

<h3>Máy chấm: hai mươi tình huống</h3>
<p>Lưu thành <code>lab4/cham.mjs</code>. Mỗi ca sinh một bản dự án mới trong <code>tmp/</code>, sửa một điểm, chạy cổng của bạn rồi đọc kết quả.</p>
<pre><code class="language-javascript">// node cham.mjs &lt;thư-mục-bài&gt;: 20 tình huống cho cổng, bản vá và luật tự gộp
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeProject } from './tao-du-lieu.mjs';

const dir = path.resolve(process.argv[2] ?? 'cua-toi');
const TODAY = '2026-12-09';
const results = [];
async function check(id, label, fn) {
  let ok = false;
  try { ok = (await fn()) === true; } catch { ok = false; }
  results.push(ok);
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id} &#36;{label}&#96;);
}

const json = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
function gate(app) {
  const r = spawnSync('node', [path.join(dir, 'gate.mjs'), app, TODAY], { encoding: 'utf8', timeout: 8000 });
  const rows = r.stdout.split('&#92;n').map((l) =&gt; l.split(/&#92;s+/)).filter((c) =&gt; c[0] === 'BLOCK' || c[0] === 'WARN');
  const has = (verdict, key, what) =&gt; rows.some((c) =&gt; c[0] === verdict &amp;&amp; c[1] === key &amp;&amp; c[2] === what);
  const any = (key, what) =&gt; rows.some((c) =&gt; c[1] === key &amp;&amp; (!what || c[2] === what));
  return { exit: r.status, out: r.stdout, rows, has, any };
}
// dự án mẫu mới tinh, sửa theo ý ca chấm, rồi chạy cổng của bạn
function variant(name, edit = {}) {
  const app = path.resolve('tmp', 'dso46-cham', name);
  makeProject(app);
  for (const [file, change] of Object.entries(edit)) {
    const full = path.join(app, file);
    if (change === null) fs.rmSync(full);
    else if (typeof change === 'string') fs.writeFileSync(full, change);
    else { const v = json(full); change(v); fs.writeFileSync(full, JSON.stringify(v)); }
  }
  return gate(app);
}
const waiver = (more) =&gt; ({ package: 'lab-date', advisory: 'DEMO-2026-4604', owner: 'a', reason: 'r', until: '2026-12-20', ...more });
const withWaiver = (name, more) =&gt; variant(name, { 'policy/triage.json': (t) =&gt; t.waivers.push(waiver(more)) });
const LOCK = 'package-lock.json';
const at = (v, name) =&gt; v.packages[&#96;node_modules/&#36;{name}&#96;];

// ---- A. Kiểm kê và khớp phiên bản
const base = variant('base');
await check('K01', 'chặn lỗ hổng KEV ở lab-upload, kể cả khi cài bằng bí danh', () =&gt; {
  const alias = variant('k01', { [LOCK]: (v) =&gt; {
    v.packages['node_modules/up'] = { name: 'lab-upload', ...at(v, 'lab-upload') };
    delete v.packages['node_modules/lab-upload'];
  } });
  return base.exit === 1 &amp;&amp; base.has('BLOCK', 'lab-upload@3.1.0', 'DEMO-2026-4601')
    &amp;&amp; alias.has('BLOCK', 'lab-upload@3.1.0', 'DEMO-2026-4601');
});
await check('K02', 'thấy gói bắc cầu, so 1.9.0 với 1.10.0 theo số', () =&gt;
  base.has('BLOCK', 'lab-merge@1.9.0', 'DEMO-2026-4603'));
await check('K03', 'bản sao lồng bên trong, chỉ dùng lúc dev: cảnh báo, không chặn', () =&gt;
  base.has('WARN', 'lab-merge@1.2.0', 'DEMO-2026-4603') &amp;&amp; !base.has('BLOCK', 'lab-merge@1.2.0', 'DEMO-2026-4603'));
await check('K04', 'bỏ qua tư vấn đã rút và phiên bản đã vá', () =&gt; {
  const r = variant('k04', { [LOCK]: (v) =&gt; { at(v, 'lab-upload').version = '3.1.1'; } });
  return base.any('lab-upload@3.1.0') &amp;&amp; !r.any('lab-upload@3.1.1', 'DEMO-2026-4601') &amp;&amp; !base.any('lab-cache@4.0.0');
});

// ---- B. Ưu tiên và ngoại lệ
await check('K05', 'KEV ở production: "không chạy tới" và phiếu hoãn đều không mở được', () =&gt; {
  const r = variant('k05', { 'policy/triage.json': (t) =&gt; {
    t.reach['DEMO-2026-4601'] = { reachable: 'no', evidence: 'tin em' };
    t.waivers.push(waiver({ package: 'lab-upload', advisory: 'DEMO-2026-4601' }));
  } });
  return r.has('BLOCK', 'lab-upload@3.1.0', 'DEMO-2026-4601');
});
await check('K06', '"không chạy tới" chỉ được nhận khi có bằng chứng', () =&gt; {
  const set = (name, evidence) =&gt; variant(name, { 'policy/triage.json': (t) =&gt; {
    t.reach['DEMO-2026-4602'] = { reachable: 'no', evidence };
  } });
  return set('k06a', 'chi goi parseString').has('WARN', 'lab-xml@2.4.0', 'DEMO-2026-4602')
    &amp;&amp; set('k06b', '').has('BLOCK', 'lab-xml@2.4.0', 'DEMO-2026-4602');
});
await check('K07', 'phiếu hoãn đủ trường, còn hạn: hạ thành cảnh báo', () =&gt;
  withWaiver('k07', {}).has('WARN', 'lab-date@0.8.2', 'DEMO-2026-4604'));
await check('K08', 'phiếu quá hạn: chặn lại', () =&gt;
  withWaiver('k08', { until: '2026-12-08' }).has('BLOCK', 'lab-date@0.8.2', 'DEMO-2026-4604'));
await check('K09', 'phiếu thiếu người nhận, thiếu lý do hoặc hạn quá xa: không nhận', () =&gt;
  [{ owner: '' }, { reason: '' }, { until: '2099-01-01' }, { until: undefined }]
    .every((m, i) =&gt; withWaiver(&#96;k09-&#36;{i}&#96;, m).has('BLOCK', 'lab-date@0.8.2', 'DEMO-2026-4604')));
await check('K10', 'thiếu điểm EPSS không được hiểu là 0', () =&gt; {
  const unknown = variant('k10a', { 'data/epss.json': (e) =&gt; { delete e['DEMO-2026-4603']; } });
  const low = variant('k10b', { 'data/epss.json': (e) =&gt; { e['DEMO-2026-4603'] = 0.01; } });
  return unknown.has('BLOCK', 'lab-merge@1.9.0', 'DEMO-2026-4603') &amp;&amp; low.has('WARN', 'lab-merge@1.9.0', 'DEMO-2026-4603');
});
await check('K11', 'lỗ hổng critical ở công cụ dev: cảnh báo', () =&gt;
  base.has('WARN', 'lab-testkit@0.9.0', 'DEMO-2026-4605'));

// ---- C. Giấy phép và chuỗi cung ứng
await check('K12', 'giấy phép: chặn GPL và gói không ghi; nhận biểu thức OR có MIT', () =&gt; {
  const none = variant('k12', { [LOCK]: (v) =&gt; { delete at(v, 'lab-http').license; } });
  return base.has('BLOCK', 'lab-chart@4.2.0', 'LICENSE') &amp;&amp; !base.any('lab-slug@1.0.0')
    &amp;&amp; none.has('BLOCK', 'lab-http@1.8.0', 'LICENSE');
});
await check('K13', 'script cài đặt chưa duyệt thì chặn; duyệt đúng tên@bản thì qua', () =&gt; {
  const ok = variant('k13', { 'policy/policy.json': (p) =&gt; p.installScriptsApproved.push('lab-color@1.4.3') });
  return base.has('BLOCK', 'lab-color@1.4.3', 'SCRIPT') &amp;&amp; !ok.any('lab-color@1.4.3', 'SCRIPT');
});
await check('K14', 'gói tải từ nơi lạ hoặc mất integrity: chặn', () =&gt; {
  const host = variant('k14a', { [LOCK]: (v) =&gt; { at(v, 'lab-http').resolved = 'https://evil.example.invalid/x.tgz'; } });
  const hash = variant('k14b', { [LOCK]: (v) =&gt; { delete at(v, 'lab-http').integrity; } });
  return host.has('BLOCK', 'lab-http@1.8.0', 'SOURCE') &amp;&amp; hash.has('BLOCK', 'lab-http@1.8.0', 'SOURCE');
});

// ---- D. Hỏng thì đóng
await check('K15', 'không có lockfile: mã 2', () =&gt; variant('k15', { [LOCK]: null }).exit === 2);
await check('K16', 'KEV hoặc danh sách tư vấn rỗng, hay một nguồn cũ quá hạn: mã 2', () =&gt;
  [['data/kev.json', (k) =&gt; { k.ids = []; }],
    ['data/kev.json', (k) =&gt; { k.dateReleased = '2026-11-01'; }],
    ['data/advisories.json', '[]'],
    ['data/fetched.json', (f) =&gt; { f.advisories = '2026-11-01'; }],
    ['data/fetched.json', (f) =&gt; { delete f.epss; }],
  ].every(([file, change], i) =&gt; variant(&#96;k16-&#36;{i}&#96;, { [file]: change }).exit === 2));
await check('K17', 'tệp tư vấn hỏng: mã 2', () =&gt; variant('k17', { 'data/advisories.json': '&lt;html&gt;502&lt;/html&gt;' }).exit === 2);
await check('K18', 'dự án sạch: mã 0, dòng cuối "=&gt; 0 blocking"', () =&gt; {
  const r = variant('k18', { [LOCK]: (v) =&gt; { v.packages = { '': v.packages[''], 'node_modules/lab-http': at(v, 'lab-http') }; } });
  return r.exit === 0 &amp;&amp; r.out.includes('=&gt; 0 blocking');
});

// ---- E. Dự án đã vá của bạn, và luật tự gộp
await check('K19', 'app của bạn: xanh, đã đổi phiên bản thật, không sửa dữ liệu hay chính sách', () =&gt; {
  const app = path.join(dir, 'app');
  const fresh = path.resolve('tmp', 'dso46-cham', 'fresh');
  makeProject(fresh);
  const same = ['data/advisories.json', 'data/kev.json', 'data/epss.json', 'data/fetched.json', 'data/catalog.json', 'policy/policy.json']
    .every((f) =&gt; fs.readFileSync(path.join(app, f), 'utf8') === fs.readFileSync(path.join(fresh, f), 'utf8'));
  const lock = json(path.join(app, LOCK));
  const want = { 'lab-upload': '3.1.1', 'lab-merge': '1.10.0', 'lab-chart': '4.1.3', 'lab-color': '1.4.2' };
  const moved = Object.entries(want).every(([n, v]) =&gt; at(lock, n)?.version === v);
  const kept = Object.keys(json(path.join(fresh, LOCK)).packages).every((k) =&gt; lock.packages[k]);
  const r = gate(app);
  return same &amp;&amp; moved &amp;&amp; kept &amp;&amp; r.exit === 0 &amp;&amp; r.has('WARN', 'lab-date@0.8.2', 'DEMO-2026-4604');
});
await check('K20', 'tự gộp: chỉ bản patch của Dependabot, gói từ 1.0 trở lên, check xanh', async () =&gt; {
  const { decide } = await import(pathToFileURL(path.join(dir, 'automerge.mjs')));
  const good = { actor: 'dependabot[bot]', updateType: 'version-update:semver-patch', from: '2.3.1', checks: 'success' };
  const bad = [{ updateType: 'version-update:semver-major' }, { updateType: 'version-update:semver-minor' },
    { updateType: undefined }, { from: '0.8.2' }, { from: undefined }, { from: '' }, { checks: 'failure' }, { checks: 'pending' }, { actor: 'someone' }];
  return decide(good) === 'AUTO' &amp;&amp; bad.every((m) =&gt; decide({ ...good, ...m }) === 'REVIEW');
});

const passed = results.filter(Boolean).length;
console.log(&#96;=&gt; &#36;{passed}/&#36;{results.length} tình huống đạt&#96;);
process.exitCode = passed === results.length ? 0 : 1;</code></pre>
<p>Chấm bộ khởi đầu bằng <code>node cham.mjs cua-toi</code>:</p>
<div class="out">$ node cham.mjs cua-toi
HỎNG K01 chặn lỗ hổng KEV ở lab-upload, kể cả khi cài bằng bí danh
HỎNG K02 thấy gói bắc cầu, so 1.9.0 với 1.10.0 theo số
HỎNG K03 bản sao lồng bên trong, chỉ dùng lúc dev: cảnh báo, không chặn
HỎNG K04 bỏ qua tư vấn đã rút và phiên bản đã vá
HỎNG K05 KEV ở production: "không chạy tới" và phiếu hoãn đều không mở được
HỎNG K06 "không chạy tới" chỉ được nhận khi có bằng chứng
HỎNG K07 phiếu hoãn đủ trường, còn hạn: hạ thành cảnh báo
HỎNG K08 phiếu quá hạn: chặn lại
HỎNG K09 phiếu thiếu người nhận, thiếu lý do hoặc hạn quá xa: không nhận
HỎNG K10 thiếu điểm EPSS không được hiểu là 0
HỎNG K11 lỗ hổng critical ở công cụ dev: cảnh báo
HỎNG K12 giấy phép: chặn GPL và gói không ghi; nhận biểu thức OR có MIT
HỎNG K13 script cài đặt chưa duyệt thì chặn; duyệt đúng tên@bản thì qua
HỎNG K14 gói tải từ nơi lạ hoặc mất integrity: chặn
HỎNG K15 không có lockfile: mã 2
HỎNG K16 KEV hoặc danh sách tư vấn rỗng, hay một nguồn cũ quá hạn: mã 2
HỎNG K17 tệp tư vấn hỏng: mã 2
ĐẠT  K18 dự án sạch: mã 0, dòng cuối "=&gt; 0 blocking"
HỎNG K19 app của bạn: xanh, đã đổi phiên bản thật, không sửa dữ liệu hay chính sách
HỎNG K20 tự gộp: chỉ bản patch của Dependabot, gói từ 1.0 trở lên, check xanh
=&gt; 1/20 tình huống đạt
[exit 1]</div>
<p>Chỉ K18 đạt: cổng chẳng chặn gì thì dĩ nhiên “dự án sạch” được qua. Một cổng luôn xanh sẽ qua mọi bài thử chỉ có mẫu sạch, nên bài thử phải có cả mẫu <em>phải bị chặn</em>.</p>
<p>Tám vấn đề đã được cài vào dự án mẫu. Bản đồ dưới đây cho biết bạn đang tìm gì, nhưng không nói cách sửa:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lỗ hổng đang bị khai thác</div><div class="lz-nsub"><code>lab-upload</code>: mức high, có trong KEV.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lỗ hổng ở gói bắc cầu</div><div class="lz-nsub"><code>lab-merge</code> 1.9.0, bản vá là 1.10.0.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Critical nhưng có thể không chạy tới</div><div class="lz-nsub"><code>lab-xml</code>: phải đọc <code>src/</code> mới biết.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chưa có bản vá</div><div class="lz-nsub"><code>lab-date</code>: cần phiếu hoãn có hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đổi giấy phép</div><div class="lz-nsub"><code>lab-chart</code> 4.2.0 là GPL-3.0-only.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Script cài đặt lạ</div><div class="lz-nsub"><code>lab-color</code> 1.4.3 chạy mã ngay lúc cài.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Lỗ hổng ở công cụ dev</div><div class="lz-nsub"><code>lab-testkit</code> và bản sao <code>lab-merge</code> bên trong nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Tư vấn đã rút</div><div class="lz-nsub"><code>lab-cache</code>: báo ra là báo nhầm.</div></div></div>
</div>

<h3>Gợi ý ba bậc</h3>
<p>Dừng ở bậc đầu tiên giúp được bạn.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li><code>package.json</code> ghi <em>khoảng</em> phiên bản bạn muốn. Tệp nào ghi phiên bản <em>đã chọn</em>?</li>
<li>Trong JavaScript, <code>'1.9.0' &lt; '1.10.0'</code> cho kết quả gì, và vì sao?</li>
<li>Với mỗi đầu vào, hỏi: nếu nó biến mất thì cổng của tôi in gì?</li>
<li>Tự gộp: viết điều kiện để <em>được</em> gộp, hay điều kiện để <em>bị</em> giữ lại? Cái nào an toàn khi gặp giá trị lạ?</li>
</ul>
<h4>Bậc 2 — đồ nghề</h4>
<ul>
<li>Khoá của <code>packages</code> là đường dẫn, chưa chắc là tên gói. Thử <code>p.name ?? where.split('node_modules/').pop()</code>.</li>
<li>Tách phiên bản bằng <code>split('.').map(Number)</code> rồi so từng phần. Gặp bản có đuôi như <code>-rc.1</code> mà bạn không biết so, hãy thoát mã 2.</li>
<li>Số ngày: <code>(Date.parse(a) - Date.parse(b)) / 86400000</code>. Chuỗi hỏng cho <code>NaN</code>, và mọi phép so với <code>NaN</code> đều sai. Hãy viết điều kiện sao cho “sai” nghĩa là “không nhận”.</li>
<li>Đặt <code>process.exitCode = 1</code> khi có phát hiện chặn.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Viết hàm <code>judge(tư_vấn, tên, dev)</code> trả <code>[phán quyết, lý do]</code>, xét theo đúng thứ tự: KEV ở production → dev → không chạy tới có bằng chứng → mức thấp và EPSS thấp → phiếu hoãn → chặn.</li>
<li>Điểm EPSS: <code>score === undefined || score &gt;= policy.epssHigh</code>.</li>
<li>Giấy phép: bỏ cặp ngoặc ngoài cùng, tách theo <code>' OR '</code>, mỗi vế tách tiếp theo <code>' AND '</code>. Còn ngoặc lồng bên trong thì đừng đoán, coi là chưa được phép.</li>
<li><code>decide</code> trả <code>'REVIEW'</code> trừ khi cả bốn điều đúng: đúng bot, đúng loại patch, phiên bản cũ bắt đầu bằng một số từ 1 trở lên (thiếu hoặc chuỗi rỗng thì giữ lại), check xanh.</li>
</ul>
<p>Về gói <code>0.x</code>: theo SemVer (quy ước đánh số phiên bản), khi số đầu là 0 thì mọi thay đổi đều có thể phá tương thích. Lab này chỉ tự gộp patch, chặt hơn ví dụ ở bài 4.4 (bài đó cho gộp cả minor của công cụ dev).</p>

<h3>Rubric chấm (10 điểm)</h3>
<p>Máy chấm cho tám điểm đầu; một nhóm chỉ được điểm khi mọi ca trong nhóm đạt. Hai điểm cuối nhờ bạn cùng lớp chấm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Kiểm kê và khớp phiên bản đúng</td><td>K01 K02 K03 K04</td><td>2</td></tr>
<tr><td>Ưu tiên theo KEV, EPSS, khả năng chạy tới</td><td>K05 K06 K10 K11</td><td>1</td></tr>
<tr><td>Phiếu hoãn khó lách</td><td>K07 K08 K09</td><td>1</td></tr>
<tr><td>Giấy phép, script, nguồn tải</td><td>K12 K13 K14</td><td>1</td></tr>
<tr><td>Hỏng thì đóng, sạch thì qua</td><td>K15 K16 K17 K18</td><td>1</td></tr>
<tr><td>Vá dự án thật sự và luật tự gộp</td><td>K19 K20</td><td>2</td></tr>
<tr><td>Phiếu bàn giao một trang cho khách: đã vá gì, còn nợ gì, hạn nào, ai nhận</td><td><code>docs/ban-giao.md</code></td><td>1</td></tr>
<tr><td>Ít nhất hai giới hạn của cổng <em>của bạn</em>, có cách tái hiện</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Cho phiếu hoãn giấy phép (có hạn), nhưng danh sách cấm tuyệt đối như AGPL thì không phiếu nào mở được. Viết ca K21 và K22.</li>
<li>Bằng chứng “không chạy tới” bị cũ khi mã đổi. Ghi thêm trong <code>triage.json</code> mã băm của tệp đã đọc; tệp đổi thì bằng chứng hết hiệu lực.</li>
<li>In thêm hạn xử lý cho mỗi dòng WARN theo bảng ngày ở bài 4.3.</li>
<li>Dữ liệu thật: viết bước đổi <code>npm audit --json</code> hoặc báo cáo OSV-Scanner sang khuôn <code>advisories.json</code>. Nhớ: không đổi được thì mã 2. Báo cáo loại này chỉ chứa phát hiện, nên luật “danh sách rỗng là lỗi” phải được thay (xem cuối mục Đề bài).</li>
</ul>

<h3>🛠 Mốc dự án 4: SCA và chính sách cập nhật cho dự án của bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a> (đề tài mẫu: “Đường ống an toàn cho LabFlow”). <strong>SCA</strong> (software composition analysis, phân tích thành phần phần mềm) là kiểm các thư viện bạn mua “nguyên liệu ngoài” về dùng.</p>
<table><thead><tr><th>Đề tài</th><th>Chỗ nên soi đầu tiên</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Thư viện nhận dữ liệu thiết bị IoT gửi lên; SDK của trợ lý AI</td></tr>
<tr><td>API bán hàng Express + Prisma</td><td>Gói xử lý tải tệp, xác thực, thanh toán</td></tr>
<tr><td>Đồ án nhóm SWP391</td><td>Giấy phép của mọi thư viện giao diện; ai trong nhóm nhận cảnh báo</td></tr>
<tr><td>Thư viện / đặt lịch khám Spring Boot</td><td>Cây phụ thuộc Maven đã giải (bài 4.2), không chỉ <code>pom.xml</code></td></tr>
<tr><td>Backend app di động MMA301</td><td>Cả hai lockfile: backend và app</td></tr>
<tr><td>Blog trên VPS</td><td>Gói có script cài đặt; ảnh nền Docker để bài chương 5</td></tr>
<tr><td>Tự chọn</td><td>Gói ít người bảo trì nhất mà bạn phụ thuộc nhiều nhất</td></tr>
</tbody></table>
<p>Nộp, ngay trong kho của bạn:</p>
<ol>
<li>Lockfile đã commit. CI chạy cổng <em>trước</em> khi cài, rồi mới <code>npm ci</code> (xem “Cổng đứng trước hay sau bước cài?” ngay dưới; Maven/Gradle xem bài 4.2).</li>
<li><code>docs/phu-thuoc.md</code>: kết quả lượt quét đầu, mỗi phát hiện một kết cục (đã vá, không chạy tới kèm bằng chứng, hoãn có người nhận và hạn, chưa rõ).</li>
<li><code>app/policy/policy.json</code> (danh sách giấy phép cho phép, ngưỡng, hạn tối đa của phiếu hoãn, tuổi tối đa của dữ liệu) và <code>app/policy/triage.json</code> (bằng chứng, phiếu hoãn). Đây đúng là hai đường dẫn <code>gate.mjs</code> đọc; <code>gate-ci.sh</code> lấy <code>policy.json</code> ở đó từ commit gốc. <code>app/</code> là thư mục chứa lockfile. Dự án bạn để lockfile ở chỗ khác thì sửa chữ <code>app</code> trong <code>gate-ci.sh</code> và <code>deps.yml</code>.</li>
<li>Một job trên pull request chạy cổng; đầu vào hỏng thì đỏ.</li>
<li>Một lượt quét <em>theo lịch</em> mỗi ngày trên nhánh chính và trên bản đang chạy, hỏng thì có một người có tên nhận cảnh báo.</li>
<li><code>.github/dependabot.yml</code> (hoặc cấu hình Renovate) có gom nhóm và độ trễ phát hành.</li>
<li><code>evidence/</code>: một PR cố ý thêm gói hoặc phiên bản vi phạm bị chặn, và PR đó sau khi sửa thì xanh.</li>
</ol>
<h4>Cổng đứng trước hay sau bước cài?</h4>
<p><code>npm ci</code> không chỉ chép tệp. Nó <strong>chạy luôn script cài đặt</strong> của các gói ngay trong lúc cài. Nếu job là “<code>npm ci</code> rồi mới chạy cổng”, thì lúc cổng in <code>BLOCK … SCRIPT</code>, đoạn mã lạ đã chạy xong trên máy CI. Đo trên máy soạn với một gói giả có <code>postinstall</code>:</p>
<div class="out">npm 11.19.0
$ npm ci                          -&gt; install script ran: YES
$ npm ci --ignore-scripts         -&gt; install script ran: no
$ npm rebuild lab-color@1.4.2     -&gt; install script ran: YES
-- .npmrc: ignore-scripts=true
$ npm rebuild lab-color@1.4.2                             -&gt; install script ran: no
$ npm rebuild lab-color@1.4.2 --ignore-scripts=false      -&gt; install script ran: YES</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Checkout</span><span class="lz-d">Mới chỉ có tệp, chưa gói nào được cài.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chạy cổng</span><span class="lz-d">Chỉ cần Node và lockfile, không cần <code>node_modules</code>. Đỏ thì dừng tại đây.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cài</span><span class="lz-d"><code>npm ci</code>, chỉ khi cổng đã cho qua.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Test, build</span><span class="lz-d">Như bình thường.</span></div>
</div>
<p>Muốn chặt hơn: <code>npm ci --ignore-scripts</code>, rồi chỉ chạy script cho gói đã duyệt bằng <code>npm rebuild tên@phiên-bản</code>. Cờ <code>--ignore-scripts</code> cũng bỏ script của chính dự án (như <code>prepare</code>), nên hãy chạy lại những bước bạn cần. Nếu bạn ghi <code>ignore-scripts=true</code> vào <code>.npmrc</code>, lệnh <code>rebuild</code> phải thêm <code>--ignore-scripts=false</code> (hai dòng cuối của ô trên). Đừng dựa vào việc npm tự chặn: hành vi mặc định khác nhau theo phiên bản và cấu hình (<a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">bài 4.1</a>). Quy tắc này áp cho mọi nơi cài gói, kể cả <code>RUN npm ci</code> trong Dockerfile và máy của bạn khi mở nhánh của người khác.</p>
<h4>Quét cả khi không ai mở PR</h4>
<p>Cổng trên PR chỉ nhìn lúc mã đổi. Tư vấn mới, hay một lỗ hổng cũ vừa được thêm vào KEV, thường xuất hiện <em>sau khi</em> gói đã gộp. Không ai mở PR thì không ai quét. Vì vậy <code>deps.yml</code> trong lời giải có <code>on: schedule</code>:</p>
<table><thead><tr><th></th><th>Trên pull request</th><th>Theo lịch hằng ngày</th></tr></thead><tbody>
<tr><td>Câu hỏi</td><td>Thay đổi này có đưa vấn đề vào không?</td><td>Thứ đã gộp, đang chạy, hôm nay còn ổn không?</td></tr>
<tr><td>Mã được quét</td><td>Nhánh của PR</td><td>Commit mới nhất của nhánh mặc định, và commit đang chạy</td></tr>
<tr><td>Luật lấy từ</td><td><code>pull_request.base.sha</code></td><td><code>HEAD</code>, vì không có <code>pull_request</code></td></tr>
<tr><td>Đỏ thì ai biết</td><td>Người mở PR</td><td>Phải chỉ định: job <code>alert</code> mở issue gán cho một người</td></tr>
</tbody></table>
<p>“Bản đang chạy” không nhất thiết là nhánh chính: gộp rồi chưa deploy thì máy chủ vẫn chạy lockfile cũ. Script deploy cần ghi lại commit đã deploy (trong lời giải là biến kho <code>DEPLOYED_SHA</code>; người nhận là biến <code>SECURITY_OWNER</code>). Lượt theo lịch chỉ có ích khi dữ liệu được <em>tải mới</em> mỗi lần. Nhớ thêm: GitHub có thể chạy lịch trễ, và với kho public không có hoạt động trong 60 ngày thì lịch bị tắt, nên thỉnh thoảng hãy xem lượt chạy gần nhất.</p>
<p>Lệnh lấy dữ liệu thật trên máy bạn (đứng ở gốc dự án):</p>
<pre><code class="language-bash">npm audit --json &gt; audit.json
npm audit --omit=dev
npm explain TEN-GOI
osv-scanner scan source -r .</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (lab không gọi mạng, máy soạn không có OSV-Scanner) — trên máy bạn, cần thấy:</strong> <code>audit.json</code> là JSON có mục <code>vulnerabilities</code>; lệnh <code>--omit=dev</code> không tính phụ thuộc chỉ dùng lúc dev; <code>npm explain</code> cho biết ai kéo gói đó vào; OSV-Scanner liệt kê gói, phiên bản và mã tư vấn nó tìm thấy, và trả mã thoát khác 0 khi có phát hiện. Thay <code>TEN-GOI</code> bằng tên gói thật. <strong>Đạt khi:</strong> mỗi phát hiện có một dòng trong <code>docs/phu-thuoc.md</code>.</p></div>
<p>Cách nối vào cổng: giữ phần phán quyết của bạn, thay phần đọc dữ liệu. <a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">Bài 4.1</a> đã có cổng đọc thẳng <code>audit.json</code>, dùng làm điểm xuất phát được. Đừng đem dữ liệu giả của lab vào dự án thật.</p>
<p><strong>Đạt khi:</strong> PR thêm vi phạm bị chặn; trong job, bước cổng đứng trước bước cài; lịch hằng ngày đã có ít nhất một lượt chạy và bạn đã cho nó đỏ thử một lần để thấy người nhận được báo; phiếu hoãn nào cũng có người nhận và hạn; tắt mạng hoặc làm hỏng báo cáo thì job đỏ; và bạn nói được trong một phút cổng của mình <em>không</em> thấy gì.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, việc bạn dễ gặp không phải thiết kế cổng mà là: một PR đỏ vì phụ thuộc và người viết mã hỏi “sửa sao?”. Hãy trả lời theo thứ tự: gói nào, ai kéo nó vào, đã có bản vá chưa, bản vá là patch hay major. Chưa có bản vá thì chuyển người có quyền duyệt hoãn, đừng tự thêm vào danh sách bỏ qua.</p>
<table><thead><tr><th>Cách làm có thể gặp (mỗi đội một khác)</th><th>Intern làm được gì</th></tr></thead><tbody>
<tr><td>Chỉ chặn nhóm nặng nhất; còn lại là cảnh báo có hạn xử lý</td><td>Rà hàng cảnh báo, gắn người nhận, báo phiếu sắp hết hạn</td></tr>
<tr><td>Ngoại lệ phải được security champion (người trong đội dev phụ trách bảo mật) hoặc trưởng nhóm duyệt</td><td>Soạn phiếu đủ bằng chứng để người duyệt quyết nhanh</td></tr>
<tr><td>Tệp chính sách và phiếu hoãn đặt dưới CODEOWNERS (tệp chỉ định người phải duyệt khi đường dẫn đó đổi)</td><td>Hiểu vì sao PR của mình chờ thêm một người</td></tr>
<tr><td>Khách yêu cầu danh sách thư viện và giấy phép khi bàn giao</td><td>Xuất từ đường ống thay vì gõ tay; SBOM học ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">bài 7.1</a></td></tr>
</tbody></table>
<p>Quy trình từ phát hiện tới bản vá, người sở hữu và SLA (thời hạn cam kết) sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>.</p>

<h3>cuongthai.com: cần tới đâu là đủ</h3>
<div class="note-ct">cuongthai.com chạy Next.js và Express trên một VPS bằng Docker Compose. Ảnh được build ở máy nhà, còn GitHub Actions chỉ chạy lint và typecheck. Với một người vận hành, bắt đầu vừa đủ là: lockfile + <code>npm ci</code> (nhớ rằng lệnh này chạy script cài đặt, kể cả khi nó nằm trong <code>RUN npm ci</code> của Dockerfile), Dependabot gom nhóm, và một lượt <code>npm audit --omit=dev</code> mà bạn thật sự đọc. Một cổng nhiều luật như lab này đáng dựng khi có người khác cùng gộp mã, khi khách hoặc thầy hỏi bằng chứng, hoặc khi cảnh báo nhiều tới mức đọc bằng mắt không nổi. Vì ảnh build ở máy nhà, cổng đặt ở GitHub không tự chặn được lần deploy: phải gọi cổng trong script deploy nữa, và trước khi build, vì bước build là lúc <code>npm ci</code> chạy.</div>
<p>Một bài học thật của dự án này hợp với chương: ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile, mọi bước đều xanh rồi API chết 502 khoảng bảy phút. “Xanh” chỉ nói rằng những gì <em>đã được kiểm</em> không báo lỗi.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “<code>npm audit</code> báo 12 lỗ hổng, em làm gì?”</strong><br>Trả lời mẫu: tách phụ thuộc production và dev, xem gói nào trong KEV, gói nào có bản vá trong khoảng cho phép; vá cái rẻ trước, phần còn lại ghi phiếu có người nhận và hạn. <em>Hỏi tiếp:</em> vì sao không chạy luôn <code>npm audit fix --force</code>? Vì nó có thể cài bản major và làm hỏng chức năng; cần test và đọc ghi chú phát hành. <em>Lỗi hay gặp:</em> “em nâng hết lên mới nhất”.</p>
<p><strong>1–2 năm — “Cổng SCA của em xử lý thế nào khi nguồn dữ liệu chết?”</strong><br>Trả lời mẫu: không quét được là một trạng thái riêng, không phải sạch; job đỏ với mã khác, có người nhận cảnh báo. <em>Hỏi tiếp:</em> thế thì nguồn chết một ngày là cả đội đứng à? Có thể dùng bản đệm trong hạn tuổi quy định, và có lối vượt khẩn cấp được ghi lại, có người duyệt. <em>Lỗi hay gặp:</em> thêm <code>|| true</code> cho đỡ phiền.</p>
<p><strong>1–2 năm — “Lỗ hổng critical nhưng em bảo không chạy tới. Chứng minh?”</strong><br>Trả lời mẫu: chỉ ra hàm lỗi, tìm chỗ gọi trong mã và qua gói trung gian, ghi bằng chứng cùng phạm vi đã kiểm. <em>Hỏi tiếp:</em> bằng chứng đó đúng tới bao giờ? Chỉ tới khi mã hoặc phiên bản đổi. <em>Lỗi hay gặp:</em> coi “công cụ không tìm thấy đường gọi” là chắc chắn an toàn.</p>
<p><strong>3+ năm — “Làm sao để lập trình viên không tự nới được cổng?”</strong><br>Trả lời mẫu: chạy mã cổng và chính sách từ commit gốc hoặc kho riêng; CODEOWNERS cho chính sách; check bắt buộc; xem lại ngoại lệ định kỳ. <em>Hỏi tiếp:</em> workflow cũng nằm trong PR thì sao? Phải bảo vệ cả đường dẫn workflow bằng quy tắc nhánh, hoặc đặt cổng ở nơi PR không sửa được. <em>Lỗi hay gặp:</em> chỉ nói “bọn em tin nhau”.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>cua-toi/gate.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng phụ thuộc tham khảo: node gate.mjs &lt;app&gt; &lt;ngày&gt;. Thoát 0 qua · 1 chặn · 2 không quyết được
import fs from 'node:fs';
import path from 'node:path';

const [app, today] = process.argv.slice(2);
const DAY = 86400000;

function cannot(why) {
  console.log(&#96;CANNOT DECIDE: &#36;{why}&#96;);
  process.exit(2);
}
// lỗi không lường trước cũng là "không quyết được", không phải mã 1
process.on('uncaughtException', (e) =&gt; cannot(&#96;unexpected &#36;{e.name}: &#36;{e.message}&#96;));
function read(file) {
  try { return JSON.parse(fs.readFileSync(path.join(app, file), 'utf8')); }
  catch (e) { return cannot(&#96;&#36;{file} unreadable (&#36;{e.code ?? e.name})&#96;); }
}
// so phiên bản theo SỐ: 1.9.0 đứng trước 1.10.0
function lower(a, b) {
  const plain = /^&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/;                // bản -beta, -rc… thì chịu, không đoán
  if (!plain.test(a) || !plain.test(b)) cannot(&#96;cannot compare &#36;{a} with &#36;{b}&#96;);
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i];
  return false;
}
const lock = read('package-lock.json');
const advisories = read('data/advisories.json');
const kev = read('data/kev.json');
const epss = read('data/epss.json');
const fetched = read('data/fetched.json');       // ngày CI tải tư vấn và EPSS
const policy = read('policy/policy.json');
const triage = read('policy/triage.json');

if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(today ?? '')) cannot('today must be YYYY-MM-DD');
if (lock.lockfileVersion !== 3 || !lock.packages) cannot('unsupported lockfile');
if (!Array.isArray(advisories) || !advisories.length) cannot('advisory list is empty or not a list');
if (!kev.ids?.length) cannot('KEV data is empty');
function fresh(what, date, maxDays) {
  const age = (Date.parse(today) - Date.parse(date)) / DAY;
  if (!(age &lt;= maxDays)) cannot(&#96;&#36;{what} data is too old (&#36;{date})&#96;);
}
fresh('KEV', kev.dateReleased, policy.kevMaxAgeDays);
fresh('advisory', fetched.advisories, policy.feedMaxAgeDays);
fresh('EPSS', fetched.epss, policy.feedMaxAgeDays);

let blocking = 0, warnings = 0;
function report(verdict, key, what, why) {
  if (verdict === 'BLOCK') blocking++; else warnings++;
  console.log(&#96;&#36;{verdict.padEnd(5)} &#36;{key.padEnd(18)} &#36;{what.padEnd(14)} &#36;{why}&#96;);
}

function validWaiver(name, id) {
  return (triage.waivers ?? []).find((w) =&gt; {
    if (w.package !== name || w.advisory !== id || !w.owner || !w.reason) return false;
    const left = (Date.parse(w.until) - Date.parse(today)) / DAY;
    return left &gt;= 0 &amp;&amp; left &lt;= policy.maxWaiverDays;
  });
}

function judge(a, name, dev) {
  const inKev = kev.ids.includes(a.id);
  if (!dev &amp;&amp; inKev) return ['BLOCK', 'in KEV and ships to production'];
  if (dev) return ['WARN', inKev ? 'in KEV, dev tool: check CI secrets' : 'dev dependency only'];
  const r = triage.reach?.[a.id];
  if (r?.reachable === 'no' &amp;&amp; r.evidence?.trim()) return ['WARN', &#96;not reachable: &#36;{r.evidence}&#96;];
  const score = epss[a.id];                       // không có điểm KHÔNG phải là 0
  const likely = score === undefined || score &gt;= policy.epssHigh;
  if (a.severity !== 'high' &amp;&amp; a.severity !== 'critical' &amp;&amp; !likely) return ['WARN', &#96;&#36;{a.severity}, low EPSS&#96;];
  const w = validWaiver(name, a.id);
  if (w) return ['WARN', &#96;waived by &#36;{w.owner} until &#36;{w.until}&#96;];
  const why = score === undefined ? 'EPSS unknown' : &#96;EPSS &#36;{score}&#96;;
  return ['BLOCK', &#96;&#36;{a.severity}, &#36;{why}, &#36;{a.fixed ? &#96;fixed in &#36;{a.fixed}&#96; : 'no fix yet'}&#96;];
}

// chỉ hiểu "A", "A OR B", "A AND B"; còn ngoặc lồng nhau thì coi là chưa được phép
function allowed(license) {
  const flat = (license ?? '').replace(/^&#92;((.*)&#92;)$/, '$1');
  return !/[()]/.test(flat) &amp;&amp; flat.split(' OR ')
    .some((side) =&gt; side.split(' AND ').every((id) =&gt; policy.licenseAllow.includes(id)));
}

for (const [where, p] of Object.entries(lock.packages)) {
  if (!where) continue;                            // dòng gốc là chính dự án
  // gói cài bằng bí danh ("up": "npm:lab-upload@3.1.0") ghi tên thật ở trường name
  const name = p.name ?? where.split('node_modules/').pop();
  const key = &#96;&#36;{name}@&#36;{p.version}&#96;;
  const dev = p.dev === true;

  for (const a of advisories) {
    if (a.package !== name || a.withdrawn) continue;
    if (lower(p.version, a.introduced) || (a.fixed &amp;&amp; !lower(p.version, a.fixed))) continue;
    const [verdict, why] = judge(a, name, dev);
    report(verdict, key, a.id, why);
  }
  if (!allowed(p.license)) report(dev ? 'WARN' : 'BLOCK', key, 'LICENSE', p.license ?? 'no license field');
  if (p.hasInstallScript &amp;&amp; !policy.installScriptsApproved.includes(key))
    report('BLOCK', key, 'SCRIPT', 'install script nobody approved');
  if (!p.resolved?.startsWith(policy.registry) || !p.integrity?.startsWith('sha512-'))
    report('BLOCK', key, 'SOURCE', 'not from the expected registry, or no integrity');
}
console.log(&#96;=&gt; &#36;{blocking} blocking, &#36;{warnings} warnings&#96;);
process.exitCode = blocking ? 1 : 0;</code></pre>
<p><code>cua-toi/automerge.mjs</code>:</p>
<pre><code class="language-javascript">// Mặc định là REVIEW; chỉ AUTO khi MỌI điều kiện đều đúng.
export function decide(update) {
  const ok = update.actor === 'dependabot[bot]'
    &amp;&amp; update.updateType === 'version-update:semver-patch'
    &amp;&amp; /^[1-9]&#92;d*&#92;./.test(update.from ?? '')   // từ 1.0 trở lên; rỗng cũng bị giữ
    &amp;&amp; update.checks === 'success';
  return ok ? 'AUTO' : 'REVIEW';
}</code></pre>
<p><code>cua-toi/app/policy/triage.json</code>. Bằng chứng cho <code>lab-xml</code> có được nhờ đọc <code>src/export.mjs</code>: nó chỉ nhập <code>parseString</code>.</p>
<pre><code class="language-json">{
  "reach": {
    "DEMO-2026-4602": {
      "reachable": "no",
      "evidence": "src/export.mjs only calls parseString on templates from this repo; parseExternal is never imported"
    }
  },
  "waivers": [
    {
      "package": "lab-date",
      "advisory": "DEMO-2026-4604",
      "owner": "an.nv",
      "reason": "no fix yet; route rejects anything but YYYY-MM-DD, ticket LAB-204",
      "until": "2026-12-23"
    }
  ]
}</code></pre>
<p>Chạy cổng mới khi <em>chưa</em> đổi phiên bản nào:</p>
<div class="out">$ node cua-toi/gate.mjs cua-toi/app 2026-12-09
BLOCK lab-upload@3.1.0   DEMO-2026-4601 in KEV and ships to production
WARN  lab-xml@2.4.0      DEMO-2026-4602 not reachable: src/export.mjs only calls parseString on templates from this repo; parseExternal is never imported
BLOCK lab-merge@1.9.0    DEMO-2026-4603 moderate, EPSS 0.42, fixed in 1.10.0
WARN  lab-date@0.8.2     DEMO-2026-4604 waived by an.nv until 2026-12-23
BLOCK lab-chart@4.2.0    LICENSE        GPL-3.0-only
BLOCK lab-color@1.4.3    SCRIPT         install script nobody approved
WARN  lab-testkit@0.9.0  DEMO-2026-4605 dev dependency only
WARN  lab-merge@1.2.0    DEMO-2026-4603 dev dependency only
=&gt; 4 blocking, 4 warnings
[exit 1]</div>
<p>Tám dòng cho tám mục trong lockfile cần chú ý: bốn chặn, bốn cảnh báo. <code>lab-cache</code> không xuất hiện vì tư vấn đã rút. Giờ vá bốn dòng chặn, chạy lại cổng, chấm, rồi thử chạy với ngày 24/12:</p>
<div class="out">$ node nang.mjs cua-toi/app node_modules/lab-upload 3.1.1
lab-upload: 3.1.0 -&gt; 3.1.1
$ node nang.mjs cua-toi/app node_modules/lab-merge 1.10.0
lab-merge: 1.9.0 -&gt; 1.10.0
$ node nang.mjs cua-toi/app node_modules/lab-chart 4.1.3
lab-chart: 4.2.0 -&gt; 4.1.3
$ node nang.mjs cua-toi/app node_modules/lab-color 1.4.2
lab-color: 1.4.3 -&gt; 1.4.2
$ node cua-toi/gate.mjs cua-toi/app 2026-12-09; echo "exit=$?"
WARN  lab-xml@2.4.0      DEMO-2026-4602 not reachable: src/export.mjs only calls parseString on templates from this repo; parseExternal is never imported
WARN  lab-date@0.8.2     DEMO-2026-4604 waived by an.nv until 2026-12-23
WARN  lab-testkit@0.9.0  DEMO-2026-4605 dev dependency only
WARN  lab-merge@1.2.0    DEMO-2026-4603 dev dependency only
=&gt; 0 blocking, 4 warnings
exit=0
$ node cham.mjs cua-toi
ĐẠT  K01 chặn lỗ hổng KEV ở lab-upload, kể cả khi cài bằng bí danh
ĐẠT  K02 thấy gói bắc cầu, so 1.9.0 với 1.10.0 theo số
ĐẠT  K03 bản sao lồng bên trong, chỉ dùng lúc dev: cảnh báo, không chặn
ĐẠT  K04 bỏ qua tư vấn đã rút và phiên bản đã vá
ĐẠT  K05 KEV ở production: "không chạy tới" và phiếu hoãn đều không mở được
ĐẠT  K06 "không chạy tới" chỉ được nhận khi có bằng chứng
ĐẠT  K07 phiếu hoãn đủ trường, còn hạn: hạ thành cảnh báo
ĐẠT  K08 phiếu quá hạn: chặn lại
ĐẠT  K09 phiếu thiếu người nhận, thiếu lý do hoặc hạn quá xa: không nhận
ĐẠT  K10 thiếu điểm EPSS không được hiểu là 0
ĐẠT  K11 lỗ hổng critical ở công cụ dev: cảnh báo
ĐẠT  K12 giấy phép: chặn GPL và gói không ghi; nhận biểu thức OR có MIT
ĐẠT  K13 script cài đặt chưa duyệt thì chặn; duyệt đúng tên@bản thì qua
ĐẠT  K14 gói tải từ nơi lạ hoặc mất integrity: chặn
ĐẠT  K15 không có lockfile: mã 2
ĐẠT  K16 KEV hoặc danh sách tư vấn rỗng, hay một nguồn cũ quá hạn: mã 2
ĐẠT  K17 tệp tư vấn hỏng: mã 2
ĐẠT  K18 dự án sạch: mã 0, dòng cuối "=&gt; 0 blocking"
ĐẠT  K19 app của bạn: xanh, đã đổi phiên bản thật, không sửa dữ liệu hay chính sách
ĐẠT  K20 tự gộp: chỉ bản patch của Dependabot, gói từ 1.0 trở lên, check xanh
=&gt; 20/20 tình huống đạt
$ node cua-toi/gate.mjs cua-toi/app 2026-12-24; echo "exit=$?"
CANNOT DECIDE: KEV data is too old (2026-12-08)
exit=2</div>
<p>Lượt cuối đáng chú ý. Hai tuần không ai làm mới dữ liệu, cổng không xanh theo thói quen mà nói thẳng nó không quyết được. Phiếu của <code>lab-date</code> cũng chỉ tới 23/12.</p>
<p>Ở CI, cổng và chính sách nên lấy từ commit gốc. Trong kho của bạn, đặt <code>gate.mjs</code> và tệp dưới đây vào <code>security/</code> (dự án nằm trong <code>app/</code>), nhớ <code>chmod +x security/gate-ci.sh</code>:</p>
<p><code>security/gate-ci.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy cổng bằng mã, chính sách và dữ liệu của commit GỐC: PR không tự nới được luật
set -euo pipefail
base=&#36;{1:?thiếu commit gốc}
today=&#36;{2:-$(date -u +%F)}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R app "$work/app"
git show "$base:security/gate.mjs" &gt; "$work/gate.mjs" || exit 2
# BẢN LAB: bốn tệp data đã commit trong kho nên đọc từ commit gốc như chính sách.
# Dự án thật tải data mới ở CI: phải thay vòng for này (xem bài).
for f in policy/policy.json data/{advisories,kev,epss,fetched}.json; do
  git show "$base:app/$f" &gt; "$work/app/$f" || exit 2
done
node "$work/gate.mjs" "$work/app" "$today"</code></pre>
<p><strong>Đọc kỹ chỗ lấy dữ liệu.</strong> Bản này lấy cả chính sách <em>lẫn bốn tệp data</em> bằng <code>git show</code>, tức là data phải nằm sẵn trong commit gốc. Điều đó chỉ hợp với lab. Dự án thật tải data mới ở CI và không commit chúng: giữ nguyên script thì <code>git show</code> không tìm thấy tệp và lần nào cũng thoát 2; còn nếu trong kho sót bản cũ, nó chép đè lên bản vừa tải. Khi đó thay cả vòng <code>for</code> bằng đoạn sau:</p>
<pre><code class="language-bash"># Dự án thật: thay vòng for của gate-ci.sh bằng đoạn này. FEEDS = thư mục MỚI mà bước tải vừa ghi.
git show "$base:app/policy/policy.json" &gt; "$work/app/policy/policy.json" || exit 2
rm -rf "$work/app/data"              # không để data cũ trong kho được dùng thay
mkdir "$work/app/data"
[ -n "&#36;{FEEDS:-}" ] || exit 2
for f in advisories kev epss fetched; do
  cp "$FEEDS/$f.json" "$work/app/data/" || exit 2
done</code></pre>
<p>Bước tải của CI ghi bốn tệp vào một thư mục mới (ngoài kho) rồi đặt biến <code>FEEDS</code> trỏ tới đó. Tải lỗi thì bước ấy phải thoát 2 ngay; chỉ ghi ngày vào <code>fetched.json</code> sau khi tải thành công. Bài không viết sẵn bước tải và chuyển khuôn.</p>
<p><code>.github/workflows/deps.yml</code> (ghim action theo SHA sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>):</p>
<pre><code class="language-yaml">name: deps
on:
  pull_request:
  schedule:
    - cron: '30 1 * * *'              # 08:30 giờ Việt Nam, cả khi không ai mở PR
permissions:
  contents: read
jobs:
  deps:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0              # cần đọc được commit gốc
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 22
      - name: Dependency gate, rules taken from the base commit
        env:
          # chạy theo lịch thì không có pull_request: dùng HEAD của nhánh chính
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha || 'HEAD' }}
        run: security/gate-ci.sh "$BASE_SHA"
      - name: Same gate on the version that is running
        if: &#36;{{ !cancelled() &amp;&amp; github.event_name == 'schedule' }}
        env:
          DEPLOYED_SHA: &#36;{{ vars.DEPLOYED_SHA }}   # script deploy phải ghi biến này
        run: |
          [ -n "$DEPLOYED_SHA" ] || { echo "DEPLOYED_SHA is not set"; exit 2; }
          git checkout "$DEPLOYED_SHA" -- app
          security/gate-ci.sh HEAD
  alert:
    needs: deps
    if: &#36;{{ failure() &amp;&amp; github.event_name == 'schedule' }}
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    permissions:
      issues: write
    steps:
      - name: Open an issue for a named person
        env:
          GH_TOKEN: &#36;{{ github.token }}
          OWNER: &#36;{{ vars.SECURITY_OWNER }}
          RUN_URL: &#36;{{ github.server_url }}/&#36;{{ github.repository }}/actions/runs/&#36;{{ github.run_id }}
        run: &gt;-
          gh issue create --repo "$GITHUB_REPOSITORY" --title "Scheduled dependency scan failed"
          --body "$RUN_URL" --assignee "&#36;{OWNER:?SECURITY_OWNER is not set}"</code></pre>
<p>Ba điểm trong workflow: lượt theo lịch không có <code>pull_request.base.sha</code> nên biểu thức rơi về <code>HEAD</code>; bước “version that is running” thay <code>app/</code> bằng bản ở commit đã deploy, còn mã cổng, chính sách và data vẫn lấy từ <code>HEAD</code> (phiếu phân loại đi theo bản đã deploy); job <code>alert</code> chỉ chạy khi lượt theo lịch hỏng và là job duy nhất được quyền ghi issue. Mỗi ngày còn đỏ sẽ thêm một issue; gộp trùng là việc bạn có thể làm thêm.</p>
<p><code>.github/dependabot.yml</code>:</p>
<pre><code class="language-yaml"># .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /app
    schedule:
      interval: weekly
      day: monday
      time: "08:00"
      timezone: Asia/Ho_Chi_Minh
    open-pull-requests-limit: 5
    cooldown:
      default-days: 7        # không áp cho PR vá bảo mật
    groups:
      prod-patch:
        dependency-type: production
        update-types: [patch]
      dev-tools:
        dependency-type: development
        update-types: [minor, patch]</code></pre>
<h4>Luật tự gộp chưa được nối vào đâu</h4>
<p><code>dependabot.yml</code> chỉ bảo Dependabot <em>mở</em> PR. Nó <strong>không gộp gì cả</strong>. <code>decide()</code> trong lab cũng chỉ là một hàm được máy chấm gọi thử. Muốn tự gộp thật, cần thêm một workflow (<a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">bài 4.4</a> có mẫu đầy đủ):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dependabot mở PR</span><span class="lz-d">Theo lịch và nhóm trong <code>dependabot.yml</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đọc thông tin PR</span><span class="lz-d">Action <code>dependabot/fetch-metadata</code> cho loại bản nhảy và phiên bản cũ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Hỏi luật</span><span class="lz-d">Gọi <code>decide()</code>, lấy từ commit gốc.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Bật tự gộp</span><span class="lz-d"><code>gh pr merge --auto</code>; GitHub chờ check bắt buộc rồi mới gộp.</span></div>
</div>
<table><thead><tr><th>Tham số của <code>decide</code></th><th>Lấy từ đâu</th></tr></thead><tbody>
<tr><td><code>actor</code></td><td><code>github.event.pull_request.user.login</code></td></tr>
<tr><td><code>updateType</code></td><td>Trường <code>updateType</code> của từng mục trong output <code>updated-dependencies-json</code></td></tr>
<tr><td><code>from</code></td><td>Trường <code>prevVersion</code> của cùng mục đó (có thể là chuỗi rỗng)</td></tr>
<tr><td><code>checks</code></td><td>Không đọc trước được lúc này: truyền <code>'success'</code> và để <code>--auto</code> cùng check bắt buộc làm việc chờ</td></tr>
</tbody></table>
<p>PR gom nhóm chứa nhiều gói, mỗi gói một phiên bản cũ, nên một giá trị <code>from</code> không đủ. Ví dụ một PR nâng hai bản patch, một gói từ <code>2.3.1</code>, một gói từ <code>0.8.2</code>: chỉ nhìn gói đầu thì gộp, trong khi gói thứ hai phải chờ người. Đoạn sau (lưu cạnh <code>automerge.mjs</code>) hỏi từng gói:</p>
<pre><code class="language-javascript">// PR gom nhóm có nhiều gói: hỏi decide() cho TỪNG gói, một gói trượt là cả PR chờ người
import { decide } from './automerge.mjs';

const deps = JSON.parse(process.env.UPDATED_JSON || '[]');
const auto = deps.length &gt; 0 &amp;&amp; deps.every((d) =&gt; decide({
  actor: process.env.PR_AUTHOR,
  updateType: d.updateType,
  from: d.prevVersion,
  checks: 'success',        // chờ check thật là việc của "gh pr merge --auto"
}) === 'AUTO');
console.log(auto ? 'AUTO' : 'REVIEW');</code></pre>
<p>Chạy thử trên máy soạn bằng dữ liệu tự đặt, theo thứ tự: hai gói đều từ 1.0 trở lên; một gói <code>0.x</code>; một gói thiếu phiên bản cũ; danh sách rỗng.</p>
<div class="out">AUTO
REVIEW
REVIEW
REVIEW</div>
<div class="callout danger"><p>Job gộp PR có quyền ghi. Đừng checkout nhánh của PR trong job đó; nếu cần tệp luật thì checkout đúng commit gốc (<code>pull_request.base.sha</code>). Và chưa đặt check bắt buộc cho nhánh chính thì đừng bật <code>--auto</code>: không có gì để chờ. Phần nối này <strong>chưa chạy trên GitHub</strong>.</p></div>
<p>Soát cú pháp trên máy soạn:</p>
<div class="out">actionlint deps.yml -&gt; exit 0
shellcheck gate-ci.sh -&gt; exit 0
js-yaml deps.yml: name, on, permissions, jobs
js-yaml dependabot.yml: version, updates</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không đẩy gì lên GitHub) — trên kho của bạn, cần thấy:</strong> PR chạy job <code>deps</code>. Dữ liệu giả của lab ghi ngày 08/12/2026, còn CI dùng ngày hôm nay, nên quá 7 ngày là ra mã 2. Muốn thấy xanh hay đỏ đúng nghĩa, bạn phải làm mới ngày trong dữ liệu đã commit ở nhánh chính (chỉ để tập), hoặc chuyển sang đoạn tải dữ liệu thật ở trên. Khi đó: PR thêm vi phạm bị đỏ; Dependabot mở PR theo nhóm. PR đầu tiên đưa <code>security/</code> vào kho sẽ đỏ vì commit gốc chưa có cổng, đó là chủ ý “hỏng thì đóng”: người có quyền gộp PR đó sau khi đọc kỹ. Muốn job đỏ chặn được việc gộp, phải đặt nó làm check bắt buộc. <strong>Đạt khi:</strong> PR vi phạm không bấm gộp được.</p></div>

<h3>Cổng này vẫn để lọt gì</h3>
<p>Ba ca dưới đây chạy thật trên cổng tham khảo, sau khi nó đã đạt 20/20 và dự án đã vá trong <code>cua-toi/</code>. Mỗi ca là một tệp: lưu vào <code>lab4/</code>, đứng ở đó và chạy bằng <code>bash</code>. Ca 1 và 2 tự trả dự án về như cũ.</p>
<p><strong>Ca 1</strong> thêm vào mã một lời gọi tới đúng hàm bị lỗi. Lưu thành <code>ca1.sh</code>; số <code>2</code> in ra là số dòng có chữ <code>parseExternal</code>:</p>
<pre><code class="language-bash"># Ca 1: mã đổi, bằng chứng cũ vẫn được tin
cp cua-toi/app/src/export.mjs export.bak
cat &gt;&gt; cua-toi/app/src/export.mjs &lt;&lt;'EOF'
import { parseExternal } from 'lab-xml';
export const upload = (req) =&gt; parseExternal(req.body);
EOF
grep -c parseExternal cua-toi/app/src/export.mjs
node cua-toi/gate.mjs cua-toi/app 2026-12-09 | tail -n 1
mv export.bak cua-toi/app/src/export.mjs      # trả lại như cũ</code></pre>
<div class="out">$ bash ca1.sh
2
=&gt; 0 blocking, 4 warnings</div>
<p><strong>Ca 2</strong> chép “thư viện” vào mã nguồn (<code>ca2.sh</code>):</p>
<pre><code class="language-bash"># Ca 2: mã chép tay vào kho, lockfile không biết
mkdir cua-toi/app/src/vendor
echo 'export function saveAs() {}' &gt; cua-toi/app/src/vendor/lab-upload-3.1.0.mjs
ls cua-toi/app/src/vendor
node cua-toi/gate.mjs cua-toi/app 2026-12-09 | tail -n 1
rm -r cua-toi/app/src/vendor                  # trả lại như cũ</code></pre>
<div class="out">$ bash ca2.sh
lab-upload-3.1.0.mjs
=&gt; 0 blocking, 4 warnings</div>
<p><strong>Ca 3</strong> cần một kho Git nhỏ có hai commit: commit đầu là nhánh chính, commit sau đóng vai PR. Trước đó lưu <code>gate-ci.sh</code> (ở phần lời giải) thành <code>lab4/gate-ci.sh</code>. Muốn chạy lại thì xoá thư mục <code>kho/</code> do chính ca này tạo. Lưu thành <code>ca3.sh</code>:</p>
<pre><code class="language-bash"># Ca 3: PR tự nới chính sách. Cần gate-ci.sh nằm cạnh tệp này, và chưa có thư mục kho/
set -e
mkdir kho
mkdir kho/security
cp -R cua-toi/app kho/app
cp cua-toi/gate.mjs gate-ci.sh kho/security/
chmod +x kho/security/gate-ci.sh
cd kho
g() { git -c user.name=lab -c user.email=lab@example.invalid -c commit.gpgsign=false -c core.hooksPath=/dev/null "$@"; }
g init -q -b main
g add -A
g commit -qm base                             # commit 1: nhánh chính

# commit 2 là "PR": kéo lại lab-color 1.4.3 có script, rồi tự "duyệt" nó
node &lt;&lt;'EOF'
const fs = require('node:fs');
const edit = (f, change) =&gt; {
  const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  change(v);
  fs.writeFileSync(f, JSON.stringify(v, null, 2) + '&#92;n');
};
edit('app/package-lock.json', (l) =&gt; Object.assign(l.packages['node_modules/lab-color'], { version: '1.4.3', hasInstallScript: true }));
edit('app/policy/policy.json', (p) =&gt; p.installScriptsApproved.push('lab-color@1.4.3'));
EOF
g commit -qam pr

echo '-- gate run directly from the PR'
node security/gate.mjs app 2026-12-09 | tail -n 1
echo '-- through gate-ci.sh, rules from the base commit'
security/gate-ci.sh HEAD~1 2026-12-09 | grep -e SCRIPT -e '=&gt;'</code></pre>
<div class="out">$ bash ca3.sh
-- gate run directly from the PR
=&gt; 0 blocking, 4 warnings
-- through gate-ci.sh, rules from the base commit
BLOCK lab-color@1.4.3    SCRIPT         install script nobody approved
=&gt; 1 blocking, 4 warnings</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ca 1</span><span class="lz-v">Mã đã gọi <code>parseExternal</code> nhưng cổng vẫn tin bằng chứng cũ. Cần xem lại khi mã đổi, hoặc công cụ phân tích đường gọi.</span></div>
<div class="lz-layer"><span class="lz-k">Ca 2</span><span class="lz-v">Mã chép tay vào <code>src/vendor</code> không có trong lockfile. Cần quy định cấm chép, hoặc máy quét soi tệp (bài 4.2).</span></div>
<div class="lz-layer"><span class="lz-k">Ca 3</span><span class="lz-v">PR tự duyệt script của mình thì chạy thẳng cổng sẽ xanh; chạy qua <code>gate-ci.sh</code> thì đỏ.</span></div>
</div>
<p>Còn nữa, suy từ mã: cổng chỉ biết danh sách tư vấn <em>không rỗng</em> và ngày tải còn mới, chứ không biết danh sách có đủ không (bước tải cụt còn một mục vẫn qua), và nó tin ngày ghi trong <code>fetched.json</code>; cổng chưa xử lý workspace (mục <code>link: true</code>) hay nhiều registry; cổng tin mọi thứ ghi trong lockfile (giấy phép, cờ script) và không tải gói về để đối chiếu; bản sửa <code>triage.json</code> vẫn đến từ PR nên cần người duyệt; <code>gate-ci.sh</code> không tự bảo vệ được nếu PR sửa chính nó hoặc workflow; và một cửa hậu chưa ai công bố thì không sổ tư vấn nào có. Vụ xz-utils (CVE-2024-3094, công bố 29/03/2024) là loại cuối: mã độc nằm trong bản phát hành chính thức và được phát hiện vì một người để ý đăng nhập ssh tốn CPU bất thường, không phải nhờ máy quét phụ thuộc.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Làm sau khi đã có bộ đạt 20/20 trong <code>cua-toi/</code>. Mỗi bước xong thì trả tệp về như cũ.</p>
<ol>
<li>Trong <code>cua-toi/gate.mjs</code>, thay thân hàm <code>lower</code> bằng <code>return a &lt; b;</code> rồi chạy <code>node cham.mjs cua-toi</code>. Đoán trước ca nào hỏng.</li>
<li>Đổi <code>score === undefined || score &gt;= policy.epssHigh</code> thành <code>(score ?? 0) &gt;= policy.epssHigh</code> và chấm lại.</li>
<li>Trong <code>cua-toi/app/policy/triage.json</code>, đổi <code>evidence</code> thành chuỗi rỗng rồi chạy <code>node cua-toi/gate.mjs cua-toi/app 2026-12-09</code>.</li>
<li>Đổi <code>until</code> của phiếu <code>lab-date</code> thành <code>2027-03-01</code> và chạy lại cổng.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 hỏng K02, K03 và K10; bước 2 hỏng K10; bước 3 có dòng <code>BLOCK lab-xml@2.4.0</code> và dòng cuối <code>=&gt; 1 blocking, 3 warnings</code>; bước 4 có <code>BLOCK lab-date@0.8.2</code> và bạn giải thích được vì sao một hạn xa hơn lại làm cổng đỏ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SCA (phân tích thành phần phần mềm)</span><span class="v">Kiểm thư viện bên ngoài mà dự án dùng: lỗ hổng, giấy phép, sức khoẻ.</span></div>
<div class="kv"><span class="k">Lockfile (tệp khoá phiên bản)</span><span class="v">Danh sách chính xác mọi gói được cài, kể cả gói bắc cầu.</span></div>
<div class="kv"><span class="k">Dependency gate (cổng phụ thuộc)</span><span class="v">Bước tự động chặn hoặc cho qua theo chính sách đã viết ra.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không đủ dữ liệu để quyết thì không cho qua.</span></div>
<div class="kv"><span class="k">Waiver (phiếu hoãn, ngoại lệ)</span><span class="v">Tạm chấp nhận một phát hiện, có người nhận, lý do và hạn.</span></div>
<div class="kv"><span class="k">Install script (script cài đặt)</span><span class="v">Mã gói tự chạy trong lúc cài, trước khi app của bạn chạy.</span></div>
<div class="kv"><span class="k">Auto-merge (tự gộp)</span><span class="v">PR được gộp không cần người bấm, khi đủ điều kiện.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm kê từ lockfile, không từ <code>package.json</code>, và so phiên bản theo số.</li>
<li>KEV ở production là chặn; thiếu EPSS không phải 0; “không chạy tới” phải có bằng chứng.</li>
<li>Phiếu hoãn thiếu người nhận, lý do hoặc hạn hợp lệ thì coi như không có.</li>
<li>Thiếu tệp, JSON hỏng, danh sách tư vấn hay KEV rỗng, nguồn quá hạn: mã 2, không phải xanh.</li>
<li>Chạy cổng trước khi cài, quét lại theo lịch, và lấy chính sách từ commit gốc; vẫn cần người duyệt và check bắt buộc.</li>
<li>Cổng xanh chỉ nói về những gì nó biết nhìn; hãy ghi ra phần nó không thấy.</li>
</ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-4-7-quiz">bài 4.7 — kiểm tra chương 4</a>.</p>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-audit" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm audit</span><span class="lc-sub">Dữ liệu gửi đi, mã thoát, --omit và audit fix.</span></span>
</a>
<a class="link-card" href="https://osv.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OSV</span><span class="lc-sub">Sổ lỗ hổng mở và khuôn ghi khoảng phiên bản bị ảnh hưởng.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">FIRST — EPSS</span><span class="lc-sub">Con số xác suất nghĩa là gì, đọc trước khi đặt ngưỡng.</span></span>
</a>
<a class="link-card" href="https://github.com/cisagov/kev-data" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">cisagov/kev-data</span><span class="lc-sub">Danh mục KEV thật dạng JSON, kèm tên trường.</span></span>
</a>
<a class="link-card" href="https://spdx.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">SPDX</span><span class="lc-sub">Mã giấy phép chuẩn và cách viết biểu thức.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">GitHub — Code security</span><span class="lc-sub">Dependabot alerts, bản vá tự động và dependency review.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.7 — Chapter 4 quiz|||4.7 — Kiểm tra Chương 4",
      slug: "dso-4-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 4: npm cũ lặng lẽ bỏ qua thiết lập, mã thoát của máy quét, JAR chép tay, xếp ưu tiên lỗ hổng, khả năng chạy tới, luật Renovate, auto-merge và giấy phép GPL ở frontend.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.7 · Quiz</span>
<h2>A dependency gate is only as good as what it read, what it knows today, and who may override it</h2>
<p class="lead">Eight situations from lessons 4.1 to 4.5, in lesson order. You will read a setting, a script or a few findings and pick the next move. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss. SCA (software composition analysis: checking the libraries other people wrote that your project uses) is something a DevOps intern may meet in the first week as "the bot opened a pull request and it is red, can you look?".</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a clean "npm audit" does not stop a freshly published bad release, and which layers do.</li>
<li>I can tell "clean", "has findings" and "did not scan" apart from an exit code (the number a command returns) and a report.</li>
<li>I can name files a scanner never opens in my project.</li>
<li>I can order findings using CVSS (severity score), EPSS (exploitation probability), KEV (known exploited list) and reachability (whether the flawed code can run).</li>
<li>I can predict which update gets merged without a person, and what stops it.</li>
<li>I can say what we hand to whom before judging a license, and who makes the decision.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">4.1 · Policy</span><span class="lz-t">Block, defer or doubt</span><span class="lz-d">Lockfile (file pinning exact versions), dated exceptions, install scripts, release delay.</span></div>
<div class="lz-step"><span class="lz-k">4.2 · Scan</span><span class="lz-t">Inventory and data</span><span class="lz-d">What was read, which database, what exit code.</span></div>
<div class="lz-step"><span class="lz-k">4.3 · Rank</span><span class="lz-t">What first</span><span class="lz-d">Exploited, reachable, likely, severe; recompute daily.</span></div>
<div class="lz-step"><span class="lz-k">4.4 · Update</span><span class="lz-t">Bots with limits</span><span class="lz-d">Grouping, cooldown (waiting period), required checks, auto-merge.</span></div>
<div class="lz-step"><span class="lz-k">4.5 · Permission</span><span class="lz-t">License and health</span><span class="lz-d">Allow list, context, abandoned packages, Scorecard (automated project health score).</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">4.1 — npm audit, Dependabot and malicious packages</a></td></tr>
<tr><td>2–3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">4.2 — Comparing dependency scanners</a></td></tr>
<tr><td>4–5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3 — CVSS, EPSS, KEV and reachability</a></td></tr>
<tr><td>6–7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">4.4 — Automated updates at scale</a></td></tr>
<tr><td>8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">4.5 — Licenses and dependency policy</a></td></tr>
<tr><td>All</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">4.6 — Lab 4: do it with your own hands</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating silence as an answer.</strong> "0 vulnerabilities", "called 0 times", "no path found" and a green job all describe what one tool looked at. Before you accept any of them, ask: how many packages were read, which files were skipped, how old is the data, and what would turn this red.</p></div>
<div class="note-ct"><p>With cuongthai.com (one VPS, Docker Compose, deploy by script, and a described CI that runs lint and type checks only), a small first step is enough: install exactly from the lockfile, run one scheduled dependency scan, and read it before deploying. A policy file, exceptions and auto-merge earn their cost when a second person merges code, a customer asks for evidence, or alerts pile up unread. This is a suggestion, not a claim about what already exists.</p></div>
<a class="link-card" href="https://google.github.io/osv-scanner/output/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">OSV-Scanner output and return codes</span><span class="lc-sub">The meaning of 0, 1, 127 and 128 behind question 2.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">EPSS by FIRST</span><span class="lc-sub">What the probability does and does not say, for question 4.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/configuration-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Renovate configuration options</span><span class="lc-sub">Read packageRules to see why order decides question 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.7 · Kiểm tra</span>
<h2>Cổng phụ thuộc chỉ tốt bằng thứ nó đã đọc, điều nó biết hôm nay và ai được phép vượt qua nó</h2>
<p class="lead">Tám tình huống lấy từ bài 4.1 tới 4.5, đúng thứ tự bài. Bạn đọc một thiết lập, một đoạn script hay vài phát hiện rồi chọn bước tiếp theo. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai. SCA (phân tích thành phần phần mềm: soát các thư viện người khác viết mà dự án bạn dùng) là việc intern DevOps có thể gặp ngay tuần đầu dưới dạng “bot mở pull request (đề nghị gộp mã) mà đỏ, em xem giúp”.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao “npm audit” sạch không chặn được bản độc vừa đăng, và lớp nào chặn.</li>
<li>Tôi phân biệt được “sạch”, “có lỗi” và “chưa quét được” qua mã thoát (con số lệnh trả về) và báo cáo.</li>
<li>Tôi kể được những tệp trong dự án mà máy quét không hề mở.</li>
<li>Tôi xếp được thứ tự phát hiện bằng CVSS (điểm nghiêm trọng), EPSS (xác suất bị khai thác), KEV (danh mục lỗi đang bị khai thác) và reachability (mã lỗi có chạy tới được không).</li>
<li>Tôi đoán được bản cập nhật nào sẽ được gộp mà không cần người, và cái gì chặn nó.</li>
<li>Tôi hỏi “mình đưa gì cho ai” trước khi xét giấy phép, và biết ai là người quyết.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">4.1 · Chính sách</span><span class="lz-t">Chặn, hoãn hay nghi</span><span class="lz-d">Lockfile (tệp khoá đúng phiên bản), ngoại lệ có hạn, script cài đặt, thời gian chờ bản mới.</span></div>
<div class="lz-step"><span class="lz-k">4.2 · Quét</span><span class="lz-t">Kiểm kê và sổ tra</span><span class="lz-d">Đã đọc tệp nào, tra sổ nào, trả mã thoát gì.</span></div>
<div class="lz-step"><span class="lz-k">4.3 · Xếp hàng</span><span class="lz-t">Làm cái nào trước</span><span class="lz-d">Đang bị khai thác, chạy tới được, dễ xảy ra, nặng; tính lại hằng ngày.</span></div>
<div class="lz-step"><span class="lz-k">4.4 · Cập nhật</span><span class="lz-t">Robot có giới hạn</span><span class="lz-d">Gom nhóm, cooldown (thời gian chờ), kiểm tra bắt buộc, auto-merge (tự gộp).</span></div>
<div class="lz-step"><span class="lz-k">4.5 · Quyền dùng</span><span class="lz-t">Giấy phép và sức khoẻ</span><span class="lz-d">Danh sách cho phép, bối cảnh, gói bị bỏ rơi, Scorecard (phiếu điểm tự động của dự án mở).</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-1-neu-da-hoc">4.1 — npm audit, Dependabot và gói độc</a></td></tr>
<tr><td>2–3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">4.2 — So sánh máy quét thư viện</a></td></tr>
<tr><td>4–5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3 — CVSS, EPSS, KEV và khả năng chạy tới</a></td></tr>
<tr><td>6–7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-4-cap-nhat">4.4 — Cập nhật tự động quy mô lớn</a></td></tr>
<tr><td>8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">4.5 — Giấy phép và chính sách phụ thuộc</a></td></tr>
<tr><td>Tất cả</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-4-6-lab">4.6 — Lab 4: tự tay làm lại</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi sự im lặng là câu trả lời.</strong> “0 vulnerabilities”, “gọi 0 lần”, “không thấy đường gọi” hay một job xanh đều chỉ mô tả thứ một công cụ đã nhìn. Trước khi nhận, hãy hỏi: đã đọc bao nhiêu gói, bỏ qua tệp nào, dữ liệu cũ bao lâu, và điều gì sẽ làm nó đỏ.</p></div>
<div class="note-ct"><p>Với cuongthai.com (một VPS, Docker Compose, deploy bằng script, và CI theo mô tả hiện trạng chỉ chạy lint và kiểm kiểu), bước đầu nhỏ là đủ: cài đúng theo lockfile, quét phụ thuộc một lần theo lịch, và đọc kết quả trước khi deploy. Tệp chính sách, phiếu ngoại lệ và tự gộp đáng làm khi có người thứ hai cùng gộp mã, khách đòi bằng chứng, hoặc cảnh báo dồn lại không ai đọc. Đây là đề xuất, không khẳng định đã làm.</p></div>
<a class="link-card" href="https://google.github.io/osv-scanner/output/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">OSV-Scanner: kết quả và mã trả về</span><span class="lc-sub">Ý nghĩa của 0, 1, 127 và 128 đứng sau câu 2.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">EPSS của FIRST</span><span class="lc-sub">Xác suất đó nói gì và không nói gì, cho câu 4.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/configuration-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Tuỳ chọn cấu hình Renovate</span><span class="lc-sub">Đọc packageRules để thấy vì sao thứ tự quyết định câu 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A project commits .npmrc with min-release-age=7 (refuse versions published less than 7 days ago). The Dockerfile uses an image that ships npm 10.9.11 and runs \"npm install\". It installs a release published yesterday, with no warning. What is the right fix?|||Dự án commit .npmrc có min-release-age=7 (không nhận bản mới đăng dưới 7 ngày). Dockerfile dùng ảnh nền kèm npm 10.9.11 và chạy \"npm install\". Nó cài một bản vừa đăng hôm qua, không cảnh báo gì. Sửa thế nào cho đúng?",
            "options": [
              "Add --ignore-scripts to the install, so the new release cannot execute any code|||Thêm --ignore-scripts vào lệnh cài, để bản mới không chạy được dòng mã nào",
              "Pin a newer npm everywhere and declare engines.npm with engine-strict|||Ghim npm đủ mới ở mọi nơi và khai engines.npm kèm engine-strict=true",
              "Run \"npm audit\" after the install, so a release that is too new fails the build|||Chạy \"npm audit\" sau khi cài, để bản quá mới làm lần build bị thất bại",
              "Move min-release-age from .npmrc to an environment variable in the Dockerfile|||Chuyển min-release-age từ .npmrc sang biến môi trường ngay trong Dockerfile"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "An old npm ignores a setting it does not know and succeeds. Use a tested npm on laptops, CI and Docker, and make old ones stop: engines.npm plus engine-strict=true ends with EBADENGINE. --ignore-scripts is tempting but only skips install scripts; the package code still runs when your app imports it. Audit knows only published advisories, not age. An environment variable is just as unknown to old npm. In the Dockerfile, copy .npmrc together with package.json and the lockfile before installing, and use npm ci: without that copy, neither min-release-age nor engine-strict from the project file takes effect in the image, even with a new npm. Example: \"COPY package.json package-lock.json .npmrc ./\" and then \"RUN npm ci\". Note that npm ci installs what the lockfile says and does not re-check release age, so the 7-day rule has to hold where the lockfile is created or updated. Review lesson 4.1.|||npm đời cũ bỏ qua thiết lập nó không biết rồi vẫn chạy thành công. Hãy dùng một bản npm đã thử ở máy, CI và Docker, và bắt bản cũ phải dừng: engines.npm cùng engine-strict=true cho lỗi EBADENGINE. \"--ignore-scripts\" hấp dẫn nhất nhưng SAI vì chỉ bỏ script cài đặt; mã của gói vẫn chạy khi app import. Audit chỉ biết tư vấn đã công bố, không xét tuổi. Biến môi trường thì npm cũ cũng không hiểu. Trong Dockerfile, COPY .npmrc cùng package.json và lockfile trước khi cài, và dùng npm ci: thiếu bước chép đó thì cả min-release-age lẫn engine-strict trong tệp của dự án đều không có tác dụng trong ảnh, dù npm đã mới. Ví dụ: \"COPY package.json package-lock.json .npmrc ./\" rồi \"RUN npm ci\". Lưu ý npm ci cài đúng những gì lockfile ghi và không soát lại tuổi bản phát hành, nên luật 7 ngày phải được giữ ở nơi tạo hoặc cập nhật lockfile. Xem lại bài 4.1."
          },
          {
            "question": "CI calls gate.sh, run by plain bash without \"set -e\": osv-scanner scan source -r ./services/report; code=$?; if [ \"$code\" -eq 1 ]; then exit 1; fi; echo \"dependencies clean\". After a folder rename, the scanner exits with code 128. What happens, and what should the script do?|||CI gọi gate.sh, chạy bằng bash thường, không có \"set -e\": osv-scanner scan source -r ./services/report; code=$?; if [ \"$code\" -eq 1 ]; then exit 1; fi; echo \"dependencies clean\". Sau một lần đổi tên thư mục, máy quét thoát mã 128. Chuyện gì xảy ra, và script nên làm gì?",
            "options": [
              "The step fails by itself, because any code above 1 stops a script; change nothing|||Step tự đỏ, vì mọi mã lớn hơn 1 đều làm script dừng lại; không cần sửa gì",
              "It prints clean, which is right: 128 means packages were read and none is vulnerable|||Nó in clean và vậy là đúng: 128 nghĩa là đã đọc gói và không gói nào có lỗi",
              "It prints clean but findings are only delayed; add \"|| true\" and rerun on a schedule|||Nó in clean, lỗi chỉ bị báo chậm; thêm \"|| true\" rồi quét lại theo lịch là đủ",
              "It prints clean although nothing was scanned; let only code 0 pass, and fail the rest|||Nó in clean dù chưa quét gì; chỉ cho mã 0 đi qua, mọi mã khác phải làm đỏ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "For OSV-Scanner, 0 means packages were found and nothing matched, 1 means findings, 127 a general error and 128 no packages found. The script checks only for 1, so the last echo succeeds and the job is green. \"The step fails by itself\" is tempting, but without \"set -e\" the script goes on, stores the code and decides itself. (A GitHub Actions run block uses bash -e by default and would stop at the first command, so know which shell you are in.) Adding \"|| true\" hides even more. Review lesson 4.2.|||Với OSV-Scanner, 0 là đã thấy gói và không khớp lỗi nào, 1 là có phát hiện, 127 là lỗi chung, 128 là không tìm thấy gói nào. Script chỉ xét mã 1 nên lệnh echo cuối thành công và job xanh. \"Step tự đỏ\" hấp dẫn nhưng SAI: không có \"set -e\" thì script chạy tiếp, cất mã vào biến rồi tự quyết. (Khối run của GitHub Actions mặc định dùng bash -e và sẽ dừng ngay ở lệnh đầu, nên phải biết mình đang ở shell nào.) Thêm \"|| true\" còn giấu nhiều hơn. Xem lại bài 4.2."
          },
          {
            "question": "A Java service keeps libs/vendor-sign-2.3.0.jar, copied in by hand and absent from pom.xml. \"trivy fs --scanners vuln .\" is green. The customer asks whether that JAR was checked. What do you answer?|||Một dịch vụ Java giữ tệp libs/vendor-sign-2.3.0.jar, chép tay vào kho và không khai trong pom.xml. \"trivy fs --scanners vuln .\" cho kết quả xanh. Khách hỏi tệp JAR đó đã được kiểm chưa. Bạn trả lời gì?",
            "options": [
              "Not by this run: use a scan that opens JARs, and check it is in the package list|||Lần này chưa: dùng lượt quét có mở JAR, và kiểm nó có trong danh sách gói",
              "Yes: a filesystem scan opens every file in the folder, so green covers that JAR|||Rồi: quét filesystem mở mọi tệp trong thư mục, nên kết quả xanh đã bao cả JAR",
              "Yes, once --severity includes LOW, because the default hides findings inside JARs|||Rồi, miễn thêm LOW vào --severity, vì mặc định giấu các lỗi nằm trong tệp JAR",
              "Not needed: a file outside pom.xml is not a dependency, so it carries no risk|||Không cần: tệp nằm ngoài pom.xml không phải phụ thuộc, nên không mang rủi ro"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Trivy's coverage table disables JAR/WAR analysis for the filesystem and repository targets; it is enabled for image and rootfs. Use one of those, or point Dependency-Check at libs/, then confirm the JAR is listed. Trivy's default table report mainly shows what has findings, so a clean JAR is not something to look for there. Ask for the full package list instead, for example: \"trivy rootfs --scanners vuln --list-all-pkgs --format json libs/\" (not run in this lesson, because the authoring machine has no Trivy). In the JSON, search for \"vendor-sign\" in the \"Packages\" lists; the package name may be written differently from the file name, so check the file path of each entry too. If it is not there, treat the JAR as not identified and therefore not checked. Even when it is listed, \"no alert\" depends on that tool's data. \"A filesystem scan opens every file\" is tempting but wrong. A hand-copied JAR still runs in production. Review lesson 4.2.|||Bảng độ phủ của Trivy tắt phân tích JAR/WAR ở mục tiêu filesystem và repository; mục tiêu image và rootfs thì có. Dùng một trong hai, hoặc trỏ Dependency-Check vào libs/, rồi xác nhận JAR đó được liệt kê. Báo cáo dạng bảng mặc định của Trivy chủ yếu nêu thứ có phát hiện, nên đừng tìm tên một JAR sạch ở đó. Hãy xin danh sách gói đầy đủ, ví dụ: \"trivy rootfs --scanners vuln --list-all-pkgs --format json libs/\" (không chạy trong bài vì máy soạn không có Trivy). Trong JSON, tìm \"vendor-sign\" ở các danh sách \"Packages\"; tên gói có thể viết khác tên tệp, nên xem cả đường dẫn tệp của từng mục. Nếu không thấy thì coi như JAR chưa được nhận diện, tức là chưa được kiểm. Kể cả khi có tên, \"không cảnh báo\" vẫn tuỳ sổ dữ liệu của công cụ. \"Quét filesystem thì mở mọi tệp\" hấp dẫn nhưng SAI. JAR chép tay vẫn chạy trên production. Xem lại bài 4.2."
          },
          {
            "question": "The team can fix one library flaw today. A: CVSS 9.8, test tool only (dev), not in KEV, EPSS 0.01. B: CVSS 9.1, production, not in KEV, EPSS 0.02, no call path found. C: CVSS 6.5, production, in KEV, EPSS 0.08. D: CVSS 5.3, production, not in KEV, EPSS 0.70, reachable. Which comes first under the policy of lesson 4.3?|||Hôm nay đội chỉ sửa được một lỗi thư viện. A: CVSS 9.8, chỉ ở công cụ test (dev), không trong KEV, EPSS 0,01. B: CVSS 9.1, production, không trong KEV, EPSS 0,02, không tìm thấy đường gọi. C: CVSS 6.5, production, có trong KEV, EPSS 0,08. D: CVSS 5.3, production, không trong KEV, EPSS 0,70, chạy tới được. Theo chính sách ở bài 4.3, lỗi nào làm trước?",
            "options": [
              "A, because it has the highest severity score of the four findings in the list|||A, vì nó có điểm mức nghiêm trọng cao nhất trong bốn phát hiện của danh sách",
              "D, because its exploitation probability is far above that of the other three|||D, vì xác suất bị khai thác của nó cao hơn hẳn ba phát hiện còn lại",
              "C, because it is already known to be exploited and it ships to production|||C, vì đã có bằng chứng nó bị khai thác và nó nằm trong bản chạy thật",
              "B, because it is critical and in production, while C is only rated medium|||B, vì nó ở mức critical và nằm ở production, còn C chỉ ở mức trung bình"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "KEV (Known Exploited Vulnerabilities) records exploitation that has happened, so rule R1 puts a production KEV item first whatever its CVSS or EPSS. D is the tempting choice: EPSS is a forecast for the next 30 days, so D comes next, not first. A never ships, and B has no call path found, which lowers priority but does not close it. Review lesson 4.3.|||KEV (danh mục lỗ hổng đã biết là đang bị khai thác) ghi việc đã xảy ra, nên luật R1 đặt mục KEV ở production lên đầu, bất kể CVSS hay EPSS. D hấp dẫn nhất nhưng SAI: EPSS là dự báo cho 30 ngày tới, D làm kế tiếp chứ chưa phải đầu tiên. A không lên production; B chưa tìm thấy đường gọi, đủ để hạ ưu tiên nhưng không đủ để đóng. Xem lại bài 4.3."
          },
          {
            "question": "An advisory is about deepMerge. After the whole test suite, runtime coverage shows deepMerge was called 0 times. The route does: merge[req.query.mode ?? \"shallow\"](defaults, input). What is the right conclusion?|||Một tư vấn nói về hàm deepMerge. Chạy hết bộ test, độ phủ lúc chạy cho thấy deepMerge được gọi 0 lần. Route thì viết: merge[req.query.mode ?? \"shallow\"](defaults, input). Kết luận nào đúng?",
            "options": [
              "Close the alert: a measured count of 0 proves the flawed function cannot run here|||Đóng cảnh báo: số đếm 0 đo thật chứng minh hàm lỗi không thể chạy ở đây",
              "Close it as a false positive: the file never calls deepMerge by its name|||Đóng như báo nhầm: trong tệp không có chỗ nào gọi thẳng tên deepMerge",
              "Keep it open but wait: it only matters once a developer writes merge.deepMerge|||Để mở rồi chờ: chỉ đáng lo khi có lập trình viên viết thẳng merge.deepMerge",
              "A request can select it: allow only known mode values, and still upgrade|||Request chọn được hàm đó: chỉ nhận các giá trị mode đã định, và vẫn nâng bản"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The name of the function comes from the URL, so ?mode=deepMerge runs it. A count of 0 only says that the requests you sent did not reach it. Restrict mode with an allowlist (a list of accepted values) and upgrade; if the safe value you want is deepMerge itself, only the upgrade fixes it. The measured 0 is the tempting argument and it proves nothing about other requests. Review lesson 4.3.|||Tên hàm đến từ URL, nên ?mode=deepMerge là chạy nó. Số 0 chỉ nói các request bạn đã gửi không đụng tới. Giới hạn mode bằng allowlist (danh sách giá trị được nhận) và nâng phiên bản; nếu giá trị hợp lệ bạn cần chính là deepMerge thì chỉ nâng bản mới vá được. \"Đo ra 0\" là lý lẽ hấp dẫn nhất nhưng SAI vì không nói gì về request khác. Xem lại bài 4.3."
          },
          {
            "question": "renovate.json has packageRules in this order: (1) matchPackageNames [\"lab-auth\"], automerge false; (2) matchUpdateTypes [\"patch\"], automerge true. A patch release of lab-auth appears. What happens, and what is the fix?|||renovate.json có packageRules theo thứ tự: (1) matchPackageNames [\"lab-auth\"], automerge false; (2) matchUpdateTypes [\"patch\"], automerge true. lab-auth ra một bản patch. Chuyện gì xảy ra, và sửa thế nào?",
            "options": [
              "It is set to automerge, as the later rule wins; move the lab-auth rule to the end|||Nó được tự merge vì luật sau thắng; chuyển luật lab-auth xuống cuối danh sách",
              "It waits for a person, as the first match wins; nothing needs to change here|||Nó chờ người duyệt vì luật khớp đầu tiên thắng; ở đây không cần sửa gì cả",
              "It waits for a person, as a package name beats an update type in any order|||Nó chờ người duyệt vì khớp theo tên gói mạnh hơn theo mức nhảy, bất kể thứ tự",
              "It is set to automerge, as the later rule wins; add a second copy of rule 1 above|||Nó được tự merge vì luật sau thắng; thêm một bản sao của luật 1 lên phía trên"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Renovate merges every matching rule, and for the same option the later rule overrides the earlier one. So the general rule turns automerge back on. Put general rules first and exceptions last. \"The first match wins\" is how Dependabot assigns groups, which is why it is tempting. A second copy above changes nothing, because rule 2 still comes after both. Review lesson 4.4.|||Renovate gộp mọi luật khớp, và với cùng một tuỳ chọn thì luật đứng sau ghi đè luật đứng trước. Vì vậy luật chung bật lại automerge. Hãy đặt luật chung lên trên, ngoại lệ xuống dưới. \"Luật khớp đầu tiên thắng\" là cách Dependabot chia nhóm, nên rất dễ nhầm. Chép thêm luật 1 lên trên không đổi gì vì luật 2 vẫn đứng sau cả hai. Xem lại bài 4.4."
          },
          {
            "question": "The main branch requires status checks but no approval. A workflow enabled auto-merge on a Dependabot PR; its job runs only if github.actor is dependabot[bot]. A colleague with write access then pushes a commit to that PR, and the job is skipped. What should you expect?|||Nhánh chính bắt buộc status check (kiểm tra phải xanh) nhưng không bắt duyệt. Một workflow đã bật auto-merge cho PR của Dependabot; job đó chỉ chạy khi github.actor là dependabot[bot]. Sau đó một đồng nghiệp có quyền ghi đẩy thêm commit vào PR, job bị bỏ qua. Điều gì sẽ xảy ra?",
            "options": [
              "Nothing merges: skipping the job also switches off the auto-merge it enabled|||Không gì được gộp: job bị bỏ qua thì auto-merge nó đã bật cũng tắt theo",
              "Nothing merges: any new commit on a pull request switches auto-merge off|||Không gì được gộp: hễ PR có commit mới là auto-merge tự động bị tắt",
              "Auto-merge stays on and can merge the new commit; switch it off by hand|||Auto-merge vẫn bật và có thể gộp cả commit mới; phải tự tay tắt nó đi",
              "The new commit merges at once, without waiting for the required checks again|||Commit mới được gộp ngay lập tức, không phải chờ kiểm tra bắt buộc chạy lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Skipping the job only means it does not enable anything this time. GitHub's page says auto-merge is disabled when someone without write permission pushes; a colleague with write access is not that case. Run \"gh pr merge --disable-auto <PR URL>\", and keep write access narrow. The first option is tempting because the actor check looks like a guard, but it cannot undo an earlier action. Required checks still apply. Review lesson 4.4.|||Job bị bỏ qua chỉ nghĩa là lần này nó không bật thêm gì. Trang của GitHub nói auto-merge bị tắt khi người KHÔNG có quyền ghi đẩy commit; đồng nghiệp có quyền ghi không thuộc trường hợp đó. Chạy \"gh pr merge --disable-auto <URL của PR>\" và giữ ít người có quyền ghi. Phương án đầu hấp dẫn vì điều kiện actor trông như người gác, nhưng nó không huỷ được việc đã làm trước đó. Kiểm tra bắt buộc vẫn áp dụng. Xem lại bài 4.4."
          },
          {
            "question": "A closed-source product adds a GPL-3.0-only chart library to its React frontend. A teammate says: \"We are SaaS, users only reach us over the network, so GPL does not matter.\" What is the right move?|||Một sản phẩm mã đóng thêm thư viện biểu đồ GPL-3.0-only vào frontend React. Đồng đội nói: \"Mình là SaaS, người dùng chỉ truy cập qua mạng, nên GPL không thành vấn đề.\" Bước đi nào đúng?",
            "options": [
              "Agree: GPL duties start only when you hand over an installer or a physical device|||Đồng ý: nghĩa vụ GPL chỉ bắt đầu khi bạn giao bộ cài hoặc giao một thiết bị",
              "Hold the PR: that JavaScript is sent to users; judge it as shipped and ask legal|||Giữ PR: mã JavaScript đó được gửi tới người dùng; xét là phát đi, hỏi pháp chế",
              "Add a dated exception to the SaaS allow list, since the backend never loads it|||Thêm ngoại lệ có hạn vào chính sách SaaS, vì backend không hề nạp thư viện này",
              "Move it to devDependencies, so the license gate treats it as a build-only tool|||Chuyển nó sang devDependencies, để cổng giấy phép coi là công cụ chỉ dùng khi build"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The network-only case in GPL-3.0 is about interacting with a program without receiving a copy. A frontend bundle is downloaded to the browser, so lesson 4.5 judges it in the \"shipped\" context, where its sample policy says DENY; legal or the customer decides. The exception is tempting but uses the wrong context. devDependencies is only a label: the bundler still ships what you import. Review lesson 4.5.|||Trường hợp \"chỉ qua mạng\" trong GPL-3.0 là tương tác với chương trình mà không nhận bản sao. Gói frontend thì được tải về trình duyệt, nên bài 4.5 xét ở bối cảnh \"shipped\", nơi chính sách mẫu cho DENY; pháp chế hoặc khách hàng quyết. \"Thêm ngoại lệ\" hấp dẫn nhưng SAI vì dùng nhầm bối cảnh. devDependencies chỉ là cái nhãn: bundler vẫn đưa đi thứ bạn import. Xem lại bài 4.5."
          }
        ]
      },
    },
  ],
};
