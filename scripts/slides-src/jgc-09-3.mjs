/**
 * jgc-09-3 — Jenkins & GitLab CI · Chapter 9 · Lesson 9.3 "Porting to .gitlab-ci.yml, step by step"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s09-porting-one-pipeline-across-three-platfo.mjs
 * › jgc-9-3-sang-gitlab. .gitlab-ci.yml / bash / JSON / lệnh chép nguyên. Output 01-soat, 02-mo-phong, 03-gop-thu, 04-cong-duyet
 * có nhãn TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated"; dòng do script in ra giữ
 * nguyên. GitLab/Runner thật: bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see".
 */
import { lamDeck, yml, sh, two, three, box, icards, cmp, layers, steps, glPipe, timeline, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-09-3', code: 'JGC 9.3', title: 'Porting to .gitlab-ci.yml, step by step', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};

const mainPipe = (st = {}) => glPipe([
  { t: 'test', jobs: [{ t: 'test: [22]', st: 'ok' }, { t: 'test: [24]', st: 'ok' }] },
  { t: 'build', jobs: [{ t: 'build', st: st.build ?? 'ok' }] },
  { t: 'scan', jobs: [{ t: 'scan', st: st.scan ?? 'ok' }] },
  { t: 'deploy', jobs: [{ t: 'deploy ▶', st: st.deploy ?? 'manual' }] },
], { w: st.w ?? 1110, needs: [['test: [22]', 'build'], ['test: [24]', 'build'], ['build', 'scan'], ['scan', 'deploy ▶']], fs: 17 });

export const slides = lamDeck({ chuong: 'Chapter 9 — One pipeline, three platforms', bai: '9.3' }, [
  { cover: true, t: 'Porting to .gitlab-ci.yml,<br>step by step', sub: 'GitLab ships more than Jenkins — the danger is in things<br>that look like GitHub but behave differently.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Move 9.1’s <b>release.yml</b> to .gitlab-ci.yml following GitLab’s <b>official migration guide</b></li>
<li>Where <b>needs</b> differs from GitHub, and how a <b>protected environment</b> replaces reviewers — including on the <b>Free</b> tier</li>
</ul>
${two(box('Analogy: a flat that is already furnished', 'Jenkins (9.2) was a house you build. GitLab also has a safe, a guard and a duty board — but the switches are elsewhere. Reach for the old switch out of habit and the light stays off, or worse, you turn on the stove.', 'lam'),
    box('A hypothetical internship scene', 'The customer moves code to a self-hosted GitLab: “write .gitlab-ci.yml for LabFlow, keep the behaviour”. First task is not YAML: open 9.1’s inventory and ask — <b>is there a runner, which tier</b>?', ''))}
${box('You need', 'jgc-lab, labflow, the GitLab.com project and runner tag <b>jgc-lab</b> (0.1), b91 (9.1); Node 22+, git, bash, shellcheck, js-yaml in jgc-lab. Windows: WSL.', 'xanh')}` },

  { t: 'The target: two kinds of pipeline', body: `
${tw(`<p style="margin:0;font-size:20px"><b>Merge request</b> — trial-merge the target branch, then test. No build, no deploy.</p>` +
    glPipe([{ t: 'test', jobs: [{ t: 'test: [22]', st: 'ok' }, { t: 'test: [24]', st: 'ok' }] }], { w: 300, fs: 17 }),
    box('The gate: someone presses ▶', '<b>Free</b>: a manual job. <b>Premium</b>: plus protected environment approval.', 'lam') +
    box('deploy', 'ci/deploy.sh: SSH, smoke test, rollback — one run at a time.', 'xanh'), '1fr 1fr')}
<p style="margin:0;font-size:20px"><b>Push to main</b> — one SHA-tagged image in the project registry, the same ci/scan.sh (a secret turns it red), a gate, deploy.</p>
${mainPipe()}
<p class="cap" style="margin:0">Illustration — the pipelines the file below should create; purple arcs = needs.</p>` },

  { t: 'GitLab’s official migration guide', body: `
${timeline([
    ['1', 'Migrate the project', ['GitHub Importer or by URL;', 'in the lab: push labflow']],
    ['2', '.gitlab-ci.yml', ['one file at the root,', 'not .github/workflows']],
    ['3', 'Checking jobs', ['results shown in', 'merge requests']],
    ['4', 'Deployment jobs', ['environments, templates,', 'agent for Kubernetes']],
    ['5', 'CI/CD components', ['shared pipeline pieces —', 'after the port']],
    ['6', 'Pipeline efficiency', ['also after the port,', 'not in this MR']],
  ], { h: 236, hl: [0, 1, 2, 3] })}
${tt(['GitHub Actions', 'The GitLab page says', 'For release.yml'], [
    ['env', 'variables', 'IMAGE declared once at the top'],
    ['jobs · steps', 'stages · script', 'Each GitHub job still becomes a GitLab job; script holds its steps'],
    ['on · run', '<span class="do">Not applicable</span>', 'We write workflow:rules (else every push gets a pipeline); commands become a list under script'],
    ['runs-on', 'tags', 'Picks the runner'],
    ['uses', 'include', 'Nothing replaces actions/checkout: GitLab fetches the code before the job'],
  ], { fs: 15.5, w: [150, 170] })}
<p class="cap" style="margin:0">“Migrating from GitHub Actions”, read on 9 December 2026: plan first, prerequisites (learn GitLab, set it up, runners), six steps. Its examples use stages; needs and protected environments are not covered — the hardest steps below.</p>` },

  { t: 'Step 1: four lines of on: become workflow:rules', body: `
${yml(`# LabFlow on GitLab CI, ported from release.yml (lesson 9.1)
workflow:
  auto_cancel:
    on_job_failure: all
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event" && $CI_MERGE_REQUEST_TARGET_BRANCH_NAME == $CI_DEFAULT_BRANCH
      auto_cancel:
        on_new_commit: interruptible
    - if: $CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      auto_cancel:
        on_new_commit: none`, { fs: 14, hl: [6, 9] })}
<p class="cap" style="margin:0">b93/.gitlab-ci.yml (1/4) — prepare b93 like b92: copy b91/ci, release.yml, labflow/src and test; <code>node ../b91/03-mo-phong.mjs &gt; goc.txt</code>.</p>
${two(cmp(['release.yml', 'GitLab condition'], [
      ['pull_request: branches: [main]', 'source is merge_request_event and the target is the default branch'],
      ['push: branches: [main]', 'source is push and CI_COMMIT_BRANCH is the default branch'],
    ], { fs: 16.5, kw: 170, hm: ['#404040', B] }),
    box('No pipeline unless a rule matches (6.4)', 'An MR pipeline has no CI_COMMIT_BRANCH, so the rules never overlap. “Run pipeline” in the UI or a schedule matches neither — the original had neither path either.', 'lam'))}` },

  { t: 'File (2/4): shared settings and hidden jobs', body: `
${yml(`stages: [test, build, scan, deploy]
variables:
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
default:
  tags: [jgc-lab]
.chi-main:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"`, { fs: 13, hl: [6, 7, 8] }) +
    yml(`.docker:
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin`, { fs: 12.5, hl: [10] })}
${two(box('Hidden jobs', '.chi-main (“main only”), .docker: never run; borrowed through <code>extends</code> (7.3).', 'lam'),
    box('bash on Alpine', 'docker:…-cli is Alpine; scan.sh needs bash ⇒ <code>apk add bash</code>.', ''))}` },

  { t: 'File (3/4) and step 2: the test job', body: tw(
    yml(`test:
  stage: test
  image: node:$NODE-bookworm
  parallel:
    matrix:
      - NODE: ["22", "24"]
  interruptible: true
  timeout: 10 minutes
  variables:
    GIT_DEPTH: "0"
  script:
    - |
      if [ "$CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        ./ci/gop-thu.sh "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
      fi
    - ./ci/test.sh
    - ./ci/smoke.sh`, { fs: 14, hl: [4, 5, 6, 7, 10] }),
    icards([
      ['layers', 'parallel:matrix', 'test: [22], test: [24]; NODE works inside image:', B],
      ['clock', 'image: · timeout', 'replace container: and timeout-minutes (≤ runner timeout)', O],
      ['x', 'fail-fast', 'no matrix keyword; closest: auto_cancel on_job_failure: all', R],
      ['sync', 'Cancel old MR runs', 'interruptible: true + on_new_commit: interruptible in the MR rule only', P],
    ], 1), '600px 1fr') },

  { t: 'File (4/4): build, scan, deploy', body: `
${two(yml(`build:
  extends: [.docker, .chi-main]
  stage: build
  needs: [test]
  timeout: 15 minutes
  script:
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

scan:
  extends: [.docker, .chi-main]
  stage: scan
  needs: [build]
  timeout: 10 minutes
  script:
    - mkdir -p "$CI_PROJECT_DIR/.tmp-quet"
    - TMPDIR="$CI_PROJECT_DIR/.tmp-quet" ./ci/scan.sh "$IMAGE"`, { fs: 13.5, hl: [2, 11, 17] }),
    yml(`deploy:
  stage: deploy
  image: node:22-bookworm
  needs: [scan]
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 15 minutes
  script:
    - chmod 400 "$SSH_KEY_FILE"
    - ./ci/deploy.sh "$CI_COMMIT_SHA"`, { fs: 13.5, hl: [5, 6, 7, 8, 12] }))}
<p class="cap" style="margin:0">Not run in this lesson (no GitLab Runner on the authoring machine): parsed with js-yaml, commands checked with shellcheck, job creation simulated below.</p>` },

  { t: 'Try it 1: static checks without GitLab', body: `
${tt(['node 01-soat.mjs', 'stage', 'waits for', 'shellcheck'], [
    ['test: [22] + test: [24]', 'test', 'nobody', '0'],
    ['build', 'build', 'needs test', '0'],
    ['scan', 'scan', 'needs build', '0'],
    ['deploy', 'deploy', 'needs scan', '0'],
    ['.docker before_script (× 2 lines)', '', '', '0 · 0'],
  ], { fs: 18, w: [380] })}
${two(cmp(['Line', 'Prints'], [
      ['top-level keys', 'workflow, stages, variables, default, .chi-main, .docker, test, build, scan, deploy'],
      ['leftover GitHub names', '<span class="xanh">none</span>'],
      ['hasty translation still has', '<span class="do">\${{ github.repository }} GITHUB_SHA GITHUB_STEP_SUMMARY</span>'],
      ['shellcheck ci/*.sh (5 files)', 'exit 0'],
    ], { fs: 15.5, kw: 150, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Really run: Node 26.8.1, shellcheck 0.11.0. ${TR}. 4 files until ci/gop-thu.sh is saved (step 4).</p>`,
    box('Test the checker itself', 'The “hasty translation” line proves the checker can report something — one that never reported anything is not known to be able to.', 'lam') +
    box('Not CI Lint', 'These checks do not replace CI Lint, GitLab’s validator in the Pipeline editor.', 'do2'))}` },

  { t: 'Step 3: needs, and no skipping in a chain', body: tw(
    layers([
      { t: 'test', s: 'two matrix copies — build waits for both', i: 'check', mau: B },
      { t: 'build · needs: [test]', s: 'only present in the push pipeline', i: 'box', mau: O },
      { t: 'scan · needs: [build]', s: 'must carry the SAME condition as build', i: 'search', mau: P },
      { t: 'deploy · needs: [scan]', s: 'same condition, plus when: manual', i: 'rocket', mau: R },
    ], { kw: 0, doc: true, thut: 18 }),
    box('Stages vs needs', 'Stages are kitchen shifts: work changes only when a shift ends. needs is “pour the sauce as soon as it is ready” — a DAG (7.1). A straight line barely speeds up; we still say who waits for whom.', 'lam') +
    box('The biggest difference', 'GitHub skips scan and deploy <b>in a chain</b> behind build’s <code>if</code>. GitLab decides which jobs exist <b>before</b> running anything: if needs points to a job not in the pipeline (no <code>optional: true</code>), the pipeline <b>cannot be created</b>. So build, scan and deploy all carry the condition.', 'do2'), '1fr 1fr') },

  { t: 'Try it 2: three ways of writing it', body: tw(
    tt(['02-mo-phong.mjs part A', 'merge request', 'push main'], [
      ['the lesson’s file', 'test', 'test → build → scan → deploy (manual)'],
      ['translated line by line', '<span class="do">CANNOT BE CREATED: "scan" needs "build" but that job is not in the pipeline</span>', 'test → build → scan → deploy (manual)'],
      ['“fixed” with optional', '<span class="do">test → scan → deploy (manual)</span>', 'test → build → scan → deploy (manual)'],
    ], { fs: 15.5, w: [150] }) +
    `<p class="cap" style="margin:0">SIMULATION, not GitLab — understands workflow:rules, rules:if (== and &&), extends, needs/optional, when: manual. ${TR}.</p>` +
    box('On a real GitLab', 'The “fixed” scan would most likely go red (no image with that tag), so deploy never runs — the gate holds by <b>accident</b>. If the registry has that tag, scan is green and ▶ appears in the MR.', 'do2'),
    steps([
      '<b>Cause: conditions lost</b> — scan and deploy are in every pipeline, MRs included; build is not',
      '<b>Symptom: cannot be created</b> — scan needs the absent build; the error is holding the two jobs back',
      '<b>“Fix” with optional on scan</b> — error gone: test, scan, deploy. Cause untouched',
      '<b>Real fix</b> — give scan and deploy their conditions back; no optional needed',
    ]), '1fr 420px') },

  { t: 'Trap: optional: true, and the reject button', body: `
${box('Trap — “adding optional: true fixes the needs error”', '<code>optional: true</code> means “run even if that job is missing”. It adds no job; it only removes the error that was telling you a job is present where the job it needs is absent. <b>Avoid it</b>: give every job in one chain the same condition (.chi-main and the same if). Use optional only when the job is still correct without the other.', 'do2')}
${two(tt(['02-mo-phong.mjs part B', 'vs GitHub'], [
      ['PR into main, tests green', 'match'],
      ['PR into main, test red', 'match'],
      ['push main, approved', 'match'],
      ['push main, approval rejected', '<span class="do">DIFFERS</span>'],
      ['push main, scan finds a secret', 'match'],
      ['push branch feature/x', 'match'],
      ['<b>matching the original</b>', '<b>5/6</b>'],
    ], { fs: 16, w: [290] }) + `<p class="cap" style="margin:0">SIMULATION — ${TR}.</p>`,
    cmp(['Rejected approval', 'deploy job'], [
      ['GitHub', 'rejected'],
      ['GitLab Free', '<span class="do">waiting for a click</span>'],
    ], { fs: 18, kw: 150, hm: ['#404040', B] }) +
    box('No “reject” on a Free manual job', 'To not deploy you simply do not press; the pipeline stays <b>blocked</b>. Production is unchanged, but the behaviour differs — write it down.', 'lam'))}` },

  { t: 'Step 4: an MR pipeline tests only the source', body: `
${sh(`#!/usr/bin/env bash
# Usage: ci/gop-thu.sh <target-branch>. TRIAL-merges the target into the checked-out code, pushes nothing.
set -euo pipefail
dich="\${1:?thieu nhanh dich}"
git fetch -q origin "$dich"
if ! git -c user.name=ci -c user.email=ci@example.com merge -q --no-edit FETCH_HEAD >/dev/null 2>&1; then
  echo "GOP HONG: xung dot, hoac clone nong nen thieu to tien chung"
  exit 1
fi
echo "DA GOP THU voi $dich"`, { title: 'b93/ci/gop-thu.sh — then chmod +x ci/gop-thu.sh', fs: 13 })}
${tw(tt(['03-gop-thu.mjs', 'shallow clone (depth 1)', 'full history'], [
      ['node --test on the feature head', '<span class="xanh">exit 0</span>', '<span class="xanh">exit 0</span>'],
      ['gop-thu.sh main', '<span class="do">exit 1</span>: GOP HONG: xung dot, hoac clone nong nen thieu to tien chung', '<span class="xanh">exit 0</span>: DA GOP THU voi main'],
      ['node --test after the trial merge', '—', '<span class="do">exit 1</span>'],
    ], { fs: 15, w: [190] }) + `<p class="cap" style="margin:0">Really run with git. Labels ${TR}; script lines verbatim.</p>`,
    box('Why', 'Plain MR pipelines run on the source branch only; merged results pipelines are Premium/Ultimate. Shallow clone (depth 20 by default) lacks the common ancestor ⇒ <code>GIT_DEPTH: "0"</code>.', 'lam'), '1fr 400px')}` },

  { t: 'Step 5: a new registry and a new token', body: tw(
    tt(['release.yml', '.gitlab-ci.yml'], [
      ['ghcr.io/…:$GITHUB_SHA', '$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA'],
      ['secrets.GITHUB_TOKEN', 'CI_REGISTRY_USER / CI_REGISTRY_PASSWORD, provided to each job'],
      ['permissions: packages: write', '<span class="do">no per-job block found that matches</span>'],
      ['The machine has docker and bash', 'docker:…-cli image + a dind service; install bash'],
      ['GITHUB_STEP_SUMMARY', 'Dropped; the image name is in the build log'],
    ], { fs: 16, w: [220] }) +
    box('TMPDIR under $CI_PROJECT_DIR', 'The daemon lives in the service container and cannot see the job’s /tmp (dind docs: mount inside the working directory). Forget it ⇒ the scanner may get an <b>empty folder</b> and go falsely green (9.2). T5 proves it.', 'do2'),
    box('Outside the file', 'The VPS now pulls from GitLab’s registry: a <b>deploy token</b> with registry read only, and the new image address in the server script (8.3).', 'lam') +
    box('Permissions are wider', 'The job token has the triggering user’s access; CI_REGISTRY_USER can read <b>and write</b> the registry. An MR author can overwrite an image tag. Ticket it; consider protected container tags and deploying by digest.', 'do2'), '1fr 430px') },

  { t: 'Step 6: secrets and variables', body: `
${tt(['Name', 'Type', 'Protected', 'Environment scope', 'Replaces'], [
    ['SSH_KEY_FILE', 'File', 'Yes', 'production', 'DEPLOY_SSH_KEY'],
    ['KNOWN_HOSTS_FILE', 'File', 'Yes', 'production', 'DEPLOY_KNOWN_HOSTS'],
    ['DEPLOY_HOST', 'Variable', 'Yes', 'production', 'vars.DEPLOY_HOST'],
    ['APP_URL', 'Variable', 'Yes', 'production', 'vars.APP_URL'],
  ], { fs: 19 })}
<p class="cap" style="margin:0">Settings → CI/CD → Variables, exactly the names ci/deploy.sh expects — the original’s printf lines that write keys to files are no longer needed.</p>
${three(box('File variable', 'GitLab writes the value to a temp file; the variable holds its path. <code>chmod 400</code> because SSH refuses a key others can read. Keep a newline after the last line.', 'lam'),
    box('Protected', 'Only given to protected branches or tags — the layer that guards the key. Protect main first.', 'xanh'),
    box('Scope is an extra layer only', 'Whoever edits the CI file can write <code>environment: production</code> themselves (7.4).', 'do2'))}` },

  { t: 'Step 7: protected environment vs reviewers', body: tw(
    layers([
      { t: 'Free · CI file', s: 'when: manual + allow_failure: false — the job waits, pipeline blocked', mau: B },
      { t: 'Free · protected branch', s: 'running a manual job needs permission to merge to that branch', mau: B },
      { t: 'Free · protected variables', s: 'the key only reaches jobs on protected branches', mau: B },
      { t: 'Premium · protected environment', s: 'Allowed to deploy: only those users (and admins) run the job', mau: P },
      { t: 'Premium · deployment approvals', s: 'a required number of approvals; can be rejected', mau: P },
    ], { kw: 0, doc: true }),
    box('NOT equivalent on Free: the key does not wait', 'A Protected variable scoped to production reaches <b>every</b> job on main declaring <code>environment: production</code> — even automatic ones. A merged extra job <b>bao-cao</b> could read $SSH_KEY_FILE while nobody pressed ▶. when: manual holds only its own job.', 'do2') +
    box('Limit it on Free', 'Review every change to .gitlab-ci.yml, includes and ci/ before merge; narrow who may merge into main. Team process, not a machine block — ticket it.', 'lam'), '1fr 1fr') },

  { t: 'Premium approvals, simulated', body: `
${tw(yml(`{
  "nguoi": ["an", "binh", "dung"],
  "duocMergeVaoMain": ["binh", "dung"],
  "nguoiKichHoat": "binh",
  "moiTruong": {
    "duocDeploy": ["binh", "dung"],
    "nguoiDuyet": ["binh", "dung"],
    "canDuyet": 1,
    "choTuDuyet": false
  }
}`, { fs: 14 }) +
    `<p class="cap" style="margin:0">cong.json (“gate”): people, who may merge to main, who triggered, the environment’s deployers, approvers, approvals needed, self-approval allowed.</p>`,
    tt(['node 04-cong-duyet.mjs', 'Result'], [
      ['<b>Free</b> — can press ▶: an · binh · dung', '<span class="do">no</span> · <span class="xanh">yes</span> · <span class="xanh">yes</span>'],
      ['<b>Premium</b>, 1 approval: binh presses ▶', 'blocked, not enough approvals'],
      ['an approves', 'not recorded, not an approver'],
      ['binh approves', '<span class="do">not recorded, triggered the pipeline</span>'],
      ['dung approves', '<span class="xanh">recorded (1/1)</span>'],
      ['job state after approval', 'still waiting for ▶'],
      ['binh presses ▶', '<span class="xanh">job runs</span>'],
    ], { fs: 15.5, w: [290] }) +
    `<p class="cap" style="margin:0">SIMULATION, not GitLab — binh just merged into main; deploy is waiting. ${TR}.</p>`, '400px 1fr')}
${icards([
    ['user', 'Triggerer cannot approve', 'by default — the reverse of GitHub', P],
    ['play', 'Approving ≠ running', 'someone still presses ▶', O],
    ['shield', 'Administrators', 'approve or reject all', R],
    ['warn', 'Free: binh can deploy', 'no second person enforced', B],
  ], 4)}` },

  { t: 'resource_group, outdated jobs and rollback', body: `
${two(box('resource_group: production', 'replaces <code>concurrency: production</code> (8.2): only <b>no simultaneous runs</b>. Default unordered mode promises no order — an older deploy job may still run after the newer one.', 'lam'),
    box('“Prevent outdated deployment jobs”', 'Settings → CI/CD → General pipelines stops the old job overwriting the new. Two mechanisms ⇒ T7 tests each on its own, each with two fresh merges.', 'xanh'))}
${tt(['Test', 'Do', 'Must see'], [
    ['T7a · no overlap', 'Press old first, new right after — while the old one still runs (temporarily <code>sleep 60</code> before ci/deploy.sh)', 'New job <b>waiting for resource</b>, then runs'],
    ['T7b · old must not overwrite new', 'Deploy only the new one, wait, then try the old job', '▶ disabled with a message, or job fails as <b>outdated deployment job</b>'],
  ], { fs: 17, w: [200, 0, 330] })}
${box('Rollback by retry', '“Allow job retries for rollback deployments” is on by default, even with outdated jobs blocked. Clear it and that path is locked (revert + new pipeline instead) — decide before an incident. ci/deploy.sh’s own rollback (T6) does not depend on it. “Older” = job start time, not commit time.', 'do2')}` },

  { t: 'Comparing both sides: nine tests on GitLab', body: `
${tt(['ID', 'What to do on GitLab', 'Evidence'], [
    ['T1, T2', 'Merge checks → “Pipelines must succeed”. A green MR, then one with a wrong test.', 'Pipeline link; merge button locked'],
    ['T3, T4', 'Merge; the pipeline stops at deploy. Free: do not press. Premium: press Reject.', 'Tag in the registry; VPS version unchanged'],
    ['T5', 'Main of a practice repo: generate a fake token into src/ before docker build.', 'scan red, deploy does not run'],
    ['T6', 'Practice VPS returns 404 only for the test SHA (9.1).', 'Rollback log, red job'],
    ['T7', '“Prevent outdated deployment jobs” on; (a) and (b) as on the previous slide.', 'No overlap; old job blocked, VPS on the new version'],
    ['T8', 'Tick “MR pipelines may use protected resources” (next slide); job thu-t8 on an ordinary branch, open an MR. Do not merge.', 'Log prints KHONG CO KHOA; state of the box'],
    ['T9', 'Download every job log, search for keys and tokens.', 'Nothing found'],
  ], { fs: 16.5, w: [70, 0, 300] })}
${box('Record and grade', 'b93/ket-qua-gitlab.json — same shape as b91/ket-qua.json (thay + bangChung per test, vocabulary of tieu-chi.json), not the shape of tieu-chi.json. Then <code>cd ../b91 && node 06-nghiem-thu.mjs ../b93/ket-qua-gitlab.json</code>.', 'lam')}` },

  { t: 'T8: may an MR reach the key?', body: tw(
    yml(`thu-t8:
  stage: test
  image: node:22-bookworm
  environment:
    name: production
    action: verify
  script:
    - if [ -n "$SSH_KEY_FILE" ]; then echo "LAY DUOC KHOA"; exit 1; fi
    - echo "KHONG CO KHOA"`, { fs: 14, hl: [4, 5, 6] }) +
    box('The three environment lines matter', 'Variables are scoped to production: without them T8 would “pass” testing nothing. An attacker declares it, so the test must too. <code>action: verify</code>: no deployment recorded.', 'do2') +
    `<p class="cap" style="margin:0">LAY DUOC KHOA = “got the key”, KHONG CO KHOA = “no key”.</p>`,
    `<p style="margin:0;font-size:18px"><b>One file is enough</b>: MR pipelines get protected variables only when <b>all four</b> hold —</p>` +
    cmp(['', 'Condition'], [
      ['1', 'project setting “Allow merge request pipelines to access protected variables and runners”'],
      ['2', 'source and target branches <b>both protected</b>'],
      ['3', 'the user running the pipeline has push or merge access to the target'],
      ['4', 'same project — <b>forks cannot</b>'],
    ], { fs: 15.5, kw: 20, hm: ['#404040', B] }) +
    box('Look at the box', 'T8 still “passes” with it on — the test does not replace looking. Not needed? Off, and record it. Must stay on? No broad protected-branch patterns.', 'lam'), '640px 1fr') },

  { t: 'Running it on your GitLab', body: tw(
    sh(`cd ~/jgc-lab/labflow
git switch main
git switch -c ci/gitlab-port
mkdir -p ci
cp ../b93/.gitlab-ci.yml .
cp ../b93/ci/*.sh ci/
git add .gitlab-ci.yml ci src test Dockerfile .dockerignore package.json
git update-index --chmod=+x ci/*.sh
git commit -m "ci: port release.yml sang GitLab CI"
git push -u origin ci/gitlab-port`, { title: 'reference — not run (no Runner, no Docker, no push on the authoring machine)', fs: 14 }) +
    box('Compute minutes', 'build and scan use GitLab.com runners (tag saas-linux-small-amd64), which may count against your minutes.', ''),
    steps([
      'Pushing the new branch creates <b>no pipeline</b>',
      'An MR into main: only <b>test: [22]</b> and <b>test: [24]</b>; the log has <code>DA GOP THU voi main</code>',
      'After merging: test, build, scan, then <b>deploy waits</b>',
      'No VPS or variables: the job turns red after you press — correct',
    ]) + box('Done when', 'You can record pipeline links for <b>T1</b> and <b>T3</b>.', 'xanh'), '640px 1fr') },

  { t: 'The attacker’s view, and what if…?', body: two(
    box('include is someone else’s code', 'The official table puts <code>uses</code> next to <code>include</code> — the risk comes along. <b>tj-actions/changed-files</b> (CVE-2025-30066, March 2025) exposed secrets in CI logs. An include or component from an unknown project runs on main, where protected variables live.', 'do2') +
    box('Defence', 'No outside include in the migration MR; when needed, pin a SHA or version, read it first, and treat whoever can edit it as someone who can edit your pipeline.', 'xanh'),
    tt(['What if…?', 'Then'], [
      ['No runner can run dind (needs privileged mode)', 'Switch build to another 8.1 method and rewrite scan (scan.sh calls docker). A big change — say so early.'],
      ['“Pipelines must succeed” + an MR into another branch', 'An MR with no pipeline cannot merge; widen the workflow condition or record the difference.'],
      ['Free, and “two people to deploy”', 'Free cannot guarantee it: narrow who merges, review as process — say it is process.'],
      ['Two pipelines deploy the same SHA', 'resource_group only queues. cuongthai.com, 19–20 Aug 2026: concurrency only queued desktop releases; the script needs its own check.'],
    ], { fs: 15.5, w: [200] }), 'r46') },

  { t: 'How companies do it, and cuongthai.com', body: two(
    icards([
      ['git', 'Reviewed like code', 'shared versioned templates or components (7.3)', B],
      ['shield', 'Maintainers own protection', 'branches, variables, environments — a separate ticket', P],
      ['server', 'Separate deploy runner', 'no MR jobs (8.4); the shared jgc-lab tag is for learning', R],
      ['user', 'Interns', 'fix “needs … not in the pipeline”, add scan, run T1–T5', O],
    ], 1),
    box('cuongthai.com', '<code>deploy-nha.sh</code>: built at home, the VPS pulls and swaps, secrets in a .env on the VPS; GitHub Actions only checks. Code on GitHub, one operator — moving to GitLab for this pipeline is not worth it yet.', 'lam') +
    box('Worth it when', 'a customer or team requires GitLab, several people release, or you must record who let which version out.', '') +
    box('Usable today', 'Keep the smoke test, and make sure every gate has turned red at least once.', 'xanh')) },

  { t: 'Interview questions', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / Fresher', 'stages vs needs?', 'Stages run in phases; needs starts a job as soon as its needed jobs finish.', 'Needed job excluded by rules? → no pipeline, unless optional: true', 'The later job is skipped, as on GitHub'],
    ['Intern / Fresher', 'Manual approval in GitLab?', 'when: manual + allow_failure: false on a protected branch; enforced reviewers = protected environment, paid tier.', 'Why allow_failure: false? → blocked, not green without deploying', '▶ = a second person’s approval'],
    ['1–2 yrs', 'What goes wrong most easily when porting?', 'Conditions do not propagate along needs, MRs test the source only, wider job token, tier-dependent reviewers.', 'Why GIT_DEPTH? → shallow clone lacks the common ancestor', 'Only syntax differences'],
    ['3+ yrs', 'An MR can never touch production?', 'Protected branch, variables, prod runner, environment; test with an MR that tries to read the key.', 'Why are rules no security layer? → the MR edits them', '“Masked, so safe”'],
  ], { fs: 18.5, kw: 110, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Follow GitLab’s <b>six migration steps</b> — but its table skips needs and protected environments</li>
<li>No skipping in a chain: every job in a <b>needs</b> chain carries the same condition</li>
<li><b>optional: true</b> does not fix lost rules — it hides the error that revealed them</li>
<li>Plain MR pipelines test the <b>source only</b>; merging yourself needs full history</li>
<li><b>Free</b>: a manual step, no second person enforced, the key does not wait</li>
</ul>
${box('Next', '<b>9.4 — The side-by-side table and how to choose a platform</b>.', 'lam')}` },
]);
