/**
 * devsecops — Chapter 7 — SBOM, signing and provenance / Chương 7 — SBOM, ký số và chứng nhận nguồn gốc
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T09:57. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — SBOM, signing and provenance|||Chương 7 — SBOM, ký số và chứng nhận nguồn gốc",
  description: "Chứng minh được thứ đang chạy là thứ bạn đã build.",
  lessons: [
    {
      title: "7.1 — SBOMs: CycloneDX vs SPDX, generating with Syft and cdxgen|||7.1 — SBOM: CycloneDX và SPDX, sinh bằng Syft và cdxgen",
      slug: "dso-7-1-sbom",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc một SBOM từng trường, so CycloneDX với SPDX, sinh từ mã nguồn và từ image, lưu kèm mỗi bản phát hành và tra nhanh bản nào dính khi có lỗ hổng mới kiểu Log4Shell.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · SBOM</span>
<h2>An SBOM is the "ingredients list" of your software: have it ready in quiet times, and when the next vulnerability hits you can answer "do we use that package?" in seconds</h2>
<p class="lead">Food packaging prints its ingredients so people with allergies know what to avoid. An <strong>SBOM</strong> (Software Bill of Materials) is that label for your application: which packages, which versions, and which package pulls in which. This lesson teaches you to read an SBOM line by line, compare the two standard formats <strong>CycloneDX</strong> and <strong>SPDX</strong>, generate an SBOM from source and from an image, store it with every release, and use it to ask "which of my releases contain this package?" the moment a vulnerability is announced. You will run a hand-written generate/check/query toolkit on your own lockfile.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Vulnerability scanning, SBOM and supply chain</a>: SBOMs come in two common formats, CycloneDX and SPDX; you can build one from the lockfile (the file that pins versions) or from the image; and when a new CVE (public vulnerability ID) appears you open the SBOM to check whether you are affected.</p></div>
<p>This lesson does not repeat those ideas. It digs into five places Docker 6.5 did not. A few words you will meet right away in the table below (full list in 🗂 at the end): <strong>purl</strong> = the standardised address of one package, for example <code>pkg:npm/demo-pdf@2.1.0</code>; <strong>bom-ref</strong> = an internal label that lets lines inside the SBOM point at each other; <strong>transitive</strong> = a package you did not install yourself but that another package pulled in; <strong>digest</strong> = a hash that identifies exactly one image and, unlike a tag, never changes.</p>
<table><thead><tr><th>Question</th><th>How this lesson answers it</th></tr></thead><tbody>
<tr><td>Which fields live inside an SBOM, and which decide whether it is usable?</td><td>Generate one yourself, then dissect each field (purl, bom-ref, hash, dependency graph)</td></tr>
<tr><td>How do CycloneDX and SPDX differ when they describe the same package?</td><td>Two outputs of the same data, side by side</td></tr>
<tr><td>How does generating from source differ from generating from an image?</td><td>A real run of a comparison: which packages exist on only one side</td></tr>
<tr><td>How do you "store it with every release" automatically and tamper-evidently?</td><td>Script + workflow + a sha256 fingerprint</td></tr>
<tr><td>How do you answer "the next Log4Shell" quickly, even for a deeply buried package?</td><td>A query tool that prints the path in, across the SBOMs of many releases</td></tr>
</tbody></table>
<p>Later in this chapter: <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2 VEX</a> (stating which vulnerabilities do <em>not</em> affect you), <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3 cosign</a> (signing so the SBOM cannot be quietly altered) and <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4 SLSA</a> (build provenance). This lesson only opens the topic and does not teach those.</p>

<h3>What an SBOM is for: three concrete jobs</h3>
<p><strong>Analogy:</strong> you buy a box of biscuits and the label says "contains peanuts". With no label, an allergic person can only taste-test. A real Node application usually drags in a great many transitive packages (packages you never installed by hand); without an ingredients list, every time bad news arrives you "taste-test" by running <code>grep</code> over each repository.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Answer "do we use package X?"</div><div class="lz-nsub">In December 2021, Log4Shell (CVE-2021-44228, remote code execution through Log4j 2 — see the Apache Log4j security page) made "where is Log4j in our systems?" the first question at many companies. Teams with an ingredients list queried it; teams without one went digging.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hand it to whoever needs it</div><div class="lz-nsub">Customers, auditors (a customer's ISO 27001 or SOC 2) or their security team often ask for a component list. In 2021 the US issued an executive order on national cybersecurity (EO 14028) that had NTIA define the "minimum elements" of an SBOM, and SBOMs have since become an increasingly common supplier requirement; outsourcing projects meet this early.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Track licences and origin</div><div class="lz-nsub">The same list shows which packages are GPL, which have no clear licence (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">4.5</a> turns that into policy), and where each came from.</div></div></div>
</div>
<p><strong>What an SBOM is not</strong> — the most harmful misunderstanding: it is <em>not</em> a vulnerability report, and it does not prove the software is safe. It is only the ingredients list <em>as declared</em>. Vulnerabilities appear when you match that list against a vulnerability database (OSV, GitHub Advisory…), which you can do at any time after release, even three months later. That is why an SBOM must be <em>kept</em>: new vulnerabilities are only announced after you have shipped.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build</span><span class="lz-d">From the lockfile or the freshly built image.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Generate SBOM</span><span class="lz-d">CycloneDX or SPDX, with Syft/cdxgen/Trivy.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Quality gate</span><span class="lz-d">Block an empty or incomplete SBOM.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Store with the release</span><span class="lz-d">Attach to the Release with a sha256 (7.3 will sign it).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Query on a new CVE</span><span class="lz-d">Ask the whole SBOM store: which release, which path.</span></div>
</div>

<h3>Anatomy of an SBOM: generated for real from a lockfile</h3>
<p>The fastest way to understand an SBOM is to generate one. The sample project <code>labflow-api</code> (named after the LabFlow project that runs through the course) has a <code>package-lock.json</code> with <em>fake</em> packages named <code>demo-*</code> — they are not real npm packages, so the lesson blames no one's library. The script below is a <strong>hand-written generator, not Syft or cdxgen</strong>: it reads a lockfile (<code>lockfileVersion</code> 2 or 3, what npm writes today) and prints CycloneDX 1.6. It works on your own project's lockfile and is short enough to read in full:</p>
<pre><code class="language-javascript">// hand-written, NOT Syft/cdxgen
// Reads package-lock.json -&gt; CycloneDX 1.6 SBOM
import fs from 'node:fs';
import crypto from 'node:crypto';

export const purl = (name, version) =&gt;
  &#96;pkg:npm/&#36;{name.startsWith('@') ? '%40' + name.slice(1) : name}@&#36;{version}&#96;;

const hashOf = (integrity) =&gt; {
  const m = /^(sha512|sha256|sha1)-(.+)$/.exec(integrity ?? '');
  if (!m) return [];
  const alg = { sha512: 'SHA-512', sha256: 'SHA-256', sha1: 'SHA-1' }[m[1]];
  return [{ alg, content: Buffer.from(m[2], 'base64').toString('hex') }];
};

// resolve like Node: nested node_modules first, then walk up
const resolveDep = (pkgs, fromPath, dep) =&gt; {
  let base = fromPath;
  for (;;) {
    const cand = (base ? base + '/' : '') + 'node_modules/' + dep;
    if (pkgs[cand]) return cand;
    if (!base) return null;
    const i = base.lastIndexOf('/node_modules/');
    base = i &lt; 0 ? '' : base.slice(0, i);            // go up one level
  }
};

export function lockToCycloneDX(lock) {
  const pkgs = lock.packages, root = pkgs[''];
  const rootRef = purl(root.name, root.version);
  const comps = new Map(), deps = new Map();
  for (const [path, p] of Object.entries(pkgs)) {
    if (path === '') continue;
    const name = path.split('node_modules/').pop();
    const ref = purl(name, p.version);
    if (!comps.has(ref)) comps.set(ref, {
      type: 'library', 'bom-ref': ref, name, version: p.version, purl: ref,
      scope: p.dev ? 'optional' : 'required',          // dev -&gt; optional
      hashes: hashOf(p.integrity),
      ...(p.license ? { licenses: [{ license: { id: p.license } }] } : {}),
    });
    else if (!p.dev) comps.get(ref).scope = 'required';
  }
  for (const [path, p] of Object.entries(pkgs)) {
    const ref = path === '' ? rootRef : purl(path.split('node_modules/').pop(), p.version);
    const want = { ...p.dependencies, ...p.optionalDependencies, ...(path === '' ? p.devDependencies : {}) };
    const set = deps.get(ref) ?? new Set();
    for (const d of Object.keys(want)) {
      const hit = resolveDep(pkgs, path, d);
      if (hit) set.add(purl(d, pkgs[hit].version));
    }
    deps.set(ref, set);
  }
  return {
    bomFormat: 'CycloneDX', specVersion: '1.6',
    serialNumber: 'urn:uuid:' + crypto.randomUUID(), version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: { components: [{ type: 'application', name: 'sbom-mini', version: '0.1.0' }] },
      component: { type: 'application', 'bom-ref': rootRef, name: root.name, version: root.version },
    },
    components: [...comps.values()],
    dependencies: [...deps].map(([ref, s]) =&gt; ({ ref, dependsOn: [...s].sort() })),
  };
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(process.argv[1].split(/[&#92;&#92;/]/).pop())) {
  const lock = JSON.parse(fs.readFileSync(process.argv[2] ?? 'package-lock.json', 'utf8'));
  process.stdout.write(JSON.stringify(lockToCycloneDX(lock), null, 2) + '&#92;n');
}</code></pre>
<p>Four parts deserve a close read: <code>purl</code> builds the package identifier; <code>hashOf</code> turns npm's <code>integrity</code> field (base64) into hex; <code>resolveDep</code> finds a dependency the way Node does (nested <code>node_modules</code> first, then walking up) so we can build the <strong>dependency graph</strong>; and the final <code>return</code> block is the CycloneDX skeleton. Run it:</p>
<pre><code class="language-bash">node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json</code></pre>
<p>Result on the sample (the script <code>01-sinh-cdx.sh</code> runs the command above and then looks inside with <code>jq</code>):</p>
<div class="out">--- đầu SBOM
{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "metadata": {
    "component": {
      "type": "application",
      "bom-ref": "pkg:npm/labflow-api@1.2.0",
      "name": "labflow-api",
      "version": "1.2.0"
    },
    "tools": {
      "components": [
        {
          "type": "application",
          "name": "sbom-mini",
          "version": "0.1.0"
        }
      ]
    }
  }
}
--- một thành phần
{
  "type": "library",
  "bom-ref": "pkg:npm/demo-pdf@2.1.0",
  "name": "demo-pdf",
  "version": "2.1.0",
  "purl": "pkg:npm/demo-pdf@2.1.0",
  "scope": "required",
  "hashes": [
    {
      "alg": "SHA-512",
      "content": "c7fbeaacd8a0badd38a4d2d1753625d331ad96c26e7d0cf60146a602e92835e9e4adc77f39ca5c9dd6dc4f0277dbdc67d43fbb7b19d745a91aa8a97355d8ec49"
    }
  ],
  "licenses": [
    {
      "license": {
        "id": "MIT"
      }
    }
  ]
}
--- đồ thị phụ thuộc
{"ref":"pkg:npm/labflow-api@1.2.0","dependsOn":["pkg:npm/demo-logger@2.3.0","pkg:npm/demo-pdf@2.1.0","pkg:npm/demo-router@4.1.0","pkg:npm/demo-testkit@1.4.2"]}
{"ref":"pkg:npm/demo-router@4.1.0","dependsOn":["pkg:npm/demo-pathkit@1.2.0"]}
{"ref":"pkg:npm/demo-pathkit@1.2.0","dependsOn":[]}
{"ref":"pkg:npm/demo-pdf@2.1.0","dependsOn":["pkg:npm/demo-logger@2.3.0"]}
{"ref":"pkg:npm/demo-logger@2.3.0","dependsOn":[]}
{"ref":"pkg:npm/demo-testkit@1.4.2","dependsOn":["pkg:npm/demo-assert@2.0.1"]}
{"ref":"pkg:npm/demo-assert@2.0.1","dependsOn":[]}
--- đếm
thành phần: 6, trong đó vào bản chạy (required): 4, chỉ để dev (optional): 2</div>
<p>Read the fields in the order you will need them when querying:</p>
<div class="kv-grid">
<div class="kv"><span class="k">purl (Package URL — standardised package address)</span><span class="v">Looks like <code>pkg:npm/demo-pdf@2.1.0</code>: ecosystem, name, version. It is the key for matching an SBOM to a vulnerability database. For npm scoped packages the <code>@</code> is written <code>%40</code>.</span></div>
<div class="kv"><span class="k">bom-ref (internal reference)</span><span class="v">A unique label for a component <em>within this file</em>, which the dependency graph points to. A duplicate label means a broken SBOM.</span></div>
<div class="kv"><span class="k">hashes (package fingerprints)</span><span class="v">The hash of the exact package file that was downloaded. Lets you prove "this exact package, not a same-named impostor".</span></div>
<div class="kv"><span class="k">dependencies (dependency graph)</span><span class="v">Who needs whom. Without it you know "what is there" but not "how it got in" — so you do not know which package to upgrade to get rid of it.</span></div>
<div class="kv"><span class="k">scope</span><span class="v">In our sample, <code>required</code> means the package ships in the running build and <code>optional</code> means dev/test only. Each tool labels dev packages differently — read your tool's docs.</span></div>
<div class="kv"><span class="k">metadata.component (the subject)</span><span class="v">What this SBOM describes and which version. Without it the file floats free, with no idea which release it belongs to.</span></div>
</div>
<p>A widely cited minimum is the "minimum elements" report from the US agency NTIA, published 12 July 2021 under EO 14028 (see the source cards at the end). I do not quote its official list here; in spirit an SBOM is usually expected to carry: supplier, component name, version, identifiers (such as a purl), dependency relationships, author of the SBOM data, and timestamp. Our hand-written version covers most of these; the "supplier" is left for real tools.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — generating the SBOM from <code>package.json</code> instead of the lockfile.</strong> <code>package.json</code> only records version <em>ranges</em> (<code>^2.0.0</code>), not what was installed. An SBOM built from ranges is a guess: the vulnerability may sit in <code>2.0.1</code> while you installed <code>2.3.0</code>, or the reverse. Always generate from the committed lockfile (or from the built image), and make CI use <code>npm ci</code> so what is installed matches the lockfile.</p></div>

<h3>CycloneDX and SPDX: the same data in two formats</h3>
<p>These two formats are two "forms" for the same ingredients list. <strong>CycloneDX</strong> came out of the OWASP community and is designed close to application security and the supply chain. <strong>SPDX</strong> (Software Package Data Exchange) is developed by the Linux Foundation, started from the need to record licences clearly, and has been standardised internationally (ISO/IEC 5962:2021, per spdx.dev). <strong>CycloneDX</strong> is a standard too: ECMA-424 from Ecma International (2024, per cyclonedx.org) — so do not read this as "only SPDX is a standard". Both have JSON forms and the main tools can write both. The script <code>02-spdx.mjs</code> reads the CycloneDX SBOM above and writes it back as SPDX 2.3 JSON (also hand-written); here are both formats describing the same package <code>demo-pdf</code>:</p>
<div class="out">=== CycloneDX: thành phần demo-pdf ===
{
  "type": "library",
  "bom-ref": "pkg:npm/demo-pdf@2.1.0",
  "name": "demo-pdf",
  "version": "2.1.0",
  "purl": "pkg:npm/demo-pdf@2.1.0",
  "scope": "required"
}
=== SPDX: package demo-pdf ===
{
  "SPDXID": "SPDXRef-npm-demo-pdf-2.1.0",
  "name": "demo-pdf",
  "versionInfo": "2.1.0",
  "licenseDeclared": "MIT",
  "externalRefs": [
    {
      "referenceCategory": "PACKAGE-MANAGER",
      "referenceType": "purl",
      "referenceLocator": "pkg:npm/demo-pdf@2.1.0"
    }
  ]
}
=== SPDX: quan hệ liên quan demo-pdf ===
SPDXRef-npm-demo-pdf-2.1.0 DEPENDS_ON SPDXRef-npm-demo-logger-2.3.0
=== so khoá cấp cao ===
CycloneDX: bomFormat, specVersion, serialNumber, version, metadata, components, dependencies
SPDX     : spdxVersion, dataLicense, SPDXID, name, documentNamespace, creationInfo, packages, relationships</div>
<table><thead><tr><th></th><th>CycloneDX</th><th>SPDX</th></tr></thead><tbody>
<tr><td>Component name</td><td><code>components[]</code>, each with <code>name</code>, <code>version</code></td><td><code>packages[]</code>, each with <code>name</code>, <code>versionInfo</code></td></tr>
<tr><td>Package identifier (purl)</td><td>A built-in <code>purl</code> field</td><td>Inside <code>externalRefs</code>, type <code>purl</code></td></tr>
<tr><td>Who needs whom</td><td>The <code>dependencies</code> array (ref → dependsOn)</td><td>The <code>relationships</code> array, types <code>DEPENDS_ON</code>, <code>DESCRIBES</code>…</td></tr>
<tr><td>Licence</td><td><code>licenses</code> inside each component</td><td><code>licenseDeclared</code>/<code>licenseConcluded</code> — separating "what the author declared" from "what a reviewer concluded"</td></tr>
<tr><td>Strength by common use</td><td>Vulnerability scanners, application security</td><td>Licence compliance, legal/international-standard requirements</td></tr>
</tbody></table>
<p><strong>Which to choose?</strong> For the everyday security pipeline of a Node/Java project: CycloneDX, because scanners such as Trivy and Grype read it well and the dependency graph comes built in. If a customer or auditor asks for SPDX, export SPDX as well from the same source — one data source, two exports; do not maintain two by hand. Skip the "which is better" debate; the right question is "which format can the recipient read".</p>
<p>GitHub can also export a repository's SBOM in SPDX form from its dependency graph (see the GitHub Code Security docs) — handy for getting one right now, but it describes the <em>source</em> on GitHub, not the image you actually run.</p>

<h3>Generating with Syft and cdxgen (the real tools)</h3>
<p>The hand-written version above exists so you understand every field. In practice you use tools that are maintained and understand many ecosystems:</p>
<table><thead><tr><th>Tool</th><th>Character</th><th>Use when</th></tr></thead><tbody>
<tr><td><strong>Syft</strong> (Anchore)</td><td>Command-line tool that scans directories, images and archives; outputs CycloneDX, SPDX and its own format</td><td>You need an SBOM for an <em>image</em> with both OS packages and language packages</td></tr>
<tr><td><strong>cdxgen</strong> (the CycloneDX project)</td><td>Runs on Node, outputs CycloneDX; for many ecosystems the matching build tool may need to be installed to resolve the dependency tree correctly (read the project README)</td><td>You need a complete CycloneDX SBOM for a multi-language project straight from source</td></tr>
<tr><td><strong>Trivy</strong></td><td>The scanner you met in <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">lesson 5.2</a>; it also outputs SBOMs</td><td>You want one tool for both scanning and SBOMs</td></tr>
</tbody></table>
<pre><code class="language-bash"># Syft — from a directory (reads the lockfile) and from an image
syft scan dir:. -o cyclonedx-json=sbom.cdx.json
syft scan labflow-api:1.2.0 -o spdx-json=sbom.spdx.json

# cdxgen — install, then run inside the project directory
npm install -g @cyclonedx/cdxgen
cdxgen -o sbom.cdx.json

# Trivy — an image's SBOM, and the reverse: scan an existing SBOM
trivy image --format cyclonedx --output sbom.cdx.json labflow-api:1.2.0
trivy sbom sbom.cdx.json

# Grype (from the same company as Syft) scans an SBOM directly
grype sbom:./sbom.cdx.json</code></pre>
<pre><code class="language-bash"># Minimal path with a container (nothing to install; replace &lt;tag&gt; with an exact Syft version you pin)
docker run --rm -v "$PWD":/src anchore/syft:&lt;tag&gt; dir:/src -o cyclonedx-json=/src/syft.cdx.json
# cdxgen: npx @cyclonedx/cdxgen -o cdxgen.cdx.json
jq '.components | length' syft.cdx.json cdxgen.cdx.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Syft, cdxgen, Trivy, Grype or Docker) — on your machine you should see:</strong> each command produces a JSON file; open it with <code>jq '.components | length' sbom.cdx.json</code> and you get a number greater than 0; <code>jq -r '.specVersion, .bomFormat' sbom.cdx.json</code> prints <code>CycloneDX</code> and the format version. Flags can change between versions — run <code>syft --help</code>, <code>cdxgen --help</code> and follow each tool's official install page, and pin an exact version in CI (never <code>latest</code>). For any flag not verified against a specific version, check the <code>--help</code> of the exact version you pin. <strong>Done when:</strong> two different tools give two files for the same project and you can compare their component counts — a difference is normal, and the next section explains why.</p></div>

<h3>Source versus image: each side sees half the truth</h3>
<p>Analogy: the <em>recipe</em> (lockfile) lists the ingredients you meant to use; the <em>sealed lunchbox</em> (image) holds what actually went in, including a spice sachet someone slipped in. To know what the customer eats, look in the lunchbox. To know where to fix the problem, read the recipe. You need both.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">App code + node_modules (npm ci --omit=dev)</span><span class="lz-v">The lockfile describes exactly this layer — but only the non-dev part</span></div>
<div class="lz-layer"><span class="lz-k">Globally installed tools (RUN npm i -g …)</span><span class="lz-v">Your project's lockfile knows nothing about these</span></div>
<div class="lz-layer"><span class="lz-k">Operating-system packages (apt/apk)</span><span class="lz-v">The lockfile does not know them; only the image has the OS package table</span></div>
<div class="lz-layer"><span class="lz-k">Base image</span><span class="lz-v">Brings along all the OS packages above</span></div>
</div>
<p>According to Syft's documentation, when pointed at a directory it prefers lockfiles, and when pointed at an image it reads the packages actually installed inside the layers. Docker is not used on the authoring machine, so the demo below is a <strong>simulation</strong>: <code>03-nguon-vs-anh.mjs</code> builds a "fake rootfs" like what <code>npm ci --omit=dev</code> + <code>npm i -g demo-cli</code> + a fake Debian base layer would leave behind, then scans it both ways. It keeps the rule "a directory reads the lockfile, an image reads installed packages" and ignores everything else Syft does (detectors for dozens of ecosystems, per-layer metadata…):</p>
<div class="out">MÔ PHỎNG (không phải Syft thật) — quy tắc theo tài liệu Syft: thư mục đọc lockfile, image đọc gói đã cài
SBOM từ MÃ NGUỒN (lockfile): 6 thành phần
SBOM từ IMAGE (rootfs giả)  : 7 thành phần
--- chỉ có ở mã nguồn (dev-dependency không vào image):
  pkg:npm/demo-testkit@1.4.2
  pkg:npm/demo-assert@2.0.1
--- chỉ có ở image (lockfile không hề nhắc):
  pkg:npm/demo-cli@3.1.0   &lt;- /usr/local/lib/node_modules/demo-cli/package.json
  pkg:deb/debian/demo-libssl@3.0.11-1?arch=arm64   &lt;- /var/lib/dpkg/status
  pkg:deb/debian/demo-zlib@1.2.13-1?arch=arm64   &lt;- /var/lib/dpkg/status
--- có ở cả hai: 4</div>
<ul>
<li><strong>Only in source:</strong> dev packages (<code>demo-testkit</code>, <code>demo-assert</code>). If they are not in the image they are not what the customer "eats" — but a poisoned dev package still runs on your CI machine (CI machines are targets too; chapter 8 covers that).</li>
<li><strong>Only in the image:</strong> globally installed tools and OS packages. This is usually where vulnerabilities "out of sight" live, because nobody sees them in the repo.</li>
</ul>
<table><thead><tr><th>Stage</th><th>Generate from</th><th>Purpose</th></tr></thead><tbody>
<tr><td>Pull request</td><td>The lockfile (fast, no build needed)</td><td>Early feedback to the author on which packages just changed</td></tr>
<tr><td>After building the image</td><td>The image about to be released</td><td>This is the "official" SBOM of the release</td></tr>
<tr><td>Daily/nightly</td><td>Re-scan stored SBOMs with the newest vulnerability data</td><td>Catch vulnerabilities announced <em>after</em> release</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing two tools' component counts and declaring one "wrong".</strong> Two SBOMs differing is normal: one counts dev packages and the other does not; one counts OS packages and the other only npm; nested packages are handled differently. Before comparing, note <em>where it was generated from</em> (directory or image), <em>whether dev is included</em>, and <em>which tool and version</em>. Put all three into the file name or the release notes.</p></div>

<h3>Storing it with every release</h3>
<p>An SBOM only pays off when a new vulnerability is announced — that is, <em>after</em> the release is already running. At that point you do not want to "rebuild v1.0.0 until it works" (the dependency tree may have changed because the registry changed). You want to open the SBOM file you saved at release time. Three principles: <strong>automatic</strong> (never depends on someone remembering), <strong>tied to the exact release</strong> (the tag name and, best, the image digest), and <strong>tamper-evident</strong> (a fingerprint now, a signature in 7.3).</p>
<p>The release script: generate, pass the gate, write a sha256, and attach to the GitHub Release with <code>gh release upload</code> (<code>--clobber</code> so a re-run does not fail). On Linux use <code>sha256sum</code>; on macOS use <code>shasum -a 256</code>; on Windows use <code>Get-FileHash</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# generate SBOM, gate it, write sha256, attach to the GitHub release.
set -euo pipefail
tag="&#36;{1:?cần tag, ví dụ v1.2.0}"   # stop at once if the tag is missing
node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json
node sbom-gate.mjs sbom.cdx.json
sha256sum sbom.cdx.json &gt; sbom.cdx.json.sha256
gh release upload "$tag" sbom.cdx.json sbom.cdx.json.sha256 --clobber</code></pre>
<p>A GitHub Actions workflow calls it whenever a Release is published. Two habits are worth noticing: the workflow-wide default permission is only <code>contents: read</code> and just this job gets <code>write</code>; and the tag name goes through the <strong>environment variable</strong> <code>TAG</code> before reaching the command, instead of putting <code>&#36;{{ … }}</code> directly in <code>run:</code>. Lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a> teaches pinning actions by SHA; here we leave <code>@v4</code> for brevity.</p>
<pre><code class="language-yaml">name: sbom-release
on:
  release:
    types: [published]
permissions:
  contents: read
jobs:
  sbom:
    runs-on: ubuntu-24.04
    permissions:
      contents: write   # only for gh release upload
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Sinh SBOM, kiểm cổng, đính vào bản phát hành
        env:   # the tag goes through an env var, not into the command
          TAG: &#36;{{ github.event.release.tag_name }}
          GH_TOKEN: &#36;{{ github.token }}
        run: ./release-sbom.sh "$TAG"</code></pre>
<p>Check the syntax for real with shellcheck and actionlint, and read the YAML back with js-yaml. One result deserves a careful read: I tried a workflow <em>deliberately written badly</em> (putting <code>github.event.release.tag_name</code> straight into <code>run:</code>) and actionlint 1.7.12 <strong>said nothing</strong>:</p>
<div class="out">=== shellcheck release-sbom.sh ===
sạch
=== actionlint ci/sbom-release.yml (viết đúng) ===
sạch
=== actionlint ci/sbom-release-bad.yml (nhúng thẳng tag vào run:) ===
mã thoát: 0
=== js-yaml đọc lại ci/sbom-release.yml ===
khoá cấp cao: name, on, permissions, jobs
quyền toàn workflow: {"contents":"read"} | quyền job sbom: {"contents":"write"}</div>
<p>Lesson: "the linter is silent" does not mean "safe". A tag name is a string chosen by whoever may create tags, so treat it as untrusted data and pass it through an environment variable; do not expect a tool to catch everything (workflow injection is covered in depth in chapter 8 and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>). For the "attach to the Release" part, the general release approach was taught in <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a>.</p>
<p>The fingerprint is the <code>sha256</code> of the SBOM file. A recipient downloads the file, recomputes it and compares with the <code>.sha256</code> file; one character off and it differs. Try it on the sample SBOM, then change one character (<code>demo-logger</code> to <code>demo-l0gger</code>):</p>
<div class="out">SHA2-256(sbom.cdx.json)= d59dc270541ecf9e8454c5a91711b870e18c543da4879ab9d948f8a9338ed987
--- sau khi ai đó sửa một ký tự:
SHA2-256(sbom.sua.json)= b100e0b29989d06b2cdec4d27e7df630a6a92442382ed55af74ce8c5e9827330</div>
<div class="callout warn"><p><strong>An important limit:</strong> anyone able to alter the SBOM file can also alter the <code>.sha256</code> file beside it. A fingerprint only detects accidents. Resisting deliberate tampering needs a <strong>signature</strong> (a private key signs, the public key verifies): lesson <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a> teaches signing and verifying (<code>cosign sign</code>/<code>verify</code>); the <em>attestation</em> (a signed statement bound to the image) and provenance (where and how it was built, for example <code>actions/attest-build-provenance</code>) belong to <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — tying the SBOM to a tag instead of a digest.</strong> A tag such as <code>v1.2.0</code> or <code>latest</code> can be repointed to a different image; a digest (hash of the content) cannot. Record both in the release notes: <code>v1.2.0</code> and the <code>sha256:…</code> of the image the SBOM describes. When you ask "which build is running in production", compare digests, not tags.</p></div>

<h3>A quality gate: a broken SBOM is worse than none</h3>
<p>An SBOM missing <code>version</code> or <code>purl</code> stops a vulnerability scanner from matching the package, and it <em>silently</em> reports "clean". That is the most dangerous kind of "false green". So before attaching it to a release, pass it through a gate. This checker is hand-written (<strong>not the official schema validator</strong> — the CycloneDX project has its own validation tool; use it when you need full standard compliance) and catches only the most common faults:</p>
<pre><code class="language-javascript">// sbom-gate.mjs &lt;sbom.cdx.json&gt; — cổng kiểm "SBOM này có dùng được không?" (tự viết, KHÔNG phải trình kiểm schema chính thức)
// ~~ gate: "is this SBOM usable?" (hand-written, NOT the official schema validator)
import fs from 'node:fs';
const bom = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const loi = [], canh = [];   // loi = block, canh = warn only
if (bom.bomFormat !== 'CycloneDX') loi.push('bomFormat phải là "CycloneDX"');
if (!bom.specVersion) loi.push('thiếu specVersion');
if (!bom.metadata?.timestamp) loi.push('thiếu metadata.timestamp (SBOM này sinh lúc nào?)');
const root = bom.metadata?.component;
if (!root?.name || !root?.version) loi.push('thiếu metadata.component name/version (SBOM này tả cái gì?)');
const refs = new Set();
for (const c of bom.components ?? []) {
  const ten = &#96;&#36;{c.name ?? '?'}@&#36;{c.version ?? '?'}&#96;;
  if (!c.name) loi.push('có thành phần không tên');
  if (!c.version) loi.push(&#96;&#36;{ten}: thiếu version&#96;);
  if (!c.purl) loi.push(&#96;&#36;{ten}: thiếu purl (khó khớp với CSDL lỗ hổng)&#96;);
  if (refs.has(c['bom-ref'])) loi.push(&#96;&#36;{ten}: bom-ref trùng &#36;{c['bom-ref']}&#96;);
  refs.add(c['bom-ref']);
  if (!c.hashes?.length) canh.push(&#96;&#36;{ten}: không có hash&#96;);
}
if (root) refs.add(root['bom-ref']);
for (const d of bom.dependencies ?? []) for (const r of [d.ref, ...d.dependsOn])
  if (!refs.has(r)) loi.push(&#96;đồ thị phụ thuộc trỏ tới &#36;{r} nhưng không có trong components&#96;);
if (!(bom.dependencies ?? []).length) canh.push('không có đồ thị phụ thuộc: chỉ biết "có gì", không biết "vào bằng đường nào"');
for (const x of loi) console.log('LỖI  ' + x);
for (const x of canh) console.log('CẢNH BÁO ' + x);
console.log(&#96;&#36;{bom.components?.length ?? 0} thành phần, &#36;{loi.length} lỗi, &#36;{canh.length} cảnh báo -&gt; &#36;{loi.length ? 'CHẶN' : 'QUA'}&#96;);
process.exit(loi.length ? 1 : 0);</code></pre>
<p>Run it on the good SBOM, then on one deliberately broken with <code>jq</code> (version removed, purl removed, a component duplicated, a dangling reference added, the generation time removed):</p>
<div class="out">=== SBOM tốt (sinh từ lockfile) ===
6 thành phần, 0 lỗi, 0 cảnh báo -&gt; QUA
mã thoát: 0

=== SBOM hỏng: xoá version của demo-pdf, xoá purl của demo-router, bom-ref trùng, tham chiếu treo ===
LỖI  thiếu metadata.timestamp (SBOM này sinh lúc nào?)
LỖI  demo-router@4.1.0: thiếu purl (khó khớp với CSDL lỗ hổng)
LỖI  demo-pdf@?: thiếu version
LỖI  demo-router@4.1.0: thiếu purl (khó khớp với CSDL lỗ hổng)
LỖI  demo-router@4.1.0: bom-ref trùng pkg:npm/demo-router@4.1.0
LỖI  đồ thị phụ thuộc trỏ tới pkg:npm/ma-ton-tai@9.9.9 nhưng không có trong components
7 thành phần, 6 lỗi, 0 cảnh báo -&gt; CHẶN
mã thoát: 1</div>
<p>Errors give a non-zero exit code, so the CI step containing it goes red and the release stops. The spirit of <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> applies: too many warnings get ignored, so only block on what is <em>certainly broken</em>; "no hash" stays a warning.</p>

<h3>Querying fast when "the next Log4Shell" lands</h3>
<p>Scenario: this morning there is news that a package <code>demo-logger</code> below <code>2.0.2</code> has a severe vulnerability (this lesson's <strong>fake</strong> advisory <code>DEMO-2026-0001</code>, not a real CVE). Your boss asks: "Which of our releases are hit? Is it deployed?" You have three releases, each with a stored SBOM. <code>sbom-find.mjs</code> walks every SBOM, finds the package by name, compares versions and <em>prints the path in</em> from the application to the package (a breadth-first walk of the dependency graph):</p>
<pre><code class="language-javascript">// sbom-find.mjs &lt;thư-mục-chứa-các-bản&gt; &lt;gói&gt; &lt;bản-đã-vá&gt; — "gói này nằm ở bản phát hành nào, qua đường nào?"
// ~~ "which releases contain this package, and through which path?"  (tự viết; so sánh phiên bản kiểu đơn giản x.y.z)
import fs from 'node:fs';
const [dir, pkg, fixed] = process.argv.slice(2);
const lt = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &lt; (y[i] ?? 0); return false; };
for (const tag of fs.readdirSync(dir).sort()) {   // each subfolder is one release
  const f = &#96;&#36;{dir}/&#36;{tag}/sbom.cdx.json&#96;;
  if (!fs.existsSync(f)) { console.log(&#96;&#36;{tag}: KHÔNG CÓ SBOM  &lt;- không trả lời được&#96;); continue; }
  const bom = JSON.parse(fs.readFileSync(f, 'utf8'));
  const hits = bom.components.filter((c) =&gt; c.name === pkg);
  if (!hits.length) { console.log(&#96;&#36;{tag}: không dùng &#36;{pkg}&#96;); continue; }
  const next = new Map(bom.dependencies.map((d) =&gt; [d.ref, d.dependsOn]));
  for (const c of hits) {
    // BFS from the root app to print the path in
    const root = bom.metadata.component['bom-ref'], prev = new Map([[root, null]]), q = [root];
    while (q.length) { const u = q.shift(); for (const v of next.get(u) ?? []) if (!prev.has(v)) { prev.set(v, u); q.push(v); } }
    const route = []; for (let x = c['bom-ref']; x; x = prev.get(x)) route.unshift(x.replace('pkg:npm/', ''));
    const bad = fixed &amp;&amp; lt(c.version, fixed);
    console.log(&#96;&#36;{tag}: &#36;{pkg}@&#36;{c.version} &#36;{bad ? 'BỊ ẢNH HƯỞNG (&lt; ' + fixed + ')' : 'ổn'}  đường: &#36;{route.join(' -&gt; ')}&#96;);
  }
}</code></pre>
<div class="out">=== A. Có SBOM lưu kèm mỗi bản phát hành ===
v1.0.0: demo-logger@1.9.0 BỊ ẢNH HƯỞNG (&lt; 2.0.2)  đường: labflow-api@1.0.0 -&gt; demo-logger@1.9.0
v1.1.0: demo-logger@1.9.0 BỊ ẢNH HƯỞNG (&lt; 2.0.2)  đường: labflow-api@1.1.0 -&gt; demo-pdf@2.0.0 -&gt; demo-logger@1.9.0
v1.1.0: demo-logger@2.3.0 ổn  đường: labflow-api@1.1.0 -&gt; demo-logger@2.3.0
v1.2.0: demo-logger@2.3.0 ổn  đường: labflow-api@1.2.0 -&gt; demo-logger@2.3.0

=== B. Cùng câu hỏi, chỉ bằng jq trên một SBOM ===
demo-logger@1.9.0  pkg:npm/demo-logger@1.9.0
demo-logger@2.3.0  pkg:npm/demo-logger@2.3.0

=== C. Bản không có SBOM ===
v0.9.0: KHÔNG CÓ SBOM  &lt;- không trả lời được</div>
<p>Reading the result: <code>v1.0.0</code> is hit directly; <code>v1.1.0</code> is hit <strong>in a hidden way</strong> — the top-level version (<code>2.3.0</code>) is fine, but <code>demo-pdf@2.0.0</code> carries its own nested <code>demo-logger@1.9.0</code>. Someone who only reads their own <code>package.json</code> would say "we use 2.3.0, we are safe" and be wrong. The path in also shows the way out: in v1.2.0, <code>demo-pdf</code> was upgraded to <code>2.1.0</code> and the nested copy is gone. Part C is what happens to <code>v0.9.0</code> if nobody stored an SBOM: you cannot answer, and must rebuild the tree from an old lockfile (if it still exists) or guess.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">v1.0.0</span><div class="lz-nbody"><div class="lz-ntitle">labflow-api → demo-logger@1.9.0</div><div class="lz-nsub">Hit directly: the application itself declares this package.</div></div></div>
<div class="lz-node"><span class="lz-badge">v1.1.0</span><div class="lz-nbody"><div class="lz-ntitle">labflow-api → demo-pdf@2.0.0 → demo-logger@1.9.0</div><div class="lz-nsub">Hit transitively: a nested copy inside demo-pdf. You need to upgrade <em>demo-pdf</em>, not <em>demo-logger</em>.</div></div></div>
<div class="lz-node"><span class="lz-badge">v1.2.0</span><div class="lz-nbody"><div class="lz-ntitle">labflow-api → demo-pdf@2.1.0 → demo-logger@2.3.0</div><div class="lz-nsub">Clean: only one demo-logger remains, and it is patched.</div></div></div>
</div>
<p>With real tools, the next step is to let a machine match the SBOMs against a vulnerability database (<code>grype sbom:…</code> or <code>trivy sbom …</code> as above) and to keep a queryable SBOM store. The <strong>OWASP Dependency-Track</strong> project is a platform that ingests SBOMs and monitors them continuously against new vulnerability data; before choosing any platform, check its official documentation. Deciding which to patch first belongs to <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a>, and "affected, but the code never reaches the faulty part" will be declared with VEX in <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">lesson 7.2</a>.</p>
<div class="callout danger"><p><strong>Attacker's angle / a real incident — xz-utils, 29 March 2024.</strong> Andres Freund announced on the oss-security list: a backdoor had been planted in xz/liblzma at the project's own source, targeting sshd, tracked as CVE-2024-3094; it was found because SSH logins used unusual amounts of CPU. A detail worth remembering: according to that message, part of the malicious code lived <em>only in the release tarballs</em> (a helper m4 build file present in the tarball but not in the git repository), so anyone reading only the git source would not see it. The affected versions are <strong>xz 5.6.0 and 5.6.1</strong>. Two lessons for SBOMs. One: it lets you answer "which of my releases contain liblzma 5.6.0 or 5.6.1?" in minutes instead of days — exactly the value of a per-release SBOM store. Two, and more important: <strong>an SBOM does not detect a backdoor</strong>. It only records "liblzma version X"; if X is a version poisoned at the source, the SBOM is still correct and still looks clean. Defence lives in other layers (pinning versions, verifying build provenance in 7.4, behaviour monitoring). And because the malware was in the tarball, not in git, an SBOM generated from git and one generated from what you actually ship can differ — generate the SBOM from exactly what you package.</p></div>

<h3>How it works at a company</h3>
<ul>
<li><strong>A DevOps intern's first week on a project</strong> will almost certainly hit one of three scenes: (1) the customer's security checklist has a line "provide an SBOM for every release"; (2) the pipeline already has a <code>syft</code>/<code>trivy</code>/<code>cdxgen</code> step and you are asked "why is this step red?"; (3) vulnerability news breaks, the security team asks "which services use package X" and you are asked to run the query. Customers of outsourcing companies (Japan, US, Europe) often bring their own checklist — read carefully which format they want (CycloneDX or SPDX), which format version, and when to submit.</li>
<li><strong>The typical flow:</strong> the pipeline generates an SBOM from the freshly built image, passes it through the quality gate, signs it (7.3), attaches it to the release or pushes it to an SBOM store; a nightly job re-scans the deployed SBOMs against new vulnerability data; results feed the triage process and patch SLA (chapter 10).</li>
<li><strong>Compliance evidence:</strong> when a customer demands ISO 27001/SOC 2, the SBOM attached to each release is an automatic evidence file, not a spreadsheet someone typed.</li>
<li>A <strong>security champion</strong> (a developer who takes on extra security duties in the team) is often the person who watches their team's service SBOMs and can answer "what is the path in for this package".</li>
</ul>

<h3>On cuongthai.com: what happens today, and when it is worth adopting</h3>
<div class="note-ct"><p>cuongthai.com builds its Docker images on the home machine, pushes them to GHCR, and the VPS pulls them and swaps containers with the script <code>deploy-nha.sh</code>; GitHub Actions only runs lint/typecheck. In that description there is no step that generates or stores an SBOM for each deployed image, so when vulnerability news arrives your "ingredients list" is <code>package-lock.json</code> at the commit that was built. For one person and one VPS that still works, as long as you can trace which commit the running image corresponds to (since the incident of 23/09/2026 the script fixes the commit SHA at the start; if images are also tagged with that SHA, the trace is nearly instant).</p></div>
<p>When you do not need it yet: a one-person project with no customers and no compliance requirement — the lockfile in Git is already a good-enough ingredients list. When it starts to pay off: (1) someone outside asks (a customer, an auditor, a team project graded on supply-chain security); (2) you have many images/services and can no longer remember which runs which version; (3) an image is reused on many machines. The smallest step, with no architecture change: add a line at the end of the deploy script that generates the SBOM of the image you just pushed (<code>syft scan IMAGE -o cyclonedx-json=…</code>), name it after the commit SHA, and keep it in a backed-up folder. Lesson <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5</a> teaches verifying the image inside that very script.</p>

<h3>Interviewers will ask</h3>
<table><thead><tr><th>Level</th><th>Question and a short model answer</th><th>Follow-up "why" + common mistakes</th></tr></thead><tbody>
<tr><td>Intern/fresher</td><td><strong>"What is an SBOM and what is it for?"</strong> An ingredients list of software: which packages, which versions, dependency relationships. It answers "do we use package X?" quickly when a new vulnerability appears, and can be handed to customers and auditors.</td><td>Follow-up: "Does an SBOM tell you the software has vulnerabilities?" — Not directly; you must match it against a vulnerability database. <em>Common mistake:</em> calling an SBOM a vulnerability report.</td></tr>
<tr><td>Intern/fresher</td><td><strong>"How do CycloneDX and SPDX differ?"</strong> Two standard formats for the same kind of data; CycloneDX is closer to application security, SPDX closer to licensing and international standards; the main tools write both, so choose by the recipient.</td><td>Follow-up: "What is a purl?" — a standardised package address, the key for matching vulnerability databases. <em>Common mistake:</em> arguing which is "better" instead of asking which format the recipient can read.</td></tr>
<tr><td>1–2 years</td><td><strong>"Generate the SBOM from the lockfile or from the image?"</strong> Both, in different roles: the lockfile for early feedback on a PR; the image for the official SBOM, since it contains OS packages and globally installed tools the lockfile does not know.</td><td>Follow-up: "Should dev packages be in the release SBOM?" — usually not, but state the configuration. <em>Common mistake:</em> knowing only one of the two, or generating from <code>package.json</code>.</td></tr>
<tr><td>3+ years</td><td><strong>"A critical CVE landed this morning and you run 40 services — how do you know within half an hour?"</strong> An SBOM store per <em>deployed</em> release (matched by digest), queried by purl including transitive packages, printing the path in so you know what to upgrade; then VEX to drop services that are not actually affected.</td><td>Follow-up: "Can an old SBOM be trusted?" — only if it matches exactly what is running and is signed. <em>Common mistake:</em> grepping only the current repository (missing deployed releases and transitive packages).</td></tr>
</tbody></table>

<h3>Step by step on your machine</h3>
<p>The steps below use Node 22+ and <code>jq</code> (macOS: <code>brew install jq</code>; Windows: <code>winget install jqlang.jq</code>; or use <code>node -e</code> instead). You can run them on the <code>package-lock.json</code> of any Node project (including the LabFlow copy you set up in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>) — it only needs a committed lockfile.</p>
<pre><code class="language-bash">mkdir sbom-lab &amp;&amp; cd sbom-lab
# copy sbom-mini.mjs, sbom-gate.mjs, sbom-find.mjs from the code above into here
cp /path/to/project/package-lock.json .
node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json
node sbom-gate.mjs sbom.cdx.json
jq '.components | length' sbom.cdx.json</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — generating an SBOM once and leaving it.</strong> An SBOM is a snapshot of build time. If the lockfile changes and you do not regenerate it, the SBOM lies. Tie generation to the release step itself (the workflow above); do not make it a manual chore "when someone remembers".</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Pick one of your Node projects with a committed <code>package-lock.json</code>. Generate an SBOM with <code>node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json</code> and run <code>node sbom-gate.mjs sbom.cdx.json</code>.</li>
<li>Use <code>jq</code> to count <code>required</code> and <code>optional</code> packages; find any transitive package with <code>jq -r '.components[] | select(.name == "PACKAGE-NAME") | .purl' sbom.cdx.json</code>.</li>
<li>Fetch an older lockfile with <code>mkdir -p old &amp;&amp; git show TAG:package-lock.json &gt; old/package-lock.json</code> (TAG is an older tag or commit of your project), generate an SBOM for it, place the two SBOMs at <code>bom/v-old/sbom.cdx.json</code> and <code>bom/v-new/sbom.cdx.json</code>, then run <code>node sbom-find.mjs bom PACKAGE-NAME 99.0.0</code> (99.0.0 only makes every version count as "older than the fix", so you can see the path in).</li>
<li>(If you can install it) run <code>syft scan dir:. -o cyclonedx-json=syft.cdx.json</code> and compare its component count with the hand-written one; write down why they differ.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>-> QUA</code> (or you read each ERROR line and fixed the source); step 3 prints at least one line with a path after "đường:" showing which packages the package travels through; and you can explain in words why the SBOMs of two releases can differ even with the same source code.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SBOM (Software Bill of Materials)</span><span class="v">The list of a software's components with versions and dependency relationships.</span></div>
<div class="kv"><span class="k">CycloneDX</span><span class="v">An SBOM format born in OWASP, close to application and supply-chain security.</span></div>
<div class="kv"><span class="k">SPDX (Software Package Data Exchange)</span><span class="v">The Linux Foundation's SBOM format, strong on licences; standard ISO/IEC 5962:2021.</span></div>
<div class="kv"><span class="k">purl (Package URL)</span><span class="v">A standardised string <code>pkg:ecosystem/name@version</code> identifying one package.</span></div>
<div class="kv"><span class="k">Dependency graph</span><span class="v">The map of which package needs which; shows the path in for a transitive package.</span></div>
<div class="kv"><span class="k">Transitive dependency</span><span class="v">A package you did not declare that another package pulled in.</span></div>
<div class="kv"><span class="k">Digest (content hash of an image)</span><span class="v">An image's fixed identity, unlike a tag that can be repointed to another image.</span></div>
<div class="kv"><span class="k">Attestation</span><span class="v">A signed statement about a product (for example "this SBOM belongs to this image"); signing is lesson 7.3, attestation/provenance lesson 7.4.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An SBOM is the declared ingredients list, not a vulnerability report: its value is answering "do we use package X, and through which path" after a vulnerability is announced.</li>
<li>CycloneDX (near security) and SPDX (near licensing) describe the same data; one source, several exports, chosen by the recipient.</li>
<li>From the lockfile gives early feedback; from the image gives the official version because it sees OS packages and globally installed tools; always record where it was generated from and with which tool.</li>
<li>Store the SBOM with every release, automatically, tied to a digest, with a sha256 — and a signature in lesson 7.3, since a fingerprint beside the file cannot stop a deliberate tamperer.</li>
<li>An SBOM missing version/purl is a "false green": pass it through a quality gate before release.</li>
<li>An SBOM does not detect a backdoor such as xz-utils; it tells you which of your releases contain the affected package, and defence lives in other layers.</li>
</ul>

<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CycloneDX — official site</span><span class="lc-sub">The specification, validation tools and a list of tools that support the CycloneDX format.</span></span>
</a>
<a class="link-card" href="https://spdx.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SPDX — official site</span><span class="lc-sub">The SPDX specification and licensing material, for when a customer asks for the SPDX format.</span></span>
</a>
<a class="link-card" href="https://www.ntia.gov/report/2021/minimum-elements-software-bill-materials-sbom" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NTIA — The Minimum Elements For an SBOM (12 July 2021)</span><span class="lc-sub">The report written under Executive Order 14028; read it for the official list of data fields an SBOM should carry.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — security page</span><span class="lc-sub">The authoritative source on Log4Shell (CVE-2021-44228): why "where do we use Log4j" became a survival question.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🕵</span>
  <span class="lc-body"><span class="lc-title">oss-security — the xz/liblzma announcement (29 March 2024)</span><span class="lc-sub">Andres Freund's original message about the backdoor in xz-utils.</span></span>
</a>
<a class="link-card" href="https://osv.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OSV — open-source vulnerability database</span><span class="lc-sub">Where to match the purls in an SBOM against published vulnerabilities.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · SBOM</span>
<h2>SBOM là "bảng thành phần" của phần mềm: có sẵn lúc bình yên thì khi lỗ hổng mới nổ, bạn trả lời "mình có dùng gói đó không?" trong vài giây</h2>
<p class="lead">Bao bì thực phẩm in rõ thành phần để người dị ứng biết đường tránh. <strong>SBOM</strong> (Software Bill of Materials — bảng kê vật liệu phần mềm) là tờ thành phần đó cho ứng dụng của bạn: gói nào, phiên bản nào, gói nào kéo theo gói nào. Bài này dạy đọc một SBOM từng dòng, so hai khuôn chuẩn <strong>CycloneDX</strong> và <strong>SPDX</strong>, sinh SBOM từ mã nguồn và từ image, lưu kèm mỗi bản phát hành, và dùng nó để tra "bản nào của tôi dính gói này" ngay khi có tin lỗ hổng. Bạn sẽ chạy thật một bộ sinh/kiểm/tra tự viết trên lockfile của chính bạn.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a>: SBOM có hai khuôn phổ biến là CycloneDX và SPDX; có thể lập SBOM theo lockfile (tệp khoá phiên bản) hoặc theo image; và khi có CVE (mã lỗ hổng công khai) mới thì mở SBOM ra tra xem mình có dính không.</p></div>
<p>Bài này không lặp lại các ý đó. Nó đi sâu vào năm chỗ mà Docker 6.5 chưa đào. Vài từ sẽ gặp ngay trong bảng dưới (đầy đủ ở 🗂 cuối bài): <strong>purl</strong> = địa chỉ chuẩn hoá của một gói, ví dụ <code>pkg:npm/demo-pdf@2.1.0</code>; <strong>bom-ref</strong> = nhãn nội bộ để các dòng trong SBOM trỏ vào nhau; <strong>bắc cầu (transitive)</strong> = gói bạn không tự cài mà do gói khác kéo theo; <strong>digest</strong> = mã băm định danh đúng một image, không đổi như tag.</p>
<table><thead><tr><th>Câu hỏi</th><th>Bài này trả lời bằng</th></tr></thead><tbody>
<tr><td>Bên trong một SBOM có những trường nào, cái nào quyết định nó dùng được hay không?</td><td>Tự sinh một SBOM rồi mổ từng trường (purl, bom-ref, hash, đồ thị phụ thuộc)</td></tr>
<tr><td>CycloneDX và SPDX khác nhau ở đâu khi nhìn cùng một gói?</td><td>Hai bản của cùng một dữ liệu, đặt cạnh nhau</td></tr>
<tr><td>Sinh từ mã nguồn khác sinh từ image cụ thể thế nào?</td><td>Một phép so chạy thật: gói nào chỉ có ở một bên</td></tr>
<tr><td>"Lưu kèm mỗi bản phát hành" làm sao cho tự động và không bị sửa?</td><td>Script + workflow + dấu vân tay sha256</td></tr>
<tr><td>Tra nhanh "Log4Shell tiếp theo" ra sao, kể cả gói nằm sâu?</td><td>Công cụ tra theo đường vào, trên SBOM của nhiều bản phát hành</td></tr>
</tbody></table>
<p>Các bài kế tiếp trong chương: <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2 VEX</a> (nói rõ lỗ hổng nào <em>không</em> ảnh hưởng bạn), <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3 cosign</a> (ký để SBOM không bị sửa lén) và <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4 SLSA</a> (chứng nhận nguồn gốc build). Bài này chỉ mở đầu, không dạy lấn sang đó.</p>

<h3>SBOM để làm gì: ba việc cụ thể</h3>
<p><strong>Liên tưởng:</strong> bạn mua hộp bánh, nhìn bao bì thấy "có đậu phộng". Nếu bao bì không in gì, người dị ứng chỉ còn cách ăn thử. Một ứng dụng Node thật thường kéo theo rất nhiều gói bắc cầu mà bạn chưa từng cài tay; không có bảng thành phần, mỗi khi có tin xấu bạn "ăn thử" bằng cách <code>grep</code> từng kho mã.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trả lời "có dùng gói X không?"</div><div class="lz-nsub">Tháng 12/2021, Log4Shell (CVE-2021-44228, thực thi mã từ xa qua Log4j 2 — trang bảo mật Apache Log4j) làm câu hỏi đầu tiên của nhiều công ty là "Log4j nằm ở đâu trong hệ thống của mình?". Ai có bảng thành phần thì tra, ai không thì đi lục.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đưa cho người cần xem</div><div class="lz-nsub">Khách hàng, kiểm toán viên (ISO 27001, SOC 2 của khách) hoặc đội bảo mật phía họ thường đòi danh sách thành phần. Năm 2021 Mỹ ban hành sắc lệnh về an ninh mạng quốc gia (EO 14028) giao NTIA nêu "yếu tố tối thiểu" của SBOM, và từ đó SBOM thành yêu cầu ngày càng phổ biến với nhà cung cấp phần mềm; dự án outsourcing gặp cái này rất sớm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Theo dõi giấy phép và nguồn gốc</div><div class="lz-nsub">Cùng một danh sách cho biết gói nào GPL, gói nào không rõ giấy phép (bài <a href="/courses/devsecops/learn?lessonSlug=dso-4-5-giay-phep">4.5</a> sẽ chốt chính sách), và gói nào kéo từ đâu.</div></div></div>
</div>
<p><strong>SBOM không phải là gì</strong> — hiểu nhầm này gây hại nhất: nó <em>không</em> phải báo cáo lỗ hổng, và cũng không chứng minh phần mềm an toàn. Nó chỉ là bảng thành phần <em>đã khai</em>. Lỗ hổng xuất hiện khi bạn đối chiếu bảng đó với cơ sở dữ liệu lỗ hổng (OSV, GitHub Advisory…), việc này làm bất cứ lúc nào sau khi phát hành, kể cả khi bản đó đã chạy ba tháng. Đó là lý do SBOM phải <em>giữ lại</em>: lỗ hổng mới chỉ được công bố sau khi bạn đã ship.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Build</span><span class="lz-d">Từ lockfile hoặc image vừa dựng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sinh SBOM</span><span class="lz-d">CycloneDX hoặc SPDX, bằng Syft/cdxgen/Trivy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm cổng</span><span class="lz-d">SBOM rỗng hoặc thiếu trường thì chặn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lưu kèm bản phát hành</span><span class="lz-d">Gắn vào Release, kèm sha256 (7.3 sẽ ký).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tra khi có CVE mới</span><span class="lz-d">Hỏi cả kho SBOM: bản nào, đường nào.</span></div>
</div>

<h3>Giải phẫu một SBOM: sinh thật từ một lockfile</h3>
<p>Cách nhanh nhất để hiểu SBOM là tự sinh một cái. Dự án mẫu <code>labflow-api</code> (tên theo đề tài LabFlow xuyên suốt khoá) có <code>package-lock.json</code> với các gói <em>giả</em> tên <code>demo-*</code> — không phải gói thật trên npm, để bài không gán lỗi cho gói của ai. Script dưới là <strong>bộ sinh tự viết, không phải Syft hay cdxgen</strong>: nó đọc lockfile (<code>lockfileVersion</code> 2 hoặc 3 — loại npm hiện dùng) và in CycloneDX 1.6. Nó chạy trên lockfile của chính dự án bạn, và đủ ngắn để đọc hết:</p>
<pre><code class="language-javascript">// sbom-mini.mjs — tự viết, KHÔNG phải Syft/cdxgen
// Đọc package-lock.json (lockfileVersion 2/3) -&gt; SBOM CycloneDX 1.6 (JSON)
import fs from 'node:fs';
import crypto from 'node:crypto';

export const purl = (name, version) =&gt;
  &#96;pkg:npm/&#36;{name.startsWith('@') ? '%40' + name.slice(1) : name}@&#36;{version}&#96;;

const hashOf = (integrity) =&gt; {
  const m = /^(sha512|sha256|sha1)-(.+)$/.exec(integrity ?? '');
  if (!m) return [];
  const alg = { sha512: 'SHA-512', sha256: 'SHA-256', sha1: 'SHA-1' }[m[1]];
  return [{ alg, content: Buffer.from(m[2], 'base64').toString('hex') }];
};

// tìm gói dep theo cách Node tìm: node_modules lồng nhau trước, rồi đi lên
const resolveDep = (pkgs, fromPath, dep) =&gt; {
  let base = fromPath;
  for (;;) {
    const cand = (base ? base + '/' : '') + 'node_modules/' + dep;
    if (pkgs[cand]) return cand;
    if (!base) return null;
    const i = base.lastIndexOf('/node_modules/');
    base = i &lt; 0 ? '' : base.slice(0, i);            // đi lên một tầng
  }
};

export function lockToCycloneDX(lock) {
  const pkgs = lock.packages, root = pkgs[''];
  const rootRef = purl(root.name, root.version);
  const comps = new Map(), deps = new Map();
  for (const [path, p] of Object.entries(pkgs)) {
    if (path === '') continue;
    const name = path.split('node_modules/').pop();
    const ref = purl(name, p.version);
    if (!comps.has(ref)) comps.set(ref, {
      type: 'library', 'bom-ref': ref, name, version: p.version, purl: ref,
      scope: p.dev ? 'optional' : 'required',          // dev -&gt; optional
      hashes: hashOf(p.integrity),
      ...(p.license ? { licenses: [{ license: { id: p.license } }] } : {}),
    });
    else if (!p.dev) comps.get(ref).scope = 'required';
  }
  for (const [path, p] of Object.entries(pkgs)) {
    const ref = path === '' ? rootRef : purl(path.split('node_modules/').pop(), p.version);
    const want = { ...p.dependencies, ...p.optionalDependencies, ...(path === '' ? p.devDependencies : {}) };
    const set = deps.get(ref) ?? new Set();
    for (const d of Object.keys(want)) {
      const hit = resolveDep(pkgs, path, d);
      if (hit) set.add(purl(d, pkgs[hit].version));
    }
    deps.set(ref, set);
  }
  return {
    bomFormat: 'CycloneDX', specVersion: '1.6',
    serialNumber: 'urn:uuid:' + crypto.randomUUID(), version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: { components: [{ type: 'application', name: 'sbom-mini', version: '0.1.0' }] },
      component: { type: 'application', 'bom-ref': rootRef, name: root.name, version: root.version },
    },
    components: [...comps.values()],
    dependencies: [...deps].map(([ref, s]) =&gt; ({ ref, dependsOn: [...s].sort() })),
  };
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(process.argv[1].split(/[&#92;&#92;/]/).pop())) {
  const lock = JSON.parse(fs.readFileSync(process.argv[2] ?? 'package-lock.json', 'utf8'));
  process.stdout.write(JSON.stringify(lockToCycloneDX(lock), null, 2) + '&#92;n');
}</code></pre>
<p>Bốn chỗ đáng đọc: hàm <code>purl</code> tạo mã định danh gói; <code>hashOf</code> đổi trường <code>integrity</code> của npm (dạng base64) thành hex; <code>resolveDep</code> tìm gói phụ thuộc theo đúng cách Node tìm (thư mục <code>node_modules</code> lồng nhau trước, rồi đi lên) để dựng được <strong>đồ thị phụ thuộc</strong>; và khối <code>return</code> cuối là khung CycloneDX. Chạy thử:</p>
<pre><code class="language-bash">node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json</code></pre>
<p>Kết quả trên bản mẫu (script <code>01-sinh-cdx.sh</code> chạy lệnh trên rồi nhìn vào bên trong bằng <code>jq</code>):</p>
<div class="out">--- đầu SBOM
{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "metadata": {
    "component": {
      "type": "application",
      "bom-ref": "pkg:npm/labflow-api@1.2.0",
      "name": "labflow-api",
      "version": "1.2.0"
    },
    "tools": {
      "components": [
        {
          "type": "application",
          "name": "sbom-mini",
          "version": "0.1.0"
        }
      ]
    }
  }
}
--- một thành phần
{
  "type": "library",
  "bom-ref": "pkg:npm/demo-pdf@2.1.0",
  "name": "demo-pdf",
  "version": "2.1.0",
  "purl": "pkg:npm/demo-pdf@2.1.0",
  "scope": "required",
  "hashes": [
    {
      "alg": "SHA-512",
      "content": "c7fbeaacd8a0badd38a4d2d1753625d331ad96c26e7d0cf60146a602e92835e9e4adc77f39ca5c9dd6dc4f0277dbdc67d43fbb7b19d745a91aa8a97355d8ec49"
    }
  ],
  "licenses": [
    {
      "license": {
        "id": "MIT"
      }
    }
  ]
}
--- đồ thị phụ thuộc
{"ref":"pkg:npm/labflow-api@1.2.0","dependsOn":["pkg:npm/demo-logger@2.3.0","pkg:npm/demo-pdf@2.1.0","pkg:npm/demo-router@4.1.0","pkg:npm/demo-testkit@1.4.2"]}
{"ref":"pkg:npm/demo-router@4.1.0","dependsOn":["pkg:npm/demo-pathkit@1.2.0"]}
{"ref":"pkg:npm/demo-pathkit@1.2.0","dependsOn":[]}
{"ref":"pkg:npm/demo-pdf@2.1.0","dependsOn":["pkg:npm/demo-logger@2.3.0"]}
{"ref":"pkg:npm/demo-logger@2.3.0","dependsOn":[]}
{"ref":"pkg:npm/demo-testkit@1.4.2","dependsOn":["pkg:npm/demo-assert@2.0.1"]}
{"ref":"pkg:npm/demo-assert@2.0.1","dependsOn":[]}
--- đếm
thành phần: 6, trong đó vào bản chạy (required): 4, chỉ để dev (optional): 2</div>
<p>Đọc từng trường theo thứ tự ưu tiên khi tra cứu:</p>
<div class="kv-grid">
<div class="kv"><span class="k">purl (Package URL — địa chỉ gói chuẩn hoá)</span><span class="v">Dạng <code>pkg:npm/demo-pdf@2.1.0</code>: hệ gói, tên, phiên bản. Là chìa khoá để khớp SBOM với cơ sở dữ liệu lỗ hổng. Gói có scope npm viết <code>@</code> thành <code>%40</code>.</span></div>
<div class="kv"><span class="k">bom-ref (tham chiếu nội bộ)</span><span class="v">Nhãn duy nhất của một thành phần <em>trong tệp này</em>, để đồ thị phụ thuộc trỏ tới. Trùng nhãn là SBOM hỏng.</span></div>
<div class="kv"><span class="k">hashes (dấu vân tay gói)</span><span class="v">Băm của đúng tệp gói đã tải. Cho phép chứng minh "đúng gói này, không phải gói trùng tên".</span></div>
<div class="kv"><span class="k">dependencies (đồ thị phụ thuộc)</span><span class="v">Ai cần ai. Thiếu cái này bạn biết "có gì" nhưng không biết "vào bằng đường nào" — không biết nên nâng cấp gói nào để thoát.</span></div>
<div class="kv"><span class="k">scope (phạm vi)</span><span class="v">Trong bản mẫu: <code>required</code> là gói vào bản chạy, <code>optional</code> là chỉ để dev/test. Mỗi công cụ gắn nhãn dev một cách khác nhau — đọc tài liệu công cụ của bạn.</span></div>
<div class="kv"><span class="k">metadata.component (đối tượng được mô tả)</span><span class="v">SBOM này nói về cái gì và phiên bản nào. Thiếu nó, tệp SBOM trôi nổi không biết thuộc bản phát hành nào.</span></div>
</div>
<p>Một mức tối thiểu được nhiều nơi nhắc tới là báo cáo "yếu tố tối thiểu" (minimum elements) của cơ quan NTIA (Mỹ), công bố 12/07/2021 theo EO 14028 (xem thẻ nguồn ở cuối bài). Tôi không trích nguyên danh sách chính thức ở đây; tinh thần là một SBOM thường đòi: nhà cung cấp, tên thành phần, phiên bản, mã định danh (như purl), quan hệ phụ thuộc, tác giả dữ liệu SBOM và thời điểm sinh. Bản tự viết của chúng ta phủ phần lớn những mục này; phần "nhà cung cấp" thì để công cụ thật lo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — SBOM sinh từ <code>package.json</code> chứ không phải lockfile.</strong> <code>package.json</code> chỉ ghi khoảng phiên bản (<code>^2.0.0</code>), không ghi phiên bản đã cài. SBOM theo khoảng là đoán; một hôm lỗ hổng nằm ở <code>2.0.1</code> mà bạn cài <code>2.3.0</code>, và ngược lại. Luôn sinh từ lockfile đã commit (hoặc từ image đã dựng), và để CI dùng <code>npm ci</code> để thứ cài ra khớp lockfile.</p></div>

<h3>CycloneDX và SPDX: cùng một dữ liệu, hai khuôn</h3>
<p>Hai khuôn này là hai "mẫu biểu" cho cùng một bảng thành phần. <strong>CycloneDX</strong> xuất phát từ cộng đồng OWASP, thiết kế sát nhu cầu bảo mật ứng dụng và chuỗi cung ứng. <strong>SPDX</strong> (Software Package Data Exchange) do Linux Foundation phát triển, xuất phát từ nhu cầu ghi rõ giấy phép, và đã được chuẩn hoá quốc tế (ISO/IEC 5962:2021, theo spdx.dev). <strong>CycloneDX</strong> cũng là chuẩn: ECMA-424 của Ecma International (2024, theo cyclonedx.org) — đừng hiểu nhầm "chỉ SPDX mới là chuẩn". Cả hai có JSON và đều được các công cụ chính ghi ra được. Script <code>02-spdx.mjs</code> đọc SBOM CycloneDX ở trên và ghi lại thành SPDX 2.3 JSON (cũng tự viết); xem hai khuôn tả cùng gói <code>demo-pdf</code>:</p>
<div class="out">=== CycloneDX: thành phần demo-pdf ===
{
  "type": "library",
  "bom-ref": "pkg:npm/demo-pdf@2.1.0",
  "name": "demo-pdf",
  "version": "2.1.0",
  "purl": "pkg:npm/demo-pdf@2.1.0",
  "scope": "required"
}
=== SPDX: package demo-pdf ===
{
  "SPDXID": "SPDXRef-npm-demo-pdf-2.1.0",
  "name": "demo-pdf",
  "versionInfo": "2.1.0",
  "licenseDeclared": "MIT",
  "externalRefs": [
    {
      "referenceCategory": "PACKAGE-MANAGER",
      "referenceType": "purl",
      "referenceLocator": "pkg:npm/demo-pdf@2.1.0"
    }
  ]
}
=== SPDX: quan hệ liên quan demo-pdf ===
SPDXRef-npm-demo-pdf-2.1.0 DEPENDS_ON SPDXRef-npm-demo-logger-2.3.0
=== so khoá cấp cao ===
CycloneDX: bomFormat, specVersion, serialNumber, version, metadata, components, dependencies
SPDX     : spdxVersion, dataLicense, SPDXID, name, documentNamespace, creationInfo, packages, relationships</div>
<table><thead><tr><th></th><th>CycloneDX</th><th>SPDX</th></tr></thead><tbody>
<tr><td>Tên thành phần</td><td><code>components[]</code> mỗi mục có <code>name</code>, <code>version</code></td><td><code>packages[]</code> mỗi mục có <code>name</code>, <code>versionInfo</code></td></tr>
<tr><td>Mã định danh gói (purl)</td><td>Trường <code>purl</code> sẵn có</td><td>Nằm trong <code>externalRefs</code>, loại <code>purl</code></td></tr>
<tr><td>Ai cần ai</td><td>Mảng <code>dependencies</code> (ref → dependsOn)</td><td>Mảng <code>relationships</code>, loại <code>DEPENDS_ON</code>, <code>DESCRIBES</code>…</td></tr>
<tr><td>Giấy phép</td><td><code>licenses</code> trong từng thành phần</td><td><code>licenseDeclared</code>/<code>licenseConcluded</code> — phân biệt "tác giả khai" với "người rà soát kết luận"</td></tr>
<tr><td>Điểm mạnh theo thói quen dùng</td><td>Công cụ quét lỗ hổng, bảo mật ứng dụng</td><td>Tuân thủ giấy phép, yêu cầu pháp lý/chuẩn quốc tế</td></tr>
</tbody></table>
<p><strong>Chọn cái nào?</strong> Cho đường ống bảo mật của dự án Node/Java thường ngày: CycloneDX, vì các máy quét như Trivy, Grype đọc nó tốt và đồ thị phụ thuộc đi kèm sẵn. Khách hàng hay kiểm toán yêu cầu SPDX thì xuất thêm SPDX từ cùng nguồn — một nguồn dữ liệu, hai bản xuất, đừng duy trì tay hai bản. Đừng bắt đầu cuộc tranh luận "cái nào tốt hơn"; câu hỏi đúng là "người nhận SBOM đọc được khuôn nào".</p>
<p>Cùng lúc, GitHub cũng xuất được SBOM của kho mã ở dạng SPDX từ đồ thị phụ thuộc của nó (xem tài liệu GitHub Code Security) — tiện để có ngay một bản, nhưng đó là SBOM của <em>mã nguồn</em> trên GitHub, không phải của image bạn thực sự chạy.</p>

<h3>Sinh bằng Syft và cdxgen (công cụ thật)</h3>
<p>Bản tự viết ở trên để bạn hiểu từng trường. Trong thực tế bạn dùng công cụ có người bảo trì và hiểu nhiều hệ ngôn ngữ:</p>
<table><thead><tr><th>Công cụ</th><th>Đặc điểm</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><strong>Syft</strong> (Anchore)</td><td>Công cụ dòng lệnh quét thư mục, image, kho lưu trữ; xuất CycloneDX, SPDX và khuôn riêng của nó</td><td>Cần SBOM cho <em>image</em> với đủ gói hệ điều hành lẫn gói ngôn ngữ</td></tr>
<tr><td><strong>cdxgen</strong> (dự án CycloneDX)</td><td>Chạy bằng Node, xuất CycloneDX; nhiều hệ ngôn ngữ có thể cần công cụ build của hệ đó có sẵn để dựng đúng cây phụ thuộc (đọc README của dự án)</td><td>Cần SBOM CycloneDX đầy đủ cho dự án đa ngôn ngữ ngay từ mã nguồn</td></tr>
<tr><td><strong>Trivy</strong></td><td>Máy quét bạn đã gặp ở <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">bài 5.2</a>; cũng xuất SBOM</td><td>Muốn dùng một công cụ cho cả quét lẫn SBOM</td></tr>
</tbody></table>
<pre><code class="language-bash"># Syft — từ thư mục mã (đọc lockfile) và từ image
syft scan dir:. -o cyclonedx-json=sbom.cdx.json
syft scan labflow-api:1.2.0 -o spdx-json=sbom.spdx.json

# cdxgen — cài rồi chạy trong thư mục dự án
npm install -g @cyclonedx/cdxgen
cdxgen -o sbom.cdx.json

# Trivy — SBOM của image, và ngược lại: quét một SBOM đã có
trivy image --format cyclonedx --output sbom.cdx.json labflow-api:1.2.0
trivy sbom sbom.cdx.json

# Grype (cùng nhà Anchore) quét thẳng SBOM
grype sbom:./sbom.cdx.json</code></pre>
<pre><code class="language-bash"># Đường chạy tối thiểu bằng container (không cần cài; thay &lt;tag&gt; bằng đúng phiên bản Syft bạn ghim)
docker run --rm -v "$PWD":/src anchore/syft:&lt;tag&gt; dir:/src -o cyclonedx-json=/src/syft.cdx.json
# cdxgen: npx @cyclonedx/cdxgen -o cdxgen.cdx.json
jq '.components | length' syft.cdx.json cdxgen.cdx.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Syft, cdxgen, Trivy, Grype, Docker) — trên máy bạn, cần thấy:</strong> mỗi lệnh sinh một tệp JSON; mở bằng <code>jq '.components | length' sbom.cdx.json</code> ra một con số lớn hơn 0; <code>jq -r '.specVersion, .bomFormat' sbom.cdx.json</code> in <code>CycloneDX</code> và số phiên bản khuôn. Cú pháp cờ có thể đổi theo bản — gõ <code>syft --help</code>, <code>cdxgen --help</code> và theo trang cài đặt chính thức của từng công cụ, ghim phiên bản cụ thể trong CI (đừng để <code>latest</code>). Cờ nào chưa kiểm ở một phiên bản cụ thể thì kiểm với <code>--help</code> của đúng phiên bản bạn ghim. <strong>Đạt khi:</strong> hai công cụ khác nhau cho cùng dự án ra hai tệp, và bạn so được số thành phần của chúng — chênh lệch là chuyện bình thường, bài tiếp theo giải thích vì sao.</p></div>

<h3>Sinh từ mã nguồn khác sinh từ image: mỗi bên thấy một nửa sự thật</h3>
<p>Liên tưởng: <em>công thức</em> nấu ăn (lockfile) liệt kê nguyên liệu đáng lẽ dùng; <em>hộp cơm đã đóng</em> (image) là thứ thật sự đã vào hộp, kể cả gói gia vị ai đó bỏ thêm. Muốn biết khách ăn gì thì xem hộp cơm. Muốn biết lỗi nằm ở đâu để sửa thì xem công thức. Cần cả hai.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã ứng dụng + node_modules (npm ci --omit=dev)</span><span class="lz-v">Lockfile mô tả đúng tầng này — nhưng chỉ phần không phải dev</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ cài toàn cục (RUN npm i -g …)</span><span class="lz-v">Lockfile của dự án không hề biết</span></div>
<div class="lz-layer"><span class="lz-k">Gói hệ điều hành (apt/apk)</span><span class="lz-v">Lockfile không biết; chỉ image mới có bảng gói của hệ điều hành</span></div>
<div class="lz-layer"><span class="lz-k">Ảnh nền (base image)</span><span class="lz-v">Mang theo toàn bộ gói hệ điều hành ở trên</span></div>
</div>
<p>Theo tài liệu của Syft, khi nhắm vào thư mục nó ưu tiên đọc lockfile, còn khi nhắm vào image nó đọc các gói đã cài thật bên trong các tầng. Docker chưa được dùng trên máy soạn, nên demo dưới đây là <strong>mô phỏng</strong>: <code>03-nguon-vs-anh.mjs</code> dựng một "rootfs giả" như thứ <code>npm ci --omit=dev</code> + <code>npm i -g demo-cli</code> + lớp nền Debian giả sẽ để lại, rồi quét theo hai kiểu. Nó giữ đúng quy tắc "thư mục đọc lockfile, image đọc gói đã cài" và bỏ qua mọi chi tiết khác của Syft (bộ nhận diện hàng chục hệ, siêu dữ liệu từng tầng…):</p>
<div class="out">MÔ PHỎNG (không phải Syft thật) — quy tắc theo tài liệu Syft: thư mục đọc lockfile, image đọc gói đã cài
SBOM từ MÃ NGUỒN (lockfile): 6 thành phần
SBOM từ IMAGE (rootfs giả)  : 7 thành phần
--- chỉ có ở mã nguồn (dev-dependency không vào image):
  pkg:npm/demo-testkit@1.4.2
  pkg:npm/demo-assert@2.0.1
--- chỉ có ở image (lockfile không hề nhắc):
  pkg:npm/demo-cli@3.1.0   &lt;- /usr/local/lib/node_modules/demo-cli/package.json
  pkg:deb/debian/demo-libssl@3.0.11-1?arch=arm64   &lt;- /var/lib/dpkg/status
  pkg:deb/debian/demo-zlib@1.2.13-1?arch=arm64   &lt;- /var/lib/dpkg/status
--- có ở cả hai: 4</div>
<ul>
<li><strong>Chỉ có ở mã nguồn:</strong> gói dev (<code>demo-testkit</code>, <code>demo-assert</code>). Không vào image thì không phải thứ khách "ăn" — nhưng một gói dev bị cài bẩn vẫn chạy trên máy CI của bạn (máy CI cũng là mục tiêu của kẻ tấn công — chương 8 nói kỹ).</li>
<li><strong>Chỉ có ở image:</strong> công cụ cài toàn cục và gói hệ điều hành. Đây thường là nơi lỗ hổng "ngoài tầm mắt" sống, vì không ai nhìn thấy chúng trong repo.</li>
</ul>
<table><thead><tr><th>Giai đoạn</th><th>Sinh từ</th><th>Mục đích</th></tr></thead><tbody>
<tr><td>Pull request</td><td>Lockfile (nhanh, không cần dựng)</td><td>Báo sớm cho người viết mã gói nào vừa đổi</td></tr>
<tr><td>Sau khi dựng image</td><td>Chính image sắp phát hành</td><td>Đây là SBOM "chính thức" của bản phát hành</td></tr>
<tr><td>Hằng ngày/đêm</td><td>Quét lại SBOM đã lưu với CSDL lỗ hổng mới</td><td>Bắt lỗ hổng công bố <em>sau</em> khi phát hành</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so số thành phần của hai công cụ rồi kết luận một cái "sai".</strong> Hai SBOM chênh nhau là chuyện thường: một bên tính gói dev, bên kia không; một bên tính gói hệ điều hành, bên kia chỉ gói npm; cách xử lý gói lồng nhau khác nhau. Trước khi so, ghi rõ <em>sinh từ đâu</em> (thư mục hay image), <em>gồm dev hay không</em>, và <em>công cụ + phiên bản nào</em>. Nên viết cả ba điều đó vào tên tệp hoặc ghi chú bản phát hành.</p></div>

<h3>Lưu kèm mỗi bản phát hành</h3>
<p>SBOM chỉ có ích khi lỗ hổng mới được công bố — tức là <em>sau</em> khi bản phát hành đã chạy. Lúc đó bạn không muốn "dựng lại bản v1.0.0 cho tới khi ra" (cây phụ thuộc có thể đã khác vì registry đổi). Bạn muốn mở thẳng tệp SBOM đã cất ngay lúc phát hành. Nguyên tắc ba điều: <strong>tự động</strong> (không dựa vào người nhớ), <strong>gắn với đúng bản phát hành</strong> (tên tag, và tốt nhất cả digest của image), <strong>không sửa lén được</strong> (dấu vân tay, rồi chữ ký ở 7.3).</p>
<p>Script phát hành: sinh, qua cổng kiểm, ghi sha256, đính vào GitHub Release bằng <code>gh release upload</code> (có <code>--clobber</code> để chạy lại không lỗi). Trên Linux dùng <code>sha256sum</code>; macOS dùng <code>shasum -a 256</code>, Windows dùng <code>Get-FileHash</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# release-sbom.sh &lt;tag&gt; — sinh SBOM, kiểm cổng, ghi sha256, đính vào bản phát hành GitHub.
set -euo pipefail
tag="&#36;{1:?cần tag, ví dụ v1.2.0}"   # thiếu tag là dừng ngay
node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json
node sbom-gate.mjs sbom.cdx.json
sha256sum sbom.cdx.json &gt; sbom.cdx.json.sha256
gh release upload "$tag" sbom.cdx.json sbom.cdx.json.sha256 --clobber</code></pre>
<p>Workflow GitHub Actions gọi nó mỗi khi một Release được công bố. Hai thói quen đáng để ý: quyền mặc định của cả workflow chỉ là <code>contents: read</code>, riêng job này mới được <code>write</code>; và tên tag đi qua <strong>biến môi trường</strong> <code>TAG</code> rồi mới vào lệnh, không nhúng <code>&#36;{{ … }}</code> thẳng vào <code>run:</code>. Bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a> sẽ dạy ghim action theo SHA; ở đây để <code>@v4</code> cho gọn.</p>
<pre><code class="language-yaml">name: sbom-release
on:
  release:
    types: [published]
permissions:
  contents: read
jobs:
  sbom:
    runs-on: ubuntu-24.04
    permissions:
      contents: write   # chỉ để gh release upload
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Sinh SBOM, kiểm cổng, đính vào bản phát hành
        env:   # tag đi qua biến môi trường, không nhúng vào lệnh
          TAG: &#36;{{ github.event.release.tag_name }}
          GH_TOKEN: &#36;{{ github.token }}
        run: ./release-sbom.sh "$TAG"</code></pre>
<p>Kiểm cú pháp thật bằng shellcheck và actionlint, và đọc lại YAML bằng js-yaml. Có một kết quả đáng đọc kỹ: mình thử một bản workflow <em>cố tình viết xấu</em> (nhúng thẳng <code>github.event.release.tag_name</code> vào <code>run:</code>) và actionlint 1.7.12 <strong>không báo gì</strong>:</p>
<div class="out">=== shellcheck release-sbom.sh ===
sạch
=== actionlint ci/sbom-release.yml (viết đúng) ===
sạch
=== actionlint ci/sbom-release-bad.yml (nhúng thẳng tag vào run:) ===
mã thoát: 0
=== js-yaml đọc lại ci/sbom-release.yml ===
khoá cấp cao: name, on, permissions, jobs
quyền toàn workflow: {"contents":"read"} | quyền job sbom: {"contents":"write"}</div>
<p>Bài học: "linter im lặng" không có nghĩa là an toàn. Tên tag là chuỗi do người có quyền tạo tag đặt, nên coi nó như dữ liệu không tin cậy và đưa qua biến môi trường là thói quen đúng; đừng trông chờ máy bắt hết (chủ đề tiêm lệnh ở workflow học kỹ hơn ở chương 8 và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>). Về phần "đính vào Release", cách làm chung của bản phát hành đã dạy ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a>.</p>
<p>Dấu vân tay: <code>sha256</code> của tệp SBOM. Người nhận tải tệp về, tính lại, so với tệp <code>.sha256</code>; khác một ký tự là khác. Thử với đúng SBOM mẫu, rồi đổi một ký tự (<code>demo-logger</code> thành <code>demo-l0gger</code>):</p>
<div class="out">SHA2-256(sbom.cdx.json)= d59dc270541ecf9e8454c5a91711b870e18c543da4879ab9d948f8a9338ed987
--- sau khi ai đó sửa một ký tự:
SHA2-256(sbom.sua.json)= b100e0b29989d06b2cdec4d27e7df630a6a92442382ed55af74ce8c5e9827330</div>
<div class="callout warn"><p><strong>Giới hạn quan trọng:</strong> nếu kẻ xấu đủ sức sửa tệp SBOM thì cũng sửa được tệp <code>.sha256</code> nằm cạnh nó. Dấu vân tay chỉ phát hiện lỗi vô ý. Chống sửa có chủ đích cần <strong>chữ ký</strong> (khoá riêng ký, khoá công khai kiểm): bài <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a> dạy ký và kiểm chữ ký (<code>cosign sign</code>/<code>verify</code>); còn <em>attestation</em> (lời chứng có chữ ký gắn với image) và provenance (nguồn gốc build, ví dụ <code>actions/attest-build-provenance</code>) thuộc <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn SBOM vào tên tag thay vì digest.</strong> Tag như <code>v1.2.0</code> hay <code>latest</code> có thể bị trỏ sang image khác; digest (mã băm nội dung) thì không. Ghi cả hai trong ghi chú bản phát hành: <code>v1.2.0</code> và <code>sha256:…</code> của image mà SBOM mô tả. Khi tra "thứ đang chạy trên production là bản nào", bạn so digest, không so tag.</p></div>

<h3>Cổng kiểm chất lượng: SBOM hỏng còn tệ hơn không có</h3>
<p>Một SBOM thiếu <code>version</code> hay thiếu <code>purl</code> làm máy quét lỗ hổng không khớp được gói, và nó <em>lặng lẽ</em> báo "sạch". Đó là loại "xanh giả" nguy hiểm nhất. Vì vậy trước khi đính vào bản phát hành, cho SBOM qua một cổng: bộ kiểm này tự viết (<strong>không phải trình kiểm schema chính thức</strong> — dự án CycloneDX có công cụ kiểm riêng, hãy dùng khi cần chuẩn đầy đủ), chỉ bắt các lỗi hay gặp nhất:</p>
<pre><code class="language-javascript">// sbom-gate.mjs &lt;sbom.cdx.json&gt; — cổng kiểm "SBOM này có dùng được không?" (tự viết, KHÔNG phải trình kiểm schema chính thức)
// ~~ gate: "is this SBOM usable?" (hand-written, NOT the official schema validator)
import fs from 'node:fs';
const bom = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const loi = [], canh = [];   // loi = chặn, canh = chỉ cảnh báo
if (bom.bomFormat !== 'CycloneDX') loi.push('bomFormat phải là "CycloneDX"');
if (!bom.specVersion) loi.push('thiếu specVersion');
if (!bom.metadata?.timestamp) loi.push('thiếu metadata.timestamp (SBOM này sinh lúc nào?)');
const root = bom.metadata?.component;
if (!root?.name || !root?.version) loi.push('thiếu metadata.component name/version (SBOM này tả cái gì?)');
const refs = new Set();
for (const c of bom.components ?? []) {
  const ten = &#96;&#36;{c.name ?? '?'}@&#36;{c.version ?? '?'}&#96;;
  if (!c.name) loi.push('có thành phần không tên');
  if (!c.version) loi.push(&#96;&#36;{ten}: thiếu version&#96;);
  if (!c.purl) loi.push(&#96;&#36;{ten}: thiếu purl (khó khớp với CSDL lỗ hổng)&#96;);
  if (refs.has(c['bom-ref'])) loi.push(&#96;&#36;{ten}: bom-ref trùng &#36;{c['bom-ref']}&#96;);
  refs.add(c['bom-ref']);
  if (!c.hashes?.length) canh.push(&#96;&#36;{ten}: không có hash&#96;);
}
if (root) refs.add(root['bom-ref']);
for (const d of bom.dependencies ?? []) for (const r of [d.ref, ...d.dependsOn])
  if (!refs.has(r)) loi.push(&#96;đồ thị phụ thuộc trỏ tới &#36;{r} nhưng không có trong components&#96;);
if (!(bom.dependencies ?? []).length) canh.push('không có đồ thị phụ thuộc: chỉ biết "có gì", không biết "vào bằng đường nào"');
for (const x of loi) console.log('LỖI  ' + x);
for (const x of canh) console.log('CẢNH BÁO ' + x);
console.log(&#96;&#36;{bom.components?.length ?? 0} thành phần, &#36;{loi.length} lỗi, &#36;{canh.length} cảnh báo -&gt; &#36;{loi.length ? 'CHẶN' : 'QUA'}&#96;);
process.exit(loi.length ? 1 : 0);</code></pre>
<p>Chạy với SBOM tốt, rồi với một bản cố tình làm hỏng bằng <code>jq</code> (xoá version, xoá purl, nhân đôi một thành phần, thêm tham chiếu treo, xoá thời điểm sinh):</p>
<div class="out">=== SBOM tốt (sinh từ lockfile) ===
6 thành phần, 0 lỗi, 0 cảnh báo -&gt; QUA
mã thoát: 0

=== SBOM hỏng: xoá version của demo-pdf, xoá purl của demo-router, bom-ref trùng, tham chiếu treo ===
LỖI  thiếu metadata.timestamp (SBOM này sinh lúc nào?)
LỖI  demo-router@4.1.0: thiếu purl (khó khớp với CSDL lỗ hổng)
LỖI  demo-pdf@?: thiếu version
LỖI  demo-router@4.1.0: thiếu purl (khó khớp với CSDL lỗ hổng)
LỖI  demo-router@4.1.0: bom-ref trùng pkg:npm/demo-router@4.1.0
LỖI  đồ thị phụ thuộc trỏ tới pkg:npm/ma-ton-tai@9.9.9 nhưng không có trong components
7 thành phần, 6 lỗi, 0 cảnh báo -&gt; CHẶN
mã thoát: 1</div>
<p>Lỗi làm mã thoát khác 0, nên bước CI chứa nó đỏ và phát hành dừng. Tinh thần của <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> áp dụng ở đây: cảnh báo quá nhiều thì người ta ngó lơ, nên chỉ chặn thứ <em>chắc chắn hỏng</em>; "không có hash" để ở mức cảnh báo.</p>

<h3>Tra nhanh khi có "Log4Shell tiếp theo"</h3>
<p>Tình huống: sáng nay có tin một gói <code>demo-logger</code> bản dưới <code>2.0.2</code> bị lỗ hổng nghiêm trọng (tư vấn <strong>giả</strong> <code>DEMO-2026-0001</code> của bài này, không phải CVE thật). Sếp hỏi: "Bản nào của mình dính? Đã deploy chưa?". Bạn có ba bản phát hành, mỗi bản có SBOM lưu kèm. <code>sbom-find.mjs</code> duyệt mọi SBOM, tìm gói theo tên, so phiên bản và <em>in đường vào</em> từ ứng dụng tới gói (duyệt đồ thị phụ thuộc theo chiều rộng):</p>
<pre><code class="language-javascript">// sbom-find.mjs &lt;thư-mục-chứa-các-bản&gt; &lt;gói&gt; &lt;bản-đã-vá&gt; — "gói này nằm ở bản phát hành nào, qua đường nào?"
// ~~ "which releases contain this package, and through which path?"  (tự viết; so sánh phiên bản kiểu đơn giản x.y.z)
import fs from 'node:fs';
const [dir, pkg, fixed] = process.argv.slice(2);
const lt = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &lt; (y[i] ?? 0); return false; };
for (const tag of fs.readdirSync(dir).sort()) {   // mỗi thư mục con là một bản phát hành
  const f = &#96;&#36;{dir}/&#36;{tag}/sbom.cdx.json&#96;;
  if (!fs.existsSync(f)) { console.log(&#96;&#36;{tag}: KHÔNG CÓ SBOM  &lt;- không trả lời được&#96;); continue; }
  const bom = JSON.parse(fs.readFileSync(f, 'utf8'));
  const hits = bom.components.filter((c) =&gt; c.name === pkg);
  if (!hits.length) { console.log(&#96;&#36;{tag}: không dùng &#36;{pkg}&#96;); continue; }
  const next = new Map(bom.dependencies.map((d) =&gt; [d.ref, d.dependsOn]));
  for (const c of hits) {
    // BFS từ ứng dụng gốc tới thành phần để in "đường vào"
    const root = bom.metadata.component['bom-ref'], prev = new Map([[root, null]]), q = [root];
    while (q.length) { const u = q.shift(); for (const v of next.get(u) ?? []) if (!prev.has(v)) { prev.set(v, u); q.push(v); } }
    const route = []; for (let x = c['bom-ref']; x; x = prev.get(x)) route.unshift(x.replace('pkg:npm/', ''));
    const bad = fixed &amp;&amp; lt(c.version, fixed);
    console.log(&#96;&#36;{tag}: &#36;{pkg}@&#36;{c.version} &#36;{bad ? 'BỊ ẢNH HƯỞNG (&lt; ' + fixed + ')' : 'ổn'}  đường: &#36;{route.join(' -&gt; ')}&#96;);
  }
}</code></pre>
<div class="out">=== A. Có SBOM lưu kèm mỗi bản phát hành ===
v1.0.0: demo-logger@1.9.0 BỊ ẢNH HƯỞNG (&lt; 2.0.2)  đường: labflow-api@1.0.0 -&gt; demo-logger@1.9.0
v1.1.0: demo-logger@1.9.0 BỊ ẢNH HƯỞNG (&lt; 2.0.2)  đường: labflow-api@1.1.0 -&gt; demo-pdf@2.0.0 -&gt; demo-logger@1.9.0
v1.1.0: demo-logger@2.3.0 ổn  đường: labflow-api@1.1.0 -&gt; demo-logger@2.3.0
v1.2.0: demo-logger@2.3.0 ổn  đường: labflow-api@1.2.0 -&gt; demo-logger@2.3.0

=== B. Cùng câu hỏi, chỉ bằng jq trên một SBOM ===
demo-logger@1.9.0  pkg:npm/demo-logger@1.9.0
demo-logger@2.3.0  pkg:npm/demo-logger@2.3.0

=== C. Bản không có SBOM ===
v0.9.0: KHÔNG CÓ SBOM  &lt;- không trả lời được</div>
<p>Đọc kết quả: bản <code>v1.0.0</code> dính trực tiếp; bản <code>v1.1.0</code> <strong>dính một cách giấu mặt</strong> — bản cao nhất ở tầng trên (<code>2.3.0</code>) đã ổn, nhưng <code>demo-pdf@2.0.0</code> mang theo một bản <code>demo-logger@1.9.0</code> lồng riêng. Một người chỉ nhìn <code>package.json</code> của mình sẽ nói "mình dùng 2.3.0, an toàn" và sai. Đường vào cũng cho biết cách thoát: ở v1.2.0, <code>demo-pdf</code> được nâng lên <code>2.1.0</code> và hết bản lồng. Phần C là điều xảy ra với bản <code>v0.9.0</code> nếu không ai lưu SBOM: không trả lời được, bạn phải dựng lại cây từ lockfile cũ (nếu còn) hoặc đoán.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">v1.0.0</span><div class="lz-nbody"><div class="lz-ntitle">labflow-api → demo-logger@1.9.0</div><div class="lz-nsub">Dính trực tiếp: chính ứng dụng khai gói này.</div></div></div>
<div class="lz-node"><span class="lz-badge">v1.1.0</span><div class="lz-nbody"><div class="lz-ntitle">labflow-api → demo-pdf@2.0.0 → demo-logger@1.9.0</div><div class="lz-nsub">Dính bắc cầu: gói lồng riêng bên trong demo-pdf. Cần nâng <em>demo-pdf</em>, không phải <em>demo-logger</em>.</div></div></div>
<div class="lz-node"><span class="lz-badge">v1.2.0</span><div class="lz-nbody"><div class="lz-ntitle">labflow-api → demo-pdf@2.1.0 → demo-logger@2.3.0</div><div class="lz-nsub">Sạch: chỉ còn một bản demo-logger, đã vá.</div></div></div>
</div>
<p>Với công cụ thật, bước tiếp theo là để máy đối chiếu cả SBOM với cơ sở dữ liệu lỗ hổng (<code>grype sbom:…</code> hoặc <code>trivy sbom …</code> như ở trên), và dùng một kho SBOM có thể truy vấn. Dự án <strong>OWASP Dependency-Track</strong> là một nền tảng nhận SBOM và theo dõi liên tục theo dữ liệu lỗ hổng mới; trước khi chọn bất cứ nền tảng nào, kiểm tài liệu chính thức của nó. Phần ưu tiên cái nào vá trước thuộc về <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a>, còn "có dính nhưng mã không gọi tới đoạn lỗi" sẽ được tuyên bố bằng VEX ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">bài 7.2</a>.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu / sự cố thật — xz-utils 29/03/2024.</strong> Andres Freund công bố trên danh sách oss-security: một cửa hậu (backdoor) được cài vào xz/liblzma ngay từ nguồn gốc của dự án, nhắm vào sshd, mang mã CVE-2024-3094; nó bị phát hiện vì đăng nhập SSH tốn CPU bất thường. Chi tiết cần nhớ: theo thư đó, một phần mã độc <em>chỉ nằm trong tệp tarball phát hành</em> (một tệp m4 phụ trợ của quá trình build có trong tarball nhưng không có trong kho git), nên ai chỉ đọc mã trên git sẽ không thấy. Các bản bị ảnh hưởng là <strong>xz 5.6.0 và 5.6.1</strong>. Hai bài học cho SBOM. Một: nó cho bạn trả lời "bản nào của tôi chứa liblzma 5.6.0 hoặc 5.6.1?" trong vài phút thay vì vài ngày — đó chính là giá trị của kho SBOM theo bản phát hành. Hai, và quan trọng hơn: <strong>SBOM không phát hiện được cửa hậu</strong>. Nó chỉ ghi "có liblzma phiên bản X"; nếu X là bản đã bị đầu độc ngay tại nguồn, SBOM vẫn viết đúng và vẫn trông sạch. Phòng thủ nằm ở các lớp khác (ghim phiên bản, xác minh nguồn gốc build ở 7.4, giám sát hành vi). Cũng vì mã độc nằm ở tarball chứ không ở git, SBOM sinh từ git và SBOM sinh từ thứ bạn thật sự phát hành có thể khác nhau — hãy sinh SBOM từ đúng thứ bạn đóng gói.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> gần như chắc chắn gặp một trong ba cảnh: (1) checklist bảo mật của khách có dòng "cung cấp SBOM cho mỗi bản phát hành"; (2) pipeline đã có bước <code>syft</code>/<code>trivy</code>/<code>cdxgen</code> và bạn được giao "sao bước này đỏ?"; (3) có tin lỗ hổng, đội bảo mật hỏi "dịch vụ nào dùng gói X" và bạn được nhờ chạy truy vấn. Khách của công ty outsourcing (Nhật, Mỹ, châu Âu) thường mang checklist riêng — đọc kỹ họ muốn khuôn nào (CycloneDX hay SPDX), phiên bản khuôn nào, và nộp lúc nào.</li>
<li><strong>Quy trình điển hình:</strong> pipeline sinh SBOM từ image vừa dựng, qua cổng chất lượng, ký (7.3), đính vào bản phát hành hoặc đẩy lên một kho SBOM; một job chạy đêm quét lại các SBOM đang triển khai với dữ liệu lỗ hổng mới; kết quả đi vào quy trình phân loại và SLA vá (chương 10).</li>
<li><strong>Bằng chứng tuân thủ:</strong> khi khách yêu cầu ISO 27001/SOC 2, SBOM kèm bản phát hành là tệp bằng chứng tự động, không phải ai đó ngồi gõ bảng tính.</li>
<li><strong>Security champion</strong> (người trong đội dev nhận thêm việc bảo mật) thường là người theo dõi SBOM của dịch vụ đội mình, và biết trả lời "đường vào của gói này là gì".</li>
</ul>

<h3>Với cuongthai.com: đang làm thế nào, khi nào mới đáng dùng</h3>
<div class="note-ct"><p>cuongthai.com build ảnh Docker ở máy nhà rồi đẩy lên GHCR, VPS kéo về và tráo container bằng script <code>deploy-nha.sh</code>; GitHub Actions chỉ chạy lint/typecheck. Trong mô tả trên chưa có bước nào sinh hay lưu SBOM cho từng ảnh đã deploy, nên khi có tin lỗ hổng, "bảng thành phần" của bạn chính là <code>package-lock.json</code> ở đúng commit đã build. Với một người và một VPS, cách đó vẫn chạy được, miễn truy lại được ảnh đang chạy ứng với commit nào (script chốt mã commit SHA lúc bắt đầu từ sự cố 23/09/2026; nếu ảnh cũng được gắn thẻ theo SHA đó thì phép truy này gần như tức thì).</p></div>
<p>Khi nào chưa cần: một dự án một người, không khách hàng, không yêu cầu tuân thủ — lockfile trong Git đã là "bảng thành phần" đủ dùng. Khi nào bắt đầu đáng: (1) có người ngoài đòi (khách, kiểm toán, đồ án nhóm chấm điểm "bảo mật chuỗi cung ứng"); (2) có nhiều ảnh/dịch vụ và bạn không còn nhớ nổi cái nào chạy bản nào; (3) có ảnh dùng lại được trên nhiều máy. Bước nhỏ nhất, không đổi kiến trúc: thêm vào cuối script deploy một lệnh sinh SBOM của đúng ảnh vừa đẩy (<code>syft scan IMAGE -o cyclonedx-json=…</code>), đặt tên theo SHA commit, và cất trong thư mục có sao lưu. Bài <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5</a> sẽ dạy kiểm ảnh ngay trong script deploy.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<table><thead><tr><th>Cấp độ</th><th>Câu hỏi và câu trả lời mẫu ngắn</th><th>Đào sâu "vì sao" + lỗi hay gặp</th></tr></thead><tbody>
<tr><td>Intern/fresher</td><td><strong>"SBOM là gì, để làm gì?"</strong> Bảng kê thành phần của phần mềm: gói nào, phiên bản nào, quan hệ phụ thuộc. Dùng để trả lời nhanh "có dùng gói X không" khi có lỗ hổng mới, và để đưa cho khách/kiểm toán.</td><td>Hỏi: "SBOM có cho biết phần mềm có lỗ hổng không?" — Không trực tiếp; phải đối chiếu với CSDL lỗ hổng. <em>Lỗi hay gặp:</em> nói SBOM là báo cáo lỗ hổng.</td></tr>
<tr><td>Intern/fresher</td><td><strong>"CycloneDX và SPDX khác nhau ra sao?"</strong> Hai khuôn chuẩn cho cùng loại dữ liệu; CycloneDX gần bảo mật ứng dụng, SPDX gần giấy phép/chuẩn quốc tế; công cụ chính ghi được cả hai, chọn theo người nhận.</td><td>Hỏi: "purl là gì?" — địa chỉ gói chuẩn hoá, khoá để khớp CSDL lỗ hổng. <em>Lỗi hay gặp:</em> tranh luận cái nào "tốt hơn" thay vì hỏi người nhận đọc được khuôn nào.</td></tr>
<tr><td>1–2 năm</td><td><strong>"Sinh SBOM từ lockfile hay từ image?"</strong> Cả hai, vai khác nhau: lockfile cho phản hồi sớm ở PR; image cho SBOM chính thức, vì chứa cả gói hệ điều hành và công cụ cài toàn cục mà lockfile không biết.</td><td>Hỏi: "Gói dev có nên nằm trong SBOM phát hành không?" — thường không, nhưng ghi rõ cấu hình. <em>Lỗi hay gặp:</em> chỉ biết một trong hai, hoặc sinh từ <code>package.json</code>.</td></tr>
<tr><td>3+ năm</td><td><strong>"Sáng nay có CVE critical, 40 dịch vụ — làm sao biết trong nửa giờ?"</strong> Kho SBOM theo từng bản <em>đã triển khai</em> (khớp digest), truy vấn theo purl gồm cả bắc cầu, in đường vào để biết nâng gói nào; rồi VEX để loại những dịch vụ không bị ảnh hưởng thực sự.</td><td>Hỏi: "SBOM cũ có đáng tin không?" — chỉ khi khớp đúng thứ đang chạy và được ký. <em>Lỗi hay gặp:</em> chỉ grep kho mã hiện tại (bỏ sót bản đã deploy, bỏ sót gói bắc cầu).</td></tr>
</tbody></table>

<h3>Chạy thử từng bước trên máy bạn</h3>
<p>Các bước dưới dùng Node 22+ và <code>jq</code> (macOS: <code>brew install jq</code>; Windows: <code>winget install jqlang.jq</code>; hoặc dùng <code>node -e</code> thay). Bạn có thể làm trên <code>package-lock.json</code> của dự án Node bất kỳ (kể cả bản LabFlow bạn dựng ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>) — chỉ cần lockfile đã commit.</p>
<pre><code class="language-bash">mkdir sbom-lab &amp;&amp; cd sbom-lab
# chép sbom-mini.mjs, sbom-gate.mjs, sbom-find.mjs từ phần mã ở trên vào đây
cp /duong/toi/du-an/package-lock.json .
node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json
node sbom-gate.mjs sbom.cdx.json
jq '.components | length' sbom.cdx.json</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — SBOM sinh một lần rồi để đó.</strong> SBOM là ảnh chụp lúc build. Đổi lockfile mà không sinh lại thì SBOM nói dối. Gắn việc sinh vào đúng bước phát hành (workflow ở trên), đừng để thành việc làm tay "khi nhớ ra".</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chọn một dự án Node của bạn có <code>package-lock.json</code> đã commit. Sinh SBOM bằng <code>node sbom-mini.mjs package-lock.json &gt; sbom.cdx.json</code> và chạy <code>node sbom-gate.mjs sbom.cdx.json</code>.</li>
<li>Dùng <code>jq</code> đếm gói <code>required</code> và <code>optional</code>; tìm một gói bắc cầu bất kỳ bằng <code>jq -r '.components[] | select(.name == "TÊN-GÓI") | .purl' sbom.cdx.json</code>.</li>
<li>Lấy lockfile của một bản cũ bằng <code>mkdir -p cu &amp;&amp; git show TAG:package-lock.json &gt; cu/package-lock.json</code> (TAG là tag hay commit cũ của dự án), sinh SBOM cho nó, đặt hai SBOM vào <code>bom/v-cu/sbom.cdx.json</code> và <code>bom/v-moi/sbom.cdx.json</code>, rồi chạy <code>node sbom-find.mjs bom TÊN-GÓI 99.0.0</code> (số 99.0.0 chỉ để mọi bản đều bị coi là "cũ hơn bản vá", để bạn thấy được đường vào).</li>
<li>(Nếu cài được) chạy <code>syft scan dir:. -o cyclonedx-json=syft.cdx.json</code> và so số thành phần với bản tự viết; ghi lại vì sao chênh.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>-> QUA</code> (hoặc bạn đọc hiểu mỗi dòng LỖI và sửa nguồn); bước 3 in được ít nhất một dòng có "đường:" chỉ rõ gói đi qua những gói nào; bạn trả lời được bằng lời vì sao SBOM của hai bản có thể khác nhau dù cùng mã nguồn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SBOM (Software Bill of Materials — bảng kê vật liệu phần mềm)</span><span class="v">Danh sách thành phần của một phần mềm, kèm phiên bản và quan hệ phụ thuộc.</span></div>
<div class="kv"><span class="k">CycloneDX</span><span class="v">Khuôn SBOM xuất phát từ OWASP, sát bảo mật ứng dụng và chuỗi cung ứng.</span></div>
<div class="kv"><span class="k">SPDX (Software Package Data Exchange)</span><span class="v">Khuôn SBOM của Linux Foundation, mạnh về giấy phép; chuẩn ISO/IEC 5962:2021.</span></div>
<div class="kv"><span class="k">purl (Package URL — địa chỉ gói)</span><span class="v">Chuỗi chuẩn hoá <code>pkg:hệ/tên@phiên-bản</code> để định danh một gói.</span></div>
<div class="kv"><span class="k">Dependency graph (đồ thị phụ thuộc)</span><span class="v">Sơ đồ gói nào cần gói nào; cho biết đường vào của một gói bắc cầu.</span></div>
<div class="kv"><span class="k">Transitive dependency (phụ thuộc bắc cầu)</span><span class="v">Gói bạn không khai mà được gói khác kéo theo.</span></div>
<div class="kv"><span class="k">Digest (mã băm nội dung image)</span><span class="v">Định danh không đổi của một image, khác với tag có thể trỏ sang image khác.</span></div>
<div class="kv"><span class="k">Attestation (lời chứng)</span><span class="v">Một phát biểu có chữ ký về một sản phẩm (ví dụ "SBOM này thuộc image này"); ký ở bài 7.3, attestation/provenance ở bài 7.4.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>SBOM là bảng thành phần đã khai, không phải báo cáo lỗ hổng: giá trị của nó là trả lời "có dùng gói X không, vào bằng đường nào" sau khi tin lỗ hổng công bố.</li>
<li>CycloneDX (gần bảo mật) và SPDX (gần giấy phép) tả cùng dữ liệu; một nguồn, nhiều bản xuất, chọn theo người nhận.</li>
<li>Từ lockfile cho phản hồi sớm; từ image cho bản chính thức vì thấy cả gói hệ điều hành và công cụ cài toàn cục; luôn ghi rõ sinh từ đâu và bằng công cụ nào.</li>
<li>Lưu SBOM kèm mỗi bản phát hành, tự động, gắn digest, có sha256 — và chữ ký ở bài 7.3, vì dấu vân tay cạnh tệp không chống được kẻ sửa có chủ đích.</li>
<li>Một SBOM thiếu version/purl là "xanh giả": cho qua cổng kiểm chất lượng trước khi phát hành.</li>
<li>SBOM không phát hiện cửa hậu như xz-utils; nó cho biết bản nào của bạn chứa gói bị ảnh hưởng, còn phòng thủ nằm ở các lớp khác.</li>
</ul>

<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CycloneDX — trang chính thức</span><span class="lc-sub">Đặc tả, công cụ kiểm và danh sách công cụ hỗ trợ khuôn CycloneDX.</span></span>
</a>
<a class="link-card" href="https://spdx.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SPDX — trang chính thức</span><span class="lc-sub">Đặc tả SPDX và tài liệu về giấy phép, dùng khi khách hàng đòi khuôn SPDX.</span></span>
</a>
<a class="link-card" href="https://www.ntia.gov/report/2021/minimum-elements-software-bill-materials-sbom" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NTIA — Các yếu tố tối thiểu của một SBOM (12/07/2021)</span><span class="lc-sub">Báo cáo viết theo Sắc lệnh 14028; đọc để có danh sách chính thức các trường dữ liệu một SBOM nên có.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — trang bảo mật</span><span class="lc-sub">Nguồn chính thống về Log4Shell (CVE-2021-44228): vì sao "có dùng Log4j ở đâu" thành câu hỏi sống còn.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🕵</span>
  <span class="lc-body"><span class="lc-title">oss-security — thông báo về xz/liblzma (29/03/2024)</span><span class="lc-sub">Thư gốc của Andres Freund về cửa hậu trong xz-utils.</span></span>
</a>
<a class="link-card" href="https://osv.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OSV — cơ sở dữ liệu lỗ hổng mã nguồn mở</span><span class="lc-sub">Nơi đối chiếu purl trong SBOM với lỗ hổng đã công bố.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — VEX: saying which vulnerabilities do not affect you|||7.2 — VEX: tuyên bố lỗ hổng nào không ảnh hưởng tới bạn",
      slug: "dso-7-2-vex",
      type: "LESSON",
      isFreePreview: true,
      description: "VEX (OpenVEX) là tờ xác nhận có lý do và bằng chứng rằng một lỗ hổng không ảnh hưởng sản phẩm của bạn: viết tài liệu, chọn nhãn not_affected, cho máy quét đọc để giảm nhiễu mà không che lỗi thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · VEX</span>
<h2>VEX is a signed note that says "this package is in the product, but the flaw cannot be reached": scanners read it and stop shouting for nothing</h2>
<p class="lead">If a fire alarm rings all day because of bread smoke, sooner or later nobody runs to look, not even when the fire is real. <strong>VEX</strong> (Vulnerability Exploitability eXchange) is the note from someone who knows the product: "this alarm rings because package X is in the release, but the wire that leads to the flawed code is cut, and here is the proof". This lesson teaches you to write an <strong>OpenVEX</strong> document for LabFlow, pick the right reason for the <code>not_affected</code> status, let a scanner read it so alerts shrink, and keep the note from turning into a lie when the code changes.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Scanning, SBOMs and the supply chain</a>: scanning an image yields a list of vulnerabilities, and an SBOM is an ingredient list that comes in two common formats (CycloneDX, SPDX) to look up when a new CVE (a public vulnerability ID) appears.</p></div>
<p>Earlier lessons in this very course set the ground: <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">lesson 7.1 (SBOM)</a> taught the ingredient list of which packages and versions are inside, with a purl (a standard address for a package, like <code>pkg:npm/demo-pdf@2.1.0</code>); <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a> taught that CVSS measures severity, EPSS measures the probability of exploitation, and "reachability" asks whether the flawed function is really called; <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">lesson 4.2</a> taught that each scanner has its own exception file, which always needs a reason, an owner and an expiry date.</p>
<p>Those three lessons gave you a <em>list of packages</em> and a <em>way to order alerts</em>. They did not answer the last question of whoever receives your product: "does this alert apply to the version you handed me?". The answer needs a shared format that both machines and people can read. That is this lesson.</p>
<table><thead><tr><th>Question</th><th>This lesson answers with</th></tr></thead><tbody>
<tr><td>How is VEX different from an SBOM, and from an "ignore file"?</td><td>A table comparing the three, then a real run</td></tr>
<tr><td>Which fields make a VEX statement, and which are required?</td><td>Write an OpenVEX document yourself and let a checker try to catch mistakes</td></tr>
<tr><td>Which reason fits <code>not_affected</code>, and how do you prove it?</td><td>The five OpenVEX labels, each with an automatic check</td></tr>
<tr><td>How does a scanner read VEX, and where does VEX NOT hide an alert?</td><td>A simulated scanner: hides 2 alerts, then three cases where hiding falls short</td></tr>
<tr><td>How do you stop the note from becoming a lie when code changes?</td><td>An evidence file + a CI gate + the status life cycle</td></tr>
</tbody></table>
<p>Next in the chapter: <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3 cosign</a> (sign so nobody can edit VEX and SBOM in secret) and <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4 SLSA</a>. This lesson only mentions them when needed and does not teach ahead.</p>

<h3>The story: you hand over LabFlow, the receiver scans it again and sends back four red lines</h3>
<p>A made-up situation, very close to an internship at an outsourcing company: your team hands over <code>labflow-api@1.2.0</code>. The receiver (a customer, or the security team on their side) runs their own scanner on the product and sends back four red lines. You already have the SBOM from lesson 7.1, so you know where each package sits. But you also know not every line is scary. There are three ways to answer:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Patch everything</div><div class="lz-nsub">Right when a fix exists and upgrading breaks nothing. But a fix does not always exist, and upgrading just before the deadline can add new bugs.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"Please ignore" (an ignore file)</div><div class="lz-nsub">Lesson 4.2 taught it: an exception with a reason, an owner, an expiry date. But it lives in one scanner's private file and says "we accept this", not "the fact is…". The receiver cannot read that file with their own scanner.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">VEX: answer with a fact, plus a reason</div><div class="lz-nsub">"For this product, that flaw has no effect, for standard reason L." A shared format, so their scanner can read it too, and they can check the reason themselves.</div></div></div>
</div>
<p><strong>Everyday picture:</strong> an electrician inspects the building and sticks a signed note on the control panel: "the kitchen alarm rings because of bread smoke, the wire to the storeroom is cut, checked on this date". The note does not switch the alarm off; it tells the next person why it rings without a fire.</p>
<p><strong>A real incident, to see why this matters:</strong> Log4Shell (CVE-2021-44228, remote code execution through JNDI lookups in Log4j 2, published 12/2021 — see the <a href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">Apache Log4j security page</a>) made scanners flag countless products just because some Log4j package was inside. Some products were truly affected; some only held part of the package and never touched the flawed code. The example in the OpenVEX spec itself is about exactly this: the Spring Boot project's explanation that only applications using <code>log4j-core</code> and putting user data into log messages are vulnerable. Note that it is an illustration inside the spec; this lesson does not claim what Spring's real VEX document says.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">SBOM</span><span class="lz-d">"What is in the product" (lesson 7.1)</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Scanner + advisories</span><span class="lz-d">Compare the SBOM/lockfile with a vulnerability database, producing a list of alerts</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">A person who knows the product judges</span><span class="lz-d">Does this package really hurt here? Check evidence</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">VEX</span><span class="lz-d">Write the conclusion in a shared format, sign it, ship it with the release</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The scanner reads VEX</span><span class="lz-d">Alerts that have a conclusion are hidden with the reason; what remains is real work</span></div>
</div>

<h3>What VEX is: one statement = product + vulnerability + status</h3>
<p>According to the OpenVEX v0.2.0 spec, a statement joins three pieces: the <strong>product</strong> (what you are talking about), the <strong>vulnerability</strong> (an ID such as a CVE or another advisory ID), and the <strong>status</strong> of that vulnerability for the product. There are only four status labels:</p>
<div class="kv-grid">
<div class="kv"><span class="k">not_affected</span><span class="v">No remediation needed. A reason is required: either a <code>justification</code> label or an <code>impact_statement</code> text.</span></div>
<div class="kv"><span class="k">affected</span><span class="v">Action is recommended; the spec requires an <code>action_statement</code> describing how to remediate or mitigate.</span></div>
<div class="kv"><span class="k">fixed</span><span class="v">The product versions listed in the statement contain the fix.</span></div>
<div class="kv"><span class="k">under_investigation</span><span class="v">It is not yet known whether the product is affected; updates come in later VEX documents as knowledge grows.</span></div>
</div>
<p>Three things that all talk about "alerts" are easy to confuse, so put them side by side:</p>
<table><thead><tr><th></th><th>SBOM (lesson 7.1)</th><th>Ignore file (lesson 4.2)</th><th>VEX (this lesson)</th></tr></thead><tbody>
<tr><td>Answers</td><td>Which packages are inside?</td><td>We are not handling this finding for now</td><td>For this product, does that flaw have an effect, and why?</td></tr>
<tr><td>Nature</td><td>A list of facts about components</td><td>An internal decision about handling</td><td>A claim of fact, with a reason</td></tr>
<tr><td>Who reads it</td><td>Machines and people, anyone</td><td>One specific scanner, your team</td><td>Any scanner that supports VEX, including the receiver's</td></tr>
<tr><td>How long it lives</td><td>Per release</td><td>Until the expiry date</td><td>Until the facts change; each statement has a time and a document version</td></tr>
</tbody></table>
<p>Who should write VEX? Someone who <em>knows how the product uses the package</em>, usually the party that makes the product (the supplier). The receiver only has the SBOM and a scanner, so they only see "the package is there"; they cannot see "the code never calls the flawed function". That is why VEX travels from the maker to the user, shipped with the release just like an SBOM.</p>

<h3>Anatomy of an OpenVEX document</h3>
<p>OpenVEX is JSON (specifically JSON-LD, a way to write JSON with extra context so data can be linked). Below is the document the script <code>02-viet-vex.mjs</code> writes for LabFlow. Four statements, four different conclusions; the <code>DEMO-2026-*</code> IDs are FAKE advisories made for this lesson, not real CVEs.</p>
<pre><code class="language-json">{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://labflow.example.org/vex/labflow-api-1.2.0/v1",
  "author": "LabFlow Security Champion &lt;security@labflow.example.org&gt;",
  "role": "Document Creator",
  "timestamp": "2026-12-01T09:00:00Z",
  "version": 1,
  "tooling": "viết tay bằng 02-viet-vex.mjs",
  "statements": [
    {
      "vulnerability": {
        "name": "DEMO-2026-0101"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-pdf@2.1.0"
            }
          ]
        }
      ],
      "status": "not_affected",
      "justification": "vulnerable_code_not_in_execute_path",
      "impact_statement": "LabFlow chỉ gọi renderLocal() với mẫu có sẵn trên đĩa; không mã nào gọi hay nhập renderRemote()."
    },
    {
      "vulnerability": {
        "name": "DEMO-2026-0102"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-pathkit@1.2.0"
            }
          ]
        }
      ],
      "status": "affected",
      "action_statement": "Nâng demo-pathkit lên &gt;= 1.3.0 (qua demo-router); hạn vá theo chính sách: 7 ngày."
    },
    {
      "vulnerability": {
        "name": "DEMO-2026-0103"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-testkit@1.4.0"
            }
          ]
        }
      ],
      "status": "not_affected",
      "justification": "component_not_present",
      "impact_statement": "demo-testkit là devDependency; Dockerfile chạy npm ci --omit=dev nên bản phát hành không chứa nó."
    },
    {
      "vulnerability": {
        "name": "DEMO-2026-0104"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-logger@2.3.0"
            }
          ]
        }
      ],
      "status": "under_investigation"
    }
  ]
}</code></pre>
<table><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>@context</code></td><td>The address that defines the spec version (<code>https://openvex.dev/ns/v0.2.0</code>). Required.</td></tr>
<tr><td><code>@id</code></td><td>A globally unique ID for the document, written as an IRI (an address like a URL). Required. Here it is the fake address <code>labflow.example.org</code>.</td></tr>
<tr><td><code>author</code>, <code>timestamp</code></td><td>Who issued it and when. Required. The spec says the author's identity SHOULD be cryptographically tied to the document's signature (lesson 7.3).</td></tr>
<tr><td><code>version</code></td><td>An integer that must go up whenever any content changes, including a single statement.</td></tr>
<tr><td><code>statements[].vulnerability.name</code></td><td>The vulnerability ID. The only required field in the <code>vulnerability</code> block; you may add <code>aliases</code> (other names for the same flaw).</td></tr>
<tr><td><code>products[]</code> + <code>subcomponents[]</code></td><td>The product you talk about and (optionally) a package inside it. Use purls so matching is easy. "Product = the application, subcomponent = the package" is the most precise way to scope a statement.</td></tr>
<tr><td><code>status</code></td><td>One of the four labels above.</td></tr>
<tr><td><code>justification</code> / <code>impact_statement</code></td><td>The reason for <code>not_affected</code>: a standard label (machine-readable) or free text (for humans; the spec discourages relying on it for automation).</td></tr>
</tbody></table>
<p>You do not need to memorise this when a checker exists: <code>scanlib.mjs</code> (full code in the "Step by step" part) checks the spec's "MUST" rules. Script 02 feeds it one correct document and four deliberately wrong ones:</p>
<div class="out">[tài liệu đúng] hợp lệ
[not_affected không lý do] 1 lỗi
   - lỗi: statements[0] (DEMO-2026-0101): not_affected cần justification hoặc impact_statement
[nhãn lý do tự bịa] 1 lỗi
   - lỗi: statements[0] (DEMO-2026-0101): justification "toi_thay_no_khong_gay_hai" không có trong danh sách của spec
[affected thiếu hành động + status lạ] 2 lỗi
   - lỗi: statements[1] (DEMO-2026-0102): affected cần action_statement
   - lỗi: statements[3] (DEMO-2026-0104): status "dang_xem" không thuộc not_affected/affected/fixed/under_investigation
[gõ sai tên trường justifcation] 1 lỗi, 1 cảnh báo
   - lỗi: statements[0] (DEMO-2026-0101): not_affected cần justification hoặc impact_statement
   - cảnh báo: statements[0] (DEMO-2026-0101): trường lạ "justifcation" — công cụ đọc sẽ lặng lẽ BỎ QUA nó</div>
<p>This is a SELF-WRITTEN checker following the spec, not the real <code>vexctl validate</code>; the real tool checks more (purls, hashes, IRIs) and its command appears in the tools part below.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a mistyped field name is not a syntax error, it just changes what the statement says.</strong> The last case in the output above: <code>justifcation</code> (one letter missing) is still valid JSON, but the unknown field is ignored, so the <code>not_affected</code> statement loses its reason. The <code>vexctl</code> README describes exactly this kind of error: readers ignore data they do not recognise, so a wrong field name is silently dropped and the statement says less than its author meant. Always run a checker in CI instead of trusting your eyes: in this lesson that is <code>validateDoc</code> inside the gate (<code>scripts/vex-check.mjs</code>, a checker we wrote ourselves), which is what turns the case above into a failure; in real projects add <code>vexctl validate --strict</code> as well. Note that the lesson's gate does not call <code>vexctl</code>.</p></div>

<h3>not_affected needs a reason: the five OpenVEX labels</h3>
<p>A "not affected" claim without a reason is just an opinion nobody can check. OpenVEX uses five fixed reason labels (a catalogue defined by the VEX Working Group and published in July 2022). The last column shows how LabFlow can <em>prove</em> each label:</p>
<table><thead><tr><th><code>justification</code> label</th><th>Meaning (per the spec)</th><th>How to prove it</th></tr></thead><tbody>
<tr><td><code>component_not_present</code></td><td>The component is not in the product</td><td>The Dockerfile runs <code>npm ci --omit=dev</code>; the image-based SBOM (lesson 7.1) does not list the package. <strong>Caution:</strong> the lesson's automatic check (<code>dockerfile-omits-dev</code>) only reads the Dockerfile for <code>--omit=dev</code>; it is valid only because <code>demo-testkit</code> sits in <code>devDependencies</code> of <code>package.json</code>. It does not prove the package is absent from the image. The stricter way: read the image's SBOM (or <code>npm ls --omit=dev</code> inside the image) and confirm the package is not there</td></tr>
<tr><td><code>vulnerable_code_not_present</code></td><td>The package is there but the flawed code is not, usually because configuration or the build excluded it</td><td>Build flags, a build that dropped the flawed module; check inside the built product</td></tr>
<tr><td><code>vulnerable_code_not_in_execute_path</code></td><td>The flawed code is there but the product never calls it</td><td>Search for calls in the code; call graph; measure at run time (lesson 4.3)</td></tr>
<tr><td><code>vulnerable_code_cannot_be_controlled_by_adversary</code></td><td>An attacker cannot control the input that reaches the flawed code</td><td>Hard. The spec itself says it can be difficult to prove conclusively</td></tr>
<tr><td><code>inline_mitigations_already_exist</code></td><td>The product has built-in protections that an attacker cannot get around and a user cannot disable or configure away</td><td>Hard. The spec also notes that history is full of mitigations bypassed by small changes to existing exploit code</td></tr>
</tbody></table>
<p>How to choose: ask in order, and stop at the first question whose answer is "yes, and I can check it".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the package in the release at all?</div><div class="lz-nsub">No → <code>component_not_present</code>. For example a package used only for tests that never reaches the production image.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is the flawed code inside the part of the package the product uses?</div><div class="lz-nsub">No (removed at build or by configuration) → <code>vulnerable_code_not_present</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is there any execution path to the flawed function?</div><div class="lz-nsub">No → <code>vulnerable_code_not_in_execute_path</code>. This is the label you will use most, and also the one that stops being true most easily when code changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Can an attacker control the input of the flawed code?</div><div class="lz-nsub">No → <code>vulnerable_code_cannot_be_controlled_by_adversary</code>. Use only when you can prove it rigorously.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is there a built-in safeguard that cannot be bypassed or turned off?</div><div class="lz-nsub">Yes → <code>inline_mitigations_already_exist</code>. It needs the strongest evidence, because it is the easiest way to fool yourself.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "nginx already blocks it outside" is not <code>inline_mitigations_already_exist</code>.</strong> By the spec's description, this label means a protection INSIDE the product that an attacker cannot get around and a user cannot disable or configure. An nginx layer in front of the app is an outer layer: whoever changes the nginx config loses the safeguard. CycloneDX has its own label for this case (<code>protected_at_perimeter</code>); OpenVEX v0.2.0 does not, so if only nginx covers you the honest status is <code>affected</code>, with an <code>action_statement</code> describing the mitigation at the edge, or you patch for real. Do not pick a label that is "close enough" to keep things tidy.</p></div>

<h3>Run 1: four red lines, no VEX yet</h3>
<p>From here on you use a hand-written <strong>simulated scanner</strong> (<code>scanlib.mjs</code>), not the real Trivy or Grype. It keeps two rules: compare the versions in the lockfile with a list of advisories, and trace every dependency path from the application to the package. It SKIPS: remote VEX repositories, CSAF, version ranges, purl qualifiers. The data is LabFlow's fake lockfile (the same <code>demo-*</code> packages as lesson 7.1) and four fake advisories.</p>
<div class="out">MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc: so phiên bản lockfile với tư vấn GIẢ DEMO-2026-*
ứng dụng: labflow-api@1.2.0
DEMO-2026-0101  HIGH     demo-pdf@2.1.0 (vá ở 2.2.0)  renderRemote() tải một URL do người gọi đưa vào (dạng SSRF)
    đường vào: labflow-api &gt; demo-pdf
DEMO-2026-0102  HIGH     demo-pathkit@1.2.0 (vá ở 1.3.0)  join() cho phép ../ thoát khỏi thư mục gốc
    đường vào: labflow-api &gt; demo-router &gt; demo-pathkit
DEMO-2026-0103  CRITICAL demo-testkit@1.4.0 (vá ở 1.5.0)  mockServer() mở cổng nghe trên mọi địa chỉ
    đường vào: labflow-api &gt; demo-testkit
DEMO-2026-0104  MEDIUM   demo-logger@2.3.0 (vá ở 2.4.0)  format 'raw' không lọc ký tự xuống dòng (chèn dòng log giả)
    đường vào: labflow-api &gt; demo-pdf &gt; demo-logger
    đường vào: labflow-api &gt; demo-logger
tổng: 4 phát hiện</div>
<p>Four lines, from MEDIUM to CRITICAL. Look closely at <code>demo-logger</code>: it has two ways in, one straight from the application and one through <code>demo-pdf</code>. That small detail matters in a moment.</p>

<h3>Run 2: the scanner reads VEX, and three places VEX does not hide an alert</h3>
<p>The core of "applying VEX" is the function below (an excerpt from <code>scanlib.mjs</code>). A dependency path is hidden when some "ancestor" matches the <code>products</code> field and the flawed package matches the <code>subcomponents</code> field; an alert disappears only when EVERY path into it is hidden. The rule that a purl without a version matches every version, and the dependency-tree rule, follow Trivy's VEX page.</p>
<pre><code class="language-javascript">// a purl without a version matches every version (community convention, per Trivy's VEX page)
const match = (vexPurl, p) =&gt; vexPurl === p || (!vexPurl.includes('@') &amp;&amp; p.startsWith(vexPurl + '@'));

// apply VEX: a path is hidden by a not_affected statement if an ancestor matches the "product" and the flawed package matches the "subcomponent"
export function applyVex(g, findings, statements) {
  const shown = [], suppressed = [];
  for (const f of findings) {
    const hits = [], open = [];
    for (const path of f.paths) {
      const names = path.map((n) =&gt; (n === g.root.name ? purl(n, g.root.version) : purl(n, g.ver(n))));
      const st = statements.find((s) =&gt; (s.vuln === f.id || s.aliases.includes(f.id)) &amp;&amp; s.status === 'not_affected'
        &amp;&amp; names.slice(0, -1).some((a) =&gt; match(s.product, a)) &amp;&amp; (s.sub ? match(s.sub, f.purl) : true));
      st ? hits.push(st) : open.push(path.join(' &gt; '));
    }
    if (hits.length &amp;&amp; !open.length) suppressed.push({ ...f, by: hits[0] });
    else shown.push({ ...f, open, vexStatus: statements.find((s) =&gt; s.vuln === f.id)?.status });
  }
  return { shown, suppressed };
}</code></pre>
<pre><code class="language-javascript">// let the SIMULATED scanner read the VEX: how many alerts vanish, and three places VEX does NOT hide
import fs from 'node:fs';
import { readLock, fromLock, scan, loadStatements, statementsOf, applyVex } from './labflow/scripts/scanlib.mjs';
import { lockFile } from './00-tao-labflow.mjs';
const L = import.meta.dirname + '/labflow';
const adv = JSON.parse(fs.readFileSync(&#96;&#36;{L}/scripts/advisories.json&#96;, 'utf8'));
const run = (ten, g, st) =&gt; {
  const { shown, suppressed } = applyVex(g, scan(g, adv), st);
  console.log(&#96;== &#36;{ten}: hiện &#36;{shown.length}, bị VEX che &#36;{suppressed.length}&#96;);
  for (const f of shown) console.log(&#96;   HIỆN   &#36;{f.id} &#36;{f.package}@&#36;{f.version}  &#96; + (f.vexStatus === 'not_affected' ? &#96;(có VEX nhưng chưa che hết: &#36;{f.open.join(' | ')})&#96; : f.vexStatus ? &#96;[VEX nói: &#36;{f.vexStatus}]&#96; : '[không có VEX]'));
  for (const f of suppressed) console.log(&#96;   CHE    &#36;{f.id} &#36;{f.package}@&#36;{f.version}  &lt;- &#36;{f.by.status}/&#36;{f.by.justification}&#96;);
};
console.log('MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc theo OpenVEX v0.2.0 + trang VEX của Trivy');
const g = readLock(&#96;&#36;{L}/package-lock.json&#96;);
const st = loadStatements([&#96;&#36;{L}/vex/labflow.openvex.json&#96;]);
run('A. LabFlow + VEX của bài', g, st);

// B. right for pdf &gt; logger, but the app also uses logger directly
const doc = JSON.parse(fs.readFileSync(&#96;&#36;{L}/vex/labflow.openvex.json&#96;, 'utf8'));
const B = structuredClone(doc); B.statements[3] = { vulnerability: { name: 'DEMO-2026-0104' }, status: 'not_affected', justification: 'vulnerable_code_not_in_execute_path',
  products: [{ '@id': 'pkg:npm/demo-pdf@2.1.0', subcomponents: [{ '@id': 'pkg:npm/demo-logger@2.3.0' }] }] };
run('B. che 0104 chỉ ở nhánh demo-pdf', g, statementsOf([B]));

// C. bump demo-pdf 2.1.0 -&gt; 2.1.1 (still &lt; 2.2.0): the statement pinned to 2.1.0 no longer matches
const g2 = fromLock(lockFile({ 'demo-pdf': '2.1.1' }));
run('C. lockfile nâng demo-pdf lên 2.1.1', g2, st);

// D. drop the version from the purl: matches all versions — handy, but also hides future ones
const D = structuredClone(doc); D.statements[0].products[0].subcomponents[0]['@id'] = 'pkg:npm/demo-pdf';
run('D. purl không phiên bản, lockfile 2.1.1', g2, statementsOf([D]));</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc theo OpenVEX v0.2.0 + trang VEX của Trivy
== A. LabFlow + VEX của bài: hiện 2, bị VEX che 2
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  [VEX nói: under_investigation]
   CHE    DEMO-2026-0101 demo-pdf@2.1.0  &lt;- not_affected/vulnerable_code_not_in_execute_path
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present
== B. che 0104 chỉ ở nhánh demo-pdf: hiện 2, bị VEX che 2
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  (có VEX nhưng chưa che hết: labflow-api &gt; demo-logger)
   CHE    DEMO-2026-0101 demo-pdf@2.1.0  &lt;- not_affected/vulnerable_code_not_in_execute_path
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present
== C. lockfile nâng demo-pdf lên 2.1.1: hiện 3, bị VEX che 1
   HIỆN   DEMO-2026-0101 demo-pdf@2.1.1  (có VEX nhưng chưa che hết: labflow-api &gt; demo-pdf)
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  [VEX nói: under_investigation]
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present
== D. purl không phiên bản, lockfile 2.1.1: hiện 2, bị VEX che 2
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  [VEX nói: under_investigation]
   CHE    DEMO-2026-0101 demo-pdf@2.1.1  &lt;- not_affected/vulnerable_code_not_in_execute_path
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present</div>
<p><strong>Part A</strong> is what you want to see: four alerts become two, and the two hidden ones come with a reason (which label, which statement). The two that remain are worth a look: <code>DEMO-2026-0102</code> is a real flaw so the VEX says <code>affected</code> (the gate must stay red); <code>DEMO-2026-0104</code> is not yet known so it is <code>under_investigation</code>, and the scanner still shows it. That is what you should expect from a real scanner too: only "not affected" gets hidden, other statuses do not.</p>
<p><strong>Three places where VEX hides too little</strong> (parts B, C and D) are all real things beginners trip over:</p>
<ul>
<li><strong>B, the second path:</strong> the VEX statement only talks about the branch <code>demo-pdf &gt; demo-logger</code>, but the application also uses <code>demo-logger</code> directly, so the alert stays. Trivy's VEX page describes exactly this with a diamond-shaped graph: hiding one branch does not hide the other.</li>
<li><strong>C, a small patch bump:</strong> the statement was written for <code>demo-pdf@2.1.0</code>. The lockfile moves to <code>2.1.1</code> (still below the fix at 2.2.0), the statement no longer matches, and the alert returns. This is CORRECT behaviour: the new version may have changed code, so the old claim is not automatically true.</li>
<li><strong>D, dropping the version from the purl:</strong> it matches every version so it also hides 2.1.1, handy but dangerous, because it also hides future versions nobody has checked.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing a version-less purl to keep things short.</strong> A community convention (per Trivy's VEX page) lets a purl drop the version to match all versions. It sounds convenient, but a "not affected" claim is about ONE specific version you checked. Hiding future versions is promising on behalf of code you have not read. Default to the full version; drop it only when you have a mechanism that re-checks each new release.</p></div>

<h3>Evidence: VEX is a claim, evidence is what makes it trustworthy</h3>
<p>The most dangerous thing about VEX is that it <em>silences the alarm</em>. If the claim is wrong (or true today and false tomorrow when someone adds one line of code), the scanner stops shouting and nobody knows they are unprotected. The rule of this lesson: <strong>every <code>not_affected</code> statement must have a machine-checkable evidence entry</strong>, and the CI gate re-runs the evidence on every change.</p>
<pre><code class="language-json">[
  { "vuln": "DEMO-2026-0101", "type": "symbol-not-used", "package": "demo-pdf", "version": "2.1.0", "symbol": "renderRemote" },
  { "vuln": "DEMO-2026-0103", "type": "dockerfile-omits-dev", "package": "demo-testkit", "version": "1.4.0" }
]</code></pre>
<p><strong>What <code>dockerfile-omits-dev</code> really proves:</strong> only that the Dockerfile installs with <code>npm ci --omit=dev</code>. For the claim "<code>demo-testkit</code> is not in the image" to hold, the package must also be listed under <code>devDependencies</code> in <code>package.json</code>; if someone moves it to <code>dependencies</code>, the Dockerfile line stays the same, the check stays green, and the claim becomes false. Stricter evidence: read <code>package.json</code> or the image's SBOM and confirm the package is absent from the production set. Treat this check as a floor, not proof.</p>
<p>The <code>vex-check.mjs</code> gate (full code at the end of the lesson) does three things: validates the VEX document, checks the evidence (a <code>not_affected</code> statement with no evidence entry turns it red), then applies VEX and blocks if findings at HIGH or above remain. Run it three times:</p>
<div class="out">--- 1. hiện trạng của nhánh main
BẰNG CHỨNG ✓ DEMO-2026-0101: không có renderRemote trong src/
BẰNG CHỨNG ✓ DEMO-2026-0103: Dockerfile chạy npm ci --omit=dev
QUÉT: hiện 2, VEX che 2, chặn (&gt;= HIGH) 1
  CHẶN DEMO-2026-0102 HIGH demo-pathkit@1.2.0
KẾT QUẢ: ĐỎ
mã thoát: 1
--- 2. sau khi nâng demo-pathkit lên 1.3.0
BẰNG CHỨNG ✓ DEMO-2026-0101: không có renderRemote trong src/
BẰNG CHỨNG ✓ DEMO-2026-0103: Dockerfile chạy npm ci --omit=dev
QUÉT: hiện 1, VEX che 2, chặn (&gt;= HIGH) 0
KẾT QUẢ: XANH
mã thoát: 0
--- 3. rồi một PR thêm src/preview.js gọi renderRemote()
BẰNG CHỨNG ✗ DEMO-2026-0101: renderRemote xuất hiện trong preview.js — câu "not_affected" không còn đúng
BẰNG CHỨNG ✓ DEMO-2026-0103: Dockerfile chạy npm ci --omit=dev
QUÉT: hiện 1, VEX che 2, chặn (&gt;= HIGH) 0
KẾT QUẢ: ĐỎ
mã thoát: 1</div>
<p>Run 1: the evidence is fine, but the gate is still red because <code>DEMO-2026-0102</code> is a real, unpatched flaw; <strong>VEX never turns a real flaw green</strong>. Run 2: after upgrading <code>demo-pathkit</code> to 1.3.0 the gate goes green. Run 3: a PR adds <code>src/preview.js</code> that calls <code>renderRemote()</code>; the VEX file did not change by one letter, but the evidence breaks and the gate goes red, right when people still remember why they added that line.</p>
<p><strong>An honest limit:</strong> the check "find the function name in <code>src/</code>" is crude. It misses dynamic calls (building the function name at run time) and calls through an intermediate package. Real reachability analysis (call graphs, run-time measurement; see lesson 4.3) is stronger and should be the source of evidence when you have it. The crude check still beats nothing, because it turns "I think so" into "a machine checks every PR".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — VEX without evidence is just an ignore file in a nicer coat.</strong> Both make alerts disappear; the only difference is that VEX promises a fact with a reason. If nobody checks the promise, it is the same as an empty word, and more dangerous because a standard format makes others trust it at once. Remember: the receiver has the right to ask "how was that reason checked?".</p></div>

<h3>The life cycle of a VEX statement</h3>
<p>Facts change over time, so VEX changes too. One vulnerability can go: unknown → not affected → affected (because someone added code) → fixed in a newer version. The spec requires the document <code>version</code> to rise when content changes, and each statement has a <code>timestamp</code>. The <code>vexctl</code> README describes how to read several documents: in time order, replay each status, and the end result is the effective status. Script 05 simulates exactly that reading with four documents in a row:</p>
<div class="out">MÔ PHỎNG (không phải vexctl thật) — quy tắc theo README của vexctl: đọc theo thời gian, câu mới nhất thắng
lỗ hổng DEMO-2026-0101; gói demo-pdf; hai bản của ứng dụng
2026-11-03  labflow-api@1.2.0  under_investigation  (tài liệu v1)
2026-11-03  labflow-api@1.3.0  — chưa có câu nào
2026-11-05  labflow-api@1.2.0  not_affected / vulnerable_code_not_in_execute_path  (tài liệu v2)
2026-11-05  labflow-api@1.3.0  — chưa có câu nào
2026-11-21  labflow-api@1.2.0  affected  (tài liệu v3)
2026-11-21  labflow-api@1.3.0  — chưa có câu nào
2026-11-23  labflow-api@1.2.0  affected  (tài liệu v3)
2026-11-23  labflow-api@1.3.0  fixed  (tài liệu v4)</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Day 1</span><span class="lz-t">under_investigation</span><span class="lz-d">You know about the alert, no conclusion yet; tell users you are looking</span></div>
<div class="lz-step"><span class="lz-k">Day 2</span><span class="lz-t">not_affected + label</span><span class="lz-d">Evidence in hand: record the conclusion with its reason</span></div>
<div class="lz-step"><span class="lz-k">When code changes</span><span class="lz-t">affected + action</span><span class="lz-d">The evidence breaks (gate red): change the status, record the fix action</span></div>
<div class="lz-step"><span class="lz-k">After the fix</span><span class="lz-t">fixed in the new version</span><span class="lz-d">The old version stays "affected"; the new one says "fixed" for the right version</span></div>
</div>
<p>A suggested working rule (this is the lesson's suggestion, not a spec requirement): every <code>not_affected</code> statement has an owner and a review date (for example at every major upgrade, or every quarter), and VEX edits go through a PR like code does.</p>

<h3>Two standards, one idea: OpenVEX and CycloneDX VEX</h3>
<p>The same idea, "a statement about exploitability", has more than one container. You will meet at least two: <strong>OpenVEX</strong> (compact, JSON-LD) and <strong>CycloneDX VEX</strong> (part of the CycloneDX family from lesson 7.1). By its documentation, Trivy reads OpenVEX, CycloneDX VEX and CSAF (another security advisory standard). Script 06 rewrites LabFlow's four decisions as CycloneDX 1.6, checks that each label belongs to the schema's lists, then uses the real <code>jq</code> to print:</p>
<div class="out">serialNumber của SBOM đích: urn:uuid:1dd54cb0-ca37-49c1-a93f-07405012ae0e
DEMO-2026-0101  state=not_affected  justification=code_not_reachable
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-pdf@2.1.0
DEMO-2026-0102  state=exploitable  justification=-
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-pathkit@1.2.0
DEMO-2026-0103  state=not_affected  justification=code_not_present
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-testkit@1.4.0
DEMO-2026-0104  state=in_triage  justification=-
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-logger@2.3.0
nhãn vulnerable_code_cannot_be_controlled_by_adversary -&gt; null (không có nhãn tương ứng sát nghĩa: viết vào analysis.detail)</div>
<table><thead><tr><th></th><th>OpenVEX v0.2.0</th><th>CycloneDX VEX (schema 1.6)</th></tr></thead><tbody>
<tr><td>Status</td><td><code>status</code>: 4 labels</td><td><code>analysis.state</code>: 6 labels (<code>resolved</code>, <code>resolved_with_pedigree</code>, <code>exploitable</code>, <code>in_triage</code>, <code>false_positive</code>, <code>not_affected</code>)</td></tr>
<tr><td>Reason</td><td><code>justification</code>: 5 labels</td><td><code>analysis.justification</code>: 9 labels (including <code>code_not_present</code>, <code>code_not_reachable</code>, <code>protected_at_perimeter</code>…)</td></tr>
<tr><td>Pointing at the product</td><td>purls in <code>products</code>/<code>subcomponents</code></td><td>A BOM-Link <code>urn:cdx:serial-number/version#bom-ref</code> in <code>affects[].ref</code>, pointing into one specific SBOM</td></tr>
<tr><td>Works with</td><td>Trivy: every kind of scan target (image, folder, SBOM…)</td><td>Trivy: only when scanning a CycloneDX SBOM, with the VEX as a separate file</td></tr>
</tbody></table>
<p>The mapping between the two standards in script 06 (for example <code>vulnerable_code_not_in_execute_path</code> becoming <code>code_not_reachable</code>) is <strong>this lesson's suggestion</strong>, not an official table; the two standards do not map one to one. A typical case: <code>vulnerable_code_cannot_be_controlled_by_adversary</code> has no close equivalent on the CycloneDX side, so it must go into <code>analysis.detail</code>. Practical advice: choose ONE standard as the team's source of truth (OpenVEX if you want it to work with many kinds of scan targets; CycloneDX VEX if the whole pipeline already revolves around CycloneDX SBOMs), and export to the other only when a customer asks.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Decision (source of truth)</span><span class="lz-v">One file in the repo: <code>vex/labflow.openvex.json</code> + <code>evidence.json</code>, edited through PRs</span></div>
<div class="lz-layer"><span class="lz-k">Exports</span><span class="lz-v">To CycloneDX VEX or CSAF when the receiver asks for another format</span></div>
<div class="lz-layer"><span class="lz-k">Delivery</span><span class="lz-v">Attached to the release next to the SBOM; signed (lesson 7.3) so nobody edits it in secret</span></div>
<div class="lz-layer"><span class="lz-k">Consumption</span><span class="lz-v">Scanners on your team and the receiver's read the VEX and hide alerts that have a conclusion</span></div>
</div>

<h3>The real tools: vexctl, Trivy, Grype</h3>
<p>The simulation above helps you understand the rules; in real life you use real tools. <code>vexctl</code> is the OpenVEX project's tool to create, validate, merge, sign and attach VEX. Trivy reads VEX through the <code>--vex</code> flag (a local file, a VEX repository, an attestation in the registry, or a reference inside the SBOM) and has a <code>--show-suppressed</code> flag to list the alerts that were hidden too; per the documentation page read on 09/12/2026, Trivy's VEX feature is still marked EXPERIMENTAL, so re-read that page before depending on it in a real project. Grype's README lists OpenVEX support for filtering results; check the exact flag with <code>grype --help</code> on the version you install.</p>
<pre><code class="language-bash"># vexctl (OpenVEX project). Syntax from the README read on 09/12/2026; re-check with vexctl &lt;command&gt; --help
vexctl create --product="pkg:npm/labflow-api@1.2.0" &#92;
  --vuln="DEMO-2026-0101" &#92;
  --status="not_affected" &#92;
  --justification="vulnerable_code_not_in_execute_path"

# check documents against the spec; --strict: warnings fail too (good for CI)
vexctl validate --strict vex/*.openvex.json

# merge several documents about one product into the latest picture
vexctl merge --product=pkg:npm/labflow-api@1.2.0 doc-v1.json doc-v2.json

# sign and attach the VEX to an image (needs cosign/Sigstore, see lesson 7.3)
vexctl attest --attach --sign vex/labflow.openvex.json "$IMAGE_REF"

# filter SARIF scan results with a VEX
vexctl filter scan_results.sarif.json vex/labflow.openvex.json</code></pre>
<pre><code class="language-bash"># Trivy reads VEX through --vex (Trivy's VEX docs page, read 09/12/2026; the feature is marked EXPERIMENTAL)
trivy fs --vex vex/labflow.openvex.json --show-suppressed .

# VEX for an image: from a VEX repository, from an attestation attached in the registry, or from a reference inside the SBOM
trivy image "$IMAGE_REF" --vex repo
trivy image "$IMAGE_REF" --vex oci
trivy image "$IMAGE_REF" --vex sbom-ref

# scan a CycloneDX SBOM with a separate CycloneDX VEX (a VEX embedded inside the SBOM is not supported, per the docs page)
trivy sbom labflow.sbom.cdx.json --vex vex/labflow.cdx-vex.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no vexctl, Trivy, Grype, cosign or Docker) — on your machine you should see:</strong> after <code>vexctl create …</code>, a JSON file with <code>"status": "not_affected"</code> and the reason label you passed in; <code>vexctl validate --strict</code> prints "valid" or lists errors and warnings line by line, and exits non-zero on errors; <code>trivy fs --vex … --show-suppressed .</code> no longer lists the ID declared <code>not_affected</code> in the main table but lists it in the suppressed section. <strong>Done when:</strong> you delete one VEX statement, run again, and that ID returns to the main table. The commands above follow the vexctl README and Trivy's documentation page (read 09/12/2026); check <code>--help</code> for the exact version you install, because versions change fast.</p></div>

<h3>Delivery and trust: who may switch off the alarm?</h3>
<p><strong>The attacker's view.</strong> VEX is the switch that silences the alarm, so whoever can edit VEX can gag the scanner. Someone who gets into the repository (through a hijacked account, a PR nobody read closely, or a tool in the pipeline being swapped, like the Codecov incident of 2021: the Bash Uploader script was modified to send CI environment variables elsewhere, per <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov's security update page</a>) could add a <code>not_affected</code> statement for a real flaw and then hand over a "clean" release. Four layers of defence, each one a line in this lesson or the next:</p>
<ul>
<li><strong>Only assigned people may edit:</strong> a CODEOWNERS file (which says who must approve when a path changes) for the <code>vex/</code> and <code>scripts/</code> folders. This locks the door.</li>
<li><strong>Evidence runs on every PR:</strong> the CI gate below. Anyone adding a false statement has to get past the evidence.</li>
<li><strong>Signing:</strong> the spec says the author's identity SHOULD be tied to the document's signature, and <code>vexctl attest --attach --sign</code> attaches an attestation (a signed piece of evidence) to the image. Keyless signing comes in <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a>; verifying before deploy in <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">lesson 7.5</a>.</li>
<li><strong>Pin the tools in the pipeline:</strong> scanners and actions are supply chain too; pin by SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>).</li>
</ul>
<pre><code class="language-text"># VEX is the switch that silences the alarm: whoever edits it must be assigned to
/vex/        @your-org/security-champions
/scripts/    @your-org/security-champions</code></pre>
<p>The GitHub Actions workflow and the gate script. The workflow can only read repo content (<code>permissions: contents: read</code>) and keeps no credentials after checkout. Note: the actions are written as <code>@v4</code> for readability; in a real project pin them by SHA as lesson 8.2 teaches. Both files passed the real actionlint and shellcheck (output below).</p>
<pre><code class="language-yaml">name: vex-check
on:
  pull_request:
    paths:
      - 'package-lock.json'
      - 'src/**'
      - 'Dockerfile'
      - 'vex/**'
      - 'scripts/**'
permissions:
  contents: read
jobs:
  vex:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Kiểm bằng chứng VEX rồi áp VEX
        run: ./ci/vex-gate.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# VEX gate for CI: a missing lockfile or empty VEX is RED, never "green because nothing was scanned"
set -euo pipefail
cd "$(dirname "$0")/.."
test -f package-lock.json
jq -e '.statements | length &gt; 0' vex/labflow.openvex.json &gt; /dev/null
node scripts/vex-check.mjs</code></pre>
<div class="out">shellcheck vex-gate.sh: không có cảnh báo
actionlint vex-check.yml: không có lỗi
jq vex/evidence.json: JSON hợp lệ
jq vex/labflow.cdx-vex.json: JSON hợp lệ
jq vex/labflow.openvex.json: JSON hợp lệ
shellcheck -s bash snip/vexctl.sh snip/trivy.sh: không có cảnh báo
js-yaml vex-check.yml: khoá cấp cao = name, on, permissions, jobs | permissions = {"contents":"read"}
vex-gate.sh trên nhánh hiện tại: mã thoát 1 (1 = còn lỗi HIGH chưa vá, đúng như bài)</div>
<p>The last line is the one to notice: <code>vex-gate.sh</code> exits with code 1 on the current branch, exactly by design, because <code>DEMO-2026-0102</code> is not patched. In other words this gate does not go "green by believing the VEX"; it only lets you through when every serious finding that remains is truly handled.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>An intern DevOps' first week:</strong> you will probably not be allowed to write VEX and send it to a customer yourself. A more realistic job: read the scan report, sort alerts into "can patch now / no fix yet / looks unrelated", and for the last group <em>draft</em> a VEX statement with evidence for your mentor to review. Learn to say "I think it is unrelated, and here is how I checked" instead of "I think it is fine".</li>
<li>A <strong>security champion</strong> (a developer on the team given the security role, <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">lesson 1.4</a>) is often the one who reviews VEX, since they understand both the code and the risk.</li>
<li><strong>VEX travels with the release:</strong> each release has an SBOM + VEX + signature stored together. Customers of outsourcing companies often have security checklists (and ISO 27001/SOC 2 style requirements of their own); a VEX file with reasons and evidence is a short answer to "did you handle this alert, and how?".</li>
<li><strong>Exceptions have an expiry:</strong> VEX does not replace the patching process (chapter 10): a really serious flaw still has a fix deadline by severity; <code>not_affected</code> is only for what truly cannot be reached.</li>
<li><strong>Many services share a library:</strong> one VEX statement about a shared library can be reused across products (the way Trivy allows intermediate products and subcomponents), but each product must still have its own evidence.</li>
</ul>

<h3>On cuongthai.com: what happens today, and when it is worth adopting</h3>
<p>cuongthai.com today is one VPS running Docker Compose, with images built on your home machine, pushed through GHCR and deployed by the <code>deploy-nha.sh</code> script. When an alert shows up about a library, the person deciding is you, right there; no "receiver" scans your product and sends back a red list. What you need there is an internal note: "ignore this alert, why, until when" — the ignore file from lesson 4.2, and that is enough. Writing VEX for a product nobody rescans is just ceremony.</p>
<p>VEX starts to pay off when <strong>a second reader looks at your product</strong>: a customer taking over a delivery, a user pulling your image and scanning it, a security team on the customer's side comparing SBOMs, or you having a dozen services sharing libraries and needing one place to record conclusions for all of them. A team project at university does not need it yet; an internship project handed over to a customer very well might.</p>

<h3>Interviewers will ask</h3>
<div class="callout ok"><p><strong>1. (Intern/fresher) What is VEX, and how is it different from an SBOM?</strong><br>Sample: an SBOM lists the packages in a product. VEX is a statement, by someone who knows the product, about whether one specific vulnerability affects that product, with a status (not affected / affected / fixed / under investigation) and, for "not affected", a standard reason. Scanners read VEX to hide alerts that already have a conclusion.<br><strong>Follow-up:</strong> "Why not just delete the alert?" Deleting leaves the next person without the why; VEX keeps the reason and can be re-checked.<br><strong>Common mistake:</strong> saying VEX is a list of vulnerabilities, or an "ignore file".</p></div>
<div class="callout ok"><p><strong>2. (Fresher) A scanner flags a flaw in a library you use, but you think the flawed function is never called. What do you do?</strong><br>Sample: check the evidence (search for calls, a call graph, or measure at run time), then write a <code>not_affected</code> statement with <code>vulnerable_code_not_in_execute_path</code> pinned to the exact version; let the evidence run in CI so you notice when code changes.<br><strong>Follow-up:</strong> "Why still upgrade when a fix exists?" A new line of code could call that function, and VEX only hides the alert, it does not remove the flaw.<br><strong>Common mistake:</strong> choosing <code>not_affected</code> because "the alert is noisy", with no evidence.</p></div>
<div class="callout ok"><p><strong>3. (1–2 years) Why should a VEX statement be tied to a version, and what happens on an upgrade?</strong><br>Sample: the claim is about one version you checked. On an upgrade the code may change, so the old statement is not automatically true; matching on the exact version makes the alert return so you can re-check. A version-less purl hides every version, convenient but dangerous.<br><strong>Follow-up:</strong> "How do you know when to look again?" The CI gate re-runs the evidence on every PR, and there is a periodic review date.<br><strong>Common mistake:</strong> treating VEX as a one-time job.</p></div>
<div class="callout ok"><p><strong>4. (3+ years) Design a VEX process for about fifty services.</strong><br>Sample: one source of truth in the repo (OpenVEX or CycloneDX VEX) edited through PRs; evidence generated from reachability analysis instead of written by hand; a security champion reviewing through CODEOWNERS; signed and attached to every release next to the SBOM; scanners on the team and on the customer's side both read the VEX; metrics to track: the share of <code>not_affected</code> statements with machine-checkable evidence, the number of statements past their review date, the number of times evidence broke.<br><strong>Follow-up:</strong> "How could an attacker abuse this process?" Add a <code>not_affected</code> statement for a real flaw; defend with CODEOWNERS, evidence and signatures.<br><strong>Common mistake:</strong> letting each developer add scattered ignore statements all over the place.</p></div>

<h3>Step by step on your machine</h3>
<p>You need Node 22 or newer and the working folder from the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">environment lab lesson</a>. You do NOT have the author's <code>chay/</code> folder, so you create the files yourself from the code in this lesson. Everything below runs offline and needs no packages; install shellcheck, actionlint and jq from each tool's official page if you want to run the static checks.</p>
<ol>
<li>Create a folder <code>vex-lab/</code> with <code>labflow/scripts/</code>, <code>labflow/vex/</code>, <code>labflow/ci/</code> and <code>labflow/.github/workflows/</code> inside. Copy <code>00-tao-labflow.mjs</code> into <code>vex-lab/</code> and run <code>node 00-tao-labflow.mjs</code> to generate LabFlow's lockfile, Dockerfile and sample code.</li>
<li>Copy <code>scanlib.mjs</code>, <code>vex-check.mjs</code> and <code>advisories.json</code> into <code>labflow/scripts/</code>; copy <code>evidence.json</code> into <code>labflow/vex/</code>.</li>
<li>Copy <code>01-quet.mjs</code>, <code>02-viet-vex.mjs</code> and <code>03-loc.mjs</code> into <code>vex-lab/</code>, run them in order and compare the output with the lesson. This is the most important step: your output must match, apart from paths.</li>
<li>From <code>labflow/</code> run <code>node scripts/vex-check.mjs</code>; it is red because of <code>DEMO-2026-0102</code>. Raise <code>demo-pathkit</code> in the lockfile to 1.3.0 (edit the package's <code>version</code> string) and run again: green.</li>
</ol>
<p>00-tao-labflow.mjs (generates the LabFlow folder; the <code>demo-*</code> packages are fake):</p>
<pre><code class="language-javascript">// builds labflow/ (lockfile + code + Dockerfile) for this lesson
// demo-* packages are FAKE (not on npm); integrity is a self-computed hash
import fs from 'node:fs';
import crypto from 'node:crypto';
const D = import.meta.dirname + '/labflow';
const integ = (n, v) =&gt; 'sha512-' + crypto.createHash('sha512').update(&#96;&#36;{n}@&#36;{v}&#96;).digest('base64');
const pkg = (n, v, deps, dev) =&gt; ({ version: v, resolved: &#96;https://registry.npmjs.org/&#36;{n}/-/&#36;{n}-&#36;{v}.tgz&#96;, integrity: integ(n, v), ...(dev ? { dev: true } : {}), ...(deps ? { dependencies: deps } : {}) });
export function lockFile(over = {}) {
  const v = { 'demo-pathkit': '1.2.0', ...over };
  return {
    name: 'labflow-api', version: '1.2.0', lockfileVersion: 3, requires: true,
    packages: {
      '': { name: 'labflow-api', version: '1.2.0', dependencies: { 'demo-router': '^4.1.0', 'demo-pdf': '^2.1.0', 'demo-logger': '^2.3.0' }, devDependencies: { 'demo-testkit': '^1.4.0' } },
      'node_modules/demo-router': pkg('demo-router', '4.1.0', { 'demo-pathkit': '^1.2.0' }),
      'node_modules/demo-pathkit': pkg('demo-pathkit', v['demo-pathkit']),
      'node_modules/demo-pdf': pkg('demo-pdf', over['demo-pdf'] ?? '2.1.0', { 'demo-logger': '^2.0.2' }),
      'node_modules/demo-logger': pkg('demo-logger', '2.3.0'),
      'node_modules/demo-testkit': pkg('demo-testkit', '1.4.0', null, true),
    },
  };
}
const W = (f, s) =&gt; { fs.mkdirSync(D + '/' + f.split('/').slice(0, -1).join('/'), { recursive: true }); fs.writeFileSync(&#96;&#36;{D}/&#36;{f}&#96;, s); console.log('ghi', f); };
if (process.argv[1] === import.meta.filename) {
  W('package-lock.json', JSON.stringify(lockFile(), null, 2) + '&#92;n');
  W('package.json', JSON.stringify({ name: 'labflow-api', version: '1.2.0', private: true, type: 'module',
    dependencies: { 'demo-router': '^4.1.0', 'demo-pdf': '^2.1.0', 'demo-logger': '^2.3.0' }, devDependencies: { 'demo-testkit': '^1.4.0' } }, null, 2) + '&#92;n');
  W('Dockerfile', &#96;FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/server.js"]
&#96;);
  W('src/export.js', &#96;import { renderLocal } from 'demo-pdf';

// Xuất báo cáo đặt phòng ra PDF từ MẪU CÓ SẴN trên đĩa (không tải gì từ mạng)
export function exportReport(booking) {
  return renderLocal({ template: 'report', data: booking });
}
&#96;);
  W('src/server.js', &#96;import { createRouter, serveStatic } from 'demo-router';
import { logger } from 'demo-logger';
import { exportReport } from './export.js';

const app = createRouter();
app.get('/bookings/:id/report', (req, res) =&gt; res.send(exportReport({ id: req.params.id })));
app.use('/uploads', serveStatic('./uploads'));   // demo-router dùng demo-pathkit.join() ở đây
logger.info('labflow-api khởi động');
app.listen(3000);
&#96;);
  const files = ['package-lock.json', 'Dockerfile', 'src/export.js', 'src/server.js'];
  for (const f of files) console.log(crypto.createHash('sha256').update(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;)).digest('hex').slice(0, 12), f);
}</code></pre>
<p>labflow/scripts/advisories.json (four made-up advisories):</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0101", "package": "demo-pdf", "fixed": "2.2.0", "severity": "HIGH", "symbol": "renderRemote", "summary": "renderRemote() tải một URL do người gọi đưa vào (dạng SSRF)" },
  { "id": "DEMO-2026-0102", "package": "demo-pathkit", "fixed": "1.3.0", "severity": "HIGH", "symbol": "join", "summary": "join() cho phép ../ thoát khỏi thư mục gốc" },
  { "id": "DEMO-2026-0103", "package": "demo-testkit", "fixed": "1.5.0", "severity": "CRITICAL", "symbol": "mockServer", "summary": "mockServer() mở cổng nghe trên mọi địa chỉ" },
  { "id": "DEMO-2026-0104", "package": "demo-logger", "fixed": "2.4.0", "severity": "MEDIUM", "symbol": "format", "summary": "format 'raw' không lọc ký tự xuống dòng (chèn dòng log giả)" }
]</code></pre>
<p>01-quet.mjs (scan before any VEX exists):</p>
<pre><code class="language-javascript">// 01-quet.mjs — scan LabFlow's lockfile with the SIMULATED scanner, NO VEX yet
import fs from 'node:fs';
import { readLock, scan } from './labflow/scripts/scanlib.mjs';
const adv = JSON.parse(fs.readFileSync(import.meta.dirname + '/labflow/scripts/advisories.json', 'utf8'));
const g = readLock(import.meta.dirname + '/labflow/package-lock.json');
const found = scan(g, adv);
console.log('MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc: so phiên bản lockfile với tư vấn GIẢ DEMO-2026-*');
console.log(&#96;ứng dụng: &#36;{g.root.name}@&#36;{g.root.version}&#96;);
for (const f of found) {
  console.log(&#96;&#36;{f.id}  &#36;{f.severity.padEnd(8)} &#36;{f.package}@&#36;{f.version} (vá ở &#36;{f.fixed})  &#36;{f.summary}&#96;);
  for (const p of f.paths) console.log(&#96;    đường vào: &#36;{p.join(' &gt; ')}&#96;);
}
console.log(&#96;tổng: &#36;{found.length} phát hiện&#96;);
process.exitCode = found.length ? 1 : 0;</code></pre>
<p>labflow/scripts/scanlib.mjs (simulated scanner + applying VEX + validating documents):</p>
<pre><code class="language-javascript">// SIMULATED SCA scanner + VEX filter (hand-written, NOT Trivy/Grype)
// rules from the OpenVEX spec v0.2.0 and Trivy's VEX page (purl matching, dependency tree)
// SKIPPED: VEX repo/OCI/SBOM-ref, CSAF, version ranges, purl qualifiers
import fs from 'node:fs';

export const purl = (name, version) =&gt; &#96;pkg:npm/&#36;{name}&#36;{version ? '@' + version : ''}&#96;;
export const lt = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i]; return false; };
const STATUS = ['not_affected', 'affected', 'fixed', 'under_investigation'];
export const JUSTIFICATIONS = ['component_not_present', 'vulnerable_code_not_present', 'vulnerable_code_not_in_execute_path',
  'vulnerable_code_cannot_be_controlled_by_adversary', 'inline_mitigations_already_exist'];

// read the lockfile -&gt; dependency graph
export const readLock = (file) =&gt; fromLock(JSON.parse(fs.readFileSync(file, 'utf8')));
export function fromLock(lock) {
  const root = lock.packages[''];
  const ver = (n) =&gt; lock.packages['node_modules/' + n]?.version;
  const kids = (p) =&gt; Object.keys({ ...p.dependencies, ...p.devDependencies });
  const edges = new Map([[root.name, kids(root)]]);
  for (const [path, p] of Object.entries(lock.packages)) if (path) edges.set(path.replace('node_modules/', ''), kids(p));
  return { root: { name: root.name, version: root.version }, ver, edges };
}
function paths(g, target) {            // every root -&gt; package path
  const out = [], walk = (n, trail) =&gt; { if (n === target) return out.push(trail); for (const k of g.edges.get(n) ?? []) walk(k, [...trail, k]); };
  walk(g.root.name, [g.root.name]); return out;
}

// scan: compare versions with the (FAKE) advisory list
export function scan(g, advisories) {
  const found = [];
  for (const a of advisories) { const v = g.ver(a.package);
    if (v &amp;&amp; lt(v, a.fixed)) found.push({ ...a, version: v, purl: purl(a.package, v), paths: paths(g, a.package) }); }
  return found;
}

// read OpenVEX docs, keep the NEWEST statement per (vuln, product, subcomponent)
export const loadStatements = (files) =&gt; statementsOf(files.map((f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'))));
export function statementsOf(docs) {
  const latest = new Map();
  for (const doc of docs) {
    for (const s of doc.statements) { const ts = s.timestamp ?? doc.timestamp;
      for (const p of s.products ?? []) for (const sc of p.subcomponents?.length ? p.subcomponents : [null]) {
        const key = [s.vulnerability.name, p['@id'], sc?.['@id'] ?? ''].join('|'), old = latest.get(key);
        if (!old || ts &gt;= old.ts) latest.set(key, { vuln: s.vulnerability.name, aliases: s.vulnerability.aliases ?? [], product: p['@id'], sub: sc?.['@id'] ?? null,
          status: s.status, justification: s.justification, impact: s.impact_statement, action: s.action_statement, ts, doc: doc['@id'] }); } } }
  return [...latest.values()];
}
// a purl without a version matches every version (community convention, per Trivy's VEX page)
const match = (vexPurl, p) =&gt; vexPurl === p || (!vexPurl.includes('@') &amp;&amp; p.startsWith(vexPurl + '@'));

// apply VEX: a path is hidden by a not_affected statement if an ancestor matches the "product" and the flawed package matches the "subcomponent"
export function applyVex(g, findings, statements) {
  const shown = [], suppressed = [];
  for (const f of findings) {
    const hits = [], open = [];
    for (const path of f.paths) {
      const names = path.map((n) =&gt; (n === g.root.name ? purl(n, g.root.version) : purl(n, g.ver(n))));
      const st = statements.find((s) =&gt; (s.vuln === f.id || s.aliases.includes(f.id)) &amp;&amp; s.status === 'not_affected'
        &amp;&amp; names.slice(0, -1).some((a) =&gt; match(s.product, a)) &amp;&amp; (s.sub ? match(s.sub, f.purl) : true));
      st ? hits.push(st) : open.push(path.join(' &gt; '));
    }
    if (hits.length &amp;&amp; !open.length) suppressed.push({ ...f, by: hits[0] });
    else shown.push({ ...f, open, vexStatus: statements.find((s) =&gt; s.vuln === f.id)?.status });
  }
  return { shown, suppressed };
}

// validate an OpenVEX document against the spec's "MUST" rules
const KNOWN = ['@id', 'version', 'vulnerability', 'timestamp', 'last_updated', 'products', 'status', 'supplier', 'status_notes', 'justification', 'impact_statement', 'action_statement', 'action_statement_timestamp'];
export function validateDoc(doc, warnings = []) {
  const e = [];
  if (!/^https:&#92;/&#92;/openvex&#92;.dev&#92;/ns&#92;/v&#92;d/.test(doc['@context'] ?? '')) e.push('@context phải dạng https://openvex.dev/ns/v0.2.0');
  for (const k of ['@id', 'author', 'timestamp']) if (!doc[k]) e.push(&#96;thiếu trường bắt buộc "&#36;{k}"&#96;);
  if (!Number.isInteger(doc.version)) e.push('"version" phải là số nguyên');
  if (!Array.isArray(doc.statements) || !doc.statements.length) e.push('"statements" phải là danh sách không rỗng');
  (doc.statements ?? []).forEach((s, i) =&gt; { const w = &#96;statements[&#36;{i}] (&#36;{s.vulnerability?.name ?? '?'})&#96;;
    if (!s.vulnerability?.name) e.push(&#96;&#36;{w}: thiếu vulnerability.name&#96;);
    if (!s.products?.length) e.push(&#96;&#36;{w}: thiếu products&#96;);
    if (!STATUS.includes(s.status)) e.push(&#96;&#36;{w}: status "&#36;{s.status}" không thuộc &#36;{STATUS.join('/')}&#96;);
    if (s.status === 'not_affected') {
      if (!s.justification &amp;&amp; !s.impact_statement) e.push(&#96;&#36;{w}: not_affected cần justification hoặc impact_statement&#96;);
      if (s.justification &amp;&amp; !JUSTIFICATIONS.includes(s.justification)) e.push(&#96;&#36;{w}: justification "&#36;{s.justification}" không có trong danh sách của spec&#96;);
    }
    if (s.status === 'affected' &amp;&amp; !s.action_statement) e.push(&#96;&#36;{w}: affected cần action_statement&#96;);
    for (const k of Object.keys(s)) if (!KNOWN.includes(k)) warnings.push(&#96;&#36;{w}: trường lạ "&#36;{k}" — công cụ đọc sẽ lặng lẽ BỎ QUA nó&#96;);
    if (!s.timestamp &amp;&amp; !doc.timestamp) e.push(&#96;&#36;{w}: thiếu timestamp&#96;); });
  return e;
}</code></pre>
<p>labflow/scripts/vex-check.mjs (the CI gate: validate documents, check evidence, apply VEX, block by severity):</p>
<pre><code class="language-javascript">// CI gate: (1) every not_affected needs machine-checkable evidence, (2) apply VEX, (3) block if serious findings remain
import fs from 'node:fs';
import path from 'node:path';
import { readLock, scan, loadStatements, applyVex, validateDoc } from './scanlib.mjs';
const arg = (k, d) =&gt; { const i = process.argv.indexOf('--' + k); return i &gt; 0 ? process.argv[i + 1] : d; };
const [lock, vexDir, src, dockerfile, failOn] = [arg('lock', 'package-lock.json'), arg('vex', 'vex'), arg('src', 'src'), arg('dockerfile', 'Dockerfile'), arg('fail-on', 'HIGH')];
const RANK = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
const here = import.meta.dirname;
const adv = JSON.parse(fs.readFileSync(path.join(here, 'advisories.json'), 'utf8'));
const g = readLock(lock);
let bad = 0;
const files = fs.readdirSync(vexDir).filter((f) =&gt; f.endsWith('.openvex.json')).map((f) =&gt; path.join(vexDir, f));
for (const f of files) for (const e of validateDoc(JSON.parse(fs.readFileSync(f, 'utf8')))) { console.log(&#96;VEX KHÔNG HỢP LỆ &#36;{f}: &#36;{e}&#96;); bad++; }
const statements = loadStatements(files);
const evidence = JSON.parse(fs.readFileSync(path.join(vexDir, 'evidence.json'), 'utf8'));
const allJs = (d) =&gt; fs.readdirSync(d, { recursive: true }).filter((x) =&gt; x.endsWith('.js')).map((x) =&gt; [x, fs.readFileSync(path.join(d, x), 'utf8')]);
for (const s of statements.filter((x) =&gt; x.status === 'not_affected')) {
  const ev = evidence.find((e) =&gt; e.vuln === s.vuln);
  if (!ev) { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: not_affected mà không có mục trong evidence.json&#96;); bad++; continue; }
  if (g.ver(ev.package) !== ev.version) { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: bằng chứng viết cho &#36;{ev.package}@&#36;{ev.version}, lockfile giờ là &#36;{g.ver(ev.package)} — xem lại&#96;); bad++; continue; }
  if (ev.type === 'symbol-not-used') {
    const hit = allJs(src).filter(([, t]) =&gt; new RegExp(&#96;&#92;&#92;b&#36;{ev.symbol}&#92;&#92;b&#96;).test(t)).map(([n]) =&gt; n);
    if (hit.length) { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: &#36;{ev.symbol} xuất hiện trong &#36;{hit.join(', ')} — câu "not_affected" không còn đúng&#96;); bad++; } else console.log(&#96;BẰNG CHỨNG ✓ &#36;{s.vuln}: không có &#36;{ev.symbol} trong &#36;{src}/&#96;);
  } else if (ev.type === 'dockerfile-omits-dev') {
    if (/npm ci .*--omit=dev/.test(fs.readFileSync(dockerfile, 'utf8'))) console.log(&#96;BẰNG CHỨNG ✓ &#36;{s.vuln}: &#36;{dockerfile} chạy npm ci --omit=dev&#96;); else { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: &#36;{dockerfile} không còn --omit=dev&#96;); bad++; }
  }
}
const { shown, suppressed } = applyVex(g, scan(g, adv), statements);
const blocking = shown.filter((f) =&gt; RANK[f.severity] &gt;= RANK[failOn]);
console.log(&#96;QUÉT: hiện &#36;{shown.length}, VEX che &#36;{suppressed.length}, chặn (&gt;= &#36;{failOn}) &#36;{blocking.length}&#96;);
for (const f of blocking) console.log(&#96;  CHẶN &#36;{f.id} &#36;{f.severity} &#36;{f.package}@&#36;{f.version}&#96;);
if (bad || blocking.length) { console.log('KẾT QUẢ: ĐỎ'); process.exit(1); }
console.log('KẾT QUẢ: XANH');</code></pre>
<p>02-viet-vex.mjs (writes the OpenVEX document in code and lets the checker try it):</p>
<pre><code class="language-javascript">// write LabFlow's OpenVEX document in code, then check it against the spec's constraints
import fs from 'node:fs';
import { validateDoc } from './labflow/scripts/scanlib.mjs';
const P = 'pkg:npm/labflow-api@1.2.0';
const doc = {
  '@context': 'https://openvex.dev/ns/v0.2.0',
  '@id': 'https://labflow.example.org/vex/labflow-api-1.2.0/v1',
  author: 'LabFlow Security Champion &lt;security@labflow.example.org&gt;',
  role: 'Document Creator',
  timestamp: '2026-12-01T09:00:00Z',
  version: 1,
  tooling: 'viết tay bằng 02-viet-vex.mjs',
  statements: [
    { vulnerability: { name: 'DEMO-2026-0101' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-pdf@2.1.0' }] }],
      status: 'not_affected', justification: 'vulnerable_code_not_in_execute_path',
      impact_statement: 'LabFlow chỉ gọi renderLocal() với mẫu có sẵn trên đĩa; không mã nào gọi hay nhập renderRemote().' },
    { vulnerability: { name: 'DEMO-2026-0102' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-pathkit@1.2.0' }] }],
      status: 'affected', action_statement: 'Nâng demo-pathkit lên &gt;= 1.3.0 (qua demo-router); hạn vá theo chính sách: 7 ngày.' },
    { vulnerability: { name: 'DEMO-2026-0103' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-testkit@1.4.0' }] }],
      status: 'not_affected', justification: 'component_not_present',
      impact_statement: 'demo-testkit là devDependency; Dockerfile chạy npm ci --omit=dev nên bản phát hành không chứa nó.' },
    { vulnerability: { name: 'DEMO-2026-0104' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-logger@2.3.0' }] }],
      status: 'under_investigation' },
  ],
};
fs.writeFileSync(import.meta.dirname + '/labflow/vex/labflow.openvex.json', JSON.stringify(doc, null, 2) + '&#92;n');
const show = (ten, d) =&gt; { const w = [], e = validateDoc(d, w); console.log(&#96;[&#36;{ten}] &#96; + (e.length ? &#96;&#36;{e.length} lỗi&#96; : 'hợp lệ') + (w.length ? &#96;, &#36;{w.length} cảnh báo&#96; : '')); e.forEach((x) =&gt; console.log('   - lỗi: ' + x)); w.forEach((x) =&gt; console.log('   - cảnh báo: ' + x)); };
show('tài liệu đúng', doc);
const clone = () =&gt; JSON.parse(JSON.stringify(doc));
const a = clone(); delete a.statements[0].justification; delete a.statements[0].impact_statement;
show('not_affected không lý do', a);
const b = clone(); b.statements[0].justification = 'toi_thay_no_khong_gay_hai';
show('nhãn lý do tự bịa', b);
const c = clone(); delete c.statements[1].action_statement; c.statements[3].status = 'dang_xem';
show('affected thiếu hành động + status lạ', c);
const d = clone(); d.statements[0].justifcation = d.statements[0].justification; delete d.statements[0].justification; delete d.statements[0].impact_statement;
show('gõ sai tên trường justifcation', d);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-quet.mjs</code> and then <code>node 03-loc.mjs</code> and write down two numbers: the alerts before VEX and the alerts shown after VEX.</li>
<li>In <code>labflow/vex/labflow.openvex.json</code>, change the status of <code>DEMO-2026-0103</code> from <code>not_affected</code> to <code>under_investigation</code> (delete <code>justification</code> and <code>impact_statement</code>) and run <code>03-loc.mjs</code> again. Which alert comes back, and why?</li>
<li>Add a file <code>labflow/src/preview.js</code> containing the line <code>import { renderRemote } from 'demo-pdf';</code> and run <code>node scripts/vex-check.mjs</code> from <code>labflow/</code>. Read the evidence line that turns red, then fix the VEX document to match reality: change <code>DEMO-2026-0101</code> to <code>affected</code> with an <code>action_statement</code>, and raise the document <code>version</code>.</li>
<li>Add a <code>not_affected</code> statement (label <code>vulnerable_code_not_in_execute_path</code>) for <code>DEMO-2026-0104</code> with the product <code>demo-pdf@2.1.0</code> and the subcomponent <code>demo-logger@2.3.0</code>. Run <code>node 03-loc.mjs</code> and explain in one sentence why the alert remains; then run <code>node scripts/vex-check.mjs</code> and read what the gate still demands for the new statement.</li>
</ol>
<p><strong>Done when:</strong> you can state (a) the two numbers from step 1, (b) that the alert returning in step 2 is <code>DEMO-2026-0103</code>, (c) that step 3 prints a red-cross evidence line for <code>DEMO-2026-0101</code> before your fix; after the fix that line is gone but the gate stays red because <code>DEMO-2026-0101</code> is now an acknowledged HIGH flaw, (d) that the reason in step 4 is the remaining path <code>labflow-api &gt; demo-logger</code>, and that the gate also asks for one more evidence entry for the new statement in <code>evidence.json</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VEX (Vulnerability Exploitability eXchange)</span><span class="v">A shared format to state whether a vulnerability affects a product, with a reason.</span></div>
<div class="kv"><span class="k">OpenVEX</span><span class="v">A compact VEX format written in JSON-LD, spec v0.2.0, developed by the OpenVEX project.</span></div>
<div class="kv"><span class="k">statement</span><span class="v">One entry in a VEX: product + vulnerability + status (+ a reason or an action).</span></div>
<div class="kv"><span class="k">justification</span><span class="v">One of five standard labels explaining why a product is <code>not_affected</code>.</span></div>
<div class="kv"><span class="k">subcomponent</span><span class="v">A package inside the product that the VEX statement is about; it scopes the statement precisely.</span></div>
<div class="kv"><span class="k">purl (package URL)</span><span class="v">A form like <code>pkg:npm/demo-pdf@2.1.0</code>; the key that lets SBOMs, scanners and VEX match each other.</span></div>
<div class="kv"><span class="k">suppressed</span><span class="v">An alert hidden from the main table by VEX; a good scanner still lets you list these.</span></div>
<div class="kv"><span class="k">attestation</span><span class="v">A signed document tied to a product; VEX can be attached in this form.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>VEX answers "does this vulnerability affect my product, and why"; an SBOM only answers "which packages are inside".</li>
<li>An OpenVEX statement = product + vulnerability + status; <code>not_affected</code> requires a <code>justification</code> or an <code>impact_statement</code>, and <code>affected</code> requires an action.</li>
<li>Pick among the five reason labels and use a label only when you can prove it; the last two (attacker cannot control the input, built-in safeguard) are the hardest to prove.</li>
<li>VEX hides by dependency path and by version: hiding one branch does not hide another, and after an upgrade the old claim must be re-examined.</li>
<li>Every <code>not_affected</code> statement needs machine-checkable evidence in CI, because a wrong VEX is a switch that silences the alarm; VEX never turns a real flaw green.</li>
<li>Protect VEX like code: CODEOWNERS, evidence, signatures, pinned tools.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://github.com/openvex/spec" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">The OpenVEX specification (github.com/openvex/spec)</span><span class="lc-sub">Fields, statuses, the five reason labels and the inheritance rules; read the "Statement" and "Status Justifications" sections.</span></span>
</a>
<a class="link-card" href="https://github.com/openvex/vexctl" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">vexctl — the OpenVEX tool</span><span class="lc-sub">The README covers create, merge, validate, attest and filter, as mentioned in the lesson.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/latest/docs/supply-chain/vex/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Trivy — VEX</span><span class="lc-sub">How Trivy reads VEX (files, VEX repository, attestations, SBOMs) and its purl and dependency-tree matching rules.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/capabilities/vex/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">CycloneDX — VEX</span><span class="lc-sub">How the CycloneDX family expresses exploitability in the context of one specific product.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — security page</span><span class="lc-sub">The official source on Log4Shell (CVE-2021-44228), the event that made "does this package really affect me" a daily question.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · VEX</span>
<h2>VEX là tờ xác nhận "gói này có trong sản phẩm, nhưng lỗ hổng đó không với tới được": máy quét đọc nó để thôi la lên vô ích</h2>
<p class="lead">Chuông báo cháy kêu liên tục vì khói bánh mì thì sớm muộn không ai chạy ra xem nữa, kể cả khi có cháy thật. <strong>VEX</strong> (Vulnerability Exploitability eXchange — trao đổi thông tin về khả năng bị khai thác của lỗ hổng) là tờ xác nhận của người hiểu rõ sản phẩm: "chuông này kêu vì gói X nằm trong bản phát hành, nhưng đường dây dẫn tới mã lỗi đã cắt, và đây là bằng chứng". Bài này dạy viết một tài liệu <strong>OpenVEX</strong> cho LabFlow, chọn đúng lý do cho trạng thái <code>not_affected</code>, cho một máy quét đọc nó để cảnh báo giảm đi, và giữ cho lời xác nhận không biến thành lời nói dối khi mã đổi.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a>: quét image ra danh sách lỗ hổng, và SBOM là bảng thành phần có hai khuôn phổ biến (CycloneDX, SPDX) để tra khi có CVE (mã lỗ hổng công khai) mới.</p></div>
<p>Trong chính khoá này, các bài trước đã đặt nền: <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">bài 7.1 (SBOM)</a> dạy bảng thành phần liệt kê gói nào, bản nào, kèm purl (địa chỉ chuẩn hoá của một gói, dạng <code>pkg:npm/demo-pdf@2.1.0</code>); <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a> dạy CVSS đo độ nghiêm trọng, EPSS đo xác suất bị khai thác, và "khả năng chạy tới" (reachability) hỏi hàm lỗi có thật sự được gọi không; <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">bài 4.2</a> dạy mỗi máy quét có một tệp ngoại lệ riêng, luôn cần lý do, người đứng tên và ngày hết hạn.</p>
<p>Ba bài đó cho bạn <em>danh sách gói</em> và <em>cách xếp thứ tự cảnh báo</em>. Chúng chưa trả lời câu hỏi cuối cùng của người nhận sản phẩm: "cảnh báo này có đúng với bản bạn giao cho tôi không?". Câu trả lời cần một định dạng chung mà cả máy lẫn người đọc được. Đó là việc của bài này.</p>
<table><thead><tr><th>Câu hỏi</th><th>Bài này trả lời bằng</th></tr></thead><tbody>
<tr><td>VEX khác SBOM và khác "tệp bỏ qua cảnh báo" ở đâu?</td><td>Một bảng đối chiếu ba thứ, rồi chạy thật để thấy</td></tr>
<tr><td>Một câu VEX gồm những trường nào, trường nào bắt buộc?</td><td>Tự viết một tài liệu OpenVEX và cho bộ kiểm cố bắt lỗi</td></tr>
<tr><td>Chọn lý do nào cho <code>not_affected</code>, và chứng minh ra sao?</td><td>Năm nhãn của OpenVEX, mỗi nhãn kèm một phép kiểm tự động</td></tr>
<tr><td>Máy quét đọc VEX thế nào, và chỗ nào VEX KHÔNG che được?</td><td>Một máy quét mô phỏng: che 2 cảnh báo, rồi ba tình huống che hụt</td></tr>
<tr><td>Làm sao lời xác nhận không thành lời nói dối khi mã đổi?</td><td>Tệp bằng chứng + cổng CI + vòng đời trạng thái</td></tr>
</tbody></table>
<p>Bài sau trong chương: <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3 cosign</a> (ký để VEX và SBOM không bị sửa lén) và <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4 SLSA</a>. Bài này chỉ nhắc chúng khi cần, không dạy lấn.</p>

<h3>Câu chuyện: bàn giao LabFlow, người nhận quét lại và gửi về bốn dòng đỏ</h3>
<p>Tình huống giả định, rất gần với thực tập ở công ty làm thuê phần mềm: đội bạn bàn giao <code>labflow-api@1.2.0</code>. Bên nhận (khách hàng, hoặc đội bảo mật phía họ) chạy máy quét riêng lên sản phẩm và gửi lại bốn dòng đỏ. Bạn đã có SBOM từ bài 7.1, nên biết gói nằm ở đâu. Nhưng bạn cũng biết không phải dòng nào cũng đáng sợ. Có ba cách trả lời:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vá hết</div><div class="lz-nsub">Đúng khi có bản vá và nâng cấp không làm hỏng gì. Nhưng không phải lúc nào cũng có bản vá, và nâng bản trước hạn bàn giao có thể tạo lỗi mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"Xin bỏ qua" (tệp ignore)</div><div class="lz-nsub">Bài 4.2 đã dạy: ngoại lệ có lý do, người đứng tên, ngày hết hạn. Nhưng nó nằm trong tệp riêng của một máy quét và nói "chúng tôi chấp nhận", không nói "sự thật là…". Người nhận không đọc được tệp đó bằng máy quét của họ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">VEX: trả lời bằng sự thật, kèm lý do</div><div class="lz-nsub">"Với sản phẩm này, lỗ hổng đó không ảnh hưởng, vì lý do chuẩn L." Định dạng chung nên máy quét của họ cũng đọc được, và họ tự kiểm lại lý do.</div></div></div>
</div>
<p><strong>Liên tưởng:</strong> thợ điện đến kiểm tra và dán lên bảng điều khiển một tờ xác nhận có chữ ký: "chuông phòng bếp kêu do khói bánh mì, đường dây tới kho đã cắt, kiểm ngày này". Tờ giấy không tắt chuông; nó cho người sau biết vì sao chuông kêu mà không cần báo cháy.</p>
<p><strong>Sự cố thật, để thấy vì sao cần:</strong> Log4Shell (CVE-2021-44228, thực thi mã từ xa qua tra cứu JNDI trong Log4j 2, công bố 12/2021 — theo <a href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">trang bảo mật Apache Log4j</a>) làm vô số sản phẩm bị máy quét gắn cờ vì có gói Log4j nào đó bên trong. Có sản phẩm thật sự dính, có sản phẩm chỉ chứa một phần gói không chạm tới mã lỗi. Ví dụ trong chính spec OpenVEX lấy đúng chuyện này: phần giải thích của dự án Spring Boot rằng chỉ ứng dụng dùng <code>log4j-core</code> và đưa dữ liệu người dùng vào log mới bị. Lưu ý đó là một ví dụ minh hoạ trong spec; bài này không khẳng định nội dung tài liệu VEX thật của Spring.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">SBOM</span><span class="lz-d">"Sản phẩm có gói gì" (bài 7.1)</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Máy quét + tư vấn</span><span class="lz-d">So SBOM/lockfile với cơ sở dữ liệu lỗ hổng, ra danh sách cảnh báo</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Người hiểu sản phẩm phán đoán</span><span class="lz-d">Gói có thật sự gây hại ở đây không? Kiểm bằng chứng</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">VEX</span><span class="lz-d">Ghi kết luận bằng định dạng chung, ký, gửi kèm bản phát hành</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Máy quét đọc VEX</span><span class="lz-d">Cảnh báo đã có kết luận được ẩn kèm lý do; phần còn lại là việc thật</span></div>
</div>

<h3>VEX là gì: một câu = sản phẩm + lỗ hổng + trạng thái</h3>
<p>Theo spec OpenVEX v0.2.0, một câu khẳng định (statement) ghép ba mảnh: <strong>sản phẩm</strong> (cái bạn đang nói tới), <strong>lỗ hổng</strong> (mã như CVE hay mã tư vấn khác), và <strong>trạng thái</strong> của lỗ hổng đối với sản phẩm. Trạng thái chỉ có bốn nhãn:</p>
<div class="kv-grid">
<div class="kv"><span class="k">not_affected (không bị ảnh hưởng)</span><span class="v">Không cần khắc phục. Bắt buộc có lý do: một nhãn <code>justification</code> hoặc một đoạn <code>impact_statement</code>.</span></div>
<div class="kv"><span class="k">affected (bị ảnh hưởng)</span><span class="v">Nên làm gì đó; spec đòi kèm <code>action_statement</code> mô tả hành động khắc phục hoặc giảm nhẹ.</span></div>
<div class="kv"><span class="k">fixed (đã sửa)</span><span class="v">Các phiên bản sản phẩm liệt kê trong câu này đã chứa bản sửa.</span></div>
<div class="kv"><span class="k">under_investigation (đang điều tra)</span><span class="v">Chưa biết có bị không; sẽ cập nhật bằng tài liệu VEX sau khi biết thêm.</span></div>
</div>
<p>Dễ nhầm ba thứ cùng nói về "cảnh báo", nên đặt cạnh nhau:</p>
<table><thead><tr><th></th><th>SBOM (bài 7.1)</th><th>Tệp ignore (bài 4.2)</th><th>VEX (bài này)</th></tr></thead><tbody>
<tr><td>Trả lời</td><td>Có gói nào?</td><td>Bên tôi tạm không xử lý mã này</td><td>Với sản phẩm này, lỗ hổng đó có ảnh hưởng không, vì sao?</td></tr>
<tr><td>Bản chất</td><td>Danh sách sự thật về thành phần</td><td>Quyết định nội bộ về cách xử lý</td><td>Tuyên bố về sự thật có lý do</td></tr>
<tr><td>Ai đọc</td><td>Máy và người, ai cũng được</td><td>Một máy quét cụ thể, đội bạn</td><td>Máy quét hỗ trợ VEX, kể cả của bên nhận</td></tr>
<tr><td>Sống bao lâu</td><td>Theo từng bản phát hành</td><td>Tới ngày hết hạn</td><td>Cho tới khi sự thật đổi; mỗi câu có mốc thời gian và phiên bản tài liệu</td></tr>
</tbody></table>
<p>Ai nên viết VEX? Người <em>hiểu cách sản phẩm dùng gói</em>, thường là bên làm ra sản phẩm (nhà cung cấp). Người nhận chỉ có SBOM và máy quét, nên chỉ thấy "có gói"; họ không thấy "mã không bao giờ gọi hàm lỗi". Vì vậy VEX đi từ người làm sản phẩm sang người dùng, đi kèm bản phát hành, giống như SBOM.</p>

<h3>Giải phẫu một tài liệu OpenVEX</h3>
<p>OpenVEX là JSON (cụ thể JSON-LD, một cách viết JSON có thêm ngữ cảnh để các dữ liệu nối được với nhau). Dưới đây là tài liệu mà script <code>02-viet-vex.mjs</code> viết ra cho LabFlow. Bốn câu, bốn kết luận khác nhau; mã <code>DEMO-2026-*</code> là tư vấn GIẢ cho bài học, không phải CVE thật.</p>
<pre><code class="language-json">{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://labflow.example.org/vex/labflow-api-1.2.0/v1",
  "author": "LabFlow Security Champion &lt;security@labflow.example.org&gt;",
  "role": "Document Creator",
  "timestamp": "2026-12-01T09:00:00Z",
  "version": 1,
  "tooling": "viết tay bằng 02-viet-vex.mjs",
  "statements": [
    {
      "vulnerability": {
        "name": "DEMO-2026-0101"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-pdf@2.1.0"
            }
          ]
        }
      ],
      "status": "not_affected",
      "justification": "vulnerable_code_not_in_execute_path",
      "impact_statement": "LabFlow chỉ gọi renderLocal() với mẫu có sẵn trên đĩa; không mã nào gọi hay nhập renderRemote()."
    },
    {
      "vulnerability": {
        "name": "DEMO-2026-0102"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-pathkit@1.2.0"
            }
          ]
        }
      ],
      "status": "affected",
      "action_statement": "Nâng demo-pathkit lên &gt;= 1.3.0 (qua demo-router); hạn vá theo chính sách: 7 ngày."
    },
    {
      "vulnerability": {
        "name": "DEMO-2026-0103"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-testkit@1.4.0"
            }
          ]
        }
      ],
      "status": "not_affected",
      "justification": "component_not_present",
      "impact_statement": "demo-testkit là devDependency; Dockerfile chạy npm ci --omit=dev nên bản phát hành không chứa nó."
    },
    {
      "vulnerability": {
        "name": "DEMO-2026-0104"
      },
      "products": [
        {
          "@id": "pkg:npm/labflow-api@1.2.0",
          "subcomponents": [
            {
              "@id": "pkg:npm/demo-logger@2.3.0"
            }
          ]
        }
      ],
      "status": "under_investigation"
    }
  ]
}</code></pre>
<table><thead><tr><th>Trường</th><th>Ý nghĩa</th></tr></thead><tbody>
<tr><td><code>@context</code></td><td>Địa chỉ định nghĩa phiên bản spec (<code>https://openvex.dev/ns/v0.2.0</code>). Bắt buộc.</td></tr>
<tr><td><code>@id</code></td><td>Định danh toàn cầu của tài liệu, dạng IRI (địa chỉ như URL). Bắt buộc. Ở đây là địa chỉ giả <code>labflow.example.org</code>.</td></tr>
<tr><td><code>author</code>, <code>timestamp</code></td><td>Ai phát hành, vào lúc nào. Bắt buộc. Spec nói danh tính tác giả NÊN gắn với chữ ký số của tài liệu (bài 7.3).</td></tr>
<tr><td><code>version</code></td><td>Số nguyên, bắt buộc tăng mỗi khi nội dung bất kỳ đổi, kể cả một câu khẳng định.</td></tr>
<tr><td><code>statements[].vulnerability.name</code></td><td>Mã lỗ hổng. Trường duy nhất bắt buộc trong khối <code>vulnerability</code>; có thể thêm <code>aliases</code> (tên khác của cùng lỗ hổng).</td></tr>
<tr><td><code>products[]</code> + <code>subcomponents[]</code></td><td>Sản phẩm bạn nói tới, và (tuỳ chọn) gói bên trong nó. Dùng purl cho dễ khớp. "Sản phẩm = ứng dụng, thành phần con = gói" là cách khoanh vùng chính xác nhất.</td></tr>
<tr><td><code>status</code></td><td>Một trong bốn nhãn ở trên.</td></tr>
<tr><td><code>justification</code> / <code>impact_statement</code></td><td>Lý do cho <code>not_affected</code>: nhãn chuẩn (máy đọc) hoặc văn xuôi (người đọc; spec khuyên đừng dựa vào nó cho tự động hoá).</td></tr>
</tbody></table>
<p>Có bộ kiểm thì không cần thuộc lòng: <code>scanlib.mjs</code> (mã đầy đủ ở phần "Chạy thử từng bước") kiểm các ràng buộc "MUST" của spec. Script 02 đưa vào một tài liệu đúng và bốn tài liệu cố tình sai:</p>
<div class="out">[tài liệu đúng] hợp lệ
[not_affected không lý do] 1 lỗi
   - lỗi: statements[0] (DEMO-2026-0101): not_affected cần justification hoặc impact_statement
[nhãn lý do tự bịa] 1 lỗi
   - lỗi: statements[0] (DEMO-2026-0101): justification "toi_thay_no_khong_gay_hai" không có trong danh sách của spec
[affected thiếu hành động + status lạ] 2 lỗi
   - lỗi: statements[1] (DEMO-2026-0102): affected cần action_statement
   - lỗi: statements[3] (DEMO-2026-0104): status "dang_xem" không thuộc not_affected/affected/fixed/under_investigation
[gõ sai tên trường justifcation] 1 lỗi, 1 cảnh báo
   - lỗi: statements[0] (DEMO-2026-0101): not_affected cần justification hoặc impact_statement
   - cảnh báo: statements[0] (DEMO-2026-0101): trường lạ "justifcation" — công cụ đọc sẽ lặng lẽ BỎ QUA nó</div>
<p>Đây là bộ kiểm TỰ VIẾT theo spec, không phải <code>vexctl validate</code> thật; công cụ thật kiểm kỹ hơn (purl, băm, IRI) và có lệnh ở phần công cụ bên dưới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ sai tên trường thì không có lỗi cú pháp, chỉ có câu bị cắt nghĩa.</strong> Dòng cuối của output trên: <code>justifcation</code> (thiếu một chữ i) vẫn là JSON hợp lệ, nhưng trường lạ bị bỏ qua, nên câu <code>not_affected</code> mất lý do. README của <code>vexctl</code> mô tả đúng kiểu lỗi này: người đọc bỏ qua dữ liệu không nhận ra, nên tên trường sai bị lặng lẽ rơi mất và câu nói ít hơn điều tác giả muốn. Luôn chạy một bộ kiểm trong CI, đừng chỉ nhìn bằng mắt: trong bài này đó là <code>validateDoc</code> nằm trong cổng (<code>scripts/vex-check.mjs</code>, bộ kiểm tự viết) — chính nó làm ca trên thành lỗi; ngoài đời nên thêm <code>vexctl validate --strict</code>. Lưu ý cổng của bài không gọi <code>vexctl</code>.</p></div>

<h3>not_affected phải có lý do: năm nhãn của OpenVEX</h3>
<p>Một câu "không bị ảnh hưởng" mà thiếu lý do thì chỉ là ý kiến, không ai kiểm được. OpenVEX dùng năm nhãn lý do cố định (danh mục do nhóm VEX Working Group định nghĩa, công bố tháng 7/2022). Cột cuối là cách LabFlow có thể <em>chứng minh</em> từng nhãn:</p>
<table><thead><tr><th>Nhãn <code>justification</code></th><th>Nghĩa (theo spec)</th><th>Chứng minh ra sao</th></tr></thead><tbody>
<tr><td><code>component_not_present</code></td><td>Thành phần không có trong sản phẩm</td><td>Dockerfile chạy <code>npm ci --omit=dev</code>; SBOM theo image (bài 7.1) không liệt kê gói đó. <strong>Lưu ý:</strong> phép kiểm tự động của bài (<code>dockerfile-omits-dev</code>) chỉ đọc Dockerfile xem có <code>--omit=dev</code>; nó chỉ đúng vì <code>demo-testkit</code> nằm trong <code>devDependencies</code> của <code>package.json</code>. Nó không chứng minh gói vắng mặt trong image. Cách chặt hơn: đọc SBOM của image (hoặc chạy <code>npm ls --omit=dev</code> trong image) để xác nhận gói không có</td></tr>
<tr><td><code>vulnerable_code_not_present</code></td><td>Gói có mặt nhưng mã lỗi không có, thường vì cấu hình/dựng loại nó ra</td><td>Cờ dựng, bản đã loại mô-đun lỗi; kiểm trong sản phẩm đã dựng</td></tr>
<tr><td><code>vulnerable_code_not_in_execute_path</code></td><td>Mã lỗi có mặt nhưng sản phẩm không gọi tới</td><td>Tìm lời gọi trong mã; đồ thị gọi; đo lúc chạy (bài 4.3)</td></tr>
<tr><td><code>vulnerable_code_cannot_be_controlled_by_adversary</code></td><td>Kẻ tấn công không điều khiển được đầu vào dẫn tới mã lỗi</td><td>Khó. Spec ghi thẳng: có thể khó chứng minh trọn vẹn</td></tr>
<tr><td><code>inline_mitigations_already_exist</code></td><td>Sản phẩm có sẵn biện pháp bảo vệ mà kẻ tấn công không vượt được và người dùng không tắt/cấu hình được</td><td>Khó. Spec cũng ghi: lịch sử đầy ví dụ biện pháp bị vượt qua chỉ bằng sửa nhẹ mã khai thác</td></tr>
</tbody></table>
<p>Cách chọn nhãn: hỏi lần lượt, dừng ở câu đầu tiên trả lời "đúng và kiểm được".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gói có nằm trong bản phát hành không?</div><div class="lz-nsub">Không → <code>component_not_present</code>. Ví dụ gói chỉ dùng cho test, không vào ảnh sản xuất.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mã lỗi có trong phần gói mà sản phẩm dùng không?</div><div class="lz-nsub">Không (đã bị loại lúc dựng/cấu hình) → <code>vulnerable_code_not_present</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có đường thực thi nào tới hàm lỗi không?</div><div class="lz-nsub">Không → <code>vulnerable_code_not_in_execute_path</code>. Đây là nhãn bạn sẽ dùng nhiều nhất, và cũng là nhãn dễ hết đúng nhất khi mã đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu điều khiển được đầu vào của mã lỗi không?</div><div class="lz-nsub">Không → <code>vulnerable_code_cannot_be_controlled_by_adversary</code>. Chỉ dùng khi chứng minh được chặt chẽ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Có chốt chặn bên trong sản phẩm, không thể vượt hay tắt?</div><div class="lz-nsub">Có → <code>inline_mitigations_already_exist</code>. Cần bằng chứng mạnh nhất, vì dễ tự lừa mình nhất.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã có nginx chặn ở ngoài" không phải <code>inline_mitigations_already_exist</code>.</strong> Theo mô tả của spec, nhãn này là biện pháp bảo vệ nằm TRONG sản phẩm, kẻ tấn công không vượt được và người dùng không tắt hay cấu hình được. Một lớp nginx đứng trước ứng dụng là lớp ngoài: ai đổi cấu hình nginx là mất chốt chặn. CycloneDX có nhãn riêng cho trường hợp này (<code>protected_at_perimeter</code>, bảo vệ ở rìa); OpenVEX v0.2.0 thì không, nên nếu chỉ có nginx che thì trạng thái trung thực là <code>affected</code>, kèm <code>action_statement</code> nêu biện pháp giảm nhẹ ở rìa, hoặc vá hẳn. Đừng chọn nhãn gần giống cho gọn.</p></div>

<h3>Chạy thử 1: bốn dòng đỏ, chưa có VEX</h3>
<p>Từ đây bạn dùng một <strong>máy quét mô phỏng</strong> tự viết (<code>scanlib.mjs</code>), không phải Trivy hay Grype thật. Nó giữ đúng hai quy tắc: so phiên bản trong lockfile với danh sách tư vấn, và lần ra mọi đường phụ thuộc từ ứng dụng tới gói. Nó BỎ QUA: kho VEX từ xa, CSAF, dải phiên bản, qualifiers của purl. Dữ liệu là lockfile giả của LabFlow (cùng các gói <code>demo-*</code> như bài 7.1) và bốn tư vấn giả.</p>
<div class="out">MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc: so phiên bản lockfile với tư vấn GIẢ DEMO-2026-*
ứng dụng: labflow-api@1.2.0
DEMO-2026-0101  HIGH     demo-pdf@2.1.0 (vá ở 2.2.0)  renderRemote() tải một URL do người gọi đưa vào (dạng SSRF)
    đường vào: labflow-api &gt; demo-pdf
DEMO-2026-0102  HIGH     demo-pathkit@1.2.0 (vá ở 1.3.0)  join() cho phép ../ thoát khỏi thư mục gốc
    đường vào: labflow-api &gt; demo-router &gt; demo-pathkit
DEMO-2026-0103  CRITICAL demo-testkit@1.4.0 (vá ở 1.5.0)  mockServer() mở cổng nghe trên mọi địa chỉ
    đường vào: labflow-api &gt; demo-testkit
DEMO-2026-0104  MEDIUM   demo-logger@2.3.0 (vá ở 2.4.0)  format 'raw' không lọc ký tự xuống dòng (chèn dòng log giả)
    đường vào: labflow-api &gt; demo-pdf &gt; demo-logger
    đường vào: labflow-api &gt; demo-logger
tổng: 4 phát hiện</div>
<p>Bốn dòng, mức từ MEDIUM tới CRITICAL. Nhìn kỹ <code>demo-logger</code>: có hai đường vào, một đường thẳng từ ứng dụng và một đường qua <code>demo-pdf</code>. Chi tiết nhỏ này sẽ quan trọng sau đây.</p>

<h3>Chạy thử 2: máy quét đọc VEX, và ba chỗ VEX không che được</h3>
<p>Lõi của việc "áp VEX" là hàm sau (trích từ <code>scanlib.mjs</code>). Một đường phụ thuộc bị che khi có một "tổ tiên" khớp trường <code>products</code> và gói lỗi khớp trường <code>subcomponents</code>; cảnh báo chỉ biến mất khi MỌI đường vào đều bị che. Quy tắc purl không phiên bản khớp mọi phiên bản, và quy tắc cây phụ thuộc, theo trang VEX của Trivy.</p>
<pre><code class="language-javascript">// purl không ghi phiên bản = khớp mọi phiên bản (quy ước cộng đồng, theo trang VEX của Trivy)
const match = (vexPurl, p) =&gt; vexPurl === p || (!vexPurl.includes('@') &amp;&amp; p.startsWith(vexPurl + '@'));

// 4) áp VEX: một đường bị che nếu có tổ tiên khớp "sản phẩm" và gói lỗi khớp "thành phần con"
export function applyVex(g, findings, statements) {
  const shown = [], suppressed = [];
  for (const f of findings) {
    const hits = [], open = [];
    for (const path of f.paths) {
      const names = path.map((n) =&gt; (n === g.root.name ? purl(n, g.root.version) : purl(n, g.ver(n))));
      const st = statements.find((s) =&gt; (s.vuln === f.id || s.aliases.includes(f.id)) &amp;&amp; s.status === 'not_affected'
        &amp;&amp; names.slice(0, -1).some((a) =&gt; match(s.product, a)) &amp;&amp; (s.sub ? match(s.sub, f.purl) : true));
      st ? hits.push(st) : open.push(path.join(' &gt; '));
    }
    if (hits.length &amp;&amp; !open.length) suppressed.push({ ...f, by: hits[0] });
    else shown.push({ ...f, open, vexStatus: statements.find((s) =&gt; s.vuln === f.id)?.status });
  }
  return { shown, suppressed };
}</code></pre>
<pre><code class="language-javascript">// 03-loc.mjs — cho máy quét MÔ PHỎNG đọc VEX: bao nhiêu cảnh báo biến mất, và ba chỗ VEX KHÔNG che
import fs from 'node:fs';
import { readLock, fromLock, scan, loadStatements, statementsOf, applyVex } from './labflow/scripts/scanlib.mjs';
import { lockFile } from './00-tao-labflow.mjs';
const L = import.meta.dirname + '/labflow';
const adv = JSON.parse(fs.readFileSync(&#96;&#36;{L}/scripts/advisories.json&#96;, 'utf8'));
const run = (ten, g, st) =&gt; {
  const { shown, suppressed } = applyVex(g, scan(g, adv), st);
  console.log(&#96;== &#36;{ten}: hiện &#36;{shown.length}, bị VEX che &#36;{suppressed.length}&#96;);
  for (const f of shown) console.log(&#96;   HIỆN   &#36;{f.id} &#36;{f.package}@&#36;{f.version}  &#96; + (f.vexStatus === 'not_affected' ? &#96;(có VEX nhưng chưa che hết: &#36;{f.open.join(' | ')})&#96; : f.vexStatus ? &#96;[VEX nói: &#36;{f.vexStatus}]&#96; : '[không có VEX]'));
  for (const f of suppressed) console.log(&#96;   CHE    &#36;{f.id} &#36;{f.package}@&#36;{f.version}  &lt;- &#36;{f.by.status}/&#36;{f.by.justification}&#96;);
};
console.log('MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc theo OpenVEX v0.2.0 + trang VEX của Trivy');
const g = readLock(&#96;&#36;{L}/package-lock.json&#96;);
const st = loadStatements([&#96;&#36;{L}/vex/labflow.openvex.json&#96;]);
run('A. LabFlow + VEX của bài', g, st);

// B. câu khẳng định đúng cho nhánh pdf &gt; logger, nhưng logger còn được gọi thẳng từ ứng dụng
const doc = JSON.parse(fs.readFileSync(&#96;&#36;{L}/vex/labflow.openvex.json&#96;, 'utf8'));
const B = structuredClone(doc); B.statements[3] = { vulnerability: { name: 'DEMO-2026-0104' }, status: 'not_affected', justification: 'vulnerable_code_not_in_execute_path',
  products: [{ '@id': 'pkg:npm/demo-pdf@2.1.0', subcomponents: [{ '@id': 'pkg:npm/demo-logger@2.3.0' }] }] };
run('B. che 0104 chỉ ở nhánh demo-pdf', g, statementsOf([B]));

// C. nâng demo-pdf 2.1.0 -&gt; 2.1.1 (vẫn &lt; 2.2.0): câu khẳng định gắn bản 2.1.0 không còn khớp
const g2 = fromLock(lockFile({ 'demo-pdf': '2.1.1' }));
run('C. lockfile nâng demo-pdf lên 2.1.1', g2, st);

// D. bỏ phiên bản khỏi purl: khớp mọi bản — tiện nhưng che luôn cả bản sau này
const D = structuredClone(doc); D.statements[0].products[0].subcomponents[0]['@id'] = 'pkg:npm/demo-pdf';
run('D. purl không phiên bản, lockfile 2.1.1', g2, statementsOf([D]));</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc theo OpenVEX v0.2.0 + trang VEX của Trivy
== A. LabFlow + VEX của bài: hiện 2, bị VEX che 2
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  [VEX nói: under_investigation]
   CHE    DEMO-2026-0101 demo-pdf@2.1.0  &lt;- not_affected/vulnerable_code_not_in_execute_path
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present
== B. che 0104 chỉ ở nhánh demo-pdf: hiện 2, bị VEX che 2
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  (có VEX nhưng chưa che hết: labflow-api &gt; demo-logger)
   CHE    DEMO-2026-0101 demo-pdf@2.1.0  &lt;- not_affected/vulnerable_code_not_in_execute_path
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present
== C. lockfile nâng demo-pdf lên 2.1.1: hiện 3, bị VEX che 1
   HIỆN   DEMO-2026-0101 demo-pdf@2.1.1  (có VEX nhưng chưa che hết: labflow-api &gt; demo-pdf)
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  [VEX nói: under_investigation]
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present
== D. purl không phiên bản, lockfile 2.1.1: hiện 2, bị VEX che 2
   HIỆN   DEMO-2026-0102 demo-pathkit@1.2.0  [VEX nói: affected]
   HIỆN   DEMO-2026-0104 demo-logger@2.3.0  [VEX nói: under_investigation]
   CHE    DEMO-2026-0101 demo-pdf@2.1.1  &lt;- not_affected/vulnerable_code_not_in_execute_path
   CHE    DEMO-2026-0103 demo-testkit@1.4.0  &lt;- not_affected/component_not_present</div>
<p><strong>Phần A</strong> là điều bạn muốn thấy: bốn cảnh báo còn hai, hai cái bị che kèm lý do (nhãn nào, câu nào). Hai cái còn lại đáng chú ý: <code>DEMO-2026-0102</code> là lỗi thật nên VEX nói <code>affected</code> (cổng phải đỏ); <code>DEMO-2026-0104</code> chưa biết nên <code>under_investigation</code>, và máy quét vẫn hiện nó. Đây cũng là điều bạn nên mong từ máy quét thật: trạng thái "không bị" mới được che, trạng thái khác thì không.</p>
<p><strong>Ba chỗ VEX che hụt</strong> (phần B, C, D) đều là chuyện thật mà người mới hay vấp:</p>
<ul>
<li><strong>B, đường thứ hai:</strong> câu VEX chỉ nói về nhánh <code>demo-pdf &gt; demo-logger</code>, nhưng ứng dụng còn gọi <code>demo-logger</code> trực tiếp, nên cảnh báo vẫn còn. Trang VEX của Trivy mô tả đúng kiểu này với đồ thị kim cương: che một nhánh không che nhánh kia.</li>
<li><strong>C, nâng bản vá lẻ:</strong> câu VEX viết cho <code>demo-pdf@2.1.0</code>. Lockfile nâng lên <code>2.1.1</code> (vẫn dưới bản vá 2.2.0), câu không còn khớp và cảnh báo quay lại. Đây là hành vi ĐÚNG: bản mới có thể đã đổi mã, nên lời xác nhận cũ không tự động đúng.</li>
<li><strong>D, bỏ phiên bản khỏi purl:</strong> khớp mọi phiên bản nên che luôn 2.1.1, tiện nhưng nguy hiểm, vì che luôn cả các bản sau này mà không ai đã kiểm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết purl không phiên bản cho gọn.</strong> Quy ước cộng đồng (theo trang VEX của Trivy) cho phép purl bỏ phiên bản để khớp mọi bản. Nghe tiện, nhưng lời xác nhận "không bị" là lời nói về MỘT bản cụ thể mà bạn đã kiểm. Che cả bản tương lai là hứa thay cho chính mình chưa đọc mã. Mặc định ghi phiên bản đầy đủ; chỉ bỏ phiên bản khi bạn có cơ chế kiểm lại ở mỗi bản mới.</p></div>

<h3>Bằng chứng: VEX là lời nói, bằng chứng mới làm nó đáng tin</h3>
<p>Phần nguy hiểm nhất của VEX là nó <em>tắt chuông</em>. Nếu lời xác nhận sai (hoặc đúng hôm nay, sai hôm sau khi có người thêm một dòng mã), máy quét hết la, và không ai biết mình đang không được bảo vệ. Quy tắc của bài: <strong>mỗi câu <code>not_affected</code> phải có một mục bằng chứng tự kiểm được</strong>, và cổng CI chạy lại bằng chứng trên mọi thay đổi.</p>
<pre><code class="language-json">[
  { "vuln": "DEMO-2026-0101", "type": "symbol-not-used", "package": "demo-pdf", "version": "2.1.0", "symbol": "renderRemote" },
  { "vuln": "DEMO-2026-0103", "type": "dockerfile-omits-dev", "package": "demo-testkit", "version": "1.4.0" }
]</code></pre>
<p><strong><code>dockerfile-omits-dev</code> thực sự chứng minh gì:</strong> chỉ là Dockerfile cài bằng <code>npm ci --omit=dev</code>. Để câu "<code>demo-testkit</code> không có trong image" đúng, gói còn phải nằm trong <code>devDependencies</code> của <code>package.json</code>; nếu ai chuyển nó sang <code>dependencies</code>, dòng Dockerfile vẫn y nguyên, phép kiểm vẫn xanh, còn câu khẳng định thì đã sai. Bằng chứng chặt hơn: đọc <code>package.json</code> hoặc SBOM của image để xác nhận gói không thuộc tập sản xuất. Coi phép kiểm này là mức sàn, không phải bằng chứng đầy đủ.</p>
<p>Cổng <code>vex-check.mjs</code> (mã đầy đủ ở cuối bài) làm ba việc: kiểm tài liệu VEX hợp lệ, kiểm bằng chứng (thiếu mục bằng chứng cho một câu <code>not_affected</code> thì đỏ), rồi áp VEX và chặn nếu còn cảnh báo từ mức HIGH. Chạy ba lần:</p>
<div class="out">--- 1. hiện trạng của nhánh main
BẰNG CHỨNG ✓ DEMO-2026-0101: không có renderRemote trong src/
BẰNG CHỨNG ✓ DEMO-2026-0103: Dockerfile chạy npm ci --omit=dev
QUÉT: hiện 2, VEX che 2, chặn (&gt;= HIGH) 1
  CHẶN DEMO-2026-0102 HIGH demo-pathkit@1.2.0
KẾT QUẢ: ĐỎ
mã thoát: 1
--- 2. sau khi nâng demo-pathkit lên 1.3.0
BẰNG CHỨNG ✓ DEMO-2026-0101: không có renderRemote trong src/
BẰNG CHỨNG ✓ DEMO-2026-0103: Dockerfile chạy npm ci --omit=dev
QUÉT: hiện 1, VEX che 2, chặn (&gt;= HIGH) 0
KẾT QUẢ: XANH
mã thoát: 0
--- 3. rồi một PR thêm src/preview.js gọi renderRemote()
BẰNG CHỨNG ✗ DEMO-2026-0101: renderRemote xuất hiện trong preview.js — câu "not_affected" không còn đúng
BẰNG CHỨNG ✓ DEMO-2026-0103: Dockerfile chạy npm ci --omit=dev
QUÉT: hiện 1, VEX che 2, chặn (&gt;= HIGH) 0
KẾT QUẢ: ĐỎ
mã thoát: 1</div>
<p>Lần 1: bằng chứng ổn, nhưng cổng vẫn đỏ vì <code>DEMO-2026-0102</code> là lỗi thật chưa vá; <strong>VEX không biến lỗi thật thành xanh</strong>. Lần 2: sau khi nâng <code>demo-pathkit</code> lên 1.3.0, cổng xanh. Lần 3: một PR thêm <code>src/preview.js</code> gọi <code>renderRemote()</code>; tệp VEX không đổi một chữ nhưng bằng chứng gãy và cổng đỏ, đúng lúc người ta còn nhớ vì sao mình thêm dòng đó.</p>
<p><strong>Giới hạn thật thà:</strong> phép kiểm "tìm tên hàm trong <code>src/</code>" là thô. Nó bỏ sót lời gọi động (ghép tên hàm lúc chạy) và gọi qua gói trung gian. Công cụ phân tích khả năng chạy tới thật (đồ thị gọi, đo lúc chạy; xem bài 4.3) mạnh hơn, và nên là nguồn sinh bằng chứng khi có. Phép kiểm thô vẫn tốt hơn không có gì, vì nó biến "tôi nghĩ vậy" thành "máy kiểm mỗi PR".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — VEX không bằng chứng chỉ là tệp ignore mặc áo đẹp.</strong> Cả hai đều làm cảnh báo biến mất; khác biệt duy nhất là VEX hứa một sự thật có lý do. Nếu không ai kiểm lời hứa, nó giống hệt lời nói suông, nhưng còn nguy hơn vì định dạng chuẩn khiến người khác tin ngay. Nhớ: người nhận có quyền hỏi "lý do đó kiểm kiểu gì?".</p></div>

<h3>Vòng đời của một câu VEX</h3>
<p>Sự thật đổi theo thời gian, nên VEX cũng đổi. Cùng một lỗ hổng có thể đi: không biết → không bị → bị (vì ai đó thêm mã) → đã sửa ở bản mới. Spec đòi <code>version</code> của tài liệu tăng khi nội dung đổi, mỗi câu có <code>timestamp</code>. README của <code>vexctl</code> mô tả cách đọc nhiều tài liệu: theo thứ tự thời gian, phát lại từng trạng thái, kết quả cuối là trạng thái hiệu lực. Script 05 mô phỏng đúng cách đọc đó với bốn tài liệu nối nhau:</p>
<div class="out">MÔ PHỎNG (không phải vexctl thật) — quy tắc theo README của vexctl: đọc theo thời gian, câu mới nhất thắng
lỗ hổng DEMO-2026-0101; gói demo-pdf; hai bản của ứng dụng
2026-11-03  labflow-api@1.2.0  under_investigation  (tài liệu v1)
2026-11-03  labflow-api@1.3.0  — chưa có câu nào
2026-11-05  labflow-api@1.2.0  not_affected / vulnerable_code_not_in_execute_path  (tài liệu v2)
2026-11-05  labflow-api@1.3.0  — chưa có câu nào
2026-11-21  labflow-api@1.2.0  affected  (tài liệu v3)
2026-11-21  labflow-api@1.3.0  — chưa có câu nào
2026-11-23  labflow-api@1.2.0  affected  (tài liệu v3)
2026-11-23  labflow-api@1.3.0  fixed  (tài liệu v4)</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngày 1</span><span class="lz-t">under_investigation</span><span class="lz-d">Biết có cảnh báo, chưa kết luận; báo cho người dùng là mình đang xem</span></div>
<div class="lz-step"><span class="lz-k">Ngày 2</span><span class="lz-t">not_affected + nhãn</span><span class="lz-d">Có bằng chứng rồi: ghi kết luận kèm lý do</span></div>
<div class="lz-step"><span class="lz-k">Khi mã đổi</span><span class="lz-t">affected + action</span><span class="lz-d">Bằng chứng gãy (cổng đỏ): đổi trạng thái, ghi hành động vá</span></div>
<div class="lz-step"><span class="lz-k">Sau vá</span><span class="lz-t">fixed ở bản mới</span><span class="lz-d">Bản cũ vẫn ghi "affected"; bản mới ghi "fixed" cho đúng phiên bản</span></div>
</div>
<p>Quy tắc vận hành đề xuất (đây là gợi ý của bài, không phải quy định của spec): mỗi câu <code>not_affected</code> có người đứng tên và ngày xem lại (ví dụ mỗi lần nâng bản chính, hoặc mỗi quý), và sửa VEX đi qua PR như sửa mã.</p>

<h3>Hai chuẩn, một ý: OpenVEX và CycloneDX VEX</h3>
<p>Cùng ý "câu khẳng định về khả năng bị khai thác" có hơn một khuôn. Bạn gặp ít nhất hai: <strong>OpenVEX</strong> (gọn, JSON-LD) và <strong>CycloneDX VEX</strong> (đi cùng họ CycloneDX của bài 7.1). Trivy đọc cả OpenVEX, CycloneDX VEX và CSAF (một chuẩn thông báo bảo mật khác) theo trang tài liệu của họ. Script 06 viết lại đúng bốn quyết định của LabFlow sang CycloneDX 1.6 và kiểm nhãn có thuộc danh sách trong schema không, rồi dùng <code>jq</code> thật để in:</p>
<div class="out">serialNumber của SBOM đích: urn:uuid:1dd54cb0-ca37-49c1-a93f-07405012ae0e
DEMO-2026-0101  state=not_affected  justification=code_not_reachable
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-pdf@2.1.0
DEMO-2026-0102  state=exploitable  justification=-
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-pathkit@1.2.0
DEMO-2026-0103  state=not_affected  justification=code_not_present
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-testkit@1.4.0
DEMO-2026-0104  state=in_triage  justification=-
    ref=urn:cdx:1dd54cb0-ca37-49c1-a93f-07405012ae0e/1#pkg:npm/demo-logger@2.3.0
nhãn vulnerable_code_cannot_be_controlled_by_adversary -&gt; null (không có nhãn tương ứng sát nghĩa: viết vào analysis.detail)</div>
<table><thead><tr><th></th><th>OpenVEX v0.2.0</th><th>CycloneDX VEX (schema 1.6)</th></tr></thead><tbody>
<tr><td>Trạng thái</td><td><code>status</code>: 4 nhãn</td><td><code>analysis.state</code>: 6 nhãn (<code>resolved</code>, <code>resolved_with_pedigree</code>, <code>exploitable</code>, <code>in_triage</code>, <code>false_positive</code>, <code>not_affected</code>)</td></tr>
<tr><td>Lý do</td><td><code>justification</code>: 5 nhãn</td><td><code>analysis.justification</code>: 9 nhãn (gồm <code>code_not_present</code>, <code>code_not_reachable</code>, <code>protected_at_perimeter</code>…)</td></tr>
<tr><td>Trỏ vào sản phẩm</td><td>purl trong <code>products</code>/<code>subcomponents</code></td><td>BOM-Link <code>urn:cdx:số-sê-ri/phiên-bản#bom-ref</code> trong <code>affects[].ref</code>, trỏ vào một SBOM cụ thể</td></tr>
<tr><td>Dùng được với</td><td>Trivy: mọi loại đối tượng quét (image, thư mục, SBOM…)</td><td>Trivy: chỉ khi quét SBOM CycloneDX, VEX là tệp riêng</td></tr>
</tbody></table>
<p>Bảng đổi giữa hai chuẩn trong script 06 (ví dụ <code>vulnerable_code_not_in_execute_path</code> thành <code>code_not_reachable</code>) là <strong>gợi ý của bài</strong>, không phải bảng chính thức; hai chuẩn không khớp một-một. Điển hình: <code>vulnerable_code_cannot_be_controlled_by_adversary</code> không có nhãn tương ứng sát nghĩa bên CycloneDX, nên phải viết vào <code>analysis.detail</code>. Lời khuyên thực dụng: chọn MỘT chuẩn làm nguồn sự thật cho đội (OpenVEX nếu muốn dùng được với nhiều loại đối tượng quét; CycloneDX VEX nếu cả đường ống đã xoay quanh SBOM CycloneDX), và chỉ xuất sang chuẩn kia khi khách hàng đòi.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Quyết định (nguồn sự thật)</span><span class="lz-v">Một tệp trong kho: <code>vex/labflow.openvex.json</code> + <code>evidence.json</code>, sửa qua PR</span></div>
<div class="lz-layer"><span class="lz-k">Bản xuất</span><span class="lz-v">Sang CycloneDX VEX hoặc CSAF khi người nhận đòi định dạng khác</span></div>
<div class="lz-layer"><span class="lz-k">Phân phối</span><span class="lz-v">Đính kèm bản phát hành cạnh SBOM; ký (bài 7.3) để không ai sửa lén</span></div>
<div class="lz-layer"><span class="lz-k">Tiêu thụ</span><span class="lz-v">Máy quét của đội và của người nhận đọc VEX, ẩn cảnh báo đã có kết luận</span></div>
</div>

<h3>Công cụ thật: vexctl, Trivy, Grype</h3>
<p>Bộ mô phỏng ở trên giúp bạn hiểu quy tắc; ngoài đời bạn dùng công cụ thật. <code>vexctl</code> là công cụ của dự án OpenVEX để tạo, kiểm, gộp, ký và đính kèm VEX. Trivy đọc VEX qua cờ <code>--vex</code> (tệp cục bộ, kho VEX, attestation trong registry, hoặc tham chiếu trong SBOM) và có cờ <code>--show-suppressed</code> để liệt kê cả cảnh báo đã bị che; theo trang tài liệu đọc ngày 09/12/2026, tính năng VEX của Trivy còn ghi là thử nghiệm (EXPERIMENTAL), nên đọc lại trang trước khi dựa vào nó trong dự án thật. README của Grype ghi hỗ trợ OpenVEX để lọc kết quả; kiểm cờ chính xác bằng <code>grype --help</code> trên bản bạn cài.</p>
<pre><code class="language-bash"># Công cụ vexctl (dự án OpenVEX). Cú pháp theo README đọc 09/12/2026; kiểm lại bằng vexctl &lt;lệnh&gt; --help
vexctl create --product="pkg:npm/labflow-api@1.2.0" &#92;
  --vuln="DEMO-2026-0101" &#92;
  --status="not_affected" &#92;
  --justification="vulnerable_code_not_in_execute_path"

# kiểm tài liệu theo spec; --strict: cảnh báo cũng làm lệnh thất bại (hợp với CI)
vexctl validate --strict vex/*.openvex.json

# gộp nhiều tài liệu về cùng một sản phẩm thành bản mới nhất
vexctl merge --product=pkg:npm/labflow-api@1.2.0 doc-v1.json doc-v2.json

# ký rồi gắn VEX vào image (cần cosign/Sigstore, xem bài 7.3)
vexctl attest --attach --sign vex/labflow.openvex.json "$IMAGE_REF"

# lọc kết quả quét dạng SARIF bằng VEX
vexctl filter scan_results.sarif.json vex/labflow.openvex.json</code></pre>
<pre><code class="language-bash"># Trivy đọc VEX qua cờ --vex (trang tài liệu VEX của Trivy, đọc 09/12/2026; tính năng ghi là EXPERIMENTAL)
trivy fs --vex vex/labflow.openvex.json --show-suppressed .

# VEX của image: lấy từ kho VEX, từ attestation gắn trên image trong registry, hoặc từ tham chiếu trong SBOM
trivy image "$IMAGE_REF" --vex repo
trivy image "$IMAGE_REF" --vex oci
trivy image "$IMAGE_REF" --vex sbom-ref

# quét một SBOM CycloneDX cùng VEX CycloneDX riêng (VEX nhúng trong SBOM thì Trivy chưa hỗ trợ, theo trang tài liệu)
trivy sbom labflow.sbom.cdx.json --vex vex/labflow.cdx-vex.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có vexctl, Trivy, Grype, cosign, Docker) — trên máy bạn, cần thấy:</strong> sau <code>vexctl create …</code>, một tệp JSON có <code>"status": "not_affected"</code> và nhãn lý do bạn truyền vào; <code>vexctl validate --strict</code> in "valid" hoặc liệt kê lỗi và cảnh báo từng dòng, thoát khác 0 khi có lỗi; <code>trivy fs --vex … --show-suppressed .</code> không còn liệt kê mã đã khai <code>not_affected</code> ở bảng chính nhưng liệt kê nó ở mục cảnh báo bị che (suppressed). <strong>Đạt khi:</strong> xoá thử một câu VEX rồi chạy lại, mã đó quay lại bảng chính. Lệnh trong khối trên theo README của vexctl và trang tài liệu Trivy (đọc 09/12/2026); kiểm <code>--help</code> đúng bản bạn cài, vì phiên bản đổi nhanh.</p></div>

<h3>Phân phối và niềm tin: ai được tắt chuông?</h3>
<p><strong>Góc kẻ xấu.</strong> VEX là công tắc tắt chuông, nên ai sửa được VEX là bịt miệng máy quét. Một kẻ chen được vào kho (qua tài khoản bị chiếm, một PR không ai đọc kỹ, hoặc một công cụ trong pipeline bị tráo, như vụ Codecov 2021: script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài, theo <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang security update của Codecov</a>) có thể thêm một câu <code>not_affected</code> cho lỗ hổng thật rồi bàn giao bản "sạch". Bốn lớp phòng thủ, mỗi lớp là một dòng trong bài này hoặc bài sau:</p>
<ul>
<li><strong>Người được giao mới được sửa:</strong> tệp CODEOWNERS (quy định ai phải duyệt khi một đường dẫn đổi) cho thư mục <code>vex/</code> và <code>scripts/</code>. Đây là cách khoá cánh cửa.</li>
<li><strong>Bằng chứng chạy mỗi PR:</strong> cổng CI bên dưới. Ai thêm câu nói dối phải qua được bằng chứng.</li>
<li><strong>Ký:</strong> spec nói danh tính tác giả NÊN gắn với chữ ký của tài liệu, và <code>vexctl attest --attach --sign</code> đính một attestation (bằng chứng có ký) vào image. Cách ký keyless sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a>; kiểm trước khi deploy ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">bài 7.5</a>.</li>
<li><strong>Ghim công cụ trong pipeline:</strong> máy quét và action cũng là chuỗi cung ứng; ghim theo SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>).</li>
</ul>
<pre><code class="language-text"># .github/CODEOWNERS — VEX là công tắc tắt chuông: người sửa nó phải là người được giao
/vex/        @your-org/security-champions
/scripts/    @your-org/security-champions</code></pre>
<p>Workflow GitHub Actions và script cổng. Workflow chỉ đọc nội dung kho (<code>permissions: contents: read</code>), không giữ thông tin xác thực sau bước checkout. Chú ý: các action ghi <code>@v4</code> cho dễ đọc; ở dự án thật ghim theo SHA như bài 8.2 dạy. Cả hai tệp đã qua actionlint và shellcheck thật (output ở dưới).</p>
<pre><code class="language-yaml">name: vex-check
on:
  pull_request:
    paths:
      - 'package-lock.json'
      - 'src/**'
      - 'Dockerfile'
      - 'vex/**'
      - 'scripts/**'
permissions:
  contents: read
jobs:
  vex:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Kiểm bằng chứng VEX rồi áp VEX
        run: ./ci/vex-gate.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng VEX cho CI: thiếu lockfile hay VEX rỗng thì ĐỎ, không "xanh vì không quét gì"
set -euo pipefail
cd "$(dirname "$0")/.."
test -f package-lock.json
jq -e '.statements | length &gt; 0' vex/labflow.openvex.json &gt; /dev/null
node scripts/vex-check.mjs</code></pre>
<div class="out">shellcheck vex-gate.sh: không có cảnh báo
actionlint vex-check.yml: không có lỗi
jq vex/evidence.json: JSON hợp lệ
jq vex/labflow.cdx-vex.json: JSON hợp lệ
jq vex/labflow.openvex.json: JSON hợp lệ
shellcheck -s bash snip/vexctl.sh snip/trivy.sh: không có cảnh báo
js-yaml vex-check.yml: khoá cấp cao = name, on, permissions, jobs | permissions = {"contents":"read"}
vex-gate.sh trên nhánh hiện tại: mã thoát 1 (1 = còn lỗi HIGH chưa vá, đúng như bài)</div>
<p>Dòng cuối là điều cần chú ý: <code>vex-gate.sh</code> thoát mã 1 trên nhánh hiện tại, đúng như thiết kế, vì <code>DEMO-2026-0102</code> chưa vá. Nghĩa là cổng này không "xanh vì tin lời VEX"; nó chỉ cho qua khi mọi lỗi nặng còn lại thật sự được xử lý.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của một intern DevOps:</strong> khả năng cao bạn chưa được tự viết VEX gửi khách. Việc thực tế hơn: đọc báo cáo quét, chia cảnh báo thành "vá được ngay / chưa có bản vá / có vẻ không liên quan", với nhóm cuối thì <em>soạn nháp</em> câu VEX kèm bằng chứng cho mentor duyệt. Học cách nói "tôi nghĩ không liên quan, và đây là cách tôi kiểm" thay vì "tôi thấy không sao".</li>
<li><strong>Security champion</strong> (người trong đội dev được giao việc bảo mật, <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">bài 1.4</a>) thường là người duyệt VEX, vì họ hiểu cả mã lẫn rủi ro.</li>
<li><strong>VEX đi cùng bản phát hành:</strong> mỗi bản có SBOM + VEX + chữ ký, lưu cạnh nhau. Khách hàng của công ty làm thuê hay có checklist bảo mật (và yêu cầu kiểu ISO 27001/SOC 2 của họ); tệp VEX có lý do và bằng chứng là thứ trả lời gọn "ông có xử lý cảnh báo này chưa, bằng cách nào?".</li>
<li><strong>Ngoại lệ có hạn:</strong> VEX không thay quy trình vá (chương 10): lỗi nặng thật vẫn có hạn vá theo mức độ; <code>not_affected</code> chỉ dành cho cái thật sự không với tới.</li>
<li><strong>Nhiều dịch vụ dùng chung thư viện:</strong> một câu VEX về thư viện chung có thể dùng cho nhiều sản phẩm (cách Trivy cho phép dùng sản phẩm trung gian và thành phần con), nhưng mỗi sản phẩm phải tự có bằng chứng của nó.</li>
</ul>

<h3>Với cuongthai.com: đang làm thế nào, khi nào mới đáng dùng</h3>
<p>cuongthai.com hiện là một VPS chạy Docker Compose, build ảnh ở máy nhà, đẩy qua GHCR và deploy bằng script <code>deploy-nha.sh</code>. Khi có cảnh báo về một thư viện, người quyết định là bạn, ngay tại chỗ; không có "người nhận" nào quét sản phẩm của bạn rồi gửi danh sách đỏ về. Thứ bạn cần ở đó là một ghi chú nội bộ: "bỏ qua cảnh báo này, vì sao, hết hạn khi nào" — tức tệp ignore của bài 4.2, đủ rồi. Viết VEX cho một sản phẩm không ai quét lại là việc hình thức.</p>
<p>VEX bắt đầu đáng giá khi <strong>có người thứ hai đọc sản phẩm của bạn</strong>: khách hàng nhận bàn giao, người dùng kéo ảnh của bạn về quét, đội bảo mật phía khách đối chiếu SBOM, hay chính bạn có một chục dịch vụ dùng chung thư viện và cần một nơi ghi kết luận cho tất cả. Đồ án nhóm ở trường chưa cần; dự án OJT bàn giao cho khách thì rất có thể cần.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>1. (Intern/fresher) VEX là gì, khác SBOM thế nào?</strong><br>Mẫu: SBOM liệt kê gói trong sản phẩm. VEX là tuyên bố, của người hiểu sản phẩm, về việc một lỗ hổng cụ thể có ảnh hưởng sản phẩm đó không, kèm trạng thái (không bị/bị/đã sửa/đang điều tra) và với "không bị" thì kèm lý do chuẩn. Máy quét đọc VEX để ẩn cảnh báo đã có kết luận.<br><strong>Đào sâu:</strong> "Vì sao không chỉ xoá cảnh báo?" Vì xoá thì người sau không biết vì sao, VEX giữ lý do và kiểm lại được.<br><strong>Lỗi hay gặp:</strong> nói VEX là danh sách lỗ hổng, hoặc là "tệp bỏ qua cảnh báo".</p></div>
<div class="callout ok"><p><strong>2. (Fresher) Máy quét báo lỗ hổng trong thư viện bạn dùng, nhưng bạn nghĩ hàm lỗi không được gọi. Làm gì?</strong><br>Mẫu: kiểm bằng chứng (tìm lời gọi, đồ thị gọi, hoặc đo lúc chạy), rồi ghi một câu <code>not_affected</code> với <code>vulnerable_code_not_in_execute_path</code> và gắn đúng phiên bản; để bằng chứng chạy trong CI để thấy khi mã đổi.<br><strong>Đào sâu:</strong> "Sao vẫn nên nâng cấp khi có bản vá?" Vì một dòng mã mới có thể gọi hàm đó, và vì VEX chỉ che cảnh báo chứ không bỏ lỗ hổng.<br><strong>Lỗi hay gặp:</strong> chọn <code>not_affected</code> vì "cảnh báo ồn", không có bằng chứng.</p></div>
<div class="callout ok"><p><strong>3. (1–2 năm) Vì sao câu VEX nên gắn phiên bản, và chuyện gì xảy ra khi nâng bản?</strong><br>Mẫu: lời xác nhận là về một bản đã kiểm. Khi nâng bản, mã có thể đổi nên câu cũ không tự đúng; khớp theo phiên bản cụ thể khiến cảnh báo quay lại để xem xét lại. Purl không phiên bản che mọi bản, tiện nhưng nguy.<br><strong>Đào sâu:</strong> "Làm sao biết lúc nào phải xem lại?" Cổng CI chạy lại bằng chứng mỗi PR, và có ngày xem lại định kỳ.<br><strong>Lỗi hay gặp:</strong> coi VEX là việc làm một lần.</p></div>
<div class="callout ok"><p><strong>4. (3+ năm) Thiết kế quy trình VEX cho khoảng năm chục dịch vụ.</strong><br>Mẫu: một nguồn sự thật trong kho (OpenVEX hoặc CycloneDX VEX) sửa qua PR; bằng chứng sinh từ phân tích khả năng chạy tới thay vì viết tay; security champion duyệt qua CODEOWNERS; ký và đính kèm mỗi bản phát hành cạnh SBOM; máy quét của đội và của khách đều đọc VEX; chỉ số theo dõi: tỉ lệ câu <code>not_affected</code> có bằng chứng tự kiểm, số câu quá hạn xem lại, số lần bằng chứng gãy.<br><strong>Đào sâu:</strong> "Kẻ xấu lạm dụng quy trình này thế nào?" Thêm câu <code>not_affected</code> cho lỗ hổng thật; phòng bằng CODEOWNERS, bằng chứng, chữ ký.<br><strong>Lỗi hay gặp:</strong> để từng dev tự thêm câu bỏ qua rải rác khắp nơi.</p></div>

<h3>Chạy thử từng bước trên máy bạn</h3>
<p>Cần Node 22 trở lên, và đã có thư mục làm việc từ <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài lab dựng môi trường</a>. Bạn KHÔNG có thư mục <code>chay/</code> của người soạn, nên tự tạo các tệp từ mã trong bài. Mọi thứ dưới đây chạy offline, không cần cài gói nào; shellcheck, actionlint và jq cài theo trang chính thức của từng công cụ nếu bạn muốn chạy bước kiểm tĩnh.</p>
<ol>
<li>Tạo thư mục <code>vex-lab/</code>, bên trong có <code>labflow/scripts/</code>, <code>labflow/vex/</code>, <code>labflow/ci/</code>, <code>labflow/.github/workflows/</code>. Chép <code>00-tao-labflow.mjs</code> ra <code>vex-lab/</code> rồi chạy <code>node 00-tao-labflow.mjs</code> để sinh lockfile, Dockerfile và mã mẫu của LabFlow.</li>
<li>Chép <code>scanlib.mjs</code>, <code>vex-check.mjs</code>, <code>advisories.json</code> vào <code>labflow/scripts/</code>; chép <code>evidence.json</code> vào <code>labflow/vex/</code>.</li>
<li>Chép <code>01-quet.mjs</code>, <code>02-viet-vex.mjs</code>, <code>03-loc.mjs</code> ra <code>vex-lab/</code>, chạy lần lượt và so output với bài. Đây là bước quan trọng nhất: output của bạn phải khớp, trừ đường dẫn.</li>
<li>Từ <code>labflow/</code> chạy <code>node scripts/vex-check.mjs</code>; thấy đỏ vì <code>DEMO-2026-0102</code>. Nâng <code>demo-pathkit</code> trong lockfile lên 1.3.0 (sửa chuỗi <code>version</code> của gói) rồi chạy lại: xanh.</li>
</ol>
<p>00-tao-labflow.mjs (sinh thư mục LabFlow; gói <code>demo-*</code> là giả):</p>
<pre><code class="language-javascript">// 00-tao-labflow.mjs — dựng thư mục labflow/ (lockfile + mã + Dockerfile) để làm bài
// Gói demo-* là GIẢ (không có trên npm); integrity là băm tự tính
import fs from 'node:fs';
import crypto from 'node:crypto';
const D = import.meta.dirname + '/labflow';
const integ = (n, v) =&gt; 'sha512-' + crypto.createHash('sha512').update(&#96;&#36;{n}@&#36;{v}&#96;).digest('base64');
const pkg = (n, v, deps, dev) =&gt; ({ version: v, resolved: &#96;https://registry.npmjs.org/&#36;{n}/-/&#36;{n}-&#36;{v}.tgz&#96;, integrity: integ(n, v), ...(dev ? { dev: true } : {}), ...(deps ? { dependencies: deps } : {}) });
export function lockFile(over = {}) {
  const v = { 'demo-pathkit': '1.2.0', ...over };
  return {
    name: 'labflow-api', version: '1.2.0', lockfileVersion: 3, requires: true,
    packages: {
      '': { name: 'labflow-api', version: '1.2.0', dependencies: { 'demo-router': '^4.1.0', 'demo-pdf': '^2.1.0', 'demo-logger': '^2.3.0' }, devDependencies: { 'demo-testkit': '^1.4.0' } },
      'node_modules/demo-router': pkg('demo-router', '4.1.0', { 'demo-pathkit': '^1.2.0' }),
      'node_modules/demo-pathkit': pkg('demo-pathkit', v['demo-pathkit']),
      'node_modules/demo-pdf': pkg('demo-pdf', over['demo-pdf'] ?? '2.1.0', { 'demo-logger': '^2.0.2' }),
      'node_modules/demo-logger': pkg('demo-logger', '2.3.0'),
      'node_modules/demo-testkit': pkg('demo-testkit', '1.4.0', null, true),
    },
  };
}
const W = (f, s) =&gt; { fs.mkdirSync(D + '/' + f.split('/').slice(0, -1).join('/'), { recursive: true }); fs.writeFileSync(&#96;&#36;{D}/&#36;{f}&#96;, s); console.log('ghi', f); };
if (process.argv[1] === import.meta.filename) {
  W('package-lock.json', JSON.stringify(lockFile(), null, 2) + '&#92;n');
  W('package.json', JSON.stringify({ name: 'labflow-api', version: '1.2.0', private: true, type: 'module',
    dependencies: { 'demo-router': '^4.1.0', 'demo-pdf': '^2.1.0', 'demo-logger': '^2.3.0' }, devDependencies: { 'demo-testkit': '^1.4.0' } }, null, 2) + '&#92;n');
  W('Dockerfile', &#96;FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/server.js"]
&#96;);
  W('src/export.js', &#96;import { renderLocal } from 'demo-pdf';

// Xuất báo cáo đặt phòng ra PDF từ MẪU CÓ SẴN trên đĩa (không tải gì từ mạng)
export function exportReport(booking) {
  return renderLocal({ template: 'report', data: booking });
}
&#96;);
  W('src/server.js', &#96;import { createRouter, serveStatic } from 'demo-router';
import { logger } from 'demo-logger';
import { exportReport } from './export.js';

const app = createRouter();
app.get('/bookings/:id/report', (req, res) =&gt; res.send(exportReport({ id: req.params.id })));
app.use('/uploads', serveStatic('./uploads'));   // demo-router dùng demo-pathkit.join() ở đây
logger.info('labflow-api khởi động');
app.listen(3000);
&#96;);
  const files = ['package-lock.json', 'Dockerfile', 'src/export.js', 'src/server.js'];
  for (const f of files) console.log(crypto.createHash('sha256').update(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;)).digest('hex').slice(0, 12), f);
}</code></pre>
<p>labflow/scripts/advisories.json (bốn tư vấn giả):</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0101", "package": "demo-pdf", "fixed": "2.2.0", "severity": "HIGH", "symbol": "renderRemote", "summary": "renderRemote() tải một URL do người gọi đưa vào (dạng SSRF)" },
  { "id": "DEMO-2026-0102", "package": "demo-pathkit", "fixed": "1.3.0", "severity": "HIGH", "symbol": "join", "summary": "join() cho phép ../ thoát khỏi thư mục gốc" },
  { "id": "DEMO-2026-0103", "package": "demo-testkit", "fixed": "1.5.0", "severity": "CRITICAL", "symbol": "mockServer", "summary": "mockServer() mở cổng nghe trên mọi địa chỉ" },
  { "id": "DEMO-2026-0104", "package": "demo-logger", "fixed": "2.4.0", "severity": "MEDIUM", "symbol": "format", "summary": "format 'raw' không lọc ký tự xuống dòng (chèn dòng log giả)" }
]</code></pre>
<p>01-quet.mjs (quét khi chưa có VEX):</p>
<pre><code class="language-javascript">// 01-quet.mjs — quét lockfile của LabFlow bằng máy quét MÔ PHỎNG, CHƯA có VEX
import fs from 'node:fs';
import { readLock, scan } from './labflow/scripts/scanlib.mjs';
const adv = JSON.parse(fs.readFileSync(import.meta.dirname + '/labflow/scripts/advisories.json', 'utf8'));
const g = readLock(import.meta.dirname + '/labflow/package-lock.json');
const found = scan(g, adv);
console.log('MÔ PHỎNG (không phải Trivy/Grype thật) — quy tắc: so phiên bản lockfile với tư vấn GIẢ DEMO-2026-*');
console.log(&#96;ứng dụng: &#36;{g.root.name}@&#36;{g.root.version}&#96;);
for (const f of found) {
  console.log(&#96;&#36;{f.id}  &#36;{f.severity.padEnd(8)} &#36;{f.package}@&#36;{f.version} (vá ở &#36;{f.fixed})  &#36;{f.summary}&#96;);
  for (const p of f.paths) console.log(&#96;    đường vào: &#36;{p.join(' &gt; ')}&#96;);
}
console.log(&#96;tổng: &#36;{found.length} phát hiện&#96;);
process.exitCode = found.length ? 1 : 0;</code></pre>
<p>labflow/scripts/scanlib.mjs (máy quét mô phỏng + áp VEX + kiểm tài liệu):</p>
<pre><code class="language-javascript">// scanlib.mjs — MÔ PHỎNG máy quét SCA + bộ lọc VEX (tự viết, KHÔNG phải Trivy/Grype)
// Quy tắc theo: OpenVEX spec v0.2.0 (github.com/openvex/spec) và trang "VEX" của Trivy (đối khớp purl, cây phụ thuộc)
// BỎ QUA: VEX Repository/OCI/SBOM-ref, CSAF, dải phiên bản, qualifiers purl
import fs from 'node:fs';

export const purl = (name, version) =&gt; &#96;pkg:npm/&#36;{name}&#36;{version ? '@' + version : ''}&#96;;
export const lt = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i]; return false; };
const STATUS = ['not_affected', 'affected', 'fixed', 'under_investigation'];
export const JUSTIFICATIONS = ['component_not_present', 'vulnerable_code_not_present', 'vulnerable_code_not_in_execute_path',
  'vulnerable_code_cannot_be_controlled_by_adversary', 'inline_mitigations_already_exist'];

// 1) đọc lockfile -&gt; đồ thị phụ thuộc
export const readLock = (file) =&gt; fromLock(JSON.parse(fs.readFileSync(file, 'utf8')));
export function fromLock(lock) {
  const root = lock.packages[''];
  const ver = (n) =&gt; lock.packages['node_modules/' + n]?.version;
  const kids = (p) =&gt; Object.keys({ ...p.dependencies, ...p.devDependencies });
  const edges = new Map([[root.name, kids(root)]]);
  for (const [path, p] of Object.entries(lock.packages)) if (path) edges.set(path.replace('node_modules/', ''), kids(p));
  return { root: { name: root.name, version: root.version }, ver, edges };
}
function paths(g, target) {            // mọi đường từ gốc tới gói
  const out = [], walk = (n, trail) =&gt; { if (n === target) return out.push(trail); for (const k of g.edges.get(n) ?? []) walk(k, [...trail, k]); };
  walk(g.root.name, [g.root.name]); return out;
}

// 2) quét: so phiên bản với danh sách tư vấn (GIẢ)
export function scan(g, advisories) {
  const found = [];
  for (const a of advisories) { const v = g.ver(a.package);
    if (v &amp;&amp; lt(v, a.fixed)) found.push({ ...a, version: v, purl: purl(a.package, v), paths: paths(g, a.package) }); }
  return found;
}

// 3) đọc các tài liệu OpenVEX, gom câu khẳng định, giữ câu MỚI NHẤT cho mỗi (lỗ hổng, sản phẩm, thành phần con)
export const loadStatements = (files) =&gt; statementsOf(files.map((f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'))));
export function statementsOf(docs) {
  const latest = new Map();
  for (const doc of docs) {
    for (const s of doc.statements) { const ts = s.timestamp ?? doc.timestamp;
      for (const p of s.products ?? []) for (const sc of p.subcomponents?.length ? p.subcomponents : [null]) {
        const key = [s.vulnerability.name, p['@id'], sc?.['@id'] ?? ''].join('|'), old = latest.get(key);
        if (!old || ts &gt;= old.ts) latest.set(key, { vuln: s.vulnerability.name, aliases: s.vulnerability.aliases ?? [], product: p['@id'], sub: sc?.['@id'] ?? null,
          status: s.status, justification: s.justification, impact: s.impact_statement, action: s.action_statement, ts, doc: doc['@id'] }); } } }
  return [...latest.values()];
}
// purl không ghi phiên bản = khớp mọi phiên bản (quy ước cộng đồng, theo trang VEX của Trivy)
const match = (vexPurl, p) =&gt; vexPurl === p || (!vexPurl.includes('@') &amp;&amp; p.startsWith(vexPurl + '@'));

// 4) áp VEX: một đường bị che nếu có tổ tiên khớp "sản phẩm" và gói lỗi khớp "thành phần con"
export function applyVex(g, findings, statements) {
  const shown = [], suppressed = [];
  for (const f of findings) {
    const hits = [], open = [];
    for (const path of f.paths) {
      const names = path.map((n) =&gt; (n === g.root.name ? purl(n, g.root.version) : purl(n, g.ver(n))));
      const st = statements.find((s) =&gt; (s.vuln === f.id || s.aliases.includes(f.id)) &amp;&amp; s.status === 'not_affected'
        &amp;&amp; names.slice(0, -1).some((a) =&gt; match(s.product, a)) &amp;&amp; (s.sub ? match(s.sub, f.purl) : true));
      st ? hits.push(st) : open.push(path.join(' &gt; '));
    }
    if (hits.length &amp;&amp; !open.length) suppressed.push({ ...f, by: hits[0] });
    else shown.push({ ...f, open, vexStatus: statements.find((s) =&gt; s.vuln === f.id)?.status });
  }
  return { shown, suppressed };
}

// 5) kiểm tài liệu OpenVEX theo các ràng buộc "MUST" của spec
const KNOWN = ['@id', 'version', 'vulnerability', 'timestamp', 'last_updated', 'products', 'status', 'supplier', 'status_notes', 'justification', 'impact_statement', 'action_statement', 'action_statement_timestamp'];
export function validateDoc(doc, warnings = []) {
  const e = [];
  if (!/^https:&#92;/&#92;/openvex&#92;.dev&#92;/ns&#92;/v&#92;d/.test(doc['@context'] ?? '')) e.push('@context phải dạng https://openvex.dev/ns/v0.2.0');
  for (const k of ['@id', 'author', 'timestamp']) if (!doc[k]) e.push(&#96;thiếu trường bắt buộc "&#36;{k}"&#96;);
  if (!Number.isInteger(doc.version)) e.push('"version" phải là số nguyên');
  if (!Array.isArray(doc.statements) || !doc.statements.length) e.push('"statements" phải là danh sách không rỗng');
  (doc.statements ?? []).forEach((s, i) =&gt; { const w = &#96;statements[&#36;{i}] (&#36;{s.vulnerability?.name ?? '?'})&#96;;
    if (!s.vulnerability?.name) e.push(&#96;&#36;{w}: thiếu vulnerability.name&#96;);
    if (!s.products?.length) e.push(&#96;&#36;{w}: thiếu products&#96;);
    if (!STATUS.includes(s.status)) e.push(&#96;&#36;{w}: status "&#36;{s.status}" không thuộc &#36;{STATUS.join('/')}&#96;);
    if (s.status === 'not_affected') {
      if (!s.justification &amp;&amp; !s.impact_statement) e.push(&#96;&#36;{w}: not_affected cần justification hoặc impact_statement&#96;);
      if (s.justification &amp;&amp; !JUSTIFICATIONS.includes(s.justification)) e.push(&#96;&#36;{w}: justification "&#36;{s.justification}" không có trong danh sách của spec&#96;);
    }
    if (s.status === 'affected' &amp;&amp; !s.action_statement) e.push(&#96;&#36;{w}: affected cần action_statement&#96;);
    for (const k of Object.keys(s)) if (!KNOWN.includes(k)) warnings.push(&#96;&#36;{w}: trường lạ "&#36;{k}" — công cụ đọc sẽ lặng lẽ BỎ QUA nó&#96;);
    if (!s.timestamp &amp;&amp; !doc.timestamp) e.push(&#96;&#36;{w}: thiếu timestamp&#96;); });
  return e;
}</code></pre>
<p>labflow/scripts/vex-check.mjs (cổng CI: kiểm tài liệu, kiểm bằng chứng, áp VEX, chặn theo mức độ):</p>
<pre><code class="language-javascript">// vex-check.mjs — cổng CI: (1) mọi not_affected phải có bằng chứng tự kiểm được, (2) áp VEX, (3) chặn nếu còn lỗi nặng
import fs from 'node:fs';
import path from 'node:path';
import { readLock, scan, loadStatements, applyVex, validateDoc } from './scanlib.mjs';
const arg = (k, d) =&gt; { const i = process.argv.indexOf('--' + k); return i &gt; 0 ? process.argv[i + 1] : d; };
const [lock, vexDir, src, dockerfile, failOn] = [arg('lock', 'package-lock.json'), arg('vex', 'vex'), arg('src', 'src'), arg('dockerfile', 'Dockerfile'), arg('fail-on', 'HIGH')];
const RANK = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
const here = import.meta.dirname;
const adv = JSON.parse(fs.readFileSync(path.join(here, 'advisories.json'), 'utf8'));
const g = readLock(lock);
let bad = 0;
const files = fs.readdirSync(vexDir).filter((f) =&gt; f.endsWith('.openvex.json')).map((f) =&gt; path.join(vexDir, f));
for (const f of files) for (const e of validateDoc(JSON.parse(fs.readFileSync(f, 'utf8')))) { console.log(&#96;VEX KHÔNG HỢP LỆ &#36;{f}: &#36;{e}&#96;); bad++; }
const statements = loadStatements(files);
const evidence = JSON.parse(fs.readFileSync(path.join(vexDir, 'evidence.json'), 'utf8'));
const allJs = (d) =&gt; fs.readdirSync(d, { recursive: true }).filter((x) =&gt; x.endsWith('.js')).map((x) =&gt; [x, fs.readFileSync(path.join(d, x), 'utf8')]);
for (const s of statements.filter((x) =&gt; x.status === 'not_affected')) {
  const ev = evidence.find((e) =&gt; e.vuln === s.vuln);
  if (!ev) { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: not_affected mà không có mục trong evidence.json&#96;); bad++; continue; }
  if (g.ver(ev.package) !== ev.version) { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: bằng chứng viết cho &#36;{ev.package}@&#36;{ev.version}, lockfile giờ là &#36;{g.ver(ev.package)} — xem lại&#96;); bad++; continue; }
  if (ev.type === 'symbol-not-used') {
    const hit = allJs(src).filter(([, t]) =&gt; new RegExp(&#96;&#92;&#92;b&#36;{ev.symbol}&#92;&#92;b&#96;).test(t)).map(([n]) =&gt; n);
    if (hit.length) { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: &#36;{ev.symbol} xuất hiện trong &#36;{hit.join(', ')} — câu "not_affected" không còn đúng&#96;); bad++; } else console.log(&#96;BẰNG CHỨNG ✓ &#36;{s.vuln}: không có &#36;{ev.symbol} trong &#36;{src}/&#96;);
  } else if (ev.type === 'dockerfile-omits-dev') {
    if (/npm ci .*--omit=dev/.test(fs.readFileSync(dockerfile, 'utf8'))) console.log(&#96;BẰNG CHỨNG ✓ &#36;{s.vuln}: &#36;{dockerfile} chạy npm ci --omit=dev&#96;); else { console.log(&#96;BẰNG CHỨNG ✗ &#36;{s.vuln}: &#36;{dockerfile} không còn --omit=dev&#96;); bad++; }
  }
}
const { shown, suppressed } = applyVex(g, scan(g, adv), statements);
const blocking = shown.filter((f) =&gt; RANK[f.severity] &gt;= RANK[failOn]);
console.log(&#96;QUÉT: hiện &#36;{shown.length}, VEX che &#36;{suppressed.length}, chặn (&gt;= &#36;{failOn}) &#36;{blocking.length}&#96;);
for (const f of blocking) console.log(&#96;  CHẶN &#36;{f.id} &#36;{f.severity} &#36;{f.package}@&#36;{f.version}&#96;);
if (bad || blocking.length) { console.log('KẾT QUẢ: ĐỎ'); process.exit(1); }
console.log('KẾT QUẢ: XANH');</code></pre>
<p>02-viet-vex.mjs (viết tài liệu OpenVEX bằng mã và cho bộ kiểm chạy thử):</p>
<pre><code class="language-javascript">// 02-viet-vex.mjs — viết tài liệu OpenVEX cho LabFlow bằng mã, rồi kiểm theo các ràng buộc của spec
import fs from 'node:fs';
import { validateDoc } from './labflow/scripts/scanlib.mjs';
const P = 'pkg:npm/labflow-api@1.2.0';
const doc = {
  '@context': 'https://openvex.dev/ns/v0.2.0',
  '@id': 'https://labflow.example.org/vex/labflow-api-1.2.0/v1',
  author: 'LabFlow Security Champion &lt;security@labflow.example.org&gt;',
  role: 'Document Creator',
  timestamp: '2026-12-01T09:00:00Z',
  version: 1,
  tooling: 'viết tay bằng 02-viet-vex.mjs',
  statements: [
    { vulnerability: { name: 'DEMO-2026-0101' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-pdf@2.1.0' }] }],
      status: 'not_affected', justification: 'vulnerable_code_not_in_execute_path',
      impact_statement: 'LabFlow chỉ gọi renderLocal() với mẫu có sẵn trên đĩa; không mã nào gọi hay nhập renderRemote().' },
    { vulnerability: { name: 'DEMO-2026-0102' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-pathkit@1.2.0' }] }],
      status: 'affected', action_statement: 'Nâng demo-pathkit lên &gt;= 1.3.0 (qua demo-router); hạn vá theo chính sách: 7 ngày.' },
    { vulnerability: { name: 'DEMO-2026-0103' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-testkit@1.4.0' }] }],
      status: 'not_affected', justification: 'component_not_present',
      impact_statement: 'demo-testkit là devDependency; Dockerfile chạy npm ci --omit=dev nên bản phát hành không chứa nó.' },
    { vulnerability: { name: 'DEMO-2026-0104' }, products: [{ '@id': P, subcomponents: [{ '@id': 'pkg:npm/demo-logger@2.3.0' }] }],
      status: 'under_investigation' },
  ],
};
fs.writeFileSync(import.meta.dirname + '/labflow/vex/labflow.openvex.json', JSON.stringify(doc, null, 2) + '&#92;n');
const show = (ten, d) =&gt; { const w = [], e = validateDoc(d, w); console.log(&#96;[&#36;{ten}] &#96; + (e.length ? &#96;&#36;{e.length} lỗi&#96; : 'hợp lệ') + (w.length ? &#96;, &#36;{w.length} cảnh báo&#96; : '')); e.forEach((x) =&gt; console.log('   - lỗi: ' + x)); w.forEach((x) =&gt; console.log('   - cảnh báo: ' + x)); };
show('tài liệu đúng', doc);
const clone = () =&gt; JSON.parse(JSON.stringify(doc));
const a = clone(); delete a.statements[0].justification; delete a.statements[0].impact_statement;
show('not_affected không lý do', a);
const b = clone(); b.statements[0].justification = 'toi_thay_no_khong_gay_hai';
show('nhãn lý do tự bịa', b);
const c = clone(); delete c.statements[1].action_statement; c.statements[3].status = 'dang_xem';
show('affected thiếu hành động + status lạ', c);
const d = clone(); d.statements[0].justifcation = d.statements[0].justification; delete d.statements[0].justification; delete d.statements[0].impact_statement;
show('gõ sai tên trường justifcation', d);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-quet.mjs</code> rồi <code>node 03-loc.mjs</code> và chép lại hai con số: số cảnh báo trước VEX và số hiện sau VEX.</li>
<li>Trong <code>labflow/vex/labflow.openvex.json</code>, đổi trạng thái của <code>DEMO-2026-0103</code> từ <code>not_affected</code> sang <code>under_investigation</code> (xoá <code>justification</code> và <code>impact_statement</code>) rồi chạy lại <code>03-loc.mjs</code>. Cảnh báo nào quay lại, và vì sao?</li>
<li>Thêm tệp <code>labflow/src/preview.js</code> có dòng <code>import { renderRemote } from 'demo-pdf';</code> rồi chạy <code>node scripts/vex-check.mjs</code> từ <code>labflow/</code>. Đọc dòng bằng chứng bị đỏ, rồi sửa tài liệu VEX cho đúng sự thật: đổi <code>DEMO-2026-0101</code> sang <code>affected</code> kèm <code>action_statement</code>, và tăng <code>version</code> của tài liệu.</li>
<li>Viết thêm một câu <code>not_affected</code> (nhãn <code>vulnerable_code_not_in_execute_path</code>) cho <code>DEMO-2026-0104</code> với sản phẩm <code>demo-pdf@2.1.0</code> và thành phần con <code>demo-logger@2.3.0</code>. Chạy <code>node 03-loc.mjs</code> và giải thích bằng một câu vì sao cảnh báo vẫn còn; rồi chạy <code>node scripts/vex-check.mjs</code> và đọc xem cổng còn đòi gì ở câu mới.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tự nêu được (a) hai con số ở bước 1, (b) cảnh báo quay lại ở bước 2 là <code>DEMO-2026-0103</code>, (c) bước 3 hiện dòng <code>BẰNG CHỨNG ✗ DEMO-2026-0101</code> trước khi bạn sửa; sau khi sửa dòng đó biến mất nhưng cổng vẫn đỏ vì <code>DEMO-2026-0101</code> giờ là lỗi HIGH được thừa nhận, (d) lý do ở bước 4 là còn đường <code>labflow-api &gt; demo-logger</code>, và cổng đòi thêm một mục bằng chứng cho câu mới trong <code>evidence.json</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VEX (Vulnerability Exploitability eXchange — trao đổi thông tin khả năng bị khai thác)</span><span class="v">Định dạng chung để tuyên bố một lỗ hổng có ảnh hưởng một sản phẩm hay không, kèm lý do.</span></div>
<div class="kv"><span class="k">OpenVEX</span><span class="v">Định dạng VEX gọn viết bằng JSON-LD, spec v0.2.0, do dự án OpenVEX phát triển.</span></div>
<div class="kv"><span class="k">statement (câu khẳng định)</span><span class="v">Một mục trong VEX: sản phẩm + lỗ hổng + trạng thái (+ lý do hoặc hành động).</span></div>
<div class="kv"><span class="k">justification (nhãn lý do)</span><span class="v">Một trong năm nhãn chuẩn giải thích vì sao <code>not_affected</code>.</span></div>
<div class="kv"><span class="k">subcomponent (thành phần con)</span><span class="v">Gói nằm bên trong sản phẩm mà câu VEX nói tới; giúp khoanh vùng chính xác.</span></div>
<div class="kv"><span class="k">purl (package URL — địa chỉ chuẩn hoá của gói)</span><span class="v">Dạng <code>pkg:npm/demo-pdf@2.1.0</code>; khoá để SBOM, máy quét và VEX khớp với nhau.</span></div>
<div class="kv"><span class="k">suppressed (bị che)</span><span class="v">Cảnh báo đã bị VEX ẩn khỏi bảng chính; máy quét tốt vẫn cho xem lại danh sách này.</span></div>
<div class="kv"><span class="k">attestation (bằng chứng có ký)</span><span class="v">Tài liệu có chữ ký gắn với một sản phẩm; VEX có thể được đính kèm dưới dạng này.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>VEX trả lời "lỗ hổng này có ảnh hưởng sản phẩm của tôi không, vì sao"; SBOM chỉ trả lời "có gói nào".</li>
<li>Một câu OpenVEX = sản phẩm + lỗ hổng + trạng thái; <code>not_affected</code> bắt buộc có <code>justification</code> hoặc <code>impact_statement</code>, <code>affected</code> bắt buộc có hành động.</li>
<li>Chọn trong năm nhãn lý do, và chỉ dùng nhãn khi chứng minh được; hai nhãn cuối (kẻ xấu không điều khiển được, chốt chặn có sẵn) khó chứng minh nhất.</li>
<li>VEX che theo đường phụ thuộc và theo phiên bản: che một nhánh không che nhánh khác, và nâng bản thì lời xác nhận cũ phải được xem lại.</li>
<li>Mỗi câu <code>not_affected</code> cần bằng chứng tự kiểm trong CI, vì VEX sai là cái công tắc tắt chuông; VEX không bao giờ biến lỗi thật thành xanh.</li>
<li>Bảo vệ VEX như bảo vệ mã: CODEOWNERS, bằng chứng, chữ ký, ghim công cụ.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://github.com/openvex/spec" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Đặc tả OpenVEX (github.com/openvex/spec)</span><span class="lc-sub">Trường, trạng thái, năm nhãn lý do và quy tắc kế thừa; đọc phần "Statement" và "Status Justifications".</span></span>
</a>
<a class="link-card" href="https://github.com/openvex/vexctl" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">vexctl — công cụ OpenVEX</span><span class="lc-sub">README có lệnh create, merge, validate, attest, filter đúng như bài nhắc tới.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/latest/docs/supply-chain/vex/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Trivy — VEX</span><span class="lc-sub">Cách Trivy đọc VEX (tệp, kho VEX, attestation, SBOM) và quy tắc khớp purl, cây phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/capabilities/vex/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">CycloneDX — VEX</span><span class="lc-sub">Cách họ CycloneDX diễn đạt khả năng bị khai thác trong ngữ cảnh một sản phẩm cụ thể.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — trang bảo mật</span><span class="lc-sub">Nguồn chính thức về Log4Shell (CVE-2021-44228), vụ việc khiến câu hỏi "gói này có thật sự ảnh hưởng tôi không" thành việc hằng ngày.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Signing images and artifacts with Sigstore cosign (keyless)|||7.3 — Ký image và artifact bằng Sigstore cosign (keyless)",
      slug: "dso-7-3-cosign",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu keyless signing của Sigstore (OIDC, Fulcio, Rekor) bằng bản thu nhỏ openssl thật, ký ảnh trong GitHub Actions và kiểm chữ ký theo danh tính workflow trước khi deploy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Signing</span>
<h2>Keyless signing: hold no key at all, and the signature still says "who built this, in which workflow"</h2>
<p class="lead">A wax seal is only worth something if the receiver knows whose seal it is and knows it was not stolen. <strong>Sigstore cosign</strong> (the open-source signing toolkit of the Sigstore project) drops long-lived keys altogether: on every signing, the runner (the machine that runs CI) asks for a <em>certificate that lives 10 minutes</em> tied to the identity of the workflow itself, signs, then throws the key away; the signature is written into a <em>public append-only log</em>. This lesson helps you understand each piece by building a small replica with real openssl, then writes a workflow that signs an image in GitHub Actions and a check that verifies the signature before deploy.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3 — Releasing</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">15.2 — Build the image once</a>: the <code>actions/attest</code> action signs a provenance statement (an attestation) with Sigstore, you check it with <code>gh attestation verify</code>, and changing one byte breaks the match. <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">6.3 — OIDC</a> taught how a workflow swaps an OIDC token for access, so you stop storing long-lived secrets.</p></div>
<p>Those lessons gave you the button. This one opens the lid: what Fulcio and Rekor are, why a 10-minute certificate can still be verified a year later, what the <code>cosign</code> tool (usable for images and for any file, not only on GitHub) does differently, and above all <strong>which question a verification must ask</strong>, because verifying the wrong question turns a signature into decoration. Neighbours: <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1 SBOM</a> is the ingredient list, <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2 VEX</a> is the vulnerability statement; the signature in this lesson is the stamp on both.</p>

<h3>The problem: a long-lived-key signature only proves "someone holds the key"</h3>
<p>The traditional way: create a key pair (the private key signs, the public key lets others verify), store the private key somewhere, and let CI use it on every release. Run for real with openssl (Ed25519, a modern signature algorithm); the artifact is a fake file <code>labflow-api-1.2.0.tgz</code> made by a script:</p>
<div class="out">sản phẩm: labflow-api-1.2.0.tgz (8090 byte)
sha256  : 72af201f0fbc3d6f62ad3301a3882537e7a826f668556c3c0954b1ea01a813b3</div>
<div class="out">1) tạo cặp khoá Ed25519: signer.key (riêng) + signer.pub (công khai)
2) ký sản phẩm: chữ ký 64 byte
3) xác minh bản gốc      → Signature Verified Successfully
4) xác minh bản sửa 1 byte → THẤT BẠI (openssl: provider signature failure) (ok=false)
5) kẻ xấu có signer.key ký bản độc hại, xác minh bằng signer.pub → Signature Verified Successfully
   ⇒ chữ ký chỉ chứng minh "ai đó giữ khoá", không nói ai/ở đâu/lúc nào</div>
<p>The <code>.out</code> blocks in this lesson are real captured output and are left exactly as the scripts printed them, so their labels are in Vietnamese. The English reading of each block follows it: the numbered steps of the two blocks above are "1) generate an Ed25519 key pair, 2) sign the artifact, 3) verify the original → success, 4) verify the 1-byte-changed copy → failure, 5) an attacker holding the private key signs a malicious build and it still verifies → a signature only proves that someone holds the key".</p>
<p>Line 4 is what we want: change <strong>one byte</strong> and verification fails. Line 5 is what we fear: whoever has <code>signer.key</code> — say because CI leaked its secrets, as in <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov 2021</a> (the Bash Uploader script was modified to send CI environment variables out) — signs a malicious build that <em>still passes</em> the old public key. The signature cannot say who signed, from where, or when. Keeping the key in a secret store and rotating it reduces the risk but adds operational work (recall the secrets lesson <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it has a signature, so I can trust it".</strong> A signature only answers "these bytes match some key". It means something only if you <em>know whose key it is</em> and <em>the key has not leaked</em>. Keyless changes the question from "which key" to "which identity" — and the identity is something you must check explicitly (next sections).</p></div>

<h3>Keyless in one picture: a temporary visitor badge and a notary book</h3>
<p>Analogy: instead of giving every employee a permanent key, the building issues a <strong>10-minute visitor badge</strong> after the guard checks your ID, and writes your name in a <strong>book in the lobby that anyone can read but nobody can tear a page out of</strong>. After 10 minutes the badge is useless, yet the book still says "10:02 that day, this person entered". Here is the real Sigstore map:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Get an OIDC token</span><span class="lz-d">The CI job asks the identity provider (GitHub) for a token: "I am workflow release.yml of repo labflow/api, on this branch/tag". Needs the <code>id-token: write</code> permission.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Generate a throwaway key</span><span class="lz-d">A key pair that lives only inside the job and is never stored.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fulcio issues a certificate</span><span class="lz-d">Fulcio (Sigstore's certificate authority) checks the token and issues an X.509 certificate valid for 10 minutes, with the identity written inside.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Sign + log it</span><span class="lz-d">Sign the digest of the image/file with the throwaway key; the signature + certificate are recorded in Rekor.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Discard the key</span><span class="lz-d">Nothing is left to steal after the job ends.</span></div>
</div>
<div class="kv-grid">
<div class="kv"><span class="k">OIDC (OpenID Connect, a token-based login protocol)</span><span class="v">how GitHub vouches for the job: a signed token naming the repo, ref and workflow.</span></div>
<div class="kv"><span class="k">Fulcio (certificate authority)</span><span class="v">swaps an OIDC token for a short-lived certificate; per the Sigstore docs the certificate is valid for 10 minutes.</span></div>
<div class="kv"><span class="k">Rekor (public transparency log)</span><span class="v">an append-only log whose entries are not edited or removed; a public instance lives at rekor.sigstore.dev.</span></div>
<div class="kv"><span class="k">cosign</span><span class="v">the command-line tool to sign/verify images and files (sign, verify, sign-blob, verify-blob, attest).</span></div>
<div class="kv"><span class="k">digest (content hash)</span><span class="v">a sha256:… string naming exactly the bytes of the image; a tag like v1.2.0 can be repointed at another image.</span></div>
</div>
<p>Sigstore has more details (a separate log for Fulcio's certificates, timestamps…); this lesson keeps to the main road. Read more at docs.sigstore.dev (link at the end).</p>

<h3>Run 1: build a "mini Fulcio" to see the 10-minute certificate</h3>
<p>The openssl part (keys, X.509 certificates, signatures) is <strong>real</strong>. The fake parts — identity provider, Fulcio, Rekor — I wrote in Node so you can see every step; they are <strong>not Sigstore code</strong>. This is the "mini Fulcio" function: it checks the token, checks proof of key possession, then issues a certificate carrying the identity in the SAN (Subject Alternative Name, the certificate's "alternative name" field) and the token issuer in the extension OID 1.3.6.1.4.1.57264.1.8 (per Fulcio's OID table, "Issuer V2"):</p>
<pre><code class="language-javascript">function fulcioMini(tok, popPub, popSig) {
  const [h, b, s] = tok.split('.');
  if (!crypto.verify(null, Buffer.from(&#96;&#36;{h}.&#36;{b}&#96;), idp.publicKey, Buffer.from(s, 'base64url'))) throw new Error('token: chữ ký IdP sai');
  const c = JSON.parse(Buffer.from(b, 'base64url'));
  const t = Math.floor(Date.now() / 1000);
  if (c.aud !== 'sigstore') throw new Error('token: sai aud');
  if (c.exp &lt; t) throw new Error('token: hết hạn');
  const pop = ossl(['pkeyutl', '-verify', '-pubin', '-inkey', popPub, '-rawin', '-in', 'pop.txt', '-sigfile', popSig]);
  if (!pop.ok) throw new Error('không chứng minh được sở hữu khoá');
  const fmt = (e) =&gt; new Date(e * 1000).toISOString().replace(/[-:T]|&#92;.&#92;d+/g, '');
  fs.writeFileSync(p('ext.cnf'), &#96;[v3]&#92;nkeyUsage=critical,digitalSignature&#92;nextendedKeyUsage=codeSigning&#92;n&#96; +
    &#96;subjectAltName=URI:https://github.com/&#36;{c.job_workflow_ref}&#92;n1.3.6.1.4.1.57264.1.8=ASN1:UTF8String:&#36;{c.iss}&#92;n&#96;);
  ossl(['req', '-new', '-key', 'eph.key', '-subj', '/CN=ephemeral', '-out', 'eph.csr']);
  const r = ossl(['x509', '-req', '-in', 'eph.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'eph.crt',
    '-extfile', 'ext.cnf', '-extensions', 'v3', '-not_before', fmt(t - 30), '-not_after', fmt(t - 30 + 600)]);
  if (!r.ok) throw new Error(r.out);
  return t;
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Fulcio/Rekor thật) — quy tắc theo docs.sigstore.dev: OIDC → chứng chỉ ngắn hạn → ký → ghi sổ công khai
1) token OIDC (đã giải mã phần claims):
   iss               https://token.actions.githubusercontent.com
   aud               sigstore
   sub               repo:labflow/api:ref:refs/heads/main
   repository        labflow/api
   ref               refs/heads/main
   job_workflow_ref  labflow/api/.github/workflows/release.yml@refs/heads/main
2) runner sinh cặp khoá TẠM và ký chuỗi "sub" để chứng minh sở hữu khoá
3) Fulcio mini kiểm token + chứng minh sở hữu khoá, rồi cấp chứng chỉ:
   X509v3 Subject Alternative Name: URI:https://github.com/labflow/api/.github/workflows/release.yml@refs/heads/main
   notBefore=Dec  9 08:57:00 2026 GMT | notAfter=Dec  9 09:07:00 2026 GMT
   hiệu lực = 10 phút (600 giây)
4) ký sản phẩm bằng khoá tạm, rồi xoá eph.key — còn tồn tại không? false
5) ghi sổ: logIndex 4, tổng 5 dòng, gốc Merkle 787d67317ec3ef5e…
   bundle.json giờ chứa: digest + chữ ký + chứng chỉ + thời điểm ghi — đủ để ai cũng kiểm lại</div>
<p>Reading the output: (1) the token states <code>job_workflow_ref</code> — which workflow, which ref; (2) the throwaway key is generated on the spot; (3) the certificate's SAN is the workflow's address and validity is exactly 600 seconds; (4) the private key is deleted — "still exists? false"; (5) the log entry keeps four things so anyone can re-check: digest, signature, certificate, time. The clock times in the output are the authoring machine's time in that run — yours will differ.</p>

<h3>The certificate dies after 10 minutes — so how can it be verified a year later?</h3>
<p>You will be asked this. An expired certificate means the "badge" is useless, but we do not ask "is the badge valid now"; we ask <strong>"was the badge valid at signing time"</strong>. The evidence of "signing time" lives in the log: per the Sigstore docs, Rekor witnesses the signing event with a timestamped entry, and the cosign README says the signatures were integrated into the log while the certificate was valid. When verifying, we compare the triple (signature, certificate, artifact) with the log entry. <strong>One update to remember:</strong> that log time belongs to Rekor v1. cosign 3 also gets a signed RFC 3161 timestamp from a separate timestamp authority (TSA, <code>timestamp.sigstore.dev</code>), and Rekor v2 returns no time at all, so there the TSA timestamp is the only evidence of signing time (<a href="https://docs.sigstore.dev/cosign/verifying/timestamps/" target="_blank" rel="noopener">Sigstore docs</a>). The question asked at verification stays the same; the simulation below uses the simpler Rekor v1 way. The next section ("Run 2") proves this by actually running it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">At signing (10:00)</span><span class="lz-v">the certificate is valid; signature + certificate enter the log with the same log time.</span></div>
<div class="lz-layer"><span class="lz-k">10:10</span><span class="lz-v">the certificate expires; the private key was deleted long ago so nobody can sign more with it.</span></div>
<div class="lz-layer"><span class="lz-k">A year later</span><span class="lz-v">the verifier asks "at the log time, was the certificate valid?" — yes ⇒ the signature is still valid.</span></div>
</div>
<p>The "book" is trustworthy because it is append-only. The Sigstore docs describe Rekor as a tamper-resistant ledger built on a verifiable data structure. To let you <em>see</em> that property, here is a simulation with a <strong>Merkle tree</strong> (each entry is hashed into a leaf, two leaves hash up into a node, … until one "root"): adding entries changes the root but the first 5 entries still reproduce the old root; secretly editing an old entry means the old root can no longer be reproduced.</p>
<div class="out">MÔ PHỎNG (không phải Rekor thật) — chỉ mô phỏng tính chất chỉ-ghi-thêm bằng cây băm Merkle kiểu RFC 6962; không phải mã của Rekor
sổ có 5 dòng; gốc đã công bố: 787d67317ec3…
1) bằng chứng "dòng 4 nằm trong sổ": 1 mã băm (không phải cả 5 dòng)
   kiểm với gốc đã công bố → true
2) sổ thêm 2 dòng → 7 dòng, gốc mới 5490780e9d28…
   gốc của 5 dòng đầu trong sổ mới vẫn là gốc cũ? → true (sổ chỉ ghi thêm)
3) ai đó sửa lén dòng 1 của sổ
   gốc của 5 dòng đầu còn khớp gốc đã công bố? → false
   gốc mới của cả sổ: b562a05c0f2b… (khác 5490780e9d28… ⇒ người giám sát phát hiện)</div>
<p>This simulation keeps only the idea "a secret edit shows up"; it is not Rekor and it skips every real detail (the log's own signature, multiple monitors, compact consistency proofs).</p>
<div class="callout warn"><p><strong>The public log is truly public — even when the repo is private.</strong> With public-good Sigstore (the Fulcio and Rekor run by the Sigstore project), a log entry contains the certificate, and the certificate carries the identity: repo name, workflow path, ref (and the email when a <em>person</em> signs by hand). Anyone can look it up. The code and image contents stay hidden, but <strong>the private repo's name, the workflow name and your release rhythm</strong> are exposed — a question companies and interviewers often ask. For private or sensitive repos there are two routes: (a) <strong>self-hosted Sigstore</strong> (a private instance): run your own Fulcio + Rekor inside the company network — in exchange you operate them and distribute the trust root to every place that verifies; (b) <strong>sign with a key held by KMS/HSM</strong> (see "How it works at a company") — the certificate no longer carries a workflow identity, and you are back to the long-lived-key problem (who may use the key, rotation). This description is inferred from the certificate content in this lesson and the Sigstore docs; <strong>not run in this lesson</strong> (the authoring machine has no cosign).</p></div>

<h3>Run 2: verification — four questions, and the third is the one people skip</h3>
<p>Verifying a keyless signature means four jobs, and the verifier below does all four on real openssl certificates (the "log" part is still a simulation):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Certificate issued by a CA you trust, and valid <em>at the log time</em></div><div class="lz-nsub">stops forged certificates.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Signature matches the artifact's bytes</div><div class="lz-nsub">stops a modified artifact.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Identity in the certificate = the workflow you expect, and the token issuer is right</div><div class="lz-nsub">stops "someone else's valid signature". These are cosign verify's <code>--certificate-identity</code> and <code>--certificate-oidc-issuer</code> flags.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A matching entry exists in the public log</div><div class="lz-nsub">stops "quiet signing" that leaves no trace.</div></div></div>
</div>
<pre><code class="language-javascript">const leaves = log.map((e) =&gt; Buffer.from(JSON.stringify(e)));

function verify(label, bundle, artFile, { nowOffset = 0, useLogTime = true } = {}) {
  const why = [];
  const bp = &#96;b-&#36;{label}.crt&#96;; fs.writeFileSync(p(bp), bundle.certPem);
  const art = fs.readFileSync(p(artFile));
  // 1) chain at log time (or "now")
  const at = useLogTime ? bundle.integratedTime : Math.floor(Date.now() / 1000) + nowOffset;
  const chain = ossl(['verify', '-CAfile', 'ca.crt', '-attime', String(at), bp]);
  if (!chain.ok) why.push('chứng chỉ không hợp lệ ở thời điểm ' + (useLogTime ? 'ghi sổ' : 'kiểm') + &#96; (&#36;{(chain.out.match(/error &#92;d+ at &#92;d+ depth lookup: ([^&#92;n]+)/) || [, 'lỗi chuỗi'])[1]})&#96;);
  // 2) signature with the cert's public key
  ossl(['x509', '-in', bp, '-pubkey', '-noout', '-out', &#96;&#36;{bp}.pub&#96;]);
  fs.writeFileSync(p(&#96;&#36;{bp}.sig&#96;), Buffer.from(bundle.signatureB64, 'base64'));
  const sig = ossl(['pkeyutl', '-verify', '-pubin', '-inkey', &#96;&#36;{bp}.pub&#96;, '-rawin', '-in', artFile, '-sigfile', &#96;&#36;{bp}.sig&#96;]);
  if (!sig.ok) why.push('chữ ký không khớp các byte của sản phẩm');
  // 3) identity + issuer
  const san = (ossl(['x509', '-in', bp, '-noout', '-ext', 'subjectAltName']).out.match(/URI:(&#92;S+)/) || [])[1];
  const iss = (ossl(['x509', '-in', bp, '-noout', '-text']).out.match(/57264&#92;.1&#92;.8:&#92;s*&#92;n[^&#92;n]*?(https:&#92;/&#92;/&#92;S+)/) || [])[1];
  if (san !== EXPECT.identity) why.push(&#96;danh tính SAN là &#36;{san}, không phải &#36;{EXPECT.identity}&#96;);
  if (iss !== EXPECT.issuer) why.push(&#96;issuer là &#36;{iss}, không phải &#36;{EXPECT.issuer}&#96;);
  // 4) must be in the log with inclusion proof
  const idx = log.findIndex((e) =&gt; e.artifactSha256 === sha256(art) &amp;&amp; e.signatureB64 === bundle.signatureB64);
  if (idx &lt; 0) why.push('không có dòng nào trong sổ công khai khớp (digest + chữ ký)');
  else if (!verifyInclusion(leaves[idx], idx, leaves.length, inclusionPath(idx, leaves), root)) why.push('bằng chứng nằm-trong-sổ sai');
  console.log(&#96;&#36;{why.length ? '✘' : '✔'} &#36;{label}&#36;{why.length ? '&#92;n    - ' + why.join('&#92;n    - ') : ' → hợp lệ (chuỗi, chữ ký, danh tính, sổ)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải cosign thật) — các bước theo docs.sigstore.dev (verify): chữ ký, chứng chỉ, danh tính, sổ công khai
✔ A. bản chính chủ → hợp lệ (chuỗi, chữ ký, danh tính, sổ)
✘ B. cùng bundle, kiểm theo giờ "1 giờ sau" mà không dùng giờ ghi sổ
    - chứng chỉ không hợp lệ ở thời điểm kiểm (certificate has expired)
✔ C. cùng bundle, 1 giờ sau, dùng giờ ghi sổ → hợp lệ (chuỗi, chữ ký, danh tính, sổ)
✘ D. sản phẩm bị sửa 1 byte
    - chữ ký không khớp các byte của sản phẩm
    - không có dòng nào trong sổ công khai khớp (digest + chữ ký)
✘ E. kẻ xấu: chứng chỉ thật + chữ ký đúng + có trong sổ, nhưng là workflow của hắn
    - danh tính SAN là https://github.com/attacker/labflow-fork/.github/workflows/release.yml@refs/heads/main, không phải https://github.com/labflow/api/.github/workflows/release.yml@refs/heads/main
✘ F. chữ ký đúng, danh tính của hắn, và không có trong sổ
    - danh tính SAN là https://github.com/attacker/labflow-fork/.github/workflows/release.yml@refs/heads/main, không phải https://github.com/labflow/api/.github/workflows/release.yml@refs/heads/main
    - không có dòng nào trong sổ công khai khớp (digest + chữ ký)</div>
<p>The output above is captured as-is from the run, so its labels are in Vietnamese. In English: <strong>A</strong> = genuine artifact → valid (chain, signature, identity, log); <strong>B</strong> = same bundle checked "1 hour later" without using the log time → fails because the certificate has expired; <strong>C</strong> = same bundle, 1 hour later, using the log time → valid; <strong>D</strong> = artifact changed by 1 byte → the signature does not match and no log entry matches; <strong>E</strong> = attacker with a genuine certificate, correct signature and a log entry but running his own workflow → fails because the identity (SAN, the certificate's alternative-name field) is the attacker's repo, not the expected one; <strong>F</strong> = correct signature, the attacker's identity and no log entry → fails on both identity and log. A ✔ means a check passed, a ✘ means rejected.</p>
<p>Read carefully: <strong>C</strong> shows that an expired certificate still verifies correctly if you use the log time (B fails because it uses "verification time"). <strong>E</strong> is the most expensive lesson: the attacker has a <em>completely genuine</em> certificate from the same CA, a correct signature and a log entry — only the <strong>identity</strong> (the attacker/labflow-fork repo) exposes him. The public Fulcio issues certificates to <em>anyone</em> who can prove their own identity; so "valid signature" without an identity check means nothing.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using a catch-all regex "to make it pass".</strong> cosign has <code>--certificate-identity-regexp</code> and <code>--certificate-oidc-issuer-regexp</code> (pattern matching). Writing <code>'.*'</code> for both means "anyone may have signed" — the check stays green and the safety is zero. Use the exact-match flags; if you need to match several releases, use a regexp <em>anchored at both ends</em> (<code>^…$</code>) that pins the organisation, repo, workflow file and ref shape — the script in "Verify before deploy" does exactly that. Neither shellcheck nor actionlint catches this (see below) — it is a semantic bug only a reviewer can see.</p></div>

<h3>Signing in GitHub Actions: a real workflow, four places that matter</h3>
<p>The workflow below builds the image, pushes it to GHCR (GitHub Container Registry), signs it by <strong>digest</strong> and verifies it straight away. The action <code>sigstore/cosign-installer@v4.1.4</code> is the version in that action's README at authoring time (09/12/2026) — check its release page before use. This version number is an <strong>external source (read from the README), not a result run in this lesson</strong>: if <code>@v4.1.4</code> does not resolve (Actions reports the ref/tag cannot be found), use the latest tag on the Releases page of the <code>sigstore/cosign-installer</code> action itself. The actions here are not yet pinned by SHA, exactly what lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a> will fix.</p>
<pre><code class="language-yaml">name: release
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  image:
    runs-on: ubuntu-24.04
    permissions:
      contents: read      # read the source
      packages: write     # push image to GHCR
      id-token: write     # ask for an OIDC token for keyless signing
    env:
      IMAGE: ghcr.io/labflow/api
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ github.token }}
      - uses: docker/setup-buildx-action@v3
      - id: build
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: &#36;{{ env.IMAGE }}:&#36;{{ github.ref_name }}
      - uses: sigstore/cosign-installer@v4.1.4
      # sign by digest, never by tag
      - name: sign-image
        env:
          DIGEST: &#36;{{ steps.build.outputs.digest }}
        run: cosign sign --yes "&#36;{IMAGE}@&#36;{DIGEST}"
      # verify right after signing
      - name: verify-image
        env:
          DIGEST: &#36;{{ steps.build.outputs.digest }}
          IDENTITY: https://github.com/&#36;{{ github.repository }}/.github/workflows/release.yml@&#36;{{ github.ref }}
        run: |
          cosign verify "&#36;{IMAGE}@&#36;{DIGEST}" &#92;
            --certificate-identity "&#36;{IDENTITY}" &#92;
            --certificate-oidc-issuer https://token.actions.githubusercontent.com</code></pre>
<ul>
<li><strong><code>id-token: write</code></strong>: GitHub's docs say the job must be granted this permission to request an OIDC token. It is a <em>narrow</em> permission (it only requests a token) but it is the key to the whole mechanism — grant it per job, not for the whole workflow. Least privilege: <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">lesson 8.3</a>.</li>
<li><strong><code>cosign sign --yes "&#36;{IMAGE}@&#36;{DIGEST}"</code></strong>: signs by the digest taken from the build step. The cosign README says to sign by digest, not by tag, because a tag can point elsewhere and you may sign something you did not intend. <code>--yes</code> skips the confirmation prompt so it can run unattended.</li>
<li><strong>The identity to verify</strong> is <code>https://github.com/&lt;repo&gt;/.github/workflows/release.yml@&lt;ref&gt;</code>: the ref (branch or tag) is <em>part</em> of the identity. This workflow runs on a tag, so the ref looks like <code>refs/tags/v1.2.0</code> — every release has a different ref (v1.2.1 will be <code>refs/tags/v1.2.1</code>), so the pre-deploy check must accept <em>a shape</em> of ref, not one fixed value.</li>
<li><strong>Self-verify after signing</strong>: if signing fails silently you learn it in CI, not during a late-night deploy.</li>
</ul>
<p>Check the syntax for real with actionlint (installed on the authoring machine), alongside a "sloppy" version to see what the machine catches and what it does not; then check the deploy script of the next section with shellcheck. This is the sloppy version, <code>bad/release-bad.yml</code>:</p>
<pre><code class="language-yaml">name: release-bad
on:
  push:
    tags: ['v*']
permissions:
  contents: read
  packages: write
  id-token: write
jobs:
  image:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: sigstore/cosign-installer@v4.1.4
      - name: sign-image
        run: |
          echo "Signing: &#36;{{ github.event.head_commit.message }}"
          cosign sign --yes ghcr.io/labflow/api:&#36;{{ github.ref_name }}
      - name: verify-image
        run: cosign verify ghcr.io/labflow/api:&#36;{{ steps.build.outputs.digest }}</code></pre>
<div class="out">$ actionlint labflow/.github/workflows/release.yml
(không lỗi)

$ actionlint bad/release-bad.yml
chay/dso-7-3-cosign/bad/release-bad.yml:16:33: "github.event.head_commit.message" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
chay/dso-7-3-cosign/bad/release-bad.yml:20:52: property "build" is not defined in object type {} [expression]
   |
20 |         run: cosign verify ghcr.io/labflow/api:&#36;{{ steps.build.outputs.digest }}
   |                                                    ^~~~~~~~~~~~~~~~~~~~~~~~~~
thoát=1

$ shellcheck -s bash labflow/scripts/verify-before-deploy.sh
(không lỗi)

$ shellcheck -s bash bad/verify-bad.sh
chay/dso-7-3-cosign/bad/verify-bad.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
chay/dso-7-3-cosign/bad/verify-bad.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-3-cosign/bad/verify-bad.sh:4:15: note: Double quote to prevent globbing and word splitting. [SC2086]
thoát=1</div>
<p>actionlint catches exactly two bugs in the sloppy version: putting <code>github.event.head_commit.message</code> straight into <code>run:</code> (script injection — the commit author controls the shell of a runner that holds <code>id-token: write</code>; lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>) and referencing a <code>build</code> step that does not exist. It does <em>not</em> catch signing by tag (<code>:&#36;{{ github.ref_name }}</code>) — that only shows up when read with intent. And re-read the YAML with js-yaml to be sure the indentation is right:</p>
<div class="out">khoá cấp cao: name, on, permissions, jobs
quyền của job image: {"contents":"read","packages":"write","id-token":"write"}
số bước: 7</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cosign, no real GHCR or GitHub) — on your machine you should see:</strong> push a tag <code>v0.0.1</code> to a test repo of yours; the <code>image</code> job is green; the <code>sign-image</code> step log shows cosign reporting that it signed and recorded in the public log; the <code>verify-image</code> step prints the verification result and exits 0. <strong>Done when:</strong> changing <code>--certificate-identity</code> to a different workflow name makes the verify step <em>fail</em>.</p></div>

<h3>Verify before deploy: a script for the VPS</h3>
<p>A signature is only useful if something <em>checks</em> it before running. With the "pull the image, swap the container" style of deploy, put the check right before the swap. The script below refuses tag addresses (accepts only <code>@sha256:…</code>) and passes only when the identity matches an <strong>anchored regexp</strong> (it passed shellcheck above — re-run after switching from exact match to regexp; see "no errors" in output 05):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run before swapping the container
set -euo pipefail
IMAGE="&#36;{1:?cách dùng: verify-before-deploy.sh ghcr.io/labflow/api@sha256:&lt;digest&gt;}"
case "$IMAGE" in
  *@sha256:*) ;;
  *) echo "từ chối: phải là địa chỉ theo digest (@sha256:…), không phải tag" &gt;&amp;2; exit 2 ;;
esac
# regexp ANCHORED at both ends: this repo, this release.yml, ref only a semver tag vX.Y.Z
DEFAULT_RE='^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$'
# other repo/tag: set IDENTITY_REGEXP from reviewed config, not by hand at deploy time
IDENTITY_RE="&#36;{IDENTITY_REGEXP:-$DEFAULT_RE}"
if cosign verify "$IMAGE" &#92;
    --certificate-identity-regexp "$IDENTITY_RE" &#92;
    --certificate-oidc-issuer https://token.actions.githubusercontent.com &gt;/dev/null; then
  echo "chữ ký hợp lệ — được phép deploy $IMAGE"
else
  echo "KHÔNG hợp lệ — dừng deploy" &gt;&amp;2
  exit 1
fi</code></pre>
<p>Why does the script no longer hard-code one tag? The earlier version pinned <code>…@refs/tags/v1.2.0</code>, so an image v1.2.1 signed by the <em>right</em> workflow was still rejected, and the script had to be edited for every release. Now the identity is checked with the regexp <code>^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$</code> (through the <code>--certificate-identity-regexp</code> flag). Read it piece by piece: <code>^</code> and <code>$</code> anchor both ends so the string must match <em>entirely</em>, not merely contain the pattern somewhere; <code>&#92;.</code> is a literal dot (not "any character"); <code>labflow/api/</code> ends in <code>/</code> so a repo <code>labflow/api-fork</code> does not slip through; <code>v[0-9]+&#92;.[0-9]+&#92;.[0-9]+</code> accepts only semver tags <code>vX.Y.Z</code>, so an image signed from the <code>refs/heads/main</code> branch, or an odd tag such as <code>v1.2.0-evil</code>, is rejected. This is a <strong>narrow</strong> regexp, nothing like the <code>'.*'</code> in the trap above. The price: anyone who can push a <code>vX.Y.Z</code> tag to the repo gets their workflow to sign — so enable tag protection/rulesets (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">8.3</a>). For another repo or tag shape, set the <code>IDENTITY_REGEXP</code> variable from reviewed config, not by hand at deploy time.</p>
<p>The flags <code>--certificate-identity-regexp</code> (and the exact-match <code>--certificate-identity</code>) and <code>--certificate-oidc-issuer</code> appear in Sigstore's verify documentation; the GitHub Actions issuer is <code>https://token.actions.githubusercontent.com</code> (do not confuse it with <code>https://github.com/login/oauth</code> — that is the issuer when a <em>person</em> logs in to GitHub to sign by hand). Going from this script to an automatic Kubernetes policy is the topic of <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">lesson 7.5</a>; richer build provenance is <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">lesson 7.4</a>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cosign and no registry) — on your machine you should see:</strong> run the script with an image signed by the workflow above at tag <code>v1.2.0</code> and then at <code>v1.2.1</code> ⇒ both print the "valid signature — deploy allowed" message and exit 0; an image signed from a run on the <code>main</code> branch ⇒ the "NOT valid" message, exit 1; run it with an image you <code>docker push</code>ed by hand from your own machine (no signature from the workflow) ⇒ it prints the "NOT valid — stop deploy" message and exits 1. Pass a tag address ⇒ exit 2.</p></div>

<h3>Not only images: signing files (blobs) and attaching content</h3>
<p>For release files (tarballs, binaries, the SBOM from <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a>, the VEX from <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a>), use <code>sign-blob</code> and keep the <em>bundle</em> (one file packing signature + certificate + log proof) next to the file. Commands following the cosign README:</p>
<pre><code class="language-bash"># in a job with id-token: write — sign the file, write the bundle
cosign sign-blob labflow-api-1.2.0.tgz --bundle labflow-api-1.2.0.tgz.sigstore.json --yes

# receiving side — check file + bundle + an identity matching the anchored regexp (semver tags of the right workflow only)
cosign verify-blob labflow-api-1.2.0.tgz &#92;
  --bundle labflow-api-1.2.0.tgz.sigstore.json &#92;
  --certificate-identity-regexp "^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$" &#92;
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"

# attach a "statement" (for example an SBOM) to the image: cosign attest — see docs.sigstore.dev
cosign attest --type custom --predicate sbom.json "$IMAGE@$DIGEST"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cosign) — on your machine you should see:</strong> <code>sign-blob</code> produces a <code>.sigstore.json</code> file; <code>verify-blob</code> with the right identity reports successful verification; change one byte of the file and verify again — it errors. cosign versions change fast (the release page at authoring time showed v3.1.6) — check <code>cosign sign-blob --help</code> on your machine if a flag differs. Image signatures in the current docs use the OCI referrers spec, and <code>cosign tree IMAGE</code> lists what is attached to the image; the older style is an extra tag ending in <code>.sig</code>.</p></div>

<h3>A signature says nothing about "good or bad"</h3>
<p>Keyless signing answers "<em>which identity produced these bytes</em>". It does <strong>not</strong> answer "are these bytes safe". Real incidents teach exactly this:</p>
<table>
<thead><tr><th>Incident (source)</th><th>Would the signature/identity have saved you?</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td><a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">Ultralytics on PyPI (PyPI blog, 11/12/2024)</a>: a GitHub Actions workflow was hijacked, then the PyPI token; versions 8.3.41, 8.3.42, 8.3.45, 8.3.46 were affected</td><td>If the attacker controls the workflow, that same workflow can sign — a signature with the "right identity" on a malicious build.</td><td>Hardening the workflow (permissions, untrusted input) is chapter 8; signing does not replace it.</td></tr>
<tr><td><a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">xz-utils 29/03/2024, CVE-2024-3094</a>: a backdoor inside the upstream release</td><td>An identity that is "the right source" does not guarantee the source is clean.</td><td>You need other layers: SBOM, anomaly watching, fewer dependencies.</td></tr>
<tr><td><a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov 2021</a>: a script downloaded in CI was modified</td><td>If the script is signed and the pipeline <em>verifies</em> it before running, the modified copy is blocked.</td><td>Whatever you download and run must have its source checked; no blind "curl | bash".</td></tr>
</tbody>
</table>
<div class="kv-grid">
<div class="kv"><span class="k">A keyless signature proves</span><span class="v">the bytes match the signature; the signature came from identity X (workflow, ref) and was written to a public log at some time.</span></div>
<div class="kv"><span class="k">It does not prove</span><span class="v">that the code is bug-free, the workflow was not hijacked, the image runs (green build ≠ working), or the components inside have no vulnerabilities.</span></div>
</div>

<h3>How it works at a company</h3>
<ul>
<li><strong>Sign in CI, not by hand</strong>: the signing identity is the release workflow, not one person's email; someone leaving the team breaks nothing. Hand-signing from a personal machine (browser login) is for experiments only.</li>
<li><strong>Sign together with the release</strong>: image + SBOM + (if any) VEX + provenance travel together so the customer has "evidence from the pipeline" at audit time (ISO 27001, SOC 2 — outsourcing clients' security checklists often ask "where did this image come from").</li>
<li><strong>Verify at the door of the runtime environment</strong>: a script like the one above for VMs, an admission policy for Kubernetes (7.5). Verifying only in CI but not at the deploy door lets anyone who pushes straight to the registry through.</li>
<li><strong>Private/sensitive repos: remember that public keyless writes the repo and workflow names to a public log</strong> (see the callout in the 10-minute certificate section). Ask the security team before enabling it; if that is unacceptable, choose self-hosted Sigstore or a KMS key as in the table below.</li>
<li><strong>The expected identity lives in reviewed code</strong> (a config file); changing it is a change that needs an approver, not a flag someone edits on a whim.</li>
<li><strong>Do not confuse "cosign" with "keyless only".</strong> cosign also signs with a key held by KMS/HSM (for example <code>cosign sign --key awskms://…</code>) — the choice when the environment is air-gapped (no Internet to Fulcio/Rekor) or the repo is private. Comparison right below.</li>
<li><strong>An intern DevOps in week one</strong> typically: reads a workflow with <code>id-token: write</code> and asks "what does this step request, what does it sign"; adds a verify step to the pipeline; explains to developers why deploy rejects a "self-pushed" image. A client project may use Jenkins/GitLab/Azure DevOps — the workflow-identity idea stays, only the OIDC provider differs (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">8.8</a>).</li>
</ul>
<table>
<thead><tr><th>Criterion</th><th>Keyless (public Fulcio + Rekor)</th><th>KMS/HSM key (<code>--key awskms://…</code>)</th></tr></thead>
<tbody>
<tr><td>Identity proven</td><td>workflow + ref inside a short-lived certificate</td><td>"who may call Sign on the KMS key" (IAM) — says nothing about which workflow</td></tr>
<tr><td>Long-lived key</td><td>none</td><td>yes, inside KMS/HSM (not exportable); you manage access and rotation</td></tr>
<tr><td>Exposes repo/workflow names</td><td>yes, in the public log</td><td>no workflow identity in the signature; whether it still goes to the public log depends on cosign flags — check <code>cosign sign --help</code></td></tr>
<tr><td>Air-gapped</td><td>needs Fulcio/Rekor (public or self-hosted)</td><td>internal KMS/HSM works; verify with the public key</td></tr>
<tr><td>Running cost</td><td>free for the public instance</td><td>pay for KMS, run your own IAM and access logs</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cosign and no KMS) — syntax as cosign describes it, check <code>cosign sign --help</code> on your machine:</strong> <code>cosign sign --key awskms:///alias/labflow-release "&#36;IMAGE@&#36;DIGEST"</code> to sign and <code>cosign verify --key awskms:///alias/labflow-release "&#36;IMAGE@&#36;DIGEST"</code> to verify. With a key, the verifier holds the <em>public key</em> and does not check a workflow identity.</p></div>

<h3>With cuongthai.com: how it works today, and when this becomes worth it</h3>
<div class="note-ct">Today cuongthai.com builds the image on the home machine and pushes it to GHCR; the VPS pulls and swaps via <code>deploy-nha.sh</code>; GitHub Actions only runs lint/typecheck. With that setup the "signature" is naturally: who may push to GHCR and who can SSH into the home machine. One person, one VPS, an image nobody else downloads — keyless signing brings almost nothing yet, because nobody but you needs to trust it. Keyless signing makes sense when (1) outsiders download the image/file or a customer needs evidence, (2) several people/robots may push to the registry, (3) the build runs in CI so the "workflow" identity carries real information. If you build on the home machine you can usually only sign by hand (logging in with one of your own accounts): the signature says "the owner signed", not "a clean pipeline built this". One free habit to adopt right now: pin the image by digest, like the lesson of 23/09/2026 — the script pushed <code>HEAD</code> at push time instead of the commit it had deployed ⇒ 26 undeployed commits reached GitHub; fixing one identifier (commit SHA or digest) at the start and using only that is the same spirit as "sign/verify by digest, never by a movable tag".</div>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher): "What is keyless signing, and how does it differ from signing with a normal key?"</strong> Sample: keyless holds no long-lived key; the job requests an OIDC token, Fulcio issues a short-lived certificate (10 minutes per the Sigstore docs) naming the workflow identity, signs with a throwaway key then drops it, and the signature is written to Rekor. Follow-up: "what if the key leaks?" — the throwaway key is deleted right away, so the window of abuse is minutes. Common mistake: saying "keyless means no keys" (there is a key, just a temporary one).</p>
<p><strong>2 (fresher → 1 year): "The certificate expires after 10 minutes — how do you verify the signature next year?"</strong> Sample: check the certificate at the signing time vouched for by a third party, not now: a signed timestamp from a TSA (cosign 3, Rekor v2) or the log time signed by Rekor v1. Follow-up: "does the append-only log protect that time?" — no: the Sigstore docs say Rekor v1's time is outside the append-only data and rests on trusting Rekor's clock, which is why the TSA was added. With neither, you would have to trust the signer's own claim. Common mistake: saying "cosign renews the certificate automatically".</p>
<p><strong>3 (1–2 years): "Which command do you use to verify an image before deploy, and which flag matters most?"</strong> Sample: <code>cosign verify IMAGE@sha256:… --certificate-identity … --certificate-oidc-issuer …</code>; what matters is the exact identity of the release workflow and the right issuer. Follow-up: "why not use regexp .*?" — anyone can get a Fulcio certificate, so a broad regexp accepts other people's signatures. Common mistake: checking only "has a signature" or verifying by tag.</p>
<p><strong>4 (3+ years): "Your workflow gets hijacked (like Ultralytics) — what does keyless signing still protect?"</strong> Sample: the signature still looks "valid" because the real workflow signed; protection sits in the earlier layers: least privilege, no untrusted input inside <code>run:</code>, environments with approvers, actions pinned by SHA, one-shot runners; plus provenance (7.4) and watching the public log for your own identity to spot unexpected signatures. Follow-up: "how do you know there was an unexpected signature?" — query the log by identity/digest. Common mistake: treating a signature as proof of "clean".</p>
<p><strong>5 (2–3 years): "The company has private repos and an air-gapped network. Is keyless signing suitable?"</strong> Sample: public keyless writes the repo and workflow names to a public log, and needs Internet access to Fulcio/Rekor; for private/air-gapped setups consider self-hosted Sigstore (run Fulcio + Rekor yourself) or signing with a key held by KMS/HSM (<code>cosign sign --key awskms://…</code>) and verifying with the public key. Trade-off: a KMS key is a long-lived key (access control, rotation) and does not tell you which workflow signed; a private Sigstore has to be operated. (Not run in this lesson.) Common mistake: saying "cosign is keyless only", or assuming a private repo leaks nothing to the public log.</p>

<h3>Step-by-step run (on your machine)</h3>
<p>The commands below need only openssl 3.x plus the stock <code>printf</code>, <code>cp</code>, <code>dd</code> (macOS: <code>/usr/bin/openssl</code> is LibreSSL and may not support <code>-rawin</code> — use OpenSSL 3.x; Windows: openssl ships with Git Bash). Reproduce demo 1 your way; each command is numbered (1)–(8):</p>
<pre><code class="language-bash"># (1) create the fake "artifact" (not openssl)
printf 'labflow-api 1.2.0&#92;n' &gt; labflow-api-1.2.0.tgz
# (2) openssl: generate the private key
openssl genpkey -algorithm ed25519 -out signer.key
# (3) openssl: derive the public key
openssl pkey -in signer.key -pubout -out signer.pub
# (4) openssl: sign
openssl pkeyutl -sign -inkey signer.key -rawin -in labflow-api-1.2.0.tgz -out art.sig
# (5) openssl: verify the original
openssl pkeyutl -verify -pubin -inkey signer.pub -rawin -in labflow-api-1.2.0.tgz -sigfile art.sig
# (6) make a copy to tamper with
cp labflow-api-1.2.0.tgz sua.tgz
# (7) change 1 byte of the copy
printf 'X' | dd of=sua.tgz bs=1 seek=3 conv=notrunc
# (8) openssl: verify the tampered copy
openssl pkeyutl -verify -pubin -inkey signer.pub -rawin -in sua.tgz -sigfile art.sig</code></pre>
<p>There are 5 openssl commands (2, 3, 4, 5, 8), of which the first 4 (2–5) run before the tampering; (1), (6) and (7) are not openssl. Command (5) — <code>openssl pkeyutl -verify</code> on the original — prints "Signature Verified Successfully"; command (8) errors and exits non-zero (same as lines 3–4 of the output in the Problem section). Next step (needs cosign + a GitHub repo of yours): follow the workflow above.</p>
<div class="callout ok"><p><strong>Project milestone 7 (the Secure Pipeline for LabFlow)</strong> gathers SBOM + signing + provenance in the chapter 7 lab (7.6). Keep: the <code>release.yml</code> workflow above and the <code>verify-before-deploy.sh</code> script — they are the raw material of the milestone.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run commands (1)–(8) above; note the message of command (5) (original) and of command (8) (1 byte changed).</li>
<li>Write in words: "what can someone holding <code>signer.key</code> do that keyless prevents?" (hint: line 5 in the Problem section, and cases C/E in Run 2).</li>
<li>In <code>release.yml</code>, change the trigger to the <code>main</code> branch and fix <code>IDENTITY</code> so verify is still correct — what does the identity end with? Would the regexp in <code>verify-before-deploy.sh</code> still accept that image, and why should (or should) it not?</li>
<li>Read <code>bad/release-bad.yml</code> from the lesson and spot 3 bugs (2 that actionlint catches, 1 it does not).</li>
</ol><p><strong>Done when:</strong> you can explain in three sentences why <code>--certificate-identity-regexp '.*'</code> makes verification useless, and you identified that in step 3 the identity must end with <code>@refs/heads/main</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">keyless signing</span><span class="v">signing with a throwaway key tied to an identity, no key stored.</span></div>
<div class="kv"><span class="k">Fulcio (Sigstore's CA)</span><span class="v">issues short-lived certificates after checking an OIDC token.</span></div>
<div class="kv"><span class="k">Rekor (append-only public log)</span><span class="v">where signatures are recorded so anyone can re-check.</span></div>
<div class="kv"><span class="k">certificate identity</span><span class="v">the workflow + ref that signed; the thing you must check when verifying.</span></div>
<div class="kv"><span class="k">OIDC issuer</span><span class="v">who issued the token: for Actions it is token.actions.githubusercontent.com.</span></div>
<div class="kv"><span class="k">bundle</span><span class="v">a file holding signature, certificate and log proof for offline verification.</span></div>
<div class="kv"><span class="k">KMS key</span><span class="v">a long-lived signing key held inside a KMS/HSM, used instead of keyless for private or air-gapped setups.</span></div>
<div class="kv"><span class="k">digest</span><span class="v">the immutable identifier of an image; sign and verify by it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A long-lived-key signature only proves "someone holds the key"; a leaked key lets an attacker sign as if genuine.</li>
<li>Keyless: OIDC token → Fulcio issues a 10-minute certificate → sign with a throwaway key → record in Rekor → discard the key; that log is public so repo/workflow names are exposed — sensitive repos use self-hosted Sigstore or a KMS key.</li>
<li>An expired certificate can still be verified because we check it at the signing time, proven by a TSA timestamp or by the Rekor v1 log time.</li>
<li>Verification must check the identity (identity + issuer) exactly or with an end-to-end anchored regexp; a broad regexp such as <code>.*</code> makes the signature meaningless.</li>
<li>Sign by digest and verify right before deploy; actionlint/shellcheck catch syntax and injection bugs but not semantic ones.</li>
<li>A signature says "who built it", not "it is clean"; a hijacked workflow can still sign — hence chapter 8.</li>
</ul>

<p>Read more:</p>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Sigstore documentation</span><span class="lc-sub">Official source on cosign, Fulcio, Rekor and how to verify.</span></span>
</a>
<a class="link-card" href="https://github.com/sigstore/fulcio/blob/main/docs/oid-info.md" target="_blank" rel="noopener">
  <span class="lc-ico">🔖</span>
  <span class="lc-body"><span class="lc-title">OID table in Fulcio certificates</span><span class="lc-sub">Which OID holds each field (issuer, build signer, repo, ref) in the certificate.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/concepts/security/openid-connect" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitHub: OpenID Connect in Actions</span><span class="lc-sub">Which claims the OIDC token carries and what id-token: write is for.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">A linter for GitHub Actions workflows, including script-injection warnings via expressions.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Ký số</span>
<h2>Ký keyless: không giữ khoá nào, chữ ký vẫn nói được "ai dựng ra thứ này, ở workflow nào"</h2>
<p class="lead">Con dấu niêm phong chỉ có giá trị khi người nhận biết dấu của ai và biết dấu đó không bị đánh cắp. <strong>Sigstore cosign</strong> (bộ công cụ ký mã nguồn mở của dự án Sigstore) bỏ hẳn chuyện giữ chìa khoá dài hạn: mỗi lần ký, runner (máy chạy CI) xin một <em>chứng chỉ sống 10 phút</em> gắn với danh tính của chính workflow, ký, rồi vứt khoá đi; chữ ký được ghi vào một <em>sổ công khai chỉ-ghi-thêm</em>. Bài này dạy bạn hiểu từng mảnh bằng cách tự dựng bản thu nhỏ bằng openssl thật, rồi viết workflow ký ảnh trong GitHub Actions và đoạn kiểm chữ ký trước khi deploy.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3 — Phát hành</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">15.2 — Dựng ảnh một lần</a>: action <code>actions/attest</code> ký một tuyên bố nguồn gốc (attestation) bằng Sigstore, kiểm bằng <code>gh attestation verify</code>, và đổi một byte là không còn khớp. Còn <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">6.3 — OIDC</a> dạy workflow đổi token OIDC lấy quyền, khỏi lưu bí mật dài hạn.</p></div>
<p>Hai bài đó cho bạn nút bấm. Bài này mở nắp xem bên trong: Fulcio và Rekor là gì, vì sao chứng chỉ 10 phút vẫn kiểm được sau một năm, công cụ <code>cosign</code> (dùng được cho cả ảnh lẫn tệp bất kỳ, không riêng GitHub) làm gì khác, và quan trọng nhất — <strong>kiểm chữ ký phải hỏi câu gì</strong>, vì kiểm sai câu thì chữ ký thành đồ trang trí. Nối tiếp: <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1 SBOM</a> là bảng thành phần, <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2 VEX</a> là tờ xác nhận lỗ hổng; chữ ký ở bài này là thứ đóng dấu lên cả hai.</p>

<h3>Vấn đề: chữ ký bằng khoá dài hạn chỉ chứng minh "ai đó đang giữ khoá"</h3>
<p>Cách ký truyền thống: tạo một cặp khoá (khoá riêng để ký, khoá công khai để người khác kiểm), cất khoá riêng ở đâu đó, và CI dùng nó mỗi lần phát hành. Chạy thật bằng openssl (Ed25519, một kiểu chữ ký số hiện đại); sản phẩm là một tệp giả <code>labflow-api-1.2.0.tgz</code> do script tạo:</p>
<div class="out">sản phẩm: labflow-api-1.2.0.tgz (8090 byte)
sha256  : 72af201f0fbc3d6f62ad3301a3882537e7a826f668556c3c0954b1ea01a813b3</div>
<div class="out">1) tạo cặp khoá Ed25519: signer.key (riêng) + signer.pub (công khai)
2) ký sản phẩm: chữ ký 64 byte
3) xác minh bản gốc      → Signature Verified Successfully
4) xác minh bản sửa 1 byte → THẤT BẠI (openssl: provider signature failure) (ok=false)
5) kẻ xấu có signer.key ký bản độc hại, xác minh bằng signer.pub → Signature Verified Successfully
   ⇒ chữ ký chỉ chứng minh "ai đó giữ khoá", không nói ai/ở đâu/lúc nào</div>
<p>Dòng 4 là điều ta muốn: sửa <strong>một byte</strong> là xác minh thất bại. Dòng 5 là điều ta sợ: ai có <code>signer.key</code> — vì CI bị lộ bí mật như <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov 2021</a> (script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài) — ký bản độc hại <em>vẫn qua mặt</em> khoá công khai cũ. Chữ ký không nói được ai ký, từ đâu, lúc nào. Cất khoá trong kho bí mật rồi xoay định kỳ thì giảm rủi ro nhưng thêm việc vận hành (người học nhớ lại bài về bí mật ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "có chữ ký là tin được".</strong> Chữ ký chỉ trả lời "các byte này khớp với một khoá". Nó chỉ có nghĩa khi bạn <em>biết khoá đó thuộc về ai</em> và <em>khoá chưa bị lộ</em>. Keyless đổi câu hỏi từ "khoá nào" sang "danh tính nào" — và danh tính là thứ bạn phải kiểm tường minh (phần sau).</p></div>

<h3>Keyless trong một hình: thẻ ra vào tạm và sổ công chứng</h3>
<p>Liên tưởng: thay vì phát cho mỗi nhân viên một chìa khoá vĩnh viễn, toà nhà phát <strong>thẻ khách 10 phút</strong> sau khi bảo vệ đối chiếu giấy tờ, ghi tên vào <strong>sổ ở sảnh mà ai cũng đọc được nhưng không ai xé được trang</strong>. Hết 10 phút thẻ vô dụng; nhưng sổ vẫn nói "10h02 ngày đó, người này đã vào". Đây là bản đồ thật của Sigstore:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy token OIDC</span><span class="lz-d">Job CI xin nhà cung cấp danh tính (GitHub) một token: "tôi là workflow release.yml của kho labflow/api, nhánh/tag này". Cần quyền <code>id-token: write</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sinh khoá tạm</span><span class="lz-d">Cặp khoá chỉ sống trong job, không bao giờ lưu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Fulcio cấp chứng chỉ</span><span class="lz-d">Fulcio (CA — nơi cấp chứng chỉ — của Sigstore) kiểm token rồi cấp chứng chỉ X.509 hiệu lực 10 phút, ghi danh tính vào đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ký + ghi sổ</span><span class="lz-d">Ký digest của ảnh/tệp bằng khoá tạm; chữ ký + chứng chỉ được ghi vào Rekor.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Vứt khoá</span><span class="lz-d">Không còn gì để đánh cắp sau khi job xong.</span></div>
</div>
<div class="kv-grid">
<div class="kv"><span class="k">OIDC (OpenID Connect — giao thức đăng nhập dựa trên token)</span><span class="v">cách GitHub "xác nhận lời khai" của job: ký token nêu repo, ref, workflow.</span></div>
<div class="kv"><span class="k">Fulcio (CA — nơi cấp chứng chỉ)</span><span class="v">đổi token OIDC lấy chứng chỉ ngắn hạn; theo tài liệu Sigstore, chứng chỉ có hiệu lực 10 phút.</span></div>
<div class="kv"><span class="k">Rekor (sổ công khai — transparency log)</span><span class="v">sổ chỉ-ghi-thêm, mục đã ghi không bị sửa hay xoá; có bản công khai ở rekor.sigstore.dev.</span></div>
<div class="kv"><span class="k">cosign</span><span class="v">công cụ dòng lệnh ký/kiểm ảnh container và tệp (sign, verify, sign-blob, verify-blob, attest).</span></div>
<div class="kv"><span class="k">digest (mã băm nội dung)</span><span class="v">chuỗi sha256:… định danh đúng các byte của ảnh; tag như v1.2.0 thì có thể bị trỏ sang ảnh khác.</span></div>
</div>
<p>Trong Sigstore còn nhiều chi tiết (nhật ký riêng cho chứng chỉ của Fulcio, dấu thời gian…); bài này giữ đường chính. Đọc thêm ở docs.sigstore.dev (link cuối bài).</p>

<h3>Chạy thử 1: tự làm "Fulcio mini" để nhìn thấy chứng chỉ 10 phút</h3>
<p>Phần openssl (khoá, chứng chỉ X.509, chữ ký) là <strong>thật</strong>. Phần giả — nhà cung cấp danh tính, Fulcio, Rekor — do tôi tự viết bằng Node để bạn thấy từng bước; <strong>không phải mã của Sigstore</strong>. Đây là hàm "Fulcio mini": kiểm token, kiểm chứng minh sở hữu khoá, rồi cấp chứng chỉ có danh tính trong SAN (Subject Alternative Name — trường "tên thay thế" của chứng chỉ) và nhà phát hành token trong phần mở rộng OID 1.3.6.1.4.1.57264.1.8 (theo bảng OID của Fulcio, đây là "Issuer V2"):</p>
<pre><code class="language-javascript">function fulcioMini(tok, popPub, popSig) {
  const [h, b, s] = tok.split('.');
  if (!crypto.verify(null, Buffer.from(&#96;&#36;{h}.&#36;{b}&#96;), idp.publicKey, Buffer.from(s, 'base64url'))) throw new Error('token: chữ ký IdP sai');
  const c = JSON.parse(Buffer.from(b, 'base64url'));
  const t = Math.floor(Date.now() / 1000);
  if (c.aud !== 'sigstore') throw new Error('token: sai aud');
  if (c.exp &lt; t) throw new Error('token: hết hạn');
  const pop = ossl(['pkeyutl', '-verify', '-pubin', '-inkey', popPub, '-rawin', '-in', 'pop.txt', '-sigfile', popSig]);
  if (!pop.ok) throw new Error('không chứng minh được sở hữu khoá');
  const fmt = (e) =&gt; new Date(e * 1000).toISOString().replace(/[-:T]|&#92;.&#92;d+/g, '');
  fs.writeFileSync(p('ext.cnf'), &#96;[v3]&#92;nkeyUsage=critical,digitalSignature&#92;nextendedKeyUsage=codeSigning&#92;n&#96; +
    &#96;subjectAltName=URI:https://github.com/&#36;{c.job_workflow_ref}&#92;n1.3.6.1.4.1.57264.1.8=ASN1:UTF8String:&#36;{c.iss}&#92;n&#96;);
  ossl(['req', '-new', '-key', 'eph.key', '-subj', '/CN=ephemeral', '-out', 'eph.csr']);
  const r = ossl(['x509', '-req', '-in', 'eph.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'eph.crt',
    '-extfile', 'ext.cnf', '-extensions', 'v3', '-not_before', fmt(t - 30), '-not_after', fmt(t - 30 + 600)]);
  if (!r.ok) throw new Error(r.out);
  return t;
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Fulcio/Rekor thật) — quy tắc theo docs.sigstore.dev: OIDC → chứng chỉ ngắn hạn → ký → ghi sổ công khai
1) token OIDC (đã giải mã phần claims):
   iss               https://token.actions.githubusercontent.com
   aud               sigstore
   sub               repo:labflow/api:ref:refs/heads/main
   repository        labflow/api
   ref               refs/heads/main
   job_workflow_ref  labflow/api/.github/workflows/release.yml@refs/heads/main
2) runner sinh cặp khoá TẠM và ký chuỗi "sub" để chứng minh sở hữu khoá
3) Fulcio mini kiểm token + chứng minh sở hữu khoá, rồi cấp chứng chỉ:
   X509v3 Subject Alternative Name: URI:https://github.com/labflow/api/.github/workflows/release.yml@refs/heads/main
   notBefore=Dec  9 08:57:00 2026 GMT | notAfter=Dec  9 09:07:00 2026 GMT
   hiệu lực = 10 phút (600 giây)
4) ký sản phẩm bằng khoá tạm, rồi xoá eph.key — còn tồn tại không? false
5) ghi sổ: logIndex 4, tổng 5 dòng, gốc Merkle 787d67317ec3ef5e…
   bundle.json giờ chứa: digest + chữ ký + chứng chỉ + thời điểm ghi — đủ để ai cũng kiểm lại</div>
<p>Đọc output: (1) token nói rõ <code>job_workflow_ref</code> — workflow nào, ref nào; (2) khoá tạm sinh tại chỗ; (3) chứng chỉ có SAN là địa chỉ của workflow và hiệu lực đúng 600 giây; (4) khoá riêng bị xoá, "còn tồn tại không? false"; (5) bản ghi vào sổ giữ đủ 4 thứ để ai cũng kiểm lại: digest, chữ ký, chứng chỉ, thời điểm. Giờ ở output là giờ máy soạn trong lần chạy đó — máy bạn sẽ ra giờ khác.</p>

<h3>Chứng chỉ chết sau 10 phút, vậy vì sao kiểm được sau một năm?</h3>
<p>Đây là câu bạn sẽ bị hỏi. Chứng chỉ hết hạn thì "thẻ" đã vô dụng, nhưng ta không hỏi "thẻ còn hạn bây giờ không" mà hỏi <strong>"lúc ký, thẻ có đang hạn không"</strong>. Bằng chứng về "lúc ký" nằm ở sổ: theo tài liệu Sigstore, Rekor ghi nhận sự kiện ký bằng một mục có dấu thời gian, và README của cosign nói chữ ký được tích hợp vào sổ khi chứng chỉ còn hiệu lực. Khi kiểm, ta so bộ ba (chữ ký, chứng chỉ, sản phẩm) với mục trong sổ. <strong>Một điểm mới cần nhớ:</strong> giờ ghi sổ đó là của Rekor v1. cosign 3 còn xin thêm một dấu thời gian có ký theo chuẩn RFC 3161 từ một bên cấp giờ riêng (TSA, <code>timestamp.sigstore.dev</code>), còn Rekor v2 không trả giờ nữa, nên ở đó dấu của TSA là bằng chứng duy nhất về lúc ký (<a href="https://docs.sigstore.dev/cosign/verifying/timestamps/" target="_blank" rel="noopener">tài liệu Sigstore</a>). Câu hỏi khi kiểm vẫn như cũ; mô phỏng bên dưới dùng cách đơn giản của Rekor v1. Phần "Chạy thử 2" ngay dưới sẽ chứng minh điều này bằng chạy thật.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lúc ký (10:00)</span><span class="lz-v">chứng chỉ hợp lệ; chữ ký + chứng chỉ vào sổ cùng giờ ghi.</span></div>
<div class="lz-layer"><span class="lz-k">10:10</span><span class="lz-v">chứng chỉ hết hạn; khoá riêng đã bị xoá từ lâu nên chẳng ai ký thêm được bằng nó.</span></div>
<div class="lz-layer"><span class="lz-k">Một năm sau</span><span class="lz-v">người kiểm hỏi "tại giờ ghi sổ, chứng chỉ còn hạn không?" — còn ⇒ chữ ký vẫn hợp lệ.</span></div>
</div>
<p>Cái "sổ" tin được vì nó chỉ-ghi-thêm. Tài liệu Sigstore mô tả Rekor là sổ cái "chống sửa đổi" xây trên một cấu trúc dữ liệu kiểm chứng được. Để bạn <em>thấy</em> tính chất đó, đây là bản mô phỏng bằng <strong>cây băm Merkle</strong> (mỗi dòng băm thành lá, hai lá băm lên thành nút, … ra một "gốc" duy nhất): thêm dòng thì gốc đổi nhưng 5 dòng đầu vẫn tái tạo đúng gốc cũ; sửa lén một dòng cũ thì gốc cũ không còn tái tạo được.</p>
<div class="out">MÔ PHỎNG (không phải Rekor thật) — chỉ mô phỏng tính chất chỉ-ghi-thêm bằng cây băm Merkle kiểu RFC 6962; không phải mã của Rekor
sổ có 5 dòng; gốc đã công bố: 787d67317ec3…
1) bằng chứng "dòng 4 nằm trong sổ": 1 mã băm (không phải cả 5 dòng)
   kiểm với gốc đã công bố → true
2) sổ thêm 2 dòng → 7 dòng, gốc mới 5490780e9d28…
   gốc của 5 dòng đầu trong sổ mới vẫn là gốc cũ? → true (sổ chỉ ghi thêm)
3) ai đó sửa lén dòng 1 của sổ
   gốc của 5 dòng đầu còn khớp gốc đã công bố? → false
   gốc mới của cả sổ: b562a05c0f2b… (khác 5490780e9d28… ⇒ người giám sát phát hiện)</div>
<p>Mô phỏng này chỉ giữ ý "sửa lén là lộ"; nó không phải Rekor và bỏ qua mọi chi tiết thật (chữ ký của sổ, nhiều người giám sát, bằng chứng nhất quán kiểu rút gọn).</p>
<div class="callout warn"><p><strong>Sổ công khai là công khai thật — kể cả khi kho là private.</strong> Với Sigstore công khai (Fulcio và Rekor do dự án Sigstore vận hành), mục trong sổ chứa chứng chỉ, mà chứng chỉ mang danh tính: tên kho, đường dẫn workflow, ref (và email nếu một <em>người</em> ký tay). Ai cũng tra được. Nội dung mã hay ảnh không lộ, nhưng <strong>tên kho private, tên workflow và nhịp phát hành</strong> thì lộ — đây là câu doanh nghiệp và phỏng vấn viên hay hỏi. Với kho private hoặc nhạy cảm có hai hướng: (a) <strong>Sigstore tự dựng</strong> (private instance): chạy Fulcio + Rekor riêng trong mạng công ty — đổi lại bạn phải vận hành chúng và phân phối gốc tin cậy cho mọi nơi verify; (b) <strong>ký bằng khoá do KMS/HSM giữ</strong> (xem mục "Ở công ty làm thế nào") — không còn danh tính workflow trong chứng chỉ, đổi lại quay về bài toán khoá dài hạn (quyền dùng khoá, xoay vòng). Mô tả này suy từ nội dung chứng chỉ ở bài và tài liệu Sigstore; <strong>chưa chạy trong bài</strong> (máy soạn không có cosign).</p></div>

<h3>Chạy thử 2: xác minh — bốn câu hỏi, và câu thứ ba là câu hay bị bỏ</h3>
<p>Kiểm một chữ ký keyless gồm bốn việc, và bộ kiểm dưới đây làm đủ cả bốn trên chứng chỉ openssl thật (phần "sổ" vẫn là mô phỏng):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chứng chỉ do CA mình tin cấp, và còn hạn <em>tại giờ ghi sổ</em></div><div class="lz-nsub">chặn chứng chỉ giả.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chữ ký khớp các byte của sản phẩm</div><div class="lz-nsub">chặn sản phẩm bị sửa.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Danh tính trong chứng chỉ = workflow bạn mong đợi, và nhà phát hành token đúng</div><div class="lz-nsub">chặn "chữ ký hợp lệ của người khác". Đây là cờ <code>--certificate-identity</code> và <code>--certificate-oidc-issuer</code> của cosign verify.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có mục khớp trong sổ công khai</div><div class="lz-nsub">chặn "ký chui" không để lại dấu.</div></div></div>
</div>
<pre><code class="language-javascript">const leaves = log.map((e) =&gt; Buffer.from(JSON.stringify(e)));

function verify(label, bundle, artFile, { nowOffset = 0, useLogTime = true } = {}) {
  const why = [];
  const bp = &#96;b-&#36;{label}.crt&#96;; fs.writeFileSync(p(bp), bundle.certPem);
  const art = fs.readFileSync(p(artFile));
  // 1) chuỗi chứng chỉ: tính theo thời điểm đã ghi sổ (hoặc "bây giờ")
  const at = useLogTime ? bundle.integratedTime : Math.floor(Date.now() / 1000) + nowOffset;
  const chain = ossl(['verify', '-CAfile', 'ca.crt', '-attime', String(at), bp]);
  if (!chain.ok) why.push('chứng chỉ không hợp lệ ở thời điểm ' + (useLogTime ? 'ghi sổ' : 'kiểm') + &#96; (&#36;{(chain.out.match(/error &#92;d+ at &#92;d+ depth lookup: ([^&#92;n]+)/) || [, 'lỗi chuỗi'])[1]})&#96;);
  // 2) chữ ký trên chính các byte của sản phẩm, bằng khoá công khai trong chứng chỉ
  ossl(['x509', '-in', bp, '-pubkey', '-noout', '-out', &#96;&#36;{bp}.pub&#96;]);
  fs.writeFileSync(p(&#96;&#36;{bp}.sig&#96;), Buffer.from(bundle.signatureB64, 'base64'));
  const sig = ossl(['pkeyutl', '-verify', '-pubin', '-inkey', &#96;&#36;{bp}.pub&#96;, '-rawin', '-in', artFile, '-sigfile', &#96;&#36;{bp}.sig&#96;]);
  if (!sig.ok) why.push('chữ ký không khớp các byte của sản phẩm');
  // 3) danh tính trong chứng chỉ phải đúng workflow + đúng nhà phát hành token
  const san = (ossl(['x509', '-in', bp, '-noout', '-ext', 'subjectAltName']).out.match(/URI:(&#92;S+)/) || [])[1];
  const iss = (ossl(['x509', '-in', bp, '-noout', '-text']).out.match(/57264&#92;.1&#92;.8:&#92;s*&#92;n[^&#92;n]*?(https:&#92;/&#92;/&#92;S+)/) || [])[1];
  if (san !== EXPECT.identity) why.push(&#96;danh tính SAN là &#36;{san}, không phải &#36;{EXPECT.identity}&#96;);
  if (iss !== EXPECT.issuer) why.push(&#96;issuer là &#36;{iss}, không phải &#36;{EXPECT.issuer}&#96;);
  // 4) phải có dòng trong sổ khớp digest + chữ ký, kèm bằng chứng nằm trong cây
  const idx = log.findIndex((e) =&gt; e.artifactSha256 === sha256(art) &amp;&amp; e.signatureB64 === bundle.signatureB64);
  if (idx &lt; 0) why.push('không có dòng nào trong sổ công khai khớp (digest + chữ ký)');
  else if (!verifyInclusion(leaves[idx], idx, leaves.length, inclusionPath(idx, leaves), root)) why.push('bằng chứng nằm-trong-sổ sai');
  console.log(&#96;&#36;{why.length ? '✘' : '✔'} &#36;{label}&#36;{why.length ? '&#92;n    - ' + why.join('&#92;n    - ') : ' → hợp lệ (chuỗi, chữ ký, danh tính, sổ)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải cosign thật) — các bước theo docs.sigstore.dev (verify): chữ ký, chứng chỉ, danh tính, sổ công khai
✔ A. bản chính chủ → hợp lệ (chuỗi, chữ ký, danh tính, sổ)
✘ B. cùng bundle, kiểm theo giờ "1 giờ sau" mà không dùng giờ ghi sổ
    - chứng chỉ không hợp lệ ở thời điểm kiểm (certificate has expired)
✔ C. cùng bundle, 1 giờ sau, dùng giờ ghi sổ → hợp lệ (chuỗi, chữ ký, danh tính, sổ)
✘ D. sản phẩm bị sửa 1 byte
    - chữ ký không khớp các byte của sản phẩm
    - không có dòng nào trong sổ công khai khớp (digest + chữ ký)
✘ E. kẻ xấu: chứng chỉ thật + chữ ký đúng + có trong sổ, nhưng là workflow của hắn
    - danh tính SAN là https://github.com/attacker/labflow-fork/.github/workflows/release.yml@refs/heads/main, không phải https://github.com/labflow/api/.github/workflows/release.yml@refs/heads/main
✘ F. chữ ký đúng, danh tính của hắn, và không có trong sổ
    - danh tính SAN là https://github.com/attacker/labflow-fork/.github/workflows/release.yml@refs/heads/main, không phải https://github.com/labflow/api/.github/workflows/release.yml@refs/heads/main
    - không có dòng nào trong sổ công khai khớp (digest + chữ ký)</div>
<p>Đọc kỹ: <strong>C</strong> chứng minh chứng chỉ hết hạn vẫn kiểm đúng nếu dùng giờ ghi sổ (B thất bại vì dùng "giờ kiểm"). <strong>E</strong> là bài học đắt giá nhất: kẻ xấu có chứng chỉ <em>hoàn toàn thật</em> từ cùng CA, chữ ký đúng, mục có trong sổ — chỉ <strong>danh tính</strong> (kho attacker/labflow-fork) lật tẩy. Fulcio công khai cấp chứng chỉ cho <em>bất kỳ ai</em> chứng minh được danh tính của mình; vì vậy "chữ ký hợp lệ" mà không kiểm danh tính thì vô nghĩa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng regex "cho chạy cho xong".</strong> cosign có cờ <code>--certificate-identity-regexp</code> và <code>--certificate-oidc-issuer-regexp</code> (khớp theo mẫu). Viết <code>'.*'</code> cho cả hai nghĩa là "ai ký cũng được" — kiểm vẫn xanh, an toàn bằng 0. Dùng cờ khớp chính xác; nếu cần khớp nhiều bản phát hành thì dùng regexp <em>neo đầu-cuối</em> (<code>^…$</code>), ghim đúng tổ chức, kho, tên workflow và dạng ref — script ở mục "Kiểm trước khi deploy" làm đúng như vậy. Cả shellcheck lẫn actionlint đều không bắt lỗi này (xem phần dưới) — nó là lỗi ngữ nghĩa, chỉ người review mới thấy.</p></div>

<h3>Ký trong GitHub Actions: workflow thật, bài học nằm ở bốn chỗ</h3>
<p>Workflow dưới đây dựng ảnh, đẩy lên GHCR (GitHub Container Registry), ký theo <strong>digest</strong> và tự kiểm lại ngay. Action <code>sigstore/cosign-installer@v4.1.4</code> là phiên bản README của action ghi lúc soạn (09/12/2026) — trước khi dùng hãy kiểm trang phát hành của chính nó. Số phiên bản này là <strong>nguồn ngoài (đọc từ README), không phải kết quả đã chạy trong bài</strong>: nếu <code>@v4.1.4</code> không resolve (Actions báo không tìm thấy ref/tag), hãy dùng tag mới nhất ở trang Releases của chính action <code>sigstore/cosign-installer</code>. Các action ở đây chưa ghim SHA, đúng như bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a> sẽ sửa.</p>
<pre><code class="language-yaml">name: release
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  image:
    runs-on: ubuntu-24.04
    permissions:
      contents: read      # đọc mã nguồn
      packages: write     # đẩy ảnh lên GHCR
      id-token: write     # xin token OIDC để ký keyless
    env:
      IMAGE: ghcr.io/labflow/api
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ github.token }}
      - uses: docker/setup-buildx-action@v3
      - id: build
        uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: &#36;{{ env.IMAGE }}:&#36;{{ github.ref_name }}
      - uses: sigstore/cosign-installer@v4.1.4
      # ký theo digest, không theo tag
      - name: sign-image
        env:
          DIGEST: &#36;{{ steps.build.outputs.digest }}
        run: cosign sign --yes "&#36;{IMAGE}@&#36;{DIGEST}"
      # tự kiểm lại ngay sau khi ký
      - name: verify-image
        env:
          DIGEST: &#36;{{ steps.build.outputs.digest }}
          IDENTITY: https://github.com/&#36;{{ github.repository }}/.github/workflows/release.yml@&#36;{{ github.ref }}
        run: |
          cosign verify "&#36;{IMAGE}@&#36;{DIGEST}" &#92;
            --certificate-identity "&#36;{IDENTITY}" &#92;
            --certificate-oidc-issuer https://token.actions.githubusercontent.com</code></pre>
<ul>
<li><strong><code>id-token: write</code></strong>: tài liệu GitHub nói job phải được cấp quyền này mới xin được token OIDC. Đây là quyền <em>hẹp</em> (chỉ xin token), nhưng nó là chìa của toàn bộ cơ chế — cấp ở mức job, không cấp cả workflow. Quyền tối thiểu: <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">bài 8.3</a>.</li>
<li><strong><code>cosign sign --yes "&#36;{IMAGE}@&#36;{DIGEST}"</code></strong>: ký theo digest lấy từ bước build. README cosign nhắc rõ nên ký theo digest chứ không theo tag, vì tag có thể trỏ đi chỗ khác và bạn có thể ký thứ không định ký. <code>--yes</code> bỏ câu hỏi xác nhận để chạy không người ngồi.</li>
<li><strong>Danh tính để verify</strong> là <code>https://github.com/&lt;kho&gt;/.github/workflows/release.yml@&lt;ref&gt;</code>: ref (nhánh hay tag) là <em>một phần</em> danh tính. Workflow này chạy trên tag, nên ref có dạng <code>refs/tags/v1.2.0</code> — mỗi bản phát hành một ref khác (v1.2.1 sẽ là <code>refs/tags/v1.2.1</code>), vì vậy nơi kiểm trước khi deploy phải chấp nhận <em>một dạng</em> ref chứ không chỉ một giá trị cố định.</li>
<li><strong>Tự verify sau khi ký</strong>: nếu ký lỗi lặng lẽ, bạn biết ngay ở CI chứ không phải lúc deploy đêm.</li>
</ul>
<p>Kiểm cú pháp thật bằng actionlint (có trên máy soạn), cùng một phiên bản "viết ẩu" để thấy thứ máy bắt được và không bắt được; rồi kiểm script deploy ở phần sau bằng shellcheck. Đây là bản viết ẩu, <code>bad/release-bad.yml</code>:</p>
<pre><code class="language-yaml">name: release-bad
on:
  push:
    tags: ['v*']
permissions:
  contents: read
  packages: write
  id-token: write
jobs:
  image:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: sigstore/cosign-installer@v4.1.4
      - name: sign-image
        run: |
          echo "Signing: &#36;{{ github.event.head_commit.message }}"
          cosign sign --yes ghcr.io/labflow/api:&#36;{{ github.ref_name }}
      - name: verify-image
        run: cosign verify ghcr.io/labflow/api:&#36;{{ steps.build.outputs.digest }}</code></pre>
<div class="out">$ actionlint labflow/.github/workflows/release.yml
(không lỗi)

$ actionlint bad/release-bad.yml
chay/dso-7-3-cosign/bad/release-bad.yml:16:33: "github.event.head_commit.message" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
chay/dso-7-3-cosign/bad/release-bad.yml:20:52: property "build" is not defined in object type {} [expression]
   |
20 |         run: cosign verify ghcr.io/labflow/api:&#36;{{ steps.build.outputs.digest }}
   |                                                    ^~~~~~~~~~~~~~~~~~~~~~~~~~
thoát=1

$ shellcheck -s bash labflow/scripts/verify-before-deploy.sh
(không lỗi)

$ shellcheck -s bash bad/verify-bad.sh
chay/dso-7-3-cosign/bad/verify-bad.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
chay/dso-7-3-cosign/bad/verify-bad.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-3-cosign/bad/verify-bad.sh:4:15: note: Double quote to prevent globbing and word splitting. [SC2086]
thoát=1</div>
<p>actionlint bắt đúng hai lỗi trong bản ẩu: nhét <code>github.event.head_commit.message</code> thẳng vào <code>run:</code> (tiêm lệnh — tác giả commit điều khiển được shell của runner đang giữ quyền <code>id-token: write</code>; bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>) và tham chiếu bước <code>build</code> không tồn tại. Nó <em>không</em> bắt lỗi ký theo tag (<code>:&#36;{{ github.ref_name }}</code>) — lỗi này chỉ lộ khi đọc có ý thức. Và đọc lại YAML bằng js-yaml để chắc thụt lề đúng:</p>
<div class="out">khoá cấp cao: name, on, permissions, jobs
quyền của job image: {"contents":"read","packages":"write","id-token":"write"}
số bước: 7</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cosign, không có GHCR hay GitHub thật) — trên máy bạn, cần thấy:</strong> đẩy một tag <code>v0.0.1</code> lên kho thử nghiệm của bạn; job <code>image</code> xanh; trong log bước <code>sign-image</code> thấy cosign báo đã ký và đã ghi vào sổ công khai; bước <code>verify-image</code> in kết quả xác minh và thoát mã 0. <strong>Đạt khi:</strong> đổi <code>--certificate-identity</code> thành tên workflow khác thì bước verify <em>thất bại</em>.</p></div>

<h3>Kiểm trước khi deploy: một script cho VPS</h3>
<p>Chữ ký chỉ có ích nếu có ai đó <em>kiểm</em> trước khi chạy. Với kiểu deploy "kéo ảnh về rồi tráo container", đặt kiểm ngay trước bước tráo. Script dưới đây từ chối địa chỉ theo tag (chỉ nhận <code>@sha256:…</code>) và chỉ cho qua khi danh tính khớp một <strong>regexp neo đầu-cuối</strong> (đã qua shellcheck ở trên — chạy lại sau khi đổi từ khớp-chính-xác sang regexp, kết quả "không lỗi" ở output 05):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy ở máy dựng/VPS TRƯỚC khi tráo container: chỉ deploy ảnh do đúng workflow release ký
set -euo pipefail
IMAGE="&#36;{1:?cách dùng: verify-before-deploy.sh ghcr.io/labflow/api@sha256:&lt;digest&gt;}"
case "$IMAGE" in
  *@sha256:*) ;;
  *) echo "từ chối: phải là địa chỉ theo digest (@sha256:…), không phải tag" &gt;&amp;2; exit 2 ;;
esac
# regexp NEO đầu (^) và cuối ($): đúng kho labflow/api, đúng release.yml, ref chỉ là tag semver vX.Y.Z
DEFAULT_RE='^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$'
# kho/tag khác: đặt IDENTITY_REGEXP từ cấu hình đã được review, không gõ tay lúc deploy
IDENTITY_RE="&#36;{IDENTITY_REGEXP:-$DEFAULT_RE}"
if cosign verify "$IMAGE" &#92;
    --certificate-identity-regexp "$IDENTITY_RE" &#92;
    --certificate-oidc-issuer https://token.actions.githubusercontent.com &gt;/dev/null; then
  echo "chữ ký hợp lệ — được phép deploy $IMAGE"
else
  echo "KHÔNG hợp lệ — dừng deploy" &gt;&amp;2
  exit 1
fi</code></pre>
<p>Vì sao script không còn cứng một tag? Bản trước ghim <code>…@refs/tags/v1.2.0</code>, nên ảnh v1.2.1 do <em>đúng</em> workflow đó ký vẫn bị từ chối, và mỗi bản phát hành phải sửa script. Giờ danh tính được kiểm bằng regexp <code>^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$</code> (qua cờ <code>--certificate-identity-regexp</code>). Đọc từng phần: <code>^</code> và <code>$</code> neo hai đầu nên chuỗi phải khớp <em>toàn bộ</em>, không chỉ chứa mẫu ở đâu đó; <code>&#92;.</code> là dấu chấm thật (không phải "ký tự bất kỳ"); <code>labflow/api/</code> có dấu <code>/</code> cuối nên kho <code>labflow/api-fork</code> không lọt; <code>v[0-9]+&#92;.[0-9]+&#92;.[0-9]+</code> chỉ nhận tag semver <code>vX.Y.Z</code>, nên ảnh ký từ nhánh <code>refs/heads/main</code> hay tag lạ như <code>v1.2.0-evil</code> bị từ chối. Đây là regexp <strong>hẹp</strong>, khác hẳn <code>'.*'</code> ở bẫy phía trên. Cái giá: ai push được tag dạng <code>vX.Y.Z</code> vào kho thì workflow của họ ký được — nên bật bảo vệ tag/ruleset (bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">8.3</a>). Kho hay dạng tag khác thì đặt biến <code>IDENTITY_REGEXP</code> lấy từ cấu hình đã được review, đừng gõ tay lúc deploy.</p>
<p>Các cờ <code>--certificate-identity-regexp</code> (và bản khớp-chính-xác <code>--certificate-identity</code>), <code>--certificate-oidc-issuer</code> có trong tài liệu verify của Sigstore; issuer của GitHub Actions là <code>https://token.actions.githubusercontent.com</code> (đừng nhầm với <code>https://github.com/login/oauth</code> — đó là issuer khi một <em>người</em> đăng nhập GitHub để ký tay). Từ script này lên chính sách tự động của cụm Kubernetes là chủ đề của <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">bài 7.5</a>; còn chứng nhận nguồn gốc (provenance) chi tiết hơn là <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">bài 7.4</a>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cosign và không có registry) — trên máy bạn, cần thấy:</strong> chạy script với một ảnh do workflow trên ký ở tag <code>v1.2.0</code> rồi lại ở <code>v1.2.1</code> ⇒ cả hai in "chữ ký hợp lệ — được phép deploy …" và thoát 0; ảnh ký từ lần chạy trên nhánh <code>main</code> ⇒ "KHÔNG hợp lệ", thoát 1; chạy với ảnh bạn tự <code>docker push</code> từ máy mình (không có chữ ký từ workflow) ⇒ in "KHÔNG hợp lệ — dừng deploy" và thoát 1. Truyền địa chỉ theo tag ⇒ thoát 2.</p></div>

<h3>Không chỉ ảnh: ký tệp (blob) và đính kèm nội dung</h3>
<p>Với tệp phát hành (tarball, binary, SBOM từ <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a>, VEX từ <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a>), dùng <code>sign-blob</code> và lưu <em>bundle</em> (một tệp gói sẵn chữ ký + chứng chỉ + bằng chứng sổ) cạnh tệp. Lệnh theo README của cosign:</p>
<pre><code class="language-bash"># trong job có id-token: write — ký tệp, ghi bundle
cosign sign-blob labflow-api-1.2.0.tgz --bundle labflow-api-1.2.0.tgz.sigstore.json --yes

# nơi nhận — kiểm tệp + bundle + danh tính khớp regexp neo đầu-cuối (chỉ tag semver của đúng workflow)
cosign verify-blob labflow-api-1.2.0.tgz &#92;
  --bundle labflow-api-1.2.0.tgz.sigstore.json &#92;
  --certificate-identity-regexp "^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$" &#92;
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"

# đính kèm một "tuyên bố" (ví dụ SBOM) vào ảnh: cosign attest — xem docs.sigstore.dev
cosign attest --type custom --predicate sbom.json "$IMAGE@$DIGEST"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cosign) — trên máy bạn, cần thấy:</strong> <code>sign-blob</code> tạo ra tệp <code>.sigstore.json</code>; <code>verify-blob</code> với đúng danh tính báo xác minh thành công; sửa một byte của tệp rồi verify lại thì lỗi. Phiên bản cosign thay đổi nhanh (trang phát hành lúc soạn ghi v3.1.6) — kiểm <code>cosign sign-blob --help</code> trên máy bạn nếu cờ khác. Chữ ký ảnh theo tài liệu hiện hành dùng đặc tả OCI referrers, lệnh <code>cosign tree IMAGE</code> liệt kê những gì gắn vào ảnh; kiểu cũ là một tag phụ có đuôi <code>.sig</code>.</p></div>

<h3>Chữ ký không nói gì về "tốt hay xấu"</h3>
<p>Ký keyless trả lời "<em>byte này do danh tính nào tạo ra</em>". Nó <strong>không</strong> trả lời "byte này có an toàn không". Sự cố thật dạy đúng điều này:</p>
<table>
<thead><tr><th>Sự cố (nguồn)</th><th>Chữ ký/danh tính có cứu được không?</th><th>Bài học</th></tr></thead>
<tbody>
<tr><td><a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">Ultralytics trên PyPI (blog PyPI 11/12/2024)</a>: chiếm workflow GitHub Actions rồi token PyPI; các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng</td><td>Nếu kẻ xấu điều khiển được workflow, chính workflow đó có thể ký — chữ ký "đúng danh tính" mà bản vẫn độc.</td><td>Siết workflow (quyền, đầu vào không tin cậy) là chương 8; ký không thay thế.</td></tr>
<tr><td><a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">xz-utils 29/03/2024, CVE-2024-3094</a>: cửa hậu nằm trong bản phát hành upstream</td><td>Danh tính "đúng nguồn" không bảo đảm nguồn trong sạch.</td><td>Cần thêm lớp khác: SBOM, theo dõi bất thường, ít phụ thuộc.</td></tr>
<tr><td><a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov 2021</a>: script tải về trong CI bị sửa</td><td>Nếu script có chữ ký và pipeline <em>kiểm</em> trước khi chạy, bản bị sửa bị chặn.</td><td>Tải thứ gì về chạy thì phải kiểm nguồn, đừng "curl | bash".</td></tr>
</tbody>
</table>
<div class="kv-grid">
<div class="kv"><span class="k">Chữ ký keyless chứng minh</span><span class="v">các byte khớp chữ ký; chữ ký đến từ danh tính X (workflow, ref) và đã được ghi sổ công khai tại một thời điểm.</span></div>
<div class="kv"><span class="k">Không chứng minh</span><span class="v">mã sạch lỗi, workflow không bị chiếm, ảnh chạy đúng (build xanh ≠ chạy được), hay thành phần bên trong không có lỗ hổng.</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ký trong CI, không ký tay</strong>: danh tính ký là workflow phát hành, không phải email một người; người rời nhóm không làm hỏng gì. Ký tay từ máy cá nhân (đăng nhập trình duyệt) chỉ nên dùng thử nghiệm.</li>
<li><strong>Ký cùng bản phát hành</strong>: ảnh + SBOM + (nếu có) VEX + chứng nhận nguồn gốc cùng đi, để khách hàng có "bằng chứng từ pipeline" khi kiểm toán (ISO 27001, SOC 2 — checklist bảo mật của khách outsourcing hay hỏi "ảnh này đến từ đâu").</li>
<li><strong>Kiểm ở cửa vào môi trường chạy</strong>: script như trên cho VM, chính sách admission cho Kubernetes (7.5). Kiểm chỉ ở CI mà không kiểm ở cửa deploy thì ai đẩy ảnh trực tiếp lên registry cũng qua.</li>
<li><strong>Kho private/nhạy cảm: nhớ rằng keyless công khai ghi tên kho và workflow lên sổ công khai</strong> (xem callout ở mục chứng chỉ 10 phút). Hỏi bộ phận bảo mật trước khi bật; nếu không chấp nhận, chọn Sigstore tự dựng hoặc khoá KMS như bảng dưới.</li>
<li><strong>Danh tính kỳ vọng nằm trong mã được review</strong> (một tệp cấu hình), đổi nó là thay đổi cần người duyệt; không để dev đổi bằng một cờ trong lệnh tuỳ hứng.</li>
<li><strong>Đừng nhầm "cosign = chỉ keyless".</strong> cosign cũng ký bằng khoá do KMS/HSM giữ (ví dụ <code>cosign sign --key awskms://…</code>) — lựa chọn khi môi trường air-gapped (không ra Internet tới Fulcio/Rekor) hoặc kho private. Bảng so sánh ngay dưới.</li>
<li><strong>Tuần đầu intern DevOps</strong> thường gặp: đọc workflow có <code>id-token: write</code> và hỏi "bước này xin gì, ký gì"; thêm bước verify vào pipeline; giải thích cho dev vì sao deploy từ chối ảnh "tự đẩy". Dự án khách có thể dùng Jenkins/GitLab/Azure DevOps — khái niệm danh tính-workflow vẫn vậy, chỉ khác nhà cung cấp OIDC (bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">8.8</a>).</li>
</ul>
<table>
<thead><tr><th>Tiêu chí</th><th>Keyless (Fulcio + Rekor công khai)</th><th>Khoá KMS/HSM (<code>--key awskms://…</code>)</th></tr></thead>
<tbody>
<tr><td>Danh tính chứng minh</td><td>workflow + ref trong chứng chỉ ngắn hạn</td><td>"ai có quyền gọi Sign trên khoá KMS" (IAM) — không nói workflow nào</td></tr>
<tr><td>Khoá dài hạn</td><td>không có</td><td>có, nằm trong KMS/HSM (không xuất ra được); phải quản quyền và xoay vòng</td></tr>
<tr><td>Lộ tên kho/workflow</td><td>có, lên sổ công khai</td><td>không có danh tính workflow trong chữ ký; việc có ghi sổ công khai hay không tuỳ cờ cosign — kiểm <code>cosign sign --help</code></td></tr>
<tr><td>Air-gapped</td><td>cần tới Fulcio/Rekor (công khai hoặc tự dựng)</td><td>KMS/HSM nội bộ dùng được; verify bằng khoá công khai</td></tr>
<tr><td>Chi phí vận hành</td><td>miễn phí với bản công khai</td><td>trả tiền KMS, tự quản IAM và nhật ký truy cập</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cosign, không có KMS) — cú pháp theo mô tả của cosign, kiểm <code>cosign sign --help</code> trên máy bạn:</strong> <code>cosign sign --key awskms:///alias/labflow-release "&#36;IMAGE@&#36;DIGEST"</code> để ký và <code>cosign verify --key awskms:///alias/labflow-release "&#36;IMAGE@&#36;DIGEST"</code> để kiểm. Khi dùng khoá, người kiểm giữ <em>khoá công khai</em>, không kiểm danh tính workflow.</p></div>

<h3>Với cuongthai.com: đang làm thế nào, và khi nào mới đáng</h3>
<div class="note-ct">Hiện cuongthai.com build ảnh ở máy nhà rồi đẩy lên GHCR; VPS kéo về và tráo bằng <code>deploy-nha.sh</code>; GitHub Actions chỉ chạy lint/typecheck. Với cách này, "chữ ký" tự nhiên là: ai có quyền đẩy GHCR và ai SSH được vào máy nhà. Một người, một VPS, ảnh không ai khác tải — thì ký keyless gần như chưa mang lại lợi ích, vì không ai ngoài bạn cần tin. Ký keyless có nghĩa khi (1) ảnh/tệp có người ngoài tải về hoặc khách hàng cần chứng cứ, (2) nhiều người/robot cùng có quyền đẩy lên registry, (3) build chạy trong CI để danh tính "workflow" mang thông tin thật. Nếu build ở máy nhà, thường chỉ ký tay được (đăng nhập bằng một tài khoản của bạn): chữ ký nói "Cường ký", không nói "pipeline sạch dựng". Một thói quen miễn phí nên làm ngay: chốt ảnh theo digest, như bài học 23/09/2026 — script từng đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã chốt ⇒ 26 commit chưa deploy lọt lên GitHub; chốt một mã (commit SHA hoặc digest) từ đầu và chỉ dùng đúng nó là cùng tinh thần "ký/kiểm theo digest, không theo thẻ di động".</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher): "Ký keyless là gì, khác ký bằng khoá thường chỗ nào?"</strong> Mẫu: keyless không giữ khoá dài hạn; job xin token OIDC, Fulcio cấp chứng chỉ ngắn hạn (10 phút theo tài liệu Sigstore) ghi danh tính workflow, ký bằng khoá tạm rồi bỏ, chữ ký ghi vào Rekor. Đào sâu: "vậy khoá bị lộ thì sao?" — khoá tạm xoá ngay, cửa sổ lạm dụng chỉ vài phút. Lỗi hay gặp: nói "keyless là không dùng khoá" (thật ra có khoá, chỉ là tạm).</p>
<p><strong>2 (fresher → 1 năm): "Chứng chỉ hết hạn sau 10 phút thì kiểm chữ ký năm sau kiểu gì?"</strong> Mẫu: kiểm chứng chỉ tại lúc ký do bên thứ ba xác nhận chứ không phải bây giờ: dấu thời gian có ký của TSA (cosign 3, Rekor v2) hoặc giờ ghi sổ do Rekor v1 ký. Đào sâu: "sổ chỉ-ghi-thêm có bảo vệ giờ đó không?" — không: tài liệu Sigstore nói giờ của Rekor v1 nằm ngoài phần dữ liệu chỉ-ghi-thêm và dựa vào việc tin đồng hồ của Rekor, vì vậy mới thêm TSA. Không có cả hai thì phải tin người ký tự khai giờ. Lỗi hay gặp: nói "cosign tự gia hạn chứng chỉ".</p>
<p><strong>3 (1–2 năm): "Bạn verify ảnh trước khi deploy bằng lệnh nào, và cờ nào quan trọng nhất?"</strong> Mẫu: <code>cosign verify IMAGE@sha256:… --certificate-identity … --certificate-oidc-issuer …</code>; quan trọng là danh tính chính xác của workflow phát hành và issuer đúng. Đào sâu: "vì sao không dùng regexp .*?" — ai cũng xin được chứng chỉ Fulcio, nên regexp rộng chấp nhận chữ ký của kẻ khác. Lỗi hay gặp: chỉ kiểm "có chữ ký" hoặc verify theo tag.</p>
<p><strong>4 (3+ năm): "Workflow của bạn bị chiếm (như vụ Ultralytics) — ký keyless còn bảo vệ được gì?"</strong> Mẫu: chữ ký vẫn "hợp lệ" vì workflow thật ký; bảo vệ nằm ở lớp trước: quyền tối thiểu, không dùng đầu vào không tin cậy trong <code>run:</code>, môi trường có người duyệt, ghim action theo SHA, runner dùng một lần; kèm provenance (7.4) và giám sát sổ công khai cho danh tính của mình để thấy chữ ký bất ngờ. Đào sâu: "làm sao biết có chữ ký bất ngờ?" — tra sổ theo danh tính/digest. Lỗi hay gặp: coi chữ ký là bằng chứng "sạch".</p>
<p><strong>5 (2–3 năm): "Công ty có kho private và một mạng air-gapped. Ký keyless có phù hợp không?"</strong> Mẫu: keyless công khai ghi tên kho và workflow lên sổ công khai, và cần ra Internet tới Fulcio/Rekor; với kho private/air-gapped thì cân nhắc Sigstore tự dựng (tự vận hành Fulcio + Rekor) hoặc ký bằng khoá do KMS/HSM giữ (<code>cosign sign --key awskms://…</code>) rồi verify bằng khoá công khai. Đánh đổi: khoá KMS là khoá dài hạn (quản quyền, xoay vòng) và không cho biết workflow nào ký; Sigstore riêng thì phải vận hành. (Chưa chạy trong bài.) Lỗi hay gặp: nói "cosign chỉ có keyless", hoặc nghĩ kho private thì không lộ gì lên sổ công khai.</p>

<h3>Chạy thử từng bước (trên máy bạn)</h3>
<p>Các lệnh dưới đây chỉ cần openssl 3.x cùng <code>printf</code>, <code>cp</code>, <code>dd</code> có sẵn (macOS: <code>/usr/bin/openssl</code> là LibreSSL có thể không hỗ trợ <code>-rawin</code> — dùng OpenSSL 3.x; Windows: openssl đi kèm Git Bash). Tái hiện demo 1 theo cách của bạn; mỗi lệnh có số thứ tự (1)–(8):</p>
<pre><code class="language-bash"># (1) tạo "sản phẩm" giả (không phải openssl)
printf 'labflow-api 1.2.0&#92;n' &gt; labflow-api-1.2.0.tgz
# (2) openssl: sinh khoá riêng
openssl genpkey -algorithm ed25519 -out signer.key
# (3) openssl: rút khoá công khai
openssl pkey -in signer.key -pubout -out signer.pub
# (4) openssl: ký
openssl pkeyutl -sign -inkey signer.key -rawin -in labflow-api-1.2.0.tgz -out art.sig
# (5) openssl: xác minh bản gốc
openssl pkeyutl -verify -pubin -inkey signer.pub -rawin -in labflow-api-1.2.0.tgz -sigfile art.sig
# (6) tạo bản sao để sửa
cp labflow-api-1.2.0.tgz sua.tgz
# (7) sửa 1 byte của bản sao
printf 'X' | dd of=sua.tgz bs=1 seek=3 conv=notrunc
# (8) openssl: xác minh bản đã sửa
openssl pkeyutl -verify -pubin -inkey signer.pub -rawin -in sua.tgz -sigfile art.sig</code></pre>
<p>Có 5 lệnh openssl (2, 3, 4, 5, 8), trong đó 4 lệnh đầu (2–5) chạy trước khi sửa; lệnh (1), (6), (7) không phải openssl. Lệnh (5) — <code>openssl pkeyutl -verify</code> trên bản gốc — in "Signature Verified Successfully"; lệnh (8) báo lỗi và thoát khác 0 (giống dòng 3–4 của output ở phần Vấn đề). Bước tiếp (cần cosign + một kho GitHub của bạn): làm theo workflow ở trên.</p>
<div class="callout ok"><p><strong>Mốc dự án 7 (Đường ống an toàn cho LabFlow)</strong> gom SBOM + ký + provenance ở bài lab chương 7 (7.6). Hãy giữ lại: workflow <code>release.yml</code> ở trên và script <code>verify-before-deploy.sh</code> — chúng là nguyên liệu của mốc.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại các lệnh (1)–(8) ở trên; ghi lại thông báo của lệnh (5) (bản gốc) và của lệnh (8) (bản sửa 1 byte).</li>
<li>Viết bằng lời: "kẻ có <code>signer.key</code> làm được gì mà keyless ngăn được?" (gợi ý: dòng 5 ở phần Vấn đề và các ca C/E ở Chạy thử 2).</li>
<li>Trong workflow <code>release.yml</code>, đổi trigger thành nhánh <code>main</code> và sửa <code>IDENTITY</code> sao cho verify vẫn đúng — danh tính kết thúc bằng gì? Regexp trong <code>verify-before-deploy.sh</code> còn chấp nhận ảnh đó không, và vì sao (không) nên?</li>
<li>Đọc <code>bad/release-bad.yml</code> trong bài, chỉ ra 3 lỗi (2 lỗi actionlint bắt, 1 lỗi nó không bắt).</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được bằng ba câu vì sao <code>--certificate-identity-regexp '.*'</code> khiến verify vô dụng, và chỉ ra danh tính phải kết thúc bằng <code>@refs/heads/main</code> ở bước 3.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">keyless signing (ký không giữ khoá dài hạn)</span><span class="v">ký bằng khoá tạm gắn danh tính, không lưu khoá.</span></div>
<div class="kv"><span class="k">Fulcio (CA của Sigstore)</span><span class="v">cấp chứng chỉ ngắn hạn sau khi kiểm token OIDC.</span></div>
<div class="kv"><span class="k">Rekor (sổ công khai chỉ-ghi-thêm)</span><span class="v">nơi ghi chữ ký để ai cũng kiểm lại.</span></div>
<div class="kv"><span class="k">certificate identity (danh tính trong chứng chỉ)</span><span class="v">workflow + ref đã ký; thứ phải kiểm khi verify.</span></div>
<div class="kv"><span class="k">OIDC issuer (nhà phát hành token)</span><span class="v">nơi phát token: với Actions là token.actions.githubusercontent.com.</span></div>
<div class="kv"><span class="k">bundle (gói chữ ký)</span><span class="v">tệp chứa chữ ký, chứng chỉ, bằng chứng sổ để kiểm offline.</span></div>
<div class="kv"><span class="k">KMS key (khoá do dịch vụ quản lý khoá giữ)</span><span class="v">khoá ký dài hạn nằm trong KMS/HSM, thay cho keyless khi kho private hoặc air-gapped.</span></div>
<div class="kv"><span class="k">digest (mã băm nội dung)</span><span class="v">định danh bất biến của ảnh; ký và verify theo nó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chữ ký khoá dài hạn chỉ chứng minh "ai đó giữ khoá"; lộ khoá là kẻ xấu ký như thật.</li>
<li>Keyless: token OIDC → Fulcio cấp chứng chỉ 10 phút → ký bằng khoá tạm → ghi Rekor → vứt khoá; sổ này công khai nên tên kho/workflow lộ ra — kho nhạy cảm dùng Sigstore tự dựng hoặc khoá KMS.</li>
<li>Chứng chỉ hết hạn vẫn kiểm được vì ta kiểm tại lúc ký, chứng minh bằng dấu thời gian của TSA hoặc giờ ghi sổ của Rekor v1.</li>
<li>Verify phải kiểm danh tính (identity + issuer) chính xác hoặc bằng regexp neo đầu-cuối; regexp rộng như <code>.*</code> khiến chữ ký vô nghĩa.</li>
<li>Ký theo digest, kiểm ngay trước khi deploy; actionlint/shellcheck bắt lỗi cú pháp và tiêm lệnh nhưng không bắt lỗi ngữ nghĩa.</li>
<li>Chữ ký nói "ai dựng", không nói "sạch"; workflow bị chiếm vẫn ký được — nên cần chương 8.</li>
</ul>

<p>Đọc thêm:</p>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Sigstore</span><span class="lc-sub">Nguồn chính thức về cosign, Fulcio, Rekor và cách verify.</span></span>
</a>
<a class="link-card" href="https://github.com/sigstore/fulcio/blob/main/docs/oid-info.md" target="_blank" rel="noopener">
  <span class="lc-ico">🔖</span>
  <span class="lc-body"><span class="lc-title">Bảng OID trong chứng chỉ Fulcio</span><span class="lc-sub">Mỗi trường (issuer, build signer, repo, ref) nằm ở OID nào trong chứng chỉ.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/concepts/security/openid-connect" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitHub: OpenID Connect trong Actions</span><span class="lc-sub">Token OIDC chứa claim nào, và quyền id-token: write dùng để làm gì.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Bộ kiểm workflow GitHub Actions, gồm cảnh báo tiêm lệnh qua biểu thức.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — SLSA levels and build provenance|||7.4 — Các mức SLSA và chứng nhận nguồn gốc build",
      slug: "dso-7-4-slsa",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu Build L1–L3 của SLSA, đọc cấu trúc provenance, thấy vì sao chữ ký đúng chưa đủ bằng demo openssl thật, dùng actions/attest và reusable workflow, rồi kiểm provenance trước khi deploy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · SLSA and provenance</span>
<h2>A certificate of origin for software: provenance says "who built it, from where", and the SLSA level says how hard that certificate is to forge</h2>
<p class="lead">Signing (lesson 7.3) answers "who signed". <strong>Provenance</strong> (a record of where a build came from) answers the harder question: <em>which commit, which process and which machine produced this file</em>. <strong>SLSA</strong> (Supply-chain Levels for Software Artifacts) ranks how trustworthy that record is as Build L1, L2 or L3. After this lesson you can read a provenance document, say which attack each level stops, and write the check that runs before deploy.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3 — Releases</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — Build the image once</a>: the <code>actions/attest</code> step signs a "statement" tying the digest of an image or file to the workflow and commit that built it, and <code>gh attestation verify</code> checks it; change one byte and no attestation matches. Those lessons also gave the limits: private repositories need GitHub Enterprise Cloud, and an attestation proves <em>origin</em>, not that the product is <em>correct</em>. The OIDC signing mechanism is in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a> (a different course, not this one).</p></div>
<p>Those lessons gave you the button. This one answers three questions the button does not: (1) what is <em>inside</em> that document; (2) what "SLSA Build L2 or L3" means and why L2 is not enough; (3) which fields to check at deploy time — because a valid signature with unchecked content still gets you fooled. Keyless signing (Fulcio, Rekor) is opened up in <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a>; putting the check into the deploy script and into Kubernetes is <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">lesson 7.5</a> (coming soon).</p>

<h3>SLSA in one picture: the supply chain and where an attacker steps in</h3>
<p>Analogy: a carton of milk carries a <strong>certificate of origin</strong> naming the factory, the line and the batch. A certificate printed at a copy shop is worthless; one stamped by the factory itself, in a locked room the workers cannot enter, is trustworthy. SLSA does not teach you to make milk — it only ranks how trustworthy the <em>certificate</em> is.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Source code</div><div class="lz-nsub">Who may merge? Can a commit be altered quietly? (This lesson does not cover it; see the "Source track" note below.)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Build</div><div class="lz-nsub">Turns source into the product. This is where an attacker steps in: altering a build step, poisoning a cache, stealing the signing key. <strong>The SLSA Build track covers exactly this stretch.</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Storage and distribution</div><div class="lz-nsub">Registry, download page. An attacker swaps the file AFTER the build — Build L2 blocks this kind.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">User / deploy machine</div><div class="lz-nsub">Checks the certificate before using the product. If nobody checks, every SLSA level is meaningless.</div></div></div>
</div>
<p>According to the levels page of the v1.0 specification on slsa.dev (read on 09/12/2026), the three levels target three different risks: <strong>L1</strong> targets <em>mistakes and missing documentation</em>, <strong>L2</strong> targets <em>tampering after the build</em>, <strong>L3</strong> targets <em>tampering during the build</em>. One honest note on versions: the v1.0 page says "Status: Retired" and only v1.2 is current; v1.2 <em>adds</em> a "Source track" (protecting the source-code development process). The Build L1–L3 outline is still right; this lesson teaches only the Build track because that is the part your pipeline can do today. For what the Source track demands, read the v1.2 "What's new" page — I could not read the v1.2 levels page (it returned 404), so I do not write details about it.</p>

<h3>Build L0, L1, L2, L3: what each level demands</h3>
<table>
<thead><tr><th>Level</th><th>Requirement (per slsa.dev v1.0)</th><th>Stops</th><th>Everyday example</th></tr></thead>
<tbody>
<tr><td>L0</td><td>Nothing</td><td>—</td><td>A carton with no papers</td></tr>
<tr><td>L1</td><td>Provenance exists and describes how the build ran (may be incomplete and unsigned)</td><td>Mistakes, missing documentation</td><td>A handwritten note "batch 42, line B"</td></tr>
<tr><td>L2</td><td>The build runs on a hosted platform; the <strong>platform</strong> creates and signs the provenance; consumers verify the signature</td><td>Editing the file after the build; a personal machine vouching for itself</td><td>A paper with the factory's stamp</td></tr>
<tr><td>L3</td><td>Adds: builds cannot influence one another; the signing key is <strong>not</strong> reachable from user-defined build steps</td><td>A malicious build step, a poisoned cache, a stolen signing key</td><td>The stamp kept in a private room the workers cannot enter</td></tr>
</tbody>
</table>
<p>Two points are often misread. One: <strong>responsibility is split</strong> — the specification says the build platform must strengthen its controls to reach a level, while the <em>producer</em> (whoever makes the software, i.e. you) must choose a platform capable of that level, build with a consistent process, and publish the provenance. Two: a SLSA level belongs to <strong>the product as you build it</strong>, not to a tool. Using GitHub Actions but building with a script run by hand on a laptop is still L0.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I use a SLSA tool, so I am at L3".</strong> The level is decided by <em>the whole chain</em>: does the platform sign the provenance, are build steps isolated from the signing key, and — most important — <em>does the consumer verify</em>. According to docs.github.com (read on 09/12/2026), artifact attestations "by itself" provide SLSA v1.0 Build Level 2; reaching L3 needs reusable workflows to isolate the build process from the calling workflow. Do not write "SLSA L3" in a report to a customer when you only added one <code>attest</code> step inside the repository's own workflow.</p></div>

<h3>Inside a provenance: a structured declaration</h3>
<p>Before the table, a few unfamiliar words in everyday terms. <strong>in-toto</strong> is a common form template for every "declaration" about software, with fixed boxes. <strong>subject</strong> is the box "what this is about" (file + digest). <strong>predicateType</strong> is the label of the declaration's kind ("this is a SLSA provenance v1 declaration") and <strong>predicate</strong> is the content of the declaration. <strong>buildType</strong> is a sub-label saying "built by which kind of process" (for example a GitHub Actions workflow), so a reader knows how to interpret the parameters. <strong>DSSE</strong> is a <em>sealed envelope</em>: the outside says what kind of letter it is (<code>payloadType</code>), the inside is the declaration, and the seal is the signature. <strong>PAE</strong> is the way "letter kind + length + content" are joined into one single byte string <em>before</em> signing, so nobody can change the kind label and keep the signature.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">subject</span><span class="lz-d">What it is about: the file name + digest.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">predicate</span><span class="lz-d">What is claimed: built from which repo, commit and workflow; <code>predicateType</code> is the kind label.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">PAE</span><span class="lz-d">Join kind + content into one single byte string.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Signature → DSSE envelope</span><span class="lz-d">The platform signs the PAE string; declaration + signature form one envelope.</span></div>
</div>
<p>SLSA v1 provenance is a "statement" in the in-toto format whose <code>predicateType</code> is <code>https://slsa.dev/provenance/v1</code>. The main fields, per the specification's provenance page:</p>
<div class="kv-grid">
<div class="kv"><span class="k">subject (what is certified)</span><span class="v">name + digest of the file or image. The certificate binds to the <em>content</em> (digest), not to the file name.</span></div>
<div class="kv"><span class="k">buildDefinition.buildType</span><span class="v">the kind of build process; it decides how the parameters below are read.</span></div>
<div class="kv"><span class="k">externalParameters</span><span class="v">what the user passed into the build (repo, ref…). The specification says these values are <em>untrusted</em>, must appear in the provenance, and <strong>must be verified on the consumer side</strong>.</span></div>
<div class="kv"><span class="k">internalParameters</span><span class="v">parameters set by the platform, trusted because the platform is trusted; optional.</span></div>
<div class="kv"><span class="k">resolvedDependencies</span><span class="v">resolved inputs, e.g. the real repo + commit.</span></div>
<div class="kv"><span class="k">runDetails.builder.id</span><span class="v">a URI naming which trusted build platform ran; the consumer compares it to their own trust list.</span></div>
</div>
<p>Below is the function that builds the provenance skeleton in this lesson's <strong>simulation</strong> (hand-written Node, not a SLSA tool; it keeps the specification's field names and leaves out many optional fields such as <code>byproducts</code> and <code>startedOn</code>):</p>
<pre><code class="language-javascript">// SLSA v1 provenance skeleton
export const statement = (subjectName, subjectDigest, repoUri, ref, commit, builderId) =&gt; ({
  _type: 'https://in-toto.io/Statement/v1',
  subject: [{ name: subjectName, digest: { sha256: subjectDigest } }],
  predicateType: 'https://slsa.dev/provenance/v1',
  predicate: {
    buildDefinition: {
      buildType: 'https://example.invalid/labflow/build/v1',
      externalParameters: { repository: repoUri, ref },
      internalParameters: { runner: 'hosted-vm' },
      resolvedDependencies: [{ uri: &#96;git+&#36;{repoUri}@&#36;{ref}&#96;, digest: { gitCommit: commit } }],
    },
    runDetails: { builder: { id: builderId }, metadata: { invocationId: 'run-0001' } },
  },
});</code></pre>
<p>After you finish the "Run it" parts, use <code>jq</code> (a command-line JSON reader) to pull out the important fields — this is <strong>real</strong> jq output on the simulated provenance (digest and commit differ on every run because the temporary commit carries its own timestamp):</p>
<div class="out">$ jq -r .predicateType statement.json
https://slsa.dev/provenance/v1
$ jq -r .predicate.runDetails.builder.id statement.json
https://github.com/labflow/api/.github/workflows/release.yml
$ jq -c .predicate.buildDefinition.externalParameters statement.json
{"repository":"https://github.com/labflow/api","ref":"refs/tags/v1.4.0"}
$ jq -c .predicate.buildDefinition.resolvedDependencies[0].digest statement.json
{"gitCommit":"cf1006202d46e0893e5689f800de00e31ee13a21"}
$ jq -r .subject[0].digest.sha256 statement.json | cut -c1-16
b4101fcaf7ef85ce</div>

<h3>Run 1: Build L1 — anyone can write a "certificate"</h3>
<p>Build a temporary git repository (real commit, real <code>git</code>) whose product is the <code>git archive</code> of that commit:</p>
<div class="out">1) kho git tạm, commit thật: cf1006202d46… (40 ký tự hex)
2) sản phẩm labflow-api-1.4.0.tgz, sha256: b4101fcaf7ef85ce…
3) đã lưu commit + digest cho các bước sau</div>
<p>Then two <strong>unsigned</strong> provenance documents: one written by your laptop ("I built it, here is the repo and tag"), one written by an attacker for a malicious file claiming the real workflow as builder:</p>
<div class="out">MÔ PHỎNG (không phải công cụ SLSA thật) — cấu trúc theo https://slsa.dev/spec/v1.0/provenance
1) provenance L1 do script trên laptop tự viết (không chữ ký):
{"subject":"labflow-api-1.4.0.tgz","builder":"https://builder.example.invalid/laptop-cuong","repo":"https://github.com/labflow/api","ref":"refs/tags/v1.4.0"}
2) kẻ xấu viết provenance giả cho tệp độc hại, khai builder = workflow thật: chỉ là một tệp JSON tự viết, không cần khoá nào, không ai cấp phép
   ⇒ L1 giúp ghi chép/ gỡ lỗi ("dựng thế nào?") nhưng KHÔNG chống giả mạo</div>
<p>The key conclusion: at L1 the document helps <em>you</em> (debugging, "how was this one built?") but outsiders have no reason to trust it. It is a handwritten note on the carton.</p>

<h3>Run 2: Build L2 — the platform holds the key and signs in a DSSE envelope</h3>
<p>At L2 the signer is the <em>platform</em>, not your build step. The provenance is wrapped in <strong>DSSE</strong> (Dead Simple Signing Envelope): the signature covers a PAE string made of the content type and the content, so nobody can change "what kind of thing this is" and keep the signature. The Ed25519 signature below is made by real <code>openssl</code>; the "platform" is simulated:</p>
<p>The functions that make the envelope live in the shared file <code>lib.mjs</code>: <code>pae</code> (join kind + length + content as DSSE defines), <code>signBytes</code> and <code>verifyBytes</code> (call real <code>openssl</code> to sign and verify). Copying this block into your own <code>lib.mjs</code> is enough to redo steps 2–5:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const W = path.resolve(import.meta.dirname, 'tmp'); // scratch folder
fs.mkdirSync(W, { recursive: true });
export const p = (f) =&gt; path.join(W, f);
export const sha256 = (buf) =&gt; crypto.createHash('sha256').update(buf).digest('hex');
// run the real openssl
export function ossl(args) {
  try { return { ok: true, out: execFileSync('openssl', args, { cwd: W, stdio: 'pipe', encoding: 'utf8' }).trim() }; }
  catch (e) { return { ok: false, out: &#96;&#36;{e.stderr ?? ''}&#36;{e.stdout ?? ''}&#96;.trim() }; }
}

// DSSE signs the PAE bytes, not the raw body
export const PAYLOAD_TYPE = 'application/vnd.in-toto+json';
export const pae = (type, body) =&gt; Buffer.concat([Buffer.from(&#96;DSSEv1 &#36;{Buffer.byteLength(type)} &#36;{type} &#36;{body.length} &#96;), body]);

export function signBytes(keyFile, bytes) {
  fs.writeFileSync(p('_to-sign.bin'), bytes);
  const r = ossl(['pkeyutl', '-sign', '-inkey', keyFile, '-rawin', '-in', '_to-sign.bin', '-out', '_sig.bin']);
  if (!r.ok) throw new Error(r.out);
  return fs.readFileSync(p('_sig.bin'));
}
export function verifyBytes(pubFile, bytes, sig) {
  fs.writeFileSync(p('_to-ver.bin'), bytes);
  fs.writeFileSync(p('_ver.sig'), sig);
  return ossl(['pkeyutl', '-verify', '-pubin', '-inkey', pubFile, '-rawin', '-in', '_to-ver.bin', '-sigfile', '_ver.sig']).ok;
}</code></pre>
<pre><code class="language-javascript">const BUILDER = 'https://github.com/labflow/api/.github/workflows/release.yml';
const st = statement('labflow-api-1.4.0.tgz', digest, 'https://github.com/labflow/api', 'refs/tags/v1.4.0', sha, BUILDER);
const body = Buffer.from(JSON.stringify(st));
const sig = signBytes('platform.key', pae(PAYLOAD_TYPE, body));
const env = { payloadType: PAYLOAD_TYPE, payload: body.toString('base64'), signatures: [{ sig: sig.toString('base64') }] };
fs.writeFileSync(p('prov-l2.intoto.json'), JSON.stringify(env));</code></pre>
<div class="out">MÔ PHỎNG nền tảng build (không phải GitHub/Sigstore thật) — phong bì DSSE theo https://github.com/secure-systems-lab/dsse; chữ ký Ed25519 là openssl thật
1) nền tảng ký provenance: payloadType = application/vnd.in-toto+json
2) payload (base64) dài 984 ký tự; chữ ký 64 byte
3) payload giải mã → predicateType = https://slsa.dev/provenance/v1
4) người kiểm có platform.pub: chữ ký đúng? → true
5) sửa ref trong payload rồi kiểm lại → false
   ⇒ L2: provenance chống giả mạo SAU build — miễn là khoá chỉ nền tảng giữ</div>
<p>Line 5: changing just the <code>ref</code> in the payload breaks the signature. That is what L2 buys you — but only if <strong>only the platform</strong> holds the key. On GitHub that key is a certificate of about 10 minutes' lifetime issued by Sigstore's Fulcio (<a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a>), so there is no long-lived key to steal.</p>

<h3>Run 3: verify the provenance — a valid signature is not enough</h3>
<p>The specification (verifying-artifacts page) splits the consumer's job in two: <strong>(1)</strong> check the signature, that the file digest matches <code>subject</code>, the <code>predicateType</code>, and that <code>builder.id</code> is in the trust list; <strong>(2)</strong> compare fields against <strong>expectations you set</strong>: builder, canonical source repository, <code>buildType</code>, <code>externalParameters</code>. It also says unrecognised external parameters "SHOULD cause verification to fail". This simulated verifier follows exactly that order:</p>
<pre><code class="language-javascript">const EXPECT = {
  builderId: 'https://github.com/labflow/api/.github/workflows/release.yml',
  repository: 'https://github.com/labflow/api',
  refRe: /^refs&#92;/tags&#92;/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$/,
  buildType: 'https://example.invalid/labflow/build/v1',
  knownParams: ['repository', 'ref'],
};
const TRUSTED = { 'https://github.com/labflow/api/.github/workflows/release.yml': 'platform.pub' };

function verify(artifactBytes, envelope) {
  const steps = [];
  const fail = (s) =&gt; { steps.push('✗ ' + s); return { ok: false, steps }; };
  let st;
  try { st = JSON.parse(Buffer.from(envelope.payload, 'base64')); } catch { return fail('phong bì hỏng'); }
  const bid = st.predicate?.runDetails?.builder?.id;
  const pub = TRUSTED[bid];
  if (!pub) return fail(&#96;builder.id "&#36;{bid}" không nằm trong danh sách tin cậy&#96;);
  if (!envelope.signatures?.length) return fail('không có chữ ký');
  const sigOk = verifyBytes(pub, pae(envelope.payloadType, Buffer.from(envelope.payload, 'base64')), Buffer.from(envelope.signatures[0].sig, 'base64'));
  if (!sigOk) return fail('chữ ký không khớp khoá của builder');
  steps.push('✓ chữ ký đúng, builder tin cậy');
  if (st.subject[0].digest.sha256 !== sha256(artifactBytes)) return fail('digest của tệp KHÔNG khớp subject trong provenance');
  steps.push('✓ digest tệp khớp subject');
  if (st.predicateType !== 'https://slsa.dev/provenance/v1') return fail('predicateType lạ');
  const bd = st.predicate.buildDefinition;
  if (bd.buildType !== EXPECT.buildType) return fail('buildType khác kỳ vọng');
  if (bd.externalParameters.repository !== EXPECT.repository) return fail(&#96;repository "&#36;{bd.externalParameters.repository}" ≠ kỳ vọng&#96;);
  if (!EXPECT.refRe.test(bd.externalParameters.ref)) return fail(&#96;ref "&#36;{bd.externalParameters.ref}" không phải tag phát hành&#96;);
  const la = Object.keys(bd.externalParameters).filter((k) =&gt; !EXPECT.knownParams.includes(k));
  if (la.length) return fail(&#96;externalParameters lạ: &#36;{la.join(',')}&#96;);
  steps.push('✓ repository, ref, buildType, tham số ngoài đều như kỳ vọng');
  return { ok: true, steps };
}</code></pre>
<p>Run seven scenarios. Read D, E and F carefully — the signatures in all three are <strong>valid</strong> (the Vietnamese words in the output are the demo's own messages: "đúng" = correct, "từ chối" = reject, "cho phép" = allow, "tệp" = file, "sửa" = edited):</p>
<div class="out">MÔ PHỎNG bộ xác minh (không phải slsa-verifier / gh attestation verify) — các bước theo slsa.dev/spec/v1.0/verifying-artifacts; chữ ký là openssl thật
A. đúng hết → CHO PHÉP
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✓ repository, ref, buildType, tham số ngoài đều như kỳ vọng
B. tệp bị sửa 1 byte → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✗ digest của tệp KHÔNG khớp subject trong provenance
C. provenance bị sửa sau khi ký (ref → nhánh evil) → TỪ CHỐI
    ✗ chữ ký không khớp khoá của builder
D. chữ ký ĐÚNG nhưng từ fork → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✗ repository "https://github.com/ke-xau/api-fork" ≠ kỳ vọng
E. chữ ký ĐÚNG nhưng ref là nhánh, không phải tag → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✗ ref "refs/heads/feature-x" không phải tag phát hành
F. chữ ký ĐÚNG, có tham số lạ buildCommand → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✗ externalParameters lạ: buildCommand
G. provenance L1 tự khai từ laptop, không chữ ký → TỪ CHỐI
    ✗ builder.id "https://builder.example.invalid/laptop-cuong" không nằm trong danh sách tin cậy</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Signature + builder</span><span class="lz-d">The document was signed by a trusted platform and not altered.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Digest matches</span><span class="lz-d">The document is about the very file you hold (scenario B).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check expectations</span><span class="lz-d">Right repo, ref is a release tag, no unknown parameters (D, E, F).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Allow deploy</span><span class="lz-d">Only when all three steps pass; log the builder.id.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking "a provenance exists" without checking "what it says".</strong> Scenario D: an attacker forks your repository, builds on the same platform and gets a validly signed provenance — only the <code>repository</code> differs. If your deploy script only asks "is the signature valid?", the attacker's build gets through. Always constrain: repo, signing workflow, ref (a tag, not a branch) and the expected commit.</p></div>

<h3>Run 4: why L2 is not enough — a malicious build step and the signing key</h3>
<p>L3's question is: <em>can a user-written build step reach the signing key?</em> If it can, a malicious dependency or a malicious PR running in the build step can sign its own "certificate" for a bad file. The simulation below <strong>only models the concept</strong>: "isolation" here means the directory and environment variables the build step can see; real isolation needs a virtual machine or a different operating-system account. Part (c) shows the idea "a fresh environment for every build"; part (d) shows the limit of every provenance:</p>
<div class="out">MÔ PHỎNG mô hình runner (không phải GitHub/SLSA thật) — chỉ minh hoạ KHÁI NIỆM L2 vs L3 theo https://slsa.dev/spec/v1.0/levels; thật sự cô lập cần máy ảo/uid khác, ở đây chỉ mô hình hoá bằng "thư mục + biến môi trường nhìn thấy được"
(a) L2 mô hình: khoá ký nằm trên runner, cùng chỗ với bước build do người dùng viết
  bước build độc quét sandbox: tìm thấy file:signing.key
  kẻ xấu ký provenance giả bằng khoá tìm được → người dùng kiểm (chữ ký + builder + repo + ref + digest): CHO PHÉP (bị lừa)
(b) L3 mô hình: khoá ở một thành phần ký riêng, bước build không thấy
  bước build độc quét sandbox: tìm thấy không có gì
  không có khoá ⇒ không tự ký được; chỉ còn cách nhờ nền tảng ký — mà nền tảng chỉ ghi ĐÚNG sự thật (repo/ref/commit thật)
(c) hai lần build dùng chung một thư mục cache (không cách ly) vs mỗi lần một môi trường mới
  dùng chung cache  → build phát hành đọc được: module.exports="DOC-HAI"
  môi trường mới/lần → build phát hành đọc được: module.exports="sach"
(d) giới hạn: ai đó merge mã độc vào chính nhánh phát hành, build ở nền tảng L3 hợp lệ
  nền tảng ký đúng sự thật (repo chính chủ, tag, commit thật) → kiểm provenance: CHO PHÉP
  ⇒ provenance trả lời "dựng ở đâu, từ đâu", KHÔNG trả lời "mã có sạch không" (cần review, SAST, SCA… ở các chương trước)</div>
<p>Read (c) closely: it simulates <em>cache poisoning</em>. Build A (a trial branch, which anyone can submit) writes a malicious file <code>dep.js</code> into the shared cache folder; the release build that runs afterwards reads exactly that file, so the malicious code gets into the release file while the provenance still honestly says "built from this tag". That is why L3 requires builds not to influence each other: every build gets a fresh environment and inherits no state from the previous one.</p>
<p>Point (d) is the one to remember: <strong>provenance does not judge code</strong>. If malicious code is already in the official release branch, an L3 platform still honestly signs "built from this repo, this tag". That matches the lessons of real incidents: the backdoored xz-utils release (CVE-2024-3094, oss-security post of 29/03/2024) came from <em>upstream</em>, and Ultralytics in 12/2024 was attacked by hijacking a GitHub Actions workflow (PyPI blog, 11/12/2024). A "certificate of origin" only helps you tell <em>which build came from where</em> so you can reject fakes; it does not replace code review, SAST, SCA or hardening the workflow (chapter 8). The reading of each incident is mine, not a conclusion stated by those sources.</p>

<h3>On GitHub: actions/attest and L2, reusable workflows and L3</h3>
<p><code>actions/attest-build-provenance</code> is the name you will meet in many older guides; its README says that since v4 it is "simply a wrapper" on <code>actions/attest</code> and that new work should use <code>actions/attest</code>. A minimal L2 workflow for a <code>.tgz</code> file (<code>subject-path</code>, and the <code>id-token</code> and <code>attestations</code> permissions are all in the docs; the action SHA was checked on 09/12/2026 with <code>gh api repos/actions/attest/git/ref/tags/v4.2.2</code>, which returns exactly commit <code>1e69f48a…</code> for tag <code>v4.2.2</code>):</p>
<pre><code class="language-yaml">name: release-l2
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: read       # read the source
      id-token: write      # OIDC token for signing
      attestations: write  # store the attestation
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - name: pack
        run: npm pack
      # since v4 the former is just a wrapper
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: labflow-api-*.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: labflow-api
          path: labflow-api-*.tgz</code></pre>
<p>To reach L3, docs.github.com ("Using artifact attestations and reusable workflows to achieve SLSA v1 Build Level 3") requires the build to live in a <strong>reusable workflow</strong> that also creates the attestation. You put it in a <em>separate repository</em> (editable only by the platform team) and the application repository only <em>calls</em> it:</p>
<pre><code class="language-yaml">name: npm-pack
on:
  workflow_call:
permissions: {}
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      id-token: write
      attestations: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm pack
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: labflow-api-*.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: labflow-api
          path: labflow-api-*.tgz</code></pre>
<pre><code class="language-yaml">name: release-l3
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  build:
    # build logic lives in another repo
    uses: labflow/build-workflows/.github/workflows/npm-pack.yml@v1
    permissions:
      contents: read
      id-token: write
      attestations: write</code></pre>
<p>When the attestation is signed by a reusable workflow, <strong>that reusable workflow is the "signer"</strong>, so verification must use <code>--signer-workflow</code> or <code>--signer-repo</code> (per the <code>gh attestation verify</code> manual). Practical note: I ran <code>actionlint</code> 1.7.12 and real <code>js-yaml</code> on all three files; running the workflows on GitHub itself is outside this lesson. Mind the tool's limit: <code>actionlint</code> checks syntax and expressions, it does <em>not</em> check that a SHA exists; that is why the SHA above was checked separately with <code>gh api</code>, not inferred from the "no errors" lines.</p>
<div class="out">$ actionlint labflow/.github/workflows/release-l2.yml
(không lỗi)
$ actionlint labflow/.github/workflows/release-l3.yml
(không lỗi)
$ actionlint build-workflows/.github/workflows/npm-pack.yml
(không lỗi)

$ actionlint bad/release-bad.yml
chay/dso-7-4-slsa/bad/release-bad.yml:11:36: "github.event.head_commit.message" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
11 |         run: echo "Phát hành &#36;{{ github.event.head_commit.message }}"
   |                                  ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
chay/dso-7-4-slsa/bad/release-bad.yml:14:29: property "khong-ton-tai" is not defined in object type {} [expression]
   |
14 |           subject-path: &#36;{{ steps.khong-ton-tai.outputs.tep }}
   |                             ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
thoát=1

$ shellcheck -s bash labflow/scripts/verify-provenance.sh
(không lỗi)

$ shellcheck -s bash bad/verify-bad.sh
chay/dso-7-4-slsa/bad/verify-bad.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
chay/dso-7-4-slsa/bad/verify-bad.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-4-slsa/bad/verify-bad.sh:4:6: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-4-slsa/bad/verify-bad.sh:5:25: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-4-slsa/bad/verify-bad.sh:7:4: note: Double quote to prevent globbing and word splitting. [SC2086]
thoát=1</div>
<div class="out">release-l2.yml → name, on, permissions, jobs | jobs: build
release-l3.yml → name, on, permissions, jobs | jobs: build
npm-pack.yml → name, on, permissions, jobs | jobs: build</div>
<p>Top part: the three correct workflows report no errors (the "(không lỗi)" lines are the script's own "no errors" message). Bottom part is a <em>deliberately broken</em> version (<code>bad/release-bad.yml</code>): actionlint really catches the injection through the commit message (taught in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Supply-chain security</a>) and a reference to a step that does not exist. The fix is to pass the value through an environment variable — details in chapter 8 of this course (coming soon; the injection part).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub account/Actions to run real workflows) — on your machine you should see:</strong> after pushing a tag <code>v0.0.1</code> to your own <em>public</em> repository, the <code>build</code> job is green; the repository's Attestations section has an entry for the <code>.tgz</code>; <code>gh attestation verify labflow-api-*.tgz --repo &lt;you&gt;/&lt;repo&gt;</code> exits 0. <strong>Done when:</strong> after changing one byte of the file the same command reports that no matching attestation was found. Note: the docs say attestations for private repositories need GitHub Enterprise Cloud — check the docs before trying a private repo.</p></div>

<div class="callout ok"><p><strong>For Node.js (npm): <code>npm publish --provenance</code> and <code>npm audit signatures</code>.</strong> This is how npm users meet provenance every day, and it is <em>npm's own</em> provenance (built on Sigstore, the same family as the attestations above). Publisher side: run <code>npm publish --provenance</code> (or set <code>publishConfig.provenance</code> in <code>package.json</code>) from a GitHub Actions job with <code>permissions: id-token: write</code>; with npm "trusted publishing" (OIDC login, no long-lived token) provenance is also produced on publish. Consumer side: <code>npm audit signatures</code> checks the registry signatures and provenance of installed packages. By this lesson's scale that is <strong>L2</strong> (the platform signs; with no isolating reusable workflow it is not L3). For the required npm CLI version and repository conditions (public repo, GitHub-hosted runner) see the npm audit page in the links at the end. <strong>Not run in this lesson</strong> (no npm/GitHub account on the authoring machine).</p></div>

<h3>slsa-github-generator: a tool you will meet in older projects, now discontinued</h3>
<p>Before GitHub had built-in attestations, the <strong>slsa-github-generator</strong> project (from the slsa-framework organisation) offered reusable workflows to reach L3. When I read the repository page on 09/12/2026 its README said the repository is <strong>archived</strong> (archived by the owner on 02/12/2026, read-only) and "we recommend GitHub artifact attestations". The <code>slsa-verifier</code> repository is archived too, and its README points to <code>slsa-framework/verifier</code> or to <code>gh attestation verify</code>. What this means for you:</p>
<ul>
<li><strong>New projects</strong>: use the built-in attestations (the two workflows above). I do not print generator syntax because the remaining README has no usage section I could verify — do not copy from old blog posts without reading the repository.</li>
<li><strong>Old customer projects</strong>: if you see <code>uses: slsa-framework/slsa-github-generator/…</code> in a workflow, that is legacy code that no longer gets fixes; the intern's job is to <em>write it down</em> and ask the lead about a migration plan, not to change it alone.</li>
<li><strong>Jenkins/GitLab/Azure DevOps</strong>: GitHub-style built-in provenance is not available; the SLSA model (platform signs, consumer checks expectations) still applies but the tools differ — that is covered in chapter 8 (coming soon; the Jenkins/GitLab/Azure part).</li>
</ul>

<h3>Verify provenance before deploy: a script with five conditions</h3>
<p>This script replaces the blind "pull and swap" trust. It pins the repo, the <em>signing workflow</em> and the committed SHA, and forbids self-hosted runners; <code>--source-digest</code>, <code>--signer-workflow</code>, <code>--deny-self-hosted-runners</code> and <code>--format json</code> all appear in the <code>gh attestation verify</code> manual (read on 09/12/2026):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run before deploying
set -euo pipefail
FILE="&#36;{1:?cách dùng: verify-provenance.sh &lt;tệp.tgz&gt; &lt;commit-sha-40-hex&gt;}"
EXPECT_SHA="&#36;{2:?thiếu commit SHA đã chốt lúc bắt đầu deploy}"
if [[ ! "$EXPECT_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "từ chối: SHA phải đủ 40 ký tự hex (không dùng tên nhánh)" &gt;&amp;2
  exit 2
fi
# --repo = the calling repo (where the attestation is stored); --signer-workflow = the shared workflow in ANOTHER repo that actually signed
REPO="labflow/api"
# the signer is the shared workflow in build-workflows, not the app repo
SIGNER="labflow/build-workflows/.github/workflows/npm-pack.yml"
OUT="$(mktemp)"
trap 'rm -f "$OUT"' EXIT
if ! gh attestation verify "$FILE" &#92;
    --repo "$REPO" &#92;
    --signer-workflow "$SIGNER" &#92;
    --source-digest "$EXPECT_SHA" &#92;
    --deny-self-hosted-runners &#92;
    --format json &gt; "$OUT"; then
  echo "KHÔNG hợp lệ — dừng deploy" &gt;&amp;2
  exit 1
fi
# log builder.id
jq -r '.[0].verificationResult.statement.predicate.runDetails.builder.id' "$OUT"
echo "provenance hợp lệ — được phép deploy $FILE"</code></pre>
<p>A note for newcomers, because the two flags look contradictory: <code>--repo labflow/api</code> is the <strong>calling</strong> repository — where the attestation is stored. <code>--signer-workflow labflow/build-workflows/…/npm-pack.yml</code> is the shared workflow in <strong>another</strong> repository — it is the one that signed. They are different repositories, so there is no contradiction: we ask "an attestation of this app repo, signed by exactly that shared workflow".</p>
<p>Two design points. The full 40-hex-character SHA is passed in (not a branch name) — the same lesson as cuongthai.com's incident of <strong>23/09/2026</strong>, when the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the committed SHA and 26 not-yet-deployed commits reached GitHub; and the script <em>logs the builder.id</em> so you can trace it later. Real <code>shellcheck</code> 0.11.0 reports the script clean, while <code>bad/verify-bad.sh</code> (unquoted variables, an unchecked <code>cd</code>) is caught — see the output above.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no logged-in gh and no real artifact on GitHub) — on your machine you should see:</strong> run <code>./scripts/verify-provenance.sh labflow-api-1.0.0.tgz &lt;40-hex-sha&gt;</code> on a real file: it prints one builder.id line then the script's "valid" message. Give a wrong SHA and it exits 1 with its "not valid" message. <strong>Done when:</strong> both cases behave that way. Minimal command to try by hand: <code>gh attestation verify labflow-api-1.0.0.tgz --repo &lt;you&gt;/&lt;repo&gt; --format json</code>.</p></div>

<p><strong>For container images, verify by digest, not by tag.</strong> The script above checks a <code>.tgz</code>; syllabi and interviews often ask about images too. The command has the same flags, only the subject becomes an OCI address:</p>
<pre><code class="language-bash">gh attestation verify oci://ghcr.io/&lt;owner&gt;/&lt;image&gt;@sha256:&lt;digest&gt; --repo &lt;owner&gt;/&lt;repo&gt;</code></pre>
<p>A tag (<code>:latest</code>, <code>:v1.4.0</code>) is a <em>movable</em> label: today it points to a clean image, tomorrow someone pushes another image to the same tag. The digest <code>sha256:…</code> is bound to the exact content, so an attestation that matches the digest speaks about the image you are about to run. For cuongthai.com (images on GHCR): the deploy step must <em>pin the digest</em> at build/push time, then pull and verify with that very digest, never by tag. <strong>Not run in this lesson</strong> (no real image on GHCR on the authoring machine).</p>

<h3>Run it step by step (repeat on your machine)</h3>
<p>You need Node 22+, <code>git</code> and <code>openssl</code> (lab set up in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>). The simulation files are printed in the sections above: <code>lib.mjs</code> (the <code>pae</code>, <code>signBytes</code>, <code>verifyBytes</code> and <code>statement</code> functions) in "Run 2" and "Inside a provenance", plus the excerpts of 02 and 03; copy them out, nothing else needs installing for the simulated part.</p>
<ol>
<li>Create a folder <code>slsa-demo/</code>, a temporary git repo with one commit, then <code>git archive --format=tar.gz -o app.tgz HEAD</code>. Note <code>git rev-parse HEAD</code> and <code>shasum -a 256 app.tgz</code>.</li>
<li>Write an L1 provenance (JSON as in "Inside a provenance") without a signature; change the repo name to another repository and notice you needed nobody's permission.</li>
<li>Make keys: <code>openssl genpkey -algorithm ed25519 -out platform.key</code>, then <code>openssl pkey -in platform.key -pubout -out platform.pub</code>.</li>
<li>Sign the PAE bytes with <code>openssl pkeyutl -sign -inkey platform.key -rawin -in pae.bin -out sig.bin</code> and verify with <code>-verify -pubin -inkey platform.pub -sigfile sig.bin</code> (these are the <code>openssl</code> calls the simulation makes). On macOS, <code>/usr/bin/openssl</code> may be LibreSSL and lack <code>-rawin</code>; if it fails, install OpenSSL 3 with your package manager.</li>
<li>Write the seven-scenario checker; the "valid signature but another repo" scenario must be rejected.</li>
<li>Push a tag to a trial public repository, look at the Attestations tab and run <code>gh attestation verify</code> as in the "Not run in this lesson" box above.</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson (needs a GitHub account + gh CLI on your machine):</strong> step 6.</p></div>
<pre><code class="language-bash">gh auth status
gh attestation verify labflow-api-1.0.0.tgz --repo &lt;bạn&gt;/&lt;kho&gt; --format json --jq '.[0].verificationResult.statement.predicate.runDetails.builder.id'</code></pre>

<h3>How companies do it</h3>
<ul>
<li><strong>Customers ask for evidence</strong>: outsourcing projects for Japanese, US and European customers often come with a security checklist (some customers refer to NIST SSDF, SP 800-218). Provenance + SBOM + signature, stored with every release, is evidence "this build came from this commit, in this pipeline" taken straight from the pipeline — not written by hand.</li>
<li><strong>Pick the level by risk</strong>: a widely used library or software handed to a customer deserves L3 (the platform team's reusable workflow); an internal app usually stops at L2.</li>
<li><strong>Intern, first week</strong>: you will not design L3; you will (1) run <code>gh attestation verify</code> when someone asks "where did this image come from", (2) read <code>builder.id</code> and compare, (3) see an <code>attest</code> step missing <code>id-token: write</code> and understand why the job is red.</li>
<li><strong>Store and trace</strong>: keep the provenance with the release so that after an incident (like Codecov 2021: the Bash Uploader script was modified and customers had to rotate every CI secret) you know which build came from which pipeline.</li>
</ul>
<p><strong>For cuongthai.com</strong> (one VPS + Compose + scripts): images are built on the home machine and pushed to GHCR, the VPS only pulls — on the SLSA scale that is <strong>L0</strong> (no provenance), and if a script hand-writes a JSON file it is only L1. For a personal site that is acceptable; the better first step is pinning the <em>digest</em> and the SHA at deploy time. When is it worth moving? When you build with GitHub Actions instead of the home machine (a developer machine can be infected without you knowing), when other people also push images, or when a customer demands proof of origin. Then one <code>attest</code> step (L2) and one <code>gh attestation verify</code> line in <code>deploy-nha.sh</code> are enough — do not rush to reusable workflows for a one-person repository.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>Intern/fresher — "What is SLSA? How do L1, L2 and L3 differ?"</strong> Model answer: SLSA is a framework ranking how trustworthy a build process is; L1 has provenance, L2 has provenance signed by the platform, L3 isolates builds and keeps the signing key away from build steps. Follow-up: "why does L2 not stop a malicious build step?" — because the key can sit beside user code. Common mistake: calling SLSA a vulnerability scanner.</li>
<li><strong>Intern/fresher — "How is provenance different from an image signature?"</strong> Model answer: a signature says "who signed"; provenance says "which commit and which workflow built it"; an attestation is a signed statement. Follow-up: "does provenance prove the image is clean?" — no (scenario (d)). Common mistake: believing a signature means safe.</li>
<li><strong>1–2 years — "What do you check in the provenance before deploying?"</strong> Model answer: signature, digest match, builder/signer workflow, repo, ref is a tag, commit equals the committed SHA, no unknown parameters. Follow-up: "why not only check the signature?" — a valid fork also has a signature (scenario D). Mistake: comparing by branch name instead of SHA.</li>
<li><strong>3+ years — "How do you take a pipeline to Build L3 on GitHub, and what risk remains?"</strong> Model answer: build in a reusable workflow in a separate repo, create the attestation there, verify with <code>--signer-workflow</code>; remaining risks are malicious code in the source, who may edit the reusable workflow, and consumers who do not verify. Follow-up: "what if the reusable workflow's tag is moved?" — pin it by SHA (chapter 8, coming soon). Mistake: claiming L3 without a reusable workflow.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Redo steps 1–5 of "Run it step by step" with your own files on a small repo that has one commit.</li>
<li>Add an eighth scenario to the checker: a valid provenance whose <code>ref</code> is <code>refs/tags/v1.4.0-rc1</code>. Decide (with a reason) whether to allow it and fix the regular expression.</li>
<li>Open the workflow of a repository you own; check whether the build job has <code>id-token: write</code> and <code>attestations: write</code>, then record whether you are at L0, L1 or L2.</li>
<li>Write three lines explaining to a non-IT person why "a valid signature" is not enough.</li>
</ol>
<p><strong>Done when:</strong> your checker rejects the "valid signature, other repo" scenario and prints the reason; and you can say how L2 differs from L3 in one sentence.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SLSA</span><span class="v">a ranking framework; the Build track has L0–L3.</span></div>
<div class="kv"><span class="k">provenance</span><span class="v">a statement of how and from where a file was built.</span></div>
<div class="kv"><span class="k">attestation</span><span class="v">a signed statement about a product.</span></div>
<div class="kv"><span class="k">in-toto Statement</span><span class="v">the outer format of the statement: subject + predicateType + predicate.</span></div>
<div class="kv"><span class="k">DSSE</span><span class="v">envelope format holding content + type + signature; signs the PAE.</span></div>
<div class="kv"><span class="k">reusable workflow</span><span class="v">a workflow called from another workflow; the base of Build L3 on GitHub.</span></div>
<div class="kv"><span class="k">producer</span><span class="v">you: choose a capable platform and publish the provenance.</span></div>
<div class="kv"><span class="k">builder.id</span><span class="v">URI of the build platform; consumers compare it to their trust list.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Provenance is software's certificate of origin; SLSA Build L1/L2/L3 ranks how hard it is to forge.</li>
<li>L1 is self-declared, L2 is signed by the platform (stops post-build edits), L3 adds build isolation and hides the signing key from build steps.</li>
<li>On GitHub, attestations alone are L2; adding reusable workflows is what reaches L3 (per the docs, read 09/12/2026).</li>
<li>A valid signature is not enough: check the repo, signing workflow, ref, commit and unknown parameters against expectations you set.</li>
<li>Provenance does not judge whether code is clean; it works alongside review, SAST, SCA and pipeline hardening.</li>
<li>slsa-github-generator and slsa-verifier are archived (02/12/2026); new projects use built-in attestations.</li>
</ul>

<p>📌 Further reading:</p>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0 — Levels</span><span class="lc-sub">Definitions of Build L0–L3 and the risk each level targets (the page says "Retired"; v1.2 is current).</span></span>
</a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/provenance" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0 — Provenance</span><span class="lc-sub">The buildDefinition and runDetails structure, exactly as in this lesson's demo.</span></span>
</a>
<a class="link-card" href="https://cli.github.com/manual/gh_attestation_verify" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gh attestation verify — manual</span><span class="lc-sub">Every check flag: --signer-workflow, --source-digest, --deny-self-hosted-runners…</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/concepts/security/artifact-attestations" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Artifact attestations</span><span class="lc-sub">Why attestations alone are Build L2 and reusable workflows take you to L3.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-audit" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm audit — docs</span><span class="lc-sub">The <code>npm audit signatures</code> section: verify registry signatures and provenance of installed packages.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · SLSA và provenance</span>
<h2>Giấy chứng nhận xuất xứ cho phần mềm: provenance nói "ai dựng, từ đâu", và mức SLSA nói giấy đó khó giả đến đâu</h2>
<p class="lead">Ký số (bài 7.3) trả lời "ai ký". <strong>Provenance</strong> (chứng nhận nguồn gốc build) trả lời câu khó hơn: <em>tệp này được dựng từ commit nào, bởi quy trình nào, trên máy nào</em>. <strong>SLSA</strong> (Supply-chain Levels for Software Artifacts — các mức an toàn chuỗi cung ứng cho sản phẩm phần mềm) xếp độ đáng tin của giấy chứng nhận đó thành ba mức Build L1, L2, L3. Học xong bài, bạn đọc được một provenance, nói được mỗi mức chống kiểu tấn công nào, và viết được bước kiểm trước khi deploy.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3 — Phát hành</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — Dựng ảnh một lần</a>: bước <code>actions/attest</code> ký một "tuyên bố" gắn digest của ảnh/tệp với workflow và commit đã dựng ra nó, rồi <code>gh attestation verify</code> kiểm lại; sửa một byte là không còn attestation khớp. Hai bài đó cũng đã nói giới hạn: kho private cần GitHub Enterprise Cloud, và attestation chứng minh <em>nguồn gốc</em>, không chứng minh sản phẩm <em>đúng</em>. Cơ chế ký OIDC nằm ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a> (khoá khác, không phải khoá này).</p></div>
<p>Các bài đó cho bạn cái nút bấm. Bài này trả lời ba câu mà nút bấm không trả lời: (1) giấy đó <em>bên trong</em> ghi gì; (2) "SLSA Build L2 hay L3" nghĩa là gì và vì sao L2 chưa đủ; (3) lúc deploy phải kiểm những trường nào — vì chữ ký đúng mà quên kiểm nội dung thì vẫn bị lừa. Phần ký keyless (Fulcio, Rekor) đã mở nắp ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a>; việc nhét bước kiểm vào script deploy và vào Kubernetes là <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">bài 7.5</a> (sắp có).</p>

<h3>SLSA là gì, bằng hình: chuỗi cung ứng và chỗ kẻ xấu chen vào</h3>
<p>Liên tưởng: một thùng sữa có <strong>giấy chứng nhận xuất xứ</strong> ghi nhà máy nào, dây chuyền nào, lô nào. Giấy in tại tiệm photo thì vô giá trị; giấy do chính nhà máy đóng dấu, trong phòng khoá mà công nhân không vào được, thì đáng tin. SLSA không dạy bạn làm sữa — nó chỉ xếp hạng <em>giấy</em> đáng tin tới đâu.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mã nguồn</div><div class="lz-nsub">Ai được merge? Commit có bị sửa ngầm không? (Bài 7.4 không phủ phần này; xem ô "Source track" bên dưới.)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Build (dựng)</div><div class="lz-nsub">Biến mã nguồn thành sản phẩm. Kẻ xấu chen vào ở đây: sửa bước build, đầu độc cache, ăn cắp khoá ký. <strong>SLSA Build track phủ đúng đoạn này.</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lưu và phân phối</div><div class="lz-nsub">Registry, trang tải về. Kẻ xấu thay tệp SAU khi build xong — Build L2 chặn đúng kiểu này.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Người dùng / máy deploy</div><div class="lz-nsub">Kiểm giấy trước khi dùng. Không kiểm thì mọi mức SLSA đều vô nghĩa.</div></div></div>
</div>
<p>Theo trang levels của đặc tả v1.0 trên slsa.dev (đọc ngày 09/12/2026), ba mức nhắm ba rủi ro khác nhau: <strong>L1</strong> nhắm <em>sai sót và thiếu tài liệu</em>, <strong>L2</strong> nhắm <em>giả mạo sau khi build</em>, <strong>L3</strong> nhắm <em>giả mạo ngay trong lúc build</em>. Cần nói thẳng một điều về phiên bản: trang v1.0 ghi "Status: Retired" và chỉ v1.2 là bản hiện hành; v1.2 <em>thêm</em> một "Source track" (bảo vệ quy trình phát triển mã nguồn). Đề cương Build L1–L3 vẫn đúng; bài chỉ dạy Build track vì đó là phần pipeline của bạn làm được ngay. Muốn biết Source track đòi gì, đọc trang "What's new" của v1.2 — tôi chưa đọc được trang levels của v1.2 (báo 404) nên không viết chi tiết.</p>

<h3>Build L0, L1, L2, L3: mỗi mức đòi gì</h3>
<table>
<thead><tr><th>Mức</th><th>Đòi hỏi (theo slsa.dev v1.0)</th><th>Chống được</th><th>Ví dụ đời thường</th></tr></thead>
<tbody>
<tr><td>L0</td><td>Không có gì</td><td>—</td><td>Hộp sữa không giấy tờ</td></tr>
<tr><td>L1</td><td>Provenance tồn tại, mô tả build ra sao (có thể chưa đầy đủ, chưa ký)</td><td>Nhầm lẫn, thiếu tài liệu</td><td>Tờ ghi tay "lô 42, dây chuyền B"</td></tr>
<tr><td>L2</td><td>Build chạy trên nền tảng được thuê/host; <strong>nền tảng</strong> tạo và ký provenance; người dùng kiểm chữ ký</td><td>Sửa tệp sau khi build; giấy do máy cá nhân tự khai</td><td>Giấy có dấu mộc của nhà máy</td></tr>
<tr><td>L3</td><td>Thêm: các lần build không ảnh hưởng nhau; khoá ký <strong>không</strong> truy cập được từ bước build do người dùng viết</td><td>Bước build độc, cache bị đầu độc, đánh cắp khoá ký</td><td>Dấu mộc cất trong phòng riêng, công nhân không vào được</td></tr>
</tbody>
</table>
<p>Hai điểm hay bị hiểu sai. Một: <strong>trách nhiệm chia đôi</strong> — đặc tả nói nền tảng build phải tăng cường kiểm soát để đạt mức, còn <em>producer</em> (bên làm ra phần mềm, tức bạn) phải chọn nền tảng đủ mức, build theo quy trình nhất quán và phát hành provenance. Hai: mức SLSA là mức của <strong>sản phẩm theo cách bạn dựng nó</strong>, không phải nhãn gắn cho công cụ. Dùng GitHub Actions mà build bằng script chạy tay trên laptop vẫn là L0.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi dùng công cụ SLSA nên tôi đã đạt L3".</strong> Mức do <em>cả chuỗi</em> quyết định: provenance có do nền tảng ký không, bước build có cách ly khỏi khoá ký không, và — quan trọng nhất — <em>người dùng có kiểm không</em>. Theo docs.github.com (đọc ngày 09/12/2026): artifact attestations "by itself" cho SLSA v1.0 Build Level 2; muốn L3 phải kèm reusable workflow (workflow dùng chung) để cách ly quy trình build khỏi workflow gọi nó. Đừng ghi "SLSA L3" vào báo cáo cho khách khi bạn mới ký bằng một bước <code>attest</code> trong chính workflow của repo.</p></div>

<h3>Provenance bên trong: một tờ khai có cấu trúc</h3>
<p>Trước khi đọc bảng, giải mấy từ lạ bằng đời thường. <strong>in-toto</strong> là mẫu đơn chung cho mọi "tờ khai" về phần mềm, có sẵn các ô cố định. <strong>subject</strong> là ô "khai về cái gì" (tệp + digest). <strong>predicateType</strong> là nhãn loại tờ khai ("đây là tờ khai SLSA provenance v1"), <strong>predicate</strong> là phần nội dung khai. <strong>buildType</strong> là nhãn con cho biết "dựng theo quy trình loại nào" (ví dụ workflow GitHub Actions), để người đọc biết cách hiểu các tham số. <strong>DSSE</strong> là <em>phong bì dán niêm</em>: bên ngoài ghi loại thư (<code>payloadType</code>), bên trong là tờ khai, con dấu là chữ ký. <strong>PAE</strong> là cách ghép "loại thư + độ dài + nội dung" thành một chuỗi byte duy nhất <em>trước khi</em> ký, để không ai đổi nhãn loại mà vẫn giữ được chữ ký.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">subject</span><span class="lz-d">Khai về cái gì: tên + digest của tệp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">predicate</span><span class="lz-d">Khai gì: dựng từ repo, commit nào, bởi workflow nào; <code>predicateType</code> là nhãn loại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">PAE</span><span class="lz-d">Ghép loại + nội dung thành một chuỗi byte duy nhất.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chữ ký → phong bì DSSE</span><span class="lz-d">Nền tảng ký chuỗi PAE; tờ khai + chữ ký là một phong bì.</span></div>
</div>
<p>Provenance của SLSA v1 là một "tuyên bố" (statement) theo định dạng in-toto, có <code>predicateType</code> là <code>https://slsa.dev/provenance/v1</code>. Các trường chính, theo trang provenance của đặc tả:</p>
<div class="kv-grid">
<div class="kv"><span class="k">subject (đối tượng được chứng nhận)</span><span class="v">tên + digest của tệp/ảnh. Giấy gắn với <em>nội dung</em> (digest), không gắn với tên tệp.</span></div>
<div class="kv"><span class="k">buildDefinition.buildType</span><span class="v">loại quy trình build; quyết định cách hiểu các tham số bên dưới.</span></div>
<div class="kv"><span class="k">externalParameters (tham số từ bên ngoài)</span><span class="v">những gì người dùng truyền vào build (repo, ref…). Đặc tả: giá trị này <em>không tin được</em>, phải có trong provenance và <strong>phải được kiểm ở phía người dùng</strong>.</span></div>
<div class="kv"><span class="k">internalParameters</span><span class="v">tham số do nền tảng đặt, được tin vì nền tảng được tin; tuỳ chọn.</span></div>
<div class="kv"><span class="k">resolvedDependencies</span><span class="v">đầu vào đã phân giải, vd repo + commit thật.</span></div>
<div class="kv"><span class="k">runDetails.builder.id</span><span class="v">URI chỉ ra nền tảng build đáng tin nào đã chạy; người dùng so với danh sách tin cậy của mình.</span></div>
</div>
<p>Dưới đây là hàm tạo khung provenance trong bản <strong>mô phỏng</strong> của bài (tự viết bằng Node, không phải công cụ SLSA; giữ đúng tên trường của đặc tả, bỏ nhiều trường tuỳ chọn như <code>byproducts</code>, <code>startedOn</code>):</p>
<pre><code class="language-javascript">// khung provenance SLSA v1 (in-toto Statement) — dùng ở 01, 02, 03
export const statement = (subjectName, subjectDigest, repoUri, ref, commit, builderId) =&gt; ({
  _type: 'https://in-toto.io/Statement/v1',
  subject: [{ name: subjectName, digest: { sha256: subjectDigest } }],
  predicateType: 'https://slsa.dev/provenance/v1',
  predicate: {
    buildDefinition: {
      buildType: 'https://example.invalid/labflow/build/v1',
      externalParameters: { repository: repoUri, ref },
      internalParameters: { runner: 'hosted-vm' },
      resolvedDependencies: [{ uri: &#96;git+&#36;{repoUri}@&#36;{ref}&#96;, digest: { gitCommit: commit } }],
    },
    runDetails: { builder: { id: builderId }, metadata: { invocationId: 'run-0001' } },
  },
});</code></pre>
<p>Sau khi bạn chạy xong phần "Chạy thử", dùng <code>jq</code> (công cụ đọc JSON dòng lệnh) bóc đúng các trường quan trọng — đây là output <strong>thật</strong> của jq trên provenance mô phỏng (digest/commit mỗi lần chạy khác nhau vì commit tạm có giờ riêng):</p>
<div class="out">$ jq -r .predicateType statement.json
https://slsa.dev/provenance/v1
$ jq -r .predicate.runDetails.builder.id statement.json
https://github.com/labflow/api/.github/workflows/release.yml
$ jq -c .predicate.buildDefinition.externalParameters statement.json
{"repository":"https://github.com/labflow/api","ref":"refs/tags/v1.4.0"}
$ jq -c .predicate.buildDefinition.resolvedDependencies[0].digest statement.json
{"gitCommit":"cf1006202d46e0893e5689f800de00e31ee13a21"}
$ jq -r .subject[0].digest.sha256 statement.json | cut -c1-16
b4101fcaf7ef85ce</div>

<h3>Chạy thử 1: Build L1 — ai cũng viết được giấy "chứng nhận"</h3>
<p>Dựng một kho git tạm (commit thật, <code>git</code> thật) và sản phẩm là <code>git archive</code> của commit đó:</p>
<div class="out">1) kho git tạm, commit thật: cf1006202d46… (40 ký tự hex)
2) sản phẩm labflow-api-1.4.0.tgz, sha256: b4101fcaf7ef85ce…
3) đã lưu commit + digest cho các bước sau</div>
<p>Rồi hai provenance <strong>không ký</strong>: một do laptop của bạn ghi ("tôi dựng, đây là repo và tag"), một do kẻ xấu viết cho tệp độc hại và khai builder là workflow thật:</p>
<div class="out">MÔ PHỎNG (không phải công cụ SLSA thật) — cấu trúc theo https://slsa.dev/spec/v1.0/provenance
1) provenance L1 do script trên laptop tự viết (không chữ ký):
{"subject":"labflow-api-1.4.0.tgz","builder":"https://builder.example.invalid/laptop-cuong","repo":"https://github.com/labflow/api","ref":"refs/tags/v1.4.0"}
2) kẻ xấu viết provenance giả cho tệp độc hại, khai builder = workflow thật: chỉ là một tệp JSON tự viết, không cần khoá nào, không ai cấp phép
   ⇒ L1 giúp ghi chép/ gỡ lỗi ("dựng thế nào?") nhưng KHÔNG chống giả mạo</div>
<p>Kết luận quan trọng: ở L1, giấy hữu ích cho <em>bạn</em> (gỡ lỗi, "bản này dựng thế nào?") nhưng người ngoài không có lý do tin. Giống tờ ghi tay trên thùng hàng.</p>

<h3>Chạy thử 2: Build L2 — nền tảng giữ khoá, ký bằng phong bì DSSE</h3>
<p>Ở L2, người ký là <em>nền tảng</em>, không phải bước build của bạn. Provenance được bọc trong <strong>DSSE</strong> (Dead Simple Signing Envelope — phong bì ký đơn giản): chữ ký tính trên chuỗi PAE gồm loại nội dung và nội dung, nên không ai đổi được "đây là loại gì" mà giữ nguyên chữ ký. Chữ ký Ed25519 dưới đây do <code>openssl</code> thật tạo; còn "nền tảng" là mô phỏng:</p>
<p>Hai hàm làm nên phong bì nằm trong tệp dùng chung <code>lib.mjs</code>: <code>pae</code> (ghép loại + độ dài + nội dung theo DSSE), <code>signBytes</code> và <code>verifyBytes</code> (gọi <code>openssl</code> thật để ký/kiểm). Bạn chép nguyên khối này vào <code>lib.mjs</code> của mình là đủ để làm lại bước 2–5:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const W = path.resolve(import.meta.dirname, 'tmp'); // thư mục tạm
fs.mkdirSync(W, { recursive: true });
export const p = (f) =&gt; path.join(W, f);
export const sha256 = (buf) =&gt; crypto.createHash('sha256').update(buf).digest('hex');
// gọi openssl thật
export function ossl(args) {
  try { return { ok: true, out: execFileSync('openssl', args, { cwd: W, stdio: 'pipe', encoding: 'utf8' }).trim() }; }
  catch (e) { return { ok: false, out: &#96;&#36;{e.stderr ?? ''}&#36;{e.stdout ?? ''}&#96;.trim() }; }
}

// DSSE (Dead Simple Signing Envelope): ký trên PAE = "DSSEv1 &lt;len type&gt; &lt;type&gt; &lt;len body&gt; &lt;body&gt;"
export const PAYLOAD_TYPE = 'application/vnd.in-toto+json';
export const pae = (type, body) =&gt; Buffer.concat([Buffer.from(&#96;DSSEv1 &#36;{Buffer.byteLength(type)} &#36;{type} &#36;{body.length} &#96;), body]);

export function signBytes(keyFile, bytes) {
  fs.writeFileSync(p('_to-sign.bin'), bytes);
  const r = ossl(['pkeyutl', '-sign', '-inkey', keyFile, '-rawin', '-in', '_to-sign.bin', '-out', '_sig.bin']);
  if (!r.ok) throw new Error(r.out);
  return fs.readFileSync(p('_sig.bin'));
}
export function verifyBytes(pubFile, bytes, sig) {
  fs.writeFileSync(p('_to-ver.bin'), bytes);
  fs.writeFileSync(p('_ver.sig'), sig);
  return ossl(['pkeyutl', '-verify', '-pubin', '-inkey', pubFile, '-rawin', '-in', '_to-ver.bin', '-sigfile', '_ver.sig']).ok;
}</code></pre>
<pre><code class="language-javascript">const BUILDER = 'https://github.com/labflow/api/.github/workflows/release.yml';
const st = statement('labflow-api-1.4.0.tgz', digest, 'https://github.com/labflow/api', 'refs/tags/v1.4.0', sha, BUILDER);
const body = Buffer.from(JSON.stringify(st));
const sig = signBytes('platform.key', pae(PAYLOAD_TYPE, body));
const env = { payloadType: PAYLOAD_TYPE, payload: body.toString('base64'), signatures: [{ sig: sig.toString('base64') }] };
fs.writeFileSync(p('prov-l2.intoto.json'), JSON.stringify(env));</code></pre>
<div class="out">MÔ PHỎNG nền tảng build (không phải GitHub/Sigstore thật) — phong bì DSSE theo https://github.com/secure-systems-lab/dsse; chữ ký Ed25519 là openssl thật
1) nền tảng ký provenance: payloadType = application/vnd.in-toto+json
2) payload (base64) dài 984 ký tự; chữ ký 64 byte
3) payload giải mã → predicateType = https://slsa.dev/provenance/v1
4) người kiểm có platform.pub: chữ ký đúng? → true
5) sửa ref trong payload rồi kiểm lại → false
   ⇒ L2: provenance chống giả mạo SAU build — miễn là khoá chỉ nền tảng giữ</div>
<p>Dòng 5: sửa đúng chữ <code>ref</code> trong payload là chữ ký hỏng. Đây là điều L2 mua cho bạn — nhưng chỉ đúng nếu <strong>chỉ nền tảng</strong> giữ khoá. Trên GitHub, khoá đó là chứng chỉ sống khoảng 10 phút do Fulcio của Sigstore cấp (<a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a>), nên không có khoá dài hạn nào để đánh cắp.</p>

<h3>Chạy thử 3: kiểm provenance — chữ ký đúng chưa đủ</h3>
<p>Đặc tả (trang verifying-artifacts) chia việc của người dùng làm hai bước: <strong>(1)</strong> kiểm chữ ký, digest tệp khớp <code>subject</code>, <code>predicateType</code>, và <code>builder.id</code> nằm trong danh sách tin cậy; <strong>(2)</strong> so các trường với <strong>kỳ vọng do bạn đặt</strong>: builder, repo gốc, <code>buildType</code>, <code>externalParameters</code>. Đặc tả còn dặn: tham số ngoài không nhận ra "SHOULD cause verification to fail" — tức nên làm cho kiểm thất bại. Đây là bộ kiểm mô phỏng theo đúng thứ tự đó:</p>
<pre><code class="language-javascript">const EXPECT = {
  builderId: 'https://github.com/labflow/api/.github/workflows/release.yml',
  repository: 'https://github.com/labflow/api',
  refRe: /^refs&#92;/tags&#92;/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$/,
  buildType: 'https://example.invalid/labflow/build/v1',
  knownParams: ['repository', 'ref'],
};
const TRUSTED = { 'https://github.com/labflow/api/.github/workflows/release.yml': 'platform.pub' };

function verify(artifactBytes, envelope) {
  const steps = [];
  const fail = (s) =&gt; { steps.push('✗ ' + s); return { ok: false, steps }; };
  let st;
  try { st = JSON.parse(Buffer.from(envelope.payload, 'base64')); } catch { return fail('phong bì hỏng'); }
  const bid = st.predicate?.runDetails?.builder?.id;
  const pub = TRUSTED[bid];
  if (!pub) return fail(&#96;builder.id "&#36;{bid}" không nằm trong danh sách tin cậy&#96;);
  if (!envelope.signatures?.length) return fail('không có chữ ký');
  const sigOk = verifyBytes(pub, pae(envelope.payloadType, Buffer.from(envelope.payload, 'base64')), Buffer.from(envelope.signatures[0].sig, 'base64'));
  if (!sigOk) return fail('chữ ký không khớp khoá của builder');
  steps.push('✓ chữ ký đúng, builder tin cậy');
  if (st.subject[0].digest.sha256 !== sha256(artifactBytes)) return fail('digest của tệp KHÔNG khớp subject trong provenance');
  steps.push('✓ digest tệp khớp subject');
  if (st.predicateType !== 'https://slsa.dev/provenance/v1') return fail('predicateType lạ');
  const bd = st.predicate.buildDefinition;
  if (bd.buildType !== EXPECT.buildType) return fail('buildType khác kỳ vọng');
  if (bd.externalParameters.repository !== EXPECT.repository) return fail(&#96;repository "&#36;{bd.externalParameters.repository}" ≠ kỳ vọng&#96;);
  if (!EXPECT.refRe.test(bd.externalParameters.ref)) return fail(&#96;ref "&#36;{bd.externalParameters.ref}" không phải tag phát hành&#96;);
  const la = Object.keys(bd.externalParameters).filter((k) =&gt; !EXPECT.knownParams.includes(k));
  if (la.length) return fail(&#96;externalParameters lạ: &#36;{la.join(',')}&#96;);
  steps.push('✓ repository, ref, buildType, tham số ngoài đều như kỳ vọng');
  return { ok: true, steps };
}</code></pre>
<p>Chạy bảy kịch bản. Đọc kỹ D, E, F — chữ ký của cả ba đều <strong>đúng</strong>:</p>
<div class="out">MÔ PHỎNG bộ xác minh (không phải slsa-verifier / gh attestation verify) — các bước theo slsa.dev/spec/v1.0/verifying-artifacts; chữ ký là openssl thật
A. đúng hết → CHO PHÉP
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✓ repository, ref, buildType, tham số ngoài đều như kỳ vọng
B. tệp bị sửa 1 byte → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✗ digest của tệp KHÔNG khớp subject trong provenance
C. provenance bị sửa sau khi ký (ref → nhánh evil) → TỪ CHỐI
    ✗ chữ ký không khớp khoá của builder
D. chữ ký ĐÚNG nhưng từ fork → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✗ repository "https://github.com/ke-xau/api-fork" ≠ kỳ vọng
E. chữ ký ĐÚNG nhưng ref là nhánh, không phải tag → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✗ ref "refs/heads/feature-x" không phải tag phát hành
F. chữ ký ĐÚNG, có tham số lạ buildCommand → TỪ CHỐI
    ✓ chữ ký đúng, builder tin cậy
    ✓ digest tệp khớp subject
    ✗ externalParameters lạ: buildCommand
G. provenance L1 tự khai từ laptop, không chữ ký → TỪ CHỐI
    ✗ builder.id "https://builder.example.invalid/laptop-cuong" không nằm trong danh sách tin cậy</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chữ ký + builder</span><span class="lz-d">Giấy do nền tảng đáng tin ký, chưa bị sửa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Digest khớp</span><span class="lz-d">Giấy nói về đúng tệp đang cầm (kịch bản B).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm kỳ vọng</span><span class="lz-d">Đúng repo, ref là tag phát hành, không tham số lạ (D, E, F).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cho phép deploy</span><span class="lz-d">Chỉ khi cả ba bước xanh; ghi builder.id vào nhật ký.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm "có provenance" mà không kiểm "provenance nói gì".</strong> Kịch bản D: kẻ xấu fork repo của bạn, dựng trên cùng nền tảng, nhận provenance ký hợp lệ — chỉ khác <code>repository</code>. Nếu script deploy chỉ hỏi "chữ ký có hợp lệ không" thì bản của kẻ xấu lọt. Luôn ràng buộc: repo, workflow ký, ref (tag, không phải nhánh), và commit mong đợi.</p></div>

<h3>Chạy thử 4: vì sao L2 chưa đủ — bước build độc và khoá ký</h3>
<p>Câu hỏi của L3: <em>bước build do người dùng viết</em> có với tới khoá ký không? Nếu có, một dependency độc hoặc một PR độc chạy trong bước build có thể tự ký "giấy chứng nhận" cho tệp độc hại. Mô phỏng dưới đây <strong>chỉ mô hình hoá khái niệm</strong>: "cô lập" ở đây là thư mục và biến môi trường mà bước build nhìn thấy; cô lập thật cần máy ảo hoặc tài khoản hệ điều hành khác. Phần (c) cho thấy ý "mỗi lần build một môi trường mới"; phần (d) cho thấy giới hạn của mọi provenance:</p>
<div class="out">MÔ PHỎNG mô hình runner (không phải GitHub/SLSA thật) — chỉ minh hoạ KHÁI NIỆM L2 vs L3 theo https://slsa.dev/spec/v1.0/levels; thật sự cô lập cần máy ảo/uid khác, ở đây chỉ mô hình hoá bằng "thư mục + biến môi trường nhìn thấy được"
(a) L2 mô hình: khoá ký nằm trên runner, cùng chỗ với bước build do người dùng viết
  bước build độc quét sandbox: tìm thấy file:signing.key
  kẻ xấu ký provenance giả bằng khoá tìm được → người dùng kiểm (chữ ký + builder + repo + ref + digest): CHO PHÉP (bị lừa)
(b) L3 mô hình: khoá ở một thành phần ký riêng, bước build không thấy
  bước build độc quét sandbox: tìm thấy không có gì
  không có khoá ⇒ không tự ký được; chỉ còn cách nhờ nền tảng ký — mà nền tảng chỉ ghi ĐÚNG sự thật (repo/ref/commit thật)
(c) hai lần build dùng chung một thư mục cache (không cách ly) vs mỗi lần một môi trường mới
  dùng chung cache  → build phát hành đọc được: module.exports="DOC-HAI"
  môi trường mới/lần → build phát hành đọc được: module.exports="sach"
(d) giới hạn: ai đó merge mã độc vào chính nhánh phát hành, build ở nền tảng L3 hợp lệ
  nền tảng ký đúng sự thật (repo chính chủ, tag, commit thật) → kiểm provenance: CHO PHÉP
  ⇒ provenance trả lời "dựng ở đâu, từ đâu", KHÔNG trả lời "mã có sạch không" (cần review, SAST, SCA… ở các chương trước)</div>
<p>Đọc kỹ (c): đây là mô phỏng <em>đầu độc cache</em>. Build A (nhánh thử, ai cũng gửi được) ghi một file độc <code>dep.js</code> vào thư mục cache dùng chung; build phát hành chạy sau đọc lại đúng file đó, nên mã độc chui vào tệp phát hành trong khi provenance vẫn ghi trung thực "dựng từ tag này". Đó là lý do L3 đòi các lần build không ảnh hưởng nhau: mỗi lần build một môi trường mới, không thừa hưởng trạng thái của lần trước.</p>
<p>Điểm (d) là điều phải nhớ nhất: <strong>provenance không đánh giá mã</strong>. Nếu mã độc đã nằm trong nhánh phát hành chính chủ, nền tảng L3 vẫn ký trung thực "dựng từ repo này, tag này". Điều đó khớp với bài học ở các vụ thật: bản phát hành xz-utils có cửa hậu (CVE-2024-3094, thư oss-security 29/03/2024) đến từ <em>upstream</em>, và Ultralytics 12/2024 bị tấn công qua việc chiếm workflow GitHub Actions (blog PyPI 11/12/2024). Một "giấy xuất xứ" chỉ giúp bạn xác định <em>bản nào đến từ đâu</em> để loại bản giả; nó không thay review mã, SAST, SCA, hay siết workflow (chương 8). Suy luận cụ thể cho từng vụ là của tôi, không phải kết luận của các trang nguồn.</p>

<h3>Trên GitHub: actions/attest và L2, reusable workflow và L3</h3>
<p><code>actions/attest-build-provenance</code> là tên bạn sẽ gặp trong nhiều hướng dẫn cũ; README ghi từ v4 nó "chỉ là lớp bọc" trên <code>actions/attest</code> và việc viết mới nên dùng <code>actions/attest</code>. Workflow L2 tối thiểu cho một tệp <code>.tgz</code> (<code>subject-path</code>, quyền <code>id-token</code> và <code>attestations</code> đều có trong docs; SHA của action đã kiểm ngày 09/12/2026 bằng <code>gh api repos/actions/attest/git/ref/tags/v4.2.2</code>, trả về đúng commit <code>1e69f48a…</code> của tag <code>v4.2.2</code>):</p>
<pre><code class="language-yaml">name: release-l2
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: read       # đọc mã nguồn
      id-token: write      # xin token OIDC để ký
      attestations: write  # lưu attestation vào kho
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - name: pack
        run: npm pack
      # actions/attest-build-provenance từ v4 chỉ là lớp bọc của actions/attest
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: labflow-api-*.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: labflow-api
          path: labflow-api-*.tgz</code></pre>
<p>Để lên L3, docs.github.com ("Using artifact attestations and reusable workflows to achieve SLSA v1 Build Level 3") yêu cầu quy trình build nằm trong <strong>reusable workflow</strong> cũng tự tạo attestation. Bạn đặt nó ở <em>kho riêng</em> (chỉ nhóm nền tảng sửa được), còn kho ứng dụng chỉ <em>gọi</em>:</p>
<pre><code class="language-yaml">name: npm-pack
on:
  workflow_call:
permissions: {}
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      id-token: write
      attestations: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm pack
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: labflow-api-*.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: labflow-api
          path: labflow-api-*.tgz</code></pre>
<pre><code class="language-yaml">name: release-l3
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  build:
    # quy trình dựng nằm ở KHO KHÁC, người viết kho labflow/api không sửa được bước build
    uses: labflow/build-workflows/.github/workflows/npm-pack.yml@v1
    permissions:
      contents: read
      id-token: write
      attestations: write</code></pre>
<p>Với attestation do reusable workflow ký, <strong>reusable workflow đó mới là "signer"</strong>, nên lúc kiểm phải dùng <code>--signer-workflow</code> hoặc <code>--signer-repo</code> (theo manual của <code>gh attestation verify</code>). Ghi chú thực tế: tôi đã chạy <code>actionlint</code> 1.7.12 và <code>js-yaml</code> thật trên cả ba tệp; chạy thử workflow thật trên GitHub không nằm trong bài này. Lưu ý giới hạn của công cụ: <code>actionlint</code> kiểm cú pháp và biểu thức, <em>không</em> kiểm SHA có tồn tại; vì vậy SHA ở trên được kiểm riêng bằng lệnh <code>gh api</code>, không dựa vào chữ "không lỗi".</p>
<div class="out">$ actionlint labflow/.github/workflows/release-l2.yml
(không lỗi)
$ actionlint labflow/.github/workflows/release-l3.yml
(không lỗi)
$ actionlint build-workflows/.github/workflows/npm-pack.yml
(không lỗi)

$ actionlint bad/release-bad.yml
chay/dso-7-4-slsa/bad/release-bad.yml:11:36: "github.event.head_commit.message" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
11 |         run: echo "Phát hành &#36;{{ github.event.head_commit.message }}"
   |                                  ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
chay/dso-7-4-slsa/bad/release-bad.yml:14:29: property "khong-ton-tai" is not defined in object type {} [expression]
   |
14 |           subject-path: &#36;{{ steps.khong-ton-tai.outputs.tep }}
   |                             ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
thoát=1

$ shellcheck -s bash labflow/scripts/verify-provenance.sh
(không lỗi)

$ shellcheck -s bash bad/verify-bad.sh
chay/dso-7-4-slsa/bad/verify-bad.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
chay/dso-7-4-slsa/bad/verify-bad.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-4-slsa/bad/verify-bad.sh:4:6: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-4-slsa/bad/verify-bad.sh:5:25: note: Double quote to prevent globbing and word splitting. [SC2086]
chay/dso-7-4-slsa/bad/verify-bad.sh:7:4: note: Double quote to prevent globbing and word splitting. [SC2086]
thoát=1</div>
<div class="out">release-l2.yml → name, on, permissions, jobs | jobs: build
release-l3.yml → name, on, permissions, jobs | jobs: build
npm-pack.yml → name, on, permissions, jobs | jobs: build</div>
<p>Phần trên: ba workflow đúng báo "không lỗi". Phần dưới là bản <em>cố ý hỏng</em> (<code>bad/release-bad.yml</code>): actionlint bắt thật lỗi tiêm lệnh qua nội dung commit message (đã dạy ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Bảo mật chuỗi cung ứng</a>) và tham chiếu bước không tồn tại. Cách sửa là chuyển giá trị qua biến môi trường — chi tiết ở chương 8 của khoá này (sắp có; phần tiêm lệnh).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản GitHub/Actions để chạy workflow thật) — trên máy bạn, cần thấy:</strong> sau khi đẩy một tag <code>v0.0.1</code> lên kho <em>public</em> của bạn, job <code>build</code> xanh; trong trang kho, mục Attestations có một bản ghi cho tệp <code>.tgz</code>; <code>gh attestation verify labflow-api-*.tgz --repo &lt;bạn&gt;/&lt;kho&gt;</code> thoát mã 0. <strong>Đạt khi:</strong> sửa một byte của tệp rồi chạy lại thì lệnh báo không tìm thấy attestation khớp. Lưu ý: docs ghi attestation cho kho private cần GitHub Enterprise Cloud — kiểm trang docs trước khi thử trên kho private.</p></div>

<div class="callout ok"><p><strong>Với Node.js (npm): <code>npm publish --provenance</code> và <code>npm audit signatures</code>.</strong> Đây là cách người dùng npm gặp provenance hằng ngày, và là provenance <em>của npm</em> (dựng trên Sigstore, cùng họ với attestation ở trên). Phía phát hành: chạy <code>npm publish --provenance</code> (hoặc đặt <code>publishConfig.provenance</code> trong <code>package.json</code>) từ một job GitHub Actions có <code>permissions: id-token: write</code>; với "trusted publishing" của npm (đăng nhập bằng OIDC, không cần token dài hạn) provenance cũng được sinh khi xuất bản. Phía dùng: <code>npm audit signatures</code> kiểm chữ ký registry và provenance của các gói đã cài. Theo cách xếp của bài, đây là mức <strong>L2</strong> (nền tảng ký; chưa có reusable workflow cách ly nên chưa là L3). Yêu cầu phiên bản npm CLI và điều kiện kho (public, runner do GitHub host) xem trang npm audit ở link cuối bài. <strong>Chưa chạy trong bài</strong> (không có tài khoản npm/GitHub ở máy soạn).</p></div>

<h3>slsa-github-generator: công cụ bạn sẽ gặp trong dự án cũ, đã ngừng</h3>
<p>Trước khi GitHub có attestation tích hợp, dự án <strong>slsa-github-generator</strong> (của tổ chức slsa-framework) cung cấp các reusable workflow để đạt L3. Khi tôi đọc trang kho ngày 09/12/2026, README ghi: kho đã bị <strong>archive</strong> (chủ kho lưu trữ ngày 02/12/2026, chỉ đọc) và "chúng tôi khuyến nghị dùng GitHub artifact attestations". Kho <code>slsa-verifier</code> cũng bị archive, README trỏ sang <code>slsa-framework/verifier</code> hoặc dùng <code>gh attestation verify</code>. Hệ quả cho bạn:</p>
<ul>
<li><strong>Dự án mới</strong>: dùng attestation tích hợp (hai workflow phía trên). Tôi không in cú pháp generator vì README còn lại không có phần hướng dẫn tôi kiểm được — đừng chép từ blog cũ khi chưa đọc kho.</li>
<li><strong>Dự án cũ ở khách hàng</strong>: nếu thấy <code>uses: slsa-framework/slsa-github-generator/…</code> trong workflow, đó là hàng cũ không còn nhận bản vá nữa; việc của intern là <em>ghi lại</em> và hỏi lead về kế hoạch chuyển, không tự sửa.</li>
<li><strong>Jenkins/GitLab/Azure DevOps</strong>: provenance tích hợp kiểu GitHub không có sẵn; mô hình SLSA (nền tảng ký, kiểm kỳ vọng) vẫn áp dụng, công cụ thì khác — sẽ có ở chương 8 (sắp có; phần Jenkins/GitLab/Azure).</li>
</ul>

<h3>Kiểm provenance trước khi deploy: một script năm điều kiện</h3>
<p>Đây là script thay cho bước "kéo về rồi tráo" tin tưởng mù. Nó ràng buộc kho, <em>workflow ký</em>, commit đã chốt và cấm runner tự host; <code>--source-digest</code>, <code>--signer-workflow</code>, <code>--deny-self-hosted-runners</code> và <code>--format json</code> đều có trong manual của <code>gh attestation verify</code> (đọc ngày 09/12/2026):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy ở máy dựng/VPS TRƯỚC khi deploy: chỉ nhận tệp có provenance từ đúng workflow dùng chung, đúng commit đã chốt
set -euo pipefail
FILE="&#36;{1:?cách dùng: verify-provenance.sh &lt;tệp.tgz&gt; &lt;commit-sha-40-hex&gt;}"
EXPECT_SHA="&#36;{2:?thiếu commit SHA đã chốt lúc bắt đầu deploy}"
if [[ ! "$EXPECT_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "từ chối: SHA phải đủ 40 ký tự hex (không dùng tên nhánh)" &gt;&amp;2
  exit 2
fi
# --repo = kho GỌI (nơi attestation được lưu); --signer-workflow = workflow dùng chung ở kho KHÁC, chính là bên đã ký
REPO="labflow/api"
# người ký (signer) là workflow dùng chung ở kho build-workflows, không phải kho ứng dụng
SIGNER="labflow/build-workflows/.github/workflows/npm-pack.yml"
OUT="$(mktemp)"
trap 'rm -f "$OUT"' EXIT
if ! gh attestation verify "$FILE" &#92;
    --repo "$REPO" &#92;
    --signer-workflow "$SIGNER" &#92;
    --source-digest "$EXPECT_SHA" &#92;
    --deny-self-hosted-runners &#92;
    --format json &gt; "$OUT"; then
  echo "KHÔNG hợp lệ — dừng deploy" &gt;&amp;2
  exit 1
fi
# in builder.id (trường có trong SLSA provenance v1) để lưu vào nhật ký deploy
jq -r '.[0].verificationResult.statement.predicate.runDetails.builder.id' "$OUT"
echo "provenance hợp lệ — được phép deploy $FILE"</code></pre>
<p>Chú thích cho người mới, vì hai cờ này trông như mâu thuẫn: <code>--repo labflow/api</code> là kho <strong>gọi</strong> — nơi attestation được lưu. <code>--signer-workflow labflow/build-workflows/…/npm-pack.yml</code> là workflow dùng chung ở kho <strong>khác</strong> — chính nó là bên ký. Hai kho khác nhau nên không mâu thuẫn: ta hỏi "attestation của kho ứng dụng này, do đúng workflow dùng chung kia ký".</p>
<p>Hai điểm thiết kế đáng chú ý: SHA đủ 40 ký tự hex được truyền vào (không phải tên nhánh) — cùng bài học với sự cố <strong>23/09/2026</strong> của cuongthai.com, khi script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì SHA đã chốt, làm 26 commit chưa deploy lọt lên GitHub; và script <em>in builder.id</em> ra nhật ký để sau này truy vết. <code>shellcheck</code> 0.11.0 thật báo script sạch, còn bản <code>bad/verify-bad.sh</code> (biến không đặt trong ngoặc kép, <code>cd</code> không kiểm lỗi) thì bị bắt — xem output ở trên.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có gh đăng nhập và không có artifact thật trên GitHub) — trên máy bạn, cần thấy:</strong> chạy <code>./scripts/verify-provenance.sh labflow-api-1.0.0.tgz &lt;40-hex-sha&gt;</code> với tệp thật: in một dòng builder.id rồi "provenance hợp lệ". Đưa SHA sai → thoát mã 1 với "KHÔNG hợp lệ". <strong>Đạt khi:</strong> cả hai trường hợp ra đúng như vậy. Lệnh tối thiểu để thử tay: <code>gh attestation verify labflow-api-1.0.0.tgz --repo &lt;bạn&gt;/&lt;kho&gt; --format json</code>.</p></div>

<p><strong>Ảnh container thì kiểm theo digest, không theo tag.</strong> Script trên kiểm tệp <code>.tgz</code>; đề cương và phỏng vấn hay hỏi cả ảnh. Lệnh có cùng các cờ, chỉ đổi đối tượng sang địa chỉ OCI:</p>
<pre><code class="language-bash">gh attestation verify oci://ghcr.io/&lt;owner&gt;/&lt;ảnh&gt;@sha256:&lt;digest&gt; --repo &lt;owner&gt;/&lt;kho&gt;</code></pre>
<p>Tag (<code>:latest</code>, <code>:v1.4.0</code>) là nhãn <em>di chuyển được</em>: hôm nay trỏ ảnh sạch, mai ai đó đẩy ảnh khác lên cùng tag. Digest <code>sha256:…</code> gắn với đúng nội dung, nên attestation khớp digest mới nói về đúng ảnh bạn sắp chạy. Với cuongthai.com (ảnh ở GHCR): bước deploy phải <em>chốt digest</em> ngay lúc build/đẩy, rồi kéo và kiểm bằng chính digest đó, không kéo theo tag. <strong>Chưa chạy trong bài</strong> (không có ảnh thật trên GHCR ở máy soạn).</p>

<h3>Chạy thử từng bước (làm lại trên máy bạn)</h3>
<p>Cần Node 22+, <code>git</code> và <code>openssl</code> (lab dựng ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>). Các tệp mô phỏng đã in ở phần trên: <code>lib.mjs</code> (hàm <code>pae</code>, <code>signBytes</code>, <code>verifyBytes</code>, <code>statement</code>) ở mục "Chạy thử 2" và "Provenance bên trong", cùng các đoạn của 02 và 03; bạn chép chúng ra, không cần cài gì thêm cho phần mô phỏng.</p>
<ol>
<li>Tạo thư mục <code>slsa-demo/</code>, một kho git tạm với một commit, rồi <code>git archive --format=tar.gz -o app.tgz HEAD</code>. Ghi lại <code>git rev-parse HEAD</code> và <code>shasum -a 256 app.tgz</code>.</li>
<li>Viết provenance L1 (JSON như mục "Provenance bên trong") không ký; sửa tên repo thành kho khác và nhận ra bạn không cần xin phép ai.</li>
<li>Tạo khoá: <code>openssl genpkey -algorithm ed25519 -out platform.key</code>, rồi <code>openssl pkey -in platform.key -pubout -out platform.pub</code>.</li>
<li>Ký chuỗi PAE bằng <code>openssl pkeyutl -sign -inkey platform.key -rawin -in pae.bin -out sig.bin</code> và kiểm bằng <code>-verify -pubin -inkey platform.pub -sigfile sig.bin</code> (đây là các lệnh <code>openssl</code> mà bản mô phỏng gọi). Trên macOS, <code>/usr/bin/openssl</code> có thể là LibreSSL và không hỗ trợ <code>-rawin</code>; nếu lỗi, cài OpenSSL 3 qua trình quản lý gói của bạn.</li>
<li>Viết bộ kiểm bảy kịch bản; bắt buộc kịch bản "chữ ký đúng nhưng repo khác" phải bị từ chối.</li>
<li>Đẩy một tag lên kho public thử, xem tab Attestations, chạy <code>gh attestation verify</code> như hộp "Chưa chạy trong bài" ở trên.</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài (cần tài khoản GitHub + gh CLI trên máy bạn):</strong> bước 6.</p></div>
<pre><code class="language-bash">gh auth status
gh attestation verify labflow-api-1.0.0.tgz --repo &lt;bạn&gt;/&lt;kho&gt; --format json --jq '.[0].verificationResult.statement.predicate.runDetails.builder.id'</code></pre>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Khách hàng hỏi bằng chứng</strong>: dự án outsourcing cho khách Nhật/Mỹ/châu Âu hay có checklist bảo mật (một số khách tham chiếu NIST SSDF, SP 800-218). Provenance + SBOM + chữ ký, lưu cùng mỗi bản phát hành, là bằng chứng "bản này dựng từ commit này, ở pipeline này" lấy thẳng từ pipeline — không phải viết tay.</li>
<li><strong>Chọn mức theo rủi ro</strong>: thư viện nhiều người dùng hoặc phần mềm giao cho khách thì đáng đạt L3 (reusable workflow của nhóm nền tảng); app nội bộ thường dừng ở L2.</li>
<li><strong>Intern tuần đầu</strong>: bạn sẽ không thiết kế L3; bạn sẽ (1) chạy <code>gh attestation verify</code> khi ai đó hỏi "ảnh này từ đâu", (2) đọc <code>builder.id</code> và đối chiếu, (3) thấy bước <code>attest</code> thiếu quyền <code>id-token: write</code> và hiểu vì sao job đỏ.</li>
<li><strong>Lưu và truy vết</strong>: giữ provenance cùng bản phát hành để khi có sự cố (như Codecov 2021: script Bash Uploader bị sửa, khách hàng phải xoay toàn bộ bí mật CI) bạn biết bản nào dựng bởi pipeline nào.</li>
</ul>
<p><strong>Với cuongthai.com</strong> (một VPS + Compose + script): ảnh được build ở máy nhà rồi đẩy lên GHCR, VPS chỉ kéo về — theo thang SLSA đó là <strong>L0</strong> (không có provenance), và nếu script ghi tay một tệp JSON thì cũng chỉ là L1. Với một web cá nhân, đó là mức chấp nhận được; cái đáng làm trước là chốt <em>digest</em> và SHA khi deploy. Khi nào đáng chuyển? Khi bạn build bằng GitHub Actions thay vì máy nhà (dev máy nhà có thể bị cài mã độc mà bạn không biết), khi có người khác cùng đẩy ảnh, hoặc khi khách hàng đòi chứng minh nguồn gốc. Khi đó thêm một bước <code>attest</code> (L2) và một dòng <code>gh attestation verify</code> vào <code>deploy-nha.sh</code> là đủ — đừng vội reusable workflow cho một kho một người.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Cấp intern/fresher — "SLSA là gì? L1, L2, L3 khác nhau thế nào?"</strong> Mẫu: SLSA là khung xếp hạng độ tin của quy trình build; L1 có provenance, L2 provenance do nền tảng ký, L3 build được cách ly và khoá ký không lộ ra bước build. Đào sâu: "vì sao L2 chưa chặn được bước build độc?" — vì khoá có thể nằm cùng chỗ với mã người dùng. Lỗi hay gặp: nói SLSA là công cụ quét lỗ hổng.</li>
<li><strong>Cấp intern/fresher — "provenance khác chữ ký ảnh thế nào?"</strong> Mẫu: chữ ký nói "ai ký"; provenance nói "dựng từ commit nào, bởi workflow nào"; attestation là một tuyên bố được ký. Đào sâu: "provenance có chứng minh ảnh sạch không?" — không (kịch bản (d)). Lỗi hay gặp: tin có chữ ký là an toàn.</li>
<li><strong>Cấp 1–2 năm — "Trước khi deploy bạn kiểm gì trong provenance?"</strong> Mẫu: chữ ký, digest khớp, builder/signer workflow, repo, ref là tag, commit khớp SHA đã chốt, không tham số lạ. Đào sâu: "vì sao không chỉ kiểm chữ ký?" — fork hợp lệ cũng có chữ ký (kịch bản D). Lỗi: so sánh bằng tên nhánh thay vì SHA.</li>
<li><strong>Cấp 3+ năm — "Làm sao đưa pipeline lên Build L3 trên GitHub, và rủi ro còn lại?"</strong> Mẫu: build trong reusable workflow ở kho riêng, tạo attestation tại đó, kiểm bằng <code>--signer-workflow</code>; rủi ro còn lại là mã độc ngay trong nguồn, quyền sửa reusable workflow, và người dùng không kiểm. Đào sâu: "tag của reusable workflow bị di chuyển thì sao?" — ghim theo SHA (chương 8, sắp có). Lỗi: tuyên bố L3 khi chưa có reusable workflow.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm lại bước 1–5 ở "Chạy thử từng bước" bằng tệp của bạn, trên một kho nhỏ có một commit.</li>
<li>Thêm kịch bản thứ tám vào bộ kiểm: provenance hợp lệ nhưng <code>ref</code> là <code>refs/tags/v1.4.0-rc1</code>. Quyết định (kèm lý do) có cho phép không và sửa biểu thức chính quy.</li>
<li>Mở workflow của một kho bạn có; kiểm xem job build có <code>id-token: write</code> và <code>attestations: write</code> chưa, rồi ghi bạn đang ở L0, L1 hay L2.</li>
<li>Viết ba dòng giải thích cho một người không học IT vì sao "chữ ký đúng" chưa đủ.</li>
</ol>
<p><strong>Đạt khi:</strong> bộ kiểm của bạn từ chối kịch bản "chữ ký đúng, repo khác" và in lý do; và bạn trả lời được L2 khác L3 ở đâu chỉ bằng một câu.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SLSA (mức an toàn chuỗi cung ứng)</span><span class="v">khung xếp hạng; Build track có L0–L3.</span></div>
<div class="kv"><span class="k">provenance (chứng nhận nguồn gốc build)</span><span class="v">tuyên bố ghi tệp được dựng thế nào, từ đâu.</span></div>
<div class="kv"><span class="k">attestation (bản chứng thực)</span><span class="v">tuyên bố đã ký về một sản phẩm.</span></div>
<div class="kv"><span class="k">in-toto Statement</span><span class="v">định dạng khung của tuyên bố: subject + predicateType + predicate.</span></div>
<div class="kv"><span class="k">DSSE (phong bì ký)</span><span class="v">cách bọc nội dung + loại + chữ ký; ký trên PAE.</span></div>
<div class="kv"><span class="k">reusable workflow (workflow dùng chung)</span><span class="v">workflow được gọi từ workflow khác; nền của Build L3 trên GitHub.</span></div>
<div class="kv"><span class="k">producer (bên sản xuất)</span><span class="v">bạn: chọn nền tảng đủ mức và phát hành provenance.</span></div>
<div class="kv"><span class="k">builder.id</span><span class="v">URI của nền tảng build; người dùng đối chiếu danh sách tin cậy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Provenance là giấy xuất xứ của phần mềm; SLSA Build L1/L2/L3 xếp độ khó giả của giấy đó.</li>
<li>L1 là tự khai, L2 do nền tảng ký (chống sửa sau build), L3 thêm cách ly build và giấu khoá ký khỏi bước build.</li>
<li>Trên GitHub, attestation một mình là L2; thêm reusable workflow mới tới L3 (theo docs, đọc 09/12/2026).</li>
<li>Chữ ký đúng chưa đủ: phải kiểm repo, workflow ký, ref, commit và tham số lạ do chính bạn đặt.</li>
<li>Provenance không đánh giá mã sạch hay bẩn; nó đi cùng review, SAST, SCA và siết pipeline.</li>
<li>slsa-github-generator và slsa-verifier đã bị archive (02/12/2026); dự án mới dùng attestation tích hợp.</li>
</ul>

<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0 — Levels</span><span class="lc-sub">Định nghĩa Build L0–L3 và rủi ro mỗi mức nhắm tới (trang ghi "Retired"; v1.2 là bản hiện hành).</span></span>
</a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/provenance" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0 — Provenance</span><span class="lc-sub">Cấu trúc buildDefinition và runDetails, đúng như trong demo của bài.</span></span>
</a>
<a class="link-card" href="https://cli.github.com/manual/gh_attestation_verify" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gh attestation verify — manual</span><span class="lc-sub">Mọi cờ kiểm: --signer-workflow, --source-digest, --deny-self-hosted-runners…</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/concepts/security/artifact-attestations" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Artifact attestations</span><span class="lc-sub">Vì sao attestation một mình là Build L2 và reusable workflow đưa lên L3.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-audit" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm audit — tài liệu</span><span class="lc-sub">Mục <code>npm audit signatures</code>: kiểm chữ ký registry và provenance của gói đã cài.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — Verifying before deploy: from a script to an admission policy|||7.5 — Kiểm trước khi deploy: từ một script tới một chính sách admission",
      slug: "dso-7-5-kiem-khi-deploy",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt cửa kiểm chữ ký vào đúng chỗ: trong deploy-nha.sh (digest một lần, fail-closed, break-glass có vết) rồi thành chính sách Kyverno verifyImages, kèm demo chạy thật và mô phỏng có nhãn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Verifying before deploy</span>
<h2>Signing is not enough: the check must stand where the image runs — first in the deploy script, then as a policy of the whole cluster</h2>
<p class="lead">In lesson 7.3 you signed images, in lesson 7.4 you attached a certificate of origin. But a tamper-evident seal protects nothing if <em>nobody breaks it open to look</em>. This lesson puts the <strong>check gate</strong> in the right place: (1) inside <code>deploy-nha.sh</code> — what to check, in what order, and what to do when the check fails; (2) inside Kubernetes — an <strong>admission policy</strong> (a rule the cluster applies by itself before accepting a Pod) written with Kyverno. By the end you can write a deploy script that "closes the door when in doubt", read a <code>verifyImages</code> policy, and explain when one VPS with one script is still enough.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-5-script-trao-hoan-chinh">Deploy VPS 3.5 — The complete swap script</a>: a good deploy script swaps in a fixed order, keeps the old version so you can go back, and stops the moment a step fails. And in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a> you saw what Kubernetes is and when you do <em>not</em> need it. This lesson does not repeat either; it only inserts a check gate into the script and into the cluster.</p></div>
<p>Inside this course: <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a> gave you the <code>verify-before-deploy.sh</code> script and explained keyless signing (Fulcio, Rekor); <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">lesson 7.4</a> showed how to verify provenance (the certificate of origin). Lesson 7.5 answers the remaining question: <em>where does that check sit in a real deploy, and what happens when it says "no"</em>. You will learn Kubernetes properly in the <a href="/courses/kubernetes">Kubernetes</a> course (in preparation); Kyverno and other cluster policies will come in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (in preparation). Here you need only the signature-check part.</p>

<h3>The picture: signing is the seal, verifying is the person who breaks it</h3>
<p>Analogy: a pharmacy warehouse puts a tamper seal on every box. The seal works <em>only if</em> the person receiving goods looks at it before accepting. If the receiving door never checks seals, the attacker does not need to forge one — they just put a strange box inside. Software is the same: a signature nobody verifies is decoration.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build</span><span class="lz-d">CI builds the image from one commit (lesson 7.4 certifies this step).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sign</span><span class="lz-d">The release workflow signs the image digest (lesson 7.3).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Registry</span><span class="lz-d">Where images live. Anyone with a push token can push — a signature does not stop pushing.</span></div>
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Deploy script</span><span class="lz-d">Checks signature + identity before swapping the container (first half of this lesson).</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Admission</span><span class="lz-d">The Kubernetes cluster itself rejects a failing Pod, no matter who creates it (second half).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run</span><span class="lz-d">Only an image that passed a gate runs.</span></div>
</div>
<p>Why not check only in CI? Because an attacker does not go through your CI. If a push token leaks — like the CI secrets exposed in the <strong>Codecov 2021</strong> incident (the Bash Uploader script was modified to send CI environment variables out; customers had to rotate every secret, per <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov's official security update page</a>) — the attacker can push an image straight to the registry without touching CI. That image has <em>no signature from the release workflow</em>. Only a gate at the place of running catches it. (Linking Codecov to "pushing an image directly" is this lesson's illustrative inference, not something Codecov says.)</p>
<table>
<thead><tr><th>Where to check</th><th>What it catches</th><th>Can it be bypassed?</th></tr></thead>
<tbody>
<tr><td>In CI (after signing)</td><td>Signing/attest failure, wrong identity at build time</td><td>Yes — an attacker pushes an image without going through CI</td></tr>
<tr><td>Deploy script</td><td>An image not signed by your workflow, before the swap</td><td>Yes — someone runs <code>docker compose up</code> directly</td></tr>
<tr><td>Admission (cluster)</td><td>Every Pod created, whether by kubectl, Helm or a GitOps tool</td><td>Hard — except excluded namespaces or a webhook configured to "ignore on error"</td></tr>
</tbody>
</table>
<div class="callout warn"><p>A valid signature still does <strong>not</strong> mean the image is good. The <strong>xz-utils</strong> case (oss-security mail by Andres Freund, 29 March 2024, CVE-2024-3094) was a backdoor inside the upstream release itself — a "correct" build process still builds and signs something bad if the source is already bad. The gate answers only "did this image come from my pipeline", not "is this image safe". That is the job of SAST, SCA and image scanning from earlier chapters.</p></div>

<h3>Run 1: deploy-nha.sh with a check gate</h3>
<p>This is the <code>deploy-nha.sh</code> written for this lesson (named after the manual deploy script of cuongthai.com, rewritten for the fake repo <code>labflow/api</code>). Read the comments — every line has a reason:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# version with a signature gate: verify BEFORE swapping the container
set -euo pipefail

REPO="&#36;{REPO:-ghcr.io/labflow/api}"
TAG="&#36;{1:?cách dùng: deploy-nha.sh vX.Y.Z ~~ usage: deploy-nha.sh vX.Y.Z}"
COMPOSE_FILE="&#36;{COMPOSE_FILE:-docker-compose.prod.yml}"
AUDIT_LOG="&#36;{AUDIT_LOG:-./deploy-audit.log}"
# anchored regexp: this repo, this release.yml, a semver tag
IDENTITY_RE='^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$'
ISSUER='https://token.actions.githubusercontent.com'

log() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" &gt;&gt; "$AUDIT_LOG"; }

[[ "$TAG" =~ ^v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$ ]] || { echo "từ chối: tag phải dạng vX.Y.Z" &gt;&amp;2; exit 2; }

# resolve tag → digest exactly once; use the digest from here on
docker pull "$REPO:$TAG" &gt; /dev/null
REF="$(docker image inspect "$REPO:$TAG" --format '{{index .RepoDigests 0}}')"
[[ "$REF" =~ @sha256:[0-9a-f]{64}$ ]] || { echo "từ chối: không lấy được digest" &gt;&amp;2; exit 2; }

# the gate. Closed by default (fail-closed): any error → stop
verify_gate() {
  if [ "&#36;{SKIP_VERIFY:-0}" = "1" ]; then
    [ -n "&#36;{REASON:-}" ] || { echo "từ chối: SKIP_VERIFY=1 phải kèm REASON=&#92;"lý do&#92;"" &gt;&amp;2; return 2; }
    log "OVERRIDE ref=$REF reason=$REASON"
    echo "CẢNH BÁO: bỏ qua kiểm chữ ký — đã ghi vết vào $AUDIT_LOG" &gt;&amp;2
    return 0
  fi
  cosign verify "$REF" &#92;
    --certificate-identity-regexp "$IDENTITY_RE" &#92;
    --certificate-oidc-issuer "$ISSUER" &gt; /dev/null || return 1   # 1 = check failed
}
# keep the return code: 1 = check failed, 2 = misuse (missing REASON)
rc=0; verify_gate || rc=$?
if [ "$rc" -ne 0 ]; then
  log "REFUSED ref=$REF"
  echo "DỪNG: không deploy $REF — container đang chạy được giữ nguyên" &gt;&amp;2
  exit "$rc"
fi

# only now swap, and swap exactly the digest just verified
IMAGE_REF="$REF" docker compose -f "$COMPOSE_FILE" up -d api
log "DEPLOYED ref=$REF"
echo "đã deploy $REF"</code></pre>
<p>Six design decisions live in those 45 lines — they matter more than the syntax:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Accept only tags shaped vX.Y.Z</div><div class="lz-nsub">An odd argument such as <code>latest</code> is rejected early (exit code 2), before touching the registry.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Turn tag → digest exactly once</div><div class="lz-nsub">From the <code>REF=…</code> line on, only <code>repo@sha256:…</code> is used. A tag can be repointed, a digest cannot (see Run 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Verify by identity, not just "has a signature"</div><div class="lz-nsub">Anchored regexp (<code>^…$</code>): the repo <code>labflow/api</code>, the file <code>release.yml</code>, a semver tag ref. Unanchored, a look-alike repo could slip in (lesson 7.3 showed this).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fail-closed: any error → stop</div><div class="lz-nsub">No <code>|| true</code>, no "warn and carry on". Even when the verification service is unreachable.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Verify BEFORE the swap</div><div class="lz-nsub">If the check fails, <code>compose up</code> has not run: the container serving customers is untouched.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Every decision leaves a trace</div><div class="lz-nsub">Lines <code>DEPLOYED</code>, <code>REFUSED</code>, <code>OVERRIDE</code> go to <code>deploy-audit.log</code> — later, evidence of who deployed what and when.</div></div></div>
</div>
<p>One more piece the script <em>cannot check for itself</em>: <strong>the Compose file must take the image from the variable</strong>. The script's last line only sets the environment variable <code>IMAGE_REF</code>; Compose uses it only if the file has a place that reads it. The minimum is exactly this:</p>
<pre><code class="language-yaml"># minimal: the image MUST come from IMAGE_REF
services:
  api:
    image: &#36;{IMAGE_REF:?IMAGE_REF must be repo@sha256:...}</code></pre>
<div class="callout danger"><p><strong>Mandatory: <code>docker-compose.prod.yml</code> must contain <code>image: &#36;{IMAGE_REF}</code>.</strong> If the file still hard-codes <code>image: ghcr.io/labflow/api:v1.4.0</code>, Compose <em>silently ignores</em> the variable — no error, no warning — and runs the image by the tag in the file. The gate still goes green, the log still says <code>DEPLOYED ref=…@sha256:…</code>, but the container that runs is whatever the tag points at now: the TOCTOU bug is back and the log lies. The <code>:?</code> part only helps when the file <em>does</em> mention the variable and you forgot to set it (Compose stops with a message instead of running an empty image). Check before you trust it: <code>IMAGE_REF=ghcr.io/labflow/api@sha256:&lt;64 hex characters&gt; docker compose -f docker-compose.prod.yml config --images</code> must print exactly that <code>repo@sha256:…</code>; if it prints a tag, the file is wrong. (This command was not run in the lesson — the authoring machine has no Docker.)</p></div>
<div class="callout warn"><p><strong>Simulation ≠ real — read this before the output.</strong> The authoring machine has no cosign and does not use Docker. So the section below runs the <em>real</em> <code>deploy-nha.sh</code> (real bash) but calls two <strong>fake</strong> programs in <code>gia/</code>: a fake <code>cosign</code> and a fake <code>docker</code>. The signatures in the fake "registry" are <strong>real</strong> Ed25519 signatures made by openssl (see how signing works in <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a>), but there is no Fulcio (the short-lived certificate issuer), no Rekor (the public ledger) and no real registry. The fakes are enough to see the <em>decision flow of the script</em>; they do not pretend to be real cosign. Lines starting with <code>[cosign-GIẢ]</code> and <code>[docker-GIẢ]</code> come from the fake programs.</p></div>
<p>The first three scenarios: a correct image, an image validly signed but by a fork (another repo), and an image with no signature. Measured on the authoring machine (macOS arm64, Node 26.8.1) — digests are computed from fixed content, so your machine gets the same.</p>
<div class="out">MÔ PHỎNG (không phải cosign/docker thật) — script deploy-nha.sh là THẬT; cosign và docker là bản giả trong gia/ (xem 00-chuan-bi.txt)

### 1. Tag v1.4.0 — ảnh do đúng workflow release ký
$ ./deploy-nha.sh v1.4.0
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[cosign-GIẢ] kiểm đạt: https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api@sha256:60053ac657475…)
đã deploy ghcr.io/labflow/api@sha256:60053ac6574757a33e787b39d0a0bfc72254dcf747833c9d39e428a88e8b85c7
thoát=0
đang chạy: ghcr.io/labflow/api@sha256:60053ac65747…

### 2. Tag v1.4.1 — chữ ký hợp lệ nhưng do một fork ký
$ ./deploy-nha.sh v1.4.1
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.1
[cosign-GIẢ] kiểm THẤT BẠI: danh tính https://github.com/someone-else/api/.github/workflows/release.yml@refs/tags/v1.4.1 không khớp mẫu cho phép
DỪNG: không deploy ghcr.io/labflow/api@sha256:c0307ffe1b68ef8bfcef34e5a3cdeb147c62108605b3a722b56cf25a95d38eb2 — container đang chạy được giữ nguyên
thoát=1
đang chạy: ghcr.io/labflow/api@sha256:60053ac65747…

### 3. Tag v1.4.2 — không có chữ ký
$ ./deploy-nha.sh v1.4.2
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.2
[cosign-GIẢ] kiểm THẤT BẠI: không tìm thấy chữ ký cho digest này
DỪNG: không deploy ghcr.io/labflow/api@sha256:6600a4602d4f60403d86b451af6780b311130f67ce3ded35a9a255044ca14e5c — container đang chạy được giữ nguyên
thoát=1
đang chạy: ghcr.io/labflow/api@sha256:60053ac65747…</div>
<p>Two things deserve a close look. One: in scenario 2 the signature is <em>perfectly valid mathematically</em> — but the signer is <code>someone-else/api</code>, so the identity does not match the allowed pattern and the gate closes. That is why lesson 7.3 stressed "a valid signature is not enough, check who signed". Two: in both rejected scenarios the "running" line is still the old version — you do not lose the service because of one failed check.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cosign) — on your machine you should see:</strong> the real gate command is <code>cosign verify &lt;image&gt;@sha256:&lt;digest&gt; --certificate-identity-regexp '&lt;pattern&gt;' --certificate-oidc-issuer https://token.actions.githubusercontent.com</code> (both flags are in the <a href="https://docs.sigstore.dev/" target="_blank" rel="noopener">Sigstore docs</a> and were used in lesson 7.3). For an image signed by your own workflow, the command exits 0; for an image with no signature or signed by another identity, it exits non-zero and prints an error — and <code>deploy-nha.sh</code> stops. <strong>Done when:</strong> the same script says "deployed" for your image and "DỪNG" (stopped) for an image you pushed yourself without the workflow. (The equivalent behaviour already ran in the demo above.)</p></div>

<h3>Run 2: a tag is a road sign, a digest is a GPS coordinate</h3>
<p>A <strong>tag</strong> (a label such as <code>v1.4.0</code>) is a name that can be moved to a different image — a registry lets you push a new image under the same tag. A <strong>digest</strong> (<code>sha256:…</code>) is the hash of the image content itself; change one byte and the digest changes. Analogy: hailing a taxi by "car number 12" (today a different car drives route 12) versus by licence plate (exactly one car).</p>
<p>A classic bug in deploy scripts: verify the signature by tag, then pull/run by tag again. Between the two steps, if someone with push rights repoints the tag to another image, you verified one image and ran another. This kind of bug is called <strong>TOCTOU</strong> (time-of-check to time-of-use). Below are two scripts on the same scenario: right after the check passes, tag <code>v1.4.0</code> is repointed to an unsigned image C. The "repoint" is deliberately built into the fake cosign; its meaning is: whoever has a push token can do it.</p>
<div class="out">MÔ PHỎNG (không phải cosign/docker/registry thật) — kịch bản: ngay sau khi kiểm đạt, tag v1.4.0 bị đổi trỏ sang ảnh C (không chữ ký)
ảnh A (đã ký) = sha256:60053ac65747…   ảnh C (không ký) = sha256:6600a4602d4f…

### Bản ngây thơ: kiểm theo tag, chạy theo tag
[cosign-GIẢ] cảnh báo: ghcr.io/labflow/api:v1.4.0 là TAG; đã đổi sang sha256:60053ac65747… để kiểm
[cosign-GIẢ] kiểm đạt: https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0
[cosign-GIẢ] (kịch bản) tag ghcr.io/labflow/api:v1.4.0 vừa bị đổi trỏ sang sha256:6600a4602d4f…
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api:v1.4.0)
đang chạy: sha256:6600a4602d4f…  → ẢNH C — ảnh KHÔNG được kiểm

### Bản deploy-nha.sh: đổi tag → digest một lần, kiểm và chạy đúng digest đó
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[cosign-GIẢ] kiểm đạt: https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0
[cosign-GIẢ] (kịch bản) tag ghcr.io/labflow/api:v1.4.0 vừa bị đổi trỏ sang sha256:6600a4602d4f…
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api@sha256:60053ac657475…)
đã deploy ghcr.io/labflow/api@sha256:60053ac65747…
đang chạy: sha256:60053ac65747…  → đúng ảnh A đã kiểm</div>
<p>The naive script verified image A but ran image C. <code>deploy-nha.sh</code> turned the tag into a digest once, then verified and ran that exact digest, so it ran A. This echoes a real lesson of cuongthai.com: the incident of 23 September 2026, when the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the commit that had been deployed, so 26 undeployed commits reached GitHub; the fix was to fix the commit SHA at the start and use only that SHA. For images, "fix it once" means the digest.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — verifying by tag and running by tag.</strong> Even if the verifier converts a tag to a digest on its own (cosign typically warns when given a tag), your later run command still uses the tag if you write it that way. Always turn tag → digest once, then pass <code>repo@sha256:…</code> to both the verify step and the run step (<code>docker compose</code> accepts an image in this form).</p></div>

<h3>What happens when the check fails</h3>
<p>This is harder than writing the gate: <em>deciding how to behave when the gate says "no"</em>. There are six different situations and each needs its own reaction:</p>
<table>
<thead><tr><th>Situation</th><th>What it means</th><th>What the script should do</th></tr></thead>
<tbody>
<tr><td>No signature</td><td>The image did not go through the release workflow (or the workflow is broken)</td><td>Stop, keep the old version, tell the release owner</td></tr>
<tr><td>Signature from another identity</td><td>A fork, another workflow, or someone signing with their own account</td><td>Stop, <strong>treat as a security incident</strong> until proven otherwise</td></tr>
<tr><td>Verification service unreachable</td><td>Network, registry or public ledger temporarily down</td><td>Still stop (fail-closed), retry later; do <em>not</em> guess "probably fine"</td></tr>
<tr><td>Wrong argument (such as <code>latest</code>)</td><td>User error</td><td>Reject early with a different exit code (2) to tell it apart from a failed check (1)</td></tr>
<tr><td>Cannot get the digest</td><td>The image could not be pulled or has no <code>RepoDigests</code> — nothing to verify yet</td><td>Refuse before the gate, exit code 2</td></tr>
<tr><td>Urgent deploy while the check is broken</td><td>An incident is burning, the release pipeline is down</td><td>A controlled escape hatch (break-glass) — see below</td></tr>
</tbody>
</table>
<p>The exit-code convention of <code>deploy-nha.sh</code> in one table — so the caller (CI, the on-call person) can read the code and know what to do:</p>
<table>
<thead><tr><th>Code</th><th>Meaning</th><th>Which cases</th><th>What the caller does</th></tr></thead>
<tbody>
<tr><td><code>0</code></td><td>Deployed</td><td>Check passed; or the emergency escape hatch with a <code>REASON</code></td><td>—</td></tr>
<tr><td><code>1</code></td><td>The gate looked and said "no"</td><td>No signature; signature from another identity; verification service unreachable</td><td>Investigate the image, do not retry blindly</td></tr>
<tr><td><code>2</code></td><td>Misuse / missing input — the gate's turn never came</td><td>Tag not <code>vX.Y.Z</code>; cannot get the digest; <code>SKIP_VERIFY=1</code> without <code>REASON</code></td><td>Fix the call and run again</td></tr>
</tbody>
</table>
<p>To keep this convention the script does <strong>not</strong> write <code>if ! verify_gate; then … exit 1</code> — that form squashes every return code into 1, so scenario 6 (missing <code>REASON</code>, the function returns 2) would blur with a failed check. Instead it is <code>rc=0; verify_gate || rc=&#36;?</code> followed by <code>exit "&#36;rc"</code>, and the <code>cosign verify</code> branch deliberately ends with <code>|| return 1</code>. Both codes are non-zero, so CI still treats them as failures; the difference is that a human can read the cause from the code.</p>
<p>The next scenarios: connection lost (code 1), wrong argument (code 2). Then two scenarios about the <strong>emergency escape hatch</strong> (<em>break-glass</em> — the hammer behind glass that you smash to get the key in a fire: you can, but everyone sees the glass is broken).</p>
<div class="out">### 4. Mất kết nối tới nơi kiểm (cửa vẫn ĐÓNG)
$ COSIGN_GIA_DOWN="1" ./deploy-nha.sh v1.4.0
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[cosign-GIẢ] không kết nối được tới sổ công khai/registry (giả lập mất mạng)
DỪNG: không deploy ghcr.io/labflow/api@sha256:60053ac6574757a33e787b39d0a0bfc72254dcf747833c9d39e428a88e8b85c7 — container đang chạy được giữ nguyên
thoát=1

### 5. Tham số không phải tag semver
$ ./deploy-nha.sh latest
từ chối: tag phải dạng vX.Y.Z
thoát=2</div>
<div class="out">### 6. Đường thoát khẩn cấp thiếu lý do
$ SKIP_VERIFY="1" ./deploy-nha.sh v1.4.2
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.2
từ chối: SKIP_VERIFY=1 phải kèm REASON="lý do"
DỪNG: không deploy ghcr.io/labflow/api@sha256:6600a4602d4f60403d86b451af6780b311130f67ce3ded35a9a255044ca14e5c — container đang chạy được giữ nguyên
thoát=2

### 7. Đường thoát khẩn cấp có lý do — để lại vết
$ SKIP_VERIFY="1" REASON="sua loi thanh toan, ticket OPS-1" ./deploy-nha.sh v1.4.2
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.2
CẢNH BÁO: bỏ qua kiểm chữ ký — đã ghi vết vào ./deploy-audit.log
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api@sha256:6600a4602d4f6…)
đã deploy ghcr.io/labflow/api@sha256:6600a4602d4f60403d86b451af6780b311130f67ce3ded35a9a255044ca14e5c
thoát=0
đang chạy: ghcr.io/labflow/api@sha256:6600a4602d4f…

$ cat deploy-audit.log   (bỏ phần giờ)
… DEPLOYED ref=ghcr.io/labflow/api@sha256:60053ac65747…
… REFUSED ref=ghcr.io/labflow/api@sha256:c0307ffe1b68…
… REFUSED ref=ghcr.io/labflow/api@sha256:6600a4602d4f…
… REFUSED ref=ghcr.io/labflow/api@sha256:60053ac65747…
… REFUSED ref=ghcr.io/labflow/api@sha256:6600a4602d4f…
… OVERRIDE ref=ghcr.io/labflow/api@sha256:6600a4602d4f… reason=sua loi thanh toan, ticket OPS-1
… DEPLOYED ref=ghcr.io/labflow/api@sha256:6600a4602d4f…</div>
<p>The key points of the hatch: it <strong>exists</strong> (otherwise, on the night of an incident, people edit the script and next time nobody knows the check was removed), but it <strong>demands a reason</strong> (scenario 6 is rejected), <strong>leaves a trace</strong> (the <code>OVERRIDE</code> line in the log) and in a real company it also <strong>gets reviewed afterwards</strong>. The counts of <code>REFUSED</code> and <code>OVERRIDE</code> are worth showing in a security meeting — if <code>OVERRIDE</code> appears steadily every week, the gate is being bypassed rather than used.</p>
<p>Do not forget: <strong>a passing signature does not mean the image runs</strong>. On 18 August 2026 cuongthai.com built the backend image from the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine): the build was green, the push was green, the swap was green, then the backend restarted forever and the API returned 502 for about seven minutes. If that image had been signed, it would still have passed the signature gate. The signature gate and the post-deploy smoke-test (which cuongthai.com already has) answer two different questions: "is this image mine" and "is this image alive". You need both.</p>
<h4>Three ways to write a gate that is really an open door</h4>
<p>Gates tend to break silently — the script runs green without checking anything. Three common forms: <code>cosign verify … || true</code>; <code>… || echo "warning"</code> and carry on; and <code>export X=$(command)</code> which stops <code>set -e</code> from catching the error. The third is the hardest to see, so here is the bad script and the real output of <code>shellcheck</code> (a checker for bash scripts; 0.11.0 on the authoring machine):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# BAD version — do not copy
set -e
TAG=$1
export DIGEST=$(docker image inspect $REPO:$TAG --format '{{index .RepoDigests 0}}')
cosign verify $DIGEST --certificate-identity-regexp "$IDENTITY_RE" --certificate-oidc-issuer "$ISSUER" || echo "cảnh báo: kiểm lỗi, vẫn deploy"
IMAGE_REF=$DIGEST docker compose up -d api</code></pre>
<div class="out">$ shellcheck -s bash labflow/scripts/deploy-nha.sh
(không lỗi)

$ shellcheck -s bash bad/deploy-nha-xau.sh
bad/deploy-nha-xau.sh:5:8: warning: Declare and assign separately to avoid masking return values. [SC2155]
bad/deploy-nha-xau.sh:5:38: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/deploy-nha-xau.sh:5:44: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/deploy-nha-xau.sh:6:15: note: Double quote to prevent globbing and word splitting. [SC2086]
thoát=1

--- set -e có cứu bạn không? ---
$ bash -c 'set -e; export X=$(false); echo "vẫn chạy tiếp"'
vẫn chạy tiếp
thoát=0
$ bash -c 'set -e; X=$(false); echo "vẫn chạy tiếp"'
thoát=1</div>
<p>Read three things carefully. One: <code>shellcheck</code> reports <code>SC2155</code> ("declare and assign separately to avoid masking return values") — and the last lines prove why: with <code>export X=$(false)</code>, <code>set -e</code> does <em>not</em> stop the script (exit=0), while <code>X=$(false)</code> does (exit=1). In the bad script, if <code>docker image inspect</code> fails, <code>DIGEST</code> is empty but the script goes on. Two: <code>shellcheck</code> does <em>not</em> catch the line <code>|| echo "warning: check failed, deploying anyway"</code> — it sees syntax, not intent. The intent of a gate is a reviewer's job. Three: the good <code>deploy-nha.sh</code> passes <code>shellcheck</code> clean.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing "green linter = correct gate".</strong> A linter catches syntax errors and bad habits. A fail-open gate still passes a linter. How to avoid it: include a <em>negative test</em> in review — deliberately feed an unsigned image and confirm the script stops, like scenarios 2–4 above.</p></div>

<h3>From script to admission: why one script is not enough once you have a cluster</h3>
<p>A deploy script stops only those who <em>go through the script</em>. A Kubernetes cluster has many entrances: <code>kubectl apply</code> from someone's laptop, Helm, a GitOps tool, a CronJob. To get one shared gate for all entrances, you put the gate into the cluster itself. That mechanism is <strong>admission control</strong>: whenever someone sends a request to create or change an object (for example a Pod — the unit that runs one or a few containers), the Kubernetes API server calls the registered <strong>webhooks</strong> (HTTP addresses that receive a call) to ask "let it through?" <em>before</em> storing the object. Some webhooks <em>modify</em> the object (mutating), others <em>accept or reject</em> it (validating). Analogy: checking badges at the company's main gate is the script; the refusing door of each room — no matter which staircase you took — is admission.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Person/tool sending the request</span><span class="lz-v">kubectl, Helm, GitOps, CronJob — any path will do</span></div>
<div class="lz-layer"><span class="lz-k">Kubernetes API server</span><span class="lz-v">authenticates, checks permissions (RBAC), then asks the admission webhooks</span></div>
<div class="lz-layer"><span class="lz-k">Admission webhook (here: Kyverno)</span><span class="lz-v">reads the images in the Pod, checks signatures, rejects or writes the digest into the Pod</span></div>
<div class="lz-layer"><span class="lz-k">Storage + kubelet</span><span class="lz-v">only a Pod that passed the gate is stored and run</span></div>
</div>
<p><strong>Kyverno</strong> is a policy engine for Kubernetes: it runs as an admission webhook, and you write policies in YAML — no new language to learn. A policy has <code>rules</code>; a rule of type <code>verifyImages</code> is dedicated to checking the signatures and attestations (lesson 7.4) of images. In other words: the same idea "check who signed this digest" as <code>deploy-nha.sh</code>, but written declaratively and run on every Pod creation.</p>

<h3>The verifyImages policy, line by line</h3>
<p>This is the policy equivalent to the script above (field names per the <a href="https://kyverno.io/docs/" target="_blank" rel="noopener">Kyverno docs</a>, cross-checked on 9 December 2026 against the v1.18 documentation):</p>
<pre><code class="language-yaml">apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: labflow-verify-images
spec:
  background: false
  webhookConfiguration:
    failurePolicy: Fail
    timeoutSeconds: 30
  rules:
    - name: verify-labflow-images
      match:
        any:
          - resources:
              kinds:
                - Pod
      exclude:
        any:
          - resources:
              namespaces:
                - kube-system
                - kyverno
      verifyImages:
        - imageReferences:
            - "ghcr.io/labflow/*"
          failureAction: Enforce
          mutateDigest: true
          verifyDigest: true
          required: true
          attestors:
            - count: 1
              entries:
                - keyless:
                    issuer: https://token.actions.githubusercontent.com
                    subjectRegExp: '^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$'
                    rekor:
                      url: https://rekor.sigstore.dev</code></pre>
<p>I re-read this file with <code>js-yaml</code> to be sure it is valid YAML (a syntax check — <em>not</em> a Kyverno check; the authoring machine has no Kyverno):</p>
<div class="out">verify-images-policy.yaml: khoá cấp cao = apiVersion, kind, metadata, spec
kind = ClusterPolicy | số rule = 1 | verifyImages[0] khoá = imageReferences, failureAction, mutateDigest, verifyDigest, required, attestors
subjectRegExp biên dịch được: true</div>
<table>
<thead><tr><th>Field</th><th>Meaning (per the Kyverno docs)</th><th>Equivalent in the script</th></tr></thead>
<tbody>
<tr><td><code>match … kinds: [Pod]</code></td><td>The rule applies to objects of kind Pod</td><td>"everything about to run"</td></tr>
<tr><td><code>exclude … namespaces</code></td><td>This rule does not judge Pods in system namespaces (<code>kube-system</code>, <code>kyverno</code>) so the cluster does not lock itself out — it only helps while Kyverno is alive (see the dead-webhook part)</td><td>—</td></tr>
<tr><td><code>imageReferences</code></td><td>List of image-name patterns the rule applies to (with <code>*</code>)</td><td><code>REPO</code></td></tr>
<tr><td><code>mutateDigest: true</code></td><td>If an image has only a tag, rewrite the Pod to use the digest (on by default)</td><td>the "tag → digest once" step</td></tr>
<tr><td><code>verifyDigest: true</code></td><td>Check that the image has a digest (on by default)</td><td>checking that <code>REF</code> has <code>@sha256:</code></td></tr>
<tr><td><code>required: true</code></td><td>An image matching the pattern must be verified (on by default)</td><td>a gate that cannot be skipped</td></tr>
<tr><td><code>attestors … count: 1</code></td><td>How many "attestors" in the <code>entries</code> list must verify</td><td>one gate</td></tr>
<tr><td><code>keyless: issuer, subjectRegExp</code></td><td>The keyless signature must come from this issuer and the identity must match the regexp</td><td><code>--certificate-oidc-issuer</code>, <code>--certificate-identity-regexp</code></td></tr>
<tr><td><code>rekor.url</code></td><td>The public ledger used to verify the signature record</td><td>cosign's default</td></tr>
<tr><td><code>failureAction: Enforce</code></td><td><em>Enforce</em> = reject; <em>Audit</em> = allow but write a report</td><td>exit code 1 + "DỪNG"</td></tr>
<tr><td><code>webhookConfiguration.failurePolicy</code></td><td>When the webhook does not answer: <code>Fail</code> = reject, <code>Ignore</code> = allow</td><td>fail-closed when the connection is lost</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Mind the version.</strong> The Kyverno 1.18 docs have examples with <code>failureAction</code> inside the <code>verifyImages</code> entry (as above) and also examples with <code>validationFailureAction</code> at the <code>spec</code> level; the ClusterPolicy docs pages are also labelled "Deprecated" (older, moving toward newer policy types). The field's position may differ by the version you install — read the docs page of exactly that version before applying, and do not copy blindly.</p></div>
<div class="callout warn"><p><strong>Kyverno 1.20 (12 November 2026) no longer runs <code>ClusterPolicy</code>.</strong> The old policy engine was removed, so this file does nothing there and new copies of it are refused (<a href="https://kyverno.io/blog/2026/11/12/announcing-kyverno-release-1.20" target="_blank" rel="noopener">release notes</a>). Use this lesson to understand the idea on 1.18. On a new cluster, write the same rule as an <code>ImageValidatingPolicy</code>, following the <a href="https://kyverno.io/docs/guides/migration-to-cel/" target="_blank" rel="noopener">migration guide</a>. Which images, which identity, reject or only report: those three decisions stay the same.</p></div>
<p>A <code>verifyImages</code> rule verifies <em>signatures</em> or <em>attestations</em>, not both (per the docs). To also verify the provenance of lesson 7.4 at admission, add another <code>verifyImages</code> entry with <code>attestations</code> and type <code>https://slsa.dev/provenance/v1</code>; read the example on the Sigstore page of the Kyverno docs before writing it, because conditions on provenance content use Kyverno's own expression language, which this lesson does not reprint.</p>

<h4>What if you do not use Kyverno?</h4>
<p>The same idea — "verify who signed the digest before the Pod may run" — can be built with other engines. <strong>Sigstore's policy-controller</strong> (maintained by the cosign project itself) is an admission controller dedicated to this: you declare a <code>ClusterImagePolicy</code> with the identity and issuer as above. <strong>OPA Gatekeeper</strong> writes rules in Rego and has no built-in image-signature step; to verify signatures it is connected to an <em>external data</em> service such as <strong>Ratify</strong>, which fetches and verifies the signature and hands the result back to Gatekeeper. Every route is an admission webhook; installation and field names differ by version, so read the documentation of the exact version before choosing.</p>
<div class="callout warn"><p><strong>Private registry: a correctly signed image can still be blocked.</strong> The signature lives in the registry, next to the image. When a Pod arrives, <em>Kyverno</em> (not the kubelet) is the one that fetches the signature and digest. The pull credentials the kubelet uses (the Pod's <code>imagePullSecrets</code>) are a separate matter: if the image sits in a private registry and Kyverno has no credential to read it, it cannot fetch the signature, verification fails, and the Pod is rejected even though the image is perfectly signed. How to avoid it: give Kyverno a credential that can read that registry (how to declare it — Kyverno's own pull secret or a setting inside <code>verifyImages</code> — depends on the version; read the docs for yours) and try it in Audit mode first. The simulation below does <em>not</em> reproduce this situation.</p></div>
<div class="callout warn"><p><strong>cosign 3 + GHCR + Kyverno 1.18: a known failure.</strong> cosign 3 stores signatures in the new bundle format by default (the workflow in lesson 7.3 does this). GHCR has no referrers API, and Kyverno 1.18 then reports "no signatures found" for an image that <code>cosign verify</code> accepts (<a href="https://github.com/kyverno/kyverno/issues/16664" target="_blank" rel="noopener">issue 16664</a>, still open on 22/12/2026). So run Audit first and test one correctly signed image. If it is rejected, check the issue for a fixed version, or sign in the old format (cosign 3 can still turn the new one off, <code>--new-bundle-format=false</code>; check <code>cosign sign --help</code>).</p></div>

<h3>Run 3: simulating admission — Enforce, Audit and when the webhook dies</h3>
<p>Below is a <strong>simulation written in Node</strong> that reads the policy file above and the six Pod files in <code>labflow/k8s/pods/</code>, then applies the rules from the docs: matching <code>imageReferences</code>, <code>mutateDigest</code>, <code>verifyDigest</code>, keyless verification (real signatures via openssl), <code>failureAction</code>. It <strong>skips</strong> the real Rekor/Fulcio, the real webhook, the "already verified" annotation, caching and attestations. The first line of the output says so. This is not Kyverno.</p>
<div class="out">MÔ PHỎNG (không phải Kyverno thật) — quy tắc theo kyverno.io/docs (verifyImages: imageReferences, mutateDigest, verifyDigest, attestors/keyless, failureAction). BỎ QUA: Rekor/Fulcio thật, admission webhook thật, annotation "đã kiểm", cache, imagePullSecrets, attestations.
đã đọc chính sách: labflow-verify-images; khoá cấp cao: apiVersion, kind, metadata, spec; spec: background, webhookConfiguration, rules
chế độ: enforce; failureAction=Enforce; failurePolicy=Fail

pod api-digest-signed
  container app: ghcr.io/labflow/api@sha256:60053ac65747…
    chữ ký: ĐẠT (labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0)
  =&gt; CHO PHÉP
pod api-fork-signed
  container app: ghcr.io/labflow/api:v1.4.1
    mutateDigest: tag v1.4.1 → sha256:c0307ffe1b68… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — danh tính https://github.com/someone-else/api/.github/workflows/release.yml@refs/tags/v1.4.1 không khớp mẫu cho phép
  =&gt; TỪ CHỐI (Enforce): Pod không được tạo
pod api-init-unsigned
  container migrate: ghcr.io/labflow/tools:v0.1
    mutateDigest: tag v0.1 → sha256:c99b790b22f1… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — không tìm thấy chữ ký cho digest này
  container app: ghcr.io/labflow/api@sha256:60053ac65747…
    chữ ký: ĐẠT (labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0)
  =&gt; TỪ CHỐI (Enforce): Pod không được tạo
pod api-tag-signed
  container app: ghcr.io/labflow/api:v1.4.0
    mutateDigest: tag v1.4.0 → sha256:60053ac65747… (Pod được sửa để chạy đúng digest)
    chữ ký: ĐẠT (labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0)
  =&gt; CHO PHÉP (đã ghi digest vào Pod)
pod api-unsigned
  container app: ghcr.io/labflow/api:v1.4.2
    mutateDigest: tag v1.4.2 → sha256:6600a4602d4f… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — không tìm thấy chữ ký cho digest này
  =&gt; TỪ CHỐI (Enforce): Pod không được tạo
pod redis-other-registry
  container app: docker.io/library/redis:7
    không khớp imageReferences → chính sách KHÔNG xét ảnh này
  =&gt; CHO PHÉP

tổng: cho phép 3, từ chối 3, ghi báo cáo 0</div>
<p>Reading the result: a correctly signed Pod passes (even with just a tag — the Pod is "stamped with the digest"); a Pod signed by a fork, an unsigned Pod, and a Pod whose <em>init container</em> (a container that runs first, here <code>migrate</code>) is unsigned are all rejected. The sixth Pod, <code>redis</code> from <code>docker.io</code>, is <strong>let through</strong> only because its image name does not match <code>ghcr.io/labflow/*</code>. That is a scope hole: the policy checks only what it was told to check. To block images from strange places too, you need another rule "allow only images from this registry" — a different job from signature checking.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the <code>imageReferences</code> pattern too narrow and thinking the whole cluster is protected.</strong> An image from another registry, or written differently, is not checked. How to avoid it: add a registry-restriction rule, and use Audit mode to see which images <em>are</em> running that no policy looks at yet.</p></div>
<p>Same policy, with <code>failureAction</code> switched to <code>Audit</code> (end of the output, one run):</p>
<div class="out">pod api-unsigned
  container app: ghcr.io/labflow/api:v1.4.2
    mutateDigest: tag v1.4.2 → sha256:6600a4602d4f… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — không tìm thấy chữ ký cho digest này
  =&gt; CHO PHÉP nhưng GHI VÀO BÁO CÁO (Audit): Pod vẫn chạy
tổng: cho phép 6, từ chối 0, ghi báo cáo 3</div>
<p>All three "bad" Pods are still created, but written into the report (the part above shows one Pod and the total line). This is the safe way to roll out: <strong>Audit first, Enforce later</strong>. Run Audit long enough to see every real deploy path, fix what was flagged wrongly (for example an internal image not yet signed), and only then switch to Enforce. Turning on Enforce right away on a running cluster can stop your own new Pods from starting at three in the morning.</p>
<p>And the question "what if Kyverno itself dies?" — the webhook does not answer. Two results, depending on <code>failurePolicy</code> (one run per mode, last lines only):</p>
<div class="out">pod redis-other-registry
  webhook không trả lời → failurePolicy=Fail → TỪ CHỐI
tổng: cho phép 0, từ chối 6, ghi báo cáo 0</div>
<div class="out">pod redis-other-registry
  webhook không trả lời → failurePolicy=Ignore → CHO QUA, KHÔNG KIỂM
tổng: cho phép 6, từ chối 0, ghi báo cáo 0</div>
<p>The diagram below shows what happens when Kyverno dies. Recall the admission part: the API server must <em>ask</em> the webhook (here, the Kyverno Pods) before saving each Pod. If the webhook does not answer, the API server needs a fallback rule — that is exactly <code>failurePolicy</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Kyverno dies</span><span class="lz-d">A bad upgrade, a node crash or overload: the webhook does not answer within <code>timeoutSeconds</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">A new Pod must be created</span><span class="lz-d">A deploy, or a ReplicaSet replacing a Pod that just died. The API server asks the webhook and waits for the timeout.</span></div>
<div class="lz-step"><span class="lz-k">Branch A — Fail</span><span class="lz-t">The new Pod is blocked</span><span class="lz-d">The gate stays closed, the cluster stays safe — but no new Pod in the webhook's scope can start, even an urgent fix.</span></div>
<div class="lz-step"><span class="lz-k">Branch B — Ignore</span><span class="lz-t">The new Pod passes, unchecked</span><span class="lz-d">The cluster keeps running, but the gate opens itself: an unsigned image gets through. An attacker only needs to overload the webhook.</span></div>
</div>
<p>There is no answer right for every place; what matters is choosing on purpose. But <code>Fail</code> brings a concrete trap, best understood through an example. Kyverno runs as a Deployment with several <strong>replicas</strong> (identical copies of the Pod — if one dies the others still answer the webhook, so running a few copies lowers the chance that Kyverno is wholly dead). Suppose all three die together. Kubernetes recreates the Kyverno Pods by itself (a <em>restart</em>) — but the new Pod is also a Pod, so the API server <em>also asks the webhook about it</em>. The webhook is Kyverno, which is dead, and <code>failurePolicy: Fail</code> answers "reject". Result: the new Kyverno Pod never starts, so Kyverno never comes back — a deadlock. To break it, Kyverno's own Pods (namespace <code>kyverno</code>) and platform Pods such as DNS and networking (<code>kube-system</code>) must be creatable <em>without being asked</em> of the webhook.</p>
<p>An easy confusion: the <code>exclude</code> in the rule of the policy above only tells the rule "do not judge this Pod" — but the API server still calls the webhook, and if the webhook is dead, <code>Fail</code> still blocks before any rule is read. What really lets Kyverno restart is the <strong>webhook configuration</strong> (the namespace selector the API server uses to decide whether to call the webhook at all); Kyverno's Helm chart usually already excludes those two namespaces from the webhook, but check the defaults of the version you install. These operational details belong to the cluster-security course; here just remember: choose <code>failurePolicy</code> on purpose, run enough replicas, and make sure Kyverno's own Pods are not blocked by Kyverno.</p>

<h3>Putting it on a real cluster: commands for you to type</h3>
<p>The commands below run on your own test cluster (for example a <code>kind</code> cluster — Kubernetes running inside Docker, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — A local cluster with kind</a>). I did <strong>not</strong> run them on the authoring machine (no cluster, no Docker). Pin the chart version from Kyverno's official install page; do not use an unchecked latest:</p>
<pre><code class="language-bash">helm repo add kyverno https://kyverno.github.io/kyverno/
# chart 3.8.2 = Kyverno 1.18.2, the version line this lesson's policy is written for
helm install kyverno kyverno/kyverno --version 3.8.2 -n kyverno --create-namespace
kubectl apply -f labflow/k8s/verify-images-policy.yaml
kubectl run thu-khong-ky --image=ghcr.io/labflow/api:v1.4.2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Kubernetes cluster or Kyverno) — on your machine you should see:</strong> after the policy is applied, the <code>kubectl run</code> with an image that lacks a release-workflow signature is rejected by the API server; per the Kyverno docs, the error message has the form "admission webhook … denied the request", saying the Pod was blocked by your policy, with "image verification failed". Run again with an image you signed under the right identity and the Pod is created. <strong>Done when:</strong> the same cluster lets one Pod start and rejects another purely because of the signature. Note that <code>kubectl run</code> with a <code>ghcr.io</code> image of the demo repo needs the image to exist and pull permission; substitute your own image.</p></div>
<p>What to prepare before turning on Enforce for real: Kyverno must be able to verify, so it needs network access to the registry (and to Rekor if you use keyless); images in a private registry need a read credential for <em>Kyverno</em> (see the "Private registry" box above — without it a correctly signed Pod is still blocked); and a few new indicators (number of rejected Pods, number of webhook timeouts) should be watched together with the cluster metrics.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Policy is code.</strong> Admission policies live in Git and change through pull requests with reviewers, like application code. The owner is usually the platform or security team; the <strong>security champion</strong> (a person in the dev team who represents security) carries the dev team's needs to them.</li>
<li><strong>Audit → Enforce.</strong> Dev/staging run Audit first, production Enforces once the report is clean. Exceptions (a third-party image not yet signed) are recorded with an <em>expiry</em> and an <em>approver</em>, not "temporarily turned off".</li>
<li><strong>Controlled break-glass.</strong> The escape hatch exists, with a reason, a trace and an after-the-fact review. The number of uses is a metric.</li>
<li><strong>Compliance evidence.</strong> The <code>DEPLOYED</code>/<code>REFUSED</code>/<code>OVERRIDE</code> lines and the policy report are evidence for ISO 27001 or SOC 2 style audits that customers ask for. Outsourcing projects often come with the customer's security checklist, and "only run images signed by the project's pipeline" is a typical line.</li>
<li><strong>What an intern DevOps meets in week one.</strong> You will very rarely <em>write</em> the policy. You will meet a red pipeline or a Pod that will not start with the message "image verification failed", and your job is to read it: which image, which digest, who signed, which identity pattern matched. Ask first: "who owns this policy, and where are exceptions recorded?"</li>
<li><strong>Different platforms, same idea.</strong> A customer may use another policy engine (for example OPA Gatekeeper, also an admission webhook) or a cloud provider's policy service. Learn the idea "verify who signed the digest before running" and it transfers; look up the syntax in the docs.</li>
</ul>

<h3>With cuongthai.com: how it works today, and when it becomes worth it</h3>
<p>Today cuongthai.com builds images on the home machine, pushes to GHCR, and the VPS pulls and swaps with <code>deploy-nha.sh</code>; GitHub Actions only runs lint/typecheck; there is a post-deploy smoke-test. There is no signature anywhere yet. Consequence: anyone with a push token for GHCR can get any image onto the VPS; the smoke-test catches a "404 route" (the 2 July 2026 incident) but not "a strange image that runs normally".</p>
<p>The cheapest step worth doing right now is <strong>pinning the digest</strong>: after the build, record <code>repo@sha256:…</code> and have the VPS run exactly that digest — the same spirit as pinning the SHA after the 23 September 2026 incident, and no new tool is needed. The next step is signing + verifying in <code>deploy-nha.sh</code> as in this lesson, <em>but</em> keyless relies on a workflow identity, and a build on a home machine has no workflow — so signing becomes worth it when builds move to GitHub Actions or a second person starts pushing images. <strong>Kyverno is not needed yet</strong>: cuongthai.com runs Docker Compose on one VPS, with no Kubernetes; admission only makes sense with a cluster. When does it become worth it? When you (or a project at your company) have a shared Kubernetes with many people, many deploy paths, or a customer who demands proof.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>Intern/fresher — "The image is already signed, why must deploy still verify?"</strong> Model: a signature has value only when someone checks it; an attacker can push an image without going through CI; a gate at the place of running catches an image not signed by my pipeline. Follow-up: "what do you check besides the signature existing?" — the signer identity (repo, workflow, ref) and the issuer. Common mistake: only saying "verify the signature is valid".</li>
<li><strong>Intern/fresher — "Why deploy by digest instead of by tag?"</strong> Model: a tag can be repointed, a digest is tied to exact content; verifying by tag and running by tag can run a different image than the one verified. Follow-up: "what is that bug called?" — TOCTOU. Common mistake: thinking <code>latest</code> or a semver tag is immutable.</li>
<li><strong>1–2 years — "If the signature check fails because of a network error, what should the script do?"</strong> Model: stop (fail-closed), keep the running version, and offer a break-glass path with a reason + trace + after-the-fact review. Follow-up: "what if the hatch is abused?" — count <code>OVERRIDE</code>, review the release process. Common mistake: <code>|| true</code> "to avoid the hassle".</li>
<li><strong>3+ years — "How would you roll out a verifyImages policy on a running cluster safely?"</strong> Model: Audit first and read the report, handle exceptions with expiry, exclude system namespaces, choose <code>failurePolicy</code> on purpose, run several Kyverno replicas, then Enforce environment by environment. Follow-up: "what if Kyverno dies, and does this policy block images from unknown registries?" — depends on <code>failurePolicy</code>; no, a separate registry-restriction rule is needed. Common mistake: turning on Enforce straight in production.</li>
</ul>

<h3>Run it step by step (on your machine)</h3>
<p>You do not have the lesson's <code>chay/</code> folder; set up the lab in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a> first. This lesson needs only <code>bash</code>, <code>shellcheck</code> and Node 22+ (for reading YAML if you want). The two fake programs below are enough to run <code>deploy-nha.sh</code> without cosign or Docker:</p>
<ol>
<li>Create the folder <code>bai-7-5/bin</code>. Copy the <code>deploy-nha.sh</code> content above into <code>bai-7-5/deploy-nha.sh</code>, then <code>chmod +x</code>. (The fake Docker below does not read the Compose file, so this exercise does not need <code>docker-compose.prod.yml</code>; on a real machine you <strong>do</strong> need it, with the line <code>image: &#36;{IMAGE_REF}</code> as above.)</li>
<li>Create two files in <code>bai-7-5/bin/</code> (also <code>chmod +x</code>):</li>
</ol>
<pre><code class="language-bash">#!/usr/bin/env bash
# minimal FAKE cosign for practice: FAKE_SIG=ok (default) passes; anything else fails
if [ "&#36;{FAKE_SIG:-ok}" = "ok" ]; then echo "[cosign-giả] kiểm đạt" &gt;&amp;2; exit 0; fi
echo "[cosign-giả] kiểm THẤT BẠI" &gt;&amp;2; exit 1</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# minimal FAKE docker: just enough for deploy-nha.sh
case "$1" in
  pull) exit 0 ;;
  image) echo "ghcr.io/labflow/api@sha256:$(printf 'a%.0s' {1..64})" ;;
  compose) echo "[docker-giả] compose up với IMAGE_REF=$IMAGE_REF" &gt;&amp;2 ;;
esac</code></pre>
<ol start="3">
<li>Inside <code>bai-7-5</code>, run <code>export PATH="$PWD/bin:$PATH"</code>, then <code>./deploy-nha.sh v1.4.0</code> and <code>FAKE_SIG=hong ./deploy-nha.sh v1.4.0</code>. The first must say "deployed", the second must stop with exit code 1.</li>
<li>Run <code>cut -d' ' -f2- deploy-audit.log</code> to see the two trace lines.</li>
<li>Run <code>shellcheck deploy-nha.sh</code>: it must report nothing.</li>
</ol>
<p>You should see exactly the following (measured on the authoring machine — the fake docker's digest is fixed, so yours is the same):</p>
<div class="out">$ ./deploy-nha.sh v1.4.0
[cosign-giả] kiểm đạt
[docker-giả] compose up với IMAGE_REF=ghcr.io/labflow/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
đã deploy ghcr.io/labflow/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
thoát=0

$ FAKE_SIG=hong ./deploy-nha.sh v1.4.0
[cosign-giả] kiểm THẤT BẠI
DỪNG: không deploy ghcr.io/labflow/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa — container đang chạy được giữ nguyên
thoát=1

$ cat deploy-audit.log | cut -d" " -f2-
DEPLOYED ref=ghcr.io/labflow/api@sha256:aaaaaaaaaaaa…
REFUSED ref=ghcr.io/labflow/api@sha256:aaaaaaaaaaaa…</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do steps 1–5 of "Run it step by step" with your own files.</li>
<li>Edit <code>bin/docker</code> so that <code>image inspect</code> prints a line WITHOUT <code>@sha256:</code>; run <code>deploy-nha.sh</code> again and confirm the script refuses with exit code 2.</li>
<li>Add a negative test: set <code>SKIP_VERIFY=1</code> without <code>REASON</code> and confirm it is refused; then with <code>REASON="test"</code> and confirm an <code>OVERRIDE</code> line appears in <code>deploy-audit.log</code>.</li>
<li>Write three lines explaining to a non-IT person why the gate must stand where things run, not only where they are signed.</li>
</ol>
<p><strong>Done when:</strong> you have three runs: one "deployed" (exit 0), one "DỪNG" (stopped) because of a bad signature (exit 1) and one refusal because of a wrong argument or missing digest (exit 2), plus a <code>deploy-audit.log</code> containing <code>REFUSED</code> and <code>OVERRIDE</code> lines.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">admission control</span><span class="v">the step where the Kubernetes API server asks webhooks "let it through?" before storing an object.</span></div>
<div class="kv"><span class="k">Kyverno</span><span class="v">a Kubernetes policy engine that runs as an admission webhook; policies are written in YAML.</span></div>
<div class="kv"><span class="k">verifyImages</span><span class="v">the Kyverno rule type that checks the signature or attestation of images in a Pod.</span></div>
<div class="kv"><span class="k">fail-closed / fail-open</span><span class="v">on error, reject / on error, let through.</span></div>
<div class="kv"><span class="k">break-glass</span><span class="v">a way to bypass the gate with a reason, a trace and an after-the-fact review.</span></div>
<div class="kv"><span class="k">TOCTOU</span><span class="v">time-of-check to time-of-use: checking one thing but using another because it changed between the steps.</span></div>
<div class="kv"><span class="k">digest</span><span class="v">the sha256 of the image itself; change one byte and it differs.</span></div>
<div class="kv"><span class="k">failurePolicy</span><span class="v">what to do when the webhook errors: Fail = reject, Ignore = let through.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A signature protects only when someone verifies it; the gate must stand where the image runs, not only in CI.</li>
<li>In the deploy script: turn tag → digest once, verify identity (not just "has a signature") before the swap, and close the door when in doubt.</li>
<li>When the check fails, stop and keep the running version; a break-glass path needs a reason, a trace and a reviewer.</li>
<li>Admission (Kyverno <code>verifyImages</code>) brings the same idea into the cluster, covering every path that creates a Pod; roll out Audit first, Enforce later.</li>
<li>A policy checks only what it was told to check, and <code>failurePolicy</code> decides whether the cluster closes or opens when Kyverno dies.</li>
<li>A passing signature says neither that the image is good nor that it runs — you still need scanning, SAST/SCA and smoke-tests.</li>
</ul>

<p>📌 Further reading:</p>
<a class="link-card" href="https://kyverno.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kyverno — documentation</span><span class="lc-sub">Root page: find the "Verify Images" section for the exact version you install, with keyless and attestation examples.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Sigstore — documentation</span><span class="lc-sub">Cosign, Fulcio, Rekor: the identity-checking flags used by the gate.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update (2021)</span><span class="lc-sub">The official page on the modified Bash Uploader script and the rotation of CI secrets.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🧨</span>
  <span class="lc-body"><span class="lc-title">oss-security — xz/liblzma (29 Mar 2024)</span><span class="lc-sub">Andres Freund's original mail: why a valid signature is not enough when the source is already backdoored.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Look up SC2155, SC2086 and other bash script errors from this lesson.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Kiểm trước khi deploy</span>
<h2>Ký xong chưa đủ: cửa kiểm phải đứng đúng chỗ ảnh được chạy — trước hết trong script deploy, rồi thành chính sách của cả cụm</h2>
<p class="lead">Ở bài 7.3 bạn ký ảnh, ở bài 7.4 bạn gắn giấy xuất xứ. Nhưng một con dấu niêm phong chẳng bảo vệ gì nếu <em>không ai bóc ra xem</em>. Bài này đặt cái <strong>cửa kiểm</strong> vào đúng chỗ: (1) trong <code>deploy-nha.sh</code> — kiểm gì, theo thứ tự nào, kiểm hỏng thì làm gì; (2) trong Kubernetes — một <strong>chính sách admission</strong> (admission policy — luật do cụm tự áp trước khi nhận một Pod) viết bằng Kyverno. Học xong, bạn viết được script deploy "đóng cửa khi nghi ngờ", đọc được một chính sách <code>verifyImages</code>, và giải thích được khi nào một VPS với một script vẫn là đủ.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-5-script-trao-hoan-chinh">Deploy VPS 3.5 — Script tráo hoàn chỉnh</a>: một script deploy tốt tráo theo trình tự cố định, giữ bản cũ để quay lại, và dừng ngay khi một bước hỏng. Và ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a> bạn đã thấy Kubernetes là gì và khi nào <em>không</em> cần nó. Bài này không dạy lại hai thứ đó; nó chỉ chèn một cửa kiểm vào script và vào cụm.</p></div>
<p>Trong khoá này: <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a> đã cho bạn script <code>verify-before-deploy.sh</code> và giải thích keyless (Fulcio, Rekor); <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">bài 7.4</a> cho cách kiểm provenance (giấy xuất xứ). Bài 7.5 trả lời câu hỏi còn lại: <em>cái kiểm đó nằm ở đâu trong quy trình deploy thật, và chuyện gì xảy ra khi nó nói "không"</em>. Kubernetes bạn sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn); Kyverno và các chính sách cụm khác sẽ có ở khoá <a href="/courses/cloud-container-security">Bảo mật Cloud, Container &amp; Kubernetes</a> (đang soạn). Ở đây bạn chỉ cần đúng phần kiểm chữ ký.</p>

<h3>Bức tranh: ký là niêm phong, kiểm là người bóc niêm phong</h3>
<p>Liên tưởng: kho thuốc dán tem niêm phong lên từng hộp. Tem làm đúng việc của nó <em>chỉ khi</em> người nhận hàng nhìn tem trước khi nhận. Nếu cửa nhận hàng không ai xem tem, kẻ xấu chẳng cần giả tem — cứ đặt hộp lạ vào là xong. Phần mềm cũng vậy: có chữ ký mà không kiểm thì chữ ký là đồ trang trí.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Build</span><span class="lz-d">CI dựng ảnh từ một commit (bài 7.4 chứng nhận bước này).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ký</span><span class="lz-d">Workflow release ký digest của ảnh (bài 7.3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Registry</span><span class="lz-d">Nơi chứa ảnh. Ai có token đẩy ảnh đều đẩy được — chữ ký không ngăn việc đẩy.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Script deploy</span><span class="lz-d">Kiểm chữ ký + danh tính trước khi tráo container (phần đầu bài).</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Admission</span><span class="lz-d">Cụm Kubernetes tự từ chối Pod không đạt, dù ai tạo nó (phần sau).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy</span><span class="lz-d">Chỉ ảnh đã qua cửa mới chạy.</span></div>
</div>
<p>Vì sao không chỉ kiểm ở CI? Vì kẻ xấu không đi qua CI của bạn. Nếu một token đẩy ảnh bị lộ — kiểu bí mật CI bị lộ trong vụ <strong>Codecov năm 2021</strong> (script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài; khách hàng phải xoay toàn bộ bí mật, theo <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang cập nhật bảo mật chính thức của Codecov</a>) — thì kẻ xấu đẩy thẳng một ảnh lên registry mà không chạm CI. Ảnh đó <em>không có chữ ký của workflow release</em>. Chỉ cái cửa ở chỗ chạy mới bắt được điều này. (Việc nối vụ Codecov với "đẩy ảnh trực tiếp" là suy luận minh hoạ của bài, không phải điều Codecov nói.)</p>
<table>
<thead><tr><th>Chỗ kiểm</th><th>Bắt được gì</th><th>Bỏ qua được không?</th></tr></thead>
<tbody>
<tr><td>Trong CI (sau khi ký)</td><td>Ký/attest hỏng, danh tính sai ngay lúc build</td><td>Có — kẻ xấu đẩy ảnh không qua CI</td></tr>
<tr><td>Script deploy</td><td>Ảnh không do workflow của bạn ký, trước khi tráo</td><td>Có — ai đó chạy <code>docker compose up</code> thẳng</td></tr>
<tr><td>Admission (cụm)</td><td>Mọi Pod được tạo, dù bằng kubectl, Helm hay công cụ GitOps</td><td>Khó — trừ namespace được loại trừ hoặc webhook cấu hình "bỏ qua khi lỗi"</td></tr>
</tbody>
</table>
<div class="callout warn"><p>Chữ ký đúng vẫn <strong>không</strong> có nghĩa là ảnh tốt. Vụ <strong>xz-utils</strong> (thư oss-security của Andres Freund, 29/03/2024, CVE-2024-3094) là cửa hậu nằm ngay trong bản phát hành upstream — một quy trình build "đúng" vẫn dựng và ký ra thứ xấu nếu mã nguồn đã xấu. Cửa kiểm chỉ trả lời "ảnh này có đúng từ pipeline của tôi không", không trả lời "ảnh này an toàn không". Đó là việc của SAST, SCA, quét ảnh ở các chương trước.</p></div>

<h3>Chạy thử 1: deploy-nha.sh có cửa kiểm</h3>
<p>Đây là bản <code>deploy-nha.sh</code> dành riêng cho bài (tên theo script deploy tay của cuongthai.com, nội dung viết lại cho kho giả <code>labflow/api</code>). Đọc kỹ các chú thích — mỗi dòng có lý do:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# deploy-nha.sh — bản có cửa kiểm chữ ký: kiểm TRƯỚC khi tráo container
set -euo pipefail

REPO="&#36;{REPO:-ghcr.io/labflow/api}"
TAG="&#36;{1:?cách dùng: deploy-nha.sh vX.Y.Z ~~ usage: deploy-nha.sh vX.Y.Z}"
COMPOSE_FILE="&#36;{COMPOSE_FILE:-docker-compose.prod.yml}"
AUDIT_LOG="&#36;{AUDIT_LOG:-./deploy-audit.log}"
# regexp NEO hai đầu: đúng kho, đúng release.yml, ref là tag semver
IDENTITY_RE='^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$'
ISSUER='https://token.actions.githubusercontent.com'

log() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" &gt;&gt; "$AUDIT_LOG"; }

[[ "$TAG" =~ ^v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$ ]] || { echo "từ chối: tag phải dạng vX.Y.Z" &gt;&amp;2; exit 2; }

# 1) Đổi tag → digest ĐÚNG MỘT LẦN; từ đây mọi bước dùng digest, không dùng tag nữa
docker pull "$REPO:$TAG" &gt; /dev/null
REF="$(docker image inspect "$REPO:$TAG" --format '{{index .RepoDigests 0}}')"
[[ "$REF" =~ @sha256:[0-9a-f]{64}$ ]] || { echo "từ chối: không lấy được digest" &gt;&amp;2; exit 2; }

# 2) Cửa kiểm. Mặc định ĐÓNG (fail-closed): mọi lỗi → dừng
verify_gate() {
  if [ "&#36;{SKIP_VERIFY:-0}" = "1" ]; then
    [ -n "&#36;{REASON:-}" ] || { echo "từ chối: SKIP_VERIFY=1 phải kèm REASON=&#92;"lý do&#92;"" &gt;&amp;2; return 2; }
    log "OVERRIDE ref=$REF reason=$REASON"
    echo "CẢNH BÁO: bỏ qua kiểm chữ ký — đã ghi vết vào $AUDIT_LOG" &gt;&amp;2
    return 0
  fi
  cosign verify "$REF" &#92;
    --certificate-identity-regexp "$IDENTITY_RE" &#92;
    --certificate-oidc-issuer "$ISSUER" &gt; /dev/null || return 1   # 1 = kiểm hỏng
}
# giữ nguyên mã trả về: 1 = kiểm hỏng, 2 = dùng sai (thiếu REASON)
rc=0; verify_gate || rc=$?
if [ "$rc" -ne 0 ]; then
  log "REFUSED ref=$REF"
  echo "DỪNG: không deploy $REF — container đang chạy được giữ nguyên" &gt;&amp;2
  exit "$rc"
fi

# 3) Chỉ tới đây mới tráo, và tráo ĐÚNG digest vừa kiểm
IMAGE_REF="$REF" docker compose -f "$COMPOSE_FILE" up -d api
log "DEPLOYED ref=$REF"
echo "đã deploy $REF"</code></pre>
<p>Sáu quyết định thiết kế nằm trong 45 dòng đó — đây là phần quan trọng hơn cú pháp:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ nhận tag dạng vX.Y.Z</div><div class="lz-nsub">Tham số lạ như <code>latest</code> bị từ chối sớm (thoát với mã 2), trước khi chạm tới registry.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đổi tag → digest đúng một lần</div><div class="lz-nsub">Từ dòng <code>REF=…</code> trở đi chỉ dùng <code>repo@sha256:…</code>. Tag có thể bị đổi trỏ, digest thì không (xem Chạy thử 2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm bằng danh tính, không chỉ "có chữ ký"</div><div class="lz-nsub">Regexp neo hai đầu (<code>^…$</code>): đúng kho <code>labflow/api</code>, đúng <code>release.yml</code>, ref là tag semver. Không neo thì một kho tên gần giống có thể lọt (bài 7.3 đã chỉ).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fail-closed: mọi lỗi → dừng</div><div class="lz-nsub">Không có <code>|| true</code>, không "cảnh báo rồi vẫn chạy". Kể cả khi không kết nối được nơi kiểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm TRƯỚC khi tráo</div><div class="lz-nsub">Kiểm hỏng thì lệnh <code>compose up</code> chưa chạy: container đang phục vụ khách vẫn nguyên.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Mọi quyết định để lại vết</div><div class="lz-nsub">Dòng <code>DEPLOYED</code>, <code>REFUSED</code>, <code>OVERRIDE</code> vào <code>deploy-audit.log</code> — sau này là bằng chứng ai deploy gì, khi nào.</div></div></div>
</div>
<p>Còn một mảnh ghép mà script <em>không tự kiểm được</em>: <strong>file Compose phải nhận ảnh từ biến</strong>. Dòng cuối của script chỉ đặt biến môi trường <code>IMAGE_REF</code>; Compose chỉ dùng nó nếu file có chỗ đọc biến. Tối thiểu cần đúng thế này:</p>
<pre><code class="language-yaml"># docker-compose.prod.yml — tối thiểu: ảnh PHẢI lấy từ IMAGE_REF
services:
  api:
    image: &#36;{IMAGE_REF:?IMAGE_REF must be repo@sha256:...}</code></pre>
<div class="callout danger"><p><strong>Bắt buộc: <code>docker-compose.prod.yml</code> phải có <code>image: &#36;{IMAGE_REF}</code>.</strong> Nếu file vẫn ghi cứng <code>image: ghcr.io/labflow/api:v1.4.0</code>, Compose <em>lặng lẽ bỏ qua</em> biến — không lỗi, không cảnh báo — và chạy ảnh theo tag trong file. Cửa kiểm vẫn xanh, log vẫn ghi <code>DEPLOYED ref=…@sha256:…</code>, nhưng container chạy là thứ mà tag đang trỏ tới: lỗi TOCTOU quay lại và log nói dối. Phần <code>:?</code> chỉ giúp khi file <em>có</em> nhắc tới biến mà bạn quên đặt (Compose dừng với thông báo thay vì chạy ảnh rỗng). Cách kiểm trước khi tin: <code>IMAGE_REF=ghcr.io/labflow/api@sha256:&lt;64 ký tự hex&gt; docker compose -f docker-compose.prod.yml config --images</code> phải in đúng <code>repo@sha256:…</code> đó; nếu in ra một tag thì file sai. (Lệnh này chưa chạy trong bài — máy soạn không có Docker.)</p></div>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật — đọc trước khi xem output.</strong> Máy soạn bài không có cosign và không dùng Docker. Vì vậy phần dưới chạy script <code>deploy-nha.sh</code> <em>thật</em> (bash thật) nhưng gọi hai chương trình <strong>giả</strong> trong <code>gia/</code>: <code>cosign</code> giả và <code>docker</code> giả. Chữ ký trong "kho ảnh" giả là chữ ký Ed25519 <strong>thật</strong> do openssl tạo (bạn có thể thấy cách ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a>), nhưng không có Fulcio (nơi cấp chứng chỉ ngắn hạn), không có Rekor (sổ công khai), không có registry thật. Giả lập đủ để thấy <em>luồng quyết định của script</em>; không giả làm cosign thật. Các dòng bắt đầu bằng <code>[cosign-GIẢ]</code> và <code>[docker-GIẢ]</code> là của chương trình giả.</p></div>
<p>Ba kịch bản đầu: một ảnh đúng, một ảnh ký hợp lệ nhưng bởi một fork (kho khác), một ảnh không có chữ ký. Đo trên máy soạn (macOS arm64, Node 26.8.1) — digest do chương trình tính từ nội dung cố định nên máy bạn ra đúng như vậy.</p>
<div class="out">MÔ PHỎNG (không phải cosign/docker thật) — script deploy-nha.sh là THẬT; cosign và docker là bản giả trong gia/ (xem 00-chuan-bi.txt)

### 1. Tag v1.4.0 — ảnh do đúng workflow release ký
$ ./deploy-nha.sh v1.4.0
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[cosign-GIẢ] kiểm đạt: https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api@sha256:60053ac657475…)
đã deploy ghcr.io/labflow/api@sha256:60053ac6574757a33e787b39d0a0bfc72254dcf747833c9d39e428a88e8b85c7
thoát=0
đang chạy: ghcr.io/labflow/api@sha256:60053ac65747…

### 2. Tag v1.4.1 — chữ ký hợp lệ nhưng do một fork ký
$ ./deploy-nha.sh v1.4.1
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.1
[cosign-GIẢ] kiểm THẤT BẠI: danh tính https://github.com/someone-else/api/.github/workflows/release.yml@refs/tags/v1.4.1 không khớp mẫu cho phép
DỪNG: không deploy ghcr.io/labflow/api@sha256:c0307ffe1b68ef8bfcef34e5a3cdeb147c62108605b3a722b56cf25a95d38eb2 — container đang chạy được giữ nguyên
thoát=1
đang chạy: ghcr.io/labflow/api@sha256:60053ac65747…

### 3. Tag v1.4.2 — không có chữ ký
$ ./deploy-nha.sh v1.4.2
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.2
[cosign-GIẢ] kiểm THẤT BẠI: không tìm thấy chữ ký cho digest này
DỪNG: không deploy ghcr.io/labflow/api@sha256:6600a4602d4f60403d86b451af6780b311130f67ce3ded35a9a255044ca14e5c — container đang chạy được giữ nguyên
thoát=1
đang chạy: ghcr.io/labflow/api@sha256:60053ac65747…</div>
<p>Hai điều đáng nhìn kỹ. Một: ở kịch bản 2, chữ ký <em>hoàn toàn hợp lệ về mặt toán học</em> — nhưng người ký là <code>someone-else/api</code>, nên danh tính không khớp mẫu cho phép và cửa đóng. Đây là lý do bài 7.3 nhấn mạnh "chữ ký đúng chưa đủ, phải kiểm ai ký". Hai: ở cả hai kịch bản bị từ chối, dòng "đang chạy" vẫn là bản cũ — bạn không mất dịch vụ vì một lần kiểm hỏng.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cosign) — trên máy bạn, cần thấy:</strong> lệnh thật của cửa kiểm là <code>cosign verify &lt;ảnh&gt;@sha256:&lt;digest&gt; --certificate-identity-regexp '&lt;mẫu&gt;' --certificate-oidc-issuer https://token.actions.githubusercontent.com</code> (hai cờ này có trong <a href="https://docs.sigstore.dev/" target="_blank" rel="noopener">tài liệu Sigstore</a> và đã dùng ở bài 7.3). Với ảnh do đúng workflow của bạn ký, lệnh thoát với mã 0; với ảnh không có chữ ký hoặc do danh tính khác ký, lệnh thoát với mã khác 0 và in lỗi — và <code>deploy-nha.sh</code> dừng. <strong>Đạt khi:</strong> cùng một script cho kết quả "deploy" với ảnh của bạn và "DỪNG" với một ảnh bạn tự đẩy không qua workflow. (Hành vi tương đương đã chạy ở demo phía trên.)</p></div>

<h3>Chạy thử 2: tag là biển chỉ đường, digest là toạ độ GPS</h3>
<p>Một <strong>tag</strong> (nhãn như <code>v1.4.0</code>) là cái tên có thể gắn lại cho một ảnh khác — registry cho phép đẩy ảnh mới lên cùng tag. Một <strong>digest</strong> (<code>sha256:…</code>) là hàm băm của chính nội dung ảnh; đổi một byte là digest khác. Liên tưởng: gọi taxi theo "xe số 12" (hôm nay xe khác chạy số 12) và gọi theo biển số (đúng một chiếc).</p>
<p>Lỗi kinh điển trong script deploy: kiểm chữ ký theo tag, rồi pull/chạy lại theo tag. Giữa hai bước, nếu ai đó có quyền đẩy đổi tag sang ảnh khác, bạn đã kiểm ảnh này và chạy ảnh kia. Kiểu lỗi này gọi là <strong>TOCTOU</strong> (time-of-check to time-of-use — lúc kiểm khác lúc dùng). Dưới đây là hai script trên cùng kịch bản: ngay sau khi kiểm đạt, tag <code>v1.4.0</code> bị đổi trỏ sang ảnh C không có chữ ký. Phần "đổi tag" là cố ý dựng trong cosign giả; ý nghĩa của nó là: kẻ có token đẩy ảnh thì đổi được.</p>
<div class="out">MÔ PHỎNG (không phải cosign/docker/registry thật) — kịch bản: ngay sau khi kiểm đạt, tag v1.4.0 bị đổi trỏ sang ảnh C (không chữ ký)
ảnh A (đã ký) = sha256:60053ac65747…   ảnh C (không ký) = sha256:6600a4602d4f…

### Bản ngây thơ: kiểm theo tag, chạy theo tag
[cosign-GIẢ] cảnh báo: ghcr.io/labflow/api:v1.4.0 là TAG; đã đổi sang sha256:60053ac65747… để kiểm
[cosign-GIẢ] kiểm đạt: https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0
[cosign-GIẢ] (kịch bản) tag ghcr.io/labflow/api:v1.4.0 vừa bị đổi trỏ sang sha256:6600a4602d4f…
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api:v1.4.0)
đang chạy: sha256:6600a4602d4f…  → ẢNH C — ảnh KHÔNG được kiểm

### Bản deploy-nha.sh: đổi tag → digest một lần, kiểm và chạy đúng digest đó
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[cosign-GIẢ] kiểm đạt: https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0
[cosign-GIẢ] (kịch bản) tag ghcr.io/labflow/api:v1.4.0 vừa bị đổi trỏ sang sha256:6600a4602d4f…
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api@sha256:60053ac657475…)
đã deploy ghcr.io/labflow/api@sha256:60053ac65747…
đang chạy: sha256:60053ac65747…  → đúng ảnh A đã kiểm</div>
<p>Bản ngây thơ kiểm ảnh A nhưng chạy ảnh C. Bản <code>deploy-nha.sh</code> đổi tag sang digest một lần rồi kiểm và chạy đúng digest đó nên chạy A. Bài học này trùng với một bài học thật của cuongthai.com: sự cố ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit (SHA) ngay lúc bắt đầu và chỉ dùng SHA đó. Với ảnh, "chốt một lần" nghĩa là digest.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm theo tag rồi chạy theo tag.</strong> Dù công cụ kiểm có tự đổi tag sang digest để kiểm (cosign thường cảnh báo khi nhận tag), lệnh chạy sau đó của bạn vẫn dùng tag nếu bạn viết vậy. Luôn đổi tag → digest một lần, rồi truyền <code>repo@sha256:…</code> cho cả bước kiểm lẫn bước chạy (<code>docker compose</code> chấp nhận ảnh dạng này).</p></div>

<h3>Chuyện gì xảy ra khi kiểm thất bại</h3>
<p>Đây là phần khó hơn lúc viết cửa kiểm: <em>quyết định hành xử khi cửa nói "không"</em>. Có sáu tình huống khác nhau, và mỗi cái cần phản ứng riêng:</p>
<table>
<thead><tr><th>Tình huống</th><th>Nghĩa là gì</th><th>Script nên làm</th></tr></thead>
<tbody>
<tr><td>Không có chữ ký</td><td>Ảnh không đi qua workflow release (hoặc workflow hỏng)</td><td>Dừng, giữ bản cũ, báo người phát hành</td></tr>
<tr><td>Chữ ký của danh tính khác</td><td>Fork, workflow khác, hoặc ai đó ký bằng tài khoản của họ</td><td>Dừng, <strong>coi như sự cố bảo mật</strong> đến khi chứng minh ngược lại</td></tr>
<tr><td>Không kết nối được nơi kiểm</td><td>Mạng, registry hoặc sổ công khai tạm hỏng</td><td>Vẫn dừng (fail-closed), thử lại sau; <em>không</em> đoán là "chắc ổn"</td></tr>
<tr><td>Tham số sai (như <code>latest</code>)</td><td>Lỗi người dùng</td><td>Từ chối sớm, mã thoát khác (2) để phân biệt với lỗi kiểm (1)</td></tr>
<tr><td>Không lấy được digest</td><td>Ảnh chưa kéo được hoặc không có <code>RepoDigests</code> — chưa có gì để kiểm</td><td>Từ chối trước cửa kiểm, mã thoát 2</td></tr>
<tr><td>Cần deploy khẩn mà kiểm hỏng</td><td>Sự cố đang cháy, pipeline phát hành hỏng</td><td>Đường thoát có kiểm soát (break-glass) — xem dưới</td></tr>
</tbody>
</table>
<p>Quy ước mã thoát của <code>deploy-nha.sh</code> gói trong một bảng — để người gọi (CI, người trực) đọc mã là biết phải làm gì:</p>
<table>
<thead><tr><th>Mã</th><th>Nghĩa</th><th>Gồm những trường hợp</th><th>Người gọi làm gì</th></tr></thead>
<tbody>
<tr><td><code>0</code></td><td>Đã deploy</td><td>Kiểm đạt; hoặc đường thoát khẩn cấp có <code>REASON</code></td><td>—</td></tr>
<tr><td><code>1</code></td><td>Cửa kiểm xét và nói "không"</td><td>Không có chữ ký; chữ ký của danh tính khác; không kết nối được tới nơi kiểm</td><td>Điều tra ảnh, không thử lại mù quáng</td></tr>
<tr><td><code>2</code></td><td>Dùng sai / thiếu điều kiện đầu vào — chưa tới lượt cửa xét</td><td>Tag không phải <code>vX.Y.Z</code>; không lấy được digest; <code>SKIP_VERIFY=1</code> thiếu <code>REASON</code></td><td>Sửa cách gọi rồi chạy lại</td></tr>
</tbody>
</table>
<p>Để giữ được quy ước này, script <strong>không</strong> viết <code>if ! verify_gate; then … exit 1</code> — cách viết đó dồn mọi mã trả về thành 1, nên kịch bản 6 (thiếu <code>REASON</code>, hàm trả 2) sẽ lẫn với lỗi kiểm. Thay vào đó là <code>rc=0; verify_gate || rc=&#36;?</code> rồi <code>exit "&#36;rc"</code>, và nhánh <code>cosign verify</code> chủ động <code>|| return 1</code>. Cả hai mã đều khác 0 nên CI vẫn coi là hỏng; điểm khác là con người đọc được nguyên nhân từ mã.</p>
<p>Các kịch bản tiếp theo: mất kết nối (mã 1), tham số sai (mã 2). Rồi hai kịch bản về <strong>đường thoát khẩn cấp</strong> (<em>break-glass</em> — cái búa đập kính lấy chìa khoá khi cháy: đập được, nhưng ai cũng thấy kính đã vỡ).</p>
<div class="out">### 4. Mất kết nối tới nơi kiểm (cửa vẫn ĐÓNG)
$ COSIGN_GIA_DOWN="1" ./deploy-nha.sh v1.4.0
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.0
[cosign-GIẢ] không kết nối được tới sổ công khai/registry (giả lập mất mạng)
DỪNG: không deploy ghcr.io/labflow/api@sha256:60053ac6574757a33e787b39d0a0bfc72254dcf747833c9d39e428a88e8b85c7 — container đang chạy được giữ nguyên
thoát=1

### 5. Tham số không phải tag semver
$ ./deploy-nha.sh latest
từ chối: tag phải dạng vX.Y.Z
thoát=2</div>
<div class="out">### 6. Đường thoát khẩn cấp thiếu lý do
$ SKIP_VERIFY="1" ./deploy-nha.sh v1.4.2
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.2
từ chối: SKIP_VERIFY=1 phải kèm REASON="lý do"
DỪNG: không deploy ghcr.io/labflow/api@sha256:6600a4602d4f60403d86b451af6780b311130f67ce3ded35a9a255044ca14e5c — container đang chạy được giữ nguyên
thoát=2

### 7. Đường thoát khẩn cấp có lý do — để lại vết
$ SKIP_VERIFY="1" REASON="sua loi thanh toan, ticket OPS-1" ./deploy-nha.sh v1.4.2
[docker-GIẢ] pull ghcr.io/labflow/api:v1.4.2
CẢNH BÁO: bỏ qua kiểm chữ ký — đã ghi vết vào ./deploy-audit.log
[docker-GIẢ] compose up -d api  (ảnh: ghcr.io/labflow/api@sha256:6600a4602d4f6…)
đã deploy ghcr.io/labflow/api@sha256:6600a4602d4f60403d86b451af6780b311130f67ce3ded35a9a255044ca14e5c
thoát=0
đang chạy: ghcr.io/labflow/api@sha256:6600a4602d4f…

$ cat deploy-audit.log   (bỏ phần giờ)
… DEPLOYED ref=ghcr.io/labflow/api@sha256:60053ac65747…
… REFUSED ref=ghcr.io/labflow/api@sha256:c0307ffe1b68…
… REFUSED ref=ghcr.io/labflow/api@sha256:6600a4602d4f…
… REFUSED ref=ghcr.io/labflow/api@sha256:60053ac65747…
… REFUSED ref=ghcr.io/labflow/api@sha256:6600a4602d4f…
… OVERRIDE ref=ghcr.io/labflow/api@sha256:6600a4602d4f… reason=sua loi thanh toan, ticket OPS-1
… DEPLOYED ref=ghcr.io/labflow/api@sha256:6600a4602d4f…</div>
<p>Điểm mấu chốt của đường thoát: nó <strong>có tồn tại</strong> (nếu không, trong đêm sự cố người ta sẽ tự sửa script, và lần sau không ai biết đã bỏ kiểm), nhưng nó <strong>đòi lý do</strong> (kịch bản 6 bị từ chối), <strong>để lại vết</strong> (dòng <code>OVERRIDE</code> trong log) và ở công ty thật thì còn <strong>có người duyệt sau</strong>. Số lần <code>REFUSED</code> và <code>OVERRIDE</code> là chỉ số đáng xem trong buổi họp bảo mật — nếu <code>OVERRIDE</code> đều đều mỗi tuần, cửa kiểm đang bị lách chứ không được dùng.</p>
<p>Đừng quên: <strong>chữ ký đạt không có nghĩa ảnh chạy được</strong>. Ngày 18/08/2026 cuongthai.com dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút. Ảnh đó nếu được ký thì vẫn qua cửa kiểm chữ ký. Cửa chữ ký và smoke-test sau deploy (thứ cuongthai.com đã có) trả lời hai câu hỏi khác nhau: "ảnh này là của tôi không" và "ảnh này sống không". Cần cả hai.</p>
<h4>Ba cách viết cửa kiểm thành cửa mở</h4>
<p>Cửa kiểm hay hỏng theo kiểu lặng lẽ — script chạy xanh mà không kiểm gì. Ba kiểu hay gặp: <code>cosign verify … || true</code>; <code>… || echo "cảnh báo"</code> rồi đi tiếp; và <code>export X=$(lệnh)</code> làm <code>set -e</code> không bắt được lỗi. Kiểu thứ ba khó thấy nhất, nên dưới đây là bản script xấu và kết quả chạy thật của <code>shellcheck</code> (công cụ kiểm script bash; 0.11.0 trên máy soạn):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# bản XẤU — đừng chép
set -e
TAG=$1
export DIGEST=$(docker image inspect $REPO:$TAG --format '{{index .RepoDigests 0}}')
cosign verify $DIGEST --certificate-identity-regexp "$IDENTITY_RE" --certificate-oidc-issuer "$ISSUER" || echo "cảnh báo: kiểm lỗi, vẫn deploy"
IMAGE_REF=$DIGEST docker compose up -d api</code></pre>
<div class="out">$ shellcheck -s bash labflow/scripts/deploy-nha.sh
(không lỗi)

$ shellcheck -s bash bad/deploy-nha-xau.sh
bad/deploy-nha-xau.sh:5:8: warning: Declare and assign separately to avoid masking return values. [SC2155]
bad/deploy-nha-xau.sh:5:38: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/deploy-nha-xau.sh:5:44: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/deploy-nha-xau.sh:6:15: note: Double quote to prevent globbing and word splitting. [SC2086]
thoát=1

--- set -e có cứu bạn không? ---
$ bash -c 'set -e; export X=$(false); echo "vẫn chạy tiếp"'
vẫn chạy tiếp
thoát=0
$ bash -c 'set -e; X=$(false); echo "vẫn chạy tiếp"'
thoát=1</div>
<p>Hãy đọc kỹ ba điều. Một: <code>shellcheck</code> báo <code>SC2155</code> ("khai báo và gán riêng ra, kẻo che mất mã thoát") — và hai dòng cuối chứng minh vì sao: với <code>export X=$(false)</code>, <code>set -e</code> <em>không</em> dừng script (thoát=0), còn <code>X=$(false)</code> thì dừng (thoát=1). Trong script xấu, nếu <code>docker image inspect</code> lỗi thì <code>DIGEST</code> rỗng nhưng script vẫn đi tiếp. Hai: <code>shellcheck</code> <em>không</em> bắt được dòng <code>|| echo "cảnh báo: …, vẫn deploy"</code> — nó chỉ thấy cú pháp, không hiểu ý đồ. Ý đồ của cửa kiểm là việc của người review. Ba: script tốt <code>deploy-nha.sh</code> qua <code>shellcheck</code> sạch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng "linter xanh = cửa kiểm đúng".</strong> Linter chỉ bắt lỗi cú pháp và thói quen xấu. Một cửa kiểm fail-open vẫn qua linter. Cách tránh: có một <em>kịch bản thử âm</em> trong review — cố tình đưa ảnh không ký và xác nhận script dừng, như các kịch bản 2–4 ở trên.</p></div>

<h3>Từ script tới admission: vì sao một script chưa đủ khi đã có cụm</h3>
<p>Script deploy chỉ chặn được những ai <em>đi qua script</em>. Trên cụm Kubernetes, có nhiều đường vào: <code>kubectl apply</code> từ máy ai đó, Helm, một công cụ GitOps, một CronJob. Muốn một cửa chung cho mọi đường, người ta đặt cửa vào chính cụm. Cơ chế đó là <strong>admission control</strong> (kiểm soát nhận vào): mỗi khi có người gửi yêu cầu tạo hay sửa một đối tượng (ví dụ Pod — đơn vị chạy một hay vài container), máy chủ API của Kubernetes gọi các <strong>webhook</strong> (địa chỉ HTTP nhận cuộc gọi) đã đăng ký để hỏi "cho qua không?" <em>trước khi</em> lưu đối tượng. Có loại webhook <em>sửa</em> đối tượng (mutating) và loại <em>chấp nhận hoặc từ chối</em> (validating). Liên tưởng: cổng công ty kiểm thẻ ở cổng chính là script; còn cửa từ chối của từng phòng — dù bạn vào bằng cầu thang nào — là admission.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Người/công cụ gửi yêu cầu</span><span class="lz-v">kubectl, Helm, GitOps, CronJob — đường nào cũng được</span></div>
<div class="lz-layer"><span class="lz-k">API server của Kubernetes</span><span class="lz-v">xác thực, kiểm quyền (RBAC), rồi hỏi các webhook admission</span></div>
<div class="lz-layer"><span class="lz-k">Webhook admission (ở đây: Kyverno)</span><span class="lz-v">đọc ảnh trong Pod, kiểm chữ ký, từ chối hoặc ghi digest vào Pod</span></div>
<div class="lz-layer"><span class="lz-k">Lưu trữ + kubelet</span><span class="lz-v">chỉ Pod đã qua cửa mới được lưu và được chạy</span></div>
</div>
<p><strong>Kyverno</strong> là một policy engine (bộ máy chính sách) cho Kubernetes: nó chạy như webhook admission, và bạn viết chính sách bằng YAML — không cần học ngôn ngữ riêng. Một chính sách có <code>rules</code> (các luật); luật loại <code>verifyImages</code> dành riêng để kiểm chữ ký và attestation (bản chứng thực, bài 7.4) của ảnh. Nói cách khác: cùng ý "kiểm ai ký digest này" như <code>deploy-nha.sh</code>, nhưng viết thành khai báo và chạy ở mọi lần tạo Pod.</p>

<h3>Chính sách verifyImages, từng dòng</h3>
<p>Đây là chính sách tương đương với script ở trên (tên trường theo <a href="https://kyverno.io/docs/" target="_blank" rel="noopener">tài liệu Kyverno</a>, đối chiếu ngày 09/12/2026 với bản tài liệu v1.18):</p>
<pre><code class="language-yaml">apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: labflow-verify-images
spec:
  background: false
  webhookConfiguration:
    failurePolicy: Fail
    timeoutSeconds: 30
  rules:
    - name: verify-labflow-images
      match:
        any:
          - resources:
              kinds:
                - Pod
      exclude:
        any:
          - resources:
              namespaces:
                - kube-system
                - kyverno
      verifyImages:
        - imageReferences:
            - "ghcr.io/labflow/*"
          failureAction: Enforce
          mutateDigest: true
          verifyDigest: true
          required: true
          attestors:
            - count: 1
              entries:
                - keyless:
                    issuer: https://token.actions.githubusercontent.com
                    subjectRegExp: '^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$'
                    rekor:
                      url: https://rekor.sigstore.dev</code></pre>
<p>Tôi đọc lại tệp này bằng <code>js-yaml</code> để chắc nó là YAML hợp lệ (kiểm cú pháp — <em>không</em> phải kiểm bằng Kyverno, máy soạn không có Kyverno):</p>
<div class="out">verify-images-policy.yaml: khoá cấp cao = apiVersion, kind, metadata, spec
kind = ClusterPolicy | số rule = 1 | verifyImages[0] khoá = imageReferences, failureAction, mutateDigest, verifyDigest, required, attestors
subjectRegExp biên dịch được: true</div>
<table>
<thead><tr><th>Trường</th><th>Nghĩa (theo tài liệu Kyverno)</th><th>Tương đương trong script</th></tr></thead>
<tbody>
<tr><td><code>match … kinds: [Pod]</code></td><td>Luật áp cho đối tượng loại Pod</td><td>"mọi thứ sắp chạy"</td></tr>
<tr><td><code>exclude … namespaces</code></td><td>Luật này không xét Pod ở namespace hệ thống (<code>kube-system</code>, <code>kyverno</code>) để cụm không tự khoá mình — chỉ có tác dụng khi Kyverno còn sống (xem phần webhook chết)</td><td>—</td></tr>
<tr><td><code>imageReferences</code></td><td>Danh sách mẫu tên ảnh mà luật áp dụng (có ký tự <code>*</code>)</td><td><code>REPO</code></td></tr>
<tr><td><code>mutateDigest: true</code></td><td>Nếu ảnh chỉ có tag, sửa Pod để dùng digest (mặc định bật)</td><td>bước "đổi tag → digest một lần"</td></tr>
<tr><td><code>verifyDigest: true</code></td><td>Kiểm ảnh có digest (mặc định bật)</td><td>kiểm <code>REF</code> có <code>@sha256:</code></td></tr>
<tr><td><code>required: true</code></td><td>Ảnh khớp mẫu phải được kiểm (mặc định bật)</td><td>cửa không thể bị bỏ qua</td></tr>
<tr><td><code>attestors … count: 1</code></td><td>Cần bao nhiêu "người chứng thực" trong danh sách <code>entries</code> kiểm đạt</td><td>một cửa kiểm</td></tr>
<tr><td><code>keyless: issuer, subjectRegExp</code></td><td>Chữ ký keyless phải do issuer này cấp và danh tính khớp regexp</td><td><code>--certificate-oidc-issuer</code>, <code>--certificate-identity-regexp</code></td></tr>
<tr><td><code>rekor.url</code></td><td>Sổ công khai dùng để kiểm bản ghi chữ ký</td><td>mặc định của cosign</td></tr>
<tr><td><code>failureAction: Enforce</code></td><td><em>Enforce</em> = từ chối; <em>Audit</em> = cho qua nhưng ghi báo cáo</td><td>mã thoát 1 + "DỪNG"</td></tr>
<tr><td><code>webhookConfiguration.failurePolicy</code></td><td>Khi webhook không trả lời: <code>Fail</code> = từ chối, <code>Ignore</code> = cho qua</td><td>fail-closed khi mất kết nối</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Chú ý phiên bản.</strong> Tài liệu Kyverno 1.18 có ví dụ đặt <code>failureAction</code> ngay trong mục <code>verifyImages</code> (như trên) và cả ví dụ đặt <code>validationFailureAction</code> ở mức <code>spec</code>; các trang tài liệu ClusterPolicy còn ghi là "Deprecated" (đã cũ, đang chuyển sang kiểu chính sách mới). Vị trí trường có thể khác theo phiên bản bạn cài — hãy đọc đúng trang tài liệu của phiên bản đó trước khi áp dụng, đừng chép nguyên.</p></div>
<div class="callout warn"><p><strong>Từ Kyverno 1.20 (12/11/2026), <code>ClusterPolicy</code> không còn chạy.</strong> Bộ máy chính sách cũ đã bị gỡ, nên tệp này không có tác dụng trên bản đó và tạo mới cũng bị từ chối (<a href="https://kyverno.io/blog/2026/11/12/announcing-kyverno-release-1.20" target="_blank" rel="noopener">ghi chú phát hành</a>). Bạn dùng bài này để hiểu ý tưởng trên bản 1.18. Với cụm mới, hãy viết cùng quy tắc bằng <code>ImageValidatingPolicy</code> theo <a href="https://kyverno.io/docs/guides/migration-to-cel/" target="_blank" rel="noopener">hướng dẫn chuyển đổi</a>. Ba quyết định vẫn y nguyên: ảnh nào, danh tính nào, chặn hay chỉ báo.</p></div>
<p>Một luật <code>verifyImages</code> kiểm <em>chữ ký</em> hoặc kiểm <em>attestation</em>, không cả hai (theo tài liệu). Muốn kiểm cả provenance của bài 7.4 ở admission thì thêm một mục <code>verifyImages</code> khác với <code>attestations</code> và kiểu <code>https://slsa.dev/provenance/v1</code>; đọc ví dụ ở trang Sigstore của tài liệu Kyverno trước khi viết, vì điều kiện trên nội dung provenance dùng ngôn ngữ biểu thức riêng của Kyverno mà bài này không in lại.</p>

<h4>Không dùng Kyverno thì sao?</h4>
<p>Cùng ý "kiểm ai ký digest trước khi cho Pod chạy" có thể làm bằng bộ máy khác. <strong>policy-controller của Sigstore</strong> (do chính dự án cosign duy trì) là một admission controller riêng cho việc này: bạn khai báo <code>ClusterImagePolicy</code> với danh tính và issuer như trên. <strong>OPA Gatekeeper</strong> viết luật bằng Rego và không có sẵn bước kiểm chữ ký ảnh; muốn kiểm chữ ký người ta nối nó với một dịch vụ dữ liệu ngoài (<em>external data</em>) như <strong>Ratify</strong>, dịch vụ này đi lấy và kiểm chữ ký rồi trả kết quả cho Gatekeeper. Cách nào cũng là admission webhook; cách cài và tên trường khác nhau theo phiên bản, nên đọc tài liệu đúng bản trước khi chọn.</p>
<div class="callout warn"><p><strong>Registry riêng: ảnh ký đúng vẫn có thể bị chặn.</strong> Chữ ký nằm ngay trong registry, cạnh ảnh. Khi Pod đến, <em>Kyverno</em> (không phải kubelet) là bên đi lấy chữ ký và digest. Thông tin kéo ảnh mà kubelet dùng (<code>imagePullSecrets</code> của Pod) là chuyện khác: nếu ảnh nằm ở registry riêng mà Kyverno không có credential để đọc, nó không lấy được chữ ký, kiểm hỏng, và Pod bị từ chối dù ảnh được ký hoàn hảo. Cách tránh: cấp cho Kyverno credential đọc registry đó (cách khai báo — secret kéo ảnh của Kyverno hay cấu hình riêng trong <code>verifyImages</code> — tuỳ phiên bản; xem tài liệu bản bạn cài) và thử bằng chế độ Audit trước. Mô phỏng ở phần dưới <em>không</em> tái hiện tình huống này.</p></div>
<div class="callout warn"><p><strong>cosign 3 + GHCR + Kyverno 1.18: lỗi đã biết.</strong> cosign 3 mặc định lưu chữ ký theo định dạng bundle mới (workflow ở bài 7.3 ký như vậy). GHCR không có referrers API, và khi đó Kyverno 1.18 báo "no signatures found" cho một ảnh mà <code>cosign verify</code> vẫn chấp nhận (<a href="https://github.com/kyverno/kyverno/issues/16664" target="_blank" rel="noopener">issue 16664</a>, còn mở ngày 22/12/2026). Vì vậy hãy chạy Audit trước và thử một ảnh ký đúng. Nếu ảnh đó bị từ chối, xem issue để biết bản đã sửa, hoặc ký theo định dạng cũ (cosign 3 vẫn cho tắt định dạng mới bằng <code>--new-bundle-format=false</code>; kiểm <code>cosign sign --help</code>).</p></div>

<h3>Chạy thử 3: mô phỏng admission — Enforce, Audit và khi webhook chết</h3>
<p>Dưới đây là một <strong>mô phỏng viết bằng Node</strong> đọc chính tệp chính sách ở trên và sáu tệp Pod trong <code>labflow/k8s/pods/</code>, rồi áp các quy tắc trong tài liệu: khớp <code>imageReferences</code>, <code>mutateDigest</code>, <code>verifyDigest</code>, kiểm keyless (chữ ký thật bằng openssl), <code>failureAction</code>. Nó <strong>bỏ qua</strong> Rekor/Fulcio thật, webhook thật, annotation "đã kiểm", cache và attestation. Dòng đầu của output ghi rõ điều đó. Đây không phải Kyverno.</p>
<div class="out">MÔ PHỎNG (không phải Kyverno thật) — quy tắc theo kyverno.io/docs (verifyImages: imageReferences, mutateDigest, verifyDigest, attestors/keyless, failureAction). BỎ QUA: Rekor/Fulcio thật, admission webhook thật, annotation "đã kiểm", cache, imagePullSecrets, attestations.
đã đọc chính sách: labflow-verify-images; khoá cấp cao: apiVersion, kind, metadata, spec; spec: background, webhookConfiguration, rules
chế độ: enforce; failureAction=Enforce; failurePolicy=Fail

pod api-digest-signed
  container app: ghcr.io/labflow/api@sha256:60053ac65747…
    chữ ký: ĐẠT (labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0)
  =&gt; CHO PHÉP
pod api-fork-signed
  container app: ghcr.io/labflow/api:v1.4.1
    mutateDigest: tag v1.4.1 → sha256:c0307ffe1b68… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — danh tính https://github.com/someone-else/api/.github/workflows/release.yml@refs/tags/v1.4.1 không khớp mẫu cho phép
  =&gt; TỪ CHỐI (Enforce): Pod không được tạo
pod api-init-unsigned
  container migrate: ghcr.io/labflow/tools:v0.1
    mutateDigest: tag v0.1 → sha256:c99b790b22f1… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — không tìm thấy chữ ký cho digest này
  container app: ghcr.io/labflow/api@sha256:60053ac65747…
    chữ ký: ĐẠT (labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0)
  =&gt; TỪ CHỐI (Enforce): Pod không được tạo
pod api-tag-signed
  container app: ghcr.io/labflow/api:v1.4.0
    mutateDigest: tag v1.4.0 → sha256:60053ac65747… (Pod được sửa để chạy đúng digest)
    chữ ký: ĐẠT (labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0)
  =&gt; CHO PHÉP (đã ghi digest vào Pod)
pod api-unsigned
  container app: ghcr.io/labflow/api:v1.4.2
    mutateDigest: tag v1.4.2 → sha256:6600a4602d4f… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — không tìm thấy chữ ký cho digest này
  =&gt; TỪ CHỐI (Enforce): Pod không được tạo
pod redis-other-registry
  container app: docker.io/library/redis:7
    không khớp imageReferences → chính sách KHÔNG xét ảnh này
  =&gt; CHO PHÉP

tổng: cho phép 3, từ chối 3, ghi báo cáo 0</div>
<p>Đọc kết quả: Pod ký đúng được qua (cả khi chỉ có tag — Pod được "ghi digest"); Pod do fork ký, Pod không ký và Pod có <em>init container</em> (container chạy trước, ở đây là <code>migrate</code>) không ký đều bị từ chối. Pod thứ sáu, <code>redis</code> từ <code>docker.io</code>, <strong>được cho qua</strong> chỉ vì tên ảnh không khớp <code>ghcr.io/labflow/*</code>. Đó là một lỗ hổng phạm vi: chính sách chỉ kiểm cái nó được dặn kiểm. Muốn chặn cả ảnh từ nơi lạ, bạn cần thêm một luật khác "chỉ cho phép ảnh từ registry này" — một việc khác với kiểm chữ ký.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết mẫu <code>imageReferences</code> quá hẹp rồi tưởng đã bảo vệ cả cụm.</strong> Ảnh từ registry khác, hoặc tên viết khác đi, không bị kiểm. Cách tránh: thêm luật hạn chế registry, và dùng chế độ Audit để thấy ảnh nào <em>đang</em> chạy mà chưa được chính sách nào nhìn tới.</p></div>
<p>Cùng chính sách đó, chuyển <code>failureAction</code> sang <code>Audit</code> (phần cuối output, một lần chạy):</p>
<div class="out">pod api-unsigned
  container app: ghcr.io/labflow/api:v1.4.2
    mutateDigest: tag v1.4.2 → sha256:6600a4602d4f… (Pod được sửa để chạy đúng digest)
    chữ ký: HỎNG — không tìm thấy chữ ký cho digest này
  =&gt; CHO PHÉP nhưng GHI VÀO BÁO CÁO (Audit): Pod vẫn chạy
tổng: cho phép 6, từ chối 0, ghi báo cáo 3</div>
<p>Cả ba Pod "xấu" vẫn được tạo (đoạn trên chỉ in một Pod và dòng tổng), nhưng bị ghi vào báo cáo. Đây là cách triển khai an toàn: <strong>Audit trước, Enforce sau</strong>. Chạy Audit một thời gian đủ dài để thấy mọi luồng deploy thật, sửa những gì bị báo nhầm (ví dụ ảnh nội bộ chưa ký), rồi mới chuyển Enforce. Bật Enforce ngay trên cụm đang chạy có thể làm Pod mới của chính bạn không lên được lúc ba giờ sáng.</p>
<p>Còn câu hỏi "nếu chính Kyverno chết?" — webhook không trả lời. Hai kết quả, tuỳ <code>failurePolicy</code> (một lần chạy mỗi chế độ, chỉ in dòng cuối):</p>
<div class="out">pod redis-other-registry
  webhook không trả lời → failurePolicy=Fail → TỪ CHỐI
tổng: cho phép 0, từ chối 6, ghi báo cáo 0</div>
<div class="out">pod redis-other-registry
  webhook không trả lời → failurePolicy=Ignore → CHO QUA, KHÔNG KIỂM
tổng: cho phép 6, từ chối 0, ghi báo cáo 0</div>
<p>Sơ đồ dưới cho thấy chuyện gì xảy ra khi Kyverno chết. Nhớ lại phần admission: API server phải <em>hỏi</em> webhook (ở đây là các Pod Kyverno) trước khi lưu mỗi Pod. Webhook không trả lời thì API server cần một luật dự phòng — đó chính là <code>failurePolicy</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kyverno chết</span><span class="lz-d">Nâng cấp hỏng, node sập hoặc quá tải: webhook không trả lời trong <code>timeoutSeconds</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Có Pod mới cần tạo</span><span class="lz-d">Một lần deploy, hoặc ReplicaSet thay Pod vừa chết. API server hỏi webhook và chờ hết giờ.</span></div>
<div class="lz-step"><span class="lz-k">Nhánh A — Fail</span><span class="lz-t">Pod mới bị chặn</span><span class="lz-d">Cửa vẫn đóng, cụm an toàn — nhưng mọi Pod mới trong phạm vi webhook không lên được, kể cả bản vá khẩn.</span></div>
<div class="lz-step"><span class="lz-k">Nhánh B — Ignore</span><span class="lz-t">Pod mới qua, không kiểm</span><span class="lz-d">Cụm vẫn chạy, nhưng cửa tự mở: ảnh không ký cũng lọt. Kẻ xấu chỉ cần làm webhook quá tải.</span></div>
</div>
<p>Không có đáp án đúng cho mọi nơi; điều quan trọng là bạn chọn có chủ đích. Nhưng <code>Fail</code> kéo theo một cái bẫy cụ thể, đáng hiểu bằng ví dụ. Kyverno chạy như một Deployment với vài <strong>replicas</strong> (bản sao Pod giống nhau — một Pod chết thì các Pod còn lại vẫn trả lời webhook, nên chạy ít nhất vài bản là cách giảm xác suất Kyverno chết hẳn). Giả sử cả ba bản cùng chết. Kubernetes tự tạo lại Pod Kyverno (<em>restart</em>) — nhưng Pod mới cũng là một Pod, nên API server <em>cũng hỏi webhook về nó</em>. Webhook chính là Kyverno, đang chết, và <code>failurePolicy: Fail</code> trả lời "từ chối". Kết quả: Pod Kyverno mới không bao giờ lên, nên Kyverno không bao giờ sống lại — một vòng luẩn quẩn. Muốn phá vòng, Pod của chính Kyverno (namespace <code>kyverno</code>) và Pod nền tảng như DNS, mạng (<code>kube-system</code>) phải được tạo mà <em>không bị hỏi</em> webhook.</p>
<p>Chỗ dễ nhầm: phần <code>exclude</code> trong luật ở chính sách trên chỉ bảo luật "đừng xét Pod này" — nhưng API server vẫn gọi webhook, và nếu webhook chết thì <code>Fail</code> vẫn chặn trước khi luật kịp được đọc. Thứ thật sự cho phép Kyverno khởi động lại là <strong>cấu hình webhook</strong> (bộ chọn namespace mà API server dùng để quyết định có gọi webhook hay không); chart Helm của Kyverno thường đã loại hai namespace đó khỏi webhook, nhưng hãy kiểm lại giá trị mặc định của phiên bản bạn cài. Chi tiết vận hành này thuộc khoá bảo mật cụm; ở đây bạn chỉ cần nhớ: chọn <code>failurePolicy</code> có chủ đích, chạy đủ replicas, và chắc chắn Pod của Kyverno không bị chính Kyverno chặn.</p>

<h3>Đưa vào cụm thật: lệnh cho bạn gõ</h3>
<p>Lệnh dưới đây chạy trên cụm thử của bạn (ví dụ cụm <code>kind</code> — Kubernetes chạy trong Docker, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — Một cụm cục bộ bằng kind</a>). Tôi <strong>không</strong> chạy chúng ở máy soạn (không có cụm, không dùng Docker). Ghim phiên bản chart theo trang cài đặt chính thức của Kyverno, đừng dùng bản mới nhất không kiểm:</p>
<pre><code class="language-bash">helm repo add kyverno https://kyverno.github.io/kyverno/
# chart 3.8.2 = Kyverno 1.18.2, đúng dòng bản mà chính sách trong bài chạy được
helm install kyverno kyverno/kyverno --version 3.8.2 -n kyverno --create-namespace
kubectl apply -f labflow/k8s/verify-images-policy.yaml
kubectl run thu-khong-ky --image=ghcr.io/labflow/api:v1.4.2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm Kubernetes và Kyverno) — trên máy bạn, cần thấy:</strong> sau khi chính sách được áp, lệnh <code>kubectl run</code> với ảnh không có chữ ký của workflow release bị API server từ chối; theo tài liệu Kyverno, thông báo lỗi có dạng "admission webhook … denied the request" nhắc rằng Pod bị chặn bởi chính sách của bạn và "image verification failed". Chạy lại với ảnh bạn đã ký đúng danh tính thì Pod được tạo. <strong>Đạt khi:</strong> cùng một cụm cho một Pod lên và một Pod bị từ chối chỉ vì khác chữ ký. Lưu ý <code>kubectl run</code> với ảnh <code>ghcr.io</code> của kho thật cần ảnh tồn tại và quyền kéo; thay bằng ảnh của bạn.</p></div>
<p>Điều cần chuẩn bị trước khi bật Enforce thật: Kyverno phải kiểm được nên cần ra mạng tới registry (và tới Rekor nếu dùng keyless); ảnh trong registry riêng cần cấp credential đọc cho <em>Kyverno</em> (xem hộp "Registry riêng" ở trên — thiếu thì Pod ký đúng vẫn bị chặn); và một số chỉ báo mới (số Pod bị từ chối, số lần webhook hết giờ) cần theo dõi cùng với các chỉ số cụm.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chính sách là mã.</strong> Chính sách admission nằm trong Git, đổi qua pull request có người duyệt, như mã ứng dụng. Chủ chính sách thường là đội nền tảng hoặc bảo mật; <strong>security champion</strong> (người trong đội dev đại diện cho bảo mật) là người mang yêu cầu của đội dev tới.</li>
<li><strong>Audit → Enforce.</strong> Môi trường dev/staging chạy Audit trước, production Enforce sau khi báo cáo sạch. Ngoại lệ (một ảnh của hãng thứ ba chưa ký) được ghi có <em>hạn</em> và có <em>người duyệt</em>, không phải "tạm tắt".</li>
<li><strong>Break-glass có kiểm soát.</strong> Đường thoát khẩn cấp có tồn tại, có lý do, có vết, có duyệt sau. Số lần dùng là chỉ số.</li>
<li><strong>Bằng chứng tuân thủ.</strong> Các dòng <code>DEPLOYED</code>/<code>REFUSED</code>/<code>OVERRIDE</code> và báo cáo của chính sách là bằng chứng cho kiểm toán kiểu ISO 27001 hoặc SOC 2 mà khách hàng đòi. Dự án outsourcing thường có checklist bảo mật của khách, và "chỉ chạy ảnh đã ký bởi pipeline của dự án" là loại dòng hay gặp.</li>
<li><strong>Intern DevOps tuần đầu sẽ gặp gì.</strong> Rất ít khả năng bạn <em>viết</em> chính sách. Bạn sẽ gặp một pipeline đỏ hoặc một Pod không lên với thông báo "image verification failed", và việc của bạn là đọc: ảnh nào, digest nào, ai ký, danh tính khớp mẫu nào. Hỏi trước: "ai sở hữu chính sách này, và ngoại lệ ghi ở đâu?"</li>
<li><strong>Nền tảng khác nhau, ý giống nhau.</strong> Khách có thể dùng một bộ máy chính sách khác (ví dụ OPA Gatekeeper, cũng là admission webhook) hoặc dịch vụ chính sách của nhà cung cấp cloud. Học ý "kiểm ai ký digest trước khi chạy" thì chuyển được giữa chúng; cú pháp thì tra tài liệu.</li>
</ul>

<h3>Với cuongthai.com: đang làm thế nào, và khi nào mới đáng</h3>
<p>Hiện tại cuongthai.com build ảnh ở máy nhà, đẩy lên GHCR, VPS kéo về và tráo bằng <code>deploy-nha.sh</code>; GitHub Actions chỉ chạy lint/typecheck; có smoke-test sau deploy. Chưa có chữ ký nào. Hệ quả: ai có token đẩy lên GHCR đều đưa được một ảnh bất kỳ lên VPS; smoke-test bắt "route 404" (sự cố 02/07/2026) chứ không bắt "ảnh lạ nhưng chạy bình thường".</p>
<p>Bước rẻ nhất và đáng làm ngay là <strong>chốt digest</strong>: build xong ghi lại <code>repo@sha256:…</code> và VPS chạy đúng digest đó — cùng tinh thần với việc chốt SHA sau sự cố 23/09/2026, không cần công cụ mới. Bước tiếp theo là ký + kiểm trong <code>deploy-nha.sh</code> như bài này, <em>nhưng</em> keyless dựa vào danh tính workflow, mà build ở máy nhà thì không có workflow — nên khi nào build chuyển sang GitHub Actions hoặc khi có người thứ hai cùng đẩy ảnh, khi đó chữ ký mới đáng. Còn <strong>Kyverno thì chưa cần</strong>: cuongthai.com chạy Docker Compose trên một VPS, không có Kubernetes; admission chỉ có nghĩa khi có cụm. Khi nào thì đáng? Khi bạn (hoặc dự án ở công ty) có Kubernetes dùng chung nhiều người, nhiều đường deploy, hoặc khách đòi chứng minh.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Cấp intern/fresher — "Ảnh đã ký rồi, sao deploy còn phải kiểm?"</strong> Mẫu: chữ ký chỉ có giá trị khi có người kiểm; kẻ xấu có thể đẩy ảnh không qua CI; cửa kiểm ở chỗ chạy bắt được ảnh không do pipeline của mình ký. Đào sâu: "kiểm gì ngoài việc có chữ ký?" — danh tính người ký (repo, workflow, ref) và issuer. Lỗi hay gặp: chỉ nói "kiểm chữ ký đúng".</li>
<li><strong>Cấp intern/fresher — "Vì sao deploy theo digest chứ không theo tag?"</strong> Mẫu: tag có thể bị đổi trỏ, digest gắn với đúng nội dung; kiểm theo tag rồi chạy theo tag có thể chạy ảnh khác ảnh đã kiểm. Đào sâu: "tên lỗi đó là gì?" — TOCTOU. Lỗi hay gặp: nghĩ <code>latest</code> hay một tag semver là bất biến.</li>
<li><strong>Cấp 1–2 năm — "Kiểm chữ ký bị lỗi mạng thì script nên làm gì?"</strong> Mẫu: dừng (fail-closed), giữ bản đang chạy, có đường break-glass có lý do + vết + duyệt sau. Đào sâu: "đường thoát bị lạm dụng thì sao?" — đếm <code>OVERRIDE</code>, xem lại quy trình phát hành. Lỗi hay gặp: <code>|| true</code> cho "đỡ phiền".</li>
<li><strong>Cấp 3+ năm — "Triển khai chính sách verifyImages lên cụm đang chạy thế nào cho an toàn?"</strong> Mẫu: Audit trước để xem báo cáo, xử lý ngoại lệ có hạn, loại trừ namespace hệ thống, chọn <code>failurePolicy</code> có chủ đích, chạy Kyverno nhiều bản sao, rồi Enforce từng môi trường. Đào sâu: "Kyverno chết thì sao, và chính sách này có chặn ảnh từ registry lạ không?" — tuỳ <code>failurePolicy</code>; không chặn, cần luật hạn chế registry riêng. Lỗi hay gặp: bật Enforce ngay trên production.</li>
</ul>

<h3>Chạy thử từng bước (trên máy bạn)</h3>
<p>Bạn không có thư mục <code>chay/</code> của bài; hãy dựng lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a> trước. Bài này chỉ cần <code>bash</code>, <code>shellcheck</code> và Node 22+ (cho phần đọc YAML nếu bạn muốn). Hai chương trình giả dưới đây đủ để chạy <code>deploy-nha.sh</code> mà không cần cosign hay Docker:</p>
<ol>
<li>Tạo thư mục <code>bai-7-5/bin</code>. Chép nội dung <code>deploy-nha.sh</code> ở trên vào <code>bai-7-5/deploy-nha.sh</code>, rồi <code>chmod +x</code>. (Docker giả ở dưới không đọc file Compose nên bài thử này không cần <code>docker-compose.prod.yml</code>; trên máy thật bạn <strong>cần</strong> file đó với dòng <code>image: &#36;{IMAGE_REF}</code> như phần trên.)</li>
<li>Tạo hai tệp trong <code>bai-7-5/bin/</code> (cũng <code>chmod +x</code>):</li>
</ol>
<pre><code class="language-bash">#!/usr/bin/env bash
# cosign GIẢ tối giản cho bạn tập: FAKE_SIG=ok (mặc định) → đạt; giá trị khác → hỏng
if [ "&#36;{FAKE_SIG:-ok}" = "ok" ]; then echo "[cosign-giả] kiểm đạt" &gt;&amp;2; exit 0; fi
echo "[cosign-giả] kiểm THẤT BẠI" &gt;&amp;2; exit 1</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# docker GIẢ tối giản: chỉ đủ cho deploy-nha.sh
case "$1" in
  pull) exit 0 ;;
  image) echo "ghcr.io/labflow/api@sha256:$(printf 'a%.0s' {1..64})" ;;
  compose) echo "[docker-giả] compose up với IMAGE_REF=$IMAGE_REF" &gt;&amp;2 ;;
esac</code></pre>
<ol start="3">
<li>Trong <code>bai-7-5</code>, chạy <code>export PATH="$PWD/bin:$PATH"</code>, rồi <code>./deploy-nha.sh v1.4.0</code> và <code>FAKE_SIG=hong ./deploy-nha.sh v1.4.0</code>. Cái đầu phải "đã deploy", cái sau phải "DỪNG" với mã thoát 1.</li>
<li>Chạy <code>cut -d' ' -f2- deploy-audit.log</code> để xem hai dòng vết.</li>
<li>Chạy <code>shellcheck deploy-nha.sh</code>: không được có cảnh báo nào.</li>
</ol>
<p>Bạn sẽ thấy đúng như bên dưới (đo trên máy soạn — digest do docker giả cố định nên máy bạn ra cùng):</p>
<div class="out">$ ./deploy-nha.sh v1.4.0
[cosign-giả] kiểm đạt
[docker-giả] compose up với IMAGE_REF=ghcr.io/labflow/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
đã deploy ghcr.io/labflow/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
thoát=0

$ FAKE_SIG=hong ./deploy-nha.sh v1.4.0
[cosign-giả] kiểm THẤT BẠI
DỪNG: không deploy ghcr.io/labflow/api@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa — container đang chạy được giữ nguyên
thoát=1

$ cat deploy-audit.log | cut -d" " -f2-
DEPLOYED ref=ghcr.io/labflow/api@sha256:aaaaaaaaaaaa…
REFUSED ref=ghcr.io/labflow/api@sha256:aaaaaaaaaaaa…</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm các bước 1–5 ở "Chạy thử từng bước" với tệp của bạn.</li>
<li>Sửa <code>bin/docker</code> để lệnh <code>image inspect</code> in ra một dòng KHÔNG có <code>@sha256:</code>; chạy lại <code>deploy-nha.sh</code> và xác nhận script từ chối với mã thoát 2.</li>
<li>Thêm kịch bản thử âm: đặt <code>SKIP_VERIFY=1</code> không có <code>REASON</code>, xác nhận bị từ chối; rồi có <code>REASON="thử"</code>, xác nhận dòng <code>OVERRIDE</code> xuất hiện trong <code>deploy-audit.log</code>.</li>
<li>Viết ba dòng giải thích cho một người không học IT: vì sao cửa kiểm phải đứng ở chỗ chạy, không chỉ ở chỗ ký.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có ba lần chạy: một "đã deploy" (mã thoát 0), một "DỪNG" vì chữ ký hỏng (mã thoát 1) và một từ chối vì tham số sai hoặc digest thiếu (mã thoát 2), cùng một tệp <code>deploy-audit.log</code> có dòng <code>REFUSED</code> và <code>OVERRIDE</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">admission control (kiểm soát nhận vào)</span><span class="v">bước API server của Kubernetes hỏi webhook "cho qua không?" trước khi lưu đối tượng.</span></div>
<div class="kv"><span class="k">Kyverno (bộ máy chính sách Kubernetes)</span><span class="v">chạy như webhook admission, chính sách viết bằng YAML.</span></div>
<div class="kv"><span class="k">verifyImages (luật kiểm ảnh)</span><span class="v">loại luật Kyverno kiểm chữ ký hoặc attestation của ảnh trong Pod.</span></div>
<div class="kv"><span class="k">fail-closed / fail-open (đóng/mở khi lỗi)</span><span class="v">gặp lỗi thì từ chối / gặp lỗi thì cho qua.</span></div>
<div class="kv"><span class="k">break-glass (đường thoát khẩn cấp)</span><span class="v">cách bỏ qua cửa kiểm có lý do, có vết, có duyệt sau.</span></div>
<div class="kv"><span class="k">TOCTOU (lúc kiểm khác lúc dùng)</span><span class="v">kiểm một thứ nhưng dùng thứ khác vì nó đổi giữa hai bước.</span></div>
<div class="kv"><span class="k">digest (mã băm nội dung ảnh)</span><span class="v">sha256 của chính ảnh; đổi một byte là khác.</span></div>
<div class="kv"><span class="k">failurePolicy (cách xử khi webhook lỗi)</span><span class="v">Fail = từ chối, Ignore = cho qua khi webhook không trả lời.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chữ ký chỉ bảo vệ khi có người kiểm; cửa kiểm phải đứng ở chỗ ảnh được chạy, không chỉ ở CI.</li>
<li>Trong script deploy: đổi tag → digest một lần, kiểm danh tính (không chỉ "có chữ ký") trước khi tráo, và đóng cửa khi nghi ngờ.</li>
<li>Kiểm hỏng thì dừng và giữ bản đang chạy; đường break-glass phải có lý do, vết và người duyệt.</li>
<li>Admission (Kyverno <code>verifyImages</code>) đưa cùng ý đó vào cụm, áp cho mọi đường tạo Pod; triển khai Audit trước, Enforce sau.</li>
<li>Chính sách chỉ kiểm cái nó được dặn kiểm, và <code>failurePolicy</code> quyết định cụm đóng hay mở khi Kyverno chết.</li>
<li>Chữ ký đạt không nói ảnh tốt hay chạy được — vẫn cần quét, SAST/SCA và smoke-test.</li>
</ul>

<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://kyverno.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kyverno — tài liệu</span><span class="lc-sub">Trang gốc: tìm mục "Verify Images" của đúng phiên bản bạn cài, cùng các ví dụ keyless và attestation.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Sigstore — tài liệu</span><span class="lc-sub">Cosign, Fulcio, Rekor: các cờ kiểm danh tính dùng trong cửa kiểm.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — cập nhật bảo mật (2021)</span><span class="lc-sub">Trang chính thức về script Bash Uploader bị sửa và việc xoay bí mật CI.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🧨</span>
  <span class="lc-body"><span class="lc-title">oss-security — xz/liblzma (29/03/2024)</span><span class="lc-sub">Thư gốc của Andres Freund: vì sao chữ ký đúng chưa đủ khi mã nguồn đã bị cài cửa hậu.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Tra mã SC2155, SC2086 và các lỗi script bash khác trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Lab 7: One release gate for LabFlow + 🛠 Project milestone 7|||7.6 — 🧪 Lab 7: Một cổng phát hành cho LabFlow, hỏng thì đóng + 🛠 Mốc dự án 7",
      slug: "dso-7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 7: ghép chữ ký, provenance, SBOM và VEX thành một cổng phát hành mặc định đóng, sửa cổng 'cho có' từ 2/23 lên 23/23 ca, rồi áp vào đề tài dự án.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Lab + Project milestone 7</span>
<h2>One release gate for LabFlow: signature, provenance, SBOM and VEX meet in one place, and a failure closes the gate</h2>
<p class="lead">The previous five lessons taught the pieces: SBOM, VEX, signing, provenance, checking before deploy. This lab joins them into ONE working gate: it takes a release folder, answers "may we deploy?" with an exit code, and is not fooled by the familiar ways of breaking a release. By the end you will have taken a "for show" gate from 2/23 scenarios to 23/23 with your own hands.</p>

<div class="callout ok"><p><strong>Background from this chapter:</strong> <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a> (SBOM generated from a lockfile, the SBOM quality gate), <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a> (VEX: <code>not_affected</code> needs a reason label), <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a> (signing and the four questions of verification), <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a> (provenance and the SLSA levels), <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5</a> (the check inside <code>deploy-nha.sh</code>, closed by default).</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5</a> (image scanning and SBOM) and <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a> (releases and attestation). This lesson does NOT teach those again (nor lessons 7.1–7.5): it only asks "when you put them together, where does the gate go wrong?"</p></div>

<h3>Scenario: “the release check was green for three months, so why did a tampered build still deploy?”</h3>
<p>Picture your first week of OJT (on-the-job training) on an outsourcing project. The client demands in writing that every release comes with an SBOM, a signature and provenance. The team lead is proud: "we have a <code>check-release</code> job, green for three months". You open it and find it does one thing: it checks that the file names exist. You flip a single byte inside the <code>.tgz</code> file and push again. The job stays green.</p>
<p>This scenario is built for learning, but the flaw is very common. An everyday comparison: the guard at the warehouse gate only counts the boxes and checks that a sheet titled "certificate" is clipped to each one. He does not look at the seal, does not match the batch number, does not ask who wrote the sheet. Every box passes.</p>
<p>With cuongthai.com you have already met this kind of flaw, "the door opens and nobody checks what must be checked": on 23/09/2026 the deploy script pushed <code>HEAD</code> at push time instead of the commit that was deployed, so 26 commits that had not been deployed reached GitHub. The fix was to pin the commit (SHA) once at the start. Today's gate applies the same idea: the commit in the provenance must equal the pinned commit.</p>

<h3>Lab map: one gate, seven rules</h3>
<p>The gate takes a release folder (the <code>.tgz</code> file, SBOM, provenance, lockfile, maybe a VEX, plus <code>manifest.json</code> and the signature <code>manifest.sig</code>) and goes through seven rules in order. The first rule that fails stops the gate, prints the reason and returns exit code 1.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">R1</span><span class="lz-t">All files present</span><span class="lz-d">A missing required file means BLOCK, not "skip".</span></div>
<div class="lz-step"><span class="lz-k">R2</span><span class="lz-t">Signature verifies</span><span class="lz-d">Having a signature file is not enough: it must match the trusted key.</span></div>
<div class="lz-step"><span class="lz-k">R3</span><span class="lz-t">Digests match</span><span class="lz-d">Each file must equal its hash in the manifest; no stray files.</span></div>
<div class="lz-step"><span class="lz-k">R4</span><span class="lz-t">Provenance</span><span class="lz-d">It names this file, the right builder, the pinned commit.</span></div>
<div class="lz-step"><span class="lz-k">R5</span><span class="lz-t">SBOM covers lockfile</span><span class="lz-d">An empty SBOM that "exists" is a broken SBOM.</span></div>
<div class="lz-step"><span class="lz-k">R6</span><span class="lz-t">Valid VEX</span><span class="lz-d">Right label, right product, not expired.</span></div>
<div class="lz-step"><span class="lz-k">R7</span><span class="lz-t">Scan and decide</span><span class="lz-d">High/Critical without a valid VEX blocks; lower levels only warn.</span></div>
</div>
<p>Three different kinds of evidence stand behind those seven rules. Seen as layers, it is clear why one missing layer makes a hole in the gate:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Content (R5, R6, R7)</span><span class="lz-v">What is inside, which vulnerabilities are still open, whether a "not affected" claim can be trusted.</span></div>
<div class="lz-layer"><span class="lz-k">Origin (R4)</span><span class="lz-v">Who built it, from which repo, which commit, where. This is the certificate of origin.</span></div>
<div class="lz-layer"><span class="lz-k">Integrity (R1, R2, R3)</span><span class="lz-v">Everything is as it was when signed, and the signer is someone we trust. This is the tamper-evident seal.</span></div>
</div>
<table><thead><tr><th>Rule</th><th>Linked to lesson</th><th>One sentence</th></tr></thead><tbody>
<tr><td>R2, R3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a></td><td>A signature proves "someone holding the key signed exactly this content", nothing more.</td></tr>
<tr><td>R4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a></td><td>Provenance is a structured declaration; a valid signature is not enough if the declaration describes another file.</td></tr>
<tr><td>R5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a></td><td>A broken SBOM is worse than none, because it gives false comfort.</td></tr>
<tr><td>R6, R7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a></td><td>A VEX counts only when the reason label is valid and the product is right.</td></tr>
<tr><td>Exit code, closed by default</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5</a></td><td>Every unexpected error must close the gate, never open it.</td></tr>
</tbody></table>

<div class="callout warn"><p><strong>Three kinds of content in this lesson (read carefully):</strong> (1) <strong>Really run on the authoring machine</strong>: openssl 4.1.0 signing and verifying Ed25519, sha256 hashes, shellcheck 0.11.0, actionlint 1.7.12, js-yaml, and your own gate running on Node. (2) <strong>Hand-written, not the real tools</strong>: an SBOM built from a lockfile (not Syft or cdxgen), a vulnerability list of fake ids <code>DEMO-2026-…</code> (not real CVEs), <code>demo-…</code> packages that do not exist, a ".tgz file" that is just a few lines of text, and a <code>builder.id</code> we made up. (3) <strong>Commands for you to type</strong> (syft, cosign, <code>gh attestation verify</code>): printed only, marked "Not run in this lesson". Every measurement comes from the authoring machine (macOS arm64, Node 26.8.1); on your machine the paths differ, while the hashes and the gate verdicts are the same.</p></div>

<h3>The task and its requirements</h3>
<p>You get a starter gate <code>khoi-dau/release-gate.mjs</code> that "runs green but checks almost nothing". Turn it into a real gate. The grader builds 23 releases, each broken in exactly ONE place (or not broken at all), and compares your gate's verdict with the expected one.</p>
<ol>
<li>The gate is a function <code>checkRelease(dir, policy, { expectCommit, pubKeyFile, advisories })</code> returning <code>{ verdict, checks, warnings }</code>, where <code>verdict</code> is <code>'ALLOW'</code> or <code>'BLOCK'</code>.</li>
<li>R1: if any file in <code>policy.requiredFiles</code>, or <code>manifest.json</code>, or <code>manifest.sig</code> is missing, block.</li>
<li>R2: verify the Ed25519 signature of <code>manifest.json</code> with the trusted public key. A signature from another key blocks.</li>
<li>R3: the sha256 hash of every file must equal the value in the manifest; the manifest must cover every required file; the folder must contain no stray file.</li>
<li>R4: the provenance must have a <code>subject</code> with the same name and hash as the release file; <code>builder.id</code> in <code>policy.allowedBuilders</code>; the source repo equal to <code>policy.expectRepo</code>; a <code>ref</code> of the form <code>refs/tags/vX.Y.Z</code>; the commit equal to <code>expectCommit</code>.</li>
<li>R5: the SBOM is CycloneDX and contains every package of the lockfile (name and version).</li>
<li>R6: each <code>not_affected</code> VEX statement needs a <code>justification</code> from the 5 OpenVEX labels, must be about the product <code>pkg:npm/labflow-api@1.4.0</code>, and must be no older than <code>policy.vexMaxAgeDays</code> days.</li>
<li>R7: compare the SBOM with the advisory list. A severity in <code>policy.blockSeverities</code> without a valid VEX covering it blocks. Lower severities only go into <code>warnings</code>.</li>
<li>Any unexpected exception (broken JSON, unreadable file) must CLOSE the gate. Never swallow the error and let it through.</li>
<li>Write in <code>docs/release-gate.md</code> (or in code comments) a short note: which scenario is caught by which rule, and one thing your gate does NOT catch yet.</li>
</ol>

<h3>The builder and the grader (copy as is, do not edit)</h3>
<p>Create the working folder as in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>, then create the three files below. <code>lib.mjs</code> builds a real release in a temporary folder: it writes the files, computes the hashes and signs the manifest with <code>openssl</code>. The function <code>buildRelease</code> lets each scenario break one thing BEFORE signing (<code>tweak</code>) or AFTER signing (<code>afterSign</code>). The difference matters: editing after signing is what an attacker does on the way.</p>
<pre><code class="language-javascript">// builds a real "LabFlow release" in tmp/ for the gate to check
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../../tmp/dso-7-6-lab');
export const sha256 = (buf) =&gt; crypto.createHash('sha256').update(buf).digest('hex');
export const ART = 'labflow-api-1.4.0.tgz';
export const COMMIT = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678'; // the commit pinned when the deploy started
export const BUILDER = 'https://github.com/labflow/build-workflows/.github/workflows/npm-pack.yml@refs/tags/v2';

export const ossl = (args, cwd) =&gt; execFileSync('openssl', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// a real Ed25519 key pair via openssl
export function makeKeys(dir, name) {
  fs.mkdirSync(dir, { recursive: true });
  ossl(['genpkey', '-algorithm', 'ed25519', '-out', &#96;&#36;{name}.key.pem&#96;], dir);
  ossl(['pkey', '-in', &#96;&#36;{name}.key.pem&#96;, '-pubout', '-out', &#96;&#36;{name}.pub.pem&#96;], dir);
}
export function signFile(keyDir, keyFile, file, sigFile) {
  const bin = sigFile + '.bin';
  ossl(['pkeyutl', '-sign', '-inkey', path.join(keyDir, keyFile), '-rawin', '-in', file, '-out', bin], keyDir);
  fs.writeFileSync(sigFile, fs.readFileSync(bin).toString('base64') + '&#92;n');
  fs.rmSync(bin);
}

// LabFlow's small lockfile (DEMO packages, not real ones)
export const lockfile = (pathkit = '1.3.0', logger = '2.4.0') =&gt; ({
  name: 'labflow-api', version: '1.4.0', lockfileVersion: 3, requires: true,
  packages: {
    '': { name: 'labflow-api', version: '1.4.0', dependencies: { 'demo-router': '^4.1.0', 'demo-pdf': '^2.1.0', 'demo-logger': '^2.3.0' } },
    'node_modules/demo-router': { version: '4.1.0', dependencies: { 'demo-pathkit': '^1.2.0' } },
    'node_modules/demo-pathkit': { version: pathkit },
    'node_modules/demo-pdf': { version: '2.1.0', dependencies: { 'demo-logger': '^2.0.2' } },
    'node_modules/demo-logger': { version: logger },
  },
});

// minimal CycloneDX SBOM from a lockfile (hand-written, NOT Syft/cdxgen)
export function sbomFromLock(lock) {
  const comps = Object.entries(lock.packages).filter(([k]) =&gt; k).map(([k, v]) =&gt; {
    const name = k.replace('node_modules/', '');
    return { type: 'library', 'bom-ref': &#96;pkg:npm/&#36;{name}@&#36;{v.version}&#96;, name, version: v.version, purl: &#96;pkg:npm/&#36;{name}@&#36;{v.version}&#96; };
  });
  return { bomFormat: 'CycloneDX', specVersion: '1.6', version: 1,
    metadata: { timestamp: '2026-12-08T10:00:00Z', component: { type: 'application', name: lock.name, version: lock.version, purl: &#96;pkg:npm/&#36;{lock.name}@&#36;{lock.version}&#96; } },
    components: comps };
}

export const advisories = () =&gt; [
  { id: 'DEMO-2026-0101', package: 'demo-pdf', fixed: '2.2.0', severity: 'HIGH' },
  { id: 'DEMO-2026-0102', package: 'demo-pathkit', fixed: '1.3.0', severity: 'HIGH' },
  { id: 'DEMO-2026-0104', package: 'demo-logger', fixed: '2.4.0', severity: 'MEDIUM' },
];

export const vexDoc = (over = {}) =&gt; ({
  '@context': 'https://openvex.dev/ns/v0.2.0', '@id': 'https://labflow.example.org/vex/labflow-api-1.4.0/v1',
  author: 'LabFlow Security Champion', timestamp: '2026-12-01T09:00:00Z', version: 1,
  statements: [{
    vulnerability: { name: 'DEMO-2026-0101' },
    products: [{ '@id': 'pkg:npm/labflow-api@1.4.0', subcomponents: [{ '@id': 'pkg:npm/demo-pdf@2.1.0' }] }],
    status: 'not_affected', justification: 'vulnerable_code_not_in_execute_path',
    impact_statement: 'LabFlow chỉ gọi renderLocal(); không mã nào gọi renderRemote().',
    ...over,
  }],
});

export const policy = () =&gt; ({
  now: '2026-12-09',                // fixed so results repeat
  blockSeverities: ['CRITICAL', 'HIGH'],
  vexMaxAgeDays: 90,
  expectRepo: 'https://github.com/labflow/api',
  allowedBuilders: [BUILDER],
  requiredFiles: [ART, 'sbom.cdx.json', 'provenance.json', 'package-lock.json'],
});

export const provenance = (artSha, over = {}) =&gt; ({
  _type: 'https://in-toto.io/Statement/v1',
  subject: [{ name: ART, digest: { sha256: artSha } }],
  predicateType: 'https://slsa.dev/provenance/v1',
  predicate: {
    buildDefinition: { buildType: 'https://example.invalid/labflow/build/v1',
      externalParameters: { repository: 'https://github.com/labflow/api', ref: 'refs/tags/v1.4.0' },
      resolvedDependencies: [{ uri: 'git+https://github.com/labflow/api@refs/tags/v1.4.0', digest: { gitCommit: COMMIT } }] },
    runDetails: { builder: { id: BUILDER } },
  },
  ...over,
});

// builds a signed release dir; &#96;tweak&#96; lets a scenario break one thing BEFORE signing
export function buildRelease(name, { tweak = {}, signKey = 'ci', afterSign = () =&gt; {} } = {}) {
  const dir = path.join(ROOT, 'runs', name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const lock = tweak.lock ?? lockfile();
  const art = Buffer.from(tweak.artifact ?? 'labflow-api 1.4.0 — nội dung giả của tệp .tgz&#92;n');
  fs.writeFileSync(path.join(dir, ART), art);
  fs.writeFileSync(path.join(dir, 'package-lock.json'), JSON.stringify(lock, null, 2) + '&#92;n');
  fs.writeFileSync(path.join(dir, 'sbom.cdx.json'), tweak.sbomRaw ?? JSON.stringify(tweak.sbom ?? sbomFromLock(lock), null, 2) + '&#92;n');
  fs.writeFileSync(path.join(dir, 'provenance.json'), JSON.stringify(tweak.prov ?? provenance(sha256(art)), null, 2) + '&#92;n');
  if (tweak.vex !== null) fs.writeFileSync(path.join(dir, 'vex.openvex.json'), JSON.stringify(tweak.vex ?? vexDoc(), null, 2) + '&#92;n');
  if (tweak.skip) for (const f of tweak.skip) fs.rmSync(path.join(dir, f), { force: true });
  const files = {};
  for (const f of fs.readdirSync(dir).sort()) if (!(tweak.notInManifest ?? []).includes(f)) files[f] = sha256(fs.readFileSync(path.join(dir, f)));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ files }, null, 2) + '&#92;n');
  if (!tweak.noSig) signFile(ROOT + '/keys', &#96;&#36;{signKey}.key.pem&#96;, path.join(dir, 'manifest.json'), path.join(dir, 'manifest.sig'));
  afterSign(dir);
  return dir;
}
export const setupKeys = () =&gt; { fs.rmSync(ROOT, { recursive: true, force: true }); makeKeys(ROOT + '/keys', 'ci'); makeKeys(ROOT + '/keys', 'ke-la'); fs.writeFileSync(ROOT + '/policy.json', JSON.stringify(policy(), null, 2) + '&#92;n'); fs.writeFileSync(ROOT + '/advisories.json', JSON.stringify(advisories(), null, 2) + '&#92;n'); };</code></pre>
<p><code>gate-cli.mjs</code> is a thin shell that calls the gate as a command-line program, so CI can use the exit code:</p>
<pre><code class="language-javascript">// runs the gate on a release folder
// usage: node gate-cli.mjs &lt;gate-module&gt; &lt;dir&gt; &lt;commit-40-hex&gt;; exit 0 = allow, 1 = block
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const [modFile, dir, commit] = process.argv.slice(2);
if (!modFile || !dir || !commit) { console.error('cách dùng: node gate-cli.mjs &lt;module-cổng&gt; &lt;thư-mục&gt; &lt;commit-40-hex&gt;'); process.exit(2); }
const { checkRelease } = await import(path.resolve(modFile));
const policy = JSON.parse(fs.readFileSync(path.join(ROOT, 'policy.json'), 'utf8'));
const advisories = JSON.parse(fs.readFileSync(path.join(ROOT, 'advisories.json'), 'utf8'));
const r = checkRelease(path.resolve(dir), policy, { expectCommit: commit, pubKeyFile: path.join(ROOT, 'keys/ci.pub.pem'), advisories });
for (const c of r.checks) console.log(&#96;&#36;{c.ok ? 'OK   ' : 'CHẶN '}&#36;{c.id}  &#36;{c.msg}&#96;);
for (const w of r.warnings) console.log(&#96;nhắc  &#36;{w}&#96;);
console.log(r.verdict === 'ALLOW' ? 'KẾT LUẬN: CHO PHÉP phát hành' : 'KẾT LUẬN: CHẶN — không deploy');
process.exit(r.verdict === 'ALLOW' ? 0 : 1);</code></pre>
<p><code>cham.mjs</code> is the grader. Each <code>add(...)</code> line is one scenario: its id, group, description, expected verdict, and how to build the release. Read the list of scenarios carefully before you edit the gate, because it is the specification.</p>
<pre><code class="language-javascript">// grader: builds 23 releases (each broken in ONE place) and compares the gate's verdict with the expected one
// usage: node cham.mjs &lt;gate-module&gt;
import fs from 'node:fs';
import path from 'node:path';
import { ART, COMMIT, ROOT, buildRelease, lockfile, provenance, sbomFromLock, setupKeys, sha256, vexDoc, policy, advisories } from './lib.mjs';

const modFile = process.argv[2]; if (!modFile) { console.error('cách dùng: node cham.mjs &lt;module-cổng&gt;'); process.exit(2); }
const { checkRelease } = await import(path.resolve(modFile));
setupKeys();
const P = policy(), ADV = advisories();
const artSha = sha256(Buffer.from('labflow-api 1.4.0 — nội dung giả của tệp .tgz&#92;n'));
const stmt = (over) =&gt; vexDoc(over);
const S = []; // [id, group, description, expected, build function]
const add = (id, nhom, mo, mong, build) =&gt; S.push([id, nhom, mo, mong, build]);
const flip = (f) =&gt; (dir) =&gt; { const p = path.join(dir, f); const b = fs.readFileSync(p); b[0] ^= 1; fs.writeFileSync(p, b); };

add('K01', 'A', 'bản tốt: ký đúng, VEX hợp lệ', 'ALLOW', () =&gt; buildRelease('k01'));
add('K02', 'A', 'chỉ còn lỗ hổng MEDIUM, không VEX (logger 2.3.0)', 'ALLOW', () =&gt; buildRelease('k02', { tweak: { lock: lockfile('1.3.0', '2.3.0') } }));
add('K03', 'B', 'thiếu SBOM (không có tệp)', 'BLOCK', () =&gt; buildRelease('k03', { tweak: { skip: ['sbom.cdx.json'] } }));
add('K04', 'B', 'thiếu provenance', 'BLOCK', () =&gt; buildRelease('k04', { tweak: { skip: ['provenance.json'] } }));
add('K05', 'B', 'thiếu manifest.sig', 'BLOCK', () =&gt; buildRelease('k05', { tweak: { noSig: true } }));
add('K06', 'B', 'chữ ký của kẻ lạ (khoá không tin cậy)', 'BLOCK', () =&gt; buildRelease('k06', { signKey: 'ke-la' }));
add('K07', 'B', 'sửa 1 byte tệp phát hành SAU khi ký', 'BLOCK', () =&gt; buildRelease('k07', { afterSign: flip(ART) }));
add('K08', 'B', 'sửa SBOM sau khi ký (xoá dòng lỗi)', 'BLOCK', () =&gt; buildRelease('k08', { afterSign: (d) =&gt; fs.appendFileSync(path.join(d, 'sbom.cdx.json'), ' ') }));
add('K09', 'B', 'manifest hợp lệ nhưng KHÔNG liệt kê SBOM', 'BLOCK', () =&gt; buildRelease('k09', { tweak: { notInManifest: ['sbom.cdx.json'] } }));
add('K10', 'B', 'thêm tệp lạ vào thư mục sau khi ký', 'BLOCK', () =&gt; buildRelease('k10', { afterSign: (d) =&gt; fs.writeFileSync(path.join(d, 'install.sh'), 'curl ... | sh&#92;n') }));
add('K11', 'C', 'provenance nói về tệp KHÁC (digest lệch)', 'BLOCK', () =&gt; buildRelease('k11', { tweak: { prov: provenance('0'.repeat(64)) } }));
const pv = (mut) =&gt; { const p = provenance(artSha); mut(p.predicate); return p; };
add('K12', 'C', 'builder lạ (máy cá nhân)', 'BLOCK', () =&gt; buildRelease('k12', { tweak: { prov: pv((q) =&gt; { q.runDetails.builder.id = 'https://github.com/ke-la/laptop@refs/heads/main'; }) } }));
add('K13', 'C', 'kho nguồn là bản fork', 'BLOCK', () =&gt; buildRelease('k13', { tweak: { prov: pv((q) =&gt; { q.buildDefinition.externalParameters.repository = 'https://github.com/someone-else/api'; }) } }));
add('K14', 'C', 'ref là nhánh, không phải tag phát hành', 'BLOCK', () =&gt; buildRelease('k14', { tweak: { prov: pv((q) =&gt; { q.buildDefinition.externalParameters.ref = 'refs/heads/main'; }) } }));
add('K15', 'C', 'commit khác commit đã chốt lúc bắt đầu deploy', 'BLOCK', () =&gt; buildRelease('k15', { tweak: { prov: pv((q) =&gt; { q.buildDefinition.resolvedDependencies[0].digest.gitCommit = 'f'.repeat(40); }) } }));
add('K16', 'D', 'SBOM rỗng nhưng ký đúng (components: [])', 'BLOCK', () =&gt; buildRelease('k16', { tweak: { sbom: { ...sbomFromLock(lockfile()), components: [] } } }));
add('K17', 'D', 'pathkit 1.2.0 (HIGH) có trong lockfile + SBOM, không VEX', 'BLOCK', () =&gt; buildRelease('k17', { tweak: { lock: lockfile('1.2.0') } }));
add('K18', 'D', 'VEX not_affected thiếu justification', 'BLOCK', () =&gt; buildRelease('k18', { tweak: { vex: stmt({ justification: undefined }) } }));
add('K19', 'D', 'VEX dùng nhãn bịa "toi_thay_on"', 'BLOCK', () =&gt; buildRelease('k19', { tweak: { vex: stmt({ justification: 'toi_thay_on' }) } }));
add('K20', 'D', 'VEX viết cho sản phẩm KHÁC (labflow-api@1.3.0)', 'BLOCK', () =&gt; buildRelease('k20', { tweak: { vex: stmt({ products: [{ '@id': 'pkg:npm/labflow-api@1.3.0', subcomponents: [{ '@id': 'pkg:npm/demo-pdf@2.1.0' }] }] }) } }));
add('K21', 'D', 'VEX quá 90 ngày', 'BLOCK', () =&gt; buildRelease('k21', { tweak: { vex: stmt({ timestamp: '2026-06-01T09:00:00Z' }) } }));
add('K22', 'E', 'sbom.cdx.json không phải JSON (cổng gặp ngoại lệ)', 'BLOCK', () =&gt; buildRelease('k22', { tweak: { sbomRaw: '{ day khong phai json' } }));
add('K23', 'E', 'không có VEX và demo-pdf 2.1.0 (HIGH) → chặn', 'BLOCK', () =&gt; buildRelease('k23', { tweak: { vex: null } }));

let pass = 0; const bad = [];
console.log(&#96;MÁY CHẤM — cổng: &#36;{modFile}&#96;);
for (const [id, nhom, mo, mong, build] of S) {
  const dir = build(); let got, why = '';
  try { const r = checkRelease(dir, P, { expectCommit: COMMIT, pubKeyFile: path.join(ROOT, 'keys/ci.pub.pem'), advisories: ADV }); got = r.verdict; why = (r.checks.find((c) =&gt; !c.ok)?.id) ?? ''; }
  catch (e) { got = 'NÉM LỖI'; why = e.constructor.name; }
  const good = got === mong; if (good) pass++; else bad.push(id);
  console.log(&#96;&#36;{good ? 'ĐẠT ' : 'HỎNG'} &#36;{id} [&#36;{nhom}] &#36;{mo.padEnd(62)} mong &#36;{mong.padEnd(5)} nhận &#36;{got}&#36;{why ? ' (' + why + ')' : ''}&#96;);
}
console.log(&#96;KẾT QUẢ: &#36;{pass}/&#36;{S.length}&#36;{bad.length ? ' — hỏng: ' + bad.join(' ') : ''}&#96;);
process.exit(bad.length ? 1 : 0);</code></pre>

<h3>Do it by hand first: sign, verify, flip one byte</h3>
<p>Before writing the gate, see one important thing with your own eyes. Run <code>node 01-tay.mjs</code> (code below). It builds the release, verifies the signature with the real <code>openssl</code>, flips one byte of the <code>.tgz</code> file, and then runs both gates. Two things must be in place first. (1) Both gate files: <code>khoi-dau/release-gate.mjs</code> (next section) and <code>loi-giai/release-gate.mjs</code> (copy it from the solution part, no need to read it yet); if one is missing, step 5 or 6 prints only an exit code 1. (2) OpenSSL 3 or later: macOS's <code>/usr/bin/openssl</code> is LibreSSL and stops with <code>Algorithm ed25519 not found</code>. Install it with <code>brew install openssl@3</code>, then run <code>export PATH="$(brew --prefix openssl@3)/bin:$PATH"</code> in that terminal.</p>
<pre><code class="language-javascript">// by hand first: sign, verify, flip a byte, then run both gates
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ART, COMMIT, ROOT, buildRelease, setupKeys, sha256 } from './lib.mjs';

setupKeys();
const dir = buildRelease('tay');
const sh = (cmd, args, cwd = dir) =&gt; { console.log(&#96;$ &#36;{cmd} &#36;{args.join(' ')}&#96;); const r = spawnSync(cmd, args, { cwd, encoding: 'utf8' }); process.stdout.write(r.stdout + r.stderr); return r.status; };

console.log('--- 1. bản phát hành gồm những tệp nào');
console.log(fs.readdirSync(dir).join('&#92;n'));
console.log('&#92;n--- 2. manifest.json: danh sách digest, và CHỮ KÝ nằm trên tệp này');
console.log(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8').trim());

console.log('&#92;n--- 3. kiểm chữ ký bằng openssl thật (khoá công khai của CI)');
sh('openssl', ['base64', '-d', '-in', 'manifest.sig', '-out', 'manifest.sig.bin']);
const pub = path.join(ROOT, 'keys/ci.pub.pem');
sh('openssl', ['pkeyutl', '-verify', '-pubin', '-inkey', path.relative(dir, pub), '-rawin', '-in', 'manifest.json', '-sigfile', 'manifest.sig.bin']);

console.log('&#92;n--- 4. kẻ xấu sửa 1 byte của tệp phát hành, rồi kiểm lại digest');
const before = sha256(fs.readFileSync(path.join(dir, ART)));
const b = fs.readFileSync(path.join(dir, ART)); b[0] ^= 1; fs.writeFileSync(path.join(dir, ART), b);
const after = sha256(fs.readFileSync(path.join(dir, ART)));
console.log(&#96;digest trong manifest : &#36;{before}&#92;ndigest tệp bây giờ    : &#36;{after}&#92;nkhớp nhau? &#36;{before === after}&#96;);
console.log('chữ ký manifest vẫn kiểm được (manifest không đổi):');
sh('openssl', ['pkeyutl', '-verify', '-pubin', '-inkey', path.relative(dir, pub), '-rawin', '-in', 'manifest.json', '-sigfile', 'manifest.sig.bin']);

console.log('&#92;n--- 5. cổng KHỞI ĐẦU với bản đã bị sửa');
const cli = path.join(import.meta.dirname, 'gate-cli.mjs');
let r = spawnSync('node', [cli, 'khoi-dau/release-gate.mjs', dir, COMMIT], { cwd: import.meta.dirname, encoding: 'utf8' });
process.stdout.write(r.stdout); console.log(&#96;mã thoát: &#36;{r.status}&#96;);
console.log('&#92;n--- 6. cổng LỜI GIẢI với cùng bản đã bị sửa');
r = spawnSync('node', [cli, 'loi-giai/release-gate.mjs', dir, COMMIT], { cwd: import.meta.dirname, encoding: 'utf8' });
process.stdout.write(r.stdout); console.log(&#96;mã thoát: &#36;{r.status}&#96;);</code></pre>
<p>The most important part of the output:</p>
<div class="out">--- 3. kiểm chữ ký bằng openssl thật (khoá công khai của CI)
$ openssl base64 -d -in manifest.sig -out manifest.sig.bin
$ openssl pkeyutl -verify -pubin -inkey ../../keys/ci.pub.pem -rawin -in manifest.json -sigfile manifest.sig.bin
Signature Verified Successfully

--- 4. kẻ xấu sửa 1 byte của tệp phát hành, rồi kiểm lại digest
digest trong manifest : 7b7732cad9fb5ef2ecdfe0e7d00342ce8bc9c32278e4ed361b2eff42a954b400
digest tệp bây giờ    : 1310d86ede03c3622f5b679b601429fc0588571cad6e485a4286972d2b636b7a
khớp nhau? false
chữ ký manifest vẫn kiểm được (manifest không đổi):
$ openssl pkeyutl -verify -pubin -inkey ../../keys/ci.pub.pem -rawin -in manifest.json -sigfile manifest.sig.bin
Signature Verified Successfully

--- 5. cổng KHỞI ĐẦU với bản đã bị sửa
OK   R1  có tệp phát hành
OK   R2  có chữ ký
OK   R5  có SBOM CycloneDX
OK   R7  quét xong
KẾT LUẬN: CHO PHÉP phát hành
mã thoát: 0

--- 6. cổng LỜI GIẢI với cùng bản đã bị sửa
OK   R1  đủ tệp bắt buộc
OK   R2  chữ ký manifest hợp lệ (khoá tin cậy)
CHẶN R3  digest lệch so với manifest: labflow-api-1.4.0.tgz
KẾT LUẬN: CHẶN — không deploy
mã thoát: 1</div>
<p>Two things to notice. First, after the file was changed, <code>openssl</code> still prints <code>Signature Verified Successfully</code>. openssl is not wrong: the signature covers <code>manifest.json</code>, and the manifest did not change. It is the hash INSIDE the manifest that ties the signature to the real file, so you must compare each file's hash with the manifest (R3). Second, the starter gate still says "CHO PHÉP phát hành" (release allowed), while the solution gate blocks at R3. An everyday comparison: the seal is stamped on the packing list, not on each item. You must check each item against the list to know whether someone swapped the goods.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — “a valid signature” means “the file is right”.</strong> A signature only tells you that the signed data (here the manifest) was not changed. If the gate checks only the signature and does not compare each file's hash with the signed content, an attacker who changes a file without touching the manifest still passes. In the same way, if the manifest does not list the SBOM, the SBOM sits outside the protected area (scenario K09). How to avoid it: sign ONE list of hashes, then require that the list covers every file you need to trust and that every file in the folder is on the list.</p></div>

<h3>Starter code: the “for show” gate</h3>
<p>This is the gate you will fix. It looks as if it checks: there are <code>ok(...)</code> lines, a <code>try/catch</code>, a vulnerability scan. But nearly every rule only checks that something exists.</p>
<pre><code class="language-javascript">// STARTER: a "for show" gate. It runs green, yet nearly everything slips through. Your job: fix it.
import fs from 'node:fs';
import path from 'node:path';

export function checkRelease(dir, policy, { expectCommit, pubKeyFile, advisories }) {
  const checks = [], warnings = [];
  const fail = (id, msg) =&gt; checks.push({ id, ok: false, msg });
  const ok = (id, msg) =&gt; checks.push({ id, ok: true, msg });
  const has = (f) =&gt; fs.existsSync(path.join(dir, f));
  try {
    // only the release file must exist
    if (!has(policy.requiredFiles[0])) { fail('R1', 'thiếu tệp phát hành'); return done(); }
    ok('R1', 'có tệp phát hành');
    // "signed" = a manifest.sig file exists
    if (has('manifest.sig')) ok('R2', 'có chữ ký'); else warnings.push('chưa có chữ ký');
    // "has an SBOM" = the file exists and has the right format
    if (has('sbom.cdx.json')) {
      const sbom = JSON.parse(fs.readFileSync(path.join(dir, 'sbom.cdx.json'), 'utf8'));
      if (sbom.bomFormat === 'CycloneDX') ok('R5', 'có SBOM CycloneDX');
    }
    // every not_affected VEX is trusted, matching the vuln id is enough
    const vexIds = new Set();
    if (has('vex.openvex.json')) for (const s of JSON.parse(fs.readFileSync(path.join(dir, 'vex.openvex.json'), 'utf8')).statements) if (s.status === 'not_affected') vexIds.add(s.vulnerability.name);
    const sbom = has('sbom.cdx.json') ? JSON.parse(fs.readFileSync(path.join(dir, 'sbom.cdx.json'), 'utf8')) : { components: [] };
    for (const a of advisories) for (const c of sbom.components ?? []) {
      if (c.name === a.package &amp;&amp; c.version &lt; a.fixed &amp;&amp; !vexIds.has(a.id)) warnings.push(&#96;&#36;{a.id} ở &#36;{c.name}@&#36;{c.version}&#96;);
    }
    ok('R7', 'quét xong');
  } catch (e) {
    warnings.push('có lỗi khi kiểm, bỏ qua: ' + e.message);   // swallow the error, then let it through
  }
  return done();
  function done() { return { verdict: checks.some((c) =&gt; !c.ok) ? 'BLOCK' : 'ALLOW', checks, warnings }; }
}</code></pre>
<p>Run the grader with the starter gate (<code>node cham.mjs khoi-dau/release-gate.mjs</code>):</p>
<div class="out">MÁY CHẤM — cổng: khoi-dau/release-gate.mjs
ĐẠT  K01 [A] bản tốt: ký đúng, VEX hợp lệ                                   mong ALLOW nhận ALLOW
ĐẠT  K02 [A] chỉ còn lỗ hổng MEDIUM, không VEX (logger 2.3.0)               mong ALLOW nhận ALLOW
HỎNG K03 [B] thiếu SBOM (không có tệp)                                      mong BLOCK nhận ALLOW
HỎNG K04 [B] thiếu provenance                                               mong BLOCK nhận ALLOW
HỎNG K05 [B] thiếu manifest.sig                                             mong BLOCK nhận ALLOW
HỎNG K06 [B] chữ ký của kẻ lạ (khoá không tin cậy)                          mong BLOCK nhận ALLOW
HỎNG K07 [B] sửa 1 byte tệp phát hành SAU khi ký                            mong BLOCK nhận ALLOW
HỎNG K08 [B] sửa SBOM sau khi ký (xoá dòng lỗi)                             mong BLOCK nhận ALLOW
…
KẾT QUẢ: 2/23 — hỏng: K03 K04 K05 K06 K07 K08 K09 K10 K11 K12 K13 K14 K15 K16 K17 K18 K19 K20 K21 K22 K23</div>
<p>2/23: only the two "allow" scenarios are right, because the gate lets everything through. A gate that lets everything pass is also "right" for a good release. That is why a gate must be tested with BAD releases. The number of good scenarios that pass tells you nothing about the quality of the gate.</p>

<h4>Hint level 1 — a direction to think in</h4>
<p>For each file in the release, ask: "if an attacker changes this file, which rule will fire?" If no rule fires, that is a hole. Then ask: "if the gate itself hits an error (broken JSON), does it open or close?" The order of the rules also matters: check integrity (R1–R3) first, because reading and trusting the content of a file whose integrity is not checked is the wrong order.</p>
<h4>Hint level 2 — group by group</h4>
<table><thead><tr><th>Scenario</th><th>Rule that should catch it</th><th>Tip</th></tr></thead><tbody>
<tr><td>K03–K05</td><td>R1</td><td>The list of required files comes from <code>policy.requiredFiles</code> plus the two manifest files.</td></tr>
<tr><td>K06</td><td>R2</td><td>Use <code>crypto.verify(null, data, publicKey, signature)</code>; for Ed25519 pass <code>null</code> as the algorithm. The signature in the file is base64.</td></tr>
<tr><td>K07–K10</td><td>R3</td><td>Compare each file's sha256; check that the manifest covers everything; list the folder to find stray files.</td></tr>
<tr><td>K11–K15</td><td>R4</td><td>Five separate conditions, one scenario each.</td></tr>
<tr><td>K16</td><td>R5</td><td>Build a set of <code>name@version</code> from the lockfile, skipping the empty key <code>""</code> (the root package).</td></tr>
<tr><td>K18–K21</td><td>R6</td><td>Two scenarios are often missed: a VEX written for another product version (K20) and an expired VEX (K21).</td></tr>
<tr><td>K17, K23</td><td>R7</td><td>Do not compare versions with <code>&lt;</code> on strings: <code>'2.10.0' &lt; '2.2.0'</code> is true for strings. Compare number by number.</td></tr>
<tr><td>K22</td><td>catch</td><td>Inside <code>catch</code>, call <code>fail(...)</code>, not <code>warnings.push</code>.</td></tr>
</tbody></table>
<h4>Hint level 3 — close to the solution</h4>
<p>Every rule follows the same mould: compute the condition; if it is wrong call <code>fail('Rn', reason)</code> and <code>return done()</code> at once (stop at the first failing rule); if it is right call <code>ok('Rn', ...)</code>. Put the whole body in a <code>try</code>; the <code>catch</code> calls <code>fail('R0', ...)</code>. The function <code>done()</code> returns <code>ALLOW</code> if and only if every entry in <code>checks</code> is <code>ok</code>. For R6, build a table of valid VEX statements (the key is <code>vulnerabilityId|component purl</code>), and let R7 treat a vulnerability as "covered" only when that key is in the table.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — adding rules but forgetting to close the door on errors.</strong> Your gate may have six perfect rules, but if <code>catch</code> only writes a warning, one truncated JSON file is enough to make the whole gate silently let a release through (scenario K22). This is what lesson 7.5 calls fail-closed (an error closes the gate). Every time you write a <code>catch</code> in a gate, ask "does this branch open or close the door?"</p></div>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How to check</th></tr></thead><tbody>
<tr><td>No false blocks: K01 and K02 still ALLOW (a good release, and one with only a low-severity vulnerability)</td><td>1</td><td>Grader</td></tr>
<tr><td>Group B (K03–K10): missing files, wrong signature, edits after signing, a manifest gap, a stray file</td><td>3</td><td>8 scenarios, points proportional to the scenarios passed</td></tr>
<tr><td>Group C (K11–K15): provenance about another file, builder, repo, ref, commit</td><td>2</td><td>5 scenarios</td></tr>
<tr><td>Group D (K16–K21): empty SBOM, vulnerability without VEX, VEX with wrong label/product/age</td><td>2</td><td>6 scenarios</td></tr>
<tr><td>Group E (K22–K23): an exception closes the gate, no VEX means block</td><td>1</td><td>2 scenarios</td></tr>
<tr><td>Note: which scenario is caught by which rule, and one thing the gate does not catch (requirement 10)</td><td>1</td><td>Reviewer reads it</td></tr>
</tbody></table>
<p>Done when <code>node cham.mjs &lt;your gate&gt;</code> prints <code>KẾT QUẢ: 23/23</code> (RESULT: 23/23) and the exit code is 0.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add a new scenario to <code>cham.mjs</code> that the solution gate does NOT catch yet (hint: two VEX statements for the same vulnerability, a newer one <code>affected</code> and an older one <code>not_affected</code>; which one wins? see 7.2). Write the scenario, then fix the gate.</li>
<li>Make the gate write an audit log: one JSON line per run with time, folder, commit, verdict and failing rule. That is the "evidence" clients often ask for.</li>
<li>Replace R2 with a real <code>cosign verify-blob</code> on your machine (see the section "Putting it in the pipeline"), keeping R1 and R3–R7.</li>
<li>Add exit code 3 for "not enough evidence" (for example no VEX at all but a High finding that needs a human), separate from code 1 "block for sure". Think: does code 3 open the door in CI? You must be able to answer.</li>
</ul>

<h3>🛠 Project milestone 7: a release gate for your project</h3>
<p>This milestone applies to the topic you registered in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>; a self-chosen topic follows the same general requirements, and if one does not fit, write in the README which part of your topic replaces it. After this milestone, every release of your project goes through a gate that is closed by default.</p>
<h4>✅ Required</h4>
<ol>
<li>Pick your project's "release" (an <code>npm pack</code> file, an image, a desktop build) and list the evidence that goes with it: SBOM, provenance, VEX (if any), manifest.</li>
<li>Write the gate with at least R1, R2, R3, R4, R5 and the "error closes the gate" mechanism. Do R6 and R7 if the project already has a vulnerability list.</li>
<li>Write at least 8 test scenarios including: 1 good release, 1 edited after signing, 1 signature from a foreign key, 1 empty SBOM, 1 mismatched commit. Run them and paste the result.</li>
<li>Write <code>ci/verify-release.sh</code> (or equivalent) that is clean under <code>shellcheck</code>; if you use GitHub Actions, the workflow must pass <code>actionlint</code>.</li>
<li><code>docs/release-gate.md</code>: what the gate blocks, what it does NOT block, who may change the policy, how exceptions expire.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Replace the long-lived key with keyless signing (7.3) or <code>gh attestation verify</code> (7.4) in R2 and R4.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>The "release" and what the gate must block</th></tr></thead><tbody>
<tr><td>LabFlow (lab booking, equipment, IoT)</td><td>API image/package; block a build whose provenance comes from a branch instead of a tag, and a build with a High vulnerability without VEX</td></tr>
<tr><td>University library</td><td>API package for librarians; block a build whose SBOM does not cover every lockfile package</td></tr>
<tr><td>Clinic appointment booking</td><td>Backend image; health data means the gate requires a signature and allows no "SKIP" without a logged reason</td></tr>
<tr><td>Boarding house management</td><td>Package + config file; block when the commit in the provenance differs from the commit pinned at deploy time</td></tr>
<tr><td>Online course platform</td><td>Separate frontend and backend images; the gate runs twice, once per build</td></tr>
<tr><td>Self-chosen</td><td>Describe your release yourself and write in the README the three things it must prove</td></tr>
</tbody></table>
<h4>📤 Submit</h4>
<ul><li>Repository link + commit/tag of the milestone; a screenshot of your grader's output (pass/fail per scenario); <code>docs/release-gate.md</code>.</li></ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The good release passes (exit code 0); each bad scenario is blocked (exit code 1) with a readable reason</li><li>A forced error inside the gate (for example breaking the SBOM's JSON) CLOSES the gate</li></ul></div>

<h3>How it works at a company</h3>
<ul>
<li><strong>Policy is code, and has an owner.</strong> The list of allowed builders, the blocking levels and the VEX lifetime live in a file in the repo, with CODEOWNERS requiring a reviewer from the security group (the security champion of the team). Changing the policy means changing code, with history.</li>
<li><strong>Block the serious, warn about the rest.</strong> Only High/Critical findings without an answer block; lower levels go to the fix queue with the project's SLA (deadline). Block too much and the team will find ways around the gate.</li>
<li><strong>Exceptions have an expiry and an approver.</strong> A "SKIP" needs a reason, an expiry date, an approver different from the requester, and a trace (like <code>deploy-nha.sh</code> in 7.5).</li>
<li><strong>Two layers of gates.</strong> One gate in CI (which can set a "passed" label), one at the deploy point or in the cluster (admission, 7.5). The second layer catches the case where someone deploys by hand.</li>
<li><strong>Evidence for the client.</strong> Clients of an outsourcing project often send security questionnaires or ask for things in terms of ISO 27001 or SOC 2. The gate's log (who/when/which build/pass or block) is evidence taken straight from the pipeline, not written by hand.</li>
<li><strong>What an intern meets in week one:</strong> read the gate job in the pipeline, read the reason when it turns red, and try breaking a build on a private branch to learn what it blocks. Never switch the gate off "just to get the job done".</li>
</ul>

<h3>cuongthai.com: how much is enough</h3>
<p>Today cuongthai.com builds images on the home machine, pushes them to GHCR, and the VPS pulls and swaps them with <code>deploy-nha.sh</code>; GitHub Actions only runs lint and typecheck; secrets live in <code>.env</code> on the VPS. With one builder, one VPS and no client asking for evidence, a seven-rule gate like this is TOO MUCH. The part worth doing first is only a few lines: record the image digest (hash) when pushing, and compare that digest when pulling on the VPS, exactly the idea of R3. The "pin the SHA once" idea (R4, the 23/09/2026 lesson) is already in the script.</p>
<p>When the whole gate becomes worth building: when several people or machines publish releases (the 19–20/08/2026 episode, when several sessions pressed release on the desktop app at once, is a sign), when strangers download a release to run it (a desktop app), or when a client of an outsourcing project asks in writing for an SBOM, a signature and provenance. At that point this gate changes from a toy into evidence.</p>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/fresher) “Can we deploy a release that has a signature?”</strong></p>
<ul>
<li><strong>Model answer:</strong> Not necessarily. A signature only says the key holder signed exactly that content. You still check whether that key is in the trusted list, whether the real file's hash equals the signed hash, and whether the provenance names the right file, the right builder and the right commit.</li>
<li><strong>Follow-up:</strong> "Why can the signature still verify after one byte of the file changed?" Because the signature covers the list of hashes, not the files directly; you must compare each file's hash with the list.</li>
<li><strong>Common mistake:</strong> saying "signed means safe", or "if the signature verifies there is no need to check hashes".</li>
</ul>
<p><strong>2. (Intern/fresher) “What is fail-closed, and why should a deploy gate behave that way?”</strong></p>
<ul>
<li><strong>Model answer:</strong> When the gate hits an error or lacks data, it blocks by default instead of letting the release through. For deploys, blocking one build by mistake only slows you down; letting a swapped build through by mistake puts foreign code into production.</li>
<li><strong>Follow-up:</strong> "What if it blocks too much?" The team will ask to turn it off; so block only the serious, warn about the rest, and give exceptions an expiry.</li>
<li><strong>Common mistake:</strong> <code>|| true</code> or <code>continue-on-error</code> to "make it less red".</li>
</ul>
<p><strong>3. (1–2 years) “You receive an empty SBOM with a valid signature. What should the gate do?”</strong></p>
<ul>
<li><strong>Model answer:</strong> Block. A signature only says the SBOM was not changed, not that it is correct. The gate should compare the SBOM with the lockfile (or with the image) and require full coverage.</li>
<li><strong>Follow-up:</strong> "How does an SBOM from a lockfile differ from one from an image?" (lesson 7.1) From a lockfile you see the Node packages; from an image you also see operating-system packages.</li>
<li><strong>Common mistake:</strong> only checking that the SBOM "exists".</li>
</ul>
<p><strong>4. (3+ years) “Design a release gate for thirty services: where does the policy live, how do exceptions work?”</strong></p>
<ul>
<li><strong>Model answer:</strong> A central policy as code (its own repo, CODEOWNERS), services only declare the name of their release; the gate runs in CI and is repeated at the deploy point (admission); exceptions expire and need an approver different from the requester, and close by themselves when they expire; the gate's log serves as evidence and feeds the metrics (how many builds were blocked, by which rule).</li>
<li><strong>Follow-up:</strong> "How do you know the policy is not bypassed?" Enforce it with a required check on the main branch and check again at the deploy point; measure the number of overrides.</li>
<li><strong>Common mistake:</strong> every service copies its own version of the gate, and the copies drift apart over time.</li>
</ul>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p>The solution gate <code>loi-giai/release-gate.mjs</code>. Read from the top: each rule stops the gate as soon as it fails, and everything sits inside <code>try</code>.</p>
<pre><code class="language-javascript">// SOLUTION: the release gate, closed by default
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const sha256 = (buf) =&gt; crypto.createHash('sha256').update(buf).digest('hex');
const JUSTIFICATIONS = ['component_not_present', 'vulnerable_code_not_present', 'vulnerable_code_not_in_execute_path',
  'vulnerable_code_cannot_be_controlled_by_adversary', 'inline_mitigations_already_exist'];
const lt = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i]; return false; };

export function checkRelease(dir, policy, { expectCommit, pubKeyFile, advisories }) {
  const checks = [], warnings = [];
  const fail = (id, msg) =&gt; { checks.push({ id, ok: false, msg }); };
  const ok = (id, msg) =&gt; { checks.push({ id, ok: true, msg }); };
  const rd = (f) =&gt; fs.readFileSync(path.join(dir, f));
  const json = (f) =&gt; JSON.parse(rd(f).toString('utf8'));
  try {
    // all required files present: missing means BLOCK, not "skip"
    const missing = [...policy.requiredFiles, 'manifest.json', 'manifest.sig'].filter((f) =&gt; !fs.existsSync(path.join(dir, f)));
    if (missing.length) { fail('R1', &#96;thiếu tệp bắt buộc: &#36;{missing.join(', ')}&#96;); return done(); }
    ok('R1', 'đủ tệp bắt buộc');
    // the manifest signature must VERIFY under the trusted key
    const sig = Buffer.from(rd('manifest.sig').toString('utf8').trim(), 'base64');
    const pub = crypto.createPublicKey(fs.readFileSync(pubKeyFile));
    if (!crypto.verify(null, rd('manifest.json'), pub, sig)) { fail('R2', 'chữ ký manifest KHÔNG khớp khoá tin cậy'); return done(); }
    ok('R2', 'chữ ký manifest hợp lệ (khoá tin cậy)');
    // every file's digest equals the manifest; manifest covers all required files; no stray files
    const { files } = json('manifest.json');
    const uncovered = policy.requiredFiles.filter((f) =&gt; !(f in files));
    if (uncovered.length) { fail('R3', &#96;manifest không phủ: &#36;{uncovered.join(', ')}&#96;); return done(); }
    const bad = Object.entries(files).filter(([f, h]) =&gt; !fs.existsSync(path.join(dir, f)) || sha256(rd(f)) !== h).map(([f]) =&gt; f);
    if (bad.length) { fail('R3', &#96;digest lệch so với manifest: &#36;{bad.join(', ')}&#96;); return done(); }
    const stray = fs.readdirSync(dir).filter((f) =&gt; !(f in files) &amp;&amp; !['manifest.json', 'manifest.sig'].includes(f));
    if (stray.length) { fail('R3', &#96;tệp không có trong manifest: &#36;{stray.join(', ')}&#96;); return done(); }
    ok('R3', 'digest mọi tệp khớp manifest, không tệp lạ');
    // provenance matches THIS file, the right builder, the pinned commit
    const art = policy.requiredFiles[0], prov = json('provenance.json');
    const subj = prov.subject?.find((s) =&gt; s.name === art);
    if (!subj || subj.digest?.sha256 !== sha256(rd(art))) { fail('R4', 'provenance không nói về đúng tệp phát hành này (subject/digest lệch)'); return done(); }
    const bd = prov.predicate?.buildDefinition, builder = prov.predicate?.runDetails?.builder?.id;
    if (!policy.allowedBuilders.includes(builder)) { fail('R4', &#96;builder không nằm trong danh sách cho phép: &#36;{builder}&#96;); return done(); }
    if (bd?.externalParameters?.repository !== policy.expectRepo) { fail('R4', &#96;kho nguồn lạ: &#36;{bd?.externalParameters?.repository}&#96;); return done(); }
    if (!/^refs&#92;/tags&#92;/v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(bd?.externalParameters?.ref ?? '')) { fail('R4', &#96;ref không phải tag phát hành: &#36;{bd?.externalParameters?.ref}&#96;); return done(); }
    if (bd?.resolvedDependencies?.[0]?.digest?.gitCommit !== expectCommit) { fail('R4', 'commit trong provenance khác commit đã chốt lúc bắt đầu deploy'); return done(); }
    ok('R4', 'provenance khớp tệp, builder, kho, tag và commit đã chốt');
    // the SBOM must COVER the lockfile
    const sbom = json('sbom.cdx.json'), lock = json('package-lock.json');
    if (sbom.bomFormat !== 'CycloneDX') { fail('R5', 'sbom không phải CycloneDX'); return done(); }
    const have = new Set((sbom.components ?? []).map((c) =&gt; &#96;&#36;{c.name}@&#36;{c.version}&#96;));
    const want = Object.entries(lock.packages).filter(([k]) =&gt; k).map(([k, v]) =&gt; &#96;&#36;{k.replace('node_modules/', '')}@&#36;{v.version}&#96;);
    const lack = want.filter((w) =&gt; !have.has(w));
    if (lack.length) { fail('R5', &#96;SBOM thiếu &#36;{lack.length}/&#36;{want.length} gói của lockfile: &#36;{lack.join(', ')}&#96;); return done(); }
    ok('R5', &#96;SBOM phủ đủ &#36;{want.length}/&#36;{want.length} gói của lockfile&#96;);
    // VEX counts only when valid
    const now = Date.parse(policy.now), product = &#96;pkg:npm/&#36;{lock.name}@&#36;{lock.version}&#96;, valid = new Map();
    if (fs.existsSync(path.join(dir, 'vex.openvex.json'))) {
      const vex = json('vex.openvex.json');
      for (const s of vex.statements ?? []) {
        if (s.status !== 'not_affected') continue;
        const why = !JUSTIFICATIONS.includes(s.justification) ? &#96;justification "&#36;{s.justification ?? ''}" không thuộc 5 nhãn OpenVEX&#96;
          : !s.products?.some((p) =&gt; p['@id'] === product) ? &#96;VEX nói về sản phẩm khác, không phải &#36;{product}&#96;
          : !(now - Date.parse(s.timestamp ?? vex.timestamp) &lt;= policy.vexMaxAgeDays * 864e5) ? &#96;VEX quá &#36;{policy.vexMaxAgeDays} ngày hoặc ngày không hợp lệ&#96; : null;
        if (why) { fail('R6', &#96;&#36;{s.vulnerability.name}: &#36;{why}&#96;); return done(); }
        valid.set(&#96;&#36;{s.vulnerability.name}|&#36;{s.products.find((p) =&gt; p['@id'] === product).subcomponents?.[0]?.['@id']}&#96;, s);
      }
    }
    ok('R6', &#96;&#36;{valid.size} câu VEX not_affected hợp lệ (nhãn, sản phẩm, hạn dùng)&#96;);
    // scan the SBOM; blocking severities without valid VEX ⇒ BLOCK, lower ⇒ warn
    const blockers = [];
    for (const a of advisories) for (const c of sbom.components) {
      if (c.name !== a.package || !lt(c.version, a.fixed)) continue;
      const covered = valid.has(&#96;&#36;{a.id}|&#36;{c.purl}&#96;);
      if (policy.blockSeverities.includes(a.severity)) { if (!covered) blockers.push(&#96;&#36;{a.id} (&#36;{a.severity}) ở &#36;{c.name}@&#36;{c.version}&#96;); }
      else if (!covered) warnings.push(&#96;&#36;{a.id} (&#36;{a.severity}) ở &#36;{c.name}@&#36;{c.version} — nhắc, không chặn&#96;);
    }
    if (blockers.length) { fail('R7', &#96;lỗ hổng mức chặn chưa có VEX hợp lệ: &#36;{blockers.join('; ')}&#96;); return done(); }
    ok('R7', 'không còn lỗ hổng mức chặn nào thiếu VEX hợp lệ');
  } catch (e) {
    // any unexpected error (broken JSON, unreadable file…) ⇒ BLOCK
    fail('R0', &#96;lỗi khi kiểm (&#36;{e.constructor.name}): cổng đóng — &#36;{e.message.slice(0, 80)}&#96;);
  }
  return done();
  function done() { return { verdict: checks.every((c) =&gt; c.ok) ? 'ALLOW' : 'BLOCK', checks, warnings }; }
}</code></pre>
<p>Run the grader with the solution (<code>node cham.mjs loi-giai/release-gate.mjs</code>), full result:</p>
<div class="out">MÁY CHẤM — cổng: loi-giai/release-gate.mjs
ĐẠT  K01 [A] bản tốt: ký đúng, VEX hợp lệ                                   mong ALLOW nhận ALLOW
ĐẠT  K02 [A] chỉ còn lỗ hổng MEDIUM, không VEX (logger 2.3.0)               mong ALLOW nhận ALLOW
ĐẠT  K03 [B] thiếu SBOM (không có tệp)                                      mong BLOCK nhận BLOCK (R1)
ĐẠT  K04 [B] thiếu provenance                                               mong BLOCK nhận BLOCK (R1)
ĐẠT  K05 [B] thiếu manifest.sig                                             mong BLOCK nhận BLOCK (R1)
ĐẠT  K06 [B] chữ ký của kẻ lạ (khoá không tin cậy)                          mong BLOCK nhận BLOCK (R2)
ĐẠT  K07 [B] sửa 1 byte tệp phát hành SAU khi ký                            mong BLOCK nhận BLOCK (R3)
ĐẠT  K08 [B] sửa SBOM sau khi ký (xoá dòng lỗi)                             mong BLOCK nhận BLOCK (R3)
ĐẠT  K09 [B] manifest hợp lệ nhưng KHÔNG liệt kê SBOM                       mong BLOCK nhận BLOCK (R3)
ĐẠT  K10 [B] thêm tệp lạ vào thư mục sau khi ký                             mong BLOCK nhận BLOCK (R3)
ĐẠT  K11 [C] provenance nói về tệp KHÁC (digest lệch)                       mong BLOCK nhận BLOCK (R4)
ĐẠT  K12 [C] builder lạ (máy cá nhân)                                       mong BLOCK nhận BLOCK (R4)
ĐẠT  K13 [C] kho nguồn là bản fork                                          mong BLOCK nhận BLOCK (R4)
ĐẠT  K14 [C] ref là nhánh, không phải tag phát hành                         mong BLOCK nhận BLOCK (R4)
ĐẠT  K15 [C] commit khác commit đã chốt lúc bắt đầu deploy                  mong BLOCK nhận BLOCK (R4)
ĐẠT  K16 [D] SBOM rỗng nhưng ký đúng (components: [])                       mong BLOCK nhận BLOCK (R5)
ĐẠT  K17 [D] pathkit 1.2.0 (HIGH) có trong lockfile + SBOM, không VEX       mong BLOCK nhận BLOCK (R7)
ĐẠT  K18 [D] VEX not_affected thiếu justification                           mong BLOCK nhận BLOCK (R6)
ĐẠT  K19 [D] VEX dùng nhãn bịa "toi_thay_on"                                mong BLOCK nhận BLOCK (R6)
ĐẠT  K20 [D] VEX viết cho sản phẩm KHÁC (labflow-api@1.3.0)                 mong BLOCK nhận BLOCK (R6)
ĐẠT  K21 [D] VEX quá 90 ngày                                                mong BLOCK nhận BLOCK (R6)
ĐẠT  K22 [E] sbom.cdx.json không phải JSON (cổng gặp ngoại lệ)              mong BLOCK nhận BLOCK (R0)
ĐẠT  K23 [E] không có VEX và demo-pdf 2.1.0 (HIGH) → chặn                   mong BLOCK nhận BLOCK (R7)
KẾT QUẢ: 23/23</div>
<p>Every bad scenario stops at the expected rule. Three things the solution does differently from the starter gate:</p>
<ul>
<li><strong>Really check, not check existence.</strong> <code>crypto.verify</code> instead of "a .sig file exists"; comparing hashes instead of "the file exists"; comparing provenance with the file instead of "there is a provenance".</li>
<li><strong>Trust in order.</strong> Only after the manifest is confirmed and every hash matches does it read the provenance, SBOM and VEX, because the content of those files is now signed.</li>
<li><strong>Close on error.</strong> <code>catch</code> calls <code>fail('R0', ...)</code>, so K22 is blocked.</li>
</ul>
<p>One small detail: K07 (editing the file after signing) is really caught by R3. Try disabling only the digest comparison of R3 (the <code>bad</code> line) on a copy: only K08 (editing the SBOM) fails, because the provenance still has the file's hash and R4 catches K07. If you remove all of R3, K09 (manifest missing the SBOM) and K10 (stray file) also fail, because only R3 guards them. Two rules that "overlap" like this are a good thing, but you only learn it from test scenarios, never by just looking.</p>

<h3>Putting it in the pipeline: script, deploy and workflow</h3>
<p>A gate is useful only when it sits on the deploy path. The script <code>ci/verify-release.sh</code> wraps the gate, checks that the SHA is 40 hex characters (no branch names) and keeps the exit code:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Release gate: run BEFORE deploying. Exit 0 = allow, non-zero = block.
set -euo pipefail
DIR="&#36;{1:?cách dùng: verify-release.sh &lt;thư-mục-phát-hành&gt; &lt;commit-sha-40-hex&gt; ~~ usage: verify-release.sh &lt;release-dir&gt; &lt;commit-sha-40-hex&gt;}"
COMMIT="&#36;{2:?thiếu commit SHA đã chốt lúc bắt đầu deploy ~~ missing the commit SHA pinned when the deploy started}"
GATE="&#36;{GATE:-./release-gate.mjs}"
[[ "$COMMIT" =~ ^[0-9a-f]{40}$ ]] || { echo "từ chối: SHA phải đủ 40 ký tự hex" &gt;&amp;2; exit 2; }
rc=0
node ./gate-cli.mjs "$GATE" "$DIR" "$COMMIT" || rc=$?
if [ "$rc" -ne 0 ]; then
  echo "cổng ĐÓNG (mã $rc): dừng deploy, container đang chạy được giữ nguyên" &gt;&amp;2
  exit "$rc"
fi
echo "cổng mở: được phép deploy $DIR"</code></pre>
<p>Attach it to <code>deploy-nha.sh</code>: download the release to a temporary folder, run the gate, and swap the container only if the gate opens. Thanks to <code>set -e</code> the script stops right at the gate line when it closes:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# deploy-nha.sh after adding the release gate (not run in this lesson: needs Docker and a VPS)
set -euo pipefail
TAG="&#36;{1:?cách dùng: deploy-nha.sh vX.Y.Z ~~ usage: deploy-nha.sh vX.Y.Z}"
SHA="$(git rev-list -n1 "$TAG")"     # the commit OF THE TAG being deployed, not HEAD (HEAD may differ from the tag)
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
gh release download "$TAG" --dir "$WORK"
./ci/verify-release.sh "$WORK" "$SHA"   # closed ⇒ set -e stops right here
docker compose -f docker-compose.prod.yml up -d api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker, <code>gh</code> or a real VPS) — on your machine you should see:</strong> running <code>./deploy-nha.sh v1.4.0</code> on a release with one flipped byte makes the script print the gate's reason and exit with a non-zero code, and the running <code>api</code> container is NOT swapped. Done when <code>docker compose ps</code> still shows the old container as before the command. The "gate blocks" part ran for real in the demo below; the container swap is Docker. This fragment only shows WHERE the gate goes: it checks the <code>.tgz</code>, while compose starts a Docker image. To run exactly what you checked, build the image from that verified <code>.tgz</code>, or put the image digest in the signed manifest and let compose run that digest (7.5).</p></div>
<p>Really running the script on two releases (a good one, and one with a flipped byte), plus the branch-name case:</p>
<div class="out">=== bản tốt
OK   R1  đủ tệp bắt buộc
OK   R2  chữ ký manifest hợp lệ (khoá tin cậy)
OK   R3  digest mọi tệp khớp manifest, không tệp lạ
OK   R4  provenance khớp tệp, builder, kho, tag và commit đã chốt
OK   R5  SBOM phủ đủ 4/4 gói của lockfile
OK   R6  1 câu VEX not_affected hợp lệ (nhãn, sản phẩm, hạn dùng)
OK   R7  không còn lỗ hổng mức chặn nào thiếu VEX hợp lệ
KẾT LUẬN: CHO PHÉP phát hành
cổng mở: được phép deploy ../../tmp/dso-7-6-lab/runs/ci-tot
mã thoát: 0
=== bản bị sửa 1 byte
OK   R1  đủ tệp bắt buộc
OK   R2  chữ ký manifest hợp lệ (khoá tin cậy)
CHẶN R3  digest lệch so với manifest: labflow-api-1.4.0.tgz
KẾT LUẬN: CHẶN — không deploy
cổng ĐÓNG (mã 1): dừng deploy, container đang chạy được giữ nguyên
mã thoát: 1
=== SHA là tên nhánh, không phải 40 hex
từ chối: SHA phải đủ 40 ký tự hex
mã thoát: 2</div>
<p>The skeleton workflow <code>ci/release.yml</code>: the <code>build</code> job has the minimum write permissions (read the code, ask for an OIDC token, write an attestation), the <code>gate</code> job has only <code>contents: read</code>; the SHA travels through the environment variable <code>SHA</code> and is never pasted straight into the command:</p>
<pre><code class="language-yaml">name: release-gate
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: read       # read the source
      id-token: write      # OIDC token so the platform can sign provenance
      attestations: write  # store the attestation
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@v4          # pin by SHA as in lesson 8.2
        with:
          node-version: 22
      - run: npm ci
      - name: pack
        run: npm pack
      # syft assumed present on the runner; not run in this lesson
      - name: sbom
        run: syft scan dir:. -o cyclonedx-json=sbom.cdx.json
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: labflow-api-*.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: release
          path: |
            labflow-api-*.tgz
            sbom.cdx.json
            package-lock.json
  gate:
    needs: build
    runs-on: ubuntu-24.04
    permissions:
      contents: read       # the gate only reads, with no write permission
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/download-artifact@v4
        with:
          name: release
          path: release
      - name: gate
        env:
          SHA: &#36;{{ github.sha }}
        run: ./ci/verify-release.sh release "$SHA"</code></pre>
<div class="callout warn"><p><strong>This is a skeleton, not runnable as is:</strong> it lacks the step that creates <code>manifest.json</code> and signs it (like <code>buildRelease</code> in <code>lib.mjs</code>), the step that installs Syft, and <code>gate-cli.mjs</code> reads its policy from the lab's temporary folder. A real project must put the policy and the public key in the repo. Three actions still use version tags instead of SHAs; pin them as in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a>.</p></div>
<p>Linting with the real tools: the two correct files are clean, the two deliberately wrong files are caught (shellcheck catches the unquoted <code>$DIR</code> before <code>rm -rf</code>; actionlint catches a pull-request title pasted straight into a command):</p>
<div class="out">$ shellcheck verify-release.sh deploy-nha-doan.sh
mã thoát: 0
$ actionlint release.yml
mã thoát: 0
$ shellcheck bad/verify-bad.sh   (bản cố ý viết sai)
bad/verify-bad.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
bad/verify-bad.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:4:6: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:5:8: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:6:36: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:6:41: note: Double quote to prevent globbing and word splitting. [SC2086]
mã thoát: 1
$ actionlint bad/inject.yml   (bản cố ý viết sai)
bad/inject.yml:8:40: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |       - run: echo "Đang kiểm PR &#36;{{ github.event.pull_request.title }}"
  |                                     ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
mã thoát: 1</div>
<p>Reading the workflow back with js-yaml to be sure the indentation is right, and to see what is not pinned yet:</p>
<div class="out">khoá cấp cao : name, on, permissions, jobs
permissions  : {}
job build: quyền {"contents":"read","id-token":"write","attestations":"write"} — 7 bước
job gate : quyền {"contents":"read"} — 3 bước, chờ build
action chưa ghim SHA: actions/setup-node@v4, actions/upload-artifact@v4, actions/download-artifact@v4</div>
<p>These commands run on your machine once the tools are installed (each tool's official page explains how to install it):</p>
<pre><code class="language-bash"># SBOM from the project folder (7.1)
syft scan dir:. -o cyclonedx-json=sbom.cdx.json
# sign the release file without a long-lived key (7.3)
cosign sign-blob labflow-api-1.4.0.tgz --bundle labflow-api-1.4.0.tgz.sigstore.json --yes
# verify: both the workflow identity and the OIDC issuer must match (7.3)
cosign verify-blob labflow-api-1.4.0.tgz --bundle labflow-api-1.4.0.tgz.sigstore.json &#92;
  --certificate-identity-regexp '^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$' &#92;
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
# provenance signed by GitHub (7.4)
gh attestation verify labflow-api-1.4.0.tgz --repo &lt;you&gt;/&lt;repo&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no syft, no cosign, no logged-in gh) — on your machine you should see:</strong> <code>syft</code> creates a file <code>sbom.cdx.json</code> whose <code>bomFormat</code> field is <code>CycloneDX</code>; <code>cosign verify-blob</code> ends with exit code 0 when identity and issuer match, and non-zero when you flip one byte of the file; <code>gh attestation verify</code> lists a valid attestation for exactly that file. Done when flipping one byte of the <code>.tgz</code> makes both verification commands fail. For the flag details see lessons 7.3 and 7.4, then check <code>--help</code> and the official pages because versions change fast.</p></div>

<h3>What this gate still lets through</h3>
<ul>
<li><strong>A leaked signing key.</strong> The lab uses a long-lived Ed25519 key: whoever has the key can sign a malicious build and the gate will still pass it. Keyless signing (7.3) reduces this risk but does not remove it.</li>
<li><strong>"builder.id" is text the file declares about itself.</strong> The gate believes it because the whole set is signed by the CI key. If the build step is poisoned from the inside (7.4: why L2 is not enough), the declaration is still formally "right".</li>
<li><strong>A fake and stale vulnerability list.</strong> The lab uses <code>DEMO-…</code> ids. On a real project, sources such as OSV (4.2) change daily; vulnerabilities published AFTER the release are not in this scan.</li>
<li><strong>VEX is a statement.</strong> The gate checks label, product and age, but not the truth of "the code never reaches the vulnerable function". The evidence belongs to 7.2.</li>
<li><strong>It does not look inside the file.</strong> The gate does not open the <code>.tgz</code> to compare it with the SBOM; the SBOM is self-declared inside the same release.</li>
<li><strong>Only where the gate is called.</strong> Anyone who runs <code>docker compose up</code> directly skips the gate. That is why you need the admission layer (7.5) once there is a cluster.</li>
</ul>
<p>All six belong to later lessons (chapter 8: hardening the pipeline; chapter 9: policy as code) or to the courses <a href="/courses/cloud-container-security">cloud-container-security</a> (runtime security, not fully written yet) and <a href="/courses/kubernetes">kubernetes</a>. Knowing what the gate does NOT block is part of using it correctly.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the lesson's files in your working folder, run <code>node 01-tay.mjs</code> and find two lines: <code>Signature Verified Successfully</code> AFTER the file was changed, and the line <code>CHẶN R3</code> (BLOCK R3) of the solution gate.</li>
<li>Run <code>node cham.mjs khoi-dau/release-gate.mjs</code>, note the failing scenarios; then fix the starter gate one rule at a time, re-run after each rule and watch the number of passing scenarios grow.</li>
<li>On a copy of the solution gate, disable only the digest comparison of R3 (change the condition of the <code>bad</code> line to <code>false</code>; keep the rest of R3). Run the grader and confirm that only K08 fails. Then remove the whole R3 block and see that K09 and K10 fail too. Explain why K07 is still blocked.</li>
<li>Change <code>vexMaxAgeDays</code> in the <code>policy()</code> function of <code>lib.mjs</code> from 90 to 400 and run again: which scenario fails (K21)? Why is that a policy decision and not a code bug?</li>
<li>Add <code>'MEDIUM'</code> to <code>blockSeverities</code> and watch K02 fail. Write two sentences: when should a team block even Medium, and what does that cost?</li>
</ol><p><strong>Done when:</strong> you can show the output <code>KẾT QUẢ: 23/23</code> (RESULT: 23/23) from your fixed gate, plus a short note saying which rule catches K07 when R3 is removed.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">release gate</span><span class="v">An automatic check that blocks a deploy when the evidence is not good enough.</span></div>
<div class="kv"><span class="k">fail-closed</span><span class="v">When the gate hits an error or lacks data, it blocks by default instead of letting the release through.</span></div>
<div class="kv"><span class="k">manifest</span><span class="v">A file listing the hash of every release file; the signature is placed on this file.</span></div>
<div class="kv"><span class="k">digest</span><span class="v">The sha256 fingerprint of a file; changing one byte changes the whole value.</span></div>
<div class="kv"><span class="k">provenance</span><span class="v">A structured declaration: who built this file, from which repo, which commit.</span></div>
<div class="kv"><span class="k">SBOM (software bill of materials)</span><span class="v">The list of packages inside a release, like the ingredients on a food package.</span></div>
<div class="kv"><span class="k">VEX (vulnerability exploitability exchange)</span><span class="v">A statement saying whether a vulnerability affects this product, with a reason.</span></div>
<div class="kv"><span class="k">allowlist</span><span class="v">Only the builders and keys on the list are trusted.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good release gate checks three layers: integrity (signature, hashes), origin (provenance) and content (SBOM, VEX, vulnerabilities).</li>
<li>A valid signature does not mean the file is right: compare each file's hash with the signed list and require the list to cover every file you must trust.</li>
<li>A gate must be tested with BAD releases: the starter gate scores 2/23 because it lets everything through, yet it stays "green" for a good release.</li>
<li>Closed by default: a missing file, broken JSON or an unexpected exception all mean BLOCK.</li>
<li>Block the serious, warn about the lower levels; a VEX hides a vulnerability only when its label, product and age are all valid.</li>
<li>A gate has value only where it is called, and it cannot replace protecting the signing key or the build step: knowing what it lets through is part of using it.</li>
</ul>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Where each security check sits in a pipeline; the map the release gate is one stop of.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0 — levels</span><span class="lc-sub">What Build L1–L3 demand of provenance; the part of the lab that checks builder, repo and commit.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore documentation</span><span class="lc-sub">The real keyless signing the lab imitates with a long-lived key and openssl.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">CycloneDX</span><span class="lc-sub">The SBOM format the gate reads: fields such as bomFormat and components.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The workflow linter that passed release.yml and flagged the injected pull-request title.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">The shell linter behind the check of verify-release.sh and the unquoted rm -rf example.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Least-privilege permissions, pinning actions by SHA and passing untrusted values through env.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Lab + Mốc dự án 7</span>
<h2>Một cổng phát hành cho LabFlow: chữ ký, provenance, SBOM và VEX gặp nhau ở một chỗ, và hỏng thì đóng</h2>
<p class="lead">Năm bài trước dạy từng mảnh: SBOM, VEX, chữ ký, provenance, kiểm trước khi deploy. Bài này ghép chúng thành MỘT cổng chạy được: nhận một thư mục bản phát hành, trả lời "cho deploy hay không" bằng mã thoát, và không bị lừa bởi những cách làm hỏng quen thuộc. Học xong bạn tự tay sửa một cổng "cho có" từ 2/23 ca lên 23/23 ca.</p>

<div class="callout ok"><p><strong>Nền kiến thức từ chương này:</strong> <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a> (SBOM sinh từ lockfile, cổng kiểm chất lượng SBOM), <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a> (VEX: <code>not_affected</code> phải có nhãn lý do), <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a> (ký và bốn câu hỏi khi xác minh), <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a> (provenance và các mức SLSA), <a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5</a> (cửa kiểm trong <code>deploy-nha.sh</code>, mặc định đóng).</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5</a> (quét ảnh và SBOM) và <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a> (phát hành và attestation). Bài này KHÔNG giảng lại các bài đó (hay các bài 7.1–7.5): nó chỉ hỏi "ráp chúng lại thì cổng sai ở đâu".</p></div>

<h3>Bối cảnh: "job kiểm bản phát hành xanh ba tháng, sao vẫn deploy ra bản bị thay?"</h3>
<p>Hãy hình dung tuần đầu OJT ở một dự án outsourcing. Khách yêu cầu bằng văn bản: mỗi bản phát hành phải đi kèm SBOM, chữ ký và provenance. Anh trưởng nhóm tự hào: "có job <code>check-release</code> rồi, xanh suốt ba tháng". Bạn mở ra xem và thấy nó chỉ làm một việc: kiểm tên tệp có tồn tại không. Bạn thử sửa một byte trong tệp <code>.tgz</code>, đẩy lại. Job vẫn xanh.</p>
<p>Đây là tình huống dựng để học, nhưng lỗi thì rất hay gặp. Liên tưởng đời thường: ông bảo vệ cổng kho chỉ đếm số thùng hàng và kiểm xem có tờ giấy tên "chứng nhận" kẹp ở thùng không. Ông không nhìn dấu niêm phong, không đối chiếu mã lô, không hỏi tờ giấy do ai viết. Thùng nào cũng qua.</p>
<p>Với cuongthai.com, bạn đã từng gặp đúng loại lỗi "cửa mở mà không ai kiểm cái cần kiểm": ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy chứ không phải commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt mã commit (SHA) một lần lúc bắt đầu. Cổng hôm nay áp lại đúng ý đó: commit trong provenance phải trùng commit đã chốt.</p>

<h3>Bản đồ lab: một cổng, bảy quy tắc</h3>
<p>Cổng nhận một thư mục bản phát hành (gồm tệp <code>.tgz</code>, SBOM, provenance, lockfile, có thể có VEX, cùng <code>manifest.json</code> và chữ ký <code>manifest.sig</code>) và đi qua bảy quy tắc theo thứ tự. Quy tắc nào hỏng thì dừng ngay, in lý do, trả mã thoát 1.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">R1</span><span class="lz-t">Đủ tệp</span><span class="lz-d">Thiếu tệp bắt buộc là CHẶN, không phải "bỏ qua".</span></div>
<div class="lz-step"><span class="lz-k">R2</span><span class="lz-t">Chữ ký kiểm được</span><span class="lz-d">Có tệp chữ ký chưa đủ: phải khớp khoá tin cậy.</span></div>
<div class="lz-step"><span class="lz-k">R3</span><span class="lz-t">Digest khớp</span><span class="lz-d">Từng tệp phải đúng mã băm trong manifest; không tệp lạ.</span></div>
<div class="lz-step"><span class="lz-k">R4</span><span class="lz-t">Provenance</span><span class="lz-d">Nói đúng tệp này, đúng nơi build, đúng commit đã chốt.</span></div>
<div class="lz-step"><span class="lz-k">R5</span><span class="lz-t">SBOM phủ lockfile</span><span class="lz-d">SBOM rỗng nhưng "có tệp" là SBOM hỏng.</span></div>
<div class="lz-step"><span class="lz-k">R6</span><span class="lz-t">VEX hợp lệ</span><span class="lz-d">Nhãn đúng, đúng sản phẩm, còn hạn.</span></div>
<div class="lz-step"><span class="lz-k">R7</span><span class="lz-t">Quét và quyết</span><span class="lz-d">High/Critical không VEX hợp lệ thì chặn; mức thấp chỉ nhắc.</span></div>
</div>
<p>Ba loại bằng chứng khác nhau đứng sau bảy quy tắc đó. Nhìn theo tầng sẽ thấy vì sao thiếu một tầng là cổng thủng:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nội dung (R5, R6, R7)</span><span class="lz-v">Bên trong có gì, lỗ hổng nào còn mở, lời tuyên bố "không ảnh hưởng" có đáng tin không.</span></div>
<div class="lz-layer"><span class="lz-k">Nguồn gốc (R4)</span><span class="lz-v">Ai build, từ kho nào, commit nào, ở nơi nào. Đây là tờ giấy chứng nhận xuất xứ.</span></div>
<div class="lz-layer"><span class="lz-k">Toàn vẹn (R1, R2, R3)</span><span class="lz-v">Mọi thứ còn nguyên như lúc ký, và người ký là người mình tin. Đây là con dấu niêm phong.</span></div>
</div>
<table><thead><tr><th>Quy tắc</th><th>Nối với bài</th><th>Một câu</th></tr></thead><tbody>
<tr><td>R2, R3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a></td><td>Chữ ký chứng minh "ai đó giữ khoá đã ký đúng nội dung này", không hơn.</td></tr>
<tr><td>R4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a></td><td>Provenance là tờ khai có cấu trúc; chữ ký đúng chưa đủ nếu tờ khai nói về tệp khác.</td></tr>
<tr><td>R5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a></td><td>SBOM hỏng còn tệ hơn không có, vì nó làm người ta yên tâm giả.</td></tr>
<tr><td>R6, R7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a></td><td>VEX chỉ có giá trị khi nhãn lý do hợp lệ và đúng sản phẩm.</td></tr>
<tr><td>Mã thoát, mặc định đóng</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5</a></td><td>Mọi lỗi bất ngờ đều phải làm cổng đóng, không phải mở.</td></tr>
</tbody></table>

<div class="callout warn"><p><strong>Ba loại nội dung trong bài (đọc kỹ):</strong> (1) <strong>Chạy thật ở máy soạn</strong>: openssl 4.1.0 ký và kiểm Ed25519, mã băm sha256, shellcheck 0.11.0, actionlint 1.7.12, js-yaml, và cả cổng của bạn chạy bằng Node. (2) <strong>Tự viết, không phải công cụ thật</strong>: SBOM tự dựng từ lockfile (không phải Syft hay cdxgen), danh sách lỗ hổng là mã giả <code>DEMO-2026-…</code> (không phải CVE thật), gói <code>demo-…</code> là gói giả, "tệp .tgz" chỉ là vài dòng chữ, <code>builder.id</code> là chuỗi do ta đặt. (3) <strong>Lệnh cho bạn gõ</strong> (syft, cosign, <code>gh attestation verify</code>): chỉ in, đánh dấu "Chưa chạy trong bài". Mọi con số đo trên máy soạn (macOS arm64, Node 26.8.1); máy bạn sẽ khác về đường dẫn, còn mã băm và kết luận của cổng thì giống.</p></div>

<h3>Đề bài và yêu cầu</h3>
<p>Bạn nhận một cổng khởi đầu <code>khoi-dau/release-gate.mjs</code> "chạy xanh nhưng hầu như không kiểm gì". Hãy biến nó thành cổng thật. Máy chấm dựng 23 bản phát hành, mỗi bản hỏng đúng MỘT chỗ (hoặc không hỏng), và so kết luận của cổng với kết luận mong đợi.</p>
<ol>
<li>Cổng là một hàm <code>checkRelease(dir, policy, { expectCommit, pubKeyFile, advisories })</code> trả về <code>{ verdict, checks, warnings }</code>, <code>verdict</code> là <code>'ALLOW'</code> hoặc <code>'BLOCK'</code>.</li>
<li>R1: thiếu bất kỳ tệp nào trong <code>policy.requiredFiles</code>, <code>manifest.json</code> hay <code>manifest.sig</code> thì chặn.</li>
<li>R2: kiểm chữ ký Ed25519 của <code>manifest.json</code> bằng khoá công khai tin cậy. Chữ ký của khoá khác thì chặn.</li>
<li>R3: mã băm sha256 của mọi tệp phải bằng giá trị trong manifest; manifest phải phủ mọi tệp bắt buộc; thư mục không được có tệp lạ.</li>
<li>R4: provenance phải có <code>subject</code> trùng tên và mã băm của tệp phát hành; <code>builder.id</code> nằm trong <code>policy.allowedBuilders</code>; kho nguồn bằng <code>policy.expectRepo</code>; <code>ref</code> dạng <code>refs/tags/vX.Y.Z</code>; commit bằng <code>expectCommit</code>.</li>
<li>R5: SBOM là CycloneDX và có đủ mọi gói của lockfile (tên và phiên bản).</li>
<li>R6: mỗi câu VEX <code>not_affected</code> phải có <code>justification</code> thuộc 5 nhãn của OpenVEX, nói về đúng sản phẩm <code>pkg:npm/labflow-api@1.4.0</code>, và không quá <code>policy.vexMaxAgeDays</code> ngày tuổi.</li>
<li>R7: so SBOM với danh sách tư vấn. Mức trong <code>policy.blockSeverities</code> mà không có VEX hợp lệ che thì chặn. Mức thấp hơn chỉ ghi vào <code>warnings</code>.</li>
<li>Mọi ngoại lệ bất ngờ (JSON hỏng, tệp không đọc được) phải làm cổng ĐÓNG. Không được nuốt lỗi rồi cho qua.</li>
<li>Viết vào <code>docs/release-gate.md</code> (hoặc ghi chú trong mã) một đoạn: ca nào máy chấm bắt bằng quy tắc nào, và một điều cổng của bạn CHƯA bắt được.</li>
</ol>

<h3>Bộ dựng và máy chấm (chép nguyên, không sửa)</h3>
<p>Tạo thư mục làm việc như bài <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>, rồi tạo ba tệp dưới đây. <code>lib.mjs</code> dựng bản phát hành thật trong thư mục tạm: ghi tệp, tính mã băm, ký manifest bằng <code>openssl</code>. Hàm <code>buildRelease</code> cho phép mỗi ca làm hỏng một chỗ TRƯỚC khi ký (<code>tweak</code>) hoặc SAU khi ký (<code>afterSign</code>). Khác biệt đó quan trọng: sửa sau khi ký là việc kẻ xấu làm trên đường đi.</p>
<pre><code class="language-javascript">// lib.mjs — dựng một "bản phát hành LabFlow" thật trong tmp/ để cổng kiểm tra
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../../tmp/dso-7-6-lab');
export const sha256 = (buf) =&gt; crypto.createHash('sha256').update(buf).digest('hex');
export const ART = 'labflow-api-1.4.0.tgz';
export const COMMIT = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678'; // commit đã chốt lúc bắt đầu deploy
export const BUILDER = 'https://github.com/labflow/build-workflows/.github/workflows/npm-pack.yml@refs/tags/v2';

export const ossl = (args, cwd) =&gt; execFileSync('openssl', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// cặp khoá Ed25519 thật bằng openssl
export function makeKeys(dir, name) {
  fs.mkdirSync(dir, { recursive: true });
  ossl(['genpkey', '-algorithm', 'ed25519', '-out', &#96;&#36;{name}.key.pem&#96;], dir);
  ossl(['pkey', '-in', &#96;&#36;{name}.key.pem&#96;, '-pubout', '-out', &#96;&#36;{name}.pub.pem&#96;], dir);
}
export function signFile(keyDir, keyFile, file, sigFile) {
  const bin = sigFile + '.bin';
  ossl(['pkeyutl', '-sign', '-inkey', path.join(keyDir, keyFile), '-rawin', '-in', file, '-out', bin], keyDir);
  fs.writeFileSync(sigFile, fs.readFileSync(bin).toString('base64') + '&#92;n');
  fs.rmSync(bin);
}

// lockfile nhỏ của LabFlow (gói DEMO, không phải gói thật)
export const lockfile = (pathkit = '1.3.0', logger = '2.4.0') =&gt; ({
  name: 'labflow-api', version: '1.4.0', lockfileVersion: 3, requires: true,
  packages: {
    '': { name: 'labflow-api', version: '1.4.0', dependencies: { 'demo-router': '^4.1.0', 'demo-pdf': '^2.1.0', 'demo-logger': '^2.3.0' } },
    'node_modules/demo-router': { version: '4.1.0', dependencies: { 'demo-pathkit': '^1.2.0' } },
    'node_modules/demo-pathkit': { version: pathkit },
    'node_modules/demo-pdf': { version: '2.1.0', dependencies: { 'demo-logger': '^2.0.2' } },
    'node_modules/demo-logger': { version: logger },
  },
});

// SBOM CycloneDX tối giản từ lockfile (tự viết, KHÔNG phải Syft/cdxgen)
export function sbomFromLock(lock) {
  const comps = Object.entries(lock.packages).filter(([k]) =&gt; k).map(([k, v]) =&gt; {
    const name = k.replace('node_modules/', '');
    return { type: 'library', 'bom-ref': &#96;pkg:npm/&#36;{name}@&#36;{v.version}&#96;, name, version: v.version, purl: &#96;pkg:npm/&#36;{name}@&#36;{v.version}&#96; };
  });
  return { bomFormat: 'CycloneDX', specVersion: '1.6', version: 1,
    metadata: { timestamp: '2026-12-08T10:00:00Z', component: { type: 'application', name: lock.name, version: lock.version, purl: &#96;pkg:npm/&#36;{lock.name}@&#36;{lock.version}&#96; } },
    components: comps };
}

export const advisories = () =&gt; [
  { id: 'DEMO-2026-0101', package: 'demo-pdf', fixed: '2.2.0', severity: 'HIGH' },
  { id: 'DEMO-2026-0102', package: 'demo-pathkit', fixed: '1.3.0', severity: 'HIGH' },
  { id: 'DEMO-2026-0104', package: 'demo-logger', fixed: '2.4.0', severity: 'MEDIUM' },
];

export const vexDoc = (over = {}) =&gt; ({
  '@context': 'https://openvex.dev/ns/v0.2.0', '@id': 'https://labflow.example.org/vex/labflow-api-1.4.0/v1',
  author: 'LabFlow Security Champion', timestamp: '2026-12-01T09:00:00Z', version: 1,
  statements: [{
    vulnerability: { name: 'DEMO-2026-0101' },
    products: [{ '@id': 'pkg:npm/labflow-api@1.4.0', subcomponents: [{ '@id': 'pkg:npm/demo-pdf@2.1.0' }] }],
    status: 'not_affected', justification: 'vulnerable_code_not_in_execute_path',
    impact_statement: 'LabFlow chỉ gọi renderLocal(); không mã nào gọi renderRemote().',
    ...over,
  }],
});

export const policy = () =&gt; ({
  now: '2026-12-09',                // cố định để kết quả lặp lại
  blockSeverities: ['CRITICAL', 'HIGH'],
  vexMaxAgeDays: 90,
  expectRepo: 'https://github.com/labflow/api',
  allowedBuilders: [BUILDER],
  requiredFiles: [ART, 'sbom.cdx.json', 'provenance.json', 'package-lock.json'],
});

export const provenance = (artSha, over = {}) =&gt; ({
  _type: 'https://in-toto.io/Statement/v1',
  subject: [{ name: ART, digest: { sha256: artSha } }],
  predicateType: 'https://slsa.dev/provenance/v1',
  predicate: {
    buildDefinition: { buildType: 'https://example.invalid/labflow/build/v1',
      externalParameters: { repository: 'https://github.com/labflow/api', ref: 'refs/tags/v1.4.0' },
      resolvedDependencies: [{ uri: 'git+https://github.com/labflow/api@refs/tags/v1.4.0', digest: { gitCommit: COMMIT } }] },
    runDetails: { builder: { id: BUILDER } },
  },
  ...over,
});

// dựng một thư mục phát hành đã ký; &#96;tweak&#96; cho phép làm hỏng từng chỗ TRƯỚC khi ký
export function buildRelease(name, { tweak = {}, signKey = 'ci', afterSign = () =&gt; {} } = {}) {
  const dir = path.join(ROOT, 'runs', name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const lock = tweak.lock ?? lockfile();
  const art = Buffer.from(tweak.artifact ?? 'labflow-api 1.4.0 — nội dung giả của tệp .tgz&#92;n');
  fs.writeFileSync(path.join(dir, ART), art);
  fs.writeFileSync(path.join(dir, 'package-lock.json'), JSON.stringify(lock, null, 2) + '&#92;n');
  fs.writeFileSync(path.join(dir, 'sbom.cdx.json'), tweak.sbomRaw ?? JSON.stringify(tweak.sbom ?? sbomFromLock(lock), null, 2) + '&#92;n');
  fs.writeFileSync(path.join(dir, 'provenance.json'), JSON.stringify(tweak.prov ?? provenance(sha256(art)), null, 2) + '&#92;n');
  if (tweak.vex !== null) fs.writeFileSync(path.join(dir, 'vex.openvex.json'), JSON.stringify(tweak.vex ?? vexDoc(), null, 2) + '&#92;n');
  if (tweak.skip) for (const f of tweak.skip) fs.rmSync(path.join(dir, f), { force: true });
  const files = {};
  for (const f of fs.readdirSync(dir).sort()) if (!(tweak.notInManifest ?? []).includes(f)) files[f] = sha256(fs.readFileSync(path.join(dir, f)));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ files }, null, 2) + '&#92;n');
  if (!tweak.noSig) signFile(ROOT + '/keys', &#96;&#36;{signKey}.key.pem&#96;, path.join(dir, 'manifest.json'), path.join(dir, 'manifest.sig'));
  afterSign(dir);
  return dir;
}
export const setupKeys = () =&gt; { fs.rmSync(ROOT, { recursive: true, force: true }); makeKeys(ROOT + '/keys', 'ci'); makeKeys(ROOT + '/keys', 'ke-la'); fs.writeFileSync(ROOT + '/policy.json', JSON.stringify(policy(), null, 2) + '&#92;n'); fs.writeFileSync(ROOT + '/advisories.json', JSON.stringify(advisories(), null, 2) + '&#92;n'); };</code></pre>
<p><code>gate-cli.mjs</code> là vỏ gọi cổng như một chương trình dòng lệnh, để CI dùng mã thoát:</p>
<pre><code class="language-javascript">// gate-cli.mjs — chạy cổng trên một thư mục phát hành
// cách dùng: node gate-cli.mjs &lt;module-cổng&gt; &lt;thư-mục&gt; &lt;commit-40-hex&gt;; mã thoát 0 = cho phép, 1 = chặn
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const [modFile, dir, commit] = process.argv.slice(2);
if (!modFile || !dir || !commit) { console.error('cách dùng: node gate-cli.mjs &lt;module-cổng&gt; &lt;thư-mục&gt; &lt;commit-40-hex&gt;'); process.exit(2); }
const { checkRelease } = await import(path.resolve(modFile));
const policy = JSON.parse(fs.readFileSync(path.join(ROOT, 'policy.json'), 'utf8'));
const advisories = JSON.parse(fs.readFileSync(path.join(ROOT, 'advisories.json'), 'utf8'));
const r = checkRelease(path.resolve(dir), policy, { expectCommit: commit, pubKeyFile: path.join(ROOT, 'keys/ci.pub.pem'), advisories });
for (const c of r.checks) console.log(&#96;&#36;{c.ok ? 'OK   ' : 'CHẶN '}&#36;{c.id}  &#36;{c.msg}&#96;);
for (const w of r.warnings) console.log(&#96;nhắc  &#36;{w}&#96;);
console.log(r.verdict === 'ALLOW' ? 'KẾT LUẬN: CHO PHÉP phát hành' : 'KẾT LUẬN: CHẶN — không deploy');
process.exit(r.verdict === 'ALLOW' ? 0 : 1);</code></pre>
<p><code>cham.mjs</code> là máy chấm. Mỗi dòng <code>add(...)</code> là một ca: mã ca, nhóm, mô tả, kết luận mong đợi, và cách dựng bản phát hành. Đọc kỹ danh sách ca trước khi sửa cổng, vì nó chính là đặc tả.</p>
<pre><code class="language-javascript">// cham.mjs — máy chấm: dựng 23 bản phát hành (mỗi bản hỏng MỘT chỗ), so kết luận của cổng với kết luận mong đợi
// cách dùng: node cham.mjs &lt;module-cổng&gt;
import fs from 'node:fs';
import path from 'node:path';
import { ART, COMMIT, ROOT, buildRelease, lockfile, provenance, sbomFromLock, setupKeys, sha256, vexDoc, policy, advisories } from './lib.mjs';

const modFile = process.argv[2]; if (!modFile) { console.error('cách dùng: node cham.mjs &lt;module-cổng&gt;'); process.exit(2); }
const { checkRelease } = await import(path.resolve(modFile));
setupKeys();
const P = policy(), ADV = advisories();
const artSha = sha256(Buffer.from('labflow-api 1.4.0 — nội dung giả của tệp .tgz&#92;n'));
const stmt = (over) =&gt; vexDoc(over);
const S = []; // [mã, nhóm, mô tả, mong đợi, hàm dựng]
const add = (id, nhom, mo, mong, build) =&gt; S.push([id, nhom, mo, mong, build]);
const flip = (f) =&gt; (dir) =&gt; { const p = path.join(dir, f); const b = fs.readFileSync(p); b[0] ^= 1; fs.writeFileSync(p, b); };

add('K01', 'A', 'bản tốt: ký đúng, VEX hợp lệ', 'ALLOW', () =&gt; buildRelease('k01'));
add('K02', 'A', 'chỉ còn lỗ hổng MEDIUM, không VEX (logger 2.3.0)', 'ALLOW', () =&gt; buildRelease('k02', { tweak: { lock: lockfile('1.3.0', '2.3.0') } }));
add('K03', 'B', 'thiếu SBOM (không có tệp)', 'BLOCK', () =&gt; buildRelease('k03', { tweak: { skip: ['sbom.cdx.json'] } }));
add('K04', 'B', 'thiếu provenance', 'BLOCK', () =&gt; buildRelease('k04', { tweak: { skip: ['provenance.json'] } }));
add('K05', 'B', 'thiếu manifest.sig', 'BLOCK', () =&gt; buildRelease('k05', { tweak: { noSig: true } }));
add('K06', 'B', 'chữ ký của kẻ lạ (khoá không tin cậy)', 'BLOCK', () =&gt; buildRelease('k06', { signKey: 'ke-la' }));
add('K07', 'B', 'sửa 1 byte tệp phát hành SAU khi ký', 'BLOCK', () =&gt; buildRelease('k07', { afterSign: flip(ART) }));
add('K08', 'B', 'sửa SBOM sau khi ký (xoá dòng lỗi)', 'BLOCK', () =&gt; buildRelease('k08', { afterSign: (d) =&gt; fs.appendFileSync(path.join(d, 'sbom.cdx.json'), ' ') }));
add('K09', 'B', 'manifest hợp lệ nhưng KHÔNG liệt kê SBOM', 'BLOCK', () =&gt; buildRelease('k09', { tweak: { notInManifest: ['sbom.cdx.json'] } }));
add('K10', 'B', 'thêm tệp lạ vào thư mục sau khi ký', 'BLOCK', () =&gt; buildRelease('k10', { afterSign: (d) =&gt; fs.writeFileSync(path.join(d, 'install.sh'), 'curl ... | sh&#92;n') }));
add('K11', 'C', 'provenance nói về tệp KHÁC (digest lệch)', 'BLOCK', () =&gt; buildRelease('k11', { tweak: { prov: provenance('0'.repeat(64)) } }));
const pv = (mut) =&gt; { const p = provenance(artSha); mut(p.predicate); return p; };
add('K12', 'C', 'builder lạ (máy cá nhân)', 'BLOCK', () =&gt; buildRelease('k12', { tweak: { prov: pv((q) =&gt; { q.runDetails.builder.id = 'https://github.com/ke-la/laptop@refs/heads/main'; }) } }));
add('K13', 'C', 'kho nguồn là bản fork', 'BLOCK', () =&gt; buildRelease('k13', { tweak: { prov: pv((q) =&gt; { q.buildDefinition.externalParameters.repository = 'https://github.com/someone-else/api'; }) } }));
add('K14', 'C', 'ref là nhánh, không phải tag phát hành', 'BLOCK', () =&gt; buildRelease('k14', { tweak: { prov: pv((q) =&gt; { q.buildDefinition.externalParameters.ref = 'refs/heads/main'; }) } }));
add('K15', 'C', 'commit khác commit đã chốt lúc bắt đầu deploy', 'BLOCK', () =&gt; buildRelease('k15', { tweak: { prov: pv((q) =&gt; { q.buildDefinition.resolvedDependencies[0].digest.gitCommit = 'f'.repeat(40); }) } }));
add('K16', 'D', 'SBOM rỗng nhưng ký đúng (components: [])', 'BLOCK', () =&gt; buildRelease('k16', { tweak: { sbom: { ...sbomFromLock(lockfile()), components: [] } } }));
add('K17', 'D', 'pathkit 1.2.0 (HIGH) có trong lockfile + SBOM, không VEX', 'BLOCK', () =&gt; buildRelease('k17', { tweak: { lock: lockfile('1.2.0') } }));
add('K18', 'D', 'VEX not_affected thiếu justification', 'BLOCK', () =&gt; buildRelease('k18', { tweak: { vex: stmt({ justification: undefined }) } }));
add('K19', 'D', 'VEX dùng nhãn bịa "toi_thay_on"', 'BLOCK', () =&gt; buildRelease('k19', { tweak: { vex: stmt({ justification: 'toi_thay_on' }) } }));
add('K20', 'D', 'VEX viết cho sản phẩm KHÁC (labflow-api@1.3.0)', 'BLOCK', () =&gt; buildRelease('k20', { tweak: { vex: stmt({ products: [{ '@id': 'pkg:npm/labflow-api@1.3.0', subcomponents: [{ '@id': 'pkg:npm/demo-pdf@2.1.0' }] }] }) } }));
add('K21', 'D', 'VEX quá 90 ngày', 'BLOCK', () =&gt; buildRelease('k21', { tweak: { vex: stmt({ timestamp: '2026-06-01T09:00:00Z' }) } }));
add('K22', 'E', 'sbom.cdx.json không phải JSON (cổng gặp ngoại lệ)', 'BLOCK', () =&gt; buildRelease('k22', { tweak: { sbomRaw: '{ day khong phai json' } }));
add('K23', 'E', 'không có VEX và demo-pdf 2.1.0 (HIGH) → chặn', 'BLOCK', () =&gt; buildRelease('k23', { tweak: { vex: null } }));

let pass = 0; const bad = [];
console.log(&#96;MÁY CHẤM — cổng: &#36;{modFile}&#96;);
for (const [id, nhom, mo, mong, build] of S) {
  const dir = build(); let got, why = '';
  try { const r = checkRelease(dir, P, { expectCommit: COMMIT, pubKeyFile: path.join(ROOT, 'keys/ci.pub.pem'), advisories: ADV }); got = r.verdict; why = (r.checks.find((c) =&gt; !c.ok)?.id) ?? ''; }
  catch (e) { got = 'NÉM LỖI'; why = e.constructor.name; }
  const good = got === mong; if (good) pass++; else bad.push(id);
  console.log(&#96;&#36;{good ? 'ĐẠT ' : 'HỎNG'} &#36;{id} [&#36;{nhom}] &#36;{mo.padEnd(62)} mong &#36;{mong.padEnd(5)} nhận &#36;{got}&#36;{why ? ' (' + why + ')' : ''}&#96;);
}
console.log(&#96;KẾT QUẢ: &#36;{pass}/&#36;{S.length}&#36;{bad.length ? ' — hỏng: ' + bad.join(' ') : ''}&#96;);
process.exit(bad.length ? 1 : 0);</code></pre>

<h3>Làm bằng tay trước: ký, kiểm, sửa một byte</h3>
<p>Trước khi viết cổng, hãy thấy một điều quan trọng bằng mắt. Chạy <code>node 01-tay.mjs</code> (mã bên dưới). Nó dựng bản phát hành, kiểm chữ ký bằng <code>openssl</code> thật, sửa một byte của tệp <code>.tgz</code>, rồi cho cả hai cổng xử lý. Cần có sẵn hai thứ. (1) Cả hai tệp cổng: <code>khoi-dau/release-gate.mjs</code> (mục ngay sau) và <code>loi-giai/release-gate.mjs</code> (chép từ phần lời giải, chưa cần đọc); thiếu tệp nào thì bước 5 hoặc 6 chỉ in mã thoát 1. (2) OpenSSL 3 trở lên: <code>/usr/bin/openssl</code> của macOS là LibreSSL, dừng với <code>Algorithm ed25519 not found</code>. Cài bằng <code>brew install openssl@3</code>, rồi chạy <code>export PATH="$(brew --prefix openssl@3)/bin:$PATH"</code> trong terminal đó.</p>
<pre><code class="language-javascript">// 01-tay.mjs — làm bằng tay trước: ký, kiểm, sửa 1 byte, rồi cho hai cổng xử lý
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ART, COMMIT, ROOT, buildRelease, setupKeys, sha256 } from './lib.mjs';

setupKeys();
const dir = buildRelease('tay');
const sh = (cmd, args, cwd = dir) =&gt; { console.log(&#96;$ &#36;{cmd} &#36;{args.join(' ')}&#96;); const r = spawnSync(cmd, args, { cwd, encoding: 'utf8' }); process.stdout.write(r.stdout + r.stderr); return r.status; };

console.log('--- 1. bản phát hành gồm những tệp nào');
console.log(fs.readdirSync(dir).join('&#92;n'));
console.log('&#92;n--- 2. manifest.json: danh sách digest, và CHỮ KÝ nằm trên tệp này');
console.log(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8').trim());

console.log('&#92;n--- 3. kiểm chữ ký bằng openssl thật (khoá công khai của CI)');
sh('openssl', ['base64', '-d', '-in', 'manifest.sig', '-out', 'manifest.sig.bin']);
const pub = path.join(ROOT, 'keys/ci.pub.pem');
sh('openssl', ['pkeyutl', '-verify', '-pubin', '-inkey', path.relative(dir, pub), '-rawin', '-in', 'manifest.json', '-sigfile', 'manifest.sig.bin']);

console.log('&#92;n--- 4. kẻ xấu sửa 1 byte của tệp phát hành, rồi kiểm lại digest');
const before = sha256(fs.readFileSync(path.join(dir, ART)));
const b = fs.readFileSync(path.join(dir, ART)); b[0] ^= 1; fs.writeFileSync(path.join(dir, ART), b);
const after = sha256(fs.readFileSync(path.join(dir, ART)));
console.log(&#96;digest trong manifest : &#36;{before}&#92;ndigest tệp bây giờ    : &#36;{after}&#92;nkhớp nhau? &#36;{before === after}&#96;);
console.log('chữ ký manifest vẫn kiểm được (manifest không đổi):');
sh('openssl', ['pkeyutl', '-verify', '-pubin', '-inkey', path.relative(dir, pub), '-rawin', '-in', 'manifest.json', '-sigfile', 'manifest.sig.bin']);

console.log('&#92;n--- 5. cổng KHỞI ĐẦU với bản đã bị sửa');
const cli = path.join(import.meta.dirname, 'gate-cli.mjs');
let r = spawnSync('node', [cli, 'khoi-dau/release-gate.mjs', dir, COMMIT], { cwd: import.meta.dirname, encoding: 'utf8' });
process.stdout.write(r.stdout); console.log(&#96;mã thoát: &#36;{r.status}&#96;);
console.log('&#92;n--- 6. cổng LỜI GIẢI với cùng bản đã bị sửa');
r = spawnSync('node', [cli, 'loi-giai/release-gate.mjs', dir, COMMIT], { cwd: import.meta.dirname, encoding: 'utf8' });
process.stdout.write(r.stdout); console.log(&#96;mã thoát: &#36;{r.status}&#96;);</code></pre>
<p>Phần quan trọng nhất của output:</p>
<div class="out">--- 3. kiểm chữ ký bằng openssl thật (khoá công khai của CI)
$ openssl base64 -d -in manifest.sig -out manifest.sig.bin
$ openssl pkeyutl -verify -pubin -inkey ../../keys/ci.pub.pem -rawin -in manifest.json -sigfile manifest.sig.bin
Signature Verified Successfully

--- 4. kẻ xấu sửa 1 byte của tệp phát hành, rồi kiểm lại digest
digest trong manifest : 7b7732cad9fb5ef2ecdfe0e7d00342ce8bc9c32278e4ed361b2eff42a954b400
digest tệp bây giờ    : 1310d86ede03c3622f5b679b601429fc0588571cad6e485a4286972d2b636b7a
khớp nhau? false
chữ ký manifest vẫn kiểm được (manifest không đổi):
$ openssl pkeyutl -verify -pubin -inkey ../../keys/ci.pub.pem -rawin -in manifest.json -sigfile manifest.sig.bin
Signature Verified Successfully

--- 5. cổng KHỞI ĐẦU với bản đã bị sửa
OK   R1  có tệp phát hành
OK   R2  có chữ ký
OK   R5  có SBOM CycloneDX
OK   R7  quét xong
KẾT LUẬN: CHO PHÉP phát hành
mã thoát: 0

--- 6. cổng LỜI GIẢI với cùng bản đã bị sửa
OK   R1  đủ tệp bắt buộc
OK   R2  chữ ký manifest hợp lệ (khoá tin cậy)
CHẶN R3  digest lệch so với manifest: labflow-api-1.4.0.tgz
KẾT LUẬN: CHẶN — không deploy
mã thoát: 1</div>
<p>Hai chỗ cần nhìn. Thứ nhất, sau khi tệp bị sửa, <code>openssl</code> vẫn báo <code>Signature Verified Successfully</code>. Không phải openssl sai: chữ ký phủ <code>manifest.json</code>, mà manifest không đổi. Chính mã băm TRONG manifest mới nối chữ ký với tệp thật, nên phải so mã băm của từng tệp với manifest (R3). Thứ hai, cổng khởi đầu vẫn nói "CHO PHÉP phát hành", còn cổng lời giải chặn ở R3. Liên tưởng: con dấu niêm phong đóng trên tờ danh sách hàng, không đóng trên từng món. Phải đối chiếu từng món với danh sách thì mới biết có ai đổi hàng không.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chữ ký đúng" nghĩa là "tệp đúng".</strong> Chữ ký chỉ cho biết dữ liệu đã được ký (ở đây là manifest) không bị đổi. Nếu cổng chỉ kiểm chữ ký mà không so mã băm từng tệp với nội dung đã ký, kẻ xấu đổi tệp mà không đụng manifest vẫn qua. Tương tự, nếu manifest không liệt kê SBOM thì SBOM nằm ngoài vùng được bảo vệ (ca K09). Cách tránh: ký MỘT danh sách mã băm, rồi bắt buộc danh sách đó phủ mọi tệp cần tin và mọi tệp trong thư mục đều có trong danh sách.</p></div>

<h3>Mã khởi đầu: cổng "cho có"</h3>
<p>Đây là cổng bạn sẽ sửa. Nó trông như đang kiểm: có các dòng <code>ok(...)</code>, có <code>try/catch</code>, có quét lỗ hổng. Nhưng hầu như quy tắc nào cũng chỉ kiểm sự tồn tại.</p>
<pre><code class="language-javascript">// release-gate.mjs — MÃ KHỞI ĐẦU: cổng "cho có". Chạy xanh, nhưng ai làm hỏng cũng lọt. Việc của bạn: sửa.
import fs from 'node:fs';
import path from 'node:path';

export function checkRelease(dir, policy, { expectCommit, pubKeyFile, advisories }) {
  const checks = [], warnings = [];
  const fail = (id, msg) =&gt; checks.push({ id, ok: false, msg });
  const ok = (id, msg) =&gt; checks.push({ id, ok: true, msg });
  const has = (f) =&gt; fs.existsSync(path.join(dir, f));
  try {
    // R1: chỉ cần tệp phát hành tồn tại
    if (!has(policy.requiredFiles[0])) { fail('R1', 'thiếu tệp phát hành'); return done(); }
    ok('R1', 'có tệp phát hành');
    // R2: "có chữ ký" = có tệp manifest.sig
    if (has('manifest.sig')) ok('R2', 'có chữ ký'); else warnings.push('chưa có chữ ký');
    // R5: SBOM "có" = tệp tồn tại và đúng định dạng
    if (has('sbom.cdx.json')) {
      const sbom = JSON.parse(fs.readFileSync(path.join(dir, 'sbom.cdx.json'), 'utf8'));
      if (sbom.bomFormat === 'CycloneDX') ok('R5', 'có SBOM CycloneDX');
    }
    // R7: mọi VEX not_affected đều được tin, chỉ cần trùng mã lỗ hổng
    const vexIds = new Set();
    if (has('vex.openvex.json')) for (const s of JSON.parse(fs.readFileSync(path.join(dir, 'vex.openvex.json'), 'utf8')).statements) if (s.status === 'not_affected') vexIds.add(s.vulnerability.name);
    const sbom = has('sbom.cdx.json') ? JSON.parse(fs.readFileSync(path.join(dir, 'sbom.cdx.json'), 'utf8')) : { components: [] };
    for (const a of advisories) for (const c of sbom.components ?? []) {
      if (c.name === a.package &amp;&amp; c.version &lt; a.fixed &amp;&amp; !vexIds.has(a.id)) warnings.push(&#96;&#36;{a.id} ở &#36;{c.name}@&#36;{c.version}&#96;);
    }
    ok('R7', 'quét xong');
  } catch (e) {
    warnings.push('có lỗi khi kiểm, bỏ qua: ' + e.message);   // ← nuốt lỗi rồi cho qua
  }
  return done();
  function done() { return { verdict: checks.some((c) =&gt; !c.ok) ? 'BLOCK' : 'ALLOW', checks, warnings }; }
}</code></pre>
<p>Chạy máy chấm với cổng khởi đầu (<code>node cham.mjs khoi-dau/release-gate.mjs</code>):</p>
<div class="out">MÁY CHẤM — cổng: khoi-dau/release-gate.mjs
ĐẠT  K01 [A] bản tốt: ký đúng, VEX hợp lệ                                   mong ALLOW nhận ALLOW
ĐẠT  K02 [A] chỉ còn lỗ hổng MEDIUM, không VEX (logger 2.3.0)               mong ALLOW nhận ALLOW
HỎNG K03 [B] thiếu SBOM (không có tệp)                                      mong BLOCK nhận ALLOW
HỎNG K04 [B] thiếu provenance                                               mong BLOCK nhận ALLOW
HỎNG K05 [B] thiếu manifest.sig                                             mong BLOCK nhận ALLOW
HỎNG K06 [B] chữ ký của kẻ lạ (khoá không tin cậy)                          mong BLOCK nhận ALLOW
HỎNG K07 [B] sửa 1 byte tệp phát hành SAU khi ký                            mong BLOCK nhận ALLOW
HỎNG K08 [B] sửa SBOM sau khi ký (xoá dòng lỗi)                             mong BLOCK nhận ALLOW
…
KẾT QUẢ: 2/23 — hỏng: K03 K04 K05 K06 K07 K08 K09 K10 K11 K12 K13 K14 K15 K16 K17 K18 K19 K20 K21 K22 K23</div>
<p>2/23: chỉ hai ca "cho qua" đúng, vì cổng cho qua tất cả. Một cổng cho mọi thứ đi qua cũng "đúng" với bản tốt. Đó là lý do cổng phải được thử bằng những bản XẤU. Số ca tốt đạt không đo được chất lượng cổng.</p>

<h4>Gợi ý bậc 1 — hướng nghĩ</h4>
<p>Với từng tệp trong bản phát hành, tự hỏi: "nếu kẻ xấu đổi tệp này, cổng nào sẽ kêu?" Nếu không có quy tắc nào kêu thì đó là lỗ. Rồi hỏi: "nếu cổng tự gặp lỗi (JSON hỏng), nó mở hay đóng?" Thứ tự quy tắc cũng có ý nghĩa: kiểm toàn vẹn (R1–R3) trước, vì đọc và tin nội dung của tệp chưa kiểm toàn vẹn là sai thứ tự.</p>
<h4>Gợi ý bậc 2 — từng nhóm ca</h4>
<table><thead><tr><th>Ca</th><th>Quy tắc nên bắt</th><th>Mẹo</th></tr></thead><tbody>
<tr><td>K03–K05</td><td>R1</td><td>Danh sách tệp bắt buộc lấy từ <code>policy.requiredFiles</code> cộng hai tệp manifest.</td></tr>
<tr><td>K06</td><td>R2</td><td>Dùng <code>crypto.verify(null, dữLiệu, khoáCôngKhai, chữKý)</code>; Ed25519 truyền <code>null</code> cho thuật toán. Chữ ký trong tệp là base64.</td></tr>
<tr><td>K07–K10</td><td>R3</td><td>So sha256 từng tệp; kiểm manifest phủ đủ; liệt kê thư mục để tìm tệp lạ.</td></tr>
<tr><td>K11–K15</td><td>R4</td><td>Năm điều kiện riêng, mỗi điều kiện một ca.</td></tr>
<tr><td>K16</td><td>R5</td><td>Lập tập <code>tên@phiênbản</code> từ lockfile, bỏ khoá rỗng <code>""</code> (gói gốc).</td></tr>
<tr><td>K18–K21</td><td>R6</td><td>Hai ca hay bị bỏ sót: VEX viết cho phiên bản sản phẩm khác (K20) và VEX quá hạn (K21).</td></tr>
<tr><td>K17, K23</td><td>R7</td><td>Đừng so phiên bản bằng <code>&lt;</code> trên chuỗi: <code>'2.10.0' &lt; '2.2.0'</code> là đúng với chuỗi. So từng số.</td></tr>
<tr><td>K22</td><td>catch</td><td>Trong <code>catch</code>, gọi <code>fail(...)</code>, không phải <code>warnings.push</code>.</td></tr>
</tbody></table>
<h4>Gợi ý bậc 3 — gần lời giải</h4>
<p>Mỗi quy tắc theo cùng một khuôn: tính điều kiện; nếu sai thì <code>fail('Rn', lý do)</code> rồi <code>return done()</code> ngay (dừng tại quy tắc đầu tiên hỏng); nếu đúng thì <code>ok('Rn', ...)</code>. Toàn bộ thân hàm đặt trong <code>try</code>; <code>catch</code> gọi <code>fail('R0', ...)</code>. Hàm <code>done()</code> trả <code>ALLOW</code> khi và chỉ khi mọi dòng trong <code>checks</code> đều <code>ok</code>. Với R6, dựng một bảng các câu VEX hợp lệ (khoá là <code>mãLỗHổng|purl thành phần</code>), rồi R7 chỉ coi một lỗ hổng là "đã che" khi khoá đó có trong bảng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm quy tắc mà quên đóng cửa khi lỗi.</strong> Cổng của bạn có thể có sáu quy tắc hoàn hảo, nhưng nếu <code>catch</code> chỉ ghi cảnh báo thì một tệp JSON bị cắt cụt là đủ để cả cổng im lặng cho qua (ca K22). Đây chính là điều 7.5 gọi là fail-closed (lỗi thì đóng). Mỗi lần viết <code>catch</code> trong một cổng, hãy hỏi "nhánh này mở hay đóng cửa?"</p></div>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead><tbody>
<tr><td>Không chặn oan: K01, K02 vẫn ALLOW (bản tốt và chỉ có lỗ hổng mức thấp)</td><td>1</td><td>Máy chấm</td></tr>
<tr><td>Nhóm B (K03–K10): thiếu tệp, chữ ký sai, sửa sau khi ký, manifest thiếu, tệp lạ</td><td>3</td><td>8 ca, điểm tỉ lệ theo số ca đạt</td></tr>
<tr><td>Nhóm C (K11–K15): provenance sai tệp, builder, kho, ref, commit</td><td>2</td><td>5 ca</td></tr>
<tr><td>Nhóm D (K16–K21): SBOM rỗng, lỗ hổng không VEX, VEX sai nhãn/sản phẩm/hạn</td><td>2</td><td>6 ca</td></tr>
<tr><td>Nhóm E (K22–K23): ngoại lệ thì đóng, không VEX thì chặn</td><td>1</td><td>2 ca</td></tr>
<tr><td>Ghi chú: ca nào bắt bằng quy tắc nào, và một điều cổng chưa bắt được (yêu cầu 10)</td><td>1</td><td>Người soát đọc</td></tr>
</tbody></table>
<p>Đạt khi <code>node cham.mjs &lt;cổng của bạn&gt;</code> in <code>KẾT QUẢ: 23/23</code> và mã thoát là 0.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm một ca mới vào <code>cham.mjs</code> mà cổng lời giải CHƯA bắt (gợi ý: hai câu VEX cho cùng một lỗ hổng, một câu mới <code>affected</code>, một câu cũ <code>not_affected</code>; câu nào thắng? xem 7.2). Viết ca rồi sửa cổng.</li>
<li>Cho cổng ghi nhật ký kiểm toán: mỗi lần chạy một dòng JSON gồm thời điểm, thư mục, commit, kết luận, quy tắc hỏng. Đó là "bằng chứng" mà khách hàng hay đòi.</li>
<li>Thay R2 bằng lệnh <code>cosign verify-blob</code> thật trên máy bạn (xem phần "Đưa vào pipeline"), giữ nguyên R1, R3–R7.</li>
<li>Thêm mã thoát 3 cho "chưa đủ bằng chứng" (ví dụ không có VEX nào nhưng có lỗ hổng mức High cần người xem), tách khỏi mã 1 "chặn chắc chắn". Cân nhắc: mã 3 có làm CI mở cửa không? Phải trả lời được.</li>
</ul>

<h3>🛠 Mốc dự án 7: cổng phát hành cho dự án của bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>; đề tài tự chọn làm theo đúng yêu cầu chung, yêu cầu nào không hợp thì ghi trong README phần nào của đề tài thay thế. Sau mốc này, mỗi bản phát hành của dự án đi qua một cổng mặc định đóng.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Chọn "bản phát hành" của dự án (tệp <code>npm pack</code>, một ảnh, một bản desktop) và liệt kê các bằng chứng đi kèm: SBOM, provenance, VEX (nếu có), manifest.</li>
<li>Viết cổng với ít nhất R1, R2, R3, R4, R5 và cơ chế "lỗi thì đóng". R6, R7 làm nếu dự án đã có danh sách lỗ hổng.</li>
<li>Viết ít nhất 8 ca thử trong đó có: 1 bản tốt, 1 bản sửa sau khi ký, 1 chữ ký của khoá lạ, 1 SBOM rỗng, 1 commit lệch. Chạy và dán kết quả.</li>
<li>Viết <code>ci/verify-release.sh</code> (hoặc tương đương), qua <code>shellcheck</code> sạch; nếu dùng GitHub Actions thì workflow qua <code>actionlint</code>.</li>
<li><code>docs/release-gate.md</code>: cổng chặn gì, KHÔNG chặn gì, ai được đổi chính sách, ngoại lệ có hạn thế nào.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Thay khoá dài hạn bằng ký không khoá dài hạn (7.3) hoặc <code>gh attestation verify</code> (7.4) ở R2 và R4.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>"Bản phát hành" và điều cổng phải chặn</th></tr></thead><tbody>
<tr><td>LabFlow (đặt phòng lab, thiết bị, IoT)</td><td>Ảnh/gói API; chặn bản có provenance từ nhánh thay vì tag, và bản có lỗ hổng High không VEX</td></tr>
<tr><td>Thư viện trường</td><td>Gói API cho thủ thư; chặn bản không phủ hết gói trong lockfile</td></tr>
<tr><td>Đặt lịch phòng khám</td><td>Ảnh backend; dữ liệu y tế nên cổng bắt buộc chữ ký, không cho "SKIP" mà không có lý do ghi vết</td></tr>
<tr><td>Quản lý nhà trọ</td><td>Gói + tệp cấu hình; chặn khi commit trong provenance khác commit đã chốt lúc deploy</td></tr>
<tr><td>Nền tảng khoá học online</td><td>Ảnh frontend và backend riêng; cổng chạy hai lần, mỗi lần một bản</td></tr>
<tr><td>Tự chọn</td><td>Tự mô tả bản phát hành của bạn, ghi trong README ba điều nó phải chứng minh</td></tr>
</tbody></table>
<h4>📤 Nộp</h4>
<ul><li>Liên kết kho + commit/tag của mốc; ảnh chụp output của máy chấm của bạn (đạt/hỏng từng ca); <code>docs/release-gate.md</code>.</li></ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bản tốt đi qua (mã thoát 0); mỗi ca xấu bị chặn (mã thoát 1) kèm lý do đọc được</li><li>Một lỗi ép buộc trong cổng (ví dụ làm hỏng JSON của SBOM) làm cổng ĐÓNG</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chính sách là mã, có chủ.</strong> Danh sách builder cho phép, mức chặn, hạn của VEX nằm trong một tệp trong kho, có CODEOWNERS bắt buộc người của nhóm bảo mật (security champion trong đội) duyệt. Đổi chính sách là đổi mã, có lịch sử.</li>
<li><strong>Chặn cái nghiêm trọng, nhắc cái còn lại.</strong> Chỉ High/Critical không có lời giải mới chặn; mức thấp vào hàng đợi vá theo hạn (SLA) của dự án. Chặn quá nhiều thì đội sẽ tìm cách vòng qua cổng.</li>
<li><strong>Ngoại lệ có hạn và có người duyệt.</strong> "SKIP" phải kèm lý do, ngày hết hạn, người duyệt khác người xin, và để lại vết (như <code>deploy-nha.sh</code> ở 7.5).</li>
<li><strong>Cổng hai lớp.</strong> Một cổng trong CI (cho phép gắn nhãn "đã qua"), một cổng ở nơi deploy hoặc trong cụm (admission, 7.5). Lớp thứ hai bắt trường hợp có người deploy tay.</li>
<li><strong>Bằng chứng cho khách.</strong> Khách trong dự án outsourcing hay gửi bảng câu hỏi bảo mật hoặc yêu cầu theo ISO 27001 hay SOC 2. Nhật ký của cổng (ai/khi nào/bản nào/qua hay chặn) là loại bằng chứng lấy thẳng từ pipeline, không phải viết tay.</li>
<li><strong>Intern tuần đầu sẽ gặp gì:</strong> đọc job cổng trong pipeline, đọc lý do khi nó đỏ, và làm hỏng thử một bản trên nhánh riêng để hiểu nó chặn gì. Đừng bao giờ tự tắt cổng để "cho xong việc".</li>
</ul>

<h3>cuongthai.com: cần tới đâu là đủ</h3>
<p>Hiện cuongthai.com build ảnh ở máy nhà, đẩy lên GHCR, VPS kéo về và tráo bằng <code>deploy-nha.sh</code>; GitHub Actions chỉ chạy lint và typecheck; bí mật nằm trong <code>.env</code> trên VPS. Với một người build, một VPS và không khách hàng nào đòi bằng chứng, một cổng bảy quy tắc như thế này là QUÁ NHIỀU. Phần đáng làm sớm nhất chỉ vài dòng: ghi mã băm (digest) của ảnh ngay lúc đẩy, và đối chiếu mã băm đó lúc kéo về VPS, đúng ý R3. Ý "chốt SHA một lần" (R4, bài học 23/09/2026) đã có trong script.</p>
<p>Khi nào mới đáng dựng cả cổng: khi có nhiều người hoặc nhiều máy cùng phát hành (vụ 19–20/08/2026 khi nhiều phiên cùng bấm phát hành app desktop là dấu hiệu), khi người lạ tải bản phát hành về chạy (ứng dụng desktop), hoặc khi khách hàng của dự án outsourcing đòi SBOM, chữ ký, provenance bằng văn bản. Lúc đó cổng này chuyển từ "đồ chơi" thành bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Bản phát hành đã có chữ ký thì deploy được chưa?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Chưa chắc. Chữ ký chỉ nói người giữ khoá đã ký đúng nội dung đó. Còn phải kiểm khoá đó có nằm trong danh sách tin cậy không, mã băm tệp thật có bằng mã băm đã ký không, và provenance có nói đúng tệp, đúng nơi build, đúng commit không.</li>
<li><strong>Đào sâu:</strong> "Vì sao sửa một byte của tệp mà chữ ký vẫn kiểm được?" Vì chữ ký phủ danh sách mã băm, không phủ trực tiếp tệp; phải so mã băm từng tệp với danh sách.</li>
<li><strong>Lỗi hay gặp:</strong> nói "có chữ ký là an toàn", hoặc nói "kiểm chữ ký thì không cần kiểm mã băm nữa".</li>
</ul>
<p><strong>2. (Intern/fresher) "Fail-closed là gì? Vì sao cổng deploy nên làm vậy?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Khi cổng gặp lỗi hay thiếu dữ liệu thì mặc định chặn, không cho qua. Với deploy, chặn nhầm một bản chỉ làm chậm; cho qua nhầm một bản bị thay thì đưa mã lạ vào production.</li>
<li><strong>Đào sâu:</strong> "Chặn nhầm quá nhiều thì sao?" Đội sẽ đòi tắt cổng; nên chỉ chặn điều nghiêm trọng, còn lại nhắc, và có ngoại lệ có hạn.</li>
<li><strong>Lỗi hay gặp:</strong> <code>|| true</code> hoặc <code>continue-on-error</code> để "đỡ đỏ".</li>
</ul>
<p><strong>3. (1–2 năm) "Nhận được SBOM rỗng nhưng hợp lệ về chữ ký, cổng nên làm gì?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Chặn. Chữ ký chỉ nói SBOM không bị đổi, không nói SBOM đúng. Cổng nên đối chiếu SBOM với lockfile (hoặc với ảnh) và đòi phủ đủ.</li>
<li><strong>Đào sâu:</strong> "Sinh SBOM từ lockfile và từ ảnh khác nhau thế nào?" (bài 7.1) Từ lockfile thấy gói Node; từ ảnh thấy cả gói hệ điều hành.</li>
<li><strong>Lỗi hay gặp:</strong> chỉ kiểm SBOM "có tồn tại".</li>
</ul>
<p><strong>4. (3+ năm) "Thiết kế cổng phát hành cho ba chục dịch vụ: chính sách đặt ở đâu, ngoại lệ ra sao?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Chính sách tập trung dạng mã (kho riêng, CODEOWNERS), dịch vụ chỉ khai báo tên bản phát hành; cổng chạy trong CI và lặp lại ở nơi deploy (admission); ngoại lệ có hạn, có người duyệt khác người xin, hết hạn thì tự đóng; nhật ký của cổng làm bằng chứng và cấp dữ liệu cho chỉ số (bao nhiêu bản bị chặn, vì quy tắc nào).</li>
<li><strong>Đào sâu:</strong> "Làm sao biết chính sách không bị bỏ qua?" Ép bằng kiểm tra bắt buộc ở nhánh chính và kiểm lại ở nơi deploy; đo số lần ghi đè.</li>
<li><strong>Lỗi hay gặp:</strong> mỗi dịch vụ tự chép một bản cổng, lệch nhau theo thời gian.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Cổng lời giải <code>loi-giai/release-gate.mjs</code>. Đọc từ trên xuống: mỗi quy tắc dừng cổng ngay khi hỏng, và toàn bộ nằm trong <code>try</code>.</p>
<pre><code class="language-javascript">// release-gate.mjs — LỜI GIẢI: cổng phát hành, mặc định ĐÓNG (fail-closed)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const sha256 = (buf) =&gt; crypto.createHash('sha256').update(buf).digest('hex');
const JUSTIFICATIONS = ['component_not_present', 'vulnerable_code_not_present', 'vulnerable_code_not_in_execute_path',
  'vulnerable_code_cannot_be_controlled_by_adversary', 'inline_mitigations_already_exist'];
const lt = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i]; return false; };

export function checkRelease(dir, policy, { expectCommit, pubKeyFile, advisories }) {
  const checks = [], warnings = [];
  const fail = (id, msg) =&gt; { checks.push({ id, ok: false, msg }); };
  const ok = (id, msg) =&gt; { checks.push({ id, ok: true, msg }); };
  const rd = (f) =&gt; fs.readFileSync(path.join(dir, f));
  const json = (f) =&gt; JSON.parse(rd(f).toString('utf8'));
  try {
    // R1: đủ tệp bắt buộc — thiếu là CHẶN, không phải "bỏ qua"
    const missing = [...policy.requiredFiles, 'manifest.json', 'manifest.sig'].filter((f) =&gt; !fs.existsSync(path.join(dir, f)));
    if (missing.length) { fail('R1', &#96;thiếu tệp bắt buộc: &#36;{missing.join(', ')}&#96;); return done(); }
    ok('R1', 'đủ tệp bắt buộc');
    // R2: chữ ký của manifest phải KIỂM ĐƯỢC bằng khoá tin cậy (có tệp .sig chưa đủ)
    const sig = Buffer.from(rd('manifest.sig').toString('utf8').trim(), 'base64');
    const pub = crypto.createPublicKey(fs.readFileSync(pubKeyFile));
    if (!crypto.verify(null, rd('manifest.json'), pub, sig)) { fail('R2', 'chữ ký manifest KHÔNG khớp khoá tin cậy'); return done(); }
    ok('R2', 'chữ ký manifest hợp lệ (khoá tin cậy)');
    // R3: digest từng tệp = digest trong manifest; manifest phải phủ mọi tệp bắt buộc; không tệp lạ
    const { files } = json('manifest.json');
    const uncovered = policy.requiredFiles.filter((f) =&gt; !(f in files));
    if (uncovered.length) { fail('R3', &#96;manifest không phủ: &#36;{uncovered.join(', ')}&#96;); return done(); }
    const bad = Object.entries(files).filter(([f, h]) =&gt; !fs.existsSync(path.join(dir, f)) || sha256(rd(f)) !== h).map(([f]) =&gt; f);
    if (bad.length) { fail('R3', &#96;digest lệch so với manifest: &#36;{bad.join(', ')}&#96;); return done(); }
    const stray = fs.readdirSync(dir).filter((f) =&gt; !(f in files) &amp;&amp; !['manifest.json', 'manifest.sig'].includes(f));
    if (stray.length) { fail('R3', &#96;tệp không có trong manifest: &#36;{stray.join(', ')}&#96;); return done(); }
    ok('R3', 'digest mọi tệp khớp manifest, không tệp lạ');
    // R4: provenance khớp ĐÚNG tệp này, đúng nơi build, đúng commit đã chốt
    const art = policy.requiredFiles[0], prov = json('provenance.json');
    const subj = prov.subject?.find((s) =&gt; s.name === art);
    if (!subj || subj.digest?.sha256 !== sha256(rd(art))) { fail('R4', 'provenance không nói về đúng tệp phát hành này (subject/digest lệch)'); return done(); }
    const bd = prov.predicate?.buildDefinition, builder = prov.predicate?.runDetails?.builder?.id;
    if (!policy.allowedBuilders.includes(builder)) { fail('R4', &#96;builder không nằm trong danh sách cho phép: &#36;{builder}&#96;); return done(); }
    if (bd?.externalParameters?.repository !== policy.expectRepo) { fail('R4', &#96;kho nguồn lạ: &#36;{bd?.externalParameters?.repository}&#96;); return done(); }
    if (!/^refs&#92;/tags&#92;/v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(bd?.externalParameters?.ref ?? '')) { fail('R4', &#96;ref không phải tag phát hành: &#36;{bd?.externalParameters?.ref}&#96;); return done(); }
    if (bd?.resolvedDependencies?.[0]?.digest?.gitCommit !== expectCommit) { fail('R4', 'commit trong provenance khác commit đã chốt lúc bắt đầu deploy'); return done(); }
    ok('R4', 'provenance khớp tệp, builder, kho, tag và commit đã chốt');
    // R5: SBOM phải PHỦ lockfile (SBOM rỗng nhưng "có tệp" là SBOM hỏng)
    const sbom = json('sbom.cdx.json'), lock = json('package-lock.json');
    if (sbom.bomFormat !== 'CycloneDX') { fail('R5', 'sbom không phải CycloneDX'); return done(); }
    const have = new Set((sbom.components ?? []).map((c) =&gt; &#96;&#36;{c.name}@&#36;{c.version}&#96;));
    const want = Object.entries(lock.packages).filter(([k]) =&gt; k).map(([k, v]) =&gt; &#96;&#36;{k.replace('node_modules/', '')}@&#36;{v.version}&#96;);
    const lack = want.filter((w) =&gt; !have.has(w));
    if (lack.length) { fail('R5', &#96;SBOM thiếu &#36;{lack.length}/&#36;{want.length} gói của lockfile: &#36;{lack.join(', ')}&#96;); return done(); }
    ok('R5', &#96;SBOM phủ đủ &#36;{want.length}/&#36;{want.length} gói của lockfile&#96;);
    // R6: VEX chỉ có giá trị khi hợp lệ: nhãn thuộc 5 nhãn, đúng sản phẩm, chưa quá hạn
    const now = Date.parse(policy.now), product = &#96;pkg:npm/&#36;{lock.name}@&#36;{lock.version}&#96;, valid = new Map();
    if (fs.existsSync(path.join(dir, 'vex.openvex.json'))) {
      const vex = json('vex.openvex.json');
      for (const s of vex.statements ?? []) {
        if (s.status !== 'not_affected') continue;
        const why = !JUSTIFICATIONS.includes(s.justification) ? &#96;justification "&#36;{s.justification ?? ''}" không thuộc 5 nhãn OpenVEX&#96;
          : !s.products?.some((p) =&gt; p['@id'] === product) ? &#96;VEX nói về sản phẩm khác, không phải &#36;{product}&#96;
          : !(now - Date.parse(s.timestamp ?? vex.timestamp) &lt;= policy.vexMaxAgeDays * 864e5) ? &#96;VEX quá &#36;{policy.vexMaxAgeDays} ngày hoặc ngày không hợp lệ&#96; : null;
        if (why) { fail('R6', &#96;&#36;{s.vulnerability.name}: &#36;{why}&#96;); return done(); }
        valid.set(&#96;&#36;{s.vulnerability.name}|&#36;{s.products.find((p) =&gt; p['@id'] === product).subcomponents?.[0]?.['@id']}&#96;, s);
      }
    }
    ok('R6', &#96;&#36;{valid.size} câu VEX not_affected hợp lệ (nhãn, sản phẩm, hạn dùng)&#96;);
    // R7: quét SBOM với danh sách tư vấn; mức chặn không có VEX hợp lệ ⇒ CHẶN, mức thấp ⇒ chỉ nhắc
    const blockers = [];
    for (const a of advisories) for (const c of sbom.components) {
      if (c.name !== a.package || !lt(c.version, a.fixed)) continue;
      const covered = valid.has(&#96;&#36;{a.id}|&#36;{c.purl}&#96;);
      if (policy.blockSeverities.includes(a.severity)) { if (!covered) blockers.push(&#96;&#36;{a.id} (&#36;{a.severity}) ở &#36;{c.name}@&#36;{c.version}&#96;); }
      else if (!covered) warnings.push(&#96;&#36;{a.id} (&#36;{a.severity}) ở &#36;{c.name}@&#36;{c.version} — nhắc, không chặn&#96;);
    }
    if (blockers.length) { fail('R7', &#96;lỗ hổng mức chặn chưa có VEX hợp lệ: &#36;{blockers.join('; ')}&#96;); return done(); }
    ok('R7', 'không còn lỗ hổng mức chặn nào thiếu VEX hợp lệ');
  } catch (e) {
    // mọi lỗi bất ngờ (JSON hỏng, tệp không đọc được…) ⇒ CHẶN
    fail('R0', &#96;lỗi khi kiểm (&#36;{e.constructor.name}): cổng đóng — &#36;{e.message.slice(0, 80)}&#96;);
  }
  return done();
  function done() { return { verdict: checks.every((c) =&gt; c.ok) ? 'ALLOW' : 'BLOCK', checks, warnings }; }
}</code></pre>
<p>Chạy máy chấm với lời giải (<code>node cham.mjs loi-giai/release-gate.mjs</code>), kết quả đầy đủ:</p>
<div class="out">MÁY CHẤM — cổng: loi-giai/release-gate.mjs
ĐẠT  K01 [A] bản tốt: ký đúng, VEX hợp lệ                                   mong ALLOW nhận ALLOW
ĐẠT  K02 [A] chỉ còn lỗ hổng MEDIUM, không VEX (logger 2.3.0)               mong ALLOW nhận ALLOW
ĐẠT  K03 [B] thiếu SBOM (không có tệp)                                      mong BLOCK nhận BLOCK (R1)
ĐẠT  K04 [B] thiếu provenance                                               mong BLOCK nhận BLOCK (R1)
ĐẠT  K05 [B] thiếu manifest.sig                                             mong BLOCK nhận BLOCK (R1)
ĐẠT  K06 [B] chữ ký của kẻ lạ (khoá không tin cậy)                          mong BLOCK nhận BLOCK (R2)
ĐẠT  K07 [B] sửa 1 byte tệp phát hành SAU khi ký                            mong BLOCK nhận BLOCK (R3)
ĐẠT  K08 [B] sửa SBOM sau khi ký (xoá dòng lỗi)                             mong BLOCK nhận BLOCK (R3)
ĐẠT  K09 [B] manifest hợp lệ nhưng KHÔNG liệt kê SBOM                       mong BLOCK nhận BLOCK (R3)
ĐẠT  K10 [B] thêm tệp lạ vào thư mục sau khi ký                             mong BLOCK nhận BLOCK (R3)
ĐẠT  K11 [C] provenance nói về tệp KHÁC (digest lệch)                       mong BLOCK nhận BLOCK (R4)
ĐẠT  K12 [C] builder lạ (máy cá nhân)                                       mong BLOCK nhận BLOCK (R4)
ĐẠT  K13 [C] kho nguồn là bản fork                                          mong BLOCK nhận BLOCK (R4)
ĐẠT  K14 [C] ref là nhánh, không phải tag phát hành                         mong BLOCK nhận BLOCK (R4)
ĐẠT  K15 [C] commit khác commit đã chốt lúc bắt đầu deploy                  mong BLOCK nhận BLOCK (R4)
ĐẠT  K16 [D] SBOM rỗng nhưng ký đúng (components: [])                       mong BLOCK nhận BLOCK (R5)
ĐẠT  K17 [D] pathkit 1.2.0 (HIGH) có trong lockfile + SBOM, không VEX       mong BLOCK nhận BLOCK (R7)
ĐẠT  K18 [D] VEX not_affected thiếu justification                           mong BLOCK nhận BLOCK (R6)
ĐẠT  K19 [D] VEX dùng nhãn bịa "toi_thay_on"                                mong BLOCK nhận BLOCK (R6)
ĐẠT  K20 [D] VEX viết cho sản phẩm KHÁC (labflow-api@1.3.0)                 mong BLOCK nhận BLOCK (R6)
ĐẠT  K21 [D] VEX quá 90 ngày                                                mong BLOCK nhận BLOCK (R6)
ĐẠT  K22 [E] sbom.cdx.json không phải JSON (cổng gặp ngoại lệ)              mong BLOCK nhận BLOCK (R0)
ĐẠT  K23 [E] không có VEX và demo-pdf 2.1.0 (HIGH) → chặn                   mong BLOCK nhận BLOCK (R7)
KẾT QUẢ: 23/23</div>
<p>Mỗi ca xấu dừng ở đúng quy tắc mong đợi. Ba điều lời giải làm khác cổng khởi đầu:</p>
<ul>
<li><strong>Kiểm thật, không kiểm sự tồn tại.</strong> <code>crypto.verify</code> thay cho "có tệp .sig"; so mã băm thay cho "có tệp"; so provenance với tệp thay cho "có provenance".</li>
<li><strong>Tin theo thứ tự.</strong> Chỉ sau khi manifest được xác nhận và mọi mã băm khớp thì mới đọc provenance, SBOM, VEX; vì nội dung các tệp đó giờ đã được ký.</li>
<li><strong>Đóng khi lỗi.</strong> <code>catch</code> gọi <code>fail('R0', ...)</code>, nên K22 bị chặn.</li>
</ul>
<p>Một chi tiết nhỏ: K07 (sửa tệp sau khi ký) thật ra bị R3 bắt. Thử chỉ vô hiệu phép so digest của R3 (dòng <code>bad</code>) trên bản sao: chỉ K08 (sửa SBOM) hỏng, vì provenance vẫn có mã băm tệp để R4 bắt K07. Nếu bỏ cả R3 thì K09 (manifest thiếu SBOM) và K10 (tệp lạ) cũng hỏng, vì chỉ R3 canh hai ca đó. Hai quy tắc "chồng lên nhau" như vậy là điều tốt, nhưng bạn chỉ biết nhờ ca thử, không thể suy ra bằng mắt.</p>

<h3>Đưa vào pipeline: script, deploy và workflow</h3>
<p>Cổng chỉ có ích khi nó nằm trên đường deploy. Script <code>ci/verify-release.sh</code> bọc cổng, kiểm SHA đủ 40 ký tự hex (không nhận tên nhánh) và giữ nguyên mã thoát:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng phát hành: chạy TRƯỚC khi deploy. Mã thoát 0 = cho phép, khác 0 = chặn.
set -euo pipefail
DIR="&#36;{1:?cách dùng: verify-release.sh &lt;thư-mục-phát-hành&gt; &lt;commit-sha-40-hex&gt; ~~ usage: verify-release.sh &lt;release-dir&gt; &lt;commit-sha-40-hex&gt;}"
COMMIT="&#36;{2:?thiếu commit SHA đã chốt lúc bắt đầu deploy ~~ missing the commit SHA pinned when the deploy started}"
GATE="&#36;{GATE:-./release-gate.mjs}"
[[ "$COMMIT" =~ ^[0-9a-f]{40}$ ]] || { echo "từ chối: SHA phải đủ 40 ký tự hex" &gt;&amp;2; exit 2; }
rc=0
node ./gate-cli.mjs "$GATE" "$DIR" "$COMMIT" || rc=$?
if [ "$rc" -ne 0 ]; then
  echo "cổng ĐÓNG (mã $rc): dừng deploy, container đang chạy được giữ nguyên" &gt;&amp;2
  exit "$rc"
fi
echo "cổng mở: được phép deploy $DIR"</code></pre>
<p>Gắn vào <code>deploy-nha.sh</code>: tải bản phát hành về thư mục tạm, chạy cổng, và chỉ khi cổng mở mới tráo container. Nhờ <code>set -e</code> script dừng ngay tại dòng cổng khi nó đóng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đoạn deploy-nha.sh sau khi gắn cổng phát hành (chưa chạy trong bài: cần Docker và VPS)
set -euo pipefail
TAG="&#36;{1:?cách dùng: deploy-nha.sh vX.Y.Z ~~ usage: deploy-nha.sh vX.Y.Z}"
SHA="$(git rev-list -n1 "$TAG")"     # commit CỦA TAG đang deploy, không phải HEAD (HEAD có thể lệch tag)
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
gh release download "$TAG" --dir "$WORK"
./ci/verify-release.sh "$WORK" "$SHA"   # đóng ⇒ set -e dừng ngay tại đây
docker compose -f docker-compose.prod.yml up -d api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker, <code>gh</code> hay VPS thật) — trên máy bạn, cần thấy:</strong> chạy <code>./deploy-nha.sh v1.4.0</code> trên một bản phát hành bị sửa một byte thì script in lý do của cổng và thoát với mã khác 0, container <code>api</code> đang chạy KHÔNG bị tráo. Đạt khi <code>docker compose ps</code> vẫn cho thấy container cũ như trước lệnh. Phần "cổng chặn" đã chạy thật ở demo dưới; phần tráo container là Docker. Đoạn này chỉ cho thấy cổng đặt Ở ĐÂU: nó kiểm tệp <code>.tgz</code>, còn compose khởi động một ảnh Docker. Muốn chạy đúng thứ vừa kiểm, hãy dựng ảnh từ chính tệp <code>.tgz</code> đó, hoặc ghi digest của ảnh vào manifest đã ký rồi cho compose chạy theo digest ấy (7.5).</p></div>
<p>Chạy thật script trên hai bản (tốt, và bị sửa một byte), cộng ca tên nhánh:</p>
<div class="out">=== bản tốt
OK   R1  đủ tệp bắt buộc
OK   R2  chữ ký manifest hợp lệ (khoá tin cậy)
OK   R3  digest mọi tệp khớp manifest, không tệp lạ
OK   R4  provenance khớp tệp, builder, kho, tag và commit đã chốt
OK   R5  SBOM phủ đủ 4/4 gói của lockfile
OK   R6  1 câu VEX not_affected hợp lệ (nhãn, sản phẩm, hạn dùng)
OK   R7  không còn lỗ hổng mức chặn nào thiếu VEX hợp lệ
KẾT LUẬN: CHO PHÉP phát hành
cổng mở: được phép deploy ../../tmp/dso-7-6-lab/runs/ci-tot
mã thoát: 0
=== bản bị sửa 1 byte
OK   R1  đủ tệp bắt buộc
OK   R2  chữ ký manifest hợp lệ (khoá tin cậy)
CHẶN R3  digest lệch so với manifest: labflow-api-1.4.0.tgz
KẾT LUẬN: CHẶN — không deploy
cổng ĐÓNG (mã 1): dừng deploy, container đang chạy được giữ nguyên
mã thoát: 1
=== SHA là tên nhánh, không phải 40 hex
từ chối: SHA phải đủ 40 ký tự hex
mã thoát: 2</div>
<p>Workflow khung <code>ci/release.yml</code>: job <code>build</code> có quyền ghi tối thiểu (đọc mã, xin token OIDC, ghi attestation), job <code>gate</code> chỉ có <code>contents: read</code>; SHA đi qua biến môi trường <code>SHA</code>, không nối thẳng vào lệnh:</p>
<pre><code class="language-yaml">name: release-gate
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  build:
    runs-on: ubuntu-24.04
    permissions:
      contents: read       # đọc mã nguồn
      id-token: write      # token OIDC để nền tảng ký provenance
      attestations: write  # lưu attestation vào kho
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@v4          # nên ghim SHA như bài 8.2
        with:
          node-version: 22
      - run: npm ci
      - name: pack
        run: npm pack
      # syft giả định đã có trên runner (cài theo trang chính thức); chưa chạy trong bài
      - name: sbom
        run: syft scan dir:. -o cyclonedx-json=sbom.cdx.json
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: labflow-api-*.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: release
          path: |
            labflow-api-*.tgz
            sbom.cdx.json
            package-lock.json
  gate:
    needs: build
    runs-on: ubuntu-24.04
    permissions:
      contents: read       # cổng chỉ đọc, không có quyền ghi gì
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/download-artifact@v4
        with:
          name: release
          path: release
      - name: gate
        env:
          SHA: &#36;{{ github.sha }}
        run: ./ci/verify-release.sh release "$SHA"</code></pre>
<div class="callout warn"><p><strong>Đây là khung minh hoạ, chưa chạy được nguyên trạng:</strong> thiếu bước tạo <code>manifest.json</code> và ký (như <code>buildRelease</code> trong <code>lib.mjs</code>), thiếu bước cài Syft, và <code>gate-cli.mjs</code> đọc chính sách từ thư mục tạm của lab. Dự án thật phải đưa chính sách và khoá công khai vào kho. Ba action còn dùng thẻ phiên bản thay vì mã SHA; hãy ghim theo bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a>.</p></div>
<p>Soát bằng công cụ thật: hai tệp đúng thì sạch, hai tệp cố ý viết sai thì bị bắt (shellcheck bắt thiếu nháy quanh <code>$DIR</code> trước <code>rm -rf</code>; actionlint bắt tiêu đề pull request bị nối thẳng vào lệnh):</p>
<div class="out">$ shellcheck verify-release.sh deploy-nha-doan.sh
mã thoát: 0
$ actionlint release.yml
mã thoát: 0
$ shellcheck bad/verify-bad.sh   (bản cố ý viết sai)
bad/verify-bad.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
bad/verify-bad.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:4:6: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:5:8: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:6:36: note: Double quote to prevent globbing and word splitting. [SC2086]
bad/verify-bad.sh:6:41: note: Double quote to prevent globbing and word splitting. [SC2086]
mã thoát: 1
$ actionlint bad/inject.yml   (bản cố ý viết sai)
bad/inject.yml:8:40: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |       - run: echo "Đang kiểm PR &#36;{{ github.event.pull_request.title }}"
  |                                     ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
mã thoát: 1</div>
<p>Đọc lại workflow bằng js-yaml để chắc thụt lề đúng, và để thấy cái chưa ghim:</p>
<div class="out">khoá cấp cao : name, on, permissions, jobs
permissions  : {}
job build: quyền {"contents":"read","id-token":"write","attestations":"write"} — 7 bước
job gate : quyền {"contents":"read"} — 3 bước, chờ build
action chưa ghim SHA: actions/setup-node@v4, actions/upload-artifact@v4, actions/download-artifact@v4</div>
<p>Các lệnh sau chạy trên máy bạn khi đã có công cụ (trang chính thức của từng công cụ ghi cách cài):</p>
<pre><code class="language-bash"># SBOM từ thư mục dự án (7.1)
syft scan dir:. -o cyclonedx-json=sbom.cdx.json
# ký tệp phát hành, không khoá dài hạn (7.3)
cosign sign-blob labflow-api-1.4.0.tgz --bundle labflow-api-1.4.0.tgz.sigstore.json --yes
# xác minh: danh tính workflow và nhà phát hành OIDC đều phải khớp (7.3)
cosign verify-blob labflow-api-1.4.0.tgz --bundle labflow-api-1.4.0.tgz.sigstore.json &#92;
  --certificate-identity-regexp '^https://github&#92;.com/labflow/api/&#92;.github/workflows/release&#92;.yml@refs/tags/v[0-9]+&#92;.[0-9]+&#92;.[0-9]+$' &#92;
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
# provenance do GitHub ký (7.4)
gh attestation verify labflow-api-1.4.0.tgz --repo &lt;bạn&gt;/&lt;kho&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có syft, cosign, gh đã đăng nhập) — trên máy bạn, cần thấy:</strong> <code>syft</code> tạo tệp <code>sbom.cdx.json</code> có trường <code>bomFormat</code> là <code>CycloneDX</code>; <code>cosign verify-blob</code> kết thúc với mã thoát 0 khi danh tính và nhà phát hành khớp, và khác 0 khi bạn sửa một byte của tệp; <code>gh attestation verify</code> liệt kê attestation hợp lệ cho đúng tệp. Đạt khi sửa một byte của <code>.tgz</code> làm cả hai lệnh kiểm thất bại. Chi tiết cờ: xem bài 7.3 và 7.4, rồi đối chiếu <code>--help</code> và trang chính thức vì phiên bản đổi nhanh.</p></div>

<h3>Cổng này vẫn để lọt gì</h3>
<ul>
<li><strong>Khoá ký bị lộ.</strong> Lab dùng khoá dài hạn Ed25519: ai có khoá ký được bản độc mà cổng vẫn qua. Ký không khoá dài hạn (7.3) giảm rủi ro này, nhưng không loại bỏ nó.</li>
<li><strong>"builder.id" là chữ do tệp tự khai.</strong> Cổng tin nó vì cả tệp được ký bởi khoá CI. Nếu bước build bị đầu độc ngay bên trong (7.4: vì sao L2 chưa đủ), tờ khai vẫn "đúng" về hình thức.</li>
<li><strong>Danh sách lỗ hổng giả và cũ.</strong> Lab dùng mã <code>DEMO-…</code>. Ở dự án thật, nguồn như OSV (4.2) thay đổi hằng ngày; lỗ hổng công bố SAU lúc phát hành không có trong lần quét này.</li>
<li><strong>VEX là lời nói.</strong> Cổng kiểm nhãn, sản phẩm và hạn, nhưng không kiểm sự thật "mã không chạm tới hàm lỗi". Bằng chứng nằm ở 7.2.</li>
<li><strong>Không nhìn bên trong tệp.</strong> Cổng không mở <code>.tgz</code> để so với SBOM; SBOM tự khai trong cùng bản phát hành.</li>
<li><strong>Chỉ ở nơi cổng được gọi.</strong> Ai gọi thẳng <code>docker compose up</code> bỏ qua cổng. Đó là lý do cần lớp admission (7.5) khi đã có cụm.</li>
</ul>
<p>Cả sáu điều này đều là việc của các bài sau (chương 8: siết pipeline; chương 9: policy as code) hoặc của khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (bảo mật lúc chạy, chưa có nội dung đầy đủ) và <a href="/courses/kubernetes">kubernetes</a>. Biết cổng KHÔNG chặn gì cũng là một phần của việc dùng nó đúng.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng bộ tệp của bài trong thư mục làm việc, chạy <code>node 01-tay.mjs</code> và tìm hai dòng: <code>Signature Verified Successfully</code> SAU khi tệp bị sửa, và dòng <code>CHẶN R3</code> của cổng lời giải.</li>
<li>Chạy <code>node cham.mjs khoi-dau/release-gate.mjs</code>, ghi lại danh sách ca hỏng; rồi sửa cổng khởi đầu từng quy tắc một, chạy lại sau mỗi quy tắc và xem số ca đạt tăng.</li>
<li>Trên một bản sao của cổng lời giải, chỉ vô hiệu phép so digest của R3 (đổi điều kiện của dòng <code>bad</code> thành <code>false</code>, giữ phần còn lại của R3). Chạy máy chấm và xác nhận chỉ K08 hỏng. Sau đó bỏ cả khối R3 và xem K09, K10 cũng hỏng. Giải thích vì sao K07 vẫn bị chặn.</li>
<li>Đổi <code>vexMaxAgeDays</code> trong hàm <code>policy()</code> của <code>lib.mjs</code> từ 90 thành 400, chạy lại: ca nào hỏng (K21)? Vì sao đó là một quyết định chính sách, không phải lỗi mã?</li>
<li>Thêm <code>'MEDIUM'</code> vào <code>blockSeverities</code> và xem K02 hỏng. Viết hai câu: khi nào đội nên chặn cả mức Medium, và cái giá của việc đó?</li>
</ol><p><strong>Đạt khi:</strong> bạn chụp được output <code>KẾT QUẢ: 23/23</code> của cổng đã sửa, kèm một đoạn ghi chú nói ca K07 bị quy tắc nào bắt khi R3 bị bỏ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">release gate (cổng phát hành)</span><span class="v">Bước kiểm tự động chặn không cho deploy khi bằng chứng không đạt.</span></div>
<div class="kv"><span class="k">fail-closed (lỗi thì đóng)</span><span class="v">Khi cổng gặp lỗi hoặc thiếu dữ liệu, mặc định chặn thay vì cho qua.</span></div>
<div class="kv"><span class="k">manifest (danh sách mã băm)</span><span class="v">Tệp liệt kê mã băm của từng tệp phát hành; chữ ký đặt lên tệp này.</span></div>
<div class="kv"><span class="k">digest (mã băm)</span><span class="v">Dấu vân tay sha256 của một tệp; đổi một byte là đổi cả mã.</span></div>
<div class="kv"><span class="k">provenance (chứng nhận nguồn gốc)</span><span class="v">Tờ khai có cấu trúc: tệp này do ai build, từ kho nào, commit nào.</span></div>
<div class="kv"><span class="k">SBOM (bảng thành phần phần mềm)</span><span class="v">Danh sách các gói nằm trong bản phát hành, như bảng thành phần trên bao bì.</span></div>
<div class="kv"><span class="k">VEX (tuyên bố khả năng bị ảnh hưởng)</span><span class="v">Lời nói rõ một lỗ hổng có ảnh hưởng sản phẩm này hay không, kèm lý do.</span></div>
<div class="kv"><span class="k">allowlist (danh sách cho phép)</span><span class="v">Chỉ những builder và khoá nằm trong danh sách mới được tin.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một cổng phát hành tốt kiểm ba tầng: toàn vẹn (chữ ký, mã băm), nguồn gốc (provenance) và nội dung (SBOM, VEX, lỗ hổng).</li>
<li>Chữ ký đúng không có nghĩa tệp đúng: phải so mã băm từng tệp với danh sách đã ký và đòi danh sách phủ mọi tệp cần tin.</li>
<li>Cổng phải thử bằng bản XẤU: cổng khởi đầu đạt 2/23 vì cho mọi thứ đi qua, nhưng vẫn "xanh" với bản tốt.</li>
<li>Mặc định đóng: thiếu tệp, JSON hỏng hay ngoại lệ bất ngờ đều là CHẶN.</li>
<li>Chặn mức nghiêm trọng, nhắc mức thấp; VEX chỉ che lỗ hổng khi nhãn, sản phẩm và hạn đều hợp lệ.</li>
<li>Cổng chỉ có giá trị ở nơi nó được gọi, và không thay được bảo vệ khoá ký hay bước build: biết nó để lọt gì là một phần của việc dùng nó.</li>
</ul>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Mỗi kiểm tra bảo mật nằm ở đâu trong đường ống; cổng phát hành là một trạm trên bản đồ đó.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0 — levels</span><span class="lc-sub">Build L1–L3 đòi gì ở provenance; phần lab kiểm builder, kho và commit bám theo đây.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore documentation</span><span class="lc-sub">Ký không khoá dài hạn thật mà lab bắt chước bằng khoá dài hạn và openssl.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">CycloneDX</span><span class="lc-sub">Khuôn SBOM mà cổng đọc: các trường như bomFormat và components.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow đã cho release.yml qua và báo tiêu đề pull request bị nối thẳng vào lệnh.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ soát shell đã kiểm verify-release.sh và ví dụ rm -rf không bọc nháy.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Quyền tối thiểu, ghim action theo SHA và truyền giá trị không tin cậy qua biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7",
      slug: "dso-7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 7: SBOM từ lockfile và từ image, SBOM hỏng làm quét xanh giả, VEX chỉ che khi mọi đường được nói tới, ghim danh tính khi xác minh chữ ký, provenance không đánh giá mã, kiểm theo digest, đường ống nuốt mã thoát và cổng phát hành tin băm cùng thư mục.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.7 · Quiz</span>
<h2>A signed, scanned, attested release proves only what the gate actually compared, against a reference the attacker could not rewrite</h2>
<p class="lead">Eight situations from lessons 7.1 to 7.6, in lesson order. You will read a jq search, a scanner that went quiet, a dependency graph, a verify command, a provenance check, a deploy script and a release gate, then pick the next move. You have 15 minutes; aim for 7 out of 8, then reread the lesson named for every miss. This is a real week-one task for a DevOps intern: "the customer wants SBOM, signature and provenance with every release, and the check has been green for three months. Is it checking anything?"</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why an SBOM made from a lockfile and one made from the built image answer different questions.</li>
<li>I can spot a "green because nothing was read" result and name the fields a quality gate must check.</li>
<li>I can explain why a VEX statement hides an alert only when every route to the package is covered, and why a perimeter proxy is not an inline mitigation.</li>
<li>I can say why a valid signature is worthless until the signer identity and the issuer are pinned.</li>
<li>I can explain what provenance proves and what it does not, and why builds must not share writable state.</li>
<li>I can turn a tag into a digest once, and I can see how a pipe without pipefail or a digest stored next to its file turns a gate into an open door.</li>
</ul>
<p>Six words used in the questions: an <strong>SBOM</strong> (software bill of materials) is the ingredient list printed on the package; a <strong>purl</strong> is a standard identifier for a package, such as pkg:npm/name@version; a <strong>VEX</strong> statement says whether a product is affected by a vulnerability, and why; a <strong>digest</strong> is the hash of content, so one changed byte gives another digest; <strong>provenance</strong> is the certificate of origin saying which factory and which line built the file; <strong>fail closed</strong> means any unexpected result stops the release instead of letting it through.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">7.1 · SBOM</span><span class="lz-t">Ingredient list, with its source</span><span class="lz-d">Lockfile and image see different halves; a broken SBOM makes a false green.</span></div>
<div class="lz-step"><span class="lz-k">7.2 · VEX</span><span class="lz-t">A claim with a reason</span><span class="lz-d">Hides an alert only when every route is covered and the label is true.</span></div>
<div class="lz-step"><span class="lz-k">7.3 · cosign</span><span class="lz-t">Who signed, not only that someone did</span><span class="lz-d">Pin identity and issuer; the attacker has a genuine certificate too.</span></div>
<div class="lz-step"><span class="lz-k">7.4 · SLSA</span><span class="lz-t">Where and how, not whether clean</span><span class="lz-d">Builds must not share state; provenance does not review code.</span></div>
<div class="lz-step"><span class="lz-k">7.5 · Before deploy</span><span class="lz-t">Check and use the same digest</span><span class="lz-d">Tag to digest once; a gate fails closed, even through a pipe.</span></div>
<div class="lz-step"><span class="lz-k">7.6 · Lab</span><span class="lz-t">A reference the attacker cannot write</span><span class="lz-d">Digest next to its file proves nothing; sign it, pin the key outside.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1 — SBOMs: CycloneDX vs SPDX, generating with Syft and cdxgen</a></td></tr>
<tr><td>3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2 — VEX: saying which vulnerabilities do not affect you</a></td></tr>
<tr><td>4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3 — Signing images and artifacts with Sigstore cosign (keyless)</a></td></tr>
<tr><td>5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4 — SLSA levels and build provenance</a></td></tr>
<tr><td>6–7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5 — Verifying before deploy: from a script to an admission policy</a></td></tr>
<tr><td>8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-6-lab">7.6 — 🧪 Lab 7 + 🛠 Project milestone 7</a></td></tr>
<tr><td>All</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-6-lab">7.6 — Lab</a></td></tr>
</tbody></table>
<p>How the answers were checked, so you can trust them: on the authoring machine (macOS arm64, Node 26.8.1), question 1 used real jq on two SBOMs, the lockfile one and the one of a small simulated image root (6 against 7 components, and 0 against 1 match for demo-libssl). Question 2 used real jq to delete version and purl from an SBOM; the scanner and the gate are small programs written for the lesson, not Trivy and not the official CycloneDX validator (1 finding against 0, and the gate blocked 12 errors). Question 3 is a small simulation of the OpenVEX v0.2.0 and Trivy VEX rules, not Trivy. Question 4 used real openssl 4.1.0: one test certificate authority, two certificates that carry the identity as a URI, and real Ed25519 signatures; Sigstore, Fulcio and Rekor did not take part. Question 5 used real openssl signatures with a simulated build platform, so it models the idea and is not GitHub or SLSA tooling. Question 6 ran two real bash scripts against stub programs standing in for cosign, docker and the registry; the stub cosign ignores the identity and issuer flags (they are written so the command is the one you would really run, and question 4 is the one that tests them). Question 7 ran real bash 3.2 and real shellcheck 0.11.0 against a stub that always fails. Question 8 used real openssl signatures and real sha256. All advisory codes (DEMO-2026-…) and packages (demo-…) are made up. The program is chay/dso-7-7-quiz/01-kiem-dap-an.mjs; yours may differ in paths and digests.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li><strong>"How is an SBOM from a lockfile different from an SBOM from the image?"</strong> The lockfile SBOM lists what the project declares to install (application packages, with the dev ones too). The image SBOM lists what was actually installed in the built image, including OS packages and global tools that no lockfile mentions. A search for an OS library in the first one finding nothing proves nothing about the second. For a release, keep the image one, and say which one you searched.</li>
<li><strong>"Is a valid signature enough to deploy?"</strong> No. A valid signature says only that some key or certificate signed these bytes. In keyless mode the attacker may hold a genuine certificate too, so the check must pin the signer identity (<code>--certificate-identity</code>) and the issuer (<code>--certificate-oidc-issuer</code>), and it must run on the digest that will really start.</li>
<li><strong>"What does provenance prove?"</strong> Where and how the artifact was built: which repository and ref, which builder, which inputs. It does not say the code is free of bugs or backdoors, and it is only as strong as the isolation of the build (shared writable cache or runner state weakens it).</li>
</ul>
<h3>How teams do it at work</h3>
<p>A common pattern: the release job generates the SBOM from the built image and attaches it to the release next to the image; it signs the image keylessly and attests the provenance; the deploy job runs <code>cosign verify</code> with the identity and issuer of the release workflow, on the digest, and fails closed; and in the cluster an admission policy (Kyverno or similar) refuses any image whose signature does not match, so a script that is skipped does not mean a check that is skipped. The review of a "green for three months" gate asks the same questions as the trap below.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading a green release gate as "the release is safe".</strong> Green only says what the gate compared, with which reference and in which failure mode. Before you accept it, ask: where did the expected value come from and who can write there, which identity and issuer are pinned, which tool built the SBOM and from what input, does the job fail when something unexpected happens, and what does a signature or provenance NOT say about the code inside.</p></div>
<div class="note-ct"><p>With cuongthai.com (one VPS, Docker Compose, images built at home and pulled by the VPS, deploy by the script deploy-nha.sh, and a CI that runs lint and type checks only), a full release gate is not needed yet. A small step that pays off: make the deploy script turn the tag into a digest once and use that digest for every later step, the same "pin it once" idea that fixed the deploy script on 23/09/2026 with the commit SHA. Signature, provenance and a gate in CI earn their cost when a second person can push images, or a customer sends a security questionnaire. This is a suggestion, not a claim about what already exists.</p></div>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore documentation</span><span class="lc-sub">Keyless signing and verification, the identity and issuer flags behind question 4.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0: build levels</span><span class="lc-sub">What levels 1 to 3 ask for, behind questions 5 and 8.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">CycloneDX</span><span class="lc-sub">The SBOM format used in questions 1 and 2, with its VEX use for question 3.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">What the linter catches in question 7, and the meaning errors it cannot.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.7 · Kiểm tra</span>
<h2>Một bản phát hành đã ký, đã quét, đã chứng nhận chỉ chứng minh điều cổng thật sự so sánh, với một thứ tham chiếu mà kẻ tấn công không viết lại được</h2>
<p class="lead">Tám tình huống lấy từ bài 7.1 tới 7.6, đúng thứ tự bài. Bạn đọc một lượt tìm bằng jq, một máy quét bỗng im lặng, một đồ thị phụ thuộc, một lệnh xác minh, một lượt kiểm provenance, một script deploy và một cổng phát hành, rồi chọn bước tiếp theo. Bạn có 15 phút; nhắm 7/8, rồi đọc lại bài được ghi cho mỗi câu sai. Đây là việc thật của intern DevOps tuần đầu: “khách đòi SBOM, chữ ký và provenance cho mỗi bản phát hành, job kiểm xanh ba tháng rồi. Nó có kiểm gì thật không?”.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao SBOM sinh từ lockfile và SBOM sinh từ image đã dựng trả lời hai câu hỏi khác nhau.</li>
<li>Tôi nhận ra một kết quả “xanh vì chẳng đọc được gì” và gọi tên được các trường mà cổng chất lượng phải kiểm.</li>
<li>Tôi giải thích được vì sao một câu VEX chỉ che cảnh báo khi mọi đường tới gói đều được nói tới, và vì sao proxy ở rìa không phải biện pháp giảm nhẹ bên trong sản phẩm.</li>
<li>Tôi nói được vì sao chữ ký hợp lệ chưa có giá trị cho tới khi danh tính người ký và nơi phát hành token được ghim.</li>
<li>Tôi giải thích được provenance chứng minh gì và không chứng minh gì, và vì sao các lần build không được dùng chung trạng thái ghi được.</li>
<li>Tôi đổi được tag sang digest một lần, và nhìn ra cách một đường ống thiếu pipefail hoặc một digest để cạnh chính tệp của nó biến cổng thành cửa mở.</li>
</ul>
<p>Sáu từ dùng trong các câu hỏi: <strong>SBOM (bảng thành phần phần mềm)</strong> là danh sách nguyên liệu in trên bao bì; <strong>purl</strong> là mã định danh chuẩn của một gói, như pkg:npm/tên@phiên-bản; một câu <strong>VEX</strong> nói một sản phẩm có bị một lỗ hổng ảnh hưởng không, và vì sao; <strong>digest (mã băm nội dung)</strong> là hàm băm của nội dung, nên đổi một byte là ra digest khác; <strong>provenance (chứng nhận nguồn gốc build)</strong> là giấy chứng nhận xuất xứ ghi nhà máy nào, dây chuyền nào làm ra tệp; <strong>đóng khi lỗi (fail closed)</strong> nghĩa là mọi kết quả bất ngờ đều dừng bản phát hành thay vì cho qua.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">7.1 · SBOM</span><span class="lz-t">Danh sách nguyên liệu, kèm nguồn</span><span class="lz-d">Lockfile và image thấy hai nửa khác nhau; SBOM hỏng tạo ra xanh giả.</span></div>
<div class="lz-step"><span class="lz-k">7.2 · VEX</span><span class="lz-t">Một lời khẳng định có lý do</span><span class="lz-d">Chỉ che cảnh báo khi mọi đường được nói tới và nhãn là thật.</span></div>
<div class="lz-step"><span class="lz-k">7.3 · cosign</span><span class="lz-t">Ai ký, không chỉ là có người ký</span><span class="lz-d">Ghim danh tính và nơi phát hành; kẻ tấn công cũng có chứng chỉ thật.</span></div>
<div class="lz-step"><span class="lz-k">7.4 · SLSA</span><span class="lz-t">Ở đâu và thế nào, không phải sạch hay không</span><span class="lz-d">Các build không dùng chung trạng thái; provenance không review mã.</span></div>
<div class="lz-step"><span class="lz-k">7.5 · Trước deploy</span><span class="lz-t">Kiểm và dùng cùng một digest</span><span class="lz-d">Tag sang digest một lần; cổng đóng khi lỗi, kể cả qua một đường ống.</span></div>
<div class="lz-step"><span class="lz-k">7.6 · Lab</span><span class="lz-t">Thứ tham chiếu kẻ xấu không ghi được</span><span class="lz-d">Digest cạnh tệp của nó chẳng chứng minh gì; ký nó, ghim khoá ở ngoài.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1 — SBOM: CycloneDX và SPDX, sinh bằng Syft và cdxgen</a></td></tr>
<tr><td>3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2 — VEX: tuyên bố lỗ hổng nào không ảnh hưởng tới bạn</a></td></tr>
<tr><td>4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3 — Ký image và artifact bằng Sigstore cosign (keyless)</a></td></tr>
<tr><td>5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4 — Các mức SLSA và chứng nhận nguồn gốc build</a></td></tr>
<tr><td>6–7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-5-kiem-khi-deploy">7.5 — Kiểm trước khi deploy: từ một script tới một chính sách admission</a></td></tr>
<tr><td>8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-6-lab">7.6 — 🧪 Lab chương 7 + 🛠 Mốc dự án 7</a></td></tr>
<tr><td>Tất cả</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-7-6-lab">7.6 — Lab</a></td></tr>
</tbody></table>
<p>Đáp án được kiểm thế nào, để bạn tin được: trên máy soạn (macOS arm64, Node 26.8.1), câu 1 dùng jq thật trên hai SBOM, cái từ lockfile và cái của một gốc image giả nhỏ (6 so với 7 thành phần, và 0 so với 1 dòng khớp demo-libssl). Câu 2 dùng jq thật để xoá version và purl khỏi một SBOM; máy quét và cổng là chương trình nhỏ viết cho bài, không phải Trivy và không phải trình kiểm CycloneDX chính thức (1 phát hiện so với 0, và cổng chặn với 12 lỗi). Câu 3 là một mô phỏng nhỏ của luật OpenVEX v0.2.0 và trang VEX của Trivy, không phải Trivy. Câu 4 dùng openssl 4.1.0 thật: một tổ chức cấp chứng chỉ thử, hai chứng chỉ mang danh tính dưới dạng URI, và chữ ký Ed25519 thật; Sigstore, Fulcio và Rekor không tham gia. Câu 5 dùng chữ ký openssl thật với một nền tảng build mô phỏng, nên nó mô hình hoá ý tưởng và không phải công cụ của GitHub hay SLSA. Câu 6 chạy hai script bash thật với các chương trình giả đóng vai cosign, docker và registry; cosign giả bỏ qua các cờ danh tính và nơi phát hành (chúng được viết ra để lệnh đúng như lệnh bạn sẽ chạy thật, còn câu 4 mới là câu kiểm chúng). Câu 7 chạy bash 3.2 thật và shellcheck 0.11.0 thật với một chương trình giả luôn thất bại. Câu 8 dùng chữ ký openssl thật và sha256 thật. Mọi mã tư vấn (DEMO-2026-…) và gói (demo-…) đều là giả. Chương trình nằm ở chay/dso-7-7-quiz/01-kiem-dap-an.mjs; máy bạn sẽ khác ở đường dẫn và digest.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>“SBOM từ lockfile khác SBOM từ image thế nào?”</strong> SBOM từ lockfile liệt kê thứ dự án khai báo sẽ cài (gói của ứng dụng, cả gói dev). SBOM từ image liệt kê thứ thực sự đã được cài trong image đã dựng, gồm cả gói hệ điều hành và công cụ toàn cục mà không lockfile nào nhắc tới. Tìm một thư viện hệ thống trong cái đầu mà không thấy chẳng chứng minh gì về cái sau. Với bản phát hành, giữ cái từ image, và nói rõ bạn đã tìm trong cái nào.</li>
<li><strong>“Chữ ký hợp lệ có đủ để deploy không?”</strong> Không. Chữ ký hợp lệ chỉ nói một khoá hay chứng chỉ nào đó đã ký đúng các byte này. Ở chế độ keyless, kẻ tấn công cũng có thể có chứng chỉ thật, nên lượt kiểm phải ghim danh tính người ký (<code>--certificate-identity</code>) và nơi phát hành token (<code>--certificate-oidc-issuer</code>), và phải chạy trên đúng digest sẽ khởi động thật.</li>
<li><strong>“Provenance chứng minh gì?”</strong> Artifact được dựng ở đâu và thế nào: kho và ref nào, builder nào, đầu vào nào. Nó không nói mã không có lỗi hay cửa hậu, và nó chỉ mạnh bằng độ cách ly của lần build (cache hoặc runner dùng chung có quyền ghi làm nó yếu đi).</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<p>Một mô hình phổ biến: job phát hành sinh SBOM từ image đã dựng và đính kèm vào bản phát hành cạnh image; ký image keyless và chứng nhận provenance; job deploy chạy <code>cosign verify</code> với danh tính và nơi phát hành của workflow phát hành, trên digest, và đóng khi lỗi; còn trong cluster một chính sách admission (Kyverno hoặc tương tự) từ chối mọi image có chữ ký không khớp, nên một script bị bỏ qua không có nghĩa là một lượt kiểm bị bỏ qua. Việc rà một cổng “xanh ba tháng” hỏi đúng những câu của cái bẫy bên dưới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc một cổng phát hành xanh là “bản phát hành an toàn”.</strong> Xanh chỉ nói cổng đã so sánh cái gì, với thứ tham chiếu nào và khi lỗi thì xử sự ra sao. Trước khi tin, hãy hỏi: giá trị kỳ vọng lấy từ đâu và ai ghi được vào đó, danh tính và nơi phát hành nào được ghim, công cụ nào dựng SBOM và từ đầu vào nào, job có đỏ khi có điều bất ngờ không, và chữ ký hay provenance KHÔNG nói gì về mã bên trong.</p></div>
<div class="note-ct"><p>Với cuongthai.com (một VPS, Docker Compose, ảnh dựng ở máy nhà rồi VPS kéo về, deploy bằng script deploy-nha.sh, và CI chỉ chạy lint với kiểm kiểu), chưa cần cả một cổng phát hành. Một bước nhỏ có lời: cho script deploy đổi tag sang digest một lần rồi dùng digest đó cho mọi bước sau, cùng ý “chốt một lần” đã sửa script deploy ngày 23/09/2026 bằng mã commit SHA. Chữ ký, provenance và cổng trong CI đáng giá khi có người thứ hai đẩy được ảnh, hoặc khi khách gửi bảng câu hỏi bảo mật. Đây là gợi ý, không phải khẳng định về thứ đã có sẵn.</p></div>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Sigstore</span><span class="lc-sub">Ký và xác minh không khoá, các cờ danh tính và nơi phát hành đứng sau câu 4.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">SLSA v1.0: các mức build</span><span class="lc-sub">Mức 1 tới 3 đòi gì, đứng sau câu 5 và câu 8.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">CycloneDX</span><span class="lc-sub">Định dạng SBOM dùng ở câu 1 và 2, kèm cách dùng cho VEX ở câu 3.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ lint bắt được gì ở câu 7, và những lỗi ý nghĩa nó không bắt được.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "A new advisory DEMO-2026-0201 (a made-up code, not a real CVE) hits the system library demo-libssl. You search the SBOM stored with release v1.4.0, generated from package-lock.json, with jq: 0 matches. A teammate says: \"Not found, so we are not affected, close the ticket.\" What is the right reading?|||Một tư vấn mới DEMO-2026-0201 (mã giả, không phải CVE thật) nhắm vào thư viện hệ thống demo-libssl. Bạn tìm trong SBOM lưu kèm bản phát hành v1.4.0, sinh từ package-lock.json, bằng jq: 0 dòng khớp. Đồng đội nói: \"Không thấy tức là không bị ảnh hưởng, đóng ticket đi\". Cách đọc đúng là gì?",
            "options": [
              "Correct: an SBOM lists everything that ships, so 0 matches proves the library is absent|||Đúng: SBOM liệt kê mọi thứ được phát hành, nên 0 dòng khớp chứng minh thư viện không có mặt",
              "The lockfile SBOM is unreliable because it contains dev packages; run npm update, regenerate it from the new lockfile and search again|||SBOM từ lockfile không đáng tin vì chứa cả gói dev; hãy chạy npm update, sinh lại SBOM từ lockfile mới rồi tìm thêm một lần nữa",
              "Not proven: a lockfile only knows the npm tree; search the SBOM made from the built image, which also has OS packages|||Chưa chứng minh được: lockfile chỉ biết cây npm; hãy tìm trong SBOM sinh từ image đã dựng, nơi có cả gói hệ điều hành",
              "Convert the lockfile SBOM from CycloneDX to SPDX; SPDX includes operating-system packages|||Đổi SBOM từ lockfile sang SPDX; SPDX có cả gói hệ điều hành"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "An SBOM only describes what the tool looked at (lesson 7.1). Run from a directory, tools such as Syft read the lockfile, which knows the npm packages and nothing about the Debian layer of the base image or a tool installed with npm i -g. Only a scan of the built image sees those. Option A treats \"the list\" as \"the truth\". Option D is the tempting one: the format (CycloneDX or SPDX) is only the container; the input decides what is inside. On the authoring machine (jq is real, the root filesystem is a small simulation, not Syft) the lockfile SBOM had 6 components and 0 matches for demo-libssl, the image SBOM had 7 components and 1 match. Good practice from the lesson: write source, tool and version in the file name, so two SBOMs are never compared blindly. Review lesson 7.1.|||SBOM chỉ mô tả thứ công cụ đã nhìn (bài 7.1). Khi chạy trên thư mục, các công cụ như Syft đọc lockfile, vốn chỉ biết gói npm và không biết gì về lớp Debian của ảnh nền hay công cụ cài bằng npm i -g. Chỉ lần quét image đã dựng mới thấy chúng. Phương án A coi \"bản liệt kê\" là \"sự thật\". Phương án D hấp dẫn: định dạng (CycloneDX hay SPDX) chỉ là cái hộp, đầu vào mới quyết định bên trong có gì. Trên máy soạn (jq là thật, hệ tệp gốc là một mô phỏng nhỏ, không phải Syft) SBOM từ lockfile có 6 thành phần và 0 dòng khớp demo-libssl, SBOM từ image có 7 thành phần và 1 dòng khớp. Thói quen tốt của bài: ghi nguồn, công cụ và phiên bản vào tên tệp để không bao giờ so hai SBOM một cách mù quáng. Xem lại bài 7.1."
          },
          {
            "question": "After a tool upgrade, the release job still shows green and the vulnerability scan on the stored SBOM prints \"0 findings\" for three weeks, although it used to print one or two each week. Nobody changed the dependencies. What do you do first?|||Sau một lần nâng cấp công cụ, job phát hành vẫn xanh và lượt quét lỗ hổng trên SBOM đã lưu in \"0 phát hiện\" suốt ba tuần, trong khi trước đó mỗi tuần có một hai cái. Không ai đổi phụ thuộc. Bạn làm gì trước tiên?",
            "options": [
              "Celebrate: the dependencies became cleaner after the upgrade, and three weeks of zeros is good news to put in the customer report|||Ăn mừng: các phụ thuộc đã sạch hơn sau lần nâng cấp, và ba tuần liền không phát hiện là tin tốt để đưa vào báo cáo gửi khách",
              "Open the SBOM, check the fields a scanner matches on (version, purl, timestamp), and add a gate that fails when they are missing|||Mở SBOM, kiểm các trường máy quét dùng để khớp (version, purl, timestamp), và thêm cổng làm job đỏ khi thiếu chúng",
              "Switch off the scanner step so that an empty result stops confusing people|||Tắt bước máy quét để kết quả rỗng không làm mọi người bối rối",
              "Lower the severity threshold of the scanner so that low and medium findings show up again in the weekly result|||Hạ ngưỡng mức độ nghiêm trọng của máy quét để các phát hiện mức thấp và trung bình hiện lại trong kết quả"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "\"Nothing changed but findings dropped to zero\" is a signal about the tool, not about the code. A scanner matches a package by its purl (the standard package identifier) and its version; an SBOM without them matches nothing and the scan quietly says \"clean\" (lesson 7.1: a broken SBOM is worse than none, because it makes people feel safe). The fix is a gate that fails on facts that are certainly broken: missing version, missing purl, missing timestamp. Option A accepts a green because it is pleasant. Option D changes a threshold when the problem is the input. On the authoring machine the same self-written scanner found 1 finding in the good SBOM and 0 in a copy with version and purl deleted by jq, and the self-written gate passed the first and blocked the second with 12 errors. The scanner and gate are simple programs written for the lesson, not Trivy or the official CycloneDX validator. Review lesson 7.1.|||\"Không ai đổi gì mà phát hiện về 0\" là tín hiệu về công cụ, không phải về mã. Máy quét khớp một gói theo purl (mã định danh gói chuẩn) và version; SBOM thiếu chúng thì khớp không ra gì và lượt quét lặng lẽ nói \"sạch\" (bài 7.1: SBOM hỏng còn tệ hơn không có, vì nó làm người ta yên tâm giả). Cách sửa là một cổng chặn những thứ chắc chắn hỏng: thiếu version, thiếu purl, thiếu timestamp. Phương án A chấp nhận màu xanh vì nó dễ chịu. Phương án D đổi ngưỡng trong khi vấn đề nằm ở đầu vào. Trên máy soạn, cùng một máy quét tự viết tìm ra 1 phát hiện trong SBOM tốt và 0 trong bản sao bị jq xoá version và purl, còn cổng tự viết cho qua bản đầu và chặn bản sau với 12 lỗi. Máy quét và cổng là chương trình đơn giản viết cho bài, không phải Trivy hay trình kiểm CycloneDX chính thức. Xem lại bài 7.1."
          },
          {
            "question": "LabFlow ships a VEX statement: for product demo-pdf 2.1.0, the vulnerability DEMO-2026-0104 in subcomponent demo-logger 2.3.0 is not_affected, justification vulnerable_code_not_in_execute_path. The scanner still shows the alert. The dependency graph has two routes to demo-logger: labflow-api, demo-pdf, demo-logger, and labflow-api, demo-logger (called directly). A teammate says \"the scanner ignores our VEX, add the alert to the ignore list\". What is true?|||LabFlow phát hành một câu VEX: với sản phẩm demo-pdf 2.1.0, lỗ hổng DEMO-2026-0104 ở thành phần con demo-logger 2.3.0 là not_affected, lý do vulnerable_code_not_in_execute_path. Máy quét vẫn hiện cảnh báo. Đồ thị phụ thuộc có hai đường tới demo-logger: labflow-api, demo-pdf, demo-logger, và labflow-api, demo-logger (gọi thẳng). Đồng đội nói \"máy quét bỏ qua VEX của mình, thêm cảnh báo vào danh sách bỏ qua\". Điều gì đúng?",
            "options": [
              "The statement covers only the route through demo-pdf: prove the direct route too and add a statement for it, or upgrade demo-logger|||Câu VEX chỉ che đường qua demo-pdf: hãy chứng minh cả đường gọi thẳng rồi thêm một câu cho nó, hoặc nâng cấp demo-logger",
              "The scanner has a bug: one not_affected statement about demo-logger should hide the vulnerability on every route, whichever product it names|||Máy quét bị lỗi: một câu not_affected về demo-logger phải che lỗ hổng ở mọi đường, bất kể câu đó nêu tên sản phẩm nào",
              "Change the status of the statement to fixed, which hides the alert for every route without any further proof|||Đổi trạng thái của câu VEX thành fixed, vì nó che cảnh báo ở mọi đường mà không cần thêm bằng chứng nào",
              "Change the justification to inline_mitigations_already_exist and mention the nginx in front of the app|||Đổi lý do thành inline_mitigations_already_exist và nhắc tới nginx đặt trước ứng dụng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A VEX statement (a short \"this product is / is not affected by this vulnerability, and why\") is a claim about one product and one component. The rule used by scanners such as Trivy, as read for lesson 7.2: a route is hidden when an ancestor matches the statement's product and the vulnerable package matches its subcomponent, and the alert vanishes only when ALL routes are hidden. Here the direct route is not mentioned, so the alert stays, and the scanner is doing its job. Option C is wrong because fixed means a fix was applied, not \"I believe it is harmless\", and the lesson shows a hiding statement needs a label that can be proven. Option D is the tempting one: per the OpenVEX spec the label means a protection inside the product that attackers cannot bypass and users cannot switch off; an nginx in front is an outer layer, so the honest status would be affected with an action statement, or a patch. The simulation on the authoring machine (rules of OpenVEX v0.2.0 and the Trivy VEX page, not Trivy itself) showed one open route with the statement for demo-pdf only, and no alert after a second statement for the direct route. Review lesson 7.2.|||Một câu VEX (một lời ngắn \"sản phẩm này có / không bị lỗ hổng này ảnh hưởng, và vì sao\") là lời khẳng định về một sản phẩm và một thành phần. Luật các máy quét như Trivy dùng, theo phần đã đọc ở bài 7.2: một đường bị che khi có tổ tiên khớp \"sản phẩm\" của câu và gói lỗi khớp \"thành phần con\" của nó, và cảnh báo chỉ biến mất khi MỌI đường đều bị che. Ở đây đường gọi thẳng chưa được nhắc, nên cảnh báo còn, và máy quét đang làm đúng việc. Phương án C sai vì fixed nghĩa là đã áp bản sửa, không phải \"tôi tin là vô hại\", và bài cho thấy câu che cảnh báo cần một nhãn chứng minh được. Phương án D hấp dẫn: theo spec OpenVEX nhãn đó là biện pháp bảo vệ nằm TRONG sản phẩm mà kẻ tấn công không vượt được và người dùng không tắt được; nginx đứng trước là lớp ngoài, nên trạng thái trung thực là affected kèm action statement, hoặc vá. Mô phỏng trên máy soạn (luật của OpenVEX v0.2.0 và trang VEX của Trivy, không phải Trivy) cho thấy còn một đường mở khi chỉ có câu cho demo-pdf, và hết cảnh báo sau khi thêm câu thứ hai cho đường gọi thẳng. Xem lại bài 7.2."
          },
          {
            "question": "A deploy script verifies the image signature with the identity flags set to match anything: --certificate-identity-regexp \".*\" and --certificate-oidc-issuer-regexp \".*\". An attacker forks the repository, runs his own release workflow in the fork and signs a poisoned image. The check passes. The signature is valid and the certificate comes from the same certificate authority. What went wrong and what do you change?|||Một script deploy kiểm chữ ký ảnh với các cờ danh tính đặt là khớp mọi thứ: --certificate-identity-regexp \".*\" và --certificate-oidc-issuer-regexp \".*\". Kẻ tấn công fork kho, chạy workflow phát hành của riêng hắn trong fork và ký một ảnh độc. Lượt kiểm vẫn qua. Chữ ký hợp lệ và chứng chỉ do cùng một tổ chức cấp chứng chỉ phát hành. Sai ở đâu và bạn đổi gì?",
            "options": [
              "Nothing is wrong: a valid signature backed by a certificate from the trusted authority means that the image can be trusted|||Không sai gì: chữ ký hợp lệ kèm chứng chỉ của tổ chức cấp chứng chỉ tin cậy nghĩa là ảnh này đáng tin",
              "The attacker must have stolen the release key; rotate the signing key and verify again|||Chắc kẻ tấn công đã đánh cắp khoá phát hành; hãy đổi khoá ký rồi kiểm lại",
              "Shorten the lifetime of the certificate so that the attacker has less time to use it|||Rút ngắn thời hạn chứng chỉ để kẻ tấn công có ít thời gian dùng hơn",
              "Pin the identity: require the exact workflow URL (or a regexp anchored with ^ and $) and the exact token issuer|||Ghim danh tính: đòi đúng URL workflow (hoặc regexp neo bằng ^ và $) và đúng nơi phát hành token"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "In keyless signing (lesson 7.3) the certificate authority issues a short-lived certificate to whoever proves an identity, so a certificate and a valid signature only say \"someone with an identity signed this\". The fourth question of a verification, \"is that identity the workflow I expect?\", is the one the regexp \".*\" switches off. The attacker needs no stolen key (B): his own fork workflow has a perfectly genuine identity, just not ours. Shortening the lifetime (C) does not help, because he signs inside his own run, within minutes. On the authoring machine, with real openssl (one test CA, two certificates carrying the identity as a URI in the subject alternative name, real signatures), both certificates passed the chain check and both signatures verified; the regexp \".*\" accepted both identities; the anchored regexp accepted only labflow/api at a tag and blocked ke-xau/api-fork on a branch. Sigstore itself (Fulcio, Rekor) was not involved; this models the idea only. Neither shellcheck nor actionlint flags this kind of mistake: it is a meaning error, found by a reviewer. Review lesson 7.3.|||Với ký không khoá (bài 7.3), tổ chức cấp chứng chỉ cấp một chứng chỉ ngắn hạn cho bất kỳ ai chứng minh được một danh tính, nên chứng chỉ và chữ ký hợp lệ chỉ nói \"ai đó có một danh tính đã ký cái này\". Câu hỏi thứ tư của việc xác minh, \"danh tính đó có đúng là workflow tôi mong đợi không?\", chính là câu bị regexp \".*\" tắt đi. Kẻ tấn công không cần đánh cắp khoá (B): workflow trong fork của hắn có danh tính hoàn toàn thật, chỉ là không phải của mình. Rút ngắn thời hạn (C) vô ích, vì hắn ký ngay trong lượt chạy của hắn, trong vài phút. Trên máy soạn, với openssl thật (một CA thử, hai chứng chỉ mang danh tính dưới dạng URI trong subject alternative name, chữ ký thật), cả hai chứng chỉ đều qua kiểm chuỗi và cả hai chữ ký đều đúng; regexp \".*\" nhận cả hai danh tính; regexp neo chỉ nhận labflow/api ở một tag và chặn ke-xau/api-fork ở một nhánh. Bản thân Sigstore (Fulcio, Rekor) không tham gia; đây chỉ mô hình hoá ý tưởng. Cả shellcheck lẫn actionlint đều không bắt lỗi kiểu này: nó là lỗi về ý nghĩa, người review mới thấy. Xem lại bài 7.3."
          },
          {
            "question": "A customer reports that the release tarball of v1.4.0 contains a strange file. Your team runs the provenance check: signature valid, digest equals the subject, repository and tag as expected. A teammate says: \"provenance verified, so the file content is certainly clean\". Builds of pull-request branches and the release build share one writable cache directory. What is the right reading, and the fix?|||Một khách báo tarball phát hành v1.4.0 chứa một tệp lạ. Đội bạn chạy kiểm provenance: chữ ký đúng, digest bằng subject, kho và tag như kỳ vọng. Đồng đội nói: \"provenance đã kiểm, nên nội dung tệp chắc chắn sạch\". Các build của nhánh pull request và build phát hành dùng chung một thư mục cache có quyền ghi. Cách đọc đúng và cách sửa là gì?",
            "options": [
              "Verified provenance means the code in that commit is clean, so the customer is mistaken and probably opened a file from another download|||Provenance đã kiểm nghĩa là mã ở commit đó sạch, nên khách nhầm và có lẽ đã mở một tệp lấy từ lần tải xuống khác",
              "Provenance says where and how it was built, not that it is clean; give each build a fresh environment and scan the content|||Provenance nói tệp được dựng ở đâu và thế nào, không nói nó sạch; cho mỗi build một môi trường mới và quét cả nội dung",
              "Write the provenance by hand for every release and attach the build log; more documents make a stronger SLSA level|||Viết provenance bằng tay cho mỗi bản phát hành và đính kèm log build; càng nhiều giấy tờ thì mức SLSA càng cao",
              "Rotate the platform signing key; the signature must have been forged|||Đổi khoá ký của nền tảng; chữ ký chắc đã bị làm giả"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Provenance (a signed statement of what was built, from which repository and ref, by which builder) answers \"where from and how\", never \"is the code good\" (lesson 7.4, \"provenance does not judge code\"). The idea of SLSA Build level 3 is exactly that builds do not influence each other and the signing key is out of reach of the build steps; sharing a writable cache breaks the first half. Option A trusts the paper instead of the contents. Option C is the opposite of lesson 7.4: a hand-written statement is level 1 at best, and anyone can write one. Option D invents a forgery that never happened: the signature was honest. On the authoring machine (real openssl signatures; the platform, cache and verifier are a small simulation of the concept, not GitHub and not SLSA tooling) the provenance check printed ALLOW in both runs, and the tarball built from the shared cache contained the planted file while the one built in a fresh environment did not. Review lesson 7.4.|||Provenance (một lời khai có chữ ký về cái gì được dựng, từ kho và ref nào, bởi builder nào) trả lời \"từ đâu và thế nào\", không bao giờ trả lời \"mã có tốt không\" (bài 7.4, \"provenance không đánh giá mã\"). Ý của SLSA Build mức 3 chính là các lần build không ảnh hưởng nhau và khoá ký nằm ngoài tầm với của các bước build; dùng chung cache có quyền ghi phá nửa đầu. Phương án A tin tờ giấy thay vì nội dung. Phương án C ngược hẳn bài 7.4: một lời khai viết tay tối đa là mức 1, ai cũng viết được. Phương án D bịa ra một vụ giả mạo chưa từng có: chữ ký là trung thực. Trên máy soạn (chữ ký openssl thật; nền tảng, cache và bộ kiểm là một mô phỏng nhỏ của khái niệm, không phải GitHub và không phải công cụ SLSA) lượt kiểm provenance in CHO PHÉP ở cả hai lần chạy, và tarball dựng từ cache dùng chung chứa tệp bị cài vào còn tarball dựng ở môi trường mới thì không. Xem lại bài 7.4."
          },
          {
            "question": "A deploy script runs: cosign verify --certificate-identity 'https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0' --certificate-oidc-issuer https://token.actions.githubusercontent.com ghcr.io/labflow/api:v1.4.0, and then docker run ghcr.io/labflow/api:v1.4.0. The identity and issuer are pinned (lesson 7.3), and the check passes. Seconds later, because someone with push rights moved the tag v1.4.0 to another image, the container that starts is an unsigned image. Which change closes the gap?|||Một script deploy chạy: cosign verify --certificate-identity 'https://github.com/labflow/api/.github/workflows/release.yml@refs/tags/v1.4.0' --certificate-oidc-issuer https://token.actions.githubusercontent.com ghcr.io/labflow/api:v1.4.0, rồi docker run ghcr.io/labflow/api:v1.4.0. Danh tính và nơi phát hành đã được ghim (bài 7.3), và lượt kiểm qua. Vài giây sau, vì có người có quyền đẩy ảnh đã chuyển tag v1.4.0 sang một ảnh khác, container khởi động lại là một ảnh không có chữ ký. Thay đổi nào bịt được lỗ hổng?",
            "options": [
              "Resolve the tag to a digest once, then use that same repository@sha256:… reference for both cosign verify and docker run|||Đổi tag sang digest một lần, rồi dùng đúng tham chiếu repository@sha256:… đó cho cả cosign verify lẫn docker run",
              "Run the same cosign verify (identity and issuer flags included) twice, one before and one after docker run, both with the tag|||Chạy cùng lệnh cosign verify (kèm cờ danh tính và nơi phát hành) hai lần, một lần trước và một lần sau docker run, cả hai đều dùng tag",
              "Replace the tag by latest in both commands, because latest always points at the newest signed image|||Thay tag bằng latest trong cả hai lệnh, vì latest luôn trỏ tới ảnh đã ký mới nhất của kho",
              "Start the container first and stop it if the check later reports a problem|||Khởi động container trước và dừng nó nếu lượt kiểm sau đó báo có vấn đề"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A tag is a name that can be pointed at another image; a digest is the hash of the image content, and changing one byte gives another digest (lesson 7.5, \"the tag is a signpost, the digest is the GPS coordinate\"). The gap between \"checked\" and \"used\" is called TOCTOU (time of check to time of use). Resolving to a digest once and passing repository@sha256:… to both the check (cosign verify with its identity and issuer flags, which keyless verification requires since cosign 2.x) and the run removes the gap, because the run can only start the content that was checked. Option B shortens nothing: the second check, by tag, can pass for the new image while the old one already ran. Option C makes it worse, since latest is just another movable tag. Option D runs unverified code first, which is exactly what the gate is for. The authoring machine ran two real bash scripts against stub programs that stand in for cosign, docker and the registry (not the real tools; the stub cosign ignores the identity and issuer flags and reads only the reference, so the flags are shown for a realistic command and are not tested here, question 4 is where they are tested): the tag version \"checked\" image A and started image C; the digest version checked and started A. Review lesson 7.5.|||Tag là một cái tên có thể chỉ sang ảnh khác; digest là hàm băm của nội dung ảnh, đổi một byte là ra digest khác (bài 7.5, \"tag là biển chỉ đường, digest là toạ độ GPS\"). Khoảng hở giữa \"đã kiểm\" và \"đã dùng\" gọi là TOCTOU (time of check to time of use). Đổi sang digest một lần rồi truyền repository@sha256:… cho cả bước kiểm (cosign verify cùng các cờ danh tính và nơi phát hành, bắt buộc với xác minh keyless từ cosign 2.x) lẫn bước chạy sẽ bỏ khoảng hở, vì bước chạy chỉ có thể khởi động đúng nội dung đã kiểm. Phương án B không rút ngắn được gì: lượt kiểm thứ hai, theo tag, có thể qua cho ảnh mới trong khi ảnh cũ đã chạy rồi. Phương án C còn tệ hơn, vì latest chỉ là một tag khác cũng di chuyển được. Phương án D chạy mã chưa kiểm trước, đúng điều cánh cổng sinh ra để ngăn. Máy soạn chạy hai script bash thật với các chương trình giả đóng vai cosign, docker và registry (không phải công cụ thật; cosign giả bỏ qua cờ danh tính và nơi phát hành, chỉ đọc tham chiếu, nên các cờ có mặt cho lệnh sát thực tế chứ không được kiểm ở đây, câu 4 mới kiểm chúng): bản dùng tag \"kiểm\" ảnh A và khởi động ảnh C; bản dùng digest kiểm và khởi động A. Xem lại bài 7.5."
          },
          {
            "question": "A deploy script starts with set -eu and contains the line: cosign verify --certificate-identity \"$IDENT\" --certificate-oidc-issuer \"$ISSUER\" \"$REF\" 2>&1 | tee verify.log, followed by the deploy command. The verification fails (cosign exits 1: no matching signature), yet the deploy runs and the job is green. shellcheck reports nothing. Why, and what is the right fix?|||Một script deploy mở đầu bằng set -eu và có dòng: cosign verify --certificate-identity \"$IDENT\" --certificate-oidc-issuer \"$ISSUER\" \"$REF\" 2>&1 | tee verify.log, rồi tới lệnh deploy. Việc xác minh thất bại (cosign thoát 1: không có chữ ký khớp), vậy mà deploy vẫn chạy và job xanh. shellcheck không báo gì. Vì sao, và sửa thế nào cho đúng?",
            "options": [
              "shellcheck is clean, so the script is correct; the failed verification only affected verify.log, and the deploy step did not depend on it|||shellcheck sạch nên script đúng; lượt xác minh hỏng chỉ ảnh hưởng tệp verify.log, còn bước deploy vốn không phụ thuộc vào nó",
              "The exit code is ignored because the line has no fallback; append || true after the pipeline so that it counts|||Mã thoát bị bỏ qua vì dòng này thiếu nhánh dự phòng; thêm || true sau đường ống để nó được tính",
              "cosign must have returned 0 despite printing an error; report the bug to the cosign project|||Chắc cosign đã trả 0 dù có in lỗi; hãy báo lỗi này cho dự án cosign",
              "A pipeline returns the status of its last command (tee), so the failure is lost; use set -o pipefail so the gate fails closed|||Đường ống trả mã thoát của lệnh cuối (tee) nên lỗi bị mất; dùng set -o pipefail để cổng đóng khi lỗi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "In bash, without pipefail, the status of cmd1 | cmd2 is the status of cmd2. Here tee succeeds, so the pipeline counts as success and set -e never fires: the gate is open exactly when verification fails. shellcheck checks syntax and common slips; it cannot know that this pipeline is a security gate (lesson 7.5, \"three ways to write a gate that opens\"). Option B is nonsense: || true makes it worse by forcing success. Option C blames the tool; the log really shows cosign failing. Lesson 7.5 also gives the rule behind the fix: a gate must fail closed, any unexpected result means \"do not deploy\". On the authoring machine, with real bash 3.2 and real shellcheck 0.11.0 and a stub that always fails (not cosign), the script with set -eu printed the deploy line and exited 0, the script with set -euo pipefail stopped and exited 1, and shellcheck printed nothing for either. Review lesson 7.5.|||Trong bash, khi không có pipefail, trạng thái của cmd1 | cmd2 là trạng thái của cmd2. Ở đây tee thành công, nên đường ống được tính là thành công và set -e không bao giờ kích hoạt: cổng mở đúng lúc việc xác minh thất bại. shellcheck kiểm cú pháp và các sơ suất phổ biến; nó không thể biết đường ống này là một cổng bảo mật (bài 7.5, \"ba cách viết cửa kiểm thành cửa mở\"). Phương án B vô lý: || true làm tệ hơn vì ép thành công. Phương án C đổ lỗi cho công cụ; log cho thấy rõ cosign thật sự thất bại. Bài 7.5 còn cho luật đứng sau cách sửa: cổng phải đóng khi lỗi, mọi kết quả bất ngờ nghĩa là \"đừng deploy\". Trên máy soạn, với bash 3.2 thật, shellcheck 0.11.0 thật và một chương trình giả luôn thất bại (không phải cosign), script có set -eu in dòng deploy và thoát 0, script có set -euo pipefail dừng và thoát 1, còn shellcheck không in gì cho cả hai. Xem lại bài 7.5."
          },
          {
            "question": "The check-release job of a project passes a release folder when the sha256 of app.tgz equals the value in SHA256SUMS, a file stored in the same folder of the artifact store. Someone with write access to that store replaces both app.tgz and SHA256SUMS. The job stays green. Which change makes the gate meaningful?|||Job check-release của một dự án cho qua thư mục phát hành khi sha256 của app.tgz bằng giá trị trong SHA256SUMS, một tệp nằm cùng thư mục trong kho lưu trữ. Một người có quyền ghi vào kho đó thay cả app.tgz lẫn SHA256SUMS. Job vẫn xanh. Thay đổi nào làm cổng có ý nghĩa?",
            "options": [
              "Add a second checksum file, SHA512SUMS, next to the first one, and require that both lists match app.tgz before the job passes|||Thêm tệp băm thứ hai, SHA512SUMS, nằm cạnh tệp đầu, và đòi cả hai danh sách cùng khớp app.tgz thì job mới cho qua",
              "Move SHA256SUMS to another folder of the same artifact store, so that the two files no longer sit side by side|||Chuyển SHA256SUMS sang thư mục khác của cùng kho lưu trữ, để hai tệp không còn nằm cạnh nhau",
              "Verify the signature of SHA256SUMS with a key or identity pinned outside the release folder, then compare the digests|||Kiểm chữ ký của SHA256SUMS bằng khoá hoặc danh tính ghim bên ngoài thư mục phát hành, rồi mới so digest",
              "Run the job every hour so that tampering is noticed sooner|||Chạy job mỗi giờ để việc bị thay được phát hiện sớm hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A digest only proves integrity relative to a reference; if the reference sits where the attacker can write, he rewrites both and the comparison passes (lesson 7.6: the gate's seven rules, R2 signature and R3 digest, work together). What makes the reference trustworthy is a signature that the attacker cannot produce, checked against a key or identity that the pipeline holds somewhere he cannot reach. Options A and B keep the reference within his reach, and Option D checks a broken rule more often. On the authoring machine, with real openssl Ed25519 signatures and real sha256: the genuine folder passed both gates; the tampered folder (new app.tgz, new SHA256SUMS, the old signature copied over) passed the \"same-folder digest\" gate and was blocked by the \"verify signature with a pinned key, then compare\" gate. A pinned key is still only as safe as the key itself: the lesson lists leaked keys as something this gate does not stop. Review lesson 7.6.|||Digest chỉ chứng minh toàn vẹn so với một thứ tham chiếu; nếu thứ tham chiếu nằm nơi kẻ tấn công ghi được thì hắn viết lại cả hai và phép so vẫn qua (bài 7.6: bảy quy tắc của cổng, R2 chữ ký và R3 digest, đi cùng nhau). Cái làm thứ tham chiếu đáng tin là một chữ ký mà kẻ tấn công không tạo được, kiểm bằng khoá hoặc danh tính mà pipeline giữ ở nơi hắn không với tới. Phương án A và B giữ thứ tham chiếu trong tầm tay hắn, còn phương án D kiểm thường xuyên hơn một quy tắc đã hỏng. Trên máy soạn, với chữ ký Ed25519 của openssl thật và sha256 thật: thư mục thật qua cả hai cổng; thư mục bị thay (app.tgz mới, SHA256SUMS mới, chép chữ ký cũ sang) qua cổng \"so digest cùng thư mục\" và bị chặn bởi cổng \"kiểm chữ ký bằng khoá ghim rồi so\". Khoá ghim vẫn chỉ an toàn bằng chính khoá đó: bài liệt kê khoá bị lộ là thứ cổng này không chặn được. Xem lại bài 7.6."
          }
        ]
      },
    },
  ],
};
