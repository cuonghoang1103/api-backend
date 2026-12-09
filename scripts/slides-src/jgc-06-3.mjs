/**
 * jgc-06-3 — Jenkins & GitLab CI · Chapter 6 · Lesson 6.3 "Runners: shared, group, project; executors shell, docker, kubernetes"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s06-gitlab-ci-fundamentals.mjs › jgc-6-3-runner.
 * YAML / TOML / lệnh chép nguyên. Output 01-ghep-runner, 02-keo-viec, 03-sach-ban, 04-hang-doi, 06-toml, 07 (phút) in TIẾNG VIỆT
 * ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh cần runner/GitLab: bài ghi "Not run"
 * ⇒ terminal "reference", kết quả mong đợi lấy đúng câu "you should see". Token chỉ là chữ giả của bài.
 */
import { lamDeck, yml, sh, two, box, c, icards, cmp, layers, flow, glPipe, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-06-3', code: 'JGC 6.3', title: 'Runners: shared, group, project; executors shell, docker, kubernetes', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const pend = '<span class="do">PENDING</span>';

/* Fair usage vs FIFO: 7 job, 2 chỗ chạy, 4 nhịp (đúng output 04-hang-doi.mjs). */
const queue = () => {
  const W = 1110, H = 230, M = { A: B, B: O, C: G };
  const rows = [['fair usage (instance runners)', [['A1', 'B1'], ['A2', 'C1'], ['A3', 'A4'], ['A5']]], ['FIFO (group / project runners)', [['A1', 'A2'], ['A3', 'A4'], ['A5', 'B1'], ['C1']]]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  ['tick 1', 'tick 2', 'tick 3', 'tick 4'].forEach((t, i) => { s += `<text x="${330 + i * 195 + 87}" y="20" text-anchor="middle" font-size="16" font-weight="700" fill="#777">${t}</text>`; });
  rows.forEach(([ten, ticks], r) => {
    const y = 34 + r * 98;
    s += `<rect x="0" y="${y}" width="${W}" height="88" rx="12" fill="${r ? '#fdf6ee' : '#f1f9f4'}" stroke="${r ? O : G}" stroke-width="1.6"/>`;
    s += `<text x="16" y="${y + 50}" font-size="19" font-weight="800" fill="${r ? N : G}">${ten}</text>`;
    ticks.forEach((jobs, i) => jobs.forEach((j, k) => {
      const x = 330 + i * 195 + k * 90, m = M[j[0]];
      s += `<rect x="${x}" y="${y + 20}" width="82" height="48" rx="10" fill="${hx(m)}22" stroke="${m}" stroke-width="2.2"/>` +
        `<text x="${x + 41}" y="${y + 51}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${j}</text>`;
    }));
  });
  return s + '</svg>';
};

/* Pod Kubernetes cho một job. */
const podFig = () => {
  const W = 560, H = 250;
  const ctr = (x, y, t, s2, m) => `<rect x="${x}" y="${y}" width="160" height="96" rx="10" fill="#fff" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 80}" y="${y + 40}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 80}" y="${y + 66}" text-anchor="middle" font-size="14" fill="#555">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="16" fill="#eef4fa" stroke="${B}" stroke-width="2.5" stroke-dasharray="8 5"/>`;
  s += `<text x="20" y="32" font-size="18" font-weight="800" fill="${B}">namespace gitlab-runner</text>`;
  s += `<rect x="20" y="48" width="${W - 40}" height="182" rx="14" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/>`;
  s += `<text x="36" y="76" font-size="17" font-weight="800" fill="${N}">one pod per job — cleaned up afterwards</text>`;
  s += ctr(36, 96, 'build', 'the job’s image', G) + ctr(200, 96, 'helper', 'code, cache, artifacts', B) + ctr(364, 96, 'service', 'one per service', P);
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — GitLab CI fundamentals', bai: '6.3' }, [
  { cover: true, t: 'Runners and executors', sub: 'GitLab pushes work to no machine:<br>runners come and ask, the executor picks the box.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>Which machine runs a job from .gitlab-ci.yml, <b>who picks it</b>, and why some jobs stay <b>pending forever</b></li>
<li>Read a project’s Runners page, choose the right <b>tags</b>, read <b>config.toml</b></li>
<li>Know which <b>executor</b> is safe for what</li>
</ul>
${two(box('First week of an internship', 'You add a job, push — it sits in <b>pending</b> all morning. No log, no red error. Your mentor asks only: “Which runner is allowed to take that job?”', 'do2'),
    box('↪ Already covered in GitHub Actions 13.1 / 13.3', 'A runner calls out for work (no inbound port); it runs whatever code the job gives it; a machine that survives a job lets the next job see what was left. Here: only where GitLab differs.', 'lam'))}
${icards([
    ['layers', 'Three scopes', 'instance · group · project', B],
    ['tag', 'Tag matching', 'the runner needs ALL tags', O],
    ['box', 'Executors', 'shell · docker · kubernetes', G],
    ['file', 'config.toml', 'concurrent, pull_policy…', P],
  ], 4)}` },

  { t: 'Analogy: casual workers at the job board', body: `
${icards([
    ['robot', 'GitLab Runner', 'A program you install on a machine. It registers with GitLab, then <b>asks for jobs</b> — the casual worker walking up to the board.', B],
    ['layers', 'Scope', 'Which projects may use this runner.', O],
    ['tag', 'Tag', 'A requirement written on the ticket: “must drive a forklift”. The job asks for it, the runner has it.', G],
    ['door', 'Executor', 'Where the person works: the <b>shared bench</b> of the workshop, or a <b>freshly cleaned private room</b> for every ticket.', N],
  ], 2)}
${box('GitLab is the job board', 'A runner asks “is there a ticket that fits my skills?”. GitLab hands one over only when a fitting runner asks.', 'lam')}` },

  { t: 'The runner pulls work', body: `
${flow([
    { t: '1 · new pipeline', s: 'untaken job = pending', mau: B },
    { t: '2 · runner asks', s: 'every check_interval (3 s)', mau: O },
    { t: '3 · GitLab matches', s: 'scope, tags, protected, paused', mau: N },
    { t: '4 · executor runs', s: 'env, code, scripts', mau: G },
    { t: '5 · report back', s: 'log streams; success / failed', mau: P },
  ], { h: 116, fs: 18.5 })}
${two(cmp(['02-keo-viec.mjs (toy, port 20420)', 'Result'], [
    ['runner asks, polls 1–3', 'no work yet'],
    ['runner asks, poll 4', '<b>got work</b> → server ← test: <span class="xanh">success</span>, log “hai test dat”'],
    ['runner asks, poll 5', '<b>got work</b> → server ← smoke: <span class="do">failed (exit code 7)</span>, log “khong thay app”'],
  ], { fs: 16.5, kw: 230, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">SIMULATION, not GitLab — only the server opens a port; the runner calls out every 100 ms. Node 26.8.1, ${TR}.</p>`,
    box('Read three things', 'Empty polls are normal · the server never knows where the runner is · smoke is red only because its command returned <b>7</b>. Behind a home router or a firewall it still works — as long as it can reach GitLab.', 'xanh') +
    box('Unlike Jenkins (1.2)', 'The Jenkins controller holds the queue and <b>assigns</b> builds. In GitLab a runner asks only when it has room.', 'lam'), 'r64')}` },

  { t: 'Three scopes: instance, group, project', body: two(
    layers([
      { t: 'instance (shared)', s: 'every project on that GitLab — created by an administrator', i: 'cloud', mau: B },
      { t: 'group', s: 'every project in the group and subgroups — needs the group Owner role', i: 'folder', mau: O },
      { t: 'project', s: 'only the attached project — needs Maintainer (Settings → CI/CD → Runners)', i: 'lock', mau: G },
    ], { kw: 0, doc: true }) +
    box('Lower layer = fewer people touch the machine', 'A machine holding deploy keys belongs in the <b>narrowest</b> one. A project runner can be enabled for another project — unless “Lock to current projects”.', 'xanh'),
    box('Existing ≠ used', 'Each project turns instance runners on or off: <b>“Turn on instance runners for this project”</b>.', 'lam') +
    box('Lab 0.1, exactly as set up', 'Instance runners <b>off</b>; runner <code>jgc-lab-mac</code> (tag jgc-lab) does <b>not</b> run untagged jobs ⇒ an untagged job such as <code>lint</code> stays pending — no shared runner steps in.', 'do2') +
    box('“Shared runner”', '= an instance runner; on GitLab.com these include machines GitLab operates.', ''), 'r46') },

  { t: 'When many jobs wait: fair usage vs FIFO', body: `
${queue()}
${two(box('Read it', 'Project A pushes 5 jobs first, then B and C push 1 each; 2 slots. With <b>fair usage</b> the project with the fewest jobs already running goes first — B and C do not stand behind all of A. With <b>FIFO</b>, C waits until the last tick.', 'lam'),
    box('One team, 40 jobs', 'A whole company on one group runner, one team pushes 40 jobs at once (e.g. <code>parallel:matrix</code>) ⇒ everyone else waits. That is why big teams often have their own runners.', 'do2'))}
<p class="cap" style="margin:0">04-hang-doi.mjs — SIMULATION, not GitLab’s scheduler: every job 1 tick, ties go to whoever queued first. ${TR}.</p>` },

  { t: 'Tags choose the runner: it needs ALL of them', body: two(
    cmp(['runners.yml', 'tags', 'untagged?', 'protected'], [
      ['jgc-lab-mac (project)', '<code>jgc-lab</code>', 'no', 'no'],
      ['nhom-chung (group)', '<code>linux, docker</code>', '<b>yes</b>', 'no'],
      ['prod-deploy (project)', '<code>deploy-prod</code>', 'no', '<b>yes</b>'],
    ], { fs: 16.5, kw: 190, hm: ['#404040', B, B, B] }) + `<p class="cap" style="margin:0">A made-up format for the simulation (all three not paused), not GitLab configuration.</p>` +
    box('The documented rule', 'Selected only if the runner has <b>all</b> the job’s tags; extra runner tags do no harm. No tags ⇒ only a runner with <b>Run untagged jobs</b>. <b>Protected</b> runner: only protected branches or protected Git tags (≠ runner tags). <b>Paused</b>: takes nothing.', 'lam'),
    yml(`test:
  tags: [jgc-lab]
  script: [npm test]
lint:
  script: [npm run lint]
build-anh:
  tags: [linux, docker]
  script: [./ci/build.sh]
huan-luyen:
  tags: [docker, gpu]
  script: [./ci/train.sh]
deploy:
  tags: [deploy-prod]
  script: [./ci/deploy.sh]`, { fs: 15.5, hl: [10, 13] }) + `<p class="cap" style="margin:0">viec.yml (“jobs”) — build-anh = build image, huan-luyen = training.</p>`, 'r64') },

  { t: 'Program 01: who takes each job?', body: `
${cmp(['Job [tags]', 'feature/dat-phong (not protected)', 'main (protected)'], [
    ['test [jgc-lab]', 'jgc-lab-mac', 'jgc-lab-mac'],
    ['lint []', 'nhom-chung', 'nhom-chung'],
    ['build-anh [linux, docker]', 'nhom-chung', 'nhom-chung'],
    ['huan-luyen [docker, gpu]', `${pend} — jgc-lab-mac: missing docker,gpu · nhom-chung: missing <b>gpu</b> · prod-deploy: protected runner, branch not protected`, `${pend} — … prod-deploy: missing docker,gpu`],
    ['deploy [deploy-prod]', `${pend} — jgc-lab-mac, nhom-chung: missing deploy-prod · prod-deploy: protected runner, branch not protected`, '<span class="xanh">prod-deploy</span>'],
  ], { fs: 16.5, kw: 230, km: '#404040', hm: ['#404040', O, G] })}
<p class="cap" style="margin:0">node 01-ghep-runner.mjs viec.yml runners.yml — SIMULATION (ignores scope, free capacity, project locking, the MR option); ${TR}.</p>
${icards([
    ['search', 'lint has no tag', 'Lands on nhom-chung, the only runner taking bare jobs — you did not choose the machine.', O],
    ['x', 'huan-luyen', 'nhom-chung has docker but no gpu: still rejected.', R],
    ['shield', 'deploy', 'Pending on a feature branch, runs on main: a protected runner doing its job.', G],
    ['clock', 'Pending ≠ failed', 'No log to read — go and read configuration. Jenkins labels allow <code>linux && !gpu</code>; GitLab tags only mean AND.', B],
  ], 4)}` },

  { t: 'Pending? Check in this order', body: two(
    steps([
      '<b>Is a runner online?</b> Settings → CI/CD → Runners. Expecting a shared one? Is “Turn on instance runners” on?',
      '<b>The job’s tags</b> — include tags inherited from <code>default</code>. The runner needs all of them.',
      '<b>Untagged job?</b> Needs a usable runner with Run untagged jobs ticked (lab 0.1 ⇒ pending).',
      '<b>Protected, paused?</b> Is your branch protected; is the runner paused?',
      '<b>Is there room?</b> <code>concurrent</code> and <code>limit</code> may be full.',
    ]),
    box('Trap — removing the tags so it stops being pending', 'It does run — on <b>any</b> runner that accepts bare jobs: perhaps one without Docker, or another team’s machine. A deploy job that loses its tag may run on a machine that must not hold secrets.', 'do2') +
    box('Avoid it', 'Find the real reason for rejection, fix the tag on the job or the runner, and <b>ask the runner owner</b> before changing anything.', 'xanh'), 'r64') },

  { t: 'Executors: one job, four kinds of box', body: `
${cmp(['Executor', 'Where the job runs', 'image: applies?', 'Traces between jobs', 'Good for'], [
    ['shell', 'On the runner machine, as the runner’s user', 'No', '<span class="do">Easily left behind</span>', 'A dedicated machine, special task, trusted code only'],
    ['docker', 'A separate container per job', 'Yes', 'New container filesystem; <b>volumes persist</b>', 'The common choice for web CI'],
    ['kubernetes', 'A pod per job in a cluster', 'Yes', 'New pod', 'A company with a cluster and many jobs'],
    ['docker-autoscaler / instance', 'Machines created on demand', 'Depends on the type', 'Depends on configuration', 'Strongly varying load (10.2)'],
  ], { fs: 17.5, kw: 150, hm: ['#404040', B, B, O, G] })}
${two(box('Picked at registration', 'It decides where <code>script</code> runs and what a job can see of the previous one.', 'lam'),
    box('What older guides rarely say', 'On the current Executors page, <b>shell</b> (with SSH, VirtualBox, Parallels, Custom) is in <b>maintenance mode</b> — security fixes only; Docker Machine is <b>deprecated</b>. Recommended: Kubernetes, Docker, Docker Autoscaler, Instance.', 'do2'))}` },

  { t: 'Shell executor: the shared bench', body: `
${sh(`jobA: echo "//registry.example/:_authToken=GIA-CHI-DE-THU" > "$HOME/.npmrc"
jobB: if [ -f "$HOME/.npmrc" ]; then echo "doc duoc: $(cat "$HOME/.npmrc")"; else echo "khong co .npmrc"; fi`, { title: '03-sach-ban.mjs — the two job commands (real bash, temporary folders)', fs: 14 })}
${cmp(['Where the jobs run', 'Project B’s job prints'], [
      ['shell style: two projects, one user, <b>one HOME</b>', '<span class="do">could read: //registry.example/:_authToken=GIA-CHI-DE-THU</span>'],
      ['single-use style: a <b>new HOME</b> per job, deleted after', '<span class="xanh">no .npmrc</span>'],
    ], { fs: 18, kw: 520, hm: ['#404040', B] })}
<p class="cap" style="margin:0">No container — models only “a new home folder per job”. The token is the lesson’s fake value. ${TR}.</p>
${icards([
      ['server', 'Runs on the machine itself', 'Want npm? Node must be installed there first.', B],
      ['user', 'One operating-system user', 'All jobs share the home folder and any logged-in tools.', O],
      ['warn', 'The docs say it plainly', 'Running jobs with shell executors is <b>generally unsafe</b>.', R],
    ], 3)}` },

  { t: 'Docker executor: one container per job', body: `
${flow([
    { t: '1 · Prepare', s: 'pull images (pull_policy), start services', mau: B },
    { t: '2 · Helper: fetch', s: 'repository, restore cache + artifacts', mau: O },
    { t: '3 · Job container', s: 'before_script, script, after_script', mau: G },
    { t: '4 · Helper: send', s: 'save cache, upload artifacts', mau: P },
  ], { h: 112, fs: 19 })}
${two(icards([
    ['box', 'Job container', 'Created from the job’s image; discarded at the end.', G],
    ['gear', 'Helper container', 'Used by the runner to fetch code and handle cache and artifacts.', B],
    ['db', 'Service containers', 'One per declared service, e.g. PostgreSQL for tests (7.5).', P],
  ], 1),
    box('A new container ≠ everything new', 'Folders listed in <code>volumes</code> (such as <code>/cache</code>) live across jobs, and the project’s source folder may be reused between runs. Certainly new: the container’s own filesystem — a file you write into <code>/tmp</code>.', 'do2'))}` },

  { t: 'config.toml: the runner’s settings', body: two(
    sh(`concurrent = 2        # whole machine: at most 2 jobs at once
check_interval = 3    # seconds between two requests for work (default 3)

[[runners]]
  name = "jgc-lab-mac"
  url = "https://gitlab.com/"
  token = "TOKEN_GIA_CHI_DE_MINH_HOA"
  executor = "docker"
  limit = 1           # this runner only: 1 job (0 = no limit)
  [runners.docker]
    image = "node:22"
    privileged = false
    pull_policy = ["always"]
    volumes = ["/cache"]
    allowed_images = ["node:*", "alpine:*"]`, { title: 'config-mau.toml — sample; the token is fake text', fs: 13 }) +
    `<p class="cap" style="margin:0">Parsed with Python tomllib (06-toml.py): top-level keys concurrent, check_interval, runners; docker: image, privileged, pull_policy, volumes, allowed_images.</p>`,
    cmp(['Key', 'Meaning · remember'], [
      ['concurrent', 'Max jobs for the whole runner process (all [[runners]]) — like executor count'],
      ['limit', 'Cap for one runner entry; 0 (default) = no own limit'],
      ['check_interval', 'Seconds between requests; default 3 — 0 or lower means the default'],
      ['pull_policy', 'always (default) · if-not-present · never'],
      ['privileged', 'Nearly host-level privileges — keep false (8.1)'],
      ['volumes', 'Mounted into job containers; persist between builds'],
      ['allowed_images', 'Image patterns jobs may use — a fence for many users'],
    ], { fs: 14.5, kw: 120, hm: ['#404040', B] }), 'r64') },

  { t: 'pull_policy trap, and Kubernetes', body: two(
    box('Trap — if-not-present on a shared runner', '“To be faster.” The security docs warn: someone <b>without permission</b> to pull a private image can still use the copy another person’s job left on the machine. Multi-user runners: <code>always</code> (or <code>never</code> with a controlled, preloaded image set).', 'do2') +
    sh(`[[runners]]
  executor = "kubernetes"
  [runners.kubernetes]
    namespace = "gitlab-runner"
    image = "node:22"`, { title: 'reference — not run (no cluster, no Runner)', fs: 15 }),
    podFig() + box('Kubernetes executor', 'The runner asks the cluster for <b>one pod per job</b>: build container (the job’s image), helper, one container per service. It needs RBAC rights to create and delete pods. Clusters: the Kubernetes course; Jenkins agents on a cluster: 3.2.', 'xanh'), 'r46') },

  { t: 'GitLab.com runners vs self-hosted', body: two(
    cmp(['', 'Hosted on GitLab.com', 'Self-hosted'], [
      ['Job machine', 'A separate VM per job, deleted after', 'As you configure it'],
      ['Size', 'By tag: <code>saas-linux-small-amd64</code> (default for untagged), <code>…-medium-amd64</code>', 'Tags you define'],
      ['No image', 'Default <b>ruby:3.1</b> — a Node project must set image', 'The image in config.toml'],
      ['Cost', 'Compute minutes; Free namespace: <b>400 / month</b>', 'Machine, power, patching, disk cleanup'],
      ['Internal network', '<span class="do">No</span>', '<span class="xanh">Yes</span>, if the machine sits in it'],
    ], { fs: 15.5, kw: 110, hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">Read on docs.gitlab.com on 08/12/2026 — reopen the page before relying on them.</p>`,
    cmp(['Estimate (assumed seconds)', 'Minutes'], [
      ['test 120 s × factor 1 (small)', '2'],
      ['smoke 60 s × factor 1', '1'],
      ['build-anh 240 s × factor 2 (medium)', '8'],
      ['<b>one pipeline</b>', '<b>11</b>'],
      ['400-minute quota holds', '36 pipelines'],
      ['5 people × 4 pushes/day × 22 days', '440 pipelines = <span class="do">4840</span>'],
    ], { fs: 16, kw: 300, hm: ['#404040', O] }) + `<p class="cap" style="margin:0">minutes = seconds / 60 × cost factor; pending time not counted. ${TR}.</p>` +
    box('A five-person SWP391 team', 'Goes far past 400. Run fewer jobs (6.4), cache (7.2), or register your own runner.', 'do2'), 'r64') },

  { t: 'Attacker’s view: a runner runs other people’s code', body: two(
    icards([
      ['user', 'Developer role = runner access', 'The Runner security docs: a Developer can already compromise the runner host — they write the commands in .gitlab-ci.yml.', R],
      ['target', 'What an attacker aims at', 'Secret variables, <code>CI_JOB_TOKEN</code> (a temporary token per job), and the network the runner can see.', O],
      ['bug', 'Codecov, 2021', 'The Bash Uploader many pipelines downloaded was modified to send CI environment variables out; customers rotated all CI secrets.', N],
    ], 1),
    layers([
      { t: 'Deploy runner', s: 'own project runner, protected, own tag, no bare jobs', i: 'lock', mau: G },
      { t: 'No privileged', s: 'on shared runners; if a must, isolated single-use VMs', i: 'shield', mau: B },
      { t: 'docker / kubernetes', s: 'preferred over shell', i: 'box', mau: P },
      { t: 'Runner token', s: '<code>glrt</code> prefix — a copy sets up an impostor runner', i: 'key', mau: R },
    ], { kw: 0, doc: true }) + `<p class="cap" style="margin:0">A command fetched from the internet is a stranger’s code on your runner. More in lesson 8.4.</p>`, 'r46') },

  { t: 'Try it (1/2): read the runner config', body: `
${sh(`docker compose exec runner \\
  sed -E 's/^([[:space:]]*token = ).*/\\1"***"/' /etc/gitlab-runner/config.toml
docker compose exec runner gitlab-runner --version
docker compose logs --tail 20 runner`, { title: 'Step 1 — reference, inside jgc-lab/lab (no Runner, no Docker on the authoring machine)', fs: 15 })}
${two(sh(`[[runners]]
  name = "jgc-lab-mac"
  url = "https://gitlab.com/"
  token = "***"
  executor = "docker"`, { title: 'the sed tried on the sample file (excerpt)', fs: 15, hl: [4] }),
    box('You should see', 'The runner’s config with <code>executor = "docker"</code>, a <code>[runners.docker]</code> section with image, <b>only stars</b> on the token line; the running version; recent logs with no authentication errors.', 'lam') +
    box('Done when', 'You can point out your runner’s executor, default image, privileged and concurrent values.', 'xanh'))}` },

  { t: 'Try it (2/2): a new container, a stuck tag', body: two(
    yml(`tim-lai:
  stage: hai
  script:
    - test ! -e /tmp/dau-vet.txt && echo "container moi, khong con dau vet"

sai-tag:
  stage: hai
  tags: [jgc-lab, gpu]
  script:
    - echo "dong nay khong chay tren runner cua lab"`, { fs: 13.5, hl: [8] }) + `<p class="cap" style="margin:0">thu-runner.gitlab-ci.yml (excerpt) — default tags [jgc-lab]; stage mot: job de-lai writes /tmp/dau-vet.txt.</p>` +
    sh(`$ git switch -c thu-6-3
$ cp ../thu-runner.gitlab-ci.yml .gitlab-ci.yml
$ git commit -am "ci: thu runner va tag"
$ git push -u origin thu-6-3`, { title: 'reference — inside jgc-lab/labflow', fs: 14 }),
    `<div class="tcap">Expected on GitLab</div>` +
    glPipe([{ t: 'mot', jobs: [{ t: 'de-lai', st: 'ok' }] }, { t: 'hai', jobs: [{ t: 'tim-lai', st: 'ok' }, { t: 'sai-tag', st: 'wait' }] }], { w: 440, jh: 42 }) +
    steps([
      'Simulation first: sai-tag PENDING — jgc-lab-mac missing <b>gpu</b>',
      'tim-lai log: “container moi, khong con dau vet” (new container, no trace)',
      'tim-lai red? Shell executor, or volumes mounting /tmp',
      'Step 3: cancel sai-tag, then <code>git switch main</code>',
    ]), 'r64') },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('Is a runner needed?', 'One VPS with Docker Compose, images built at home, deploys by a script run by hand, GitHub Actions only lints — <b>nothing forces a GitLab Runner</b>.', 'lam') +
    box('Never a build runner on the production VPS', 'It once ran out of RAM while building; a CI job would compete with PostgreSQL.', 'do2') +
    box('Self-hosted is worth it when…', 'a stronger machine or more minutes, an internal network, or no outside machines allowed. Deploy runner: separate, protected.', 'xanh'),
    icards([
      ['net', 'Platform team', 'Runs shared group runners and publishes the tags — you pick the right tag.', B],
      ['lock', 'Production runners', 'Separate and protected; deploys need manual approval (8.2).', G],
      ['sync', 'Planned upgrades', 'The UI flags runners that fall behind. config.toml (token) never committed.', O],
      ['search', 'Intern tasks', '“A job is pending”, “move it to the Linux runner”, “the runner’s disk is full”.', P],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Instance vs group vs project runners?', 'Which projects can use them, who manages them; instance = fair usage, group/project = FIFO.', 'Why not FIFO for shared? → one busy project blocks everyone', '“shared” is a kind of executor'],
    ['Intern', 'A job stays pending — what do you check?', 'Runner online; all tags; untagged accepted?; protected vs branch; paused; room under concurrent/limit.', 'Why not just remove the tags?', '“Rerun the pipeline” with no cause'],
    ['1–2 yrs', 'Shell or docker executor?', 'docker: one container per job, tools in image, fewer shared traces; shell only for trusted special tasks, maintenance mode.', 'Perfect isolation? → no: privileged, docker.sock, shared volumes', '“Containers are safe”'],
    ['3+ yrs', 'Design runners for many teams?', 'Separate by trust; single-use autoscaled builders; protected narrow deploy runners; tag convention; allowed_images; measure pending time.', 'Why not one big fleet?', 'Only performance, forgetting secrets'],
  ], { fs: 16.5, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>The runner <b>calls out</b> for work; GitLab hands over a job only when a fitting runner asks</li>
<li>Scopes: <b>instance, group, project</b> — a machine holding secrets belongs in the narrowest</li>
<li>A runner needs <b>every tag</b>; an untagged job needs a runner willing to take bare jobs</li>
<li><b>docker</b> gives each job a container — but volumes and the source folder may survive</li>
<li><b>shell</b> shares one machine, is in maintenance mode, trusted code only</li>
<li>Hosted runners save maintenance but have a <b>minute quota</b>; self-hosted ⇒ security is on you</li>
</ul>
${box('Next', '<b>6.4 — rules, workflow:rules and merge request pipelines</b>: decide which jobs — and which pipelines — exist at all.', 'lam')}` },
]);
