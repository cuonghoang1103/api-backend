/**
 * jgc-09-4 — Jenkins & GitLab CI · Chapter 9 · Lesson 9.4 "The side-by-side table and how to choose a platform"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s09-porting-one-pipeline-across-three-platfo.mjs
 * › jgc-9-4-bang-doi-chieu. Mã/lệnh chép nguyên. Output 01-chung-rieng, 02-chi-phi, 03-loc, 04-trong-so in TIẾNG VIỆT ⇒ vẽ lại
 * bảng/hình tiếng Anh đúng từng con số, ghi "Vietnamese output translated". Giá, hạn mức, cấu hình máy: chỉ theo bài (đọc 2026-12-09).
 * Lệnh gh/curl đo thời lượng: bài ghi "Not run" ⇒ terminal "reference".
 */
import { lamDeck, sql, yml, sh, two, three, box, icards, cmp, layers, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-09-4', code: 'JGC 9.4', title: 'The side-by-side table and how to choose a platform', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const js = (src, o = {}) => sql(src, { lang: 'javascript', ...o });

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};

/* Thanh ngang. items: [{ t, v, m, lab }] ; opts: { w, max, lw (rộng nhãn), bh, gap, fs, ref: { v, t } } */
function hbars(items, o = {}) {
  const { w = 540, lw = 170, bh = 30, gap = 12, fs = 16, max = Math.max(...items.map((x) => x.v)), ref, pad = 90 } = o;
  const h = items.length * (bh + gap) + (ref ? 22 : 4);
  const sc = (v) => ((w - lw - pad) * v) / max;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  items.forEach((it, i) => {
    const y = i * (bh + gap) + 2, m = hx(it.m || B);
    s += `<text x="${lw - 10}" y="${y + bh / 2 + 6}" text-anchor="end" font-size="${fs}" font-weight="700" fill="#333">${it.t}</text>`;
    s += `<rect x="${lw}" y="${y}" width="${Math.max(3, sc(it.v))}" height="${bh}" rx="5" fill="${m}22" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${lw + Math.max(3, sc(it.v)) + 8}" y="${y + bh / 2 + 6}" font-size="${fs}" font-weight="800" fill="${m}" paint-order="stroke" stroke="#fff" stroke-width="4">${it.lab ?? it.v}</text>`;
  });
  if (ref) {
    const x = lw + sc(ref.v);
    s += `<line x1="${x}" y1="0" x2="${x}" y2="${h - 18}" stroke="${R}" stroke-width="2.2" stroke-dasharray="6 4"/>`;
    s += `<text x="${x}" y="${h - 3}" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">${ref.t}</text>`;
  }
  return s + '</svg>';
}

/* Hàng 5 bước có mũi tên + mô tả. */
function boxRow(items, o = {}) {
  const { w = 1110, bh = 80, gap = 26, fs = 19, dfs = 15 } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = bh + 14 + nd * (dfs + 5) + 6;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="b94" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 - 4}" text-anchor="middle" font-size="${fs - 3}" font-weight="700" fill="#777">${it.n}</text>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 + 20}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${bh + 26 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${bh / 2 + 2}" x2="${x + bw + gap - 3}" y2="${bh / 2 + 2}" stroke="${N}" stroke-width="3" marker-end="url(#b94)"/>`;
  });
  return s + '</svg>';
}

const IN = '<span class="xanh">still in</span>', ASK = '<span style="color:#b07d00;font-weight:700">ask first</span>', OUT = '<span style="color:#aaa">—</span>';

export const slides = lamDeck({ chuong: 'Chapter 9 — One pipeline, three platforms', bai: '9.4' }, [
  { cover: true, t: 'The side-by-side table<br>and how to choose a platform', sub: 'Start from the project’s constraints;<br>the tool is settled last.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>One comparison of the three platforms you ported to (9.1 → 9.2 → 9.3)</li>
<li>What each <b>costs</b>, what to do when a client <b>insists on Jenkins</b>, and what to say to “<b>which CI tool would you choose?</b>”</li>
</ul>
${two(box('Analogy: picking a vehicle', 'Nobody can answer “which vehicle is best”. Does the road flood, how many ride, who pays for fuel, does the company already provide a car? All three platforms test, build, scan and deploy — the differences are who looks after the machines, where code and secrets live, what is billed, what you build yourself.', 'lam'),
    icards([
      ['x', 'Hard constraint', 'a condition that <b>eliminates</b> an option when unmet — “code must not leave the client’s network”', R],
      ['sync', 'Trade-off', 'gaining one thing by giving up another — discussed only once the hard constraints pass', G],
    ], 1))}
${box('↪ GitHub Actions 15.4', 'Public repos on standard runners use no billed minutes; private repos are billed per job, rounded up to the minute. Ran T1–T9 on all three? Then you have evidence — otherwise it is a port on paper.', '')}` },

  { t: 'Ask about the road before the vehicle', giua: true, body: `
${boxRow([
    { n: 'Step 1', t: 'What exists?', d: ['Where the code lives,', 'which CI the team runs,', 'what the client named.'], m: B },
    { n: 'Step 2', t: 'Hard constraints', d: ['Network, data, mandatory', 'approval, budget ceiling.', 'Unmet ⇒ eliminated.'], m: R },
    { n: 'Step 3', t: 'Who runs it?', d: ['Named people who patch,', 'back up, respond when', 'the queue is stuck.'], m: O },
    { n: 'Step 4', t: 'Trade-offs, cost', d: ['Compare the survivors', 'with this project’s', 'own numbers.'], m: G },
    { n: 'Step 5', t: 'Small trial', d: ['Run one real pipeline,', 'write the decision and', 'when to revisit it.'], m: P },
  ], { fs: 22, dfs: 18, bh: 110 })}
${icards([
    ['server', 'Who looks after the machines', '', B],
    ['lock', 'Where code and secrets live', '', R],
    ['money', 'What you are billed for', '', O],
    ['gear', 'What you must build yourself', '', G],
  ], 4)}
${box('Self-hosted vs SaaS', 'Introduced in the opening lesson (SaaS = run for you by the vendor) — here it is used to <b>decide</b>.', 'lam')}` },

  { t: 'Comparison 1: the concepts you ported', body: `
${tt(['Job to be done', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Pipeline file', '.github/workflows/*.yml', 'Jenkinsfile', '.gitlab-ci.yml'],
    ['When it runs', 'on:', 'Job configuration + when', 'workflow:rules, rules'],
    ['Ordering', 'needs', 'Stage order, parallel', 'stages, needs'],
    ['Several versions', 'strategy.matrix', 'matrix', 'parallel:matrix'],
    ['Where it runs', 'runner, runs-on', 'agent, label', 'runner, tags'],
    ['Secrets', 'secrets', 'Credentials + withCredentials', 'CI/CD variables'],
    ['Image push token (our port)', 'GITHUB_TOKEN provided', '<span class="do">You create and rotate it</span>', 'CI_REGISTRY_PASSWORD provided'],
    ['Deploy approval', 'environment with reviewers', 'input + submitter', 'when: manual; protected environment'],
    ['One deploy at a time', 'concurrency', 'lock (plugin)', 'resource_group'],
    ['Reuse', 'actions, reusable workflows', 'shared libraries, plugins', 'include, extends, components'],
  ], { fs: 17.5, w: [240], hc: ['#404040', '#24292f', '#b85a2b', '#7b4fa0'] })}
${box('“Same row” ≠ “behaves identically”', 'When a job listed in needs is excluded by a condition, each platform reacts differently (9.3). Keep this table next to your screen in week one.', 'do2')}` },

  { t: 'Try it 1: what is rewritten when you switch?', body: tw(
    sh(`cd jgc-lab
mkdir b94
cd b94
npm init -y
npm install js-yaml@4
node 01-chung-rieng.mjs ..`, { title: 'b94 — needs b91, b92, b93 and the lab of 0.1', fs: 15 }) +
    `<p class="cap" style="margin:0">01-chung-rieng.mjs hashes (SHA-256 “fingerprint”) the four ci/ scripts in b91, b92, b93, then counts the platform-specific “working” lines (no blank or comment-only lines).</p>` +
    box('IDENTICAL in all three places', 'The four scripts are byte-for-byte the same: <b>75 lines</b> carried over. What is rewritten is each platform’s “shell”.', 'xanh'),
    tt(['ci/ script', 'b91 · b92 · b93 (SHA-256, 12 chars)', ''], [
      ['test.sh', '660e9732c10c ×3', '<span class="xanh">IDENTICAL</span>'],
      ['smoke.sh', 'dcba848d5f24 ×3', '<span class="xanh">IDENTICAL</span>'],
      ['scan.sh', '4574cb49eb3f ×3', '<span class="xanh">IDENTICAL</span>'],
      ['deploy.sh', '5113a3906e6b ×3', '<span class="xanh">IDENTICAL</span>'],
    ], { fs: 16 }) +
    hbars([
      { t: 'carried over', v: 75, m: G, lab: '75 (4 scripts)' },
      { t: 'GitHub Actions', v: 82, m: '#24292f', lab: '82 release.yml' },
      { t: 'Jenkins', v: 170, m: N, lab: '170 (+deploy, kiem-sha)' },
      { t: 'GitLab CI', v: 86, m: P, lab: '86 (+gop-thu)' },
    ], { w: 560, lw: 140, bh: 30, gap: 10, fs: 15, pad: 190 }) +
    `<p class="cap" style="margin:0">Working lines, real run on the authoring machine. ${TR} (GIỐNG NHAU = IDENTICAL).</p>`, '1fr 560px') },

  { t: 'Scripts travel, the platform shell is rewritten', body: tw(
    layers([
      { t: 'Platform shell (rewritten)', s: 'Triggers, stages/jobs, machine selection, secrets, approval, locks.', i: 'pipe', mau: R },
      { t: 'Scripts in the repo (carried over)', s: 'test.sh, smoke.sh, scan.sh, deploy.sh — they also run on your machine.', i: 'term', mau: G },
      { t: 'Application (unchanged)', s: 'LabFlow code, Dockerfile, tests.', i: 'box', mau: B },
    ], { kw: 0, doc: true }),
    box('Do not read line counts as a quality score', 'They depend on line breaks — a line holding a single bracket counts too.', 'do2') +
    box('What you can read', 'Jenkins is longer because it rebuilds approval and locking itself, as a separate deploy job (9.2).', 'lam') +
    box('Rule to keep', 'Build and deploy logic as scripts in the repo; the pipeline file only calls them. Switching gets far cheaper, and you debug locally without push-and-pray.', 'xanh'), '1fr 1fr') },

  { t: 'Comparison 2: self-hosting', body: `
${tt(['Question', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['SaaS offering?', 'Yes (GitHub.com)', 'GitLab’s comparison page: Jenkins deployments must be self-hosted', 'Yes (GitLab.com)'],
    ['Self-host the control plane?', 'Yes, GitHub Enterprise Server (Actions enabled)', 'Yes', 'Yes (Self-Managed)'],
    ['Self-host only the job machines?', 'Self-hosted runner', 'Agent', 'Your own runner'],
    ['Hosts source code', 'Yes', '<span class="do">No</span>, needs a separate Git system', 'Yes'],
    ['Machine size in the docs', 'Enterprise Server with Actions: ≥ 8 vCPU, 64 GB RAM + external object storage', 'Min 256 MB RAM, 1 GB disk; small team 4 GB+ RAM, 50 GB+ disk', 'Single node baseline 8 vCPU, 16 GB; memory-constrained from 8 GB'],
  ], { fs: 16.5, w: [210], hc: ['#404040', '#24292f', '#b85a2b', '#7b4fa0'] })}
<p class="cap" style="margin:0">Official pages read on 2026-12-09 — requirements change, open the links before promising. vCPU = virtual core; object storage = S3-style. Jenkins figures are the controller only; it also needs Java (21 or 25 when read).</p>
${box('Trap — “the client requires self-hosting, so it has to be Jenkins”', 'All three families self-host: Jenkins, GitLab Self-Managed, GitHub Enterprise Server. Often only the job machines must be inside the network. Ask: “what must not leave — code, secrets, logs, or only the route to production?”', 'do2')}` },

  { t: 'Applied to cuongthai.com: RAM on paper', body: tw(
    hbars([
      { t: 'Jenkins small team', v: 4, m: N, lab: '4 GB+' },
      { t: 'cuongthai.com VPS', v: 6, m: G, lab: '6 GB (already full)' },
      { t: 'GitLab, lowest', v: 8, m: P, lab: '8 GB (memory-constrained)' },
      { t: 'GitLab baseline', v: 16, m: P, lab: '16 GB' },
      { t: 'GHES with Actions', v: 64, m: '#24292f', lab: '64 GB' },
    ], { w: 620, lw: 170, max: 64, fs: 17, bh: 44, gap: 20 }) +
    `<p class="cap" style="margin:0">Illustration — the lesson’s documented figures drawn to scale (controller / single node only).</p>`,
    box('Wrong even on paper', 'One 6 GB VPS already runs the web app, PostgreSQL and Redis. The lowest figure GitLab mentions is <b>8 GB</b> — GitLab Self-Managed does not belong on that machine.', 'do2') +
    box('Not theory', 'The project has had processes killed for running out of RAM during parallel builds on the VPS.', 'lam'), '640px 1fr') },

  { t: 'Cost: three kinds of meter', body: `
${icards([
    ['money', 'Taxi', 'bills per kilometre — SaaS minutes', B],
    ['clock', 'Rental', 'bills per month — per-user plans', O],
    ['server', 'Buy the car', 'pay fuel and repairs yourself — self-hosting', N],
  ], 3)}
${tt(['Platform', 'What you pay for (read 2026-12-09)', 'Where no minutes are billed'], [
    ['GitHub.com', 'Each plan includes compute usage: Free 12 USD, Team 18 USD per month; a 2-core Linux runner costs 0.006 USD per minute; extra use is paid', 'Standard runners on public repos; self-hosted runners'],
    ['GitLab.com', 'Compute minutes: Free 400, Premium 10,000 per group per month; Premium 29 USD per user per month, billed annually; Free limited to 5 users in a private group', 'Jobs on your own runners'],
    ['Jenkins', 'Open source, no licence fee; you pay in machines, disk and operator hours', 'Nothing counts minutes'],
  ], { fs: 17, w: [130, 0, 290] })}
${box('Licensing', 'GitLab Community Edition uses the MIT licence; Enterprise Edition has its own, more restrictive one. “There is a free version” ≠ “every feature is free”.', 'lam')}` },

  { t: 'Try it 2: what do the build minutes cost?', body: `
${js(`// ASSUMPTIONS — edit for your project (these minutes are NOT measurements)
const PHUT = { test: 2.4, build: 4.5, scan: 1.3, deploy: 1.2 };
const LUOT = { mr: 200, main: 60 }; // runs per month: pull/merge requests, and pushes to main
// PRICES, QUOTAS — read from official pages on 2026-12-09, re-read before relying on them
const GH = { giaLinux2Core: 0.006, kemFreeUsd: 12 };
const GL = { phutFree: 400, phutPremium: 10000, giaPremiumMoiNguoi: 29 };`, { fs: 12.5, hl: [2, 3] })}
${`<p class="cap" style="margin:0">02-chi-phi.mjs (excerpt) reads the real release.yml (9.1) and .gitlab-ci.yml (9.3): GitHub rounds UP per job; GitLab merges extends, checks tags (saas-* = billed) and rules. Run: <code>node 02-chi-phi.mjs ..</code></p>`}
${tw(tt(['GitLab.com job', 'copies', 'runs on'], [
      ['test', '×2', 'your runner (not billed)'],
      ['build', '×1', '<span class="do">GitLab runner (billed)</span>'],
      ['scan', '×1', '<span class="do">GitLab runner (billed)</span>'],
      ['deploy', '×1', 'your runner (not billed)'],
    ], { fs: 15.5 }),
    tt(['ESTIMATE, not a real bill', 'Result'], [
      ['GitHub, private repo, GitHub runners', '2100 min ≈ <b>12.60 USD</b>'],
      ['Free includes 12 USD', 'over by <b>0.60 USD</b>'],
      ['GitLab.com, the 9.3 file as is', '348 min — Free 400: <span class="xanh">ENOUGH</span>'],
      ['GitLab.com, EVERY job on GitLab runners', '1668 min — Free 400: <span class="do">SHORT 1268</span>'],
      ['Premium includes 10000 min', 'but 5 people = <b>145 USD/month</b>'],
      ['Self-host: machine 20 USD, hour 10 USD', '2 h ⇒ 40 · 8 h ⇒ 100 · 20 h ⇒ <b>220 USD</b>'],
    ], { fs: 15.5, w: [250] }) +
    `<p class="cap" style="margin:0">Assumed 200 PR/MR runs and 60 main runs per month. ${TR}.</p>`, '1fr 1fr')}` },

  { t: 'Reading the estimate', body: tw(
    hbars([
      { t: '9.3 file as is', v: 348, m: G, lab: '348 min' },
      { t: 'everything hosted', v: 1668, m: R, lab: '1668 min' },
    ], { w: 560, lw: 160, max: 1668, bh: 40, gap: 16, fs: 17, ref: { v: 400, t: 'Free quota 400' } }) +
    hbars([
      { t: '2 h care / month', v: 40, m: N, lab: '40 USD' },
      { t: '8 h', v: 100, m: N, lab: '100 USD' },
      { t: '20 h', v: 220, m: N, lab: '220 USD' },
    ], { w: 560, lw: 160, max: 220, bh: 30, gap: 10, fs: 16 }) +
    `<p class="cap" style="margin:0">Illustration — the program’s numbers drawn to scale (one set of assumptions).</p>`,
    icards([
      ['server', 'Where the runner sits matters more than the platform', 'The 9.3 file sends test and deploy to your runner (jgc-lab); only build and scan bill. Same pipeline all hosted: quota exceeded.', B],
      ['money', '“No minutes billed” ≠ “free”', 'Power, disk, patching — people hours easily outgrow machine money.', O],
      ['warn', 'Simplified formula', 'No artifact or cache storage fees, small runner factor = 1, no reruns.', R],
    ], 1), '580px 1fr') },

  { t: 'Replace assumptions with measurements', body: `
${sh(`# GitHub: start / end time of each job in one run (needs a logged-in GitHub CLI)
gh run list --workflow release.yml --limit 10
gh run view <id-luot> --json jobs --jq '.jobs[] | [.name, .startedAt, .completedAt] | @tsv'

# GitLab: duration (seconds) of recent jobs; the token only needs API read access
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "https://gitlab.com/api/v4/projects/<id-project>/jobs?per_page=20" | jq -r '.[] | [.name, .status, .duration] | @tsv'

# Jenkins: duration (milliseconds) of one job's builds
curl -sg -u "$JENKINS_USER:$JENKINS_TOKEN" "http://localhost:8080/job/<ten-job>/job/main/api/json?tree=builds[number,duration,result]" | jq`, { title: 'reference — not run (no Jenkins, no GitHub or GitLab account on the authoring machine) — long lines wrap on screen', fs: 12.5 }).replace('<pre', '<pre style="white-space:pre-wrap;word-break:break-all"')}
${three(box('You should see', 'GitHub: one line per job, name + two timestamps. GitLab: name, status, seconds. Jenkins: JSON with a <code>builds</code> array.', 'lam'),
    box('Tokens', 'Keep them in environment variables — never typed into a file in the repo.', 'do2'),
    box('Done when', 'The four numbers in <code>PHUT</code> are your own measurements.', 'xanh'))}` },

  { t: 'Security: approval gates, keys, patching', body: `
${tt(['Question', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Can an approver be mandatory?', 'Private repos on Free, Pro, Team: no required reviewers (public only)', 'input with submitter, needs correct authorisation', 'Protected environments + approvals: Premium, Ultimate'],
    ['Who patches the CI platform?', 'GitHub (SaaS); you patch your runners', '<span class="do">You</span>: controller, agents, every plugin', 'GitLab (SaaS); you on Self-Managed'],
    ['Other people’s code enters through', 'actions', 'plugins, shared libraries', 'include, components'],
    ['Keeping a stray branch from the keys', 'Environment secrets + Deployment branches and tags (only main); private repos need Pro/Team+', 'Folder and a separate deploy job', 'Protected variables and branches'],
  ], { fs: 16.5, w: [200], hc: ['#404040', '#24292f', '#b85a2b', '#7b4fa0'] })}
${box('Why does GitHub need both?', 'Environment secrets only require a job to declare <code>environment:</code>. A branch <b>thu-nghiem</b> adds a job with <code>environment: production</code> — no branch rule, no reviewer ⇒ it gets the keys. Deployment branches limited to main ⇒ blocked.', 'lam')}` },

  { t: 'Two traps, and the ecosystem', body: two(
    box('Trap — “our private capstone repo has a production environment, so deploys are approved”', 'Per GitHub’s docs, on Free, Pro and Team required reviewers are only for public repos. GitLab Free has no protected environments either. Before promising “two people are needed to deploy”, open the plan page and make the gate <b>actually block once</b>.', 'do2') +
    box('The attacker’s view: Codecov, 2021', 'Its Bash Uploader was modified to send CI environment variables elsewhere; customers rotated every secret. Switching CI does not save you: pin versions or hashes, secrets only to the job that needs them, limit outbound network.', 'do2'),
    icards([
      ['puzzle', 'Jenkins', '2300+ community plugins (home page); the LTS line picks a new baseline every 12 weeks.', N],
      ['git', 'GitHub', 'The Actions Marketplace.', '#24292f'],
      ['layers', 'GitLab', 'Templates, include, CI/CD components — plus code hosting, registry, environments in one product.', P],
    ], 1) +
    box('Car modification parts', 'Each part can break. Ask what the project needs, who maintains it, who tests the new version.', 'lam')) },

  { t: 'Try it 3: filter by hard constraints', body: `
${js(`const NEN = [
  // name,                         inNetwork, forcedApproval, noServer, codeHost, maxUsers
  ['GitHub.com Free/Pro/Team',     false, false, true,  true,  Infinity],
  ['GitHub Enterprise Cloud',      false, true,  true,  true,  Infinity],
  ['GitHub Enterprise Server',     true,  '?',   false, true,  Infinity],
  ['GitLab.com Free (nhóm riêng)', false, false, true,  true,  5],
  ['GitLab.com Premium',           false, true,  true,  true,  Infinity],
  ['GitLab Self-Managed Free',     true,  false, false, true,  Infinity],
  ['GitLab Self-Managed Premium',  true,  true,  false, true,  Infinity],
  ['Jenkins (tự host)',            true,  true,  false, false, Infinity],
].map(([ten, trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi]) =>
  ({ ten, trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi }));`, { fs: 13.5, hl: [5] })}
<p class="cap" style="margin:0">03-loc.mjs (excerpt) — plan data sits in the file so you can edit it when vendors change (nhóm riêng = private group, tự host = self-hosted). Then <code>node 03-loc.mjs</code>.</p>
${two(box('“?” means “I have not checked”', 'Very different from “yes”. A <code>false</code> on a required constraint eliminates the row; a “?” turns it into <b>ask first</b>.', 'lam'),
    box('Read the cells carefully', 'Enterprise Cloud’s “forced approval” is inferred from GitHub’s stated limit — confirm before buying. Jenkins “has approval” only with correct authorisation; an admin still gets past it.', 'do2'))}` },

  { t: 'Try 3 result: the tool narrows the question', body: `
${tt(['Platform', 'Bank client: code stays in, approval forced · 40 people', 'Student team: no server, approval forced · 6 people', 'One operator: no extra server · 1 person'], [
    ['GitHub.com Free/Pro/Team', OUT, OUT, IN],
    ['GitHub Enterprise Cloud', OUT, IN, IN],
    ['GitHub Enterprise Server', ASK + ' (approval unchecked)', OUT, OUT],
    ['GitLab.com Free (private group)', OUT, OUT, IN],
    ['GitLab.com Premium', OUT, IN, IN],
    ['GitLab Self-Managed Free', OUT, OUT, OUT],
    ['GitLab Self-Managed Premium', IN, OUT, OUT],
    ['Jenkins (self-hosted)', IN + ' (needs a code host)', OUT, OUT],
  ], { fs: 16.5, w: [260] })}
<p class="cap" style="margin:0">“A filter written for this lesson — data per docs read 09/12/2026.” The program prints only the survivors; — = filtered out. ${TR}.</p>
${three(box('Bank', 'Jenkins and GitLab Self-Managed Premium remain; GHES needs a follow-up question.', 'lam'),
    box('Student team', 'Only paid plans remain. Honest way out: relax it (public repo, or “one reviews, another presses”) — and call it a convention.', 'do2'),
    box('Single operator', 'Four pass. Only now: where is the code? On GitHub ⇒ stay with Actions.', 'xanh'))}` },

  { t: 'Try it 4: why a scoring table cannot decide', body: tw(
    js(`const DIEM = { // scores 1–5 MADE UP for illustration, not measurements
  Jenkins:          { tuyBien: 5, itPhaiNuoi: 1, ganKhoMa: 2 },
  'GitLab CI':      { tuyBien: 3, itPhaiNuoi: 4, ganKhoMa: 5 },
  'GitHub Actions': { tuyBien: 3, itPhaiNuoi: 5, ganKhoMa: 4 },
};
const BO = {
  'người A (cần tuỳ biến)': { tuyBien: 6, itPhaiNuoi: 1, ganKhoMa: 1 },
  'người B (mã ở GitLab)':  { tuyBien: 1, itPhaiNuoi: 2, ganKhoMa: 5 },
  'người C (đội rất nhỏ)':  { tuyBien: 1, itPhaiNuoi: 6, ganKhoMa: 1 },
};`, { fs: 13 }) +
    `<p class="cap" style="margin:0">04-trong-so.mjs (excerpt): tuyBien = customisable, itPhaiNuoi = little to look after, ganKhoMa = close to the code host; persons A (needs customising), B (code on GitLab), C (very small team).</p>` +
    box('Trap — pick the tool first, tune the weights to match', 'Fix hard constraints and weights <b>before</b> scoring, write them down, let others challenge them.', 'do2'),
    `<p style="margin:0;font-size:18px"><b>Person A</b> — tie: = (order is print order only)</p>` +
    hbars([{ t: 'Jenkins', v: 33, m: N }, { t: 'GitLab CI', v: 27, m: P }, { t: 'GitHub Actions', v: 27, m: '#24292f' }], { w: 470, lw: 140, max: 37, bh: 24, gap: 6, fs: 15 }) +
    `<p style="margin:0;font-size:18px"><b>Person B</b></p>` +
    hbars([{ t: 'GitLab CI', v: 36, m: P }, { t: 'GitHub Actions', v: 33, m: '#24292f' }, { t: 'Jenkins', v: 17, m: N }], { w: 470, lw: 140, max: 37, bh: 24, gap: 6, fs: 15 }) +
    `<p style="margin:0;font-size:18px"><b>Person C</b></p>` +
    hbars([{ t: 'GitHub Actions', v: 37, m: '#24292f' }, { t: 'GitLab CI', v: 32, m: P }, { t: 'Jenkins', v: 13, m: N }], { w: 470, lw: 140, max: 37, bh: 24, gap: 6, fs: 15 }) +
    `<p class="cap" style="margin:0">node 04-trong-so.mjs — “ILLUSTRATION, scores and weights made up”. ${TR}.</p>`, '1fr 470px') },

  { t: 'When the client insists on Jenkins', body: tw(
    steps([
      '<b>Understand why</b> — closed network, an audited process, an existing ops team, or habit? The reason decides what you may propose',
      '<b>Read what exists</b> — freestyle jobs, Jenkinsfiles, shared libraries, plugins, agent labels',
      '<b>Follow the team standard</b> — use the shared library, install no plugins yourself, approve no scripts blindly',
      '<b>Keep a way out</b> — new logic in repo scripts; the Jenkinsfile only calls them',
      '<b>Propose with evidence</b> — waiting time, plugin failures, patching hours; a trial on one repo, not a move of everything',
    ]),
    box('At an outsourcing company', 'The tool is often fixed by the contract or the client’s infrastructure. An intern does not choose it — do well with what is there.', 'lam') +
    box('Migration is worth raising when…', 'nobody understands the configuration any more, a core plugin is unmaintained, or looking after Jenkins crowds out product work. GitLab’s Jenkins migration guide: make a plan first.', 'xanh') +
    box('Not a reason', '“I find YAML nicer than Groovy.”', 'do2'), '1fr 400px') },

  { t: 'What if…? And cuongthai.com', body: two(
    tt(['What if…?', 'Then'], [
      ['Code in GitLab, builds in Jenkins', 'Normal: GitLab sends a webhook to Jenkins. Ask whether build status is reported back to the merge request.'],
      ['The parent company uses Azure DevOps', 'A fourth platform (Azure DevOps course); the five steps still work. More platforms in 9.5.'],
      ['The vendor changes prices or plans', 'An old decision needs a “revisit when” line; repo scripts make leaving less painful.'],
      ['Two platforms side by side', 'Only one may deploy production — cuongthai.com, 2026-07-03: two deploy processes raced, the feed returned 500.'],
    ], { fs: 19, w: [200] }),
    box('cuongthai.com, filtered by this lesson', 'One person, code on GitHub, images built at home, the VPS pulls and swaps via deploy-nha.sh, secrets in .env; Actions runs lint, typecheck and the weekly disk cleanup. No need for machine-enforced approval, no wish for another server ⇒ <b>keep it as is</b>.', 'lam') +
    box('Revisit when (written in advance)', 'A second person gets release rights, you need a record of who released what, or manual building becomes the bottleneck.', 'xanh')) },

  { t: 'How companies do it: the ADR', body: tw(
    yml(`ADR-007: CI platform for the LabFlow project
Context      : (where the code is, what exists, who operates it)
Constraints  : (unmet means rejected; cite the source: contract, regulation, budget)
Rejected     : (option - because of which constraint)
Decision     : (platform, where runners sit, who approves deploys)
Price        : (work we take on, risks we accept)
Revisit when : (price changes, team doubles, client requirement changes...)`, { fs: 13 }) +
    box('Architecture Decision Record', 'One short page: a newcomer reads it and understands why the project still uses Jenkins.', 'lam'),
    icards([
      ['git', 'Reviewed like code', 'pipeline files; shared templates or libraries versioned', B],
      ['server', 'Production has its own runner', 'and production deploys are approved', R],
      ['user', 'Intern tasks', '“fix a red pipeline”, “add a scan stage”, “port a freestyle job to a Jenkinsfile”', O],
      ['search', 'Week-one question', '“who reviews pipeline changes, where are the logs” — not “why not another tool”', G],
    ], 1), '1fr 400px') },

  { t: 'The interviewer will ask', giua: true, body: `
${box('1 · Intern/Fresher — “Which CI tool would you choose?” (about a minute)', '“I choose by constraints. I would ask where the code is, whether code or secrets may leave the network, who operates it, whether an approver is mandatory and what the budget is. For a personal project on GitHub I use GitHub Actions. As an exercise I also ported a test, build, scan and approved-deploy pipeline to Jenkins and GitLab CI, so I can follow whichever the project uses. What I have not done is operate Jenkins for a whole team.” — only claim the port if you did it.', 'lam')}
${cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern / Fresher', 'What survives a move?', 'Build/deploy scripts, Dockerfile, tests; triggers, ordering, secrets, approval, locks are rewritten.', '“Just convert the YAML syntax”'],
    ['1–2 yrs', 'Is a self-hosted runner free?', 'No minutes billed, but machines, disk, patching, and risk: leftover files, unknown PR code inside the network.', '“Free” = costs nothing'],
    ['3+ yrs', 'Client runs Jenkins — propose moving?', 'Measure first, find the constraint, trial one repo, stop criteria, never let both deploy; prove with T1–T9.', 'A one-shot rewrite of everything'],
  ], { fs: 16.5, kw: 110, hm: ['#404040', B, G, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Filter by <b>hard constraints</b> first, trade-offs second; mark unverified points “ask”</li>
<li><b>Repo scripts</b> travel across all three; the pipeline shell is rewritten</li>
<li>All three families <b>self-host</b> — with the duty to patch, back up, authorise</li>
<li>Cost = minutes, machines, <b>people hours</b>; where runners sit changes the bill</li>
<li>Mandatory approval depends on the <b>plan</b>: check it, watch it block</li>
</ul>
${box('Next', '<b>9.5 — Other CI/CD platforms you may meet</b>: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows and Octopus Deploy.', 'lam')}` },
]);
