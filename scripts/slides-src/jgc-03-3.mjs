/**
 * jgc-03-3 — Jenkins & GitLab CI · Chapter 3 · Lesson 3.3 "Agent security" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-3-3-bao-mat-agent). Mã/lệnh/output chép từ bài.
 * Output TIẾNG VIỆT của 01/02/03/04 ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 * Docker/kind/GitLab bài KHÔNG chạy ⇒ "reference", kết quả theo câu "you should see". Bí mật trong demo đều là tệp giả "gia".
 */
import { lamDeck, jf, yml, sh, psql, two, three, box, c, ic, icards, cmp, layers, flow, steps, stageView, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-03-3', code: 'JGC 3.3', title: 'Agent security: never build on the controller', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;
const ok = (t) => `<span class="xanh">${t}</span>`, bad = (t) => `<span class="do">${t}</span>`;

/* ba vùng tin cậy + mũi tên nguy hiểm đi lên */
const zones = () => {
  const W = 1110, H = 330;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('zu', R)}</defs>`;
  const z = (y, m, i, t, d1, d2) => {
    m = hx(m);
    return `<rect x="0" y="${y}" width="830" height="96" rx="14" fill="${m}14" stroke="${m}" stroke-width="2.4"/>` +
      `<circle cx="52" cy="${y + 48}" r="30" fill="#fff" stroke="${m}" stroke-width="2"/>` + ic(i, { x: 34, y: y + 30, s: 36, m }) +
      `<text x="100" y="${y + 36}" font-size="22" font-weight="800" fill="${m}">${t}</text>` +
      `<text x="100" y="${y + 62}" font-size="16" fill="#333">${d1}</text><text x="100" y="${y + 84}" font-size="16" fill="#333">${d2}</text>`;
  };
  s += z(2, B, 'lock', 'Control zone — the controller', 'Configuration, plugins, all credentials, history.', 'Runs no build commands.');
  s += z(116, O, 'rocket', 'Release zone — release agents', 'Build official versions and deploy.', 'Only reviewed code already merged into the main branch.');
  s += z(230, R, 'bug', 'Untrusted zone — PR agents', 'PRs, especially from forks. No keys, no shared cache,', 'outbound traffic blocked, deleted when done.');
  s += `<path d="M880,300 C930,250 930,80 880,40" fill="none" stroke="${R}" stroke-width="4" stroke-dasharray="9 6" marker-end="url(#zu)"/>`;
  s += `<text x="950" y="130" font-size="17" font-weight="800" fill="${R}">the dangerous</text><text x="950" y="152" font-size="17" font-weight="800" fill="${R}">arrow points up</text>`;
  s += `<text x="950" y="182" font-size="14" fill="#555">PR test script reads</text><text x="950" y="200" font-size="14" fill="#555">the deploy key, or leaves</text><text x="950" y="218" font-size="14" fill="#555">something the release</text><text x="950" y="236" font-size="14" fill="#555">build will swallow</text>`;
  return s + '</svg>';
};

/* agent dùng lâu bị cài đồ: 02-agent-ban */
const persist = () => {
  const W = 1110, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('pa')}${MK('pr', R)}</defs>`;
  const bxx = (x, y, w, h, m, t, s1, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}12" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + 16}" y="${y + 28}" font-size="17" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 16}" y="${y + 52}" font-size="15" fill="#333">${s1}</text>` + (s2 ? `<text x="${x + 16}" y="${y + 74}" font-size="15" fill="#333">${s2}</text>` : '');
  s += `<text x="0" y="20" font-size="16" font-weight="800" fill="#404040">long-lived agent (agent-cu)</text>`;
  s += bxx(0, 32, 330, 88, R, '1 · stranger PR build (pr-12)', 'prints “test green”', 'drops a fake dong-goi into ~/bin');
  s += bxx(390, 32, 330, 88, O, '2 · release build (main-48)', 'clean code, calls dong-goi by NAME', '~/bin comes first in PATH');
  s += `<rect x="780" y="32" width="330" height="88" rx="12" fill="#fde2e0" stroke="${R}" stroke-width="2.6"/><text x="796" y="60" font-size="16" font-weight="800" fill="${R}">release package contains:</text><text x="796" y="90" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="#8e1f14">ma-labflow + ma-la-cua-PR</text>`;
  s += `<path d="M330,76 H386" stroke="${N}" stroke-width="2.6" marker-end="url(#pa)"/><path d="M720,76 H776" stroke="${R}" stroke-width="2.6" marker-end="url(#pr)"/>`;
  s += `<text x="0" y="158" font-size="16" font-weight="800" fill="#404040">brand new agent (agent-moi)</text>`;
  s += bxx(390, 170, 330, 70, G, 'release build (main-48)', 'same clean code, nothing left behind', '');
  s += `<rect x="780" y="170" width="330" height="70" rx="12" fill="#e3f4e9" stroke="${G}" stroke-width="2.6"/><text x="796" y="196" font-size="16" font-weight="800" fill="${G}">release package contains:</text><text x="796" y="224" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="#1f6b40">ma-labflow</text>`;
  s += `<path d="M720,205 H776" stroke="${G}" stroke-width="2.6" marker-end="url(#pa)"/>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Agents: Docker and Kubernetes', bai: '3.3' }, [
  { cover: true, t: 'Agent security: never<br>build on the controller', sub: 'A build runs other people’s code — the build machine<br>must hold nothing worth taking and not call out freely.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why the <b>controller</b> is the thing to keep furthest from every build</li>
<li>How to accept a <b>stranger’s PR</b> without handing over keys</li>
<li>What a <b>“one-off” agent</b> really wipes</li>
<li>Why <b>outbound</b> network traffic must be blocked too</li>
</ul>
${two(box('First week of the internship', 'Mentor: <b>“our Jenkins also builds PRs from an outside partner — check whether anything is dangerous.”</b> You find one agent that both tests PRs and deploys to production. Builds are green; nobody complains.', 'lam'),
    box('Keep in mind', 'Built-in node: <b>0 executors</b> (1.2) · credentials are encrypted but the key sits on the same machine (1.3) · a fork PR still runs the PR’s code (2.4).', ''))}` },

  { t: 'A garage that accepts unknown cars', body: `
${icards([
    ['lock', 'Controller = office with the key safe', 'Holds the books and every key. Customers and unknown cars never get in.', B],
    ['gear', 'Agent = a repair bay', 'The dirty and dangerous work happens here.', O],
    ['bug', 'Untrusted build = unknown car', 'Something may be hidden inside. Do not park it next to the safe.', R],
    ['sync', 'Ephemeral agent = new bay per car', 'Torn down afterwards. The next car never touches what the last one left.', G],
    ['door', 'Egress = the exit gate', 'Outbound traffic: check what leaves, not only who enters.', P],
    ['target', 'Jenkins differs here', 'The controller holds every secret · PR “trust” only picks a Jenkinsfile · a label is not a permission.', N],
  ], 3)}
${box('Already covered in GitHub Actions 13.3', 'A PR runs the very code inside the PR; a long-lived machine keeps files from earlier jobs; a container is not a security boundary by itself. Not repeated here.', 'lam')}` },

  { t: 'The map: three trust zones', body: `
${zones()}
${box('The root rule', 'A trust zone is a group of machines with the same accepted level of risk. Code in a <b>lower</b> zone must not touch the things of a <b>higher</b> zone.', 'lam')}` },

  { t: 'The controller can reach every secret', body: `
${cmp(['pr-la.sh checks', 'It prints NAMES only, never values'], [
    ['env variable names', 'matching <code>TOKEN|PASSWORD|SECRET|KEY</code>'],
    ['readable files under $HOME', '<code>secrets/master.key</code> · <code>credentials.xml</code> · <code>.ssh/deploy_key</code> · <code>.npmrc</code> · <code>.docker/config.json</code>'],
  ], { fs: 16, kw: 260, hm: ['#404040', B] })}
${cmp(['Place', 'Valuable env vars', 'Readable files under HOME'], [
    ['A · build on the controller<br>(HOME = JENKINS_HOME)', 'none', bad('~/secrets/master.key · ~/credentials.xml')],
    ['B · long-lived agent,<br>once used for deploys', bad('REGISTRY_PASSWORD'), bad('~/.ssh/deploy_key · ~/.npmrc · ~/.docker/config.json')],
    ['C · one-off agent,<br>granted nothing', ok('none'), ok('none')],
  ], { fs: 16, kw: 260, hm: ['#404040', R, R] })}
${capm(`01-ke-la-thay-gi.mjs runs pr-la.sh (a stranger’s <code>ci/test.sh</code>) in three HOME folders on ONE machine — a simulation; real isolation needs a separate machine, VM or container. Secrets are fake files (“gia”). ${TR}.`)}
${box('Controller Isolation page', 'Builds on the built-in node have the controller’s file access; JENKINS_HOME holds <b>credentials.xml</b> and the keys that decrypt it. The script “hacks” nothing — it reads what lies there.', 'do2')}` },

  { t: 'Other doors into the controller', body: `
${cmp(['Door into the controller', 'Why it is dangerous', 'How to close it'], [
    ['Builds on the built-in node', 'Can read and write Jenkins files', '0 executors, build only on agents'],
    ['Administer permission, Script Console', 'Can read every secret (4.3)', 'Very few people hold it (5.5)'],
    ['A shared library marked trusted', 'Runs outside the Groovy sandbox (2.6)', 'Lock down who can push to the library repo'],
    ['A vulnerability in Jenkins or a plugin', 'Needs no build at all', 'Update following advisories (5.3)'],
  ], { fs: 17, kw: 330, hm: ['#404040', R, G] })}
${box('CVE-2024-23897', 'Jenkins Security Advisory, 24 January 2024, rated <b>Critical</b>: arbitrary file read on the controller through the Jenkins CLI, which could lead to remote code execution. Patch the controller; expose it to no more people than needed.', 'do2')}
${icards([
    ['user', 'Builds run as SYSTEM', 'By default (Access Control for Builds): full power inside Jenkins. Authorize Project is not actively maintained.', P],
    ['key', 'Credential scope', '<b>System</b>: Jenkins’s own work (agent connection keys) — pipelines cannot take it. <b>Global</b>: jobs. Details 4.2.', B],
    ['shield', 'Agent → Controller control', 'Always on since 2.326: stops an agent attacking the controller — not a build attacking the agent.', O],
  ], 3)}` },

  { t: 'Fork PRs: “Trust” is not a wall', body: `
${cmp(['Trust level (GitHub Branch Source)', 'Which fork PRs may use their own Jenkinsfile', 'Note in the help text'], [
    ['Nobody', 'No fork PR', 'Strictest'],
    ['From users with Admin or Write permission', 'The fork owner has Admin or Write on the original repository', ok('Marked as the recommended policy')],
    ['Collaborators', 'Invited collaborators, even read-only ones', 'Wider than you expect'],
    ['Everyone', 'Every fork PR', bad('Warned as dangerous on public repositories')],
  ], { fs: 18, kw: 300, hm: ['#404040', B, O] })}
${flow([
    { t: '1 · A PR arrives', s: 'Jenkins creates a job', mau: B },
    { t: '2 · Trust check', s: 'PR’s or target’s Jenkinsfile', mau: O },
    { t: '3 · Pick by label', s: 'nobody asks “allowed?”', mau: N },
    { t: '4 · Run the PR’s code', s: './ci/test.sh from the PR', mau: R },
  ], { h: 104, fs: 18 })}
${capm('Branches inside the repository are not covered: whoever can push a branch already has write access.')}` },

  { t: 'A label picks a machine — nothing more', body: three(
    yml(`nodes:
  - name: built-in
    executors: 0
    labels: [built-in]
    keys: [credentials.xml]
  - name: agent-pr
    executors: 2
    labels: [linux, untrusted]
    keys: []
  - name: agent-deploy
    executors: 1
    labels: [linux, deploy]
    keys: [deploy_key]`, { fs: 15, hl: [13] }) + capm('nodes.yaml — a label is a sticker pipelines use to choose a machine'),
    jf(`pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'untrusted' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'deploy' }`, { fs: 14.5, hl: [5, 15] }) + capm('Jenkinsfile.main (first 15 lines) — Deploy runs <code>sh \'echo deploy\'</code>'),
    jf(`pipeline {
  agent { label 'deploy' }
  stages {
    stage('Test') {
      steps {
        sh 'cat ~/.ssh/deploy_key'
      }
    }
  }
}`, { fs: 15, hl: [2, 6] }) + capm('Jenkinsfile.pr-sua — edited in a PR') +
    box('The crux', 'The PR author gets to <b>choose the label</b>.', 'do2')) },

  { t: 'Whose Jenkinsfile, which machine?', body: `
${cmp(['Author of the PR', 'Policy: Everyone', 'Policy: From users with Admin or Write'], [
    ['fork, a stranger', bad('Jenkinsfile.pr-sua → deploy → agent-deploy → key: deploy_key'), ok('Jenkinsfile.main → untrusted → agent-pr → keys: none')],
    ['fork, owner has Write', bad('Jenkinsfile.pr-sua → deploy → agent-deploy → key: deploy_key'), bad('Jenkinsfile.pr-sua → deploy → agent-deploy → key: deploy_key')],
    ['branch in the same repo', bad('Jenkinsfile.pr-sua → deploy → agent-deploy → key: deploy_key'), bad('Jenkinsfile.pr-sua → deploy → agent-deploy → key: deploy_key')],
  ], { fs: 17, kw: 220, hm: ['#404040', R, O] })}
${capm(`node 03-label-khong-phai-quyen.mjs — SIMULATION of two rules only (who may use their own Jenkinsfile; a label picks a node with executors). Ignores the queue, Collaborators, node-restricting plugins. ${TR}.`)}
${two(box('Only one line is safe', 'A stranger’s fork under the strict level. Everywhere else, whoever edits the Jenkinsfile picks the machine holding the key. Write access ⇒ risk = a taken-over account or a deliberate insider.', 'lam'),
    box('Trap — “my Jenkinsfile forces PRs onto a separate agent”', 'The condition lives in a file a trusted author can edit. A label neither grants nor denies permission. The fence must be <b>out of the PR author’s reach</b>.', 'do2'))}` },

  { t: 'Fences that live outside the Jenkinsfile', body: `
${layers([
    { t: '1 · Two Jenkins instances', s: 'or do not build forks — the outside-PR Jenkins holds no valuable credential and has no link to deploy machines', i: 'server', mau: G },
    { t: '2 · Separate folders', s: 'the deploy key lives in a folder with only deploy jobs — not the PR build folder, not the Global store', i: 'folder', mau: B },
    { t: '3 · Restrict nodes', s: 'which jobs may use which node — the Controller Isolation page mentions the Job Restrictions plugin', i: 'lock', mau: O },
    { t: '4 · Strict Trust + review', s: 'Nobody or the recommended level; changes to the Jenkinsfile and <code>ci/</code> need an approver', i: 'eye', mau: P },
  ], { kw: 290 })}
${capm('From strongest (1) to most convenient (4).')}
${two(box('A real incident: Ultralytics', 'Official PyPI blog, <b>11 December 2024</b>: a supply chain attack through a compromised GitHub Actions workflow, then a PyPI token. Versions <b>8.3.41, 8.3.42, 8.3.45, 8.3.46</b> were affected and removed.', 'do2'),
    box('Not Jenkins, not a PyPI bug', 'The lesson holds for every CI platform: a pipeline holding a <b>publishing token is a target</b>.', 'lam'))}` },

  { t: 'One-off agents: a clean machine per build', body: `
${persist()}
${capm(`node 02-agent-ban.mjs — each “agent” is a HOME folder, the sh commands really run. ${TR}.`)}
${two(box('Read it carefully', 'The release build has no wrong line, the stranger PR was never merged — and the package still contains foreign code. Leftovers hide in home, workspace, library cache, Docker images, running processes.', 'do2'),
    box('Ephemeral means', 'Create a new agent for <b>one</b> build and delete it afterwards. A staged scene: real poisoning paths differ, the mechanism is the same.', 'xanh'))}` },

  { t: 'What is really new on each build?', body: `
${cmp(['Kind', 'What is new on each build', 'What survives'], [
    ['Fixed agent (SSH, lab 0.1)', 'Almost nothing', bad('Home, workspace, cache, tools')],
    ['agent { docker } on a fixed agent (3.1)', 'The file system inside the container', 'Workspace, cache volumes, images on the daemon, the agent machine itself'],
    ['Docker plugin (a Docker cloud)', 'The whole agent: one container, one build, removed', 'The Docker host below, volumes you attach'],
    ['Kubernetes pod (3.2)', 'The whole pod', 'The cluster node, persistent volumes you attach'],
    ['A new virtual machine per job', 'The whole operating system', ok('Only what you deliberately push outside')],
  ], { fs: 17, kw: 320, hm: ['#404040', G, R] })}
${two(box('Trap — “agent { docker } = a clean machine”', 'Only the container file system is new. Workspace and cache volumes remain; with docker.sock or privileged it reaches the daemon’s machine. PR and release builds must not share a cache volume.', 'do2'),
    box('Must use a fixed agent?', 'Cleaning the workspace (2.5) avoids stale files — but not home or background processes, and malicious code runs <b>before</b> cleanup. Cleaning is hygiene, not isolation. GitHub: reused hardware can still leak.', 'lam'))}` },

  { t: 'Step by step: see the leftovers', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Dau vet') {
      steps {
        sh 'cat "$HOME/dau-vet" 2>/dev/null || echo "chua co dau vet"'
        sh 'echo "build $BUILD_NUMBER da o day" >> "$HOME/dau-vet"'
      }
    }
  }
}`, { fs: 14, hl: [6, 7] }) + capm('Pipeline job <b>dau-vet</b> in the lab 0.1 Jenkins — Jenkinsfile.dau-vet (“dau vet” = trace).'),
    cmp(['Build', 'You should see (not run in the lesson)'], [
      ['#1', '<code>chua co dau vet</code> (“no trace yet”)'],
      ['#2', 'the line written by the <b>previous</b> build — workspace and job did nothing to carry it over'],
    ], { fs: 18, kw: 80, hm: ['#404040', B] }) +
    box('Done when', 'A later build reads the trace of an earlier one. Then remove it with <code>sh \'rm -f "$HOME/dau-vet"\'</code>.', 'xanh') +
    box('This is persistence', 'Malicious code leaves something that keeps acting in later builds.', 'do2'), 'r64') },

  { t: 'Egress: stolen data still has to leave', body: `
${cmp(['node 04-mang-ra.mjs', 'Result'], [
    ['well-behaved build (reads http_proxy) → kho-goi.test', ok('goi npm (HTTP 200)')],
    ['well-behaved build → ke-gian.test', ok('bi chan — blocked (HTTP 403)')],
    ['attacker code: ignores the proxy, connects directly', bad('da nhan — received (HTTP 200)')],
    ['times the attacker’s server got data', bad('1')],
  ], { fs: 16, kw: 470, hm: ['#404040', B] })}
${capm(`Real curl and HTTP servers on 127.0.0.1 (ports 20440–20442); kho-goi.test = “package store”. ${TR}.`)}
${two(flow([
    { t: 'Untrusted agent', s: 'sealed network only', mau: R },
    { t: 'Proxy', s: 'forwards to allowlist', mau: O },
    { t: 'Outside', s: 'registries, Git', mau: G },
  ], { w: 536, h: 104, fs: 17 }) +
    box('An environment variable is a request', 'Attacker code only ignores it. The wall must be the <b>network</b>, which code in the container cannot change.', 'do2'),
    box('Why egress', 'Code calls out to send secrets home, fetch tools, probe the network; cloud metadata (<code>169.254.169.254</code>) may hand out keys.', 'lam') +
    box('An allowlist is not a seal', 'Data can leave via an allowed destination (a Git push, a package) or inside DNS. Untrusted agents still hold <b>no keys</b>.', ''))}` },

  { t: 'See the wall with Docker', body: `
${yml(`name: jgc-egress
x-thu: &thu
  image: node:22-bookworm-slim
  command:
    - node
    - -e
    - "fetch('https://example.com').then(r => console.log('RA DUOC', r.status)).catch(e => console.log('BI CHAN', e.cause?.code))"

services:
  mang-thuong:
    <<: *thu
  mang-kin:
    <<: *thu
    networks: [kin]

networks:
  kin:
    internal: true`, { fs: 12, hl: [14, 18] })}
${capm('compose.egress.yaml — two identical containers, one on a network declared <code>internal: true</code>. “RA DUOC” = got out, “BI CHAN” = blocked.')}
${two(sh(`$ docker compose -f compose.egress.yaml up
$ docker compose -f compose.egress.yaml down
$ docker run --rm --network none node:22-bookworm-slim \\
    node -e "console.log(Object.keys(require('node:os').networkInterfaces()))"`, { title: 'reference — thu-mang.sh (not run)', fs: 10.5 }),
    cmp(['You should see', ''], [
      ['mang-thuong', ok('RA DUOC') + ' + status code'],
      ['mang-kin', bad('BI CHAN') + ' + error code'],
      ['--network none', 'only loopback (<code>lo</code>)'],
    ], { fs: 15.5, kw: 160, hm: ['#404040', G] }))}` },

  { t: 'Kubernetes: close all, reopen paths', body: two(
    yml(`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: chan-mang-ra
  namespace: jenkins-agents
spec:
  podSelector: {}
  policyTypes: [Egress]`, { fs: 15, hl: [7, 8] }) + capm('chan-mang-ra.yaml — no <code>egress:</code> section = no way out for any pod in jenkins-agents.') +
    box('Expected (not run)', 'If the network plugin supports NetworkPolicy, a new agent pod cannot call out — including <b>DNS</b> and the <b>connection back to Jenkins</b>. If not, the policy has no effect. Test a call; “apply succeeded” proves nothing.', 'do2'),
    layers([
      { t: '0 · Close all', s: 'chan-mang-ra: no pod in jenkins-agents has a way out', i: 'lock', mau: R },
      { t: '1 · Open DNS', s: 'to kube-system, port 53 over UDP and TCP — names → IPs', i: 'search', mau: B },
      { t: '2 · Jenkins', s: 'back to the controller’s HTTP port (e.g. 8080), or the build waits', i: 'plug', mau: G },
      { t: '✕ · The rest', s: 'stays closed, internet and registries included, until you add exactly that one', i: 'x', mau: '#808080' },
    ], { kw: 0 }) + capm('Each dash under <code>egress:</code> is one path; <code>to</code> and <code>ports</code> must both match; any one path is enough.'), 'r46') },

  { t: 'cho-phep-ra.yaml, then test it', body: two(
    yml(`  egress:
    # 1) Name lookups (DNS): port 53, both UDP and TCP, to namespace kube-system
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
    # 2) Connect back to Jenkins: here the controller runs in namespace jenkins
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: jenkins
      ports:
        - { protocol: TCP, port: 8080 }`, { fs: 13, hl: [3, 11] }) + capm('cho-phep-ra.yaml — same header as chan-mang-ra (name <code>cho-phep-ra</code>), plus this <code>egress:</code>. NOT RUN; apply <b>together</b> with chan-mang-ra.yaml: allow rules add up.'),
    cmp(['Adapt', 'How'], [
      ['Controller<br>outside', 'As in the 3.2 lab: path 2 uses <code>- ipBlock: { cidr: &lt;Jenkins-IP&gt;/32 }</code>'],
      ['Port', 'WebSocket: HTTP port only; inbound TCP agent: also that port (commonly 50000)'],
      ['DNS', 'A DNS cache on each node may not match “all of kube-system”'],
    ], { fs: 15, kw: 100, hm: ['#404040', O] }) +
    box('thu-pod.sh — expected (not run)', 'A scratch pod: example.com ⇒ <b>BI CHAN</b>; Jenkins ⇒ <b>RA DUOC</b>. Both BI CHAN ⇒ recheck DNS/Jenkins paths (<code>ENOTFOUND</code>, <code>EAI_AGAIN</code>). A block alone proves nothing.', 'xanh'), 'r64') },

  { t: 'The same ideas on GitLab CI', body: two(
    yml(`stages: [test, deploy]

test:
  stage: test
  tags: [untrusted]
  image: node:22-bookworm-slim
  script:
    - ./ci/test.sh

deploy:
  stage: deploy
  tags: [deploy]
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
  script:
    - echo deploy`, { fs: 12, hl: [5, 12, 13] }) + capm('.gitlab-ci.yml (GitLab CI from 6.3). Expected (not run): only an <b>untrusted</b> runner takes test; deploy: default branch only, manual.') +
    box('Easy to click by mistake', 'A fork MR’s pipeline run in the parent project gets the parent’s secrets.', 'do2'),
    `<div style="font-size:18px;font-weight:800;color:#404040">Tags and rules live in an editable file. The real fences are settings:</div>` +
    icards([
      ['server', 'Protected runner', 'Guards the deploy machine: takes only jobs of protected branches and tags.', B],
      ['key', 'Protected variable', 'Guards the key: only in protected-branch/tag pipelines (MR pipelines only if enabled). Never in the repo.', G],
      ['shield', 'Protected environment', 'Limits who may deploy (Premium and Ultimate). <code>environment: production</code> alone only names it.', O],
    ], 1), 'r46') },

  { t: 'Jenkins · GitLab CI · GitHub Actions', body: `
${cmp(['Need', 'Jenkins', 'GitLab CI', 'GitHub Actions'], [
    ['Choose a machine (not a permission)', 'label', 'tags', 'runs-on'],
    ['Keep the deploy machine from foreign branches', 'Restrict nodes, split folders or Jenkins instances', 'Protected runner (optionally MR pipelines too)', 'Runner groups, environments with approval'],
    ['Where the deploy key is kept', 'Folder credentials or a separate Jenkins', 'Protected variables; protected environment (tier dependent)', 'Secrets tied to an environment with protection rules (plan dependent)'],
    ['PR / MR from a fork', 'Trust picks the Jenkinsfile; the build still runs', 'By default runs in the fork project, with the fork’s variables', 'pull_request from a fork: no secrets by default (restricted GITHUB_TOKEN); pull_request_target differs'],
    ['Clean machine per job', 'Docker plugin, Kubernetes pods', 'Autoscaling, one job per machine; docker executor is container-level only', 'GitHub’s runners; JIT, ephemeral self-hosted'],
  ], { fs: 15.5, kw: 220, hm: ['#404040', N, P, B] })}
${box('GitLab runner security page', 'Shell executor only for trusted builds · a privileged job could gain root on the host · runners in their own network segment · filter access to cloud metadata endpoints.', 'lam')}` },

  { t: 'What if… and cuongthai.com', body: two(
    cmp(['If', 'Then'], [
      ['Private repo,<br>only your team', 'Lower risk, not zero: a malicious npm package running a script during <code>npm ci</code> is stranger code too'],
      ['Only one machine<br>for an agent', 'No outside PRs on it; do not share it with deploys'],
      ['Blocking the network<br>turns builds red', 'Read the proxy log, add exactly that destination — do not reopen everything'],
      ['You suspect a build<br>stole secrets', 'Every secret that agent could see is leaked: rotate at the issuer, destroy the agent. Deleting logs is not enough'],
    ], { fs: 16, kw: 190, hm: ['#404040', B] }),
    box('cuongthai.com today', 'Images built at home, VPS only pulls and swaps, deploy is a hand-run script, secrets in <code>.env</code> on the VPS, one person pushes. Three zones with Jenkins: not needed yet.', 'lam') +
    box('Already paid for: 10 October 2026', 'Tests and dev on a personal machine with <b>real R2 keys</b> left junk in the production bucket — <b>98 files</b> removed by hand; one run sent real email. No attacker. Fix: a <b>sandbox</b> outside production = “grant no keys, block the way out”.', 'do2')) },

  { t: 'Companies, and the interview', body: `
${icards([
    ['lock', 'Controller', '0 executors on built-in; few Administer; patched on advisories.', B],
    ['layers', 'Two pools', 'PR pool apart from release pool, often one-off agents.', O],
    ['key', 'Keys apart', 'Production keys in a separate folder or Jenkins; deploys approved.', G],
    ['net', 'Allowlist', 'Agent networks allowlisted; packages via an internal repo.', P],
  ], 4)}
${cmp(['Level', 'Question → sample answer', 'Common mistake'], [
    ['Intern', 'Why not build on the controller? → it holds credentials and configuration; a build there reads Jenkins files. 0 executors. (Safe then? No: admin, trusted libraries, plugin bugs)', 'Only “so it is not slow”'],
    ['1–2 yrs', 'Must build fork PRs? → separate one-off agent, no credentials, no shared cache, egress blocked, strict Trust', 'Thinking Trust is an approval step'],
    ['1–2 yrs', 'Does agent { docker } isolate? → clean toolbox, not a one-off agent; with docker.sock it holds the machine', 'Treating a container as a VM'],
    ['3+ yrs', 'Malicious PR must not get the prod key → no key within reach, machine does not survive, egress minimal; + detection, rotation plan', 'Relying on log masking'],
  ], { fs: 17, kw: 80, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>A build runs code: assume that code can <b>take over the build machine</b></li>
<li>The controller holds every secret: <b>0 executors</b> first, then admin rights, trusted libraries, patches</li>
<li><b>Trust</b> only picks a Jenkinsfile; a <b>label</b> only picks a machine — neither is a permission</li>
<li><b>One-off agents</b> cut persistence; <code>agent { docker }</code> is not one of them</li>
<li>A proxy variable does not stop malicious code: block <b>egress</b> in the network and test it</li>
</ul>
${box('Next', '<b>4.1 — If you took GitHub Actions and Web Security: secrets recap</b> (Chapter 4 — Credentials and secrets).', 'lam')}` },
]);
