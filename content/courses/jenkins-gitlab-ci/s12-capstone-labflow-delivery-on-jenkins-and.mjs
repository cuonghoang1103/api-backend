/**
 * jenkins-gitlab-ci — Chapter 12 — Capstone: LabFlow delivery on Jenkins and GitLab CI / Chương 12 — Dự án cuối khoá: phát hành LabFlow trên Jenkins và GitLab CI
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T04:18. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 12 — Capstone: LabFlow delivery on Jenkins and GitLab CI|||Chương 12 — Dự án cuối khoá: phát hành LabFlow trên Jenkins và GitLab CI",
  description: "Một ứng dụng, hai nền CI, cùng tiêu chuẩn.",
  lessons: [
    {
      title: "12.1 — Jenkins: JCasC controller, Docker agents, shared library, full Jenkinsfile|||12.1 — Jenkins: controller dựng bằng JCasC, agent Docker, shared library, Jenkinsfile đầy đủ",
      slug: "jgc-12-1-jenkins",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép controller JCasC, agent Docker, shared library và hai Jenkinsfile thành bộ LabFlow bàn giao được: soát chéo tệp, thử bí mật rò bằng token giả và diễn tập dựng lại.",
      content: `${SL('jgc-12-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Capstone, Jenkins part</span>
<h2>A Jenkins is ready for handover when it can be deleted and rebuilt, releases only after approval, and does not drop secrets</h2>
<p class="lead">This lesson assembles the pieces from earlier chapters into one complete set for LabFlow: a controller built with JCasC, Docker agents, a shared library and two Jenkinsfiles. You finish with a project folder to hand in, two programs that check it, and a clear statement of where it is still open.</p>

<p>Scenario: in the third week of your internship the team lead says, "The client wants the pipeline handed over. If the Jenkins machine burns down, their people must rebuild it from Git. Production deploys need an approver. Logs sent to the client must contain no passwords." Those three sentences are the three points of this lesson.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Safe deploys</a>: environments, one deploy at a time, smoke tests (quick checks of the main routes after a deploy) and automatic rollback. This lesson keeps the same requirements, but Jenkins has no built-in "environment with reviewers" and nobody looks after the server for you, so you assemble and build it yourself.</p></div>

<h3>The task: eight acceptance criteria</h3>
<p><strong>Acceptance</strong> means checking that the product does what was promised. Think of taking over a new house: you do not listen to the builder's story, you flip every switch. Each row below needs a way to flip it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-2-gitlab">Lesson 12.2</a> will do the same application on GitLab CI, so keep this table for comparison.</p>
<table>
<thead><tr><th>#</th><th>Criterion</th><th>How to test it</th></tr></thead>
<tbody>
<tr><td>1</td><td>The controller can be rebuilt from files in Git</td><td>Delete the volume, rebuild, log in</td></tr>
<tr><td>2</td><td>The controller runs no builds</td><td><code>numExecutors: 0</code></td></tr>
<tr><td>3</td><td>Tests run on Node 22 and 24, each in a clean container</td><td>Look at both matrix branches</td></tr>
<tr><td>4</td><td>The image tag is the exact commit SHA</td><td>Compare the registry tag with <code>git log</code></td></tr>
<tr><td>5</td><td>The image is scanned for secrets before deploy (this set pushes the image <em>before</em> scanning, see Step 5)</td><td>Plant a fake token that <strong>matches a gitleaks rule</strong> inside the image's <code>/app</code>; the build must turn red</td></tr>
<tr><td>6</td><td>Deploy only after a named person approves, with a written record</td><td>Log in as someone else; the job is invisible</td></tr>
<tr><td>7</td><td>Secrets are not in Git and not in logs</td><td>Run the canary test below</td></tr>
<tr><td>8</td><td>Library and plugin versions are pinned</td><td>The cross-check program</td></tr>
</tbody>
</table>

<h3>The picture: who stands where</h3>
<p>Back to the taxi dispatch office: the <strong>controller</strong> takes and hands out work, <strong>agents</strong> are the drivers, a <strong>label</strong> says which kind of car. This project has two very different drivers: one does daily deliveries, one only carries cash.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git (3 places)</span><span class="lz-v">Application repo (Jenkinsfile, <code>ci/</code>), library repo <code>labflow-lib</code>, configuration repo (<code>controller/</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Built from a pinned image + <code>plugins.txt</code> + JCasC YAML. No executors (build slots). Holds the credential store.</span></div>
<div class="lz-layer"><span class="lz-k">agent-ci · labels linux docker</span><span class="lz-v">Runs test, build, scan. Talks to its own Docker daemon (dind: Docker inside a container).</span></div>
<div class="lz-layer"><span class="lz-k">agent-deploy · label deploy</span><span class="lz-v">Takes only work that names its label. No Docker. The only place that holds the SSH key to the server.</span></div>
<div class="lz-layer"><span class="lz-k">LabFlow server</span><span class="lz-v">Receives the command <code>deploy &lt;sha&gt;</code> over SSH.</span></div>
</div>

<h3>The project files</h3>
<p>Create <code>jgc-lab/capstone</code> (continuing the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>). Most pieces you have already written; the last column says where.</p>
<table>
<thead><tr><th>Path under capstone/</th><th>Contents</th><th>From</th></tr></thead>
<tbody>
<tr><td><code>controller/</code></td><td><code>Dockerfile</code>, <code>plugins.txt</code>, <code>compose.yaml</code>, <code>chuan-bi.sh</code>, <code>casc/</code>, <code>agent-ci/</code>, <code>agent-deploy/</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">5.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">3.1</a></td></tr>
<tr><td><code>lib/vars/</code>, <code>lib/resources/</code></td><td><code>labflowRegistry.groovy</code> (new), <code>labflowBao.groovy</code>, <code>org/labflow/thong-bao.sh</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">5.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-6-lab">5.6</a></td></tr>
<tr><td><code>app/</code></td><td>Stands for the LabFlow repo: <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code>, <code>ci/*.sh</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">9.2</a></td></tr>
<tr><td><code>credential-can-co.yaml</code></td><td>Credential IDs that must be created by hand</td><td>New</td></tr>
</tbody>
</table>
<p>The five files <code>ci/test.sh</code>, <code>smoke.sh</code>, <code>scan.sh</code>, <code>deploy.sh</code>, <code>kiem-sha.sh</code> are unchanged from lesson 9.2. The two notification files are unchanged from the lesson 5.6 solution. They are not reprinted here.</p>

<h3>Step by step 1: the controller image and two agents</h3>
<p>A <strong>plugin</strong> is like a car modification part: without it a Jenkinsfile step does not exist, with too many you have more things to break. File <code>controller/plugins.txt</code>:</p>
<pre><code class="language-text"># artifactId:version
configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
script-security:1436.1438.v3dc5ef7d16f2
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.va_250881b_08cd
matrix-auth:3.3
cloudbees-folder:6.1107.v31f8955765c8
audit-trail:472.vb_51e5934ec50
docker-workflow:653.v2f2c08eff0ec
credentials-binding:728.v902a_273b_8947
pipeline-milestone-step:152.v6e22b_8cfc66c
lockable-resources:1615.vda_dd7556473b_</code></pre>
<p>Compared with chapter 5 the last four lines are new: Docker Pipeline, Credentials Binding, Milestone and Lockable Resources. Versions were read on plugins.jenkins.io on 8–9 December 2026. Before using them, reopen the <a href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">security advisories</a>. If installation asks for a higher dependency version, pin it exactly as the tool says.</p>
<p><code>controller/Dockerfile</code>, then <code>controller/agent-ci/Dockerfile</code> (the agent image from lesson 3.1), then <code>controller/agent-deploy/Dockerfile</code>:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">FROM docker:29.10.1-cli AS docker-cli
FROM node:22-bookworm-slim AS node

FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends git curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/docker-buildx /usr/local/libexec/docker/cli-plugins/docker-buildx</code></pre>
<pre><code class="language-text">FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends git curl openssh-client &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*</code></pre>

<h3>Step 2: the controller in three YAML files</h3>
<p><strong>JCasC</strong> (Jenkins Configuration as Code) is the assembly drawing of the whole dispatch office. File <code>controller/casc/jenkins.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - sua trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lan_password}}"
        - id: "cuong"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/cuong_password}}"
  authorizationStrategy:
    projectMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"
  nodes:
    - permanent:
        name: "agent-ci"
        labelString: "linux docker"
        mode: NORMAL
        remoteFS: "/home/jenkins/agent"
        numExecutors: 2
        launcher:
          ssh:
            host: "agent-ci"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false
    - permanent:
        name: "agent-deploy"
        labelString: "deploy"
        mode: EXCLUSIVE
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent-deploy"
            port: 22
            credentialsId: "jgc-deploy-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false

unclassified:
  location:
    url: "http://localhost:8082/"
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5
  globalUntrustedLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "v1.2.0"
        implicit: false
        allowVersionOverride: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://gitlab.com/ten-cua-ban/labflow-lib.git"
                credentialsId: "gitlab-read"</code></pre>
<p>New compared with 5.2: <strong>two nodes</strong>. <code>mode: EXCLUSIVE</code> means the agent only takes work whose label expression matches it; work without a label never lands on <code>agent-deploy</code>. The two agents use <strong>two different SSH keys</strong>: leaking one does not open both.</p>
<div class="callout warn"><p><strong>The lab is easier than real life:</strong> <code>requireInitialManualTrust: false</code> trusts the SSH host key on first connection. A real machine must declare the key in advance, as lesson 5.2 said.</p></div>
<p><code>controller/casc/credentials.yaml</code> holds only what the controller needs to stand up by itself. <code>scope: SYSTEM</code> means only Jenkins itself uses it; jobs cannot:</p>
<pre><code class="language-yaml">credentials:
  system:
    domainCredentials:
      - credentials:
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "&#36;{readFile:/run/secrets/agent_key}"
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-deploy-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "&#36;{readFile:/run/secrets/deploy_agent_key}"
          - usernamePassword:
              scope: GLOBAL
              id: "gitlab-read"
              username: "oauth2"
              password: "&#36;{trim:&#36;{readFile:/run/secrets/gitlab_token}}"</code></pre>
<p><code>gitlab-read</code> is the exception: it is <code>scope: GLOBAL</code> because jobs need it to fetch the code (and the library). Jobs cannot get the two agent keys, but <strong>the Jenkinsfile of any branch can borrow</strong> <code>gitlab-read</code> with <code>withCredentials</code>. That is why the token gets <code>read_repository</code> only.</p>
<p><code>controller/casc/jobs.yaml</code> uses Job DSL (a language for declaring jobs as code) to create two folders, one multibranch job (a child job per branch) and one deploy job:</p>
<pre><code class="language-yaml">jobs:
  - script: |
      folder('labflow-ci') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('cuong'); permissions(['Job/Read', 'Job/Build', 'Job/Cancel']) }
            }
          }
        }
      }
      folder('labflow-deploy') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { nonInheriting() }
            entries {
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }
      multibranchPipelineJob('labflow-ci/labflow') {
        branchSources {
          git {
            id = 'labflow'
            remote('&#36;{LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
            credentialsId('gitlab-read')
          }
        }
      }
      pipelineJob('labflow-deploy/deploy-prod') {
        definition {
          cpsScm {
            scm {
              git {
                remote {
                  url('&#36;{LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
                  credentials('gitlab-read')
                }
                branch('*/main')
              }
            }
            scriptPath('Jenkinsfile.deploy')
          }
        }
      }</code></pre>
<p>Read three things. <code>nonInheriting()</code>: the <code>labflow-deploy</code> folder does not inherit permissions from above, so only <code>lan</code> and administrators see it. <code>scriptPath('Jenkinsfile.deploy')</code> with <code>branch('*/main')</code>: the deploy job always reads its recipe from <code>main</code>. The plain <code>git</code> source of the multibranch job knows branches only, not pull requests; PR builds need the GitHub or GitLab branch source plugin (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a>).</p>

<h3>Step 3: Compose, and secrets at start-up</h3>
<p><code>controller/compose.yaml</code> uses project name <code>jgc-capstone</code> and port 8082, separate from earlier labs:</p>
<pre><code class="language-yaml">name: jgc-capstone
services:
  jenkins:
    build: .
    ports:
      - "127.0.0.1:8082:8080"
    environment:
      CASC_JENKINS_CONFIG: /var/jenkins_casc
      CASC_STRICT_SECRET_RESOLUTION: "true"
      JAVA_OPTS: "-Djenkins.install.runSetupWizard=false"
    volumes:
      - capstone_home:/var/jenkins_home
      - ./casc:/var/jenkins_casc:ro
    secrets:
      - admin_password
      - lan_password
      - cuong_password
      - agent_key
      - deploy_agent_key
      - gitlab_token

  agent-ci:
    build: ./agent-ci
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{CI_AGENT_PUBKEY}
      DOCKER_HOST: tcp://docker:2376
      DOCKER_CERT_PATH: /certs/client
      DOCKER_TLS_VERIFY: "1"
    volumes:
      - docker_certs:/certs/client:ro
      - agent_workspace:/home/jenkins/agent
    depends_on: [dind]

  agent-deploy:
    build: ./agent-deploy
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{DEPLOY_AGENT_PUBKEY}

  dind:
    image: docker:29.10.1-dind
    privileged: true
    environment:
      DOCKER_TLS_CERTDIR: /certs
    volumes:
      - docker_certs:/certs/client
      - agent_workspace:/home/jenkins/agent
      - dind_data:/var/lib/docker
    networks:
      default:
        aliases: [docker]

secrets:
  admin_password: { file: ./secrets/admin_password }
  lan_password: { file: ./secrets/lan_password }
  cuong_password: { file: ./secrets/cuong_password }
  agent_key: { file: ./secrets/agent_key }
  deploy_agent_key: { file: ./secrets/deploy_agent_key }
  gitlab_token: { file: ./secrets/gitlab_token }

volumes:
  capstone_home:
  docker_certs:
  agent_workspace:
  dind_data:</code></pre>
<p><code>privileged: true</code> on <code>dind</code> gives that container very large power over its host. The lab accepts it; in real life the build agent must sit on its own machine. <code>controller/chuan-bi.sh</code> generates passwords and keys <strong>on your machine</strong>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside capstone/controller. The secrets/ folder must NOT go into Git.
set -euo pipefail
umask 077
mkdir -p secrets
printf 'secrets/&#92;n.env&#92;n' &gt; .gitignore

for ten in admin lan cuong; do
  [ -f "secrets/&#36;{ten}_password" ] || openssl rand -base64 24 &gt; "secrets/&#36;{ten}_password"
done
for khoa in agent_key deploy_agent_key; do
  [ -f "secrets/$khoa" ] || ssh-keygen -q -t ed25519 -N '' -C "$khoa" -f "secrets/$khoa"
done
if [ ! -f secrets/gitlab_token ]; then
  read -r -s -p 'Paste a GitLab token (read_repository only): ' token
  echo
  printf '%s&#92;n' "$token" &gt; secrets/gitlab_token
fi
printf 'CI_AGENT_PUBKEY=%s&#92;nDEPLOY_AGENT_PUBKEY=%s&#92;n' &#92;
  "$(cat secrets/agent_key.pub)" "$(cat secrets/deploy_agent_key.pub)" &gt; .env
echo "Done. Passwords are in secrets/."</code></pre>
<div class="callout warn"><p><strong>Linux with a uid other than 1000 (not run in this lesson):</strong> <code>umask 077</code> creates the secret files with mode <code>600</code>, readable by their owner only. A Compose <code>file:</code> secret keeps the host ownership, while Jenkins in the container runs as uid 1000. If <code>id -u</code> does not print <code>1000</code>, the controller cannot read <code>/run/secrets/*</code> when loading JCasC (check <code>docker compose logs jenkins</code>). Grant read access to uid 1000 alone (package <code>acl</code>) after running <code>chuan-bi.sh</code> and before <code>docker compose up</code> in Step 8:</p></div>
<pre><code class="language-bash">id -u
cd jgc-lab/capstone/controller
setfacl -m u:1000:r secrets/admin_password secrets/lan_password secrets/cuong_password &#92;
  secrets/agent_key secrets/deploy_agent_key secrets/gitlab_token
docker compose restart jenkins   <span class="tok-comment"># only needed if it was already up</span></code></pre>
<p>The four project credentials (<code>ghcr-push</code>, <code>ghcr-read</code>, <code>labflow-vps-key</code>, <code>labflow-known-hosts</code>) belong to <strong>folders</strong>, so jobs outside the folder cannot use them. This file set does <strong>not</strong> declare them as code: you create them by hand after the build. Manual work must be written down, hence <code>credential-can-co.yaml</code>:</p>
<pre><code class="language-yaml"># Folder credentials: create BY HAND after rebuilding the controller. IDs only, never values.
labflow-ci:
  - { id: ghcr-push, loai: "Username with password" }
  - { id: ghcr-read, loai: "Username with password" }
labflow-deploy:
  - { id: labflow-vps-key, loai: "SSH Username with private key" }
  - { id: labflow-known-hosts, loai: "Secret file" }</code></pre>

<h3>Step 4: one new library step, labflowRegistry</h3>
<p>A <strong>shared library</strong> is the company-wide procedure handbook. In 9.2 the <code>build</code> and <code>scan</code> stages copied the same registry login. Copy twice and one day somebody forgets the clean-up. Collect it in <code>lib/vars/labflowRegistry.groovy</code>:</p>
<pre><code class="language-java">// vars/labflowRegistry.groovy — log in to GHCR for exactly one block of work, then clean up.
def call(Map config, Closure body) {
  if (!config.credentialsId) {
    error('labflowRegistry: thieu credentialsId')
  }
  withEnv(["DOCKER_CONFIG=&#36;{env.WORKSPACE_TMP}/docker-&#36;{env.BUILD_NUMBER}"]) {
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
}</code></pre>
<p><code>Closure body</code> is the <code>{ … }</code> block the caller writes after the step name. Three decisions are worth reading:</p>
<ul>
<li><code>body()</code> sits <strong>outside</strong> <code>withCredentials</code> (the block that lends a secret): the build commands no longer have <code>GHCR_TOKEN</code>.</li>
<li><code>DOCKER_CONFIG</code> points to a temporary folder of this run, not shared with other runs on the agent.</li>
<li><code>finally</code>: when the build fails, the folder holding the login is still deleted.</li>
</ul>
<p>This narrows exposure, it is not a wall: while <code>body()</code> runs, code there can still read <code>config.json</code> in <code>DOCKER_CONFIG</code>. Push the library to your repo and tag it. If you already have <code>labflow-lib</code> from chapter 5, just copy the new file in, commit and tag <code>v1.2.0</code>:</p>
<pre><code class="language-bash">cd jgc-lab/capstone/lib
git init -b main
git add vars resources
git commit -m "labflow-lib v1.2.0: labflowRegistry"
git tag v1.2.0
git remote add origin https://gitlab.com/ten-cua-ban/labflow-lib.git
git push -u origin main v1.2.0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine pushes nothing to GitLab) — on your machine you should see:</strong> the repository page on GitLab with the <code>vars</code> and <code>resources</code> folders and the tag <code>v1.2.0</code>. <strong>Done when:</strong> the Tags page lists exactly <code>v1.2.0</code>.</p></div>

<h3>Step 5: the full CI Jenkinsfile</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">every branch</span><span class="lz-t">test</span><span class="lz-d">Node 22 and 24 containers in parallel, holding no secret.</span></div>
<div class="lz-step"><span class="lz-k">main only</span><span class="lz-t">build</span><span class="lz-d">Fix <code>SHA</code>, borrow <code>ghcr-push</code>, push the image.</span></div>
<div class="lz-step"><span class="lz-k">main only</span><span class="lz-t">scan</span><span class="lz-d">Borrow <code>ghcr-read</code>, scan the image with the SHA tag for secrets (in the lab, the copy still in the daemon).</span></div>
<div class="lz-step"><span class="lz-k">main only</span><span class="lz-t">call deploy-prod</span><span class="lz-d">Pass the exact SHA. Approval lives in that job.</span></div>
<div class="lz-step"><span class="lz-k">always</span><span class="lz-t">post</span><span class="lz-d">Decide whether to notify.</span></div>
</div>
<p><code>app/Jenkinsfile</code>:</p>
<pre><code class="language-java">@Library('labflow-lib@v1.2.0') _
// LabFlow CI: test every branch; build, scan and call deploy on main only.
pipeline {
  agent none
  options {
    buildDiscarder(logRotator(numToKeepStr: '30'))
  }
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
            values '22', '24'
          }
        }
        agent {
          docker {
            image "node:&#36;{NODE}-bookworm"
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
              sh './ci/smoke.sh'
            }
          }
        }
      }
    }
    stage('build') {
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
          '''
        }
      }
    }
    stage('scan') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 10, unit: 'MINUTES') }
      steps {
        labflowRegistry(credentialsId: 'ghcr-read') {
          sh '''
            export TMPDIR="$WORKSPACE_TMP"
            mkdir -p "$TMPDIR"
            ./ci/scan.sh "$IMAGE_REPO:$SHA"
          '''
        }
      }
    }
    stage('deploy') {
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
  }
}</code></pre>
<p>(Not run in this lesson: the authoring machine has neither Jenkins nor Groovy. What gets checked is the <code>sh</code> blocks and the referenced names, in step 7.)</p>
<h4>Which copy does the scanner see?</h4>
<p><code>build</code> and <code>scan</code> talk to the same <code>dind</code> daemon. The image just built is still in that daemon, so <code>docker create</code> inside <code>scan.sh</code> takes the local copy and <strong>pulls nothing from GHCR</strong>. What gets scanned is therefore not guaranteed to be what sits on the registry (somebody may have overwritten the tag, for instance). To scan exactly the registry copy, add one line to the <code>sh</code> block of the <code>scan</code> stage, right before <code>scan.sh</code> (the file set in this lesson does not have it):</p>
<pre><code class="language-bash">docker pull "$IMAGE_REPO:$SHA"</code></pre>
<h4>Push first, scan later: red is already half too late</h4>
<p>Think of posting a letter and only then checking whether you slipped a key inside. <code>docker push</code> runs in <code>build</code>, before <code>scan</code>. When the scanner turns red, the deploy is blocked but <strong>the image containing the secret is already on the registry</strong>, and anyone with read access can pull it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">This set</span><span class="lz-t">build → push → scan</span><span class="lz-d">Red: the deploy is stopped, the image has still been published.</span></div>
<div class="lz-step"><span class="lz-k">Better</span><span class="lz-t">build → scan → push</span><span class="lz-d">Red: the run stops and the image never left the daemon.</span></div>
</div>
<p>The fix: merge the two stages into one, with this body for the library step. <code>sh</code> runs with <code>-e</code>, so if <code>scan.sh</code> exits non-zero, <code>docker push</code> never runs:</p>
<pre><code class="language-java">labflowRegistry(credentialsId: 'ghcr-push') {
  sh '''
    export TMPDIR="$WORKSPACE_TMP"
    mkdir -p "$TMPDIR"
    docker build -t "$IMAGE_REPO:$SHA" .
    ./ci/scan.sh "$IMAGE_REPO:$SHA"
    docker push "$IMAGE_REPO:$SHA"
  '''
}</code></pre>
<p>(Not run on Jenkins; the shell block passes <code>shellcheck</code>.) The trade-off: <code>scan.sh</code> runs while a login with push rights is still in <code>DOCKER_CONFIG</code>. If you apply this, adjust the canary program below too, because it runs the actual <code>sh</code> block of the <code>build</code> stage.</p>
<div class="callout danger"><p><strong>If you keep the old order</strong> and <code>scan</code> turns red on a real secret: <strong>rotate</strong> the leaked secret at once (revoke it, issue a new one), then delete that image from the registry. Deleting the image alone is not enough, since somebody may already have pulled it.</p></div>
<h4>Making the scan gate turn red</h4>
<p>gitleaks does not report just any fake string: it must match one of its rules. A real run of <code>ci/scan.sh</code> with gitleaks 8.30.1 on a temporary folder holding each of two strings in turn (<code>mã thoát</code> = exit code, <code>ký tự ngẫu nhiên</code> = random characters):</p>
<div class="out">abc123                       -&gt; mã thoát 0
ghp_ + 36 ký tự ngẫu nhiên   -&gt; mã thoát 3</div>
<p>Also, <code>scan.sh</code> only copies the image's <code>/app</code> out to scan it, so a string outside <code>/app</code> stays green too. On a <strong>practice repo</strong>, temporarily add the line below to the <code>sh</code> block of the <code>build</code> stage, before <code>docker build</code>. The lesson 0.1 Dockerfile copies <code>src/</code> into <code>/app/src</code>, and the fake token (the same idea as test T5 in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>) never has to be written into Git:</p>
<pre><code class="language-bash">printf 'export const token = "ghp_%s";&#92;n' "$(od -An -N18 -tx1 /dev/urandom | tr -d ' &#92;n')" &gt; src/chim-gia.mjs</code></pre>
<p>This line was run with <code>dash</code> and then scanned with gitleaks on the authoring machine (red); it has not been run on Jenkins. <strong>Done when:</strong> <code>scan</code> is red and there is no new <code>deploy-prod</code> run.</p>
<p><strong>Cleaning up: removing the <code>printf</code> line is not enough.</strong> <code>src/chim-gia.mjs</code> is a file Git does not track (untracked); it stays in the workspace of the permanent agent, and Jenkins's default checkout does not delete it. On the next run <code>docker build</code> still <code>COPY</code>s the fake token into the image, the image is still pushed to the registry and <code>scan</code> is still red.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Test run</span><span class="lz-t">printf line present</span><span class="lz-d">Creates the file in the workspace. <code>scan</code> is red.</span></div>
<div class="lz-step"><span class="lz-k">Cleanup run</span><span class="lz-t">replace with rm -f</span><span class="lz-d">Deletes the file before the build. <code>scan</code> must be green again.</span></div>
<div class="lz-step"><span class="lz-k">Restore</span><span class="lz-t">drop the rm line</span><span class="lz-d">The <code>sh</code> block is back to what it was.</span></div>
</div>
<ol>
<li>Replace the <code>printf</code> line with the line below (still before <code>docker build</code>), commit and push to start the next run. Let other runs of <code>main</code> finish first: an overlapping run can be given another workspace (suffix <code>@2</code>), and <code>rm</code> would not reach the old file.
<pre><code class="language-bash">rm -f src/chim-gia.mjs</code></pre>
Alternatively, delete that file in the workspace on the agent yourself, remove the <code>printf</code> line and run again.</li>
<li>Remove the <code>rm</code> line only after you have seen the <code>scan</code> stage turn green again. This green run will call <code>deploy-prod</code>; if you do not mean to deploy, reject at the approval step.</li>
<li>Delete every test image from the registry, meaning the images of the runs whose <code>scan</code> was red during the test.</li>
</ol>
<p><code>env.SHA = env.GIT_COMMIT</code> fixes the commit once, and every later stage uses that value. cuongthai.com has paid for not fixing it: on 23 September 2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the deployed commit, and 26 undeployed commits reached GitHub. The scanner is only plugged in here; scanners themselves are taught in the <a href="/courses/devsecops">DevSecOps course</a>.</p>
<p>The <code>build job:</code> step waits for the child job by default. If the approver rejects or the time limit passes, the CI run is not green. The price is that the CI run stays open during the wait, though it holds no executor. That is why this file has no <code>disableConcurrentBuilds()</code> (forbid two runs at once): one run waiting for approval would block all later ones.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling a step that needs a workspace in post when the pipeline is agent none.</strong> Pipeline-level <code>post</code> then stands on no machine, so the <code>writeFile</code> or <code>sh</code> inside <code>labflowBao()</code> has nowhere to run and the step fails for lack of a node context. The error appears at the very end, after every stage is green. Avoid it by wrapping in <code>node('docker') { … }</code> as in the file above.</p></div>

<h3>Step 6: the deploy job, the approver and the deploy record</h3>
<p><code>app/Jenkinsfile.deploy</code> inherits the 9.2 version (check the SHA is on <code>main</code>, <code>input</code> waits for approval, <code>milestone</code> stops an older run overtaking a newer one, <code>lock</code> allows one deploy at a time). New here is the <strong>deploy record</strong>: a file with the SHA and the approver, archived with the run.</p>
<pre><code class="language-java">// Production deploy. Separate job in folder labflow-deploy, reads this file FROM main.
pipeline {
  agent none
  parameters {
    string(name: 'SHA', defaultValue: '', description: '40-hex-character commit that passed CI')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {
    stage('kiem-sha') {
      agent { label 'deploy' }
      steps {
        sh './ci/kiem-sha.sh "$SHA"'
        milestone(1)
      }
    }
    stage('duyet') {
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
    }
    stage('deploy') {
      agent { label 'deploy' }
      steps {
        lock(resource: 'labflow-production') {
          timeout(time: 15, unit: 'MINUTES') {
            withCredentials([
              sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
              file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
            ]) {
              sh './ci/deploy.sh "$SHA"'
            }
          }
        }
      }
      post {
        always {
          sh 'echo "sha=$SHA duyet=$DUYET_BOI" &gt; phieu-deploy.txt'
          archiveArtifacts artifacts: 'phieu-deploy.txt'
        }
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson. Change <code>DEPLOY_HOST</code> and <code>APP_URL</code> for your practice machine.) According to the Pipeline syntax page, <code>input</code> parameters (including <code>submitterParameter</code>) are available in the environment for <strong>the rest of that stage</strong> only. For the <code>deploy</code> stage to see the approver's name you must copy it into <code>env.DUYET_BOI</code>. Jenkins administrators can still approve even when not listed in <code>submitter</code> (see 9.2).</p>

<h3>Step 7: cross-check before pushing</h3>
<p>Most mistakes in a multi-file set are <strong>naming something that does not exist</strong>: a mistyped credential ID, a label no agent has, a forgotten plugin. Jenkins reveals it only when the run gets there, sometimes near the end; with a wrong label the run just sits in the queue. The program below reads the very files above. Install <code>js-yaml</code> (<code>npm i js-yaml@4</code> inside <code>jgc-lab</code>) and save as <code>jgc-lab/kiem/01-kiem-truoc.mjs</code>:</p>
<pre><code class="language-javascript">// CROSS-check the files before pushing: what one file names, another must provide.
// Usage: node 01-kiem-truoc.mjs &lt;capstone folder&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? 'capstone';
const doc = (p) =&gt; fs.readFileSync(path.join(goc, p), 'utf8');
const casc = Object.assign({}, ...['jenkins', 'credentials', 'jobs']
  .map((t) =&gt; yaml.load(doc(&#96;controller/casc/&#36;{t}.yaml&#96;))));
const plugin = doc('controller/plugins.txt').split('&#92;n').filter((d) =&gt; d &amp;&amp; !d.startsWith('#'));
const canCo = yaml.load(doc('credential-can-co.yaml'));
const ci = doc('app/Jenkinsfile');
const deploy = doc('app/Jenkinsfile.deploy');
const jobs = casc.jobs.map((j) =&gt; j.script).join('&#92;n');

const tim = (chuoi, re) =&gt; [...chuoi.matchAll(re)].map((m) =&gt; m[1]);
let hong = 0;
function kiem(ten, loi) {
  if (loi.length) hong += 1;
  console.log(&#96;&#36;{loi.length ? 'HONG' : 'DAT '} &#36;{ten}&#36;{loi.length ? ': ' + loi.join(', ') : ''}&#96;);
}

kiem('controller không nhận build (numExecutors 0)',
  casc.jenkins.numExecutors === 0 ? [] : [&#96;numExecutors=&#36;{casc.jenkins.numExecutors}&#96;]);
kiem('tắt tự đăng ký tài khoản',
  casc.jenkins.securityRealm.local.allowsSignup === false ? [] : ['allowsSignup bật']);

const chuTran = [];
(function di(nut, duong) {
  if (Array.isArray(nut)) return nut.forEach((x, i) =&gt; di(x, &#96;&#36;{duong}[&#36;{i}]&#96;));
  if (nut &amp;&amp; typeof nut === 'object') {
    return Object.entries(nut).forEach(([k, v]) =&gt; di(v, &#96;&#36;{duong}.&#36;{k}&#96;));
  }
  if (/&#92;.(password|privateKey|secret)$/.test(duong) &amp;&amp; !String(nut).startsWith('&#36;{')) chuTran.push(duong);
})(casc, 'casc');
kiem('không có bí mật viết thẳng trong YAML', chuTran);

kiem('mọi plugin đều ghim phiên bản', plugin.filter((d) =&gt; !/^[&#92;w-]+:[&#92;w.-]+$/.test(d)));

const nhanCo = new Set(casc.jenkins.nodes.flatMap((n) =&gt; n.permanent.labelString.split(' ')));
kiem('mọi label trong Jenkinsfile có agent mang',
  [...new Set(tim(ci + deploy, /(?:label |node&#92;()'([^']+)'/g))].filter((n) =&gt; !nhanCo.has(n)));

for (const [folder, tep, ten] of [['labflow-ci', ci, 'Jenkinsfile'], ['labflow-deploy', deploy, 'Jenkinsfile.deploy']]) {
  const id = new Set(canCo[folder].map((c) =&gt; c.id));
  kiem(&#96;credential của &#36;{ten} nằm trong folder &#36;{folder}&#96;,
    [...new Set(tim(tep, /credentialsId: '([^']+)'/g))].filter((x) =&gt; !id.has(x)));
}

const thuVien = casc.unclassified.globalUntrustedLibraries.libraries[0];
const goi = ci.match(/@Library&#92;('([^@']+)@([^']+)'&#92;)/);
kiem('@Library ghim đúng phiên bản JCasC khai',
  goi &amp;&amp; goi[1] === thuVien.name &amp;&amp; goi[2] === thuVien.defaultVersion ? [] : [&#96;&#36;{goi?.[1]}@&#36;{goi?.[2]}&#96;]);

const canPlugin = [
  [/&#92;bdocker &#92;{/, 'docker-workflow'], [/withCredentials|labflowRegistry/, 'credentials-binding'],
  [/&#92;block&#92;(/, 'lockable-resources'], [/&#92;bmilestone&#92;(/, 'pipeline-milestone-step'],
  [/folder&#92;(/, 'cloudbees-folder'], [/authorizationMatrix/, 'matrix-auth'],
];
const coPlugin = new Set(plugin.map((d) =&gt; d.split(':')[0]));
kiem('bước nào cần plugin thì plugins.txt có', canPlugin
  .filter(([re, p]) =&gt; re.test(ci + deploy + jobs) &amp;&amp; !coPlugin.has(p)).map(([, p]) =&gt; p));

kiem('scriptPath trong Job DSL trỏ tệp có thật', tim(jobs, /scriptPath&#92;('([^']+)'&#92;)/g)
  .filter((p) =&gt; !fs.existsSync(path.join(goc, 'app', p))));

console.log(hong ? &#96;=&gt; &#36;{hong} mục hỏng&#96; : '=&gt; sạch');
process.exitCode = hong ? 1 : 0;</code></pre>
<p>Run <code>node kiem/01-kiem-truoc.mjs capstone</code> inside <code>jgc-lab</code> (messages are in Vietnamese: <code>DAT</code> = pass, <code>HONG</code> = fail, <code>sạch</code> = clean):</p>
<div class="out">DAT  controller không nhận build (numExecutors 0)
DAT  tắt tự đăng ký tài khoản
DAT  không có bí mật viết thẳng trong YAML
DAT  mọi plugin đều ghim phiên bản
DAT  mọi label trong Jenkinsfile có agent mang
DAT  credential của Jenkinsfile nằm trong folder labflow-ci
DAT  credential của Jenkinsfile.deploy nằm trong folder labflow-deploy
DAT  @Library ghim đúng phiên bản JCasC khai
DAT  bước nào cần plugin thì plugins.txt có
DAT  scriptPath trong Job DSL trỏ tệp có thật
=&gt; sạch</div>
<p>A checker you have never seen turn red is not yet trustworthy. On a copy, change <code>ghcr-push</code> to <code>ghcr-psuh</code>, delete the <code>lockable-resources</code> line, change <code>label 'deploy'</code> to <code>'depoly'</code> and run again:</p>
<div class="out">DAT  controller không nhận build (numExecutors 0)
DAT  tắt tự đăng ký tài khoản
DAT  không có bí mật viết thẳng trong YAML
DAT  mọi plugin đều ghim phiên bản
HONG mọi label trong Jenkinsfile có agent mang: depoly
HONG credential của Jenkinsfile nằm trong folder labflow-ci: ghcr-psuh
DAT  credential của Jenkinsfile.deploy nằm trong folder labflow-deploy
DAT  @Library ghim đúng phiên bản JCasC khai
HONG bước nào cần plugin thì plugins.txt có: lockable-resources
DAT  scriptPath trong Job DSL trỏ tệp có thật
=&gt; 3 mục hỏng</div>
<p>Limits: it compares <em>text</em>, does not understand Groovy, and does not know whether the credential has been created on your real Jenkins. YAML and shell syntax are checked separately with the real <code>js-yaml</code> and <code>shellcheck</code> on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">yaml ok  controller/compose.yaml            khoá: name services secrets volumes
yaml ok  controller/casc/jenkins.yaml       khoá: jenkins unclassified
yaml ok  controller/casc/credentials.yaml   khoá: credentials
yaml ok  controller/casc/jobs.yaml          khoá: jobs
yaml ok  credential-can-co.yaml             khoá: labflow-ci labflow-deploy
shellcheck 6 tệp .sh: mã 0
shellcheck 9 khối sh trong Groovy: mã 0</div>
<p>Jenkinsfile syntax can only be checked by your own Jenkins, with the linter from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>.</p>

<h3>Secrets stay out of logs: the canary test</h3>
<p>Think of a bank putting a marked banknote in the safe and watching where it turns up. We feed a randomly generated fake token into the real <code>sh</code> steps and search for it everywhere.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Store</span><span class="lz-t">Folder credential</span><span class="lz-d">Encrypted on the controller.</span></div>
<div class="lz-step"><span class="lz-k">Borrow</span><span class="lz-t">withCredentials</span><span class="lz-d">Becomes an environment variable. Leaks: log, command arguments, a script assembled by Groovy.</span></div>
<div class="lz-step"><span class="lz-k">Use</span><span class="lz-t">docker login</span><span class="lz-d">Reads from stdin. Leak: <code>config.json</code> is only base64 encoded.</span></div>
<div class="lz-step"><span class="lz-k">Work</span><span class="lz-t">body()</span><span class="lz-d">No token variable any more.</span></div>
<div class="lz-step"><span class="lz-k">Clean</span><span class="lz-t">finally</span><span class="lz-d">Delete the login folder, even on failure.</span></div>
</div>
<p>For variant C the program takes <strong>the actual <code>sh</code> blocks from the library file and the Jenkinsfile</strong>. A and B are two wrong ways of writing it, kept inside the program. Jenkins runs <code>sh</code> with <code>-xe</code> (print each command after variable expansion, stop on error), so the simulation does too. It <strong>deliberately has no log masking</strong>: the pipeline must be clean even if masking misses. It does not simulate Groovy, the sandbox or plugins. It needs <code>/bin/dash</code> (present on macOS and Linux; on Windows use WSL). Save as <code>jgc-lab/kiem/02-chim-moi.mjs</code>:</p>
<pre><code class="language-javascript">// "Canary": feed a FAKE token into the sh steps and see where it shows up.
// Usage: node 02-chim-moi.mjs &lt;capstone folder&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const goc = process.argv[2] ?? 'capstone';
const doc = (p) =&gt; fs.readFileSync(path.join(goc, p), 'utf8');
const khoiSh = (s) =&gt; [...s.matchAll(/&#92;bsh '''([&#92;s&#92;S]*?)'''|&#92;bsh '([^'&#92;n]*)'/g)].map((m) =&gt; m[1] ?? m[2]);

const lib = doc('lib/vars/labflowRegistry.groovy');
const [dangNhap, don] = khoiSh(lib);
const buildSh = khoiSh(doc('app/Jenkinsfile').split("stage('build')")[1])[0];

const banVoi = {
  dangNhap: (t) =&gt; &#96;docker login ghcr.io -u robot -p &#36;{t}&#96;, // Groovy double quotes: the value is baked into the script
  don: null, tokenOBuocBuild: true,
};
const banNhayDon = {
  dangNhap: () =&gt; 'printf %s "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin',
  don: null, tokenOBuocBuild: true,
};
const banCapstone = { dangNhap: () =&gt; dangNhap, don, tokenOBuocBuild: false };

function chay(ban, buildHong = false) {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc121-'));
  try {
    const token = 'moi-' + randomBytes(12).toString('hex'); // generated at run time, never printed
    const bin = path.join(ws, 'bin');
    fs.mkdirSync(bin);
    // FAKE docker: records arguments and env; "login" stores user:token as base64 in config.json
    fs.writeFileSync(path.join(bin, 'docker'), &#96;#!/bin/sh
echo "$*" &gt;&gt; "&#36;{ws}/argv.log"
[ "$1" = build ] &amp;&amp; env &gt;&gt; "&#36;{ws}/env.log"
if [ "$1" = login ]; then
  mkdir -p "$DOCKER_CONFIG"
  case "$*" in *--password-stdin*) mk="$(cat)" ;; *) mk="$6" ;; esac
  printf 'robot:%s' "$mk" | base64 &gt; "$DOCKER_CONFIG/config.json"
fi
[ "$1" = build ] &amp;&amp; [ -n "$BUILD_HONG" ] &amp;&amp; exit 1
exit 0
&#96;, { mode: 0o755 });
    const env = { PATH: &#96;&#36;{bin}:/usr/bin:/bin&#96;, DOCKER_CONFIG: path.join(ws, 'docker-1'),
      IMAGE_REPO: 'ghcr.io/vi-du/labflow', SHA: 'a'.repeat(40), BUILD_HONG: buildHong ? '1' : '' };
    const coToken = { ...env, GHCR_USER: 'robot', GHCR_TOKEN: token };
    let log = '';
    let script = '';
    const sh = (noiDung, e) =&gt; {
      script += noiDung;
      // Jenkins runs sh with -xe when the script has no #! line
      const r = spawnSync('/bin/dash', ['-xe', '-c', noiDung], { env: e, cwd: ws, encoding: 'utf8' });
      log += r.stdout + r.stderr;
      return r.status;
    };
    sh(ban.dangNhap(token), coToken);
    const ma = sh(buildSh, ban.tokenOBuocBuild ? coToken : env);
    if (ban.don) sh(ban.don, env); // the finally block: runs even when the build fails
    const argv = fs.readFileSync(path.join(ws, 'argv.log'), 'utf8');
    const maHoa = Buffer.from(&#96;robot:&#36;{token}&#96;).toString('base64');
    const cauHinh = path.join(env.DOCKER_CONFIG, 'config.json');
    return {
      ma,
      'log': log.includes(token),
      'đối số lệnh': argv.includes(token),
      'tệp script': script.includes(token),
      'env bước build': fs.readFileSync(path.join(ws, 'env.log'), 'utf8').includes(token),
      'tệp sót lại': fs.existsSync(cauHinh) &amp;&amp; fs.readFileSync(cauHinh, 'utf8').includes(maHoa.slice(0, 20)),
    };
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
}

console.log('MÔ PHỎNG (không phải Jenkins thật, KHÔNG có bộ che log) — sh -xe theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step');
for (const [ten, ban, hongBuild] of [
  ['A. viết vội (nháy kép, -p)', banVoi, false],
  ['B. nháy đơn, còn ba lỗi', banNhayDon, false],
  ['C. capstone', banCapstone, false],
  ["C'. capstone, build hỏng", banCapstone, true],
]) {
  const kq = chay(ban, hongBuild);
  const lo = Object.entries(kq).filter(([k, v]) =&gt; k !== 'ma' &amp;&amp; v).map(([k]) =&gt; k);
  console.log(&#96;&#36;{ten.padEnd(28)} mã build &#36;{kq.ma} | thấy token ở: &#36;{lo.join(', ') || '(không đâu cả)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật, KHÔNG có bộ che log) — sh -xe theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step
A. viết vội (nháy kép, -p)   mã build 0 | thấy token ở: log, đối số lệnh, tệp script, env bước build, tệp sót lại
B. nháy đơn, còn ba lỗi      mã build 0 | thấy token ở: log, env bước build, tệp sót lại
C. capstone                  mã build 0 | thấy token ở: (không đâu cả)
C'. capstone, build hỏng     mã build 1 | thấy token ở: (không đâu cả)</div>
<p>Reading the output (<code>thấy token ở</code> = token found in, <code>đối số lệnh</code> = command arguments, <code>tệp script</code> = script file, <code>env bước build</code> = environment of the build step, <code>tệp sót lại</code> = leftover file, <code>không đâu cả</code> = nowhere). <strong>A</strong> leaks in all five places. <strong>B</strong> (<code>còn ba lỗi</code> = three faults left) already uses single quotes and <code>--password-stdin</code> yet still leaks in three places, because of <strong>three separate faults</strong> (see the table below). Adding only <code>set +x</code> to B does not clean it: tried, the token leaves the log but stays in the build step's environment and in the leftover file. <strong>C</strong> is clean, even when the build fails (C'). Why each path leaks was taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>; here it becomes <strong>a test you can run before every library change</strong>.</p>
<table>
<thead><tr><th>Fault in B</th><th>In the program</th><th>Leaks in</th><th>How C fixes it</th></tr></thead>
<tbody>
<tr><td>No <code>set +x</code>: <code>-x</code> prints the <code>printf</code> command after expansion</td><td><code>dangNhap</code></td><td>log</td><td><code>set +x</code></td></tr>
<tr><td>The build runs inside <code>withCredentials</code></td><td><code>tokenOBuocBuild: true</code></td><td>build step environment</td><td><code>body()</code> placed outside <code>withCredentials</code></td></tr>
<tr><td>The login folder is never cleaned</td><td><code>don: null</code></td><td>leftover file</td><td><code>finally</code> deletes <code>DOCKER_CONFIG</code></td></tr>
</tbody>
</table>

<h3>Step 8: build, delete, rebuild</h3>
<p>Before building: replace every <code>ten-cua-ban</code> (meaning "your name", in <code>jenkins.yaml</code>, <code>jobs.yaml</code>, <code>Jenkinsfile</code>) with yours. Copy <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code> and <code>ci/</code> from <code>app/</code> into the LabFlow repo (which already has <code>src/</code>, <code>test/</code>, <code>Dockerfile</code> from lesson 0.1), commit and push to <code>main</code>.</p>
<p>The Jenkinsfile calls <code>./ci/test.sh</code> and the other scripts directly, and a file you create from the lesson text has no execute permission yet. So run <code>chmod +x</code> <strong>before committing</strong>, so that Git records the permission. From inside the LabFlow repo:</p>
<pre><code class="language-bash">chmod +x ci/*.sh
git add Jenkinsfile Jenkinsfile.deploy ci
git ls-files -s ci        <span class="tok-comment"># every line must start with 100755</span>
git commit -m "them pipeline LabFlow"
git push origin main</code></pre>
<p>If you still see <code>100644</code> (the file system does not keep the execute bit), run <code>git update-index --chmod=+x ci/*.sh</code> and commit.</p>
<p><strong>First, put the configuration into Git.</strong> Criterion 1 says "rebuilt from files in Git": if <code>controller/</code> and <code>credential-can-co.yaml</code> exist only on this machine, they are gone when it burns. Run <code>chuan-bi.sh</code> <strong>before</strong> <code>git add</code>, because it is what creates <code>controller/.gitignore</code>, which keeps out <code>secrets/</code> and <code>.env</code>. A file copied from the lesson also has no execute permission: without <code>chmod +x</code> the command fails with <code>Permission denied</code>, and neither <code>.gitignore</code> nor <code>secrets/</code> is created:</p>
<pre><code class="language-bash">cd jgc-lab/capstone
(cd controller &amp;&amp; chmod +x chuan-bi.sh &amp;&amp; ./chuan-bi.sh)
git init -b main
git add controller credential-can-co.yaml
git ls-files        <span class="tok-comment"># check: no secrets/ and no .env</span>
git commit -m "cau hinh controller LabFlow"
git remote add origin https://gitlab.com/ten-cua-ban/labflow-config.git
git push -u origin main</code></pre>
<p><code>git ls-files</code> was really run on a temporary copy of the file set, with a fake token:</p>
<div class="out">controller/.gitignore
controller/Dockerfile
controller/agent-ci/Dockerfile
controller/agent-deploy/Dockerfile
controller/casc/credentials.yaml
controller/casc/jenkins.yaml
controller/casc/jobs.yaml
controller/chuan-bi.sh
controller/compose.yaml
controller/plugins.txt
credential-can-co.yaml</div>
<p>Keep this repository private. <code>git push</code> was not run in this lesson. <code>secrets/</code> must be stored separately; on a new machine you clone the repo, copy <code>secrets/</code> back and run <code>chuan-bi.sh</code> again (it keeps existing files and regenerates <code>.env</code>). Then build:</p>
<pre><code class="language-bash">cd controller        <span class="tok-comment"># you are in jgc-lab/capstone</span>
docker compose up -d --build
docker compose ps
<span class="tok-comment"># open http://localhost:8082, log in as admin (password in secrets/admin_password)</span>

<span class="tok-comment"># controller-loss drill: remove ONLY the volume of project jgc-capstone</span>
docker compose rm -sf jenkins
docker volume rm jgc-capstone_capstone_home
time docker compose up -d jenkins</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no Jenkins) — on your machine you should see:</strong> after the rebuild there is no setup wizard; the same password logs in; <em>Manage Jenkins → Nodes</em> shows <code>agent-ci</code> and <code>agent-deploy</code> connected; two folders and two jobs exist. <code>time</code> measures only container creation, not Jenkins readiness, so time it yourself until you can log in. <strong>Done when:</strong> all four hold and you have clicked no configuration. If the agent cannot write to its work folder, see the permission section of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>.</p></div>
<p>Rebuilding is not the end. Continue in this order:</p>
<p><strong>What these four steps need.</strong> Types and rights of the four credentials (the original table is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>; the GHCR tokens are classic personal access tokens):</p>
<table>
<thead><tr><th>ID (folder)</th><th>Type</th><th>Rights / contents</th></tr></thead>
<tbody>
<tr><td><code>ghcr-push</code> (<code>labflow-ci</code>)</td><td>Username with password</td><td><code>write:packages</code></td></tr>
<tr><td><code>ghcr-read</code> (<code>labflow-ci</code>)</td><td>Username with password</td><td><code>read:packages</code></td></tr>
<tr><td><code>labflow-vps-key</code> (<code>labflow-deploy</code>)</td><td>SSH Username with private key</td><td>Key of account <code>deploy</code>, forced by the server to run only <code>deploy &lt;sha&gt;</code></td></tr>
<tr><td><code>labflow-known-hosts</code> (<code>labflow-deploy</code>)</td><td>Secret file</td><td>A <code>known_hosts</code> file whose fingerprint you verified</td></tr>
</tbody>
</table>
<p>The target machine must already have the <code>deploy</code> account, the public key in <code>authorized_keys</code> and the server-side script that accepts <code>deploy &lt;sha&gt;</code>. How to set up all three, plus the key and <code>known_hosts</code>, is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>. <code>vps.example.com</code> is only a placeholder. <strong>Without a practice machine the <code>deploy</code> stage will turn red, and that is expected</strong>; you can still check the SHA gate and the approval.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Create the four folder credentials</div><div class="lz-nsub">Exactly the IDs in credential-can-co.yaml.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scan the multibranch job</div><div class="lz-nsub">Click "Scan Multibranch Pipeline Now" so child jobs appear.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run deploy-prod once with an empty SHA</div><div class="lz-nsub">So Jenkins learns the parameter. It must fail at the SHA gate.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run main</div><div class="lz-nsub">Approve as lan, open the deploy record. With no target machine, a red deploy stage is expected.</div></div></div>
</div>
<table>
<thead><tr><th>Item</th><th>Comes back from Git?</th><th>To keep it</th></tr></thead>
<tbody>
<tr><td>Accounts, permissions, agents, library, folders, jobs</td><td>Yes</td><td>Review YAML changes like code</td></tr>
<tr><td>System credentials</td><td>Yes, if <code>secrets/</code> survives</td><td>Keep <code>secrets/</code> in a secret store, apart from Git</td></tr>
<tr><td>Folder credentials</td><td>No</td><td>Runbook + backup of JENKINS_HOME</td></tr>
<tr><td>Build history, deploy records, audit log</td><td>No</td><td>Back up (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>) or ship elsewhere</td></tr>
</tbody>
</table>
<p>GitLab's postmortem of 31 January 2017 showed that several backup mechanisms did not work the way they believed (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a> tells it in full). Your lesson: "it can be rebuilt" is true only after you have really deleted it and really rebuilt it.</p>

<h3>What if…?</h3>
<ul>
<li><strong>You forget to create <code>ghcr-read</code> after a rebuild?</strong> Test and build stay green; the run fails at <code>scan</code>. The cross-check cannot catch it because it only reads files.</li>
<li><strong>Jenkins restarts while a run waits for approval?</strong> Do not guess: try it on the lab and write the result into the runbook. It is also an item for <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-3-nghiem-thu">lesson 12.3</a>.</li>
<li><strong>Two commits reach main close together?</strong> <code>lock</code> only queues; <code>milestone</code> is what stops the older run overtaking. cuongthai.com had a related event on 19–20 August 2026: several sessions pressed release, and one version was built twice on top of itself, because queueing does not block duplicates.</li>
<li><strong>Someone moves the library tag <code>v1.2.0</code>?</strong> Build behaviour changes while the Jenkinsfile does not. Protect tags on the library repo, or pin by SHA.</li>
</ul>

<h3>Attacker's view: where this set is still open</h3>
<p>An honest acceptance records what does not pass.</p>
<ul>
<li><strong>A branch's Jenkinsfile is executable code.</strong> Whoever can push a branch can write <code>label 'deploy'</code> and run commands on <code>agent-deploy</code>. <code>mode: EXCLUSIVE</code> only stops work that <em>names no label</em>. You need a mechanism restricting which jobs may use that agent (for example the Job Restrictions plugin, not tried in this course) or a separate production controller.</li>
<li><strong>The same person can use <code>ghcr-push</code></strong> because child jobs live in the <code>labflow-ci</code> folder. Limit who can push branches; deploy by digest (hash of the image content).</li>
<li><strong>The most dangerous path: the <code>dind</code> daemon.</strong> The Jenkinsfile of <em>any branch</em> that runs on label <code>docker</code> can drive this daemon, and it is <code>privileged</code>. From there the Docker host can be taken over; in the lab that machine (with Docker Desktop, its Linux VM) also holds the controller volume and is where <code>secrets/</code> is mounted from. The same person can swap or alter other runs' images in the daemon, and has a way to read other runs' <code>DOCKER_CONFIG</code> in the shared workspace. Defence: separate, single-use build machines, apart from the controller and the deploy machine; never let untrusted branches or PRs use that daemon. (No exploitation was tried in this lesson.)
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Push a branch</span><span class="lz-d">The Jenkinsfile says label 'docker'.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Command dind</span><span class="lz-d">The privileged daemon obeys.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Reach the Docker host</span><span class="lz-d">Controller, secrets/, other runs' images.</span></div>
</div></li>
<li><strong>The image reaches the registry before the scan.</strong> A red <code>scan</code> only stops the deploy; the secret inside the image has already spread (Step 5: scan before pushing, or rotate the secret and delete the image).</li>
<li><strong>The controller is the key cabinet.</strong> CVE-2024-23897 (advisory of 24 January 2024) allowed arbitrary file reads on the controller through the CLI. Follow advisories, upgrade, and do not expose Jenkins to the Internet unless needed.</li>
</ul>
<p>Isolating untrusted builds was taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>

<h3>What about cuongthai.com?</h3>
<div class="note-ct"><p>cuongthai.com runs on one VPS, builds images on a home machine, deploys with one manually run script, and keeps secrets in a <code>.env</code> file on the VPS. The "approver" is whoever types the command. A Jenkins for one person and one machine is one more server to patch, back up and keep secrets on. <strong>Not worth it yet.</strong> Ideas to take home now: fix the SHA at the start, smoke test after deploy (the project already does) and rehearse rebuilding from files. A set like this pays off when several people release, deploy rights must be separated, or a client demands self-hosted Jenkins.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The controller configuration repo, library repo and Jenkinsfiles all go through review. A UI change counts as temporary.</li>
<li>Upgrades are tried on a controller built from the same files, then applied to the real one.</li>
<li>People log in through SSO/LDAP and approve as groups, not with a lab account such as <code>lan</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>).</li>
<li>Production agents are separated by network and machine from agents that run PRs.</li>
<li>Interns are often asked to add one check, pin plugins, write the runbook for manual parts, or find why a run is red.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/Fresher) "The Jenkins disk dies. What do you do?"</strong> Sample answer: rebuild the controller from a pinned image, <code>plugins.txt</code> and JCasC; load secrets again; restore history from backup. Follow-up: "Why is JCasC not enough?" It holds no build history and none of the manual parts. Common mistake: "with JCasC no backup is needed".</p>
<p><strong>2. (Intern/Fresher) "Credentials are masked in logs, why still worry?"</strong> Sample answer: masking only replaces matching strings in the log; the secret still sits in command arguments, temp files and the environment of other steps. Follow-up: "Why is <code>--password-stdin</code> not enough?" <code>-x</code> still prints the <code>printf</code> command. Common mistake: talking only about the <code>****</code>.</p>
<p><strong>3. (1–2 years) "Design a deploy approval in Jenkins."</strong> Sample answer: a separate deploy job read from <code>main</code>, credentials in its folder, <code>input</code> holding no agent, SHA check, <code>milestone</code> and <code>lock</code>, a stored record. Follow-up: "Why does <code>when { branch 'main' }</code> not protect a key?" Whoever edits the branch edits the condition too. Common mistake: treating <code>input</code> as authorization.</p>
<p><strong>4. (3+ years) "Which paths still let a developer take over production here?"</strong> Sample answer: first the path from label <code>docker</code> to the <code>privileged</code> <code>dind</code> daemon (take over the Docker host, which in the lab means the controller too); then the deploy-label path, overwriting images, administrator rights, the right to move library tags; give measures and their cost. Follow-up: "Why not two controllers?" Stronger isolation, paid for with double the operations. Common mistake: claiming the system is already secure.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the files in this lesson into <code>jgc-lab/capstone</code> with the right paths, and the two programs into <code>jgc-lab/kiem</code>.</li>
<li>Run <code>node kiem/01-kiem-truoc.mjs capstone</code>; it must end with <code>=&gt; sạch</code>.</li>
<li>Change <code>labelString: "deploy"</code> in <code>jenkins.yaml</code> to <code>"prod"</code>, predict which line turns red, then run again. Restore it.</li>
<li>Run <code>node kiem/02-chim-moi.mjs capstone</code>. Delete the <code>set +x</code> line in <code>labflowRegistry.groovy</code>, run again, then put it back.</li>
<li>If you have Docker: do step 8 and record the time from deletion until you can log in.</li>
</ol><p><strong>Done when:</strong> step 2 is clean; step 3 fails the label line naming <code>deploy</code>; in step 4 row C changes from <code>(không đâu cả)</code> to <code>log</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">acceptance</span><span class="v">Checking each promise by really trying it.</span></div>
<div class="kv"><span class="k">JCasC</span><span class="v">Jenkins configuration declared in YAML.</span></div>
<div class="kv"><span class="k">EXCLUSIVE</span><span class="v">The agent takes no work unless a matching label is named.</span></div>
<div class="kv"><span class="k">closure</span><span class="v">The { … } block a library step runs for you.</span></div>
<div class="kv"><span class="k">canary</span><span class="v">A fake secret planted to see where it leaks.</span></div>
<div class="kv"><span class="k">runbook</span><span class="v">Manual steps written well enough for someone else to follow.</span></div>
<div class="kv"><span class="k">DOCKER_CONFIG</span><span class="v">Where docker login stores the login.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The project passes when every criterion has a way to be tested, not when one build is green.</li>
<li>The controller comes from a pinned image, a plugin list and JCasC; whatever is not code belongs in the runbook.</li>
<li>Two agents, two keys: build and deploy do not share a machine, but a label is not a permission.</li>
<li>Put the login in one library step so that <code>set +x</code>, stdin and clean-up only need to be right once.</li>
<li>The cross-check catches wrong names before Jenkins does; the canary catches leaks before the client does.</li>
<li>Always state what is still open when you hand over.</li>
</ul>

<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code plugin</span><span class="lc-sub">How to point at the YAML files and pass secrets at start-up.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Shared Libraries</span><span class="lc-sub">Custom steps taking a closure, version pinning, trusted and untrusted libraries.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pipeline Syntax</span><span class="lc-sub">matrix, when, input, post and options used in the two Jenkinsfiles.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem of 31 January 2017</span><span class="lc-sub">Why you rehearse recovery instead of trusting that backups exist.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Dự án cuối khoá phần Jenkins</span>
<h2>Một Jenkins đạt chuẩn bàn giao là Jenkins xoá đi dựng lại được, phát hành có người duyệt và không làm rơi bí mật</h2>
<p class="lead">Bài này ghép những mảnh đã làm ở các chương trước thành một bộ hoàn chỉnh cho LabFlow: controller dựng bằng JCasC, agent chạy Docker, shared library, hai Jenkinsfile. Học xong bạn có một thư mục dự án để nộp, hai chương trình tự soát nó, và biết nói rõ chỗ nào nó chưa kín.</p>

<p>Tình huống: tuần thứ ba thực tập, trưởng nhóm bảo "khách muốn nhận bàn giao pipeline. Nếu máy Jenkins cháy, người của họ phải dựng lại được từ Git. Deploy production phải có người duyệt. Log gửi cho khách không được chứa mật khẩu". Ba câu đó là ba ý của đề cương bài này.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Deploy an toàn</a>: environment, một lượt deploy mỗi lúc, smoke test (thử nhanh các đường chính sau deploy) và tự quay lui. Bài này giữ đúng các yêu cầu đó, nhưng Jenkins không có sẵn "environment có người duyệt" và không ai trông máy chủ hộ bạn, nên phải tự ghép và tự dựng.</p></div>

<h3>Đề bài: tám tiêu chuẩn nghiệm thu</h3>
<p><strong>Nghiệm thu</strong> (acceptance) là kiểm xem sản phẩm có đạt điều đã hứa không. Liên tưởng: nhận nhà. Chủ nhà không nghe thợ kể, họ bật từng công tắc. Mỗi dòng dưới đây phải có một cách bật thử. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-2-gitlab">Bài 12.2</a> sẽ làm cùng ứng dụng trên GitLab CI, nên hãy giữ bảng này để đối chiếu.</p>
<table>
<thead><tr><th>#</th><th>Tiêu chuẩn</th><th>Cách bật thử</th></tr></thead>
<tbody>
<tr><td>1</td><td>Controller dựng lại được từ tệp trong Git</td><td>Xoá volume, dựng lại, đăng nhập</td></tr>
<tr><td>2</td><td>Controller không chạy build</td><td><code>numExecutors: 0</code></td></tr>
<tr><td>3</td><td>Test trên Node 22 và 24, mỗi lượt một container sạch</td><td>Xem hai nhánh của matrix (ma trận)</td></tr>
<tr><td>4</td><td>Ảnh gắn tag đúng commit SHA (mã băm định danh commit)</td><td>So tag trên registry (kho ảnh) với <code>git log</code></td></tr>
<tr><td>5</td><td>Quét bí mật trong ảnh trước khi deploy (bộ này đẩy ảnh <em>trước</em> khi quét, xem Bước 5)</td><td>Cài token giả <strong>đúng mẫu một luật của gitleaks</strong> vào <code>/app</code> của ảnh, build phải đỏ</td></tr>
<tr><td>6</td><td>Deploy chỉ sau khi người được chỉ định bấm duyệt, có phiếu ghi lại</td><td>Đăng nhập người khác, không thấy job</td></tr>
<tr><td>7</td><td>Bí mật không nằm trong Git, không lọt log</td><td>Chạy thử "chim mồi" ở dưới</td></tr>
<tr><td>8</td><td>Thư viện và plugin ghim phiên bản</td><td>Chương trình soát chéo</td></tr>
</tbody>
</table>

<h3>Bức tranh: ai đứng ở đâu</h3>
<p>Nhắc lại bằng hình tổng đài taxi: <strong>controller</strong> (máy điều phối) nhận việc và chia việc, <strong>agent</strong> (máy làm việc) là tài xế, <strong>label</strong> (nhãn) là "xe loại nào". Dự án này có hai tài xế khác hẳn nhau: một người chở hàng ngày, một người chỉ chở tiền.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git (3 nơi)</span><span class="lz-v">Repo ứng dụng (Jenkinsfile, <code>ci/</code>), repo thư viện <code>labflow-lib</code>, repo cấu hình (<code>controller/</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Dựng từ ảnh ghim + <code>plugins.txt</code> + YAML của JCasC. Không có executor (chỗ chạy build). Giữ kho credential.</span></div>
<div class="lz-layer"><span class="lz-k">agent-ci · nhãn linux docker</span><span class="lz-v">Chạy test, build, quét. Nói chuyện với một Docker daemon riêng (dind: Docker chạy trong container).</span></div>
<div class="lz-layer"><span class="lz-k">agent-deploy · nhãn deploy</span><span class="lz-v">Chỉ nhận việc ghi đúng nhãn của nó. Không có Docker. Là nơi duy nhất cầm khoá SSH tới máy chủ.</span></div>
<div class="lz-layer"><span class="lz-k">Máy chủ LabFlow</span><span class="lz-v">Nhận lệnh <code>deploy &lt;sha&gt;</code> qua SSH.</span></div>
</div>

<h3>Bộ tệp của dự án</h3>
<p>Tạo thư mục <code>jgc-lab/capstone</code> (tiếp lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>). Phần lớn là mảnh bạn đã viết; cột cuối nói lấy ở đâu.</p>
<table>
<thead><tr><th>Đường dẫn trong capstone/</th><th>Nội dung</th><th>Gốc</th></tr></thead>
<tbody>
<tr><td><code>controller/</code></td><td><code>Dockerfile</code>, <code>plugins.txt</code>, <code>compose.yaml</code>, <code>chuan-bi.sh</code>, <code>casc/</code>, <code>agent-ci/</code>, <code>agent-deploy/</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">5.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">3.1</a></td></tr>
<tr><td><code>lib/vars/</code>, <code>lib/resources/</code></td><td><code>labflowRegistry.groovy</code> (mới), <code>labflowBao.groovy</code>, <code>org/labflow/thong-bao.sh</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">5.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-6-lab">5.6</a></td></tr>
<tr><td><code>app/</code></td><td>Đại diện repo LabFlow: <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code>, <code>ci/*.sh</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">9.2</a></td></tr>
<tr><td><code>credential-can-co.yaml</code></td><td>Danh sách ID credential phải tạo tay</td><td>Mới</td></tr>
</tbody>
</table>
<p>Năm tệp <code>ci/test.sh</code>, <code>smoke.sh</code>, <code>scan.sh</code>, <code>deploy.sh</code>, <code>kiem-sha.sh</code> giữ nguyên từ bài 9.2. Hai tệp thông báo giữ nguyên từ lời giải bài 5.6. Bài này không in lại.</p>

<h3>Chạy thử từng bước 1: ảnh controller và hai agent</h3>
<p><strong>Plugin</strong> (phần mở rộng) giống phụ tùng độ xe: thiếu thì bước trong Jenkinsfile không tồn tại, thừa thì thêm chỗ hỏng. Tệp <code>controller/plugins.txt</code>:</p>
<pre><code class="language-text"># artifactId:version
configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
script-security:1436.1438.v3dc5ef7d16f2
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.va_250881b_08cd
matrix-auth:3.3
cloudbees-folder:6.1107.v31f8955765c8
audit-trail:472.vb_51e5934ec50
docker-workflow:653.v2f2c08eff0ec
credentials-binding:728.v902a_273b_8947
pipeline-milestone-step:152.v6e22b_8cfc66c
lockable-resources:1615.vda_dd7556473b_</code></pre>
<p>So với bài 5.x có thêm bốn dòng cuối: Docker Pipeline, Credentials Binding, Milestone và Lockable Resources. Số phiên bản đọc trên plugins.jenkins.io ngày 08–09/12/2026. Trước khi dùng, mở lại trang <a href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">cảnh báo bảo mật</a>. Nếu bước cài đòi bản phụ thuộc cao hơn, ghim thêm theo đúng thông báo của công cụ.</p>
<p><code>controller/Dockerfile</code>, rồi <code>controller/agent-ci/Dockerfile</code> (ảnh agent của bài 3.1), rồi <code>controller/agent-deploy/Dockerfile</code>:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt</code></pre>
<pre><code class="language-text">FROM docker:29.10.1-cli AS docker-cli
FROM node:22-bookworm-slim AS node

FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends git curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/docker-buildx /usr/local/libexec/docker/cli-plugins/docker-buildx</code></pre>
<pre><code class="language-text">FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends git curl openssh-client &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*</code></pre>

<h3>Bước 2: controller khai bằng ba tệp YAML</h3>
<p><strong>JCasC</strong> (Jenkins Configuration as Code, cấu hình Jenkins bằng mã) là bản vẽ lắp ráp cả văn phòng tổng đài. Tệp <code>controller/casc/jenkins.yaml</code>:</p>
<pre><code class="language-yaml">jenkins:
  systemMessage: "LabFlow CI - sua trong Git"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/admin_password}}"
        - id: "lan"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/lan_password}}"
        - id: "cuong"
          password: "&#36;{trim:&#36;{readFile:/run/secrets/cuong_password}}"
  authorizationStrategy:
    projectMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"
  nodes:
    - permanent:
        name: "agent-ci"
        labelString: "linux docker"
        mode: NORMAL
        remoteFS: "/home/jenkins/agent"
        numExecutors: 2
        launcher:
          ssh:
            host: "agent-ci"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false
    - permanent:
        name: "agent-deploy"
        labelString: "deploy"
        mode: EXCLUSIVE
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent-deploy"
            port: 22
            credentialsId: "jgc-deploy-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false

unclassified:
  location:
    url: "http://localhost:8082/"
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5
  globalUntrustedLibraries:
    libraries:
      - name: "labflow-lib"
        defaultVersion: "v1.2.0"
        implicit: false
        allowVersionOverride: true
        retriever:
          modernSCM:
            scm:
              git:
                remote: "https://gitlab.com/ten-cua-ban/labflow-lib.git"
                credentialsId: "gitlab-read"</code></pre>
<p>Điểm mới so với 5.2 là <strong>hai node</strong>. <code>mode: EXCLUSIVE</code> nghĩa là agent chỉ nhận việc có biểu thức label khớp nó; việc không ghi label không bao giờ rơi vào <code>agent-deploy</code>. Hai agent dùng <strong>hai khoá SSH khác nhau</strong>: lộ một khoá không mở được cả hai.</p>
<div class="callout warn"><p><strong>Lab làm dễ hơn thật:</strong> <code>requireInitialManualTrust: false</code> tin luôn host key (khoá nhận dạng máy chủ SSH) ở lần nối đầu. Máy thật phải khai sẵn khoá, như đã nói ở bài 5.2.</p></div>
<p><code>controller/casc/credentials.yaml</code> chỉ chứa thứ controller cần để tự đứng dậy. <code>scope: SYSTEM</code> là chỉ Jenkins dùng, job không lấy được:</p>
<pre><code class="language-yaml">credentials:
  system:
    domainCredentials:
      - credentials:
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "&#36;{readFile:/run/secrets/agent_key}"
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-deploy-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "&#36;{readFile:/run/secrets/deploy_agent_key}"
          - usernamePassword:
              scope: GLOBAL
              id: "gitlab-read"
              username: "oauth2"
              password: "&#36;{trim:&#36;{readFile:/run/secrets/gitlab_token}}"</code></pre>
<p>Riêng <code>gitlab-read</code> để <code>scope: GLOBAL</code> vì job cần nó để lấy mã (và lấy thư viện). Hai khoá agent thì job không lấy được, còn <code>gitlab-read</code> thì <strong>Jenkinsfile của nhánh nào cũng mượn được</strong> bằng <code>withCredentials</code>. Vì thế token này chỉ được cấp quyền <code>read_repository</code>.</p>
<p><code>controller/casc/jobs.yaml</code> dùng Job DSL (ngôn ngữ khai job bằng mã) tạo hai folder, một job multibranch (tự tạo job con cho mỗi nhánh) và một job deploy:</p>
<pre><code class="language-yaml">jobs:
  - script: |
      folder('labflow-ci') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { inheriting() }
            entries {
              user { name('cuong'); permissions(['Job/Read', 'Job/Build', 'Job/Cancel']) }
            }
          }
        }
      }
      folder('labflow-deploy') {
        properties {
          authorizationMatrix {
            inheritanceStrategy { nonInheriting() }
            entries {
              user { name('lan'); permissions(['Job/Read', 'Job/Build']) }
            }
          }
        }
      }
      multibranchPipelineJob('labflow-ci/labflow') {
        branchSources {
          git {
            id = 'labflow'
            remote('&#36;{LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
            credentialsId('gitlab-read')
          }
        }
      }
      pipelineJob('labflow-deploy/deploy-prod') {
        definition {
          cpsScm {
            scm {
              git {
                remote {
                  url('&#36;{LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
                  credentials('gitlab-read')
                }
                branch('*/main')
              }
            }
            scriptPath('Jenkinsfile.deploy')
          }
        }
      }</code></pre>
<p>Đọc ba chỗ. <code>nonInheriting()</code>: folder <code>labflow-deploy</code> không thừa quyền từ trên xuống, nên chỉ <code>lan</code> và quản trị thấy nó. <code>scriptPath('Jenkinsfile.deploy')</code> cùng <code>branch('*/main')</code>: job deploy luôn đọc công thức từ <code>main</code>. Nguồn <code>git</code> thuần của job multibranch chỉ biết nhánh, không biết pull request; muốn build PR thì cần plugin branch source của GitHub hoặc GitLab (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a>).</p>

<h3>Bước 3: Compose và bí mật lúc khởi động</h3>
<p><code>controller/compose.yaml</code> dùng tên dự án <code>jgc-capstone</code> và cổng 8082, tách khỏi các lab trước:</p>
<pre><code class="language-yaml">name: jgc-capstone
services:
  jenkins:
    build: .
    ports:
      - "127.0.0.1:8082:8080"
    environment:
      CASC_JENKINS_CONFIG: /var/jenkins_casc
      CASC_STRICT_SECRET_RESOLUTION: "true"
      JAVA_OPTS: "-Djenkins.install.runSetupWizard=false"
    volumes:
      - capstone_home:/var/jenkins_home
      - ./casc:/var/jenkins_casc:ro
    secrets:
      - admin_password
      - lan_password
      - cuong_password
      - agent_key
      - deploy_agent_key
      - gitlab_token

  agent-ci:
    build: ./agent-ci
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{CI_AGENT_PUBKEY}
      DOCKER_HOST: tcp://docker:2376
      DOCKER_CERT_PATH: /certs/client
      DOCKER_TLS_VERIFY: "1"
    volumes:
      - docker_certs:/certs/client:ro
      - agent_workspace:/home/jenkins/agent
    depends_on: [dind]

  agent-deploy:
    build: ./agent-deploy
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{DEPLOY_AGENT_PUBKEY}

  dind:
    image: docker:29.10.1-dind
    privileged: true
    environment:
      DOCKER_TLS_CERTDIR: /certs
    volumes:
      - docker_certs:/certs/client
      - agent_workspace:/home/jenkins/agent
      - dind_data:/var/lib/docker
    networks:
      default:
        aliases: [docker]

secrets:
  admin_password: { file: ./secrets/admin_password }
  lan_password: { file: ./secrets/lan_password }
  cuong_password: { file: ./secrets/cuong_password }
  agent_key: { file: ./secrets/agent_key }
  deploy_agent_key: { file: ./secrets/deploy_agent_key }
  gitlab_token: { file: ./secrets/gitlab_token }

volumes:
  capstone_home:
  docker_certs:
  agent_workspace:
  dind_data:</code></pre>
<p><code>privileged: true</code> cho <code>dind</code> là cho container đó quyền rất lớn trên máy chạy nó. Lab chấp nhận; máy thật phải để agent build trên một máy riêng. <code>controller/chuan-bi.sh</code> sinh mật khẩu và khoá <strong>tại máy bạn</strong>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong capstone/controller. Thư mục secrets/ KHÔNG được vào Git.
set -euo pipefail
umask 077
mkdir -p secrets
printf 'secrets/&#92;n.env&#92;n' &gt; .gitignore

for ten in admin lan cuong; do
  [ -f "secrets/&#36;{ten}_password" ] || openssl rand -base64 24 &gt; "secrets/&#36;{ten}_password"
done
for khoa in agent_key deploy_agent_key; do
  [ -f "secrets/$khoa" ] || ssh-keygen -q -t ed25519 -N '' -C "$khoa" -f "secrets/$khoa"
done
if [ ! -f secrets/gitlab_token ]; then
  read -r -s -p 'Dán token GitLab (chỉ quyền read_repository): ' token
  echo
  printf '%s&#92;n' "$token" &gt; secrets/gitlab_token
fi
printf 'CI_AGENT_PUBKEY=%s&#92;nDEPLOY_AGENT_PUBKEY=%s&#92;n' &#92;
  "$(cat secrets/agent_key.pub)" "$(cat secrets/deploy_agent_key.pub)" &gt; .env
echo "Xong. Mật khẩu nằm trong secrets/."</code></pre>
<div class="callout warn"><p><strong>Máy Linux, uid khác 1000 (chưa chạy trong bài):</strong> <code>umask 077</code> tạo tệp bí mật quyền <code>600</code>, chỉ chủ tệp đọc được. Secret kiểu <code>file:</code> của Compose giữ nguyên chủ sở hữu trên máy chủ, còn Jenkins trong container chạy với uid 1000. Nếu <code>id -u</code> không in <code>1000</code>, controller sẽ không đọc được <code>/run/secrets/*</code> khi nạp JCasC (xem <code>docker compose logs jenkins</code>). Cấp riêng quyền đọc cho uid 1000 (gói <code>acl</code>) sau khi chạy <code>chuan-bi.sh</code> và trước <code>docker compose up</code> ở Bước 8:</p></div>
<pre><code class="language-bash">id -u
cd jgc-lab/capstone/controller
setfacl -m u:1000:r secrets/admin_password secrets/lan_password secrets/cuong_password &#92;
  secrets/agent_key secrets/deploy_agent_key secrets/gitlab_token
docker compose restart jenkins   <span class="tok-comment"># chỉ cần nếu đã up trước đó</span></code></pre>
<p>Còn bốn credential của dự án (<code>ghcr-push</code>, <code>ghcr-read</code>, <code>labflow-vps-key</code>, <code>labflow-known-hosts</code>) gắn vào <strong>folder</strong> (thư mục chứa job), để job ngoài folder không dùng được. Bộ tệp này <strong>không</strong> khai chúng bằng mã: bạn tạo tay sau khi dựng. Việc làm tay phải được viết ra, nên có <code>credential-can-co.yaml</code>:</p>
<pre><code class="language-yaml"># Credential gắn folder: tạo TAY sau khi dựng lại controller. Chỉ ghi ID, không ghi giá trị.
labflow-ci:
  - { id: ghcr-push, loai: "Username with password" }
  - { id: ghcr-read, loai: "Username with password" }
labflow-deploy:
  - { id: labflow-vps-key, loai: "SSH Username with private key" }
  - { id: labflow-known-hosts, loai: "Secret file" }</code></pre>

<h3>Bước 4: một bước thư viện mới, labflowRegistry</h3>
<p><strong>Shared library</strong> (thư viện dùng chung) là sổ tay quy trình của cả hãng. Ở 9.2, hai stage <code>build</code> và <code>scan</code> chép lại cùng đoạn đăng nhập registry. Chép hai lần thì sẽ có lần quên dọn. Gom nó vào <code>lib/vars/labflowRegistry.groovy</code>:</p>
<pre><code class="language-java">// vars/labflowRegistry.groovy — đăng nhập GHCR cho đúng một khối việc, rồi dọn.
def call(Map config, Closure body) {
  if (!config.credentialsId) {
    error('labflowRegistry: thieu credentialsId')
  }
  withEnv(["DOCKER_CONFIG=&#36;{env.WORKSPACE_TMP}/docker-&#36;{env.BUILD_NUMBER}"]) {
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
}</code></pre>
<p><code>Closure body</code> là khối <code>{ … }</code> người gọi viết sau tên bước. Có ba quyết định đáng đọc:</p>
<ul>
<li><code>body()</code> nằm <strong>ngoài</strong> <code>withCredentials</code> (khối mượn bí mật): lệnh build không còn biến <code>GHCR_TOKEN</code>.</li>
<li><code>DOCKER_CONFIG</code> trỏ vào thư mục tạm riêng của lượt, không dùng chung với lượt khác trên agent.</li>
<li><code>finally</code>: build hỏng thì thư mục chứa thông tin đăng nhập vẫn bị xoá.</li>
</ul>
<p>Đây là thu hẹp, không phải bức tường: trong lúc <code>body()</code> chạy, mã ở đó vẫn đọc được <code>config.json</code> trong <code>DOCKER_CONFIG</code>. Đẩy thư viện lên repo của bạn và đánh tag (nhãn phiên bản). Đã có repo <code>labflow-lib</code> từ chương 5 thì chỉ chép tệp mới vào, commit và đánh tag <code>v1.2.0</code>:</p>
<pre><code class="language-bash">cd jgc-lab/capstone/lib
git init -b main
git add vars resources
git commit -m "labflow-lib v1.2.0: labflowRegistry"
git tag v1.2.0
git remote add origin https://gitlab.com/ten-cua-ban/labflow-lib.git
git push -u origin main v1.2.0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đẩy lên GitLab) — trên máy bạn, cần thấy:</strong> trang repo trên GitLab có thư mục <code>vars</code>, <code>resources</code> và tag <code>v1.2.0</code>. <strong>Đạt khi:</strong> mục Tags hiện đúng <code>v1.2.0</code>.</p></div>

<h3>Bước 5: Jenkinsfile CI đầy đủ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">mọi nhánh</span><span class="lz-t">test</span><span class="lz-d">Hai container Node 22 và 24 song song, không cầm bí mật nào.</span></div>
<div class="lz-step"><span class="lz-k">chỉ main</span><span class="lz-t">build</span><span class="lz-d">Chốt <code>SHA</code>, mượn <code>ghcr-push</code>, đẩy ảnh.</span></div>
<div class="lz-step"><span class="lz-k">chỉ main</span><span class="lz-t">scan</span><span class="lz-d">Mượn <code>ghcr-read</code>, quét bí mật trong ảnh theo tag SHA (ở lab là bản còn trong daemon).</span></div>
<div class="lz-step"><span class="lz-k">chỉ main</span><span class="lz-t">gọi deploy-prod</span><span class="lz-d">Truyền đúng SHA. Việc duyệt nằm ở job kia.</span></div>
<div class="lz-step"><span class="lz-k">luôn luôn</span><span class="lz-t">post</span><span class="lz-d">Quyết định có báo tin không.</span></div>
</div>
<p><code>app/Jenkinsfile</code>:</p>
<pre><code class="language-java">@Library('labflow-lib@v1.2.0') _
// CI của LabFlow: test mọi nhánh; build, quét, gọi deploy chỉ trên main.
pipeline {
  agent none
  options {
    buildDiscarder(logRotator(numToKeepStr: '30'))
  }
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
            values '22', '24'
          }
        }
        agent {
          docker {
            image "node:&#36;{NODE}-bookworm"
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
              sh './ci/smoke.sh'
            }
          }
        }
      }
    }
    stage('build') {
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
          '''
        }
      }
    }
    stage('scan') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 10, unit: 'MINUTES') }
      steps {
        labflowRegistry(credentialsId: 'ghcr-read') {
          sh '''
            export TMPDIR="$WORKSPACE_TMP"
            mkdir -p "$TMPDIR"
            ./ci/scan.sh "$IMAGE_REPO:$SHA"
          '''
        }
      }
    }
    stage('deploy') {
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
  }
}</code></pre>
<p>(Không chạy trong bài: máy soạn không có Jenkins hay Groovy. Phần được kiểm là các khối <code>sh</code> và tên tham chiếu, ở bước 7.)</p>
<h4>Máy quét đang quét bản nào?</h4>
<p><code>build</code> và <code>scan</code> cùng nói chuyện với một daemon <code>dind</code>. Ảnh vừa build vẫn nằm trong daemon đó, nên <code>docker create</code> trong <code>scan.sh</code> lấy luôn bản cục bộ và <strong>không kéo gì từ GHCR</strong>. Thứ được quét vì vậy không được bảo đảm là thứ đang nằm trên registry (ví dụ có người đẩy đè cùng tag). Muốn quét đúng bản trên registry, thêm một dòng vào khối <code>sh</code> của stage <code>scan</code>, ngay trước <code>scan.sh</code> (bộ tệp trong bài chưa có dòng này):</p>
<pre><code class="language-bash">docker pull "$IMAGE_REPO:$SHA"</code></pre>
<h4>Đẩy trước, quét sau: đỏ thì đã muộn một nửa</h4>
<p>Liên tưởng: gửi thư đi rồi mới đọc lại xem có kẹp nhầm chìa khoá không. <code>docker push</code> chạy ở <code>build</code>, trước <code>scan</code>. Khi máy quét đỏ, deploy bị chặn nhưng <strong>ảnh chứa bí mật đã nằm trên registry</strong>, ai có quyền đọc đều kéo về được.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bộ này</span><span class="lz-t">build → push → scan</span><span class="lz-d">Đỏ: chặn được deploy, không chặn được việc phát tán ảnh.</span></div>
<div class="lz-step"><span class="lz-k">Nên làm</span><span class="lz-t">build → scan → push</span><span class="lz-d">Đỏ: lượt dừng, ảnh chưa rời daemon.</span></div>
</div>
<p>Cách sửa: gộp hai stage thành một, thân bước thư viện như sau. <code>sh</code> chạy với <code>-e</code>, nên <code>scan.sh</code> trả mã khác 0 thì <code>docker push</code> không chạy:</p>
<pre><code class="language-java">labflowRegistry(credentialsId: 'ghcr-push') {
  sh '''
    export TMPDIR="$WORKSPACE_TMP"
    mkdir -p "$TMPDIR"
    docker build -t "$IMAGE_REPO:$SHA" .
    ./ci/scan.sh "$IMAGE_REPO:$SHA"
    docker push "$IMAGE_REPO:$SHA"
  '''
}</code></pre>
<p>(Chưa chạy trên Jenkins; khối shell đã qua <code>shellcheck</code>.) Đánh đổi: <code>scan.sh</code> chạy trong lúc thông tin đăng nhập có quyền đẩy còn nằm trong <code>DOCKER_CONFIG</code>. Áp cách này thì sửa luôn chương trình "chim mồi" ở dưới, vì nó chạy đúng khối <code>sh</code> của stage <code>build</code>.</p>
<div class="callout danger"><p><strong>Nếu giữ thứ tự cũ</strong> và <code>scan</code> đỏ vì bí mật thật: <strong>xoay</strong> (thu hồi, cấp mới) bí mật đã lộ ngay, rồi xoá ảnh đó trên registry. Xoá ảnh thôi là chưa đủ, vì có thể đã có người kéo về.</p></div>
<h4>Thử cho cửa quét đỏ</h4>
<p>gitleaks không báo một chuỗi giả bất kỳ: chuỗi phải khớp một luật của nó. Chạy thật <code>ci/scan.sh</code> với gitleaks 8.30.1 trên một thư mục tạm chứa lần lượt hai chuỗi:</p>
<div class="out">abc123                       -&gt; mã thoát 0
ghp_ + 36 ký tự ngẫu nhiên   -&gt; mã thoát 3</div>
<p>Thêm nữa, <code>scan.sh</code> chỉ chép <code>/app</code> của ảnh ra quét, nên chuỗi nằm ngoài <code>/app</code> cũng cho kết quả xanh. Trên <strong>repo tập</strong>, thêm tạm dòng sau vào khối <code>sh</code> của stage <code>build</code>, trước <code>docker build</code>. Dockerfile của bài 0.1 chép <code>src/</code> vào <code>/app/src</code>, và token giả (cùng cách làm ở phép thử T5 của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>) không phải ghi vào Git:</p>
<pre><code class="language-bash">printf 'export const token = "ghp_%s";&#92;n' "$(od -An -N18 -tx1 /dev/urandom | tr -d ' &#92;n')" &gt; src/chim-gia.mjs</code></pre>
<p>Dòng này đã chạy với <code>dash</code> rồi quét bằng gitleaks trên máy soạn (đỏ); trên Jenkins thì chưa chạy. <strong>Đạt khi:</strong> <code>scan</code> đỏ và không có lượt <code>deploy-prod</code> mới.</p>
<p><strong>Dọn sau khi thử: chỉ bỏ dòng <code>printf</code> là chưa đủ.</strong> <code>src/chim-gia.mjs</code> là tệp Git không theo dõi (untracked), nằm lại trong workspace của agent cố định, và checkout mặc định của Jenkins không xoá nó. Lượt sau <code>docker build</code> vẫn <code>COPY</code> token giả vào ảnh, ảnh vẫn bị đẩy lên registry và <code>scan</code> vẫn đỏ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lượt thử</span><span class="lz-t">có dòng printf</span><span class="lz-d">Tạo tệp trong workspace. <code>scan</code> đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Lượt dọn</span><span class="lz-t">đổi thành rm -f</span><span class="lz-d">Xoá tệp trước khi build. <code>scan</code> phải xanh lại.</span></div>
<div class="lz-step"><span class="lz-k">Trả lại</span><span class="lz-t">bỏ dòng rm</span><span class="lz-d">Khối <code>sh</code> trở về như ban đầu.</span></div>
</div>
<ol>
<li>Thay dòng <code>printf</code> bằng dòng sau (vẫn đứng trước <code>docker build</code>), commit và đẩy để chạy lượt kế tiếp. Đợi các lượt khác của <code>main</code> xong đã: lượt chạy chồng có thể được cấp workspace khác (đuôi <code>@2</code>), và <code>rm</code> sẽ không chạm tới tệp cũ.
<pre><code class="language-bash">rm -f src/chim-gia.mjs</code></pre>
Cách khác: tự xoá tệp đó trong workspace trên agent, bỏ dòng <code>printf</code> rồi chạy lại.</li>
<li>Thấy stage <code>scan</code> xanh lại rồi mới bỏ dòng <code>rm</code>. Lượt xanh này sẽ gọi <code>deploy-prod</code>; nếu không định deploy thì bấm từ chối ở bước duyệt.</li>
<li>Xoá trên registry mọi ảnh thử, tức ảnh của các lượt có <code>scan</code> đỏ trong lúc thử.</li>
</ol>
<p><code>env.SHA = env.GIT_COMMIT</code> chốt mã commit một lần rồi mọi stage sau dùng đúng giá trị đó. cuongthai.com từng trả giá cho việc không chốt: ngày 23/09/2026 script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì commit đã deploy, 26 commit chưa deploy lọt lên GitHub. Máy quét ở đây chỉ được "cắm" vào; học sâu về máy quét ở <a href="/courses/devsecops">khoá DevSecOps</a>.</p>
<p>Lệnh <code>build job:</code> mặc định chờ job con xong. Người duyệt từ chối hoặc quá hạn thì lượt CI không xanh. Đổi lại, lượt CI treo suốt thời gian chờ, dù không giữ executor. Vì thế tệp này không đặt <code>disableConcurrentBuilds()</code> (cấm hai lượt chạy cùng lúc): một lượt chờ duyệt sẽ chặn mọi lượt sau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi bước cần workspace trong post khi pipeline là agent none.</strong> <code>post</code> ở cấp pipeline lúc đó không đứng trên máy nào, nên <code>writeFile</code> hay <code>sh</code> bên trong <code>labflowBao()</code> không có chỗ chạy và bước báo lỗi thiếu ngữ cảnh node. Lỗi này hiện ở cuối lượt build, sau khi mọi stage đã xanh. Tránh bằng cách bọc <code>node('docker') { … }</code> như tệp trên.</p></div>

<h3>Bước 6: job deploy, người duyệt và phiếu deploy</h3>
<p><code>app/Jenkinsfile.deploy</code> kế thừa bản 9.2 (kiểm SHA nằm trên <code>main</code>, <code>input</code> chờ duyệt, <code>milestone</code> chặn lượt cũ vượt lượt mới, <code>lock</code> mỗi lúc một deploy). Phần thêm là <strong>phiếu deploy</strong>: tệp ghi SHA và người duyệt, lưu cùng lượt build.</p>
<pre><code class="language-java">// Deploy production. Job riêng trong folder labflow-deploy, đọc tệp này TỪ main.
pipeline {
  agent none
  parameters {
    string(name: 'SHA', defaultValue: '', description: 'Commit 40 ký tự hex đã qua CI')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {
    stage('kiem-sha') {
      agent { label 'deploy' }
      steps {
        sh './ci/kiem-sha.sh "$SHA"'
        milestone(1)
      }
    }
    stage('duyet') {
      options { timeout(time: 24, unit: 'HOURS') }
      input {
        message 'Deploy lên production?'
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
    }
    stage('deploy') {
      agent { label 'deploy' }
      steps {
        lock(resource: 'labflow-production') {
          timeout(time: 15, unit: 'MINUTES') {
            withCredentials([
              sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
              file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
            ]) {
              sh './ci/deploy.sh "$SHA"'
            }
          }
        }
      }
      post {
        always {
          sh 'echo "sha=$SHA duyet=$DUYET_BOI" &gt; phieu-deploy.txt'
          archiveArtifacts artifacts: 'phieu-deploy.txt'
        }
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài. Đổi <code>DEPLOY_HOST</code>, <code>APP_URL</code> cho máy tập.) Theo trang Pipeline syntax, tham số của <code>input</code> (kể cả <code>submitterParameter</code>) chỉ có trong môi trường của <strong>phần còn lại của stage đó</strong>. Muốn stage <code>deploy</code> thấy tên người duyệt thì phải chép sang <code>env.DUYET_BOI</code>. Quản trị Jenkins vẫn duyệt được dù không có tên trong <code>submitter</code> (đã nói ở 9.2).</p>

<h3>Bước 7: soát chéo trước khi đẩy</h3>
<p>Phần lớn lỗi của một bộ nhiều tệp là <strong>gọi tên một thứ không có</strong>: gõ sai ID credential, label không agent nào mang, quên plugin. Jenkins chỉ lộ ra khi lượt build đi tới đó, có khi gần cuối lượt; label sai thì lượt còn nằm chờ trong hàng đợi. Chương trình dưới đọc chính các tệp trên. Cài <code>js-yaml</code> (<code>npm i js-yaml@4</code> trong <code>jgc-lab</code>), lưu thành <code>jgc-lab/kiem/01-kiem-truoc.mjs</code>:</p>
<pre><code class="language-javascript">// Soát CHÉO các tệp trước khi đẩy: thứ tệp này gọi tên thì tệp kia phải có.
// Dùng: node 01-kiem-truoc.mjs &lt;thư mục capstone&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? 'capstone';
const doc = (p) =&gt; fs.readFileSync(path.join(goc, p), 'utf8');
const casc = Object.assign({}, ...['jenkins', 'credentials', 'jobs']
  .map((t) =&gt; yaml.load(doc(&#96;controller/casc/&#36;{t}.yaml&#96;))));
const plugin = doc('controller/plugins.txt').split('&#92;n').filter((d) =&gt; d &amp;&amp; !d.startsWith('#'));
const canCo = yaml.load(doc('credential-can-co.yaml'));
const ci = doc('app/Jenkinsfile');
const deploy = doc('app/Jenkinsfile.deploy');
const jobs = casc.jobs.map((j) =&gt; j.script).join('&#92;n');

const tim = (chuoi, re) =&gt; [...chuoi.matchAll(re)].map((m) =&gt; m[1]);
let hong = 0;
function kiem(ten, loi) {
  if (loi.length) hong += 1;
  console.log(&#96;&#36;{loi.length ? 'HONG' : 'DAT '} &#36;{ten}&#36;{loi.length ? ': ' + loi.join(', ') : ''}&#96;);
}

kiem('controller không nhận build (numExecutors 0)',
  casc.jenkins.numExecutors === 0 ? [] : [&#96;numExecutors=&#36;{casc.jenkins.numExecutors}&#96;]);
kiem('tắt tự đăng ký tài khoản',
  casc.jenkins.securityRealm.local.allowsSignup === false ? [] : ['allowsSignup bật']);

const chuTran = [];
(function di(nut, duong) {
  if (Array.isArray(nut)) return nut.forEach((x, i) =&gt; di(x, &#96;&#36;{duong}[&#36;{i}]&#96;));
  if (nut &amp;&amp; typeof nut === 'object') {
    return Object.entries(nut).forEach(([k, v]) =&gt; di(v, &#96;&#36;{duong}.&#36;{k}&#96;));
  }
  if (/&#92;.(password|privateKey|secret)$/.test(duong) &amp;&amp; !String(nut).startsWith('&#36;{')) chuTran.push(duong);
})(casc, 'casc');
kiem('không có bí mật viết thẳng trong YAML', chuTran);

kiem('mọi plugin đều ghim phiên bản', plugin.filter((d) =&gt; !/^[&#92;w-]+:[&#92;w.-]+$/.test(d)));

const nhanCo = new Set(casc.jenkins.nodes.flatMap((n) =&gt; n.permanent.labelString.split(' ')));
kiem('mọi label trong Jenkinsfile có agent mang',
  [...new Set(tim(ci + deploy, /(?:label |node&#92;()'([^']+)'/g))].filter((n) =&gt; !nhanCo.has(n)));

for (const [folder, tep, ten] of [['labflow-ci', ci, 'Jenkinsfile'], ['labflow-deploy', deploy, 'Jenkinsfile.deploy']]) {
  const id = new Set(canCo[folder].map((c) =&gt; c.id));
  kiem(&#96;credential của &#36;{ten} nằm trong folder &#36;{folder}&#96;,
    [...new Set(tim(tep, /credentialsId: '([^']+)'/g))].filter((x) =&gt; !id.has(x)));
}

const thuVien = casc.unclassified.globalUntrustedLibraries.libraries[0];
const goi = ci.match(/@Library&#92;('([^@']+)@([^']+)'&#92;)/);
kiem('@Library ghim đúng phiên bản JCasC khai',
  goi &amp;&amp; goi[1] === thuVien.name &amp;&amp; goi[2] === thuVien.defaultVersion ? [] : [&#96;&#36;{goi?.[1]}@&#36;{goi?.[2]}&#96;]);

const canPlugin = [
  [/&#92;bdocker &#92;{/, 'docker-workflow'], [/withCredentials|labflowRegistry/, 'credentials-binding'],
  [/&#92;block&#92;(/, 'lockable-resources'], [/&#92;bmilestone&#92;(/, 'pipeline-milestone-step'],
  [/folder&#92;(/, 'cloudbees-folder'], [/authorizationMatrix/, 'matrix-auth'],
];
const coPlugin = new Set(plugin.map((d) =&gt; d.split(':')[0]));
kiem('bước nào cần plugin thì plugins.txt có', canPlugin
  .filter(([re, p]) =&gt; re.test(ci + deploy + jobs) &amp;&amp; !coPlugin.has(p)).map(([, p]) =&gt; p));

kiem('scriptPath trong Job DSL trỏ tệp có thật', tim(jobs, /scriptPath&#92;('([^']+)'&#92;)/g)
  .filter((p) =&gt; !fs.existsSync(path.join(goc, 'app', p))));

console.log(hong ? &#96;=&gt; &#36;{hong} mục hỏng&#96; : '=&gt; sạch');
process.exitCode = hong ? 1 : 0;</code></pre>
<p>Chạy <code>node kiem/01-kiem-truoc.mjs capstone</code> trong <code>jgc-lab</code>:</p>
<div class="out">DAT  controller không nhận build (numExecutors 0)
DAT  tắt tự đăng ký tài khoản
DAT  không có bí mật viết thẳng trong YAML
DAT  mọi plugin đều ghim phiên bản
DAT  mọi label trong Jenkinsfile có agent mang
DAT  credential của Jenkinsfile nằm trong folder labflow-ci
DAT  credential của Jenkinsfile.deploy nằm trong folder labflow-deploy
DAT  @Library ghim đúng phiên bản JCasC khai
DAT  bước nào cần plugin thì plugins.txt có
DAT  scriptPath trong Job DSL trỏ tệp có thật
=&gt; sạch</div>
<p>Một bộ soát chưa thấy nó đỏ thì chưa đáng tin. Trên một bản sao, sửa <code>ghcr-push</code> thành <code>ghcr-psuh</code>, xoá dòng <code>lockable-resources</code>, đổi <code>label 'deploy'</code> thành <code>'depoly'</code> rồi chạy lại:</p>
<div class="out">DAT  controller không nhận build (numExecutors 0)
DAT  tắt tự đăng ký tài khoản
DAT  không có bí mật viết thẳng trong YAML
DAT  mọi plugin đều ghim phiên bản
HONG mọi label trong Jenkinsfile có agent mang: depoly
HONG credential của Jenkinsfile nằm trong folder labflow-ci: ghcr-psuh
DAT  credential của Jenkinsfile.deploy nằm trong folder labflow-deploy
DAT  @Library ghim đúng phiên bản JCasC khai
HONG bước nào cần plugin thì plugins.txt có: lockable-resources
DAT  scriptPath trong Job DSL trỏ tệp có thật
=&gt; 3 mục hỏng</div>
<p>Giới hạn: nó so <em>chữ</em>, không hiểu Groovy, và không biết trên Jenkins thật credential đã được tạo chưa. Cú pháp YAML và shell được kiểm riêng bằng <code>js-yaml</code> và <code>shellcheck</code> thật trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">yaml ok  controller/compose.yaml            khoá: name services secrets volumes
yaml ok  controller/casc/jenkins.yaml       khoá: jenkins unclassified
yaml ok  controller/casc/credentials.yaml   khoá: credentials
yaml ok  controller/casc/jobs.yaml          khoá: jobs
yaml ok  credential-can-co.yaml             khoá: labflow-ci labflow-deploy
shellcheck 6 tệp .sh: mã 0
shellcheck 9 khối sh trong Groovy: mã 0</div>
<p>Cú pháp Jenkinsfile thì chỉ Jenkins của bạn kiểm được, bằng linter đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>.</p>

<h3>Bí mật không lọt log: thử bằng "chim mồi"</h3>
<p>Liên tưởng: ngân hàng bỏ tờ tiền đánh dấu vào két, rồi xem nó hiện ra ở đâu. Ta đưa một token giả, sinh ngẫu nhiên, vào đúng các bước <code>sh</code>, rồi tìm nó khắp nơi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Kho</span><span class="lz-t">Credential của folder</span><span class="lz-d">Nằm mã hoá trên controller.</span></div>
<div class="lz-step"><span class="lz-k">Mượn</span><span class="lz-t">withCredentials</span><span class="lz-d">Thành biến môi trường. Chỗ rò: log, đối số lệnh, script do Groovy ghép.</span></div>
<div class="lz-step"><span class="lz-k">Dùng</span><span class="lz-t">docker login</span><span class="lz-d">Nhận qua stdin. Chỗ rò: <code>config.json</code> chỉ mã hoá base64.</span></div>
<div class="lz-step"><span class="lz-k">Làm việc</span><span class="lz-t">body()</span><span class="lz-d">Không còn biến token.</span></div>
<div class="lz-step"><span class="lz-k">Dọn</span><span class="lz-t">finally</span><span class="lz-d">Xoá thư mục đăng nhập, kể cả khi hỏng.</span></div>
</div>
<p>Chương trình lấy <strong>đúng khối <code>sh</code> trong tệp thư viện và Jenkinsfile</strong> cho bản C. Bản A và B là hai cách viết sai, đặt ngay trong chương trình. Jenkins chạy <code>sh</code> với <code>-xe</code> (in từng lệnh đã thay biến, và dừng khi lỗi), nên mô phỏng cũng vậy. Nó <strong>cố ý không có bộ che log</strong>: pipeline phải sạch ngay cả khi việc che không bắt được. Nó cũng không mô phỏng Groovy, sandbox hay plugin. Cần <code>/bin/dash</code> (có trên macOS và Linux; Windows chạy trong WSL). Lưu <code>jgc-lab/kiem/02-chim-moi.mjs</code>:</p>
<pre><code class="language-javascript">// "Chim mồi": đưa một token GIẢ vào các bước sh rồi soi xem nó xuất hiện ở đâu.
// Dùng: node 02-chim-moi.mjs &lt;thư mục capstone&gt;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const goc = process.argv[2] ?? 'capstone';
const doc = (p) =&gt; fs.readFileSync(path.join(goc, p), 'utf8');
const khoiSh = (s) =&gt; [...s.matchAll(/&#92;bsh '''([&#92;s&#92;S]*?)'''|&#92;bsh '([^'&#92;n]*)'/g)].map((m) =&gt; m[1] ?? m[2]);

const lib = doc('lib/vars/labflowRegistry.groovy');
const [dangNhap, don] = khoiSh(lib);
const buildSh = khoiSh(doc('app/Jenkinsfile').split("stage('build')")[1])[0];

const banVoi = {
  dangNhap: (t) =&gt; &#96;docker login ghcr.io -u robot -p &#36;{t}&#96;, // Groovy nháy kép: giá trị chui vào script
  don: null, tokenOBuocBuild: true,
};
const banNhayDon = {
  dangNhap: () =&gt; 'printf %s "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin',
  don: null, tokenOBuocBuild: true,
};
const banCapstone = { dangNhap: () =&gt; dangNhap, don, tokenOBuocBuild: false };

function chay(ban, buildHong = false) {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc121-'));
  try {
    const token = 'moi-' + randomBytes(12).toString('hex'); // sinh lúc chạy, không in ra
    const bin = path.join(ws, 'bin');
    fs.mkdirSync(bin);
    // docker GIẢ: ghi lại đối số và env; "login" thì cất user:token dạng base64 vào config.json
    fs.writeFileSync(path.join(bin, 'docker'), &#96;#!/bin/sh
echo "$*" &gt;&gt; "&#36;{ws}/argv.log"
[ "$1" = build ] &amp;&amp; env &gt;&gt; "&#36;{ws}/env.log"
if [ "$1" = login ]; then
  mkdir -p "$DOCKER_CONFIG"
  case "$*" in *--password-stdin*) mk="$(cat)" ;; *) mk="$6" ;; esac
  printf 'robot:%s' "$mk" | base64 &gt; "$DOCKER_CONFIG/config.json"
fi
[ "$1" = build ] &amp;&amp; [ -n "$BUILD_HONG" ] &amp;&amp; exit 1
exit 0
&#96;, { mode: 0o755 });
    const env = { PATH: &#96;&#36;{bin}:/usr/bin:/bin&#96;, DOCKER_CONFIG: path.join(ws, 'docker-1'),
      IMAGE_REPO: 'ghcr.io/vi-du/labflow', SHA: 'a'.repeat(40), BUILD_HONG: buildHong ? '1' : '' };
    const coToken = { ...env, GHCR_USER: 'robot', GHCR_TOKEN: token };
    let log = '';
    let script = '';
    const sh = (noiDung, e) =&gt; {
      script += noiDung;
      // Jenkins chạy sh bằng -xe khi script không có dòng #!
      const r = spawnSync('/bin/dash', ['-xe', '-c', noiDung], { env: e, cwd: ws, encoding: 'utf8' });
      log += r.stdout + r.stderr;
      return r.status;
    };
    sh(ban.dangNhap(token), coToken);
    const ma = sh(buildSh, ban.tokenOBuocBuild ? coToken : env);
    if (ban.don) sh(ban.don, env); // khối finally: chạy cả khi build hỏng
    const argv = fs.readFileSync(path.join(ws, 'argv.log'), 'utf8');
    const maHoa = Buffer.from(&#96;robot:&#36;{token}&#96;).toString('base64');
    const cauHinh = path.join(env.DOCKER_CONFIG, 'config.json');
    return {
      ma,
      'log': log.includes(token),
      'đối số lệnh': argv.includes(token),
      'tệp script': script.includes(token),
      'env bước build': fs.readFileSync(path.join(ws, 'env.log'), 'utf8').includes(token),
      'tệp sót lại': fs.existsSync(cauHinh) &amp;&amp; fs.readFileSync(cauHinh, 'utf8').includes(maHoa.slice(0, 20)),
    };
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
}

console.log('MÔ PHỎNG (không phải Jenkins thật, KHÔNG có bộ che log) — sh -xe theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step');
for (const [ten, ban, hongBuild] of [
  ['A. viết vội (nháy kép, -p)', banVoi, false],
  ['B. nháy đơn, còn ba lỗi', banNhayDon, false],
  ['C. capstone', banCapstone, false],
  ["C'. capstone, build hỏng", banCapstone, true],
]) {
  const kq = chay(ban, hongBuild);
  const lo = Object.entries(kq).filter(([k, v]) =&gt; k !== 'ma' &amp;&amp; v).map(([k]) =&gt; k);
  console.log(&#96;&#36;{ten.padEnd(28)} mã build &#36;{kq.ma} | thấy token ở: &#36;{lo.join(', ') || '(không đâu cả)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật, KHÔNG có bộ che log) — sh -xe theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step
A. viết vội (nháy kép, -p)   mã build 0 | thấy token ở: log, đối số lệnh, tệp script, env bước build, tệp sót lại
B. nháy đơn, còn ba lỗi      mã build 0 | thấy token ở: log, env bước build, tệp sót lại
C. capstone                  mã build 0 | thấy token ở: (không đâu cả)
C'. capstone, build hỏng     mã build 1 | thấy token ở: (không đâu cả)</div>
<p>Đọc bảng. <strong>A</strong> rò ở cả năm chỗ. <strong>B</strong> đã dùng nháy đơn và <code>--password-stdin</code> nhưng vẫn rò ở ba chỗ, do <strong>ba lỗi riêng</strong> (xem bảng dưới). Chỉ thêm <code>set +x</code> vào B là chưa sạch: đã thử, token hết ở log nhưng vẫn còn ở env bước build và tệp sót lại. <strong>C</strong> sạch, kể cả khi build hỏng (C'). Vì sao bí mật rò theo từng đường đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>; ở đây ta biến nó thành <strong>bài test chạy được trước mỗi lần sửa thư viện</strong>.</p>
<table>
<thead><tr><th>Lỗi của B</th><th>Trong chương trình</th><th>Rò ở</th><th>C sửa bằng</th></tr></thead>
<tbody>
<tr><td>Không có <code>set +x</code>: <code>-x</code> in lệnh <code>printf</code> sau khi thay biến</td><td><code>dangNhap</code></td><td>log</td><td><code>set +x</code></td></tr>
<tr><td>Build chạy bên trong <code>withCredentials</code></td><td><code>tokenOBuocBuild: true</code></td><td>env bước build</td><td><code>body()</code> đặt ngoài <code>withCredentials</code></td></tr>
<tr><td>Không dọn thư mục đăng nhập</td><td><code>don: null</code></td><td>tệp sót lại</td><td><code>finally</code> xoá <code>DOCKER_CONFIG</code></td></tr>
</tbody>
</table>

<h3>Bước 8: dựng, xoá, dựng lại</h3>
<p>Trước khi dựng: thay mọi chữ <code>ten-cua-ban</code> (trong <code>jenkins.yaml</code>, <code>jobs.yaml</code>, <code>Jenkinsfile</code>) bằng tên của bạn. Chép <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code> và <code>ci/</code> từ <code>app/</code> vào repo LabFlow (đã có <code>src/</code>, <code>test/</code>, <code>Dockerfile</code> từ bài 0.1), commit và đẩy lên <code>main</code>.</p>
<p>Jenkinsfile gọi thẳng <code>./ci/test.sh</code> và các script khác, mà tệp bạn tự tạo từ nội dung bài thì chưa có quyền chạy. Vì vậy phải <code>chmod +x</code> <strong>trước khi commit</strong>, để Git ghi quyền đó lại. Đứng trong repo LabFlow:</p>
<pre><code class="language-bash">chmod +x ci/*.sh
git add Jenkinsfile Jenkinsfile.deploy ci
git ls-files -s ci        <span class="tok-comment"># mỗi dòng phải bắt đầu bằng 100755</span>
git commit -m "them pipeline LabFlow"
git push origin main</code></pre>
<p>Nếu vẫn thấy <code>100644</code> (hệ tệp không giữ quyền chạy), chạy <code>git update-index --chmod=+x ci/*.sh</code> rồi commit.</p>
<p><strong>Trước hết, đưa cấu hình vào Git.</strong> Tiêu chuẩn 1 nói "dựng lại từ tệp trong Git": nếu <code>controller/</code> và <code>credential-can-co.yaml</code> chỉ nằm trên máy này thì máy cháy là mất. Chạy <code>chuan-bi.sh</code> <strong>trước</strong> <code>git add</code>, vì chính nó tạo <code>controller/.gitignore</code> để chặn <code>secrets/</code> và <code>.env</code>. Tệp chép từ bài cũng chưa có quyền chạy, thiếu <code>chmod +x</code> thì lệnh báo <code>Permission denied</code>, và <code>.gitignore</code> lẫn <code>secrets/</code> không được tạo:</p>
<pre><code class="language-bash">cd jgc-lab/capstone
(cd controller &amp;&amp; chmod +x chuan-bi.sh &amp;&amp; ./chuan-bi.sh)
git init -b main
git add controller credential-can-co.yaml
git ls-files        <span class="tok-comment"># soát: không được có secrets/ hay .env</span>
git commit -m "cau hinh controller LabFlow"
git remote add origin https://gitlab.com/ten-cua-ban/labflow-config.git
git push -u origin main</code></pre>
<p><code>git ls-files</code> đã chạy thật trên một bản sao tạm của bộ tệp, với token giả:</p>
<div class="out">controller/.gitignore
controller/Dockerfile
controller/agent-ci/Dockerfile
controller/agent-deploy/Dockerfile
controller/casc/credentials.yaml
controller/casc/jenkins.yaml
controller/casc/jobs.yaml
controller/chuan-bi.sh
controller/compose.yaml
controller/plugins.txt
credential-can-co.yaml</div>
<p>Để repo này ở chế độ riêng tư. Lệnh <code>git push</code> chưa chạy trong bài. <code>secrets/</code> phải cất riêng; trên máy mới bạn clone repo, chép <code>secrets/</code> về, rồi chạy lại <code>chuan-bi.sh</code> (nó giữ tệp đã có và sinh lại <code>.env</code>). Sau đó mới dựng:</p>
<pre><code class="language-bash">cd controller        <span class="tok-comment"># đang đứng ở jgc-lab/capstone</span>
docker compose up -d --build
docker compose ps
<span class="tok-comment"># mở http://localhost:8082, đăng nhập admin (mật khẩu trong secrets/admin_password)</span>

<span class="tok-comment"># diễn tập mất controller: CHỈ xoá volume của dự án jgc-capstone</span>
docker compose rm -sf jenkins
docker volume rm jgc-capstone_capstone_home
time docker compose up -d jenkins</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không có Jenkins) — trên máy bạn, cần thấy:</strong> sau lần dựng lại, không có màn hình cài đặt ban đầu; đăng nhập được bằng cùng mật khẩu; <em>Manage Jenkins → Nodes</em> có <code>agent-ci</code> và <code>agent-deploy</code> đang nối; có hai folder và hai job. <code>time</code> chỉ đo lúc tạo container, không đo lúc Jenkins sẵn sàng, nên hãy bấm giờ tới khi đăng nhập được. <strong>Đạt khi:</strong> đủ bốn điều trên mà bạn chưa bấm cấu hình nào. Agent không ghi được vào thư mục làm việc thì xem mục lỗi quyền ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>.</p></div>
<p>Dựng lại xong chưa phải là xong. Làm tiếp theo thứ tự:</p>
<p><strong>Cần chuẩn bị gì cho bốn bước này.</strong> Loại và quyền của bốn credential (bảng gốc ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>; token GHCR là personal access token loại classic):</p>
<table>
<thead><tr><th>ID (folder)</th><th>Loại</th><th>Quyền / nội dung</th></tr></thead>
<tbody>
<tr><td><code>ghcr-push</code> (<code>labflow-ci</code>)</td><td>Username with password</td><td><code>write:packages</code></td></tr>
<tr><td><code>ghcr-read</code> (<code>labflow-ci</code>)</td><td>Username with password</td><td><code>read:packages</code></td></tr>
<tr><td><code>labflow-vps-key</code> (<code>labflow-deploy</code>)</td><td>SSH Username with private key</td><td>Khoá của tài khoản <code>deploy</code>, máy chủ ép chỉ chạy <code>deploy &lt;sha&gt;</code></td></tr>
<tr><td><code>labflow-known-hosts</code> (<code>labflow-deploy</code>)</td><td>Secret file</td><td>Tệp <code>known_hosts</code> đã đối chiếu vân tay</td></tr>
</tbody>
</table>
<p>Máy đích phải có sẵn tài khoản <code>deploy</code>, khoá công khai trong <code>authorized_keys</code> và script phía máy chủ nhận lệnh <code>deploy &lt;sha&gt;</code>. Cách dựng cả ba, cùng khoá và <code>known_hosts</code>, ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>. <code>vps.example.com</code> chỉ là địa chỉ giữ chỗ. <strong>Chưa có máy tập thì stage <code>deploy</code> sẽ đỏ, đó là điều dự kiến</strong>; bạn vẫn kiểm được cổng SHA và bước duyệt.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo bốn credential của folder</div><div class="lz-nsub">Đúng ID trong credential-can-co.yaml.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quét job multibranch</div><div class="lz-nsub">Bấm "Scan Multibranch Pipeline Now" để job con hiện ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy deploy-prod một lần với SHA trống</div><div class="lz-nsub">Để Jenkins nhận tham số. Nó phải đỏ ở cổng kiểm SHA.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy main</div><div class="lz-nsub">Duyệt bằng tài khoản lan, mở phiếu deploy. Chưa có máy đích: stage deploy đỏ là đúng dự kiến.</div></div></div>
</div>
<table>
<thead><tr><th>Thứ</th><th>Tự quay lại từ Git?</th><th>Muốn giữ thì</th></tr></thead>
<tbody>
<tr><td>Tài khoản, quyền, agent, thư viện, folder, job</td><td>Có</td><td>Review thay đổi YAML như mã</td></tr>
<tr><td>Credential hệ thống</td><td>Có, nếu còn thư mục <code>secrets/</code></td><td>Cất <code>secrets/</code> ở kho bí mật, tách khỏi Git</td></tr>
<tr><td>Credential của folder</td><td>Không</td><td>Runbook (sổ tay thao tác) + sao lưu JENKINS_HOME</td></tr>
<tr><td>Lịch sử build, phiếu deploy, audit log (nhật ký ai làm gì)</td><td>Không</td><td>Sao lưu (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>) hoặc đẩy ra ngoài</td></tr>
</tbody>
</table>
<p>Postmortem (bản tường trình sau sự cố) của GitLab về ngày 31/01/2017 cho thấy nhiều cơ chế sao lưu không chạy được như họ tưởng (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a> kể kỹ). Bài học cho bạn: câu "dựng lại được" chỉ đúng sau khi đã xoá thật và dựng thật.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Quên tạo <code>ghcr-read</code> sau khi dựng lại?</strong> Test và build vẫn xanh, lượt đỏ ở <code>scan</code>. Chương trình soát chéo không bắt được vì nó chỉ đọc tệp.</li>
<li><strong>Jenkins khởi động lại khi lượt đang chờ duyệt?</strong> Đừng đoán: thử trên lab và ghi kết quả vào runbook. Đây cũng là một mục của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-3-nghiem-thu">bài 12.3</a>.</li>
<li><strong>Hai commit vào main sát nhau?</strong> <code>lock</code> chỉ xếp hàng; <code>milestone</code> mới chặn lượt cũ vượt lượt mới. cuongthai.com có một chuyện cùng họ hôm 19–20/08/2026: nhiều phiên cùng bấm phát hành, một phiên bản bị dựng hai lượt chồng nhau, vì cơ chế xếp hàng không chặn việc trùng.</li>
<li><strong>Ai đó đổi tag <code>v1.2.0</code> của thư viện?</strong> Build đổi hành vi mà Jenkinsfile không đổi. Bảo vệ tag trên repo thư viện, hoặc ghim bằng SHA.</li>
</ul>

<h3>Góc kẻ xấu: bộ này còn hở ở đâu</h3>
<p>Nghiệm thu trung thực phải ghi cả chỗ chưa đạt.</p>
<ul>
<li><strong>Jenkinsfile của một nhánh là mã chạy được.</strong> Người đẩy được nhánh có thể viết <code>label 'deploy'</code> và chạy lệnh trên <code>agent-deploy</code>. <code>mode: EXCLUSIVE</code> chỉ ngăn việc <em>không ghi nhãn</em>. Cần cơ chế giới hạn job nào được dùng agent đó (ví dụ plugin Job Restrictions, chưa thử trong khoá) hoặc controller riêng cho production.</li>
<li><strong>Cùng người đó dùng được <code>ghcr-push</code></strong> vì job con nằm trong folder <code>labflow-ci</code>. Giới hạn ai được đẩy nhánh; deploy theo digest (mã băm nội dung ảnh).</li>
<li><strong>Đường nguy hiểm nhất: daemon <code>dind</code>.</strong> Jenkinsfile của <em>bất kỳ nhánh nào</em> chạy trên nhãn <code>docker</code> đều điều khiển được daemon này, mà nó đang <code>privileged</code>. Từ đó có thể chiếm máy chủ Docker; ở lab, máy đó (với Docker Desktop là máy ảo Linux của nó) cũng chứa volume của controller và là nơi gắn <code>secrets/</code>. Người đó còn tráo hoặc sửa được ảnh của lượt khác trong daemon, và có đường đọc <code>DOCKER_CONFIG</code> của lượt khác trong vùng làm việc dùng chung. Phòng: máy build riêng, dùng một lần, tách khỏi controller và máy deploy; không cho nhánh hoặc PR không tin cậy dùng daemon đó. (Chưa thử khai thác trong bài.)
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đẩy một nhánh</span><span class="lz-d">Jenkinsfile ghi label 'docker'.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ra lệnh cho dind</span><span class="lz-d">Daemon privileged làm theo.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ra máy chủ Docker</span><span class="lz-d">Controller, secrets/, ảnh của lượt khác.</span></div>
</div></li>
<li><strong>Ảnh lên registry trước khi quét.</strong> <code>scan</code> đỏ chỉ chặn deploy; bí mật trong ảnh đã phát tán (Bước 5: quét trước khi đẩy, hoặc xoay bí mật và xoá ảnh).</li>
<li><strong>Controller là kho chìa khoá.</strong> CVE-2024-23897 (cảnh báo 24/01/2024) cho phép đọc tệp tuỳ ý trên controller qua CLI. Theo dõi cảnh báo, nâng cấp, đừng mở Jenkins ra Internet khi không cần.</li>
</ul>
<p>Phần cô lập build không tin cậy đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>

<h3>Với cuongthai.com thì sao?</h3>
<div class="note-ct"><p>cuongthai.com chạy một VPS, build ảnh ở máy nhà, deploy bằng một script chạy tay, bí mật nằm trong tệp <code>.env</code> trên VPS. "Người duyệt" chính là người gõ lệnh. Dựng Jenkins cho một người, một máy là thêm một máy chủ phải vá, sao lưu và giữ bí mật. <strong>Chưa đáng.</strong> Ý đáng mang về ngay: chốt SHA từ đầu, smoke test sau deploy (dự án đã có) và diễn tập dựng lại từ tệp. Đáng dùng bộ như bài này khi nhiều người cùng phát hành, cần tách ai được deploy, hoặc khách hàng yêu cầu Jenkins tự host.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Repo cấu hình controller, repo thư viện và Jenkinsfile đều qua review. Sửa trên giao diện bị coi là tạm.</li>
<li>Nâng cấp thử trên controller dựng từ cùng tệp, rồi mới áp lên bản thật.</li>
<li>Người đăng nhập qua SSO/LDAP và duyệt theo nhóm, không dùng tài khoản <code>lan</code> kiểu lab (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>).</li>
<li>Agent production tách mạng, tách máy với agent chạy PR.</li>
<li>Intern thường được giao: thêm một mục soát, ghim plugin, viết runbook cho phần làm tay, tìm vì sao một lượt đỏ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Máy Jenkins hỏng ổ đĩa, em làm gì?"</strong> Trả lời mẫu: dựng controller từ ảnh ghim, <code>plugins.txt</code> và JCasC; nạp lại bí mật; khôi phục lịch sử từ bản sao lưu. Đào sâu: "Vì sao JCasC không đủ?" Vì nó không giữ lịch sử build và phần làm tay. Lỗi hay gặp: "có JCasC thì khỏi sao lưu".</p>
<p><strong>2. (Intern/Fresher) "Credential đã được che trong log, sao còn lo?"</strong> Trả lời mẫu: che chỉ thay chuỗi khớp trong log; bí mật còn ở đối số lệnh, tệp tạm, env của bước khác. Đào sâu: "Vì sao <code>--password-stdin</code> chưa đủ?" <code>-x</code> vẫn in lệnh <code>printf</code>. Lỗi hay gặp: chỉ nhắc tới dấu <code>****</code>.</p>
<p><strong>3. (1–2 năm) "Thiết kế bước duyệt deploy trong Jenkins."</strong> Trả lời mẫu: job deploy riêng đọc từ <code>main</code>, credential trong folder, <code>input</code> không giữ agent, kiểm SHA, <code>milestone</code> và <code>lock</code>, lưu phiếu. Đào sâu: "Vì sao <code>when { branch 'main' }</code> không bảo vệ khoá?" Người sửa nhánh sửa được cả điều kiện. Lỗi hay gặp: coi <code>input</code> là phân quyền.</p>
<p><strong>4. (3+ năm) "Bộ này còn đường nào để một dev chiếm production?"</strong> Trả lời mẫu: trước hết là đường nhãn <code>docker</code> tới daemon <code>dind</code> đang <code>privileged</code> (chiếm máy chủ Docker, ở lab là chiếm luôn controller); rồi đường nhãn agent deploy, đường đẩy đè ảnh, quyền quản trị, quyền đẩy tag thư viện; nói biện pháp và cái giá. Đào sâu: "Vì sao không tách hai controller?" Được cô lập mạnh hơn, trả bằng gấp đôi việc vận hành. Lỗi hay gặp: khẳng định hệ thống đã an toàn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép các tệp trong bài vào <code>jgc-lab/capstone</code> đúng đường dẫn, hai chương trình vào <code>jgc-lab/kiem</code>.</li>
<li>Chạy <code>node kiem/01-kiem-truoc.mjs capstone</code>, phải ra <code>=&gt; sạch</code>.</li>
<li>Đổi <code>labelString: "deploy"</code> trong <code>jenkins.yaml</code> thành <code>"prod"</code>, đoán mục nào đỏ rồi chạy lại. Sửa về như cũ.</li>
<li>Chạy <code>node kiem/02-chim-moi.mjs capstone</code>. Xoá dòng <code>set +x</code> trong <code>labflowRegistry.groovy</code>, chạy lại, rồi trả dòng đó về.</li>
<li>Nếu máy có Docker: làm bước 8 và ghi thời gian từ lúc xoá tới lúc đăng nhập được.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 sạch; bước 3 báo hỏng ở mục label với chữ <code>deploy</code>; bước 4 dòng C đổi từ <code>(không đâu cả)</code> thành <code>log</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">acceptance (nghiệm thu)</span><span class="v">Kiểm từng điều đã hứa bằng cách thử thật.</span></div>
<div class="kv"><span class="k">JCasC (cấu hình bằng mã)</span><span class="v">Khai cấu hình Jenkins trong YAML.</span></div>
<div class="kv"><span class="k">EXCLUSIVE (chỉ nhận đúng nhãn)</span><span class="v">Agent không nhận việc không ghi nhãn khớp nó.</span></div>
<div class="kv"><span class="k">closure (khối lệnh truyền vào)</span><span class="v">Đoạn { … } mà bước thư viện chạy giúp bạn.</span></div>
<div class="kv"><span class="k">canary (chim mồi)</span><span class="v">Bí mật giả đưa vào để xem nó rò ra đâu.</span></div>
<div class="kv"><span class="k">runbook (sổ tay thao tác)</span><span class="v">Các bước làm tay, viết đủ để người khác làm theo.</span></div>
<div class="kv"><span class="k">DOCKER_CONFIG (thư mục cấu hình Docker)</span><span class="v">Nơi docker login cất thông tin đăng nhập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dự án đạt khi từng tiêu chuẩn có cách bật thử, không phải khi build xanh một lần.</li>
<li>Controller dựng từ ảnh ghim, danh sách plugin và JCasC; phần không khai bằng mã phải nằm trong runbook.</li>
<li>Hai agent, hai khoá: build và deploy không đứng chung máy, nhưng nhãn không phải là quyền.</li>
<li>Gom đăng nhập vào một bước thư viện để <code>set +x</code>, stdin và dọn dẹp chỉ phải đúng một chỗ.</li>
<li>Soát chéo bắt tên gọi sai trước khi Jenkins bắt; chim mồi bắt bí mật rò trước khi khách bắt.</li>
<li>Luôn ghi rõ chỗ còn hở khi bàn giao.</li>
</ul>

<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Plugin Configuration as Code</span><span class="lc-sub">Cách chỉ đường tới tệp YAML và đưa bí mật vào lúc khởi động.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Shared Libraries</span><span class="lc-sub">Bước tuỳ chỉnh nhận closure, ghim phiên bản, thư viện tin cậy và không tin cậy.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pipeline Syntax</span><span class="lc-sub">matrix, when, input, post và options dùng trong hai Jenkinsfile.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem sự cố 31/01/2017</span><span class="lc-sub">Vì sao phải diễn tập phục hồi, không chỉ tin là có sao lưu.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — GitLab CI: DAG pipeline, registry, protected environments, review apps|||12.2 — GitLab CI: pipeline DAG, registry, environment có bảo vệ, review app",
      slug: "jgc-12-2-gitlab",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép template dùng chung, pipeline DAG, review app, staging tự động và production bấm tay cho LabFlow, rồi diễn tập smoke test, quay lui và khoá theo vai ngay trên máy.",
      content: `${SL('jgc-12-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Capstone, the GitLab CI half</span>
<h2>A pipeline is ready for handover when its new owner can point to which gate blocks what, which key opens which environment, and where a bad release goes back to</h2>
<p class="lead">This lesson assembles the pieces from chapters 6–9 into one complete set for LabFlow on GitLab CI: a shared template, a DAG pipeline, images in the registry, a review app per merge request, automatic staging, click-to-deploy production, a smoke test and automatic rollback. You finish with a project folder to submit and a deployment rehearsal you can run on your own machine.</p>

<p>The situation: week four of your internship, the lead says "the Japanese client runs self-hosted GitLab. Merging into main must update staging by itself. Production needs a person to click. Every merge request (MR, a request to merge a branch) needs a link the client can open. A failed deploy must not take the site down". "I think it works" is not an answer. You have to point at each gate.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Safe deployment</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">12.1 — Reusable workflows</a>: a deploy needs an environment, one run at a time, a smoke test (a quick check of the main paths after deploying), a rollback (returning to the previous version), and shared parts pinned to a version. This lesson keeps those requirements and does only the GitLab side, assembled into one product.</p></div>
<p>You need: the <code>jgc-lab</code> folder (js-yaml installed), the <code>labflow</code> project and a runner (the machine that picks up and runs jobs) tagged <code>jgc-lab</code> (plus one tagged <code>jgc-docker</code> for image builds, see Step 1) from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; the <code>b93</code> folder from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">lesson 9.3</a>; Node 22 or newer, bash, curl and <code>shellcheck</code> (a shell script checker). On Windows, work inside WSL (Linux running in Windows).</p>

<h3>The brief: eight acceptance criteria</h3>
<p><strong>Acceptance</strong> means checking that the product does what was promised. These are also the eight jobs of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">lesson 12.1</a> seen through GitLab. Every row must have a switch you can flip to test it.</p>
<table>
<thead><tr><th>#</th><th>Criterion</th><th>In Jenkins (12.1)</th><th>In GitLab (here)</th><th>How to test it</th></tr></thead>
<tbody>
<tr><td>1</td><td>Shared parts are versioned</td><td>Shared library pinned to a tag</td><td><code>include</code> pinned to a SHA</td><td>Change it to <code>main</code>, the checker must complain</td></tr>
<tr><td>2</td><td>Tests on Node 22 and 24</td><td><code>matrix</code></td><td><code>parallel:matrix</code></td><td>The pipeline has two <code>test</code> jobs</td></tr>
<tr><td>3</td><td>Image tagged by commit, scanned <em>before</em> push</td><td>Two stages</td><td>One <code>build-image</code> job</td><td>Plant a fake token; no new image may reach the registry</td></tr>
<tr><td>4</td><td>Staging updates after merge</td><td>Calls a deploy job</td><td><code>deploy-staging</code></td><td>Merge an MR and click nothing</td></tr>
<tr><td>5</td><td>Production needs a click</td><td><code>input</code></td><td><code>when: manual</code>, plus protected environment</td><td>The pipeline stops as <code>blocked</code></td></tr>
<tr><td>6</td><td>Smoke test asks for the right version; failure rolls back, job red</td><td><code>ci/deploy.sh</code></td><td><code>ci/deploy.sh</code></td><td>Release a version with a missing route</td></tr>
<tr><td>7</td><td>One preview per MR, cleaned up automatically</td><td>Not required</td><td>Review app</td><td>Merge the MR and delete the branch, the preview disappears</td></tr>
<tr><td>8</td><td>One environment's key cannot open another</td><td>Separate agent and folder</td><td>Scoped variables + forced command on the server</td><td>Call production with the review key</td></tr>
</tbody>
</table>

<h3>The analogy and the picture: who stands where</h3>
<p>Think of a hotel. The <strong>template</strong> (shared configuration) is the chain's procedure manual. The <strong>DAG</strong> (directed acyclic graph: which job waits for which) is the "finish A before B" board. A <strong>review app</strong> (a preview of one MR) is a show room set up for a visitor. The three deploy keys are three key cards: the show room card does not open the safe.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git: 2 projects</span><span class="lz-v"><code>ci-templates</code> (the shared manual) and <code>labflow</code> (code, <code>.gitlab-ci.yml</code>, <code>ci/</code>).</span></div>
<div class="lz-layer"><span class="lz-k">GitLab</span><span class="lz-v">Merges configuration, creates pipelines, holds CI/CD variables, the environment (deployment target) records and the container registry (image store).</span></div>
<div class="lz-layer"><span class="lz-k">Runners</span><span class="lz-v">Pull jobs and run them. The image build uses a Docker runner you registered yourself with the tag <code>jgc-docker</code> (privileged, so dind works); the rest use your <code>jgc-lab</code> runner. Both belong to the same GitLab server.</span></div>
<div class="lz-layer"><span class="lz-k">Server</span><span class="lz-v">Each SSH key is forced to run <code>nhan-lenh.sh</code> with exactly one role: review, staging or production.</span></div>
</div>

<h3>The project files</h3>
<p>From <code>jgc-lab</code>, create the folders and bring what you already wrote:</p>
<pre><code class="language-bash">mkdir -p capstone-gitlab/ci-templates capstone-gitlab/app/ci capstone-gitlab/app/src
mkdir -p capstone-gitlab/app/test capstone-gitlab/may-chu capstone-gitlab/tap
cp b93/ci/test.sh b93/ci/scan.sh capstone-gitlab/app/ci/
cp b93/src/dat-phong.mjs capstone-gitlab/app/src/
cp b93/test/dat-phong.test.mjs capstone-gitlab/app/test/
cd capstone-gitlab</code></pre>
<table>
<thead><tr><th>Path</th><th>Its job</th><th>Origin</th></tr></thead>
<tbody>
<tr><td><code>ci-templates/labflow-mau.yml</code></td><td>Shared hidden jobs (pushed to its own project)</td><td>new, following <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">7.3</a></td></tr>
<tr><td><code>app/.gitlab-ci.yml</code></td><td>The LabFlow pipeline</td><td>upgraded from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">9.3</a></td></tr>
<tr><td><code>app/Dockerfile</code>, <code>app/src/server.mjs</code></td><td><code>/health</code> now reports the version</td><td>changed</td></tr>
<tr><td><code>app/ci/deploy.sh</code>, <code>smoke.sh</code></td><td>Deploy, check, roll back</td><td>changed for three environments</td></tr>
<tr><td><code>app/ci/thu-anh.sh</code></td><td>Boot the image before pushing it</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">8.1</a></td></tr>
<tr><td><code>may-chu/nhan-lenh.sh</code></td><td>The only door a CI key goes through (<em>may-chu</em> = server)</td><td>extends the idea of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">8.3</a></td></tr>
<tr><td><code>tap/</code>, <code>0*.mjs</code></td><td>Local rehearsal and checks (<em>tap</em> = practice)</td><td>new</td></tr>
</tbody>
</table>
<p>Three short files. <code>app/Dockerfile</code> bakes the SHA (commit identifier) into the image through <code>APP_VERSION</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
COPY src ./src
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION HOST=0.0.0.0
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]</code></pre>
<p><code>app/src/server.mjs</code> — <code>/health</code> also returns the running version:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { trungLich } from './dat-phong.mjs';

const lich = [{ phong: 'A1', tu: 7, den: 9 }];
const version = process.env.APP_VERSION ?? 'dev';

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const tra = (ma, than) =&gt; {
    res.writeHead(ma, { 'content-type': 'application/json' });
    res.end(JSON.stringify(than));
  };
  if (url.pathname === '/health') return tra(200, { ok: true, version });
  if (url.pathname === '/api/phong') return tra(200, lich);
  if (url.pathname === '/api/trung') {
    const moi = {
      phong: url.searchParams.get('phong'),
      tu: Number(url.searchParams.get('tu')),
      den: Number(url.searchParams.get('den')),
    };
    return tra(200, { trung: lich.some((l) =&gt; trungLich(l, moi)) });
  }
  return tra(404, { loi: 'khong co route' });
});

// Listens on this machine only by default; set HOST=0.0.0.0 inside a container
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
process.on('SIGTERM', () =&gt; server.close());</code></pre>
<p><code>app/ci/thu-anh.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Boot the freshly built image BEFORE pushing. Usage: sh thu-anh.sh &lt;image-name&gt;
set -eu
anh="&#36;{1:?dung: sh thu-anh.sh &lt;ten-anh&gt;}"
ten="thu-$$"
docker run -d --name "$ten" "$anh" &gt;/dev/null
trap 'docker rm -f "$ten" &gt;/dev/null 2&gt;&amp;1 || true' EXIT
lan=0
until docker exec "$ten" node -e "fetch('http://127.0.0.1:3000/health').then((r)=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"; do
  lan=$((lan + 1))
  if [ "$lan" -ge 10 ]; then
    docker logs "$ten"
    echo "ANH HONG: /health khong tra 200"
    exit 1
  fi
  sleep 1
done
echo "ANH OK"</code></pre>

<h3>Step 1: a shared template that holds only hidden jobs</h3>
<p>A <strong>hidden job</strong> has a name starting with a dot: it never runs and exists only to be borrowed with <code>extends</code> (configuration inheritance). This set's convention: the template holds <em>only</em> hidden jobs. Every job that actually runs is therefore named in the application repository, so a newcomer sees them all in one file.</p>
<pre><code class="language-yaml"># Project ci-templates. Hidden jobs ONLY: including this file adds no job by itself.
.chi-mr:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"

.chi-main:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

.node-test:
  stage: test
  image: node:$NODE-bookworm
  script:
    - ./ci/test.sh
    - ./ci/smoke.sh

.docker:
  tags: [jgc-docker]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin

.ssh:
  image: node:22-bookworm
  before_script:
    - |
      test -f "$SSH_PRIVATE_KEY" || { echo "thieu SSH_PRIVATE_KEY (bien kieu File, dung scope)"; exit 1; }
      chmod 400 "$SSH_PRIVATE_KEY"</code></pre>
<p><strong>Which GitLab, which runner.</strong> The client runs <em>self-hosted</em> GitLab, so nothing here may depend on GitLab.com. A tag such as <code>saas-linux-small-amd64</code> exists only on GitLab.com's own runners; on a self-hosted server a job with that tag would wait forever for a runner that does not exist. So <code>.docker</code> asks for the tag <code>jgc-docker</code>: a Docker-executor runner <strong>you</strong> register on a dedicated machine with <code>privileged = true</code> (the setup from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>; why dind needs it is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>). The registry is the same: images go to the <em>server's own</em> registry, whose address is <code>$CI_REGISTRY</code> (the job reads it automatically) and whose project path is <code>$CI_REGISTRY_IMAGE</code>; it is not <code>registry.gitlab.com</code>. If you practise on GitLab.com instead, change only this one tag to a <code>saas-linux-…</code> tag; everything else stays.</p>
<p>(Not run in this lesson: the authoring machine has no GitLab Runner. The file is read with js-yaml and its commands are checked with <code>shellcheck</code> in Trial 4.)</p>
<p>Push this file to the <code>ci-templates</code> project, get the SHA with <code>git rev-parse HEAD</code> and put it in <code>ref</code>. The 40 zeros below are only a placeholder. Keep the SHA <strong>in quotes</strong>: without them the YAML reader on the authoring machine turns 40 zeros into the number <code>0</code> (this really happened while writing the lesson's checker).</p>
<div class="callout warn"><p>A template is <strong>not a barrier</strong>. A job or section with the same name in the application repository is merged over the template (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>). The real barriers sit where the CI file cannot change them: protected branches, Protected variables, protected environments, and the forced command on the server.</p></div>

<h3>Step 2: the LabFlow .gitlab-ci.yml</h3>
<p>Replace <code>nhom-cua-ban</code> ("your group") with your group or user name.</p>
<pre><code class="language-yaml"># LabFlow on GitLab CI, acceptance version (lesson 12.2)
include:
  - project: nhom-cua-ban/ci-templates
    ref: "0000000000000000000000000000000000000000" # replace with a real SHA
    file: /labflow-mau.yml

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      variables:
        IMAGE_REPO: $CI_REGISTRY_IMAGE/review
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      variables:
        IMAGE_REPO: $CI_REGISTRY_IMAGE

stages: [test, build, review, staging, production]

default:
  tags: [jgc-lab]

test:
  extends: .node-test
  needs: []
  parallel:
    matrix:
      - NODE: ["22", "24"]

lint:
  stage: test
  image: node:22-bookworm
  needs: []
  script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq shellcheck
    - shellcheck ci/*.sh

build-image:
  extends: .docker
  stage: build
  needs: [test]
  script:
    - docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE_REPO:$CI_COMMIT_SHA" .
    - sh ci/thu-anh.sh "$IMAGE_REPO:$CI_COMMIT_SHA"
    - mkdir -p "$CI_PROJECT_DIR/.tmp-quet"
    - TMPDIR="$CI_PROJECT_DIR/.tmp-quet" ./ci/scan.sh "$IMAGE_REPO:$CI_COMMIT_SHA"
    - docker push "$IMAGE_REPO:$CI_COMMIT_SHA"

deploy-review:
  extends: [.ssh, .chi-mr]
  stage: review
  needs: [build-image]
  script:
    - ./ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  artifacts:
    reports:
      dotenv: deploy.env
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $REVIEW_URL
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG

stop-review:
  extends: .ssh
  stage: review
  needs: []
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - &gt;-
      ssh -i "$SSH_PRIVATE_KEY" -o BatchMode=yes -o StrictHostKeyChecking=yes
      -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" "deploy@$DEPLOY_HOST" "stop $CI_ENVIRONMENT_SLUG"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG

deploy-staging:
  extends: [.ssh, .chi-main]
  stage: staging
  needs: [build-image, lint]
  script:
    - ./ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: $APP_URL
  resource_group: staging

deploy-production:
  extends: .ssh
  stage: production
  needs: [deploy-staging]
  rules:
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - ./ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  manual_confirmation: "Deploy len PRODUCTION?"</code></pre>
<p>(Not run in this lesson — it needs GitLab. It has not been through CI Lint, the syntax checker in the Pipeline editor; check it there before pushing.) Six places to read slowly:</p>
<ul>
<li><code>workflow:rules</code> allows only two kinds of pipeline: MR and push to the default branch. Each sets a different <code>IMAGE_REPO</code>: MR images live under <code>/review</code>, apart from images heading to production.</li>
<li><code>needs: []</code> means the job waits for nobody and starts immediately.</li>
<li><code>resource_group</code>: only one job of the group runs at a time, even across pipelines, so two deploys cannot interleave (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>). <code>manual_confirmation</code> asks one more question before running.</li>
<li><code>build-image</code> goes <strong>build → boot → scan → push</strong>. If one command fails, <code>docker push</code> never runs. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">Lesson 12.1</a> showed why pushing first and scanning later is too late.</li>
<li><code>deploy-review</code> reads the preview address from <code>deploy.env</code> (a <em>dotenv</em> file: one <code>NAME=value</code> per line), because the server picks the port at run time.</li>
<li><code>stop-review</code> sets <code>GIT_STRATEGY: none</code> (fetch no code), so it cannot call scripts from the repository: the <code>ssh</code> command is written directly in YAML.</li>
</ul>
<p>Three reasons to boot and scan before pushing: once an image is in the registry, anyone with read access can pull it; a green build does not mean the image runs (on 18/08/2026 cuongthai.com built from the wrong Dockerfile, every step was green and the API returned 502 for about seven minutes); and review apps may be shown to people outside the team.</p>

<h3>Reading the DAG: two kinds of pipeline</h3>
<p><code>needs</code> starts a job as soon as the jobs it needs are done, without waiting for the whole stage. The mechanism was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>; here we read this project's own graph.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">MR · immediately</span><span class="lz-t">test ×2, lint</span><span class="lz-d">Wait for nobody. The stop-review button is already there.</span></div>
<div class="lz-step"><span class="lz-k">after test</span><span class="lz-t">build-image</span><span class="lz-d">Build, boot, scan, push into <code>/review</code>.</span></div>
<div class="lz-step"><span class="lz-k">after build-image</span><span class="lz-t">deploy-review</span><span class="lz-d">Does not wait for lint: reviewers can still look while shell style issues remain.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">test ×2, lint</span><span class="lz-d">In parallel.</span></div>
<div class="lz-step"><span class="lz-k">after test</span><span class="lz-t">build-image</span><span class="lz-d">Image tagged with main's SHA.</span></div>
<div class="lz-step"><span class="lz-k">build-image + lint</span><span class="lz-t">deploy-staging</span><span class="lz-d">Runs by itself.</span></div>
<div class="lz-step"><span class="lz-k">a person clicks ▶</span><span class="lz-t">deploy-production</span><span class="lz-d">Same image, same SHA. Nothing is rebuilt.</span></div>
</div>

<h3>Trial 1: merge the template and see who waits for whom</h3>
<p>Save <code>doc-ci.mjs</code> (reads the two YAML files, merges them, applies <code>rules</code>). It is a small simulation that understands only what this file set uses:</p>
<pre><code class="language-javascript">// Read .gitlab-ci.yml + the template and merge. A small SIMULATION, not GitLab's code.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const doc = (p) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/&#36;{p}&#96;, 'utf8'));
const laMap = (v) =&gt; v?.constructor === Object;
// maps merge deeply; for arrays and strings the later one REPLACES the earlier
const gop = (a, b) =&gt; (laMap(a) &amp;&amp; laMap(b)
  ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map((k) =&gt; [k, k in a &amp;&amp; k in b ? gop(a[k], b[k]) : (k in b ? b[k] : a[k])]))
  : b);
const moExtends = (ch, ten) =&gt; {
  const { extends: cha = [], ...rieng } = ch[ten];
  return gop([cha].flat().reduce((t, c) =&gt; gop(t, moExtends(ch, c)), {}), rieng);
};
const TOAN_CUC = ['include', 'workflow', 'stages', 'default', 'variables'];

export function ghep(app = doc('app/.gitlab-ci.yml'), mau = doc('ci-templates/labflow-mau.yml')) {
  const ch = gop(mau, app);
  const jobs = {};
  for (const ten of Object.keys(ch)) {
    if (TOAN_CUC.includes(ten) || ten.startsWith('.')) continue;
    jobs[ten] = { ...ch.default, ...moExtends(ch, ten) };
  }
  return { stages: ch.stages, workflow: ch.workflow, jobs };
}

export const PIPELINE = {
  'merge request': { CI_PIPELINE_SOURCE: 'merge_request_event' },
  'push main': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main', CI_DEFAULT_BRANCH: 'main' },
  'push nhánh khác': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'sua-loi', CI_DEFAULT_BRANCH: 'main' },
};
//  $BIEN == $BIEN, nối bằng &amp;&amp;|understands only: $VAR == "text" | $VAR == $VAR, joined with &amp;&amp;| $BIEN == $BIEN, nối bằng &amp;&amp;
const dung = (bieuThuc, bien) =&gt; bieuThuc.split('&amp;&amp;').every((ve) =&gt; {
  const [t, p] = ve.split('==').map((x) =&gt; x.trim()
    .replace(/^"(.*)"$/, '=$1').replace(/^&#92;$(&#92;w+)$/, (_, k) =&gt; &#96;=&#36;{bien[k] ?? ''}&#96;));
  return t === p;
});
export const luatKhop = (rules, bien) =&gt; rules.find((r) =&gt; !r.if || dung(r.if, bien));

export function jobTrong(cauHinh, bien) {
  if (!luatKhop(cauHinh.workflow.rules, bien)) return null;
  const co = {};
  for (const [ten, j] of Object.entries(cauHinh.jobs)) {
    if (!j.rules) { co[ten] = j; continue; }
    const r = luatKhop(j.rules, bien);
    if (r &amp;&amp; r.when !== 'never') co[ten] = { ...j, when: r.when ?? j.when };
  }
  return co;
}
// names of the jobs this job waits for, directly or transitively
export function toTien(jobs, stages, ten, thay = new Set()) {
  const j = jobs[ten];
  const cha = j.needs
    ? j.needs.map((n) =&gt; n.job ?? n)
    : Object.keys(jobs).filter((k) =&gt; stages.indexOf(jobs[k].stage) &lt; stages.indexOf(j.stage));
  for (const c of cha) {
    if (!jobs[c]) throw new Error(&#96;&#36;{ten} needs &#36;{c}, nhưng &#36;{c} không có trong pipeline&#96;);
    if (!thay.has(c)) { thay.add(c); toTien(jobs, stages, c, thay); }
  }
  return thay;
}</code></pre>
<p><code>01-ghep.mjs</code>:</p>
<pre><code class="language-javascript">// Merge template + .gitlab-ci.yml, then ask: which jobs does each pipeline kind have, who waits for whom?
import { doc, ghep, jobTrong, toTien, PIPELINE } from './doc-ci.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/');
console.log('khoá cấp cao của app :', Object.keys(doc('app/.gitlab-ci.yml')).join(', '));
console.log('khoá cấp cao của mẫu :', Object.keys(doc('ci-templates/labflow-mau.yml')).join(', '));

const ch = ghep();
for (const [ten, bien] of Object.entries(PIPELINE)) {
  const jobs = jobTrong(ch, bien);
  console.log(&#96;&#92;n== &#36;{ten} ==&#96;);
  if (!jobs) { console.log('  (workflow:rules không khớp: không tạo pipeline)'); continue; }
  for (const [n, j] of Object.entries(jobs)) {
    toTien(jobs, ch.stages, n); // throws if needs points at an absent job
    const cho = j.needs.length ? j.needs.join(', ') : 'chạy ngay';
    const tay = j.when === 'manual' ? '  [bấm tay]' : '';
    console.log(&#96;  &#36;{n.padEnd(18)} &lt;- &#36;{cho}&#36;{tay}&#96;);
  }
}</code></pre>
<p><code>node 01-ghep.mjs</code> (really run on the authoring machine: macOS arm64, Node 26.8.1; the GitLab part is simulated. The programs print Vietnamese; the arrow lists what each job waits for, and the bracketed tag marks a manual job):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/
khoá cấp cao của app : include, workflow, stages, default, test, lint, build-image, deploy-review, stop-review, deploy-staging, deploy-production
khoá cấp cao của mẫu : .chi-mr, .chi-main, .node-test, .docker, .ssh

== merge request ==
  test               &lt;- chạy ngay
  lint               &lt;- chạy ngay
  build-image        &lt;- test
  deploy-review      &lt;- build-image
  stop-review        &lt;- chạy ngay  [bấm tay]

== push main ==
  test               &lt;- chạy ngay
  lint               &lt;- chạy ngay
  build-image        &lt;- test
  deploy-staging     &lt;- build-image, lint
  deploy-production  &lt;- deploy-staging  [bấm tay]

== push nhánh khác ==
  (workflow:rules không khớp: không tạo pipeline)</div>
<p>Check three things: the MR has no staging or production job; main has no review job; pushing a branch with no MR creates no pipeline.</p>

<h3>Trial 2: the gate matrix</h3>
<p><code>needs</code> makes things faster, but it is also the <em>list of gates</em>: a job outside the waiting chain blocks nothing when it fails. Instead of reading by eye, ask the machine: "if job X fails, which environment can still be deployed?"</p>
<pre><code class="language-javascript">// "Gate matrix": if the job in the left column FAILS, which environment is blocked?
import { ghep, jobTrong, toTien, PIPELINE } from './doc-ci.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc needs theo docs.gitlab.com/ci/yaml/needs/');
function bang(tieuDe, sua) {
  const ch = ghep();
  sua?.(ch.jobs);
  const jobs = jobTrong(ch, PIPELINE['push main']);
  console.log(&#96;&#92;n== &#36;{tieuDe} ==&#96;);
  console.log(&#96;&#36;{'job hỏng'.padEnd(16)}&#36;{'staging'.padEnd(12)}production&#96;);
  for (const hong of ['test', 'lint', 'build-image', 'deploy-staging']) {
    const o = (dich) =&gt; (dich === hong ? '-'
      : toTien(jobs, ch.stages, dich).has(hong) ? 'chặn' : 'VẪN CHẠY');
    console.log(&#96;&#36;{hong.padEnd(16)}&#36;{o('deploy-staging').padEnd(12)}&#36;{o('deploy-production')}&#96;);
  }
}
bang('bản trong bài');
bang('sửa vội 1: deploy-staging bỏ lint khỏi needs',
  (j) =&gt; { j['deploy-staging'].needs = ['build-image']; });
bang('sửa vội 2: production needs build-image "cho đỡ chờ"',
  (j) =&gt; { j['deploy-production'].needs = ['build-image']; });</code></pre>
<p>Rows are the failed job; each cell says whether that environment is blocked (<code>chặn</code>) or still runs (<code>VẪN CHẠY</code>):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc needs theo docs.gitlab.com/ci/yaml/needs/

== bản trong bài ==
job hỏng        staging     production
test            chặn        chặn
lint            chặn        chặn
build-image     chặn        chặn
deploy-staging  -           chặn

== sửa vội 1: deploy-staging bỏ lint khỏi needs ==
job hỏng        staging     production
test            chặn        chặn
lint            VẪN CHẠY    VẪN CHẠY
build-image     chặn        chặn
deploy-staging  -           chặn

== sửa vội 2: production needs build-image "cho đỡ chờ" ==
job hỏng        staging     production
test            chặn        chặn
lint            chặn        VẪN CHẠY
build-image     chặn        chặn
deploy-staging  -           VẪN CHẠY</div>
<p>Both "quick fixes" are valid YAML and the pipeline still runs. The second is the worst: staging can be red because its smoke test failed, and production's ▶ button still works. Rerun this table every time someone edits <code>needs</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "add needs so production is faster".</strong> <code>needs: [build-image]</code> on the production job removes the staging barrier: a version nobody tried goes straight to the client. Avoid it: production <code>needs</code> exactly the job of the environment just before it, and the gate table goes into the merge request review.</p></div>

<h3>Step 3: three environments, three keys</h3>
<p>A review job runs code written by whoever opened the MR. That person can edit both the scripts and the CI file, so they can <strong>read every variable the MR pipeline receives</strong>. Protected variables (given only to protected branches and tags) do not reach ordinary branches, so the review key cannot be Protected. It therefore has to be the weakest key.</p>
<p>In Settings → CI/CD → Variables, create <em>the same variable name three times</em> with different <strong>environment scopes</strong>:</p>
<table>
<thead><tr><th>Variable</th><th>Type</th><th>Scope</th><th>Protected</th></tr></thead>
<tbody>
<tr><td><code>SSH_PRIVATE_KEY</code> (review key)</td><td>File</td><td><code>review/*</code></td><td>No</td></tr>
<tr><td><code>SSH_PRIVATE_KEY</code> (staging key)</td><td>File</td><td><code>staging</code></td><td>Yes</td></tr>
<tr><td><code>SSH_PRIVATE_KEY</code> (production key)</td><td>File</td><td><code>production</code></td><td>Yes</td></tr>
<tr><td><code>SSH_KNOWN_HOSTS</code>, <code>DEPLOY_HOST</code></td><td>File / Variable</td><td>per environment</td><td>same as the key in that row</td></tr>
<tr><td><code>APP_URL</code></td><td>Variable</td><td><code>staging</code>, <code>production</code></td><td>Yes</td></tr>
</tbody>
</table>
<p>Scope alone is not enough: whoever can edit the CI file on a branch can declare <code>environment: production</code>. It is the Protected flag that keeps the production key on protected branches (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>). The last layer is outside GitLab: in the server's <code>authorized_keys</code>, each public key is forced to run one command.</p>
<pre><code class="language-text">command="/opt/labflow/nhan-lenh.sh review",restrict     ssh-ed25519 (review public key)
command="/opt/labflow/nhan-lenh.sh staging",restrict    ssh-ed25519 (staging public key)
command="/opt/labflow/nhan-lenh.sh production",restrict ssh-ed25519 (production public key)</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab: scope</div><div class="lz-nsub">A job gets the key of its own environment.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab: Protected</div><div class="lz-nsub">Staging and production keys never leave protected branches.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Server: command= per role</div><div class="lz-nsub">A leaked key can still only do its own role's work.</div></div></div>
</div>
<p><code>may-chu/nhan-lenh.sh</code> — this script is the server's whole "API":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# sshd forces each CI key to run this file with the key's ROLE: review | staging | production
set -euo pipefail
vai="&#36;{1:?thieu vai}"
goc="&#36;{LABFLOW_DIR:-/opt/labflow}"
tu_choi() { echo "tu choi ($vai): $1" &gt;&amp;2; exit 2; }
doc() { cat "$goc/$1" 2&gt;/dev/null || echo "$2"; }

read -r viec ten sha thua &lt;&lt;&lt;"&#36;{SSH_ORIGINAL_COMMAND:-}"
[[ -z "$thua" ]] || tu_choi "thua doi so"
case "$vai" in
  review) [[ "$ten" =~ ^review-[a-z0-9-]{1,40}$ ]] || tu_choi "chi duoc dung review-*" ;;
  staging | production) [[ "$ten" == "$vai" ]] || tu_choi "chi duoc dung $vai" ;;
  *) tu_choi "vai khong ro" ;;
esac
hop="labflow-$ten"
mkdir -p "$goc/state"

if [[ "$viec" == stop &amp;&amp; "$vai" == review &amp;&amp; -z "$sha" ]]; then
  docker rm -f "$hop" &gt;/dev/null 2&gt;&amp;1 || true
  rm -f "$goc/state/$ten"
  echo "stopped=$ten"
  exit 0
fi
[[ "$viec" == deploy &amp;&amp; "$sha" =~ ^[0-9a-f]{40}$ ]] || tu_choi "chi nhan: deploy &lt;ten&gt; &lt;sha 40&gt;"

# one run per environment, the lock lives on the server (macOS has no flock: use mkdir)
if command -v flock &gt;/dev/null 2&gt;&amp;1; then
  exec 9&gt;"$goc/state/$ten.lock"
  flock -n 9 || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
else
  mkdir "$goc/state/$ten.lockd" 2&gt;/dev/null || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
  trap 'rmdir "$goc/state/$ten.lockd"' EXIT
fi

repo="$(cat "$goc/registry-repo")"
bind="$(doc bind 127.0.0.1)"
case "$vai" in
  production) cong="$(doc port-production 3000)" ;;
  staging) cong="$(doc port-staging 3001)" ;;
  review) cong="" repo="$repo/review" ;; # empty: Docker picks the port
esac
echo "previous=$(doc "state/$ten" none)"

docker pull "$repo:$sha" &gt;/dev/null # pull first, only then remove the old one
docker rm -f "$hop" &gt;/dev/null 2&gt;&amp;1 || true
chay=(run -d --name "$hop" --restart unless-stopped
  --memory 256m --cap-drop ALL --security-opt no-new-privileges
  -p "$bind:$cong:3000")
[[ -f "$goc/env/$vai" ]] &amp;&amp; chay+=(--env-file "$goc/env/$vai")
docker "&#36;{chay[@]}" "$repo:$sha" &gt;/dev/null
echo "$sha" &gt; "$goc/state/$ten"

dia_chi="$(docker port "$hop" 3000/tcp | head -n 1)"
echo "url=http://$(doc review-host 127.0.0.1):&#36;{dia_chi##*:}"</code></pre>
<p>It never runs the received string as code (<code>eval</code>): it splits it into words, matches each against a pattern, and refuses anything else. <code>--cap-drop ALL</code>, <code>no-new-privileges</code> and <code>--memory</code> reduce the container's privileges and cap its RAM. They do not make a shared machine safe: review apps run images built from unreviewed code, so <strong>put review on a different machine from production</strong>. An account that can call Docker is close to having full control of the machine.</p>

<h3>Step 4: the smoke test asks for the right version, then rollback</h3>
<p>A smoke test that only asks "do I get 200" stays green even when the old version is still running. <code>smoke.sh</code> asks two questions: does <code>/health</code> report <em>exactly the SHA just deployed</em>, and are the core routes (API paths) alive. cuongthai.com added a 404 gate after 02/07/2026, when production ran a half-built version with a missing route.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/smoke.sh [BASE_URL] [expected SHA]. With no URL it starts the app and stops it.
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
muon="&#36;{2:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
fi

# 1) wait for the app to answer, with the RIGHT VERSION
lan=0
while :; do
  than="$(curl -s --max-time 3 "$base/health" || true)"
  if [ -z "$muon" ]; then mau='"ok":true'; else mau="&#92;"version&#92;":&#92;"$muon&#92;""; fi
  case "$than" in *"$mau"*) break ;; esac
  lan=$((lan + 1))
  if [ "$lan" -ge "&#36;{SMOKE_TRIES:-15}" ]; then
    echo "SMOKE HONG: /health khong bao dung ban"
    exit 1
  fi
  sleep "&#36;{SMOKE_WAIT:-2}"
done

# 2) call the core routes
hong=0
for duong in /health /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done
if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG: route cot loi"
  exit 1
fi
echo "SMOKE OK"</code></pre>
<p><code>deploy.sh</code> takes the previous version <em>as reported by the server</em>, not guessed from Git:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/deploy.sh &lt;staging | production | review-...&gt; &lt;40-char sha&gt;
# Needs: SSH_PRIVATE_KEY, SSH_KNOWN_HOSTS (File variables), DEPLOY_HOST; APP_URL for staging/production
set -euo pipefail
ten="&#36;{1:?thieu moi truong}"
sha="&#36;{2:?thieu sha}"
: "&#36;{SSH_PRIVATE_KEY:?}" "&#36;{SSH_KNOWN_HOSTS:?}" "&#36;{DEPLOY_HOST:?}"
day="$(dirname "$0")"

may_chu() {
  ssh -i "$SSH_PRIVATE_KEY" -o BatchMode=yes -o StrictHostKeyChecking=yes &#92;
    -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" "deploy@$DEPLOY_HOST" "$1"
}
lay() { printf '%s&#92;n' "$2" | sed -n "s/^$1=//p"; }
# review: the server returns the address; staging/production: use APP_URL
dia_chi() { if [[ "$ten" == review-* ]]; then lay url "$1"; else echo "&#36;{APP_URL:?}"; fi; }

ma=0
tra_loi="$(may_chu "deploy $ten $sha")" || ma=$?
echo "$tra_loi"
truoc="$(lay previous "$tra_loi")"

if [ "$ma" -eq 0 ]; then
  url="$(dia_chi "$tra_loi")"
  if "$day/smoke.sh" "$url" "$sha"; then
    echo "REVIEW_URL=$url" &gt; deploy.env
    echo "DEPLOY OK: $ten"
    exit 0
  fi
fi

if [[ "$truoc" =~ ^[0-9a-f]{40}$ ]]; then
  echo "HONG: quay lui $ten ve &#36;{truoc:0:8}"
  if lui="$(may_chu "deploy $ten $truoc")" &amp;&amp; "$day/smoke.sh" "$(dia_chi "$lui")" "$truoc"; then
    echo "DA QUAY LUI (job van DO)"
  else
    echo "QUAY LUI CUNG HONG: goi nguoi truc"
  fi
else
  echo "HONG: khong co ban truoc de quay lui"
fi
exit 1</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">deploy the new SHA</span><span class="lz-d">The server returns <code>previous=</code> and <code>url=</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">smoke the right version</span><span class="lz-d">Green: the job is green, done.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">redeploy previous</span><span class="lz-d">Then smoke the old version again.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">job stays red</span><span class="lz-d">The site is back, but the release failed and someone must know.</span></div>
</div>

<h3>Trial 3: rehearse the deployment on your machine</h3>
<p>You can practise without a VPS (rented virtual server). <code>tap/ssh</code> and <code>tap/docker</code> are <strong>fakes</strong>: the fake ssh authenticates nothing, it just calls <code>nhan-lenh.sh</code> with the role written in the "key" file; the fake docker treats an "image" as a code folder and a "container" as a Node process. The three real scripts (<code>deploy.sh</code>, <code>smoke.sh</code>, <code>nhan-lenh.sh</code>) run unchanged and make real HTTP calls on 127.0.0.1.</p>
<pre><code class="language-bash">#!/bin/sh
# FAKE ssh: the "key" file only holds a ROLE name. Does the job of command="..." in authorized_keys.
khoa=""
while [ "$#" -gt 1 ]; do
  case "$1" in
    -i) khoa=$2; shift 2 ;;
    -o) shift 2 ;;
    *) shift ;;
  esac
done
SSH_ORIGINAL_COMMAND="$1" exec bash "$GIA_MAY_CHU" "$(cat "$khoa")"</code></pre>
<pre><code class="language-javascript">#!/usr/bin/env node
// FAKE docker for rehearsal: an "image" is a code folder in a fake registry, a "container" is a node process.
// getBuiltinModule works whether the folder is CommonJS or ES module
const fs = process.getBuiltinModule('node:fs');
const { spawn } = process.getBuiltinModule('node:child_process');
const { pathToFileURL } = process.getBuiltinModule('node:url');
const [lenh, ...a] = process.argv.slice(2);
const so = (ten) =&gt; &#96;&#36;{process.env.GIA_HOP}/&#36;{ten}.json&#96;;
const anh = (t) =&gt; &#96;&#36;{process.env.GIA_KHO}/&#36;{t.replace(':', '/')}/server.mjs&#96;;
const nghi = (ms) =&gt; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const song = (pid) =&gt; { try { process.kill(pid, 0); return true; } catch { return false; } };

if (lenh === 'pull') {
  if (!fs.existsSync(anh(a[0]))) { console.error('khong co anh trong kho'); process.exit(1); }
} else if (lenh === 'rm') {
  const f = so(a.at(-1));
  if (!fs.existsSync(f)) process.exit(1);
  const { pid } = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (song(pid)) process.kill(pid, 'SIGKILL'); // Docker's rm -f also kills outright
  while (song(pid)) nghi(50);
  fs.rmSync(f);
} else if (lenh === 'run') {
  const ten = a[a.indexOf('--name') + 1];
  const dang = fs.readdirSync(process.env.GIA_HOP).map((f) =&gt; JSON.parse(fs.readFileSync(&#96;&#36;{process.env.GIA_HOP}/&#36;{f}&#96;, 'utf8')).cong);
  let cong = Number(a[a.indexOf('-p') + 1].split(':')[1]);
  if (!cong) for (cong = 20440; dang.includes(cong); cong++);
  const hinh = a.at(-1);
  // exit by itself after 15 seconds so no process is left behind
  const ma = &#96;setTimeout(() =&gt; process.exit(0), 15000); import(&#36;{JSON.stringify(pathToFileURL(anh(hinh)).href)})&#96;;
  const con = spawn(process.execPath, ['-e', ma], {
    detached: true, stdio: 'ignore',
    env: { ...process.env, PORT: String(cong), HOST: '127.0.0.1', APP_VERSION: hinh.split(':').pop() },
  });
  con.unref();
  fs.writeFileSync(so(ten), JSON.stringify({ pid: con.pid, cong }));
} else if (lenh === 'port') {
  console.log(&#96;127.0.0.1:&#36;{JSON.parse(fs.readFileSync(so(a[0]), 'utf8')).cong}&#96;);
}</code></pre>
<pre><code class="language-javascript">// Local deploy rehearsal: FAKE ssh and docker in tap/, while deploy.sh, smoke.sh, nhan-lenh.sh are REAL.
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';

const D = import.meta.dirname;
const tam = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/lf-&#96;);
const sha = (t) =&gt; crypto.createHash('sha1').update(t).digest('hex');
const [A, B, C] = ['ban-A', 'ban-B', 'ban-C'].map(sha);
const repo = 'registry.example/nhom/labflow';

// fake "server" and "image registry"
for (const d of ['may/state', 'hop', 'khoa', 'viec']) fs.mkdirSync(&#96;&#36;{tam}/&#36;{d}&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/may/registry-repo&#96;, repo);
fs.writeFileSync(&#96;&#36;{tam}/may/port-production&#96;, '20401');
fs.writeFileSync(&#96;&#36;{tam}/may/port-staging&#96;, '20402');
for (const v of ['review', 'staging', 'production']) fs.writeFileSync(&#96;&#36;{tam}/khoa/&#36;{v}&#96;, v);
function day(duong, s, sua = (x) =&gt; x) {
  const d = &#96;&#36;{tam}/kho/&#36;{duong}/&#36;{s}&#96;;
  fs.cpSync(&#96;&#36;{D}/app/src&#96;, d, { recursive: true });
  fs.writeFileSync(&#96;&#36;{d}/server.mjs&#96;, sua(fs.readFileSync(&#96;&#36;{d}/server.mjs&#96;, 'utf8')));
}
day(repo, A);
day(repo, B, (x) =&gt; x.replace("'/api/phong'", "'/api/phong-cu'")); // version B loses one route
day(&#96;&#36;{repo}/review&#96;, C);

const moiTruong = (vai) =&gt; ({
  ...process.env,
  PATH: &#96;&#36;{D}/tap:&#36;{process.env.PATH}&#96;,
  GIA_MAY_CHU: &#96;&#36;{D}/may-chu/nhan-lenh.sh&#96;, GIA_KHO: &#96;&#36;{tam}/kho&#96;, GIA_HOP: &#96;&#36;{tam}/hop&#96;,
  LABFLOW_DIR: &#96;&#36;{tam}/may&#96;, SSH_PRIVATE_KEY: &#96;&#36;{tam}/khoa/&#36;{vai}&#96;, SSH_KNOWN_HOSTS: '/dev/null',
  DEPLOY_HOST: 'may-tap', SMOKE_TRIES: '10', SMOKE_WAIT: '0.2',
  APP_URL: &#96;http://127.0.0.1:&#36;{vai === 'production' ? 20401 : 20402}&#96;,
});
const gon = (s) =&gt; s.replace(/[0-9a-f]{40}/g, (m) =&gt; &#96;&#36;{m.slice(0, 8)}…&#96;).trimEnd();
function chay(tieuDe, lenh, doiSo, vai) {
  const r = spawnSync(lenh, doiSo, { cwd: &#96;&#36;{tam}/viec&#96;, env: moiTruong(vai), encoding: 'utf8', timeout: 15000 });
  console.log(&#96;&#92;n== &#36;{tieuDe} ==&#96;);
  console.log(gon(r.stdout + r.stderr));
  console.log(&#96;-&gt; mã thoát &#36;{r.status}&#96;);
}
const deploy = (td, ten, s, vai = ten) =&gt; chay(td, &#96;&#36;{D}/app/ci/deploy.sh&#96;, [ten, s], vai);
const goiThang = (td, lenh, vai) =&gt; chay(td, &#96;&#36;{D}/tap/ssh&#96;, ['-i', &#96;&#36;{tam}/khoa/&#36;{vai}&#96;, 'deploy@may-tap', lenh], vai);
const dangChay = async (cong) =&gt; {
  try { return gon((await (await fetch(&#96;http://127.0.0.1:&#36;{cong}/health&#96;)).json()).version); }
  catch { return 'không ai nghe'; }
};

console.log(&#96;A=&#36;{A.slice(0, 8)} (tốt)  B=&#36;{B.slice(0, 8)} (mất route)  C=&#36;{C.slice(0, 8)} (nhánh MR)&#96;);
try {
  deploy('staging nhận A', 'staging', A);
  deploy('production nhận A (người bấm ▶)', 'production', A);
  deploy('production nhận B', 'production', B);
  console.log(&#96;production đang chạy: &#36;{await dangChay(20401)}&#96;);

  deploy('review app cho MR', 'review-dat-lich-x1', C, 'review');
  console.log(fs.readFileSync(&#96;&#36;{tam}/viec/deploy.env&#96;, 'utf8').trim());
  goiThang('job stop-review', 'stop review-dat-lich-x1', 'review');
  console.log(&#96;cổng review sau khi stop: &#36;{await dangChay(20440)}&#96;);

  goiThang('khoá review bị lộ, thử đụng production', &#96;deploy production &#36;{B}&#96;, 'review');
  goiThang('khoá staging thử đụng production', &#96;deploy production &#36;{B}&#96;, 'staging');
  goiThang('chèn thêm lệnh', 'deploy production latest; id', 'production');
  console.log(&#96;&#92;nproduction vẫn chạy: &#36;{await dangChay(20401)}&#96;);
} finally {
  for (const f of fs.readdirSync(&#96;&#36;{tam}/hop&#96;)) {
    try { execFileSync(&#96;&#36;{D}/tap/docker&#96;, ['rm', '-f', f.replace('.json', '')], { env: moiTruong('review') }); } catch {}
  }
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">chmod +x tap/ssh tap/docker app/ci/*.sh may-chu/nhan-lenh.sh
node 03-dien-tap.mjs</code></pre>
<p>Real output from the authoring machine (ssh and docker are fakes; the machine has no <code>flock</code> so the script takes the <code>mkdir</code> branch; SHAs are cut to 8 characters). In the output, <code>tu choi</code> means refused and <code>quay lui</code> means rolling back; the number after each arrow is the exit code:</p>
<div class="out">A=1ccba934 (tốt)  B=7e9d5c7c (mất route)  C=e9a74873 (nhánh MR)

== staging nhận A ==
previous=none
url=http://127.0.0.1:20402
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK: staging
-&gt; mã thoát 0

== production nhận A (người bấm ▶) ==
previous=none
url=http://127.0.0.1:20401
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK: production
-&gt; mã thoát 0

== production nhận B ==
previous=1ccba934…
url=http://127.0.0.1:20401
200 /health
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG: route cot loi
HONG: quay lui production ve 1ccba934
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DA QUAY LUI (job van DO)
-&gt; mã thoát 1
production đang chạy: 1ccba934…

== review app cho MR ==
previous=none
url=http://127.0.0.1:20440
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK: review-dat-lich-x1
-&gt; mã thoát 0
REVIEW_URL=http://127.0.0.1:20440

== job stop-review ==
stopped=review-dat-lich-x1
-&gt; mã thoát 0
cổng review sau khi stop: không ai nghe

== khoá review bị lộ, thử đụng production ==
tu choi (review): chi duoc dung review-*
-&gt; mã thoát 2

== khoá staging thử đụng production ==
tu choi (staging): chi duoc dung staging
-&gt; mã thoát 2

== chèn thêm lệnh ==
tu choi (production): thua doi so
-&gt; mã thoát 2

production vẫn chạy: 1ccba934…</div>
<p>Read the "production nhận B" part: <code>/api/phong</code> returns 404, the script brings A back, the smoke test is green again, yet the exit code is 1. The last three parts: a key with the wrong role and an appended command are refused before anything runs.</p>

<h3>Review apps: born, used, then they must die</h3>
<p><code>CI_ENVIRONMENT_SLUG</code> is the environment name cleaned and shortened by GitLab, usable in a container name; for <code>review/…</code> it starts with <code>review-</code>, which is the pattern the server accepts. The string <code>review-dat-lich-x1</code> in the rehearsal is a name I made up.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open MR / push again</div><div class="lz-nsub">deploy-review creates or replaces the preview; the link shows on the MR.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Merge or delete the branch</div><div class="lz-nsub">GitLab runs stop-review.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Forgotten</div><div class="lz-nsub"><code>auto_stop_in: 2 days</code> cleans up; GitLab sweeps periodically, so it can be late.</div></div></div>
</div>
<p>On a real server create two files: <code>bind</code> (the address to open the port on) and <code>review-host</code> (the host name written into the link). Both default to 127.0.0.1, reachable only from the server itself. The smoke test runs <em>inside the job on the runner</em>, so with the defaults <code>deploy-review</code> on real GitLab turns red because it cannot reach the app. Set both to an internal network or VPN (virtual private network) IP that the runner and your teammates can reach. Do not expose it to the internet: ports published by Docker can bypass firewalls such as <code>ufw</code>.</p>

<h3>The second kind of rollback: the button, and what it cannot save</h3>
<p>Automatic rollback only catches what the smoke test can see. For a business bug found an hour later, use Operate → Environments → production → <strong>Rollback environment</strong>: GitLab creates a new job that reruns the deploy script at the old commit (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</p>
<table>
<thead><tr><th>If…</th><th>Then</th><th>Prevent it by</th></tr></thead>
<tbody>
<tr><td>The old SHA's image was cleaned up</td><td><code>docker pull</code> fails so the running version is not removed (the script pulls first); <code>deploy.sh</code> then recreates that same version once</td><td>The cleanup policy (automatic tag deletion) keeping what you may roll back to</td></tr>
<tr><td>A migration (database schema change) is not backward compatible</td><td>Old code runs on new tables and may fail</td><td>Changing schema in two steps, see <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a></td></tr>
<tr><td>The rollback job to A also fails smoke</td><td><code>deploy.sh</code> will "roll back" to B, the broken one</td><td>Whoever clicks reads the log to the last line</td></tr>
<tr><td>Both old and new fail</td><td>It prints <code>QUAY LUI CUNG HONG</code> (rollback failed too)</td><td>A runbook (incident handbook) naming the person on duty</td></tr>
</tbody>
</table>
<p><code>previous</code> is the <em>last deployed</em> version, not the "last good" one. That is a real limit of this set; to be stricter, have the server record "good" only after a green smoke test.</p>

<h3>Trial 4: check before you push</h3>
<p>Valid syntax is not the same as what the team intends. <code>04-soat.mjs</code> writes the team's rules as code and also tries deliberately wrong versions, to prove the checker can really complain:</p>
<pre><code class="language-javascript">// Check the files before pushing: the TEAM's rules (not GitLab syntax rules) + real shellcheck.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { doc, ghep, jobTrong, toTien, PIPELINE } from './doc-ci.mjs';

const D = import.meta.dirname;
function soat(app, mau) {
  const loi = [];
  const ch = ghep(structuredClone(app), mau);
  const J = ch.jobs;
  for (const i of app.include) if (!/^[0-9a-f]{40}$/.test(i.ref ?? '')) loi.push('include không ghim SHA 40 ký tự');
  for (const k of Object.keys(app)) if (k in mau) loi.push(&#96;app khai đè mục của mẫu: &#36;{k}&#96;);
  const p = J['deploy-production'];
  if (!p.rules?.every((r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false)) loi.push('production thiếu cổng bấm tay chặn pipeline');
  if (jobTrong(ch, PIPELINE['merge request'])['deploy-production']) loi.push('production có mặt trong merge request');
  const main = jobTrong(ch, PIPELINE['push main']);
  const truoc = toTien(main, ch.stages, 'deploy-production');
  for (const c of ['test', 'lint', 'build-image', 'deploy-staging']) if (!truoc.has(c)) loi.push(&#96;production không chờ &#36;{c}&#96;);
  for (const [n, j] of Object.entries(J)) {
    if (j.environment &amp;&amp; !j.resource_group) loi.push(&#96;&#36;{n} thiếu resource_group&#96;);
    if (/:latest$|^[^:$]+$/.test(j.image ?? '')) loi.push(&#96;&#36;{n} dùng ảnh không ghim: &#36;{j.image}&#96;);
  }
  const e = J['deploy-review'].environment;
  const s = J[e.on_stop];
  if (!e.auto_stop_in) loi.push('review không có auto_stop_in');
  if (s?.environment.action !== 'stop' || s?.environment.name !== e.name) loi.push('job stop không khớp review');
  return loi;
}

const app = doc('app/.gitlab-ci.yml');
const mau = doc('ci-templates/labflow-mau.yml');
const in_ = (td, loi) =&gt; console.log(&#96;&#36;{td.padEnd(36)} &#36;{loi.length ? loi.join(' | ') : 'đạt'}&#96;);
console.log('== luật của đội ==');
in_('bộ trong bài', soat(app, mau));
const thu = (td, sua) =&gt; { const a = structuredClone(app); sua(a); in_(td, soat(a, mau)); };
thu('đổi ref thành main', (a) =&gt; { a.include[0].ref = 'main'; });
thu('xoá rules của production', (a) =&gt; { delete a['deploy-production'].rules; a['deploy-production'].extends = ['.ssh', '.chi-main']; });
thu('khai lại .chi-main trong app', (a) =&gt; { a['.chi-main'] = { rules: [{ when: 'always' }] }; });
thu('quên auto_stop_in', (a) =&gt; { delete a['deploy-review'].environment.auto_stop_in; });

console.log('&#92;n== shellcheck ==');
const tep = ['app/ci/deploy.sh', 'app/ci/smoke.sh', 'app/ci/scan.sh', 'app/ci/test.sh', 'app/ci/thu-anh.sh', 'may-chu/nhan-lenh.sh', 'tap/ssh'];
for (const t of tep) console.log(&#96;&#36;{t.padEnd(24)} mã &#36;{spawnSync('shellcheck', [&#96;&#36;{D}/&#36;{t}&#96;]).status}&#96;);
const lenh = Object.values(ghep().jobs).flatMap((j) =&gt; [...(j.before_script ?? []), ...(j.script ?? [])]);
const r = spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154', '-'], { input: lenh.join('&#92;n') + '&#92;n' });
console.log(&#96;&#36;{&#96;lệnh trong YAML (&#36;{lenh.length} mục)&#96;.padEnd(24)} mã &#36;{r.status}&#96;);

console.log('&#92;n== test + smoke tại máy ==');
for (const t of ['test.sh', 'smoke.sh']) {
  const k = spawnSync(&#96;&#36;{D}/app/ci/&#36;{t}&#96;, [], { encoding: 'utf8', timeout: 15000, env: { ...process.env, PORT: '20405', SMOKE_WAIT: '0.3' } });
  console.log((k.stdout + k.stderr).trimEnd());
  console.log(&#96;-&gt; &#36;{t}: mã &#36;{k.status}&#96;);
}</code></pre>
<p>The first block is the team rules (<code>đạt</code> = passes); the numbers further down are exit codes:</p>
<div class="out">== luật của đội ==
bộ trong bài                         đạt
đổi ref thành main                   include không ghim SHA 40 ký tự
xoá rules của production             production thiếu cổng bấm tay chặn pipeline
khai lại .chi-main trong app         app khai đè mục của mẫu: .chi-main
quên auto_stop_in                    review không có auto_stop_in

== shellcheck ==
app/ci/deploy.sh         mã 0
app/ci/smoke.sh          mã 0
app/ci/scan.sh           mã 0
app/ci/test.sh           mã 0
app/ci/thu-anh.sh        mã 0
may-chu/nhan-lenh.sh     mã 0
tap/ssh                  mã 0
lệnh trong YAML (19 mục) mã 0

== test + smoke tại máy ==
== test LabFlow @ local ==
..
== xong ==
-&gt; test.sh: mã 0
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
-&gt; smoke.sh: mã 0</div>
<p>This does not replace CI Lint, and it checks only the rules you wrote. It knows nothing about project settings: which branches are protected, which variables are Protected, who may click.</p>

<h3>Putting it on real GitLab</h3>
<p>Prepare the server (a Linux machine with Docker that the runner can reach over SSH). Replace <code>gitlab.khach.example</code> and <code>registry.khach.example</code> ("the client's" host names) with your own GitLab and registry addresses; the value in <code>registry-repo</code> must equal <code>$CI_REGISTRY_IMAGE</code> of the project, shown on its Deploy → Container Registry page:</p>
<pre><code class="language-bash">sudo mkdir -p /opt/labflow/state
sudo cp may-chu/nhan-lenh.sh /opt/labflow/ && sudo chmod 755 /opt/labflow/nhan-lenh.sh
echo 'registry.khach.example/nhom-cua-ban/labflow' | sudo tee /opt/labflow/registry-repo
sudo useradd -m -G docker deploy
sudo chown deploy /opt/labflow/state
ssh-keygen -t ed25519 -N '' -f khoa-review -C ci-review   <span class="tok-comment"># repeat for staging, production</span></code></pre>
<p><code>APP_URL</code> must be an address the job can reach. The staging and production containers open ports 3001 and 3000 on 127.0.0.1 only, so you normally put <a href="/courses/nginx">nginx</a> in front, forwarding two domain names to those ports. Then: paste the three <code>command=</code> lines into <code>~deploy/.ssh/authorized_keys</code>; on the server, log in to the registry as <code>deploy</code> with a deploy token (a login for deployment) that has only <code>read_registry</code>; create the variables from the table in Step 3; delete the private key files from your machine after pasting them into GitLab. Then push the code:</p>
<pre><code class="language-bash">cd app
git init -b main && git add . && git commit -m "ci: ban nghiem thu GitLab"
git remote add origin git@gitlab.khach.example:nhom-cua-ban/labflow.git   <span class="tok-comment"># if the project already has code, copy the files into a clone</span>
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and may not use Docker) — on your machine you should see:</strong> the main pipeline has two <code>test</code> jobs, <code>lint</code>, <code>build-image</code> and <code>deploy-staging</code> turning green on their own, then stops as <code>blocked</code> with production's ▶ button. Opening an MR shows a review link on the MR page; merging it (with delete branch selected) marks the review environment stopped and the <code>labflow-review-…</code> container vanishes from <code>docker ps</code>. <strong>Done when:</strong> all eight rows of the acceptance table have a screenshot or job link as evidence.</p></div>
<p><strong>Free and Premium tiers.</strong> On every tier, running a manual job requires permission to merge into that branch, so protecting <code>main</code> is mandatory. A <em>protected environment</em> (a separate list of who may deploy) and deployment approvals are Premium and Ultimate features; if you have them, set one on <code>production</code> in Settings → CI/CD → Protected environments. On Free, write this gap down in the handover document.</p>

<h3>The attacker's view: where this set is still open</h3>
<ul>
<li><strong>A malicious MR holds the review key.</strong> Its author can create or stop other people's previews and run any image on the review machine. Limit the damage: a separate review machine, no real data, no view of the production network.</li>
<li><strong>The job token (a temporary credential GitLab gives each job) can write to the registry.</strong> Someone who edits the CI file can overwrite an image tag. Consider protected container tags and deploying by digest (a hash of the image content), see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>.</li>
<li><strong>The template gets changed.</strong> It runs with your variables. Pin a SHA and protect the <code>ci-templates</code> branch. A related lesson from GitHub: the <code>tj-actions/changed-files</code> action was injected with code that leaked secrets into CI logs (03/2025, CVE-2025-30066).</li>
<li><strong>Things downloaded from the internet.</strong> The <code>lint</code> job installs a package with <code>apt-get</code>; stricter teams prebuild an image with the tools. Codecov (2021) showed that a tampered script downloaded in CI can send environment variables away.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<div class="note-ct"><p>cuongthai.com builds images on a home machine, pushes them to a registry, then runs one script so the VPS pulls and swaps; secrets live in <code>.env</code> on the VPS. Worth adopting now: a smoke test that asks for the right version, and fixing the SHA at the start (on 23/09/2026 the script once pushed whatever <code>HEAD</code> was at push time instead of the deployed commit). Three environments with three keys are unnecessary while one person deploys. Review apps on the same 6 GB VPS that serves users are a bad idea. They become worth building when a second person sends MRs or a client needs previews.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Templates live in their own project with an owner, released as protected tags; each application upgrades through an MR.</li>
<li><code>.gitlab-ci.yml</code> is reviewed like code. Changing <code>needs</code> or <code>rules</code> of a deploy job often needs an extra approver (for example through CODEOWNERS, a file declaring who owns what).</li>
<li>Runners for production jobs are separate from runners that execute MR code (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>).</li>
<li>A first-week intern typically gets: "why does my review app not stop", "the MR pipeline has no deploy-review job", "add a route to the smoke test", "read the log and tell me which version runs on staging".</li>
</ul>
<p>Debug in this order: is the job there (<code>rules</code>) → did it get its variables (scope, Protected) → which runner took it (<code>tags</code>) → what did the server answer (the <code>tu choi</code> line, <code>previous=</code>) → which smoke question failed.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) How do you write automatic staging and manual production?</strong> Model answer: both exist only on the default branch; production adds <code>when: manual</code> and <code>allow_failure: false</code> inside <code>rules</code>, and <code>needs</code> the staging job. Follow-up: "why <code>allow_failure: false</code>?" (so the pipeline stays <code>blocked</code> instead of reporting success before deploying; writing it spares readers from remembering the default). Common mistake: treating <code>when: manual</code> as access control.</p>
<p><strong>2. (Intern/fresher) What should a smoke test check?</strong> Model answer: that the right version is running, then a few core paths; short, writing no real data. Follow-up: "why is a 200 from <code>/health</code> not enough?" (the old version returns 200 too; routes can go missing). Common mistake: rerunning all unit tests and calling it a smoke test.</p>
<p><strong>3. (1–2 years) A deploy failed: how do you roll back, and when can you not?</strong> Model answer: the SHA-tagged image is still in the registry, redeploy the previous one and smoke it again; the job stays red. Not possible when a migration broke compatibility, the image was cleaned up, or data was already written wrongly. Follow-up: "where does 'previous' come from?" (from server state, not <code>HEAD~1</code>). Common mistake: "just git revert".</p>
<p><strong>4. (3+ years) Design review apps so a malicious MR cannot reach production.</strong> Model answer: separate scoped keys, a Protected production key, forced commands per role, a separate review machine and network, fake data, auto stop. Follow-up: "why is scope not enough?" (whoever edits the CI file can declare the environment name). Common mistake: only saying "mark it masked" (hiding it in logs does not stop code from sending the secret elsewhere).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>capstone-gitlab</code> and run <code>node 01-ghep.mjs</code> and <code>node 02-cua.mjs</code>.</li>
<li>In <code>app/.gitlab-ci.yml</code>, change <code>needs</code> of <code>deploy-production</code> to <code>[build-image]</code>. Rerun 02 and 04 and read what complains. Change it back.</li>
<li>Run <code>node 03-dien-tap.mjs</code>. Then edit the line that creates version B so that B loses only <code>/api/trung</code> instead of <code>/api/phong</code>, and run it again.</li>
<li>In <code>smoke.sh</code>, temporarily drop the version comparison (make <code>mau</code> always <code>"ok":true</code>) and write one sentence: when is this version green yet wrong? Change it back.</li>
<li>Write a ten-line <code>RUNBOOK.md</code>: where to see the running version, which button rolls back, who is on duty.</li>
</ol><p><strong>Done when:</strong> after step 2, <code>04-soat.mjs</code> prints <code>production không chờ lint | production không chờ deploy-staging</code> (production does not wait for…) on the "bộ trong bài" line; after step 3, the "production nhận B" part has a <code>404 /api/trung…</code> line, shows <code>DA QUAY LUI</code> and exit code 1.</p></div>
<p>Next: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-3-nghiem-thu">lesson 12.3</a> will break it on purpose, measure and write the handover documents.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Template / include</span><span class="v">Configuration kept elsewhere, pulled in and merged before the pipeline is created.</span></div>
<div class="kv"><span class="k">DAG (directed acyclic graph)</span><span class="v">The "which job waits for which" network drawn by <code>needs</code>.</span></div>
<div class="kv"><span class="k">Review app</span><span class="v">A temporary environment for one branch, with a stop job and an expiry.</span></div>
<div class="kv"><span class="k">Environment scope</span><span class="v">A variable given only to jobs of a matching environment.</span></div>
<div class="kv"><span class="k">Protected environment</span><span class="v">A separate list of who may deploy; Premium tier and above.</span></div>
<div class="kv"><span class="k">Forced command</span><span class="v"><code>command=</code> in <code>authorized_keys</code>: this key can only run that command.</span></div>
<div class="kv"><span class="k">Smoke test</span><span class="v">A few cheap questions that tell whether the new version is alive and is the right one.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The template holds only hidden jobs and is pinned by SHA; it is for sharing, not a barrier.</li>
<li>Read <code>needs</code> as the list of gates: a job outside the waiting chain blocks nothing.</li>
<li>Build, boot, scan and only then push; staging is automatic, production is that same image waiting for a click.</li>
<li>One key per environment: scope and Protected in GitLab, a forced command per role on the server.</li>
<li>The smoke test asks for the exact SHA; on failure roll back to what the server reports, and keep the job red.</li>
<li>A review app needs a way to die: a stop job, an expiry, and a machine holding nothing valuable.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">The exact meaning of include, extends, needs, rules, environment, resource_group, artifacts:reports.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments and deployments</span><span class="lc-sub">Dynamic environments, URLs from dotenv, stopping an environment, variable scopes.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">File type, Protected and Masked variables, and how they can still leak.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">Why shared parts must be pinned to something that cannot move.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Dự án cuối khoá phần GitLab CI</span>
<h2>Một pipeline đạt chuẩn bàn giao là pipeline mà người nhận chỉ ra được cửa nào chặn cái gì, khoá nào mở được môi trường nào, và hỏng thì quay về đâu</h2>
<p class="lead">Bài này ghép các mảnh của chương 6–9 thành một bộ hoàn chỉnh cho LabFlow trên GitLab CI: template dùng chung, pipeline DAG, ảnh trong registry, review app cho merge request, staging tự động, production bấm tay, smoke test và tự quay lui. Học xong bạn có một thư mục dự án để nộp và diễn tập được phần deploy ngay trên máy mình.</p>

<p>Tình huống: tuần thứ tư thực tập, trưởng nhóm nói "khách bên Nhật dùng GitLab tự host. Gộp vào main thì staging phải tự cập nhật. Production phải có người bấm. Mỗi merge request (MR — yêu cầu gộp nhánh) phải có link để khách bấm xem thử. Deploy hỏng thì đừng để web chết". Bạn không được trả lời "em nghĩ là chạy được". Bạn phải chỉ ra được từng cửa.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Deploy an toàn</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">12.1 — Workflow dùng lại</a>: deploy phải có môi trường, một lượt mỗi lúc, smoke test (thử nhanh các đường chính sau deploy), rollback (quay lui về bản trước) và phần dùng chung phải ghim phiên bản. Bài này giữ đúng các yêu cầu đó và chỉ làm phần của GitLab, ghép thành một sản phẩm.</p></div>
<p>Cần có sẵn: thư mục <code>jgc-lab</code> (đã cài js-yaml), project <code>labflow</code> và runner (máy nhận và chạy job) mang tag <code>jgc-lab</code> (cùng một runner mang tag <code>jgc-docker</code> để dựng ảnh, xem Bước 1) từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; thư mục <code>b93</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">bài 9.3</a>; Node 22 trở lên, bash, curl, <code>shellcheck</code> (công cụ soát script shell). Windows: làm trong WSL (Linux chạy trong Windows).</p>

<h3>Đề bài: tám tiêu chuẩn nghiệm thu</h3>
<p><strong>Nghiệm thu</strong> (acceptance) là kiểm xem sản phẩm có đạt điều đã hứa không. Đây cũng là tám việc của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">bài 12.1</a> nhìn bằng mắt GitLab. Mỗi dòng phải có một cách "bật công tắc" để thử.</p>
<table>
<thead><tr><th>#</th><th>Tiêu chuẩn</th><th>Bên Jenkins (bài 12.1)</th><th>Bên GitLab (bài này)</th><th>Cách bật thử</th></tr></thead>
<tbody>
<tr><td>1</td><td>Phần dùng chung có phiên bản</td><td>Shared library ghim tag</td><td><code>include</code> ghim SHA</td><td>Đổi thành <code>main</code>, bộ soát phải báo</td></tr>
<tr><td>2</td><td>Test trên Node 22 và 24</td><td><code>matrix</code></td><td><code>parallel:matrix</code></td><td>Pipeline có hai job <code>test</code></td></tr>
<tr><td>3</td><td>Ảnh tag theo commit, quét <em>trước</em> khi đẩy</td><td>Hai stage</td><td>Một job <code>build-image</code></td><td>Cài token giả, registry không được có ảnh mới</td></tr>
<tr><td>4</td><td>Staging tự động sau khi gộp</td><td>Gọi job deploy</td><td><code>deploy-staging</code></td><td>Gộp MR, không bấm gì</td></tr>
<tr><td>5</td><td>Production phải có người bấm</td><td><code>input</code></td><td><code>when: manual</code>, thêm protected environment</td><td>Pipeline dừng ở <code>blocked</code></td></tr>
<tr><td>6</td><td>Smoke test hỏi đúng bản; hỏng thì quay lui, job đỏ</td><td><code>ci/deploy.sh</code></td><td><code>ci/deploy.sh</code></td><td>Phát hành một bản mất route</td></tr>
<tr><td>7</td><td>Mỗi MR một bản chạy thử, tự dọn</td><td>Không yêu cầu</td><td>Review app</td><td>Gộp MR và xoá nhánh, bản thử biến mất</td></tr>
<tr><td>8</td><td>Khoá của môi trường này không mở được môi trường kia</td><td>Agent và folder riêng</td><td>Biến theo scope + lệnh ép trên máy chủ</td><td>Dùng khoá review gọi production</td></tr>
</tbody>
</table>

<h3>Liên tưởng và bức tranh: ai đứng ở đâu</h3>
<p>Hãy nghĩ tới một khách sạn. <strong>Template</strong> (mẫu cấu hình dùng chung) là sổ tay quy trình của cả chuỗi. <strong>DAG</strong> (đồ thị phụ thuộc một chiều: việc nào chờ việc nào) là bảng "xong A mới được làm B". <strong>Review app</strong> (bản chạy thử của một MR) là phòng mẫu dựng tạm cho khách xem. Ba khoá deploy là ba loại thẻ từ: thẻ phòng mẫu không mở được kho tiền.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git: 2 project</span><span class="lz-v"><code>ci-templates</code> (sổ tay chung) và <code>labflow</code> (mã, <code>.gitlab-ci.yml</code>, <code>ci/</code>).</span></div>
<div class="lz-layer"><span class="lz-k">GitLab</span><span class="lz-v">Ghép cấu hình, tạo pipeline, giữ biến CI/CD, sổ environment (môi trường triển khai) và container registry (kho ảnh).</span></div>
<div class="lz-layer"><span class="lz-k">Runner</span><span class="lz-v">Kéo job về chạy. Job dựng ảnh dùng runner Docker do bạn tự đăng ký với tag <code>jgc-docker</code> (privileged, để dind chạy được); các job khác dùng runner <code>jgc-lab</code>. Cả hai thuộc cùng máy chủ GitLab.</span></div>
<div class="lz-layer"><span class="lz-k">Máy chủ</span><span class="lz-v">Mỗi khoá SSH bị ép chạy <code>nhan-lenh.sh</code> với đúng một vai: review, staging hoặc production.</span></div>
</div>

<h3>Bộ tệp của dự án</h3>
<p>Đứng trong <code>jgc-lab</code>, tạo thư mục và mang theo những gì đã viết:</p>
<pre><code class="language-bash">mkdir -p capstone-gitlab/ci-templates capstone-gitlab/app/ci capstone-gitlab/app/src
mkdir -p capstone-gitlab/app/test capstone-gitlab/may-chu capstone-gitlab/tap
cp b93/ci/test.sh b93/ci/scan.sh capstone-gitlab/app/ci/
cp b93/src/dat-phong.mjs capstone-gitlab/app/src/
cp b93/test/dat-phong.test.mjs capstone-gitlab/app/test/
cd capstone-gitlab</code></pre>
<table>
<thead><tr><th>Đường dẫn</th><th>Việc của nó</th><th>Gốc</th></tr></thead>
<tbody>
<tr><td><code>ci-templates/labflow-mau.yml</code></td><td>Job ẩn dùng chung (đẩy lên project riêng)</td><td>mới, theo <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">7.3</a></td></tr>
<tr><td><code>app/.gitlab-ci.yml</code></td><td>Pipeline của LabFlow</td><td>nâng từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">9.3</a></td></tr>
<tr><td><code>app/Dockerfile</code>, <code>app/src/server.mjs</code></td><td><code>/health</code> báo thêm phiên bản</td><td>sửa</td></tr>
<tr><td><code>app/ci/deploy.sh</code>, <code>smoke.sh</code></td><td>Deploy, kiểm, quay lui</td><td>sửa cho ba môi trường</td></tr>
<tr><td><code>app/ci/thu-anh.sh</code></td><td>Bật thử ảnh trước khi đẩy</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">8.1</a></td></tr>
<tr><td><code>may-chu/nhan-lenh.sh</code></td><td>Cửa duy nhất mà khoá CI đi qua</td><td>mở rộng ý của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">8.3</a></td></tr>
<tr><td><code>tap/</code>, <code>0*.mjs</code></td><td>Diễn tập và soát tại máy</td><td>mới</td></tr>
</tbody>
</table>
<p>Ba tệp ngắn. <code>app/Dockerfile</code> nướng SHA (mã định danh commit) vào ảnh qua <code>APP_VERSION</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
COPY src ./src
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION HOST=0.0.0.0
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]</code></pre>
<p><code>app/src/server.mjs</code> — <code>/health</code> trả cả phiên bản đang chạy:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { trungLich } from './dat-phong.mjs';

const lich = [{ phong: 'A1', tu: 7, den: 9 }];
const version = process.env.APP_VERSION ?? 'dev';

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const tra = (ma, than) =&gt; {
    res.writeHead(ma, { 'content-type': 'application/json' });
    res.end(JSON.stringify(than));
  };
  if (url.pathname === '/health') return tra(200, { ok: true, version });
  if (url.pathname === '/api/phong') return tra(200, lich);
  if (url.pathname === '/api/trung') {
    const moi = {
      phong: url.searchParams.get('phong'),
      tu: Number(url.searchParams.get('tu')),
      den: Number(url.searchParams.get('den')),
    };
    return tra(200, { trung: lich.some((l) =&gt; trungLich(l, moi)) });
  }
  return tra(404, { loi: 'khong co route' });
});

// Mặc định chỉ nghe trên máy mình; trong container đặt HOST=0.0.0.0
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
process.on('SIGTERM', () =&gt; server.close());</code></pre>
<p><code>app/ci/thu-anh.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Bật thử ảnh vừa dựng TRƯỚC khi đẩy. Dùng: sh thu-anh.sh &lt;tên-ảnh&gt;
set -eu
anh="&#36;{1:?dung: sh thu-anh.sh &lt;ten-anh&gt;}"
ten="thu-$$"
docker run -d --name "$ten" "$anh" &gt;/dev/null
trap 'docker rm -f "$ten" &gt;/dev/null 2&gt;&amp;1 || true' EXIT
lan=0
until docker exec "$ten" node -e "fetch('http://127.0.0.1:3000/health').then((r)=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"; do
  lan=$((lan + 1))
  if [ "$lan" -ge 10 ]; then
    docker logs "$ten"
    echo "ANH HONG: /health khong tra 200"
    exit 1
  fi
  sleep 1
done
echo "ANH OK"</code></pre>

<h3>Bước 1: template dùng chung, chỉ chứa job ẩn</h3>
<p><strong>Job ẩn</strong> (hidden job) là job có tên bắt đầu bằng dấu chấm: không bao giờ chạy, chỉ để job khác mượn bằng <code>extends</code> (kế thừa cấu hình). Quy ước của bộ này: tệp mẫu <em>chỉ</em> có job ẩn. Nhờ vậy mọi job chạy thật đều hiện tên trong repo ứng dụng, người mới mở một tệp là thấy.</p>
<pre><code class="language-yaml"># Project ci-templates. CHỈ có job ẩn: include tệp này không tự thêm job nào.
.chi-mr:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"

.chi-main:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

.node-test:
  stage: test
  image: node:$NODE-bookworm
  script:
    - ./ci/test.sh
    - ./ci/smoke.sh

.docker:
  tags: [jgc-docker]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin

.ssh:
  image: node:22-bookworm
  before_script:
    - |
      test -f "$SSH_PRIVATE_KEY" || { echo "thieu SSH_PRIVATE_KEY (bien kieu File, dung scope)"; exit 1; }
      chmod 400 "$SSH_PRIVATE_KEY"</code></pre>
<p><strong>GitLab nào, runner nào.</strong> Khách dùng GitLab <em>tự host</em>, nên không được phụ thuộc gì vào GitLab.com. Tag như <code>saas-linux-small-amd64</code> chỉ có trên runner của chính GitLab.com; trên máy chủ tự host, job mang tag đó sẽ chờ mãi một runner không tồn tại. Vì vậy <code>.docker</code> xin tag <code>jgc-docker</code>: một runner executor Docker do <strong>bạn</strong> đăng ký trên một máy riêng với <code>privileged = true</code> (cách dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>; vì sao dind cần nó có ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>). Registry cũng vậy: ảnh đẩy vào registry <em>của chính máy chủ đó</em>, địa chỉ là <code>$CI_REGISTRY</code> (job tự đọc được), đường dẫn project là <code>$CI_REGISTRY_IMAGE</code>; không phải <code>registry.gitlab.com</code>. Nếu bạn tập trên GitLab.com thì chỉ đổi đúng một tag này sang tag <code>saas-linux-…</code>; mọi thứ khác giữ nguyên.</p>
<p>(Không chạy trong bài: máy soạn không có GitLab Runner. Tệp được đọc bằng js-yaml, lệnh được soát bằng <code>shellcheck</code> ở Chạy thử 4.)</p>
<p>Đẩy tệp này lên project <code>ci-templates</code>, lấy SHA bằng <code>git rev-parse HEAD</code> và điền vào <code>ref</code>. Chuỗi 40 số 0 trong tệp dưới chỉ là chỗ giữ. Hãy để SHA <strong>trong dấu nháy</strong>: bỏ nháy thì 40 số 0 bị bộ đọc YAML trên máy soạn hiểu thành số <code>0</code> (lỗi này đã xảy ra thật lúc viết bộ soát của bài).</p>
<div class="callout warn"><p>Template <strong>không phải hàng rào</strong>. Job hoặc mục cùng tên khai trong repo ứng dụng được gộp đè lên mẫu (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>). Hàng rào thật nằm ở chỗ tệp CI không sửa được: nhánh được bảo vệ, biến Protected, protected environment, và lệnh ép trên máy chủ.</p></div>

<h3>Bước 2: .gitlab-ci.yml của LabFlow</h3>
<p>Thay <code>nhom-cua-ban</code> bằng nhóm hoặc tên người dùng của bạn.</p>
<pre><code class="language-yaml"># LabFlow trên GitLab CI, bản nghiệm thu (bài 12.2)
include:
  - project: nhom-cua-ban/ci-templates
    ref: "0000000000000000000000000000000000000000" # thay bằng SHA thật
    file: /labflow-mau.yml

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      variables:
        IMAGE_REPO: $CI_REGISTRY_IMAGE/review
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      variables:
        IMAGE_REPO: $CI_REGISTRY_IMAGE

stages: [test, build, review, staging, production]

default:
  tags: [jgc-lab]

test:
  extends: .node-test
  needs: []
  parallel:
    matrix:
      - NODE: ["22", "24"]

lint:
  stage: test
  image: node:22-bookworm
  needs: []
  script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq shellcheck
    - shellcheck ci/*.sh

build-image:
  extends: .docker
  stage: build
  needs: [test]
  script:
    - docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE_REPO:$CI_COMMIT_SHA" .
    - sh ci/thu-anh.sh "$IMAGE_REPO:$CI_COMMIT_SHA"
    - mkdir -p "$CI_PROJECT_DIR/.tmp-quet"
    - TMPDIR="$CI_PROJECT_DIR/.tmp-quet" ./ci/scan.sh "$IMAGE_REPO:$CI_COMMIT_SHA"
    - docker push "$IMAGE_REPO:$CI_COMMIT_SHA"

deploy-review:
  extends: [.ssh, .chi-mr]
  stage: review
  needs: [build-image]
  script:
    - ./ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  artifacts:
    reports:
      dotenv: deploy.env
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $REVIEW_URL
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG

stop-review:
  extends: .ssh
  stage: review
  needs: []
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - &gt;-
      ssh -i "$SSH_PRIVATE_KEY" -o BatchMode=yes -o StrictHostKeyChecking=yes
      -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" "deploy@$DEPLOY_HOST" "stop $CI_ENVIRONMENT_SLUG"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG

deploy-staging:
  extends: [.ssh, .chi-main]
  stage: staging
  needs: [build-image, lint]
  script:
    - ./ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: $APP_URL
  resource_group: staging

deploy-production:
  extends: .ssh
  stage: production
  needs: [deploy-staging]
  rules:
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - ./ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  manual_confirmation: "Deploy len PRODUCTION?"</code></pre>
<p>(Không chạy trong bài — cần GitLab. Chưa qua CI Lint, bộ kiểm cú pháp trong Pipeline editor; bạn kiểm ở đó trước khi push.) Sáu chỗ đáng đọc chậm:</p>
<ul>
<li><code>workflow:rules</code> chỉ cho hai loại pipeline: MR và push lên nhánh mặc định. Mỗi loại đặt một <code>IMAGE_REPO</code> khác: ảnh của MR nằm dưới <code>/review</code>, không trộn với ảnh sẽ lên production.</li>
<li><code>needs: []</code> nghĩa là job không chờ ai, chạy ngay.</li>
<li><code>resource_group</code> (nhóm tài nguyên): cùng một lúc chỉ một job của nhóm được chạy, kể cả khác pipeline, nên hai lượt deploy không chen nhau (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>). <code>manual_confirmation</code> hỏi lại một câu trước khi chạy.</li>
<li><code>build-image</code> làm theo thứ tự <strong>dựng → bật thử → quét → đẩy</strong>. Một lệnh đỏ thì dòng <code>docker push</code> không chạy. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">Bài 12.1</a> đã chỉ ra vì sao đẩy trước rồi quét sau là muộn.</li>
<li><code>deploy-review</code> lấy địa chỉ bản thử từ tệp <code>deploy.env</code> (dạng <em>dotenv</em>: mỗi dòng <code>TÊN=giá trị</code>), vì cổng do máy chủ chọn lúc chạy.</li>
<li><code>stop-review</code> đặt <code>GIT_STRATEGY: none</code> (không lấy mã), nên không gọi được script trong repo: lệnh <code>ssh</code> viết thẳng trong YAML.</li>
</ul>
<p>Ba lý do để quét và bật thử trước khi đẩy: ảnh lên registry rồi thì người có quyền đọc kéo được; "build xanh" không có nghĩa là ảnh chạy được (ngày 18/08/2026 cuongthai.com dựng nhầm Dockerfile, mọi bước xanh mà API chết 502 khoảng bảy phút); và review app là chỗ người ngoài đội có thể được xem.</p>

<h3>DAG đọc bằng hình: hai loại pipeline</h3>
<p><code>needs</code> cho job chạy ngay khi job nó cần xong, không chờ hết stage (chặng). Cơ chế đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>; ở đây ta đọc đồ thị của chính dự án.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">MR · ngay lập tức</span><span class="lz-t">test ×2, lint</span><span class="lz-d">Không chờ ai. Nút stop-review cũng hiện sẵn.</span></div>
<div class="lz-step"><span class="lz-k">sau test</span><span class="lz-t">build-image</span><span class="lz-d">Dựng, bật thử, quét, đẩy vào <code>/review</code>.</span></div>
<div class="lz-step"><span class="lz-k">sau build-image</span><span class="lz-t">deploy-review</span><span class="lz-d">Không chờ lint: người review vẫn xem được dù còn lỗi phong cách shell.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">test ×2, lint</span><span class="lz-d">Chạy song song.</span></div>
<div class="lz-step"><span class="lz-k">sau test</span><span class="lz-t">build-image</span><span class="lz-d">Ảnh tag đúng SHA của main.</span></div>
<div class="lz-step"><span class="lz-k">build-image + lint</span><span class="lz-t">deploy-staging</span><span class="lz-d">Tự chạy.</span></div>
<div class="lz-step"><span class="lz-k">người bấm ▶</span><span class="lz-t">deploy-production</span><span class="lz-d">Cùng ảnh, cùng SHA. Không dựng lại.</span></div>
</div>

<h3>Chạy thử từng bước 1: ghép mẫu và xem ai chờ ai</h3>
<p>Lưu <code>doc-ci.mjs</code> (đọc hai tệp YAML, ghép, áp <code>rules</code>). Nó là mô phỏng thu nhỏ, chỉ hiểu đúng những gì bộ tệp này dùng:</p>
<pre><code class="language-javascript">// Đọc .gitlab-ci.yml + tệp mẫu rồi ghép. MÔ PHỎNG thu nhỏ, không phải mã của GitLab.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const doc = (p) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/&#36;{p}&#96;, 'utf8'));
const laMap = (v) =&gt; v?.constructor === Object;
// map gộp sâu; mảng và chuỗi thì bên sau THAY bên trước
const gop = (a, b) =&gt; (laMap(a) &amp;&amp; laMap(b)
  ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map((k) =&gt; [k, k in a &amp;&amp; k in b ? gop(a[k], b[k]) : (k in b ? b[k] : a[k])]))
  : b);
const moExtends = (ch, ten) =&gt; {
  const { extends: cha = [], ...rieng } = ch[ten];
  return gop([cha].flat().reduce((t, c) =&gt; gop(t, moExtends(ch, c)), {}), rieng);
};
const TOAN_CUC = ['include', 'workflow', 'stages', 'default', 'variables'];

export function ghep(app = doc('app/.gitlab-ci.yml'), mau = doc('ci-templates/labflow-mau.yml')) {
  const ch = gop(mau, app);
  const jobs = {};
  for (const ten of Object.keys(ch)) {
    if (TOAN_CUC.includes(ten) || ten.startsWith('.')) continue;
    jobs[ten] = { ...ch.default, ...moExtends(ch, ten) };
  }
  return { stages: ch.stages, workflow: ch.workflow, jobs };
}

export const PIPELINE = {
  'merge request': { CI_PIPELINE_SOURCE: 'merge_request_event' },
  'push main': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main', CI_DEFAULT_BRANCH: 'main' },
  'push nhánh khác': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'sua-loi', CI_DEFAULT_BRANCH: 'main' },
};
// chỉ hiểu: $BIEN == "chữ" | $BIEN == $BIEN, nối bằng &amp;&amp;
const dung = (bieuThuc, bien) =&gt; bieuThuc.split('&amp;&amp;').every((ve) =&gt; {
  const [t, p] = ve.split('==').map((x) =&gt; x.trim()
    .replace(/^"(.*)"$/, '=$1').replace(/^&#92;$(&#92;w+)$/, (_, k) =&gt; &#96;=&#36;{bien[k] ?? ''}&#96;));
  return t === p;
});
export const luatKhop = (rules, bien) =&gt; rules.find((r) =&gt; !r.if || dung(r.if, bien));

export function jobTrong(cauHinh, bien) {
  if (!luatKhop(cauHinh.workflow.rules, bien)) return null;
  const co = {};
  for (const [ten, j] of Object.entries(cauHinh.jobs)) {
    if (!j.rules) { co[ten] = j; continue; }
    const r = luatKhop(j.rules, bien);
    if (r &amp;&amp; r.when !== 'never') co[ten] = { ...j, when: r.when ?? j.when };
  }
  return co;
}
// tên các job mà job này chờ, trực tiếp hoặc bắc cầu
export function toTien(jobs, stages, ten, thay = new Set()) {
  const j = jobs[ten];
  const cha = j.needs
    ? j.needs.map((n) =&gt; n.job ?? n)
    : Object.keys(jobs).filter((k) =&gt; stages.indexOf(jobs[k].stage) &lt; stages.indexOf(j.stage));
  for (const c of cha) {
    if (!jobs[c]) throw new Error(&#96;&#36;{ten} needs &#36;{c}, nhưng &#36;{c} không có trong pipeline&#96;);
    if (!thay.has(c)) { thay.add(c); toTien(jobs, stages, c, thay); }
  }
  return thay;
}</code></pre>
<p><code>01-ghep.mjs</code>:</p>
<pre><code class="language-javascript">// Ghép tệp mẫu + .gitlab-ci.yml rồi hỏi: mỗi loại pipeline có job nào, job nào chờ ai?
import { doc, ghep, jobTrong, toTien, PIPELINE } from './doc-ci.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/');
console.log('khoá cấp cao của app :', Object.keys(doc('app/.gitlab-ci.yml')).join(', '));
console.log('khoá cấp cao của mẫu :', Object.keys(doc('ci-templates/labflow-mau.yml')).join(', '));

const ch = ghep();
for (const [ten, bien] of Object.entries(PIPELINE)) {
  const jobs = jobTrong(ch, bien);
  console.log(&#96;&#92;n== &#36;{ten} ==&#96;);
  if (!jobs) { console.log('  (workflow:rules không khớp: không tạo pipeline)'); continue; }
  for (const [n, j] of Object.entries(jobs)) {
    toTien(jobs, ch.stages, n); // ném lỗi nếu needs trỏ vào job vắng mặt
    const cho = j.needs.length ? j.needs.join(', ') : 'chạy ngay';
    const tay = j.when === 'manual' ? '  [bấm tay]' : '';
    console.log(&#96;  &#36;{n.padEnd(18)} &lt;- &#36;{cho}&#36;{tay}&#96;);
  }
}</code></pre>
<p><code>node 01-ghep.mjs</code> (chạy thật trên máy soạn: macOS arm64, Node 26.8.1; phần GitLab là mô phỏng):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/
khoá cấp cao của app : include, workflow, stages, default, test, lint, build-image, deploy-review, stop-review, deploy-staging, deploy-production
khoá cấp cao của mẫu : .chi-mr, .chi-main, .node-test, .docker, .ssh

== merge request ==
  test               &lt;- chạy ngay
  lint               &lt;- chạy ngay
  build-image        &lt;- test
  deploy-review      &lt;- build-image
  stop-review        &lt;- chạy ngay  [bấm tay]

== push main ==
  test               &lt;- chạy ngay
  lint               &lt;- chạy ngay
  build-image        &lt;- test
  deploy-staging     &lt;- build-image, lint
  deploy-production  &lt;- deploy-staging  [bấm tay]

== push nhánh khác ==
  (workflow:rules không khớp: không tạo pipeline)</div>
<p>Kiểm ba điều: MR không có job staging hay production; main không có job review; push nhánh chưa mở MR không tạo pipeline nào.</p>

<h3>Chạy thử từng bước 2: ma trận cửa</h3>
<p><code>needs</code> làm nhanh, nhưng cũng là <em>danh sách cửa</em>: job không nằm trong chuỗi chờ thì hỏng cũng không chặn được gì. Thay vì đọc bằng mắt, hỏi máy: "job X hỏng thì môi trường nào còn deploy được?"</p>
<pre><code class="language-javascript">// "Ma trận cửa": nếu job ở cột trái HỎNG thì môi trường nào bị chặn?
import { ghep, jobTrong, toTien, PIPELINE } from './doc-ci.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc needs theo docs.gitlab.com/ci/yaml/needs/');
function bang(tieuDe, sua) {
  const ch = ghep();
  sua?.(ch.jobs);
  const jobs = jobTrong(ch, PIPELINE['push main']);
  console.log(&#96;&#92;n== &#36;{tieuDe} ==&#96;);
  console.log(&#96;&#36;{'job hỏng'.padEnd(16)}&#36;{'staging'.padEnd(12)}production&#96;);
  for (const hong of ['test', 'lint', 'build-image', 'deploy-staging']) {
    const o = (dich) =&gt; (dich === hong ? '-'
      : toTien(jobs, ch.stages, dich).has(hong) ? 'chặn' : 'VẪN CHẠY');
    console.log(&#96;&#36;{hong.padEnd(16)}&#36;{o('deploy-staging').padEnd(12)}&#36;{o('deploy-production')}&#96;);
  }
}
bang('bản trong bài');
bang('sửa vội 1: deploy-staging bỏ lint khỏi needs',
  (j) =&gt; { j['deploy-staging'].needs = ['build-image']; });
bang('sửa vội 2: production needs build-image "cho đỡ chờ"',
  (j) =&gt; { j['deploy-production'].needs = ['build-image']; });</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc needs theo docs.gitlab.com/ci/yaml/needs/

== bản trong bài ==
job hỏng        staging     production
test            chặn        chặn
lint            chặn        chặn
build-image     chặn        chặn
deploy-staging  -           chặn

== sửa vội 1: deploy-staging bỏ lint khỏi needs ==
job hỏng        staging     production
test            chặn        chặn
lint            VẪN CHẠY    VẪN CHẠY
build-image     chặn        chặn
deploy-staging  -           chặn

== sửa vội 2: production needs build-image "cho đỡ chờ" ==
job hỏng        staging     production
test            chặn        chặn
lint            chặn        VẪN CHẠY
build-image     chặn        chặn
deploy-staging  -           VẪN CHẠY</div>
<p>Cả hai bản "sửa vội" đều là YAML hợp lệ và pipeline vẫn chạy. Bản 2 nguy hiểm nhất: staging có đỏ vì smoke test hỏng, nút ▶ của production vẫn bấm được. Mỗi lần có người sửa <code>needs</code>, chạy lại bảng này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thêm needs cho production nhanh hơn".</strong> <code>needs: [build-image]</code> trên job production bỏ luôn hàng rào staging: bản chưa ai thử đi thẳng ra khách. Cách tránh: production <code>needs</code> đúng job ở môi trường ngay trước nó, và đưa bảng cửa vào review của merge request.</p></div>

<h3>Bước 3: ba môi trường, ba chìa khoá</h3>
<p>Review job chạy mã của người mở MR. Người đó sửa được cả script lẫn tệp CI, nên <strong>đọc được mọi biến mà pipeline MR nhận</strong>. Biến Protected (chỉ cấp cho nhánh/tag được bảo vệ) không tới được nhánh thường, nên khoá cho review buộc phải không Protected. Vậy khoá đó phải là khoá yếu nhất.</p>
<p>Vào Settings → CI/CD → Variables, tạo <em>cùng một tên biến ba lần</em> với <strong>environment scope</strong> (phạm vi môi trường) khác nhau:</p>
<table>
<thead><tr><th>Biến</th><th>Kiểu</th><th>Scope</th><th>Protected</th></tr></thead>
<tbody>
<tr><td><code>SSH_PRIVATE_KEY</code> (khoá review)</td><td>File</td><td><code>review/*</code></td><td>Không</td></tr>
<tr><td><code>SSH_PRIVATE_KEY</code> (khoá staging)</td><td>File</td><td><code>staging</code></td><td>Có</td></tr>
<tr><td><code>SSH_PRIVATE_KEY</code> (khoá production)</td><td>File</td><td><code>production</code></td><td>Có</td></tr>
<tr><td><code>SSH_KNOWN_HOSTS</code>, <code>DEPLOY_HOST</code></td><td>File / Variable</td><td>theo từng môi trường</td><td>như khoá cùng hàng</td></tr>
<tr><td><code>APP_URL</code></td><td>Variable</td><td><code>staging</code>, <code>production</code></td><td>Có</td></tr>
</tbody>
</table>
<p>Scope một mình chưa đủ: ai sửa được tệp CI trên một nhánh có thể tự khai <code>environment: production</code>. Chính cờ Protected mới giữ khoá production ở lại nhánh được bảo vệ (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>). Lớp cuối nằm ngoài GitLab: trong <code>authorized_keys</code> trên máy chủ, mỗi khoá công khai bị ép chạy một lệnh.</p>
<pre><code class="language-text">command="/opt/labflow/nhan-lenh.sh review",restrict     ssh-ed25519 (khoá công khai review)
command="/opt/labflow/nhan-lenh.sh staging",restrict    ssh-ed25519 (khoá công khai staging)
command="/opt/labflow/nhan-lenh.sh production",restrict ssh-ed25519 (khoá công khai production)</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab: scope</div><div class="lz-nsub">Job của môi trường nào nhận khoá của môi trường đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab: Protected</div><div class="lz-nsub">Khoá staging và production không rời nhánh được bảo vệ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Máy chủ: command= theo vai</div><div class="lz-nsub">Khoá lộ ra ngoài vẫn chỉ làm được việc của vai nó.</div></div></div>
</div>
<p><code>may-chu/nhan-lenh.sh</code> — script này là cả "API" của máy chủ:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# sshd ép mỗi khoá CI chạy tệp này kèm VAI của khoá: review | staging | production
set -euo pipefail
vai="&#36;{1:?thieu vai}"
goc="&#36;{LABFLOW_DIR:-/opt/labflow}"
tu_choi() { echo "tu choi ($vai): $1" &gt;&amp;2; exit 2; }
doc() { cat "$goc/$1" 2&gt;/dev/null || echo "$2"; }

read -r viec ten sha thua &lt;&lt;&lt;"&#36;{SSH_ORIGINAL_COMMAND:-}"
[[ -z "$thua" ]] || tu_choi "thua doi so"
case "$vai" in
  review) [[ "$ten" =~ ^review-[a-z0-9-]{1,40}$ ]] || tu_choi "chi duoc dung review-*" ;;
  staging | production) [[ "$ten" == "$vai" ]] || tu_choi "chi duoc dung $vai" ;;
  *) tu_choi "vai khong ro" ;;
esac
hop="labflow-$ten"
mkdir -p "$goc/state"

if [[ "$viec" == stop &amp;&amp; "$vai" == review &amp;&amp; -z "$sha" ]]; then
  docker rm -f "$hop" &gt;/dev/null 2&gt;&amp;1 || true
  rm -f "$goc/state/$ten"
  echo "stopped=$ten"
  exit 0
fi
[[ "$viec" == deploy &amp;&amp; "$sha" =~ ^[0-9a-f]{40}$ ]] || tu_choi "chi nhan: deploy &lt;ten&gt; &lt;sha 40&gt;"

# một lượt mỗi môi trường, khoá nằm trên máy chủ (macOS không có flock: dùng mkdir)
if command -v flock &gt;/dev/null 2&gt;&amp;1; then
  exec 9&gt;"$goc/state/$ten.lock"
  flock -n 9 || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
else
  mkdir "$goc/state/$ten.lockd" 2&gt;/dev/null || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
  trap 'rmdir "$goc/state/$ten.lockd"' EXIT
fi

repo="$(cat "$goc/registry-repo")"
bind="$(doc bind 127.0.0.1)"
case "$vai" in
  production) cong="$(doc port-production 3000)" ;;
  staging) cong="$(doc port-staging 3001)" ;;
  review) cong="" repo="$repo/review" ;; # rỗng: Docker tự chọn cổng
esac
echo "previous=$(doc "state/$ten" none)"

docker pull "$repo:$sha" &gt;/dev/null # kéo xong mới gỡ bản cũ
docker rm -f "$hop" &gt;/dev/null 2&gt;&amp;1 || true
chay=(run -d --name "$hop" --restart unless-stopped
  --memory 256m --cap-drop ALL --security-opt no-new-privileges
  -p "$bind:$cong:3000")
[[ -f "$goc/env/$vai" ]] &amp;&amp; chay+=(--env-file "$goc/env/$vai")
docker "&#36;{chay[@]}" "$repo:$sha" &gt;/dev/null
echo "$sha" &gt; "$goc/state/$ten"

dia_chi="$(docker port "$hop" 3000/tcp | head -n 1)"
echo "url=http://$(doc review-host 127.0.0.1):&#36;{dia_chi##*:}"</code></pre>
<p>Nó không bao giờ <code>eval</code> (chạy như mã) chuỗi nhận được: tách ra từng chữ, so từng chữ với mẫu, sai là từ chối. <code>--cap-drop ALL</code>, <code>no-new-privileges</code> và <code>--memory</code> bớt quyền và giới hạn RAM của container. Chúng không biến một máy chung thành an toàn: review app chạy ảnh dựng từ mã chưa ai duyệt, nên <strong>đặt review trên máy khác production</strong>. Tài khoản gọi được Docker coi như gần có quyền quản trị cả máy.</p>

<h3>Bước 4: smoke test hỏi đúng bản, rồi mới quay lui</h3>
<p>Smoke test chỉ hỏi "có trả 200 không" sẽ xanh cả khi bản cũ vẫn đang chạy. <code>smoke.sh</code> hỏi hai câu: <code>/health</code> có báo <em>đúng SHA vừa deploy</em> không, rồi các route (đường dẫn API) cốt lõi có sống không. cuongthai.com có cửa chặn 404 sau lần ngày 02/07/2026 production chạy một bản dựng dở thiếu route.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/smoke.sh [BASE_URL] [SHA mong đợi]. Không có URL thì tự bật app rồi tự tắt.
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
muon="&#36;{2:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
fi

# 1) chờ app trả lời, và trả lời ĐÚNG BẢN
lan=0
while :; do
  than="$(curl -s --max-time 3 "$base/health" || true)"
  if [ -z "$muon" ]; then mau='"ok":true'; else mau="&#92;"version&#92;":&#92;"$muon&#92;""; fi
  case "$than" in *"$mau"*) break ;; esac
  lan=$((lan + 1))
  if [ "$lan" -ge "&#36;{SMOKE_TRIES:-15}" ]; then
    echo "SMOKE HONG: /health khong bao dung ban"
    exit 1
  fi
  sleep "&#36;{SMOKE_WAIT:-2}"
done

# 2) gọi các route cốt lõi
hong=0
for duong in /health /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done
if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG: route cot loi"
  exit 1
fi
echo "SMOKE OK"</code></pre>
<p><code>deploy.sh</code> giữ lại bản trước <em>do máy chủ báo</em>, không đoán từ Git:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/deploy.sh &lt;staging | production | review-...&gt; &lt;sha 40 ký tự&gt;
# Cần: SSH_PRIVATE_KEY, SSH_KNOWN_HOSTS (biến kiểu File), DEPLOY_HOST; APP_URL cho staging/production
set -euo pipefail
ten="&#36;{1:?thieu moi truong}"
sha="&#36;{2:?thieu sha}"
: "&#36;{SSH_PRIVATE_KEY:?}" "&#36;{SSH_KNOWN_HOSTS:?}" "&#36;{DEPLOY_HOST:?}"
day="$(dirname "$0")"

may_chu() {
  ssh -i "$SSH_PRIVATE_KEY" -o BatchMode=yes -o StrictHostKeyChecking=yes &#92;
    -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" "deploy@$DEPLOY_HOST" "$1"
}
lay() { printf '%s&#92;n' "$2" | sed -n "s/^$1=//p"; }
# review: máy chủ trả địa chỉ; staging/production: dùng APP_URL
dia_chi() { if [[ "$ten" == review-* ]]; then lay url "$1"; else echo "&#36;{APP_URL:?}"; fi; }

ma=0
tra_loi="$(may_chu "deploy $ten $sha")" || ma=$?
echo "$tra_loi"
truoc="$(lay previous "$tra_loi")"

if [ "$ma" -eq 0 ]; then
  url="$(dia_chi "$tra_loi")"
  if "$day/smoke.sh" "$url" "$sha"; then
    echo "REVIEW_URL=$url" &gt; deploy.env
    echo "DEPLOY OK: $ten"
    exit 0
  fi
fi

if [[ "$truoc" =~ ^[0-9a-f]{40}$ ]]; then
  echo "HONG: quay lui $ten ve &#36;{truoc:0:8}"
  if lui="$(may_chu "deploy $ten $truoc")" &amp;&amp; "$day/smoke.sh" "$(dia_chi "$lui")" "$truoc"; then
    echo "DA QUAY LUI (job van DO)"
  else
    echo "QUAY LUI CUNG HONG: goi nguoi truc"
  fi
else
  echo "HONG: khong co ban truoc de quay lui"
fi
exit 1</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">deploy SHA mới</span><span class="lz-d">Máy chủ trả <code>previous=</code> và <code>url=</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">smoke đúng bản</span><span class="lz-d">Xanh thì job xanh, kết thúc.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">deploy lại previous</span><span class="lz-d">Rồi smoke lại bản cũ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">job vẫn đỏ</span><span class="lz-d">Web sống lại, nhưng lần phát hành đã hỏng và phải có người biết.</span></div>
</div>

<h3>Chạy thử từng bước 3: diễn tập deploy trên máy bạn</h3>
<p>Chưa có VPS (máy chủ ảo thuê) vẫn tập được. <code>tap/ssh</code> và <code>tap/docker</code> là <strong>hàng giả</strong>: ssh giả không xác thực gì, chỉ gọi <code>nhan-lenh.sh</code> theo vai ghi trong tệp "khoá"; docker giả coi "ảnh" là một thư mục mã và "container" là một tiến trình Node. Ba script thật (<code>deploy.sh</code>, <code>smoke.sh</code>, <code>nhan-lenh.sh</code>) chạy nguyên vẹn, gọi HTTP thật trên 127.0.0.1.</p>
<pre><code class="language-bash">#!/bin/sh
# ssh GIẢ: tệp "khoá" chỉ chứa tên VAI. Làm đúng việc của command="..." trong authorized_keys.
khoa=""
while [ "$#" -gt 1 ]; do
  case "$1" in
    -i) khoa=$2; shift 2 ;;
    -o) shift 2 ;;
    *) shift ;;
  esac
done
SSH_ORIGINAL_COMMAND="$1" exec bash "$GIA_MAY_CHU" "$(cat "$khoa")"</code></pre>
<pre><code class="language-javascript">#!/usr/bin/env node
// docker GIẢ để diễn tập: "ảnh" là thư mục mã trong kho giả, "container" là một tiến trình node.
// getBuiltinModule chạy được dù thư mục là CommonJS hay ES module
const fs = process.getBuiltinModule('node:fs');
const { spawn } = process.getBuiltinModule('node:child_process');
const { pathToFileURL } = process.getBuiltinModule('node:url');
const [lenh, ...a] = process.argv.slice(2);
const so = (ten) =&gt; &#96;&#36;{process.env.GIA_HOP}/&#36;{ten}.json&#96;;
const anh = (t) =&gt; &#96;&#36;{process.env.GIA_KHO}/&#36;{t.replace(':', '/')}/server.mjs&#96;;
const nghi = (ms) =&gt; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const song = (pid) =&gt; { try { process.kill(pid, 0); return true; } catch { return false; } };

if (lenh === 'pull') {
  if (!fs.existsSync(anh(a[0]))) { console.error('khong co anh trong kho'); process.exit(1); }
} else if (lenh === 'rm') {
  const f = so(a.at(-1));
  if (!fs.existsSync(f)) process.exit(1);
  const { pid } = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (song(pid)) process.kill(pid, 'SIGKILL'); // rm -f của Docker cũng giết thẳng
  while (song(pid)) nghi(50);
  fs.rmSync(f);
} else if (lenh === 'run') {
  const ten = a[a.indexOf('--name') + 1];
  const dang = fs.readdirSync(process.env.GIA_HOP).map((f) =&gt; JSON.parse(fs.readFileSync(&#96;&#36;{process.env.GIA_HOP}/&#36;{f}&#96;, 'utf8')).cong);
  let cong = Number(a[a.indexOf('-p') + 1].split(':')[1]);
  if (!cong) for (cong = 20440; dang.includes(cong); cong++);
  const hinh = a.at(-1);
  // tự thoát sau 15 giây để không sót tiến trình
  const ma = &#96;setTimeout(() =&gt; process.exit(0), 15000); import(&#36;{JSON.stringify(pathToFileURL(anh(hinh)).href)})&#96;;
  const con = spawn(process.execPath, ['-e', ma], {
    detached: true, stdio: 'ignore',
    env: { ...process.env, PORT: String(cong), HOST: '127.0.0.1', APP_VERSION: hinh.split(':').pop() },
  });
  con.unref();
  fs.writeFileSync(so(ten), JSON.stringify({ pid: con.pid, cong }));
} else if (lenh === 'port') {
  console.log(&#96;127.0.0.1:&#36;{JSON.parse(fs.readFileSync(so(a[0]), 'utf8')).cong}&#96;);
}</code></pre>
<pre><code class="language-javascript">// Diễn tập deploy tại máy: ssh và docker GIẢ trong tap/, còn deploy.sh, smoke.sh, nhan-lenh.sh là THẬT.
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';

const D = import.meta.dirname;
const tam = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/lf-&#96;);
const sha = (t) =&gt; crypto.createHash('sha1').update(t).digest('hex');
const [A, B, C] = ['ban-A', 'ban-B', 'ban-C'].map(sha);
const repo = 'registry.example/nhom/labflow';

// "máy chủ" và "kho ảnh" giả
for (const d of ['may/state', 'hop', 'khoa', 'viec']) fs.mkdirSync(&#96;&#36;{tam}/&#36;{d}&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/may/registry-repo&#96;, repo);
fs.writeFileSync(&#96;&#36;{tam}/may/port-production&#96;, '20401');
fs.writeFileSync(&#96;&#36;{tam}/may/port-staging&#96;, '20402');
for (const v of ['review', 'staging', 'production']) fs.writeFileSync(&#96;&#36;{tam}/khoa/&#36;{v}&#96;, v);
function day(duong, s, sua = (x) =&gt; x) {
  const d = &#96;&#36;{tam}/kho/&#36;{duong}/&#36;{s}&#96;;
  fs.cpSync(&#96;&#36;{D}/app/src&#96;, d, { recursive: true });
  fs.writeFileSync(&#96;&#36;{d}/server.mjs&#96;, sua(fs.readFileSync(&#96;&#36;{d}/server.mjs&#96;, 'utf8')));
}
day(repo, A);
day(repo, B, (x) =&gt; x.replace("'/api/phong'", "'/api/phong-cu'")); // bản B làm mất một route
day(&#96;&#36;{repo}/review&#96;, C);

const moiTruong = (vai) =&gt; ({
  ...process.env,
  PATH: &#96;&#36;{D}/tap:&#36;{process.env.PATH}&#96;,
  GIA_MAY_CHU: &#96;&#36;{D}/may-chu/nhan-lenh.sh&#96;, GIA_KHO: &#96;&#36;{tam}/kho&#96;, GIA_HOP: &#96;&#36;{tam}/hop&#96;,
  LABFLOW_DIR: &#96;&#36;{tam}/may&#96;, SSH_PRIVATE_KEY: &#96;&#36;{tam}/khoa/&#36;{vai}&#96;, SSH_KNOWN_HOSTS: '/dev/null',
  DEPLOY_HOST: 'may-tap', SMOKE_TRIES: '10', SMOKE_WAIT: '0.2',
  APP_URL: &#96;http://127.0.0.1:&#36;{vai === 'production' ? 20401 : 20402}&#96;,
});
const gon = (s) =&gt; s.replace(/[0-9a-f]{40}/g, (m) =&gt; &#96;&#36;{m.slice(0, 8)}…&#96;).trimEnd();
function chay(tieuDe, lenh, doiSo, vai) {
  const r = spawnSync(lenh, doiSo, { cwd: &#96;&#36;{tam}/viec&#96;, env: moiTruong(vai), encoding: 'utf8', timeout: 15000 });
  console.log(&#96;&#92;n== &#36;{tieuDe} ==&#96;);
  console.log(gon(r.stdout + r.stderr));
  console.log(&#96;-&gt; mã thoát &#36;{r.status}&#96;);
}
const deploy = (td, ten, s, vai = ten) =&gt; chay(td, &#96;&#36;{D}/app/ci/deploy.sh&#96;, [ten, s], vai);
const goiThang = (td, lenh, vai) =&gt; chay(td, &#96;&#36;{D}/tap/ssh&#96;, ['-i', &#96;&#36;{tam}/khoa/&#36;{vai}&#96;, 'deploy@may-tap', lenh], vai);
const dangChay = async (cong) =&gt; {
  try { return gon((await (await fetch(&#96;http://127.0.0.1:&#36;{cong}/health&#96;)).json()).version); }
  catch { return 'không ai nghe'; }
};

console.log(&#96;A=&#36;{A.slice(0, 8)} (tốt)  B=&#36;{B.slice(0, 8)} (mất route)  C=&#36;{C.slice(0, 8)} (nhánh MR)&#96;);
try {
  deploy('staging nhận A', 'staging', A);
  deploy('production nhận A (người bấm ▶)', 'production', A);
  deploy('production nhận B', 'production', B);
  console.log(&#96;production đang chạy: &#36;{await dangChay(20401)}&#96;);

  deploy('review app cho MR', 'review-dat-lich-x1', C, 'review');
  console.log(fs.readFileSync(&#96;&#36;{tam}/viec/deploy.env&#96;, 'utf8').trim());
  goiThang('job stop-review', 'stop review-dat-lich-x1', 'review');
  console.log(&#96;cổng review sau khi stop: &#36;{await dangChay(20440)}&#96;);

  goiThang('khoá review bị lộ, thử đụng production', &#96;deploy production &#36;{B}&#96;, 'review');
  goiThang('khoá staging thử đụng production', &#96;deploy production &#36;{B}&#96;, 'staging');
  goiThang('chèn thêm lệnh', 'deploy production latest; id', 'production');
  console.log(&#96;&#92;nproduction vẫn chạy: &#36;{await dangChay(20401)}&#96;);
} finally {
  for (const f of fs.readdirSync(&#96;&#36;{tam}/hop&#96;)) {
    try { execFileSync(&#96;&#36;{D}/tap/docker&#96;, ['rm', '-f', f.replace('.json', '')], { env: moiTruong('review') }); } catch {}
  }
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">chmod +x tap/ssh tap/docker app/ci/*.sh may-chu/nhan-lenh.sh
node 03-dien-tap.mjs</code></pre>
<p>Output chạy thật trên máy soạn (ssh và docker là giả; máy soạn không có <code>flock</code> nên script dùng nhánh <code>mkdir</code>; SHA rút còn 8 ký tự):</p>
<div class="out">A=1ccba934 (tốt)  B=7e9d5c7c (mất route)  C=e9a74873 (nhánh MR)

== staging nhận A ==
previous=none
url=http://127.0.0.1:20402
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK: staging
-&gt; mã thoát 0

== production nhận A (người bấm ▶) ==
previous=none
url=http://127.0.0.1:20401
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK: production
-&gt; mã thoát 0

== production nhận B ==
previous=1ccba934…
url=http://127.0.0.1:20401
200 /health
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG: route cot loi
HONG: quay lui production ve 1ccba934
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DA QUAY LUI (job van DO)
-&gt; mã thoát 1
production đang chạy: 1ccba934…

== review app cho MR ==
previous=none
url=http://127.0.0.1:20440
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK: review-dat-lich-x1
-&gt; mã thoát 0
REVIEW_URL=http://127.0.0.1:20440

== job stop-review ==
stopped=review-dat-lich-x1
-&gt; mã thoát 0
cổng review sau khi stop: không ai nghe

== khoá review bị lộ, thử đụng production ==
tu choi (review): chi duoc dung review-*
-&gt; mã thoát 2

== khoá staging thử đụng production ==
tu choi (staging): chi duoc dung staging
-&gt; mã thoát 2

== chèn thêm lệnh ==
tu choi (production): thua doi so
-&gt; mã thoát 2

production vẫn chạy: 1ccba934…</div>
<p>Đọc đoạn "production nhận B": route <code>/api/phong</code> trả 404, script đưa A về, smoke lại xanh, nhưng mã thoát là 1. Ba đoạn cuối: khoá sai vai và lệnh chèn thêm đều bị từ chối trước khi có gì chạy.</p>

<h3>Review app: sinh ra, dùng, rồi phải chết</h3>
<p><code>CI_ENVIRONMENT_SLUG</code> là tên môi trường đã được GitLab làm sạch và rút ngắn, dùng được trong tên container; với <code>review/…</code> nó bắt đầu bằng <code>review-</code>, đúng mẫu mà máy chủ chấp nhận. Chuỗi <code>review-dat-lich-x1</code> trong diễn tập là tên tôi tự đặt.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở MR / push thêm</div><div class="lz-nsub">deploy-review dựng hoặc thay bản thử; link hiện trên MR.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gộp hoặc xoá nhánh</div><div class="lz-nsub">GitLab chạy stop-review.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bị bỏ quên</div><div class="lz-nsub"><code>auto_stop_in: 2 days</code> dọn; GitLab quét theo chu kỳ nên có thể trễ.</div></div></div>
</div>
<p>Trên máy chủ thật, tạo hai tệp: <code>bind</code> (địa chỉ để mở cổng) và <code>review-host</code> (tên máy ghi vào link). Mặc định cả hai là 127.0.0.1, chỉ máy chủ tự gọi được. Smoke test lại chạy <em>trong job trên runner</em>, nên để mặc định thì <code>deploy-review</code> trên GitLab thật sẽ đỏ vì không gọi tới được. Đặt cả hai thành IP mạng nội bộ hoặc VPN (mạng riêng ảo) mà runner và đồng đội cùng tới được. Đừng mở ra internet: cổng do Docker công bố có thể đi vòng qua tường lửa kiểu <code>ufw</code>.</p>

<h3>Quay lui lần hai: nút Rollback, và chỗ nó không cứu được</h3>
<p>Tự quay lui chỉ bắt được lỗi mà smoke test nhìn thấy. Lỗi nghiệp vụ phát hiện sau một giờ thì dùng Operate → Environments → production → <strong>Rollback environment</strong>: GitLab tạo job mới chạy lại script deploy với commit cũ (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</p>
<table>
<thead><tr><th>Nếu…</th><th>Thì sao</th><th>Phòng trước</th></tr></thead>
<tbody>
<tr><td>Ảnh của SHA cũ đã bị dọn</td><td><code>docker pull</code> hỏng nên bản đang chạy không bị gỡ (script kéo xong mới gỡ); <code>deploy.sh</code> sau đó dựng lại chính bản đó một lần</td><td>Cleanup policy (luật tự xoá tag) phải chừa bản cần lùi</td></tr>
<tr><td>Migration (đổi schema CSDL) không tương thích ngược</td><td>Mã cũ chạy trên bảng mới, có thể lỗi</td><td>Đổi schema theo hai bước, xem <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a></td></tr>
<tr><td>Job lùi về A lại trượt smoke</td><td><code>deploy.sh</code> sẽ "lùi" về B, đúng bản đang hỏng</td><td>Người bấm phải đọc log tới dòng cuối; đừng bấm rồi đi</td></tr>
<tr><td>Cả bản cũ lẫn mới đều trượt</td><td>In <code>QUAY LUI CUNG HONG</code></td><td>Runbook (sổ tay xử lý sự cố) ghi ai là người trực</td></tr>
</tbody>
</table>
<p><code>previous</code> là bản <em>deploy gần nhất</em>, không phải "bản tốt gần nhất". Đó là giới hạn thật của bộ này; muốn chặt hơn thì máy chủ chỉ ghi "tốt" sau khi smoke xanh.</p>

<h3>Chạy thử từng bước 4: soát trước khi đẩy</h3>
<p>Cú pháp đúng chưa phải là đúng ý đội. <code>04-soat.mjs</code> viết luật của đội thành mã, thử cả bản cố ý sai để biết bộ soát có báo được thật:</p>
<pre><code class="language-javascript">// Soát bộ tệp trước khi đẩy: luật của ĐỘI (không phải luật cú pháp GitLab) + shellcheck thật.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { doc, ghep, jobTrong, toTien, PIPELINE } from './doc-ci.mjs';

const D = import.meta.dirname;
function soat(app, mau) {
  const loi = [];
  const ch = ghep(structuredClone(app), mau);
  const J = ch.jobs;
  for (const i of app.include) if (!/^[0-9a-f]{40}$/.test(i.ref ?? '')) loi.push('include không ghim SHA 40 ký tự');
  for (const k of Object.keys(app)) if (k in mau) loi.push(&#96;app khai đè mục của mẫu: &#36;{k}&#96;);
  const p = J['deploy-production'];
  if (!p.rules?.every((r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false)) loi.push('production thiếu cổng bấm tay chặn pipeline');
  if (jobTrong(ch, PIPELINE['merge request'])['deploy-production']) loi.push('production có mặt trong merge request');
  const main = jobTrong(ch, PIPELINE['push main']);
  const truoc = toTien(main, ch.stages, 'deploy-production');
  for (const c of ['test', 'lint', 'build-image', 'deploy-staging']) if (!truoc.has(c)) loi.push(&#96;production không chờ &#36;{c}&#96;);
  for (const [n, j] of Object.entries(J)) {
    if (j.environment &amp;&amp; !j.resource_group) loi.push(&#96;&#36;{n} thiếu resource_group&#96;);
    if (/:latest$|^[^:$]+$/.test(j.image ?? '')) loi.push(&#96;&#36;{n} dùng ảnh không ghim: &#36;{j.image}&#96;);
  }
  const e = J['deploy-review'].environment;
  const s = J[e.on_stop];
  if (!e.auto_stop_in) loi.push('review không có auto_stop_in');
  if (s?.environment.action !== 'stop' || s?.environment.name !== e.name) loi.push('job stop không khớp review');
  return loi;
}

const app = doc('app/.gitlab-ci.yml');
const mau = doc('ci-templates/labflow-mau.yml');
const in_ = (td, loi) =&gt; console.log(&#96;&#36;{td.padEnd(36)} &#36;{loi.length ? loi.join(' | ') : 'đạt'}&#96;);
console.log('== luật của đội ==');
in_('bộ trong bài', soat(app, mau));
const thu = (td, sua) =&gt; { const a = structuredClone(app); sua(a); in_(td, soat(a, mau)); };
thu('đổi ref thành main', (a) =&gt; { a.include[0].ref = 'main'; });
thu('xoá rules của production', (a) =&gt; { delete a['deploy-production'].rules; a['deploy-production'].extends = ['.ssh', '.chi-main']; });
thu('khai lại .chi-main trong app', (a) =&gt; { a['.chi-main'] = { rules: [{ when: 'always' }] }; });
thu('quên auto_stop_in', (a) =&gt; { delete a['deploy-review'].environment.auto_stop_in; });

console.log('&#92;n== shellcheck ==');
const tep = ['app/ci/deploy.sh', 'app/ci/smoke.sh', 'app/ci/scan.sh', 'app/ci/test.sh', 'app/ci/thu-anh.sh', 'may-chu/nhan-lenh.sh', 'tap/ssh'];
for (const t of tep) console.log(&#96;&#36;{t.padEnd(24)} mã &#36;{spawnSync('shellcheck', [&#96;&#36;{D}/&#36;{t}&#96;]).status}&#96;);
const lenh = Object.values(ghep().jobs).flatMap((j) =&gt; [...(j.before_script ?? []), ...(j.script ?? [])]);
const r = spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154', '-'], { input: lenh.join('&#92;n') + '&#92;n' });
console.log(&#96;&#36;{&#96;lệnh trong YAML (&#36;{lenh.length} mục)&#96;.padEnd(24)} mã &#36;{r.status}&#96;);

console.log('&#92;n== test + smoke tại máy ==');
for (const t of ['test.sh', 'smoke.sh']) {
  const k = spawnSync(&#96;&#36;{D}/app/ci/&#36;{t}&#96;, [], { encoding: 'utf8', timeout: 15000, env: { ...process.env, PORT: '20405', SMOKE_WAIT: '0.3' } });
  console.log((k.stdout + k.stderr).trimEnd());
  console.log(&#96;-&gt; &#36;{t}: mã &#36;{k.status}&#96;);
}</code></pre>
<div class="out">== luật của đội ==
bộ trong bài                         đạt
đổi ref thành main                   include không ghim SHA 40 ký tự
xoá rules của production             production thiếu cổng bấm tay chặn pipeline
khai lại .chi-main trong app         app khai đè mục của mẫu: .chi-main
quên auto_stop_in                    review không có auto_stop_in

== shellcheck ==
app/ci/deploy.sh         mã 0
app/ci/smoke.sh          mã 0
app/ci/scan.sh           mã 0
app/ci/test.sh           mã 0
app/ci/thu-anh.sh        mã 0
may-chu/nhan-lenh.sh     mã 0
tap/ssh                  mã 0
lệnh trong YAML (19 mục) mã 0

== test + smoke tại máy ==
== test LabFlow @ local ==
..
== xong ==
-&gt; test.sh: mã 0
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
-&gt; smoke.sh: mã 0</div>
<p>Đây không thay CI Lint, và chỉ soát những luật bạn đã viết. Nó không biết gì về cài đặt project: nhánh nào được bảo vệ, biến nào Protected, ai được bấm.</p>

<h3>Đưa lên GitLab thật</h3>
<p>Chuẩn bị máy chủ (một máy Linux có Docker mà runner SSH tới được). Thay <code>gitlab.khach.example</code> và <code>registry.khach.example</code> (tên máy của khách) bằng địa chỉ GitLab và registry của bạn; giá trị trong <code>registry-repo</code> phải bằng <code>$CI_REGISTRY_IMAGE</code> của project, xem ở trang Deploy → Container Registry:</p>
<pre><code class="language-bash">sudo mkdir -p /opt/labflow/state
sudo cp may-chu/nhan-lenh.sh /opt/labflow/ && sudo chmod 755 /opt/labflow/nhan-lenh.sh
echo 'registry.khach.example/nhom-cua-ban/labflow' | sudo tee /opt/labflow/registry-repo
sudo useradd -m -G docker deploy
sudo chown deploy /opt/labflow/state
ssh-keygen -t ed25519 -N '' -f khoa-review -C ci-review   <span class="tok-comment"># làm tương tự cho staging, production</span></code></pre>
<p><code>APP_URL</code> phải là địa chỉ mà job gọi tới được. Container staging và production chỉ mở cổng 3001 và 3000 trên 127.0.0.1, nên thường đặt <a href="/courses/nginx">nginx</a> đứng trước, chuyển tiếp hai tên miền vào hai cổng đó. Sau đó: dán ba dòng <code>command=</code> vào <code>~deploy/.ssh/authorized_keys</code>; trên máy chủ, đăng nhập registry bằng user <code>deploy</code> với deploy token (mã đăng nhập cho việc triển khai) chỉ có quyền <code>read_registry</code>; tạo biến theo bảng ở Bước 3; xoá tệp khoá riêng khỏi máy bạn sau khi dán vào GitLab. Rồi đẩy mã:</p>
<pre><code class="language-bash">cd app
git init -b main && git add . && git commit -m "ci: ban nghiem thu GitLab"
git remote add origin git@gitlab.khach.example:nhom-cua-ban/labflow.git   <span class="tok-comment"># project đã có mã thì chép tệp vào bản clone</span>
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner và không được dùng Docker) — trên máy bạn, cần thấy:</strong> pipeline main có hai job <code>test</code>, <code>lint</code>, <code>build-image</code>, <code>deploy-staging</code> tự xanh, rồi dừng ở <code>blocked</code> với nút ▶ của production. Mở MR thì có link review trên trang MR; gộp MR (chọn xoá nhánh) thì môi trường review chuyển sang đã dừng và container <code>labflow-review-…</code> biến mất khỏi <code>docker ps</code>. <strong>Đạt khi:</strong> cả tám dòng của bảng nghiệm thu có ảnh chụp hoặc link job làm bằng chứng.</p></div>
<p><strong>Gói Free và Premium.</strong> Ở mọi gói, muốn bấm job manual phải có quyền merge vào nhánh đó, nên bảo vệ <code>main</code> là bắt buộc. <em>Protected environment</em> (môi trường được bảo vệ: danh sách riêng ai được deploy) và phê duyệt deploy là tính năng Premium và Ultimate; có thì đặt cho <code>production</code> ở Settings → CI/CD → Protected environments. Dùng Free thì ghi rõ khoảng trống này trong tài liệu bàn giao.</p>

<h3>Góc kẻ xấu: bộ này còn hở ở đâu</h3>
<ul>
<li><strong>MR độc hại có khoá review.</strong> Người đó dựng/tắt được bản thử của người khác và chạy ảnh tuỳ ý trên máy review. Giảm thiệt hại: máy review riêng, không có dữ liệu thật, không thấy mạng production.</li>
<li><strong>Job token (mã tạm GitLab cấp cho job) ghi được registry.</strong> Người sửa được tệp CI có thể đẩy đè tag ảnh. Cân nhắc protected container tags và deploy theo digest (mã băm nội dung ảnh), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>.</li>
<li><strong>Template bị sửa.</strong> Template chạy cùng biến của bạn. Ghim SHA, bảo vệ nhánh của <code>ci-templates</code>. Bài học cùng họ ở GitHub: action <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (03/2025, CVE-2025-30066).</li>
<li><strong>Script tải từ internet.</strong> Job <code>lint</code> cài gói bằng <code>apt-get</code>; đội chặt chẽ sẽ dựng sẵn ảnh có công cụ. Codecov (2021) cho thấy script tải trong CI bị sửa có thể gửi biến môi trường ra ngoài.</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<div class="note-ct"><p>cuongthai.com build ảnh ở máy nhà, đẩy lên registry rồi chạy một script để VPS kéo và tráo; bí mật nằm trong <code>.env</code> trên VPS. Phần đáng học ngay: smoke test hỏi đúng phiên bản và chốt SHA từ đầu (ngày 23/09/2026 script từng đẩy <code>HEAD</code> lúc đẩy thay vì commit đã deploy). Ba môi trường với ba khoá chưa cần khi chỉ một người deploy. Review app trên cùng VPS 6 GB đang phục vụ người dùng thì không nên. Khi có người thứ hai gửi MR, hoặc khách cần xem trước, mới đáng dựng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Template nằm ở project riêng, có người chủ, phát hành bằng tag được bảo vệ; mỗi ứng dụng nâng phiên bản qua một MR.</li>
<li><code>.gitlab-ci.yml</code> được review như mã. Đổi <code>needs</code> hoặc <code>rules</code> của job deploy thường phải có thêm người duyệt (ví dụ qua CODEOWNERS, tệp khai ai sở hữu phần nào).</li>
<li>Runner chạy job production tách khỏi runner chạy mã MR (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>).</li>
<li>Intern tuần đầu hay nhận: "vì sao review app của tôi không tắt", "pipeline MR không có job deploy-review", "thêm một route vào smoke test", "đọc log xem bản nào đang chạy trên staging".</li>
</ul>
<p>Mẹo tìm lỗi theo thứ tự: job có mặt không (<code>rules</code>) → job nhận đủ biến không (scope, Protected) → runner nào nhận (<code>tags</code>) → máy chủ trả gì (dòng <code>tu choi</code>, <code>previous=</code>) → smoke hỏng ở câu hỏi nào.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Staging tự động, production bấm tay thì viết thế nào?</strong> Trả lời mẫu: cả hai chỉ có trên nhánh mặc định; production thêm <code>when: manual</code> và <code>allow_failure: false</code> trong <code>rules</code>, <code>needs</code> job staging. Đào sâu: "vì sao cần <code>allow_failure: false</code>?" (để pipeline đứng ở <code>blocked</code>, không báo xanh khi chưa deploy; viết rõ để người đọc khỏi nhớ mặc định). Lỗi hay gặp: coi <code>when: manual</code> là phân quyền.</p>
<p><strong>2. (Intern/fresher) Smoke test nên kiểm gì?</strong> Trả lời mẫu: đúng phiên bản đang chạy, rồi vài đường cốt lõi; ngắn, không ghi dữ liệu thật. Đào sâu: "vì sao chỉ kiểm <code>/health</code> trả 200 là chưa đủ?" (bản cũ cũng trả 200; route có thể mất). Lỗi hay gặp: chạy lại cả bộ test đơn vị rồi gọi là smoke test.</p>
<p><strong>3. (1–2 năm) Deploy hỏng, bạn quay lui thế nào, khi nào không quay lui được?</strong> Trả lời mẫu: ảnh theo SHA còn trong registry, deploy lại bản trước và smoke lại; job vẫn đỏ. Không được khi migration phá tương thích, ảnh đã bị dọn, dữ liệu đã bị ghi sai. Đào sâu: "bản trước lấy từ đâu?" (từ trạng thái máy chủ, không phải <code>HEAD~1</code>). Lỗi hay gặp: "git revert là xong".</p>
<p><strong>4. (3 năm trở lên) Thiết kế review app sao cho một MR độc hại không chạm được production.</strong> Trả lời mẫu: khoá riêng theo scope, khoá production Protected, lệnh ép theo vai, máy và mạng review tách riêng, dữ liệu giả, tự tắt. Đào sâu: "vì sao scope thôi chưa đủ?" (người sửa tệp CI tự khai tên môi trường). Lỗi hay gặp: chỉ nói "đánh dấu masked" (che trong log không ngăn được mã gửi bí mật đi nơi khác).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>capstone-gitlab</code>, chạy <code>node 01-ghep.mjs</code> và <code>node 02-cua.mjs</code>.</li>
<li>Trong <code>app/.gitlab-ci.yml</code>, đổi <code>needs</code> của <code>deploy-production</code> thành <code>[build-image]</code>. Chạy lại 02 và 04, đọc xem cái gì báo. Đổi lại.</li>
<li>Chạy <code>node 03-dien-tap.mjs</code>. Rồi sửa dòng tạo bản B để bản B chỉ mất <code>/api/trung</code> thay vì <code>/api/phong</code>, chạy lại.</li>
<li>Trong <code>smoke.sh</code>, tạm bỏ phần so phiên bản (đặt <code>mau</code> luôn là <code>"ok":true</code>) và viết một câu: trường hợp nào bản này xanh mà sai? Đổi lại.</li>
<li>Viết <code>RUNBOOK.md</code> mười dòng: xem bản đang chạy ở đâu, lùi bằng nút nào, ai là người trực.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2, <code>04-soat.mjs</code> in <code>production không chờ lint | production không chờ deploy-staging</code> ở dòng "bộ trong bài"; sau bước 3, đoạn "production nhận B" có dòng <code>404 /api/trung…</code>, có <code>DA QUAY LUI</code> và mã thoát 1.</p></div>
<p>Bước tiếp theo: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-3-nghiem-thu">bài 12.3</a> sẽ cố tình làm hỏng, đo và viết tài liệu bàn giao.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Template / include (mẫu dùng chung)</span><span class="v">Cấu hình ở nơi khác được kéo vào và gộp trước khi tạo pipeline.</span></div>
<div class="kv"><span class="k">DAG (đồ thị phụ thuộc một chiều)</span><span class="v">Mạng "job nào chờ job nào" do <code>needs</code> vẽ ra.</span></div>
<div class="kv"><span class="k">Review app (bản chạy thử của MR)</span><span class="v">Môi trường tạm cho một nhánh, có job tắt và hạn tự tắt.</span></div>
<div class="kv"><span class="k">Environment scope (phạm vi môi trường)</span><span class="v">Biến chỉ cấp cho job của môi trường khớp tên.</span></div>
<div class="kv"><span class="k">Protected environment (môi trường được bảo vệ)</span><span class="v">Danh sách riêng ai được deploy; gói Premium trở lên.</span></div>
<div class="kv"><span class="k">Forced command (lệnh bị ép)</span><span class="v"><code>command=</code> trong <code>authorized_keys</code>: khoá này chỉ chạy được đúng lệnh đó.</span></div>
<div class="kv"><span class="k">Smoke test (thử nhanh sau deploy)</span><span class="v">Vài câu hỏi rẻ để biết bản mới có sống và đúng bản.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Template chỉ chứa job ẩn và được ghim bằng SHA; nó giúp dùng chung chứ không phải hàng rào.</li>
<li>Đọc <code>needs</code> như danh sách cửa: job không nằm trong chuỗi chờ thì không chặn được gì.</li>
<li>Dựng, bật thử, quét rồi mới đẩy; staging tự động, production là cùng ảnh đó chờ người bấm.</li>
<li>Mỗi môi trường một khoá: scope và Protected ở GitLab, lệnh ép theo vai ở máy chủ.</li>
<li>Smoke test hỏi đúng SHA; hỏng thì quay lui về bản máy chủ báo, và job vẫn phải đỏ.</li>
<li>Review app phải có đường chết: job stop, hạn tự tắt, và một máy không chứa gì quý.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Tra đúng nghĩa của include, extends, needs, rules, environment, resource_group, artifacts:reports.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments and deployments</span><span class="lc-sub">Environment động, địa chỉ lấy từ dotenv, dừng môi trường, phạm vi biến.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến kiểu File, Protected, Masked và những cách chúng có thể lộ.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">Vì sao phần dùng chung phải ghim vào thứ không dời được.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Acceptance: break it on purpose, measure, document|||12.3 — Nghiệm thu: cố tình làm hỏng, đo, viết tài liệu",
      slug: "jgc-12-3-nghiem-thu",
      type: "LESSON",
      isFreePreview: true,
      description: "Buổi nghiệm thu pipeline LabFlow: diễn tập bí mật lộ, runner chết giữa deploy và bản deploy hỏng bằng chương trình chạy thật, đo thời gian build nhiều lượt, và viết README bàn giao được máy soát với cấu hình thật.",
      content: `${SL('jgc-12-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Capstone: acceptance</span>
<h2>A pipeline is only worth handing over once you have broken it on purpose, measured it, and written down what you saw</h2>
<p class="lead">The two previous lessons built LabFlow on Jenkins (12.1) and on GitLab CI (12.2). This lesson is the acceptance session: you switch on deliberate faults (a leaked secret, a runner dying mid-deploy, a bad deploy), measure build time over many runs instead of one, and write a README that the person taking over can check with a machine. You finish with an acceptance report that says what passed, what was patched, and the evidence from real runs.</p>

<p>The situation: Friday morning of week six of your internship, the lead says "this afternoon we hand the pipeline to the operations team. I am not asking whether it runs. I am asking: if you break it on purpose, who notices, how soon, and how do you fix it?". "I think it is fine" is not an answer. A sheet of paper is: the faults you switched on, what you saw, what you patched, the measurements.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Safe deployment</a> (after starting the new version, probe <code>/health</code> and a few routes; if they fail, roll back to the previous version automatically) and <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">15.4 — Operating the pipeline</a> (a red pipeline must have a readable cause; flaky tests, meaning green one run and red the next on the same code, and run cost must be measured in numbers). If you have not taken the GitHub Actions course you can still follow: each idea is restated in one sentence where it appears. This lesson does not teach those ideas again; it places them in an acceptance session for the Jenkins and GitLab CI platforms.</p></div>
<p>Within this course, these earlier lessons taught the pieces that this lesson assembles: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a> (when a token leaks: revoke it at the provider first, rotate to a new token, clean up last), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">lesson 10.4</a> (the card for an offline agent: the checks in order), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">lesson 10.3</a> (taking run time and queue time from the API, and why one run is not a measurement) and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">lesson 11.3</a> (before/after measurement: change exactly one thing, measure the same way). This lesson does not teach those cards again. It puts them inside a drill with expectations written first and results recorded after.</p>

<h3>The brief: acceptance is three jobs, not one click on Run</h3>
<p><strong>Acceptance</strong> means checking that the product does what it promised before it is handed over. For a pipeline, "what it promised" covers the moments when everything is green and the moments when something breaks. The previous two lessons checked the green case. This lesson covers the broken case, plus two companions: measuring and writing.</p>
<p>Think of a <strong>fire drill</strong> in a building. A fire alarm hanging on the wall proves nothing. Only when the whole building walks down the stairs do you learn whether an exit is locked and whether the bell rings on floor 7. Each fault you switch on below is one test ring of the bell.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write the expectation</span><span class="lz-d">Before the fault, write "if X breaks I must see Y". Without it, every result looks reasonable.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Switch on the fault</span><span class="lz-d">Only in the lab or a test environment. Never on real production.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Observe</span><span class="lz-d">Exit code, last log line, running version, leftover lock. Real numbers, not memory.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Patch if it differs</span><span class="lz-d">Fix exactly the gap, keep the before and after versions to compare.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Switch it on again</span><span class="lz-d">Same fault, same way. This time it must pass.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write the report</span><span class="lz-d">A run 1 / run 2 table with measurements and a README that matches reality. The receiver signs here.</span></div>
</div>
<p>The six acceptance criteria of this lesson, each with one way to switch the fault on and one program that does it:</p>
<table>
<thead><tr><th>#</th><th>Criterion</th><th>Deliberate fault</th><th>Program</th></tr></thead>
<tbody>
<tr><td>N1</td><td>If a secret leaks, the scanner must see it in the places it should, and its two blind spots are recorded in advance</td><td>A fake token in git history, a log, an artifact, base64 (must be seen); in the working tree after the file is deleted, and split in two (known blind spots)</td><td><code>01-ro-ri.mjs</code>, <code>01b-khoang-commit.mjs</code></td></tr>
<tr><td>N2</td><td>A hung or dead runner or agent never makes anyone wait forever; repeatable jobs retry by themselves, deploys do not</td><td>Static check of the configuration: timeout and retry of every job</td><td><code>02-soat-treo.mjs</code></td></tr>
<tr><td>N3</td><td>If the deploy process is killed midway, the old version still runs, no lock is orphaned, and there is a way to heal</td><td>SIGTERM and SIGKILL at three points of the server script</td><td><code>03-chet-giua-deploy.mjs</code></td></tr>
<tr><td>N4</td><td>A bad release turns the job red, and the site returns to the good version or pages a human</td><td>A version that dies at once, one that reports the wrong version, a commit with no image, a previous image already cleaned up</td><td><code>04-deploy-hong.mjs</code></td></tr>
<tr><td>N5</td><td>Build time stays inside the agreed budget</td><td>No fault: measure many runs, then compute the critical path (the report shows ⚠ until you have real measurements)</td><td><code>05-do-thoi-gian.mjs</code></td></tr>
<tr><td>N6</td><td>The handover README matches the real configuration</td><td>A README written in a hurry from memory</td><td><code>06-soat-ban-giao.mjs</code></td></tr>
</tbody>
</table>

<h3>The files and how to set up the working folder</h3>
<p>You already have two things: the project folder from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-2-gitlab">lesson 12.2</a> (<code>app/</code> with <code>.gitlab-ci.yml</code> and <code>ci/</code>; plus <code>may-chu/</code>, <code>tap/</code>, <code>ci-templates/</code>) and the two files <code>Jenkinsfile</code> and <code>Jenkinsfile.deploy</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">lesson 12.1</a>. You also need Node 22 or newer, bash, git, <code>shellcheck</code> (a checker for shell scripts), <code>gitleaks</code> (a secret scanner, installed from its official page) and the js-yaml package in <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. On Windows, work inside WSL (Linux running inside Windows).</p>
<pre><code class="language-bash">cd jgc-lab
mkdir -p nghiem-thu/du-an nghiem-thu/ban-giao
cd nghiem-thu
# copy from the lesson 12.2 and 12.1 projects (adjust the paths to your machine)
cp -R &lt;thu-muc-12.2&gt;/app &lt;thu-muc-12.2&gt;/may-chu &lt;thu-muc-12.2&gt;/tap &lt;thu-muc-12.2&gt;/ci-templates du-an/
cp &lt;thu-muc-12.1&gt;/Jenkinsfile &lt;thu-muc-12.1&gt;/Jenkinsfile.deploy du-an/
# keep the original server script to compare before/after
cp du-an/may-chu/nhan-lenh.sh du-an/may-chu/nhan-lenh.goc.sh
node -e "require('js-yaml')" &amp;&amp; echo "js-yaml OK"</code></pre>
<p>Every program below lives in <code>nghiem-thu/</code> (next to <code>du-an/</code>) and imports <code>js-yaml</code> from the parent folder. Several programs write a pass/fail result for the final report, so they share one small file:</p>
<pre><code class="language-javascript">// Write one acceptance result line into ket-qua/&lt;id&gt;.json so 07-bien-ban.mjs can gather them.
import fs from 'node:fs';
const thuMuc = &#96;&#36;{import.meta.dirname}/ket-qua&#96;;
export function ghiKq(id, dat, ghiChu, gia = false) { // gia = true: the result rests on assumed numbers, not yet measured
  fs.mkdirSync(thuMuc, { recursive: true });
  fs.writeFileSync(&#96;&#36;{thuMuc}/&#36;{id}.json&#96;, JSON.stringify({ id, dat, ghiChu, gia }, null, 1));
}</code></pre>
<p>All measurements and outputs in this lesson come from real runs on the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, shellcheck 0.11.0). Your machine will give different numbers, especially for time. The authoring machine has no Jenkins, GitLab Runner or Docker, so wherever they are needed the lesson prints commands for you to type and says clearly that it did not run them.</p>

<h3>Drill 1: a leaked secret. Where does the scanner see it, and where is it blind?</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Lesson 4.3</a> taught the order once a token has leaked: revoke first, rotate second, clean up last. The question here is different: <strong>does your pipeline even know it leaked?</strong> We plant the same fake token in six places and ask the real gitleaks.</p>
<p>The fake token is generated at run time by joining strings (<code>'gh' + 'p_'</code> then 36 characters from a fixed seed) and lives only in a temporary folder. It has the shape of a GitHub token but is nobody's real token. Never write a string like that in one piece in your own files: the repository would be blocked on push or raise false alarms. Notice the <code>--redact</code> flag: gitleaks hides the value when printing, so its own log does not become a second leak.</p>
<pre><code class="language-javascript">// Drill 1: a leaked secret. Plant a FAKE token in six places and see where the REAL gitleaks finds it.
// The fake token is generated at run time (string joining) and lives only in a temporary folder that is then deleted.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const goc = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/rori-&#96;);
const kho = &#96;&#36;{goc}/kho&#96;;
const BANG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ngauNhien = crypto.createHash('sha256').update('hat-giong-co-dinh').digest();
const token = ['gh', 'p_'].join('') + Array.from(ngauNhien.subarray(0, 36), (b) =&gt; BANG[b % 62]).join('');

const chay = (lenh, doiSo, cwd) =&gt; spawnSync(lenh, doiSo, { cwd, encoding: 'utf8',
  env: { ...process.env, GIT_AUTHOR_NAME: 'hoc-vien', GIT_AUTHOR_EMAIL: 'hv@example.invalid',
    GIT_COMMITTER_NAME: 'hoc-vien', GIT_COMMITTER_EMAIL: 'hv@example.invalid',
    GIT_AUTHOR_DATE: '2026-12-01T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-01T10:00:00Z' } });
const git = (...a) =&gt; { const r = chay('git', a, kho); if (r.status !== 0) throw new Error(r.stderr); return r.stdout.trim(); };
const ghi = (tep, nd) =&gt; { fs.mkdirSync(path.dirname(&#96;&#36;{kho}/&#36;{tep}&#96;), { recursive: true }); fs.writeFileSync(&#96;&#36;{kho}/&#36;{tep}&#96;, nd); };

// scan one target and return the findings (never print the secret: use --redact and keep only a few fields)
function quet(cheDo, duong) {
  const bao = &#96;&#36;{goc}/bao-cao-&#36;{Math.random().toString(36).slice(2)}.json&#96;;
  const r = chay('gitleaks', [cheDo, duong, '--redact', '--no-banner', '--no-color', '--exit-code', '3',
    '-l', 'error', '-f', 'json', '-r', bao], goc);
  const thay = fs.existsSync(bao) ? JSON.parse(fs.readFileSync(bao, 'utf8')) : [];
  return { ma: r.status, thay };
}

try {
  fs.mkdirSync(kho);
  git('init', '-q', '-b', 'main');
  git('config', 'commit.gpgsign', 'false');
  ghi('README.md', '# labflow&#92;n');
  git('add', '.'); git('commit', '-q', '-m', 'khoi dau');
  ghi('config/deploy.env', &#96;DEPLOY_USER=deploy&#92;nREGISTRY_TOKEN=&#36;{token}&#92;n&#96;);
  git('add', '.'); git('commit', '-q', '-m', 'them cau hinh deploy');
  git('rm', '-q', 'config/deploy.env'); git('commit', '-q', '-m', 'xoa bi mat khoi kho (da xoa!)');
  const cayHienTai = quet('dir', kho); // scan the working tree right after deleting the file, before planting the other places

  // four other places, NOT committed (standing for: build log, artifact, a file inside an image, base64 encoding)
  ghi('khac/build.log', &#96;+ curl -H "Authorization: token &#36;{token}" https://api.example.invalid/&#92;n&#96;);
  ghi('khac/artifact/.env', &#96;REGISTRY_TOKEN=&#36;{token}&#92;n&#96;);
  ghi('khac/b64/secret.b64', Buffer.from(&#96;REGISTRY_TOKEN=&#36;{token}&#92;n&#96;).toString('base64') + '&#92;n');
  ghi('khac/tach/ci.mjs', &#96;const t = &#36;{JSON.stringify(token.slice(0, 4))} + &#36;{JSON.stringify(token.slice(4))};&#92;n&#96;);

  // the 4th field of each row is the EXPECTATION WRITTEN FIRST: should the scanner see it? The two blind spots are known limits of a pattern scanner.
  const hang = [
    ['cây làm việc hiện tại (sau khi xoá tệp)', 'dir', null, false],
    ['lịch sử git', 'git', kho, true],
    ['log build', 'dir', &#96;&#36;{kho}/khac/build.log&#96;, true],
    ['thư mục artifact', 'dir', &#96;&#36;{kho}/khac/artifact&#96;, true],
    ['tệp mã hoá base64', 'dir', &#96;&#36;{kho}/khac/b64&#96;, true],
    ['token tách đôi trong mã', 'dir', &#96;&#36;{kho}/khac/tach&#96;, false],
  ];
  console.log('chỗ cắm token giả                         | chế độ        | mã thoát | thấy? | kỳ vọng | khớp | chi tiết (rule@tệp:dòng)');
  const khop = [];
  for (const [ten, cheDo, duong, mong] of hang) {
    const { ma, thay } = duong === null ? cayHienTai : quet(cheDo, duong);
    khop.push((thay.length &gt; 0) === mong);
    const ct = thay.map((t) =&gt; &#96;&#36;{t.RuleID}@&#36;{t.File.split('/').slice(-2).join('/')}:&#36;{t.StartLine}&#96;).join(', ');
    console.log(&#96;&#36;{ten.padEnd(42)}| &#36;{&#96;gitleaks &#36;{cheDo}&#96;.padEnd(14)}| &#36;{String(ma).padEnd(9)}| &#36;{(thay.length ? 'CÓ' : 'KHÔNG').padEnd(6)}| &#36;{(mong ? 'CÓ' : 'KHÔNG').padEnd(8)}| &#36;{((thay.length &gt; 0) === mong ? '✓' : '✗').padEnd(5)}| &#36;{ct}&#96;);
  }

  // history tells when the leak started and ended (the exposure window) without printing the secret
  console.log('&#92;ncác commit đã chạm vào token (git log -S):');
  console.log(git('log', '--format=  %h %s', '-S', token).split('&#92;n').map((d) =&gt; &#96;  &#36;{d.trim()}&#96;).join('&#92;n'));
  // pass when the RESULT MATCHES THE EXPECTATION on all six rows: seen in the four places it should be, and blind in the two known blind spots
  ghiKq('ro-ri', khop.every(Boolean), 'sáu chỗ cắm khớp kỳ vọng viết trước (4 thấy, 2 mù đã biết)');
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 01-ro-ri.mjs</code>. Exit code 3 is the one we set with <code>--exit-code 3</code>: "a secret was found". 0 means clean. The "mode" column shows whether we used <code>gitleaks dir</code> (scan the files currently in a folder) or <code>gitleaks git</code> (scan every commit in the history). The "kỳ vọng" (expectation) column is what was <strong>written before running</strong>: the scanner should see four places and be blind in two (the working tree after the file is deleted, and the split token). A ✓ in the "khớp" (match) column means <em>the result matches the expectation written first</em>, not "the scanner saw everything": the two ✓ rows that say "KHÔNG" (no) are exactly the two known blind spots.</p>
<div class="out">chỗ cắm token giả                         | chế độ        | mã thoát | thấy? | kỳ vọng | khớp | chi tiết (rule@tệp:dòng)
cây làm việc hiện tại (sau khi xoá tệp)   | gitleaks dir  | 0        | KHÔNG | KHÔNG   | ✓    | 
lịch sử git                               | gitleaks git  | 3        | CÓ    | CÓ      | ✓    | generic-api-key@config/deploy.env:2
log build                                 | gitleaks dir  | 3        | CÓ    | CÓ      | ✓    | curl-auth-header@khac/build.log:1
thư mục artifact                          | gitleaks dir  | 3        | CÓ    | CÓ      | ✓    | generic-api-key@artifact/.env:1
tệp mã hoá base64                         | gitleaks dir  | 3        | CÓ    | CÓ      | ✓    | generic-api-key@b64/secret.b64:1
token tách đôi trong mã                   | gitleaks dir  | 0        | KHÔNG | KHÔNG   | ✓    | 

các commit đã chạm vào token (git log -S):
  6268b4b xoa bi mat khoi kho (da xoa!)
  ef68f86 them cau hinh deploy</div>
<p>Read the result line by line:</p>
<ul>
<li><strong>Working tree after deleting the file: nothing found (as expected, blind spot one).</strong> This is the trap. The folder looks clean.</li>
<li><strong>Git history: found</strong>, on line 2 of <code>config/deploy.env</code>. The "remove the secret" commit removed nothing from history. <code>git log -S</code> (find the commits that change how many times a string appears) shows two commits touching the token: one adds it, one removes it. The span between them is the <strong>exposure window</strong>. Anyone who copied the repository in that span has the token.</li>
<li><strong>Build log, artifact, base64 file: found.</strong> gitleaks can decode base64, so "encoding it to hide it" does not hide anything.</li>
<li><strong>Token split in code (<code>"ghp_" + "…"</code>): not found, exit code 0 (as expected, blind spot two).</strong> This is the limit of a pattern scanner: it reads strings, it does not run the program. Green means "no pattern seen", not "no secret".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran git rm and committed, so it is no longer leaked."</strong> Git history is a ledger: every old commit is still there, and every copy of the repository (teammates' machines, mirrors, CI caches) keeps it. Rewriting history cannot recall copies. The right move is to treat the token as leaked from the moment it entered the first commit: revoke it at the provider, then clean up.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Revoke</span><span class="lz-d">Disable the token at the provider. The exposure window closes now.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Rotate</span><span class="lz-d">Create a new token, update the variable store or credentials, run one staging deploy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bound the window</span><span class="lz-d">Use <code>git log -S</code> to find the first and last commit, then compare with who can read the repository.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Check access logs</span><span class="lz-d">See whether the provider recorded any unusual use inside that window.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Block the next one</span><span class="lz-d">Add a scanner to the merge request and a pre-commit hook. Run this drill again.</span></div>
</div>
<h3>Guard at the merge request: scan a range of commits</h3>
<p>The pipeline from lesson 12.2 scans the <em>contents of the image</em> before pushing (<code>ci/scan.sh</code>), not the <em>commits</em>. The drill above exposes that gap. A job that scans the commits of a merge request looks like this. The variable <code>CI_MERGE_REQUEST_DIFF_BASE_SHA</code> exists only in merge request pipelines (per the GitLab predefined variables page); <code>GIT_DEPTH: "0"</code> fetches the full history so gitleaks can walk the commit range.</p>
<pre><code class="language-yaml"># Job to add to .gitlab-ci.yml: scan the commits of a merge request for secrets
secret-history:
  stage: test
  image:
    name: ghcr.io/gitleaks/gitleaks:v8.30.1
    entrypoint: [""]
  needs: []
  variables:
    GIT_DEPTH: "0"
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - gitleaks git . --log-opts="$CI_MERGE_REQUEST_DIFF_BASE_SHA..HEAD" --redact --no-banner --exit-code 3</code></pre>
<p>What the <code>base..HEAD</code> range means can be tried on your machine right now: it guards only the <em>new</em> commits of the MR. A token already sitting in old history is not caught, so you also need a scheduled scan of the whole history (<code>--all</code>).</p>
<div class="callout warn"><p><strong>This job runs only in merge request pipelines.</strong> The line <code>rules: - if: $CI_PIPELINE_SOURCE == "merge_request_event"</code> in the file above enforces that. When you push straight to <code>main</code> or to a branch with no MR, the job is skipped (it does not appear in the pipeline), and <code>CI_MERGE_REQUEST_DIFF_BASE_SHA</code> is empty there, so the commit range would be meaningless. So <strong>the <code>main</code> branch is not scanned by this job</strong>: it is protected only if every change must go through an MR (branch protection rules) and a scheduled whole-history scan exists too.</p></div>
<pre><code class="language-javascript">// Scan a commit range the way the MR job will: gitleaks git --log-opts="BASE..HEAD". The fake token is generated at run time.
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const goc = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/khoang-&#96;);
const BANG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const token = ['gh', 'p_'].join('') + Array.from(crypto.createHash('sha256').update('hat-giong-khac').digest().subarray(0, 36), (b) =&gt; BANG[b % 62]).join('');
const env = { ...process.env, GIT_AUTHOR_NAME: 'hv', GIT_AUTHOR_EMAIL: 'hv@example.invalid', GIT_COMMITTER_NAME: 'hv', GIT_COMMITTER_EMAIL: 'hv@example.invalid' };
const chay = (l, a) =&gt; spawnSync(l, a, { cwd: goc, env, encoding: 'utf8' });
const git = (...a) =&gt; { const r = chay('git', a); if (r.status !== 0) throw new Error(r.stderr); return r.stdout.trim(); };
const commit = (tep, nd, msg) =&gt; { fs.writeFileSync(&#96;&#36;{goc}/&#36;{tep}&#96;, nd); git('add', '.'); git('commit', '-q', '-m', msg); return git('rev-parse', 'HEAD'); };
try {
  git('init', '-q', '-b', 'main'); git('config', 'commit.gpgsign', 'false');
  commit('cu.env', &#96;REGISTRY_TOKEN=&#36;{token}&#92;n&#96;, 'commit CŨ đã lỡ chứa token');
  const goc2 = commit('a.txt', 'a&#92;n', 'commit sạch trên main'); // this is the "base" of the merge request
  commit('b.txt', 'b&#92;n', 'commit sạch của MR');
  const quet = (khoang) =&gt; chay('gitleaks', ['git', '.', &#96;--log-opts=&#36;{khoang}&#96;, '--redact', '--no-banner', '--no-color', '--exit-code', '3', '-l', 'error']).status;
  console.log(&#96;quét &#36;{'base..HEAD'.padEnd(26)}(chỉ các commit của MR)  -&gt; mã thoát &#36;{quet(&#96;&#36;{goc2}..HEAD&#96;)}&#96;);
  console.log(&#96;quét &#36;{'--all'.padEnd(26)}(toàn bộ lịch sử)         -&gt; mã thoát &#36;{quet('--all')}&#96;);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<div class="out">quét base..HEAD                (chỉ các commit của MR)  -&gt; mã thoát 0
quét --all                     (toàn bộ lịch sử)         -&gt; mã thoát 3</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab, Runner or Docker) — on your machine you should see:</strong> push a test branch containing a file with the fake token (generated by the command below) and open a merge request. The <code>secret-history</code> job must turn <strong>red</strong>; its log prints <code>REDACTED</code> instead of the value, exit code 3. After you delete the file in one more commit and push again, the job must stay red, because the <code>base..HEAD</code> range still contains the commit that added the file. <strong>Done when:</strong> you can paste the red log excerpt (masked) into your report. Use your test GitLab project, not a real repository.</p></div>
<pre><code class="language-bash">git switch -c drill/ro-ri
node -e "const B='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';const c=require('crypto').createHash('sha256').update('hat-giong-co-dinh').digest();console.log('REGISTRY_TOKEN='+['gh','p_'].join('')+Array.from(c.subarray(0,36),(b)=&gt;B[b%62]).join(''))" &gt; cau-hinh-thu.env
git add cau-hinh-thu.env &amp;&amp; git commit -m "drill: lo token gia"
git push -u origin drill/ro-ri</code></pre>

<h3>The Jenkins side: a secret-scan stage, and the limit of <code>withCredentials</code></h3>
<p>Everything above is the GitLab side. The two Jenkinsfiles from lesson 12.1 have no equivalent stage yet: secrets are protected by <code>withCredentials</code> (lesson 4.2), and nobody scans the commits. Remember the limit of <code>withCredentials</code>: it masks the value in the log (replacing it with <code>****</code>) only when the printed string <strong>matches the stored value verbatim</strong>. A value transformed before printing (base64, split in two, cut in pieces) is not counted as the same string and can reach the log. These are exactly two of the kinds you planted in drill 1, so do not treat log masking as a guarantee; test it on your own Jenkins.</p>
<p>The sample stage below runs gitleaks over the whole history of the checkout. Two conditions: the checkout must fetch the full history (no shallow clone), and this is the same <code>gitleaks git</code> command that really ran in drill 1.</p>
<pre><code class="language-groovy">// Jenkinsfile (declarative): add a secret-scan stage, run before building the image
stage('quet-bi-mat') {
  agent { docker { image 'ghcr.io/gitleaks/gitleaks:v8.30.1'; args '--entrypoint=' } }
  options { timeout(time: 5, unit: 'MINUTES') }
  steps {
    // the checkout must fetch the full history (no shallow clone) so gitleaks can walk the commits
    sh 'gitleaks git . --redact --no-banner --exit-code 3'
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or Docker) — on your machine you should see:</strong> add the stage to the Jenkinsfile of a test branch and commit a file with the fake token generated by the command above. The <code>quet-bi-mat</code> stage must turn <strong>red</strong> (exit code 3), and its log prints <code>REDACTED</code> rather than the value. If the image does not start with <code>args '--entrypoint='</code> on your Docker plugin version, use whatever way you know to clear the entrypoint. <strong>Done when:</strong> you can paste the red log excerpt (masked) into your report.</p></div>

<h3>Drill 2a: a dead or hung runner. Who waits, and for how long?</h3>
<p>This section has three parts, and only the middle one really runs: (1) a configuration check by a simulating program, (2) one real command showing a deadline cutting off a hung process, (3) the "agent really dies" part that you do yourself on your own Jenkins or Runner, because the authoring machine has none.</p>
<p>Analogy: the taxi dispatcher hands a trip to a driver, and the driver switches off the phone and abandons the car. If the dispatcher has no rule like "no news after X minutes means the trip is lost", that trip hangs forever and the passenger keeps standing there. A pipeline works the same way. Two tools prevent it:</p>
<ul>
<li><strong><code>timeout</code></strong> (a deadline): a job past its deadline is stopped. GitLab has a <code>timeout</code> keyword per job; Jenkins has the <code>timeout(time:, unit:)</code> step (the unit defaults to minutes per the documentation). Lessons 12.1 and 12.2 put a timeout in a few places, but nobody checked <em>every</em> place.</li>
<li><strong><code>retry</code></strong> (run again): GitLab allows <code>retry</code> up to 2 times, and <code>retry:when</code> restricts it to a specific kind of failure (for example <code>runner_system_failure</code>, a failure of the runner system rather than of your code). Jenkins has a <code>retry</code> step with the condition <code>agent()</code> (a <code>node</code> block failed for reasons likely due to infrastructure, for example the agent was disconnected or removed) and <code>nonresumable()</code> (the controller restarted during a step that cannot resume).</li>
</ul>
<p>The rule of this lesson, and it is a <strong>design choice</strong>, not a law of the tools: jobs that are <em>safe to repeat</em> (test, lint, image build) retry by themselves when a runner dies. <em>Deploy</em> jobs do <strong>not</strong>: the on-call person checks the running version and then decides to run again. Drill 2b shows why.</p>
<p>Before the configuration check, watch a deadline cut off a hung job for real. The command below plays a hung job with <code>sleep 30</code> and sets a 5-second deadline. It is the same idea as <code>timeout</code> in GitLab or Jenkins (past the deadline, stop the process), only much smaller. <code>timeout</code> ships with Linux and WSL (GNU coreutils); on macOS run <code>brew install coreutils</code> and use <code>gtimeout</code>.</p>
<pre><code class="language-bash">date +%T; timeout 5 sleep 30; echo "ma thoat: $?"; date +%T</code></pre>
<div class="out">$ date +%T; timeout 5 sleep 30; echo "ma thoat: $?"; date +%T
11:14:11
ma thoat: 124
11:14:16</div>
<p>The two clock readings are 5 seconds apart, not 30: the process was cut off on time, and exit code <code>124</code> is <code>timeout</code>'s own convention meaning "deadline expired" (different from the error code of the command being cut). Without a deadline, <code>sleep 30</code> would hold its place for the full 30 seconds; a really hung job holds it forever. The check below verifies that every job in your configuration has a "<code>timeout 5</code>" like this.</p>
<p><code>02-soat-treo.mjs</code> reads the real <code>.gitlab-ci.yml</code> (merging <code>extends</code> from the template) and reads the two Jenkinsfiles by text matching. It is <strong>not</strong> GitLab or Jenkins and it <strong>does not understand Groovy</strong>; it only looks for blocks that hold an agent without a <code>timeout</code>.</p>
<pre><code class="language-javascript">// Drill 2a: "what does the pipeline do when a runner/agent dies or hangs?" — STATIC check of the configuration, GitLab and Jenkins are not run.
// Dùng: node 02-soat-treo.mjs goc|va
import fs from 'node:fs';
import yaml from 'js-yaml';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const ban = process.argv[2] ?? 'goc';
console.log('MÔ PHỎNG (soát tĩnh, không phải GitLab hay Jenkins thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry, timeout) và jenkins.io/doc/pipeline/steps/workflow-basic-steps (retry, timeout)');

// ---- GitLab ----
const doc = yaml.load(fs.readFileSync(&#96;&#36;{D}/app/.gitlab-ci&#36;{ban === 'va' ? '.va' : ''}.yml&#96;, 'utf8'));
const mau = yaml.load(fs.readFileSync(&#96;&#36;{D}/ci-templates/labflow-mau.yml&#96;, 'utf8'));
const ganh = (ten, job) =&gt; { // merge extends (one level) then let the job override
  const ds = [job.extends ?? []].flat();
  return Object.assign({}, ...ds.map((e) =&gt; mau[e] ?? {}), job);
};
const retryTrongDoi = (r) =&gt; (r === undefined ? 0 : typeof r === 'number' ? r : (r.max ?? 0));
const khoa = ['include', 'workflow', 'stages', 'default', 'variables'];
let loiGitlab = 0;
console.log(&#96;&#92;n[GitLab] .gitlab-ci&#36;{ban === 'va' ? '.va' : ''}.yml — retry mặc định: &#36;{JSON.stringify(doc.default?.retry ?? 'không có')}&#96;);
for (const [ten, job] of Object.entries(doc)) {
  if (khoa.includes(ten) || ten.startsWith('.')) continue;
  const j = ganh(ten, job);
  const retry = j.retry ?? doc.default?.retry;
  const lanThu = retryTrongDoi(retry);
  const khiNao = [retry?.when ?? []].flat();
  const trienKhai = /^(deploy|stop)-/.test(ten);
  const van = [];
  if (!j.timeout) van.push('thiếu timeout');
  if (trienKhai &amp;&amp; lanThu &gt; 0) van.push('deploy mà tự chạy lại');
  if (!trienKhai &amp;&amp; !(lanThu &gt; 0 &amp;&amp; khiNao.includes('runner_system_failure'))) van.push('không tự chạy lại khi runner chết');
  loiGitlab += van.length;
  console.log(&#96;  &#36;{ten.padEnd(18)} timeout=&#36;{String(j.timeout ?? '-').padEnd(11)} retry=&#36;{lanThu} &#36;{van.length ? '✗ ' + van.join('; ') : '✓'}&#96;);
}

// ---- Jenkins: text matching, does not understand Groovy ----
function khoiTu(text, i) { // take the {...} block starting at the first curly brace after position i
  const a = text.indexOf('{', i); let d = 0;
  for (let k = a; k &lt; text.length; k++) { if (text[k] === '{') d++; else if (text[k] === '}' &amp;&amp; --d === 0) return text.slice(a, k + 1); }
  return text.slice(a);
}
let loiJenkins = 0;
for (const tep of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const t = fs.readFileSync(&#96;&#36;{D}/&#36;{tep}&#36;{ban === 'va' ? '.va' : ''}&#96;, 'utf8');
  console.log(&#96;&#92;n[Jenkins] &#36;{tep}&#96;);
  const muc = [];
  for (const m of t.matchAll(/stage&#92;('([^']+)'&#92;)&#92;s*&#92;{/g)) muc.push([&#96;stage &#36;{m[1]}&#96;, khoiTu(t, m.index)]);
  for (const m of t.matchAll(/node&#92;('([^']+)'&#92;)&#92;s*&#92;{/g)) muc.push([&#96;node('&#36;{m[1]}')&#96;, khoiTu(t, m.index)]);
  for (const [ten, kh] of muc) {
    if (!ten.startsWith('node(') &amp;&amp; !/agent&#92;s*&#92;{&#92;s*(label|docker)/.test(kh)) continue; // skip stages that do not hold an agent
    const co = /timeout&#92;(/.test(kh);
    if (!co) loiJenkins++;
    console.log(&#96;  &#36;{ten.padEnd(18)} &#36;{co ? '✓ có timeout' : '✗ giữ agent mà không có timeout'}&#96;);
  }
}
console.log(&#96;&#92;nKết quả: GitLab &#36;{loiGitlab} lỗi, Jenkins &#36;{loiJenkins} lỗi&#96;);
ghiKq(&#96;treo-gitlab-&#36;{ban}&#96;, loiGitlab === 0, 'timeout + retry theo loại job');
ghiKq(&#96;treo-jenkins-&#36;{ban}&#96;, loiJenkins === 0, 'timeout cho mọi khối giữ agent');</code></pre>
<p>Run 1, on the original files from lessons 12.1 and 12.2:</p>
<div class="out">MÔ PHỎNG (soát tĩnh, không phải GitLab hay Jenkins thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry, timeout) và jenkins.io/doc/pipeline/steps/workflow-basic-steps (retry, timeout)

[GitLab] .gitlab-ci.yml — retry mặc định: "không có"
  test               timeout=-           retry=0 ✗ thiếu timeout; không tự chạy lại khi runner chết
  lint               timeout=-           retry=0 ✗ thiếu timeout; không tự chạy lại khi runner chết
  build-image        timeout=-           retry=0 ✗ thiếu timeout; không tự chạy lại khi runner chết
  deploy-review      timeout=-           retry=0 ✗ thiếu timeout
  stop-review        timeout=-           retry=0 ✗ thiếu timeout
  deploy-staging     timeout=-           retry=0 ✗ thiếu timeout
  deploy-production  timeout=-           retry=0 ✗ thiếu timeout

[Jenkins] Jenkinsfile
  stage test         ✓ có timeout
  stage build        ✓ có timeout
  stage scan         ✓ có timeout
  node('docker')     ✗ giữ agent mà không có timeout

[Jenkins] Jenkinsfile.deploy
  stage kiem-sha     ✗ giữ agent mà không có timeout
  stage deploy       ✓ có timeout

Kết quả: GitLab 10 lỗi, Jenkins 2 lỗi</div>
<p>Two things you may not have noticed: the GitLab pipeline has <em>no job at all</em> declaring a <code>timeout</code>, and two Jenkins blocks that hold an agent (<code>node('docker')</code> in <code>post</code>, and the <code>kiem-sha</code> stage) have no deadline. The "deadline" then is a project-level or runner-level default, and the <code>timeout</code> documentation page does not state a specific value, so do not guess: open your project settings and read it. The GitLab patch uses exactly the keywords above: <code>retry</code> under <code>default</code> for every job, <code>retry: 0</code> overriding it on deploy jobs, and <code>timeout</code> written directly on each job (<code>timeout</code> inside <code>default</code> sits behind a feature flag that is off by default per the documentation, so we do not rely on it).</p>
<pre><code class="language-diff">--- 12.2/.gitlab-ci.yml
+++ 12.3/.gitlab-ci.yml
@@ -1,4 +1,4 @@
-# LabFlow on GitLab CI, acceptance version (lesson 12.2)
+# LabFlow on GitLab CI, acceptance version (lesson 12.2) + patched after the drill (lesson 12.3)
 include:
   - project: nhom-cua-ban/ci-templates
     ref: "0000000000000000000000000000000000000000" # replace with the real SHA
@@ -17,8 +17,12 @@
 
 default:
   tags: [jgc-lab]
+  retry:
+    max: 2
+    when: runner_system_failure
 
 test:
+  timeout: 10 minutes
   extends: .node-test
   needs: []
   parallel:
@@ -26,6 +30,7 @@
       - NODE: ["22", "24"]
 
 lint:
+  timeout: 5 minutes
   stage: test
   image: node:22-bookworm
   needs: []
@@ -34,6 +39,7 @@
     - shellcheck ci/*.sh
 
 build-image:
+  timeout: 15 minutes
   extends: .docker
   stage: build
   needs: [test]
@@ -45,6 +51,8 @@
     - docker push "$IMAGE_REPO:$CI_COMMIT_SHA"
 
 deploy-review:
+  timeout: 10 minutes
+  retry: 0
   extends: [.ssh, .chi-mr]
   stage: review
   needs: [build-image]
@@ -61,6 +69,8 @@
   resource_group: review/$CI_COMMIT_REF_SLUG
 
 stop-review:
+  timeout: 5 minutes
+  retry: 0
   extends: .ssh
   stage: review
   needs: []
@@ -80,6 +90,8 @@
   resource_group: review/$CI_COMMIT_REF_SLUG
 
 deploy-staging:
+  timeout: 10 minutes
+  retry: 0
   extends: [.ssh, .chi-main]
   stage: staging
   needs: [build-image, lint]
@@ -91,6 +103,8 @@
   resource_group: staging
 
 deploy-production:
+  timeout: 10 minutes
+  retry: 0
   extends: .ssh
   stage: production
   needs: [deploy-staging]</code></pre>
<p>The Jenkins patch wraps the <code>labflowBao()</code> call in <code>post</code> with a <code>timeout</code>, and adds <code>options { timeout(...) }</code> to the <code>kiem-sha</code> stage:</p>
<pre><code class="language-diff">--- Jenkinsfile
+++ Jenkinsfile
@@ -84,7 +84,9 @@
   post {
     always {
       node('docker') {
-        labflowBao()
+        timeout(time: 5, unit: 'MINUTES') {
+          labflowBao()
+        }
       }
     }
   }
--- Jenkinsfile.deploy
+++ Jenkinsfile.deploy
@@ -11,6 +11,7 @@
   stages {
     stage('kiem-sha') {
       agent { label 'deploy' }
+      options { timeout(time: 5, unit: 'MINUTES') }
       steps {
         sh './ci/kiem-sha.sh "$SHA"'
         milestone(1)</code></pre>
<p>Save the patches as <code>.gitlab-ci.va.yml</code>, <code>Jenkinsfile.va</code>, <code>Jenkinsfile.deploy.va</code> (next to the originals), then run 2:</p>
<div class="out">MÔ PHỎNG (soát tĩnh, không phải GitLab hay Jenkins thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry, timeout) và jenkins.io/doc/pipeline/steps/workflow-basic-steps (retry, timeout)

[GitLab] .gitlab-ci.va.yml — retry mặc định: {"max":2,"when":"runner_system_failure"}
  test               timeout=10 minutes  retry=2 ✓
  lint               timeout=5 minutes   retry=2 ✓
  build-image        timeout=15 minutes  retry=2 ✓
  deploy-review      timeout=10 minutes  retry=0 ✓
  stop-review        timeout=5 minutes   retry=0 ✓
  deploy-staging     timeout=10 minutes  retry=0 ✓
  deploy-production  timeout=10 minutes  retry=0 ✓

[Jenkins] Jenkinsfile
  stage test         ✓ có timeout
  stage build        ✓ có timeout
  stage scan         ✓ có timeout
  node('docker')     ✓ có timeout

[Jenkins] Jenkinsfile.deploy
  stage kiem-sha     ✓ có timeout
  stage deploy       ✓ có timeout

Kết quả: GitLab 0 lỗi, Jenkins 0 lỗi</div>
<p>One Jenkins piece you try yourself on a real Jenkins because it depends on an explicit <code>node</code> block: wrap that block in <code>retry(count: 2, conditions: [agent()])</code>. The snippet below <strong>does not run in this lesson</strong> (the authoring machine has no Jenkins); the syntax comes from the "Pipeline: Basic Steps" page.</p>
<div class="callout warn"><p><strong>This applies only to an explicit <code>node</code> block</strong> in a scripted pipeline or inside <code>script {}</code>. In a declarative pipeline whose <code>agent</code> is declared at stage level, you <strong>cannot wrap <code>retry</code> this way</strong>: the agent was already allocated before the <code>steps</code> run, so a <code>retry</code> inside <code>steps</code> re-runs the commands on the same dead agent instead of asking for a new one. For that case, check the Pipeline Syntax page for a stage-level retry option that fits; this lesson has not tried it.</p></div>
<pre><code class="language-groovy">// Jenkinsfile (scripted/script): rerun the whole node block when the agent is disconnected or removed
retry(count: 2, conditions: [agent()]) {
  node('docker') {
    timeout(time: 10, unit: 'MINUTES') {
      sh './ci/test.sh'
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins, GitLab Runner or Docker) — on your machine you should see:</strong> start a build that lasts a few tens of seconds, then stop the agent midway (<code>docker compose stop agent-ci</code> in the lesson 12.1 lab; or <code>docker compose stop runner</code> for the GitLab Runner of lesson 0.1). Observe and record what happens: how long until the job changes state, to which state, whether <code>retry</code> fires and where it runs. The lesson gives no ready-made answer because the detection time depends on your configuration. <strong>Done when:</strong> your report has one line "agent stopped at …, job ended at …, state …" with your own real numbers, and the deploy job did not retry by itself.</p></div>

<h3>Drill 2b: the deploy process killed midway</h3>
<p>When the runner dies while <code>deploy.sh</code> is talking to the server, <strong>what state is the server left in?</strong> A configuration check cannot answer that. The <code>nhan-lenh.sh</code> script from lesson 12.2 runs the steps below, and we kill at three points. Three shell items you will meet again below:</p>
<ul>
<li><code>flock</code>: a file lock held by the <strong>operating system</strong>. When the process holding the lock dies, the operating system releases it by itself.</li>
<li><code>trap … EXIT</code>: registers a command that runs when the script exits (success, error, or SIGTERM), typically used to release the lock. SIGKILL does not let it run.</li>
<li><code>kill -0 PID</code>: asks "is process number <code>PID</code> still alive?" and <strong>kills nothing</strong>. A PID (process ID) is the number the operating system assigns to each running process.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Take the lock</span><span class="lz-d">One deploy at a time per environment. Use <code>flock</code> if present, otherwise create a lock folder with <code>mkdir</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pull the new image</span><span class="lz-d">The old version still runs. <strong>K1 and K2 kill here.</strong></span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Remove the old one</span><span class="lz-d">From this second the site has no container.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Start the new one (run)</span><span class="lz-d"><strong>K3 kills just before this step.</strong></span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Record the running version</span><span class="lz-d">The <code>state</code> file stores the SHA. The next run reads it as "previous" for rollback.</span></div>
</div>
<p>How the drill works: the fake <code>docker</code> from lesson 12.2 gets a switch <code>GIA_CHAM</code> that makes the <code>pull</code> or <code>run</code> step slow by 3 seconds and writes a marker file; the drill program waits for that file and then kills the whole process group of <code>deploy.sh</code>, like a runner vanishing. <code>deploy.sh</code>, <code>smoke.sh</code> and <code>nhan-lenh.sh</code> are <strong>real</strong>; only <code>ssh</code> and <code>docker</code> are fakes (<code>du-an/tap/</code>). The patch for <code>tap/docker</code>:</p>
<pre><code class="language-diff">--- 12.2/tap/docker
+++ 12.3/tap/docker
@@ -10,7 +10,14 @@
 const nghi = (ms) =&gt; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
 const song = (pid) =&gt; { try { process.kill(pid, 0); return true; } catch { return false; } };
 
+// drill: GIA_CHAM=pull|run makes that step 3 seconds slow and writes a marker so the drill program knows when to kill
+const cham = (buoc) =&gt; {
+  if (process.env.GIA_CHAM !== buoc) return;
+  fs.writeFileSync(process.env.GIA_DAU_HIEU, buoc);
+  nghi(3000);
+};
 if (lenh === 'pull') {
+  cham('pull');
   if (!fs.existsSync(anh(a[0]))) { console.error('khong co anh trong kho'); process.exit(1); }
 } else if (lenh === 'rm') {
   const f = so(a.at(-1));
@@ -20,6 +27,7 @@
   while (song(pid)) nghi(50);
   fs.rmSync(f);
 } else if (lenh === 'run') {
+  cham('run');
   const ten = a[a.indexOf('--name') + 1];
   const dang = fs.readdirSync(process.env.GIA_HOP).map((f) =&gt; JSON.parse(fs.readFileSync(&#96;&#36;{process.env.GIA_HOP}/&#36;{f}&#96;, 'utf8')).cong);
   let cong = Number(a[a.indexOf('-p') + 1].split(':')[1]);</code></pre>
<pre><code class="language-javascript">// Drill 2b: the runner dies MIDWAY through a deploy. deploy.sh and nhan-lenh.sh are REAL; ssh and docker are FAKES (du-an/tap).
// Dùng: node 03-chet-giua-deploy.mjs goc   (nhan-lenh.goc.sh)   |   node 03-chet-giua-deploy.mjs va   (nhan-lenh.va.sh)
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const ban = process.argv[2] ?? 'goc';
const tam = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/chet-&#96;);
const sha = (t) =&gt; crypto.createHash('sha1').update(t).digest('hex');
const [A, B] = ['ban-A', 'ban-B'].map(sha);
const repo = 'registry.example/nhom/labflow';
const CONG = 20410;
const nghi = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

for (const d of ['may/state', 'hop', 'khoa', 'viec']) fs.mkdirSync(&#96;&#36;{tam}/&#36;{d}&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/may/registry-repo&#96;, repo);
fs.writeFileSync(&#96;&#36;{tam}/may/port-production&#96;, String(CONG));
fs.writeFileSync(&#96;&#36;{tam}/khoa/production&#96;, 'production');
for (const s of [A, B]) fs.cpSync(&#96;&#36;{D}/app/src&#96;, &#96;&#36;{tam}/kho/&#36;{repo}/&#36;{s}&#96;, { recursive: true });

const moiTruong = (them = {}) =&gt; ({
  ...process.env, PATH: &#96;&#36;{D}/tap:&#36;{process.env.PATH}&#96;,
  GIA_MAY_CHU: &#96;&#36;{D}/may-chu/nhan-lenh.&#36;{ban}.sh&#96;, GIA_KHO: &#96;&#36;{tam}/kho&#96;, GIA_HOP: &#96;&#36;{tam}/hop&#96;,
  GIA_DAU_HIEU: &#96;&#36;{tam}/dau-hieu&#96;, LABFLOW_DIR: &#96;&#36;{tam}/may&#96;, SSH_PRIVATE_KEY: &#96;&#36;{tam}/khoa/production&#96;,
  SSH_KNOWN_HOSTS: '/dev/null', DEPLOY_HOST: 'may-tap', SMOKE_TRIES: '10', SMOKE_WAIT: '0.2',
  APP_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96;, ...them,
});
const gon = (s) =&gt; s.replace(/[0-9a-f]{40}/g, (m) =&gt; &#96;&#36;{m.slice(0, 8)}…&#96;);
const dangChay = async () =&gt; {
  try { return gon((await (await fetch(&#96;http://127.0.0.1:&#36;{CONG}/health&#96;)).json()).version); }
  catch { return 'không ai nghe'; }
};
const deploySync = (s, them) =&gt; spawnSync(&#96;&#36;{D}/app/ci/deploy.sh&#96;, ['production', s], { cwd: &#96;&#36;{tam}/viec&#96;, env: moiTruong(them), encoding: 'utf8', timeout: 20000 });

// run deploy.sh in its own process group, wait until the fake docker reports "now at step X", then kill the whole group
async function killGiua(buoc, tinHieu) {
  fs.rmSync(&#96;&#36;{tam}/dau-hieu&#96;, { force: true });
  const con = spawn(&#96;&#36;{D}/app/ci/deploy.sh&#96;, ['production', B],
    { cwd: &#96;&#36;{tam}/viec&#96;, env: moiTruong({ GIA_CHAM: buoc }), detached: true, stdio: 'ignore' });
  const xong = new Promise((r) =&gt; con.on('exit', r));
  for (let i = 0; i &lt; 250 &amp;&amp; !fs.existsSync(&#96;&#36;{tam}/dau-hieu&#96;); i++) await nghi(20);
  process.kill(-con.pid, tinHieu);
  await xong;
}
const khoaCon = () =&gt; fs.readdirSync(&#96;&#36;{tam}/may/state&#96;).filter((f) =&gt; f.endsWith('.lockd') || f.endsWith('.lock')).join(',') || 'không';
const trangThai = () =&gt; gon(fs.readFileSync(&#96;&#36;{tam}/may/state/production&#96;, 'utf8').trim());

console.log(&#96;bản nhan-lenh: &#36;{ban}   A=&#36;{A.slice(0, 8)} (đang chạy tốt)  B=&#36;{B.slice(0, 8)} (bản mới)&#96;);
try {
  const goc = deploySync(A);
  console.log(&#96;dựng nền: deploy A -&gt; mã thoát &#36;{goc.status}, đang chạy &#36;{await dangChay()}&#96;);

  const kich = [
    ['K1', 'kill SIGTERM lúc kéo ảnh (pull)', 'pull', 'SIGTERM'],
    ['K2', 'kill SIGKILL lúc kéo ảnh (pull)', 'pull', 'SIGKILL'],
  ];
  for (const [id, ten, buoc, tin] of kich) {
    await killGiua(buoc, tin);
    const luc = { chay: await dangChay(), khoa: khoaCon(), tt: trangThai() };
    const lai = deploySync(B);
    console.log(&#96;&#92;n== &#36;{id}: &#36;{ten} ==&#96;);
    console.log(&#96;ngay sau kill : production=&#36;{luc.chay}  khoá còn lại=&#36;{luc.khoa}  state=&#36;{luc.tt}&#96;);
    console.log(&#96;chạy lại deploy B -&gt; mã thoát &#36;{lai.status}, đang chạy &#36;{await dangChay()}&#96;);
    const dat = luc.chay === gon(A) &amp;&amp; lai.status === 0;
    console.log(dat ? &#96;&#36;{id}: ĐẠT&#96; : &#96;&#36;{id}: HỎNG (khoá mồ côi chặn lượt sau, hoặc bản cũ không còn chạy)&#96;);
    ghiKq(&#96;chet-&#36;{id}-&#36;{ban}&#96;, dat, ten);
    if (!dat) { for (const f of fs.readdirSync(&#96;&#36;{tam}/may/state&#96;)) if (f.endsWith('.lockd')) fs.rmSync(&#96;&#36;{tam}/may/state/&#36;{f}&#96;, { recursive: true }); }
    deploySync(A); // put production back on A for the next scenario
  }

  await killGiua('run', 'SIGKILL');
  const luc = { chay: await dangChay(), tt: trangThai() };
  for (const f of fs.readdirSync(&#96;&#36;{tam}/may/state&#96;)) if (f.endsWith('.lockd')) fs.rmSync(&#96;&#36;{tam}/may/state/&#36;{f}&#96;, { recursive: true });
  const tuLanh = deploySync(A);
  console.log('&#92;n== K3: kill SIGKILL sau khi gỡ bản cũ, trước khi bật bản mới ==');
  console.log(&#96;ngay sau kill : production=&#36;{luc.chay}  state=&#36;{luc.tt}&#96;);
  console.log(&#96;chạy lại deploy A (bản ghi trong state) -&gt; mã thoát &#36;{tuLanh.status}, đang chạy &#36;{await dangChay()}&#96;);
  const dat3 = luc.chay === 'không ai nghe' &amp;&amp; luc.tt === gon(A) &amp;&amp; tuLanh.status === 0 &amp;&amp; (await dangChay()) === gon(A);
  console.log(dat3 ? 'K3: ĐẠT (có đường tự lành, nhưng web đã chết trong khoảng giữa)' : 'K3: HỎNG');
  ghiKq(&#96;chet-K3-&#36;{ban}&#96;, dat3, 'kill sau khi gỡ bản cũ');
} finally {
  for (const f of fs.readdirSync(&#96;&#36;{tam}/hop&#96;)) {
    try { execFileSync(&#96;&#36;{D}/tap/docker&#96;, ['rm', '-f', f.replace('.json', '')], { env: moiTruong() }); } catch {}
  }
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Run 1, with <code>nhan-lenh.goc.sh</code> (the lesson 12.2 version):</p>
<div class="out">bản nhan-lenh: goc   A=1ccba934 (đang chạy tốt)  B=7e9d5c7c (bản mới)
dựng nền: deploy A -&gt; mã thoát 0, đang chạy 1ccba934…

== K1: kill SIGTERM lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=không  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 0, đang chạy 7e9d5c7c…
K1: ĐẠT

== K2: kill SIGKILL lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=production.lockd  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 1, đang chạy 1ccba934…
K2: HỎNG (khoá mồ côi chặn lượt sau, hoặc bản cũ không còn chạy)

== K3: kill SIGKILL sau khi gỡ bản cũ, trước khi bật bản mới ==
ngay sau kill : production=không ai nghe  state=1ccba934…
chạy lại deploy A (bản ghi trong state) -&gt; mã thoát 0, đang chạy 1ccba934…
K3: ĐẠT (có đường tự lành, nhưng web đã chết trong khoảng giữa)</div>
<p>K1 (SIGTERM, a polite "please stop") is fine: the old version keeps running, the lock is released (the <code>EXIT</code> trap ran in time), and the next run succeeds. <strong>K2 (SIGKILL, a hard kill that gives no chance to clean up) fails</strong>: the lock folder <code>production.lockd</code> is orphaned, and every later deploy is refused ("another deploy is running") until someone deletes it by hand. This is not a contrived bug: the <code>mkdir</code> fallback branch of the script has no way to tell that the lock owner is dead. On a Linux machine with <code>flock</code> the operating system releases the lock when the process dies, but that branch was <strong>not run here</strong> because the authoring machine (macOS) has no <code>flock</code>. So this is a finding of the drill: a branch of code that had never been tested.</p>
<p>K3 deserves a careful read: killed after the old version is removed and before the new one starts, the <strong>site really is dead</strong> ("nobody is listening") during that gap. The <code>state</code> file still names the old version, so running the deploy again with that SHA heals it. This gap is a consequence of "swap the container" on a single machine, not a script bug. Avoiding it needs two versions running at once (rolling update, blue/green), which the <a href="/courses/kubernetes">kubernetes course</a> will teach. On one VPS, what you can do is know that it exists, keep it short, and have a way to heal.</p>
<p>The fix for K2 writes the lock owner's PID into the lock folder; whoever finds the lock present but the PID dead takes it over. Here is the difference:</p>
<pre><code class="language-diff">--- goc/nhan-lenh.sh
+++ va/nhan-lenh.sh
@@ -29,8 +29,18 @@
   exec 9&gt;"$goc/state/$ten.lock"
   flock -n 9 || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
 else
-  mkdir "$goc/state/$ten.lockd" 2&gt;/dev/null || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
-  trap 'rmdir "$goc/state/$ten.lockd"' EXIT
+  khoa="$goc/state/$ten.lockd"
+  if ! mkdir "$khoa" 2&gt;/dev/null; then
+    # a lock left by a dead process (killed with kill -9) is taken over; if the owner is alive, refuse
+    chu="$(cat "$khoa/pid" 2&gt;/dev/null || echo 0)"
+    if [[ "$chu" =~ ^[0-9]+$ ]] &amp;&amp; [[ "$chu" -gt 0 ]] &amp;&amp; kill -0 "$chu" 2&gt;/dev/null; then
+      echo "dang co lan deploy khac" &gt;&amp;2; exit 75
+    fi
+    rm -rf "$khoa"
+    mkdir "$khoa" 2&gt;/dev/null || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
+  fi
+  echo "$$" &gt; "$khoa/pid"
+  trap 'rm -rf "$khoa"' EXIT
 fi
 
 repo="$(cat "$goc/registry-repo")"</code></pre>
<p>Save it as <code>nhan-lenh.va.sh</code> and run 2:</p>
<div class="out">bản nhan-lenh: va   A=1ccba934 (đang chạy tốt)  B=7e9d5c7c (bản mới)
dựng nền: deploy A -&gt; mã thoát 0, đang chạy 1ccba934…

== K1: kill SIGTERM lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=không  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 0, đang chạy 7e9d5c7c…
K1: ĐẠT

== K2: kill SIGKILL lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=production.lockd  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 0, đang chạy 7e9d5c7c…
K2: ĐẠT

== K3: kill SIGKILL sau khi gỡ bản cũ, trước khi bật bản mới ==
ngay sau kill : production=không ai nghe  state=1ccba934…
chạy lại deploy A (bản ghi trong state) -&gt; mã thoát 0, đang chạy 1ccba934…
K3: ĐẠT (có đường tự lành, nhưng web đã chết trong khoảng giữa)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on <code>retry</code> for every job "to be safe".</strong> Look at K2 and K3: a deploy killed halfway may already have removed the old version. If the runner retries at once, the second run may touch the server before the first released its lock, or write over a half-finished state. For test and lint, running twice gives the same result. For deploy, "run again" is a decision for someone who has looked at <code>/health</code>. A limit of the patch: <code>kill -0</code> on a PID can hit a different process if the operating system has reused that PID. For a small single-server script that is acceptable; at larger scale use <code>flock</code>.</p></div>

<h3>Drill 3: a bad deploy. Four kinds, one table of expectations</h3>
<p>Lesson 12.2 rehearses one kind of failure (a missing route). Here we do four different kinds, each matching something that has happened or easily could:</p>
<table>
<thead><tr><th>#</th><th>Fault switched on</th><th>Expectation written first</th></tr></thead>
<tbody>
<tr><td>H1</td><td>A version that starts and dies at once</td><td>Smoke test fails, rollback to the good version, job red</td></tr>
<tr><td>H2</td><td>A version that runs but <code>/health</code> reports the wrong version (like "production still runs an old build")</td><td>The smoke test asks for the exact SHA so it catches this, rolls back, job red</td></tr>
<tr><td>H3</td><td>A commit that never had an image built</td><td>The pull fails at once and the good version keeps running; the script still goes through the rollback branch (reinstalls the previous version), job red</td></tr>
<tr><td>H4</td><td>A bad version, and the previous version's image was already cleaned from the registry</td><td>Rollback fails too, prints "call the on-call person", job red</td></tr>
</tbody>
</table>
<p>The real programs used: <code>deploy.sh</code>, <code>smoke.sh</code> (asks whether <code>/health</code> reports the right SHA, then calls three core routes) and <code>nhan-lenh.va.sh</code>. The server and the image registry are still fakes.</p>
<pre><code class="language-javascript">// Drill 3: deliberately push four kinds of bad versions. deploy.sh, smoke.sh, nhan-lenh.va.sh are REAL; ssh and docker are FAKES (du-an/tap).
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const tam = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/hong-&#96;);
const sha = (t) =&gt; crypto.createHash('sha1').update(t).digest('hex');
const repo = 'registry.example/nhom/labflow';
const CONG = 20411;
const ngan = (s) =&gt; s.replace(/[0-9a-f]{40}/g, (m) =&gt; &#96;&#36;{m.slice(0, 8)}…&#96;);

for (const d of ['may/state', 'hop', 'khoa', 'viec']) fs.mkdirSync(&#96;&#36;{tam}/&#36;{d}&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/may/registry-repo&#96;, repo);
fs.writeFileSync(&#96;&#36;{tam}/may/port-production&#96;, String(CONG));
fs.writeFileSync(&#96;&#36;{tam}/khoa/production&#96;, 'production');
const dung = (ten, sua = (x) =&gt; x) =&gt; { // "build the image" = copy the code into the fake registry, optionally editing server.mjs
  const s = sha(ten); const d = &#96;&#36;{tam}/kho/&#36;{repo}/&#36;{s}&#96;;
  fs.cpSync(&#96;&#36;{D}/app/src&#96;, d, { recursive: true });
  fs.writeFileSync(&#96;&#36;{d}/server.mjs&#96;, sua(fs.readFileSync(&#96;&#36;{d}/server.mjs&#96;, 'utf8')));
  return s;
};
const tot = dung('tot');
const chet = dung('chet-ngay-khi-bat', () =&gt; 'process.exit(1);&#92;n');
const buCu = dung('bao-sai-ban', (x) =&gt; x.replace("process.env.APP_VERSION ?? 'dev'", "'phien-ban-cu'"));
const chuaDung = sha('chua-tung-dung-anh'); // a commit that never had an image in the registry

const env = () =&gt; ({ ...process.env, PATH: &#96;&#36;{D}/tap:&#36;{process.env.PATH}&#96;, GIA_MAY_CHU: &#96;&#36;{D}/may-chu/nhan-lenh.va.sh&#96;,
  GIA_KHO: &#96;&#36;{tam}/kho&#96;, GIA_HOP: &#96;&#36;{tam}/hop&#96;, LABFLOW_DIR: &#96;&#36;{tam}/may&#96;, SSH_PRIVATE_KEY: &#96;&#36;{tam}/khoa/production&#96;,
  SSH_KNOWN_HOSTS: '/dev/null', DEPLOY_HOST: 'may-tap', SMOKE_TRIES: '4', SMOKE_WAIT: '0.2', APP_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96; });
const deploy = (s) =&gt; spawnSync(&#96;&#36;{D}/app/ci/deploy.sh&#96;, ['production', s], { cwd: &#96;&#36;{tam}/viec&#96;, env: env(), encoding: 'utf8', timeout: 20000 });
const dangChay = async () =&gt; {
  try { return ngan((await (await fetch(&#96;http://127.0.0.1:&#36;{CONG}/health&#96;)).json()).version); } catch { return 'không ai nghe'; }
};

const kich = [
  ['H1', 'bản bật lên rồi chết ngay', chet, 'DA QUAY LUI'],
  ['H2', 'bản chạy nhưng báo sai phiên bản (build cũ)', buCu, 'DA QUAY LUI'],
  ['H3', 'commit chưa từng dựng ảnh', chuaDung, null],
  ['H4', 'bản hỏng, mà ảnh bản trước đã bị dọn khỏi kho', buCu, 'QUAY LUI CUNG HONG'],
];
console.log(&#96;bản tốt = &#36;{tot.slice(0, 8)}…  (mỗi kịch bản bắt đầu từ production is running the good version)&#96;);
try {
  for (const [id, ten, s, mong] of kich) {
    deploy(tot); // production is running the good version
    if (id === 'H4') fs.rmSync(&#96;&#36;{tam}/kho/&#36;{repo}/&#36;{tot}&#96;, { recursive: true }); // the registry cleanup removed the good version's image
    const r = deploy(s);
    const dong = ngan(r.stdout + r.stderr).trim().split('&#92;n');
    const cuoi = dong.slice(-2).join(' | ');
    const sau = await dangChay();
    const khopLoi = mong === null ? true : cuoi.includes(mong);
    const dat = r.status === 1 &amp;&amp; khopLoi;
    console.log(&#96;&#92;n== &#36;{id}: &#36;{ten} ==&#96;);
    console.log(&#96;job: mã thoát &#36;{r.status} &#36;{r.status === 0 ? '(XANH — sai!)' : '(đỏ)'}&#96;);
    console.log(&#96;dòng cuối: &#36;{cuoi}&#96;);
    console.log(&#96;production sau đó: &#36;{sau}&#96;);
    console.log(&#96;&#36;{id}: &#36;{dat ? 'ĐẠT' : 'HỎNG'}&#96;);
    ghiKq(&#96;deploy-&#36;{id}&#96;, dat, ten);
  }
} finally {
  for (const f of fs.readdirSync(&#96;&#36;{tam}/hop&#96;)) {
    try { execFileSync(&#96;&#36;{D}/tap/docker&#96;, ['rm', '-f', f.replace('.json', '')], { env: env() }); } catch {}
  }
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">bản tốt = ac571013…  (mỗi kịch bản bắt đầu từ production đang chạy bản tốt)

== H1: bản bật lên rồi chết ngay ==
job: mã thoát 1 (đỏ)
dòng cuối: SMOKE OK | DA QUAY LUI (job van DO)
production sau đó: ac571013…
H1: ĐẠT

== H2: bản chạy nhưng báo sai phiên bản (build cũ) ==
job: mã thoát 1 (đỏ)
dòng cuối: SMOKE OK | DA QUAY LUI (job van DO)
production sau đó: ac571013…
H2: ĐẠT

== H3: commit chưa từng dựng ảnh ==
job: mã thoát 1 (đỏ)
dòng cuối: DA QUAY LUI (job van DO) | khong co anh trong kho
production sau đó: ac571013…
H3: ĐẠT

== H4: bản hỏng, mà ảnh bản trước đã bị dọn khỏi kho ==
job: mã thoát 1 (đỏ)
dòng cuối: QUAY LUI CUNG HONG: goi nguoi truc | khong co anh trong kho
production sau đó: phien-ban-cu
H4: ĐẠT</div>
<p>Read the result carefully. All four are "ĐẠT" (pass) against the expectations written first, but H4 is not good news: the last line <code>QUAY LUI CUNG HONG: goi nguoi truc</code> means production <strong>is running the bad version</strong> (<code>phien-ban-cu</code>) and only a human can rescue it. The pipeline did its job (loud, red) but could not heal itself. The root cause is outside the pipeline: a registry cleanup policy deleted the previous image. The rule to put in the README: <strong>the registry must keep at least the last two deployed versions</strong>; registries and retention were covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">lesson 10.5</a>.</p>
<p>The last two lines of each scenario must be read in time order, because the program prints only the last two lines:</p>
<ul>
<li><strong>H1, H2: <code>SMOKE OK | DA QUAY LUI</code>.</strong> <code>SMOKE HONG</code> appeared in the <em>first</em> smoke run (on the new version, before the rollback), so it lies outside the last two lines. The <em>second</em> smoke run happens after the rollback, on the previous version, and prints <code>SMOKE OK</code>. The full H1 log in order: <code>SMOKE HONG: /health khong bao dung ban</code>, <code>HONG: quay lui production ve ac571013</code>, three <code>200 …</code> lines, <code>SMOKE OK</code>, <code>DA QUAY LUI (job van DO)</code>.</li>
<li><strong>H3: <code>DA QUAY LUI (job van DO) | khong co anh trong kho</code>, although nothing was removed.</strong> <code>deploy.sh</code> does not tell "the new version started and then failed" apart from "the image could not be pulled": when the server returns a non-zero code it takes the rollback branch and redeploys the previous version. In H3 the previous version is the one already running, so the consequence is that the good version's container is recreated (the site may blink for a few seconds); it is not "the site is not touched at all". The line <code>khong co anh trong kho</code> ("no image in the registry") is the error message of the failed pull, which happened <em>first</em>, but the program appends error output (stderr) after normal output, so it lands last.</li>
</ul>
<p>Notice also H2 and H3: "the job is red even though the rollback finished" is <strong>on purpose</strong>. If the job went green after rolling back, the team would never learn the new version is bad and would keep pushing it.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab, Jenkins, Docker or real server) — on your machine you should see:</strong> on the lab's staging environment, create a commit that removes the <code>/api/phong</code> route (rename the route in <code>src/server.mjs</code>) and let the pipeline reach <code>deploy-staging</code> (GitLab) or the deploy job (Jenkins). The job must be <strong>red</strong>, its log must contain, in order, <code>SMOKE HONG: route cot loi</code> (the first smoke run, on the new version), <code>HONG: quay lui …</code>, then <code>SMOKE OK</code> (the smoke run after the rollback) and <code>DA QUAY LUI (job van DO)</code>, and <code>curl</code> on staging's <code>/health</code> must return the SHA of the previous good version. <strong>Done when:</strong> the report has three things: a screenshot of the red job, the rollback log line, and the <code>curl</code> result afterwards.</p></div>

<h3>Measure: the build-time table, and why one run is not a measurement</h3>
<p>"The pipeline is slow" is not information. Acceptance needs three separate numbers: <strong>queue time</strong> (the job is ready but no runner has taken it), the <strong>run time</strong> of each job, and the <strong>time of the whole pipeline</strong>, which equals the longest chain through dependent jobs rather than the sum. How to take each number from the GitLab and Jenkins APIs is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">lesson 10.3</a>, and the before/after measurement is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">lesson 11.3</a>. This lesson adds what is missing: computing the <strong>critical path</strong> from the configuration file itself, and setting a <strong>budget</strong> so "pass" has a meaning.</p>
<p>Analogy: a party with four dishes. With one cook, the time is the sum of the four. With two cooks, it is the longest dish plus whatever must be made after it. "Add more cooks to go faster" is only true when the slowest dish is not at the end of a chain.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Critical path</span><span class="lz-t">test (≈ 2.2 s)</span><span class="lz-d">Runs first. <code>test[1]</code> and <code>test[2]</code> run in parallel, so together they still take ≈ 2.2 s.</span></div>
<div class="lz-step"><span class="lz-k">Critical path</span><span class="lz-t">build-image (120 s, assumed)</span><span class="lz-d">Waits only for <code>test</code> (thanks to <code>needs</code>), not for <code>lint</code>.</span></div>
<div class="lz-step"><span class="lz-k">Critical path</span><span class="lz-t">deploy-staging (30 s, assumed)</span><span class="lz-d">Waits for <code>build-image</code> to finish.</span></div>
<div class="lz-step"><span class="lz-k">In parallel</span><span class="lz-t">lint (90 s, assumed)</span><span class="lz-d">Runs beside <code>test</code> and <code>build-image</code> and finishes before <code>build-image</code> does, so it does not lengthen the total.</span></div>
</div>
<p><strong>The sum, written out.</strong> Critical path: 2.2 + 120 + 30 = <strong>152.2 seconds</strong>. Running one job at a time: 2.2 + 2.2 + 90 + 120 + 30 = <strong>244.4 seconds</strong>. These are exactly two cells of table B below (under <code>needs</code> with 2 or unlimited runners, and sequential). Note "unlimited runners" is no faster than 2 runners here, because the chain <code>test</code> → <code>build-image</code> → <code>deploy-staging</code> must go in order.</p>
<pre><code class="language-javascript">// Build-time table: MEASURE the steps that run on this machine, then COMPUTE the whole pipeline time from .gitlab-ci.va.yml itself.
// Usage: node 05-do-thoi-gian.mjs [job-name=seconds ...]   (jobs that cannot be measured get assumed values, printed clearly as assumptions)
//       node 05-do-thoi-gian.mjs --that=&lt;so-giay&gt;        (you measured the REAL pipeline: enter its median, the report will show ✓ instead of ⚠)
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const doiSo = process.argv.slice(2);
const that = doiSo.find((a) =&gt; a.startsWith('--that='));
const GIA_DINH = Object.fromEntries(doiSo.filter((a) =&gt; !a.startsWith('--')).map((a) =&gt; a.split('=')).map(([k, v]) =&gt; [k, Number(v) * 1000]));
const SO_LAN = 5;
const sh = (lenh, doiSo, them = {}) =&gt; {
  const r = spawnSync(lenh, doiSo, { cwd: &#96;&#36;{D}/app&#96;, env: { ...process.env, ...them }, encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) throw new Error(&#96;&#36;{lenh} &#36;{doiSo.join(' ')} thoát &#36;{r.status}&#92;n&#36;{r.stdout}&#36;{r.stderr}&#96;);
};
const buoc = {
  'test.sh': () =&gt; sh('./ci/test.sh', []),
  'smoke.sh': () =&gt; sh('./ci/smoke.sh', [], { PORT: '20412' }),
  'smoke.sh (SMOKE_WAIT=0.2)': () =&gt; sh('./ci/smoke.sh', [], { PORT: '20412', SMOKE_WAIT: '0.2' }),
  'shellcheck': () =&gt; sh('shellcheck', fs.readdirSync(&#96;&#36;{D}/app/ci&#96;).map((f) =&gt; &#96;ci/&#36;{f}&#96;)),
  'scan.sh (thư mục)': () =&gt; sh('./ci/scan.sh', ['.']),
};
const trungVi = (a) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.floor(a.length / 2)];
const mau = {};
console.log('Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác. 1 lượt chạy nóng máy bị bỏ, rồi', SO_LAN, 'lượt đo.');
console.log('bước                 | min ms | trung vị ms | max ms');
for (const [ten, chay] of Object.entries(buoc)) {
  chay(); // warm-up run: fills the disk cache, not counted
  const ms = [];
  for (let i = 0; i &lt; SO_LAN; i++) { const t = performance.now(); chay(); ms.push(Math.round(performance.now() - t)); }
  mau[ten] = ms;
  console.log(&#96;&#36;{ten.padEnd(21)}| &#36;{String(Math.min(...ms)).padStart(6)} | &#36;{String(trungVi(ms)).padStart(11)} | &#36;{String(Math.max(...ms)).padStart(6)}&#96;);
}
const tv = (t) =&gt; trungVi(mau[t]);

// ---- build the job list of the main-branch pipeline from .gitlab-ci.va.yml ----
const doc = yaml.load(fs.readFileSync(&#96;&#36;{D}/app/.gitlab-ci.va.yml&#96;, 'utf8'));
const mauCI = yaml.load(fs.readFileSync(&#96;&#36;{D}/ci-templates/labflow-mau.yml&#96;, 'utf8'));
const gop = (j) =&gt; Object.assign({}, ...[j.extends ?? []].flat().map((e) =&gt; mauCI[e] ?? {}), j);
const thoiGianJob = { test: tv('test.sh') + tv('smoke.sh'), lint: tv('shellcheck') };
const jobs = []; const choNguoi = [];
for (const [ten, j0] of Object.entries(doc)) {
  if (['include', 'workflow', 'stages', 'default'].includes(ten) || ten.startsWith('.')) continue;
  const j = gop(j0); const luat = j.rules ?? [];
  if (luat.length &amp;&amp; luat.every((r) =&gt; String(r.if).includes('merge_request_event'))) continue; // runs only on MRs
  if (luat.some((r) =&gt; r.when === 'manual')) { choNguoi.push(ten); continue; }
  const n = j.parallel?.matrix ? j.parallel.matrix.reduce((s, m) =&gt; s + Object.values(m).reduce((p, v) =&gt; p * v.length, 1), 0) : 1;
  for (let i = 0; i &lt; n; i++) jobs.push({ ten: n &gt; 1 ? &#96;&#36;{ten}[&#36;{i + 1}]&#96; : ten, goc: ten, stage: doc.stages.indexOf(j.stage), needs: j.needs });
}
const dep = (j, cheDo) =&gt; (cheDo === 'stages' || j.needs === undefined)
  ? jobs.filter((x) =&gt; x.stage &lt; j.stage)
  : jobs.filter((x) =&gt; j.needs.includes(x.goc));
// scheduling: R runners, a job is ready when all its dependencies are done; lower stages first
function xepLich(dur, cheDo, R) {
  const xong = {}; const chay = []; let t = 0; const cho = new Set(jobs);
  while (cho.size || chay.length) {
    for (const j of [...cho].sort((a, b) =&gt; a.stage - b.stage)) {
      if (chay.length &lt; R &amp;&amp; dep(j, cheDo).every((d) =&gt; d.ten in xong)) { chay.push({ j, het: t + (dur[j.goc] ?? 0) }); cho.delete(j); }
    }
    chay.sort((a, b) =&gt; a.het - b.het);
    const c = chay.shift(); if (!c) break; t = c.het; xong[c.j.ten] = t;
  }
  return t;
}
const giay = (ms) =&gt; (ms / 1000).toFixed(1).padStart(6);
function bang(tieuDe, dur) {
  console.log(&#96;&#92;n&#36;{tieuDe}&#96;);
  console.log('cách chạy               | 1 runner | 2 runner | vô hạn runner');
  const tong = jobs.reduce((s, j) =&gt; s + (dur[j.goc] ?? 0), 0);
  console.log(&#96;&#36;{'tuần tự hoàn toàn'.padEnd(24)}| &#36;{giay(tong)}s | &#36;{giay(tong)}s | &#36;{giay(tong)}s&#96;);
  for (const cd of ['stages', 'needs']) console.log(&#96;&#36;{(cd === 'stages' ? 'theo stages (bỏ needs)' : 'theo needs (như tệp)').padEnd(24)}| &#36;{[1, 2, 99].map((r) =&gt; giay(xepLich(dur, cd, r)) + 's').join(' | ')}&#96;);
}
console.log('&#92;nMÔ PHỎNG (không phải GitLab thật) — thứ tự job theo needs/stages ở docs.gitlab.com/ci/yaml; BỎ QUA: kéo ảnh, cache, thời gian chờ runner nhận job');
console.log(&#96;job trên nhánh chính: &#36;{jobs.map((j) =&gt; j.ten).join(', ')}; chờ người bấm (không tính): &#36;{choNguoi.join(', ')}&#96;);
bang('A. CHỈ phần đã đo (job chưa đo tính 0 giây — chưa phải thời gian pipeline thật)', thoiGianJob);
const gia = { ...thoiGianJob, ...GIA_DINH };
if (Object.keys(GIA_DINH).length) {
  console.log(&#96;&#92;nGIẢ ĐỊNH tự đặt để tập tính (KHÔNG phải số đo): &#36;{Object.entries(GIA_DINH).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v / 1000}s&#96;).join(', ')}&#96;);
  bang('B. đã đo + giả định', gia);
  const ngan = 600000, tg = xepLich(gia, 'needs', 2);
  console.log(&#96;&#92;nngân sách ví dụ: pipeline nhánh chính ≤ &#36;{ngan / 1000}s với 2 runner (số đề ra để tập, không phải chuẩn) -&gt; &#36;{tg &lt;= ngan ? 'ĐẠT' : 'VƯỢT'} (&#36;{giay(tg).trim()}s)&#96;);
  ghiKq('do-ngan-sach', tg &lt;= ngan, &#96;tính &#36;{giay(tg).trim()}s so với &#36;{ngan / 1000}s&#96;, true); // true = based on assumed numbers
}
if (that) { // your real pipeline measurement (median, seconds) against the budget
  const ngan = 600, tg = Number(that.slice(7));
  console.log(&#96;
SỐ ĐO THẬT do bạn nhập: &#36;{tg}s so với ngân sách &#36;{ngan}s -&gt; &#36;{tg &lt;= ngan ? 'ĐẠT' : 'VƯỢT'}&#96;);
  ghiKq('do-ngan-sach', tg &lt;= ngan, &#96;đo thật &#36;{tg}s so với &#36;{ngan}s&#96;, false);
}</code></pre>
<p>The program does two separate things. Job 1 is a <strong>real measurement</strong> of four commands that exist in the pipeline and that the authoring machine can run (<code>test.sh</code>, <code>smoke.sh</code>, <code>shellcheck</code>, <code>scan.sh</code> on a folder): drop one warm-up run, then measure 5 runs and print minimum, median, maximum. Job 2 is a <strong>simulation</strong> (not real GitLab) of the job order under <code>needs</code> or under <code>stages</code> with 1, 2 or unlimited runners. It ignores image pulls, cache and the time a runner takes to accept a job. Jobs that cannot be measured here (<code>build-image</code>, <code>deploy-staging</code>, and the real <code>lint</code>, which has to install shellcheck) get <strong>assumed values you set yourself</strong> on the command line, and that table is labelled "measured + assumptions".</p>
<div class="out">Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác. 1 lượt chạy nóng máy bị bỏ, rồi 5 lượt đo.
bước                 | min ms | trung vị ms | max ms
test.sh              |    111 |         112 |    116
smoke.sh             |   2072 |        2077 |   2083
smoke.sh (SMOKE_WAIT=0.2)|    273 |         274 |    284
shellcheck           |     62 |          66 |     69
scan.sh (thư mục)    |     31 |          32 |     33

MÔ PHỎNG (không phải GitLab thật) — thứ tự job theo needs/stages ở docs.gitlab.com/ci/yaml; BỎ QUA: kéo ảnh, cache, thời gian chờ runner nhận job
job trên nhánh chính: test[1], test[2], lint, build-image, deploy-staging; chờ người bấm (không tính): deploy-production

A. CHỈ phần đã đo (job chưa đo tính 0 giây — chưa phải thời gian pipeline thật)
cách chạy               | 1 runner | 2 runner | vô hạn runner
tuần tự hoàn toàn       |    4.4s |    4.4s |    4.4s
theo stages (bỏ needs)  |    4.4s |    2.3s |    2.2s
theo needs (như tệp)    |    4.4s |    2.3s |    2.2s

GIẢ ĐỊNH tự đặt để tập tính (KHÔNG phải số đo): build-image=120s, deploy-staging=30s, lint=90s

B. đã đo + giả định
cách chạy               | 1 runner | 2 runner | vô hạn runner
tuần tự hoàn toàn       |  244.4s |  244.4s |  244.4s
theo stages (bỏ needs)  |  244.4s |  242.2s |  240.0s
theo needs (như tệp)    |  244.4s |  152.2s |  152.2s

ngân sách ví dụ: pipeline nhánh chính ≤ 600s với 2 runner (số đề ra để tập, không phải chuẩn) -&gt; ĐẠT (152.2s)</div>
<p>What this table can tell you:</p>
<ul>
<li><strong>The real measurement shows one wasteful spot.</strong> <code>smoke.sh</code> takes about two seconds although it only calls a few routes, because its wait loop sleeps a fixed 2 seconds between polls. Run with <code>SMOKE_WAIT=0.2</code> (a variable the script already supports) the median drops to about 0.27 seconds on the authoring machine. That is a proper before/after measurement: change one thing, measure the same way. But it saves time on <em>this machine, in this step</em>; do not say "the pipeline got faster" before you have measured the whole pipeline.</li>
<li><strong>Table A (measured parts only)</strong> is so small that the model cannot tell the ways of running apart. Draw no conclusion from it. It only proves the program runs.</li>
<li><strong>Table B (measured + assumptions)</strong> is where the difference shows. Assume <code>lint</code> is slow (90 seconds, because in CI it has to install shellcheck): under <code>stages</code>, <code>build-image</code> must wait for <code>lint</code> too, so the total is about 242 seconds; under <code>needs</code>, <code>build-image</code> waits only for <code>test</code>, so the total is about 152 seconds. <strong>But with 1 runner both ways are equal (244 seconds).</strong> <code>needs</code> opens the possibility of running in parallel; it does not create runners.</li>
<li>Check against the sum under the diagram: the 152.2 seconds in table B is 2.2 + 120 + 30; the 90-second <code>lint</code> runs alongside and finishes before <code>build-image</code> does, so it is not in the total. Cutting <code>lint</code> to 10 seconds would not change 152.2: it is not on the critical path.</li>
</ul>
<p>The last line is the gate: the budget "main-branch pipeline ≤ 600 seconds with 2 runners" is <strong>a number I set so you can practise</strong>, not an industry standard. Your team sets its own budget and writes it in the README. When the budget is exceeded, the table tells you which job is worth optimising: only a job on the critical path shortens the total.</p>
<p>For your real pipeline, fill the table below with numbers from GitLab or Jenkins, at least 5 runs, same branch, same cache conditions (or note which runs had a cold cache):</p>
<table>
<thead><tr><th>Job</th><th>Run 1</th><th>Run 2</th><th>Run 3</th><th>Run 4</th><th>Run 5</th><th>Median</th><th>Queue wait</th></tr></thead>
<tbody>
<tr><td><code>test</code></td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td><code>build-image</code></td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>Whole pipeline</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>—</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — measuring once and putting the number on your CV.</strong> One run is affected by a warm or cold cache, a busy machine, the network, the queue. Even five runs are too few to talk about "the slowest percent"; the median plus the minimum–maximum range is the honest level. When you compare two ways, measure them interleaved and change exactly one thing, as lesson 11.3 did.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab or Jenkins) — on your machine you should see:</strong> every job on a GitLab pipeline page shows its run time; the API returns two fields, <code>duration</code> and <code>queued_duration</code> (lesson 10.3 has a ready-made script). Jenkins returns build durations through a job's JSON API. Fill the table above from the 5 most recent pipelines of the main branch. <strong>Done when:</strong> the table has all 5 runs for every job, has the median, and you can point out which job is on the critical path. Then enter the whole-pipeline median (seconds) so the report turns N5 from ⚠ into ✓ or ✗: <code>node 05-do-thoi-gian.mjs --that=&lt;seconds&gt;</code>.</p></div>

<h3>Write: the README for the person taking over, and why it needs a test</h3>
<p>The person taking over (a teammate, the operations team, or you in six months) needs to answer five questions without calling you: <strong>where does it run and how; where to look when it breaks; where the secrets live (names, not values); how to roll back; what was tried and when</strong>. Lesson 11.3 taught a README for a job-hunting portfolio; a handover README differs in that it must be <em>correct</em>, because someone will follow it at 2 a.m. The only way a README does not lie is to let a machine check it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git</span><span class="lz-v">The repo holds <code>.gitlab-ci.yml</code>, <code>Jenkinsfile</code>, <code>ci/*.sh</code> and the README. Every pipeline change goes through review like code.</span></div>
<div class="lz-layer"><span class="lz-k">CI platform</span><span class="lz-v">GitLab CI (<code>.gitlab-ci.yml</code>) and Jenkins (<code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code>) run the same set of <code>ci/</code> scripts.</span></div>
<div class="lz-layer"><span class="lz-k">Runner / agent</span><span class="lz-v">The machine that executes. If it dies, builds retry by themselves, deploys do not.</span></div>
<div class="lz-layer"><span class="lz-k">Server</span><span class="lz-v"><code>nhan-lenh.sh</code> forces each key to touch only its own environment and holds one lock per environment.</span></div>
<div class="lz-layer"><span class="lz-k">After deploy</span><span class="lz-v">The smoke test asks for the exact SHA. If it fails, roll back, and the job stays red. If the rollback fails, call a human.</span></div>
</div>
<p>The table above is the one-page diagram. Inside the README we put a <strong>Mermaid</strong> diagram (a language that draws diagrams from text; GitLab and GitHub render it when showing Markdown). The authoring machine cannot check Mermaid syntax, so the diagram in the README below uses only the simplest <code>flowchart</code> type; view it on GitLab to be sure it renders.</p>
<p>The README written in a hurry, from memory (<code>ban-giao/README.v1.md</code>):</p>
<pre><code class="language-text"># LabFlow CI/CD

Pipeline cho LabFlow trên Jenkins và GitLab CI.

## Chạy thử ở máy
Chạy &#96;ci/test.sh&#96; rồi &#96;ci/smoke.sh&#96;.

## Bí mật và biến
| Tên | Dùng ở đâu |
|---|---|
| &#96;SSH_PRIVATE_KEY&#96; | deploy |
| &#96;DEPLOY_HOST&#96; | deploy |

## Quay lui
Chạy &#96;ci/rollback.sh&#96; để về bản trước.</code></pre>
<p>The checker looks at four things: all required sections are present and a drill date is recorded; every path written in backticks exists; <strong>both directions</strong> between the README and the real configuration (which variables the README lists, and which variables the configuration uses: <code>&#36;{NAME:?}</code> in <code>ci/*.sh</code> and <code>credentialsId</code> in the Jenkinsfiles); and the real gitleaks scans the README folder in case a secret value was pasted by accident.</p>
<pre><code class="language-javascript">// Check the handover README against reality: paths exist, variables exist, all sections present, no leaked secret.
// Dùng: node 06-soat-ban-giao.mjs README.v1.md | README.md
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const D = import.meta.dirname;
const tep = process.argv[2] ?? 'README.md';
const md = fs.readFileSync(&#96;&#36;{D}/ban-giao/&#36;{tep}&#96;, 'utf8');
const loi = [];

// 1. all sections present
for (const muc of ['Sơ đồ', 'Chạy thử ở máy', 'Bí mật và biến', 'Khi hỏng', 'Quay lui', 'Liên hệ'])
  if (!new RegExp(&#96;^## .*&#36;{muc}&#96;, 'm').test(md)) loi.push(&#96;thiếu mục "&#36;{muc}"&#96;);
if (!/&#92;d{4}-&#92;d{2}-&#92;d{2}/.test(md)) loi.push('không ghi ngày diễn tập gần nhất');

// 2. every path written in &#96;…&#96; must exist
const co = (p) =&gt; ['app', '.', 'may-chu'].some((g) =&gt; fs.existsSync(&#96;&#36;{D}/du-an/&#36;{g}/&#36;{p}&#96;));
for (const m of md.matchAll(/&#96;([&#92;w./-]+&#92;.(?:sh|ya?ml|mjs)|Jenkinsfile(?:&#92;.&#92;w+)?)&#96;/g))
  if (!co(m[1])) loi.push(&#96;đường dẫn không tồn tại: &#36;{m[1]}&#96;);

// 3. variables: README → reality, and reality → README
const ghiTrongTaiLieu = new Set([...md.matchAll(/^&#92;| &#96;([^&#96;]+)&#96; &#92;|/gm)].map((m) =&gt; m[1]));
const dungThat = new Set();
for (const f of fs.readdirSync(&#96;&#36;{D}/du-an/app/ci&#96;).filter((x) =&gt; x.endsWith('.sh')))
  for (const m of fs.readFileSync(&#96;&#36;{D}/du-an/app/ci/&#36;{f}&#96;, 'utf8').matchAll(/&#92;$&#92;{([A-Z][A-Z_]+):&#92;?/g)) dungThat.add(m[1]);
for (const f of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const t = fs.readFileSync(&#96;&#36;{D}/du-an/&#36;{f}&#96;, 'utf8');
  for (const m of t.matchAll(/credentialsId:&#92;s*'([^']+)'/g)) dungThat.add(m[1]);
}
for (const t of dungThat) if (!ghiTrongTaiLieu.has(t)) loi.push(&#96;cấu hình dùng "&#36;{t}" mà README không ghi&#96;);
for (const t of ghiTrongTaiLieu) if (!dungThat.has(t)) loi.push(&#96;README ghi "&#36;{t}" mà cấu hình không dùng&#96;);

// 4. no leaked secret: the REAL gitleaks scans the README folder
const g = spawnSync('gitleaks', ['dir', &#96;&#36;{D}/ban-giao&#96;, '--redact', '--no-banner', '--no-color', '--exit-code', '3', '-l', 'error'], { encoding: 'utf8' });
if (g.status === 3) loi.push('gitleaks thấy chuỗi giống bí mật trong thư mục ban-giao');

console.log(&#96;soát &#36;{tep}: &#36;{dungThat.size} tên biến/credentials dùng thật, &#36;{ghiTrongTaiLieu.size} tên được ghi&#96;);
for (const l of loi) console.log(&#96;  ✗ &#36;{l}&#96;);
console.log(loi.length ? &#96;KẾT QUẢ: &#36;{loi.length} chỗ README nói sai hoặc thiếu&#96; : 'KẾT QUẢ: README khớp với cấu hình');
ghiKq(&#96;ban-giao-&#36;{tep.replace('.md', '')}&#96;, loi.length === 0, 'README khớp thực tế');</code></pre>
<div class="out">soát README.v1.md: 8 tên biến/credentials dùng thật, 2 tên được ghi
  ✗ thiếu mục "Sơ đồ"
  ✗ thiếu mục "Khi hỏng"
  ✗ thiếu mục "Liên hệ"
  ✗ không ghi ngày diễn tập gần nhất
  ✗ đường dẫn không tồn tại: ci/rollback.sh
  ✗ cấu hình dùng "SSH_KNOWN_HOSTS" mà README không ghi
  ✗ cấu hình dùng "APP_URL" mà README không ghi
  ✗ cấu hình dùng "ghcr-push" mà README không ghi
  ✗ cấu hình dùng "ghcr-read" mà README không ghi
  ✗ cấu hình dùng "labflow-vps-key" mà README không ghi
  ✗ cấu hình dùng "labflow-known-hosts" mà README không ghi
KẾT QUẢ: 11 chỗ README nói sai hoặc thiếu</div>
<p>A README that short is already wrong in eleven places, and the most dangerous is <code>ci/rollback.sh</code>: the file does not exist, yet the README tells the on-call person to run it at exactly the moment things are broken. The rewrite, complete and built from the real configuration:</p>
<pre><code class="language-text"># LabFlow CI/CD — tài liệu bàn giao

Cùng một ứng dụng, hai nền CI: GitLab CI (&#96;.gitlab-ci.yml&#96;) và Jenkins (&#96;Jenkinsfile&#96;, &#96;Jenkinsfile.deploy&#96;).
Diễn tập gần nhất: 2026-12-09 (bí mật lộ, runner chết giữa deploy, bản deploy hỏng).

## Sơ đồ

&#96;&#96;&#96;mermaid
flowchart LR
  MR["Merge request"] --&gt; T["test + lint"]
  T --&gt; B["build-image: dựng, bật thử, quét, đẩy"]
  B --&gt; S["deploy-staging tự động"]
  S --&gt; P["deploy-production: người có quyền bấm"]
  P --&gt; V["smoke test hỏi đúng bản, hỏng thì quay lui"]
&#96;&#96;&#96;

## Chạy thử ở máy

&#96;&#96;&#96;bash
./ci/test.sh
./ci/smoke.sh
&#96;&#96;&#96;

## Bí mật và biến
Chỉ ghi TÊN. Giá trị nằm ở kho biến của GitLab hoặc credentials của Jenkins, không nằm trong repo.

| Tên | Nằm ở đâu | Dùng ở đâu |
|---|---|---|
| &#96;SSH_PRIVATE_KEY&#96; | GitLab: biến kiểu File theo scope | &#96;ci/deploy.sh&#96; |
| &#96;SSH_KNOWN_HOSTS&#96; | GitLab: biến kiểu File | &#96;ci/deploy.sh&#96; |
| &#96;DEPLOY_HOST&#96; | GitLab: biến; Jenkins: &#96;environment&#96; | &#96;ci/deploy.sh&#96; |
| &#96;APP_URL&#96; | GitLab: biến theo scope; Jenkins: &#96;environment&#96; | &#96;ci/deploy.sh&#96;, &#96;ci/smoke.sh&#96; |
| &#96;labflow-vps-key&#96; | Jenkins credentials (folder labflow-deploy) | &#96;Jenkinsfile.deploy&#96; |
| &#96;labflow-known-hosts&#96; | Jenkins credentials (folder labflow-deploy) | &#96;Jenkinsfile.deploy&#96; |
| &#96;ghcr-push&#96; | Jenkins credentials | &#96;Jenkinsfile&#96; (stage build) |
| &#96;ghcr-read&#96; | Jenkins credentials | &#96;Jenkinsfile&#96; (stage scan) |

Xoay khoá: tạo khoá mới, cập nhật biến hoặc credentials, chạy lại một lượt deploy staging, rồi thu hồi khoá cũ.

## Khi hỏng
- Pipeline đỏ ở deploy: đọc dòng cuối của &#96;ci/deploy.sh&#96;. &#96;DA QUAY LUI&#96; nghĩa là web đã về bản trước, job đỏ là cố ý.
- &#96;QUAY LUI CUNG HONG: goi nguoi truc&#96; nghĩa là bản trước cũng không chạy được: gọi người trực ngay.
- Runner hoặc agent chết giữa chừng: job build và test tự chạy lại; job deploy KHÔNG tự chạy lại, người trực kiểm &#96;/health&#96; rồi mới chạy lại.

## Quay lui
Mở lại job deploy của bản tốt gần nhất (cùng SHA 40 ký tự) và chạy lại. &#96;ci/deploy.sh&#96; đã tự quay lui một lần khi smoke test hỏng.
Ảnh của bản tốt phải còn trong registry: quy tắc giữ ảnh không được dọn hai bản đã deploy gần nhất.

## Liên hệ
Người trực: ghi tên và kênh chat của đội vận hành ở đây trước khi bàn giao.</code></pre>
<div class="out">soát README.md: 8 tên biến/credentials dùng thật, 8 tên được ghi
KẾT QUẢ: README khớp với cấu hình</div>
<p>Two things to notice. One: the "Secrets and variables" table lists only <strong>names</strong>, where they are kept and where they are used, never values. Two: the "When it breaks" section uses the exact strings that <code>deploy.sh</code> prints (<code>DA QUAY LUI</code>, <code>QUAY LUI CUNG HONG</code>) so the on-call person can find them in the log. From now on, anyone who adds a new variable to the pipeline and forgets the README is caught by the checker, like a failing test. Make it a job in the repository's own pipeline.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a README written once and never run again.</strong> Documentation fails silently: the pipeline changes, the README does not, and the reader trusts the README. The line "last drill: 2026-12-09" in the README is a dated commitment; after every Jenkins upgrade or runner change, rerun the drills and update the date. The "Contacts" section in the example is deliberately empty: your team's names and chat channel are something the program cannot know, so you must fill them in before handover.</p></div>

<h3>The acceptance report: gather it, run 1 and run 2</h3>
<p>Every program above writes one line into <code>ket-qua/</code>. The last program gathers them into the report. To get both columns, run everything twice: run 1 with the original files (<code>goc</code>, README <code>v1</code>), run 2 after patching (<code>va</code>, the new README).</p>
<pre><code class="language-javascript">// Gather the drill results into the acceptance report: run 1 (before patching) and run 2 (after patching).
import fs from 'node:fs';

const doc = (id) =&gt; { try { return JSON.parse(fs.readFileSync(&#96;&#36;{import.meta.dirname}/ket-qua/&#36;{id}.json&#96;, 'utf8')); } catch { return null; } };
// ✓ = matches the expectation written first; ✗ = deviates; ⚠ = matches but rests on assumed numbers (not yet measured); - = not run
const dau = (ids) =&gt; { const r = ids.map(doc); return r.some((x) =&gt; x === null) ? '-' : !r.every((x) =&gt; x.dat) ? '✗' : r.some((x) =&gt; x.gia) ? '⚠' : '✓'; };
const hang = [
  ['N1 bí mật lộ: máy quét thấy đúng chỗ kỳ vọng, và chỗ mù khớp kỳ vọng đã ghi', ['ro-ri'], ['ro-ri']],
  ['N2 runner treo/chết: timeout cho mọi job, deploy không tự chạy lại', ['treo-gitlab-goc', 'treo-jenkins-goc'], ['treo-gitlab-va', 'treo-jenkins-va']],
  ['N3 chết giữa deploy: bản cũ còn sống, khoá không mồ côi, có đường tự lành', ['chet-K1-goc', 'chet-K2-goc', 'chet-K3-goc'], ['chet-K1-va', 'chet-K2-va', 'chet-K3-va']],
  ['N4 deploy hỏng: job đỏ, quay lui hoặc gọi người', ['deploy-H1', 'deploy-H2', 'deploy-H3', 'deploy-H4'], ['deploy-H1', 'deploy-H2', 'deploy-H3', 'deploy-H4']],
  ['N5 thời gian: vừa ngân sách đề ra (⚠ = trên số giả định)', ['do-ngan-sach'], ['do-ngan-sach']],
  ['N6 README bàn giao khớp cấu hình', ['ban-giao-README.v1'], ['ban-giao-README']],
];
console.log('BIÊN BẢN NGHIỆM THU LabFlow'.padEnd(78) + '| lần 1 | lần 2');
let dat = true; const choDo = [];
for (const [ten, a, b] of hang) {
  const [x, y] = [dau(a), dau(b)];
  if (y === '⚠') choDo.push(ten.slice(0, 2));
  else if (y !== '✓') dat = false;
  console.log(&#96;&#36;{ten.padEnd(78)}|   &#36;{x}   |   &#36;{y}&#96;);
}
console.log(!dat ? '&#92;nKẾT LUẬN: CHƯA ký nhận — còn mục chưa đạt ở lần 2.'
  : choDo.length ? &#96;&#92;nKẾT LUẬN: đủ điều kiện, trừ &#36;{choDo.join(', ')} chờ số đo thật.&#96; : '&#92;nKẾT LUẬN: đủ điều kiện ký nhận bàn giao.');</code></pre>
<pre><code class="language-bash">rm -rf ket-qua
node 01-ro-ri.mjs
node 02-soat-treo.mjs goc; node 02-soat-treo.mjs va
node 03-chet-giua-deploy.mjs goc; node 03-chet-giua-deploy.mjs va
node 04-deploy-hong.mjs
node 05-do-thoi-gian.mjs build-image=120 deploy-staging=30 lint=90
node 06-soat-ban-giao.mjs README.v1.md; node 06-soat-ban-giao.mjs README.md
node 07-bien-ban.mjs</code></pre>
<div class="out">BIÊN BẢN NGHIỆM THU LabFlow                                                   | lần 1 | lần 2
N1 bí mật lộ: máy quét thấy đúng chỗ kỳ vọng, và chỗ mù khớp kỳ vọng đã ghi   |   ✓   |   ✓
N2 runner treo/chết: timeout cho mọi job, deploy không tự chạy lại            |   ✗   |   ✓
N3 chết giữa deploy: bản cũ còn sống, khoá không mồ côi, có đường tự lành     |   ✗   |   ✓
N4 deploy hỏng: job đỏ, quay lui hoặc gọi người                               |   ✓   |   ✓
N5 thời gian: vừa ngân sách đề ra (⚠ = trên số giả định)                      |   ⚠   |   ⚠
N6 README bàn giao khớp cấu hình                                              |   ✗   |   ✓

KẾT LUẬN: đủ điều kiện, trừ N5 chờ số đo thật.</div>
<p>Three symbols: <strong>✓</strong> = the result matches the expectation written first (it does not mean "no risk left"); <strong>✗</strong> = it deviates; <strong>⚠</strong> = it matches but rests only on assumed numbers, with no real evidence yet.</p>
<p>Read it correctly: "run 1 ✗, run 2 ✓" is where <strong>the drill pays off</strong>: three criteria (N2, N3, N6) exposed real defects that were then patched. N1 passing ✓ at once means the six planted places matched the expectation, including the two recorded blind spots (working tree, split token); it does not say the scanner sees everything, and the split-token limit remains. <strong>N5 is the item with no real evidence:</strong> 120/30/90 seconds were set by me, so the report shows ⚠ in both runs rather than ✓, and the CONCLUSION is "ready, <em>except N5 pending real measurements</em>". N5 turns ✓ only when you run <code>node 05-do-thoi-gian.mjs --that=&lt;whole-pipeline median, seconds&gt;</code> with measurements of the real pipeline and then rerun <code>07-bien-ban.mjs</code>. The conclusion line is only worth something if the receiver opens the evidence files, not just reads it.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if the drill really breaks the team's environment?</strong> That is why you drill only in a lab or a separate staging, with separate keys (lesson 12.2 already split keys per environment). Before each session ask: if this fault leaks into production, what stops it? With no answer, do not switch it on yet.</li>
<li><strong>What if the secret scanner reports a false positive?</strong> Do not switch the scanner off. Record each case in gitleaks' ignore file with a reason and a reviewer, so every exception has an owner.</li>
<li><strong>What if the measurements differ a lot between runs?</strong> That is information: the runner may be shared with another team, the cache may sometimes be cold, or a test may be flaky (lesson 10.3). Do not average it away; record the minimum–maximum range.</li>
<li><strong>What if the person taking over never reads the README?</strong> Then the README must be where they will meet it: at the repository root, linked from the project description, and mentioned in the message of a red deploy job.</li>
</ul>

<h3>Attacker's view: acceptance is also what gets attacked and skipped</h3>
<p><strong>A backup that was never restored.</strong> On 31 January 2017, GitLab.com deleted data by mistake on the primary database machine while handling a replication incident; the service was down for hours and permanently lost data changes between about 17:20 and 00:00 UTC. The usable copy was a snapshot an engineer had taken by hand about six hours earlier, because several other backup mechanisms did not work as everyone assumed. The lesson in GitLab's own report (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem</a>): a backup has value only once the restore has been rehearsed. Drills 2b and 3 carry the same spirit at the scale of one pipeline: "there is a way back" is only true if you have walked it.</p>
<p><strong>Scripts downloaded from the internet and run in CI.</strong> In the Codecov case (official security notice, updated from 15 April 2021), the Bash Uploader script was modified to send the CI's environment variables outside, and customers had to rotate all CI secrets. If your CI ever ran <code>curl … | bash</code>, then "a leaked secret" is a real scenario and not only an exercise, and the list of secret names in the README is exactly the list you must rotate when it happens.</p>
<p><strong>A Jenkins controller that is not updated.</strong> The advisory of 24 January 2024 (CVE-2024-23897, Critical) allowed arbitrary file reads on the controller through the built-in CLI. A number worth putting in your report is "how long from the advisory until my controller was upgraded". The safe way to upgrade is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>.</p>

<h3>What about cuongthai.com?</h3>
<p>cuongthai.com already does exactly these things by hand or with a script: images are built on the home machine, the VPS pulls them and swaps the container with <code>deploy-nha.sh</code>, secrets live in a <code>.env</code> on the VPS. Many "drills" there were actually real incidents: on 02/07/2026 production ran a half-built version missing the <code>/api/v1/gifs</code> route so it returned 404; after that incident, the author added a smoke test that blocks a deploy when a route returns 404 (the same family as the missing-route case in lesson 12.2 and as H2 above). On 18/08/2026 the backend image was built from the wrong Dockerfile; build green, push green, swap green, then the API died with 502 for about seven minutes; the lesson "a green build does not mean the image runs" is exactly why lesson 12.2 has <code>thu-anh.sh</code>, which starts the image before pushing. On 23/09/2026 the deploy script pushed <code>HEAD</code> at push time instead of the SHA that was deployed, so 26 undeployed commits reached GitHub; the fix was to pin the SHA at the start, just as <code>nhan-lenh.sh</code> accepts only one 40-character SHA.</p>
<p>With one VPS, one operator and one script, you do <strong>not</strong> need two CI platforms or a six-line report. You need the core: start a bad version somewhere that is not production and watch how the script reacts, a rollback that really exists, the previous image still in the registry, and one README page saying where the secrets are. The machinery of this lesson is worth the effort when a second person has to operate what you built, or when a client asks for a signed acceptance sheet, as at a handover in an outsourcing company.</p>

<h3>How companies do it</h3>
<ul>
<li>A pipeline handover comes with an <strong>acceptance checklist</strong> that people sign (the builder and the receiver). The names differ (acceptance test, UAT, sign-off) but the idea matches this lesson: the pass conditions are written first, and evidence goes with them.</li>
<li>The Jenkinsfile and <code>.gitlab-ci.yml</code> live in the repository and go through review like code; the handover README is also changed through a merge request, never edited in a web UI.</li>
<li><strong>Who finds out when the deploy job turns red at 2 a.m.?</strong> The pipeline must push a notification into a chat channel that the on-call person watches (configuration in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a>), with the job link and the line <code>QUAY LUI CUNG HONG: goi nguoi truc</code> ("rollback also failed: call the on-call person"). Behind the channel there is an on-call rotation: one person per week takes the call, with someone to cover when they are away. The empty "Liên hệ" (contact) section in the sample README is exactly where you fill in the on-call name and the chat channel before the handover.</li>
<li><strong>Periodic secret rotation</strong>: tokens, SSH keys and registry passwords are changed on a schedule (many places pick every quarter; the interval is set by company policy, not a universal standard) rather than waiting for a leak. The README records how each secret is rotated and when it last was, so rotation is a practised routine when there is no emergency, and during an incident you only repeat what you have already done.</li>
<li>Periodic fault drills, which many teams call a <strong>game day</strong> (a session where you switch on faults on purpose to see how the system and the people react). The <a href="/courses/incident-response">incident-response</a> course will cover drills and runbooks in depth (in preparation); <a href="/courses/cloud-architecture">cloud-architecture</a> will teach fault injection at cloud scale (in preparation).</li>
<li>Tasks often given to an intern in week one: <strong>rerun the acceptance checklist after a Jenkins upgrade</strong>, <strong>update the README when a new variable appears</strong>, <strong>measure pipeline time before and after a change</strong>, <strong>fix a red pipeline</strong>. A drill report you made yourself, with real measurements, is excellent material for an interview.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern / fresher) "How do you know your deploy pipeline is safe when the new version is bad?"</strong><br>Model answer: "I deliberately push bad versions to staging: one that dies at once, one that reports the wrong version. I expect the job to be red and the site to return to the good version, then I verify with <code>curl /health</code>." Follow-up: "Why is the job still red after the rollback?" Because the team must learn that the new version is bad; a green job would hide it. Common mistake: "we have a smoke test, that is enough", never having tried a bad version.</p>
<p><strong>2. (Fresher) "What if the runner dies mid-job? Would you let deploy retry by itself?"</strong><br>Model answer: "I set a timeout on every job, let test and build retry when the failure is the runner's (<code>runner_system_failure</code>), and I do not let deploy retry by itself." Follow-up: "Why can a build retry but a deploy not?" A build rerun gives the same result; a deploy killed halfway may have removed the old version, and the on-call person needs to look at the state before deciding. Common mistake: turning on <code>retry</code> for every job.</p>
<p><strong>3. (1–2 years) "A token was committed to a branch and removed in a later commit. Is that enough?"</strong><br>Model answer: "No. The history is intact. I revoke the token first, rotate it, bound the exposure window with <code>git log -S</code>, check the provider's access logs, then add commit scanning on the MR." Follow-up: "Does rewriting history help?" It cannot recall copies already made; it only reduces further exposure. Common mistake: just <code>git rm</code> and call it done, or trust a green scanner as proof of clean.</p>
<p><strong>4. (3+ years) "The pipeline is slow. How do you measure and decide what to optimise?"</strong><br>Model answer: "Measure many runs under the same conditions, take the median and the range, separate queue time from run time, then compute the critical path through dependent jobs. Optimise only the jobs on that path." Follow-up: "When does <code>needs</code> not help?" When there is only one runner, or when the slowest job already sits at the end of a chain. Common mistake: optimising the easiest job instead of the one on the critical path, or reporting a single measurement.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Set up the <code>nghiem-thu/</code> folder as in "The files", create <code>ghi-kq.mjs</code> and <code>01-ro-ri.mjs</code>, and run <code>node 01-ro-ri.mjs</code>. Write in a notes file where gitleaks is blind, and where you thought it would be blind but it was not; write your own expectation before running and compare it with the "khớp" column.</li>
<li>Create <code>02-soat-treo.mjs</code>, run it with <code>goc</code>, count the errors; apply the YAML and Jenkinsfile patches; run it with <code>va</code> until there are no errors.</li>
<li>Create <code>03-chet-giua-deploy.mjs</code> (remember to patch <code>tap/docker</code>), run <code>goc</code> then <code>va</code> and compare K2.</li>
<li>Write a handover README for your own LabFlow project and run <code>06-soat-ban-giao.mjs</code> until it says "README khớp với cấu hình" (the README matches the configuration).</li>
<li>Run the command list at the end of the report section and read the run 1 / run 2 table.</li>
</ol><p><strong>Done when:</strong> <code>node 07-bien-ban.mjs</code> prints <code>KẾT LUẬN: đủ điều kiện, trừ N5 chờ số đo thật.</code> (conclusion: ready, except N5 pending real measurements; or <code>đủ điều kiện ký nhận bàn giao.</code>, ready to sign, once you entered a real measurement with <code>--that</code>), and you can explain why N2, N3 and N6 are ✗ in run 1 without looking at the lesson.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">acceptance</span><span class="v">Checking the product does what it promised before handover, with the pass conditions written first.</span></div>
<div class="kv"><span class="k">drill</span><span class="v">Deliberately switching on a fault in a test environment to see how the system and the people react.</span></div>
<div class="kv"><span class="k">exposure window</span><span class="v">The span of time a secret sat somewhere people not allowed to read it could read it.</span></div>
<div class="kv"><span class="k">timeout</span><span class="v">A time limit on a job or step; past it, the job is stopped.</span></div>
<div class="kv"><span class="k">retry</span><span class="v">Automatically rerunning a job on a certain kind of failure; safe only for repeatable work.</span></div>
<div class="kv"><span class="k">SIGTERM and SIGKILL</span><span class="v">SIGTERM asks a process to stop and lets it clean up; SIGKILL kills it outright with no clean-up.</span></div>
<div class="kv"><span class="k">critical path</span><span class="v">The longest chain of dependent jobs; only shortening it shortens the total time.</span></div>
<div class="kv"><span class="k">time budget</span><span class="v">The maximum pipeline time the team accepts, written down first so you know when it is exceeded.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Acceptance is a drill: write the expectation first, switch on the fault somewhere safe, patch the gap, switch it on again, then record a run 1 / run 2 report.</li>
<li>Deleting a token from a commit does not delete it from history; a pattern scanner is blind to split strings, so green only means "no pattern seen".</li>
<li>Give every job a timeout; allow retry only for safely repeatable work; never let deploy retry by itself.</li>
<li>Killing a deploy midway exposes what a configuration check cannot see: an orphaned lock on SIGKILL, and the gap where the site is dead between removing the old version and starting the new one.</li>
<li>A bad release must turn the job red even after a rollback; the registry must keep at least the last two deployed versions.</li>
<li>Measure many runs, report the median and range, compute the critical path; and let a machine check the handover README against the real configuration.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD YAML syntax reference</span><span class="lc-sub">Read the sections on <code>retry</code>, <code>retry:when</code>, <code>timeout</code>, <code>needs</code> and <code>resource_group</code> used in this lesson.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pipeline Syntax (Jenkins)</span><span class="lc-sub">Declarative syntax: <code>options</code>, <code>timeout</code>, <code>agent</code>, <code>post</code> as used in this lesson's patches.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The secret scanner used in drill 1: the <code>dir</code> and <code>git</code> modes, <code>--redact</code>, <code>--log-opts</code>.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Postmortem of database outage of January 31 (GitLab)</span><span class="lc-sub">The official report on backups that did not work as assumed; read it to see why restores must be rehearsed.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">The official notice about the modified uploader script and the need to rotate CI secrets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Dự án cuối khoá: nghiệm thu</span>
<h2>Một pipeline chỉ đáng bàn giao khi bạn đã cố tình làm hỏng nó, đo nó, và viết ra điều đã thấy</h2>
<p class="lead">Hai bài trước dựng LabFlow trên Jenkins (12.1) và GitLab CI (12.2). Bài này là buổi nghiệm thu: bạn bật lỗi có chủ đích (bí mật lộ, runner chết giữa deploy, bản deploy hỏng), đo thời gian build bằng nhiều lượt chứ không bằng một lần, rồi viết README mà người nhận bàn giao có thể kiểm bằng máy. Học xong bạn có một biên bản nghiệm thu ghi rõ cái gì đạt, cái gì đã vá, và bằng chứng chạy thật.</p>

<p>Tình huống: sáng thứ Sáu của tuần thứ sáu thực tập, trưởng nhóm nói "chiều nay bàn giao pipeline cho đội vận hành. Anh không hỏi em nó chạy được không. Anh hỏi: nếu em cố tình làm hỏng nó, ai biết, biết sau bao lâu, và sửa thế nào?". Câu trả lời "em nghĩ là ổn" không đủ. Câu trả lời đủ là một tờ biên bản: lỗi đã bật, điều đã thấy, điều đã vá, số đo.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Deploy an toàn</a> (sau khi bật bản mới, gọi thử <code>/health</code> và vài route; hỏng thì tự quay lui về bản trước) và <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">15.4 — Vận hành pipeline</a> (pipeline đỏ phải đọc được nguyên nhân; test chập chờn, tức lúc xanh lúc đỏ với cùng một mã, và chi phí chạy phải đo bằng số). Nếu bạn chưa học khoá GitHub Actions thì vẫn theo được: mỗi khái niệm được nhắc lại một câu ở chỗ nó xuất hiện. Bài này không dạy lại các khái niệm đó; nó đặt chúng vào buổi nghiệm thu cho hai nền Jenkins và GitLab CI.</p></div>
<p>Trong chính khoá này, các bài trước đã dạy từng mảnh mà bài này ghép lại: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a> (khi token lộ: thu hồi ở nhà cung cấp trước, xoay token mới, dọn dấu sau cùng), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">bài 10.4</a> (thẻ xử lý khi agent offline: các bước kiểm theo thứ tự), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">bài 10.3</a> (lấy thời lượng chạy và thời gian chờ hàng đợi từ API, và vì sao đừng tin một lượt chạy) và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">bài 11.3</a> (đo trước/sau: đổi đúng một thứ rồi đo cùng cách). Bài này không dạy lại các thẻ đó. Nó đặt chúng vào một buổi diễn tập có kỳ vọng viết trước và kết quả ghi sau.</p>

<h3>Đề bài: nghiệm thu là ba việc, không phải một lần bấm chạy</h3>
<p><strong>Nghiệm thu</strong> (acceptance) là kiểm xem sản phẩm có làm đúng điều đã hứa không, trước khi giao. Với một pipeline, "đúng điều đã hứa" gồm cả lúc mọi thứ xanh lẫn lúc có thứ hỏng. Lúc xanh thì hai bài trước đã kiểm. Bài này lo lúc hỏng, và hai việc đi kèm: đo, và viết.</p>
<p>Hãy nghĩ tới <strong>diễn tập cháy</strong> ở một toà nhà. Chuông báo cháy treo đó không chứng minh được gì. Chỉ khi cả toà nhà thật sự đi xuống cầu thang, bạn mới biết cửa thoát hiểm có bị khoá và chuông có kêu ở tầng 7 không. Mỗi lỗi bạn bật dưới đây là một lần bấm chuông thử.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết kỳ vọng</span><span class="lz-d">Trước khi bật lỗi, ghi "nếu X hỏng thì phải thấy Y". Không viết trước thì mọi kết quả đều trông hợp lý.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bật lỗi</span><span class="lz-d">Chỉ ở lab hoặc môi trường thử. Không bao giờ làm trên production thật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Quan sát</span><span class="lz-d">Mã thoát, dòng log cuối, bản đang chạy, khoá còn sót. Số thật, không nhớ mang máng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Vá nếu lệch kỳ vọng</span><span class="lz-d">Sửa đúng chỗ lệch, giữ lại bản trước và bản sau để so.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bật lại lần nữa</span><span class="lz-d">Cùng lỗi, cùng cách bật. Lần này phải đạt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi biên bản</span><span class="lz-d">Bảng lần 1 / lần 2, kèm số đo và README khớp thực tế. Người nhận ký vào đây.</span></div>
</div>
<p>Sáu tiêu chuẩn nghiệm thu của bài, mỗi dòng có đúng một cách bật lỗi và một tệp chương trình làm việc đó:</p>
<table>
<thead><tr><th>#</th><th>Tiêu chuẩn</th><th>Lỗi cố tình bật</th><th>Chương trình</th></tr></thead>
<tbody>
<tr><td>N1</td><td>Bí mật lộ thì máy quét phải thấy ở những chỗ cần thấy, và hai chỗ nó mù được ghi nhận từ trước</td><td>Token giả nằm trong lịch sử git, log, artifact, base64 (phải thấy); trong cây làm việc sau khi xoá tệp, bị tách đôi (mù đã biết)</td><td><code>01-ro-ri.mjs</code>, <code>01b-khoang-commit.mjs</code></td></tr>
<tr><td>N2</td><td>Runner hoặc agent treo, chết thì không ai ngồi chờ vô hạn; job lặp lại được thì tự chạy lại, deploy thì không</td><td>Soát cấu hình: timeout và retry của từng job</td><td><code>02-soat-treo.mjs</code></td></tr>
<tr><td>N3</td><td>Tiến trình deploy bị giết giữa chừng thì bản cũ còn sống, khoá không mồ côi, có đường tự lành</td><td>Kill SIGTERM, SIGKILL ở ba điểm trong script máy chủ</td><td><code>03-chet-giua-deploy.mjs</code></td></tr>
<tr><td>N4</td><td>Bản hỏng thì job đỏ, và web quay về bản tốt hoặc gọi người trực</td><td>Bản chết ngay, bản báo sai phiên bản, commit chưa dựng ảnh, ảnh bản trước đã bị dọn</td><td><code>04-deploy-hong.mjs</code></td></tr>
<tr><td>N5</td><td>Thời gian build nằm trong ngân sách đã đề ra</td><td>Không có lỗi: đo nhiều lượt rồi tính đường tới hạn (biên bản hiện ⚠ cho tới khi bạn có số đo thật)</td><td><code>05-do-thoi-gian.mjs</code></td></tr>
<tr><td>N6</td><td>README bàn giao khớp với cấu hình thật</td><td>Một README viết vội từ trí nhớ</td><td><code>06-soat-ban-giao.mjs</code></td></tr>
</tbody>
</table>

<h3>Bộ tệp và cách dựng thư mục làm việc</h3>
<p>Bạn đã có hai thứ: thư mục dự án của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-2-gitlab">bài 12.2</a> (<code>app/</code> có <code>.gitlab-ci.yml</code> và <code>ci/</code>; cùng <code>may-chu/</code>, <code>tap/</code>, <code>ci-templates/</code>) và hai tệp <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-1-jenkins">bài 12.1</a>. Cần thêm: Node 22 trở lên, bash, git, <code>shellcheck</code> (soát script shell), <code>gitleaks</code> (máy quét bí mật, cài theo trang chính thức của nó) và gói js-yaml trong <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Windows: làm trong WSL (Linux chạy trong Windows).</p>
<pre><code class="language-bash">cd jgc-lab
mkdir -p nghiem-thu/du-an nghiem-thu/ban-giao
cd nghiem-thu
# chép từ dự án bài 12.2 và 12.1 (đổi đường dẫn cho đúng máy bạn)
cp -R &lt;thu-muc-12.2&gt;/app &lt;thu-muc-12.2&gt;/may-chu &lt;thu-muc-12.2&gt;/tap &lt;thu-muc-12.2&gt;/ci-templates du-an/
cp &lt;thu-muc-12.1&gt;/Jenkinsfile &lt;thu-muc-12.1&gt;/Jenkinsfile.deploy du-an/
# giữ bản gốc của script máy chủ để so trước/sau
cp du-an/may-chu/nhan-lenh.sh du-an/may-chu/nhan-lenh.goc.sh
node -e "require('js-yaml')" &amp;&amp; echo "js-yaml OK"</code></pre>
<p>Mỗi chương trình dưới đây nằm trong <code>nghiem-thu/</code> (cạnh <code>du-an/</code>) và import <code>js-yaml</code> từ thư mục cha. Hai chương trình ghi kết quả đạt/hỏng cho biên bản cuối nên có một tệp nhỏ chung:</p>
<pre><code class="language-javascript">// Ghi một dòng kết quả nghiệm thu vào ket-qua/&lt;id&gt;.json để 07-bien-ban.mjs gom lại.
import fs from 'node:fs';
const thuMuc = &#96;&#36;{import.meta.dirname}/ket-qua&#96;;
export function ghiKq(id, dat, ghiChu, gia = false) { // gia = true: kết quả dựa trên số giả định, chưa đo thật
  fs.mkdirSync(thuMuc, { recursive: true });
  fs.writeFileSync(&#96;&#36;{thuMuc}/&#36;{id}.json&#96;, JSON.stringify({ id, dat, ghiChu, gia }, null, 1));
}</code></pre>
<p>Mọi số đo và output trong bài này lấy từ lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1, shellcheck 0.11.0). Máy bạn sẽ ra số khác, nhất là số thời gian. Máy soạn không có Jenkins, GitLab Runner hay Docker nên mọi chỗ cần chúng đều in lệnh cho bạn gõ và ghi rõ là chưa chạy.</p>

<h3>Diễn tập 1: bí mật lộ. Máy quét thấy ở chỗ nào, mù ở chỗ nào?</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Bài 4.3</a> dạy thứ tự khi token đã lộ: thu hồi trước, xoay sau, dọn dấu cuối. Ở đây câu hỏi khác: <strong>pipeline của bạn có biết là nó đã lộ không?</strong> Ta cắm cùng một token giả vào sáu chỗ rồi hỏi gitleaks thật.</p>
<p>Token giả được sinh lúc chạy bằng cách ghép chuỗi (<code>'gh' + 'p_'</code> rồi 36 ký tự từ một hạt giống cố định) và chỉ nằm trong thư mục tạm. Nó có dạng token của GitHub nhưng không là token thật của ai. Đừng viết liền một chuỗi như vậy vào tệp của bạn, vì kho mã sẽ bị chặn đẩy hoặc báo động giả. Để ý cờ <code>--redact</code>: gitleaks che giá trị khi in, nên log của chính nó không thành chỗ lộ thứ hai.</p>
<pre><code class="language-javascript">// Diễn tập 1: bí mật lộ. Cắm một token GIẢ ở sáu chỗ, xem gitleaks THẬT bắt được ở chỗ nào.
// Token giả sinh lúc chạy (ghép chuỗi), chỉ nằm trong thư mục tạm rồi bị xoá.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const goc = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/rori-&#96;);
const kho = &#96;&#36;{goc}/kho&#96;;
const BANG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ngauNhien = crypto.createHash('sha256').update('hat-giong-co-dinh').digest();
const token = ['gh', 'p_'].join('') + Array.from(ngauNhien.subarray(0, 36), (b) =&gt; BANG[b % 62]).join('');

const chay = (lenh, doiSo, cwd) =&gt; spawnSync(lenh, doiSo, { cwd, encoding: 'utf8',
  env: { ...process.env, GIT_AUTHOR_NAME: 'hoc-vien', GIT_AUTHOR_EMAIL: 'hv@example.invalid',
    GIT_COMMITTER_NAME: 'hoc-vien', GIT_COMMITTER_EMAIL: 'hv@example.invalid',
    GIT_AUTHOR_DATE: '2026-12-01T10:00:00Z', GIT_COMMITTER_DATE: '2026-12-01T10:00:00Z' } });
const git = (...a) =&gt; { const r = chay('git', a, kho); if (r.status !== 0) throw new Error(r.stderr); return r.stdout.trim(); };
const ghi = (tep, nd) =&gt; { fs.mkdirSync(path.dirname(&#96;&#36;{kho}/&#36;{tep}&#96;), { recursive: true }); fs.writeFileSync(&#96;&#36;{kho}/&#36;{tep}&#96;, nd); };

// quét một đích, trả về danh sách phát hiện (KHÔNG in bí mật: dùng --redact và chỉ lấy vài trường)
function quet(cheDo, duong) {
  const bao = &#96;&#36;{goc}/bao-cao-&#36;{Math.random().toString(36).slice(2)}.json&#96;;
  const r = chay('gitleaks', [cheDo, duong, '--redact', '--no-banner', '--no-color', '--exit-code', '3',
    '-l', 'error', '-f', 'json', '-r', bao], goc);
  const thay = fs.existsSync(bao) ? JSON.parse(fs.readFileSync(bao, 'utf8')) : [];
  return { ma: r.status, thay };
}

try {
  fs.mkdirSync(kho);
  git('init', '-q', '-b', 'main');
  git('config', 'commit.gpgsign', 'false');
  ghi('README.md', '# labflow&#92;n');
  git('add', '.'); git('commit', '-q', '-m', 'khoi dau');
  ghi('config/deploy.env', &#96;DEPLOY_USER=deploy&#92;nREGISTRY_TOKEN=&#36;{token}&#92;n&#96;);
  git('add', '.'); git('commit', '-q', '-m', 'them cau hinh deploy');
  git('rm', '-q', 'config/deploy.env'); git('commit', '-q', '-m', 'xoa bi mat khoi kho (da xoa!)');
  const cayHienTai = quet('dir', kho); // quét cây làm việc ngay sau khi xoá tệp, trước khi cắm chỗ khác

  // bốn chỗ khác, KHÔNG commit (đại diện: log build, artifact, tệp lưu trong ảnh, mã hoá base64)
  ghi('khac/build.log', &#96;+ curl -H "Authorization: token &#36;{token}" https://api.example.invalid/&#92;n&#96;);
  ghi('khac/artifact/.env', &#96;REGISTRY_TOKEN=&#36;{token}&#92;n&#96;);
  ghi('khac/b64/secret.b64', Buffer.from(&#96;REGISTRY_TOKEN=&#36;{token}&#92;n&#96;).toString('base64') + '&#92;n');
  ghi('khac/tach/ci.mjs', &#96;const t = &#36;{JSON.stringify(token.slice(0, 4))} + &#36;{JSON.stringify(token.slice(4))};&#92;n&#96;);

  // cột cuối của mỗi hàng là KỲ VỌNG VIẾT TRƯỚC: máy quét có nên thấy không. Hai chỗ mù là giới hạn đã biết của máy quét theo mẫu.
  const hang = [
    ['cây làm việc hiện tại (sau khi xoá tệp)', 'dir', null, false],
    ['lịch sử git', 'git', kho, true],
    ['log build', 'dir', &#96;&#36;{kho}/khac/build.log&#96;, true],
    ['thư mục artifact', 'dir', &#96;&#36;{kho}/khac/artifact&#96;, true],
    ['tệp mã hoá base64', 'dir', &#96;&#36;{kho}/khac/b64&#96;, true],
    ['token tách đôi trong mã', 'dir', &#96;&#36;{kho}/khac/tach&#96;, false],
  ];
  console.log('chỗ cắm token giả                         | chế độ        | mã thoát | thấy? | kỳ vọng | khớp | chi tiết (rule@tệp:dòng)');
  const khop = [];
  for (const [ten, cheDo, duong, mong] of hang) {
    const { ma, thay } = duong === null ? cayHienTai : quet(cheDo, duong);
    khop.push((thay.length &gt; 0) === mong);
    const ct = thay.map((t) =&gt; &#96;&#36;{t.RuleID}@&#36;{t.File.split('/').slice(-2).join('/')}:&#36;{t.StartLine}&#96;).join(', ');
    console.log(&#96;&#36;{ten.padEnd(42)}| &#36;{&#96;gitleaks &#36;{cheDo}&#96;.padEnd(14)}| &#36;{String(ma).padEnd(9)}| &#36;{(thay.length ? 'CÓ' : 'KHÔNG').padEnd(6)}| &#36;{(mong ? 'CÓ' : 'KHÔNG').padEnd(8)}| &#36;{((thay.length &gt; 0) === mong ? '✓' : '✗').padEnd(5)}| &#36;{ct}&#96;);
  }

  // lịch sử cho biết lộ từ lúc nào đến lúc nào (cửa sổ lộ) mà không in bí mật
  console.log('&#92;ncác commit đã chạm vào token (git log -S):');
  console.log(git('log', '--format=  %h %s', '-S', token).split('&#92;n').map((d) =&gt; &#96;  &#36;{d.trim()}&#96;).join('&#92;n'));
  // đạt khi KẾT QUẢ KHỚP KỲ VỌNG ở cả sáu hàng: thấy ở bốn chỗ phải thấy, và đúng là mù ở hai chỗ đã biết là mù
  ghiKq('ro-ri', khop.every(Boolean), 'sáu chỗ cắm khớp kỳ vọng viết trước (4 thấy, 2 mù đã biết)');
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy bằng <code>node 01-ro-ri.mjs</code>. Mã thoát 3 là do ta đặt bằng <code>--exit-code 3</code>: "thấy bí mật". Mã 0 là sạch. Cột "chế độ" cho biết dùng <code>gitleaks dir</code> (quét các tệp đang nằm trong thư mục) hay <code>gitleaks git</code> (quét từng commit trong lịch sử). Cột "kỳ vọng" là điều <strong>viết trước khi chạy</strong>: máy quét nên thấy ở bốn chỗ và mù ở hai chỗ (cây làm việc sau khi xoá tệp, token tách đôi). Dấu ✓ ở cột "khớp" nghĩa là <em>kết quả khớp kỳ vọng viết trước</em>, không phải "máy quét thấy hết": hai dòng ✓ có "KHÔNG" chính là hai chỗ mù đã biết.</p>
<div class="out">chỗ cắm token giả                         | chế độ        | mã thoát | thấy? | kỳ vọng | khớp | chi tiết (rule@tệp:dòng)
cây làm việc hiện tại (sau khi xoá tệp)   | gitleaks dir  | 0        | KHÔNG | KHÔNG   | ✓    | 
lịch sử git                               | gitleaks git  | 3        | CÓ    | CÓ      | ✓    | generic-api-key@config/deploy.env:2
log build                                 | gitleaks dir  | 3        | CÓ    | CÓ      | ✓    | curl-auth-header@khac/build.log:1
thư mục artifact                          | gitleaks dir  | 3        | CÓ    | CÓ      | ✓    | generic-api-key@artifact/.env:1
tệp mã hoá base64                         | gitleaks dir  | 3        | CÓ    | CÓ      | ✓    | generic-api-key@b64/secret.b64:1
token tách đôi trong mã                   | gitleaks dir  | 0        | KHÔNG | KHÔNG   | ✓    | 

các commit đã chạm vào token (git log -S):
  6268b4b xoa bi mat khoi kho (da xoa!)
  ef68f86 them cau hinh deploy</div>
<p>Đọc kết quả từng dòng:</p>
<ul>
<li><strong>Cây làm việc sau khi xoá tệp: không thấy (đúng kỳ vọng, chỗ mù thứ nhất).</strong> Đây là cái bẫy. Nhìn thư mục thì sạch.</li>
<li><strong>Lịch sử git: thấy</strong>, ở dòng 2 của <code>config/deploy.env</code>. Commit "xoá bí mật" không xoá được gì khỏi lịch sử. <code>git log -S</code> (tìm commit làm đổi số lần xuất hiện của một chuỗi) cho thấy hai commit chạm vào token: một commit thêm, một commit xoá. Khoảng giữa hai commit là <strong>cửa sổ lộ</strong>. Ai đã sao chép kho trong khoảng đó đều có token.</li>
<li><strong>Log build, artifact, tệp base64: thấy.</strong> gitleaks giải mã base64 được, nên "mã hoá cho kín" không giấu nổi.</li>
<li><strong>Token tách đôi trong mã (<code>"ghp_" + "…"</code>): không thấy, mã thoát 0 (đúng kỳ vọng, chỗ mù thứ hai).</strong> Đây là giới hạn của máy quét theo mẫu: nó đọc chuỗi, không chạy chương trình. Xanh nghĩa là "không thấy mẫu nào", không phải "không có bí mật".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em đã git rm và commit rồi, hết lộ."</strong> Lịch sử git là sổ cái: mỗi commit cũ vẫn nằm đó, và mọi bản sao kho (máy đồng đội, bản mirror, cache của CI) giữ nó. Viết lại lịch sử không đòi lại được bản đã sao. Việc đúng là coi token đã lộ ngay khi nó vào commit đầu tiên: thu hồi nó ở nhà cung cấp, rồi mới dọn.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thu hồi</span><span class="lz-d">Vô hiệu token ở nhà cung cấp. Cửa sổ lộ đóng lại từ lúc này.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Xoay</span><span class="lz-d">Tạo token mới, cập nhật kho biến hoặc credentials, chạy lại một lượt deploy staging.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Khoanh cửa sổ</span><span class="lz-d">Dùng <code>git log -S</code> tìm commit đầu và cuối, đối với danh sách người có quyền đọc kho.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Soát log truy cập</span><span class="lz-d">Xem nhà cung cấp có ghi lần dùng nào lạ trong cửa sổ đó không.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Chặn lần sau</span><span class="lz-d">Thêm máy quét vào MR và hook trước khi commit. Chạy diễn tập này lại.</span></div>
</div>
<h3>Chặn ở cửa MR: quét theo khoảng commit</h3>
<p>Pipeline ở bài 12.2 quét <em>nội dung ảnh</em> trước khi đẩy (<code>ci/scan.sh</code>), không quét <em>commit</em>. Diễn tập vừa rồi chỉ ra khoảng trống đó. Một job quét các commit của merge request có dạng sau. Biến <code>CI_MERGE_REQUEST_DIFF_BASE_SHA</code> chỉ có trong pipeline của merge request (theo trang biến định nghĩa sẵn của GitLab); <code>GIT_DEPTH: "0"</code> tải đủ lịch sử để gitleaks đi qua khoảng commit.</p>
<pre><code class="language-yaml"># Job thêm vào .gitlab-ci.yml: quét các commit của merge request tìm bí mật
secret-history:
  stage: test
  image:
    name: ghcr.io/gitleaks/gitleaks:v8.30.1
    entrypoint: [""]
  needs: []
  variables:
    GIT_DEPTH: "0"
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - gitleaks git . --log-opts="$CI_MERGE_REQUEST_DIFF_BASE_SHA..HEAD" --redact --no-banner --exit-code 3</code></pre>
<p>Ý nghĩa của khoảng <code>base..HEAD</code> thử được ngay trên máy: nó chỉ gác các commit <em>mới</em> của MR. Một token đã nằm sẵn trong lịch sử cũ không bị bắt, nên song song cần thêm một lượt quét toàn lịch sử theo lịch (<code>--all</code>).</p>
<div class="callout warn"><p><strong>Job này chỉ chạy ở pipeline merge request.</strong> Dòng <code>rules: - if: $CI_PIPELINE_SOURCE == "merge_request_event"</code> trong tệp trên giữ đúng điều đó. Khi bạn đẩy thẳng lên <code>main</code> hoặc một nhánh chưa mở MR, job bị bỏ qua (không hiện trong pipeline), và biến <code>CI_MERGE_REQUEST_DIFF_BASE_SHA</code> ở đó rỗng nên khoảng commit vô nghĩa. Nghĩa là <strong>nhánh <code>main</code> không được job này quét</strong>: nó chỉ được bảo vệ nếu mọi thay đổi bắt buộc đi qua MR (quy tắc bảo vệ nhánh) và có thêm job quét toàn lịch sử theo lịch.</p></div>
<pre><code class="language-javascript">// Quét theo khoảng commit như job MR sẽ làm: gitleaks git --log-opts="BASE..HEAD". Token giả sinh lúc chạy.
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const goc = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/khoang-&#96;);
const BANG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const token = ['gh', 'p_'].join('') + Array.from(crypto.createHash('sha256').update('hat-giong-khac').digest().subarray(0, 36), (b) =&gt; BANG[b % 62]).join('');
const env = { ...process.env, GIT_AUTHOR_NAME: 'hv', GIT_AUTHOR_EMAIL: 'hv@example.invalid', GIT_COMMITTER_NAME: 'hv', GIT_COMMITTER_EMAIL: 'hv@example.invalid' };
const chay = (l, a) =&gt; spawnSync(l, a, { cwd: goc, env, encoding: 'utf8' });
const git = (...a) =&gt; { const r = chay('git', a); if (r.status !== 0) throw new Error(r.stderr); return r.stdout.trim(); };
const commit = (tep, nd, msg) =&gt; { fs.writeFileSync(&#96;&#36;{goc}/&#36;{tep}&#96;, nd); git('add', '.'); git('commit', '-q', '-m', msg); return git('rev-parse', 'HEAD'); };
try {
  git('init', '-q', '-b', 'main'); git('config', 'commit.gpgsign', 'false');
  commit('cu.env', &#96;REGISTRY_TOKEN=&#36;{token}&#92;n&#96;, 'commit CŨ đã lỡ chứa token');
  const goc2 = commit('a.txt', 'a&#92;n', 'commit sạch trên main'); // đây là "base" của merge request
  commit('b.txt', 'b&#92;n', 'commit sạch của MR');
  const quet = (khoang) =&gt; chay('gitleaks', ['git', '.', &#96;--log-opts=&#36;{khoang}&#96;, '--redact', '--no-banner', '--no-color', '--exit-code', '3', '-l', 'error']).status;
  console.log(&#96;quét &#36;{'base..HEAD'.padEnd(26)}(chỉ các commit của MR)  -&gt; mã thoát &#36;{quet(&#96;&#36;{goc2}..HEAD&#96;)}&#96;);
  console.log(&#96;quét &#36;{'--all'.padEnd(26)}(toàn bộ lịch sử)         -&gt; mã thoát &#36;{quet('--all')}&#96;);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<div class="out">quét base..HEAD                (chỉ các commit của MR)  -&gt; mã thoát 0
quét --all                     (toàn bộ lịch sử)         -&gt; mã thoát 3</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab, Runner hay Docker) — trên máy bạn, cần thấy:</strong> đẩy một nhánh thử có tệp chứa token giả (sinh bằng lệnh dưới), mở merge request. Job <code>secret-history</code> phải <strong>đỏ</strong>, log của nó in <code>REDACTED</code> thay vì giá trị, mã thoát 3. Sau khi xoá tệp ở một commit nữa và đẩy lại, job vẫn phải đỏ vì khoảng <code>base..HEAD</code> còn chứa commit thêm tệp. <strong>Đạt khi:</strong> bạn dán được đoạn log đỏ (đã che) vào biên bản. Dùng project GitLab thử của bạn, đừng dùng kho thật.</p></div>
<pre><code class="language-bash">git switch -c drill/ro-ri
node -e "const B='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';const c=require('crypto').createHash('sha256').update('hat-giong-co-dinh').digest();console.log('REGISTRY_TOKEN='+['gh','p_'].join('')+Array.from(c.subarray(0,36),(b)=&gt;B[b%62]).join(''))" &gt; cau-hinh-thu.env
git add cau-hinh-thu.env &amp;&amp; git commit -m "drill: lo token gia"
git push -u origin drill/ro-ri</code></pre>

<h3>Phía Jenkins: stage quét bí mật, và giới hạn của <code>withCredentials</code></h3>
<p>Mọi thứ ở trên là phía GitLab. Hai Jenkinsfile của bài 12.1 chưa có stage nào tương đương: bí mật được bảo vệ bằng <code>withCredentials</code> (bài 4.2), còn commit thì không ai quét. Nhớ giới hạn của <code>withCredentials</code>: nó che (thay bằng <code>****</code>) giá trị trong log chỉ khi chuỗi in ra <strong>khớp nguyên văn</strong> với giá trị đã cất. Giá trị bị biến đổi trước khi in (base64, tách đôi, cắt từng đoạn) thì không được tính là cùng một chuỗi, và có thể lọt vào log. Đây chính là hai kiểu bạn vừa cắm ở diễn tập 1, nên đừng coi việc che log là bảo đảm; hãy thử trên Jenkins của bạn.</p>
<p>Stage mẫu dưới đây chạy gitleaks trên toàn bộ lịch sử của lần checkout. Hai điều kiện: checkout phải lấy đủ lịch sử (không shallow clone), và đây là cùng lệnh <code>gitleaks git</code> đã chạy thật ở diễn tập 1.</p>
<pre><code class="language-groovy">// Jenkinsfile (declarative): thêm stage quét bí mật, chạy trước khi dựng ảnh
stage('quet-bi-mat') {
  agent { docker { image 'ghcr.io/gitleaks/gitleaks:v8.30.1'; args '--entrypoint=' } }
  options { timeout(time: 5, unit: 'MINUTES') }
  steps {
    // checkout cần lấy đủ lịch sử (không shallow clone) để gitleaks đi qua các commit
    sh 'gitleaks git . --redact --no-banner --exit-code 3'
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins hay Docker) — trên máy bạn, cần thấy:</strong> thêm stage vào Jenkinsfile của nhánh thử, commit kèm token giả sinh bằng lệnh ở trên. Stage <code>quet-bi-mat</code> phải <strong>đỏ</strong> (mã thoát 3), log in <code>REDACTED</code> chứ không in giá trị. Nếu image không chạy được với <code>args '--entrypoint='</code> trên bản Docker plugin của bạn, đổi sang cách bạn quen để gỡ entrypoint. <strong>Đạt khi:</strong> bạn dán được đoạn log đỏ (đã che) vào biên bản.</p></div>

<h3>Diễn tập 2a: runner chết hoặc treo. Ai ngồi chờ bao lâu?</h3>
<p>Mục này có ba phần, và chỉ phần giữa là chạy thật: (1) soát cấu hình bằng một chương trình mô phỏng, (2) một lệnh chạy thật cho thấy hạn chót cắt một tiến trình treo, (3) phần "agent chết thật" bạn tự làm trên Jenkins hoặc Runner của mình, vì máy soạn không có chúng.</p>
<p>Liên tưởng: tổng đài taxi giao một chuyến cho tài xế, rồi tài xế tắt máy bỏ xe giữa đường. Nếu tổng đài không có "quá X phút không thấy tin thì coi như mất", chuyến đó treo mãi và khách đứng chờ. Pipeline cũng vậy. Hai công cụ chặn chuyện này:</p>
<ul>
<li><strong><code>timeout</code></strong> (hạn chót): job quá hạn thì bị dừng. GitLab có từ khoá <code>timeout</code> theo job; Jenkins có step <code>timeout(time:, unit:)</code> (đơn vị mặc định là phút theo tài liệu). Bài 12.1 và 12.2 đã đặt timeout ở vài chỗ nhưng chưa ai soát <em>mọi</em> chỗ.</li>
<li><strong><code>retry</code></strong> (chạy lại): GitLab cho <code>retry</code> tối đa 2 lần, và <code>retry:when</code> để chỉ chạy lại với đúng loại lỗi (ví dụ <code>runner_system_failure</code>, lỗi do hệ thống runner chứ không do mã của bạn). Jenkins có step <code>retry</code> với điều kiện <code>agent()</code> (khối <code>node</code> hỏng vì lý do nhiều khả năng thuộc hạ tầng, ví dụ agent bị ngắt hoặc bị gỡ) và <code>nonresumable()</code> (controller khởi động lại giữa một step không tiếp tục được).</li>
</ul>
<p>Quy tắc của bài, và đây là <strong>lựa chọn thiết kế</strong>, không phải luật của công cụ: job <em>lặp lại được an toàn</em> (test, lint, dựng ảnh) thì cho tự chạy lại khi runner chết. Job <em>deploy</em> thì <strong>không</strong>: người trực kiểm bản đang chạy rồi mới chạy lại. Vì sao sẽ rõ ở diễn tập 2b.</p>
<p>Trước khi soát cấu hình, xem một hạn chót cắt job treo thật. Lệnh dưới giả làm một job treo bằng <code>sleep 30</code> và đặt hạn 5 giây. Đây là cùng ý với <code>timeout</code> của GitLab hay Jenkins (quá hạn thì dừng tiến trình), chỉ nhỏ hơn nhiều. <code>timeout</code> có sẵn trên Linux và WSL (GNU coreutils); macOS cài <code>brew install coreutils</code> rồi dùng <code>gtimeout</code>.</p>
<pre><code class="language-bash">date +%T; timeout 5 sleep 30; echo "ma thoat: $?"; date +%T</code></pre>
<div class="out">$ date +%T; timeout 5 sleep 30; echo "ma thoat: $?"; date +%T
11:14:11
ma thoat: 124
11:14:16</div>
<p>Hai mốc giờ cách nhau 5 giây chứ không phải 30: tiến trình bị cắt đúng hạn, và mã thoát <code>124</code> là quy ước riêng của <code>timeout</code> nghĩa là "hết hạn" (khác với mã lỗi của chính lệnh bị cắt). Nếu không có hạn chót, <code>sleep 30</code> sẽ chiếm chỗ đủ 30 giây; một job treo thật chiếm chỗ vô hạn. Phần soát bên dưới kiểm xem mọi job trong cấu hình của bạn đã có một "<code>timeout 5</code>" như vậy chưa.</p>
<p><code>02-soat-treo.mjs</code> đọc chính <code>.gitlab-ci.yml</code> (và gộp <code>extends</code> từ template) rồi đọc hai Jenkinsfile theo kiểu soát chữ. Nó <strong>không phải</strong> GitLab hay Jenkins thật và <strong>không hiểu Groovy</strong>; nó chỉ tìm các khối giữ agent mà thiếu <code>timeout</code>.</p>
<pre><code class="language-javascript">// Diễn tập 2a: "runner/agent chết hoặc treo thì pipeline làm gì?" — SOÁT TĨNH cấu hình, không chạy GitLab hay Jenkins.
// Dùng: node 02-soat-treo.mjs goc|va
import fs from 'node:fs';
import yaml from 'js-yaml';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const ban = process.argv[2] ?? 'goc';
console.log('MÔ PHỎNG (soát tĩnh, không phải GitLab hay Jenkins thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry, timeout) và jenkins.io/doc/pipeline/steps/workflow-basic-steps (retry, timeout)');

// ---- GitLab ----
const doc = yaml.load(fs.readFileSync(&#96;&#36;{D}/app/.gitlab-ci&#36;{ban === 'va' ? '.va' : ''}.yml&#96;, 'utf8'));
const mau = yaml.load(fs.readFileSync(&#96;&#36;{D}/ci-templates/labflow-mau.yml&#96;, 'utf8'));
const ganh = (ten, job) =&gt; { // gộp extends (một cấp) rồi job đè lên
  const ds = [job.extends ?? []].flat();
  return Object.assign({}, ...ds.map((e) =&gt; mau[e] ?? {}), job);
};
const retryTrongDoi = (r) =&gt; (r === undefined ? 0 : typeof r === 'number' ? r : (r.max ?? 0));
const khoa = ['include', 'workflow', 'stages', 'default', 'variables'];
let loiGitlab = 0;
console.log(&#96;&#92;n[GitLab] .gitlab-ci&#36;{ban === 'va' ? '.va' : ''}.yml — retry mặc định: &#36;{JSON.stringify(doc.default?.retry ?? 'không có')}&#96;);
for (const [ten, job] of Object.entries(doc)) {
  if (khoa.includes(ten) || ten.startsWith('.')) continue;
  const j = ganh(ten, job);
  const retry = j.retry ?? doc.default?.retry;
  const lanThu = retryTrongDoi(retry);
  const khiNao = [retry?.when ?? []].flat();
  const trienKhai = /^(deploy|stop)-/.test(ten);
  const van = [];
  if (!j.timeout) van.push('thiếu timeout');
  if (trienKhai &amp;&amp; lanThu &gt; 0) van.push('deploy mà tự chạy lại');
  if (!trienKhai &amp;&amp; !(lanThu &gt; 0 &amp;&amp; khiNao.includes('runner_system_failure'))) van.push('không tự chạy lại khi runner chết');
  loiGitlab += van.length;
  console.log(&#96;  &#36;{ten.padEnd(18)} timeout=&#36;{String(j.timeout ?? '-').padEnd(11)} retry=&#36;{lanThu} &#36;{van.length ? '✗ ' + van.join('; ') : '✓'}&#96;);
}

// ---- Jenkins: soát chữ, không hiểu Groovy ----
function khoiTu(text, i) { // lấy khối {...} bắt đầu từ ngoặc nhọn đầu tiên sau vị trí i
  const a = text.indexOf('{', i); let d = 0;
  for (let k = a; k &lt; text.length; k++) { if (text[k] === '{') d++; else if (text[k] === '}' &amp;&amp; --d === 0) return text.slice(a, k + 1); }
  return text.slice(a);
}
let loiJenkins = 0;
for (const tep of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const t = fs.readFileSync(&#96;&#36;{D}/&#36;{tep}&#36;{ban === 'va' ? '.va' : ''}&#96;, 'utf8');
  console.log(&#96;&#92;n[Jenkins] &#36;{tep}&#96;);
  const muc = [];
  for (const m of t.matchAll(/stage&#92;('([^']+)'&#92;)&#92;s*&#92;{/g)) muc.push([&#96;stage &#36;{m[1]}&#96;, khoiTu(t, m.index)]);
  for (const m of t.matchAll(/node&#92;('([^']+)'&#92;)&#92;s*&#92;{/g)) muc.push([&#96;node('&#36;{m[1]}')&#96;, khoiTu(t, m.index)]);
  for (const [ten, kh] of muc) {
    if (!ten.startsWith('node(') &amp;&amp; !/agent&#92;s*&#92;{&#92;s*(label|docker)/.test(kh)) continue; // stage không giữ agent thì bỏ qua
    const co = /timeout&#92;(/.test(kh);
    if (!co) loiJenkins++;
    console.log(&#96;  &#36;{ten.padEnd(18)} &#36;{co ? '✓ có timeout' : '✗ giữ agent mà không có timeout'}&#96;);
  }
}
console.log(&#96;&#92;nKết quả: GitLab &#36;{loiGitlab} lỗi, Jenkins &#36;{loiJenkins} lỗi&#96;);
ghiKq(&#96;treo-gitlab-&#36;{ban}&#96;, loiGitlab === 0, 'timeout + retry theo loại job');
ghiKq(&#96;treo-jenkins-&#36;{ban}&#96;, loiJenkins === 0, 'timeout cho mọi khối giữ agent');</code></pre>
<p>Lần 1, trên tệp gốc của bài 12.1 và 12.2:</p>
<div class="out">MÔ PHỎNG (soát tĩnh, không phải GitLab hay Jenkins thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry, timeout) và jenkins.io/doc/pipeline/steps/workflow-basic-steps (retry, timeout)

[GitLab] .gitlab-ci.yml — retry mặc định: "không có"
  test               timeout=-           retry=0 ✗ thiếu timeout; không tự chạy lại khi runner chết
  lint               timeout=-           retry=0 ✗ thiếu timeout; không tự chạy lại khi runner chết
  build-image        timeout=-           retry=0 ✗ thiếu timeout; không tự chạy lại khi runner chết
  deploy-review      timeout=-           retry=0 ✗ thiếu timeout
  stop-review        timeout=-           retry=0 ✗ thiếu timeout
  deploy-staging     timeout=-           retry=0 ✗ thiếu timeout
  deploy-production  timeout=-           retry=0 ✗ thiếu timeout

[Jenkins] Jenkinsfile
  stage test         ✓ có timeout
  stage build        ✓ có timeout
  stage scan         ✓ có timeout
  node('docker')     ✗ giữ agent mà không có timeout

[Jenkins] Jenkinsfile.deploy
  stage kiem-sha     ✗ giữ agent mà không có timeout
  stage deploy       ✓ có timeout

Kết quả: GitLab 10 lỗi, Jenkins 2 lỗi</div>
<p>Hai chỗ bạn có thể không để ý: pipeline GitLab <em>không có job nào</em> khai <code>timeout</code>, và hai khối Jenkins giữ agent (<code>node('docker')</code> trong <code>post</code>, stage <code>kiem-sha</code>) không có hạn chót. Khi đó "hạn" là giá trị mặc định ở cấp project hoặc runner, mà trang tài liệu <code>timeout</code> không ghi giá trị cụ thể, nên đừng đoán: mở cài đặt project của bạn mà đọc. Bản vá cho GitLab dùng đúng các từ khoá đã nói: <code>retry</code> ở mục <code>default</code> cho mọi job, <code>retry: 0</code> ghi đè ở các job deploy, và <code>timeout</code> ghi trực tiếp vào từng job (<code>timeout</code> trong <code>default</code> hiện ở sau một cờ tính năng mặc định tắt theo tài liệu, nên không dựa vào nó).</p>
<pre><code class="language-diff">--- 12.2/.gitlab-ci.yml
+++ 12.3/.gitlab-ci.yml
@@ -1,4 +1,4 @@
-# LabFlow trên GitLab CI, bản nghiệm thu (bài 12.2)
+# LabFlow trên GitLab CI, bản nghiệm thu (bài 12.2) + vá sau diễn tập (bài 12.3)
 include:
   - project: nhom-cua-ban/ci-templates
     ref: "0000000000000000000000000000000000000000" # thay bằng SHA thật
@@ -17,8 +17,12 @@
 
 default:
   tags: [jgc-lab]
+  retry:
+    max: 2
+    when: runner_system_failure
 
 test:
+  timeout: 10 minutes
   extends: .node-test
   needs: []
   parallel:
@@ -26,6 +30,7 @@
       - NODE: ["22", "24"]
 
 lint:
+  timeout: 5 minutes
   stage: test
   image: node:22-bookworm
   needs: []
@@ -34,6 +39,7 @@
     - shellcheck ci/*.sh
 
 build-image:
+  timeout: 15 minutes
   extends: .docker
   stage: build
   needs: [test]
@@ -45,6 +51,8 @@
     - docker push "$IMAGE_REPO:$CI_COMMIT_SHA"
 
 deploy-review:
+  timeout: 10 minutes
+  retry: 0
   extends: [.ssh, .chi-mr]
   stage: review
   needs: [build-image]
@@ -61,6 +69,8 @@
   resource_group: review/$CI_COMMIT_REF_SLUG
 
 stop-review:
+  timeout: 5 minutes
+  retry: 0
   extends: .ssh
   stage: review
   needs: []
@@ -80,6 +90,8 @@
   resource_group: review/$CI_COMMIT_REF_SLUG
 
 deploy-staging:
+  timeout: 10 minutes
+  retry: 0
   extends: [.ssh, .chi-main]
   stage: staging
   needs: [build-image, lint]
@@ -91,6 +103,8 @@
   resource_group: staging
 
 deploy-production:
+  timeout: 10 minutes
+  retry: 0
   extends: .ssh
   stage: production
   needs: [deploy-staging]</code></pre>
<p>Bản vá cho Jenkins thêm <code>timeout</code> quanh khối <code>labflowBao()</code> trong <code>post</code>, và <code>options { timeout(...) }</code> cho stage <code>kiem-sha</code>:</p>
<pre><code class="language-diff">--- Jenkinsfile
+++ Jenkinsfile
@@ -84,7 +84,9 @@
   post {
     always {
       node('docker') {
-        labflowBao()
+        timeout(time: 5, unit: 'MINUTES') {
+          labflowBao()
+        }
       }
     }
   }
--- Jenkinsfile.deploy
+++ Jenkinsfile.deploy
@@ -11,6 +11,7 @@
   stages {
     stage('kiem-sha') {
       agent { label 'deploy' }
+      options { timeout(time: 5, unit: 'MINUTES') }
       steps {
         sh './ci/kiem-sha.sh "$SHA"'
         milestone(1)</code></pre>
<p>Lưu hai bản vá thành <code>.gitlab-ci.va.yml</code>, <code>Jenkinsfile.va</code>, <code>Jenkinsfile.deploy.va</code> (cạnh bản gốc), rồi chạy lần 2:</p>
<div class="out">MÔ PHỎNG (soát tĩnh, không phải GitLab hay Jenkins thật) — quy tắc theo docs.gitlab.com/ci/yaml (retry, timeout) và jenkins.io/doc/pipeline/steps/workflow-basic-steps (retry, timeout)

[GitLab] .gitlab-ci.va.yml — retry mặc định: {"max":2,"when":"runner_system_failure"}
  test               timeout=10 minutes  retry=2 ✓
  lint               timeout=5 minutes   retry=2 ✓
  build-image        timeout=15 minutes  retry=2 ✓
  deploy-review      timeout=10 minutes  retry=0 ✓
  stop-review        timeout=5 minutes   retry=0 ✓
  deploy-staging     timeout=10 minutes  retry=0 ✓
  deploy-production  timeout=10 minutes  retry=0 ✓

[Jenkins] Jenkinsfile
  stage test         ✓ có timeout
  stage build        ✓ có timeout
  stage scan         ✓ có timeout
  node('docker')     ✓ có timeout

[Jenkins] Jenkinsfile.deploy
  stage kiem-sha     ✓ có timeout
  stage deploy       ✓ có timeout

Kết quả: GitLab 0 lỗi, Jenkins 0 lỗi</div>
<p>Phần Jenkins còn một mảnh bạn tự thử trên Jenkins thật vì nó gắn với khối <code>node</code> tường minh: bọc khối đó trong <code>retry(count: 2, conditions: [agent()])</code>. Đoạn dưới <strong>không chạy trong bài</strong> (máy soạn không có Jenkins); cú pháp lấy từ trang "Pipeline: Basic Steps".</p>
<div class="callout warn"><p><strong>Chỉ áp dụng cho khối <code>node</code> tường minh</strong> trong scripted pipeline hoặc trong <code>script {}</code>. Với pipeline declarative mà <code>agent</code> khai ở cấp stage, bạn <strong>không bọc <code>retry</code> kiểu này được</strong>: agent đã được cấp trước khi các <code>steps</code> chạy, nên <code>retry</code> đặt trong <code>steps</code> chạy lại lệnh trên cùng agent đã chết, không xin agent mới. Với trường hợp đó, kiểm trang Pipeline Syntax xem có tuỳ chọn chạy lại ở cấp stage phù hợp không; bài này chưa thử.</p></div>
<pre><code class="language-groovy">// Jenkinsfile (scripted/script): chạy lại cả khối node khi agent bị ngắt hoặc bị gỡ
retry(count: 2, conditions: [agent()]) {
  node('docker') {
    timeout(time: 10, unit: 'MINUTES') {
      sh './ci/test.sh'
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, GitLab Runner hay Docker) — trên máy bạn, cần thấy:</strong> bắt đầu một build dài vài chục giây rồi dừng agent giữa chừng (<code>docker compose stop agent-ci</code> trong lab 12.1; hoặc <code>docker compose stop runner</code> cho GitLab Runner của bài 0.1). Quan sát và ghi lại điều xảy ra: sau bao lâu job đổi trạng thái, sang trạng thái nào, <code>retry</code> có chạy không và chạy ở đâu. Bài không đưa đáp án có sẵn vì thời gian phát hiện phụ thuộc cấu hình của bạn. <strong>Đạt khi:</strong> biên bản có một dòng "agent dừng lúc …, job kết thúc lúc …, trạng thái …" bằng số thật của bạn, và job deploy không tự chạy lại.</p></div>

<h3>Diễn tập 2b: tiến trình deploy bị giết giữa chừng</h3>
<p>Runner chết giữa lúc <code>deploy.sh</code> đang nói chuyện với máy chủ thì <strong>máy chủ ở trạng thái nào?</strong> Đây là câu hỏi mà soát cấu hình không trả lời được. Script <code>nhan-lenh.sh</code> của bài 12.2 chạy các bước sau, và ta kill ở ba điểm. Ba thứ của shell sẽ gặp lại bên dưới:</p>
<ul>
<li><code>flock</code>: khoá tệp do <strong>hệ điều hành</strong> giữ. Tiến trình giữ khoá chết thì hệ điều hành tự nhả khoá.</li>
<li><code>trap … EXIT</code>: đăng ký một lệnh sẽ chạy khi script thoát (thành công, lỗi, hoặc bị SIGTERM), thường dùng để nhả khoá. SIGKILL thì không cho chạy.</li>
<li><code>kill -0 PID</code>: hỏi "tiến trình số <code>PID</code> còn sống không?" mà <strong>không giết gì</strong>. PID (process ID) là số hiệu hệ điều hành gán cho mỗi tiến trình đang chạy.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giữ khoá</span><span class="lz-d">Mỗi môi trường một lượt deploy. Có <code>flock</code> thì dùng, không thì tạo thư mục khoá bằng <code>mkdir</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kéo ảnh mới (pull)</span><span class="lz-d">Bản cũ vẫn đang chạy. <strong>K1 và K2 giết ở đây.</strong></span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gỡ bản cũ</span><span class="lz-d">Từ giây này web chưa có container nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bật bản mới (run)</span><span class="lz-d"><strong>K3 giết trước bước này.</strong></span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi bản đang chạy</span><span class="lz-d">Tệp <code>state</code> ghi SHA. Lượt sau đọc nó làm "previous" để quay lui.</span></div>
</div>
<p>Cách diễn tập: <code>docker</code> giả của bài 12.2 được thêm một công tắc <code>GIA_CHAM</code> làm bước <code>pull</code> hoặc <code>run</code> chậm 3 giây và ghi một tệp dấu hiệu; chương trình diễn tập đợi tệp đó rồi giết cả nhóm tiến trình của <code>deploy.sh</code>, giống như runner biến mất. <code>deploy.sh</code>, <code>smoke.sh</code> và <code>nhan-lenh.sh</code> là <strong>thật</strong>; chỉ <code>ssh</code> và <code>docker</code> là giả (<code>du-an/tap/</code>). Bản vá cho <code>tap/docker</code>:</p>
<pre><code class="language-diff">--- 12.2/tap/docker
+++ 12.3/tap/docker
@@ -10,7 +10,14 @@
 const nghi = (ms) =&gt; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
 const song = (pid) =&gt; { try { process.kill(pid, 0); return true; } catch { return false; } };
 
+// diễn tập: GIA_CHAM=pull|run làm bước đó chậm 3 giây và ghi dấu hiệu để chương trình diễn tập biết lúc nào kill
+const cham = (buoc) =&gt; {
+  if (process.env.GIA_CHAM !== buoc) return;
+  fs.writeFileSync(process.env.GIA_DAU_HIEU, buoc);
+  nghi(3000);
+};
 if (lenh === 'pull') {
+  cham('pull');
   if (!fs.existsSync(anh(a[0]))) { console.error('khong co anh trong kho'); process.exit(1); }
 } else if (lenh === 'rm') {
   const f = so(a.at(-1));
@@ -20,6 +27,7 @@
   while (song(pid)) nghi(50);
   fs.rmSync(f);
 } else if (lenh === 'run') {
+  cham('run');
   const ten = a[a.indexOf('--name') + 1];
   const dang = fs.readdirSync(process.env.GIA_HOP).map((f) =&gt; JSON.parse(fs.readFileSync(&#96;&#36;{process.env.GIA_HOP}/&#36;{f}&#96;, 'utf8')).cong);
   let cong = Number(a[a.indexOf('-p') + 1].split(':')[1]);</code></pre>
<pre><code class="language-javascript">// Diễn tập 2b: runner chết GIỮA lúc deploy. deploy.sh và nhan-lenh.sh là THẬT; ssh và docker là GIẢ (du-an/tap).
// Dùng: node 03-chet-giua-deploy.mjs goc   (nhan-lenh.goc.sh)   |   node 03-chet-giua-deploy.mjs va   (nhan-lenh.va.sh)
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const ban = process.argv[2] ?? 'goc';
const tam = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/chet-&#96;);
const sha = (t) =&gt; crypto.createHash('sha1').update(t).digest('hex');
const [A, B] = ['ban-A', 'ban-B'].map(sha);
const repo = 'registry.example/nhom/labflow';
const CONG = 20410;
const nghi = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

for (const d of ['may/state', 'hop', 'khoa', 'viec']) fs.mkdirSync(&#96;&#36;{tam}/&#36;{d}&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/may/registry-repo&#96;, repo);
fs.writeFileSync(&#96;&#36;{tam}/may/port-production&#96;, String(CONG));
fs.writeFileSync(&#96;&#36;{tam}/khoa/production&#96;, 'production');
for (const s of [A, B]) fs.cpSync(&#96;&#36;{D}/app/src&#96;, &#96;&#36;{tam}/kho/&#36;{repo}/&#36;{s}&#96;, { recursive: true });

const moiTruong = (them = {}) =&gt; ({
  ...process.env, PATH: &#96;&#36;{D}/tap:&#36;{process.env.PATH}&#96;,
  GIA_MAY_CHU: &#96;&#36;{D}/may-chu/nhan-lenh.&#36;{ban}.sh&#96;, GIA_KHO: &#96;&#36;{tam}/kho&#96;, GIA_HOP: &#96;&#36;{tam}/hop&#96;,
  GIA_DAU_HIEU: &#96;&#36;{tam}/dau-hieu&#96;, LABFLOW_DIR: &#96;&#36;{tam}/may&#96;, SSH_PRIVATE_KEY: &#96;&#36;{tam}/khoa/production&#96;,
  SSH_KNOWN_HOSTS: '/dev/null', DEPLOY_HOST: 'may-tap', SMOKE_TRIES: '10', SMOKE_WAIT: '0.2',
  APP_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96;, ...them,
});
const gon = (s) =&gt; s.replace(/[0-9a-f]{40}/g, (m) =&gt; &#96;&#36;{m.slice(0, 8)}…&#96;);
const dangChay = async () =&gt; {
  try { return gon((await (await fetch(&#96;http://127.0.0.1:&#36;{CONG}/health&#96;)).json()).version); }
  catch { return 'không ai nghe'; }
};
const deploySync = (s, them) =&gt; spawnSync(&#96;&#36;{D}/app/ci/deploy.sh&#96;, ['production', s], { cwd: &#96;&#36;{tam}/viec&#96;, env: moiTruong(them), encoding: 'utf8', timeout: 20000 });

// chạy deploy.sh ở nhóm tiến trình riêng, đợi tới khi docker giả báo "đang ở bước X", rồi kill cả nhóm
async function killGiua(buoc, tinHieu) {
  fs.rmSync(&#96;&#36;{tam}/dau-hieu&#96;, { force: true });
  const con = spawn(&#96;&#36;{D}/app/ci/deploy.sh&#96;, ['production', B],
    { cwd: &#96;&#36;{tam}/viec&#96;, env: moiTruong({ GIA_CHAM: buoc }), detached: true, stdio: 'ignore' });
  const xong = new Promise((r) =&gt; con.on('exit', r));
  for (let i = 0; i &lt; 250 &amp;&amp; !fs.existsSync(&#96;&#36;{tam}/dau-hieu&#96;); i++) await nghi(20);
  process.kill(-con.pid, tinHieu);
  await xong;
}
const khoaCon = () =&gt; fs.readdirSync(&#96;&#36;{tam}/may/state&#96;).filter((f) =&gt; f.endsWith('.lockd') || f.endsWith('.lock')).join(',') || 'không';
const trangThai = () =&gt; gon(fs.readFileSync(&#96;&#36;{tam}/may/state/production&#96;, 'utf8').trim());

console.log(&#96;bản nhan-lenh: &#36;{ban}   A=&#36;{A.slice(0, 8)} (đang chạy tốt)  B=&#36;{B.slice(0, 8)} (bản mới)&#96;);
try {
  const goc = deploySync(A);
  console.log(&#96;dựng nền: deploy A -&gt; mã thoát &#36;{goc.status}, đang chạy &#36;{await dangChay()}&#96;);

  const kich = [
    ['K1', 'kill SIGTERM lúc kéo ảnh (pull)', 'pull', 'SIGTERM'],
    ['K2', 'kill SIGKILL lúc kéo ảnh (pull)', 'pull', 'SIGKILL'],
  ];
  for (const [id, ten, buoc, tin] of kich) {
    await killGiua(buoc, tin);
    const luc = { chay: await dangChay(), khoa: khoaCon(), tt: trangThai() };
    const lai = deploySync(B);
    console.log(&#96;&#92;n== &#36;{id}: &#36;{ten} ==&#96;);
    console.log(&#96;ngay sau kill : production=&#36;{luc.chay}  khoá còn lại=&#36;{luc.khoa}  state=&#36;{luc.tt}&#96;);
    console.log(&#96;chạy lại deploy B -&gt; mã thoát &#36;{lai.status}, đang chạy &#36;{await dangChay()}&#96;);
    const dat = luc.chay === gon(A) &amp;&amp; lai.status === 0;
    console.log(dat ? &#96;&#36;{id}: ĐẠT&#96; : &#96;&#36;{id}: HỎNG (khoá mồ côi chặn lượt sau, hoặc bản cũ không còn chạy)&#96;);
    ghiKq(&#96;chet-&#36;{id}-&#36;{ban}&#96;, dat, ten);
    if (!dat) { for (const f of fs.readdirSync(&#96;&#36;{tam}/may/state&#96;)) if (f.endsWith('.lockd')) fs.rmSync(&#96;&#36;{tam}/may/state/&#36;{f}&#96;, { recursive: true }); }
    deploySync(A); // đưa production về A cho kịch bản kế
  }

  await killGiua('run', 'SIGKILL');
  const luc = { chay: await dangChay(), tt: trangThai() };
  for (const f of fs.readdirSync(&#96;&#36;{tam}/may/state&#96;)) if (f.endsWith('.lockd')) fs.rmSync(&#96;&#36;{tam}/may/state/&#36;{f}&#96;, { recursive: true });
  const tuLanh = deploySync(A);
  console.log('&#92;n== K3: kill SIGKILL sau khi gỡ bản cũ, trước khi bật bản mới ==');
  console.log(&#96;ngay sau kill : production=&#36;{luc.chay}  state=&#36;{luc.tt}&#96;);
  console.log(&#96;chạy lại deploy A (bản ghi trong state) -&gt; mã thoát &#36;{tuLanh.status}, đang chạy &#36;{await dangChay()}&#96;);
  const dat3 = luc.chay === 'không ai nghe' &amp;&amp; luc.tt === gon(A) &amp;&amp; tuLanh.status === 0 &amp;&amp; (await dangChay()) === gon(A);
  console.log(dat3 ? 'K3: ĐẠT (có đường tự lành, nhưng web đã chết trong khoảng giữa)' : 'K3: HỎNG');
  ghiKq(&#96;chet-K3-&#36;{ban}&#96;, dat3, 'kill sau khi gỡ bản cũ');
} finally {
  for (const f of fs.readdirSync(&#96;&#36;{tam}/hop&#96;)) {
    try { execFileSync(&#96;&#36;{D}/tap/docker&#96;, ['rm', '-f', f.replace('.json', '')], { env: moiTruong() }); } catch {}
  }
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Lần 1, với <code>nhan-lenh.goc.sh</code> (bản của bài 12.2):</p>
<div class="out">bản nhan-lenh: goc   A=1ccba934 (đang chạy tốt)  B=7e9d5c7c (bản mới)
dựng nền: deploy A -&gt; mã thoát 0, đang chạy 1ccba934…

== K1: kill SIGTERM lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=không  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 0, đang chạy 7e9d5c7c…
K1: ĐẠT

== K2: kill SIGKILL lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=production.lockd  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 1, đang chạy 1ccba934…
K2: HỎNG (khoá mồ côi chặn lượt sau, hoặc bản cũ không còn chạy)

== K3: kill SIGKILL sau khi gỡ bản cũ, trước khi bật bản mới ==
ngay sau kill : production=không ai nghe  state=1ccba934…
chạy lại deploy A (bản ghi trong state) -&gt; mã thoát 0, đang chạy 1ccba934…
K3: ĐẠT (có đường tự lành, nhưng web đã chết trong khoảng giữa)</div>
<p>K1 (SIGTERM, tức "xin dừng lịch sự") ổn: bản cũ vẫn chạy, khoá được nhả (bẫy <code>EXIT</code> chạy kịp), lượt sau thành công. <strong>K2 (SIGKILL, "giết thẳng", không cho dọn) hỏng</strong>: thư mục khoá <code>production.lockd</code> còn mồ côi, và mọi lượt deploy sau đó bị từ chối ("đang có lần deploy khác") mãi cho tới khi có người xoá tay. Đây không phải lỗi bịa: nhánh dự phòng <code>mkdir</code> của script không có cách nhận ra chủ khoá đã chết. Trên máy Linux có <code>flock</code>, hệ điều hành tự nhả khoá khi tiến trình chết, nhưng nhánh đó <strong>chưa chạy ở đây</strong> vì máy soạn (macOS) không có <code>flock</code>. Vậy đây là một phát hiện của diễn tập: một nhánh mã chưa từng bị thử.</p>
<p>K3 là điều đáng đọc kỹ: kill sau khi gỡ bản cũ và trước khi bật bản mới, <strong>web chết thật</strong> ("không ai nghe") trong khoảng đó. Tệp <code>state</code> vẫn ghi bản cũ, nên chạy lại deploy với SHA đó tự lành. Khoảng chết này là hệ quả của cách "tráo container" trên một máy, không phải lỗi script. Muốn không có nó phải có hai bản chạy cùng lúc (rolling update, blue/green), thứ mà <a href="/courses/kubernetes">khoá kubernetes</a> sẽ dạy. Với một VPS, cái bạn làm được là biết nó tồn tại, giữ nó ngắn, và có đường tự lành.</p>
<p>Bản vá cho K2 ghi PID của chủ khoá vào thư mục khoá; ai thấy khoá còn mà PID đã chết thì nhặt lại. Dưới đây là phần khác biệt:</p>
<pre><code class="language-diff">--- goc/nhan-lenh.sh
+++ va/nhan-lenh.sh
@@ -29,8 +29,18 @@
   exec 9&gt;"$goc/state/$ten.lock"
   flock -n 9 || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
 else
-  mkdir "$goc/state/$ten.lockd" 2&gt;/dev/null || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
-  trap 'rmdir "$goc/state/$ten.lockd"' EXIT
+  khoa="$goc/state/$ten.lockd"
+  if ! mkdir "$khoa" 2&gt;/dev/null; then
+    # khoá còn lại từ tiến trình đã chết (bị kill -9) thì nhặt lại; còn sống thì từ chối
+    chu="$(cat "$khoa/pid" 2&gt;/dev/null || echo 0)"
+    if [[ "$chu" =~ ^[0-9]+$ ]] &amp;&amp; [[ "$chu" -gt 0 ]] &amp;&amp; kill -0 "$chu" 2&gt;/dev/null; then
+      echo "dang co lan deploy khac" &gt;&amp;2; exit 75
+    fi
+    rm -rf "$khoa"
+    mkdir "$khoa" 2&gt;/dev/null || { echo "dang co lan deploy khac" &gt;&amp;2; exit 75; }
+  fi
+  echo "$$" &gt; "$khoa/pid"
+  trap 'rm -rf "$khoa"' EXIT
 fi
 
 repo="$(cat "$goc/registry-repo")"</code></pre>
<p>Lưu thành <code>nhan-lenh.va.sh</code> và chạy lần 2:</p>
<div class="out">bản nhan-lenh: va   A=1ccba934 (đang chạy tốt)  B=7e9d5c7c (bản mới)
dựng nền: deploy A -&gt; mã thoát 0, đang chạy 1ccba934…

== K1: kill SIGTERM lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=không  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 0, đang chạy 7e9d5c7c…
K1: ĐẠT

== K2: kill SIGKILL lúc kéo ảnh (pull) ==
ngay sau kill : production=1ccba934…  khoá còn lại=production.lockd  state=1ccba934…
chạy lại deploy B -&gt; mã thoát 0, đang chạy 7e9d5c7c…
K2: ĐẠT

== K3: kill SIGKILL sau khi gỡ bản cũ, trước khi bật bản mới ==
ngay sau kill : production=không ai nghe  state=1ccba934…
chạy lại deploy A (bản ghi trong state) -&gt; mã thoát 0, đang chạy 1ccba934…
K3: ĐẠT (có đường tự lành, nhưng web đã chết trong khoảng giữa)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>retry</code> cho mọi job "cho chắc".</strong> Nhìn K2 và K3: một lượt deploy bị giết dở có thể đã gỡ bản cũ. Nếu runner tự chạy lại ngay, lượt thứ hai có thể chạm vào máy chủ khi lượt một chưa nhả khoá, hoặc đè lên trạng thái lửng. Với test và lint, chạy lại hai lần cho cùng kết quả. Với deploy, "chạy lại" là một quyết định của người đã nhìn vào <code>/health</code>. Giới hạn của bản vá: <code>kill -0</code> trên PID có thể trúng một tiến trình khác nếu hệ điều hành đã cấp lại PID đó. Với script nhỏ một máy chủ thì chấp nhận được; ở quy mô lớn hơn dùng <code>flock</code>.</p></div>

<h3>Diễn tập 3: bản deploy hỏng. Bốn kiểu, một bảng kỳ vọng</h3>
<p>Bài 12.2 diễn tập một kiểu hỏng (mất route). Ở đây ta làm bốn kiểu khác nhau, mỗi kiểu ứng với một chuyện đã xảy ra hoặc dễ xảy ra:</p>
<table>
<thead><tr><th>#</th><th>Lỗi bật</th><th>Kỳ vọng viết trước</th></tr></thead>
<tbody>
<tr><td>H1</td><td>Bản bật lên rồi chết ngay</td><td>Smoke test hỏng, quay lui về bản tốt, job đỏ</td></tr>
<tr><td>H2</td><td>Bản chạy nhưng <code>/health</code> báo sai phiên bản (kiểu "production vẫn chạy bản build cũ")</td><td>Smoke test hỏi đúng SHA nên bắt được, quay lui, job đỏ</td></tr>
<tr><td>H3</td><td>Commit chưa từng dựng ảnh</td><td>Kéo ảnh lỗi ngay, bản tốt vẫn chạy; script vẫn đi qua nhánh quay lui (cài lại bản trước), job đỏ</td></tr>
<tr><td>H4</td><td>Bản hỏng, mà ảnh bản trước đã bị dọn khỏi kho</td><td>Quay lui cũng hỏng, in "gọi người trực", job đỏ</td></tr>
</tbody>
</table>
<p>Các chương trình thật được dùng: <code>deploy.sh</code>, <code>smoke.sh</code> (hỏi <code>/health</code> có đúng SHA, rồi gọi ba route cốt lõi) và <code>nhan-lenh.va.sh</code>. Máy chủ và kho ảnh vẫn là bản giả.</p>
<pre><code class="language-javascript">// Diễn tập 3: cố tình đẩy bốn kiểu bản hỏng. deploy.sh, smoke.sh, nhan-lenh.va.sh là THẬT; ssh và docker là GIẢ (du-an/tap).
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const tam = fs.mkdtempSync(&#96;&#36;{os.tmpdir()}/hong-&#96;);
const sha = (t) =&gt; crypto.createHash('sha1').update(t).digest('hex');
const repo = 'registry.example/nhom/labflow';
const CONG = 20411;
const ngan = (s) =&gt; s.replace(/[0-9a-f]{40}/g, (m) =&gt; &#96;&#36;{m.slice(0, 8)}…&#96;);

for (const d of ['may/state', 'hop', 'khoa', 'viec']) fs.mkdirSync(&#96;&#36;{tam}/&#36;{d}&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/may/registry-repo&#96;, repo);
fs.writeFileSync(&#96;&#36;{tam}/may/port-production&#96;, String(CONG));
fs.writeFileSync(&#96;&#36;{tam}/khoa/production&#96;, 'production');
const dung = (ten, sua = (x) =&gt; x) =&gt; { // "dựng ảnh" = chép mã vào kho giả, có thể sửa server.mjs
  const s = sha(ten); const d = &#96;&#36;{tam}/kho/&#36;{repo}/&#36;{s}&#96;;
  fs.cpSync(&#96;&#36;{D}/app/src&#96;, d, { recursive: true });
  fs.writeFileSync(&#96;&#36;{d}/server.mjs&#96;, sua(fs.readFileSync(&#96;&#36;{d}/server.mjs&#96;, 'utf8')));
  return s;
};
const tot = dung('tot');
const chet = dung('chet-ngay-khi-bat', () =&gt; 'process.exit(1);&#92;n');
const buCu = dung('bao-sai-ban', (x) =&gt; x.replace("process.env.APP_VERSION ?? 'dev'", "'phien-ban-cu'"));
const chuaDung = sha('chua-tung-dung-anh'); // commit chưa từng có ảnh trong kho

const env = () =&gt; ({ ...process.env, PATH: &#96;&#36;{D}/tap:&#36;{process.env.PATH}&#96;, GIA_MAY_CHU: &#96;&#36;{D}/may-chu/nhan-lenh.va.sh&#96;,
  GIA_KHO: &#96;&#36;{tam}/kho&#96;, GIA_HOP: &#96;&#36;{tam}/hop&#96;, LABFLOW_DIR: &#96;&#36;{tam}/may&#96;, SSH_PRIVATE_KEY: &#96;&#36;{tam}/khoa/production&#96;,
  SSH_KNOWN_HOSTS: '/dev/null', DEPLOY_HOST: 'may-tap', SMOKE_TRIES: '4', SMOKE_WAIT: '0.2', APP_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96; });
const deploy = (s) =&gt; spawnSync(&#96;&#36;{D}/app/ci/deploy.sh&#96;, ['production', s], { cwd: &#96;&#36;{tam}/viec&#96;, env: env(), encoding: 'utf8', timeout: 20000 });
const dangChay = async () =&gt; {
  try { return ngan((await (await fetch(&#96;http://127.0.0.1:&#36;{CONG}/health&#96;)).json()).version); } catch { return 'không ai nghe'; }
};

const kich = [
  ['H1', 'bản bật lên rồi chết ngay', chet, 'DA QUAY LUI'],
  ['H2', 'bản chạy nhưng báo sai phiên bản (build cũ)', buCu, 'DA QUAY LUI'],
  ['H3', 'commit chưa từng dựng ảnh', chuaDung, null],
  ['H4', 'bản hỏng, mà ảnh bản trước đã bị dọn khỏi kho', buCu, 'QUAY LUI CUNG HONG'],
];
console.log(&#96;bản tốt = &#36;{tot.slice(0, 8)}…  (mỗi kịch bản bắt đầu từ production đang chạy bản tốt)&#96;);
try {
  for (const [id, ten, s, mong] of kich) {
    deploy(tot); // production đang chạy bản tốt
    if (id === 'H4') fs.rmSync(&#96;&#36;{tam}/kho/&#36;{repo}/&#36;{tot}&#96;, { recursive: true }); // kho dọn mất ảnh bản tốt
    const r = deploy(s);
    const dong = ngan(r.stdout + r.stderr).trim().split('&#92;n');
    const cuoi = dong.slice(-2).join(' | ');
    const sau = await dangChay();
    const khopLoi = mong === null ? true : cuoi.includes(mong);
    const dat = r.status === 1 &amp;&amp; khopLoi;
    console.log(&#96;&#92;n== &#36;{id}: &#36;{ten} ==&#96;);
    console.log(&#96;job: mã thoát &#36;{r.status} &#36;{r.status === 0 ? '(XANH — sai!)' : '(đỏ)'}&#96;);
    console.log(&#96;dòng cuối: &#36;{cuoi}&#96;);
    console.log(&#96;production sau đó: &#36;{sau}&#96;);
    console.log(&#96;&#36;{id}: &#36;{dat ? 'ĐẠT' : 'HỎNG'}&#96;);
    ghiKq(&#96;deploy-&#36;{id}&#96;, dat, ten);
  }
} finally {
  for (const f of fs.readdirSync(&#96;&#36;{tam}/hop&#96;)) {
    try { execFileSync(&#96;&#36;{D}/tap/docker&#96;, ['rm', '-f', f.replace('.json', '')], { env: env() }); } catch {}
  }
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<div class="out">bản tốt = ac571013…  (mỗi kịch bản bắt đầu từ production đang chạy bản tốt)

== H1: bản bật lên rồi chết ngay ==
job: mã thoát 1 (đỏ)
dòng cuối: SMOKE OK | DA QUAY LUI (job van DO)
production sau đó: ac571013…
H1: ĐẠT

== H2: bản chạy nhưng báo sai phiên bản (build cũ) ==
job: mã thoát 1 (đỏ)
dòng cuối: SMOKE OK | DA QUAY LUI (job van DO)
production sau đó: ac571013…
H2: ĐẠT

== H3: commit chưa từng dựng ảnh ==
job: mã thoát 1 (đỏ)
dòng cuối: DA QUAY LUI (job van DO) | khong co anh trong kho
production sau đó: ac571013…
H3: ĐẠT

== H4: bản hỏng, mà ảnh bản trước đã bị dọn khỏi kho ==
job: mã thoát 1 (đỏ)
dòng cuối: QUAY LUI CUNG HONG: goi nguoi truc | khong co anh trong kho
production sau đó: phien-ban-cu
H4: ĐẠT</div>
<p>Đọc kết quả cho đúng. Cả bốn đều "ĐẠT" theo kỳ vọng đã viết, nhưng H4 không phải một tin vui: dòng cuối <code>QUAY LUI CUNG HONG: goi nguoi truc</code> nghĩa là production <strong>đang chạy bản hỏng</strong> (<code>phien-ban-cu</code>) và chỉ có người mới cứu được. Pipeline làm đúng việc của nó (báo to, đỏ) nhưng không thể tự lành. Nguyên nhân gốc nằm ngoài pipeline: chính sách dọn registry xoá mất ảnh bản trước. Quy tắc rút ra cho README: <strong>kho phải giữ ít nhất hai bản đã deploy gần nhất</strong>; kho ảnh và chính sách giữ đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">bài 10.5</a>.</p>
<p>Hai dòng cuối của mỗi kịch bản cần đọc đúng thứ tự thời gian, vì chương trình chỉ in hai dòng cuối:</p>
<ul>
<li><strong>H1, H2: <code>SMOKE OK | DA QUAY LUI</code>.</strong> <code>SMOKE HONG</code> đã xuất hiện ở lần smoke <em>đầu</em> (trên bản mới, trước khi quay lui) nên nằm ngoài hai dòng cuối. Lần smoke <em>thứ hai</em> chạy sau khi quay lui, trên bản trước, và in <code>SMOKE OK</code>. Log đầy đủ của H1 theo thứ tự: <code>SMOKE HONG: /health khong bao dung ban</code>, <code>HONG: quay lui production ve ac571013</code>, ba dòng <code>200 …</code>, <code>SMOKE OK</code>, <code>DA QUAY LUI (job van DO)</code>.</li>
<li><strong>H3: <code>DA QUAY LUI (job van DO) | khong co anh trong kho</code>, dù chưa gỡ gì.</strong> <code>deploy.sh</code> không phân biệt "bản mới bật lên rồi hỏng" với "kéo ảnh không được": máy chủ trả mã khác 0 thì nó vào nhánh quay lui và triển khai lại bản trước. Ở H3 bản trước chính là bản đang chạy, nên hệ quả là container của bản tốt bị tạo lại (web có thể chớp tắt vài giây), không phải "web hoàn toàn không bị đụng". Dòng <code>khong co anh trong kho</code> là thông báo lỗi của lần kéo hỏng, xảy ra <em>đầu tiên</em> nhưng chương trình nối đầu ra lỗi (stderr) sau đầu ra thường nên nó nằm cuối.</li>
</ul>
<p>Cũng để ý H2 và H3: "job đỏ dù đã quay lui xong" là <strong>chủ ý</strong>. Nếu quay lui xong mà job xanh, đội sẽ không biết bản mới hỏng và tiếp tục đẩy nó.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab, Jenkins, Docker hay máy chủ thật) — trên máy bạn, cần thấy:</strong> trên môi trường staging của lab, tạo một commit làm mất route <code>/api/phong</code> (đổi tên route trong <code>src/server.mjs</code>), để pipeline chạy tới <code>deploy-staging</code> (GitLab) hoặc job deploy (Jenkins). Job phải <strong>đỏ</strong>, log có theo thứ tự <code>SMOKE HONG: route cot loi</code> (lần smoke đầu, trên bản mới), <code>HONG: quay lui …</code>, rồi <code>SMOKE OK</code> (smoke lại sau quay lui) và <code>DA QUAY LUI (job van DO)</code>, và <code>curl</code> vào <code>/health</code> của staging phải trả về SHA của bản tốt trước đó. <strong>Đạt khi:</strong> biên bản có ba thứ: ảnh chụp job đỏ, dòng log quay lui, và kết quả <code>curl</code> sau đó.</p></div>

<h3>Đo: bảng thời gian build, và vì sao một lần chạy không là số đo</h3>
<p>"Pipeline chậm" chưa phải thông tin. Nghiệm thu cần ba con số tách nhau: <strong>thời gian chờ hàng đợi</strong> (job đã sẵn sàng nhưng chưa có runner), <strong>thời gian chạy</strong> của từng job, và <strong>thời gian cả pipeline</strong>, vốn bằng đường dài nhất qua các job phụ thuộc nhau chứ không bằng tổng. Cách lấy từng số từ API của GitLab và Jenkins đã ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">bài 10.3</a>, và phép đo trước/sau ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-11-3-cau-chuyen">bài 11.3</a>. Bài này thêm phần chưa có: tính <strong>đường tới hạn</strong> từ chính tệp cấu hình, và đặt <strong>ngân sách</strong> để biết "đạt" nghĩa là gì.</p>
<p>Liên tưởng: một bữa tiệc có bốn món. Nếu bếp có một đầu bếp thì thời gian là tổng bốn món. Nếu có hai đầu bếp, thời gian là món dài nhất cộng món phải làm sau nó. Bảo "thêm bếp cho nhanh" chỉ đúng khi món chậm nhất không nằm cuối một dây chuyền.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đường tới hạn</span><span class="lz-t">test (≈ 2,2 s)</span><span class="lz-d">Chạy đầu tiên. <code>test[1]</code> và <code>test[2]</code> chạy song song nên cộng lại vẫn ≈ 2,2 s.</span></div>
<div class="lz-step"><span class="lz-k">Đường tới hạn</span><span class="lz-t">build-image (120 s, giả định)</span><span class="lz-d">Chỉ chờ <code>test</code> (nhờ <code>needs</code>), không chờ <code>lint</code>.</span></div>
<div class="lz-step"><span class="lz-k">Đường tới hạn</span><span class="lz-t">deploy-staging (30 s, giả định)</span><span class="lz-d">Chờ <code>build-image</code> xong.</span></div>
<div class="lz-step"><span class="lz-k">Song song</span><span class="lz-t">lint (90 s, giả định)</span><span class="lz-d">Chạy cạnh <code>test</code> và <code>build-image</code>, xong trước khi <code>build-image</code> kết thúc, nên không kéo dài tổng.</span></div>
</div>
<p><strong>Phép cộng ghi sẵn.</strong> Đường tới hạn: 2,2 + 120 + 30 = <strong>152,2 giây</strong>. Chạy từng job một: 2,2 + 2,2 + 90 + 120 + 30 = <strong>244,4 giây</strong>. Hai số này chính là hai ô của bảng B ở dưới (theo <code>needs</code> với 2 hoặc vô hạn runner, và tuần tự). Lưu ý "vô hạn runner" không nhanh hơn 2 runner ở đây vì chuỗi <code>test</code> → <code>build-image</code> → <code>deploy-staging</code> phải đi lần lượt.</p>
<pre><code class="language-javascript">// Bảng thời gian build: ĐO các bước chạy được ở máy, rồi TÍNH thời gian cả pipeline từ chính .gitlab-ci.va.yml.
// Dùng: node 05-do-thoi-gian.mjs [ten-job=giay ...]   (các job không đo được thì tự điền giả định, in rõ là giả định)
//       node 05-do-thoi-gian.mjs --that=&lt;so-giay&gt;        (bạn đã đo pipeline THẬT: nhập trung vị cả pipeline, biên bản sẽ hiện ✓ thay vì ⚠)
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { ghiKq } from './ghi-kq.mjs';

const D = &#96;&#36;{import.meta.dirname}/du-an&#96;;
const doiSo = process.argv.slice(2);
const that = doiSo.find((a) =&gt; a.startsWith('--that='));
const GIA_DINH = Object.fromEntries(doiSo.filter((a) =&gt; !a.startsWith('--')).map((a) =&gt; a.split('=')).map(([k, v]) =&gt; [k, Number(v) * 1000]));
const SO_LAN = 5;
const sh = (lenh, doiSo, them = {}) =&gt; {
  const r = spawnSync(lenh, doiSo, { cwd: &#96;&#36;{D}/app&#96;, env: { ...process.env, ...them }, encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) throw new Error(&#96;&#36;{lenh} &#36;{doiSo.join(' ')} thoát &#36;{r.status}&#92;n&#36;{r.stdout}&#36;{r.stderr}&#96;);
};
const buoc = {
  'test.sh': () =&gt; sh('./ci/test.sh', []),
  'smoke.sh': () =&gt; sh('./ci/smoke.sh', [], { PORT: '20412' }),
  'smoke.sh (SMOKE_WAIT=0.2)': () =&gt; sh('./ci/smoke.sh', [], { PORT: '20412', SMOKE_WAIT: '0.2' }),
  'shellcheck': () =&gt; sh('shellcheck', fs.readdirSync(&#96;&#36;{D}/app/ci&#96;).map((f) =&gt; &#96;ci/&#36;{f}&#96;)),
  'scan.sh (thư mục)': () =&gt; sh('./ci/scan.sh', ['.']),
};
const trungVi = (a) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.floor(a.length / 2)];
const mau = {};
console.log('Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác. 1 lượt chạy nóng máy bị bỏ, rồi', SO_LAN, 'lượt đo.');
console.log('bước                 | min ms | trung vị ms | max ms');
for (const [ten, chay] of Object.entries(buoc)) {
  chay(); // chạy nóng máy: nạp cache đĩa, không tính
  const ms = [];
  for (let i = 0; i &lt; SO_LAN; i++) { const t = performance.now(); chay(); ms.push(Math.round(performance.now() - t)); }
  mau[ten] = ms;
  console.log(&#96;&#36;{ten.padEnd(21)}| &#36;{String(Math.min(...ms)).padStart(6)} | &#36;{String(trungVi(ms)).padStart(11)} | &#36;{String(Math.max(...ms)).padStart(6)}&#96;);
}
const tv = (t) =&gt; trungVi(mau[t]);

// ---- dựng danh sách job của pipeline trên nhánh chính từ .gitlab-ci.va.yml ----
const doc = yaml.load(fs.readFileSync(&#96;&#36;{D}/app/.gitlab-ci.va.yml&#96;, 'utf8'));
const mauCI = yaml.load(fs.readFileSync(&#96;&#36;{D}/ci-templates/labflow-mau.yml&#96;, 'utf8'));
const gop = (j) =&gt; Object.assign({}, ...[j.extends ?? []].flat().map((e) =&gt; mauCI[e] ?? {}), j);
const thoiGianJob = { test: tv('test.sh') + tv('smoke.sh'), lint: tv('shellcheck') };
const jobs = []; const choNguoi = [];
for (const [ten, j0] of Object.entries(doc)) {
  if (['include', 'workflow', 'stages', 'default'].includes(ten) || ten.startsWith('.')) continue;
  const j = gop(j0); const luat = j.rules ?? [];
  if (luat.length &amp;&amp; luat.every((r) =&gt; String(r.if).includes('merge_request_event'))) continue; // chỉ chạy ở MR
  if (luat.some((r) =&gt; r.when === 'manual')) { choNguoi.push(ten); continue; }
  const n = j.parallel?.matrix ? j.parallel.matrix.reduce((s, m) =&gt; s + Object.values(m).reduce((p, v) =&gt; p * v.length, 1), 0) : 1;
  for (let i = 0; i &lt; n; i++) jobs.push({ ten: n &gt; 1 ? &#96;&#36;{ten}[&#36;{i + 1}]&#96; : ten, goc: ten, stage: doc.stages.indexOf(j.stage), needs: j.needs });
}
const dep = (j, cheDo) =&gt; (cheDo === 'stages' || j.needs === undefined)
  ? jobs.filter((x) =&gt; x.stage &lt; j.stage)
  : jobs.filter((x) =&gt; j.needs.includes(x.goc));
// xếp lịch: R runner, job sẵn sàng khi mọi phụ thuộc xong; ưu tiên stage nhỏ trước
function xepLich(dur, cheDo, R) {
  const xong = {}; const chay = []; let t = 0; const cho = new Set(jobs);
  while (cho.size || chay.length) {
    for (const j of [...cho].sort((a, b) =&gt; a.stage - b.stage)) {
      if (chay.length &lt; R &amp;&amp; dep(j, cheDo).every((d) =&gt; d.ten in xong)) { chay.push({ j, het: t + (dur[j.goc] ?? 0) }); cho.delete(j); }
    }
    chay.sort((a, b) =&gt; a.het - b.het);
    const c = chay.shift(); if (!c) break; t = c.het; xong[c.j.ten] = t;
  }
  return t;
}
const giay = (ms) =&gt; (ms / 1000).toFixed(1).padStart(6);
function bang(tieuDe, dur) {
  console.log(&#96;&#92;n&#36;{tieuDe}&#96;);
  console.log('cách chạy               | 1 runner | 2 runner | vô hạn runner');
  const tong = jobs.reduce((s, j) =&gt; s + (dur[j.goc] ?? 0), 0);
  console.log(&#96;&#36;{'tuần tự hoàn toàn'.padEnd(24)}| &#36;{giay(tong)}s | &#36;{giay(tong)}s | &#36;{giay(tong)}s&#96;);
  for (const cd of ['stages', 'needs']) console.log(&#96;&#36;{(cd === 'stages' ? 'theo stages (bỏ needs)' : 'theo needs (như tệp)').padEnd(24)}| &#36;{[1, 2, 99].map((r) =&gt; giay(xepLich(dur, cd, r)) + 's').join(' | ')}&#96;);
}
console.log('&#92;nMÔ PHỎNG (không phải GitLab thật) — thứ tự job theo needs/stages ở docs.gitlab.com/ci/yaml; BỎ QUA: kéo ảnh, cache, thời gian chờ runner nhận job');
console.log(&#96;job trên nhánh chính: &#36;{jobs.map((j) =&gt; j.ten).join(', ')}; chờ người bấm (không tính): &#36;{choNguoi.join(', ')}&#96;);
bang('A. CHỈ phần đã đo (job chưa đo tính 0 giây — chưa phải thời gian pipeline thật)', thoiGianJob);
const gia = { ...thoiGianJob, ...GIA_DINH };
if (Object.keys(GIA_DINH).length) {
  console.log(&#96;&#92;nGIẢ ĐỊNH tự đặt để tập tính (KHÔNG phải số đo): &#36;{Object.entries(GIA_DINH).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v / 1000}s&#96;).join(', ')}&#96;);
  bang('B. đã đo + giả định', gia);
  const ngan = 600000, tg = xepLich(gia, 'needs', 2);
  console.log(&#96;&#92;nngân sách ví dụ: pipeline nhánh chính ≤ &#36;{ngan / 1000}s với 2 runner (số đề ra để tập, không phải chuẩn) -&gt; &#36;{tg &lt;= ngan ? 'ĐẠT' : 'VƯỢT'} (&#36;{giay(tg).trim()}s)&#96;);
  ghiKq('do-ngan-sach', tg &lt;= ngan, &#96;tính &#36;{giay(tg).trim()}s so với &#36;{ngan / 1000}s&#96;, true); // true = dựa trên số giả định
}
if (that) { // số đo thật của pipeline bạn (trung vị, giây) so với ngân sách
  const ngan = 600, tg = Number(that.slice(7));
  console.log(&#96;
SỐ ĐO THẬT do bạn nhập: &#36;{tg}s so với ngân sách &#36;{ngan}s -&gt; &#36;{tg &lt;= ngan ? 'ĐẠT' : 'VƯỢT'}&#96;);
  ghiKq('do-ngan-sach', tg &lt;= ngan, &#96;đo thật &#36;{tg}s so với &#36;{ngan}s&#96;, false);
}</code></pre>
<p>Chương trình làm hai việc riêng biệt. Việc 1 là <strong>đo thật</strong> bốn lệnh có trong pipeline mà máy soạn chạy được (<code>test.sh</code>, <code>smoke.sh</code>, <code>shellcheck</code>, <code>scan.sh</code> trên thư mục): bỏ một lượt chạy nóng máy, rồi đo 5 lượt, in nhỏ nhất, trung vị, lớn nhất. Việc 2 là <strong>mô phỏng</strong> (không phải GitLab thật) thứ tự job theo <code>needs</code> hoặc theo <code>stages</code> với 1, 2 hoặc vô hạn runner. Nó bỏ qua kéo ảnh, cache và thời gian runner nhận job. Các job không đo được ở đây (<code>build-image</code>, <code>deploy-staging</code>, và <code>lint</code> thật vốn phải cài shellcheck) bị gán số <strong>giả định tự đặt</strong>, truyền qua dòng lệnh, và bảng đó được ghi rõ là "đã đo + giả định".</p>
<div class="out">Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác. 1 lượt chạy nóng máy bị bỏ, rồi 5 lượt đo.
bước                 | min ms | trung vị ms | max ms
test.sh              |    111 |         112 |    116
smoke.sh             |   2072 |        2077 |   2083
smoke.sh (SMOKE_WAIT=0.2)|    273 |         274 |    284
shellcheck           |     62 |          66 |     69
scan.sh (thư mục)    |     31 |          32 |     33

MÔ PHỎNG (không phải GitLab thật) — thứ tự job theo needs/stages ở docs.gitlab.com/ci/yaml; BỎ QUA: kéo ảnh, cache, thời gian chờ runner nhận job
job trên nhánh chính: test[1], test[2], lint, build-image, deploy-staging; chờ người bấm (không tính): deploy-production

A. CHỈ phần đã đo (job chưa đo tính 0 giây — chưa phải thời gian pipeline thật)
cách chạy               | 1 runner | 2 runner | vô hạn runner
tuần tự hoàn toàn       |    4.4s |    4.4s |    4.4s
theo stages (bỏ needs)  |    4.4s |    2.3s |    2.2s
theo needs (như tệp)    |    4.4s |    2.3s |    2.2s

GIẢ ĐỊNH tự đặt để tập tính (KHÔNG phải số đo): build-image=120s, deploy-staging=30s, lint=90s

B. đã đo + giả định
cách chạy               | 1 runner | 2 runner | vô hạn runner
tuần tự hoàn toàn       |  244.4s |  244.4s |  244.4s
theo stages (bỏ needs)  |  244.4s |  242.2s |  240.0s
theo needs (như tệp)    |  244.4s |  152.2s |  152.2s

ngân sách ví dụ: pipeline nhánh chính ≤ 600s với 2 runner (số đề ra để tập, không phải chuẩn) -&gt; ĐẠT (152.2s)</div>
<p>Những điều bảng này nói được:</p>
<ul>
<li><strong>Phần đo thật cho thấy một chỗ phí.</strong> <code>smoke.sh</code> mất khoảng hai giây dù chỉ gọi vài route, vì vòng chờ của nó <code>sleep</code> cố định 2 giây giữa các lần hỏi. Chạy với <code>SMOKE_WAIT=0.2</code> (biến script đã hỗ trợ) trung vị rớt xuống khoảng 0,27 giây trên máy soạn. Đó là một phép đo trước/sau đúng nghĩa: đổi một thứ, đo cùng cách. Nhưng nó tiết kiệm được ở <em>máy này, ở bước này</em>; đừng nói "pipeline nhanh hơn" khi chưa đo cả pipeline.</li>
<li><strong>Bảng A (chỉ phần đo)</strong> nhỏ tới mức mô hình không phân biệt được các cách chạy. Đừng rút kết luận từ nó. Nó chỉ chứng minh chương trình chạy được.</li>
<li><strong>Bảng B (đã đo + giả định)</strong> mới cho thấy khác biệt. Giả định <code>lint</code> chậm (90 giây, vì ở CI nó phải cài shellcheck): theo <code>stages</code>, <code>build-image</code> phải chờ cả <code>lint</code> nên tổng gần 242 giây; theo <code>needs</code>, <code>build-image</code> chỉ chờ <code>test</code> nên tổng gần 152 giây. <strong>Nhưng với 1 runner cả hai cách đều ngang nhau (244 giây).</strong> <code>needs</code> mở khả năng chạy song song, không tự tạo ra runner.</li>
<li>Đối chiếu với phép cộng dưới sơ đồ: 152,2 giây của bảng B là 2,2 + 120 + 30; <code>lint</code> 90 giây chạy song song và xong trước khi <code>build-image</code> kết thúc, nên không có mặt trong tổng. Rút <code>lint</code> xuống 10 giây cũng không đổi con số 152,2: nó không nằm trên đường tới hạn.</li>
</ul>
<p>Dòng cuối là cửa kiểm: ngân sách "pipeline nhánh chính ≤ 600 giây với 2 runner" là <strong>con số tôi đề ra để bạn tập</strong>, không phải chuẩn ngành. Đội của bạn tự đặt ngân sách của mình và ghi vào README. Khi ngân sách bị vượt, bảng cho biết tối ưu job nào mới đáng: chỉ job nằm trên đường tới hạn mới rút ngắn được tổng.</p>
<p>Với pipeline thật của bạn, điền bảng sau bằng số của GitLab hoặc Jenkins, 5 lượt trở lên, cùng một nhánh, cùng điều kiện cache (hoặc ghi rõ lượt nào cache nguội):</p>
<table>
<thead><tr><th>Job</th><th>Lượt 1</th><th>Lượt 2</th><th>Lượt 3</th><th>Lượt 4</th><th>Lượt 5</th><th>Trung vị</th><th>Chờ hàng đợi</th></tr></thead>
<tbody>
<tr><td><code>test</code></td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td><code>build-image</code></td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>Cả pipeline</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td><td>—</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo một lần rồi ghi con số vào CV.</strong> Một lượt chạy bị ảnh hưởng bởi cache nóng hay nguội, máy bận, mạng, hàng đợi. Năm lượt vẫn quá ít để nói về "phần trăm chậm nhất"; trung vị cộng khoảng nhỏ nhất–lớn nhất là mức trung thực. Khi bạn so hai cách, đo xen kẽ chúng và đổi đúng một thứ, như bài 11.3 đã làm.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab hay Jenkins) — trên máy bạn, cần thấy:</strong> mỗi job trong trang pipeline của GitLab có thời gian chạy; API trả hai trường <code>duration</code> và <code>queued_duration</code> (bài 10.3 có script lấy sẵn). Jenkins trả thời lượng build qua API JSON của job. Điền bảng trên từ 5 pipeline gần nhất của nhánh chính. <strong>Đạt khi:</strong> bảng có đủ 5 lượt cho mỗi job, có trung vị, và bạn chỉ ra được job nào nằm trên đường tới hạn. Rồi nhập trung vị cả pipeline (giây) để biên bản đổi N5 từ ⚠ sang ✓ hoặc ✗: <code>node 05-do-thoi-gian.mjs --that=&lt;giây&gt;</code>.</p></div>

<h3>Viết: README cho người nhận bàn giao, và vì sao nó phải có test</h3>
<p>Người nhận bàn giao (đồng đội, đội vận hành, hoặc chính bạn sau sáu tháng) cần trả lời năm câu mà không phải gọi bạn: <strong>chạy ở đâu và chạy thế nào; hỏng thì xem chỗ nào; bí mật nằm ở đâu (tên, không phải giá trị); quay lui ra sao; đã thử những gì và khi nào</strong>. Bài 11.3 dạy README cho hồ sơ xin việc; README bàn giao khác ở chỗ nó phải <em>đúng</em>, vì có người sẽ làm theo lúc 2 giờ sáng. Cách duy nhất để README không nói dối là cho máy soát nó.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git</span><span class="lz-v">Repo giữ <code>.gitlab-ci.yml</code>, <code>Jenkinsfile</code>, <code>ci/*.sh</code> và README. Mọi thay đổi pipeline đi qua review như mã.</span></div>
<div class="lz-layer"><span class="lz-k">Nền CI</span><span class="lz-v">GitLab CI (<code>.gitlab-ci.yml</code>) và Jenkins (<code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code>) chạy cùng một bộ script <code>ci/</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Runner / agent</span><span class="lz-v">Máy thực thi. Chết thì build tự chạy lại, deploy không tự chạy lại.</span></div>
<div class="lz-layer"><span class="lz-k">Máy chủ</span><span class="lz-v"><code>nhan-lenh.sh</code> ép mỗi khoá chỉ chạm đúng môi trường của nó, giữ khoá một lượt mỗi môi trường.</span></div>
<div class="lz-layer"><span class="lz-k">Sau deploy</span><span class="lz-v">Smoke test hỏi đúng SHA. Hỏng thì quay lui, job vẫn đỏ. Quay lui hỏng thì gọi người.</span></div>
</div>
<p>Bảng trên là sơ đồ một trang. Trong README, ta đặt một sơ đồ <strong>Mermaid</strong> (ngôn ngữ vẽ sơ đồ bằng chữ; GitLab và GitHub vẽ nó ra khi xem Markdown). Máy soạn không kiểm được cú pháp Mermaid, nên sơ đồ trong README dưới đây chỉ dùng loại <code>flowchart</code> đơn giản nhất; bạn xem nó trên GitLab để chắc nó hiện.</p>
<p>Bản README viết vội, từ trí nhớ (<code>ban-giao/README.v1.md</code>):</p>
<pre><code class="language-text"># LabFlow CI/CD

Pipeline cho LabFlow trên Jenkins và GitLab CI.

## Chạy thử ở máy
Chạy &#96;ci/test.sh&#96; rồi &#96;ci/smoke.sh&#96;.

## Bí mật và biến
| Tên | Dùng ở đâu |
|---|---|
| &#96;SSH_PRIVATE_KEY&#96; | deploy |
| &#96;DEPLOY_HOST&#96; | deploy |

## Quay lui
Chạy &#96;ci/rollback.sh&#96; để về bản trước.</code></pre>
<p>Chương trình soát kiểm bốn thứ: đủ các mục bắt buộc và có ngày diễn tập; mọi đường dẫn viết trong dấu <code>&#96;</code> có tồn tại; <strong>hai chiều</strong> giữa README và cấu hình thật (README ghi biến nào, và cấu hình dùng biến nào: <code>&#36;{NAME:?}</code> trong <code>ci/*.sh</code> và <code>credentialsId</code> trong Jenkinsfile); và gitleaks thật quét thư mục README xem có lỡ dán giá trị bí mật không.</p>
<pre><code class="language-javascript">// Soát README bàn giao với thực tế: đường dẫn có thật, biến có thật, đủ mục, không lộ bí mật.
// Dùng: node 06-soat-ban-giao.mjs README.v1.md | README.md
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ghiKq } from './ghi-kq.mjs';

const D = import.meta.dirname;
const tep = process.argv[2] ?? 'README.md';
const md = fs.readFileSync(&#96;&#36;{D}/ban-giao/&#36;{tep}&#96;, 'utf8');
const loi = [];

// 1. đủ mục
for (const muc of ['Sơ đồ', 'Chạy thử ở máy', 'Bí mật và biến', 'Khi hỏng', 'Quay lui', 'Liên hệ'])
  if (!new RegExp(&#96;^## .*&#36;{muc}&#96;, 'm').test(md)) loi.push(&#96;thiếu mục "&#36;{muc}"&#96;);
if (!/&#92;d{4}-&#92;d{2}-&#92;d{2}/.test(md)) loi.push('không ghi ngày diễn tập gần nhất');

// 2. mọi đường dẫn viết trong &#96;…&#96; phải tồn tại
const co = (p) =&gt; ['app', '.', 'may-chu'].some((g) =&gt; fs.existsSync(&#96;&#36;{D}/du-an/&#36;{g}/&#36;{p}&#96;));
for (const m of md.matchAll(/&#96;([&#92;w./-]+&#92;.(?:sh|ya?ml|mjs)|Jenkinsfile(?:&#92;.&#92;w+)?)&#96;/g))
  if (!co(m[1])) loi.push(&#96;đường dẫn không tồn tại: &#36;{m[1]}&#96;);

// 3. biến: README → thực tế, và thực tế → README
const ghiTrongTaiLieu = new Set([...md.matchAll(/^&#92;| &#96;([^&#96;]+)&#96; &#92;|/gm)].map((m) =&gt; m[1]));
const dungThat = new Set();
for (const f of fs.readdirSync(&#96;&#36;{D}/du-an/app/ci&#96;).filter((x) =&gt; x.endsWith('.sh')))
  for (const m of fs.readFileSync(&#96;&#36;{D}/du-an/app/ci/&#36;{f}&#96;, 'utf8').matchAll(/&#92;$&#92;{([A-Z][A-Z_]+):&#92;?/g)) dungThat.add(m[1]);
for (const f of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const t = fs.readFileSync(&#96;&#36;{D}/du-an/&#36;{f}&#96;, 'utf8');
  for (const m of t.matchAll(/credentialsId:&#92;s*'([^']+)'/g)) dungThat.add(m[1]);
}
for (const t of dungThat) if (!ghiTrongTaiLieu.has(t)) loi.push(&#96;cấu hình dùng "&#36;{t}" mà README không ghi&#96;);
for (const t of ghiTrongTaiLieu) if (!dungThat.has(t)) loi.push(&#96;README ghi "&#36;{t}" mà cấu hình không dùng&#96;);

// 4. không lộ bí mật: gitleaks THẬT quét thư mục README
const g = spawnSync('gitleaks', ['dir', &#96;&#36;{D}/ban-giao&#96;, '--redact', '--no-banner', '--no-color', '--exit-code', '3', '-l', 'error'], { encoding: 'utf8' });
if (g.status === 3) loi.push('gitleaks thấy chuỗi giống bí mật trong thư mục ban-giao');

console.log(&#96;soát &#36;{tep}: &#36;{dungThat.size} tên biến/credentials dùng thật, &#36;{ghiTrongTaiLieu.size} tên được ghi&#96;);
for (const l of loi) console.log(&#96;  ✗ &#36;{l}&#96;);
console.log(loi.length ? &#96;KẾT QUẢ: &#36;{loi.length} chỗ README nói sai hoặc thiếu&#96; : 'KẾT QUẢ: README khớp với cấu hình');
ghiKq(&#96;ban-giao-&#36;{tep.replace('.md', '')}&#96;, loi.length === 0, 'README khớp thực tế');</code></pre>
<div class="out">soát README.v1.md: 8 tên biến/credentials dùng thật, 2 tên được ghi
  ✗ thiếu mục "Sơ đồ"
  ✗ thiếu mục "Khi hỏng"
  ✗ thiếu mục "Liên hệ"
  ✗ không ghi ngày diễn tập gần nhất
  ✗ đường dẫn không tồn tại: ci/rollback.sh
  ✗ cấu hình dùng "SSH_KNOWN_HOSTS" mà README không ghi
  ✗ cấu hình dùng "APP_URL" mà README không ghi
  ✗ cấu hình dùng "ghcr-push" mà README không ghi
  ✗ cấu hình dùng "ghcr-read" mà README không ghi
  ✗ cấu hình dùng "labflow-vps-key" mà README không ghi
  ✗ cấu hình dùng "labflow-known-hosts" mà README không ghi
KẾT QUẢ: 11 chỗ README nói sai hoặc thiếu</div>
<p>Một README ngắn như trên đã sai mười một chỗ, trong đó nguy hiểm nhất là <code>ci/rollback.sh</code>: tệp không tồn tại, mà README bảo người trực chạy nó đúng lúc đang hỏng. Bản viết lại, đầy đủ các mục, từ cấu hình thật:</p>
<pre><code class="language-text"># LabFlow CI/CD — tài liệu bàn giao

Cùng một ứng dụng, hai nền CI: GitLab CI (&#96;.gitlab-ci.yml&#96;) và Jenkins (&#96;Jenkinsfile&#96;, &#96;Jenkinsfile.deploy&#96;).
Diễn tập gần nhất: 2026-12-09 (bí mật lộ, runner chết giữa deploy, bản deploy hỏng).

## Sơ đồ

&#96;&#96;&#96;mermaid
flowchart LR
  MR["Merge request"] --&gt; T["test + lint"]
  T --&gt; B["build-image: dựng, bật thử, quét, đẩy"]
  B --&gt; S["deploy-staging tự động"]
  S --&gt; P["deploy-production: người có quyền bấm"]
  P --&gt; V["smoke test hỏi đúng bản, hỏng thì quay lui"]
&#96;&#96;&#96;

## Chạy thử ở máy

&#96;&#96;&#96;bash
./ci/test.sh
./ci/smoke.sh
&#96;&#96;&#96;

## Bí mật và biến
Chỉ ghi TÊN. Giá trị nằm ở kho biến của GitLab hoặc credentials của Jenkins, không nằm trong repo.

| Tên | Nằm ở đâu | Dùng ở đâu |
|---|---|---|
| &#96;SSH_PRIVATE_KEY&#96; | GitLab: biến kiểu File theo scope | &#96;ci/deploy.sh&#96; |
| &#96;SSH_KNOWN_HOSTS&#96; | GitLab: biến kiểu File | &#96;ci/deploy.sh&#96; |
| &#96;DEPLOY_HOST&#96; | GitLab: biến; Jenkins: &#96;environment&#96; | &#96;ci/deploy.sh&#96; |
| &#96;APP_URL&#96; | GitLab: biến theo scope; Jenkins: &#96;environment&#96; | &#96;ci/deploy.sh&#96;, &#96;ci/smoke.sh&#96; |
| &#96;labflow-vps-key&#96; | Jenkins credentials (folder labflow-deploy) | &#96;Jenkinsfile.deploy&#96; |
| &#96;labflow-known-hosts&#96; | Jenkins credentials (folder labflow-deploy) | &#96;Jenkinsfile.deploy&#96; |
| &#96;ghcr-push&#96; | Jenkins credentials | &#96;Jenkinsfile&#96; (stage build) |
| &#96;ghcr-read&#96; | Jenkins credentials | &#96;Jenkinsfile&#96; (stage scan) |

Xoay khoá: tạo khoá mới, cập nhật biến hoặc credentials, chạy lại một lượt deploy staging, rồi thu hồi khoá cũ.

## Khi hỏng
- Pipeline đỏ ở deploy: đọc dòng cuối của &#96;ci/deploy.sh&#96;. &#96;DA QUAY LUI&#96; nghĩa là web đã về bản trước, job đỏ là cố ý.
- &#96;QUAY LUI CUNG HONG: goi nguoi truc&#96; nghĩa là bản trước cũng không chạy được: gọi người trực ngay.
- Runner hoặc agent chết giữa chừng: job build và test tự chạy lại; job deploy KHÔNG tự chạy lại, người trực kiểm &#96;/health&#96; rồi mới chạy lại.

## Quay lui
Mở lại job deploy của bản tốt gần nhất (cùng SHA 40 ký tự) và chạy lại. &#96;ci/deploy.sh&#96; đã tự quay lui một lần khi smoke test hỏng.
Ảnh của bản tốt phải còn trong registry: quy tắc giữ ảnh không được dọn hai bản đã deploy gần nhất.

## Liên hệ
Người trực: ghi tên và kênh chat của đội vận hành ở đây trước khi bàn giao.</code></pre>
<div class="out">soát README.md: 8 tên biến/credentials dùng thật, 8 tên được ghi
KẾT QUẢ: README khớp với cấu hình</div>
<p>Hai điều cần để ý. Một: bảng "Bí mật và biến" chỉ ghi <strong>tên</strong>, nơi cất và nơi dùng, không bao giờ ghi giá trị. Hai: phần "Khi hỏng" dùng chính những chuỗi mà <code>deploy.sh</code> in ra (<code>DA QUAY LUI</code>, <code>QUAY LUI CUNG HONG</code>), để người trực tìm được trong log. Sau này, ai thêm một biến mới vào pipeline mà quên cập nhật README sẽ bị chương trình soát bắt, giống một bài test bị đỏ. Hãy gắn nó thành một job trong chính pipeline của repo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — README viết một lần, không ai chạy lại.</strong> Tài liệu hỏng âm thầm: pipeline đổi, README không đổi, và người đọc tin README. Dòng "Diễn tập gần nhất: 2026-12-09" trong README là một lời cam kết có ngày; sau mỗi lần nâng cấp Jenkins hoặc đổi runner, chạy lại các diễn tập và cập nhật ngày. Phần "Liên hệ" trong ví dụ cố ý để trống: tên và kênh liên lạc của đội bạn là thứ chương trình không biết, nên bạn phải điền trước khi bàn giao.</p></div>

<h3>Biên bản nghiệm thu: gom lại, lần 1 và lần 2</h3>
<p>Mỗi chương trình ở trên ghi một dòng vào <code>ket-qua/</code>. Chương trình cuối gom chúng thành biên bản. Để có cả hai cột, chạy mọi thứ hai lượt: lượt 1 với các tệp gốc (<code>goc</code>, README <code>v1</code>), lượt 2 sau khi đã vá (<code>va</code>, README mới).</p>
<pre><code class="language-javascript">// Gom kết quả các cuộc diễn tập thành biên bản nghiệm thu: lần 1 (trước khi vá) và lần 2 (sau khi vá).
import fs from 'node:fs';

const doc = (id) =&gt; { try { return JSON.parse(fs.readFileSync(&#96;&#36;{import.meta.dirname}/ket-qua/&#36;{id}.json&#96;, 'utf8')); } catch { return null; } };
// ✓ = khớp kỳ vọng viết trước; ✗ = lệch; ⚠ = khớp nhưng dựa trên số giả định (chưa đo thật); - = chưa chạy
const dau = (ids) =&gt; { const r = ids.map(doc); return r.some((x) =&gt; x === null) ? '-' : !r.every((x) =&gt; x.dat) ? '✗' : r.some((x) =&gt; x.gia) ? '⚠' : '✓'; };
const hang = [
  ['N1 bí mật lộ: máy quét thấy đúng chỗ kỳ vọng, và chỗ mù khớp kỳ vọng đã ghi', ['ro-ri'], ['ro-ri']],
  ['N2 runner treo/chết: timeout cho mọi job, deploy không tự chạy lại', ['treo-gitlab-goc', 'treo-jenkins-goc'], ['treo-gitlab-va', 'treo-jenkins-va']],
  ['N3 chết giữa deploy: bản cũ còn sống, khoá không mồ côi, có đường tự lành', ['chet-K1-goc', 'chet-K2-goc', 'chet-K3-goc'], ['chet-K1-va', 'chet-K2-va', 'chet-K3-va']],
  ['N4 deploy hỏng: job đỏ, quay lui hoặc gọi người', ['deploy-H1', 'deploy-H2', 'deploy-H3', 'deploy-H4'], ['deploy-H1', 'deploy-H2', 'deploy-H3', 'deploy-H4']],
  ['N5 thời gian: vừa ngân sách đề ra (⚠ = trên số giả định)', ['do-ngan-sach'], ['do-ngan-sach']],
  ['N6 README bàn giao khớp cấu hình', ['ban-giao-README.v1'], ['ban-giao-README']],
];
console.log('BIÊN BẢN NGHIỆM THU LabFlow'.padEnd(78) + '| lần 1 | lần 2');
let dat = true; const choDo = [];
for (const [ten, a, b] of hang) {
  const [x, y] = [dau(a), dau(b)];
  if (y === '⚠') choDo.push(ten.slice(0, 2));
  else if (y !== '✓') dat = false;
  console.log(&#96;&#36;{ten.padEnd(78)}|   &#36;{x}   |   &#36;{y}&#96;);
}
console.log(!dat ? '&#92;nKẾT LUẬN: CHƯA ký nhận — còn mục chưa đạt ở lần 2.'
  : choDo.length ? &#96;&#92;nKẾT LUẬN: đủ điều kiện, trừ &#36;{choDo.join(', ')} chờ số đo thật.&#96; : '&#92;nKẾT LUẬN: đủ điều kiện ký nhận bàn giao.');</code></pre>
<pre><code class="language-bash">rm -rf ket-qua
node 01-ro-ri.mjs
node 02-soat-treo.mjs goc; node 02-soat-treo.mjs va
node 03-chet-giua-deploy.mjs goc; node 03-chet-giua-deploy.mjs va
node 04-deploy-hong.mjs
node 05-do-thoi-gian.mjs build-image=120 deploy-staging=30 lint=90
node 06-soat-ban-giao.mjs README.v1.md; node 06-soat-ban-giao.mjs README.md
node 07-bien-ban.mjs</code></pre>
<div class="out">BIÊN BẢN NGHIỆM THU LabFlow                                                   | lần 1 | lần 2
N1 bí mật lộ: máy quét thấy đúng chỗ kỳ vọng, và chỗ mù khớp kỳ vọng đã ghi   |   ✓   |   ✓
N2 runner treo/chết: timeout cho mọi job, deploy không tự chạy lại            |   ✗   |   ✓
N3 chết giữa deploy: bản cũ còn sống, khoá không mồ côi, có đường tự lành     |   ✗   |   ✓
N4 deploy hỏng: job đỏ, quay lui hoặc gọi người                               |   ✓   |   ✓
N5 thời gian: vừa ngân sách đề ra (⚠ = trên số giả định)                      |   ⚠   |   ⚠
N6 README bàn giao khớp cấu hình                                              |   ✗   |   ✓

KẾT LUẬN: đủ điều kiện, trừ N5 chờ số đo thật.</div>
<p>Ba ký hiệu: <strong>✓</strong> = kết quả khớp kỳ vọng viết trước (không có nghĩa "hết rủi ro"); <strong>✗</strong> = lệch kỳ vọng; <strong>⚠</strong> = khớp nhưng chỉ dựa trên số giả định, chưa có bằng chứng thật.</p>
<p>Đọc cho đúng: "lần 1 ✗, lần 2 ✓" là chỗ <strong>diễn tập có ích</strong>: ba tiêu chuẩn (N2, N3, N6) lộ ra lỗi thật rồi được vá. N1 ✓ ngay lần 1 nghĩa là sáu chỗ cắm khớp kỳ vọng, gồm hai chỗ mù đã ghi (cây làm việc, token tách đôi); nó không nói máy quét thấy hết, và giới hạn token tách đôi vẫn còn. <strong>N5 là chỗ không có bằng chứng thật:</strong> 120/30/90 giây do tôi tự đặt, nên biên bản hiện ⚠ ở cả hai lần chứ không phải ✓, và KẾT LUẬN là "đủ điều kiện, <em>trừ N5 chờ số đo thật</em>". N5 chỉ thành ✓ khi bạn chạy <code>node 05-do-thoi-gian.mjs --that=&lt;trung vị cả pipeline, giây&gt;</code> với số đo của pipeline thật rồi chạy lại <code>07-bien-ban.mjs</code>. Dòng kết luận chỉ có giá trị khi người nhận mở các tệp bằng chứng, không chỉ đọc nó.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu diễn tập làm hỏng thật môi trường của đội?</strong> Đó là lý do chỉ diễn tập ở lab hoặc staging tách riêng, với khoá riêng (bài 12.2 đã tách khoá theo môi trường). Trước mỗi buổi, hỏi: nếu bật lỗi này mà nó lan ra production thì điều gì chặn? Nếu không có câu trả lời, chưa được bật.</li>
<li><strong>Nếu máy quét bí mật báo nhầm (false positive)?</strong> Đừng tắt máy quét. Ghi từng trường hợp vào tệp bỏ qua của gitleaks kèm lý do và người duyệt, để mỗi ngoại lệ có chủ.</li>
<li><strong>Nếu số đo mỗi lượt lệch nhau nhiều?</strong> Đó là thông tin: có thể runner dùng chung với đội khác, cache lúc có lúc không, hoặc test chập chờn (bài 10.3). Đừng lấy trung bình để che nó đi; ghi khoảng nhỏ nhất–lớn nhất.</li>
<li><strong>Nếu người nhận bàn giao không đọc README?</strong> Thì README phải ở nơi họ tự gặp: ở gốc repo, được liên kết từ mô tả project, và được nhắc trong thông báo của job deploy đỏ.</li>
</ul>

<h3>Góc kẻ xấu: nghiệm thu cũng là thứ bị tấn công và bị bỏ qua</h3>
<p><strong>Sao lưu chưa từng phục hồi thử.</strong> Ngày 31/01/2017, GitLab.com xoá nhầm dữ liệu trên máy CSDL chính khi xử lý một sự cố nhân bản; dịch vụ ngừng nhiều giờ và mất vĩnh viễn thay đổi dữ liệu trong khoảng 17:20 tới 00:00 UTC. Bản dùng được là một snapshot do một kỹ sư tạo tay khoảng sáu giờ trước, vì nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng. Bài học trong báo cáo của chính GitLab (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem</a>): sao lưu chỉ có giá trị khi đã diễn tập phục hồi. Diễn tập 2b và 3 là cùng một tinh thần ở quy mô một pipeline: "có đường quay lui" chỉ đúng khi bạn đã thật sự đi qua nó.</p>
<p><strong>Script tải từ internet chạy trong CI.</strong> Với Codecov (thông báo bảo mật chính thức, cập nhật từ 15/04/2021), script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Nếu CI của bạn từng chạy <code>curl … | bash</code>, thì "bí mật lộ" là kịch bản có thật chứ không chỉ là bài tập, và danh sách tên bí mật trong README chính là danh sách bạn phải xoay khi chuyện đó xảy ra.</p>
<p><strong>Controller Jenkins không cập nhật.</strong> Advisory ngày 24/01/2024 (CVE-2024-23897, mức Critical) cho phép đọc tệp tuỳ ý trên controller qua CLI tích hợp. Một con số đáng đặt vào biên bản của bạn là "từ lúc advisory ra tới lúc controller của mình được nâng cấp là bao lâu". Cách nâng cấp an toàn đã ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>.</p>

<h3>Với cuongthai.com thì sao?</h3>
<p>cuongthai.com đang làm tay hoặc bằng script chính những việc này: build ảnh ở máy nhà, VPS kéo ảnh về và tráo container bằng <code>deploy-nha.sh</code>, bí mật nằm trong <code>.env</code> trên VPS. Nhiều lần "diễn tập" ở đó thực ra là sự cố thật: ngày 02/07/2026 production chạy một bản build dựng dở, thiếu route <code>/api/v1/gifs</code> nên trả 404; sau sự cố đó, tác giả thêm một smoke test để chặn deploy khi route trả 404 (cùng họ với kiểu mất route ở bài 12.2 và với H2 ở trên). Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile, build xanh, đẩy xanh, tráo xanh rồi API chết 502 khoảng bảy phút; bài học "build xanh không có nghĩa là ảnh chạy được" chính là lý do bài 12.2 có <code>thu-anh.sh</code> bật thử ảnh trước khi đẩy. Ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng SHA đã deploy, nên 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt SHA ngay lúc bắt đầu, đúng như <code>nhan-lenh.sh</code> chỉ nhận một SHA 40 ký tự.</p>
<p>Với một VPS, một người vận hành, một script, bạn <strong>không cần</strong> hai nền CI hay biên bản sáu dòng. Bạn cần phần lõi: bật thử bản hỏng ở một nơi không phải production rồi xem script phản ứng, quay lui có thật, kho ảnh còn bản trước, và một trang README ghi bí mật nằm đâu. Cơ chế của bài này đáng bỏ công khi có người thứ hai phải vận hành thứ bạn dựng, hoặc khi khách hàng yêu cầu một tờ nghiệm thu ký tên, đúng như lúc bàn giao ở công ty outsourcing.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bàn giao pipeline đi kèm một <strong>checklist nghiệm thu</strong> có người ký (bên làm và bên nhận). Tên gọi khác nhau (acceptance test, UAT, sign-off), nhưng ý giống bài này: điều kiện đạt phải viết trước, bằng chứng đi kèm.</li>
<li>Jenkinsfile và <code>.gitlab-ci.yml</code> nằm trong repo và qua review như mã; README bàn giao cũng sửa qua merge request, không sửa trên giao diện web.</li>
<li><strong>Job deploy đỏ lúc 2 giờ sáng thì ai biết?</strong> Pipeline phải đẩy thông báo vào một kênh chat mà người trực theo dõi (cách cấu hình ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a>), kèm đường dẫn job và dòng <code>QUAY LUI CUNG HONG: goi nguoi truc</code>. Phía sau kênh là một lịch trực (on-call): mỗi tuần một người nhận cuộc gọi, có người thay khi họ vắng. Phần "Liên hệ" để trống trong README ví dụ chính là chỗ bạn điền tên người trực và kênh chat trước khi bàn giao.</li>
<li><strong>Xoay bí mật định kỳ</strong> (rotation): token, khoá SSH, mật khẩu registry được đổi theo lịch (nhiều nơi chọn mỗi quý; chu kỳ do chính sách của công ty quyết định, không phải chuẩn chung) chứ không đợi tới lúc lộ. README ghi mỗi bí mật xoay thế nào và lần xoay gần nhất, để việc xoay là thao tác đã quen tay khi không có khẩn cấp, và khi có sự cố thì bạn chỉ làm lại điều đã làm.</li>
<li>Diễn tập lỗi định kỳ, ở nhiều đội gọi là <strong>game day</strong> (buổi chủ động bật lỗi để xem hệ thống và người phản ứng ra sao). Khoá <a href="/courses/incident-response">incident-response</a> sẽ học kỹ về diễn tập và runbook (đang soạn); <a href="/courses/cloud-architecture">cloud-architecture</a> sẽ dạy tiêm lỗi ở quy mô cloud (đang soạn).</li>
<li>Việc hay giao cho intern ở tuần đầu: <strong>chạy lại checklist nghiệm thu sau một lần nâng cấp Jenkins</strong>, <strong>cập nhật README khi có biến mới</strong>, <strong>đo thời gian pipeline trước và sau một thay đổi</strong>, <strong>sửa pipeline đỏ</strong>. Một biên bản diễn tập tự tay làm, có số đo thật, là hồ sơ rất tốt cho buổi phỏng vấn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern / fresher) "Làm sao em biết pipeline deploy của em an toàn khi bản mới hỏng?"</strong><br>Câu trả lời mẫu: "Em cố tình đẩy bản hỏng lên staging: bản chết ngay, bản báo sai phiên bản. Em kỳ vọng job đỏ, web quay về bản tốt, rồi kiểm lại bằng <code>curl /health</code>." Hỏi sâu: "Vì sao quay lui xong mà job vẫn đỏ?" Vì phải báo cho đội biết bản mới hỏng; job xanh sẽ che mất chuyện đó. Lỗi hay gặp: "có smoke test là đủ", chưa từng bật thử một bản hỏng.</p>
<p><strong>2. (Fresher) "Runner chết giữa job thì sao? Em có cho deploy tự chạy lại không?"</strong><br>Câu trả lời mẫu: "Em đặt timeout cho mọi job, cho test và build tự chạy lại khi lỗi là do runner (<code>runner_system_failure</code>), còn deploy thì không tự chạy lại." Hỏi sâu: "Vì sao build retry được mà deploy thì không?" Build chạy lại cho cùng kết quả; deploy bị giết dở có thể đã gỡ bản cũ, người trực cần nhìn trạng thái rồi mới quyết. Lỗi hay gặp: bật <code>retry</code> cho mọi job.</p>
<p><strong>3. (1–2 năm) "Token bị commit lên nhánh, đã xoá ở commit sau, vậy đủ chưa?"</strong><br>Câu trả lời mẫu: "Chưa. Lịch sử còn nguyên. Em thu hồi token trước, xoay, khoanh cửa sổ lộ bằng <code>git log -S</code>, soát log truy cập của nhà cung cấp, rồi thêm quét commit ở MR." Hỏi sâu: "Viết lại lịch sử có giúp không?" Không đòi lại được bản đã sao; chỉ giảm bề mặt lộ thêm. Lỗi hay gặp: chỉ <code>git rm</code> rồi coi như xong, hoặc tin máy quét xanh là sạch.</p>
<p><strong>4. (3+ năm) "Pipeline chậm, anh/chị đo và quyết định tối ưu cái gì?"</strong><br>Câu trả lời mẫu: "Đo nhiều lượt cùng điều kiện, lấy trung vị và khoảng, tách hàng đợi với thời gian chạy, rồi tính đường tới hạn qua các job phụ thuộc. Chỉ tối ưu job nằm trên đường đó." Hỏi sâu: "<code>needs</code> không giúp trong trường hợp nào?" Khi chỉ có một runner, hoặc khi job chậm nhất vốn đã nằm cuối chuỗi. Lỗi hay gặp: tối ưu job dễ làm nhất thay vì job nằm trên đường tới hạn, hoặc báo một lần đo.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>nghiem-thu/</code> như phần "Bộ tệp", tạo <code>ghi-kq.mjs</code> và <code>01-ro-ri.mjs</code>, chạy <code>node 01-ro-ri.mjs</code>. Ghi vào một tệp ghi chú: chỗ nào gitleaks mù, và chỗ nào bạn nghĩ nó sẽ mù mà thực ra không; viết kỳ vọng của bạn trước khi chạy rồi so cột "khớp".</li>
<li>Tạo <code>02-soat-treo.mjs</code>, chạy với <code>goc</code>, đếm lỗi; áp bản vá YAML và Jenkinsfile; chạy với <code>va</code> tới khi hết lỗi.</li>
<li>Tạo <code>03-chet-giua-deploy.mjs</code> (nhớ vá <code>tap/docker</code>), chạy <code>goc</code> rồi <code>va</code> và so K2.</li>
<li>Viết một README bàn giao cho dự án LabFlow của bạn, chạy <code>06-soat-ban-giao.mjs</code> cho tới khi "README khớp với cấu hình".</li>
<li>Chạy dãy lệnh cuối mục "Biên bản" và đọc bảng lần 1 / lần 2.</li>
</ol><p><strong>Đạt khi:</strong> <code>node 07-bien-ban.mjs</code> in <code>KẾT LUẬN: đủ điều kiện, trừ N5 chờ số đo thật.</code> (hoặc <code>đủ điều kiện ký nhận bàn giao.</code> nếu bạn đã nhập số đo thật bằng <code>--that</code>), và bạn giải thích được vì sao N2, N3, N6 ở lần 1 là ✗ mà không cần nhìn bài.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">acceptance / nghiệm thu (acceptance)</span><span class="v">Kiểm sản phẩm có đạt điều đã hứa trước khi bàn giao, với điều kiện đạt viết trước.</span></div>
<div class="kv"><span class="k">drill / diễn tập (drill)</span><span class="v">Chủ động bật một lỗi trong môi trường thử để xem hệ thống và người phản ứng ra sao.</span></div>
<div class="kv"><span class="k">cửa sổ lộ (exposure window)</span><span class="v">Khoảng thời gian một bí mật nằm ở nơi người không được phép đọc được.</span></div>
<div class="kv"><span class="k">timeout / hạn chót (timeout)</span><span class="v">Giới hạn thời gian của một job hoặc step; quá hạn thì bị dừng.</span></div>
<div class="kv"><span class="k">retry / chạy lại (retry)</span><span class="v">Tự chạy lại job khi gặp một loại lỗi nhất định, chỉ an toàn với việc lặp lại được.</span></div>
<div class="kv"><span class="k">SIGTERM và SIGKILL (tín hiệu dừng)</span><span class="v">SIGTERM xin tiến trình dừng và cho nó dọn dẹp; SIGKILL giết thẳng, không cho dọn.</span></div>
<div class="kv"><span class="k">đường tới hạn (critical path)</span><span class="v">Chuỗi job phụ thuộc nhau dài nhất; chỉ rút ngắn nó mới rút ngắn tổng thời gian.</span></div>
<div class="kv"><span class="k">ngân sách thời gian (time budget)</span><span class="v">Mức thời gian pipeline tối đa mà đội chấp nhận, ghi trước để biết khi nào vượt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nghiệm thu là diễn tập có kỳ vọng viết trước, bật lỗi ở nơi an toàn, vá chỗ lệch, bật lại, rồi ghi biên bản lần 1 / lần 2.</li>
<li>Xoá token khỏi commit không xoá nó khỏi lịch sử; máy quét theo mẫu mù với chuỗi bị tách, nên xanh chỉ nghĩa là "không thấy mẫu".</li>
<li>Timeout cho mọi job; retry chỉ cho việc lặp lại an toàn; deploy không tự chạy lại.</li>
<li>Kill giữa deploy lộ lỗi mà soát cấu hình không thấy: khoá mồ côi khi SIGKILL, và khoảng web chết giữa gỡ bản cũ và bật bản mới.</li>
<li>Bản hỏng phải làm job đỏ ngay cả khi đã quay lui; kho ảnh phải giữ ít nhất hai bản đã deploy gần nhất.</li>
<li>Đo nhiều lượt, báo trung vị và khoảng, tính đường tới hạn; README bàn giao phải được máy soát với cấu hình thật.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD YAML syntax reference</span><span class="lc-sub">Đọc các mục <code>retry</code>, <code>retry:when</code>, <code>timeout</code>, <code>needs</code> và <code>resource_group</code> dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pipeline Syntax (Jenkins)</span><span class="lc-sub">Cú pháp declarative: <code>options</code>, <code>timeout</code>, <code>agent</code>, <code>post</code> trong các bản vá của bài.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Máy quét bí mật dùng ở diễn tập 1: các chế độ <code>dir</code> và <code>git</code>, <code>--redact</code>, <code>--log-opts</code>.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Postmortem of database outage of January 31 (GitLab)</span><span class="lc-sub">Báo cáo chính thức về vụ sao lưu không chạy như tưởng; đọc để thấy vì sao phải diễn tập phục hồi.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Thông báo chính thức về script uploader bị sửa và việc phải xoay bí mật CI.</span></span>
</a>
</div>
`,
    },
  ],
};
