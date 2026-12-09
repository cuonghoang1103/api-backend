/**
 * jgc-12-1 — Jenkins & GitLab CI · Chapter 12 · Lesson 12.1 "Jenkins: JCasC controller, Docker agents, shared library, full Jenkinsfile"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s12-capstone-labflow-delivery-on-jenkins-and.mjs › jgc-12-1-jenkins.
 * Bài capstone dài ⇒ gộp ý, chọn đoạn trích Jenkinsfile/JCasC/Compose (≤ ~14 dòng, ghi "excerpt"). Mã chép nguyên. Output 01-kiem-truoc,
 * 02-chim-moi, gitleaks, kiểm yaml có dòng TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh đúng từng dòng, ghi "Vietnamese output translated".
 * Lệnh cần Jenkins/Docker/GitLab bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi chỉ lấy từ câu "you should see".
 */
import { lamDeck, jf, yml, sh, two, three, box, icards, cmp, layers, flow, steps, stageView, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-12-1', code: 'JGC 12.1', title: 'Capstone on Jenkins: JCasC, agents, library, Jenkinsfile', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

/* Ai đứng đâu: Git (3 kho) → controller → hai agent → máy chủ LabFlow. */
const mapFig = () => {
  const W = 1110, H = 262;
  const MK = `<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const bx = (x, y, w, h, m, t, lines, dark) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${dark ? m : hx(m) + '14'}" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + 14}" y="${y + 28}" font-size="18" font-weight="800" fill="${dark ? '#fff' : m}">${t}</text>`;
    lines.forEach((l, k) => { s += `<text x="${x + 14}" y="${y + 52 + k * 20}" font-size="14" fill="${dark ? '#eef' : '#444'}">${l}</text>`; });
    return s;
  };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += bx(0, 40, 230, 190, '#555', 'Git (3 places)', ['app repo: Jenkinsfile, ci/', 'labflow-lib (library)', 'config repo: controller/', '', 'reviewed like code']);
  s += bx(290, 55, 250, 160, B, 'Controller', ['pinned image + plugins.txt', '+ JCasC YAML', 'numExecutors: 0', 'holds the credential store'], true);
  s += bx(600, 10, 250, 115, G, 'agent-ci', ['labels: linux docker', 'test · build · scan', 'own dind daemon']);
  s += bx(600, 145, 250, 115, R, 'agent-deploy', ['label: deploy · EXCLUSIVE', 'no Docker', 'only holder of the SSH key']);
  s += bx(910, 145, 200, 115, P, 'LabFlow server', ['receives over SSH:', 'deploy <sha>'.replace('<', '&lt;').replace('>', '&gt;')]);
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.6" marker-end="url(#m121)"/>`;
  s += ar(232, 135, 286, 135) + ar(542, 110, 596, 70) + ar(542, 160, 596, 200) + ar(852, 202, 906, 202);
  s += `<text x="925" y="60" font-size="14" fill="#666">two agents,</text><text x="925" y="80" font-size="14" fill="#666">two SSH keys:</text><text x="925" y="100" font-size="14" fill="#666">one leak ≠ both</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone: LabFlow delivery', bai: '12.1' }, [
  { cover: true, t: 'Capstone on Jenkins: JCasC,<br>agents, library, Jenkinsfile', sub: 'Ready for handover when it can be deleted and rebuilt,<br>releases only after approval, and does not drop secrets.' },

  { t: 'The handover the client asked for', body: `
${box('Third week of your internship — the team lead', '“The client wants the pipeline handed over. If the Jenkins machine burns down, their people must rebuild it from Git. Production deploys need an approver. Logs sent to the client must contain no passwords.”', 'do2')}
${icards([
    ['sync', 'Rebuild from Git', 'A JCasC controller: delete the volume, rebuild, log in — no clicking.', B],
    ['user', 'Deploy after approval', 'A separate deploy job, a named approver, a written record.', G],
    ['key', 'No secrets in logs', 'One library step for the registry login + a canary test that proves it.', R],
  ], 3)}
${box('↪ GitHub Actions 15.3 — safe deploys', 'Environments, one deploy at a time, smoke tests, automatic rollback. Same requirements here — but Jenkins has no built-in “environment with reviewers” and nobody looks after the server for you: you assemble and build it yourself. Lesson 12.2 does the same app on GitLab CI.', 'lam')}` },

  { t: 'Eight acceptance criteria', body: `
${cmp(['#', 'Criterion', 'How to test it'], [
    ['1', 'The controller can be rebuilt from files in Git', 'delete the volume, rebuild, log in'],
    ['2', 'The controller runs no builds', 'numExecutors: 0'],
    ['3', 'Tests run on Node 22 and 24, each in a clean container', 'look at both matrix branches'],
    ['4', 'The image tag is the exact commit SHA', 'compare the registry tag with git log'],
    ['5', 'The image is scanned for secrets before deploy (pushed before scanning, see step 5)', 'plant a fake gitleaks-matching token in /app: the build must turn red'],
    ['6', 'Deploy only after a named person approves, with a written record', 'log in as someone else: the job is invisible'],
    ['7', 'Secrets are not in Git and not in logs', 'the canary test'],
    ['8', 'Library and plugin versions are pinned', 'the cross-check program'],
  ], { fs: 16.5, kw: 40, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">Acceptance = taking over a new house: you don’t listen to the builder’s story, you flip every switch. Keep this table for 12.2.</p>` },

  { t: 'The picture: who stands where', body: `
${mapFig()}
<p class="cap" style="margin:0">Illustration — a taxi dispatch office: controller hands out work, agents drive, a label = kind of car; one driver only carries cash.</p>
${cmp(['Path under capstone/', 'Contents', 'From'], [
    ['controller/', 'Dockerfile, plugins.txt, compose.yaml, chuan-bi.sh, casc/, agent-ci/, agent-deploy/', '5.2, 3.1'],
    ['lib/vars/, lib/resources/', 'labflowRegistry.groovy (new), labflowBao.groovy, org/labflow/thong-bao.sh', '5.1, 5.6'],
    ['app/', 'stands for the LabFlow repo: Jenkinsfile, Jenkinsfile.deploy, ci/*.sh (from 9.2, not reprinted)', '9.2'],
    ['credential-can-co.yaml', 'credential IDs that must be created by hand', 'new'],
  ], { fs: 13.5, kw: 200, hm: ['#404040', B, O] })}` },

  { t: 'Step 1: pinned images and plugins', body: two(
    sh(`# artifactId:version
configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
script-security:1436.1438.v3dc5ef7d16f2
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.…8cd
matrix-auth:3.3
cloudbees-folder:6.1107.v31f8955765c8
audit-trail:472.vb_51e5934ec50
docker-workflow:653.v2f2c08eff0ec
credentials-binding:728.v902a_273b_8947
pipeline-milestone-step:152.v6e22b_8cfc66c
lockable-resources:1615.vda_dd7556473b_`, { title: 'controller/plugins.txt', fs: 12.5, hl: [13, 14, 15, 16] }) +
    `<p class="cap" style="margin:0">Last four lines are new vs chapter 5. Versions read on plugins.jenkins.io, 8–9 Dec 2026 — reopen the security advisories first. A plugin = a car modification part: without it a step does not exist; with too many, more things break.</p>`,
    sh(`FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt`, { title: 'controller/Dockerfile', fs: 12 }) +
    sh(`FROM docker:29.10.1-cli AS docker-cli
FROM node:22-bookworm-slim AS node
FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update \\
 && apt-get install -y --no-install-recommends git curl \\
 && rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node`, { title: 'controller/agent-ci/Dockerfile — excerpt (then npm link, docker CLI + buildx copied in)', fs: 12 }) +
    sh(`FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update \\
 && apt-get install -y --no-install-recommends git curl openssh-client \\
 && rm -rf /var/lib/apt/lists/*`, { title: 'controller/agent-deploy/Dockerfile — no Docker', fs: 12 }), 'r46') },

  { t: 'Step 2: JCasC — the controller in YAML', body: two(
    yml(`jenkins:
  systemMessage: "LabFlow CI - sua trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "\${trim:\${readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "\${trim:\${readFile:/run/secrets/lan_password}}"`, { fs: 12, hl: [3, 6] }) +
    `<p class="cap" style="margin:0">controller/casc/jenkins.yaml — excerpt 1 (also user cuong; projectMatrix: admin = Overall/Administer, authenticated = Overall/Read; audit-trail logBuildCause; labflow-lib defaultVersion v1.2.0). “sua trong Git” = edit in Git.</p>`,
    yml(`    - permanent:
        name: "agent-deploy"
        labelString: "deploy"
        mode: EXCLUSIVE
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent-deploy"
            port: 22
            credentialsId: "jgc-deploy-agent-key"`, { fs: 12, hl: [4, 11] }) +
    `<p class="cap" style="margin:0">Excerpt 2 — the second node (agent-ci: “linux docker”, NORMAL, 2 executors, key jgc-agent-key).</p>`) + `
${three(box('mode: EXCLUSIVE', 'agent-deploy only takes work whose label matches — work with no label never lands there.', 'xanh'),
    box('Two agents, two keys', 'Leaking one SSH key does not open both machines.', 'lam'),
    box('Lab shortcut', '<code>requireInitialManualTrust: false</code> trusts the host key on first contact — a real machine declares it in advance (5.2).', 'do2'))}` },

  { t: 'Credentials as code', body: `
${yml(`          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-deploy-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "\${readFile:/run/secrets/deploy_agent_key}"
          - usernamePassword:
              scope: GLOBAL
              id: "gitlab-read"
              username: "oauth2"
              password: "\${trim:\${readFile:/run/secrets/gitlab_token}}"`, { fs: 14, hl: [2, 9] })}
<p class="cap" style="margin:0">controller/casc/credentials.yaml — excerpt (jgc-agent-key is declared the same way). <code>scope: SYSTEM</code> = only Jenkins itself uses it; jobs cannot.</p>
${two(box('Only what the controller needs to stand up', 'The two agent keys come from /run/secrets at start-up — nothing is written into the YAML.', 'lam'),
    box('gitlab-read is the exception', 'GLOBAL because jobs fetch code and the library with it — so any branch’s Jenkinsfile can borrow it via withCredentials. Hence <b>read_repository only</b>.', 'do2'))}` },

  { t: 'Jobs as code: Job DSL', to: true, body: two(
    jf(`folder('labflow-deploy') {
  properties {
    authorizationMatrix {
      inheritanceStrategy { nonInheriting() }
      entries {
        user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
      }
    }
  }
}
pipelineJob('labflow-deploy/deploy-prod') {
  definition {
    cpsScm {
      scm { … branch('*/main') … }
      scriptPath('Jenkinsfile.deploy')`, { fs: 15, hl: [4, 15] }),
    box('Read three things', '<code>nonInheriting()</code>: the labflow-deploy folder inherits no permissions — only lan and admins see it. The deploy job reads its recipe <b>from main</b> (<code>branch(\'*/main\')</code>). A plain git source knows branches, not PRs (2.4).', 'lam') +
    `<p class="cap" style="margin:0">controller/casc/jobs.yaml (Job DSL inside <code>script: |</code>) — excerpt; <code>scm { … }</code> shortened here. Also folder labflow-ci (cuong: Job/Read, Build, Cancel) and the multibranch job labflow-ci/labflow.</p>`, 'r64') },

  { t: 'Step 3: Compose, and secrets at start-up', body: two(
    yml(`name: jgc-capstone
services:
  jenkins:
    build: .
    ports:
      - "127.0.0.1:8082:8080"
    environment:
      CASC_JENKINS_CONFIG: /var/jenkins_casc
      CASC_STRICT_SECRET_RESOLUTION: "true"
    secrets:
      - admin_password
  dind:
    image: docker:29.10.1-dind
    privileged: true`, { fs: 11.5, hl: [9, 14] }) +
    `<p class="cap" style="margin:0">controller/compose.yaml — excerpt (6 secrets; agent-ci via TLS to dind; agent-deploy). <b>privileged</b>: lab only.</p>`,
    sh(`set -euo pipefail
umask 077
mkdir -p secrets
printf 'secrets/\\n.env\\n' > .gitignore
for ten in admin lan cuong; do
  [ -f "secrets/\${ten}_password" ] || openssl rand -base64 24 > "secrets/\${ten}_password"
done
for khoa in agent_key deploy_agent_key; do
  [ -f "secrets/$khoa" ] || ssh-keygen -q -t ed25519 -N '' -C "$khoa" -f "secrets/$khoa"
done`, { title: 'controller/chuan-bi.sh (“prepare”) — excerpt; then asks for the GitLab token (read_repository) and writes .env', fs: 12 }) +
    sh(`# Folder credentials: create BY HAND after rebuilding the controller. IDs only, never values.
labflow-ci:
  - { id: ghcr-push, loai: "Username with password" }
  - { id: ghcr-read, loai: "Username with password" }
labflow-deploy:
  - { id: labflow-vps-key, loai: "SSH Username with private key" }
  - { id: labflow-known-hosts, loai: "Secret file" }`, { title: 'credential-can-co.yaml (“credentials needed”) — manual work, written down', fs: 12 }) +
    `<p class="cap" style="margin:0">Linux uid ≠ 1000: grant Jenkins (uid 1000) read with <code>setfacl -m u:1000:r</code> (not run).</p>`, 'r37') },

  { t: 'Step 4: one library step, labflowRegistry', body: `
${jf(`def call(Map config, Closure body) {
  withEnv(["DOCKER_CONFIG=\${env.WORKSPACE_TMP}/docker-\${env.BUILD_NUMBER}"]) {
    try {
      withCredentials([usernamePassword(credentialsId: config.credentialsId,
          usernameVariable: 'GHCR_USER', passwordVariable: 'GHCR_TOKEN')]) {
        sh '''
          set +x
          printf %s "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
        '''
      }
      body()
    } finally {
      sh 'rm -rf "$DOCKER_CONFIG"'
    }
  }
}`, { fs: 12, hl: [7, 11, 13] })}
<p class="cap" style="margin:0">lib/vars/labflowRegistry.groovy — excerpt (the guard <code>if (!config.credentialsId) error(…)</code> omitted): log in to GHCR for exactly one block of work, then clean up. Then commit, tag v1.2.0, push (not run).</p>
${icards([
    ['lock', 'body() outside withCredentials', 'The build commands no longer have GHCR_TOKEN.', G],
    ['folder', 'DOCKER_CONFIG per run', 'A temporary folder of this run, not shared with other runs.', B],
    ['trash', 'finally', 'The login folder is deleted even when the build fails.', O],
    ['warn', 'Not a wall', 'While body() runs, code there can still read config.json.', R],
  ], 4)}` },

  { t: 'Step 5: the CI Jenkinsfile (1/2)', body: `
${flow([
    { t: 'test', s: 'every branch · Node 22 + 24', mau: G },
    { t: 'build', s: 'main · fix SHA, push', mau: B },
    { t: 'scan', s: 'main · secrets in image', mau: R },
    { t: 'deploy', s: 'main · call deploy-prod', mau: P },
    { t: 'post', s: 'always · notify?', mau: '#666' },
  ], { h: 104, fs: 18 })}
${two(jf(`@Library('labflow-lib@v1.2.0') _
pipeline {
  agent none
  environment {
    IMAGE_REPO = 'ghcr.io/ten-cua-ban/labflow'
  }
  stages {
    stage('test') {
      failFast true
      matrix {
        axes {
          axis {
            name 'NODE'
            values '22', '24'`, { fs: 12, hl: [1, 3] }),
    jf(`        agent {
          docker {
            image "node:\${NODE}-bookworm"
            label 'docker'
          }
        }
        options {
          timeout(time: 10, unit: 'MINUTES')
        }
        stages {
          stage('chay-test') {
            steps {
              sh './ci/test.sh'
              sh './ci/smoke.sh'`, { fs: 12 }))}
<p class="cap" style="margin:0">app/Jenkinsfile — excerpt (also buildDiscarder 30). Not run (no Jenkins, no Groovy on the authoring machine): sh blocks and referenced names are checked in step 7. The test containers hold <b>no secret</b>.</p>` },

  { t: 'Step 5: the CI Jenkinsfile (2/2)', body: two(
    jf(`    stage('build') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 15, unit: 'MINUTES') }
      steps {
        script {
          env.SHA = env.GIT_COMMIT
        }
        labflowRegistry(credentialsId: 'ghcr-push') {
          sh '''
            docker build -t "$IMAGE_REPO:$SHA" .
            docker push "$IMAGE_REPO:$SHA"
          '''`, { fs: 12.5, hl: [10, 12] }) + `<p class="cap" style="margin:0">Excerpt. scan is the same shape with ghcr-read and <code>./ci/scan.sh "$IMAGE_REPO:$SHA"</code> (TMPDIR = WORKSPACE_TMP).</p>`,
    jf(`    stage('deploy') {
      when { branch 'main' }
      steps {
        build job: '/labflow-deploy/deploy-prod',
              parameters: [string(name: 'SHA', value: env.SHA)]
      }
    }
  }
  post {
    always {
      node('docker') {
        labflowBao()
      }
    }
  }`, { fs: 12.5, hl: [11] }) +
    box('Trap — workspace step in post, agent none', 'Post stands on no machine: labflowBao() fails at the very end, after all is green. Wrap in <code>node(\'docker\')</code>.', 'do2')) + `
<p class="cap" style="margin:0">No disableConcurrentBuilds(): <code>build job:</code> waits for the child; a run waiting for approval would block all later runs. <code>env.SHA = env.GIT_COMMIT</code> fixes the commit once. cuongthai.com, 23/09/2026: HEAD at push time instead of the deployed commit ⇒ 26 undeployed commits reached GitHub.</p>` },

  { t: 'Which copy is scanned — and when?', body: two(
    box('Which copy does the scanner see?', 'build and scan share one dind daemon: the image just built is still there, so <code>docker create</code> in scan.sh takes the <b>local copy</b>, not GHCR’s (someone may have overwritten the tag). To scan the registry copy, add before scan.sh (not in this file set):', 'lam') +
    sh(`docker pull "$IMAGE_REPO:$SHA"`, { title: 'one extra line in the scan stage', fs: 16 }) +
    `<div class="vsd"><div class="sai"><div class="h">This set: build → push → scan</div><p style="margin:0;font-size:18px">Red: deploy stopped — but the image is <b>already published</b>.</p></div><div class="dung"><div class="h">Better: build → scan → push</div><p style="margin:0;font-size:18px">Red: the run stops; the image never left the daemon.</p></div></div>`,
    sh(`labflowRegistry(credentialsId: 'ghcr-push') {
  sh '''
    export TMPDIR="$WORKSPACE_TMP"
    mkdir -p "$TMPDIR"
    docker build -t "$IMAGE_REPO:$SHA" .
    ./ci/scan.sh "$IMAGE_REPO:$SHA"
    docker push "$IMAGE_REPO:$SHA"
  '''
}`, { title: 'the fix: one stage — sh runs with -e, a red scan.sh means no push', fs: 12.5 }) +
    `<p class="cap" style="margin:0">Not run on Jenkins; passes shellcheck. Trade-off: scan.sh runs while a push-capable login sits in DOCKER_CONFIG (adjust the canary program too).</p>` +
    box('Kept the old order and scan is red on a real secret?', '<b>Rotate the secret at once</b>, then delete the image — deleting alone is not enough, someone may have pulled it. Analogy: posting a letter, then checking whether you slipped a key inside.', 'do2')) },

  { t: 'Making the scan gate turn red', body: `
${sh(`printf 'export const token = "ghp_%s";\\n' "$(od -An -N18 -tx1 /dev/urandom | tr -d ' \\n')" > src/chim-gia.mjs`, { title: 'temporary line in the build stage’s sh block, before docker build (chim-gia = fake bird) — run with dash + gitleaks here (red), not on Jenkins', fs: 12.5 })}
${two(cmp(['String in a temp folder', 'ci/scan.sh (gitleaks 8.30.1)'], [
      ['<code>abc123</code>', '<span class="xanh">exit 0</span>'],
      ['<code>ghp_</code> + 36 random characters', '<span class="do">exit 3</span>'],
    ], { fs: 16, kw: 250, hm: ['#404040', R] }) +
    `<p class="cap" style="margin:0">Real run; ${TR}. gitleaks reports only strings matching a rule — and scan.sh only scans the image’s /app (0.1’s Dockerfile copies src/ there).</p>` +
    box('Done when', 'scan is red and there is no new deploy-prod run.', 'xanh'),
    stageView(['printf / rm', 'build', 'scan', 'deploy'], [
      { n: 'test run', st: ['ok', 'ok', 'fail', 'skip'], t: ['printf', '', 'red', ''] },
      { n: 'cleanup', st: ['ok', 'ok', 'ok', 'wait'], t: ['rm -f', '', 'green', 'reject?'] },
      { n: 'restore', st: ['skip', 'ok', 'ok', 'ok'], t: ['none', '', '', ''] },
    ], { w: 560, nw: 110, rh: 40, fs: 15 }) +
    box('Removing printf is not enough', 'src/chim-gia.mjs is <b>untracked</b>: it stays in the agent’s workspace and the next build still COPYs it. Replace printf with <code>rm -f src/chim-gia.mjs</code> (let other main runs finish), see green, drop rm, delete the test images. Illustration above.', 'do2'))}` },

  { t: 'Step 6: the approval stage', body: two(
    jf(`    stage('duyet') {
      options { timeout(time: 24, unit: 'HOURS') }
      input {
        message 'Deploy to production?'
        ok 'Deploy'
        submitter 'lan'
        submitterParameter 'NGUOI_DUYET'
      }
      steps {
        script {
          env.DUYET_BOI = env.NGUOI_DUYET
        }
        milestone(2)
      }
    }`, { fs: 14, hl: [6, 7, 11] }) +
    `<p class="cap" style="margin:0">app/Jenkinsfile.deploy — excerpt (duyet = approve, NGUOI_DUYET = approver). Not run.</p>`,
    flow([{ t: 'kiem-sha', s: 'SHA on main · milestone(1)', mau: B }], { w: 437, h: 96, fs: 17 }) +
    flow([{ t: 'duyet', s: 'input: lan approves · milestone(2)', mau: O }], { w: 437, h: 96, fs: 17 }) +
    flow([{ t: 'deploy', s: 'lock + timeout + credentials', mau: G }], { w: 437, h: 96, fs: 17 }) +
    box('Copy the approver into env', 'Input parameters live only for the rest of that stage ⇒ <code>env.DUYET_BOI</code>. Admins can approve even if not in submitter (9.2).', 'lam'), 'r64') },

  { t: 'Step 6: the deploy stage and its record', body: `
${jf(`      steps {
        lock(resource: 'labflow-production') {
          timeout(time: 15, unit: 'MINUTES') {
            withCredentials([
              sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
              file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
            ]) {
              sh './ci/deploy.sh "$SHA"'
      …
      post {
        always {
          sh 'echo "sha=$SHA duyet=$DUYET_BOI" > phieu-deploy.txt'
          archiveArtifacts artifacts: 'phieu-deploy.txt'`, { fs: 12.5, hl: [12, 13] })}
<p class="cap" style="margin:0">app/Jenkinsfile.deploy, deploy stage on label deploy — excerpt (… = closing braces). phieu-deploy.txt = the deploy record, archived with the run. Change DEPLOY_HOST and APP_URL for your practice machine.</p>
${three(box('lock', 'One deploy at a time on labflow-production (Lockable Resources).', 'lam'),
    box('milestone', 'An older run cannot overtake a newer one past the same milestone.', 'xanh'),
    box('Credentials from the folder', 'labflow-vps-key + labflow-known-hosts live only in labflow-deploy.', ''))}` },

  { t: 'Step 7: cross-check before pushing', body: two(
    cmp(['01-kiem-truoc.mjs check', 'Clean set', 'Broken copy'], [
      ['controller takes no builds (numExecutors 0)', 'PASS', 'PASS'],
      ['account self sign-up off', 'PASS', 'PASS'],
      ['no secret written straight into YAML', 'PASS', 'PASS'],
      ['every plugin pinned', 'PASS', 'PASS'],
      ['every label in the Jenkinsfiles has an agent', 'PASS', '<span class="do">FAIL: depoly</span>'],
      ['Jenkinsfile credentials in folder labflow-ci', 'PASS', '<span class="do">FAIL: ghcr-psuh</span>'],
      ['Jenkinsfile.deploy credentials in labflow-deploy', 'PASS', 'PASS'],
      ['@Library pinned to the version JCasC declares', 'PASS', 'PASS'],
      ['plugins.txt has every plugin a step needs', 'PASS', '<span class="do">FAIL: lockable-resources</span>'],
      ['Job DSL scriptPath points to a real file', 'PASS', 'PASS'],
      ['result', '<span class="xanh">clean</span>', '<span class="do">3 failures</span>'],
    ], { fs: 12.5, kw: 290, hm: ['#404040', G, R] }) +
    `<p class="cap" style="margin:0">node kiem/01-kiem-truoc.mjs capstone — real run; broken copy: ghcr-push → ghcr-psuh, lockable-resources line deleted, label 'deploy' → 'depoly'. ${TR}.</p>`,
    box('Why', 'Most mistakes name something that does not exist; a wrong label just <b>sits in the queue</b>.', 'lam') +
    box('A checker never seen red is not trustworthy', 'Hence the broken copy. Limits: compares text, no Groovy, cannot see your real credentials.', 'do2') +
    cmp(['Also checked (real js-yaml, shellcheck)', ''], [
      ['5 YAML files (compose, 3× casc, credential-can-co)', '<span class="xanh">yaml ok</span>'],
      ['shellcheck 6 .sh files', '<span class="xanh">exit 0</span>'],
      ['shellcheck 9 sh blocks in Groovy', '<span class="xanh">exit 0</span>'],
    ], { fs: 13.5, kw: 230, hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0">Jenkinsfile syntax: only your Jenkins can check it (linter, 2.1).</p>`, 'r64') },

  { t: 'Secrets stay out of logs: the canary', body: `
${flow([
    { t: 'Store', s: 'folder credential', mau: B },
    { t: 'Borrow', s: 'withCredentials → env var', mau: O },
    { t: 'Use', s: 'docker login via stdin', mau: P },
    { t: 'Work', s: 'body(): no token var', mau: G },
    { t: 'Clean', s: 'finally: delete login', mau: '#666' },
  ], { h: 96, fs: 17 })}
${cmp(['02-chim-moi.mjs variant', 'Build exit', 'Fake token found in'], [
    ['A. hasty (double quotes, -p)', '0', '<span class="do">log, command arguments, script file, build-step env, leftover file</span>'],
    ['B. single quotes, three faults left', '0', '<span class="do">log, build-step env, leftover file</span>'],
    ['C. capstone', '0', '<span class="xanh">nowhere</span>'],
    ['C′. capstone, build fails', '1', '<span class="xanh">nowhere</span>'],
  ], { fs: 15, kw: 290, hm: ['#404040', B, R] })}
${cmp(['Fault in B', 'Leaks in', 'How C fixes it'], [
    ['no set +x: -x prints the printf command after expansion', 'log', 'set +x'],
    ['the build runs inside withCredentials', 'build-step env', 'body() outside withCredentials'],
    ['the login folder is never cleaned', 'leftover file', 'finally deletes DOCKER_CONFIG'],
  ], { fs: 14.5, kw: 400, hm: ['#404040', R, G] })}
<p class="cap" style="margin:0">SIMULATION — real sh blocks from the library + Jenkinsfile run with dash -xe, fake docker, <b>no log masking</b> (the pipeline must be clean even if masking misses); ${TR}. Adding only set +x to B is not enough (tried).</p>` },

  { t: 'Step 8a: everything that matters into Git', body: two(
    sh(`chmod +x ci/*.sh
git add Jenkinsfile Jenkinsfile.deploy ci
git ls-files -s ci        # every line must start with 100755
git commit -m "them pipeline LabFlow"
git push origin main`, { title: 'reference — inside the LabFlow repo (not run)', fs: 13 }) +
    `<p class="cap" style="margin:0">Replace every ten-cua-ban (“your name”) first. Still 100644? <code>git update-index --chmod=+x ci/*.sh</code>.</p>` +
    sh(`cd jgc-lab/capstone
(cd controller && chmod +x chuan-bi.sh && ./chuan-bi.sh)
git init -b main
git add controller credential-can-co.yaml
git ls-files        # check: no secrets/ and no .env
git commit -m "cau hinh controller LabFlow"`, { title: 'reference — the config repo (then remote add + push; not run)', fs: 12.5 }),
    sh(`controller/.gitignore
controller/Dockerfile
controller/agent-ci/Dockerfile
controller/agent-deploy/Dockerfile
controller/casc/credentials.yaml
controller/casc/jenkins.yaml
controller/casc/jobs.yaml
controller/chuan-bi.sh
controller/compose.yaml
controller/plugins.txt
credential-can-co.yaml`, { title: 'git ls-files — really run on a temp copy with a fake token', fs: 12.5 }) +
    box('Criterion 1 needs this', 'If controller/ lives only on this machine, it burns with it. chuan-bi.sh <b>before</b> git add: it writes the .gitignore that keeps secrets/ and .env out. Keep the repo private; store secrets/ separately.', 'do2'), 'r64') },

  { t: 'Step 8b: delete and rebuild', body: `
${sh(`cd controller        # you are in jgc-lab/capstone
docker compose up -d --build
docker compose ps
# open http://localhost:8082, log in as admin (password in secrets/admin_password)
# controller-loss drill: remove ONLY the volume of project jgc-capstone
docker compose rm -sf jenkins
docker volume rm jgc-capstone_capstone_home
time docker compose up -d jenkins`, { title: 'reference — not run (no Docker, no Jenkins on the authoring machine)', fs: 13.5, hl: [6, 7, 8] })}
${box('You should see', 'No setup wizard; the same password logs in; Manage Jenkins → Nodes shows agent-ci and agent-deploy connected; two folders and two jobs. <code>time</code> measures container creation only — time it yourself until you can log in. Done when all four hold and you clicked no configuration.', 'xanh')}
${flow([
    { t: '1 · 4 folder credentials', s: 'IDs from credential-can-co.yaml', mau: B },
    { t: '2 · scan multibranch', s: 'child jobs appear', mau: O },
    { t: '3 · deploy-prod, empty SHA', s: 'must fail at the SHA gate', mau: R },
    { t: '4 · run main', s: 'approve as lan, open the record', mau: G },
  ], { h: 104, fs: 16 })}` },

  { t: 'What comes back from Git — and what does not', body: `
${cmp(['Item', 'Back from Git?', 'To keep it'], [
    ['accounts, permissions, agents, library, folders, jobs', '<span class="xanh">Yes</span>', 'review YAML changes like code'],
    ['system credentials', 'yes, if secrets/ survives', 'keep secrets/ in a secret store, apart from Git'],
    ['folder credentials', '<span class="do">No</span>', 'runbook + backup of JENKINS_HOME'],
    ['build history, deploy records, audit log', '<span class="do">No</span>', 'back up (lesson 10.1) or ship elsewhere'],
  ], { fs: 16, kw: 420, hm: ['#404040', B, O] })}
${cmp(['ID (folder)', 'Type', 'Rights / contents'], [
    ['ghcr-push (labflow-ci)', 'Username with password', 'write:packages'],
    ['ghcr-read (labflow-ci)', 'Username with password', 'read:packages'],
    ['labflow-vps-key (labflow-deploy)', 'SSH Username with private key', 'key of account deploy, forced to run only <code>deploy &lt;sha&gt;</code>'],
    ['labflow-known-hosts (labflow-deploy)', 'Secret file', 'a known_hosts file whose fingerprint you verified'],
  ], { fs: 15, kw: 330, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">GHCR tokens: classic personal access tokens (9.2). Target setup: 8.3; no practice machine ⇒ a red deploy stage is expected.</p>
${box('GitLab, 31 January 2017 (8.4)', '“It can be rebuilt” is true only after you have <b>really deleted it and really rebuilt it</b>.', 'do2')}` },

  { t: 'Attacker’s view: where it is still open', body: two(
    flow([{ t: '1 · push a branch', s: "Jenkinsfile: label 'docker'", mau: '#555' }], { w: 320, h: 96, fs: 16 }) +
    flow([{ t: '2 · command dind', s: 'the privileged daemon obeys', mau: R }], { w: 320, h: 96, fs: 16 }) +
    flow([{ t: '3 · reach the Docker host', s: 'controller, secrets/, others’ images', mau: R }], { w: 320, h: 96, fs: 16 }) +
    `<p class="cap" style="margin:0">The most dangerous path (no exploitation tried). Defence: separate single-use build machines apart from controller and deploy machine; no untrusted branches/PRs on that daemon (3.3).</p>`,
    box('An honest acceptance records what does not pass', 'A branch’s Jenkinsfile is code: whoever pushes can write <code>label \'deploy\'</code> — EXCLUSIVE only stops unlabelled work. Need a job restriction (e.g. Job Restrictions plugin, not tried) or a separate production controller.', 'do2') +
    box('Also open', 'Child jobs in labflow-ci can use ghcr-push: limit who pushes branches, deploy by digest. The image reaches the registry before the scan (rotate + delete). Other runs’ DOCKER_CONFIG readable in the shared workspace.', 'do2') +
    box('The controller is the key cabinet', 'CVE-2024-23897 (advisory 24 January 2024): arbitrary file read on the controller through the CLI. Follow advisories, upgrade, don’t expose Jenkins to the Internet.', 'lam'), 'r37') },

  { t: 'What if…? cuongthai.com, companies', body: `
${icards([
    ['key', 'ghcr-read forgotten after a rebuild?', 'test and build stay green; the run fails at scan — the cross-check only reads files.', O],
    ['sync', 'Jenkins restarts during approval?', 'Don’t guess: try it on the lab, write it into the runbook — an item for 12.3.', B],
    ['merge', 'Two commits reach main close together?', 'lock only queues; milestone stops the older run. cuongthai.com 19–20/08/2026: one version built twice — queueing does not block duplicates.', P],
    ['tag', 'Someone moves library tag v1.2.0?', 'Behaviour changes while the Jenkinsfile does not: protect tags on the library repo, or pin by SHA.', R],
  ], 2)}
${two(box('cuongthai.com', 'One VPS, home-built images, one manual deploy script, secrets in the VPS .env. A Jenkins for one person = one more server to patch and back up: <b>not worth it yet</b>. Take home: fix the SHA, smoke after deploy, rehearse rebuilding.', 'lam'),
    box('Companies', 'Config repo, library and Jenkinsfiles reviewed (UI change = temporary); upgrades tried on a twin controller; SSO/LDAP groups approve (5.5); prod agents separated from PR agents. Interns: add a check, pin plugins, write the runbook.', 'xanh'))}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'The Jenkins disk dies — what do you do?', 'Rebuild from a pinned image, plugins.txt, JCasC; load secrets again; restore history from backup. JCasC holds no history, no manual parts.', '“With JCasC no backup is needed”'],
    ['Fresher', 'Credentials are masked — why worry?', 'Masking only replaces matching log strings; the secret still sits in arguments, temp files, other steps’ env. -x still prints the printf.', 'Talking only about the ****'],
    ['1–2 yrs', 'Design a deploy approval in Jenkins.', 'Separate job read from main, credentials in its folder, input holding no agent, SHA check, milestone + lock, a stored record.', 'Treating input as authorization'],
    ['3+ yrs', 'Which paths still let a developer take over prod?', 'label docker → privileged dind (Docker host = controller in the lab); the deploy label; overwriting images; admin rights; moving library tags — with costs.', 'Claiming it is already secure'],
  ], { fs: 20, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:24px">
<li>The project passes when <b>every criterion has a way to be tested</b>, not when one build is green</li>
<li>Controller = pinned image + plugin list + JCasC; whatever is not code belongs in the <b>runbook</b></li>
<li>Two agents, two keys — but <b>a label is not a permission</b></li>
<li>One library step for the login: set +x, stdin and clean-up right <b>once</b></li>
<li>The cross-check catches wrong names before Jenkins; the <b>canary</b> catches leaks before the client</li>
<li>Always state <b>what is still open</b> when you hand over</li>
</ul>
${box('Next', '<b>12.2 — GitLab CI</b>: the same LabFlow as a DAG pipeline, registry, protected environments, review apps.', 'lam')}` },
]);
