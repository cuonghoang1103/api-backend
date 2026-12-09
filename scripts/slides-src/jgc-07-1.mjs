/**
 * jgc-07-1 — Jenkins & GitLab CI · Chapter 7 · Lesson 7.1 "needs and DAG pipelines, parallel and matrix"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s07-gitlab-ci-in-depth.mjs › jgc-7-1-needs-dag.
 * YAML / lệnh chép nguyên. Output mô phỏng (01-lich, 02-hong, 03-matrix, 05-trigger) và chạy thật (04-chia-test, 06-sinh-con)
 * in TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh lên GitLab/Runner bài ghi
 * "Not run" ⇒ terminal "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, yml, sql, sh, two, box, c, icards, cmp, layers, flow, glPipe, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-07-1', code: 'JGC 7.1', title: 'needs and DAG pipelines, parallel and matrix', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
/* steps() với cỡ chữ riêng (CSS khuôn ép 22px cho .steps>div). */
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;

/* Biểu đồ Gantt nhỏ: rows [{ t, bars: [{ a, b, m, lab? }] }]. */
function gantt(rows, { max, w = 640, rh = 40, lw = 110, ticks = [0, 5, 10, 15], leg = [], unit = 'min' } = {}) {
  const top = leg.length ? 34 : 8, H = top + rows.length * rh + 28, sx = (w - lw - 14) / max;
  let s = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="Arial">`;
  leg.forEach(([m, t], i) => { s += `<rect x="${lw + i * 230}" y="6" width="22" height="14" rx="3" fill="${m}"/><text x="${lw + 30 + i * 230}" y="18" font-size="15" fill="#333">${t}</text>`; });
  for (const t of ticks) {
    const x = lw + t * sx;
    s += `<line x1="${x}" y1="${top - 2}" x2="${x}" y2="${H - 24}" stroke="#ccc" stroke-dasharray="4 4"/><text x="${x}" y="${H - 6}" text-anchor="${t === ticks[ticks.length - 1] ? 'end' : 'middle'}" font-size="14" fill="#777">${t}${t === ticks[ticks.length - 1] ? ' ' + unit : ''}</text>`;
  }
  rows.forEach((r, i) => {
    const y = top + i * rh, n = r.bars.length, bh = (rh - 8) / Math.max(1, n);
    s += `<text x="${lw - 10}" y="${y + rh / 2 + 5}" text-anchor="end" font-size="15.5" font-weight="700" fill="#333">${r.t}</text>`;
    r.bars.forEach((b, k) => {
      const x = lw + b.a * sx, ww = Math.max(3, (b.b - b.a) * sx), yy = y + 4 + k * bh;
      s += `<rect x="${x}" y="${yy}" width="${ww}" height="${bh - 2}" rx="4" fill="${b.m}"/>`;
      if (b.lab) s += `<text x="${x + ww + 6}" y="${yy + bh / 2 + 4}" font-size="13" font-weight="700" fill="${b.m}">${b.lab}</text>`;
    });
  });
  return s + '</svg>';
}

/* Cha – con: trigger job ⇒ pipeline con ⇒ trạng thái quay về (mirror). */
const parentChild = () => {
  const W = 620, H = 380;
  const MK = `<marker id="pc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const bx = (x, y, w, h, m, t, s2, s3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 14}" y="${y + 26}" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    (s2 ? `<text x="${x + 14}" y="${y + 50}" font-size="14.5" fill="#444">${s2}</text>` : '') +
    (s3 ? `<text x="${x + 14}" y="${y + 71}" font-size="14.5" fill="#444">${s3}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += `<rect x="0" y="0" width="250" height="${H}" rx="14" fill="#fffaf5" stroke="${O}" stroke-width="2"/>`;
  s += `<text x="16" y="30" font-size="18" font-weight="800" fill="${N}">parent pipeline</text>`;
  s += bx(16, 48, 218, 84, B, 'api (trigger job)', 'no runner, no script', 'rules: changes api/**/*');
  s += bx(16, 150, 218, 84, B, 'web (trigger job)', 'no runner, no script', 'rules: changes web/**/*');
  s += bx(16, 270, 218, 92, G, 'deploy-thu', 'stage deploy — runs only', 'if the trigger jobs pass');
  s += bx(340, 40, 280, 100, P, 'child pipeline api', 'reads api/ci.yml', 'own stages, jobs, needs');
  s += bx(340, 160, 280, 100, P, 'child pipeline web', 'reads web/ci.yml', 'red or green on its own');
  s += `<path d="M234,80 C290,80 290,80 336,80" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#pc)"/>`;
  s += `<path d="M234,192 C290,192 290,200 336,200" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#pc)"/>`;
  s += `<path d="M480,140 C480,150 400,120 238,112" fill="none" stroke="${G}" stroke-width="2.2" stroke-dasharray="6 5" marker-end="url(#pc)"/>`;
  s += `<rect x="340" y="290" width="280" height="72" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="1.8"/>`;
  s += `<text x="480" y="318" text-anchor="middle" font-size="16" font-weight="800" fill="${G}">strategy: mirror</text>`;
  s += `<text x="480" y="342" text-anchor="middle" font-size="14.5" fill="#333">the trigger job copies the child’s status</text>`;
  return s + '</svg>';
};

/* Matrix: 1 chờ đúng 1 (A) và chờ cả 6 (B). */
const bip = (all) => {
  const W = 530, H = 282, L = ['api, 22', 'api, 24', 'web, 22', 'web, 24', 'thu-iot, 22', 'thu-iot, 24'];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="80" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="${B}">build-dich-vu</text><text x="450" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="${G}">thu-dich-vu</text>`;
  const y = (i) => 34 + i * 41;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (all || i === j) s += `<line x1="160" y1="${y(i) + 15}" x2="370" y2="${y(j) + 15}" stroke="${all ? R : P}" stroke-width="${all ? 1.4 : 2.4}" opacity="${all ? 0.55 : 1}"/>`;
  L.forEach((t, i) => {
    s += `<rect x="0" y="${y(i)}" width="160" height="30" rx="15" fill="#fff" stroke="${B}" stroke-width="2"/><text x="80" y="${y(i) + 20}" text-anchor="middle" font-size="14.5" font-weight="700" fill="#333">[${t}]</text>`;
    s += `<rect x="370" y="${y(i)}" width="160" height="30" rx="15" fill="#fff" stroke="${G}" stroke-width="2"/><text x="450" y="${y(i) + 20}" text-anchor="middle" font-size="14.5" font-weight="700" fill="#333">[${t}]</text>`;
  });
  return s + '</svg>';
};

const DAG = [{ t: 'kiem', jobs: [{ t: 'lint', st: 'ok' }, { t: 'test-api', st: 'ok' }, { t: 'test-web', st: 'ok' }] },
  { t: 'build', jobs: [{ t: 'build-api', st: 'ok' }, { t: 'build-web', st: 'ok' }] },
  { t: 'thu', jobs: [{ t: 'smoke-api', st: 'ok' }, { t: 'e2e-web', st: 'ok' }] },
  { t: 'deploy', jobs: [{ t: 'deploy-thu', st: 'ok' }] }];
const DAGN = [['lint', 'build-api'], ['test-api', 'build-api'], ['lint', 'build-web'], ['test-web', 'build-web'], ['build-api', 'smoke-api'],
  ['build-api', 'e2e-web'], ['build-web', 'e2e-web'], ['smoke-api', 'deploy-thu'], ['e2e-web', 'deploy-thu']];

export const slides = lamDeck({ chuong: 'Chapter 7 — GitLab CI in depth', bai: '7.1' }, [
  { cover: true, t: 'needs and DAG pipelines,<br>parallel and matrix', sub: 'needs removes the waiting — and also removes<br>the fence that stages used to build for you.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Let a job start as soon as <b>what it needs</b> is ready, not the whole previous stage</li>
<li>Write <b>needs</b>, <b>parallel:matrix</b>, <b>parent-child</b> and <b>multi-project</b> pipelines</li>
<li>Read the pipeline graph to find what is <b>slow</b> or <b>dangerous</b></li>
</ul>
${two(box('First week of an internship', '“The pipeline takes too long — the API build is ready early but keeps waiting for the web tests, can you shorten it?” Done well, the team waits less on every push. Done carelessly, an <b>untested build</b> goes straight to the test environment.', 'do2'),
    box('↪ GitHub Actions 2.2, 2.5, 7.1', 'needs, matrix and the critical path. The big difference is <b>direction</b>.', 'lam') +
    cmp(['', 'Default', 'needs…'], [
      ['GitHub Actions', 'jobs run in parallel', 'adds waiting'],
      ['GitLab CI', 'waits stage by stage', 'removes waiting'],
    ], { fs: 18, kw: 150, km: '#404040', hm: ['#404040', B, G] }))}` },

  { t: 'Analogy: a shift kitchen, a dish kitchen', body: `
${two(box('Shift kitchen', 'Every dish is prepped before any dish goes on the stove: a one-minute salad still waits for the bone broth. <b>stages</b> are the shifts.', '') ,
    box('Dish-by-dish kitchen', 'Whichever dish has its ingredients ready moves on. <b>needs</b> = “when dish A is done, start B right away”.', 'xanh'))}
${icards([
    ['layers', 'Stages only', 'kiem → build → thu → deploy. The gate between two stages stays shut until the <b>slowest</b> job of the previous one ends.', B],
    ['branch', 'With needs', 'Each job has its own gate: build-api only looks at lint and test-api, not at test-web.', G],
    ['clock', 'What you gain', 'Less idle waiting — the person who pushed learns earlier whether the API builds.', O],
    ['warn', 'What you lose', 'No default fence: a job waits only for what you name. Forget a name and that check no longer protects it.', R],
  ], 2)}
${box('DAG — directed acyclic graph', 'Who waits for whom: arrows go one way, never loop back. A waits for B and B for A ⇒ neither can start.', 'lam')}` },

  { t: 'The LabFlow graph used in this lesson', body: `
${glPipe(DAG, { needs: DAGN, jh: 32, gap: 5, hh: 30, fs: 16 })}
${two(yml(`stages: [kiem, build, thu, deploy]

default:
  image: node:22
  tags: [jgc-lab]

lint:       { stage: kiem,  script: [echo lint] }
test-api:   { stage: kiem,  script: [./ci/test.sh] }
test-web:   { stage: kiem,  script: [echo test web] }

build-api:  { stage: build, script: [echo build api], needs: [lint, test-api] }
build-web:  { stage: build, script: [echo build web], needs: [lint, test-web] }

smoke-api:  { stage: thu,   script: [./ci/smoke.sh], needs: [build-api] }
e2e-web:    { stage: thu,   script: [echo e2e web],  needs: [build-api, build-web] }

deploy-thu: { stage: deploy, script: [echo deploy], needs: [smoke-api, e2e-web] }`, { fs: 13 }) + `<p class="cap" style="margin:0">jgc-lab/b71/dag.gitlab-ci.yml — echo stands in for real work (kiem = check, thu = try out).</p>`,
    stp(['<b>lint · test-api · test-web</b> — no needs, first stage: start at once',
      '<b>build-api</b> ← lint, test-api · <b>build-web</b> ← lint, test-web: two lanes',
      '<b>e2e-web</b> ← build-api <i>and</i> build-web (the web calls the API)',
      '<b>deploy-thu</b> ← smoke-api, e2e-web: only when both are green'], 19), 'r73')}` },

  { t: 'The rules of needs you will use', body: `
${cmp(['You write', 'Meaning'], [
    ['<code>needs: [a, b]</code>', 'Start as soon as a and b finish, even if other jobs of earlier stages are still running.'],
    ['<code>needs: []</code>', 'Wait for nobody: start as soon as the pipeline is created.'],
    ['No needs', 'Stage order as usual: wait for all earlier stages.'],
    ['needs a job of the same stage', 'Allowed. The two jobs then run one after the other.'],
    ['Size limit', 'At most <b>50</b> jobs in one needs list on GitLab.com; self-managed defaults to 50, an administrator can change it.'],
    ['Artifacts', 'Downloaded only from the jobs it <b>names</b>; <code>artifacts: false</code> = wait but do not download. Not passed along the chain: deploy-thu does not get build-api’s files unless it names build-api too.'],
  ], { fs: 18, kw: 290, km: '#404040', hm: ['#404040', B] })}
${two(box('A needed job failed?', 'By default, a job that needs a failed job <b>does not run</b>.', 'lam'),
    box('Artifacts vs cache', 'Cache = a store of downloads reused between runs — lesson 7.2.', ''))}` },

  { t: 'What if the needed job is not there?', body: two(
    yml(`build-web:
  stage: build
  script: [echo build web]
  rules:
    - changes: [web/**/*]
quet-nhanh:
  stage: thu
  needs: []
  script: [echo quet]
smoke:
  stage: thu
  needs:
    - job: lint
      artifacts: false
    - job: build-web
      optional: true
  script: [echo smoke]`, { fs: 13.5, hl: [8, 13, 14, 15, 16] }) + `<p class="cap" style="margin:0">Excerpt (also <code>stages: [kiem, build, thu]</code> and a lint job; blank lines dropped). Only re-read with js-yaml. quet-nhanh (quick scan) runs from the first second.</p>`,
    box('build-web exists only when web/ changes', 'Another job still says <code>needs: [build-web]</code> ⇒ GitLab <b>cannot create the pipeline</b>:<br><i>\'unit_tests\' job needs \'compile\' job, but \'compile\' does not exist in the pipeline</i> (the docs’ form).', 'do2') +
    icards([
      ['sync', 'Fix 1 — same rule', 'Give both jobs the same rule.', B],
      ['check', 'Fix 2 — optional: true', 'Wait if present, ignore if not. Only for a job that is <b>allowed</b> to be absent.', G],
    ], 2) +
    box('Never for a mandatory check', 'With <code>optional: true</code>, when rules leave the check out, the deploy still runs and <b>no error is reported</b>.', 'do2'), 'r46') },

  { t: 'Step 1: time both styles (simulation)', body: two(
    cmp(['job', 'stages only', 'with needs'], [
      ['lint', '0 → 1', '0 → 1'], ['test-api', '0 → 2', '0 → 2'], ['test-web', '0 → 7', '0 → 7'],
      ['build-api', '7 → 13', '<b>2 → 8</b>'], ['build-web', '7 → 10', '7 → 10'], ['smoke-api', '13 → 15', '8 → 10'],
      ['e2e-web', '13 → 17', '10 → 14'], ['deploy-thu', '17 → 18', '14 → 15'], ['<b>total</b>', '<b>18 min</b>', grn('15 min')],
    ], { fs: 17, kw: 120, km: '#404040', hm: ['#404040', O, B] }) +
    `<p class="cap" style="margin:0">node 01-lich.mjs — SIMULATION, not GitLab (macOS arm64, Node 26.8.1). Durations are ASSUMED (phut.json, minutes). ${TR}.</p>`,
    gantt([
      { t: 'lint', bars: [{ a: 0, b: 1, m: O }, { a: 0, b: 1, m: B }] },
      { t: 'test-api', bars: [{ a: 0, b: 2, m: O }, { a: 0, b: 2, m: B }] },
      { t: 'test-web', bars: [{ a: 0, b: 7, m: O }, { a: 0, b: 7, m: B }] },
      { t: 'build-api', bars: [{ a: 7, b: 13, m: O }, { a: 2, b: 8, m: B, lab: 'starts at 2' }] },
      { t: 'build-web', bars: [{ a: 7, b: 10, m: O }, { a: 7, b: 10, m: B }] },
      { t: 'smoke-api', bars: [{ a: 13, b: 15, m: O }, { a: 8, b: 10, m: B }] },
      { t: 'e2e-web', bars: [{ a: 13, b: 17, m: O }, { a: 10, b: 14, m: B }] },
      { t: 'deploy-thu', bars: [{ a: 17, b: 18, m: O }, { a: 14, b: 15, m: B, lab: '15' }] },
    ], { max: 18, w: 640, rh: 42, ticks: [0, 5, 10, 15, 18], leg: [[O, 'stages only'], [B, 'with needs']] }) +
    `<p class="cap" style="margin:0">Same numbers drawn as bars — build-api no longer waits for test-web.</p>`, 'r46') },

  { t: 'The critical path, and the number of slots', body: `
${flow([
    { t: 'test-web', s: '7 min', mau: R }, { t: 'build-web', s: '3 min', mau: R }, { t: 'e2e-web', s: '4 min', mau: R }, { t: 'deploy-thu', s: '1 min', mau: R },
  ], { h: 110, fs: 21 })}
<p class="cap" style="margin:0;text-align:center">critical path printed by 01-lich.mjs — 7 + 3 + 4 + 1 = exactly <b>15</b>. ${TR}.</p>
${two(cmp(['simultaneous slots', 'stages only', 'with needs'], [
      ['1', '26', '26'], ['2', '19', '16'], ['3', '18', '15'], ['unlimited', '18', '15'],
    ], { fs: 19, kw: 200, km: '#404040', hm: ['#404040', O, B] }),
    box('Shorten a link on this chain', 'Most likely test-web. Optimising test-api would not cut a single minute from the total.', 'lam') +
    box('A DAG does not create machines', 'With one slot both styles take 26 minutes. It helps only when a machine is idle and a job is blocked by a stage gate.', 'do2'))}
<p class="cap" style="margin:0">The simulation ignores: waiting for a runner, pulling images, fetching code, allow_failure, rules, manual jobs, how GitLab picks a job when slots are full.</p>` },

  { t: 'Step 2: one missing name, the build ships', body: `
${cmp(['node 02-hong.mjs — e2e-web is made to fail', 'e2e-web', 'deploy-thu'], [
      ['A. stages only', red('red') + ' at minute 17', grn('did NOT run')],
      ['B. full needs: [smoke-api, e2e-web]', red('red') + ' at minute 14', grn('did NOT run')],
      ['C. “quick optimisation”: needs only [smoke-api]', red('red') + ' at minute 14', red('RAN, minute 10 → 11')],
    ], { fs: 19, kw: 500, km: '#404040', hm: ['#404040', R, B] })}
<p class="cap" style="margin:0">SIMULATION, not GitLab — ${TR}. Someone deleted e2e-web from the deploy’s needs “to speed up”.</p>
${two(gantt([
      { t: 'A · e2e-web', bars: [{ a: 13, b: 17, m: R, lab: '✗ 17' }] },
      { t: 'A · deploy', bars: [] },
      { t: 'B · e2e-web', bars: [{ a: 10, b: 14, m: R, lab: '✗ 14' }] },
      { t: 'B · deploy', bars: [] },
      { t: 'C · e2e-web', bars: [{ a: 10, b: 14, m: R, lab: '✗ 14' }] },
      { t: 'C · deploy', bars: [{ a: 10, b: 11, m: G, lab: 'ran 10 → 11' }] },
    ], { max: 18, w: 560, rh: 36, lw: 120, ticks: [0, 5, 10, 15, 18] }) +
    `<p class="cap" style="margin:0">Illustration — the same rows on a time axis; an empty deploy row = did not run.</p>`,
    box('Case C', 'The deploy finished at minute 11; the test turned red at minute 14. The pipeline still ends red — but <b>red after the deploy happened</b>.', 'do2') +
    box('Who builds the fence?', 'With stages, the gate between stages stopped this for you. With needs, the fence is <b>the list you write yourself</b>.', 'lam'))}` },

  { t: 'Trap: “deploy only needs the build”', body: `
${box('A job with needs does not look at jobs it does not name', '— even if they are red in an earlier stage. The deploy job must have an <b>arrow path</b> (direct or through intermediate jobs) from <b>every mandatory check</b>. Reviewing a needs change, ask: “if this name goes, which check stops mattering?”', 'do2')}
<p style="margin:0;font-weight:700">An arrow path still does not guarantee protection — the deploy runs anyway if:</p>
${icards([
    ['warn', '1 · allow_failure: true', 'a check has it and fails.', O],
    ['bolt', '2 · when: always', 'an intermediate job runs and turns green although the check before it failed.', R],
    ['x', '3 · optional: true', 'a check is needed this way and rules leave it out of the pipeline.', P],
  ], 3)}
${box('cuongthai.com, 18/08/2026', 'The backend image built green, pushed green, swapped green — then the backend restarted in a loop and the API returned <b>502 for about seven minutes</b>. “The build is green” is not “the image runs”: the arrow into a deploy should pass through a check that <b>runs</b> the thing.', 'lam')}` },

  { t: 'parallel: one job, several copies', body: two(
    icards([
      ['layers', 'parallel: 3', 'Creates <b>job-name 1/3, 2/3, 3/3</b> (values 1 to 200). Each copy gets <code>CI_NODE_INDEX</code> and <code>CI_NODE_TOTAL</code>.', B],
      ['warn', 'No splitting for you', 'GitLab runs the same script three times. Splitting tests (<b>sharding</b>) is your part.', R],
      ['check', 'Node has it built in', '<code>node --test --test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL</code>', G],
    ], 1),
    sql(`import { test } from 'node:test';
test('thiet-bi: ca 1', () => {});
test('thiet-bi: ca 2', () => {});
test('thiet-bi: ca 3', () => {});`, { lang: 'javascript', fs: 15 }) + `<p class="cap" style="margin:0">chia/test/thiet-bi.test.mjs — one of 5 files, 9 empty cases (dat-phong 2, thiet-bi 3, iot 1, tro-ly 2, dang-nhap 1).</p>` +
    cmp(['node 04-chia-test.mjs (REAL node --test)', 'cases'], [
      ['whole suite: 5 files', '9'],
      ['parallel: 3, splitting <b>forgotten</b> — total runs', red('27')],
      ['job 1/3 — dang-nhap, thiet-bi', '4'],
      ['job 2/3 — dat-phong, tro-ly', '4'],
      ['job 3/3 — iot', '1'],
      ['combined · duplicates', grn('9 · 0')],
    ], { fs: 16.5, kw: 360, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}. Node splits by <b>file</b>, not by duration — parts can be uneven. Shared database or port ⇒ flaky side by side (7.5).</p>`, 'r46') },

  { t: 'parallel:matrix: multiply by axes', body: two(
    yml(`stages: [build, thu]

build-dich-vu:
  stage: build
  image: node:$NODE_VERSION
  parallel:
    matrix:
      - DICH_VU: [api, web, thu-iot]
        NODE_VERSION: ["22", "24"]
  script:
    - echo "build $DICH_VU tren Node $NODE_VERSION"`, { fs: 14 }) +
    box('A uniform order form “size × colour”', 'Each cell is one shirt. Matrix variables become environment variables, usable in <code>image</code> and <code>tags</code>. Job names: <code>build-dich-vu: [api, 22]</code>. At most <b>200</b> combinations.', 'lam'),
    yml(`thu-dich-vu:
  stage: thu
  image: node:$NODE_VERSION
  parallel:
    matrix:
      - DICH_VU: [api, web, thu-iot]
        NODE_VERSION: ["22", "24"]
  needs:
    - job: build-dich-vu
      parallel:
        matrix:
          - DICH_VU: ['$[[ matrix.DICH_VU ]]']
            NODE_VERSION: ['$[[ matrix.NODE_VERSION ]]']
  script:
    - echo "thu $DICH_VU tren Node $NODE_VERSION"`, { fs: 13.5, hl: [12, 13] }) +
    `<p class="cap" style="margin:0">matrix.gitlab-ci.yml — read with js-yaml and simulated, not run on GitLab. <code>$[[ matrix.… ]]</code> = “the value of the cell being built” (GitLab 18.6+).</p>`) },

  { t: 'Program 03: one to one, or one to all', body: two(
    bip(false) + `<p class="cap" style="margin:0;text-align:center"><b>A.</b> needs with the matrix expression: each thu job waits for exactly one build job</p>`,
    bip(true) + `<p class="cap" style="margin:0;text-align:center"><b>B.</b> <code>needs: [build-dich-vu]</code> (base name only): each waits for all 6 → <b>36 arrows instead of 6</b></p>`) + `
${two(box('Block B is a common trap', 'Not wrong, but the DAG turns back into a stage gate: web slow ⇒ the api test waits too. <b>C.</b> a 3rd axis MUI_GIO (3 time zones) ⇒ <b>18</b> jobs per job name.', 'do2'),
    box('Conditions', 'Same variable order as the needed job; substituted when config is read (no CI/CD variables). Before 18.6: concrete values. No <code>optional: true</code>.', 'lam'))}
<p class="cap" style="margin:0">node 03-matrix.mjs — SIMULATION: build-dich-vu expands to 6 jobs, thu-dich-vu to 6 jobs. ${TR}; figure redraws its lines.</p>` },

  { t: 'Parent-child pipelines: split one big file', body: two(
    yml(`stages: [kich-hoat, deploy]
api:
  stage: kich-hoat
  trigger:
    include:
      - local: api/ci.yml
    strategy: mirror
  rules:
    - changes: [api/**/*]
deploy-thu:
  stage: deploy
  script:
    - echo "deploy thu"`, { fs: 13.5, hl: [7] }) + `<p class="cap" style="margin:0">Excerpt, blank lines dropped: job <b>web</b> is the same with <code>web/ci.yml</code> and <code>web/**/*</code>. Only read with js-yaml.</p>`,
    parentChild() + box('A monorepo foreman', 'A trigger job creates another pipeline <b>in the same project</b> from another file — each team gets its own work order.', 'lam'), 'r46') },

  { t: 'strategy: the easiest thing to get wrong', body: two(
    cmp(['05-trigger.mjs · api child has a FAILED test', 'job api (trigger)', 'deploy-thu'], [
      ['strategy: (not declared)', grn('green'), red('RUNS')],
      ['strategy: mirror', red('RED'), grn('does not run')],
    ], { fs: 18, kw: 250, km: '#404040', hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">SIMULATION, not GitLab — ${TR}.</p>` +
    box('Without strategy', 'The trigger job is marked successful as soon as the child pipeline is <b>created</b> — it does not wait for it to finish. <code>strategy: mirror</code> (since GitLab 18.2) copies the status exactly; older files say <code>depend</code>, the docs now recommend mirror.', 'do2'),
    layers([
      { t: 'Depth', s: 'a child can have children — at most two levels', i: 'layers', mau: B },
      { t: 'Hierarchy', s: 'up to 1000 downstream pipelines by default', i: 'net', mau: O },
      { t: 'include', s: 'trigger:include accepts at most three files', i: 'file', mau: G },
      { t: 'Source', s: 'child sees CI_PIPELINE_SOURCE = parent_pipeline; MR parent ⇒ rules on $CI_MERGE_REQUEST_ID', i: 'search', mau: P },
      { t: 'Visibility', s: 'not in the project’s pipeline list — open it from the parent', i: 'eye', mau: N },
      { t: 'Trigger job', s: 'needs, rules, stage, variables, when, parallel, resource_group, environment… no script', i: 'list', mau: R },
    ], { kw: 0, doc: true }), 'r46') },

  { t: 'Passing files from parent to child', body: two(
    yml(`stages: [build, con]

build-api:
  stage: build
  script:
    - echo "ban-$CI_COMMIT_SHORT_SHA" > ban.txt
  artifacts:
    paths: [ban.txt]

api-con:
  stage: con
  needs: [build-api]
  variables:
    PARENT_PIPELINE_ID: $CI_PIPELINE_ID
  trigger:
    include:
      - local: api/ci.yml
    strategy: mirror`, { fs: 13, hl: [13, 14] }) + `<p class="cap" style="margin:0">Parent file.</p>`,
    yml(`doc-ban:
  needs:
    - pipeline: $PARENT_PIPELINE_ID
      job: build-api
  script:
    - cat ban.txt`, { fs: 15, hl: [3, 4] }) + `<p class="cap" style="margin:0">api/ci.yml (con-nhan.gitlab-ci.yml here). Both only re-read with js-yaml.</p>` +
    flow([{ t: 'parent', s: 'build-api → ban.txt', mau: B }, { t: 'child doc-ban', s: 'needs:pipeline:job', mau: P }], { w: 640, h: 110, fs: 18 }) +
    box('The child is another pipeline', 'It does not get the parent’s artifacts automatically: pass the parent pipeline ID down, then ask for that exact job. The needed job must have <b>succeeded</b>; this syntax cannot be used in a trigger job.', 'lam'), 'r46') },

  { t: 'Multi-project pipelines: another repository', body: two(
    yml(`stages: [e2e]

goi-e2e:
  stage: e2e
  variables:
    BAN_CAN_THU: $CI_COMMIT_SHORT_SHA
  trigger:
    project: nhom-cua-ban/labflow-e2e
    branch: main
    strategy: mirror`, { fs: 15 }) + `<p class="cap" style="margin:0">QA keeps the e2e suite in its own repo — nhom-cua-ban/labflow-e2e is a made-up name.</p>` +
    box('Variables going down', 'YAML variables are forwarded (<code>yaml_variables: true</code>); variables typed for a manual run are not (<code>pipeline_variables: false</code>). Jenkins: <code>build</code> step, <code>upstream</code> (2.4).', 'lam'),
    cmp(['Question', 'Parent-child', 'Multi-project'], [
      ['Where the config lives', 'Same repository', 'The triggered project’s repository'],
      ['Where you see it', 'Inside the parent pipeline', 'In the triggered project’s pipeline list'],
      ['$CI_PIPELINE_SOURCE downstream', '<code>parent_pipeline</code>', '<code>pipeline</code>'],
      ['Permissions', 'Those of the current project', 'Whoever runs upstream must be allowed to start pipelines downstream'],
      ['Nesting limit', 'Two child levels', 'Docs: no nesting limit (independent pipelines)'],
    ], { fs: 15.5, kw: 150, km: '#404040', hm: ['#404040', B, P] }), 'r46') },

  { t: 'Dynamic child pipelines: the attacker’s view', body: two(
    yml(`stages: [sinh, chay]

sinh-cau-hinh:
  stage: sinh
  image: node:22
  script:
    - node ci/sinh-con.mjs api web > con.yml
  artifacts:
    paths: [con.yml]

chay-con:
  stage: chay
  trigger:
    include:
      - artifact: con.yml
        job: sinh-cau-hinh
    strategy: mirror`, { fs: 12.5, hl: [7, 15, 16] }) + `<p class="cap" style="margin:0">A job writes YAML, a later job runs it. ci/sinh-con.mjs is a script you would write.</p>` + box('Real danger', 'A generator running with <b>more rights</b> than whoever supplies its data.', 'do2'),
    cmp(['06-sinh-con.mjs', 'REAL git + js-yaml in a temporary repository'], [
      ['folders changed', 'api, web'],
      ['con.yml · strict', 'job test-api runs <code>npm test --prefix api</code>, job test-web runs <code>npm test --prefix web</code>'],
      ['odd name · careless', 'an outsider’s branch adds a folder whose name has newlines ⇒ jobs in con.yml: test-1, ' + red('len-may-that') + ', .an'],
      ['odd name · strict', grn('stops') + ' — odd folder name:<br><code style="font-size:14px">"z\\nlen-may-that:\\n  script: [echo CHEN-VAO]\\n.an:\\n  x: 1"</code>'],
    ], { fs: 16, kw: 150, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}; folder name verbatim. The careless way produced a job <b>nobody wrote</b>.</p>` +
    box('Three layers of defence', '① names must match <code>/^[a-z][a-z0-9-]{0,30}$/</code> · ② a library writes the YAML (or a fixed list) · ③ unknown branches never touch secrets or production runners (7.4, 8.4).', 'do2'), 'r46') },

  { t: 'Reading the pipeline graph', body: two(
    icards([
      ['layers', 'Group jobs by: Stage', 'One column per stage.', B],
      ['branch', 'Group jobs by: Job dependencies', 'Grouped by needs; turn on <b>Show dependencies</b> to draw links. Hover a job to highlight what it depends on.', G],
      ['net', 'Downstream pipelines', 'Cards to the right of the graph.', P],
      ['warn', 'Mini graphs (in lists)', 'Always grouped by stage — do not infer the real order from them.', R],
    ], 1),
    `<p style="margin:0;font-weight:700">Build → Pipelines → open a pipeline, then:</p>` +
    steps(['<b>First red job</b> — the earliest one, not the one at the end',
      '<b>Follow it down</b> — which jobs were skipped because they need it? Which ran anyway, and should they have?',
      '<b>Longest chain</b> — from the job that ends last, walk back through the parent that ends last',
      '<b>Waiting or running?</b> — stuck pending = too few slots or a wrong tag, not a needs problem']) +
    box('The docs say it plainly', 'Pipelines using needs can be more efficient, but also <b>harder to understand and analyse</b>.', 'lam')) },

  { t: 'Step 3: watch the DAG on your GitLab', body: `
${two(yml(`stages: [kiem, build, thu]

default:
  image: node:22
  tags: [jgc-lab]

lint:      { stage: kiem,  script: [sleep 10] }
test-api:  { stage: kiem,  script: [sleep 20] }
test-web:  { stage: kiem,  script: [sleep 70] }
build-api: { stage: build, script: [sleep 60], needs: [lint, test-api] }
build-web: { stage: build, script: [sleep 30], needs: [lint, test-web] }
smoke-api: { stage: thu,   script: [sleep 20], needs: [build-api] }

chia-test:
  stage: kiem
  parallel: 3
  script:
    - echo "job $CI_NODE_INDEX/$CI_NODE_TOTAL"`, { fs: 12.5 }) + `<p class="cap" style="margin:0">thu-dag.gitlab-ci.yml → jgc-lab/labflow, branch thu-7-1.</p>`,
    box('concurrent in config.toml (6.3)', 'The runner must accept several jobs at once. The first command prints e.g. <code>concurrent = 1</code> — <b>write it down</b>, restore it afterwards.', 'lam') +
    box('You should see', '<b>Job dependencies</b> view: build-api starts while test-web still runs; chia-test = <b>1/3, 2/3, 3/3</b>, each log printing its own number.', 'xanh'), 'r64')}
${sh(`# Run inside jgc-lab/lab. Look at the old value FIRST and write it down.
docker compose exec runner grep '^concurrent' /etc/gitlab-runner/config.toml
# Set 6 for the trial.
docker compose exec runner sed -i 's/^concurrent = .*/concurrent = 6/' /etc/gitlab-runner/config.toml
# After the trial, run inside jgc-lab/lab. Replace 1 with the old value you wrote down.
docker compose exec runner sed -i 's/^concurrent = .*/concurrent = 1/' /etc/gitlab-runner/config.toml`, { title: 'reference — not run in this lesson (no GitLab Runner on the authoring machine); the lesson’s two blocks', fs: 12 })}` },

  { t: 'cuongthai.com, and how it is done at work', body: `
${two(box('When you do not need this yet', 'cuongthai.com deploys with a manual script in a fixed order; GitHub Actions runs lint and typecheck. One person, one VPS: two or three parallel checks are enough.', 'lam'),
    box('What needs cannot do — 03/07 and 06/07/2026', 'It orders jobs only <b>inside one pipeline</b>: two deploy processes raced each other. You need a “one deploy at a time” lock — <code>resource_group</code> (8.2).', 'do2'))}
${icards([
    ['git', 'Reviewed like code', 'A change to the deploy job’s needs is approved by someone who understands the pipeline.', B],
    ['chart', 'Measure first', 'Record each job’s duration, find the longest chain, fix that link.', O],
    ['tag', 'Name by work and part', '<code>test-api</code>, not <code>job2</code>.', G],
    ['folder', 'Monorepo', 'Each team owns its child file; the parent stays thin. include and templates: 7.3.', P],
    ['user', 'Typical intern tasks', '“Split the suite into 3 parts” · “add a scan job, deploy must still wait for it” · “a needed job does not exist, fix it”.', N],
    ['link', 'When it pays off', 'DAG: several parts, several people, idle machines. Parent-child: a hard-to-read file, parts with different owners.', B],
  ], 3)}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Stages vs needs?', 'A later stage waits for the whole earlier one; needs starts a job as soon as the named jobs finish — a DAG.', 'Why might needs not speed it up? → one slot, or the job is not on the critical path', '“needs makes jobs run faster” — only start earlier'],
    ['Intern / fresher', 'Does parallel: 5 make tests 5× faster?', 'Not by itself: split with CI_NODE_INDEX / CI_NODE_TOTAL; every job still pays start-up time.', 'Why flaky after splitting? → shared data/ports, hidden order', 'Not realising all five run the same suite'],
    ['1–2 yrs', 'Child red, parent green. Why?', 'A trigger job without strategy succeeds as soon as the child is created — add strategy: mirror.', 'When not mirror? → notification / side task the team accepts', 'Blaming allow_failure first'],
    ['3+ yrs', '12 services, 40-minute pipeline?', 'Measure jobs and runner waits; run by what changed; DAG lanes; a child per service; cache/artifacts right; capacity if queued.', 'Risk of changed-only? → shared library changes, dependants untested', 'Adding machines before measuring'],
  ], { fs: 18, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>GitLab waits <b>stage by stage</b> by default; needs lets a job go as soon as what it needs is ready</li>
<li>A deploy is protected only by the <b>arrows into it</b> — never delete a check’s name for speed</li>
<li>A DAG saves time only when slots are idle; only the <b>longest chain</b> decides the total</li>
<li>parallel only multiplies jobs; needs on the <b>base name</b> waits for every copy</li>
<li>Trigger job without strategy = green once created ⇒ <b>strategy: mirror</b></li>
<li>A YAML generator treats repository data as <b>untrusted</b></li>
</ul>
${box('Next', '<b>7.2 — cache vs artifacts</b>, and why builds are slow.', 'lam')}` },
]);
