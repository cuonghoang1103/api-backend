/**
 * jgc-00-1 — Jenkins & GitLab CI · Section 0 · Lesson 0.1 "Lab setup: Jenkins in Docker, a GitLab.com project and a local
 * GitLab Runner" (slide EN, khuôn PG kiểu FU, 09/12/2026). Bài DẠY (không phải bài lab chấm).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-0-1) — bản chữ EN: slide-jgc/src/jgc-0-1-lab.txt.
 * Output thật chép từ bài (01-repo.sh, 02-smoke.mjs, 03-soi-compose.mjs, 04-tag.mjs) — nhãn tiếng Việt vẽ lại tiếng Anh, giữ
 * nguyên số / tên / mã HTTP. docker compose / git push / gitlab-runner: bài KHÔNG chạy ⇒ "reference", chỉ ghi điều bài nói sẽ thấy.
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, ic, icards, cmp, layers, steps, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-00-1', code: 'JGC 0.1', title: 'Lab setup: Jenkins, GitLab.com and a Runner', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, nhiều dòng chữ. */
const flowM = (items, { w = 1110, h = 170, fs = 21, sfs = 16, gap = 44 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmC" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    if (it.i) s += ic(it.i, { x: x + 14, y: 15, s: 30, m });
    s += `<text x="${x + (it.i ? 52 : bw / 2)}" y="38" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    let y = 68;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmC)"/>`;
  });
  return s + '</svg>';
};

/* Bức tranh lab: máy bạn (3 container + volume) và GitLab.com. */
const labMap = () => {
  const W = 1110, H = 300;
  const cont = (x, w, t, s1, s2, m, icn) => `<rect x="${x}" y="78" width="${w}" height="110" rx="12" fill="#fff" stroke="${m}" stroke-width="2.6"/>` +
    ic(icn, { x: x + 12, y: 90, s: 30, m }) + `<text x="${x + 50}" y="112" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 14}" y="146" font-size="15.5" fill="#444">${esc(s1)}</text><text x="${x + 14}" y="168" font-size="15.5" fill="#444">${esc(s2)}</text>`;
  const vol = (x, y, t, m) => `<ellipse cx="${x}" cy="${y}" rx="62" ry="9" fill="${m}22" stroke="${m}" stroke-width="2"/><path d="M${x - 62},${y} v28 a62,9 0 0 0 124,0 v-28" fill="${m}22" stroke="${m}" stroke-width="2"/>` +
    `<text x="${x}" y="${y + 26}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${m}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="lmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  s += `<rect x="2" y="30" width="780" height="266" rx="16" fill="#fafafa" stroke="#9a9a9a" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += ic('laptop', { x: 16, y: 38, s: 28, m: '#555' }) + `<text x="52" y="60" font-size="18" font-weight="800" fill="#555">Your machine — Docker Compose project jgc-lab</text>`;
  s += cont(20, 230, 'jenkins', 'the controller (dispatch desk)', 'port 127.0.0.1:8080 only', B, 'server');
  s += cont(290, 210, 'agent', 'a driver; Git, curl, Node 22', 'no published port', G, 'cpu');
  s += cont(540, 225, 'runner', 'casual worker at the board', 'outbound only', P, 'robot');
  s += `<line x1="252" y1="133" x2="286" y2="133" stroke="${N}" stroke-width="3" marker-end="url(#lmA)"/><text x="269" y="215" text-anchor="middle" font-size="14" font-weight="700" fill="${N}">SSH</text>`;
  s += vol(135, 222, 'jenkins_home', B) + vol(610, 222, 'runner_config', P);
  s += `<rect x="680" y="214" width="92" height="40" rx="8" fill="#fbe1de" stroke="${R}" stroke-width="2"/><text x="726" y="239" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">docker.sock</text>`;
  // GitLab.com
  s += `<rect x="850" y="60" width="258" height="170" rx="18" fill="${P}12" stroke="${P}" stroke-width="2.6"/>` + ic('cloud', { x: 866, y: 72, s: 34, m: P }) +
    `<text x="910" y="97" font-size="21" font-weight="800" fill="${P}">GitLab.com</text>` +
    `<text x="868" y="130" font-size="15.5" fill="#444">private project labflow:</text><text x="868" y="152" font-size="15.5" fill="#444">code, Jenkinsfile,</text><text x="868" y="174" font-size="15.5" fill="#444">.gitlab-ci.yml, job board</text>`;
  s += `<line x1="767" y1="110" x2="846" y2="110" stroke="${G}" stroke-width="3" marker-end="url(#lmA)"/><text x="808" y="100" text-anchor="middle" font-size="13.5" font-weight="700" fill="${G}">asks</text>`;
  s += `<line x1="846" y1="160" x2="790" y2="160" stroke="${R}" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#lmA)"/><text x="816" y="150" text-anchor="middle" font-size="20" font-weight="800" fill="${R}">✗</text><text x="818" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="${R}">cannot</text><text x="818" y="198" text-anchor="middle" font-size="13" font-weight="700" fill="${R}">call in</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Section 0 — Why Jenkins and GitLab CI', bai: '0.1' }, [
  { cover: true, t: 'Lab setup: Jenkins in Docker,<br>GitLab.com and a Runner', sub: 'A good lab is one you can delete, restart —<br>and lose no data.' },

  { t: 'The picture: three containers, one project online', body: `
${labMap()}
${two(box('What you have at the end', 'LabFlow on GitLab.com, plus <b>one Jenkins job</b> and <b>one GitLab pipeline</b> that both run against it — without turning your laptop into an open door.', 'xanh'),
    box('Already covered — Docker 7.2 / 8.2', 'Removing a container loses what it wrote inside ⇒ keep data in a <b>volume</b>; a published port with no address is reachable by the <b>whole network</b>.', 'lam'))}` },

  { t: 'What you need, and the folder tree', body: `
${sh(`jgc-lab/
  lab/                  your machine's infrastructure, NOT pushed to GitLab
    compose.yaml
    agent/Dockerfile
    chuan-bi.sh
  labflow/              the sample repo for the WHOLE COURSE, pushed to GitLab
    package.json  Dockerfile  .gitignore  .dockerignore
    src/dat-phong.mjs  src/server.mjs  test/dat-phong.test.mjs
    ci/test.sh  ci/smoke.sh
    Jenkinsfile  .gitlab-ci.yml  .github/workflows/ci.yml
  01-repo.sh  02-smoke.mjs  03-soi-compose.mjs  04-tag.mjs  compose-xau.yaml`, { title: 'folder tree', fs: 12.5, hl: [2, 6] })}
${two(cmp(['Tool', 'Check with', 'Note'], [
      ['Docker Desktop / Engine', 'docker compose version', 'must be running'],
      ['Node 22 or newer', 'node --version', 'runs LabFlow + check programs'],
      ['Git, curl, ssh-keygen', 'git --version', 'on Windows: inside WSL'],
      ['shellcheck, actionlint', 'shellcheck --version', 'linters'],
      ['GitLab.com account (free)', 'you can sign in', 'may ask to verify identity'],
    ], { fs: 15, kw: 200, hm: ['#404040', B, G] }),
    box('lab/ apart from labflow/ — on purpose', '<code>lab/</code> will hold a <b>private key</b>. Inside the repo, one <code>git add .</code> would publish it.', 'do2') +
    box('Why Compose?', 'One readable file, not three long <code>docker run</code> commands.', 'lam'), 'r64')}` },

  { t: 'LabFlow: a tiny app for the whole course', body: two(
    sql(`const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  // ... tra(ma, than) writes JSON with status code ma
  if (url.pathname === '/health') return tra(200, { ok: true });
  if (url.pathname === '/api/phong') return tra(200, lich);
  if (url.pathname === '/api/trung') {
    // ... phong, tu, den from the query string
    return tra(200, { trung: lich.some((l) => trungLich(l, moi)) });
  }
  return tra(404, { loi: 'khong co route' });
});
// Listens on this machine only by default; inside a container set HOST=0.0.0.0
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');`, { lang: 'javascript', fs: 13, hl: [4, 5, 6, 13] }) +
    `<p class="nho" style="margin:0">Excerpt of <code>src/server.mjs</code> (“// …” = lines left out). <code>dat-phong.mjs</code>, its test and <code>ci/test.sh</code> are unchanged from 0.S1.</p>`,
    layers([
      { t: '/health', s: 'is the app alive?', i: 'heart', mau: G },
      { t: '/api/phong', s: 'the rooms (phong = room)', i: 'list', mau: B },
      { t: '/api/trung', s: 'does a booking clash? (trung = clash)', i: 'search', mau: O },
    ], { kw: 0 }) +
    sql(`FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]`, { lang: 'dockerfile', fs: 13 }) + `<p class="nho" style="margin:0">Dockerfile — used from chapter 8. Smoke test = does it come up and answer?</p>`, 'r64') },

  { t: 'Three pipeline files, one set of scripts', body: three(
    `<div class="tcap">Jenkinsfile — needs label <code>linux</code></div>` + jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
  }
}`, { fs: 13.5, hl: [2] }),
    `<div class="tcap">.gitlab-ci.yml — needs tag <code>jgc-lab</code></div>` + yml(`stages: [test, smoke]
default:
  image: node:22
  tags: [jgc-lab]
test:
  stage: test
  script:
    - ./ci/test.sh
smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh`, { fs: 13.5, hl: [4] }) + box('All three', 'only call scripts in <code>ci/</code>.', 'xanh'),
    `<div class="tcap">.github/workflows/ci.yml — the original</div>` + yml(`name: ci
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh`, { fs: 13.5 }) + `<p class="nho" style="margin:0">Chapter 9 compares against it.</p>`) },

  { t: 'Check the repo before pushing: 01-repo.sh', body: two(
    sh(`$ chmod +x 01-repo.sh labflow/ci/*.sh && ./01-repo.sh
--- permissions Git recorded for ci/ (100755 = executable)
100755 ci/smoke.sh
100755 ci/test.sh
--- number of files that will reach GitLab: 12
--- files held back by .gitignore
.gitignore:4:*.key  ->  jenkins_agent.key
--- lint
shellcheck: 0 warnings
actionlint: 0 errors
== test LabFlow @ 0000000 ==
..
== xong ==`, { title: 'real output · macOS arm64, Node 26.8.1 · Vietnamese headings translated', fs: 14.5, hl: [3, 4, 7] }),
    `<div class="tcap">It works on a temporary COPY, never the real repo</div>` +
    steps(['Copy to a temp folder, <code>git init</code>', 'Drop a <b>fake key</b> <code>jenkins_agent.key</code>', '<code>git add .</code> + <code>--chmod=+x</code>', 'List modes, files, ignored; lint; test']) +
    box('Read three things', '<b>100755</b>: Linux CI can run it · the fake key was held back by <code>*.key</code> · two dots = two passing tests.', 'xanh') +
    box('But', '.gitignore matches by <b>name</b> only: a key with another name still slips through.', 'do2'), 'r64') },

  { t: 'The smoke test catches a stale build', body: `
${sh(`hong=0
for duong in /health /api/phong "/api/trung?phong=A1&tu=8&den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done
if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG"
  exit 1
fi
echo "SMOKE OK"`, { title: 'ci/smoke.sh — the check loop (without BASE_URL it starts and stops the app itself) · HONG = broken', fs: 13.5 })}
${three(sh(`200 /health
200 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE OK
exit code: 0`, { title: '--- current build (app started by the script)', fs: 14 }),
    sh(`200 /health
404 /api/phong
404 /api/trung?phong=A1&tu=8&den=10
SMOKE HONG
exit code: 1`, { title: '--- old build already running', fs: 14, hl: [2, 3, 4] }),
    box('cuongthai.com, 02/07/2026', 'An old half-built image lacked <code>/api/v1/gifs</code> ⇒ 404. Now every deploy smoke-tests core GET routes.', 'lam'))}
<p class="nho" style="margin:0"><code>node 02-smoke.mjs</code>, real output, Vietnamese translated. Ports 20410 / 20411; the 2nd is a fake server with only /health. Checking only /health would have let it through. Like flicking lights + horn before riding off: catches the <b>obviously broken</b>.</p>` },

  { t: 'Create the GitLab.com project and push', body: two(
    sh(`$ git init -b main
$ git add .
$ git update-index --chmod=+x ci/test.sh ci/smoke.sh
$ git status --short          # read the list before committing
$ git commit -m "LabFlow: app mau va ba pipeline"
$ git remote add origin https://gitlab.com/TEN_CUA_BAN/labflow.git
$ git push -u origin main`, { title: 'reference — not run (no push to external services) · inside jgc-lab/labflow', fs: 14.5, hl: [4] }) +
    steps(['GitLab.com → new <b>blank</b> project <code>labflow</code>, <b>Private</b>, README unticked', 'Replace <code>TEN_CUA_BAN</code> with your namespace, e.g. <code>an-nguyen</code> ⇒ <code>https://gitlab.com/an-nguyen/labflow.git</code>']),
    box('You should see', 'HTTPS asks for a password ⇒ use a <b>personal access token</b> with repository write, or switch to SSH (Git 5.2). The first pipeline <b>waits</b> — your runner does not exist yet.', 'lam') +
    box('Done when', 'The project page shows all the files, with <b>no lab/ folder</b> and <b>no key file</b>.', 'xanh') +
    box('Commit message', '“app mau va ba pipeline” = sample app and three pipelines.', ''), 'r64') },

  { t: 'lab/compose.yaml: Jenkins LTS, agent, runner', body: `
${two(yml(`name: jgc-lab
services:
  jenkins:
    image: jenkins/jenkins:2.580.3-jdk21
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - jenkins_home:/var/jenkins_home
  agent:
    build: ./agent
    restart: unless-stopped
    environment:
      JENKINS_AGENT_SSH_PUBKEY: \${JENKINS_AGENT_SSH_PUBKEY}`, { fs: 13.5, hl: [4, 7, 9] }),
    yml(`  runner:
    image: gitlab/gitlab-runner:alpine-v19.6.2
    restart: unless-stopped
    volumes:
      - runner_config:/etc/gitlab-runner
      - /var/run/docker.sock:/var/run/docker.sock
volumes:
  jenkins_home:
  runner_config:`, { fs: 13.5, hl: [2, 6] }) +
    box('Pinned LTS', '<b>2.580.3-jdk21</b> — newest LTS at writing time (released 25/11/2026, read 08/12/2026). Open the changelog; take a newer one if there is.', 'lam'))}
${icards([
    ['lock', '127.0.0.1 only', '127.0.0.1:8080:8080 — not the café Wi-Fi', G],
    ['db', 'jenkins_home volume', 'jobs, history, plugins, accounts, credentials', B],
    ['x', 'No port 50000', 'for inbound TCP agents; the lab uses SSH', GR],
    ['warn', 'docker.sock', 'runner only — the price comes later', R],
  ], 4)}` },

  { t: 'The agent image and its SSH key pair', body: two(
    sql(`FROM node:22-bookworm-slim AS node
FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update \\
 && apt-get install -y --no-install-recommends git curl \\
 && rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm`, { lang: 'dockerfile', fs: 13, hl: [2, 6] }) +
    `<p class="nho" style="margin:0">lab/agent/Dockerfile — Node 22 copied in, because the Jenkinsfile runs <code>node</code> directly on the agent.</p>` +
    sh(`#!/usr/bin/env bash
# Run inside jgc-lab/lab, BEFORE docker compose up
set -euo pipefail
mkdir -p khoa
if [ ! -f khoa/jenkins_agent ]; then
  ssh-keygen -t ed25519 -N '' -C jgc-lab-agent -f khoa/jenkins_agent
fi
printf 'JENKINS_AGENT_SSH_PUBKEY=%s\\n' "$(cat khoa/jenkins_agent.pub)" > .env
printf 'khoa/\\n.env\\n' > .gitignore
echo "Đã tạo khoa/jenkins_agent (khoá RIÊNG) và .env (khoá CÔNG KHAI)."`, { title: 'lab/chuan-bi.sh (“prepare”) — tried in a temp folder: creates khoa/, .env, .gitignore', fs: 13, hl: [6] }),
    icards([
      ['lock', 'Public key = a lock', 'You fit it on the agent’s door: <code>.env</code> → JENKINS_AGENT_SSH_PUBKEY.', G],
      ['key', 'Private key = the key', 'Only the controller holds it: <code>khoa/jenkins_agent</code>.', B],
    ], 1) +
    box('No passphrase', 'Keeps the lab simple — do not use this key anywhere else.', 'do2') +
    box('Script message (translated)', '“Created khoa/jenkins_agent (PRIVATE key) and .env (PUBLIC key).” khoa = key.', 'lam'), 'r64') },

  { t: 'Inspect the Compose file before starting it', body: two(
    yml(`services:
  jenkins:
    image: jenkins/jenkins:latest
    privileged: true
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock`, { fs: 13.5 }) + `<p class="nho" style="margin:0"><code>compose-xau.yaml</code> (“bad compose”) — the kind you get by copying in a hurry.</p>` +
    box('03-soi-compose.mjs', 'Reads the file with js-yaml and checks a few rules for this lab. <b>Not</b> a security scanner.', 'lam'),
    vsd(`<div style="font-family:Menlo,monospace;font-size:14.5px;line-height:1.5">== compose-xau.yaml<br>jenkins: jenkins/jenkins:latest<br>✗ image not pinned to a version<br>✗ privileged: true<br>✗ port 8080:8080 open to the whole network,<br>&nbsp;&nbsp;not just your machine<br>✗ port 50000:50000 open to the whole network,<br>&nbsp;&nbsp;not just your machine<br>✗ no named volume for /var/jenkins_home<br>✗ docker.sock mounted on a service that<br>&nbsp;&nbsp;does not need it<br><b>error count: 6</b></div>`,
      `<div style="font-family:Menlo,monospace;font-size:14.5px;line-height:1.5">== lab/compose.yaml<br>jenkins: jenkins/jenkins:2.580.3-jdk21<br>agent: (built locally)<br>runner: gitlab/gitlab-runner:alpine-v19.6.2<br>! keeps docker.sock: accepted for a<br>&nbsp;&nbsp;one-person lab<br><b>error count: 0</b></div>`, '✗ compose-xau.yaml', '✓ lab/compose.yaml') +
    `<p class="nho" style="margin:0">Real output, Vietnamese translated (same rules, same order, same counts).</p>`, 'r46') },

  { t: 'Start the lab and unlock Jenkins', body: `
${sh(`$ bash chuan-bi.sh
$ docker compose up -d --build
$ docker compose ps
$ docker compose exec agent node --version
$ docker compose exec agent git --version
$ docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword`, { title: 'reference — not run in the lesson (the authoring machine does not use Docker for this course) · from jgc-lab/lab', fs: 14.5, hl: [6] })}
${two(box('You should see', 'First run is slow (downloads, builds the agent); <code>ps</code> lists <b>three</b> running services; Node <b>v22…</b> and a Git version. Done when <code>http://localhost:8080</code> shows <b>“Unlock Jenkins”</b>. Port 8080 taken? <code>127.0.0.1:8081:8080</code>.', 'xanh') +
    box('The initial password', 'Whoever can read it is the installer — like the code slip in a new safe: use it, then switch to your own key. Do not screenshot it into a group chat.', 'do2'),
    steps(['<b>Unlock Jenkins</b> — paste the initial password, Continue', '<b>Install suggested plugins</b> — enough for the lab; needs network', '<b>Create First Admin User</b> — your own strong password; do not skip it', '<b>Jenkins URL</b> — keep the localhost address, Start using Jenkins']))}` },

  { t: 'Lock the sign-up door', body: `
${cmp(['Manage Jenkins → Security', 'Must be', 'If it is wrong'], [
    ['Allow users to sign up', '<b>Unticked</b>', 'anyone who reaches the page creates an account; with “logged in means full control” they become an <b>administrator</b>'],
    ['Authorization', '<b>Logged-in users can do anything</b>', '“Anyone can do anything” gives everyone full control with <b>no sign-in</b>'],
    ['Allow anonymous read access', '<b>Unticked</b>', 'people who are not signed in can view jobs and build logs'],
  ], { fs: 19, kw: 300, hm: ['#404040', G, R] })}
${two(box('Per the setup wizard’s source code', 'Installing through the wizard leaves self sign-up and anonymous read <b>already off</b>. Check anyway: the Jenkins you inherit at work may have been installed differently, or someone turned them on.', 'lam'),
    box('“Logged-in users can do anything”', 'Only suits a server where <b>every account is you</b>. Per-team permissions: lesson 5.5.', 'do2'))}
${flowM([
    { t: 'Reach the page', i: 'net', mau: GR, l: ['anyone on the network'] },
    { t: 'Sign up', i: 'user', mau: O, l: ['if sign-up is ticked'] },
    { t: 'Full control', i: 'warn', mau: R, l: ['logged in = admin'] },
  ], { h: 104, fs: 19, sfs: 15 })}` },

  { t: 'Connect the SSH agent', body: two(
    cmp(['Nodes → New Node', 'agent1'], [
      ['Type', 'Permanent Agent'],
      ['Executors', '1 — one free seat in a car'],
      ['Remote root dir', '/home/jenkins/agent'],
      ['Labels', '<b>linux</b>'],
      ['Launch method', 'Launch agents via SSH (else install SSH Build Agents plugin)'],
      ['Host', '<b>agent</b> — the Compose service name, not localhost'],
      ['Credentials', 'jgc-agent-key'],
      ['Host Key Verification', 'Manually provided key'],
    ], { fs: 15.5, kw: 170, hm: ['#404040', B] }),
    box('First: Manage Jenkins → Credentials (global)', 'Kind <b>SSH Username with private key</b> · ID <code>jgc-agent-key</code> · Username <code>jenkins</code> · Enter directly: the whole of <code>lab/khoa/jenkins_agent</code> (the file without <code>.pub</code>).', 'lam') +
    sh(`$ docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub`, { title: 'reference — expect one line starting ssh-ed25519', fs: 13.5 }) +
    box('Host key', 'The SSH server’s identity key: the controller knows it reached the <b>right</b> agent, not an impostor.', '') +
    box('Done when', 'agent1’s log: “Agent successfully connected and online”; the node list shows <b>agent1 online</b>.', 'xanh'), 'r46') },

  { t: 'The host key changes — and the executor order', body: `
${two(box('Recreating the agent container changes the host key', 'The key lives <b>inside</b> the container, not in a volume (README of jenkins/ssh-agent). Happens after <code>down</code> + <code>up -d</code>, or when Compose replaces the container. Jenkins holds the old key ⇒ <b>agent1 goes offline</b>. <code>stop</code> + <code>start</code> keeps it.', 'do2'),
    steps(['<b>Get the new key</b>: <code>docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub</code>', '<b>Paste it</b>: Nodes → agent1 → Configure → “Manually provided key”, Save', '<b>Reconnect</b>: Relaunch agent if needed, then read the log']))}
${vsd('<p style="margin:0;font-size:20px">Set the built-in node to <b>0 executors first</b>, connect the agent later ⇒ builds <b>queue forever</b> with nobody to take them.</p>',
      '<p style="margin:0;font-size:20px">Agent <b>online first</b>, then Built-In Node → Configure → Number of executors = <b>0</b>.</p>', '✗ Wrong order', '✓ Right order')}
${flowM([
    { t: 'Fresh install', i: 'warn', mau: R, l: ['builds can run on the', 'controller, next to secrets'] },
    { t: 'agent1 online', i: 'check', mau: G, l: ['label linux,', '1 executor'] },
    { t: 'Built-in → 0', i: 'shield', mau: B, l: ['the controller only', 'coordinates (1.2, 3.3)'] },
  ], { h: 120, fs: 19, sfs: 15 })}` },

  { t: 'The first Jenkins job reads the Jenkinsfile', body: two(
    flowM([
      { t: 'Deploy token', i: 'key', mau: P, l: ['GitLab: Settings → Repository', '→ Deploy tokens, scope', 'read_repository (shown once)'] },
      { t: 'Credential', i: 'lock', mau: B, l: ['Username with password,', 'ID gitlab-labflow-read'] },
      { t: 'labflow-test', i: 'file', mau: G, l: ['New Item → Pipeline;', 'Pipeline script from SCM'] },
    ], { w: 650, h: 160, fs: 17, sfs: 13.5, gap: 26 }) +
    cmp(['Field', 'Value'], [
      ['SCM', 'Git'], ['Repository URL', 'https://gitlab.com/TEN_CUA_BAN/labflow.git'], ['Credentials', 'gitlab-labflow-read'],
      ['Branch Specifier', '*/main'], ['Script Path', 'Jenkinsfile'],
    ], { fs: 16, kw: 170, hm: ['#404040', G] }),
    box('Not your all-powerful token', 'A deploy token is for <b>one project only</b> — the courier gets the gate code, not your whole key ring.', 'do2') +
    box('You should see — Build Now', 'Console Output: runs on <b>agent1</b>, checks out, then Test and Smoke; lines “== test LabFlow @”, “200 /health”, “SMOKE OK”. Done when green and <b>not</b> on the controller.', 'xanh') +
    box('Push to start it?', 'GitLab.com cannot call your localhost — a webhook never arrives. Click by hand; triggers in 2.4.', 'lam'), 'r64') },

  { t: 'Register a GitLab Runner for your project', body: `
${flowM([
    { t: '1 · Create in UI', i: 'gear', mau: P, l: ['GitLab issues an auth', 'token, prefix glrt-'] },
    { t: '2 · Register', i: 'term', mau: B, l: ['token written to config.toml', 'in the runner_config volume'] },
    { t: '3 · Ask for work', i: 'robot', mau: G, l: ['calls out to GitLab.com:', 'any job with my tags?'] },
    { t: '4 · Fresh container', i: 'box', mau: O, l: ['docker executor runs the', 'job’s image, sends the log'] },
  ], { h: 128, fs: 18, sfs: 14.5, gap: 32 })}
${two(sh(`$ docker compose exec runner gitlab-runner register
# URL: https://gitlab.com/
# token: paste the glrt-… token you just created
# name: jgc-lab-mac    executor: docker    default image: node:22
$ docker compose exec runner gitlab-runner verify
$ docker compose exec runner gitlab-runner list`, { title: 'reference — not run (no GitLab Runner) · interactive: the token stays out of shell history', fs: 13.5 }) +
    box('You should see', 'Registration succeeds, verify shows no connection error, the runner is <b>online</b>. Re-run: test then smoke, your runner’s name in the log, “SMOKE OK”.', 'xanh'),
    box('In the UI', 'Settings → CI/CD → Runners → Create project runner · Tags <code>jgc-lab</code> · “Run untagged jobs” <b>unticked</b> · turn <b>off</b> instance runners (needs Owner).', 'lam') +
    box('Old guides: <code>--registration-token</code>', 'Deprecated per GitLab docs. Use an authentication token; tags and “run untagged” are set in the web UI, not on <code>register</code>.', 'do2'), 'r64')}` },

  { t: 'Try 3: why a job stays “pending” forever', body: `
${sql(`const runner = { ten: 'jgc-lab-mac', tags: ['jgc-lab'], chayJobKhongTag: false };
// A runner takes a job when it has ALL of the job tags; an untagged job needs "Run untagged jobs"
const nhan = (tags) => (tags.length === 0
  ? runner.chayJobKhongTag
  : tags.every((t) => runner.tags.includes(t)));`, { lang: 'javascript', fs: 14, hl: [5] })}
${two(`<div class="tcap">SIMULATED (not real GitLab) · runner jgc-lab-mac: tags=[jgc-lab], runs untagged jobs = false</div>` +
    cmp(['Job', 'Tags', 'Result'], [
      ['test', '[jgc-lab]', '<span class="xanh">runner TAKES it</span>'],
      ['smoke', '[jgc-lab]', '<span class="xanh">runner TAKES it</span>'],
      ['(trial) forgot tags', '[]', '<span class="do">NOT taken (job waits)</span>'],
      ['(trial) mistyped tag', '[jgc_lab]', '<span class="do">NOT taken (job waits)</span>'],
      ['(trial) also demands gpu', '[jgc-lab, gpu]', '<span class="do">NOT taken (job waits)</span>'],
    ], { fs: 16.5, kw: 220, hm: ['#404040', B, G] }) + `<p class="nho" style="margin:0">Real output of <code>04-tag.mjs</code> (reads your own .gitlab-ci.yml), Vietnamese translated.</p>`,
    box('Like a casual-work ad', '“Must have a motorbike <b>and</b> a raincoat” — miss one and you are not hired.', '') +
    box('Only the tag rule', 'Ignores protected runners, paused runners, exhausted concurrency. Executors and scopes: 6.3.', 'lam'), 'r64')}` },

  { t: 'Final test: switch it off and on', body: `
${sh(`docker compose down        # removes containers and network, KEEPS volumes
docker volume ls
docker compose up -d
docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub   # the NEW key, paste it into node agent1
# docker compose down -v   # DELETES THE VOLUMES TOO: only to start from zero`, { title: 'reference — not run in the lesson · from jgc-lab/lab', fs: 13.5, hl: [5] })}
${two(box('You should see', 'Volumes <code>jgc-lab_jenkins_home</code> and <code>jgc-lab_runner_config</code> survive; your account, the job, its history, credentials and the runner registration are back. Only the <b>host key</b> is re-entered.', 'xanh') +
    box('Trap — “tidying up” with down -v', 'Jobs, accounts, credentials, runner registration: gone. Pause with <code>stop</code>. A volume is <b>not a backup</b> — same disk (1.3).', 'do2'),
    layers([
      { t: 'Delete freely', s: 'jenkins + runner containers — data is in volumes', i: 'trash', mau: G },
      { t: 'Deletable + one chore', s: 'agent container — new host key to paste', i: 'cpu', mau: O },
      { t: 'Must keep', s: 'jenkins_home + runner_config volumes; lab/khoa', i: 'lock', mau: R },
      { t: 'Safe elsewhere', s: 'code + pipeline files on GitLab.com', i: 'cloud', mau: B },
    ], { kw: 0 }))}` },

  { t: 'Seven places people get stuck', body: cmp(['Symptom', 'Look here first'], [
    ['Agent offline, authentication error', 'Does the public key in .env match the private key you pasted? Is the username <code>jenkins</code>?'],
    ['Agent offline, cannot connect', 'Host must be <code>agent</code>. Inside a container, <code>localhost</code> is that container itself'],
    ['Agent offline after down/up, host key', 'New container, new host key: read it again inside the agent, paste it into node agent1'],
    ['Build waits in the queue', 'Is the node label exactly <code>linux</code>? Is the agent online?'],
    ['“Permission denied” on ./ci/test.sh', 'The executable bit in Git: <code>git ls-files -s ci</code> must show 100755'],
    ['GitLab job pending', 'Job tags versus runner tags; is the runner online'],
    ['Runner cannot talk to Docker', 'The <code>/var/run/docker.sock</code> volume line; is Docker running'],
  ], { fs: 19, kw: 380, hm: ['#404040', B] }) + box('First-week tasks at companies', '“our job is stuck pending” · “the agent is offline” · “red after an image change” — this table is practice for exactly these.', 'lam') },

  { t: 'The attacker’s view: what this lab opens', body: two(
    icards([
      ['warn', 'docker.sock = the door for Docker orders', 'Whoever controls it can start a container that mounts the host’s disk. Only the runner holds it; jobs do not, unless you add it in config.toml. Keep <b>privileged off</b>: GitLab warns it could give full root on the host.', R],
      ['file', 'Whoever writes .gitlab-ci.yml…', '…writes commands that run on <b>your machine</b>. Private project, project-only runner, no strangers — never your laptop runner for a team project (GitHub Actions 13.3).', O],
    ], 1),
    `<div class="tcap">CVE-2024-23897 — advisory 24/01/2024</div>` +
    flowM([
      { t: 'Built-in CLI', i: 'term', mau: B, l: ['reads arbitrary', 'files on controller'] },
      { t: 'Remote code', i: 'bug', mau: R, l: ['could follow;', 'LTS ≤ 2.426.2'] },
    ], { w: 500, h: 120, fs: 17, sfs: 14.5, gap: 30 }) +
    box('Lesson for the lab', 'Pinning a version ≠ leaving it forever: watch the advisory page and raise the number. Listen on <b>127.0.0.1</b> only, so an unpatched hole cannot be reached from outside.', 'xanh'), 'r46') },

  { t: 'cuongthai.com — and how companies do it', body: two(
    box('Do NOT install this lab on the VPS', 'One VPS, Docker Compose, images built at home, a hand-run deploy script, GitHub Actions only lint + typecheck. Jenkins there = one more service to patch and back up, <b>competing for RAM</b> with production (that machine has run out of RAM during builds before).', 'do2') +
    box('A separate CI server is worth it when', 'several people push and need one shared check · code may not leave the company network · the <b>customer already requires</b> Jenkins/GitLab — the case this lab prepares you for.', 'xanh'),
    icards([
      ['user', 'Interns do not install Jenkins', 'A narrow account; a platform team runs the controller, often with JCasC.', B],
      ['cpu', 'No builds on the controller', 'Agents are often single-use.', G],
      ['lock', 'SSO + folder permissions', 'Company single sign-on, permissions per folder or team.', P],
      ['server', 'Dedicated runner machines', 'Not laptops; production runners are separate.', O],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Model answer', 'Common mistake'], [
    ['Intern', 'Jenkins in Docker: where is the data? Lost with the container?', 'In JENKINS_HOME = <code>/var/jenkins_home</code>; with a volume there, removing the container loses nothing, removing the volume loses it all. Follow-up: is a volume a backup?', '“Docker keeps everything for you”'],
    ['Intern', 'Runner registered, job stays pending. Check?', 'Runner online; job tags vs runner tags; untagged jobs; protected runner vs branch; free capacity.', 'registering another runner before reading tags'],
    ['1–2 yrs', 'Why built-in executors = 0?', 'Builds there can read config + secrets and choke the dispatcher. Agent then completely safe? No — it still gets the job’s credentials.', 'only “for speed”'],
    ['3+ yrs', 'docker.sock in a runner — acceptable?', 'Nearly admin over the Docker host. OK on a one-person lab; at work: dedicated single-use hosts by trust level, privileged off.', '“it runs in a container, so it is safe”'],
  ], { fs: 19, kw: 80, hm: ['#404040', O, G, R] }) },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>The lab = a controller, an SSH agent and a GitLab Runner in <b>one Compose file</b>, plus a private GitLab.com project</li>
<li>Pin image versions, publish on <b>127.0.0.1</b> only, keep data in <b>volumes</b> — the agent’s host key is the exception</li>
<li>After the initial password: your own account; sign-up and anonymous read <b>off</b></li>
<li>Agent online <b>first</b>, then built-in executors = <b>0</b></li>
<li>A runner calls out for work and takes a job only when it has <b>every</b> tag</li>
<li><b>docker.sock</b> is a very large power: fine for a one-person lab, not for a shared project</li>
</ul>
${two(box('Practice (15–20 min)', 'Rename <code>/api/phong</code> → smoke goes red · fix compose-xau.yaml to <b>error count: 0</b> · set <code>chayJobKhongTag</code> true (only “forgot tags” flips) · down + up -d, then paste the new host key.', ''),
    box('Next', '<b>1.1 — If you took GitHub Actions: what maps, what does not</b> (Chapter 1 — Jenkins architecture).', 'lam'))}` },
]);
