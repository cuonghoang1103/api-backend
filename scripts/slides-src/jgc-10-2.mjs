/**
 * jgc-10-2 — Jenkins & GitLab CI · Chapter 10 · Lesson 10.2 "Scaling runners and agents: autoscaling, ephemeral, cost"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s10-operating-ci-platforms.mjs
 * › jgc-10-2-co-gian. TOML / YAML / Jenkinsfile / Dockerfile / bash / lệnh chép nguyên. Output 01-hang-doi, 02-soi-toml,
 * 03-mo-phong, 04-ban-sach, 05-thu-don, 06-chi-phi, 07-soi-yaml in TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng con số,
 * ghi "Vietnamese output translated". Runner/Jenkins/cloud thật: bài ghi "Not run" ⇒ terminal "reference". Token chỉ là chuỗi giả.
 */
import { lamDeck, sql, jf, yml, sh, two, three, box, icards, cmp, layers, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-10-2', code: 'JGC 10.2', title: 'Scaling runners and agents: autoscaling, ephemeral, cost', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const toml = (src, o = {}) => sql(src, { lang: 'ini', ...o });

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;

function boxRow(items, o = {}) {
  const { w = 1110, bh = 80, gap = 26, fs = 19, dfs = 15, id = 'b102' } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = bh + 14 + nd * (dfs + 5) + 6;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">${MK(id)}`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 - 4}" text-anchor="middle" font-size="${fs - 4}" font-weight="700" fill="#777">${it.n}</text>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 + 20}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${bh + 26 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${bh / 2 + 2}" x2="${x + bw + gap - 3}" y2="${bh / 2 + 2}" stroke="${N}" stroke-width="3" marker-end="url(#${id})"/>`;
  });
  return s + '</svg>';
}

/* Thanh ngang đôi: [{ t, a, b, la, lb }] — hai giá trị mỗi hàng. */
function pairBars(rows, o = {}) {
  const { w = 540, lw = 150, bh = 18, gap = 16, max, ca = B, cb = R, fs = 14, la = 'a', lb = 'b' } = o;
  const h = 24 + rows.length * (2 * bh + 4 + gap);
  const sc = (v) => ((w - lw - 110) * v) / max;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  s += `<rect x="${lw}" y="4" width="14" height="12" fill="${hx(ca)}55" stroke="${ca}"/><text x="${lw + 20}" y="15" font-size="13" fill="#444">${la}</text>`;
  s += `<rect x="${lw + 170}" y="4" width="14" height="12" fill="${hx(cb)}55" stroke="${cb}"/><text x="${lw + 190}" y="15" font-size="13" fill="#444">${lb}</text>`;
  rows.forEach((r, i) => {
    const y = 26 + i * (2 * bh + 4 + gap);
    s += `<text x="${lw - 8}" y="${y + bh + 6}" text-anchor="end" font-size="${fs}" font-weight="700" fill="#333">${r.t}</text>`;
    s += `<rect x="${lw}" y="${y}" width="${Math.max(2, sc(r.a))}" height="${bh}" rx="3" fill="${hx(ca)}44" stroke="${ca}" stroke-width="1.5"/><text x="${lw + Math.max(2, sc(r.a)) + 6}" y="${y + bh - 4}" font-size="13" font-weight="700" fill="${ca}">${r.la ?? r.a}</text>`;
    s += `<rect x="${lw}" y="${y + bh + 4}" width="${Math.max(2, sc(r.b))}" height="${bh}" rx="3" fill="${hx(cb)}44" stroke="${cb}" stroke-width="1.5"/><text x="${lw + Math.max(2, sc(r.b)) + 6}" y="${y + 2 * bh}" font-size="13" font-weight="700" fill="${cb}">${r.lb ?? r.b}</text>`;
  });
  return s + '</svg>';
}

/* Bốn thời điểm trong tuần với hai khối policy. */
function weekFig() {
  const W = 540, H = 250;
  const rows = [
    ['Tue 07:30', 'only the base block', 'idle_count = 0 — a job waits for a boot', '#888'],
    ['Tue 10:00', 'both match, the later wins', 'idle_count = 1 — room for one job kept', G],
    ['Tue 20:00', 'back to the base block', 'idle machines deleted after idle_time, down to 0', '#888'],
    ['Sun 10:00', 'only the base block', 'right hour, wrong day — still 0', '#888'],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([t, a, b, m], i) => {
    const y = 4 + i * 61;
    s += `<rect x="0" y="${y}" width="${W}" height="55" rx="10" fill="${hx(m)}14" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="14" y="${y + 33}" font-size="18" font-weight="800" fill="${m === '#888' ? '#555' : m}">${t}</text>`;
    s += `<text x="130" y="${y + 23}" font-size="15" font-weight="700" fill="#333">${a}</text>`;
    s += `<text x="130" y="${y + 44}" font-size="14" fill="#555">${b}</text>`;
  });
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 10 — Operating CI platforms', bai: '10.2' }, [
  { cover: true, t: 'Scaling runners and agents:<br>autoscaling, ephemeral, cost', sub: 'A long queue does not disappear because you bought machines:<br>measure first, then create and destroy them under a hard cap.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Why builds wait; create Jenkins agents and GitLab runners <b>on demand</b>; why disks fill up; where the money goes</li>
<li>Read an autoscaling configuration, <b>point at its cap</b>, estimate monthly build minutes</li>
</ul>
${two(box('Internship scenario', 'Monday 9 a.m.: “the pipeline stays pending for 10 minutes”. Mentor: “Check whether we really lack machines before asking for more.” “The machine is probably weak” is not an answer — you need <b>numbers</b>.', 'do2'),
    box('↪ GitHub Actions 13.4', 'Autoscaling answers three questions: how many machines, how a new one registers without a human, when it may be destroyed. Ephemeral (single-use) machines make the third easy. Here: Jenkins and GitLab, plus disk and money.', 'lam'))}
${box('Builds on 1.2 · 6.3 · 3.2', 'Executors (a slot that runs one task) and labels; GitLab runners, tags and executors; agents as Kubernetes pods.', '')}` },

  { t: 'A taxi company at rush hour', body: `
${box('Analogy', 'Controller = dispatcher, agents = cars, executors = rides a car can take. A passenger waits because no car of the right type exists, the right cars are all busy, or a called car is still on its way. Calling more 4-seaters does not help someone waiting for a 7-seater.', 'lam')}
${boxRow([
    { n: 'Ask 1', t: 'Matching machine?', d: ['No online machine with', 'that label/tag = waiting', 'forever. Fix label or start it.'], m: R },
    { n: 'Ask 2', t: 'A free slot?', d: ['All executors or slots', 'used: the real capacity', 'shortage.'], m: O },
    { n: 'Ask 3', t: 'Slots held for nothing?', d: ['A hung job with no timeout,', 'an old pipeline still running', 'after a newer commit.'], m: P },
    { n: 'Ask 4', t: 'New machine slow?', d: ['Autoscaling yet waiting:', 'creating the machine, pulling', 'images, refilling caches.'], m: B },
  ], { fs: 21, dfs: 18, bh: 120, id: 'q102' })}
${box('Each wait has its own fix', 'Fix the label or start the machine · add capacity · timeouts and cancelling old runs · warm machines or pre-baked images.', 'xanh')}` },

  { t: 'Long queue: measure first, buy later', body: `
${yml(`[
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":4,"duration":45},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":6,"duration":210},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":95,"duration":320},
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":52,"duration":44},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":260,"duration":205},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":410,"duration":335},
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":3,"duration":47},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":505,"duration":198},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":720,"duration":301},
  {"name":"do-hieu-nang","tag_list":["gpu"],"queued_duration":3600,"duration":null}
]`, { fs: 12 })}
${tw(tt(['node 01-hang-doi.mjs — FAKE data', 'jobs', 'wait p50', 'worst', 'total wait / total run'], [
      ['tag jgc-lab', '6', '6 s', '505 s', '1.1 — waits longer than it works: short of slots'],
      ['tag docker', '3', '410 s', '720 s', '1.3 — waits longer than it works: short of slots'],
      ['tag gpu', '1', '3600 s', '3600 s', '<span class="do">no job started: is a runner with this tag online?</span>'],
    ], { fs: 14.5, w: [120, 40, 60, 60] }) + `<p class="cap" style="margin:0">b102/jobs.json (made up; GitLab jobs-API field names: queued_duration, duration in seconds). Real run, Node 26.8.1. ${TR}.</p>`,
    box('The tail matters', 'jgc-lab’s p50 (median) is only 6 s, yet the worst job waited 505 s — users remember the tail. gpu is a different disease: nobody takes it.', 'do2'), '1fr 330px')}` },

  { t: 'Symptom, cause, what to do', body: `
${tt(['Symptom', 'Common cause', 'What to do'], [
    ['One label waits forever', 'Machine offline, misspelt tag/label, protected runner with an unprotected branch', '<b>Fix configuration, buy nothing</b>'],
    ['Waiting clusters at certain hours', 'Bursty load', 'Autoscale, or move nightly jobs out of peak hours'],
    ['Waiting all day, machines always busy', 'Not enough capacity, or jobs too slow', 'Shorten jobs (caching, 7.2), then add machines'],
    ['Jenkins marks an agent offline', 'It monitors free disk, temp space, swap, clock sync, response time; beyond a threshold the node goes offline', 'Read the reason on the node page, free the disk'],
  ], { fs: 18, w: [260, 0, 290] })}
${two(box('Where to see the queue', '<b>Jenkins</b>: the Build Queue box on the main page — hover a waiting item to read why. <b>GitLab</b>: the job is pending; the jobs API returns <code>queued_duration</code> and <code>duration</code>.', 'lam'),
    box('Your own GitLab Runner', 'Ready-made Prometheus metrics, e.g. <code>gitlab_runner_job_queue_duration_seconds</code> (distribution of queue time). Long-term monitoring: 10.3.', ''))}` },

  { t: 'More capacity on one machine', body: two(
    tt(['Knob', 'Where', 'Meaning'], [
      ['concurrent', 'top of config.toml', 'Total simultaneous jobs for the whole runner process; 0 is not allowed'],
      ['limit', 'inside [[runners]]', 'Cap for that one runner; 0 (default) = no separate limit'],
      ['request_concurrency', 'inside [[runners]]', 'Simultaneous job requests to GitLab; default 1'],
      ['check_interval', 'top of the file', 'Seconds between checks for new jobs; default 3'],
      ['Number of executors', 'Jenkins node config', 'Simultaneous builds on that node'],
    ], { fs: 19, w: [170, 130] }),
    box('Trap — “the queue is long, raise concurrent from 2 to 10”', 'A number creates no CPU or RAM. Ten jobs fight over one machine: every job slows down and some may be killed for lack of memory (<b>exit 137</b>) — cuongthai.com hit exactly that code building in parallel on its VPS.', 'do2') +
    box('Avoid it', 'Raise one step at a time and measure job run time after each step; if run time swells, you are overloaded.', 'xanh')) },

  { t: 'GitLab: machines on demand', body: `
${boxRow([
    { n: '1', t: 'Runner manager', d: ['Small, always on. Asks', 'GitLab for jobs. Does', 'not build.'], m: B },
    { n: '2', t: 'Fleeting plugin', d: ['Tells the cloud to grow', 'the machine group (AWS:', 'an Auto Scaling group).'], m: O },
    { n: '3', t: 'Temporary machine', d: ['Docker in its image; the', 'manager connects and', 'runs the job container.'], m: P },
    { n: '4', t: 'Job done, deleted', d: ['max_use_count = 1:', 'each machine serves', 'exactly one job.'], m: G },
  ], { fs: 21, dfs: 18, bh: 110, id: 'g102' })}
${two(box('Two recommended executors', '<b>Docker Autoscaler</b> (jobs in containers on machines created on demand) and <b>Instance</b> (jobs directly on them) — replacing Docker Machine from old tutorials. Official fleeting plugins: AWS, Google Cloud, Azure.', 'lam'),
    box('How does a new machine register? It does not.', 'Only the manager registers (token in config.toml). Temporary machines need no GitLab Runner and must not register; the plugin hands the manager address, user, temporary key. GitLab sees <b>one</b> runner.', 'xanh'))}` },

  { t: 'config-autoscale.toml: find the cap', body: tw(
    toml(`concurrent = 6                   # whole process: at most 6 jobs at once
[[runners]]
  name = "jgc-autoscale"
  url = "https://gitlab.com/"
  token = "TOKEN_GIA_CHI_DE_MINH_HOA"
  executor = "docker-autoscaler"
  [runners.docker]
    image = "node:22"
    privileged = false`, { fs: 13 }) +
    toml(`  [runners.autoscaler]
    plugin = "aws:1"             # fleeting plugin that talks to the cloud
    capacity_per_instance = 1    # one job per machine
    max_use_count = 1            # use once, then discard
    max_instances = 6            # CAP on machines = cap on money
    [runners.autoscaler.plugin_config]
      name = "jgc-ci-asg"        # name of a pre-created Auto Scaling group
    [[runners.autoscaler.policy]]
      idle_count = 1             # keep 1 machine waiting
      idle_time = "10m0s"`, { fs: 13, hl: [5] }) +
    `<p class="cap" style="margin:0">An illustration; the token is a fake string.</p>`,
    tt(['Key', 'Question it answers'], [
      ['capacity_per_instance', 'How many jobs does one machine run at once?'],
      ['max_use_count', 'How many times is a machine used before removal?'],
      ['max_instances', '<b>At most how many machines? Your spending cap.</b>'],
      ['idle_count', 'How much idle capacity is kept so a job skips the boot wait?'],
      ['idle_time', 'How long may a machine sit idle before deletion?'],
    ], { fs: 15.5, w: [170] }) +
    box('The docs’ example', '<code>concurrent</code> = <code>max_instances</code> × <code>capacity_per_instance</code>.', 'lam'), '600px 1fr') },

  { t: 'Warm machines in working hours, zero outside', body: `
${toml(`# NOT RUN. Excerpt: replaces the policy block in config-autoscale.toml
[[runners.autoscaler.policy]]    # base block: all the time
  idle_count = 0
  idle_time = "2m0s"

[[runners.autoscaler.policy]]    # working hours: placed LATER, so it wins when it matches
  periods = ["* 8-17 * * mon-fri"]
  timezone = "Asia/Ho_Chi_Minh"
  idle_count = 1
  idle_time = "10m0s"`, { fs: 13, hl: [7, 8] })}
${tw(tt(['Field', 'Value', 'Read as'], [
      ['minute', '*', 'every minute'],
      ['hour', '8-17', 'from 08:00 to 17:59'],
      ['day of month · month', '* · *', 'any'],
      ['day of week', 'mon-fri', 'Monday to Friday'],
    ], { fs: 15, w: [160, 70] }) +
    box('periods = “in force during”', 'A block without periods always matches; no timezone ⇒ the manager’s local time. Team pushes at 8? Open at 7.', 'lam'),
    weekFig(), '1fr 540px')}` },

  { t: 'Inspect the file before trusting it', body: two(
    tt(['python3 02-soi-toml.py', 'Result'], [
      ['config-autoscale.toml', '<span class="xanh">passes the 4 checks</span>'],
      ['config-xau.toml (no max_instances, max_use_count = 0, privileged = true, concurrent = 20)', '<span class="do">! no max_instances: no cap on machines<br>! max_use_count not 1: machines reused for the next job<br>! privileged = true: the job has nearly the host’s power</span>'],
    ], { fs: 16, w: [260] }) +
    `<p class="cap" style="margin:0">Python 3.11+ tomllib; also writes autoscale.json for the simulation. Real run, ${TR}.</p>` +
    box('Lesson rules, not a GitLab validator', 'The runner accepts the “bad” configuration without a word about money.', 'do2'),
    sh(`gitlab-runner fleeting install
gitlab-runner fleeting list`, { title: 'reference — on a real runner manager (not run)', fs: 15 }) +
    box('AWS requirements (docs)', 'An Auto Scaling group with desired and minimum capacity <b>0</b>, scale-in protection on, AZRebalance suspended, <b>no scaling policy of its own</b> — the runner decides. Done when a pushed job grows the group and finishing shrinks it. Billing alert first!', 'lam') +
    box('Kubernetes executor', 'One pod per job (6.3) — but Kubernetes adds no nodes by itself: without Cluster Autoscaler/Karpenter or node-pool autoscaling the pod stays Pending.', '')) },

  { t: 'Jenkins: declare a cloud, the controller calls agents', body: `
${yml(`jenkins:
  numExecutors: 0
  clouds:
    - docker:
        name: "docker-lab"
        containerCap: 3
        dockerApi:
          dockerHost:
            uri: "tcp://may-build.noi-bo.example:2376"
        templates:
          - name: "node-tam"
            labelString: "docker-agent"
            remoteFs: "/home/jenkins/agent"
            mode: EXCLUSIVE
            dockerTemplateBase:
              image: "registry.noi-bo.example/ci/inbound-agent-node:22-jdk21"  # FAKE image: build it yourself from agent.Dockerfile
            connector:
              jnlp: {}`, { fs: 11.5, hl: [6, 12] })}
<p class="cap" style="margin:0">jenkins-cloud.yaml (JCasC, 5.2), structure from the Docker plugin page; the address is fake. 07-soi-yaml.mjs reads it back: “cloud docker-lab: cap 3 containers | label: docker-agent” (${TR}).</p>
${tt(['Plugin', 'The agent is', 'Main knobs'], [
    ['Kubernetes', 'a pod', 'Container Cap, idleMinutes (&gt; 0 ⇒ pod reused: faster, not perfectly clean), podRetention, retries'],
    ['Docker', 'a container on a Docker host', 'containerCap'],
    ['Amazon EC2', 'a virtual machine', 'instanceCapStr (cap), idleTerminationMinutes (default: idle &gt; 30 min stopped/terminated), maxTotalUses, minimumNumberOfSpareInstances'],
  ], { fs: 14, w: [120, 190] })}` },

  { t: 'The agent image and the Jenkinsfile', body: `
${tw(jf(`pipeline {
  agent { label 'docker-agent' }
  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds(abortPrevious: true)
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Test') {
      steps { sh 'ci/test.sh' }
    }
  }
  post {
    cleanup { deleteDir() }
  }
}`, { fs: 13, hl: [2] }) + `<p class="cap" style="margin:0">It says which label, not which machine (Pipeline script from SCM). Registration: the controller creates the node and starts the container with the node name and secret; the agent connects back.</p>`,
    sh(`# Custom agent image: you must build it and push it to your own registry
FROM node:22-bookworm-slim AS node

FROM jenkins/inbound-agent:jdk21
USER root
COPY --from=node /usr/local/bin/node /usr/local/bin/node
RUN node --version
USER jenkins`, { title: 'agent.Dockerfile', fs: 12 }) +
    box('Why a custom image', 'ci/test.sh runs <code>node --test</code>; stock jenkins/inbound-agent:jdk21 has no Node ⇒ red “node not found”.', 'do2') +
    '', '1fr 560px')}
${sh(`docker build -f agent.Dockerfile -t registry.noi-bo.example/ci/inbound-agent-node:22-jdk21 .
docker push registry.noi-bo.example/ci/inbound-agent-node:22-jdk21`, { title: 'reference — not run; whoever can call a Docker API is practically root there: never point a cloud at production', fs: 12.5 })}` },

  { t: 'Try it: fixed fleet or autoscaled?', body: tw(
    tt(['03-mo-phong.mjs — 20 jobs', 'avg wait', 'worst', 'machine-min'], [
      ['fixed 2 machines', '312 s', '<span class="do">780 s</span>', '480'],
      ['fixed 6 machines', '<span class="xanh">36 s</span>', '180 s', '<span class="do">1440</span>'],
      ['autoscaled idle_count=0, cap 6', '180 s', '420 s', '<span class="xanh">140</span>'],
      ['autoscaled idle_count=1, cap 6', '132 s', '420 s', '355'],
      ['autoscaled idle_count=3, cap 6', '104 s', '420 s', '806'],
    ], { fs: 15.5, w: [220] }) +
    `<p class="cap" style="margin:0">SIMULATION, not GitLab Runner or Jenkins. Assumptions: boot 120 s, job 300 s, 8 jobs at the start, 8 after 1 h, 4 scattered, over 4 h; reads autoscale.json. ${TR}.</p>` +
    box('The worst 420 s does not move', 'The opening burst already hits the cap of 6 — raise the cap or shorten jobs. Ignores machine prices, minimum billing, failed creation.', 'do2'),
    pairBars([
      { t: 'fixed 2', a: 312, b: 480, lb: '480' },
      { t: 'fixed 6', a: 36, b: 1440, lb: '1440' },
      { t: 'auto idle 0', a: 180, b: 140, lb: '140' },
      { t: 'auto idle 1', a: 132, b: 355, lb: '355' },
      { t: 'auto idle 3', a: 104, b: 806, lb: '806' },
    ], { w: 470, lw: 100, max: 1440, la: 'avg wait (s)', lb: 'machine-minutes', ca: B, cb: N }) +
    `<p class="cap" style="margin:0">Illustration — the same numbers to scale: warm machines buy time with money.</p>`, '1fr 470px') },

  { t: 'Single-use or kept: not only speed', body: tw(
    tt(['04-ban-sach.mjs — really runs', 'commit', 'test', 'dist/'], [
      ['KEPT machine', '1', '<span class="xanh">green</span>', 'gia.mjs'],
      ['KEPT machine', '2', '<span class="do">green (false!)</span>', 'gia.mjs, price.mjs'],
      ['SINGLE-USE', '1', '<span class="xanh">green</span>', 'gia.mjs'],
      ['SINGLE-USE', '2', '<span class="do">red</span>', 'price.mjs'],
    ], { fs: 16, w: [210, 60, 120] }) +
    `<p class="cap" style="margin:0">Commit 2 renames gia.mjs to price.mjs but forgets to update the test. ${TR} (XANH = green, ĐỎ = red).</p>` +
    box('Analogy: café cup vs paper cup', 'A kept machine gets a quick rinse — the next guest may taste the previous one’s sugar. Last run’s dist/gia.mjs is still there; the clean one catches the bug. GitLab Runner git-cleans the project folder, but global installs, home, Docker images stay.', 'lam'),
    tt(['', 'Single-use', 'Kept'], [
      ['Cleanliness', 'Every job starts from the base image', 'Traces of earlier jobs'],
      ['First-job speed', 'Wait for creation and downloads', 'Warm cache'],
      ['Disk', 'Vanishes with the machine', 'Grows, must be cleaned'],
      ['Investigating', 'Ship logs out before it dies', 'Still on the machine'],
      ['Unknown forks/PRs', 'Damage contained, machine deleted', 'Malicious code may wait for the next job'],
    ], { fs: 15, w: [120] }), '1fr 1fr') },

  { t: 'Where does the cache go? And the attacker', body: two(
    toml(`# NOT RUN. Excerpt: add to the existing [[runners]] entry in config.toml
[[runners]]
  [runners.cache]
    Type = "s3"
    Shared = true                # other runners can read this cache too
    [runners.cache.s3]
      BucketName = "jgc-ci-cache-vi-du"    # fake name
      BucketLocation = "ap-southeast-1"    # region of the bucket`, { fs: 11.5 }) +
    box('Machine deleted ⇒ cache gone', 'By default <code>cache:</code> lives on the machine that ran the job. A <b>distributed cache</b> in object storage is fetched at start, uploaded at the end. Prefer an IAM role over keys in the file.', 'lam') +
    box('Shared = true', 'Do not let untrusted jobs share a store with deploy jobs: a poisoned cache travels.', 'do2'),
    box('The attacker’s view', 'Whoever can send a job to a runner can run code on it. On a kept machine they plant something that waits for the deploy job. With uncapped autoscaling they spawn jobs to <b>mine cryptocurrency on your bill</b>.', 'do2') +
    layers([
      { t: 'Single-use for untrusted code', s: 'plus max_instances / Container Cap', i: 'shield', mau: G },
      { t: 'Timeouts · separate deploy runner (3.3)', s: 'plus cloud billing alerts', i: 'clock', mau: O },
      { t: 'Not a full shield', s: 'still has network, still sees the job’s secrets', i: 'warn', mau: R },
    ], { kw: 0, doc: true })) },

  { t: 'Disks filled by caches and images', body: tw(
    layers([
      { t: 'controller', s: 'Logs and artifacts of every build in JENKINS_HOME — limit with buildDiscarder.', i: 'server', mau: B },
      { t: 'workspaces', s: 'One copy of code and node_modules per job and branch on the agent.', i: 'folder', mau: O },
      { t: 'Docker images', s: 'Every build creates a new tag; old images stay on the machine.', i: 'box', mau: P },
      { t: 'build cache', s: 'Built layers and downloads kept by cache mounts.', i: 'layers', mau: N },
      { t: 'runner cache volumes', s: 'The Docker executor creates runner-… volumes that outlive jobs.', i: 'db', mau: R },
      { t: 'artifacts on GitLab', s: 'Expire per expire_in; unset ⇒ the instance-wide default.', i: 'file', mau: G },
    ], { kw: 200 }),
    steps(['<b>Do not create it</b> — <code style="font-size:16px">buildDiscarder(logRotator(numToKeepStr: \'20\'))</code> keeps the last 20 runs', '<b>Let it expire</b> — <code>deleteDir()</code> in <code>post { cleanup }</code>; on GitLab <code>expire_in</code>', '<b>Clean periodically</b> — with a script that cannot delete the wrong thing']) +
    box('↪ Docker 3.5 · Deploy VPS 8.4', '“No space left on device” = out of space or of inodes. Here only what CI adds.', 'lam'), '1fr 470px') },

  { t: 'don-workspace.sh: lists by default', body: `
${sh(`#!/usr/bin/env bash
set -euo pipefail
GOC=\${1:?thiếu thư mục workspace}
NGAY=\${2:?thiếu số ngày}
CHE_DO=\${3:-}
[[ $(basename "$GOC") == workspace && -d $GOC ]] || { echo "từ chối: $GOC không phải thư mục tên workspace" >&2; exit 2; }
[[ $NGAY =~ ^[0-9]+$ ]] || { echo "từ chối: số ngày không hợp lệ" >&2; exit 2; }
find "$GOC" -mindepth 1 -maxdepth 1 -type d -mtime +"$NGAY" | sort | while IFS= read -r d; do
  if [[ -e $d/.dang-chay ]]; then
    echo "giữ (đang chạy): \${d##*/}"
  elif [[ $CHE_DO == --xoa ]]; then
    rm -rf -- "$d"
    echo "đã xoá: \${d##*/}"
  else
    echo "sẽ xoá: \${d##*/}"
  fi
done`, { title: 'don-workspace.sh <workspace-dir> <days> [--xoa] — excerpt, comments dropped: by default ONLY LISTS; add --xoa to really delete', fs: 12.5, hl: [6, 9] })}
${three(box('Guard 1', 'Accepts only a folder named <b>workspace</b>.', 'xanh'), box('Guard 2', 'Deletes nothing without <code>--xoa</code>.', 'xanh'), box('Guard 3', 'Skips folders with the <code>.dang-chay</code> (“running”) marker.', 'xanh'))}` },

  { t: 'Trying the cleanup, then Docker', body: `
${tw(sh(`$ don-workspace.sh <tmp>/workspace 7
kept (running): bao-cao-dem
would delete: labflow-pr-12
would delete: labflow-pr-15
$ don-workspace.sh <tmp>/workspace 7 --xoa
kept (running): bao-cao-dem
deleted: labflow-pr-12
deleted: labflow-pr-15
left: bao-cao-dem, labflow-main
$ don-workspace.sh <tmp> 7 --xoa
refused: <tmp> is not a folder named workspace
(exit code 2)
shellcheck don-workspace.sh: clean`, { title: 'node 05-thu-don.mjs — real script on FAKE workspaces; messages translated', fs: 12.5, hl: [10, 11] }),
    box('Know the limits', 'Your job must create and remove the marker itself — Jenkins will not. A folder’s mtime changes only when entries directly inside change, so an “old” folder may be in use. On real Jenkins, stop the node accepting builds first.', 'do2') +
    box('Trap — scheduling <code>docker system prune -af --volumes</code>', '<b>-a</b> removes every unused image, incl. the old version you planned to roll back to; <b>-f</b> skips confirmation; <b>--volumes</b> removes unused anonymous volumes. Keep build machines apart from production.', 'do2'), '1fr 1fr')}
${sh(`docker system df                              # what is eating the disk
docker volume ls --filter name=runner-        # the runner's cache volumes
docker builder prune --filter until=168h      # build cache older than 7 days
docker system prune --filter until=168h       # old stopped containers, networks, dangling images`, { title: 'reference — not run: look first, then clean (prune asks for confirmation)', fs: 12 })}` },

  { t: 'Cost: build minutes, idle machines, hours', body: `
${three(box('GitLab.com compute minutes', 'job run seconds / 60 × <b>cost factor</b> (small 1, medium 2, large 3). Waiting does not count. Free: 400/month; runners you host are not counted.', 'lam'),
    box('GitHub', '2-core Linux <b>0.006 USD</b> per minute, each job rounded up.', ''),
    box('Read 09/12/2026', 'Numbers and prices change — open the page before deciding.', 'do2'))}
${tt(['06-chi-phi.mjs — ESTIMATE (600 pipelines/month; lint 45 s, test 200 s small; build-anh 310 s medium)', 'Result'], [
    ['GitLab', '14.42 compute minutes/pipeline → <b>8650 /month</b>'],
    ['GitHub', 'really runs 9.25 min, billed 11 min/pipeline → <b>39.60 USD/month</b> (before free minutes)'],
    ['cancel redundant pipelines (¼ redundant, stopped halfway)', '<span class="xanh">7569 compute minutes/month (1081 fewer)</span>'],
    ['self-host', '40 USD machine + 4 h × 10 USD = <b>80 USD/month</b>, whether it runs little or a lot'],
  ], { fs: 16.5, w: [470] })}
<p class="cap" style="margin:0">Not a price comparison of the platforms — different machines, different units; it shows how each one counts. ${TR}.</p>` },

  { t: 'Fewer wasted runs: cheaper than machines', body: `
${two(yml(`workflow:
  auto_cancel:
    on_new_commit: interruptible

default:
  tags: [jgc-lab]
  interruptible: true

stages: [test, build, deploy]

test:
  stage: test
  timeout: 10m
  script: [ci/test.sh]`, { fs: 13, hl: [3, 7] }),
    yml(`build-anh:
  stage: build
  timeout: 20m
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
    expire_in: 3 days

deploy:
  stage: deploy
  interruptible: false
  resource_group: production
  timeout: 15m
  when: manual
  script: [ci/deploy.sh]`, { fs: 13, hl: [11, 12] }))}
${tw(tt(['07-soi-yaml.mjs', 'cancellable', 'timeout', 'resource_group', 'artifact expiry'], [
      ['test', 'yes', '10m', '-', '-'],
      ['build-anh', 'yes', '20m', '-', '3 days'],
      ['deploy', '<span class="do">NO</span>', '15m', 'production', '-'],
    ], { fs: 14.5 }) + `<p class="cap" style="margin:0">thua.gitlab-ci.yml (“redundant”, a study excerpt). ${TR}. auto_cancel values: conservative (default), interruptible, none.</p>`,
    box('Trap — interruptible: true in default, deploy forgotten', 'A new commit during a deploy or migration may cut it off: half old, half new. Live-environment jobs say <code>interruptible: false</code> explicitly; no abortPrevious on a Jenkins deploy job.', 'do2'), '1fr 1fr')}` },

  { t: 'Step by step on your own lab', body: `
${tw(jf(`pipeline {
  agent { label 'linux' }
  stages { stage('Ngu') { steps { sh 'sleep 60' } } }
}`, { fs: 14 }),
    box('Jenkins: see a queue', 'Jobs <b>cho-doi-1/2/3</b> with this content, Build Now on each (not three presses on one job: identical queued requests merge, 2.4). Expect no more builds than free linux executors; add one executor, repeat.', 'lam'), '500px 1fr')}
${sh(`cd jgc-lab/b102
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \\
  "https://gitlab.com/api/v4/projects/$PROJECT_ID/jobs?per_page=50" |
  jq '[.[] | select(.queued_duration != null)]' > jobs.json
node 01-hang-doi.mjs
(cd ../lab && docker compose exec runner \\
  grep -E '^concurrent|^check_interval|executor|limit' /etc/gitlab-runner/config.toml)`, { title: 'reference — not run; read-only API token in an env variable', fs: 13 })}
${box('GitLab: your real queue', 'jobs.json becomes real jobs (delete the “fake data” print); grep shows the knobs without the token. Done when you can state the p50 and worst queue time of jgc-lab.', 'xanh')}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com needs no autoscaling', 'Actions only lints and type-checks; images built at home by deploy-nha.sh; the VPS pulls and swaps. One person deploying: no queue to fix.', 'lam') +
    box('What it met: disk', '18/08/2026 a deploy died with <b>no space left on device</b>; there is now a weekly disk-cleanup job on the VPS.', 'do2') +
    box('Worth it when', 'many people push, measured queue time slows the work, and someone owns the system.', ''),
    icards([
      ['shield', 'Machines separated by trust', 'build: single-use, autoscaled; deploy: few, narrow, no unknown jobs', R],
      ['git', 'Config in Git', 'config.toml, JCasC, machine-group infra code via merge requests', B],
      ['bell', 'Caps and alerts', 'on queue time and on the bill; caches off the machine (10.5)', O],
      ['user', 'Two runner managers', 'GitLab’s fleet guide; interns: “why pending”, “disk full”, buildDiscarder + timeouts', G],
    ], 1)) },

  { t: 'What the interviewer will ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Builds queue long — what do you check?', 'Waiting reason; a matching machine online; free slots; hung jobs; only then more machines.', 'Why not add machines? → wrong label, any number is useless', '“Raise concurrent”'],
    ['Fresher', 'What do ephemeral agents give and take?', 'Clean environment, safe destruction, fewer traces; price: boot time and local cache.', 'Make up for cache? → external cache, pre-baked images', '“Completely secure”'],
    ['1–2 yrs', 'Busy mornings, quiet nights?', 'Cap by budget; warm machines in working hours via two policy blocks; zero outside; measure, adjust.', 'idle_count 0 all day? → every job pays the boot', 'Forgetting the cap'],
    ['3+ yrs', 'The CI bill doubled?', 'Minutes by project and job; redundant pipelines, hung jobs, oversized machines, broken caches; cancel + rules.', 'Cut money, not quality? → remove duplicate runs, not tests', 'Switching tests off'],
  ], { fs: 18, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Before adding machines: a <b>matching</b> machine, a <b>free slot</b>, slots <b>held for nothing</b>?</li>
<li>GitLab: Docker Autoscaler / Instance + a <b>fleeting plugin</b>; Jenkins: <b>cloud plugins</b></li>
<li>The machine cap is the <b>spending cap</b>; warm machines buy shorter waits with money</li>
<li><b>Single-use</b> stops false greens and leftovers — at the price of boot time and cache</li>
<li>Disks: <b>expiry first</b>, filtered cleanup second</li>
<li>Cancel redundant pipelines + timeouts = the cheapest saving; <b>never interrupt deploy jobs</b></li>
</ul>
${box('Next', '<b>10.3 — Monitoring pipelines</b>: duration, failure rate, flaky tests, DORA metrics.', 'lam')}` },
]);
