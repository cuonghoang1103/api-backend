/**
 * jgc-05-1 — Jenkins & GitLab CI · Chapter 5 · Lesson 5.1 "Shared libraries: vars, src and versioning"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s05-jenkins-at-team-scale.mjs › jgc-5-1-shared-library.
 * Groovy / YAML / shell chép nguyên (cú pháp ${…} thật của Groovy/bash viết \${…}). Output 01-cau-truc, 02-phien-ban (git thật),
 * 03-chon-phien-ban, 04-soi-ghim, 05-smoke (node --test), 06-kiem in TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh, ghi "Vietnamese output
 * translated". Jenkins / Gradle / GitLab: bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see".
 */
import { lamDeck, jf, yml, sh, two, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-05-1', code: 'JGC 5.1', title: 'Shared libraries: vars, src and versioning', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

/* Cây thư mục repo thư viện. */
const tree = () => {
  const W = 540, H = 250, rows = [
    [0, 'labflow-lib/', '#404040', ''], [1, 'vars/', B, 'steps a Jenkinsfile calls'], [2, 'labflowSmoke.groovy + .txt', B, 'step labflowSmoke + help'],
    [2, 'labflowImageTag.groovy', B, ''], [1, 'src/org/labflow/', G, 'classes by package'], [2, 'ImageTag.groovy', G, 'package org.labflow'],
    [1, 'resources/org/labflow/', O, 'non-Groovy files'], [2, 'smoke.sh', O, 'libraryResource'],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([d, t, m, note], i) => {
    const y = 22 + i * 29, x = 8 + d * 26;
    if (d) s += `<path d="M${x - 14},${y - 18} V${y - 5} H${x - 4}" fill="none" stroke="#bbb" stroke-width="1.6"/>`;
    s += `<text x="${x}" y="${y}" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${m}">${t}</text>`;
    if (note) s += `<text x="${W - 4}" y="${y}" text-anchor="end" font-size="13.5" fill="#666">${note}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Jenkins at team scale', bai: '5.1' }, [
  { cover: true, t: 'Shared libraries:<br>vars, src and versioning', sub: 'Pipeline code copied across repositories becomes one handbook —<br>and the version you pin decides what it says today.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>How a library repository must be laid out, and how <b>vars</b> differs from <b>src</b></li>
<li>Which version <b>@Library</b> really loads — and how to pin it</li>
<li>How to <b>test a library</b> before ten projects depend on it</li>
</ul>
${two(box('First week of an internship', 'A Jenkinsfile of a few lines: <code>@Library(\'cong-ty-ci@v2\') _</code> then a call to an unfamiliar name. The build fails on a command you cannot find anywhere in the repository — it lives in another repository: the shared library. Without this mechanism you fix the wrong place.', 'do2'),
    box('Analogy: a taxi company’s handbook', 'Instead of briefing every driver on airport pick-ups, the company writes one page and everybody follows it. Editing that page changes the whole company — including when you write it wrong.', 'lam'))}
${flow([
    { t: '10 Jenkinsfiles', s: '@Library(\'labflow-lib@v1.0.0\') _', mau: B },
    { t: 'labflow-lib repo', s: 'vars · src · resources', mau: O },
    { t: 'one way to build', s: 'fix once, every repo gets it', mau: G },
  ], { h: 104, fs: 19 })}` },

  { t: 'GitHub Actions vs Jenkins: who points where', body: `
${cmp(['', 'GitHub Actions', 'Jenkins'], [
    ['Unit of reuse', 'reusable workflow, composite action', 'custom step, class, or a whole pipeline in a shared library'],
    ['Caller writes', '<code>uses: org/repo/…@ref</code>', '<code>@Library(\'name@ref\') _</code>'],
    ['What the name points to', 'the repository path is in the file', 'a name the Jenkins administrator <b>declared beforehand</b> (except dynamic loading)'],
    ['Rights of the shared code', 'bounded by the calling job', 'depends on the kind: <b>trusted</b> or <b>untrusted</b>'],
  ], { fs: 19, kw: 240, hm: ['#404040', '#404040', O] })}
${two(box('↪ GitHub Actions 12.1 and 12.4', 'Move the repeated part to one place, pin the version on the caller side, count the cost of maintaining shared things. This lesson skips the why.', 'lam'),
    box('What is new here', 'A library is <b>Groovy that runs on the controller</b> (the coordinating machine), loaded by a name registered in Jenkins.', 'do2'))}` },

  { t: 'Layout of a library repository', body: two(
    tree() + box('A fixed convention', 'Misname one of the three directories and Jenkins does not see it. Files in vars are <b>camelCase</b>.', 'do2'),
    layers([
      { t: 'vars/', s: 'each .groovy file = a name callable from a pipeline; a .txt of the same name is its help', i: 'play', mau: B },
      { t: 'src/', s: 'Groovy classes by package, as in Java — added to the classpath', i: 'box', mau: G },
      { t: 'resources/', s: 'non-Groovy files (shell, JSON templates), read with libraryResource', i: 'file', mau: O },
    ], { kw: 0, doc: true }) +
    box('How to choose', 'What a Jenkinsfile author calls directly ⇒ <b>vars</b> · logic with several methods or state ⇒ <b>src</b> · a script that runs on the agent ⇒ <b>resources</b>.', 'xanh'), 'r46') },

  { t: 'A shared step: vars/labflowSmoke.groovy', body: `
${jf(`// Shared step: labflowSmoke baseUrl: '...', routes: ['/health']
def call(Map config = [:]) {
  def la = config.keySet().findAll { !(it in ['baseUrl', 'routes']) }
  if (la) {
    error("labflowSmoke: tham so khong biet \${la}")
  }
  if (!config.baseUrl) {
    error('labflowSmoke: thieu baseUrl')
  }
  def routes = config.routes ?: ['/health']
  writeFile(file: '.labflow-smoke.sh', text: libraryResource('org/labflow/smoke.sh'))
  withEnv(["SMOKE_URL=\${config.baseUrl}", "SMOKE_ROUTES=\${routes.join(' ')}"]) {
    sh 'set -f; bash .labflow-smoke.sh "$SMOKE_URL" $SMOKE_ROUTES'
  }
}`, { fs: 13.5, hl: [2, 13] })}
${icards([
      ['play', 'def call(Map config = [:])', 'What Jenkins runs for <code>labflowSmoke baseUrl: …</code> — the name: value pairs land in a Map.', B],
      ['x', 'Two if blocks', 'Reject mistyped and missing parameters with <code>error</code>. (Texts: “unknown parameter”, “missing baseUrl”.)', R],
      ['shield', 'Single-quoted sh', 'Values go through env variables — the habit from 4.3. <code>set -f</code>: no * / ? expansion in routes.', G],
    ], 3)}` },

  { t: 'The script in resources, and a layout check', body: two(
    sh(`hong=0
for r in "$@"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$goc$r" || true)"
  case "$ma" in
    404 | 5?? | 000)
      echo "HONG $r -> $ma"
      hong=1
      ;;
    *) echo "OK   $r -> $ma" ;;
  esac
done
exit "$hong"`, { title: 'resources/org/labflow/smoke.sh (core loop)', fs: 12.5 }) +
    box('A smoke test', 'Calls a few core paths after a deploy. <code>HONG</code> = broken; 404, 5xx and 000 (no connection) fail the build. Starts with <code>set -euo pipefail</code>; no route ⇒ exit 2.', 'lam'),
    cmp(['node 01-cau-truc.mjs', 'Result'], [
      ['✓ vars/labflowImageTag.groovy', 'step “labflowImageTag” (no .txt yet)'],
      ['✓ vars/labflowNodePipeline.groovy', 'step “labflowNodePipeline” (no .txt yet)'],
      ['✓ vars/labflowSmoke.groovy', 'step “labflowSmoke” (has .txt)'],
      ['✓ src/org/labflow/ImageTag.groovy', 'package org.labflow'],
      ['✓ resources/org/labflow/smoke.sh', 'libraryResource \'org/labflow/smoke.sh\''],
      ['number of errors', '<b>0</b>'],
    ], { fs: 14, kw: 200, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Reads files only (not Jenkins, no Groovy compile). ${TR}. Steps without .txt still work — they lack docs; the Global Variable Reference shows .txt only after one successful run.</p>`, 'r64') },

  { t: 'A class in src, wrapped by a step', body: two(
    jf(`package org.labflow

class ImageTag implements Serializable {
  private final def steps

  ImageTag(steps) {
    this.steps = steps
  }

  String fromSha(String sha) {
    if (!(sha ==~ /[0-9a-f]{40}/)) {
      steps.error("ImageTag: can du 40 ky tu SHA, nhan '\${sha}'")
    }
    return sha.take(12)
  }
}`, { fs: 12.5, hl: [3, 4] }) + `<p class="cap" style="margin:0">src/org/labflow/ImageTag.groovy — error: “needs a full 40-character SHA”.</p>`,
    jf(`import org.labflow.ImageTag

// Returns the image tag (first 12 characters of the commit SHA)
def call(String sha = env.GIT_COMMIT) {
  return new ImageTag(this).fromSha(sha)
}`, { fs: 12.5 }) + `<p class="cap" style="margin:0">vars/labflowImageTag.groovy</p>` +
    box('1 · No steps of its own', 'A class in src cannot call <code>sh</code> or <code>error</code> by itself: the caller passes <code>this</code> in, stored as <code>steps</code>.', 'lam') +
    box('2 · implements Serializable', 'A class that keeps state must be writable to disk and rebuilt — the reason is in lesson 2.6.', 'do2')) },

  { t: 'Pinning a version with @Library', body: `
${jf(`@Library('labflow-lib') _                          // the default version
@Library('labflow-lib@v1.0.0') _                   // tag, branch or commit SHA
@Library(['labflow-lib@v1.0.0', 'otherlib@abc1234']) _  // several libraries

@Library('labflow-lib@v1.0.0')
import org.labflow.ImageTag                        // when using a src class directly`, { fs: 17 })}
<p class="cap" style="margin:0">Not run (no Jenkins or Groovy on the authoring machine).</p>
${two(box('The odd <code>_</code>', 'A Groovy annotation (the thing starting with @) must be attached to something; <code>_</code> is the placeholder when you only use vars.', 'lam'),
    box('Dynamic loading', '<code>library \'labflow-lib@v1.0.0\'</code> can compute the version at run time — but cannot import src classes, nor override an implicit library’s version. Prefer @Library: reading the file shows it.', ''))}
${flow([
    { t: '1 · Read @Library', s: 'split at @: name + version', mau: B },
    { t: '2 · Look up the name', s: 'declared for Jenkins / folder', mau: O },
    { t: '3 · Choose version', s: 'override allowed? else default', mau: N },
    { t: '4 · Fetch the code', s: 'controller pulls that ref', mau: G },
    { t: '5 · Run', s: 'vars names + src classes', mau: P },
  ], { h: 112, fs: 18 })}` },

  { t: 'libraries.yaml: one word apart, all of Jenkins', body: `
${yml(`unclassified:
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
                remote: "https://git.example.com/labflow/labflow-lib.git"`, { fs: 12.5, hl: [3] })}
<p class="cap" style="margin:0">jgc-lab/b51/libraries.yaml (JCasC, lesson 5.2) — also a trusted <code>company-deploy</code> under <code>globalLibraries</code>, defaultVersion v3, override off. Not loaded into a real Jenkins.</p>
${two(`<div class="vsd"><div class="sai"><div class="h">globalLibraries = TRUSTED</div><p style="margin:0;font-size:17px">Runs <b>outside</b> the sandbox (isTrusted() true). Whoever can push to that repo can practically control Jenkins.</p></div>` +
    `<div class="dung"><div class="h">globalUntrustedLibraries</div><p style="margin:0;font-size:17px">Runs <b>inside</b> the sandbox (isTrusted() false). Your lab repository goes here.</p></div></div>`,
    cmp(['Switch', 'Meaning'], [
      ['implicit', 'loaded for every pipeline without @Library'],
      ['allowVersionOverride', 'Jenkinsfile may replace the default — <b>on</b> by default'],
      ['includeInChangesets', 'library changes in the job’s recent changes'],
    ], { fs: 14.5, kw: 170, km: '#404040', hm: ['#404040', B] }))}` },

  { t: 'Program 03: which version is loaded?', body: `
${cmp(['@Library(…)', 'Kind', 'Result'], [
    ['<code>labflow-lib</code>', 'untrusted', 'takes <b>v1.0.0</b> (default)'],
    ['<code>labflow-lib@v1.1.0</code>', 'untrusted', 'takes v1.1.0 (from @Library)'],
    ['<code>labflow-lib@main</code>', 'untrusted', 'takes main (from @Library)'],
    ['<code>company-deploy</code>', 'trusted', 'takes v3 (default)'],
    ['<code>company-deploy@v3</code>', 'trusted', '<span class="do">ERROR: Version override not permitted for library company-deploy</span>'],
    ['<code>labflow_lib@v1.0.0</code>', '—', '<span class="do">ERROR: Jenkins has no library with this name</span>'],
  ], { fs: 18, kw: 270, km: '#404040', hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">SIMULATION, not Jenkins — the four branches of LibraryConfiguration.defaultedVersion; ignores implicit, folder libraries, caching, whether the ref exists. ${TR}; Jenkins’ own messages verbatim.</p>
${two(box('Read the company-deploy@v3 line', 'Once overriding is forbidden, writing a version <b>equal to the default</b> still fails.', 'do2'),
    box('No version written, no default set', 'Jenkins stops with <i>No version specified for library …</i>', 'lam'))}` },

  { t: 'Branch, tag or SHA? Real Git', body: two(
    cmp(['02-phien-ban.sh', 'commit', 'parameter'], [
      ['<b>after a breaking change on main</b>', '', ''],
      ['main', 'e24bc41', '<span class="do">paths</span>'],
      ['v1.0.0', '0d19b1a', '<span class="xanh">routes</span>'],
      ['SHA', '0d19b1a', '<span class="xanh">routes</span>'],
      ['<b>after git tag -f v1.0.0 main</b>', '', ''],
      ['main', 'e24bc41', '<span class="do">paths</span>'],
      ['v1.0.0', 'e24bc41', '<span class="do">paths</span>'],
      ['SHA', '0d19b1a', '<span class="xanh">routes</span>'],
    ], { fs: 16.5, kw: 260, km: '#404040', hm: ['#404040', B, B] }) + `<p class="cap" style="margin:0">Real Git in a temp directory; the breaking change renames routes → paths. Your SHAs may differ. ${TR}.</p>`,
    icards([
      ['branch', 'A branch', 'A name that moves with every commit.', R],
      ['tag', 'A tag', 'Placed once — but someone with rights can still move it.', O],
      ['lock', 'A commit SHA', 'The 40-character hash, bound to exactly one content. After the tag moved, only the SHA pin still gets <b>routes</b>.', G],
    ], 1)) },

  { t: 'How does each repository pin?', body: two(
    cmp(['Pin by', 'You gain', 'You lose', 'Fits'], [
      ['branch main', 'fixes arrive at once', 'today’s build differs from yesterday’s, your repo unchanged', 'experiments, a canary project'],
      ['tag v1.4.2', 'readable, repeatable if locked', 'you upgrade on purpose', 'the default for most projects'],
      ['commit SHA', 'nobody can swap the content', 'hard to read; upgrades need tooling', 'production pipelines, audits'],
    ], { fs: 14.5, kw: 100, hm: ['#404040', G, R, B] }) +
    box('Trap — “I pinned v1.0.0, so it cannot change”', 'A tag can be moved, an implicit library can still bring code in. Protect tags, never move a published one, pin a SHA where sensitive.', 'do2'),
    cmp(['04-soi-ghim.mjs', 'Pinned as'], [
      ['labflow-ai · @3f2c1b0a9d8e…', '<span class="xanh">commit SHA</span> (cannot change)'],
      ['labflow-api · @v1.0.0', 'looks like a tag (movable if not locked)'],
      ['labflow-iot · @main', '<span class="do">branch/other</span> (drifts with each commit)'],
      ['labflow-web · @-', '<span class="do">NOT PINNED</span> (follows Jenkins’ default)'],
    ], { fs: 15.5, kw: 210, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Scans the TEXT of Jenkinsfiles in consumers/ — misses the dynamic <code>library</code> step and implicit libraries; cannot tell a tag from a branch named v1.0.0. The SHA is made up. ${TR}.</p>`, 'r46') },

  { t: 'Calling shared steps from a Jenkinsfile', body: `
${jf(`@Library('labflow-lib@v1.0.0') _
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
}`, { fs: 12.5, hl: [8, 15] })}
${icards([
      ['play', 'labflowSmoke …', 'Called directly in <code>steps</code>, like any step.', B],
      ['term', 'labflowImageTag()', 'Returns a value to assign ⇒ must sit inside <code>script { }</code>. So must a method call such as <code>log.info \'x\'</code>.', O],
      ['git', 'env.GIT_COMMIT', 'Exists only when the job checks code out of Git; with a pipeline pasted into the job configuration it is empty.', R],
    ], 3)}` },

  { t: 'A whole pipeline in the library — or less?', body: two(
    jf(`// A whole declarative pipeline packaged in the library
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
}`, { fs: 13.5 }) + `<p class="cap" style="margin:0">vars/labflowNodePipeline.groovy — the web repo then needs two lines: <code>@Library(…) _</code> and <code>labflowNodePipeline()</code>. Documented limit: a whole pipeline block only, in a <code>call</code> in vars, one declarative pipeline per build.</p>`,
    layers([
      { t: '1 · One step', s: 'labflowSmoke — the repo still decides its stages; easy to read and drop', i: 'play', mau: B },
      { t: '2 · A class in src', s: 'ImageTag — a rule with many branches used by several steps', i: 'box', mau: G },
      { t: '3 · A whole pipeline', s: 'every repo identical — a slightly different project starts adding parameters', i: 'layers', mau: O },
    ], { kw: 0, doc: true }) +
    box('Why the two if blocks matter', 'Without the unknown-key check, v2 renaming routes → paths lets an old caller pass routes; the library ignores it, falls back to /health — <b>green</b>, important routes unchecked. The check turns a silent failure into a loud one.', 'do2')) },

  { t: 'Testing the library: three levels', body: two(
    layers([
      { t: '1 · plain script', s: 'logic in resources/*.sh: shellcheck + tests in seconds, no Jenkins', i: 'term', mau: G },
      { t: '2 · Groovy unit test', s: 'JenkinsPipelineUnit fakes the steps, checks a vars step calls the right things', i: 'check', mau: B },
      { t: '3 · real Jenkins', s: 'a trial repo pointing at a library branch: sandbox, CPS, missing plugins', i: 'server', mau: O },
    ], { kw: 0, doc: true }) +
    box('cuongthai.com, 02/07/2026', 'Production ran an old build that never mounted <code>/api/v1/gifs</code> ⇒ <b>404</b>; the project added a smoke test that blocks on 404. 401 counts as green on purpose: a route asking for login is mounted.', 'lam'),
    cmp(['05-smoke.test.mjs (fake LabFlow on :20420)', 'Result'], [
      ['routes present (200, 401) ⇒ exit 0', '<span class="xanh">✔ 40 ms</span>'],
      ['a 404 route ⇒ exit 1 and names the route', '<span class="xanh">✔ 27 ms</span>'],
      ['unreachable server ⇒ red, not falsely green', '<span class="xanh">✔ 26 ms</span>'],
      ['no routes given ⇒ exit 2', '<span class="xanh">✔ 4 ms</span>'],
      ['tests 4 · pass 4 · fail 0', 'duration_ms 173'],
    ], { fs: 15.5, kw: 300, km: '#404040', hm: ['#404040', G] }) + `<p class="cap" style="margin:0">node --test, macOS arm64, Node 26.8.1 — test names ${TR}.</p>` +
    cmp(['06-kiem.sh', 'Result'], [
      ['shellcheck smoke.sh', '0 warnings'],
      ['unclassified.globalUntrustedLibraries', 'labflow-lib'],
      ['unclassified.globalLibraries', 'company-deploy'],
    ], { fs: 15, kw: 300, km: '#404040', hm: ['#404040', B] }), 'r46') },

  { t: 'Level 2: JenkinsPipelineUnit — and its blind spot', body: two(
    jf(`  @Test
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
  }`, { fs: 12.5, hl: [13] }) + `<p class="cap" style="margin:0">test/groovy/LabflowSmokeTest.groovy (excerpt; setUp fakes <code>libraryResource</code>). build.gradle pins <code>jenkins-pipeline-unit:1.31</code> (needs Java 21). Not run.</p>`,
    sh(`cd labflow-lib
gradle test`, { title: 'reference — no Groovy / Gradle on the authoring machine', fs: 15 }) +
    box('You should see', 'Two tests pass; the call stack lists libraryResource, writeFile, withEnv, sh. <code>route</code> → <code>routes</code> in test 2 ⇒ red.', 'lam') +
    box('The mock’s blind spot', 'At v1.31 the fake <code>error</code> only marks FAILURE, does <b>not throw</b> — code after it keeps running; real Jenkins stops. Hence assertJobStatusFailure().', 'do2'), 'r64') },

  { t: 'Put it on your lab Jenkins', body: two(
    sh(`$ cd jgc-lab/b51/labflow-lib
$ git init -b main
$ git add vars src resources test build.gradle
$ git commit -m "labflow-lib: smoke, image tag, node pipeline"
$ git tag -a v1.0.0 -m "v1.0.0"
$ git remote add origin https://gitlab.com/<tai-khoan>/labflow-lib.git
$ git push -u origin main v1.0.0`, { title: 'reference — <tai-khoan> = your GitLab account', fs: 13.5 }) +
    steps([
      'Manage Jenkins » System » <b>Global Untrusted Pipeline Libraries</b>: name labflow-lib, default v1.0.0, Modern SCM → Git',
      'A pipeline job reading labflow-api’s Jenkinsfile from Git; baseUrl = an address <b>the agent</b> can reach',
    ]),
    box('You should see', 'Near the top of Console Output the library <b>labflow-lib</b> loading with its version; the Smoke stage prints one <code>OK</code> or <code>HONG</code> line per route.', 'lam') +
    box('Done when', 'Green with real routes — red once you add the route <code>/khong-co</code> (“does not exist”).', 'xanh') +
    box('Watch out', '127.0.0.1 inside an agent container is that container. Sandbox blocks a call? Read the signature (2.6) and change the code before thinking about approval.', 'do2'), 'r64') },

  { t: 'Trusted and untrusted: the attacker’s view', body: `
${cmp(['', 'Global trusted', 'Global untrusted', 'Folder'], [
    ['JCasC key (unclassified.…)', '<code>globalLibraries</code>', '<code>globalUntrustedLibraries</code>', 'declared on each folder'],
    ['Sandbox', '<span class="do">No</span>', '<span class="xanh">Yes</span>', '<span class="xanh">Yes</span> (always untrusted)'],
    ['Who configures it', 'holders of Overall/RunScripts', 'Manage permission is enough', 'whoever can configure the folder'],
    ['Who can use it', 'every job', 'every job', 'jobs in the folder and subfolders'],
  ], { fs: 17.5, kw: 260, km: '#404040', hm: ['#404040', R, G, B] })}
${two(box('The official documentation warns', 'With a trusted library, anyone able to push commits to that repository could obtain <b>unlimited access to Jenkins</b>. An attacker takes over one Git account with push rights, waits for the next build of a project following main.', 'do2'),
    box('Defences', 'Protected main and tags, mandatory review, few pushers, two-factor login, SHA pins for important projects; consider <code>allowVersionOverride</code> off for trusted libraries. No <code>@Grab</code> — install tools on the agent, call them with sh.', 'xanh'))}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('Not needed yet', 'One VPS, a deploy script run by hand; the 404-blocking smoke test is already part of it. “Shared” only needs to be a script file in the repository.', 'lam') +
    box('Pays off when…', 'many repositories and people on one Jenkins, and you have copied the same block a <b>third</b> time (API, web and IoT services of an outsourcing team).', 'xanh') +
    box('23/09/2026', 'The deploy script pushed HEAD at push time, not the commit it had deployed. Lock the exact SHA — do not follow a moving name.', 'do2'),
    icards([
      ['user', 'A platform team owns it', 'Changes via merge requests; tests in the library’s own CI.', B],
      ['tag', 'SemVer releases', 'Breaking = first number, features = middle, fixes = last; release notes.', G],
      ['rocket', 'Gradual upgrades', 'A canary project first; old parameters warned in one release, deleted in the next major.', O],
      ['search', 'Red in week one?', 'Read @Library → the version actually loaded at the top of the log → the library repo <b>at that ref</b> → the file in vars named like the step.', R],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Shared library? vars vs src?', 'A Groovy repo shared by many pipelines; vars = steps called from a Jenkinsfile, src = classes by package, resources = files for libraryResource.', 'How does a src class call sh? → it receives this/steps', '“A kind of plugin”'],
    ['Fresher', 'Why pin the version?', 'Repeatable builds; library changes do not flow in by themselves; a protected tag or a SHA.', 'Can a tag change? → yes, unless locked', '“Pin main to stay current”'],
    ['1–2 yrs', 'How do you test a library?', 'Logic in scripts tested directly; JenkinsPipelineUnit for steps; a real trial job on a branch.', 'Unit green, Jenkins red? → no sandbox/CPS/plugins; fake error does not stop', '“Edit main and see who goes red”'],
    ['3+ yrs', 'Risk of trusted libraries?', 'Outside the sandbox: push rights ≈ Jenkins admin. Keep trusted tiny; protect, review, control override.', 'Breaking change, 40 repos? → new major, scan pins, upgrade in waves', 'Only Groovy syntax'],
  ], { fs: 18.5, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>A shared library = a Git repo of Groovy loaded by a <b>name registered in Jenkins</b></li>
<li><b>vars</b> = steps, <b>src</b> = classes (receive <code>this</code>), <b>resources</b> = files for libraryResource</li>
<li><code>@Library('name@ref') _</code> — branch drifts, tag can be moved, <b>SHA</b> is fixed</li>
<li>Reject unknown parameters: turn silent failures into loud ones</li>
<li>Test in three levels: plain script → JenkinsPipelineUnit → a real trial job</li>
<li><b>Trusted</b> = outside the sandbox: push rights ≈ Jenkins admin</li>
</ul>
${box('Next', '<b>5.2 — Configuration as Code (JCasC)</b>: Jenkins itself from a YAML file.', 'lam')}` },
]);
