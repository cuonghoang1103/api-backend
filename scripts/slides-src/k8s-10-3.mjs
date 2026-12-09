/**
 * k8s-10-3 — Kubernetes · Chapter 10 · Lesson 10.3 "Kubernetes interview questions" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s10-managed-kubernetes-and-the-interview.mjs › k8s-10-3-phong-van.
 * Output THẬT chép nguyên: 05-viet-nhanh (kubectl create … --dry-run=client -o yaml + base64 -d trên máy soạn, không cụm) —
 * phần Deployment chỉ trích (ghi "excerpt"), phần Secret + base64 nguyên văn. Mật khẩu "mat-khau-vi-du" là giá trị VÍ DỤ của bài.
 * Các chương trình 01-soat-manifest, 02-tinh-tai-cho, 03-boc-de, 04-cham là MÔ PHỎNG / in TIẾNG VIỆT (Tìm thấy N vấn đề = N problems
 * found, được thêm tối đa = may add at most, Đề thử = practice paper, Nhóm/Điểm/Ôn lại bài = group/score/revise…) ⇒ slide vẽ lại
 * thành bảng / hình tiếng Anh, đúng từng số, ghi "Vietnamese output translated". Lệnh cần cụm kind mà bài ghi "not run" ⇒
 * terminal "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, hub, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-10-3', code: 'K8S 10.3', title: 'Kubernetes interview questions', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const SIM = (t = '') => `<p class="cap" style="margin:0">Simulation — ${TR}${t}.</p>`;

/* Hộp + mũi tên nằm ngang, có nhãn "ai" phía trên (dùng cho đường đi của apply / request). */
const chain = (hops, id, opts = {}) => {
  const { W = 1110, H = 150, gap = 22, top = true } = opts;
  const n = hops.length, bw = (W - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK(id)}</defs>`;
  hops.forEach(([who, t, sub, m], i) => {
    const x = i * (bw + gap), y = top ? 40 : 4, bh = H - y - 4;
    if (top) s += `<rect x="${x + 8}" y="2" width="${bw - 16}" height="28" rx="14" fill="${m}"/><text x="${x + bw / 2}" y="21" text-anchor="middle" font-size="${Math.min(15, Math.floor((bw - 22) / (who.length * 0.56)))}" font-weight="700" fill="#fff">${who}</text>`;
    s += `<rect x="${x + 1}" y="${y}" width="${bw - 2}" height="${bh}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>`;
    s += `<text x="${x + bw / 2}" y="${y + bh / 2 - 6}" text-anchor="middle" font-size="${Math.min(18, Math.floor((bw - 16) / (t.length * 0.58)))}" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="${y + bh / 2 + 18}" text-anchor="middle" font-size="${Math.min(14.5, Math.floor((bw - 12) / (sub.length * 0.5)))}" fill="#444">${sub}</text>`;
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${y + bh / 2}" x2="${x + bw + gap - 2}" y2="${y + bh / 2}" stroke="${N}" stroke-width="2.6" marker-end="url(#${id})"/>`;
  });
  return s + '</svg>';
};

/* Ba kiểu Service lồng nhau: ClusterIP ⊂ NodePort ⊂ LoadBalancer. */
const svcTypes = () => {
  const W = 540, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="1" y="1" width="538" height="248" rx="16" fill="${G}0f" stroke="${G}" stroke-width="2.4"/><text x="16" y="28" font-size="18" font-weight="800" fill="${G}">LoadBalancer</text><text x="16" y="50" font-size="14.5" fill="#333">+ an external LB (cloud or installed component)</text>`;
  s += `<rect x="24" y="66" width="492" height="160" rx="14" fill="${O}10" stroke="${O}" stroke-width="2.4"/><text x="40" y="92" font-size="18" font-weight="800" fill="${N}">NodePort</text><text x="40" y="114" font-size="14.5" fill="#333">+ a port on every node (default 30000–32767)</text>`;
  s += `<rect x="48" y="130" width="444" height="80" rx="12" fill="${B}14" stroke="${B}" stroke-width="2.4"/><text x="64" y="160" font-size="18" font-weight="800" fill="${B}">ClusterIP (default)</text><text x="64" y="186" font-size="14.5" fill="#333">an address usable only inside the cluster</text>`;
  return s + '</svg>';
};

/* Service trỏ Pod bằng selector: đúng nhãn ⇒ có endpoint, sai ⇒ rỗng. */
const selDia = () => {
  const W = 540, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('q1', G)}</defs>`;
  const svc = (y, sel, m) => `<rect x="0" y="${y}" width="200" height="74" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/><text x="14" y="${y + 28}" font-size="17" font-weight="800" fill="${m}">Service thu-svc</text><text x="14" y="${y + 54}" font-family="Menlo,monospace" font-size="14" fill="#333">selector ${sel}</text>`;
  const pod = (y) => `<rect x="330" y="${y}" width="208" height="74" rx="12" fill="#fff" stroke="${B}" stroke-width="2.3"/>` + ic('pod', { x: 342, y: y + 20, s: 32, m: B }) + `<text x="384" y="${y + 30}" font-size="16" font-weight="800" fill="${B}">Pod · Running</text><text x="384" y="${y + 54}" font-family="Menlo,monospace" font-size="13" fill="#333">app=thu-svc</text>`;
  s += svc(10, 'app=thu-svc', G) + pod(10);
  s += `<line x1="202" y1="47" x2="326" y2="47" stroke="${G}" stroke-width="3" marker-end="url(#q1)"/><text x="264" y="38" text-anchor="middle" font-size="13.5" font-weight="700" fill="${G}">endpoint</text>`;
  s += svc(150, 'app=sai', R) + pod(150);
  s += `<line x1="202" y1="187" x2="320" y2="187" stroke="${R}" stroke-width="2.6" stroke-dasharray="6 5"/><text x="264" y="178" text-anchor="middle" font-size="13.5" font-weight="700" fill="${R}">no address</text>`;
  s += `<text x="270" y="244" text-anchor="middle" font-size="14.5" fill="#555">Pod stays Running — the Service just has no target</text>`;
  return s + '</svg>';
};

/* Back-off của CrashLoopBackOff: 10 → 300 s (đúng output 02). */
const backoff = () => {
  const W = 540, H = 200, v = [10, 20, 40, 80, 160, 300, 300, 300], x0 = 30, bw = 52, base = 160, k = 0.42;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="${x0 - 6}" y1="${base}" x2="${W}" y2="${base}" stroke="#999" stroke-width="1.5"/>`;
  v.forEach((d, i) => {
    const x = x0 + i * (bw + 10), h = d * k, m = d === 300 ? R : O;
    s += `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="4" fill="${m}"/><text x="${x + bw / 2}" y="${base - h - 6}" text-anchor="middle" font-size="15" font-weight="800" fill="${m}">${d}</text>`;
    s += `<text x="${x + bw / 2}" y="${base + 18}" text-anchor="middle" font-size="13" fill="#666">#${i + 1}</text>`;
  });
  s += `<text x="${W}" y="${H - 2}" text-anchor="end" font-size="14" fill="#555">delay before each restart (s) · doubles, cap 300 · resets after 10 min running well</text>`;
  return s + '</svg>';
};

/* Node chết: phát hiện → 300 s → Deployment thay / StatefulSet chờ. */
const nodeDies = () => {
  const W = 1110, H = 176;
  const bx = (x, y, w, h, m, t, sub) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + 14}" y="${y + 28}" font-size="17" font-weight="800" fill="${m}">${t}</text><text x="${x + 14}" y="${y + 52}" font-size="14.5" fill="#333">${sub}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('d1')}</defs>`;
  s += bx(0, 50, 250, 76, R, 'Detection', 'node not-ready / unreachable');
  s += bx(290, 50, 250, 76, O, 'Default 300 seconds', 'Pods evicted (node can’t confirm)');
  s += bx(590, 0, 520, 76, G, 'Deployment → replacement Pod', 'new name, on another node if there is room');
  s += bx(590, 100, 520, 76, P, 'StatefulSet → waits for confirmation', 'no Pod with the same name until the old one is really gone');
  s += `<line x1="252" y1="88" x2="286" y2="88" stroke="${N}" stroke-width="2.6" marker-end="url(#d1)"/>`;
  s += `<path d="M542,80 C565,80 565,38 586,38" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#d1)"/>`;
  s += `<path d="M542,96 C565,96 565,138 586,138" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#d1)"/>`;
  return s + '</svg>';
};

/* Chương trình 04: điểm tự chấm theo nhóm (đúng output, nhóm yếu nhất trên cùng). */
const scoreDia = () => {
  const W = 560, H = 312, x0 = 130, k = 34;
  const rows = [['security', 0, 6, '8.1, 8.2'], ['operations', 4, 9, '6.4, 7.2'], ['architecture', 3, 6, '0.2'], ['workloads', 6, 9, '2.2'], ['networking', 4, 6, '3.1'], ['storage', 2, 3, '-'], ['health', 6, 9, '6.3'], ['debugging', 4, 6, '-'], ['configuration', 5, 6, '-']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="14" font-size="14" font-weight="800" fill="#404040">group</text><text x="${x0}" y="14" font-size="14" font-weight="800" fill="#404040">score (of max)</text><text x="${W}" y="14" text-anchor="end" font-size="14" font-weight="800" fill="#404040">revise</text>`;
  rows.forEach(([g, got, max, rev], i) => {
    const y = 24 + i * 32, m = got / max < 0.5 ? R : got / max < 0.7 ? O : G;
    s += `<text x="${x0 - 10}" y="${y + 19}" text-anchor="end" font-size="15" font-weight="700" fill="#404040">${g}</text>`;
    s += `<rect x="${x0}" y="${y + 3}" width="${max * k}" height="22" rx="4" fill="#eee"/>`;
    if (got) s += `<rect x="${x0}" y="${y + 3}" width="${got * k}" height="22" rx="4" fill="${m}"/>`;
    s += `<text x="${x0 + max * k + 8}" y="${y + 20}" font-size="15" font-weight="800" fill="${m}">${got}/${max}</text>`;
    s += `<text x="${W}" y="${y + 20}" text-anchor="end" font-size="14.5" fill="#333">${rev}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 10 — Interviews', bai: '10.3' }, [
  { cover: true, t: 'Kubernetes<br>interview questions', sub: 'Interviewers score whether you can explain<br>a mechanism and check it — not definitions.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Answer with a <b>four-step frame</b>: answer, mechanism, check, limits</li>
<li>Know the <b>question map</b> and what each level is expected to say</li>
<li>Review a <b>flawed manifest</b> the way an interviewer hands it to you</li>
<li>Compute <b>rollout, HPA, back-off and QoS</b> in your head</li>
<li>Run a <b>mock interview</b> on your own and find your weak group</li>
</ul>
${box('A revision lesson', 'Each group links back to the lesson that taught it. Programs run without a cluster (Node 22.18+, <code>js-yaml@4</code>; 05 also needs kubectl and <code>base64</code>). Docker questions: Interview Prep 5.2; unclear questions: 8.4.', 'lam')}` },

  { t: 'A four-step answer frame', body: `
${chain([
    ['Step 1', 'One-line answer', 'directly, in your own words', B],
    ['Step 2', 'Mechanism', 'which component, in what order', O],
    ['Step 3', 'How to check', 'the command or YAML field', G],
    ['Step 4', 'Limits', 'when it does not help, trade-off', R],
  ], 'f1', { H: 130 })}
${two(cmp(['Step', '“What is a readiness probe for?”'], [
    ['1', 'Says whether a Pod can take traffic <b>yet</b>'],
    ['2', 'kubelet calls it periodically; on failure the Pod is not ready, the Service stops sending to it — <b>no restart</b>'],
    ['3', 'READY column + events in <code>kubectl describe pod</code>'],
    ['4', 'If every replica fails on one shared database, the Service has nowhere left to send'],
  ], { fs: 17, kw: 60, hm: ['#404040', B] }),
    box('Restaurant picture', '“What happens when a cook is absent?” — reciting “staff management is…” does not help. Say <b>who notices</b>, what they do, how you check, when it is not enough.', '') +
    box('Never invent experience', '“I run Docker Compose on one VPS; Kubernetes only on kind: deploying, rolling updates, breaking and debugging.” Two follow-ups expose an invented story.', 'do2'), 'r64')}` },

  { t: 'The question map and levels', body: `
${hub({ t: 'K8s interview', s: 'five groups', i: 'target' }, [
    { t: '1 · Architecture', s: 'path of apply, control plane, node · 0.2', i: 'layers', mau: B },
    { t: '2 · Workloads', s: 'Pod, Deployment, rollout, StatefulSet · ch 1, 2, 5', i: 'pod', mau: O },
    { t: '3 · Networking + config', s: 'Service, DNS, Ingress, ConfigMap, Secret · ch 3, 4', i: 'net', mau: G },
    { t: '4 · Health + scaling', s: 'probes, requests/limits, HPA, PDB · ch 6', i: 'heart', mau: N },
    { t: '5 · Security + debugging', s: 'RBAC, NetworkPolicy, Pending, CrashLoop · ch 8, 9', i: 'shield', mau: R },
  ], { h: 236, bw: 390, bh: 64, cw: 250, ch: 110 })}
${cmp(['Level', 'Usually expected', 'Question shape'], [
    ['Intern / fresher', 'correct concepts, can read a manifest', '“How does A differ from B?”'],
    ['1–2 years', 'can debug, knows the checking commands', '“You see this symptom, what do you do?”'],
    ['3+ years', 'trade-offs, safe change plans', '“How would you design it, and why?”'],
  ], { fs: 17, kw: 160, hm: ['#404040', B, O] })}
<p class="cap" style="margin:0">This split is for your own revision; it is not any company’s standard.</p>` },

  { t: '“What happens after kubectl apply?”', body: `
${chain([
    ['kubectl', 'Send the request', 'reads YAML → API server', O],
    ['API server', 'Check and store', 'authn, authz, admission → etcd', B],
    ['controllers', 'Create children', 'Deploy → RS → Pods', P],
    ['scheduler', 'Pick a node', 'filter, score, bind', G],
    ['kubelet', 'Run containers', 'runtime pulls, runs; probes', N],
    ['Service', 'Receive requests', 'ready Pods → EndpointSlice', R],
  ], 'a1', { H: 140, gap: 18 })}
${two(sh(`$ kubectl create deployment hoi-thi --image=nginx:1.27 --replicas=2
$ kubectl rollout status deployment/hoi-thi
$ kubectl get replicaset,pod -l app=hoi-thi -o wide
$ kubectl get events --sort-by=.metadata.creationTimestamp`, { title: 'reference — kind, not run in the lesson', sm: true }) +
    `<p class="cap" style="margin:0">You should see one ReplicaSet <b>hoi-thi-…</b>, two Pods Running 1/1 with a NODE, events <b>Scheduled, Pulling/Pulled, Created, Started</b>. Done when you can name the component behind each event.</p>`,
    box('Follow-up: API server down — is the website down?', 'Running containers keep running, but nothing can be created, changed, scheduled or replaced. <b>Mistake:</b> “kubectl tells the node to run the container” — kubectl talks <b>only</b> to the API server (0.2).', 'do2'), 'r64')}` },

  { t: 'Workloads: Pod, Deployment, rollout', body: two(
    `<svg viewBox="0 0 400 300" width="400" height="300" font-family="Arial" style="flex:none"><defs>${MK('w1')}</defs>
<rect x="0" y="0" width="400" height="64" rx="12" fill="${B}" /><text x="200" y="28" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Deployment</text><text x="200" y="50" text-anchor="middle" font-size="14" fill="#e8f0f8">rolls out / rolls back ReplicaSets</text>
<line x1="200" y1="66" x2="200" y2="98" stroke="${N}" stroke-width="2.6" marker-end="url(#w1)"/>
<rect x="40" y="102" width="320" height="60" rx="12" fill="${O}14" stroke="${O}" stroke-width="2.3"/><text x="200" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">ReplicaSet</text><text x="200" y="150" text-anchor="middle" font-size="14" fill="#333">keeps the right number of Pods</text>
${[0, 1, 2].map((i) => `<line x1="200" y1="164" x2="${70 + i * 130}" y2="196" stroke="${N}" stroke-width="2.4" marker-end="url(#w1)"/><rect x="${10 + i * 130}" y="200" width="120" height="58" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="2"/>${ic('pod', { x: 20 + i * 130, y: 216, s: 26, m: G })}<text x="${52 + i * 130}" y="235" font-size="16" font-weight="700" fill="${G}">Pod</text>`).join('')}
<text x="200" y="290" text-anchor="middle" font-size="14.5" fill="#555">Pod = one kitchen team sharing a network</text></svg>` +
    box('Common mistake', 'Using a <b>Deployment</b> for a one-off task — it is run again forever. A migration is a <b>Job</b>.', 'do2'),
    cmp(['Question (level)', 'Answer points · common mistake'], [
      ['Pod vs RS vs Deployment? (intern)', 'Delete a Pod ⇒ RS creates a <b>new</b> one, new name + IP. Not “restarts that Pod” (2.1)'],
      ['Deploy with no downtime? (fresher)', '≥ 2 replicas, readiness, SIGTERM handling, schema compatible with both; preStop because endpoint removal runs <b>in parallel</b> with SIGTERM (6.4)'],
      ['Rollout stuck? (1–2 yrs)', 'status, describe, logs; after progressDeadlineSeconds <b>600 s</b> “not progressing” — <b>no auto rollback</b>; rollback ≠ data (2.2)'],
      ['Deployment vs StatefulSet?', 'stable name, order, own PVC — replication is PostgreSQL’s / an operator’s job (5.2)'],
      ['DaemonSet, Job, CronJob?', 'one per node · run to completion · on a schedule — a CronJob may create <b>two Jobs or none</b>: make work repeatable (2.4)'],
    ], { fs: 17.5, kw: 200, hm: ['#404040', O] }), 'r37') },

  { t: 'Networking: Service, Ingress, Service types', body: `
${chain([
    ['client', 'Browser', 'calls the domain', O],
    ['routing', 'Ingress controller', 'host/path; TLS usually ends here', B],
    ['target group', 'Service', 'selector picks the Pods', G],
    ['handles it', 'Ready Pod', 'receives on targetPort', P],
  ], 'n1', { H: 126 })}
${two(svcTypes() + `<p class="cap" style="margin:0">On kind, EXTERNAL-IP stays <code>&lt;pending&gt;</code>: nothing provides a load balancer. Ingress is <b>not</b> a 4th type.</p>`,
    box('Pods Running but the Service call fails? Go in order', 'Pods <b>READY</b> → Service has <b>endpoints</b> → selector matches labels → <b>targetPort</b> right → app listens on 0.0.0.0 → DNS and NetworkPolicy. <b>Mistake:</b> restarting Pods before looking at endpoints.', 'lam') +
    box('Do not over-claim', 'Many Ingress controllers send straight to Pod IPs from the EndpointSlice — packets do not always pass “through” the Service IP. Ingress NGINX unmaintained after March 2026 (3.4).', ''), '')}` },

  { t: 'Hands-on: a Service with no target', body: two(
    sh(`$ kubectl create deployment thu-svc --image=nginx:1.27
$ kubectl expose deployment thu-svc --port=80
$ kubectl get pods -l app=thu-svc --show-labels
$ kubectl describe service thu-svc
$ kubectl get endpointslices \\
    -l kubernetes.io/service-name=thu-svc
$ kubectl set selector service thu-svc app=sai
$ kubectl get endpointslices \\
    -l kubernetes.io/service-name=thu-svc
$ kubectl set selector service thu-svc app=thu-svc`, { title: 'reference — kind, not run in the lesson', sm: true }) +
    cmp(['Step', 'You should see'], [
      ['Pod READY', 'Selector matches <code>app=thu-svc</code>; EndpointSlice lists the Pod address'],
      ['selector app=sai', 'the address list is <b>empty</b>'],
      ['changed back', 'the address returns'],
    ], { fs: 16, kw: 140, hm: ['#404040', G] }),
    selDia() +
    box('Done when', 'You can explain why the Pod stays <b>Running</b> while the Service has no target. Clean up: <code>kubectl delete deployment,service thu-svc</code>.', 'xanh'), '') },

  { t: 'Configuration: is a Secret encrypted?', body: `
${sh(`$ kubectl create secret generic labflow-db --from-literal=password=mat-khau-vi-du --dry-run=client -o yaml
apiVersion: v1
data:
  password: bWF0…HU=
kind: Secret
metadata:
  name: labflow-db

$ base64 -d
mat-khau-vi-du`, { title: 'terminal — real output of 05-viet-nhanh.mjs (kubectl client, no cluster) · example password only', sm: true, hl: [4, 10] })}
${icards([
    ['key', 'base64 is not encryption', 'Anyone can reverse it. Stored <b>unencrypted in etcd</b> by default; encryption at rest must be configured; tighten read access.', R],
    ['pod', 'No “get secrets” ≠ safe', 'Whoever can <b>create Pods</b> in the namespace can mount that Secret into their own Pod.', O],
    ['file', 'Edited a ConfigMap, app unchanged?', 'Env vars are read at start; mounted files update later (not with subPath) but the app must reread ⇒ <code>rollout restart</code> or a new name (4.1).', B],
  ], 3)}
<p class="cap" style="margin:0">Same program, first block: <code>kubectl create deployment api --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml</code> prints a full Deployment skeleton — the fastest way to write a manifest on the spot.</p>` },

  { t: 'Health and scaling', body: two(
    cmp(['Probe', 'kubelet asks', 'On failure'], [
      ['startup', '“Finished starting?”', 'past the threshold: restart; until it passes the other two do not run'],
      ['readiness', '“Can you take customers?”', 'removed from request targets, <b>no restart</b>'],
      ['liveness', '“Can you still work?”', 'the kubelet <b>restarts</b> the container'],
    ], { fs: 16, kw: 100, hm: ['#404040', B, O] }) +
    `<p class="cap" style="margin:0">Defaults: periodSeconds 10 · timeoutSeconds 1 · failureThreshold 3.</p>` +
    box('Wrong: “liveness should check the DB”', 'DB slow ⇒ every Pod restarts together — and the DB gets no better.', 'do2'),
    icards([
      ['cpu', 'requests vs limits', '<b>requests</b> = reserved share the scheduler uses; <b>limits</b> = ceiling. Memory over limit ⇒ killed (OOMKilled, 137); CPU over limit ⇒ <b>throttled</b>.', B],
      ['chart', 'HPA: 4 Pods, CPU 90%, target 60%?', 'ceil(4 × 90 / 60) = <b>6</b>; within ~10% nothing changes. Utilization = usage ÷ <b>requests.cpu</b> (200m request, 180m used = 90%). No request ⇒ no HPA. Needs metrics-server.', G],
    ], 1), 'r46') },

  { t: 'Program 02: compute it on the spot', body: two(
    yml(`rollout: { replicas: 10, maxSurge: "25%", maxUnavailable: "25%" }
hpa: { current: 4, metric: 90, target: 60, min: 2, max: 10 }
crashLoop: { restarts: 8 }
qos:
  - name: chi-co-limits
    resources: { limits: { cpu: 500m, memory: 256Mi } }
  - name: chi-co-requests
    resources: { requests: { cpu: 100m, memory: 128Mi } }
  - name: khong-khai-gi
    resources: {}`, { sm: true }) + `<p class="cap" style="margin:0">tinh.yaml</p>` +
    cmp(['Block', 'Result'], [
      ['rollout', 'surge 2.5 ⇒ <b>3</b> (round UP) ⇒ at most <b>13</b> Pods · unavailable 2.5 ⇒ <b>2</b> (round DOWN) ⇒ at least <b>8</b> ready'],
      ['HPA', 'ratio 1.50 ⇒ wants 6, after min/max clamp: <b>6</b> · metric 63 ⇒ within tolerance, stays 4'],
      ['QoS', 'only limits: <b>Guaranteed</b> (requests default to limits) · only requests: <b>Burstable</b> · nothing: <b>BestEffort</b>'],
    ], { fs: 15.5, kw: 80, hm: ['#404040', B] }),
    backoff() + SIM(' (02-tinh-tai-cho.mjs)') +
    box('Formulas only', 'The program does not simulate metrics-server, the scale-down stabilisation window or unready Pods. Revise 6.3.', 'lam'), 'r64') },

  { t: '“Please review this manifest”', body: two(
    yml(`- name: api
  image: ghcr.io/example/labflow-api
  ports:
    - { name: http, containerPort: 3000 }
  env:
    - { name: DB_PASSWORD, value: "mat-khau-vi-du" }
  resources:
    limits: { memory: 256Mi }
  readinessProbe:
    httpGet: { path: /readyz, port: http }
  livenessProbe:
    httpGet: { path: /readyz, port: http }
# Service:  selector: { app: labflow }
#           ports: - { port: 80, targetPort: web }`, { sm: true, hl: [2, 6, 8, 12, 13, 14] }).replace('<pre class="vs sm">', '<pre class="vs sm" style="font-size:12.5px">') +
    `<p class="cap" style="margin:0">Excerpt of de-bai.yaml (Deployment labflow-api 3 replicas, label app: labflow-api · Service · HPA CPU 60%). Find the problems yourself first.</p>`,
    cmp(['Program 01 finds 6 problems', 'Fix in da-sua.yaml'], [
      ['1 · Service selects no Pod (selector ≠ labels) ⇒ no endpoint', 'selector <code>app: labflow-api</code>'],
      ['2 · targetPort “web” matches no port name (http)', 'targetPort <code>http</code>'],
      ['3 · image not pinned ⇒ defaults to latest', '<code>…labflow-api:1.4.0</code>'],
      ['4 · DB_PASSWORD written in the manifest', '<code>secretKeyRef</code> labflow-db'],
      ['5 · HPA uses CPU % but no requests.cpu', 'requests 100m / 128Mi'],
      ['6 · liveness = readiness = /readyz', 'liveness <code>/healthz</code>'],
    ], { fs: 15, kw: 330, hm: [R, G] }) + SIM(' (01-soat-manifest.mjs; da-sua.yaml ⇒ “0 problems found”)') +
    box('Where you score', 'Name what the 6-rule checker <b>cannot</b> catch: no explicit requests.memory, no securityContext, no PDB. “0 problems” ≠ production ready.', 'xanh'), 'r46') },

  { t: 'Debugging: answer with an order', body: two(
    sh(`$ kubectl describe pod TEN-POD
$ kubectl logs TEN-POD --previous
$ kubectl get events --sort-by=.metadata.creationTimestamp`, { title: 'reference — kind, not run in the lesson', sm: true }).replace('<pre>', '<pre style="font-size:13px">') +
    box('Try it with a broken Pod', '<code>kubectl run hong --image=busybox:1.36 -- sh -c "echo loi-cau-hinh; exit 1"</code>. You should see Exit Code <b>1</b>, a growing Restart Count, <code>logs --previous</code> prints <b>loi-cau-hinh</b>, events reason <b>BackOff</b>.', 'lam') +
    box('“Exit code 137?”', '128 + 9: the process got <b>SIGKILL</b> — maybe out of memory, maybe killed for another reason: read the reason field. Full tree: lesson 9.1.', ''),
    cmp(['You see', 'First line of thought', 'Look at'], [
      ['Pending', 'not scheduled: requests too big, taints, affinity, PVC not ready', 'events in describe'],
      ['ImagePullBackOff', 'wrong name/tag, no pull permission, registry network', 'events in describe'],
      ['CrashLoopBackOff', 'the app exits: config, start command, OOM, liveness', 'exit code, logs --previous'],
      ['Running, READY 0/1', 'readiness not passing', 'probe events, app logs'],
    ], { fs: 16, kw: 150, hm: ['#404040', R, B] }), '') },

  { t: 'Security and operations (1–2 years +)', body: `
${layers([
    { t: 'RBAC', s: 'the key card: who may do what to which resource through the API — permissions only add up, no deny rules', i: 'key', mau: B },
    { t: 'Admission', s: 'checks objects before they are stored; Pod Security Admission is one example', i: 'door', mau: O },
    { t: 'securityContext', s: 'which user and OS privileges the container runs with', i: 'shield', mau: G },
    { t: 'NetworkPolicy', s: 'internal doors: which Pods may talk to which — only if the network plugin enforces it', i: 'net', mau: P },
  ])}
${cmp(['Question', 'Answer points'], [
    ['Pods in two namespaces call each other?', '<b>Yes</b>, if no NetworkPolicy blocks it — a namespace separates names and permissions, not the network (8.2)'],
    ['Default deny on a live cluster?', 'list flows, write allow rules (DNS 53 UDP + TCP), only then deny; one namespace at a time, a way back ready'],
    ['What does a PDB protect?', 'voluntary disruptions via the Eviction API (drain) — not a dying machine, OOM, or direct Pod deletes'],
    ['Upgrade nodes / drain hangs?', 'cordon, drain, upgrade, check, uncordon; hangs ⇒ PDB allows no eviction or the replacement is Pending (6.4)'],
  ], { fs: 16, kw: 300, hm: ['#404040', B] })}` },

  { t: '“A node dies — are Pods replaced at once?”', body: `
${nodeDies()}
${two(box('Common mistake', '“Every Pod is replaced after 300 s.” A StatefulSet’s old Pod stays <b>Terminating</b> until the node returns, the Node is deleted, or an operator confirms shutdown and force-deletes (5.2).', 'do2') +
    box('Rollback on GitOps?', '<code>git revert</code>, let the tool sync, verify — a manual <code>rollout undo</code> is overwritten at the next sync (7.2).', 'lam'),
    icards([
      ['user', 'Pod identity to the API server', 'Its ServiceAccount (default if none); token mounted as a file, rights from RBAC. Not needed ⇒ <code>automountServiceAccountToken: false</code> (8.1).', B],
      ['warn', 'Attacker: “the app is compromised”', 'Reads env vars + the token, tries the API server. Defences: no token, least-privilege RBAC, NetworkPolicy, no root, patching (CVE-2018-1002105).', R],
    ], 1))}` },

  { t: 'Trick statements: sound right, are wrong', body: two(
    cmp(['Wrong statement', 'Say it correctly'], [
      ['“A failing readiness probe restarts the Pod”', 'it is only removed from request targets'],
      ['“A failed rollout rolls back by itself”', 'a Deployment does not roll back automatically'],
      ['“Secrets are encrypted”', 'base64 is not encryption'],
      ['“Exceeding the CPU limit kills the container”', 'CPU is throttled; memory leads to an OOM kill'],
      ['“A PDB prevents every outage”', 'only voluntary disruptions through eviction'],
      ['“With Kubernetes there is no more downtime”', 'still depends on app, probes, replicas, data, operators'],
    ], { fs: 16.5, kw: 300, hm: [R, G] }),
    box('Trap: memorising model answers', 'One “why?” freezes you. Break each thing once on kind, or change the YAML and rerun the simulation. Stuck? Say what you know for sure, what you <b>guess</b> (call it a guess), and how you would check.', 'do2') +
    box('Trap: commands before context', '“The site returns 503” fixes nothing. Ask back: when did it start, what just changed, all paths or one, all users or a group — then Ingress → Service → Pod.', 'do2'), 'r64') },

  { t: 'Telling the cuongthai.com story honestly', body: `
${cmp(['What really happened', 'What a K8s mechanism helps with', 'What it does NOT solve'], [
    ['18 Aug 2026: wrong Dockerfile, endless restarts, API 502 for ~7 min', 'rolling update + readiness probe + suitable maxUnavailable: old Pods keep serving', 'the image is still broken; rollout waits for a person or tool to roll back'],
    ['3 Jul 2026: two deploy pipelines raced, schema lagged, feed 500', 'no Deployment mechanism handles this ordering', 'a single deploy path + migrations in the right order'],
    ['18 Aug 2026: deploy died with a full disk during Next.js build', 'the kubelet can evict Pods when a node is short of disk', 'eviction does not fix the cause; clean + monitor disk'],
  ], { fs: 16.5, kw: 330, hm: ['#404040', G, R] })}
${two(box('“No Kubernetes yet” can be the right answer', 'One VPS, Compose, a post-deploy smoke test and a weekly disk cleanup. Consider K8s when you must survive losing a machine, many teams deploy, and someone owns the cluster (10.2, Docker 15.4).', 'xanh'),
    box('What if “we use EKS”?', 'Do not guess their setup. Answer the general part, then ask: who manages the nodes, GitOps or CI, what developers may do in production (10.1).', 'lam'))}` },

  { t: 'A mock interview on your own', body: two(
    sh(`$ node chay/k8s-10-3-phong-van/03-boc-de.mjs 2 6 7
$ node chay/k8s-10-3-phong-van/04-cham.mjs`, { title: 'terminal — level ≤ 2, 6 questions, seed 7', sm: true }) +
    cmp(['#', 'Practice paper (bank of 20)'], [
      ['H2', 'requests vs limits?'],
      ['C2', 'Edited a ConfigMap, app unchanged?'],
      ['H3', 'How does HPA compute the Pod count?'],
      ['W1', 'Pod, ReplicaSet, Deployment — how do they differ?'],
      ['V3', 'Should a small project use Kubernetes?'],
      ['N1', 'Why do we need a Service?'],
    ], { fs: 15.5, kw: 50, hm: ['#404040', O] }) + SIM(' (03-boc-de.mjs)'),
    scoreDia() + SIM(' (04-cham.mjs; sample scores are made up)') +
    box('Score each answer 0–3', '0 = do not know · 1 = can define · 2 = explains the mechanism · <b>3 = adds the check and the limits</b>. Record yourself; better, let a friend score.', 'lam'), '') },

  { t: 'At a company — and wider questions', body: `
${icards([
    ['git', 'Manifests in Git', 'reviewed like code; CI/GitOps, not manual apply to prod.', G],
    ['lock', 'Split environments', 'dev/staging/prod by namespace or cluster; read-only prod.', B],
    ['book', 'Runbooks', 'for CrashLoopBackOff and OOMKilled; on-call improves them.', O],
    ['clock', 'Scheduled upgrades', 'each minor patched ~1 year; cost and quotas per namespace.', R],
  ], 4)}
${cmp(['Level', 'Question → sample answer · common mistake'], [
    ['Intern', 'What does K8s solve that Compose does not? → desired state across machines, placement, replacing broken Pods, rolling updates. Not “K8s replaces Docker”.'],
    ['→ 1 yr', 'Desired state? → <code>replicas: 3</code>; a controller closes the gap, so deleting a Pod does not reduce the count. YAML is not a script run once.'],
    ['1–2 yrs', '502 right after a deploy, first five minutes? → confirm scope, <b>roll back first</b>, keep evidence, then find the cause. Exception: schema old version cannot read.'],
    ['3+ yrs', 'Compose → K8s? → ask why; stateless first; database last (outside / managed) until restore is rehearsed; shift traffic gradually with a way back.'],
  ], { fs: 16, kw: 80, hm: ['#404040', O] })}
<p class="cap" style="margin:0">Ask back too: “How does the team deploy, and what can a newcomer do on the cluster?”</p>` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Answer in four steps: <b>one-line answer, mechanism, check, limits</b></li>
<li>Master the path of <b>kubectl apply</b> and the path of a <b>request</b></li>
<li>Debugging is an evidence-based order: status, events, exit code, logs</li>
<li>Compute on the spot: surge rounds <b>up</b>, unavailable <b>down</b>, HPA ceil with tolerance, back-off caps at <b>300 s</b></li>
<li>State your experience at its true size: done, read, guessed</li>
<li>Know when to say “no Kubernetes yet”</li>
</ul>
${box('Next', '<b>10.4 — CKAD and CKA certificates</b>: what they test, what they cost, and whether they are worth it for you.', 'lam')}` },
]);
