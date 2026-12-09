/**
 * jgc-03-1 — Jenkins & GitLab CI · Chapter 3 · Lesson 3.1 "agent { docker } and dockerfile agents" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-3-1-docker-agent). Mã/lệnh/output chép từ bài.
 * Output in TIẾNG VIỆT của các chương trình 01–06 ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 * Lệnh cần Jenkins/Docker mà bài KHÔNG chạy ⇒ terminal "reference — …", kết quả chỉ theo câu "you should see" của bài.
 */
import { lamDeck, jf, yml, sh, psql, two, box, c, ic, icards, cmp, layers, flow, stageView, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-03-1', code: 'JGC 3.1', title: 'agent { docker } and dockerfile agents', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;

/* hộp trong SVG */
const bx = (x, y, w, h, t, s, m, i) => {
  m = hx(m);
  let r = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.2"/>`;
  const tx = i ? x + 46 : x + w / 2, an = i ? 'start' : 'middle';
  if (i) r += ic(i, { x: x + 10, y: y + h / 2 - 14, s: 28, m });
  r += `<text x="${tx}" y="${y + (s ? h / 2 - 4 : h / 2 + 6)}" text-anchor="${an}" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
  if (s) r += `<text x="${tx}" y="${y + h / 2 + 17}" text-anchor="${an}" font-size="13.5" fill="#555">${s}</text>`;
  return r;
};

/* B và C: daemon có biết container agent không */
const bvc = () => {
  const W = 1110, H = 300;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('bc1')}${MK('bc2', G)}${MK('bc3', R)}</defs>`;
  // B
  s += `<rect x="1" y="1" width="540" height="298" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="18" y="28" font-size="17" font-weight="800" fill="${B}">B · agent is a container, daemon KNOWS it</text>`;
  s += bx(20, 50, 220, 62, 'agent container', 'host docker.sock mounted', B, 'box');
  s += bx(300, 50, 220, 62, 'host daemon', 'created the agent itself', O, 'server');
  s += `<path d="M240,72 H296" stroke="${N}" stroke-width="2.6" marker-end="url(#bc1)"/>`;
  s += `<path d="M300,100 H244" stroke="${G}" stroke-width="2.6" marker-end="url(#bc2)"/>`;
  s += `<text x="270" y="134" text-anchor="middle" font-size="14" fill="#333">“which volumes does the agent have?” → answered</text>`;
  s += bx(20, 160, 500, 58, 'build container', '--volumes-from <id container agent>', G, 'pod');
  s += `<text x="270" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="${G}">Same volumes as the agent ⇒ same workspace files</text>`;
  s += `<text x="270" y="276" text-anchor="middle" font-size="14" fill="#555">but the build holds the host’s main daemon</text>`;
  // C
  s += `<rect x="569" y="1" width="540" height="298" rx="14" fill="#fbf8f4" stroke="${O}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="586" y="28" font-size="17" font-weight="800" fill="${N}">C · separate daemon (dind) — this lab</text>`;
  s += bx(588, 50, 220, 62, 'agent container', 'talks TCP :2376 (TLS)', B, 'box');
  s += bx(868, 50, 220, 62, 'dind daemon', 'never saw the agent', P, 'server');
  s += `<path d="M808,72 H864" stroke="${N}" stroke-width="2.6" marker-end="url(#bc1)"/>`;
  s += `<path d="M868,100 H812" stroke="${R}" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#bc3)"/>`;
  s += `<text x="838" y="134" text-anchor="middle" font-size="14" fill="#333">question fails → treated as “no volumes”</text>`;
  s += bx(588, 160, 500, 58, 'build container', '-v ws:ws — left path resolved on the DAEMON’s file system', G, 'pod');
  s += `<text x="838" y="250" text-anchor="middle" font-size="15" font-weight="700" fill="${G}">Works only if both see the same files</text>`;
  s += `<text x="838" y="276" text-anchor="middle" font-size="14" fill="#555">the lab: volume agent_workspace on dind AND agent</text>`;
  return s + '</svg>';
};

/* sơ đồ lab: agent → dind (TLS) → build container, volume chung */
const labDia = () => {
  const W = 1110, H = 210;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('lb')}</defs>`;
  s += bx(0, 20, 200, 70, 'controller', 'jenkins service', B, 'server');
  s += bx(260, 20, 230, 70, 'agent (agent1)', 'docker CLI + buildx', O, 'cpu');
  s += bx(560, 20, 240, 70, 'dind', 'docker:29.10.1-dind · privileged', R, 'server');
  s += bx(870, 20, 238, 70, 'build containers', 'node:22, maven, ci-agent', G, 'pod');
  s += `<path d="M200,55 H256" stroke="${N}" stroke-width="2.6" marker-end="url(#lb)"/><text x="228" y="46" text-anchor="middle" font-size="13" fill="#555">SSH</text>`;
  s += `<path d="M490,55 H556" stroke="${N}" stroke-width="2.6" marker-end="url(#lb)"/><text x="523" y="46" text-anchor="middle" font-size="13" fill="#555">TLS :2376</text>`;
  s += `<path d="M800,55 H866" stroke="${N}" stroke-width="2.6" marker-end="url(#lb)"/><text x="833" y="46" text-anchor="middle" font-size="13" fill="#555">runs</text>`;
  s += `<rect x="260" y="130" width="540" height="56" rx="12" fill="#f1f9f4" stroke="${G}" stroke-width="2.2" stroke-dasharray="7 5"/>`;
  s += ic('db', { x: 276, y: 143, s: 30, m: G }) + `<text x="318" y="155" font-size="17" font-weight="800" fill="${G}">volume agent_workspace → /home/jenkins/agent</text>`;
  s += `<text x="318" y="176" font-size="14" fill="#555">mounted on BOTH services at the same path, so -v ws:ws finds the right files</text>`;
  s += `<path d="M375,90 V126 M680,90 V126" stroke="${G}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
  return s + '</svg>';
};

/* biểu đồ cột: số gói tải (02-cache-npm) */
const bars = () => {
  const W = 520, H = 250, base = 200, u = 130;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="10" y1="${base}" x2="${W - 10}" y2="${base}" stroke="#999" stroke-width="1.5"/>`;
  const grp = (x0, t, vals, m) => {
    let r = `<text x="${x0 + 105}" y="${base + 40}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
    vals.forEach((v, i) => {
      const x = x0 + i * 75, h = v * u;
      r += `<rect x="${x}" y="${base - h}" width="58" height="${Math.max(h, 2)}" rx="5" fill="${m}" opacity=".85"/>` +
        `<text x="${x + 29}" y="${base - h - 8}" text-anchor="middle" font-size="18" font-weight="800" fill="#333">${v}</text>` +
        `<text x="${x + 29}" y="${base + 18}" text-anchor="middle" font-size="13" fill="#555">build ${i + 1}</text>`;
    });
    return r;
  };
  s += grp(20, 'no volume', [1, 1, 1], R) + grp(280, 'with a volume', [1, 0, 0], G);
  s += `<text x="10" y="22" font-size="15" font-weight="700" fill="#404040">packages downloaded per build</text>`;
  return s + '</svg>';
};

/* reuseNode: một node, một workspace */
const reuseDia = () => {
  const W = 520, H = 330;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('ru')}</defs>`;
  s += `<rect x="1" y="1" width="518" height="328" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += ic('server', { x: 14, y: 12, s: 26, m: B }) + `<text x="48" y="31" font-size="17" font-weight="800" fill="${B}">agent label linux — one node, one workspace</text>`;
  const row = (y, t, sub, m, i) => bx(20, y, 480, 60, t, sub, m, i);
  s += row(50, 'API Node', 'node container + reuseNode · writes phien-ban.txt', O, 'pod');
  s += row(128, 'Dich vu Spring', 'Maven container + reuseNode · + volume labflow-m2', P, 'pod');
  s += row(206, 'Doc lai', 'runs directly on the agent · reads the first file', G, 'term');
  s += `<path d="M260,110 V124 M260,188 V202" stroke="${N}" stroke-width="2.6" marker-end="url(#ru)"/>`;
  s += `<text x="260" y="304" text-anchor="middle" font-size="15" fill="#555">allocated at the top of the pipeline and held throughout</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Agents: Docker and Kubernetes', bai: '3.1' }, [
  { cover: true, t: 'agent { docker } and<br>dockerfile agents', sub: 'Every build gets a clean toolbox — but you keep<br>the cache and guard the Docker permission yourself.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Build LabFlow in exactly <b>Node 22</b> (or Maven) without installing anything on the agent</li>
<li>Choose a <b>ready-made image</b> or <b>your own Dockerfile</b></li>
<li>Keep the <b>npm / Maven cache</b> on a volume the build can write to</li>
<li>Read the common <b>permission errors</b></li>
<li>Understand why whoever gives Docker orders holds <b>almost the whole machine</b></li>
</ul>
${box('First week of the internship', 'Project A needs Node 22, project B is still on Node 18, service C is Java and needs Maven — all on a few shared build machines. Install tools on the machine and every upgrade can turn all three red. Mentor: <b>“make each pipeline run in a container”</b>.', 'lam')}` },

  { t: 'A kitchen rented for one meal', body: `
${icards([
    ['server', 'Agent = the building', 'Power and water. A real machine or long-lived container Jenkins sends work to.', B],
    ['file', 'Image = kitchen blueprint', 'Which stove, which knives. Node 22 and Maven are two blueprints.', O],
    ['box', 'Build container = one meal', 'Set up, then torn down. The next meal never eats the previous leftovers.', G],
    ['folder', 'Workspace = the table', 'Belongs to the building, carried into the kitchen. Kitchen goes, table stays.', N],
    ['db', 'Cache volume = the pantry', 'Rice and spices already bought are put back — no shopping trip next time.', P],
    ['key', 'docker.sock = master key', 'Its holder can build any kitchen — including one that drills into the safe.', R],
  ], 3)}
${box('Already covered elsewhere', 'GitHub Actions 13.3 (container jobs) and Docker 7.1: anything written in a container is lost unless it lives on a <b>volume</b> or a <b>bind mount</b>. New here: a plugin builds the <code>docker run</code> command on your agent, with a Docker permission <b>you</b> grant.', 'lam')}` },

  { t: 'Four layers from Jenkins to your command', to: true, body: `
${layers([
    { t: 'Controller', s: 'Reads the Jenkinsfile, queues, picks an agent by label. No builds here.', i: 'server', mau: B },
    { t: 'Agent (label linux)', s: 'Holds the workspace. Has the <code>docker</code> command — the client, which sends orders.', i: 'cpu', mau: O },
    { t: 'Docker daemon', s: 'Docker’s background service: actually creates containers. Reached through docker.sock or the network.', i: 'gear', mau: P },
    { t: 'Build container', s: 'The image you chose. Every <code>sh</code> step runs in here, on the mounted workspace.', i: 'box', mau: G },
  ], { thut: 34, kw: 250 })}
${box('The beginner’s mix-up', '<code>agent { docker }</code> does <b>not</b> create a new agent out of thin air. You still need an agent connected to Jenkins that can use Docker. The image only replaces the <b>toolbox</b> for the steps.', 'do2')}` },

  { t: 'What the plugin does behind your back', body: `
${flow([
    { t: '1 · Get an agent', s: 'by label, like any pipeline', mau: B },
    { t: '2 · Prepare image', s: 'pull, or build your Dockerfile', mau: O },
    { t: '3 · run … cat', s: 'cat waits forever: stays up', mau: N },
    { t: '4 · docker exec', s: 'each sh step goes in', mau: G },
    { t: '5 · stop, then rm', s: 'at the end of the block', mau: R },
  ], { h: 110, fs: 18 })}
${psql(`SIMULATION (not real Jenkins/Docker) — flag order from docker-workflow-plugin source
== Jenkinsfile
--- A. agent runs directly on a machine with Docker
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    <image built from ci-agent/Dockerfile> cat`, { title: '$ node 01-lenh-docker-run.mjs Jenkinsfile — simulation', fs: 14.5, hl: [5, 6, 11] })}
${capm(`Plugin = Docker Pipeline (id <b>docker-workflow</b>). Case A of three; ${TR}.`)}` },

  { t: 'Four things worth reading in that command', body: `
${cmp(['In the command', 'Meaning', 'Consequence'], [
    ['<code>-u 1000:1000</code>', 'Runs with the uid and gid of the user on the agent (<code>id -u</code>, <code>id -g</code>)', 'Inside the container you are usually <b>not root</b>. The root of many permission errors.'],
    ['<code>args</code> right after <code>-u</code>', 'Your args string goes into the command <b>as is</b>', 'Whoever can edit the Jenkinsfile <b>chooses docker run flags</b>.'],
    ['<code>-v ws:ws</code> or<br><code>--volumes-from</code>', 'The workspace is mounted at the <b>same path</b>', 'Built files stay on the agent.'],
    ['<code>cat</code> at the end', 'The container’s main command', 'An image whose ENTRYPOINT does not run the given command breaks.'],
  ], { fs: 19, kw: 230, hm: ['#404040', B, O] })}
${two(box('Clear message in the plugin source', '<i>“The container started but didn’t run the expected command”</i> — it suggests adding <code>--entrypoint=\'\'</code> to args.', 'do2'),
    box('One more requirement', 'The image needs a <code>sh</code> shell, because the <code>sh</code> steps run inside it.', 'lam'))}` },

  { t: 'B vs C: does the daemon know the agent?', body: `
${bvc()}
${box('From the plugin documentation', 'The daemon and the agent must use <b>the same file system</b>. The lab below satisfies that with a shared volume.', 'lam')}` },

  { t: 'Prepare the lab: a separate dind daemon', body: `
${labDia()}
${two(box('Why dind here', 'Following the Jenkins “installing with Docker” page: the Jenkins agent never holds <b>your machine’s</b> docker.sock. New in <code>lab/agent/Dockerfile</code>: <code>FROM docker:29.10.1-cli</code> + COPY of the client and buildx.', 'lam'),
    box('Before you start', 'Turn <b>agent2</b> off (it also has label linux) — or add a <code>docker</code> label to agent1 only. And note: the lab’s GitLab <b>runner</b> already mounts the real <code>/var/run/docker.sock</code> — let it run only your own code.', 'do2'))}` },

  { t: 'compose.docker.yaml — layered on the lab', body: `
${two(yml(`services:
  dind:
    image: docker:29.10.1-dind
    privileged: true
    restart: unless-stopped
    environment:
      DOCKER_TLS_CERTDIR: /certs
    volumes:
      - docker_certs:/certs/client
      - agent_workspace:/home/jenkins/agent
      - dind_data:/var/lib/docker
    networks:
      default:
        aliases: [docker]`, { fs: 14, hl: [4, 10, 14] }),
    yml(`  agent:
    environment:
      DOCKER_HOST: tcp://docker:2376
      DOCKER_CERT_PATH: /certs/client
      DOCKER_TLS_VERIFY: "1"
    volumes:
      - docker_certs:/certs/client:ro
      - agent_workspace:/home/jenkins/agent
    depends_on: [dind]

volumes:
  docker_certs:
  agent_workspace:
  dind_data:`, { fs: 14, hl: [3, 8] }))}
${cmp(['Line', 'Why'], [
    ['privileged: true', 'The Jenkins page: Docker in Docker currently requires privileged access. A <b>very large</b> power (see docker.sock)'],
    ['aliases + DOCKER_HOST', 'The agent reaches the daemon by the name <code>docker</code> over TLS (both sides check certificates)'],
    ['docker_certs · dind_data', 'dind generates the certificates, the agent reads them (<code>:ro</code>) · keeps images and cache volumes when dind is recreated'],
    ['agent_workspace on both', 'Same path <code>/home/jenkins/agent</code>, so <code>-v ws:ws</code> points at the right files'],
  ], { fs: 16, kw: 230, hm: ['#404040', B] })}` },

  { t: 'Start it, and check before trusting it', body: two(
    sh(`$ export COMPOSE_FILE=compose.yaml:compose.docker.yaml
$ docker compose up -d --build
$ docker compose ps
$ docker compose exec --user jenkins agent docker version
$ docker compose exec --user jenkins agent sh -c \\
    'touch /home/jenkins/agent/.ghi-thu && ls -ld /home/jenkins/agent'`, { title: 'reference — bat-docker.sh (not run in the lesson)', fs: 12 }) +
    cmp(['You should see', ''], [
      ['docker compose ps', 'an extra <b>dind</b> service'],
      ['docker version', 'both a <b>Client</b> and a <b>Server</b> part'],
      ['ls -ld', 'the folder owned by <b>jenkins</b>'],
    ], { fs: 16.5, kw: 190, hm: ['#404040', G] }),
    cmp(['05-kiem.mjs (real check)', 'Result'], [
      ['compose.docker.yaml parsed; top-level keys', 'services, volumes'],
      ['services', 'dind, agent'],
      ['shared workspace volume', 'dind + agent'],
      ['services running privileged', 'dind'],
      ['services publishing a port', '0'],
      ['shellcheck bat-docker.sh, 03-…sh', '0 warnings'],
    ], { fs: 15.5, kw: 250, hm: ['#404040', B] }) + capm(`Reads the YAML with js-yaml, runs shellcheck. ${TR}.`)) +
    box('Then', '<code>touch</code> refused ⇒ <code>chown 1000:1000 /home/jenkins/agent</code> · paste agent1’s new host key · dind slow to start ⇒ run again · always export COMPOSE_FILE first · install <b>Docker Pipeline</b>. Done when agent1 is online and <code>docker version</code> has no error.', 'lam') },

  { t: 'Try it 1: build inside node:22', body: two(
    jf(`pipeline {
  agent {
    docker {
      image 'node:22-bookworm-slim'
      label 'linux'
    }
  }
  stages {
    stage('Moi truong') {
      steps {
        sh 'id; echo "HOME=$HOME"; node --version; pwd'
      }
    }
    stage('Test') {`, { fs: 15, hl: [3, 4, 5, 6] }) + capm('Jenkinsfile.node, first 14 lines — then Test: <code>npm ci</code>, <code>./ci/test.sh</code>; Smoke: <code>./ci/smoke.sh</code>. No args ⇒ no cache mounted.'),
    stageView(['Moi truong', 'Test', 'Smoke'], [{ n: 'expected', st: ['ok', 'ok', 'fail'] }], { w: 420, nw: 100, rh: 58, fs: 16 }) +
    capm('Expected on your machine (not run in the lesson): uid=1000, a HOME, Node v22.') +
    box('Why Smoke is red', '<code>ci/smoke.sh</code> needs <b>curl</b>; the <code>-slim</code> image does not ship it. Done when the Console Output says curl was not found.', 'do2') +
    box('A good error to meet once', 'An image has exactly what the image has. Tools on the agent do <b>not</b> follow into the container.', 'lam'), 'r64') },

  { t: 'Options you will see in projects', body: `
${cmp(['Option', 'What it does', 'Available in'], [
    ['image', 'Name of the image to run', 'docker'],
    ['dir, filename', 'Folder holding the Dockerfile; file name if not Dockerfile', 'dockerfile'],
    ['additionalBuildArgs', 'Extra flags for docker build', 'dockerfile'],
    ['label', 'Run on an agent with this label', 'both'],
    ['args', 'Flags passed straight to docker run', 'both'],
    ['reuseNode', 'On a stage-level agent: reuse the pipeline’s node and workspace. Default false', 'both'],
    ['registryUrl, registryCredentialsId', 'A private registry (image store) and the login for it', 'both'],
    ['alwaysPull', 'Pull again even if the machine already has the image', 'docker'],
  ], { fs: 17.5, kw: 330, hm: ['#404040', B, O] })}
${box('Pin image versions', 'A bare <code>node</code> means <b>latest</b>: one version today, another next month. Stricter: pin the <b>digest</b> (hash of the image content) — see Docker 3.2.', 'xanh')}` },

  { t: 'Try it 2: an agent from a Dockerfile', body: two(
    sh(`FROM node:22-bookworm-slim
RUN apt-get update \\
 && apt-get install -y --no-install-recommends curl \\
 && rm -rf /var/lib/apt/lists/*
RUN mkdir -p /npm-cache && chown 1000:1000 /npm-cache`, { title: 'ci-agent/Dockerfile', fs: 14 }) +
    jf(`pipeline {
  agent {
    dockerfile {
      dir 'ci-agent'
      label 'linux'
      args '-v labflow-npm:/npm-cache'
    }
  }
  environment {
    npm_config_cache = '/npm-cache'
  }`, { fs: 14.5, hl: [4, 6, 10] }) + box('Expected (not run)', '1st run: image build steps, Test + Smoke green · 2nd run: layers from the daemon’s cache.', 'xanh'),
    cmp(['Line', 'In plain words'], [
      ['dir', 'Small folder: builds fast, does not drag in the whole repo'],
      ['args', 'Mount volume labflow-npm; Docker creates it if missing'],
      ['npm_config_cache', 'npm reads every <code>npm_config_*</code> variable ⇒ cache moves to /npm-cache'],
      ['chown 1000:1000', 'Lets the agent’s uid write. Another uid ⇒ the number from <code>id -u</code>'],
    ], { fs: 16, hm: ['#404040', B] }) +
    box('Needs a Jenkinsfile from Git', 'Jenkins needs the code to build the image. <code>dockerfile true</code> takes the <b>repo-root</b> Dockerfile — LabFlow’s app image (USER node, NODE_ENV=production): not for tests.', 'do2'), 'r64') },

  { t: 'Cache: why every build downloads again', body: `
${flow([
    { t: '1 · No volume', s: 'empty cache → download → cache gone', mau: R },
    { t: '2 · Volume, 1st time', s: 'download → written to the volume', mau: O },
    { t: '3 · Volume, next time', s: 'from cache, checked vs lockfile hash', mau: G },
  ], { h: 104, fs: 19 })}
${two(bars() + capm(`02-cache-npm.mjs: REAL npm + a fake registry on 127.0.0.1 (macOS arm64, Node 26.8.1, npm 11.19.0). Total .tgz requests: <b>4</b>. ${TR}.`),
    box('Default cache = ~/.npm', 'That <code>~</code> is inside the container and dies with it. <code>npm ci</code> also removes node_modules first ⇒ keep the <b>download cache</b>, not node_modules.', 'lam') +
    box('Comes with it', 'The volume lives on <b>that</b> agent’s daemon. A cache is not an artifact: deleting it only slows a build. Do not let untrusted builds share a cache with release builds.', 'do2'))}` },

  { t: 'Permission errors on the cache volume', body: two(
    psql(`cache folder mode: 500
npm error code EACCES
npm error syscall mkdir
exit code: 243
--- write permission restored, run the same command again
exit code: 0`, { title: '$ ./03-cache-khong-ghi-duoc.sh', fs: 14.5, hl: [2, 4] }) + capm(`Reproduced without Docker: a cache folder with <code>chmod 500</code> (r-x). ${TR}.`) +
    box('How it happens', 'Add <code>-v labflow-npm:/npm-cache</code> to the ready-made node image: <code>/npm-cache</code> does not exist there ⇒ the new volume belongs to <b>root</b>; the build runs as uid 1000.', 'lam'),
    box('Trap: meet EACCES, add args \'-u root\'', 'The red goes away — but workspace files now belong to root: the next build cannot delete them, and repo code runs with <b>root rights</b>.', 'do2') +
    box('The right way', 'Create the folder in the Dockerfile and <code>chown</code> it to the agent’s uid. Wrong owner already? <code>docker volume rm labflow-npm</code> (via the agent) so it is recreated.', 'xanh') +
    box('A relative', 'Agent uid unknown in the image ⇒ HOME is typically <code>/</code>; tools writing to <code>~</code> fail. Hence <code>echo "HOME=$HOME"</code>.', '')) },

  { t: 'Maven, two images, and reuseNode', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('API Node') {
      agent {
        docker {
          image 'node:22-bookworm-slim'
          reuseNode true
        }
      }
      steps {
        sh 'node --version > phien-ban.txt'
      }
    }`, { fs: 14, hl: [2, 8] }) + capm('Jenkinsfile.hai-anh — then <b>Dich vu Spring</b> (dockerfile <code>ci-agent-maven</code>, <code>-v labflow-m2:/m2</code>, reuseNode true) and <b>Doc lai</b> (<code>cat phien-ban.txt</code>).') +
    box('Careful with the docs’ example', '<code>-v $HOME/.m2:/root/.m2</code> — but the container runs with the agent’s uid, not root. Clearer: <code>-Dmaven.repo.local</code>.', 'do2'),
    reuseDia() + sh(`FROM maven:3.9.9-eclipse-temurin-21
RUN mkdir -p /m2 && chown 1000:1000 /m2`, { title: 'ci-agent-maven/Dockerfile', fs: 14 }), 'r46') },

  { t: 'What if you drop reuseNode true?', body: `
${two(icards([
    ['clock', 'a · No executor can take it', 'The lab has only agent1 with 1 executor, held by the pipeline. The build <b>hangs in the queue</b> — no “No such file” ever appears. The self-deadlock of lesson 1.2.', R],
    ['folder', 'b · Another executor is free', 'The stage gets a <b>different workspace</b> (…@2, or another machine). Files written there do not come back by themselves.', O],
  ], 1),
    cmp(['reuseNode dropped on', 'phien-ban.txt lives in', '“Doc lai” (cat)'], [
      ['stage “API Node”', 'the other workspace', '<span class="do">“No such file”</span>, although the earlier stage was green'],
      ['stage “Dich vu Spring”', 'the pipeline’s workspace', '<span class="xanh">still reads it</span> — Spring neither writes nor reads this file'],
    ], { fs: 18, kw: 170, hm: ['#404040', B, O] }) + capm('Case b. The stage asks for one more node ⇒ one more executor.'), 'r46')}
${two(box('How row 1 can fool you', 'Workspaces are kept between builds: an old <code>phien-ban.txt</code> makes <code>cat</code> green with a stale file. Delete it first (e.g. a new job).', 'do2'),
    box('Moving files on purpose', 'Between two genuinely different workspaces use <b>stash / unstash</b> — put files aside and take them back in the same build.', 'xanh'))}` },

  { t: 'Is the Maven cache really working?', body: two(
    box('Trap: three green stages ⇒ cache works', 'Not yet. <code>mvn -version</code> downloads nothing, so nothing reaches <b>labflow-m2</b>. It checks the image — not the cache, not write permission on /m2.', 'do2') +
    cmp(['06-cache-maven.sh', 'Result'], [
      ['run 1', '<b>185</b> Downloading lines, BUILD SUCCESS'],
      ['run 2', '<b>0</b> Downloading lines, BUILD SUCCESS'],
      ['<code>org</code> folder in the repo', 'yes'],
    ], { fs: 17, kw: 120, hm: ['#404040', B] }) +
    capm(`REAL Maven 3.9.11, Java 27, macOS, no container: minimal <code>thu-maven/pom.xml</code>, verify twice. ${TR}.`),
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Thu cache Maven') {
      agent {
        dockerfile {
          dir 'ci-agent-maven'
          args '-v labflow-m2:/m2'
          reuseNode true
        }
      }
      steps {
        sh 'mvn -B -f thu-maven/pom.xml -Dmaven.repo.local=/m2/repository verify'
        sh 'ls /m2/repository'`, { fs: 12.5, hl: [8, 13] }) +
    box('Expected in Jenkins (build twice)', '1st: many <i>Downloading from central</i> · 2nd: gone or far fewer · <code>ls</code> shows e.g. <code>org</code>. Same downloads again? Check args, the repo.local path, same agent.', 'lam'), 'r46') },

  { t: 'docker.sock: the master key', body: `
${flow([
    { t: '1 · Edit Jenkinsfile', s: 'a commit, a PR, a leaked account', mau: O },
    { t: '2 · Call the daemon', s: 'mounted socket / agent with Docker', mau: N },
    { t: '3 · Any container', s: 'host disk, privileged, host net', mau: R },
    { t: '4 · Reach everything', s: 'workspaces, caches, others’ secrets', mau: '#8e1f14' },
  ], { h: 106, fs: 19 })}
${cmp(['Way to give an agent Docker', 'Which daemon', 'If the build is hostile code'], [
    ['Mount the machine’s docker.sock', 'The host’s main daemon', '<span class="do">Holds nearly the whole machine</span>, sees all other containers'],
    ['Separate dind (this lab)', 'A daemon inside a privileged container', 'Cannot see your containers via the API — but privileged: <b>not a solid wall</b>'],
    ['Dedicated throw-away machines; or rootless Docker', 'A less powerful daemon, or a machine holding nothing valuable', '<span class="xanh">Damage is boxed in</span>. More operational work'],
  ], { fs: 17.5, kw: 280, hm: ['#404040', B, R] })}
${capm('Docker security docs: only trusted users should control the daemon (runs as root; can mount the host’s <code>/</code>). The docker group gives root-level privileges.')}` },

  { t: 'In review, read the args line', body: `
${jf(`pipeline {
  agent {
    docker {
      image 'node'
      args '-u root -v /var/run/docker.sock:/var/run/docker.sock --privileged --network host'
    }
  }`, { fs: 13, hl: [4, 5] })}
${capm('Jenkinsfile.xau (“bad Jenkinsfile”), lines 1–7 — its stage Test runs <code>npm ci &amp;&amp; npm test</code>.')}
${two(cmp(['File · line', 'Finding (program 04-soi-quyen)'], [
    ['Jenkinsfile, …hai-anh', 'no flag from the list found'],
    ['xau · line 4', 'image not pinned'],
    ['xau · line 5', 'docker.sock mounted: the build can order the Docker daemon'],
    ['xau · line 5', '--privileged: the container has almost no fence left'],
    ['xau · line 5', 'runs as root · shares the host network'],
    ['xau', '<b class="do">5 places to question</b>'],
  ], { fs: 15, kw: 175, hm: ['#404040', R] }) + capm(`Text matching only — not a shield. ${TR}.`),
    box('Trap: “in a container, foreign code can do nothing”', 'It isolates the toolbox, not the Jenkinsfile author — they write args. The container still gets the workspace and env variables (<b>2021</b>: Codecov’s altered uploader sent CI env variables elsewhere).', 'do2') +
    box('Defence', 'Secrets only where needed · pin downloads · review every Jenkinsfile change.', 'xanh'))}` },

  { t: 'When it is red, where to look first', body: `
${cmp(['Symptom', 'Usually because', 'Try'], [
    ['exec works, the pipeline cannot reach the daemon', 'Agent’s SSH session lacks the three DOCKER_… variables', 'Set them on node agent1 → Environment variables'],
    ['<code>docker: not found</code>', 'The agent has no Docker client', '<code>docker version</code> as the agent’s own user'],
    ['permission denied connecting to docker.sock', 'Agent user has no rights on the socket', 'Understand the price before the docker group'],
    ['cannot create …@tmp/durable-…/pid: Directory nonexistent', 'Daemon does not see the agent’s file system', 'Check agent_workspace on both services'],
    ['didn’t run the expected command', 'The image’s ENTRYPOINT', '<code>args "--entrypoint=\'\'"</code> or change the image'],
    ['curl/git not found', 'A slim image does not ship it', 'A Dockerfile for CI'],
    ['EACCES on the cache', 'Volume owned by root, or HOME=/', '<code>id</code>, <code>ls -ld</code> on the cache folder'],
  ], { fs: 16, kw: 330, hm: ['#404040', R, G] })}
${box('Side benefit', 'Each build container has its own network: two builds smoke-testing one port no longer collide (lesson 1.2) — unless someone adds <code>--network host</code>.', 'xanh')}` },

  { t: 'Companies, cuongthai.com, disk clean-up', body: `
${icards([
    ['tag', 'Pinned build images', 'Version or digest, internal registry; a platform team keeps a few.', B],
    ['git', 'CI Dockerfile in Git', 'Reviewed like code; Docker agents carry their own label.', G],
    ['shield', 'sock / privileged', 'Not at each team’s whim: a reason and an approver.', R],
    ['server', 'cuongthai.com', 'One project, one person: images built at home, no Jenkins needed.', O],
  ], 4)}
${two(sh(`docker compose exec --user jenkins agent docker system df -v
docker compose exec --user jenkins agent docker image prune
docker compose exec --user jenkins agent docker builder prune
docker compose exec --user jenkins agent docker volume ls
docker compose exec --user jenkins agent docker volume rm labflow-m2`, { title: 'reference — line by line, no build running (not run)', fs: 12 }) +
    capm('Images live on the <b>dind</b> daemon: <code>docker system df</code> on your machine will not show them. Builds cost RAM and disk — the VPS once hit exit 137; build cache once grew to 7.6 GB.'),
    cmp(['Command', 'What it does'], [
      ['system df -v', 'Read only: space of images, containers, volumes, build cache'],
      ['image prune', 'Removes dangling images (<code>-a</code>: every unused image)'],
      ['builder prune', 'Removes unused build cache; next build may be slow'],
      ['volume rm &lt;name&gt;', 'Removes one volume for good; next build downloads again'],
    ], { fs: 15.5, kw: 140, hm: ['#404040', B] }))}` },

  { t: 'What interviewers ask', body: `
${cmp(['Level', 'Question → model answer', 'Follow-up', 'Common mistake'], [
    ['Intern', '<code>label \'linux\'</code> vs <code>docker</code>? → a label picks a machine (tools = what is installed); docker still needs a machine, steps run in a container from the image', 'Why fewer “works on my machine” failures?', 'A Docker agent needs no machine'],
    ['Intern', 'docker or dockerfile? → ready image is enough ⇒ docker; tool missing / permissions to prepare ⇒ dockerfile, versioned in Git', 'Why not install with sh in the pipeline?', 'Reusing the production app Dockerfile for tests'],
    ['1–2 yrs', 'Slower in containers? → does the download cache survive, right path for the container user, pulled every time, moving between agents', 'Why not cache node_modules with npm ci?', 'Guessing without reading the log'],
    ['3+ yrs', 'Mount docker.sock to build images? → near-root for everyone who edits the pipeline; split agents by trust, single-use machines, daemon-less builder (8.1), cluster agents (3.2)', 'Does dind solve it?', '“dind is safe” — it needs privileged'],
  ], { fs: 19, kw: 80, hm: ['#404040', B, O, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li><code>agent { docker }</code> still needs an agent that can use Docker; the image only swaps the <b>toolbox</b></li>
<li>The plugin runs <code>docker run</code> with the <b>agent’s uid</b>, mounts the workspace at the same path, <code>docker exec</code>s each step</li>
<li>Tool missing or permissions to prepare ⇒ a <b>CI Dockerfile</b>; pin versions</li>
<li>The cache lives on a <b>volume the build’s uid can write to</b> — only an accelerator</li>
<li>Whoever controls the daemon has <b>near-admin</b> power; privileged dind is not a wall</li>
</ul>
${box('Next', '<b>3.2 — Kubernetes agents: pod templates</b> — one pod per build, requests/limits and quotas.', 'lam')}` },
]);
