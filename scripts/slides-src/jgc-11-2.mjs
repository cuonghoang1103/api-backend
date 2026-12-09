/**
 * jgc-11-2 — Jenkins & GitLab CI · Chapter 11 · Lesson 11.2 "GitLab CI interview questions"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s11-interviews.mjs › jgc-11-2-cau-hoi-gitlab.
 * YAML / lệnh chép nguyên. Output mô phỏng (01-do-dau, 02-cache-cu, 03-ai-nhan, 04-soi-de) in TIẾNG VIỆT không dấu ⇒ vẽ lại bảng
 * tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh lên GitLab/Runner bài ghi "Not run" ⇒ terminal "reference".
 * Khối mã ≥ 12.5 px (luật điều phối 09/12).
 */
import { lamDeck, yml, sh, two, three, box, c, icards, cmp, layers, glPipe, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-11-2', code: 'JGC 11.2', title: 'GitLab CI interview questions', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* Năm trạm trong đời một job, mỗi trạm "sai ở đây". */
const tram = () => {
  const W = 1110, H = 180, T = [
    ['1 · Is the job there?', 'workflow:rules, rules (6.4)', 'job vanishes, pipeline green', O],
    ['2 · When may it start?', 'stages, needs, when', 'deploy before the tests', B],
    ['3 · Who runs it?', 'runner with all tags + executor', 'pending', P],
    ['4 · What does it receive?', 'variables, cache, artifacts', 'empty variable, old/missing file', G],
    ['5 · What does it leave?', 'log, artifacts, deployment', 'leaked secret, no way back', N]];
  const bw = 200, gap = (W - 5 * bw) / 4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="tr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  T.forEach(([t, s1, k, m], i) => {
    const x = i * (bw + gap), mm = hx(m);
    s += `<rect x="${x}" y="4" width="${bw}" height="86" rx="12" fill="${mm}14" stroke="${mm}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="36" text-anchor="middle" font-size="16.5" font-weight="800" fill="${mm}">${t}</text><text x="${x + bw / 2}" y="64" text-anchor="middle" font-size="13.5" fill="#444">${s1}</text>`;
    s += `<rect x="${x + 8}" y="112" width="${bw - 16}" height="60" rx="9" fill="#fdf0ee" stroke="${R}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += `<text x="${x + bw / 2}" y="136" text-anchor="middle" font-size="13.5" font-weight="800" fill="${R}">wrong here:</text><text x="${x + bw / 2}" y="158" text-anchor="middle" font-size="13.5" fill="#333">${k}</text>`;
    s += `<line x1="${x + bw / 2}" y1="90" x2="${x + bw / 2}" y2="110" stroke="${R}" stroke-width="1.6"/>`;
    if (i < 4) s += `<line x1="${x + bw + 3}" y1="47" x2="${x + bw + gap - 5}" y2="47" stroke="${N}" stroke-width="3" marker-end="url(#tr)"/>`;
  });
  return s + '</svg>';
};

/* Hai runner, cache cục bộ vs artifacts theo pipeline. */
const cacheFig = () => {
  const W = 440, H = 210;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>` + (s2 ? `<text x="${x + w / 2}" y="${y + 50}" text-anchor="middle" font-size="14" fill="#333">${s2}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="cf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${R}"/></marker></defs>`;
  s += bx(0, 0, 205, 64, B, 'runner A', 'cupboard: dist/ of c1');
  s += bx(235, 0, 205, 64, O, 'runner B', 'builds c2 → own cupboard');
  s += bx(120, 120, 210, 60, G, 'server: /health ok', 'but version = c1');
  s += `<path d="M100,64 C100,100 150,100 190,118" fill="none" stroke="${R}" stroke-width="2.6" marker-end="url(#cf)"/>`;
  s += `<text x="204" y="98" font-size="13.5" font-weight="700" fill="${R}">c2’s deploy lands on A</text>`;
  s += `<text x="220" y="204" text-anchor="middle" font-size="13.5" fill="#555">Illustration of the cache run, line c2</text>`;
  return s + '</svg>';
};

const INTERVIEW1 = `stages: [test, build, deploy]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  DEPLOY_TOKEN: gia-tri-gia-de-hoc

lint:
  stage: test
  script:
    - node --check src/server.mjs

test-api:
  stage: test
  script:
    - ./ci/test.sh

test-web:
  stage: test
  script:
    - echo "test web"`;
const INTERVIEW2 = `build:
  stage: build
  needs: [lint, test-api]
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [dist/]
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" > dist/version.txt

deploy-prod:
  stage: deploy
  needs: [build]
  environment: production
  when: manual
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths: [dist/]
    policy: pull
  script:
    - ./deploy.sh dist`;

export const slides = lamDeck({ chuong: 'Chapter 11 — Interviews', bai: '11.2' }, [
  { cover: true, t: 'GitLab CI interview questions', sub: 'Follow the life of one job: is it there, when does it start,<br>where does it run — and what does it receive?' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Four question groups: <b>stages and needs</b>, <b>cache and artifacts</b>, <b>runners and executors</b>, <b>protected variables and environments</b></li>
<li>Read an unfamiliar <b>.gitlab-ci.yml</b> in the interview room, point at the dangerous parts and say <b>why</b></li>
</ul>
${icards([
    ['check', 'Say it right', 'one or two sentences', B],
    ['chat', 'Say why', 'what it means for a team', O],
    ['flag', 'Show evidence', 'something you did yourself', G],
    ['warn', 'State the limit', 'what it does not solve', R],
  ], 4)}
<p class="cap" style="margin:0">The four-part shape of every answer, from 11.1.</p>
${box('↪ Already covered', 'Interview prep 5.3: general CI/CD questions (secrets, rollback, smoke tests) · GitHub Actions 9.4: environments and human approval. Here: only the GitLab-specific part.', 'lam')}` },

  { t: 'Five questions along the life of a job', body: `
${box('Following a parcel', 'To find out why it has not arrived, follow it station by station: accepted? which truck is it waiting for? who carries it? what is inside? Almost every interview question lands on one station.', 'lam')}
${tram()}
<p class="cap" style="margin:0">Illustration of the lesson’s five stations.</p>
${box('A new question?', 'Interns meet exactly this: “why is this job stuck pending”, “why does deploy not see the variable”, “the pipeline takes too long”. Say aloud: <b>“First I will find which station it is stuck at.”</b>', 'xanh')}` },

  { t: 'Read-the-file exercise (1/2)', body: two(
    yml(INTERVIEW1.split('\n').filter((l) => l.trim()).join('\n'), { fs: 13.5, hl: [5, 6] }) + `<p class="cap" style="margin:0">de-phong-van.gitlab-ci.yml (“the interview file”), lines 1–23 — blank lines dropped.</p>`,
    box('A realistic interview format', 'You are handed a CI file for LabFlow and asked <b>“what do you see?”</b>. Read for five minutes and write your notes before going on.', 'lam') +
    box('One hint', 'The file is <b>valid YAML</b>. Every mistake is a mistake of <b>thinking</b>, so a syntax checker will not save you.', 'do2') +
    box('The value', 'The token value is fake (gia-tri-gia-de-hoc ≈ “a fake value for learning”).', ''), 'r46') },

  { t: 'Read-the-file exercise (2/2)', body: two(
    yml(INTERVIEW2.split('\n\n')[0], { fs: 15.5, hl: [3, 4, 5, 6] }) + `<p class="cap" style="margin:0">… build</p>`,
    yml(INTERVIEW2.split('\n\n')[1], { fs: 15.5, hl: [2, 5, 6, 7, 8, 9] }) + `<p class="cap" style="margin:0">… deploy-prod. deploy.sh is an assumed deploy script name.</p>`) +
    `${box('Before you go on', 'Note what you see, station by station: is each job there, when may it start, who runs it, what does it receive, what does it leave?', 'xanh')}` },

  { t: 'Group 1: one job fails — which still run?', body: two(
    cmp(['job', 'stages only', 'needs in the file', 'fixed needs'], [
      ['lint', grn('passed'), grn('passed'), grn('passed')],
      ['test-api', grn('passed'), grn('passed'), grn('passed')],
      ['test-web', red('FAILED'), red('FAILED'), red('FAILED')],
      ['build', 'skipped', red('passed'), 'skipped'],
      ['deploy-prod', 'skipped', red('WAITING FOR A CLICK'), 'skipped'],
    ], { fs: 16.5, kw: 120, km: '#404040', hm: ['#404040', B, R, G] }) +
    `<p class="cap" style="margin:0">node 01-do-dau.mjs — SIMULATION, assume test-web fails; ignores allow_failure, when: always, branch rules, scheduling. ${TR}.</p>` +
    box('Read the middle column', 'test-web fails, yet build runs and the <b>production deploy button</b> is there; the pipeline still counts as failed.', 'do2'),
    glPipe([
      { t: 'test', jobs: [{ t: 'lint', st: 'ok' }, { t: 'test-api', st: 'ok' }, { t: 'test-web', st: 'fail' }] },
      { t: 'build', jobs: [{ t: 'build', st: 'ok' }] },
      { t: 'deploy', jobs: [{ t: 'deploy-prod', st: 'manual' }] },
    ], { w: 520, needs: [['lint', 'build'], ['test-api', 'build'], ['build', 'deploy-prod']], fs: 16 }) +
    `<p class="cap" style="margin:0">Illustration: the interview file’s arrows — none from test-web.</p>` +
    box('Sample answer', '“stages put a barrier between phases. needs replaces it with a list I write myself, so jobs start earlier. The price: any name I forget is a check I lose. Reviewing a deploy job, I walk the arrows backwards and make sure every mandatory check is on the path.”', 'xanh'), 'r46') },

  { t: 'needs: the follow-ups', body: `
${cmp(['Follow-up', 'Points to include'], [
    ['What does <code>needs: []</code> mean?', 'Waits for nobody, starts when the pipeline is created; also downloads nobody’s artifacts.'],
    ['Whose artifacts does a needs job get?', 'Only those of the jobs listed in needs; not passed on transitively.'],
    ['The needed job is excluded by rules?', 'The pipeline cannot be created unless <code>optional: true</code> — never on a mandatory check.'],
    ['Added needs but no faster?', 'No free slot, or the job you unblocked is not on the longest chain.'],
  ], { fs: 19, kw: 330, km: '#404040', hm: ['#404040', B] })}
${icards([
    ['layers', 'stages = shifts', 'The next shift waits for the whole previous one.', B],
    ['branch', 'needs = “start B when A is done”', 'Faster — and the fence is your list (7.1).', O],
    ['shield', 'The review habit', 'Walk the arrows backwards from every deploy job.', G],
  ], 3)}` },

  { t: 'Group 2: dist/ in the cache, green for weeks?', body: `
${cmp(['travels by', 'commit', 'build · deploy on runner', 'server says', 'result'], [
    ['cache', 'c1', 'A · A', 'health ok · version c1', grn('RIGHT VERSION')],
    ['cache', 'c2', 'B · A', 'health ok · version <b>c1</b>', red('WRONG VERSION')],
    ['artifacts', 'c1', 'A · A', 'health ok · version c1', grn('RIGHT VERSION')],
    ['artifacts', 'c2', 'B · A', 'health ok · version c2', grn('RIGHT VERSION')],
  ], { fs: 16.5, kw: 110, km: '#404040', hm: ['#404040', B, O, P, G] })}
<p class="cap" style="margin:0">node 02-cache-cu.mjs — two folders as two runners, a REAL server on port 20440; SIMULATION: cache local to each runner (no distributed cache), artifacts follow the pipeline. ${TR}.</p>
${two(cacheFig(),
    box('Half an answer: “a file may be missing”', 'Worse: the file is there but <b>old</b>. No error, /health ok, users on the old version.', 'do2') +
    box('Trap — “health 200, so the deploy is right”', 'The old version is healthy too: compare the running version with the commit just deployed (e.g. a route returning <code>$CI_COMMIT_SHORT_SHA</code>), exit non-zero on a mismatch.', 'do2'), 'r46')}` },

  { t: 'Cache vs artifacts: the answer, and real cases', body: two(
    box('Sample answer', '“Cache saves repeated work and is not guaranteed to be there or to be fresh, so the job must be able to rebuild it. Artifacts are the output of <b>this exact pipeline</b>, with an expiry. npm’s download folder goes into cache; <b>dist/ goes into artifacts</b>.”', 'xanh') +
    icards([
      ['server', 'cache', 'The shared tool cupboard: lose it, buy the tools again (7.2).', B],
      ['box', 'artifacts', 'The crate for the next shift: lose it, the next shift cannot work.', G],
    ], 2) +
    box('Self-check', '“If I wipe this, is the pipeline only slower, or broken?”', ''),
    box('cuongthai.com, 02/07/2026', 'Production ran a half-built version whose <code>/api/v1/gifs</code> route returned <b>404</b> ⇒ a smoke test blocking 404.', 'lam') +
    box('cuongthai.com, 23/09/2026', 'The deploy script pushed <code>HEAD</code> as it was at push time, not the deployed commit: <b>26</b> undeployed commits reached GitHub ⇒ pin the commit SHA at the very start.', 'lam') +
    box('The habit', 'A good interview answer does the same: always say <b>exactly which version</b>.', 'do2')) },

  { t: 'Group 3: runners and executors', body: two(
    layers([
      { t: 'GitLab server', s: 'holds pipelines, variables, artifacts — does not call into the runner machine', i: 'server', mau: P },
      { t: 'GitLab Runner process', s: 'calls out to ask for jobs; concurrent in config.toml caps jobs at one time', i: 'sync', mau: B },
      { t: 'Executor', s: 'shell: on the machine · docker: one container per job · kubernetes: one pod per job', i: 'box', mau: O },
      { t: 'Job environment', s: 'fetch code, restore cache and artifacts, run script', i: 'term', mau: G },
    ], { kw: 0, doc: true }) +
    `<p class="cap" style="margin:0">A casual worker who walks up to the job board (runner); where they work — shared bench or a fresh room per ticket (executor). Draw these four layers on paper (6.3).</p>`,
    cmp(['Scope', 'Serves'], [
      ['instance', 'every project on that GitLab installation'],
      ['group', 'projects in one group and its subgroups'],
      ['project', 'only the projects it is attached to'],
    ], { fs: 17, kw: 110, km: '#404040', hm: ['#404040', B] }) +
    box('Production deploy runner', 'A dedicated <b>project or group</b> runner, marked <b>protected</b> — not a shared instance runner.', 'xanh') +
    box('“Is the shell executor still usable?”', 'GitLab’s Executors page (read for 6.3): in <b>maintenance mode</b>. You may meet it in older projects; do not swap it on your own.', 'lam'), 'r46') },

  { t: 'pending vs failed: tell the two illnesses apart', body: `
${cmp(['Symptom', 'Meaning', 'Where to look'], [
    ['pending, no log yet', 'No runner has taken it', 'Settings → CI/CD → Runners: online, all tags, accepts untagged jobs, protected, paused; a free slot: <code>concurrent</code>/<code>limit</code> in config.toml and the jobs running now'],
    ['failed, log shows your commands', 'A command returned non-zero', 'The first error line in the job log'],
    ['failed before reaching script', 'Preparing the environment broke: image pull, code fetch', 'Top of the log, then the executor configuration'],
  ], { fs: 17.5, kw: 280, km: '#404040', hm: ['#404040', O, B] })}
${box('Sample answer', '“The runner asks for work, so it can sit behind a firewall as long as it reaches GitLab. It takes a job only with <b>all</b> the job’s tags, online, not paused, a free slot — and a protected runner only takes protected branches or tags. The executor sets the isolation; I pick docker for one container per job, but not as absolute isolation: <b>privileged</b>, a mounted <b>docker.sock</b> or shared volumes punch holes in it.”', 'xanh')}` },

  { t: 'Group 4: “a developer wants the deploy token”', body: two(
    layers([
      { t: '1 · Protected branch', s: 'limits who can push and merge into main', i: 'git', mau: B },
      { t: '2 · Protected variable + scope', s: 'only protected branches/tags, only jobs with the matching environment', i: 'key', mau: O },
      { t: '3 · Protected runner', s: 'the deploy machine refuses jobs from ordinary branches', i: 'server', mau: P },
      { t: '4 · Protected environment', s: 'the list of who may deploy — Premium and Ultimate only', i: 'shield', mau: G },
    ], { kw: 0, doc: true }) +
    `<p class="cap" style="margin:0">Do not answer with the single word “Protected” — name each door.</p>`,
    box('The biggest limit — say it yourself', 'Code already merged into main runs with the real token and can send it elsewhere; Maintainers and above manage variables in Settings (and can view values unless “hidden”). The doors work only if every change to .gitlab-ci.yml and the deploy script reaches main through an MR <b>reviewed by someone else</b>, and few people are Maintainers.', 'do2') +
    box('Approval and tiers', 'GitLab enforces required approvals only on <b>Premium / Ultimate</b>. On Free, “reviewed by someone else” is a convention the team keeps itself.', 'lam'), 'r46') },

  { t: 'Program 03: who receives the token', body: two(
    yml(`nhanh_bao_ve: [main]
bien:
  DEPLOY_TOKEN: { protected: true, scope: production }
runner:
  jgc-lab-mac: { tags: [jgc-lab], protected: false }
  may-prod: { tags: [jgc-prod], protected: true }`, { fs: 12.5 }) +
    `<p class="cap" style="margin:0">cai-dat.yml (“settings”) — a format of the simulation, not GitLab configuration (nhanh_bao_ve = protected branches, bien = variables).</p>` +
    box('Trap — “it is Masked, so it is safe”', 'Masking only replaces the exact stored string in the log. The job still has the real value and can send it anywhere — neither encryption nor access control (7.4). Codecov 2021: a modified uploader sent CI variables out; customers rotated every CI secret.', 'do2'),
    cmp(['case', 'node 03-ai-nhan.mjs'], [
      ['main, correct deploy job', 'runs on may-prod · DEPLOY_TOKEN: ' + grn('present')],
      ['unknown branch, asks the prod runner', red('PENDING') + ', no runner takes it'],
      ['unknown branch, switches to the lab tag', 'runs on jgc-lab-mac · DEPLOY_TOKEN: ' + grn('empty')],
      ['main, environment forgotten', 'runs on may-prod · DEPLOY_TOKEN: ' + red('empty')],
      ['<i>Protected turned OFF</i>: unknown branch, lab tag', 'runs on jgc-lab-mac · DEPLOY_TOKEN: ' + red('present')],
    ], { fs: 15.5, kw: 280, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">SIMULATION: tags, protected runners, Protected + exact scope; ignores permissions, MR pipelines, wildcards. ${TR}.</p>` +
    box('Read it', 'Whoever edits the CI file picks the tag — the protected variable is the last door. Unticking Protected “to fix it” hands the token to every branch.', 'lam'), 'r46') },

  { t: 'Fix the file: the fixed version', body: two(
    yml(INTERVIEW1.replace(`
variables:
  DEPLOY_TOKEN: gia-tri-gia-de-hoc
`, '').split('\n').filter((l) => l.trim()).join('\n'), { fs: 13.5 }) + `<p class="cap" style="margin:0">da-sua.gitlab-ci.yml (“fixed”) — blank lines dropped. The <code>variables:</code> block is gone: DEPLOY_TOKEN lives in Settings → CI/CD → Variables, Protected + Masked, scope production.</p>`,
    yml(`build:
  stage: build
  needs: [lint, test-api, test-web]
  script:
    - mkdir -p dist
    - echo "$CI_COMMIT_SHORT_SHA" > dist/version.txt
  artifacts:
    paths: [dist/]
    expire_in: 1 week`, { fs: 12.5, hl: [3, 7, 8, 9] }) +
    yml(`deploy-prod:
  stage: deploy
  tags: [jgc-prod]
  needs: [build]
  environment:
    name: production
    url: https://labflow.example.com
  resource_group: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - 'test -n "$DEPLOY_TOKEN" || { echo "thieu DEPLOY_TOKEN"; exit 1; }'
    - ./deploy.sh dist`, { fs: 12.5, hl: [3, 8, 10, 11, 12, 14] }).replace('style="font-size:12.5px', 'style="white-space:pre-wrap;font-size:12.5px') +
    `<p class="cap" style="margin:0">thieu = missing.</p>`, 'r37') },

  { t: 'Grade your own answer', body: two(
    cmp(['#', 'node 04-soi-de.mjs — interview file: 8 findings', 'station'], [
      ['1', 'variables: DEPLOY_TOKEN is in Git', '4'],
      ['2, 3', 'build, deploy-prod: dist/ travels by cache', '4'],
      ['4', 'deploy-prod: does not wait for test-web', '2'],
      ['5', 'deploy-prod: shares a runner with ordinary jobs (jgc-lab)', '3'],
      ['6', 'deploy-prod: no manual gate that BLOCKS the pipeline', '2'],
      ['7', 'deploy-prod: no branch limit', '1'],
      ['8', 'deploy-prod: no resource_group', '2'],
    ], { fs: 15.5, kw: 50, km: '#404040', hm: ['#404040', R, B] }) +
    `<p class="cap" style="margin:0">Fixed file: <b>0 findings</b>. ${TR}. Lines 2 and 3 merged here.</p>`,
    `<ul style="font-size:17.5px;gap:4px">
<li><b>Token in Git</b>: anyone reading the repo sees it — <b>rotate first</b>, then clean the file</li>
<li><b>dist/ in cache</b>: an old version deployed by a green job</li>
<li><b>No wait for test-web</b>: a test fails, the button is still there</li>
<li><b>Shared runner</b>: production next to every branch’s jobs</li>
<li><b>Job-level when: manual</b>: defaults to allow_failure: true — green with nothing deployed</li>
<li><b>No branch limit</b>: every branch gets a production button</li>
<li><b>No resource_group</b>: two pipelines deploy on top of each other</li>
</ul>` +
    box('Say the checker’s limit', '“0” ≠ safe: it knows only these rules; it does not see Settings permissions or deploy.sh, nor whether jgc-prod is really protected. Saying this counts in your favour.', 'lam'), 'r46') },

  { t: 'The bridge question: you know GitHub Actions', body: `
${cmp(['Task', 'GitHub Actions', 'GitLab CI'], [
    ['Job order', 'parallel, add needs to wait', 'by stages, add needs to wait <b>less</b>'],
    ['Choosing a machine', '<code>runs-on</code>', '<code>tags</code>'],
    ['Passing files between jobs', 'upload, then download with the artifact actions', 'the <code>artifacts</code> keyword; later jobs download automatically'],
    ['Queuing deploys', '<code>concurrency</code>', '<code>resource_group</code>'],
  ], { fs: 19, kw: 300, km: '#404040', hm: ['#404040', '#24292f', P] })}
${two(box('Name where people stumble', 'If your CV is strong on GitHub Actions, prepare “how do the two differ” — do not recite features.', 'lam'),
    box('If pressed on queuing', 'The two keywords do not treat waiting jobs identically: say you would <b>check the documentation</b> rather than guess. The full three-platform table: 9.4.', 'do2'))}` },

  { t: 'Try it on your own GitLab', body: two(
    sh(`cd jgc-lab/lab
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list

cd ../labflow
git switch -c thu-11-2
cp ../b112/de-phong-van.gitlab-ci.yml .gitlab-ci.yml
# edit the test-web job: replace the echo line with: - exit 1
git commit -am "thu de phong van: test-web do"
git push -u origin thu-11-2`, { title: 'reference — not run (no GitLab Runner, no Docker in this lesson)', fs: 13.5 }) +
    box('Throwaway branch', 'Work on thu-11-2, not main. The pipeline editor catches syntax errors — not the eight findings.', 'lam'),
    `<p style="margin:0;font-weight:700;font-size:20px">You should see:</p>` +
    stp(['the runner reported as still valid and present in the list',
      'thu-11-2: test-web fails, <b>build still runs</b>, deploy-prod has a manual button — <b>do not press it</b>',
      'swap in da-sua.gitlab-ci.yml (test-web still failing), push: build does not run, and this branch has <b>no deploy-prod</b> job'], 18.5) +
    box('Done when', 'You can point at the pipeline graph and explain both runs.', 'xanh'), 'r64') },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('When you do not need all this yet', 'cuongthai.com builds images at home, the VPS only pulls and swaps, deploys through one hand-run script, secrets in an .env on the VPS, GitHub Actions only lints and type-checks — no production runner, no protected environment. Already there: <b>one deploy path</b> (after two workflows raced on 03/07 and 06/07/2026) and a smoke test.', 'lam') +
    box('When the doors pay off', 'Several people push code, you must know who deployed what, or a client requires self-hosted GitLab.', 'xanh'),
    layers([
      { t: 'CI file reviewed', s: '.gitlab-ci.yml in the repo, through merge requests', i: 'git', mau: B },
      { t: 'Templates pinned', s: 'shared templates by include, pinned (7.3)', i: 'puzzle', mau: P },
      { t: 'Separate prod runner', s: 'protected; production variables scoped and Protected', i: 'server', mau: R },
      { t: 'One deploy at a time', s: 'a click or an approval', i: 'lock', mau: O },
      { t: 'Intern tasks', s: 'fix a red pipeline, shorten a job, add a scan stage', i: 'user', mau: G },
    ], { kw: 0, doc: true }), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / fresher', 'You push a commit — what happens until a log?', 'Rules create pipeline and jobs; an eligible job waits; a matching runner asks for it; the executor sets up, fetches, runs; the log streams back.', 'Why must the runner ask? → no inbound port', '“GitLab SSHes into the runner”'],
    ['Intern / fresher', 'Pipeline green, feature not live?', 'Did the deploy job exist and run, or wait for a click? Which commit the Environments page records; deployed files of that commit?', 'Why can a green job change nothing? → only the exit code', '“clear the browser cache” first'],
    ['1–2 yrs', 'Two merges a minute apart, prod on the older version?', 'The older pipeline deploys last: resource_group, “Prevent outdated deployment jobs”, check the version after deploy.', 'Why is resource_group not enough? → no order by default', '“don’t merge at the same time”'],
    ['3+ yrs', 'A prod token may have leaked in a log — first hour?', 'Revoke and reissue first; erase the log; where was it used; find the leak path; add a guard, write it up.', 'Why is erasing not enough? → may be copied already', 'Turning on Masked and calling it done'],
  ], { fs: 16.5, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>New question? Follow five stations: <b>present, when, who, receives, leaves</b></li>
<li><b>needs</b> starts jobs earlier — the barrier before deploy becomes your responsibility</li>
<li>Cache for speed, <b>artifacts for correctness</b>: dist/ in cache can ship an old version, green</li>
<li><b>pending</b> = nobody took it; <b>failed</b> = it ran, or broke while being set up</li>
<li>Production secrets need <b>several doors</b> — and a protected environment if your tier has it</li>
<li>State the limit of your answer; tell only what you have done</li>
</ul>
${box('Next', '<b>11.3 — Telling your pipeline story</b>: a portfolio repo and a two-minute walkthrough.', 'lam')}` },
]);
