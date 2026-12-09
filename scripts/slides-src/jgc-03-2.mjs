/**
 * jgc-03-2 — Jenkins & GitLab CI · Chapter 3 · Lesson 3.2 "Kubernetes agents: pod templates" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-3-2-k8s-agent). Mã/lệnh/output chép từ bài.
 * Output TIẾNG VIỆT của 01-tinh-pod / 02-cung-pod / 03-soi-pod ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 * Output 04-kubectl.sh (kubectl --dry-run=client thật, tiếng Anh) chép nguyên. Lệnh cụm kind/Jenkins bài KHÔNG chạy ⇒ "reference".
 */
import { lamDeck, jf, yml, sh, psql, two, box, c, ic, icards, cmp, layers, flow, loop, steps, stageView, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-03-2', code: 'JGC 3.2', title: 'Kubernetes agents: pod templates', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;
const bx = (x, y, w, h, t, s, m, i, fs = 17) => {
  m = hx(m);
  let r = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.2"/>`;
  const tx = i ? x + 46 : x + w / 2, an = i ? 'start' : 'middle';
  if (i) r += ic(i, { x: x + 10, y: y + h / 2 - 14, s: 28, m });
  r += `<text x="${tx}" y="${y + (s ? h / 2 - 4 : h / 2 + 6)}" text-anchor="${an}" font-size="${fs}" font-weight="800" fill="${m}">${t}</text>`;
  if (s) r += `<text x="${tx}" y="${y + h / 2 + 17}" text-anchor="${an}" font-size="13.5" fill="#555">${s}</text>`;
  return r;
};

/* RBAC: tài khoản ở ns jenkins, quyền ở ns jenkins-agents */
const rbacDia = () => {
  const W = 520, H = 330;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('rb')}</defs>`;
  s += `<rect x="1" y="1" width="518" height="92" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="16" y="24" font-size="15" font-weight="800" fill="${B}">namespace jenkins</text>`;
  s += bx(130, 32, 260, 52, 'ServiceAccount jenkins', 'token used by the controller', B, 'key', 16);
  s += `<rect x="1" y="128" width="518" height="200" rx="14" fill="#fbf8f4" stroke="${O}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="504" y="151" text-anchor="end" font-size="15" font-weight="800" fill="${N}">namespace jenkins-agents</text>`;
  s += bx(20, 162, 230, 56, 'RoleBinding', 'subject: jenkins (ns jenkins)', O, 'link', 16);
  s += bx(272, 162, 230, 56, 'Role jenkins', 'rules: see the table →', N, 'list', 16);
  s += `<path d="M250,190 H268" stroke="${N}" stroke-width="2.4" marker-end="url(#rb)"/>`;
  s += `<path d="M260,84 C260,110 135,120 135,158" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#rb)"/>`;
  s += bx(20, 240, 482, 70, 'agent pods are born here', 'no account with rights here to borrow — not even default', G, 'pod', 16);
  return s + '</svg>';
};

/* Pod: ba container chung workspace + IP */
const podDia = () => {
  const W = 1110, H = 290;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('pd')}${MK('pg', G)}</defs>`;
  s += `<rect x="1" y="1" width="860" height="286" rx="16" fill="#f6f9fc" stroke="${B}" stroke-width="2.4"/>`;
  s += ic('pod', { x: 16, y: 12, s: 26, m: B }) + `<text x="50" y="32" font-size="18" font-weight="800" fill="${B}">one build pod · one IP address</text>`;
  const ct = (x, n, t, s1, s2, m, i) => `<rect x="${x}" y="52" width="260" height="120" rx="12" fill="#fff" stroke="${m}" stroke-width="2.4"/>` +
    ic(i, { x: x + 14, y: 64, s: 30, m }) + `<text x="${x + 54}" y="77" font-size="13" font-weight="700" fill="#888">${n}</text>` +
    `<text x="${x + 54}" y="97" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 16}" y="132" font-size="14" fill="#444">${s1}</text><text x="${x + 16}" y="154" font-size="14" fill="#444">${s2}</text>`;
  s += ct(20, '1 · the messenger', 'jnlp', 'agent software, calls the controller', 'image jenkins/inbound-agent', B, 'plug');
  s += ct(300, '2 · the worker', 'node', 'command: sleep 99d — waits', 'Jenkins sends commands in', O, 'term');
  s += ct(580, '3 · the sidecar', 'redis', 'runs its own program — no sleep', 'tests call it', P, 'db');
  s += `<path d="M560,112 H576" stroke="${G}" stroke-width="2.6" marker-end="url(#pg)"/>`;
  s += `<text x="570" y="196" text-anchor="middle" font-size="14" font-weight="700" fill="${G}">node → 127.0.0.1:6379</text>`;
  s += `<rect x="20" y="214" width="820" height="56" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="2.2" stroke-dasharray="7 5"/>`;
  s += ic('folder', { x: 34, y: 227, s: 30, m: G }) + `<text x="76" y="239" font-size="17" font-weight="800" fill="${G}">workspace = emptyDir volume, mounted into every container</text>`;
  s += `<text x="76" y="259" font-size="14" fill="#555">a file written by node is readable by the others — and it dies with the pod</text>`;
  s += bx(905, 60, 200, 80, 'controller', 'jnlp connects back', B, 'server');
  s += `<path d="M280,70 C400,10 760,0 900,90" fill="none" stroke="${N}" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#pd)"/>`;
  s += bx(905, 170, 200, 80, 'ports clash', 'one listener per port', R, 'warn');
  return s + '</svg>';
};

/* hạn mức CPU 2000m: 2 pod lọt, 3 pod bị từ chối */
const quotaBar = () => {
  const W = 1110, H = 150, x0 = 140, sc = 0.4; // 2000m → 800px
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="56" font-size="16" font-weight="800" fill="#404040">requests.cpu</text><text x="0" y="76" font-size="14" fill="#666">quota 2000m</text>`;
  s += `<rect x="${x0}" y="34" width="${2000 * sc}" height="50" rx="6" fill="#fff" stroke="#404040" stroke-width="2"/>`;
  [[0, '#1 · 700m'], [700, '#2 · 1400m']].forEach(([a, t]) => {
    s += `<rect x="${x0 + a * sc + 2}" y="37" width="${700 * sc - 4}" height="44" rx="4" fill="${G}" opacity=".85"/><text x="${x0 + a * sc + 140}" y="65" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${t}</text>`;
  });
  s += `<rect x="${x0 + 1400 * sc + 2}" y="37" width="${700 * sc - 4}" height="44" rx="4" fill="${R}" opacity=".25" stroke="${R}" stroke-dasharray="6 4"/>`;
  s += `<text x="${x0 + 1400 * sc + 140}" y="65" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">#3 would need 2100m</text>`;
  s += `<line x1="${x0 + 2000 * sc}" y1="20" x2="${x0 + 2000 * sc}" y2="98" stroke="${R}" stroke-width="3"/>`;
  s += `<text x="${x0 + 2000 * sc + 10}" y="38" font-size="14" font-weight="700" fill="${R}">2000m cap</text>`;
  s += `<text x="${x0}" y="122" font-size="15" fill="#444">#1: pod created (700m/2000m) · #2: pod created (1400m/2000m) · <tspan font-weight="800" fill="${R}">#3, #4, #5: API refuses the pod (403), over requests.cpu</tspan></text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Agents: Docker and Kubernetes', bai: '3.2' }, [
  { cover: true, t: 'Kubernetes agents:<br>pod templates', sub: 'Each build becomes a single-use pod —<br>and the pod template is the order form.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Where Jenkins gets a machine when <b>no build machine is kept waiting</b></li>
<li>What the containers of one pod <b>share</b></li>
<li>How much CPU / RAM to ask for, and in which <b>namespace</b></li>
<li>Read and write a <b>pod template</b>; know where to look when a build waits forever</li>
</ul>
${two(box('First week of the internship', 'The client project runs a Kubernetes cluster. Mentor: <b>“this build has been stuck for 15 minutes, can you look?”</b> There is no agent machine to SSH into — it only exists while the build runs.', 'lam'),
    box('Recall 3.1 · GitHub Actions 13.4', 'A build container is a clean toolbox; you keep the cache. Now the standing machine in the middle goes too: the <b>cluster</b> picks one. New in Jenkins: a plugin in the controller creates the pod, and the Jenkinsfile author describes its containers.', ''))}` },

  { t: 'Booking a workroom by the hour', body: `
${icards([
    ['server', 'Cluster = office building', 'Many floors and rooms. You do not pick the room — reception does.', B],
    ['door', 'Pod = a room for one shift', 'The smallest unit that runs. Returned afterwards; leftovers cleared.', O],
    ['user', 'Containers = people in the room', 'Each has a trade; they share one table and one internal phone line.', G],
    ['file', 'Pod template = booking form', 'Who is needed, how many seats, how much power.', N],
    ['chart', 'Request / limit = seats', 'Reserve so there is surely room; cap so one room cannot take the floor.', P],
    ['layers', 'Namespace = a team’s floor', 'With its own rules and quota.', R],
  ], 3)}
${box('Just enough Kubernetes', 'API server = the front door (Jenkins creates/deletes pods there) · scheduler = seat allocator (picks a node with room for the request) · node = one machine · pod in a namespace = containers with one network address. More: Kubernetes 0.2, 1.1, 6.2.', 'lam')}` },

  { t: 'One build, one pod: the whole path', body: two(
    loop([
      { t: '1 · Ask for agent', s: 'agent { kubernetes }', mau: B },
      { t: '2 · Pod created', s: 'via API server, + jnlp', mau: O },
      { t: '3 · Schedule, pull', s: 'node downloads images', mau: P },
      { t: '4 · Agent calls home', s: 'jnlp → controller', mau: N },
      { t: '5 · Stages run', s: 'in the named container', mau: G },
      { t: '6 · Pod deleted', s: 'workspace goes with it', mau: R },
    ], { w: 536, h: 470, r: 172, bw: 214, bh: 70, c: 'pod per build', cs: 'plugin = a “cloud”' }),
    cmp(['', 'Standing agent (1.2)', 'Pod per build'], [
      ['Nobody builds', 'Machine still running', 'No pod (the cluster still costs)'],
      ['Leftovers', 'Remain in the workspace', 'Gone with the pod'],
      ['Wait at start', 'Almost none', 'Create pod, pull images, agent connects'],
      ['Who picks tools', 'Whoever manages the machine', 'The pod template (usually in the repo)'],
    ], { fs: 17.5, kw: 130, hm: ['#404040', B, G] }) +
    box('The jnlp container', 'If you do not declare it, the plugin adds a container named <b>jnlp</b> running the agent software. It connects <b>inbound</b> (lesson 1.2).', 'lam')) },

  { t: 'Step 1: a namespace with a quota', body: two(
    yml(`apiVersion: v1
kind: Namespace
metadata:
  name: jenkins-agents
  labels:
    pod-security.kubernetes.io/enforce: baseline
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: tran-build
  namespace: jenkins-agents
spec:
  hard:
    pods: "5"
    requests.cpu: "2"
    requests.memory: 4Gi
    limits.memory: 6Gi`, { fs: 13.5, hl: [6, 15, 16, 17, 18] }),
    yml(`---
apiVersion: v1
kind: LimitRange
metadata:
  name: mac-dinh
  namespace: jenkins-agents
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 128Mi }
      default: { memory: 256Mi }`, { fs: 13.5, hl: [10, 11] }) + capm('k8s/agent-ns.yaml (in <code>jgc-lab/b32</code>) — three objects in one file.')) +
    icards([
      ['shield', 'Pod Security: baseline', 'Forbids privileged containers and hostPath — the main barrier (later).', R],
      ['chart', 'ResourceQuota tran-build', 'A cap on the whole namespace: 5 pods, 2 CPU requested, 4Gi / 6Gi RAM.', O],
      ['list', 'LimitRange mac-dinh', 'Fills defaults for any container that forgot its resources.', G],
    ], 3) },

  { t: 'Step 1: an identity for Jenkins (RBAC)', body: two(
    rbacDia() + capm('k8s/jenkins-rbac.yaml — permissions follow the plugin’s example service-account.yml.'),
    cmp(['Role jenkins · resources', 'verbs'], [
      ['pods', 'create, delete, get, list, patch, update, watch'],
      ['pods/exec', 'create, delete, get, list, patch, update, watch'],
      ['pods/log', 'get, list, watch'],
      ['events', 'watch'],
      ['secrets', 'get'],
    ], { fs: 17, kw: 210, hm: ['#404040', B] }) +
    box('Why the account lives in “jenkins”', 'An account in one compartment is granted rights in the other — and agent pods <b>cannot borrow it</b>: a pod can only use a ServiceAccount of its own namespace.', 'xanh') +
    box('This role can read Secrets', '…in jenkins-agents. So do <b>not</b> keep application secrets in that namespace.', 'do2'), 'r46') },

  { t: 'Create the cluster, connect Jenkins', body: `
${sh(`$ kind create cluster --name jgc
$ kubectl --context kind-jgc apply -f k8s/agent-ns.yaml
$ kubectl --context kind-jgc create namespace jenkins
$ kubectl --context kind-jgc apply -f k8s/jenkins-rbac.yaml
$ docker network connect kind "$(docker compose ps -q jenkins)"        # from ../lab
$ docker inspect -f '{{.NetworkSettings.Networks.kind.IPAddress}}' "$(docker compose ps -q jenkins)"
$ kubectl --context kind-jgc -n jenkins create token jenkins --duration=8h
$ kubectl --context kind-jgc config view --raw --minify -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d`, { title: 'reference — kind + Jenkins (not run in the lesson)', fs: 12.5 })}
${two(cmp(['Cloud field', 'Value'], [
    ['Kubernetes URL', '<code>https://jgc-control-plane:6443</code> (Jenkins joined the kind network)'],
    ['Server certificate key', 'the certificate printed by the last command'],
    ['Namespace · Credentials', '<code>jenkins-agents</code> · the token as Secret text'],
    ['Jenkins URL', '<code>http://&lt;IP printed by inspect&gt;:8080</code> — localhost there = the pod itself'],
    ['WebSocket', 'tick it: agent connects over HTTP, no port 50000'],
  ], { fs: 15, kw: 200, hm: ['#404040', B] }),
    box('You should see', 'Cluster + objects created · inspect prints an IP · <b>Test Connection</b> succeeds (Manage Jenkins → Clouds).', 'xanh') +
    box('Careful', 'Token expires (8h). Jenkins recreated ⇒ connect again. <b>Never</b> paste the token into Git or a chat.', 'do2'), 'r64')}` },

  { t: 'Step 2: the first pod template', body: two(
    yml(`apiVersion: v1
kind: Pod
metadata:
  labels:
    app: labflow-ci
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsUser: 1000
  containers:
    - name: jnlp
      resources:
        requests: { cpu: 100m, memory: 256Mi }
        limits: { memory: 512Mi }`, { fs: 14.5, hl: [7, 9] }),
    yml(`    - name: node
      image: node:22-bookworm
      command: ["sleep"]
      args: ["99d"]
      resources:
        requests: { cpu: 500m, memory: 512Mi }
        limits: { memory: 1Gi }
    - name: redis
      image: redis:7.4-alpine
      args: ["--save", "", "--appendonly", "no"]
      resources:
        requests: { cpu: 100m, memory: 64Mi }
        limits: { memory: 128Mi }`, { fs: 14.5, hl: [3, 4] })) +
    two(box('ci/pod.yaml — written like a Kubernetes manifest', 'Three containers: <b>jnlp</b> (named only to set resources), <b>node</b> (the worker), <b>redis</b> (a companion service). Plus <code>ci/ping-redis.mjs</code>: asks Redis “are you alive?”, retries up to 10 times every 500 ms.', 'lam'),
      box('Why sleep 99d?', 'Keeps a tool container alive. With nothing running forever it exits at once and cannot receive commands.', 'xanh')) },

  { t: 'The Jenkinsfile that uses it', body: two(
    jf(`pipeline {
  agent {
    kubernetes {
      yamlFile 'ci/pod.yaml'
      defaultContainer 'node'
      retries 2
    }
  }`, { fs: 14.5, hl: [4, 5, 6] }) +
    jf(`    stage('Redis cung pod') {
      steps {
        sh 'node ci/ping-redis.mjs'
        container('redis') {
          sh 'redis-cli ping'
        }
      }
    }`, { fs: 14.5, hl: [4] }) + capm('Jenkinsfile: the agent block and the third stage. Stages Test and Smoke run <code>sh \'./ci/test.sh\'</code> and <code>sh \'./ci/smoke.sh\'</code>.'),
    cmp(['Line', 'In plain words'], [
      ['yamlFile', 'Pod from a file in the repo, reviewed with the code (inline: <code>yaml \'\'\'…\'\'\'</code>). Needs the Jenkinsfile from Git'],
      ['defaultContainer', 'Steps with nothing else said run in <b>node</b>'],
      ['retries 2', 'Retry when the pod fails for <b>infrastructure</b> reasons — not to rerun red tests'],
      ['container(\'redis\')', 'Commands in this block run in redis'],
    ], { fs: 16, kw: 150, hm: ['#404040', B] }) +
    stageView(['Test', 'Smoke', 'Redis cung pod'], [{ n: 'expected', st: ['ok', 'ok', 'ok'] }], { w: 500, nw: 100, rh: 48, fs: 15 }) +
    capm('Expected (not run): <code>get pods -w</code> shows a pod go 3/3 ready, then disappear; Console has “== test LabFlow @”, “SMOKE OK”, a Redis reply and PONG.'), 'r46') },

  { t: 'Several containers in one pod', body: `
${podDia()}
${two(box('Shared #1 — the workspace', 'By default a temporary <b>emptyDir</b> volume (an empty folder born with the pod) is mounted into every container.', 'xanh'),
    box('Shared #2 — the network', 'The whole pod has <b>one IP</b>, so node reaches Redis at <code>127.0.0.1:6379</code>. Sharing the network also means sharing <b>ports</b>.', 'lam'))}` },

  { t: 'Same network, same ports — acted out', body: two(
    cmp(['node 02-cung-pod.mjs', 'Output'], [
      ['banner', 'ROLE-PLAY on one machine (not a real pod): two “containers” share one network'],
      ['container A', 'listens on port 20430'],
      ['container B', 'also listens on port 20430: <b class="do">EADDRINUSE</b>'],
      ['container B', 'calls 127.0.0.1:20430: <b>xin chao</b> (A’s reply)'],
      ['ping-redis.mjs', 'redis at 127.0.0.1:20431 replies <b class="xanh">+PONG</b>'],
    ], { fs: 16.5, kw: 160, hm: ['#404040', B] }) + capm(`macOS arm64, Node 26.8.1, a real redis-server. ${TR}.`) +
    box('So in a pod…', 'Two containers both wanting port 3000 ⇒ one fails. Two <b>different pods</b> have different IPs, so parallel builds do not fight over the smoke-test port. Redis starts on its own ⇒ the retry loop waits for it.', 'lam'),
    box('Trap — each container runs as a different user', 'They write into one workspace. The plugin README: different uids can make an <code>sh</code> step <b>hang</b> or report Permission denied under a <code>durable-…</code> folder. Fix: <code>securityContext.runAsUser</code> at pod level (1000 = the jenkins user in the agent image).', 'do2') +
    box('Need more tools?', 'Add a container, e.g. <code>maven:3.9.9-eclipse-temurin-21</code> (needs sleep too), then <code>container(\'maven\')</code>. No giant image, no containers “just in case”: each one requests resources.', 'xanh')) },

  { t: 'Resources: the request decides the seat', body: `
${cmp(['Situation', 'What happens', 'What you see'], [
    ['Over the CPU limit', 'Throttled (slowed down), <b>not</b> killed for that', 'Slow build'],
    ['Over the RAM limit', 'The Linux kernel may kill the process (OOM, out of memory)', 'Failed step, often code <b>137</b> or <b>OOMKilled</b>'],
    ['No node has room for the request', 'Pod waits (<b>Pending</b>)', 'Build stalls, pod shows in get pods'],
    ['Over the namespace quota', 'The API refuses to create the pod (<b>403</b>)', 'Build stalls, <b>no pod at all</b>'],
  ], { fs: 19, kw: 290, hm: ['#404040', R, B] })}
${two(box('Units', '<code>500m</code> CPU = half a core · <b>Mi</b>, <b>Gi</b> = power-of-two memory units. The <b>request</b> is what the scheduler uses to choose a node; the <b>limit</b> is the cap while running.', 'lam'),
    box('Quota ⇒ must declare', 'When a namespace has a CPU or RAM quota, pods must declare those values — so the LimitRange fills defaults for any container that forgot.', ''))}` },

  { t: 'Five builds at once: how many run?', body: `
${cmp(['01-tinh-pod.mjs · container', 'request CPU', 'request RAM', 'limit RAM'], [
    ['jnlp', '100m', '256Mi', '512Mi'],
    ['node', '500m', '512Mi', '1Gi'],
    ['redis', '100m', '64Mi', '128Mi'],
    ['<b>one build pod</b>', '<b>700m</b>', '<b>832Mi</b>', '<b>1664Mi</b>'],
  ], { fs: 17, kw: 300, hm: ['#404040', B, B, O] })}
${quotaBar()}
${two(box('Read the result', 'Bottleneck: <b>requests.cpu</b> — only two pods run at once. QoS class printed: <b>Burstable</b>.', 'do2'),
    box('More concurrent builds?', 'Lower the request to what you <b>measured</b>, or ask for a bigger quota. Pressing again does nothing.', 'xanh'))}
${capm(`SIMULATION (not real Kubernetes): ignores node room, init containers, other pods, plugin retries. ${TR}.`)}` },

  { t: 'QoS classes, and a dry-run to compare', body: two(
    cmp(['Applied to every container', 'QoS class'], [
      ['request = limit: 500m CPU, 1Gi RAM', '<b class="xanh">Guaranteed</b> (highest)'],
      ['request 500m, 512Mi; RAM limit 1Gi', '<b>Burstable</b> — like this pod'],
      ['no resources block', '<b class="do">BestEffort</b> (lowest)'],
    ], { fs: 17, kw: 260, hm: ['#404040', B] }) + capm('Priority Kubernetes uses when a node runs short; a lower class is evicted sooner.') +
    box('Trap — no resources “to keep it simple”', 'BestEffort: the scheduler reserves nothing, and under memory pressure it is among the first evicted. Builds fail at random and pass on retry. Set requests from real measurements, set a RAM limit, tune.', 'do2'),
    psql(`$ export KUBECONFIG=/dev/null
$ kubectl create quota tran-build -n jenkins-agents \\
    --hard=pods=5,requests.cpu=2,requests.memory=4Gi,limits.memory=6Gi \\
    --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: tran-build
  namespace: jenkins-agents
spec:
  hard:
    limits.memory: 6Gi
    pods: "5"
    requests.cpu: "2"
    requests.memory: 4Gi
status: {}`, { title: 'bash 04-kubectl.sh — second half (real output)', fs: 13.5, hl: [12, 13, 14, 15] }) +
    capm('Generates sample YAML to compare by eye — it does <b>not</b> check your file. <code>KUBECONFIG=/dev/null</code> ⇒ touches no cluster.'), 'r46') },

  { t: 'What disappears with the pod', to: true, body: `
${icards([
    ['db', 'The npm / Maven cache', 'The temporary volume dies with the pod ⇒ every build downloads again. Keep it: mount a <b>PVC</b> (a claim for durable disk) or run a package proxy near the cluster (Kubernetes 5.1).', O],
    ['search', 'The crime scene', 'Save reports and files in a <code>post</code> block (lesson 2.5). <b>podRetention</b>: <code>never()</code>, <code>onFailure()</code>, <code>always()</code> — set it on a shared template while investigating, then put it back.', R],
    ['layers', 'Shared templates', 'An admin defines a template in the cloud settings; a Jenkinsfile uses <code>inheritFrom \'ten-mau\'</code> and writes only the differences. Declarative does not inherit implicitly; <code>yamlMergeStrategy</code> defaults to <code>override()</code>.', B],
  ], 1)}` },

  { t: 'The attacker’s view: a template is a permission', body: `
${icards([
    ['shield', 'Barrier 1 · cluster refuses', 'Namespace label <code>enforce: baseline</code> forbids privileged and hostPath. The main barrier: pipeline authors cannot switch it off.', G],
    ['key', 'Barrier 2 · no key nearby', 'The privileged account lives outside the agent namespace. <code>automountServiceAccountToken: false</code> only guards accidents.', B],
    ['eye', 'Barrier 3 · a reviewer', 'Read every pod template change as code.', O],
  ], 3)}
${two(`<div style="font-size:19px;font-weight:800;color:#a52a1d">If the jenkins account sat inside jenkins-agents:</div>` + steps([
    'Edit pod.yaml: <code>serviceAccountName: jenkins</code> + <code>automountServiceAccountToken: true</code> — baseline forbids neither',
    'The pod holds a token that may create and exec into pods, read Secrets',
    'Exec into a pod that is building someone else’s code',
  ]),
    box('Plugin README', 'Agent pods must not run with a service account that has rights on their own namespace ⇒ grant <b>nothing</b> to any account there, default included.', 'lam') +
    box('What remains', 'Whoever edits the pipeline can still mount every <b>Secret</b> of the agent namespace by naming it in the template. Treat them all as readable.', 'do2'))}` },

  { t: 'Review aid: 03-soi-pod.mjs', body: two(
    yml(`apiVersion: v1
kind: Pod
spec:
  containers:
    - name: jnlp
      command: ["sleep"]
      args: ["99d"]
    - name: node
      image: node
      securityContext:
        privileged: true
      volumeMounts:
        - { name: sock, mountPath: /var/run/docker.sock }
  volumes:
    - name: sock
      hostPath: { path: /var/run/docker.sock }`, { fs: 12.5, hl: [6, 7, 9, 11, 16] }) + capm('pod-xau.yaml — the bad habits') +
    box('CVE-2024-23897', 'Jenkins advisory, 24 January 2024: arbitrary file read on the controller (it holds the pod-creating token) via the CLI. Update on advisories; give the token <b>one namespace</b>.', 'do2'),
    cmp(['File / container', 'Finding (03-soi-pod.mjs)'], [
      ['ci/pod.yaml', '<b class="xanh">0 places to question</b>'],
      ['pod-xau.yaml', '<b class="do">8 places to question</b>'],
      ['pod', 'automountServiceAccountToken not turned off'],
      ['pod', 'hostPath /var/run/docker.sock (the node’s disk)'],
      ['jnlp', 'missing request or RAM limit'],
      ['jnlp', 'overrides command/args of the agent container'],
      ['node', 'missing request or RAM limit · privileged'],
      ['node', 'image “node” not pinned'],
      ['node', 'tool image without a command keeping it alive'],
    ], { fs: 15.5, kw: 130, hm: ['#404040', R] }) + capm(`Home-made rules on one file — cannot see inherited templates or YAML inside a Jenkinsfile; not a replacement for the cluster barrier. ${TR}.`)) },

  { t: 'Stuck 15 minutes: where to look first', body: `
${sh(`kubectl --context kind-jgc -n jenkins-agents get pods
kubectl --context kind-jgc -n jenkins-agents describe pod <ten-pod>
kubectl --context kind-jgc -n jenkins-agents logs <ten-pod> -c jnlp
kubectl --context kind-jgc -n jenkins-agents get events --sort-by=.lastTimestamp
kubectl --context kind-jgc -n jenkins-agents describe resourcequota
(cd ../lab && docker compose logs jenkins) | grep -iE 'exceeded quota|forbidden|violates PodSecurity'`, { title: 'reference — not run in the lesson', fs: 13 })}
${cmp(['You see', 'Often caused by', 'Try'], [
    ['No pod at all', 'exceeded quota · violates PodSecurity · forbidden · cloud cannot connect', 'Console Output + controller log (the 403 goes only to Jenkins)'],
    ['Pending', 'No node fits the request', 'Events section of describe pod'],
    ['ImagePullBackOff', 'Wrong image name/tag, no registry access', 'The image line; pod gone ⇒ get events'],
    ['Pod runs, build waits for an agent', 'Agent cannot call back', 'Jenkins URL, WebSocket, logs -c jnlp'],
    ['node exits at once · sh hangs', 'Missing sleep · different uids', 'The template · pod-level runAsUser'],
    ['OOMKilled', 'Over the RAM limit', 'Measure, then raise it or run fewer tests in parallel'],
  ], { fs: 15, kw: 200, hm: ['#404040', R, G] })}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com: is this needed?', 'Docker Compose on one <b>6 GB VPS</b>, images built at home, GitHub Actions only for lint/typecheck. No build queue that calls for on-demand pods, and a cluster there would compete for RAM with the app serving users.', 'lam') +
    box('The habit worth taking now', 'Declare resource caps: the VPS once killed a build for running out of RAM (<b>exit 137</b>) during parallel builds.', 'xanh') +
    box('When pod agents pay off', 'A cluster and people to run it already exist, many teams share builds, load swings widely. A cluster just for Jenkins usually costs more than a few standing agents.', ''),
    `<div style="font-size:19px;font-weight:800;color:#404040">How companies do it</div>` + layers([
      { t: 'Platform', s: 'cloud, namespaces, quotas, standard templates; teams inherit', i: 'layers', mau: B },
      { t: 'Namespaces', s: 'agents apart from apps; production builds separated further', i: 'folder', mau: O },
      { t: 'Folders', s: '“Restrict pipeline support to authorized folders”; low-privilege token; RBAC changes approved', i: 'lock', mau: R },
      { t: 'Registry', s: 'internal, pinned images; pod templates in Git, reviewed', i: 'tag', mau: G },
      { t: 'Interns', s: '“build is Pending”, “add a scan container”, “raise the RAM limit” — with measurements', i: 'bug', mau: P },
    ], { kw: 0 })) },

  { t: 'What interviewers ask', body: `
${cmp(['Level', 'Question → model answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Kubernetes vs fixed agents? → a pod per build, deleted after: clean, scales with builds; price: start-up time, cache does not survive by itself', 'Why is the first build slower?', '“Pods are always faster”'],
    ['Intern', 'What is the jnlp container for? → runs the agent, connects to the controller; without container()/defaultContainer steps run there', 'Why does overriding its command break things?', 'Thinking jnlp is a network port'],
    ['1–2 yrs', 'Request vs limit? → request schedules, limit caps; CPU over cap is throttled, RAM over cap is killed; measure, then set', 'Full quota vs full node — how do they look?', '“Killed for exceeding the CPU limit”'],
    ['3+ yrs', 'Let every team write pod YAML? → only if the cluster enforces: Pod Security, quotas, minimal RBAC, namespaces by trust, restricted folders', 'What if the Jenkins token leaks?', 'Relying on review alone'],
  ], { fs: 20, kw: 80, hm: ['#404040', B, O, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>The Kubernetes plugin creates <b>a pod per build</b>; the agent inside calls home; the pod is deleted</li>
<li>Containers of one pod share the <b>workspace and the network</b>: avoid port clashes and mixed uids</li>
<li>Tool containers need <b>sleep</b>; sidecars run their own; never override the jnlp command</li>
<li><b>Request</b> = a seat · over the <b>RAM limit</b> = killed · full <b>quota</b> = no pod at all</li>
<li>A pod template is a <b>permission</b>: Pod Security, quotas, minimal RBAC</li>
</ul>
${box('Next', '<b>3.3 — Agent security</b>: never build on the controller, isolating untrusted builds.', 'lam')}` },
]);
