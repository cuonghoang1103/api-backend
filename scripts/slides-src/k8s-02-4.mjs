/**
 * k8s-02-4 — Kubernetes · Chapter 2 · Lesson 2.4 "Jobs and CronJobs" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s02-deployments.mjs › k8s-2-4-jobs.
 * Output: dòng tiếng Anh chép nguyên từ bài (01-manifest.mjs chạy thật: kubectl 1.34.1 client, --dry-run=client; tên Job của
 * 04-cron-sim.mjs). Mô phỏng 02-job-sim / 03-song-song / 04-cron-sim và 05-migrate in tiếng Việt ⇒ KHÔNG dán nguyên, chỉ lấy
 * SỐ/MỐC giờ trong output của bài rồi vẽ biểu đồ Gantt + bảng tiếng Anh. Lệnh mục 12 = "reference" (máy soạn không có cụm).
 */
import { lamDeck, sql, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-02-4', code: 'K8S 2.4', title: 'Jobs and CronJobs', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', GR = '#8a8a8a';

/**
 * Biểu đồ Gantt. rows: [{ l: nhãn, s?: phụ, bars: [{ a, b, m, t?, open? }], marks: [{ x, t, m, sym? }] }]
 * ticks: [[giá trị, chữ]] ; t0/t1: trục thời gian.
 */
const gantt = ({ t0, t1, ticks, rows, w = 1110, lw = 250, rw = 0, rh = 56, top = 10, fsL = 18 }) => {
  const x0 = lw + 10, x1 = w - (rw ? rw + 18 : 30), X = (v) => x0 + ((v - t0) / (t1 - t0)) * (x1 - x0);
  const h = top + rows.length * rh + 36;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  for (const [v] of ticks) s += `<line x1="${X(v)}" y1="${top}" x2="${X(v)}" y2="${top + rows.length * rh}" stroke="#e2e2e2" stroke-width="1.5"/>`;
  rows.forEach((r, i) => {
    const y = top + i * rh, cy = y + rh / 2;
    if ((r.g ?? i) % 2 === 0) s += `<rect x="0" y="${y}" width="${w}" height="${rh}" fill="#faf6f1"/>`;
    s += `<text x="8" y="${cy + (r.s ? -3 : 6)}" font-size="${fsL}" font-weight="800" fill="#333">${r.l}</text>`;
    if (r.s) s += `<text x="8" y="${cy + 17}" font-size="14" fill="#666">${r.s}</text>`;
    if (r.end) s += `<text x="${w - rw + 4}" y="${cy + (r.end.s ? -3 : 6)}" font-size="17" font-weight="800" fill="${r.end.m}">${r.end.t}</text>` + (r.end.s ? `<text x="${w - rw + 4}" y="${cy + 17}" font-size="14" fill="#555">${r.end.s}</text>` : '');
    for (const b of r.bars) {
      const xa = X(b.a), xb = X(b.b);
      s += `<rect x="${xa}" y="${cy - 15}" width="${Math.max(3, xb - xa)}" height="30" rx="${b.open ? 0 : 6}" fill="${b.m}2e" stroke="${b.m}" stroke-width="2"${b.open ? ' stroke-dasharray="6 4"' : ''}/>`;
      if (b.t) s += `<text x="${(xa + xb) / 2}" y="${cy + 6}" text-anchor="middle" font-size="15" font-weight="700" fill="${b.m}">${b.t}</text>`;
    }
    for (const mk of r.marks || []) {
      const xm = X(mk.x) + (mk.dx || 0);
      s += `<text x="${xm}" y="${cy + 7}" text-anchor="middle" font-size="22" font-weight="900" fill="${mk.m}">${mk.sym || '✗'}</text>`;
      if (mk.t) s += `<text x="${xm + (mk.r ? -14 : 14)}" y="${cy + 6}" text-anchor="${mk.r ? 'end' : 'start'}" font-size="15" font-weight="700" fill="${mk.m}">${mk.t}</text>`;
    }
  });
  const yb = top + rows.length * rh;
  s += `<line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" stroke="#999" stroke-width="2"/>`;
  for (const [v, t] of ticks) s += `<text x="${X(v)}" y="${yb + 24}" text-anchor="middle" font-size="15" fill="#555">${t}</text>`;
  return s + '</svg>';
};

/* Lịch cron 5 trường. */
const cronSvg = () => {
  const F = [['30', 'minute'], ['2', 'hour'], ['*', 'day of month'], ['*', 'month'], ['*', 'day of week']];
  let s = `<svg viewBox="0 0 540 120" width="540" height="120" font-family="Arial">`;
  F.forEach(([v, l], i) => {
    const x = i * 108, m = i < 2 ? O : B;
    s += `<rect x="${x + 4}" y="6" width="96" height="56" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + 52}" y="46" text-anchor="middle" font-family="Menlo,monospace" font-size="30" font-weight="800" fill="${m}">${v}</text>`;
    s += `<text x="${x + 52}" y="86" text-anchor="middle" font-size="15" font-weight="700" fill="${m}">${l}</text>`;
  });
  s += `<text x="270" y="114" text-anchor="middle" font-size="16" fill="#444">"30 2 * * *" = 02:30 every day</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Deployments', bai: '2.4' }, [
  { cover: true, t: 'Jobs and CronJobs', sub: 'Some work must finish and stop —<br>and Kubernetes counts “done” very differently from “running”.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write a <b>Job</b> for a one-off migration and a <b>CronJob</b> for nightly work</li>
<li><b>Predict</b> how many times a failure is retried — and what stops it</li>
<li>Choose which errors deserve a retry with <b>podFailurePolicy</b></li>
<li>Put the migration Job into the delivery chain <b>before</b> the rollout</li>
<li>Know what happens to <b>overlapping</b> and <b>missed</b> scheduled runs</li>
</ul>
${box('Key idea', 'A Job can run <b>more than once</b> and a CronJob fires only <b>approximately</b> once per time. The work inside must be <b>idempotent</b>.', 'lam')}` },

  { t: 'The cook on shift and the worker called for one task', to: true, body: `
${icards([
    ['user', 'Deployment = the cook on shift', 'Must always be there. One leaves ⇒ another is called.', B],
    ['gear', 'Job = the drain cleaner', 'Called for exactly one task. Leaving when done is <b>good news</b>.', O],
    ['clock', 'CronJob = the wall calendar', '“Call them at 02:30 every night.”', G],
  ], 3)}
${vsd(`<p style="margin:0">run → exit 0 → <b>restart</b> → exit 0 → restart … ⇒ <span class="do">CrashLoopBackOff</span></p><p class="nho" style="margin:6px 0 0">A Deployment’s Pod always has <code>restartPolicy: Always</code> — nothing is wrong, yet it looks broken.</p>`,
    `<p style="margin:0">run → exit 0 → <b>Completed</b> · COMPLETIONS <b>1/1</b></p><p class="nho" style="margin:6px 0 0">The finished Pod stays around, so you can still read its log.</p>`, '✗ A migration in a Deployment', '✓ The same migration in a Job')}
<p style="margin:0">In LabFlow: <b>Job</b> = migration, bulk thumbnails · <b>CronJob</b> = delete expired bookings nightly.</p>` },

  { t: 'Three nested layers — and three different goals', to: true, body: `
${flow([
    { t: 'CronJob', s: 'holds the schedule', mau: G },
    { t: 'Job', s: 'goal: enough successes', mau: O },
    { t: 'Pod', s: 'one attempt', mau: B },
    { t: 'Container', s: 'exit 0 = done, else error', mau: N },
  ], { h: 130, fs: 21 })}
${cmp(['Question', 'Deployment', 'Job', 'CronJob'], [
    ['Goal', 'Always N Pods', 'N successful runs', 'Create Jobs on a schedule'],
    ['Container exits 0', 'It is restarted', 'Counted as one completion', '(the Job decides)'],
    ['LabFlow example', 'API, web, worker', 'Migration, bulk thumbnails', 'Delete expired bookings nightly'],
  ], { kw: 230, fs: 21, hm: ['#404040', B, O, G] })}
${box('', 'Same shape as Deployment → ReplicaSet → Pod in lesson 2.1: each layer owns and creates the one below.', 'lam')}` },

  { t: 'Your first Job: a one-off migration', body: `
${yml(`apiVersion: batch/v1
kind: Job
metadata: { name: labflow-migrate-v2, namespace: labflow-dev }
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  ttlSecondsAfterFinished: 86400
  template:
    metadata: { labels: { app: labflow-migrate } }
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'ap dung 002_them_cot'; sleep 5; echo xong"]`, { sm: true, hl: [5, 6, 7, 11] })}
${icards([
    ['gear', 'restartPolicy', 'Only <code>Never</code> / <code>OnFailure</code> — must be written.', R],
    ['sync', 'backoffLimit', 'Failures forgiven. Default 6, here 3.', O],
    ['clock', 'activeDeadline…', 'All attempts together: at most 300 s.', B],
    ['trash', 'ttlSeconds…', 'Delete Job + Pods 1 day after it ends.', G],
  ], 4)}` },

  { t: 'Do not trust a generator’s defaults', body: `
${two(sh(`$ kubectl create job thu-job --image=busybox:1.36 \\
    --dry-run=client -o yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: thu-job
spec:
  template:
    metadata: {}
    spec:
      containers:
      - image: busybox:1.36
        name: thu-job
        resources: {}
      restartPolicy: Never`, { sm: true, hl: [15], title: 'real kubectl 1.34.1 · no cluster' }),
    sh(`$ kubectl create cronjob thu-cron --image=busybox:1.36 \\
    "--schedule=30 2 * * *" --dry-run=client -o yaml
apiVersion: batch/v1
kind: CronJob
…
      template:
        metadata: {}
        spec:
          containers:
          - image: busybox:1.36
            name: thu-cron
            resources: {}
          restartPolicy: OnFailure
  schedule: 30 2 * * *`, { sm: true, hl: [13], title: 'real kubectl 1.34.1 · no cluster' }))}
${two(box('Same tool, two defaults', '<code>create job</code> writes <b>Never</b>, <code>create cronjob</code> writes <b>OnFailure</b>. Read the generated YAML and choose on purpose.', 'do2'),
      box('Trap: copying the API’s labels', 'Label the migration Pod <code>app: labflow-api</code> and a Service may send it <b>user requests</b>. Give it its own label; never write a Job selector.', 'do2'))}` },

  { t: 'When a run fails: Never vs OnFailure', to: true, body: `
${cmp(['', 'restartPolicy: Never', 'restartPolicy: OnFailure'], [
    ['On a container failure', 'The Job creates a <b>new Pod</b>', 'The kubelet restarts the container in the <b>same Pod</b>'],
    ['backoffLimit counts', 'Failed Pods', 'Container restarts'],
    ['Logs of a failure', 'Each failed attempt keeps its own Pod', 'At the limit the Pod is terminated — logs hard to recover'],
  ], { kw: 260, fs: 21, hm: ['#404040', G, O] })}
${flow([
    { t: 'fail → wait 10 s', mau: O },
    { t: 'fail → wait 20 s', mau: O },
    { t: 'fail → wait 40 s', mau: O },
    { t: '… capped at 10 min', mau: R },
  ], { h: 110, fs: 21 })}
${box('For a migration choose Never', 'You need the log of the <b>first</b> failure. And do not confuse the Job’s backoff (cap 10 min) with the kubelet’s CrashLoopBackOff (cap 5 min).', 'xanh')}` },

  { t: 'Four failures, four endings', body: `
${gantt({
    t0: 0, t1: 300, ticks: [[0, '0 s'], [50, '50'], [100, '100'], [150, '150'], [200, '200'], [250, '250'], [300, '300 s']], rh: 74, fsL: 19, lw: 220, rw: 230,
    rows: [
      { l: 'Always fails', s: 'backoffLimit: 3', bars: [{ a: 0, b: 20, m: R }, { a: 30, b: 50, m: R }, { a: 70, b: 90, m: R }, { a: 130, b: 150, m: R }], marks: [{ x: 150, m: R, sym: '■', dx: 14 }], end: { t: 'BackoffLimitExceeded', s: 't = 150 s · 4 Pods', m: R } },
      { l: 'Fails, fails, succeeds', s: 'exit 1, 1, 0', bars: [{ a: 0, b: 20, m: R }, { a: 30, b: 50, m: R }, { a: 70, b: 90, m: G }], marks: [{ x: 90, m: G, sym: '✓', dx: 16 }], end: { t: 'Complete', s: 't = 90 s · 3 Pods', m: G } },
      { l: 'Always fails', s: 'backoffLimit: 6 (default)', bars: [{ a: 0, b: 20, m: R }, { a: 30, b: 50, m: R }, { a: 70, b: 90, m: R }, { a: 130, b: 150, m: R }, { a: 230, b: 250, m: R }], marks: [{ x: 300, m: R, sym: '■' }], end: { t: 'DeadlineExceeded', s: 't = 300 s · deadline cuts first', m: R } },
      { l: 'Hangs (table lock)', s: 'never exits', bars: [{ a: 0, b: 300, m: O, t: 'attempt 1 — running…', open: true }], marks: [{ x: 300, m: R, sym: '■' }], end: { t: 'DeadlineExceeded', s: 't = 300 s · running Pod killed', m: R } },
    ],
  })}
${two(box('', 'Each bar is one Pod (20 s assumed). Gaps grow <b>10 → 20 → 40 → 80 s</b>. backoffLimit 3 = at most <b>4</b> Pods.', 'lam'),
      box('', 'A hang never “fails”, so backoffLimit is useless — only <code>activeDeadlineSeconds</code> rescues you, and it <b>wins</b> over backoff.', 'do2'))}
<p class="cap" style="margin:0">Timings from <code>02-job-sim.mjs</code> on the lesson’s YAML files (simulation; output translated).</p>` },

  { t: 'Which errors deserve a retry: podFailurePolicy', body: two(
    yml(`spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  podFailurePolicy:
    rules:
      - action: FailJob
        onExitCodes:
          containerName: migrate
          operator: In
          values: [2]
      - action: Ignore
        onPodConditions:
          - type: DisruptionTarget`, { sm: true, hl: [6, 10, 11] }) +
    box('Result (simulation)', 'Exit code <b>2</b> at t = 20 s ⇒ the FailJob rule matches ⇒ Job <b>Failed at once</b>, no retry.', 'xanh'),
    layers([
      { t: 'Exit 2 ⇒ FailJob', s: 'broken SQL stays broken after 100 tries — stop now', i: 'x', mau: R },
      { t: 'Evicted ⇒ Ignore', s: 'node drained for maintenance: do not charge backoffLimit', i: 'server', mau: B },
      { t: 'Anything else', s: 'normal retries with backoff', i: 'sync', mau: O },
    ]) +
    box('Rules', 'Checked top to bottom, <b>first match wins</b>. Requires <code>restartPolicy: Never</code>; stable since 1.31. Your script defines its own exit codes.', 'lam') +
    box('Trap: the deadline deletes the log', 'Past <code>activeDeadlineSeconds</code> the running Pod is deleted — with its log. Ship logs out, or <code>kubectl logs -f job/…</code> while it runs.', 'do2'), 'r46') },

  { t: 'A Job can still run twice: idempotent migrations', body: `
${sql(`db.exec('BEGIN IMMEDIATE');            // take the write lock
for (const [name, sql] of list) {
  if (db.prepare('SELECT 1 FROM _migrations WHERE name = ?').get(name)) continue;
  db.exec(sql);
  db.prepare('INSERT INTO _migrations VALUES (?)').run(name);
}
db.exec('COMMIT');                     // ROLLBACK if anything failed`, { sm: true, lang: 'javascript' })}
${two(cmp(['Run (05-migrate.mjs, real node:sqlite)', 'Result', 'Exit'], [
      ['A · two processes at once', 'one applies 001 + 002, the other finds nothing left', '0'],
      ['B · run again', 'nothing left to apply', '0'],
      ['C · broken at 2nd statement', '<code>no such table</code> ⇒ ROLLBACK; booking still <code>id, room, note</code>', '<span class="do">1</span>'],
    ], { kw: 230, fs: 18, hm: ['#404040', G, R] }),
    icards([
      ['book', 'Check the logbook first', 'One holds the lock; the others wait, then find it done.', G],
      ['db', 'PostgreSQL is different', 'Plain <code>BEGIN</code> does not stop a 2nd process: add <code>pg_advisory_xact_lock(…)</code>.', R],
    ], 1), 'r64')}
<p class="cap" style="margin:0">Even with completions 1, parallelism 1 and Never, the Job docs warn the same program may sometimes start twice.</p>` },

  { t: 'The migration Job in the delivery chain', to: true, body: `
${flow([
    { t: 'Create Job', s: 'labflow-migrate-v2', mau: B },
    { t: 'Wait', s: 'Complete OR Failed', mau: O },
    { t: 'Complete', s: 'update Deployment, smoke-test', mau: G },
    { t: 'Failed', s: 'stop: old API keeps serving', mau: R },
  ], { h: 130, fs: 21 })}
${icards([
    ['warn', 'kubectl wait --for=condition=complete', 'If the Job fails, “complete” never comes: it sits until <code>--timeout</code>. Check <b>both</b> Complete and Failed.', R],
    ['lock', 'Template is immutable', 'Change the image of an existing Job ⇒ <code>field is immutable</code>. Same file again ⇒ nothing reruns. One Job <b>name per version</b>.', O],
    ['x', 'Not in initContainers', 'Runs on every Pod creation: 4 replicas = 4 runs, and a rollback runs the <b>old</b> command.', R],
    ['git', 'cuongthai.com, 03/07/2026', 'Two deploy processes raced; feed 500 as schema lagged the image. A Job orders one chain — not two chains side by side.', B],
  ], 2)}` },

  { t: 'Many similar tasks: completions and parallelism', body: `
${gantt({
    t0: 0, t1: 50, ticks: [[0, '0 s'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50 s']], rh: 64,
    rows: [
      { l: 'Worker slot 1', s: 'parallelism: 2', bars: [{ a: 0, b: 30, m: O, t: 'index 0 (30 s)' }, { a: 30, b: 40, m: B, t: 'idx 4' }, { a: 40, b: 50, m: B, t: 'idx 5' }] },
      { l: 'Worker slot 2', s: '', bars: [{ a: 0, b: 10, m: B, t: 'idx 1' }, { a: 10, b: 20, m: B, t: 'idx 2' }, { a: 20, b: 40, m: B, t: 'index 3' }] },
    ],
  })}
${two(yml(`spec:
  completions: 6
  parallelism: 2
  completionMode: Indexed
  backoffLimit: 4`, { sm: true }) + box('', 'Each Pod gets its batch number in <code>JOB_COMPLETION_INDEX</code>.', 'lam'),
    cmp(['parallelism', 'finished after'], [['1', '90 s'], ['2', '50 s'], ['3', '30 s'], ['6', '<span class="do">30 s</span> — no faster']], { fs: 20, hm: ['#404040', B] }) +
    box('Why 6 ≠ faster', 'Batch 0 takes 30 s and nobody can share it. Each Pod also opens DB connections: <code>parallelism: 50</code> can exhaust PostgreSQL.', 'do2'), 'r46')}` },

  { t: 'CronJob: a calendar that stamps out Jobs', body: two(
    yml(`kind: CronJob
metadata:
  name: labflow-cleanup
spec:
  schedule: "30 2 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 7200
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800`, { sm: true, hl: [5, 6, 7, 8] }) + box('History limits vs TTL', 'Keep the last 3 succeeded / 3 failed Jobs (defaults 3 and 1); older ones go <b>with their logs</b>. A TTL deletes by time — whichever comes first.', 'lam'),
    cronSvg() +
    sh(`  12-08 02:30 VN = 12-07 19:30 UTC  labflow-cleanup-29944530
  12-09 02:30 VN = 12-08 19:30 UTC  labflow-cleanup-29945970`, { sm: true, title: '04-cron-sim.mjs part A (labels translated)' }) +
    box('timeZone — always write it', 'Empty ⇒ the controller’s local time, not yours. <code>TZ=</code> / <code>CRON_TZ=</code> inside schedule is rejected. Name ≤ 52 characters (a suffix = minutes since 1970 is appended).', 'do2'), 'r46') },

  { t: 'The previous run is not finished: concurrencyPolicy', body: `
${gantt({
    t0: 0, t1: 30, ticks: [[0, '10:00'], [5, '10:05'], [10, '10:10'], [15, '10:15'], [20, '10:20'], [25, '10:25'], [30, '10:30']], rh: 40, lw: 200, fsL: 18,
    rows: [
      { g: 0, l: 'Allow', s: '(default)', bars: [{ a: 5, b: 17, m: B, t: 'run 10:05' }] },
      { g: 0, l: '', bars: [{ a: 10, b: 22, m: B, t: 'run 10:10' }] },
      { g: 0, l: '', bars: [{ a: 15, b: 27, m: B, t: 'run 10:15' }] },
      { g: 0, l: '', s: '3 running at 10:20', bars: [{ a: 20, b: 30, m: B, t: 'run 10:20', open: true }] },
      { g: 1, l: 'Forbid', bars: [{ a: 5, b: 17, m: G, t: 'run 10:05' }, { a: 17, b: 29, m: G, t: 'run 10:15 (late)' }] },
      { g: 1, l: '', s: 'held / lost runs', bars: [], marks: [{ x: 10, t: '10:10 lost', m: R }, { x: 15, t: 'held', m: O }, { x: 20, t: 'held', m: O }] },
      { g: 2, l: 'Replace', bars: [{ a: 5, b: 10, m: O, t: 'killed' }, { a: 10, b: 15, m: O, t: 'killed' }, { a: 15, b: 20, m: O, t: 'killed' }, { a: 20, b: 30, m: O, t: 'run 10:20', open: true }] },
    ],
  })}
${two(box('Read carefully', '<b>Allow:</b> Jobs pile up (3 running at 10:20). <b>Forbid:</b> not “skip” — at 10:17 it catches up the latest run (10:15); 10:10 is lost. <b>Replace:</b> no Job ever finishes.', 'lam'),
      box('Trap: Forbid without a deadline', 'A hung Job counts as “still running” ⇒ every later run silently not created, no red Pod. Set <code>activeDeadlineSeconds</code> and alert on <code>status.lastSuccessfulTime</code>.', 'do2'))}
<p class="cap" style="margin:0">04-cron-sim.mjs part B: schedule */5, each Job runs 12 min (assumed).</p>` },

  { t: 'Missed time: startingDeadlineSeconds and suspend', body: `
${cmp(['Situation (04-cron-sim.mjs)', 'What the controller does'], [
    ['Controller down 02:00–03:00, deadline 600 s', 'At 03:00: drops the 02:30 run — 30 min late (<b>MissSchedule</b>)'],
    ['Same, deadline 7200 s', 'At 03:00: creates the Job for the 02:30 run'],
    ['Every minute, down 3 h, no deadline', 'At 11:00: warning <b>TooManyMissedTimes</b> (180 missed) — still creates <b>one</b> Job, for 11:00'],
  ], { kw: 430, fs: 20, hm: ['#404040', B] })}
${icards([
    ['sync', 'No backfill', 'Many missed runs ⇒ only <b>one</b> Job, for the most recent. (Old articles say &gt;100 stops it for good — check your version.)', B],
    ['clock', 'Deadline ≥ 10 s', 'The controller checks every 10 s — a smaller deadline may never fire.', O],
    ['door', 'suspend: true', 'Pauses the schedule. Resume with no deadline ⇒ <b>one catch-up Job at once</b> — careful with email CronJobs.', R],
  ], 3)}
${box('“Approximately once”', 'A CronJob may create a Job twice or not at all. “Delete bookings expired before X” is harmless twice; “add a 50,000 dong late fee” is not.', 'do2')}` },

  { t: 'Who does what — and the Job that never ends', body: two(
    cmp(['Component', 'Its part in a Job / CronJob'], [
      ['API server + etcd', 'Stores the CronJob; rejects <code>Always</code> or a Job template edit'],
      ['CronJob controller', 'At the time, creates a <b>Job object</b> — runs no container'],
      ['Job controller', 'Creates Pods, counts successes and failures, holds the backoff'],
      ['scheduler', 'Full cluster ⇒ Pod <b>Pending</b> while the deadline keeps counting'],
      ['kubelet', 'Pulls, runs, reports the exit code; OnFailure restarts in place'],
    ], { kw: 190, fs: 18, hm: ['#404040', B] }),
    yml(`spec:
  restartPolicy: Never
  initContainers:
    - name: log-shipper
      image: busybox:1.36
      restartPolicy: Always      # makes it a sidecar
      command: ["sh", "-c", "sleep infinity"]
  containers:
    - name: migrate
      image: busybox:1.36
      command: ["sh", "-c", "echo xong"]`, { sm: true, hl: [6] }) +
    box('Why it hangs', 'A Pod finishes only when <b>every</b> container in <code>containers</code> has stopped. A log shipper there keeps the Job Running forever. As a <b>native sidecar</b> (stable 1.33) the kubelet stops it.', 'do2') +
    box('With the sidecar', '<code>migrate</code> exits 0 ⇒ the kubelet stops <code>log-shipper</code> ⇒ Pod Succeeded ⇒ Job Complete.', 'xanh'), 'r46') },

  { t: 'One VPS vs a cluster — and the attacker’s view', to: true, body: `
${cmp(['Work', 'One VPS + Compose (cuongthai.com)', 'On a cluster'], [
    ['Migration', 'One command in the deploy script; it stops on failure', 'Job + waiting step in the pipeline'],
    ['App’s periodic work', 'crontab / timer; machine off = schedule off', 'CronJob; a dead node does not stop later runs'],
    ['Cleaning server disks', 'Cron removing old Docker images', '<span class="do">Do not</span> make it a CronJob — kubelet GC does it'],
  ], { kw: 230, fs: 19, hm: ['#404040', O, B] })}
${two(box('Do not build a cluster to schedule things', 'A CronJob runs inside a Pod, not “on the server”: wiping a node’s disk needs a dangerous hostPath and only hits one node.', 'xanh'),
      box('MITRE ATT&amp;CK T1053.007', 'Delete a crypto-miner Pod and a CronJob grows it back. Creating a Job = mounting the namespace’s Secrets. Only the pipeline creates Jobs in prod; review <code>kubectl get cronjobs -A</code>.', 'do2'))}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Job vs Deployment?', 'Deployment keeps N Pods forever; a Job runs until enough successes, then stops. Not “a Deployment with 1 replica”.'],
    ['Fresher', 'Never vs OnFailure?', 'Never: new Pod per attempt, logs kept. OnFailure: restart in the same Pod. Never + backoffLimit 3 ⇒ at most <b>4</b> Pods.'],
    ['1–2 yrs', 'Last night’s CronJob did not run?', 'suspend, timeZone, events, a hung Job under Forbid, startingDeadlineSeconds, a Pending Pod.'],
    ['3+ yrs', 'Migrations with no downtime?', 'Expand then contract; separate idempotent, locked, time-bounded Job; pipeline waits for Complete before the rollout.'],
  ], { kw: 130, fs: 22, hm: ['#404040', O, G] }) + box('Common mistakes', 'Thinking Always is allowed for a Job · reading Pod logs when no Pod exists · a migration in every replica’s initContainer.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Work that must end ⇒ a <b>Job</b>; restartPolicy is <b>Never</b> or <b>OnFailure</b></li>
<li><b>backoffLimit</b> bounds failures; <b>activeDeadlineSeconds</b> bounds total time and wins</li>
<li>One migration Job <b>per version</b>; the pipeline waits for Complete <b>or</b> Failed</li>
<li><b>completions</b> = successes needed, <b>parallelism</b> = Pods at once</li>
<li>A CronJob states <b>timeZone</b>, <b>concurrencyPolicy</b>, <b>startingDeadlineSeconds</b> and a Job deadline</li>
<li>Jobs and CronJobs can run more than once ⇒ <b>idempotent</b> work</li>
</ul>
${box('Next', '<b>2.5 — Lab 2</b>: a release that knows when to stop · then <b>Chapter 3 — Services and networking</b>.', 'lam')}` },
]);
