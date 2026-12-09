/**
 * jgc-08-2 — Jenkins & GitLab CI · Chapter 8 · Lesson 8.2 "Environments, deployments and manual approval"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s08-delivering-with-gitlab.mjs › jgc-8-2-environments.
 * YAML / script / lệnh chép nguyên (cắt đoạn ghi "excerpt"). Output mô phỏng 01-pipeline, 02-deploy-lui, 03-vong-doi, 04-soi có dòng
 * TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh lên GitLab bài ghi "None of
 * section 10 was run" ⇒ terminal "reference", kết quả mong đợi chỉ lấy từ câu "you should see".
 */
import { lamDeck, yml, jf, sh, two, three, box, icards, cmp, layers, flow, steps, stageView, glPipe, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-08-2', code: 'JGC 8.2', title: 'Environments, deployments and manual approval', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

/* 03-vong-doi: hai làn review/*, giờ 0 → 150. */
const lifeFig = () => {
  const W = 1110, H = 236, x0 = 150, k = (W - x0 - 46) / 150;
  const X = (h) => x0 + h * k;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  for (let h = 0; h <= 150; h += 30) {
    s += `<line x1="${X(h)}" y1="20" x2="${X(h)}" y2="196" stroke="#e2e2e2" stroke-width="1.2"/>`;
    s += `<text x="${X(h)}" y="${H - 18}" text-anchor="middle" font-size="14" fill="#777">hour ${h}</text>`;
  }
  const bar = (y, a, b, m, t) => `<rect x="${X(a)}" y="${y}" width="${X(b) - X(a)}" height="34" rx="8" fill="${hx(m)}22" stroke="${m}" stroke-width="2"/>` +
    (t ? `<text x="${(X(a) + X(b)) / 2}" y="${y + 23}" text-anchor="middle" font-size="14" font-weight="700" fill="${m}">${t}</text>` : '');
  const mk = (h, y, t, m, up) => `<circle cx="${X(h)}" cy="${up ? y : y + 34}" r="6" fill="${m}"/>` +
    `<text x="${X(h)}" y="${up ? y - 11 : y + 56}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${m}">${t}</text>`;
  // dat-phong
  s += `<text x="0" y="62" font-size="17" font-weight="800" fill="${B}">review/</text><text x="0" y="82" font-size="17" font-weight="800" fill="${B}">dat-phong</text>`;
  s += bar(50, 0, 60, B, '');
  s += `<text x="${X(45)}" y="73" text-anchor="middle" font-size="14" font-weight="700" fill="${B}">available</text>`;
  s += `<line x1="${X(48)}" y1="44" x2="${X(48)}" y2="92" stroke="#999" stroke-dasharray="4 3"/><text x="${X(48)}" y="40" text-anchor="middle" font-size="12" fill="#999">48 (old)</text>`;
  s += mk(0, 50, 'deploy', B, true) + mk(30, 50, 'redeploy ⇒ stop at 78', B, true) + mk(60, 50, 'branch deleted ⇒ on_stop', R, false);
  // bo-quen
  s += `<text x="0" y="146" font-size="17" font-weight="800" fill="${O}">review/</text><text x="0" y="166" font-size="17" font-weight="800" fill="${O}">bo-quen</text>`;
  s += bar(134, 1, 49, O, 'available') + bar(134, 90, 138, O, 'available');
  s += mk(49, 134, 'expired (48 h)', R, false) + mk(90, 134, 'deploy again', O, true) + mk(138, 134, 'expired', R, false);
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 8 — Delivering with GitLab', bai: '8.2' }, [
  { cover: true, t: 'Environments, deployments<br>and manual approval', sub: 'Safe only when you know which environment runs which commit,<br>who may press the button, and what to press to go back.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>How GitLab <b>remembers deployments</b> · how production <b>waits for a person</b> · how to <b>go back</b></li>
<li>A temporary copy per merge request that <b>shuts itself down</b> — LabFlow with review, staging, production</li>
</ul>
${flow([
    { t: 'MR ⇒ review/branch', s: 'stops on merge or expiry', mau: P },
    { t: 'main ⇒ staging', s: 'automatic: team + customer check', mau: B },
    { t: 'button ⇒ production', s: 'same commit, waits for a person', mau: O },
    { t: 'broken ⇒ go back', s: 'redeploy the previous commit', mau: R },
  ], { h: 130, fs: 18 })}
${two(box('First week of an internship', 'The customer asks: “which version is on staging, does it have room booking yet?” Just a script line ⇒ you dig through logs. A job with <code>environment:</code> ⇒ one page tells you.', 'do2'),
    box('↪ GitHub Actions 9.4 and 9.3', 'Environment = named target; a gate is worth what the approver reads; rollback needs the old version + a compatible schema. Here: GitLab’s way.', 'lam'))}` },

  { t: 'Analogy: a hotel’s room board', body: `
${icards([
    ['door', 'Room', '<b>Environment</b>: a numbered room — staging, production.', B],
    ['book', 'Book line', '<b>Deployment</b>: when, who, which version, which room.', G],
    ['key', 'Door', '<b>Manual job</b>: someone has to swipe it open.', O],
    ['lock', 'Card list', '<b>Protected environment</b>: the cards that open that door.', R],
    ['eye', 'Show room', '<b>Review app</b>: temporary, built for visitors, then dismantled.', P],
  ], 5)}
${two(yml(`deploy-staging:
  script:
    - sh ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: https://staging.example.com`, { fs: 17, hl: [4, 5, 6] }) + `<p class="cap" style="margin:0">Cut-down excerpt of the full file (section 4) — not run on its own.</p>`,
    box('Two lines turn a job into a recorded deployment', '<b>name</b> = the room (created if missing); <b>url</b> = the address people click. Then Operate → Environments shows the latest deployment, its commit, its job, the history.', 'lam') +
    box('GitLab does not deploy for you', '<code>environment:</code> only keeps the book. A script that only runs echo, green job ⇒ the book still says “deployed”.', 'do2'))}` },

  { t: 'Environment variables and dynamic URLs', to: true, body: two(
    layers([
      { t: 'CI_ENVIRONMENT_NAME', s: 'the job’s environment name, e.g. review/dat-phong', i: 'tag', mau: B },
      { t: 'CI_ENVIRONMENT_SLUG', s: 'shortened, safe for DNS and URLs; at most 24 characters', i: 'link', mau: G },
      { t: 'deployment_tier', s: 'production, staging, testing, development, other — guessed from the name if omitted', i: 'layers', mau: P },
    ], { kw: 0, doc: true }),
    yml(`deploy-review:
  script:
    - echo "DYNAMIC_ENVIRONMENT_URL=https://abc.example.com" >> deploy.env
  artifacts:
    reports:
      dotenv: deploy.env
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $DYNAMIC_ENVIRONMENT_URL`, { fs: 13.5, hl: [6, 9] }) +
    `<p class="cap" style="margin:0">Not run in this lesson; syntax from GitLab’s Environments page.</p>` +
    box('Address known only after deploying?', 'The job writes a variable to a <b>dotenv</b> file and <code>url</code> reads it — e.g. when the platform generates the address.', 'lam'), 'r46') },

  { t: 'when: manual — where you write it matters', body: `
${cmp(['Where', 'Default allow_failure', 'Pipeline while nobody has pressed'], [
    ['Job level', '<b>true</b> (optional job)', '<span class="do">can show “passed” although nothing was deployed</span>'],
    ['Inside rules', '<b>false</b> (blocking job)', '<span class="xanh">stops at that stage, status blocked</span>'],
  ], { fs: 19, kw: 200, hm: ['#404040', B, O] })}
${glPipe([
    { t: 'deploy-thu', jobs: [{ t: 'deploy-staging', st: 'ok' }] },
    { t: 'deploy-that', jobs: [{ t: 'deploy-production ⏸ blocked', st: 'manual' }] },
  ], { w: 1110, jh: 46 })}
<p class="cap" style="margin:0">Illustration — a main pipeline with when: manual inside rules: staging green, production waiting for ▶.</p>
${two(box('Trap — green pipeline, production never changed', 'Job-level when: manual ⇒ “passed”, the team believes it was released. For production: when: manual <b>inside rules</b> + write <code>allow_failure: false</code> explicitly.', 'do2'),
    box('Related switches', '“Pipelines must succeed” ⇒ an MR with a blocked pipeline cannot merge — why the review stop job needs allow_failure: true. <code>manual_confirmation</code> adds an “are you sure” box.', 'lam'))}` },

  { t: 'The full file (1/2): review app pair', body: two(
    yml(`deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: https://$CI_ENVIRONMENT_SLUG.review.example.com
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG`, { fs: 13, hl: [10, 11] }),
    yml(`stop-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - echo "xoa moi truong $CI_ENVIRONMENT_SLUG"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG`, { fs: 13, hl: [13] })) + `
<p class="cap" style="margin:0">env.gitlab-ci.yml — excerpt. The file starts with workflow:rules (MR events and the default branch only), <code>stages: [deploy-thu, deploy-that]</code> (“trial”, “real”), default image node:22 + tag jgc-lab. example.com addresses are placeholders.</p>
${three(box('on_stop + auto_stop_in', 'deploy-review names its stop job and an expiry: 2 days.', 'lam'),
    box('action: stop', 'Same environment name; the stop job (“xoa” = delete) tears the copy down.', 'xanh'),
    box('One resource_group', 'Both jobs share it so the UI Stop button works properly.', ''))}` },

  { t: 'The full file (2/2): staging and production', body: two(
    yml(`deploy-staging:
  stage: deploy-thu
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - sh ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: https://staging.example.com
  resource_group: staging`, { fs: 14 }) +
    box('“$CI_COMMIT_SHA”', 'Deploys the version of the commit that created the pipeline — not “whatever is newest”.', 'lam'),
    yml(`deploy-production:
  stage: deploy-that
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - sh ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
    url: https://labflow.example.com
  resource_group: production
  manual_confirmation: "Deploy len PRODUCTION?"`, { fs: 14, hl: [5, 6, 12, 13] }) +
    box('resource_group: production', 'Only one job of the group runs at a time, even across pipelines. Waiting order defaults to <b>unordered</b>; the API can set oldest_first, newest_first, newest_ready_first.', 'xanh')) },

  { t: 'deploy.sh, and races that cost real outages', to: true, body: two(
    sh(`set -eu
env_name="\${1:?thieu ten moi truong}"
version="\${2:?thieu phien ban}"
dir="\${STATE_DIR:-.state}"
mkdir -p "$dir"
echo "$version" > "$dir/$env_name.version"
echo "$env_name <- $version" | tee -a "$dir/lich-su.log"`, { title: 'ci/deploy.sh — excerpt (after #!/bin/sh and the usage comment)', fs: 14.5 }) +
    box('A PRACTICE version', 'The “server” is a folder (<code>lich-su.log</code> = history log). With the docker executor it disappears with the job’s container — use it only to watch GitLab keep its records. Real SSH deployment: lesson 8.3.', 'lam'),
    layers([
      { t: '03/07/2026', s: 'two push-triggered deploys raced: the feed returned 500 — the schema lagged behind the new image', i: 'fire', mau: R },
      { t: '06/07/2026', s: 'they raced again: the backend container died with code 137', i: 'warn', mau: O },
      { t: 'resource_group', s: 'queues the jobs — but does not fix the “migrate then swap” order inside your script', i: 'list', mau: B },
    ], { kw: 0, doc: true }) + `<p class="cap" style="margin:0">cuongthai.com incidents, as told in the lesson.</p>`, 'r64') },

  { t: 'Program 01: which jobs, which status?', body: `
${cmp(['Pipeline ⇒ status once auto jobs are green', 'Job', 'Kind', 'Environment'], [
    ['merge request ⇒ <span style="color:#bff0cf">passed</span>', 'deploy-review', 'runs by itself', 'review/$CI_COMMIT_REF_SLUG'],
    ['merge request', 'stop-review', 'manual, optional', 'review/$CI_COMMIT_REF_SLUG'],
    ['push main ⇒ <span style="color:#ffd0c8">blocked</span>', 'deploy-staging', 'runs by itself', 'staging'],
    ['push main', 'deploy-production', '<b>manual, BLOCKING</b>', 'production'],
  ], { fs: 17, kw: 330, hm: ['#404040', B, G, O] })}
<p class="cap" style="margin:0">node 01-pipeline.mjs — SIMULATION, not GitLab (only == conditions; ignores permissions, runners, needs, workflow:rules); ${TR}.</p>
${two(cmp(['Same production job', 'Default allow_failure', 'Pipeline'], [
      ['when: manual in rules', 'false', '<span class="xanh">blocked</span>'],
      ['when: manual at job level', 'true', '<span class="do">passed although NOT deployed</span>'],
    ], { fs: 16, kw: 150, hm: ['#404040', B, O] }) +
    `<p class="cap" style="margin:0">Computed by the same jobsOf() on two variants with the file’s own when and allow_failure removed — editing the YAML changes the “push main” rows, not this table.</p>`,
    glPipe([
      { t: 'deploy-thu', jobs: [{ t: 'deploy-staging', st: 'ok' }] },
      { t: 'deploy-that', jobs: [{ t: 'deploy-production', st: 'manual' }] },
    ], { w: 540, jh: 44 }) + `<p class="cap" style="margin:0">Illustration — the main pipeline: staging green, production blocked until ▶.</p>`)}` },

  { t: 'Who may press? Free vs Premium', body: two(
    layers([
      { t: 'Every tier', s: '<b>Protected branch</b>: only those who may merge can press a manual job on it — protecting main protects the deploy button', i: 'branch', mau: G },
      { t: 'Every tier', s: '<b>Protected variable</b>: present only in pipelines of protected branches/tags (7.4)', i: 'key', mau: G },
      { t: 'Premium+', s: '<b>Protected environment</b>: an “Allowed to deploy” list; others (except admins) cannot run the job', i: 'lock', mau: P },
      { t: 'Premium+', s: '<b>Approvals</b>: unlocked after enough approvers; the triggerer cannot approve their own deployment by default', i: 'check', mau: P },
    ], { kw: 120 }),
    box('After approval…', '…the job does <b>not</b> start by itself; someone still runs it. Approvers: Operate → Environments → the deployment → Approve / Reject. Settings → CI/CD → Protected environments, Maintainer role.', 'lam') +
    box('Environment-scoped variables', 'Limit a variable to <code>production</code> or <code>review/*</code> — each environment gets its own connection string. Not the only fence: whoever edits .gitlab-ci.yml on a branch can declare <code>environment: production</code>. Production secrets: <b>scoped AND Protected</b>.', 'do2'), 'r64') },

  { t: 'Review apps: a copy per merge request', body: `
${flow([
    { t: '1 · deploy-review', s: 'creates the copy; on_stop + auto_stop_in', mau: B },
    { t: '2 · stop-review', s: 'same name, action: stop — removes it all', mau: R },
    { t: '3 · who calls stop?', s: 'merge / delete branch, expiry, Stop button', mau: P },
  ], { h: 120, fs: 19 })}
<p class="cap" style="margin:0">review/$CI_COMMIT_REF_SLUG — the reviewer clicks a link on the MR instead of pulling the code.</p>
${icards([
    ['list', 'Same rules', 'Same if conditions; the stop job only adds when: manual + allow_failure: true.', B],
    ['layers', 'Same stage', 'A later stage may prevent the stop job from running.', O],
    ['link', 'Shared resource_group', 'For the UI Stop button to work properly.', G],
    ['x', 'GIT_STRATEGY: none', 'No code fetch — stop works when the branch is gone; it cannot call repo files.', R],
  ], 4)}
${box('Timing', 'Each redeploy <b>restarts</b> the auto_stop_in clock. GitLab sweeps expired environments roughly once an hour — the real stop can be late.', 'lam')}` },

  { t: 'Program 03: life of review environments', body: `
${lifeFig()}
<p class="cap" style="margin:0">node 03-vong-doi.mjs — SIMULATION, TTL 48 h (auto_stop_in: 2 days); drawn from its output, ${TR}: hours 0, 1, 30, 49, 60, 90, 138 — still running at the end: 0.</p>
${two(box('bo-quen (“forgotten”)', 'Nobody deletes the branch, yet it stops thanks to the time limit. Without auto_stop_in it would sit there <b>eating RAM</b>.', 'xanh'),
    box('A real review app also needs', 'The image build job in MR pipelines (8.1’s build-image runs only for main and tags), wildcard DNS (*.review…), a separate database with fake data.', 'lam'))}` },

  { t: 'Attacker’s view: review jobs run MR code', body: flow([
    { t: 'opens an MR', s: 'anyone who can', mau: '#555' },
    { t: 'edits code + CI file', s: 'the review job runs it', mau: O },
    { t: 'prints every variable', s: 'that pipeline receives', mau: R },
  ], { h: 120, fs: 19 }) + `<p class="cap" style="margin:0">Illustration — why a review pipeline must not carry production secrets.</p>` + two(
    icards([
      ['bug', 'The MR author controls the job', 'They can edit the code and the CI file, so they can print every variable that pipeline receives. <b>No production secret</b> in review pipelines.', R],
      ['warn', 'Codecov (2021)', 'Code running in CI can send environment variables away.', O],
    ], 1),
    box('Mixing environments — cuongthai.com, 10/10/2026', 'Tests on a personal machine with <b>real R2 keys</b> left junk in the production bucket (98 files cleaned by hand), and an automated run sent real email.', 'do2') +
    box('Defence', 'Separate keys per environment, and a <b>sandbox</b> for every non-production environment.', 'xanh')) },

  { t: 'Going back: redeploy the previous commit', body: `
${cmp(['Button (Operate → Environments)', 'What it does', 'Use when'], [
    ['Re-deploy to environment', 'runs that deployment again', 'it failed for a temporary reason (network, disk since cleaned)'],
    ['Rollback environment (on an earlier success)', 'a <b>new</b> deployment + new job, pointing at the old commit', 'the new version has a bug and you must return'],
  ], { fs: 17.5, kw: 300, hm: ['#404040', B, G] })}
${icards([
    ['play', 'Only deploy jobs run', 'Builds are not rerun; an expired artifact ⇒ the job fails.', B],
    ['box', 'Old image must exist', 'The old-SHA tag still in the registry (8.1 cleanup policy).', O],
    ['bug', 'Old bugs come back', 'The old commit’s script runs — bugs included.', R],
    ['db', 'Database not rolled back', 'Expand-then-contract schema changes (GHA 9.3).', P],
  ], 4)}
${box('Settings → CI/CD → General pipelines', '“<b>Prevent outdated deployment jobs</b>” fails an older deploy job when it starts; “<b>Allow job retries for rollback deployments</b>” decides whether old jobs may be retried. With protection on, rollback buttons may be hidden — check before an incident.', 'lam')}` },

  { t: 'Program 02: a failed deploy, then rollback', body: `
${stageView(['deploy.sh', '/health', '/api/phong', '/api/trung', 'smoke', 'job'], [
    { n: 'c1', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['', '200', '200', '200', 'OK', ''] },
    { n: 'c2', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['', '200', '200', '200', 'OK', ''] },
    { n: 'c3', note: 'half-built', st: ['ok', 'ok', 'fail', 'ok', 'fail', 'fail'], t: ['', '200', '404', '200', 'HONG', 'exit 1'] },
    { n: 'c2', note: 'rollback', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['', '200', '200', '200', 'OK', ''] },
  ], { rh: 46, nw: 130 })}
<p class="cap" style="margin:0">node 02-deploy-lui.mjs — REALLY runs deploy.sh + smoke.sh against a Node server on port 20400 playing staging; drawn from its output (SMOKE HONG = smoke broken); ${TR}.</p>
${two(box('Read the c3 line', '<code>job: failed (exit 1)</code> — and the server is <b>still running c3</b>. A smoke test only reports failure; automatic rollback must be in the script, or the on-call person presses the button.', 'do2'),
    sh(`staging <- c1
staging <- c2
staging <- c3
staging <- c2`, { title: 'history log on the “server” (lich-su.log)', fs: 15 }) + `<p class="cap" style="margin:0">cuongthai.com added such a check after 02/07/2026: a half-built prod, /api/v1/gifs 404.</p>`)}` },

  { t: 'Program 04: check the CI file before pushing', body: two(
    yml(`stop-review:
  stage: deploy-that
  when: manual
  script:
    - echo "xoa"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
deploy-production:
  stage: deploy-that
  when: manual
  script:
    - sh ci/deploy.sh production latest
  environment:
    name: production`, { fs: 13.5, hl: [2, 3, 11, 13] }) +
    `<p class="cap" style="margin:0">xau.gitlab-ci.yml (“bad”) — excerpt; its deploy-review lacks auto_stop_in and resource_group.</p>`,
    cmp(['xau.gitlab-ci.yml — 9 errors'], [
      ['✗ stop-review: rules differ from deploy-review'],
      ['✗ stop-review: different stage from the deploy job'],
      ['✗ stop-review: GIT_STRATEGY: none missing'],
      ['✗ deploy-review: deploy and stop do not share a resource_group'],
      ['✗ deploy-review: auto_stop_in missing'],
      ['✗ deploy-production: resource_group missing'],
      ['✗ deploy-production: when: manual at job level, does not block'],
      ['✗ deploy-production: no rule with when: manual + allow_failure: false'],
      ['✗ deploy-production: deploys tag latest, cannot roll back'],
    ], { fs: 13.5, hm: [R], km: '#fdf0ee' }).replace(/class="k8-k" style="background:#fdf0ee"/g, 'class="k8-k" style="background:#fdf0ee;color:#a52a1d;white-space:normal"') +
    `<p class="cap" style="margin:0">node 04-soi.mjs — js-yaml + the team’s rules (not CI Lint); env.gitlab-ci.yml passes every rule; shellcheck deploy.sh smoke.sh: no warnings. ${TR}.</p>` +
    box('Two rules worth a close look', 'Production needs a real manual gate (deleting the job-level line alone ⇒ it deploys by itself). Deploy and stop share rules.', 'lam'), 'r46') },

  { t: 'The same job on three platforms', body: `
${cmp(['Need', 'GitHub Actions', 'Jenkins (declarative)', 'GitLab CI'], [
    ['Target and history', 'environment:', 'no equivalent object in basic syntax', 'environment: + Environments page'],
    ['Wait for a person', 'required reviewers', 'input', 'when: manual; approvals (Premium+)'],
    ['One deploy at a time', 'concurrency', 'disableConcurrentBuilds() for one job', 'resource_group'],
    ['A copy per PR/MR', 'build it yourself', 'build it yourself (multibranch)', 'dynamic environment + on_stop'],
  ], { fs: 16, kw: 190, hm: ['#404040', '#555', R, O] })}
${two(jf(`stage('Deploy production') {
  when {
    beforeInput true
    branch 'main'
  }
  input {
    message 'Deploy PRODUCTION?'
    ok 'Deploy'
    submitter 'release-team'
  }
  agent { label 'deploy' }
  steps {
    sh './ci/deploy.sh production "$GIT_COMMIT"'
  }
}`, { fs: 11.5, lh: 1.32 }),
    box('Not run (no Jenkins); Pipeline Syntax page', '<code>when { branch \'main\' }</code> works only in a <b>Multibranch</b> Pipeline — in an ordinary job the stage is skipped even on main.', 'do2') +
    box('One shared word', '<code>environment { }</code> in a Jenkinsfile = environment variables (2.2), not a target. input pauses before the stage asks for its agent: keep <code>agent none</code> at the top.', 'lam'), 'r46')}` },

  { t: 'Try it on your GitLab', body: two(
    sh(`cd ~/jgc-lab/labflow    # change to where you cloned it
git switch -c thu-environment
mkdir -p ci
cp ../b82/deploy.sh ci/deploy.sh
cp ../b82/env.gitlab-ci.yml .gitlab-ci.yml
git add ci/deploy.sh .gitlab-ci.yml
git commit -m "ci: environments and manual deploy"
git push -u origin thu-environment`, { title: 'reference — not run (no GitLab Runner)', fs: 13 }) +
    box('', 'This file replaces your whole previous pipeline — keep a copy. Pushing the branch creates no pipeline (workflow accepts only MRs and main).', 'do2'),
    steps([
      '<b>Open an MR</b> — deploy-review runs, stop-review waits; review/thu-environment is listed',
      '<b>Merge</b> (delete branch) — review stopped; staging deploys; press ▶, confirm “Deploy len PRODUCTION?” ⇒ commit <b>A</b>',
      '<b>Second MR, merge, ▶</b> — production runs commit <b>B</b>',
      '<b>Rollback environment</b> on A’s row — a new job; log prints <code>production &lt;-</code> + A’s SHA',
    ]) +
    box('Done when', 'Three kinds of environment seen; production history: A, B, then a new deployment pointing at A. Button greyed out? Tick “Allow job retries for rollback deployments”.', 'xanh')) },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com today', 'A script run by hand against one VPS, after dropping push-to-deploy. “Who presses” = the site owner; “one deploy at a time” = the habit of running one script. Enough for one person.', 'lam') +
    box('environment pays off when…', 'a second person needs to know what runs, you need a record of who deployed, or overlapping runs must be stopped by a machine instead of memory. Review apps on a <b>6 GB VPS</b>: each copy adds containers + a database next to users.', 'do2'),
    icards([
      ['puzzle', 'Shared template', 'The deploy part is reviewed like code.', B],
      ['check', 'Someone else approves', 'Staging automatic; production approved by a non-author, often on a release schedule.', G],
      ['key', 'Split secrets', 'Per environment; a separate production deploy runner (8.4).', R],
      ['list', 'Newcomer tasks', '“Add environment to an old job”, “why don’t review apps stop?”, “two lines of rollback in the runbook”.', O],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'What is environment for?', 'Attaches a job to a named target: history, link, rollback, protection. Green job ≠ app up — put a smoke test in the script.', '“GitLab deploys once environment is declared”'],
    ['Fresher', 'Make production require a press?', 'Rule on the default branch with when: manual, allow_failure: false, plus a protected branch. Job level ⇒ green without deploying.', 'when: manual as access control'],
    ['1–2 yrs', 'How to roll back; when not enough?', 'Rollback environment, deploy the old-SHA image, smoke again. Not enough: incompatible migration, cleaned image, wrongly written data.', '“git revert and done”, ignoring the DB'],
    ['3+ yrs', 'Review apps for a team of 20?', 'Dynamic environments, on_stop + auto_stop_in, resource limits, temp DBs with fake data, no prod secrets, apart from production; untrusted MRs not on secret runners.', 'Only creation, forgetting teardown'],
  ], { fs: 20, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:25px">
<li><b>environment:</b> records deployments; the script still does the real work</li>
<li><b>when: manual inside rules</b> blocks the pipeline; at job level it does not</li>
<li>Free: protected branches + variables; protected environments and approvals: <b>Premium+</b></li>
<li><b>resource_group</b> stops two deploys running at once</li>
<li><b>Rollback</b> reruns the deploy job with an old commit — old image + compatible schema must exist</li>
<li>A review app always comes with <b>on_stop, auto_stop_in</b> and no production secrets</li>
</ul>
${box('Next', '<b>8.3 — Deploying to a VPS over SSH from GitLab CI</b>.', 'lam')}` },
]);
