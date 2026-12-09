/**
 * k8s-02-2 — Kubernetes · Chapter 2 · Lesson 2.2 "Rolling updates and rollbacks" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s02-deployments.mjs › k8s-2-2-rollout.
 * Output thật chép từ bài: danh sách manifest + `kubectl set image --local` (01-manifest.mjs, kubectl client chạy thật, không cụm).
 * Các bảng/biểu đồ (surge, từng bước rollout, 5 cấu hình, bản hỏng, revision, thử HTTP thật 127.0.0.1) = số liệu đọc từ output
 * 02/03/04/05/06-*.mjs (chương trình in tiếng Việt ⇒ slide vẽ lại bằng bảng/hình tiếng Anh, KHÔNG đổi con số).
 * Lệnh trên cụm kind: bài KHÔNG chạy ⇒ terminal ghi "reference", không kèm output.
 */
import { lamDeck, yml, sql, sh, two, box, vsd, c, ic, icards, cmp, layers, steps, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-02-2', code: 'K8S 2.2', title: 'Rolling updates and rollbacks', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', LG = '#9fd0b2';

/* 03-rollout-sim.mjs, replicas=4 maxSurge=1 maxUnavailable=0 minReadySeconds=10: [t, cũ(sẵn sàng), mới, mới Ready, mới sẵn sàng]. */
const STEP = [[0, 4, 1, 0, 0], [5, 4, 1, 1, 0], [15, 3, 2, 1, 1], [20, 3, 2, 2, 1], [30, 2, 3, 2, 2], [35, 2, 3, 3, 2], [45, 1, 4, 3, 3], [50, 1, 4, 4, 3], [60, 0, 4, 4, 4]];
const stepChart = () => {
  const W = 1110, H = 330, x0 = 70, y0 = 270, u = 46, bw = 78, gap = (W - x0 - 20 - STEP.length * bw) / (STEP.length - 1);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  for (const [k, lab, m] of [[4, 'replicas = 4', G], [5, 'replicas + maxSurge = 5', R]]) {
    s += `<line x1="${x0 - 10}" y1="${y0 - k * u}" x2="${W - 10}" y2="${y0 - k * u}" stroke="${m}" stroke-width="2" stroke-dasharray="7 5"/>`;
    s += `<text x="${x0 - 14}" y="${y0 - k * u + 6}" text-anchor="end" font-size="17" font-weight="700" fill="${m}">${k}</text>`;
  }
  s += `<text x="${W - 12}" y="${y0 - 5 * u - 8}" text-anchor="end" font-size="15" font-weight="700" fill="${R}">replicas + maxSurge = 5</text>`;
  s += `<line x1="${x0 - 10}" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  STEP.forEach(([t, old, nw, rdy, av], i) => {
    const x = x0 + i * (bw + gap);
    const seg = [[old, B + '', B, ''], [av, G, G, ''], [rdy - av, LG, G, '6 4'], [nw - rdy, '#eeeeee', '#999', '6 4']];
    let y = y0;
    for (const [n, f, st, d] of seg) {
      if (!n) continue;
      const h = n * u;
      s += `<rect x="${x}" y="${y - h + 1}" width="${bw}" height="${h - 2}" rx="5" fill="${f}" stroke="${st}" stroke-width="2" ${d ? `stroke-dasharray="${d}"` : ''}/>`;
      if (f === B || f === G) s += `<text x="${x + bw / 2}" y="${y - h / 2 + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${n}</text>`;
      y -= h;
    }
    s += `<text x="${x + bw / 2}" y="${y0 + 26}" text-anchor="middle" font-size="18" font-weight="700" fill="#333">${t}s</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 50}" text-anchor="middle" font-size="15" fill="#555">answer: ${old + rdy}</text>`;
  });
  return s + '</svg>';
};

/* 06-http-zero-downtime.mjs (một lần chạy thật trên 127.0.0.1). */
const httpBars = () => {
  const W = 546, H = 236, x0 = 10, k = (W - 20) / 152;
  const rows = [['No readiness wait', 48, 6, 17, 25], ['Wait for /readyz = 200', 152, 71, 81, 0]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([lab, tot, v1, v2, err], i) => {
    const y = 2 + i * 118;
    s += `<text x="${x0}" y="${y + 18}" font-size="19" font-weight="800" fill="${err ? R : G}">${lab} — ${tot} requests, ${err} errors</text>`;
    let x = x0;
    for (const [n, m, t] of [[v1, B, 'v1'], [v2, G, 'v2'], [err, R, 'errors']]) {
      if (!n) continue;
      const w = n * k;
      s += `<rect x="${x}" y="${y + 30}" width="${w}" height="44" rx="5" fill="${m}"/>`;
      s += `<text x="${x + w / 2}" y="${y + 59}" text-anchor="middle" font-size="${w > 60 ? 18 : 15}" font-weight="800" fill="#fff">${n}</text>`;
      s += `<text x="${x + w / 2}" y="${y + 94}" text-anchor="middle" font-size="15" font-weight="700" fill="${m}">${t}</text>`;
      x += w;
    }
  });
  return s + '</svg>';
};

/* 04-bad-release-sim.mjs: số Pod "trả lời được" theo thời gian (trục t gãy giữa 25 s và 115 s). */
const badChart = () => {
  const W = 680, H = 330, x0 = 52, xA = 470, xB = W - 20, y0 = 290, u = 48;
  const X = (t) => (t <= 25 ? x0 + (t / 25) * (xA - x0) : xA + 30 + ((t - 115) / 15) * (xB - xA - 30));
  const Y = (v) => y0 - v * u;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  for (let v = 0; v <= 5; v++) s += `<line x1="${x0}" y1="${Y(v)}" x2="${xB}" y2="${Y(v)}" stroke="#eee" stroke-width="1.5"/><text x="${x0 - 10}" y="${Y(v) + 6}" text-anchor="end" font-size="16" fill="#666">${v}</text>`;
  s += `<line x1="${x0}" y1="${y0}" x2="${xB}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  s += `<text x="${xA + 15}" y="${y0 + 6}" text-anchor="middle" font-size="20" fill="#999">//</text>`;
  for (const t of [0, 4, 16, 19]) s += `<text x="${X(t)}" y="${y0 + 26}" text-anchor="middle" font-size="16" fill="#555">${t}s</text>`;
  s += `<text x="${X(122)}" y="${y0 + 26}" text-anchor="middle" font-size="16" fill="#555">122–125s</text>`;
  const line = (pts, m, w, d = '') => `<polyline points="${pts.map(([t, v]) => `${X(t).toFixed(1)},${Y(v)}`).join(' ')}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linejoin="round" ${d ? `stroke-dasharray="${d}"` : ''}/>`;
  s += line([[0, 4], [1, 5], [16, 5], [16, 4], [122, 4]], G, 4);
  s += line([[0, 4], [4, 4], [16, 4], [16, 3], [17, 3], [17, 2], [18, 2], [18, 1], [19, 1], [19, 0], [25, 0]], R, 4);
  s += line([[0, 4], [125, 4]], '#555', 2.5, '4 9');
  s += `<circle cx="${X(4)}" cy="${Y(4)}" r="7" fill="${R}"/><text x="${X(4) - 2}" y="${Y(4) + 30}" font-size="16" font-weight="700" fill="${R}">rollout says</text><text x="${X(4) - 2}" y="${Y(4) + 50}" font-size="16" font-weight="700" fill="${R}">DONE at 4s</text>`;
  s += `<text x="${X(122) - 4}" y="${Y(4) - 14}" text-anchor="middle" font-size="14" font-weight="700" fill="#555">deadline exceeded</text>`;
  s += `<text x="${x0 + 6}" y="22" font-size="16" fill="#555">Pods able to answer</text>`;
  return s + '</svg>';
};

/* 05-history-sim.mjs: danh sách revision sau từng lệnh. */
const history = () => {
  const V = { v1: [B, 'v1 · nginx:1.27'], v2: [G, 'v2 · nginx:1.28'], v3: [R, 'v3 · bad tag'] };
  const cols = [['after apply ×3 + scale', [[1, 'v1'], [2, 'v2'], [3, 'v3', 1]]], ['rollout undo', [[1, 'v1'], [3, 'v3'], [4, 'v2', 1]]],
    ['undo (again)', [[1, 'v1'], [4, 'v2'], [5, 'v3', 1]]], ['undo --to-revision=1', [[4, 'v2'], [5, 'v3'], [6, 'v1', 1]]],
    ['rollout restart', [[4, 'v2'], [5, 'v3'], [6, 'v1'], [7, 'v1', 1]]]];
  const W = 1110, H = 300, cw = 206, gap = (W - 5 * cw) / 4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  cols.forEach(([h, revs], i) => {
    const x = i * (cw + gap);
    s += `<text x="${x + cw / 2}" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#333">${h}</text>`;
    revs.forEach(([n, v, cur], k) => {
      const y = 36 + k * 64, [m, lab] = V[v];
      s += `<rect x="${x}" y="${y}" width="${cw}" height="54" rx="10" fill="${cur ? m : m + '14'}" stroke="${m}" stroke-width="${cur ? 3 : 2}"/>`;
      s += `<text x="${x + 12}" y="${y + 34}" font-size="22" font-weight="800" fill="${cur ? '#fff' : m}">${n}</text>`;
      s += `<text x="${x + 44}" y="${y + 33}" font-size="16" font-weight="700" fill="${cur ? '#fff' : m}">${lab}</text>`;
      if (cur) s += `<text x="${x + cw - 8}" y="${y + 33}" text-anchor="end" font-size="15" font-weight="800" fill="#fff">◀</text>`;
    });
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Deployments', bai: '2.2' }, [
  { cover: true, t: 'Rolling updates<br>and rollbacks', sub: 'Replace Pods a few at a time —<br>and keep the way back open.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>What <b>really</b> triggers a rollout — and what does not</li>
<li>Turn <b>maxSurge / maxUnavailable</b> into exact Pod counts (with the rounding rules)</li>
<li>Watch one update <b>step by step</b>: Running → Ready → available</li>
<li>Why a broken release <b>stalls</b> instead of reverting, and how <b>minReadySeconds</b> saves you</li>
<li>Roll back with <b>history / undo</b> — and why revision numbers jump</li>
</ul>
${box('Key idea', 'A Deployment moves two jobs into the cluster: <b>replacing Pods gradually</b> and <b>halting</b> when the new version does not come up. The smoke test stays your job.', 'lam')}` },

  { t: 'Four kitchen teams, one new recipe', to: true, body: `
${vsd('<p style="margin:0;font-size:22px">Send all 4 teams home, bring in 4 new ones — customers wait. If the recipe fails, <b>nobody</b> is cooking.</p>',
    '<p style="margin:0;font-size:22px">Call in <b>1 extra</b> new team, wait until it can really cook, send 1 old team home, repeat. If it fails, stop — 4 old teams still serve.</p>', '✗ The reckless way (Recreate)', '✓ The smart way (RollingUpdate)')}
${icards([
    ['rocket', 'maxSurge', 'Pods allowed <b>above</b> replicas during the update', G],
    ['warn', 'maxUnavailable', 'Pods allowed <b>missing</b> below replicas', R],
    ['check', 'available', 'Stayed Ready for at least <code>minReadySeconds</code>', B],
    ['tag', 'revision', 'Each distinct Pod template = one ReplicaSet with a number', O],
  ], 4)}
${box('cuongthai.com today', 'A hand-run script: pull the image, recreate the container, smoke-test a few routes. No gradual swap, no automatic halt.', '')}` },

  { t: 'What actually triggers a rollout?', body: `
${sh(`$ node chay/k8s-2-2-rollout/01-manifest.mjs
labflow-ns.yaml            Namespace/labflow-dev
labflow-api-v1.yaml        Deployment/labflow-api  image=nginx:1.27
labflow-api-v2.yaml        Deployment/labflow-api  image=nginx:1.28
labflow-api-v3-hong.yaml   Deployment/labflow-api  image=nginx:1.28-khong-ton-tai

$ kubectl set image -f labflow-api-v1.yaml api=nginx:1.28 --local -o yaml   # image line only
      - image: nginx:1.28`, { title: 'real output · kubectl client --local, no cluster (Vietnamese verdict lines shown below in English)' })}
${cmp(['Change', 'spec.template changed?', 'Result'], [
    ['v1 → v2 (image nginx:1.27 → 1.28)', '<span class="xanh">YES</span>', 'one rollout, a new revision'],
    ['only <code>replicas</code> 4 → 6', '<span class="do">NO</span>', 'scaling only — no rollout, no new revision'],
  ], { kw: 380, fs: 21, hm: ['#404040', B, G] })}
${box('Rule (official docs)', 'A rollout happens <b>if and only if</b> <code>spec.template</code> changes — image, an env var, a template label.', 'lam')}` },

  { t: 'labflow-api v2: what is new since 2.1', body: two(
    yml(`metadata:
  annotations:
    kubernetes.io/change-cause: "v2: nginx 1.28"
spec:
  replicas: 4
  revisionHistoryLimit: 10
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0`, { hl: [3, 7, 8, 12, 13] }),
    icards([
      ['gear', 'strategy', 'The replacement pace: +1 extra, 0 missing.', O],
      ['clock', 'Two clocks', '<code>minReadySeconds</code> (probation) and <code>progressDeadlineSeconds</code> (give up).', B],
      ['heart', 'readinessProbe', '<code>GET /</code> every 5 s on port <code>http</code> (80) — only success makes the Pod Ready.', G],
      ['file', 'change-cause', 'Text shown in <code>rollout history</code>. The old <code>--record</code> flag is deprecated.', N],
    ], 1)) },

  { t: 'Turning percentages into Pod counts', body: two(
    cmp(['replicas', 'surge', 'unavail.', 'max Pods', 'min serving'], [
      ['1', '1', '0', '2', '1'], ['2', '1', '0', '3', '2'], ['3', '<b>1</b>', '<b>0</b>', '4', '3'], ['4', '1', '1', '5', '3'], ['5', '2', '1', '7', '4'], ['10', '3', '2', '13', '8'],
    ], { fs: 20, kw: 90, hm: ['#404040', G, R, B, O] }) + `<p class="nho" style="margin:0">Defaults 25% / 25%, from <code>02-surge-math.mjs</code> (simulation of the controller’s rounding).</p>`,
    `<div style="font-size:24px"><b>25% of 3 = 0.75</b></div>
${steps(['<b>maxSurge rounds UP</b> → 1 (generous when adding)', '<b>maxUnavailable rounds DOWN</b> → 0 (strict about going missing)', 'So 3 replicas default to “add first, remove after”'])}
${box('Two special cases', 'surge=0 + 25% of 3 ⇒ both 0 ⇒ the controller raises unavailable to <b>1</b> (ResolveFenceposts). Both set to <b>0</b> explicitly ⇒ <span class="do">rejected</span>.', 'do2')}
${box('Trap', '<code>maxUnavailable: 0</code> only counts Pods Kubernetes <b>believes</b> are Ready. No readinessProbe ⇒ Ready as soon as it runs.', '')}`, 'r46') },

  { t: 'The controller’s loop, and a Pod’s three states', to: true, body: `
${flow([
    { t: '1 · Scale up new RS', s: 'while under replicas + surge', mau: G },
    { t: '2 · Wait for new Pods', s: 'Ready, then minReadySeconds', mau: B },
    { t: '3 · Scale down old RS', s: 'keep ≥ replicas − unavailable', mau: R },
    { t: '4 · Repeat', s: 'until all new + available', mau: O },
  ], { h: 120, fs: 21 })}
${two(layers([
      { t: 'Running', s: 'container runs, probe not passed — counted nowhere', i: 'cpu', mau: '#777777' },
      { t: 'Ready', s: 'probe passed, can answer — not yet available', i: 'heart', mau: G },
      { t: 'available', s: 'Ready for minReadySeconds (10 s) — now an old Pod may go', i: 'check', mau: B },
    ]),
    box('Copied from the real controller', 'The simulation reuses <code>NewRSNewReplicas</code> and <code>reconcileOldReplicaSets</code> (release-1.35). Sick old Pods are removed first; an old Pod is never deleted on the strength of a Pod that is merely <b>Ready</b>.', 'lam'), 'r64')}` },

  { t: 'One update, step by step (surge 1, unavailable 0)', body: `
${stepChart()}
${two(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;font-size:19px">
<span><b style="color:${B}">■</b> old Pods</span><span><b style="color:${G}">■</b> new, available</span><span><b style="color:${LG}">■</b> new, Ready only</span><span><b style="color:#bbb">■</b> new, not Ready</span></div>
<p class="nho" style="margin:4px 0 0">From <code>03-rollout-sim.mjs</code> (controller math from release-1.35; new Pods Ready after 5 s — assumptions, not measurements).</p>`,
      box('Read second 5', 'The new Pod is Ready (5 answer) but not available yet ⇒ no old Pod is touched. Only at second 15 does one old Pod go. Done at 60 s, never below 4 available.', 'xanh'), 'r46')}` },

  { t: 'Five configurations, same app', body: `
${cmp(['Configuration', 'Peak Pods', 'Lowest available', 'Done at', 'You gain', 'You pay'], [
    ['surge=1, unavailable=0', '5', '4', '60 s', 'Capacity never drops', 'Room for 1 extra Pod, slower'],
    ['surge=0, unavailable=1', '4', '3', '60 s', 'No extra resources', '1 Pod short the whole time'],
    ['default 25% / 25%', '5', '3', '30 s', 'Faster', 'Capacity dips by 1'],
    ['surge=100%, unavailable=0', '8', '4', '15 s', 'Fast, capacity never drops', 'Double resources, two versions at once'],
    ['strategy Recreate', '4', '<span class="do">0</span>', '15 s', 'Versions never run together', 'A dead gap'],
  ], { kw: 250, fs: 19, hm: ['#404040', B, G, O, G, R] })}
${two(box('Consequence', 'With RollingUpdate, <b>v1 and v2 both serve</b> during the update — APIs and schema must coexist.', 'lam'),
      box('When to Recreate', 'Two versions must never run together (e.g. one writer to a volume) — accept the interruption. % traffic shifting = canary / blue-green (2.3).', ''))}` },

  { t: 'Readiness is the real brake — a real HTTP test', body: sql(`for (let i = 0; i < 4; i++) {   // maxSurge=1, maxUnavailable=0
  const fresh = await startPod(port++, 'v2');
  if (useReadiness) {
    while (!(await fetch(fresh.url + '/readyz')).ok) await sleep(25);
  }
  endpoints.push(fresh);           // starts receiving traffic
  const old = endpoints.splice(endpoints.findIndex((p) => p !== fresh), 1)[0];
  await sleep(40);                 // let in-flight requests finish
  await stopPod(old);
}`, { lang: 'javascript', sm: true, hl: [3, 4] }) + two(httpBars(),
    box('Real servers, measured once', 'On 127.0.0.1, 300 ms warm-up (503 before). Same replacement order — <b>only the wait removes the errors</b>. In a cluster the Service does this (3.1).', 'xanh') +
    `<p class="nho" style="margin:0">macOS arm64, Node 26.8.1 · <code>06-http-zero-downtime.mjs</code> · your numbers will differ</p>`) },

  { t: 'A broken release stalls — it does not revert', body: two(
    badChart() + `<div style="display:flex;gap:18px;font-size:18px;flex-wrap:wrap"><span><b style="color:#555">┅</b> A: tag missing</span><span><b style="color:${R}">━</b> B, probation 0</span><span><b style="color:${G}">━</b> B, probation 30 s</span></div>`,
    `${box('Case A — lucky', 'Never Ready ⇒ no old Pod removed. Your <b>pipeline</b> must notice.', 'xanh')}
${box('Case B — scary', 'Dies after 15 s. Probation 0: “success” at 4 s, then <b>0/4</b>. Probation 30 s: 4 old Pods stay.', 'do2')}
${box('Deadline (default 600 s)', '<code>ProgressDeadlineExceeded</code>, status exits non-zero. <b>No auto-revert.</b>', 'lam')}`, 'r64') + `<p class="nho" style="margin:0">From <code>04-bad-release-sim.mjs</code> (ignores kubelet restarts; a flapping Pod can restart the deadline clock).</p>` },

  { t: 'History and rollback: numbers never go backwards', body: `
${history()}
${two(`<ul style="font-size:21px">
<li>Undo <b>reuses</b> the old ReplicaSet, which takes the <b>next</b> number</li>
<li>Undo twice ⇒ the <b>broken</b> version is back</li>
<li><code>--to-revision=2</code> after that: <span class="do">not found</span></li>
</ul>`, `<ul style="font-size:21px">
<li><code>rollout restart</code> = new revision, same image (timestamp annotation)</li>
<li>Undo restores the <b>Pod template only</b>: replicas stay at 6</li>
<li>ConfigMaps, Secrets, DB data do <b>not</b> move back</li>
</ul>`)}
<p class="nho" style="margin:0">From <code>05-history-sim.mjs</code>. Read <code>rollout history</code> and use <code>--to-revision</code> when it matters.</p>` },

  { t: 'Where you are in the cluster during a rollout', body: two(
    layers([
      { t: 'kubectl', s: 'sends a template; undo = an old one again', i: 'term', mau: N },
      { t: 'apiserver + etcd', s: 'stores RSs with revision numbers', i: 'db', mau: G },
      { t: 'Deployment ctrl', s: 'computes surge / unavailable', i: 'rocket', mau: B },
      { t: 'ReplicaSet ctrl', s: 'creates / deletes Pods to a count', i: 'layers', mau: O },
      { t: 'kube-scheduler', s: 'no room for surge ⇒ Pending, stall', i: 'target', mau: B },
      { t: 'kubelet', s: 'pulls, runs probe, reports Ready', i: 'server', mau: N },
      { t: 'Service', s: 'traffic only to Ready Pods (Ch 3)', i: 'net', mau: G },
    ]),
    icards([
      ['sync', 'Rollover', 'New version pushed mid-rollout ⇒ a ReplicaSet for the newest template; the half-done one counts as “old”.', O],
      ['clock', 'rollout pause', 'Change several things, then resume to roll out <b>once</b>. A paused Deployment cannot be rolled back.', B],
      ['sync', 'Undo is a rollout too', 'It follows maxSurge / maxUnavailable and <b>reuses</b> the old ReplicaSet.', G],
    ], 1), 'r64') },

  { t: 'Do it on your own kind cluster', body: two(
    sh(`$ kubectl apply -f labflow-ns.yaml
$ kubectl apply -f labflow-api-v1.yaml
$ kubectl get rs -n labflow-dev --watch   # 2nd window
$ kubectl apply -f labflow-api-v2.yaml
$ kubectl rollout status deployment/labflow-api -n labflow-dev
$ kubectl apply -f labflow-api-v3-hong.yaml
$ kubectl rollout status deployment/labflow-api -n labflow-dev
$ echo $?
$ kubectl describe deployment labflow-api -n labflow-dev
$ kubectl rollout undo deployment/labflow-api -n labflow-dev
$ kubectl rollout history deployment/labflow-api -n labflow-dev`, { sm: true, title: 'terminal — reference, not run in the lesson (needs kind)' }),
    box('v2 — expect', '<code>--watch</code>: new RS grows while old shrinks, never more than 5 desired; <b>READY 4/4</b>, image <code>nginx:1.28</code>; history has two change-cause lines.', 'xanh') +
    box('v3 — expect', 'One Pod in <b>ErrImagePull / ImagePullBackOff</b>, four old Pods still Running; after ~120 s <code>echo $?</code> is <b>non-zero</b>; describe: Progressing False, <code>ProgressDeadlineExceeded</code>.', 'do2') +
    box('After undo', 'Failing Pod gone, image back to nginx:1.28, revision 2 replaced by a new number.', 'lam'), 'r64') },

  { t: '“What if…?” and the undo trap', body: `
${icards([
    ['file', 'Edited a ConfigMap?', 'Template unchanged ⇒ no rollout. Use <code>rollout restart</code> or hashed names (4.4).', B],
    ['tag', 'Same tag, new image?', 'The <code>image:</code> string did not change ⇒ apply does nothing. Tag every build (commit hash).', O],
    ['cpu', 'No room for the surge Pod?', 'It stays Pending; with <code>maxUnavailable: 0</code> the rollout waits until the deadline.', R],
    ['layers', 'More Pods than replicas + surge?', 'Briefly, yes: Terminating Pods are not counted. Leave headroom (DB connections!).', G],
  ], 2)}
${vsd('<p style="margin:0;font-size:21px"><code>rollout undo</code> and call it done — Git still names the broken image; the next apply (you, a teammate, CI) brings it back.</p>',
      '<p style="margin:0;font-size:21px">Undo to stop the bleeding, then <b>git revert</b> the manifest at once. With GitOps (7.2) a rollback <b>is</b> a revert.</p>', '✗ Trap', '✓ Do')}` },

  { t: 'cuongthai.com incidents, and the attacker’s view', body: `
${cmp(['Incident', 'Would a rolling update help?'], [
    ['18/08/2026 — wrong Dockerfile, ~7 min of 502', '<span class="xanh">Yes</span> — readinessProbe + <code>maxUnavailable: 0</code>: the new Pod never becomes available, the old version keeps serving'],
    ['03/07/2026 — schema behind the new image (500)', '<span class="do">No</span> — migration order fixes that, not the rollout'],
    ['06/07/2026 — two deploys raced', '<span class="do">No</span> — the cluster rolls to whichever template arrived <b>last</b>; keep one deploy path'],
    ['02/07/2026 — stale build lacked a route', '<span class="do">No</span> — a probe on <code>/</code> stays green; keep the smoke test'],
  ], { kw: 420, fs: 19.5, hm: ['#404040', G] })}
${two(box('Attacker', 'Whoever can edit a Deployment can swap the running code. <code>change-cause</code> is free text, not an audit log; old revisions keep <b>vulnerable images</b> one undo away.', 'do2'),
      box('Limits of undo', 'Reddit “Pi-Day” 14/03/2023: a 1.23 → 1.24 upgrade broke a node label selector. <b>No rollout command reverts a cluster upgrade.</b>', ''))}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'maxSurge and maxUnavailable?', 'Extra Pods allowed / Pods allowed missing; both 25% by default; surge rounds up, unavailable down. Mistake: “25% of 3 allows 1 missing” (it is 0).'],
    ['Fresher', 'Zero-downtime deploy?', 'RollingUpdate, maxUnavailable 0, a real readinessProbe, graceful SIGTERM, two compatible versions. Mistake: “just use a Deployment”.'],
    ['1–2 yrs', 'A rollout is stuck. Now?', 'rollout status → new RS/Pods → describe events → logs; users hurt ⇒ undo first, then fix Git. It does <b>not</b> auto-revert.'],
    ['3+ yrs', 'When is rolling update wrong?', 'Versions cannot coexist, you need a small user share, or an instant switch ⇒ Recreate, canary, blue-green, feature flags.'],
  ], { kw: 110, fs: 23, hm: ['#404040', O, G] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Only a change to <b>spec.template</b> starts a rollout; replicas is just scaling</li>
<li><b>maxSurge</b> rounds up, <b>maxUnavailable</b> rounds down; never both 0</li>
<li>Old Pods go only when new ones are <b>available</b> — readiness + minReadySeconds are the brake</li>
<li>A bad release <b>stalls</b> at the deadline; Kubernetes never reverts by itself</li>
<li>Undo reuses an old ReplicaSet with a <b>new</b> number — then <b>git revert</b></li>
</ul>
${box('Next', '<b>2.3 — Blue-green and canary</b>: switching all at once, or shifting a small share of users first.', 'lam')}` },
]);
