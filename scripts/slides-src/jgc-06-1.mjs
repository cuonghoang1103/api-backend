/**
 * jgc-06-1 — Jenkins & GitLab CI · Chapter 6 · Lesson 6.1 "If you took GitHub Actions: GitLab CI in ten minutes"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s06-gitlab-ci-fundamentals.mjs › jgc-6-1-neu-da-hoc-gha.
 * YAML / lệnh chép nguyên từ bài. Output 01-ke-hoach.mjs, 02-shell.sh, mô phỏng biến, kiểm cú pháp: in TIẾNG VIỆT ⇒ vẽ lại bảng/hình
 * tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". git push lên GitLab: bài ghi "Not run" ⇒ terminal "reference".
 */
import { lamDeck, yml, sh, two, box, c, icards, cmp, layers, flow, glPipe, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-06-1', code: 'JGC 6.1', title: 'If you took GitHub Actions: GitLab CI in ten minutes', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const yes = '<span class="xanh">✓</span>', no = '<span class="do">—</span>';

/* GitHub (mỗi run: một tiến trình) vs GitLab (before_script + script một shell, after_script shell riêng). */
const shells = () => {
  const W = 1110, H = 236;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${hx(m)}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 12}" y="${y + 24}" font-size="16" font-weight="800" fill="${m}">${t}</text>` +
    (s2 ? `<text x="${x + 12}" y="${y + 48}" font-family="Menlo,monospace" font-size="14" fill="#333">${s2}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="20" font-size="19" font-weight="800" fill="#404040">GitHub Actions</text>`;
  s += bx(0, 34, 530, 62, B, 'run: step 1 — shell process #1', 'cd web; export MOI_TRUONG=staging');
  s += bx(0, 106, 530, 62, B, 'run: step 2 — shell process #2', 'echo folder + MOI_TRUONG');
  s += `<text x="0" y="200" font-size="17" fill="#333">prints <tspan font-weight="700" fill="${R}">folder: root · MOI_TRUONG=empty</tspan></text>`;
  s += `<text x="0" y="224" font-size="15" fill="#666">the cd and export died with process #1</text>`;
  s += `<text x="580" y="20" font-size="19" font-weight="800" fill="#404040">GitLab CI</text>`;
  s += `<rect x="580" y="34" width="530" height="134" rx="12" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/>`;
  s += `<text x="594" y="58" font-size="16" font-weight="800" fill="${G}">ONE shell: before_script + script</text>`;
  s += `<text x="594" y="86" font-family="Menlo,monospace" font-size="14" fill="#333">cd web; export MOI_TRUONG=staging</text>`;
  s += `<text x="594" y="110" font-family="Menlo,monospace" font-size="14" fill="#333">echo folder + MOI_TRUONG</text>`;
  s += `<text x="594" y="150" font-size="16" fill="#333">prints <tspan font-weight="700" fill="${G}">folder: web · MOI_TRUONG=staging</tspan></text>`;
  s += bx(580, 176, 530, 56, R, 'after_script — a NEW shell', '');
  s += `<text x="830" y="210" font-size="15" fill="#333">prints <tspan font-weight="700" fill="${R}">folder: root · empty</tspan></text>`;
  return s + '</svg>';
};

/* Artifact tự tải: notify nhận smoke.log dù không ai xin. */
const artFig = () => {
  const W = 540, H = 210;
  const MK = `<marker id="af" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const job = (x, y, t, m, sub) => `<rect x="${x}" y="${y}" width="150" height="56" rx="28" fill="#fff" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 75}" y="${y + (sub ? 24 : 34)}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    (sub ? `<text x="${x + 75}" y="${y + 44}" text-anchor="middle" font-family="Menlo,monospace" font-size="12.5" fill="#555">${sub}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  ['test', 'smoke', 'notify'].forEach((t, i) => { s += `<text x="${i * 195 + 75}" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#404040">stage ${t}</text>`; });
  s += job(0, 40, 'test', G) + job(195, 40, 'smoke', G, 'smoke.log') + job(390, 40, 'notify', B);
  s += `<path d="M345,82 C380,150 430,150 462,100" fill="none" stroke="${N}" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#af)"/>`;
  s += `<text x="270" y="140" text-anchor="middle" font-size="15" fill="${N}" font-weight="700">downloaded automatically</text>`;
  s += `<rect x="0" y="160" width="${W}" height="44" rx="10" fill="#fff7ef" stroke="${O}" stroke-width="1.6"/>`;
  s += `<text x="${W / 2}" y="188" text-anchor="middle" font-size="16" fill="#333">GitHub: nothing arrives without <tspan font-family="Menlo,monospace">download-artifact</tspan></text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — GitLab CI fundamentals', bai: '6.1' }, [
  { cover: true, t: 'GitLab CI in ten minutes', sub: 'If you took GitHub Actions: same words —<br>job, runner, YAML — different defaults.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Read a <b>.gitlab-ci.yml</b> with your GitHub Actions knowledge</li>
<li>Port a small workflow — and name <b>five places</b> where a port that “looks the same” behaves differently:</li>
</ul>
${icards([
    ['layers', 'Stage order', 'needs becomes stages', B],
    ['file', 'Artifacts', 'downloaded for you', O],
    ['term', 'The shell', 'one shell for script', G],
    ['key', 'Variables', 'every job sees them', R],
    ['merge', 'Merge requests', 'need configuration', P],
  ], 5)}
${box('First week of an internship', 'The client project lives on GitLab. Your mentor: “your GitHub pipeline has test and smoke, rebuild it here the same way”. Both use YAML, both say <b>job</b> — so habits travel across unchanged, and that is where it goes wrong.', 'lam')}` },

  { t: 'An analogy: the work board in a workshop', body: `
${icards([
    ['file', '.gitlab-ci.yml', 'The plan for the day, pinned by the door.', B],
    ['layers', 'stage', 'A shift. Tickets for the next shift are pinned only after every ticket of the previous shift finished well.', O],
    ['tag', 'job', 'A work ticket pinned to the board.', G],
    ['user', 'runner', 'A casual worker: walks up to the board, asks whether a ticket matches their skills, hands in the result.', N],
  ], 2)}
${two(box('Familiar', 'The runner <b>pulls</b> work — GitHub Actions 13.1 showed the same thing.', 'xanh'),
    box('Unfamiliar', 'The <b>shift</b>: a later stage waits for the whole earlier one.', 'do2'))}` },

  { t: 'The ten-minute card (1/2)', body: `
${cmp(['', 'GitHub Actions', 'GitLab CI', 'The difference'], [
    ['file', 'many files in <code>.github/workflows/</code>', 'one <code>.gitlab-ci.yml</code> at the repo root', 'Path changeable in Settings; split with <code>include</code>'],
    ['run', 'workflow run', 'pipeline', '<code>workflow:rules</code> decides whether a pipeline is created'],
    ['unit', 'job', 'job (a top-level key)', 'No parent <code>jobs:</code> key'],
    ['commands', 'steps / <code>run:</code>', '<code>script:</code> (a list)', 'One shell for the whole list'],
    ['machine', '<code>runs-on</code>', '<code>tags</code>', 'Runner must have <b>every</b> tag asked for'],
    ['order', '<code>needs</code>', 'stages (+ <code>needs</code> as shortcut)', 'Default order follows stages'],
    ['code', '<code>actions/checkout</code>', 'nothing to write', 'Runner fetches code before script'],
    ['tools', '<code>actions/setup-node</code>', '<code>image: node:22</code>', 'A container image (Docker / Kubernetes runners)'],
  ], { fs: 17.5, kw: 120, hm: ['#404040', '#404040', O, B] })}` },

  { t: 'The ten-minute card (2/2)', body: `
${cmp(['', 'GitHub Actions', 'GitLab CI', 'The difference'], [
    ['env', '<code>env</code>', '<code>variables</code>', 'Nearly one to one'],
    ['secrets', '<code>secrets.X</code>', 'CI/CD variables (UI)', 'Jobs already see them; nothing to declare'],
    ['when', '<code>on:</code> and <code>if:</code>', '<code>rules</code>, <code>workflow:rules</code>', 'Lesson 6.4'],
    ['reuse', '<code>uses:</code>', 'include, templates, components', 'Merges configuration, does not call a step'],
    ['files', 'upload / download-artifact', '<code>artifacts</code>', 'Upload declared; download automatic'],
    ['values', '<code>$GITHUB_OUTPUT</code>', '<code>artifacts:reports:dotenv</code>', 'KEY=value file ⇒ env var in later jobs'],
    ['soft fail', '<code>continue-on-error</code>', '<code>allow_failure: true</code>', 'Neither blocks nor turns pipeline red'],
    ['on failure', '<code>if: always()</code> / <code>failure()</code>', '<code>when: always</code> / <code>on_failure</code>', 'Default: no run after a red stage'],
    ['one at a time', '<code>concurrency:</code>', '<code>resource_group:</code>', 'Same group queues up (lesson 8.2)'],
  ], { fs: 16.5, kw: 120, hm: ['#404040', '#404040', O, B] })}
${box('Learn their faces for later', 'strategy.matrix ↔ <code>parallel:matrix</code> (7.1) · cache (7.2) · services, <code>interruptible</code> (7.5) · environment (8.2). A job’s time limit follows the project setting, <b>60 minutes</b> by default — override with <code>timeout</code>.', 'lam')}` },

  { t: 'The path of one push', to: true, body: `
${flow([
    { t: '1 · push', s: 'GitLab reads .gitlab-ci.yml', mau: B },
    { t: '2 · pipeline', s: 'jobs placed into stages', mau: O },
    { t: '3 · runner asks', s: 'takes a job with matching tags', mau: N },
    { t: '4 · job runs', s: 'code, artifacts, scripts', mau: G },
    { t: '5 · next stage', s: 'only if previous succeeded', mau: P },
  ], { h: 120, fs: 19 })}
${two(steps([
    'GitLab reads <code>.gitlab-ci.yml</code> (and every included file) <b>from that commit</b>',
    'First-stage jobs are <b>pending</b> — waiting to be taken',
    'The job: fetch code → download artifacts → <code>before_script</code> + <code>script</code> → <code>after_script</code>',
    'Exceptions to step 5: jobs with <code>needs</code> or their own conditions',
  ]),
    box('No checkout — but a shallow clone', 'You usually get only the latest few commits: a new project has a default depth of <b>20</b>. Need the full history (a version computed from tags)? Set <code>GIT_DEPTH: "0"</code>.', 'do2'), 'r64')}` },

  { t: 'stages: an implicit “needs”', body: `
${glPipe([
    { t: 'stage test', jobs: [{ t: 'unit', st: 'ok' }, { t: 'lint', st: 'ok' }] },
    { t: 'stage smoke', jobs: [{ t: 'smoke', st: 'run' }] },
    { t: 'stage notify', jobs: [{ t: 'notify', st: 'wait' }] },
  ], { jh: 50 })}
${two(layers([
    { t: 'same stage', s: 'jobs run in parallel, if there are enough runners', i: 'layers', mau: B },
    { t: 'later stage', s: 'waits for ALL jobs of earlier stages', i: 'clock', mau: O },
    { t: 'one job fails', s: 'later stages do not start', i: 'x', mau: R },
  ], { kw: 0 }),
    box('Two defaults to memorise', 'No <code>stages</code> list ⇒ <code>.pre, build, test, deploy, .post</code>.<br>A job without <code>stage</code> ⇒ goes into <b>test</b>.', 'do2') +
    box('', 'GitHub Actions: jobs without <code>needs</code> run in parallel (GitHub Actions 2.2).', 'lam'))}
<p class="cap" style="margin:0">Illustration — job names unit / lint are examples.</p>` },

  { t: 'A “quick” port that drops needs', body: two(
    `<div class="tcap">ci.yml (GitHub Actions, checked with actionlint)</div>` +
    glPipe([{ t: 'needs chain', jobs: [{ t: 'test', st: 'ok' }] }, { t: '', jobs: [{ t: 'smoke', st: 'ok' }] }, { t: '', jobs: [{ t: 'notify', st: 'ok' }] }],
      { w: 520, needs: [['test', 'smoke'], ['smoke', 'notify']], jh: 46 }) +
    box('The author’s reasoning', '“GitLab runs things in order anyway” — copies the commands, drops <code>needs</code>. smoke still uploads <code>smoke.log</code> with <code>if: always()</code>.', 'do2') +
    box('', 'The YAML is perfectly fine. <b>The ordering is gone.</b>', 'xanh'),
    yml(`default:
  image: node:22
  tags: [jgc-lab]

test:
  script:
    - ./ci/test.sh

smoke:
  script:
    - ./ci/smoke.sh > smoke.log 2>&1
  artifacts:
    when: always
    paths: [smoke.log]
    expire_in: 1 week

notify:
  script:
    - echo "pipeline xong"`, { fs: 15 }) + `<p class="cap" style="margin:0">port-voi.gitlab-ci.yml (“hasty port”) — “pipeline xong” = “pipeline finished”.</p>`, 'r46') },

  { t: 'Program 01: the order is gone', body: `
${two(`<div class="tcap">port-voi.gitlab-ci.yml</div>` + glPipe([{ t: 'stage test', jobs: [{ t: 'test', st: 'run' }, { t: 'smoke', st: 'run' }, { t: 'notify', st: 'run' }] }], { w: 300, jh: 34, gap: 6, hh: 34 }),
    `<div class="tcap">.gitlab-ci.yml (fixed)</div>` + glPipe([{ t: 'test', jobs: [{ t: 'test', st: 'ok' }] }, { t: 'smoke', jobs: [{ t: 'smoke', st: 'ok' }] }, { t: 'notify', jobs: [{ t: 'notify', st: 'ok' }] }], { w: 640, jh: 40, hh: 34 }) +
    `<p class="cap" style="margin:0">SIMULATION of documented rules (not GitLab; ignores rules, free runners, durations) — Node 26.8.1, ${TR}.</p>`, 'r37')}
${cmp(['node 01-ke-hoach.mjs …', 'port-voi.gitlab-ci.yml', '.gitlab-ci.yml'], [
    ['stages', 'stage test: test + smoke + notify <span class="do">(run AT THE SAME TIME if enough runners)</span>', 'stage test: test · stage smoke: smoke · stage notify: notify'],
    ['artifacts each job downloads', 'test ← nothing · smoke ← nothing · notify ← nothing', 'test ← nothing · smoke ← nothing · notify ← <b>smoke.log (from smoke)</b>'],
  ], { fs: 17, kw: 190, hm: ['#404040', R, G] })}
${box('Trap — “jobs run in the order I wrote them”', '“pipeline xong” may print while tests run — as a deploy, untested code ships. Only stages and needs decide order: declare stages, give every job one, check the graph.', 'do2')}` },

  { t: 'The fix: declare the shifts', body: `
${two(yml(`stages: [test, smoke, notify]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  PORT: "3000"

test:
  stage: test
  script:
    - ./ci/test.sh`, { fs: 16, hl: [1, 11] }),
    yml(`smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh > smoke.log 2>&1
  artifacts:
    when: always
    paths: [smoke.log]
    expire_in: 1 week

notify:
  stage: notify
  script:
    - echo "pipeline xong"`, { fs: 16, hl: [2, 11] }))}
<p class="cap" style="margin:0">.gitlab-ci.yml — the fixed version, one file shown in two halves.</p>
${box('A job should not wait for the whole shift?', 'That is <code>needs</code>: “when dish A is done, start dish B now” — it runs as soon as the named jobs finish, even within the same stage. Designing a DAG is lesson 7.1.', 'lam')}` },

  { t: 'Artifacts: GitLab downloads for you', body: two(
    artFig() + box('Two more details', 'Artifacts upload only when the job <b>succeeds</b> — add <code>when: always</code> to keep a failed run’s log (like <code>if: always()</code>). <code>expire_in</code> sets a deletion date so the disk does not slowly fill.', 'lam'),
    cmp(['The receiving job writes', 'It receives artifacts from'], [
      ['nothing', 'every job in <b>earlier stages</b>'],
      ['<code>dependencies: []</code>', 'no job'],
      ['<code>dependencies: [smoke]</code>', 'only smoke'],
      ['<code>needs: [smoke]</code>', 'only the jobs listed in needs'],
    ], { fs: 18.5, kw: 230, hm: ['#404040', B] }) +
    box('Docs advice', 'Do not combine <code>needs</code> and <code>dependencies</code> in one job.', 'do2')) },

  { t: 'Three snags: values, failure, one deploy', body: `
${two(yml(`stages: [build, test, deploy, notify]

build:
  stage: build
  script:
    - echo "APP_VERSION=1.4.$CI_PIPELINE_IID" > build.env
  artifacts:
    reports:
      dotenv: build.env

audit:
  stage: test
  script:
    - npm audit
  allow_failure: true`, { fs: 14.5, hl: [9, 15] }),
    yml(`deploy:
  stage: deploy
  script:
    - echo "deploy $APP_VERSION"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  environment: production
  resource_group: production

notify_failure:
  stage: notify
  script:
    - echo "pipeline hong"
  when: on_failure`, { fs: 14.5, hl: [8, 14] }))}
${flow([
    { t: 'build', s: 'writes APP_VERSION → dotenv', mau: B },
    { t: 'test · audit', s: 'may fail, pipeline carries on', mau: O },
    { t: 'deploy', s: 'reads it, queues on production', mau: G },
    { t: 'notify', s: 'only on failure', mau: R },
  ], { h: 104, fs: 19 })}
<p class="cap" style="margin:0">Example names/commands. Not run on GitLab — YAML syntax read back with js-yaml. “pipeline hong” = “pipeline broken”.</p>` },

  { t: 'Reading the three snags', to: true, body: icards([
    ['link', 'Passing values', 'GitHub: write <code>$GITHUB_OUTPUT</code>, declare outputs, read <code>needs.build.outputs…</code>. GitLab: the receiver declares nothing — it gets dotenv variables of all earlier-stage jobs (or only those in needs / dependencies). Not usable in <code>rules</code>; viewers may read the file ⇒ <b>no secrets in it</b>.', B],
    ['bell', 'Running on failure', '<code>when: always</code> always reports; <code>when: on_failure</code> only on breakage. A failed job with <code>allow_failure: true</code> does <b>not</b> count as a failure — if only audit is red, notify_failure does not run.', R],
    ['lock', 'One deploy at a time', '<code>resource_group: production</code> makes jobs wait for each other, even across pipelines. GitHub cancels the older pending run; GitLab lets jobs wait, by default with no promised order (unordered mode).', G],
    ['x', 'Not the same thing', '<code>interruptible</code> cancels old pipelines that became redundant — a different matter from queuing deploys. Modes: lesson 8.2.', O],
  ], 2) },

  { t: 'script: one shell, not one per step', body: `
${shells()}
${cmp(['02-shell.sh (real bash, not a runner)', 'folder', 'MOI_TRUONG'], [
    ['GitHub Actions style: every run: is a new shell process', 'root folder', 'empty'],
    ['GitLab CI style: before_script + script joined into ONE shell', '<b>web</b>', '<b>staging</b>'],
    ['GitLab after_script: a new shell again', 'root folder', 'empty'],
  ], { fs: 17, kw: 560, hm: ['#404040', B, B] })}
<p class="cap" style="margin:0">Output of 02-shell.sh — ${TR} (“thu muc” = folder, “trong” = empty).</p>` },

  { t: 'pipefail: a green step can turn red', body: `
${sh(`bash -e -c 'false | cat; echo "bash -e: đi tiếp"'
echo "mã thoát: $?"
bash -eo pipefail -c 'false | cat; echo "bash -eo pipefail: đi tiếp"'
echo "mã thoát: $?"`, { title: '02-shell.sh — last block (real bash)', fs: 16 })}
${two(cmp(['Shell', 'Output', 'Exit code'], [
      ['<code>bash -e</code> — GitHub <code>run:</code> on Linux', 'carried on', '<span class="xanh">0</span>'],
      ['<code>bash -eo pipefail</code> — GitLab Runner', '—', '<span class="do">1</span>'],
    ], { fs: 17.5, kw: 300, hm: ['#404040', B, B] }) + `<p class="cap" style="margin:0">${TR} (“đi tiếp” = carried on, “mã thoát” = exit code).</p>`,
    box('Why', 'pipefail fails a whole <code>|</code> chain when a middle command fails. The Runner turns on errexit, and pipefail if the shell supports it. Usually good news: the bug was already there — now it shows.', 'lam'))}
${box('Trap — “after_script can use the variable I just exported”', 'It cannot: new shell — no exported variables, aliases or functions. Write the value to a file in the project folder, or declare it under <code>variables</code>.', 'do2')}` },

  { t: 'Variables and secrets: the job already sees them', body: two(
    icards([
      ['key', 'Settings → CI/CD → Variables', 'Become environment variables of <b>every job</b> by default — an unknown script in a test job can read them too.', R],
      ['lock', 'Protected', 'Exists only in pipelines on protected branches or tags — a key handed only to the production shift.', B],
      ['target', 'Environment scope', 'Reaches only jobs that declare the matching <code>environment</code>.', G],
    ], 1),
    cmp(['Job', 'API_URL', 'DEPLOY_KEY', 'DB_PASSWORD'], [
      ['test on branch feature/x', yes, no, no],
      ['test on main (protected)', yes, `<span class="do">✓ !</span>`, no],
      ['deploy production on main', yes, yes, yes],
    ], { fs: 16.5, kw: 210, hm: ['#404040', B, B, B] }) +
    `<p class="cap" style="margin:0">Simulation, all FAKE — API_URL (not protected, scope *), DEPLOY_KEY (protected, *), DB_PASSWORD (protected, production). ${TR}.</p>` +
    box('Read the middle line', 'Protected filters by <b>branch</b>, not by job type. Scope alone blocks nobody: with an unprotected variable anyone editing the YAML writes <code>environment: production</code>. Block = Protected + protected branches.', 'do2'), 'r46') },

  { t: 'New names, and merge requests', body: `
${cmp(['GitHub Actions', 'GitLab CI', 'Remember'], [
      ['GITHUB_SHA', 'CI_COMMIT_SHA', 'The commit. 8-character form: CI_COMMIT_SHORT_SHA'],
      ['GITHUB_REF_NAME', 'CI_COMMIT_REF_NAME', 'Branch or tag name'],
      ['github.event_name', 'CI_PIPELINE_SOURCE', 'Why the pipeline was created'],
      ['GITHUB_WORKSPACE', 'CI_PROJECT_DIR', 'The folder holding the code'],
      ['GITHUB_TOKEN', 'CI_JOB_TOKEN', 'The job’s pass; the permissions are not the same'],
      ['GITHUB_RUN_NUMBER', 'CI_PIPELINE_IID', 'A per-project counter (roughly equivalent)'],
    ], { fs: 17, kw: 240, km: '#404040', hm: ['#404040', O, B] })}
${two(box('CI_COMMIT_BRANCH is not always there', 'Absent in <b>merge request</b> pipelines (≈ pull request) and in <b>tag</b> pipelines — a condition built on it silently fails to match.', 'do2'),
    box('A merge request gets no pipeline by itself', 'No twin for <code>on: pull_request</code>: use <code>rules</code> / <code>workflow:rules</code> with <code>CI_PIPELINE_SOURCE == "merge_request_event"</code>. Nothing ⇒ only branch/tag pipelines; badly ⇒ two per push (6.4).', 'lam'))}` },

  { t: 'No action calls: include, templates, components', body: `
${two(layers([
      { t: 'local · project', s: 'a file in this repo, or another project pinned with ref', i: 'folder', mau: B },
      { t: 'template · remote', s: 'a template shipped by GitLab, or a file from a URL', i: 'cloud', mau: O },
      { t: 'component', s: 'versions + inputs; find them in the CI/CD Catalog', i: 'puzzle', mau: G },
    ], { kw: 0 }),
    box('Attacker’s view — CVE-2025-30066', 'March 2025: <b>tj-actions/changed-files</b> was injected with code that exposed secrets in CI logs. Same for <code>include:remote</code> or a component at <code>~latest</code>: whoever changes the other end changes your pipeline. Pin a version (SHA strongest), read before upgrading.', 'do2'))}
${yml(`include:
  - local: /ci/lint.yml
  - project: nhom-nen-tang/ci-templates
    ref: v1.4.0
    file: /node/test.yml
  - component: $CI_SERVER_FQDN/nhom-nen-tang/ci-components/node-smoke@1.0.0
    inputs:
      stage: smoke`, { fs: 15 })}
<p class="cap" style="margin:0">Made-up project names; not run (needs GitLab) — syntax read back with js-yaml. An action is a part bolted onto your line; an include photocopies procedure pages into today’s plan — it adds <b>jobs and settings</b>, not a step.</p>` },

  { t: 'Check, then push the fixed version', body: two(
    cmp(['Syntax check (program 03)', 'Result'], [
      ['actionlint ci.yml', 'no errors'],
      ['js-yaml port-voi.gitlab-ci.yml', 'default, test, smoke, notify'],
      ['js-yaml .gitlab-ci.yml', 'stages, default, variables, test, smoke, notify'],
      ['js-yaml vi-du-include.yml', 'include'],
      ['shellcheck 02-shell.sh', 'no errors'],
    ], { fs: 16.5, kw: 250, hm: ['#404040', G] }) + `<p class="cap" style="margin:0">${TR}. js-yaml only proves the files are readable YAML — keywords are checked by <b>CI Lint</b> on GitLab (6.2).</p>`,
    sh(`$ cd jgc-lab/labflow
$ git switch -c thu-6-1
$ cp ../b61/.gitlab-ci.yml .gitlab-ci.yml
$ git commit -am "ci: them stage notify, giu smoke.log"
$ git push origin thu-6-1`, { title: 'reference — not run in the lesson', fs: 15 }) +
    steps([
      'Build → Pipelines: three columns test, smoke, notify, each after the previous is green',
      'smoke offers <code>smoke.log</code>; notify’s log downloads it first',
      'Done: three green jobs, smoke.log has <code>SMOKE OK</code>. Stuck pending? check tag <code>jgc-lab</code> + runner',
    ]), 'r46') },

  { t: 'When NOT to switch — and how companies do it', body: two(
    box('cuongthai.com', 'GitHub Actions for lint + typecheck, <code>deploy-nha.sh</code> to deploy, secrets in an .env on the VPS. Code on GitHub ⇒ moving solves no current pain.', 'lam') +
    box('Worth it when…', 'code lives on GitLab, you must self-host, or want registry + environments by the code.', 'xanh') +
    box('Carry this over', 'Racing deploys of 03/07 and 06/07/2026: a new platform does not fix ordering — one deploy at a time.', 'do2'),
    icards([
      ['git', 'Reviewed like code', '.gitlab-ci.yml changes go through merge requests.', B],
      ['puzzle', 'Shared parts pinned', 'Template project or components, pinned by version per repo.', G],
      ['lock', 'Production secrets', 'Protected + environment scope; a separate production deploy runner.', R],
      ['search', 'Intern tip', 'Look for <code>include</code> first — the red job may not be defined in your repo.', O],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'stages vs needs?', 'Same stage = parallel; the next stage waits for the whole previous one. needs starts a job as soon as exactly its dependencies finish.', 'Where does a job without stage go? → <b>test</b>', 'Jobs run in file order'],
    ['Intern', 'What to watch when porting from GitHub?', 'Ordering, no checkout, image, auto-downloaded artifacts, one shell, new variable names, MR configuration (rules).', 'Why can a green step turn red? → <b>pipefail</b>', '“Only the YAML syntax changes”'],
    ['1–2 yrs', 'No actions — how do you reuse?', 'include (local, project, remote, template, component) + extends; components have versions and inputs.', 'Why pin versions? → else it changes unreviewed', 'A component is a step in a job'],
    ['3+ yrs', 'Keep prod secrets from test jobs?', 'Protected variables, environment scope, protected branches, a dedicated prod runner, short-lived tokens.', 'Is masking enough? → <b>no</b>, the job can send the value elsewhere', '“Not in the log” = safe'],
  ], { fs: 18, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>workflow → <b>.gitlab-ci.yml</b>; job and runner stay; <code>runs-on</code> → <b>tags</b></li>
<li>Default order follows <b>stages</b>; a job without a stage lands in <b>test</b></li>
<li>Later stages <b>download earlier artifacts automatically</b> — narrow with dependencies / needs</li>
<li><code>before_script</code> + <code>script</code> share <b>one shell</b>; after_script is separate; pipefail when supported</li>
<li>Project variables reach <b>every job</b> ⇒ Protected + environment scope</li>
<li>Reuse with <b>include</b> and components — pin versions like actions</li>
</ul>
${box('Next', '<b>6.2 — .gitlab-ci.yml: jobs, stages, script, image</b>: write the file keyword by keyword and validate it with CI Lint.', 'lam')}` },
]);
