/**
 * jgc-10-4 — Jenkins & GitLab CI · Chapter 10 · Lesson 10.4 "Runbook: the five CI incidents you will meet first"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s10-operating-ci-platforms.mjs › jgc-10-4-su-co.
 * Jenkinsfile / YAML / bash / lệnh chép nguyên (cú pháp ${…} thật của bash viết \${…}). Output (01-phan-loai, 02-may-offline,
 * 03-ke-hoach-dia, 04-so-han, 05-chung-chi, 06-thu-hoi-han, 07-java-lech, kiểm phiên bản, 09-hai-build, kiểm rào chắn) in TIẾNG VIỆT
 * ⇒ vẽ lại bảng tiếng Anh đúng từng dòng/số, ghi "Vietnamese output translated"; dòng lỗi Java/openssl (tiếng Anh) giữ nguyên.
 * Lệnh Docker/Jenkins/GitLab bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see".
 */
import { lamDeck, jf, yml, sh, two, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-10-4', code: 'JGC 10.4', title: 'Runbook: the five CI incidents you will meet first', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* Dải 5 ô của một thẻ runbook, tô ô đang nói tới. */
const the5 = (on = -1, w = 1110) => {
  const T = ['Symptom', 'Check (read-only)', 'Fix', 'Confirm', 'Prevent'], M = [R, B, O, G, P], H = 50, gap = 10, bw = (w - gap * 4) / 5;
  let s = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="Arial">`;
  T.forEach((t, i) => {
    const x = i * (bw + gap), m = M[i], a = on === -1 || on === i;
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${H - 4}" rx="9" fill="${a ? hx(m) + '22' : '#f6f6f6'}" stroke="${a ? m : '#ccc'}" stroke-width="${on === i ? 3 : 1.8}"/>`;
    const lab = `${i + 1} · ${t}`, f = Math.min(16.5, Math.floor((bw - 12) / (lab.length * 0.6)));
    s += `<text x="${x + bw / 2}" y="${H / 2 + 6}" text-anchor="middle" font-size="${f}" font-weight="800" fill="${a ? m : '#aaa'}">${lab}</text>`;
  });
  return s + '</svg>';
};

/* flow() của khuôn vẽ hộp cao cố định 96px — bản thấp hơn (hộp cao h - 8). */
function flowH(items, { w = 1110, h = 70, fs = 17 } = {}) {
  const n = items.length, gap = 40, bw = (w - gap * (n - 1)) / n, bh = h - 8;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="mtH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || '#336791');
    s += `<rect x="${x + 2}" y="4" width="${bw - 4}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="${h / 2 - 2}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${x + bw / 2}" y="${h / 2 + 18}" text-anchor="middle" font-size="${fs - 4}" fill="#555">${it.s}</text>`;
    if (i < n - 1) s += `<line x1="${x + bw + 2}" y1="${h / 2}" x2="${x + bw + gap - 4}" y2="${h / 2}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mtH)"/>`;
  });
  return s + '</svg>';
}

/* Trạng thái runner theo lần liên lạc cuối (GitLab docs): online ≤ 2 h, offline, stale > 7 ngày. */
const runnerFig = () => {
  const W = 430, H = 200, x0 = 16, x1 = 414, X = (h) => x0 + (Math.log10(h + 1) / Math.log10(24 * 30 + 1)) * (x1 - x0);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  const seg = (a, b, m, t) => `<rect x="${X(a)}" y="40" width="${X(b) - X(a)}" height="44" fill="${hx(m)}22" stroke="${m}" stroke-width="2"/><text x="${(X(a) + X(b)) / 2}" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
  s += seg(0, 2, G, 'online') + seg(2, 168, O, 'offline') + seg(168, 720, '#777', 'stale');
  s += `<text x="${X(2)}" y="30" text-anchor="middle" font-size="14" fill="#333">2 h</text><text x="${X(168)}" y="30" text-anchor="middle" font-size="14" fill="#333">7 days</text>`;
  const pin = (h, t, m, y, a) => `<line x1="${X(h)}" y1="84" x2="${X(h)}" y2="${y - 14}" stroke="${m}" stroke-width="2"/><circle cx="${X(h)}" cy="${y - 12}" r="4.5" fill="${m}"/><text x="${X(h) + (a === 'end' ? 6 : -6)}" y="${y + 4}" text-anchor="${a}" font-size="13.5" font-weight="700" fill="${m}">${t}</text>`;
  s += pin(40 / 60, 'jgc-lab-mac · 40 min', G, 148, 'start') + pin(7, 'build-nha · 7 h', O, 116, 'start') + pin(450, 'may-cu · 450 h', '#555', 116, 'end');
  s += `<text x="${x0}" y="172" font-size="13.5" fill="${R}" font-weight="700">vua-tao: never called ⇒ never_contacted</text>`;
  s += `<text x="${x1}" y="196" text-anchor="end" font-size="13" fill="#777">silence since last contact (log scale) →</text>`;
  return s + '</svg>';
};

/* Thanh chồng theo nhóm xoá (KiB). */
const diaFig = () => {
  const W = 430, H = 120, rows = [['A', 1500, G, 'A · 1500'], ['B', 620, O, 'B · 620'], ['?', 200, '#999', ''], ['C', 8, R, '']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`, x = 0;
  const k = (W - 4) / 2328;
  rows.forEach(([, v, m, t]) => {
    s += `<rect x="${x}" y="20" width="${Math.max(3, v * k)}" height="44" fill="${m}"/>`;
    if (t) s += `<text x="${x + 6}" y="48" font-size="15" font-weight="800" fill="#fff">${t}</text>`;
    x += v * k;
  });
  s += `<text x="0" y="14" font-size="14" fill="#333">fake JENKINS_HOME, 2328 KiB by group</text><text x="${W - 4}" y="84" text-anchor="end" font-size="13.5" fill="#555" font-weight="700">grey = ? 200 · <tspan fill="${R}">C · 8 KiB: never touch</tspan></text>`;
  s += `<text x="0" y="108" font-size="13.5" fill="#555">after --xoa-workspace (fake folder only): 1428 KiB left</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 10 — Operating CI platforms', bai: '10.4' }, [
  { cover: true, t: 'Runbook: the five CI incidents<br>you will meet first', sub: 'CI incidents repeat in a few familiar shapes: with a written card<br>you check first and fix second, instead of guessing.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>What to do first and next when an agent disconnects, a disk fills, a secret expires, versions drift or a build is flaky</li>
<li><b>Five runbook cards</b>: symptom, read-only checks, fix, confirmation, prevention</li>
</ul>
${two(box('First week of an internship', '8 a.m.: “all pipelines are stuck, nobody can deploy”. Your mentor is in a meeting. You do not need to know everything — you need to know <b>where to look</b>, what you are <b>allowed to do</b>, and <b>when to call</b> someone.', 'do2'),
    box('↪ Already covered', 'Debugging 10.1 (read first on a live system) · Linux 10.1, Deploy VPS 8.4 (what fills a disk) · Deploy VPS 4.5 (secret rotation) · Testing 8.3 (flaky tests) · GitHub Actions 15.4. Here: only what is specific to Jenkins and GitLab. 10.2 prevented, 10.3 measured — this one is for when the alarm has gone off.', 'lam'))}
${icards([
    ['server', '1 · offline', 'agent / runner', B],
    ['db', '2 · disk full', 'space and inodes', O],
    ['key', '3 · secret', 'expired or rejected', R],
    ['layers', '4 · skew', 'plugin / runner / Java', P],
    ['sync', '5 · flaky', 'same commit, red or green', G],
  ], 5)}` },

  { t: 'Picture it: the triage sheet at a clinic', body: `
${box('A duty nurse does not diagnose from memory', 'There is a sheet: what to measure first, which signs mean calling a doctor now. A <b>runbook</b> is that sheet for a system — it does not replace thinking, but it stops you skipping steps while stressed.', 'lam')}
<p style="margin:0;font-weight:700">Every card in this lesson has the same five boxes:</p>
${the5()}
${icards([
    ['warn', 'Symptom', 'What you see: a log line, a state in the UI.', R],
    ['search', 'Check (read-only)', 'Commands and pages that change nothing.', B],
    ['gear', 'Fix', 'The smallest action that cures it, and who may do it.', O],
    ['check', 'Confirm', 'A real job runs green — not “looks fine”.', G],
    ['shield', 'Prevent', 'An alert, a schedule, or one line of configuration.', P],
  ], 5)}` },

  { t: 'The first ten minutes, before any card', body: two(
    layers([
      { t: '1 · Scope', s: 'one job, one project, or all? All red together ⇒ suspect something shared', i: 'target', mau: B },
      { t: '2 · Timeline', s: 'last green run? what changed since: code, config, an upgrade, an expiry date?', i: 'history', mau: O },
      { t: '3 · Tell people', s: 'one message: what you see, what you check, when you report again', i: 'chat', mau: G },
      { t: '4 · Keep evidence', s: 'copy logs and states before restarting or cleaning', i: 'file', mau: P },
      { t: '5 · Escalate', s: 'production hit, a suspected leak, or missing permissions: call now', i: 'phone', mau: R },
    ], { kw: 0, doc: true }),
    sh(`Sự cố:      (một câu)
Bắt đầu:    giờ phát hiện / lần xanh cuối
Phạm vi:    job nào, project nào, có chạm production không
Đã kiểm:    lệnh hoặc trang, thấy gì
Đã làm:     việc gì, ai làm, lúc mấy giờ
Xác nhận:   job nào chạy xanh lại
Còn lại:    việc chặn tái phát, ai nhận, hạn nào`, { title: 'incident note template — fill it in while you work', fs: 13.5 }) +
    cmp(['label', 'means'], [
      ['Sự cố · Bắt đầu · Phạm vi', 'incident · started (found / last green) · scope (jobs, projects, production?)'],
      ['Đã kiểm · Đã làm', 'checked (command/page, what you saw) · done (what, who, when)'],
      ['Xác nhận · Còn lại', 'confirmed (which job green again) · remaining (prevention, owner, deadline)'],
    ], { fs: 15.5, kw: 200, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Running a large incident (roles, severity, the review): the Incident Response course.</p>`, 'r46') },

  { t: 'Try it: from a log line to the right card', body: `
${sh(`[
  { "job": "labflow-test #41", "log": "Still waiting to schedule task\\n'agent1' is offline" },
  { "job": "build-image 5512", "log": "write /app/.next/cache: no space left on device" },
  { "job": "deploy-staging 5520", "log": "remote: HTTP Basic: Access denied" },
  { "job": "labflow-test #42", "log": "java.lang.UnsupportedClassVersionError: class file version 69.0" },
  { "job": "test 5531", "log": "Error: listen EADDRINUSE: address already in use :::3000" },
  { "job": "test 5533", "log": "AssertionError: expected 409, got 201" }
]`, { title: 'trieu-chung.json (symptoms) — fake data', fs: 12.5 })}
${two(cmp(['job', 'node 01-phan-loai.mjs → open card'], [
      ['labflow-test #41', '1 · agent/runner offline'],
      ['build-image 5512', '2 · disk full'],
      ['deploy-staging 5520', '3 · secret expired/rejected'],
      ['labflow-test #42', '4 · version skew'],
      ['test 5531', '5 · flaky (suspected)'],
      ['test 5533', red('NO card matches: read the log — most likely a code bug')],
    ], { fs: 15, kw: 180, km: '#404040', hm: ['#404040', B] }),
    `<p class="cap" style="margin:0">A lookup table: “see these words, open that card”. ${TR}.</p>` +
    box('The last line matters most', 'A failed assertion matches no card: <b>CI doing its job on your code</b>.', 'xanh') +
    box('Trap — “just restart it”', 'Removes the symptom <b>with the evidence</b>; it returns next week. Copy logs first; restart only when you can say what it cures.', 'do2'))}` },

  { t: 'Card 1: agent or runner offline', body: `
${the5(1)}
${two(box('Symptom', 'A driver with the radio off: dispatch still takes bookings, nobody drives. Jenkins: <i>Still waiting to schedule task</i>; GitLab: job <b>pending</b> or stuck. “Offline” is half the story — <b>why</b>?', 'do2'),
    box('Jenkins docs', 'A node is taken offline when any monitored value — disk space, temp space, swap, clock, response time — leaves its threshold. So “agent offline” is often really <b>Card 2</b>.', 'lam'))}
${cmp(['Check', 'Jenkins', 'GitLab'], [
    ['Where to look', 'Manage Jenkins → Nodes → node → log', 'Settings → CI/CD → Runners'],
    ['Switched off on purpose?', 'node marked temporarily offline, with a reason', 'runner paused'],
    ['Removed automatically?', 'node monitors: disk, temp space, swap, clock, response time', 'read the runner process log'],
    ['Other common causes', 'machine off, network, SSH key or host key changed, unsuitable Java', 'process stopped, network, token removed, tags not matching'],
  ], { fs: 17, kw: 230, km: '#404040', hm: ['#404040', '#d33833', P] })}` },

  { t: 'Card 1: queued for three different reasons', body: two(
    cmp(['02-may-offline.mjs · Jenkins label', 'result · why'], [
      ['linux', red('QUEUED') + ' · agent1 offline (<i>Disk space is below threshold</i>)'],
      ['docker', red('QUEUED') + ' · agent2 temporarily offline, set by a person (“maintenance, ask the CI team”)'],
      ['built-in', red('QUEUED') + ' · Built-In Node online, <b>0 executor</b> (as intended)'],
    ], { fs: 16, kw: 210, km: '#404040', hm: ['#404040', '#d33833'] }) +
    cmp(['GitLab runner', 'silent', 'status'], [
      ['jgc-lab-mac', '40 min', grn('online')],
      ['build-nha', '420 min', 'offline'],
      ['may-cu', '27000 min', 'stale'],
      ['vua-tao', '—', 'never_contacted'],
    ], { fs: 16, kw: 160, km: '#404040', hm: ['#404040', B, P] }) +
    `<p class="cap" style="margin:0">SIMULATION on fake may.json (Jenkins fields named like /computer/api/json); “now” fixed at 02:00 UTC 09/12/2026. ${TR}.</p>`,
    runnerFig() + `<p class="cap" style="margin:0;text-align:center">Illustration of the docs’ thresholds with the four runners above.</p>` +
    box('Trap — green “online” = alive', 'It only means a call <b>within the last 2 hours</b>: one dead for 30 minutes is still green. Read the last contact time; check the process.', 'do2'), 'r64') },

  { t: 'Card 1: reproduce it, fix, confirm, prevent', body: two(
    sh(`docker compose stop agent          # cause the incident: stop the Jenkins agent
# press Build Now on job labflow-test, read the waiting reason
docker compose logs --tail 50 agent
docker compose start agent
docker compose stop runner         # cause it on the GitLab side, then run a pipeline
docker compose start runner
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list`, { title: 'reference — from jgc-lab/lab; not run in this lesson', fs: 12 }) +
    box('You should see', 'Agent stopped: the build waits and Jenkins states why; started: it runs (no reconnect? relaunch from the node page). Runner stopped: the job stays pending, the runner page may stay <b>green</b> a while. <code>verify</code> checks the runner can reach GitLab — not that the service uses it. Done when both waiting jobs continue.', 'xanh'),
    icards([
      ['gear', 'Fix — by cause', 'Restart the process; free disk; paste the new <b>host key</b> (recreating the agent container changes it, 0.1). Never pick “no host key verification”.', O],
      ['check', 'Confirm', 'The waiting job runs green on the right <b>label</b> (Jenkins) or <b>tag</b> (GitLab) — a node merely showing online is not enough.', G],
      ['shield', 'Prevent', 'Alert when online executors drop to 0; at least <b>two machines</b> per important label. Agents: 1.2; runner tags: 6.3.', P],
    ], 1), 'r64') },

  { t: 'Card 2: disk full — check space AND inodes', body: two(
    sh(`docker compose exec jenkins df -h /var/jenkins_home
docker compose exec jenkins df -i /var/jenkins_home
docker compose exec jenkins sh -c 'du -sh /var/jenkins_home/* | sort -h | tail -8'
docker compose exec agent df -h /home/jenkins/agent
# list each job's workspace on the agent, smallest first
docker compose exec agent sh -c 'du -sh /home/jenkins/agent/workspace/* | sort -h'
docker system df`, { title: 'reference — Box 2 · Check (read-only); not run in this lesson', fs: 12 }) +
    box('You should see', 'Used % for space and inodes; the largest directories ascending; each job’s workspace on the agent (the built-in node has 0 executors); a Docker table: images, containers, volumes, build cache. Done when you can name the largest directory and its group.', 'xanh'),
    box('Symptom', '<i>no space left on device</i>, or a node offline by itself. No free <b>inodes</b> (one per file) ⇒ no new file either.', 'do2') +
    `<p style="margin:0;font-weight:700;font-size:18px">Fix by “can it be rebuilt?”, not by size:</p>` +
    layers([
      { t: 'A · rebuildable', s: 'workspace, caches, pullable images — first', i: 'sync', mau: G },
      { t: 'B · history', s: 'old builds, artifacts — by retention policy', i: 'history', mau: O },
      { t: 'C · do not touch', s: 'secrets, credentials.xml, job config, DB volumes', i: 'lock', mau: R },
      { t: '? · unknown', s: 'ask — do not guess', i: 'search', mau: '#777' },
    ], { kw: 0, doc: true }), 'r64') },

  { t: 'Card 2: sort a fake JENKINS_HOME by group', body: two(
    cmp(['group', 'path', 'KiB', 'what to do'], [
      ['?', 'la-lung', '200', 'strange: ask first, do not guess'],
      ['A', 'workspace', '900', grn('rebuildable: delete first, when no build uses it')],
      ['A', 'caches', '600', grn('rebuildable: delete first, when no build uses it')],
      ['B', 'jobs/*/builds', '620', 'build history: trim old ones by retention policy'],
      ['C', 'jobs/*/config.xml', '4', red('DO NOT touch')],
      ['C', 'credentials.xml', '3', red('DO NOT touch')],
      ['C', 'secrets', '1', red('DO NOT touch')],
    ], { fs: 16, kw: 60, km: '#404040', hm: ['#404040', B, O, G] }) +
    `<p class="cap" style="margin:0">node 03-ke-hoach-dia.mjs — Total 2328 KiB; group A alone frees 1500 KiB. Dry run: nothing deleted (add <code>--xoa-workspace</code> to delete inside the FAKE folder). ${TR}.</p>`,
    diaFig() + `<p class="cap" style="margin:0">Same numbers as a bar.</p>` +
    box('jobs/ mixes two groups', '<code>jobs/*/builds</code> is history (B), <code>jobs/*/config.xml</code> is configuration (C) — <b>never trim or delete jobs/ as a whole</b>.', 'do2') +
    box('la-lung (“strange”) comes first with “?”', 'The program does not know it, so it does not suggest deleting it.', 'lam'), 'r64') },

  { t: 'Card 2: clean one real workspace, safely', body: `
${two(stp(['<b>Stop new builds</b> — Nodes → the agent → mark it temporarily offline, with a reason',
      '<b>Wait for running builds</b> — temporarily offline does not stop them; wait until every executor is idle',
      '<b>Delete the exact folder</b> — one job’s workspace; name <code>@tmp</code> / <code>@2</code> folders in full',
      '<b>Reopen the node</b> — then go to Confirm'], 16.5),
    box('Done when', 'Space no higher after; node online; labflow-test checks out afresh, green.', 'xanh') +
    box('Trap — prune -a --volumes', '<code>--volumes</code> drops anonymous volumes that may hold data. <code>docker system df</code> first, one kind at a time.', 'do2'), 'r64')}
${sh(`# check the exact names before deleting
docker compose exec agent sh -c 'ls -ld /home/jenkins/agent/workspace/*'
# run only once the node is temporarily offline and no build is still running on it
# delete exactly one job's workspace, no * wildcard
docker compose exec agent sh -c 'rm -rf -- /home/jenkins/agent/workspace/labflow-test'
docker compose exec agent df -h /home/jenkins/agent`, { title: 'reference — step 3, not run in this lesson', fs: 12.5 })}
<p class="cap" style="margin:0">Prevent: <code>buildDiscarder</code>, GitLab <code>expire_in</code>, scheduled cleanup; Docker runners: <code>clear-docker-cache</code> (unused containers and volumes, not images) — 10.2.</p>` },

  { t: 'Card 3: an expired secret', body: `
${the5(0)}
${box('Symptom — out of nowhere', 'Green yesterday, today <code>Access denied</code>, <code>401 Unauthorized</code>, <code>Permission denied (publickey)</code> or <code>certificate has expired</code> — no code change. A monthly parking card that ran out: same bike, closed gate.', 'do2')}
${icards([
    ['key', 'GitLab access tokens', 'Personal, project, group: must have an expiry, at most <b>365 days</b> by default (admins can change it).', B],
    ['tag', 'Deploy tokens', 'For repository / registry / packages: <b>no expiry by default</b>; optional.', O],
    ['clock', 'Time of death', '<b>00:00 UTC</b> on the expiry date = 07:00 in Vietnam.', R],
    ['mail', 'Advance notice', 'Personal/project tokens: email <b>7 days</b> before; newer versions also 30 and 60. Deploy tokens: behind a flag, off by default.', P],
  ], 4)}
${box('Jenkins only stores credentials', 'Do not rely on it to know the expiry of a string issued elsewhere ⇒ the team needs an <b>expiry register</b>: name, where used, owner, end date — never the value.', 'lam')}` },

  { t: 'Card 3: the register, and a certificate', body: two(
    cmp(['level', 'name · where used', 'owner', 'node 04-so-han.mjs note'], [
      ['NO EXPIRY', 'gitlab-labflow-read · Jenkins credentials', 'an', 'does not die by itself, but leaked lives forever: schedule rotation'],
      ['DEAD', 'release-bot · GitLab CI variable', 'binh', red('expired since 00:00 UTC 2026-12-09')],
      ['CHANGE NOW', 'registry-pull · VPS', red('??? NOBODY'), red('11 days left')],
      ['SCHEDULE', 'tls-staging · nginx staging', 'chi', '72 days left'],
    ], { fs: 15.5, kw: 130, km: '#404040', hm: ['#404040', B, O, G] }) +
    `<p class="cap" style="margin:0">Fake bi-mat.json; time fixed at 07:30 on 09/12/2026, Vietnam. ${TR} (the program prints the muc labels: KHÔNG HẠN, ĐÃ CHẾT, ĐỔI NGAY, LÊN LỊCH).</p>` +
    box('Read it', 'At 07:30, release-bot (dated 9 December) has been dead for <b>half an hour</b>. registry-pull: 11 days left and <b>no owner</b> — a future incident with an appointment.', 'do2'),
    sh(`openssl x509 -in tam/cc.pem -noout -subject -enddate
for ngay in 7 14; do
  if openssl x509 -in tam/cc.pem -noout -checkend $((ngay * 86400)) >/dev/null; then
    echo "checkend $ngay ngày: còn hạn"
  else
    echo "checkend $ngay ngày: SẼ HẾT HẠN trong khoảng đó"
  fi
done`, { title: 'excerpt of 05-chung-chi.sh (a test certificate, -days 10)', fs: 12 }).replace('<pre style="', '<pre style="white-space:pre-wrap;') +
    cmp(['run', 'output (one run)'], [
      ['subject', '<code style="word-break:break-all">subject=CN=staging.labflow.test</code>'],
      ['end date', '<code style="word-break:break-all">notAfter=Dec 19 02:03:03 2026 GMT</code>'],
      ['checkend 7 days', grn('still valid')],
      ['checkend 14 days', red('WILL EXPIRE within that window')],
    ], { fs: 14.5, kw: 100, km: '#404040', hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0">The date depends on when you run it. ${TR}.</p>`, 'r64') },

  { t: 'Card 3: ask a token if it is still alive', body: `
${sh(`set -euo pipefail
: "\${GITLAB_URL:?}" "\${GITLAB_TOKEN:?}"
tmp=$(mktemp -d "\${TMPDIR:-/tmp}/han-XXXXXX")
trap 'rm -rf "$tmp"' EXIT
ma=$(printf 'PRIVATE-TOKEN: %s\\n' "$GITLAB_TOKEN" |
  curl -sS --max-time 20 -H @- -o "$tmp/tra-loi" -w '%{http_code}' \\
    "$GITLAB_URL/api/v4/personal_access_tokens/self")
case "$ma" in
  200) jq -r '"sống: \\(.name) · hết hạn: \\(.expires_at // "không đặt") · quyền: \\(.scopes | join(","))"' "$tmp/tra-loi" ;;
  401) echo "401: token sai, đã thu hồi hoặc đã hết hạn"; exit 2 ;;
  403) echo "403: token được nhận ra nhưng không được phép làm việc này"; exit 3 ;;
  *) echo "mã $ma: chưa kết luận được (kiểm địa chỉ, mạng, proxy)"; exit 4 ;;
esac`, { title: 'excerpt of hoi-han-token.sh (shebang and comments dropped) — NEVER prints the token value; needs GITLAB_URL, GITLAB_TOKEN, curl, jq', fs: 12.5 })}
${two(cmp(['token', 'printed by script 06', 'exit'], [
      ['gia-con-han', 'alive: token-ca-nhan-thu · expires: 2026-12-21 · scopes: read_api', grn('0')],
      ['gia-da-chet', '401: token wrong, revoked or expired', red('2')],
    ], { fs: 15, kw: 150, km: '#404040', hm: ['#404040', B, G] }) +
    `<p class="cap" style="margin:0">FAKE API on 127.0.0.1:20400 — no real token in a lesson. ${TR}.</p>`,
    box('', '<code>/personal_access_tokens/self</code> is documented for <b>personal</b> tokens only. Read-only checks: the register · this script · <code>openssl x509 … -enddate</code>.', 'lam'))}` },

  { t: 'Card 3: fix in the right order', body: `
${flowH([
    { t: '1 · create the new one', s: 'least privilege, with an expiry', mau: G },
    { t: '2 · replace everywhere', s: 'same IDs and names; the VPS', mau: B },
    { t: '3 · run a real job', s: 'one that uses the secret — green', mau: O },
    { t: '4 · revoke the old one', s: 'if still alive; update the register', mau: R },
  ], { h: 84, fs: 17 })}
<p class="cap" style="margin:0">Illustration of the lesson’s four steps — so you do not cut your own legs off.</p>
${two(box('Leaked, not expired? Reverse it', '<b>Revoke first</b> and accept a red pipeline. Codecov 2021: the Bash Uploader script was altered to send CI environment variables out — customers had to rotate <b>all</b> their CI secrets. With a register you know what “all” contains. Revocation: 4.3.', 'do2'),
    box('Confirm', 'A real job using that secret is green (step 3). A certificate: ask the running server, expect the new date:<br><code style="font-size:15px">openssl s_client -connect HOST:443 -servername HOST &lt;/dev/null | openssl x509 -noout -enddate</code>', 'xanh') +
    box('Prevent', 'Run the register on a schedule, post to the team channel; an owner per row; short-lived tokens where possible (4.4).', 'lam'))}` },

  { t: 'Card 4: plugin, runner or Java version skew', body: `
${box('Symptom', 'Two sides that must talk were upgraded at different paces — an old charger on a new phone: failure right after an upgrade; an agent cannot connect; a plugin fails to load; a Pipeline step “does not exist”.', 'do2')}
${two(layers([
      { t: 'Java (Jenkins)', s: 'recent LTS need Java 21 or 25 — controller, agents, CLI; your app need not use it', i: 'cpu', mau: '#d33833' },
      { t: 'GitLab Runner', s: 'keep major.minor equal to GitLab’s; a mismatch may lose features', i: 'server', mau: P },
      { t: 'Jenkins plugins', s: 'they depend on each other: removing one can stop the controller booting', i: 'puzzle', mau: O },
    ], { kw: 0, doc: true }),
    sh(`== class file version 65 trên Java 21
agent chay duoc
(mã thoát 0)
== class file version 69 trên Java 21
	java.lang.UnsupportedClassVersionError: ViDu has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0
(mã thoát 1)`, { title: 'node 07-java-lech.mjs — JDK 21 (trên = on, mã thoát = exit code)', fs: 13 }).replace('<pre style="', '<pre style="white-space:pre-wrap;') +
    `<p class="cap" style="margin:0">A reproduction, not a real agent: compile ViDu, then HAND-EDIT the .class version number 4 releases newer (65 + 4 = 69).</p>` +
    box('Learn to read it', '<b>69.0</b> = delivered (Java 25); <b>up to 65.0</b> = understood (Java 21). Agent/plugin: upgrade that Java. Your code: or <code>javac --release 21</code>.', 'lam'), 'r46')}` },

  { t: 'Card 4: check the fleet, fix, prevent', body: two(
    cmp(['GitLab 19.6.2 · runner', 'version', 'verdict'], [
      ['jgc-lab-mac', '19.6.2', grn('match')],
      ['build-nha', '19.3.1', 'minor skew: schedule an upgrade'],
      ['may-cu', '18.11.0', red('MAJOR skew: upgrade first')],
    ], { fs: 16.5, kw: 150, km: '#404040', hm: ['#404040', P, B] }) +
    cmp(['Jenkins 2.580.3 · Java', 'major', 'verdict'], [
      ['controller', '21', grn('ok')],
      ['agent1', '21', grn('ok')],
      ['agent-cu', '17', red('NOT supported')],
    ], { fs: 16.5, kw: 150, km: '#404040', hm: ['#404040', '#d33833', B] }) +
    `<p class="cap" style="margin:0">Checked from a FAKE inventory phien-ban.json: runner same major.minor 19.6; Java 21 or 25 for every component (policy read 09/12/2026). ${TR}.</p>`,
    sh(`docker compose exec runner gitlab-runner --version
docker compose exec agent java -version
docker compose exec jenkins java -version
docker compose logs jenkins | grep -iE 'failed|plugin' | tail -20`, { title: 'reference — collect your real numbers; not run', fs: 13 }) +
    box('Fix', 'Return to a combination that used to be green. Plugins: the manager installs only the latest; for an older one an admin downloads the old <code>.hpi</code> → Plugins → Advanced → <b>Deploy Plugin</b>, restart. The older one may not understand config the newer wrote — the reliable way back is the <b>backup (10.1)</b>.', 'lam') +
    box('Prevent', 'Pin versions (images, plugins), upgrade a trial copy first, announce the date. Standing still is not safe either: <b>CVE-2024-23897</b> (advisory 24/01/2024) allowed arbitrary file reading on the controller through the CLI (5.3).', 'do2'), 'r46') },

  { t: 'Card 5: flaky builds', body: `
${two(box('Symptom', 'The same commit is sometimes green, sometimes red — builds too: two builds stepping on each other, the network, a crowded machine. Two people wanting one power socket.', 'do2'),
    box('Green on rerun', '…only because nothing collided the second time. Fix the <b>root</b>: port 0, a container per build, or never run builds sharing a resource together.', 'lam'))}
${cmp(['09-hai-build.mjs · run', 'fixed port 20410', 'port 0 (the OS chooses)'], [
    ['alone · build-A', grn('green (HTTP 200)'), grn('green (HTTP 200)')],
    ['two at once · build-A', grn('green (HTTP 200)'), grn('green (HTTP 200)')],
    ['two at once · build-B', red('FAILED EADDRINUSE') + ' [exit 1]', grn('green (HTTP 200)')],
  ], { fs: 17, kw: 260, km: '#404040', hm: ['#404040', R, G] })}
<p class="cap" style="margin:0">REAL run of mot-build.mjs (start the app on a port, hold 800 ms, call it, stop); macOS arm64, Node 26.8.1. ${TR}.</p>
${icards([
    ['search', 'Check', 'Same commit ever green? One machine only? Busy hours only?', B],
    ['check', 'Confirm', 'Repeated and parallel runs all green — one green run says nothing.', G],
    ['shield', 'Prevent', 'Isolate port, folder, DB; shared ⇒ <code>resource_group</code> (GitLab).', P],
  ], 3)}` },

  { t: 'Card 5: retry only infrastructure failures', body: two(
    yml(`default:
  interruptible: true
  retry:
    max: 1
    when:
      - runner_system_failure
      - stuck_pending_with_matching_runners

test:
  tags: [jgc-lab]
  image: node:22
  timeout: 10 minutes
  script:
    - ./ci/test.sh`, { fs: 13.5, hl: [3, 4, 5, 6, 7] }) + yml(`xoay-bi-mat-nhac-viec:
  tags: [jgc-lab]
  image: node:22
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - node ci/so-han.mjs`, { fs: 13.5 }) + `<p class="cap" style="margin:0">rao-chan.gitlab-ci.yml (“guard rails”).</p>`,
    box('Read it', 'retry max is <b>2</b> (docs); <b>script_failure deliberately absent</b> — a wrong test never gets a “lucky” rerun. <code>stuck_pending_with_matching_runners</code> is recent: 19.1 split the old <code>stuck_or_timeout_failure</code> — an older self-managed GitLab may reject it, check with its CI Lint.', 'lam') +
    box('xoay-bi-mat-nhac-viec', '“Rotate-secrets reminder”: the Card 3 register on a schedule — copy 04-so-han.mjs to ci/so-han.mjs with bi-mat.json, set BAY_GIO to <code>Date.now()</code>. It only prints; exit non-zero to turn red near an expiry.', '') +
    box('Trap — retry: 2 on the whole pipeline', 'Without <code>when</code> every failure is retried: flaky tests hide, real bugs cost <b>3×</b> the minutes, a deploy may run <b>twice</b>. Infrastructure only; record every rerun.', 'do2'), 'r46') },

  { t: 'Card 5: the Jenkins side', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '5'))
  }`, { fs: 13, hl: [4, 5] }) + jf(`  stages {
    stage('Chan doan') {
      steps {
        sh 'df -h . && df -i . && node --version'
      }
    }
    stage('Test') {
      steps { sh './ci/test.sh' }
    }
  }
  post {
    cleanup { deleteDir() }
  }
}`, { fs: 13, hl: [4, 11] }) + `<p class="cap" style="margin:0">Chan doan = diagnose. Not checked by anything in the lesson.</p>`,
    layers([
      { t: 'timeout(15 MINUTES)', s: 'a hung build frees its executor', i: 'clock', mau: B },
      { t: 'buildDiscarder', s: 'keep 30 builds, artifacts of 5 — disk stays bounded', i: 'history', mau: O },
      { t: 'df -h . && df -i .', s: 'space and inodes in the log before the test', i: 'db', mau: G },
      { t: 'post { cleanup { deleteDir() } }', s: 'the next build starts clean', i: 'trash', mau: P },
    ], { kw: 0, doc: true }) +
    box('', '<b>retry step</b> conditions: <code>agent</code> (lost agent), <code>nonresumable</code> (controller restarted mid-step); none ⇒ any error except a user abort.', 'lam'), 'r64') },

  { t: 'What was really checked', body: `
${two(cmp(['File', 'Checked', 'Not checked'], [
      ['rao-chan.gitlab-ci.yml', 'readable as YAML', 'whether GitLab understands the keywords and values'],
      ['the two .sh scripts', 'bash -n and shellcheck', 'whether they do the right job'],
      ['Jenkinsfile', red('nothing'), 'all of it'],
    ], { fs: 16.5, kw: 200, km: '#404040', hm: ['#404040', G, R] }) +
    `<p class="cap" style="margin:0">Mistype <code>retry</code> as <code>retyr</code>: still readable YAML — this check would not catch it.</p>`,
    cmp(['the check program', 'output'], [
      ['YAML readable, top-level keys', 'default, test, xoay-bi-mat-nhac-viec'],
      ['retry', 'max = 1 · when = runner_system_failure, stuck_pending_with_ matching_runners'],
      ['retry has script_failure?', grn('no')],
      ['shellcheck · both scripts', grn('no warnings')],
    ], { fs: 15, kw: 200, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}.</p>`)}
${box('Not run here — on your machine', 'CI Lint accepts the file; Jenkins prints disk/inode tables first. Done when a broken test turns red at once, no automatic rerun.', 'xanh')}` },

  { t: 'One page to pin by your desk', body: `
${cmp(['Card', 'First check', 'Fix', 'Confirm', 'Prevent'], [
    ['1 · offline', 'offline reason, last contact', 'by cause', 'waiting job green on the right label/tag', 'alerts, two machines per label'],
    ['2 · disk full', 'df -h and df -i', 'group A first', 'the failed job runs green', 'retention, scheduled cleanup'],
    ['3 · secret', '401 or 403, the register', 'create, replace, test, revoke', 'a job using that secret is green', 'a register with owners'],
    ['4 · skew', 'what was just upgraded', 'return to the green combination', 'agent reconnects, failed job green', 'pin, trial copy'],
    ['5 · flaky', 'any green run of the same commit', 'root cause', 'green repeatedly and in parallel', 'isolation, conditional retry'],
  ], { fs: 17, kw: 140, hm: ['#404040', B, O, G, P] })}
${icards([
    ['layers', 'Two cards at once?', 'A full disk makes Jenkins take an agent offline: fix the <b>lower layer</b> first.', B],
    ['eye', 'Cannot see controller logs?', 'Not a failure: send someone who can a filled-in note — scope, time, log lines, what you ruled out.', O],
    ['history', 'The runbook is wrong?', 'Never rehearsed = a guess (GitLab.com, 31/01/2017: backups that did not work). Rehearse every card.', R],
  ], 3)}` },

  { t: 'Shortcuts while the house burns', body: two(
    `<p style="margin:0;font-weight:700">“Quick fixes” that open doors to outsiders:</p>` +
    layers([
      { t: 'Controller builds', s: 'built-in node executors above 0: every build’s code next to every secret', i: 'server', mau: R },
      { t: 'Personal admin token', s: 'pasted into the pipeline in place of the expired one', i: 'key', mau: R },
      { t: 'Verification off', s: 'host key or TLS certificate checks turned off', i: 'x', mau: R },
      { t: 'Unknown cleanup script', s: 'downloaded “to free disk space”, run as root', i: 'term', mau: R },
    ], { kw: 0, doc: true }),
    box('cuongthai.com', 'Runs neither Jenkins nor GitLab: images built at home, the VPS only pulls, deploy-nha.sh deploys, GitHub Actions runs lint and typecheck. Yet on <b>18/08/2026</b> a deploy died halfway with <i>no space left on device</i>; a weekly disk cleanup job now exists. One VPS, one person: a one-page runbook + an expiry register is enough.', 'lam') +
    `<ul style="font-size:17.5px;gap:3px">
<li>Runbooks in the repo, reviewed like code, with the last rehearsal date</li>
<li>Alerts link straight to the matching card</li>
<li>Every secret: an owner and a backup; tokens belong to a job, not an employee</li>
<li>Upgrades in announced windows, with a trial copy and a way back</li>
<li>Interns sort red jobs into cards, extend the register — never delete data or change permissions alone</li>
</ul>` +
    box('Defence', 'A <b>“never do”</b> section in the runbook; every temporary change gets a person and a time for removing it.', 'xanh'), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / fresher', 'A job stays pending?', 'Read the waiting reason; an online agent/runner matching label or tags with a free executor? paused, protected-only, out of disk?', 'Runner page green — dead ruled out? → no, contact within 2 h', '“I restart Jenkins”'],
    ['1–2 yrs', 'Controller disk 100%?', 'Report scope, space and inodes, large folders, rebuildable first, history by policy; then retention + alert.', 'Why not the largest folder? → large ≠ disposable', 'Forgetting backups and running builds'],
    ['1–2 yrs', 'Deploy token expired at night — never again?', 'A register with owners, scheduled checks, early warnings, fewer long-lived secrets.', 'New before revoking — when reversed? → on a leak', '“make it never expire”'],
    ['3+ yrs', 'Flaky pipelines killed trust?', 'Measure failure types per machine; separate infra from code; quarantine with deadline and owner; fix roots; retry infra only.', 'Why is retry-all dangerous? → hides bugs, repeats deploys', 'Blaming “bad tests” without numbers'],
  ], { fs: 17, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>First ten minutes: <b>scope, timeline, tell people, keep evidence</b>, know when to escalate</li>
<li>Offline is a symptom; a green GitLab dot only means a call within <b>2 hours</b></li>
<li>Disk full: check <b>inodes</b> too; clean what can be rebuilt; never touch secrets or data</li>
<li>Secrets: an owned <b>register</b>; expired ⇒ create before revoking; leaked ⇒ the opposite</li>
<li>Skew: “<b>what was just upgraded?</b>” — pin, trial first, keep a way back</li>
<li>Flaky: fix the root; auto-retry <b>infrastructure failures only</b></li>
</ul>
${box('Next', '<b>10.5 — Artifact repositories</b>: Nexus, Artifactory and the GitLab package registry.', 'lam')}` },
]);
