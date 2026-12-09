/**
 * jenkins-gitlab-ci — Chapter 5 — Jenkins at team scale / Chương 5 — Jenkins ở quy mô đội
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T15:34. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 5 — Jenkins at team scale|||Chương 5 — Jenkins ở quy mô đội",
  description: "Mười repo, một cách build.",
  lessons: [
    {
      title: "5.1 — Shared libraries: vars, src and versioning|||5.1 — Shared library: vars, src và phiên bản",
      slug: "jgc-5-1-shared-library",
      type: "LESSON",
      isFreePreview: true,
      description: "Cấu trúc repo shared library, ghim phiên bản bằng @Library, viết bước dùng chung và test thư viện theo ba tầng.",
      content: `${SL('jgc-05-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Shared libraries</span>
<h2>A shared library turns pipeline code copied across repositories into one common handbook, and the version you pin decides what that handbook says today</h2>
<p class="lead">This lesson answers: how a library repository must be laid out, how <code>vars</code> differs from <code>src</code>, which version <code>@Library</code> really loads, and how to test a library before ten projects depend on it. Afterwards you can write a shared step, pin its version and test its logic on your own machine.</p>

<p>A first-week internship scene: you open a Jenkinsfile and find only a few lines, starting with <code>@Library('cong-ty-ci@v2') _</code> and then a call to an unfamiliar name. The build fails on a command you cannot find anywhere in the repository. That command lives in <strong>another repository</strong>: the shared library. If you do not know this mechanism, you fix the wrong place.</p>

<h3>Why it exists: ten repositories, one way to build</h3>
<p>A <strong>shared library</strong> is a Git repository of Groovy code that many Jenkinsfiles load. Picture a taxi company with a <strong>common procedure handbook</strong>. Instead of briefing every driver on airport pick-ups, the company writes one page and everybody follows it. Editing that page changes the whole company, including when you write it wrong.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">GitHub Actions 12.1</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">12.4</a>: move the repeated part to one place, pin the version on the caller side, and count the cost of maintaining shared things. This lesson skips the why and shows how Jenkins does it: a library is Groovy that runs on the controller (the coordinating machine), loaded by a name registered in Jenkins.</p></div>
<table>
<thead><tr><th></th><th>GitHub Actions</th><th>Jenkins</th></tr></thead>
<tbody>
<tr><td>Unit of reuse</td><td>reusable workflow, composite action</td><td>custom step, class, or a whole pipeline in a shared library</td></tr>
<tr><td>Caller writes</td><td><code>uses: org/repo/…@ref</code></td><td><code>@Library('name@ref') _</code></td></tr>
<tr><td>What the name points to</td><td>The repository path is in the file</td><td>A name the Jenkins administrator declared beforehand (except dynamic loading)</td></tr>
<tr><td>Rights of the shared code</td><td>Bounded by the calling job</td><td>Depends on the kind: trusted or untrusted</td></tr>
</tbody>
</table>

<h3>Layout of a library repository</h3>
<p>The three directory names are a fixed convention. Misname one and Jenkins does not see it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">vars/</span><span class="lz-v">Each <code>.groovy</code> file becomes a name callable from a pipeline. <code>vars/labflowSmoke.groovy</code> gives the step <code>labflowSmoke</code>. A <code>.txt</code> file of the same name is its help text.</span></div>
<div class="lz-layer"><span class="lz-k">src/</span><span class="lz-v">Groovy classes arranged by package, as in Java: <code>src/org/labflow/ImageTag.groovy</code>. Added to the classpath (where Groovy looks for classes).</span></div>
<div class="lz-layer"><span class="lz-k">resources/</span><span class="lz-v">Non-Groovy files (shell scripts, JSON templates), read with the <code>libraryResource</code> step.</span></div>
</div>
<p>How to choose: what a Jenkinsfile author calls directly goes in <code>vars</code>; logic with several methods or state goes in <code>src</code>; a script that runs on the agent (the build machine) goes in <code>resources</code>. File names in <code>vars</code> are camelCase (first letter lower case, later words capitalised).</p>
<p>Create <code>jgc-lab/b51</code> (the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>) containing <code>labflow-lib</code>. File <code>labflow-lib/vars/labflowSmoke.groovy</code>:</p>
<pre><code class="language-text">// Shared step: labflowSmoke baseUrl: '...', routes: ['/health']
def call(Map config = [:]) {
  def la = config.keySet().findAll { !(it in ['baseUrl', 'routes']) }
  if (la) {
    error("labflowSmoke: tham so khong biet &#36;{la}")
  }
  if (!config.baseUrl) {
    error('labflowSmoke: thieu baseUrl')
  }
  def routes = config.routes ?: ['/health']
  writeFile(file: '.labflow-smoke.sh', text: libraryResource('org/labflow/smoke.sh'))
  withEnv(["SMOKE_URL=&#36;{config.baseUrl}", "SMOKE_ROUTES=&#36;{routes.join(' ')}"]) {
    sh 'set -f; bash .labflow-smoke.sh "$SMOKE_URL" $SMOKE_ROUTES'
  }
}</code></pre>
<p>Part by part. <code>def call(Map config = [:])</code> is what Jenkins runs when someone writes <code>labflowSmoke baseUrl: …</code>; the name: value pairs are collected into a Map. The two <code>if</code> blocks reject mistyped and missing parameters with the <code>error</code> step (stop the build with a message). The <code>sh</code> line uses single quotes and passes values through environment variables, the habit from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>. <code>set -f</code> stops the shell from expanding <code>*</code> and <code>?</code> inside routes.</p>
<p>Help file <code>labflow-lib/vars/labflowSmoke.txt</code>:</p>
<pre><code class="language-text">labflowSmoke baseUrl: String, routes: List
Goi cac route GET; route tra 404, 5xx hoac khong noi duoc thi build do.</code></pre>
<p>The real script is <code>labflow-lib/resources/org/labflow/smoke.sh</code>. A smoke test calls a few core paths after a deploy:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: smoke.sh &lt;base-url&gt; &lt;route&gt;...
set -euo pipefail
goc="&#36;{1:?thieu base URL}"
shift
if [ "$#" -eq 0 ]; then
  echo "thieu route" &gt;&amp;2
  exit 2
fi
hong=0
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r" || true)"
  case "$ma" in
    404 | 5?? | 000)
      echo "HONG $r -&gt; $ma"
      hong=1
      ;;
    *) echo "OK   $r -&gt; $ma" ;;
  esac
done
exit "$hong"</code></pre>
<p>The class in <code>src</code>, file <code>labflow-lib/src/org/labflow/ImageTag.groovy</code>:</p>
<pre><code class="language-text">package org.labflow

class ImageTag implements Serializable {
  private final def steps

  ImageTag(steps) {
    this.steps = steps
  }

  String fromSha(String sha) {
    if (!(sha ==~ /[0-9a-f]{40}/)) {
      steps.error("ImageTag: can du 40 ky tu SHA, nhan '&#36;{sha}'")
    }
    return sha.take(12)
  }
}</code></pre>
<p>Two things to remember. One: a class in <code>src</code> <strong>cannot call</strong> steps such as <code>sh</code> or <code>error</code> by itself; the caller passes <code>this</code> in, stored here as <code>steps</code>. Two: a class that keeps state must declare <code>implements Serializable</code> (it can be written to disk and rebuilt), for the reason covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>. The class is wrapped by a step in <code>vars/labflowImageTag.groovy</code>:</p>
<pre><code class="language-text">import org.labflow.ImageTag

// Returns the image tag (first 12 characters of the commit SHA)
def call(String sha = env.GIT_COMMIT) {
  return new ImageTag(this).fromSha(sha)
}</code></pre>

<h3>Step by step: check the layout before pushing</h3>
<p>Step 1: also create <code>vars/labflowNodePipeline.groovy</code> (its content is in "Shared custom steps" below). Step 2: save the file below as <code>jgc-lab/b51/01-cau-truc.mjs</code>. It only checks file names and the <code>package</code> line; it does not compile Groovy:</p>
<pre><code class="language-javascript">// Check the library layout against the Shared Libraries page. Run: node 01-cau-truc.mjs [directory]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = process.argv[2] ?? fileURLToPath(new URL('labflow-lib', import.meta.url));
const tep = (d) =&gt; fs.existsSync(path.join(goc, d))
  ? fs.readdirSync(path.join(goc, d), { recursive: true })
      .filter((f) =&gt; fs.statSync(path.join(goc, d, f)).isFile()).sort()
  : [];

console.log('SOI CẤU TRÚC (đọc tệp, không phải Jenkins)');
let loi = 0;
const bao = (ok, dong) =&gt; { if (!ok) loi++; console.log(&#96;&#36;{ok ? 'ok ' : 'SAI'} &#36;{dong}&#96;); };

for (const f of tep('vars').filter((f) =&gt; f.endsWith('.groovy'))) {
  const ten = f.replace('.groovy', '');
  const camel = /^[a-z][a-zA-Z0-9]*$/.test(ten);
  const help = fs.existsSync(path.join(goc, 'vars', &#96;&#36;{ten}.txt&#96;)) ? 'có .txt' : 'chưa có .txt';
  bao(camel, &#96;vars/&#36;{f}  -&gt; bước "&#36;{ten}" (&#36;{help})&#96;);
}
for (const f of tep('src')) {
  const ma = fs.readFileSync(path.join(goc, 'src', f), 'utf8');
  const goi = ma.match(/^package&#92;s+([&#92;w.]+)/m)?.[1] ?? '';
  const dung = goi.replaceAll('.', '/') === path.dirname(f);
  bao(dung, &#96;src/&#36;{f}  -&gt; package &#36;{goi || '(thiếu)'}&#96;);
}
for (const f of tep('resources')) bao(true, &#96;resources/&#36;{f}  -&gt; libraryResource '&#36;{f}'&#96;);
console.log(&#96;số lỗi: &#36;{loi}&#96;);</code></pre>
<p>Step 3: run <code>node 01-cau-truc.mjs</code>. Result on the authoring machine (the program prints Vietnamese; "chưa có .txt" means "no .txt yet"):</p>
<div class="out">SOI CẤU TRÚC (đọc tệp, không phải Jenkins)
ok  vars/labflowImageTag.groovy  -&gt; bước "labflowImageTag" (chưa có .txt)
ok  vars/labflowNodePipeline.groovy  -&gt; bước "labflowNodePipeline" (chưa có .txt)
ok  vars/labflowSmoke.groovy  -&gt; bước "labflowSmoke" (có .txt)
ok  src/org/labflow/ImageTag.groovy  -&gt; package org.labflow
ok  resources/org/labflow/smoke.sh  -&gt; libraryResource 'org/labflow/smoke.sh'
số lỗi: 0</div>
<p>The two steps without a <code>.txt</code> still work, they just lack documentation. The Jenkins Global Variable Reference page shows <code>.txt</code> content only after a job has run successfully once.</p>

<h3>Pinning a version with @Library</h3>
<p>An administrator declares the library in Jenkins: a <strong>name</strong>, where to fetch the code (a Git repository) and a <strong>default version</strong>. The Jenkinsfile refers to it by name:</p>
<pre><code class="language-text">@Library('labflow-lib') _                          // the default version
@Library('labflow-lib@v1.0.0') _                   // tag, branch or commit SHA
@Library(['labflow-lib@v1.0.0', 'otherlib@abc1234']) _  // several libraries

@Library('labflow-lib@v1.0.0')
import org.labflow.ImageTag                        // when using a src class directly</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins or Groovy.) The <code>_</code> looks odd: a Groovy annotation (the thing starting with <code>@</code>) must be attached to something, and <code>_</code> is the placeholder when you only use <code>vars</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read @Library</span><span class="lz-d">Split the string at @ into name and version.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Look up the name</span><span class="lz-d">Find the library declared for Jenkins or for the folder.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Choose the version</span><span class="lz-d">Take the @Library version if overriding is allowed; with none written, take the default.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Fetch the code</span><span class="lz-d">The controller pulls that ref (a name pointing at a commit) from the library repository.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Run the pipeline</span><span class="lz-d">Names from vars and classes from src are usable.</span></div>
</div>
<p>Many teams manage this configuration with JCasC (Configuration as Code, Jenkins configured from YAML — covered later in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>). File <code>jgc-lab/b51/libraries.yaml</code>:</p>
<pre><code class="language-yaml">unclassified:
  # UNTRUSTED: runs inside the sandbox
  globalUntrustedLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "v1.0.0"
        implicit: false
        allowVersionOverride: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://git.example.com/labflow/labflow-lib.git"
  # TRUSTED: runs OUTSIDE the sandbox, full control of Jenkins
  globalLibraries:
    libraries:
      - name: "company-deploy"
        defaultVersion: "v3"
        allowVersionOverride: false
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://git.example.com/platform/company-deploy.git"</code></pre>
<div class="callout danger"><p><strong>The wrong key hands over all of Jenkins.</strong> The two keys differ by one word but grant very different rights:</p>
<ul>
<li><code>unclassified.globalLibraries</code> = <strong>trusted</strong> libraries: the code runs <strong>outside the sandbox</strong> (the fence that blocks dangerous calls); in the plugin source <code>isTrusted()</code> returns <code>true</code>. Whoever can push to that repository can practically control Jenkins.</li>
<li><code>unclassified.globalUntrustedLibraries</code> = <strong>untrusted</strong> libraries: the code runs inside the sandbox and <code>isTrusted()</code> returns <code>false</code>.</li>
</ul>
<p>So <code>labflow-lib</code> (your lab repository) sits under the untrusted key, matching the <em>Global Untrusted Pipeline Libraries</em> section you fill in during the lab. <code>company-deploy</code> is under <code>globalLibraries</code> to illustrate a trusted library tightly held by a platform team, with version override off; do not copy that block for your own repository.</p></div>
<p>Three switches to know: <code>implicit</code> (loaded for every pipeline without <code>@Library</code>), <code>allowVersionOverride</code> (lets a Jenkinsfile replace the default version; on by default in the plugin source) and <code>includeInChangesets</code> (shows library changes in the job's recent changes). The JCasC sample only illustrates <code>globalLibraries</code> (the trusted kind) with <code>name</code> and <code>retriever</code>. The <code>globalUntrustedLibraries</code> key follows the class name <code>GlobalUntrustedLibraries</code>; the three switches above and <code>defaultVersion</code> follow the property names in the Java code. This file was not loaded into a real Jenkins, so check it against the configuration reference page on your own Jenkins.</p>
<p>The version rule is short enough to rewrite. Save <code>03-chon-phien-ban.mjs</code> (needs <code>npm install js-yaml@4</code> in <code>jgc-lab</code>):</p>
<pre><code class="language-javascript">// SIMULATION of how Jenkins picks the library version, reading libraries.yaml itself.
import fs from 'node:fs';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync(new URL('libraries.yaml', import.meta.url), 'utf8'));
// globalLibraries = trusted, globalUntrustedLibraries = untrusted
const doc = (khoa, loai) =&gt;
  (cfg.unclassified[khoa]?.libraries ?? []).map((l) =&gt; ({ ...l, loai }));
const libs = [...doc('globalLibraries', 'trusted'),
              ...doc('globalUntrustedLibraries', 'untrusted')];

// Same branch order as LibraryConfiguration.defaultedVersion
function chon(chuoi) {
  const [ten, ban] = chuoi.split('@');
  const lib = libs.find((l) =&gt; l.name === ten);
  if (!lib) return 'LỖI: Jenkins không có thư viện tên này';
  const nhan = &#96;[&#36;{lib.loai}]&#96;.padEnd(12);
  const choDoi = lib.allowVersionOverride ?? true;
  if (ban === undefined) {
    return lib.defaultVersion
      ? &#96;&#36;{nhan}lấy &#36;{lib.defaultVersion} (mặc định)&#96;
      : &#96;&#36;{nhan}LỖI: No version specified for library &#36;{ten}&#96;;
  }
  return choDoi ? &#96;&#36;{nhan}lấy &#36;{ban} (theo @Library)&#96;
                : &#96;&#36;{nhan}LỖI: Version override not permitted for library &#36;{ten}&#96;;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã LibraryConfiguration.defaultedVersion');
for (const s of ['labflow-lib', 'labflow-lib@v1.1.0', 'labflow-lib@main',
                 'company-deploy', 'company-deploy@v3', 'labflow_lib@v1.0.0']) {
  console.log(&#96;@Library('&#36;{s}')&#96;.padEnd(34) + chon(s));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã LibraryConfiguration.defaultedVersion
@Library('labflow-lib')           [untrusted] lấy v1.0.0 (mặc định)
@Library('labflow-lib@v1.1.0')    [untrusted] lấy v1.1.0 (theo @Library)
@Library('labflow-lib@main')      [untrusted] lấy main (theo @Library)
@Library('company-deploy')        [trusted]   lấy v3 (mặc định)
@Library('company-deploy@v3')     [trusted]   LỖI: Version override not permitted for library company-deploy
@Library('labflow_lib@v1.0.0')    LỖI: Jenkins không có thư viện tên này</div>
<p>Here "MÔ PHỎNG" means simulation, "lấy" means takes, "mặc định" default and "LỖI" error. The simulation keeps exactly the four branches of the version function. It ignores implicit loading, folder libraries, caching and whether the ref really exists. Note the <code>company-deploy@v3</code> line: once overriding is forbidden, writing a version <strong>equal to the default</strong> still fails.</p>

<h3>Branch, tag or SHA? Watch it with real Git</h3>
<p>A <strong>branch</strong> is a name that moves with every commit. A <strong>tag</strong> is placed once, but someone with rights can still move it. A <strong>commit SHA</strong> (the 40-character hash of a commit) is bound to exactly one content. The script <code>02-phien-ban.sh</code> copies the library to a temporary directory, creates a repository, then renames the parameter <code>routes</code> to <code>paths</code> (a breaking change):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# REAL Git: what branch, tag and SHA point to after the library changes. Works in a temp directory.
set -euo pipefail
nguon="$(cd "$(dirname "$0")" &amp;&amp; pwd)/labflow-lib"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=lab GIT_AUTHOR_EMAIL=lab@example.invalid
export GIT_COMMITTER_NAME=lab GIT_COMMITTER_EMAIL=lab@example.invalid
export GIT_AUTHOR_DATE='2026-12-01T09:00:00Z' GIT_COMMITTER_DATE='2026-12-01T09:00:00Z'
cp -R "$nguon"/. "$tam"/
cd "$tam"
f=vars/labflowSmoke.groovy

git init -q -b main
git add .
git commit -qm 'v1: labflowSmoke nhan routes'
git tag -a v1.0.0 -m 'ban dau'
sha1="$(git rev-parse HEAD)"

# BREAKING change: parameter routes is renamed to paths
sed 's/routes/paths/g' "$f" &gt; moi &amp;&amp; mv moi "$f"
git commit -qam 'doi routes thanh paths'

xem() {
  local ref="$1" commit ten
  commit="$(git rev-parse --short "$ref^{commit}")"
  ten="$(git show "$ref:$f" | grep -oE "'baseUrl', '[a-z]+'" | cut -d"'" -f4)"
  printf '  %-9s -&gt; commit %s  tham số: %s&#92;n' "$2" "$commit" "$ten"
}

echo '--- sau khi main có thay đổi phá vỡ'
xem main main
xem v1.0.0 v1.0.0
xem "$sha1" SHA

echo '--- ai đó dời tag: git tag -f v1.0.0 main'
git tag -f -a v1.0.0 -m 'doi cho' main &gt; /dev/null
xem main main
xem v1.0.0 v1.0.0
xem "$sha1" SHA</code></pre>
<p>Run <code>chmod +x 02-phien-ban.sh</code> then <code>./02-phien-ban.sh</code> ("tham số" in the output means parameter):</p>
<div class="out">--- sau khi main có thay đổi phá vỡ
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit 0d19b1a  tham số: routes
  SHA       -&gt; commit 0d19b1a  tham số: routes
--- ai đó dời tag: git tag -f v1.0.0 main
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit e24bc41  tham số: paths
  SHA       -&gt; commit 0d19b1a  tham số: routes</div>
<p>After the first change, whoever pinned <code>v1.0.0</code> is still safe while followers of <code>main</code> are broken. After the tag is moved, only the SHA pin still gets <code>routes</code>. Your SHAs may differ if any file differs by one character.</p>
<table>
<thead><tr><th>Pin by</th><th>You gain</th><th>You lose</th><th>Fits</th></tr></thead>
<tbody>
<tr><td>Branch <code>main</code></td><td>Fixes arrive at once</td><td>Today's build differs from yesterday's although your repository did not change</td><td>Experiments, a canary project (goes first to find trouble)</td></tr>
<tr><td>Tag <code>v1.4.2</code></td><td>Readable, repeatable if the tag is locked</td><td>You must upgrade on purpose</td><td>The default for most projects</td></tr>
<tr><td>Commit SHA</td><td>Nobody can swap the content</td><td>Hard to read; upgrading needs tooling or discipline</td><td>Pipelines touching production, audit requirements</td></tr>
</tbody>
</table>
<p>To see how an organisation pins, scan the Jenkinsfiles. Create a <code>consumers/</code> directory (a consumer is a user of the library) with four files:</p>
<pre><code class="language-text">// consumers/labflow-web.Jenkinsfile
@Library('labflow-lib') _
labflowNodePipeline()

// consumers/labflow-iot.Jenkinsfile
@Library('labflow-lib@main') _
labflowNodePipeline label: 'linux'

// consumers/labflow-ai.Jenkinsfile
@Library('labflow-lib@3f2c1b0a9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a') _
labflowNodePipeline()</code></pre>
<p>The fourth file, <code>consumers/labflow-api.Jenkinsfile</code> (the SHA above in <code>labflow-ai</code> is made up for the exercise):</p>
<pre><code class="language-text">@Library('labflow-lib@v1.0.0') _
// … full content in "Shared custom steps" below</code></pre>
<p>Then save <code>04-soi-ghim.mjs</code> and run it:</p>
<pre><code class="language-javascript">// Scan Jenkinsfiles of many repos: how does each pin the library? Matches TEXT, does not understand Groovy.
import fs from 'node:fs';

const thuMuc = new URL('consumers/', import.meta.url);
const loai = (ban) =&gt; {
  if (ban === undefined) return 'KHÔNG GHIM  (đi theo mặc định của Jenkins)';
  if (/^[0-9a-f]{40}$/.test(ban)) return 'commit SHA  (không đổi được)';
  if (/^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(ban)) return 'giống tag   (dời được nếu không khoá)';
  return 'nhánh/khác  (trôi theo mỗi commit)';
};
for (const f of fs.readdirSync(thuMuc).sort()) {
  const ma = fs.readFileSync(new URL(f, thuMuc), 'utf8');
  for (const [, trong] of ma.matchAll(/@Library&#92;(([^)]*)&#92;)/g)) {
    for (const [, s] of trong.matchAll(/['"]([^'"]+)['"]/g)) {
      const [ten, ban] = s.split('@');
      const hien = ban?.length === 40 ? ban.slice(0, 12) + '…' : ban ?? '-';
      console.log(&#96;&#36;{f.replace('.Jenkinsfile', '').padEnd(13)}&#36;{ten}@&#36;{hien}&#96;.padEnd(40) + loai(ban));
    }
  }
}</code></pre>
<div class="out">labflow-ai   labflow-lib@3f2c1b0a9d8e…  commit SHA  (không đổi được)
labflow-api  labflow-lib@v1.0.0         giống tag   (dời được nếu không khoá)
labflow-iot  labflow-lib@main           nhánh/khác  (trôi theo mỗi commit)
labflow-web  labflow-lib@-              KHÔNG GHIM  (đi theo mặc định của Jenkins)</div>
<p>"KHÔNG GHIM" means not pinned, "giống tag" looks like a tag. This tool only reads text: it misses the dynamic <code>library</code> step and implicit libraries, and cannot tell whether a name like <code>v1.0.0</code> is a tag or a branch.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I pinned v1.0.0, so the build cannot change."</strong> A tag can be moved (you just saw it), and an implicitly loaded library can still bring other code in. Avoid it: protect tags on the Git server (GitLab calls this protected tags), never move a published tag, release a new tag for a fix, and pin a SHA where it is sensitive.</p></div>

<h3>Shared custom steps</h3>
<p>This is <code>consumers/labflow-api.Jenkinsfile</code>, using both steps written above:</p>
<pre><code class="language-text">@Library('labflow-lib@v1.0.0') _
pipeline {
  agent { label 'linux' }
  stages {
    stage('Tag') {
      steps {
        script {
          env.IMAGE_TAG = labflowImageTag()
        }
      }
    }
    stage('Smoke') {
      steps {
        labflowSmoke baseUrl: 'http://127.0.0.1:20420', routes: ['/health', '/api/rooms']
      }
    }
  }
}</code></pre>
<p><code>labflowSmoke …</code> is called directly in <code>steps</code> like any step. <code>labflowImageTag()</code> returns a value to assign, so it must sit inside <code>script { }</code>. Likewise a method call such as <code>log.info 'x'</code> needs <code>script</code> in declarative. <code>env.GIT_COMMIT</code> exists only when the job checks code out of Git; with a pipeline pasted into the job configuration it is empty.</p>
<p>A library can also package <strong>a whole pipeline</strong>. File <code>vars/labflowNodePipeline.groovy</code>:</p>
<pre><code class="language-text">// A whole declarative pipeline packaged in the library
def call(Map config = [:]) {
  pipeline {
    agent { label config.label ?: 'linux' }
    options { timeout(time: 20, unit: 'MINUTES') }
    stages {
      stage('Test') {
        steps {
          sh 'npm ci'
          sh 'npm test'
        }
      }
    }
  }
}</code></pre>
<p>The web repository then needs two lines: <code>@Library(…) _</code> and <code>labflowNodePipeline()</code>. The documented limit: for declarative, a library can define only an <strong>entire</strong> <code>pipeline</code> block (not a fragment of a stage), inside a <code>call</code> method in <code>vars</code>, and each build can run only one declarative pipeline.</p>
<p>Before running this step for real: <code>npm ci</code> requires a <code>package-lock.json</code>. The lab LabFlow has none, so run <code>npm install</code> once and commit the lock file, or try it on a repository that already has one.</p>
<p>There are three sizes of sharing; pick the smallest that does the job:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">One step (labflowSmoke)</div><div class="lz-nsub">The repository still decides its stages. Easy to read, easy to drop.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A class in src (ImageTag)</div><div class="lz-nsub">A rule with many branches used by several steps. Users need not know it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A whole pipeline (labflowNodePipeline)</div><div class="lz-nsub">Every repository is identical. In exchange, a project that differs slightly starts adding parameters.</div></div></div>
</div>
<p><strong>What if</strong> the library did not check unknown keys and v2 renamed <code>routes</code> to <code>paths</code>? An old caller still passes <code>routes</code>, the library ignores it and falls back to <code>/health</code>. The build is <strong>green</strong> but the important routes are no longer checked. The first two <code>if</code> blocks of <code>labflowSmoke</code> turn that silent failure into a loud one.</p>
<p>There is also dynamic loading with the step <code>library 'labflow-lib@v1.0.0'</code>, where the version can be computed at run time. The price: you cannot <code>import</code> classes from <code>src</code>, and the step cannot override the version of an implicitly loaded library. Prefer <code>@Library</code> by default because reading the file shows it.</p>

<h3>Testing the library: three levels</h3>
<p>One wrong line in a library turns every project following that version red. Test at three levels, cheapest first:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 1 — plain script</span><span class="lz-v">Logic in <code>resources/*.sh</code> (or a separate program): shellcheck and tests run in seconds, no Jenkins.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 — Groovy unit test</span><span class="lz-v">JenkinsPipelineUnit fakes the steps and checks that a step in <code>vars</code> calls the right things.</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 — real Jenkins</span><span class="lz-v">A trial repository pointing at a library branch: catches sandbox, CPS and missing-plugin errors.</span></div>
</div>
<p><strong>Level 1</strong> runs right now. <code>05-smoke.test.mjs</code> starts a fake "LabFlow" on port 20420 and runs the very <code>smoke.sh</code> the library will send to the agent (needs <code>bash</code> and <code>curl</code>; on Windows use WSL):</p>
<pre><code class="language-javascript">// Test the library's LOGIC: run the script in resources/ against a fake server. Run: node --test 05-smoke.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('labflow-lib/resources/org/labflow/smoke.sh', import.meta.url));
const goc = 'http://127.0.0.1:20420';
// Fake "LabFlow": /health 200, /api/rooms needs login (401), everything else 404
const server = http.createServer((req, res) =&gt; {
  res.statusCode = req.url === '/health' ? 200 : req.url === '/api/rooms' ? 401 : 404;
  res.end();
});
before(() =&gt; new Promise((ok) =&gt; server.listen(20420, '127.0.0.1', ok)));
after(() =&gt; server.close());

const chay = (...args) =&gt; new Promise((ok) =&gt; {
  execFile('bash', [script, ...args], { timeout: 10000 },
    (e, stdout, stderr) =&gt; ok({ ma: e ? e.code : 0, ra: stdout + stderr }));
});

test('route có mặt (200, 401) thì mã thoát 0', async () =&gt; {
  const r = await chay(goc, '/health', '/api/rooms');
  assert.equal(r.ma, 0, r.ra);
});
test('một route 404 thì mã thoát 1 và nêu tên route', async () =&gt; {
  const r = await chay(goc, '/health', '/api/devices');
  assert.equal(r.ma, 1);
  assert.match(r.ra, /HONG &#92;/api&#92;/devices -&gt; 404/);
});
test('không nối được máy chủ thì đỏ, không xanh nhầm', async () =&gt; {
  const r = await chay('http://127.0.0.1:20421', '/health');
  assert.equal(r.ma, 1);
  assert.match(r.ra, /-&gt; 000/);
});
test('quên truyền route thì mã thoát 2', async () =&gt; {
  const r = await chay(goc);
  assert.equal(r.ma, 2);
});</code></pre>
<p>Run <code>node --test --test-reporter=spec 05-smoke.test.mjs</code>. One run on the authoring machine (macOS arm64, Node 26.8.1); your timings will differ. The four test names say: routes present exit 0; a 404 exits 1 and names the route; an unreachable server fails rather than passing by mistake; no routes exits 2.</p>
<div class="out">✔ route có mặt (200, 401) thì mã thoát 0 (40.446125ms)
✔ một route 404 thì mã thoát 1 và nêu tên route (27.405625ms)
✔ không nối được máy chủ thì đỏ, không xanh nhầm (25.526917ms)
✔ quên truyền route thì mã thoát 2 (4.185166ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 173.080167</div>
<p>Static check with shellcheck and a re-read of the YAML: save <code>06-kiem.sh</code> and run <code>bash 06-kiem.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Static check of the library's shell script and a re-read of the YAML config.
set -euo pipefail
cd "$(dirname "$0")"
shellcheck labflow-lib/resources/org/labflow/smoke.sh &amp;&amp; echo 'shellcheck smoke.sh: 0 cảnh báo'
node -e "
const y = require('js-yaml');
const d = y.load(require('fs').readFileSync('libraries.yaml', 'utf8'));
for (const k of ['globalUntrustedLibraries', 'globalLibraries'])
  console.log('unclassified.' + k + ':', d.unclassified[k].libraries.map((l) =&gt; l.name).join(', '));
"</code></pre>
<div class="out">shellcheck smoke.sh: 0 cảnh báo
unclassified.globalUntrustedLibraries: labflow-lib
unclassified.globalLibraries: company-deploy</div>
<p>Treating 401 as green is deliberate: a route asking for login is a <em>route that is mounted</em>. A real cuongthai.com story: on 02/07/2026 production ran an old build that had not mounted <code>/api/v1/gifs</code> and returned 404; the project then added a smoke test that blocks on 404. <code>labflowSmoke</code> packages that kind of check so every repository has it.</p>
<p><strong>Level 2</strong>: <strong>JenkinsPipelineUnit</strong> is a testing library that runs pipeline code as ordinary Groovy, with each step replaced by a fake (mock). File <code>labflow-lib/test/groovy/LabflowSmokeTest.groovy</code>:</p>
<pre><code class="language-text">import com.lesfurets.jenkins.unit.BasePipelineTest
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test

import static org.junit.jupiter.api.Assertions.assertTrue

class LabflowSmokeTest extends BasePipelineTest {

  @Override
  @BeforeEach
  void setUp() {
    super.setUp()
    // libraryResource is not registered by default: fake it
    helper.registerAllowedMethod('libraryResource', [String]) { 'echo gia' }
  }

  @Test
  void goiShKhiDuThamSo() {
    def step = loadScript('vars/labflowSmoke.groovy')
    step.call([baseUrl: 'http://127.0.0.1:20420', routes: ['/health']])
    printCallStack()
    assertTrue(helper.callStack.any { it.methodName == 'sh' })
    assertJobStatusSuccess()
  }

  @Test
  void thamSoGoSaiThiDo() {
    def step = loadScript('vars/labflowSmoke.groovy')
    step.call([baseUrl: 'http://127.0.0.1:20420', route: ['/health']])
    assertJobStatusFailure()
  }
}</code></pre>
<p>File <code>labflow-lib/build.gradle</code> (Gradle is a Java/Groovy build tool):</p>
<pre><code class="language-text">plugins {
  id 'groovy'
}

repositories {
  mavenCentral()
  maven { url 'https://repo.jenkins-ci.org/releases/' }
}

dependencies {
  testImplementation 'com.lesfurets:jenkins-pipeline-unit:1.31'
  testImplementation 'org.codehaus.groovy:groovy-all:2.4.21'
  testImplementation 'org.junit.jupiter:junit-jupiter:6.1.1'
  testRuntimeOnly 'org.junit.platform:junit-platform-launcher:6.1.1'
}

sourceSets {
  test {
    groovy { srcDirs = ['test/groovy'] }
  }
}

test {
  useJUnitPlatform()
}</code></pre>
<p>The pin is <code>jenkins-pipeline-unit:1.31</code>, the newest release on repo.jenkins-ci.org at the time of writing (metadata updated 25/11/2026). A README example may show a far older number, so do not copy it unchecked. Groovy 2.4.21 and JUnit 6.1.1 were compared with the POM and the <code>build.gradle</code> at tag <code>v1.31</code>; this release requires Java 21. <strong>This file has not been run.</strong></p>
<pre><code class="language-bash">cd labflow-lib
gradle test</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Groovy, Gradle or JenkinsPipelineUnit package) — on your machine you should see:</strong> after installing JDK 21 and Gradle from their official pages, Gradle downloads the dependencies and runs two tests; the call stack printed by <code>printCallStack()</code> lists <code>libraryResource</code>, <code>writeFile</code>, <code>withEnv</code>, <code>sh</code>. <strong>Done when:</strong> both tests pass; changing <code>route</code> to <code>routes</code> in the second test turns it red. If Gradle reports compile or version errors, compare with the JenkinsPipelineUnit README at the time you do it.</p></div>
<div class="callout warn"><p><strong>The mock differs from reality in a dangerous spot:</strong> in the <code>BasePipelineTest</code> source at tag <code>v1.31</code>, the fake <code>error</code> step only marks the build FAILURE and <strong>does not throw</strong>, so the code after it keeps running. On real Jenkins, <code>error</code> stops the flow. That is why the test uses <code>assertJobStatusFailure()</code>, and you must not conclude "nothing runs after error" from this test.</p></div>
<p><strong>Level 3</strong>: push the change to a library branch and let a trial job call <code>@Library('labflow-lib@branch-name') _</code> (version override must be allowed). The <strong>Replay</strong> button (rerun with temporarily edited code) can edit library code too, but per the documentation it does not work with trusted libraries and cannot change files in <code>resources</code>.</p>

<h3>Putting it on your lab Jenkins</h3>
<p>Create an empty GitLab.com project named <code>labflow-lib</code> and push the code (use your account name):</p>
<pre><code class="language-bash">cd jgc-lab/b51/labflow-lib
git init -b main
git add vars src resources test build.gradle
git commit -m "labflow-lib: smoke, image tag, node pipeline"
git tag -a v1.0.0 -m "v1.0.0"
git remote add origin https://gitlab.com/&lt;tai-khoan&gt;/labflow-lib.git
git push -u origin main v1.0.0</code></pre>
<p>In Jenkins: Manage Jenkins » System » <em>Global Untrusted Pipeline Libraries</em>. Name <code>labflow-lib</code>, Default version <code>v1.0.0</code>, Modern SCM → Git → repository URL (add a read-only credential for a private repository). Create a pipeline job that reads its Jenkinsfile from Git, with the content of <code>labflow-api</code>, and change <code>baseUrl</code> to an address the <em>agent</em> can reach (<code>127.0.0.1</code> inside an agent container is that container).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> near the top of the Console Output a part that loads the library <code>labflow-lib</code> with its version; the Smoke stage prints one OK or HONG line per route. If the sandbox blocks a call, read the signature as in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a> and change the code before thinking about approval. <strong>Done when:</strong> the build is green with real routes and red once you add the route <code>/khong-co</code>.</p></div>

<h3>Trusted and untrusted: the attacker's view</h3>
<table>
<thead><tr><th></th><th>Global trusted</th><th>Global untrusted</th><th>Folder (a job folder)</th></tr></thead>
<tbody>
<tr><td>JCasC key (<code>unclassified.…</code>)</td><td><code>globalLibraries</code></td><td><code>globalUntrustedLibraries</code></td><td>Declared on each folder</td></tr>
<tr><td>Sandbox</td><td>No</td><td>Yes</td><td>Yes (always untrusted)</td></tr>
<tr><td>Who configures it</td><td>Holders of <code>Overall/RunScripts</code></td><td>Manage permission is enough</td><td>Whoever can configure the folder</td></tr>
<tr><td>Who can use it</td><td>Every job</td><td>Every job</td><td>Jobs in the folder and subfolders</td></tr>
</tbody>
</table>
<p>The official documentation warns plainly: with a trusted library, <em>anyone able to push commits to that repository could obtain unlimited access to Jenkins</em>. An attacker need not attack Jenkins at all: taking over one Git account that can push to the library, then waiting for the next build of a project following <code>main</code>, is enough. Defences: protected main branch and tags, mandatory review, few people with push rights, two-factor login, SHA pins for important projects. A trusted library that allows version override also lets a Jenkinsfile editor pick an unreviewed ref of that repository, so consider turning <code>allowVersionOverride</code> off.</p>
<p>One more thing: do not use <code>@Grab</code> (downloading Java libraries at run time) in a shared library. The documentation does not recommend it; if you need an external tool, install it on the agent and call it with <code>sh</code>. Permissions come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>. GitLab solves sharing with <code>include</code> and components, covered later in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>.</p>

<h3>What about cuongthai.com?</h3>
<div class="note-ct"><p><strong>Not needed yet.</strong> The project has one VPS and a deploy script run by hand; the smoke test that blocks on 404 is already part of that process. "Shared" only needs to be a script file in the repository. A shared library pays off when there are <em>many</em> repositories and people on one Jenkins and you have copied the same block a third time — for instance an outsourcing team with separate API, web and IoT services. The 23/09/2026 lesson (the deploy script pushed <code>HEAD</code> at push time instead of the commit it had deployed) applies too: lock the exact SHA, do not follow a moving name.</p></div>

<h3>How companies do it</h3>
<ul>
<li>A platform team owns the library repository, changes go through merge requests, and tests run in the library's own CI.</li>
<li>Releases are numbered: breaking changes raise the first number, features the middle one, fixes the last (SemVer), with release notes.</li>
<li>Upgrades are gradual: one canary project takes the new version first, others follow once it holds.</li>
<li>Old parameters are removed in two steps: one release warns and still accepts, the next major release deletes.</li>
<li>Typical intern tasks: "the pipeline fails in a library step, find which version caused it", "add a scan step to the library", "turn the block copied in three Jenkinsfiles into one step".</li>
</ul>
<p>When a build goes red in your first week: read the <code>@Library</code> line for name and version, check the start of the log for the version actually loaded, open the library repository <strong>at that ref</strong> (not <code>main</code>), and find the file in <code>vars</code> named like the failing step.</p>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "What is a shared library, and how do vars and src differ?"</strong></p>
<p>Sample answer: a Groovy repository shared by many pipelines; <code>vars</code> holds steps called directly from a Jenkinsfile, <code>src</code> holds classes by package, <code>resources</code> holds files read with <code>libraryResource</code>. Follow-up: "How does a class in src call <code>sh</code>?" (it receives <code>this</code>/steps from the caller). Common mistake: calling a shared library a kind of plugin.</p>
<p><strong>Fresher — "Why pin the library version?"</strong></p>
<p>Sample answer: so builds are repeatable and library changes do not flow into projects by themselves; pin a protected tag or a SHA. Follow-up: "Can a tag change?" (yes, unless locked). Common mistake: "pin <code>main</code> to always be current".</p>
<p><strong>1–2 years — "How do you test a shared library?"</strong></p>
<p>Sample answer: move logic into scripts and test them directly, unit test steps with JenkinsPipelineUnit, then run for real through a trial job pointing at a branch. Follow-up: "Unit tests pass but it fails on Jenkins, why?" (mocks have no sandbox, CPS or plugins; the fake <code>error</code> does not stop). Common mistake: "edit <code>main</code> and see which jobs go red".</p>
<p><strong>3+ years — "What is the risk of trusted libraries and how do you manage it?"</strong></p>
<p>Sample answer: they run outside the sandbox, so push rights on the repository are close to Jenkins administrator rights; keep the trusted part tiny and the rest untrusted or per folder; protect branches and tags, review, control version override. Follow-up: "A breaking change across 40 repositories?" (new major version, keep the old one, scan who pins what, upgrade in waves). Common mistake: talking only about Groovy syntax.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>jgc-lab/b51</code> from the files above, run <code>node 01-cau-truc.mjs</code> and <code>node --test --test-reporter=spec 05-smoke.test.mjs</code>.</li>
<li>Add a rule to <code>smoke.sh</code>: on code 502 the failure line ends with <code>(proxy)</code>, for example <code>HONG /api/gateway -&gt; 502 (proxy)</code>, and the build still fails. Write the test first: make the fake server return 502 on route <code>/api/gateway</code>, check exit code 1 and match exactly <code>/-&gt; 502 &#92;(proxy&#92;)/</code>. See it red, then change the script to make it green.</li>
<li>Run <code>./02-phien-ban.sh</code>, predicting each line before comparing.</li>
<li>Change <code>labflow-iot</code> to <code>@v1.0.0</code> and rerun <code>node 04-soi-ghim.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> the test output shows <code>tests 5</code> and <code>fail 0</code>; <code>shellcheck</code> reports nothing; <code>labflow-iot</code> is classified as looking like a tag.</p></div>

<h4>✅ Solutions to steps 2, 3, 4 (read after trying)</h4>
<p><strong>Step 2, first half — test first.</strong> In <code>05-smoke.test.mjs</code>, replace the fake server block so it has the extra 502 line, then add one test at the end of the file:</p>
<pre><code class="language-javascript">const server = http.createServer((req, res) =&gt; {
  res.statusCode = req.url === '/health' ? 200
    : req.url === '/api/rooms' ? 401
    : req.url === '/api/gateway' ? 502   // added: 502 for /api/gateway
    : 404;
  res.end();
});</code></pre>
<pre><code class="language-javascript">test('route 502 thì mã thoát 1 và gợi ý (proxy)', async () =&gt; {
  const r = await chay(goc, '/health', '/api/gateway');
  assert.equal(r.ma, 1, r.ra);
  assert.match(r.ra, /-&gt; 502 &#92;(proxy&#92;)/);
});</code></pre>
<p>Run it while <code>smoke.sh</code> is unchanged. The new test must be red: the exit code is already 1 (thanks to the <code>5??</code> pattern) but the printed line has no <code>(proxy)</code>. Result (failure details trimmed):</p>
<div class="out">✔ route có mặt (200, 401) thì mã thoát 0 (33.344833ms)
✔ một route 404 thì mã thoát 1 và nêu tên route (26.76175ms)
✔ không nối được máy chủ thì đỏ, không xanh nhầm (18.185709ms)
✔ quên truyền route thì mã thoát 2 (4.139375ms)
✖ route 502 thì mã thoát 1 và gợi ý (proxy) (30.788666ms)
ℹ tests 5
ℹ suites 0
ℹ pass 4
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 188.579333</div>
<p><strong>Second half — change the script.</strong> Replace the <code>case</code> block in <code>smoke.sh</code>:</p>
<pre><code class="language-bash">  case "$ma" in
    # 502 comes FIRST: it also matches the 5?? pattern below
    502)
      echo "HONG $r -&gt; $ma (proxy)"
      hong=1
      ;;
    404 | 5?? | 000)
      echo "HONG $r -&gt; $ma"
      hong=1
      ;;
    *) echo "OK   $r -&gt; $ma" ;;
  esac</code></pre>
<p><code>case</code> runs only the <strong>first</strong> branch that matches. <code>502</code> also matches <code>5??</code>, so a new branch placed after it never runs. Forget <code>hong=1</code> in the new branch and a 502 is printed while the build stays green; the exit-code-1 assertion in the test catches exactly that.</p>
<p>Run the tests again, then <code>shellcheck</code> (printing nothing means it passed):</p>
<div class="out">✔ route có mặt (200, 401) thì mã thoát 0 (52.6505ms)
✔ một route 404 thì mã thoát 1 và nêu tên route (25.25475ms)
✔ không nối được máy chủ thì đỏ, không xanh nhầm (14.667583ms)
✔ quên truyền route thì mã thoát 2 (3.787375ms)
✔ route 502 thì mã thoát 1 và gợi ý (proxy) (26.510542ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 217.928083</div>
<p><strong>Step 3 — expected result.</strong> What you need to predict is the parameter column ("tham số") and which line changes commit:</p>
<div class="out">--- sau khi main có thay đổi phá vỡ
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit 0d19b1a  tham số: routes
  SHA       -&gt; commit 0d19b1a  tham số: routes
--- ai đó dời tag: git tag -f v1.0.0 main
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit e24bc41  tham số: paths
  SHA       -&gt; commit 0d19b1a  tham số: routes</div>
<p>Before the tag moves: <code>main</code> gets <code>paths</code>, while <code>v1.0.0</code> and the SHA keep <code>routes</code>. After it moves: <code>v1.0.0</code> follows <code>main</code> and only the SHA stays put. Your commit hashes may differ from these, especially if you already edited <code>smoke.sh</code> in step 2 (the script copies the whole library); what must match is which lines <em>share a commit</em>.</p>
<p><strong>Step 4 — expected result</strong> after changing the first line of <code>consumers/labflow-iot.Jenkinsfile</code> to <code>@Library('labflow-lib@v1.0.0') _</code>:</p>
<div class="out">labflow-ai   labflow-lib@3f2c1b0a9d8e…  commit SHA  (không đổi được)
labflow-api  labflow-lib@v1.0.0         giống tag   (dời được nếu không khoá)
labflow-iot  labflow-lib@v1.0.0         giống tag   (dời được nếu không khoá)
labflow-web  labflow-lib@-              KHÔNG GHIM  (đi theo mặc định của Jenkins)</div>
<p>Only the <code>labflow-iot</code> line changes, from "nhánh/khác" (branch/other) to "giống tag" (looks like a tag). <code>labflow-web</code> is still unpinned: that would be the next job on a real repository.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Shared library</span><span class="v">A Groovy repository that many pipelines load.</span></div>
<div class="kv"><span class="k">Global variable (in vars)</span><span class="v">A file in vars, callable like a step.</span></div>
<div class="kv"><span class="k">Default version</span><span class="v">Used when @Library names no version.</span></div>
<div class="kv"><span class="k">Implicit load</span><span class="v">The library is available to every pipeline without declaring it.</span></div>
<div class="kv"><span class="k">Trusted library</span><span class="v">Runs outside the sandbox with very high rights.</span></div>
<div class="kv"><span class="k">Mock</span><span class="v">A fake step so tests need no Jenkins.</span></div>
<div class="kv"><span class="k">SemVer (semantic versioning)</span><span class="v">Three numbers: breaking, feature, fix.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>vars</code> is what people call, <code>src</code> the classes behind it, <code>resources</code> the files carried along.</li>
<li><code>@Library('name@ref')</code> decides which code runs; with no ref, Jenkins configuration decides.</li>
<li>Branches drift, tags can be moved unless locked, SHAs are fixed.</li>
<li>Reject unknown parameters and fail loudly; never let a default hide a mistake.</li>
<li>Test at three levels: plain script, JenkinsPipelineUnit, then real Jenkins.</li>
<li>Push rights on a trusted library must be guarded like administrator rights.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Extending with Shared Libraries</span><span class="lc-sub">Layout, @Library, trusted and untrusted libraries, Replay.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/JenkinsPipelineUnit" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">JenkinsPipelineUnit</span><span class="lc-sub">Unit testing pipelines and library steps with mocked steps.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-groovy-lib/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Groovy Libraries plugin</span><span class="lc-sub">The plugin behind shared libraries and its releases.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/pipeline-groovy-lib-plugin/blob/master/src/main/java/org/jenkinsci/plugins/workflow/libs/LibraryConfiguration.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">LibraryConfiguration.java</span><span class="lc-sub">The source of the version rule and the default values.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/configuration-as-code-plugin/tree/master/demos/pipeline-groovy-lib" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JCasC demo — pipeline-groovy-lib</span><span class="lc-sub">Declaring global libraries in YAML.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Shared library</span>
<h2>Shared library biến đoạn pipeline bị chép khắp các repo thành một sổ tay chung, và phiên bản bạn ghim quyết định hôm nay sổ tay đó viết gì</h2>
<p class="lead">Bài này trả lời: repo thư viện phải xếp thư mục thế nào, <code>vars</code> và <code>src</code> khác nhau ra sao, <code>@Library</code> lấy đúng bản nào, và làm sao thử thư viện trước khi mười dự án cùng dùng. Học xong, bạn viết được một bước dùng chung, ghim phiên bản cho nó và test được phần logic ngay trên máy mình.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): bạn mở một Jenkinsfile và chỉ thấy vài dòng, bắt đầu bằng <code>@Library('cong-ty-ci@v2') _</code>, rồi gọi một cái tên lạ. Build đỏ ở một lệnh bạn không tìm thấy ở đâu trong repo. Lệnh đó nằm ở <strong>một repo khác</strong>: thư viện dùng chung. Không biết cơ chế này thì bạn sửa sai chỗ.</p>

<h3>Vì sao cần: mười repo, một cách build</h3>
<p><strong>Shared library</strong> (thư viện dùng chung) là một repo Git chứa mã Groovy mà nhiều Jenkinsfile cùng nạp vào. Liên tưởng: một hãng taxi có <strong>sổ tay quy trình chung</strong>. Thay vì dặn riêng từng tài xế cách đón khách ở sân bay, hãng viết một trang, ai cũng làm theo. Sửa trang đó là sửa cho cả hãng, kể cả khi bạn viết sai.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">GitHub Actions 12.1</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">12.4</a>: tách phần lặp ra một nơi, ghim phiên bản bên gọi, và tính cả công bảo trì thứ dùng chung. Bài này không nhắc lại lý do, mà đi vào cách Jenkins làm: thư viện là mã Groovy chạy trên controller (máy điều phối), nạp bằng tên đã đăng ký trong Jenkins.</p></div>
<table>
<thead><tr><th></th><th>GitHub Actions</th><th>Jenkins</th></tr></thead>
<tbody>
<tr><td>Đơn vị dùng lại</td><td>reusable workflow, composite action</td><td>bước tuỳ chỉnh, lớp, hoặc cả pipeline trong shared library</td></tr>
<tr><td>Bên gọi viết</td><td><code>uses: org/repo/…@ref</code></td><td><code>@Library('tên@ref') _</code></td></tr>
<tr><td>Tên trỏ tới đâu</td><td>Đường dẫn repo nằm ngay trong tệp</td><td>Tên được quản trị Jenkins khai báo trước (trừ cách nạp động)</td></tr>
<tr><td>Quyền của mã dùng chung</td><td>Theo quyền của job bên gọi</td><td>Tuỳ loại: trusted (tin cậy) hoặc untrusted (không tin cậy)</td></tr>
</tbody>
</table>

<h3>Cấu trúc repo thư viện</h3>
<p>Tên ba thư mục là quy ước cố định. Đặt sai tên thì Jenkins không thấy.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">vars/</span><span class="lz-v">Mỗi tệp <code>.groovy</code> thành một tên gọi được trong pipeline. <code>vars/labflowSmoke.groovy</code> cho bước <code>labflowSmoke</code>. Tệp <code>.txt</code> cùng tên là tài liệu trợ giúp.</span></div>
<div class="lz-layer"><span class="lz-k">src/</span><span class="lz-v">Lớp Groovy xếp theo package (gói) như Java: <code>src/org/labflow/ImageTag.groovy</code>. Được thêm vào classpath (nơi Groovy tìm lớp).</span></div>
<div class="lz-layer"><span class="lz-k">resources/</span><span class="lz-v">Tệp không phải Groovy (script shell, JSON mẫu), đọc bằng step <code>libraryResource</code>.</span></div>
</div>
<p>Cách chọn: người viết Jenkinsfile gọi thẳng cái gì thì để ở <code>vars</code>; logic nhiều hàm, cần trạng thái thì để ở <code>src</code>; script chạy trên agent (máy chạy build) thì để ở <code>resources</code>. Tên tệp trong <code>vars</code> viết kiểu camelCase (chữ đầu thường, từ sau viết hoa chữ đầu).</p>
<p>Tạo thư mục <code>jgc-lab/b51</code> (lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>), trong đó có <code>labflow-lib</code>. Tệp <code>labflow-lib/vars/labflowSmoke.groovy</code>:</p>
<pre><code class="language-text">// Bước dùng chung: labflowSmoke baseUrl: '...', routes: ['/health']
def call(Map config = [:]) {
  def la = config.keySet().findAll { !(it in ['baseUrl', 'routes']) }
  if (la) {
    error("labflowSmoke: tham so khong biet &#36;{la}")
  }
  if (!config.baseUrl) {
    error('labflowSmoke: thieu baseUrl')
  }
  def routes = config.routes ?: ['/health']
  writeFile(file: '.labflow-smoke.sh', text: libraryResource('org/labflow/smoke.sh'))
  withEnv(["SMOKE_URL=&#36;{config.baseUrl}", "SMOKE_ROUTES=&#36;{routes.join(' ')}"]) {
    sh 'set -f; bash .labflow-smoke.sh "$SMOKE_URL" $SMOKE_ROUTES'
  }
}</code></pre>
<p>Đọc từng phần. <code>def call(Map config = [:])</code> là hàm Jenkins chạy khi ai đó viết <code>labflowSmoke baseUrl: …</code>; các cặp tên: giá trị được gom thành một Map (bảng khoá và giá trị). Hai khối <code>if</code> chặn tham số gõ sai và tham số thiếu bằng step <code>error</code> (dừng build kèm thông báo). Dòng <code>sh</code> dùng nháy đơn, giá trị đi qua biến môi trường, đúng thói quen ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>. <code>set -f</code> tắt việc shell tự khai triển ký tự <code>*</code>, <code>?</code> trong route.</p>
<p>Tệp trợ giúp <code>labflow-lib/vars/labflowSmoke.txt</code>:</p>
<pre><code class="language-text">labflowSmoke baseUrl: String, routes: List
Goi cac route GET; route tra 404, 5xx hoac khong noi duoc thi build do.</code></pre>
<p>Script thật nằm ở <code>labflow-lib/resources/org/labflow/smoke.sh</code>. Smoke test (kiểm khói) là gọi thử vài đường dẫn cốt lõi sau khi deploy:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: smoke.sh &lt;base-url&gt; &lt;route&gt;...
set -euo pipefail
goc="&#36;{1:?thieu base URL}"
shift
if [ "$#" -eq 0 ]; then
  echo "thieu route" &gt;&amp;2
  exit 2
fi
hong=0
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r" || true)"
  case "$ma" in
    404 | 5?? | 000)
      echo "HONG $r -&gt; $ma"
      hong=1
      ;;
    *) echo "OK   $r -&gt; $ma" ;;
  esac
done
exit "$hong"</code></pre>
<p>Lớp trong <code>src</code>, tệp <code>labflow-lib/src/org/labflow/ImageTag.groovy</code>:</p>
<pre><code class="language-text">package org.labflow

class ImageTag implements Serializable {
  private final def steps

  ImageTag(steps) {
    this.steps = steps
  }

  String fromSha(String sha) {
    if (!(sha ==~ /[0-9a-f]{40}/)) {
      steps.error("ImageTag: can du 40 ky tu SHA, nhan '&#36;{sha}'")
    }
    return sha.take(12)
  }
}</code></pre>
<p>Hai điểm bắt buộc nhớ. Một: lớp trong <code>src</code> <strong>không tự gọi được</strong> step như <code>sh</code> hay <code>error</code>; bên gọi phải đưa <code>this</code> vào, ở đây lưu thành <code>steps</code>. Hai: lớp giữ trạng thái phải <code>implements Serializable</code> (tuần tự hoá được, tức ghi ra đĩa rồi dựng lại), lý do đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>. Lớp được bọc bằng một bước trong <code>vars/labflowImageTag.groovy</code>:</p>
<pre><code class="language-text">import org.labflow.ImageTag

// Trả về tag ảnh (12 ký tự đầu của commit SHA)
def call(String sha = env.GIT_COMMIT) {
  return new ImageTag(this).fromSha(sha)
}</code></pre>

<h3>Chạy thử từng bước: soi cấu trúc trước khi đẩy</h3>
<p>Bước 1: tạo thêm <code>vars/labflowNodePipeline.groovy</code> (mục "Bước tuỳ chỉnh dùng chung" bên dưới có nội dung). Bước 2: lưu tệp sau thành <code>jgc-lab/b51/01-cau-truc.mjs</code>. Nó chỉ kiểm tên tệp và dòng <code>package</code>, không biên dịch Groovy:</p>
<pre><code class="language-javascript">// Soi cấu trúc repo thư viện theo trang Shared Libraries. Chạy: node 01-cau-truc.mjs [thư-mục]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = process.argv[2] ?? fileURLToPath(new URL('labflow-lib', import.meta.url));
const tep = (d) =&gt; fs.existsSync(path.join(goc, d))
  ? fs.readdirSync(path.join(goc, d), { recursive: true })
      .filter((f) =&gt; fs.statSync(path.join(goc, d, f)).isFile()).sort()
  : [];

console.log('SOI CẤU TRÚC (đọc tệp, không phải Jenkins)');
let loi = 0;
const bao = (ok, dong) =&gt; { if (!ok) loi++; console.log(&#96;&#36;{ok ? 'ok ' : 'SAI'} &#36;{dong}&#96;); };

for (const f of tep('vars').filter((f) =&gt; f.endsWith('.groovy'))) {
  const ten = f.replace('.groovy', '');
  const camel = /^[a-z][a-zA-Z0-9]*$/.test(ten);
  const help = fs.existsSync(path.join(goc, 'vars', &#96;&#36;{ten}.txt&#96;)) ? 'có .txt' : 'chưa có .txt';
  bao(camel, &#96;vars/&#36;{f}  -&gt; bước "&#36;{ten}" (&#36;{help})&#96;);
}
for (const f of tep('src')) {
  const ma = fs.readFileSync(path.join(goc, 'src', f), 'utf8');
  const goi = ma.match(/^package&#92;s+([&#92;w.]+)/m)?.[1] ?? '';
  const dung = goi.replaceAll('.', '/') === path.dirname(f);
  bao(dung, &#96;src/&#36;{f}  -&gt; package &#36;{goi || '(thiếu)'}&#96;);
}
for (const f of tep('resources')) bao(true, &#96;resources/&#36;{f}  -&gt; libraryResource '&#36;{f}'&#96;);
console.log(&#96;số lỗi: &#36;{loi}&#96;);</code></pre>
<p>Bước 3: chạy <code>node 01-cau-truc.mjs</code>. Kết quả trên máy soạn:</p>
<div class="out">SOI CẤU TRÚC (đọc tệp, không phải Jenkins)
ok  vars/labflowImageTag.groovy  -&gt; bước "labflowImageTag" (chưa có .txt)
ok  vars/labflowNodePipeline.groovy  -&gt; bước "labflowNodePipeline" (chưa có .txt)
ok  vars/labflowSmoke.groovy  -&gt; bước "labflowSmoke" (có .txt)
ok  src/org/labflow/ImageTag.groovy  -&gt; package org.labflow
ok  resources/org/labflow/smoke.sh  -&gt; libraryResource 'org/labflow/smoke.sh'
số lỗi: 0</div>
<p>Hai bước chưa có <code>.txt</code> vẫn dùng được, chỉ thiếu tài liệu. Trang trợ giúp biến toàn cục (Global Variable Reference) của Jenkins chỉ hiện nội dung <code>.txt</code> sau khi job đã chạy thành công một lần.</p>

<h3>@Library ghim phiên bản</h3>
<p>Quản trị khai báo thư viện trong Jenkins: <strong>tên</strong>, nơi lấy mã (repo Git) và <strong>default version</strong> (phiên bản mặc định). Jenkinsfile gọi theo tên:</p>
<pre><code class="language-text">@Library('labflow-lib') _                          // dùng bản mặc định
@Library('labflow-lib@v1.0.0') _                   // tag, nhánh hoặc commit SHA
@Library(['labflow-lib@v1.0.0', 'otherlib@abc1234']) _  // nhiều thư viện

@Library('labflow-lib@v1.0.0')
import org.labflow.ImageTag                        // khi dùng thẳng lớp trong src</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins và Groovy.) Dấu <code>_</code> trông lạ: annotation (chú thích bắt đầu bằng <code>@</code>) trong Groovy phải gắn vào một thứ gì đó, <code>_</code> là chỗ gắn tạm khi bạn chỉ dùng <code>vars</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc @Library</span><span class="lz-d">Tách chuỗi ở dấu @ thành tên và phiên bản.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tra tên</span><span class="lz-d">Tìm thư viện đã khai báo cho Jenkins hoặc cho folder.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chọn phiên bản</span><span class="lz-d">Lấy bản trong @Library nếu được phép đè, nếu không ghi thì lấy mặc định.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Lấy mã</span><span class="lz-d">Controller kéo đúng ref (tên trỏ tới commit) từ repo thư viện.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Chạy pipeline</span><span class="lz-d">Tên trong vars và lớp trong src dùng được.</span></div>
</div>
<p>Nhiều nơi quản cấu hình này bằng JCasC (Configuration as Code, cấu hình Jenkins bằng tệp YAML — sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>). Tệp <code>jgc-lab/b51/libraries.yaml</code>:</p>
<pre><code class="language-yaml">unclassified:
  # UNTRUSTED: chạy trong sandbox
  globalUntrustedLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "v1.0.0"
        implicit: false
        allowVersionOverride: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://git.example.com/labflow/labflow-lib.git"
  # TRUSTED: chạy NGOÀI sandbox, toàn quyền trên Jenkins
  globalLibraries:
    libraries:
      - name: "company-deploy"
        defaultVersion: "v3"
        allowVersionOverride: false
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://git.example.com/platform/company-deploy.git"</code></pre>
<div class="callout danger"><p><strong>Chọn sai khoá là trao toàn quyền Jenkins.</strong> Hai khoá chỉ khác nhau một chữ nhưng quyền khác hẳn:</p>
<ul>
<li><code>unclassified.globalLibraries</code> = thư viện <strong>trusted</strong> (tin cậy): mã chạy <strong>ngoài sandbox</strong> (hàng rào chặn lời gọi nguy hiểm), trong mã plugin <code>isTrusted()</code> trả <code>true</code>. Ai đẩy được commit vào repo đó gần như điều khiển được Jenkins.</li>
<li><code>unclassified.globalUntrustedLibraries</code> = thư viện <strong>untrusted</strong>: mã chạy trong sandbox, <code>isTrusted()</code> trả <code>false</code>.</li>
</ul>
<p>Vì vậy <code>labflow-lib</code> (repo lab của bạn) nằm ở khoá untrusted, đúng với ô <em>Global Untrusted Pipeline Libraries</em> bạn sẽ điền ở phần lab. <code>company-deploy</code> được để ở <code>globalLibraries</code> để minh hoạ một thư viện trusted do đội nền tảng giữ chặt, đã tắt đè phiên bản; đừng chép khối đó cho repo của bạn.</p></div>
<p>Ba công tắc cần biết: <code>implicit</code> (nạp ngầm cho mọi pipeline, không cần <code>@Library</code>), <code>allowVersionOverride</code> (cho Jenkinsfile đè phiên bản mặc định, mã nguồn plugin đặt sẵn là bật) và <code>includeInChangesets</code> (đưa thay đổi của thư viện vào mục thay đổi gần đây của job). Tài liệu mẫu của JCasC chỉ minh hoạ <code>globalLibraries</code> (tức loại trusted) với <code>name</code> và <code>retriever</code>. Khoá <code>globalUntrustedLibraries</code> đặt theo tên lớp <code>GlobalUntrustedLibraries</code>; ba công tắc trên và <code>defaultVersion</code> đặt theo tên thuộc tính trong mã Java. Bài chưa nạp tệp này vào Jenkins thật, nên hãy đối chiếu trang tham chiếu cấu hình trên chính Jenkins của bạn.</p>
<p>Luật chọn phiên bản ngắn tới mức viết lại được. Lưu <code>03-chon-phien-ban.mjs</code> (cần <code>npm install js-yaml@4</code> trong <code>jgc-lab</code>):</p>
<pre><code class="language-javascript">// MÔ PHỎNG cách Jenkins chọn phiên bản thư viện, đọc chính libraries.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync(new URL('libraries.yaml', import.meta.url), 'utf8'));
// globalLibraries = trusted, globalUntrustedLibraries = untrusted
const doc = (khoa, loai) =&gt;
  (cfg.unclassified[khoa]?.libraries ?? []).map((l) =&gt; ({ ...l, loai }));
const libs = [...doc('globalLibraries', 'trusted'),
              ...doc('globalUntrustedLibraries', 'untrusted')];

// Cùng thứ tự rẽ nhánh với LibraryConfiguration.defaultedVersion
function chon(chuoi) {
  const [ten, ban] = chuoi.split('@');
  const lib = libs.find((l) =&gt; l.name === ten);
  if (!lib) return 'LỖI: Jenkins không có thư viện tên này';
  const nhan = &#96;[&#36;{lib.loai}]&#96;.padEnd(12);
  const choDoi = lib.allowVersionOverride ?? true;
  if (ban === undefined) {
    return lib.defaultVersion
      ? &#96;&#36;{nhan}lấy &#36;{lib.defaultVersion} (mặc định)&#96;
      : &#96;&#36;{nhan}LỖI: No version specified for library &#36;{ten}&#96;;
  }
  return choDoi ? &#96;&#36;{nhan}lấy &#36;{ban} (theo @Library)&#96;
                : &#96;&#36;{nhan}LỖI: Version override not permitted for library &#36;{ten}&#96;;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã LibraryConfiguration.defaultedVersion');
for (const s of ['labflow-lib', 'labflow-lib@v1.1.0', 'labflow-lib@main',
                 'company-deploy', 'company-deploy@v3', 'labflow_lib@v1.0.0']) {
  console.log(&#96;@Library('&#36;{s}')&#96;.padEnd(34) + chon(s));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã LibraryConfiguration.defaultedVersion
@Library('labflow-lib')           [untrusted] lấy v1.0.0 (mặc định)
@Library('labflow-lib@v1.1.0')    [untrusted] lấy v1.1.0 (theo @Library)
@Library('labflow-lib@main')      [untrusted] lấy main (theo @Library)
@Library('company-deploy')        [trusted]   lấy v3 (mặc định)
@Library('company-deploy@v3')     [trusted]   LỖI: Version override not permitted for library company-deploy
@Library('labflow_lib@v1.0.0')    LỖI: Jenkins không có thư viện tên này</div>
<p>Mô phỏng này giữ đúng bốn nhánh rẽ của hàm chọn phiên bản. Nó bỏ qua nạp ngầm, thư viện cấp folder, bộ nhớ đệm và việc ref có tồn tại thật hay không. Chú ý dòng <code>company-deploy@v3</code>: khi đã cấm đè, ghi phiên bản <strong>trùng với mặc định</strong> vẫn lỗi.</p>

<h3>Nhánh, tag hay SHA? Xem bằng Git thật</h3>
<p><strong>Nhánh</strong> là tên di chuyển theo mỗi commit. <strong>Tag</strong> (nhãn phiên bản) được đặt một lần, nhưng người có quyền vẫn dời được. <strong>Commit SHA</strong> (mã băm 40 ký tự của một commit) gắn với đúng một nội dung. Script <code>02-phien-ban.sh</code> chép thư viện sang thư mục tạm, tạo repo, rồi đổi tham số <code>routes</code> thành <code>paths</code> (một thay đổi phá vỡ):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Git THẬT: nhánh, tag, SHA trỏ vào đâu sau khi thư viện đổi. Làm trong thư mục tạm.
set -euo pipefail
nguon="$(cd "$(dirname "$0")" &amp;&amp; pwd)/labflow-lib"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=lab GIT_AUTHOR_EMAIL=lab@example.invalid
export GIT_COMMITTER_NAME=lab GIT_COMMITTER_EMAIL=lab@example.invalid
export GIT_AUTHOR_DATE='2026-12-01T09:00:00Z' GIT_COMMITTER_DATE='2026-12-01T09:00:00Z'
cp -R "$nguon"/. "$tam"/
cd "$tam"
f=vars/labflowSmoke.groovy

git init -q -b main
git add .
git commit -qm 'v1: labflowSmoke nhan routes'
git tag -a v1.0.0 -m 'ban dau'
sha1="$(git rev-parse HEAD)"

# Đổi PHÁ VỠ: tham số routes đổi tên thành paths
sed 's/routes/paths/g' "$f" &gt; moi &amp;&amp; mv moi "$f"
git commit -qam 'doi routes thanh paths'

xem() {
  local ref="$1" commit ten
  commit="$(git rev-parse --short "$ref^{commit}")"
  ten="$(git show "$ref:$f" | grep -oE "'baseUrl', '[a-z]+'" | cut -d"'" -f4)"
  printf '  %-9s -&gt; commit %s  tham số: %s&#92;n' "$2" "$commit" "$ten"
}

echo '--- sau khi main có thay đổi phá vỡ'
xem main main
xem v1.0.0 v1.0.0
xem "$sha1" SHA

echo '--- ai đó dời tag: git tag -f v1.0.0 main'
git tag -f -a v1.0.0 -m 'doi cho' main &gt; /dev/null
xem main main
xem v1.0.0 v1.0.0
xem "$sha1" SHA</code></pre>
<p>Chạy <code>chmod +x 02-phien-ban.sh</code> rồi <code>./02-phien-ban.sh</code>:</p>
<div class="out">--- sau khi main có thay đổi phá vỡ
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit 0d19b1a  tham số: routes
  SHA       -&gt; commit 0d19b1a  tham số: routes
--- ai đó dời tag: git tag -f v1.0.0 main
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit e24bc41  tham số: paths
  SHA       -&gt; commit 0d19b1a  tham số: routes</div>
<p>Sau thay đổi đầu, người ghim <code>v1.0.0</code> vẫn an toàn còn người theo <code>main</code> đã gãy. Sau khi tag bị dời, chỉ người ghim SHA còn nhận <code>routes</code>. Mã SHA trên máy bạn có thể khác nếu nội dung tệp khác một ký tự.</p>
<table>
<thead><tr><th>Ghim bằng</th><th>Được gì</th><th>Mất gì</th><th>Hợp với</th></tr></thead>
<tbody>
<tr><td>Nhánh <code>main</code></td><td>Nhận sửa lỗi ngay</td><td>Build hôm nay khác hôm qua dù repo bạn không đổi</td><td>Thử nghiệm, dự án canary (đi trước dò đường)</td></tr>
<tr><td>Tag <code>v1.4.2</code></td><td>Đọc là hiểu, lặp lại được nếu tag được khoá</td><td>Phải chủ động nâng</td><td>Mặc định cho đa số dự án</td></tr>
<tr><td>Commit SHA</td><td>Không ai tráo được nội dung</td><td>Khó đọc, nâng cấp phải có công cụ hoặc kỷ luật</td><td>Pipeline đụng production, yêu cầu kiểm toán</td></tr>
</tbody>
</table>
<p>Muốn biết tổ chức đang ghim thế nào, quét các Jenkinsfile. Tạo thư mục <code>consumers/</code> (consumer là bên dùng thư viện) với bốn tệp:</p>
<pre><code class="language-text">// consumers/labflow-web.Jenkinsfile
@Library('labflow-lib') _
labflowNodePipeline()

// consumers/labflow-iot.Jenkinsfile
@Library('labflow-lib@main') _
labflowNodePipeline label: 'linux'

// consumers/labflow-ai.Jenkinsfile
@Library('labflow-lib@3f2c1b0a9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a') _
labflowNodePipeline()</code></pre>
<p>Tệp thứ tư, <code>consumers/labflow-api.Jenkinsfile</code> (SHA trong <code>labflow-ai</code> ở trên là số bịa để làm bài):</p>
<pre><code class="language-text">@Library('labflow-lib@v1.0.0') _
// … nội dung đầy đủ ở mục "Bước tuỳ chỉnh dùng chung" bên dưới</code></pre>
<p>Rồi lưu <code>04-soi-ghim.mjs</code> và chạy:</p>
<pre><code class="language-javascript">// Quét Jenkinsfile của nhiều repo: ai đang ghim thư viện kiểu gì? Dò CHỮ, không hiểu Groovy.
import fs from 'node:fs';

const thuMuc = new URL('consumers/', import.meta.url);
const loai = (ban) =&gt; {
  if (ban === undefined) return 'KHÔNG GHIM  (đi theo mặc định của Jenkins)';
  if (/^[0-9a-f]{40}$/.test(ban)) return 'commit SHA  (không đổi được)';
  if (/^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(ban)) return 'giống tag   (dời được nếu không khoá)';
  return 'nhánh/khác  (trôi theo mỗi commit)';
};
for (const f of fs.readdirSync(thuMuc).sort()) {
  const ma = fs.readFileSync(new URL(f, thuMuc), 'utf8');
  for (const [, trong] of ma.matchAll(/@Library&#92;(([^)]*)&#92;)/g)) {
    for (const [, s] of trong.matchAll(/['"]([^'"]+)['"]/g)) {
      const [ten, ban] = s.split('@');
      const hien = ban?.length === 40 ? ban.slice(0, 12) + '…' : ban ?? '-';
      console.log(&#96;&#36;{f.replace('.Jenkinsfile', '').padEnd(13)}&#36;{ten}@&#36;{hien}&#96;.padEnd(40) + loai(ban));
    }
  }
}</code></pre>
<div class="out">labflow-ai   labflow-lib@3f2c1b0a9d8e…  commit SHA  (không đổi được)
labflow-api  labflow-lib@v1.0.0         giống tag   (dời được nếu không khoá)
labflow-iot  labflow-lib@main           nhánh/khác  (trôi theo mỗi commit)
labflow-web  labflow-lib@-              KHÔNG GHIM  (đi theo mặc định của Jenkins)</div>
<p>Công cụ này chỉ đọc chữ: nó không thấy step <code>library</code> nạp động, không thấy thư viện nạp ngầm, và không biết một tên giống <code>v1.0.0</code> là tag hay là nhánh.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em ghim v1.0.0 rồi, build không thể đổi được".</strong> Tag có thể bị dời (bạn vừa thấy), và một Jenkins nạp ngầm thư viện khác vẫn có thể chen mã vào. Cách tránh: bật bảo vệ tag trên máy chủ Git (GitLab gọi là protected tags), không bao giờ dời tag đã công bố, sửa lỗi thì ra tag mới; chỗ nhạy cảm thì ghim SHA.</p></div>

<h3>Bước tuỳ chỉnh dùng chung</h3>
<p>Đây là <code>consumers/labflow-api.Jenkinsfile</code>, dùng cả hai bước vừa viết:</p>
<pre><code class="language-text">@Library('labflow-lib@v1.0.0') _
pipeline {
  agent { label 'linux' }
  stages {
    stage('Tag') {
      steps {
        script {
          env.IMAGE_TAG = labflowImageTag()
        }
      }
    }
    stage('Smoke') {
      steps {
        labflowSmoke baseUrl: 'http://127.0.0.1:20420', routes: ['/health', '/api/rooms']
      }
    }
  }
}</code></pre>
<p><code>labflowSmoke …</code> gọi thẳng trong <code>steps</code> như một step bình thường. Còn <code>labflowImageTag()</code> trả về giá trị để gán nên phải nằm trong <code>script { }</code>. Tương tự, gọi phương thức kiểu <code>log.info 'x'</code> trong declarative cũng cần <code>script</code>. <code>env.GIT_COMMIT</code> chỉ có khi job lấy mã từ Git; dán pipeline thẳng vào ô cấu hình thì biến này trống.</p>
<p>Thư viện còn đóng gói được <strong>cả một pipeline</strong>. Tệp <code>vars/labflowNodePipeline.groovy</code>:</p>
<pre><code class="language-text">// Cả một pipeline declarative đóng gói trong thư viện
def call(Map config = [:]) {
  pipeline {
    agent { label config.label ?: 'linux' }
    options { timeout(time: 20, unit: 'MINUTES') }
    stages {
      stage('Test') {
        steps {
          sh 'npm ci'
          sh 'npm test'
        }
      }
    }
  }
}</code></pre>
<p>Repo web khi đó chỉ cần hai dòng: <code>@Library(…) _</code> và <code>labflowNodePipeline()</code>. Giới hạn theo tài liệu: với declarative, thư viện chỉ định nghĩa được <strong>trọn</strong> khối <code>pipeline</code> (không phải một mảnh stage), trong hàm <code>call</code> ở <code>vars</code>, và mỗi build chỉ chạy được một pipeline declarative.</p>
<p>Lưu ý trước khi chạy thật bước này: <code>npm ci</code> đòi repo có <code>package-lock.json</code>. LabFlow của lab không có tệp đó, nên hãy chạy <code>npm install</code> một lần rồi commit tệp khoá, hoặc thử bằng repo đã có sẵn.</p>
<p>Có ba cỡ dùng chung, chọn cỡ nhỏ nhất đủ việc:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một bước (labflowSmoke)</div><div class="lz-nsub">Repo vẫn tự quyết stage. Dễ đọc, dễ bỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lớp trong src (ImageTag)</div><div class="lz-nsub">Luật nhiều nhánh, dùng bởi nhiều bước. Người dùng không cần biết.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cả pipeline (labflowNodePipeline)</div><div class="lz-nsub">Mọi repo giống nhau. Đổi lại, dự án cần khác một chút là bắt đầu thêm tham số.</div></div></div>
</div>
<p><strong>Nếu… thì sao</strong> thư viện không kiểm khoá lạ, và v2 đổi <code>routes</code> thành <code>paths</code>? Bên gọi cũ vẫn truyền <code>routes</code>, thư viện lờ đi rồi dùng mặc định <code>/health</code>. Build <strong>xanh</strong> nhưng các route quan trọng không còn được kiểm. Hai khối <code>if</code> đầu tệp <code>labflowSmoke</code> biến lỗi im lặng thành lỗi ồn ào.</p>
<p>Còn một cách nạp động bằng step <code>library 'labflow-lib@v1.0.0'</code>, phiên bản tính lúc chạy được. Đổi lại, bạn không <code>import</code> được lớp trong <code>src</code>, và step này không đè được phiên bản của thư viện đã nạp ngầm. Mặc định hãy dùng <code>@Library</code> vì đọc tệp là thấy.</p>

<h3>Test thư viện: ba tầng</h3>
<p>Sửa thư viện sai một dòng là mọi dự án đang theo bản đó cùng đỏ. Thử theo ba tầng, từ rẻ đến đắt:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 — script thuần</span><span class="lz-v">Logic nằm trong <code>resources/*.sh</code> (hoặc chương trình riêng): shellcheck và test chạy trong vài giây, không cần Jenkins.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — unit test Groovy</span><span class="lz-v">JenkinsPipelineUnit giả các step, kiểm bước trong <code>vars</code> gọi đúng thứ.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — Jenkins thật</span><span class="lz-v">Một repo thử trỏ vào nhánh của thư viện: bắt lỗi sandbox, CPS, plugin thiếu.</span></div>
</div>
<p><strong>Tầng 1</strong> chạy được ngay. <code>05-smoke.test.mjs</code> dựng một "LabFlow" giả ở cổng 20420 rồi gọi đúng tệp <code>smoke.sh</code> mà thư viện sẽ gửi cho agent (cần <code>bash</code> và <code>curl</code>; trên Windows dùng WSL):</p>
<pre><code class="language-javascript">// Test phần LOGIC của thư viện: chạy script trong resources/ với server giả. Chạy: node --test 05-smoke.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('labflow-lib/resources/org/labflow/smoke.sh', import.meta.url));
const goc = 'http://127.0.0.1:20420';
// "LabFlow" giả: /health 200, /api/rooms cần đăng nhập (401), còn lại 404
const server = http.createServer((req, res) =&gt; {
  res.statusCode = req.url === '/health' ? 200 : req.url === '/api/rooms' ? 401 : 404;
  res.end();
});
before(() =&gt; new Promise((ok) =&gt; server.listen(20420, '127.0.0.1', ok)));
after(() =&gt; server.close());

const chay = (...args) =&gt; new Promise((ok) =&gt; {
  execFile('bash', [script, ...args], { timeout: 10000 },
    (e, stdout, stderr) =&gt; ok({ ma: e ? e.code : 0, ra: stdout + stderr }));
});

test('route có mặt (200, 401) thì mã thoát 0', async () =&gt; {
  const r = await chay(goc, '/health', '/api/rooms');
  assert.equal(r.ma, 0, r.ra);
});
test('một route 404 thì mã thoát 1 và nêu tên route', async () =&gt; {
  const r = await chay(goc, '/health', '/api/devices');
  assert.equal(r.ma, 1);
  assert.match(r.ra, /HONG &#92;/api&#92;/devices -&gt; 404/);
});
test('không nối được máy chủ thì đỏ, không xanh nhầm', async () =&gt; {
  const r = await chay('http://127.0.0.1:20421', '/health');
  assert.equal(r.ma, 1);
  assert.match(r.ra, /-&gt; 000/);
});
test('quên truyền route thì mã thoát 2', async () =&gt; {
  const r = await chay(goc);
  assert.equal(r.ma, 2);
});</code></pre>
<p>Chạy <code>node --test --test-reporter=spec 05-smoke.test.mjs</code>. Một lần chạy trên máy soạn (macOS arm64, Node 26.8.1), thời gian trên máy bạn sẽ khác:</p>
<div class="out">✔ route có mặt (200, 401) thì mã thoát 0 (40.446125ms)
✔ một route 404 thì mã thoát 1 và nêu tên route (27.405625ms)
✔ không nối được máy chủ thì đỏ, không xanh nhầm (25.526917ms)
✔ quên truyền route thì mã thoát 2 (4.185166ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 173.080167</div>
<p>Kiểm tĩnh bằng shellcheck và đọc lại YAML: lưu <code>06-kiem.sh</code> rồi chạy <code>bash 06-kiem.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm tĩnh phần shell của thư viện và đọc lại YAML cấu hình.
set -euo pipefail
cd "$(dirname "$0")"
shellcheck labflow-lib/resources/org/labflow/smoke.sh &amp;&amp; echo 'shellcheck smoke.sh: 0 cảnh báo'
node -e "
const y = require('js-yaml');
const d = y.load(require('fs').readFileSync('libraries.yaml', 'utf8'));
for (const k of ['globalUntrustedLibraries', 'globalLibraries'])
  console.log('unclassified.' + k + ':', d.unclassified[k].libraries.map((l) =&gt; l.name).join(', '));
"</code></pre>
<div class="out">shellcheck smoke.sh: 0 cảnh báo
unclassified.globalUntrustedLibraries: labflow-lib
unclassified.globalLibraries: company-deploy</div>
<p>Test 401 vẫn xanh là cố ý: route đòi đăng nhập tức là <em>route đã được gắn</em>. Chuyện thật của cuongthai.com: ngày 02/07/2026 production chạy một bản build cũ không gắn route <code>/api/v1/gifs</code>, trả 404; sau đó dự án thêm smoke test chặn 404. Bước <code>labflowSmoke</code> gói đúng loại kiểm đó để repo nào cũng có.</p>
<p><strong>Tầng 2</strong>: <strong>JenkinsPipelineUnit</strong> là thư viện test chạy pipeline bằng Groovy thường, mỗi step được thay bằng bản giả (mock). Tệp <code>labflow-lib/test/groovy/LabflowSmokeTest.groovy</code>:</p>
<pre><code class="language-text">import com.lesfurets.jenkins.unit.BasePipelineTest
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test

import static org.junit.jupiter.api.Assertions.assertTrue

class LabflowSmokeTest extends BasePipelineTest {

  @Override
  @BeforeEach
  void setUp() {
    super.setUp()
    // libraryResource không được đăng ký sẵn: phải giả
    helper.registerAllowedMethod('libraryResource', [String]) { 'echo gia' }
  }

  @Test
  void goiShKhiDuThamSo() {
    def step = loadScript('vars/labflowSmoke.groovy')
    step.call([baseUrl: 'http://127.0.0.1:20420', routes: ['/health']])
    printCallStack()
    assertTrue(helper.callStack.any { it.methodName == 'sh' })
    assertJobStatusSuccess()
  }

  @Test
  void thamSoGoSaiThiDo() {
    def step = loadScript('vars/labflowSmoke.groovy')
    step.call([baseUrl: 'http://127.0.0.1:20420', route: ['/health']])
    assertJobStatusFailure()
  }
}</code></pre>
<p>Tệp <code>labflow-lib/build.gradle</code> (Gradle là công cụ build của Java/Groovy):</p>
<pre><code class="language-text">plugins {
  id 'groovy'
}

repositories {
  mavenCentral()
  maven { url 'https://repo.jenkins-ci.org/releases/' }
}

dependencies {
  testImplementation 'com.lesfurets:jenkins-pipeline-unit:1.31'
  testImplementation 'org.codehaus.groovy:groovy-all:2.4.21'
  testImplementation 'org.junit.jupiter:junit-jupiter:6.1.1'
  testRuntimeOnly 'org.junit.platform:junit-platform-launcher:6.1.1'
}

sourceSets {
  test {
    groovy { srcDirs = ['test/groovy'] }
  }
}

test {
  useJUnitPlatform()
}</code></pre>
<p>Bản ghim là <code>jenkins-pipeline-unit:1.31</code>, bản mới nhất trên repo.jenkins-ci.org khi soạn (metadata cập nhật 25/11/2026). Ví dụ trong README có thể ghi số cũ hơn nhiều, đừng chép mà không kiểm. Groovy 2.4.21 và JUnit 6.1.1 được đối chiếu với tệp POM và <code>build.gradle</code> tại tag <code>v1.31</code>; bản này đòi Java 21. <strong>Tệp này chưa được chạy.</strong></p>
<pre><code class="language-bash">cd labflow-lib
gradle test</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Groovy, Gradle và gói JenkinsPipelineUnit) — trên máy bạn, cần thấy:</strong> sau khi cài JDK 21 và Gradle theo trang chính thức, Gradle tải phụ thuộc rồi chạy hai test; ngăn xếp lời gọi do <code>printCallStack()</code> in ra có <code>libraryResource</code>, <code>writeFile</code>, <code>withEnv</code>, <code>sh</code>. <strong>Đạt khi:</strong> hai test xanh; đổi <code>route</code> trong test thứ hai thành <code>routes</code> thì test đó đỏ. Nếu Gradle báo lỗi biên dịch hay phiên bản, đối chiếu README của JenkinsPipelineUnit tại thời điểm bạn làm.</p></div>
<div class="callout warn"><p><strong>Mock khác thật ở một chỗ nguy hiểm:</strong> trong mã <code>BasePipelineTest</code> tại tag <code>v1.31</code>, step <code>error</code> giả chỉ đánh dấu build FAILURE chứ <strong>không ném ngoại lệ</strong>, nên mã phía sau vẫn chạy tiếp. Trên Jenkins thật, <code>error</code> dừng luồng. Vì vậy test dùng <code>assertJobStatusFailure()</code>, và đừng kết luận "sau error không có gì chạy" từ test này.</p></div>
<p><strong>Tầng 3</strong>: đẩy sửa đổi lên một nhánh của thư viện, cho một job thử gọi <code>@Library('labflow-lib@ten-nhanh') _</code> (cần cho phép đè phiên bản). Nút <strong>Replay</strong> (chạy lại với mã sửa tạm) cũng sửa được mã thư viện, nhưng theo tài liệu không dùng được với thư viện trusted và không sửa được tệp trong <code>resources</code>.</p>

<h3>Đưa lên Jenkins lab của bạn</h3>
<p>Tạo một project trống tên <code>labflow-lib</code> trên GitLab.com rồi đẩy mã (thay tên tài khoản của bạn):</p>
<pre><code class="language-bash">cd jgc-lab/b51/labflow-lib
git init -b main
git add vars src resources test build.gradle
git commit -m "labflow-lib: smoke, image tag, node pipeline"
git tag -a v1.0.0 -m "v1.0.0"
git remote add origin https://gitlab.com/&lt;tai-khoan&gt;/labflow-lib.git
git push -u origin main v1.0.0</code></pre>
<p>Trong Jenkins: Manage Jenkins » System » <em>Global Untrusted Pipeline Libraries</em>. Name <code>labflow-lib</code>, Default version <code>v1.0.0</code>, Modern SCM → Git → URL repo (repo riêng tư thì chọn thêm credential chỉ đọc). Tạo job pipeline lấy Jenkinsfile từ Git, nội dung như <code>labflow-api</code>, đổi <code>baseUrl</code> thành địa chỉ mà <em>agent</em> với tới được (<code>127.0.0.1</code> trong container agent là chính container đó).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> đầu Console Output có đoạn nạp thư viện <code>labflow-lib</code> kèm phiên bản; stage Smoke in một dòng OK hoặc HONG cho mỗi route. Nếu gặp lỗi sandbox chặn một lời gọi, đọc chữ ký như <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a> và sửa mã trước khi nghĩ tới duyệt. <strong>Đạt khi:</strong> build xanh với route có thật, đỏ khi bạn thêm route <code>/khong-co</code>.</p></div>

<h3>Trusted và untrusted: góc kẻ xấu</h3>
<table>
<thead><tr><th></th><th>Global trusted</th><th>Global untrusted</th><th>Folder (thư mục job)</th></tr></thead>
<tbody>
<tr><td>Khoá JCasC (<code>unclassified.…</code>)</td><td><code>globalLibraries</code></td><td><code>globalUntrustedLibraries</code></td><td>Khai trên từng folder</td></tr>
<tr><td>Sandbox</td><td>Không</td><td>Có</td><td>Có (luôn untrusted)</td></tr>
<tr><td>Ai cấu hình</td><td>Người có quyền <code>Overall/RunScripts</code></td><td>Quyền quản lý là đủ</td><td>Người cấu hình được folder</td></tr>
<tr><td>Ai dùng được</td><td>Mọi job</td><td>Mọi job</td><td>Job trong folder và folder con</td></tr>
</tbody>
</table>
<p>Tài liệu chính thức cảnh báo thẳng: với thư viện trusted, <em>ai đẩy được commit vào repo đó có thể có quyền không giới hạn trên Jenkins</em>. Kẻ xấu không cần tấn công Jenkins: chỉ cần chiếm một tài khoản Git có quyền đẩy vào repo thư viện, rồi chờ build tiếp theo của dự án đang theo <code>main</code>. Phòng: nhánh chính và tag được bảo vệ, bắt buộc review, ít người có quyền đẩy, bật xác thực hai lớp, dự án quan trọng ghim SHA. Thư viện trusted mà cho đè phiên bản thì người sửa Jenkinsfile còn chọn được ref chưa review của repo đó, nên cân nhắc tắt <code>allowVersionOverride</code>.</p>
<p>Thêm một điều: đừng dùng <code>@Grab</code> (tải thư viện Java ngay lúc chạy) trong shared library. Tài liệu không khuyến nghị; cần công cụ ngoài thì cài trên agent và gọi bằng <code>sh</code>. Chi tiết phân quyền ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>. GitLab giải bài toán dùng chung bằng <code>include</code> và component, sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>.</p>

<h3>Với cuongthai.com thì sao?</h3>
<div class="note-ct"><p><strong>Chưa cần.</strong> Dự án có một VPS và một script deploy chạy tay; smoke test chặn 404 đã nằm trong quy trình đó. Phần "dùng chung" chỉ cần là một tệp script trong repo. Shared library đáng dùng khi có <em>nhiều</em> repo, nhiều người, cùng chạy trên một Jenkins và bạn đã chép cùng một đoạn tới lần thứ ba — ví dụ đúng tình cảnh một đội outsourcing có API, web và dịch vụ IoT riêng. Bài học 23/09/2026 (script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy) cũng áp vào đây: chốt đúng SHA, đừng đi theo một tên đang di chuyển.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Repo thư viện do đội nền tảng giữ, sửa qua merge request (yêu cầu gộp mã), có test chạy trong CI của chính nó.</li>
<li>Phát hành theo số phiên bản: đổi phá vỡ thì tăng số đầu, thêm tính năng tăng số giữa, sửa lỗi tăng số cuối (SemVer); kèm ghi chú thay đổi.</li>
<li>Nâng từ từ: một dự án canary dùng bản mới trước, ổn rồi các dự án khác mới nâng.</li>
<li>Bỏ tham số cũ theo hai bước: bản này cảnh báo và vẫn nhận, bản lớn sau mới xoá.</li>
<li>Việc hay giao cho intern: "pipeline đỏ ở một bước trong thư viện, tìm xem do bản nào", "thêm bước quét vào thư viện", "chuyển đoạn chép tay ở ba Jenkinsfile thành một bước".</li>
</ul>
<p>Khi gặp build đỏ trong tuần đầu: đọc dòng <code>@Library</code> để biết tên và bản, xem log đầu build để biết bản thật đã nạp, mở repo thư viện <strong>đúng ref đó</strong> (không phải <code>main</code>), tìm tệp trong <code>vars</code> trùng tên bước đang lỗi.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Shared library là gì, vars khác src thế nào?"</strong></p>
<p>Trả lời mẫu: repo Groovy dùng chung cho nhiều pipeline; <code>vars</code> chứa bước gọi thẳng từ Jenkinsfile, <code>src</code> chứa lớp theo package, <code>resources</code> chứa tệp đọc bằng <code>libraryResource</code>. Đào sâu: "Lớp trong src gọi <code>sh</code> thế nào?" (nhận <code>this</code>/steps từ bên gọi). Lỗi hay gặp: nói shared library là một loại plugin.</p>
<p><strong>Fresher — "Ghim phiên bản thư viện để làm gì?"</strong></p>
<p>Trả lời mẫu: để build lặp lại được và thay đổi của thư viện không tự tràn vào dự án; ghim tag đã bảo vệ hoặc SHA. Đào sâu: "Tag có đổi được không?" (được, nếu không khoá). Lỗi hay gặp: "ghim <code>main</code> cho luôn mới".</p>
<p><strong>1–2 năm — "Bạn test shared library thế nào?"</strong></p>
<p>Trả lời mẫu: đưa logic ra script để test thẳng, unit test bước bằng JenkinsPipelineUnit, rồi chạy thật qua job thử trỏ vào nhánh. Đào sâu: "Unit test xanh mà vẫn hỏng trên Jenkins, vì sao?" (mock không có sandbox, CPS, plugin; <code>error</code> giả không dừng). Lỗi hay gặp: "sửa thẳng <code>main</code> rồi xem job nào đỏ".</p>
<p><strong>3+ năm — "Thư viện trusted rủi ro gì, bạn quản thế nào?"</strong></p>
<p>Trả lời mẫu: chạy ngoài sandbox nên quyền đẩy vào repo gần như quyền quản trị Jenkins; giữ phần trusted thật nhỏ, còn lại để untrusted hoặc theo folder; bảo vệ nhánh, tag, review, kiểm soát đè phiên bản. Đào sâu: "Đổi phá vỡ cho 40 repo thì làm sao?" (phiên bản lớn mới, giữ bản cũ, quét xem ai ghim gì, nâng theo đợt). Lỗi hay gặp: chỉ nói về cú pháp Groovy.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>jgc-lab/b51</code> theo các tệp trên, chạy <code>node 01-cau-truc.mjs</code> và <code>node --test --test-reporter=spec 05-smoke.test.mjs</code>.</li>
<li>Thêm vào <code>smoke.sh</code> luật: gặp mã 502 thì dòng báo lỗi có thêm <code>(proxy)</code> ở cuối, ví dụ <code>HONG /api/gateway -&gt; 502 (proxy)</code>, và build vẫn đỏ. Viết test trước: cho server giả trả 502 ở route <code>/api/gateway</code>, kiểm mã thoát 1 và khớp đúng <code>/-&gt; 502 &#92;(proxy&#92;)/</code>. Chạy thấy đỏ, rồi mới sửa script cho xanh.</li>
<li>Chạy <code>./02-phien-ban.sh</code>, đoán trước từng dòng rồi so.</li>
<li>Đổi <code>labflow-iot</code> sang <code>@v1.0.0</code>, chạy lại <code>node 04-soi-ghim.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> output test có <code>tests 5</code>, <code>fail 0</code>; <code>shellcheck</code> không cảnh báo; <code>labflow-iot</code> được xếp loại "giống tag".</p></div>

<h4>✅ Lời giải bài 2, 3, 4 (làm xong mới đọc)</h4>
<p><strong>Bài 2, bước 1 — viết test trước.</strong> Trong <code>05-smoke.test.mjs</code>, thay khối tạo server giả để có thêm dòng 502, rồi thêm một test ở cuối tệp:</p>
<pre><code class="language-javascript">const server = http.createServer((req, res) =&gt; {
  res.statusCode = req.url === '/health' ? 200
    : req.url === '/api/rooms' ? 401
    : req.url === '/api/gateway' ? 502   // thêm dòng 502 cho /api/gateway
    : 404;
  res.end();
});</code></pre>
<pre><code class="language-javascript">test('route 502 thì mã thoát 1 và gợi ý (proxy)', async () =&gt; {
  const r = await chay(goc, '/health', '/api/gateway');
  assert.equal(r.ma, 1, r.ra);
  assert.match(r.ra, /-&gt; 502 &#92;(proxy&#92;)/);
});</code></pre>
<p>Chạy khi <code>smoke.sh</code> chưa sửa. Test mới phải đỏ: mã thoát đã là 1 (nhờ mẫu <code>5??</code>) nhưng dòng in ra chưa có <code>(proxy)</code>. Kết quả (đã lược phần chi tiết lỗi):</p>
<div class="out">✔ route có mặt (200, 401) thì mã thoát 0 (33.344833ms)
✔ một route 404 thì mã thoát 1 và nêu tên route (26.76175ms)
✔ không nối được máy chủ thì đỏ, không xanh nhầm (18.185709ms)
✔ quên truyền route thì mã thoát 2 (4.139375ms)
✖ route 502 thì mã thoát 1 và gợi ý (proxy) (30.788666ms)
ℹ tests 5
ℹ suites 0
ℹ pass 4
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 188.579333</div>
<p><strong>Bước 2 — sửa script.</strong> Thay khối <code>case</code> trong <code>smoke.sh</code>:</p>
<pre><code class="language-bash">  case "$ma" in
    # 502 đứng TRƯỚC: nó cũng khớp mẫu 5?? ở dưới
    502)
      echo "HONG $r -&gt; $ma (proxy)"
      hong=1
      ;;
    404 | 5?? | 000)
      echo "HONG $r -&gt; $ma"
      hong=1
      ;;
    *) echo "OK   $r -&gt; $ma" ;;
  esac</code></pre>
<p><code>case</code> chỉ chạy nhánh <strong>đầu tiên</strong> khớp. <code>502</code> cũng khớp <code>5??</code>, nên đặt nhánh mới ở sau thì nó không bao giờ chạy. Quên <code>hong=1</code> trong nhánh mới thì 502 in ra mà build vẫn xanh; dòng kiểm mã thoát 1 trong test bắt đúng lỗi này.</p>
<p>Chạy lại test, rồi <code>shellcheck</code> (không in gì là đạt):</p>
<div class="out">✔ route có mặt (200, 401) thì mã thoát 0 (52.6505ms)
✔ một route 404 thì mã thoát 1 và nêu tên route (25.25475ms)
✔ không nối được máy chủ thì đỏ, không xanh nhầm (14.667583ms)
✔ quên truyền route thì mã thoát 2 (3.787375ms)
✔ route 502 thì mã thoát 1 và gợi ý (proxy) (26.510542ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 217.928083</div>
<p><strong>Bài 3 — kết quả mong đợi.</strong> Điều cần đoán đúng là cột "tham số" và dòng nào đổi commit:</p>
<div class="out">--- sau khi main có thay đổi phá vỡ
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit 0d19b1a  tham số: routes
  SHA       -&gt; commit 0d19b1a  tham số: routes
--- ai đó dời tag: git tag -f v1.0.0 main
  main      -&gt; commit e24bc41  tham số: paths
  v1.0.0    -&gt; commit e24bc41  tham số: paths
  SHA       -&gt; commit 0d19b1a  tham số: routes</div>
<p>Trước khi dời tag: <code>main</code> nhận <code>paths</code>, còn <code>v1.0.0</code> và SHA giữ <code>routes</code>. Sau khi dời: <code>v1.0.0</code> đi theo <code>main</code>, chỉ SHA đứng yên. Mã commit của bạn có thể khác con số ở đây, nhất là khi bạn đã sửa <code>smoke.sh</code> ở bài 2 (script chép cả thư viện); điều phải giống là các dòng nào <em>trùng commit với nhau</em>.</p>
<p><strong>Bài 4 — kết quả mong đợi</strong> sau khi sửa dòng đầu của <code>consumers/labflow-iot.Jenkinsfile</code> thành <code>@Library('labflow-lib@v1.0.0') _</code>:</p>
<div class="out">labflow-ai   labflow-lib@3f2c1b0a9d8e…  commit SHA  (không đổi được)
labflow-api  labflow-lib@v1.0.0         giống tag   (dời được nếu không khoá)
labflow-iot  labflow-lib@v1.0.0         giống tag   (dời được nếu không khoá)
labflow-web  labflow-lib@-              KHÔNG GHIM  (đi theo mặc định của Jenkins)</div>
<p>Chỉ dòng <code>labflow-iot</code> đổi, từ "nhánh/khác" sang "giống tag". <code>labflow-web</code> vẫn chưa ghim: đó là việc tiếp theo nếu đây là repo thật.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Shared library (thư viện dùng chung)</span><span class="v">Repo Groovy mà nhiều pipeline cùng nạp.</span></div>
<div class="kv"><span class="k">Global variable (biến toàn cục trong vars)</span><span class="v">Tệp trong vars, gọi được như một step.</span></div>
<div class="kv"><span class="k">Default version (phiên bản mặc định)</span><span class="v">Bản dùng khi @Library không ghi phiên bản.</span></div>
<div class="kv"><span class="k">Implicit load (nạp ngầm)</span><span class="v">Thư viện có sẵn cho mọi pipeline mà không cần khai.</span></div>
<div class="kv"><span class="k">Trusted library (thư viện tin cậy)</span><span class="v">Chạy ngoài sandbox, quyền rất cao.</span></div>
<div class="kv"><span class="k">Mock (bản giả)</span><span class="v">Thay step thật để test không cần Jenkins.</span></div>
<div class="kv"><span class="k">SemVer (đánh số phiên bản theo nghĩa)</span><span class="v">Ba số: phá vỡ, tính năng, sửa lỗi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>vars</code> là cái người ta gọi, <code>src</code> là lớp phía sau, <code>resources</code> là tệp mang theo.</li>
<li><code>@Library('tên@ref')</code> quyết định mã nào chạy; không ghi ref thì theo cấu hình Jenkins.</li>
<li>Nhánh trôi, tag dời được nếu không khoá, SHA cố định.</li>
<li>Kiểm tham số lạ và đổ build ồn ào, đừng để mặc định che lỗi.</li>
<li>Test ba tầng: script thuần, JenkinsPipelineUnit, rồi Jenkins thật.</li>
<li>Quyền đẩy vào thư viện trusted phải được giữ như quyền quản trị.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Extending with Shared Libraries</span><span class="lc-sub">Cấu trúc thư mục, @Library, thư viện trusted và untrusted, Replay.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/JenkinsPipelineUnit" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">JenkinsPipelineUnit</span><span class="lc-sub">Unit test pipeline và bước thư viện bằng step giả.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-groovy-lib/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Groovy Libraries plugin</span><span class="lc-sub">Plugin đứng sau shared library và các bản phát hành.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/pipeline-groovy-lib-plugin/blob/master/src/main/java/org/jenkinsci/plugins/workflow/libs/LibraryConfiguration.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">LibraryConfiguration.java</span><span class="lc-sub">Mã nguồn của luật chọn phiên bản và các giá trị mặc định.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/configuration-as-code-plugin/tree/master/demos/pipeline-groovy-lib" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JCasC demo — pipeline-groovy-lib</span><span class="lc-sub">Khai báo thư viện toàn cục bằng YAML.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Configuration as Code (JCasC): Jenkins from a YAML file|||5.2 — Configuration as Code (JCasC): Jenkins dựng từ một tệp YAML",
      slug: "jgc-5-2-jcasc",
      type: "LESSON",
      isFreePreview: true,
      description: "Khai cấu hình Jenkins bằng YAML, đưa bí mật từ ngoài vào, dựng lại controller từ số 0 và sinh job bằng Job DSL / seed job.",
      content: `${SL('jgc-05-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Configuration as Code</span>
<h2>When Jenkins configuration lives in a YAML file, losing the controller no longer means losing your memory</h2>
<p class="lead">This lesson answers: how to rebuild a Jenkins from zero without clicking through dozens of screens, where secrets go once configuration is in Git, and where jobs come from. Afterwards you can write a JCasC file for the lab, check it before loading it, and rehearse deleting the controller and rebuilding it.</p>

<p>A first-week internship scene: your team asks you to "set up a Jenkins like the running one so we can try an upgrade". The running one was configured by hand for two years. Nobody remembers which fields were changed, which plugins were added or where each credential points. This is the job <strong>JCasC</strong> (Jenkins Configuration as Code, a plugin that declares Jenkins configuration in YAML files) was made for.</p>

<h3>No more clicking through configuration screens: why</h3>
<p>Picture the taxi company. Configuring by hand is like explaining by word of mouth how to arrange desks, plug in phones and split shifts. JCasC is the <strong>assembly drawing of the whole dispatch office</strong>. If the office burns down, rent a new room, hand over the drawing, and build the same thing. The drawing does not keep the log of past trips.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploying to a VPS 4.1 — Configuration lives outside the artifact</a>: configuration and secrets are kept apart from the build and supplied at run time. This lesson applies that idea to the CI machine itself: the Jenkins image is the same everywhere, the YAML says how it must behave, and secrets arrive at startup.</p></div>
<table>
<thead><tr><th>Question</th><th>Clicking in the UI</th><th>JCasC in Git</th></tr></thead>
<tbody>
<tr><td>Who changed what, when?</td><td>Hard to know without an audit plugin</td><td>Read the commit history</td></tr>
<tr><td>Review before applying?</td><td>No</td><td>A merge request, like code</td></tr>
<tr><td>A copy to try an upgrade?</td><td>Click it again from memory</td><td>Same files, another machine</td></tr>
<tr><td>Undo a change?</td><td>Remember the old value</td><td>Revert the commit and reload</td></tr>
</tbody>
</table>
<p>JCasC is a <strong>plugin</strong> (an extension), named <code>configuration-as-code</code> in Jenkins. It <strong>does not install plugins</strong> for you: the project README says so. A Jenkins "built from code" therefore needs two files that travel together: the plugin list (<code>plugins.txt</code>) and the YAML configuration.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the image</span><span class="lz-d">A pinned Jenkins image plus the plugins listed in plugins.txt.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Start</span><span class="lz-d">Secrets are mounted at /run/secrets, the YAML directory is mounted read-only.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">JCasC reads the YAML</span><span class="lz-d">Every &#36;{…} placeholder is replaced by a real value.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Apply to Jenkins</span><span class="lz-d">Accounts, permissions, agents, credentials and jobs appear with nobody clicking.</span></div>
</div>
<p>Where does Jenkins look? The environment variable <code>CASC_JENKINS_CONFIG</code> (or the Java property <code>casc.jenkins.config</code>) takes one or more comma-separated entries: a directory, a file path, or an HTTP/HTTPS address. Directories are scanned recursively for <code>.yml</code>/<code>.yaml</code> files. With neither set, the plugin looks for the single file <code>&#36;JENKINS_HOME/jenkins.yaml</code>.</p>

<h3>The root keys: one drawer per kind of configuration</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">jenkins:</span><span class="lz-v">The core: system message, number of executors (build slots), login, authorization, agents (<code>nodes</code>).</span></div>
<div class="lz-layer"><span class="lz-k">credentials:</span><span class="lz-v">The system-level credential store, covered in lesson 4.2.</span></div>
<div class="lz-layer"><span class="lz-k">unclassified:</span><span class="lz-v">Settings of most plugins, such as the Jenkins address or shared libraries.</span></div>
<div class="lz-layer"><span class="lz-k">tool:</span><span class="lz-v">Build tools such as Git, JDK, Maven.</span></div>
<div class="lz-layer"><span class="lz-k">jobs:</span><span class="lz-v">Job DSL scripts that generate jobs. Only available with the <code>job-dsl</code> plugin.</span></div>
</div>
<p>Related: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a> (credential types and scopes), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a> (declared a shared library under <code>unclassified</code>), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a> (JENKINS_HOME, the directory holding all controller state).</p>

<h3>Step by step 1: the "Jenkins from zero" file set</h3>
<p>Continue the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. Create <code>jgc-lab/b52</code>, <strong>fully separate</strong> from the old lab Jenkins (another Compose project name, another volume, port 8081), so you can rehearse deletion without losing anything. First, the pinned plugin list:</p>
<pre><code class="language-text"># artifactId:version — read on plugins.jenkins.io on 2026-12-08
configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.va_250881b_08cd
matrix-auth:3.3</code></pre>
<p>File <code>b52/Dockerfile</code>. <code>jenkins-plugin-cli</code> is the plugin installer shipped in the official image; <code>--latest=false</code> keeps the pinned versions instead of pulling the newest:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<p>The version numbers above were read on 8 December 2026. When you study this lesson, open each plugin page and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">check the security warnings (lesson 5.3)</a> before reusing them.</p>
<p>The main file, <code>b52/casc/jenkins.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
  authorizationStrategy:
    globalMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false

unclassified:
  location:
    url: "http://localhost:8081/"</code></pre>
<p>Block by block. <code>numExecutors: 0</code>: the controller takes no builds. <code>securityRealm.local</code> means logging in with Jenkins' own user database, with self sign-up off. <code>globalMatrix</code> is a permission table (needs the <code>matrix-auth</code> plugin): only <code>admin</code> has full rights; finer permissions come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>. <code>nodes</code> declares the very <code>agent1</code> you clicked together in lesson 0.1.</p>
<div class="callout warn"><p><strong>One place where the lab is looser than real life.</strong> <code>manuallyTrustedKeyVerificationStrategy</code> with <code>requireInitialManualTrust: false</code> trusts the host key (the SSH server's identity key) on the first connection. In lesson 0.1 you pasted the key by hand, which is stricter. A real server should use a pre-declared key; configure it in the UI, then read the export to get the exact YAML key names of your version.</p></div>
<p>File <code>b52/casc/credentials.yaml</code>. <code>scope: SYSTEM</code> means only Jenkins itself uses it (to reach the agent) and jobs cannot take it; <code>GLOBAL</code> credentials are usable by jobs:</p>
<pre><code class="language-yaml">credentials:
  system:
    domainCredentials:
      - credentials:
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "&#36;{readFile:/run/secrets/agent_key}"
          - usernamePassword:
              scope: GLOBAL
              id: "gitlab-read"
              username: "oauth2"
              password: "&#36;{trim:&#36;{readFile:/run/secrets/gitlab_token}}"</code></pre>
<p>File <code>b52/casc/jobs.yaml</code> creates the job <code>labflow</code>, which reads the Jenkinsfile in your repository. Edit the default value (the part after <code>:-</code>) to your repository address, or add a <code>LABFLOW_REPO</code> variable under <code>environment</code> of the <code>jenkins</code> service in Compose:</p>
<pre><code class="language-yaml">jobs:
  - script: |
      pipelineJob('labflow') {
        definition {
          cpsScm {
            scm {
              git {
                remote {
                  url('&#36;{LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
                  credentials('gitlab-read')
                }
                branch('*/main')
              }
            }
          }
        }
      }</code></pre>
<p>And <code>b52/compose.yaml</code>. Note that the <code>casc</code> directory is mounted <code>:ro</code> (read-only) and sits <strong>outside</strong> JENKINS_HOME:</p>
<pre><code class="language-yaml">name: jgc-casc
services:
  jenkins:
    build: .
    ports:
      - "127.0.0.1:8081:8080"
    environment:
      CASC_JENKINS_CONFIG: /var/jenkins_casc
      CASC_STRICT_SECRET_RESOLUTION: "true"
      JAVA_OPTS: "-Djenkins.install.runSetupWizard=false"
    volumes:
      - casc_home:/var/jenkins_home
      - ./casc:/var/jenkins_casc:ro
    secrets:
      - admin_password
      - agent_key
      - gitlab_token

  agent:
    build: ../lab/agent
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{JENKINS_AGENT_SSH_PUBKEY}

secrets:
  admin_password:
    file: ./secrets/admin_password
  agent_key:
    file: ./secrets/agent_key
  gitlab_token:
    file: ./secrets/gitlab_token

volumes:
  casc_home:</code></pre>
<p><code>-Djenkins.install.runSetupWizard=false</code> skips the first-run wizard, because everything is declared in files. Skip it only when you are sure your YAML sets up login and authorization; otherwise Jenkins may run without asking anyone to log in.</p>

<h3>Step by step 2: check the files before loading them</h3>
<p>Run <code>npm install js-yaml@4</code> once in <code>jgc-lab</code>. Save the program below as <code>jgc-lab/01-soi.mjs</code> and run it from <code>jgc-lab</code>. It only catches a few beginner mistakes (its messages are in Vietnamese):</p>
<pre><code class="language-javascript">// Quick check of JCasC files before loading. Reads real YAML with js-yaml; NOT Jenkins' validator.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dich = process.argv[2] ?? 'b52/casc';
const tep = fs.statSync(dich).isDirectory()
  ? fs.readdirSync(dich).filter((f) =&gt; /&#92;.ya?ml$/i.test(f)).sort().map((f) =&gt; path.join(dich, f))
  : [dich];
const GOC = ['jenkins', 'credentials', 'unclassified', 'tool', 'jobs', 'security'];
const NHAY_CAM = /^(password|secret|privateKey|passphrase|secretKey|token)$/;
let loi = 0;
const bao = (c) =&gt; { loi++; console.log('  ✗ ' + c); };

function di(o, duong) {
  for (const [k, v] of Object.entries(o ?? {})) {
    const d = duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k;
    if (typeof v === 'string' &amp;&amp; NHAY_CAM.test(k) &amp;&amp; !/^&#92;$&#92;{.+&#92;}$/.test(v))
      bao(&#96;&#36;{d}: bí mật viết thẳng trong tệp&#96;);
    if (k === 'allowsSignup' &amp;&amp; v === true) bao(&#96;&#36;{d}: ai cũng tự đăng ký được&#96;);
    if (k === 'numExecutors' &amp;&amp; duong === 'jenkins' &amp;&amp; v &gt; 0) bao(&#96;&#36;{d}: &#36;{v} (build sẽ chạy trên controller)&#96;);
    if (v === 'loggedInUsersCanDoAnything') bao(&#96;&#36;{d}: đăng nhập là làm được mọi thứ&#96;);
    if (v &amp;&amp; typeof v === 'object') di(v, d);
  }
}

for (const f of tep) {
  const doc = yaml.load(fs.readFileSync(f, 'utf8'));
  console.log(&#96;&#36;{f}: gốc = &#36;{Object.keys(doc).join(', ')}&#96;);
  for (const k of Object.keys(doc)) if (!GOC.includes(k)) bao(&#96;gốc lạ "&#36;{k}" (gõ sai?)&#96;);
  di(doc, '');
}
console.log(&#96;số lỗi: &#36;{loi}&#96;);</code></pre>
<p>Also create <code>b52/xau.yaml</code>, a deliberately wrong file (kept <strong>outside</strong> <code>casc/</code> so it is never loaded):</p>
<pre><code class="language-yaml">jenkins:
  numExecutors: 4
  securityRealm:
    local:
      allowsSignup: true
      users:
        - id: "admin"
          password: "admin123"
  authorizationStrategy: loggedInUsersCanDoAnything
credential:
  system: {}</code></pre>
<p>Run <code>node 01-soi.mjs</code> and then <code>node 01-soi.mjs b52/xau.yaml</code>. Output on the authoring machine (the <code>---</code> line only separates the two runs; "số lỗi" means "error count"; the five findings are: unknown root key, builds on the controller, open sign-up, plain-text secret, any logged-in user can do anything):</p>
<div class="out">b52/casc/credentials.yaml: gốc = credentials
b52/casc/jenkins.yaml: gốc = jenkins, unclassified
b52/casc/jobs.yaml: gốc = jobs
số lỗi: 0
--- tệp cố ý sai
b52/xau.yaml: gốc = jenkins, credential
  ✗ gốc lạ "credential" (gõ sai?)
  ✗ jenkins.numExecutors: 4 (build sẽ chạy trên controller)
  ✗ jenkins.securityRealm.local.allowsSignup: ai cũng tự đăng ký được
  ✗ jenkins.securityRealm.local.users.0.password: bí mật viết thẳng trong tệp
  ✗ jenkins.authorizationStrategy: đăng nhập là làm được mọi thứ
số lỗi: 5</div>
<p>This program does not know which keys Jenkins understands. To let Jenkins check, the plugin documents a <code>check</code> endpoint (an address you call); the JSON Schema page (a description of valid keys) says that feature is still beta. The check command is in the rehearsal section below.</p>

<h3>Secrets in JCasC</h3>
<p>The YAML goes into Git, so it <strong>must not contain secrets</strong>. It only holds the names of blanks to fill, written <code>&#36;{name}</code>. Values arrive from outside at startup.</p>
<table>
<thead><tr><th>Syntax</th><th>Meaning according to the plugin's secrets document</th></tr></thead>
<tbody>
<tr><td><code>&#36;{NAME}</code></td><td>Taken from a secret source or an environment variable</td></tr>
<tr><td><code>&#36;{NAME:-default}</code></td><td>Use the default when it is missing</td></tr>
<tr><td><code>&#36;{readFile:/path}</code></td><td>Read a file on the controller</td></tr>
<tr><td><code>&#36;{trim:…}</code></td><td>Remove trailing whitespace and newlines</td></tr>
<tr><td><code>^&#36;{NAME}</code></td><td>Keep the text <code>&#36;{NAME}</code> as it is</td></tr>
</tbody>
</table>
<p>Secret sources: files under <code>/run/secrets/</code> (Docker, Kubernetes; the directory can be changed with the <code>SECRETS</code> variable), a <code>.properties</code> file, HashiCorp Vault, AWS Secrets Manager, Azure Key Vault and others. The document <strong>does not recommend</strong> passing secrets as environment variables because it is unsafe. The lab uses files. The script <code>b52/chuan-bi.sh</code> creates them (checked with shellcheck):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside jgc-lab/b52. Creates secret files on your machine; secrets/ stays OUT of Git.
set -euo pipefail

mkdir -p secrets
printf 'secrets/&#92;n.env&#92;n' &gt; .gitignore
[ -f secrets/admin_password ] || openssl rand -base64 24 &gt; secrets/admin_password
[ -f secrets/agent_key ] || ssh-keygen -t ed25519 -N '' -C jgc-casc -f secrets/agent_key
if [ ! -f secrets/gitlab_token ]; then
  read -r -s -p 'Dán token GitLab (quyền read_repository): ' token
  echo
  printf '%s&#92;n' "$token" &gt; secrets/gitlab_token
fi
printf 'JENKINS_AGENT_SSH_PUBKEY=%s&#92;n' "$(cat secrets/agent_key.pub)" &gt; .env
echo "Xong. Mật khẩu admin nằm trong secrets/admin_password."</code></pre>
<p>What if you mistype a name? According to the document, <strong>by default</strong> JCasC only logs a warning and <strong>replaces it with an empty string</strong>. With <code>CASC_STRICT_SECRET_RESOLUTION=true</code> the load is aborted when a variable cannot be resolved and has no default. Save <code>jgc-lab/02-phan-giai.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of how JCasC replaces &#36;{...}: variables, :-default, ^ escape, readFile, trim, strict mode.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

// FAKE secret directory standing in for /run/secrets in the container
const kho = fs.mkdtempSync('tam-jcasc-');
fs.writeFileSync(path.join(kho, 'admin_password'), 'mat-khau-gia-123&#92;n');
fs.writeFileSync(path.join(kho, 'gitlab_token'), 'token-gia-456&#92;n');
fs.writeFileSync(path.join(kho, 'agent_key'), 'khoa-gia&#92;n');

function tra(bieuThuc, nk) {
  if (bieuThuc.startsWith('trim:')) return bieuThuc.slice(5).trimEnd();
  if (bieuThuc.startsWith('readFile:')) {
    return fs.readFileSync(path.join(kho, path.basename(bieuThuc.slice(9))), 'utf8');
  }
  const [ten, macDinh] = bieuThuc.split(/:-(.*)/s);
  const f = path.join(kho, ten);
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trimEnd();
  if (process.env[ten] !== undefined) return process.env[ten];
  if (macDinh !== undefined) return macDinh;
  nk.push(&#96;không phân giải được &#92;&#36;{&#36;{ten}}&#96;);
  return '';
}

// Replace inside-out; "^&#36;{" is kept and becomes "&#36;{"
function thay(chuoi, nk) {
  const giu = chuoi.replaceAll('^&#36;{', '&#92;u0000');
  let s = giu;
  for (let i = 0; i &lt; 20; i++) {
    const moi = s.replace(/&#92;$&#92;{([^&#36;{}]*)&#92;}/, (_, b) =&gt; tra(b, nk));
    if (moi === s) break;
    s = moi;
  }
  return s.replaceAll('&#92;u0000', '&#36;{');
}

const che = (v) =&gt; (v.length ? &#96;**** (&#36;{v.length} ký tự)&#96; : '(RỖNG)');
const doc = (f) =&gt; yaml.load(fs.readFileSync(f, 'utf8'));
const j = doc('b52/casc/jenkins.yaml');
const c = doc('b52/casc/credentials.yaml').credentials.system.domainCredentials[0].credentials;
const jobs = doc('b52/casc/jobs.yaml').jobs[0].script;

console.log('MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/secrets.adoc');
const muc = [
  ['mật khẩu admin', j.jenkins.securityRealm.local.users[0].password, true],
  ['khoá SSH agent', c[0].basicSSHUserPrivateKey.privateKeySource.directEntry.privateKey, true],
  ['token GitLab', c[1].usernamePassword.password, true],
  ['URL repo', jobs.match(/url&#92;('(.*)'&#92;)/)[1], false],
  ['chữ cần giữ', '^&#36;{BUILD_NUMBER}', false],
  ['quên thoát', 'build so &#36;{BUILD_NUMBER}', false],
  ['gõ nhầm tên', '&#36;{gitlab_tokn}', true],
];
let hong = 0;
for (const [ten, tho, kin] of muc) {
  const nk = [];
  const ra = thay(tho, nk);
  console.log(&#96;&#36;{ten.padEnd(16)}-&gt; &#36;{kin ? che(ra) : JSON.stringify(ra)}&#96;);
  for (const n of nk) console.log(&#96;&#36;{' '.repeat(19)}CẢNH BÁO: &#36;{n}&#96;);
  if (nk.length) hong++;
}
console.log(&#96;mặc định: nạp tiếp, &#36;{hong} chỗ bị thay bằng chuỗi rỗng&#96;);
console.log(&#96;CASC_STRICT_SECRET_RESOLUTION=true: &#36;{hong ? 'HUỶ lần nạp' : 'nạp được'}&#96;);
if (hong) console.log('  nạp lại: giữ cấu hình cũ | lần khởi động đầu: CHƯA có cấu hình cũ để giữ');
fs.rmSync(kho, { recursive: true, force: true });</code></pre>
<p>Run <code>node 02-phan-giai.mjs</code> ("RỖNG" means empty, "CẢNH BÁO" means warning; the last two lines say that strict mode aborts the load, a reload keeps the old configuration, and a first start has no old configuration to keep):</p>
<div class="out">MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/secrets.adoc
mật khẩu admin  -&gt; **** (16 ký tự)
khoá SSH agent  -&gt; **** (9 ký tự)
token GitLab    -&gt; **** (13 ký tự)
URL repo        -&gt; "https://gitlab.com/ten-cua-ban/labflow.git"
chữ cần giữ     -&gt; "&#36;{BUILD_NUMBER}"
quên thoát      -&gt; "build so "
                   CẢNH BÁO: không phân giải được &#36;{BUILD_NUMBER}
gõ nhầm tên     -&gt; (RỖNG)
                   CẢNH BÁO: không phân giải được &#36;{gitlab_tokn}
mặc định: nạp tiếp, 2 chỗ bị thay bằng chuỗi rỗng
CASC_STRICT_SECRET_RESOLUTION=true: HUỶ lần nạp
  nạp lại: giữ cấu hình cũ | lần khởi động đầu: CHƯA có cấu hình cũ để giữ</div>
<p>This is a <strong>simulation</strong>. It keeps the rules in the table above and strict mode. It ignores: precedence between sources, Vault, decryption, and the case where the <code>readFile</code> target does not exist.</p>
<div class="callout danger"><p><strong>"Keeps the old configuration" is only true when reloading an already configured server.</strong> On the <em>first</em> start (empty volume, for example after <code>docker compose down -v</code>) there is no old configuration to keep. This lab also turns the setup wizard off, so do not assume "a failed load is still safe". How to check is in "Rebuilding the controller from zero" below.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing &#36;{BUILD_NUMBER} in a script under jobs.</strong> You think it is text for Jenkins to use at build time. JCasC sees <code>&#36;{…}</code> first and tries to replace it while loading. The variable usually does not exist then: <strong>by default</strong> it is replaced with an empty string; <strong>with strict mode on</strong> (<code>CASC_STRICT_SECRET_RESOLUTION</code>, as in this lab's Compose file) <strong>the load is aborted</strong>. The document says this replacement applies to <em>all</em> JCasC values, not only secrets. In both cases, avoid it by writing <code>^&#36;{BUILD_NUMBER}</code>. Scripts in separate <code>.groovy</code> files (read by a seed job) do not pass through this replacement.</p></div>

<h3>The attacker's view: if configuration can read files, whoever edits configuration can too</h3>
<p><code>&#36;{readFile:…}</code> is convenient, but think backwards: someone who can edit the YAML can write <code>systemMessage: "&#36;{SOME_SECRET}"</code> and read the secret on the home page. The README and the secrets document both warn about this: <strong>anyone with write access to JCasC configuration must be trusted like someone who can read every secret</strong>. So the repository holding the YAML needs branch protection and strict review.</p>
<div class="callout danger"><p><strong>A real vulnerability, published 25 November 2026 (Jenkins Security Advisory, SECURITY-4429, severity High).</strong> The Configuration as Code plugin has an endpoint that <em>validates</em> a YAML file, callable by users with <code>Overall/SystemRead</code> (view configuration only). The plugin resolved variables <em>before</em> validating, and an invalid value was printed in the error message. Result: files on the controller, environment variables and secret source values could be read. Only controllers that enable and grant SystemRead were affected. Fixed in <code>2148.v9d0c041b_a_13c</code>. Lesson: update plugins following advisories, and a "read only" permission is not automatically harmless.</p></div>
<p>There is also <strong>Export configuration</strong> (dump the running configuration as YAML) on the <code>/configuration-as-code/</code> page: standard Jenkins secrets are exported in encrypted form, but the document says the plugin <strong>cannot guarantee</strong> it blocks every case. Read carefully before pasting an export into Git or chat. An export also <strong>contains no jobs</strong> and may not be loadable as it is.</p>
<p>Scanning for secrets with a tool is still worth doing, but do not trust it alone. The program <code>05-quet.mjs</code> (save it in <code>jgc-lab/</code>; needs gitleaks and shellcheck) creates a temporary YAML with a short password and a fake token assembled at run time, then runs the real gitleaks (a secret detector); at the end it lints the shell script and re-reads this lesson's YAML files:</p>
<pre><code class="language-javascript">// REAL runs of gitleaks, shellcheck and js-yaml. The fake token is assembled at run time.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const d = fs.mkdtempSync('tam-quet-');
const gia = ['gh', 'p_'].join('') + crypto.randomBytes(27).toString('base64').replace(/[^A-Za-z0-9]/g, 'a').slice(0, 36);
fs.writeFileSync(path.join(d, 'jenkins.yaml'), [
  'jenkins:', '  securityRealm:', '    local:', '      users:',
  '        - id: "admin"', '          password: "admin123"',
  'credentials:', '  system:', '    domainCredentials:', '      - credentials:',
  '          - string:', '              id: "gh"', &#96;              secret: "&#36;{gia}"&#96;, '',
].join('&#92;n'));

const r = spawnSync('gitleaks', ['dir', d, '--no-banner', '--redact', '--report-format', 'json',
  '--report-path', '-', '--log-level', 'error'], { encoding: 'utf8' });
console.log(&#96;gitleaks mã thoát: &#36;{r.status}&#96;);
for (const f of JSON.parse(r.stdout)) console.log(&#96;  &#36;{f.RuleID} ở dòng &#36;{f.StartLine}&#96;);
console.log('(dòng 6 có mật khẩu "admin123" viết thẳng — có trong danh sách trên không?)');
fs.rmSync(d, { recursive: true, force: true });

const s = spawnSync('shellcheck', ['b52/chuan-bi.sh'], { encoding: 'utf8' });
console.log(&#96;shellcheck b52/chuan-bi.sh: mã thoát &#36;{s.status}&#96;);
for (const f of ['compose.yaml', 'casc/jenkins.yaml', 'casc/credentials.yaml', 'casc/jobs.yaml'])
  console.log(&#96;js-yaml b52/&#36;{f}: &#36;{Object.keys(yaml.load(fs.readFileSync('b52/' + f, 'utf8'))).join(', ')}&#96;);</code></pre>
<div class="out">gitleaks mã thoát: 1
  github-pat ở dòng 13
(dòng 6 có mật khẩu "admin123" viết thẳng — có trong danh sách trên không?)
shellcheck b52/chuan-bi.sh: mã thoát 0
js-yaml b52/compose.yaml: name, services, secrets, volumes
js-yaml b52/casc/jenkins.yaml: jenkins, unclassified
js-yaml b52/casc/credentials.yaml: credentials
js-yaml b52/casc/jobs.yaml: jobs</div>
<p>Gitleaks caught the token on line 13 but <strong>did not report</strong> the password <code>admin123</code> on line 6. A check by key name, as in <code>01-soi.mjs</code>, covers that gap. This is one run with gitleaks 8.30.1 and its default rules.</p>

<h3>Several files, several teams: how they merge</h3>
<p>One directory may hold several files, like <code>jenkins.yaml</code> and <code>credentials.yaml</code> above. By default (<code>errorOnConflict</code>) files may only <strong>supplement</strong> one another: two files setting the same value is an error. With <code>CASC_MERGE_STRATEGY=override</code> a file loaded later overrides an earlier one. Suppose team B adds <code>b52/them-doi-b.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "Chao mung doi B"
  numExecutors: 2
unclassified:
  location:
    adminAddress: "doi-b@example.com"</code></pre>
<p>Save <code>jgc-lab/03-gop.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of merging several JCasC files (errorOnConflict is the default, override is optional).
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = ['b52/casc/jenkins.yaml', 'b52/them-doi-b.yaml'];

function gop(dich, nguon, duong, kieu, tenTep) {
  for (const [k, v] of Object.entries(nguon)) {
    const d = duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k;
    if (!(k in dich)) dich[k] = v;
    else if (v &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v)) gop(dich[k], v, d, kieu, tenTep);
    else if (kieu === 'override') {
      console.log(&#96;  đè &#36;{d}: &#36;{JSON.stringify(dich[k])} -&gt; &#36;{JSON.stringify(v)}&#96;);
      dich[k] = v;
    } else throw new Error(&#96;xung đột ở &#36;{d} (&#36;{tenTep})&#96;);
  }
  return dich;
}

console.log('MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/mergeStrategy.md');
for (const kieu of ['errorOnConflict', 'override']) {
  console.log(&#96;== CASC_MERGE_STRATEGY=&#36;{kieu}&#96;);
  try {
    const ra = tep.reduce((a, f) =&gt; gop(a, yaml.load(fs.readFileSync(f, 'utf8')), '', kieu, f), {});
    console.log(&#96;  kết quả: numExecutors=&#36;{ra.jenkins.numExecutors}, location=&#36;{JSON.stringify(ra.unclassified.location)}&#96;);
  } catch (e) {
    console.log(&#96;  DỪNG: &#36;{e.message}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/mergeStrategy.md
== CASC_MERGE_STRATEGY=errorOnConflict
  DỪNG: xung đột ở jenkins.systemMessage (b52/them-doi-b.yaml)
== CASC_MERGE_STRATEGY=override
  đè jenkins.systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien" -&gt; "Chao mung doi B"
  đè jenkins.numExecutors: 0 -&gt; 2
  kết quả: numExecutors=2, location={"url":"http://localhost:8081/","adminAddress":"doi-b@example.com"}</div>
<p>The simulation keeps those two strategies for single values; it does not model how the plugin merges lists. Look at the line <code>numExecutors: 0 -&gt; 2</code>: under <code>override</code>, an extra file silently opened executors on the controller. Keep the default.</p>

<h3>Rebuilding the controller from zero</h3>
<p>This is the only test worth trusting: <strong>delete and rebuild</strong>. The GitLab.com incident of 31 January 2017 taught that a backup mechanism never rehearsed may not work; the same holds for "Jenkins from code".</p>
<div class="callout danger"><p><strong>If the load fails on a fresh build, do not treat Jenkins as protected.</strong> This lab's login and permissions come from the YAML itself, and the setup wizard is off. A reload on a configured server still has the old configuration; a fresh build does not. After <em>every</em> build, do all three:</p>
<ol>
<li>Read the log: <code>docker compose logs jenkins</code>, looking for Configuration as Code errors and unresolved variables.</li>
<li>Open the page in a private window: it must <strong>require a login</strong>. If you land straight on the dashboard, stop at once (<code>docker compose stop jenkins</code>) and fix the files.</li>
<li>Keep the port on <code>127.0.0.1</code> only (as in <code>127.0.0.1:8081:8080</code> in the Compose file) until the two checks above pass.</li>
</ol></div>
<pre><code class="language-bash">cd jgc-lab/b52
bash chuan-bi.sh                      <span class="tok-comment"># asks for the GitLab token once</span>
docker compose up -d --build
docker compose logs -f jenkins        <span class="tok-comment"># Ctrl+C to stop following the log</span>
<span class="tok-comment"># Open http://localhost:8081, log in as admin with the content of secrets/admin_password</span>

<span class="tok-comment"># Rehearse losing the controller. ONLY inside b52: -v deletes this project's volumes</span>
docker compose down -v
docker compose up -d</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no Jenkins) — on your machine you should see:</strong> no "Unlock Jenkins" screen; a login page; after logging in, the "LabFlow CI…" message, agent <code>agent1</code>, two credentials and the job <code>labflow</code>. No variable resolution warning in the log. On Linux, if the log says a file in <code>/run/secrets</code> cannot be read, check that the user running Jenkins inside the container can read the secret file. If Jenkins does not come up, read the log: a wrong YAML key or a missing plugin is usually named there. <strong>Done when:</strong> after <code>down -v</code> and <code>up -d</code>, all of it is back without you clicking a single configuration field.</p></div>
<p>Check a file without loading it, and reload without restarting. First create an API token for <code>admin</code> on the user page:</p>
<pre><code class="language-bash">cd jgc-lab/b52
read -r -s -p 'API token cua admin: ' JTOKEN; echo
curl -X POST -u "admin:$JTOKEN" -H 'Content-Type: application/yaml' &#92;
  --data-binary @casc/jenkins.yaml &#92;
  http://localhost:8081/manage/configuration-as-code/check
<span class="tok-comment"># Reload: Manage Jenkins → Configuration as Code → Reload existing configuration</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> according to the document, a valid file returns the empty JSON array <code>[]</code>, a faulty one returns a list of issues. <strong>Done when:</strong> the correct file returns <code>[]</code>; temporarily misspelling one key makes the answer non-empty. Fix it afterwards.</p></div>
<p>There is also a token-based reload endpoint, <code>/reload-configuration-as-code/</code>, <strong>disabled by default</strong> and enabled only when <code>CASC_RELOAD_TOKEN</code> is set. The token travels in the URL, so it easily lands in proxy logs; beginners should leave it off.</p>
<table>
<thead><tr><th>After rebuilding</th><th>Does it come back?</th><th>Thanks to</th></tr></thead>
<tbody>
<tr><td>Pinned Jenkins and plugin versions</td><td>Yes</td><td>Dockerfile, plugins.txt</td></tr>
<tr><td>Login, permissions, agents, address</td><td>Yes</td><td>jenkins.yaml</td></tr>
<tr><td>Credentials</td><td>Yes, if the secret files survive</td><td>An external secret store, not Git</td></tr>
<tr><td>Jobs</td><td>Yes, the job definitions</td><td>jobs / seed job</td></tr>
<tr><td>Build history, build numbers, artifacts</td><td><strong>No</strong></td><td>Needs a JENKINS_HOME backup (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>)</td></tr>
<tr><td>Anything clicked but not declared</td><td><strong>No</strong></td><td>Nothing</td></tr>
</tbody>
</table>

<h3>Configuration drift: someone still clicks in the UI</h3>
<p>JCasC does not lock the UI. Someone with permission can still change things, and the running Jenkins departs from Git. This is called <strong>drift</strong>. On the next load, values declared in the files are set back to what the files say. For things not declared, do not guess: test on a copy. To detect drift, export the configuration regularly and compare. Example with a fake export, <code>b52/dang-chay.yaml</code>:</p>
<pre><code class="language-yaml"># Stand-in for an "Export configuration" dump from a running Jenkins (shortened)
jenkins:
  systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien"
  numExecutors: 2
  quietPeriod: 5
  securityRealm:
    local:
      allowsSignup: false
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux docker"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
unclassified:
  location:
    url: "http://localhost:8081/"</code></pre>
<pre><code class="language-javascript">// Compare the file in Git with an export from Jenkins: only single values in the shared part.
import fs from 'node:fs';
import yaml from 'js-yaml';

function phang(o, d = '', ra = new Map()) {
  if (o &amp;&amp; typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) phang(v, d ? &#96;&#36;{d}.&#36;{k}&#96; : k, ra);
  } else ra.set(d, o);
  return ra;
}
const nap = (f) =&gt; phang(yaml.load(fs.readFileSync(f, 'utf8')));
const git = nap('b52/casc/jenkins.yaml');
const that = nap('b52/dang-chay.yaml');
const BO = /password|privateKey|authorizationStrategy|launcher/;

console.log('== khai trong Git nhưng Jenkins đang khác');
for (const [k, v] of git)
  if (!BO.test(k) &amp;&amp; that.has(k) &amp;&amp; that.get(k) !== v)
    console.log(&#96;  &#36;{k}: Git=&#36;{JSON.stringify(v)} | Jenkins=&#36;{JSON.stringify(that.get(k))}&#96;);
console.log('== có trên Jenkins nhưng KHÔNG khai trong Git');
for (const [k, v] of that) if (!git.has(k)) console.log(&#96;  &#36;{k} = &#36;{JSON.stringify(v)}&#96;);</code></pre>
<div class="out">== khai trong Git nhưng Jenkins đang khác
  jenkins.numExecutors: Git=0 | Jenkins=2
  jenkins.nodes.0.permanent.labelString: Git="linux" | Jenkins="linux docker"
== có trên Jenkins nhưng KHÔNG khai trong Git
  jenkins.quietPeriod = 5</div>
<p>A real run on fake data (the first section lists values that differ from Git, the second lists values Git never declared). The program only compares single values and skips a few sensitive branches; a real Jenkins export writes many more keys and may order them differently.</p>

<h3>Job DSL and the seed job</h3>
<p><strong>Job DSL</strong> (a domain language for describing jobs in Groovy, provided by the <code>job-dsl</code> plugin) generates jobs from code. A <strong>seed job</strong> is a job whose work is creating other jobs. Picture a manager whose only task is to read the list of routes and draw up a duty board for each.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">JCasC</div><div class="lz-nsub">Builds the controller and creates exactly one job: seed.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Seed job</div><div class="lz-nsub">Checks out the labflow-jobs repository and runs the jobDsl step.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Generated jobs</div><div class="lz-nsub">labflow-api, labflow-web, labflow-iot.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Each repository's Jenkinsfile</div><div class="lz-nsub">Says how that job builds (chapter 2).</div></div></div>
</div>
<p>Keep the roles clear: <strong>Job DSL creates jobs</strong>, <strong>the Jenkinsfile describes the work inside a job</strong>, <strong>a shared library holds the common parts</strong>. The <code>labflow-jobs</code> repository has two files. <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Seed') {
      steps {
        jobDsl targets: 'jobs/*.groovy',
               removedJobAction: 'DISABLE',
               removedViewAction: 'IGNORE'
      }
    }
  }
}</code></pre>
<p><code>jobs/dich_vu.groovy</code>. Name the file with letters and underscores, no hyphens, because Job DSL treats a script file name like a Groovy class name:</p>
<pre><code class="language-text">// jobs/dich_vu.groovy — one list entry per service, Job DSL creates one job each
['labflow-api', 'labflow-web', 'labflow-iot'].each { ten -&gt;
  pipelineJob(ten) {
    description('Sinh bởi seed job. Sửa trong Git, đừng sửa trên giao diện.')
    definition {
      cpsScm {
        scm {
          git {
            remote {
              url("https://gitlab.com/ten-cua-ban/&#36;{ten}.git")
              credentials('gitlab-read')
            }
            branch('*/main')
          }
        }
      }
    }
  }
}</code></pre>
<p>(These two files are not run in this lesson — the authoring machine has no Jenkins or Groovy.) Adding a service means adding a name to the list and opening a merge request. But merging <strong>does not guarantee the seed job can run</strong>: see script approval just below.</p>
<p><code>removedJobAction</code> decides what happens to a job removed from the script. The default is <code>IGNORE</code> (a job removed from the script stays and can still run). <code>DISABLE</code> disables it. <code>DELETE</code> deletes it together with its build history. This lesson chooses <code>DISABLE</code>.</p>
<p>For JCasC to create the seed job too, add one more item under <code>jobs:</code> like the <code>labflow</code> job above, renamed to <code>seed</code> and pointing at the <code>labflow-jobs</code> repository.</p>
<div class="callout danger"><p><strong>A Job DSL script is code running on Jenkins.</strong> With Jenkins security on, the plugin integrates with Script Security, and there are two ways for a script to be allowed to run. <strong>Do not switch script security off to stop the nagging.</strong> See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>.</p></div>
<p><strong>Way 1 — approval (the sample Jenkinsfile above works this way, because it does not enable the sandbox).</strong> An administrator reads the script and approves it on the "In-process Script Approval" page. The approval is tied to <em>the exact content</em> that was read. A script from SCM (source control) that changes by even one line <strong>must be approved again</strong>. For example, with <code>dich_vu.groovy</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">First time</span><span class="lz-t">Seed is blocked</span><span class="lz-d">An administrator reads the script, approves, reruns the seed: three jobs appear.</span></div>
<div class="lz-step"><span class="lz-k">Edit</span><span class="lz-t">Add one name</span><span class="lz-d">Open a merge request and merge. The script content is now different.</span></div>
<div class="lz-step"><span class="lz-k">Run seed</span><span class="lz-t">Blocked again</span><span class="lz-d">The new job has not been created.</span></div>
<div class="lz-step"><span class="lz-k">Re-approve</span><span class="lz-t">Approve the new version</span><span class="lz-d">Run the seed once more and the new job appears.</span></div>
</div>
<p><strong>Way 2 — sandbox (a fence blocking dangerous calls).</strong> Add <code>sandbox: true</code> to the <code>jobDsl</code> step:</p>
<pre><code class="language-text">jobDsl targets: 'jobs/*.groovy',
       sandbox: true,                  <span class="tok-comment">// run the script in the sandbox</span>
       removedJobAction: 'DISABLE',    <span class="tok-comment">// unchanged</span>
       removedViewAction: 'IGNORE'</code></pre>
<p>It comes with a condition: the seed job must <strong>run as a particular user</strong>, usually configured with the Authorize Project plugin, and that user must be allowed to create and modify the jobs the script generates (<code>Job/Create</code>, <code>Job/Configure</code>). Picture it this way: the manager no longer needs a signature on every duty board, but must wear their own name badge and can only do what that badge allows. This lesson's <code>plugins.txt</code> does <strong>not include</strong> Authorize Project, so adding <code>sandbox: true</code> alone is not enough. The sandbox also blocks some operations, so a script that uses them fails. (The snippet above is not run in this lesson — the authoring machine has no Jenkins.)</p>
<table>
<thead><tr><th></th><th>Approval</th><th>Sandbox</th></tr></thead>
<tbody>
<tr><td>After editing the script</td><td>An administrator approves again</td><td>Runs right away, if it calls nothing blocked</td></tr>
<tr><td>What you need</td><td>An administrator willing to read</td><td>Authorize Project and a user with enough permission</td></tr>
</tbody>
</table>

<h3>What if…</h3>
<ul>
<li><strong>What if the secrets/ directory is lost?</strong> The configuration can be rebuilt, the secrets cannot. Secrets need their own home and a re-issue procedure (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a>).</li>
<li><strong>What if a plugin upgrade renames a YAML key?</strong> The next start may fail. Try it on the <code>b52</code> copy before touching a real server.</li>
<li><strong>What if you fix something in the UI during an emergency?</strong> Fine, but write it back into the YAML right away, or the next load will override it.</li>
<li><strong>What is the GitLab equivalent?</strong> The closest thing to the controller is the GitLab server. Self-managed GitLab (Linux package) declares server configuration in <code>/etc/gitlab/gitlab.rb</code> and applies it with <code>sudo gitlab-ctl reconfigure</code>. Some settings still live in the database, changed on the Admin page or through the API, so keeping <code>gitlab.rb</code> alone is not enough to rebuild. Runner configuration lives separately in <code>config.toml</code>. Jobs are already in each repository's <code>.gitlab-ci.yml</code>, so no seed job is needed. With SaaS GitHub Actions there is no controller for you to build.</li>
</ul>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com has no Jenkins, so it <strong>does not need JCasC</strong>. Part of the idea is already there: Docker Compose describes the services, secrets sit in a <code>.env</code> file on the VPS, and deployment is the <code>deploy-nha.sh</code> script. The question worth asking is the same as in this lesson: if the VPS is lost, which files in Git can rebuild the machine, and what lives only on the VPS disk (PostgreSQL data, <code>.env</code>, things typed by hand)? A Jenkins is worth building only with many repositories, many people, or a customer who requires it; once you do build one, starting with JCasC costs less than turning hand-clicked configuration into files later.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The YAML, <code>plugins.txt</code> and Dockerfile live in a platform team repository; changes go through reviewed merge requests.</li>
<li>Changes are tried on a temporary controller before being loaded into the real one.</li>
<li>Secrets come from a secret store or from files mounted by the deployment system, never from the repository.</li>
<li>Permission to change configuration in the UI is kept as narrow as possible; drift is checked.</li>
<li>Interns are often asked to add an agent to the YAML, add a job to the seed script, or move a hand-clicked field into the files (export, copy only the part you need, not the whole export).</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "What is JCasC and how does it differ from a Jenkinsfile?"</strong> Sample: JCasC declares the configuration of the <em>controller</em> in YAML; a Jenkinsfile declares <em>one project's pipeline</em> and lives in that project's repository. Follow-up "why both?": one describes the factory, the other how one product is made; different editors and permissions. Common mistake: saying JCasC replaces the Jenkinsfile.</p>
<p><strong>Fresher — "Where do secrets go when configuration is in Git?"</strong> Sample: Git only holds <code>&#36;{…}</code> blanks; values come from secret files or a secret store at run time; enable strict mode. Follow-up "why not environment variables?": the documentation considers it unsafe; environment variables are easy to read and print. Common mistake: "encrypt and commit, done" without saying who holds the decryption key.</p>
<p><strong>1–2 years — "The controller died. How do you recover, and what is lost?"</strong> Sample: build the image from code, mount secrets, load the YAML, run the seed; restore build history from a JENKINS_HOME backup. Follow-up "how do you know the procedure works?": rehearse it regularly on an empty machine. Common mistake: claiming JCasC replaces backups.</p>
<p><strong>3+ years — "What are the risks of keeping CI configuration in Git?"</strong> Sample: whoever can merge into that repository can almost act as admin (read secrets via <code>readFile</code>, run Job DSL, declare a trusted library); protect the branch, use dedicated reviewers, follow advisories. Follow-up "how do you reduce the risk with many contributing teams?": application teams only edit sandboxed job scripts, the platform team owns system configuration. Common mistake: listing only benefits.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>jgc-lab/b52</code> with exactly the files above. Run <code>node 01-soi.mjs</code>; it must print <code>số lỗi: 0</code>.</li>
<li>Run <code>node 01-soi.mjs b52/xau.yaml</code> and fix <code>xau.yaml</code> error by error until it reaches 0.</li>
<li>Change directory: <code>cd b52</code> (steps 3–5 run inside <code>jgc-lab/b52</code>). Run <code>bash chuan-bi.sh</code> and <code>docker compose up -d --build</code>, then log in on port 8081.</li>
<li>Change the system message <em>in the UI</em>, click "Reload existing configuration", and watch it return to what the file says.</li>
<li>Still inside <code>jgc-lab/b52</code>: run <code>docker compose down -v</code> and then <code>docker compose up -d</code> (never in another directory).</li>
</ol>
<p><strong>Done when:</strong> step 1 prints <code>số lỗi: 0</code>; after step 5 the job <code>labflow</code> and agent <code>agent1</code> are back without configuration clicks; <code>git status</code> in <code>b52</code> lists neither <code>secrets/</code> nor <code>.env</code> (if <code>b52</code> is a Git repository).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JCasC</span><span class="v">The plugin that configures the controller from YAML.</span></div>
<div class="kv"><span class="k">Interpolation</span><span class="v">Replacing &#36;{…} with real values at load time.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">The running machine differs from the files in Git.</span></div>
<div class="kv"><span class="k">Reload</span><span class="v">Apply configuration again without restarting.</span></div>
<div class="kv"><span class="k">Job DSL</span><span class="v">Groovy scripts that generate jobs.</span></div>
<div class="kv"><span class="k">Seed job</span><span class="v">A job that runs Job DSL to create other jobs.</span></div>
<div class="kv"><span class="k">Export</span><span class="v">Dumping running configuration to YAML; jobs are not included.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>JCasC puts controller configuration in Git; plugins must be declared separately and pinned.</li>
<li>The YAML holds only <code>&#36;{…}</code> blanks; secrets come from outside, and strict mode is worth enabling.</li>
<li>Whoever can edit JCasC configuration must be trusted like someone who can read every secret.</li>
<li>Rebuilding from code brings back configuration and jobs, not build history.</li>
<li>A seed job creates jobs, a Jenkinsfile describes the work; never switch script security off.</li>
<li>Trust the rebuild procedure only after really deleting the lab copy and rebuilding it.</li>
</ul>

<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code — plugin page</span><span class="lc-sub">How to point at the files, examples, and links to the secrets, reload and export documents.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/configuration-as-code-plugin" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JCasC source and demos directory</span><span class="lc-sub">Sample YAML for agents, credentials and login; docs/features covers secrets and merging.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/job-dsl/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Job DSL — plugin page</span><span class="lc-sub">Writing jobs as code, with links to the API and script security documents.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2026-11-25/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory, 25 November 2026</span><span class="lc-sub">The original text on the Configuration as Code file read vulnerability (SECURITY-4429).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Configuration as Code</span>
<h2>Cấu hình Jenkins nằm trong một tệp YAML thì mất controller không còn là mất trí nhớ</h2>
<p class="lead">Bài này trả lời: làm sao dựng lại một Jenkins từ số 0 mà không bấm lại hàng chục màn hình, bí mật để ở đâu khi cấu hình đã nằm trong Git, và job sinh ra từ đâu. Học xong bạn viết được tệp JCasC cho lab, soát được nó trước khi nạp và tự diễn tập xoá controller rồi dựng lại.</p>

<p>Tình huống tuần đầu thực tập: anh chị trong đội bảo "dựng cho em một Jenkins giống con đang chạy để thử nâng cấp". Con đang chạy được bấm tay suốt hai năm. Không ai nhớ ô nào đã đổi, plugin nào cài thêm, credential nào trỏ đi đâu. Đó là loại việc <strong>JCasC</strong> (Jenkins Configuration as Code, plugin cho phép khai cấu hình Jenkins bằng tệp YAML) sinh ra để giải.</p>

<h3>Không bấm giao diện cấu hình: vì sao</h3>
<p>Liên tưởng: tổng đài taxi. Cách bấm tay giống như dặn miệng cách kê bàn, cắm điện thoại, chia ca. JCasC là <strong>bản vẽ lắp ráp nguyên văn phòng tổng đài</strong>. Cháy văn phòng thì thuê phòng mới, đưa bản vẽ cho thợ, lắp lại y hệt. Sổ ghi các chuyến đã chạy thì bản vẽ không giữ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy lên VPS 4.1 — Cấu hình sống ngoài tạo tác</a>: cấu hình và bí mật tách khỏi bản build, đưa vào lúc chạy. Bài này áp ý đó cho chính cái máy CI: ảnh Jenkins giống nhau ở mọi nơi, tệp YAML nói nó phải cư xử thế nào, bí mật được đưa vào lúc khởi động.</p></div>
<table>
<thead><tr><th>Câu hỏi</th><th>Bấm giao diện</th><th>JCasC trong Git</th></tr></thead>
<tbody>
<tr><td>Ai đổi gì, khi nào?</td><td>Khó biết, trừ khi cài plugin ghi vết</td><td>Xem lịch sử commit</td></tr>
<tr><td>Review trước khi áp dụng?</td><td>Không</td><td>Merge request như mã</td></tr>
<tr><td>Dựng bản sao để thử nâng cấp?</td><td>Bấm lại từ trí nhớ</td><td>Cùng tệp, máy khác</td></tr>
<tr><td>Quay lui một thay đổi?</td><td>Nhớ giá trị cũ</td><td>Revert commit rồi nạp lại</td></tr>
</tbody>
</table>
<p>JCasC là một <strong>plugin</strong> (phần mở rộng), tên trên Jenkins là <code>configuration-as-code</code>. Nó <strong>không cài plugin</strong> giúp bạn: README của dự án nói rõ điều này. Vì vậy một Jenkins "dựng từ mã" cần hai tệp đi cặp: danh sách plugin (<code>plugins.txt</code>) và tệp cấu hình YAML.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đóng ảnh</span><span class="lz-d">Ảnh Jenkins ghim phiên bản + plugin đọc từ plugins.txt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khởi động</span><span class="lz-d">Bí mật được gắn vào /run/secrets, thư mục YAML được gắn chỉ đọc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">JCasC đọc YAML</span><span class="lz-d">Thay các chỗ &#36;{…} bằng giá trị thật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Áp vào Jenkins</span><span class="lz-d">Tài khoản, quyền, agent, credential, job xuất hiện mà không ai bấm.</span></div>
</div>
<p>Jenkins tìm tệp ở đâu? Biến môi trường <code>CASC_JENKINS_CONFIG</code> (hoặc thuộc tính Java <code>casc.jenkins.config</code>) nhận một hoặc nhiều mục cách nhau bằng dấu phẩy: thư mục, đường dẫn tệp, hoặc địa chỉ HTTP/HTTPS. Thư mục được quét cả thư mục con để tìm tệp <code>.yml</code>/<code>.yaml</code>. Không đặt gì thì plugin tìm đúng một tệp <code>&#36;JENKINS_HOME/jenkins.yaml</code>.</p>

<h3>Các gốc của tệp: mỗi phần cấu hình một ngăn</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">jenkins:</span><span class="lz-v">Lõi: lời nhắn hệ thống, số executor (chỗ chạy build), đăng nhập, phân quyền, agent (<code>nodes</code>).</span></div>
<div class="lz-layer"><span class="lz-k">credentials:</span><span class="lz-v">Kho credential (thông tin xác thực) mức hệ thống, học ở bài 4.2.</span></div>
<div class="lz-layer"><span class="lz-k">unclassified:</span><span class="lz-v">Cấu hình của phần lớn plugin, ví dụ địa chỉ Jenkins, shared library.</span></div>
<div class="lz-layer"><span class="lz-k">tool:</span><span class="lz-v">Công cụ build như Git, JDK, Maven.</span></div>
<div class="lz-layer"><span class="lz-k">jobs:</span><span class="lz-v">Script Job DSL để sinh job. Chỉ có khi cài thêm plugin <code>job-dsl</code>.</span></div>
</div>
<p>Liên quan: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a> (loại credential và phạm vi), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a> (đã khai shared library bằng <code>unclassified</code>), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a> (JENKINS_HOME, thư mục chứa mọi trạng thái của controller).</p>

<h3>Chạy thử từng bước 1: bộ tệp "Jenkins từ số 0"</h3>
<p>Làm tiếp lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Tạo thư mục <code>jgc-lab/b52</code>, <strong>tách hẳn</strong> khỏi Jenkins lab cũ (tên dự án Compose khác, volume khác, cổng 8081) để diễn tập xoá mà không mất gì. Đầu tiên là danh sách plugin có ghim phiên bản:</p>
<pre><code class="language-text"># artifactId:version — đọc trên plugins.jenkins.io ngày 08/12/2026
configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.va_250881b_08cd
matrix-auth:3.3</code></pre>
<p>Tệp <code>b52/Dockerfile</code>. <code>jenkins-plugin-cli</code> là công cụ cài plugin có sẵn trong ảnh chính thức; <code>--latest=false</code> giữ đúng phiên bản đã ghim thay vì kéo bản mới nhất:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<p>Số phiên bản ở trên đọc ngày 08/12/2026. Khi bạn học bài này, hãy mở trang từng plugin và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">kiểm cảnh báo bảo mật (bài 5.3)</a> trước khi dùng lại.</p>
<p>Tệp chính <code>b52/casc/jenkins.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
  authorizationStrategy:
    globalMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false

unclassified:
  location:
    url: "http://localhost:8081/"</code></pre>
<p>Đọc từng khối. <code>numExecutors: 0</code>: controller không nhận build nào. <code>securityRealm.local</code> là đăng nhập bằng kho tài khoản của chính Jenkins, tắt tự đăng ký. <code>globalMatrix</code> là bảng quyền (cần plugin <code>matrix-auth</code>): chỉ <code>admin</code> có toàn quyền; chia quyền kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>. <code>nodes</code> khai đúng con <code>agent1</code> bạn đã bấm tay ở bài 0.1.</p>
<div class="callout warn"><p><strong>Một chỗ lab làm dễ hơn thật.</strong> <code>manuallyTrustedKeyVerificationStrategy</code> với <code>requireInitialManualTrust: false</code> tin luôn host key (khoá nhận dạng máy chủ SSH) trong lần nối đầu. Ở bài 0.1 bạn dán khoá bằng tay, chặt hơn. Máy thật nên dùng cách khai sẵn khoá; hãy cấu hình trên giao diện rồi xem bản xuất (export) để lấy đúng tên khoá YAML của phiên bản bạn đang chạy.</p></div>
<p>Tệp <code>b52/casc/credentials.yaml</code>. <code>scope: SYSTEM</code> nghĩa là chỉ Jenkins dùng (để nối agent), job không lấy được; <code>GLOBAL</code> thì job dùng được:</p>
<pre><code class="language-yaml">credentials:
  system:
    domainCredentials:
      - credentials:
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "&#36;{readFile:/run/secrets/agent_key}"
          - usernamePassword:
              scope: GLOBAL
              id: "gitlab-read"
              username: "oauth2"
              password: "&#36;{trim:&#36;{readFile:/run/secrets/gitlab_token}}"</code></pre>
<p>Tệp <code>b52/casc/jobs.yaml</code> tạo job <code>labflow</code> đọc Jenkinsfile trong repo của bạn. Sửa giá trị mặc định (phần sau <code>:-</code>) thành địa chỉ repo của bạn; hoặc thêm biến <code>LABFLOW_REPO</code> vào mục <code>environment</code> của dịch vụ <code>jenkins</code> trong Compose:</p>
<pre><code class="language-yaml">jobs:
  - script: |
      pipelineJob('labflow') {
        definition {
          cpsScm {
            scm {
              git {
                remote {
                  url('&#36;{LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
                  credentials('gitlab-read')
                }
                branch('*/main')
              }
            }
          }
        }
      }</code></pre>
<p>Và <code>b52/compose.yaml</code>. Chú ý thư mục <code>casc</code> được gắn <code>:ro</code> (chỉ đọc) và nằm <strong>ngoài</strong> JENKINS_HOME:</p>
<pre><code class="language-yaml">name: jgc-casc
services:
  jenkins:
    build: .
    ports:
      - "127.0.0.1:8081:8080"
    environment:
      CASC_JENKINS_CONFIG: /var/jenkins_casc
      CASC_STRICT_SECRET_RESOLUTION: "true"
      JAVA_OPTS: "-Djenkins.install.runSetupWizard=false"
    volumes:
      - casc_home:/var/jenkins_home
      - ./casc:/var/jenkins_casc:ro
    secrets:
      - admin_password
      - agent_key
      - gitlab_token

  agent:
    build: ../lab/agent
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{JENKINS_AGENT_SSH_PUBKEY}

secrets:
  admin_password:
    file: ./secrets/admin_password
  agent_key:
    file: ./secrets/agent_key
  gitlab_token:
    file: ./secrets/gitlab_token

volumes:
  casc_home:</code></pre>
<p><code>-Djenkins.install.runSetupWizard=false</code> bỏ màn hình cài đặt ban đầu, vì mọi thứ đã khai trong tệp. Chỉ bỏ khi bạn chắc tệp YAML có đăng nhập và phân quyền; nếu không, Jenkins có thể chạy mà không bắt đăng nhập.</p>

<h3>Chạy thử từng bước 2: soát tệp trước khi nạp</h3>
<p>Trong <code>jgc-lab</code> chạy <code>npm install js-yaml@4</code> một lần. Lưu chương trình sau thành <code>jgc-lab/01-soi.mjs</code> và chạy từ thư mục <code>jgc-lab</code>. Nó chỉ bắt vài lỗi người mới hay mắc:</p>
<pre><code class="language-javascript">// Soát nhanh tệp JCasC trước khi nạp. Đọc YAML thật bằng js-yaml; KHÔNG phải trình kiểm của Jenkins.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dich = process.argv[2] ?? 'b52/casc';
const tep = fs.statSync(dich).isDirectory()
  ? fs.readdirSync(dich).filter((f) =&gt; /&#92;.ya?ml$/i.test(f)).sort().map((f) =&gt; path.join(dich, f))
  : [dich];
const GOC = ['jenkins', 'credentials', 'unclassified', 'tool', 'jobs', 'security'];
const NHAY_CAM = /^(password|secret|privateKey|passphrase|secretKey|token)$/;
let loi = 0;
const bao = (c) =&gt; { loi++; console.log('  ✗ ' + c); };

function di(o, duong) {
  for (const [k, v] of Object.entries(o ?? {})) {
    const d = duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k;
    if (typeof v === 'string' &amp;&amp; NHAY_CAM.test(k) &amp;&amp; !/^&#92;$&#92;{.+&#92;}$/.test(v))
      bao(&#96;&#36;{d}: bí mật viết thẳng trong tệp&#96;);
    if (k === 'allowsSignup' &amp;&amp; v === true) bao(&#96;&#36;{d}: ai cũng tự đăng ký được&#96;);
    if (k === 'numExecutors' &amp;&amp; duong === 'jenkins' &amp;&amp; v &gt; 0) bao(&#96;&#36;{d}: &#36;{v} (build sẽ chạy trên controller)&#96;);
    if (v === 'loggedInUsersCanDoAnything') bao(&#96;&#36;{d}: đăng nhập là làm được mọi thứ&#96;);
    if (v &amp;&amp; typeof v === 'object') di(v, d);
  }
}

for (const f of tep) {
  const doc = yaml.load(fs.readFileSync(f, 'utf8'));
  console.log(&#96;&#36;{f}: gốc = &#36;{Object.keys(doc).join(', ')}&#96;);
  for (const k of Object.keys(doc)) if (!GOC.includes(k)) bao(&#96;gốc lạ "&#36;{k}" (gõ sai?)&#96;);
  di(doc, '');
}
console.log(&#96;số lỗi: &#36;{loi}&#96;);</code></pre>
<p>Tạo thêm <code>b52/xau.yaml</code>, tệp cố ý sai (đặt <strong>ngoài</strong> <code>casc/</code> để không bao giờ bị nạp):</p>
<pre><code class="language-yaml">jenkins:
  numExecutors: 4
  securityRealm:
    local:
      allowsSignup: true
      users:
        - id: "admin"
          password: "admin123"
  authorizationStrategy: loggedInUsersCanDoAnything
credential:
  system: {}</code></pre>
<p>Chạy <code>node 01-soi.mjs</code> rồi <code>node 01-soi.mjs b52/xau.yaml</code>. Kết quả trên máy soạn (dòng <code>---</code> chỉ để ngăn hai lần chạy):</p>
<div class="out">b52/casc/credentials.yaml: gốc = credentials
b52/casc/jenkins.yaml: gốc = jenkins, unclassified
b52/casc/jobs.yaml: gốc = jobs
số lỗi: 0
--- tệp cố ý sai
b52/xau.yaml: gốc = jenkins, credential
  ✗ gốc lạ "credential" (gõ sai?)
  ✗ jenkins.numExecutors: 4 (build sẽ chạy trên controller)
  ✗ jenkins.securityRealm.local.allowsSignup: ai cũng tự đăng ký được
  ✗ jenkins.securityRealm.local.users.0.password: bí mật viết thẳng trong tệp
  ✗ jenkins.authorizationStrategy: đăng nhập là làm được mọi thứ
số lỗi: 5</div>
<p>Chương trình này không biết Jenkins hiểu khoá nào. Để Jenkins tự kiểm, tài liệu của plugin có endpoint (địa chỉ gọi) <code>check</code>; trang JSON Schema (lược đồ mô tả khoá hợp lệ) ghi tính năng đó còn ở dạng beta. Lệnh kiểm nằm ở phần diễn tập bên dưới.</p>

<h3>Bí mật trong JCasC</h3>
<p>Tệp YAML vào Git nên <strong>không được chứa bí mật</strong>. Nó chỉ chứa tên chỗ cần điền, dạng <code>&#36;{ten}</code>. Giá trị đến từ bên ngoài lúc khởi động.</p>
<table>
<thead><tr><th>Cú pháp</th><th>Ý nghĩa theo tài liệu secrets của plugin</th></tr></thead>
<tbody>
<tr><td><code>&#36;{TEN}</code></td><td>Lấy từ nguồn bí mật hoặc biến môi trường</td></tr>
<tr><td><code>&#36;{TEN:-mac-dinh}</code></td><td>Không có thì dùng giá trị mặc định</td></tr>
<tr><td><code>&#36;{readFile:/duong/dan}</code></td><td>Đọc nội dung một tệp trên controller</td></tr>
<tr><td><code>&#36;{trim:…}</code></td><td>Bỏ khoảng trắng/xuống dòng ở cuối</td></tr>
<tr><td><code>^&#36;{TEN}</code></td><td>Giữ nguyên chữ <code>&#36;{TEN}</code>, không thay</td></tr>
</tbody>
</table>
<p>Nguồn bí mật: tệp trong <code>/run/secrets/</code> (Docker, Kubernetes; đổi thư mục bằng biến <code>SECRETS</code>), tệp <code>.properties</code>, HashiCorp Vault, AWS Secrets Manager, Azure Key Vault… Tài liệu <strong>không khuyên</strong> nhét bí mật qua biến môi trường vì không an toàn. Lab dùng tệp. Script tạo bí mật <code>b52/chuan-bi.sh</code> (đã qua shellcheck):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong jgc-lab/b52. Tạo tệp bí mật ở máy bạn; thư mục secrets/ KHÔNG vào Git.
set -euo pipefail

mkdir -p secrets
printf 'secrets/&#92;n.env&#92;n' &gt; .gitignore
[ -f secrets/admin_password ] || openssl rand -base64 24 &gt; secrets/admin_password
[ -f secrets/agent_key ] || ssh-keygen -t ed25519 -N '' -C jgc-casc -f secrets/agent_key
if [ ! -f secrets/gitlab_token ]; then
  read -r -s -p 'Dán token GitLab (quyền read_repository): ' token
  echo
  printf '%s&#92;n' "$token" &gt; secrets/gitlab_token
fi
printf 'JENKINS_AGENT_SSH_PUBKEY=%s&#92;n' "$(cat secrets/agent_key.pub)" &gt; .env
echo "Xong. Mật khẩu admin nằm trong secrets/admin_password."</code></pre>
<p>Điều gì xảy ra khi gõ nhầm tên? Theo tài liệu, <strong>mặc định</strong> JCasC chỉ ghi cảnh báo và <strong>thay bằng chuỗi rỗng</strong>. Đặt <code>CASC_STRICT_SECRET_RESOLUTION=true</code> thì lần nạp bị huỷ nếu có biến không phân giải được và không có mặc định. Lưu <code>jgc-lab/02-phan-giai.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG cách JCasC thay &#36;{...}: biến, :-mặc định, ^ thoát, readFile, trim, chế độ strict.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

// Thư mục bí mật GIẢ, đóng vai /run/secrets trong container
const kho = fs.mkdtempSync('tam-jcasc-');
fs.writeFileSync(path.join(kho, 'admin_password'), 'mat-khau-gia-123&#92;n');
fs.writeFileSync(path.join(kho, 'gitlab_token'), 'token-gia-456&#92;n');
fs.writeFileSync(path.join(kho, 'agent_key'), 'khoa-gia&#92;n');

function tra(bieuThuc, nk) {
  if (bieuThuc.startsWith('trim:')) return bieuThuc.slice(5).trimEnd();
  if (bieuThuc.startsWith('readFile:')) {
    return fs.readFileSync(path.join(kho, path.basename(bieuThuc.slice(9))), 'utf8');
  }
  const [ten, macDinh] = bieuThuc.split(/:-(.*)/s);
  const f = path.join(kho, ten);
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trimEnd();
  if (process.env[ten] !== undefined) return process.env[ten];
  if (macDinh !== undefined) return macDinh;
  nk.push(&#96;không phân giải được &#92;&#36;{&#36;{ten}}&#96;);
  return '';
}

// Thay từ trong ra ngoài; "^&#36;{" được giữ nguyên thành "&#36;{"
function thay(chuoi, nk) {
  const giu = chuoi.replaceAll('^&#36;{', '&#92;u0000');
  let s = giu;
  for (let i = 0; i &lt; 20; i++) {
    const moi = s.replace(/&#92;$&#92;{([^&#36;{}]*)&#92;}/, (_, b) =&gt; tra(b, nk));
    if (moi === s) break;
    s = moi;
  }
  return s.replaceAll('&#92;u0000', '&#36;{');
}

const che = (v) =&gt; (v.length ? &#96;**** (&#36;{v.length} ký tự)&#96; : '(RỖNG)');
const doc = (f) =&gt; yaml.load(fs.readFileSync(f, 'utf8'));
const j = doc('b52/casc/jenkins.yaml');
const c = doc('b52/casc/credentials.yaml').credentials.system.domainCredentials[0].credentials;
const jobs = doc('b52/casc/jobs.yaml').jobs[0].script;

console.log('MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/secrets.adoc');
const muc = [
  ['mật khẩu admin', j.jenkins.securityRealm.local.users[0].password, true],
  ['khoá SSH agent', c[0].basicSSHUserPrivateKey.privateKeySource.directEntry.privateKey, true],
  ['token GitLab', c[1].usernamePassword.password, true],
  ['URL repo', jobs.match(/url&#92;('(.*)'&#92;)/)[1], false],
  ['chữ cần giữ', '^&#36;{BUILD_NUMBER}', false],
  ['quên thoát', 'build so &#36;{BUILD_NUMBER}', false],
  ['gõ nhầm tên', '&#36;{gitlab_tokn}', true],
];
let hong = 0;
for (const [ten, tho, kin] of muc) {
  const nk = [];
  const ra = thay(tho, nk);
  console.log(&#96;&#36;{ten.padEnd(16)}-&gt; &#36;{kin ? che(ra) : JSON.stringify(ra)}&#96;);
  for (const n of nk) console.log(&#96;&#36;{' '.repeat(19)}CẢNH BÁO: &#36;{n}&#96;);
  if (nk.length) hong++;
}
console.log(&#96;mặc định: nạp tiếp, &#36;{hong} chỗ bị thay bằng chuỗi rỗng&#96;);
console.log(&#96;CASC_STRICT_SECRET_RESOLUTION=true: &#36;{hong ? 'HUỶ lần nạp' : 'nạp được'}&#96;);
if (hong) console.log('  nạp lại: giữ cấu hình cũ | lần khởi động đầu: CHƯA có cấu hình cũ để giữ');
fs.rmSync(kho, { recursive: true, force: true });</code></pre>
<p>Chạy <code>node 02-phan-giai.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/secrets.adoc
mật khẩu admin  -&gt; **** (16 ký tự)
khoá SSH agent  -&gt; **** (9 ký tự)
token GitLab    -&gt; **** (13 ký tự)
URL repo        -&gt; "https://gitlab.com/ten-cua-ban/labflow.git"
chữ cần giữ     -&gt; "&#36;{BUILD_NUMBER}"
quên thoát      -&gt; "build so "
                   CẢNH BÁO: không phân giải được &#36;{BUILD_NUMBER}
gõ nhầm tên     -&gt; (RỖNG)
                   CẢNH BÁO: không phân giải được &#36;{gitlab_tokn}
mặc định: nạp tiếp, 2 chỗ bị thay bằng chuỗi rỗng
CASC_STRICT_SECRET_RESOLUTION=true: HUỶ lần nạp
  nạp lại: giữ cấu hình cũ | lần khởi động đầu: CHƯA có cấu hình cũ để giữ</div>
<p>Đây là <strong>mô phỏng</strong>. Nó giữ đúng các quy tắc trong bảng trên và chế độ strict. Nó bỏ qua: thứ tự ưu tiên giữa các nguồn, Vault, giải mã, và trường hợp tệp của <code>readFile</code> không tồn tại.</p>
<div class="callout danger"><p><strong>"Giữ cấu hình cũ" chỉ đúng khi nạp lại trên máy đã cấu hình.</strong> Lần khởi động <em>đầu tiên</em> (volume trống, ví dụ sau <code>docker compose down -v</code>) không có cấu hình cũ nào để giữ. Lab này lại tắt setup wizard, nên đừng nghĩ "nạp lỗi thì vẫn an toàn". Cách kiểm nằm ở mục "Dựng lại controller từ số 0".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết &#36;{BUILD_NUMBER} trong script của khối jobs.</strong> Bạn tưởng đó là chữ để Jenkins dùng lúc build. JCasC thấy <code>&#36;{…}</code> trước và tìm cách thay nó ngay lúc nạp. Lúc đó thường không có biến này: <strong>mặc định</strong> nó bị thay bằng chuỗi rỗng; <strong>bật strict</strong> (<code>CASC_STRICT_SECRET_RESOLUTION</code>, như Compose của lab này) thì <strong>lần nạp bị huỷ</strong>. Tài liệu nói quy tắc thay này áp cho <em>mọi</em> giá trị JCasC, không riêng bí mật. Cách tránh trong cả hai trường hợp: viết <code>^&#36;{BUILD_NUMBER}</code>. Script nằm trong tệp <code>.groovy</code> riêng (do seed job đọc) thì không đi qua bước thay này.</p></div>

<h3>Góc kẻ xấu: cấu hình đọc được tệp thì người sửa cấu hình cũng đọc được</h3>
<p><code>&#36;{readFile:…}</code> tiện, nhưng hãy nghĩ ngược: ai sửa được YAML thì viết được <code>systemMessage: "&#36;{BI_MAT}"</code> và đọc bí mật ngay trên trang chủ. README và tài liệu secrets đều cảnh báo: <strong>người có quyền ghi cấu hình JCasC phải được tin như người đọc được mọi bí mật</strong>. Vì vậy repo chứa YAML cần bảo vệ nhánh và review chặt.</p>
<div class="callout danger"><p><strong>Lỗ hổng thật, công bố 25/11/2026 (Jenkins Security Advisory, SECURITY-4429, mức High).</strong> Plugin Configuration as Code có endpoint để <em>kiểm</em> một tệp YAML, người có quyền <code>Overall/SystemRead</code> (chỉ xem cấu hình) gọi được. Plugin lại phân giải biến <em>trước</em> khi kiểm; giá trị không hợp lệ bị in trong thông báo lỗi. Hệ quả: đọc được tệp trên controller, biến môi trường và giá trị từ nguồn bí mật. Chỉ ảnh hưởng controller có bật và cấp quyền SystemRead. Bản sửa: <code>2148.v9d0c041b_a_13c</code>. Bài học: cập nhật plugin theo advisory, và quyền "chỉ xem" chưa chắc vô hại.</p></div>
<p>Còn chức năng <strong>Export configuration</strong> (xuất cấu hình đang chạy ra YAML) ở trang <code>/configuration-as-code/</code>: bí mật kiểu chuẩn của Jenkins được xuất ở dạng mã hoá, nhưng tài liệu nói plugin <strong>không thể bảo đảm</strong> chặn mọi trường hợp. Đọc kỹ trước khi dán bản xuất vào Git hay chat. Bản xuất cũng <strong>không gồm job</strong> và có thể chưa nạp lại được ngay.</p>
<p>Quét bí mật bằng công cụ vẫn nên làm, nhưng đừng tin một mình nó. Chương trình <code>05-quet.mjs</code> (lưu ở <code>jgc-lab/</code>; cần gitleaks và shellcheck) tạo một tệp YAML tạm có một mật khẩu ngắn và một token giả ghép lúc chạy, rồi chạy gitleaks (công cụ dò bí mật) thật; cuối chương trình soát script shell và đọc lại các tệp YAML của bài:</p>
<pre><code class="language-javascript">// Chạy THẬT gitleaks, shellcheck và js-yaml. Token giả được ghép lúc chạy, không nằm trong mã.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const d = fs.mkdtempSync('tam-quet-');
const gia = ['gh', 'p_'].join('') + crypto.randomBytes(27).toString('base64').replace(/[^A-Za-z0-9]/g, 'a').slice(0, 36);
fs.writeFileSync(path.join(d, 'jenkins.yaml'), [
  'jenkins:', '  securityRealm:', '    local:', '      users:',
  '        - id: "admin"', '          password: "admin123"',
  'credentials:', '  system:', '    domainCredentials:', '      - credentials:',
  '          - string:', '              id: "gh"', &#96;              secret: "&#36;{gia}"&#96;, '',
].join('&#92;n'));

const r = spawnSync('gitleaks', ['dir', d, '--no-banner', '--redact', '--report-format', 'json',
  '--report-path', '-', '--log-level', 'error'], { encoding: 'utf8' });
console.log(&#96;gitleaks mã thoát: &#36;{r.status}&#96;);
for (const f of JSON.parse(r.stdout)) console.log(&#96;  &#36;{f.RuleID} ở dòng &#36;{f.StartLine}&#96;);
console.log('(dòng 6 có mật khẩu "admin123" viết thẳng — có trong danh sách trên không?)');
fs.rmSync(d, { recursive: true, force: true });

const s = spawnSync('shellcheck', ['b52/chuan-bi.sh'], { encoding: 'utf8' });
console.log(&#96;shellcheck b52/chuan-bi.sh: mã thoát &#36;{s.status}&#96;);
for (const f of ['compose.yaml', 'casc/jenkins.yaml', 'casc/credentials.yaml', 'casc/jobs.yaml'])
  console.log(&#96;js-yaml b52/&#36;{f}: &#36;{Object.keys(yaml.load(fs.readFileSync('b52/' + f, 'utf8'))).join(', ')}&#96;);</code></pre>
<div class="out">gitleaks mã thoát: 1
  github-pat ở dòng 13
(dòng 6 có mật khẩu "admin123" viết thẳng — có trong danh sách trên không?)
shellcheck b52/chuan-bi.sh: mã thoát 0
js-yaml b52/compose.yaml: name, services, secrets, volumes
js-yaml b52/casc/jenkins.yaml: jenkins, unclassified
js-yaml b52/casc/credentials.yaml: credentials
js-yaml b52/casc/jobs.yaml: jobs</div>
<p>Gitleaks bắt token ở dòng 13 nhưng <strong>không báo</strong> mật khẩu <code>admin123</code> ở dòng 6. Kiểm theo tên khoá như <code>01-soi.mjs</code> bù được chỗ đó. Đây là kết quả của một lần chạy với gitleaks 8.30.1 và quy tắc mặc định.</p>

<h3>Nhiều tệp, nhiều đội: gộp thế nào</h3>
<p>Một thư mục có thể chứa nhiều tệp, như <code>jenkins.yaml</code> và <code>credentials.yaml</code> ở trên. Mặc định (<code>errorOnConflict</code>) các tệp chỉ được <strong>bổ sung</strong> cho nhau: hai tệp cùng đặt một giá trị là lỗi. Đổi bằng <code>CASC_MERGE_STRATEGY=override</code> thì tệp nạp sau đè tệp trước. Giả sử đội B thêm tệp <code>b52/them-doi-b.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "Chao mung doi B"
  numExecutors: 2
unclassified:
  location:
    adminAddress: "doi-b@example.com"</code></pre>
<p>Lưu <code>jgc-lab/03-gop.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG việc gộp nhiều tệp JCasC (errorOnConflict là mặc định, override là tuỳ chọn).
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = ['b52/casc/jenkins.yaml', 'b52/them-doi-b.yaml'];

function gop(dich, nguon, duong, kieu, tenTep) {
  for (const [k, v] of Object.entries(nguon)) {
    const d = duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k;
    if (!(k in dich)) dich[k] = v;
    else if (v &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v)) gop(dich[k], v, d, kieu, tenTep);
    else if (kieu === 'override') {
      console.log(&#96;  đè &#36;{d}: &#36;{JSON.stringify(dich[k])} -&gt; &#36;{JSON.stringify(v)}&#96;);
      dich[k] = v;
    } else throw new Error(&#96;xung đột ở &#36;{d} (&#36;{tenTep})&#96;);
  }
  return dich;
}

console.log('MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/mergeStrategy.md');
for (const kieu of ['errorOnConflict', 'override']) {
  console.log(&#96;== CASC_MERGE_STRATEGY=&#36;{kieu}&#96;);
  try {
    const ra = tep.reduce((a, f) =&gt; gop(a, yaml.load(fs.readFileSync(f, 'utf8')), '', kieu, f), {});
    console.log(&#96;  kết quả: numExecutors=&#36;{ra.jenkins.numExecutors}, location=&#36;{JSON.stringify(ra.unclassified.location)}&#96;);
  } catch (e) {
    console.log(&#96;  DỪNG: &#36;{e.message}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải JCasC thật) — quy tắc theo docs/features/mergeStrategy.md
== CASC_MERGE_STRATEGY=errorOnConflict
  DỪNG: xung đột ở jenkins.systemMessage (b52/them-doi-b.yaml)
== CASC_MERGE_STRATEGY=override
  đè jenkins.systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien" -&gt; "Chao mung doi B"
  đè jenkins.numExecutors: 0 -&gt; 2
  kết quả: numExecutors=2, location={"url":"http://localhost:8081/","adminAddress":"doi-b@example.com"}</div>
<p>Mô phỏng giữ đúng hai chiến lược đó cho khoá đơn; nó không mô phỏng cách plugin gộp danh sách. Nhìn dòng <code>numExecutors: 0 -&gt; 2</code>: với <code>override</code>, một tệp phụ đã lặng lẽ mở executor trên controller. Giữ mặc định.</p>

<h3>Dựng lại controller từ số 0</h3>
<p>Đây là phép thử duy nhất đáng tin: <strong>xoá rồi dựng lại</strong>. Sự cố GitLab.com ngày 31/01/2017 dạy rằng cơ chế sao lưu chưa từng diễn tập thì chưa chắc chạy được; với "Jenkins từ mã" cũng vậy.</p>
<div class="callout danger"><p><strong>Dựng mới mà nạp lỗi: đừng coi Jenkins là đã được bảo vệ.</strong> Đăng nhập và phân quyền của lab đến từ chính tệp YAML, còn setup wizard đã tắt. Nạp lại trên máy đã cấu hình thì còn cấu hình cũ; lần dựng mới thì không. Sau <em>mỗi</em> lần dựng, làm đủ ba việc:</p>
<ol>
<li>Đọc log: <code>docker compose logs jenkins</code>, tìm lỗi của Configuration as Code và biến không phân giải được.</li>
<li>Mở trang bằng cửa sổ ẩn danh: phải bị <strong>bắt đăng nhập</strong>. Vào thẳng được bảng điều khiển thì dừng ngay (<code>docker compose stop jenkins</code>) rồi sửa tệp.</li>
<li>Giữ cổng chỉ ở <code>127.0.0.1</code> (như <code>127.0.0.1:8081:8080</code> trong Compose) cho tới khi hai việc trên đạt.</li>
</ol></div>
<pre><code class="language-bash">cd jgc-lab/b52
bash chuan-bi.sh                      <span class="tok-comment"># hỏi token GitLab một lần</span>
docker compose up -d --build
docker compose logs -f jenkins        <span class="tok-comment"># Ctrl+C để thoát xem log</span>
<span class="tok-comment"># Mở http://localhost:8081, đăng nhập admin + nội dung secrets/admin_password</span>

<span class="tok-comment"># Diễn tập mất controller. CHỈ chạy trong b52: -v xoá volume của dự án này</span>
docker compose down -v
docker compose up -d</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không có Jenkins) — trên máy bạn, cần thấy:</strong> không có màn "Unlock Jenkins"; trang đăng nhập hiện ra; sau khi đăng nhập thấy lời nhắn "LabFlow CI…", agent <code>agent1</code>, hai credential và job <code>labflow</code>. Log không có cảnh báo phân giải biến. Trên Linux, nếu log báo không đọc được tệp trong <code>/run/secrets</code>, kiểm quyền đọc của tệp bí mật với người dùng chạy Jenkins trong container. Nếu Jenkins không lên, đọc log: tên khoá YAML sai hoặc thiếu plugin thường được nêu ở đó. <strong>Đạt khi:</strong> sau <code>down -v</code> rồi <code>up -d</code>, mọi thứ trên trở lại mà bạn không bấm ô cấu hình nào.</p></div>
<p>Kiểm một tệp mà chưa nạp, và nạp lại không khởi động. Tạo API token cho <code>admin</code> trong trang người dùng trước:</p>
<pre><code class="language-bash">cd jgc-lab/b52
read -r -s -p 'API token cua admin: ' JTOKEN; echo
curl -X POST -u "admin:$JTOKEN" -H 'Content-Type: application/yaml' &#92;
  --data-binary @casc/jenkins.yaml &#92;
  http://localhost:8081/manage/configuration-as-code/check
<span class="tok-comment"># Nạp lại: Manage Jenkins → Configuration as Code → Reload existing configuration</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> theo tài liệu, tệp hợp lệ trả mảng JSON rỗng <code>[]</code>, tệp có lỗi trả danh sách vấn đề. <strong>Đạt khi:</strong> tệp đúng trả <code>[]</code>; sửa tạm một khoá thành tên sai thì câu trả lời không còn rỗng. Kiểm xong sửa lại.</p></div>
<p>Còn có endpoint nạp lại bằng token <code>/reload-configuration-as-code/</code>, <strong>tắt mặc định</strong>, chỉ bật khi đặt <code>CASC_RELOAD_TOKEN</code>. Token đi trong địa chỉ URL nên dễ lọt vào log của proxy; người mới đừng bật.</p>
<table>
<thead><tr><th>Sau khi dựng lại</th><th>Có quay về không</th><th>Nhờ đâu</th></tr></thead>
<tbody>
<tr><td>Phiên bản Jenkins và plugin đã ghim</td><td>Có</td><td>Dockerfile, plugins.txt</td></tr>
<tr><td>Đăng nhập, quyền, agent, địa chỉ</td><td>Có</td><td>jenkins.yaml</td></tr>
<tr><td>Credential</td><td>Có, nếu tệp bí mật còn</td><td>Kho bí mật bên ngoài, không phải Git</td></tr>
<tr><td>Job</td><td>Có, định nghĩa job</td><td>jobs / seed job</td></tr>
<tr><td>Lịch sử build, số build, artifact</td><td><strong>Không</strong></td><td>Cần sao lưu JENKINS_HOME (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>)</td></tr>
<tr><td>Thứ bấm tay chưa khai trong tệp</td><td><strong>Không</strong></td><td>Không đâu cả</td></tr>
</tbody>
</table>

<h3>Trôi cấu hình: ai đó vẫn bấm trên giao diện</h3>
<p>JCasC không khoá giao diện. Người có quyền vẫn đổi được, và Jenkins đang chạy lệch khỏi Git. Gọi là <strong>drift</strong> (trôi cấu hình). Lần nạp sau, giá trị có khai trong tệp được đặt lại theo tệp. Thứ không khai trong tệp thì đừng đoán: hãy thử trên bản sao. Cách phát hiện: định kỳ xuất cấu hình rồi so. Ví dụ với bản xuất giả <code>b52/dang-chay.yaml</code>:</p>
<pre><code class="language-yaml"># Giả lập bản "Export configuration" lấy từ Jenkins đang chạy (đã rút gọn)
jenkins:
  systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien"
  numExecutors: 2
  quietPeriod: 5
  securityRealm:
    local:
      allowsSignup: false
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux docker"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
unclassified:
  location:
    url: "http://localhost:8081/"</code></pre>
<pre><code class="language-javascript">// So tệp trong Git với bản export (xuất cấu hình) từ Jenkins: chỉ xét khoá ĐƠN trong phần chung.
import fs from 'node:fs';
import yaml from 'js-yaml';

function phang(o, d = '', ra = new Map()) {
  if (o &amp;&amp; typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) phang(v, d ? &#96;&#36;{d}.&#36;{k}&#96; : k, ra);
  } else ra.set(d, o);
  return ra;
}
const nap = (f) =&gt; phang(yaml.load(fs.readFileSync(f, 'utf8')));
const git = nap('b52/casc/jenkins.yaml');
const that = nap('b52/dang-chay.yaml');
const BO = /password|privateKey|authorizationStrategy|launcher/;

console.log('== khai trong Git nhưng Jenkins đang khác');
for (const [k, v] of git)
  if (!BO.test(k) &amp;&amp; that.has(k) &amp;&amp; that.get(k) !== v)
    console.log(&#96;  &#36;{k}: Git=&#36;{JSON.stringify(v)} | Jenkins=&#36;{JSON.stringify(that.get(k))}&#96;);
console.log('== có trên Jenkins nhưng KHÔNG khai trong Git');
for (const [k, v] of that) if (!git.has(k)) console.log(&#96;  &#36;{k} = &#36;{JSON.stringify(v)}&#96;);</code></pre>
<div class="out">== khai trong Git nhưng Jenkins đang khác
  jenkins.numExecutors: Git=0 | Jenkins=2
  jenkins.nodes.0.permanent.labelString: Git="linux" | Jenkins="linux docker"
== có trên Jenkins nhưng KHÔNG khai trong Git
  jenkins.quietPeriod = 5</div>
<p>Chạy thật trên dữ liệu giả. Chương trình chỉ so giá trị đơn và bỏ qua vài nhánh nhạy cảm; bản xuất thật của Jenkins viết nhiều khoá hơn và có thể sắp xếp khác.</p>

<h3>Job DSL và seed job</h3>
<p><strong>Job DSL</strong> (ngôn ngữ riêng để mô tả job bằng Groovy, do plugin <code>job-dsl</code> cung cấp) sinh job từ mã. <strong>Seed job</strong> (job gieo hạt) là một job mà việc của nó là tạo ra các job khác. Liên tưởng: một người quản lý chỉ có một việc là đọc danh sách tuyến và dựng bảng phân công cho từng tuyến.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">JCasC</div><div class="lz-nsub">Dựng controller và tạo đúng một job: seed.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Seed job</div><div class="lz-nsub">Kéo repo labflow-jobs, chạy bước jobDsl.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Các job sinh ra</div><div class="lz-nsub">labflow-api, labflow-web, labflow-iot.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Jenkinsfile của từng repo</div><div class="lz-nsub">Nói job đó build thế nào (chương 2).</div></div></div>
</div>
<p>Phân vai cho rõ: <strong>Job DSL tạo job</strong>, <strong>Jenkinsfile tả việc bên trong job</strong>, <strong>shared library giữ phần dùng chung</strong>. Repo <code>labflow-jobs</code> gồm hai tệp. <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Seed') {
      steps {
        jobDsl targets: 'jobs/*.groovy',
               removedJobAction: 'DISABLE',
               removedViewAction: 'IGNORE'
      }
    }
  }
}</code></pre>
<p><code>jobs/dich_vu.groovy</code>. Đặt tên tệp bằng chữ và gạch dưới, không dùng gạch nối, vì Job DSL coi tên tệp script như tên lớp Groovy:</p>
<pre><code class="language-text">// jobs/dich_vu.groovy — mỗi dịch vụ một dòng, Job DSL sinh ra một job
['labflow-api', 'labflow-web', 'labflow-iot'].each { ten -&gt;
  pipelineJob(ten) {
    description('Sinh bởi seed job. Sửa trong Git, đừng sửa trên giao diện.')
    definition {
      cpsScm {
        scm {
          git {
            remote {
              url("https://gitlab.com/ten-cua-ban/&#36;{ten}.git")
              credentials('gitlab-read')
            }
            branch('*/main')
          }
        }
      }
    }
  }
}</code></pre>
<p>(Hai tệp trên không chạy trong bài — máy soạn không có Jenkins và Groovy.) Thêm dịch vụ mới là thêm một tên vào danh sách rồi mở merge request. Nhưng merge xong <strong>chưa chắc seed đã chạy được</strong>: xem phần duyệt script ngay dưới.</p>
<p><code>removedJobAction</code> quyết định số phận job bị bỏ khỏi script. Mặc định là <code>IGNORE</code> (job bỏ khỏi script vẫn còn và vẫn chạy được). <code>DISABLE</code> tắt nó. <code>DELETE</code> xoá cả lịch sử build. Bài chọn <code>DISABLE</code>.</p>
<p>Muốn JCasC tạo luôn seed job, thêm một phần tử vào <code>jobs:</code> giống job <code>labflow</code> ở trên, đổi tên thành <code>seed</code> và URL sang repo <code>labflow-jobs</code>.</p>
<div class="callout danger"><p><strong>Script Job DSL là mã chạy trên Jenkins.</strong> Khi Jenkins bật bảo mật, plugin gắn với Script Security và có hai cách cho script được chạy. <strong>Đừng tắt script security cho đỡ phiền.</strong> Xem lại <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>.</p></div>
<p><strong>Cách 1 — duyệt (Jenkinsfile mẫu ở trên đang theo cách này, vì không bật sandbox).</strong> Admin đọc script rồi duyệt ở trang "In-process Script Approval". Lời duyệt gắn với <em>đúng nội dung</em> đã đọc. Script lấy từ SCM (kho mã) mà sửa dù chỉ một dòng thì <strong>phải duyệt lại</strong>. Ví dụ với <code>dich_vu.groovy</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần đầu</span><span class="lz-t">Seed bị chặn</span><span class="lz-d">Admin đọc script, duyệt, chạy seed lại: ba job xuất hiện.</span></div>
<div class="lz-step"><span class="lz-k">Sửa tệp</span><span class="lz-t">Thêm một tên</span><span class="lz-d">Mở merge request và merge. Nội dung script giờ đã khác.</span></div>
<div class="lz-step"><span class="lz-k">Chạy seed</span><span class="lz-t">Lại bị chặn</span><span class="lz-d">Job mới chưa được tạo.</span></div>
<div class="lz-step"><span class="lz-k">Duyệt lại</span><span class="lz-t">Admin duyệt bản mới</span><span class="lz-d">Chạy seed thêm lần nữa thì job mới xuất hiện.</span></div>
</div>
<p><strong>Cách 2 — sandbox (hàng rào chặn lời gọi nguy hiểm).</strong> Thêm <code>sandbox: true</code> vào bước <code>jobDsl</code>:</p>
<pre><code class="language-text">jobDsl targets: 'jobs/*.groovy',
       sandbox: true,                  <span class="tok-comment">// chạy script trong sandbox</span>
       removedJobAction: 'DISABLE',    <span class="tok-comment">// giữ như cũ</span>
       removedViewAction: 'IGNORE'</code></pre>
<p>Đi kèm là một điều kiện: job seed phải <strong>chạy dưới danh nghĩa một người dùng cụ thể</strong>, thường cấu hình bằng plugin Authorize Project, và người dùng đó phải có quyền tạo và sửa các job mà script sinh ra (<code>Job/Create</code>, <code>Job/Configure</code>). Liên tưởng: người quản lý không cần xin chữ ký cho từng bảng phân công, nhưng phải đeo thẻ tên của mình và chỉ làm được việc thẻ đó cho phép. <code>plugins.txt</code> của bài <strong>chưa có</strong> Authorize Project, nên chỉ thêm <code>sandbox: true</code> thôi là chưa đủ. Sandbox cũng chặn một số thao tác, nên script dùng chúng sẽ lỗi. (Đoạn trên không chạy trong bài — máy soạn không có Jenkins.)</p>
<table>
<thead><tr><th></th><th>Duyệt</th><th>Sandbox</th></tr></thead>
<tbody>
<tr><td>Sửa script xong</td><td>Admin duyệt lại</td><td>Chạy được ngay, nếu không gọi thứ bị chặn</td></tr>
<tr><td>Cần chuẩn bị</td><td>Một admin chịu đọc</td><td>Authorize Project và một người dùng đủ quyền</td></tr>
</tbody>
</table>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu mất thư mục secrets/?</strong> Cấu hình dựng được nhưng bí mật thì không. Bí mật phải có nơi giữ riêng và quy trình cấp lại (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a>).</li>
<li><strong>Nếu nâng plugin làm đổi tên khoá YAML?</strong> Lần khởi động sau có thể lỗi. Thử trên bản sao <code>b52</code> trước khi đụng máy thật.</li>
<li><strong>Nếu sửa trên giao diện lúc chữa cháy?</strong> Được, nhưng viết lại vào YAML ngay sau đó, nếu không lần nạp tiếp theo sẽ đè.</li>
<li><strong>GitLab tương ứng cái gì?</strong> Gần với controller nhất là máy chủ GitLab. GitLab tự host (gói Linux) khai cấu hình máy chủ trong <code>/etc/gitlab/gitlab.rb</code> rồi áp bằng <code>sudo gitlab-ctl reconfigure</code>. Một phần cài đặt vẫn nằm trong cơ sở dữ liệu, chỉnh ở trang Admin hoặc qua API, nên chỉ giữ <code>gitlab.rb</code> là chưa đủ để dựng lại. Cấu hình runner nằm riêng trong <code>config.toml</code>. Còn job thì <code>.gitlab-ci.yml</code> đã nằm trong repo sẵn, không cần seed job. GitHub Actions bản SaaS thì không có controller để bạn dựng.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com không có Jenkins nên <strong>không cần JCasC</strong>. Một phần ý này đã có: Docker Compose mô tả các dịch vụ, bí mật nằm ở tệp <code>.env</code> trên VPS, triển khai bằng script <code>deploy-nha.sh</code>. Câu hỏi đáng tự hỏi giống hệt bài này: nếu VPS mất, tệp nào trong Git dựng lại được máy, thứ gì chỉ nằm trên đĩa VPS (dữ liệu PostgreSQL, <code>.env</code>, những gì đã gõ tay)? Một Jenkins chỉ đáng dựng khi có nhiều repo, nhiều người, hoặc khách hàng yêu cầu; khi đã dựng thì dựng bằng JCasC ngay từ đầu rẻ hơn gỡ cấu hình bấm tay về sau.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>YAML, <code>plugins.txt</code> và Dockerfile nằm trong một repo của đội nền tảng; thay đổi đi qua merge request có người duyệt.</li>
<li>Thay đổi được thử trên controller tạm trước, rồi mới nạp vào máy thật.</li>
<li>Bí mật lấy từ kho bí mật hoặc tệp do hệ thống triển khai gắn vào, không nằm trong repo.</li>
<li>Quyền sửa cấu hình trên giao diện thu hẹp tối đa; có kiểm tra trôi cấu hình.</li>
<li>Intern hay được giao: thêm một agent vào YAML, thêm một job vào script seed, hoặc chuyển một ô đang bấm tay vào tệp (xuất cấu hình, chép đúng phần cần, đừng chép cả bản xuất).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "JCasC là gì, khác Jenkinsfile chỗ nào?"</strong> Mẫu: JCasC khai cấu hình của <em>controller</em> bằng YAML; Jenkinsfile khai <em>pipeline của một dự án</em> và nằm trong repo dự án đó. Đào sâu "vì sao cần cả hai?": một cái tả nhà máy, một cái tả việc làm ra một sản phẩm; người sửa và quyền khác nhau. Lỗi hay gặp: nói JCasC thay cho Jenkinsfile.</p>
<p><strong>Fresher — "Bí mật để đâu khi cấu hình nằm trong Git?"</strong> Mẫu: Git chỉ giữ chỗ điền <code>&#36;{…}</code>; giá trị đến từ tệp secrets hoặc kho bí mật lúc chạy; bật chế độ strict. Đào sâu "vì sao không dùng biến môi trường?": tài liệu coi là kém an toàn; biến môi trường dễ bị đọc và in ra. Lỗi hay gặp: "mã hoá rồi commit là xong" mà không nói ai giữ khoá giải mã.</p>
<p><strong>1–2 năm — "Controller chết, bạn khôi phục thế nào, mất gì?"</strong> Mẫu: dựng ảnh từ mã, gắn bí mật, nạp YAML, chạy seed; khôi phục lịch sử build từ bản sao lưu JENKINS_HOME. Đào sâu "làm sao biết quy trình này chạy được?": diễn tập định kỳ trên máy trống. Lỗi hay gặp: nói JCasC thay được sao lưu.</p>
<p><strong>3+ năm — "Rủi ro của việc để cấu hình CI trong Git?"</strong> Mẫu: ai merge được vào repo đó gần như làm được admin (đọc bí mật qua <code>readFile</code>, chạy Job DSL, khai thư viện trusted); cần bảo vệ nhánh, người duyệt riêng, theo dõi advisory. Đào sâu "giảm rủi ro thế nào khi nhiều đội cùng đóng góp?": đội ứng dụng chỉ sửa script job trong sandbox, phần hệ thống do đội nền tảng giữ. Lỗi hay gặp: chỉ nói lợi ích.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>jgc-lab/b52</code> với đúng các tệp ở trên. Chạy <code>node 01-soi.mjs</code>, phải ra <code>số lỗi: 0</code>.</li>
<li>Chạy <code>node 01-soi.mjs b52/xau.yaml</code>, sửa từng lỗi trong <code>xau.yaml</code> cho tới khi về 0.</li>
<li>Chuyển thư mục: <code>cd b52</code> (bước 3–5 chạy trong <code>jgc-lab/b52</code>). Chạy <code>bash chuan-bi.sh</code> và <code>docker compose up -d --build</code>, đăng nhập ở cổng 8081.</li>
<li>Đổi lời nhắn hệ thống <em>trên giao diện</em>, bấm "Reload existing configuration", xem lời nhắn quay về theo tệp.</li>
<li>Vẫn trong <code>jgc-lab/b52</code>: chạy <code>docker compose down -v</code> rồi <code>docker compose up -d</code> (không chạy ở thư mục khác).</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 in <code>số lỗi: 0</code>; sau bước 5 job <code>labflow</code> và agent <code>agent1</code> có lại mà không bấm cấu hình; <code>git status</code> trong <code>b52</code> không liệt kê <code>secrets/</code> hay <code>.env</code> (nếu <code>b52</code> là repo Git).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JCasC (cấu hình Jenkins bằng mã)</span><span class="v">Plugin đọc YAML để cấu hình controller.</span></div>
<div class="kv"><span class="k">Interpolation (thay chỗ giữ)</span><span class="v">Thay &#36;{…} bằng giá trị thật lúc nạp.</span></div>
<div class="kv"><span class="k">Drift (trôi cấu hình)</span><span class="v">Máy đang chạy khác với tệp trong Git.</span></div>
<div class="kv"><span class="k">Reload (nạp lại)</span><span class="v">Áp lại cấu hình mà không khởi động lại.</span></div>
<div class="kv"><span class="k">Job DSL (ngôn ngữ mô tả job)</span><span class="v">Script Groovy sinh ra job.</span></div>
<div class="kv"><span class="k">Seed job (job gieo hạt)</span><span class="v">Job chạy Job DSL để tạo các job khác.</span></div>
<div class="kv"><span class="k">Export (xuất cấu hình)</span><span class="v">Đổ cấu hình đang chạy ra YAML; không gồm job.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>JCasC đưa cấu hình controller vào Git; plugin phải được khai riêng và ghim phiên bản.</li>
<li>YAML chỉ chứa chỗ giữ <code>&#36;{…}</code>; bí mật đến từ ngoài, và nên bật strict.</li>
<li>Ai sửa được cấu hình JCasC phải được tin như người đọc được mọi bí mật.</li>
<li>Dựng lại từ mã trả về cấu hình và job, không trả lịch sử build.</li>
<li>Seed job tạo job, Jenkinsfile tả việc bên trong; không tắt script security.</li>
<li>Chỉ tin quy trình dựng lại sau khi đã xoá thật trên bản lab và dựng lại.</li>
</ul>

<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code — trang plugin</span><span class="lc-sub">Cách chỉ đường tới tệp, ví dụ, và liên kết tới tài liệu bí mật, nạp lại, xuất cấu hình.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/configuration-as-code-plugin" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn và thư mục demos của JCasC</span><span class="lc-sub">YAML mẫu cho agent, credential, đăng nhập; thư mục docs/features nói về bí mật và gộp tệp.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/job-dsl/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Job DSL — trang plugin</span><span class="lc-sub">Cách viết job bằng mã và dẫn tới tài liệu API, script security.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2026-11-25/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 25/11/2026</span><span class="lc-sub">Đọc nguyên văn lỗ hổng đọc tệp của plugin Configuration as Code (SECURITY-4429).</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Plugins: power, dependency hell and security advisories|||5.3 — Plugin: sức mạnh, địa ngục phụ thuộc và cảnh báo bảo mật",
      slug: "jgc-5-3-plugin",
      type: "LESSON",
      isFreePreview: true,
      description: "Cài ít plugin, hiểu phụ thuộc lan ra thế nào, đọc advisory (kể cả CVE-2024-23897) và nâng cấp plugin có kế hoạch, có đường lùi.",
      content: `${SL('jgc-05-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Plugins and security advisories</span>
<h2>Every plugin you install is code running inside the controller, so install few, pin them and patch from the advisories</h2>
<p class="lead">This lesson answers: what plugins give Jenkins, why choosing three installs eight, how to read a security advisory, and how to upgrade without breaking the whole team's builds. Afterwards you can audit a Jenkins plugin list, match it against advisories and write an upgrade plan with a way back.</p>

<p>A first-week internship scene: the project's Jenkins admin page shows a row of yellow warnings. Your lead says: "Find out which are urgent and which can wait, report on Friday". Pressing "update everything" at 4 p.m. is the fastest way to stop the whole team from building. This lesson shows the careful way.</p>

<h3>What a plugin is, and why it differs from the "action" you know</h3>
<p>An analogy: a <strong>plugin</strong> is an aftermarket car part. The stock car drives but does little. Parts add abilities. Many parts make repairs harder, some clash with each other, and some leave a door open for thieves.</p>
<p>Jenkins core does little on its own. Calling Git, writing a Jenkinsfile, reading test reports, using credentials in a pipeline, the YAML configuration of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>: most of it comes from plugins. The key point: a plugin is <strong>loaded into the controller process itself</strong>. It is not a separately confined program.</p>
<table>
<thead><tr><th>Question</th><th>Jenkins plugin</th><th>GitHub Actions action</th><th>GitLab include/component</th></tr></thead>
<tbody>
<tr><td>Where does the code run?</td><td>In the controller (parts are sent to agents)</td><td>On the runner, in the job that calls it</td><td>It is configuration merged into the pipeline; jobs run on runners</td></tr>
<tr><td>Who picks the version?</td><td>The administrator, for all jobs</td><td>Each workflow, in <code>uses:</code></td><td>Each project, by ref/version</td></tr>
<tr><td>Two teams need two versions?</td><td>Not on one controller</td><td>Possible</td><td>Possible</td></tr>
<tr><td>What does a vulnerability reach?</td><td>Possibly the whole controller and its secrets</td><td>The job using it and the secrets it sees</td><td>Depends on the jobs it is merged into</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Web Security 8.4 — Fewer dependencies</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">GitHub Actions 12.4</a>: each dependency is one more party you must trust, so remove what you can and pin what you keep. This lesson applies that to a harder place: dependencies installed into a <em>running CI server</em> shared by every team.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Team jobs</span><span class="lz-v">Jenkinsfiles call steps such as <code>junit</code>, <code>withCredentials</code></span></div>
<div class="lz-layer"><span class="lz-k">Plugins you chose</span><span class="lz-v">Provide steps, screens and login methods</span></div>
<div class="lz-layer"><span class="lz-k">Plugins pulled in</span><span class="lz-v">Shared libraries between plugins that you did not choose</span></div>
<div class="lz-layer"><span class="lz-k">Jenkins core + Java</span><span class="lz-v">Each plugin requires a minimum core version</span></div>
<div class="lz-layer"><span class="lz-k">JENKINS_HOME</span><span class="lz-v">Plugin files, configuration, secrets: all in one place (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>)</span></div>
</div>

<h3>Dependency hell: pick three, receive eight</h3>
<p>A <strong>dependency</strong> means plugin A needs plugin B to work. A declares a <strong>minimum version</strong> of B. B in turn needs C. A <strong>transitive dependency</strong> is something you get indirectly, like C.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2 — Semver and lockfiles</a>: <code>package.json</code> says what you want, the lockfile records exactly what was installed. Jenkins differs in two ways: a controller holds only <strong>one</strong> copy of each plugin (npm allows nested copies), and no lockfile is generated for you.</p></div>
<p>To make it visible, here is a small graph with <strong>invented names and versions</strong>. Save it as <code>jgc-lab/b53/do-thi.json</code> (continue the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; only Node is needed):</p>
<pre><code class="language-json">{
  "_ghiChu": "INVENTED NAMES AND VERSIONS — only to show how dependencies spread",
  "plugins": {
    "bao-chat":     { "ban": "5.0", "can": { "http-chung": "3.0", "kho-khoa": "2.0" } },
    "bao-cao-test": { "ban": "1.8", "can": { "bieu-do": "4.0" } },
    "keo-ma":       { "ban": "7.1", "can": { "http-chung": "2.0", "kho-khoa": "2.4" } },
    "http-chung":   { "ban": "3.2", "can": { "json-chung": "1.0" } },
    "kho-khoa":     { "ban": "2.5", "can": {} },
    "bieu-do":      { "ban": "4.3", "can": { "json-chung": "1.1", "giao-dien-chung": "2.0" } },
    "json-chung":   { "ban": "1.4", "can": {} },
    "giao-dien-chung": { "ban": "2.2", "can": {} }
  },
  "toiMuon": ["bao-chat", "bao-cao-test", "keo-ma"]
}</code></pre>
<p>The program <code>jgc-lab/01-do-thi.mjs</code> finds everything pulled in, then breaks things in two ways:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
const { plugins, toiMuon: wanted } = JSON.parse(fs.readFileSync(new URL('./b53/do-thi.json', import.meta.url), 'utf8'));
const parts = (v) =&gt; v.split('.').map(Number);
const older = (a, b) =&gt; { const [x, y] = [parts(a), parts(b)]; return x[0] !== y[0] ? x[0] &lt; y[0] : x[1] &lt; y[1]; };

function closure(roots) {                  // everything pulled in
  const seen = new Set();
  const visit = (name) =&gt; { if (seen.has(name)) return; seen.add(name); Object.keys(plugins[name].can).forEach(visit); };
  roots.forEach(visit);
  return seen;
}
function failedToLoad(installed) {         // which plugins fail to load
  const failed = new Map();
  let changed = true;
  while (changed) {
    changed = false;
    for (const [name, p] of Object.entries(installed)) {
      if (failed.has(name)) continue;
      for (const [dep, min] of Object.entries(p.can)) {
        let why = '';
        if (!installed[dep]) why = &#96;thiếu &#36;{dep}&#96;;
        else if (older(installed[dep].ban, min)) why = &#96;&#36;{dep} &#36;{installed[dep].ban} &lt; &#36;{min}&#96;;
        else if (failed.has(dep)) why = &#96;&#36;{dep} không nạp được&#96;;
        if (why) { failed.set(name, why); changed = true; break; }
      }
    }
  }
  return failed;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — phụ thuộc khai phiên bản TỐI THIỂU');
const all = closure(wanted);
console.log(&#96;bạn chọn &#36;{wanted.length} plugin, thực tế cài &#36;{all.size}: &#36;{[...all].join(', ')}&#96;);
for (const name of all) {
  const users = [...all].filter((n) =&gt; plugins[n].can[name]);
  if (users.length &gt; 1) console.log(&#96;  dùng chung: &#36;{name} &lt;- &#36;{users.join(', ')}&#96;);
}
for (const [title, mutate] of [
  ['A. hạ kho-khoa về 2.1', (c) =&gt; { c['kho-khoa'] = { ban: '2.1', can: {} }; }],
  ['B. xoá json-chung', (c) =&gt; { delete c['json-chung']; }],
]) {
  const copy = Object.fromEntries([...all].map((n) =&gt; [n, plugins[n]]));
  mutate(copy);
  console.log(&#96;&#92;n&#36;{title}:&#96;);
  for (const [name, why] of failedToLoad(copy)) console.log(&#96;  HỎNG &#36;{name.padEnd(13)} vì &#36;{why}&#96;);
}</code></pre>
<p>Run <code>node 01-do-thi.mjs</code> (output from the authoring machine; messages are in Vietnamese: "HỎNG … vì" means "BROKEN … because"):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — phụ thuộc khai phiên bản TỐI THIỂU
bạn chọn 3 plugin, thực tế cài 8: bao-chat, http-chung, json-chung, kho-khoa, bao-cao-test, bieu-do, giao-dien-chung, keo-ma
  dùng chung: http-chung &lt;- bao-chat, keo-ma
  dùng chung: json-chung &lt;- http-chung, bieu-do
  dùng chung: kho-khoa &lt;- bao-chat, keo-ma

A. hạ kho-khoa về 2.1:
  HỎNG keo-ma        vì kho-khoa 2.1 &lt; 2.4

B. xoá json-chung:
  HỎNG http-chung    vì thiếu json-chung
  HỎNG bieu-do       vì thiếu json-chung
  HỎNG keo-ma        vì http-chung không nạp được
  HỎNG bao-chat      vì http-chung không nạp được
  HỎNG bao-cao-test  vì bieu-do không nạp được</div>
<p>Read the result. Downgrading a shared library breaks the plugin that requires a higher version. Deleting a library at the bottom breaks the whole chain above it, including plugins that never declare it directly. The Jenkins documentation warns of exactly this: removing a plugin file that other plugins require may stop the controller from booting correctly.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You upgrade one plugin</span><span class="lz-d">You only want to fix one warning.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The new release needs a newer library</span><span class="lz-d">A shared library is upgraded too.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">That library needs a newer core</span><span class="lz-d">Now Jenkins itself must be upgraded.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Another plugin changes behaviour</span><span class="lz-d">A neighbouring team's job turns red although they changed nothing.</span></div>
</div>
<p>Remember: if you postpone upgrades, an urgent patch may drag along all four steps at the worst moment. Small, regular upgrades hurt less.</p>

<h3>Know what you have installed (on your Jenkins lab)</h3>
<p>The first task when you inherit a Jenkins is exporting the plugin list with versions. Two ways. First, the REST API with an API token (a string used instead of your password) created on your user page:</p>
<pre><code class="language-bash">export JENKINS_USER=admin
read -rs JENKINS_TOKEN && export JENKINS_TOKEN
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8080/pluginManager/api/json?tree=plugins[shortName,version,enabled]' &#92;
  | jq -r '.plugins[] | select(.enabled) | "&#92;(.shortName):&#92;(.version)"' &#92;
  | sort > da-cai-that.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> a file <code>da-cai-that.txt</code> with one <code>short-name:version</code> per line, more lines than the plugins you remember choosing. An empty file usually means a wrong token or missing permission. <strong>Done when:</strong> you can point to one plugin in it that you never installed on purpose.</p></div>
<p>Second, the <strong>Script Console</strong> (a Groovy box on the controller, administrators only; it can do anything, so paste only code you understand):</p>
<pre><code class="language-text">Jenkins.instance.pluginManager.plugins.sort { it.shortName }.each { println "&#36;{it.shortName}:&#36;{it.version}" }</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the same kind of list as the first way, including disabled plugins. <strong>Done when:</strong> you can explain any difference between the two lists.</p></div>

<h3>Fewer plugins is safer: find what nobody uses</h3>
<p>The <strong>attack surface</strong> is the sum of places an attacker can touch. Each plugin adds screens, HTTP endpoints and code. An unused plugin is still loaded and can still be vulnerable.</p>
<p>A first check compares the installed list with the steps your Jenkinsfile calls. Create three files in <code>b53/</code>. A reduced LabFlow <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options { timestamps() }
  stages {
    stage('Test') {
      steps {
        checkout scm
        sh 'npm ci &amp;&amp; npm test'
        junit 'reports/*.xml'
      }
    }
    stage('Goi') {
      steps {
        sh 'npm pack'
        archiveArtifacts artifacts: '*.tgz'
      }
    }
  }
  post {
    always { cleanWs() }
  }
}</code></pre>
<p><code>b53/da-cai.txt</code> (an assumed installed list):</p>
<pre><code class="language-text">workflow-durable-task-step
workflow-scm-step
junit
timestamper
ws-cleanup
ansicolor
slack
htmlpublisher
docker-workflow
configuration-as-code
matrix-auth
ssh-slaves</code></pre>
<p><code>b53/buoc-plugin.json</code>, a "which plugin provides which step" table (<code>dungQuaCauHinh</code> lists plugins used through configuration):</p>
<pre><code class="language-json">{
  "buoc": {
    "sh": "workflow-durable-task-step",
    "checkout": "workflow-scm-step",
    "junit": "junit",
    "archiveArtifacts": "(lõi Jenkins)",
    "timestamps": "timestamper",
    "cleanWs": "ws-cleanup",
    "ansiColor": "ansicolor",
    "slackSend": "slack",
    "publishHTML": "htmlpublisher",
    "withCredentials": "credentials-binding"
  },
  "dungQuaCauHinh": ["configuration-as-code", "matrix-auth", "ssh-slaves"]
}</code></pre>
<p>And <code>jgc-lab/03-it-plugin.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
const read = (f) =&gt; fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const { buoc: stepToPlugin, dungQuaCauHinh: configOnly } = JSON.parse(read('./b53/buoc-plugin.json'));
const jenkinsfile = read('./b53/Jenkinsfile');
const installed = read('./b53/da-cai.txt').split('&#92;n').filter(Boolean);

const used = new Map();                       // plugin -&gt; steps that call it
for (const [step, plugin] of Object.entries(stepToPlugin))
  if (new RegExp(&#96;(^|[&#92;&#92;s{])&#36;{step}([&#92;&#92;s(]|$)&#96;, 'm').test(jenkinsfile)) used.set(plugin, [...(used.get(plugin) ?? []), step]);

console.log('Soát chữ trong 1 Jenkinsfile theo bảng bước -&gt; plugin (không phải Jenkins thật)');
for (const p of installed) {
  if (used.has(p)) console.log(&#96;DÙNG     &#36;{p.padEnd(27)} bước: &#36;{used.get(p).join(', ')}&#96;);
  else if (configOnly.includes(p)) console.log(&#96;CẤU HÌNH &#36;{p.padEnd(27)} không hiện trong Jenkinsfile&#96;);
  else console.log(&#96;HỎI LẠI  &#36;{p.padEnd(27)} không thấy ai gọi&#96;);
}
const missing = [...used.keys()].filter((p) =&gt; !p.startsWith('(') &amp;&amp; !installed.includes(p));
console.log(&#96;gọi mà chưa cài: &#36;{missing.join(', ') || 'không có'}&#96;);</code></pre>
<p>Run <code>node 03-it-plugin.mjs</code> (<code>DÙNG</code> = used, <code>CẤU HÌNH</code> = configuration, <code>HỎI LẠI</code> = ask around):</p>
<div class="out">Soát chữ trong 1 Jenkinsfile theo bảng bước -&gt; plugin (không phải Jenkins thật)
DÙNG     workflow-durable-task-step  bước: sh
DÙNG     workflow-scm-step           bước: checkout
DÙNG     junit                       bước: junit
DÙNG     timestamper                 bước: timestamps
DÙNG     ws-cleanup                  bước: cleanWs
HỎI LẠI  ansicolor                   không thấy ai gọi
HỎI LẠI  slack                       không thấy ai gọi
HỎI LẠI  htmlpublisher               không thấy ai gọi
HỎI LẠI  docker-workflow             không thấy ai gọi
CẤU HÌNH configuration-as-code       không hiện trong Jenkinsfile
CẤU HÌNH matrix-auth                 không hiện trong Jenkinsfile
CẤU HÌNH ssh-slaves                  không hiện trong Jenkinsfile
gọi mà chưa cài: không có</div>
<p>The four <code>HỎI LẠI</code> lines are <strong>not an order to uninstall</strong>. The program only reads the text of one Jenkinsfile. It does not see other repositories, the shared library of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>, freestyle jobs (clicked together in the UI, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>), or the plugins that implement pipeline syntax. It is a list of questions to take to the teams.</p>
<table>
<thead><tr><th>Action</th><th>What happens (per the Managing Plugins page)</th><th>When to use it</th></tr></thead>
<tbody>
<tr><td>Disable</td><td>Jenkins still knows it is installed but does not start it; takes effect after restart</td><td>To find out whether anyone still needs it; easy to re-enable</td></tr>
<tr><td>Uninstall</td><td>Removes the plugin file; <strong>configuration it created is not removed</strong>, and Jenkins warns at boot about data it cannot load</td><td>After a quiet trial period while disabled</td></tr>
<tr><td>Manage Old Data</td><td>Page that purges leftover configuration</td><td>When you are sure you will not reinstall</td></tr>
</tbody>
</table>
<p>The UI only offers uninstall for plugins that no other plugin depends on. To remove one in the middle of a chain, remove from the top down.</p>

<h3>Reading the security advisories page</h3>
<p>A <strong>security advisory</strong> is the official notice: what is broken, which versions are affected, which version fixes it. The Jenkins project publishes them at <code>jenkins.io/security/advisories</code>, with an RSS feed and the <code>jenkinsci-advisories</code> mailing list. Jenkins also informs administrators of affected versions inside the product. A team should subscribe, not wait for someone to open the admin page by chance.</p>
<p>Each entry has a <code>SECURITY-xxxx</code> id, usually a <strong>CVE</strong> (public vulnerability number), a severity and a description. Read it with five questions:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Do I have that component?</div><div class="lz-nsub">Compare names with your exported list, pulled-in plugins included.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is my version in the affected range?</div><div class="lz-nsub">Read "up to and including", and watch for "except".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What permission does the attacker need?</div><div class="lz-nsub">No login needed is far more urgent.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What conditions are required?</div><div class="lz-nsub">A feature must be on, or a permission must be granted.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is there a fix or a temporary block?</div><div class="lz-nsub">Without a fix you disable, remove or isolate.</div></div></div>
</div>
<p>A real reading exercise, the advisory of 25 November 2026:</p>
<ul>
<li><code>SECURITY-4429</code> (Configuration as Code, High): affected from <code>2134.ve13a_2fc90835</code> through <code>2147.v8a_8d38668c72</code>, <em>except</em> <code>2140.2142.v3836c98f1b_30</code>; needs <code>Overall/SystemRead</code>; fixed in <code>2148.v9d0c041b_a_13c</code>.</li>
<li><code>SECURITY-4075</code> (Gradle, High): only affects controllers with Develocity Maven auto-injection enabled. That is question 4.</li>
<li><code>SECURITY-4278</code> (Script Security) and <code>SECURITY-4152</code> (Pipeline: Groovy), both High: bypasses of the <strong>sandbox</strong> (the restricted mode for Groovy code, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>). <em>Question 3:</em> both need permission to define and run sandboxed scripts or Pipelines. Do not count only administrator accounts: whoever can edit a Jenkinsfile that the controller runs may be in this group. <em>Question 4:</em> 4278 additionally needs a suitable class on the classpath (where Java looks for classes to load), which the advisory calls a rare case; for 4152 the advisory states no extra condition of that kind.</li>
</ul>
<p>Rank urgency from those two answers: both are High, but on a Jenkins where many people can edit a Jenkinsfile, <code>4152</code> should come before <code>4278</code> because it has fewer conditions. This ordering is the lesson's judgement, not the advisory's; both have fixes, so patching them in one round is simplest.</p>
<p>What about a plugin with <strong>no fix</strong>? According to the policy page, the project still publishes the advisory, states that there is no fix, adds a warning inside Jenkins and on the plugin site, and in particularly severe cases stops distributing the plugin. Old advisories are not rewritten when a fix appears later, so "no fix" always means "as of publication".</p>

<h3>Step by step: match your list against the warnings</h3>
<p>The file <code>b53/canh-bao.json</code> below is a <strong>hand-copied, reduced version</strong> of the advisories of 24 January 2024, 28 October 2026, 25 November 2026 and, for <code>assembla</code> only, of the project's warning data file <code>warnings.json</code> (read on 8 December 2026). It is incomplete and will age:</p>
<p>One term in the file needs explaining first: <strong>XXE</strong> (XML External Entity) is the flaw where an XML parser is tricked into opening a file or another address that the XML document names. Picture it: you hand a program an XML file that says "copy the content of a file on the server into this spot", and the parser obeys.</p>
<pre><code class="language-json">[
  { "type": "core", "id": "SECURITY-3314", "message": "đọc tệp tuỳ ý qua CLI (24/01/2024)",
    "lts": { "last": "2.426.2" }, "weekly": { "last": "2.441" }, "fix": "LTS 2.426.3 / weekly 2.442" },
  { "type": "core", "id": "2026-10-28", "message": "advisory lõi 28/10/2026",
    "lts": { "last": "2.580.1" }, "weekly": { "last": "2.587" }, "fix": "LTS 2.580.2 / weekly 2.588" },
  { "type": "plugin", "name": "script-security", "id": "SECURITY-4278", "message": "vượt sandbox",
    "last": "1436.v1082791135e4", "fix": "1436.1438.v3dc5ef7d16f2" },
  { "type": "plugin", "name": "workflow-cps", "id": "SECURITY-4152", "message": "vượt sandbox",
    "last": "4403.v471713a_cea_19", "fix": "4403.4405.va_b_cdb_b_d0b_89f" },
  { "type": "plugin", "name": "configuration-as-code", "id": "SECURITY-4429", "message": "đọc tệp tuỳ ý",
    "first": "2134.ve13a_2fc90835", "last": "2147.v8a_8d38668c72",
    "except": ["2140.2142.v3836c98f1b_30"], "fix": "2148.v9d0c041b_a_13c" },
  { "type": "plugin", "name": "assembla", "id": "SECURITY-3692 (1)", "message": "XXE",
    "allVersions": true, "fix": null }
]</code></pre>
<p>A "before" and an "after" set. <code>b53/cu/Dockerfile</code> and <code>b53/cu/plugins.txt</code> ("cu" = old):</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.1-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2147.v8a_8d38668c72
script-security:1436.v1082791135e4
workflow-cps:4403.v471713a_cea_19
git:5.11.0
assembla:1.4</code></pre>
<p><code>b53/moi/Dockerfile</code> and <code>b53/moi/plugins.txt</code> ("moi" = new):</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2156.v7733a_d4c8366
script-security:1436.1438.v3dc5ef7d16f2
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
git:5.11.0</code></pre>
<p>Jenkins plugin versions are not plain semver: many look like <code>4403.v471713a_cea_19</code> (an increasing number, then a commit hash). <code>b53/phien-ban.mjs</code> compares the leading numbers. This is a shortcut, <strong>not</strong> Jenkins's full algorithm:</p>
<pre><code class="language-javascript">// Simplified comparison: only the leading NUMERIC segments (stop at ".v…").
export function compare(a, b) {
  const nums = (v) =&gt; { const out = []; for (const s of v.split('.')) { if (!/^&#92;d+$/.test(s)) break; out.push(Number(s)); } return out; };
  const [x, y] = [nums(a), nums(b)];
  for (let i = 0; i &lt; Math.max(x.length, y.length); i++) {
    const diff = (x[i] ?? 0) - (y[i] ?? 0);
    if (diff !== 0) return Math.sign(diff);
  }
  return 0;
}</code></pre>
<p>Then <code>jgc-lab/02-canh-bao.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { compare } from './b53/phien-ban.mjs';
const read = (f) =&gt; fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const warnings = JSON.parse(read('./b53/canh-bao.json'));

// Core: 3 numeric parts = LTS, 2 parts = weekly
const coreHits = (v) =&gt; warnings.filter((w) =&gt; w.type === 'core'
  &amp;&amp; compare(v, (v.split('.').length === 3 ? w.lts : w.weekly).last) &lt;= 0);
const pluginHits = (name, v) =&gt; warnings.filter((w) =&gt; w.type === 'plugin' &amp;&amp; w.name === name
  &amp;&amp; (w.allVersions || (compare(v, w.last) &lt;= 0 &amp;&amp; (!w.first || compare(v, w.first) &gt;= 0) &amp;&amp; !w.except?.includes(v))));

const dir = process.argv[2] ?? 'cu';
const core = read(&#96;./b53/&#36;{dir}/Dockerfile&#96;).match(/^FROM jenkins&#92;/jenkins:([&#92;d.]+)/m)[1];
const list = read(&#96;./b53/&#36;{dir}/plugins.txt&#96;).split('&#92;n').filter((l) =&gt; l &amp;&amp; !l.startsWith('#')).map((l) =&gt; l.split(':'));

console.log(&#96;MÔ PHỎNG (không phải Jenkins thật) — đối chiếu b53/&#36;{dir} với canh-bao.json&#96;);
let count = 0;
for (const w of coreHits(core)) { count++; console.log(&#96;DÍNH core &#36;{core}: &#36;{w.id} (&#36;{w.message}) -&gt; &#36;{w.fix}&#96;); }
if (!coreHits(core).length) console.log(&#96;ok   core &#36;{core}&#96;);
for (const [name, v] of list) {
  const hits = pluginHits(name, v);
  if (!hits.length) console.log(&#96;ok   &#36;{name} &#36;{v}&#96;);
  for (const w of hits) {
    count++;
    console.log(&#96;DÍNH &#36;{name} &#36;{v}: &#36;{w.id} (&#36;{w.message}) -&gt; &#36;{w.fix ?? 'CHƯA CÓ BẢN SỬA: gỡ plugin'}&#96;);
  }
}
console.log(&#96;tổng cảnh báo: &#36;{count}&#96;);
if (dir === 'cu') {
  console.log('&#92;nnhiều bản core, cùng một danh sách cảnh báo:');
  for (const v of ['2.426.2', '2.426.3', '2.440.1', '2.441', '2.442', '2.580.1', '2.580.3'])
    console.log(&#96;  &#36;{v.padEnd(8)} &#36;{coreHits(v).map((w) =&gt; w.id).join(' + ') || 'không dính mục nào trong tệp'}&#96;);
}
process.exitCode = count ? 1 : 0;   // non-zero so a pipeline can stop on it</code></pre>
<p>Run <code>node 02-canh-bao.mjs cu</code> (<code>DÍNH</code> = affected):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đối chiếu b53/cu với canh-bao.json
DÍNH core 2.580.1: 2026-10-28 (advisory lõi 28/10/2026) -&gt; LTS 2.580.2 / weekly 2.588
DÍNH configuration-as-code 2147.v8a_8d38668c72: SECURITY-4429 (đọc tệp tuỳ ý) -&gt; 2148.v9d0c041b_a_13c
DÍNH script-security 1436.v1082791135e4: SECURITY-4278 (vượt sandbox) -&gt; 1436.1438.v3dc5ef7d16f2
DÍNH workflow-cps 4403.v471713a_cea_19: SECURITY-4152 (vượt sandbox) -&gt; 4403.4405.va_b_cdb_b_d0b_89f
ok   git 5.11.0
DÍNH assembla 1.4: SECURITY-3692 (1) (XXE) -&gt; CHƯA CÓ BẢN SỬA: gỡ plugin
tổng cảnh báo: 5

nhiều bản core, cùng một danh sách cảnh báo:
  2.426.2  SECURITY-3314 + 2026-10-28
  2.426.3  2026-10-28
  2.440.1  2026-10-28
  2.441    SECURITY-3314 + 2026-10-28
  2.442    2026-10-28
  2.580.1  2026-10-28
  2.580.3  không dính mục nào trong tệp</div>
<p>Run <code>node 02-canh-bao.mjs moi; echo "mã thoát: &#36;?"</code> (the label means "exit code"):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đối chiếu b53/moi với canh-bao.json
ok   core 2.580.3
ok   configuration-as-code 2156.v7733a_d4c8366
ok   script-security 1436.1438.v3dc5ef7d16f2
ok   workflow-cps 4403.4405.va_b_cdb_b_d0b_89f
ok   git 5.11.0
tổng cảnh báo: 0
mã thoát: 0</div>
<p>Three things to keep. One: <strong>LTS</strong> (Long-Term Support) and weekly releases have different version ranges; reading the wrong column gives the wrong answer. Two: <code>2.426.3</code> was fixed for the 2024 flaw yet is affected by a 2026 advisory; "patched" is only true until the next notice. Three: "0 warnings" here only means nothing matched <em>in the reduced file</em>.</p>

<h3>CVE-2024-23897: an @ sign that reads files on the controller</h3>
<p>A real incident. Advisory of <strong>24 January 2024</strong>, entry <code>SECURITY-3314</code>, severity <strong>Critical</strong>. Jenkins has a built-in <strong>CLI</strong> (command-line interface). The CLI parses arguments with the <code>args4j</code> library. That library has a feature, <code>expandAtFiles</code>: an argument like <code>@path</code> is replaced by the content of that file. It was on by default and Jenkins did not turn it off.</p>
<table>
<thead><tr><th>Point</th><th>According to the advisory</th></tr></thead>
<tbody>
<tr><td>Affected</td><td>Weekly up to 2.441; LTS up to 2.426.2</td></tr>
<tr><td>Fixed</td><td>Weekly 2.442; LTS 2.426.3 or 2.440.1</td></tr>
<tr><td>With Overall/Read</td><td>Can read <em>entire</em> files</td></tr>
<tr><td>Without it</td><td>Can still read the first few lines</td></tr>
<tr><td>Listed consequences</td><td>Several paths to remote code execution; decrypting stored secrets; deleting items…</td></tr>
<tr><td>Temporary block</td><td>Disable CLI access, a short-term workaround only</td></tr>
</tbody>
</table>
<p>Why is file reading so frightening? Because <code>JENKINS_HOME</code> also holds the keys that decrypt credentials. Once the keys can be read, encryption hides nothing.</p>
<p>The following program <strong>only simulates the mechanism</strong> on a fake file that it creates and deletes itself. Save it as <code>jgc-lab/04-at-file.mjs</code>:</p>
<pre><code class="language-javascript">// Simulates the MECHANISM of CVE-2024-23897 on a fake file this program creates.
import fs from 'node:fs';
const dir = new URL('./tmp-gia/', import.meta.url);
const file = new URL('bi-mat-gia.txt', dir);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, 'DB_PASSWORD=gia-khong-phai-that&#92;nSIGNING_KEY=cung-la-gia&#92;n');

// Argument parser: when on, "@path" is replaced by EACH LINE of that file.
const parseArgs = (argv, expandAtFiles) =&gt; argv.flatMap((a) =&gt;
  expandAtFiles &amp;&amp; a.startsWith('@') ? fs.readFileSync(a.slice(1), 'utf8').split('&#92;n').filter(Boolean) : [a]);
// An ordinary command: takes agent names, echoes unknown names in its error.
const connectNode = (names) =&gt; names.map((n) =&gt; (n === 'agent1' ? 'agent1: đã nối' : &#96;lỗi: không có agent tên "&#36;{n}"&#96;));

try {
  console.log('MÔ PHỎNG (không phải Jenkins/args4j thật) — theo advisory 24/01/2024');
  const argv = ['@' + file.pathname];
  console.log('&#92;nngười gửi gõ: connect-node @&lt;đường-dẫn-tệp-trên-máy-chủ&gt;');
  console.log('&#92;n[trước bản sửa: mở @tệp]');
  connectNode(parseArgs(argv, true)).forEach((l) =&gt; console.log('  ' + l));
  console.log('&#92;n[sau bản sửa: tắt tính năng đó]');
  connectNode(parseArgs(argv, false)).forEach((l) =&gt; console.log('  ' + l.replace(file.pathname, '&lt;đường-dẫn-tệp&gt;')));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 04-at-file.mjs</code> (before the fix, the fake file's lines come back inside "no agent named …" errors):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/args4j thật) — theo advisory 24/01/2024

người gửi gõ: connect-node @&lt;đường-dẫn-tệp-trên-máy-chủ&gt;

[trước bản sửa: mở @tệp]
  lỗi: không có agent tên "DB_PASSWORD=gia-khong-phai-that"
  lỗi: không có agent tên "SIGNING_KEY=cung-la-gia"

[sau bản sửa: tắt tính năng đó]
  lỗi: không có agent tên "@&lt;đường-dẫn-tệp&gt;"</div>
<p>The <code>connect-node</code> command in the simulation does nothing wrong: it just repeats the name you gave in its error. The flaw is in the argument-parsing layer in front of it. The simulation ignores permissions, character encodings and the real CLI protocol.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Send an @file argument</span><span class="lz-d">Through the CLI to the controller.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">args4j opens the file</span><span class="lz-d">On the controller machine, with Jenkins's own rights.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Content becomes arguments</span><span class="lz-d">The command believes the user typed those lines.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The error echoes back</span><span class="lz-d">File content returns to the sender.</span></div>
</div>
<p>You do not need to (and must not) try exploiting someone else's server. The operator's job is: know the running version, upgrade, and limit who can reach the controller. Check your lab's version:</p>
<pre><code class="language-bash">curl -sI http://127.0.0.1:8080/login | grep -i '^x-jenkins:'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> one HTTP header line with the core version. <strong>Done when:</strong> it matches the image tag in your Compose file and you can say whether it falls inside the ranges of the two <code>core</code> entries in <code>canh-bao.json</code>.</p></div>
<p>For an old controller you cannot upgrade at once, the advisory points to the <code>jenkinsci-cert/SECURITY-3314-3315</code> repository: remove the HTTP CLI endpoint with a script (repeat after every restart unless it is a startup hook) <em>and</em> set Jenkins's SSH port to Disable. There are two doors; closing one is not enough.</p>

<h3>Docker image, volume, and the "but I changed plugins.txt" trap</h3>
<p>The <code>jenkins-plugin-cli</code> tool in the official image installs plugins from <code>plugins.txt</code>. Its README says <code>--latest</code> defaults to <code>true</code>, so pinned versions may not be kept when newer ones exist; to use only pinned versions pass <code>--latest=false</code>. But <code>false</code> also means that dependencies you did <strong>not</strong> list are downloaded at the <strong>minimum required version</strong>. That minimum may be old and carry a warning.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "my plugins.txt is clean, so Jenkins is clean".</strong> A file listing only what you chose can be audited only partly. Check the <em>effective list</em> (transitive dependencies included), then pin the dependencies you need to control in the file. That is the closest thing to a lockfile.</p></div>
<p>The <code>02-canh-bao.mjs</code> program above only teaches <em>how matching works</em>; its hand-copied warning file will age. For real work let the tool do the matching. According to its README, <code>jenkins-plugin-cli</code> by default reports security warnings for the plugins <strong>you specify</strong> (the <code>--hide-security-warnings</code> flag hides them, so do not add it), and <code>--view-all-security-warnings</code> shows every plugin that has warnings. That second list is long and not all of it concerns you: check it against your effective list so that no transitive dependency is missed. The tool does not replace reading the advisory: questions 3 and 4 are still yours to answer.</p>
<pre><code class="language-bash">cd jgc-lab/b53
docker run --rm -v "&#36;PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  jenkins-plugin-cli --latest=false --no-download --list --plugin-file /work/plugins.txt
docker run --rm -v "&#36;PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  jenkins-plugin-cli --latest=false --no-download --available-updates --plugin-file /work/plugins.txt
docker run --rm -v "&#36;PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  jenkins-plugin-cli --latest=false --no-download --view-all-security-warnings --plugin-file /work/plugins.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> the first command prints plugin groups, with an effective set longer than the four lines you declared; the second shows which plugins have newer releases; the third lists plugins with security warnings. Also read what the tool reports by itself about the plugins you specified. <strong>Done when:</strong> you find at least one dependency that is not in <code>plugins.txt</code>.</p></div>
<p>The second trap is the volume. The image keeps plugins in <code>/usr/share/jenkins/ref</code> and copies them into <code>JENKINS_HOME</code> at startup. Per the <code>jenkinsci/docker</code> README: a plugin is upgraded if it was not upgraded manually <em>and</em> the image version is newer; <code>PLUGINS_FORCE_UPGRADE=true</code> forces manually upgraded ones too. This copying only adds and upgrades; it <strong>does not remove</strong>. Save <code>jgc-lab/05-volume.mjs</code>:</p>
<pre><code class="language-javascript">// Simulates the jenkins/jenkins image copying plugins from /usr/share/jenkins/ref into the volume.
import { compare } from './b53/phien-ban.mjs';
const image = { git: '5.11.0', 'script-security': '1436.1438.v3dc5ef7d16f2', 'workflow-cps': '4403.4405.va_b_cdb_b_d0b_89f', junit: '2.0' };
const volume = {                       // old state on disk (junit 2.0 is a made-up number)
  git: { version: '5.11.0', manual: false },
  'script-security': { version: '1436.v1082791135e4', manual: false },
  'workflow-cps': { version: '4403.v471713a_cea_19', manual: true },
  assembla: { version: '1.4', manual: false },
};
function startup(force) {
  const lines = [];
  for (const name of new Set([...Object.keys(volume), ...Object.keys(image)])) {
    const old = volume[name]; const next = image[name];
    let action;
    if (!old) action = &#96;chép mới &#36;{next}&#96;;
    else if (!next) action = &#96;Ở LẠI &#36;{old.version} (ảnh không còn khai, nhưng volume vẫn giữ)&#96;;
    else if (compare(next, old.version) &lt;= 0) action = &#96;giữ &#36;{old.version}&#96;;
    else if (old.manual &amp;&amp; !force) action = &#96;Ở LẠI &#36;{old.version} (từng nâng bằng tay)&#96;;
    else action = &#96;nâng &#36;{old.version} -&gt; &#36;{next}&#96;;
    lines.push(&#96;  &#36;{name.padEnd(16)} &#36;{action}&#96;);
  }
  return lines.join('&#92;n');
}
console.log('MÔ PHỎNG (không chạy Docker) — quy tắc theo README jenkinsci/docker');
console.log('mặc định:&#92;n' + startup(false));
console.log('&#92;nPLUGINS_FORCE_UPGRADE=true:&#92;n' + startup(true));</code></pre>
<p>Run <code>node 05-volume.mjs</code> ("Ở LẠI" = stays):</p>
<div class="out">MÔ PHỎNG (không chạy Docker) — quy tắc theo README jenkinsci/docker
mặc định:
  git              giữ 5.11.0
  script-security  nâng 1436.v1082791135e4 -&gt; 1436.1438.v3dc5ef7d16f2
  workflow-cps     Ở LẠI 4403.v471713a_cea_19 (từng nâng bằng tay)
  assembla         Ở LẠI 1.4 (ảnh không còn khai, nhưng volume vẫn giữ)
  junit            chép mới 2.0

PLUGINS_FORCE_UPGRADE=true:
  git              giữ 5.11.0
  script-security  nâng 1436.v1082791135e4 -&gt; 1436.1438.v3dc5ef7d16f2
  workflow-cps     nâng 4403.v471713a_cea_19 -&gt; 4403.4405.va_b_cdb_b_d0b_89f
  assembla         Ở LẠI 1.4 (ảnh không còn khai, nhưng volume vẫn giữ)
  junit            chép mới 2.0</div>
<p><code>assembla</code> is gone from the new image yet still sits in the volume and is still loaded. The default way to get rid of it: <strong>uninstall it in the UI, then restart the controller</strong>. The simulation assumes every plugin has a marker file (a small file recording "the image put this version here"). The README treats plugins without a marker separately: they are left in place unless <code>TRY_UPGRADE_IF_NO_MARKER=true</code> is set.</p>
<div class="callout danger"><p><strong>Do not "start clean" with a new volume on a controller that is in use.</strong> Building the controller on an empty volume from JCasC (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>) does leave no extra plugins, but you also <strong>lose build history, the keys in <code>secrets/</code>, and every job or credential not declared in JCasC/Job DSL</strong>. <code>docker compose down -v</code> deletes the volume at once. Do it only after backing up <code>JENKINS_HOME</code> and when you know what can be rebuilt.</p></div>

<h3>Upgrading plugins with a plan</h3>
<p>Separate two kinds of work. <strong>Urgent patching</strong>: an advisory matches you, act soon and change as little as possible. <strong>Routine upgrading</strong>: on a calendar, so the gap does not grow. Jenkins picks a new LTS baseline about every 12 weeks, with minor releases in four-week cycles: a team can follow that rhythm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read</span><span class="lz-d">Advisories, the LTS changelog and the LTS upgrade guide.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Back up</span><span class="lz-d">JENKINS_HOME, and record the current plugin list.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Try on a copy</span><span class="lz-d">New image + copied volume, with builds blocked.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Run sample jobs</span><span class="lz-d">A few representative pipelines, on test agents.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Schedule and upgrade</span><span class="lz-d">Use Prepare for Shutdown so running builds finish first.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Verify and decide</span><span class="lz-d">Pass: close the task. Fail: return to the old image and backup.</span></div>
</div>
<p>The upgrade ticket should record: reason (advisory ids), changes (the <code>plugins.txt</code> diff), approver, time slot, restart time, tester, pass criteria, rollback. The plugin manager in the UI only installs the newest release; <code>jenkins-plugin-cli</code> can pin an older one (the <code>cu</code> set above with <code>assembla:1.4</code> is that kind of pin), but downgrading single plugins is still not a reliable rollback. The reason: it does not guarantee that the whole dependency set and configuration data return with them, so <strong>do not treat that as your rollback</strong>; the reliable way back is the old image plus the volume backup.</p>
<p><strong>Installed is not yet running.</strong> Installing or upgrading a plugin usually takes effect only after the controller restarts: the new plugin file is on disk, but the old version keeps running in memory until then. Example: you upgrade <code>script-security</code> at 10:00 and schedule the restart for 18:00, so for those eight hours the flaw is still there. The upgrade ticket must therefore include the <strong>restart time</strong>, and you <strong>check the versions after the restart</strong> before closing it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">At install</span><span class="lz-t">New file on disk</span><span class="lz-d">The old version is still running.</span></div>
<div class="lz-step"><span class="lz-k">Restart</span><span class="lz-t">New version loads</span><span class="lz-d">Jenkins is briefly unavailable; announce it.</span></div>
<div class="lz-step"><span class="lz-k">Afterwards</span><span class="lz-t">Check versions</span><span class="lz-d">Only the expected version counts as patched.</span></div>
</div>
<p>Before building the copy, recall one thing from the volume section. In <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a> you installed plugins with the "Install suggested plugins" button, so those plugins <strong>have no marker file from the image</strong> and are left in place by default. If you only copy the volume and change the image, the copy may not run the new versions in <code>moi/plugins.txt</code> at all: your rehearsal "passes" without having tested anything.</p>
<table>
<thead><tr><th>Plugin in the volume (image has a newer one)</th><th>Default</th><th>With the two variables below</th></tr></thead>
<tbody>
<tr><td>No marker file (for example installed by the initial setup wizard)</td><td>Old version kept</td><td>Upgraded, thanks to <code>TRY_UPGRADE_IF_NO_MARKER=true</code></td></tr>
<tr><td>Marker present, but upgraded manually later</td><td>Current version kept</td><td>Upgraded, thanks to <code>PLUGINS_FORCE_UPGRADE=true</code></td></tr>
<tr><td>Marker present, never upgraded manually</td><td>Upgraded</td><td>Upgraded</td></tr>
</tbody>
</table>
<p>So the script sets both variables on the copy. <strong>The real upgrade must use the same settings</strong>, or the real result differs from the one you tested. For the Compose lab, add this to the <code>jenkins</code> service (at the same time as switching to the new image):</p>
<pre><code class="language-yaml">    environment:
      TRY_UPGRADE_IF_NO_MARKER: "true"
      PLUGINS_FORCE_UPGRADE: "true"</code></pre>
<p>Neither variable downgrades anything: a plugin in the volume that is newer than the image stays. The script that builds a test copy, <code>b53/thu-nang-cap.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Start a COPY of the lab Jenkins with the new image on port 8082. Run inside jgc-lab/b53.
set -euo pipefail

SRC_VOL=jgc-lab_jenkins_home
TEST_VOL=jgc-thu_home
TEST_IMAGE=jgc-jenkins:thu
COMPOSE=../lab/compose.yaml

docker build -t "$TEST_IMAGE" ./moi

# Stop the original so the copy is consistent; restart it however we exit
docker compose -f "$COMPOSE" stop jenkins
trap 'docker compose -f "$COMPOSE" start jenkins' EXIT

docker volume create "$TEST_VOL"
docker run --rm --user root -v "$SRC_VOL:/src:ro" -v "$TEST_VOL:/dst" &#92;
  --entrypoint bash "$TEST_IMAGE" -c '
    cp -a /src/. /dst/
    mkdir -p /dst/init.groovy.d
    echo "jenkins.model.Jenkins.get().doQuietDown()" &gt; /dst/init.groovy.d/no-build.groovy
    chown -R jenkins:jenkins /dst/init.groovy.d
  '

# The two -e variables also upgrade plugins without a marker file and manually upgraded ones.
# The real upgrade must use the same two variables, or it differs from this rehearsal.
docker run -d --name jenkins-thu -p 127.0.0.1:8082:8080 &#92;
  -e TRY_UPGRADE_IF_NO_MARKER=true -e PLUGINS_FORCE_UPGRADE=true &#92;
  -v "$TEST_VOL:/var/jenkins_home" "$TEST_IMAGE"</code></pre>
<p>The script was checked on the authoring machine (syntax only, Docker was not run):</p>
<div class="out">shellcheck b53/thu-nang-cap.sh: sạch
bash -n: cú pháp đúng</div>
<pre><code class="language-bash">cd jgc-lab/b53
bash thu-nang-cap.sh
docker logs -f jenkins-thu
<span class="tok-comment"># clean up afterwards: the copy holds real secrets</span>
docker rm -f jenkins-thu && docker volume rm jgc-thu_home</code></pre>
<p>Before cleaning up, compare the versions on the copy with the pins (reuse <code>JENKINS_USER</code> and <code>JENKINS_TOKEN</code> from above; run inside <code>b53/</code>):</p>
<pre><code class="language-bash">curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8082/pluginManager/api/json?tree=plugins[shortName,version]' &#92;
  | jq -r '.plugins[] | "&#92;(.shortName):&#92;(.version)"' &#92;
  | grep -E '^(configuration-as-code|script-security|workflow-cps|git):'
cat moi/plugins.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> the lab Jenkins stops briefly and starts again; the copy opens at <code>127.0.0.1:8082</code>, accepts your old account, and the UI says Jenkins is preparing to shut down (so it takes no builds). The log shows no plugin failing to load. If you do not see the shutdown state, stop the copy immediately. Note: if <code>assembla</code> is in the volume it is still in the copy, because the two variables only upgrade and never remove. <strong>Done when:</strong> on the copy, the version of every plugin listed in <code>moi/plugins.txt</code> is <strong>not lower</strong> than the version pinned there.</p></div>
<div class="callout danger"><p><strong>A copy of production is not a toy.</strong> It carries real credentials, real agent settings and scheduled jobs. Unblocked, a "test copy" could deploy by itself. The shutdown state only blocks new builds; a build that was half-done when you copied may resume, so copy only when nothing is running. The script above also does <strong>not</strong> block outbound network: for a production copy, isolate the network yourself, let few people in, delete it when done. Backing up and upgrading the whole controller is covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>.</p></div>
<p>A lesson from cuongthai.com itself (18 August 2026): the backend image built green and pushed green, then the container restarted endlessly and the API was down for about seven minutes. Jenkins is the same: <strong>a new image that builds is not a Jenkins that starts</strong>. Start it and look.</p>

<h3>The attacker's view: where they look</h3>
<ul>
<li><strong>A controller exposed to the Internet and patched late.</strong> Advisories are public, so everyone knows which versions are affected. Defence: put it behind a VPN or an authentication layer, patch on schedule.</li>
<li><strong>Read-only rights handed out widely.</strong> Many flaws need only <code>Overall/Read</code> or <code>SystemRead</code>. Defence: fewer people with rights; permissions are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>.</li>
<li><strong>Installing an unfamiliar plugin for "a bit of convenience".</strong> That code runs in the controller. Defence: only the platform team installs; check whether the plugin page shows warnings, or the plugin is marked <code>deprecated</code> or <code>adopt-this-plugin</code> (looking for a maintainer).</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>Jenkins's <code>plugins.txt</code> and Dockerfile live in Git; adding a plugin is a merge request stating why and who uses it.</li>
<li>The install button on production is treated as unused; few people hold <code>Administer</code>.</li>
<li>Someone is assigned to the advisory mail/RSS; each match opens a ticket with a deadline based on severity.</li>
<li>Unused plugins are reviewed regularly; disable before uninstalling.</li>
<li>Upgrades are rehearsed on staging before production, in an announced window.</li>
<li>Outsourcing projects: the controller is often the client's. An intern <strong>does not press update</strong>; your job is a table of "plugin, running version, advisory, fixed version, impact" for the person who decides.</li>
</ul>

<h3>Does cuongthai.com need this?</h3>
<p>cuongthai.com runs no Jenkins: GitHub Actions only runs lint/typecheck, images are built on a home machine, deployment is a manually run script. No controller means no Jenkins plugin to patch. That is a real advantage. The equivalent work there is keeping npm packages and base images current. Running Jenkins is only worth it when a project or client requires it, and when someone owns regular patching; one more unattended service on the same VPS is one more open door.</p>

<h3>The interviewer will ask</h3>
<p><strong>1 (intern). "What is a Jenkins plugin, and why not install many?"</strong> Sample: "An extension loaded into the controller that provides pipeline steps and integrations. Each brings dependencies, more attack surface and more upgrade work." Follow-up: "Why is a plugin flaw worse than a flaw in one job?" — it runs in the controller, which holds all secrets. Common mistake: answering "because of disk space".</p>
<p><strong>2 (fresher). "What is CVE-2024-23897?"</strong> Sample: "Arbitrary file read on the controller through the CLI, because args4j replaced <code>@file</code> with the file content; advisory of 24 January 2024, Critical, fixed in 2.442 and LTS 2.426.3." Follow-up: "And if you cannot upgrade now?" — temporarily disable the HTTP and SSH CLI, restrict the network, schedule the upgrade. Common mistake: "it only reads files, so it is fine".</p>
<p><strong>3 (1–2 years). "How do you upgrade plugins on a shared Jenkins?"</strong> Sample: "Read advisories and changelog, back up, try on a copy with builds blocked, run representative jobs, announce a window, upgrade, restart, verify, keep rollback through image and backup." Follow-up: "Why not roll back by downgrading plugins one by one?" — the dependency set must match, and a newer plugin may have changed configuration data the old one cannot read. Common mistake: "press update all and see".</p>
<p><strong>4 (3+ years). "Ten teams share one Jenkins and plugins clash. What do you do?"</strong> Sample: "Standardise a minimal plugin set in code, a request process for new ones, move team-specific logic into agent containers and scripts instead of plugins; split controllers when needs truly differ." Follow-up: "What does splitting cost?" — patching, backup and permissions are multiplied. Common mistake: treating the split as free.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the files in <code>jgc-lab/b53/</code> as shown, run <code>node 02-canh-bao.mjs cu</code> then <code>echo &#36;?</code>.</li>
<li>In <code>b53/cu/plugins.txt</code>, change <code>configuration-as-code</code> to <code>2140.2142.v3836c98f1b_30</code> and rerun. Explain why that line becomes <code>ok</code>.</li>
<li>Add <code>slackSend 'xong'</code> on its own line inside <code>always</code> in <code>b53/Jenkinsfile</code>, run <code>node 03-it-plugin.mjs</code> and watch the <code>slack</code> line change.</li>
<li>Open the advisories page, take the newest advisory, answer the five questions for one entry.</li>
<li>Write a half-page upgrade ticket for <code>cu</code> → <code>moi</code>, stating how <code>assembla</code> is handled on the old volume, which two environment variables are set, the restart time and how versions are checked afterwards.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>tổng cảnh báo: 5</code> (total warnings) with exit code 1; after step 2 it is 4; in step 3 the <code>slack</code> line becomes <code>DÙNG</code>; your ticket has a rollback.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Plugin</span><span class="v">Added code loaded into the Jenkins controller.</span></div>
<div class="kv"><span class="k">Transitive dependency</span><span class="v">Something pulled in through another dependency.</span></div>
<div class="kv"><span class="k">Security advisory</span><span class="v">Official notice of affected versions, fixes and temporary blocks.</span></div>
<div class="kv"><span class="k">CVE</span><span class="v">A shared public identifier for one vulnerability.</span></div>
<div class="kv"><span class="k">LTS</span><span class="v">Jenkins's stable release line, meant for production.</span></div>
<div class="kv"><span class="k">Workaround</span><span class="v">Reduces risk until you can upgrade; not a replacement for the fix.</span></div>
<div class="kv"><span class="k">Attack surface</span><span class="v">All the places an attacker can touch.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Plugins run inside the controller and are shared by every job, so install as few as possible.</li>
<li>Dependencies declare minimum versions; upgrading or deleting a library can spread to many plugins.</li>
<li>Read advisories with five questions: present, which version, which permission, which condition, fix or block.</li>
<li>CVE-2024-23897 (24 January 2024) allowed reading controller files through the CLI; upgrading core fixes it, disabling the CLI is temporary.</li>
<li><code>--latest=false</code> can pull old dependencies, and changing the image does not remove plugins from the volume.</li>
<li>An upgrade is a plan: read, back up, try on a copy with builds blocked, upgrade, restart, check versions, keep a way back.</li>
</ul>
<p>Next: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a> (notifications and the UI). Further reading: <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">npm audit and reading security warnings</a>.</p>

<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisories</span><span class="lc-sub">All notices, with an RSS feed. Read regularly.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">The CLI flaw in the project's own words: affected, fixed, workaround.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2026-11-25/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Advisory 2026-11-25</span><span class="lc-sub">Practise reading ranges, exceptions and exploitation conditions.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Managing Plugins</span><span class="lc-sub">Install, update, disable, uninstall and leftover data.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/plugin-installation-manager-tool" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">plugin-installation-manager-tool</span><span class="lc-sub">All options of jenkins-plugin-cli.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">jenkinsci/docker</span><span class="lc-sub">How the official image copies and upgrades plugins in the volume.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/upgrading/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading Jenkins</span><span class="lc-sub">What to do before and after an upgrade.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Plugin và cảnh báo bảo mật</span>
<h2>Mỗi plugin bạn cài là một phần mã chạy ngay trong controller, nên cài ít, ghim rõ và vá theo cảnh báo</h2>
<p class="lead">Bài này trả lời: plugin cho Jenkins sức mạnh gì, vì sao cài ba cái lại thành tám cái, đọc một trang cảnh báo bảo mật thế nào, và nâng cấp ra sao để không hỏng cả buổi build của đội. Học xong bạn soát được danh sách plugin của một Jenkins, đối chiếu nó với advisory (thông báo bảo mật) và viết được kế hoạch nâng cấp có đường lùi.</p>

<p>Tình huống tuần đầu thực tập: trang quản trị Jenkins của dự án hiện một dãy cảnh báo màu vàng. Trưởng nhóm bảo: "Em xem cái nào gấp, cái nào chờ được, thứ Sáu báo lại". Bấm "cập nhật tất cả" lúc 4 giờ chiều là cách nhanh nhất để cả đội không build được nữa. Bài này dạy cách làm việc đó cho đúng.</p>

<h3>Plugin là gì, và vì sao nó khác "action" bạn đã biết</h3>
<p>Liên tưởng: <strong>plugin</strong> (phần mở rộng cài thêm) giống phụ tùng độ xe. Xe gốc chạy được nhưng ít đồ. Độ thêm thì làm được nhiều việc hơn. Độ nhiều thì khó sửa, món này kỵ món kia, và có món mở sẵn cửa cho kẻ trộm.</p>
<p>Jenkins bản lõi (core) làm được ít. Gọi Git, viết Jenkinsfile, đọc báo cáo test, dùng credential trong pipeline, cấu hình bằng YAML ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>: phần lớn đến từ plugin. Điểm quan trọng nhất: plugin được <strong>nạp vào chính tiến trình controller</strong> (máy điều phối trung tâm). Nó không phải một chương trình bị nhốt riêng.</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Plugin Jenkins</th><th>Action của GitHub Actions</th><th>include/component của GitLab</th></tr></thead>
<tbody>
<tr><td>Mã chạy ở đâu?</td><td>Trong controller (có phần gửi xuống agent)</td><td>Trên runner, trong job gọi nó</td><td>Là cấu hình được ghép vào pipeline; job chạy trên runner</td></tr>
<tr><td>Ai chọn phiên bản?</td><td>Người quản trị, chung cho mọi job</td><td>Từng workflow ghi trong <code>uses:</code></td><td>Từng project ghi ref/phiên bản</td></tr>
<tr><td>Hai đội cần hai phiên bản?</td><td>Không được trên cùng một controller</td><td>Được</td><td>Được</td></tr>
<tr><td>Lỗ hổng thì ảnh hưởng gì?</td><td>Có thể cả controller và mọi bí mật trên đó</td><td>Job dùng nó và bí mật job đó thấy</td><td>Tuỳ job được ghép vào</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-8-4-it-phu-thuoc">Bảo mật web 8.4 — Ít phụ thuộc, ít rắc rối</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">GitHub Actions 12.4</a>: mỗi phụ thuộc là một bên bạn phải tin, nên bớt được thì bớt, giữ lại thì ghim phiên bản. Bài này áp ý đó cho một chỗ khó hơn: phụ thuộc cài vào <em>máy chủ CI đang chạy</em>, dùng chung cho mọi đội.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Job của các đội</span><span class="lz-v">Jenkinsfile gọi bước như <code>junit</code>, <code>withCredentials</code></span></div>
<div class="lz-layer"><span class="lz-k">Plugin bạn chọn</span><span class="lz-v">Cung cấp các bước, màn hình, cách đăng nhập</span></div>
<div class="lz-layer"><span class="lz-k">Plugin bị kéo theo</span><span class="lz-v">Thư viện dùng chung giữa các plugin, bạn không chủ động chọn</span></div>
<div class="lz-layer"><span class="lz-k">Jenkins core + Java</span><span class="lz-v">Mỗi plugin đòi một phiên bản core tối thiểu</span></div>
<div class="lz-layer"><span class="lz-k">JENKINS_HOME</span><span class="lz-v">Tệp plugin, cấu hình, bí mật: tất cả cùng một chỗ (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>)</span></div>
</div>

<h3>Địa ngục phụ thuộc: chọn ba, nhận tám</h3>
<p><strong>Phụ thuộc</strong> (dependency) nghĩa là plugin A cần plugin B mới chạy. A khai một <strong>phiên bản tối thiểu</strong> của B. B lại cần C. <strong>Phụ thuộc bắc cầu</strong> (transitive) là những thứ bạn nhận gián tiếp như C.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node.js 4.2 — Semver và lockfile</a>: <code>package.json</code> nói bạn muốn gì, lockfile ghi chính xác cái đã cài. Jenkins khác ở hai điểm: cả controller chỉ có <strong>một</strong> bản của mỗi plugin (npm thì cho nhiều bản lồng nhau), và không có lockfile tự sinh.</p></div>
<p>Để thấy rõ, đây là một đồ thị nhỏ với <strong>tên và phiên bản giả</strong>. Lưu thành <code>jgc-lab/b53/do-thi.json</code> (làm tiếp lab của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; chỉ cần Node):</p>
<pre><code class="language-json">{
  "_ghiChu": "TÊN VÀ PHIÊN BẢN GIẢ — chỉ để học cách phụ thuộc lan ra",
  "plugins": {
    "bao-chat":     { "ban": "5.0", "can": { "http-chung": "3.0", "kho-khoa": "2.0" } },
    "bao-cao-test": { "ban": "1.8", "can": { "bieu-do": "4.0" } },
    "keo-ma":       { "ban": "7.1", "can": { "http-chung": "2.0", "kho-khoa": "2.4" } },
    "http-chung":   { "ban": "3.2", "can": { "json-chung": "1.0" } },
    "kho-khoa":     { "ban": "2.5", "can": {} },
    "bieu-do":      { "ban": "4.3", "can": { "json-chung": "1.1", "giao-dien-chung": "2.0" } },
    "json-chung":   { "ban": "1.4", "can": {} },
    "giao-dien-chung": { "ban": "2.2", "can": {} }
  },
  "toiMuon": ["bao-chat", "bao-cao-test", "keo-ma"]
}</code></pre>
<p>Chương trình <code>jgc-lab/01-do-thi.mjs</code> tìm mọi thứ bị kéo theo, rồi thử phá hai kiểu:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
const { plugins, toiMuon: wanted } = JSON.parse(fs.readFileSync(new URL('./b53/do-thi.json', import.meta.url), 'utf8'));
const parts = (v) =&gt; v.split('.').map(Number);
const older = (a, b) =&gt; { const [x, y] = [parts(a), parts(b)]; return x[0] !== y[0] ? x[0] &lt; y[0] : x[1] &lt; y[1]; };

function closure(roots) {                  // mọi thứ bị kéo theo
  const seen = new Set();
  const visit = (name) =&gt; { if (seen.has(name)) return; seen.add(name); Object.keys(plugins[name].can).forEach(visit); };
  roots.forEach(visit);
  return seen;
}
function failedToLoad(installed) {         // plugin nào không nạp được
  const failed = new Map();
  let changed = true;
  while (changed) {
    changed = false;
    for (const [name, p] of Object.entries(installed)) {
      if (failed.has(name)) continue;
      for (const [dep, min] of Object.entries(p.can)) {
        let why = '';
        if (!installed[dep]) why = &#96;thiếu &#36;{dep}&#96;;
        else if (older(installed[dep].ban, min)) why = &#96;&#36;{dep} &#36;{installed[dep].ban} &lt; &#36;{min}&#96;;
        else if (failed.has(dep)) why = &#96;&#36;{dep} không nạp được&#96;;
        if (why) { failed.set(name, why); changed = true; break; }
      }
    }
  }
  return failed;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — phụ thuộc khai phiên bản TỐI THIỂU');
const all = closure(wanted);
console.log(&#96;bạn chọn &#36;{wanted.length} plugin, thực tế cài &#36;{all.size}: &#36;{[...all].join(', ')}&#96;);
for (const name of all) {
  const users = [...all].filter((n) =&gt; plugins[n].can[name]);
  if (users.length &gt; 1) console.log(&#96;  dùng chung: &#36;{name} &lt;- &#36;{users.join(', ')}&#96;);
}
for (const [title, mutate] of [
  ['A. hạ kho-khoa về 2.1', (c) =&gt; { c['kho-khoa'] = { ban: '2.1', can: {} }; }],
  ['B. xoá json-chung', (c) =&gt; { delete c['json-chung']; }],
]) {
  const copy = Object.fromEntries([...all].map((n) =&gt; [n, plugins[n]]));
  mutate(copy);
  console.log(&#96;&#92;n&#36;{title}:&#96;);
  for (const [name, why] of failedToLoad(copy)) console.log(&#96;  HỎNG &#36;{name.padEnd(13)} vì &#36;{why}&#96;);
}</code></pre>
<p>Chạy <code>node 01-do-thi.mjs</code> (kết quả trên máy soạn):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — phụ thuộc khai phiên bản TỐI THIỂU
bạn chọn 3 plugin, thực tế cài 8: bao-chat, http-chung, json-chung, kho-khoa, bao-cao-test, bieu-do, giao-dien-chung, keo-ma
  dùng chung: http-chung &lt;- bao-chat, keo-ma
  dùng chung: json-chung &lt;- http-chung, bieu-do
  dùng chung: kho-khoa &lt;- bao-chat, keo-ma

A. hạ kho-khoa về 2.1:
  HỎNG keo-ma        vì kho-khoa 2.1 &lt; 2.4

B. xoá json-chung:
  HỎNG http-chung    vì thiếu json-chung
  HỎNG bieu-do       vì thiếu json-chung
  HỎNG keo-ma        vì http-chung không nạp được
  HỎNG bao-chat      vì http-chung không nạp được
  HỎNG bao-cao-test  vì bieu-do không nạp được</div>
<p>Đọc kết quả. Hạ một thư viện dùng chung làm hỏng plugin đòi bản cao hơn. Xoá một thư viện ở đáy làm hỏng cả dây chuyền phía trên, kể cả những plugin không khai trực tiếp tới nó. Tài liệu Jenkins cảnh báo đúng điều này: xoá tệp plugin mà plugin khác đang cần thì controller có thể không khởi động đúng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn nâng một plugin</span><span class="lz-d">Chỉ muốn vá đúng một cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bản mới đòi thư viện mới hơn</span><span class="lz-d">Thư viện dùng chung bị nâng theo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thư viện mới đòi core mới hơn</span><span class="lz-d">Giờ phải nâng cả Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Plugin khác đổi hành vi</span><span class="lz-d">Job của đội bên cạnh đỏ, dù họ không đổi gì.</span></div>
</div>
<p>Ghi nhớ: để lâu không nâng thì một bản vá khẩn cấp có thể kéo theo cả chuỗi bốn bước trên, đúng lúc bạn ít thời gian nhất. Nâng đều đặn từng ít một dễ chịu hơn.</p>

<h3>Biết mình đang cài gì (làm trên Jenkins lab của bạn)</h3>
<p>Việc đầu tiên khi nhận một Jenkins là xuất danh sách plugin kèm phiên bản. Hai cách. Cách một, REST API (giao diện gọi qua HTTP), dùng API token (chuỗi thay mật khẩu) tạo trong trang tài khoản của bạn:</p>
<pre><code class="language-bash">export JENKINS_USER=admin
read -rs JENKINS_TOKEN && export JENKINS_TOKEN
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8080/pluginManager/api/json?tree=plugins[shortName,version,enabled]' &#92;
  | jq -r '.plugins[] | select(.enabled) | "&#92;(.shortName):&#92;(.version)"' &#92;
  | sort > da-cai-that.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> tệp <code>da-cai-that.txt</code> mỗi dòng dạng <code>tên-ngắn:phiên-bản</code>, nhiều dòng hơn số plugin bạn nhớ là đã chọn. Tệp rỗng thường là sai token hoặc thiếu quyền. <strong>Đạt khi:</strong> bạn chỉ được trong tệp một plugin mình chưa từng chủ động cài.</p></div>
<p>Cách hai, <strong>Script Console</strong> (ô chạy Groovy trên controller, chỉ quản trị viên; chạy được mọi thứ nên chỉ dán mã bạn đọc hiểu):</p>
<pre><code class="language-text">Jenkins.instance.pluginManager.plugins.sort { it.shortName }.each { println "&#36;{it.shortName}:&#36;{it.version}" }</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> cùng kiểu danh sách như cách một, gồm cả plugin đang bị tắt. <strong>Đạt khi:</strong> bạn giải thích được vì sao hai danh sách lệch nhau (nếu lệch).</p></div>

<h3>Ít plugin hơn là an toàn hơn: soát cái không ai dùng</h3>
<p><strong>Attack surface</strong> (bề mặt tấn công) là tổng những chỗ kẻ xấu có thể chạm vào. Mỗi plugin thêm màn hình, địa chỉ HTTP và mã. Plugin không ai dùng vẫn được nạp, vẫn có thể có lỗ hổng.</p>
<p>Cách soát đầu tiên là đối chiếu danh sách cài với các bước mà Jenkinsfile gọi. Tạo ba tệp trong <code>b53/</code>. <code>Jenkinsfile</code> của LabFlow bản rút gọn:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options { timestamps() }
  stages {
    stage('Test') {
      steps {
        checkout scm
        sh 'npm ci &amp;&amp; npm test'
        junit 'reports/*.xml'
      }
    }
    stage('Goi') {
      steps {
        sh 'npm pack'
        archiveArtifacts artifacts: '*.tgz'
      }
    }
  }
  post {
    always { cleanWs() }
  }
}</code></pre>
<p><code>b53/da-cai.txt</code> (danh sách giả định của một Jenkins):</p>
<pre><code class="language-text">workflow-durable-task-step
workflow-scm-step
junit
timestamper
ws-cleanup
ansicolor
slack
htmlpublisher
docker-workflow
configuration-as-code
matrix-auth
ssh-slaves</code></pre>
<p><code>b53/buoc-plugin.json</code>, bảng "bước nào do plugin nào cung cấp" (mục <code>dungQuaCauHinh</code> là các plugin dùng qua cấu hình):</p>
<pre><code class="language-json">{
  "buoc": {
    "sh": "workflow-durable-task-step",
    "checkout": "workflow-scm-step",
    "junit": "junit",
    "archiveArtifacts": "(lõi Jenkins)",
    "timestamps": "timestamper",
    "cleanWs": "ws-cleanup",
    "ansiColor": "ansicolor",
    "slackSend": "slack",
    "publishHTML": "htmlpublisher",
    "withCredentials": "credentials-binding"
  },
  "dungQuaCauHinh": ["configuration-as-code", "matrix-auth", "ssh-slaves"]
}</code></pre>
<p>Và <code>jgc-lab/03-it-plugin.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
const read = (f) =&gt; fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const { buoc: stepToPlugin, dungQuaCauHinh: configOnly } = JSON.parse(read('./b53/buoc-plugin.json'));
const jenkinsfile = read('./b53/Jenkinsfile');
const installed = read('./b53/da-cai.txt').split('&#92;n').filter(Boolean);

const used = new Map();                       // plugin -&gt; các bước đang gọi
for (const [step, plugin] of Object.entries(stepToPlugin))
  if (new RegExp(&#96;(^|[&#92;&#92;s{])&#36;{step}([&#92;&#92;s(]|$)&#96;, 'm').test(jenkinsfile)) used.set(plugin, [...(used.get(plugin) ?? []), step]);

console.log('Soát chữ trong 1 Jenkinsfile theo bảng bước -&gt; plugin (không phải Jenkins thật)');
for (const p of installed) {
  if (used.has(p)) console.log(&#96;DÙNG     &#36;{p.padEnd(27)} bước: &#36;{used.get(p).join(', ')}&#96;);
  else if (configOnly.includes(p)) console.log(&#96;CẤU HÌNH &#36;{p.padEnd(27)} không hiện trong Jenkinsfile&#96;);
  else console.log(&#96;HỎI LẠI  &#36;{p.padEnd(27)} không thấy ai gọi&#96;);
}
const missing = [...used.keys()].filter((p) =&gt; !p.startsWith('(') &amp;&amp; !installed.includes(p));
console.log(&#96;gọi mà chưa cài: &#36;{missing.join(', ') || 'không có'}&#96;);</code></pre>
<p>Chạy <code>node 03-it-plugin.mjs</code>:</p>
<div class="out">Soát chữ trong 1 Jenkinsfile theo bảng bước -&gt; plugin (không phải Jenkins thật)
DÙNG     workflow-durable-task-step  bước: sh
DÙNG     workflow-scm-step           bước: checkout
DÙNG     junit                       bước: junit
DÙNG     timestamper                 bước: timestamps
DÙNG     ws-cleanup                  bước: cleanWs
HỎI LẠI  ansicolor                   không thấy ai gọi
HỎI LẠI  slack                       không thấy ai gọi
HỎI LẠI  htmlpublisher               không thấy ai gọi
HỎI LẠI  docker-workflow             không thấy ai gọi
CẤU HÌNH configuration-as-code       không hiện trong Jenkinsfile
CẤU HÌNH matrix-auth                 không hiện trong Jenkinsfile
CẤU HÌNH ssh-slaves                  không hiện trong Jenkinsfile
gọi mà chưa cài: không có</div>
<p>Bốn dòng <code>HỎI LẠI</code> <strong>chưa phải lệnh gỡ</strong>. Chương trình chỉ đọc chữ trong một Jenkinsfile. Nó không thấy Jenkinsfile của repo khác, shared library ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>, job freestyle (job bấm tay) ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a>, hay các plugin làm nền cho cú pháp pipeline. Nó là danh sách câu hỏi để đem đi hỏi các đội.</p>
<table>
<thead><tr><th>Việc làm</th><th>Điều xảy ra (theo trang Managing Plugins)</th><th>Khi nào dùng</th></tr></thead>
<tbody>
<tr><td>Disable (tắt)</td><td>Jenkins vẫn biết đã cài nhưng không khởi động nó; có hiệu lực sau khi khởi động lại</td><td>Thử xem còn ai cần không, bật lại dễ</td></tr>
<tr><td>Uninstall (gỡ)</td><td>Bỏ tệp plugin; <strong>cấu hình nó tạo ra không bị xoá</strong>, lúc khởi động Jenkins báo có dữ liệu không đọc được</td><td>Sau thời gian thử tắt mà không ai kêu</td></tr>
<tr><td>Manage Old Data</td><td>Trang dọn phần cấu hình còn sót</td><td>Khi chắc chắn không cài lại</td></tr>
</tbody>
</table>
<p>Giao diện chỉ cho gỡ plugin mà không plugin nào khác phụ thuộc vào. Muốn gỡ một plugin nằm giữa dây thì gỡ từ ngọn xuống.</p>

<h3>Đọc trang security advisories</h3>
<p><strong>Security advisory</strong> là thông báo chính thức: cái gì hỏng, bản nào dính, sửa ở bản nào. Dự án Jenkins đăng tại <code>jenkins.io/security/advisories</code>, có RSS (nguồn tin tự cập nhật) và danh sách thư <code>jenkinsci-advisories</code>. Jenkins cũng báo ngay trong giao diện cho quản trị viên đang chạy bản bị ảnh hưởng. Đội nên đăng ký thư hoặc RSS, đừng đợi ai tình cờ mở trang quản trị.</p>
<p>Mỗi mục có mã <code>SECURITY-xxxx</code>, thường kèm mã <strong>CVE</strong> (mã số công khai của một lỗ hổng), mức độ và đoạn mô tả. Đọc theo năm câu hỏi:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mình có thành phần đó không?</div><div class="lz-nsub">So tên với danh sách đã xuất, kể cả plugin bị kéo theo.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bản của mình nằm trong khoảng bị ảnh hưởng?</div><div class="lz-nsub">Đọc "up to and including" (tới và gồm cả), và chữ "except" (ngoại trừ).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ tấn công cần quyền gì?</div><div class="lz-nsub">Không cần đăng nhập thì gấp hơn nhiều.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần điều kiện gì mới khai thác được?</div><div class="lz-nsub">Có tính năng phải bật, có quyền phải được cấp.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Có bản sửa hay cách chặn tạm không?</div><div class="lz-nsub">Không có bản sửa thì phải tắt, gỡ hoặc cô lập.</div></div></div>
</div>
<p>Ví dụ đọc thật, advisory ngày 25/11/2026:</p>
<ul>
<li><code>SECURITY-4429</code> (Configuration as Code, High): khoảng dính từ <code>2134.ve13a_2fc90835</code> tới <code>2147.v8a_8d38668c72</code>, <em>trừ</em> <code>2140.2142.v3836c98f1b_30</code>; cần quyền <code>Overall/SystemRead</code>; sửa ở <code>2148.v9d0c041b_a_13c</code>.</li>
<li><code>SECURITY-4075</code> (Gradle, High): chỉ ảnh hưởng controller bật tính năng tự chèn Develocity cho Maven. Đây là câu hỏi số 4.</li>
<li><code>SECURITY-4278</code> (Script Security) và <code>SECURITY-4152</code> (Pipeline: Groovy), đều High: vượt <strong>sandbox</strong> (lồng cát, chế độ giới hạn mã Groovy, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>). <em>Câu hỏi 3:</em> cả hai cần quyền định nghĩa và chạy script/Pipeline trong sandbox. Đừng chỉ đếm tài khoản quản trị: ai sửa được Jenkinsfile mà controller chạy có thể thuộc nhóm này. <em>Câu hỏi 4:</em> riêng 4278 còn cần có một lớp (class) phù hợp trên classpath (nơi Java tìm lớp để nạp), advisory gọi đó là trường hợp hiếm; với 4152, advisory không nêu thêm điều kiện nào kiểu này.</li>
</ul>
<p>Xếp độ gấp từ hai câu đó: cùng mức High, nhưng trên một Jenkins có nhiều người sửa được Jenkinsfile, <code>4152</code> nên đứng trước <code>4278</code> vì ít điều kiện hơn. Đây là cách xếp thứ tự của bài, không phải của advisory; cả hai đã có bản sửa nên vá chung một đợt là gọn nhất.</p>
<p>Còn plugin <strong>không có bản sửa</strong>? Theo trang chính sách, dự án vẫn công bố advisory, nói rõ chưa có bản sửa, gắn cảnh báo trong Jenkins và trên trang plugin; trường hợp đặc biệt nghiêm trọng thì ngừng phát hành plugin đó. Advisory cũ không được viết lại khi sau này có bản sửa, nên "chưa có bản sửa" luôn phải hiểu là "tại ngày công bố".</p>

<h3>Chạy thử từng bước: đối chiếu danh sách với cảnh báo</h3>
<p>Tệp <code>b53/canh-bao.json</code> dưới đây là <strong>bản rút gọn chép tay</strong> từ các advisory ngày 24/01/2024, 28/10/2026, 25/11/2026 và, riêng <code>assembla</code>, từ tệp dữ liệu cảnh báo <code>warnings.json</code> của dự án (đọc ngày 08/12/2026). Nó không đầy đủ và sẽ cũ đi:</p>
<p>Trong tệp có một chữ cần biết trước: <strong>XXE</strong> (XML External Entity) là lỗi khi trình đọc XML bị dụ mở tệp hoặc địa chỉ khác do tệp XML chỉ định. Ví dụ dễ hình dung: bạn đưa cho chương trình một tệp XML trong đó ghi "chỗ này hãy chép nội dung của một tệp trên máy chủ vào", và trình đọc làm theo.</p>
<pre><code class="language-json">[
  { "type": "core", "id": "SECURITY-3314", "message": "đọc tệp tuỳ ý qua CLI (24/01/2024)",
    "lts": { "last": "2.426.2" }, "weekly": { "last": "2.441" }, "fix": "LTS 2.426.3 / weekly 2.442" },
  { "type": "core", "id": "2026-10-28", "message": "advisory lõi 28/10/2026",
    "lts": { "last": "2.580.1" }, "weekly": { "last": "2.587" }, "fix": "LTS 2.580.2 / weekly 2.588" },
  { "type": "plugin", "name": "script-security", "id": "SECURITY-4278", "message": "vượt sandbox",
    "last": "1436.v1082791135e4", "fix": "1436.1438.v3dc5ef7d16f2" },
  { "type": "plugin", "name": "workflow-cps", "id": "SECURITY-4152", "message": "vượt sandbox",
    "last": "4403.v471713a_cea_19", "fix": "4403.4405.va_b_cdb_b_d0b_89f" },
  { "type": "plugin", "name": "configuration-as-code", "id": "SECURITY-4429", "message": "đọc tệp tuỳ ý",
    "first": "2134.ve13a_2fc90835", "last": "2147.v8a_8d38668c72",
    "except": ["2140.2142.v3836c98f1b_30"], "fix": "2148.v9d0c041b_a_13c" },
  { "type": "plugin", "name": "assembla", "id": "SECURITY-3692 (1)", "message": "XXE",
    "allVersions": true, "fix": null }
]</code></pre>
<p>Hai bộ "trước" và "sau". Tệp <code>b53/cu/Dockerfile</code> và <code>b53/cu/plugins.txt</code>:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.1-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2147.v8a_8d38668c72
script-security:1436.v1082791135e4
workflow-cps:4403.v471713a_cea_19
git:5.11.0
assembla:1.4</code></pre>
<p>Tệp <code>b53/moi/Dockerfile</code> và <code>b53/moi/plugins.txt</code>:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2156.v7733a_d4c8366
script-security:1436.1438.v3dc5ef7d16f2
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
git:5.11.0</code></pre>
<p>So phiên bản plugin Jenkins không giống semver: nhiều bản có dạng <code>4403.v471713a_cea_19</code> (số tăng dần, sau đó là mã commit). Tệp <code>b53/phien-ban.mjs</code> so phần số đứng đầu. Đây là cách rút gọn, <strong>không phải</strong> thuật toán đầy đủ của Jenkins:</p>
<pre><code class="language-javascript">// So phiên bản kiểu rút gọn: chỉ lấy các đoạn SỐ đứng đầu (dừng ở đoạn ".v…").
export function compare(a, b) {
  const nums = (v) =&gt; { const out = []; for (const s of v.split('.')) { if (!/^&#92;d+$/.test(s)) break; out.push(Number(s)); } return out; };
  const [x, y] = [nums(a), nums(b)];
  for (let i = 0; i &lt; Math.max(x.length, y.length); i++) {
    const diff = (x[i] ?? 0) - (y[i] ?? 0);
    if (diff !== 0) return Math.sign(diff);
  }
  return 0;
}</code></pre>
<p>Rồi <code>jgc-lab/02-canh-bao.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { compare } from './b53/phien-ban.mjs';
const read = (f) =&gt; fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const warnings = JSON.parse(read('./b53/canh-bao.json'));

// Core: 3 đoạn số = LTS, 2 đoạn = weekly (bản phát hành hằng tuần)
const coreHits = (v) =&gt; warnings.filter((w) =&gt; w.type === 'core'
  &amp;&amp; compare(v, (v.split('.').length === 3 ? w.lts : w.weekly).last) &lt;= 0);
const pluginHits = (name, v) =&gt; warnings.filter((w) =&gt; w.type === 'plugin' &amp;&amp; w.name === name
  &amp;&amp; (w.allVersions || (compare(v, w.last) &lt;= 0 &amp;&amp; (!w.first || compare(v, w.first) &gt;= 0) &amp;&amp; !w.except?.includes(v))));

const dir = process.argv[2] ?? 'cu';
const core = read(&#96;./b53/&#36;{dir}/Dockerfile&#96;).match(/^FROM jenkins&#92;/jenkins:([&#92;d.]+)/m)[1];
const list = read(&#96;./b53/&#36;{dir}/plugins.txt&#96;).split('&#92;n').filter((l) =&gt; l &amp;&amp; !l.startsWith('#')).map((l) =&gt; l.split(':'));

console.log(&#96;MÔ PHỎNG (không phải Jenkins thật) — đối chiếu b53/&#36;{dir} với canh-bao.json&#96;);
let count = 0;
for (const w of coreHits(core)) { count++; console.log(&#96;DÍNH core &#36;{core}: &#36;{w.id} (&#36;{w.message}) -&gt; &#36;{w.fix}&#96;); }
if (!coreHits(core).length) console.log(&#96;ok   core &#36;{core}&#96;);
for (const [name, v] of list) {
  const hits = pluginHits(name, v);
  if (!hits.length) console.log(&#96;ok   &#36;{name} &#36;{v}&#96;);
  for (const w of hits) {
    count++;
    console.log(&#96;DÍNH &#36;{name} &#36;{v}: &#36;{w.id} (&#36;{w.message}) -&gt; &#36;{w.fix ?? 'CHƯA CÓ BẢN SỬA: gỡ plugin'}&#96;);
  }
}
console.log(&#96;tổng cảnh báo: &#36;{count}&#96;);
if (dir === 'cu') {
  console.log('&#92;nnhiều bản core, cùng một danh sách cảnh báo:');
  for (const v of ['2.426.2', '2.426.3', '2.440.1', '2.441', '2.442', '2.580.1', '2.580.3'])
    console.log(&#96;  &#36;{v.padEnd(8)} &#36;{coreHits(v).map((w) =&gt; w.id).join(' + ') || 'không dính mục nào trong tệp'}&#96;);
}
process.exitCode = count ? 1 : 0;   // mã khác 0 để chặn được trong pipeline</code></pre>
<p>Chạy <code>node 02-canh-bao.mjs cu</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đối chiếu b53/cu với canh-bao.json
DÍNH core 2.580.1: 2026-10-28 (advisory lõi 28/10/2026) -&gt; LTS 2.580.2 / weekly 2.588
DÍNH configuration-as-code 2147.v8a_8d38668c72: SECURITY-4429 (đọc tệp tuỳ ý) -&gt; 2148.v9d0c041b_a_13c
DÍNH script-security 1436.v1082791135e4: SECURITY-4278 (vượt sandbox) -&gt; 1436.1438.v3dc5ef7d16f2
DÍNH workflow-cps 4403.v471713a_cea_19: SECURITY-4152 (vượt sandbox) -&gt; 4403.4405.va_b_cdb_b_d0b_89f
ok   git 5.11.0
DÍNH assembla 1.4: SECURITY-3692 (1) (XXE) -&gt; CHƯA CÓ BẢN SỬA: gỡ plugin
tổng cảnh báo: 5

nhiều bản core, cùng một danh sách cảnh báo:
  2.426.2  SECURITY-3314 + 2026-10-28
  2.426.3  2026-10-28
  2.440.1  2026-10-28
  2.441    SECURITY-3314 + 2026-10-28
  2.442    2026-10-28
  2.580.1  2026-10-28
  2.580.3  không dính mục nào trong tệp</div>
<p>Chạy <code>node 02-canh-bao.mjs moi; echo "mã thoát: &#36;?"</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đối chiếu b53/moi với canh-bao.json
ok   core 2.580.3
ok   configuration-as-code 2156.v7733a_d4c8366
ok   script-security 1436.1438.v3dc5ef7d16f2
ok   workflow-cps 4403.4405.va_b_cdb_b_d0b_89f
ok   git 5.11.0
tổng cảnh báo: 0
mã thoát: 0</div>
<p>Ba điều đáng nhớ. Một: <strong>LTS</strong> (Long-Term Support, nhánh hỗ trợ dài) và weekly (hằng tuần) có hai khoảng phiên bản khác nhau, đọc nhầm cột là kết luận sai. Hai: <code>2.426.3</code> đã hết lỗi năm 2024 nhưng vẫn dính advisory năm 2026; "đã vá" chỉ đúng tới ngày có thông báo mới. Ba: "0 cảnh báo" ở đây chỉ có nghĩa là không khớp mục nào <em>trong tệp rút gọn</em>.</p>

<h3>CVE-2024-23897: một dấu @ đọc được tệp trên controller</h3>
<p>Sự cố có thật. Advisory ngày <strong>24/01/2024</strong>, mục <code>SECURITY-3314</code>, mức <strong>Critical</strong> (nghiêm trọng nhất). Jenkins có <strong>CLI</strong> (giao diện dòng lệnh) tích hợp. CLI dùng thư viện <code>args4j</code> để tách tham số. Thư viện này có tính năng <code>expandAtFiles</code>: tham số dạng <code>@đường-dẫn</code> bị thay bằng nội dung tệp đó. Tính năng bật sẵn, và Jenkins không tắt nó.</p>
<table>
<thead><tr><th>Điểm</th><th>Theo advisory</th></tr></thead>
<tbody>
<tr><td>Bản dính</td><td>Weekly tới 2.441; LTS tới 2.426.2</td></tr>
<tr><td>Bản sửa</td><td>Weekly 2.442; LTS 2.426.3 hoặc 2.440.1</td></tr>
<tr><td>Có quyền Overall/Read</td><td>Đọc được <em>toàn bộ</em> tệp</td></tr>
<tr><td>Không có quyền đó</td><td>Vẫn đọc được vài dòng đầu</td></tr>
<tr><td>Hệ quả được liệt kê</td><td>Có nhiều đường dẫn tới chạy mã từ xa; giải mã bí mật đã lưu; xoá job…</td></tr>
<tr><td>Chặn tạm</td><td>Tắt truy cập CLI, chỉ là giải pháp ngắn hạn</td></tr>
</tbody>
</table>
<p>Vì sao đọc tệp lại đáng sợ đến vậy? Vì <code>JENKINS_HOME</code> chứa cả khoá để giải mã credential. Đọc được khoá thì mã hoá không còn che được gì.</p>
<p>Chương trình sau <strong>chỉ mô phỏng cơ chế</strong> trên một tệp giả nó tự tạo rồi tự xoá. Lưu thành <code>jgc-lab/04-at-file.mjs</code>:</p>
<pre><code class="language-javascript">// Mô phỏng CƠ CHẾ của CVE-2024-23897 trên một tệp giả do chính chương trình tạo.
import fs from 'node:fs';
const dir = new URL('./tmp-gia/', import.meta.url);
const file = new URL('bi-mat-gia.txt', dir);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(file, 'DB_PASSWORD=gia-khong-phai-that&#92;nSIGNING_KEY=cung-la-gia&#92;n');

// Bộ tách tham số: nếu bật, "@duong-dan" bị thay bằng TỪNG DÒNG của tệp đó.
const parseArgs = (argv, expandAtFiles) =&gt; argv.flatMap((a) =&gt;
  expandAtFiles &amp;&amp; a.startsWith('@') ? fs.readFileSync(a.slice(1), 'utf8').split('&#92;n').filter(Boolean) : [a]);
// Một lệnh bình thường: nhận tên agent, tên lạ thì báo lỗi kèm đúng tên đó.
const connectNode = (names) =&gt; names.map((n) =&gt; (n === 'agent1' ? 'agent1: đã nối' : &#96;lỗi: không có agent tên "&#36;{n}"&#96;));

try {
  console.log('MÔ PHỎNG (không phải Jenkins/args4j thật) — theo advisory 24/01/2024');
  const argv = ['@' + file.pathname];
  console.log('&#92;nngười gửi gõ: connect-node @&lt;đường-dẫn-tệp-trên-máy-chủ&gt;');
  console.log('&#92;n[trước bản sửa: mở @tệp]');
  connectNode(parseArgs(argv, true)).forEach((l) =&gt; console.log('  ' + l));
  console.log('&#92;n[sau bản sửa: tắt tính năng đó]');
  connectNode(parseArgs(argv, false)).forEach((l) =&gt; console.log('  ' + l.replace(file.pathname, '&lt;đường-dẫn-tệp&gt;')));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 04-at-file.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/args4j thật) — theo advisory 24/01/2024

người gửi gõ: connect-node @&lt;đường-dẫn-tệp-trên-máy-chủ&gt;

[trước bản sửa: mở @tệp]
  lỗi: không có agent tên "DB_PASSWORD=gia-khong-phai-that"
  lỗi: không có agent tên "SIGNING_KEY=cung-la-gia"

[sau bản sửa: tắt tính năng đó]
  lỗi: không có agent tên "@&lt;đường-dẫn-tệp&gt;"</div>
<p>Lệnh <code>connect-node</code> trong mô phỏng không làm gì sai cả: nó chỉ lặp lại tên bạn đưa trong thông báo lỗi. Lỗi nằm ở tầng tách tham số phía trước. Mô phỏng bỏ qua: phân quyền, bảng mã ký tự, giao thức CLI thật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Gửi tham số @tệp</span><span class="lz-d">Qua CLI tới controller.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">args4j mở tệp</span><span class="lz-d">Mở trên máy controller, bằng quyền của Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nội dung thành tham số</span><span class="lz-d">Lệnh tưởng người dùng gõ các dòng đó.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Thông báo lỗi dội lại</span><span class="lz-d">Nội dung tệp quay về người gửi.</span></div>
</div>
<p>Bạn không cần (và không được) thử khai thác trên máy người khác. Việc của người vận hành là: biết bản mình đang chạy, nâng cấp, và giới hạn ai chạm tới được controller. Kiểm phiên bản lab:</p>
<pre><code class="language-bash">curl -sI http://127.0.0.1:8080/login | grep -i '^x-jenkins:'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> một dòng tiêu đề HTTP ghi phiên bản core. <strong>Đạt khi:</strong> số đó khớp với tag ảnh trong Compose và bạn nói được nó nằm trong hay ngoài khoảng dính của hai mục <code>core</code> trong <code>canh-bao.json</code>.</p></div>
<p>Nếu gặp một controller cũ chưa nâng được ngay, advisory trỏ tới kho <code>jenkinsci-cert/SECURITY-3314-3315</code>: gỡ địa chỉ CLI qua HTTP bằng script (làm lại sau mỗi lần khởi động, trừ khi đặt thành script khởi động) <em>và</em> đặt cổng SSH của Jenkins thành Disable. Hai cửa, đóng một cửa là chưa đủ.</p>

<h3>Ảnh Docker, volume và cái bẫy "đã sửa plugins.txt rồi mà"</h3>
<p>Công cụ <code>jenkins-plugin-cli</code> trong ảnh chính thức cài plugin theo <code>plugins.txt</code>. README của nó nói: mặc định <code>--latest</code> là <code>true</code>, nên bản ghim vẫn có thể không được giữ đúng khi có bản mới hơn; muốn chỉ dùng bản đã ghim thì truyền <code>--latest=false</code>. Nhưng <code>false</code> cũng có nghĩa: phụ thuộc bạn <strong>không</strong> khai sẽ được tải ở <strong>phiên bản tối thiểu được yêu cầu</strong>. Bản tối thiểu có thể cũ và đang bị cảnh báo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "plugins.txt của em sạch, vậy Jenkins sạch".</strong> Tệp chỉ liệt kê cái bạn chọn thì mới soát được một phần. Hãy đối chiếu <em>danh sách hiệu lực</em> (gồm cả phụ thuộc bắc cầu), rồi ghim luôn những phụ thuộc cần giữ vào tệp. Đó là cách làm gần nhất với lockfile.</p></div>
<p>Chương trình <code>02-canh-bao.mjs</code> ở trên chỉ để bạn hiểu <em>cách đối chiếu</em>; tệp cảnh báo chép tay của nó sẽ cũ. Làm thật thì để công cụ đối chiếu. Theo README, <code>jenkins-plugin-cli</code> mặc định báo cảnh báo bảo mật cho các plugin <strong>bạn khai</strong> (cờ <code>--hide-security-warnings</code> dùng để ẩn đi, nên đừng thêm cờ đó), và <code>--view-all-security-warnings</code> hiện mọi plugin đang có cảnh báo. Danh sách sau dài, và không phải mục nào cũng liên quan tới bạn: hãy dò nó với danh sách hiệu lực để không sót phụ thuộc bắc cầu. Công cụ không thay việc đọc advisory: câu hỏi 3 và 4 vẫn do bạn trả lời.</p>
<pre><code class="language-bash">cd jgc-lab/b53
docker run --rm -v "&#36;PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  jenkins-plugin-cli --latest=false --no-download --list --plugin-file /work/plugins.txt
docker run --rm -v "&#36;PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  jenkins-plugin-cli --latest=false --no-download --available-updates --plugin-file /work/plugins.txt
docker run --rm -v "&#36;PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  jenkins-plugin-cli --latest=false --no-download --view-all-security-warnings --plugin-file /work/plugins.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> lệnh đầu in các nhóm plugin, trong đó nhóm hiệu lực dài hơn bốn dòng bạn khai; lệnh thứ hai cho biết plugin nào đã có bản mới hơn; lệnh thứ ba liệt kê các plugin có cảnh báo bảo mật. Đọc cả phần cảnh báo về plugin bạn khai mà công cụ tự báo. <strong>Đạt khi:</strong> bạn tìm được ít nhất một phụ thuộc không có trong <code>plugins.txt</code>.</p></div>
<p>Bẫy thứ hai nằm ở volume. Ảnh để plugin trong <code>/usr/share/jenkins/ref</code>; lúc khởi động mới chép sang <code>JENKINS_HOME</code>. Theo README của <code>jenkinsci/docker</code>: plugin được nâng nếu chưa từng nâng bằng tay <em>và</em> bản trong ảnh mới hơn; đặt <code>PLUGINS_FORCE_UPGRADE=true</code> để ép nâng cả bản từng nâng tay. Việc chép này chỉ thêm và nâng, <strong>không gỡ</strong>. Lưu <code>jgc-lab/05-volume.mjs</code>:</p>
<pre><code class="language-javascript">// Mô phỏng việc ảnh jenkins/jenkins chép plugin từ /usr/share/jenkins/ref vào volume.
import { compare } from './b53/phien-ban.mjs';
const image = { git: '5.11.0', 'script-security': '1436.1438.v3dc5ef7d16f2', 'workflow-cps': '4403.4405.va_b_cdb_b_d0b_89f', junit: '2.0' };
const volume = {                       // trạng thái cũ trên đĩa (junit 2.0 là số giả)
  git: { version: '5.11.0', manual: false },
  'script-security': { version: '1436.v1082791135e4', manual: false },
  'workflow-cps': { version: '4403.v471713a_cea_19', manual: true },
  assembla: { version: '1.4', manual: false },
};
function startup(force) {
  const lines = [];
  for (const name of new Set([...Object.keys(volume), ...Object.keys(image)])) {
    const old = volume[name]; const next = image[name];
    let action;
    if (!old) action = &#96;chép mới &#36;{next}&#96;;
    else if (!next) action = &#96;Ở LẠI &#36;{old.version} (ảnh không còn khai, nhưng volume vẫn giữ)&#96;;
    else if (compare(next, old.version) &lt;= 0) action = &#96;giữ &#36;{old.version}&#96;;
    else if (old.manual &amp;&amp; !force) action = &#96;Ở LẠI &#36;{old.version} (từng nâng bằng tay)&#96;;
    else action = &#96;nâng &#36;{old.version} -&gt; &#36;{next}&#96;;
    lines.push(&#96;  &#36;{name.padEnd(16)} &#36;{action}&#96;);
  }
  return lines.join('&#92;n');
}
console.log('MÔ PHỎNG (không chạy Docker) — quy tắc theo README jenkinsci/docker');
console.log('mặc định:&#92;n' + startup(false));
console.log('&#92;nPLUGINS_FORCE_UPGRADE=true:&#92;n' + startup(true));</code></pre>
<p>Chạy <code>node 05-volume.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không chạy Docker) — quy tắc theo README jenkinsci/docker
mặc định:
  git              giữ 5.11.0
  script-security  nâng 1436.v1082791135e4 -&gt; 1436.1438.v3dc5ef7d16f2
  workflow-cps     Ở LẠI 4403.v471713a_cea_19 (từng nâng bằng tay)
  assembla         Ở LẠI 1.4 (ảnh không còn khai, nhưng volume vẫn giữ)
  junit            chép mới 2.0

PLUGINS_FORCE_UPGRADE=true:
  git              giữ 5.11.0
  script-security  nâng 1436.v1082791135e4 -&gt; 1436.1438.v3dc5ef7d16f2
  workflow-cps     nâng 4403.v471713a_cea_19 -&gt; 4403.4405.va_b_cdb_b_d0b_89f
  assembla         Ở LẠI 1.4 (ảnh không còn khai, nhưng volume vẫn giữ)
  junit            chép mới 2.0</div>
<p><code>assembla</code> không còn trong ảnh mới nhưng vẫn nằm trong volume, và vẫn được nạp. Cách mặc định để nó biến mất: <strong>gỡ trên giao diện rồi khởi động lại controller</strong>. Mô phỏng coi mọi plugin đã có tệp đánh dấu (tệp nhỏ ghi "bản này do ảnh đặt vào"). README còn nói riêng về plugin không có tệp đánh dấu: mặc định giữ nguyên, trừ khi đặt <code>TRY_UPGRADE_IF_NO_MARKER=true</code>.</p>
<div class="callout danger"><p><strong>Đừng "làm lại cho sạch" bằng volume mới trên controller đang dùng.</strong> Dựng controller với volume trống từ JCasC (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>) đúng là không còn plugin thừa, nhưng cũng <strong>mất lịch sử build, các khoá trong <code>secrets/</code>, và mọi job hay credential không khai trong JCasC/Job DSL</strong>. Lệnh <code>docker compose down -v</code> xoá volume ngay. Chỉ làm khi đã sao lưu <code>JENKINS_HOME</code> và biết chắc cái gì dựng lại được.</p></div>

<h3>Nâng cấp plugin có kế hoạch</h3>
<p>Tách hai loại việc. <strong>Vá khẩn</strong>: có advisory khớp với mình, làm sớm, đổi ít nhất có thể. <strong>Nâng định kỳ</strong>: theo lịch, để khoảng cách không phình. Dự án Jenkins ra baseline (bản gốc) LTS mới khoảng 12 tuần một lần, mỗi baseline có các bản nhỏ theo chu kỳ 4 tuần: đội có thể bám nhịp này.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc</span><span class="lz-d">Advisory, changelog LTS và LTS upgrade guide.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sao lưu</span><span class="lz-d">JENKINS_HOME và ghi lại danh sách plugin hiện tại.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Thử trên bản sao</span><span class="lz-d">Ảnh mới + bản chép volume, không cho build chạy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chạy job mẫu</span><span class="lz-d">Vài pipeline đại diện, trên agent thử.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Lên lịch và nâng thật</span><span class="lz-d">Prepare for Shutdown để build đang chạy xong đã.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Kiểm và quyết</span><span class="lz-d">Đạt thì đóng việc; không đạt thì quay về ảnh và bản sao lưu cũ.</span></div>
</div>
<p>Phiếu nâng cấp nên ghi: lý do (mã advisory), danh sách đổi (diff của <code>plugins.txt</code>), người duyệt, giờ làm, giờ khởi động lại, ai thử, tiêu chí đạt, cách quay lui. Trình quản lý plugin trên giao diện chỉ cài bản mới nhất; <code>jenkins-plugin-cli</code> ghim được bản cũ hơn (bộ <code>cu</code> với <code>assembla:1.4</code> ở trên là kiểu ghim đó), nhưng hạ từng plugin vẫn không phải đường lùi chắc chắn. Lý do: việc đó không bảo đảm cả bộ phụ thuộc và dữ liệu cấu hình quay về cùng, nên <strong>đừng coi đó là đường lùi</strong>; đường lùi chắc là ảnh cũ cùng bản sao lưu volume.</p>
<p><strong>Cài xong chưa phải là đang chạy.</strong> Cài hay nâng plugin thường chỉ có hiệu lực sau khi khởi động lại controller: tệp plugin mới đã nằm trên đĩa nhưng bản cũ vẫn chạy trong bộ nhớ cho tới lúc đó. Ví dụ: bạn bấm nâng <code>script-security</code> lúc 10 giờ, hẹn khởi động lại lúc 18 giờ, thì suốt tám tiếng đó lỗ hổng vẫn còn. Vì vậy phiếu nâng cấp phải ghi cả <strong>giờ khởi động lại</strong>, và <strong>kiểm phiên bản sau khi khởi động lại</strong> rồi mới đóng phiếu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lúc cài</span><span class="lz-t">Tệp mới trên đĩa</span><span class="lz-d">Bản cũ vẫn đang chạy.</span></div>
<div class="lz-step"><span class="lz-k">Khởi động lại</span><span class="lz-t">Nạp bản mới</span><span class="lz-d">Jenkins gián đoạn một lúc, cần báo trước.</span></div>
<div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Kiểm phiên bản</span><span class="lz-d">Đúng bản mong đợi thì mới coi là đã vá.</span></div>
</div>
<p>Trước khi dựng bản sao, nhớ một điều từ mục volume. Ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a> bạn cài plugin bằng nút "Install suggested plugins", nên các plugin đó <strong>không có tệp đánh dấu của ảnh</strong> và mặc định được giữ nguyên. Chép volume rồi đổi ảnh thôi thì bản sao có thể không hề chạy bản mới trong <code>moi/plugins.txt</code>: bạn "diễn tập đạt" mà chưa thử gì cả.</p>
<table>
<thead><tr><th>Plugin trong volume (ảnh có bản mới hơn)</th><th>Mặc định</th><th>Với hai biến bên dưới</th></tr></thead>
<tbody>
<tr><td>Không có tệp đánh dấu (ví dụ cài bằng trình hướng dẫn ban đầu)</td><td>Giữ bản cũ</td><td>Nâng, nhờ <code>TRY_UPGRADE_IF_NO_MARKER=true</code></td></tr>
<tr><td>Có đánh dấu, nhưng sau đó đã nâng tay</td><td>Giữ bản đang có</td><td>Nâng, nhờ <code>PLUGINS_FORCE_UPGRADE=true</code></td></tr>
<tr><td>Có đánh dấu, chưa nâng tay</td><td>Nâng</td><td>Nâng</td></tr>
</tbody>
</table>
<p>Vì vậy script đặt cả hai biến cho bản sao. <strong>Nâng thật cũng phải dùng đúng thiết lập đó</strong>, nếu không thì kết quả thật khác kết quả đã thử. Với lab dùng Compose, thêm vào dịch vụ <code>jenkins</code> (cùng lúc đổi sang ảnh mới):</p>
<pre><code class="language-yaml">    environment:
      TRY_UPGRADE_IF_NO_MARKER: "true"
      PLUGINS_FORCE_UPGRADE: "true"</code></pre>
<p>Hai biến này không hạ bản nào: plugin trong volume đang mới hơn ảnh vẫn được giữ. Script dựng bản sao thử, <code>b53/thu-nang-cap.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dựng một BẢN SAO của Jenkins lab với ảnh mới, ở cổng 8082. Chạy trong jgc-lab/b53.
set -euo pipefail

SRC_VOL=jgc-lab_jenkins_home
TEST_VOL=jgc-thu_home
TEST_IMAGE=jgc-jenkins:thu
COMPOSE=../lab/compose.yaml

docker build -t "$TEST_IMAGE" ./moi

# Dừng bản gốc để bản chép không dở dang; thoát kiểu gì cũng bật lại
docker compose -f "$COMPOSE" stop jenkins
trap 'docker compose -f "$COMPOSE" start jenkins' EXIT

docker volume create "$TEST_VOL"
docker run --rm --user root -v "$SRC_VOL:/src:ro" -v "$TEST_VOL:/dst" &#92;
  --entrypoint bash "$TEST_IMAGE" -c '
    cp -a /src/. /dst/
    mkdir -p /dst/init.groovy.d
    echo "jenkins.model.Jenkins.get().doQuietDown()" &gt; /dst/init.groovy.d/no-build.groovy
    chown -R jenkins:jenkins /dst/init.groovy.d
  '

# Hai biến -e: cho nâng cả plugin không có tệp đánh dấu và plugin đã nâng tay.
# Nâng thật cũng phải dùng đúng hai biến này, nếu không là khác với lúc diễn tập.
docker run -d --name jenkins-thu -p 127.0.0.1:8082:8080 &#92;
  -e TRY_UPGRADE_IF_NO_MARKER=true -e PLUGINS_FORCE_UPGRADE=true &#92;
  -v "$TEST_VOL:/var/jenkins_home" "$TEST_IMAGE"</code></pre>
<p>Script đã qua kiểm trên máy soạn (chỉ kiểm cú pháp, không chạy Docker):</p>
<div class="out">shellcheck b53/thu-nang-cap.sh: sạch
bash -n: cú pháp đúng</div>
<pre><code class="language-bash">cd jgc-lab/b53
bash thu-nang-cap.sh
docker logs -f jenkins-thu
<span class="tok-comment"># xong thì dọn: bản sao chứa bí mật thật</span>
docker rm -f jenkins-thu && docker volume rm jgc-thu_home</code></pre>
<p>Trước khi dọn, so phiên bản trên bản sao với bản ghim (dùng lại <code>JENKINS_USER</code>, <code>JENKINS_TOKEN</code> ở trên; chạy trong <code>b53/</code>):</p>
<pre><code class="language-bash">curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8082/pluginManager/api/json?tree=plugins[shortName,version]' &#92;
  | jq -r '.plugins[] | "&#92;(.shortName):&#92;(.version)"' &#92;
  | grep -E '^(configuration-as-code|script-security|workflow-cps|git):'
cat moi/plugins.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> Jenkins lab tắt một lúc rồi bật lại; bản sao mở ở <code>127.0.0.1:8082</code>, đăng nhập bằng tài khoản cũ, giao diện báo Jenkins đang chuẩn bị tắt (nên không nhận build). Log không có dòng báo plugin nào nạp hỏng. Nếu không thấy trạng thái chuẩn bị tắt, dừng bản sao ngay. Lưu ý: <code>assembla</code> nếu có trong volume thì vẫn còn trong bản chép, vì hai biến trên chỉ nâng chứ không gỡ. <strong>Đạt khi:</strong> trên bản sao, phiên bản của mỗi plugin khai trong <code>moi/plugins.txt</code> <strong>không thấp hơn</strong> bản ghim ở đó.</p></div>
<div class="callout danger"><p><strong>Bản sao của production không phải đồ chơi.</strong> Nó mang theo credential thật, cấu hình agent thật, job có lịch chạy. Nếu không chặn, "bản thử" có thể tự deploy. Trạng thái chuẩn bị tắt chỉ chặn build mới; build đang dở lúc bạn chép có thể được chạy tiếp, nên chỉ chép khi không còn build nào chạy. Script trên cũng <strong>chưa</strong> chặn mạng đi ra: với bản sao production phải tự cô lập mạng, chỉ cho ít người vào, xoá khi xong. Cách sao lưu và nâng cấp cả controller học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>.</p></div>
<p>Một bài học từ chính cuongthai.com (18/08/2026): ảnh backend build xanh, đẩy xanh, rồi container khởi động lại liên tục và API chết khoảng bảy phút. Với Jenkins cũng vậy: <strong>dựng được ảnh mới không có nghĩa là Jenkins khởi động được</strong>. Phải bật nó lên và nhìn.</p>

<h3>Góc kẻ xấu: họ nhìn vào đâu</h3>
<ul>
<li><strong>Controller phơi ra Internet và chậm vá.</strong> Advisory là công khai, nên ai cũng biết bản nào dính. Phòng: đặt sau VPN hoặc lớp xác thực, vá theo lịch.</li>
<li><strong>Quyền "chỉ xem" cấp rộng rãi.</strong> Nhiều lỗ hổng chỉ cần <code>Overall/Read</code> hoặc <code>SystemRead</code>. Phòng: bớt người có quyền, phân quyền ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>.</li>
<li><strong>Cài plugin lạ để "tiện một chút".</strong> Mã đó chạy trong controller. Phòng: chỉ người của đội nền tảng được cài; xem trang plugin có cảnh báo, có bị đánh dấu <code>deprecated</code> (ngừng khuyến khích dùng) hay <code>adopt-this-plugin</code> (đang cần người bảo trì).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>plugins.txt</code> và Dockerfile của Jenkins nằm trong Git; thêm plugin là một merge request, ghi lý do và ai dùng.</li>
<li>Nút cài plugin trên giao diện production coi như không dùng; ít người có quyền <code>Administer</code>.</li>
<li>Có người trực nhận thư/RSS advisory; mỗi mục khớp thì mở phiếu có hạn xử lý theo mức độ.</li>
<li>Định kỳ soát plugin không dùng; thử tắt trước khi gỡ.</li>
<li>Nâng cấp thử trên staging (môi trường tập dượt) rồi mới lên production, trong khung giờ đã báo.</li>
<li>Dự án outsourcing: controller thường của khách hàng. Intern <strong>không tự bấm cập nhật</strong>; việc của bạn là lập bảng "plugin, bản đang chạy, advisory, bản sửa, ảnh hưởng" để người có quyền quyết.</li>
</ul>

<h3>cuongthai.com có cần cái này không?</h3>
<p>cuongthai.com không chạy Jenkins: GitHub Actions chỉ chạy lint/typecheck, ảnh build ở máy nhà, deploy bằng script chạy tay. Không có controller thì không có plugin Jenkins nào để vá. Đó là một lợi thế thật. Việc tương tự ở đó là giữ gói npm và ảnh nền cập nhật. Dựng Jenkins chỉ đáng khi dự án hoặc khách hàng đòi, và khi có người nhận việc vá nó đều đặn; thêm một dịch vụ lên cùng VPS mà không ai chăm là thêm một cửa để mở.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Plugin Jenkins là gì, vì sao không nên cài thật nhiều?"</strong> Trả lời mẫu: "Là phần mở rộng nạp vào controller, cung cấp bước pipeline và tích hợp. Mỗi plugin kéo theo phụ thuộc, thêm bề mặt tấn công và thêm việc khi nâng cấp." Đào sâu: "Vì sao lỗi plugin nguy hiểm hơn lỗi trong một job?" — nó chạy trong controller, nơi giữ mọi bí mật. Lỗi hay gặp: trả lời "vì tốn đĩa".</p>
<p><strong>2 (fresher). "CVE-2024-23897 là gì?"</strong> Trả lời mẫu: "Đọc tệp tuỳ ý trên controller qua CLI, do args4j thay <code>@tệp</code> bằng nội dung tệp; advisory 24/01/2024, mức Critical, sửa ở 2.442 và LTS 2.426.3." Đào sâu: "Chưa nâng được ngay thì sao?" — tắt CLI qua HTTP và SSH tạm thời, hạn chế mạng, lên lịch nâng. Lỗi hay gặp: nói "chỉ đọc được tệp nên không sao".</p>
<p><strong>3 (1–2 năm). "Bạn nâng cấp plugin trên một Jenkins dùng chung thế nào?"</strong> Trả lời mẫu: "Đọc advisory và changelog, sao lưu, thử trên bản sao không cho build, chạy job đại diện, báo giờ, nâng, khởi động lại, kiểm, có đường lùi bằng ảnh và bản sao lưu." Đào sâu: "Vì sao không lùi bằng cách hạ từng plugin?" — bộ phụ thuộc phải khớp nhau, và plugin mới có thể đã đổi dữ liệu cấu hình mà bản cũ không đọc được. Lỗi hay gặp: "bấm update all rồi xem".</p>
<p><strong>4 (3+ năm). "Mười đội dùng một Jenkins, plugin xung đột. Bạn làm gì?"</strong> Trả lời mẫu: "Chuẩn hoá một bộ plugin tối thiểu trong mã, quy trình xin thêm plugin, logic riêng đẩy vào container agent và script thay vì plugin; đội có nhu cầu khác hẳn thì tách controller." Đào sâu: "Tách controller tốn gì?" — nhân việc vá, sao lưu, phân quyền. Lỗi hay gặp: coi tách là miễn phí.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo các tệp trong <code>jgc-lab/b53/</code> như trong bài, chạy <code>node 02-canh-bao.mjs cu</code> rồi <code>echo &#36;?</code>.</li>
<li>Trong <code>b53/cu/plugins.txt</code>, đổi bản <code>configuration-as-code</code> thành <code>2140.2142.v3836c98f1b_30</code>, chạy lại. Giải thích vì sao dòng đó chuyển sang <code>ok</code>.</li>
<li>Thêm <code>slackSend 'xong'</code> vào <code>b53/Jenkinsfile</code> ở một dòng riêng trong <code>always</code>, chạy <code>node 03-it-plugin.mjs</code> và xem dòng <code>slack</code> đổi thế nào.</li>
<li>Mở trang advisories, chọn advisory mới nhất, trả lời năm câu hỏi cho một mục.</li>
<li>Viết phiếu nâng cấp nửa trang cho bộ <code>cu</code> → <code>moi</code>, nói rõ <code>assembla</code> được xử lý thế nào trên volume cũ, hai biến môi trường nào được đặt, giờ khởi động lại và cách kiểm phiên bản sau đó.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>tổng cảnh báo: 5</code> và mã thoát 1; sau bước 2 còn 4; bước 3 dòng <code>slack</code> chuyển thành <code>DÙNG</code>; phiếu có đường lùi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Plugin (phần mở rộng)</span><span class="v">Mã cài thêm, nạp vào controller Jenkins.</span></div>
<div class="kv"><span class="k">Transitive dependency (phụ thuộc bắc cầu)</span><span class="v">Thứ được kéo theo qua một phụ thuộc khác.</span></div>
<div class="kv"><span class="k">Security advisory (thông báo bảo mật)</span><span class="v">Văn bản chính thức nêu bản dính, bản sửa, cách chặn tạm.</span></div>
<div class="kv"><span class="k">CVE (mã lỗ hổng công khai)</span><span class="v">Số định danh dùng chung để nói về một lỗ hổng.</span></div>
<div class="kv"><span class="k">LTS (nhánh hỗ trợ dài)</span><span class="v">Dòng phát hành ổn định của Jenkins, dùng cho production.</span></div>
<div class="kv"><span class="k">Workaround (cách chặn tạm)</span><span class="v">Giảm rủi ro khi chưa nâng được, không thay bản sửa.</span></div>
<div class="kv"><span class="k">Attack surface (bề mặt tấn công)</span><span class="v">Tổng những chỗ kẻ xấu có thể chạm vào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Plugin chạy trong controller và dùng chung cho mọi job, nên cài ít nhất có thể.</li>
<li>Phụ thuộc khai phiên bản tối thiểu; nâng hay xoá một thư viện có thể lan ra nhiều plugin.</li>
<li>Đọc advisory bằng năm câu hỏi: có không, bản nào, quyền gì, điều kiện gì, sửa hay chặn thế nào.</li>
<li>CVE-2024-23897 (24/01/2024) cho đọc tệp trên controller qua CLI; nâng core là cách sửa, tắt CLI chỉ là tạm.</li>
<li><code>--latest=false</code> có thể kéo phụ thuộc cũ, và sửa ảnh không gỡ plugin trong volume.</li>
<li>Nâng cấp là một kế hoạch: đọc, sao lưu, thử trên bản sao đã chặn build, nâng, khởi động lại, kiểm phiên bản, sẵn đường lùi.</li>
</ul>
<p>Bài tiếp: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a> (thông báo và giao diện). Đọc thêm: <a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">npm audit và đọc cảnh báo bảo mật</a>.</p>

<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisories</span><span class="lc-sub">Danh sách mọi cảnh báo, có RSS. Đọc định kỳ.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Advisory 24/01/2024 (CVE-2024-23897)</span><span class="lc-sub">Nguyên văn lỗ hổng CLI: bản dính, bản sửa, cách chặn tạm.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2026-11-25/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Advisory 25/11/2026</span><span class="lc-sub">Tập đọc khoảng phiên bản, ngoại lệ và điều kiện khai thác.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Managing Plugins</span><span class="lc-sub">Cài, cập nhật, tắt, gỡ và dữ liệu còn sót.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/plugin-installation-manager-tool" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">plugin-installation-manager-tool</span><span class="lc-sub">Mọi tuỳ chọn của jenkins-plugin-cli.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">jenkinsci/docker</span><span class="lc-sub">Cách ảnh chính thức chép và nâng plugin trong volume.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/upgrading/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading Jenkins</span><span class="lc-sub">Việc cần làm trước và sau khi nâng cấp.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Notifications, the UI and its successors: email/chat notifications, build history, Blue Ocean status, replay and restart from stage|||5.4 — Thông báo và giao diện: báo email/chat, lịch sử build, tình trạng Blue Ocean, replay và chạy lại từ một stage",
      slug: "jgc-5-4-thong-bao-giao-dien",
      type: "LESSON",
      isFreePreview: true,
      description: "Chỉ báo khi trạng thái build đổi, đọc lịch sử và xu hướng test, biết Blue Ocean đã deprecated, và dùng Replay, Restart from Stage cho đúng.",
      // tiêu đề Gemini đề xuất (chưa dùng): 5.4 — Notifications and the UI: alerts, build history, Blue Ocean, replay, restart|||5.4 — Thông báo và giao diện: email/chat, lịch sử build, Blue Ocean, replay, chạy lại stage
      content: `${SL('jgc-05-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Notifications and the UI</span>
<h2>A good notification speaks only when the situation changes, and a rerun is only safe when you know which code it runs</h2>
<p class="lead">This lesson answers: how the team learns about a broken build without being flooded; where to read build history and test trends; whether Blue Ocean is still usable; how Replay and Restart from Stage differ. Afterwards you can write a "only on status change" notification and pick the right way to rerun a red build.</p>

<p>A first-week internship scene: the project chat channel holds hundreds of "build SUCCESS" messages nobody reads. On Wednesday morning the main-branch pipeline has been red since the evening before and nobody knows. Your mentor says: "Fix the notifications, and while you are there find out why it went red".</p>
<p>Analogy: a fire alarm. If it rings every hour to say "still no fire", people remove the battery within a week. A good alarm rings when smoke <em>starts</em>, and gives a different sound when it is safe again.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4 — Operating the pipeline</a>: read a red CI run from the outside in, and measure flaky tests (same code, sometimes passing, sometimes failing) instead of telling stories about them. This lesson does not repeat that.</p></div>
<p>In this course, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a> taught the <code>post</code> block, the <code>junit</code> step and the two scripts <code>ci/test-bao-cao.sh</code> and <code>ci/dong-goi.sh</code>. This lesson goes further: what <code>changed</code>/<code>fixed</code> compare against, where to send messages, and what the Jenkins UI lets you do after a red build.</p>

<h3>Notify on change: what changed, fixed and regression really compare against</h3>
<p>A <strong>notification</strong> is a message sent out automatically: email or a chat message. The most important question is not "send with what" but "send <em>when</em>". Declarative Pipeline (the structured Jenkinsfile style) ships three conditions that look at the previous run.</p>
<table>
<thead><tr><th>Condition</th><th>What the plugin source checks</th><th>Very first run (no previous one)</th></tr></thead>
<tbody>
<tr><td><code>changed</code></td><td>This result differs from the result of the last completed run</td><td>Runs</td></tr>
<tr><td><code>fixed</code></td><td>This run is SUCCESS and the previous one was FAILURE or UNSTABLE</td><td>Does not run</td></tr>
<tr><td><code>regression</code></td><td>This run is worse than the previous one</td><td>Does not run</td></tr>
</tbody>
</table>
<p>The "last completed run" may be an <strong>aborted</strong> one (ABORTED). This is where people trip. An aborted run says nothing about the code: it neither passed nor failed. For the three conditions above, though, it is still "the previous run".</p>
<div class="callout warn"><p>The Pipeline Syntax page describes <code>regression</code> as "this run is red, yellow or aborted and the previous run was green". The source on the <code>master</code> branch (read on 8 December 2026) only checks "worse than the previous run", so yellow followed by red also counts. The two disagree: do not rely on <code>regression</code> for that case until you have tried it on your Jenkins version.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does this run say anything about the code?</span><span class="lz-d">Aborted means silence. It is neither good nor bad news.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">How did the last meaningful run end?</span><span class="lz-d">Step back over aborted runs until a green, yellow or red one.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Is it different?</span><span class="lz-d">Same means silence. Still red needs no reminder on every commit.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Which direction?</span><span class="lz-d">Green to bad: report broken. Bad to green: report fixed.</span></div>
</div>

<h3>Step-by-step run 1: ten builds, how many messages</h3>
<p>You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. Create <code>jgc-lab/b54</code> with <code>ci/</code> and <code>casc/</code> inside. The history below is <strong>invented data for learning</strong>; save it as <code>lich-su.json</code>:</p>
<pre><code class="language-json">{
  "_ghiChu": "INVENTED history for learning: results of ten consecutive builds",
  "builds": [
    { "so": 31, "ketQua": "SUCCESS" },
    { "so": 32, "ketQua": "SUCCESS" },
    { "so": 33, "ketQua": "FAILURE" },
    { "so": 34, "ketQua": "FAILURE" },
    { "so": 35, "ketQua": "ABORTED" },
    { "so": 36, "ketQua": "SUCCESS" },
    { "so": 37, "ketQua": "UNSTABLE" },
    { "so": 38, "ketQua": "FAILURE" },
    { "so": 39, "ketQua": "SUCCESS" },
    { "so": 40, "ketQua": "SUCCESS" }
  ]
}</code></pre>
<p>The decision lives in its own Node script, <code>ci/thong-bao.mjs</code>. Both Jenkins and GitLab can call it, and you can test it without any CI server. Its messages are in Vietnamese: <code>HỎNG</code> = broken, <code>ĐÃ SỬA</code> = fixed, <code>CÓ TEST HỎNG</code> = failing tests, <code>không báo</code> = nothing sent:</p>
<pre><code class="language-javascript">// Decide whether to notify, then post to the chat webhook.
// Reads: KET_QUA, KET_QUA_TRUOC, TEN_JOB|JOB_NAME, SO_BUILD|BUILD_NUMBER, LINK_BUILD|BUILD_URL, WEBHOOK_URL
import { fileURLToPath } from 'node:url';

const CO_NGHIA = ['SUCCESS', 'UNSTABLE', 'FAILURE'];

export function quyetDinh(truoc, nay) {
  if (!CO_NGHIA.includes(nay)) return null;                       // aborted: says nothing about the code
  if (nay === 'SUCCESS') return truoc &amp;&amp; truoc !== 'SUCCESS' ? 'ĐÃ SỬA' : null;
  if (nay === truoc) return null;                                 // still broken the same way: stay silent
  return nay === 'FAILURE' ? 'HỎNG' : 'CÓ TEST HỎNG';
}

// Outside text (branch or job names) must not turn into a channel-wide ping
const sach = (s) =&gt; String(s ?? '').replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;');

async function main(env) {
  const loai = quyetDinh(env.KET_QUA_TRUOC || null, env.KET_QUA);
  if (!loai) return console.log(&#96;không báo (trước: &#36;{env.KET_QUA_TRUOC || '—'}, nay: &#36;{env.KET_QUA})&#96;);
  const job = env.TEN_JOB ?? env.JOB_NAME;
  const so = env.SO_BUILD ?? env.BUILD_NUMBER;
  const link = env.LINK_BUILD ?? env.BUILD_URL;
  const text = &#96;[&#36;{loai}] &#36;{sach(job)} #&#36;{sach(so)} — &#36;{sach(link)}&#96;;
  if (!env.WEBHOOK_URL) return console.log('thiếu WEBHOOK_URL, bỏ qua việc gửi');
  try {
    const res = await fetch(env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(5000),
    });
    console.log(res.ok ? &#96;đã gửi: &#36;{loai}&#96; : &#96;CẢNH BÁO: kênh chat trả HTTP &#36;{res.status}&#96;);
  } catch (e) {
    console.log(&#96;CẢNH BÁO: không gửi được (&#36;{e.name})&#96;);          // never print the URL: it is a secret
  }
}

// Exit code stays 0: a failed message must not change the build result
if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.env);</code></pre>
<p>The program <code>01-trang-thai.mjs</code> applies the three conditions to the history and puts the script's decision next to them (it treats #31 as the first run of the job; <code>CHẠY</code> means the condition runs):</p>
<pre><code class="language-javascript">// Which post conditions run on each build? Rules taken from Changed/Fixed/Regression.groovy.
import fs from 'node:fs';
import { quyetDinh } from './ci/thong-bao.mjs';

const { builds } = JSON.parse(fs.readFileSync(new URL('./lich-su.json', import.meta.url), 'utf8'));
const XAU = { SUCCESS: 0, UNSTABLE: 1, FAILURE: 2, ABORTED: 4 };        // bigger number = worse

console.log('MÔ PHỎNG (không phải Jenkins thật) — so với lượt ĐÃ XONG ngay trước');
console.log('build  kết quả   changed fixed regression | báo theo ci/thong-bao.mjs');
const dem = { always: 0, failure: 0, changed: 0, 'thong-bao': 0 };
let truoc = null;          // last completed run
let truocCoNghia = null;   // latest earlier run that was not aborted
for (const b of builds) {
  const nay = b.ketQua;
  const changed = truoc === null || nay !== truoc;
  const fixed = truoc !== null &amp;&amp; nay === 'SUCCESS' &amp;&amp; ['FAILURE', 'UNSTABLE'].includes(truoc);
  const regression = truoc !== null &amp;&amp; XAU[nay] &gt; XAU[truoc];
  const bao = quyetDinh(truocCoNghia, nay);
  const o = (x, w) =&gt; (x ? 'CHẠY' : '·').padEnd(w);
  console.log(&#96;#&#36;{b.so}    &#36;{nay.padEnd(9)} &#36;{o(changed, 7)} &#36;{o(fixed, 5)} &#36;{o(regression, 10)} | &#36;{bao ?? '·'}&#96;);
  dem.always++;
  if (nay === 'FAILURE') dem.failure++;
  if (changed) dem.changed++;
  if (bao) dem['thong-bao']++;
  truoc = nay;
  if (nay !== 'ABORTED') truocCoNghia = nay;
}
console.log(&#96;&#92;nsố tin nhắn nếu gửi trong: always=&#36;{dem.always}  failure=&#36;{dem.failure}  changed=&#36;{dem.changed}  theo thong-bao.mjs=&#36;{dem['thong-bao']}&#96;);</code></pre>
<p>Run <code>node 01-trang-thai.mjs</code> (on the authoring machine, macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — so với lượt ĐÃ XONG ngay trước
build  kết quả   changed fixed regression | báo theo ci/thong-bao.mjs
#31    SUCCESS   CHẠY    ·     ·          | ·
#32    SUCCESS   ·       ·     ·          | ·
#33    FAILURE   CHẠY    ·     CHẠY       | HỎNG
#34    FAILURE   ·       ·     ·          | ·
#35    ABORTED   CHẠY    ·     CHẠY       | ·
#36    SUCCESS   CHẠY    ·     ·          | ĐÃ SỬA
#37    UNSTABLE  CHẠY    ·     CHẠY       | CÓ TEST HỎNG
#38    FAILURE   CHẠY    ·     CHẠY       | HỎNG
#39    SUCCESS   CHẠY    CHẠY  ·          | ĐÃ SỬA
#40    SUCCESS   ·       ·     ·          | ·

số tin nhắn nếu gửi trong: always=10  failure=3  changed=7  theo thong-bao.mjs=5</div>
<p>Read rows #35 and #36 closely. The job is red (#33, #34), somebody aborts #35, then #36 is green. <code>fixed</code> <strong>does not run</strong> on #36, because the run before it is ABORTED. The team received "broken" and never receives "fixed". <code>changed</code>, on the other hand, fires even on the aborted run. The script steps back over the abort, so it reports correctly.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>fixed</code> means "no longer red".</strong> It looks at exactly one preceding run. One aborted run in between (manual stop, timeout, or an option that cancels older runs on a new commit) and the "fixed" message is lost. <code>regression</code> has the same problem and loses the "broken" message: in the chain green → ABORTED → FAILURE it <strong>does not run</strong> on the FAILURE run, because FAILURE is not worse than ABORTED (the source takes <code>getPreviousCompletedBuild()</code> and compares with <code>isWorseThan</code>). It already ran one run early, on the aborted run, which says nothing about the code. Avoid it: use <code>fixed</code> only if you accept that; if you need certainty, step back over aborted runs yourself with <code>currentBuild.previousBuild</code>, as in the Jenkinsfile below.</p></div>

<h3>Step-by-step run 2: one shared sender, tested against a fake chat channel</h3>
<p>A <strong>webhook</strong> is a URL: you POST a bit of JSON to it and a message appears in the channel. For Slack the simplest body is <code>{"text": "…"}</code>. The program <code>02-gui-thu.mjs</code> starts a fake channel on 127.0.0.1 and runs <em>the very same</em> script:</p>
<pre><code class="language-javascript">// REALLY runs ci/thong-bao.mjs against a fake "chat channel" on this machine.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const chay = promisify(execFile);
const script = fileURLToPath(new URL('./ci/thong-bao.mjs', import.meta.url));
let maTraVe = 200;
const server = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (c) =&gt; (than += c));
  req.on('end', () =&gt; {
    console.log(&#96;   kênh nhận: &#36;{JSON.parse(than).text}&#96;);
    res.writeHead(maTraVe).end('ok');
  });
});
await new Promise((r) =&gt; server.listen(20420, '127.0.0.1', r));

async function build(truoc, nay, them = {}) {
  const env = { ...process.env, KET_QUA_TRUOC: truoc, KET_QUA: nay, TEN_JOB: 'labflow/main', SO_BUILD: '38',
    LINK_BUILD: 'http://127.0.0.1:8080/job/labflow/38/', WEBHOOK_URL: 'http://127.0.0.1:20420/hook-gia', ...them };
  const { stdout } = await chay(process.execPath, [script], { env });
  process.stdout.write(&#96;   script in: &#36;{stdout}&#96;);
}

try {
  console.log('1) đang xanh thì hỏng');           await build('SUCCESS', 'FAILURE');
  console.log('2) vẫn hỏng y như cũ');            await build('FAILURE', 'FAILURE');
  console.log('3) xanh trở lại');                 await build('FAILURE', 'SUCCESS');
  console.log('4) tên nhánh cố gọi cả kênh');     await build('SUCCESS', 'FAILURE', { TEN_JOB: 'labflow/&lt;!channel&gt;' });
  console.log('5) kênh chat trả 500');            maTraVe = 500; await build('SUCCESS', 'FAILURE');
  console.log('6) không có ai nghe ở địa chỉ');   await build('SUCCESS', 'FAILURE', { WEBHOOK_URL: 'http://127.0.0.1:20421/hook-gia' });
} finally {
  server.close();
}</code></pre>
<div class="out">1) đang xanh thì hỏng
   kênh nhận: [HỎNG] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: đã gửi: HỎNG
2) vẫn hỏng y như cũ
   script in: không báo (trước: FAILURE, nay: FAILURE)
3) xanh trở lại
   kênh nhận: [ĐÃ SỬA] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: đã gửi: ĐÃ SỬA
4) tên nhánh cố gọi cả kênh
   kênh nhận: [HỎNG] labflow/&amp;lt;!channel&amp;gt; #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: đã gửi: HỎNG
5) kênh chat trả 500
   kênh nhận: [HỎNG] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: CẢNH BÁO: kênh chat trả HTTP 500
6) không có ai nghe ở địa chỉ
   script in: CẢNH BÁO: không gửi được (TypeError)</div>
<p>Three things worth remembering from the output (<code>kênh nhận</code> = what the channel received, <code>script in</code> = what the script printed):</p>
<ul>
<li>Case 2 stays silent: a repeated red creates no extra message.</li>
<li>Case 4: a name containing <code>&lt;!channel&gt;</code> (Slack syntax that pings everyone) reaches the channel with <code>&lt;</code> and <code>&gt;</code> replaced by <code>&amp;lt;</code> and <code>&amp;gt;</code>, so Slack shows it as ordinary text and does not ping the channel. Branch names are something outsiders can choose.</li>
<li>Cases 5 and 6: when the chat channel fails, the script warns and stops; the build keeps its colour and the URL is never printed.</li>
</ul>

<h3>Where to send from Jenkins: email, Slack, webhook</h3>
<table>
<thead><tr><th>Way</th><th>Comes from</th><th>Good when</th></tr></thead>
<tbody>
<tr><td><code>mail</code></td><td>Pipeline step; needs an SMTP (outgoing mail) server set in Manage Jenkins</td><td>A simple plain-text mail</td></tr>
<tr><td><code>emailext</code></td><td>Email Extension plugin</td><td>You pick recipients by role: <code>developers()</code>, <code>requestor()</code>, <code>culprits()</code></td></tr>
<tr><td><code>step([$class: 'Mailer', …])</code></td><td>Mailer plugin, the old freestyle way</td><td>Reading old pipelines. It reports every red run, and reports the return to normal</td></tr>
<tr><td><code>slackSend</code></td><td>Slack Notification plugin</td><td>The company uses Slack; the token (a string proving permission) sits in a Secret text credential</td></tr>
<tr><td>Own script POSTing a webhook</td><td>Code in the repo</td><td>No suitable plugin, or you want fewer plugins (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>)</td></tr>
</tbody>
</table>
<p>The next three blocks help you recognise them in a project's Jenkinsfile (not run in this lesson: the authoring machine has no Jenkins; parameter names follow the Pipeline Steps Reference):</p>
<pre><code class="language-text">post {
  fixed {
    mail to: 'doi-labflow@example.com',
         subject: "Green again: &#36;{env.JOB_NAME} #&#36;{env.BUILD_NUMBER}",
         body: "See &#36;{env.BUILD_URL}"
  }
  regression {
    emailext subject: "Broken: &#36;{env.JOB_NAME} #&#36;{env.BUILD_NUMBER}",
             body: "See &#36;{env.BUILD_URL}",
             recipientProviders: [developers(), requestor()]
  }
  failure {
    slackSend channel: '#labflow-ci', color: 'danger',
              message: "Red: &#36;{env.JOB_NAME} #&#36;{env.BUILD_NUMBER} &#36;{env.BUILD_URL}"
  }
}</code></pre>
<p>The Slack plugin's global settings can go into JCasC (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>). The file <code>casc/slack.yaml</code> follows the example on the plugin page; <code>SLACK_TOKEN</code> is supplied from outside and never written in the file:</p>
<pre><code class="language-yaml">credentials:
  system:
    domainCredentials:
      - credentials:
          - string:
              scope: GLOBAL
              id: slack-token
              secret: '&#36;{SLACK_TOKEN}'
unclassified:
  slackNotifier:
    teamDomain: 'ten-khong-gian-cua-ban'
    tokenCredentialId: slack-token
    botUser: true</code></pre>
<p>The version using this lesson's script. The <code>post { always }</code> block steps back over aborted runs, puts the results into environment variables, and takes the webhook URL from the credential <code>webhook-chat</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '5'))
    preserveStashes(buildCount: 5)
  }
  stages {
    stage('Test') {
      steps { sh './ci/test-bao-cao.sh' }
      post { always { junit 'bao-cao/junit.xml' } }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        stash name: 'goi', includes: 'dist/*.tgz'
      }
    }
    stage('Thu goi') {
      steps {
        unstash 'goi'
        sh 'for f in dist/*.tgz; do tar -tzf "$f"; done'
      }
    }
  }
  post {
    always {
      script {
        // step back over aborted or still-running builds
        def truoc = currentBuild.previousBuild
        while (truoc != null &amp;&amp; !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
          truoc = truoc.previousBuild
        }
        withEnv(["KET_QUA=&#36;{currentBuild.currentResult}", "KET_QUA_TRUOC=&#36;{truoc?.result ?: ''}"]) {
          withCredentials([string(credentialsId: 'webhook-chat', variable: 'WEBHOOK_URL')]) {
            sh 'node ci/thong-bao.mjs'
          }
        }
      }
    }
  }
}</code></pre>
<p>Two safety details. <code>sh</code> uses single quotes and the URL travels through <code>withCredentials</code>, as taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>. Job name, build number and build link are variables Jenkins sets itself (<code>JOB_NAME</code>, <code>BUILD_NUMBER</code>, <code>BUILD_URL</code>); the script reads them from the environment and nothing is glued into a command string.</p>

<h3>How GitLab and GitHub Actions do it</h3>
<p>GitLab has most of it built in, with no plugin:</p>
<ul>
<li><strong>Personal email</strong>: sent to the pipeline creator according to the notification level in their profile. For the first green pipeline after a red one there is a "Fixed pipeline" message; it has to be selected at the Custom level.</li>
<li><strong>Pipeline status emails</strong> (Settings → Integrations): a recipient list with the boxes "Notify only broken pipelines" and "Notify only when pipeline status changes".</li>
<li><strong>GitLab for Slack app</strong>: has the same two boxes. The older integration called "Slack notifications" is marked deprecated (discouraged, due to be removed).</li>
</ul>
<p>When you need your own message, use a job in the special <code>.post</code> stage (always last) with <code>when: on_failure</code> (runs only if an earlier job failed). The lesson's <code>gitlab-ci.yml</code> (named <code>.gitlab-ci.yml</code> in a real repo):</p>
<pre><code class="language-yaml">stages: [test, build]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script: ./ci/test-bao-cao.sh
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml

dong-goi:
  stage: build
  script: ./ci/dong-goi.sh

bao-loi:
  stage: .post
  variables:
    KET_QUA: FAILURE
    TEN_JOB: $CI_PROJECT_PATH
    SO_BUILD: $CI_PIPELINE_IID
    LINK_BUILD: $CI_PIPELINE_URL
  script: node ci/thong-bao.mjs
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: on_failure</code></pre>
<p><code>05-doc-yaml.mjs</code> reads exactly the two YAML files of this lesson (needs <code>npm install js-yaml@4</code> in <code>jgc-lab</code>):</p>
<pre><code class="language-javascript">// Read this lesson's own gitlab-ci.yml and casc/slack.yaml, then ask: when does bao-loi run?
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const ci = doc('./gitlab-ci.yml');
const casc = doc('./casc/slack.yaml');
console.log('khoá cấp cao gitlab-ci.yml:', Object.keys(ci).join(', '));
console.log('khoá cấp cao casc/slack.yaml:', Object.keys(casc).join(', '));

console.log('&#92;nMÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when: on_failure, .post)');
const rule = ci['bao-loi'].rules[0];
for (const [moTa, nhanhChinh, coJobHong] of [
  ['nhánh mặc định, mọi job xanh', true, false],
  ['nhánh mặc định, test hỏng', true, true],
  ['nhánh tính năng, test hỏng', false, true],
]) {
  const coMat = nhanhChinh;                                   // rules:if
  const chay = coMat &amp;&amp; rule.when === 'on_failure' &amp;&amp; coJobHong;
  console.log(&#96;  &#36;{moTa.padEnd(30)} bao-loi: &#36;{!coMat ? 'không có trong pipeline' : chay ? 'CHẠY' : 'bỏ qua'}&#96;);
}</code></pre>
<div class="out">khoá cấp cao gitlab-ci.yml: stages, default, test, dong-goi, bao-loi
khoá cấp cao casc/slack.yaml: credentials, unclassified

MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when: on_failure, .post)
  nhánh mặc định, mọi job xanh   bao-loi: bỏ qua
  nhánh mặc định, test hỏng      bao-loi: CHẠY
  nhánh tính năng, test hỏng     bao-loi: không có trong pipeline</div>
<p>A limit you must know: GitLab has <strong>no predefined variable</strong> for the previous pipeline's result (per the Predefined variables page). The job above leaves <code>KET_QUA_TRUOC</code> empty, so it reports every red pipeline. For "only on change", use the built-in box of an integration rather than writing your own. Define the webhook as a masked and protected CI variable <code>WEBHOOK_URL</code>.</p>
<table>
<thead><tr><th>Task</th><th>Jenkins</th><th>GitLab CI</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Only on failure</td><td><code>post { failure }</code></td><td><code>when: on_failure</code></td><td><code>if: failure()</code></td></tr>
<tr><td>Only on change</td><td><code>changed</code>, <code>fixed</code> or compare yourself</td><td>The "only when pipeline status changes" box</td><td>Compare yourself via the API</td></tr>
<tr><td>Rerun</td><td>Rebuild, Replay, Restart from Stage</td><td>Retry a job / failed jobs</td><td>Re-run a job / failed jobs</td></tr>
</tbody>
</table>

<h3>Build history and test trends: reading to answer "red since when"</h3>
<p><strong>Build history</strong> sits in the side column of the job page. Once the <code>junit</code> step has run for a few builds, the job page also shows a <strong>trend</strong> graph of passing/failing tests, and each build has a test result page. Do not open the log first. Go in this order:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Job page: build history</div><div class="lz-nsub">Which was the last green run? Which was the first red one after it?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">First red run: list of changes</div><div class="lz-nsub">Which commits arrived in exactly that run, who triggered it, which parameters.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Test result and trend graph</div><div class="lz-nsub">Which test fails, for how many runs, did the total number of tests suddenly drop.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage View / stage graph</div><div class="lz-nsub">Which stage is red, which stage is getting slower.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Console Output</div><div class="lz-nsub">Read the log last, already knowing what you are looking for.</div></div></div>
</div>
<p>The <code>junit</code> step also returns a summary usable in a script, with <code>totalCount</code>, <code>passCount</code>, <code>failCount</code>, <code>skipCount</code> (not run in this lesson):</p>
<pre><code class="language-text">script {
  def kq = junit 'bao-cao/junit.xml'
  currentBuild.description = "tests: &#36;{kq.passCount}/&#36;{kq.totalCount}, failed &#36;{kq.failCount}"
}</code></pre>
<p>History is not kept forever. <code>buildDiscarder(logRotator(numToKeepStr: '30', …))</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>) keeps the disk tidy, but keeping too little means the last green run is gone when you need to compare. In GitLab, JUnit results appear in the merge request "Test summary" panel and the pipeline "Tests" tab; a test that failed on the default branch in the last 14 days is annotated with how many times it failed.</p>

<h3>Step-by-step run 3: a trend from real JUnit reports</h3>
<p>The UI draws its graph from those XML files. <code>03-xu-huong.mjs</code> produces six real reports with Node's test runner, then answers two questions: which test has been failing since when, and which test looks flaky. The failures are broken <strong>on purpose</strong> through the <code>HONG</code> variable.</p>
<pre><code class="language-javascript">// Produces REAL JUnit reports for 6 builds, then reads the trend like a pipeline owner.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'b54-'));
// HONG: tests broken ON PURPOSE in that run (fakes both real bugs and flaky tests)
fs.writeFileSync(path.join(tam, 'a.test.mjs'), &#96;
import { test } from 'node:test';
import assert from 'node:assert/strict';
const hong = (process.env.HONG ?? '').split(',');
test('trung-lich', () =&gt; assert.ok(!hong.includes('trung-lich')));
test('muon-thiet-bi', () =&gt; assert.ok(!hong.includes('muon-thiet-bi')));
test('doc-cam-bien', () =&gt; assert.ok(!hong.includes('doc-cam-bien')));
&#96;);
const builds = [
  { so: 31, sha: 'a1f', hong: '' },
  { so: 32, sha: 'a1f', hong: 'doc-cam-bien' },
  { so: 33, sha: 'a1f', hong: '' },
  { so: 34, sha: 'c07', hong: 'muon-thiet-bi' },
  { so: 35, sha: 'c07', hong: 'muon-thiet-bi' },
  { so: 36, sha: 'd92', hong: 'muon-thiet-bi,doc-cam-bien' },
];

try {
  const lichSu = new Map();   // test name -&gt; [{ so, sha, qua }]
  console.log('build  commit  tổng  qua  hỏng');
  for (const b of builds) {
    const xml = path.join(tam, &#96;junit-&#36;{b.so}.xml&#96;);
    const env = { ...process.env, HONG: b.hong };
    delete env.NODE_TEST_CONTEXT;
    spawnSync(process.execPath, ['--test', '--test-reporter=junit', &#96;--test-reporter-destination=&#36;{xml}&#96;,
      path.join(tam, 'a.test.mjs')], { env });
    const ca = fs.readFileSync(xml, 'utf8').split('&lt;testcase ').slice(1).map((doan) =&gt; ({
      ten: doan.match(/name="([^"]*)"/)[1],
      qua: !doan.includes('&lt;failure '),
    }));
    for (const c of ca) {
      if (!lichSu.has(c.ten)) lichSu.set(c.ten, []);
      lichSu.get(c.ten).push({ so: b.so, sha: b.sha, qua: c.qua });
    }
    const hong = ca.filter((c) =&gt; !c.qua).length;
    console.log(&#96;#&#36;{b.so}    &#36;{b.sha}     &#36;{ca.length}     &#36;{ca.length - hong}    &#36;{hong}&#96;);
  }

  console.log('&#92;ntest            31→36    kết luận');
  for (const [ten, ds] of lichSu) {
    const vach = ds.map((x) =&gt; (x.qua ? '✓' : '✗')).join('');
    const chapChon = ds.some((x) =&gt; ds.some((y) =&gt; x.sha === y.sha &amp;&amp; x.qua !== y.qua));
    let tu = null;                                      // failing continuously since which run
    for (let i = ds.length - 1; i &gt;= 0 &amp;&amp; !ds[i].qua; i--) tu = ds[i];
    const kl = [];
    if (tu) kl.push(&#96;đang hỏng từ #&#36;{tu.so} (commit &#36;{tu.sha})&#96;);
    if (chapChon) kl.push('từng đổi kết quả trên CÙNG commit: nghi chập chờn');
    console.log(&#96;&#36;{ten.padEnd(15)} &#36;{vach}   &#36;{kl.join(' · ') || 'ổn'}&#96;);
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">build  commit  tổng  qua  hỏng
#31    a1f     3     3    0
#32    a1f     3     2    1
#33    a1f     3     3    0
#34    c07     3     2    1
#35    c07     3     2    1
#36    d92     3     1    2

test            31→36    kết luận
trung-lich      ✓✓✓✓✓✓   ổn
muon-thiet-bi   ✓✓✓✗✗✗   đang hỏng từ #34 (commit c07)
doc-cam-bien    ✓✗✓✓✓✗   đang hỏng từ #36 (commit d92) · từng đổi kết quả trên CÙNG commit: nghi chập chờn</div>
<p><code>muon-thiet-bi</code> has failed continuously since commit <code>c07</code>: go and read that commit. <code>doc-cam-bien</code> is red on #36 but once went red and then green again on the same commit <code>a1f</code>: do not blame commit <code>d92</code> yet. Also watch the total column (<code>tổng</code>): if it drops while failures are 0, someone may have removed tests.</p>

<h3>Blue Ocean: marked as discontinued, so what to use instead</h3>
<p><strong>Blue Ocean</strong> is an alternative Jenkins interface that draws pipelines as diagrams, installed as a plugin. You may meet it in old internal documentation. Status as read on 8 December 2026:</p>
<ul>
<li>The Blue Ocean documentation page says it has been <strong>deprecated since July 2026</strong> and receives no further security fixes or functionality updates.</li>
<li>That same page and the plugin page also say it only receives selective updates for significant security issues or functional defects. The two sentences disagree. The safe reading: <strong>do not expect patches</strong>.</li>
<li>Suggested replacements: the <strong>Pipeline Graph View</strong> plugin (actively maintained, graph and per-stage logs) and <strong>Pipeline: Stage View</strong>. The plugin page says they are not complete replacements.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Classic UI</span><span class="lz-v">Built in: build history, Console Output, Replay, Restart from Stage</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline Graph View / Stage View</span><span class="lz-v">Plugins adding stage drawings to the classic UI</span></div>
<div class="lz-layer"><span class="lz-k">Blue Ocean</span><span class="lz-v">Separate UI, deprecated: no new installs, plan its removal</span></div>
<div class="lz-layer"><span class="lz-k">Jenkinsfile in Git</span><span class="lz-v">What actually defines the pipeline; changing the UI does not lose it</span></div>
</div>
<p>A version trap sits right here: the newest Pipeline Graph View at the time of reading requires Jenkins 2.589, higher than the lab's LTS 2.580.3. Before installing, check which version runs on your controller, following the routine of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>.</p>

<h3>Replay: try a Jenkinsfile fix without creating a commit</h3>
<p><strong>Replay</strong> opens the pipeline code of an old run in an editor in the browser; you change it, press Run, and Jenkins creates a new run. Analogy: pencilling a draft onto a printed schedule. You can try it out, but the original in Git does not change.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open an old run</span><span class="lz-d">Left menu → Replay.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Edit in the box</span><span class="lz-d">Shared library code loaded by that run is editable too.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run</span><span class="lz-d">A new run with a new build number, visible in history.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Copy it back into Git</span><span class="lz-d">Commit and open a merge request. Skip this and the fix is effectively lost.</span></div>
</div>
<p>According to the Pipeline Development page:</p>
<ul>
<li>It can be used several times on one run, even while that run is still going (as long as the Groovy is syntactically correct and it started).</li>
<li>A run that failed because of a <strong>syntax error</strong> cannot be replayed, and the code you pasted cannot be retrieved. Keep your edit on your own machine before pressing Run.</li>
<li>There is a dedicated <strong>Run / Replay</strong> permission, implied by <strong>Job / Configure</strong>. A user with only Job / Build sees the label switch to "Rebuild": run again with the same definition.</li>
<li>A replayed run may behave differently from a normal one, for example in commit information for non-multibranch pipelines.</li>
</ul>
<p>Check the syntax first with the linter (syntax checker) taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>.</p>

<h3>Restart from Stage: rerun from the middle, with exactly the old inputs</h3>
<p><strong>Restart from Stage</strong> does not let you edit code. It creates a new run, skips the earlier stages, and uses <strong>the same inputs</strong>: same commit, same parameters. Declarative only, and only after the run has finished. The Running Pipelines page says: only top-level stages can be chosen; the parent stage of a <code>parallel</code> group or of nested stages cannot; a stage skipped because an earlier one failed cannot either, while a stage skipped by <code>when</code> can.</p>
<p>Where to click, for example to rerun from the <code>Thu goi</code> stage of this lesson's Jenkinsfile:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open a finished run</span><span class="lz-d">From build history, click the build number.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Restart from Stage</span><span class="lz-d">The entry is in that run's left menu.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose the stage</span><span class="lz-d">Pick <code>Thu goi</code> from the list.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run</span><span class="lz-d">The new run skips <code>Test</code> and <code>Dong goi</code>.</span></div>
</div>
<table>
<thead><tr><th>Way to rerun</th><th>Pipeline code</th><th>Commit</th><th>Stages that run</th></tr></thead>
<tbody>
<tr><td>Build Now</td><td>Current configuration</td><td>Latest on the branch</td><td>All</td></tr>
<tr><td>Rebuild</td><td>Same as the old run</td><td>Usually the old one (see below the table)</td><td>All</td></tr>
<tr><td>Replay</td><td>Edited by you</td><td>Usually the old one (see below the table)</td><td>All (per the edited code)</td></tr>
<tr><td>Restart from Stage</td><td>Same as the old run</td><td>Same as the old run</td><td>From the chosen stage on</td></tr>
</tbody>
</table>
<p>For Replay and Rebuild: the Pipeline Development page warns that pipelines which are <em>not</em> multibranch may get commit information different from the original run. Do not guess; read the checkout line in the new run's log.</p>
<p>The price of skipping the early stages: files they produced are not magically there. A <strong>stash</strong> (temporary bundle of files passed between stages, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">lesson 2.3</a>) is deleted by default when a run ends. <code>preserveStashes(buildCount: 5)</code> keeps the stashes of the most recently completed runs (1 to 50).</p>

<h3>Step-by-step run 4: which stages can be chosen, and is the stash still there</h3>
<p>A fake run #41, saved as <code>build-41.json</code>:</p>
<pre><code class="language-json">{
  "so": 41, "commit": "c07", "preserveStashes": 5,
  "stages": [
    { "ten": "Test",     "ketQua": "XANH" },
    { "ten": "Dong goi", "ketQua": "XANH", "stash": "goi" },
    { "ten": "Quet",     "ketQua": "BO_QUA_WHEN" },
    { "ten": "Kiem tra", "ketQua": "XANH", "parallel": ["lint", "kieu"] },
    { "ten": "Deploy",   "ketQua": "DO", "unstash": "goi" },
    { "ten": "Smoke",    "ketQua": "BO_QUA_DO_HONG" }
  ]
}</code></pre>
<pre><code class="language-javascript">// Which stages allow "Restart from Stage", and what does the rerun get? Rules: Running Pipelines page.
import fs from 'node:fs';

const build = JSON.parse(fs.readFileSync(new URL('./build-41.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/running-pipelines');
console.log(&#96;build #&#36;{build.so}, commit &#36;{build.commit}&#96;);
for (const s of build.stages) {
  let lyDo = null;
  if (s.parallel) lyDo = 'stage cha của nhóm parallel';
  else if (s.ketQua === 'BO_QUA_DO_HONG') lyDo = 'bị bỏ qua vì stage trước hỏng';
  console.log(&#96;  &#36;{s.ten.padEnd(9)} &#36;{s.ketQua.padEnd(15)} &#36;{lyDo ? 'KHÔNG chọn được: ' + lyDo : 'chọn được'}&#96;);
}

function chayLai(tu, giuStash, luotXongMoiNhat) {
  const i = build.stages.findIndex((s) =&gt; s.ten === tu);
  console.log(&#96;&#92;nchạy lại từ "&#36;{tu}" · preserveStashes=&#36;{giuStash || 'không đặt'} · lượt xong mới nhất #&#36;{luotXongMoiNhat}&#96;);
  console.log(&#96;  bỏ qua: &#36;{build.stages.slice(0, i).map((s) =&gt; s.ten).join(', ')}&#96;);
  console.log(&#96;  mã vẫn là commit &#36;{build.commit}, tham số như lượt #&#36;{build.so}&#96;);
  const can = build.stages[i].unstash;
  if (!can) return;
  const con = giuStash &gt; 0 &amp;&amp; build.so &gt; luotXongMoiNhat - giuStash;
  console.log(&#96;  unstash '&#36;{can}': &#36;{con ? 'còn — chạy tiếp được' : 'KHÔNG CÒN — stage hỏng ngay'}&#96;);
}
chayLai('Deploy', 0, 42);
chayLai('Deploy', build.preserveStashes, 42);
chayLai('Deploy', build.preserveStashes, 47);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/running-pipelines
build #41, commit c07
  Test      XANH            chọn được
  Dong goi  XANH            chọn được
  Quet      BO_QUA_WHEN     chọn được
  Kiem tra  XANH            KHÔNG chọn được: stage cha của nhóm parallel
  Deploy    DO              chọn được
  Smoke     BO_QUA_DO_HONG  KHÔNG chọn được: bị bỏ qua vì stage trước hỏng

chạy lại từ "Deploy" · preserveStashes=không đặt · lượt xong mới nhất #42
  bỏ qua: Test, Dong goi, Quet, Kiem tra
  mã vẫn là commit c07, tham số như lượt #41
  unstash 'goi': KHÔNG CÒN — stage hỏng ngay

chạy lại từ "Deploy" · preserveStashes=5 · lượt xong mới nhất #42
  bỏ qua: Test, Dong goi, Quet, Kiem tra
  mã vẫn là commit c07, tham số như lượt #41
  unstash 'goi': còn — chạy tiếp được

chạy lại từ "Deploy" · preserveStashes=5 · lượt xong mới nhất #47
  bỏ qua: Test, Dong goi, Quet, Kiem tra
  mã vẫn là commit c07, tham số như lượt #41
  unstash 'goi': KHÔNG CÒN — stage hỏng ngay</div>
<p>The simulation applies only the rules stated above; it ignores agents, workspaces, permissions and how real Jenkins cleans up stashes. (<code>chọn được</code> = selectable, <code>KHÔNG CÒN</code> = gone.) Two lines to remember: without <code>preserveStashes</code>, <code>unstash</code> in the restarted run has nothing to take; and "the code is still commit c07" even if the main branch has moved far ahead.</p>
<div class="callout danger"><p><strong>Restarting the Deploy stage of an old run ships old code.</strong> That may be a deliberate rollback. If it is not deliberate, you have just overwritten the new version with the old one. Before clicking, read that run's commit and compare it with what is running. cuongthai.com once hit a related bug (23 September 2026): the deploy script pushed to GitHub whatever <code>HEAD</code> (the newest commit checked out) was at push time, instead of the deployed commit, so 26 commits that had not been deployed slipped through. The fix was to pin the SHA (commit id) at the very start and push exactly that SHA. It is related because the commit you think you are using and the commit actually used are different ones.</p></div>
<p>GitHub Actions also reruns with the same commit and ref as the first time, within 30 days, at most 50 times, and with the privileges of the <em>original</em> actor. GitLab lets you Retry a finished job: the new job gets a new ID and runs with the same parameters and variables as the original.</p>

<h3>Do it on your lab Jenkins</h3>
<p>A fake "chat channel" on your machine, saved as <code>nghe.mjs</code>:</p>
<pre><code class="language-javascript">// Fake "chat channel" for your machine: prints every message, stops by itself after 15 minutes.
import http from 'node:http';

const server = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (c) =&gt; (than += c));
  req.on('end', () =&gt; { console.log(new Date().toLocaleTimeString(), than); res.end('ok'); });
});
server.listen(20420, '127.0.0.1', () =&gt; console.log('đang nghe 127.0.0.1:20420'));
setTimeout(() =&gt; server.close(), 15 * 60 * 1000);</code></pre>
<pre><code class="language-bash">cd jgc-lab/b54 &amp;&amp; node nghe.mjs                  # keep this window open

# another window: put the script into the sample repo, on its own branch
cd jgc-lab/labflow
git switch -c b54
cp ../b54/ci/thong-bao.mjs ci/
cp ../b25/ci/test-bao-cao.sh ../b25/ci/dong-goi.sh ci/      # the two scripts from lesson 2.5
chmod +x ci/*.sh
cp ../b54/Jenkinsfile Jenkinsfile
git add ci Jenkinsfile
git commit -m "ci: thong bao khi trang thai doi"
git push -u origin b54</code></pre>
<p><strong><code>nghe.mjs</code> stops by itself after 15 minutes.</strong> Four runs with commits and pushes can take longer. Then the message never arrives although the pipeline is fine. If the build console prints <code>CẢNH BÁO: không gửi được</code> (warning: could not send), start <code>node nghe.mjs</code> again, delete the run that lost its message (open it → Delete build), then redo that run with Build Now. Delete first: otherwise the redo is compared with the run that lost the message, sees the same result and stays silent.</p>
<p>In Jenkins (<code>http://127.0.0.1:8080</code>): create a <em>Secret text</em> credential with ID <code>webhook-chat</code> and value <code>http://host.docker.internal:20420/hook-gia</code> (the name a container uses to call back to your machine on Docker Desktop). Create a Pipeline job reading the Jenkinsfile from branch <code>b54</code>, then make four runs: (1) green; (2) add the failing test of lesson 2.5 with <code>node ../b25/them-test-hong.mjs .</code>, commit and push; (3) run once more without changes; (4) delete <code>test/ten-phong.test.mjs</code>, commit and push. This job does not start on push unless you configured a trigger: press Build Now.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> run 1 prints the "nothing sent" line in the console; in run 2 the <code>nghe.mjs</code> window receives one <code>[HỎNG]</code> message (the test script exits non-zero, so the build is red); run 3 sends nothing; run 4 sends an "ĐÃ SỬA" message. Then open run 4 and click Replay in the left menu; in the Replay editor, add the line <code>sh 'echo thu-replay'</code> to the <code>steps</code> of stage <code>Thu goi</code>, press Run, then check that the Jenkinsfile in Git has not changed. Next try Restart from Stage: open run 4 (finished) → left menu "Restart from Stage" → choose stage <code>Thu goi</code> → Run. On Linux without Docker Desktop, <code>host.docker.internal</code> needs extra configuration and <code>nghe.mjs</code> only listens on 127.0.0.1, so read Docker's networking documentation first. <strong>Done when:</strong> the four runs produce exactly two messages, and the restarted run gets through <code>unstash</code>.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>Checkout fails, or the agent has no Node?</strong> The send step in <code>post</code> fails too: silence exactly when you need a message. For important jobs keep a second path that does not depend on the repo (a <code>mail</code> step in <code>post { failure }</code>).</li>
<li><strong>The controller is completely down?</strong> No pipeline can send anything. You need monitoring from outside (<a href="/courses/observability-monitoring">observability course</a>).</li>
<li><strong>You restart an old green run while the main branch is red?</strong> The new run has the highest number, so the script may announce "fixed" although the newest code is still broken. Read the run's commit before trusting the message.</li>
<li><strong>The team wants a reminder when red lasts too long?</strong> Do not return to "report every run". Use a scheduled job that reminds once each morning while still red.</li>
</ul>

<h3>The attacker's angle</h3>
<ul>
<li><strong>The webhook URL is a secret.</strong> Slack's documentation says the URL contains one. Whoever has it can post into the channel, for instance a fake "build broken, sign in again here". Defence: keep it in a credential / masked variable; if it leaks, revoke it and create a new one.</li>
<li><strong>Replay changes running code without review.</strong> A person with Run / Replay can alter the pipeline to use the credentials that job can see, and log masking will not stop them (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>). Job / Configure implies Replay, so grant both as you would grant access to secrets; permissions are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>.</li>
<li><strong>Attaching the log to email</strong> (<code>attachLog</code>) takes the log out of Jenkins. Logs may hold things that should not leave the server. Send a link, not the log.</li>
<li><strong>A notification plugin is still a plugin.</strong> The Email Extension plugin page lists an arbitrary file read advisory published on 27 May 2026 for older versions. Update it like any other plugin.</li>
</ul>

<h3>How cuongthai.com does it, and when it is worth it</h3>
<p>cuongthai.com deploys with a script run by hand, so the person who pressed it is watching: a red smoke test (calling the core routes) is seen immediately. "Notify only on change" is not needed there yet. Scheduled work, such as the weekly disk cleanup job, is the kind that fails silently: nobody is watching, so one message on failure is worth it. This lesson's style of notification pays off when pipelines run with nobody waiting, or several people push to one branch.</p>

<h3>How companies do it</h3>
<ul>
<li>The sending logic lives in a <strong>shared library</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>); each repo calls one step and names its channel.</li>
<li>A separate channel for CI messages; main branch and production deploys are loud, feature branches only tell whoever pushed.</li>
<li>Replay is used for quick experiments on test jobs; production jobs usually do not grant Configure/Replay to everyone.</li>
<li>Blue Ocean on an old system: record it as technical debt, try Pipeline Graph View, remove it on a plan.</li>
<li>Interns often get: "the channel is too noisy, fix it", "since when is this red", "add junit so we can see failing tests".</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher). "You want messages only when the build status changes. How?"</strong> Sample answer: use <code>post { changed }</code> or <code>fixed</code>/<code>regression</code> in Declarative; GitLab has the "Notify only when pipeline status changes" box. <em>Follow-up:</em> "What if an aborted run sits in between?" Both <code>fixed</code> and <code>regression</code> are fooled, because they only compare with the last completed run: in red → aborted → green, <code>fixed</code> does not run; in green → aborted → red, <code>regression</code> does not run on the red run. You step back to a run with a real result yourself. <em>Common mistake:</em> putting the notification in <code>always</code>.</p>
<p><strong>2 (fresher). "How is Replay different from Restart from Stage?"</strong> Sample answer: Replay lets you edit pipeline code and rerun without touching Git; Restart from Stage keeps code and inputs and skips the earlier stages. <em>Follow-up:</em> "Why would <code>unstash</code> fail after a restart?" Stashes are deleted when a run ends unless <code>preserveStashes</code> is set. <em>Common mistake:</em> thinking Replay saved the change into the Jenkinsfile.</p>
<p><strong>3 (1–2 years). "The main branch has been red for a while. How do you investigate?"</strong> Sample answer: find the last green and the first red run, look at the changes between them, use the test page to separate a steady failure from a flaky one, and only then read logs. <em>Follow-up:</em> "Why not the log first?" The latest run may stack several failures; the first red one points to the root cause more clearly. <em>Common mistake:</em> rerunning until it turns green.</p>
<p><strong>4 (3+ years). "What risk does Replay carry on a controller shared by many teams?"</strong> Sample answer: it runs unreviewed code with the job's credentials; separate folders per team, restrict Configure/Replay on production jobs, keep a trace of who ran what, and route changes through merge requests. <em>Follow-up:</em> "Why is log masking not enough?" Because editable code can transform a value before printing or sending it. <em>Common mistake:</em> saying only "only admins access Jenkins" without knowing Configure implies Replay.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-trang-thai.mjs</code>. Append two runs to <code>lich-su.json</code>: <code>{ "so": 41, "ketQua": "ABORTED" }</code> and <code>{ "so": 42, "ketQua": "SUCCESS" }</code>. Predict the totals line, then run again.</li>
<li>In <code>build-41.json</code>, change <code>preserveStashes</code> from 5 to 10, run <code>node 04-restart.mjs</code> and explain why the last case changes.</li>
<li>Run <code>node 02-gui-thu.mjs</code>. In <code>ci/thong-bao.mjs</code>, remove the <code>sach</code> function from the job name, run again, look at case 4, then put it back.</li>
<li>If your lab is up: do the section "Do it on your lab Jenkins".</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>changed=9</code> and <code>theo thong-bao.mjs=5</code> (the two added runs make <code>changed</code> fire twice, the script stays silent for both); in step 2 the last line turns into "còn — chạy tiếp được" (still there, can continue); in step 3 you see <code>&lt;!channel&gt;</code> reaching the channel untouched when the cleaning function is missing.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Notification</span><span class="v">A message the pipeline sends by email or chat on its own.</span></div>
<div class="kv"><span class="k">Webhook</span><span class="v">A secret URL; POSTing data to it makes a message appear in a channel.</span></div>
<div class="kv"><span class="k">Trend</span><span class="v">Passing/failing test counts across many builds.</span></div>
<div class="kv"><span class="k">Deprecated</span><span class="v">Still installable but not to be adopted.</span></div>
<div class="kv"><span class="k">Replay</span><span class="v">Edit the pipeline code of an old run and run it, without writing to Git.</span></div>
<div class="kv"><span class="k">Restart from Stage</span><span class="v">A new run with old inputs that skips the earlier stages.</span></div>
<div class="kv"><span class="k">Stash</span><span class="v">Passes files between stages; keeping it after the run needs <code>preserveStashes</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Notify only when the situation changes; "still fine" messages make people mute the channel.</li>
<li><code>changed</code>, <code>fixed</code> and <code>regression</code> compare with the last completed run, aborted ones included.</li>
<li>A failed message must not change the build result, and the webhook URL is guarded like a password.</li>
<li>Investigate from the first red run and the test page; read logs last.</li>
<li>Blue Ocean is deprecated; use the classic UI with Pipeline Graph View or Stage View.</li>
<li>Replay is for trying, then copy back to Git; Restart from Stage runs the old commit, so be careful with deploy stages.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">The post section (changed, fixed, regression) and options (buildDiscarder, preserveStashes).</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/running-pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Running Pipelines</span><span class="lc-sub">Restart from Stage: which stages qualify and how stashes are kept.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">✏️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">Replay: permissions and limits; and the linter.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/blueocean/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Blue Ocean</span><span class="lc-sub">The status notice and the suggested replacement plugins.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-graph-view/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸</span>
  <span class="lc-body"><span class="lc-title">Pipeline Graph View plugin</span><span class="lc-sub">Check features and the minimum Jenkins version before installing.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/integrations/pipeline_status_emails/" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline status emails</span><span class="lc-sub">Turn on email notifications, only on failure or only on status change.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Thông báo và giao diện</span>
<h2>Một thông báo tốt chỉ kêu khi tình hình đổi, và một lần chạy lại chỉ an toàn khi bạn biết nó chạy mã nào</h2>
<p class="lead">Bài này trả lời: làm sao để cả đội biết build hỏng mà không bị tin nhắn dội; đọc lịch sử build và xu hướng test ở đâu; Blue Ocean còn dùng được không; Replay và Restart from Stage khác nhau thế nào. Học xong bạn viết được thông báo "chỉ khi trạng thái đổi" và chọn đúng cách chạy lại một build đỏ.</p>

<p>Tình huống tuần đầu thực tập: kênh chat của dự án có hàng trăm tin "build SUCCESS" mà không ai đọc. Sáng thứ Tư, pipeline nhánh chính đỏ từ tối hôm trước và không ai biết. Mentor giao bạn: "Em sửa phần thông báo đi, và tiện thể xem vì sao đêm qua đỏ".</p>
<p>Liên tưởng: chuông báo cháy. Chuông kêu mỗi giờ để báo "chưa có cháy" thì sau một tuần người ta tháo pin. Chuông tốt kêu khi <em>bắt đầu</em> có khói, và có một tiếng khác khi đã an toàn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4 — Vận hành pipeline</a>: đọc CI đỏ từ ngoài vào trong, và test chập chờn (cùng mã mà lúc qua lúc hỏng) phải đo chứ đừng kể. Bài này không dạy lại.</p></div>
<p>Trong khoá này, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a> đã dạy khối <code>post</code>, bước <code>junit</code> và hai script <code>ci/test-bao-cao.sh</code>, <code>ci/dong-goi.sh</code>. Bài này đi tiếp: điều kiện <code>changed</code>/<code>fixed</code> so với cái gì, gửi tin đi đâu, và giao diện Jenkins cho bạn làm gì sau khi build đỏ.</p>

<h3>Báo khi trạng thái đổi: changed, fixed, regression thật sự so với cái gì</h3>
<p><strong>Thông báo</strong> (notification) là tin tự gửi ra ngoài: email, tin nhắn kênh chat. Câu hỏi quan trọng nhất không phải "gửi bằng gì" mà là "<em>khi nào</em> gửi". Declarative Pipeline (kiểu viết Jenkinsfile theo khung) có sẵn ba điều kiện so với lượt trước.</p>
<table>
<thead><tr><th>Điều kiện</th><th>Mã nguồn plugin kiểm gì</th><th>Lượt đầu tiên (chưa có lượt trước)</th></tr></thead>
<tbody>
<tr><td><code>changed</code> (đã đổi)</td><td>Kết quả lượt này khác kết quả lượt đã xong ngay trước</td><td>Chạy</td></tr>
<tr><td><code>fixed</code> (đã sửa)</td><td>Lượt này SUCCESS và lượt trước là FAILURE hoặc UNSTABLE</td><td>Không chạy</td></tr>
<tr><td><code>regression</code> (tụt lùi)</td><td>Lượt này xấu hơn lượt trước</td><td>Không chạy</td></tr>
</tbody>
</table>
<p>"Lượt đã xong ngay trước" có thể là một lượt <strong>bị huỷ</strong> (ABORTED). Đây là chỗ người ta hay vấp. Lượt bị huỷ không nói gì về mã: nó không qua, cũng không hỏng. Nhưng với ba điều kiện trên, nó vẫn là "lượt trước".</p>
<div class="callout warn"><p>Trang Pipeline Syntax mô tả <code>regression</code> là "lượt này đỏ, vàng hoặc bị huỷ và lượt trước xanh". Mã nguồn trên nhánh <code>master</code> (đọc ngày 08/12/2026) lại chỉ kiểm "xấu hơn lượt trước", nên vàng rồi đỏ cũng tính. Hai chỗ lệch nhau: đừng dựa vào <code>regression</code> cho trường hợp đó khi chưa thử trên bản Jenkins của bạn.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Lượt này có nói gì về mã không?</span><span class="lz-d">Bị huỷ thì im. Không phải tin tốt, không phải tin xấu.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Lượt "có nghĩa" gần nhất ra sao?</span><span class="lz-d">Lùi qua các lượt bị huỷ cho tới lượt xanh, vàng hoặc đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Có khác nhau không?</span><span class="lz-d">Giống nhau thì im. Vẫn đỏ như cũ không cần nhắc lại ở mỗi commit.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Đổi theo hướng nào?</span><span class="lz-d">Xanh sang xấu: báo hỏng. Xấu sang xanh: báo đã sửa.</span></div>
</div>

<h3>Chạy thử từng bước 1: mười lượt build, bao nhiêu tin nhắn</h3>
<p>Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Tạo thư mục <code>jgc-lab/b54</code>, trong đó có <code>ci/</code> và <code>casc/</code>. Lịch sử dưới đây là <strong>dữ liệu bịa để học</strong>, lưu thành <code>lich-su.json</code>:</p>
<pre><code class="language-json">{
  "_ghiChu": "Lịch sử BỊA để học: kết quả của mười lượt build liên tiếp",
  "builds": [
    { "so": 31, "ketQua": "SUCCESS" },
    { "so": 32, "ketQua": "SUCCESS" },
    { "so": 33, "ketQua": "FAILURE" },
    { "so": 34, "ketQua": "FAILURE" },
    { "so": 35, "ketQua": "ABORTED" },
    { "so": 36, "ketQua": "SUCCESS" },
    { "so": 37, "ketQua": "UNSTABLE" },
    { "so": 38, "ketQua": "FAILURE" },
    { "so": 39, "ketQua": "SUCCESS" },
    { "so": 40, "ketQua": "SUCCESS" }
  ]
}</code></pre>
<p>Phần quyết định nằm trong một script Node riêng, <code>ci/thong-bao.mjs</code>. Cả Jenkins lẫn GitLab đều gọi được nó, và bạn thử được nó mà không cần máy chủ CI:</p>
<pre><code class="language-javascript">// Quyết định có báo hay không, rồi gửi vào webhook của kênh chat.
// Đọc: KET_QUA, KET_QUA_TRUOC, TEN_JOB|JOB_NAME, SO_BUILD|BUILD_NUMBER, LINK_BUILD|BUILD_URL, WEBHOOK_URL
import { fileURLToPath } from 'node:url';

const CO_NGHIA = ['SUCCESS', 'UNSTABLE', 'FAILURE'];

export function quyetDinh(truoc, nay) {
  if (!CO_NGHIA.includes(nay)) return null;                       // bị huỷ: không nói gì về mã
  if (nay === 'SUCCESS') return truoc &amp;&amp; truoc !== 'SUCCESS' ? 'ĐÃ SỬA' : null;
  if (nay === truoc) return null;                                 // vẫn hỏng như cũ: im
  return nay === 'FAILURE' ? 'HỎNG' : 'CÓ TEST HỎNG';
}

// Chữ lấy từ bên ngoài (tên nhánh, tên job) không được tự thành lệnh gọi cả kênh
const sach = (s) =&gt; String(s ?? '').replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;');

async function main(env) {
  const loai = quyetDinh(env.KET_QUA_TRUOC || null, env.KET_QUA);
  if (!loai) return console.log(&#96;không báo (trước: &#36;{env.KET_QUA_TRUOC || '—'}, nay: &#36;{env.KET_QUA})&#96;);
  const job = env.TEN_JOB ?? env.JOB_NAME;
  const so = env.SO_BUILD ?? env.BUILD_NUMBER;
  const link = env.LINK_BUILD ?? env.BUILD_URL;
  const text = &#96;[&#36;{loai}] &#36;{sach(job)} #&#36;{sach(so)} — &#36;{sach(link)}&#96;;
  if (!env.WEBHOOK_URL) return console.log('thiếu WEBHOOK_URL, bỏ qua việc gửi');
  try {
    const res = await fetch(env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(5000),
    });
    console.log(res.ok ? &#96;đã gửi: &#36;{loai}&#96; : &#96;CẢNH BÁO: kênh chat trả HTTP &#36;{res.status}&#96;);
  } catch (e) {
    console.log(&#96;CẢNH BÁO: không gửi được (&#36;{e.name})&#96;);          // không in URL: nó là bí mật
  }
}

// Mã thoát luôn 0: tin nhắn hỏng không được làm đổi kết quả build
if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.env);</code></pre>
<p>Chương trình <code>01-trang-thai.mjs</code> áp quy tắc của ba điều kiện lên lịch sử, rồi đặt cạnh quyết định của script (coi #31 là lượt đầu tiên của job):</p>
<pre><code class="language-javascript">// Điều kiện nào của khối post chạy ở từng lượt? Quy tắc chép từ Changed/Fixed/Regression.groovy.
import fs from 'node:fs';
import { quyetDinh } from './ci/thong-bao.mjs';

const { builds } = JSON.parse(fs.readFileSync(new URL('./lich-su.json', import.meta.url), 'utf8'));
const XAU = { SUCCESS: 0, UNSTABLE: 1, FAILURE: 2, ABORTED: 4 };        // số lớn hơn = xấu hơn

console.log('MÔ PHỎNG (không phải Jenkins thật) — so với lượt ĐÃ XONG ngay trước');
console.log('build  kết quả   changed fixed regression | báo theo ci/thong-bao.mjs');
const dem = { always: 0, failure: 0, changed: 0, 'thong-bao': 0 };
let truoc = null;          // lượt đã xong ngay trước
let truocCoNghia = null;   // lượt trước gần nhất không bị huỷ
for (const b of builds) {
  const nay = b.ketQua;
  const changed = truoc === null || nay !== truoc;
  const fixed = truoc !== null &amp;&amp; nay === 'SUCCESS' &amp;&amp; ['FAILURE', 'UNSTABLE'].includes(truoc);
  const regression = truoc !== null &amp;&amp; XAU[nay] &gt; XAU[truoc];
  const bao = quyetDinh(truocCoNghia, nay);
  const o = (x, w) =&gt; (x ? 'CHẠY' : '·').padEnd(w);
  console.log(&#96;#&#36;{b.so}    &#36;{nay.padEnd(9)} &#36;{o(changed, 7)} &#36;{o(fixed, 5)} &#36;{o(regression, 10)} | &#36;{bao ?? '·'}&#96;);
  dem.always++;
  if (nay === 'FAILURE') dem.failure++;
  if (changed) dem.changed++;
  if (bao) dem['thong-bao']++;
  truoc = nay;
  if (nay !== 'ABORTED') truocCoNghia = nay;
}
console.log(&#96;&#92;nsố tin nhắn nếu gửi trong: always=&#36;{dem.always}  failure=&#36;{dem.failure}  changed=&#36;{dem.changed}  theo thong-bao.mjs=&#36;{dem['thong-bao']}&#96;);</code></pre>
<p>Chạy <code>node 01-trang-thai.mjs</code> (trên máy soạn, macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — so với lượt ĐÃ XONG ngay trước
build  kết quả   changed fixed regression | báo theo ci/thong-bao.mjs
#31    SUCCESS   CHẠY    ·     ·          | ·
#32    SUCCESS   ·       ·     ·          | ·
#33    FAILURE   CHẠY    ·     CHẠY       | HỎNG
#34    FAILURE   ·       ·     ·          | ·
#35    ABORTED   CHẠY    ·     CHẠY       | ·
#36    SUCCESS   CHẠY    ·     ·          | ĐÃ SỬA
#37    UNSTABLE  CHẠY    ·     CHẠY       | CÓ TEST HỎNG
#38    FAILURE   CHẠY    ·     CHẠY       | HỎNG
#39    SUCCESS   CHẠY    CHẠY  ·          | ĐÃ SỬA
#40    SUCCESS   ·       ·     ·          | ·

số tin nhắn nếu gửi trong: always=10  failure=3  changed=7  theo thong-bao.mjs=5</div>
<p>Đọc kỹ hai dòng #35 và #36. Job đang đỏ (#33, #34), ai đó huỷ #35, rồi #36 xanh. <code>fixed</code> <strong>không chạy</strong> ở #36, vì lượt trước nó là ABORTED. Đội đã nhận tin "hỏng" mà không bao giờ nhận tin "đã sửa". Ngược lại <code>changed</code> kêu cả ở lượt bị huỷ. Script lùi qua lượt huỷ nên báo đúng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>fixed</code> nghĩa là "hết đỏ".</strong> Nó chỉ nhìn đúng một lượt liền trước. Một lượt bị huỷ chen giữa (bấm dừng tay, hết giờ, hoặc tuỳ chọn huỷ lượt cũ khi có commit mới) là mất tin "đã sửa". <code>regression</code> cũng vậy, mất tin "hỏng": chuỗi xanh → ABORTED → FAILURE thì ở lượt FAILURE nó <strong>không chạy</strong>, vì FAILURE không xấu hơn ABORTED (mã nguồn lấy <code>getPreviousCompletedBuild()</code> rồi so bằng <code>isWorseThan</code>). Nó đã chạy sớm một lượt, ngay ở lượt bị huỷ, là lượt không nói gì về mã. Cách tránh: dùng <code>fixed</code> khi chấp nhận điều đó; cần chắc thì tự lùi qua lượt huỷ bằng <code>currentBuild.previousBuild</code> như Jenkinsfile bên dưới.</p></div>

<h3>Chạy thử từng bước 2: một script gửi dùng chung, thử với kênh chat giả</h3>
<p><strong>Webhook</strong> (đường dẫn nhận tin) là một URL: bạn POST một đoạn JSON vào đó, tin hiện lên kênh chat. Với Slack, dạng đơn giản nhất là <code>{"text": "…"}</code>. Chương trình <code>02-gui-thu.mjs</code> bật một kênh giả ở 127.0.0.1 rồi chạy <em>chính</em> script trên:</p>
<pre><code class="language-javascript">// Chạy THẬT ci/thong-bao.mjs với một "kênh chat" giả trên máy mình.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const chay = promisify(execFile);
const script = fileURLToPath(new URL('./ci/thong-bao.mjs', import.meta.url));
let maTraVe = 200;
const server = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (c) =&gt; (than += c));
  req.on('end', () =&gt; {
    console.log(&#96;   kênh nhận: &#36;{JSON.parse(than).text}&#96;);
    res.writeHead(maTraVe).end('ok');
  });
});
await new Promise((r) =&gt; server.listen(20420, '127.0.0.1', r));

async function build(truoc, nay, them = {}) {
  const env = { ...process.env, KET_QUA_TRUOC: truoc, KET_QUA: nay, TEN_JOB: 'labflow/main', SO_BUILD: '38',
    LINK_BUILD: 'http://127.0.0.1:8080/job/labflow/38/', WEBHOOK_URL: 'http://127.0.0.1:20420/hook-gia', ...them };
  const { stdout } = await chay(process.execPath, [script], { env });
  process.stdout.write(&#96;   script in: &#36;{stdout}&#96;);
}

try {
  console.log('1) đang xanh thì hỏng');           await build('SUCCESS', 'FAILURE');
  console.log('2) vẫn hỏng y như cũ');            await build('FAILURE', 'FAILURE');
  console.log('3) xanh trở lại');                 await build('FAILURE', 'SUCCESS');
  console.log('4) tên nhánh cố gọi cả kênh');     await build('SUCCESS', 'FAILURE', { TEN_JOB: 'labflow/&lt;!channel&gt;' });
  console.log('5) kênh chat trả 500');            maTraVe = 500; await build('SUCCESS', 'FAILURE');
  console.log('6) không có ai nghe ở địa chỉ');   await build('SUCCESS', 'FAILURE', { WEBHOOK_URL: 'http://127.0.0.1:20421/hook-gia' });
} finally {
  server.close();
}</code></pre>
<div class="out">1) đang xanh thì hỏng
   kênh nhận: [HỎNG] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: đã gửi: HỎNG
2) vẫn hỏng y như cũ
   script in: không báo (trước: FAILURE, nay: FAILURE)
3) xanh trở lại
   kênh nhận: [ĐÃ SỬA] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: đã gửi: ĐÃ SỬA
4) tên nhánh cố gọi cả kênh
   kênh nhận: [HỎNG] labflow/&amp;lt;!channel&amp;gt; #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: đã gửi: HỎNG
5) kênh chat trả 500
   kênh nhận: [HỎNG] labflow/main #38 — http://127.0.0.1:8080/job/labflow/38/
   script in: CẢNH BÁO: kênh chat trả HTTP 500
6) không có ai nghe ở địa chỉ
   script in: CẢNH BÁO: không gửi được (TypeError)</div>
<p>Ba điều đáng nhớ từ output:</p>
<ul>
<li>Lượt 2 im lặng: đỏ lặp lại không tạo thêm tin.</li>
<li>Lượt 4: tên chứa <code>&lt;!channel&gt;</code> (cú pháp Slack để gọi cả kênh) đi tới kênh với <code>&lt;</code> và <code>&gt;</code> được đổi thành <code>&amp;lt;</code> và <code>&amp;gt;</code>, nên Slack hiện nó như văn bản bình thường, không gọi cả kênh. Tên nhánh là thứ người ngoài đặt được.</li>
<li>Lượt 5 và 6: kênh chat hỏng thì script cảnh báo rồi thôi, không làm build đổi màu, và không in URL ra log.</li>
</ul>

<h3>Gửi đi đâu trong Jenkins: email, Slack, webhook</h3>
<table>
<thead><tr><th>Cách</th><th>Đến từ đâu</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td><code>mail</code></td><td>Bước pipeline; cần khai máy chủ SMTP (máy gửi thư) ở Manage Jenkins</td><td>Một thư chữ đơn giản</td></tr>
<tr><td><code>emailext</code></td><td>Plugin Email Extension</td><td>Cần chọn người nhận theo vai: <code>developers()</code>, <code>requestor()</code>, <code>culprits()</code></td></tr>
<tr><td><code>step([$class: 'Mailer', …])</code></td><td>Plugin Mailer, kiểu cũ của freestyle</td><td>Đọc pipeline cũ. Nó báo mỗi lượt đỏ, và báo khi trở lại bình thường</td></tr>
<tr><td><code>slackSend</code></td><td>Plugin Slack Notification</td><td>Công ty dùng Slack; token (chuỗi chứng minh quyền) nằm trong credential kiểu Secret text</td></tr>
<tr><td>Script tự POST webhook</td><td>Mã trong repo</td><td>Kênh chat không có plugin phù hợp, hoặc muốn bớt plugin (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>)</td></tr>
</tbody>
</table>
<p>Ba đoạn dưới đây để bạn nhận ra khi đọc Jenkinsfile của dự án (không chạy trong bài: máy soạn không có Jenkins; tên tham số theo trang Pipeline Steps Reference):</p>
<pre><code class="language-text">post {
  fixed {
    mail to: 'doi-labflow@example.com',
         subject: "Đã xanh lại: &#36;{env.JOB_NAME} #&#36;{env.BUILD_NUMBER}",
         body: "Xem tại &#36;{env.BUILD_URL}"
  }
  regression {
    emailext subject: "Hỏng: &#36;{env.JOB_NAME} #&#36;{env.BUILD_NUMBER}",
             body: "Xem tại &#36;{env.BUILD_URL}",
             recipientProviders: [developers(), requestor()]
  }
  failure {
    slackSend channel: '#labflow-ci', color: 'danger',
              message: "Đỏ: &#36;{env.JOB_NAME} #&#36;{env.BUILD_NUMBER} &#36;{env.BUILD_URL}"
  }
}</code></pre>
<p>Cấu hình chung của plugin Slack đưa được vào JCasC (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>). Tệp <code>casc/slack.yaml</code>, theo ví dụ trên trang plugin; <code>SLACK_TOKEN</code> được nạp từ bên ngoài, không viết vào tệp:</p>
<pre><code class="language-yaml">credentials:
  system:
    domainCredentials:
      - credentials:
          - string:
              scope: GLOBAL
              id: slack-token
              secret: '&#36;{SLACK_TOKEN}'
unclassified:
  slackNotifier:
    teamDomain: 'ten-khong-gian-cua-ban'
    tokenCredentialId: slack-token
    botUser: true</code></pre>
<p>Bản dùng script của bài. Khối <code>post { always }</code> tự lùi qua lượt bị huỷ, đưa kết quả vào biến môi trường, lấy URL webhook từ credential <code>webhook-chat</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '5'))
    preserveStashes(buildCount: 5)
  }
  stages {
    stage('Test') {
      steps { sh './ci/test-bao-cao.sh' }
      post { always { junit 'bao-cao/junit.xml' } }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        stash name: 'goi', includes: 'dist/*.tgz'
      }
    }
    stage('Thu goi') {
      steps {
        unstash 'goi'
        sh 'for f in dist/*.tgz; do tar -tzf "$f"; done'
      }
    }
  }
  post {
    always {
      script {
        // lùi qua các lượt bị huỷ hoặc đang chạy dở
        def truoc = currentBuild.previousBuild
        while (truoc != null &amp;&amp; !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
          truoc = truoc.previousBuild
        }
        withEnv(["KET_QUA=&#36;{currentBuild.currentResult}", "KET_QUA_TRUOC=&#36;{truoc?.result ?: ''}"]) {
          withCredentials([string(credentialsId: 'webhook-chat', variable: 'WEBHOOK_URL')]) {
            sh 'node ci/thong-bao.mjs'
          }
        }
      }
    }
  }
}</code></pre>
<p>Hai chi tiết an toàn. <code>sh</code> dùng nháy đơn và URL đi qua <code>withCredentials</code>, đúng bài học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>. Tên job, số build, link build là biến Jenkins tự đặt (<code>JOB_NAME</code>, <code>BUILD_NUMBER</code>, <code>BUILD_URL</code>), script đọc thẳng từ môi trường, không ghép vào chuỗi lệnh.</p>

<h3>GitLab và GitHub Actions làm việc này ra sao</h3>
<p>GitLab có sẵn phần lớn, không cần plugin:</p>
<ul>
<li><strong>Email cá nhân</strong>: gửi cho người tạo pipeline theo mức thông báo trong hồ sơ. Khi pipeline xanh lại lần đầu sau lượt đỏ, có loại tin "Fixed pipeline"; tin này cần chọn ở mức Custom.</li>
<li><strong>Pipeline status emails</strong> (Settings → Integrations): danh sách người nhận, có ô "Notify only broken pipelines" và "Notify only when pipeline status changes".</li>
<li><strong>GitLab for Slack app</strong>: cũng có hai ô đó. Tích hợp cũ tên "Slack notifications" đã bị đánh dấu deprecated (không khuyến khích dùng, sẽ bỏ).</li>
</ul>
<p>Khi cần tin tự viết, dùng một job ở stage đặc biệt <code>.post</code> (luôn đứng cuối) với <code>when: on_failure</code> (chỉ chạy khi có job trước đó hỏng). Tệp <code>gitlab-ci.yml</code> của bài (trong repo thật tên là <code>.gitlab-ci.yml</code>):</p>
<pre><code class="language-yaml">stages: [test, build]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script: ./ci/test-bao-cao.sh
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml

dong-goi:
  stage: build
  script: ./ci/dong-goi.sh

bao-loi:
  stage: .post
  variables:
    KET_QUA: FAILURE
    TEN_JOB: $CI_PROJECT_PATH
    SO_BUILD: $CI_PIPELINE_IID
    LINK_BUILD: $CI_PIPELINE_URL
  script: node ci/thong-bao.mjs
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: on_failure</code></pre>
<p><code>05-doc-yaml.mjs</code> đọc đúng hai tệp YAML của bài (cần <code>npm install js-yaml@4</code> trong <code>jgc-lab</code>):</p>
<pre><code class="language-javascript">// Đọc CHÍNH gitlab-ci.yml và casc/slack.yaml của bài, rồi hỏi: job bao-loi chạy khi nào?
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const ci = doc('./gitlab-ci.yml');
const casc = doc('./casc/slack.yaml');
console.log('khoá cấp cao gitlab-ci.yml:', Object.keys(ci).join(', '));
console.log('khoá cấp cao casc/slack.yaml:', Object.keys(casc).join(', '));

console.log('&#92;nMÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when: on_failure, .post)');
const rule = ci['bao-loi'].rules[0];
for (const [moTa, nhanhChinh, coJobHong] of [
  ['nhánh mặc định, mọi job xanh', true, false],
  ['nhánh mặc định, test hỏng', true, true],
  ['nhánh tính năng, test hỏng', false, true],
]) {
  const coMat = nhanhChinh;                                   // rules:if
  const chay = coMat &amp;&amp; rule.when === 'on_failure' &amp;&amp; coJobHong;
  console.log(&#96;  &#36;{moTa.padEnd(30)} bao-loi: &#36;{!coMat ? 'không có trong pipeline' : chay ? 'CHẠY' : 'bỏ qua'}&#96;);
}</code></pre>
<div class="out">khoá cấp cao gitlab-ci.yml: stages, default, test, dong-goi, bao-loi
khoá cấp cao casc/slack.yaml: credentials, unclassified

MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when: on_failure, .post)
  nhánh mặc định, mọi job xanh   bao-loi: bỏ qua
  nhánh mặc định, test hỏng      bao-loi: CHẠY
  nhánh tính năng, test hỏng     bao-loi: không có trong pipeline</div>
<p>Giới hạn phải biết: GitLab <strong>không có biến sẵn</strong> nào cho kết quả pipeline trước (theo trang Predefined variables). Job trên để trống <code>KET_QUA_TRUOC</code>, nên đỏ lượt nào nó báo lượt đó. Muốn "chỉ khi đổi" thì dùng ô có sẵn của tích hợp, đừng tự viết. Webhook khai thành biến CI <code>WEBHOOK_URL</code> loại masked và protected.</p>
<table>
<thead><tr><th>Việc</th><th>Jenkins</th><th>GitLab CI</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Chỉ khi hỏng</td><td><code>post { failure }</code></td><td><code>when: on_failure</code></td><td><code>if: failure()</code></td></tr>
<tr><td>Chỉ khi đổi</td><td><code>changed</code>, <code>fixed</code> hoặc tự so</td><td>Ô "only when pipeline status changes"</td><td>Tự so bằng API</td></tr>
<tr><td>Chạy lại</td><td>Rebuild, Replay, Restart from Stage</td><td>Retry job / các job hỏng</td><td>Re-run job / failed jobs</td></tr>
</tbody>
</table>

<h3>Lịch sử build và xu hướng test: đọc để trả lời "đỏ từ bao giờ"</h3>
<p><strong>Build history</strong> (lịch sử các lượt chạy) nằm ở cột bên của trang job. Khi bước <code>junit</code> đã chạy qua vài lượt, trang job có thêm biểu đồ <strong>trend</strong> (xu hướng) số test qua/hỏng, và mỗi lượt có trang kết quả test. Đừng mở log trước. Đi theo thứ tự này:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trang job: build history</div><div class="lz-nsub">Lượt xanh cuối cùng là lượt nào? Lượt đỏ đầu tiên sau đó là lượt nào?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lượt đỏ đầu tiên: danh sách thay đổi</div><div class="lz-nsub">Commit nào mới vào ở đúng lượt đó, ai kích hoạt, tham số gì.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Test result và biểu đồ xu hướng</div><div class="lz-nsub">Test nào hỏng, hỏng mấy lượt rồi, tổng số test có tụt đột ngột không.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage View / đồ thị stage</div><div class="lz-nsub">Stage nào đỏ, stage nào chậm dần.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Console Output</div><div class="lz-nsub">Cuối cùng mới đọc log, và đã biết mình tìm gì.</div></div></div>
</div>
<p>Bước <code>junit</code> còn trả về bản tóm tắt dùng được trong script, với <code>totalCount</code>, <code>passCount</code>, <code>failCount</code>, <code>skipCount</code> (không chạy trong bài):</p>
<pre><code class="language-text">script {
  def kq = junit 'bao-cao/junit.xml'
  currentBuild.description = "test: &#36;{kq.passCount}/&#36;{kq.totalCount}, hỏng &#36;{kq.failCount}"
}</code></pre>
<p>Lịch sử không giữ mãi. <code>buildDiscarder(logRotator(numToKeepStr: '30', …))</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>) giữ đĩa gọn, nhưng giữ quá ít thì không còn lượt xanh cuối để so. Ở GitLab, kết quả JUnit hiện ở khung "Test summary" của merge request và tab "Tests" của pipeline; test từng hỏng trên nhánh mặc định trong 14 ngày được ghi số lần hỏng.</p>

<h3>Chạy thử từng bước 3: xu hướng từ báo cáo JUnit thật</h3>
<p>Giao diện vẽ biểu đồ từ chính các tệp XML. <code>03-xu-huong.mjs</code> sinh sáu báo cáo thật bằng bộ chạy test của Node, rồi trả lời hai câu: test nào đang hỏng từ bao giờ, test nào nghi chập chờn. Các lỗi được làm hỏng <strong>có chủ ý</strong> theo biến <code>HONG</code>.</p>
<pre><code class="language-javascript">// Sinh báo cáo JUnit THẬT cho 6 lượt build, rồi đọc xu hướng như người trực pipeline.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'b54-'));
// HONG: tên các test bị CỐ Ý làm hỏng ở lượt đó (giả cả lỗi thật lẫn test chập chờn)
fs.writeFileSync(path.join(tam, 'a.test.mjs'), &#96;
import { test } from 'node:test';
import assert from 'node:assert/strict';
const hong = (process.env.HONG ?? '').split(',');
test('trung-lich', () =&gt; assert.ok(!hong.includes('trung-lich')));
test('muon-thiet-bi', () =&gt; assert.ok(!hong.includes('muon-thiet-bi')));
test('doc-cam-bien', () =&gt; assert.ok(!hong.includes('doc-cam-bien')));
&#96;);
const builds = [
  { so: 31, sha: 'a1f', hong: '' },
  { so: 32, sha: 'a1f', hong: 'doc-cam-bien' },
  { so: 33, sha: 'a1f', hong: '' },
  { so: 34, sha: 'c07', hong: 'muon-thiet-bi' },
  { so: 35, sha: 'c07', hong: 'muon-thiet-bi' },
  { so: 36, sha: 'd92', hong: 'muon-thiet-bi,doc-cam-bien' },
];

try {
  const lichSu = new Map();   // tên test -&gt; [{ so, sha, qua }]
  console.log('build  commit  tổng  qua  hỏng');
  for (const b of builds) {
    const xml = path.join(tam, &#96;junit-&#36;{b.so}.xml&#96;);
    const env = { ...process.env, HONG: b.hong };
    delete env.NODE_TEST_CONTEXT;
    spawnSync(process.execPath, ['--test', '--test-reporter=junit', &#96;--test-reporter-destination=&#36;{xml}&#96;,
      path.join(tam, 'a.test.mjs')], { env });
    const ca = fs.readFileSync(xml, 'utf8').split('&lt;testcase ').slice(1).map((doan) =&gt; ({
      ten: doan.match(/name="([^"]*)"/)[1],
      qua: !doan.includes('&lt;failure '),
    }));
    for (const c of ca) {
      if (!lichSu.has(c.ten)) lichSu.set(c.ten, []);
      lichSu.get(c.ten).push({ so: b.so, sha: b.sha, qua: c.qua });
    }
    const hong = ca.filter((c) =&gt; !c.qua).length;
    console.log(&#96;#&#36;{b.so}    &#36;{b.sha}     &#36;{ca.length}     &#36;{ca.length - hong}    &#36;{hong}&#96;);
  }

  console.log('&#92;ntest            31→36    kết luận');
  for (const [ten, ds] of lichSu) {
    const vach = ds.map((x) =&gt; (x.qua ? '✓' : '✗')).join('');
    const chapChon = ds.some((x) =&gt; ds.some((y) =&gt; x.sha === y.sha &amp;&amp; x.qua !== y.qua));
    let tu = null;                                      // hỏng liên tục từ lượt nào
    for (let i = ds.length - 1; i &gt;= 0 &amp;&amp; !ds[i].qua; i--) tu = ds[i];
    const kl = [];
    if (tu) kl.push(&#96;đang hỏng từ #&#36;{tu.so} (commit &#36;{tu.sha})&#96;);
    if (chapChon) kl.push('từng đổi kết quả trên CÙNG commit: nghi chập chờn');
    console.log(&#96;&#36;{ten.padEnd(15)} &#36;{vach}   &#36;{kl.join(' · ') || 'ổn'}&#96;);
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">build  commit  tổng  qua  hỏng
#31    a1f     3     3    0
#32    a1f     3     2    1
#33    a1f     3     3    0
#34    c07     3     2    1
#35    c07     3     2    1
#36    d92     3     1    2

test            31→36    kết luận
trung-lich      ✓✓✓✓✓✓   ổn
muon-thiet-bi   ✓✓✓✗✗✗   đang hỏng từ #34 (commit c07)
doc-cam-bien    ✓✗✓✓✓✗   đang hỏng từ #36 (commit d92) · từng đổi kết quả trên CÙNG commit: nghi chập chờn</div>
<p><code>muon-thiet-bi</code> hỏng liền từ commit <code>c07</code>: đi xem commit đó. <code>doc-cam-bien</code> đỏ ở #36 nhưng từng đỏ rồi tự xanh trên cùng commit <code>a1f</code>: đừng vội đổ cho commit <code>d92</code>. Cũng nhìn cột "tổng": nếu nó tụt mà "hỏng" bằng 0 thì có thể ai đó đã bỏ bớt test.</p>

<h3>Blue Ocean: đã bị đánh dấu ngừng, vậy dùng gì thay</h3>
<p><strong>Blue Ocean</strong> là một giao diện khác cho Jenkins, vẽ pipeline thành sơ đồ, cài bằng plugin. Bạn có thể gặp nó trong tài liệu nội bộ cũ. Trạng thái đọc ngày 08/12/2026:</p>
<ul>
<li>Trang tài liệu Blue Ocean ghi nó <strong>deprecated từ tháng 7/2026</strong>, không nhận thêm sửa lỗi bảo mật hay tính năng.</li>
<li>Cũng trang đó và trang plugin lại có câu: chỉ còn cập nhật chọn lọc cho lỗi bảo mật lớn hoặc lỗi chức năng. Hai câu không khớp nhau. Cách đọc an toàn: <strong>đừng trông chờ bản vá</strong>.</li>
<li>Gợi ý thay: plugin <strong>Pipeline Graph View</strong> (đang được bảo trì, có đồ thị, log theo stage) và <strong>Pipeline: Stage View</strong>. Trang plugin nói đây không phải bản thay thế đầy đủ.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Giao diện cổ điển</span><span class="lz-v">Có sẵn: build history, Console Output, Replay, Restart from Stage</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline Graph View / Stage View</span><span class="lz-v">Plugin thêm hình vẽ stage vào giao diện cổ điển</span></div>
<div class="lz-layer"><span class="lz-k">Blue Ocean</span><span class="lz-v">Giao diện riêng, đã deprecated: không cài mới, lên kế hoạch gỡ</span></div>
<div class="lz-layer"><span class="lz-k">Jenkinsfile trong Git</span><span class="lz-v">Thứ thật sự định nghĩa pipeline; đổi giao diện không mất nó</span></div>
</div>
<p>Một cái bẫy phiên bản nằm ngay đây: bản Pipeline Graph View mới nhất lúc đọc đòi Jenkins 2.589, cao hơn bản LTS 2.580.3 của lab. Trước khi cài, xem phiên bản nào chạy được với controller của bạn, đúng quy trình ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>.</p>

<h3>Replay: thử sửa Jenkinsfile mà không tạo commit</h3>
<p><strong>Replay</strong> (chạy lại với mã đã sửa) mở mã pipeline của một lượt cũ trong khung soạn trên trình duyệt; bạn sửa, bấm Run, Jenkins tạo một lượt mới. Liên tưởng: viết nháp bằng bút chì lên bản in của lịch trình. Chạy thử được, nhưng bản gốc trong Git không đổi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở một lượt cũ</span><span class="lz-d">Menu trái → Replay.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sửa trong khung soạn</span><span class="lz-d">Cả mã shared library mà lượt đó nạp cũng sửa được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Run</span><span class="lz-d">Một lượt mới, số build mới, trong lịch sử.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chép ngược vào Git</span><span class="lz-d">Commit, mở merge request. Không làm bước này thì sửa đổi coi như mất.</span></div>
</div>
<p>Theo trang Pipeline Development:</p>
<ul>
<li>Gọi nhiều lần trên cùng một lượt được, cả khi lượt đó còn đang chạy (miễn Groovy đúng cú pháp và đã bắt đầu).</li>
<li>Lượt hỏng vì <strong>sai cú pháp</strong> thì không Replay được, và cũng không lấy lại được mã đã dán vào. Giữ bản sửa ở máy trước khi bấm Run.</li>
<li>Quyền riêng tên <strong>Run / Replay</strong>, và ai có <strong>Job / Configure</strong> thì có luôn. Người chỉ có Job / Build thấy nút đổi thành "Rebuild": chạy lại y nguyên định nghĩa cũ.</li>
<li>Lượt Replay có thể cư xử khác lượt thường, ví dụ thông tin commit ở pipeline không phải multibranch.</li>
</ul>
<p>Kiểm cú pháp trước khi thử bằng linter (bộ soát lỗi cú pháp), đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>.</p>

<h3>Restart from Stage: chạy lại từ giữa, với đúng đầu vào cũ</h3>
<p><strong>Restart from Stage</strong> (chạy lại từ một stage) không cho sửa mã. Nó tạo lượt mới, bỏ qua các stage đứng trước, và dùng <strong>đúng đầu vào cũ</strong>: cùng commit, cùng tham số. Chỉ Declarative, chỉ sau khi lượt đã xong. Trang Running Pipelines nêu: chỉ chọn được stage cấp trên cùng; stage cha của nhóm <code>parallel</code> hoặc nhóm stage lồng nhau không chọn được; stage bị bỏ qua vì stage trước hỏng cũng không, còn stage bị <code>when</code> bỏ qua thì được.</p>
<p>Bấm ở đâu, ví dụ muốn chạy lại từ stage <code>Thu goi</code> của Jenkinsfile bài này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở một lượt đã xong</span><span class="lz-d">Từ build history, bấm vào số build.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Restart from Stage</span><span class="lz-d">Mục này nằm ở menu trái của lượt đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn stage</span><span class="lz-d">Chọn <code>Thu goi</code> trong danh sách.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Run</span><span class="lz-d">Lượt mới bỏ qua <code>Test</code> và <code>Dong goi</code>.</span></div>
</div>
<table>
<thead><tr><th>Cách chạy lại</th><th>Mã pipeline</th><th>Commit</th><th>Chạy những stage nào</th></tr></thead>
<tbody>
<tr><td>Build Now</td><td>Theo cấu hình hiện tại</td><td>Mới nhất của nhánh</td><td>Tất cả</td></tr>
<tr><td>Rebuild</td><td>Như lượt cũ</td><td>Thường theo lượt cũ (xem dưới bảng)</td><td>Tất cả</td></tr>
<tr><td>Replay</td><td>Bạn sửa tay</td><td>Thường theo lượt cũ (xem dưới bảng)</td><td>Tất cả (theo mã đã sửa)</td></tr>
<tr><td>Restart from Stage</td><td>Như lượt cũ</td><td>Theo lượt cũ</td><td>Từ stage chọn trở đi</td></tr>
</tbody>
</table>
<p>Riêng Replay và Rebuild: trang Pipeline Development lưu ý pipeline <em>không</em> phải multibranch có thể nhận thông tin commit khác lượt gốc. Đừng đoán, hãy đọc dòng checkout trong log của lượt mới.</p>
<p>Cái giá của việc bỏ qua stage đầu: tệp do chúng tạo ra không tự có mặt. <strong>Stash</strong> (gói tệp tạm chuyển giữa các stage, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">bài 2.3</a>) mặc định bị xoá khi lượt kết thúc. <code>preserveStashes(buildCount: 5)</code> giữ stash của vài lượt xong gần nhất (từ 1 tới 50).</p>

<h3>Chạy thử từng bước 4: stage nào chọn được, stash còn không</h3>
<p>Lượt #41 giả, lưu thành <code>build-41.json</code>:</p>
<pre><code class="language-json">{
  "so": 41, "commit": "c07", "preserveStashes": 5,
  "stages": [
    { "ten": "Test",     "ketQua": "XANH" },
    { "ten": "Dong goi", "ketQua": "XANH", "stash": "goi" },
    { "ten": "Quet",     "ketQua": "BO_QUA_WHEN" },
    { "ten": "Kiem tra", "ketQua": "XANH", "parallel": ["lint", "kieu"] },
    { "ten": "Deploy",   "ketQua": "DO", "unstash": "goi" },
    { "ten": "Smoke",    "ketQua": "BO_QUA_DO_HONG" }
  ]
}</code></pre>
<pre><code class="language-javascript">// Stage nào được "Restart from Stage", và chạy lại thì lấy được gì? Quy tắc: trang Running Pipelines.
import fs from 'node:fs';

const build = JSON.parse(fs.readFileSync(new URL('./build-41.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/running-pipelines');
console.log(&#96;build #&#36;{build.so}, commit &#36;{build.commit}&#96;);
for (const s of build.stages) {
  let lyDo = null;
  if (s.parallel) lyDo = 'stage cha của nhóm parallel';
  else if (s.ketQua === 'BO_QUA_DO_HONG') lyDo = 'bị bỏ qua vì stage trước hỏng';
  console.log(&#96;  &#36;{s.ten.padEnd(9)} &#36;{s.ketQua.padEnd(15)} &#36;{lyDo ? 'KHÔNG chọn được: ' + lyDo : 'chọn được'}&#96;);
}

function chayLai(tu, giuStash, luotXongMoiNhat) {
  const i = build.stages.findIndex((s) =&gt; s.ten === tu);
  console.log(&#96;&#92;nchạy lại từ "&#36;{tu}" · preserveStashes=&#36;{giuStash || 'không đặt'} · lượt xong mới nhất #&#36;{luotXongMoiNhat}&#96;);
  console.log(&#96;  bỏ qua: &#36;{build.stages.slice(0, i).map((s) =&gt; s.ten).join(', ')}&#96;);
  console.log(&#96;  mã vẫn là commit &#36;{build.commit}, tham số như lượt #&#36;{build.so}&#96;);
  const can = build.stages[i].unstash;
  if (!can) return;
  const con = giuStash &gt; 0 &amp;&amp; build.so &gt; luotXongMoiNhat - giuStash;
  console.log(&#96;  unstash '&#36;{can}': &#36;{con ? 'còn — chạy tiếp được' : 'KHÔNG CÒN — stage hỏng ngay'}&#96;);
}
chayLai('Deploy', 0, 42);
chayLai('Deploy', build.preserveStashes, 42);
chayLai('Deploy', build.preserveStashes, 47);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/running-pipelines
build #41, commit c07
  Test      XANH            chọn được
  Dong goi  XANH            chọn được
  Quet      BO_QUA_WHEN     chọn được
  Kiem tra  XANH            KHÔNG chọn được: stage cha của nhóm parallel
  Deploy    DO              chọn được
  Smoke     BO_QUA_DO_HONG  KHÔNG chọn được: bị bỏ qua vì stage trước hỏng

chạy lại từ "Deploy" · preserveStashes=không đặt · lượt xong mới nhất #42
  bỏ qua: Test, Dong goi, Quet, Kiem tra
  mã vẫn là commit c07, tham số như lượt #41
  unstash 'goi': KHÔNG CÒN — stage hỏng ngay

chạy lại từ "Deploy" · preserveStashes=5 · lượt xong mới nhất #42
  bỏ qua: Test, Dong goi, Quet, Kiem tra
  mã vẫn là commit c07, tham số như lượt #41
  unstash 'goi': còn — chạy tiếp được

chạy lại từ "Deploy" · preserveStashes=5 · lượt xong mới nhất #47
  bỏ qua: Test, Dong goi, Quet, Kiem tra
  mã vẫn là commit c07, tham số như lượt #41
  unstash 'goi': KHÔNG CÒN — stage hỏng ngay</div>
<p>Mô phỏng chỉ áp các câu quy tắc nêu trên; nó bỏ qua agent, workspace, quyền, và cách Jenkins thật dọn stash. Hai dòng đáng nhớ: không đặt <code>preserveStashes</code> thì <code>unstash</code> ở lượt chạy lại không có gì để lấy; và "mã vẫn là commit c07" dù nhánh chính có thể đã đi xa hơn.</p>
<div class="callout danger"><p><strong>Chạy lại stage Deploy của một lượt cũ là đưa mã cũ lên.</strong> Đó có thể là rollback (quay lui) có chủ ý. Nếu không chủ ý, bạn vừa ghi đè bản mới bằng bản cũ. Trước khi bấm, đọc commit của lượt đó và so với commit đang chạy. cuongthai.com từng gặp một lỗi họ hàng (23/09/2026): script deploy đẩy lên GitHub <code>HEAD</code> (commit mới nhất đang đứng) tại lúc đẩy, thay vì commit đã deploy, làm 26 commit chưa deploy lọt lên. Sửa bằng cách chốt SHA (mã commit) ngay lúc bắt đầu và chỉ đẩy đúng SHA đó. Họ hàng ở chỗ: "commit mình tưởng" và "commit thật sự được dùng" là hai commit khác nhau.</p></div>
<p>GitHub Actions cũng chạy lại với cùng commit và ref của lần đầu, trong vòng 30 ngày, tối đa 50 lần, và dùng quyền của người kích hoạt <em>ban đầu</em>. GitLab cho Retry một job đã xong: job mới có ID mới, chạy cùng tham số và biến như job gốc.</p>

<h3>Làm trên Jenkins lab của bạn</h3>
<p>Một "kênh chat" giả chạy trên máy bạn, lưu thành <code>nghe.mjs</code>:</p>
<pre><code class="language-javascript">// "Kênh chat" giả để thử trên máy bạn: in mọi tin nhận được, tự tắt sau 15 phút.
import http from 'node:http';

const server = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (c) =&gt; (than += c));
  req.on('end', () =&gt; { console.log(new Date().toLocaleTimeString(), than); res.end('ok'); });
});
server.listen(20420, '127.0.0.1', () =&gt; console.log('đang nghe 127.0.0.1:20420'));
setTimeout(() =&gt; server.close(), 15 * 60 * 1000);</code></pre>
<pre><code class="language-bash">cd jgc-lab/b54 &amp;&amp; node nghe.mjs                  # giữ cửa sổ này mở

# cửa sổ khác: đưa script vào repo mẫu, trên nhánh riêng
cd jgc-lab/labflow
git switch -c b54
cp ../b54/ci/thong-bao.mjs ci/
cp ../b25/ci/test-bao-cao.sh ../b25/ci/dong-goi.sh ci/      # hai script của bài 2.5
chmod +x ci/*.sh
cp ../b54/Jenkinsfile Jenkinsfile
git add ci Jenkinsfile
git commit -m "ci: thong bao khi trang thai doi"
git push -u origin b54</code></pre>
<p><strong><code>nghe.mjs</code> tự tắt sau 15 phút.</strong> Bốn lượt kèm commit, push có thể lâu hơn thế. Khi đó tin không tới, dù pipeline không sai. Nếu console build in <code>CẢNH BÁO: không gửi được</code>, chạy lại <code>node nghe.mjs</code>, xoá đúng lượt vừa mất tin (mở lượt đó → Delete build), rồi làm lại lượt đó bằng Build Now. Phải xoá trước: nếu không, lượt làm lại so với chính lượt mất tin, thấy kết quả giống nhau nên im.</p>
<p>Trong Jenkins (<code>http://127.0.0.1:8080</code>): tạo credential kiểu <em>Secret text</em>, ID <code>webhook-chat</code>, giá trị <code>http://host.docker.internal:20420/hook-gia</code> (tên mà container dùng để gọi về máy bạn trên Docker Desktop). Tạo job Pipeline đọc Jenkinsfile từ nhánh <code>b54</code>, rồi chạy bốn lượt: (1) xanh; (2) thêm test hỏng của bài 2.5 bằng <code>node ../b25/them-test-hong.mjs .</code>, commit và push; (3) chạy thêm lần nữa, không đổi gì; (4) xoá <code>test/ten-phong.test.mjs</code>, commit và push. Job này không tự chạy khi push nếu bạn chưa cấu hình trigger: bấm Build Now.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, không dùng Docker) — trên máy bạn, cần thấy:</strong> lượt 1 console in "không báo"; lượt 2 cửa sổ <code>nghe.mjs</code> nhận một tin <code>[HỎNG]</code> (script test thoát khác 0 nên build đỏ); lượt 3 không có tin; lượt 4 nhận tin "ĐÃ SỬA". Sau đó mở lượt 4, bấm Replay ở menu trái; trong khung Replay, thêm dòng <code>sh 'echo thu-replay'</code> vào <code>steps</code> của stage <code>Thu goi</code>, bấm Run, rồi kiểm rằng Jenkinsfile trong Git không đổi. Tiếp theo thử Restart from Stage: mở lượt 4 (đã xong) → menu trái "Restart from Stage" → chọn stage <code>Thu goi</code> → Run. Linux không dùng Docker Desktop: <code>host.docker.internal</code> cần khai thêm và <code>nghe.mjs</code> đang chỉ nghe 127.0.0.1, nên xem trang Docker về mạng trước. <strong>Đạt khi:</strong> bốn lượt cho đúng hai tin, và lượt Restart chạy qua <code>unstash</code>.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Checkout hỏng, agent không có Node?</strong> Bước gửi tin trong <code>post</code> cũng hỏng theo: đúng lúc cần báo thì im. Với job quan trọng, giữ thêm một đường báo không phụ thuộc repo (thư <code>mail</code> trong <code>post { failure }</code>).</li>
<li><strong>Controller chết hẳn?</strong> Không pipeline nào gửi được gì. Phải có giám sát từ bên ngoài (<a href="/courses/observability-monitoring">khoá observability</a>).</li>
<li><strong>Restart một lượt cũ đã xanh trong khi nhánh chính đang đỏ?</strong> Lượt mới có số lớn nhất, nên script có thể báo "ĐÃ SỬA" dù mã mới nhất vẫn hỏng. Đọc commit trong lượt trước khi tin tin nhắn.</li>
<li><strong>Đội muốn nhắc nếu đỏ quá lâu?</strong> Đừng quay lại "báo mỗi lượt". Dùng một job theo lịch, mỗi sáng nhắc một lần nếu vẫn đỏ.</li>
</ul>

<h3>Góc kẻ xấu</h3>
<ul>
<li><strong>Webhook URL là bí mật.</strong> Tài liệu Slack nói URL chứa một khoá. Ai có nó đăng được tin vào kênh, ví dụ tin giả "build hỏng, đăng nhập lại ở đây". Phòng: để trong credential/biến masked; lộ thì thu hồi và tạo cái mới.</li>
<li><strong>Replay là sửa mã chạy mà không qua review.</strong> Người có Run / Replay có thể đổi pipeline để dùng credential mà job đó thấy, và che log không cản được (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>). Job / Configure kéo theo Replay, nên cấp hai quyền này như cấp quyền vào bí mật; phân quyền ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>.</li>
<li><strong>Đính kèm log vào email</strong> (<code>attachLog</code>) gửi log ra khỏi Jenkins. Log có thể chứa thứ không nên rời máy chủ. Gửi link, đừng gửi log.</li>
<li><strong>Plugin thông báo cũng là plugin.</strong> Trang plugin Email Extension liệt kê một cảnh báo đọc tệp tuỳ ý công bố ngày 27/05/2026 cho các bản cũ. Cập nhật nó như mọi plugin khác.</li>
</ul>

<h3>cuongthai.com đang làm thế nào, và khi nào mới đáng</h3>
<p>cuongthai.com deploy bằng một script chạy tay, nên người bấm đang ngồi nhìn kết quả: smoke test (gọi các route cốt lõi) đỏ là thấy ngay. Chỗ đó chưa cần "chỉ báo khi đổi". Việc chạy theo lịch, như job dọn đĩa hằng tuần, mới là loại hỏng âm thầm: không ai ngồi nhìn, nên một tin khi hỏng là đáng. Thông báo kiểu bài này đáng làm khi pipeline chạy mà không ai chờ, hoặc nhiều người cùng đẩy vào một nhánh.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Logic gửi tin nằm trong <strong>shared library</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>), mỗi repo chỉ gọi một bước và khai kênh.</li>
<li>Kênh riêng cho tin CI; nhánh chính và deploy production báo to, nhánh tính năng chỉ báo cho người đẩy.</li>
<li>Replay dùng để thử nhanh trên job thử; job production thường không cấp Configure/Replay cho mọi người.</li>
<li>Gặp Blue Ocean trên hệ thống cũ: ghi vào danh sách nợ kỹ thuật, thử Pipeline Graph View, gỡ theo kế hoạch.</li>
<li>Intern hay được giao: "kênh ồn quá, sửa đi", "build đỏ từ hôm nào", "thêm junit để thấy test hỏng".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Bạn muốn chỉ báo khi build đổi trạng thái, làm thế nào?"</strong> Trả lời mẫu: dùng <code>post { changed }</code> hoặc <code>fixed</code>/<code>regression</code> trong Declarative; GitLab có ô "Notify only when pipeline status changes". <em>Đào sâu:</em> "Có lượt bị huỷ chen giữa thì sao?" Cả <code>fixed</code> lẫn <code>regression</code> đều bị đánh lừa, vì chỉ so với lượt đã xong liền trước: đỏ → huỷ → xanh thì <code>fixed</code> không chạy; xanh → huỷ → đỏ thì <code>regression</code> không chạy ở lượt đỏ. Cần tự lùi tới lượt có kết quả thật. <em>Lỗi hay gặp:</em> đặt thông báo trong <code>always</code>.</p>
<p><strong>2 (fresher). "Replay khác Restart from Stage thế nào?"</strong> Trả lời mẫu: Replay cho sửa mã pipeline và chạy lại, không đụng Git; Restart from Stage giữ nguyên mã và đầu vào, bỏ qua các stage trước. <em>Đào sâu:</em> "Restart mà <code>unstash</code> hỏng, vì sao?" Stash bị xoá khi lượt kết thúc nếu không đặt <code>preserveStashes</code>. <em>Lỗi hay gặp:</em> tưởng Replay đã lưu sửa đổi vào Jenkinsfile.</p>
<p><strong>3 (1–2 năm). "Nhánh chính đỏ từ lâu, bạn điều tra thế nào?"</strong> Trả lời mẫu: tìm lượt xanh cuối và lượt đỏ đầu tiên, xem thay đổi giữa hai lượt, xem trang test để tách lỗi liên tục với chập chờn, rồi mới đọc log. <em>Đào sâu:</em> "Vì sao không đọc log trước?" Lượt mới nhất có thể chồng nhiều lỗi; lượt đỏ đầu tiên chỉ ra nguyên nhân gốc rõ hơn. <em>Lỗi hay gặp:</em> bấm chạy lại cho tới khi xanh.</p>
<p><strong>4 (3+ năm). "Replay có rủi ro gì trên controller dùng chung nhiều đội?"</strong> Trả lời mẫu: nó chạy mã chưa review với credential của job; nên tách folder theo đội, hạn chế Configure/Replay trên job production, giữ dấu vết ai chạy gì, và đưa thay đổi qua merge request. <em>Đào sâu:</em> "Vì sao che log không đủ?" Vì mã sửa được có thể biến đổi giá trị trước khi in hoặc gửi đi. <em>Lỗi hay gặp:</em> chỉ nói "chỉ admin mới vào Jenkins" mà không biết Configure kéo theo Replay.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-trang-thai.mjs</code>. Thêm vào cuối <code>lich-su.json</code> hai lượt <code>{ "so": 41, "ketQua": "ABORTED" }</code> và <code>{ "so": 42, "ketQua": "SUCCESS" }</code>. Đoán trước dòng tổng, rồi chạy lại.</li>
<li>Trong <code>build-41.json</code>, đổi <code>preserveStashes</code> từ 5 thành 10, chạy <code>node 04-restart.mjs</code> và giải thích vì sao trường hợp cuối đổi kết quả.</li>
<li>Chạy <code>node 02-gui-thu.mjs</code>. Mở <code>ci/thong-bao.mjs</code>, bỏ hàm <code>sach</code> khỏi tên job, chạy lại, nhìn dòng của lượt 4, rồi trả nó về.</li>
<li>Nếu đã dựng lab: làm mục "Làm trên Jenkins lab của bạn".</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>changed=9</code> và <code>theo thong-bao.mjs=5</code> (hai lượt thêm làm <code>changed</code> kêu hai lần, script im cả hai); bước 2 dòng cuối đổi thành "còn — chạy tiếp được"; bước 3 bạn thấy <code>&lt;!channel&gt;</code> đi nguyên vẹn tới kênh khi thiếu hàm làm sạch.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Notification (thông báo)</span><span class="v">Tin pipeline tự gửi ra email hoặc kênh chat.</span></div>
<div class="kv"><span class="k">Webhook (đường dẫn nhận tin)</span><span class="v">URL bí mật; POST dữ liệu vào đó là tin hiện lên kênh.</span></div>
<div class="kv"><span class="k">Trend (xu hướng)</span><span class="v">Số test qua/hỏng qua nhiều lượt build.</span></div>
<div class="kv"><span class="k">Deprecated (đã đánh dấu ngừng)</span><span class="v">Còn cài được nhưng không nên dùng mới.</span></div>
<div class="kv"><span class="k">Replay (chạy lại có sửa)</span><span class="v">Sửa mã pipeline của một lượt cũ và chạy, không ghi vào Git.</span></div>
<div class="kv"><span class="k">Restart from Stage (chạy lại từ stage)</span><span class="v">Lượt mới, đầu vào cũ, bỏ qua các stage trước.</span></div>
<div class="kv"><span class="k">Stash (gói tệp tạm)</span><span class="v">Chuyển tệp giữa các stage; giữ sau khi xong cần <code>preserveStashes</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chỉ báo khi tình hình đổi; tin "vẫn ổn" làm người ta tắt kênh.</li>
<li><code>changed</code>, <code>fixed</code>, <code>regression</code> so với lượt đã xong ngay trước, kể cả lượt bị huỷ.</li>
<li>Gửi tin hỏng không được đổi kết quả build, và URL webhook phải được giữ như mật khẩu.</li>
<li>Điều tra từ lượt đỏ đầu tiên và trang test, log đọc sau cùng.</li>
<li>Blue Ocean đã deprecated; dùng giao diện cổ điển cùng Pipeline Graph View hoặc Stage View.</li>
<li>Replay để thử rồi chép về Git; Restart from Stage chạy đúng commit cũ, nên cẩn thận với stage deploy.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Mục post (changed, fixed, regression) và options (buildDiscarder, preserveStashes).</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/running-pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Running Pipelines</span><span class="lc-sub">Restart from Stage: stage nào chọn được, giữ stash ra sao.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">✏️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">Replay: quyền, giới hạn; và linter.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/blueocean/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Blue Ocean</span><span class="lc-sub">Thông báo trạng thái và plugin được gợi ý thay thế.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-graph-view/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸</span>
  <span class="lc-body"><span class="lc-title">Plugin Pipeline Graph View</span><span class="lc-sub">Xem tính năng và phiên bản Jenkins tối thiểu trước khi cài.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/integrations/pipeline_status_emails/" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline status emails</span><span class="lc-sub">Bật thông báo email, chỉ khi hỏng hoặc khi đổi trạng thái.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Authentication and authorization: matrix security, folders, SSO|||5.5 — Xác thực và phân quyền: matrix security, folder, SSO",
      slug: "jgc-5-5-quyen",
      type: "LESSON",
      isFreePreview: true,
      description: "Tắt đăng ký tự do, chia quyền Jenkins theo folder và đội bằng matrix, đăng nhập qua LDAP/SSO và bật audit trail để biết ai đã làm gì.",
      content: `${SL('jgc-05-5')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Authentication and authorization</span>
<h2>A shared Jenkins is safe only when each person can touch just their own team's part</h2>
<p class="lead">This lesson answers: who may get into Jenkins, what they may do once inside, how to stop the web team from pressing another team's deploy job, and where to look up "who did it" afterwards. You will be able to read a matrix permission table, split permissions by folder, understand an SSO/LDAP configuration and switch on an activity log.</p>

<p>First week of an internship: you log into the project's Jenkins and see no jobs. You message your team lead. There are two kinds of reply. One: "I'll just give you admin, it's quicker". Two: "are you in the <code>doi-web</code> group yet?". This lesson shows why the second is the right one.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1</a> and <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">9.2 — RBAC</a>: <strong>authentication</strong> answers "who are you", <strong>authorization</strong> answers "what may you do", and RBAC (role-based access control) grants permissions to roles instead of to each person. We do not re-teach the model here. We show where Jenkins puts those two questions and which spots are easy to misconfigure.</p></div>

<h3>Two different locks: security realm and authorization strategy</h3>
<p>Picture a taxi dispatch office. The <strong>security realm</strong> (the source that checks names and passwords) is the guard at the gate, who only checks badges. The <strong>authorization strategy</strong> is the board saying who may hold the key to which room. Being let through the gate does not mean you can open the accounting room.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A request arrives</span><span class="lz-d">A browser, curl or a webhook calls a Jenkins path.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Security realm</span><span class="lz-d">Who are you? Not logged in means you carry the special name <code>anonymous</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Authorization strategy</span><span class="lz-d">Does that name, or one of its groups, hold the needed permission on this object?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Do it or refuse</span><span class="lz-d">Allowed: the action runs. Otherwise it is blocked.</span></div>
</div>
<p>Both settings live under <em>Manage Jenkins → Security</em>, and in a JCasC file (Jenkins configured by YAML, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>) they are <code>jenkins.securityRealm</code> and <code>jenkins.authorizationStrategy</code>.</p>
<table>
<thead><tr><th>Security realm (who?)</th><th>Used when</th></tr></thead>
<tbody>
<tr><td>Jenkins' own user database</td><td>Labs, very small teams</td></tr>
<tr><td>LDAP (protocol for looking up an organisation's user directory)</td><td>The company already runs a directory server</td></tr>
<tr><td>SSO via OpenID Connect or SAML (single sign-on for many systems)</td><td>The company has a shared identity provider</td></tr>
<tr><td>Unix user/group, or delegation to the servlet container</td><td>Legacy setups, rare for new ones</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Authorization strategy (what?)</th><th>Consequence</th></tr></thead>
<tbody>
<tr><td>Anyone can do anything</td><td>Everyone has full control, including people not logged in. The docs forbid it outside local test machines.</td></tr>
<tr><td>Legacy mode</td><td>The "admin" role has full control, everyone else including anonymous can read. Also advised against.</td></tr>
<tr><td>Logged-in users can do anything</td><td>Logging in means full control. Acceptable only when every account is fully trusted.</td></tr>
<tr><td>Matrix-based security</td><td>Each permission granted per user or group, for the whole Jenkins.</td></tr>
<tr><td>Project-based Matrix Authorization</td><td>The same, plus separate permissions per job, folder and agent.</td></tr>
</tbody>
</table>
<p>The last two rows come from the <strong>Matrix Authorization Strategy</strong> plugin (id <code>matrix-auth</code>; version 3.3 as read on 08/12/2026). The Jenkins docs suggest matrix security as the starting point for production.</p>

<h3>Switch off self sign-up before anything else</h3>
<p>Jenkins' own user database can offer a <strong>sign up</strong> form. If that form is open on a server set to "Logged-in users can do anything", a stranger only has to fill it in to become an administrator. The Access Control documentation warns about exactly this combination.</p>
<p>Moving to matrix security does not end the story. The special group <code>authenticated</code> means "anyone who is logged in". If that group holds <code>Overall/Read</code> and sign-up is open, a stranger grants themselves <code>Overall/Read</code>.</p>
<p><strong>The attacker's view.</strong> "Read only" sounds harmless. The Jenkins Security Advisory of 24/01/2024 (CVE-2024-23897, Critical) shows it is not: through the CLI (command-line interface), an attacker with <code>Overall/Read</code> could read <strong>entire</strong> files on the controller; without it, they could still read the first few lines. Defence: patch according to advisories (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>) <em>and</em> do not hand <code>Overall/Read</code> to strangers. The two layers back each other up.</p>
<p>In JCasC the key you want is <code>securityRealm.local.allowsSignup: false</code>. People who are not logged in (<code>anonymous</code>) should get no permissions either.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it's all internal, leave sign-up open so nobody has to create accounts".</strong> "Internal" often includes client machines, guest Wi-Fi, a partner's VPN, and a compromised container on the same network. A self-made account is also not tied to the company directory, so nobody disables it when the person leaves. Avoid it: turn sign-up off; accounts come from LDAP/SSO.</p></div>

<h3>Matrix security: reading a permission table</h3>
<p>A <strong>matrix</strong> is a table: rows are users or groups, columns are permissions, a ticked cell means allowed. Permission names are written <code>Category/Action</code>.</p>
<table>
<thead><tr><th>Permission</th><th>What it allows</th></tr></thead>
<tbody>
<tr><td><code>Overall/Read</code></td><td>Getting into Jenkins. A prerequisite for most other permissions.</td></tr>
<tr><td><code>Overall/Administer</code></td><td>Everything: installing plugins, the Script Console, running commands on the controller.</td></tr>
<tr><td><code>Job/Read</code></td><td>Seeing a job (implies <code>Job/Discover</code>).</td></tr>
<tr><td><code>Job/Build</code>, <code>Job/Cancel</code></td><td>Pressing run, pressing abort.</td></tr>
<tr><td><code>Job/Configure</code></td><td>Editing a job (implies <code>Run/Replay</code>: re-running with an edited Jenkinsfile).</td></tr>
<tr><td><code>Job/Workspace</code></td><td>Viewing files in a build's working directory.</td></tr>
<tr><td><code>Credentials/Create</code>, <code>/Update</code></td><td>Adding and editing secrets (present when the Credentials plugin is installed).</td></tr>
</tbody>
</table>
<p>Three rules to memorise:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Rule 1: only add</span><span class="lz-v">Your permissions are the union of what is granted to your name, your groups, <code>authenticated</code> and <code>anonymous</code>. There is no "deny" cell.</span></div>
<div class="lz-layer"><span class="lz-k">Rule 2: front door first</span><span class="lz-v">Without <code>Overall/Read</code>, most other permissions cannot be used.</span></div>
<div class="lz-layer"><span class="lz-k">Rule 3: permissions imply others</span><span class="lz-v">Granting <code>Job/Configure</code> also grants Replay. <code>Overall/Administer</code> implies almost everything.</span></div>
</div>
<p>Why Replay is scary: whoever can edit a Jenkinsfile can make the pipeline use any credential that job can see, and log masking does not stop it (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>). Two more permissions are often lumped together: <code>Overall/Manage</code> lets someone manage part of the configuration without being an administrator; <code>Overall/SystemRead</code> gives a read-only view of system configuration. According to the Permissions page, <code>Overall/Manage</code> is <strong>enabled by default since Jenkins 2.542</strong> (this lab uses 2.580.3); older versions have to switch it on separately, with the <code>manage-permission</code> plugin or the system property (a Java startup setting) <code>jenkins.security.ManagePermission=true</code>. <code>Overall/SystemRead</code> is <strong>not enabled</strong> by default: switch it on with the <code>extended-read-permission</code> plugin or <code>jenkins.security.SystemReadPermission=true</code>.</p>

<h3>Permissions per folder and team: one compartment each</h3>
<p>A <strong>folder</strong> (from the <code>cloudbees-folder</code> plugin) groups jobs the way a directory groups files, and folders can nest. It is also the scope for a team's credentials (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>) and for its own permissions. Picture an office building: your badge opens the shared entrance, and each team's floor has its own lock.</p>
<p>For a folder to carry its own permissions, the global strategy must be <strong>Project-based</strong> (<code>projectMatrix</code>). Each folder chooses how it <strong>inherits</strong> (takes permissions from above):</p>
<table>
<thead><tr><th>In the UI</th><th>Name in code</th><th>What the folder receives</th></tr></thead>
<tbody>
<tr><td>Inherit permissions (default)</td><td><code>inheriting</code></td><td>The parent's permissions + global + its own rows</td></tr>
<tr><td>Inherit global configuration only</td><td><code>inheritingGlobal</code></td><td>Global + its own, ignoring the parent folder</td></tr>
<tr><td>Do not inherit permissions</td><td><code>nonInheriting</code></td><td>Only its own rows (administrators can still get in)</td></tr>
</tbody>
</table>
<p>The LabFlow permission tree used in this lesson:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Global</div><div class="lz-nsub">devops: Administer · authenticated: Overall/Read only</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web (inherits)</div><div class="lz-nsub">doi-web (web team): Read, Build, Cancel · lan (team lead): also Configure</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">web/deploy-prod (does not inherit)</div><div class="lz-nsub">only lan: Read, Build</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">mobile (inherits)</div><div class="lz-nsub">doi-mobile (mobile team): Read, Build, Cancel</div></div></div>
</div>
<p>A warning from the plugin page: someone allowed to <em>configure</em> a folder can grant themselves every other permission on that folder. So do not hand folder-level <code>Job/Configure</code> to a whole team.</p>
<p>If a company wants named roles ("developer", "release manager") applied by name pattern or folder list, there is an alternative plugin, <strong>Role-based Authorization Strategy</strong> (<code>role-strategy</code>). Learn whichever your project uses; "least privilege, per team" stays the same.</p>

<h3>Try it 1: write expectations first, then trust the table</h3>
<p>Eyeballing a grid of ticks misses things. The professional habit: write down "who may, who may not" first, then check it automatically (the same idea as <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Web Security 3.4 — testing authorization</a>). Inside <code>jgc-lab</code> (needs the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, with <code>npm install js-yaml@4</code> done in 5.2), create the directory <code>b55/casc</code> (all files of this lesson live under <code>b55</code>). File <code>b55/mo-hinh.yaml</code> (the model):</p>
<pre><code class="language-yaml"># LabFlow permission model (this lesson's own format, NOT a file Jenkins reads)
chienLuoc: projectMatrix
nguoi:
  hoa: [devops]
  lan: [doi-web]
  cuong: [doi-web]
  minh: [doi-mobile]
toanCuc:
  - group: devops
    permissions: [Overall/Administer]
  - group: authenticated
    permissions: [Overall/Read]
thuMuc:
  web:
    keThua: inheriting
    entries:
      - group: doi-web
        permissions: [Job/Read, Job/Build, Job/Cancel]
      - user: lan
        permissions: [Job/Configure]
  web/deploy-prod:
    keThua: nonInheriting
    entries:
      - user: lan
        permissions: [Job/Read, Job/Build]
  mobile:
    keThua: inheriting
    entries:
      - group: doi-mobile
        permissions: [Job/Read, Job/Build, Job/Cancel]</code></pre>
<p>File <code>b55/ky-vong.yaml</code> (the expectations):</p>
<pre><code class="language-yaml"># Each line: who, where, which permission, expected allowed or not
- [cuong, web, Job/Build, true]
- [cuong, web, Job/Configure, false]
- [cuong, web/deploy-prod, Job/Build, false]
- [lan, web, Run/Replay, true]
- [lan, web/deploy-prod, Job/Build, true]
- [lan, web/deploy-prod, Job/Configure, false]
- [minh, web, Job/Read, false]
- [minh, mobile, Job/Build, true]
- [khach, web, Job/Read, false]
- [hoa, web/deploy-prod, Job/Configure, true]</code></pre>
<p>Save the program below as <code>jgc-lab/01-quyen.mjs</code>. It simulates only the three inheritance modes, the <code>authenticated</code>/<code>anonymous</code> groups, the <code>Overall/Read</code> prerequisite and Configure→Replay. It <strong>ignores</strong> view/agent permissions, letter case, and which identity a build runs as.</p>
<pre><code class="language-javascript">// SIMULATION of how matrix-auth adds up permissions. Not a real Jenkins.
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'b55/mo-hinh.yaml';
const m = yaml.load(fs.readFileSync(tep, 'utf8'));
const kyVong = yaml.load(fs.readFileSync('b55/ky-vong.yaml', 'utf8'));

// One person carries several names: self, groups, authenticated, anonymous
function cacTen(ai) {
  const ten = ['group:anonymous'];
  if (m.nguoi[ai]) ten.push('user:' + ai, 'group:authenticated', ...m.nguoi[ai].map((n) =&gt; 'group:' + n));
  return new Set(ten);
}
const cap = (entries, ten) =&gt; entries
  .filter((e) =&gt; ten.has(e.user ? 'user:' + e.user : 'group:' + e.group))
  .flatMap((e) =&gt; e.permissions);

// Effective permissions in a folder: only ADD, there is no "deny" line
function quyenTai(duong, ten) {
  const toanCuc = cap(m.toanCuc, ten);
  if (m.chienLuoc === 'globalMatrix' || !duong) return new Set(toanCuc);
  const cha = duong.split('/').slice(0, -1).join('/');
  const muc = m.thuMuc[duong];
  const rieng = muc ? cap(muc.entries, ten) : [];
  const keThua = muc?.keThua ?? 'inheriting';
  let nen;
  if (keThua === 'inheriting') nen = [...quyenTai(cha, ten)];
  else if (keThua === 'inheritingGlobal') nen = toanCuc;
  else nen = toanCuc.filter((p) =&gt; p === 'Overall/Administer'); // nonInheriting
  return new Set([...nen, ...rieng]);
}

function duocKhong(ai, duong, quyen) {
  const ten = cacTen(ai);
  const toanCuc = new Set(cap(m.toanCuc, ten));
  if (toanCuc.has('Overall/Administer')) return true;
  if (!toanCuc.has('Overall/Read')) return false; // cannot get into Jenkins
  const co = quyenTai(duong, ten);
  if (co.has('Job/Configure')) co.add('Run/Replay'); // Configure implies Replay
  return co.has(quyen);
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions');
console.log(&#96;tệp: &#36;{tep} | chiến lược: &#36;{m.chienLuoc}&#96;);
let sai = 0;
for (const [ai, duong, quyen, muon] of kyVong) {
  const co = duocKhong(ai, duong, quyen);
  if (co !== muon) sai++;
  console.log(&#96;&#36;{co === muon ? 'ĐÚNG' : 'SAI '}  &#36;{ai.padEnd(6)} &#36;{duong.padEnd(16)} &#36;{quyen.padEnd(14)} &#36;{co ? 'được' : 'không'}&#96;);
}
console.log(&#96;lệch kỳ vọng: &#36;{sai}/&#36;{kyVong.length}&#96;);</code></pre>
<p>Run <code>node 01-quyen.mjs</code>. The program prints Vietnamese words: ĐÚNG = as expected, SAI = not as expected, được = allowed, không = denied. On the authoring machine:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions
tệp: b55/mo-hinh.yaml | chiến lược: projectMatrix
ĐÚNG  cuong  web              Job/Build      được
ĐÚNG  cuong  web              Job/Configure  không
ĐÚNG  cuong  web/deploy-prod  Job/Build      không
ĐÚNG  lan    web              Run/Replay     được
ĐÚNG  lan    web/deploy-prod  Job/Build      được
ĐÚNG  lan    web/deploy-prod  Job/Configure  không
ĐÚNG  minh   web              Job/Read       không
ĐÚNG  minh   mobile           Job/Build      được
ĐÚNG  khach  web              Job/Read       không
ĐÚNG  hoa    web/deploy-prod  Job/Configure  được
lệch kỳ vọng: 0/10</div>
<p>Read line three: <code>cuong</code> is in the web team, can build inside <code>web</code> but cannot build <code>web/deploy-prod</code>. The child folder cut inheritance.</p>

<h3>Try it 2: where the "convenient" version leaks</h3>
<p>Copy the file to <code>b55/mo-hinh-xau.yaml</code> and change two things: give <code>authenticated</code> also <code>Job/Read, Job/Build</code> "so anyone can run things", and set <code>web/deploy-prod</code> back to <code>inheriting</code>. Run <code>node 01-quyen.mjs b55/mo-hinh-xau.yaml</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions
tệp: b55/mo-hinh-xau.yaml | chiến lược: projectMatrix
ĐÚNG  cuong  web              Job/Build      được
ĐÚNG  cuong  web              Job/Configure  không
SAI   cuong  web/deploy-prod  Job/Build      được
ĐÚNG  lan    web              Run/Replay     được
ĐÚNG  lan    web/deploy-prod  Job/Build      được
SAI   lan    web/deploy-prod  Job/Configure  được
SAI   minh   web              Job/Read       được
ĐÚNG  minh   mobile           Job/Build      được
ĐÚNG  khach  web              Job/Read       không
ĐÚNG  hoa    web/deploy-prod  Job/Configure  được
lệch kỳ vọng: 3/10</div>
<p>The three SAI lines share one root: permissions only add up. Grant broadly at the top and a folder below cannot subtract, unless it cuts inheritance. The <code>minh</code> line shows one more thing: a global grant flows into every folder that inherits, including another team's.</p>
<p>Now another "what if": keep the good table but choose <code>globalMatrix</code> (change the <code>chienLuoc</code> line, save as <code>b55/mo-hinh-global.yaml</code>):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions
tệp: b55/mo-hinh-global.yaml | chiến lược: globalMatrix
SAI   cuong  web              Job/Build      không
ĐÚNG  cuong  web              Job/Configure  không
ĐÚNG  cuong  web/deploy-prod  Job/Build      không
SAI   lan    web              Run/Replay     không
SAI   lan    web/deploy-prod  Job/Build      không
ĐÚNG  lan    web/deploy-prod  Job/Configure  không
ĐÚNG  minh   web              Job/Read       không
SAI   minh   mobile           Job/Build      không
ĐÚNG  khach  web              Job/Read       không
ĐÚNG  hoa    web/deploy-prod  Job/Configure  được
lệch kỳ vọng: 4/10</div>
<p>In the simulation, folder-level grants are ignored, so the whole team can do nothing. The real-life symptom: "I ticked the permission on the folder and still see nothing". The first thing to check is the global strategy.</p>

<h3>Try it 3: review the JCasC file before loading it</h3>
<p>The login and authorization part for the lab, <code>b55/casc/jenkins.yaml</code> (shortened, enough to review):</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - quyen khai trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "cuong"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "minh"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
  authorizationStrategy:
    projectMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"</code></pre>
<p>A deliberately wrong file, <code>b55/xau-casc.yaml</code> (never load it):</p>
<pre><code class="language-yaml">jenkins:
  securityRealm:
    local:
      allowsSignup: true
  authorizationStrategy:
    globalMatrix:
      entries:
        - group:
            name: "anonymous"
            permissions:
              - "Overall/Read"
              - "Job/Read"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Administer"
        - userOrGroup:
            name: "dev"
            permissions:
              - "Job/Configure"</code></pre>
<p><code>userOrGroup</code> is the old style: a name that does not say whether it is a person or a group. That is risky, because someone able to take a username equal to a group name could receive the group's permissions. Write <code>user:</code> or <code>group:</code> explicitly. The reviewer, <code>02-soi.mjs</code>:</p>
<pre><code class="language-javascript">// Review the login + authorization part of a JCasC file. NOT Jenkins' own validator.
import fs from 'node:fs';
import yaml from 'js-yaml';

for (const tep of process.argv.slice(2)) {
  const j = yaml.load(fs.readFileSync(tep, 'utf8')).jenkins;
  const loi = [];
  if (j.securityRealm?.local?.allowsSignup !== false &amp;&amp; j.securityRealm?.local)
    loi.push('allowsSignup chưa tắt: người lạ tự tạo tài khoản');
  const az = j.authorizationStrategy;
  if (!az) loi.push('thiếu authorizationStrategy');
  else if (typeof az === 'string') loi.push(&#96;chiến lược "&#36;{az}": không phân quyền chi tiết&#96;);
  const entries = az?.projectMatrix?.entries ?? az?.globalMatrix?.entries ?? [];
  for (const e of entries) {
    const [loai, v] = Object.entries(e)[0];
    if (loai === 'userOrGroup') loi.push(&#96;"&#36;{v.name}": không nói rõ là user hay group&#96;);
    if (v.name === 'anonymous') loi.push(&#96;anonymous có quyền: &#36;{v.permissions.join(', ')}&#96;);
    if (v.name === 'authenticated') {
      const du = v.permissions.filter((p) =&gt; p !== 'Overall/Read');
      if (du.length) loi.push(&#96;mọi người đăng nhập đều có: &#36;{du.join(', ')}&#96;);
    }
  }
  console.log(&#96;&#36;{tep}: &#36;{loi.length} vấn đề&#96;);
  for (const l of loi) console.log('  - ' + l);
}</code></pre>
<p>Run <code>node 02-soi.mjs b55/casc/jenkins.yaml b55/xau-casc.yaml</code> ("vấn đề" means problems):</p>
<div class="out">b55/casc/jenkins.yaml: 0 vấn đề
b55/xau-casc.yaml: 4 vấn đề
  - allowsSignup chưa tắt: người lạ tự tạo tài khoản
  - anonymous có quyền: Overall/Read, Job/Read
  - mọi người đăng nhập đều có: Overall/Administer
  - "dev": không nói rõ là user hay group</div>

<h3>Try it 4: generate folders and permissions from code</h3>
<p>Ticking permissions folder by folder in the UI cannot be reviewed. The matrix-auth plugin supports Job DSL (a Groovy script describing jobs, seen in 5.2): the <code>properties { authorizationMatrix { … } }</code> block inside <code>folder(…)</code>. The program <code>03-sinh.mjs</code> generates that block from the model, so what you test and what you load share one source:</p>
<pre><code class="language-javascript">// Generate from mo-hinh.yaml a JCasC file that creates folders with Job DSL.
// Jenkins' internal user database has no groups =&gt; expand groups into people.
import fs from 'node:fs';
import yaml from 'js-yaml';

const m = yaml.load(fs.readFileSync('b55/mo-hinh.yaml', 'utf8'));
const thanhVien = (nhom) =&gt; Object.keys(m.nguoi).filter((n) =&gt; m.nguoi[n].includes(nhom));
const q = (s) =&gt; &#96;'&#36;{s}'&#96;;

const khoi = Object.entries(m.thuMuc).map(([duong, muc]) =&gt; {
  const gop = {};
  for (const e of muc.entries)
    for (const ai of e.user ? [e.user] : thanhVien(e.group))
      gop[ai] = [...new Set([...(gop[ai] ?? []), ...e.permissions])];
  const dong = Object.entries(gop).map(([ai, ds]) =&gt;
    &#96;        user {&#92;n          name(&#36;{q(ai)})&#92;n          permissions([&#36;{ds.map(q).join(', ')}])&#92;n        }&#96;);
  return &#96;folder(&#36;{q(duong)}) {&#92;n  properties {&#92;n    authorizationMatrix {&#92;n&#96; +
    &#96;      inheritanceStrategy {&#92;n        &#36;{muc.keThua}()&#92;n      }&#92;n&#96; +
    &#96;      entries {&#92;n&#36;{dong.join('&#92;n')}&#92;n      }&#92;n    }&#92;n  }&#92;n}&#96;;
});

const ra = 'jobs:&#92;n  - script: |&#92;n' + khoi.join('&#92;n').replace(/^/gm, '      ') + '&#92;n';
fs.writeFileSync('b55/casc/folders.yaml', ra);
const doc = yaml.load(ra);
console.log(&#96;đã ghi b55/casc/folders.yaml: &#36;{khoi.length} folder, &#36;{ra.split('&#92;n').length - 1} dòng&#96;);
console.log('khoá cấp cao:', Object.keys(doc).join(', '));
console.log(doc.jobs[0].script.split("folder('web/deploy-prod')")[1].trim().split('&#92;n').slice(0, 14).join('&#92;n'));</code></pre>
<div class="out">đã ghi b55/casc/folders.yaml: 3 folder, 51 dòng
khoá cấp cao: jobs
{
  properties {
    authorizationMatrix {
      inheritanceStrategy {
        nonInheriting()
      }
      entries {
        user {
          name('lan')
          permissions(['Job/Read', 'Job/Build'])
        }
      }
    }
  }</div>
<p>Jenkins' own user database does not manage groups, so for the lab the program expands each group into people. At a company, groups come from LDAP/SSO and you declare <code>group { name('doi-web') … }</code> directly. This Groovy has not been run by a real Jenkins in this lesson.</p>

<h3>A person's permissions are not a build's permissions</h3>
<p>The matrix stops a <em>person</em> from pressing a button. But once a build is running, whose identity does it carry? According to the Build authorization documentation, by default every build runs as the internal <code>SYSTEM</code> user with full permissions: run on any node, create or delete jobs, start and cancel other builds. So whoever can edit a Jenkinsfile may do through a build what the UI would not let them do.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Person</span><span class="lz-t">Has Job/Build on web</span><span class="lz-d">The UI does not let them touch another team's job.</span></div>
<div class="lz-step"><span class="lz-k">Code</span><span class="lz-t">Edits the Jenkinsfile</span><span class="lz-d">Repository write access decides who can, not the matrix.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">Runs as SYSTEM</span><span class="lz-d">May call steps that affect other jobs.</span></div>
</div>
<p>Defence: review every Jenkinsfile change; protect the main branch; the controller takes no builds (<code>numExecutors: 0</code>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>); teams that do not trust each other get separate agents, sometimes separate controllers. The docs mention the <em>Authorize Project</em> plugin to run builds as a specific user, noting that the approach has limitations; read carefully before applying it.</p>

<h3>Signing in through LDAP</h3>
<p>LDAP is like the company phone book: one entry per person, with groups. Jenkins takes the name and password you type and asks the directory server. File <code>b55/ldap.yaml</code> (sample, fake domain):</p>
<pre><code class="language-yaml">jenkins:
  securityRealm:
    ldap:
      configurations:
        - server: "ldaps://ldap.cong-ty.example"
          rootDN: "dc=cong-ty,dc=example"
          managerDN: "cn=jenkins-doc,dc=cong-ty,dc=example"
          managerPasswordSecret: "&#36;{trim:&#36;{readFile:/run/secrets/ldap_password}}"
          userSearch: "uid={0}"</code></pre>
<p>First, how to read strings such as <code>dc=…</code> and <code>cn=…</code>. A directory is a tree, and a <strong>DN</strong> (Distinguished Name) is the "full address" of one entry in that tree, written from the entry towards the root, with parts separated by commas. <code>dc</code> (domain component) is one part of a domain name, <code>cn</code> (common name) is the entry's name, <code>uid</code> is the login name. For example the user <code>lan</code> could have the DN <code>uid=lan,dc=cong-ty,dc=example</code>; read from the root down:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dc=example</span><span class="lz-v">The last part of the domain <code>cong-ty.example</code>.</span></div>
<div class="lz-layer"><span class="lz-k">dc=cong-ty</span><span class="lz-v">The first part of the domain. These two levels together are the <code>rootDN</code>.</span></div>
<div class="lz-layer"><span class="lz-k">uid=lan</span><span class="lz-v">The entry of the person whose login name is <code>lan</code>. The service account in the sample file is named with <code>cn=jenkins-doc</code> instead.</span></div>
</div>
<ul>
<li><code>ldaps://</code> is LDAP over TLS (encrypted), default port 636. A bare host name means unencrypted port 389.</li>
<li><code>rootDN</code>: the root of the directory tree to search. <code>userSearch</code>: how to find one person, <code>{0}</code> being replaced by the login name.</li>
<li><code>managerDN</code> + password: a service account used only to read the directory. Do not use a person's account.</li>
<li>A <strong>referral</strong> is an LDAP server not answering itself but telling the client to go and ask another server. Login plugins need patching too: the LDAP plugin page lists SECURITY-3654 (remote code execution through unvalidated referrals). Leave referral handling at the default <code>ignore</code>, which means they are not followed.</li>
</ul>

<h3>Signing in through SSO with OpenID Connect</h3>
<p>With <strong>OIDC</strong> (OpenID Connect, a login standard built on OAuth), Jenkins never sees your password. ↪ The flow in detail was covered in <a href="/courses/authentication/learn?lessonSlug=auth-8-2-luong-code-pkce">Authentication 8.2</a>. For Jenkins it looks like this:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Open Jenkins</span><span class="lz-d">Jenkins redirects the browser to the IdP (identity provider).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Log in at the IdP</span><span class="lz-d">Password and second factor are typed on the company's page.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Come back</span><span class="lz-d">The browser returns to <code>…/securityRealm/finishLogin</code> with a code.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Exchange code for tokens</span><span class="lz-d">Jenkins reads name and groups from claims (fields inside the token).</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">The matrix decides</span><span class="lz-d">Group names must match the <code>group</code> entries in the permission table.</span></div>
</div>
<p>File <code>b55/oidc.yaml</code> for the <code>oic-auth</code> plugin (sample, fake addresses):</p>
<pre><code class="language-yaml">jenkins:
  securityRealm:
    oic:
      serverConfiguration:
        wellKnown:
          wellKnownOpenIDConfigurationUrl: "https://sso.cong-ty.example/.well-known/openid-configuration"
      clientId: "jenkins-labflow"
      clientSecret: "&#36;{trim:&#36;{readFile:/run/secrets/oidc_secret}}"
      userNameField: "preferred_username"
      groupsFieldName: "groups"
      properties:
        - escapeHatch:
            username: "cuu-ho"
            secret: "&#36;{trim:&#36;{readFile:/run/secrets/escape_secret}}"
            group: "devops"
        - "pkce"</code></pre>
<p>In the file above, <code>pkce</code> switches on PKCE, the layer that protects against the code in step 3 being stolen (covered in <a href="/courses/authentication/learn?lessonSlug=auth-8-2-luong-code-pkce">Authentication 8.2</a>): someone who grabs the code but lacks the secret string Jenkins created for that login cannot exchange it for a token. On the IdP side you register the return address <code>https://jenkins.cong-ty.example/securityRealm/finishLogin</code>. The claim names <code>preferred_username</code> and <code>groups</code> depend on the IdP; ask the team that runs it. <code>escapeHatch</code> is an emergency door: a backup account for when the IdP is down. It bypasses SSO, so its password must be strong, kept in a secret store, and every use must have a reason. SAML-based SSO uses the <code>saml</code> plugin; the idea is similar, the configuration keys differ, read the plugin page.</p>
<p>Jenkins has only <strong>one</strong> security realm at a time. Once you switch to SSO, the old local accounts can no longer log in. So try it on a copy first.</p>
<table>
<thead><tr><th></th><th>LDAP</th><th>OIDC / SAML</th></tr></thead>
<tbody>
<tr><td>Does Jenkins see the password?</td><td>Yes, then passes it to the directory</td><td>No</td></tr>
<tr><td>Multi-factor (MFA)</td><td>Hard to add at this step</td><td>Handled by the IdP</td></tr>
<tr><td>Disabling a leaver</td><td>Disable in the directory</td><td>Disable at the IdP</td></tr>
</tbody>
</table>
<p>Disabling at the source does not necessarily revoke everything. API tokens (used by scripts instead of a password) and keys issued separately inside Jenkins must be checked when someone leaves the project.</p>
<div class="callout danger"><p><strong>Locking yourself out.</strong> The docs give a rescue: first make Jenkins listen on <code>127.0.0.1</code> only, then put the setting below in the JCasC file (or edit <code>config.xml</code>: remove <code>securityRealm</code> and <code>authorizationStrategy</code>, set <code>useSecurity</code> to <code>false</code>) and restart. Turn security back on immediately after the repair.</p></div>
<pre><code class="language-yaml">jenkins:
  authorizationStrategy: unsecured   # TEMPORARY: anyone who gets in has full control</code></pre>

<h3>Audit trail: who did what, and when</h3>
<p>↪ What to record and what never to record was covered in <a href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">Authentication 11.4 — audit logs</a>. An <strong>audit trail</strong> is the dispatch office's visitor book. For Jenkins, the <code>audit-trail</code> plugin, per its page, records by default the actions with real effect such as creating, configuring and deleting jobs, and starting and deleting builds; the options to log logins, credential use and Groovy script execution are also on by default. File <code>b55/casc/audit.yaml</code>:</p>
<pre><code class="language-yaml">unclassified:
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5</code></pre>
<p><code>%g</code> is the file number during rotation; <code>count</code> is how many files are kept; <code>limit</code> caps each file's size (see the plugin page for the unit). Besides a file there is also a syslog destination (sending to a log collector).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Audit Trail</div><div class="lz-nsub">Who invoked which action, when</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Job Configuration History</div><div class="lz-nsub">Which lines of a job configuration changed (jobConfigHistory plugin)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Git history of Jenkinsfile and JCasC</div><div class="lz-nsub">Who changed pipelines and permissions, who approved</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Reverse proxy and IdP logs</div><div class="lz-nsub">Where it came from, which login</div></div></div>
</div>
<ul>
<li>Behind a reverse proxy (a server in front, such as nginx) the plugin may see only the proxy's IP. Have the proxy set the <code>X-Forwarded-For</code> header, and do not trust a header sent by the client itself.</li>
<li>An administrator can edit files that sit on the controller. For a trustworthy record, ship the log somewhere they cannot delete it.</li>
<li>The record starts when you switch it on. Switch it on <em>before</em> you need it.</li>
<li>Job Configuration History stores copies of <code>config.xml</code>; its page has carried SECURITY-3742 (encrypted secrets in configurations not redacted), so if you install it, follow its fixes.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — one shared <code>admin</code> account for the whole team.</strong> The audit trail records plenty, but every line says "admin", so it cannot answer "who". Avoid it: one SSO account per person; the local <code>admin</code> or the emergency door is for rescues only.</p></div>

<h3>Try it 5: check from outside, like a stranger</h3>
<p>A configuration that is correct on paper is not enough. Ask Jenkins without logging in. Save <code>b55/kiem-cong.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ask Jenkins WITHOUT logging in: every path below must be refused.
set -euo pipefail

url="&#36;{1:-http://localhost:8081}"
hong=0
for duong in /api/json /computer/api/json /job/web/api/json; do
  ma=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url$duong")
  case "$ma" in
    401 | 403 | 404) echo "OK    $ma $duong" ;;
    *) echo "HỎNG  $ma $duong"; hong=1 ;;
  esac
done
exit "$hong"</code></pre>
<p>The authoring machine has no Jenkins, so the lesson runs the script against <strong>two fake servers</strong> written in Node, to show that the script tells the two cases apart. These are not answers from Jenkins. Save as <code>jgc-lab/04-cong.mjs</code> (needs <code>shellcheck</code> on your machine):</p>
<pre><code class="language-javascript">// Chạy THẬT kiem-cong.sh với hai server GIẢ trên 127.0.0.1 (đóng vai Jenkins), cộng shellcheck thật.
import http from 'node:http';
import { execFile, execFileSync } from 'node:child_process';

const sc = 'b55/kiem-cong.sh';
execFileSync('shellcheck', [sc]);
console.log('shellcheck kiem-cong.sh: không cảnh báo');

for (const [ten, cong, ma] of [['giả lập: chặn người vô danh', 20440, 403], ['giả lập: cho đọc vô danh', 20441, 200]]) {
  const sv = http.createServer((_req, res) =&gt; { res.writeHead(ma); res.end(); });
  await new Promise((r) =&gt; sv.listen(cong, '127.0.0.1', r));
  try {
    const kq = await new Promise((r) =&gt; execFile('bash', [sc, &#96;http://127.0.0.1:&#36;{cong}&#96;], { timeout: 15000 },
      (err, stdout) =&gt; r({ stdout, code: err?.code ?? 0 })));
    console.log(&#96;== &#36;{ten}&#96;);
    process.stdout.write(kq.stdout);
    console.log(&#96;mã thoát: &#36;{kq.code}&#96;);
  } finally {
    sv.close();
  }
}</code></pre>
<div class="out">shellcheck kiem-cong.sh: không cảnh báo
== giả lập: chặn người vô danh
OK    403 /api/json
OK    403 /computer/api/json
OK    403 /job/web/api/json
mã thoát: 0
== giả lập: cho đọc vô danh
HỎNG  200 /api/json
HỎNG  200 /computer/api/json
HỎNG  200 /job/web/api/json
mã thoát: 1</div>
<p>Every YAML file of the lesson is also re-read with js-yaml to catch indentation errors (this does not prove Jenkins understands the keys). The files <code>ldap.yaml</code> and <code>oidc.yaml</code> are the two samples above:</p>
<pre><code class="language-javascript">// Đọc lại mọi tệp YAML của bài bằng js-yaml (bắt lỗi thụt lề)
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'b55/';
for (const t of ['casc/jenkins.yaml', 'casc/audit.yaml', 'casc/folders.yaml', 'ldap.yaml', 'oidc.yaml']) {
  const doc = yaml.load(fs.readFileSync(D + t, 'utf8'));
  const [goc, con] = Object.entries(doc)[0];
  console.log(&#96;&#36;{t}: &#36;{goc} -&gt; &#36;{Array.isArray(con) ? con.length + ' mục' : Object.keys(con).join(', ')}&#96;);
}</code></pre>
<div class="out">casc/jenkins.yaml: jenkins -&gt; systemMessage, numExecutors, securityRealm, authorizationStrategy
casc/audit.yaml: unclassified -&gt; audit-trail
casc/folders.yaml: jobs -&gt; 1 mục
ldap.yaml: jenkins -&gt; securityRealm
oidc.yaml: jenkins -&gt; securityRealm</div>

<h3>Build it for real on your lab</h3>
<p>Use the JCasC file set from lesson 5.2. Prepare a separate copy called <code>b55-lab</code> (the <code>b55</code> directory from the steps above stays as it is):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside jgc-lab (b52 from lesson 5.2 exists). b55-lab is a copy to play with permissions.
set -euo pipefail

docker compose -f b52/compose.yaml down
cp -r b52 b55-lab
rm b55-lab/casc/jobs.yaml
openssl rand -base64 18 &gt; b55-lab/secrets/lab_password
printf 'cloudbees-folder:6.1107.v31f8955765c8&#92;naudit-trail:472.vb_51e5934ec50&#92;n' &gt;&gt; b55-lab/plugins.txt</code></pre>
<p>In <code>b55-lab/casc/jenkins.yaml</code>, replace the two blocks <code>securityRealm</code> and <code>authorizationStrategy</code> with those from step 3; keep <code>nodes</code> and <code>unclassified</code>. Also copy <code>audit.yaml</code> and <code>folders.yaml</code> (generated by <code>03-sinh.mjs</code>) from <code>b55/casc/</code> into <code>b55-lab/casc/</code>. Edit <code>b55-lab/compose.yaml</code> following these lines (only the changed parts, not the whole file):</p>
<pre><code class="language-yaml">name: jgc-quyen          # new project name, so a separate volume
services:
  jenkins:
    secrets:
      - admin_password
      - agent_key
      - gitlab_token
      - lab_password     # add
secrets:
  lab_password:          # add
    file: ./secrets/lab_password</code></pre>
<p>Then run the script that starts the lab and asks the permission questions:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Inside jgc-lab. curl prompts for the password (content of b55-lab/secrets/lab_password).
set -euo pipefail

docker compose -f b55-lab/compose.yaml up -d --build
read -r -p 'Wait for the Jenkins login page, then press Enter ' _
bash b55/kiem-cong.sh http://localhost:8081

hoi() { curl -s -o /dev/null -w "%{http_code} $1 -&gt; $2&#92;n" -u "$1" "http://localhost:8081$2"; }
hoi lan   /job/web/api/json
hoi minh  /job/web/api/json
hoi cuong /job/web/job/deploy-prod/api/json
hoi lan   /job/web/job/deploy-prod/api/json</code></pre>
<p>Those four questions are only <code>GET</code> requests reading <code>api/json</code>. That is not an action audit-trail records with its default pattern, and it most likely does not count as a login event either, so do not expect them to leave any line. To have something to look up, perform an action yourself:</p>
<ol>
<li>Open <code>http://localhost:8081</code> and log in as <code>admin</code> (password in <code>b55-lab/secrets/admin_password</code>).</li>
<li>Go into the <code>web</code> folder, choose <em>New Item</em>, name it <code>thu-audit</code>, type <em>Freestyle project</em>, and save.</li>
<li>Press <em>Build Now</em>. It does not matter if the build waits in the queue for an agent: what we are checking is the button press.</li>
</ol>
<p>Only then read the log:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run AFTER you have pressed Build in the browser as admin.
docker compose -f b55-lab/compose.yaml exec jenkins sh -c 'tail -n 20 /var/jenkins_home/audit-*.log'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and Docker is not used) — on your machine you should see:</strong> <code>kiem-cong.sh</code> prints only <code>OK</code> lines with refusal codes; <code>lan</code> asking for <code>/job/web</code> and <code>web/deploy-prod</code> gets <code>200</code>; <code>minh</code> asking for <code>/job/web</code> and <code>cuong</code> asking for <code>deploy-prod</code> do <em>not</em> get <code>200</code> (usually 404, because Jenkins hides even the existence); the <code>tail</code> command prints the line for your Build press, containing <code>thu-audit</code> and <code>admin</code>. If Jenkins does not start, read <code>docker compose -f b55-lab/compose.yaml logs jenkins</code> and look for the YAML key it rejects. <strong>Done when:</strong> the four permission questions come out as above and you can find in the log the line for the Build of job <code>thu-audit</code> pressed by <code>admin</code>.</p></div>

<h3>Quick comparison with GitHub Actions and GitLab</h3>
<table>
<thead><tr><th>Question</th><th>Jenkins</th><th>GitHub</th><th>GitLab</th></tr></thead>
<tbody>
<tr><td>Where identity comes from</td><td>You pick the security realm</td><td>GitHub accounts (SAML SSO needs GitHub Enterprise Cloud)</td><td>GitLab accounts, LDAP/SSO depending on edition</td></tr>
<tr><td>Unit of permission</td><td>Folder, job</td><td>Organization, team, repository</td><td>Group, subgroup, project</td></tr>
<tr><td>Style of permission</td><td>Individual matrix cells</td><td>Repository roles</td><td>Roles such as Reporter, Developer, Maintainer</td></tr>
<tr><td>Guarding production deploys</td><td>Separate folder, <code>input</code> step with <code>submitter</code></td><td>Environment with reviewers (private repos: depends on plan)</td><td>Protected environment (Premium/Ultimate)</td></tr>
</tbody>
</table>
<p>On GitHub plans: according to the documentation, on Free, Pro and Team, required reviewers are only available for public repositories. Check your plan before you count on it as a gate.</p>
<p><strong>A common deploy permission mistake in Jenkins:</strong> an <code>input</code> step (the pipeline pauses until someone clicks) <em>without</em> <code>submitter</code> can be approved by anyone who has build permission on that job. Name the person or group allowed to approve (illustration, not run on a real Jenkins):</p>
<pre><code class="language-text">stage('Deploy prod') {
  steps {
    input message: 'Deploy prod?', submitter: 'release-managers'
    echo 'approved'
  }
}</code></pre>
<p>Note: an administrator (<code>Overall/Administer</code>) can still approve even when not listed in <code>submitter</code>. Someone with <code>Job/Cancel</code> can still abort. And since whoever can edit the Jenkinsfile can also delete <code>submitter</code>, this gate has to go together with code review.</p>
<p>↪ A human as an approval gate was covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>. The GitLab side is studied in depth in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">8.4</a>.</p>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com has no Jenkins: one VPS, Docker Compose, deployment by a script run by hand. "Who may deploy" is currently decided by who can get into the machine and push images. With a single operator that is still enough; a matrix and SSO would only add things to patch. With a second and third person releasing it is different: you need separate accounts, permissions per task and a record of who pressed. During the desktop app releases of 19–20/08/2026, several working sessions pressed release at once, which shows that "who may press, and when" has to be enforced by the system rather than by memory. Authorization only answers "who"; preventing duplicates still needs its own guard.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Login through the company's SSO/LDAP; no sign-up; <code>anonymous</code> has no permissions.</li>
<li>Permissions go to <strong>groups</strong>, not individuals. Joining a team means joining a group, leaving means being removed.</li>
<li>One folder per team; team credentials live in the team folder; the production deploy job sits where inheritance is cut.</li>
<li>Very few people hold Administer. Permissions and folders are declared with JCasC/Job DSL and changed through merge requests.</li>
<li>Audit trail on from day one, shipped off the controller; permissions reviewed periodically.</li>
<li>Interns are often asked to "find out why the new person sees no jobs" or "add a folder for a new team from the template". Do not ask for Administer; ask which group you belong to and what that group gets.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern) "How do authentication and authorization differ in Jenkins?"</strong> Sample answer: "The security realm checks identity, for example LDAP or SSO. The authorization strategy decides what that identity may do, usually a matrix." Follow-up: <em>why still need a matrix after SSO login?</em> SSO only proves you are an employee, not which project you belong to. Common mistake: leaving "Logged-in users can do anything" and calling it safe because there is SSO.</p>
<p><strong>2. (Fresher) "How do you stop team A from seeing team B's jobs?"</strong> "Project-based matrix, one folder per team, permissions granted to groups on the folder; globally only Overall/Read." Follow-up: <em>why not grant Job/Read globally and block it on folder B?</em> Permissions only add, there is no deny cell. Common mistake: "just untick it on folder B".</p>
<p><strong>3. (1–2 years) "In what order do you move Jenkins to SSO?"</strong> "Build a copy from JCasC, register the return address at the IdP, map the groups, prepare a rescue path, test with both a normal and an admin account, run the scripts that use API tokens, and only then change the real one." Follow-up: <em>why a rescue path?</em> If the IdP is down or group mapping is wrong, nobody can get in. Common mistake: switching directly on production.</p>
<p><strong>4. (3+ years) "You have per-folder permissions, yet you do not consider the teams isolated. Why?"</strong> "Builds run as SYSTEM by default, teams share the controller, plugins and sometimes agents. You need separate agents, Jenkinsfile review, and separate controllers if strong isolation is required." Follow-up: <em>what do extra controllers cost?</em> Patching, backup and permission management are doubled. Common mistake: treating a folder as an absolute security boundary.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>mo-hinh.yaml</code> and <code>ky-vong.yaml</code>, run <code>01-quyen.mjs</code> and compare the output.</li>
<li>Add a person <code>an</code> in <code>doi-mobile</code> under <code>nguoi</code>; add two expectation lines: <code>an</code> can build <code>mobile</code>, cannot read <code>web</code>.</li>
<li>Change <code>web/deploy-prod</code> to <code>inheritingGlobal</code>, predict which lines change, and only then run.</li>
<li>Run <code>node 02-soi.mjs b55/casc/jenkins.yaml</code>. This program only reviews JCasC files, <strong>not</strong> the <code>mo-hinh.yaml</code> you just edited (given that file it crashes with a <code>TypeError</code>). Then run <code>node 03-sinh.mjs</code> and read <code>b55/casc/folders.yaml</code>.</li>
<li>If your machine has Docker: do the section "Build it for real on your lab".</li>
</ol>
<p><strong>Done when:</strong> <code>01-quyen.mjs</code> prints <code>lệch kỳ vọng: 0/12</code> ("mismatches: 0/12") for the model with <code>an</code> added, and you can explain the result of step 3 in one sentence.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Security realm</span><span class="v">Where Jenkins checks who you are: own database, LDAP, SSO.</span></div>
<div class="kv"><span class="k">Authorization strategy</span><span class="v">The rule deciding what an identity may do.</span></div>
<div class="kv"><span class="k">Matrix security</span><span class="v">A table of users/groups × permissions.</span></div>
<div class="kv"><span class="k">Folder</span><span class="v">A compartment of jobs with its own permissions and credentials.</span></div>
<div class="kv"><span class="k">Inheritance</span><span class="v">Whether a child folder receives permissions from above.</span></div>
<div class="kv"><span class="k">SSO (single sign-on)</span><span class="v">One company account used for many systems.</span></div>
<div class="kv"><span class="k">IdP (identity provider)</span><span class="v">The system holding accounts and issuing login tokens.</span></div>
<div class="kv"><span class="k">Audit trail</span><span class="v">A record of who did what and when.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The security realm answers "who", the authorization strategy answers "what"; missing either leaves a hole.</li>
<li>Switch off self sign-up, grant nothing to <code>anonymous</code>, and treat <code>Overall/Read</code> as a real permission, not a harmless one.</li>
<li>Matrix permissions only add; to keep a folder closed, do not grant broadly above it or cut inheritance.</li>
<li>Per-folder permissions need the Project-based strategy; grant to groups, one folder per team.</li>
<li>Builds run as SYSTEM by default, so Jenkinsfile review and separate agents are part of authorization too.</li>
<li>Only one account per person plus an audit trail already switched on can answer "who did it".</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/security/managing-security/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Jenkins — Managing Security</span><span class="lc-sub">Security realms and authorization strategies.</span></span></a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/access-control/permissions/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Jenkins — Permissions</span><span class="lc-sub">What each permission allows and which imply others.</span></span></a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/build-authorization/" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">Jenkins — Access Control for Builds</span><span class="lc-sub">Why builds running as SYSTEM deserves attention.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/matrix-auth/" target="_blank" rel="noopener"><span class="lc-ico">🧮</span><span class="lc-body"><span class="lc-title">Matrix Authorization Strategy</span><span class="lc-sub">Three inheritance modes and caveats when granting.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/oic-auth/" target="_blank" rel="noopener"><span class="lc-ico">🪪</span><span class="lc-body"><span class="lc-title">OpenID Connect Authentication</span><span class="lc-sub">Configuring OIDC single sign-on for Jenkins.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/ldap/" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">LDAP plugin</span><span class="lc-sub">Directory login configuration and security warnings.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/audit-trail/" target="_blank" rel="noopener"><span class="lc-ico">🧾</span><span class="lc-body"><span class="lc-title">Audit Trail plugin</span><span class="lc-sub">What it records and where logs can go.</span></span></a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener"><span class="lc-ico">🚨</span><span class="lc-body"><span class="lc-title">Jenkins Security Advisory 24/01/2024</span><span class="lc-sub">CVE-2024-23897 and why read access is worth guarding.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Xác thực và phân quyền</span>
<h2>Một Jenkins dùng chung chỉ an toàn khi mỗi người chỉ chạm được đúng phần của đội mình</h2>
<p class="lead">Bài này trả lời: ai được vào Jenkins, vào rồi được làm gì, làm sao để đội web không bấm nhầm job deploy của đội khác, và khi có chuyện thì tra "ai đã làm" ở đâu. Học xong bạn đọc được bảng quyền matrix, chia quyền theo folder, hiểu cấu hình SSO/LDAP và bật được nhật ký thao tác.</p>

<p>Tình huống tuần đầu thực tập: bạn đăng nhập Jenkins của dự án và không thấy job nào. Bạn nhắn anh trưởng nhóm. Có hai kiểu trả lời. Kiểu một: "để anh cấp quyền admin cho nhanh". Kiểu hai: "em vào nhóm <code>doi-web</code> chưa?". Bài này dạy vì sao kiểu hai mới đúng.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-9-1-phan-quyen-la-gi">Authentication 9.1</a> và <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">9.2 — RBAC</a>: <strong>authentication</strong> (xác thực) trả lời "bạn là ai", <strong>authorization</strong> (phân quyền) trả lời "bạn được làm gì", và RBAC (phân quyền theo vai) gán quyền cho vai thay vì cho từng người. Bài này không giảng lại mô hình. Nó chỉ ra Jenkins đặt hai câu hỏi đó ở đâu và chỗ nào dễ cấu hình sai.</p></div>

<h3>Hai ổ khoá khác nhau: security realm và authorization strategy</h3>
<p>Liên tưởng: tổng đài taxi. <strong>Security realm</strong> (nơi quản danh tính, tức nguồn kiểm tên và mật khẩu) là bác bảo vệ ở cổng, chỉ kiểm thẻ. <strong>Authorization strategy</strong> (chiến lược phân quyền) là bảng ghi ai được cầm chìa phòng nào. Bác bảo vệ cho qua cổng không có nghĩa là mở được phòng kế toán.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Request tới</span><span class="lz-d">Trình duyệt, curl hoặc webhook gọi một đường dẫn của Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Security realm</span><span class="lz-d">Bạn là ai? Không đăng nhập thì mang tên đặc biệt <code>anonymous</code> (vô danh).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Authorization strategy</span><span class="lz-d">Tên đó và các nhóm của nó có quyền cần thiết trên đối tượng này không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Làm hoặc từ chối</span><span class="lz-d">Cho phép thì thao tác chạy. Không thì bị chặn.</span></div>
</div>
<p>Hai mục này nằm ở <em>Manage Jenkins → Security</em>, và trong tệp JCasC (cấu hình Jenkins bằng YAML, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>) là <code>jenkins.securityRealm</code> và <code>jenkins.authorizationStrategy</code>.</p>
<table>
<thead><tr><th>Security realm (ai?)</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>Jenkins' own user database (kho tài khoản riêng của Jenkins)</td><td>Lab, đội rất nhỏ</td></tr>
<tr><td>LDAP (giao thức tra danh bạ người dùng của tổ chức)</td><td>Công ty có sẵn máy chủ danh bạ</td></tr>
<tr><td>SSO qua OpenID Connect hoặc SAML (đăng nhập một lần cho nhiều hệ thống)</td><td>Công ty có nhà cung cấp danh tính chung</td></tr>
<tr><td>Unix user/group, hoặc uỷ cho servlet container</td><td>Hệ cũ, ít gặp khi dựng mới</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Authorization strategy (được gì?)</th><th>Hệ quả</th></tr></thead>
<tbody>
<tr><td>Anyone can do anything</td><td>Ai cũng toàn quyền, kể cả người chưa đăng nhập. Tài liệu cấm dùng ngoài máy thử cục bộ.</td></tr>
<tr><td>Legacy mode (kiểu cũ)</td><td>Vai "admin" toàn quyền, còn lại kể cả vô danh được đọc. Cũng bị khuyên không dùng.</td></tr>
<tr><td>Logged-in users can do anything</td><td>Đăng nhập là toàn quyền. Chỉ chấp nhận được khi mọi tài khoản đều hoàn toàn đáng tin.</td></tr>
<tr><td>Matrix-based security (bảng quyền)</td><td>Cấp từng quyền cho từng người/nhóm, áp cho cả Jenkins.</td></tr>
<tr><td>Project-based Matrix Authorization</td><td>Như trên, cộng thêm quyền riêng cho từng job, folder, agent.</td></tr>
</tbody>
</table>
<p>Hai dòng cuối đến từ plugin <strong>Matrix Authorization Strategy</strong> (mã <code>matrix-auth</code>; bản 3.3 khi đọc ngày 08/12/2026). Tài liệu Jenkins gợi ý matrix là điểm xuất phát cho production.</p>

<h3>Tắt đăng ký tự do trước mọi việc khác</h3>
<p>Kho tài khoản của Jenkins có thể mở form <strong>sign up</strong> (tự đăng ký). Nếu form đó mở trên một máy đang để "Logged-in users can do anything", người lạ chỉ cần điền form là thành quản trị. Tài liệu Access Control cảnh báo đúng tổ hợp này.</p>
<p>Đổi sang matrix vẫn chưa hết chuyện. Nhóm đặc biệt <code>authenticated</code> nghĩa là "bất kỳ ai đã đăng nhập". Nếu nhóm này có <code>Overall/Read</code> và form đăng ký mở, người lạ tự cấp cho mình <code>Overall/Read</code>.</p>
<p><strong>Góc kẻ xấu.</strong> Quyền "chỉ đọc" nghe vô hại. Jenkins Security Advisory ngày 24/01/2024 (CVE-2024-23897, mức Critical) cho thấy không phải: qua CLI (giao diện dòng lệnh), kẻ tấn công có <code>Overall/Read</code> đọc được <strong>trọn</strong> tệp trên controller; không có quyền đó vẫn đọc được vài dòng đầu. Cách phòng: vá theo advisory (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>) <em>và</em> không phát <code>Overall/Read</code> cho người lạ. Hai lớp bù cho nhau.</p>
<p>Trong JCasC, khoá cần có là <code>securityRealm.local.allowsSignup: false</code>. Người chưa đăng nhập (<code>anonymous</code>) cũng không nên được cấp quyền gì.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "nội bộ cả mà, mở đăng ký cho đỡ phải tạo tài khoản".</strong> "Nội bộ" thường gồm cả máy khách, Wi-Fi khách, VPN của đối tác, và một container bị chiếm trong cùng mạng. Tài khoản tự tạo cũng không gắn với danh bạ công ty nên người nghỉ việc không ai khoá. Tránh: tắt đăng ký; tài khoản đến từ LDAP/SSO.</p></div>

<h3>Matrix security: đọc một bảng quyền</h3>
<p><strong>Matrix</strong> (ma trận) là một bảng: hàng là người hoặc nhóm, cột là quyền, ô được tích là được phép. Tên quyền viết dạng <code>Loại/Hành động</code>.</p>
<table>
<thead><tr><th>Quyền</th><th>Cho làm gì</th></tr></thead>
<tbody>
<tr><td><code>Overall/Read</code></td><td>Vào được Jenkins. Là điều kiện cần cho hầu hết quyền khác.</td></tr>
<tr><td><code>Overall/Administer</code></td><td>Mọi thứ: cài plugin, Script Console, chạy lệnh trên controller.</td></tr>
<tr><td><code>Job/Read</code></td><td>Thấy job (kéo theo <code>Job/Discover</code>).</td></tr>
<tr><td><code>Job/Build</code>, <code>Job/Cancel</code></td><td>Bấm chạy, bấm huỷ.</td></tr>
<tr><td><code>Job/Configure</code></td><td>Sửa job (kéo theo <code>Run/Replay</code>: chạy lại với Jenkinsfile đã sửa).</td></tr>
<tr><td><code>Job/Workspace</code></td><td>Xem tệp trong thư mục làm việc của build.</td></tr>
<tr><td><code>Credentials/Create</code>, <code>/Update</code></td><td>Thêm, sửa bí mật (có khi cài plugin Credentials).</td></tr>
</tbody>
</table>
<p>Ba luật cần thuộc:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Luật 1: chỉ cộng</span><span class="lz-v">Quyền của bạn là hợp của quyền cấp cho tên bạn, cho các nhóm của bạn, cho <code>authenticated</code> và cho <code>anonymous</code>. Không có ô "cấm".</span></div>
<div class="lz-layer"><span class="lz-k">Luật 2: cửa chính trước</span><span class="lz-v">Không có <code>Overall/Read</code> thì phần lớn quyền khác không dùng được.</span></div>
<div class="lz-layer"><span class="lz-k">Luật 3: có quyền kéo theo quyền</span><span class="lz-v">Cấp <code>Job/Configure</code> là cấp luôn Replay. <code>Overall/Administer</code> kéo theo gần như tất cả.</span></div>
</div>
<p>Vì sao Replay đáng sợ: người sửa được Jenkinsfile có thể cho pipeline dùng bất kỳ credential nào job đó thấy, và che log không cản được (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>). Hai quyền nữa hay bị gộp làm một: <code>Overall/Manage</code> cho quản lý một phần cấu hình mà không phải Administer; <code>Overall/SystemRead</code> cho xem cấu hình hệ thống, chỉ đọc. Theo trang Permissions, <code>Overall/Manage</code> <strong>bật sẵn từ Jenkins 2.542</strong> (lab này dùng 2.580.3); bản cũ hơn phải bật riêng bằng plugin <code>manage-permission</code> hoặc system property (tham số khởi động Java) <code>jenkins.security.ManagePermission=true</code>. Còn <code>Overall/SystemRead</code> mặc định <strong>chưa bật</strong>: bật bằng plugin <code>extended-read-permission</code> hoặc <code>jenkins.security.SystemReadPermission=true</code>.</p>

<h3>Quyền theo folder/đội: mỗi đội một ngăn</h3>
<p><strong>Folder</strong> (thư mục, từ plugin <code>cloudbees-folder</code>) gom job như thư mục gom tệp, lồng nhau được. Nó cũng là phạm vi cho credential của đội (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>) và cho quyền riêng. Liên tưởng: toà nhà văn phòng. Thẻ ra vào mở cổng chung; mỗi tầng của một đội có khoá riêng.</p>
<p>Muốn folder có quyền riêng, chiến lược toàn cục phải là <strong>Project-based</strong> (<code>projectMatrix</code>). Mỗi folder chọn một cách <strong>kế thừa</strong> (nhận quyền từ cấp trên):</p>
<table>
<thead><tr><th>Trên giao diện</th><th>Tên trong mã</th><th>Folder nhận gì</th></tr></thead>
<tbody>
<tr><td>Inherit permissions (mặc định)</td><td><code>inheriting</code></td><td>Quyền của cha + toàn cục + dòng của riêng nó</td></tr>
<tr><td>Inherit global configuration only</td><td><code>inheritingGlobal</code></td><td>Toàn cục + riêng nó, bỏ qua folder cha</td></tr>
<tr><td>Do not inherit permissions</td><td><code>nonInheriting</code></td><td>Chỉ dòng riêng (quản trị viên vẫn vào được)</td></tr>
</tbody>
</table>
<p>Cây quyền của LabFlow trong bài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Toàn cục</div><div class="lz-nsub">devops: Administer · authenticated: chỉ Overall/Read</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web (kế thừa)</div><div class="lz-nsub">doi-web: Read, Build, Cancel · lan (trưởng nhóm): thêm Configure</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">web/deploy-prod (không kế thừa)</div><div class="lz-nsub">chỉ lan: Read, Build</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">mobile (kế thừa)</div><div class="lz-nsub">doi-mobile: Read, Build, Cancel</div></div></div>
</div>
<p>Một cảnh báo của trang plugin: người được quyền <em>cấu hình</em> một folder có thể tự cấp cho mình mọi quyền còn lại trên chính folder đó. Vì vậy đừng phát <code>Job/Configure</code> trên folder cho cả đội.</p>
<p>Nếu công ty muốn gom quyền thành vai đặt tên được ("developer", "release manager") và áp theo mẫu tên hay danh sách folder, có plugin thay thế <strong>Role-based Authorization Strategy</strong> (<code>role-strategy</code>). Dự án dùng cái nào thì học cái đó; ý "quyền ít nhất, theo đội" giữ nguyên.</p>

<h3>Chạy thử 1: viết kỳ vọng trước, rồi mới tin bảng quyền</h3>
<p>Nhìn bảng tích bằng mắt rất dễ sót. Cách của người làm nghề: ghi trước "ai được gì, ai không", rồi kiểm tự động (cùng ý với <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Web Security 3.4 — test phân quyền</a>). Trong <code>jgc-lab</code> (cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, đã <code>npm install js-yaml@4</code> ở bài 5.2), tạo thư mục <code>b55/casc</code> (mọi tệp của bài nằm trong <code>b55</code>). Tệp <code>b55/mo-hinh.yaml</code>:</p>
<pre><code class="language-yaml"># Mô hình quyền của LabFlow (định dạng riêng của bài, KHÔNG phải tệp Jenkins đọc)
chienLuoc: projectMatrix
nguoi:
  hoa: [devops]
  lan: [doi-web]
  cuong: [doi-web]
  minh: [doi-mobile]
toanCuc:
  - group: devops
    permissions: [Overall/Administer]
  - group: authenticated
    permissions: [Overall/Read]
thuMuc:
  web:
    keThua: inheriting
    entries:
      - group: doi-web
        permissions: [Job/Read, Job/Build, Job/Cancel]
      - user: lan
        permissions: [Job/Configure]
  web/deploy-prod:
    keThua: nonInheriting
    entries:
      - user: lan
        permissions: [Job/Read, Job/Build]
  mobile:
    keThua: inheriting
    entries:
      - group: doi-mobile
        permissions: [Job/Read, Job/Build, Job/Cancel]</code></pre>
<p>Tệp <code>b55/ky-vong.yaml</code>:</p>
<pre><code class="language-yaml"># Mỗi dòng: ai, ở đâu, quyền gì, kỳ vọng được hay không
- [cuong, web, Job/Build, true]
- [cuong, web, Job/Configure, false]
- [cuong, web/deploy-prod, Job/Build, false]
- [lan, web, Run/Replay, true]
- [lan, web/deploy-prod, Job/Build, true]
- [lan, web/deploy-prod, Job/Configure, false]
- [minh, web, Job/Read, false]
- [minh, mobile, Job/Build, true]
- [khach, web, Job/Read, false]
- [hoa, web/deploy-prod, Job/Configure, true]</code></pre>
<p>Lưu chương trình sau thành <code>jgc-lab/01-quyen.mjs</code>. Nó chỉ mô phỏng ba cách kế thừa, nhóm <code>authenticated</code>/<code>anonymous</code>, điều kiện <code>Overall/Read</code> và Configure→Replay. Nó <strong>bỏ qua</strong> quyền view/agent, phân biệt chữ hoa thường, và việc build chạy dưới danh tính nào.</p>
<pre><code class="language-javascript">// MÔ PHỎNG cách matrix-auth cộng quyền. Không phải Jenkins thật.
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'b55/mo-hinh.yaml';
const m = yaml.load(fs.readFileSync(tep, 'utf8'));
const kyVong = yaml.load(fs.readFileSync('b55/ky-vong.yaml', 'utf8'));

// Một người "mang" nhiều tên: chính họ, các nhóm, authenticated, anonymous
function cacTen(ai) {
  const ten = ['group:anonymous'];
  if (m.nguoi[ai]) ten.push('user:' + ai, 'group:authenticated', ...m.nguoi[ai].map((n) =&gt; 'group:' + n));
  return new Set(ten);
}
const cap = (entries, ten) =&gt; entries
  .filter((e) =&gt; ten.has(e.user ? 'user:' + e.user : 'group:' + e.group))
  .flatMap((e) =&gt; e.permissions);

// Quyền hiệu lực tại một thư mục: chỉ CỘNG, không có dòng "cấm"
function quyenTai(duong, ten) {
  const toanCuc = cap(m.toanCuc, ten);
  if (m.chienLuoc === 'globalMatrix' || !duong) return new Set(toanCuc);
  const cha = duong.split('/').slice(0, -1).join('/');
  const muc = m.thuMuc[duong];
  const rieng = muc ? cap(muc.entries, ten) : [];
  const keThua = muc?.keThua ?? 'inheriting';
  let nen;
  if (keThua === 'inheriting') nen = [...quyenTai(cha, ten)];
  else if (keThua === 'inheritingGlobal') nen = toanCuc;
  else nen = toanCuc.filter((p) =&gt; p === 'Overall/Administer'); // nonInheriting
  return new Set([...nen, ...rieng]);
}

function duocKhong(ai, duong, quyen) {
  const ten = cacTen(ai);
  const toanCuc = new Set(cap(m.toanCuc, ten));
  if (toanCuc.has('Overall/Administer')) return true;
  if (!toanCuc.has('Overall/Read')) return false; // không vào được Jenkins
  const co = quyenTai(duong, ten);
  if (co.has('Job/Configure')) co.add('Run/Replay'); // Configure kéo theo Replay
  return co.has(quyen);
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions');
console.log(&#96;tệp: &#36;{tep} | chiến lược: &#36;{m.chienLuoc}&#96;);
let sai = 0;
for (const [ai, duong, quyen, muon] of kyVong) {
  const co = duocKhong(ai, duong, quyen);
  if (co !== muon) sai++;
  console.log(&#96;&#36;{co === muon ? 'ĐÚNG' : 'SAI '}  &#36;{ai.padEnd(6)} &#36;{duong.padEnd(16)} &#36;{quyen.padEnd(14)} &#36;{co ? 'được' : 'không'}&#96;);
}
console.log(&#96;lệch kỳ vọng: &#36;{sai}/&#36;{kyVong.length}&#96;);</code></pre>
<p>Chạy <code>node 01-quyen.mjs</code>. Trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions
tệp: b55/mo-hinh.yaml | chiến lược: projectMatrix
ĐÚNG  cuong  web              Job/Build      được
ĐÚNG  cuong  web              Job/Configure  không
ĐÚNG  cuong  web/deploy-prod  Job/Build      không
ĐÚNG  lan    web              Run/Replay     được
ĐÚNG  lan    web/deploy-prod  Job/Build      được
ĐÚNG  lan    web/deploy-prod  Job/Configure  không
ĐÚNG  minh   web              Job/Read       không
ĐÚNG  minh   mobile           Job/Build      được
ĐÚNG  khach  web              Job/Read       không
ĐÚNG  hoa    web/deploy-prod  Job/Configure  được
lệch kỳ vọng: 0/10</div>
<p>Đọc dòng ba: <code>cuong</code> thuộc đội web, build được trong <code>web</code> nhưng không build được <code>web/deploy-prod</code>. Folder con đã cắt kế thừa.</p>

<h3>Chạy thử 2: bản "cho tiện" làm thủng ở đâu</h3>
<p>Chép tệp thành <code>b55/mo-hinh-xau.yaml</code> rồi sửa hai chỗ: cho <code>authenticated</code> thêm <code>Job/Read, Job/Build</code> "để ai cũng chạy được", và đổi <code>web/deploy-prod</code> về <code>inheriting</code>. Chạy <code>node 01-quyen.mjs b55/mo-hinh-xau.yaml</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions
tệp: b55/mo-hinh-xau.yaml | chiến lược: projectMatrix
ĐÚNG  cuong  web              Job/Build      được
ĐÚNG  cuong  web              Job/Configure  không
SAI   cuong  web/deploy-prod  Job/Build      được
ĐÚNG  lan    web              Run/Replay     được
ĐÚNG  lan    web/deploy-prod  Job/Build      được
SAI   lan    web/deploy-prod  Job/Configure  được
SAI   minh   web              Job/Read       được
ĐÚNG  minh   mobile           Job/Build      được
ĐÚNG  khach  web              Job/Read       không
ĐÚNG  hoa    web/deploy-prod  Job/Configure  được
lệch kỳ vọng: 3/10</div>
<p>Ba dòng SAI cùng một gốc: quyền chỉ cộng. Cấp rộng ở trên thì folder dưới không "trừ" được, trừ khi cắt kế thừa. Dòng <code>minh</code> cho thấy thêm một điều: quyền cấp toàn cục chảy xuống mọi folder đang kế thừa, kể cả folder của đội khác.</p>
<p>Giờ một "nếu… thì sao" khác: giữ bảng đúng nhưng chọn <code>globalMatrix</code> (đổi dòng <code>chienLuoc</code>, lưu thành <code>b55/mo-hinh-global.yaml</code>):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang matrix-auth và Permissions
tệp: b55/mo-hinh-global.yaml | chiến lược: globalMatrix
SAI   cuong  web              Job/Build      không
ĐÚNG  cuong  web              Job/Configure  không
ĐÚNG  cuong  web/deploy-prod  Job/Build      không
SAI   lan    web              Run/Replay     không
SAI   lan    web/deploy-prod  Job/Build      không
ĐÚNG  lan    web/deploy-prod  Job/Configure  không
ĐÚNG  minh   web              Job/Read       không
SAI   minh   mobile           Job/Build      không
ĐÚNG  khach  web              Job/Read       không
ĐÚNG  hoa    web/deploy-prod  Job/Configure  được
lệch kỳ vọng: 4/10</div>
<p>Trong mô phỏng, quyền riêng của folder bị bỏ qua nên cả đội không làm được gì. Triệu chứng ngoài đời: "em đã tích quyền ở folder mà vẫn không thấy gì". Việc đầu tiên cần xem là chiến lược toàn cục.</p>

<h3>Chạy thử 3: soát tệp JCasC trước khi nạp</h3>
<p>Phần đăng nhập và phân quyền trong lab, <code>b55/casc/jenkins.yaml</code> (bản rút gọn, đủ để soát):</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - quyen khai trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "cuong"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "minh"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
  authorizationStrategy:
    projectMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"</code></pre>
<p>Tệp cố ý sai <code>b55/xau-casc.yaml</code> (không bao giờ nạp):</p>
<pre><code class="language-yaml">jenkins:
  securityRealm:
    local:
      allowsSignup: true
  authorizationStrategy:
    globalMatrix:
      entries:
        - group:
            name: "anonymous"
            permissions:
              - "Overall/Read"
              - "Job/Read"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Administer"
        - userOrGroup:
            name: "dev"
            permissions:
              - "Job/Configure"</code></pre>
<p>Mục <code>userOrGroup</code> là kiểu cũ: một cái tên không nói rõ là người hay nhóm. Nguy hiểm vì một người đặt được tên trùng với tên nhóm có thể hưởng quyền của nhóm. Hãy ghi rõ <code>user:</code> hoặc <code>group:</code>. Chương trình soát <code>02-soi.mjs</code>:</p>
<pre><code class="language-javascript">// Soát phần đăng nhập + phân quyền của một tệp JCasC. KHÔNG phải trình kiểm của Jenkins.
import fs from 'node:fs';
import yaml from 'js-yaml';

for (const tep of process.argv.slice(2)) {
  const j = yaml.load(fs.readFileSync(tep, 'utf8')).jenkins;
  const loi = [];
  if (j.securityRealm?.local?.allowsSignup !== false &amp;&amp; j.securityRealm?.local)
    loi.push('allowsSignup chưa tắt: người lạ tự tạo tài khoản');
  const az = j.authorizationStrategy;
  if (!az) loi.push('thiếu authorizationStrategy');
  else if (typeof az === 'string') loi.push(&#96;chiến lược "&#36;{az}": không phân quyền chi tiết&#96;);
  const entries = az?.projectMatrix?.entries ?? az?.globalMatrix?.entries ?? [];
  for (const e of entries) {
    const [loai, v] = Object.entries(e)[0];
    if (loai === 'userOrGroup') loi.push(&#96;"&#36;{v.name}": không nói rõ là user hay group&#96;);
    if (v.name === 'anonymous') loi.push(&#96;anonymous có quyền: &#36;{v.permissions.join(', ')}&#96;);
    if (v.name === 'authenticated') {
      const du = v.permissions.filter((p) =&gt; p !== 'Overall/Read');
      if (du.length) loi.push(&#96;mọi người đăng nhập đều có: &#36;{du.join(', ')}&#96;);
    }
  }
  console.log(&#96;&#36;{tep}: &#36;{loi.length} vấn đề&#96;);
  for (const l of loi) console.log('  - ' + l);
}</code></pre>
<p>Chạy <code>node 02-soi.mjs b55/casc/jenkins.yaml b55/xau-casc.yaml</code>:</p>
<div class="out">b55/casc/jenkins.yaml: 0 vấn đề
b55/xau-casc.yaml: 4 vấn đề
  - allowsSignup chưa tắt: người lạ tự tạo tài khoản
  - anonymous có quyền: Overall/Read, Job/Read
  - mọi người đăng nhập đều có: Overall/Administer
  - "dev": không nói rõ là user hay group</div>

<h3>Chạy thử 4: sinh folder và quyền bằng code</h3>
<p>Bấm quyền từng folder trên giao diện thì không review được. Plugin matrix-auth hỗ trợ Job DSL (script Groovy mô tả job, đã gặp ở bài 5.2): khối <code>properties { authorizationMatrix { … } }</code> trong <code>folder(…)</code>. Chương trình <code>03-sinh.mjs</code> sinh khối đó từ mô hình, để thứ bạn kiểm và thứ bạn nạp cùng một nguồn:</p>
<pre><code class="language-javascript">// Từ mo-hinh.yaml sinh tệp JCasC tạo folder bằng Job DSL.
// Kho tài khoản nội bộ của Jenkins không có nhóm =&gt; đổi nhóm thành từng người.
import fs from 'node:fs';
import yaml from 'js-yaml';

const m = yaml.load(fs.readFileSync('b55/mo-hinh.yaml', 'utf8'));
const thanhVien = (nhom) =&gt; Object.keys(m.nguoi).filter((n) =&gt; m.nguoi[n].includes(nhom));
const q = (s) =&gt; &#96;'&#36;{s}'&#96;;

const khoi = Object.entries(m.thuMuc).map(([duong, muc]) =&gt; {
  const gop = {};
  for (const e of muc.entries)
    for (const ai of e.user ? [e.user] : thanhVien(e.group))
      gop[ai] = [...new Set([...(gop[ai] ?? []), ...e.permissions])];
  const dong = Object.entries(gop).map(([ai, ds]) =&gt;
    &#96;        user {&#92;n          name(&#36;{q(ai)})&#92;n          permissions([&#36;{ds.map(q).join(', ')}])&#92;n        }&#96;);
  return &#96;folder(&#36;{q(duong)}) {&#92;n  properties {&#92;n    authorizationMatrix {&#92;n&#96; +
    &#96;      inheritanceStrategy {&#92;n        &#36;{muc.keThua}()&#92;n      }&#92;n&#96; +
    &#96;      entries {&#92;n&#36;{dong.join('&#92;n')}&#92;n      }&#92;n    }&#92;n  }&#92;n}&#96;;
});

const ra = 'jobs:&#92;n  - script: |&#92;n' + khoi.join('&#92;n').replace(/^/gm, '      ') + '&#92;n';
fs.writeFileSync('b55/casc/folders.yaml', ra);
const doc = yaml.load(ra);
console.log(&#96;đã ghi b55/casc/folders.yaml: &#36;{khoi.length} folder, &#36;{ra.split('&#92;n').length - 1} dòng&#96;);
console.log('khoá cấp cao:', Object.keys(doc).join(', '));
console.log(doc.jobs[0].script.split("folder('web/deploy-prod')")[1].trim().split('&#92;n').slice(0, 14).join('&#92;n'));</code></pre>
<div class="out">đã ghi b55/casc/folders.yaml: 3 folder, 51 dòng
khoá cấp cao: jobs
{
  properties {
    authorizationMatrix {
      inheritanceStrategy {
        nonInheriting()
      }
      entries {
        user {
          name('lan')
          permissions(['Job/Read', 'Job/Build'])
        }
      }
    }
  }</div>
<p>Kho tài khoản riêng của Jenkins không quản nhóm, nên trong lab chương trình đổi mỗi nhóm thành từng người. Ở công ty, nhóm đến từ LDAP/SSO và bạn khai thẳng <code>group { name('doi-web') … }</code>. Phần Groovy này chưa được Jenkins thật chạy trong bài.</p>

<h3>Quyền của người khác với quyền của build</h3>
<p>Bảng matrix chặn <em>người</em> bấm nút. Nhưng khi build đã chạy, nó mang danh tính gì? Theo tài liệu Build authorization, mặc định mọi build chạy dưới người dùng nội bộ <code>SYSTEM</code> có toàn quyền: chạy trên bất kỳ node nào, tạo hay xoá job, khởi động và huỷ build khác. Nghĩa là người sửa được một Jenkinsfile có thể làm qua build những việc mà giao diện không cho họ làm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Người</span><span class="lz-t">Có Job/Build ở web</span><span class="lz-d">Giao diện không cho đụng job của đội khác.</span></div>
<div class="lz-step"><span class="lz-k">Mã</span><span class="lz-t">Sửa Jenkinsfile</span><span class="lz-d">Quyền ghi repo quyết định ai làm được, không phải matrix.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">Chạy dưới SYSTEM</span><span class="lz-d">Có thể gọi bước tác động tới job khác.</span></div>
</div>
<p>Phòng: review mọi thay đổi Jenkinsfile; bảo vệ nhánh chính; controller không nhận build (<code>numExecutors: 0</code>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>); đội không tin nhau thì tách agent, có khi tách controller. Tài liệu có nhắc plugin <em>Authorize Project</em> để build chạy dưới một người cụ thể, kèm lưu ý cách này có giới hạn; đọc kỹ trước khi áp.</p>

<h3>Đăng nhập qua LDAP</h3>
<p>LDAP giống cuốn danh bạ công ty: mỗi người một mục, có nhóm. Jenkins nhận tên và mật khẩu bạn gõ, rồi đem hỏi máy chủ danh bạ. Tệp <code>b55/ldap.yaml</code> (mẫu, tên miền giả):</p>
<pre><code class="language-yaml">jenkins:
  securityRealm:
    ldap:
      configurations:
        - server: "ldaps://ldap.cong-ty.example"
          rootDN: "dc=cong-ty,dc=example"
          managerDN: "cn=jenkins-doc,dc=cong-ty,dc=example"
          managerPasswordSecret: "&#36;{trim:&#36;{readFile:/run/secrets/ldap_password}}"
          userSearch: "uid={0}"</code></pre>
<p>Trước hết là cách đọc mấy chuỗi <code>dc=…</code>, <code>cn=…</code>. Danh bạ là một cái cây, và <strong>DN</strong> (Distinguished Name, tên phân biệt) là "địa chỉ đầy đủ" của một mục trong cây đó, viết từ mục ra tới gốc, các phần cách nhau bằng dấu phẩy. <code>dc</code> (domain component) là một thành phần của tên miền, <code>cn</code> (common name) là tên của mục, <code>uid</code> là tên đăng nhập. Ví dụ người dùng <code>lan</code> có thể có DN <code>uid=lan,dc=cong-ty,dc=example</code>; đọc từ gốc xuống:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dc=example</span><span class="lz-v">Phần cuối của tên miền <code>cong-ty.example</code>.</span></div>
<div class="lz-layer"><span class="lz-k">dc=cong-ty</span><span class="lz-v">Phần đầu của tên miền. Hai tầng này ghép lại là <code>rootDN</code>.</span></div>
<div class="lz-layer"><span class="lz-k">uid=lan</span><span class="lz-v">Mục của người có tên đăng nhập <code>lan</code>. Tài khoản dịch vụ trong tệp mẫu thì được gọi bằng <code>cn=jenkins-doc</code>.</span></div>
</div>
<ul>
<li><code>ldaps://</code> là LDAP qua TLS (mã hoá), cổng mặc định 636. Ghi tên máy trơn nghĩa là cổng 389 không mã hoá.</li>
<li><code>rootDN</code>: gốc cây danh bạ để tìm. <code>userSearch</code>: cách tìm một người, <code>{0}</code> được thay bằng tên đăng nhập.</li>
<li><code>managerDN</code> + mật khẩu: tài khoản dịch vụ chỉ để đọc danh bạ. Đừng dùng tài khoản của một người.</li>
<li><strong>Referral</strong> (chuyển hướng LDAP) là việc máy chủ LDAP không tự trả lời mà bảo client sang hỏi máy chủ khác. Plugin đăng nhập cũng phải vá: trang plugin LDAP liệt kê SECURITY-3654 (chạy mã từ xa qua referral không được kiểm). Giữ cách xử lý referral ở mặc định <code>ignore</code>, tức là không đi theo.</li>
</ul>

<h3>Đăng nhập qua SSO bằng OpenID Connect</h3>
<p>Với <strong>OIDC</strong> (OpenID Connect, chuẩn đăng nhập xây trên OAuth), Jenkins không bao giờ thấy mật khẩu của bạn. ↪ Luồng chi tiết đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-8-2-luong-code-pkce">Authentication 8.2</a>. Với Jenkins nó trông thế này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mở Jenkins</span><span class="lz-d">Jenkins chuyển trình duyệt sang IdP (nhà cung cấp danh tính).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đăng nhập ở IdP</span><span class="lz-d">Mật khẩu và yếu tố thứ hai gõ ở trang của công ty.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Quay về</span><span class="lz-d">Trình duyệt về <code>…/securityRealm/finishLogin</code> kèm mã.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đổi mã lấy token</span><span class="lz-d">Jenkins đọc tên và nhóm từ các claim (trường thông tin trong token).</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Matrix quyết định</span><span class="lz-d">Tên nhóm phải khớp với <code>group</code> trong bảng quyền.</span></div>
</div>
<p>Tệp <code>b55/oidc.yaml</code> cho plugin <code>oic-auth</code> (mẫu, địa chỉ giả):</p>
<pre><code class="language-yaml">jenkins:
  securityRealm:
    oic:
      serverConfiguration:
        wellKnown:
          wellKnownOpenIDConfigurationUrl: "https://sso.cong-ty.example/.well-known/openid-configuration"
      clientId: "jenkins-labflow"
      clientSecret: "&#36;{trim:&#36;{readFile:/run/secrets/oidc_secret}}"
      userNameField: "preferred_username"
      groupsFieldName: "groups"
      properties:
        - escapeHatch:
            username: "cuu-ho"
            secret: "&#36;{trim:&#36;{readFile:/run/secrets/escape_secret}}"
            group: "devops"
        - "pkce"</code></pre>
<p>Trong tệp trên, <code>pkce</code> bật PKCE, lớp chống bị đánh cắp mã ở bước 3 (đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-8-2-luong-code-pkce">Authentication 8.2</a>): kẻ lấy được mã mà không có chuỗi bí mật Jenkins tạo cho lần đăng nhập đó thì không đổi được token. Phía IdP bạn đăng ký địa chỉ quay về <code>https://jenkins.cong-ty.example/securityRealm/finishLogin</code>. Tên claim <code>preferred_username</code> và <code>groups</code> tuỳ IdP, phải hỏi đội quản IdP. <code>escapeHatch</code> là "cửa thoát hiểm": một tài khoản dự phòng để vào khi IdP hỏng. Nó đi vòng qua SSO, nên mật khẩu phải mạnh, cất ở kho bí mật, và mỗi lần dùng phải có lý do. SSO bằng SAML dùng plugin <code>saml</code>; ý tưởng tương tự, khoá cấu hình khác, đọc trang plugin.</p>
<p>Jenkins chỉ có <strong>một</strong> security realm tại một thời điểm. Chuyển sang SSO là kho tài khoản cũ không đăng nhập được nữa. Vì vậy hãy thử trên bản sao trước.</p>
<table>
<thead><tr><th></th><th>LDAP</th><th>OIDC / SAML</th></tr></thead>
<tbody>
<tr><td>Jenkins có thấy mật khẩu?</td><td>Có, rồi chuyển cho danh bạ</td><td>Không</td></tr>
<tr><td>Đa yếu tố (MFA)</td><td>Khó thêm ở bước này</td><td>Do IdP làm</td></tr>
<tr><td>Khoá người nghỉ việc</td><td>Khoá trong danh bạ</td><td>Khoá ở IdP</td></tr>
</tbody>
</table>
<p>Khoá ở nguồn chưa chắc thu hồi mọi thứ. API token (mã dùng thay mật khẩu cho script) và khoá đã cấp riêng trong Jenkins cần được kiểm khi một người rời dự án.</p>
<div class="callout danger"><p><strong>Tự khoá mình ngoài cửa.</strong> Tài liệu có cách cứu: chặn Jenkins chỉ nghe ở <code>127.0.0.1</code> trước, rồi đặt trong tệp JCasC như dưới (hoặc sửa <code>config.xml</code>: bỏ <code>securityRealm</code>, <code>authorizationStrategy</code>, đặt <code>useSecurity</code> thành <code>false</code>) và khởi động lại. Sửa xong phải bật bảo mật lại ngay.</p></div>
<pre><code class="language-yaml">jenkins:
  authorizationStrategy: unsecured   # TẠM THỜI: ai vào cũng toàn quyền</code></pre>

<h3>Audit trail: ai đã làm gì, lúc nào</h3>
<p>↪ Ghi gì và tuyệt đối không ghi gì đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">Authentication 11.4 — nhật ký kiểm toán</a>. <strong>Audit trail</strong> (dấu vết kiểm toán) là sổ ra vào của tổng đài. Với Jenkins, plugin <code>audit-trail</code> theo trang của nó ghi mặc định các thao tác có tác động như tạo, cấu hình, xoá job, khởi động và xoá build; các tuỳ chọn ghi đăng nhập, việc dùng credential và việc chạy script Groovy cũng bật sẵn. Tệp <code>b55/casc/audit.yaml</code>:</p>
<pre><code class="language-yaml">unclassified:
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5</code></pre>
<p><code>%g</code> là số thứ tự tệp khi xoay vòng; <code>count</code> là số tệp giữ lại; <code>limit</code> chặn cỡ mỗi tệp (xem đơn vị trên trang plugin). Ngoài ghi tệp còn có đích syslog (gửi sang máy thu log).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Audit Trail</div><div class="lz-nsub">Ai gọi thao tác nào, lúc nào</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Job Configuration History</div><div class="lz-nsub">Cấu hình job đổi dòng nào (plugin jobConfigHistory)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Git của Jenkinsfile và JCasC</div><div class="lz-nsub">Ai đổi pipeline và quyền, ai duyệt</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Log reverse proxy và IdP</div><div class="lz-nsub">Từ đâu tới, đăng nhập nào</div></div></div>
</div>
<ul>
<li>Sau reverse proxy (máy chủ đứng trước, ví dụ nginx), plugin có thể chỉ thấy IP của proxy. Cấu hình proxy đặt header <code>X-Forwarded-For</code>, và đừng tin header do client tự gửi.</li>
<li>Quản trị viên sửa được tệp nằm trên controller. Muốn sổ đáng tin, đẩy log sang nơi họ không tự xoá được.</li>
<li>Sổ chỉ có từ lúc bật. Bật <em>trước</em> khi cần.</li>
<li>Job Configuration History lưu bản chép <code>config.xml</code>; trang của nó từng cảnh báo SECURITY-3742 (bí mật mã hoá trong cấu hình không được che), nên cài thì phải theo dõi bản vá.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng chung tài khoản <code>admin</code> cho cả đội.</strong> Audit trail ghi rất đủ, nhưng dòng nào cũng là "admin", nên không trả lời được "ai". Tránh: mỗi người một tài khoản từ SSO; <code>admin</code> cục bộ hoặc cửa thoát hiểm chỉ dùng khi cứu hộ.</p></div>

<h3>Chạy thử 5: kiểm từ ngoài vào, như một người lạ</h3>
<p>Cấu hình đúng trên giấy chưa đủ. Hãy hỏi Jenkins khi không đăng nhập. Lưu <code>b55/kiem-cong.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hỏi Jenkins khi KHÔNG đăng nhập: mọi đường dẫn dưới đây phải bị từ chối.
set -euo pipefail

url="&#36;{1:-http://localhost:8081}"
hong=0
for duong in /api/json /computer/api/json /job/web/api/json; do
  ma=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url$duong")
  case "$ma" in
    401 | 403 | 404) echo "OK    $ma $duong" ;;
    *) echo "HỎNG  $ma $duong"; hong=1 ;;
  esac
done
exit "$hong"</code></pre>
<p>Máy soạn không có Jenkins, nên bài chạy script với <strong>hai server giả</strong> viết bằng Node để chứng minh script phân biệt được hai trường hợp. Đây không phải câu trả lời của Jenkins. Lưu thành <code>jgc-lab/04-cong.mjs</code> (cần có <code>shellcheck</code> trên máy):</p>
<pre><code class="language-javascript">// Chạy THẬT kiem-cong.sh với hai server GIẢ trên 127.0.0.1 (đóng vai Jenkins), cộng shellcheck thật.
import http from 'node:http';
import { execFile, execFileSync } from 'node:child_process';

const sc = 'b55/kiem-cong.sh';
execFileSync('shellcheck', [sc]);
console.log('shellcheck kiem-cong.sh: không cảnh báo');

for (const [ten, cong, ma] of [['giả lập: chặn người vô danh', 20440, 403], ['giả lập: cho đọc vô danh', 20441, 200]]) {
  const sv = http.createServer((_req, res) =&gt; { res.writeHead(ma); res.end(); });
  await new Promise((r) =&gt; sv.listen(cong, '127.0.0.1', r));
  try {
    const kq = await new Promise((r) =&gt; execFile('bash', [sc, &#96;http://127.0.0.1:&#36;{cong}&#96;], { timeout: 15000 },
      (err, stdout) =&gt; r({ stdout, code: err?.code ?? 0 })));
    console.log(&#96;== &#36;{ten}&#96;);
    process.stdout.write(kq.stdout);
    console.log(&#96;mã thoát: &#36;{kq.code}&#96;);
  } finally {
    sv.close();
  }
}</code></pre>
<div class="out">shellcheck kiem-cong.sh: không cảnh báo
== giả lập: chặn người vô danh
OK    403 /api/json
OK    403 /computer/api/json
OK    403 /job/web/api/json
mã thoát: 0
== giả lập: cho đọc vô danh
HỎNG  200 /api/json
HỎNG  200 /computer/api/json
HỎNG  200 /job/web/api/json
mã thoát: 1</div>
<p>Mọi tệp YAML của bài cũng được đọc lại bằng js-yaml để bắt lỗi thụt lề (không chứng minh Jenkins hiểu khoá). Hai tệp <code>ldap.yaml</code>, <code>oidc.yaml</code> là hai tệp mẫu ở trên:</p>
<pre><code class="language-javascript">// Đọc lại mọi tệp YAML của bài bằng js-yaml (bắt lỗi thụt lề)
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'b55/';
for (const t of ['casc/jenkins.yaml', 'casc/audit.yaml', 'casc/folders.yaml', 'ldap.yaml', 'oidc.yaml']) {
  const doc = yaml.load(fs.readFileSync(D + t, 'utf8'));
  const [goc, con] = Object.entries(doc)[0];
  console.log(&#96;&#36;{t}: &#36;{goc} -&gt; &#36;{Array.isArray(con) ? con.length + ' mục' : Object.keys(con).join(', ')}&#96;);
}</code></pre>
<div class="out">casc/jenkins.yaml: jenkins -&gt; systemMessage, numExecutors, securityRealm, authorizationStrategy
casc/audit.yaml: unclassified -&gt; audit-trail
casc/folders.yaml: jobs -&gt; 1 mục
ldap.yaml: jenkins -&gt; securityRealm
oidc.yaml: jenkins -&gt; securityRealm</div>

<h3>Dựng thật trên lab của bạn</h3>
<p>Dùng bộ tệp JCasC của bài 5.2. Chuẩn bị một bản sao riêng tên <code>b55-lab</code> (thư mục <code>b55</code> của các bước trên giữ nguyên):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong jgc-lab (đã có b52 của bài 5.2). b55-lab là bản sao để nghịch quyền.
set -euo pipefail

docker compose -f b52/compose.yaml down
cp -r b52 b55-lab
rm b55-lab/casc/jobs.yaml
openssl rand -base64 18 &gt; b55-lab/secrets/lab_password
printf 'cloudbees-folder:6.1107.v31f8955765c8&#92;naudit-trail:472.vb_51e5934ec50&#92;n' &gt;&gt; b55-lab/plugins.txt</code></pre>
<p>Trong <code>b55-lab/casc/jenkins.yaml</code>, thay hai khối <code>securityRealm</code> và <code>authorizationStrategy</code> bằng hai khối ở bước 3; giữ nguyên <code>nodes</code> và <code>unclassified</code>. Chép thêm <code>audit.yaml</code> và <code>folders.yaml</code> (do <code>03-sinh.mjs</code> sinh) từ <code>b55/casc/</code> sang <code>b55-lab/casc/</code>. Sửa <code>b55-lab/compose.yaml</code> theo các dòng sau (chỉ là phần thay đổi, không phải cả tệp):</p>
<pre><code class="language-yaml">name: jgc-quyen          # đổi tên dự án để có volume riêng
services:
  jenkins:
    secrets:
      - admin_password
      - agent_key
      - gitlab_token
      - lab_password     # thêm
secrets:
  lab_password:          # thêm
    file: ./secrets/lab_password</code></pre>
<p>Rồi chạy script dựng lab và hỏi quyền:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Trong jgc-lab. curl tự hỏi mật khẩu (nội dung tệp b55-lab/secrets/lab_password).
set -euo pipefail

docker compose -f b55-lab/compose.yaml up -d --build
read -r -p 'Đợi Jenkins hiện trang đăng nhập rồi nhấn Enter ' _
bash b55/kiem-cong.sh http://localhost:8081

hoi() { curl -s -o /dev/null -w "%{http_code} $1 -&gt; $2&#92;n" -u "$1" "http://localhost:8081$2"; }
hoi lan   /job/web/api/json
hoi minh  /job/web/api/json
hoi cuong /job/web/job/deploy-prod/api/json
hoi lan   /job/web/job/deploy-prod/api/json</code></pre>
<p>Bốn câu hỏi trên chỉ là request <code>GET</code> đọc <code>api/json</code>. Đó không phải thao tác mà audit-trail ghi theo mẫu mặc định, và nhiều khả năng cũng không được tính là sự kiện đăng nhập, nên đừng trông chờ chúng để lại dòng nào. Muốn có thứ để tra, hãy tự tạo một thao tác:</p>
<ol>
<li>Mở <code>http://localhost:8081</code>, đăng nhập <code>admin</code> (mật khẩu trong <code>b55-lab/secrets/admin_password</code>).</li>
<li>Vào folder <code>web</code>, chọn <em>New Item</em>, đặt tên <code>thu-audit</code>, kiểu <em>Freestyle project</em>, lưu lại.</li>
<li>Bấm <em>Build Now</em>. Build có phải xếp hàng chờ agent cũng không sao: thứ cần kiểm là thao tác bấm.</li>
</ol>
<p>Sau đó mới xem nhật ký:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy SAU khi đã bấm Build trên trình duyệt bằng tài khoản admin.
docker compose -f b55-lab/compose.yaml exec jenkins sh -c 'tail -n 20 /var/jenkins_home/audit-*.log'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và không dùng Docker) — trên máy bạn, cần thấy:</strong> script <code>kiem-cong.sh</code> in toàn dòng <code>OK</code> với mã từ chối; <code>lan</code> hỏi <code>/job/web</code> và <code>web/deploy-prod</code> nhận <code>200</code>; <code>minh</code> hỏi <code>/job/web</code> và <code>cuong</code> hỏi <code>deploy-prod</code> <em>không</em> nhận <code>200</code> (thường là 404, vì Jenkins giấu cả sự tồn tại); lệnh <code>tail</code> in ra dòng của lần bấm Build, có <code>thu-audit</code> và <code>admin</code>. Nếu Jenkins không lên, đọc <code>docker compose -f b55-lab/compose.yaml logs jenkins</code> và tìm tên khoá YAML bị báo lỗi. <strong>Đạt khi:</strong> bốn câu hỏi quyền ra đúng như trên và bạn tìm được trong nhật ký dòng của lần bấm Build job <code>thu-audit</code> do <code>admin</code> thực hiện.</p></div>

<h3>Đối chiếu nhanh với GitHub Actions và GitLab</h3>
<table>
<thead><tr><th>Câu hỏi</th><th>Jenkins</th><th>GitHub</th><th>GitLab</th></tr></thead>
<tbody>
<tr><td>Danh tính từ đâu</td><td>Bạn chọn security realm</td><td>Tài khoản GitHub (SAML SSO cần GitHub Enterprise Cloud)</td><td>Tài khoản GitLab, LDAP/SSO tuỳ bản</td></tr>
<tr><td>Đơn vị chia quyền</td><td>Folder, job</td><td>Organization, team, repository</td><td>Group, subgroup, project</td></tr>
<tr><td>Kiểu quyền</td><td>Từng ô trong matrix</td><td>Vai trên repository</td><td>Vai như Reporter, Developer, Maintainer</td></tr>
<tr><td>Chặn deploy production</td><td>Folder riêng, bước <code>input</code> có <code>submitter</code></td><td>Environment có người duyệt (repo riêng tư: tuỳ gói)</td><td>Protected environment (Premium/Ultimate)</td></tr>
</tbody>
</table>
<p>Về gói của GitHub: theo tài liệu, ở các gói Free, Pro và Team, người duyệt bắt buộc (required reviewers) chỉ dùng được trên repo công khai. Hãy kiểm gói trước khi coi đó là chốt chặn.</p>
<p><strong>Lỗi phân quyền deploy hay gặp ở Jenkins:</strong> bước <code>input</code> (dừng pipeline chờ người bấm) <em>không có</em> <code>submitter</code> thì ai có quyền build job đó cũng bấm duyệt được. Ghi rõ người hoặc nhóm được duyệt (đoạn minh hoạ, chưa chạy trên Jenkins thật):</p>
<pre><code class="language-text">stage('Deploy prod') {
  steps {
    input message: 'Deploy prod?', submitter: 'release-managers'
    echo 'approved'
  }
}</code></pre>
<p>Lưu ý: quản trị viên (<code>Overall/Administer</code>) vẫn duyệt được dù không nằm trong <code>submitter</code>. Người có <code>Job/Cancel</code> vẫn bấm huỷ được. Và vì người sửa được Jenkinsfile cũng xoá được <code>submitter</code>, chốt này phải đi cùng review mã.</p>
<p>↪ Con người làm chốt duyệt đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>. Phía GitLab sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">8.4</a>.</p>

<h3>Còn cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com không có Jenkins: một VPS, Docker Compose, deploy bằng script chạy tay. "Ai được deploy" hiện được quyết định bởi ai vào được máy và có quyền đẩy ảnh. Với một người vận hành, như vậy vẫn đủ; dựng matrix và SSO chỉ thêm thứ phải vá. Khi có người thứ hai, thứ ba cùng phát hành thì khác: cần tài khoản riêng, quyền theo việc và sổ ghi ai bấm. Đợt phát hành app desktop 19–20/08/2026, nhiều phiên làm việc cùng bấm phát hành, cho thấy "ai được bấm, bấm lúc nào" phải do hệ thống chốt chứ không dựa vào trí nhớ. Phân quyền chỉ trả lời "ai"; việc chặn trùng vẫn cần chốt riêng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đăng nhập qua SSO/LDAP của công ty; không mở đăng ký; <code>anonymous</code> không có quyền.</li>
<li>Quyền cấp cho <strong>nhóm</strong>, không cấp cho từng người. Vào đội là thêm vào nhóm, rời đội là gỡ khỏi nhóm.</li>
<li>Mỗi đội một folder; credential của đội nằm trong folder của đội; job deploy production nằm ở nơi cắt kế thừa.</li>
<li>Rất ít người có Administer. Quyền và folder khai bằng JCasC/Job DSL, đổi qua merge request.</li>
<li>Audit trail bật từ ngày đầu, đẩy ra ngoài controller; rà quyền định kỳ.</li>
<li>Intern thường được giao: "kiểm vì sao bạn mới không thấy job", "thêm folder cho đội mới theo mẫu". Đừng xin Administer; hãy hỏi mình thuộc nhóm nào và nhóm đó được gì.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "Xác thực và phân quyền trong Jenkins khác nhau thế nào?"</strong> Trả lời mẫu: "Security realm kiểm danh tính, ví dụ LDAP hay SSO. Authorization strategy quyết định danh tính đó được làm gì, thường là matrix." Hỏi tiếp: <em>vì sao đã đăng nhập SSO rồi vẫn cần matrix?</em> Vì SSO chỉ chứng minh bạn là nhân viên, không nói bạn thuộc dự án nào. Lỗi hay gặp: để "Logged-in users can do anything" rồi bảo có SSO nên an toàn.</p>
<p><strong>2. (Fresher) "Làm sao để đội A không thấy job của đội B?"</strong> "Project-based matrix, mỗi đội một folder, quyền cấp cho nhóm trên folder; toàn cục chỉ cho Overall/Read." Hỏi tiếp: <em>vì sao không cấp Job/Read toàn cục rồi chặn ở folder B?</em> Vì quyền chỉ cộng, không có ô cấm. Lỗi hay gặp: nói "bỏ tích ở folder B là xong".</p>
<p><strong>3. (1–2 năm) "Chuyển Jenkins sang SSO, bạn làm theo thứ tự nào?"</strong> "Dựng bản sao từ JCasC, đăng ký địa chỉ quay về ở IdP, ánh xạ nhóm, chuẩn bị đường cứu hộ, thử bằng tài khoản thường lẫn quản trị, chạy script nào dùng API token, rồi mới đổi bản thật." Hỏi tiếp: <em>vì sao cần đường cứu hộ?</em> IdP hỏng hoặc ánh xạ nhóm sai thì không ai vào được. Lỗi hay gặp: đổi thẳng trên production.</p>
<p><strong>4. (3+ năm) "Đã phân quyền theo folder mà bạn vẫn không coi các đội là cô lập, vì sao?"</strong> "Build mặc định chạy dưới SYSTEM, các đội dùng chung controller, plugin và có khi chung agent. Cần agent riêng, review Jenkinsfile, và nếu yêu cầu cô lập mạnh thì tách controller." Hỏi tiếp: <em>tách controller tốn gì?</em> Nhân đôi việc vá, sao lưu và quản quyền. Lỗi hay gặp: coi folder là ranh giới bảo mật tuyệt đối.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>mo-hinh.yaml</code>, <code>ky-vong.yaml</code>, chạy <code>01-quyen.mjs</code> và đối chiếu output.</li>
<li>Thêm người <code>an</code> thuộc <code>doi-mobile</code> vào mục <code>nguoi</code>; viết thêm hai dòng kỳ vọng: <code>an</code> build được <code>mobile</code>, không đọc được <code>web</code>.</li>
<li>Đổi <code>web/deploy-prod</code> sang <code>inheritingGlobal</code> rồi đoán trước dòng nào đổi, sau đó mới chạy.</li>
<li>Chạy <code>node 02-soi.mjs b55/casc/jenkins.yaml</code>. Chương trình này chỉ soát tệp JCasC, <strong>không</strong> soát <code>mo-hinh.yaml</code> bạn vừa sửa (đưa tệp đó vào sẽ sập với <code>TypeError</code>). Rồi chạy <code>node 03-sinh.mjs</code> và đọc <code>b55/casc/folders.yaml</code>.</li>
<li>Nếu máy có Docker: làm mục "Dựng thật trên lab của bạn".</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01-quyen.mjs</code> in <code>lệch kỳ vọng: 0/12</code> với mô hình đã thêm <code>an</code>, và bạn giải thích được kết quả của bước 3 bằng một câu.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Security realm (nguồn danh tính)</span><span class="v">Nơi kiểm bạn là ai: kho riêng, LDAP, SSO.</span></div>
<div class="kv"><span class="k">Authorization strategy (chiến lược phân quyền)</span><span class="v">Luật quyết định danh tính được làm gì.</span></div>
<div class="kv"><span class="k">Matrix security (bảng quyền)</span><span class="v">Bảng người/nhóm × quyền.</span></div>
<div class="kv"><span class="k">Folder (thư mục job)</span><span class="v">Ngăn gom job, mang quyền và credential riêng.</span></div>
<div class="kv"><span class="k">Inheritance (kế thừa)</span><span class="v">Folder con nhận hay không nhận quyền cấp trên.</span></div>
<div class="kv"><span class="k">SSO (đăng nhập một lần)</span><span class="v">Một tài khoản công ty dùng cho nhiều hệ thống.</span></div>
<div class="kv"><span class="k">IdP (nhà cung cấp danh tính)</span><span class="v">Hệ thống giữ tài khoản và cấp token đăng nhập.</span></div>
<div class="kv"><span class="k">Audit trail (dấu vết kiểm toán)</span><span class="v">Sổ ghi ai làm gì, lúc nào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Security realm trả lời "ai", authorization strategy trả lời "được gì"; thiếu một trong hai là hở.</li>
<li>Tắt đăng ký tự do, không cấp gì cho <code>anonymous</code>, và coi <code>Overall/Read</code> là quyền thật chứ không vô hại.</li>
<li>Quyền matrix chỉ cộng; muốn một folder kín thì đừng cấp rộng ở trên hoặc cắt kế thừa.</li>
<li>Quyền riêng theo folder cần chiến lược Project-based; cấp cho nhóm, mỗi đội một folder.</li>
<li>Build mặc định chạy dưới SYSTEM, nên review Jenkinsfile và tách agent cũng là phân quyền.</li>
<li>Mỗi người một tài khoản và audit trail bật sẵn thì mới trả lời được "ai đã làm".</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/security/managing-security/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Jenkins — Managing Security</span><span class="lc-sub">Các security realm và chiến lược phân quyền.</span></span></a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/access-control/permissions/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Jenkins — Permissions</span><span class="lc-sub">Từng quyền cho làm gì, quyền nào kéo theo quyền nào.</span></span></a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/build-authorization/" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">Jenkins — Access Control for Builds</span><span class="lc-sub">Vì sao build chạy dưới SYSTEM là điều cần để ý.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/matrix-auth/" target="_blank" rel="noopener"><span class="lc-ico">🧮</span><span class="lc-body"><span class="lc-title">Matrix Authorization Strategy</span><span class="lc-sub">Ba kiểu kế thừa và các lưu ý khi cấp quyền.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/oic-auth/" target="_blank" rel="noopener"><span class="lc-ico">🪪</span><span class="lc-body"><span class="lc-title">OpenID Connect Authentication</span><span class="lc-sub">Cấu hình SSO bằng OIDC cho Jenkins.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/ldap/" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">LDAP plugin</span><span class="lc-sub">Cấu hình đăng nhập bằng danh bạ và cảnh báo bảo mật.</span></span></a>
<a class="link-card" href="https://plugins.jenkins.io/audit-trail/" target="_blank" rel="noopener"><span class="lc-ico">🧾</span><span class="lc-body"><span class="lc-title">Audit Trail plugin</span><span class="lc-sub">Ghi những gì, gửi log đi đâu.</span></span></a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener"><span class="lc-ico">🚨</span><span class="lc-body"><span class="lc-title">Jenkins Security Advisory 24/01/2024</span><span class="lc-sub">CVE-2024-23897 và vì sao quyền đọc cũng đáng giữ.</span></span></a>
</div>
`,
    },
    {
      title: "5.6 — 🧪 Lab 5: a Jenkins you can delete and rebuild|||5.6 — 🧪 Lab 5: một Jenkins dám xoá và dựng lại",
      slug: "jgc-5-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Đưa một Jenkins dựng tay của LabFlow vào Git: ghim và vá plugin, JCasC, quyền theo folder, shared library, thông báo; chấm 10 điểm rồi làm Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Lab and project milestone 5</span>
<h2>A team Jenkins is only trustworthy when you dare to delete it and rebuild it from Git</h2>
<p class="lead">This lab turns all of chapter 5 into one real job. You inherit a Jenkins that someone set up for LabFlow, see with your own eyes where it fails, fix its configuration, plugins, permissions, shared library and notifications, then grade it out of 10 with a program. At the end you rebuild the controller (the coordinating Jenkins machine) in your lab and do project milestone 5 for your own topic.</p>
<p>Before you start: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, Node 22.18 or newer, bash, curl, shellcheck (a shell script linter). The local grading part needs <strong>no</strong> Docker and no Jenkins. The real build part needs Docker and the folders <code>b52</code>, <code>b55-lab</code> and the repository <code>labflow-lib</code> from lessons <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">5.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">5.5</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">5.1</a>. On Windows, work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">GitHub Actions 12.4 — templates for an organisation</a>: shared templates save effort but need a maintainer and pinned versions. This lab does not teach that again. It makes you apply it to what GitHub handles for you and Jenkins does not: the CI server itself, its plugins, and who may do what on it.</p></div>

<h3>The situation: the Jenkins nobody dares to switch off</h3>
<p>An imagined situation. In your first week of an internship, your mentor writes: "The person who set up that Jenkins moved to another project. The whole team shares the <code>admin</code> password. The client wants proof that it can be rebuilt and that nobody has more rights than needed. Please put it into Git." You open it: builds are green, the chat channel is full of messages, and nobody dares to restart the machine.</p>
<p>Think of a taxi dispatch office where the wiring plan exists only in one person's head. On a normal day everything works. When a fuse blows, nobody knows which wire goes where. <strong>Configuration as Code</strong> (settings written as files) is the assembly drawing. A <strong>shared library</strong> (pipeline code used by many repositories) is the company handbook. The drawing is only worth something when another person can rebuild from it.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy the handover</span><span class="lz-d">Eight files: Docker image, plugins, configuration, permissions, two library scripts, two Jenkinsfiles. This is what you fix, not everything needed to build the controller (see step B).</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Look at today</span><span class="lz-d">Really run both scripts against a fake app to see where they lie.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Ten criteria, one point each.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Build, delete, rebuild</span><span class="lz-d">On your own lab Jenkins, with its own volume.</span></div></div>

<h3>Map of chapter 5: five lessons become ten criteria</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle">Which code do ten repositories share, at which version, with what power?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">Shared libraries</a> → criteria 8 and 9.</div></div></div><div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle">If the controller is lost, what do you rebuild it from?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC</a> → criteria 1, 4, 5.</div></div></div><div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle">Whose code is running inside the controller?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">Plugins and security advisories</a> → criteria 2, 3.</div></div></div><div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle">When should the team be called?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">Notifications on state change</a> → criterion 10.</div></div></div><div class="lz-node"><span class="lz-badge">5.5</span><div class="lz-nbody"><div class="lz-ntitle">Who may do what, and who did it?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">Authentication, authorization, audit trail (a log of actions)</a> → criteria 6, 7.</div></div></div></div>

<h3>The task and its requirements</h3>
<p>Edit the files in your copy <code>ban-cua-toi/</code> ("my version"). Do <strong>not</strong> edit the three <code>.mjs</code> files to make it pass.</p>
<ol>
<li>The Jenkins image and every plugin are pinned; the plugin installer does not pull the newest versions on its own.</li>
<li>Core and plugins are outside the vulnerable ranges in the table copied into the grader.</li>
<li>All plugins the configuration needs, and no extra plugin.</li>
<li>No password, token or key written directly in YAML.</li>
<li>The controller has 0 executors (build slots); builds run on an agent (worker machine) with the label (machine selection tag) <code>linux</code>.</li>
<li>Self sign-up off, Project-based Matrix authorization, logged-in users get only <code>Overall/Read</code> globally, audit trail on.</li>
<li><code>cuong</code> (intern) can build in <code>labflow</code> but cannot edit jobs or touch <code>labflow/prod</code>; <code>lan</code> can edit jobs in <code>labflow</code> and build in <code>prod</code> but not edit <code>prod</code>; <code>minh</code> (another team) and strangers see nothing.</li>
<li><code>labflow-lib</code> is an untrusted library (runs in the sandbox, a restricted cage), pinned in the configuration and in every Jenkinsfile.</li>
<li><code>smoke.sh</code> (smoke test: call a few addresses to see whether the app is alive) goes red on a 404 route, a 500 route, an app that is down, and when given no route at all.</li>
<li><code>thong-bao.sh</code> ("notify") only reports when the situation changes.</li>
</ol>

<h3>Starter code: create the handover folder</h3>
<p>Every value in this lab is fake. Create the folders first:</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b56/ban-giao/casc jgc-lab/b56/ban-giao/lib jgc-lab/b56/ban-giao/repos
cd jgc-lab/b56
npm install js-yaml@4
# Save the 8 handover files into ban-giao/, the 3 .mjs programs into b56/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (this block downloads a package from the network) — on your machine you should see:</strong> npm adds <code>js-yaml</code> to <code>b56/node_modules</code>. <strong>Done when:</strong> <code>node -e "import('js-yaml').then(()=&gt;console.log('ok'))"</code> prints <code>ok</code>.</p></div>
<p>Files 1 and 2: <code>ban-giao/Dockerfile</code> ("ban-giao" means handover), then <code>ban-giao/plugins.txt</code>.</p>
<pre><code class="language-text">FROM jenkins/jenkins:lts
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2147.v8a_8d38668c72
job-dsl
workflow-aggregator
git
matrix-auth
cloudbees-folder
assembla:1.4</code></pre>
<p>File 3: <code>ban-giao/casc/jenkins.yaml</code>. File 4: <code>ban-giao/casc/jobs.yaml</code>, which creates folders with Job DSL (describing jobs and folders as code).</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI"
  numExecutors: 2
  securityRealm:
    local:
      allowsSignup: true
      users:
        - id: "admin"
          password: "mat-khau-gia-123"
  authorizationStrategy:
    loggedInUsersCanDoAnything:
      allowAnonymousRead: true
unclassified:
  location:
    url: "http://localhost:8081/"
  globalLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "main"
        implicit: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://gitlab.com/ten-cua-ban/labflow-lib.git"</code></pre>
<pre><code class="language-yaml">jobs:
  - script: |
      folder('labflow') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('cuong'); permissions(['Job/Read', 'Job/Build', 'Job/Configure']) }
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }
      folder('labflow/prod') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }</code></pre>
<p>Files 5 and 6: the two scripts the library carries, <code>ban-giao/lib/smoke.sh</code> and <code>ban-giao/lib/thong-bao.sh</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: smoke.sh &lt;base-url&gt; &lt;route&gt;...
goc="$1"
shift
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r")"
  case "$ma" in
    5??)
      echo "HONG $r -&gt; $ma"
      exit 1
      ;;
    *) echo "OK   $r -&gt; $ma" ;;
  esac
done
exit 0</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: thong-bao.sh &lt;previous-result&gt; &lt;current-result&gt;
# Prints exactly one line: "GUI &lt;kind&gt;" (send) or "IM" (silent)
nay="$2"
echo "GUI $nay"</code></pre>
<p>File 7: <code>ban-giao/repos/api.Jenkinsfile</code>. File 8, <code>web.Jenkinsfile</code>, is identical except that the route <code>/api/phong</code> becomes <code>/api/trung?phong=A1&amp;tu=8&amp;den=10</code>.</p>
<pre><code class="language-text">@Library('labflow-lib') _
pipeline {
  agent any
  stages {
    stage('Smoke') {
      steps {
        labflowSmoke baseUrl: 'http://labflow-thu:3000', routes: ['/health', '/api/phong']
      }
    }
  }
  post {
    always { labflowBao() }
  }
}</code></pre>
<p>Save the first two programs directly in <code>b56/</code>. <code>may-chu-gia.mjs</code> ("fake server") plays the LabFlow app: only <code>/health</code> returns 200, <code>/api/trung</code> returns 500, everything else 404. The programs print Vietnamese text; each printed line is explained below.</p>
<pre><code class="language-javascript">// FAKE LabFlow app on 127.0.0.1:20430, plus a helper that really runs a bash script.
import http from 'node:http';
import { execFile } from 'node:child_process';

export const GOC = 'http://127.0.0.1:20430';
export const KHONG_AI_NGHE = 'http://127.0.0.1:20431';

export async function voiMayChu(viec) {
  const ma = { '/health': 200, '/api/trung': 500 };       // other routes: 404
  const s = http.createServer((q, r) =&gt; {
    r.writeHead(ma[new URL(q.url, GOC).pathname] ?? 404).end();
  });
  await new Promise((ok, loi) =&gt; s.once('error', loi).listen(20430, '127.0.0.1', ok));
  try {
    return await viec();
  } finally {
    s.close();
  }
}

export const chay = (tep, doiSo) =&gt; new Promise((ok) =&gt; {
  execFile('bash', [tep, ...doiSo], { timeout: 8000 }, (e, out, err) =&gt; {
    ok({ ma: e ? (e.code ?? 'bị giết') : 0, ra: (out + err).trim() });
  });
});</code></pre>
<pre><code class="language-javascript">// Look at the state BEFORE fixing: really runs the two scripts of the given folder.
// Usage: node 01-hien-trang.mjs ban-giao
import fs from 'node:fs';
import yaml from 'js-yaml';
import { GOC, KHONG_AI_NGHE, voiMayChu, chay } from './may-chu-gia.mjs';

const d = process.argv[2] ?? 'ban-giao';

console.log('== 1. smoke.sh gặp bản dựng cũ (route /api/phong trả 404)');
await voiMayChu(async () =&gt; {
  const r = await chay(&#96;&#36;{d}/lib/smoke.sh&#96;, [GOC, '/health', '/api/phong']);
  console.log(&#96;&#36;{r.ra}&#92;nmã thoát: &#36;{r.ma}&#96;);
});
console.log('== 2. smoke.sh khi app không chạy');
const t = await chay(&#96;&#36;{d}/lib/smoke.sh&#96;, [KHONG_AI_NGHE, '/health']);
console.log(&#96;&#36;{t.ra}&#92;nmã thoát: &#36;{t.ma}&#96;);

console.log('== 3. thong-bao.sh trên 10 lượt build (lịch sử giả định)');
const lichSu = ['SUCCESS', 'SUCCESS', 'FAILURE', 'FAILURE', 'FAILURE',
  'SUCCESS', 'SUCCESS', 'UNSTABLE', 'SUCCESS', 'SUCCESS'];
let truoc = '', tin = 0;
for (const nay of lichSu) {
  const r = await chay(&#96;&#36;{d}/lib/thong-bao.sh&#96;, [truoc, nay]);
  if (r.ra.startsWith('GUI')) tin++;
  truoc = nay;
}
console.log(&#96;số tin nhắn: &#36;{tin}/&#36;{lichSu.length}&#96;);

console.log('== 4. controller đang được khai thế nào');
const c = yaml.load(fs.readFileSync(&#96;&#36;{d}/casc/jenkins.yaml&#96;, 'utf8'));
console.log(&#96;numExecutors: &#36;{c.jenkins.numExecutors}&#96;);
console.log(&#96;allowsSignup: &#36;{c.jenkins.securityRealm.local.allowsSignup}&#96;);
console.log(&#96;phân quyền: &#36;{Object.keys(c.jenkins.authorizationStrategy)[0]}&#96;);
for (const k of ['globalLibraries', 'globalUntrustedLibraries']) {
  for (const l of c.unclassified?.[k]?.libraries ?? []) {
    console.log(&#96;thư viện &#36;{l.name}: &#36;{k}, bản mặc định &#36;{l.defaultVersion}&#96;);
  }
}</code></pre>

<h3>See it yourself: the green build is lying</h3>
<pre><code class="language-bash">cd jgc-lab/b56
node 01-hien-trang.mjs ban-giao        # look at the current state
cp -R ban-giao ban-cua-toi             # edit only this copy
node cham.mjs ban-cua-toi              # grade, fix, grade again
shellcheck ban-cua-toi/lib/*.sh</code></pre>
<p>The first command, run on the handover, printed this on the authoring machine:</p>
<div class="out">== 1. smoke.sh gặp bản dựng cũ (route /api/phong trả 404)
OK   /health -&gt; 200
OK   /api/phong -&gt; 404
mã thoát: 0
== 2. smoke.sh khi app không chạy
OK   /health -&gt; 000
mã thoát: 0
== 3. thong-bao.sh trên 10 lượt build (lịch sử giả định)
số tin nhắn: 10/10
== 4. controller đang được khai thế nào
numExecutors: 2
allowsSignup: true
phân quyền: loggedInUsersCanDoAnything
thư viện labflow-lib: globalLibraries, bản mặc định main</div>
<p>Block by block:</p>
<ul>
<li>Block 1: route <code>/api/phong</code> returned 404, yet the script wrote <code>OK</code> and exited with 0. Jenkins only looks at the exit code, so the stage stays green. cuongthai.com met exactly this shape on 02/07/2026: production ran a half-finished build with a missing route that returned 404; since then the check after deploy treats 404 as failure.</li>
<li>Block 2: <code>000</code> is what curl prints when it cannot connect. The app is completely down and the script still says "OK".</li>
<li>Block 3: ten builds, ten messages. After a week nobody reads that channel.</li>
<li>Block 4: the controller runs builds itself, anyone can sign up, any logged-in user can do everything, and a trusted library (runs outside the sandbox) comes from branch <code>main</code>. Put the four lines together: a stranger who creates an account can run code on the controller itself.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — shellcheck is green, so the script is correct.</strong> On the authoring machine shellcheck reported nothing for either handover script, although both behave completely wrongly. shellcheck finds shell writing mistakes; it does not know that you <em>want</em> a 404 to be red. Avoid it: every script that decides green or red needs a test that feeds it bad input and expects a non-zero exit code.</p></div>
<p>Output of shellcheck and of re-reading the YAML with js-yaml, for both the handover and the solution:</p>
<div class="out">== shellcheck lời giải
0 cảnh báo
== shellcheck bản bàn giao
0 cảnh báo
== YAML
ban-giao/casc/jenkins.yaml: jenkins, unclassified
ban-giao/casc/jobs.yaml: jobs
loi-giai/casc/jenkins.yaml: jenkins, unclassified
loi-giai/casc/jobs.yaml: jobs</div>

<h3>Rubric: the 10-point grader</h3>
<table><thead><tr><th>#</th><th>Criterion (1 point each)</th><th>How the grader checks it</th></tr></thead><tbody>
<tr><td>1</td><td>Image and plugins can be rebuilt</td><td>Reads Dockerfile, plugins.txt</td></tr>
<tr><td>2</td><td>No known advisory applies</td><td>Compares versions with a hand-copied table</td></tr>
<tr><td>3</td><td>Enough plugins, none extra</td><td>Compares with a "plugin and reason" list</td></tr>
<tr><td>4</td><td>No secrets in YAML</td><td>Walks the YAML tree</td></tr>
<tr><td>5</td><td>Builds run on an agent</td><td><code>numExecutors</code>, <code>nodes</code></td></tr>
<tr><td>6</td><td>Login, global rights, audit log</td><td>Reads the YAML</td></tr>
<tr><td>7</td><td>Folder permissions</td><td>Computes 9 "who, where, doing what" questions</td></tr>
<tr><td>8</td><td>Library: scope and version</td><td>Reads the YAML and the <code>@Library</code> line</td></tr>
<tr><td>9</td><td><code>smoke.sh</code> goes red at the right time</td><td><strong>Really runs</strong> 5 situations</td></tr>
<tr><td>10</td><td>Reports only on change</td><td><strong>Really runs</strong> 10 state pairs</td></tr>
</tbody></table>
<p>Save it as <code>b56/cham.mjs</code> ("cham" means grade). In its output, <code>HỎNG</code> means failed, <code>ĐẠT</code> means passed and <code>Tổng</code> means total.</p>
<pre><code class="language-javascript">// Lab 5 grader, out of 10. Usage: node cham.mjs &lt;folder&gt;
// Reads your files and runs your two scripts. NOT a real Jenkins.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { GOC, KHONG_AI_NGHE, voiMayChu, chay } from './may-chu-gia.mjs';

const d = process.argv[2] ?? 'ban-giao';
const doc = (t) =&gt; fs.readFileSync(&#96;&#36;{d}/&#36;{t}&#96;, 'utf8');

// Advisories hand-copied from jenkins.io, read on 08/12/2026. The real page is the source.
const CANH_BAO = {
  core: { loiToi: '2.580.1', ma: 'advisory 28/10/2026' },
  'configuration-as-code': { loiToi: '2147', ma: 'SECURITY-4429' },
  'script-security': { loiToi: '1436', ma: 'SECURITY-4278' },
  'workflow-cps': { loiToi: '4403', ma: 'SECURITY-4152' },
  assembla: { loiToi: Infinity, ma: 'SECURITY-3692' },
};
// Allowed plugins, each with a reason
const CAN = {
  'configuration-as-code': 'đọc casc/', 'job-dsl': 'gốc jobs:',
  'workflow-aggregator': 'Jenkinsfile', git: 'kéo repo',
  'ssh-slaves': 'nối agent qua SSH', 'ssh-credentials': 'khoá SSH của agent',
  'matrix-auth': 'projectMatrix', 'cloudbees-folder': 'folder()',
  'audit-trail': 'nhật ký', 'script-security': 'ghim để vá', 'workflow-cps': 'ghim để vá',
};
// Who, where, which permission, expected or not
const KY_VONG = [
  ['cuong', 'labflow', 'Job/Build', true], ['cuong', 'labflow', 'Job/Configure', false],
  ['cuong', 'labflow/prod', 'Job/Build', false], ['lan', 'labflow', 'Job/Configure', true],
  ['lan', 'labflow/prod', 'Job/Build', true], ['lan', 'labflow/prod', 'Job/Configure', false],
  ['minh', 'labflow', 'Job/Read', false], ['khach', 'labflow', 'Job/Read', false],
  ['admin', 'labflow/prod', 'Job/Configure', true],
];

// Compares the leading numeric parts of versions (simplified, not Jenkins VersionNumber)
const so = (v) =&gt; { const r = []; for (const s of String(v).split(/[.-]/)) { if (!/^&#92;d+$/.test(s)) break; r.push(+s); } return r; };
function moiHon(a, b) {
  const [x, y] = [so(a), so(b)];
  for (let i = 0; i &lt; Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &gt; (y[i] ?? 0);
  }
  return false;
}

const dockerfile = doc('Dockerfile');
const plugins = doc('plugins.txt').split('&#92;n').map((l) =&gt; l.replace(/#.*/, '').trim()).filter(Boolean)
  .map((l) =&gt; { const [ten, ban] = l.split(':'); return { ten, ban }; });
const casc = yaml.load(doc('casc/jenkins.yaml'));
const jobs = yaml.load(doc('casc/jobs.yaml'));
const j = casc.jenkins ?? {};
const u = casc.unclassified ?? {};

const tieuChi = [];
const them = (ten, loi) =&gt; tieuChi.push({ ten, loi });

// 1
{
  const loi = [];
  const anh = dockerfile.match(/^FROM (&#92;S+)/m)?.[1] ?? '';
  if (!/^jenkins&#92;/jenkins:&#92;d+&#92;.&#92;d+&#92;.&#92;d+-jdk&#92;d+$/.test(anh)) loi.push(&#96;ảnh nền chưa ghim: &#36;{anh}&#96;);
  const troi = plugins.filter((p) =&gt; !p.ban || p.ban === 'latest').map((p) =&gt; p.ten);
  if (troi.length) loi.push(&#96;plugin chưa ghim: &#36;{troi.join(', ')}&#96;);
  if (!dockerfile.includes('--latest=false')) loi.push('thiếu --latest=false');
  them('ảnh và plugin dựng lại được', loi);
}
// 2
{
  const loi = [];
  const core = dockerfile.match(/jenkins&#92;/jenkins:([&#92;d.]+)-/)?.[1];
  if (!core || !moiHon(core, CANH_BAO.core.loiToi)) loi.push(&#96;core &#36;{core ?? '?'} (&#36;{CANH_BAO.core.ma})&#96;);
  for (const [ten, cb] of Object.entries(CANH_BAO)) {
    if (ten === 'core') continue;
    const p = plugins.find((x) =&gt; x.ten === ten);
    if (cb.loiToi === Infinity) { if (p) loi.push(&#96;&#36;{ten} chưa có bản sửa (&#36;{cb.ma})&#96;); continue; }
    if (!p?.ban) loi.push(&#96;&#36;{ten} chưa ghim bản đã vá&#96;);
    else if (!moiHon(p.ban, cb.loiToi)) loi.push(&#96;&#36;{ten} còn lỗi &#36;{cb.ma}&#96;);
  }
  them('không dính cảnh báo đã biết', loi);
}
// 3
{
  const loi = [];
  const thua = plugins.filter((p) =&gt; !CAN[p.ten]).map((p) =&gt; p.ten);
  const thieu = Object.keys(CAN).filter((t) =&gt; !plugins.some((p) =&gt; p.ten === t));
  if (thua.length) loi.push(&#96;không ai cần: &#36;{thua.join(', ')}&#96;);
  if (thieu.length) loi.push(&#96;thiếu: &#36;{thieu.join(', ')}&#96;);
  them('đủ plugin cần, không thừa', loi);
}
// 4
{
  const loi = [];
  (function di(o, duong) {
    for (const [k, v] of Object.entries(o ?? {})) {
      const p = duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k;
      if (v &amp;&amp; typeof v === 'object') di(v, p);
      else if (/^(password|secret|privateKey|passphrase|token)$/.test(k) &amp;&amp; !/^&#92;$&#92;{.+&#92;}$/.test(v)) loi.push(&#96;&#36;{p} viết thẳng&#96;);
    }
  })(casc, '');
  them('YAML không chứa bí mật', loi);
}
// 5
{
  const loi = [];
  if (j.numExecutors !== 0) loi.push(&#96;controller có &#36;{j.numExecutors} executor&#96;);
  const agent = (j.nodes ?? []).map((n) =&gt; n.permanent).filter(Boolean);
  if (!agent.some((a) =&gt; /&#92;blinux&#92;b/.test(a.labelString) &amp;&amp; a.numExecutors &gt; 0)) loi.push('không có agent label linux');
  them('build chạy trên agent', loi);
}
// 6
const chienLuoc = Object.keys(Object(j.authorizationStrategy))[0];
const toanCuc = j.authorizationStrategy?.projectMatrix?.entries ?? [];
{
  const loi = [];
  if (j.securityRealm?.local?.allowsSignup !== false) loi.push('còn cho tự đăng ký');
  if (chienLuoc !== 'projectMatrix') loi.push(&#96;chiến lược &#36;{chienLuoc}&#96;);
  for (const e of toanCuc) {
    const [loai, m] = Object.entries(e)[0];
    if (m.name === 'anonymous') loi.push('anonymous có quyền');
    if (m.name === 'authenticated' &amp;&amp; m.permissions.some((q) =&gt; q !== 'Overall/Read')) loi.push(&#96;&#36;{loai} authenticated được quá Overall/Read&#96;);
  }
  if (!u['audit-trail']?.loggers?.length) loi.push('chưa bật audit trail');
  them('đăng nhập, quyền chung, nhật ký', loi);
}
// 7 — permissions only ADD; nonInheriting cuts what is inherited (except Overall/Administer)
{
  const folder = {};
  for (const khuc of (jobs.jobs ?? []).map((x) =&gt; x.script).join('&#92;n').split(/folder&#92;('/).slice(1)) {
    const duong = khuc.slice(0, khuc.indexOf("'"));
    folder[duong] = {
      cat: /nonInheriting&#92;(&#92;)/.test(khuc),
      muc: [...khuc.matchAll(/name&#92;('([^']+)'&#92;);?&#92;s*permissions&#92;(&#92;[([^&#92;]]*)&#92;]&#92;)/g)]
        .map((m) =&gt; ({ ten: m[1], quyen: [...m[2].matchAll(/'([^']+)'/g)].map((x) =&gt; x[1]) })),
    };
  }
  const nguoi = (j.securityRealm?.local?.users ?? []).map((x) =&gt; x.id);
  function duoc(ai, duong, quyen) {
    const dangNhap = nguoi.includes(ai);
    if (chienLuoc === 'loggedInUsersCanDoAnything') {
      return dangNhap || (j.authorizationStrategy[chienLuoc].allowAnonymousRead === true &amp;&amp; quyen === 'Job/Read');
    }
    const ten = new Set(['anonymous', ...(dangNhap ? [ai, 'authenticated'] : [])]);
    const chung = toanCuc.map((e) =&gt; Object.values(e)[0]).filter((m) =&gt; ten.has(m.name)).flatMap((m) =&gt; m.permissions);
    if (chung.includes('Overall/Administer')) return true;
    if (!chung.includes('Overall/Read')) return false;
    const tai = (p) =&gt; {
      if (!p) return chung;
      const f = folder[p];
      const rieng = (f?.muc ?? []).filter((m) =&gt; ten.has(m.ten)).flatMap((m) =&gt; m.quyen);
      return [...(f?.cat ? [] : tai(p.split('/').slice(0, -1).join('/'))), ...rieng];
    };
    return tai(duong).includes(quyen);
  }
  const loi = KY_VONG.filter(([a, p, q, muon]) =&gt; duoc(a, p, q) !== muon)
    .map(([a, p, q, muon]) =&gt; &#96;&#36;{a} &#36;{muon ? 'phải' : 'không được'} &#36;{q} ở &#36;{p}&#96;);
  them('quyền theo folder đúng 9 kỳ vọng', loi);
}
// 8
{
  const loi = [];
  const ghim = (v) =&gt; /^(v&#92;d+&#92;.&#92;d+&#92;.&#92;d+|[0-9a-f]{40})$/.test(v ?? '');
  const tim = (k) =&gt; (u[k]?.libraries ?? []).find((l) =&gt; l.name === 'labflow-lib');
  const l = tim('globalUntrustedLibraries');
  if (tim('globalLibraries') || !l) loi.push('labflow-lib phải khai ở loại untrusted');
  const bat = l ?? tim('globalLibraries');
  if (!ghim(bat?.defaultVersion)) loi.push(&#96;bản mặc định &#36;{bat?.defaultVersion}&#96;);
  if (bat?.implicit === true) loi.push('đang nạp ngầm (implicit)');
  if (bat?.allowVersionOverride === false) loi.push('chặn đè phiên bản: @bản trong Jenkinsfile sẽ lỗi');
  for (const f of fs.readdirSync(&#96;&#36;{d}/repos&#96;).sort()) {
    const ref = doc(&#96;repos/&#36;{f}&#96;).match(/^@Library&#92;('labflow-lib(?:@([^']+))?'&#92;)/m)?.[1];
    if (!ghim(ref)) loi.push(&#96;&#36;{f} không ghim&#96;);
  }
  them('shared library: phạm vi và phiên bản', loi);
}
// 9
{
  const loi = [];
  const tep = &#96;&#36;{d}/lib/smoke.sh&#96;;
  await voiMayChu(async () =&gt; {
    const thu = [
      ['route đều 200', [GOC, '/health'], true],
      ['có route 404', [GOC, '/health', '/api/phong'], false],
      ['có route 500', [GOC, '/api/trung', '/health'], false],
      ['app không chạy', [KHONG_AI_NGHE, '/health'], false],
      ['không đưa route', [GOC], false],
    ];
    for (const [ten, doiSo, muonXanh] of thu) {
      const r = await chay(tep, doiSo);
      if ((r.ma === 0) !== muonXanh) loi.push(&#96;&#36;{ten} mà mã &#36;{r.ma}&#96;);
    }
  });
  them('smoke.sh đỏ đúng lúc', loi);
}
// 10
{
  const loi = [];
  const bang = [
    ['', 'SUCCESS', 'IM'], ['SUCCESS', 'SUCCESS', 'IM'], ['SUCCESS', 'FAILURE', 'GUI HONG'],
    ['FAILURE', 'FAILURE', 'IM'], ['FAILURE', 'SUCCESS', 'GUI DA-SUA'], ['SUCCESS', 'UNSTABLE', 'GUI TEST-HONG'], ['UNSTABLE', 'UNSTABLE', 'IM'],
    ['UNSTABLE', 'FAILURE', 'GUI HONG'], ['', 'FAILURE', 'GUI HONG'], ['SUCCESS', 'ABORTED', 'IM'],
  ];
  let sai = 0;
  for (const [truoc, nay, muon] of bang) {
    if ((await chay(&#96;&#36;{d}/lib/thong-bao.sh&#96;, [truoc, nay])).ra !== muon) sai++;
  }
  if (sai) loi.push(&#96;sai &#36;{sai}/&#36;{bang.length} cặp trạng thái&#96;);
  them('chỉ báo khi tình hình đổi', loi);
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn');
console.log(&#96;thư mục: &#36;{d}&#96;);
tieuChi.forEach((t, i) =&gt; {
  console.log(&#96;&#36;{t.loi.length ? 'HỎNG' : 'ĐẠT '}  &#36;{i + 1}. &#36;{t.ten}&#96;);
  for (const l of t.loi) console.log(&#96;        - &#36;{l}&#96;);
});
console.log(&#96;Tổng: &#36;{tieuChi.filter((t) =&gt; !t.loi.length).length}/10&#96;);</code></pre>
<p>Grading the handover:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn
thư mục: ban-giao
HỎNG  1. ảnh và plugin dựng lại được
        - ảnh nền chưa ghim: jenkins/jenkins:lts
        - plugin chưa ghim: job-dsl, workflow-aggregator, git, matrix-auth, cloudbees-folder
        - thiếu --latest=false
HỎNG  2. không dính cảnh báo đã biết
        - core ? (advisory 28/10/2026)
        - configuration-as-code còn lỗi SECURITY-4429
        - script-security chưa ghim bản đã vá
        - workflow-cps chưa ghim bản đã vá
        - assembla chưa có bản sửa (SECURITY-3692)
HỎNG  3. đủ plugin cần, không thừa
        - không ai cần: assembla
        - thiếu: ssh-slaves, ssh-credentials, audit-trail, script-security, workflow-cps
HỎNG  4. YAML không chứa bí mật
        - jenkins.securityRealm.local.users.0.password viết thẳng
HỎNG  5. build chạy trên agent
        - controller có 2 executor
        - không có agent label linux
HỎNG  6. đăng nhập, quyền chung, nhật ký
        - còn cho tự đăng ký
        - chiến lược loggedInUsersCanDoAnything
        - chưa bật audit trail
HỎNG  7. quyền theo folder đúng 9 kỳ vọng
        - cuong phải Job/Build ở labflow
        - lan phải Job/Configure ở labflow
        - lan phải Job/Build ở labflow/prod
        - minh không được Job/Read ở labflow
        - khach không được Job/Read ở labflow
HỎNG  8. shared library: phạm vi và phiên bản
        - labflow-lib phải khai ở loại untrusted
        - bản mặc định main
        - đang nạp ngầm (implicit)
        - api.Jenkinsfile không ghim
        - web.Jenkinsfile không ghim
HỎNG  9. smoke.sh đỏ đúng lúc
        - có route 404 mà mã 0
        - app không chạy mà mã 0
        - không đưa route mà mã 0
HỎNG  10. chỉ báo khi tình hình đổi
        - sai 10/10 cặp trạng thái
Tổng: 0/10</div>
<p>The line <code>cuong phải Job/Build ở labflow</code> ("cuong must have Job/Build in labflow") means <code>cuong</code> does not even have an account: the whole team logs in as <code>admin</code>, so no log can answer "who clicked".</p>
<div class="callout warn"><p><strong>The grader does NOT check:</strong> whether Jenkins can load the files; whether the YAML keys are spelled right; whether plugins pull extra dependencies that break the install; Job DSL written in any other shape than here; advisories published after 08/12/2026; <code>compose.yaml</code>, <code>casc/credentials.yaml</code> and the agent build files (not among the eight files). 10/10 means "good enough to try in the lab", not "proven safe".</p></div>

<h3>The "quick fix" trap: tidier, still 2/10</h3>
<p>A teammate fixes it in ten minutes: pins image <code>2.580.1-jdk21</code>, pins some plugins, turns sign-up off, sets 0 executors, changes the password to <code>&#36;{ADMIN_PASSWORD}</code>, and rewrites <code>smoke.sh</code> to be stricter, yet lets it accept <code>4??</code> because "an API returning 401 is normal".</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn
thư mục: sua-voi
ĐẠT   1. ảnh và plugin dựng lại được
HỎNG  2. không dính cảnh báo đã biết
        - core 2.580.1 (advisory 28/10/2026)
        - configuration-as-code còn lỗi SECURITY-4429
        - script-security chưa ghim bản đã vá
        - workflow-cps chưa ghim bản đã vá
        - assembla chưa có bản sửa (SECURITY-3692)
HỎNG  3. đủ plugin cần, không thừa
        - không ai cần: assembla
        - thiếu: ssh-slaves, ssh-credentials, audit-trail, script-security, workflow-cps
ĐẠT   4. YAML không chứa bí mật
HỎNG  5. build chạy trên agent
        - không có agent label linux
HỎNG  6. đăng nhập, quyền chung, nhật ký
        - chiến lược loggedInUsersCanDoAnything
        - chưa bật audit trail
HỎNG  7. quyền theo folder đúng 9 kỳ vọng
        - cuong phải Job/Build ở labflow
        - lan phải Job/Configure ở labflow
        - lan phải Job/Build ở labflow/prod
        - minh không được Job/Read ở labflow
        - khach không được Job/Read ở labflow
HỎNG  8. shared library: phạm vi và phiên bản
        - labflow-lib phải khai ở loại untrusted
        - bản mặc định main
        - đang nạp ngầm (implicit)
        - api.Jenkinsfile không ghim
        - web.Jenkinsfile không ghim
HỎNG  9. smoke.sh đỏ đúng lúc
        - có route 404 mà mã 0
HỎNG  10. chỉ báo khi tình hình đổi
        - sai 10/10 cặp trạng thái
Tổng: 2/10</div>
<ul>
<li><strong>Pinning is not patching.</strong> Pin a vulnerable version and every rebuild recreates the same hole.</li>
<li>Nobody wrote <code>script-security</code> or <code>workflow-cps</code> because they are dependencies. With <code>--latest=false</code> the installer takes the minimum version other plugins ask for, which may be old. To be sure, pin the patched version yourself.</li>
<li>Turning sign-up off is not enough while the strategy is still "logged in means everything" and anonymous may read.</li>
<li><code>4??</code> includes 404: the old bug is back. If a route needs a login, smoke another route, or accept 401 for that one route only.</li>
<li>Criterion 4 passes, but the JCasC plugin documentation advises against passing secrets through environment variables. The solution uses files in <code>/run/secrets</code>.</li>
</ul>

<h3>Three levels of hints: read one at a time</h3>
<h4>Level 1 — direction</h4>
<p>Fix the foundations first: image and plugins (1–3), then configuration (4–6), then permissions (7), then the library (8–10). For each item ask: "if I delete the volume and rebuild, does it come back exactly like this?".</p>
<h4>Level 2 — where to look</h4>
<ul>
<li>1–3: the <code>b52</code> files, <code>b53/moi</code> and the two plugins added in lesson 5.5 already give versions for the whole list.</li>
<li>4–6: the <code>nodes</code> block of lesson 5.2; <code>projectMatrix</code> and <code>audit-trail</code> of lesson 5.5.</li>
<li>7: matrix permissions only <em>add</em>. A child folder that must be tighter than its parent has to cut inheritance.</li>
<li>8: the key <code>globalUntrustedLibraries</code>; the three switches <code>defaultVersion</code>, <code>implicit</code>, <code>allowVersionOverride</code>.</li>
<li>9–10: <code>set -euo pipefail</code>; treat "not 2xx" as failure; remember the previous result may be empty.</li>
</ul>
<h4>Level 3 — almost the solution</h4>
<p>Decision table for <code>thong-bao.sh</code> (write it as a <code>case</code> on the current result). The script prints <code>IM</code> (stay silent) or <code>GUI</code> (send) plus a kind: <code>DA-SUA</code> fixed, <code>HONG</code> broken, <code>TEST-HONG</code> failing tests.</p>
<table><thead><tr><th>Current result</th><th>Print <code>IM</code> when</th><th>Otherwise print</th></tr></thead><tbody>
<tr><td>SUCCESS</td><td>previous is empty or SUCCESS</td><td><code>GUI DA-SUA</code></td></tr>
<tr><td>FAILURE</td><td>previous is FAILURE</td><td><code>GUI HONG</code></td></tr>
<tr><td>UNSTABLE</td><td>previous is UNSTABLE</td><td><code>GUI TEST-HONG</code></td></tr>
<tr><td>Other (for example ABORTED)</td><td>always</td><td>—</td></tr>
</tbody></table>
<p>Permissions: <code>labflow</code> uses <code>inheriting()</code>, gives <code>cuong</code> Read/Build/Cancel and gives <code>lan</code> Configure as well; <code>labflow/prod</code> uses <code>nonInheriting()</code> and gives only <code>lan</code> Read/Build.</p>

<h3>Take it to your real Jenkins</h3>
<p>The path of every change from now on:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Git</span><span class="lz-v">Configuration repository: Dockerfile, plugins.txt, compose.yaml, casc/ (including credentials.yaml), agent/. Alongside it: the library repository and each app's Jenkinsfile. Change them here, through a reviewed merge request.</span></div><div class="lz-layer"><span class="lz-k">Controller image</span><span class="lz-v">Pinned core and plugins are baked into the image.</span></div><div class="lz-layer"><span class="lz-k">JCasC at startup</span><span class="lz-v">Reads YAML, takes secrets from files outside Git, creates agent, permissions, folders, library.</span></div><div class="lz-layer"><span class="lz-k">Team pipeline</span><span class="lz-v">Calls <code>@Library</code> at the right version and runs on the agent.</span></div><div class="lz-layer"><span class="lz-k">JENKINS_HOME volume</span><span class="lz-v">Build history and artifacts: NOT rebuildable from Git, back them up separately.</span></div></div>
<p><strong>Step A — the library.</strong> Copy <code>lib/labflowBao.groovy</code> (see the solution, or write it yourself: read the previous result, then call <code>thong-bao.sh</code>) and both scripts into the library repository and add a new tag:</p>
<pre><code class="language-bash"># Run inside jgc-lab/labflow-lib: your clone of the library repository (lesson 5.1)
cp ../b56/ban-cua-toi/lib/smoke.sh ../b56/ban-cua-toi/lib/thong-bao.sh resources/org/labflow/
cp ../b56/ban-cua-toi/lib/labflowBao.groovy vars/
git add vars resources
git commit -m "labflowBao: bao khi trang thai doi; smoke chat hon"
git tag -a v1.1.0 -m v1.1.0
git push origin main v1.1.0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not push to GitLab) — on your machine you should see:</strong> the repository page shows tag <code>v1.1.0</code> containing <code>vars/labflowBao.groovy</code>. <strong>Done when:</strong> opening the tag shows both files under <code>resources/org/labflow/</code>. If the library repository is private, add <code>credentialsId: "gitlab-read"</code> right under <code>git:</code> in the <code>retriever</code> block.</p></div>
<p><strong>To be clear: the lab version only prints the decision, it sends no message.</strong> <code>thong-bao.sh</code> prints <code>GUI …</code> (send) or <code>IM</code> (stay quiet), and <code>labflowBao</code> leaves that line in the build log. No email or chat channel receives anything. How to attach the sending step is in the solution, below <code>labflowBao.groovy</code>; do it after step C behaves correctly.</p>
<p><strong>Step B — a new controller.</strong> Point <code>remote</code> in <code>jenkins.yaml</code> at your repository, then:</p>
<pre><code class="language-bash">cd jgc-lab
docker compose -f b55-lab/compose.yaml down
cp -r b55-lab b56-lab
rm -f b56-lab/casc/folders.yaml b56-lab/casc/audit.yaml b56-lab/casc/jobs.yaml
cp b56/ban-cua-toi/casc/jenkins.yaml b56/ban-cua-toi/casc/jobs.yaml b56-lab/casc/
cp b56/ban-cua-toi/Dockerfile b56/ban-cua-toi/plugins.txt b56-lab/
cp -r lab/agent b56-lab/agent          # the agent build files must live in the configuration repository
# Open b56-lab/compose.yaml and change the name: line to  name: jgc-b56  (for a new volume)
# In the same file, change  build: ../lab/agent  to  build: ./agent
docker compose -f b56-lab/compose.yaml up -d --build
docker compose -f b56-lab/compose.yaml logs jenkins</code></pre>
<p><strong>The eight handover files are not enough to rebuild the controller.</strong> <code>jenkins.yaml</code> refers to <code>jgc-agent-key</code> (and <code>gitlab-read</code> if the library is private) but does not define them. The three things below are inherited from lesson 5.2 through the <code>cp -r</code>, and they <strong>must be in the configuration repository too</strong>:</p>
<table><thead><tr><th>Item</th><th>What it does</th><th>Without it</th></tr></thead><tbody>
<tr><td><code>compose.yaml</code></td><td>Declares controller, agent, volume, and mounts the secret files</td><td>No command can bring the stack up</td></tr>
<tr><td><code>casc/credentials.yaml</code></td><td>Creates <code>jgc-agent-key</code> and <code>gitlab-read</code>, values read from <code>/run/secrets</code></td><td>The controller has no key to reach the agent and no token to read a private repository</td></tr>
<tr><td><code>agent/</code> (copied from <code>lab/agent</code>)</td><td>Dockerfile that builds the agent</td><td><code>build:</code> points outside the repository, so a clone on another machine cannot build</td></tr>
</tbody></table>
<p><code>secrets/</code> and <code>.env</code> do <strong>not</strong> go into Git. Once step B works, put the lab version under Git:</p>
<pre><code class="language-bash">cd jgc-lab/b56-lab                     # from here on b56-lab is the configuration repository
printf 'secrets/&#92;n.env&#92;n' &gt; .gitignore # secrets and .env never go into Git
git init -b main
git add .gitignore Dockerfile plugins.txt compose.yaml casc agent
git status --short                     # read before committing: no secrets/ and no .env allowed
git commit -m "ci-config: controller LabFlow dung lai duoc"
git ls-files</code></pre>
<p>The authoring machine tried these commands on a temporary file tree with fake secrets (no Docker). <code>git ls-files</code> printed:</p>
<div class="out">.gitignore
Dockerfile
agent/Dockerfile
casc/credentials.yaml
casc/jenkins.yaml
casc/jobs.yaml
compose.yaml
plugins.txt</div>
<p>No <code>secrets/</code> and no <code>.env</code>. Push this repository to a private GitLab project of yours. From now on change configuration in <code>b56-lab</code>, no longer in <code>ban-cua-toi</code>. On a new machine, besides the clone you must supply <code>secrets/admin_password</code>, <code>secrets/agent_key</code>, <code>secrets/gitlab_token</code>, <code>secrets/lab_password</code> and <code>.env</code> (which holds the public key of <code>agent_key</code>) yourself.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> the image builds without dependency errors; the log has no Configuration as Code error; opening <code>http://localhost:8081</code> in a private window forces a login; agent <code>agent1</code> is online; folders <code>labflow</code> and <code>labflow/prod</code> exist; logged in as <code>minh</code> you cannot see <code>labflow</code>. If the plugin install reports a missing dependency, pin exactly the plugin it names; do not remove <code>--latest=false</code>. <strong>Done when:</strong> all of the above hold. If you reach the dashboard without logging in, stop the container first and fix afterwards.</p></div>
<p><strong>Step C — try the library.</strong> Log in as <code>admin</code> (<code>lan</code> has no right to create jobs), create a Pipeline job inside folder <code>labflow</code> and paste your <code>repos/api.Jenkinsfile</code>. Then log in as <code>lan</code> and press Build twice.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> no app exists at <code>labflow-thu:3000</code>, so the Smoke stage must be <strong>red</strong> with code <code>000</code>; in run one the post-build part of the log has the line <code>GUI HONG</code>; run two has the line <code>IM</code>. <strong>Done when:</strong> you see exactly those two lines. A green build here means the old <code>smoke.sh</code> is still in use.</p></div>
<p><strong>Step D — rehearse losing the controller.</strong> This is the test that proves the client's requirement:</p>
<pre><code class="language-bash">cd jgc-lab
# ONLY for b56-lab: -v deletes the volume of project jgc-b56, losing all its jobs and build history
docker compose -f b56-lab/compose.yaml down -v
date
docker compose -f b56-lab/compose.yaml up -d
# Once you can log in and the agent is online, run date again to see how long it took</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker) — on your machine you should see:</strong> accounts, permissions, agent, both folders and the library come back without you clicking any setting; the Pipeline job you created by hand in step C <strong>is gone</strong> together with its history. <strong>Done when:</strong> you can write two lists, "comes back by itself" and "lost for good", with the time you measured.</p></div>

<h3>Attacker's view: the 10/10 version still has a backdoor</h3>
<p>An imagined situation: someone who can push to the configuration repository adds an administrator account called <code>tam</code>. That takes two edits: create the account in <code>securityRealm.local.users</code> (2 lines), and grant it <code>Overall/Administer</code> in <code>projectMatrix</code> (4 lines). Granting the permission without creating the account would not be enough: with the local realm and sign-up disabled, nobody could log in under that name. The script below (to run it yourself, save the solution at the end of the lesson into <code>b56/loi-giai/</code>) copies the solution, adds exactly those six lines and grades again. The password of <code>tam</code> is read from <code>lab_password</code>, so anyone who knows the lab password gets in with full control:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Copy the 10/10 version, sneak in ONE administrator account, grade again.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf cua-hau
cp -R loi-giai cua-hau
node --input-type=module -e '
import fs from "node:fs";
const f = "cua-hau/casc/jenkins.yaml";
const taiKhoan = &#96;        - id: "tam"&#92;n          password: "&#92;&#36;{trim:&#92;&#36;{readFile:/run/secrets/lab_password}}"&#92;n&#96;;
const quyen = &#96;        - user:&#92;n            name: "tam"&#92;n            permissions:&#92;n              - "Overall/Administer"&#92;n&#96;;
const s = fs.readFileSync(f, "utf8")
  .replace("  authorizationStrategy:&#92;n", taiKhoan + "  authorizationStrategy:&#92;n")
  .replace("  nodes:&#92;n", quyen + "  nodes:&#92;n");
fs.writeFileSync(f, s);
'
node cham.mjs cua-hau | tail -n 3
echo "--- diff so với bản đã review"
diff -u loi-giai/casc/jenkins.yaml cua-hau/casc/jenkins.yaml | tail -n +3 || true</code></pre>
<div class="out">ĐẠT   9. smoke.sh đỏ đúng lúc
ĐẠT   10. chỉ báo khi tình hình đổi
Tổng: 10/10
--- diff so với bản đã review
@@ -13,6 +13,8 @@
           password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
         - id: "minh"
           password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
+        - id: "tam"
+          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
   authorizationStrategy:
     projectMatrix:
       entries:
@@ -24,6 +26,10 @@
             name: "authenticated"
             permissions:
               - "Overall/Read"
+        - user:
+            name: "tam"
+            permissions:
+              - "Overall/Administer"
   nodes:
     - permanent:
         name: "agent1"</div>
<p>Still 10/10, because the grader only asks about people it knows by name. The six added lines in the <code>diff</code> are what gives it away. Defences:</p>
<ul>
<li>The configuration repository has a protected branch and requires a second person's approval. Whoever can merge there is effectively a Jenkins administrator.</li>
<li>A check should list <em>everyone</em> with <code>Overall/Administer</code> and compare with an allow list, instead of asking about a few people (this is an extra challenge).</li>
<li>Library tags can be moved if not protected. Protect tags or pin a SHA (the commit identifier).</li>
<li>On an unpatched controller the attacker does not need your repository. CVE-2024-23897 (advisory of 24/01/2024) allowed reading files on the controller through the CLI (command line interface). The fix is upgrading core; see lesson 5.3.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>Someone makes an emergency change in the UI at 2 a.m.?</strong> The next configuration load may overwrite it. Agree on a rule: emergency changes are allowed, but a merge request bringing them back to Git is opened in the same shift.</li>
<li><strong>A new library version turns every repository red?</strong> Repositories pinned to <code>@v1.1.0</code> are not affected when you release <code>v1.2.0</code>. That is why you pin: upgrade one repository at a time, roll back with one line.</li>
<li><strong>The chat channel is down?</strong> A failed message must not change the build result (lesson 5.4).</li>
<li><strong>The volume is damaged?</strong> Git returns the configuration, not the history. Back up <code>JENKINS_HOME</code> and <em>test the restore</em>; the GitLab.com incident of 31/01/2017 showed that unrehearsed backups may turn out to be unusable. Details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>.</li>
</ul>

<h3>And cuongthai.com?</h3>
<p>cuongthai.com does not use Jenkins: GitHub Actions checks the code, and deployment is a hand-run script, <code>deploy-nha.sh</code>. There is no controller to rebuild and no plugin to patch. One VPS (virtual server) and one operator: adding Jenkins there means one more server to look after. Yet two criteria of this lab already live in the project: the check after deploy treats 404 as failure (after 02/07/2026), and on 18/08/2026 a backend image built green, was swapped in and then restarted forever, with the API down for about seven minutes. The lesson matches steps C and D: "green" is not "runs"; you have to try what you just built. A Jenkins like this is worth it when many teams and repositories share one way of building and the company or client requires self-hosting.</p>

<h3>How companies do it</h3>
<ul>
<li>The controller is treated as replaceable: versioned image, configuration in Git, secrets stored outside Git, volume backed up.</li>
<li>Core and plugins are upgraded on a schedule: read advisories, try on a copy, then production; keep a way back.</li>
<li>A shared library has an owner, tags and change notes. Trusted libraries are very few and push access to them is tightly held.</li>
<li>One folder per team, rights granted to groups from SSO/LDAP (the company's shared login), not to individuals as in this lab.</li>
<li>Interns are often asked to: "pin the plugin list again", "find plugins no job uses", "move hand-clicked settings into JCasC", "fix the noisy notification channel". An intern usually has no <code>Overall/Administer</code> on production; working on a lab copy and sending a merge request is the right way.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1 (intern/fresher). "The disk of the Jenkins machine died. How do you rebuild it?"</strong><br>Sample: build the image from the Dockerfile and the pinned plugin list, let JCasC load the configuration, get secrets from their own store, restore <code>JENKINS_HOME</code> from backup if history is needed. Follow-up: "What does JCasC not bring back?" — build history, artifacts. Common mistake: "we have backups" without ever testing a restore.</p>
<p><strong>2 (intern/fresher). "Trusted versus untrusted shared library?"</strong><br>Sample: trusted runs outside the sandbox with nearly full power over Jenkins; untrusted runs in the sandbox like a Jenkinsfile. Follow-up: "So who may push to a trusted library?" — only people trusted like administrators. Common mistake: thinking "trusted" means "checked and safe".</p>
<p><strong>3 (1–2 years). "A security advisory names one of your plugins. What do you do?"</strong><br>Sample: check whether it is installed and at which version, the conditions to exploit it and the fixed version; try on a copy; upgrade, restart, verify versions; if there is no fix, consider removing it. Follow-up: "You edited <code>plugins.txt</code> but the old version still runs?" — the volume already holds the old plugin; see lesson 5.3. Common mistake: pressing "update all" directly on production.</p>
<p><strong>4 (3+ years). "Ten teams share one Jenkins. How do you stop one team from harming another?"</strong><br>Sample: folders and rights per team, folder credentials, separate agents for production, a versioned shared library, and several controllers when trust levels differ. Follow-up: "Do folders separate machines?" — no; machines are separated with agents. Common mistake: believing UI permissions are enough and forgetting that a build runs arbitrary code.</p>

<h3>🛠 Project milestone 5: shared library + JCasC for your topic</h3>
<p>Apply it to the topic you registered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>, on top of the leak-free pipeline of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">milestone 4</a>.</p>
<ol>
<li>Repository <code>ci-config</code>: <code>Dockerfile</code>, <code>plugins.txt</code> (each line with a comment giving the reason), <code>compose.yaml</code>, <code>casc/</code> (including <code>credentials.yaml</code>), the agent build folder (<code>agent/</code>, with <code>compose.yaml</code> pointing at it), a <code>.gitignore</code> that blocks <code>secrets/</code> and <code>.env</code>. Create the repository and commit with the same <code>git init</code> commands as step B, run in your project's configuration folder.</li>
<li>A library repository with at least one shared step and one script you can test outside Jenkins; tag it; your topic's <code>Jenkinsfile</code> pins that tag.</li>
<li>One folder for the team, one tighter folder for production.</li>
<li><code>docs/dung-lai.md</code> ("rebuild"): the rebuild commands, what must exist outside Git, what will be lost.</li>
<li>Rehearse once as in step D and record the time.</li>
</ol>
<table><thead><tr><th>Topic</th><th>Shared step worth writing</th><th>Who is in the production folder</th></tr></thead><tbody>
<tr><td>LabFlow (API, web, IoT)</td><td>Smoke the read routes, report on state change</td><td>Team lead</td></tr>
<tr><td>SDN302 project API</td><td>Run Node tests and collect reports</td><td>One person who owns deploys</td></tr>
<tr><td>Spring Boot service</td><td>One way to build and test with Maven</td><td>Release owner</td></tr>
<tr><td>Next.js website</td><td>Compute the image tag from the commit SHA</td><td>Infrastructure owner</td></tr>
<tr><td>React Native app (MMA301)</td><td>Shared lint, typecheck, test</td><td>Holder of the test signing key</td></tr>
<tr><td>Your own topic</td><td>The piece you currently copy between two repositories</td><td>Whoever answers when it breaks</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Done when:</strong> you submit both repository links and commits; after <code>down -v</code> and <code>up -d</code>, a person who only reads <code>docs/dung-lai.md</code> sees all accounts, the agent, folders and library again; <code>git grep</code> in the configuration repository finds no password; an account from another team cannot see your folder.</p></div>
<p>To change or re-register your capstone topic, write it with the reason at the top of <code>docs/dung-lai.md</code>.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add criterion 11: every entry with <code>Overall/Administer</code> must be on an allow list. Run it on the backdoored copy; it must fail.</li>
<li>Add a Jenkinsfile to <code>ci-config</code> that runs <code>cham.mjs</code> and shellcheck on each merge request: a pipeline checking Jenkins's own configuration.</li>
<li>Write a test for <code>labflowBao.groovy</code> with JenkinsPipelineUnit as in lesson 5.1.</li>
<li>List which parts of this lab GitLab would handle for you on GitLab.com and which remain yours. Compare again after chapters 6–8.</li>
</ul>

<h3>✅ Reference solution (read only after finishing)</h3>
<p><code>Dockerfile</code> and <code>plugins.txt</code>. Versions were read on 08/12/2026; when you do this, check the advisory page and take a newer patched version if there is one.</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
script-security:1436.1438.v3dc5ef7d16f2
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.va_250881b_08cd
matrix-auth:3.3
cloudbees-folder:6.1107.v31f8955765c8
audit-trail:472.vb_51e5934ec50</code></pre>
<p><code>casc/jenkins.yaml</code> and <code>casc/jobs.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - sua trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "cuong"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "minh"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
  authorizationStrategy:
    projectMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false
unclassified:
  location:
    url: "http://localhost:8081/"
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5
  globalUntrustedLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "v1.1.0"
        implicit: false
        allowVersionOverride: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://gitlab.com/ten-cua-ban/labflow-lib.git"</code></pre>
<pre><code class="language-yaml">jobs:
  - script: |
      folder('labflow') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('cuong'); permissions(['Job/Read', 'Job/Build', 'Job/Cancel']) }
              user { name('lan'); permissions(['Job/Read', 'Job/Build', 'Job/Cancel', 'Job/Configure']) }
            }
          }
        }
      }
      folder('labflow/prod') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { nonInheriting() }
            entries {
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }</code></pre>
<p>The two library scripts:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: smoke.sh &lt;base-url&gt; &lt;route&gt;...
set -euo pipefail
goc="&#36;{1:?thieu base URL}"
shift
if [ "$#" -eq 0 ]; then
  echo "thieu route" &gt;&amp;2
  exit 2
fi
hong=0
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r" || true)"
  case "$ma" in
    2??) echo "OK   $r -&gt; $ma" ;;
    *)
      echo "HONG $r -&gt; $ma"
      hong=1
      ;;
  esac
done
exit "$hong"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: thong-bao.sh &lt;previous-result&gt; &lt;current-result&gt;
# Prints exactly one line: "GUI &lt;kind&gt;" (send) or "IM" (silent)
set -euo pipefail
truoc="&#36;{1-}"
nay="&#36;{2:?thieu ket qua}"
case "$nay" in
  SUCCESS)
    if [ -n "$truoc" ] &amp;&amp; [ "$truoc" != SUCCESS ]; then echo "GUI DA-SUA"; else echo "IM"; fi
    ;;
  FAILURE)
    if [ "$truoc" = FAILURE ]; then echo "IM"; else echo "GUI HONG"; fi
    ;;
  UNSTABLE)
    if [ "$truoc" = UNSTABLE ]; then echo "IM"; else echo "GUI TEST-HONG"; fi
    ;;
  *) echo "IM" ;;
esac</code></pre>
<p>The shared step and the Jenkinsfile. The Groovy and Jenkinsfile code does not run in this lesson (the authoring machine has no Jenkins or Groovy); the decision logic ran in <code>thong-bao.sh</code>. Save the Groovy file into <code>ban-cua-toi/lib/</code> before step A.</p>
<pre><code class="language-text">// vars/labflowBao.groovy — report when the state changes
def call() {
  // step back over aborted or still-running builds
  def truoc = currentBuild.previousBuild
  while (truoc != null &amp;&amp; !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
    truoc = truoc.previousBuild
  }
  writeFile(file: '.labflow-bao.sh', text: libraryResource('org/labflow/thong-bao.sh'))
  withEnv(["KQ_TRUOC=&#36;{truoc?.result ?: ''}", "KQ_NAY=&#36;{currentBuild.currentResult}"]) {
    sh 'bash .labflow-bao.sh "$KQ_TRUOC" "$KQ_NAY"'
  }
}</code></pre>
<h4>Attaching the send step (extra)</h4>
<p>Again: the solution above <strong>only prints the decision, it sends no message</strong>. To really send, do it only when the decision line starts with <code>GUI</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Capture the decision</span><span class="lz-d"><code>returnStdout: true</code> puts the printed line into a variable; <code>echo</code> keeps it visible in the log.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Filter</span><span class="lz-d">On <code>IM</code>, stop. On <code>GUI HONG</code>, carry on with the type <code>HONG</code>.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Get the webhook URL</span><span class="lz-d">From credential <code>webhook-chat</code> through <code>withCredentials</code>, never written in code.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Send, and survive failure</span><span class="lz-d"><code>catchError</code> with <code>buildResult: 'SUCCESS'</code> does not worsen the result: a red build stays red, a green one stays green.</span></div></div>
<pre><code class="language-text">// vars/labflowBao.groovy — version that sends the message
def call() {
  // step back over aborted or still-running builds
  def truoc = currentBuild.previousBuild
  while (truoc != null &amp;&amp; !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
    truoc = truoc.previousBuild
  }
  writeFile(file: '.labflow-bao.sh', text: libraryResource('org/labflow/thong-bao.sh'))
  def quyetDinh = ''
  withEnv(["KQ_TRUOC=&#36;{truoc?.result ?: ''}", "KQ_NAY=&#36;{currentBuild.currentResult}"]) {
    quyetDinh = sh(script: 'bash .labflow-bao.sh "$KQ_TRUOC" "$KQ_NAY"', returnStdout: true).trim()
  }
  echo quyetDinh
  if (quyetDinh.startsWith('GUI ')) {
    // a failed send only leaves a warning, the build result is unchanged
    catchError(buildResult: 'SUCCESS', stageResult: 'SUCCESS', catchInterruptions: false) {
      withCredentials([string(credentialsId: 'webhook-chat', variable: 'WEBHOOK_URL')]) {
        withEnv(["LOAI=&#36;{quyetDinh.substring(4)}"]) {
          sh '''
            printf '{"text":"[%s] %s #%s %s"}' "$LOAI" "$JOB_NAME" "$BUILD_NUMBER" "$BUILD_URL" |
              curl -fsS --max-time 5 -H 'content-type: application/json' --data @- "$WEBHOOK_URL" &gt;/dev/null
          '''
        }
      }
    }
  }
}</code></pre>
<p>This Groovy has not run on a Jenkins. The authoring machine only tried the <code>printf … | curl</code> command by itself, against a local listener (it received the JSON) and against a port nobody listens on (exit code 7, the very error <code>catchError</code> contains). The command does not escape special characters in the job name; the script in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a> does that properly.</p>
<p>The webhook URL must be rebuildable too. Declare the credential in the configuration repository, with the value still outside Git:</p>
<pre><code class="language-yaml"># casc/credentials.yaml: add to the same list as jgc-agent-key
          - string:
              scope: GLOBAL
              id: "webhook-chat"
              secret: "&#36;{trim:&#36;{readFile:/run/secrets/webhook_url}}"</code></pre>
<p>In <code>compose.yaml</code>, add <code>webhook_url</code> to the <code>secrets</code> list of service <code>jenkins</code> and to the <code>secrets</code> block at the end of the file (<code>file: ./secrets/webhook_url</code>), the same way <code>lab_password</code> is declared. <code>scope: GLOBAL</code> means any job on the controller can use it; on a real server put the credential in the team's folder. Release the library under a new tag <code>v1.2.0</code> (do not move <code>v1.1.0</code>), then change <code>@Library</code> in the repository that should get messages.</p>
<h4>The solution Jenkinsfile</h4>
<pre><code class="language-text">@Library('labflow-lib@v1.1.0') _
pipeline {
  agent { label 'linux' }
  stages {
    stage('Smoke') {
      steps {
        labflowSmoke baseUrl: 'http://labflow-thu:3000', routes: ['/health', '/api/phong']
      }
    }
  }
  post {
    always { labflowBao() }
  }
}</code></pre>
<p>Grading and behaviour after the fix, on the authoring machine:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn
thư mục: loi-giai
ĐẠT   1. ảnh và plugin dựng lại được
ĐẠT   2. không dính cảnh báo đã biết
ĐẠT   3. đủ plugin cần, không thừa
ĐẠT   4. YAML không chứa bí mật
ĐẠT   5. build chạy trên agent
ĐẠT   6. đăng nhập, quyền chung, nhật ký
ĐẠT   7. quyền theo folder đúng 9 kỳ vọng
ĐẠT   8. shared library: phạm vi và phiên bản
ĐẠT   9. smoke.sh đỏ đúng lúc
ĐẠT   10. chỉ báo khi tình hình đổi
Tổng: 10/10</div>
<div class="out">== 1. smoke.sh gặp bản dựng cũ (route /api/phong trả 404)
OK   /health -&gt; 200
HONG /api/phong -&gt; 404
mã thoát: 1
== 2. smoke.sh khi app không chạy
HONG /health -&gt; 000
mã thoát: 1
== 3. thong-bao.sh trên 10 lượt build (lịch sử giả định)
số tin nhắn: 4/10
== 4. controller đang được khai thế nào
numExecutors: 0
allowsSignup: false
phân quyền: projectMatrix
thư viện labflow-lib: globalUntrustedLibraries, bản mặc định v1.1.0</div>
<p>From 10 messages down to 4 on the same history (counted from the script's decisions; the lab version sends nothing anywhere): one "broken", one "fixed", one "failing tests", one "fixed".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Do this once you have your own 10/10 version. Do each step on a <em>fresh</em> copy of it (<code>rm -rf thu &amp;&amp; cp -R ban-cua-toi thu</code>, run inside <code>b56</code>; without <code>rm -rf thu</code>, from the second time on <code>cp</code> nests the copy as <code>thu/ban-cua-toi</code> and you grade the old one again), and predict which criterion fails before grading.</p><ol>
<li>In <code>jobs.yaml</code>, change <code>nonInheriting()</code> to <code>inheriting()</code>.</li>
<li>Delete the <code>script-security</code> line from <code>plugins.txt</code>.</li>
<li>Remove <code>@v1.1.0</code> from <code>api.Jenkinsfile</code>.</li>
<li>Change <code>thong-bao.sh</code> so that UNSTABLE always sends.</li>
</ol>
<p><strong>Done when:</strong> your predictions are right and you can explain each failing line. The authoring machine tried the four steps on the solution, keeping only failing lines and totals:</p></div>
<div class="out">== A. folder prod đổi sang inheriting()
HỎNG  7. quyền theo folder đúng 9 kỳ vọng
        - cuong không được Job/Build ở labflow/prod
        - lan không được Job/Configure ở labflow/prod
Tổng: 9/10
== B. bỏ dòng script-security
HỎNG  2. không dính cảnh báo đã biết
        - script-security chưa ghim bản đã vá
HỎNG  3. đủ plugin cần, không thừa
        - thiếu: script-security
Tổng: 8/10
== C. api.Jenkinsfile bỏ @v1.1.0
HỎNG  8. shared library: phạm vi và phiên bản
        - api.Jenkinsfile không ghim
Tổng: 9/10
== D. UNSTABLE lần nào cũng gửi
HỎNG  10. chỉ báo khi tình hình đổi
        - sai 1/10 cặp trạng thái
Tổng: 9/10</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Configuration as Code</span><span class="v">Jenkins settings written as YAML kept in Git.</span></div>
<div class="kv"><span class="k">Untrusted library</span><span class="v">A shared library that runs inside the sandbox.</span></div>
<div class="kv"><span class="k">Pin</span><span class="v">State the exact version to use instead of drifting to the newest.</span></div>
<div class="kv"><span class="k">Advisory</span><span class="v">Official notice: which flaw, which versions, which fix.</span></div>
<div class="kv"><span class="k">Smoke test</span><span class="v">A short check that the thing just built is alive.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">Deliberately delete and rebuild to learn whether the procedure really works.</span></div>
<div class="kv"><span class="k">Backdoor</span><span class="v">A hidden way in, planted to return unnoticed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>"Rebuildable" means image, plugins and configuration are pinned and in Git; build history needs its own backup.</li>
<li>Pinning a vulnerable version only rebuilds the hole reliably; pinning goes together with reading advisories.</li>
<li>Matrix permissions only add, so the production folder must cut inheritance.</li>
<li>A script that decides green or red must be tested with bad input; shellcheck does not check behaviour.</li>
<li>A 10/10 grade still lets an unknown administrator through; the person reviewing the diff sees it.</li>
<li>Trust the procedure only after you have really deleted your lab copy and rebuilt it.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Extending with Shared Libraries</span><span class="lc-sub">Library layout, versions and trusted versus untrusted.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code plugin</span><span class="lc-sub">YAML keys, secret sources and configuration check.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Plugins</span><span class="lc-sub">Installing, disabling and removing plugins.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisories</span><span class="lc-sub">Read this before trusting any version list, including the one in this lab.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/matrix-auth/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Matrix Authorization Strategy plugin</span><span class="lc-sub">Project-based matrix and inheritance strategies.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of 31 January 2017</span><span class="lc-sub">Why an unrehearsed backup cannot be relied on.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Lab và Mốc dự án 5</span>
<h2>Một Jenkins của cả đội chỉ đáng tin khi bạn dám xoá nó đi rồi dựng lại từ Git</h2>
<p class="lead">Lab này gom cả chương 5 vào một việc thật. Bạn nhận một Jenkins người cũ dựng cho LabFlow, nhìn tận mắt nó hỏng ở đâu, sửa cấu hình, plugin, quyền, thư viện dùng chung và thông báo, rồi chấm bằng chương trình thang 10. Cuối bài bạn dựng lại controller (máy điều phối của Jenkins) trên lab và làm Mốc dự án 5 cho đề tài của mình.</p>
<p>Cần có trước: lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, Node 22.18 trở lên, bash, curl, shellcheck (công cụ soát script shell). Phần chấm tại máy <strong>không</strong> cần Docker hay Jenkins. Phần dựng thật cần Docker và các thư mục <code>b52</code>, <code>b55-lab</code>, repo <code>labflow-lib</code> của bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">5.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">5.5</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">5.1</a>. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-12-4-mau-cho-to-chuc">GitHub Actions 12.4 — mẫu cho tổ chức</a>: mẫu dùng chung tiết kiệm công nhưng phải có người bảo trì và phải ghim phiên bản. Lab này không dạy lại ý đó. Nó bắt bạn áp vào thứ GitHub lo hộ mà Jenkins bắt bạn tự lo: chính máy chủ CI, plugin của nó, và ai được làm gì trên đó.</p></div>

<h3>Bối cảnh: cái Jenkins không ai dám tắt</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor nhắn: "Anh dựng Jenkins đó đã chuyển dự án. Cả đội dùng chung mật khẩu <code>admin</code>. Khách yêu cầu chứng minh dựng lại được và không ai quá quyền. Em đưa nó vào Git giúp anh". Bạn mở ra: build vẫn xanh, kênh chat đầy tin, và không ai dám khởi động lại máy.</p>
<p>Liên tưởng: một văn phòng tổng đài taxi mà sơ đồ dây điện chỉ nằm trong đầu một người. Ngày thường mọi thứ chạy. Ngày cháy cầu chì thì không ai biết dây nào đi đâu. <strong>Configuration as Code</strong> (cấu hình viết thành tệp) là bản vẽ lắp ráp. <strong>Shared library</strong> (thư viện pipeline dùng chung) là sổ tay quy trình của cả hãng. Bản vẽ chỉ có giá trị khi người khác cầm nó dựng lại được.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép bản bàn giao</span><span class="lz-d">Tám tệp: ảnh Docker, plugin, cấu hình, quyền, hai script thư viện, hai Jenkinsfile. Đây là phần bạn sửa, chưa đủ để dựng controller (xem bước B).</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhìn hiện trạng</span><span class="lz-d">Chạy thật hai script với app giả để thấy chúng nói dối ở đâu.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dựng thật, xoá, dựng lại</span><span class="lz-d">Trên Jenkins lab của bạn, volume riêng.</span></div></div>

<h3>Bản đồ chương 5: năm bài thành mười tiêu chí</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle">Mười repo dùng chung đoạn mã nào, bản nào, quyền gì?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">Shared library</a> → tiêu chí 8 và 9.</div></div></div><div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle">Mất controller thì dựng lại từ đâu?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC</a> → tiêu chí 1, 4, 5.</div></div></div><div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle">Đang chạy mã của ai bên trong controller?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">Plugin và cảnh báo bảo mật</a> → tiêu chí 2, 3.</div></div></div><div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle">Khi nào đội cần được gọi?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">Thông báo theo trạng thái</a> → tiêu chí 10.</div></div></div><div class="lz-node"><span class="lz-badge">5.5</span><div class="lz-nbody"><div class="lz-ntitle">Ai được làm gì, và ai đã làm?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">Xác thực, phân quyền, audit trail (nhật ký thao tác)</a> → tiêu chí 6, 7.</div></div></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa các tệp trong bản sao <code>ban-cua-toi/</code> của bạn. <strong>Không</strong> sửa ba tệp <code>.mjs</code> để cho qua.</p>
<ol>
<li>Ảnh Jenkins và mọi plugin ghim phiên bản; công cụ cài plugin không tự kéo bản mới nhất.</li>
<li>Core và plugin không nằm trong khoảng bị cảnh báo của bảng chép trong bộ chấm.</li>
<li>Đủ plugin mà cấu hình cần, không thừa plugin nào.</li>
<li>YAML không chứa mật khẩu, token hay khoá viết thẳng.</li>
<li>Controller có 0 executor (chỗ chạy build); build chạy trên agent (máy làm việc) mang label (nhãn chọn máy) <code>linux</code>.</li>
<li>Tắt đăng ký tự do, phân quyền theo dự án (Project-based Matrix), người đăng nhập chỉ có <code>Overall/Read</code> ở cấp chung, bật audit trail.</li>
<li><code>cuong</code> (intern) build được trong <code>labflow</code> nhưng không sửa job, không đụng <code>labflow/prod</code>; <code>lan</code> sửa được job của <code>labflow</code>, build được <code>prod</code> nhưng không sửa <code>prod</code>; <code>minh</code> (đội khác) và người lạ không thấy gì.</li>
<li><code>labflow-lib</code> là thư viện untrusted (chạy trong sandbox, tức lồng giới hạn), ghim bản ở cấu hình và ở mọi Jenkinsfile.</li>
<li><code>smoke.sh</code> (kiểm khói: gọi vài địa chỉ xem app sống không) đỏ khi có route 404, 500, khi app không chạy, khi không được đưa route nào.</li>
<li><code>thong-bao.sh</code> chỉ báo khi tình hình đổi.</li>
</ol>

<h3>Mã khởi đầu: dựng thư mục bàn giao</h3>
<p>Mọi giá trị trong lab đều là giả. Tạo thư mục trước:</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b56/ban-giao/casc jgc-lab/b56/ban-giao/lib jgc-lab/b56/ban-giao/repos
cd jgc-lab/b56
npm install js-yaml@4
# Lưu 8 tệp bàn giao vào ban-giao/, 3 chương trình .mjs vào b56/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (khối này tải gói từ mạng) — trên máy bạn, cần thấy:</strong> npm thêm <code>js-yaml</code> vào <code>b56/node_modules</code>. <strong>Đạt khi:</strong> <code>node -e "import('js-yaml').then(()=&gt;console.log('ok'))"</code> in <code>ok</code>.</p></div>
<p>Tệp 1 và 2: <code>ban-giao/Dockerfile</code> rồi <code>ban-giao/plugins.txt</code>.</p>
<pre><code class="language-text">FROM jenkins/jenkins:lts
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2147.v8a_8d38668c72
job-dsl
workflow-aggregator
git
matrix-auth
cloudbees-folder
assembla:1.4</code></pre>
<p>Tệp 3: <code>ban-giao/casc/jenkins.yaml</code>. Tệp 4: <code>ban-giao/casc/jobs.yaml</code>, tạo folder bằng Job DSL (cách viết job và folder bằng mã).</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI"
  numExecutors: 2
  securityRealm:
    local:
      allowsSignup: true
      users:
        - id: "admin"
          password: "mat-khau-gia-123"
  authorizationStrategy:
    loggedInUsersCanDoAnything:
      allowAnonymousRead: true
unclassified:
  location:
    url: "http://localhost:8081/"
  globalLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "main"
        implicit: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://gitlab.com/ten-cua-ban/labflow-lib.git"</code></pre>
<pre><code class="language-yaml">jobs:
  - script: |
      folder('labflow') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('cuong'); permissions(['Job/Read', 'Job/Build', 'Job/Configure']) }
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }
      folder('labflow/prod') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }</code></pre>
<p>Tệp 5 và 6: hai script mà thư viện mang theo, <code>ban-giao/lib/smoke.sh</code> và <code>ban-giao/lib/thong-bao.sh</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: smoke.sh &lt;base-url&gt; &lt;route&gt;...
goc="$1"
shift
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r")"
  case "$ma" in
    5??)
      echo "HONG $r -&gt; $ma"
      exit 1
      ;;
    *) echo "OK   $r -&gt; $ma" ;;
  esac
done
exit 0</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: thong-bao.sh &lt;kết-quả-trước&gt; &lt;kết-quả-nay&gt;
# In đúng một dòng: "GUI &lt;loại&gt;" hoặc "IM"
nay="$2"
echo "GUI $nay"</code></pre>
<p>Tệp 7: <code>ban-giao/repos/api.Jenkinsfile</code>. Tệp 8, <code>web.Jenkinsfile</code>, giống hệt, chỉ đổi route <code>/api/phong</code> thành <code>/api/trung?phong=A1&amp;tu=8&amp;den=10</code>.</p>
<pre><code class="language-text">@Library('labflow-lib') _
pipeline {
  agent any
  stages {
    stage('Smoke') {
      steps {
        labflowSmoke baseUrl: 'http://labflow-thu:3000', routes: ['/health', '/api/phong']
      }
    }
  }
  post {
    always { labflowBao() }
  }
}</code></pre>
<p>Hai chương trình đầu lưu thẳng vào <code>b56/</code>. <code>may-chu-gia.mjs</code> đóng vai app LabFlow: chỉ <code>/health</code> trả 200, <code>/api/trung</code> trả 500, còn lại 404.</p>
<pre><code class="language-javascript">// App LabFlow GIẢ trên 127.0.0.1:20430, và hàm chạy một script bash thật.
import http from 'node:http';
import { execFile } from 'node:child_process';

export const GOC = 'http://127.0.0.1:20430';
export const KHONG_AI_NGHE = 'http://127.0.0.1:20431';

export async function voiMayChu(viec) {
  const ma = { '/health': 200, '/api/trung': 500 };       // route khác: 404
  const s = http.createServer((q, r) =&gt; {
    r.writeHead(ma[new URL(q.url, GOC).pathname] ?? 404).end();
  });
  await new Promise((ok, loi) =&gt; s.once('error', loi).listen(20430, '127.0.0.1', ok));
  try {
    return await viec();
  } finally {
    s.close();
  }
}

export const chay = (tep, doiSo) =&gt; new Promise((ok) =&gt; {
  execFile('bash', [tep, ...doiSo], { timeout: 8000 }, (e, out, err) =&gt; {
    ok({ ma: e ? (e.code ?? 'bị giết') : 0, ra: (out + err).trim() });
  });
});</code></pre>
<pre><code class="language-javascript">// Nhìn hiện trạng TRƯỚC khi sửa: chạy hai script thật của thư mục được chỉ.
// Dùng: node 01-hien-trang.mjs ban-giao
import fs from 'node:fs';
import yaml from 'js-yaml';
import { GOC, KHONG_AI_NGHE, voiMayChu, chay } from './may-chu-gia.mjs';

const d = process.argv[2] ?? 'ban-giao';

console.log('== 1. smoke.sh gặp bản dựng cũ (route /api/phong trả 404)');
await voiMayChu(async () =&gt; {
  const r = await chay(&#96;&#36;{d}/lib/smoke.sh&#96;, [GOC, '/health', '/api/phong']);
  console.log(&#96;&#36;{r.ra}&#92;nmã thoát: &#36;{r.ma}&#96;);
});
console.log('== 2. smoke.sh khi app không chạy');
const t = await chay(&#96;&#36;{d}/lib/smoke.sh&#96;, [KHONG_AI_NGHE, '/health']);
console.log(&#96;&#36;{t.ra}&#92;nmã thoát: &#36;{t.ma}&#96;);

console.log('== 3. thong-bao.sh trên 10 lượt build (lịch sử giả định)');
const lichSu = ['SUCCESS', 'SUCCESS', 'FAILURE', 'FAILURE', 'FAILURE',
  'SUCCESS', 'SUCCESS', 'UNSTABLE', 'SUCCESS', 'SUCCESS'];
let truoc = '', tin = 0;
for (const nay of lichSu) {
  const r = await chay(&#96;&#36;{d}/lib/thong-bao.sh&#96;, [truoc, nay]);
  if (r.ra.startsWith('GUI')) tin++;
  truoc = nay;
}
console.log(&#96;số tin nhắn: &#36;{tin}/&#36;{lichSu.length}&#96;);

console.log('== 4. controller đang được khai thế nào');
const c = yaml.load(fs.readFileSync(&#96;&#36;{d}/casc/jenkins.yaml&#96;, 'utf8'));
console.log(&#96;numExecutors: &#36;{c.jenkins.numExecutors}&#96;);
console.log(&#96;allowsSignup: &#36;{c.jenkins.securityRealm.local.allowsSignup}&#96;);
console.log(&#96;phân quyền: &#36;{Object.keys(c.jenkins.authorizationStrategy)[0]}&#96;);
for (const k of ['globalLibraries', 'globalUntrustedLibraries']) {
  for (const l of c.unclassified?.[k]?.libraries ?? []) {
    console.log(&#96;thư viện &#36;{l.name}: &#36;{k}, bản mặc định &#36;{l.defaultVersion}&#96;);
  }
}</code></pre>

<h3>Nhìn tận mắt: build xanh đang nói dối</h3>
<pre><code class="language-bash">cd jgc-lab/b56
node 01-hien-trang.mjs ban-giao        # nhìn hiện trạng
cp -R ban-giao ban-cua-toi             # chỉ sửa trong bản này
node cham.mjs ban-cua-toi              # chấm, sửa, chấm lại
shellcheck ban-cua-toi/lib/*.sh</code></pre>
<p>Lệnh đầu tiên, chạy trên bản bàn giao, ở máy soạn cho ra:</p>
<div class="out">== 1. smoke.sh gặp bản dựng cũ (route /api/phong trả 404)
OK   /health -&gt; 200
OK   /api/phong -&gt; 404
mã thoát: 0
== 2. smoke.sh khi app không chạy
OK   /health -&gt; 000
mã thoát: 0
== 3. thong-bao.sh trên 10 lượt build (lịch sử giả định)
số tin nhắn: 10/10
== 4. controller đang được khai thế nào
numExecutors: 2
allowsSignup: true
phân quyền: loggedInUsersCanDoAnything
thư viện labflow-lib: globalLibraries, bản mặc định main</div>
<p>Đọc từng khối:</p>
<ul>
<li>Khối 1: route <code>/api/phong</code> trả 404 mà script ghi <code>OK</code>, mã thoát 0. Jenkins chỉ nhìn mã thoát, nên stage sẽ xanh. cuongthai.com từng gặp đúng dạng này ngày 02/07/2026: production chạy một bản build dựng dở, thiếu route, trả 404; từ đó cửa kiểm sau deploy coi 404 là hỏng.</li>
<li>Khối 2: <code>000</code> là mã curl in ra khi không nối được. App chết hẳn mà vẫn "OK".</li>
<li>Khối 3: mười lượt build, mười tin. Sau một tuần không ai đọc kênh đó nữa.</li>
<li>Khối 4: controller tự chạy build, ai cũng tự đăng ký được, đăng nhập là làm được mọi thứ, thư viện trusted (chạy ngoài sandbox) lấy từ nhánh <code>main</code>. Ghép bốn dòng lại: người lạ tự tạo tài khoản là có thể chạy mã trên chính controller.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — shellcheck xanh nên script đúng.</strong> Ở máy soạn, shellcheck không báo gì cho cả hai script bàn giao, dù chúng sai hoàn toàn về hành vi. shellcheck soát lỗi viết shell, không biết bạn <em>muốn</em> 404 là đỏ. Tránh: mỗi script quyết định xanh đỏ phải có phép thử "đưa đầu vào xấu, chờ mã thoát khác 0".</p></div>
<p>Đầu ra của shellcheck và của bước đọc lại YAML bằng js-yaml trên cả bản bàn giao lẫn lời giải:</p>
<div class="out">== shellcheck lời giải
0 cảnh báo
== shellcheck bản bàn giao
0 cảnh báo
== YAML
ban-giao/casc/jenkins.yaml: jenkins, unclassified
ban-giao/casc/jobs.yaml: jobs
loi-giai/casc/jenkins.yaml: jenkins, unclassified
loi-giai/casc/jobs.yaml: jobs</div>

<h3>Rubric: bộ chấm 10 điểm</h3>
<table><thead><tr><th>#</th><th>Tiêu chí (mỗi dòng 1 điểm)</th><th>Bộ chấm kiểm bằng cách</th></tr></thead><tbody>
<tr><td>1</td><td>Ảnh và plugin dựng lại được</td><td>Đọc Dockerfile, plugins.txt</td></tr>
<tr><td>2</td><td>Không dính cảnh báo đã biết</td><td>So phiên bản với bảng chép tay</td></tr>
<tr><td>3</td><td>Đủ plugin, không thừa</td><td>So với danh sách "plugin và lý do"</td></tr>
<tr><td>4</td><td>YAML không chứa bí mật</td><td>Duyệt cây YAML</td></tr>
<tr><td>5</td><td>Build chạy trên agent</td><td><code>numExecutors</code>, <code>nodes</code></td></tr>
<tr><td>6</td><td>Đăng nhập, quyền chung, nhật ký</td><td>Đọc YAML</td></tr>
<tr><td>7</td><td>Quyền theo folder</td><td>Tính quyền cho 9 câu hỏi "ai, ở đâu, làm gì"</td></tr>
<tr><td>8</td><td>Thư viện: phạm vi và phiên bản</td><td>Đọc YAML và dòng <code>@Library</code></td></tr>
<tr><td>9</td><td><code>smoke.sh</code> đỏ đúng lúc</td><td><strong>Chạy thật</strong> 5 tình huống</td></tr>
<tr><td>10</td><td>Chỉ báo khi tình hình đổi</td><td><strong>Chạy thật</strong> 10 cặp trạng thái</td></tr>
</tbody></table>
<p>Lưu thành <code>b56/cham.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ chấm Lab 5 — thang 10. Dùng: node cham.mjs &lt;thư-mục&gt;
// Đọc tệp của bạn và chạy hai script của bạn. KHÔNG phải Jenkins thật.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { GOC, KHONG_AI_NGHE, voiMayChu, chay } from './may-chu-gia.mjs';

const d = process.argv[2] ?? 'ban-giao';
const doc = (t) =&gt; fs.readFileSync(&#96;&#36;{d}/&#36;{t}&#96;, 'utf8');

// Cảnh báo chép tay từ jenkins.io, đọc ngày 08/12/2026. Trang thật mới là nguồn.
const CANH_BAO = {
  core: { loiToi: '2.580.1', ma: 'advisory 28/10/2026' },
  'configuration-as-code': { loiToi: '2147', ma: 'SECURITY-4429' },
  'script-security': { loiToi: '1436', ma: 'SECURITY-4278' },
  'workflow-cps': { loiToi: '4403', ma: 'SECURITY-4152' },
  assembla: { loiToi: Infinity, ma: 'SECURITY-3692' },
};
// Plugin được phép có mặt, mỗi cái một lý do
const CAN = {
  'configuration-as-code': 'đọc casc/', 'job-dsl': 'gốc jobs:',
  'workflow-aggregator': 'Jenkinsfile', git: 'kéo repo',
  'ssh-slaves': 'nối agent qua SSH', 'ssh-credentials': 'khoá SSH của agent',
  'matrix-auth': 'projectMatrix', 'cloudbees-folder': 'folder()',
  'audit-trail': 'nhật ký', 'script-security': 'ghim để vá', 'workflow-cps': 'ghim để vá',
};
// Ai, ở đâu, quyền gì, phải được hay không
const KY_VONG = [
  ['cuong', 'labflow', 'Job/Build', true], ['cuong', 'labflow', 'Job/Configure', false],
  ['cuong', 'labflow/prod', 'Job/Build', false], ['lan', 'labflow', 'Job/Configure', true],
  ['lan', 'labflow/prod', 'Job/Build', true], ['lan', 'labflow/prod', 'Job/Configure', false],
  ['minh', 'labflow', 'Job/Read', false], ['khach', 'labflow', 'Job/Read', false],
  ['admin', 'labflow/prod', 'Job/Configure', true],
];

// So các đoạn số đứng đầu của phiên bản (rút gọn, không phải VersionNumber của Jenkins)
const so = (v) =&gt; { const r = []; for (const s of String(v).split(/[.-]/)) { if (!/^&#92;d+$/.test(s)) break; r.push(+s); } return r; };
function moiHon(a, b) {
  const [x, y] = [so(a), so(b)];
  for (let i = 0; i &lt; Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &gt; (y[i] ?? 0);
  }
  return false;
}

const dockerfile = doc('Dockerfile');
const plugins = doc('plugins.txt').split('&#92;n').map((l) =&gt; l.replace(/#.*/, '').trim()).filter(Boolean)
  .map((l) =&gt; { const [ten, ban] = l.split(':'); return { ten, ban }; });
const casc = yaml.load(doc('casc/jenkins.yaml'));
const jobs = yaml.load(doc('casc/jobs.yaml'));
const j = casc.jenkins ?? {};
const u = casc.unclassified ?? {};

const tieuChi = [];
const them = (ten, loi) =&gt; tieuChi.push({ ten, loi });

// 1
{
  const loi = [];
  const anh = dockerfile.match(/^FROM (&#92;S+)/m)?.[1] ?? '';
  if (!/^jenkins&#92;/jenkins:&#92;d+&#92;.&#92;d+&#92;.&#92;d+-jdk&#92;d+$/.test(anh)) loi.push(&#96;ảnh nền chưa ghim: &#36;{anh}&#96;);
  const troi = plugins.filter((p) =&gt; !p.ban || p.ban === 'latest').map((p) =&gt; p.ten);
  if (troi.length) loi.push(&#96;plugin chưa ghim: &#36;{troi.join(', ')}&#96;);
  if (!dockerfile.includes('--latest=false')) loi.push('thiếu --latest=false');
  them('ảnh và plugin dựng lại được', loi);
}
// 2
{
  const loi = [];
  const core = dockerfile.match(/jenkins&#92;/jenkins:([&#92;d.]+)-/)?.[1];
  if (!core || !moiHon(core, CANH_BAO.core.loiToi)) loi.push(&#96;core &#36;{core ?? '?'} (&#36;{CANH_BAO.core.ma})&#96;);
  for (const [ten, cb] of Object.entries(CANH_BAO)) {
    if (ten === 'core') continue;
    const p = plugins.find((x) =&gt; x.ten === ten);
    if (cb.loiToi === Infinity) { if (p) loi.push(&#96;&#36;{ten} chưa có bản sửa (&#36;{cb.ma})&#96;); continue; }
    if (!p?.ban) loi.push(&#96;&#36;{ten} chưa ghim bản đã vá&#96;);
    else if (!moiHon(p.ban, cb.loiToi)) loi.push(&#96;&#36;{ten} còn lỗi &#36;{cb.ma}&#96;);
  }
  them('không dính cảnh báo đã biết', loi);
}
// 3
{
  const loi = [];
  const thua = plugins.filter((p) =&gt; !CAN[p.ten]).map((p) =&gt; p.ten);
  const thieu = Object.keys(CAN).filter((t) =&gt; !plugins.some((p) =&gt; p.ten === t));
  if (thua.length) loi.push(&#96;không ai cần: &#36;{thua.join(', ')}&#96;);
  if (thieu.length) loi.push(&#96;thiếu: &#36;{thieu.join(', ')}&#96;);
  them('đủ plugin cần, không thừa', loi);
}
// 4
{
  const loi = [];
  (function di(o, duong) {
    for (const [k, v] of Object.entries(o ?? {})) {
      const p = duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k;
      if (v &amp;&amp; typeof v === 'object') di(v, p);
      else if (/^(password|secret|privateKey|passphrase|token)$/.test(k) &amp;&amp; !/^&#92;$&#92;{.+&#92;}$/.test(v)) loi.push(&#96;&#36;{p} viết thẳng&#96;);
    }
  })(casc, '');
  them('YAML không chứa bí mật', loi);
}
// 5
{
  const loi = [];
  if (j.numExecutors !== 0) loi.push(&#96;controller có &#36;{j.numExecutors} executor&#96;);
  const agent = (j.nodes ?? []).map((n) =&gt; n.permanent).filter(Boolean);
  if (!agent.some((a) =&gt; /&#92;blinux&#92;b/.test(a.labelString) &amp;&amp; a.numExecutors &gt; 0)) loi.push('không có agent label linux');
  them('build chạy trên agent', loi);
}
// 6
const chienLuoc = Object.keys(Object(j.authorizationStrategy))[0];
const toanCuc = j.authorizationStrategy?.projectMatrix?.entries ?? [];
{
  const loi = [];
  if (j.securityRealm?.local?.allowsSignup !== false) loi.push('còn cho tự đăng ký');
  if (chienLuoc !== 'projectMatrix') loi.push(&#96;chiến lược &#36;{chienLuoc}&#96;);
  for (const e of toanCuc) {
    const [loai, m] = Object.entries(e)[0];
    if (m.name === 'anonymous') loi.push('anonymous có quyền');
    if (m.name === 'authenticated' &amp;&amp; m.permissions.some((q) =&gt; q !== 'Overall/Read')) loi.push(&#96;&#36;{loai} authenticated được quá Overall/Read&#96;);
  }
  if (!u['audit-trail']?.loggers?.length) loi.push('chưa bật audit trail');
  them('đăng nhập, quyền chung, nhật ký', loi);
}
// 7 — quyền chỉ CỘNG; nonInheriting cắt phần thừa hưởng (trừ Overall/Administer)
{
  const folder = {};
  for (const khuc of (jobs.jobs ?? []).map((x) =&gt; x.script).join('&#92;n').split(/folder&#92;('/).slice(1)) {
    const duong = khuc.slice(0, khuc.indexOf("'"));
    folder[duong] = {
      cat: /nonInheriting&#92;(&#92;)/.test(khuc),
      muc: [...khuc.matchAll(/name&#92;('([^']+)'&#92;);?&#92;s*permissions&#92;(&#92;[([^&#92;]]*)&#92;]&#92;)/g)]
        .map((m) =&gt; ({ ten: m[1], quyen: [...m[2].matchAll(/'([^']+)'/g)].map((x) =&gt; x[1]) })),
    };
  }
  const nguoi = (j.securityRealm?.local?.users ?? []).map((x) =&gt; x.id);
  function duoc(ai, duong, quyen) {
    const dangNhap = nguoi.includes(ai);
    if (chienLuoc === 'loggedInUsersCanDoAnything') {
      return dangNhap || (j.authorizationStrategy[chienLuoc].allowAnonymousRead === true &amp;&amp; quyen === 'Job/Read');
    }
    const ten = new Set(['anonymous', ...(dangNhap ? [ai, 'authenticated'] : [])]);
    const chung = toanCuc.map((e) =&gt; Object.values(e)[0]).filter((m) =&gt; ten.has(m.name)).flatMap((m) =&gt; m.permissions);
    if (chung.includes('Overall/Administer')) return true;
    if (!chung.includes('Overall/Read')) return false;
    const tai = (p) =&gt; {
      if (!p) return chung;
      const f = folder[p];
      const rieng = (f?.muc ?? []).filter((m) =&gt; ten.has(m.ten)).flatMap((m) =&gt; m.quyen);
      return [...(f?.cat ? [] : tai(p.split('/').slice(0, -1).join('/'))), ...rieng];
    };
    return tai(duong).includes(quyen);
  }
  const loi = KY_VONG.filter(([a, p, q, muon]) =&gt; duoc(a, p, q) !== muon)
    .map(([a, p, q, muon]) =&gt; &#96;&#36;{a} &#36;{muon ? 'phải' : 'không được'} &#36;{q} ở &#36;{p}&#96;);
  them('quyền theo folder đúng 9 kỳ vọng', loi);
}
// 8
{
  const loi = [];
  const ghim = (v) =&gt; /^(v&#92;d+&#92;.&#92;d+&#92;.&#92;d+|[0-9a-f]{40})$/.test(v ?? '');
  const tim = (k) =&gt; (u[k]?.libraries ?? []).find((l) =&gt; l.name === 'labflow-lib');
  const l = tim('globalUntrustedLibraries');
  if (tim('globalLibraries') || !l) loi.push('labflow-lib phải khai ở loại untrusted');
  const bat = l ?? tim('globalLibraries');
  if (!ghim(bat?.defaultVersion)) loi.push(&#96;bản mặc định &#36;{bat?.defaultVersion}&#96;);
  if (bat?.implicit === true) loi.push('đang nạp ngầm (implicit)');
  if (bat?.allowVersionOverride === false) loi.push('chặn đè phiên bản: @bản trong Jenkinsfile sẽ lỗi');
  for (const f of fs.readdirSync(&#96;&#36;{d}/repos&#96;).sort()) {
    const ref = doc(&#96;repos/&#36;{f}&#96;).match(/^@Library&#92;('labflow-lib(?:@([^']+))?'&#92;)/m)?.[1];
    if (!ghim(ref)) loi.push(&#96;&#36;{f} không ghim&#96;);
  }
  them('shared library: phạm vi và phiên bản', loi);
}
// 9
{
  const loi = [];
  const tep = &#96;&#36;{d}/lib/smoke.sh&#96;;
  await voiMayChu(async () =&gt; {
    const thu = [
      ['route đều 200', [GOC, '/health'], true],
      ['có route 404', [GOC, '/health', '/api/phong'], false],
      ['có route 500', [GOC, '/api/trung', '/health'], false],
      ['app không chạy', [KHONG_AI_NGHE, '/health'], false],
      ['không đưa route', [GOC], false],
    ];
    for (const [ten, doiSo, muonXanh] of thu) {
      const r = await chay(tep, doiSo);
      if ((r.ma === 0) !== muonXanh) loi.push(&#96;&#36;{ten} mà mã &#36;{r.ma}&#96;);
    }
  });
  them('smoke.sh đỏ đúng lúc', loi);
}
// 10
{
  const loi = [];
  const bang = [
    ['', 'SUCCESS', 'IM'], ['SUCCESS', 'SUCCESS', 'IM'], ['SUCCESS', 'FAILURE', 'GUI HONG'],
    ['FAILURE', 'FAILURE', 'IM'], ['FAILURE', 'SUCCESS', 'GUI DA-SUA'], ['SUCCESS', 'UNSTABLE', 'GUI TEST-HONG'], ['UNSTABLE', 'UNSTABLE', 'IM'],
    ['UNSTABLE', 'FAILURE', 'GUI HONG'], ['', 'FAILURE', 'GUI HONG'], ['SUCCESS', 'ABORTED', 'IM'],
  ];
  let sai = 0;
  for (const [truoc, nay, muon] of bang) {
    if ((await chay(&#96;&#36;{d}/lib/thong-bao.sh&#96;, [truoc, nay])).ra !== muon) sai++;
  }
  if (sai) loi.push(&#96;sai &#36;{sai}/&#36;{bang.length} cặp trạng thái&#96;);
  them('chỉ báo khi tình hình đổi', loi);
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn');
console.log(&#96;thư mục: &#36;{d}&#96;);
tieuChi.forEach((t, i) =&gt; {
  console.log(&#96;&#36;{t.loi.length ? 'HỎNG' : 'ĐẠT '}  &#36;{i + 1}. &#36;{t.ten}&#96;);
  for (const l of t.loi) console.log(&#96;        - &#36;{l}&#96;);
});
console.log(&#96;Tổng: &#36;{tieuChi.filter((t) =&gt; !t.loi.length).length}/10&#96;);</code></pre>
<p>Chấm bản bàn giao:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn
thư mục: ban-giao
HỎNG  1. ảnh và plugin dựng lại được
        - ảnh nền chưa ghim: jenkins/jenkins:lts
        - plugin chưa ghim: job-dsl, workflow-aggregator, git, matrix-auth, cloudbees-folder
        - thiếu --latest=false
HỎNG  2. không dính cảnh báo đã biết
        - core ? (advisory 28/10/2026)
        - configuration-as-code còn lỗi SECURITY-4429
        - script-security chưa ghim bản đã vá
        - workflow-cps chưa ghim bản đã vá
        - assembla chưa có bản sửa (SECURITY-3692)
HỎNG  3. đủ plugin cần, không thừa
        - không ai cần: assembla
        - thiếu: ssh-slaves, ssh-credentials, audit-trail, script-security, workflow-cps
HỎNG  4. YAML không chứa bí mật
        - jenkins.securityRealm.local.users.0.password viết thẳng
HỎNG  5. build chạy trên agent
        - controller có 2 executor
        - không có agent label linux
HỎNG  6. đăng nhập, quyền chung, nhật ký
        - còn cho tự đăng ký
        - chiến lược loggedInUsersCanDoAnything
        - chưa bật audit trail
HỎNG  7. quyền theo folder đúng 9 kỳ vọng
        - cuong phải Job/Build ở labflow
        - lan phải Job/Configure ở labflow
        - lan phải Job/Build ở labflow/prod
        - minh không được Job/Read ở labflow
        - khach không được Job/Read ở labflow
HỎNG  8. shared library: phạm vi và phiên bản
        - labflow-lib phải khai ở loại untrusted
        - bản mặc định main
        - đang nạp ngầm (implicit)
        - api.Jenkinsfile không ghim
        - web.Jenkinsfile không ghim
HỎNG  9. smoke.sh đỏ đúng lúc
        - có route 404 mà mã 0
        - app không chạy mà mã 0
        - không đưa route mà mã 0
HỎNG  10. chỉ báo khi tình hình đổi
        - sai 10/10 cặp trạng thái
Tổng: 0/10</div>
<p>Dòng <code>cuong phải Job/Build ở labflow</code> có nghĩa là <code>cuong</code> còn chưa có tài khoản: cả đội đang đăng nhập chung <code>admin</code>, nên không nhật ký nào trả lời được "ai bấm".</p>
<div class="callout warn"><p><strong>Bộ chấm KHÔNG kiểm:</strong> Jenkins có nạp được tệp không; khoá YAML có đúng tên không; plugin có kéo thêm phụ thuộc khiến việc cài hỏng không; mọi dạng viết Job DSL khác dạng trong bài; cảnh báo công bố sau ngày 08/12/2026; <code>compose.yaml</code>, <code>casc/credentials.yaml</code> và mã build agent (không nằm trong tám tệp). 10/10 là "đủ điều kiện để đem lên lab thử", chưa phải "đã an toàn".</p></div>

<h3>Bẫy "sửa vội": nhìn gọn hơn, điểm vẫn 2/10</h3>
<p>Một bạn sửa trong mười phút: ghim ảnh <code>2.580.1-jdk21</code>, ghim vài plugin, tắt đăng ký, đặt 0 executor, đổi mật khẩu thành <code>&#36;{ADMIN_PASSWORD}</code>, và viết lại <code>smoke.sh</code> chặt hơn nhưng cho chấp nhận cả mã <code>4??</code> vì "API trả 401 là bình thường".</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn
thư mục: sua-voi
ĐẠT   1. ảnh và plugin dựng lại được
HỎNG  2. không dính cảnh báo đã biết
        - core 2.580.1 (advisory 28/10/2026)
        - configuration-as-code còn lỗi SECURITY-4429
        - script-security chưa ghim bản đã vá
        - workflow-cps chưa ghim bản đã vá
        - assembla chưa có bản sửa (SECURITY-3692)
HỎNG  3. đủ plugin cần, không thừa
        - không ai cần: assembla
        - thiếu: ssh-slaves, ssh-credentials, audit-trail, script-security, workflow-cps
ĐẠT   4. YAML không chứa bí mật
HỎNG  5. build chạy trên agent
        - không có agent label linux
HỎNG  6. đăng nhập, quyền chung, nhật ký
        - chiến lược loggedInUsersCanDoAnything
        - chưa bật audit trail
HỎNG  7. quyền theo folder đúng 9 kỳ vọng
        - cuong phải Job/Build ở labflow
        - lan phải Job/Configure ở labflow
        - lan phải Job/Build ở labflow/prod
        - minh không được Job/Read ở labflow
        - khach không được Job/Read ở labflow
HỎNG  8. shared library: phạm vi và phiên bản
        - labflow-lib phải khai ở loại untrusted
        - bản mặc định main
        - đang nạp ngầm (implicit)
        - api.Jenkinsfile không ghim
        - web.Jenkinsfile không ghim
HỎNG  9. smoke.sh đỏ đúng lúc
        - có route 404 mà mã 0
HỎNG  10. chỉ báo khi tình hình đổi
        - sai 10/10 cặp trạng thái
Tổng: 2/10</div>
<ul>
<li><strong>Ghim chưa phải là vá.</strong> Ghim đúng bản đang có lỗi thì mỗi lần dựng lại, bạn dựng lại đúng lỗ hổng đó.</li>
<li><code>script-security</code> và <code>workflow-cps</code> không ai viết tên, vì chúng là phụ thuộc. Với <code>--latest=false</code>, công cụ cài lấy bản tối thiểu mà plugin khác đòi, nên bản đó có thể cũ. Muốn chắc thì tự ghim bản đã vá.</li>
<li>Tắt đăng ký chưa đủ khi chiến lược vẫn là "đăng nhập là làm được mọi thứ" và còn cho khách đọc.</li>
<li><code>4??</code> gồm cả 404: đúng lỗi cũ quay lại. Nếu một route cần đăng nhập, hãy smoke một route khác, hoặc chấp nhận riêng 401 cho riêng route đó.</li>
<li>Tiêu chí 4 đạt, nhưng tài liệu của plugin JCasC không khuyên đưa bí mật qua biến môi trường. Lời giải dùng tệp trong <code>/run/secrets</code>.</li>
</ul>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<h4>Bậc 1 — hướng nghĩ</h4>
<p>Sửa theo thứ tự "nền trước": ảnh và plugin (1–3), rồi cấu hình (4–6), rồi quyền (7), cuối cùng thư viện (8–10). Với mỗi thứ, hỏi: "xoá volume rồi dựng lại thì nó có quay về đúng như vậy không?".</p>
<h4>Bậc 2 — chỉ chỗ</h4>
<ul>
<li>1–3: bộ tệp <code>b52</code>, <code>b53/moi</code> và hai plugin thêm ở bài 5.5 đã có phiên bản cho cả danh sách.</li>
<li>4–6: khối <code>nodes</code> của bài 5.2; <code>projectMatrix</code> và <code>audit-trail</code> của bài 5.5.</li>
<li>7: quyền matrix chỉ <em>cộng</em>. Folder con muốn kín hơn cha thì phải cắt kế thừa.</li>
<li>8: khoá <code>globalUntrustedLibraries</code>; ba công tắc <code>defaultVersion</code>, <code>implicit</code>, <code>allowVersionOverride</code>.</li>
<li>9–10: <code>set -euo pipefail</code>; coi "không phải 2xx" là hỏng; nhớ lượt trước có thể rỗng.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<p>Bảng quyết định cho <code>thong-bao.sh</code> (viết thành <code>case</code> theo kết quả nay):</p>
<table><thead><tr><th>Kết quả nay</th><th>In <code>IM</code> khi</th><th>Còn lại in</th></tr></thead><tbody>
<tr><td>SUCCESS</td><td>lượt trước rỗng hoặc SUCCESS</td><td><code>GUI DA-SUA</code></td></tr>
<tr><td>FAILURE</td><td>lượt trước FAILURE</td><td><code>GUI HONG</code></td></tr>
<tr><td>UNSTABLE</td><td>lượt trước UNSTABLE</td><td><code>GUI TEST-HONG</code></td></tr>
<tr><td>Khác (ví dụ ABORTED)</td><td>luôn luôn</td><td>—</td></tr>
</tbody></table>
<p>Quyền: <code>labflow</code> dùng <code>inheriting()</code>, cho <code>cuong</code> Read/Build/Cancel, cho <code>lan</code> thêm Configure; <code>labflow/prod</code> dùng <code>nonInheriting()</code> và chỉ cho <code>lan</code> Read/Build.</p>

<h3>Đưa lên Jenkins thật của bạn</h3>
<p>Đường đi của một thay đổi, từ giờ trở đi:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Git</span><span class="lz-v">Repo cấu hình: Dockerfile, plugins.txt, compose.yaml, casc/ (cả credentials.yaml), agent/. Cùng với đó: repo thư viện và Jenkinsfile của từng app. Sửa ở đây, qua merge request (yêu cầu gộp) có người review.</span></div><div class="lz-layer"><span class="lz-k">Ảnh controller</span><span class="lz-v">Core và plugin đã ghim được đóng vào ảnh.</span></div><div class="lz-layer"><span class="lz-k">JCasC lúc khởi động</span><span class="lz-v">Đọc YAML, lấy bí mật từ tệp ngoài Git, tạo agent, quyền, folder, thư viện.</span></div><div class="lz-layer"><span class="lz-k">Pipeline của đội</span><span class="lz-v">Gọi <code>@Library</code> đúng bản, chạy trên agent.</span></div><div class="lz-layer"><span class="lz-k">Volume JENKINS_HOME</span><span class="lz-v">Lịch sử build, artifact: KHÔNG dựng lại được từ Git, phải sao lưu riêng.</span></div></div>
<p><strong>Bước A — thư viện.</strong> Chép <code>lib/labflowBao.groovy</code> (xem lời giải, hoặc tự viết: lấy kết quả lượt trước rồi gọi <code>thong-bao.sh</code>) và hai script vào repo thư viện, gắn tag mới:</p>
<pre><code class="language-bash"># Chạy trong jgc-lab/labflow-lib: bản clone repo thư viện của bạn (bài 5.1)
cp ../b56/ban-cua-toi/lib/smoke.sh ../b56/ban-cua-toi/lib/thong-bao.sh resources/org/labflow/
cp ../b56/ban-cua-toi/lib/labflowBao.groovy vars/
git add vars resources
git commit -m "labflowBao: bao khi trang thai doi; smoke chat hon"
git tag -a v1.1.0 -m v1.1.0
git push origin main v1.1.0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đẩy lên GitLab) — trên máy bạn, cần thấy:</strong> trang repo có tag <code>v1.1.0</code> chứa <code>vars/labflowBao.groovy</code>. <strong>Đạt khi:</strong> mở tag trên giao diện thấy đủ hai tệp trong <code>resources/org/labflow/</code>. Nếu repo thư viện riêng tư, thêm <code>credentialsId: "gitlab-read"</code> ngay dưới <code>git:</code> trong khối <code>retriever</code>.</p></div>
<p><strong>Nói rõ: bản lab chỉ in quyết định, chưa gửi tin.</strong> <code>thong-bao.sh</code> in <code>GUI …</code> hoặc <code>IM</code>, và <code>labflowBao</code> để dòng đó trong log build. Không email hay kênh chat nào nhận được gì. Cách gắn bước gửi nằm ở phần lời giải, dưới <code>labflowBao.groovy</code>; làm sau khi bước C đã chạy đúng.</p>
<p><strong>Bước B — controller mới.</strong> Sửa <code>remote</code> trong <code>jenkins.yaml</code> thành repo của bạn, rồi:</p>
<pre><code class="language-bash">cd jgc-lab
docker compose -f b55-lab/compose.yaml down
cp -r b55-lab b56-lab
rm -f b56-lab/casc/folders.yaml b56-lab/casc/audit.yaml b56-lab/casc/jobs.yaml
cp b56/ban-cua-toi/casc/jenkins.yaml b56/ban-cua-toi/casc/jobs.yaml b56-lab/casc/
cp b56/ban-cua-toi/Dockerfile b56/ban-cua-toi/plugins.txt b56-lab/
cp -r lab/agent b56-lab/agent          # mã build agent phải nằm cùng repo cấu hình
# Mở b56-lab/compose.yaml, đổi dòng name: thành  name: jgc-b56  (để có volume mới)
# Cũng trong tệp đó, đổi  build: ../lab/agent  thành  build: ./agent
docker compose -f b56-lab/compose.yaml up -d --build
docker compose -f b56-lab/compose.yaml logs jenkins</code></pre>
<p><strong>Tám tệp bàn giao chưa đủ để dựng lại controller.</strong> <code>jenkins.yaml</code> nhắc tới <code>jgc-agent-key</code> (và <code>gitlab-read</code> nếu thư viện riêng tư) nhưng không khai chúng. Ba thứ dưới đây được thừa hưởng từ bài 5.2 qua lệnh <code>cp -r</code>, và <strong>cũng phải nằm trong repo cấu hình</strong>:</p>
<table><thead><tr><th>Thứ</th><th>Làm gì</th><th>Thiếu nó thì</th></tr></thead><tbody>
<tr><td><code>compose.yaml</code></td><td>Khai controller, agent, volume, gắn tệp bí mật</td><td>Không có lệnh nào dựng được cụm</td></tr>
<tr><td><code>casc/credentials.yaml</code></td><td>Tạo <code>jgc-agent-key</code> và <code>gitlab-read</code>, giá trị đọc từ <code>/run/secrets</code></td><td>Controller không có khoá để nối agent, không có token để đọc repo riêng tư</td></tr>
<tr><td><code>agent/</code> (chép từ <code>lab/agent</code>)</td><td>Dockerfile để build agent</td><td><code>build:</code> trỏ ra ngoài repo, máy khác clone về không build được</td></tr>
</tbody></table>
<p>Còn <code>secrets/</code> và <code>.env</code> thì <strong>không</strong> vào Git. Khi bước B đã chạy được, đưa bản lab vào Git:</p>
<pre><code class="language-bash">cd jgc-lab/b56-lab                     # từ đây b56-lab là repo cấu hình
printf 'secrets/&#92;n.env&#92;n' &gt; .gitignore # bí mật và .env không bao giờ vào Git
git init -b main
git add .gitignore Dockerfile plugins.txt compose.yaml casc agent
git status --short                     # đọc trước khi commit: không được có secrets/ hay .env
git commit -m "ci-config: controller LabFlow dung lai duoc"
git ls-files</code></pre>
<p>Máy soạn thử các lệnh này trên một cây tệp dựng tạm với bí mật giả (không Docker). <code>git ls-files</code> in:</p>
<div class="out">.gitignore
Dockerfile
agent/Dockerfile
casc/credentials.yaml
casc/jenkins.yaml
casc/jobs.yaml
compose.yaml
plugins.txt</div>
<p>Không có <code>secrets/</code> hay <code>.env</code>. Đẩy repo này lên một dự án GitLab riêng tư của bạn. Từ giờ sửa cấu hình trong <code>b56-lab</code>, không sửa ở <code>ban-cua-toi</code> nữa. Trên máy mới, ngoài bản clone bạn phải tự cấp lại <code>secrets/admin_password</code>, <code>secrets/agent_key</code>, <code>secrets/gitlab_token</code>, <code>secrets/lab_password</code> và <code>.env</code> (chứa khoá công khai của <code>agent_key</code>).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và không dùng Docker) — trên máy bạn, cần thấy:</strong> ảnh dựng xong không lỗi phụ thuộc; log không có lỗi Configuration as Code; mở <code>http://localhost:8081</code> bằng cửa sổ ẩn danh bị bắt đăng nhập; agent <code>agent1</code> online; folder <code>labflow</code> và <code>labflow/prod</code> có mặt; đăng nhập <code>minh</code> không thấy <code>labflow</code>. Nếu cài plugin báo thiếu phụ thuộc, ghim thêm đúng plugin được nêu, đừng bỏ <code>--latest=false</code>. <strong>Đạt khi:</strong> đủ các điều trên. Nếu vào thẳng bảng điều khiển không cần đăng nhập: dừng container ngay rồi mới sửa.</p></div>
<p><strong>Bước C — thử thư viện.</strong> Đăng nhập <code>admin</code> (<code>lan</code> không có quyền tạo job), trong folder <code>labflow</code> tạo job kiểu Pipeline và dán nội dung <code>repos/api.Jenkinsfile</code> của bạn. Rồi đăng nhập <code>lan</code> và bấm Build hai lần.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> chưa có app nào ở <code>labflow-thu:3000</code>, nên stage Smoke phải <strong>đỏ</strong> với mã <code>000</code>; lượt một, log phần sau build có dòng <code>GUI HONG</code>; lượt hai có dòng <code>IM</code>. <strong>Đạt khi:</strong> đúng hai dòng đó. Build xanh ở đây nghĩa là <code>smoke.sh</code> cũ vẫn đang được dùng.</p></div>
<p><strong>Bước D — diễn tập mất controller.</strong> Đây là phép thử chứng minh yêu cầu của khách:</p>
<pre><code class="language-bash">cd jgc-lab
# CHỈ với b56-lab: -v xoá volume của dự án jgc-b56, mất sạch job và lịch sử build của nó
docker compose -f b56-lab/compose.yaml down -v
date
docker compose -f b56-lab/compose.yaml up -d
# Khi đăng nhập được và thấy agent online, chạy lại date để biết mất bao lâu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker) — trên máy bạn, cần thấy:</strong> tài khoản, quyền, agent, hai folder và thư viện trở lại mà bạn không bấm cấu hình nào; job Pipeline bạn tạo tay ở bước C <strong>biến mất</strong> cùng lịch sử build. <strong>Đạt khi:</strong> bạn viết được hai danh sách "tự quay về" và "mất luôn", kèm thời gian đo được.</p></div>

<h3>Góc kẻ xấu: bản 10/10 vẫn có cửa hậu</h3>
<p>Tình huống giả định: ai đó có quyền đẩy vào repo cấu hình thêm một tài khoản quản trị tên <code>tam</code>. Muốn vậy phải sửa hai chỗ: tạo tài khoản trong <code>securityRealm.local.users</code> (2 dòng), và cấp <code>Overall/Administer</code> cho nó trong <code>projectMatrix</code> (4 dòng). Chỉ cấp quyền mà không tạo tài khoản thì với local realm đã tắt đăng ký, chưa ai đăng nhập được bằng tên đó. Chương trình dưới (muốn tự chạy thì lưu lời giải ở cuối bài vào <code>b56/loi-giai/</code>) chép lời giải, thêm đúng sáu dòng đó rồi chấm lại. Mật khẩu của <code>tam</code> đọc từ <code>lab_password</code>, nên ai biết mật khẩu lab là vào được với toàn quyền:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chép bản 10/10, lén thêm MỘT tài khoản quản trị, rồi chấm lại.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf cua-hau
cp -R loi-giai cua-hau
node --input-type=module -e '
import fs from "node:fs";
const f = "cua-hau/casc/jenkins.yaml";
const taiKhoan = &#96;        - id: "tam"&#92;n          password: "&#92;&#36;{trim:&#92;&#36;{readFile:/run/secrets/lab_password}}"&#92;n&#96;;
const quyen = &#96;        - user:&#92;n            name: "tam"&#92;n            permissions:&#92;n              - "Overall/Administer"&#92;n&#96;;
const s = fs.readFileSync(f, "utf8")
  .replace("  authorizationStrategy:&#92;n", taiKhoan + "  authorizationStrategy:&#92;n")
  .replace("  nodes:&#92;n", quyen + "  nodes:&#92;n");
fs.writeFileSync(f, s);
'
node cham.mjs cua-hau | tail -n 3
echo "--- diff so với bản đã review"
diff -u loi-giai/casc/jenkins.yaml cua-hau/casc/jenkins.yaml | tail -n +3 || true</code></pre>
<div class="out">ĐẠT   9. smoke.sh đỏ đúng lúc
ĐẠT   10. chỉ báo khi tình hình đổi
Tổng: 10/10
--- diff so với bản đã review
@@ -13,6 +13,8 @@
           password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
         - id: "minh"
           password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
+        - id: "tam"
+          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
   authorizationStrategy:
     projectMatrix:
       entries:
@@ -24,6 +26,10 @@
             name: "authenticated"
             permissions:
               - "Overall/Read"
+        - user:
+            name: "tam"
+            permissions:
+              - "Overall/Administer"
   nodes:
     - permanent:
         name: "agent1"</div>
<p>Vẫn 10/10, vì bộ chấm chỉ hỏi về những người nó biết tên. Sáu dòng thêm trong <code>diff</code> mới là thứ lộ ra. Cách phòng:</p>
<ul>
<li>Repo cấu hình có nhánh bảo vệ, bắt buộc người thứ hai duyệt. Ai gộp được vào đó coi như quản trị Jenkins.</li>
<li>Phép kiểm nên liệt kê <em>mọi</em> người có <code>Overall/Administer</code> và so với danh sách cho phép, thay vì chỉ hỏi vài người (đó là một thử thách thêm).</li>
<li>Tag thư viện dời được nếu không khoá. Bảo vệ tag hoặc ghim SHA (mã định danh commit).</li>
<li>Trên controller chưa vá, kẻ xấu không cần repo của bạn. CVE-2024-23897 (cảnh báo ngày 24/01/2024) cho đọc tệp trên controller qua CLI (giao diện dòng lệnh). Cách sửa là nâng core; xem bài 5.3.</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu có người sửa nóng trên giao diện lúc 2 giờ sáng?</strong> Lần nạp cấu hình sau có thể ghi đè. Quy ước: sửa nóng được, nhưng phải mở merge request đưa thay đổi về Git ngay trong ca đó.</li>
<li><strong>Nếu bản thư viện mới làm đỏ mọi repo?</strong> Repo ghim <code>@v1.1.0</code> không bị ảnh hưởng khi bạn phát hành <code>v1.2.0</code>. Đó là lý do ghim: nâng từng repo, quay lui bằng một dòng.</li>
<li><strong>Nếu kênh chat chết?</strong> Gửi tin hỏng không được làm đổi kết quả build (bài 5.4).</li>
<li><strong>Nếu volume hỏng?</strong> Git trả lại cấu hình, không trả lại lịch sử. Sao lưu <code>JENKINS_HOME</code> và <em>thử phục hồi</em>; sự cố GitLab.com ngày 31/01/2017 cho thấy sao lưu chưa diễn tập có thể không dùng được. Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com không dùng Jenkins: GitHub Actions kiểm mã, deploy bằng script chạy tay <code>deploy-nha.sh</code>. Không có controller nào để dựng lại, không có plugin nào để vá. Một VPS (máy chủ ảo), một người vận hành: dựng Jenkins ở đó là nhận thêm một máy chủ phải chăm. Nhưng hai tiêu chí của lab đã nằm trong dự án: cửa kiểm sau deploy coi 404 là hỏng (sau ngày 02/07/2026), và ngày 18/08/2026 một ảnh backend build xanh, tráo xong thì khởi động lại vô tận, API chết khoảng bảy phút. Bài học giống bước C và D: "xanh" chưa phải "chạy được", phải chạy thử thứ vừa dựng. Jenkins kiểu này đáng dùng khi nhiều đội, nhiều repo cùng một cách build, và công ty hay khách hàng bắt tự host.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Controller được xem như thứ thay được: ảnh có phiên bản, cấu hình trong Git, bí mật ở kho ngoài Git, volume có sao lưu.</li>
<li>Nâng core và plugin theo lịch: đọc advisory, thử trên bản sao, rồi mới lên bản thật; có đường lùi.</li>
<li>Shared library có người sở hữu, có tag, có ghi chú thay đổi. Thư viện trusted rất ít và quyền đẩy vào nó được giữ chặt.</li>
<li>Mỗi đội một folder, quyền cấp cho nhóm lấy từ SSO/LDAP (đăng nhập chung của công ty), không cấp lẻ từng người như lab.</li>
<li>Intern hay được giao: "ghim lại danh sách plugin", "tìm plugin không job nào dùng", "chuyển cấu hình bấm tay vào JCasC", "sửa kênh thông báo đang ồn". Intern thường không có <code>Overall/Administer</code> trên bản thật; làm trên bản lab rồi gửi merge request là đúng cách.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Máy chạy Jenkins hỏng ổ đĩa, em dựng lại thế nào?"</strong><br>Mẫu: dựng ảnh từ Dockerfile và danh sách plugin đã ghim, JCasC nạp cấu hình, bí mật lấy từ nơi lưu riêng, phục hồi <code>JENKINS_HOME</code> từ sao lưu nếu cần lịch sử. Đào sâu: "Cái gì JCasC không trả lại?" — lịch sử build, artifact. Lỗi hay gặp: "em có sao lưu" mà chưa từng thử phục hồi.</p>
<p><strong>2 (intern/fresher). "Shared library trusted khác untrusted thế nào?"</strong><br>Mẫu: trusted chạy ngoài sandbox, gần như toàn quyền trên Jenkins; untrusted chạy trong sandbox như Jenkinsfile. Đào sâu: "Vậy ai được đẩy vào thư viện trusted?" — chỉ người được tin như quản trị. Lỗi hay gặp: nghĩ trusted nghĩa là "đã được kiểm an toàn".</p>
<p><strong>3 (1–2 năm). "Có cảnh báo bảo mật cho một plugin, em làm gì?"</strong><br>Mẫu: xem mình có cài không và bản nào, điều kiện khai thác, bản sửa; thử trên bản sao; nâng, khởi động lại, kiểm phiên bản; nếu chưa có bản sửa thì cân nhắc gỡ. Đào sâu: "Sửa <code>plugins.txt</code> rồi mà bản cũ vẫn chạy?" — volume đã có plugin cũ; xem bài 5.3. Lỗi hay gặp: bấm "nâng tất cả" thẳng trên bản thật.</p>
<p><strong>4 (3+ năm). "Mười đội dùng chung Jenkins, em tổ chức thế nào để một đội không làm hại đội khác?"</strong><br>Mẫu: folder và quyền theo đội, credential theo folder, agent riêng cho production, thư viện dùng chung có phiên bản, cân nhắc nhiều controller khi mức tin cậy khác nhau. Đào sâu: "Folder có tách được máy không?" — không; tách máy phải bằng agent. Lỗi hay gặp: coi phân quyền giao diện là đủ, quên build chạy mã tuỳ ý.</p>

<h3>🛠 Mốc dự án 5: shared library + JCasC cho đề tài của bạn</h3>
<p>Áp vào đề tài bạn đăng ký ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>, tiếp trên pipeline không lọt bí mật của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">mốc 4</a>.</p>
<ol>
<li>Repo <code>ci-config</code>: <code>Dockerfile</code>, <code>plugins.txt</code> (mỗi dòng kèm chú thích lý do), <code>compose.yaml</code>, <code>casc/</code> (gồm cả <code>credentials.yaml</code>), thư mục build agent (<code>agent/</code>, và <code>compose.yaml</code> trỏ vào nó), <code>.gitignore</code> chặn <code>secrets/</code> và <code>.env</code>. Tạo repo và commit bằng đúng các lệnh <code>git init</code> ở bước B, chạy trong thư mục cấu hình của đề tài.</li>
<li>Repo thư viện có ít nhất một bước dùng chung và một script chạy thử được ngoài Jenkins; gắn tag; <code>Jenkinsfile</code> của đề tài ghim tag đó.</li>
<li>Một folder cho đội, một folder production kín hơn.</li>
<li><code>docs/dung-lai.md</code>: lệnh dựng lại, những thứ phải có sẵn ngoài Git, những thứ sẽ mất.</li>
<li>Diễn tập một lần như bước D và ghi thời gian.</li>
</ol>
<table><thead><tr><th>Đề tài</th><th>Bước dùng chung nên viết</th><th>Ai ở folder production</th></tr></thead><tbody>
<tr><td>LabFlow (API, web, IoT)</td><td>Smoke các route đọc, báo khi đổi trạng thái</td><td>Trưởng nhóm</td></tr>
<tr><td>API đồ án SDN302</td><td>Chạy test Node và gom báo cáo</td><td>Một người giữ deploy</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Build và test Maven theo một cách</td><td>Người phụ trách phát hành</td></tr>
<tr><td>Web Next.js</td><td>Tính tag ảnh từ SHA commit</td><td>Người phụ trách hạ tầng</td></tr>
<tr><td>App React Native (MMA301)</td><td>Lint, typecheck, test dùng chung</td><td>Người giữ khoá ký bản thử</td></tr>
<tr><td>Đề tài tự chọn</td><td>Đoạn bạn đang chép giữa hai repo</td><td>Người chịu trách nhiệm khi hỏng</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Đạt khi:</strong> nộp link hai repo và commit; sau <code>down -v</code> rồi <code>up -d</code>, một người chỉ đọc <code>docs/dung-lai.md</code> thấy lại đủ tài khoản, agent, folder, thư viện; <code>git grep</code> trong repo cấu hình không ra mật khẩu nào; một tài khoản đội khác không thấy folder của bạn.</p></div>
<p>Muốn đổi hoặc đăng ký lại đề tài dự án cuối khoá thì ghi vào đầu <code>docs/dung-lai.md</code> kèm lý do.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm tiêu chí 11: mọi mục có <code>Overall/Administer</code> phải nằm trong danh sách cho phép. Chạy lại trên bản cửa hậu, nó phải hỏng.</li>
<li>Thêm vào <code>ci-config</code> một Jenkinsfile chạy <code>cham.mjs</code> và shellcheck cho mỗi merge request: pipeline kiểm cấu hình của chính Jenkins.</li>
<li>Viết test cho <code>labflowBao.groovy</code> bằng JenkinsPipelineUnit như bài 5.1.</li>
<li>Liệt kê phần nào của lab sẽ do GitLab lo hộ nếu chuyển sang GitLab.com, và phần nào vẫn là của bạn. Đối chiếu lại khi học chương 6–8.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>Dockerfile</code> và <code>plugins.txt</code>. Phiên bản đọc ngày 08/12/2026; khi bạn làm, hãy xem trang advisory và lấy bản đã vá mới hơn nếu có.</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
script-security:1436.1438.v3dc5ef7d16f2
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.va_250881b_08cd
matrix-auth:3.3
cloudbees-folder:6.1107.v31f8955765c8
audit-trail:472.vb_51e5934ec50</code></pre>
<p><code>casc/jenkins.yaml</code> và <code>casc/jobs.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - sua trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "cuong"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
        - id: "minh"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lab_password}}"
  authorizationStrategy:
    projectMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false
unclassified:
  location:
    url: "http://localhost:8081/"
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5
  globalUntrustedLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "v1.1.0"
        implicit: false
        allowVersionOverride: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://gitlab.com/ten-cua-ban/labflow-lib.git"</code></pre>
<pre><code class="language-yaml">jobs:
  - script: |
      folder('labflow') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('cuong'); permissions(['Job/Read', 'Job/Build', 'Job/Cancel']) }
              user { name('lan'); permissions(['Job/Read', 'Job/Build', 'Job/Cancel', 'Job/Configure']) }
            }
          }
        }
      }
      folder('labflow/prod') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { nonInheriting() }
            entries {
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }</code></pre>
<p>Hai script thư viện:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: smoke.sh &lt;base-url&gt; &lt;route&gt;...
set -euo pipefail
goc="&#36;{1:?thieu base URL}"
shift
if [ "$#" -eq 0 ]; then
  echo "thieu route" &gt;&amp;2
  exit 2
fi
hong=0
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r" || true)"
  case "$ma" in
    2??) echo "OK   $r -&gt; $ma" ;;
    *)
      echo "HONG $r -&gt; $ma"
      hong=1
      ;;
  esac
done
exit "$hong"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: thong-bao.sh &lt;kết-quả-trước&gt; &lt;kết-quả-nay&gt;
# In đúng một dòng: "GUI &lt;loại&gt;" hoặc "IM"
set -euo pipefail
truoc="&#36;{1-}"
nay="&#36;{2:?thieu ket qua}"
case "$nay" in
  SUCCESS)
    if [ -n "$truoc" ] &amp;&amp; [ "$truoc" != SUCCESS ]; then echo "GUI DA-SUA"; else echo "IM"; fi
    ;;
  FAILURE)
    if [ "$truoc" = FAILURE ]; then echo "IM"; else echo "GUI HONG"; fi
    ;;
  UNSTABLE)
    if [ "$truoc" = UNSTABLE ]; then echo "IM"; else echo "GUI TEST-HONG"; fi
    ;;
  *) echo "IM" ;;
esac</code></pre>
<p>Bước dùng chung và Jenkinsfile. Đoạn Groovy và Jenkinsfile không chạy trong bài (máy soạn không có Jenkins hay Groovy); logic quyết định đã chạy ở <code>thong-bao.sh</code>. Lưu tệp Groovy vào <code>ban-cua-toi/lib/</code> trước bước A.</p>
<pre><code class="language-text">// vars/labflowBao.groovy — báo khi trạng thái đổi
def call() {
  // lùi qua các lượt bị huỷ hoặc đang chạy dở
  def truoc = currentBuild.previousBuild
  while (truoc != null &amp;&amp; !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
    truoc = truoc.previousBuild
  }
  writeFile(file: '.labflow-bao.sh', text: libraryResource('org/labflow/thong-bao.sh'))
  withEnv(["KQ_TRUOC=&#36;{truoc?.result ?: ''}", "KQ_NAY=&#36;{currentBuild.currentResult}"]) {
    sh 'bash .labflow-bao.sh "$KQ_TRUOC" "$KQ_NAY"'
  }
}</code></pre>
<h4>Gắn bước gửi tin (làm thêm)</h4>
<p>Nhắc lại: lời giải trên <strong>chỉ in quyết định, chưa gửi tin</strong>. Muốn gửi thật, chỉ gửi khi dòng quyết định bắt đầu bằng <code>GUI</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lấy quyết định</span><span class="lz-d"><code>returnStdout: true</code> đưa dòng script in ra vào một biến; <code>echo</code> để log vẫn thấy.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Lọc</span><span class="lz-d"><code>IM</code> thì dừng. <code>GUI HONG</code> thì đi tiếp với loại <code>HONG</code>.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Lấy URL webhook</span><span class="lz-d">Từ credential <code>webhook-chat</code> qua <code>withCredentials</code>, không viết vào mã.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Gửi, hỏng cũng không sao</span><span class="lz-d"><code>catchError</code> với <code>buildResult: 'SUCCESS'</code> không làm kết quả xấu đi: build đang đỏ vẫn đỏ, đang xanh vẫn xanh.</span></div></div>
<pre><code class="language-text">// vars/labflowBao.groovy — bản có gửi tin
def call() {
  // lùi qua các lượt bị huỷ hoặc đang chạy dở
  def truoc = currentBuild.previousBuild
  while (truoc != null &amp;&amp; !(truoc.result in ['SUCCESS', 'UNSTABLE', 'FAILURE'])) {
    truoc = truoc.previousBuild
  }
  writeFile(file: '.labflow-bao.sh', text: libraryResource('org/labflow/thong-bao.sh'))
  def quyetDinh = ''
  withEnv(["KQ_TRUOC=&#36;{truoc?.result ?: ''}", "KQ_NAY=&#36;{currentBuild.currentResult}"]) {
    quyetDinh = sh(script: 'bash .labflow-bao.sh "$KQ_TRUOC" "$KQ_NAY"', returnStdout: true).trim()
  }
  echo quyetDinh
  if (quyetDinh.startsWith('GUI ')) {
    // gửi hỏng chỉ để lại cảnh báo, kết quả build giữ nguyên
    catchError(buildResult: 'SUCCESS', stageResult: 'SUCCESS', catchInterruptions: false) {
      withCredentials([string(credentialsId: 'webhook-chat', variable: 'WEBHOOK_URL')]) {
        withEnv(["LOAI=&#36;{quyetDinh.substring(4)}"]) {
          sh '''
            printf '{"text":"[%s] %s #%s %s"}' "$LOAI" "$JOB_NAME" "$BUILD_NUMBER" "$BUILD_URL" |
              curl -fsS --max-time 5 -H 'content-type: application/json' --data @- "$WEBHOOK_URL" &gt;/dev/null
          '''
        }
      }
    }
  }
}</code></pre>
<p>Đoạn Groovy này chưa chạy trên Jenkins. Máy soạn chỉ thử riêng lệnh <code>printf … | curl</code> với một máy nghe cục bộ (nhận được JSON) và với cổng không ai nghe (mã thoát 7, chính là lỗi mà <code>catchError</code> giữ lại). Lệnh này không thoát ký tự đặc biệt trong tên job; bản làm việc đó đầy đủ là script ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a>.</p>
<p>URL webhook cũng phải dựng lại được. Khai credential trong repo cấu hình, giá trị vẫn ở ngoài Git:</p>
<pre><code class="language-yaml"># casc/credentials.yaml: thêm vào cùng danh sách với jgc-agent-key
          - string:
              scope: GLOBAL
              id: "webhook-chat"
              secret: "&#36;{trim:&#36;{readFile:/run/secrets/webhook_url}}"</code></pre>
<p>Trong <code>compose.yaml</code>, thêm <code>webhook_url</code> vào danh sách <code>secrets</code> của dịch vụ <code>jenkins</code> và vào khối <code>secrets</code> cuối tệp (<code>file: ./secrets/webhook_url</code>), giống cách <code>lab_password</code> đang được khai. <code>scope: GLOBAL</code> nghĩa là job nào trên controller cũng dùng được; trên bản thật hãy đặt credential ở folder của đội. Phát hành thư viện bằng tag mới <code>v1.2.0</code> (đừng dời <code>v1.1.0</code>), rồi đổi <code>@Library</code> của repo muốn nhận tin.</p>
<h4>Jenkinsfile của lời giải</h4>
<pre><code class="language-text">@Library('labflow-lib@v1.1.0') _
pipeline {
  agent { label 'linux' }
  stages {
    stage('Smoke') {
      steps {
        labflowSmoke baseUrl: 'http://labflow-thu:3000', routes: ['/health', '/api/phong']
      }
    }
  }
  post {
    always { labflowBao() }
  }
}</code></pre>
<p>Kết quả chấm và hiện trạng sau khi sửa, ở máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — đọc tệp, tính quyền, chạy 2 script của bạn
thư mục: loi-giai
ĐẠT   1. ảnh và plugin dựng lại được
ĐẠT   2. không dính cảnh báo đã biết
ĐẠT   3. đủ plugin cần, không thừa
ĐẠT   4. YAML không chứa bí mật
ĐẠT   5. build chạy trên agent
ĐẠT   6. đăng nhập, quyền chung, nhật ký
ĐẠT   7. quyền theo folder đúng 9 kỳ vọng
ĐẠT   8. shared library: phạm vi và phiên bản
ĐẠT   9. smoke.sh đỏ đúng lúc
ĐẠT   10. chỉ báo khi tình hình đổi
Tổng: 10/10</div>
<div class="out">== 1. smoke.sh gặp bản dựng cũ (route /api/phong trả 404)
OK   /health -&gt; 200
HONG /api/phong -&gt; 404
mã thoát: 1
== 2. smoke.sh khi app không chạy
HONG /health -&gt; 000
mã thoát: 1
== 3. thong-bao.sh trên 10 lượt build (lịch sử giả định)
số tin nhắn: 4/10
== 4. controller đang được khai thế nào
numExecutors: 0
allowsSignup: false
phân quyền: projectMatrix
thư viện labflow-lib: globalUntrustedLibraries, bản mặc định v1.1.0</div>
<p>Từ 10 tin xuống 4 trên cùng lịch sử (đếm theo quyết định của script; bản lab chưa gửi tin nào đi đâu): một tin hỏng, một tin sửa xong, một tin test hỏng, một tin sửa xong.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Làm sau khi bạn đã có bản 10/10. Mỗi bước làm trên một bản sao <em>mới</em> của bản đó (<code>rm -rf thu &amp;&amp; cp -R ban-cua-toi thu</code>, chạy trong <code>b56</code>; thiếu <code>rm -rf thu</code> thì từ lần hai <code>cp</code> chép lồng vào <code>thu/ban-cua-toi</code> và bạn chấm lại bản cũ), đoán trước tiêu chí nào hỏng rồi mới chấm.</p><ol>
<li>Trong <code>jobs.yaml</code>, đổi <code>nonInheriting()</code> thành <code>inheriting()</code>.</li>
<li>Xoá dòng <code>script-security</code> khỏi <code>plugins.txt</code>.</li>
<li>Bỏ <code>@v1.1.0</code> trong <code>api.Jenkinsfile</code>.</li>
<li>Sửa <code>thong-bao.sh</code> để UNSTABLE lần nào cũng gửi.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đoán đúng và giải thích được từng dòng hỏng. Máy soạn thử bốn bước trên lời giải, chỉ giữ dòng hỏng và tổng:</p></div>
<div class="out">== A. folder prod đổi sang inheriting()
HỎNG  7. quyền theo folder đúng 9 kỳ vọng
        - cuong không được Job/Build ở labflow/prod
        - lan không được Job/Configure ở labflow/prod
Tổng: 9/10
== B. bỏ dòng script-security
HỎNG  2. không dính cảnh báo đã biết
        - script-security chưa ghim bản đã vá
HỎNG  3. đủ plugin cần, không thừa
        - thiếu: script-security
Tổng: 8/10
== C. api.Jenkinsfile bỏ @v1.1.0
HỎNG  8. shared library: phạm vi và phiên bản
        - api.Jenkinsfile không ghim
Tổng: 9/10
== D. UNSTABLE lần nào cũng gửi
HỎNG  10. chỉ báo khi tình hình đổi
        - sai 1/10 cặp trạng thái
Tổng: 9/10</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Configuration as Code (cấu hình dưới dạng mã)</span><span class="v">Cấu hình Jenkins viết thành YAML nằm trong Git.</span></div>
<div class="kv"><span class="k">Untrusted library (thư viện không được tin tuyệt đối)</span><span class="v">Thư viện dùng chung chạy trong sandbox.</span></div>
<div class="kv"><span class="k">Pin (ghim phiên bản)</span><span class="v">Ghi rõ bản sẽ dùng, không để trôi theo bản mới nhất.</span></div>
<div class="kv"><span class="k">Advisory (cảnh báo bảo mật)</span><span class="v">Thông báo chính thức: lỗi gì, bản nào dính, bản nào sửa.</span></div>
<div class="kv"><span class="k">Smoke test (kiểm khói)</span><span class="v">Phép thử ngắn xem thứ vừa dựng có sống không.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập phục hồi)</span><span class="v">Cố tình xoá rồi dựng lại để biết quy trình có thật sự chạy.</span></div>
<div class="kv"><span class="k">Backdoor (cửa hậu)</span><span class="v">Lối vào lén được cài để quay lại mà không ai biết.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>"Dựng lại được" nghĩa là ảnh, plugin, cấu hình đều ghim và nằm trong Git; lịch sử build thì phải sao lưu riêng.</li>
<li>Ghim một bản đang có lỗi chỉ làm lỗ hổng được dựng lại đều đặn; ghim phải đi cùng đọc advisory.</li>
<li>Quyền matrix chỉ cộng, nên folder production cần cắt kế thừa.</li>
<li>Script quyết định xanh đỏ phải được thử bằng đầu vào xấu; shellcheck không kiểm hành vi.</li>
<li>Bộ chấm 10/10 vẫn để lọt một quản trị lạ; người review diff mới thấy.</li>
<li>Chỉ tin quy trình sau khi đã xoá thật trên lab và dựng lại.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Extending with Shared Libraries</span><span class="lc-sub">Cấu trúc thư viện, phiên bản, trusted và untrusted.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code plugin</span><span class="lc-sub">Khoá YAML, nguồn bí mật và cách kiểm cấu hình.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Plugins</span><span class="lc-sub">Cài, tắt và gỡ plugin.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisories</span><span class="lc-sub">Đọc trang này trước khi tin bất kỳ danh sách phiên bản nào, kể cả trong lab.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/matrix-auth/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Matrix Authorization Strategy plugin</span><span class="lc-sub">Phân quyền theo dự án và các kiểu kế thừa.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of 31 January 2017</span><span class="lc-sub">Vì sao sao lưu chưa diễn tập thì chưa dựa vào được.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.7 — Chapter 5 quiz|||5.7 — Kiểm tra Chương 5",
      slug: "jgc-5-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về Jenkins ở quy mô đội: ghim shared library và quyền trusted, JCasC strict và dựng lại controller, plugin trong volume, thông báo fixed, quyền matrix và Replay.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz 5.7 · Jenkins at team scale</span>
<h2>When one Jenkins serves many teams, a small change in a shared place reaches everyone</h2>
<p class="lead">Eight situations from Chapter 5, in lesson order. An intern can meet them in the first week: a green build that stopped testing something, a configuration file that will not load, a removed plugin that is still there, a colleague who can see another team's jobs.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what <code>vars</code>, <code>src</code> and <code>resources</code> hold, which version <code>@Library</code> loads, and what separates a trusted library from an untrusted one (the untrusted one runs inside the sandbox, a fence around dangerous calls).</li>
<li>I can explain what JCasC (Jenkins Configuration as Code: settings written as YAML) does with <code>&#36;{…}</code>, and what a rebuild from Git does and does not bring back.</li>
<li>I can read a security advisory (official vulnerability notice) and say why a plugin installed in the volume survives a new image.</li>
<li>I can say which previous build <code>changed</code> and <code>fixed</code> compare with, and how Replay (run again with edited code) differs from Restart from Stage.</li>
<li>I can read a permission matrix (a table of who may do what), including folder inheritance and the permissions that come along with another one.</li>
<li>I can list what I would check before calling a Jenkins "rebuildable": pinned versions, no secrets in Git, no builds on the controller (the coordinating server), a real delete-and-rebuild drill.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Share the pipeline</span><span class="lz-d">One handbook for many repositories; pin the version. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">Lesson 5.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Configure by file</span><span class="lz-d">The controller can be rebuilt; its build history cannot. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">Lesson 5.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Keep plugins few and patched</span><span class="lz-d">Plugin code runs inside the controller. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">Lesson 5.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Notify on change, re-run safely</span><span class="lz-d">Know which previous build and which code are used. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">Lesson 5.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Give each person their part</span><span class="lz-d">Identity, permissions per folder, audit trail (a record of who did what). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">Lesson 5.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Delete it on the lab and rebuild it from Git. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-6-lab">Lab 5</a>.</span></div>
</div>
<p>One picture to keep in mind while answering. Think of a taxi company: one handbook, one office floor plan, one set of keys. For each situation, ask which layer changed and who else stands on it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">People</span><span class="lz-v">Who can log in, see, run, configure, replay?</span></div>
<div class="lz-layer"><span class="lz-k">Shared code</span><span class="lz-v">Which library version runs, and with how much power?</span></div>
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Which configuration and plugins are declared, and which are really loaded?</span></div>
<div class="lz-layer"><span class="lz-k">Disk (JENKINS_HOME)</span><span class="lz-v">What lives only here and needs a backup?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I changed the file in Git, so the running Jenkins is what the file says".</strong> This is the idea most likely to cost points here. A file states what you intend. The volume may keep an old plugin, a load may be aborted so the old settings remain, someone may have clicked a change on the screen, and a job may still follow a moving branch of the library. For each situation, ask how you would check what is really running.</p></div>
<p>Questions often used on interns: "what is a shared library and why pin it?", "if the controller dies, how do you get it back?", "how do you stop team A seeing team B's jobs?". Practise each answer aloud in two parts: what happens, then why.</p>
<p>cuongthai.com has no Jenkins: GitHub Actions only runs lint and type checks, images are built on a home machine and deployment is a script started by hand. With one person and one VPS (a rented virtual server), a script in the repository is usually enough. A shared library, JCasC and a permission matrix are worth their upkeep when several repositories and several people share one Jenkins, or a customer requires it. One habit applies today: write down what exists only on the server's disk.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Extending with Shared Libraries</span><span class="lc-sub">After the quiz, reread the parts on trusted libraries and on library versions.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisories</span><span class="lc-sub">Open the newest one and say whether a Jenkins you know would be affected.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra 5.7 · Jenkins ở quy mô đội</span>
<h2>Khi một Jenkins phục vụ nhiều đội, một thay đổi nhỏ ở chỗ dùng chung sẽ chạm tới tất cả</h2>
<p class="lead">Tám tình huống của Chương 5, theo thứ tự bài. Intern (thực tập sinh) có thể gặp ngay tuần đầu: build xanh mà đã thôi kiểm một thứ, tệp cấu hình không nạp được, plugin (phần mở rộng) đã xoá mà vẫn còn, đồng nghiệp nhìn thấy job (công việc CI) của đội khác.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được <code>vars</code>, <code>src</code>, <code>resources</code> chứa gì, <code>@Library</code> lấy phiên bản nào, và thư viện trusted (tin cậy) khác untrusted ra sao (loại sau chạy trong sandbox, tức hàng rào chặn lời gọi nguy hiểm).</li>
<li>Tôi giải thích được JCasC (Jenkins Configuration as Code: cấu hình viết thành tệp YAML) làm gì với <code>&#36;{…}</code>, và dựng lại từ Git thì thứ gì quay về, thứ gì không.</li>
<li>Tôi đọc được một security advisory (thông báo lỗ hổng chính thức) và nói được vì sao plugin đã nằm trong volume (ổ dữ liệu) vẫn sống sau khi đổi ảnh.</li>
<li>Tôi nói được <code>changed</code>, <code>fixed</code> so với lượt build trước nào, và Replay (chạy lại với mã đã sửa) khác Restart from Stage (chạy lại từ một stage) ra sao.</li>
<li>Tôi đọc được bảng quyền matrix (bảng ai được làm gì), kể cả việc folder (thư mục job) kế thừa và quyền nào kéo theo quyền nào.</li>
<li>Tôi kể được những gì phải kiểm trước khi dám gọi một Jenkins là "dựng lại được": phiên bản đã ghim, không bí mật trong Git, controller (máy điều phối) không nhận build, đã diễn tập xoá rồi dựng lại.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Dùng chung pipeline</span><span class="lz-d">Một sổ tay cho nhiều repo; ghim phiên bản. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">Bài 5.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Cấu hình bằng tệp</span><span class="lz-d">Controller dựng lại được; lịch sử build thì không. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">Bài 5.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Plugin ít và được vá</span><span class="lz-d">Mã plugin chạy ngay trong controller. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">Bài 5.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Báo khi đổi, chạy lại an toàn</span><span class="lz-d">Biết đang so với lượt nào, chạy mã nào. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">Bài 5.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Ai làm phần nấy</span><span class="lz-d">Danh tính, quyền theo folder, audit trail (sổ ghi ai làm gì). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">Bài 5.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Xoá thật trên lab rồi dựng lại từ Git. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-6-lab">Lab 5</a>.</span></div>
</div>
<p>Một hình để giữ trong đầu khi làm bài. Hãy nghĩ tới một hãng taxi: một sổ tay quy trình, một bản vẽ văn phòng, một chùm chìa khoá. Với mỗi tình huống, hỏi: tầng nào vừa đổi, và còn ai đang đứng trên tầng đó.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Con người</span><span class="lz-v">Ai đăng nhập, thấy, chạy, cấu hình, replay được?</span></div>
<div class="lz-layer"><span class="lz-k">Mã dùng chung</span><span class="lz-v">Bản thư viện nào đang chạy, và với quyền lớn tới đâu?</span></div>
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Cấu hình và plugin được khai là gì, còn thứ thật sự được nạp là gì?</span></div>
<div class="lz-layer"><span class="lz-k">Đĩa (JENKINS_HOME)</span><span class="lz-v">Thứ gì chỉ nằm ở đây nên phải sao lưu?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "em đã sửa tệp trong Git, vậy Jenkins đang chạy đúng như tệp ghi".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Tệp chỉ nói điều bạn muốn. Volume có thể còn giữ plugin cũ, một lần nạp có thể bị huỷ nên cấu hình cũ vẫn chạy, ai đó có thể đã bấm sửa trên giao diện, và một job vẫn có thể đang đi theo nhánh trôi của thư viện. Với mỗi tình huống, hãy hỏi: kiểm cách nào để biết thứ gì đang chạy thật.</p></div>
<p>Câu hay dùng để hỏi intern: "shared library (thư viện pipeline dùng chung) là gì, ghim phiên bản để làm gì?", "controller chết thì em lấy lại bằng cách nào?", "làm sao để đội A không thấy job của đội B?". Hãy tập trả lời thành tiếng mỗi câu trong hai ý: chuyện gì xảy ra, rồi vì sao.</p>
<p>cuongthai.com không có Jenkins: GitHub Actions chỉ chạy lint/typecheck (soát lỗi viết mã và kiểu), ảnh build ở máy nhà, deploy (đưa bản mới lên chạy) bằng script bấm tay. Với một người và một VPS (máy chủ ảo thuê), một script nằm trong repo thường là đủ. Shared library, JCasC và bảng quyền matrix đáng công nuôi khi nhiều repo, nhiều người dùng chung một Jenkins, hoặc khách hàng yêu cầu. Một thói quen áp dụng được ngay: ghi ra thứ gì chỉ nằm trên đĩa của máy chủ.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Extending with Shared Libraries</span><span class="lc-sub">Làm xong thì đọc lại phần thư viện trusted và phần phiên bản thư viện.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisories</span><span class="lc-sub">Mở thông báo mới nhất và thử trả lời: một Jenkins bạn biết có dính không.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A Jenkinsfile has @Library('labflow-lib') _ with no version, and the default version is main. It calls labflowSmoke routes: ['/health','/api/rooms']. On main, someone renamed the parameter to paths; the step ignores unknown keys and defaults to ['/health']. What happens on the next build?|||Một Jenkinsfile ghi @Library('labflow-lib') _ không kèm phiên bản, bản mặc định là main. Nó gọi labflowSmoke routes: ['/health','/api/rooms']. Trên main, có người đổi tham số thành paths; bước này lờ khoá lạ và mặc định ['/health']. Build kế tiếp ra sao?",
            "options": [
              "It turns red, because Jenkins rejects a parameter name the step lacks|||Đỏ, vì Jenkins từ chối tên tham số mà bước đó không có",
              "It stays the same, because a job keeps the version of its first build|||Không đổi, vì job giữ phiên bản của lượt build đầu tiên",
              "It stays green but only checks /health; pin a version, reject unknown keys|||Xanh nhưng chỉ kiểm /health; cần ghim bản và chặn khoá lạ",
              "It stops before the first stage until an admin approves the new library code|||Dừng trước stage đầu cho tới khi admin duyệt mã thư viện mới"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The call is just a Map: nothing checks its keys unless the step does. So routes is ignored, the default is used and /api/rooms is silently no longer tested. Expecting a red build is the tempting answer, but a Map argument has no declared parameter names. Pinning a protected tag or a commit SHA stops the surprise; rejecting unknown keys makes it loud.|||Lời gọi chỉ là một Map (bảng khoá và giá trị): không gì kiểm tên khoá nếu chính bước đó không kiểm. Vậy routes bị bỏ qua, mặc định được dùng và /api/rooms âm thầm không còn được thử. Chờ build đỏ là phương án dễ chọn, nhưng tham số kiểu Map không khai tên nào cả. Ghim tag được bảo vệ hoặc commit SHA (mã băm của commit) để hết bất ngờ; chặn khoá lạ để lỗi kêu to."
          },
          {
            "question": "The JCasC file declares company-ci under unclassified.globalLibraries. Every developer may push to its main branch, which is the default version. A reviewer asks what the real risk is. Which answer is right?|||Tệp JCasC khai company-ci dưới unclassified.globalLibraries. Lập trình viên nào cũng đẩy được vào nhánh main của nó, mà main là bản mặc định. Người review hỏi rủi ro thật là gì. Trả lời nào đúng?",
            "options": [
              "A push can run unsandboxed code in Jenkins; restrict pushes or make it untrusted|||Đẩy mã là chạy được ngoài sandbox; siết quyền đẩy hoặc để untrusted",
              "Little risk, because the sandbox restricts all code that a shared library brings|||Ít rủi ro, vì sandbox giới hạn mọi mã do shared library mang vào",
              "Only unstable builds, which a longer timeout on every pipeline would absorb|||Chỉ là build chập chờn, tăng timeout ở mọi pipeline là đỡ được",
              "Risk only for jobs on the controller, so moving builds to agents removes it|||Chỉ rủi ro cho job trên controller, chuyển build sang agent là hết"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "globalLibraries means trusted: the code runs outside the sandbox (the fence that blocks dangerous calls), so whoever can push there can act almost like a Jenkins administrator. Moving builds to agents is the tempting answer and is good practice, but the library's Groovy is still executed by the controller. Use globalUntrustedLibraries, or protect the branch and tags and keep very few pushers.|||globalLibraries nghĩa là trusted (tin cậy): mã chạy ngoài sandbox (hàng rào chặn lời gọi nguy hiểm), nên ai đẩy được vào đó gần như có quyền quản trị Jenkins. Chuyển build sang agent là phương án hấp dẫn và vốn là việc nên làm, nhưng mã Groovy của thư viện vẫn do controller (máy điều phối) thực thi. Hãy dùng globalUntrustedLibraries, hoặc bảo vệ nhánh, tag và chỉ cho rất ít người đẩy."
          },
          {
            "question": "A JCasC jobs: script contains echo ${BUILD_NUMBER}, meant to be filled in when the job runs. CASC_STRICT_SECRET_RESOLUTION=true and no such variable exists at load time. What happens, and what is the fix?|||Script trong khối jobs: của JCasC có echo ${BUILD_NUMBER}, định để điền lúc job chạy. CASC_STRICT_SECRET_RESOLUTION=true và lúc nạp không có biến đó. Chuyện gì xảy ra, sửa thế nào?",
            "options": [
              "It loads, and Jenkins fills in the number later when the job runs; no change|||Nạp bình thường, số được điền sau lúc job chạy; không cần sửa",
              "It loads with an empty string there; set the strict flag to false to cure it|||Nạp được, chỗ đó thành rỗng; đặt cờ strict thành false là khỏi",
              "It loads, but the line is masked as **** because it looks like a secret|||Nạp được, nhưng dòng đó bị che thành **** vì giống một bí mật",
              "The load is aborted; write ^${BUILD_NUMBER} so JCasC leaves the text alone|||Lần nạp bị huỷ; viết ^${BUILD_NUMBER} để JCasC để yên chữ đó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "JCasC substitutes ${…} in every value, not only in secrets, and it does so while loading. In strict mode an unresolved variable without a default cancels the load. The ^ prefix keeps the text literally. Turning strict mode off is the tempting shortcut, but then the value silently becomes an empty string, here and for any mistyped secret.|||JCasC thay ${…} ở mọi giá trị, không riêng bí mật, và thay ngay lúc nạp. Ở chế độ strict (nghiêm ngặt), biến không phân giải được mà không có mặc định sẽ huỷ lần nạp. Tiền tố ^ giữ nguyên chữ. Tắt strict là đường tắt dễ bị chọn, nhưng khi đó giá trị lặng lẽ thành chuỗi rỗng, ở đây và ở mọi bí mật gõ nhầm tên."
          },
          {
            "question": "The controller's volume is lost. Git has the Dockerfile, plugins.txt, the JCasC YAML and the seed job scripts; the secret files are safe elsewhere; JENKINS_HOME was never backed up. After rebuilding and running the seed job, what is still missing?|||Volume (ổ dữ liệu) của controller bị mất. Git có Dockerfile, plugins.txt, YAML JCasC và script của seed job; tệp bí mật còn nguyên ở nơi khác; JENKINS_HOME chưa từng được sao lưu. Dựng lại và chạy seed job xong, còn thiếu gì?",
            "options": [
              "The permission matrix, which can only be ticked again on the web interface|||Bảng quyền, vì chỉ có thể tích lại bằng tay trên giao diện web",
              "The build history, build numbers and archived artifacts of the old jobs|||Lịch sử build, số build và artifact đã lưu của các job cũ",
              "The job definitions, because JCasC and Job DSL cannot create any job|||Định nghĩa job, vì JCasC và Job DSL không tạo được job nào",
              "The pinned plugin versions, since the controller always installs the latest|||Phiên bản plugin đã ghim, vì controller luôn cài bản mới nhất"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Configuration and job definitions come back from code. What the builds produced lived only in JENKINS_HOME, so without a backup it is gone. The permission matrix is the tempting choice, but it can be declared in JCasC (authorizationStrategy). Rebuilding from code does not replace a backup.|||Cấu hình và định nghĩa job quay về từ mã. Thứ do các lượt build tạo ra chỉ nằm trong JENKINS_HOME, nên không sao lưu thì mất. Bảng quyền là phương án dễ chọn, nhưng nó khai được trong JCasC (authorizationStrategy). Dựng lại từ mã không thay cho sao lưu."
          },
          {
            "question": "An advisory says plugin assembla has no fix. You delete it from plugins.txt, rebuild the image and restart the controller with the same volume. The plugin is still loaded. Why, and what do you do?|||Một advisory (thông báo bảo mật) nói plugin assembla chưa có bản sửa. Bạn xoá nó khỏi plugins.txt, build lại ảnh, khởi động controller với đúng volume cũ. Plugin vẫn được nạp. Vì sao, làm gì?",
            "options": [
              "The image only adds or upgrades in the volume; uninstall it there and restart|||Ảnh chỉ chép thêm hoặc nâng vào volume; gỡ nó ở đó rồi khởi động lại",
              "The image cache is stale; build with no cache and the volume will be cleaned|||Cache ảnh đã cũ; build không dùng cache thì volume sẽ được dọn sạch",
              "The plugin was force-installed by core; set PLUGINS_FORCE_UPGRADE to remove it|||Core ép cài plugin đó; đặt PLUGINS_FORCE_UPGRADE là nó bị gỡ đi",
              "The list is read only on first boot; run docker compose down -v on this server|||Danh sách chỉ đọc lần đầu; chạy docker compose down -v ngay trên máy này"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "At start-up, plugins are copied from the image into JENKINS_HOME; this adds and upgrades but never removes. So the old file stays in the volume. Uninstall it (check what depends on it first), restart, then verify the list. down -v does remove it, and with it the build history and the keys in secrets/, which is why it is a dangerous answer.|||Lúc khởi động, plugin được chép từ ảnh sang JENKINS_HOME; việc này chỉ thêm và nâng, không bao giờ gỡ. Vì vậy tệp cũ vẫn nằm trong volume. Hãy gỡ nó (xem trước plugin nào phụ thuộc), khởi động lại, rồi kiểm danh sách. down -v đúng là xoá được nó, nhưng xoá luôn lịch sử build và các khoá trong secrets/, nên đó là phương án nguy hiểm."
          },
          {
            "question": "Notifications are sent only from post { failure } and post { fixed }. History: #34 FAILURE, #35 ABORTED (someone pressed stop), #36 SUCCESS. What does the team receive at #36?|||Thông báo chỉ gửi từ post { failure } và post { fixed }. Lịch sử: #34 FAILURE, #35 ABORTED (có người bấm dừng), #36 SUCCESS. Ở #36 đội nhận được gì?",
            "options": [
              "A fixed message, because fixed looks back to the last red or green build|||Một tin đã sửa, vì fixed lùi tới lượt đỏ hoặc xanh gần nhất",
              "A failure message again, because the branch has not been green since #33|||Lại một tin hỏng, vì nhánh chưa xanh lần nào kể từ lượt #33",
              "Nothing: fixed compares with #35, the previous completed build, so it skips|||Không gì: fixed so với #35, lượt đã xong liền trước, nên không chạy",
              "Two messages, because both fixed and failure react to a change of status|||Hai tin, vì cả fixed lẫn failure đều phản ứng khi trạng thái đổi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "fixed runs only when this build is SUCCESS and the previous completed build was FAILURE or UNSTABLE. #35 is ABORTED, so the team saw “broken” and never sees “fixed”. The first option is how people expect it to behave, which is why it is tempting. If you need that behaviour, walk back with currentBuild.previousBuild past the aborted runs yourself.|||fixed chỉ chạy khi lượt này SUCCESS và lượt đã xong liền trước là FAILURE hoặc UNSTABLE. #35 là ABORTED (bị huỷ), nên đội đã nhận tin “hỏng” mà không bao giờ nhận tin “đã sửa”. Phương án đầu là điều người ta tưởng nó làm, nên mới hấp dẫn. Cần đúng hành vi đó thì tự lùi qua các lượt bị huỷ bằng currentBuild.previousBuild."
          },
          {
            "question": "Strategy is Project-based Matrix. Globally, authenticated has Overall/Read and Job/Read. The web folder inherits permissions and grants Job/Read to doi-web. minh, of the mobile team, can see web jobs. Only doi-web and admins should. What is the fix?|||Chiến lược là Project-based Matrix. Cấp toàn cục, nhóm authenticated có Overall/Read và Job/Read. Folder web kế thừa quyền và cấp Job/Read cho doi-web. minh thuộc đội mobile vẫn thấy job của web. Chỉ doi-web và admin được thấy. Sửa thế nào?",
            "options": [
              "In folder web, leave Job/Read unticked for authenticated so that it is denied|||Ở folder web, bỏ tích Job/Read của authenticated để nó bị cấm",
              "Set folder web to “Inherit global configuration only” and keep the rest as is|||Đặt folder web thành “Inherit global configuration only”, giữ phần còn lại",
              "Switch to the global matrix strategy so that folder entries override the root|||Đổi sang global matrix để các dòng ở folder đè lên cấp gốc",
              "Remove global Job/Read from authenticated and grant it per folder to each team|||Gỡ Job/Read toàn cục của authenticated, cấp theo folder cho từng đội"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Matrix permissions only add up; there is no deny cell. A wide global grant flows into every folder that inherits it. “Inherit global configuration only” is the tempting option, but it drops the parent folder and keeps exactly the global grant that causes the leak. A global matrix would ignore the folder entries altogether.|||Quyền matrix chỉ cộng; không có ô cấm. Quyền cấp rộng ở toàn cục chảy xuống mọi folder đang nhận nó. “Inherit global configuration only” là phương án hấp dẫn, nhưng nó chỉ bỏ folder cha, còn giữ đúng quyền toàn cục đang gây rò. Còn global matrix thì lờ hẳn các dòng ở folder."
          },
          {
            "question": "An intern needs to be able to re-run failed builds of a production job. They are allowed to trigger this job, but must not change the pipeline code. A teammate suggests: “Give them Job/Configure, so they have every re-run button.” What do you answer?|||Một thực tập sinh cần chạy lại được các build hỏng của một job production. Người đó được phép bấm chạy job này nhưng không được đổi mã pipeline. Bạn cùng đội đề nghị: “Cấp Job/Configure cho có đủ nút chạy lại.” Bạn trả lời sao?",
            "options": [
              "Fine, because Configure edits job settings but cannot change the pipeline run|||Được, vì Configure chỉ sửa cài đặt job, không đổi được pipeline đang chạy",
              "No: Configure implies Replay of edited code; Job/Read and Job/Build suffice|||Không: Configure kéo theo Replay mã đã sửa; Job/Read và Job/Build là đủ",
              "Fine, because every Replay is saved to Git and reviewed before it can run|||Được, vì mỗi lần Replay đều được ghi vào Git và review trước khi chạy",
              "No: only Overall/Administer lets anyone re-run a build that has failed|||Không: chỉ Overall/Administer mới cho chạy lại một build đã hỏng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Job/Configure brings Run/Replay with it: the person can edit the pipeline in the browser and run it with the credentials that job can see, without a commit or review. Someone with Job/Build gets Rebuild, which repeats the old definition. Job/Build also lets them start new builds, so on a production deploy job you still have to weigh whether to grant it. The Git answer is tempting if you assume Replay saves the change; it does not.|||Job/Configure kéo theo Run/Replay: người đó sửa được pipeline ngay trên trình duyệt rồi chạy với những credential (thông tin đăng nhập được cất) mà job thấy được, không commit, không ai review. Người có Job/Build thì có Rebuild, chạy lại đúng định nghĩa cũ. Job/Build cũng cho bắt đầu lượt build mới, nên trên job deploy production vẫn phải cân nhắc khi cấp. Phương án Git dễ chọn nếu bạn tưởng Replay lưu lại sửa đổi; nó không lưu."
          }
        ]
      },
    },
  ],
};
