/**
 * jgc-06-2 — Jenkins & GitLab CI · Chapter 6 · Lesson 6.2 ".gitlab-ci.yml: jobs, stages, script, image"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s06-gitlab-ci-fundamentals.mjs › jgc-6-2-gitlab-ci-yml.
 * YAML / lệnh chép nguyên. Output thật (npm, node --test) giữ nguyên chữ Anh; tiêu đề/nhãn tiếng Việt của chương trình 01, 02, 03,
 * 04 (bay-yaml), 05, 06 ⇒ vẽ lại bảng/hình tiếng Anh, ghi "Vietnamese output translated". Lệnh cần GitLab/Docker/npm install mà bài
 * ghi "Not run" ⇒ terminal "reference", kết quả mong đợi lấy đúng câu "you should see" của bài.
 */
import { lamDeck, yml, sh, two, box, c, icards, cmp, layers, flow, glPipe, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-06-2', code: 'JGC 6.2', title: '.gitlab-ci.yml: jobs, stages, script, image', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const fj = '<span style="color:#b85a2b;font-weight:700">from job</span>', fd = '<span style="color:#336791;font-weight:700">from default</span>', nn = '<span class="do">none</span>';

/* Hai shell: before_script + script chung một shell, after_script shell mới. */
const twoShells = () => {
  const W = 1110, H = 150;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<defs><marker id="sh2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  s += `<rect x="2" y="2" width="680" height="146" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/>`;
  s += `<text x="18" y="30" font-size="18" font-weight="800" fill="${G}">SHELL 1 — stops at the first failing command</text>`;
  s += `<rect x="18" y="48" width="300" height="84" rx="10" fill="#fff" stroke="${B}" stroke-width="2"/><text x="34" y="80" font-size="19" font-weight="700" fill="${B}">before_script</text><text x="34" y="112" font-family="Menlo,monospace" font-size="15" fill="#333">export APP=labflow</text>`;
  s += `<path d="M322,90 H360" stroke="${N}" stroke-width="3" marker-end="url(#sh2)"/>`;
  s += `<rect x="364" y="48" width="300" height="84" rx="10" fill="#fff" stroke="${B}" stroke-width="2"/><text x="380" y="80" font-size="19" font-weight="700" fill="${B}">script</text><text x="380" y="112" font-family="Menlo,monospace" font-size="15" fill="#333">sees $APP = labflow</text>`;
  s += `<path d="M686,75 H724" stroke="${N}" stroke-width="3" marker-end="url(#sh2)"/>`;
  s += `<rect x="728" y="2" width="380" height="146" rx="14" fill="#fdf0ee" stroke="${R}" stroke-width="2.5"/>`;
  s += `<text x="744" y="30" font-size="18" font-weight="800" fill="${R}">SHELL 2 — after_script</text>`;
  s += `<text x="744" y="66" font-family="Menlo,monospace" font-size="15" fill="#333">APP=[]</text>`;
  s += `<text x="744" y="94" font-family="Menlo,monospace" font-size="15" fill="#333">$CI_JOB_STATUS = success | failed</text>`;
  s += `<text x="744" y="128" font-size="15" fill="#666">its own failure does not change the result</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — GitLab CI fundamentals', bai: '6.2' }, [
  { cover: true, t: '.gitlab-ci.yml:<br>jobs, stages, script, image', sub: 'A GitLab job is just an image,<br>a few shell commands and an exit code.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>Write a first job that runs <b>npm ci</b> and the tests — and know why it behaves that way</li>
<li>Read <code>default</code>, <code>image</code>, <code>script</code>, <code>before_script</code>, <code>after_script</code>; check the file before pushing</li>
</ul>
${box('First week on an outsourcing project', 'Your mentor hands you a Node repository on GitLab: “add a test job, do not break the existing pipeline”. You need three facts:', 'lam')}
${icards([
    ['server', 'Where is the machine?', '<code>image</code> + a runner with matching <code>tags</code>', B],
    ['term', 'Which shell?', 'before_script + script share one; after_script gets another', G],
    ['x', 'What turns it red?', 'a command returning a <b>non-zero exit code</b>', R],
  ], 3)}
<p class="cap" style="margin:0">↪ Already covered in GitHub Actions 1.1 (YAML guesses types) and 2.4 (steps and exit codes). You need: labflow on GitLab.com, a runner tagged <code>jgc-lab</code>, jgc-lab with js-yaml, Node 22+.</p>` },

  { t: 'Analogy: a work slip for a casual worker', body: `
${icards([
    ['box', 'image', 'Which toolkit is needed — a container image, a machine mould with tools pre-installed.', B],
    ['list', 'before_script', 'What to do first.', O],
    ['gear', 'script', 'The main work.', G],
    ['trash', 'after_script', 'What to tidy up afterwards.', N],
  ], 4)}
${two(box('The runner = the casual worker', 'Reads the slip and does it. At the end they report only one thing: <b>done or failed</b>.', 'lam'),
    box('default = house rules on the door', 'A slip that says nothing about an item follows the rules. A slip with <b>its own entry follows the slip</b>.', 'xanh'))}
${flow([
    { t: 'slip (job)', s: 'image · scripts', mau: B },
    { t: 'runner', s: 'reads and runs it', mau: O },
    { t: 'exit code', s: '0 = done, else failed', mau: G },
  ], { h: 110, fs: 20 })}` },

  { t: 'The map of a .gitlab-ci.yml file', body: `
${layers([
    { t: 'stages', s: 'Ordered list of stages. Omitted ⇒ <code>.pre, build, test, deploy, .post</code>', i: 'layers', mau: B },
    { t: 'default', s: 'Defaults for every job: image, tags, before_script, after_script, cache, services, artifacts, retry…', i: 'file', mau: O },
    { t: 'variables · include · workflow', s: 'Shared variables; pull in more configuration; decide whether a pipeline is created', i: 'link', mau: P },
    { t: 'test, smoke, … (jobs)', s: 'Every other key. A normal job must have <code>script</code> (a trigger job uses <code>trigger</code>)', i: 'gear', mau: G },
    { t: '.name-with-a-dot', s: 'Hidden job: never runs; a template to reuse (lesson 7.3)', i: 'eye', mau: N },
  ], { kw: 330 })}
${box('Two kinds of top-level key', 'Global keywords (settings for the whole pipeline) and job names. There is <b>no</b> <code>jobs:</code> parent key. The file sits at the repository root.', 'lam')}` },

  { t: 'How stages run — and naming rules', body: `
${two(glPipe([
    { t: 'stage test', jobs: [{ t: 'lint', st: 'fail' }, { t: 'unit', st: 'ok' }] },
    { t: 'stage deploy', jobs: [{ t: 'len-may', st: 'skip' }] },
  ], { w: 540, jh: 46 }) + `<p class="cap" style="margin:0">Hypothetical: <code>stages: [test, deploy]</code>; len-may = release.</p>` +
    steps([
      'lint and unit share a stage ⇒ parallel if the runner has free slots (<code>concurrent = 1</code> ⇒ one after the other)',
      'If lint fails, unit keeps running — but by default <b>len-may does not start</b>',
    ]),
    box('Exceptions', '<code>allow_failure: true</code> does not block the next stage · <code>when</code> / <code>rules</code> may follow other rules (<code>when: always</code> runs after a red stage) · <code>needs</code> ignores stage order (7.1).', 'lam') +
    box('Naming rules', 'Never name a job <code>image</code>, <code>services</code>, <code>stages</code>, <code>before_script</code>, <code>after_script</code>, <code>variables</code>, <code>cache</code>, <code>include</code> · max <b>255</b> characters · two jobs with one name ⇒ only one is added, hard to predict which · jobs only in <code>.pre</code>/<code>.post</code> ⇒ no pipeline.', 'do2'))}` },

  { t: 'First job: npm ci needs a lockfile', body: `
${cmp(['01-npm-ci.mjs — real npm 11.19.0, --offline', 'What npm says', 'Exit code'], [
    ['1. repo has NO package-lock.json', '<code>npm error code EUSAGE</code> — “The `npm ci` command can only install with an existing package-lock.json or npm-shrinkwrap.json…”', '<span class="do">1</span>'],
    ['2. matching lockfile, leftover node_modules/rac-cu', '<code>up to date in 129ms</code> — rac-cu still there? <b>false</b>', '<span class="xanh">0</span>'],
    ['3. dependency added to package.json, lockfile not updated', '<code>npm error code EUSAGE</code> — “…are in sync. Please update your lock file…” · <code>Missing: thu-vien@1.0.0 from lock file</code>', '<span class="do">1</span>'],
  ], { fs: 16.5, kw: 280, hm: ['#404040', B, B] })}
<p class="cap" style="margin:0">macOS arm64, Node 26.8.1 — case titles and “rac-cu còn không” ${TR}; npm’s own lines are verbatim.</p>
${two(box('npm ci vs npm install', 'npm ci installs <b>exactly</b> what the lockfile says and deletes the old node_modules; npm install may change the lockfile. In CI you want “exactly what was reviewed”. All three cases fail <b>early</b> — what we want.', 'xanh'),
    sh(`$ cd jgc-lab/labflow
$ git switch -c thu-6-2
$ npm install --package-lock-only
$ git add package-lock.json
$ git commit -m "chore: them lockfile cho npm ci"`, { title: 'reference — not run in the lesson', fs: 14.5 }))}` },

  { t: 'The CI file, top to bottom', body: `
${two(yml(`stages: [test, smoke]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - node --version
    - npm --version

variables:
  PORT: "3000"`, { fs: 16, hl: [1, 4, 5] }),
    yml(`test:
  stage: test
  script:
    - npm ci
    - npm test
  after_script:
    - echo "job $CI_JOB_NAME ket thuc, trang thai $CI_JOB_STATUS"

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh`, { fs: 15, hl: [7] }), 'r37')}
<p class="cap" style="margin:0">.gitlab-ci.yml — the whole file, in two halves.</p>
${icards([
    ['layers', 'stages', 'smoke runs only after test is green.', B],
    ['file', 'default', 'node:22 image, runner tag jgc-lab, print Node + npm versions first.', O],
    ['key', 'variables', 'PORT becomes an env var in every job — smoke.sh reads it.', P],
    ['tag', 'CI_ variables', 'Set by GitLab: <code>$CI_JOB_NAME</code> (test), <code>$CI_JOB_STATUS</code> (success / failed).', G],
  ], 4)}` },

  { t: 'The life of one job (docker executor)', body: `
${flow([
    { t: '1 · runner takes it', s: 'tag jgc-lab matches', mau: B },
    { t: '2 · container', s: 'pull node:22, fresh', mau: O },
    { t: '3 · get code', s: '+ earlier artifacts', mau: N },
    { t: '4 · before + script', s: 'first failure ⇒ red', mau: G },
    { t: '5 · after_script', s: 'new shell; log to GitLab', mau: P },
  ], { h: 116, fs: 18.5 })}
${two(box('A new container per job', 'What npm ci installed in <b>test</b> is gone in <b>smoke</b>. LabFlow has no dependencies, so smoke works; in a real project each job installs again, or you use cache and artifacts (lesson 7.2).', 'do2') +
    box('Until a runner takes it…', '…the job is <b>pending</b>. Stays pending? Check the tag and the runner status.', 'lam'),
    sh(`$ git add .gitlab-ci.yml
$ git commit -m "ci: job test chay npm ci"
$ git push origin thu-6-2`, { title: 'reference — not run in the lesson', fs: 15 }) +
    steps([
      'Build → Pipelines: two columns, <b>test</b> and <b>smoke</b>',
      'test log: node:22 image → Node version → npm ci → test results',
      'last after_script line names the job and status <b>success</b>',
    ]), 'r46')}` },

  { t: 'Rehearse with bash: read the exit code', body: `
${sh(`200 /health
200 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE OK
curl: (7) Failed to connect to 127.0.0.1 port 20410 after 0 ms: Couldn't connect to server
exit code: 0`, { title: '06-labflow.mjs — job smoke (excerpt, after the Node/npm versions)', fs: 14 })}
${two(sh(`== job test (before_script + script commands)
v26.8.1
11.19.0
up to date in 174ms
> labflow@0.1.0 test
> node --test
✔ hai lịch chồng giờ thì trùng (0.420166ms)
✔ lịch nối đuôi nhau thì không trùng (0.0765ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
exit code: 0`, { title: '06-labflow.mjs — job test (excerpt)', fs: 13 }),
    `<div class="tcap">What really happened in smoke (stdout printed first, stderr last)</div>` +
    steps([
      'smoke.sh starts node in the background — not listening yet',
      'First probe refused: curl writes <b>(7) Failed to connect</b> to stderr, retries by itself',
      'Three paths return <b>200</b>, then <b>SMOKE OK</b>',
    ]) +
    box('Look at the exit code, not the word “Failed”', 'That line does not turn the job red.', 'xanh'), 'r46')}
<p class="cap" style="margin:0">bash on a copy of LabFlow — no container, no runner, port 20410. Headers ${TR}; test names = “overlapping bookings clash”, “back-to-back bookings do not”.</p>` },

  { t: 'image: the job’s toolkit', body: `
${cmp(['Written as', 'Meaning', 'Use when'], [
    ['<code>image: node</code>', 'The <b>latest</b> tag — changes without notice', '<span class="do">Avoid</span>'],
    ['<code>image: node:22</code>', 'The 22 line; patch releases inside still change', 'Normal level for CI'],
    ['<code>image: node:22@sha256:…</code>', 'Digest (hash of the content): exactly one image, forever', 'Jobs with secrets, release builds'],
    ['<code>image:</code> + <code>name:</code> + <code>entrypoint: [""]</code>', 'Removes the image’s built-in start command', 'A “single tool” image that will not let the runner open a shell'],
  ], { fs: 18.5, kw: 330, km: '#404040', hm: ['#404040', B, G] })}
${two(box('Who uses image', 'Container executors (Docker, Kubernetes). The <b>shell</b> executor runs on the machine — no image (6.3). No image in the job ⇒ the default set at registration (node:22 in 0.1); on someone else’s runner you do not know it.', 'lam'),
    box('Often forgotten', 'A job image needs <b>sh or bash, plus grep</b> — a shell-less image cannot run script. Your commands must exist too: smoke.sh needs <b>curl</b>, a slimmer image may lose it. Tags vs digests: Docker 3.2.', 'do2'))}` },

  { t: 'default: a job’s own key REPLACES it', body: two(
    yml(`default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - npm ci
  after_script:
    - echo "xong"

lint:
  before_script:
    - node --version
  script:
    - node --check src/server.mjs`, { fs: 15, hl: [10, 11] }) + `<p class="cap" style="margin:0">vi-du-default.yml (excerpt) — also jobs test, kiem-shell, thong-bao.</p>`,
    cmp(['Job', 'image', 'tags', 'before_script', 'after_script'], [
      ['test', fd, fd, fd + '<br><code>npm ci</code>', fd],
      ['lint', fd, fd, fj + '<br><code>node --version</code>', fd],
      ['kiem-shell', fj + '<br>shellcheck', fd, fj + '<br><code>[]</code>', fd],
      ['thong-bao', fj + '<br>alpine:3.22', fd, nn, nn],
    ], { fs: 16, kw: 110, hm: ['#404040', B, B, O, B] }) + `<p class="cap" style="margin:0">02-gop-default.mjs — SIMULATION of documented rules (default, inherit:default); ${TR}.</p>` +
    box('Not merged, not appended', 'lint has its own before_script ⇒ <b>npm ci disappears</b>; image and after_script still come from default.', 'do2'), 'r46') },

  { t: 'Switching default off, item by item', body: two(
    yml(`kiem-shell:
  image: koalaman/shellcheck-alpine:v0.11.0
  before_script: []
  script:
    - shellcheck ci/*.sh

thong-bao:
  inherit:
    default: [tags]
  image: alpine:3.22
  script:
    - echo "pipeline da chay"`, { fs: 16, hl: [3, 8, 9] }) + `<p class="cap" style="margin:0">vi-du-default.yml (rest of the file).</p>`,
    icards([
      ['x', 'before_script: []', 'An empty list switches the preparation off — the shellcheck image has no npm.', B],
      ['tag', 'inherit: default: [tags]', 'Takes only tags. <code>default: false</code> takes nothing, not even the tag ⇒ may stay pending on a runner that only accepts tagged jobs.', O],
    ], 1) +
    box('Trap — “my one before_script line runs after the shared one”', 'Wrong: it <b>replaces</b> it. Symptom: a job that just gained one preparation command goes red, node_modules missing. Copy the shared commands in, or use <code>!reference</code>; check the <b>Full configuration</b> tab.', 'do2'), 'r46') },

  { t: '!reference keeps the shared commands', body: two(
    yml(`.chuan-bi:
  before_script:
    - npm ci

lint:
  before_script:
    - !reference [.chuan-bi, before_script]
    - node --version
  script:
    - node --check src/server.mjs`, { fs: 15.5, hl: [7] }) +
    `<div class="tcap">Job lint now runs</div>` + steps(['<code>npm ci</code> — from .chuan-bi', '<code>node --version</code> — lint’s own', 'its script: <code>node --check src/server.mjs</code>']),
    icards([
      ['eye', '.chuan-bi', 'A hidden job (“preparation”) holding the shared commands.', B],
      ['link', 'YAML anchors (& / *)', 'Insert commands the same way, but only <b>within one file</b>; <code>!reference</code> also works across include.', P],
      ['warn', 'extends does not fix it', 'It merges maps (variables) but <b>replaces whole arrays</b> (before_script) — extends + own before_script still loses npm ci (7.3).', R],
      ['history', 'Deprecated top-level keys', '<code>image:</code>, <code>before_script:</code>, <code>cache:</code> outside default still work. Fixing a red pipeline? Do not tidy them in the same MR.', O],
    ], 1), 'r46') },

  { t: 'before_script, script, after_script: two shells', body: `
${twoShells()}
${cmp(['03-shell.mjs (real bash)', 'What is printed', 'Job result'], [
      ['1. every command OK', 'before: …labflow · script: test labflow · script: done · after: <code>APP=[]</code> status=success', '<span class="xanh">success</span>'],
      ['2. a script command fails', '“this line never prints” is <b>missing</b>; after_script still runs and sees failed', '<span class="do">failed</span>'],
      ['3. before_script fails', 'script never runs — the single shell has already stopped', '<span class="do">failed</span>'],
      ['4. after_script itself fails', 'after: tidy up · after_script exits 1', '<span class="xanh">success</span>'],
    ], { fs: 17.5, kw: 260, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">SIMULATION of a job life cycle with real local bash, not GitLab Runner (skips cancellation and timeouts) — ${TR}.</p>` },

  { t: 'after_script does not always run', body: `
${cmp(['What happens', 'Does after_script run?'], [
      ['script succeeds', '<span class="xanh">Yes</span>'],
      ['script fails (failure type script_failure)', '<span class="xanh">Yes</span>'],
      ['a user cancels while before_script / script is running', '<span class="xanh">Yes</span> (a force cancel skips it)'],
      ['the job times out', '<span class="do">Not by default</span>'],
      ['other failure types (e.g. a runner system failure)', '<span class="do">No</span>'],
    ], { fs: 19, kw: 560, km: '#404040', hm: ['#404040', B] })}
<p class="cap" style="margin:0">Per the GitLab documentation. <code>$CI_JOB_STATUS</code> is success, failed or canceled — meant for after_script.</p>
${icards([
      ['clock', 'Its own time limit', '<b>5 minutes</b> by default (<code>RUNNER_AFTER_SCRIPT_TIMEOUT</code>). To run on overrun: <code>RUNNER_SCRIPT_TIMEOUT</code> below the job timeout (project default <b>60 min</b>).', B],
      ['warn', 'Nothing critical here', 'Rollback, releasing a lock, deleting billable resources: it may not run, and if it fails the job does not turn red.', R],
      ['check', 'Good for', 'Tidying up and printing debugging information — “nice if it happens”.', G],
    ], 3)}` },

  { t: 'YAML trap: a colon turns a command into a map', body: two(
    yml(`vi-du:
  script:
    - echo "Status: ok"
    - echo Status: ok
    - 'echo "Status: ok"'
    - echo xong # dong chu thich
    - |
      echo "dong 1"
      echo "dong 2"
    - >
      echo "mot cau
      viet thanh hai dong"`, { fs: 16.5, hl: [3, 4, 5] }) + `<p class="cap" style="margin:0">bay-yaml.yml</p>`,
    cmp(['#', 'js-yaml sees', 'Value'], [
      ['1', '<span class="do">OBJECT</span>', '<code>{"echo \\"Status":"ok\\""}</code>'],
      ['2', '<span class="do">OBJECT</span>', '<code>{"echo Status":"ok"}</code>'],
      ['3', '<span class="xanh">string</span>', '<code>"echo \\"Status: ok\\""</code>'],
      ['4', '<span class="xanh">string</span>', '<code>"echo xong"</code> — after # is lost'],
      ['5', '<span class="xanh">string</span>', '| keeps each line a command'],
      ['6', '<span class="xanh">string</span>', '&gt; folds lines into one'],
    ], { fs: 16, kw: 40, hm: ['#404040', B, B] }) + `<p class="cap" style="margin:0">Real js-yaml — ${TR} (ĐỐI TƯỢNG = object, chuỗi = string).</p>` +
    box('Fix', '“: ” is read as key: value; a quote in the middle does not help. Wrap the <b>whole command</b> in single quotes (line 3). Duplicate job “test”: js-yaml says <i>duplicated mapping key</i> — GitLab’s reader may not. Do not count on an error.', 'do2'), 'r46') },

  { t: 'Three layers of checking', body: two(
    layers([
      { t: '1 · YAML syntax', s: 'indentation, brackets, quotes — any YAML reader', i: 'file', mau: B },
      { t: '2 · GitLab rules (CI Lint)', s: 'keyword names and types, stages exist, needs points at real jobs, includes merge', i: 'search', mau: O },
      { t: '3 · A real run', s: 'image exists, command in it, runner with the tag, tests pass', i: 'play', mau: G },
    ], { kw: 0, doc: true }) +
    box('Trap — “CI Lint is green, so the pipeline will be green”', 'Lint runs none of your commands: a mistyped image, a missing curl, a wrong tag or a forgotten lockfile all slip past layer 2.', 'do2'),
    cmp(['sai.gitlab-ci.yml', '05-soat.mjs finding'], [
      ['<code>image: node:22</code> at top level', 'warning: deprecated, move into default'],
      ['test: <code>scripts:</code>', 'test: missing script (or trigger)'],
      ['build: <code>stage: build</code>', 'stage “build” is not in stages'],
      ['smoke: <code>- echo Status: ok</code>', 'a script line is not a string: <code>{"echo Status":"ok"}</code>'],
      ['deploy: <code>needs: [Test]</code>', 'needs “Test” but no job has that name (case-sensitive)'],
    ], { fs: 16, kw: 230, km: '#404040', hm: ['#404040', R] }) + `<p class="cap" style="margin:0">js-yaml reads the file happily. SIMULATION, not CI Lint; the lesson’s own messages — ${TR}. The correct .gitlab-ci.yml: no findings.</p>`, 'r46') },

  { t: 'Pipeline editor and the CI Lint API', body: two(
    cmp(['Tab', 'Purpose'], [
      ['Edit', 'Change the file; syntax checked as you type'],
      ['Visualize', 'Stages, jobs and needs lines as a picture'],
      ['Validate', 'Simulate creating the pipeline; CI Lint for a pasted sample'],
      ['Full config.', 'After include, extends, anchors; rules as a push to default'],
    ], { fs: 16, kw: 100, hm: ['#404040', O] }) +
    box('Trap — the editor’s commit box', 'Defaults to the <b>default branch</b>: commit without renaming and you push straight to main (if allowed).', 'do2'),
    sh(`read -rs GITLAB_TOKEN        # paste the token and press Enter
PROJECT_ID=12345             # the numeric ID on the project's main page
TEP=.gitlab-ci.yml           # the file to check
jq --null-input --arg yaml "$(<"$TEP")" '{content: $yaml}' |
  curl -sS --request POST \\
    --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \\
    --header "Content-Type: application/json" \\
    --data @- "https://gitlab.com/api/v4/projects/$PROJECT_ID/ci/lint" |
  jq '{valid, errors, warnings}'
unset GITLAB_TOKEN`, { title: 'reference — not run (the authoring machine does not call GitLab)', fs: 12.5 }) +
    box('You should see', 'Correct file: <code>valid</code> true, empty errors · <code>TEP=../b62/sai.gitlab-ci.yml</code>: valid false, errors listed. The token is read silently, then unset. <code>glab ci lint --dry-run</code> does the same.', 'lam'), 'r46') },

  { t: 'A red job: what to read, what not to switch on', body: two(
    steps([
      'Which <b>runner</b> took it',
      'Which <b>image</b> was pulled',
      'The <b>last command</b> printed before the error',
      'The <b>exit code</b>',
    ]) +
    box('Recognise for now', '<code>timeout</code> (the job’s time limit) and <code>retry</code> (re-run up to 2 times, default 0) — lesson 7.5. Same triage as a red GitHub run.', 'lam'),
    icards([
      ['eye', 'CI_DEBUG_TRACE: "true"', 'Prints every detail — including the content of all variables and secrets the job has. The docs call it a <b>serious security risk</b>.', R],
      ['bug', 'curl … | bash in before_script', 'Hands command execution to someone else’s server. 2021: Codecov’s Bash Uploader was modified to send CI environment variables out; customers rotated all secrets.', O],
      ['shield', 'Defence', 'Images that already contain the tools, pinned versions, checksum of downloaded files.', G],
    ], 1), 'r46') },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('Green at one layer ≠ green at the next', '<b>18/08/2026</b>: the backend image built, pushed and swapped green — then restarted forever; API <b>502</b> for about seven minutes. A green Lint is one layer too.', 'do2') +
    box('VPS + script still enough…', '…for one person, few deploys, nobody reviewing build commands — cuongthai.com today (GitHub Actions + deploy-nha.sh).', 'lam') +
    box('.gitlab-ci.yml earns its place', 'Several people push, every MR tested alike, a record of who ran what.', 'xanh'),
    icards([
      ['git', 'Reviewed via MR', 'Reviewers also read Full configuration — the real job may come from an include.', B],
      ['lock', 'Pinned images', 'A version line at least, sensitive jobs a digest; often an internal registry.', G],
      ['file', 'Small default', 'Long commands live in repo scripts (ci/smoke.sh): runnable on a laptop, shellcheck-able.', O],
      ['search', 'Intern tasks', 'Fix a red job, add lint, move deprecated keys into default. First: what does it inherit?', P],
    ], 1), 'r46') },

  { t: 'Interviewers will ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Minimum a GitLab job needs?', 'A name and script (or trigger); no stage ⇒ test; a runner whose tags match.', 'No image? → executor’s default image; shell runs on the machine', 'stages and image are mandatory'],
    ['Intern', 'default and job both have before_script?', 'The job’s replaces it entirely — no appending.', 'Take nothing from default? → <code>inherit: default: false</code>', '“both run, shared first”'],
    ['1–2 yrs', 'after_script vs script — roll back there?', 'Separate shell, no exports, failure does not change the result, skipped on some failures and on timeout; rollback = an explicit visible step.', 'Good for? → cleanup, debug output', 'A guaranteed finally'],
    ['3+ yrs', 'Stop a CI change breaking every consumer?', 'Version and pin shared config; template project has its own pipeline; lint + simulate via API; upgrade one project at a time.', 'Green lint enough? → no, run on a sample project', 'Editing the branch everyone points at'],
  ], { fs: 17, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>A top-level key that is not a global keyword is a <b>job</b>; a normal job must have <code>script</code></li>
<li><b>npm ci</b> needs a lockfile in sync with package.json, and removes the old node_modules</li>
<li><b>image</b> picks the environment for container executors — pin a version, never leave latest</li>
<li><b>default does not merge</b>: a keyword the job declares replaces the whole default</li>
<li>before_script + script share a shell; <b>after_script</b> is separate, does not change the result, does not always run</li>
<li>Readable YAML, a green Lint and a green real run are <b>three different things</b></li>
</ul>
${box('Next', '<b>6.3 — Runners</b>: shared, group and project runners; the shell, docker and kubernetes executors.', 'lam')}` },
]);
