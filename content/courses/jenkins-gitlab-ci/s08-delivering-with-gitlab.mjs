/**
 * jenkins-gitlab-ci — Chapter 8 — Delivering with GitLab / Chương 8 — Phát hành với GitLab
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T20:06. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 8 — Delivering with GitLab|||Chương 8 — Phát hành với GitLab",
  description: "Từ ảnh Docker tới môi trường có duyệt.",
  lessons: [
    {
      title: "8.1 — Building images and pushing to the GitLab container registry|||8.1 — Build ảnh và đẩy lên container registry của GitLab",
      slug: "jgc-8-1-registry",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng ảnh trong job bằng Docker-in-Docker, BuildKit rootless hoặc Buildah, đăng nhập bằng token của job, tag theo commit SHA và dọn ảnh cũ mà không xoá nhầm bản đang chạy.",
      content: `${SL('jgc-08-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · image builds and the container registry</span>
<h2>A good delivery pipeline leaves exactly one image per commit, started once to prove it works, in a registry where you know who may push, who may pull and when it gets deleted</h2>
<p class="lead">This lesson answers four questions: how a job (itself a container) builds a Docker image, which password it uses to log in to the registry, how to tag, and how to clean up old images without deleting the one that is running. You finish able to write a <code>build-image</code> job for LabFlow and to read a cleanup policy before switching it on.</p>
<p>A first-week internship scene: a colleague says "the image build is red, the error is <code>Cannot connect to the Docker daemon</code>, can you look?". On your laptop <code>docker build</code> works fine. Why not in CI? Section 3 answers that.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-3-3-registry">Docker 3.3 — Registry</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — build the image once</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Deploy VPS 13.2 — building on another machine</a>: the build machine pushes images to a registry and the runtime machine pulls them; a per-commit tag should not move; a green build does not prove the image runs. This lesson only covers where GitLab differs: who builds the image inside a job, the per-job password, and the registry's cleanup policy.</p></div>

<p><strong>You need:</strong> the <code>labflow</code> repository on GitLab.com with its <code>Dockerfile</code>, and the <code>jgc-lab</code> folder with <code>js-yaml</code> installed from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; tags and executors from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>; Node 22 or newer, <code>sh</code>, <code>shellcheck</code>. On Windows use WSL. Create <code>jgc-lab/b81</code>; all files of this lesson sit side by side in it.</p>

<h3>1. Analogy: a packing workshop and a warehouse with labelled shelves</h3>
<p>An image is a sealed crate: the app and everything it needs. A registry is the warehouse. A tag is a paper label on the crate: it can be peeled off and stuck on another crate. A digest (content hash, shaped like <code>sha256:…</code>) is the fingerprint of that very crate: change one byte inside and the fingerprint changes. A job token is a visitor badge: it opens the warehouse during your shift and stops working when the shift ends.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Commit to main</span><span class="lz-d">GitLab creates a pipeline; test and smoke run first.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">build-image job</span><span class="lz-d">A builder reads the Dockerfile and produces an image.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Start it once</span><span class="lz-d">Run a container, call /health. Broken means stop, no push.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Push to the registry</span><span class="lz-d">Log in with the job's password, push the SHA tag.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">The server pulls</span><span class="lz-d">The VPS uses its own read-only token (deployment is lesson 8.3).</span></div>
</div>

<h3>2. The address of an image in the GitLab container registry</h3>
<p>Every GitLab project comes with a container registry. An image name looks like <code>registry-host/namespace/project[/extra-name]:tag</code>. The namespace is the user or group that owns the project. According to the docs you may append up to two extra name levels after the project.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">registry.gitlab.com</div><div class="lz-nsub">The registry server. In a job it is CI_REGISTRY.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cuong-demo/labflow</div><div class="lz-nsub">Joined with part 1 it is CI_REGISTRY_IMAGE. cuong-demo is only an example.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">:9f2c1ab0…</div><div class="lz-nsub">Tag: a human-chosen name that can be repointed to another image.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">@sha256:…</div><div class="lz-nsub">Digest: derived from content. Pulling by digest asks for that exact crate.</div></div></div>
</div>

<h3>3. The job is a container, so who builds the image?</h3>
<p><code>docker build</code> builds nothing by itself. It sends a request to the Docker daemon (the background process doing the real work). On your laptop Docker Desktop already runs one. With the <code>docker</code> executor, the job runs in a brand new container that has <strong>no daemon inside</strong>. That is the <code>Cannot connect to the Docker daemon</code> error. There are four ways out:</p>
<table>
<thead><tr><th>Approach</th><th>Where the daemon is</th><th>Needs privileged mode?</th><th>The price</th></tr></thead>
<tbody>
<tr><td>Shell executor</td><td>The runner host's daemon</td><td>No</td><td>A <code>gitlab-runner</code> user in the <code>docker</code> group effectively has full root on the host</td></tr>
<tr><td>Docker socket binding</td><td>The runner host's daemon</td><td>No</td><td>The job can command the host daemon: see and remove other people's containers</td></tr>
<tr><td>Docker-in-Docker (dind)</td><td>A <code>docker:…-dind</code> service container for this job</td><td><strong>Yes</strong></td><td>Most of the wall between container and host is gone; every job starts with an empty daemon and no cache</td></tr>
<tr><td>BuildKit rootless, Buildah, Kaniko</td><td>No long-running daemon; the tool builds inside the job</td><td>Possibly not, depending on tool and configuration; the runner must still allow some system calls (see section 6)</td><td>Different commands and errors than <code>docker</code>; more configuration</td></tr>
</tbody>
</table>
<p>Analogy: you rent an empty room to cook in. Socket binding means borrowing the landlord's kitchen (keys included). dind means installing a real kitchen inside the room, which needs permission to knock through walls. Rootless is a small electric cooker: nothing is knocked through, but you cook a bit differently.</p>

<h3>4. Way 1 — Docker-in-Docker, as documented</h3>
<p>This is the lesson's <code>labflow.gitlab-ci.yml</code>. Use it as <code>.gitlab-ci.yml</code> in the <code>labflow</code> repository. If your file already has cache or <code>needs</code> from chapter 7, add only the <code>build</code> stage and the <code>build-image</code> job.</p>
<pre><code class="language-yaml">stages: [test, smoke, build]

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
    - ./ci/smoke.sh

build-image:
  stage: build
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_COMMIT_TAG
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker build --pull -t "$IMAGE" .
        sh ci/thu-anh.sh "$IMAGE"
      fi
    - sh ci/tag-anh.sh &gt; tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" &amp;&amp; docker push "$t" || exit 1; done &lt; tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" &gt; build.env
  artifacts:
    reports:
      dotenv: build.env</code></pre>
<p>Read it top down:</p>
<ul>
<li><code>tags: [saas-linux-small-amd64]</code> overrides the default tag: this job runs on a Linux runner hosted by GitLab.com. The docs state that runners with <code>saas-linux-…</code> tags run in privileged mode to support dind, each job in a fresh virtual machine.</li>
<li><code>image</code> is the box the job stands in, holding only the <code>docker</code> command (CLI). <code>services</code> is the side container running the daemon (the concept is from lesson 7.5). Both are pinned to the same version.</li>
<li><code>DOCKER_TLS_CERTDIR: "/certs"</code> turns on TLS (encryption and authentication) between CLI and daemon. The docs advise using TLS when possible. Many old blog posts set this to an empty string and use the unencrypted port 2375: do not copy that.</li>
<li><code>rules</code>: the job exists only on the default branch (build the image) or for a Git tag (give an existing image one more name). Feature branches add no images to the registry.</li>
<li>The <code>if</code> block after <code>|</code>: a Git tag pipeline <strong>does not rebuild</strong>. It only runs <code>docker pull "$IMAGE"</code>, fetching the image the <code>main</code> pipeline pushed for that very commit. Rebuilding would produce a different image (different digest) and overwrite the old SHA tag. <code>set -e</code> stops the job as soon as a command in the block fails.</li>
<li>The <code>while</code> line pushes each name printed by <code>ci/tag-anh.sh</code> (on <code>main</code>: the SHA tag and <code>main</code>; in a tag pipeline: <em>only</em> <code>:$CI_COMMIT_TAG</code>). One failed push does <code>exit 1</code> so the job turns red.</li>
<li>The last two lines and <code>artifacts</code> record the image digest for a deploy job (explained in section 8).</li>
</ul>
<p>The two paths one commit takes:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">main pipeline</span><span class="lz-t">Build once</span><span class="lz-d">build → start it → push :SHA and :main.</span></div>
<div class="lz-step"><span class="lz-k">Later</span><span class="lz-t">git tag v0.1.0</span><span class="lz-d">Put it on a commit that already has an image.</span></div>
<div class="lz-step"><span class="lz-k">Tag pipeline</span><span class="lz-t">No rebuild</span><span class="lz-d">pull :SHA → add the name :v0.1.0 → push only that name. Same digest.</span></div>
</div>
<div class="callout warn"><p><strong>Precondition:</strong> the tagged commit must <em>already have an image from the <code>main</code> pipeline</em>. Wait for <code>build-image</code> on <code>main</code> to be green, then <code>git tag</code>. Otherwise (tag on another branch, a commit in the middle of a multi-commit push with no pipeline of its own, a red or unfinished <code>main</code> pipeline, a SHA tag already cleaned up) <code>docker pull</code> fails and the job turns red. That is intended: nothing is released that was never started.</p></div>
<p>One path can still overwrite a SHA tag: retrying <code>build-image</code> on <code>main</code> (or a scheduled pipeline on the same commit) rebuilds and pushes again. This file does not prevent that, so "one image per commit" holds only when each commit is built once. For the registry itself to refuse, you need immutable tags (section 8).</p><p>Seen as layers, from the outer machine inwards:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">The runner machine</span><span class="lz-v">On GitLab.com, a new virtual machine for each job.</span></div>
<div class="lz-layer"><span class="lz-k">Job container (docker:…-cli)</span><span class="lz-v">Runs your script; types docker build but builds nothing itself.</span></div>
<div class="lz-layer"><span class="lz-k">Service container (docker:…-dind, privileged)</span><span class="lz-v">The real daemon; takes commands over TLS under the host name "docker".</span></div>
<div class="lz-layer"><span class="lz-k">Inside that daemon</span><span class="lz-v">The new image and the trial container; all gone when the job ends.</span></div>
</div>
<p>If you host the runner yourself, the Docker-in-Docker page asks for the configuration below. It is <strong>not meant for the runner on your laptop from lab 0.1</strong>:</p>
<pre><code class="language-text">[[runners]]
  executor = "docker"
  [runners.docker]
    image = "docker:29.10.1-cli"
    privileged = true
    volumes = ["/certs/client", "/cache"]</code></pre>
<div class="callout danger"><p><strong>privileged is not a harmless switch.</strong> The GitLab docs say it disables the container's security mechanisms and can lead to breaking out of the container onto the host. Whoever can edit <code>.gitlab-ci.yml</code> on such a runner can effectively touch that machine. Enable it only on a dedicated machine, ideally a throwaway one.</p></div>

<h3>5. Start the image BEFORE pushing it</h3>
<p>A green <code>docker build</code> only says the Dockerfile ran to the end. <code>thu-anh.sh</code> starts a container from the new image and calls <code>/health</code> from inside, up to ten times. Copy it to <code>labflow/ci/thu-anh.sh</code>.</p>
<pre><code class="language-bash">#!/bin/sh
# Start the new image BEFORE pushing it. Usage: sh thu-anh.sh &lt;image-name&gt;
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
<p>The script targets <code>sh</code>, not <code>bash</code>, and the job calls it as <code>sh ci/thu-anh.sh</code>: small tool images such as <code>docker:…-cli</code> do not promise bash. It calls from <em>inside</em> the container (<code>docker exec</code>) because with dind a published port lives on the "docker" host, not on the job's <code>localhost</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and may not use Docker) — on your machine you should see:</strong> in the <code>build-image</code> log, a successful login, the Dockerfile build steps, the line <code>ANH OK</code> ("image OK"), then the pushes. The project's container registry shows a tag equal to the full 40-character SHA and a <code>main</code> tag. <strong>Done when:</strong> exactly those two tags appear after one push to <code>main</code>. What did run here: both scripts through <code>shellcheck</code> (section 8) and the YAML parsed with js-yaml (section 9).</p></div>

<h3>6. Way 2 — without a dind daemon: BuildKit rootless, Buildah, and what happened to Kaniko</h3>
<div class="callout warn"><p><strong>The two files below are cut-down examples; do not paste them as they are next to the file of section 4.</strong> To use one: (1) put it <em>in place of</em> <code>build-image</code>, not alongside it; (2) set the target runner's <code>tags</code> in the job, otherwise it inherits <code>default: tags: [jgc-lab]</code> and runs on your laptop runner; (3) add <code>rules</code>, for example only <code>if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code> (a release tag must not rebuild, as in section 4); (4) both files push the SHA tag directly <em>without starting the image</em>, contrary to section 5: push to a temporary tag, try that image (for example a later job that uses it as <code>image</code>, starts the app and calls <code>/health</code>), and only then add the real tags. The lesson does not write that try-and-tag step for you.</p></div>
<p><strong>BuildKit</strong> is the build engine behind modern <code>docker build</code>. Its <em>rootless</em> variant (not running as root) works straight inside the job, with no separate daemon. <code>buildkit.gitlab-ci.yml</code>, following the example in the GitLab docs:</p>
<pre><code class="language-yaml">build-rootless:
  stage: build
  image:
    name: moby/buildkit:v0.35.1-rootless
    entrypoint: [""]
  variables:
    BUILDKITD_FLAGS: --oci-worker-no-process-sandbox
  before_script:
    - mkdir -p ~/.docker
    - printf '{"auths":{"%s":{"username":"%s","password":"%s"}}}' "$CI_REGISTRY" "$CI_REGISTRY_USER" "$CI_REGISTRY_PASSWORD" &gt; ~/.docker/config.json
  script:
    - buildctl-daemonless.sh build --frontend dockerfile.v0 --local context=. --local dockerfile=. --output type=image,name=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA,push=true</code></pre>
<p><code>entrypoint: [""]</code> disables the image's default start command so the runner can run the script; the docs say the job hangs without it. BuildKit reads registry credentials from <code>~/.docker/config.json</code>, so <code>before_script</code> writes that file. The flag <code>--oci-worker-no-process-sandbox</code> is required in this example, yet BuildKit's own documentation warns that it weakens process isolation inside the build container. "No privileged mode" is far better, but it is not "no risk".</p>
<p><strong>Buildah</strong> is a daemonless image builder from the same family as Podman. "Daemonless" and "rootless" are two different things: <strong>the job below is daemonless Buildah, NOT rootless</strong>, because the <code>quay.io/buildah/stable</code> image runs as root inside the container by default. On a default <code>docker</code> executor it may need extra configuration or higher privileges; you must try it on your runner. <code>buildah.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">build-buildah:
  stage: build
  image: quay.io/buildah/stable:v1.46.1
  variables:
    STORAGE_DRIVER: vfs
    BUILDAH_FORMAT: docker
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | buildah login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
  script:
    - buildah build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA" .
    - buildah push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"</code></pre>
<ul>
<li><code>STORAGE_DRIVER: vfs</code>: a way of storing image layers that needs no overlay filesystem or special mount rights. The cost is speed and disk space, because every layer is a full copy.</li>
<li><code>BUILDAH_FORMAT: docker</code>: write the image in Docker's manifest format instead of the OCI (open standard) format Buildah uses by default.</li>
</ul>
<p><strong>Kaniko</strong> used to be the best-known answer and you will still meet it in older projects. The <code>GoogleContainerTools/kaniko</code> repository was <strong>archived (read-only) by its owner on 3 June 2025</strong>, and its README says it is no longer developed or maintained. A community fork, <code>osscontainertools/kaniko</code>, exists; the GitLab docs state that GitLab does not support or endorse it. New pipeline: do not pick the original Kaniko. Old pipeline using it: record a migration task.</p>
<table>
<thead><tr><th>Situation</th><th>What to pick</th></tr></thead>
<tbody>
<tr><td>GitLab.com with GitLab-hosted runners</td><td>dind is the shortest path: a throwaway virtual machine per job</td></tr>
<tr><td>Self-hosted runners, security team forbids privileged mode</td><td>BuildKit rootless, or Buildah configured rootless (the file above is not); try it on that exact runner first</td></tr>
<tr><td>A client project still on Kaniko</td><td>Keep it running, open a migration ticket, do not swap it in the middle of a release</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner, BuildKit or Buildah) — on your machine you should see:</strong> the BuildKit job builds and pushes an image without privileged mode on your runner. On a self-hosted runner, an <code>operation not permitted</code> error means the seccomp (system call filter) wall blocked it; the GitLab docs say to use a custom seccomp profile or switch to rootless Buildah (the <code>buildah.gitlab-ci.yml</code> above is <em>not</em> that variant), and <em>not</em> to set <code>seccomp:unconfined</code>. <strong>Done when:</strong> the registry holds a SHA tag pushed by the rootless job.</p></div>

<h3>7. CI_REGISTRY and the job's password</h3>
<p>You create no password for a job to push into its own project. GitLab injects these variables:</p>
<table>
<thead><tr><th>Variable</th><th>What it holds (per the docs)</th></tr></thead>
<tbody>
<tr><td><code>CI_REGISTRY</code></td><td>Registry server address; present only when the instance has the registry enabled</td></tr>
<tr><td><code>CI_REGISTRY_IMAGE</code></td><td>Base address of the project's images</td></tr>
<tr><td><code>CI_REGISTRY_USER</code></td><td>Username for pushing the project's images</td></tr>
<tr><td><code>CI_REGISTRY_PASSWORD</code></td><td>Same value as <code>CI_JOB_TOKEN</code>, alive only while the job runs</td></tr>
<tr><td><code>CI_COMMIT_SHA</code> / <code>CI_COMMIT_SHORT_SHA</code></td><td>Full commit hash / its first eight characters</td></tr>
<tr><td><code>CI_COMMIT_REF_SLUG</code></td><td>Cleaned branch/tag name: lowercase, at most 63 bytes, anything outside <code>0-9a-z</code> becomes <code>-</code></td></tr>
</tbody>
</table>
<p>Always pass the password with <code>--password-stdin</code> (read from standard input). Writing <code>-p password</code> puts it on the command line, where process lists and history may see it.</p>
<p>The job token's rights follow the user who triggered the pipeline, and per the docs it can read and write the registry of the very project running the job (reaching another project is governed by that project's allowlist, closed by default). The most important consequence: <strong>a VPS cannot use the job token to pull later</strong>. <code>01-kho-gia.mjs</code> starts a fake registry on port 20400 so you can see it. It simplifies a lot: a real registry has a token-issuing flow and splits images into layers.</p>
<pre><code class="language-javascript">// SIMULATION of a registry: only the rules "a tag points to a digest" and "which token may do what".
import http from 'node:http';
import { createHash } from 'node:crypto';

const PORT = 20400;
const token = {
  'job-41': { loai: 'job', dangChay: true, quyen: ['pull', 'push'] },
  'job-42': { loai: 'job', dangChay: true, quyen: ['pull', 'push'] },
  'deploy-vps': { loai: 'deploy', dangChay: true, quyen: ['pull'] },
};
const manifest = new Map(); // digest -&gt; content
const tag = new Map(); // tag name -&gt; digest

const server = http.createServer((req, res) =&gt; {
  const tra = (ma, digest = '') =&gt; {
    res.writeHead(ma, { 'docker-content-digest': digest });
    res.end();
  };
  const t = token[(req.headers.authorization ?? '').replace('Bearer ', '')];
  if (!t || !t.dangChay) return tra(401);
  if (!t.quyen.includes(req.method === 'PUT' ? 'push' : 'pull')) return tra(403);
  const ref = req.url.split('/manifests/')[1];
  if (req.method === 'PUT') {
    let than = '';
    req.on('data', (c) =&gt; (than += c));
    req.on('end', () =&gt; {
      const digest = 'sha256:' + createHash('sha256').update(than).digest('hex');
      manifest.set(digest, than);
      tag.set(ref, digest);
      tra(201, digest);
    });
    return;
  }
  const digest = ref.startsWith('sha256:') ? ref : tag.get(ref);
  return manifest.has(digest) ? tra(200, digest) : tra(404);
});

async function goi(ai, method, ref, than) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/v2/labflow/manifests/&#36;{ref}&#96;, {
    method, body: than, headers: { authorization: &#96;Bearer &#36;{ai}&#96; },
  });
  const d = r.headers.get('docker-content-digest') ?? '';
  const ten = ref.startsWith('sha256:') ? ref.slice(0, 19) : ref;
  console.log(&#96;&#36;{ai.padEnd(10)} &#36;{method.padEnd(3)} &#36;{ten.padEnd(19)} -&gt; &#36;{r.status} &#36;{d.slice(0, 19)}&#96;);
  return d;
}

console.log('MÔ PHỎNG (không phải GitLab Container Registry thật) — quyền token theo docs.gitlab.com');
await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
try {
  console.log('--- pipeline 1 (commit 9f2c1ab0)');
  const d1 = await goi('job-41', 'PUT', '9f2c1ab0', 'anh cua commit 9f2c1ab0');
  await goi('job-41', 'PUT', 'main', 'anh cua commit 9f2c1ab0');
  token['job-41'].dangChay = false; // job finished
  console.log('--- pipeline 2 (commit 4be07d15)');
  await goi('job-42', 'PUT', '4be07d15', 'anh cua commit 4be07d15');
  await goi('job-42', 'PUT', 'main', 'anh cua commit 4be07d15');
  console.log('--- sau đó, VPS và job cũ cùng gọi lại');
  await goi('job-41', 'GET', '9f2c1ab0');
  await goi('deploy-vps', 'GET', '9f2c1ab0');
  await goi('deploy-vps', 'GET', 'main');
  await goi('deploy-vps', 'PUT', 'main', 'thu day de');
  console.log('--- ai có quyền push vẫn ghi đè được tag đặt theo SHA');
  await goi('job-42', 'PUT', '9f2c1ab0', 'anh LA bi day de');
  await goi('deploy-vps', 'GET', '9f2c1ab0');
  await goi('deploy-vps', 'GET', d1);
} finally {
  server.close();
}</code></pre>
<p><code>node 01-kho-gia.mjs</code> — real output on the authoring machine (macOS arm64, Node 26.8.1). The Vietnamese headers mean: pipeline 1, pipeline 2, "later, the VPS and the old job call again", "anyone with push rights can still overwrite a SHA tag"; the first line says this is a simulation, not the real GitLab registry:</p>
<div class="out">MÔ PHỎNG (không phải GitLab Container Registry thật) — quyền token theo docs.gitlab.com
--- pipeline 1 (commit 9f2c1ab0)
job-41     PUT 9f2c1ab0            -&gt; 201 sha256:fa08983b1c77
job-41     PUT main                -&gt; 201 sha256:fa08983b1c77
--- pipeline 2 (commit 4be07d15)
job-42     PUT 4be07d15            -&gt; 201 sha256:4396ccaf1e87
job-42     PUT main                -&gt; 201 sha256:4396ccaf1e87
--- sau đó, VPS và job cũ cùng gọi lại
job-41     GET 9f2c1ab0            -&gt; 401 
deploy-vps GET 9f2c1ab0            -&gt; 200 sha256:fa08983b1c77
deploy-vps GET main                -&gt; 200 sha256:4396ccaf1e87
deploy-vps PUT main                -&gt; 403 
--- ai có quyền push vẫn ghi đè được tag đặt theo SHA
job-42     PUT 9f2c1ab0            -&gt; 201 sha256:97c30fd5d34c
deploy-vps GET 9f2c1ab0            -&gt; 200 sha256:97c30fd5d34c
deploy-vps GET sha256:fa08983b1c77 -&gt; 200 sha256:fa08983b1c77</div>
<p>Read three parts. One: after job 41 finished, its own token gets <code>401</code>. Two: the <code>deploy-vps</code> token can pull but pushing gives <code>403</code>. Three: the <code>main</code> tag changed digest, and once someone pushed over it, the <code>9f2c1ab0</code> tag changed too; only pulling by the old digest returns the original image (as long as the registry still keeps that manifest).</p>
<p>For the VPS, create a <strong>deploy token</strong> (a project token not tied to a person) under Settings → Repository → Deploy tokens, ticking only <code>read_registry</code>. On the server:</p>
<pre><code class="language-bash">read -rs DEPLOY_PASS          # paste the token, press Enter; nothing is echoed
echo "$DEPLOY_PASS" | docker login registry.gitlab.com -u "USERNAME_CUA_DEPLOY_TOKEN" --password-stdin
unset DEPLOY_PASS
docker pull registry.gitlab.com/NHOM_CUA_BAN/labflow:SHA_DAY_DU</code></pre>
<p><code>-u</code> takes the deploy token's <em>username</em> (the placeholder <code>USERNAME_CUA_DEPLOY_TOKEN</code>), not the Name you gave the token. The default username looks like <code>gitlab+deploy-token-N</code> (N is a number), or it is what you typed in the Username box when creating it; GitLab shows it together with the token.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no real VPS and may not use Docker) — on your machine you should see:</strong> login succeeds and the image is pulled; a <code>docker push</code> with the same login is refused. <strong>Done when:</strong> pull works and push does not. Note that <code>docker login</code> usually stores the credential in <code>~/.docker/config.json</code> merely base64-encoded: anyone who reads the file gets the token, which is why a read-only token is right.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I pasted CI_JOB_TOKEN into the VPS .env, it is convenient".</strong> It logs in while the job is still running; at night, when the container needs to pull again, you get <code>unauthorized</code>. A job password is born to die with its job. Servers use a read-only deploy token with a recorded expiry date and owner.</p></div>

<h3>8. Tagging by commit SHA, and the tags allowed to move</h3>
<p>The 2 a.m. question is always "which code is production running?". A <code>CI_COMMIT_SHA</code> tag answers at once: one name per commit. <code>main</code> or <code>latest</code> point at one image today and another tomorrow. The GitLab docs also advise against building straight to <code>latest</code> because several jobs may run at once.</p>
<table>
<thead><tr><th>Tag</th><th>May it move?</th><th>Used for</th></tr></thead>
<tbody>
<tr><td>Full SHA</td><td>Not, by convention</td><td>Deploy, rollback, tracing</td></tr>
<tr><td><code>v1.2.0</code> (from a Git tag)</td><td>Not, by convention</td><td>Releases people read</td></tr>
<tr><td><code>main</code></td><td>Yes, on every push</td><td>Latest build to try; cache source</td></tr>
</tbody>
</table>
<p>An image tag cannot contain <code>/</code>. To tag by branch name use <code>CI_COMMIT_REF_SLUG</code>, not <code>CI_COMMIT_REF_NAME</code>. <code>tag-anh.sh</code> keeps the tagging rules in one place; copy it to <code>labflow/ci/tag-anh.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Print the image names to push, one per line.
set -eu
: "&#36;{CI_REGISTRY_IMAGE:?thieu CI_REGISTRY_IMAGE}"
: "&#36;{CI_COMMIT_SHA:?thieu CI_COMMIT_SHA}"
if [ -n "&#36;{CI_COMMIT_TAG:-}" ]; then
  # Git tag pipeline: push only the release tag, never the SHA tag again
  case "$CI_COMMIT_TAG" in
    *[!A-Za-z0-9._-]* | .* | -*)
      echo "tag Git khong dung lam tag anh duoc: $CI_COMMIT_TAG" &gt;&amp;2
      exit 1
      ;;
  esac
  echo "$CI_REGISTRY_IMAGE:$CI_COMMIT_TAG"
  exit 0
fi
echo "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
if [ "&#36;{CI_COMMIT_BRANCH:-}" = "&#36;{CI_DEFAULT_BRANCH:-main}" ]; then
  echo "$CI_REGISTRY_IMAGE:main"
fi</code></pre>
<p>Because it is an ordinary script we can run it locally, without CI. <code>02-tag.mjs</code> calls it with five sets of variables and then lints with shellcheck (case names are in Vietnamese: push to main, push a feature branch, Git tag v1.2.0, Git tag release/1.2, SHA variable missing):</p>
<pre><code class="language-javascript">// REALLY run tag-anh.sh with sh for each set of variables, then lint both scripts with shellcheck.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const day = fileURLToPath(new URL('.', import.meta.url));
const chung = {
  PATH: process.env.PATH,
  CI_REGISTRY_IMAGE: 'registry.gitlab.com/cuong-demo/labflow',
  CI_COMMIT_SHA: '9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d',
  CI_DEFAULT_BRANCH: 'main',
};
const ca = [
  ['push lên main', { CI_COMMIT_BRANCH: 'main' }],
  ['push nhánh feature', { CI_COMMIT_BRANCH: 'feature/dat-phong' }],
  ['gắn tag Git v1.2.0', { CI_COMMIT_TAG: 'v1.2.0' }],
  ['gắn tag Git release/1.2', { CI_COMMIT_TAG: 'release/1.2' }],
  ['quên biến SHA', { CI_COMMIT_SHA: '' }],
];
for (const [ten, them] of ca) {
  const r = spawnSync('sh', ['tag-anh.sh'], { cwd: day, env: { ...chung, ...them }, encoding: 'utf8' });
  console.log(&#96;--- &#36;{ten} (mã thoát &#36;{r.status})&#96;);
  process.stdout.write(r.stdout);
  if (r.status !== 0) console.log(r.stderr.trim().replace(/^tag-anh&#92;.sh: (line )?&#92;d+: /, ''));
}
const sc = spawnSync('shellcheck', ['tag-anh.sh', 'thu-anh.sh'], { cwd: day, encoding: 'utf8' });
console.log(&#96;--- shellcheck tag-anh.sh thu-anh.sh: mã thoát &#36;{sc.status}&#96;);
process.stdout.write(sc.stdout ?? '');</code></pre>
<p><code>node 02-tag.mjs</code> — a real run:</p>
<div class="out">--- push lên main (mã thoát 0)
registry.gitlab.com/cuong-demo/labflow:9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d
registry.gitlab.com/cuong-demo/labflow:main
--- push nhánh feature (mã thoát 0)
registry.gitlab.com/cuong-demo/labflow:9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d
--- gắn tag Git v1.2.0 (mã thoát 0)
registry.gitlab.com/cuong-demo/labflow:v1.2.0
--- gắn tag Git release/1.2 (mã thoát 1)
tag Git khong dung lam tag anh duoc: release/1.2
--- quên biến SHA (mã thoát 1)
CI_COMMIT_SHA: thieu CI_COMMIT_SHA
--- shellcheck tag-anh.sh thu-anh.sh: mã thoát 0</div>
<p>Look at the two Git tag cases: the script prints only the tag name, no SHA line, so a tag pipeline never pushes <code>:SHA</code> again. <code>release/1.2</code> exits 1 and prints no name at all; a non-zero exit stops the job before the push loop. The missing-variable case shows <code>:?</code> failing early instead of pushing a truncated name (the wording of <code>sh</code>'s error on Linux may differ slightly).</p>
<p><strong>"Does not move" is still only a convention. Three stronger guards, not equal to each other:</strong></p>
<table>
<thead><tr><th>Guard</th><th>What it stops</th><th>Limit</th></tr></thead>
<tbody>
<tr><td>Protected tag</td><td>People below the required role cannot overwrite or delete</td><td>It filters by <em>role</em> only. The job token carries the rights of whoever triggered the pipeline: if that person has the role (say Maintainer), malicious code in the job can still overwrite</td></tr>
<tr><td>Immutable tag (Ultimate tier)</td><td>Nobody can overwrite, whatever the role</td><td>Paid tier; covers only tags matching the rule. Do not apply it to tags that must move, such as <code>main</code></td></tr>
<tr><td>Deploying by a recorded digest</td><td>Repointing a tag does not affect what gets deployed</td><td>Does not stop the overwrite; the manifest must still exist; no help if the image was poisoned during the build itself</td></tr>
</tbody>
</table>
<p>Where does the digest come from? Right after <code>docker push</code>, Docker knows under which digest the image sits in the registry. These are the last two lines of the job in section 4:</p>
<pre><code class="language-bash">docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE"
# prints something like:  registry.gitlab.com/NHOM_CUA_BAN/labflow@sha256:…</code></pre>
<p>The job writes that string to <code>build.env</code> and declares <code>artifacts: reports: dotenv</code>, so a job in a later stage receives the <code>IMAGE_DIGEST</code> variable and deploys with <code>docker pull "$IMAGE_DIGEST"</code> (the VPS still logs in with its deploy token). Getting and passing the digest was <strong>not run in this lesson</strong>.</p>
<div class="note-ct"><p>cuongthai.com learned the "pin the commit" lesson for real: on 23/09/2026 the deploy script pushed <code>HEAD</code> <em>as it was at push time</em> instead of the deployed commit, so 26 undeployed commits reached GitHub. The fix was to pin the SHA at the start. In GitLab, <code>CI_COMMIT_SHA</code> is already pinned for the whole pipeline: use it in every job instead of asking again "what is the newest code?".</p></div>

<h3>9. Check the CI file before pushing</h3>
<p><code>03-soi-yaml.mjs</code> reads the lesson's three files plus a deliberately bad one and checks four rules: images pinned, CLI and dind on the same version, no password through <code>-p</code>, a SHA tag present. The bad file <code>xau.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">build-image:
  image: docker:latest
  services:
    - docker:29.10.1-dind
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:latest" .
    - docker push "$CI_REGISTRY_IMAGE:latest"</code></pre>
<pre><code class="language-javascript">// Read each file with js-yaml and check the lesson's 4 rules. This is NOT GitLab's CI Lint.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const dat = ['labflow', 'buildkit', 'buildah', 'xau'].map((x) =&gt; &#96;&#36;{x}.gitlab-ci.yml&#96;);
const chuGiu = ['stages', 'default', 'variables', 'workflow', 'include'];

for (const tep of dat) {
  const doc = yaml.load(readFileSync(new URL(tep, import.meta.url), 'utf8'));
  console.log(&#96;== &#36;{tep} — khoá cấp cao: &#36;{Object.keys(doc).join(', ')}&#96;);
  for (const [ten, job] of Object.entries(doc)) {
    if (chuGiu.includes(ten)) continue;
    const lenh = [...(job.before_script ?? []), ...(job.script ?? [])].join('&#92;n');
    if (!/docker|buildah|buildctl/.test(lenh)) continue;
    const anh = [job.image?.name ?? job.image, ...(job.services ?? [])].filter(Boolean);
    const loi = [];
    for (const a of anh) if (!a.includes(':') || a.endsWith(':latest')) loi.push(&#96;ảnh không ghim: &#36;{a}&#96;);
    const cli = anh.find((a) =&gt; /^docker:.*-cli$/.test(a))?.slice(7, -4);
    const dind = anh.find((a) =&gt; /^docker:.*-dind$/.test(a))?.slice(7, -5);
    if (dind &amp;&amp; cli !== dind) loi.push('CLI và dind không cùng phiên bản');
    if (/ login .* -p /.test(lenh)) loi.push('mật khẩu nằm trên dòng lệnh (-p)');
    if (!lenh.includes('CI_COMMIT_SHA')) loi.push('không có tag theo CI_COMMIT_SHA');
    console.log(&#96;   &#36;{ten}: &#36;{loi.length ? loi.length + ' lỗi' : 'đạt cả 4 luật'}&#96;);
    for (const l of loi) console.log(&#96;     - &#36;{l}&#96;);
  }
}</code></pre>
<p>A real run (<code>node 03-soi-yaml.mjs</code>; the Vietnamese lines mean: top-level keys, passes all 4 rules, 4 errors, image not pinned, CLI and dind versions differ, password on the command line, no SHA tag):</p>
<div class="out">== labflow.gitlab-ci.yml — khoá cấp cao: stages, default, test, smoke, build-image
   build-image: đạt cả 4 luật
== buildkit.gitlab-ci.yml — khoá cấp cao: build-rootless
   build-rootless: đạt cả 4 luật
== buildah.gitlab-ci.yml — khoá cấp cao: build-buildah
   build-buildah: đạt cả 4 luật
== xau.gitlab-ci.yml — khoá cấp cao: build-image
   build-image: 4 lỗi
     - ảnh không ghim: docker:latest
     - CLI và dind không cùng phiên bản
     - mật khẩu nằm trên dòng lệnh (-p)
     - không có tag theo CI_COMMIT_SHA</div>
<p>"Passes all 4 rules" means only that, <strong>not</strong> that the pipeline is guaranteed to run. Full CI syntax is checked by GitLab's CI Lint (from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>).</p>

<h3>10. Why the CI build is slower than on your laptop</h3>
<p>Your laptop keeps built layers, so next time only changed layers are rebuilt. With dind every job gets an empty daemon: no old layers. The remedy is to store the cache in the registry itself. Following the Docker layer caching page, use <code>docker buildx</code> with <code>--cache-to</code>/<code>--cache-from</code>. Because <code>--push</code> pushes as soon as the build ends, the image goes to a <em>temporary tag</em> <code>:SHA-thu</code> ("thu" = trial) first and gets its real names only after passing:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Build and push :SHA-thu</span><span class="lz-d">Uses the cache in the registry.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Pull it, start it</span><span class="lz-d">If broken the job stops; no new :SHA or :main tag exists.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Give the real names</span><span class="lz-d">docker tag, then push :SHA and :main.</span></div>
</div>
<p>Replace the <em>whole</em> <code>script:</code> block of <code>build-image</code> with the one below; keep <code>before_script</code>, <code>rules</code> and <code>artifacts</code>:</p>
<pre><code class="language-yaml">  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker context create my-builder
        docker buildx create my-builder --driver docker-container --use
        docker buildx build --push --provenance=false -t "$IMAGE-thu" &#92;
          --cache-to type=registry,ref=$CI_REGISTRY_IMAGE/cache-image,mode=max &#92;
          --cache-from type=registry,ref=$CI_REGISTRY_IMAGE/cache-image .
        docker pull "$IMAGE-thu"
        sh ci/thu-anh.sh "$IMAGE-thu"
        docker tag "$IMAGE-thu" "$IMAGE"
      fi
    - sh ci/tag-anh.sh &gt; tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" &amp;&amp; docker push "$t" || exit 1; done &lt; tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" &gt; build.env</code></pre>
<p>A trailing <code>&#92;</code> joins three lines into one command. <code>--provenance=false</code> turns off the provenance attestation buildx may attach, so the image has a single manifest and its digest does not change when pushed again under the real names. A tag pipeline still does not build. The <code>-thu</code> tags will pile up, so include them in the cleanup rule (section 11). This snippet is not run here (it needs Docker). The job's <code>cache:</code> is a different thing, from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>.</p>

<h3>11. Clean up old images without deleting the running one</h3>
<p>Every push to <code>main</code> adds an image. The registry grows forever, eats storage quota and the tag list becomes unreadable. GitLab offers a <strong>cleanup policy</strong>: a scheduled rule that deletes tags. The documented evaluation order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1–2</span><span class="lz-t">Collect all tags, drop latest</span><span class="lz-d">The tag named latest is always kept.</span></div>
<div class="lz-step"><span class="lz-k">3–4</span><span class="lz-t">Filter by name</span><span class="lz-d">Only tags matching name_regex; remove those matching name_regex_keep.</span></div>
<div class="lz-step"><span class="lz-k">5–6</span><span class="lz-t">Drop tags with no manifest, sort by creation date</span><span class="lz-d">A manifest is the list of an image's layers.</span></div>
<div class="lz-step"><span class="lz-k">7–8</span><span class="lz-t">Spare some</span><span class="lz-d">Keep the keep_n newest and everything newer than older_than.</span></div>
<div class="lz-step"><span class="lz-k">9–11</span><span class="lz-t">Skip protected/immutable tags, then delete</span><span class="lz-d">Only what is left gets deleted.</span></div>
</div>
<p>GitLab anchors both regex patterns at both ends: <code>v.+</code> means the <em>whole tag name</em> starts with <code>v</code>. <code>policy.json</code> is the body sent to the API:</p>
<pre><code class="language-json">{
  "container_expiration_policy_attributes": {
    "enabled": true,
    "cadence": "7d",
    "keep_n": 5,
    "older_than": "30d",
    "name_regex": ".*",
    "name_regex_keep": "(main|v.+)"
  }
}</code></pre>
<p><code>tags.json</code> is a fake registry (tags shortened to 8 characters for readability; the pipeline above pushes 40-character SHAs). The <code>dangChay</code> ("is running") flag is our own note: GitLab does <strong>not</strong> know what the VPS runs.</p>
<pre><code class="language-json">[
  { "name": "latest",   "created": "2026-03-01" },
  { "name": "v1.0.0",   "created": "2026-06-02" },
  { "name": "3c9d1e70", "created": "2026-09-14", "dangChay": true },
  { "name": "a41b77c2", "created": "2026-09-20" },
  { "name": "e05f9a13", "created": "2026-10-03" },
  { "name": "7d2b0c8e", "created": "2026-10-15" },
  { "name": "v1.1.0",   "created": "2026-10-16" },
  { "name": "b9e4f256", "created": "2026-11-18" },
  { "name": "51ac8d9f", "created": "2026-11-27" },
  { "name": "c7730ab4", "created": "2026-12-01" },
  { "name": "9f2c1ab0", "created": "2026-12-05" },
  { "name": "4be07d15", "created": "2026-12-08" },
  { "name": "main",     "created": "2026-12-08" }
]</code></pre>
<pre><code class="language-javascript">// SIMULATION of a cleanup policy in the order of GitLab's reduce_container_registry_storage page.
import { readFileSync } from 'node:fs';

const doc = (t) =&gt; JSON.parse(readFileSync(new URL(t, import.meta.url), 'utf8'));
const goc = doc('policy.json').container_expiration_policy_attributes;
const tags = doc('tags.json');
const HOM_NAY = Date.parse('2026-12-09'); // fixed so everyone gets the same result

const khopTron = (mau, s) =&gt; new RegExp(&#96;^(?:&#36;{mau})$&#96;).test(s);

function chay(p) {
  let xet = tags.filter((t) =&gt; t.name !== 'latest'); // step 2
  xet = xet.filter((t) =&gt; khopTron(p.name_regex, t.name)); // step 3
  if (p.name_regex_keep) xet = xet.filter((t) =&gt; !khopTron(p.name_regex_keep, t.name)); // step 4
  xet.sort((a, b) =&gt; b.created.localeCompare(a.created)); // step 6
  xet = xet.slice(p.keep_n); // step 7
  const ngay = Number.parseInt(p.older_than, 10);
  xet = xet.filter((t) =&gt; (HOM_NAY - Date.parse(t.created)) / 864e5 &gt; ngay); // step 8
  return xet.filter((t) =&gt; !t.protected); // step 9
}

function in_(ten, p) {
  const xoa = chay(p);
  console.log(&#96;--- &#36;{ten}&#96;);
  console.log(&#96;    giữ-theo-tên=&#36;{p.name_regex_keep || '(trống)'}  keep_n=&#36;{p.keep_n}  older_than=&#36;{p.older_than}&#96;);
  console.log(&#96;    XOÁ &#36;{xoa.length}/&#36;{tags.length}: &#36;{xoa.map((t) =&gt; t.name).join(' ') || '(không có)'}&#96;);
  const mat = xoa.find((t) =&gt; t.dangChay);
  console.log(&#96;    ảnh production đang chạy: &#36;{mat ? 'BỊ XOÁ TAG (' + mat.name + ')' : 'còn nguyên'}&#96;);
}

console.log('MÔ PHỎNG (không phải GitLab thật) — bỏ qua bước 5, 10 và giới hạn thời gian chạy');
in_('A. policy.json của bài', goc);
in_('B. quên ô giữ theo tên', { ...goc, name_regex_keep: '' });
in_('C. giữ thêm bản đang chạy', { ...goc, name_regex_keep: '(main|v.+|3c9d1e70)' });
in_('D. chỉ cho xoá tag dạng SHA 8 ký tự, giữ 10', { ...goc, name_regex: '[0-9a-f]{8}', keep_n: 10 });</code></pre>
<p>A real run (<code>node 04-don-anh.mjs</code>; XOÁ = deleted, "BỊ XOÁ TAG" = the running image lost its tag, "còn nguyên" = intact):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — bỏ qua bước 5, 10 và giới hạn thời gian chạy
--- A. policy.json của bài
    giữ-theo-tên=(main|v.+)  keep_n=5  older_than=30d
    XOÁ 4/13: 7d2b0c8e e05f9a13 a41b77c2 3c9d1e70
    ảnh production đang chạy: BỊ XOÁ TAG (3c9d1e70)
--- B. quên ô giữ theo tên
    giữ-theo-tên=(trống)  keep_n=5  older_than=30d
    XOÁ 6/13: v1.1.0 7d2b0c8e e05f9a13 a41b77c2 3c9d1e70 v1.0.0
    ảnh production đang chạy: BỊ XOÁ TAG (3c9d1e70)
--- C. giữ thêm bản đang chạy
    giữ-theo-tên=(main|v.+|3c9d1e70)  keep_n=5  older_than=30d
    XOÁ 3/13: 7d2b0c8e e05f9a13 a41b77c2
    ảnh production đang chạy: còn nguyên
--- D. chỉ cho xoá tag dạng SHA 8 ký tự, giữ 10
    giữ-theo-tên=(main|v.+)  keep_n=10  older_than=30d
    XOÁ 0/13: (không có)
    ảnh production đang chạy: còn nguyên</div>
<p>Four lessons from four cases. A: a reasonable-looking rule still deletes the production tag, because nothing had been released from it for a long time. B: forget the keep-by-name box and <code>v1.0.0</code> and <code>v1.1.0</code> go too. C: adding the running tag saves it, but you must update the rule after every deployment, which is easy to forget. D: <code>keep_n</code> counts only among tags that passed the name filter; this registry has nine SHA tags, so keeping ten deletes nothing.</p>
<p>A sturdier approach: production runs only release tags <code>v…</code>, and the rule always keeps <code>v.+</code>. GitLab also has <strong>protected container tags</strong> (limit which roles may overwrite and delete, so someone with the role, and their jobs, still can; available on the Free tier) and <strong>immutable tags</strong> (no overwrite, no delete; documented as Ultimate only). Cleanup policies delete neither kind.</p>
<p>Set the rule in the UI (Settings → Packages and registries) or through the API. The API call, with a sufficiently privileged personal token read from a variable rather than typed into the command:</p>
<pre><code class="language-bash">curl --request PUT --header "Content-Type: application/json" &#92;
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  --data-binary @policy.json &#92;
  "https://gitlab.com/api/v4/projects/PROJECT_ID"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (no external services are called) — on your machine you should see:</strong> the API returns the project details with the cleanup policy enabled and those values. Try it on a scratch project first. <strong>Done when:</strong> after the scheduled run, only the tags you predicted are gone.</p></div>
<p>Deleting a tag does not necessarily free space at once: the underlying layers remain until garbage collection removes them. On self-managed GitLab that is the administrator's job. And remember: cleaning the registry does <strong>not</strong> clean the disk of the VPS or the runner; pulled images are still there.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling <code>name_regex: .*</code> with the keep-by-name box empty.</strong> After a few weeks without a release, the running version's tag drops out of the "newest" group and is deleted. The running server stays up, so nobody notices until it must pull again or roll back. Before enabling: list the running tags, simulate the rule, compare.</p></div>

<h3>12. The attacker's view: images and registries are worth targeting</h3>
<ul>
<li><strong>Secrets baked into images.</strong> The Docker docs say build arguments and environment variables are not for passing secrets into a build, because they persist in the final image. Whoever can pull can read. Use a secret mount (<code>docker build --secret</code>) when a build needs a password.</li>
<li><strong>Pushing a forged image.</strong> While the job runs, malicious code in a library or a script fetched from the internet can read <code>CI_REGISTRY_PASSWORD</code> and overwrite a tag. The Codecov incident (disclosed April 2021) is a real example of a CI script altered to send environment variables outside. Defence: no unknown scripts in the build job; deploy by a recorded digest; use immutable tags if your tier has them. A protected tag helps only when whoever triggered the pipeline <em>lacks</em> the role: when a Maintainer runs it, malicious code in the job can still overwrite.</li>
<li><strong>Taking over the runner.</strong> A privileged runner shared by many projects: one hostile merge request may spread to other projects' secrets. Defence: dedicated, throwaway build runners (see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>).</li>
<li>Vulnerability scanning of images is one more pipeline stage; the scanners belong to the <a href="/courses/devsecops">DevSecOps</a> course.</li>
</ul>

<h3>13. The same task on three platforms</h3>
<table>
<thead><tr><th>Task</th><th>GitHub Actions</th><th>GitLab CI</th><th>Jenkins</th></tr></thead>
<tbody>
<tr><td>Password for pushing</td><td><code>GITHUB_TOKEN</code> + <code>permissions: packages: write</code> (GHCR)</td><td>Built-in <code>CI_REGISTRY_*</code> variables</td><td>You store a credential and read it with <code>withCredentials</code> (lesson 4.2)</td></tr>
<tr><td>Where the build runs</td><td>An <code>ubuntu</code> runner with Docker preinstalled</td><td>dind, rootless, or shell</td><td>An agent with Docker or a rootless agent (chapter 3)</td></tr>
<tr><td>Commit SHA</td><td><code>github.sha</code></td><td><code>CI_COMMIT_SHA</code></td><td><code>GIT_COMMIT</code></td></tr>
</tbody>
</table>

<h3>14. Step by step on your own GitLab</h3>
<ol>
<li>Copy <code>thu-anh.sh</code> and <code>tag-anh.sh</code> into <code>labflow/ci/</code> and update <code>.gitlab-ci.yml</code>.</li>
<li>In Settings → CI/CD → Runners, turn instance runners back on (lesson 0.1 turned them off). Jobs tagged <code>jgc-lab</code> still go only to your machine. GitLab.com may ask you to verify your identity, and jobs on their runners consume your compute minutes quota.</li>
<li><code>git push</code>, open the <code>build-image</code> job, then open Deploy → Container Registry.</li>
<li>Wait for <code>build-image</code> on <code>main</code> to turn green. Then, still on that commit, <code>git tag v0.1.0 &amp;&amp; git push origin v0.1.0</code> and watch the tag pipeline.</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> the <code>main</code> pipeline has three stages; the tag pipeline log shows <code>docker pull</code>, no build step, and pushes only <code>v0.1.0</code>, which has the same digest as the SHA tag; pushing a feature branch creates no <code>build-image</code> job. <strong>Done when:</strong> the registry has three kinds of tag: SHA, <code>main</code>, <code>v0.1.0</code>.</p></div>

<h3>cuongthai.com: is any of this needed?</h3>
<p>Today cuongthai.com builds images on a home machine, pushes them to a registry (GHCR), and the VPS only pulls and swaps containers. The reason is real: building on the VPS got killed for running out of RAM. For one person and one VPS that is still enough, as long as tags are tied to commits and there is a check after deployment. Moving image builds into CI pays off when several people release, when you must record who built which image, or when a client requires that only the pipeline builds images. The project also has a weekly job cleaning the VPS disk; that cleans the <em>server</em>, while this lesson's cleanup policy cleans the <em>registry</em>. Two different chores.</p>

<h3>How companies do it</h3>
<ul>
<li>Only pipelines may push into the production registry; nobody pushes by hand from a laptop.</li>
<li>The build job lives in a shared template (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>), tool images are pinned, changes go through review.</li>
<li>The build method (dind or rootless) is decided by the platform and security teams per runner type.</li>
<li>The retention policy is written down: how long releases are kept, who may delete, tried on a scratch project first. Bigger artifact stores (Nexus, Artifactory) are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">lesson 10.5</a>.</li>
<li>Typical intern tasks: "image build is red, cannot reach the daemon", "add a SHA tag", "the registry is full, propose a cleanup rule". For the last one, hand in the list of tags that would be deleted so someone with authority approves; do not switch it on yourself.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) Why does <code>docker build</code> work on your laptop but fail in GitLab CI?</strong><br>Model answer: the job runs in a container without a daemon; you need dind (privileged runner), socket binding, or a daemonless builder. Follow-up: "why is socket binding dangerous?" (the job can control the host daemon). Common mistake: "just install Docker in the image" — installing the CLI does not create a daemon.</p>
<p><strong>2. (Intern/fresher) What does the pushing job log in with?</strong><br>Model answer: <code>CI_REGISTRY_USER</code> and <code>CI_REGISTRY_PASSWORD</code>, issued per job, passed with <code>--password-stdin</code>. Follow-up: "why can't the VPS use them?" (the password expires with the job; use a <code>read_registry</code> deploy token). Common mistake: creating a personal access token with the <code>api</code> scope and pasting it into a variable.</p>
<p><strong>3. (1–2 years) Is a SHA tag immutable enough?</strong><br>Model answer: no; it is a convention, anyone with push rights can overwrite it. Deploying by a recorded digest (read with <code>docker inspect</code> after the push) is unaffected by tag changes. Only immutable tags forbid overwriting for every role. A protected tag merely limits by role: a job started by someone with the role can still overwrite. Follow-up: "what is awkward about deploying by digest?" (hard to read, must be passed between jobs, and the manifest must still exist). Common mistake: claiming the registry blocks overwrites by itself.</p>
<p><strong>4. (3+ years) Design the build chain for a team that forbids privileged mode.</strong><br>Model answer: BuildKit rootless, or Buildah configured rootless, on dedicated runners, seccomp checked, cache in the registry, pinned and scanned tool images, protected release tags, a retention policy. Follow-up: "does rootless remove all risk?" (no; secrets remain in the job, and so do the relaxations that let rootless run). Common mistake: proposing the original Kaniko without knowing it is archived.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-kho-gia.mjs</code>. Change the rights of <code>deploy-vps</code> to <code>['pull', 'push']</code>, predict which line changes, run again.</li>
<li>Run <code>02-tag.mjs</code>. Add the case <code>['gắn tag Git -thu', { CI_COMMIT_TAG: '-thu' }]</code> and predict the exit code.</li>
<li>Fix the four errors in <code>xau.gitlab-ci.yml</code> one by one until <code>03-soi-yaml.mjs</code> prints "đạt cả 4 luật" (passes all 4 rules).</li>
<li>In <code>policy.json</code> change <code>keep_n</code> to 1, predict what case A deletes, run <code>04-don-anh.mjs</code>, then change it back.</li>
</ol>
<p><strong>Done when:</strong> in step 1 the <code>deploy-vps PUT main</code> line goes from 403 to 201; in step 2 the new case exits with 1; in step 3 the job in <code>xau.gitlab-ci.yml</code> passes all four rules; in step 4 case A still deletes exactly 4 tags (<code>older_than</code> holds the rest back) and you can explain why <code>v1.0.0</code> is not deleted.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">container registry</span><span class="v">Stores and serves images; GitLab attaches one to each project.</span></div>
<div class="kv"><span class="k">Docker-in-Docker</span><span class="v">A private daemon in a container for the job; needs privileged mode.</span></div>
<div class="kv"><span class="k">rootless build</span><span class="v">Building images without a privileged daemon.</span></div>
<div class="kv"><span class="k">job token</span><span class="v">Temporary password valid only while the job runs.</span></div>
<div class="kv"><span class="k">deploy token</span><span class="v">A project token for outside machines, with narrow scopes.</span></div>
<div class="kv"><span class="k">digest</span><span class="v">Identifies exactly one image content.</span></div>
<div class="kv"><span class="k">cleanup policy</span><span class="v">Deletes tags by name, count and age.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A containerised job has no Docker daemon; choose dind, socket, shell or a rootless builder, each with its own risk.</li>
<li>dind needs privileged mode; pin CLI and dind to the same version and keep TLS on.</li>
<li>The original Kaniko has been archived since 3 June 2025; new pipelines that cannot use dind take BuildKit rootless or Buildah, tried on the real runner (the Buildah job here is not rootless).</li>
<li><code>CI_REGISTRY_PASSWORD</code> dies with the job; servers use a read-only deploy token.</li>
<li>Tag by <code>CI_COMMIT_SHA</code> for tracing; deploy by digest so tag changes do not matter; only immutable tags block overwrites for every role, protected tags do not.</li>
<li>A cleanup policy does not know what production runs: simulate and compare before enabling it.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/using_docker_build/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">GitLab — Use Docker to build images</span><span class="lc-sub">Shell, dind and socket binding compared; includes a Buildah example.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/docker_in_docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab — Docker-in-Docker</span><span class="lc-sub">Runner configuration, TLS, warnings about privileged mode.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/using_buildkit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">GitLab — Build with BuildKit</span><span class="lc-sub">Rootless examples, cache, seccomp, migrating from Kaniko.</span></span>
</a>
<a class="link-card" href="https://github.com/GoogleContainerTools/kaniko" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kaniko — the archived repository</span><span class="lc-sub">See the archive notice on the repository itself.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/container_registry/authenticate_with_container_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Authenticate with the container registry</span><span class="lc-sub">Job token, deploy token, scopes needed to push, pull and delete.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/container_registry/reduce_container_registry_storage/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">GitLab — Reduce container registry storage</span><span class="lc-sub">Cleanup policy evaluation order, allowed values, API.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🤫</span>
  <span class="lc-body"><span class="lc-title">Docker — Build secrets</span><span class="lc-sub">Why not to pass secrets through ARG/ENV; secret mount syntax.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The incident where a CI script was altered to take environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · build ảnh và container registry</span>
<h2>Một pipeline phát hành tốt để lại đúng một ảnh cho mỗi commit, đã bật thử, nằm trong kho mà bạn biết ai được đẩy, ai được kéo và khi nào nó bị xoá</h2>
<p class="lead">Bài này trả lời bốn câu: một job (vốn đã là container) dựng ảnh Docker bằng cách nào, đăng nhập registry bằng mật khẩu nào, đặt tag ra sao, và dọn ảnh cũ thế nào mà không xoá mất bản đang chạy. Học xong bạn viết được job <code>build-image</code> cho LabFlow và đọc được một chính sách dọn ảnh trước khi bật nó.</p>
<p>Tình huống tuần đầu thực tập: đồng nghiệp nhờ "pipeline build ảnh đỏ, dòng lỗi là <code>Cannot connect to the Docker daemon</code>, em xem giúp". Máy bạn gõ <code>docker build</code> vẫn chạy ngon. Vì sao trong CI lại không? Câu trả lời nằm ở mục 3 của bài.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-3-3-registry">Docker 3.3 — Registry</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — dựng ảnh một lần</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Deploy VPS 13.2 — dựng ở máy khác</a>: registry (kho chứa ảnh) là nơi máy dựng đẩy ảnh lên và máy chạy kéo về; tag theo commit không nên dời; ảnh build xanh chưa chắc chạy được. Bài này chỉ dạy chỗ GitLab làm khác: ai dựng ảnh bên trong một job, mật khẩu tự cấp theo job, và cleanup policy (luật dọn tự động) của registry.</p></div>

<p><strong>Cần có sẵn:</strong> repo <code>labflow</code> trên GitLab.com có <code>Dockerfile</code>, thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; hiểu tag và executor từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>; Node 22 trở lên, <code>sh</code>, <code>shellcheck</code>. Windows làm trong WSL. Tạo thư mục <code>jgc-lab/b81</code>; mọi tệp của bài đặt cạnh nhau trong đó.</p>

<h3>1. Liên tưởng: xưởng đóng hộp và nhà kho có kệ dán nhãn</h3>
<p>Image (ảnh container) là một thùng hàng đã niêm phong: app và mọi thứ nó cần. Registry là nhà kho. Tag (nhãn tên) là tờ giấy dán lên thùng: bóc được, dán sang thùng khác được. Digest (mã băm nội dung, dạng <code>sha256:…</code>) là vân tay của chính thùng đó: đổi một byte bên trong là vân tay khác. Job token (mật khẩu tạm của job) là thẻ khách: vào kho được khi đang trong ca, hết ca là thẻ hỏng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Commit lên main</span><span class="lz-d">GitLab tạo pipeline; test và smoke chạy trước.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Job build-image</span><span class="lz-d">Một "xưởng" (builder) đọc Dockerfile, ra ảnh.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bật thử ảnh</span><span class="lz-d">Chạy container, gọi /health. Hỏng thì dừng, không đẩy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đẩy lên registry</span><span class="lz-d">Đăng nhập bằng mật khẩu của job, đẩy tag theo SHA.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Máy chạy kéo về</span><span class="lz-d">VPS dùng token riêng chỉ có quyền đọc (deploy ở bài 8.3).</span></div>
</div>

<h3>2. Địa chỉ một ảnh trong GitLab Container Registry</h3>
<p>Container Registry của GitLab gắn sẵn vào từng project. Tên ảnh có dạng <code>máy-chủ-registry/namespace/project[/tên-phụ]:tag</code>. Namespace là tài khoản hoặc group sở hữu project. Theo tài liệu, sau tên project bạn nối thêm được tối đa hai tầng tên.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">registry.gitlab.com</div><div class="lz-nsub">Máy chủ kho. Trong job là biến CI_REGISTRY.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cuong-demo/labflow</div><div class="lz-nsub">Ghép với phần 1 thành CI_REGISTRY_IMAGE. Tên cuong-demo chỉ là ví dụ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">:9f2c1ab0…</div><div class="lz-nsub">Tag: tên do người đặt, có thể bị trỏ sang ảnh khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">@sha256:…</div><div class="lz-nsub">Digest: do nội dung sinh ra. Kéo theo digest là đòi đúng thùng đó.</div></div></div>
</div>

<h3>3. Job là một container, vậy ai dựng ảnh?</h3>
<p>Lệnh <code>docker build</code> không tự dựng gì cả. Nó gửi yêu cầu cho Docker daemon (tiến trình nền làm việc thật). Trên máy bạn, Docker Desktop đã bật sẵn daemon. Trong executor <code>docker</code>, job chạy trong một container mới toanh, trong đó <strong>không có daemon nào</strong>. Đó là lý do của lỗi <code>Cannot connect to the Docker daemon</code>. Có bốn lối ra:</p>
<table>
<thead><tr><th>Cách</th><th>Daemon ở đâu</th><th>Cần privileged (đặc quyền)?</th><th>Cái giá</th></tr></thead>
<tbody>
<tr><td>Executor shell</td><td>Daemon của máy runner</td><td>Không</td><td>Người dùng <code>gitlab-runner</code> trong nhóm <code>docker</code> coi như có toàn quyền root trên máy</td></tr>
<tr><td>Gắn docker socket</td><td>Daemon của máy runner</td><td>Không</td><td>Job ra lệnh được cho daemon chủ: thấy và xoá được container của người khác</td></tr>
<tr><td>Docker-in-Docker (dind)</td><td>Container phụ <code>docker:…-dind</code> riêng cho job</td><td><strong>Có</strong></td><td>Mất phần lớn hàng rào giữa container và máy; mỗi job một daemon rỗng, không sẵn cache</td></tr>
<tr><td>BuildKit rootless, Buildah, Kaniko</td><td>Không có daemon thường trực; công cụ dựng ngay trong job</td><td>Có thể không cần, tuỳ công cụ và cấu hình; runner vẫn phải cho phép vài lời gọi hệ thống (xem mục 6)</td><td>Lệnh và lỗi khác <code>docker</code>; phải cấu hình thêm</td></tr>
</tbody>
</table>
<p>Liên tưởng: bạn thuê một phòng trống để nấu ăn. Gắn socket là gọi nhờ bếp của chủ nhà (và cầm luôn chìa khoá bếp). dind là dựng một bếp thật ngay trong phòng, phải được chủ nhà cho phép đục tường. Rootless là dùng bếp điện mini: không đục gì, nhưng nấu kiểu khác một chút.</p>

<h3>4. Cách 1 — Docker-in-Docker, đúng như tài liệu</h3>
<p>Đây là tệp <code>labflow.gitlab-ci.yml</code> của bài. Chép nội dung thành <code>.gitlab-ci.yml</code> trong repo <code>labflow</code>. Nếu tệp của bạn đã có cache hay <code>needs</code> từ chương 7, chỉ thêm stage <code>build</code> và job <code>build-image</code>.</p>
<pre><code class="language-yaml">stages: [test, smoke, build]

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
    - ./ci/smoke.sh

build-image:
  stage: build
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_COMMIT_TAG
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker build --pull -t "$IMAGE" .
        sh ci/thu-anh.sh "$IMAGE"
      fi
    - sh ci/tag-anh.sh &gt; tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" &amp;&amp; docker push "$t" || exit 1; done &lt; tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" &gt; build.env
  artifacts:
    reports:
      dotenv: build.env</code></pre>
<p>Đọc từ trên xuống:</p>
<ul>
<li><code>tags: [saas-linux-small-amd64]</code> ghi đè tag mặc định: job này chạy trên runner Linux do GitLab.com cung cấp. Tài liệu ghi các runner có tag dạng <code>saas-linux-…</code> chạy ở chế độ privileged để hỗ trợ dind, và mỗi job một máy ảo mới.</li>
<li><code>image</code> là hộp job đứng trong đó, chỉ có lệnh <code>docker</code> (CLI). <code>services</code> là container phụ chạy daemon (đã học khái niệm ở bài 7.5). Hai ảnh ghim cùng một phiên bản.</li>
<li><code>DOCKER_TLS_CERTDIR: "/certs"</code> bật TLS (mã hoá và xác thực) giữa CLI và daemon. Tài liệu khuyên dùng TLS khi có thể. Nhiều bài mạng cũ đặt biến này thành chuỗi rỗng và dùng cổng 2375 không mã hoá: đừng chép.</li>
<li><code>rules</code>: job chỉ có mặt trên nhánh mặc định (dựng ảnh) hoặc khi gắn Git tag (gắn thêm tên cho ảnh đã có). Nhánh feature không đẻ thêm ảnh vào kho.</li>
<li>Khối <code>if</code> sau dấu <code>|</code>: pipeline của Git tag <strong>không build lại</strong>, chỉ <code>docker pull "$IMAGE"</code>, tức kéo ảnh mà pipeline <code>main</code> đã đẩy cho đúng commit đó. Build lại sẽ ra một ảnh khác (khác digest) và đè lên tag SHA cũ. <code>set -e</code> làm job dừng ngay khi một lệnh trong khối lỗi.</li>
<li>Dòng <code>while</code>: đẩy từng tên ảnh mà <code>ci/tag-anh.sh</code> in ra (trên <code>main</code>: tag SHA và <code>main</code>; ở pipeline tag: <em>chỉ</em> <code>:$CI_COMMIT_TAG</code>). Một lần đẩy hỏng thì <code>exit 1</code> để job đỏ.</li>
<li>Hai dòng cuối và <code>artifacts</code>: ghi lại digest của ảnh cho job deploy (giải thích ở mục 8).</li>
</ul>
<p>Hai đường đi của cùng một commit:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pipeline main</span><span class="lz-t">Dựng một lần</span><span class="lz-d">build → bật thử → đẩy :SHA và :main.</span></div>
<div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">git tag v0.1.0</span><span class="lz-d">Gắn vào đúng commit đã có ảnh.</span></div>
<div class="lz-step"><span class="lz-k">Pipeline tag</span><span class="lz-t">Không dựng lại</span><span class="lz-d">pull :SHA → gắn thêm tên :v0.1.0 → chỉ đẩy tên đó. Cùng một digest.</span></div>
</div>
<div class="callout warn"><p><strong>Điều kiện:</strong> commit được gắn tag phải <em>đã có ảnh từ pipeline <code>main</code></em>. Chờ <code>build-image</code> trên <code>main</code> xanh rồi mới <code>git tag</code>. Nếu không (gắn tag ở nhánh khác, commit nằm giữa một lần push nhiều commit nên không có pipeline riêng, pipeline <code>main</code> đỏ hoặc chưa xong, tag SHA đã bị dọn) thì <code>docker pull</code> lỗi và job đỏ. Đó là chủ ý: không phát hành thứ chưa qua bật thử.</p></div>
<p>Còn một đường vẫn đè được tag SHA: bấm chạy lại <code>build-image</code> trên <code>main</code> (hoặc một pipeline theo lịch trên cùng commit) sẽ build lại và đẩy lại. Tệp này không chặn việc đó, nên "một ảnh mỗi commit" chỉ đúng khi mỗi commit được build một lần. Muốn registry tự từ chối, cần immutable tag (mục 8).</p><p>Nhìn theo tầng, từ máy ngoài vào trong:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy chạy runner</span><span class="lz-v">Ở GitLab.com là một máy ảo mới cho mỗi job.</span></div>
<div class="lz-layer"><span class="lz-k">Container job (docker:…-cli)</span><span class="lz-v">Chạy script của bạn; gõ docker build nhưng không tự dựng.</span></div>
<div class="lz-layer"><span class="lz-k">Container service (docker:…-dind, privileged)</span><span class="lz-v">Daemon thật; nhận lệnh qua TLS dưới tên máy "docker".</span></div>
<div class="lz-layer"><span class="lz-k">Bên trong daemon đó</span><span class="lz-v">Ảnh vừa dựng và container thử; mất sạch khi job xong.</span></div>
</div>
<p>Nếu tự host runner, trang Docker-in-Docker yêu cầu cấu hình như sau. Đoạn này <strong>không dành cho runner trên laptop của bạn ở lab 0.1</strong>:</p>
<pre><code class="language-text">[[runners]]
  executor = "docker"
  [runners.docker]
    image = "docker:29.10.1-cli"
    privileged = true
    volumes = ["/certs/client", "/cache"]</code></pre>
<div class="callout danger"><p><strong>privileged không phải một công tắc vô hại.</strong> Tài liệu GitLab viết rằng nó vô hiệu hoá các cơ chế an toàn của container và có thể dẫn tới thoát khỏi container ra máy chủ. Ai sửa được <code>.gitlab-ci.yml</code> trên một runner như vậy coi như chạm được vào máy đó. Chỉ bật trên máy dành riêng, tốt nhất dùng một lần rồi bỏ.</p></div>

<h3>5. Bật thử ảnh TRƯỚC khi đẩy</h3>
<p>Job xanh sau <code>docker build</code> chỉ nói Dockerfile chạy hết. Tệp <code>thu-anh.sh</code> bật một container từ ảnh vừa dựng, gọi <code>/health</code> từ bên trong, thử tối đa mười lần. Chép nó vào <code>labflow/ci/thu-anh.sh</code>.</p>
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
<p>Script viết cho <code>sh</code> chứ không phải <code>bash</code>, và job gọi nó bằng <code>sh ci/thu-anh.sh</code>: ảnh công cụ nhỏ như <code>docker:…-cli</code> không bảo đảm có bash. Gọi từ <em>bên trong</em> container (<code>docker exec</code>) vì với dind, cổng mở ra nằm ở máy "docker" chứ không phải <code>localhost</code> của job.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner và không được dùng Docker) — trên máy bạn, cần thấy:</strong> trong log job <code>build-image</code> lần lượt có đăng nhập thành công, các bước build theo Dockerfile, dòng <code>ANH OK</code>, rồi các lần đẩy. Trang Container Registry của project có tag là SHA đầy đủ 40 ký tự và tag <code>main</code>. <strong>Đạt khi:</strong> đúng hai tag đó xuất hiện sau một lần push lên <code>main</code>. Phần đã chạy thật ở đây: hai script qua <code>shellcheck</code> (mục 8) và tệp YAML đọc được bằng js-yaml (mục 9).</p></div>

<h3>6. Cách 2 — không dùng daemon dind: BuildKit rootless, Buildah, và chuyện của Kaniko</h3>
<div class="callout warn"><p><strong>Hai tệp dưới đây là ví dụ rút gọn, đừng dán nguyên vào cạnh tệp của mục 4.</strong> Khi ghép: (1) dùng nó <em>thay cho</em> job <code>build-image</code>, không chạy song song; (2) đặt <code>tags</code> của runner đích trong job, nếu không job nhận <code>default: tags: [jgc-lab]</code> và chạy trên runner laptop của bạn; (3) thêm <code>rules</code>, ví dụ chỉ <code>if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code> (tag phát hành không được build lại, như mục 4); (4) hai tệp đẩy thẳng tag SHA mà <em>không bật thử</em>, trái với mục 5: hãy đẩy vào tag tạm, thử ảnh đó (ví dụ một job sau lấy nó làm <code>image</code>, bật app và gọi <code>/health</code>), đạt mới gắn tag dùng thật. Bước thử và gắn tag này bài không viết sẵn.</p></div>
<p><strong>BuildKit</strong> là bộ máy dựng ảnh nằm sau <code>docker build</code> hiện đại. Bản <em>rootless</em> (không chạy bằng quyền root) dùng được thẳng trong job, không cần daemon riêng. Tệp <code>buildkit.gitlab-ci.yml</code>, theo ví dụ trong tài liệu GitLab:</p>
<pre><code class="language-yaml">build-rootless:
  stage: build
  image:
    name: moby/buildkit:v0.35.1-rootless
    entrypoint: [""]
  variables:
    BUILDKITD_FLAGS: --oci-worker-no-process-sandbox
  before_script:
    - mkdir -p ~/.docker
    - printf '{"auths":{"%s":{"username":"%s","password":"%s"}}}' "$CI_REGISTRY" "$CI_REGISTRY_USER" "$CI_REGISTRY_PASSWORD" &gt; ~/.docker/config.json
  script:
    - buildctl-daemonless.sh build --frontend dockerfile.v0 --local context=. --local dockerfile=. --output type=image,name=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA,push=true</code></pre>
<p><code>entrypoint: [""]</code> tắt lệnh khởi động mặc định của ảnh để runner chạy được script; tài liệu ghi thiếu nó thì job treo. BuildKit đọc mật khẩu registry từ <code>~/.docker/config.json</code>, nên <code>before_script</code> tự viết tệp đó. Cờ <code>--oci-worker-no-process-sandbox</code> là bắt buộc trong ví dụ này, nhưng tài liệu của chính BuildKit cảnh báo nó làm yếu phần cô lập tiến trình bên trong container dựng. "Không privileged" tốt hơn nhiều, nhưng không có nghĩa là hết rủi ro.</p>
<p><strong>Buildah</strong> là công cụ dựng ảnh không cần daemon, cùng họ với Podman. "Không daemon" và "rootless" là hai chuyện khác nhau: <strong>job dưới đây là Buildah không daemon, KHÔNG phải rootless</strong>, vì ảnh <code>quay.io/buildah/stable</code> mặc định chạy bằng root trong container. Trên executor <code>docker</code> mặc định nó có thể cần cấu hình thêm hoặc quyền cao hơn; phải thử trên runner của bạn. Tệp <code>buildah.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">build-buildah:
  stage: build
  image: quay.io/buildah/stable:v1.46.1
  variables:
    STORAGE_DRIVER: vfs
    BUILDAH_FORMAT: docker
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | buildah login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
  script:
    - buildah build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA" .
    - buildah push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"</code></pre>
<ul>
<li><code>STORAGE_DRIVER: vfs</code>: kiểu lưu các lớp ảnh không cần overlay hay quyền mount đặc biệt. Đổi lại nó chậm và tốn đĩa, vì mỗi lớp là một bản chép đầy đủ.</li>
<li><code>BUILDAH_FORMAT: docker</code>: xuất ảnh theo định dạng manifest của Docker thay vì định dạng OCI (chuẩn mở) mà Buildah dùng mặc định.</li>
</ul>
<p><strong>Kaniko</strong> từng là lời giải quen thuộc nhất và bạn sẽ còn gặp nó trong nhiều dự án cũ. Kho <code>GoogleContainerTools/kaniko</code> đã được chủ sở hữu <strong>lưu trữ (archived, chỉ đọc) ngày 03/06/2025</strong>, README ghi không còn phát triển hay bảo trì. Có một bản nhánh cộng đồng <code>osscontainertools/kaniko</code>; trang tài liệu GitLab ghi rõ GitLab không hỗ trợ hay bảo chứng bản đó. Pipeline mới: đừng chọn Kaniko bản gốc. Pipeline cũ đang dùng: ghi vào việc cần chuyển đổi.</p>
<table>
<thead><tr><th>Hoàn cảnh</th><th>Chọn gì</th></tr></thead>
<tbody>
<tr><td>GitLab.com, runner do GitLab cung cấp</td><td>dind là đường ngắn nhất: máy ảo dùng một lần cho mỗi job</td></tr>
<tr><td>Runner tự host, đội bảo mật cấm privileged</td><td>BuildKit rootless, hoặc Buildah cấu hình rootless (tệp ở trên chưa phải); thử trước trên đúng runner đó</td></tr>
<tr><td>Dự án khách còn Kaniko</td><td>Giữ chạy, mở ticket chuyển đổi, không tự thay giữa đợt phát hành</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, BuildKit hay Buildah) — trên máy bạn, cần thấy:</strong> job BuildKit dựng và đẩy được ảnh mà không bật privileged trên runner của bạn. Trên runner tự host, nếu gặp lỗi <code>operation not permitted</code> thì đó là hàng rào seccomp (bộ lọc lời gọi hệ thống) chặn; tài liệu GitLab bảo dùng hồ sơ seccomp riêng hoặc chuyển sang Buildah rootless (tệp <code>buildah.gitlab-ci.yml</code> ở trên <em>chưa phải</em> bản đó), và <em>đừng</em> đặt <code>seccomp:unconfined</code>. <strong>Đạt khi:</strong> registry có tag SHA do job rootless đẩy lên.</p></div>

<h3>7. CI_REGISTRY và mật khẩu của job</h3>
<p>Bạn không phải tạo mật khẩu nào để job đẩy ảnh vào chính project của nó. GitLab bơm sẵn các biến:</p>
<table>
<thead><tr><th>Biến</th><th>Chứa gì (theo tài liệu)</th></tr></thead>
<tbody>
<tr><td><code>CI_REGISTRY</code></td><td>Địa chỉ máy chủ registry; chỉ có khi instance bật registry</td></tr>
<tr><td><code>CI_REGISTRY_IMAGE</code></td><td>Địa chỉ gốc ảnh của project</td></tr>
<tr><td><code>CI_REGISTRY_USER</code></td><td>Tên đăng nhập để đẩy ảnh của project</td></tr>
<tr><td><code>CI_REGISTRY_PASSWORD</code></td><td>Cùng giá trị với <code>CI_JOB_TOKEN</code>, chỉ sống khi job đang chạy</td></tr>
<tr><td><code>CI_COMMIT_SHA</code> / <code>CI_COMMIT_SHORT_SHA</code></td><td>Mã commit đầy đủ / tám ký tự đầu</td></tr>
<tr><td><code>CI_COMMIT_REF_SLUG</code></td><td>Tên nhánh/tag đã làm sạch: chữ thường, tối đa 63 byte, ký tự ngoài <code>0-9a-z</code> thành <code>-</code></td></tr>
</tbody>
</table>
<p>Luôn đưa mật khẩu qua <code>--password-stdin</code> (đọc từ đầu vào chuẩn). Viết <code>-p mật_khẩu</code> thì nó nằm trên dòng lệnh, nơi danh sách tiến trình và lịch sử có thể nhìn thấy.</p>
<p>Quyền của job token đi theo người đã kích hoạt pipeline, và theo tài liệu, nó đọc và ghi được registry của chính project đang chạy job (chuyện chạm sang project khác do allowlist, tức danh sách cho phép, của project đích quyết định; mặc định đóng). Hệ quả quan trọng nhất: <strong>VPS không thể dùng job token để kéo ảnh về sau</strong>. Chương trình <code>01-kho-gia.mjs</code> dựng một registry giả trên cổng 20400 để bạn nhìn thấy điều đó. Nó đơn giản hoá nhiều: registry thật có cơ chế cấp token và chia ảnh thành nhiều lớp.</p>
<pre><code class="language-javascript">// MÔ PHỎNG một registry: chỉ giữ quy tắc "tag trỏ tới digest" và "token nào được làm gì".
import http from 'node:http';
import { createHash } from 'node:crypto';

const PORT = 20400;
const token = {
  'job-41': { loai: 'job', dangChay: true, quyen: ['pull', 'push'] },
  'job-42': { loai: 'job', dangChay: true, quyen: ['pull', 'push'] },
  'deploy-vps': { loai: 'deploy', dangChay: true, quyen: ['pull'] },
};
const manifest = new Map(); // digest -&gt; nội dung
const tag = new Map(); // tên tag -&gt; digest

const server = http.createServer((req, res) =&gt; {
  const tra = (ma, digest = '') =&gt; {
    res.writeHead(ma, { 'docker-content-digest': digest });
    res.end();
  };
  const t = token[(req.headers.authorization ?? '').replace('Bearer ', '')];
  if (!t || !t.dangChay) return tra(401);
  if (!t.quyen.includes(req.method === 'PUT' ? 'push' : 'pull')) return tra(403);
  const ref = req.url.split('/manifests/')[1];
  if (req.method === 'PUT') {
    let than = '';
    req.on('data', (c) =&gt; (than += c));
    req.on('end', () =&gt; {
      const digest = 'sha256:' + createHash('sha256').update(than).digest('hex');
      manifest.set(digest, than);
      tag.set(ref, digest);
      tra(201, digest);
    });
    return;
  }
  const digest = ref.startsWith('sha256:') ? ref : tag.get(ref);
  return manifest.has(digest) ? tra(200, digest) : tra(404);
});

async function goi(ai, method, ref, than) {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}/v2/labflow/manifests/&#36;{ref}&#96;, {
    method, body: than, headers: { authorization: &#96;Bearer &#36;{ai}&#96; },
  });
  const d = r.headers.get('docker-content-digest') ?? '';
  const ten = ref.startsWith('sha256:') ? ref.slice(0, 19) : ref;
  console.log(&#96;&#36;{ai.padEnd(10)} &#36;{method.padEnd(3)} &#36;{ten.padEnd(19)} -&gt; &#36;{r.status} &#36;{d.slice(0, 19)}&#96;);
  return d;
}

console.log('MÔ PHỎNG (không phải GitLab Container Registry thật) — quyền token theo docs.gitlab.com');
await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
try {
  console.log('--- pipeline 1 (commit 9f2c1ab0)');
  const d1 = await goi('job-41', 'PUT', '9f2c1ab0', 'anh cua commit 9f2c1ab0');
  await goi('job-41', 'PUT', 'main', 'anh cua commit 9f2c1ab0');
  token['job-41'].dangChay = false; // job xong
  console.log('--- pipeline 2 (commit 4be07d15)');
  await goi('job-42', 'PUT', '4be07d15', 'anh cua commit 4be07d15');
  await goi('job-42', 'PUT', 'main', 'anh cua commit 4be07d15');
  console.log('--- sau đó, VPS và job cũ cùng gọi lại');
  await goi('job-41', 'GET', '9f2c1ab0');
  await goi('deploy-vps', 'GET', '9f2c1ab0');
  await goi('deploy-vps', 'GET', 'main');
  await goi('deploy-vps', 'PUT', 'main', 'thu day de');
  console.log('--- ai có quyền push vẫn ghi đè được tag đặt theo SHA');
  await goi('job-42', 'PUT', '9f2c1ab0', 'anh LA bi day de');
  await goi('deploy-vps', 'GET', '9f2c1ab0');
  await goi('deploy-vps', 'GET', d1);
} finally {
  server.close();
}</code></pre>
<p><code>node 01-kho-gia.mjs</code> — output chạy thật trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab Container Registry thật) — quyền token theo docs.gitlab.com
--- pipeline 1 (commit 9f2c1ab0)
job-41     PUT 9f2c1ab0            -&gt; 201 sha256:fa08983b1c77
job-41     PUT main                -&gt; 201 sha256:fa08983b1c77
--- pipeline 2 (commit 4be07d15)
job-42     PUT 4be07d15            -&gt; 201 sha256:4396ccaf1e87
job-42     PUT main                -&gt; 201 sha256:4396ccaf1e87
--- sau đó, VPS và job cũ cùng gọi lại
job-41     GET 9f2c1ab0            -&gt; 401 
deploy-vps GET 9f2c1ab0            -&gt; 200 sha256:fa08983b1c77
deploy-vps GET main                -&gt; 200 sha256:4396ccaf1e87
deploy-vps PUT main                -&gt; 403 
--- ai có quyền push vẫn ghi đè được tag đặt theo SHA
job-42     PUT 9f2c1ab0            -&gt; 201 sha256:97c30fd5d34c
deploy-vps GET 9f2c1ab0            -&gt; 200 sha256:97c30fd5d34c
deploy-vps GET sha256:fa08983b1c77 -&gt; 200 sha256:fa08983b1c77</div>
<p>Đọc ba đoạn. Một: sau khi job 41 xong, chính token của nó nhận <code>401</code>. Hai: token <code>deploy-vps</code> kéo được nhưng đẩy thì <code>403</code>. Ba: tag <code>main</code> đã đổi digest, còn khi có người đẩy đè, tag <code>9f2c1ab0</code> cũng đổi; chỉ kéo theo digest cũ mới ra đúng ảnh ban đầu (chừng nào kho còn giữ manifest đó).</p>
<p>Cho VPS, tạo một <strong>deploy token</strong> (token của project, không gắn với cá nhân) ở Settings → Repository → Deploy tokens, chỉ tick <code>read_registry</code>. Trên máy chạy:</p>
<pre><code class="language-bash">read -rs DEPLOY_PASS          # dán token rồi Enter, không hiện ra màn hình
echo "$DEPLOY_PASS" | docker login registry.gitlab.com -u "USERNAME_CUA_DEPLOY_TOKEN" --password-stdin
unset DEPLOY_PASS
docker pull registry.gitlab.com/NHOM_CUA_BAN/labflow:SHA_DAY_DU</code></pre>
<p><code>-u</code> nhận <em>username</em> của deploy token, không phải tên (Name) bạn đặt cho token. Username mặc định có dạng <code>gitlab+deploy-token-N</code> (N là một số), hoặc là chuỗi bạn tự điền ở ô Username lúc tạo; GitLab hiện nó cùng với token.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có VPS thật và không được dùng Docker) — trên máy bạn, cần thấy:</strong> đăng nhập thành công, kéo được ảnh; thử <code>docker push</code> bằng cùng đăng nhập thì bị từ chối. <strong>Đạt khi:</strong> kéo được mà đẩy không được. Lưu ý <code>docker login</code> thường lưu thông tin vào <code>~/.docker/config.json</code> ở dạng chỉ mã hoá base64: ai đọc được tệp đó là lấy được token, nên token chỉ-đọc là đúng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "em dán CI_JOB_TOKEN vào .env của VPS cho tiện".</strong> Đăng nhập được lúc job còn chạy, đến đêm container cần kéo lại thì <code>unauthorized</code>. Mật khẩu của job sinh ra để chết cùng job. Máy chạy dùng deploy token chỉ-đọc, có ghi ngày hết hạn và người chịu trách nhiệm.</p></div>

<h3>8. Tag theo commit SHA, và những tag được phép dời</h3>
<p>Câu hỏi lúc 2 giờ sáng luôn là "production đang chạy mã nào?". Tag bằng <code>CI_COMMIT_SHA</code> trả lời ngay: mỗi commit một tên riêng. Tag <code>main</code> hay <code>latest</code> thì hôm nay trỏ một ảnh, mai trỏ ảnh khác. Tài liệu GitLab cũng khuyên đừng build thẳng vào <code>latest</code> vì nhiều job có thể chạy cùng lúc.</p>
<table>
<thead><tr><th>Tag</th><th>Dời được?</th><th>Dùng để</th></tr></thead>
<tbody>
<tr><td>SHA đầy đủ</td><td>Theo quy ước thì không</td><td>Deploy, quay lui, truy vết</td></tr>
<tr><td><code>v1.2.0</code> (từ Git tag)</td><td>Theo quy ước thì không</td><td>Phát hành cho người đọc</td></tr>
<tr><td><code>main</code></td><td>Có, mỗi lần push</td><td>Bản mới nhất để thử; làm nguồn cache</td></tr>
</tbody>
</table>
<p>Tag ảnh không được chứa dấu <code>/</code>. Nếu muốn tag theo tên nhánh thì dùng <code>CI_COMMIT_REF_SLUG</code>, đừng dùng <code>CI_COMMIT_REF_NAME</code>. Tệp <code>tag-anh.sh</code> gom luật đặt tag vào một chỗ; chép vào <code>labflow/ci/tag-anh.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# In ra các tên ảnh cần đẩy, mỗi dòng một tên.
set -eu
: "&#36;{CI_REGISTRY_IMAGE:?thieu CI_REGISTRY_IMAGE}"
: "&#36;{CI_COMMIT_SHA:?thieu CI_COMMIT_SHA}"
if [ -n "&#36;{CI_COMMIT_TAG:-}" ]; then
  # pipeline của Git tag: chỉ đẩy tag phát hành, không đẩy lại tag SHA
  case "$CI_COMMIT_TAG" in
    *[!A-Za-z0-9._-]* | .* | -*)
      echo "tag Git khong dung lam tag anh duoc: $CI_COMMIT_TAG" &gt;&amp;2
      exit 1
      ;;
  esac
  echo "$CI_REGISTRY_IMAGE:$CI_COMMIT_TAG"
  exit 0
fi
echo "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
if [ "&#36;{CI_COMMIT_BRANCH:-}" = "&#36;{CI_DEFAULT_BRANCH:-main}" ]; then
  echo "$CI_REGISTRY_IMAGE:main"
fi</code></pre>
<p>Vì nó là script bình thường, ta chạy được nó trên máy mình, không cần CI. <code>02-tag.mjs</code> gọi nó với năm bộ biến rồi soát bằng shellcheck:</p>
<pre><code class="language-javascript">// Chạy THẬT tag-anh.sh bằng sh với từng bộ biến, rồi soát hai script bằng shellcheck.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const day = fileURLToPath(new URL('.', import.meta.url));
const chung = {
  PATH: process.env.PATH,
  CI_REGISTRY_IMAGE: 'registry.gitlab.com/cuong-demo/labflow',
  CI_COMMIT_SHA: '9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d',
  CI_DEFAULT_BRANCH: 'main',
};
const ca = [
  ['push lên main', { CI_COMMIT_BRANCH: 'main' }],
  ['push nhánh feature', { CI_COMMIT_BRANCH: 'feature/dat-phong' }],
  ['gắn tag Git v1.2.0', { CI_COMMIT_TAG: 'v1.2.0' }],
  ['gắn tag Git release/1.2', { CI_COMMIT_TAG: 'release/1.2' }],
  ['quên biến SHA', { CI_COMMIT_SHA: '' }],
];
for (const [ten, them] of ca) {
  const r = spawnSync('sh', ['tag-anh.sh'], { cwd: day, env: { ...chung, ...them }, encoding: 'utf8' });
  console.log(&#96;--- &#36;{ten} (mã thoát &#36;{r.status})&#96;);
  process.stdout.write(r.stdout);
  if (r.status !== 0) console.log(r.stderr.trim().replace(/^tag-anh&#92;.sh: (line )?&#92;d+: /, ''));
}
const sc = spawnSync('shellcheck', ['tag-anh.sh', 'thu-anh.sh'], { cwd: day, encoding: 'utf8' });
console.log(&#96;--- shellcheck tag-anh.sh thu-anh.sh: mã thoát &#36;{sc.status}&#96;);
process.stdout.write(sc.stdout ?? '');</code></pre>
<p><code>node 02-tag.mjs</code> — chạy thật:</p>
<div class="out">--- push lên main (mã thoát 0)
registry.gitlab.com/cuong-demo/labflow:9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d
registry.gitlab.com/cuong-demo/labflow:main
--- push nhánh feature (mã thoát 0)
registry.gitlab.com/cuong-demo/labflow:9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d
--- gắn tag Git v1.2.0 (mã thoát 0)
registry.gitlab.com/cuong-demo/labflow:v1.2.0
--- gắn tag Git release/1.2 (mã thoát 1)
tag Git khong dung lam tag anh duoc: release/1.2
--- quên biến SHA (mã thoát 1)
CI_COMMIT_SHA: thieu CI_COMMIT_SHA
--- shellcheck tag-anh.sh thu-anh.sh: mã thoát 0</div>
<p>Chú ý hai ca có Git tag: script chỉ in tên theo tag, không in dòng SHA, nên pipeline tag không đẩy lại <code>:SHA</code>. Ca <code>release/1.2</code> thoát mã 1 và không in tên nào; lệnh thoát khác 0 làm job dừng trước vòng đẩy. Ca "quên biến" cho thấy cú pháp <code>:?</code> dừng sớm thay vì đẩy một cái tên cụt (câu báo lỗi của <code>sh</code> trên Linux có thể khác chút).</p>
<p><strong>"Không dời" mới là quy ước. Ba cách giữ chắc hơn, không ngang nhau:</strong></p>
<table>
<thead><tr><th>Cách</th><th>Chặn được gì</th><th>Giới hạn</th></tr></thead>
<tbody>
<tr><td>Protected tag (tag được bảo vệ)</td><td>Người có vai trò thấp hơn mức quy định không đè, không xoá được</td><td>Chỉ lọc theo <em>vai trò</em>. Job token mang quyền của người kích hoạt pipeline: nếu người đó đủ vai trò (vd Maintainer), mã độc trong job vẫn đè được</td></tr>
<tr><td>Immutable tag (tag bất biến, gói Ultimate)</td><td>Không ai ghi đè được, ở mọi vai trò</td><td>Cần gói trả phí; chỉ áp cho tag khớp luật. Đừng áp cho tag phải dời như <code>main</code></td></tr>
<tr><td>Deploy theo digest đã ghi lại</td><td>Tag có bị trỏ sang ảnh khác cũng không ảnh hưởng bản được deploy</td><td>Không ngăn việc đè tag; manifest phải còn trong kho; không cứu được nếu ảnh đã bị cài độc ngay lúc build</td></tr>
</tbody>
</table>
<p>Lấy digest ở đâu? Ngay sau <code>docker push</code>, Docker biết ảnh nằm ở registry dưới digest nào. Đó là hai dòng cuối của job ở mục 4:</p>
<pre><code class="language-bash">docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE"
# in ra dạng:  registry.gitlab.com/NHOM_CUA_BAN/labflow@sha256:…</code></pre>
<p>Job ghi chuỗi đó vào <code>build.env</code> và khai <code>artifacts: reports: dotenv</code>, nên job ở stage sau nhận được biến <code>IMAGE_DIGEST</code> và deploy bằng <code>docker pull "$IMAGE_DIGEST"</code> (VPS vẫn đăng nhập bằng deploy token). Phần lấy và chuyển digest này <strong>không chạy trong bài</strong>.</p>
<div class="note-ct"><p>cuongthai.com từng gặp đúng bài học "chốt mã commit": ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt SHA ngay lúc bắt đầu. Trong GitLab, <code>CI_COMMIT_SHA</code> đã được chốt cho cả pipeline: hãy dùng nó ở mọi job thay vì hỏi lại "mã mới nhất là gì".</p></div>

<h3>9. Soát tệp CI trước khi push</h3>
<p><code>03-soi-yaml.mjs</code> đọc ba tệp của bài và một tệp cố tình viết sai, rồi soát bốn luật: ảnh phải ghim, CLI và dind cùng bản, không đưa mật khẩu qua <code>-p</code>, phải có tag theo SHA. Đây là tệp xấu <code>xau.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">build-image:
  image: docker:latest
  services:
    - docker:29.10.1-dind
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:latest" .
    - docker push "$CI_REGISTRY_IMAGE:latest"</code></pre>
<pre><code class="language-javascript">// Đọc từng tệp bằng js-yaml rồi soát 4 luật của bài. Đây KHÔNG phải CI Lint của GitLab.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const dat = ['labflow', 'buildkit', 'buildah', 'xau'].map((x) =&gt; &#96;&#36;{x}.gitlab-ci.yml&#96;);
const chuGiu = ['stages', 'default', 'variables', 'workflow', 'include'];

for (const tep of dat) {
  const doc = yaml.load(readFileSync(new URL(tep, import.meta.url), 'utf8'));
  console.log(&#96;== &#36;{tep} — khoá cấp cao: &#36;{Object.keys(doc).join(', ')}&#96;);
  for (const [ten, job] of Object.entries(doc)) {
    if (chuGiu.includes(ten)) continue;
    const lenh = [...(job.before_script ?? []), ...(job.script ?? [])].join('&#92;n');
    if (!/docker|buildah|buildctl/.test(lenh)) continue;
    const anh = [job.image?.name ?? job.image, ...(job.services ?? [])].filter(Boolean);
    const loi = [];
    for (const a of anh) if (!a.includes(':') || a.endsWith(':latest')) loi.push(&#96;ảnh không ghim: &#36;{a}&#96;);
    const cli = anh.find((a) =&gt; /^docker:.*-cli$/.test(a))?.slice(7, -4);
    const dind = anh.find((a) =&gt; /^docker:.*-dind$/.test(a))?.slice(7, -5);
    if (dind &amp;&amp; cli !== dind) loi.push('CLI và dind không cùng phiên bản');
    if (/ login .* -p /.test(lenh)) loi.push('mật khẩu nằm trên dòng lệnh (-p)');
    if (!lenh.includes('CI_COMMIT_SHA')) loi.push('không có tag theo CI_COMMIT_SHA');
    console.log(&#96;   &#36;{ten}: &#36;{loi.length ? loi.length + ' lỗi' : 'đạt cả 4 luật'}&#96;);
    for (const l of loi) console.log(&#96;     - &#36;{l}&#96;);
  }
}</code></pre>
<p>Chạy thật (<code>node 03-soi-yaml.mjs</code>):</p>
<div class="out">== labflow.gitlab-ci.yml — khoá cấp cao: stages, default, test, smoke, build-image
   build-image: đạt cả 4 luật
== buildkit.gitlab-ci.yml — khoá cấp cao: build-rootless
   build-rootless: đạt cả 4 luật
== buildah.gitlab-ci.yml — khoá cấp cao: build-buildah
   build-buildah: đạt cả 4 luật
== xau.gitlab-ci.yml — khoá cấp cao: build-image
   build-image: 4 lỗi
     - ảnh không ghim: docker:latest
     - CLI và dind không cùng phiên bản
     - mật khẩu nằm trên dòng lệnh (-p)
     - không có tag theo CI_COMMIT_SHA</div>
<p>"Đạt cả 4 luật" chỉ nghĩa là qua bốn luật đó, <strong>không</strong> phải pipeline chắc chắn chạy. Cú pháp CI đầy đủ phải kiểm bằng CI Lint của GitLab (đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>).</p>

<h3>10. Vì sao build trong CI chậm hơn máy bạn</h3>
<p>Máy bạn giữ lại các layer (lớp) đã dựng, nên lần sau chỉ dựng lớp thay đổi. Với dind, mỗi job là một daemon rỗng: không có lớp cũ nào. Cách chữa là cất cache vào chính registry. Theo trang docker layer caching, ta dùng <code>docker buildx</code> với <code>--cache-to</code>/<code>--cache-from</code>. Vì <code>--push</code> đẩy ngay khi dựng xong, ảnh phải vào một <em>tag tạm</em> <code>:SHA-thu</code> trước, thử đạt rồi mới mang tên thật:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dựng và đẩy :SHA-thu</span><span class="lz-d">Dùng cache trong registry.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Kéo về, bật thử</span><span class="lz-d">Hỏng thì job dừng; chưa có tag :SHA hay :main nào mới.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Gắn tên thật</span><span class="lz-d">docker tag rồi push :SHA và :main.</span></div>
</div>
<p>Thay <em>cả khối</em> <code>script:</code> của job <code>build-image</code> bằng đoạn dưới; <code>before_script</code>, <code>rules</code>, <code>artifacts</code> giữ nguyên:</p>
<pre><code class="language-yaml">  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker context create my-builder
        docker buildx create my-builder --driver docker-container --use
        docker buildx build --push --provenance=false -t "$IMAGE-thu" &#92;
          --cache-to type=registry,ref=$CI_REGISTRY_IMAGE/cache-image,mode=max &#92;
          --cache-from type=registry,ref=$CI_REGISTRY_IMAGE/cache-image .
        docker pull "$IMAGE-thu"
        sh ci/thu-anh.sh "$IMAGE-thu"
        docker tag "$IMAGE-thu" "$IMAGE"
      fi
    - sh ci/tag-anh.sh &gt; tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" &amp;&amp; docker push "$t" || exit 1; done &lt; tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" &gt; build.env</code></pre>
<p>Dấu <code>&#92;</code> ở cuối dòng nối ba dòng thành một lệnh. <code>--provenance=false</code> tắt bản chứng thực nguồn gốc mà buildx có thể đính kèm, để ảnh chỉ có một manifest và digest không đổi khi đẩy lại dưới tên thật. Pipeline của tag vẫn không build. Các tag <code>-thu</code> sẽ tích lại, nên đưa chúng vào luật dọn (mục 11). Đoạn này không chạy trong bài (cần Docker). Cache của job (<code>cache:</code>) là chuyện khác, đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>.</p>

<h3>11. Dọn ảnh cũ mà không xoá nhầm bản đang chạy</h3>
<p>Mỗi lần push lên <code>main</code> là thêm một ảnh. Kho phình mãi, tốn hạn mức lưu trữ và làm danh sách tag không đọc nổi. GitLab có <strong>cleanup policy</strong>: luật chạy định kỳ để xoá tag. Thứ tự xét theo tài liệu:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1–2</span><span class="lz-t">Lấy mọi tag, bỏ latest</span><span class="lz-d">Tag tên latest luôn được giữ.</span></div>
<div class="lz-step"><span class="lz-k">3–4</span><span class="lz-t">Lọc theo tên</span><span class="lz-d">Chỉ xét tag khớp name_regex; bỏ ra tag khớp name_regex_keep.</span></div>
<div class="lz-step"><span class="lz-k">5–6</span><span class="lz-t">Bỏ tag không có manifest, xếp theo ngày tạo</span><span class="lz-d">Manifest là bản kê các lớp của ảnh.</span></div>
<div class="lz-step"><span class="lz-k">7–8</span><span class="lz-t">Chừa lại</span><span class="lz-d">Giữ keep_n tag mới nhất, và mọi tag mới hơn older_than.</span></div>
<div class="lz-step"><span class="lz-k">9–11</span><span class="lz-t">Bỏ tag được bảo vệ/bất biến rồi xoá</span><span class="lz-d">Phần còn lại mới bị xoá.</span></div>
</div>
<p>Hai mẫu regex được GitLab tự neo hai đầu: <code>v.+</code> nghĩa là <em>cả tên tag</em> bắt đầu bằng <code>v</code>. Tệp <code>policy.json</code> là phần thân gửi lên API:</p>
<pre><code class="language-json">{
  "container_expiration_policy_attributes": {
    "enabled": true,
    "cadence": "7d",
    "keep_n": 5,
    "older_than": "30d",
    "name_regex": ".*",
    "name_regex_keep": "(main|v.+)"
  }
}</code></pre>
<p>Tệp <code>tags.json</code> là một kho giả (tag rút còn 8 ký tự cho dễ đọc; pipeline ở trên đẩy SHA 40 ký tự). Cờ <code>dangChay</code> là ghi chú của riêng ta: GitLab <strong>không</strong> biết VPS đang chạy gì.</p>
<pre><code class="language-json">[
  { "name": "latest",   "created": "2026-03-01" },
  { "name": "v1.0.0",   "created": "2026-06-02" },
  { "name": "3c9d1e70", "created": "2026-09-14", "dangChay": true },
  { "name": "a41b77c2", "created": "2026-09-20" },
  { "name": "e05f9a13", "created": "2026-10-03" },
  { "name": "7d2b0c8e", "created": "2026-10-15" },
  { "name": "v1.1.0",   "created": "2026-10-16" },
  { "name": "b9e4f256", "created": "2026-11-18" },
  { "name": "51ac8d9f", "created": "2026-11-27" },
  { "name": "c7730ab4", "created": "2026-12-01" },
  { "name": "9f2c1ab0", "created": "2026-12-05" },
  { "name": "4be07d15", "created": "2026-12-08" },
  { "name": "main",     "created": "2026-12-08" }
]</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG cleanup policy theo đúng thứ tự trang reduce_container_registry_storage của GitLab.
import { readFileSync } from 'node:fs';

const doc = (t) =&gt; JSON.parse(readFileSync(new URL(t, import.meta.url), 'utf8'));
const goc = doc('policy.json').container_expiration_policy_attributes;
const tags = doc('tags.json');
const HOM_NAY = Date.parse('2026-12-09'); // cố định để ai chạy cũng ra như nhau

const khopTron = (mau, s) =&gt; new RegExp(&#96;^(?:&#36;{mau})$&#96;).test(s);

function chay(p) {
  let xet = tags.filter((t) =&gt; t.name !== 'latest'); // bước 2
  xet = xet.filter((t) =&gt; khopTron(p.name_regex, t.name)); // bước 3
  if (p.name_regex_keep) xet = xet.filter((t) =&gt; !khopTron(p.name_regex_keep, t.name)); // bước 4
  xet.sort((a, b) =&gt; b.created.localeCompare(a.created)); // bước 6
  xet = xet.slice(p.keep_n); // bước 7
  const ngay = Number.parseInt(p.older_than, 10);
  xet = xet.filter((t) =&gt; (HOM_NAY - Date.parse(t.created)) / 864e5 &gt; ngay); // bước 8
  return xet.filter((t) =&gt; !t.protected); // bước 9
}

function in_(ten, p) {
  const xoa = chay(p);
  console.log(&#96;--- &#36;{ten}&#96;);
  console.log(&#96;    giữ-theo-tên=&#36;{p.name_regex_keep || '(trống)'}  keep_n=&#36;{p.keep_n}  older_than=&#36;{p.older_than}&#96;);
  console.log(&#96;    XOÁ &#36;{xoa.length}/&#36;{tags.length}: &#36;{xoa.map((t) =&gt; t.name).join(' ') || '(không có)'}&#96;);
  const mat = xoa.find((t) =&gt; t.dangChay);
  console.log(&#96;    ảnh production đang chạy: &#36;{mat ? 'BỊ XOÁ TAG (' + mat.name + ')' : 'còn nguyên'}&#96;);
}

console.log('MÔ PHỎNG (không phải GitLab thật) — bỏ qua bước 5, 10 và giới hạn thời gian chạy');
in_('A. policy.json của bài', goc);
in_('B. quên ô giữ theo tên', { ...goc, name_regex_keep: '' });
in_('C. giữ thêm bản đang chạy', { ...goc, name_regex_keep: '(main|v.+|3c9d1e70)' });
in_('D. chỉ cho xoá tag dạng SHA 8 ký tự, giữ 10', { ...goc, name_regex: '[0-9a-f]{8}', keep_n: 10 });</code></pre>
<p>Chạy thật (<code>node 04-don-anh.mjs</code>):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — bỏ qua bước 5, 10 và giới hạn thời gian chạy
--- A. policy.json của bài
    giữ-theo-tên=(main|v.+)  keep_n=5  older_than=30d
    XOÁ 4/13: 7d2b0c8e e05f9a13 a41b77c2 3c9d1e70
    ảnh production đang chạy: BỊ XOÁ TAG (3c9d1e70)
--- B. quên ô giữ theo tên
    giữ-theo-tên=(trống)  keep_n=5  older_than=30d
    XOÁ 6/13: v1.1.0 7d2b0c8e e05f9a13 a41b77c2 3c9d1e70 v1.0.0
    ảnh production đang chạy: BỊ XOÁ TAG (3c9d1e70)
--- C. giữ thêm bản đang chạy
    giữ-theo-tên=(main|v.+|3c9d1e70)  keep_n=5  older_than=30d
    XOÁ 3/13: 7d2b0c8e e05f9a13 a41b77c2
    ảnh production đang chạy: còn nguyên
--- D. chỉ cho xoá tag dạng SHA 8 ký tự, giữ 10
    giữ-theo-tên=(main|v.+)  keep_n=10  older_than=30d
    XOÁ 0/13: (không có)
    ảnh production đang chạy: còn nguyên</div>
<p>Bốn bài học từ bốn dòng. A: luật trông hợp lý vẫn xoá tag của bản production, vì bản đó đã lâu không phát hành. B: quên ô "giữ theo tên" thì cả <code>v1.0.0</code>, <code>v1.1.0</code> cũng đi. C: thêm đúng tag đang chạy thì cứu được, nhưng phải nhớ sửa sau mỗi lần deploy, rất dễ quên. D: <code>keep_n</code> chỉ đếm trong số tag lọt qua bộ lọc tên; kho này có chín tag SHA nên giữ mười là không xoá gì.</p>
<p>Cách bền hơn: production chỉ chạy bản gắn tag phát hành <code>v…</code>, và luật luôn giữ <code>v.+</code>. GitLab còn có <strong>protected container tag</strong> (tag được bảo vệ: giới hạn vai trò được đẩy đè và xoá, nên người đủ vai trò và job của họ vẫn đè được; có ở cả gói Free) và <strong>immutable tag</strong> (tag bất biến: không ghi đè, không xoá; tài liệu ghi chỉ có ở gói Ultimate). Cả hai loại đều không bị cleanup policy xoá.</p>
<p>Đặt luật qua giao diện (Settings → Packages and registries) hoặc API. Lệnh API, dùng token cá nhân đủ quyền, đọc từ biến chứ không gõ vào lệnh:</p>
<pre><code class="language-bash">curl --request PUT --header "Content-Type: application/json" &#92;
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  --data-binary @policy.json &#92;
  "https://gitlab.com/api/v4/projects/PROJECT_ID"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không gọi dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> API trả thông tin project, trong đó chính sách dọn đã bật với đúng các giá trị trên. Hãy thử trên một project nháp trước. <strong>Đạt khi:</strong> sau lần chạy theo lịch, chỉ các tag bạn đã đoán trước bị mất.</p></div>
<p>Xoá tag chưa chắc trả lại dung lượng ngay: các lớp bên dưới còn đó cho tới khi được dọn rác (garbage collection). Trên GitLab tự cài, việc này thuộc người quản trị. Và nhớ: dọn registry <strong>không</strong> dọn đĩa của VPS hay máy runner; ảnh đã kéo về vẫn nằm đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>name_regex: .*</code> rồi để ô giữ theo tên trống.</strong> Sau vài tuần không phát hành, tag của bản đang chạy rơi ra khỏi nhóm "mới nhất" và bị xoá. Máy đang chạy vẫn sống, nên không ai biết, cho tới lúc cần kéo lại hoặc quay lui. Trước khi bật: liệt kê tag đang chạy, mô phỏng luật, đối chiếu.</p></div>

<h3>12. Góc kẻ xấu: ảnh và kho là chỗ đáng nhắm</h3>
<ul>
<li><strong>Bí mật nướng vào ảnh.</strong> Tài liệu Docker nói build argument và biến môi trường không dùng để đưa bí mật vào build, vì chúng còn lại trong ảnh cuối. Ai kéo được ảnh là đọc được. Dùng secret mount (<code>docker build --secret</code>) khi build cần mật khẩu.</li>
<li><strong>Đẩy ảnh giả.</strong> Trong lúc job chạy, mã độc trong một thư viện hay script tải từ mạng đọc được <code>CI_REGISTRY_PASSWORD</code> và đẩy đè tag. Sự cố Codecov (công bố 04/2021) là ví dụ thật của việc một script trong CI bị sửa để gửi biến môi trường ra ngoài. Phòng: đừng chạy script lạ trong job build; deploy theo digest đã ghi lại; dùng immutable tag nếu gói cho phép. Protected tag chỉ giúp khi người kích hoạt pipeline <em>không</em> đủ vai trò: Maintainer chạy pipeline thì mã độc trong job vẫn đè được.</li>
<li><strong>Chiếm máy runner.</strong> Runner privileged dùng chung cho nhiều dự án: một merge request độc có thể lan sang bí mật của dự án khác. Phòng: runner build riêng, dùng một lần (xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>).</li>
<li>Quét lỗ hổng trong ảnh là một stage nữa của pipeline; máy quét thuộc khoá <a href="/courses/devsecops">DevSecOps</a>.</li>
</ul>

<h3>13. Cùng một việc trên ba nền</h3>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>GitLab CI</th><th>Jenkins</th></tr></thead>
<tbody>
<tr><td>Mật khẩu đẩy ảnh</td><td><code>GITHUB_TOKEN</code> + <code>permissions: packages: write</code> (GHCR)</td><td>Biến <code>CI_REGISTRY_*</code> có sẵn</td><td>Tự lưu credential, lấy ra bằng <code>withCredentials</code> (bài 4.2)</td></tr>
<tr><td>Nơi chạy build</td><td>Runner <code>ubuntu</code> có sẵn Docker</td><td>dind, rootless, hoặc shell</td><td>Agent có Docker hoặc agent rootless (chương 3)</td></tr>
<tr><td>SHA của commit</td><td><code>github.sha</code></td><td><code>CI_COMMIT_SHA</code></td><td><code>GIT_COMMIT</code></td></tr>
</tbody>
</table>

<h3>14. Chạy thử từng bước trên GitLab của bạn</h3>
<ol>
<li>Chép <code>thu-anh.sh</code> và <code>tag-anh.sh</code> vào <code>labflow/ci/</code>, cập nhật <code>.gitlab-ci.yml</code>.</li>
<li>Ở Settings → CI/CD → Runners, bật lại runner dùng chung (bài 0.1 đã tắt). Job có tag <code>jgc-lab</code> vẫn chỉ vào máy bạn. GitLab.com có thể yêu cầu xác minh danh tính, và job trên runner của họ tính vào hạn mức compute minutes (phút tính toán).</li>
<li><code>git push</code>, mở job <code>build-image</code>, rồi mở Deploy → Container Registry.</li>
<li>Chờ <code>build-image</code> trên <code>main</code> xanh. Rồi, vẫn ở đúng commit đó, <code>git tag v0.1.0 &amp;&amp; git push origin v0.1.0</code> và xem pipeline của tag.</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> pipeline trên <code>main</code> có ba stage; log pipeline của tag có <code>docker pull</code>, không có bước build, và chỉ đẩy <code>v0.1.0</code>; tag này cùng digest với tag SHA; push một nhánh feature thì không có job <code>build-image</code>. <strong>Đạt khi:</strong> registry có ba loại tag: SHA, <code>main</code>, <code>v0.1.0</code>.</p></div>

<h3>cuongthai.com: có cần làm vậy không?</h3>
<p>Hiện cuongthai.com dựng ảnh ở máy nhà, đẩy lên registry (GHCR), VPS chỉ kéo về và tráo container. Lý do có thật: build trên VPS từng bị giết vì hết RAM. Với một người, một VPS, cách đó vẫn đủ, miễn là tag gắn với commit và có bước kiểm sau deploy. Chuyển việc dựng ảnh vào CI đáng làm khi có nhiều người cùng phát hành, khi cần ghi lại ai dựng ảnh nào, hoặc khi khách hàng yêu cầu ảnh chỉ được dựng bởi pipeline. Dự án cũng có job dọn đĩa VPS hằng tuần; đó là dọn <em>máy chạy</em>, còn cleanup policy của bài này dọn <em>kho</em>. Hai việc khác nhau.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chỉ pipeline được đẩy vào kho dùng cho production; người không đẩy tay từ laptop.</li>
<li>Job build nằm trong template chung (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>), ảnh công cụ ghim phiên bản, thay đổi qua review.</li>
<li>Cách build (dind hay rootless) do đội nền tảng và đội bảo mật chốt theo loại runner.</li>
<li>Chính sách giữ ảnh được viết ra: giữ bản phát hành bao lâu, ai được xoá, thử trên project nháp trước. Kho artifact lớn hơn (Nexus, Artifactory) ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">bài 10.5</a>.</li>
<li>Việc hay giao cho intern: "build ảnh đỏ vì không nối được daemon", "thêm tag theo SHA", "registry đầy, đề xuất luật dọn". Với việc cuối, hãy nộp bản liệt kê tag sẽ bị xoá để người có quyền duyệt; đừng tự bật.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Vì sao <code>docker build</code> chạy ở máy bạn mà lỗi trong GitLab CI?</strong><br>Trả lời mẫu: job chạy trong container không có daemon; cần dind (runner privileged), gắn socket, hoặc công cụ không cần daemon. Đào sâu: "vì sao gắn socket nguy hiểm?" (job điều khiển được daemon của máy chủ). Lỗi hay gặp: "cài thêm Docker vào image là xong" — cài CLI không tạo ra daemon.</p>
<p><strong>2. (Intern/fresher) Job đẩy ảnh đăng nhập bằng gì?</strong><br>Trả lời mẫu: <code>CI_REGISTRY_USER</code> và <code>CI_REGISTRY_PASSWORD</code> GitLab cấp theo job, qua <code>--password-stdin</code>. Đào sâu: "sao VPS không dùng được?" (mật khẩu hết hiệu lực khi job xong; dùng deploy token <code>read_registry</code>). Lỗi hay gặp: tạo personal access token quyền <code>api</code> rồi dán vào biến.</p>
<p><strong>3. (1–2 năm) Tag theo SHA đã đủ bất biến chưa?</strong><br>Trả lời mẫu: chưa; đó là quy ước, ai có quyền push vẫn đè được. Deploy theo digest đã ghi lại (lấy bằng <code>docker inspect</code> sau khi push) thì tag đổi không ảnh hưởng. Muốn cấm ghi đè với mọi vai trò thì chỉ immutable tag. Protected tag chỉ giới hạn theo vai trò: job của người đủ vai trò vẫn đè được. Đào sâu: "deploy theo digest bất tiện gì?" (khó đọc, phải chuyển digest giữa các job, và manifest phải còn trong kho). Lỗi hay gặp: nói registry tự chặn ghi đè.</p>
<p><strong>4. (3 năm trở lên) Thiết kế chuỗi build cho đội cấm privileged.</strong><br>Trả lời mẫu: BuildKit rootless hoặc Buildah cấu hình rootless trên runner riêng, kiểm seccomp, cache trong registry, ảnh công cụ ghim và quét, tag phát hành được bảo vệ, chính sách giữ ảnh. Đào sâu: "rootless có hết rủi ro không?" (không; còn bí mật trong job và các nới lỏng để rootless chạy được). Lỗi hay gặp: đề xuất Kaniko bản gốc mà không biết nó đã bị lưu trữ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-kho-gia.mjs</code>. Đổi quyền của <code>deploy-vps</code> thành <code>['pull', 'push']</code>, đoán dòng nào đổi, chạy lại.</li>
<li>Chạy <code>02-tag.mjs</code>. Thêm ca <code>['gắn tag Git -thu', { CI_COMMIT_TAG: '-thu' }]</code>, đoán mã thoát.</li>
<li>Sửa lần lượt bốn lỗi trong <code>xau.gitlab-ci.yml</code> cho tới khi <code>03-soi-yaml.mjs</code> in "đạt cả 4 luật".</li>
<li>Trong <code>policy.json</code> đổi <code>keep_n</code> thành 1, đoán danh sách bị xoá ở ca A, chạy <code>04-don-anh.mjs</code>, rồi đổi lại.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 dòng <code>deploy-vps PUT main</code> đổi từ 403 thành 201; bước 2 ca mới có mã thoát 1; bước 3 job ở <code>xau.gitlab-ci.yml</code> in "đạt cả 4 luật"; bước 4 ca A vẫn xoá đúng 4 tag (vì <code>older_than</code> còn chặn) và bạn giải thích được vì sao <code>v1.0.0</code> không bị xoá.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">container registry (kho ảnh container)</span><span class="v">Nơi lưu và phát ảnh; GitLab gắn một kho cho mỗi project.</span></div>
<div class="kv"><span class="k">Docker-in-Docker (Docker lồng trong Docker)</span><span class="v">Chạy một daemon riêng trong container cho job; cần privileged.</span></div>
<div class="kv"><span class="k">rootless build (dựng không dùng quyền root)</span><span class="v">Dựng ảnh không cần daemon đặc quyền.</span></div>
<div class="kv"><span class="k">job token (mật khẩu tạm của job)</span><span class="v">Chỉ hợp lệ khi job đang chạy.</span></div>
<div class="kv"><span class="k">deploy token (token triển khai)</span><span class="v">Token của project cho máy ngoài, chọn quyền hẹp.</span></div>
<div class="kv"><span class="k">digest (mã băm nội dung)</span><span class="v">Định danh đúng một nội dung ảnh.</span></div>
<div class="kv"><span class="k">cleanup policy (luật dọn tự động)</span><span class="v">Xoá tag theo tên, số lượng và tuổi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Job trong container không có Docker daemon; phải chọn dind, socket, shell hoặc công cụ rootless, mỗi cách một rủi ro.</li>
<li>dind cần privileged; ghim cùng phiên bản CLI và dind, giữ TLS bật.</li>
<li>Kaniko bản gốc đã bị lưu trữ từ 03/06/2025; pipeline mới không dùng được dind thì chọn BuildKit rootless hoặc Buildah, và phải thử trên runner thật (job Buildah trong bài không phải rootless).</li>
<li><code>CI_REGISTRY_PASSWORD</code> chết cùng job; máy chạy dùng deploy token chỉ-đọc.</li>
<li>Tag theo <code>CI_COMMIT_SHA</code> để truy vết; deploy theo digest để tag đổi không ảnh hưởng; chỉ immutable tag chặn ghi đè với mọi vai trò, protected tag thì không.</li>
<li>Cleanup policy không biết production đang chạy gì: mô phỏng và đối chiếu trước khi bật.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/using_docker_build/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">GitLab — Use Docker to build images</span><span class="lc-sub">So sánh shell, dind, gắn socket; có ví dụ Buildah.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/docker_in_docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab — Docker-in-Docker</span><span class="lc-sub">Cấu hình runner, TLS, cảnh báo về privileged.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/using_buildkit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">GitLab — Build with BuildKit</span><span class="lc-sub">Ví dụ rootless, cache, seccomp, chuyển từ Kaniko.</span></span>
</a>
<a class="link-card" href="https://github.com/GoogleContainerTools/kaniko" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kaniko — kho đã lưu trữ</span><span class="lc-sub">Xem thông báo lưu trữ trên chính kho mã.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/container_registry/authenticate_with_container_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Authenticate with the container registry</span><span class="lc-sub">Job token, deploy token, scope cần cho đẩy, kéo, xoá.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/container_registry/reduce_container_registry_storage/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">GitLab — Reduce container registry storage</span><span class="lc-sub">Thứ tự xét của cleanup policy, giá trị hợp lệ, API.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🤫</span>
  <span class="lc-body"><span class="lc-title">Docker — Build secrets</span><span class="lc-sub">Vì sao không đưa bí mật qua ARG/ENV, cú pháp secret mount.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Sự cố script trong CI bị sửa để lấy biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Environments, deployments and manual approval|||8.2 — Environment, deployment và duyệt tay",
      slug: "jgc-8-2-environments",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng environment của GitLab để ghi sổ deploy, bắt production chờ bấm tay, lùi bằng cách deploy lại commit trước và dựng review app tự tắt cho mỗi merge request.",
      content: `${SL('jgc-08-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · environments, deployments, manual approval</span>
<h2>A deployment is only safe when you know which environment runs which commit, who may press the button, and what to press to go back</h2>
<p class="lead">This lesson answers: how GitLab remembers deployments, how to make production wait for a person, how to go back, and how to give every merge request its own temporary copy that shuts itself down. Afterwards you can write the deploy part of LabFlow's <code>.gitlab-ci.yml</code> with three kinds of environment: review, staging, production.</p>
<p>First week of an internship: the customer asks "which version is on staging, does it have room booking yet?". If deploying is just a <code>script</code> line, you dig through logs. If the job declares <code>environment:</code>, one page tells you.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">9.3 — Rollback</a>: an environment is a named target; an approval gate is only worth what the approver reads; rollback works only if the old version still exists and the database schema is still compatible. This lesson does not repeat that; it teaches GitLab's way: <code>environment:</code>, manual jobs, protected environments, the rollback button and review apps.</p></div>

<p><strong>You need:</strong> the <code>labflow</code> project on GitLab.com and a runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; <code>rules</code> and merge request pipelines from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>; images tagged by commit from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>. A merge request (MR) is a request to merge a branch, like GitHub's pull request. Create the folder <code>jgc-lab/b82</code> (next to the <code>node_modules</code> that has <code>js-yaml</code>) and keep every file of this lesson in it. On Windows, work in WSL.</p>

<h3>1. Analogy: a hotel's room board</h3>
<p>An environment is a numbered <strong>room</strong>: staging, production. A deployment is a <strong>line in the front-desk book</strong>: when, who, which version went into which room. A manual job is a door someone has to swipe open. A protected environment is the list of cards that open that door. A review app is a <strong>temporary show room</strong>, built for visitors and then dismantled.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">MR</span><span class="lz-t">review/branch-name</span><span class="lz-d">One temporary copy per merge request; stops on merge or expiry.</span></div>
<div class="lz-step"><span class="lz-k">main</span><span class="lz-t">staging</span><span class="lz-d">Merging to main deploys automatically so the team and customer can check.</span></div>
<div class="lz-step"><span class="lz-k">button</span><span class="lz-t">production</span><span class="lz-d">The same commit, waiting for a person to press.</span></div>
<div class="lz-step"><span class="lz-k">when broken</span><span class="lz-t">go back</span><span class="lz-d">Redeploy the previous commit with the same deploy job.</span></div>
</div>

<h3>2. environment:name and url — two lines turn a job into a recorded deployment</h3>
<pre><code class="language-yaml">deploy-staging:
  script:
    - sh ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: https://staging.example.com</code></pre>
<p>(A cut-down excerpt of the full file in section 4; not run on its own.) <code>name</code> is the room's name: if it does not exist, GitLab creates it. <code>url</code> is the address people click to open the app. After the job runs, <strong>Operate → Environments</strong> shows the latest deployment, its commit, its job, and the history.</p>
<p>Important: GitLab <strong>does not deploy for you</strong>. <code>environment:</code> only keeps the book. Putting the version on a server is still the job of <code>script</code>. If the script only runs <code>echo</code>, puts nothing on any server and the job is green, the book still says "deployed".</p>
<div class="kv-grid">
<div class="kv"><span class="k">CI_ENVIRONMENT_NAME</span><span class="v">The job's environment name, for example <code>review/dat-phong</code>.</span></div>
<div class="kv"><span class="k">CI_ENVIRONMENT_SLUG</span><span class="v">A shortened form safe for DNS and URLs; truncated to at most 24 characters.</span></div>
<div class="kv"><span class="k">deployment_tier</span><span class="v">production, staging, testing, development, other. If omitted, GitLab guesses from the name.</span></div>
</div>
<p>If the address is only known after deploying (for example the platform generates it), the job writes a variable to a dotenv file and <code>url</code> reads it:</p>
<pre><code class="language-yaml">deploy-review:
  script:
    - echo "DYNAMIC_ENVIRONMENT_URL=https://abc.example.com" &gt;&gt; deploy.env
  artifacts:
    reports:
      dotenv: deploy.env
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $DYNAMIC_ENVIRONMENT_URL</code></pre>
<p>(Not run in this lesson; syntax from GitLab's Environments page.)</p>

<h3>3. when: manual — where you write it decides whether the pipeline stops</h3>
<p>A manual job does not start by itself; someone presses ▶. The catch is <code>allow_failure</code> (the job may fail and the pipeline still counts as passing). Its default depends on where you write <code>when: manual</code>:</p>
<table>
<thead><tr><th>Where</th><th>Default allow_failure</th><th>Pipeline while nobody has pressed</th></tr></thead>
<tbody>
<tr><td>Job level</td><td><code>true</code> (optional job)</td><td>Can show "passed" although nothing was deployed</td></tr>
<tr><td>Inside <code>rules</code></td><td><code>false</code> (blocking job)</td><td>Stops at that stage, status <code>blocked</code></td></tr>
</tbody>
</table>
<p>If the project enables "Pipelines must succeed", an MR with a <code>blocked</code> pipeline cannot be merged. That is why the review stop job (section 6) needs <code>allow_failure: true</code>. <code>manual_confirmation</code> adds a "are you sure" box before the job runs.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green pipeline while production never changed.</strong> With <code>when: manual</code> at job level the pipeline says passed and the team believes it was released. For production, put <code>when: manual</code> inside <code>rules</code> and write <code>allow_failure: false</code> explicitly so readers need not remember defaults.</p></div>

<h3>4. The full file for LabFlow</h3>
<p>This is <code>env.gitlab-ci.yml</code>. The <code>example.com</code> addresses are placeholders; clicking them will not open your app.</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

stages: [deploy-thu, deploy-that]

default:
  image: node:22
  tags: [jgc-lab]

deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: https://$CI_ENVIRONMENT_SLUG.review.example.com
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG

stop-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - echo "xoa moi truong $CI_ENVIRONMENT_SLUG"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG

deploy-staging:
  stage: deploy-thu
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - sh ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: https://staging.example.com
  resource_group: staging

deploy-production:
  stage: deploy-that
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - sh ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
    url: https://labflow.example.com
  resource_group: production
  manual_confirmation: "Deploy len PRODUCTION?"</code></pre>
<p><code>deploy.sh</code> is a practice version: the "server" is just a folder. Real deployment over SSH is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>. With the docker executor that folder disappears with the job's container; you use it only to watch GitLab keep its records.</p>
<pre><code class="language-bash">#!/bin/sh
# PRACTICE version: the "server" is a folder. Usage: sh deploy.sh &lt;environment&gt; &lt;version&gt;
set -eu
env_name="&#36;{1:?thieu ten moi truong}"
version="&#36;{2:?thieu phien ban}"
dir="&#36;{STATE_DIR:-.state}"
mkdir -p "$dir"
echo "$version" &gt; "$dir/$env_name.version"
echo "$env_name &lt;- $version" | tee -a "$dir/lich-su.log"</code></pre>
<p>Two lines matter. <code>"$CI_COMMIT_SHA"</code>: the job deploys the version of the commit that created the pipeline, not "whatever is newest". <code>resource_group: production</code>: only one job of that group runs at a time, even across pipelines; the next one waits. The default order for waiting jobs is <code>unordered</code> (no order guaranteed); the API can change it (<code>oldest_first</code>, <code>newest_first</code>, <code>newest_ready_first</code>).</p>
<p>cuongthai.com has paid for this: on 03/07/2026 two push-triggered deploy processes raced and the feed returned 500 because the schema lagged behind the new image; on 06/07/2026 they raced again and the backend container died with code 137. <code>resource_group</code> queues jobs, but it does not fix the "migrate then swap" order inside your script.</p>

<p>Before pushing, simulate which jobs each kind of pipeline gets. File <code>01-pipeline.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of rules / when / allow_failure on env.gitlab-ci.yml itself.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when, allow_failure)');
const ci = yaml.load(readFileSync(new URL('env.gitlab-ci.yml', import.meta.url), 'utf8'));
const RESERVED = ['workflow', 'stages', 'default'];

// understands one condition form only: $A == "string" or $A == $B
const match = (expr, vars) =&gt; {
  const [left, right] = expr.split(' == ').map((s) =&gt; s.trim());
  const value = (t) =&gt; (t.startsWith('$') ? vars[t.slice(1)] : t.slice(1, -1));
  return value(left) !== undefined &amp;&amp; value(left) === value(right);
};

function jobsOf(vars, config = ci) {
  const out = [];
  for (const [name, job] of Object.entries(config)) {
    if (RESERVED.includes(name)) continue;
    const rule = job.rules.find((r) =&gt; match(r.if, vars));
    if (!rule) continue;
    const when = rule.when ?? job.when ?? 'on_success';
    const manualInRules = rule.when === 'manual';
    const allow = rule.allow_failure ?? job.allow_failure ?? (when === 'manual' &amp;&amp; !manualInRules);
    out.push({ name, stage: ci.stages.indexOf(job.stage), when, allow, env: job.environment.name });
  }
  return out;
}

const cases = {
  'merge request': { CI_PIPELINE_SOURCE: 'merge_request_event', CI_DEFAULT_BRANCH: 'main' },
  'push main': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main', CI_DEFAULT_BRANCH: 'main' },
};
for (const [title, vars] of Object.entries(cases)) {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  const jobs = jobsOf(vars).sort((a, b) =&gt; a.stage - b.stage);
  for (const j of jobs) {
    const kind = j.when !== 'manual' ? 'tự chạy' : j.allow ? 'bấm tay, tuỳ chọn' : 'bấm tay, CHẶN';
    console.log(&#96;&#36;{j.name.padEnd(18)} &#36;{kind.padEnd(18)} -&gt; &#36;{j.env}&#96;);
  }
  const blocked = jobs.some((j) =&gt; j.when === 'manual' &amp;&amp; !j.allow);
  console.log(&#96;trạng thái khi job tự chạy đã xanh: &#36;{blocked ? 'blocked' : 'passed'}&#96;);
}

console.log('&#92;n== cùng job production, đổi chỗ viết when: manual');
// drop the when and allow_failure written in the file to expose the DEFAULT values
const { when, allow_failure, rules, ...base } = ci['deploy-production'];
const conditions = rules.map((r) =&gt; ({ if: r.if }));
const variants = {
  'when: manual trong rules': { ...base, rules: conditions.map((r) =&gt; ({ ...r, when: 'manual' })) },
  'when: manual ở cấp job': { ...base, when: 'manual', rules: conditions },
};
for (const [label, job] of Object.entries(variants)) {
  const [j] = jobsOf(cases['push main'], { stages: ci.stages, 'deploy-production': job });
  console.log(&#96;&#36;{label.padEnd(26)} allow_failure mặc định &#36;{String(j.allow).padEnd(5)} -&gt; pipeline &#36;{j.allow ? 'passed dù CHƯA deploy' : 'blocked'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-pipeline.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when, allow_failure)

== merge request
deploy-review      tự chạy            -&gt; review/$CI_COMMIT_REF_SLUG
stop-review        bấm tay, tuỳ chọn  -&gt; review/$CI_COMMIT_REF_SLUG
trạng thái khi job tự chạy đã xanh: passed

== push main
deploy-staging     tự chạy            -&gt; staging
deploy-production  bấm tay, CHẶN      -&gt; production
trạng thái khi job tự chạy đã xanh: blocked

== cùng job production, đổi chỗ viết when: manual
when: manual trong rules   allow_failure mặc định false -&gt; pipeline blocked
when: manual ở cấp job     allow_failure mặc định true  -&gt; pipeline passed dù CHƯA deploy</div>
<p>The last block is also computed by <code>jobsOf()</code>, on two variants of <code>deploy-production</code> with the file's own <code>when</code> and <code>allow_failure</code> <strong>removed</strong>, so that the defaults show. So editing <code>allow_failure</code> in the YAML changes the "push main" block, while the last block stays the same. (In the output, "bấm tay, CHẶN" means manual and blocking; "passed dù CHƯA deploy" means passed although nothing was deployed.)</p>
<p>The simulation understands only <code>==</code> conditions and ignores user permissions, runners, <code>needs</code> and <code>workflow:rules</code>. The real result must be read on GitLab.</p>

<h3>5. Who may press? Free, Premium and protected environments</h3>
<p>On every tier: to run a manual job you need permission to <strong>merge into the branch</strong> of that pipeline. So protecting <code>main</code> also protects the deploy button.</p>
<p>Protected environments and deployment approvals are <strong>Premium and Ultimate</strong> features; Free does not have them. They are configured at <strong>Settings → CI/CD → Protected environments</strong> and require the Maintainer role.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Every tier</span><span class="lz-v">Protected branch: only those who may merge can press a manual job on it.</span></div>
<div class="lz-layer"><span class="lz-k">Every tier</span><span class="lz-v">Protected variable: present only in pipelines of protected branches/tags (lesson 7.4).</span></div>
<div class="lz-layer"><span class="lz-k">Premium+</span><span class="lz-v">Protected environment: an "Allowed to deploy" list; others (except administrators) cannot run the job.</span></div>
<div class="lz-layer"><span class="lz-k">Premium+</span><span class="lz-v">Approvals: unlocked only after enough approvers; by default the pipeline triggerer cannot approve their own deployment.</span></div>
</div>
<p>A detail that confuses newcomers: after approval the <strong>job does not start by itself</strong>; someone still has to run it. Approvers go to Operate → Environments, open the deployment and choose Approve or Reject.</p>
<p>CI/CD variables can also be limited by environment scope: <code>production</code> or <code>review/*</code>. That is how each environment receives its own connection string. But do not treat it as the only fence: whoever can edit <code>.gitlab-ci.yml</code> on a branch can declare <code>environment: production</code> themselves. A production secret must be both scoped and <strong>Protected</strong>. See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</p>

<h3>6. Review apps — a temporary copy per merge request</h3>
<p>A review app is an environment with a dynamic name: <code>review/$CI_COMMIT_REF_SLUG</code> (the slug is the branch name made safe for URLs). The reviewer need not pull the code; they click a link on the MR. Two jobs work as a pair:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">deploy-review</div><div class="lz-nsub">Creates the copy; declares on_stop: stop-review and auto_stop_in.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">stop-review</div><div class="lz-nsub">Same environment:name, action: stop. Its script removes containers, temporary database, DNS.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Who calls stop?</div><div class="lz-nsub">Merging or deleting the branch, auto_stop_in expiring, or a person pressing Stop.</div></div></div>
</div>
<p>Conditions from the documentation: both jobs have the same <code>rules</code> (the same <code>if</code> conditions; the stop job only adds <code>when: manual</code> and <code>allow_failure: true</code>); put the stop job in the same stage as the deploy job (a later stage may prevent it from running); for the UI Stop button to work properly both jobs share a <code>resource_group</code>. <code>GIT_STRATEGY: none</code> tells the runner not to fetch code: the docs advise it when you cannot use merge request pipelines; this lesson sets it anyway so the stop job does not depend on the branch still existing. The price: the stop job cannot call any file from the repo.</p>
<p>Each redeploy restarts the <code>auto_stop_in</code> clock. GitLab sweeps expired environments roughly once an hour, so the actual stop can be late. File <code>03-vong-doi.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of the life cycle of review/* environments.
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/environments (stop) và /ci/yaml (auto_stop_in)');
const TTL = 48; // auto_stop_in: 2 days, in hours
const envs = new Map();

function apply({ h, type, branch }) {
  const name = &#96;review/&#36;{branch}&#96;;
  const env = envs.get(name);
  if (type === 'deploy') {
    envs.set(name, { state: 'available', stopAt: h + TTL });
    return &#96;&#36;{!env ? 'tạo' : env.state === 'stopped' ? 'bật lại' : 'cập nhật'} &#36;{name}, hẹn tắt ở giờ &#36;{h + TTL}&#96;;
  }
  if (type === 'branch-deleted' &amp;&amp; env?.state === 'available') {
    env.state = 'stopped';
    return &#96;nhánh bị xoá -&gt; tắt &#36;{name} (chạy job on_stop)&#96;;
  }
  return &#96;&#36;{name}: không đổi&#96;;
}

function tick(h) {
  for (const [name, env] of envs) {
    if (env.state === 'available' &amp;&amp; h &gt;= env.stopAt) {
      env.state = 'stopped';
      console.log(&#96;giờ &#36;{String(env.stopAt).padStart(3)}  hết auto_stop_in -&gt; tắt &#36;{name}&#96;);
    }
  }
}

const events = [
  { h: 0, type: 'deploy', branch: 'dat-phong' },
  { h: 1, type: 'deploy', branch: 'bo-quen' },
  { h: 30, type: 'deploy', branch: 'dat-phong' },
  { h: 60, type: 'branch-deleted', branch: 'dat-phong' },
  { h: 90, type: 'deploy', branch: 'bo-quen' },
];
for (const e of events) {
  tick(e.h);
  console.log(&#96;giờ &#36;{String(e.h).padStart(3)}  &#36;{apply(e)}&#96;);
}
tick(200);
console.log('&#92;ncòn chạy:', [...envs].filter(([, e]) =&gt; e.state === 'available').length);</code></pre>
<pre><code class="language-bash">node 03-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/environments (stop) và /ci/yaml (auto_stop_in)
giờ   0  tạo review/dat-phong, hẹn tắt ở giờ 48
giờ   1  tạo review/bo-quen, hẹn tắt ở giờ 49
giờ  30  cập nhật review/dat-phong, hẹn tắt ở giờ 78
giờ  49  hết auto_stop_in -&gt; tắt review/bo-quen
giờ  60  nhánh bị xoá -&gt; tắt review/dat-phong (chạy job on_stop)
giờ  90  bật lại review/bo-quen, hẹn tắt ở giờ 138
giờ 138  hết auto_stop_in -&gt; tắt review/bo-quen

còn chạy: 0</div>
<p>Branch <code>bo-quen</code> ("forgotten"), which nobody deletes, is still stopped thanks to the time limit. Without <code>auto_stop_in</code> it would sit there eating RAM.</p>
<p>A real review app also needs: the image build job running in MR pipelines (lesson 8.1's <code>build-image</code> only runs for main and tags), wildcard DNS (<code>*.review…</code>), and a <strong>separate database with fake data</strong>.</p>
<div class="callout danger"><p><strong>The attacker's view.</strong> The review job runs the MR's own code. Whoever opens the MR can edit the code and the CI file, so they can print every variable that pipeline receives. Give review pipelines no production secret at all. Codecov (2021) showed that code running in CI can send environment variables away. As for mixing up environments, cuongthai.com has met it: on 10/10/2026 tests run on a personal machine with real R2 keys left junk in the production bucket (98 files cleaned by hand), and an automated run sent real email. The defence: separate keys per environment, and a "sandbox" for every non-production environment.</p></div>

<h3>7. Going back: redeploy the previous commit</h3>
<p>In Operate → Environments, open the environment. There are two different buttons:</p>
<table>
<thead><tr><th>Button</th><th>What it does</th><th>Use when</th></tr></thead>
<tbody>
<tr><td>Re-deploy to environment</td><td>Runs that deployment again</td><td>It failed for a temporary reason (network, disk since cleaned)</td></tr>
<tr><td>Rollback environment (next to an earlier successful one)</td><td>Creates a new deployment, new job, pointing at the old commit</td><td>The new version has a bug and you must return</td></tr>
</tbody>
</table>
<p>Rollback in GitLab <strong>does not rewind the server</strong>. It runs the deploy job's <code>script</code> again with the old commit's code. Consequences:</p>
<ul>
<li>Only deployment jobs run. Earlier build jobs are not rerun; if the deploy needs an expired artifact, the job fails.</li>
<li>The image tagged with the old SHA must still be in the registry (remember lesson 8.1's cleanup policy).</li>
<li>If the old commit's script had a bug, rolling back runs that same bug.</li>
<li>The database is not rolled back with it. Revisit expand-then-contract schema changes in GitHub Actions 9.3.</li>
</ul>
<p>There is also a setting at <strong>Settings → CI/CD → General pipelines</strong>: "Prevent outdated deployment jobs" makes an older deploy job fail when it starts, so an old version cannot overwrite a new one. Its companion box "Allow job retries for rollback deployments" decides whether old jobs may be retried to go back. With this protection on, rollback buttons may be hidden or disabled. Check how your project is set <em>before</em> an incident.</p>

<p>Practise a rollback on your own machine. Copy lesson 0.1's smoke script into the lesson folder (<code>cp path-to-repo/ci/smoke.sh smoke.sh</code>). <code>02-deploy-lui.mjs</code> starts a server on port 20400 playing staging; version <code>c3</code> is deliberately missing a route:</p>
<pre><code class="language-javascript">// REALLY runs deploy.sh + smoke.sh (from lesson 0.1) against a Node server playing the "staging machine".
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const here = fileURLToPath(new URL('.', import.meta.url));
const STATE_DIR = fileURLToPath(new URL('./.state', import.meta.url));
rmSync(STATE_DIR, { recursive: true, force: true });
const current = () =&gt; readFileSync(&#96;&#36;{STATE_DIR}/staging.version&#96;, 'utf8').trim();

// version c3 is half-built: route /api/phong is missing
const server = http.createServer((req, res) =&gt; {
  const path = new URL(req.url, 'http://x').pathname;
  const ok = path === '/health' || path === '/api/trung' || (path === '/api/phong' &amp;&amp; current() !== 'c3');
  res.writeHead(ok ? 200 : 404, { 'content-type': 'application/json', connection: 'close' });
  res.end(JSON.stringify({ version: current() }));
});
const timer = setTimeout(() =&gt; process.exit(1), 15000);

async function deployJob(version, label) {
  console.log(&#96;&#92;n== &#36;{label}&#96;);
  const env = { ...process.env, STATE_DIR };
  process.stdout.write((await run('sh', [&#96;&#36;{here}deploy.sh&#96;, 'staging', version], { env })).stdout);
  try {
    const r = await run('bash', [&#96;&#36;{here}smoke.sh&#96;, 'http://127.0.0.1:20400']);
    process.stdout.write(r.stdout);
    console.log('job: success');
  } catch (e) {
    process.stdout.write(e.stdout);
    console.log(&#96;job: failed (exit &#36;{e.code}) — máy chủ VẪN đang chạy &#36;{current()}&#96;);
  }
}

await new Promise((ok) =&gt; server.listen(20400, '127.0.0.1', ok));
try {
  await deployJob('c1', 'pipeline của commit c1');
  await deployJob('c2', 'pipeline của commit c2');
  await deployJob('c3', 'pipeline của commit c3 (bản dựng dở)');
  await deployJob('c2', 'lùi: chạy lại job deploy với commit c2');
  console.log('&#92;n== sổ lịch sử trên "máy chủ"');
  process.stdout.write(readFileSync(&#96;&#36;{STATE_DIR}/lich-su.log&#96;, 'utf8'));
} finally {
  server.close();
  clearTimeout(timer);
}</code></pre>
<pre><code class="language-bash">node 02-deploy-lui.mjs</code></pre>
<div class="out">
== pipeline của commit c1
staging &lt;- c1
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
job: success

== pipeline của commit c2
staging &lt;- c2
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
job: success

== pipeline của commit c3 (bản dựng dở)
staging &lt;- c3
200 /health
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG
job: failed (exit 1) — máy chủ VẪN đang chạy c3

== lùi: chạy lại job deploy với commit c2
staging &lt;- c2
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
job: success

== sổ lịch sử trên "máy chủ"
staging &lt;- c1
staging &lt;- c2
staging &lt;- c3
staging &lt;- c2</div>
<p>Read the <code>job: failed</code> line (the output's Vietnamese says the server <strong>is still running c3</strong>): the job is red but nothing changed back. A smoke test (a quick check after deploying) only reports failure. Automatic rollback must be written into the script, or the on-call person presses the button. cuongthai.com added such a check after 02/07/2026, when production ran a half-built version and <code>/api/v1/gifs</code> returned 404.</p>

<h3>8. Check the CI file before pushing</h3>
<p><code>xau.gitlab-ci.yml</code> ("bad") is wrong on purpose:</p>
<pre><code class="language-yaml">stages: [deploy-thu, deploy-that]

deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    on_stop: stop-review

stop-review:
  stage: deploy-that
  when: manual
  script:
    - echo "xoa"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop

deploy-production:
  stage: deploy-that
  when: manual
  script:
    - sh ci/deploy.sh production latest
  environment:
    name: production</code></pre>
<pre><code class="language-javascript">// Read the CI files with js-yaml and check the lesson's rules (NOT CI Lint), then run real shellcheck.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

// manual gate: a rule stating both when: manual and allow_failure: false
const isGate = (r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false;
// rule conditions, ignoring when / allow_failure (the stop job may differ in these two keys)
const conditions = (job) =&gt;
  JSON.stringify((job.rules ?? []).map(({ when, allow_failure, ...rest }) =&gt; ({ ...rest, never: when === 'never' })));

for (const file of ['env.gitlab-ci.yml', 'xau.gitlab-ci.yml']) {
  const ci = yaml.load(readFileSync(new URL(file, import.meta.url), 'utf8'));
  const errors = [];
  for (const [name, job] of Object.entries(ci)) {
    const env = job?.environment;
    if (!env) continue;
    if (env.name === 'production') {
      if (!job.resource_group) errors.push(&#96;&#36;{name}: thiếu resource_group&#96;);
      if (job.when === 'manual') errors.push(&#96;&#36;{name}: when: manual ở cấp job, không chặn pipeline&#96;);
      const rules = job.rules ?? [];
      if (!rules.some(isGate) || !rules.every((r) =&gt; isGate(r) || r.when === 'never')) {
        errors.push(&#96;&#36;{name}: thiếu rules có when: manual + allow_failure: false&#96;);
      }
    }
    if (env.on_stop) {
      const stop = ci[env.on_stop];
      if (stop?.environment?.action !== 'stop') errors.push(&#96;&#36;{name}: on_stop không trỏ tới job có action: stop&#96;);
      if (stop &amp;&amp; conditions(stop) !== conditions(job)) errors.push(&#96;&#36;{env.on_stop}: không cùng rules với &#36;{name}&#96;);
      if (stop &amp;&amp; stop.stage !== job.stage) errors.push(&#96;&#36;{env.on_stop}: khác stage với job deploy&#96;);
      if (stop &amp;&amp; stop.variables?.GIT_STRATEGY !== 'none') errors.push(&#96;&#36;{env.on_stop}: thiếu GIT_STRATEGY: none&#96;);
      if (!job.resource_group || stop?.resource_group !== job.resource_group) errors.push(&#96;&#36;{name}: deploy và stop không chung resource_group&#96;);
      if (!env.auto_stop_in) errors.push(&#96;&#36;{name}: thiếu auto_stop_in&#96;);
    }
    if ((job.script ?? []).some((s) =&gt; /&#92;blatest&#92;b/.test(s))) errors.push(&#96;&#36;{name}: deploy tag latest, không lùi được&#96;);
  }
  console.log(&#96;== &#36;{file} (khoá cấp cao: &#36;{Object.keys(ci).join(', ')})&#96;);
  console.log(errors.length ? errors.map((e) =&gt; &#96;  ✗ &#36;{e}&#96;).join('&#92;n') : '  đạt mọi luật');
}
const here = fileURLToPath(new URL('.', import.meta.url));
execFileSync('shellcheck', ['deploy.sh', 'smoke.sh'], { cwd: here });
console.log('shellcheck deploy.sh smoke.sh: không có cảnh báo');</code></pre>
<pre><code class="language-bash">node 04-soi.mjs</code></pre>
<div class="out">== env.gitlab-ci.yml (khoá cấp cao: workflow, stages, default, deploy-review, stop-review, deploy-staging, deploy-production)
  đạt mọi luật
== xau.gitlab-ci.yml (khoá cấp cao: stages, deploy-review, stop-review, deploy-production)
  ✗ stop-review: không cùng rules với deploy-review
  ✗ stop-review: khác stage với job deploy
  ✗ stop-review: thiếu GIT_STRATEGY: none
  ✗ deploy-review: deploy và stop không chung resource_group
  ✗ deploy-review: thiếu auto_stop_in
  ✗ deploy-production: thiếu resource_group
  ✗ deploy-production: when: manual ở cấp job, không chặn pipeline
  ✗ deploy-production: thiếu rules có when: manual + allow_failure: false
  ✗ deploy-production: deploy tag latest, không lùi được
shellcheck deploy.sh smoke.sh: không có cảnh báo</div>
<p>Two rules deserve a close look, because without them a dangerous file slips through (the output messages are in Vietnamese: "thiếu" means missing, "không cùng rules" means rules differ):</p>
<ul>
<li><strong>Production needs a manual gate.</strong> <code>rules</code> must have <code>when: manual</code> with <code>allow_failure: false</code>, and no other rule may let the job run (except <code>when: never</code>). Checking only "no job-level <code>when: manual</code>" is not enough: delete that line altogether and production <strong>deploys by itself</strong>.</li>
<li><strong>Deploy and stop share <code>rules</code>.</strong> The script compares the two jobs' conditions, ignoring <code>when</code> and <code>allow_failure</code>. A stop job without matching <code>rules</code> can be absent from the very pipeline that created the environment.</li>
</ul>
<p>These are <em>the team's</em> rules written as code, not GitLab syntax rules: GitLab may well accept the bad file. Check real syntax with CI Lint in the pipeline editor. <code>shellcheck</code> is a real tool and must be installed first.</p>

<h3>9. The same job on three platforms</h3>
<table>
<thead><tr><th>Need</th><th>GitHub Actions</th><th>Jenkins (declarative)</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Target and history</td><td><code>environment:</code></td><td>No equivalent object in basic declarative syntax</td><td><code>environment:</code> and the Environments page</td></tr>
<tr><td>Wait for a person</td><td>Required reviewers</td><td><code>input</code></td><td><code>when: manual</code>; approvals (Premium+)</td></tr>
<tr><td>One deploy at a time</td><td><code>concurrency</code></td><td><code>disableConcurrentBuilds()</code> for one job</td><td><code>resource_group</code></td></tr>
<tr><td>A copy per PR/MR</td><td>Build it yourself</td><td>Build it yourself (multibranch)</td><td>Dynamic environment + <code>on_stop</code></td></tr>
</tbody>
</table>
<p>On Jenkins the approval gate looks like this (not run; the authoring machine has no Jenkins; syntax from the Pipeline Syntax page):</p>
<pre><code class="language-text">stage('Deploy production') {
  when {
    beforeInput true
    branch 'main'
  }
  input {
    message 'Deploy PRODUCTION?'
    ok 'Deploy'
    submitter 'release-team'
  }
  agent { label 'deploy' }
  steps {
    sh './ci/deploy.sh production "$GIT_COMMIT"'
  }
}</code></pre>
<p><strong>What the snippet needs:</strong> <code>when { branch 'main' }</code> only works in a <strong>Multibranch Pipeline</strong>. Paste it into an ordinary Pipeline job and Jenkins has no branch name to compare, so the stage is skipped even though you are on <code>main</code>.</p>
<p>Beware of one shared word: <code>environment { }</code> in a Jenkinsfile means <strong>environment variables</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>), not a deployment target. <code>input</code> pauses before the stage asks for its agent; keep <code>agent none</code> at the top of the pipeline, otherwise the global agent stays occupied while waiting.</p>

<h3>10. Try it on your GitLab</h3>
<pre><code class="language-bash">cd ~/jgc-lab/labflow    # change to where you cloned it
git switch -c thu-environment
mkdir -p ci
cp ../b82/deploy.sh ci/deploy.sh
cp ../b82/env.gitlab-ci.yml .gitlab-ci.yml
git add ci/deploy.sh .gitlab-ci.yml
git commit -m "ci: environments and manual deploy"
git push -u origin thu-environment</code></pre>
<div class="callout warn"><p><strong>None of section 10 was run for this lesson (the authoring machine has no GitLab Runner)</strong>; below is what the documentation says you should see. Note: this file replaces your whole previous pipeline, so keep a copy.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open an MR</span><span class="lz-d">Review is deployed.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Merge, press ▶</span><span class="lz-d">Production gets commit A.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Merge again, press ▶</span><span class="lz-d">Production gets commit B.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Rollback</span><span class="lz-d">New deployment, commit A.</span></div>
</div>
<ol>
<li><strong>Open an MR.</strong> Pushing the branch creates no pipeline (<code>workflow:rules</code> accepts only MRs and main). Opening an MR gives <code>deploy-review</code> running automatically and <code>stop-review</code> waiting, and the Environments page lists <code>review/thu-environment</code>.</li>
<li><strong>First production deploy.</strong> Merge the MR (choose to delete the branch): the review environment becomes stopped, and the main pipeline runs <code>deploy-staging</code> then sits at <code>blocked</code>. Press ▶ on <code>deploy-production</code>, confirm the "Deploy len PRODUCTION?" box, wait for green. Note this commit's SHA and call it A.</li>
<li><strong>Second deploy.</strong> Make a small commit with the commands below, open an MR, merge it, then press ▶ on <code>deploy-production</code> in the new main pipeline and confirm. Production now runs commit B.</li>
</ol>
<pre><code class="language-bash">git switch main
git pull
git switch -c thu-rollback
echo "ban thu hai" &gt; ci/ghi-chu.txt    <span class="tok-comment"># a small change, only to get a new commit</span>
git add ci/ghi-chu.txt
git commit -m "chore: second deploy"
git push -u origin thu-rollback</code></pre>
<p><strong>4. Roll back for real.</strong> Go to <strong>Operate → Environments → production</strong>. In the history, on the row of deployment A, select <strong>Rollback environment</strong> and confirm if asked. GitLab creates a new job; if that job is waiting for ▶, press it. Its log must print <code>production &lt;-</code> followed by A's SHA.</p>
<p>No button, or it is greyed out? Check <strong>Settings → CI/CD → General pipelines</strong>: "Allow job retries for rollback deployments" must be ticked (section 7).</p>
<div class="callout ok"><p><strong>Done when:</strong> you have seen all three kinds of environment (review, staging, production), <em>and</em> production's history shows three deployments: A, B, then a <strong>new</strong> deployment (new job ID) pointing back at A's SHA.</p></div>

<h3>cuongthai.com: is this needed?</h3>
<div class="note-ct"><p>Today cuongthai.com deploys with a script run by hand against one VPS, after dropping push-to-deploy. The "person who presses" is the site owner; "one deploy at a time" is the habit of running one script. For one person that is enough. <code>environment</code> pays off when a second person needs to know which version is running, when you need a record of who deployed, or when overlapping runs must be stopped by a machine instead of memory. Review apps on a 6 GB VPS need care: each copy adds containers and a database on the very machine serving users.</p></div>

<h3>How companies do it</h3>
<p>The deploy part usually lives in a shared template and is reviewed like code. Staging deploys automatically; production is approved by someone other than the author, often on a release schedule agreed with the customer. Secrets are split per environment; the production deploy runner is separate (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>). Newcomers are often asked to "add <code>environment</code> to an old deploy job", "find out why review apps never stop", "write two lines of rollback steps into the runbook". The capstone in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-2-gitlab">lesson 12.2</a> puts it all together.</p>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) What is <code>environment</code> for in GitLab CI?</strong><br>Sample answer: it attaches a job to a named target; GitLab records deployment history, shows a link, allows rollback and applies protection. Follow-up: "why may a green job not mean the app is up?" (GitLab records the job result only; put a smoke test in the script). Common mistake: saying GitLab deploys automatically once <code>environment</code> is declared.</p>
<p><strong>2. (Intern/fresher) How do you make production require a button press?</strong><br>Sample answer: a rule for the default branch with <code>when: manual</code>, <code>allow_failure: false</code>, plus a protected branch. Follow-up: "why not at job level?" (default <code>allow_failure: true</code>, green without deploying). Common mistake: thinking <code>when: manual</code> is access control.</p>
<p><strong>3. (1–2 years) How do you roll back, and when is it not enough?</strong><br>Sample answer: Rollback environment to the last successful deployment, deploy the image by old SHA, run the smoke test again. Not enough with a backward-incompatible migration, a cleaned-up image, or wrongly written data. Follow-up: "why keep old images?" (rollback does not rebuild). Common mistake: "git revert and done", ignoring the database.</p>
<p><strong>4. (3+ years) Design review apps for a team of 20.</strong><br>Sample answer: dynamic environments, <code>on_stop</code> and <code>auto_stop_in</code>, resource limits, temporary databases with fake data, no production secrets, a cluster or machine apart from production. Follow-up: "what about an MR from an untrusted person?" (not on a runner holding secrets; a human reads the code first). Common mistake: describing only creation, forgetting teardown.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-pipeline.mjs</code>. In <code>env.gitlab-ci.yml</code> change <code>deploy-production</code>'s <code>allow_failure: false</code> to <code>true</code>, guess the status of "push main", run again, then revert.</li>
<li>In <code>02-deploy-lui.mjs</code> add <code>await deployJob('c4', 'commit c4');</code> after the rollback run; guess the last line of the history.</li>
<li>In <code>03-vong-doi.mjs</code> set <code>TTL</code> to 24, guess which reason stops <code>dat-phong</code> first, then run.</li>
<li>Fix <code>xau.gitlab-ci.yml</code> until <code>04-soi.mjs</code> reports that both files pass every rule.</li>
</ol>
<p><strong>Done when:</strong> step 1 "push main" changes from <code>blocked</code> to <code>passed</code>; step 2 the last history line is <code>staging &lt;- c4</code>; step 3 you can explain every expiry stop; step 4 both files pass.</p></div>
<h4>✅ Solutions (read after you have tried)</h4>
<p><strong>Step 1.</strong> The rule is still manual, but <code>allow_failure: true</code> makes the job optional, so the pipeline is <code>passed</code> although production was not deployed. In the YAML, change:</p>
<pre><code class="language-yaml">  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: true</code></pre>
<p>Output from the "push main" line onwards (set it back to <code>false</code> afterwards):</p>
<div class="out">== push main
deploy-staging     tự chạy            -&gt; staging
deploy-production  bấm tay, tuỳ chọn  -&gt; production
trạng thái khi job tự chạy đã xanh: passed

== cùng job production, đổi chỗ viết when: manual
when: manual trong rules   allow_failure mặc định false -&gt; pipeline blocked
when: manual ở cấp job     allow_failure mặc định true  -&gt; pipeline passed dù CHƯA deploy</div>
<p><strong>Step 2.</strong> Add one line right after the rollback run:</p>
<pre><code class="language-javascript">  await deployJob('c4', 'commit c4');</code></pre>
<div class="out">== sổ lịch sử trên "máy chủ"
staging &lt;- c1
staging &lt;- c2
staging &lt;- c3
staging &lt;- c2
staging &lt;- c4</div>
<p>The history is append-only: rolling back to c2 is a new line; it does not erase the c3 line.</p>
<p><strong>Step 3.</strong> Change it to <code>const TTL = 24;</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/environments (stop) và /ci/yaml (auto_stop_in)
giờ   0  tạo review/dat-phong, hẹn tắt ở giờ 24
giờ   1  tạo review/bo-quen, hẹn tắt ở giờ 25
giờ  24  hết auto_stop_in -&gt; tắt review/dat-phong
giờ  25  hết auto_stop_in -&gt; tắt review/bo-quen
giờ  30  bật lại review/dat-phong, hẹn tắt ở giờ 54
giờ  54  hết auto_stop_in -&gt; tắt review/dat-phong
giờ  60  review/dat-phong: không đổi
giờ  90  bật lại review/bo-quen, hẹn tắt ở giờ 114
giờ 114  hết auto_stop_in -&gt; tắt review/bo-quen

còn chạy: 0</div>
<p><code>dat-phong</code> is stopped by expiry at hour 24 (0 + 24), started again by the deploy at hour 30, then stopped by expiry at hour 54 (30 + 24). When the branch is deleted at hour 60 the environment is already stopped, so that event changes nothing ("không đổi"). <code>bo-quen</code> stops at hours 25 and 114 (90 + 24).</p>
<p><strong>Step 4.</strong> One fixed version of <code>xau.gitlab-ci.yml</code> (you may overwrite yours with it):</p>
<pre><code class="language-yaml">stages: [deploy-thu, deploy-that]

deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG

stop-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - echo "xoa"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG

deploy-production:
  stage: deploy-that
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - sh ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
  resource_group: production</code></pre>
<div class="out">== env.gitlab-ci.yml (khoá cấp cao: workflow, stages, default, deploy-review, stop-review, deploy-staging, deploy-production)
  đạt mọi luật
== xau.gitlab-ci.yml (khoá cấp cao: stages, deploy-review, stop-review, deploy-production)
  đạt mọi luật
shellcheck deploy.sh smoke.sh: không có cảnh báo</div>
<p>Easy to miss: removing <code>deploy-production</code>'s job-level <code>when: manual</code> without adding <code>rules</code>; and forgetting <code>rules</code> on <code>stop-review</code>. Passing this checker does not mean GitLab accepts the file: still run CI Lint.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">environment</span><span class="v">A named target a job deploys to.</span></div>
<div class="kv"><span class="k">deployment</span><span class="v">The record of which commit and job went into an environment.</span></div>
<div class="kv"><span class="k">manual job</span><span class="v">Runs only after a person presses.</span></div>
<div class="kv"><span class="k">protected environment</span><span class="v">Limits who may deploy; Premium and above.</span></div>
<div class="kv"><span class="k">rollback</span><span class="v">Redeploying a commit that worked before.</span></div>
<div class="kv"><span class="k">review app</span><span class="v">A temporary environment for one merge request.</span></div>
<div class="kv"><span class="k">resource_group</span><span class="v">Only one job of the group runs at a time.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>environment:</code> records deployments; <code>script</code> still does the real work.</li>
<li><code>when: manual</code> inside <code>rules</code> blocks the pipeline; at job level it does not (unless you set <code>allow_failure</code>).</li>
<li>On Free you rely on protected branches and variables; protected environments and approvals need Premium or above.</li>
<li><code>resource_group</code> stops two deploys running at once.</li>
<li>Rollback reruns the deploy job with an old commit; the old image and a compatible schema must still exist.</li>
<li>A review app always comes with <code>on_stop</code>, <code>auto_stop_in</code> and no production secrets.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Names, dynamic URLs, stopping, variable scope.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployments/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployments</span><span class="lc-sub">Re-deploy, rollback and their conditions.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected environments</span><span class="lc-sub">Who may deploy (Premium, Ultimate).</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_approvals/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment approvals</span><span class="lc-sub">Approver counts, self-approval, running the job after approval.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_safety/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment safety</span><span class="lc-sub">Outdated deployment prevention, resource groups, secrets.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/review_apps/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">GitLab — Review apps</span><span class="lc-sub">A temporary copy for each merge request.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Job queueing and process modes.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">The input and when directives.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">A CI script altered to take environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · environment, deployment, duyệt tay</span>
<h2>Deploy chỉ an toàn khi bạn biết môi trường nào đang chạy commit nào, ai được bấm nút, và bấm gì để quay về bản trước</h2>
<p class="lead">Bài này trả lời: GitLab ghi nhớ các lần deploy thế nào, làm sao để production phải có người bấm, lùi bản ra sao, và làm sao mỗi merge request có một bản chạy thử riêng rồi tự tắt. Học xong bạn viết được phần deploy của <code>.gitlab-ci.yml</code> cho LabFlow với ba loại môi trường: review, staging, production.</p>
<p>Tình huống tuần đầu thực tập: khách hàng hỏi "bản đang chạy trên staging là bản nào, đã có chức năng đặt phòng chưa?". Nếu deploy chỉ là một dòng <code>script</code>, bạn phải lục log. Nếu job khai <code>environment:</code>, bạn mở một trang là thấy.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">9.3 — Rollback</a>: environment (môi trường triển khai) là một đích có tên; cổng duyệt chỉ có giá trị khi người duyệt đọc thứ mình duyệt; rollback (quay lui) chỉ chạy khi bản cũ còn và schema CSDL còn tương thích. Bài này không giảng lại, chỉ dạy cách GitLab làm: <code>environment:</code>, job bấm tay, protected environment (môi trường được bảo vệ), nút lùi và review app.</p></div>

<p><strong>Cần có sẵn:</strong> project <code>labflow</code> trên GitLab.com và runner tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; <code>rules</code> và merge request pipeline từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>; ảnh tag theo commit từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>. Merge request (MR) là yêu cầu gộp nhánh, giống pull request của GitHub. Tạo thư mục <code>jgc-lab/b82</code> (cạnh <code>node_modules</code> có <code>js-yaml</code>); mọi tệp của bài đặt trong đó. Windows làm trong WSL.</p>

<h3>1. Liên tưởng: bảng phân phòng của một khách sạn</h3>
<p>Environment là một <strong>phòng</strong> có số: staging, production. Deployment (một lần triển khai) là một <strong>dòng trong sổ lễ tân</strong>: giờ nào, ai, đưa phiên bản nào vào phòng nào. Job bấm tay là cánh cửa cần người quẹt thẻ. Protected environment là danh sách thẻ nào mở được cửa đó. Review app là <strong>phòng mẫu dựng tạm</strong> cho khách xem rồi tháo đi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">MR</span><span class="lz-t">review/ten-nhanh</span><span class="lz-d">Mỗi merge request một bản chạy thử; tự tắt khi gộp hoặc hết hạn.</span></div>
<div class="lz-step"><span class="lz-k">main</span><span class="lz-t">staging</span><span class="lz-d">Gộp vào main là tự deploy, để cả đội và khách kiểm.</span></div>
<div class="lz-step"><span class="lz-k">nút bấm</span><span class="lz-t">production</span><span class="lz-d">Cùng commit đó, nhưng chờ một người bấm.</span></div>
<div class="lz-step"><span class="lz-k">khi hỏng</span><span class="lz-t">lùi</span><span class="lz-d">Deploy lại commit trước bằng chính job deploy.</span></div>
</div>

<h3>2. environment:name và url — hai dòng biến job thành một lần deploy có sổ</h3>
<pre><code class="language-yaml">deploy-staging:
  script:
    - sh ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: https://staging.example.com</code></pre>
<p>(Đoạn rút gọn từ tệp đầy đủ ở mục 4; không chạy riêng.) <code>name</code> là tên phòng: chưa có thì GitLab tự tạo. <code>url</code> là địa chỉ để người xem bấm mở app. Sau khi job chạy, trang <strong>Operate → Environments</strong> cho thấy lần deploy mới nhất, commit nào, job nào, và lịch sử.</p>
<p>Điều quan trọng: GitLab <strong>không deploy hộ bạn</strong>. <code>environment:</code> chỉ ghi sổ. Việc đưa phiên bản lên máy chủ vẫn nằm trong <code>script</code>. Script chỉ <code>echo</code>, không đưa gì lên máy chủ, mà job xanh thì sổ vẫn ghi "đã deploy".</p>
<div class="kv-grid">
<div class="kv"><span class="k">CI_ENVIRONMENT_NAME</span><span class="v">Tên environment của job, ví dụ <code>review/dat-phong</code>.</span></div>
<div class="kv"><span class="k">CI_ENVIRONMENT_SLUG</span><span class="v">Bản tên rút gọn, dùng được trong DNS và URL; bị cắt còn tối đa 24 ký tự.</span></div>
<div class="kv"><span class="k">deployment_tier (bậc môi trường)</span><span class="v">production, staging, testing, development, other. Không khai thì GitLab đoán từ tên.</span></div>
</div>
<p>Nếu địa chỉ chỉ biết sau khi deploy (ví dụ nền tảng tự sinh), job ghi biến vào tệp dotenv rồi <code>url</code> đọc lại:</p>
<pre><code class="language-yaml">deploy-review:
  script:
    - echo "DYNAMIC_ENVIRONMENT_URL=https://abc.example.com" &gt;&gt; deploy.env
  artifacts:
    reports:
      dotenv: deploy.env
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $DYNAMIC_ENVIRONMENT_URL</code></pre>
<p>(Không chạy trong bài; cú pháp theo trang Environments của GitLab.)</p>

<h3>3. when: manual — chỗ đặt quyết định pipeline có dừng lại không</h3>
<p>Job manual (bấm tay) không tự chạy; người dùng bấm nút ▶. Cạm bẫy nằm ở <code>allow_failure</code> (cho phép hỏng mà pipeline vẫn tính là qua). Giá trị mặc định đổi theo nơi bạn viết <code>when: manual</code>:</p>
<table>
<thead><tr><th>Viết ở đâu</th><th>allow_failure mặc định</th><th>Pipeline khi chưa ai bấm</th></tr></thead>
<tbody>
<tr><td>Cấp job</td><td><code>true</code> (job tuỳ chọn)</td><td>Có thể xanh "passed" dù chưa deploy gì</td></tr>
<tr><td>Bên trong <code>rules</code></td><td><code>false</code> (job chặn)</td><td>Dừng ở stage đó, trạng thái <code>blocked</code></td></tr>
</tbody>
</table>
<p>Nếu project bật "Pipelines must succeed" (pipeline phải xanh mới được gộp) thì MR có pipeline <code>blocked</code> không gộp được. Vì vậy job tắt review app (mục 6) phải để <code>allow_failure: true</code>. <code>manual_confirmation</code> thêm một hộp hỏi lại trước khi chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — pipeline xanh nhưng production chưa hề đổi.</strong> Viết <code>when: manual</code> ở cấp job thì pipeline báo passed, cả đội tưởng đã phát hành. Với deploy production, đặt <code>when: manual</code> trong <code>rules</code> và ghi thẳng <code>allow_failure: false</code> để người đọc không phải nhớ mặc định.</p></div>

<h3>4. Tệp đầy đủ cho LabFlow</h3>
<p>Đây là <code>env.gitlab-ci.yml</code>. Địa chỉ <code>example.com</code> là địa chỉ giữ chỗ, bấm vào sẽ không ra app của bạn.</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

stages: [deploy-thu, deploy-that]

default:
  image: node:22
  tags: [jgc-lab]

deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: https://$CI_ENVIRONMENT_SLUG.review.example.com
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG

stop-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - echo "xoa moi truong $CI_ENVIRONMENT_SLUG"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG

deploy-staging:
  stage: deploy-thu
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - sh ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: https://staging.example.com
  resource_group: staging

deploy-production:
  stage: deploy-that
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - sh ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
    url: https://labflow.example.com
  resource_group: production
  manual_confirmation: "Deploy len PRODUCTION?"</code></pre>
<p><code>deploy.sh</code> là bản tập: "máy chủ" chỉ là một thư mục. Deploy thật qua SSH là <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>. Trên executor docker, thư mục đó mất khi container của job bị xoá; bạn chỉ dùng nó để xem GitLab ghi sổ.</p>
<pre><code class="language-bash">#!/bin/sh
# Bản TẬP: "máy chủ" là một thư mục. Dùng: sh deploy.sh &lt;môi-trường&gt; &lt;phiên-bản&gt;
set -eu
env_name="&#36;{1:?thieu ten moi truong}"
version="&#36;{2:?thieu phien ban}"
dir="&#36;{STATE_DIR:-.state}"
mkdir -p "$dir"
echo "$version" &gt; "$dir/$env_name.version"
echo "$env_name &lt;- $version" | tee -a "$dir/lich-su.log"</code></pre>
<p>Hai dòng cần để ý. <code>"$CI_COMMIT_SHA"</code>: job deploy đúng phiên bản của commit tạo ra pipeline, không deploy "bản mới nhất". <code>resource_group: production</code>: tại một thời điểm chỉ một job của nhóm này được chạy, kể cả khác pipeline; job sau phải chờ. Thứ tự lấy job đang chờ mặc định là <code>unordered</code> (không bảo đảm thứ tự); đổi được qua API (<code>oldest_first</code>, <code>newest_first</code>, <code>newest_ready_first</code>).</p>
<p>cuongthai.com đã trả giá cho chuyện này: ngày 03/07/2026 hai quy trình deploy tự chạy khi push đua nhau, feed trả lỗi 500 vì schema đi sau ảnh mới; ngày 06/07/2026 lại đua, container backend chết với mã 137. <code>resource_group</code> xếp hàng các job, nhưng không tự sửa thứ tự "migrate rồi tráo" trong script của bạn.</p>

<p>Trước khi push, mô phỏng xem mỗi loại pipeline có job nào. Tệp <code>01-pipeline.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG phần rules / when / allow_failure trên chính env.gitlab-ci.yml.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when, allow_failure)');
const ci = yaml.load(readFileSync(new URL('env.gitlab-ci.yml', import.meta.url), 'utf8'));
const RESERVED = ['workflow', 'stages', 'default'];

// chỉ hiểu đúng một dạng điều kiện: $A == "chuỗi" hoặc $A == $B
const match = (expr, vars) =&gt; {
  const [left, right] = expr.split(' == ').map((s) =&gt; s.trim());
  const value = (t) =&gt; (t.startsWith('$') ? vars[t.slice(1)] : t.slice(1, -1));
  return value(left) !== undefined &amp;&amp; value(left) === value(right);
};

function jobsOf(vars, config = ci) {
  const out = [];
  for (const [name, job] of Object.entries(config)) {
    if (RESERVED.includes(name)) continue;
    const rule = job.rules.find((r) =&gt; match(r.if, vars));
    if (!rule) continue;
    const when = rule.when ?? job.when ?? 'on_success';
    const manualInRules = rule.when === 'manual';
    const allow = rule.allow_failure ?? job.allow_failure ?? (when === 'manual' &amp;&amp; !manualInRules);
    out.push({ name, stage: ci.stages.indexOf(job.stage), when, allow, env: job.environment.name });
  }
  return out;
}

const cases = {
  'merge request': { CI_PIPELINE_SOURCE: 'merge_request_event', CI_DEFAULT_BRANCH: 'main' },
  'push main': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main', CI_DEFAULT_BRANCH: 'main' },
};
for (const [title, vars] of Object.entries(cases)) {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  const jobs = jobsOf(vars).sort((a, b) =&gt; a.stage - b.stage);
  for (const j of jobs) {
    const kind = j.when !== 'manual' ? 'tự chạy' : j.allow ? 'bấm tay, tuỳ chọn' : 'bấm tay, CHẶN';
    console.log(&#96;&#36;{j.name.padEnd(18)} &#36;{kind.padEnd(18)} -&gt; &#36;{j.env}&#96;);
  }
  const blocked = jobs.some((j) =&gt; j.when === 'manual' &amp;&amp; !j.allow);
  console.log(&#96;trạng thái khi job tự chạy đã xanh: &#36;{blocked ? 'blocked' : 'passed'}&#96;);
}

console.log('&#92;n== cùng job production, đổi chỗ viết when: manual');
// bỏ when và allow_failure đang ghi trong tệp để lộ giá trị MẶC ĐỊNH
const { when, allow_failure, rules, ...base } = ci['deploy-production'];
const conditions = rules.map((r) =&gt; ({ if: r.if }));
const variants = {
  'when: manual trong rules': { ...base, rules: conditions.map((r) =&gt; ({ ...r, when: 'manual' })) },
  'when: manual ở cấp job': { ...base, when: 'manual', rules: conditions },
};
for (const [label, job] of Object.entries(variants)) {
  const [j] = jobsOf(cases['push main'], { stages: ci.stages, 'deploy-production': job });
  console.log(&#96;&#36;{label.padEnd(26)} allow_failure mặc định &#36;{String(j.allow).padEnd(5)} -&gt; pipeline &#36;{j.allow ? 'passed dù CHƯA deploy' : 'blocked'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-pipeline.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (rules, when, allow_failure)

== merge request
deploy-review      tự chạy            -&gt; review/$CI_COMMIT_REF_SLUG
stop-review        bấm tay, tuỳ chọn  -&gt; review/$CI_COMMIT_REF_SLUG
trạng thái khi job tự chạy đã xanh: passed

== push main
deploy-staging     tự chạy            -&gt; staging
deploy-production  bấm tay, CHẶN      -&gt; production
trạng thái khi job tự chạy đã xanh: blocked

== cùng job production, đổi chỗ viết when: manual
when: manual trong rules   allow_failure mặc định false -&gt; pipeline blocked
when: manual ở cấp job     allow_failure mặc định true  -&gt; pipeline passed dù CHƯA deploy</div>
<p>Khối cuối cũng tính bằng <code>jobsOf()</code>, trên hai biến thể của <code>deploy-production</code> đã <strong>bỏ</strong> <code>when</code> và <code>allow_failure</code> ghi sẵn trong tệp, để thấy giá trị mặc định. Vì vậy sửa <code>allow_failure</code> trong YAML làm đổi khối "push main", còn khối cuối giữ nguyên.</p>
<p>Mô phỏng chỉ hiểu điều kiện dạng <code>==</code>, và bỏ qua quyền người dùng, runner, <code>needs</code>, <code>workflow:rules</code>. Kết quả thật phải xem trên GitLab.</p>

<h3>5. Ai được bấm? Free, Premium và protected environment</h3>
<p>Ở mọi gói: muốn chạy job manual, bạn phải có quyền <strong>merge vào nhánh</strong> của pipeline đó. Nghĩa là bảo vệ nhánh <code>main</code> cũng là bảo vệ nút deploy.</p>
<p>Protected environment và deployment approvals (phê duyệt triển khai) là tính năng <strong>Premium và Ultimate</strong>, gói Free không có. Cấu hình ở <strong>Settings → CI/CD → Protected environments</strong>; cần vai trò Maintainer.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mọi gói</span><span class="lz-v">Nhánh được bảo vệ: ai được merge thì mới bấm được job manual trên nhánh đó.</span></div>
<div class="lz-layer"><span class="lz-k">Mọi gói</span><span class="lz-v">Biến Protected: chỉ có trong pipeline của nhánh/tag được bảo vệ (bài 7.4).</span></div>
<div class="lz-layer"><span class="lz-k">Premium+</span><span class="lz-v">Protected environment: danh sách "Allowed to deploy"; người ngoài danh sách (trừ quản trị viên) không chạy được job.</span></div>
<div class="lz-layer"><span class="lz-k">Premium+</span><span class="lz-v">Approvals: đủ số người duyệt mới mở khoá; mặc định người kích hoạt pipeline không tự duyệt được.</span></div>
</div>
<p>Một chi tiết hay làm người mới bối rối: duyệt xong <strong>job không tự chạy</strong>, vẫn phải có người bấm chạy. Người duyệt vào Operate → Environments, mở deployment và chọn Approve hoặc Reject.</p>
<p>Biến CI/CD còn giới hạn được theo environment scope (phạm vi môi trường): <code>production</code> hoặc <code>review/*</code>. Đây là cách đưa đúng chuỗi kết nối cho đúng môi trường. Nhưng đừng coi đó là hàng rào duy nhất: người sửa được <code>.gitlab-ci.yml</code> trên nhánh có thể tự khai <code>environment: production</code>. Bí mật production phải vừa đúng scope vừa <strong>Protected</strong>. Xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</p>

<h3>6. Review app — mỗi merge request một bản chạy thử</h3>
<p>Review app là environment tên động: <code>review/$CI_COMMIT_REF_SLUG</code> (slug là tên nhánh đã đổi cho an toàn trong URL). Người review không cần kéo code về máy, chỉ bấm link trên MR. Ghép đôi hai job:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">deploy-review</div><div class="lz-nsub">Dựng bản thử; khai on_stop: stop-review và auto_stop_in.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">stop-review</div><div class="lz-nsub">Cùng environment:name, action: stop. Việc của script: xoá container, CSDL tạm, DNS.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ai gọi stop?</div><div class="lz-nsub">Gộp hoặc xoá nhánh, hết auto_stop_in, hoặc người bấm nút Stop.</div></div></div>
</div>
<p>Các điều kiện theo tài liệu: hai job có cùng <code>rules</code> (cùng điều kiện <code>if</code>; job stop chỉ thêm <code>when: manual</code> và <code>allow_failure: true</code>); job stop đặt cùng stage với job deploy (stage muộn hơn có thể không chạy được); muốn nút Stop trên giao diện hoạt động đúng thì hai job cùng <code>resource_group</code>. <code>GIT_STRATEGY: none</code> bảo runner đừng lấy code: tài liệu khuyên khi bạn không dùng merge request pipeline; bài đặt luôn để job stop không phụ thuộc nhánh còn hay mất. Đổi lại, job stop không gọi được tệp nào trong repo.</p>
<p>Mỗi lần deploy lại, đồng hồ <code>auto_stop_in</code> đặt lại từ đầu. GitLab quét việc hết hạn theo chu kỳ khoảng một giờ nên giờ tắt thật có thể trễ. Tệp <code>03-vong-doi.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG vòng đời environment review/*.
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/environments (stop) và /ci/yaml (auto_stop_in)');
const TTL = 48; // auto_stop_in: 2 days, tính bằng giờ
const envs = new Map();

function apply({ h, type, branch }) {
  const name = &#96;review/&#36;{branch}&#96;;
  const env = envs.get(name);
  if (type === 'deploy') {
    envs.set(name, { state: 'available', stopAt: h + TTL });
    return &#96;&#36;{!env ? 'tạo' : env.state === 'stopped' ? 'bật lại' : 'cập nhật'} &#36;{name}, hẹn tắt ở giờ &#36;{h + TTL}&#96;;
  }
  if (type === 'branch-deleted' &amp;&amp; env?.state === 'available') {
    env.state = 'stopped';
    return &#96;nhánh bị xoá -&gt; tắt &#36;{name} (chạy job on_stop)&#96;;
  }
  return &#96;&#36;{name}: không đổi&#96;;
}

function tick(h) {
  for (const [name, env] of envs) {
    if (env.state === 'available' &amp;&amp; h &gt;= env.stopAt) {
      env.state = 'stopped';
      console.log(&#96;giờ &#36;{String(env.stopAt).padStart(3)}  hết auto_stop_in -&gt; tắt &#36;{name}&#96;);
    }
  }
}

const events = [
  { h: 0, type: 'deploy', branch: 'dat-phong' },
  { h: 1, type: 'deploy', branch: 'bo-quen' },
  { h: 30, type: 'deploy', branch: 'dat-phong' },
  { h: 60, type: 'branch-deleted', branch: 'dat-phong' },
  { h: 90, type: 'deploy', branch: 'bo-quen' },
];
for (const e of events) {
  tick(e.h);
  console.log(&#96;giờ &#36;{String(e.h).padStart(3)}  &#36;{apply(e)}&#96;);
}
tick(200);
console.log('&#92;ncòn chạy:', [...envs].filter(([, e]) =&gt; e.state === 'available').length);</code></pre>
<pre><code class="language-bash">node 03-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/environments (stop) và /ci/yaml (auto_stop_in)
giờ   0  tạo review/dat-phong, hẹn tắt ở giờ 48
giờ   1  tạo review/bo-quen, hẹn tắt ở giờ 49
giờ  30  cập nhật review/dat-phong, hẹn tắt ở giờ 78
giờ  49  hết auto_stop_in -&gt; tắt review/bo-quen
giờ  60  nhánh bị xoá -&gt; tắt review/dat-phong (chạy job on_stop)
giờ  90  bật lại review/bo-quen, hẹn tắt ở giờ 138
giờ 138  hết auto_stop_in -&gt; tắt review/bo-quen

còn chạy: 0</div>
<p>Nhánh <code>bo-quen</code> không ai xoá vẫn được tắt nhờ hạn giờ. Không có <code>auto_stop_in</code>, nó nằm đó ăn RAM mãi.</p>
<p>Review app thật còn cần: job build ảnh chạy cả trong MR pipeline (job <code>build-image</code> của bài 8.1 mới chạy cho main và tag), một DNS ký tự đại diện (<code>*.review…</code>), và một CSDL <strong>riêng, dữ liệu giả</strong>.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Job review chạy code của chính MR. Người mở MR sửa được code và cả tệp CI, nên in ra được mọi biến mà pipeline đó nhận. Đừng cho pipeline review bất kỳ bí mật production nào. Codecov (2021) cho thấy mã chạy trong CI có thể gửi biến môi trường ra ngoài. Còn chuyện nhầm môi trường thì cuongthai.com đã gặp: ngày 10/10/2026 chạy test ở máy cá nhân với khoá R2 thật làm rác nằm trên bucket production (dọn tay 98 tệp), và một lượt chạy tự động gửi email thật ra ngoài. Cách phòng: khoá riêng cho từng môi trường, và môi trường không phải production dùng "hộp cát".</p></div>

<h3>7. Lùi bản: deploy lại commit trước</h3>
<p>Trong Operate → Environments, mở môi trường. Có hai nút khác nhau:</p>
<table>
<thead><tr><th>Nút</th><th>Làm gì</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>Re-deploy to environment</td><td>Chạy lại lần deploy đó</td><td>Deploy hỏng vì lỗi tạm thời (mạng, đĩa đã dọn)</td></tr>
<tr><td>Rollback environment (cạnh một lần thành công trước đây)</td><td>Tạo deployment mới, job mới, trỏ về commit cũ</td><td>Bản mới có lỗi, cần quay về</td></tr>
</tbody>
</table>
<p>Lùi trong GitLab <strong>không phải tua ngược máy chủ</strong>. Nó chạy lại <code>script</code> của job deploy với code của commit cũ. Hệ quả:</p>
<ul>
<li>Chỉ job deploy chạy. Job build trước đó không tự chạy lại; nếu deploy cần artifact đã hết hạn thì job hỏng.</li>
<li>Ảnh tag theo SHA cũ phải còn trong registry (nhớ cleanup policy của bài 8.1).</li>
<li>Script của commit cũ có lỗi thì lùi cũng chạy đúng lỗi đó.</li>
<li>CSDL không được lùi theo. Xem lại cách mở rộng rồi thu hẹp schema ở GitHub Actions 9.3.</li>
</ul>
<p>Còn một cài đặt ở <strong>Settings → CI/CD → General pipelines</strong>: "Prevent outdated deployment jobs" làm job deploy cũ hơn bị fail khi khởi động, tránh bản cũ đè bản mới. Ô đi kèm "Allow job retries for rollback deployments" quyết định có được chạy lại job cũ để lùi không. Khi bật chốt này, nút rollback có thể bị ẩn hoặc mờ. Hãy mở trang đó xem project đang đặt thế nào <em>trước</em> khi có sự cố.</p>

<p>Tập lùi ngay trên máy bạn. Chép script smoke của bài 0.1 vào thư mục bài (<code>cp đường-dẫn-repo/ci/smoke.sh smoke.sh</code>). <code>02-deploy-lui.mjs</code> bật một server ở cổng 20400 đóng vai staging; bản <code>c3</code> cố ý thiếu một route:</p>
<pre><code class="language-javascript">// Chạy THẬT: deploy.sh + smoke.sh (của bài 0.1) trước một server Node đóng vai "máy staging".
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const here = fileURLToPath(new URL('.', import.meta.url));
const STATE_DIR = fileURLToPath(new URL('./.state', import.meta.url));
rmSync(STATE_DIR, { recursive: true, force: true });
const current = () =&gt; readFileSync(&#96;&#36;{STATE_DIR}/staging.version&#96;, 'utf8').trim();

// bản c3 dựng dở: thiếu route /api/phong
const server = http.createServer((req, res) =&gt; {
  const path = new URL(req.url, 'http://x').pathname;
  const ok = path === '/health' || path === '/api/trung' || (path === '/api/phong' &amp;&amp; current() !== 'c3');
  res.writeHead(ok ? 200 : 404, { 'content-type': 'application/json', connection: 'close' });
  res.end(JSON.stringify({ version: current() }));
});
const timer = setTimeout(() =&gt; process.exit(1), 15000);

async function deployJob(version, label) {
  console.log(&#96;&#92;n== &#36;{label}&#96;);
  const env = { ...process.env, STATE_DIR };
  process.stdout.write((await run('sh', [&#96;&#36;{here}deploy.sh&#96;, 'staging', version], { env })).stdout);
  try {
    const r = await run('bash', [&#96;&#36;{here}smoke.sh&#96;, 'http://127.0.0.1:20400']);
    process.stdout.write(r.stdout);
    console.log('job: success');
  } catch (e) {
    process.stdout.write(e.stdout);
    console.log(&#96;job: failed (exit &#36;{e.code}) — máy chủ VẪN đang chạy &#36;{current()}&#96;);
  }
}

await new Promise((ok) =&gt; server.listen(20400, '127.0.0.1', ok));
try {
  await deployJob('c1', 'pipeline của commit c1');
  await deployJob('c2', 'pipeline của commit c2');
  await deployJob('c3', 'pipeline của commit c3 (bản dựng dở)');
  await deployJob('c2', 'lùi: chạy lại job deploy với commit c2');
  console.log('&#92;n== sổ lịch sử trên "máy chủ"');
  process.stdout.write(readFileSync(&#96;&#36;{STATE_DIR}/lich-su.log&#96;, 'utf8'));
} finally {
  server.close();
  clearTimeout(timer);
}</code></pre>
<pre><code class="language-bash">node 02-deploy-lui.mjs</code></pre>
<div class="out">
== pipeline của commit c1
staging &lt;- c1
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
job: success

== pipeline của commit c2
staging &lt;- c2
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
job: success

== pipeline của commit c3 (bản dựng dở)
staging &lt;- c3
200 /health
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG
job: failed (exit 1) — máy chủ VẪN đang chạy c3

== lùi: chạy lại job deploy với commit c2
staging &lt;- c2
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
job: success

== sổ lịch sử trên "máy chủ"
staging &lt;- c1
staging &lt;- c2
staging &lt;- c3
staging &lt;- c2</div>
<p>Đọc dòng <code>job: failed</code>: job đỏ nhưng máy chủ <strong>vẫn đang chạy c3</strong>. Smoke test (kiểm nhanh sau deploy) chỉ báo hỏng, không tự lùi. Muốn tự lùi thì phải viết nhánh đó vào script, hoặc người trực bấm nút. cuongthai.com có cửa kiểm này sau lần ngày 02/07/2026 production chạy một bản dựng dở và route <code>/api/v1/gifs</code> trả 404.</p>

<h3>8. Soát tệp CI trước khi push</h3>
<p><code>xau.gitlab-ci.yml</code> là tệp cố ý sai:</p>
<pre><code class="language-yaml">stages: [deploy-thu, deploy-that]

deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    on_stop: stop-review

stop-review:
  stage: deploy-that
  when: manual
  script:
    - echo "xoa"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop

deploy-production:
  stage: deploy-that
  when: manual
  script:
    - sh ci/deploy.sh production latest
  environment:
    name: production</code></pre>
<pre><code class="language-javascript">// Đọc tệp CI bằng js-yaml rồi soát luật của bài (KHÔNG phải CI Lint), sau đó shellcheck thật.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

// cổng bấm tay: rule ghi đủ when: manual và allow_failure: false
const isGate = (r) =&gt; r.when === 'manual' &amp;&amp; r.allow_failure === false;
// điều kiện của rules, không tính when / allow_failure (job stop được khác ở hai khoá này)
const conditions = (job) =&gt;
  JSON.stringify((job.rules ?? []).map(({ when, allow_failure, ...rest }) =&gt; ({ ...rest, never: when === 'never' })));

for (const file of ['env.gitlab-ci.yml', 'xau.gitlab-ci.yml']) {
  const ci = yaml.load(readFileSync(new URL(file, import.meta.url), 'utf8'));
  const errors = [];
  for (const [name, job] of Object.entries(ci)) {
    const env = job?.environment;
    if (!env) continue;
    if (env.name === 'production') {
      if (!job.resource_group) errors.push(&#96;&#36;{name}: thiếu resource_group&#96;);
      if (job.when === 'manual') errors.push(&#96;&#36;{name}: when: manual ở cấp job, không chặn pipeline&#96;);
      const rules = job.rules ?? [];
      if (!rules.some(isGate) || !rules.every((r) =&gt; isGate(r) || r.when === 'never')) {
        errors.push(&#96;&#36;{name}: thiếu rules có when: manual + allow_failure: false&#96;);
      }
    }
    if (env.on_stop) {
      const stop = ci[env.on_stop];
      if (stop?.environment?.action !== 'stop') errors.push(&#96;&#36;{name}: on_stop không trỏ tới job có action: stop&#96;);
      if (stop &amp;&amp; conditions(stop) !== conditions(job)) errors.push(&#96;&#36;{env.on_stop}: không cùng rules với &#36;{name}&#96;);
      if (stop &amp;&amp; stop.stage !== job.stage) errors.push(&#96;&#36;{env.on_stop}: khác stage với job deploy&#96;);
      if (stop &amp;&amp; stop.variables?.GIT_STRATEGY !== 'none') errors.push(&#96;&#36;{env.on_stop}: thiếu GIT_STRATEGY: none&#96;);
      if (!job.resource_group || stop?.resource_group !== job.resource_group) errors.push(&#96;&#36;{name}: deploy và stop không chung resource_group&#96;);
      if (!env.auto_stop_in) errors.push(&#96;&#36;{name}: thiếu auto_stop_in&#96;);
    }
    if ((job.script ?? []).some((s) =&gt; /&#92;blatest&#92;b/.test(s))) errors.push(&#96;&#36;{name}: deploy tag latest, không lùi được&#96;);
  }
  console.log(&#96;== &#36;{file} (khoá cấp cao: &#36;{Object.keys(ci).join(', ')})&#96;);
  console.log(errors.length ? errors.map((e) =&gt; &#96;  ✗ &#36;{e}&#96;).join('&#92;n') : '  đạt mọi luật');
}
const here = fileURLToPath(new URL('.', import.meta.url));
execFileSync('shellcheck', ['deploy.sh', 'smoke.sh'], { cwd: here });
console.log('shellcheck deploy.sh smoke.sh: không có cảnh báo');</code></pre>
<pre><code class="language-bash">node 04-soi.mjs</code></pre>
<div class="out">== env.gitlab-ci.yml (khoá cấp cao: workflow, stages, default, deploy-review, stop-review, deploy-staging, deploy-production)
  đạt mọi luật
== xau.gitlab-ci.yml (khoá cấp cao: stages, deploy-review, stop-review, deploy-production)
  ✗ stop-review: không cùng rules với deploy-review
  ✗ stop-review: khác stage với job deploy
  ✗ stop-review: thiếu GIT_STRATEGY: none
  ✗ deploy-review: deploy và stop không chung resource_group
  ✗ deploy-review: thiếu auto_stop_in
  ✗ deploy-production: thiếu resource_group
  ✗ deploy-production: when: manual ở cấp job, không chặn pipeline
  ✗ deploy-production: thiếu rules có when: manual + allow_failure: false
  ✗ deploy-production: deploy tag latest, không lùi được
shellcheck deploy.sh smoke.sh: không có cảnh báo</div>
<p>Hai luật đáng đọc kỹ, vì thiếu chúng thì tệp nguy hiểm vẫn lọt:</p>
<ul>
<li><strong>Production phải có cổng bấm tay.</strong> <code>rules</code> phải có <code>when: manual</code> kèm <code>allow_failure: false</code>, và không rule nào khác được cho job chạy (trừ <code>when: never</code>). Chỉ soát "không đặt <code>when: manual</code> ở cấp job" là chưa đủ: xoá luôn dòng đó thì production <strong>tự deploy</strong>.</li>
<li><strong>Deploy và stop cùng <code>rules</code>.</strong> Máy so điều kiện của hai job, bỏ qua <code>when</code> và <code>allow_failure</code>. Job stop không có <code>rules</code> khớp thì có thể vắng mặt trong đúng pipeline đã tạo môi trường.</li>
</ul>
<p>Đây là luật <em>của đội</em> viết thành mã, không phải luật cú pháp của GitLab: tệp xấu vẫn có thể được GitLab chấp nhận. Cú pháp thật kiểm bằng CI Lint ở pipeline editor. <code>shellcheck</code> là công cụ thật, phải cài trước.</p>

<h3>9. Cùng một việc trên ba nền</h3>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins (declarative)</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Đích triển khai và lịch sử</td><td><code>environment:</code></td><td>Không có đối tượng tương đương trong cú pháp declarative cơ bản</td><td><code>environment:</code> và trang Environments</td></tr>
<tr><td>Chờ người bấm</td><td>Required reviewers</td><td><code>input</code></td><td><code>when: manual</code>; approvals (Premium+)</td></tr>
<tr><td>Một deploy mỗi lần</td><td><code>concurrency</code></td><td><code>disableConcurrentBuilds()</code> cho một job</td><td><code>resource_group</code></td></tr>
<tr><td>Bản thử mỗi PR/MR</td><td>Tự dựng</td><td>Tự dựng (multibranch)</td><td>Environment động + <code>on_stop</code></td></tr>
</tbody>
</table>
<p>Bên Jenkins, cổng duyệt trông như sau (không chạy trong bài; máy soạn không có Jenkins; cú pháp theo trang Pipeline Syntax):</p>
<pre><code class="language-text">stage('Deploy production') {
  when {
    beforeInput true
    branch 'main'
  }
  input {
    message 'Deploy PRODUCTION?'
    ok 'Deploy'
    submitter 'release-team'
  }
  agent { label 'deploy' }
  steps {
    sh './ci/deploy.sh production "$GIT_COMMIT"'
  }
}</code></pre>
<p><strong>Điều kiện để đoạn trên chạy:</strong> <code>when { branch 'main' }</code> chỉ có tác dụng trong <strong>Multibranch Pipeline</strong>. Dán vào một Pipeline job thường thì Jenkins không có tên nhánh để so, nên stage bị bỏ qua dù bạn đang ở <code>main</code>.</p>
<p>Cẩn thận một từ trùng tên: <code>environment { }</code> trong Jenkinsfile là <strong>biến môi trường</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>), không phải đích triển khai. <code>input</code> dừng trước khi stage xin agent; nhớ để <code>agent none</code> ở đầu pipeline, nếu không agent chung vẫn bị giữ trong lúc chờ.</p>

<h3>10. Chạy thử trên GitLab của bạn</h3>
<pre><code class="language-bash">cd ~/jgc-lab/labflow    # đổi theo nơi bạn clone
git switch -c thu-environment
mkdir -p ci
cp ../b82/deploy.sh ci/deploy.sh
cp ../b82/env.gitlab-ci.yml .gitlab-ci.yml
git add ci/deploy.sh .gitlab-ci.yml
git commit -m "ci: environments and manual deploy"
git push -u origin thu-environment</code></pre>
<div class="callout warn"><p><strong>Cả mục 10 chưa chạy trong bài (máy soạn không có GitLab Runner)</strong>; dưới đây là điều bạn cần thấy theo tài liệu. Lưu ý: tệp này thay cả pipeline cũ của bạn, hãy giữ bản sao.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở MR</span><span class="lz-d">Deploy review.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gộp, bấm ▶</span><span class="lz-d">Production nhận commit A.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gộp thêm, bấm ▶</span><span class="lz-d">Production nhận commit B.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rollback</span><span class="lz-d">Deployment mới, commit A.</span></div>
</div>
<ol>
<li><strong>Mở MR.</strong> Push nhánh chưa tạo pipeline (vì <code>workflow:rules</code> chỉ nhận MR và main). Mở MR thì <code>deploy-review</code> tự chạy, <code>stop-review</code> chờ bấm, trang Environments có mục <code>review/thu-environment</code>.</li>
<li><strong>Deploy production lần một.</strong> Gộp MR (chọn xoá nhánh): môi trường review chuyển sang đã dừng, pipeline trên main chạy <code>deploy-staging</code> rồi dừng ở <code>blocked</code>. Bấm ▶ ở <code>deploy-production</code>, xác nhận trong hộp "Deploy len PRODUCTION?", đợi job xanh. Ghi lại SHA của commit này, gọi là A.</li>
<li><strong>Deploy lần hai.</strong> Tạo một commit nhỏ bằng các lệnh dưới, mở MR, gộp, rồi bấm ▶ <code>deploy-production</code> của pipeline mới trên main và xác nhận. Production giờ chạy commit B.</li>
</ol>
<pre><code class="language-bash">git switch main
git pull
git switch -c thu-rollback
echo "ban thu hai" &gt; ci/ghi-chu.txt    <span class="tok-comment"># thay đổi nhỏ, chỉ để có commit mới</span>
git add ci/ghi-chu.txt
git commit -m "chore: second deploy"
git push -u origin thu-rollback</code></pre>
<p><strong>4. Lùi thật.</strong> Vào <strong>Operate → Environments → production</strong>. Trong lịch sử, ở dòng của lần deploy A, bấm <strong>Rollback environment</strong> và xác nhận nếu được hỏi. GitLab tạo một job mới; nếu job đó đang chờ ▶ thì bấm. Log của nó phải in <code>production &lt;-</code> kèm SHA của A.</p>
<p>Không thấy nút, hoặc nút bị mờ? Xem <strong>Settings → CI/CD → General pipelines</strong>: ô "Allow job retries for rollback deployments" cần được bật (mục 7).</p>
<div class="callout ok"><p><strong>Đạt khi:</strong> bạn thấy đủ ba loại môi trường (review, staging, production), <em>và</em> lịch sử production có ba deployment theo thứ tự A, B, rồi một deployment <strong>mới</strong> (job ID mới) trỏ về SHA của A.</p></div>

<h3>cuongthai.com: có cần làm vậy không?</h3>
<div class="note-ct"><p>Hiện tại cuongthai.com deploy bằng một script chạy tay trên một VPS, sau khi bỏ deploy-khi-push. "Người bấm nút" là chính chủ web, "một deploy mỗi lần" là thói quen chạy một script. Với một người làm, thế vẫn đủ. <code>environment</code> đáng dùng khi có người thứ hai cần biết "đang chạy bản nào", cần ghi lại ai deploy, hoặc cần chặn hai lượt chồng nhau bằng máy chứ không bằng trí nhớ. Review app trên VPS 6 GB RAM thì phải cân nhắc kỹ: mỗi bản thử là thêm container và CSDL trên đúng máy đang phục vụ người dùng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Phần deploy thường nằm trong template dùng chung, được review như code. Staging tự deploy; production có người duyệt khác người viết, và thường theo lịch phát hành đã báo khách. Bí mật chia theo môi trường; runner deploy production tách riêng (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>). Người mới hay được giao: "thêm <code>environment</code> cho job deploy cũ", "tìm vì sao review app không tắt", "viết hai dòng hướng dẫn lùi vào runbook". Dự án cuối khoá ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-12-2-gitlab">bài 12.2</a> sẽ ghép tất cả lại.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) <code>environment</code> trong GitLab CI để làm gì?</strong><br>Trả lời mẫu: gắn job vào một đích có tên, GitLab ghi lịch sử deployment, hiện link, cho lùi và áp luật bảo vệ. Đào sâu: "vì sao job xanh chưa chắc app đã lên?" (GitLab chỉ ghi sổ theo kết quả job; cần smoke test trong script). Lỗi hay gặp: nói GitLab tự deploy khi khai <code>environment</code>.</p>
<p><strong>2. (Intern/fresher) Làm sao để production phải bấm tay?</strong><br>Trả lời mẫu: <code>rules</code> cho nhánh mặc định với <code>when: manual</code>, <code>allow_failure: false</code>, cộng nhánh được bảo vệ. Đào sâu: "vì sao không đặt ở cấp job?" (mặc định <code>allow_failure: true</code>, pipeline xanh dù chưa deploy). Lỗi hay gặp: nghĩ <code>when: manual</code> là phân quyền.</p>
<p><strong>3. (1–2 năm) Rollback thế nào, khi nào rollback không đủ?</strong><br>Trả lời mẫu: Rollback environment về lần thành công trước, deploy ảnh theo SHA cũ, smoke test lại. Không đủ khi migration không tương thích ngược, ảnh đã bị dọn, hoặc dữ liệu đã bị ghi sai. Đào sâu: "vì sao phải giữ ảnh cũ?" (lùi không build lại). Lỗi hay gặp: nói "git revert là xong" mà bỏ qua CSDL.</p>
<p><strong>4. (3 năm trở lên) Thiết kế review app cho đội 20 người.</strong><br>Trả lời mẫu: environment động, <code>on_stop</code> và <code>auto_stop_in</code>, hạn mức tài nguyên, CSDL tạm với dữ liệu giả, không có bí mật production, cụm hoặc máy tách khỏi production. Đào sâu: "MR từ người không tin cậy thì sao?" (không chạy trên runner có bí mật; cần người xem code trước). Lỗi hay gặp: chỉ nói cách dựng, quên cách tắt.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-pipeline.mjs</code>. Trong <code>env.gitlab-ci.yml</code>, đổi <code>allow_failure: false</code> của <code>deploy-production</code> thành <code>true</code>, đoán trạng thái của "push main", chạy lại, rồi đổi về.</li>
<li>Trong <code>02-deploy-lui.mjs</code>, thêm một lượt <code>await deployJob('c4', 'commit c4');</code> sau lượt lùi; đoán dòng cuối của sổ lịch sử.</li>
<li>Trong <code>03-vong-doi.mjs</code>, đổi <code>TTL</code> thành 24, đoán nhánh <code>dat-phong</code> bị tắt vì lý do nào trước, rồi chạy.</li>
<li>Sửa <code>xau.gitlab-ci.yml</code> cho tới khi <code>04-soi.mjs</code> in "đạt mọi luật" cho cả hai tệp.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 "push main" đổi từ <code>blocked</code> sang <code>passed</code>; bước 2 dòng cuối sổ là <code>staging &lt;- c4</code>; bước 3 bạn giải thích được từng dòng tắt do hết hạn; bước 4 cả hai tệp đạt.</p></div>
<h4>✅ Lời giải (làm xong mới đọc)</h4>
<p><strong>Bước 1.</strong> Rule vẫn là bấm tay nhưng <code>allow_failure: true</code> biến nó thành job tuỳ chọn, nên pipeline <code>passed</code> dù chưa deploy production. Trong YAML, sửa:</p>
<pre><code class="language-yaml">  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: true</code></pre>
<p>Output từ dòng "push main" (nhớ đổi lại <code>false</code> sau khi xem):</p>
<div class="out">== push main
deploy-staging     tự chạy            -&gt; staging
deploy-production  bấm tay, tuỳ chọn  -&gt; production
trạng thái khi job tự chạy đã xanh: passed

== cùng job production, đổi chỗ viết when: manual
when: manual trong rules   allow_failure mặc định false -&gt; pipeline blocked
when: manual ở cấp job     allow_failure mặc định true  -&gt; pipeline passed dù CHƯA deploy</div>
<p><strong>Bước 2.</strong> Thêm một dòng ngay sau lượt lùi:</p>
<pre><code class="language-javascript">  await deployJob('c4', 'commit c4');</code></pre>
<div class="out">== sổ lịch sử trên "máy chủ"
staging &lt;- c1
staging &lt;- c2
staging &lt;- c3
staging &lt;- c2
staging &lt;- c4</div>
<p>Sổ chỉ ghi nối thêm: lượt lùi về c2 là một dòng mới, không xoá dòng c3.</p>
<p><strong>Bước 3.</strong> Sửa thành <code>const TTL = 24;</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/environments (stop) và /ci/yaml (auto_stop_in)
giờ   0  tạo review/dat-phong, hẹn tắt ở giờ 24
giờ   1  tạo review/bo-quen, hẹn tắt ở giờ 25
giờ  24  hết auto_stop_in -&gt; tắt review/dat-phong
giờ  25  hết auto_stop_in -&gt; tắt review/bo-quen
giờ  30  bật lại review/dat-phong, hẹn tắt ở giờ 54
giờ  54  hết auto_stop_in -&gt; tắt review/dat-phong
giờ  60  review/dat-phong: không đổi
giờ  90  bật lại review/bo-quen, hẹn tắt ở giờ 114
giờ 114  hết auto_stop_in -&gt; tắt review/bo-quen

còn chạy: 0</div>
<p><code>dat-phong</code> tắt do hết hạn ở giờ 24 (0 + 24), bật lại khi deploy ở giờ 30, rồi tắt do hết hạn ở giờ 54 (30 + 24). Đến giờ 60 nhánh bị xoá thì môi trường đã tắt sẵn, nên sự kiện đó không đổi gì. <code>bo-quen</code> tắt ở giờ 25 và giờ 114 (90 + 24).</p>
<p><strong>Bước 4.</strong> Một tệp <code>xau.gitlab-ci.yml</code> đã sửa (có thể chép đè):</p>
<pre><code class="language-yaml">stages: [deploy-thu, deploy-that]

deploy-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - sh ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG

stop-review:
  stage: deploy-thu
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - echo "xoa"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG

deploy-production:
  stage: deploy-that
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - sh ci/deploy.sh production "$CI_COMMIT_SHA"
  environment:
    name: production
  resource_group: production</code></pre>
<div class="out">== env.gitlab-ci.yml (khoá cấp cao: workflow, stages, default, deploy-review, stop-review, deploy-staging, deploy-production)
  đạt mọi luật
== xau.gitlab-ci.yml (khoá cấp cao: stages, deploy-review, stop-review, deploy-production)
  đạt mọi luật
shellcheck deploy.sh smoke.sh: không có cảnh báo</div>
<p>Chỗ hay sót: xoá <code>when: manual</code> cấp job của <code>deploy-production</code> mà quên thêm <code>rules</code>; và quên <code>rules</code> cho <code>stop-review</code>. Đạt bộ soát này chưa có nghĩa GitLab chấp nhận tệp: vẫn chạy CI Lint.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">environment (môi trường triển khai)</span><span class="v">Đích có tên mà job deploy vào.</span></div>
<div class="kv"><span class="k">deployment (lần triển khai)</span><span class="v">Bản ghi commit nào, job nào đã vào môi trường.</span></div>
<div class="kv"><span class="k">manual job (job bấm tay)</span><span class="v">Chờ người bấm mới chạy.</span></div>
<div class="kv"><span class="k">protected environment (môi trường được bảo vệ)</span><span class="v">Giới hạn người được deploy; gói Premium trở lên.</span></div>
<div class="kv"><span class="k">rollback (quay lui)</span><span class="v">Deploy lại một commit đã chạy tốt trước đó.</span></div>
<div class="kv"><span class="k">review app (bản chạy thử theo MR)</span><span class="v">Môi trường tạm cho một merge request.</span></div>
<div class="kv"><span class="k">resource_group (nhóm tài nguyên)</span><span class="v">Mỗi lúc chỉ một job trong nhóm được chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>environment:</code> ghi sổ deploy; việc deploy thật vẫn do <code>script</code> làm.</li>
<li><code>when: manual</code> trong <code>rules</code> chặn pipeline, ở cấp job thì không (nếu không ghi <code>allow_failure</code>).</li>
<li>Gói Free dựa vào nhánh và biến được bảo vệ; protected environment và approvals cần Premium trở lên.</li>
<li><code>resource_group</code> ngăn hai deploy chạy cùng lúc.</li>
<li>Lùi là chạy lại job deploy với commit cũ; ảnh cũ và schema tương thích phải còn.</li>
<li>Review app luôn đi kèm <code>on_stop</code>, <code>auto_stop_in</code> và không có bí mật production.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Tên, URL động, tắt môi trường, phạm vi biến.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployments/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployments</span><span class="lc-sub">Re-deploy, rollback và điều kiện của chúng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected environments</span><span class="lc-sub">Ai được deploy (Premium, Ultimate).</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_approvals/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment approvals</span><span class="lc-sub">Số người duyệt, tự duyệt, chạy job sau khi duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_safety/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment safety</span><span class="lc-sub">Chặn deploy cũ đè mới, resource group, bí mật.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/review_apps/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">GitLab — Review apps</span><span class="lc-sub">Bản chạy thử cho mỗi merge request.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Xếp hàng job và các process mode.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">Directive input và when.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Script trong CI bị sửa để lấy biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Deploying to a VPS over SSH from GitLab CI|||8.3 — Deploy lên VPS qua SSH từ GitLab CI",
      slug: "jgc-8-3-deploy-vps",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết job deploy qua SSH của GitLab: khoá trong biến kiểu File, ghim known_hosts, resource_group và khoá trên máy chủ, smoke test đúng commit và lùi bản.",
      content: `${SL('jgc-08-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · SSH deploys, file variables, resource_group</span>
<h2>A deploy job is safe when its SSH key can do only one thing, two deploys never overlap, and the smoke test asks for the exact version just shipped</h2>
<p class="lead">This lesson answers: how do you give GitLab CI an SSH key without leaking it, what stops two deploys from overlapping, and how do you know the server really runs the new version? Afterwards you can write LabFlow's <code>deploy-production</code> job and read SSH errors in a job log.</p>
<p>A first-week internship situation: the deploy job is red with one line, <code>Permission denied (publickey)</code>. Your teammates are busy and ask you to look. The fault may be in the key, the variable, the branch or the server. This lesson shows how to narrow it down.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-3-github-actions-deploy">Deploy VPS 13.3 — deploying from GitHub Actions over SSH</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — safe deploys</a>: CI uses its own SSH key; <code>command="…",restrict</code> in <code>authorized_keys</code> forces that key to run one program only; the server's host key is pinned in <code>known_hosts</code>; the smoke test (a quick check after deploying) verifies the exact version. This lesson does not prove those ideas again. It builds them with GitLab's own tools: file variables, protected variables, <code>resource_group</code>.</p></div>

<p><strong>You need:</strong> the <code>labflow</code> project and the runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; variable rules from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>; images tagged by commit from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>; environments and manual jobs from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>. Create a folder <code>jgc-lab/b83</code> next to the <code>node_modules</code> that has <code>js-yaml</code>; put all files of this lesson flat inside it. The machine needs <code>ssh</code>, <code>ssh-keygen</code>, <code>curl</code> and the server program <code>/usr/sbin/sshd</code> (built into macOS; on Ubuntu/WSL install <code>openssh-server</code>). On Windows, work inside WSL.</p>

<h3>1. Analogy: the key you give a delivery driver</h3>
<p>The VPS is your house. The deploy job is a driver who comes every day. You do not hand over the front-door key. You hand over the key to the <strong>parcel box</strong>: it opens the box, not the house. You also tell the driver to check the house number (host key), to queue if someone else is delivering (<code>resource_group</code>), and to call back and confirm the right item arrived (smoke test).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">GitLab hands out variables</span><span class="lz-d">The runner writes the private key and known_hosts to temporary files, only when branch and environment allow it.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Wait for the group lock</span><span class="lz-d">resource_group: production, one job at a time.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">One SSH command</span><span class="lz-d">Send exactly "deploy &lt;SHA&gt;". The server decides what that means.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Swap on the server</span><span class="lz-d">Under the server's own lock, pull the image by SHA.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Smoke test</span><span class="lz-d">Right version, right routes. If broken, roll back; the job stays red.</span></div>
</div>
<p>The job builds nothing. The image was built and pushed in lesson 8.1; the VPS only pulls it. cuongthai.com works this way too: build on the home machine, the VPS only pulls and swaps, because building on the VPS once got killed by the operating system for running out of RAM (exit code 137).</p>

<h3>2. Create the key and the variables</h3>
<p>Do this once, on a machine you trust. The <strong>private key</strong> is the key; the <strong>public key</strong> is the lock you fit on the server.</p>
<pre><code class="language-bash">ssh-keygen -t ed25519 -N '' -C labflow-ci -f ./labflow-ci    <span class="tok-comment"># no passphrase: a job cannot type one</span>
ssh-keyscan -t ed25519 your-vps.example.com &gt; known_hosts   <span class="tok-comment"># fetch the host key</span>
ssh-keygen -lf known_hosts                                  <span class="tok-comment"># fingerprint to compare</span>
<span class="tok-comment"># on the VPS (opened through a path you already trust): ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no VPS) — on your machine you should see:</strong> two files, <code>labflow-ci</code> and <code>labflow-ci.pub</code>, and one line in <code>known_hosts</code>. <strong>Done when:</strong> the <code>SHA256:…</code> fingerprint on your machine is identical to the one shown on the VPS. <code>your-vps.example.com</code> is a placeholder.</p></div>
<p>On the VPS, create a separate account for deploying and add one line to its <code>authorized_keys</code> (the full VPS setup commands are in section 5). This line is not run in the lesson; the syntax follows the <code>sshd(8)</code> manual page:</p>
<pre><code class="language-text">command="/usr/local/bin/labflow-deploy",restrict ssh-ed25519 AAAA… labflow-ci</code></pre>
<p>Then open <strong>Settings → CI/CD → Variables</strong> in the project and create:</p>
<table>
<thead><tr><th>Key</th><th>Type</th><th>Visibility</th><th>Protected</th><th>Environment scope</th></tr></thead>
<tbody>
<tr><td><code>SSH_PRIVATE_KEY</code></td><td>File</td><td>Visible</td><td>On</td><td><code>production</code></td></tr>
<tr><td><code>SSH_KNOWN_HOSTS</code></td><td>File</td><td>Visible</td><td>On</td><td><code>production</code></td></tr>
<tr><td><code>DEPLOY_HOST</code>, <code>DEPLOY_USER</code></td><td>Variable</td><td>Visible</td><td>On</td><td><code>production</code></td></tr>
<tr><td><code>APP_URL</code></td><td>Variable</td><td>Visible</td><td>Optional</td><td><code>production</code></td></tr>
</tbody>
</table>
<p>If SSH is not on port 22, scan with <code>ssh-keyscan -p &lt;port&gt;</code> and add a <code>DEPLOY_PORT</code> variable.</p>
<p><strong>Why must the SSH key be Visible?</strong> Masked (hidden in logs) requires a single-line value with no spaces, at least 8 characters. An SSH key has several lines, so it cannot be masked. According to the docs, since GitLab 18.3 the default visibility of a new variable is Masked, so you have to change that field. What cannot be masked must be guarded another way: <strong>Protected</strong>, scope, and never <code>cat</code> or <code>tee</code> the key file.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a Protected variable on a branch that is not protected.</strong> A protected variable exists only in pipelines of protected branches or tags. If you loosen <code>rules</code> so the deploy job runs on a branch <code>thu-deploy</code> (not protected), the job sees an empty <code>SSH_PRIVATE_KEY</code>, and newcomers often "fix" it by unticking Protected. Then anyone who can push a branch can take the production key. The right way: deploy production only from a protected <code>main</code>; to experiment, use a staging key and a staging server. With the lesson's YAML unchanged (section 6), the deploy job <em>does not appear at all</em> on <code>thu-deploy</code>; a <code>thieu bien</code> (missing variable) error then usually means <code>main</code> is not protected or the variable has the wrong environment scope.</p></div>

<h3>3. File variables: the job receives a path, not the text</h3>
<p>For a <strong>File</strong> variable, GitLab writes the value to a temporary file, and <code>$SSH_PRIVATE_KEY</code> holds the <em>path</em> to it. So <code>ssh -i "$SSH_PRIVATE_KEY"</code> works directly. The GitLab docs also show <code>ssh-agent</code> (a program that keeps keys in memory):</p>
<pre><code class="language-yaml">before_script:
  - eval $(ssh-agent -s)
  - chmod 400 "$SSH_PRIVATE_KEY"
  - ssh-add "$SSH_PRIVATE_KEY"</code></pre>
<p>(Shortened from GitLab's SSH keys page; not run here.) Both ways are correct. The lesson picks <code>ssh -i</code> because it has fewer moving parts; <code>ssh-agent</code> is handy when several commands such as <code>git</code> or <code>rsync</code> need the key.</p>
<p>A key breaks in a few familiar ways when it goes into a variable. <code>01-khoa-tep.mjs</code> creates a throwaway key and then damages it:</p>
<pre><code class="language-javascript">// REAL run: an SSH key broken in four common ways when put into a CI variable.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'jgc83-'));
try {
  execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'thu', '-f', join(dir, 'goc')]);
  const key = readFileSync(join(dir, 'goc'), 'utf8');
  const cases = [
    ['dung', key, 0o400],
    ['mat-dong-cuoi', key.replace(/&#92;n$/, ''), 0o400],
    ['crlf-tu-windows', key.replaceAll('&#92;n', '&#92;r&#92;n'), 0o400],
    ['quyen-0644', key, 0o644],
  ];
  for (const [name, content, mode] of cases) {
    const file = join(dir, name);
    writeFileSync(file, content);
    chmodSync(file, mode);
    // ssh-keygen -y: read the private key and derive the public one, no network needed
    const r = spawnSync('ssh-keygen', ['-y', '-P', '', '-f', file], { encoding: 'utf8' });
    const why = r.stderr.split('&#92;n').filter((l) =&gt; /^(Load key|Permissions)/.test(l))
      .map((l) =&gt; l.replaceAll(&#96;&#36;{dir}/&#96;, '').trim());
    console.log(&#96;&#36;{name.padEnd(16)} mã thoát &#36;{String(r.status).padEnd(3)} &#36;{why.join(' | ') || 'đọc được'}&#96;);
  }
  // wrong type (Variable): it holds the key CONTENT, but ssh -i wants a PATH
  // nothing listens on port 20449: we only look at what ssh says about the "file name"
  const r = spawnSync('ssh', ['-F', '/dev/null', '-i', key, '-p', '20449', '-o', 'IdentityAgent=none',
    '-o', 'BatchMode=yes', 'x@127.0.0.1', 'true'], { encoding: 'utf8' });
  const leaked = key.trim().split('&#92;n').filter((line) =&gt; r.stderr.includes(line)).length;
  console.log(&#96;&#36;{'bien-kieu-thuong'.padEnd(16)} mã thoát &#36;{r.status} · số dòng của khoá riêng bị in ra log: &#36;{leaked}/&#36;{key.trim().split('&#92;n').length}&#96;);
} finally {
  rmSync(dir, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 01-khoa-tep.mjs</code></pre>
<div class="out">dung             mã thoát 0   đọc được
mat-dong-cuoi    mã thoát 255 Load key "mat-dong-cuoi": invalid format
crlf-tu-windows  mã thoát 255 Load key "crlf-tu-windows": invalid format
quyen-0644       mã thoát 255 Permissions 0644 for 'quyen-0644' are too open. | Load key "quyen-0644": bad permissions
bien-kieu-thuong mã thoát 255 · số dòng của khoá riêng bị in ra log: 7/7</div>
<p>Measured on the authoring machine (macOS arm64, OpenSSH 10.5p1); other versions may word the errors differently. The output lines are in Vietnamese: "đọc được" means readable, and the last line counts how many lines of the private key were printed to the log. Line by line:</p>
<ul>
<li><strong>Last newline lost:</strong> GitLab requires the key value to <em>end with a newline</em>, and its troubleshooting section names exactly this with the message <code>error in libcrypto</code>. The authoring machine says <code>invalid format</code>.</li>
<li><strong>CRLF</strong> (Windows line endings): can happen when the key passes through a Windows editor.</li>
<li><strong>Mode 0644:</strong> if others can read the file, OpenSSH refuses to use it. Hence <code>chmod 400</code>.</li>
<li><strong>Variable type instead of File:</strong> the most dangerous line. <code>ssh -i</code> takes the key text for a file name, then prints that "name" in its warning. All 7 of 7 lines of the private key are in the log. If this happens, treat the key as <strong>leaked</strong>: remove its line from <code>authorized_keys</code>, make a new key, erase the job log, and check the server's SSH login log. <code>chmod</code> handed the key text prints it in its error message too, so the script in section 6 stops this case first.</li>
</ul>
<p>The attacker's view: code running in a job can read every variable the job receives. In 2021, Codecov's Bash Uploader script was altered to send CI environment variables out, and customers had to replace all their CI secrets. So keep the deploy job small: do not download unknown scripts from the internet inside a job that holds the production key.</p>

<h3>4. known_hosts: pin it once, never scan inside the job</h3>
<p><code>known_hosts</code> is the book of "this machine has this key". The GitLab docs say to run <code>ssh-keyscan</code> from a trusted network and store the result as a File variable <code>SSH_KNOWN_HOSTS</code>, and say clearly not to run <code>ssh-keyscan</code> inside the job, because a machine-in-the-middle can offer its own key. The lesson points <code>ssh</code> straight at that file with <code>UserKnownHostsFile</code> and sets <code>StrictHostKeyChecking=yes</code>: a mismatch stops the job. Rebuilding the VPS changes its host key; a red job is correct then — compare the fingerprint and update the variable.</p>

<h3>5. Server side: one key, one verb</h3>
<p>This is <code>nhan-lenh.sh</code>, for the "practice server" on your own machine. sshd forces the CI key to run it; whatever the client asked for is placed in <code>SSH_ORIGINAL_COMMAND</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# PRACTICE server. sshd forces the CI key to run this very file (command="...",restrict).
# A "release" is the file releases/&lt;sha&gt;; the running one is recorded in the file current.
set -eu
state=&#36;{1:?thieu thu muc}
reject() { echo "tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'" &gt;&amp;2; exit 2; }
busy() { echo "dang co lan deploy khac: thoat" &gt;&amp;2; exit 75; }

set -f
# shellcheck disable=SC2086
set -- &#36;{SSH_ORIGINAL_COMMAND:-}
{ [ "$#" -eq 2 ] &amp;&amp; [ "$1" = deploy ]; } || reject
sha=$2
case $sha in *[!0-9a-f]*) reject ;; esac
[ "&#36;{#sha}" -eq 40 ] || reject
[ -f "$state/releases/$sha" ] || { echo "khong co ban $sha" &gt;&amp;2; exit 3; }

# The lock lives ON THE SERVER. Linux has flock; macOS does not, so use mkdir.
if command -v flock &gt;/dev/null 2&gt;&amp;1; then
  exec 9&gt;"$state/lock"
  flock -n 9 || busy
else
  mkdir "$state/lock.d" 2&gt;/dev/null || busy
  trap 'rmdir "$state/lock.d"' EXIT
  trap 'exit 1' HUP INT PIPE TERM
fi

previous=none
[ ! -f "$state/current" ] || previous=$(cat "$state/current")
echo "previous=$previous"

# The swap does NOT write to the SSH connection: a dropped link cannot leave it half done.
{
  sleep "&#36;{SWAP_SECONDS:-1}"
  echo "$sha" &gt; "$state/current.tmp"
  mv "$state/current.tmp" "$state/current"
  echo "$previous -&gt; $sha"
} &gt;&gt; "$state/deploy.log" 2&gt;&amp;1

echo "deployed=$sha"</code></pre>
<p>Three points to read. <strong>One:</strong> the outside string is split and each part is checked; it is never passed to <code>eval</code>. <strong>Two:</strong> the lock against overlapping runs lives on the server, where every deploy path meets. <strong>Three:</strong> the swap section writes its output to <code>deploy.log</code>, not into the SSH connection; section 9 shows why.</p>
<p>The version for a real VPS running Docker Compose is <code>server-docker.sh</code>, installed as <code>/usr/local/bin/labflow-deploy</code>. The VPS logs in to the registry with a <strong>deploy token</strong> (a token tied to the project, not to a person) with the <code>read_registry</code> scope only (read images):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Real VPS running Docker Compose. compose.yaml uses image: &#36;{IMAGE:?}
# /opt/labflow/.env holds ONLY the IMAGE= line; app secrets live in another file (env_file:).
# The VPS ran "docker login" once with a deploy token limited to read_registry.
set -euo pipefail
reject() { echo "tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'" &gt;&amp;2; exit 2; }

read -r verb sha extra &lt;&lt;&lt;"&#36;{SSH_ORIGINAL_COMMAND:-}"
[[ "$verb" == deploy &amp;&amp; -z "$extra" &amp;&amp; "$sha" =~ ^[0-9a-f]{40}$ ]] || reject

cd /opt/labflow
exec 9&gt;.deploy.lock
flock -n 9 || { echo "dang co lan deploy khac: thoat" &gt;&amp;2; exit 75; }

previous=$(sed -n 's/^IMAGE=.*://p' .env)
echo "previous=&#36;{previous:-none}"
repo=$(cat registry-repo)   # e.g. registry.gitlab.com/&lt;group&gt;/labflow

{
  docker pull "$repo:$sha"
  printf 'IMAGE=%s:%s&#92;n' "$repo" "$sha" &gt; .env.tmp
  mv .env.tmp .env
  docker compose up -d --wait --wait-timeout 60
} &gt;&gt; deploy.log 2&gt;&amp;1

echo "deployed=$sha"</code></pre>
<p>The script needs a folder <code>/opt/labflow</code> with <code>compose.yaml</code>, a <code>.env</code> file and a <code>registry-repo</code> file. It <strong>overwrites</strong> <code>.env</code>, so that file may contain only the <code>IMAGE=</code> line; keep application secrets in another file loaded with <code>env_file:</code>. <code>--wait</code> can wait for "healthy" only when the service has a <code>healthcheck</code>. Remember: an account that can call Docker is close to root on that machine, which makes <code>command=</code> and <code>restrict</code> even more important.</p>
<p>A minimal <code>compose.yaml</code>. <code>IMAGE</code> comes from the <code>.env</code> file the script writes; the <code>healthcheck</code> is what makes <code>--wait</code> wait until the app really answers. The Dockerfile from lesson 0.1 already sets <code>HOST=0.0.0.0</code>; repeating it here means an image built some other way will not silently listen inside the container only.</p>
<pre><code class="language-yaml"># /opt/labflow/compose.yaml on the VPS. A minimal sample for server-docker.sh.
services:
  app:
    image: &#36;{IMAGE:?}   # read from /opt/labflow/.env
    restart: unless-stopped
    ports:
      - "3000:3000"   # open on every address of the VPS: practice machine only
    environment:
      HOST: 0.0.0.0   # server.mjs listens on 127.0.0.1 only by default
    healthcheck:   # lets "up --wait" know when the app is healthy
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then((r)=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"]
      interval: 5s
      timeout: 3s
      retries: 10</code></pre>
<p>Port <code>3000</code> is published so the runner can call the smoke test; <code>APP_URL</code> is then <code>http://your-vps.example.com:3000</code>. A real production usually sits behind an HTTPS reverse proxy and publishes only <code>127.0.0.1:3000:3000</code>.</p>

<h4>Preparing the VPS, once</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The deploy account</span><span class="lz-d">No password, allowed to call Docker.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Key and script</span><span class="lz-d">authorized_keys forces the CI key into labflow-deploy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">/opt/labflow</span><span class="lz-d">compose.yaml, .env, registry-repo.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Registry login</span><span class="lz-d">As the deploy account itself.</span></div>
</div>
<p>This assumes an Ubuntu/Debian VPS with Docker Engine and the Compose plugin installed, and an account with <code>sudo</code>. First copy three files to the VPS (with <code>scp</code>, for example): <code>labflow-ci.pub</code> (the <em>public</em> key), <code>server-docker.sh</code> and <code>compose.yaml</code>; run the commands from the folder holding them. Create the deploy token in the project under <strong>Settings → Repository → Deploy tokens</strong>, ticking <code>read_registry</code> only.</p>
<pre><code class="language-bash">sudo adduser --disabled-password --gecos '' deploy          <span class="tok-comment"># a separate account, no password login</span>
sudo usermod -aG docker deploy                              <span class="tok-comment"># may call Docker (close to root)</span>

sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
printf 'command="/usr/local/bin/labflow-deploy",restrict %s&#92;n' "$(cat labflow-ci.pub)" |
  sudo tee /home/deploy/.ssh/authorized_keys &gt; /dev/null
sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys

sudo install -m 755 -o root -g root server-docker.sh /usr/local/bin/labflow-deploy

sudo install -d -m 750 -o deploy -g deploy /opt/labflow     <span class="tok-comment"># writable by deploy: .env, deploy.log, lock</span>
sudo install -m 644 -o root -g root compose.yaml /opt/labflow/compose.yaml
sudo -u deploy touch /opt/labflow/.env                      <span class="tok-comment"># may be empty, but must exist</span>
echo 'registry.gitlab.com/&lt;group&gt;/labflow' | sudo -u deploy tee /opt/labflow/registry-repo

sudo -u deploy -H docker login registry.gitlab.com -u '&lt;deploy-token-username&gt;'   <span class="tok-comment"># paste the token at the password prompt</span></code></pre>
<p>If your registry is not <code>registry.gitlab.com</code> (self-managed GitLab), change both places. <code>-H</code> stores the login in <code>deploy</code>'s home folder; log in as another account and <code>docker pull</code> is refused at deploy time.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine runs no Docker and has no VPS): <code>compose.yaml</code>, the VPS setup commands and <code>server-docker.sh</code>. On your machine you should see:</strong> running <code>sudo -u deploy -H env SSH_ORIGINAL_COMMAND="deploy &lt;a SHA that exists in the registry&gt;" /usr/local/bin/labflow-deploy</code> by hand (the image is in the registry once <code>build-image</code> from section 11 has run) prints <code>previous=</code> then <code>deployed=</code>; <code>sudo docker compose --project-directory /opt/labflow ps</code> shows an image with that SHA. Of these, only <code>server-docker.sh</code> was checked, with <code>shellcheck</code>. <strong>Done when:</strong> sending <code>deploy latest</code> is rejected with code 2.</p></div>

<h3>6. The job in .gitlab-ci.yml</h3>
<p>File <code>ssh.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, deploy]

default:
  image: node:22-bookworm-slim
  tags: [jgc-lab]

test:
  stage: test
  interruptible: true
  script:
    - ./ci/test.sh

deploy-production:
  stage: deploy
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 10 minutes
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh</code></pre>
<table>
<thead><tr><th>Line</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>environment: name: production</code></td><td>Records the deployment, and is what makes variables scoped to <code>production</code> reach the job.</td></tr>
<tr><td><code>resource_group: production</code></td><td>One job of the group runs at a time, even across pipelines.</td></tr>
<tr><td><code>interruptible: false</code></td><td>False is already the default; written so nobody changes it by accident. The <code>test</code> job may be cancelled.</td></tr>
<tr><td><code>timeout: 10 minutes</code></td><td>A hung SSH must not hold the group lock forever. Cannot exceed the runner's timeout.</td></tr>
<tr><td>No <code>retry</code></td><td>Default 0. When a deploy fails, a person reads the log first; the machine does not press again.</td></tr>
</tbody>
</table>
<p>According to the docs, <code>interruptible</code> is about cancelling a job when a newer pipeline appears on the same ref (Auto-cancel redundant pipelines). It does not stop a person from pressing Cancel.</p>
<p>The work is in <code>ssh-deploy.sh</code>, a script that also runs outside GitLab. That is where you can test without pushing:</p>
<pre><code class="language-bash">#!/bin/sh
# Runs in the deploy job. SSH_PRIVATE_KEY and SSH_KNOWN_HOSTS are File variables.
set -eu
: "&#36;{SSH_PRIVATE_KEY:?thieu bien: nhanh chua protected hoac sai environment scope}"
: "&#36;{SSH_KNOWN_HOSTS:?thieu bien}"
: "&#36;{DEPLOY_HOST:?thieu bien}" "&#36;{DEPLOY_USER:?thieu bien}"
: "&#36;{APP_URL:?thieu bien}" "&#36;{CI_COMMIT_SHA:?thieu bien}"
# Catch a wrongly typed variable BEFORE chmod: its error would print the whole key.
[ -f "$SSH_PRIVATE_KEY" ] || { echo "SSH_PRIVATE_KEY phai la bien kieu File" &gt;&amp;2; exit 1; }
here=$(dirname "$0")

chmod 400 "$SSH_PRIVATE_KEY"

remote() {
  ssh -F /dev/null -i "$SSH_PRIVATE_KEY" -p "&#36;{DEPLOY_PORT:-22}" &#92;
    -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes &#92;
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" &#92;
    -o GlobalKnownHostsFile=/dev/null -o ConnectTimeout=10 &#92;
    "$DEPLOY_USER@$DEPLOY_HOST" "$1"
}

status=0
answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?
echo "$answer"
previous=$(echo "$answer" | sed -n 's/^previous=//p')

if [ "$status" -eq 0 ] &amp;&amp; sh "$here/smoke-ban.sh" "$APP_URL" "$CI_COMMIT_SHA"; then
  exit 0
fi

if [ -n "$previous" ] &amp;&amp; [ "$previous" != none ]; then
  echo "== deploy hong: lui ve $previous"
  remote "deploy $previous"
  sh "$here/smoke-ban.sh" "$APP_URL" "$previous" || echo "LUI CUNG HONG: goi nguoi truc"
fi
[ "$status" -eq 0 ] || exit "$status"
exit 1</code></pre>
<p>The <code>[ -f "$SSH_PRIVATE_KEY" ]</code> line comes before <code>chmod</code> because a variable wrongly created as type Variable holds the key text, not a path, and <code>chmod</code> would print that whole "file name" in its error message in the log (tried on the authoring machine with a throwaway key: all 7 of 7 lines); the script stops first, with a message that does not contain the value.</p>
<p><code>$CI_COMMIT_SHA</code> is fixed when the pipeline is created. Do not deploy "the latest". cuongthai.com had a bug of the same family: on 23/09/2026 the deploy script pushed <code>HEAD</code> <em>as of push time</em> instead of the commit it had deployed, so 26 undeployed commits reached GitHub. The fix was to pin the SHA right at the start.</p>

<h3>7. Smoke test: ask for the right version, then the right routes</h3>
<pre><code class="language-bash">#!/bin/sh
# Usage: sh smoke-ban.sh &lt;BASE_URL&gt; &lt;expected SHA&gt;
set -eu
base=&#36;{1:?thieu URL}
want=&#36;{2:?thieu SHA}

try=0
until curl -fsS --max-time 3 "$base/health" 2&gt;/dev/null | grep -q "&#92;"version&#92;":&#92;"$want&#92;""; do
  try=$((try + 1))
  if [ "$try" -ge "&#36;{SMOKE_TRIES:-15}" ]; then
    echo "SMOKE HONG: /health khong bao dung ban $want"
    exit 1
  fi
  sleep "&#36;{SMOKE_WAIT:-2}"
done
echo "200 /health dung ban"

bad=0
for path in /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$path" || true)
  echo "$code $path"
  [ "$code" = 200 ] || bad=1
done
[ "$bad" -eq 0 ] || { echo "SMOKE HONG: route cot loi"; exit 1; }
echo "SMOKE OK"</code></pre>
<p>The first loop waits until <code>/health</code> reports <strong>exactly the SHA just deployed</strong>, with a maximum number of tries. "Returns 200" is not enough: the old version also returns 200. The second loop calls two core routes with GET, writing no test data into production. cuongthai.com added its 404-route gate after 02/07/2026, when production ran a half-built version missing the <code>/api/v1/gifs</code> route.</p>
<p><strong>Your app must be able to report its version. This step is mandatory:</strong> LabFlow's <code>/health</code> from lesson 0.1 returns only <code>{"ok":true}</code>, so without it the smoke test is always red. The SHA travels: build job → build argument → environment variable in the image → <code>/health</code>. Change all <strong>three places</strong>:</p>
<pre><code class="language-javascript">// src/server.mjs: replace the old /health line
if (url.pathname === '/health') return tra(200, { ok: true, version: process.env.APP_VERSION ?? 'dev' });</code></pre>
<pre><code class="language-text"># Dockerfile: add these two lines, before the CMD line
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION</code></pre>
<pre><code class="language-bash"># in lesson 8.1's build-image job: replace the docker build line
docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .</code></pre>
<p>For example with commit <code>3f9c…</code>: the build job passes <code>APP_VERSION=3f9c…</code>, the image remembers it, and <code>/health</code> returns <code>{"ok":true,"version":"3f9c…"}</code>. Run outside Docker without the variable and you see <code>"version":"dev"</code>. Without <code>--build-arg</code> the image also carries <code>dev</code>, and the smoke test is red.</p>
<p>Now run the whole path without a VPS. <code>may-tap.mjs</code> starts a temporary <code>sshd</code> on port 20410 and an app on port 20420, listening on 127.0.0.1 only, without touching <code>~/.ssh</code>:</p>
<pre><code class="language-javascript">// "Practice VPS" on your own machine: temporary sshd (port 20410) + app (port 20420).
// No root, does not touch ~/.ssh, listens on 127.0.0.1 only.
import http from 'node:http';
import { spawn, execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
export const sleep = (ms) =&gt; new Promise((ok) =&gt; setTimeout(ok, ms));
export const here = fileURLToPath(new URL('.', import.meta.url));
export const sha = (name) =&gt; createHash('sha1').update(name).digest('hex');

export async function startLab(releases) {
  const dir = mkdtempSync(join(tmpdir(), 'jgc83-'));
  const p = (f) =&gt; join(dir, f);
  mkdirSync(p('releases'));
  for (const [name, health] of Object.entries(releases)) writeFileSync(p(&#96;releases/&#36;{sha(name)}&#96;), health);
  for (const key of ['host', 'ci']) execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', key, '-f', p(key)]);
  copyFileSync(join(here, 'nhan-lenh.sh'), p('nhan-lenh.sh'));
  writeFileSync(p('authorized_keys'), &#96;command="/bin/sh &#36;{p('nhan-lenh.sh')} &#36;{dir}",restrict &#36;{readFileSync(p('ci.pub'), 'utf8')}&#96;);
  const hostPub = readFileSync(p('host.pub'), 'utf8').split(' ').slice(0, 2).join(' ');
  writeFileSync(p('known_hosts'), &#96;[127.0.0.1]:20410 &#36;{hostPub}&#92;n&#96;);
  writeFileSync(p('sshd_config'), [
    'Port 20410', 'ListenAddress 127.0.0.1', &#96;HostKey &#36;{p('host')}&#96;,
    &#96;AuthorizedKeysFile &#36;{p('authorized_keys')}&#96;, &#96;PidFile &#36;{p('sshd.pid')}&#96;,
    'StrictModes no', 'UsePAM no', 'PasswordAuthentication no', 'KbdInteractiveAuthentication no', '',
  ].join('&#92;n'));

  const current = () =&gt; { try { return readFileSync(p('current'), 'utf8').trim(); } catch { return 'none'; } };
  const app = http.createServer((req, res) =&gt; {
    const path = new URL(req.url, 'http://x').pathname;
    const broken = path === '/api/phong' &amp;&amp; current() !== 'none'
      &amp;&amp; readFileSync(p(&#96;releases/&#36;{current()}&#96;), 'utf8') === 'thieu-route';
    const ok = !broken &amp;&amp; ['/health', '/api/phong', '/api/trung'].includes(path);
    res.writeHead(ok ? 200 : 404, { 'content-type': 'application/json', connection: 'close' });
    res.end(JSON.stringify({ version: current() }));
  });
  await new Promise((ok) =&gt; app.listen(20420, '127.0.0.1', ok));
  const sshd = spawn('/usr/sbin/sshd', ['-D', '-e', '-f', p('sshd_config')], { stdio: 'ignore' });
  await sleep(700);

  // Exactly the variables a GitLab job would receive
  const env = {
    PATH: process.env.PATH,
    SSH_PRIVATE_KEY: p('ci'), SSH_KNOWN_HOSTS: p('known_hosts'),
    DEPLOY_HOST: '127.0.0.1', DEPLOY_PORT: '20410', DEPLOY_USER: userInfo().username,
    APP_URL: 'http://127.0.0.1:20420', SMOKE_TRIES: '3', SMOKE_WAIT: '1',
  };
  // hide this machine's account name and temporary paths when printing
  const clean = (s) =&gt; s.replaceAll(dir, '&lt;tam&gt;').replaceAll(here, 'ci/').replaceAll(&#96;&#36;{userInfo().username}@&#96;, 'deploy@').replaceAll('&#92;r', '');
  const sh = async (file, args = [], extra = {}) =&gt; {
    try {
      const r = await run(file, args, { env: { ...env, ...extra }, timeout: 15000 });
      return { code: 0, text: clean(r.stdout + r.stderr) };
    } catch (e) {
      return { code: e.code, text: clean((e.stdout ?? '') + (e.stderr ?? '')) };
    }
  };
  const sshArgs = (command, knownHosts = env.SSH_KNOWN_HOSTS) =&gt; [
    '-F', '/dev/null', '-i', env.SSH_PRIVATE_KEY, '-p', env.DEPLOY_PORT,
    '-o', 'IdentitiesOnly=yes', '-o', 'IdentityAgent=none', '-o', 'BatchMode=yes',
    '-o', 'StrictHostKeyChecking=yes', '-o', &#96;UserKnownHostsFile=&#36;{knownHosts}&#96;,
    '-o', 'GlobalKnownHostsFile=/dev/null', &#96;&#36;{env.DEPLOY_USER}@127.0.0.1&#96;, command,
  ];
  const stop = () =&gt; { sshd.kill(); app.close(); rmSync(dir, { recursive: true, force: true }); };
  return { dir, p, env, sh, sshArgs, current, stop };
}</code></pre>
<p><code>StrictModes no</code> and <code>UsePAM no</code> are only there so a temporary sshd can run under an ordinary account. <strong>Never copy those two lines to a real server.</strong> This practice server has only been run on macOS; it is untested on Linux/WSL, and if <code>ssh</code> is refused there, run <code>sshd -D -e</code> by hand with that config file to read why. <code>02-deploy-ssh.mjs</code> calls the very same <code>ssh-deploy.sh</code> with the variables a job would receive:</p>
<pre><code class="language-javascript">// REAL run: ci/ssh-deploy.sh goes over SSH to the practice server.
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startLab, sha, here } from './may-tap.mjs';

const lab = await startLab({ c1: 'ok', c2: 'ok', c3: 'thieu-route' });
const guard = setTimeout(() =&gt; { lab.stop(); process.exit(1); }, 18000);
const short = (s) =&gt; s.replace(/&#92;b[0-9a-f]{40}&#92;b/g, (m) =&gt; m.slice(0, 8));
const job = async (title, extra) =&gt; {
  const r = await lab.sh('sh', [join(here, 'ssh-deploy.sh')], extra);
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  process.stdout.write(short(r.text));
  console.log(&#96;mã thoát job: &#36;{r.code}&#96;);
};
try {
  await job('commit c1', { CI_COMMIT_SHA: sha('c1') });
  await job('commit c2', { CI_COMMIT_SHA: sha('c2') });
  await job('commit c3 (ảnh thiếu route /api/phong)', { CI_COMMIT_SHA: sha('c3') });
  console.log(&#96;máy chủ đang chạy: &#36;{lab.current() === sha('c2') ? 'c2' : lab.current()}&#96;);

  await job('nhánh không protected: biến SSH không được cấp', { CI_COMMIT_SHA: sha('c2'), SSH_PRIVATE_KEY: '' });

  await job('biến tạo nhầm kiểu Variable: chứa NỘI DUNG khoá', {
    CI_COMMIT_SHA: sha('c2'), SSH_PRIVATE_KEY: readFileSync(lab.p('ci'), 'utf8'),
  });

  console.log('&#92;n== kẻ cầm được khoá CI xin chạy việc khác');
  for (const cmd of ['id', 'cat /etc/passwd', &#96;deploy &#36;{sha('c1')}; id&#96;]) {
    const r = await lab.sh('ssh', lab.sshArgs(cmd));
    console.log(&#96;&#36;{short(cmd).padEnd(22)} mã &#36;{r.code}  &#36;{r.text.trim().split('&#92;n').pop()}&#96;);
  }

  console.log('&#92;n== known_hosts ghim sai khoá máy chủ');
  const wrong = lab.p('known_hosts_sai');
  writeFileSync(wrong, &#96;[127.0.0.1]:20410 &#36;{readFileSync(lab.p('ci.pub'), 'utf8').split(' ').slice(0, 2).join(' ')}&#92;n&#96;);
  const r = await lab.sh('ssh', lab.sshArgs('x', wrong));
  console.log(r.text.split('&#92;n').filter((l) =&gt; /CHANGED|verification failed/.test(l)).join('&#92;n'));
  console.log(&#96;mã &#36;{r.code}&#96;);
} finally {
  clearTimeout(guard);
  lab.stop();
}</code></pre>
<pre><code class="language-bash">node 02-deploy-ssh.mjs</code></pre>
<div class="out">
== commit c1
previous=none
deployed=2f22765d
200 /health dung ban
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát job: 0

== commit c2
previous=2f22765d
deployed=6b1f5330
200 /health dung ban
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát job: 0

== commit c3 (ảnh thiếu route /api/phong)
previous=6b1f5330
deployed=a625406f
200 /health dung ban
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG: route cot loi
== deploy hong: lui ve 6b1f5330
previous=a625406f
deployed=6b1f5330
200 /health dung ban
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát job: 1
máy chủ đang chạy: c2

== nhánh không protected: biến SSH không được cấp
ci/ssh-deploy.sh: line 4: SSH_PRIVATE_KEY: thieu bien: nhanh chua protected hoac sai environment scope
mã thoát job: 1

== biến tạo nhầm kiểu Variable: chứa NỘI DUNG khoá
SSH_PRIVATE_KEY phai la bien kieu File
mã thoát job: 1

== kẻ cầm được khoá CI xin chạy việc khác
id                     mã 2  tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'
cat /etc/passwd        mã 2  tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'
deploy 2f22765d; id    mã 2  tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'

== known_hosts ghim sai khoá máy chủ
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
Host key verification failed.
mã 255</div>
<p>This is real SSH, run on the authoring machine; the "image" is only a small file, and SHAs are printed shortened to 8 characters. Reading the Vietnamese lines: "SMOKE HONG" = smoke failed, "deploy hong: lui ve" = deploy broken, rolling back to, "mã thoát job" = job exit code, "tu choi" = refused. "phai la bien kieu File" = must be a File type variable. Six takeaways:</p>
<ul>
<li>When the variable holds the key text instead of a path, the script stops at the <code>[ -f … ]</code> line; the log has one error sentence and not a line of the key.</li>
<li>Commit <code>c3</code> has the right version on <code>/health</code> but <code>/api/phong</code> returns 404. The script rolls back to <code>c2</code>, smokes again, and <strong>still exits with code 1</strong>. A healthy production does not mean the deploy succeeded.</li>
<li>With a missing variable the script stops at the check, with a sentence pointing to where to look.</li>
<li>Even holding the CI key, you cannot run <code>id</code>. What remains possible is deploying a version that <em>already exists</em>, including an old vulnerable one. Still a risk, just a much smaller one.</li>
<li>A host key mismatch makes <code>ssh</code> stop with code 255.</li>
<li>If the swap fails halfway (the server printed <code>previous=</code> and then errored), the script also takes the rollback branch; a request refused at the start has no <code>previous</code> and rolls nothing back.</li>
</ul>
<p>Automatic rollback is safe only while the old version still works with the current database. If the deploy ran a migration that dropped a column, rolling the code back does not roll the data back; see <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>.</p>

<h3>8. resource_group: it queues, but in which order?</h3>
<p><code>resource_group</code> is a named lock inside <strong>one project</strong>: one job holds it at a time, others wait (the log says <code>Waiting for resource</code>). Using the same name in two projects does not mean you share a lock. The rule for picking the next waiting job is the process mode:</p>
<table>
<thead><tr><th>Process mode</th><th>Per the docs</th><th>Worth knowing</th></tr></thead>
<tbody>
<tr><td><code>unordered</code> (default)</td><td>Processes jobs whenever one is ready</td><td>No order promised</td></tr>
<tr><td><code>oldest_first</code></td><td>The upcoming job with the smallest pipeline ID</td><td>Runs old → new in turn, may have to wait</td></tr>
<tr><td><code>newest_first</code></td><td>The upcoming job with the largest pipeline ID</td><td>Jobs must be idempotent (safe to rerun)</td></tr>
<tr><td><code>newest_ready_first</code></td><td>Among jobs <em>waiting</em> for the lock, the largest ID</td><td>Jobs must be idempotent</td></tr>
</tbody>
</table>
<p><code>03-hang-doi.mjs</code> reads the YAML file above and lets three pipelines compete:</p>
<pre><code class="language-javascript">// SIMULATION of resource_group and the four process modes.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/resource_groups');
const ci = yaml.load(readFileSync(new URL('ssh.gitlab-ci.yml', import.meta.url), 'utf8'));
const [name, job] = Object.entries(ci).find(([, j]) =&gt; j?.resource_group);
console.log(&#96;job &#36;{name}, resource_group: &#36;{job.resource_group}&#96;);

// the oldest pipeline (#101) reaches the deploy stage LAST because its tests are slow
const pipelines = [
  { id: 101, commit: 'c1', ready: 9 },
  { id: 102, commit: 'c2', ready: 2 },
  { id: 103, commit: 'c3', ready: 4 },
];
const DEPLOY_MINUTES = 3;

const pick = {
  // first ready, first run (one possibility; GitLab promises no order)
  unordered: (up) =&gt; [...up].sort((a, b) =&gt; a.ready - b.ready)[0],
  // considers ALL upcoming jobs, including ones not ready yet
  oldest_first: (up) =&gt; [...up].sort((a, b) =&gt; a.id - b.id)[0],
  newest_first: (up) =&gt; [...up].sort((a, b) =&gt; b.id - a.id)[0],
  // considers only jobs waiting for the lock
  newest_ready_first: (up, now) =&gt; up.filter((p) =&gt; p.ready &lt;= now).sort((a, b) =&gt; b.id - a.id)[0]
    ?? [...up].sort((a, b) =&gt; a.ready - b.ready)[0],
};

for (const [mode, choose] of Object.entries(pick)) {
  let upcoming = [...pipelines];
  let now = 0;
  const log = [];
  let last;
  while (upcoming.length) {
    const next = choose(upcoming, now);
    const start = Math.max(now, next.ready);
    now = start + DEPLOY_MINUTES;
    log.push(&#96;#&#36;{next.id}(&#36;{next.commit}) phút &#36;{start}-&#36;{now}&#96;);
    upcoming = upcoming.filter((p) =&gt; p !== next);
    last = next;
  }
  console.log(&#96;&#92;n&#36;{mode}&#96;);
  console.log(&#96;  &#36;{log.join(' · ')}&#96;);
  console.log(&#96;  production cuối cùng chạy &#36;{last.commit}&#36;{last.commit === 'c3' ? ' (mới nhất)' : ' (CŨ hơn c3)'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 03-hang-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/resource_groups
job deploy-production, resource_group: production

unordered
  #102(c2) phút 2-5 · #103(c3) phút 5-8 · #101(c1) phút 9-12
  production cuối cùng chạy c1 (CŨ hơn c3)

oldest_first
  #101(c1) phút 9-12 · #102(c2) phút 12-15 · #103(c3) phút 15-18
  production cuối cùng chạy c3 (mới nhất)

newest_first
  #103(c3) phút 4-7 · #102(c2) phút 7-10 · #101(c1) phút 10-13
  production cuối cùng chạy c1 (CŨ hơn c3)

newest_ready_first
  #102(c2) phút 2-5 · #103(c3) phút 5-8 · #101(c1) phút 9-12
  production cuối cùng chạy c1 (CŨ hơn c3)</div>
<p>The output is in Vietnamese: "phút" = minute, "production cuối cùng chạy" = production ends up running, "CŨ hơn" = OLDER than. The simulation assumes all three jobs are in the list from minute 0 and all get run; it ignores manual jobs nobody has pressed, cancelled jobs and busy runners. The lesson: <strong>"one job at a time" does not mean "the newest version wins"</strong>. In this scenario only <code>oldest_first</code> ends on <code>c3</code>. <code>unordered</code> and <code>newest_ready_first</code> happen to match; the Practice section separates them.</p>
<p>The process mode is changed through the API, not in YAML (the group must already exist, that is, a job has used the name):</p>
<pre><code class="language-bash">curl --request PUT &#92;
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  --data "process_mode=oldest_first" &#92;
  --url "https://gitlab.com/api/v4/projects/&lt;PROJECT_ID&gt;/resource_groups/production"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine calls no outside service) — on your machine you should see:</strong> a JSON response for the <code>production</code> group with the new <code>process_mode</code>. <code>$GITLAB_TOKEN</code> is your own token, set in the shell, never written into the repo. <strong>Done when:</strong> the returned value is <code>oldest_first</code>.</p></div>
<p>Two more things. The setting <strong>Prevent outdated deployment jobs</strong> makes an older deploy job fail instead of overwriting a newer one; the docs state that "age" is decided by <em>job start time</em>, not commit time, so read that page's example before relying on it. And if a parent pipeline triggers a child pipeline that uses the same <code>resource_group</code>, with <code>oldest_first</code> the two can wait for each other forever (deadlock); the docs advise putting <code>resource_group</code> on the parent's trigger job and declaring <code>trigger:strategy</code>.</p>

<h3>9. GitLab's lock cannot see a manual SSH, and a cancelled job does not stop the server cleanly</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">resource_group</span><span class="lz-v">Separates jobs within one project. Blind to manual SSH, a script on a home machine, or another project.</span></div>
<div class="lz-layer"><span class="lz-k">lock on the server</span><span class="lz-v">Stops every path that goes through the same deploy script. The latecomer gets code 75.</span></div>
<div class="lz-layer"><span class="lz-k">team discipline</span><span class="lz-v">Nobody runs docker compose up directly, bypassing the script.</span></div>
</div>
<p>Few people think about the second problem: when a job is cancelled or times out, the <code>ssh</code> on the job side dies — what happens to the script on the server? <code>04-chong-va-dut.mjs</code> imitates this by killing the <code>ssh</code> client:</p>
<pre><code class="language-javascript">// REAL run: (a) two deploy paths meet on the server, (b) the connection drops midway.
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, appendFileSync } from 'node:fs';
import { startLab, sha, sleep } from './may-tap.mjs';

const lab = await startLab({ c1: 'ok', c2: 'ok', c3: 'ok' });
const guard = setTimeout(() =&gt; { lab.stop(); process.exit(1); }, 18000);
const name = (s) =&gt; ['c1', 'c2', 'c3'].find((c) =&gt; sha(c) === s) ?? s;
const short = (s) =&gt; s.trim().replace(/&#92;b[0-9a-f]{40}&#92;b/g, name).replaceAll('&#92;n', ' | ');
try {
  console.log('== (a) job GitLab và một người deploy tay cùng lúc');
  const first = lab.sh('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c1')}&#96;));
  await sleep(300);
  const second = await lab.sh('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c2')}&#96;));
  const a = await first;
  console.log(&#96;đến trước: mã &#36;{a.code}  &#36;{short(a.text)}&#96;);
  console.log(&#96;đến sau  : mã &#36;{second.code}  &#36;{short(second.text)}&#96;);

  console.log('&#92;n== (b) job bị huỷ khi máy chủ đang tráo');
  const client = spawn('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c3')}&#96;), { stdio: 'ignore' });
  await sleep(500);
  client.kill('SIGTERM');
  console.log('client ssh đã bị giết ở giây 0,5');
  await sleep(1500);
  console.log(&#96;máy chủ tập sau đó đang chạy: &#36;{name(lab.current())}&#96;);
  const again = await lab.sh('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c1')}&#96;));
  console.log(&#96;lần deploy kế tiếp: mã &#36;{again.code} (khoá không bị kẹt nếu là 0)&#96;);

  console.log('&#92;n== (c) cùng việc đó với script KHÔNG tách output khỏi kết nối');
  const naive = [
    'set -eu',
    &#96;d=&#36;{lab.dir}&#96;,
    'echo "buoc 1: dung ban cu"; echo DUNG &gt; "$d/service"',
    'sleep 1',
    'echo "buoc 2: bat ban moi"',
    'echo CHAY &gt; "$d/service"',
    '',
  ].join('&#92;n');
  writeFileSync(lab.p('nhan-lenh.sh'), naive);
  const c2 = spawn('ssh', lab.sshArgs('x'), { stdio: 'ignore' });
  await sleep(500);
  c2.kill('SIGTERM');
  await sleep(1500);
  console.log(&#96;trạng thái dịch vụ: &#36;{readFileSync(lab.p('service'), 'utf8').trim()}&#96;);

  writeFileSync(lab.p('nhan-lenh.sh'), naive.replace('set -eu', &#96;set -eu&#92;nexec &gt;&gt; &#36;{lab.dir}/deploy.log 2&gt;&amp;1&#96;));
  const c3 = spawn('ssh', lab.sshArgs('x'), { stdio: 'ignore' });
  await sleep(500);
  c3.kill('SIGTERM');
  await sleep(1500);
  console.log(&#96;thêm "exec &gt;&gt; deploy.log" rồi thử lại: &#36;{readFileSync(lab.p('service'), 'utf8').trim()}&#96;);
} finally {
  clearTimeout(guard);
  lab.stop();
}</code></pre>
<pre><code class="language-bash">node 04-chong-va-dut.mjs</code></pre>
<div class="out">== (a) job GitLab và một người deploy tay cùng lúc
đến trước: mã 0  previous=none | deployed=c1
đến sau  : mã 75  dang co lan deploy khac: thoat

== (b) job bị huỷ khi máy chủ đang tráo
client ssh đã bị giết ở giây 0,5
máy chủ tập sau đó đang chạy: c3
lần deploy kế tiếp: mã 0 (khoá không bị kẹt nếu là 0)

== (c) cùng việc đó với script KHÔNG tách output khỏi kết nối
trạng thái dịch vụ: DUNG
thêm "exec &gt;&gt; deploy.log" rồi thử lại: CHAY</div>
<p>In the output, "đến trước / đến sau" = first / second arrival, "DUNG" = stopped, "CHAY" = running. Part (c) is a real trap: the script stops the service, the connection drops, then the next <code>echo</code> writes into a closed pipe and the script dies. The service stays <strong>stopped</strong>. Adding the single line <code>exec &gt;&gt; deploy.log 2&gt;&amp;1</code> lets it finish. This is one run on the authoring machine, killing the client by hand; it was not tried with GitLab's Cancel button, and a Linux server may behave a little differently. The safety rule stays: the swap section must not depend on the connection staying alive. Do not count on <code>after_script</code> to rescue you either: according to the docs it does not run by default for a timed-out job.</p>

<h3>10. Check the CI file before pushing</h3>
<p><code>xau.gitlab-ci.yml</code> collects mistakes often found in copied tutorials:</p>
<pre><code class="language-yaml">deploy-production:
  image: node:22
  variables:
    SSH_PRIVATE_KEY: "dan-khoa-vao-day"
  interruptible: true
  retry: 2
  before_script:
    - echo "$SSH_PRIVATE_KEY" &gt; key
    - cat key
    - ssh-keyscan "$DEPLOY_HOST" &gt;&gt; ~/.ssh/known_hosts
  script:
    - ssh -o StrictHostKeyChecking=no -i key deploy@$DEPLOY_HOST "./deploy.sh latest"
  environment:
    name: production</code></pre>
<pre><code class="language-javascript">// Read the CI files with js-yaml and check the lesson's rules (NOT CI Lint), then run real shellcheck.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const rules = [
  ['thiếu resource_group', (j) =&gt; !j.resource_group],
  ['interruptible: true trên job deploy', (j) =&gt; j.interruptible === true],
  ['retry tự chạy lại deploy', (j) =&gt; j.retry !== undefined],
  ['khoá SSH khai trong YAML (nằm trong Git)', (j) =&gt; 'SSH_PRIVATE_KEY' in (j.variables ?? {})],
  ['cat/echo khoá', (j, s) =&gt; /(cat|tee) +"?&#92;$?&#92;{?(SSH_PRIVATE_KEY|key)|echo +"&#92;$SSH_PRIVATE_KEY"/.test(s)],
  ['ssh-keyscan trong job', (j, s) =&gt; /ssh-keyscan/.test(s)],
  ['tắt kiểm khoá máy chủ', (j, s) =&gt; /StrictHostKeyChecking[= ]no/.test(s)],
  ['deploy tag latest', (j, s) =&gt; /&#92;blatest&#92;b/.test(s)],
];

for (const file of ['ssh.gitlab-ci.yml', 'xau.gitlab-ci.yml']) {
  const ci = yaml.load(readFileSync(new URL(file, import.meta.url), 'utf8'));
  console.log(&#96;== &#36;{file} (khoá cấp cao: &#36;{Object.keys(ci).join(', ')})&#96;);
  const job = ci['deploy-production'];
  const script = [...(job.before_script ?? []), ...job.script].join('&#92;n');
  const found = rules.filter(([, bad]) =&gt; bad(job, script)).map(([text]) =&gt; &#96;  ✗ &#36;{text}&#96;);
  console.log(found.length ? found.join('&#92;n') : '  đạt mọi luật');
}
const here = fileURLToPath(new URL('.', import.meta.url));
const scripts = ['ssh-deploy.sh', 'smoke-ban.sh', 'nhan-lenh.sh', 'server-docker.sh'];
execFileSync('shellcheck', scripts, { cwd: here, stdio: 'inherit' });
console.log(&#96;shellcheck &#36;{scripts.join(' ')}: không có cảnh báo&#96;);</code></pre>
<pre><code class="language-bash">node 05-soi.mjs</code></pre>
<div class="out">== ssh.gitlab-ci.yml (khoá cấp cao: stages, default, test, deploy-production)
  đạt mọi luật
== xau.gitlab-ci.yml (khoá cấp cao: deploy-production)
  ✗ thiếu resource_group
  ✗ interruptible: true trên job deploy
  ✗ retry tự chạy lại deploy
  ✗ khoá SSH khai trong YAML (nằm trong Git)
  ✗ cat/echo khoá
  ✗ ssh-keyscan trong job
  ✗ tắt kiểm khoá máy chủ
  ✗ deploy tag latest
shellcheck ssh-deploy.sh smoke-ban.sh nhan-lenh.sh server-docker.sh: không có cảnh báo</div>
<p>The Vietnamese findings are, in order: no resource_group, interruptible deploy, automatic retry, key written in YAML (so it is in Git), key printed, keyscan inside the job, host key check disabled, deploying the latest tag. These are team rules written as code, not GitLab's syntax check; GitLab may still accept the bad file. Check real syntax with CI Lint in the pipeline editor. The rules match text patterns, so someone determined can slip past them; a reviewer still has to read.</p>

<h3>11. Run it on your GitLab</h3>
<p>You need a VPS (or a Linux machine) that the runner can reach. GitLab.com runners come over the internet; many companies do not open SSH to the internet and instead place their own runner inside the private network.</p>
<p>Before pushing, four things must be done: the VPS is prepared (section 5); the variables exist (section 2, with <code>DEPLOY_USER</code> set to <code>deploy</code>); <code>/health</code> and the <code>Dockerfile</code> are changed (section 7); the repo still has <code>ci/thu-anh.sh</code> and <code>ci/tag-anh.sh</code> from lesson 8.1.</p>
<pre><code class="language-bash">cd ~/jgc-lab/labflow        <span class="tok-comment"># change to where you cloned it</span>
mkdir -p ci
cp ../b83/ssh-deploy.sh ../b83/smoke-ban.sh ci/
cp ../b83/ssh.gitlab-ci.yml .gitlab-ci.yml   <span class="tok-comment"># replaces the old file, keep a copy</span>
<span class="tok-comment"># STOP: merge build-image (block below) into .gitlab-ci.yml before going on</span>
git add ci .gitlab-ci.yml src/server.mjs Dockerfile
git commit -m "ci: deploy over SSH with resource_group and smoke test"
git push origin main</code></pre>
<p><code>ssh.gitlab-ci.yml</code> builds no image, and declares only <code>stages: [test, deploy]</code>. The <code>build-image</code> job says <code>stage: build</code>, so pasting the job alone makes GitLab reject the configuration as invalid. Do both: change the line to <code>stages: [test, build, deploy]</code> (replace the old one, do not add a second) and copy the <em>whole</em> <code>build-image</code> block. The block below is lesson 8.1's with <code>--build-arg</code> added; if you changed the runner or the cache for this job, keep yours and add only <code>--build-arg</code>:</p>
<pre><code class="language-yaml"># Change the stages line of .gitlab-ci.yml, then paste the whole build-image job into that file.
stages: [test, build, deploy]

build-image:
  stage: build
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_COMMIT_TAG
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .
        sh ci/thu-anh.sh "$IMAGE"
      fi
    - sh ci/tag-anh.sh &gt; tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" &amp;&amp; docker push "$t" || exit 1; done &lt; tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" &gt; build.env
  artifacts:
    reports:
      dotenv: build.env</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and no VPS) — on your machine you should see:</strong> jobs <code>test</code> and <code>build-image</code> green, <code>deploy-production</code> waiting for ▶. After pressing it, the log has <code>previous=</code>, <code>deployed=</code>, <code>SMOKE OK</code>, and not a single line of the key. If <code>main</code> does not allow direct pushes, go through a merge request. <strong>Done when:</strong> opening <code>$APP_URL/health</code> shows the commit's exact SHA.</p></div>
<p>When the job is red, narrow it down by the message:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"thieu bien …" (missing variable)</div><div class="lz-nsub">Branch <code>main</code> not protected, wrong environment scope, or a misspelled variable name.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">invalid format / error in libcrypto</div><div class="lz-nsub">The key value lost its last newline, has CRLF, or was pasted incompletely.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Permission denied (publickey)</div><div class="lz-nsub">Public key not in the right account, wrong DEPLOY_USER, or bad file permissions on the server. Read the sshd log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Host key verification failed</div><div class="lz-nsub">known_hosts missing or not matching (new VPS, new port, new host name). Compare fingerprints; do not disable the check.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">"dang co lan deploy khac" (code 75) or Waiting for resource</div><div class="lz-nsub">Another deploy holds the lock. Find it first; do not rush to delete the lock.</div></div></div>
</div>
<p>The practice server's <code>mkdir</code> lock has one weakness: after <code>kill -9</code> the <code>lock.d</code> folder stays behind. On Linux, <code>flock</code> releases itself once the processes holding it have exited, which is why the VPS version uses <code>flock</code>.</p>

<h3>The same job on three platforms</h3>
<table>
<thead><tr><th>Task</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Store the SSH key</td><td>Environment secret (the job writes it to a file)</td><td>Credential "SSH Username with private key"</td><td>File variable, Protected, scoped</td></tr>
<tr><td>Use the key</td><td><code>printf</code> to a file, then <code>ssh -i</code></td><td><code>sshUserPrivateKey</code> or <code>sshagent</code></td><td><code>ssh -i "$SSH_PRIVATE_KEY"</code></td></tr>
<tr><td>One deploy at a time</td><td><code>concurrency</code></td><td><code>disableConcurrentBuilds()</code>; <code>lock</code> (Lockable Resources plugin)</td><td><code>resource_group</code></td></tr>
</tbody>
</table>
<p>The Jenkins side was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>. The server and its receiving script stay the same on all three platforms: that is the part worth investing in.</p>

<h3>cuongthai.com: is this needed?</h3>
<div class="note-ct"><p>Today cuongthai.com deploys with <code>deploy-nha.sh</code>, run by hand; images are built on the home machine, the VPS pulls and swaps; secrets sit in an <code>.env</code> file on the VPS; after a deploy a smoke test blocks 404 routes. For one person that is enough, and it also means no VPS key is handed to an outside service. Moving deploys into CI is worth it when a second person needs to deploy but should not have a shell on the server, or when you need a record of who shipped which version and when. If you move, keep the lock against overlapping runs <em>on the VPS</em> so the old path and the new one cannot overwrite each other.</p></div>

<h3>How companies do it</h3>
<p><code>.gitlab-ci.yml</code> and the deploy script live in the repository and are reviewed like code. Keys are separated per environment and per project, with someone responsible for rotating (replacing) them periodically and when a person leaves the team. Production often runs on a dedicated runner, and many places drop SSH altogether for other release tools (covered in depth later in <a href="/courses/kubernetes">Kubernetes</a>, still being written). Protected branches and runner isolation belong to <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>. Interns are often asked: "the deploy job is red, find out why", "replace <code>StrictHostKeyChecking=no</code> with a pinned key", "add a smoke test". The first thing to do is read the log, and ask before rerunning a job that touches production.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) How do you store an SSH key in GitLab CI?</strong><br>Sample answer: a CI/CD variable of type File, Protected, scoped to the <code>production</code> environment; not in the repo; the job uses the path, <code>chmod 400</code>, and never prints it. Follow-up: "why not Masked?" (a multi-line key does not meet the masking rules). Common mistake: assuming every variable is masked automatically.</p>
<p><strong>2. (Intern/fresher) Why not use <code>StrictHostKeyChecking=no</code>?</strong><br>Sample answer: it accepts any machine that answers at that address. Pin a <code>known_hosts</code> whose fingerprint you compared. Follow-up: "what about <code>ssh-keyscan</code> in the job?" (still trusts a machine in the middle). Common mistake: saying "SSH is encrypted so it is safe".</p>
<p><strong>3. (1–2 years) Two merges land back to back; how do you stop the older version overwriting the newer one?</strong><br>Sample answer: <code>resource_group</code> so they do not overlap; choose a process mode or enable outdated-deployment prevention; a lock on the server; deploy by SHA. Follow-up: "does <code>resource_group</code> guarantee order?" (not by default). Common mistake: stopping at "add <code>resource_group</code> and done".</p>
<p><strong>4. (3+ years) The deploy key leaked: what do you do and how do you redesign?</strong><br>Sample answer: remove the public key from the server, issue a new key, check login logs and deployment history, find how it leaked. Design: forced command, one key per environment, dedicated runner, consider a server that pulls or short-lived credentials. Follow-up: "if the key can only call <code>deploy &lt;sha&gt;</code>, what harm is left?" (shipping an old vulnerable version). Common mistake: deleting the variable in GitLab and forgetting <code>authorized_keys</code>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-khoa-tep.mjs</code>. Point out which line leaks the key and write down three things you must do afterwards.</li>
<li>In <code>02-deploy-ssh.mjs</code>, change <code>c3: 'thieu-route'</code> to <code>c3: 'ok'</code>. Guess the exit code of the <code>c3</code> job, run it, then change it back.</li>
<li>In <code>03-hang-doi.mjs</code>, change <code>ready: 9</code> of <code>c1</code> to <code>ready: 1</code>. Guess the final version for <code>unordered</code> and <code>newest_ready_first</code>.</li>
<li>In <code>nhan-lenh.sh</code>, delete the <em>whole</em> <code>if … fi</code> locking block, run <code>04-chong-va-dut.mjs</code> and look at the second-arrival line ("đến sau"); then restore the block.</li>
<li>Fix <code>xau.gitlab-ci.yml</code> until <code>05-soi.mjs</code> prints "đạt mọi luật" (passes every rule) for both files.</li>
</ol>
<p><strong>Done when:</strong> in step 2 job <code>c3</code> exits 0 with no rollback lines; in step 3 <code>unordered</code> ends on <code>c3</code> while <code>newest_ready_first</code> ends on <code>c2</code>; in step 4 the second arrival changes from code 75 to code 0 (both run together); in step 5 both files pass.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">file type variable</span><span class="v">The value is written to a temporary file; the variable holds the path.</span></div>
<div class="kv"><span class="k">known_hosts</span><span class="v">The list of host keys ssh is willing to accept.</span></div>
<div class="kv"><span class="k">forced command</span><span class="v">command="…" in authorized_keys: the key runs only that program.</span></div>
<div class="kv"><span class="k">resource_group</span><span class="v">A named lock within a project: one job at a time.</span></div>
<div class="kv"><span class="k">process mode</span><span class="v">The rule choosing which job gets the lock next.</span></div>
<div class="kv"><span class="k">smoke test</span><span class="v">A few calls confirming the right version and that core routes are alive.</span></div>
<div class="kv"><span class="k">deploy token</span><span class="v">A project token; here it can only read the registry.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Put the SSH key in a File variable, Protected, scoped to <code>production</code>; it cannot be masked, so never print it.</li>
<li>Using an ordinary variable with <code>ssh -i</code> puts the whole private key in the log.</li>
<li>Pin <code>known_hosts</code>; on the server, force the key into one verb, <code>deploy &lt;sha&gt;</code>.</li>
<li><code>resource_group</code> stops jobs overlapping; it does not by itself make the newest version win.</li>
<li>A server-side lock covers paths outside GitLab; the swap section never writes into the SSH connection.</li>
<li>The smoke test asks for the exact SHA and core routes; after a rollback the job is still red.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/ssh_keys/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Use SSH keys in CI/CD jobs</span><span class="lc-sub">File variables for keys, SSH_KNOWN_HOSTS, the libcrypto error.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">File type, masking rules, Protected.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">The four process modes and the deadlock case.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/api/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups API</span><span class="lc-sub">Change the process mode, list upcoming jobs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_safety/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment safety</span><span class="lc-sub">Preventing outdated deployment jobs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">interruptible, timeout, retry, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/deploy_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deploy tokens</span><span class="lc-sub">A read-only registry token for the VPS.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd.8" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd(8)</span><span class="lc-sub">command=, restrict, SSH_ORIGINAL_COMMAND.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">A CI script altered to take environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · deploy qua SSH, biến kiểu File, resource_group</span>
<h2>Job deploy an toàn khi khoá SSH chỉ làm được một việc, hai lượt deploy không chen nhau, và smoke test hỏi đúng bản vừa đưa lên</h2>
<p class="lead">Bài này trả lời: đưa khoá SSH vào GitLab CI thế nào để không lộ, ngăn hai lượt deploy chồng nhau bằng gì, và làm sao biết máy chủ thật sự đang chạy bản mới. Học xong bạn viết được job <code>deploy-production</code> cho LabFlow và đọc được lỗi SSH trong log.</p>
<p>Tình huống tuần đầu thực tập: job deploy đỏ với một dòng <code>Permission denied (publickey)</code>. Anh chị trong đội bận, giao bạn xem. Lỗi có thể nằm ở khoá, ở biến, ở nhánh, hoặc ở máy chủ. Bài này cho bạn cách khoanh từng chỗ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-3-github-actions-deploy">Deploy VPS 13.3 — Deploy từ GitHub Actions qua SSH</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Deploy an toàn</a>: CI dùng một khoá SSH riêng; <code>command="…",restrict</code> trong <code>authorized_keys</code> ép khoá đó chỉ chạy một chương trình; khoá máy chủ được ghim sẵn trong <code>known_hosts</code>; smoke test (kiểm nhanh sau deploy) kiểm đúng phiên bản. Bài này không chứng minh lại các ý đó, mà làm chúng bằng đồ của GitLab: biến kiểu File, biến Protected, <code>resource_group</code>.</p></div>

<p><strong>Cần có sẵn:</strong> project <code>labflow</code> và runner tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; luật biến từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>; ảnh tag theo commit từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>; environment và job bấm tay từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>. Tạo thư mục <code>jgc-lab/b83</code> cạnh <code>node_modules</code> có <code>js-yaml</code>; mọi tệp của bài đặt phẳng trong đó. Máy cần <code>ssh</code>, <code>ssh-keygen</code>, <code>curl</code> và chương trình máy chủ <code>/usr/sbin/sshd</code> (macOS có sẵn; Ubuntu/WSL cài gói <code>openssh-server</code>). Windows làm trong WSL.</p>

<h3>1. Liên tưởng: chìa khoá đưa cho người giao hàng</h3>
<p>VPS là nhà bạn. Job deploy là người giao hàng đến mỗi ngày. Bạn không đưa họ chìa cổng chính. Bạn đưa chìa của <strong>hộp nhận hàng</strong>: mở được hộp, không vào được nhà. Bạn cũng dặn họ nhận đúng số nhà (khoá máy chủ), xếp hàng nếu có người đang giao (<code>resource_group</code>), và gọi lại xác nhận đúng món (smoke test).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">GitLab cấp biến</span><span class="lz-d">Runner ghi khoá riêng và known_hosts ra tệp tạm, chỉ khi nhánh và environment được phép.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chờ khoá nhóm</span><span class="lz-d">resource_group: production, mỗi lúc một job.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">SSH một lệnh</span><span class="lz-d">Gửi đúng "deploy &lt;SHA&gt;". Máy chủ tự quyết làm gì.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tráo trên máy chủ</span><span class="lz-d">Có khoá riêng của máy chủ, kéo ảnh theo SHA.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Smoke test</span><span class="lz-d">Đúng bản, đúng route. Hỏng thì lùi, job đỏ.</span></div>
</div>
<p>Job không build gì cả. Ảnh đã được build và đẩy ở bài 8.1; VPS chỉ kéo về. Đây cũng là cách cuongthai.com làm: build ở máy nhà, VPS chỉ kéo và tráo, vì build ngay trên VPS từng bị hệ điều hành giết do hết RAM (mã thoát 137).</p>

<h3>2. Tạo khoá và các biến</h3>
<p>Làm một lần, trên máy bạn tin cậy. <strong>Khoá riêng</strong> (private key) là chìa; <strong>khoá công khai</strong> (public key) là ổ khoá lắp lên máy chủ.</p>
<pre><code class="language-bash">ssh-keygen -t ed25519 -N '' -C labflow-ci -f ./labflow-ci    <span class="tok-comment"># không passphrase, vì job không gõ được</span>
ssh-keyscan -t ed25519 your-vps.example.com &gt; known_hosts   <span class="tok-comment"># lấy khoá máy chủ</span>
ssh-keygen -lf known_hosts                                  <span class="tok-comment"># vân tay để đối chiếu</span>
<span class="tok-comment"># trên VPS (mở bằng đường bạn đã tin): ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có VPS) — trên máy bạn, cần thấy:</strong> hai tệp <code>labflow-ci</code> và <code>labflow-ci.pub</code>; một dòng trong <code>known_hosts</code>. <strong>Đạt khi:</strong> vân tay <code>SHA256:…</code> ở máy bạn giống hệt vân tay xem trên VPS. <code>your-vps.example.com</code> là địa chỉ giữ chỗ.</p></div>
<p>Trên VPS, tạo một tài khoản riêng cho deploy và thêm một dòng vào <code>authorized_keys</code> của nó (trọn bộ lệnh chuẩn bị VPS ở mục 5). Dòng này không chạy trong bài; cú pháp theo trang man <code>sshd(8)</code>:</p>
<pre><code class="language-text">command="/usr/local/bin/labflow-deploy",restrict ssh-ed25519 AAAA… labflow-ci</code></pre>
<p>Sau đó vào <strong>Settings → CI/CD → Variables</strong> của project và tạo:</p>
<table>
<thead><tr><th>Key</th><th>Type</th><th>Visibility</th><th>Protected</th><th>Environment scope</th></tr></thead>
<tbody>
<tr><td><code>SSH_PRIVATE_KEY</code></td><td>File</td><td>Visible</td><td>Bật</td><td><code>production</code></td></tr>
<tr><td><code>SSH_KNOWN_HOSTS</code></td><td>File</td><td>Visible</td><td>Bật</td><td><code>production</code></td></tr>
<tr><td><code>DEPLOY_HOST</code>, <code>DEPLOY_USER</code></td><td>Variable</td><td>Visible</td><td>Bật</td><td><code>production</code></td></tr>
<tr><td><code>APP_URL</code></td><td>Variable</td><td>Visible</td><td>Tuỳ chọn</td><td><code>production</code></td></tr>
</tbody>
</table>
<p>Nếu SSH không ở cổng 22, quét bằng <code>ssh-keyscan -p &lt;cổng&gt;</code> và thêm biến <code>DEPLOY_PORT</code>.</p>
<p><strong>Vì sao khoá SSH phải để Visible?</strong> Masked (che trong log) đòi giá trị một dòng, không khoảng trắng, từ 8 ký tự. Khoá SSH có nhiều dòng nên không che được. Theo tài liệu, từ GitLab 18.3 mức mặc định khi tạo biến là Masked, nên bạn phải đổi ô này. Che không được thì phải chắn bằng cách khác: <strong>Protected</strong>, scope, và tuyệt đối không <code>cat</code> hay <code>tee</code> tệp khoá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — biến Protected mà nhánh không được bảo vệ.</strong> Biến Protected chỉ có trong pipeline của nhánh hoặc tag được bảo vệ. Nếu bạn nới <code>rules</code> để job deploy chạy trên nhánh <code>thu-deploy</code> (nhánh không được bảo vệ), job sẽ thấy <code>SSH_PRIVATE_KEY</code> rỗng, và người mới hay "sửa" bằng cách bỏ tick Protected. Làm vậy là ai đẩy được một nhánh cũng lấy được khoá production. Cách đúng: deploy production chỉ từ <code>main</code> đã bảo vệ; muốn thử thì dùng khoá và máy chủ staging. Còn với YAML nguyên bản của bài (mục 6), job deploy <em>không hề xuất hiện</em> trên <code>thu-deploy</code>; lúc đó lỗi <code>thieu bien</code> thường là do <code>main</code> chưa được bảo vệ hoặc biến đặt sai environment scope.</p></div>

<h3>3. Biến kiểu File: job nhận đường dẫn, không nhận chữ</h3>
<p>Với biến <strong>File</strong>, GitLab ghi giá trị ra một tệp tạm, còn <code>$SSH_PRIVATE_KEY</code> chứa <em>đường dẫn</em> tới tệp đó. Vì vậy dùng được ngay <code>ssh -i "$SSH_PRIVATE_KEY"</code>. Tài liệu GitLab còn đưa cách dùng <code>ssh-agent</code> (chương trình giữ khoá trong bộ nhớ):</p>
<pre><code class="language-yaml">before_script:
  - eval $(ssh-agent -s)
  - chmod 400 "$SSH_PRIVATE_KEY"
  - ssh-add "$SSH_PRIVATE_KEY"</code></pre>
<p>(Đoạn rút gọn từ trang SSH keys của GitLab; không chạy trong bài.) Hai cách đều đúng. Bài chọn <code>ssh -i</code> vì ít bộ phận hơn; <code>ssh-agent</code> tiện khi nhiều lệnh như <code>git</code> hay <code>rsync</code> cùng cần khoá.</p>
<p>Khoá hỏng khi đưa vào biến theo vài kiểu quen thuộc. Tệp <code>01-khoa-tep.mjs</code> tạo một khoá vứt đi rồi làm hỏng nó:</p>
<pre><code class="language-javascript">// Chạy THẬT: một khoá SSH hỏng theo bốn kiểu hay gặp khi đưa vào biến CI.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'jgc83-'));
try {
  execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'thu', '-f', join(dir, 'goc')]);
  const key = readFileSync(join(dir, 'goc'), 'utf8');
  const cases = [
    ['dung', key, 0o400],
    ['mat-dong-cuoi', key.replace(/&#92;n$/, ''), 0o400],
    ['crlf-tu-windows', key.replaceAll('&#92;n', '&#92;r&#92;n'), 0o400],
    ['quyen-0644', key, 0o644],
  ];
  for (const [name, content, mode] of cases) {
    const file = join(dir, name);
    writeFileSync(file, content);
    chmodSync(file, mode);
    // ssh-keygen -y: đọc khoá riêng và suy ra khoá công khai, không cần mạng
    const r = spawnSync('ssh-keygen', ['-y', '-P', '', '-f', file], { encoding: 'utf8' });
    const why = r.stderr.split('&#92;n').filter((l) =&gt; /^(Load key|Permissions)/.test(l))
      .map((l) =&gt; l.replaceAll(&#96;&#36;{dir}/&#96;, '').trim());
    console.log(&#96;&#36;{name.padEnd(16)} mã thoát &#36;{String(r.status).padEnd(3)} &#36;{why.join(' | ') || 'đọc được'}&#96;);
  }
  // nhầm kiểu Variable: biến chứa NỘI DUNG khoá, mà ssh -i đòi ĐƯỜNG DẪN
  // cổng 20449 không có ai nghe: ta chỉ xem ssh báo gì về "tên tệp"
  const r = spawnSync('ssh', ['-F', '/dev/null', '-i', key, '-p', '20449', '-o', 'IdentityAgent=none',
    '-o', 'BatchMode=yes', 'x@127.0.0.1', 'true'], { encoding: 'utf8' });
  const leaked = key.trim().split('&#92;n').filter((line) =&gt; r.stderr.includes(line)).length;
  console.log(&#96;&#36;{'bien-kieu-thuong'.padEnd(16)} mã thoát &#36;{r.status} · số dòng của khoá riêng bị in ra log: &#36;{leaked}/&#36;{key.trim().split('&#92;n').length}&#96;);
} finally {
  rmSync(dir, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 01-khoa-tep.mjs</code></pre>
<div class="out">dung             mã thoát 0   đọc được
mat-dong-cuoi    mã thoát 255 Load key "mat-dong-cuoi": invalid format
crlf-tu-windows  mã thoát 255 Load key "crlf-tu-windows": invalid format
quyen-0644       mã thoát 255 Permissions 0644 for 'quyen-0644' are too open. | Load key "quyen-0644": bad permissions
bien-kieu-thuong mã thoát 255 · số dòng của khoá riêng bị in ra log: 7/7</div>
<p>Đo trên máy soạn (macOS arm64, OpenSSH 10.5p1); câu chữ lỗi trên bản khác có thể khác. Đọc từng dòng:</p>
<ul>
<li><strong>Mất dòng cuối:</strong> tài liệu GitLab yêu cầu giá trị khoá <em>phải kết thúc bằng ký tự xuống dòng</em>, và mục khắc phục lỗi nhắc đúng chuyện này với thông báo <code>error in libcrypto</code>. Máy soạn báo <code>invalid format</code>.</li>
<li><strong>CRLF</strong> (kiểu xuống dòng của Windows): chép khoá qua một trình soạn thảo trên Windows có thể gặp.</li>
<li><strong>Quyền 0644:</strong> người khác đọc được tệp thì OpenSSH từ chối dùng. Vì vậy có dòng <code>chmod 400</code>.</li>
<li><strong>Biến kiểu Variable:</strong> dòng nguy hiểm nhất. <code>ssh -i</code> tưởng nội dung khoá là tên tệp, rồi in "tên tệp" ấy vào cảnh báo. Cả 7/7 dòng của khoá riêng nằm trong log. Gặp chuyện này thì coi khoá <strong>đã lộ</strong>: xoá dòng của nó trong <code>authorized_keys</code>, tạo khoá mới, xoá log của job, và xem log đăng nhập SSH trên máy chủ. <code>chmod</code> nhận nhầm nội dung khoá cũng in nó ra trong thông báo lỗi, nên script ở mục 6 chặn trường hợp này trước.</li>
</ul>
<p>Góc kẻ xấu: mã chạy trong job đọc được mọi biến job nhận. Năm 2021, script Bash Uploader của Codecov bị sửa để gửi biến môi trường của CI ra ngoài, khách hàng phải thay toàn bộ bí mật CI. Job deploy vì thế nên gọn: đừng tải script lạ từ mạng về chạy trong job đang cầm khoá production.</p>

<h3>4. known_hosts: ghim một lần, đừng quét trong job</h3>
<p><code>known_hosts</code> là sổ "máy này có khoá này". Tài liệu GitLab bảo chạy <code>ssh-keyscan</code> từ một mạng tin cậy rồi lưu kết quả thành biến File <code>SSH_KNOWN_HOSTS</code>, và ghi rõ đừng chạy <code>ssh-keyscan</code> ngay trong job vì kẻ đứng giữa (machine-in-the-middle) có thể đưa khoá của nó. Bài trỏ thẳng <code>ssh</code> vào tệp đó bằng <code>UserKnownHostsFile</code> và bật <code>StrictHostKeyChecking=yes</code>: khoá không khớp thì dừng. Dựng lại VPS làm khoá máy chủ đổi; lúc đó job đỏ là đúng, bạn đối chiếu vân tay rồi cập nhật biến.</p>

<h3>5. Phía máy chủ: một khoá, một động từ</h3>
<p>Đây là <code>nhan-lenh.sh</code>, bản cho "máy chủ tập" chạy trên chính máy bạn. sshd ép khoá CI chạy nó; lệnh mà phía kia xin được đặt trong <code>SSH_ORIGINAL_COMMAND</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Máy chủ TẬP. sshd ép khoá CI chạy đúng tệp này (command="...",restrict).
# "Bản phát hành" là tệp releases/&lt;sha&gt;; bản đang chạy ghi trong tệp current.
set -eu
state=&#36;{1:?thieu thu muc}
reject() { echo "tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'" &gt;&amp;2; exit 2; }
busy() { echo "dang co lan deploy khac: thoat" &gt;&amp;2; exit 75; }

set -f
# shellcheck disable=SC2086
set -- &#36;{SSH_ORIGINAL_COMMAND:-}
{ [ "$#" -eq 2 ] &amp;&amp; [ "$1" = deploy ]; } || reject
sha=$2
case $sha in *[!0-9a-f]*) reject ;; esac
[ "&#36;{#sha}" -eq 40 ] || reject
[ -f "$state/releases/$sha" ] || { echo "khong co ban $sha" &gt;&amp;2; exit 3; }

# Khoá nằm TRÊN MÁY CHỦ. Linux có flock; macOS không có nên dùng mkdir.
if command -v flock &gt;/dev/null 2&gt;&amp;1; then
  exec 9&gt;"$state/lock"
  flock -n 9 || busy
else
  mkdir "$state/lock.d" 2&gt;/dev/null || busy
  trap 'rmdir "$state/lock.d"' EXIT
  trap 'exit 1' HUP INT PIPE TERM
fi

previous=none
[ ! -f "$state/current" ] || previous=$(cat "$state/current")
echo "previous=$previous"

# Đoạn tráo KHÔNG ghi ra kết nối SSH: đứt mạng cũng không bỏ dở.
{
  sleep "&#36;{SWAP_SECONDS:-1}"
  echo "$sha" &gt; "$state/current.tmp"
  mv "$state/current.tmp" "$state/current"
  echo "$previous -&gt; $sha"
} &gt;&gt; "$state/deploy.log" 2&gt;&amp;1

echo "deployed=$sha"</code></pre>
<p>Ba điểm đáng đọc. <strong>Một:</strong> chuỗi từ ngoài vào được tách rồi kiểm từng phần, không bao giờ đưa cho <code>eval</code>. <strong>Hai:</strong> khoá chống chạy chồng nằm trên máy chủ, nơi mọi đường deploy gặp nhau. <strong>Ba:</strong> đoạn tráo ghi output vào <code>deploy.log</code>, không ghi vào kết nối SSH; lý do ở mục 9.</p>
<p>Bản cho VPS thật chạy Docker Compose là <code>server-docker.sh</code>, đặt tại <code>/usr/local/bin/labflow-deploy</code>. VPS đăng nhập registry bằng <strong>deploy token</strong> (token gắn với project, không gắn với người) chỉ có phạm vi <code>read_registry</code> (chỉ đọc ảnh):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# VPS thật chạy Docker Compose. compose.yaml dùng image: &#36;{IMAGE:?}
# /opt/labflow/.env CHỈ chứa dòng IMAGE=; bí mật của app để tệp khác (env_file:).
# VPS đã "docker login" một lần bằng deploy token chỉ có quyền read_registry.
set -euo pipefail
reject() { echo "tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'" &gt;&amp;2; exit 2; }

read -r verb sha extra &lt;&lt;&lt;"&#36;{SSH_ORIGINAL_COMMAND:-}"
[[ "$verb" == deploy &amp;&amp; -z "$extra" &amp;&amp; "$sha" =~ ^[0-9a-f]{40}$ ]] || reject

cd /opt/labflow
exec 9&gt;.deploy.lock
flock -n 9 || { echo "dang co lan deploy khac: thoat" &gt;&amp;2; exit 75; }

previous=$(sed -n 's/^IMAGE=.*://p' .env)
echo "previous=&#36;{previous:-none}"
repo=$(cat registry-repo)   # vi du: registry.gitlab.com/&lt;nhom&gt;/labflow

{
  docker pull "$repo:$sha"
  printf 'IMAGE=%s:%s&#92;n' "$repo" "$sha" &gt; .env.tmp
  mv .env.tmp .env
  docker compose up -d --wait --wait-timeout 60
} &gt;&gt; deploy.log 2&gt;&amp;1

echo "deployed=$sha"</code></pre>
<p>Script cần thư mục <code>/opt/labflow</code> có <code>compose.yaml</code>, tệp <code>.env</code> và tệp <code>registry-repo</code>. Nó <strong>viết đè</strong> <code>.env</code>, nên tệp đó chỉ được chứa dòng <code>IMAGE=</code>; bí mật của app để ở tệp khác, nạp bằng <code>env_file:</code>. <code>--wait</code> chỉ chờ được "khoẻ" khi dịch vụ có <code>healthcheck</code>. Nhớ: tài khoản gọi được Docker gần như có quyền root trên máy đó, nên <code>command=</code> và <code>restrict</code> càng quan trọng.</p>
<p><code>compose.yaml</code> tối thiểu. <code>IMAGE</code> lấy từ tệp <code>.env</code> mà script ghi; <code>healthcheck</code> là thứ khiến <code>--wait</code> chờ tới khi app trả lời thật. Dockerfile ở bài 0.1 đã đặt <code>HOST=0.0.0.0</code>; ghi lại ở đây để ảnh dựng cách khác không lặng lẽ chỉ nghe trong container.</p>
<pre><code class="language-yaml"># /opt/labflow/compose.yaml trên VPS. Mẫu tối thiểu cho server-docker.sh.
services:
  app:
    image: &#36;{IMAGE:?}   # đọc từ /opt/labflow/.env
    restart: unless-stopped
    ports:
      - "3000:3000"   # mở ra mọi địa chỉ của VPS: chỉ dùng cho máy tập
    environment:
      HOST: 0.0.0.0   # server.mjs mặc định chỉ nghe 127.0.0.1
    healthcheck:   # để "up --wait" biết khi nào app khoẻ
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then((r)=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"]
      interval: 5s
      timeout: 3s
      retries: 10</code></pre>
<p>Cổng <code>3000</code> mở ra ngoài để runner gọi smoke test được, khi đó <code>APP_URL</code> là <code>http://your-vps.example.com:3000</code>. Production thật thường đặt sau reverse proxy có HTTPS và chỉ mở <code>127.0.0.1:3000:3000</code>.</p>

<h4>Chuẩn bị VPS, làm một lần</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tài khoản deploy</span><span class="lz-d">Không mật khẩu, được gọi Docker.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Khoá và script</span><span class="lz-d">authorized_keys ép khoá CI vào labflow-deploy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">/opt/labflow</span><span class="lz-d">compose.yaml, .env, registry-repo.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đăng nhập registry</span><span class="lz-d">Dưới đúng tài khoản deploy.</span></div>
</div>
<p>Giả định VPS Ubuntu/Debian đã cài Docker Engine và plugin Compose, và bạn có tài khoản <code>sudo</code>. Trước đó, chép ba tệp <code>labflow-ci.pub</code> (khoá <em>công khai</em>), <code>server-docker.sh</code>, <code>compose.yaml</code> lên VPS (ví dụ bằng <code>scp</code>) và đứng trong thư mục chứa chúng. Deploy token tạo ở <strong>Settings → Repository → Deploy tokens</strong> của project, chỉ chọn <code>read_registry</code>.</p>
<pre><code class="language-bash">sudo adduser --disabled-password --gecos '' deploy          <span class="tok-comment"># tài khoản riêng, không đăng nhập bằng mật khẩu</span>
sudo usermod -aG docker deploy                              <span class="tok-comment"># cho gọi Docker (quyền gần như root)</span>

sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
printf 'command="/usr/local/bin/labflow-deploy",restrict %s&#92;n' "$(cat labflow-ci.pub)" |
  sudo tee /home/deploy/.ssh/authorized_keys &gt; /dev/null
sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys

sudo install -m 755 -o root -g root server-docker.sh /usr/local/bin/labflow-deploy

sudo install -d -m 750 -o deploy -g deploy /opt/labflow     <span class="tok-comment"># deploy ghi được: .env, deploy.log, khoá</span>
sudo install -m 644 -o root -g root compose.yaml /opt/labflow/compose.yaml
sudo -u deploy touch /opt/labflow/.env                      <span class="tok-comment"># rỗng cũng được, nhưng phải có</span>
echo 'registry.gitlab.com/&lt;nhom&gt;/labflow' | sudo -u deploy tee /opt/labflow/registry-repo

sudo -u deploy -H docker login registry.gitlab.com -u '&lt;ten-deploy-token&gt;'   <span class="tok-comment"># dán token khi được hỏi mật khẩu</span></code></pre>
<p>Nếu registry của bạn không phải <code>registry.gitlab.com</code> (GitLab tự cài), đổi cả hai chỗ. <code>-H</code> để thông tin đăng nhập nằm trong thư mục nhà của <code>deploy</code>; đăng nhập bằng tài khoản khác thì lúc deploy <code>docker pull</code> sẽ bị từ chối.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy Docker, không có VPS): cả <code>compose.yaml</code>, các lệnh chuẩn bị VPS và <code>server-docker.sh</code>. Trên máy bạn, cần thấy:</strong> chạy tay <code>sudo -u deploy -H env SSH_ORIGINAL_COMMAND="deploy &lt;SHA có trong registry&gt;" /usr/local/bin/labflow-deploy</code> (ảnh có trong registry sau khi <code>build-image</code> ở mục 11 chạy xong) in <code>previous=</code> rồi <code>deployed=</code>; <code>sudo docker compose --project-directory /opt/labflow ps</code> cho thấy ảnh mang đúng SHA đó. Riêng <code>server-docker.sh</code> đã qua <code>shellcheck</code>. <strong>Đạt khi:</strong> gửi <code>deploy latest</code> bị từ chối với mã 2.</p></div>

<h3>6. Job trong .gitlab-ci.yml</h3>
<p>Tệp <code>ssh.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, deploy]

default:
  image: node:22-bookworm-slim
  tags: [jgc-lab]

test:
  stage: test
  interruptible: true
  script:
    - ./ci/test.sh

deploy-production:
  stage: deploy
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 10 minutes
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh</code></pre>
<table>
<thead><tr><th>Dòng</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td><code>environment: name: production</code></td><td>Ghi sổ deploy, và là thứ làm biến scope <code>production</code> được cấp cho job.</td></tr>
<tr><td><code>resource_group: production</code></td><td>Một job của nhóm chạy mỗi lúc, kể cả khác pipeline.</td></tr>
<tr><td><code>interruptible: false</code></td><td>Mặc định đã là false; ghi ra để không ai đổi nhầm. Job <code>test</code> thì cho huỷ được.</td></tr>
<tr><td><code>timeout: 10 minutes</code></td><td>SSH treo không được giữ khoá nhóm mãi. Không dài hơn timeout của runner.</td></tr>
<tr><td>Không có <code>retry</code></td><td>Mặc định 0. Deploy hỏng thì người đọc log trước, không để máy tự bấm lại.</td></tr>
</tbody>
</table>
<p>Theo tài liệu, <code>interruptible</code> là chuyện huỷ job khi có pipeline mới trên cùng ref (Auto-cancel redundant pipelines). Nó không ngăn người bấm Cancel.</p>
<p>Phần việc nằm trong <code>ssh-deploy.sh</code>, một script chạy được cả ngoài GitLab. Đó là chỗ bạn thử mà không cần push:</p>
<pre><code class="language-bash">#!/bin/sh
# Chạy trong job deploy. SSH_PRIVATE_KEY và SSH_KNOWN_HOSTS là biến kiểu File.
set -eu
: "&#36;{SSH_PRIVATE_KEY:?thieu bien: nhanh chua protected hoac sai environment scope}"
: "&#36;{SSH_KNOWN_HOSTS:?thieu bien}"
: "&#36;{DEPLOY_HOST:?thieu bien}" "&#36;{DEPLOY_USER:?thieu bien}"
: "&#36;{APP_URL:?thieu bien}" "&#36;{CI_COMMIT_SHA:?thieu bien}"
# Chặn biến tạo nhầm kiểu TRƯỚC chmod: chmod báo lỗi sẽ in cả nội dung khoá.
[ -f "$SSH_PRIVATE_KEY" ] || { echo "SSH_PRIVATE_KEY phai la bien kieu File" &gt;&amp;2; exit 1; }
here=$(dirname "$0")

chmod 400 "$SSH_PRIVATE_KEY"

remote() {
  ssh -F /dev/null -i "$SSH_PRIVATE_KEY" -p "&#36;{DEPLOY_PORT:-22}" &#92;
    -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes &#92;
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" &#92;
    -o GlobalKnownHostsFile=/dev/null -o ConnectTimeout=10 &#92;
    "$DEPLOY_USER@$DEPLOY_HOST" "$1"
}

status=0
answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?
echo "$answer"
previous=$(echo "$answer" | sed -n 's/^previous=//p')

if [ "$status" -eq 0 ] &amp;&amp; sh "$here/smoke-ban.sh" "$APP_URL" "$CI_COMMIT_SHA"; then
  exit 0
fi

if [ -n "$previous" ] &amp;&amp; [ "$previous" != none ]; then
  echo "== deploy hong: lui ve $previous"
  remote "deploy $previous"
  sh "$here/smoke-ban.sh" "$APP_URL" "$previous" || echo "LUI CUNG HONG: goi nguoi truc"
fi
[ "$status" -eq 0 ] || exit "$status"
exit 1</code></pre>
<p>Dòng <code>[ -f "$SSH_PRIVATE_KEY" ]</code> đứng trước <code>chmod</code> vì nếu biến bị tạo nhầm kiểu Variable, nó chứa nội dung khoá chứ không phải đường dẫn, và <code>chmod</code> sẽ in nguyên "tên tệp" đó vào thông báo lỗi trong log (thử trên máy soạn với một khoá vứt đi: đủ 7/7 dòng); script dừng trước, bằng một câu không chứa giá trị biến.</p>
<p><code>$CI_COMMIT_SHA</code> được chốt từ lúc pipeline sinh ra. Đừng deploy "bản mới nhất". cuongthai.com từng dính một lỗi cùng họ: ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>tại thời điểm đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt SHA ngay lúc bắt đầu.</p>

<h3>7. Smoke test: hỏi đúng bản, rồi hỏi đúng route</h3>
<pre><code class="language-bash">#!/bin/sh
# Dùng: sh smoke-ban.sh &lt;BASE_URL&gt; &lt;SHA mong đợi&gt;
set -eu
base=&#36;{1:?thieu URL}
want=&#36;{2:?thieu SHA}

try=0
until curl -fsS --max-time 3 "$base/health" 2&gt;/dev/null | grep -q "&#92;"version&#92;":&#92;"$want&#92;""; do
  try=$((try + 1))
  if [ "$try" -ge "&#36;{SMOKE_TRIES:-15}" ]; then
    echo "SMOKE HONG: /health khong bao dung ban $want"
    exit 1
  fi
  sleep "&#36;{SMOKE_WAIT:-2}"
done
echo "200 /health dung ban"

bad=0
for path in /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$path" || true)
  echo "$code $path"
  [ "$code" = 200 ] || bad=1
done
[ "$bad" -eq 0 ] || { echo "SMOKE HONG: route cot loi"; exit 1; }
echo "SMOKE OK"</code></pre>
<p>Vòng đầu đợi tới khi <code>/health</code> báo <strong>đúng SHA vừa deploy</strong>, có trần số lần. "Trả 200" chưa đủ: bản cũ vẫn trả 200. Vòng sau gọi hai route cốt lõi bằng GET, không ghi dữ liệu thử vào production. cuongthai.com thêm cửa kiểm route 404 sau ngày 02/07/2026, khi production chạy một bản dựng dở thiếu route <code>/api/v1/gifs</code>.</p>
<p><strong>App của bạn phải trả được phiên bản. Đây là bước bắt buộc:</strong> <code>/health</code> của LabFlow ở bài 0.1 chỉ trả <code>{"ok":true}</code>, nên thiếu bước này smoke test luôn đỏ. SHA đi theo đường: job build → tham số build → biến môi trường trong ảnh → <code>/health</code>. Sửa đủ <strong>ba chỗ</strong>:</p>
<pre><code class="language-javascript">// src/server.mjs: thay dòng /health cũ
if (url.pathname === '/health') return tra(200, { ok: true, version: process.env.APP_VERSION ?? 'dev' });</code></pre>
<pre><code class="language-text"># Dockerfile: thêm hai dòng này, trước dòng CMD
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION</code></pre>
<pre><code class="language-bash"># trong job build-image của bài 8.1: thay dòng docker build
docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .</code></pre>
<p>Ví dụ với commit <code>3f9c…</code>: job build truyền <code>APP_VERSION=3f9c…</code>, ảnh nhớ giá trị đó, và <code>/health</code> trả <code>{"ok":true,"version":"3f9c…"}</code>. Chạy ngoài Docker không đặt biến thì thấy <code>"version":"dev"</code>. Thiếu <code>--build-arg</code>, ảnh cũng mang <code>dev</code> và smoke test đỏ.</p>
<p>Giờ chạy trọn đường đi mà không cần VPS. <code>may-tap.mjs</code> dựng một <code>sshd</code> tạm ở cổng 20410 và một app ở cổng 20420, chỉ nghe trên 127.0.0.1, không đụng <code>~/.ssh</code>:</p>
<pre><code class="language-javascript">// "VPS tập" trên chính máy bạn: sshd tạm (cổng 20410) + app (cổng 20420).
// Không cần root, không đụng ~/.ssh, chỉ nghe trên 127.0.0.1.
import http from 'node:http';
import { spawn, execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
export const sleep = (ms) =&gt; new Promise((ok) =&gt; setTimeout(ok, ms));
export const here = fileURLToPath(new URL('.', import.meta.url));
export const sha = (name) =&gt; createHash('sha1').update(name).digest('hex');

export async function startLab(releases) {
  const dir = mkdtempSync(join(tmpdir(), 'jgc83-'));
  const p = (f) =&gt; join(dir, f);
  mkdirSync(p('releases'));
  for (const [name, health] of Object.entries(releases)) writeFileSync(p(&#96;releases/&#36;{sha(name)}&#96;), health);
  for (const key of ['host', 'ci']) execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', key, '-f', p(key)]);
  copyFileSync(join(here, 'nhan-lenh.sh'), p('nhan-lenh.sh'));
  writeFileSync(p('authorized_keys'), &#96;command="/bin/sh &#36;{p('nhan-lenh.sh')} &#36;{dir}",restrict &#36;{readFileSync(p('ci.pub'), 'utf8')}&#96;);
  const hostPub = readFileSync(p('host.pub'), 'utf8').split(' ').slice(0, 2).join(' ');
  writeFileSync(p('known_hosts'), &#96;[127.0.0.1]:20410 &#36;{hostPub}&#92;n&#96;);
  writeFileSync(p('sshd_config'), [
    'Port 20410', 'ListenAddress 127.0.0.1', &#96;HostKey &#36;{p('host')}&#96;,
    &#96;AuthorizedKeysFile &#36;{p('authorized_keys')}&#96;, &#96;PidFile &#36;{p('sshd.pid')}&#96;,
    'StrictModes no', 'UsePAM no', 'PasswordAuthentication no', 'KbdInteractiveAuthentication no', '',
  ].join('&#92;n'));

  const current = () =&gt; { try { return readFileSync(p('current'), 'utf8').trim(); } catch { return 'none'; } };
  const app = http.createServer((req, res) =&gt; {
    const path = new URL(req.url, 'http://x').pathname;
    const broken = path === '/api/phong' &amp;&amp; current() !== 'none'
      &amp;&amp; readFileSync(p(&#96;releases/&#36;{current()}&#96;), 'utf8') === 'thieu-route';
    const ok = !broken &amp;&amp; ['/health', '/api/phong', '/api/trung'].includes(path);
    res.writeHead(ok ? 200 : 404, { 'content-type': 'application/json', connection: 'close' });
    res.end(JSON.stringify({ version: current() }));
  });
  await new Promise((ok) =&gt; app.listen(20420, '127.0.0.1', ok));
  const sshd = spawn('/usr/sbin/sshd', ['-D', '-e', '-f', p('sshd_config')], { stdio: 'ignore' });
  await sleep(700);

  // Đúng các biến mà job GitLab sẽ nhận
  const env = {
    PATH: process.env.PATH,
    SSH_PRIVATE_KEY: p('ci'), SSH_KNOWN_HOSTS: p('known_hosts'),
    DEPLOY_HOST: '127.0.0.1', DEPLOY_PORT: '20410', DEPLOY_USER: userInfo().username,
    APP_URL: 'http://127.0.0.1:20420', SMOKE_TRIES: '3', SMOKE_WAIT: '1',
  };
  // che tên tài khoản và đường dẫn tạm của máy khi in
  const clean = (s) =&gt; s.replaceAll(dir, '&lt;tam&gt;').replaceAll(here, 'ci/').replaceAll(&#96;&#36;{userInfo().username}@&#96;, 'deploy@').replaceAll('&#92;r', '');
  const sh = async (file, args = [], extra = {}) =&gt; {
    try {
      const r = await run(file, args, { env: { ...env, ...extra }, timeout: 15000 });
      return { code: 0, text: clean(r.stdout + r.stderr) };
    } catch (e) {
      return { code: e.code, text: clean((e.stdout ?? '') + (e.stderr ?? '')) };
    }
  };
  const sshArgs = (command, knownHosts = env.SSH_KNOWN_HOSTS) =&gt; [
    '-F', '/dev/null', '-i', env.SSH_PRIVATE_KEY, '-p', env.DEPLOY_PORT,
    '-o', 'IdentitiesOnly=yes', '-o', 'IdentityAgent=none', '-o', 'BatchMode=yes',
    '-o', 'StrictHostKeyChecking=yes', '-o', &#96;UserKnownHostsFile=&#36;{knownHosts}&#96;,
    '-o', 'GlobalKnownHostsFile=/dev/null', &#96;&#36;{env.DEPLOY_USER}@127.0.0.1&#96;, command,
  ];
  const stop = () =&gt; { sshd.kill(); app.close(); rmSync(dir, { recursive: true, force: true }); };
  return { dir, p, env, sh, sshArgs, current, stop };
}</code></pre>
<p><code>StrictModes no</code> và <code>UsePAM no</code> chỉ để sshd tạm chạy được dưới tài khoản thường. <strong>Đừng chép hai dòng đó lên máy chủ thật.</strong> Máy tập này mới được chạy trên macOS; trên Linux/WSL chưa kiểm, nếu <code>ssh</code> bị từ chối hãy chạy tay <code>sshd -D -e</code> với tệp cấu hình đó để đọc lý do. Tệp <code>02-deploy-ssh.mjs</code> gọi chính <code>ssh-deploy.sh</code> với các biến mà job sẽ nhận:</p>
<pre><code class="language-javascript">// Chạy THẬT: ci/ssh-deploy.sh đi qua SSH tới máy chủ tập.
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startLab, sha, here } from './may-tap.mjs';

const lab = await startLab({ c1: 'ok', c2: 'ok', c3: 'thieu-route' });
const guard = setTimeout(() =&gt; { lab.stop(); process.exit(1); }, 18000);
const short = (s) =&gt; s.replace(/&#92;b[0-9a-f]{40}&#92;b/g, (m) =&gt; m.slice(0, 8));
const job = async (title, extra) =&gt; {
  const r = await lab.sh('sh', [join(here, 'ssh-deploy.sh')], extra);
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  process.stdout.write(short(r.text));
  console.log(&#96;mã thoát job: &#36;{r.code}&#96;);
};
try {
  await job('commit c1', { CI_COMMIT_SHA: sha('c1') });
  await job('commit c2', { CI_COMMIT_SHA: sha('c2') });
  await job('commit c3 (ảnh thiếu route /api/phong)', { CI_COMMIT_SHA: sha('c3') });
  console.log(&#96;máy chủ đang chạy: &#36;{lab.current() === sha('c2') ? 'c2' : lab.current()}&#96;);

  await job('nhánh không protected: biến SSH không được cấp', { CI_COMMIT_SHA: sha('c2'), SSH_PRIVATE_KEY: '' });

  await job('biến tạo nhầm kiểu Variable: chứa NỘI DUNG khoá', {
    CI_COMMIT_SHA: sha('c2'), SSH_PRIVATE_KEY: readFileSync(lab.p('ci'), 'utf8'),
  });

  console.log('&#92;n== kẻ cầm được khoá CI xin chạy việc khác');
  for (const cmd of ['id', 'cat /etc/passwd', &#96;deploy &#36;{sha('c1')}; id&#96;]) {
    const r = await lab.sh('ssh', lab.sshArgs(cmd));
    console.log(&#96;&#36;{short(cmd).padEnd(22)} mã &#36;{r.code}  &#36;{r.text.trim().split('&#92;n').pop()}&#96;);
  }

  console.log('&#92;n== known_hosts ghim sai khoá máy chủ');
  const wrong = lab.p('known_hosts_sai');
  writeFileSync(wrong, &#96;[127.0.0.1]:20410 &#36;{readFileSync(lab.p('ci.pub'), 'utf8').split(' ').slice(0, 2).join(' ')}&#92;n&#96;);
  const r = await lab.sh('ssh', lab.sshArgs('x', wrong));
  console.log(r.text.split('&#92;n').filter((l) =&gt; /CHANGED|verification failed/.test(l)).join('&#92;n'));
  console.log(&#96;mã &#36;{r.code}&#96;);
} finally {
  clearTimeout(guard);
  lab.stop();
}</code></pre>
<pre><code class="language-bash">node 02-deploy-ssh.mjs</code></pre>
<div class="out">
== commit c1
previous=none
deployed=2f22765d
200 /health dung ban
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát job: 0

== commit c2
previous=2f22765d
deployed=6b1f5330
200 /health dung ban
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát job: 0

== commit c3 (ảnh thiếu route /api/phong)
previous=6b1f5330
deployed=a625406f
200 /health dung ban
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG: route cot loi
== deploy hong: lui ve 6b1f5330
previous=a625406f
deployed=6b1f5330
200 /health dung ban
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát job: 1
máy chủ đang chạy: c2

== nhánh không protected: biến SSH không được cấp
ci/ssh-deploy.sh: line 4: SSH_PRIVATE_KEY: thieu bien: nhanh chua protected hoac sai environment scope
mã thoát job: 1

== biến tạo nhầm kiểu Variable: chứa NỘI DUNG khoá
SSH_PRIVATE_KEY phai la bien kieu File
mã thoát job: 1

== kẻ cầm được khoá CI xin chạy việc khác
id                     mã 2  tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'
cat /etc/passwd        mã 2  tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'
deploy 2f22765d; id    mã 2  tu choi: chi nhan 'deploy &lt;sha 40 ky tu&gt;'

== known_hosts ghim sai khoá máy chủ
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
Host key verification failed.
mã 255</div>
<p>Đây là SSH thật, chạy trên máy soạn; "ảnh" chỉ là một tệp nhỏ, và SHA được in rút còn 8 ký tự. Sáu điều rút ra:</p>
<ul>
<li>Biến chứa nội dung khoá thay vì đường dẫn thì script dừng ở dòng <code>[ -f … ]</code>; log chỉ có một câu báo lỗi, không có dòng nào của khoá.</li>
<li>Commit <code>c3</code> có <code>/health</code> đúng bản nhưng <code>/api/phong</code> trả 404. Script lùi về <code>c2</code>, smoke lại, và <strong>vẫn thoát mã 1</strong>. Production khoẻ lại không có nghĩa là lần deploy thành công.</li>
<li>Thiếu biến thì script dừng ngay ở dòng kiểm, với câu chỉ đúng chỗ cần xem.</li>
<li>Cầm được khoá CI cũng không chạy được <code>id</code>. Việc còn làm được là deploy một bản <em>đã có sẵn</em>, kể cả bản cũ có lỗ hổng. Vẫn là rủi ro, chỉ nhỏ hơn nhiều.</li>
<li>Khoá máy chủ không khớp thì <code>ssh</code> dừng với mã 255.</li>
<li>Nếu việc tráo hỏng giữa chừng (máy chủ đã in <code>previous=</code> rồi mới lỗi), script cũng đi vào nhánh lùi; bị từ chối ngay từ đầu thì không có <code>previous</code> và không lùi.</li>
</ul>
<p>Tự lùi chỉ an toàn khi bản cũ còn chạy được với CSDL hiện tại. Nếu lần deploy có migration xoá cột, lùi mã sẽ không lùi dữ liệu; xem lại <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>.</p>

<h3>8. resource_group: xếp hàng, nhưng xếp theo thứ tự nào?</h3>
<p><code>resource_group</code> là một cái ổ khoá có tên trong <strong>một project</strong>: mỗi lúc một job được giữ, job khác chờ (log ghi <code>Waiting for resource</code>). Tên giống nhau ở hai project khác nhau không phải là bạn đã khoá chung. Thứ tự lấy job đang chờ gọi là process mode:</p>
<table>
<thead><tr><th>Process mode</th><th>Theo tài liệu</th><th>Điều cần biết</th></tr></thead>
<tbody>
<tr><td><code>unordered</code> (mặc định)</td><td>Job nào sẵn sàng thì xử lý</td><td>Không hứa thứ tự</td></tr>
<tr><td><code>oldest_first</code></td><td>Job sắp tới có pipeline ID nhỏ nhất</td><td>Chạy lần lượt cũ → mới, có thể phải đợi</td></tr>
<tr><td><code>newest_first</code></td><td>Job sắp tới có pipeline ID lớn nhất</td><td>Job phải idempotent (chạy lại không hại)</td></tr>
<tr><td><code>newest_ready_first</code></td><td>Trong các job <em>đang chờ</em> khoá, ID lớn nhất</td><td>Job phải idempotent</td></tr>
</tbody>
</table>
<p>Tệp <code>03-hang-doi.mjs</code> đọc chính tệp YAML ở trên rồi cho ba pipeline tranh nhau:</p>
<pre><code class="language-javascript">// MÔ PHỎNG resource_group và bốn process mode.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/resource_groups');
const ci = yaml.load(readFileSync(new URL('ssh.gitlab-ci.yml', import.meta.url), 'utf8'));
const [name, job] = Object.entries(ci).find(([, j]) =&gt; j?.resource_group);
console.log(&#96;job &#36;{name}, resource_group: &#36;{job.resource_group}&#96;);

// pipeline cũ nhất (#101) lại tới stage deploy MUỘN nhất vì test chạy chậm
const pipelines = [
  { id: 101, commit: 'c1', ready: 9 },
  { id: 102, commit: 'c2', ready: 2 },
  { id: 103, commit: 'c3', ready: 4 },
];
const DEPLOY_MINUTES = 3;

const pick = {
  // việc nào sẵn sàng trước chạy trước (một khả năng; GitLab không hứa thứ tự)
  unordered: (up) =&gt; [...up].sort((a, b) =&gt; a.ready - b.ready)[0],
  // xét MỌI job sắp tới, kể cả job chưa sẵn sàng
  oldest_first: (up) =&gt; [...up].sort((a, b) =&gt; a.id - b.id)[0],
  newest_first: (up) =&gt; [...up].sort((a, b) =&gt; b.id - a.id)[0],
  // chỉ xét job đang chờ khoá
  newest_ready_first: (up, now) =&gt; up.filter((p) =&gt; p.ready &lt;= now).sort((a, b) =&gt; b.id - a.id)[0]
    ?? [...up].sort((a, b) =&gt; a.ready - b.ready)[0],
};

for (const [mode, choose] of Object.entries(pick)) {
  let upcoming = [...pipelines];
  let now = 0;
  const log = [];
  let last;
  while (upcoming.length) {
    const next = choose(upcoming, now);
    const start = Math.max(now, next.ready);
    now = start + DEPLOY_MINUTES;
    log.push(&#96;#&#36;{next.id}(&#36;{next.commit}) phút &#36;{start}-&#36;{now}&#96;);
    upcoming = upcoming.filter((p) =&gt; p !== next);
    last = next;
  }
  console.log(&#96;&#92;n&#36;{mode}&#96;);
  console.log(&#96;  &#36;{log.join(' · ')}&#96;);
  console.log(&#96;  production cuối cùng chạy &#36;{last.commit}&#36;{last.commit === 'c3' ? ' (mới nhất)' : ' (CŨ hơn c3)'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 03-hang-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/resource_groups
job deploy-production, resource_group: production

unordered
  #102(c2) phút 2-5 · #103(c3) phút 5-8 · #101(c1) phút 9-12
  production cuối cùng chạy c1 (CŨ hơn c3)

oldest_first
  #101(c1) phút 9-12 · #102(c2) phút 12-15 · #103(c3) phút 15-18
  production cuối cùng chạy c3 (mới nhất)

newest_first
  #103(c3) phút 4-7 · #102(c2) phút 7-10 · #101(c1) phút 10-13
  production cuối cùng chạy c1 (CŨ hơn c3)

newest_ready_first
  #102(c2) phút 2-5 · #103(c3) phút 5-8 · #101(c1) phút 9-12
  production cuối cùng chạy c1 (CŨ hơn c3)</div>
<p>Mô phỏng giả định cả ba job đã có trong danh sách từ phút 0 và đều được chạy; nó bỏ qua job manual chưa ai bấm, job bị huỷ và runner bận. Bài học: <strong>"mỗi lúc một job" không có nghĩa là "bản mới nhất thắng"</strong>. Ở kịch bản này chỉ <code>oldest_first</code> kết thúc bằng <code>c3</code>. <code>unordered</code> và <code>newest_ready_first</code> tình cờ giống nhau; phần Thực hành sẽ tách chúng ra.</p>
<p>Đổi process mode bằng API, không phải bằng YAML (nhóm phải đã tồn tại, tức đã có job dùng tên đó):</p>
<pre><code class="language-bash">curl --request PUT &#92;
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  --data "process_mode=oldest_first" &#92;
  --url "https://gitlab.com/api/v4/projects/&lt;PROJECT_ID&gt;/resource_groups/production"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> phản hồi JSON của nhóm <code>production</code> với <code>process_mode</code> mới. <code>$GITLAB_TOKEN</code> là token của bạn, đặt trong shell, đừng ghi vào repo. <strong>Đạt khi:</strong> giá trị trả về là <code>oldest_first</code>.</p></div>
<p>Còn hai thứ nên biết. Cài đặt <strong>Prevent outdated deployment jobs</strong> làm job deploy cũ bị fail thay vì đè bản mới; tài liệu ghi "tuổi" tính theo <em>giờ job bắt đầu</em>, không theo giờ commit, nên hãy đọc ví dụ của trang đó trước khi tin. Và nếu pipeline cha gọi pipeline con cùng dùng một <code>resource_group</code>, với <code>oldest_first</code> hai bên có thể chờ nhau mãi (deadlock); tài liệu khuyên đặt <code>resource_group</code> ở job trigger của pipeline cha và khai <code>trigger:strategy</code>.</p>

<h3>9. Khoá của GitLab không thấy người SSH tay, và job bị huỷ không dừng máy chủ cho gọn</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">resource_group</span><span class="lz-v">Chặn job với job trong cùng project. Không thấy người SSH tay, script ở máy nhà, project khác.</span></div>
<div class="lz-layer"><span class="lz-k">khoá trên máy chủ</span><span class="lz-v">Chặn mọi đường đi qua cùng script deploy. Người đến sau nhận mã 75.</span></div>
<div class="lz-layer"><span class="lz-k">kỷ luật đội</span><span class="lz-v">Không ai chạy docker compose up thẳng, bỏ qua script.</span></div>
</div>
<p>Điều thứ hai ít người nghĩ tới: job bị Cancel hoặc hết giờ thì <code>ssh</code> phía job chết, còn script trên máy chủ thì sao? Tệp <code>04-chong-va-dut.mjs</code> giả việc đó bằng cách giết client <code>ssh</code>:</p>
<pre><code class="language-javascript">// Chạy THẬT: (a) hai đường deploy chạm nhau trên máy chủ, (b) kết nối đứt giữa chừng.
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, appendFileSync } from 'node:fs';
import { startLab, sha, sleep } from './may-tap.mjs';

const lab = await startLab({ c1: 'ok', c2: 'ok', c3: 'ok' });
const guard = setTimeout(() =&gt; { lab.stop(); process.exit(1); }, 18000);
const name = (s) =&gt; ['c1', 'c2', 'c3'].find((c) =&gt; sha(c) === s) ?? s;
const short = (s) =&gt; s.trim().replace(/&#92;b[0-9a-f]{40}&#92;b/g, name).replaceAll('&#92;n', ' | ');
try {
  console.log('== (a) job GitLab và một người deploy tay cùng lúc');
  const first = lab.sh('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c1')}&#96;));
  await sleep(300);
  const second = await lab.sh('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c2')}&#96;));
  const a = await first;
  console.log(&#96;đến trước: mã &#36;{a.code}  &#36;{short(a.text)}&#96;);
  console.log(&#96;đến sau  : mã &#36;{second.code}  &#36;{short(second.text)}&#96;);

  console.log('&#92;n== (b) job bị huỷ khi máy chủ đang tráo');
  const client = spawn('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c3')}&#96;), { stdio: 'ignore' });
  await sleep(500);
  client.kill('SIGTERM');
  console.log('client ssh đã bị giết ở giây 0,5');
  await sleep(1500);
  console.log(&#96;máy chủ tập sau đó đang chạy: &#36;{name(lab.current())}&#96;);
  const again = await lab.sh('ssh', lab.sshArgs(&#96;deploy &#36;{sha('c1')}&#96;));
  console.log(&#96;lần deploy kế tiếp: mã &#36;{again.code} (khoá không bị kẹt nếu là 0)&#96;);

  console.log('&#92;n== (c) cùng việc đó với script KHÔNG tách output khỏi kết nối');
  const naive = [
    'set -eu',
    &#96;d=&#36;{lab.dir}&#96;,
    'echo "buoc 1: dung ban cu"; echo DUNG &gt; "$d/service"',
    'sleep 1',
    'echo "buoc 2: bat ban moi"',
    'echo CHAY &gt; "$d/service"',
    '',
  ].join('&#92;n');
  writeFileSync(lab.p('nhan-lenh.sh'), naive);
  const c2 = spawn('ssh', lab.sshArgs('x'), { stdio: 'ignore' });
  await sleep(500);
  c2.kill('SIGTERM');
  await sleep(1500);
  console.log(&#96;trạng thái dịch vụ: &#36;{readFileSync(lab.p('service'), 'utf8').trim()}&#96;);

  writeFileSync(lab.p('nhan-lenh.sh'), naive.replace('set -eu', &#96;set -eu&#92;nexec &gt;&gt; &#36;{lab.dir}/deploy.log 2&gt;&amp;1&#96;));
  const c3 = spawn('ssh', lab.sshArgs('x'), { stdio: 'ignore' });
  await sleep(500);
  c3.kill('SIGTERM');
  await sleep(1500);
  console.log(&#96;thêm "exec &gt;&gt; deploy.log" rồi thử lại: &#36;{readFileSync(lab.p('service'), 'utf8').trim()}&#96;);
} finally {
  clearTimeout(guard);
  lab.stop();
}</code></pre>
<pre><code class="language-bash">node 04-chong-va-dut.mjs</code></pre>
<div class="out">== (a) job GitLab và một người deploy tay cùng lúc
đến trước: mã 0  previous=none | deployed=c1
đến sau  : mã 75  dang co lan deploy khac: thoat

== (b) job bị huỷ khi máy chủ đang tráo
client ssh đã bị giết ở giây 0,5
máy chủ tập sau đó đang chạy: c3
lần deploy kế tiếp: mã 0 (khoá không bị kẹt nếu là 0)

== (c) cùng việc đó với script KHÔNG tách output khỏi kết nối
trạng thái dịch vụ: DUNG
thêm "exec &gt;&gt; deploy.log" rồi thử lại: CHAY</div>
<p>Đoạn (c) là bẫy thật: script dừng dịch vụ, kết nối đứt, rồi lệnh <code>echo</code> kế tiếp ghi vào một ống đã đóng và script chết. Dịch vụ ở lại trạng thái <strong>DUNG</strong>. Chỉ thêm một dòng <code>exec &gt;&gt; deploy.log 2&gt;&amp;1</code> thì nó chạy tới cùng. Đây là một lần chạy trên máy soạn, giết client bằng tay; chưa thử bằng nút Cancel của GitLab, và máy chủ Linux có thể cư xử khác đôi chút. Quy tắc an toàn không đổi: đoạn tráo không được phụ thuộc kết nối còn sống. Cũng đừng trông vào <code>after_script</code> để cứu: theo tài liệu, mặc định nó không chạy cho job hết giờ.</p>

<h3>10. Soát tệp CI trước khi push</h3>
<p><code>xau.gitlab-ci.yml</code> gom các lỗi hay thấy trong hướng dẫn chép trên mạng:</p>
<pre><code class="language-yaml">deploy-production:
  image: node:22
  variables:
    SSH_PRIVATE_KEY: "dan-khoa-vao-day"
  interruptible: true
  retry: 2
  before_script:
    - echo "$SSH_PRIVATE_KEY" &gt; key
    - cat key
    - ssh-keyscan "$DEPLOY_HOST" &gt;&gt; ~/.ssh/known_hosts
  script:
    - ssh -o StrictHostKeyChecking=no -i key deploy@$DEPLOY_HOST "./deploy.sh latest"
  environment:
    name: production</code></pre>
<pre><code class="language-javascript">// Đọc tệp CI bằng js-yaml rồi soát luật của bài (KHÔNG phải CI Lint), sau đó shellcheck thật.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const rules = [
  ['thiếu resource_group', (j) =&gt; !j.resource_group],
  ['interruptible: true trên job deploy', (j) =&gt; j.interruptible === true],
  ['retry tự chạy lại deploy', (j) =&gt; j.retry !== undefined],
  ['khoá SSH khai trong YAML (nằm trong Git)', (j) =&gt; 'SSH_PRIVATE_KEY' in (j.variables ?? {})],
  ['cat/echo khoá', (j, s) =&gt; /(cat|tee) +"?&#92;$?&#92;{?(SSH_PRIVATE_KEY|key)|echo +"&#92;$SSH_PRIVATE_KEY"/.test(s)],
  ['ssh-keyscan trong job', (j, s) =&gt; /ssh-keyscan/.test(s)],
  ['tắt kiểm khoá máy chủ', (j, s) =&gt; /StrictHostKeyChecking[= ]no/.test(s)],
  ['deploy tag latest', (j, s) =&gt; /&#92;blatest&#92;b/.test(s)],
];

for (const file of ['ssh.gitlab-ci.yml', 'xau.gitlab-ci.yml']) {
  const ci = yaml.load(readFileSync(new URL(file, import.meta.url), 'utf8'));
  console.log(&#96;== &#36;{file} (khoá cấp cao: &#36;{Object.keys(ci).join(', ')})&#96;);
  const job = ci['deploy-production'];
  const script = [...(job.before_script ?? []), ...job.script].join('&#92;n');
  const found = rules.filter(([, bad]) =&gt; bad(job, script)).map(([text]) =&gt; &#96;  ✗ &#36;{text}&#96;);
  console.log(found.length ? found.join('&#92;n') : '  đạt mọi luật');
}
const here = fileURLToPath(new URL('.', import.meta.url));
const scripts = ['ssh-deploy.sh', 'smoke-ban.sh', 'nhan-lenh.sh', 'server-docker.sh'];
execFileSync('shellcheck', scripts, { cwd: here, stdio: 'inherit' });
console.log(&#96;shellcheck &#36;{scripts.join(' ')}: không có cảnh báo&#96;);</code></pre>
<pre><code class="language-bash">node 05-soi.mjs</code></pre>
<div class="out">== ssh.gitlab-ci.yml (khoá cấp cao: stages, default, test, deploy-production)
  đạt mọi luật
== xau.gitlab-ci.yml (khoá cấp cao: deploy-production)
  ✗ thiếu resource_group
  ✗ interruptible: true trên job deploy
  ✗ retry tự chạy lại deploy
  ✗ khoá SSH khai trong YAML (nằm trong Git)
  ✗ cat/echo khoá
  ✗ ssh-keyscan trong job
  ✗ tắt kiểm khoá máy chủ
  ✗ deploy tag latest
shellcheck ssh-deploy.sh smoke-ban.sh nhan-lenh.sh server-docker.sh: không có cảnh báo</div>
<p>Đây là luật của đội viết thành mã, không phải kiểm cú pháp của GitLab; tệp xấu vẫn có thể được GitLab nhận. Cú pháp thật kiểm bằng CI Lint trong pipeline editor. Luật dựa trên mẫu chữ nên người cố tình vẫn lách được; người review vẫn phải đọc.</p>

<h3>11. Chạy trên GitLab của bạn</h3>
<p>Cần một VPS (hoặc máy Linux) mà runner nối tới được. Runner của GitLab.com đi qua Internet; nhiều công ty không mở SSH ra Internet mà đặt runner riêng trong mạng nội bộ.</p>
<p>Trước khi push, bốn việc phải xong: VPS đã chuẩn bị (mục 5); các biến đã tạo (mục 2, với <code>DEPLOY_USER</code> là <code>deploy</code>); <code>/health</code> và <code>Dockerfile</code> đã sửa (mục 7); repo vẫn còn <code>ci/thu-anh.sh</code> và <code>ci/tag-anh.sh</code> của bài 8.1.</p>
<pre><code class="language-bash">cd ~/jgc-lab/labflow        <span class="tok-comment"># đổi theo nơi bạn clone</span>
mkdir -p ci
cp ../b83/ssh-deploy.sh ../b83/smoke-ban.sh ci/
cp ../b83/ssh.gitlab-ci.yml .gitlab-ci.yml   <span class="tok-comment"># thay tệp cũ, nhớ giữ bản sao</span>
<span class="tok-comment"># DỪNG: ghép build-image (khối bên dưới) vào .gitlab-ci.yml rồi mới chạy tiếp</span>
git add ci .gitlab-ci.yml src/server.mjs Dockerfile
git commit -m "ci: deploy over SSH with resource_group and smoke test"
git push origin main</code></pre>
<p><code>ssh.gitlab-ci.yml</code> chưa build ảnh, và chỉ khai <code>stages: [test, deploy]</code>. Job <code>build-image</code> khai <code>stage: build</code>, nên dán mỗi job vào là GitLab báo cấu hình không hợp lệ. Phải làm cả hai: đổi thành <code>stages: [test, build, deploy]</code> (thay dòng cũ, không thêm dòng thứ hai) và chép <em>cả khối</em> <code>build-image</code>. Khối dưới đây là của bài 8.1, đã thêm <code>--build-arg</code>; nếu bạn đã đổi runner hay cache cho job này thì giữ phần của bạn và chỉ thêm <code>--build-arg</code>:</p>
<pre><code class="language-yaml"># Sửa dòng stages của .gitlab-ci.yml, rồi dán nguyên job build-image vào cùng tệp.
stages: [test, build, deploy]

build-image:
  stage: build
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
    - if: $CI_COMMIT_TAG
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .
        sh ci/thu-anh.sh "$IMAGE"
      fi
    - sh ci/tag-anh.sh &gt; tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" &amp;&amp; docker push "$t" || exit 1; done &lt; tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" &gt; build.env
  artifacts:
    reports:
      dotenv: build.env</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, không có VPS) — trên máy bạn, cần thấy:</strong> job <code>test</code> và <code>build-image</code> xanh, <code>deploy-production</code> chờ nút ▶. Bấm xong, log có <code>previous=</code>, <code>deployed=</code>, <code>SMOKE OK</code>; log không chứa một dòng nào của khoá. Nếu nhánh <code>main</code> không cho push thẳng thì đi qua merge request. <strong>Đạt khi:</strong> mở <code>$APP_URL/health</code> thấy đúng SHA của commit.</p></div>
<p>Khi job đỏ, khoanh theo thông báo:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">"thieu bien …"</div><div class="lz-nsub">Nhánh <code>main</code> chưa được bảo vệ, sai environment scope, hoặc gõ sai tên biến.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">invalid format / error in libcrypto</div><div class="lz-nsub">Giá trị khoá mất dòng cuối, dính CRLF hoặc dán thiếu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Permission denied (publickey)</div><div class="lz-nsub">Khoá công khai chưa ở đúng tài khoản, sai DEPLOY_USER, hoặc quyền tệp trên máy chủ sai. Đọc log sshd.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Host key verification failed</div><div class="lz-nsub">known_hosts thiếu hoặc không khớp (đổi VPS, đổi cổng, đổi tên máy). Đối chiếu vân tay, đừng tắt kiểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">"dang co lan deploy khac" (mã 75) hoặc Waiting for resource</div><div class="lz-nsub">Có lượt deploy khác đang giữ khoá. Tìm nó trước, đừng xoá khoá vội.</div></div></div>
</div>
<p>Khoá <code>mkdir</code> của máy tập có một điểm yếu: bị <code>kill -9</code> thì thư mục <code>lock.d</code> ở lại. Trên Linux, <code>flock</code> tự nhả khi các tiến trình giữ nó đã thoát, nên bản VPS dùng <code>flock</code>.</p>

<h3>Cùng việc đó trên ba nền</h3>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Cất khoá SSH</td><td>Environment secret (job tự ghi ra tệp)</td><td>Credential "SSH Username with private key"</td><td>Biến kiểu File, Protected, scope</td></tr>
<tr><td>Dùng khoá</td><td><code>printf</code> ra tệp rồi <code>ssh -i</code></td><td><code>sshUserPrivateKey</code> hoặc <code>sshagent</code></td><td><code>ssh -i "$SSH_PRIVATE_KEY"</code></td></tr>
<tr><td>Một deploy mỗi lần</td><td><code>concurrency</code></td><td><code>disableConcurrentBuilds()</code>; <code>lock</code> (plugin Lockable Resources)</td><td><code>resource_group</code></td></tr>
</tbody>
</table>
<p>Phía Jenkins đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>. Máy chủ và script <code>nhan-lenh</code> không đổi giữa ba nền: đó là phần đáng đầu tư.</p>

<h3>cuongthai.com: có cần làm vậy không?</h3>
<div class="note-ct"><p>Hiện cuongthai.com deploy bằng <code>deploy-nha.sh</code> chạy tay; ảnh build ở máy nhà, VPS kéo về và tráo; bí mật nằm trong tệp <code>.env</code> trên VPS; sau deploy có smoke test chặn route 404. Với một người làm, thế là đủ, và còn không phải giao khoá VPS cho một dịch vụ bên ngoài. Chuyển deploy vào CI đáng làm khi có người thứ hai cần deploy mà không nên có shell trên máy chủ, hoặc cần sổ ghi ai đưa bản nào lên lúc nào. Nếu chuyển, giữ khoá chống chạy chồng <em>trên VPS</em> để đường cũ và đường mới không đè nhau.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p><code>.gitlab-ci.yml</code> và script deploy nằm trong repo, được review như code. Khoá chia theo môi trường và theo project, có người chịu trách nhiệm xoay (thay) định kỳ và khi có người rời đội. Production thường chạy trên runner riêng, và nhiều nơi bỏ hẳn SSH để dùng công cụ phát hành khác (sẽ học kỹ ở <a href="/courses/kubernetes">Kubernetes</a>, đang soạn). Bảo vệ nhánh và cô lập runner là chuyện của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>. Intern hay được giao: "job deploy đỏ, xem vì sao", "thay <code>StrictHostKeyChecking=no</code> bằng khoá ghim", "thêm smoke test". Việc nên làm đầu tiên là đọc log và hỏi trước khi bấm chạy lại một job đụng production.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Bạn cất khoá SSH trong GitLab CI thế nào?</strong><br>Trả lời mẫu: biến CI/CD kiểu File, Protected, giới hạn environment <code>production</code>; không nằm trong repo; job dùng đường dẫn, <code>chmod 400</code>, không in ra. Đào sâu: "vì sao không bật Masked?" (khoá nhiều dòng, không đạt điều kiện che). Lỗi hay gặp: nghĩ biến nào cũng tự được che.</p>
<p><strong>2. (Intern/fresher) Vì sao không dùng <code>StrictHostKeyChecking=no</code>?</strong><br>Trả lời mẫu: nó chấp nhận bất kỳ máy nào trả lời ở địa chỉ đó. Ghim <code>known_hosts</code> đã đối chiếu vân tay. Đào sâu: "<code>ssh-keyscan</code> trong job thì sao?" (vẫn tin kẻ đứng giữa). Lỗi hay gặp: nói "SSH đã mã hoá nên an toàn".</p>
<p><strong>3. (1–2 năm) Hai người merge liền nhau, làm sao để bản cũ không đè bản mới?</strong><br>Trả lời mẫu: <code>resource_group</code> để không chạy chồng; chọn process mode hoặc bật chặn deploy cũ; khoá trên máy chủ; deploy theo SHA. Đào sâu: "<code>resource_group</code> có bảo đảm thứ tự không?" (mặc định không). Lỗi hay gặp: dừng ở "thêm <code>resource_group</code> là xong".</p>
<p><strong>4. (3 năm trở lên) Khoá deploy bị lộ, bạn làm gì và thiết kế lại ra sao?</strong><br>Trả lời mẫu: gỡ khoá công khai khỏi máy chủ, cấp khoá mới, xem log đăng nhập và lịch sử deploy, tìm đường lộ. Thiết kế: forced command, khoá riêng từng môi trường, runner riêng, cân nhắc kiểu máy chủ tự kéo hoặc thông tin xác thực ngắn hạn. Đào sâu: "khoá chỉ gọi được <code>deploy &lt;sha&gt;</code> thì còn hại gì?" (đưa bản cũ có lỗ hổng lên). Lỗi hay gặp: xoá biến trên GitLab mà quên <code>authorized_keys</code>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-khoa-tep.mjs</code>. Chỉ ra dòng nào làm lộ khoá và viết ba việc phải làm sau đó.</li>
<li>Trong <code>02-deploy-ssh.mjs</code>, đổi <code>c3: 'thieu-route'</code> thành <code>c3: 'ok'</code>. Đoán mã thoát của job <code>c3</code> rồi chạy; đổi về.</li>
<li>Trong <code>03-hang-doi.mjs</code>, đổi <code>ready: 9</code> của <code>c1</code> thành <code>ready: 1</code>. Đoán bản cuối của <code>unordered</code> và <code>newest_ready_first</code>.</li>
<li>Trong <code>nhan-lenh.sh</code>, xoá <em>cả khối</em> <code>if … fi</code> của khoá, chạy <code>04-chong-va-dut.mjs</code> và xem dòng "đến sau"; rồi trả khối về.</li>
<li>Sửa <code>xau.gitlab-ci.yml</code> tới khi <code>05-soi.mjs</code> in "đạt mọi luật" cho cả hai tệp.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 job <code>c3</code> thoát mã 0 và không có dòng lùi; bước 3 <code>unordered</code> kết thúc bằng <code>c3</code> còn <code>newest_ready_first</code> bằng <code>c2</code>; bước 4 "đến sau" đổi từ mã 75 thành mã 0 (hai lượt cùng chạy); bước 5 cả hai tệp đạt.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">file type variable (biến kiểu tệp)</span><span class="v">Giá trị ghi ra tệp tạm; biến chứa đường dẫn.</span></div>
<div class="kv"><span class="k">known_hosts (sổ khoá máy chủ)</span><span class="v">Danh sách khoá của các máy mà ssh chấp nhận.</span></div>
<div class="kv"><span class="k">forced command (lệnh bị ép)</span><span class="v">command="…" trong authorized_keys: khoá chỉ chạy chương trình đó.</span></div>
<div class="kv"><span class="k">resource_group (nhóm tài nguyên)</span><span class="v">Ổ khoá có tên trong project: mỗi lúc một job.</span></div>
<div class="kv"><span class="k">process mode (chế độ lấy hàng đợi)</span><span class="v">Quy tắc chọn job nào được giữ khoá tiếp theo.</span></div>
<div class="kv"><span class="k">smoke test (kiểm nhanh sau deploy)</span><span class="v">Vài lời gọi xác nhận đúng bản và route cốt lõi còn sống.</span></div>
<div class="kv"><span class="k">deploy token (token triển khai)</span><span class="v">Token của project; ở đây chỉ quyền đọc registry.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khoá SSH để trong biến File, Protected, scope <code>production</code>; nó không che được nên không bao giờ in ra.</li>
<li>Dùng nhầm biến thường với <code>ssh -i</code> làm cả khoá riêng vào log.</li>
<li>Ghim <code>known_hosts</code>; phía máy chủ ép khoá vào một động từ <code>deploy &lt;sha&gt;</code>.</li>
<li><code>resource_group</code> chống chạy chồng giữa các job, không tự bảo đảm bản mới nhất thắng.</li>
<li>Khoá trên máy chủ chặn đường ngoài GitLab; đoạn tráo không ghi vào kết nối SSH.</li>
<li>Smoke test hỏi đúng SHA và route cốt lõi; lùi xong job vẫn đỏ.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/ssh_keys/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Use SSH keys in CI/CD jobs</span><span class="lc-sub">Biến File cho khoá, SSH_KNOWN_HOSTS, lỗi libcrypto.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Kiểu File, điều kiện Masked, Protected.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Bốn process mode và bẫy deadlock.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/api/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups API</span><span class="lc-sub">Đổi process mode, xem job sắp tới.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_safety/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment safety</span><span class="lc-sub">Chặn job deploy cũ đè bản mới.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">interruptible, timeout, retry, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/deploy_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deploy tokens</span><span class="lc-sub">Token chỉ đọc registry cho VPS.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd.8" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd(8)</span><span class="lc-sub">command=, restrict, SSH_ORIGINAL_COMMAND.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Script trong CI bị sửa để lấy biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Pipeline security on GitLab: protected branches, runner isolation, the 31/01/2017 outage lessons|||8.4 — Bảo mật pipeline trên GitLab: nhánh bảo vệ, cô lập runner, bài học sự cố 31/01/2017",
      slug: "jgc-8-4-bao-mat-gitlab",
      type: "LESSON",
      isFreePreview: true,
      description: "Soát ai chạy được mã trên runner cầm bí mật, dựng runner production riêng, rút bài học sự cố GitLab.com 2017 và viết bài diễn tập phục hồi chạy theo lịch.",
      // tiêu đề Gemini đề xuất (chưa dùng): 8.4 — Pipeline security on GitLab: protected branches, runner isolation, 31/01/2017 lessons|||8.4 — Bảo mật pipeline GitLab: nhánh bảo vệ, cô lập runner, bài học 31/01/2017
      content: `${SL('jgc-08-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · protected branches, production runners, restore drills</span>
<h2>Production secrets are safe only when every path that can run code near them is locked, and a backup is trustworthy only after you have restored it</h2>
<p class="lead">This lesson answers two questions. First: who in the project can make their own code run on the runner that holds the production key? Second: if something bad still happens, are you sure you can get the data back? Afterwards you can audit the protection settings of a GitLab project and write a scheduled restore drill.</p>
<p>First week of an internship: you get the Developer role and the task "fix the red pipeline". You may edit <code>.gitlab-ci.yml</code> and push branches. So can you read the production SSH key? If the answer is "yes", that is not your fault, but it is a hole in the project. This lesson shows how to see it.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — self-hosted security</a>: a self-hosted runner executes code other people wrote, so treat it as a machine that can be taken over and keep it away from anything valuable. This lesson does not prove that again; it goes into GitLab's own locks.</p></div>
<p>Three pieces of this course are reused: runners and tags (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>), Protected and Masked variables (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>), protected environments and manual approval (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>). In short: a Protected variable exists only on protected branches and tags; a Protected runner takes jobs from those <em>refs</em> only (ref is the common word for a branch or a tag). This lesson joins the pieces into one lock system and looks for ways around it.</p>

<p><strong>You need:</strong> the <code>labflow</code> project and the runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. On your machine: Node 22+, <code>bash</code>, <code>sqlite3</code> (built into macOS; on Ubuntu/WSL install the <code>sqlite3</code> package). Create a folder <code>jgc-lab/b84</code> next to the <code>node_modules</code> that contains <code>js-yaml</code>, and put every file of this lesson flat inside it.</p>

<h3>1. Analogy: a safe behind four doors</h3>
<p>The production key is the money in the safe. A bad actor does not need to crack the safe. They only need to <strong>get their code to run inside a job that holds the key</strong>. Four doors stand between them and the safe:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Who can get code into a protected branch?</div><div class="lz-nsub">Protected branches, protected tags, mandatory merge requests.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which pipelines receive secret variables?</div><div class="lz-nsub">Protected variables, environment scope.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Which jobs may land on the production machine?</div><div class="lz-nsub">Protected runner, its own tag, no untagged jobs.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What can that machine reach, and what survives a job?</div><div class="lz-nsub">Executor, privileged mode, network, shared disk.</div></div></div>
</div>
<p>One open door is enough to lose the whole system. So we check each door, then assume all four have failed and ask: can we still get the data back?</p>

<h3>2. Door 1: the protected branch</h3>
<p>A <strong>protected branch</strong> is a rule under <strong>Settings → Repository → Branch rules</strong>: who may push and who may merge into this branch. According to the documentation, the default branch is protected out of the box: only Maintainers can push and merge, and nobody can force push (overwrite history). Somebody may have changed that since, so always open the page and look.</p>
<table>
<thead><tr><th>Setting</th><th>Meaning</th><th>Suggested for <code>main</code></th></tr></thead>
<tbody>
<tr><td>Allowed to merge</td><td>Who can merge through a merge request</td><td>Maintainers</td></tr>
<tr><td>Allowed to push and merge</td><td>Who can push directly, without a merge request</td><td>No one</td></tr>
<tr><td>Allowed to force push</td><td>Lets people with push access rewrite history</td><td>Off</td></tr>
<tr><td>Require approval from code owners</td><td>Files with an owner (declared in <code>CODEOWNERS</code>) need that owner's approval. Premium and Ultimate only</td><td>On for <code>.gitlab-ci.yml</code> and <code>ci/</code> if your tier has it</td></tr>
</tbody>
</table>
<p>The same permission decides who runs pipelines. The documentation says that on a protected branch, only a user <em>allowed to merge or push to that branch</em> can run manual or scheduled pipelines, use trigger tokens, start manual jobs, and retry or cancel jobs. In other words, adding someone to "Allowed to merge" on <code>main</code> also hands them the ability to touch production secrets. The documentation gives exactly that advice.</p>
<p>A <strong>protected tag</strong> (<strong>Settings → Repository → Protected tags</strong>) does the same for version labels: only people on the "Allowed to create" list can create or delete a matching tag. If your release pipeline runs on <code>v*</code> tags and those tags are not protected, either the job cannot see the Protected variables, or somebody "fixes" it by switching Protected off. Both are bad.</p>

<h4>Try it 1: who can reach what</h4>
<p>The file <code>quyen.yml</code> describes a <code>labflow</code> project with two deliberate mistakes. It is input for the simulator, not a file GitLab reads. The Vietnamese keys mean: protected branches, variables, runners, and "may merge request pipelines use protected resources".</p>
<pre><code class="language-yaml"># Permission model of the labflow project (input for the simulator, not a GitLab file)
nhanh_bao_ve:
  - mau: main
    merge: [maintainer]
    push: []
  - mau: "release/*"
    merge: [maintainer]
    push: [maintainer]
  - mau: "release/thu-*"          # added by someone "so the intern can try things"
    merge: [developer, maintainer]
    push: [developer, maintainer]
bien:
  - ten: PROD_SSH_KEY
    protected: true
  - ten: NPM_TOKEN
    protected: false              # Protected was forgotten
runner:
  - ten: runner-chung
    tags: [jgc-lab]
    protected: false
    chay_job_khong_tag: true
  - ten: runner-production
    tags: [production]
    protected: true
    chay_job_khong_tag: false
mr_duoc_dung_do_bao_ve: false     # checkbox "Allow merge request pipelines to access protected variables and runners"</code></pre>
<pre><code class="language-javascript">// SIMULATION: who can get their code to touch secrets and the production runner?
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const m = yaml.load(readFileSync(new URL('./quyen.yml', import.meta.url), 'utf8'));

// '*' in a branch pattern matches any string
const khop = (mau, ten) =&gt;
  new RegExp('^' + mau.split('*').map((p) =&gt; p.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;')).join('.*') + '$').test(ten);

// several matching rules: permissions are COMBINED (the widest rule wins)
function luat(nhanh) {
  const ds = m.nhanh_bao_ve.filter((l) =&gt; khop(l.mau, nhanh));
  if (!ds.length) return null;
  return {
    khop: ds.map((l) =&gt; l.mau),
    duoc: new Set(ds.flatMap((l) =&gt; [...l.merge, ...l.push])),
  };
}

function xet({ ai, vai, loai, nhanh, dich = 'main' }) {
  // fork: by default the pipeline runs IN the fork project, away from the parent's things
  if (loai === 'fork') return &#96;&#36;{ai} (fork): biến cha=[] runner production=không&#96;;
  let moKhoa = false;
  if (loai === 'branch') {
    const l = luat(nhanh);
    // on a protected branch only those allowed to merge or push can run pipelines
    if (l &amp;&amp; !l.duoc.has(vai)) return &#96;&#36;{ai}: KHÔNG chạy được pipeline trên &#36;{nhanh}&#96;;
    moKhoa = l !== null;
  }
  if (loai === 'mr') {
    // all needed: box ticked, source AND target protected, runner of it may merge/push to target
    moKhoa = m.mr_duoc_dung_do_bao_ve &amp;&amp; luat(nhanh) !== null &amp;&amp; (luat(dich)?.duoc.has(vai) ?? false);
  }
  // 'fork-o-cha': a member runs a fork MR pipeline in the parent project: no Protected things
  const bien = m.bien.filter((b) =&gt; !b.protected || moKhoa).map((b) =&gt; b.ten);
  const may = m.runner.filter((r) =&gt; !r.protected || moKhoa).map((r) =&gt; r.ten);
  return &#96;&#36;{ai} (&#36;{loai} &#36;{nhanh}): biến=[&#36;{bien.join(', ')}] runner=[&#36;{may.join(', ')}]&#96;;
}

console.log('MÔ PHỎNG (không phải GitLab thật) — luật theo docs.gitlab.com: protected branches, variables, runners, merge request pipelines');
const caThu = [
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'feature/dat-phong' },
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'main' },
  { ai: 'trưởng nhóm', vai: 'maintainer', loai: 'branch', nhanh: 'main' },
  { ai: 'intern', vai: 'developer', loai: 'mr', nhanh: 'feature/dat-phong' },
  { ai: 'người lạ', vai: 'none', loai: 'fork', nhanh: 'main' },
  { ai: 'sếp bấm chạy MR của người lạ', vai: 'maintainer', loai: 'fork-o-cha', nhanh: 'main' },
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'release/1.4' },
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'release/thu-cua-toi' },
];
for (const c of caThu) console.log(xet(c));
const l = luat('release/thu-cua-toi');
console.log(&#96;release/thu-cua-toi khớp &#36;{l.khop.length} luật: &#36;{l.khop.join(' + ')}&#96;);
console.log('(bỏ qua: runner của project fork, vai trò tuỳ chỉnh, group, protected tag, environment scope, rules)');</code></pre>
<pre><code class="language-bash">node 01-ai-cham-duoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — luật theo docs.gitlab.com: protected branches, variables, runners, merge request pipelines
intern (branch feature/dat-phong): biến=[NPM_TOKEN] runner=[runner-chung]
intern: KHÔNG chạy được pipeline trên main
trưởng nhóm (branch main): biến=[PROD_SSH_KEY, NPM_TOKEN] runner=[runner-chung, runner-production]
intern (mr feature/dat-phong): biến=[NPM_TOKEN] runner=[runner-chung]
người lạ (fork): biến cha=[] runner production=không
sếp bấm chạy MR của người lạ (fork-o-cha main): biến=[NPM_TOKEN] runner=[runner-chung]
intern: KHÔNG chạy được pipeline trên release/1.4
intern (branch release/thu-cua-toi): biến=[PROD_SSH_KEY, NPM_TOKEN] runner=[runner-chung, runner-production]
release/thu-cua-toi khớp 2 luật: release/* + release/thu-*
(bỏ qua: runner của project fork, vai trò tuỳ chỉnh, group, protected tag, environment scope, rules)</div>
<p>This is a <strong>Node simulation</strong> that keeps the rules from the GitLab pages on branches, variables, runners and merge request pipelines; it skips what the last line lists. The output is in Vietnamese: <code>biến</code> means variables, <code>KHÔNG chạy được</code> means "cannot run", <code>người lạ</code> a stranger, <code>sếp bấm chạy</code> a maintainer pressing Run. Line by line:</p>
<ul>
<li><strong>Feature branch:</strong> the intern still gets <code>NPM_TOKEN</code> because someone forgot to mark it Protected. Editing <code>.gitlab-ci.yml</code> on their own branch is enough.</li>
<li><strong><code>main</code>:</strong> the intern cannot run a pipeline there.</li>
<li><strong>The last case:</strong> the intern obtains <code>PROD_SSH_KEY</code> on <code>release/thu-cua-toi</code>, although the <code>release/*</code> rule allows only Maintainers.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a "narrower" rule to tighten things, and loosening them instead.</strong> When several rules match one branch, the GitLab documentation says the <em>most permissive</em> rule wins. <code>release/thu-*</code> lets Developers push, so every <code>release/thu-…</code> branch is both protected (gets production variables and runners) and fully open to Developers. Avoid it: keep few rules, do not stack patterns, and never give playground branches the same prefix as release branches.</p></div>

<h3>3. Door 2: Protected variables + environment scope</h3>
<p>This door decides which jobs are <em>handed</em> a secret. <strong>Protected</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>) hands the variable only to pipelines on protected refs. <strong>Environment scope</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>) hands it only to jobs declaring a matching <code>environment</code>. But scope alone stops <em>nobody</em>: the environment name is declared in the CI file, so whoever pushes an ordinary branch can write <code>environment: production</code> and match the scope. A production key therefore needs both.</p>
<table>
<thead><tr><th>Settings of <code>PROD_SSH_KEY</code></th><th>A job on an ordinary branch declaring <code>environment: production</code></th></tr></thead>
<tbody>
<tr><td>Scope <code>production</code> only</td><td><strong>Gets the key</strong></td></tr>
<tr><td>Protected only</td><td>Does not get it; but every job on a protected ref sees the key</td></tr>
<tr><td>Protected + scope <code>production</code></td><td>Does not get it; on protected refs, too, only jobs declaring that environment see it</td></tr>
</tbody>
</table>

<h3>4. Ways around: fork merge requests and the job token</h3>
<p>A <strong>fork</strong> (a copy of the project under another account) lets outsiders propose changes. According to the documentation, a merge request from a fork creates a pipeline that by default <em>runs in the fork project</em>, so it sees none of the parent's variables. But a member of the parent project <strong>can trigger that pipeline in the parent project</strong>. It then uses the stranger's CI file together with the parent's variables and runners. The documentation warns plainly: fork merge requests can contain malicious code that steals secrets when the pipeline runs, even before merge.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A stranger opens an MR</span><span class="lz-d">A "typo fix" diff, plus a few lines in the CI file or a test script.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">A member presses Run pipeline</span><span class="lz-d">To see whether tests pass. A warning box must be accepted.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Foreign code runs on your things</span><span class="lz-d">Non-Protected variables and runners of the parent project.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The secret leaves</span><span class="lz-d">Over the network, never printed, so masking does not help.</span></div>
</div>
<p>Defence, following the documentation: read every change in the merge request (above all <code>.gitlab-ci.yml</code> and the scripts it calls) <em>before</em> running a pipeline in the parent project; if you see suspicious code, do not press the button. A project can forbid this altogether with the API setting <code>ci_allow_fork_pipelines_to_run_in_parent_project</code>.</p>
<p>Merge requests <em>inside the same project</em>: the checkbox <strong>Allow merge request pipelines to access protected variables and runners</strong> (Settings → CI/CD → Variables) lets them use Protected resources when both source and target branches are protected, they are in the same project, and the person running it may push or merge to the target. Per the documentation, pipelines for merge requests from forks never get these resources.</p>
<p>The <strong>job token</strong> (<code>CI_JOB_TOKEN</code>) is a temporary pass GitLab issues to each job, with the access level of whoever triggered the pipeline but fewer resources than a personal token. By default a project's allowlist contains only itself. Do not add other projects for convenience: each one added is a place whose job code can knock on your door.</p>

<h3>5. Door 3: a dedicated production runner</h3>
<p>A <strong>runner</strong> is the machine that comes to pick up work. The production runner should be its own machine that only deploys, like a vault key handed to a single shift. Four settings:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Project runner</span><span class="v">Not shared with other projects.</span></div>
<div class="kv"><span class="k">Tag <code>production</code></span><span class="v">A job that wants this machine must ask for it by name.</span></div>
<div class="kv"><span class="k">Protected</span><span class="v">Takes jobs from protected branches or tags only.</span></div>
<div class="kv"><span class="k">Run untagged jobs: OFF</span><span class="v">Never picks up a job without tags.</span></div>
</div>
<p>Create the runner under <strong>Settings → CI/CD → Runners</strong>, mark it Protected and type its tag in the UI, then register it on the deploy machine with the token you receive (keep it in an environment variable, never paste it into a document):</p>
<pre><code class="language-bash">gitlab-runner register --non-interactive --url https://gitlab.com &#92;
  --token "$RUNNER_TOKEN" --executor docker --docker-image node:22-bookworm-slim</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> the command reports a successful registration; the Runners page shows the machine online, marked protected, with tag <code>production</code>. <strong>Done when:</strong> a job tagged <code>production</code> on an unprotected test branch stays pending forever, while on <code>main</code> it runs. For the lab runner in Docker, prefix <code>docker compose exec runner</code> as in lesson 0.1.</p></div>
<p>An extract of that runner's <code>config.toml</code> (not run in this lesson; parsed with a TOML reader to check the syntax):</p>
<pre><code class="language-text"># Extract of the production runner config.toml (register writes the token; not copied here)
concurrent = 1

[[runners]]
  name = "runner-production"
  url = "https://gitlab.com"
  executor = "docker"
  [runners.docker]
    image = "node:22-bookworm-slim"
    privileged = false
    pull_policy = ["always"]
    allowed_images = ["node:22-*"]
    volumes = ["/cache"]</code></pre>
<p><code>concurrent = 1</code>: one job at a time. <code>allowed_images</code>: jobs may only request images matching the pattern. <code>pull_policy</code> is <code>always</code> so that an image already lying on the machine is not used by mistake. <code>privileged = false</code>: the container has no root-like power over the host.</p>

<h4>Try it 2: which machine gets the job</h4>
<pre><code class="language-javascript">// SIMULATION: which machine gets the job? (tags + protected + "Run untagged jobs")
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const { runner } = yaml.load(readFileSync(new URL('./quyen.yml', import.meta.url), 'utf8'));

const nhanDuoc = (r, job, refBaoVe) =&gt; {
  if (r.protected &amp;&amp; !refBaoVe) return false;
  if (!job.tags.length) return r.chay_job_khong_tag;
  return job.tags.every((t) =&gt; r.tags.includes(t)); // the runner must have EVERY tag of the job
};

function bang(tieuDe, ds, jobs) {
  console.log(&#96;== &#36;{tieuDe}&#96;);
  for (const j of jobs) {
    const ai = ds.filter((r) =&gt; nhanDuoc(r, j, j.refBaoVe)).map((r) =&gt; r.ten);
    console.log(&#96;&#36;{j.ten.padEnd(24)} -&gt; &#36;{ai.join(', ') || 'pending (không runner nào nhận)'}&#96;);
  }
}

const jobs = [
  { ten: 'test (main)', tags: [], refBaoVe: true },
  { ten: 'deploy có tag (main)', tags: ['production'], refBaoVe: true },
  { ten: 'deploy quên tag (main)', tags: [], refBaoVe: true },
  { ten: 'job lạ xin tag production', tags: ['production'], refBaoVe: false },
];
console.log('MÔ PHỎNG (không phải GitLab Runner thật) — luật theo docs.gitlab.com/ci/runners/configure_runners');
bang('cấu hình đúng', runner, jobs);
const long = runner.map((r) =&gt; (r.ten === 'runner-production'
  ? { ...r, protected: false, chay_job_khong_tag: true } : r));
bang('runner-production bị nới: bỏ Protected, bật Run untagged jobs', long, jobs);</code></pre>
<pre><code class="language-bash">node 02-tag-runner.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — luật theo docs.gitlab.com/ci/runners/configure_runners
== cấu hình đúng
test (main)              -&gt; runner-chung
deploy có tag (main)     -&gt; runner-production
deploy quên tag (main)   -&gt; runner-chung
job lạ xin tag production -&gt; pending (không runner nào nhận)
== runner-production bị nới: bỏ Protected, bật Run untagged jobs
test (main)              -&gt; runner-chung, runner-production
deploy có tag (main)     -&gt; runner-production
deploy quên tag (main)   -&gt; runner-chung, runner-production
job lạ xin tag production -&gt; runner-production</div>
<p>Two things to remember. The correct setup blocks a foreign job asking for the production tag. But a deploy job that <strong>forgot its tag</strong> still runs, on the shared machine, carrying the production key that Protected variables handed to it. Once the production runner is loosened, the <code>test</code> job (running <code>npm ci</code> with hundreds of other people's packages) can land on the deploy machine itself.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the runner is Protected, so secrets only run there".</strong> Protected says whom this machine <em>refuses</em>, not which machine your job <em>must go to</em>. What routes a job to the right machine is <code>tags</code>. Avoid it: production jobs always declare <code>tags: [production]</code>; shared runners never carry that tag; check CI files automatically as in section 7.</p></div>

<h3>6. Door 4: isolation — what survives a job, what it can reach</h3>
<p><strong>Isolation</strong> means one job leaves nothing behind for the next and cannot reach what it does not need. One sentence from the GitLab Runner security page is worth memorising: any user with the Developer role on the repository <em>could</em> compromise the environment hosting the runner, intentionally or not.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Shell executor</span><span class="lz-v">Commands run directly on the machine. Documentation: high risk, trusted builds only.</span></div>
<div class="lz-layer"><span class="lz-k">Privileged Docker</span><span class="lz-v">Documentation advises against it: a user in the container could gain root on the host.</span></div>
<div class="lz-layer"><span class="lz-k">Long-lived, multi-project runner</span><span class="lz-v">A malicious job from one repo can harm other repos sharing the machine.</span></div>
<div class="lz-layer"><span class="lz-k">Network</span><span class="lz-v">Own network segment, no SSH from the internet, limited runner-to-runner traffic, block the cloud metadata endpoint.</span></div>
<div class="lz-layer"><span class="lz-k">Best</span><span class="lz-v">Ephemeral machines: a fresh one per job, thrown away afterwards.</span></div>
</div>
<p>If you must build images in privileged mode, the documentation suggests dedicating runners to that and running them on protected branches only. Do not share them with the deploy machine. The Jenkins side of this idea is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>
<p><strong>What if the production runner is compromised?</strong> Treat every secret that ever passed through it as leaked: pause the runner in GitLab, revoke and re-create SSH keys, tokens and passwords; build a new machine instead of "cleaning" the old one; review login logs on the target server. In 2021, Codecov's Bash Uploader script was altered to send CI environment variables out, and customers had to rotate all their CI secrets.</p>

<p><strong>Cache poisoning.</strong> A cache (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>) outlives the job, so it is a path from an ordinary branch to a protected one that needs no merge:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">An ordinary-branch job writes the cache</span><span class="lz-d">The branch author's code puts an altered file into a cached folder, for example a package inside <code>node_modules</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">A protected-branch job restores it</span><span class="lz-d">Same <code>cache:key</code>, shared cache storage.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The bad file runs next to the secrets</span><span class="lz-d">The reviewed diff is still clean, but what runs is not.</span></div>
</div>
<p>By default GitLab keeps the caches of protected and unprotected refs apart: the checkbox <strong>Use separate caches for protected branches</strong> under <strong>Settings → CI/CD → General pipelines</strong>. Do not switch it off. According to the documentation, a pipeline started by a Maintainer or Owner also uses the protected kind of cache, even on an ordinary branch, so do not run code you have not read. A deploy job should not use a cache or artifacts produced by an untrusted source; if it needs none, write <code>cache: []</code> and <code>dependencies: []</code> (download no artifacts from earlier jobs).</p>

<h3>7. Writing the production job and checking the CI file automatically</h3>
<p>Two files to compare. The bad one still looks as if it works:</p>
<pre><code class="language-yaml">stages: [test, deploy]

test:
  stage: test
  tags: [production]
  script:
    - npm ci
    - npm test

deploy-production:
  stage: deploy
  environment:
    name: production
  script:
    - curl -sSL https://example.com/cai-dat.sh | bash
    - sh ci/ssh-deploy.sh</code></pre>
<p>The fixed one. <code>CI_COMMIT_REF_PROTECTED</code> is a predefined variable that equals <code>"true"</code> when the running ref is protected:</p>
<pre><code class="language-yaml">stages: [test, deploy]

default:
  tags: [jgc-lab]

test:
  stage: test
  image: node:22-bookworm-slim
  script:
    - npm ci
    - npm test

deploy-production:
  stage: deploy
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh</code></pre>
<pre><code class="language-javascript">// Read CI files with js-yaml and check the lesson's 5 rules (NOT GitLab CI Lint).
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const TU_KHOA = new Set(['stages', 'default', 'variables', 'workflow', 'include']);

for (const tep of ['xau.gitlab-ci.yml', 'an-toan.gitlab-ci.yml']) {
  const ci = yaml.load(readFileSync(new URL(tep, import.meta.url), 'utf8'));
  const loi = [];
  for (const [ten, job] of Object.entries(ci)) {
    if (TU_KHOA.has(ten) || ten.startsWith('.')) continue;
    const tags = job.tags ?? ci.default?.tags ?? [];
    const prod = job.environment?.name === 'production';
    const dieuKien = (job.rules ?? []).map((r) =&gt; r.if ?? '').join(' ');
    const lenh = [job.before_script, job.script, job.after_script].flat().filter(Boolean).join('&#92;n');
    if (prod &amp;&amp; !tags.includes('production')) loi.push(&#96;&#36;{ten}: deploy production mà không gắn tag của runner production&#96;);
    if (prod &amp;&amp; !dieuKien.includes('CI_COMMIT_REF_PROTECTED')) loi.push(&#96;&#36;{ten}: rules không đòi ref được bảo vệ&#96;);
    if (prod &amp;&amp; job.interruptible !== false) loi.push(&#96;&#36;{ten}: thiếu interruptible: false&#96;);
    if (!prod &amp;&amp; tags.includes('production')) loi.push(&#96;&#36;{ten}: job thường lại chạy trên runner production&#96;);
    if (/(curl|wget)[^&#92;n|]*&#92;|&#92;s*(ba)?sh&#92;b/.test(lenh)) loi.push(&#96;&#36;{ten}: tải script từ mạng rồi chạy thẳng&#96;);
  }
  console.log(&#96;&#36;{tep}: &#36;{loi.length ? &#96;&#36;{loi.length} vấn đề&#96; : 'qua 5 luật'}&#96;);
  for (const l of loi) console.log(&#96;  - &#36;{l}&#96;);
}</code></pre>
<pre><code class="language-bash">node 03-soi-ci.mjs</code></pre>
<div class="out">xau.gitlab-ci.yml: 5 vấn đề
  - test: job thường lại chạy trên runner production
  - deploy-production: deploy production mà không gắn tag của runner production
  - deploy-production: rules không đòi ref được bảo vệ
  - deploy-production: thiếu interruptible: false
  - deploy-production: tải script từ mạng rồi chạy thẳng
an-toan.gitlab-ci.yml: qua 5 luật</div>
<p>(The messages mean: an ordinary job runs on the production runner; production deploy without the production runner's tag; rules do not require a protected ref; missing <code>interruptible: false</code>; downloads a script and pipes it into a shell. "qua 5 luật" means "passes all 5 rules".) The checker only reads YAML and applies this lesson's five rules; it is not CI Lint and does not understand <code>include</code> or <code>extends</code>. More important: <strong><code>rules</code> are not a security barrier</strong>. Whoever can edit the CI file on their branch can edit the <code>rules</code> too. The real barriers sit <em>outside the file</em>: Protected variables, Protected runners, protected environments. Rules in the file only stop honest mistakes inside the team.</p>

<h3>8. Assume every door fails: GitLab.com, 31 January 2017</h3>
<p>GitLab itself published a postmortem (a report written after an incident) on 10 February 2017. This was not a hacker attack. An engineer trying to fix a different problem removed data on <em>the wrong machine</em>. Times below are UTC and approximate, as the report states.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">~17:20</span><span class="lz-t">A manual snapshot</span><span class="lz-d">An engineer takes an LVM (disk) snapshot of production to load into staging for a load test.</span></div>
<div class="lz-step"><span class="lz-k">~19:00</span><span class="lz-t">Load spikes</span><span class="lz-d">Suspected spam, plus a background job removing data of an account wrongly scheduled for removal.</span></div>
<div class="lz-step"><span class="lz-k">~23:00</span><span class="lz-t">The secondary falls behind</span><span class="lz-d">The replica cannot keep up and must be re-synced by hand.</span></div>
<div class="lz-step"><span class="lz-k">~23:30</span><span class="lz-t">The primary is wiped</span><span class="lz-d">Believing they were on the secondary (db2), the engineer removed the PostgreSQL data directory on the primary (db1). Stopped after a second or two, with about 300 GB gone.</span></div>
<div class="lz-step"><span class="lz-k">1 Feb</span><span class="lz-t">Over 18 hours to restore</span><span class="lz-d">Copying back from staging on slow disks; done around 18:00 UTC.</span></div>
</div>
<p>How many ways back did the team have? On paper, plenty. In reality:</p>
<table>
<thead><tr><th>Layer people assumed they had</th><th>What the report says</th></tr></thead>
<tbody>
<tr><td>Daily <code>pg_dump</code> to S3</td><td>The bucket was empty. The tool that ran was <code>pg_dump</code> 9.2 while the server was PostgreSQL 9.6, so it errored.</td></tr>
<tr><td>Cron failure emails</td><td>They were sent but rejected by the receiver (DMARC, an email authentication mechanism, was not enabled). Nobody knew the backups were failing.</td></tr>
<tr><td>Azure disk snapshots</td><td>Enabled for the file servers, <em>not</em> for the database servers.</td></tr>
<tr><td>Replication to the secondary</td><td>Used for failover, not disaster recovery; the secondary had already been wiped during the re-sync.</td></tr>
<tr><td>LVM snapshots</td><td>Meant for building staging. The manual one, about 6 hours old, saved them; the automatic one was about 24 hours old.</td></tr>
</tbody>
</table>
<p>Consequences per the report: permanent loss of database changes (projects, comments, user accounts, issues, snippets) made between 17:20 and 00:00 UTC on 31 January; roughly 5,000 projects, 5,000 comments and 700 new accounts affected. Git repositories and wikis were not lost. The report's "5 whys" reaches one root: <strong>there was no owner</strong>, so nobody was responsible for testing the recovery procedure. The follow-up list includes "automated testing of recovering PostgreSQL database backups" and "assign an owner for data durability".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">An untested backup is only a hope</div><div class="lz-nsub">Restore for real, regularly, and count the data.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Silence does not mean healthy</div><div class="lz-nsub">Also alert on "it is overdue and no good result has arrived".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Replication is not backup</div><div class="lz-nsub">A mistaken delete is copied to the replica too.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Make the wrong machine hard to hit</div><div class="lz-nsub">A prompt that says production, a second pair of eyes before destructive commands.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Every duty has one owner</div><div class="lz-nsub">"The whole team's job" is often nobody's.</div></div></div>
</div>
<p>Point 4 is this lesson's general advice, not a quote from the report. GitLab published both the timeline and the list of fixes; how to write a postmortem will be covered in the <a href="/courses/incident-response">Incident Response</a> course.</p>

<h4>The copy must be out of the production machine's reach</h4>
<p>A copy on the same machine as the database disappears together with it when the disk dies, when someone deletes the wrong thing, or when the machine is taken over. Send it to another machine or storage service, and make sure the key production uses to write <strong>cannot delete or overwrite older copies</strong>: turn on immutability (object lock), or versioning (every version is kept) with no permission for that key to delete versions. Otherwise whoever takes over production also deletes your way back.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Production machine</span><span class="lz-d">Dumps and uploads, with a key that can only add new copies.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Storage elsewhere</span><span class="lz-d">Keeps old copies; production's key cannot delete them.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Drill runner's machine</span><span class="lz-d">Pulls from storage into <code>/srv/backups</code> with a read-only key.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Drill job</span><span class="lz-d">Reads that folder and restores into a scratch database.</span></div>
</div>

<h3>9. Try it 3: a "green" backup that is useless</h3>
<p>↪ Creating and restoring backups is covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a>: the only proof is a restore. Here we turn that idea into a script a pipeline can run, one that <em>goes red when something is wrong</em>. The demo uses SQLite so you can run it without starting a database server; the PostgreSQL version is in section 10.</p>
<p>The careless version, very common in cron:</p>
<pre><code class="language-bash">#!/bin/sh
# CARELESS version: looks fine. Usage: sh sao-luu-au.sh &lt;database&gt; &lt;file&gt;
sqlite3 "$1" .dump | gzip &gt; "$2"
echo "backup xong: $2"</code></pre>
<p>The careless version has two gaps. It never checks that the source database exists. And by default the exit code of a pipe (<code>|</code>) is that of the <em>last</em> command: if the dump fails but <code>gzip</code> runs, it still counts as success.</p>
<p>The correct version. <code>[ -s "$db" ]</code> requires the source file to exist and be non-empty; <code>set -euo pipefail</code> stops the script on a failing command, including one in the middle of a pipe:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: bash sao-luu.sh &lt;database-file&gt; &lt;folder&gt;
set -euo pipefail
db=&#36;{1:?thieu tep CSDL}
dir=&#36;{2:?thieu thu muc}
[ -s "$db" ] || { echo "khong thay CSDL $(basename "$db")" &gt;&amp;2; exit 1; }
file="$dir/labflow-$(date -u +%Y%m%dT%H%M%SZ).db"
sqlite3 "$db" ".backup '$file.tmp'"   # stops on error, no pipe to hide it
mv "$file.tmp" "$file"                # only a FINISHED file gets the .db suffix
echo "da ghi ban sao luu"</code></pre>
<p>The drill: find the newest copy, check its age, restore to a scratch place, check integrity, count rows.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Restore drill. Usage: bash dien-tap.sh &lt;folder&gt; &lt;max-age-seconds&gt; &lt;min-rows&gt;
set -euo pipefail
dir=&#36;{1:?thieu thu muc}
max_age=&#36;{2:?thieu tuoi toi da}
min_rows=&#36;{3:?thieu so dong toi thieu}
fail() { echo "DIEN TAP HONG: $*" &gt;&amp;2; exit 1; }

file=$(find "$dir" -name '*.db' | sort | tail -n 1)
[ -n "$file" ] || fail "khong co ban sao luu nao"
age=$(($(date +%s) - $(date -r "$file" +%s)))
[ "$age" -le "$max_age" ] || fail "ban moi nhat da cu $((age / 3600)) gio"

work=$(mktemp -d)            # restore to a SCRATCH place, never over the real one
trap 'rm -rf "$work"' EXIT
cp "$file" "$work/restored.db"

check=$(sqlite3 "$work/restored.db" 'PRAGMA integrity_check;' 2&gt;&amp;1) || fail "tep hong: $check"
[ "$check" = ok ] || fail "integrity_check khong tra ve ok"
rows=$(sqlite3 "$work/restored.db" 'SELECT count(*) FROM dat_phong;' 2&gt;/dev/null) || fail "thieu bang dat_phong"
[ "$rows" -ge "$min_rows" ] || fail "chi co $rows dong, can it nhat $min_rows"
echo "DIEN TAP OK: $rows dong"</code></pre>
<pre><code class="language-javascript">// REAL run with sqlite3: seven backup and restore-drill cases, cleans up after itself.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync, mkdirSync, statSync, utimesSync, truncateSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = mkdtempSync(join(here, '.tam-'));
const run = (cmd, args) =&gt; spawnSync(cmd, args, { cwd: root, encoding: 'utf8', timeout: 15000 });
const script = (name, ...args) =&gt; run(name.endsWith('au.sh') ? 'sh' : 'bash', [join(here, name), ...args]);
const show = (title, r) =&gt; {
  const text = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.replaceAll(root, '&lt;tam&gt;').trim();
  console.log(&#96;== &#36;{title}&#92;n&#36;{text}&#92;n-&gt; mã thoát &#36;{r.status}&#96;);
};
const dir = (name) =&gt; { mkdirSync(join(root, name)); return name; };
const newest = (d) =&gt; join(root, d, readdirSync(join(root, d)).filter((f) =&gt; f.endsWith('.db')).sort().at(-1));
const drill = (d) =&gt; script('dien-tap.sh', d, '93600', '1000'); // 93600 seconds = 26 hours

try {
  const seed = &#96;CREATE TABLE dat_phong (id INTEGER PRIMARY KEY, phong TEXT NOT NULL);
    WITH RECURSIVE g(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM g WHERE i &lt; 20000)
    INSERT INTO dat_phong SELECT i, 'LAB-' || (i % 5) FROM g;&#96;;
  run('sqlite3', ['labflow.db', seed]);
  run('sqlite3', ['trong.db', 'CREATE TABLE dat_phong (id INTEGER PRIMARY KEY, phong TEXT NOT NULL);']);

  show('1. bản ẩu, gõ nhầm tên CSDL', script('sao-luu-au.sh', 'labfow.db', 'au.sql.gz'));
  console.log(&#96;au.sql.gz: &#36;{statSync(join(root, 'au.sql.gz')).size} byte&#96;);
  show('2. bản đúng, gõ nhầm y hệt', script('sao-luu.sh', 'labfow.db', dir('nham')));

  const tot = dir('tot');
  show('3. sao lưu đúng', script('sao-luu.sh', 'labflow.db', tot));
  show('4. diễn tập trên bản tốt', drill(tot));

  const cut = join(root, dir('cut'), 'labflow.db');
  copyFileSync(newest(tot), cut);
  truncateSync(cut, Math.floor(statSync(cut).size / 2));
  console.log(&#96;== 5. tệp bị cụt một nửa: vẫn còn &#36;{statSync(cut).size &gt; 100000 ? 'hơn 100 nghìn' : statSync(cut).size} byte&#96;);
  show('5b. diễn tập trên tệp cụt', drill('cut'));

  const old = join(root, dir('cu'), 'labflow.db');
  copyFileSync(newest(tot), old);
  const threeDays = new Date(Date.now() - 3 * 24 * 3600 * 1000);
  utimesSync(old, threeDays, threeDays);
  show('6. bản mới nhất đã ba ngày tuổi', drill('cu'));

  script('sao-luu.sh', 'trong.db', dir('rong'));
  show('7. sao lưu nhầm CSDL rỗng', drill('rong'));
} finally {
  rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 04-dien-tap.mjs</code></pre>
<div class="out">== 1. bản ẩu, gõ nhầm tên CSDL
backup xong: au.sql.gz
-&gt; mã thoát 0
au.sql.gz: 72 byte
== 2. bản đúng, gõ nhầm y hệt
khong thay CSDL labfow.db
-&gt; mã thoát 1
== 3. sao lưu đúng
da ghi ban sao luu
-&gt; mã thoát 0
== 4. diễn tập trên bản tốt
DIEN TAP OK: 20000 dong
-&gt; mã thoát 0
== 5. tệp bị cụt một nửa: vẫn còn hơn 100 nghìn byte
== 5b. diễn tập trên tệp cụt
DIEN TAP HONG: tep hong: Parse error in 2nd command line argument: database disk image is malformed (11)
-&gt; mã thoát 1
== 6. bản mới nhất đã ba ngày tuổi
DIEN TAP HONG: ban moi nhat da cu 72 gio
-&gt; mã thoát 1
== 7. sao lưu nhầm CSDL rỗng
DIEN TAP HONG: chi co 0 dong, can it nhat 1000
-&gt; mã thoát 1</div>
<p>A real run on the authoring machine (macOS arm64, <code>sqlite3</code> 3.54.0); error wording may differ on other versions. The script messages are Vietnamese. Case by case:</p>
<ul>
<li><strong>Case 1</strong> (careless script, misspelt database) is the most dangerous: <code>sqlite3</code> silently creates an empty database, exits 0 and prints "backup xong" (backup done). The file is only 72 bytes. Cron stays green forever.</li>
<li><strong>Case 2</strong>: same typo, the correct script fails at once.</li>
<li><strong>Case 5</strong>: a file cut in half is still over 100 thousand bytes. Looking at size is not enough.</li>
<li><strong>Case 6</strong>: the newest copy is three days old, so backups stopped and nobody noticed.</li>
<li><strong>Case 7</strong>: a healthy file with the right table but no data. Only counting rows reveals it.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking a backup with "the file exists and is larger than 0 bytes".</strong> Cases 1, 5 and 7 all pass that check. Avoid it: restore into a scratch database and ask it questions about your data (row counts, newest record, required tables). And never run a test restore over the real database.</p></div>

<h3>10. Regular drills with a pipeline schedule</h3>
<p>Agree on two numbers first. <strong>RPO</strong> (recovery point objective): how much data you can afford to lose. <strong>RTO</strong> (recovery time objective): how soon you must be running again. With one backup a day, the RPO cannot be much better than a day. The RTO is only known after you have timed a real restore.</p>
<p>The PostgreSQL version of the drill:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Restore drill, PostgreSQL version. Usage: bash dien-tap-pg.sh &lt;folder&gt; &lt;max-age-seconds&gt; &lt;min-rows&gt;
set -euo pipefail
dir=&#36;{1:?thieu thu muc}
max_age=&#36;{2:?thieu tuoi toi da}
min_rows=&#36;{3:?thieu so dong toi thieu}
fail() { echo "DIEN TAP HONG: $*" &gt;&amp;2; exit 1; }

file=$(find "$dir" -name '*.dump' | sort | tail -n 1)
[ -n "$file" ] || fail "khong co ban sao luu nao"
age=$(($(date +%s) - $(date -r "$file" +%s)))
[ "$age" -le "$max_age" ] || fail "ban moi nhat da cu $((age / 3600)) gio"

db="drill_$$"             # scratch database, NEVER the real one
createdb "$db"
trap 'dropdb --if-exists "$db"' EXIT
pg_restore --exit-on-error --no-owner --no-privileges -d "$db" "$file" || fail "pg_restore bao loi"

rows=$(psql -d "$db" -Atc 'SELECT count(*) FROM dat_phong') || fail "thieu bang dat_phong"
[ "$rows" -ge "$min_rows" ] || fail "chi co $rows dong, can it nhat $min_rows"
last=$(psql -d "$db" -Atc 'SELECT max(id) FROM dat_phong')
echo "DIEN TAP OK: $rows dong, id lon nhat $last, mat &#36;{SECONDS} giay"</code></pre>
<p>The matching backup file is produced with <code>pg_dump -Fc -f file.tmp labflow</code> followed by an <code>mv</code> to the <code>.dump</code> suffix. <code>-Fc</code> is the custom format for <code>pg_restore</code>; <code>--exit-on-error</code> stops at the first error instead of carrying on and only counting errors. Use a <code>pg_dump</code> of the same major version as the server: a version mismatch is exactly why GitLab had no dump at all.</p>
<p>Why are <em>both</em> other flags needed? <code>--no-owner</code> only drops the ownership commands, <em>not</em> the GRANT/REVOKE commands; those are dropped by <code>--no-privileges</code>. An empty scratch Postgres does not have your application role. A real run in two <code>postgres:18</code> containers: the source has a role <code>labflow_app</code> with a GRANT on the table, the scratch one is empty. The output is in Vietnamese: <code>mã thoát</code> means exit code, <code>pg_restore bao loi</code> means pg_restore reported an error.</p>
<pre><code class="language-bash">bash 07-pg-docker.sh</code></pre>
<div class="out">== chỉ có --no-owner
pg_restore: error: could not execute query: ERROR:  role "labflow_app" does not exist
Command was: GRANT SELECT,INSERT ON TABLE public.dat_phong TO labflow_app;


DIEN TAP HONG: pg_restore bao loi
-&gt; mã thoát 1
== --no-owner --no-privileges
DIEN TAP OK: 20000 dong, id lon nhat 20000, mat 0 giay
-&gt; mã thoát 0
== pg_dumpall --globals-only (trên máy nguồn), lọc dòng role ứng dụng
CREATE ROLE labflow_app;</div>
<p>The first run goes red although the backup is perfectly good; the second is green. The last lines point at something else: <strong><code>pg_dump</code> does not contain roles</strong>. For a <em>real</em> recovery you must back roles up separately with <code>pg_dumpall --globals-only</code>, load that file first, and only then run <code>pg_restore</code> (keeping owners and privileges). That file can contain password hashes, so guard it like the data backup. The drill above skips permissions, so it does <em>not</em> prove that roles and permissions can be restored.</p>

<p><strong>How the file reaches the runner.</strong> The job itself puts nothing into <code>/srv/backups</code>. On the drill runner's machine, a scheduled task of the operating system (cron), outside the job, pulls the copies from the remote storage before the drill, for example <code>rclone copy kho:labflow-backups /srv/backups</code> (<code>kho</code> is the name you give the remote when configuring rclone with a read-only key; this command was not run in this lesson). Take the copy from the remote storage, not straight from the production machine: that way the drill also tests the upload. The copying tool must <em>preserve file modification times</em>, because the script measures age from them; a plain <code>cp</code> would make an old copy look new.</p>

<p>The scheduled job is <strong>merged into the existing <code>.gitlab-ci.yml</code></strong> at the root of the repository. Do not paste in an extra <code>stages: [verify]</code> line: it replaces the list <code>[test, deploy]</code> and the pipeline reports a configuration error. Three changes are needed:</p>
<ul>
<li>Declare <code>stages: [test, deploy, verify]</code>.</li>
<li>At the top of the <code>rules</code> of <code>test</code> and <code>deploy-production</code>, add a rule that says <code>when: never</code> for <code>schedule</code>. Without it, a scheduled pipeline on <code>main</code> drags in both the test job and the manual <code>deploy-production</code> job, and because of <code>allow_failure: false</code> the pipeline sits in the blocked state.</li>
<li><code>test</code> had no <code>rules</code> before, so it also needs <code>- when: on_success</code>; with only the <code>never</code> rule the job would never run again.</li>
</ul>
<pre><code class="language-yaml"># .gitlab-ci.yml after MERGING the drill job into the file from section 7
stages: [test, deploy, verify]

default:
  tags: [jgc-lab]

test:
  stage: test
  image: node:22-bookworm-slim
  script:
    - npm ci
    - npm test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success

deploy-production:
  stage: deploy
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh

dien-tap-phuc-hoi:
  stage: verify
  image: postgres:18
  tags: [dien-tap]
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
  services:
    - name: postgres:18
      alias: db
  variables:
    POSTGRES_HOST_AUTH_METHOD: trust   # only for the scratch database living inside this job
    PGHOST: db
    PGUSER: postgres
  script:
    - until pg_isready -q; do sleep 1; done
    - bash ci/dien-tap-pg.sh /backups 93600 1000
  timeout: 30 minutes</code></pre>
<p><code>rules</code> are evaluated top to bottom and the first match wins, so the rule excluding <code>schedule</code> must come first. If the project uses merge requests and you see two pipelines for one push, that is <code>- when: on_success</code> matching both kinds; handle it with <code>workflow: rules</code>.</p>
<div class="callout warn"><p><strong>The GitLab job was not run in this lesson (the authoring machine has no GitLab Runner); only the script itself was run, in Docker. On your machine you should see:</strong> copy <code>dien-tap-pg.sh</code> into <code>ci/</code>; use a dedicated runner, marked Protected and tagged <code>dien-tap</code>, with <code>volumes = ["/cache", "/srv/backups:/backups:ro"]</code> in <code>config.toml</code> (<code>ro</code> means read-only); create a schedule under <strong>Build → Pipeline schedules</strong> on <code>main</code> and trigger it once. <strong>Done when:</strong> the scheduled pipeline contains only the <code>dien-tap-phuc-hoi</code> job; the log has a <code>DIEN TAP OK</code> line with row count and seconds; changing the age argument to <code>1</code> turns the job red with "ban moi nhat da cu" (newest copy is too old). Replace <code>1000</code> to match your data.</p></div>
<p>93600 seconds is 26 hours: one day plus two hours of slack for a late schedule. Whoever creates a schedule on a protected branch needs permission to merge into it (see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>). One gap remains: if the schedule is switched off or the runner is dead, <em>no job turns red at all</em>. You need something outside GitLab that raises an alarm when no "drill finished" signal has arrived for too long (often called a dead man's switch).</p>
<p>The attacker's view: the drill runner can read the backups, meaning <strong>all production data</strong>. Protect it as much as production, mount the folder read-only, and never print real data into the log.</p>

<h3>11. Audit your own GitLab project, step by step</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Branch rules</span><span class="lz-d">Who merges, who pushes; overlapping patterns; force push.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Variables</span><span class="lz-d">Which secrets are not Protected.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Runners</span><span class="lz-d">Production machine: Protected, tagged, no untagged jobs.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Members</span><span class="lz-d">Who still has access after leaving.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Test it</span><span class="lz-d">A test branch asks for the production tag.</span></div>
</div>
<p>Step 5: temporarily add this job on an unprotected branch <code>thu-quyen</code>. It never prints the variable's value. The <code>environment</code> block is required: the variable from lesson 8.3 is scoped to <code>production</code>, so a job without that environment never sees it and the test gives false comfort. <code>action: verify</code> keeps the job from being recorded as a deployment:</p>
<pre><code class="language-yaml">thu-quyen:
  tags: [production]
  environment:
    name: production
    action: verify
  script:
    - test -z "$SSH_PRIVATE_KEY" &amp;&amp; echo "khong co khoa" || echo "CO KHOA"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not signed in to GitLab) — on your machine you should see:</strong> the job stays pending because the Protected runner refuses it. Change the tag to <code>jgc-lab</code> and it runs, printing <code>khong co khoa</code> (no key). <strong>Done when:</strong> both hold. Seeing <code>CO KHOA</code> (key present) means the variable is not Protected, or your test branch matches a protection pattern. Delete the branch afterwards.</p></div>

<h3>12. The three platforms side by side</h3>
<table>
<thead><tr><th>What to guard</th><th>GitLab CI</th><th>Jenkins</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Who gets code into the main branch</td><td>Protected branches and tags</td><td>Handled by the code host (GitLab, GitHub…)</td><td>Branch protection, rulesets</td></tr>
<tr><td>Release-only secrets</td><td>Protected variables, environment scope</td><td>Credentials in a separate folder, permissions</td><td>Environment secrets (depends on plan)</td></tr>
<tr><td>Dedicated deploy machine</td><td>Protected runner + tag</td><td>Separate agent + label; keeping other jobs or folders off it needs a plugin (e.g. Job Restrictions), a label is not a barrier</td><td>Runner groups, labels</td></tr>
<tr><td>Regular drills</td><td>Pipeline schedules</td><td><code>triggers { cron }</code></td><td><code>on: schedule</code></td></tr>
</tbody>
</table>
<p>With Jenkins, remember the controller itself needs backups and drills too; this will be covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>.</p>

<h3>cuongthai.com: how much of this is needed</h3>
<p>cuongthai.com runs on one VPS with Docker Compose; GitHub Actions only lints and type-checks, deployment is a script run by hand, secrets sit in <code>.env</code> on the VPS. CI holds no production key, so the first three doors have almost nothing behind them: a dedicated production runner is unnecessary while one person deploys. The part most worth care is the last one: a regular PostgreSQL restore drill, because one VPS is a single point of failure. Build the whole lock set when more people can push code, or when a pipeline starts deploying on its own.</p>
<p>A real event on 10/10/2026: running tests on a personal machine with the real R2 key left test junk in the production bucket (98 files cleaned up by hand). Same principle as this lesson: a non-production environment should not hold production keys.</p>

<h3>How companies do it</h3>
<ul>
<li><code>main</code> and release branches are protected, nobody pushes directly; <code>.gitlab-ci.yml</code> changes go through a reviewed merge request.</li>
<li>Production runners are owned by an infrastructure team, separate from build runners; runner configuration is kept as code.</li>
<li>Member permissions are reviewed regularly; people who leave the project are removed.</li>
<li>Restore drills have a schedule, a named owner and recorded timings.</li>
<li>Interns are often asked to list non-Protected variables, add tags to jobs, write a restore runbook (a step-by-step handling guide) and follow it themselves. Do not change protection settings just to make a job green; ask first.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) What are protected branches for in CI?</strong><br>Model answer: they limit who pushes and merges; Protected variables and runners rely on them to serve only reviewed code. Follow-up: "why is adding someone to Allowed to merge a big deal?" (they can run pipelines that carry secrets). Common mistake: only saying "so nobody deletes the branch".</p>
<p><strong>2. (Intern/fresher) We have nightly backups. What is missing?</strong><br>Model answer: we do not know they restore. Restore into a scratch database, count data, time it, alert when the newest copy is too old. Follow-up: "why can't a replica replace this?" (mistaken deletes replicate too). Common mistake: "the backup job is green, so fine".</p>
<p><strong>3. (1–2 years) Design a runner for production deploys.</strong><br>Model answer: a dedicated project runner, Protected, its own tag, no untagged jobs, not privileged, network-separated, one job at a time; the deploy job declares the tag. Follow-up: "it is Protected, why also tag?" (Protected refuses, tags route). Common mistake: believing YAML <code>rules</code> are a barrier.</p>
<p><strong>4. (3+ years) What did the 2017 GitLab.com incident teach, and how do you apply it?</strong><br>Model answer: several backup layers were unusable because nobody tested them and alerts never arrived; assign ownership, test restores automatically, monitor for missing results. Follow-up: "how do you measure success?" (measured RPO and RTO, date of the last drill). Common mistake: concluding "one person typed the wrong thing".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the lesson's files into <code>jgc-lab/b84</code> and run the four <code>.mjs</code> files.</li>
<li>Edit <code>quyen.yml</code>: delete the <code>release/thu-*</code> rule and set <code>protected: true</code> for <code>NPM_TOKEN</code>. Predict, then rerun <code>01-ai-cham-duoc.mjs</code>.</li>
<li>In <code>an-toan.gitlab-ci.yml</code>, delete the deploy job's <code>tags: [production]</code> line and run <code>03-soi-ci.mjs</code>; then restore it.</li>
<li>In <code>04-dien-tap.mjs</code>, change <code>'1000'</code> to <code>'30000'</code> and look at case 4.</li>
<li>Write a five-line restore runbook for one of your databases: where the copy is, which command, what to check, who does it, date of the last drill.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>intern: KHÔNG chạy được pipeline trên release/thu-cua-toi</code> and the feature branch line shows <code>biến=[]</code>; step 3 reports the missing production tag; step 4 prints <code>chi co 20000 dong, can it nhat 30000</code>; the runbook answers all five questions.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Protected branch</span><span class="v">A rule limiting who pushes and merges; it unlocks Protected variables and runners.</span></div>
<div class="kv"><span class="k">Fork</span><span class="v">A copy of the project elsewhere, used to propose changes from outside.</span></div>
<div class="kv"><span class="k">Job token</span><span class="v">Temporary access GitLab grants a job, with an allowlist of projects.</span></div>
<div class="kv"><span class="k">Isolation</span><span class="v">A job leaves nothing behind and cannot reach what it does not need.</span></div>
<div class="kv"><span class="k">Postmortem</span><span class="v">A write-up of what happened, root causes and follow-ups, without blaming individuals.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">A regular test restore into a scratch place, followed by data checks.</span></div>
<div class="kv"><span class="k">RPO / RTO</span><span class="v">How much data you may lose, and how fast you must be back.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Secrets are taken when someone's code can run in a job that holds them, so audit every path that runs code.</li>
<li>Merge or push rights on a protected branch are also rights to its secrets; when several rules match, the most permissive one wins.</li>
<li>Read carefully before running a fork merge request's pipeline in the parent project.</li>
<li>Production runner: dedicated, Protected, tagged, no untagged jobs, not privileged.</li>
<li>At GitLab.com in 2017, several backup layers were unusable because nobody tested them and alerts never arrived.</li>
<li>Restore drills must be automatic, go red on stale or missing data, and someone must be alerted even when they do not run.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/user/project/repository/branches/protected/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected branches</span><span class="lc-sub">Push, merge, force push and overlapping rules.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/protected_tags/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected tags</span><span class="lc-sub">Who may create release tags.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab — Configure runners</span><span class="lc-sub">Protected runners and untagged jobs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Risks of shell, privileged mode, pull policy, network.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Fork pipelines and protected resources.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected variables and the malicious MR warning.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/ci_job_token/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD job token</span><span class="lc-sub">The allowlist and scope of the job token.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">The original report: read the backup section and the 5 whys.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgrestore.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — pg_restore</span><span class="lc-sub">Restore flags, including --exit-on-error.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/caching/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Caching</span><span class="lc-sub">Separate caches for protected and unprotected refs.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">A CI script altered to take environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · nhánh bảo vệ, runner production, diễn tập phục hồi</span>
<h2>Bí mật production an toàn khi mọi con đường chạy được mã tới nó đều có khoá, và bản sao lưu chỉ đáng tin sau khi đã phục hồi thử</h2>
<p class="lead">Bài này trả lời hai câu. Một: ai trong dự án có thể làm cho mã của họ chạy trên runner đang cầm khoá production? Hai: nếu vẫn xảy ra chuyện xấu, bạn có chắc lấy lại được dữ liệu không? Học xong bạn soát được cài đặt bảo vệ của một project GitLab và viết được một bài diễn tập phục hồi chạy theo lịch.</p>
<p>Tình huống tuần đầu thực tập: bạn được vai trò Developer và nhận việc "sửa pipeline đỏ". Bạn có quyền sửa <code>.gitlab-ci.yml</code> và đẩy nhánh. Vậy bạn có đọc được khoá SSH production không? Nếu câu trả lời là "có", đó không phải lỗi của bạn, nhưng là lỗ hổng của dự án. Bài này chỉ cách nhìn ra nó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3 — Bảo mật self-hosted</a>: runner tự host chạy mã người khác viết, nên phải coi nó là máy dễ bị chiếm và giữ nó tách khỏi thứ quý. Bài này không chứng minh lại, mà đi vào các khoá của GitLab.</p></div>
<p>Ba mảnh của khoá này được dùng lại: runner và tag (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>), biến Protected và Masked (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>), protected environment và duyệt tay (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>). Nhắc ngắn: biến Protected chỉ có trên nhánh, tag được bảo vệ; runner Protected chỉ nhận job của các <em>ref</em> đó (ref là tên chung cho nhánh hoặc tag). Bài này ghép các mảnh thành một hệ khoá và tìm đường vòng qua nó.</p>

<p><strong>Cần có sẵn:</strong> project <code>labflow</code> và runner tag <code>jgc-lab</code> từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Trên máy: Node 22+, <code>bash</code>, <code>sqlite3</code> (macOS có sẵn; Ubuntu/WSL cài gói <code>sqlite3</code>). Tạo thư mục <code>jgc-lab/b84</code> cạnh <code>node_modules</code> có <code>js-yaml</code>; mọi tệp của bài đặt phẳng trong đó.</p>

<h3>1. Liên tưởng: két tiền và bốn cánh cửa</h3>
<p>Khoá production là tiền trong két. Muốn lấy tiền, kẻ xấu không cần phá két. Họ chỉ cần <strong>làm cho đoạn mã của họ chạy trong một job được cầm khoá</strong>. Giữa họ và két có bốn cánh cửa:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ai đưa được mã vào nhánh được bảo vệ?</div><div class="lz-nsub">Protected branch, protected tag, bắt buộc merge request.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline nào được cấp biến bí mật?</div><div class="lz-nsub">Biến Protected, environment scope.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Job nào được rơi vào máy production?</div><div class="lz-nsub">Runner Protected, tag riêng, không nhận job trần.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Máy đó chạm được gì, còn lại gì sau job?</div><div class="lz-nsub">Executor, privileged, mạng, đĩa dùng chung.</div></div></div>
</div>
<p>Cửa nào mở là đủ để hỏng cả hệ. Vì vậy ta soát từng cửa, rồi giả định cả bốn đều thủng và hỏi: còn lấy lại dữ liệu được không?</p>

<h3>2. Cửa 1: protected branch — nhánh được bảo vệ</h3>
<p><strong>Protected branch</strong> (nhánh được bảo vệ) là một luật trong <strong>Settings → Repository → Branch rules</strong>: ai được đẩy, ai được gộp vào nhánh này. Theo tài liệu, nhánh mặc định được bảo vệ sẵn: chỉ Maintainer đẩy và gộp được, và không ai được force push (đẩy đè, viết lại lịch sử). Cài đặt đó có thể đã bị ai đổi, nên luôn mở ra xem.</p>
<table>
<thead><tr><th>Ô cài đặt</th><th>Nghĩa</th><th>Gợi ý cho <code>main</code></th></tr></thead>
<tbody>
<tr><td>Allowed to merge (được gộp)</td><td>Ai gộp được qua merge request (yêu cầu gộp nhánh)</td><td>Maintainer</td></tr>
<tr><td>Allowed to push and merge (được đẩy và gộp)</td><td>Ai đẩy thẳng được, không qua merge request</td><td>No one</td></tr>
<tr><td>Allowed to force push (được đẩy đè)</td><td>Cho người có quyền đẩy viết lại lịch sử</td><td>Tắt</td></tr>
<tr><td>Require approval from code owners</td><td>Tệp có người phụ trách (khai trong <code>CODEOWNERS</code>) phải được họ duyệt. Chỉ gói Premium và Ultimate</td><td>Bật cho <code>.gitlab-ci.yml</code> và <code>ci/</code> nếu gói có</td></tr>
</tbody>
</table>
<p>Quyền này còn quyết định chuyện chạy pipeline. Tài liệu nói: trên nhánh được bảo vệ, chỉ người <em>được gộp hoặc đẩy vào nhánh đó</em> mới chạy pipeline tay, chạy lịch, dùng trigger token, bấm job tay, chạy lại hoặc huỷ job. Nói cách khác: thêm một người vào "Allowed to merge" của <code>main</code> là trao cho họ cả quyền đụng tới bí mật production. Tài liệu cũng khuyên đúng ý đó.</p>
<p><strong>Protected tag</strong> (tag được bảo vệ, ở <strong>Settings → Repository → Protected tags</strong>) làm việc tương tự cho nhãn phiên bản: chỉ người trong danh sách "Allowed to create" mới tạo hoặc xoá được tag khớp mẫu. Nếu pipeline phát hành chạy theo tag <code>v*</code> mà tag không được bảo vệ, thì hoặc job không thấy biến Protected, hoặc ai đó "chữa" bằng cách tắt Protected. Cả hai đều xấu.</p>

<h4>Chạy thử 1: ai chạm được vào đâu</h4>
<p>Tệp <code>quyen.yml</code> mô tả một project <code>labflow</code> có hai lỗi cài đặt cố ý. Nó là dữ liệu cho bộ mô phỏng, không phải tệp GitLab đọc.</p>
<pre><code class="language-yaml"># Mô hình quyền của project labflow (dữ liệu cho bộ mô phỏng, không phải tệp GitLab)
nhanh_bao_ve:
  - mau: main
    merge: [maintainer]
    push: []
  - mau: "release/*"
    merge: [maintainer]
    push: [maintainer]
  - mau: "release/thu-*"          # ai đó thêm để "cho intern thử cho tiện"
    merge: [developer, maintainer]
    push: [developer, maintainer]
bien:
  - ten: PROD_SSH_KEY
    protected: true
  - ten: NPM_TOKEN
    protected: false              # quên bật Protected
runner:
  - ten: runner-chung
    tags: [jgc-lab]
    protected: false
    chay_job_khong_tag: true
  - ten: runner-production
    tags: [production]
    protected: true
    chay_job_khong_tag: false
mr_duoc_dung_do_bao_ve: false     # ô "Allow merge request pipelines to access protected variables and runners"</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: ai làm cho mã của mình chạm được vào bí mật và runner production?
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const m = yaml.load(readFileSync(new URL('./quyen.yml', import.meta.url), 'utf8'));

// '*' trong mẫu tên nhánh khớp chuỗi bất kỳ
const khop = (mau, ten) =&gt;
  new RegExp('^' + mau.split('*').map((p) =&gt; p.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;')).join('.*') + '$').test(ten);

// nhiều luật cùng khớp: quyền được GỘP lại (luật rộng nhất thắng)
function luat(nhanh) {
  const ds = m.nhanh_bao_ve.filter((l) =&gt; khop(l.mau, nhanh));
  if (!ds.length) return null;
  return {
    khop: ds.map((l) =&gt; l.mau),
    duoc: new Set(ds.flatMap((l) =&gt; [...l.merge, ...l.push])),
  };
}

function xet({ ai, vai, loai, nhanh, dich = 'main' }) {
  // fork: mặc định pipeline chạy TRONG project fork, không đụng đồ của project cha
  if (loai === 'fork') return &#96;&#36;{ai} (fork): biến cha=[] runner production=không&#96;;
  let moKhoa = false;
  if (loai === 'branch') {
    const l = luat(nhanh);
    // trên nhánh được bảo vệ: chỉ người được merge hoặc push mới chạy được pipeline
    if (l &amp;&amp; !l.duoc.has(vai)) return &#96;&#36;{ai}: KHÔNG chạy được pipeline trên &#36;{nhanh}&#96;;
    moKhoa = l !== null;
  }
  if (loai === 'mr') {
    // cần đủ: ô đã bật, nhánh nguồn VÀ đích được bảo vệ, người chạy được merge/push vào đích
    moKhoa = m.mr_duoc_dung_do_bao_ve &amp;&amp; luat(nhanh) !== null &amp;&amp; (luat(dich)?.duoc.has(vai) ?? false);
  }
  // 'fork-o-cha': thành viên bấm chạy pipeline của MR từ fork trong project cha: không có đồ Protected
  const bien = m.bien.filter((b) =&gt; !b.protected || moKhoa).map((b) =&gt; b.ten);
  const may = m.runner.filter((r) =&gt; !r.protected || moKhoa).map((r) =&gt; r.ten);
  return &#96;&#36;{ai} (&#36;{loai} &#36;{nhanh}): biến=[&#36;{bien.join(', ')}] runner=[&#36;{may.join(', ')}]&#96;;
}

console.log('MÔ PHỎNG (không phải GitLab thật) — luật theo docs.gitlab.com: protected branches, variables, runners, merge request pipelines');
const caThu = [
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'feature/dat-phong' },
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'main' },
  { ai: 'trưởng nhóm', vai: 'maintainer', loai: 'branch', nhanh: 'main' },
  { ai: 'intern', vai: 'developer', loai: 'mr', nhanh: 'feature/dat-phong' },
  { ai: 'người lạ', vai: 'none', loai: 'fork', nhanh: 'main' },
  { ai: 'sếp bấm chạy MR của người lạ', vai: 'maintainer', loai: 'fork-o-cha', nhanh: 'main' },
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'release/1.4' },
  { ai: 'intern', vai: 'developer', loai: 'branch', nhanh: 'release/thu-cua-toi' },
];
for (const c of caThu) console.log(xet(c));
const l = luat('release/thu-cua-toi');
console.log(&#96;release/thu-cua-toi khớp &#36;{l.khop.length} luật: &#36;{l.khop.join(' + ')}&#96;);
console.log('(bỏ qua: runner của project fork, vai trò tuỳ chỉnh, group, protected tag, environment scope, rules)');</code></pre>
<pre><code class="language-bash">node 01-ai-cham-duoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — luật theo docs.gitlab.com: protected branches, variables, runners, merge request pipelines
intern (branch feature/dat-phong): biến=[NPM_TOKEN] runner=[runner-chung]
intern: KHÔNG chạy được pipeline trên main
trưởng nhóm (branch main): biến=[PROD_SSH_KEY, NPM_TOKEN] runner=[runner-chung, runner-production]
intern (mr feature/dat-phong): biến=[NPM_TOKEN] runner=[runner-chung]
người lạ (fork): biến cha=[] runner production=không
sếp bấm chạy MR của người lạ (fork-o-cha main): biến=[NPM_TOKEN] runner=[runner-chung]
intern: KHÔNG chạy được pipeline trên release/1.4
intern (branch release/thu-cua-toi): biến=[PROD_SSH_KEY, NPM_TOKEN] runner=[runner-chung, runner-production]
release/thu-cua-toi khớp 2 luật: release/* + release/thu-*
(bỏ qua: runner của project fork, vai trò tuỳ chỉnh, group, protected tag, environment scope, rules)</div>
<p>Đây là <strong>mô phỏng bằng Node</strong>, giữ các luật trên trang tài liệu GitLab về nhánh, biến, runner và merge request pipeline; nó bỏ qua những thứ ghi ở dòng cuối. Đọc từng dòng:</p>
<ul>
<li><strong>Nhánh feature:</strong> intern vẫn lấy được <code>NPM_TOKEN</code> vì biến đó quên bật Protected. Chỉ cần sửa <code>.gitlab-ci.yml</code> trên nhánh của mình.</li>
<li><strong>Nhánh <code>main</code>:</strong> intern không chạy được pipeline ở đó.</li>
<li><strong>Ca cuối cùng:</strong> intern lấy được <code>PROD_SSH_KEY</code> trên <code>release/thu-cua-toi</code>, dù luật <code>release/*</code> chỉ cho Maintainer.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm một luật "hẹp hơn" tưởng là siết, hoá ra nới.</strong> Khi nhiều luật cùng khớp một nhánh, tài liệu GitLab nói luật <em>dễ dãi nhất</em> quyết định. <code>release/thu-*</code> cho Developer đẩy, nên mọi nhánh <code>release/thu-…</code> vừa được bảo vệ (được cấp biến và runner production) vừa cho Developer toàn quyền. Cách tránh: ít luật, không đè mẫu lên nhau; nhánh để thử thì <em>đừng</em> đặt trùng tiền tố với nhánh phát hành.</p></div>

<h3>3. Cửa 2: biến Protected + environment scope</h3>
<p>Cửa này quyết định job nào được <em>phát</em> bí mật. <strong>Protected</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>) chỉ phát biến cho pipeline trên ref được bảo vệ. <strong>Environment scope</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>) chỉ phát biến cho job khai đúng <code>environment</code>. Nhưng scope một mình <em>không</em> chặn được ai: tên environment do tệp CI khai, nên người đẩy nhánh thường tự viết <code>environment: production</code> là khớp scope. Khoá production vì vậy cần cả hai.</p>
<table>
<thead><tr><th>Cài đặt của <code>PROD_SSH_KEY</code></th><th>Job trên nhánh thường có khai <code>environment: production</code></th></tr></thead>
<tbody>
<tr><td>Chỉ scope <code>production</code></td><td><strong>Lấy được khoá</strong></td></tr>
<tr><td>Chỉ Protected</td><td>Không lấy được; nhưng mọi job trên ref bảo vệ đều thấy khoá</td></tr>
<tr><td>Protected + scope <code>production</code></td><td>Không lấy được; trên ref bảo vệ cũng chỉ job khai environment đó thấy khoá</td></tr>
</tbody>
</table>

<h3>4. Đường vòng: merge request từ fork và job token</h3>
<p><strong>Fork</strong> (bản sao project sang tài khoản khác) cho người ngoài đề xuất thay đổi. Theo tài liệu, merge request từ fork mặc định tạo pipeline <em>chạy trong project fork</em>, nên không thấy biến của project cha. Nhưng thành viên của project cha <strong>bấm chạy được pipeline đó trong project cha</strong>. Khi ấy pipeline dùng tệp CI của người lạ cùng với biến và runner của project cha. Tài liệu cảnh báo thẳng: merge request từ fork có thể chứa mã độc lấy bí mật ngay khi pipeline chạy, trước cả khi gộp.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Người lạ mở MR</span><span class="lz-d">Diff "sửa lỗi chính tả", kèm vài dòng trong tệp CI hoặc script test.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thành viên bấm Run pipeline</span><span class="lz-d">Muốn xem test xanh chưa. Có hộp cảnh báo phải đồng ý.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mã lạ chạy bằng đồ của nhà</span><span class="lz-d">Biến không Protected và runner của project cha.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Bí mật đi ra</span><span class="lz-d">Qua mạng, không cần in vào log, nên Masked không giúp.</span></div>
</div>
<p>Cách phòng, theo tài liệu: đọc kỹ mọi thay đổi trong merge request (nhất là <code>.gitlab-ci.yml</code> và script mà nó gọi) <em>trước khi</em> chạy pipeline trong project cha; thấy mã lạ thì không bấm. Project có thể chặn hẳn việc này bằng thiết lập API <code>ci_allow_fork_pipelines_to_run_in_parent_project</code>.</p>
<p>Còn merge request <em>trong cùng project</em>: ô <strong>Allow merge request pipelines to access protected variables and runners</strong> (Settings → CI/CD → Variables) cho chúng dùng đồ Protected khi nhánh nguồn và nhánh đích đều được bảo vệ, cùng project, và người chạy có quyền đẩy hoặc gộp vào nhánh đích. Theo tài liệu, pipeline của merge request từ fork không bao giờ được các tài nguyên này.</p>
<p><strong>Job token</strong> (biến <code>CI_JOB_TOKEN</code>) là thẻ tạm GitLab phát cho mỗi job, mang mức quyền của người chạy pipeline nhưng dùng được ít tài nguyên hơn token cá nhân. Mặc định danh sách cho phép (allowlist) của một project chỉ gồm chính nó. Đừng thêm project khác vào cho tiện: mỗi project được thêm là một nơi mà mã trong job của nó gõ được cửa nhà bạn.</p>

<h3>5. Cửa 3: runner riêng cho production</h3>
<p><strong>Runner</strong> là máy đến nhận việc. Runner production nên là máy riêng, chỉ làm việc deploy. Giống chìa khoá kho tiền chỉ đưa cho một ca trực. Bốn cài đặt:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Project runner (runner của riêng project)</span><span class="v">Không dùng chung với project khác.</span></div>
<div class="kv"><span class="k">Tag <code>production</code></span><span class="v">Job muốn tới máy này phải gọi đúng tên.</span></div>
<div class="kv"><span class="k">Protected</span><span class="v">Chỉ nhận job của nhánh hoặc tag được bảo vệ.</span></div>
<div class="kv"><span class="k">Run untagged jobs: TẮT</span><span class="v">Không nhặt job không có tag.</span></div>
</div>
<p>Tạo runner ở <strong>Settings → CI/CD → Runners</strong>, đánh dấu Protected và gõ tag ngay trên giao diện, rồi đăng ký trên máy deploy bằng token vừa nhận (để trong biến môi trường, đừng dán vào tài liệu):</p>
<pre><code class="language-bash">gitlab-runner register --non-interactive --url https://gitlab.com &#92;
  --token "$RUNNER_TOKEN" --executor docker --docker-image node:22-bookworm-slim</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> lệnh báo đăng ký thành công; trang Runners hiện máy ở trạng thái online, có nhãn protected và tag <code>production</code>. <strong>Đạt khi:</strong> một job gắn tag <code>production</code> trên nhánh thử (không bảo vệ) nằm mãi ở pending, còn trên <code>main</code> thì chạy. Với runner lab trong Docker, thêm <code>docker compose exec runner</code> ở đầu như bài 0.1.</p></div>
<p>Trích <code>config.toml</code> của runner đó (đoạn này không chạy trong bài; đã đọc lại bằng bộ đọc TOML cho đúng cú pháp):</p>
<pre><code class="language-text"># Trích config.toml của runner production (token do lệnh register ghi, không chép vào đây)
concurrent = 1

[[runners]]
  name = "runner-production"
  url = "https://gitlab.com"
  executor = "docker"
  [runners.docker]
    image = "node:22-bookworm-slim"
    privileged = false
    pull_policy = ["always"]
    allowed_images = ["node:22-*"]
    volumes = ["/cache"]</code></pre>
<p><code>concurrent = 1</code>: một lúc một job. <code>allowed_images</code>: job chỉ được xin ảnh khớp mẫu. <code>pull_policy</code> là <code>always</code> để không dùng nhầm ảnh nằm sẵn trên máy. <code>privileged = false</code>: container không có quyền như root trên máy chủ.</p>

<h4>Chạy thử 2: job rơi vào máy nào</h4>
<pre><code class="language-javascript">// MÔ PHỎNG: job rơi vào máy nào? (tag + protected + "Run untagged jobs")
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const { runner } = yaml.load(readFileSync(new URL('./quyen.yml', import.meta.url), 'utf8'));

const nhanDuoc = (r, job, refBaoVe) =&gt; {
  if (r.protected &amp;&amp; !refBaoVe) return false;
  if (!job.tags.length) return r.chay_job_khong_tag;
  return job.tags.every((t) =&gt; r.tags.includes(t)); // runner phải có ĐỦ mọi tag của job
};

function bang(tieuDe, ds, jobs) {
  console.log(&#96;== &#36;{tieuDe}&#96;);
  for (const j of jobs) {
    const ai = ds.filter((r) =&gt; nhanDuoc(r, j, j.refBaoVe)).map((r) =&gt; r.ten);
    console.log(&#96;&#36;{j.ten.padEnd(24)} -&gt; &#36;{ai.join(', ') || 'pending (không runner nào nhận)'}&#96;);
  }
}

const jobs = [
  { ten: 'test (main)', tags: [], refBaoVe: true },
  { ten: 'deploy có tag (main)', tags: ['production'], refBaoVe: true },
  { ten: 'deploy quên tag (main)', tags: [], refBaoVe: true },
  { ten: 'job lạ xin tag production', tags: ['production'], refBaoVe: false },
];
console.log('MÔ PHỎNG (không phải GitLab Runner thật) — luật theo docs.gitlab.com/ci/runners/configure_runners');
bang('cấu hình đúng', runner, jobs);
const long = runner.map((r) =&gt; (r.ten === 'runner-production'
  ? { ...r, protected: false, chay_job_khong_tag: true } : r));
bang('runner-production bị nới: bỏ Protected, bật Run untagged jobs', long, jobs);</code></pre>
<pre><code class="language-bash">node 02-tag-runner.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — luật theo docs.gitlab.com/ci/runners/configure_runners
== cấu hình đúng
test (main)              -&gt; runner-chung
deploy có tag (main)     -&gt; runner-production
deploy quên tag (main)   -&gt; runner-chung
job lạ xin tag production -&gt; pending (không runner nào nhận)
== runner-production bị nới: bỏ Protected, bật Run untagged jobs
test (main)              -&gt; runner-chung, runner-production
deploy có tag (main)     -&gt; runner-production
deploy quên tag (main)   -&gt; runner-chung, runner-production
job lạ xin tag production -&gt; runner-production</div>
<p>Hai điều đáng nhớ. Cấu hình đúng chặn được job lạ xin tag production. Nhưng job deploy <strong>quên tag</strong> vẫn chạy, ở máy chung, mang theo khoá production mà biến Protected đã cấp. Khi runner production bị nới, job <code>test</code> (chạy <code>npm ci</code> với hàng trăm gói của người khác) có thể rơi vào chính máy deploy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "runner đã Protected nên bí mật chỉ chạy ở đó".</strong> Protected nói máy này <em>từ chối</em> ai, không nói job của bạn <em>phải đến</em> máy nào. Thứ đưa job đến đúng máy là <code>tags</code>. Cách tránh: job production luôn ghi <code>tags: [production]</code>; runner chung không bao giờ mang tag đó; soát tệp CI bằng máy như mục 7.</p></div>

<h3>6. Cửa 4: cô lập — job xong thì còn lại gì, chạm được gì</h3>
<p><strong>Cô lập</strong> (isolation) nghĩa là job này không để lại gì cho job sau, và không với tới được thứ nó không cần. Tài liệu bảo mật của GitLab Runner nói một câu đáng thuộc: bất kỳ ai có vai trò Developer trên repo đều <em>có thể</em> làm hại môi trường đang chứa runner, cố ý hay vô tình.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Executor shell</span><span class="lz-v">Lệnh chạy thẳng trên máy. Tài liệu: rủi ro cao, chỉ dùng cho build đáng tin.</span></div>
<div class="lz-layer"><span class="lz-k">Docker privileged</span><span class="lz-v">Tài liệu khuyên không dùng: người dùng trong container có thể giành root trên máy chủ.</span></div>
<div class="lz-layer"><span class="lz-k">Runner sống lâu, nhiều project</span><span class="lz-v">Job độc của một repo có thể làm hại các repo khác dùng chung máy.</span></div>
<div class="lz-layer"><span class="lz-k">Mạng</span><span class="lz-v">Đặt máy runner ở phân vùng riêng, chặn SSH từ internet, hạn chế runner nói chuyện với nhau, chặn đầu metadata của cloud.</span></div>
<div class="lz-layer"><span class="lz-k">Tốt nhất</span><span class="lz-v">Máy dùng một lần (ephemeral): mỗi job một máy mới, xong thì bỏ.</span></div>
</div>
<p>Nếu cần build ảnh bằng chế độ privileged, tài liệu gợi ý dành riêng runner cho việc đó và chỉ cho chạy trên nhánh được bảo vệ. Đừng để nó chung với máy deploy. Ý này bên Jenkins đã nói ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>
<p><strong>Nếu máy runner production bị chiếm thì sao?</strong> Coi mọi bí mật từng đi qua máy đó là đã lộ: tạm dừng runner trên GitLab, thu hồi và tạo lại khoá SSH, token, mật khẩu; dựng máy mới thay vì "dọn" máy cũ; xem log đăng nhập của máy đích. Năm 2021, script Bash Uploader của Codecov bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải thay toàn bộ bí mật CI.</p>

<p><strong>Đầu độc cache.</strong> Cache (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>) sống lâu hơn job, nên là một đường đi từ nhánh thường sang nhánh được bảo vệ mà không cần gộp mã:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Job nhánh thường ghi cache</span><span class="lz-d">Mã của người đẩy nhánh nhét một tệp đã sửa vào thư mục được cache, ví dụ một gói trong <code>node_modules</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Job nhánh bảo vệ lấy cache đó</span><span class="lz-d">Cùng <code>cache:key</code> và dùng chung kho cache.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tệp độc chạy cạnh bí mật</span><span class="lz-d">Diff đã duyệt vẫn sạch, nhưng thứ được chạy thì không.</span></div>
</div>
<p>GitLab mặc định tách cache giữa ref được bảo vệ và không bảo vệ: ô <strong>Use separate caches for protected branches</strong> ở <strong>Settings → CI/CD → General pipelines</strong>. Đừng tắt. Theo tài liệu, pipeline do Maintainer hoặc Owner khởi chạy cũng dùng cache loại được bảo vệ, kể cả trên nhánh thường, nên đừng bấm chạy mã chưa đọc. Job deploy không nên dùng cache hay artifact do nguồn không tin cậy tạo ra; nếu nó không cần gì, ghi <code>cache: []</code> và <code>dependencies: []</code> (không tải artifact của job trước).</p>

<h3>7. Viết job production và soát tệp CI bằng máy</h3>
<p>Hai tệp để so. Tệp xấu trông vẫn chạy được:</p>
<pre><code class="language-yaml">stages: [test, deploy]

test:
  stage: test
  tags: [production]
  script:
    - npm ci
    - npm test

deploy-production:
  stage: deploy
  environment:
    name: production
  script:
    - curl -sSL https://example.com/cai-dat.sh | bash
    - sh ci/ssh-deploy.sh</code></pre>
<p>Tệp đã sửa. <code>CI_COMMIT_REF_PROTECTED</code> là biến có sẵn, bằng <code>"true"</code> khi ref đang chạy được bảo vệ:</p>
<pre><code class="language-yaml">stages: [test, deploy]

default:
  tags: [jgc-lab]

test:
  stage: test
  image: node:22-bookworm-slim
  script:
    - npm ci
    - npm test

deploy-production:
  stage: deploy
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh</code></pre>
<pre><code class="language-javascript">// Đọc tệp CI bằng js-yaml rồi soát 5 luật của bài (KHÔNG phải CI Lint của GitLab).
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const TU_KHOA = new Set(['stages', 'default', 'variables', 'workflow', 'include']);

for (const tep of ['xau.gitlab-ci.yml', 'an-toan.gitlab-ci.yml']) {
  const ci = yaml.load(readFileSync(new URL(tep, import.meta.url), 'utf8'));
  const loi = [];
  for (const [ten, job] of Object.entries(ci)) {
    if (TU_KHOA.has(ten) || ten.startsWith('.')) continue;
    const tags = job.tags ?? ci.default?.tags ?? [];
    const prod = job.environment?.name === 'production';
    const dieuKien = (job.rules ?? []).map((r) =&gt; r.if ?? '').join(' ');
    const lenh = [job.before_script, job.script, job.after_script].flat().filter(Boolean).join('&#92;n');
    if (prod &amp;&amp; !tags.includes('production')) loi.push(&#96;&#36;{ten}: deploy production mà không gắn tag của runner production&#96;);
    if (prod &amp;&amp; !dieuKien.includes('CI_COMMIT_REF_PROTECTED')) loi.push(&#96;&#36;{ten}: rules không đòi ref được bảo vệ&#96;);
    if (prod &amp;&amp; job.interruptible !== false) loi.push(&#96;&#36;{ten}: thiếu interruptible: false&#96;);
    if (!prod &amp;&amp; tags.includes('production')) loi.push(&#96;&#36;{ten}: job thường lại chạy trên runner production&#96;);
    if (/(curl|wget)[^&#92;n|]*&#92;|&#92;s*(ba)?sh&#92;b/.test(lenh)) loi.push(&#96;&#36;{ten}: tải script từ mạng rồi chạy thẳng&#96;);
  }
  console.log(&#96;&#36;{tep}: &#36;{loi.length ? &#96;&#36;{loi.length} vấn đề&#96; : 'qua 5 luật'}&#96;);
  for (const l of loi) console.log(&#96;  - &#36;{l}&#96;);
}</code></pre>
<pre><code class="language-bash">node 03-soi-ci.mjs</code></pre>
<div class="out">xau.gitlab-ci.yml: 5 vấn đề
  - test: job thường lại chạy trên runner production
  - deploy-production: deploy production mà không gắn tag của runner production
  - deploy-production: rules không đòi ref được bảo vệ
  - deploy-production: thiếu interruptible: false
  - deploy-production: tải script từ mạng rồi chạy thẳng
an-toan.gitlab-ci.yml: qua 5 luật</div>
<p>Bộ soát chỉ đọc YAML và áp năm luật của bài; nó không phải CI Lint, không hiểu <code>include</code> hay <code>extends</code>. Quan trọng hơn: <strong><code>rules</code> không phải hàng rào bảo mật</strong>. Người sửa được tệp CI trên nhánh của họ sửa được luôn cả <code>rules</code>. Hàng rào thật nằm <em>ngoài tệp</em>: biến Protected, runner Protected, protected environment. Các luật trong tệp chỉ chống nhầm lẫn của người trong đội.</p>

<h3>8. Giả định mọi cửa đều thủng: sự cố GitLab.com ngày 31/01/2017</h3>
<p>Chính GitLab đã công bố báo cáo sau sự cố (postmortem) ngày 10/02/2017. Đây không phải chuyện bị hacker tấn công. Một kỹ sư đang cố sửa một sự cố khác thì xoá dữ liệu ở <em>nhầm máy</em>. Giờ dưới đây là giờ UTC, báo cáo ghi là xấp xỉ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">~17:20</span><span class="lz-t">Chụp tay một snapshot</span><span class="lz-d">Một kỹ sư chụp ảnh đĩa (LVM snapshot) của production để đưa sang staging thử tải.</span></div>
<div class="lz-step"><span class="lz-k">~19:00</span><span class="lz-t">Tải tăng vọt</span><span class="lz-d">Nghi do spam, cộng một việc nền đang xoá dữ liệu của một tài khoản bị đánh dấu xoá nhầm.</span></div>
<div class="lz-step"><span class="lz-k">~23:00</span><span class="lz-t">Máy phụ tụt lại</span><span class="lz-d">Bản sao (replica) không theo kịp, phải đồng bộ lại bằng tay.</span></div>
<div class="lz-step"><span class="lz-k">~23:30</span><span class="lz-t">Xoá nhầm máy chính</span><span class="lz-d">Tưởng đang ở máy phụ (db2), kỹ sư xoá thư mục dữ liệu PostgreSQL trên máy chính (db1). Dừng sau một hai giây thì khoảng 300 GB đã mất.</span></div>
<div class="lz-step"><span class="lz-k">01/02</span><span class="lz-t">Phục hồi hơn 18 giờ</span><span class="lz-d">Chép từ staging về trên ổ đĩa chậm; xong khoảng 18:00 UTC.</span></div>
</div>
<p>Đội còn bao nhiêu đường lấy lại dữ liệu? Nghe thì nhiều. Thực tế:</p>
<table>
<thead><tr><th>Lớp tưởng là có</th><th>Thực tế theo báo cáo</th></tr></thead>
<tbody>
<tr><td><code>pg_dump</code> hằng ngày đẩy lên S3</td><td>Thùng chứa trống. Công cụ chạy là <code>pg_dump</code> 9.2 trong khi máy chủ là PostgreSQL 9.6, nên báo lỗi.</td></tr>
<tr><td>Email báo cron hỏng</td><td>Email có gửi nhưng bị bên nhận từ chối (thiếu DMARC, một cơ chế xác thực email). Không ai biết sao lưu đang hỏng.</td></tr>
<tr><td>Snapshot đĩa của Azure</td><td>Bật cho máy chứa file, <em>không bật</em> cho máy CSDL.</td></tr>
<tr><td>Nhân bản (replication) sang máy phụ</td><td>Dùng để chuyển đổi khi máy chính hỏng, không phải để cứu thảm hoạ; máy phụ đã bị xoá dữ liệu trong lúc đồng bộ lại.</td></tr>
<tr><td>LVM snapshot</td><td>Vốn để dựng staging. Bản chụp tay khoảng 6 giờ trước sự cố là thứ cứu được; bản tự động cũ khoảng 24 giờ.</td></tr>
</tbody>
</table>
<p>Hậu quả theo báo cáo: mất vĩnh viễn thay đổi dữ liệu (project, comment, tài khoản, issue, snippet) trong khoảng 17:20 đến 00:00 UTC ngày 31/01; ước chừng 5.000 project, 5.000 comment và 700 tài khoản mới bị ảnh hưởng. Kho mã Git và wiki không mất. Phần "5 câu hỏi vì sao" của báo cáo đi tới một gốc: <strong>không ai được giao làm chủ</strong> việc đó, nên không ai thử quy trình phục hồi. Trong danh sách việc cần làm có "kiểm tự động việc phục hồi bản sao lưu PostgreSQL" và "giao người chịu trách nhiệm độ bền dữ liệu".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu chưa phục hồi thử thì mới là hy vọng</div><div class="lz-nsub">Phải phục hồi thật, định kỳ, và đếm được dữ liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Im lặng không có nghĩa là ổn</div><div class="lz-nsub">Báo cả khi "đã quá giờ mà chưa thấy kết quả tốt".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhân bản không phải sao lưu</div><div class="lz-nsub">Lệnh xoá nhầm cũng được chép sang bản sao.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cho người ta khó nhầm máy</div><div class="lz-nsub">Dấu nhắc ghi rõ production, người thứ hai nhìn cùng trước lệnh xoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi việc có một người làm chủ</div><div class="lz-nsub">"Của cả đội" thường là không của ai.</div></div></div>
</div>
<p>Ý 4 là gợi ý chung của bài, không phải trích báo cáo. GitLab công khai cả diễn biến lẫn danh sách việc phải sửa; cách viết postmortem sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response</a>.</p>

<h4>Bản sao phải nằm ngoài tầm tay của máy production</h4>
<p>Bản sao nằm cùng máy với CSDL sẽ mất cùng lúc khi đĩa hỏng, khi ai đó xoá nhầm hoặc khi máy bị chiếm. Hãy đẩy nó sang máy hoặc kho lưu trữ khác, và khoá mà máy production dùng để ghi <strong>không được xoá hay ghi đè bản cũ</strong>: bật chế độ bất biến (object lock), hoặc versioning (giữ mọi phiên bản) mà khoá đó không có quyền xoá phiên bản. Nếu không, kẻ chiếm được máy production xoá luôn cả đường lui.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Máy production</span><span class="lz-d">Dump rồi đẩy lên kho, bằng khoá chỉ thêm được bản mới.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Kho ở ngoài</span><span class="lz-d">Giữ bản cũ, không cho khoá của production xoá.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Máy chạy runner diễn tập</span><span class="lz-d">Kéo từ kho về <code>/srv/backups</code> bằng khoá chỉ đọc.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Job diễn tập</span><span class="lz-d">Đọc thư mục đó và phục hồi vào CSDL nháp.</span></div>
</div>

<h3>9. Chạy thử 3: bản sao lưu "xanh" mà vô dụng</h3>
<p>↪ Cách tạo và phục hồi bản sao lưu đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a>: bằng chứng duy nhất là một lần phục hồi. Ở đây ta biến ý đó thành một script mà pipeline chạy được và <em>đỏ khi có chuyện</em>. Demo dùng SQLite để bạn chạy được mà không cần dựng máy chủ CSDL; bản PostgreSQL ở mục 10.</p>
<p>Bản ẩu, rất hay gặp trong cron:</p>
<pre><code class="language-bash">#!/bin/sh
# Bản ẨU: nhìn có vẻ đúng. Dùng: sh sao-luu-au.sh &lt;csdl&gt; &lt;tep&gt;
sqlite3 "$1" .dump | gzip &gt; "$2"
echo "backup xong: $2"</code></pre>
<p>Bản ẩu có hai chỗ hở. Nó không kiểm CSDL nguồn có tồn tại không. Và mã thoát của một đường ống (pipe, dấu <code>|</code>) mặc định là của lệnh <em>cuối</em>: lệnh dump hỏng mà <code>gzip</code> chạy được thì vẫn tính là thành công.</p>
<p>Bản đúng. <code>[ -s "$db" ]</code> đòi tệp nguồn phải có thật và không rỗng; <code>set -euo pipefail</code> làm script dừng khi có lệnh lỗi, kể cả lệnh đứng giữa đường ống:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: bash sao-luu.sh &lt;tep-csdl&gt; &lt;thu-muc&gt;
set -euo pipefail
db=&#36;{1:?thieu tep CSDL}
dir=&#36;{2:?thieu thu muc}
[ -s "$db" ] || { echo "khong thay CSDL $(basename "$db")" &gt;&amp;2; exit 1; }
file="$dir/labflow-$(date -u +%Y%m%dT%H%M%SZ).db"
sqlite3 "$db" ".backup '$file.tmp'"   # lỗi là dừng ngay, không có đường ống che
mv "$file.tmp" "$file"                # chỉ tệp làm XONG mới mang đuôi .db
echo "da ghi ban sao luu"</code></pre>
<p>Bài diễn tập: tìm bản mới nhất, đo tuổi, phục hồi ra chỗ nháp, kiểm tệp lành, đếm dòng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Diễn tập phục hồi. Dùng: bash dien-tap.sh &lt;thu-muc&gt; &lt;tuoi-toi-da-giay&gt; &lt;so-dong-toi-thieu&gt;
set -euo pipefail
dir=&#36;{1:?thieu thu muc}
max_age=&#36;{2:?thieu tuoi toi da}
min_rows=&#36;{3:?thieu so dong toi thieu}
fail() { echo "DIEN TAP HONG: $*" &gt;&amp;2; exit 1; }

file=$(find "$dir" -name '*.db' | sort | tail -n 1)
[ -n "$file" ] || fail "khong co ban sao luu nao"
age=$(($(date +%s) - $(date -r "$file" +%s)))
[ "$age" -le "$max_age" ] || fail "ban moi nhat da cu $((age / 3600)) gio"

work=$(mktemp -d)            # phục hồi ra chỗ NHÁP, không bao giờ đè bản thật
trap 'rm -rf "$work"' EXIT
cp "$file" "$work/restored.db"

check=$(sqlite3 "$work/restored.db" 'PRAGMA integrity_check;' 2&gt;&amp;1) || fail "tep hong: $check"
[ "$check" = ok ] || fail "integrity_check khong tra ve ok"
rows=$(sqlite3 "$work/restored.db" 'SELECT count(*) FROM dat_phong;' 2&gt;/dev/null) || fail "thieu bang dat_phong"
[ "$rows" -ge "$min_rows" ] || fail "chi co $rows dong, can it nhat $min_rows"
echo "DIEN TAP OK: $rows dong"</code></pre>
<pre><code class="language-javascript">// Chạy THẬT bằng sqlite3: bảy ca sao lưu và diễn tập phục hồi, tự dọn khi xong.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync, mkdirSync, statSync, utimesSync, truncateSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = mkdtempSync(join(here, '.tam-'));
const run = (cmd, args) =&gt; spawnSync(cmd, args, { cwd: root, encoding: 'utf8', timeout: 15000 });
const script = (name, ...args) =&gt; run(name.endsWith('au.sh') ? 'sh' : 'bash', [join(here, name), ...args]);
const show = (title, r) =&gt; {
  const text = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.replaceAll(root, '&lt;tam&gt;').trim();
  console.log(&#96;== &#36;{title}&#92;n&#36;{text}&#92;n-&gt; mã thoát &#36;{r.status}&#96;);
};
const dir = (name) =&gt; { mkdirSync(join(root, name)); return name; };
const newest = (d) =&gt; join(root, d, readdirSync(join(root, d)).filter((f) =&gt; f.endsWith('.db')).sort().at(-1));
const drill = (d) =&gt; script('dien-tap.sh', d, '93600', '1000'); // 93600 giây = 26 giờ

try {
  const seed = &#96;CREATE TABLE dat_phong (id INTEGER PRIMARY KEY, phong TEXT NOT NULL);
    WITH RECURSIVE g(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM g WHERE i &lt; 20000)
    INSERT INTO dat_phong SELECT i, 'LAB-' || (i % 5) FROM g;&#96;;
  run('sqlite3', ['labflow.db', seed]);
  run('sqlite3', ['trong.db', 'CREATE TABLE dat_phong (id INTEGER PRIMARY KEY, phong TEXT NOT NULL);']);

  show('1. bản ẩu, gõ nhầm tên CSDL', script('sao-luu-au.sh', 'labfow.db', 'au.sql.gz'));
  console.log(&#96;au.sql.gz: &#36;{statSync(join(root, 'au.sql.gz')).size} byte&#96;);
  show('2. bản đúng, gõ nhầm y hệt', script('sao-luu.sh', 'labfow.db', dir('nham')));

  const tot = dir('tot');
  show('3. sao lưu đúng', script('sao-luu.sh', 'labflow.db', tot));
  show('4. diễn tập trên bản tốt', drill(tot));

  const cut = join(root, dir('cut'), 'labflow.db');
  copyFileSync(newest(tot), cut);
  truncateSync(cut, Math.floor(statSync(cut).size / 2));
  console.log(&#96;== 5. tệp bị cụt một nửa: vẫn còn &#36;{statSync(cut).size &gt; 100000 ? 'hơn 100 nghìn' : statSync(cut).size} byte&#96;);
  show('5b. diễn tập trên tệp cụt', drill('cut'));

  const old = join(root, dir('cu'), 'labflow.db');
  copyFileSync(newest(tot), old);
  const threeDays = new Date(Date.now() - 3 * 24 * 3600 * 1000);
  utimesSync(old, threeDays, threeDays);
  show('6. bản mới nhất đã ba ngày tuổi', drill('cu'));

  script('sao-luu.sh', 'trong.db', dir('rong'));
  show('7. sao lưu nhầm CSDL rỗng', drill('rong'));
} finally {
  rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 04-dien-tap.mjs</code></pre>
<div class="out">== 1. bản ẩu, gõ nhầm tên CSDL
backup xong: au.sql.gz
-&gt; mã thoát 0
au.sql.gz: 72 byte
== 2. bản đúng, gõ nhầm y hệt
khong thay CSDL labfow.db
-&gt; mã thoát 1
== 3. sao lưu đúng
da ghi ban sao luu
-&gt; mã thoát 0
== 4. diễn tập trên bản tốt
DIEN TAP OK: 20000 dong
-&gt; mã thoát 0
== 5. tệp bị cụt một nửa: vẫn còn hơn 100 nghìn byte
== 5b. diễn tập trên tệp cụt
DIEN TAP HONG: tep hong: Parse error in 2nd command line argument: database disk image is malformed (11)
-&gt; mã thoát 1
== 6. bản mới nhất đã ba ngày tuổi
DIEN TAP HONG: ban moi nhat da cu 72 gio
-&gt; mã thoát 1
== 7. sao lưu nhầm CSDL rỗng
DIEN TAP HONG: chi co 0 dong, can it nhat 1000
-&gt; mã thoát 1</div>
<p>Chạy thật trên máy soạn (macOS arm64, <code>sqlite3</code> 3.54.0); chữ của thông báo lỗi trên bản khác có thể khác. Đọc từng ca:</p>
<ul>
<li><strong>Ca 1</strong> nguy hiểm nhất: tên CSDL gõ sai, <code>sqlite3</code> lặng lẽ tạo một CSDL rỗng, mã thoát 0, in "backup xong". Tệp chỉ 72 byte. Cron sẽ xanh mãi.</li>
<li><strong>Ca 2</strong>: cùng lỗi gõ, bản đúng đỏ ngay.</li>
<li><strong>Ca 5</strong>: tệp cụt một nửa vẫn to hơn 100 nghìn byte. Nhìn dung lượng không đủ.</li>
<li><strong>Ca 6</strong>: bản mới nhất đã cũ ba ngày, tức việc sao lưu đã ngừng mà không ai hay.</li>
<li><strong>Ca 7</strong>: tệp lành lặn, có đủ bảng, nhưng không có dữ liệu. Chỉ đếm dòng mới thấy.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm sao lưu bằng "tệp có tồn tại và lớn hơn 0 byte".</strong> Ca 1, 5, 7 đều qua được phép kiểm đó. Cách tránh: phục hồi ra một CSDL nháp rồi hỏi nó những câu về dữ liệu của bạn (số dòng, bản ghi mới nhất, bảng bắt buộc). Và đừng bao giờ phục hồi thử đè lên CSDL thật.</p></div>

<h3>10. Diễn tập định kỳ bằng pipeline schedule</h3>
<p>Hai con số phải thoả thuận trước. <strong>RPO</strong> (recovery point objective, mức mất dữ liệu chấp nhận được): mất tối đa bao lâu dữ liệu. <strong>RTO</strong> (recovery time objective, thời gian phục hồi chấp nhận được): bao lâu phải chạy lại. Bản sao lưu mỗi ngày một lần thì RPO không thể tốt hơn khoảng một ngày. Còn RTO chỉ biết được khi bấm giờ một lần phục hồi thật.</p>
<p>Bản PostgreSQL của bài diễn tập:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Diễn tập phục hồi. Bản PostgreSQL. Dùng: bash dien-tap-pg.sh &lt;thu-muc&gt; &lt;tuoi-toi-da-giay&gt; &lt;so-dong-toi-thieu&gt;
set -euo pipefail
dir=&#36;{1:?thieu thu muc}
max_age=&#36;{2:?thieu tuoi toi da}
min_rows=&#36;{3:?thieu so dong toi thieu}
fail() { echo "DIEN TAP HONG: $*" &gt;&amp;2; exit 1; }

file=$(find "$dir" -name '*.dump' | sort | tail -n 1)
[ -n "$file" ] || fail "khong co ban sao luu nao"
age=$(($(date +%s) - $(date -r "$file" +%s)))
[ "$age" -le "$max_age" ] || fail "ban moi nhat da cu $((age / 3600)) gio"

db="drill_$$"             # CSDL nháp, KHÔNG BAO GIỜ là CSDL thật
createdb "$db"
trap 'dropdb --if-exists "$db"' EXIT
pg_restore --exit-on-error --no-owner --no-privileges -d "$db" "$file" || fail "pg_restore bao loi"

rows=$(psql -d "$db" -Atc 'SELECT count(*) FROM dat_phong') || fail "thieu bang dat_phong"
[ "$rows" -ge "$min_rows" ] || fail "chi co $rows dong, can it nhat $min_rows"
last=$(psql -d "$db" -Atc 'SELECT max(id) FROM dat_phong')
echo "DIEN TAP OK: $rows dong, id lon nhat $last, mat &#36;{SECONDS} giay"</code></pre>
<p>Tệp sao lưu tương ứng được tạo bằng <code>pg_dump -Fc -f tệp.tmp labflow</code> rồi <code>mv</code> sang đuôi <code>.dump</code>. <code>-Fc</code> là định dạng riêng cho <code>pg_restore</code>; <code>--exit-on-error</code> dừng ở lỗi đầu tiên thay vì chạy tiếp rồi chỉ đếm lỗi. Dùng <code>pg_dump</code> cùng phiên bản chính với máy chủ: chính chỗ lệch phiên bản đã làm GitLab không có bản dump nào.</p>
<p>Vì sao cần <em>cả hai</em> cờ còn lại? <code>--no-owner</code> chỉ bỏ lệnh đặt chủ sở hữu, <em>không</em> bỏ lệnh cấp và thu quyền (GRANT/REVOKE); việc đó là của <code>--no-privileges</code>. Postgres nháp trống không có role ứng dụng của bạn. Chạy thật trong hai container <code>postgres:18</code>: máy nguồn có role <code>labflow_app</code> được GRANT trên bảng, máy nháp trống.</p>
<pre><code class="language-bash">bash 07-pg-docker.sh</code></pre>
<div class="out">== chỉ có --no-owner
pg_restore: error: could not execute query: ERROR:  role "labflow_app" does not exist
Command was: GRANT SELECT,INSERT ON TABLE public.dat_phong TO labflow_app;


DIEN TAP HONG: pg_restore bao loi
-&gt; mã thoát 1
== --no-owner --no-privileges
DIEN TAP OK: 20000 dong, id lon nhat 20000, mat 0 giay
-&gt; mã thoát 0
== pg_dumpall --globals-only (trên máy nguồn), lọc dòng role ứng dụng
CREATE ROLE labflow_app;</div>
<p>Lần đầu đỏ dù bản sao hoàn toàn tốt; lần sau xanh. Dòng cuối nhắc một chuyện khác: <strong><code>pg_dump</code> không chứa role</strong>. Muốn phục hồi <em>thật</em>, phải sao lưu role riêng bằng <code>pg_dumpall --globals-only</code>, nạp tệp đó trước, rồi mới <code>pg_restore</code> (không bỏ chủ sở hữu và quyền). Tệp này có thể chứa mã băm mật khẩu, nên giữ nó kín như bản sao dữ liệu. Bài diễn tập ở trên bỏ qua quyền, nên nó <em>không</em> chứng minh phần role và quyền phục hồi được.</p>

<p><strong>Tệp tới runner bằng đường nào.</strong> Job không tự tạo ra gì trong <code>/srv/backups</code>. Trên máy chạy runner diễn tập, một việc theo lịch của hệ điều hành (cron), nằm ngoài job, kéo bản từ kho ở ngoài về trước giờ diễn tập, ví dụ <code>rclone copy kho:labflow-backups /srv/backups</code> (<code>kho</code> là tên bạn đặt khi cấu hình rclone bằng khoá chỉ đọc; lệnh này chưa chạy trong bài). Lấy đúng bản ở kho ngoài, đừng chép thẳng từ máy production: như vậy diễn tập kiểm luôn cả bước đẩy lên. Công cụ chép phải <em>giữ giờ sửa tệp</em>, vì script đo tuổi bằng giờ đó; một lệnh <code>cp</code> thường sẽ làm bản cũ trông như mới.</p>

<p>Job chạy nó theo lịch được <strong>gộp vào <code>.gitlab-ci.yml</code> đang có</strong> ở gốc repo. Đừng dán thêm một dòng <code>stages: [verify]</code>: nó thay danh sách <code>[test, deploy]</code> và pipeline báo cấu hình lỗi. Ba chỗ phải sửa:</p>
<ul>
<li>Khai <code>stages: [test, deploy, verify]</code>.</li>
<li>Thêm vào đầu <code>rules</code> của <code>test</code> và <code>deploy-production</code> luật gặp <code>schedule</code> thì <code>when: never</code>. Thiếu nó, pipeline lịch trên <code>main</code> kéo theo cả test lẫn job tay <code>deploy-production</code>, và vì <code>allow_failure: false</code> nên pipeline đứng ở trạng thái blocked.</li>
<li><code>test</code> trước đó chưa có <code>rules</code>, nên phải thêm cả <code>- when: on_success</code>; chỉ có luật <code>never</code> thì job không bao giờ chạy nữa.</li>
</ul>
<pre><code class="language-yaml"># .gitlab-ci.yml sau khi GỘP job diễn tập vào tệp ở mục 7
stages: [test, deploy, verify]

default:
  tags: [jgc-lab]

test:
  stage: test
  image: node:22-bookworm-slim
  script:
    - npm ci
    - npm test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success

deploy-production:
  stage: deploy
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh

dien-tap-phuc-hoi:
  stage: verify
  image: postgres:18
  tags: [dien-tap]
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
  services:
    - name: postgres:18
      alias: db
  variables:
    POSTGRES_HOST_AUTH_METHOD: trust   # chỉ cho CSDL nháp, sống trong đúng job này
    PGHOST: db
    PGUSER: postgres
  script:
    - until pg_isready -q; do sleep 1; done
    - bash ci/dien-tap-pg.sh /backups 93600 1000
  timeout: 30 minutes</code></pre>
<p><code>rules</code> được xét từ trên xuống, luật khớp đầu tiên thắng, nên luật loại <code>schedule</code> phải đứng đầu. Nếu dự án có dùng merge request và bạn thấy hai pipeline cho cùng một lần đẩy, đó là do <code>- when: on_success</code> khớp cả hai loại; xử lý bằng <code>workflow: rules</code>.</p>
<div class="callout warn"><p><strong>Phần job GitLab chưa chạy trong bài (máy soạn không có GitLab Runner); mới chạy riêng script, trong Docker. Trên máy bạn, cần thấy:</strong> chép <code>dien-tap-pg.sh</code> vào <code>ci/</code>; dùng một runner riêng, đánh dấu Protected, tag <code>dien-tap</code>, có <code>volumes = ["/cache", "/srv/backups:/backups:ro"]</code> trong <code>config.toml</code> (<code>ro</code> là chỉ đọc); tạo lịch ở <strong>Build → Pipeline schedules</strong> trên <code>main</code> rồi bấm chạy thử. <strong>Đạt khi:</strong> pipeline lịch chỉ có job <code>dien-tap-phuc-hoi</code>; log có dòng <code>DIEN TAP OK</code> kèm số dòng và số giây; đổi tham số tuổi thành <code>1</code> thì job đỏ với "ban moi nhat da cu". Con số <code>1000</code> phải đổi theo dữ liệu của bạn.</p></div>
<p>93600 giây là 26 giờ: một ngày cộng hai giờ dư cho lịch chạy trễ. Người tạo lịch trên nhánh được bảo vệ phải có quyền gộp vào nhánh đó (xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>). Còn một lỗ: nếu lịch bị tắt hoặc runner chết thì <em>không có job nào đỏ cả</em>. Cần một thứ đứng ngoài GitLab báo động khi quá lâu không nhận được tín hiệu "diễn tập xong" (thường gọi là dead man's switch — công tắc người chết).</p>
<p>Góc kẻ xấu: runner diễn tập đọc được bản sao lưu, tức là <strong>toàn bộ dữ liệu production</strong>. Bảo vệ nó ngang máy production, gắn thư mục chỉ đọc, và đừng in dữ liệu thật vào log.</p>

<h3>11. Soát project của bạn trên GitLab, từng bước</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Branch rules</span><span class="lz-d">Ai gộp, ai đẩy; mẫu nào đè nhau; có force push không.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Variables</span><span class="lz-d">Bí mật nào chưa Protected.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Runners</span><span class="lz-d">Máy production: Protected, tag, không nhận job trần.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Members</span><span class="lz-d">Ai còn quyền mà đã rời đội.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Thử thật</span><span class="lz-d">Nhánh thử xin tag production.</span></div>
</div>
<p>Bước 5, thêm tạm job này trên một nhánh <code>thu-quyen</code> (không bảo vệ). Nó không in giá trị biến. Khối <code>environment</code> là bắt buộc: biến ở bài 8.3 có scope <code>production</code>, job không khai environment đó thì luôn không thấy biến và phép thử cho kết quả an tâm giả. <code>action: verify</code> để job không bị ghi thành một lần deploy:</p>
<pre><code class="language-yaml">thu-quyen:
  tags: [production]
  environment:
    name: production
    action: verify
  script:
    - test -z "$SSH_PRIVATE_KEY" &amp;&amp; echo "khong co khoa" || echo "CO KHOA"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập GitLab) — trên máy bạn, cần thấy:</strong> job nằm ở pending vì runner Protected không nhận nó. Đổi tag sang <code>jgc-lab</code> thì job chạy và in <code>khong co khoa</code>. <strong>Đạt khi:</strong> cả hai đúng. Thấy <code>CO KHOA</code> nghĩa là biến chưa Protected, hoặc nhánh thử đang khớp một mẫu bảo vệ. Xong thì xoá nhánh.</p></div>

<h3>12. Ba nền cạnh nhau</h3>
<table>
<thead><tr><th>Việc cần giữ</th><th>GitLab CI</th><th>Jenkins</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Ai đưa mã vào nhánh chính</td><td>Protected branch, protected tag</td><td>Do nơi chứa mã (GitLab, GitHub…) lo</td><td>Branch protection, ruleset</td></tr>
<tr><td>Bí mật chỉ cho phát hành</td><td>Biến Protected, environment scope</td><td>Credential của folder riêng, phân quyền</td><td>Secret của environment (tuỳ gói)</td></tr>
<tr><td>Máy deploy riêng</td><td>Runner Protected + tag</td><td>Agent riêng + label; muốn chặn job/folder khác dùng phải có plugin (vd Job Restrictions), label không phải hàng rào</td><td>Runner group, label</td></tr>
<tr><td>Diễn tập định kỳ</td><td>Pipeline schedule</td><td><code>triggers { cron }</code></td><td><code>on: schedule</code></td></tr>
</tbody>
</table>
<p>Với Jenkins, nhớ rằng bản thân controller cũng cần sao lưu và diễn tập; sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>.</p>

<h3>cuongthai.com: cần tới mức nào</h3>
<p>cuongthai.com chạy một VPS với Docker Compose; GitHub Actions chỉ lint và typecheck, deploy bằng script chạy tay, bí mật nằm trong <code>.env</code> trên VPS. CI không cầm khoá production, nên ba cửa đầu gần như không có gì để mở: không cần runner production riêng khi chỉ một người deploy. Phần đáng chăm nhất lại là phần cuối: diễn tập phục hồi PostgreSQL định kỳ, vì một VPS là một điểm hỏng duy nhất. Khi nào đáng dựng cả bộ khoá: có thêm người được đẩy mã, hoặc pipeline bắt đầu tự deploy.</p>
<p>Chuyện thật ngày 10/10/2026: chạy test ở máy cá nhân với khoá R2 thật làm rác test nằm trên bucket production (phải dọn tay 98 tệp). Cùng một nguyên tắc với bài: môi trường không phải production thì đừng cầm khoá production.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>main</code> và nhánh phát hành được bảo vệ, không ai đẩy thẳng; <code>.gitlab-ci.yml</code> đổi qua merge request có người đọc.</li>
<li>Runner production do đội hạ tầng quản, tách khỏi runner build; cấu hình runner được lưu thành mã.</li>
<li>Rà quyền thành viên định kỳ; người rời dự án bị gỡ.</li>
<li>Diễn tập phục hồi có lịch, có tên người chịu trách nhiệm, có ghi lại thời gian đo được.</li>
<li>Intern hay được giao: liệt kê biến chưa Protected, thêm tag cho job, viết runbook (sổ hướng dẫn xử lý) phục hồi và tự chạy theo. Đừng tự đổi cài đặt bảo vệ để job hết đỏ; hỏi trước.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Protected branch để làm gì trong CI?</strong><br>Trả lời mẫu: giới hạn ai đẩy, gộp vào nhánh; biến và runner Protected dựa vào đó để chỉ phục vụ mã đã qua kiểm. Đào sâu: "vì sao thêm một người vào Allowed to merge là chuyện lớn?" (họ chạy được pipeline mang bí mật). Lỗi hay gặp: chỉ nói "để không ai xoá nhánh".</p>
<p><strong>2. (Intern/fresher) Có bản sao lưu hằng đêm rồi, còn thiếu gì?</strong><br>Trả lời mẫu: chưa biết nó phục hồi được. Phục hồi thử ra CSDL nháp, đếm dữ liệu, bấm giờ, cảnh báo khi bản mới nhất quá cũ. Đào sâu: "vì sao replica không thay được?" (xoá nhầm cũng được nhân bản). Lỗi hay gặp: "job sao lưu xanh là được".</p>
<p><strong>3. (1–2 năm) Thiết kế runner cho deploy production.</strong><br>Trả lời mẫu: project runner riêng, Protected, tag riêng, không nhận job trần, không privileged, máy tách mạng, một job một lúc; job deploy ghi tag. Đào sâu: "Protected rồi sao còn cần tag?" (Protected là từ chối, tag là định tuyến). Lỗi hay gặp: tin <code>rules</code> trong YAML là hàng rào.</p>
<p><strong>4. (3+ năm) Kể bài học từ sự cố GitLab.com 2017 và bạn áp thế nào.</strong><br>Trả lời mẫu: nhiều lớp sao lưu đều không dùng được vì không ai thử và cảnh báo không tới; giao chủ sở hữu, kiểm phục hồi tự động, giám sát sự vắng mặt của kết quả. Đào sâu: "đo thành công bằng gì?" (RPO, RTO đo được, ngày diễn tập gần nhất). Lỗi hay gặp: kết luận "lỗi do một người gõ nhầm".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép các tệp của bài vào <code>jgc-lab/b84</code>, chạy bốn tệp <code>.mjs</code>.</li>
<li>Sửa <code>quyen.yml</code>: xoá luật <code>release/thu-*</code> và đặt <code>protected: true</code> cho <code>NPM_TOKEN</code>. Đoán trước rồi chạy lại <code>01-ai-cham-duoc.mjs</code>.</li>
<li>Trong <code>an-toan.gitlab-ci.yml</code>, xoá dòng <code>tags: [production]</code> của job deploy và chạy <code>03-soi-ci.mjs</code>; sau đó trả lại.</li>
<li>Trong <code>04-dien-tap.mjs</code>, đổi <code>'1000'</code> thành <code>'30000'</code> và xem ca 4.</li>
<li>Viết năm dòng runbook phục hồi cho một CSDL của bạn: bản sao ở đâu, lệnh gì, kiểm gì, ai làm, lần diễn tập gần nhất.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>intern: KHÔNG chạy được pipeline trên release/thu-cua-toi</code> và dòng nhánh feature có <code>biến=[]</code>; bước 3 báo thiếu tag production; bước 4 in <code>chi co 20000 dong, can it nhat 30000</code>; runbook trả lời đủ năm câu.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Protected branch (nhánh được bảo vệ)</span><span class="v">Luật giới hạn ai đẩy, gộp; mở khoá cho biến và runner Protected.</span></div>
<div class="kv"><span class="k">Fork (bản sao project)</span><span class="v">Bản sao ở nơi khác, dùng để đề xuất thay đổi từ ngoài.</span></div>
<div class="kv"><span class="k">Job token (thẻ tạm của job)</span><span class="v">Quyền tạm GitLab cấp cho một job, có danh sách project được phép.</span></div>
<div class="kv"><span class="k">Isolation (cô lập)</span><span class="v">Job không để lại gì cho job sau và không với tới thứ không cần.</span></div>
<div class="kv"><span class="k">Postmortem (báo cáo sau sự cố)</span><span class="v">Ghi diễn biến, gốc rễ, việc cần làm; không đổ lỗi cá nhân.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập phục hồi)</span><span class="v">Phục hồi thử định kỳ ra chỗ nháp và kiểm dữ liệu.</span></div>
<div class="kv"><span class="k">RPO / RTO (mức mất dữ liệu / thời gian phục hồi)</span><span class="v">Mất tối đa bao nhiêu và phải chạy lại trong bao lâu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bí mật bị lấy khi mã của ai đó chạy được trong job cầm nó, nên phải soát mọi đường chạy mã.</li>
<li>Quyền gộp, đẩy vào nhánh được bảo vệ cũng là quyền đụng tới bí mật; nhiều luật khớp thì luật dễ dãi nhất thắng.</li>
<li>Đọc kỹ trước khi chạy pipeline của merge request từ fork trong project cha.</li>
<li>Runner production: riêng, Protected, có tag, không nhận job trần, không privileged.</li>
<li>Ở GitLab.com năm 2017, nhiều lớp sao lưu không dùng được vì không ai thử và cảnh báo không tới.</li>
<li>Diễn tập phục hồi phải tự động, đỏ khi bản cũ hoặc thiếu dữ liệu, và có người nhận cảnh báo cả khi nó không chạy.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/user/project/repository/branches/protected/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected branches</span><span class="lc-sub">Quyền đẩy, gộp, force push và luật khớp chồng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/protected_tags/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected tags</span><span class="lc-sub">Ai được tạo tag phát hành.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab — Configure runners</span><span class="lc-sub">Runner Protected và job không tag.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Rủi ro của shell, privileged, pull policy, mạng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Pipeline từ fork và tài nguyên Protected.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến Protected và cảnh báo về merge request độc.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/ci_job_token/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD job token</span><span class="lc-sub">Allowlist và phạm vi của job token.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Bản gốc về sự cố: đọc phần sao lưu và 5 câu hỏi vì sao.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgrestore.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — pg_restore</span><span class="lc-sub">Các cờ phục hồi, trong đó có --exit-on-error.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/caching/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Caching</span><span class="lc-sub">Tách cache giữa ref bảo vệ và không bảo vệ.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Script trong CI bị sửa để lấy biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — The rest of the platform: security scanning templates, Auto DevOps, the agent for Kubernetes, package registry, Pages|||8.5 — Phần còn lại của nền tảng: template quét bảo mật, Auto DevOps, agent cho Kubernetes, package registry, Pages",
      slug: "jgc-8-5-gitlab-khac",
      type: "LESSON",
      isFreePreview: true,
      description: "Bật SAST và dò bí mật rồi tự viết cổng chặn, biết khi nào không dùng Auto DevOps, nối cụm Kubernetes bằng agent, phát hành gói npm và đăng tài liệu bằng GitLab Pages.",
      // tiêu đề Gemini đề xuất (chưa dùng): 8.5 — The rest of GitLab: security templates, Auto DevOps, K8s agent, packages, Pages|||8.5 — Phần còn lại của GitLab: template bảo mật, Auto DevOps, agent K8s, kho gói, Pages
      content: `${SL('jgc-08-5')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · security templates, Auto DevOps, the Kubernetes agent, package registry, Pages</span>
<h2>The rest of GitLab switches on very quickly, so your job is to know exactly what each part does and does not do</h2>
<p class="lead">This lesson answers five questions: what two lines of security scanning give you; what Auto DevOps (the ready-made pipeline) does; how the agent for Kubernetes connects a cluster; and how to use the package registry (a store for library packages) and Pages (static site publishing). Afterwards you can read a <code>.gitlab-ci.yml</code> that uses these and write your own security gate.</p>
<p>In your first week as an intern you often get a task that sounds tiny: "please add a scanning stage to the pipeline". You paste two <code>include</code> lines, the pipeline is green, you report it done. A week later someone asks: "There is a High severity finding, why could it still be merged?". This lesson keeps you out of that situation.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — supply chain security</a> and <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Web Security 10.2 — scanning tools</a>: a scanner reads code or a dependency list and produces findings, and somebody has to read the findings. This lesson does not teach scanners again, only how GitLab plugs them into a pipeline. Choosing and tuning scan rules <strong>will be covered in depth</strong> in the <a href="/courses/devsecops">DevSecOps</a> course.</p></div>
<p><code>include</code> (pull in another CI file) and <code>extends</code> (inherit configuration) were covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>. <code>rules</code> is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>.</p>
<p><strong>You need:</strong> the <code>labflow</code> project and runner from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. On your machine: Node 22+, <code>npm</code>, <code>kubectl</code> (client only). The scripts that read YAML need the <code>js-yaml</code> library: create the folders and install it in <code>jgc-lab</code>; scripts in <code>jgc-lab/b85</code> find it in the parent folder. Keep each file's path: if a name contains <code>ci/</code>, <code>docs/</code> or <code>.gitlab/</code>, create that subfolder.</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b85
cd jgc-lab &amp;&amp; npm install js-yaml@4
cd b85</code></pre>

<h3>1. Analogy: the built-in services of an office building</h3>
<p>You rent one floor of a building. Besides the desks (repository and pipeline), the building offers a few services:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Security templates = the bag scanner in the lobby</div><div class="lz-nsub">It scans and writes a record. By default it does not lock the door.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Auto DevOps = the all-inclusive package</div><div class="lz-nsub">The building handles everything, as long as you live the way it assumes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Agent for Kubernetes = a representative sitting inside the customer's warehouse</div><div class="lz-nsub">That person phones the building; the warehouse opens no door to anyone.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Package registry = the internal parcel store</div><div class="lz-nsub">Keeps your company's libraries so other teams fetch them by version.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Pages = the notice board outside</div><div class="lz-nsub">Pin static pages up for others to read.</div></div></div>
</div>
<p>Ask two questions about every service: <strong>which GitLab plan has it</strong> (Free, Premium and Ultimate are the three plans) and <strong>what permissions it runs with</strong>.</p>

<h3>2. Turning on SAST and secret detection with include</h3>
<p><strong>SAST</strong> (Static Application Security Testing: read the source without running the application) and <strong>secret detection</strong> (find keys and passwords that slipped into Git) are switched on by pulling in GitLab's templates:</p>
<p>File <code>bao-mat.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, gate, deploy]

include:
  - template: Jobs/SAST.gitlab-ci.yml
  - template: Jobs/Secret-Detection.gitlab-ci.yml

variables:
  AST_ENABLE_MR_PIPELINES: "true"
  SAST_EXCLUDED_PATHS: "spec, test, tests, tmp, docs"

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

unit-test:
  stage: test
  image: node:22
  script:
    - npm test

security-gate:
  stage: gate
  image: node:22
  needs: [semgrep-sast]
  script:
    - node ci/cong-bao-mat.mjs gl-sast-report.json ci/ngoai-le.json
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH</code></pre>
<p>(Not run in this lesson — the authoring machine has no GitLab Runner. The file is only parsed with js-yaml and simulated below.)</p>
<p>Part by part, because a template does many things you do not see:</p>
<ul>
<li><code>include: template:</code> pulls in a CI file shipped with GitLab. SAST adds analyzer jobs; for JavaScript/TypeScript the standard analyzer job is <code>semgrep-sast</code>. Secret detection adds the job <code>secret_detection</code>.</li>
<li>Those jobs sit in the <code>test</code> stage by default. So your <code>stages</code> list must keep <code>test</code>. The documentation lists it as required.</li>
<li><code>AST_ENABLE_MR_PIPELINES</code>: GitLab's documentation says security jobs run in <strong>branch pipelines</strong> only by default. Set <code>"true"</code> (GitLab 18.0 and later) to run them in <strong>merge request pipelines</strong> too.</li>
<li><code>SAST_EXCLUDED_PATHS</code>: paths not to scan. The default is <code>spec, test, tests, tmp</code>.</li>
<li><code>security-gate</code>: <em>your</em> job, not GitLab's. Section 3 explains why you need it.</li>
</ul>
<table>
<thead><tr><th>What you want</th><th>Free / Premium</th><th>Ultimate</th></tr></thead>
<tbody>
<tr><td>Basic SAST with open source analyzers, downloadable JSON report</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Pipeline secret detection</td><td>Yes</td><td>Yes</td></tr>
<tr><td>New findings shown inside the merge request, vulnerability management</td><td>No</td><td>Yes</td></tr>
<tr><td>Dependency scanning (scanning third-party libraries)</td><td>No</td><td>Yes</td></tr>
</tbody>
</table>
<p>The table follows the documentation pages read on 9 December 2026; plans and features change quickly, so check again before promising anything to a customer.</p>
<p><strong>Dependency scanning</strong> is Ultimate only. The current documentation recommends the variant based on an <strong>SBOM</strong> (Software Bill of Materials, the list of components):</p>
<pre><code class="language-yaml">include:
  - template: Jobs/Dependency-Scanning.v2.gitlab-ci.yml</code></pre>
<p>(Not run in this lesson — it needs GitLab Ultimate.) The older variant based on the Gemnasium analyzer has been deprecated since GitLab 17.9. If an old project still has <code>Jobs/Dependency-Scanning.gitlab-ci.yml</code>, tell whoever owns it and read the migration page before changing it. Without Ultimate you can still add your own <code>npm audit</code> job (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Web Security 8.1</a>).</p>

<h4>Try it 1: which jobs are actually created?</h4>
<p>The file <code>template-rut-gon.yml</code> is an <em>excerpt, heavily trimmed,</em> of the two real templates (read on the <code>master</code> branch on 9 December 2026), keeping only the keys this lesson needs:</p>
<p>File <code>template-rut-gon.yml</code>:</p>
<pre><code class="language-yaml"># Excerpt of Jobs/SAST and Jobs/Secret-Detection (many keys removed) - NOT meant to run on GitLab
sast:
  stage: test
  artifacts:
    reports: { sast: gl-sast-report.json }
    paths: [gl-sast-report.json]
.sast-analyzer:
  extends: sast
  allow_failure: true
  script: [/analyzer run]
semgrep-sast:
  extends: .sast-analyzer
  rules:
    - if: $SAST_DISABLED == 'true'
      when: never
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
secret_detection:
  stage: test
  allow_failure: true
  dependencies: []
  artifacts:
    reports: { secret_detection: gl-secret-detection-report.json }
    paths: [gl-secret-detection-report.json]
  script: [/analyzer run]
  rules:
    - if: $SECRET_DETECTION_DISABLED == 'true'
      when: never
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH</code></pre>
<p>File <code>01-job-nao-duoc-tao.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: include the templates, then work out which jobs rules create
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const doc = (f) =&gt; yaml.load(readFileSync(new URL(f, import.meta.url), 'utf8'));
const duAn = doc('bao-mat.gitlab-ci.yml');
const mau = doc('template-rut-gon.yml');

// extends: parent first, child overrides
const mo = (ten) =&gt; {
  const { extends: cha, ...con } = mau[ten];
  return cha ? { ...mo(cha), ...con } : con;
};
// understands only: A == "x" | A (has a value) | joined with &amp;&amp;
const dung = (bieuThuc, bien) =&gt; bieuThuc.split('&amp;&amp;').every((v) =&gt; {
  const m = v.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*==&#92;s*["'](.*)["'])?$/);
  if (!m) throw new Error('không hiểu: ' + v);
  return m[2] === undefined ? Boolean(bien[m[1]]) : bien[m[1]] === m[2];
});
const duocTao = (job, bien) =&gt; {
  if (!job.rules) return true;
  const r = job.rules.find((x) =&gt; !x.if || dung(x.if, bien));
  return Boolean(r) &amp;&amp; r.when !== 'never';
};

const ca = [
  ['push nhánh, chưa có MR', { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'feat' }],
  ['pipeline merge request', { CI_PIPELINE_SOURCE: 'merge_request_event', CI_OPEN_MERGE_REQUESTS: 'g/labflow!7' }],
];
const jobs = {
  'unit-test': duAn['unit-test'],
  'semgrep-sast': mo('semgrep-sast'),
  secret_detection: mo('secret_detection'),
};
const cong = { 'security-gate': duAn['security-gate'] };
// needs points at a job that is not created =&gt; GitLab cannot create the pipeline
const tinh = (ds, bien) =&gt; {
  const co = Object.keys(ds).filter((t) =&gt; duocTao(ds[t], bien));
  for (const t of co) {
    const thieu = (ds[t].needs ?? []).find((n) =&gt; !co.includes(n));
    if (thieu) return &#96;LỖI, không tạo được pipeline: &#36;{t} needs &#36;{thieu}&#96;;
  }
  return co.join(', ');
};
console.log('MÔ PHỎNG (không phải GitLab thật) — rules và needs theo docs.gitlab.com/ci/yaml/');
for (const [kieu, ds] of [['chỉ include template (không có cổng)', jobs], ['có thêm security-gate', { ...jobs, ...cong }]]) {
  console.log(&#96;&#92;n=== &#36;{kieu} ===&#96;);
  for (const bat of ['true', '']) {
    console.log(&#96;AST_ENABLE_MR_PIPELINES = &#36;{bat ? '"true"' : '(không đặt)'}&#96;);
    for (const [ten, bien] of ca) {
      console.log(&#96;  &#36;{ten.padEnd(24)} -&gt; &#36;{tinh(ds, { ...bien, AST_ENABLE_MR_PIPELINES: bat })}&#96;);
    }
  }
}
const s = mo('semgrep-sast');
console.log(&#96;&#92;nsemgrep-sast sau khi mở extends: stage=&#36;{s.stage} allow_failure=&#36;{s.allow_failure}&#96;);
console.log(&#96;stages của dự án có "test"? &#36;{duAn.stages.includes('test')}&#96;);
console.log('Bỏ qua: exists:, nhánh Advanced SAST (Ultimate), CI Lint, quyền.');</code></pre>
<pre><code class="language-bash">node 01-job-nao-duoc-tao.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — rules và needs theo docs.gitlab.com/ci/yaml/

=== chỉ include template (không có cổng) ===
AST_ENABLE_MR_PIPELINES = "true"
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection
  pipeline merge request   -&gt; unit-test, semgrep-sast, secret_detection
AST_ENABLE_MR_PIPELINES = (không đặt)
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection
  pipeline merge request   -&gt; unit-test

=== có thêm security-gate ===
AST_ENABLE_MR_PIPELINES = "true"
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection, security-gate
  pipeline merge request   -&gt; unit-test, semgrep-sast, secret_detection, security-gate
AST_ENABLE_MR_PIPELINES = (không đặt)
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection, security-gate
  pipeline merge request   -&gt; LỖI, không tạo được pipeline: security-gate needs semgrep-sast

semgrep-sast sau khi mở extends: stage=test allow_failure=true
stages của dự án có "test"? true
Bỏ qua: exists:, nhánh Advanced SAST (Ultimate), CI Lint, quyền.</div>
<p>This is a <strong>Node simulation</strong> that keeps the "first matching rule decides" behaviour of <code>rules</code> and also checks <code>needs</code>. It skips <code>exists:</code> (run only if the repository has matching file types), <code>workflow</code> and the Advanced SAST branches, and the trimmed file is not the full template. The output has two parts: the first is when you <em>only</em> <code>include</code> the templates, the second is with <code>security-gate</code> added, as in <code>bao-mat.gitlab-ci.yml</code>. The output is in Vietnamese: <code>chỉ include template (không có cổng)</code> means templates only, no gate; <code>có thêm security-gate</code> means with the gate; <code>push nhánh, chưa có MR</code> is a branch push with no merge request; <code>không đặt</code> means not set; <code>LỖI, không tạo được pipeline</code> means error, the pipeline cannot be created; <code>Bỏ qua</code> means skipped. The same forgotten variable has two different consequences:</p>
<table>
<thead><tr><th><code>AST_ENABLE_MR_PIPELINES</code> forgotten, merge request pipeline</th><th>What happens</th><th>Do you find out?</th></tr></thead>
<tbody>
<tr><td>Templates included, no gate</td><td>The pipeline runs with only <code>unit-test</code></td><td><strong>No.</strong> The scanners vanish silently and the merge request is still green</td></tr>
<tr><td><code>security-gate</code> with <code>needs: [semgrep-sast]</code></td><td>GitLab cannot create the pipeline; not even <code>unit-test</code> runs</td><td><strong>Yes.</strong> An error names the needed job that is missing</td></tr>
</tbody>
</table>
<p>Why does the gate turn it into an error? <code>security-gate</code> has its own rules, so it is still created in the merge request pipeline. It requires <code>semgrep-sast</code>, which is not created. The <code>needs</code> documentation says the pipeline then fails to start (unless you declare <code>optional: true</code>; do not add that to a security gate). A loud error is better than a silent skip.</p>
<p>The second thing to notice: <code>semgrep-sast</code> inherits <code>allow_failure=true</code> (failure is allowed), so a red job does not block the pipeline. The <code>secret_detection</code> template does the same.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding one excluded folder and dropping the defaults by accident.</strong> Writing <code>SAST_EXCLUDED_PATHS: "docs"</code> does not mean "the defaults plus docs". The documentation says only the paths you list are excluded; the defaults are replaced. Now <code>test</code> and <code>tests</code> are scanned again and you get a pile of warnings from fake data. Avoid it: copy the full defaults and append, like <code>"spec, test, tests, tmp, docs"</code>.</p></div>

<h3>3. A green job does not mean clean code</h3>
<p>A scanner setup has different jobs that beginners tend to merge into one:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Scan</span><span class="lz-t">semgrep-sast runs</span><span class="lz-d">Reads the code, writes gl-sast-report.json.</span></div>
<div class="lz-step"><span class="lz-k">2. Keep</span><span class="lz-t">artifacts</span><span class="lz-d">The template lists the file under both reports and paths, so later jobs can download it.</span></div>
<div class="lz-step"><span class="lz-k">3. Judge</span><span class="lz-t">security-gate</span><span class="lz-d">Reads the report and decides red or green by your team's rule.</span></div>
<div class="lz-step"><span class="lz-k">4. Block</span><span class="lz-t">no merge</span><span class="lz-d">Turn on "Pipelines must succeed" under Settings → Merge requests.</span></div>
</div>
<p>The template does steps 1 and 2. Steps 3 and 4 are yours. Ultimate has built-in approval policies for this; on Free you write a few dozen lines yourself:</p>
<p>File <code>ci/cong-bao-mat.mjs</code>:</p>
<pre><code class="language-javascript">// Gate: read the SAST report, go red on High/Critical findings without an unexpired exception
import { readFileSync } from 'node:fs';
const [tepBaoCao, tepNgoaiLe] = process.argv.slice(2);
const homNay = process.env.GATE_TODAY ?? new Date().toISOString().slice(0, 10);

let baoCao, ngoaiLe;
try {
  baoCao = JSON.parse(readFileSync(tepBaoCao, 'utf8'));
  ngoaiLe = JSON.parse(readFileSync(tepNgoaiLe, 'utf8'));
  if (!Array.isArray(baoCao.vulnerabilities)) throw new Error('thiếu mảng vulnerabilities');
} catch (e) {
  console.error(&#96;KHÔNG ĐỌC ĐƯỢC đầu vào: &#36;{e.code ?? e.message}&#96;);
  process.exit(2); // no report must NOT count as clean
}

const conHan = (v) =&gt; ngoaiLe.some((n) =&gt;
  n.file === v.location.file &amp;&amp; n.line === v.location.start_line &amp;&amp; n.expires &gt;= homNay);
const chan = baoCao.vulnerabilities.filter((v) =&gt;
  ['Critical', 'High'].includes(v.severity) &amp;&amp; !conHan(v));

console.log(&#96;phát hiện: &#36;{baoCao.vulnerabilities.length}, chặn: &#36;{chan.length} (ngày &#36;{homNay})&#96;);
for (const v of chan) console.log(&#96;  &#36;{v.severity} &#36;{v.location.file}:&#36;{v.location.start_line} &#36;{v.name}&#96;);
process.exit(chan.length &gt; 0 ? 1 : 0);</code></pre>
<p>Three design decisions live in that code:</p>
<ul>
<li><strong>No readable report means red</strong> (<em>fail closed</em>). A crashed scanner must not count as clean code.</li>
<li><strong>Exceptions expire and carry a reason.</strong> <code>ci/ngoai-le.json</code> records file, line, expiry date and ticket. Once expired, the gate turns red again.</li>
<li><strong>Only High and Critical block.</strong> Blocking every level on day one usually makes the team switch the gate off.</li>
</ul>
<h4>Try it 2: the gate in four situations</h4>
<p>The file <code>gl-sast-report.mau.json</code> is a <strong>hand-written sample report</strong> with only the fields the gate reads. It is not scanner output.</p>
<p>File <code>gl-sast-report.mau.json</code>:</p>
<pre><code class="language-json">{
  "vulnerabilities": [
    { "name": "SQL query built by string concatenation", "severity": "High",
      "location": { "file": "src/rooms.mjs", "start_line": 14 } },
    { "name": "Insecure random value used for a token", "severity": "Medium",
      "location": { "file": "src/booking.mjs", "start_line": 8 } }
  ]
}</code></pre>
<p>File <code>ci/ngoai-le.json</code>:</p>
<pre><code class="language-json">[
  { "file": "src/rooms.mjs", "line": 14, "expires": "2026-12-31",
    "reason": "input is a fixed enum, ticket LAB-41" }
]</code></pre>
<p>File <code>02-cong-chan.mjs</code>:</p>
<pre><code class="language-javascript">// run the REAL gate on a hand-written SAMPLE report (not scanner output)
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
process.chdir(new URL('.', import.meta.url).pathname);
mkdirSync("tam", { recursive: true });
writeFileSync('tam/rong.json', '[]');
const ca = [
  ['có ngoại lệ còn hạn', 'gl-sast-report.mau.json', 'ci/ngoai-le.json', '2026-12-09'],
  ['ngoại lệ đã hết hạn', 'gl-sast-report.mau.json', 'ci/ngoai-le.json', '2027-01-02'],
  ['không có ngoại lệ', 'gl-sast-report.mau.json', 'tam/rong.json', '2026-12-09'],
  ['máy quét chết, không có báo cáo', 'tam/khong-co.json', 'ci/ngoai-le.json', '2026-12-09'],
];
for (const [ten, bc, nl, ngay] of ca) {
  const r = spawnSync(process.execPath, ['ci/cong-bao-mat.mjs', bc, nl],
    { encoding: 'utf8', env: { ...process.env, GATE_TODAY: ngay } });
  console.log(&#96;== &#36;{ten}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;exit &#36;{r.status} -&gt; job &#36;{r.status === 0 ? 'XANH' : 'ĐỎ'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 02-cong-chan.mjs</code></pre>
<div class="out">== có ngoại lệ còn hạn
phát hiện: 2, chặn: 0 (ngày 2026-12-09)
exit 0 -&gt; job XANH
== ngoại lệ đã hết hạn
phát hiện: 2, chặn: 1 (ngày 2027-01-02)
  High src/rooms.mjs:14 SQL query built by string concatenation
exit 1 -&gt; job ĐỎ
== không có ngoại lệ
phát hiện: 2, chặn: 1 (ngày 2026-12-09)
  High src/rooms.mjs:14 SQL query built by string concatenation
exit 1 -&gt; job ĐỎ
== máy quét chết, không có báo cáo
KHÔNG ĐỌC ĐƯỢC đầu vào: ENOENT
exit 2 -&gt; job ĐỎ</div>
<p>The gate really ran on the authoring machine; its input is fake. The output is in Vietnamese: the four cases are a valid exception, an expired exception, no exception, and a dead scanner with no report; <code>chặn</code> means blocking, <code>XANH</code> green, <code>ĐỎ</code> red. Note the last case: exit code 2, not 0.</p>
<p><strong>The attacker's view.</strong> The <code>GATE_TODAY</code> variable exists only so this lesson can test expiry. Whoever starts a manual pipeline can set it to turn back the date, so remove it in a real setup. Bigger still: <code>ci/cong-bao-mat.mjs</code> and <code>ci/ngoai-le.json</code> live in the same repository. Whoever can edit a merge request can edit the gate in that merge request: one exception line and done. Moving the gate into a shared template in another project does <strong>not</strong> solve this: it gives reuse, not enforcement. A merge request can still edit the project's <code>.gitlab-ci.yml</code> to get around it:</p>
<pre><code class="language-yaml">security-gate:                <span class="tok-comment"># same job name as in the template: keys here override it</span>
  script: [echo bo-qua]
  allow_failure: true</code></pre>
<p>(Not run in this lesson; <code>bo-qua</code> means skipped.) Besides overriding <code>script</code>, <code>rules</code> or <code>allow_failure</code>, the editor can simply delete the <code>include</code> line. And if the script and exception files still live in the project repository, they remain editable. There are two levels of defence:</p>
<table>
<thead><tr><th>Approach</th><th>Plan</th><th>What it protects</th></tr></thead>
<tbody>
<tr><td>Pipeline execution policy (a policy that injects jobs into pipelines, managed outside the project repository)</td><td>Ultimate</td><td><strong>Enforcement:</strong> the policy's jobs run whatever the project's <code>.gitlab-ci.yml</code> says</td></tr>
<tr><td>Required CODEOWNERS approval for <code>.gitlab-ci.yml</code>, <code>ci/</code> and the <code>CODEOWNERS</code> file itself, enabled on the protected branch</td><td>Premium or higher</td><td>Still editable, but cannot be merged into that branch until the owner approves</td></tr>
<tr><td>A shared template and nothing else</td><td>Every plan</td><td>Enforces nothing</td></tr>
</tbody>
</table>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">Lesson 8.4</a> mentions this option for protected branches; here is a short example (not run in this lesson). Create the file <code>.gitlab/CODEOWNERS</code>:</p>
<pre><code class="language-text">/.gitlab-ci.yml       @nhom-cuong/devops
/ci/                  @nhom-cuong/devops
/.gitlab/CODEOWNERS   @nhom-cuong/devops</code></pre>
<ol>
<li><code>nhom-cuong/devops</code> is a made-up group name. The group must be invited to the project with the Developer role or higher, and only its <strong>direct</strong> members can approve.</li>
<li>Go to <strong>Settings → Repository → Branch rules</strong> (older documentation and versions call it Protected branches), open the rule for <code>main</code> and turn on <strong>Require approval from code owners</strong> (Premium or higher). Keep "Allowed to push and merge" at No one, so every change goes through a merge request.</li>
<li>Test it: open a merge request that edits one line under <code>ci/</code>. It must ask for approval from that group.</li>
</ol>
<div class="callout warn"><p>GitLab reads only one CODEOWNERS file, looking at the repository root, then <code>docs/</code>, then <code>.gitlab/</code>. If a <code>CODEOWNERS</code> already exists in one of the first two places, the file above is ignored. Also, according to the documentation, a line whose owner is invalid (misspelled group, group not invited) is <strong>auto-approved</strong> instead of blocking the merge request. That is why step 3 matters.</p></div>
<p>On Free, the <code>security-gate</code> job only protects against carelessness, not against intent; reviewers have to read changes to CI files themselves. Also remember that an outside template or action is code running in your pipeline; the <code>tj-actions/changed-files</code> incident (CVE-2025-30066, March 2025) injected code that leaked secrets into CI logs on the GitHub side.</p>

<h3>4. Auto DevOps: a pre-written pipeline for projects that fit the mould</h3>
<p><strong>Auto DevOps</strong> is a set of GitLab templates that builds, tests, scans and deploys without you writing a single job. Analogy: a lunch box. Fast and good enough, but you cannot ask for less onion the way you can when you cook.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Build</span><span class="lz-v">With a root Dockerfile it runs docker build; without one it uses Cloud Native Buildpacks (detect the language, then package).</span></div>
<div class="lz-layer"><span class="lz-k">Test</span><span class="lz-v">Auto test, code quality, some performance measurements (plan dependent).</span></div>
<div class="lz-layer"><span class="lz-k">Secure</span><span class="lz-v">SAST, secret detection, container scanning (the basic version exists on every plan); dependency scanning and DAST (scanning a running app) need Ultimate.</span></div>
<div class="lz-layer"><span class="lz-k">Deploy</span><span class="lz-v">Review apps (a preview per merge request) and deployment to Kubernetes.</span></div>
</div>
<p>About container scanning: its feature page lists every plan (Ultimate adds management and advanced features), yet the Auto DevOps stages page (read on 9 December 2026) says this stage is skipped on licenses other than Ultimate. The two pages disagree, so on Free open the pipeline's job list and check whether <code>container_scanning</code> was created.</p>
<p>Enable it at <strong>Settings → CI/CD → Auto DevOps</strong>, checkbox <strong>Default to Auto DevOps pipeline</strong>; clear the box to disable. An administrator can switch it on by default for a whole instance, so one day you may see a pipeline run although the repository has no CI file. If the repository has a <code>.gitlab-ci.yml</code>, your file takes precedence.</p>
<p>To run the whole thing you need a Kubernetes cluster, an ingress controller (the cluster's front door), a domain with wildcard DNS (<code>*.example.com</code>), and a runner running Docker in privileged mode. Without Kubernetes, deployment and review apps are skipped.</p>
<p>To take the template and switch some jobs off:</p>
<p>File <code>auto-devops.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">include:
  - template: Auto-DevOps.gitlab-ci.yml

variables:
  TEST_DISABLED: "true"
  CODE_QUALITY_DISABLED: "true"</code></pre>
<p>(Not run in this lesson — it needs GitLab and a runner.) Each <code>…_DISABLED</code> variable has its own rule: <code>TEST_DISABLED</code> only has to be <em>present</em> for the job not to be created, while <code>SAST_DISABLED</code> must equal <code>"true"</code>. Do not guess, look it up in the variable table.</p>
<table>
<thead><tr><th>Situation</th><th>Use Auto DevOps?</th></tr></thead>
<tbody>
<tr><td>Quick trial of a simple web app, a Kubernetes cluster already exists</td><td>Fine, to see what it produces</td></tr>
<tr><td>A customer project that must explain every step and gets audited</td><td>No. Write an explicit pipeline, borrow single template jobs if useful</td></tr>
<tr><td>Docker Compose deployment on one VPS (like cuongthai.com)</td><td>No. Its deploy part targets Kubernetes</td></tr>
<tr><td>Monorepo, several services, special deploy order (migrations first)</td><td>No. You will spend your time fighting the template's assumptions</td></tr>
</tbody>
</table>
<p>A common middle road: <code>include</code> only one job (for example <code>Jobs/Build.gitlab-ci.yml</code>) and write the rest yourself.</p>

<h3>5. The agent for Kubernetes: the cluster calls GitLab</h3>
<p><strong>Kubernetes</strong> is a system that orchestrates containers across machines; such a group of machines is a <strong>cluster</strong>. How it works is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2</a>. All you need here: giving a cluster an order means calling its <strong>API server</strong>.</p>
<p>The question is which road the CI job takes to get there. The crude way: expose the API server to the internet and store a kubeconfig (the file holding the cluster's address and key) in a CI variable. The <strong>agent for Kubernetes</strong> reverses the direction: a program called <code>agentk</code> runs <em>inside</em> the cluster and opens a two-way channel out to <strong>KAS</strong> (the agent server, the GitLab side).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Install once</span><span class="lz-t">agentk → KAS</span><span class="lz-d">The agent in the cluster dials GitLab and keeps the line open.</span></div>
<div class="lz-step"><span class="lz-k">Job runs</span><span class="lz-t">GitLab provides KUBECONFIG</span><span class="lz-d">An authorized job gets a file with one context per shared agent.</span></div>
<div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">job → KAS</span><span class="lz-d">The command goes to GitLab, not straight into the cluster.</span></div>
<div class="lz-step"><span class="lz-k">Execute</span><span class="lz-t">KAS → agentk → API server</span><span class="lz-d">It travels back down the line already open.</span></div>
</div>
<p>Three different "agents" in this course can confuse you:</p>
<table>
<thead><tr><th>Name</th><th>What it does</th><th>Does it run CI jobs?</th></tr></thead>
<tbody>
<tr><td>Jenkins agent (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>)</td><td>Machine or pod that takes builds</td><td>Yes</td></tr>
<tr><td>GitLab Runner (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>)</td><td>Pulls jobs and runs them, possibly inside a cluster</td><td>Yes</td></tr>
<tr><td>GitLab agent for Kubernetes</td><td>A secure connection between GitLab and a cluster</td><td><strong>No</strong></td></tr>
</tbody>
</table>
<h4>Three steps to connect a cluster</h4>
<p><strong>One:</strong> in the project that holds the configuration (here <code>nhom-cuong/labflow-ha-tang</code>), create <code>.gitlab/agents/labflow-staging/config.yaml</code> on the default branch. The <code>ci_access</code> block says which projects may use the agent (an authorized project must share the top-level group with the configuration project):</p>
<p>File <code>.gitlab/agents/labflow-staging/config.yaml</code>:</p>
<pre><code class="language-yaml">ci_access:
  projects:
    - id: nhom-cuong/labflow</code></pre>
<p><strong>Two:</strong> register the agent at <strong>Operate → Kubernetes clusters → Connect a cluster</strong>. GitLab generates an <em>agent access token</em> (the agent's key); store it like a password. <strong>Three:</strong> install it into the cluster with Helm (the package installer for Kubernetes) using the command GitLab shows you; the general shape is:</p>
<pre><code class="language-bash">helm repo add gitlab https://charts.gitlab.io
helm repo update
helm upgrade --install labflow-staging gitlab/gitlab-agent &#92;
  --namespace gitlab-agent-labflow --create-namespace &#92;
  --set image.tag=&lt;phien-ban-agentk&gt; &#92;
  --set config.token=&lt;agent-access-token&gt; &#92;
  --set config.kasAddress=&lt;dia-chi-kas&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no GitLab) — on your machine you should see:</strong> the agent's pod running in the new namespace, and the project's Kubernetes clusters page reporting the agent as connected. The three values in angle brackets (agentk version, token, KAS address) come from the registration screen. Done when: GitLab shows when the agent last connected.</p></div>
<p>The deploy job then picks a <strong>context</strong> (the name of "which cluster I am talking to") in the form <code>path/to/config-project:agent-name</code>:</p>
<p>File <code>trien-khai-k8s.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [deploy]

deploy-staging:
  stage: deploy
  image:
    name: registry.example.com/tools/kubectl:1.34.1
    entrypoint: [""]
  environment:
    name: staging
  resource_group: staging
  variables:
    KUBE_CONTEXT: nhom-cuong/labflow-ha-tang:labflow-staging
  script:
    - kubectl config get-contexts
    - kubectl config use-context "$KUBE_CONTEXT"
    - kubectl apply --namespace labflow-staging -f k8s/
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>(Not run in this lesson. The image <code>registry.example.com/tools/kubectl</code> is a made-up name; use an image with <code>kubectl</code> that your team controls.)</p>
<h4>Try it 3: what happens with the wrong context name</h4>
<p>There is no cluster here. The script creates a <em>fake</em> kubeconfig whose context name has the shape GitLab uses, and lets the real <code>kubectl</code> read it:</p>
<p>File <code>05-context.mjs</code>:</p>
<pre><code class="language-javascript">// REAL kubectl client reads a FAKE kubeconfig with a GitLab-style context name (no cluster exists)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const goc = mkdtempSync(new URL('tam-', import.meta.url).pathname);
const tep = join(goc, 'kubeconfig');
const ctx = 'nhom-cuong/labflow-ha-tang:labflow-staging';
writeFileSync(tep, &#96;apiVersion: v1
kind: Config
clusters:
  - name: gitlab
    cluster: { server: "https://kas.invalid/k8s-proxy/" }
users:
  - name: agent
    user: { token: token-gia }
contexts:
  - name: &#36;{ctx}
    context: { cluster: gitlab, user: agent }
&#96;);
const k = (...args) =&gt; {
  const r = spawnSync('kubectl', args, { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: goc, KUBECONFIG: tep } });
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(exit &#36;{r.status})&#96;);
};
try {
  k('config', 'get-contexts', '-o', 'name');
  k('config', 'use-context', 'labflow-staging');
  k('config', 'use-context', ctx);
} finally {
  rmSync(goc, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 05-context.mjs</code></pre>
<div class="out">$ kubectl config get-contexts -o name
nhom-cuong/labflow-ha-tang:labflow-staging
(exit 0)
$ kubectl config use-context labflow-staging
error: no context exists with the name: "labflow-staging"
(exit 1)
$ kubectl config use-context nhom-cuong/labflow-ha-tang:labflow-staging
Switched to context "nhom-cuong/labflow-ha-tang:labflow-staging".
(exit 0)</div>
<p>Beginners often type the bare agent name (<code>labflow-staging</code>) and get exactly the middle error. Use the full name; <code>kubectl config get-contexts</code> shows it.</p>
<div class="callout danger"><p><strong>The default permissions are very wide.</strong> The installation page says the generated Helm command creates a service account (a machine account inside the cluster) for the agent and assigns it the <code>cluster-admin</code> role (full control of the cluster), and warns not to use that on production systems. By default an authorized CI job gets the agent's permissions. So whoever can edit the <code>.gitlab-ci.yml</code> of an authorized project can do anything in the cluster. Defence: restrict the service account (RBAC, role-based access control), limit by <code>environments</code> inside <code>ci_access</code>, and use <code>access_as</code> if you have Premium or higher.</p></div>
<p>One more point interviews often touch: the documentation calls "a CI job runs kubectl" the <strong>push</strong> style, says its security model is weaker and advises <strong>not to use it for production deployments</strong>. GitLab recommends <strong>GitOps</strong> (the cluster pulls the declared desired state) with Flux alongside <code>agentk</code>. Go deeper on Kubernetes in the <a href="/courses/kubernetes">Kubernetes</a> course.</p>

<h3>6. Package registry: a private package store inside the project</h3>
<p>The <strong>package registry</strong> stores library packages (npm, Maven, PyPI, NuGet and more). It differs from the <em>container registry</em> of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>: one holds code packages for <code>npm install</code>, the other holds Docker images to run. A realistic case: your SWP391 team project has a web app and a mobile app that both need the lab room time-slot logic. Instead of copying it by hand, you publish it as <code>@nhom-cuong/slots</code>.</p>
<p>File <code>goi-npm.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [publish]

publish-npm:
  stage: publish
  image: node:22
  script:
    - echo "@nhom-cuong:registry=https://&#36;{CI_SERVER_HOST}/api/v4/projects/&#36;{CI_PROJECT_ID}/packages/npm/" &gt; .npmrc
    - echo "//&#36;{CI_SERVER_HOST}/api/v4/projects/&#36;{CI_PROJECT_ID}/packages/npm/:_authToken=&#36;{CI_JOB_TOKEN}" &gt;&gt; .npmrc
    - npm publish
  rules:
    - if: $CI_COMMIT_TAG</code></pre>
<p>(Not run on GitLab in this lesson.) The first line says: packages with this <strong>scope</strong> (the <code>@…</code> prefix) live in the project's registry. The second hands <code>CI_JOB_TOKEN</code> (the job's temporary token) to exactly that address. No password has to be stored. The package name in <code>package.json</code> must carry the same scope.</p>
<h4>Try it 4: what npm sends and what it packs</h4>
<p>The registry here is a <strong>fake</strong> Node server on 127.0.0.1; <code>npm</code> is real.</p>
<p>File <code>04-npm-registry.mjs</code>:</p>
<pre><code class="language-javascript">// REAL npm, FAKE registry on 127.0.0.1 (not GitLab): see what npm sends and packs
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const goc = mkdtempSync(new URL('tam-', import.meta.url).pathname);
const goi = join(goc, 'goi');
mkdirSync(join(goi, 'src'), { recursive: true });
const manifest = { name: '@labflow-demo/slots', version: '1.0.0' };
writeFileSync(join(goi, 'src/slots.mjs'), 'export const SLOT_MINUTES = 90;&#92;n');
writeFileSync(join(goi, '.env'), 'DB_PASSWORD=gia-tri-gia-de-thu&#92;n'); // FAKE file created by this script

const DUONG = '127.0.0.1:20410/api/v4/projects/123/packages/npm/';
const nhanDuoc = [];
const s = createServer((req, res) =&gt; {
  nhanDuoc.push(&#96;&#36;{req.method} &#36;{req.url} auth=&#36;{req.headers.authorization ?? '(không có)'}&#96;);
  req.resume().on('end', () =&gt; {
    res.writeHead(req.method === 'PUT' ? 200 : 404, { 'content-type': 'application/json' });
    res.end('{}');
  });
});
await new Promise((ok) =&gt; s.listen(20410, '127.0.0.1', ok));

const npm = (args) =&gt; new Promise((ok) =&gt; execFile('npm', args, {
  cwd: goi, timeout: 15000,
  env: { PATH: process.env.PATH, HOME: goc, npm_config_cache: join(goc, 'cache'),
    npm_config_globalconfig: join(goc, 'khong-co'), npm_config_update_notifier: 'false' },
}, (e, out, err) =&gt; ok({ ma: e ? e.code : 0, chu: out + err })));

const ghiNpmrc = (duongToken) =&gt; writeFileSync(join(goi, '.npmrc'),
  &#96;@labflow-demo:registry=http://&#36;{DUONG}&#92;n//&#36;{duongToken}:_authToken=job-token-gia&#92;n&#96;);

try {
  writeFileSync(join(goi, 'package.json'), JSON.stringify(manifest));
  for (const [ten, them] of [['không khai "files"', {}], ['"files": ["src"]', { files: ['src'] }]]) {
    writeFileSync(join(goi, 'package.json'), JSON.stringify({ ...manifest, ...them }));
    const r = await npm(['pack', '--dry-run', '--json']);
    const tep = JSON.parse(r.chu.slice(r.chu.indexOf('['), r.chu.lastIndexOf(']') + 1));
    const ds = (Array.isArray(tep) ? tep[0] : Object.values(tep)[0]).files.map((f) =&gt; f.path).sort();
    console.log(&#96;gói &#36;{ten.padEnd(20)} chứa: &#36;{ds.join(', ')}&#96;);
  }

  console.log('&#92;n[A] dòng token đúng đường dẫn của registry');
  ghiNpmrc(DUONG);
  let r = await npm(['publish']);
  console.log(&#96;  exit &#36;{r.ma}&#96;);
  for (const d of nhanDuoc.filter((x) =&gt; x.startsWith('PUT'))) console.log('  ' + d);

  console.log('[B] dòng token ghi sai project id (124 thay vì 123)');
  nhanDuoc.length = 0;
  writeFileSync(join(goi, 'package.json'), JSON.stringify({ ...manifest, version: '1.0.1', files: ['src'] }));
  ghiNpmrc(DUONG.replace('/123/', '/124/'));
  r = await npm(['publish']);
  console.log(&#96;  exit &#36;{r.ma}&#96;);
  for (const d of r.chu.split('&#92;n').filter((x) =&gt; /npm error code/.test(x))) console.log('  ' + d);
  console.log(&#96;  số request PUT tới registry: &#36;{nhanDuoc.filter((x) =&gt; x.startsWith('PUT')).length}&#96;);
} finally {
  s.closeAllConnections();
  s.close();
  rmSync(goc, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 04-npm-registry.mjs</code></pre>
<div class="out">gói không khai "files"   chứa: .env, package.json, src/slots.mjs
gói "files": ["src"]     chứa: package.json, src/slots.mjs

[A] dòng token đúng đường dẫn của registry
  exit 0
  PUT /api/v4/projects/123/packages/npm/@labflow-demo%2fslots auth=Bearer job-token-gia
[B] dòng token ghi sai project id (124 thay vì 123)
  exit 1
  npm error code ENEEDAUTH
  số request PUT tới registry: 0</div>
<p>The Vietnamese labels: <code>gói … chứa</code> means "the package contains"; case A has the token line matching the registry path, case B has the wrong project id; the last line counts PUT requests.</p>
<ul>
<li><strong>Without <code>files</code></strong> the (fake) <code>.env</code> slips into the package. Everyone who downloads it can read it.</li>
<li><strong>The token line must match the registry path.</strong> One wrong digit in the project id and npm treats you as not logged in (<code>ENEEDAUTH</code>) and sends nothing.</li>
</ul>
<div class="callout warn"><p>Always declare <code>"files"</code> in <code>package.json</code> and run <code>npm pack --dry-run</code> before publishing. Never <code>cat .npmrc</code> in a job: it contains the token. Bump the version for every release; do not plan on overwriting an old one.</p></div>
<h4>The consuming side: installing the package in another project</h4>
<p>Publishing is only half of it. The web app and the mobile app are <em>other projects</em>, so npm there has to be told two things: where packages with the <code>@nhom-cuong</code> scope live, and which key to present. (The package must have been published at least once, meaning a tag was pushed.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Project labflow</span><span class="lz-t">npm publish</span><span class="lz-d">The package sits in this project's registry.</span></div>
<div class="lz-step"><span class="lz-k">Project web</span><span class="lz-t">.npmrc</span><span class="lz-d">Line 1 points the scope at the ID of the project holding the package; line 2 reads the token from a variable.</span></div>
<div class="lz-step"><span class="lz-k">Install</span><span class="lz-t">npm install</span><span class="lz-d">npm sends the token, GitLab checks access and returns the package file.</span></div>
</div>
<p>File <code>ben-dung.npmrc</code>:</p>
<pre><code class="language-text">@nhom-cuong:registry=https://gitlab.com/api/v4/projects/&lt;id-project-chua-goi&gt;/packages/npm/
//gitlab.com/api/v4/projects/&lt;id-project-chua-goi&gt;/packages/npm/:_authToken=&#36;{NPM_TOKEN}</code></pre>
<p>Copy it to a file named <code>.npmrc</code> at the root of the web project. Replace <code>&lt;id-project-chua-goi&gt;</code> (meaning "ID of the project holding the package") with the numeric Project ID of <strong>the project that holds the package</strong>, shown on its overview page. Do not use <code>CI_PROJECT_ID</code> here: inside a web job that variable is the web project's ID. On self-managed GitLab replace <code>gitlab.com</code> with your host name. The file contains only the <em>variable name</em> <code>NPM_TOKEN</code>, so it can be committed; the real token lives in an environment variable.</p>
<table>
<thead><tr><th>Where it runs</th><th>What NPM_TOKEN is</th></tr></thead>
<tbody>
<tr><td>Your own machine, download only</td><td>A <strong>deploy token</strong> of the project holding the package, scope <code>read_package_registry</code> (read only). Prefer this.</td></tr>
<tr><td>Your own machine, with your own token</td><td>A <strong>personal access token</strong>. GitLab's npm page requires scope <code>api</code>, which is far more than reading: set a short expiry and guard it.</td></tr>
<tr><td>A CI job in another project</td><td><code>CI_JOB_TOKEN</code>, plus the permission below.</td></tr>
</tbody>
</table>
<pre><code class="language-bash">export NPM_TOKEN="…"        <span class="tok-comment"># paste the token, never write it into a file in the repository</span>
npm install @nhom-cuong/slots</code></pre>
<p>(Not run on GitLab in this lesson.) For CI, <strong>the project holding the package</strong> must allow it first: in <code>labflow</code> go to <strong>Settings → CI/CD → Job token permissions</strong> and add the web project to the <strong>job token allowlist</strong> (the list of projects allowed to call in with their job token; needs the Maintainer role or higher). The user who triggers the job also needs access to the project holding the package. Then the web job only has to set the variable (with <code>package-lock.json</code> committed):</p>
<p>File <code>ben-dung.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test]

test-web:
  stage: test
  image: node:22
  script:
    - export NPM_TOKEN="$CI_JOB_TOKEN"
    - npm ci
    - npm test</code></pre>
<p>(Not run on GitLab in this lesson.)</p>
<h4>Try it 5: installing from another project, without and with a token</h4>
<p>Again real <code>npm</code> and a <strong>fake</strong> registry on 127.0.0.1 that accepts exactly one fake token.</p>
<p>File <code>07-cai-goi.mjs</code>:</p>
<pre><code class="language-javascript">// REAL npm, FAKE registry on 127.0.0.1 (not GitLab): install a package from another project
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const goc = mkdtempSync(new URL('tam-', import.meta.url).pathname);
const goi = join(goc, 'goi');
const web = join(goc, 'web'); // the project that USES the package
mkdirSync(join(goi, 'src'), { recursive: true });
mkdirSync(web);
const manifest = { name: '@labflow-demo/slots', version: '1.0.0', files: ['src'] };
writeFileSync(join(goi, 'package.json'), JSON.stringify(manifest));
writeFileSync(join(goi, 'src/slots.mjs'), 'export const SLOT_MINUTES = 90;&#92;n');

const npm = (cwd, args, them = {}) =&gt; new Promise((ok) =&gt; execFile('npm', args, {
  cwd, timeout: 15000,
  env: { PATH: process.env.PATH, HOME: goc, npm_config_cache: join(goc, 'cache'),
    npm_config_globalconfig: join(goc, 'khong-co'), npm_config_update_notifier: 'false',
    npm_config_fetch_retries: '0', ...them },
}, (e, out, err) =&gt; ok({ ma: e ? e.code : 0, chu: out + err })));

await npm(goi, ['pack']);
const tgz = readFileSync(join(goi, 'labflow-demo-slots-1.0.0.tgz'));
const integrity = 'sha512-' + createHash('sha512').update(tgz).digest('base64');

const DUONG = '127.0.0.1:20411/api/v4/projects/123/packages/npm/';
let nhatKy = [];
const s = createServer((req, res) =&gt; {
  const dung = req.headers.authorization === 'Bearer token-doc-gia';
  const laTep = req.url.endsWith('.tgz');
  nhatKy.push(&#96;&#36;{req.method} &#36;{laTep ? '(tệp .tgz)' : '(thông tin gói)'} -&gt; &#36;{dung ? 200 : 401}&#96;);
  if (!dung) return res.writeHead(401).end('{}');
  if (laTep) return res.writeHead(200).end(tgz);
  const dist = { tarball: &#96;http://&#36;{DUONG}slots-1.0.0.tgz&#96;, integrity };
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ name: manifest.name, 'dist-tags': { latest: '1.0.0' },
    versions: { '1.0.0': { ...manifest, dist } } }));
});
await new Promise((ok) =&gt; s.listen(20411, '127.0.0.1', ok));

// consumer .npmrc: only the variable NAME, never the token
writeFileSync(join(web, '.npmrc'),
  &#96;@labflow-demo:registry=http://&#36;{DUONG}&#92;n//&#36;{DUONG}:_authToken=&#92;&#36;{NPM_TOKEN}&#92;n&#96;);
writeFileSync(join(web, 'package.json'), JSON.stringify({ name: 'web', version: '1.0.0' }));

try {
  for (const [ten, them] of [['[A] quên đặt NPM_TOKEN', {}], ['[B] có NPM_TOKEN', { NPM_TOKEN: 'token-doc-gia' }]]) {
    console.log(ten);
    nhatKy = [];
    const r = await npm(web, ['install', '@labflow-demo/slots'],
      { npm_config_cache: join(goc, 'cache-web'), ...them }); // separate cache, like a fresh machine
    console.log(&#96;  exit &#36;{r.ma}&#96;);
    for (const d of r.chu.split('&#92;n').filter((x) =&gt; /npm error code/.test(x))) console.log('  ' + d);
    for (const d of nhatKy) console.log('  ' + d);
  }
  console.log(&#96;đã cài src/slots.mjs? &#36;{existsSync(join(web, 'node_modules/@labflow-demo/slots/src/slots.mjs'))}&#96;);
  console.log(&#96;package.json ghi: &#36;{JSON.stringify(JSON.parse(readFileSync(join(web, 'package.json'), 'utf8')).dependencies)}&#96;);
} finally {
  s.closeAllConnections();
  s.close();
  rmSync(goc, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 07-cai-goi.mjs</code></pre>
<div class="out">[A] quên đặt NPM_TOKEN
  exit 1
  npm error code E401
  GET (thông tin gói) -&gt; 401
[B] có NPM_TOKEN
  exit 0
  GET (thông tin gói) -&gt; 200
  GET (tệp .tgz) -&gt; 200
đã cài src/slots.mjs? true
package.json ghi: {"@labflow-demo/slots":"^1.0.0"}</div>
<p>The Vietnamese labels: case A forgets <code>NPM_TOKEN</code>, case B has it; <code>thông tin gói</code> is the package metadata request, <code>tệp .tgz</code> the package file; the last two lines say whether the file was installed and what <code>package.json</code> records. Without the variable npm gets <code>E401</code> (not authenticated). With the token it installs and adds the dependency. The fake registry does not model the allowlist: on real GitLab, if a job is refused despite having <code>CI_JOB_TOKEN</code>, check the allowlist first.</p>
<p>A second attacker angle: GitLab's npm page says that when a package is not found in the registry, the request is by default forwarded to <code>npmjs.com</code>. Mistype the name of an unscoped internal package and you may download a stranger's package with that name. Keep a scope on internal packages. Retention, cleanup and the comparison with Nexus and Artifactory are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">lesson 10.5</a>.</p>

<h3>7. Pages: publishing static documentation from a pipeline</h3>
<p><strong>GitLab Pages</strong> publishes a folder of HTML/CSS/JS as a website and is available on every plan. It runs no server-side code, so it can host API documentation but not an Express backend.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">docs/huong-dan.md</span><span class="lz-d">Documentation changes go through merge requests like code.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">ci/tao-trang.mjs</span><span class="lz-d">Produces public/ with an index.html.</span></div>
<div class="lz-step"><span class="lz-k">Declare</span><span class="lz-t">pages: true</span><span class="lz-d">GitLab understands this job publishes Pages.</span></div>
<div class="lz-step"><span class="lz-k">Read</span><span class="lz-t">a gitlab.io address</span><span class="lz-d">The variable CI_PAGES_URL tells you which one.</span></div>
</div>
<p>File <code>ci/tao-trang.mjs</code>:</p>
<pre><code class="language-javascript">// Generate a static docs page into public/ (minimal: headings and paragraphs)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const kieuLink = process.env.LINK_STYLE ?? 'relative'; // 'absolute' reproduces the bug
const thoat = (s) =&gt; s.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');
const than = readFileSync('docs/huong-dan.md', 'utf8').trim().split('&#92;n').map((d) =&gt; {
  const m = d.match(/^(#+) (.*)$/);
  return m ? &#96;&lt;h&#36;{m[1].length}&gt;&#36;{thoat(m[2])}&lt;/h&#36;{m[1].length}&gt;&#96; : &#96;&lt;p&gt;&#36;{thoat(d)}&lt;/p&gt;&#96;;
}).join('&#92;n');
const css = kieuLink === 'absolute' ? '/style.css' : 'style.css';
mkdirSync('public', { recursive: true });
writeFileSync('public/index.html',
  &#96;&lt;!doctype html&gt;&#92;n&lt;meta charset="utf-8"&gt;&#92;n&lt;link rel="stylesheet" href="&#36;{css}"&gt;&#92;n&#36;{than}&#92;n&#96;);
writeFileSync('public/style.css', 'body { font-family: sans-serif; max-width: 40rem; }&#92;n');
console.log(&#96;public/index.html + public/style.css (link CSS: &#36;{css})&#96;);</code></pre>
<p>File <code>docs/huong-dan.md</code>:</p>
<pre><code class="language-text"># LabFlow API
## Đặt phòng lab
Gửi POST /api/bookings với roomId và khung giờ.
## Mượn thiết bị
Gửi POST /api/loans với deviceId.</code></pre>
<p>File <code>pages.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, deploy]

publish-docs:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  pages: true
  environment:
    name: docs
    url: $CI_PAGES_URL
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>(Not yet run on GitLab in this lesson. The sample document is in Vietnamese: it describes booking a lab room and borrowing a device.) <code>pages: true</code> publishes the <code>public</code> folder; for another folder use <code>pages.publish</code>. Custom job names work from GitLab 17.6. Since GitLab 17.10 that path is added to <code>artifacts:paths</code> automatically. On a customer's older self-managed GitLab you will meet the old, now deprecated, way:</p>
<p>File <code>pages-cu.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml"># Old way: the job MUST be named "pages" and upload public as an artifact
pages:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  artifacts:
    paths: [public]
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>Where does the site live? GitLab.com has two address styles. A <strong>unique domain</strong> (its own domain per project, the default for new projects) serves from the root <code>/</code>. Turn it off and the site lives at <code>group.gitlab.io/labflow/</code>, under a subfolder.</p>
<h4>Try it 6: the "page is up but the CSS is gone" bug</h4>
<p>File <code>03-pages.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of the two GitLab Pages address styles with node:http on 127.0.0.1
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, rmSync } from 'node:fs';
process.chdir(new URL('.', import.meta.url).pathname);

const mayChu = (goc) =&gt; createServer((req, res) =&gt; {
  const duong = new URL(req.url, 'http://x').pathname;
  if (!duong.startsWith(goc)) return res.writeHead(404).end();
  const tep = 'public/' + (duong.slice(goc.length) || 'index.html');
  if (!existsSync(tep)) return res.writeHead(404).end();
  res.writeHead(200).end(readFileSync(tep));
});

console.log('MÔ PHỎNG (không phải GitLab Pages thật) — địa chỉ theo docs.gitlab.com/user/project/pages');
const kieu = [
  ['unique domain: tên-riêng.gitlab.io/', '/', 20400],
  ['theo đường dẫn: nhom.gitlab.io/labflow/', '/labflow/', 20401],
];
for (const link of ['absolute', 'relative']) {
  execFileSync(process.execPath, ['ci/tao-trang.mjs'], { env: { ...process.env, LINK_STYLE: link } });
  console.log(&#96;&#92;nLINK_STYLE=&#36;{link}&#96;);
  for (const [ten, goc, cong] of kieu) {
    const s = mayChu(goc);
    await new Promise((ok) =&gt; s.listen(cong, '127.0.0.1', ok));
    try {
      const trang = new URL(goc, &#96;http://127.0.0.1:&#36;{cong}&#96;);
      const html = await (await fetch(trang, { headers: { connection: 'close' } })).text();
      const css = new URL(html.match(/href="([^"]+)"/)[1], trang);
      const r = await fetch(css, { headers: { connection: 'close' } });
      console.log(&#96;  &#36;{ten.padEnd(40)} CSS &#36;{css.pathname.padEnd(19)} -&gt; &#36;{r.status}&#96;);
    } finally {
      s.closeAllConnections();
      s.close();
    }
  }
}
rmSync('public', { recursive: true });</code></pre>
<pre><code class="language-bash">node 03-pages.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Pages thật) — địa chỉ theo docs.gitlab.com/user/project/pages

LINK_STYLE=absolute
  unique domain: tên-riêng.gitlab.io/      CSS /style.css          -&gt; 200
  theo đường dẫn: nhom.gitlab.io/labflow/  CSS /style.css          -&gt; 404

LINK_STYLE=relative
  unique domain: tên-riêng.gitlab.io/      CSS /style.css          -&gt; 200
  theo đường dẫn: nhom.gitlab.io/labflow/  CSS /labflow/style.css  -&gt; 200</div>
<p>This simulates the two address styles with <code>node:http</code>; in the output, the first row of each pair is the unique domain and the second the path-based address. A link starting with <code>/</code> points to the domain root, so it breaks when the site sits in a subfolder. A relative link works in both styles.</p>
<p><strong>The attacker's view:</strong> every file in <code>public/</code> gets published. Copy a scan report, a config file or a source map in by mistake and you have made it public. Who can view is decided by <strong>Pages access control</strong> in Settings; open the site in a private window to check, and do not assume "private repository, therefore private site".</p>

<h3>Syntax-check every YAML file before pushing</h3>
<p>One indentation mistake is enough to stop a pipeline from being created. Reading the files back with js-yaml catches that in a second:</p>
<p>File <code>06-yaml.mjs</code>:</p>
<pre><code class="language-javascript">// re-read every YAML file: indentation errors blow up here (not a CI Lint replacement)
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
for (const f of ['bao-mat.gitlab-ci.yml', 'auto-devops.gitlab-ci.yml', '.gitlab/agents/labflow-staging/config.yaml',
  'trien-khai-k8s.gitlab-ci.yml', 'pages.gitlab-ci.yml', 'pages-cu.gitlab-ci.yml', 'goi-npm.gitlab-ci.yml',
  'ben-dung.gitlab-ci.yml']) {
  const d = yaml.load(readFileSync(new URL(f, import.meta.url), 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{Object.keys(d).join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 06-yaml.mjs</code></pre>
<div class="out">bao-mat.gitlab-ci.yml: stages, include, variables, workflow, unit-test, security-gate
auto-devops.gitlab-ci.yml: include, variables
.gitlab/agents/labflow-staging/config.yaml: ci_access
trien-khai-k8s.gitlab-ci.yml: stages, deploy-staging
pages.gitlab-ci.yml: stages, publish-docs
pages-cu.gitlab-ci.yml: pages
goi-npm.gitlab-ci.yml: stages, publish-npm
ben-dung.gitlab-ci.yml: stages, test-web</div>
<p>js-yaml only knows whether the YAML is well formed, not which keys GitLab understands. That is the job of CI Lint or the pipeline editor (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>).</p>

<h3>Three platforms side by side</h3>
<table>
<thead><tr><th>Task</th><th>GitLab</th><th>GitHub</th><th>Jenkins</th></tr></thead>
<tbody>
<tr><td>Code scanning</td><td>include the SAST template</td><td>CodeQL / code scanning, scanner actions</td><td>Install a tool, call it in a stage, optionally add a plugin</td></tr>
<tr><td>Ready-made pipeline</td><td>Auto DevOps</td><td>Starter workflows (templates to copy)</td><td>Build your own with shared libraries</td></tr>
<tr><td>Connecting Kubernetes</td><td>Agent for Kubernetes</td><td>No bundled agent of this kind; usually OIDC or a GitOps tool</td><td>Kubernetes plugin (mainly to run agents)</td></tr>
<tr><td>Package store</td><td>Package registry</td><td>GitHub Packages</td><td>External store (Nexus, Artifactory)</td></tr>
<tr><td>Static site</td><td>GitLab Pages</td><td>GitHub Pages</td><td>Nothing built in</td></tr>
</tbody>
</table>

<h3>cuongthai.com: which of these does it need?</h3>
<p>cuongthai.com runs Docker Compose on one VPS, GitHub Actions only lints and type-checks, and deployment is a script run by hand. Item by item:</p>
<ul>
<li><strong>Secret scanning and SAST:</strong> the most worthwhile addition, because one leaked R2 key or database password costs far more than adding one job. On its current GitHub setup that means GitHub-side tools, not GitLab templates.</li>
<li><strong>Auto DevOps and the Kubernetes agent:</strong> not needed. There is no cluster. Building a cluster just to use the agent is backwards.</li>
<li><strong>Package registry:</strong> worth it only once two or more projects share a library.</li>
<li><strong>Pages:</strong> nginx already serves static files. Pages makes sense if you want documentation that lives independently of the VPS, so the runbook stays readable when the VPS is down.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>Scanning templates are usually placed by a platform team in a shared CI file; projects <code>include</code> it, together with the blocking rule and an exception process. Remember that <code>include</code> enforces nothing (section 3).</li>
<li>The customer's GitLab plan decides what you have. Ask "are we on Free, Premium or Ultimate?" before proposing anything.</li>
<li>The agent is installed by the infrastructure team with narrow, per-namespace permissions; production usually goes through GitOps.</li>
<li>Interns are often asked to "add a scanning stage", read and triage a report, or fix broken links on a documentation site. Before silencing a finding, record the reason and expiry date and ask an approver.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) How do you add SAST in GitLab?</strong><br>Sample answer: include <code>Jobs/SAST.gitlab-ci.yml</code>, keep the <code>test</code> stage, set the variable for merge requests, read the report. Follow-up: "does a green job mean it is safe?" (no: you need a gate that reads the report, since the template allows failure and Free does not show findings in the merge request). Common mistake: "include makes GitLab block it".</p>
<p><strong>2. (Intern/fresher) Container registry versus package registry?</strong><br>Sample answer: one keeps Docker images to run, the other keeps libraries to install. Follow-up: "why a job token rather than a personal token?" (temporary, nothing to store, does not die when that person leaves). Common mistake: treating them as the same thing.</p>
<p><strong>3. (1–2 years) What problem does the agent for Kubernetes solve?</strong><br>Sample answer: the cluster dials out to GitLab, so the API server need not be exposed and no long-lived kubeconfig sits in a variable. Follow-up: "what risk remains?" (the service account's permissions; CI jobs carry them; narrow them with RBAC, use GitOps for production). Common mistake: thinking the agent is a runner.</p>
<p><strong>4. (3+ years) When would you not use Auto DevOps?</strong><br>Sample answer: when the target is not Kubernetes, when the deploy order is special, when every step must be justified. Follow-up: "how do you migrate away?" (include single jobs, replace gradually, compare results). Common mistake: praising or dismissing it without naming its assumptions.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the lesson's files into <code>jgc-lab/b85</code> and run the seven files <code>01</code> to <code>07</code> (ports 20400, 20401, 20410 and 20411 must be free).</li>
<li>In <code>ci/ngoai-le.json</code> change <code>expires</code> to <code>2026-12-01</code>. Predict the first case, then run <code>02-cong-chan.mjs</code>; restore it afterwards.</li>
<li>In <code>bao-mat.gitlab-ci.yml</code> change <code>stages</code> to <code>[check, gate, deploy]</code> and run <code>01-job-nao-duoc-tao.mjs</code>. Write one sentence: how will real GitLab react to template jobs that still declare stage <code>test</code>? Restore it.</li>
<li>In <code>04-npm-registry.mjs</code>, change <code>files: ['src']</code> in the two-case array to <code>files: ['src', '.env']</code> and look at the package's file list.</li>
<li>On GitLab.com, in the <code>labflow</code> project: add the two files <code>ci/tao-trang.mjs</code> and <code>docs/huong-dan.md</code>. Do <strong>not</strong> just commit <code>pages.gitlab-ci.yml</code> (by default GitLab reads only <code>.gitlab-ci.yml</code>, so that file never runs), and do <strong>not</strong> copy it over <code>.gitlab-ci.yml</code> either (you lose your existing pipeline). Copy <em>only the job</em> <code>publish-docs</code> to the end of your existing <code>.gitlab-ci.yml</code>, and make sure <code>stages</code> contains <code>deploy</code>:
<pre><code class="language-yaml">stages: [test, deploy]   <span class="tok-comment"># keep your existing stages, just add deploy if missing</span>

<span class="tok-comment"># ... existing jobs stay as they are ...</span>

publish-docs:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  pages: true
  environment:
    name: docs
    url: $CI_PAGES_URL
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
Merge into the default branch, then open the site address in a private window.</li>
</ol><p><strong>Done when:</strong> step 2's first case prints <code>chặn: 1</code> and <code>job ĐỎ</code>; step 3 prints <code>stages của dự án có "test"? false</code> and your sentence says the pipeline cannot be created; step 4's file list contains <code>.env</code> although <code>files</code> is declared; in step 5 you can say who can read the site and why.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SAST</span><span class="v">Reading source code for dangerous patterns without running the app.</span></div>
<div class="kv"><span class="k">Dependency scanning</span><span class="v">Matching the libraries you use against known vulnerabilities.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">If it cannot be checked, treat it as not passed.</span></div>
<div class="kv"><span class="k">Auto DevOps</span><span class="v">Templates that build, test, scan and deploy under built-in assumptions.</span></div>
<div class="kv"><span class="k">agentk / KAS</span><span class="v">The two ends of the connection between a cluster and GitLab.</span></div>
<div class="kv"><span class="k">Package registry</span><span class="v">A store of versioned libraries you can install again.</span></div>
<div class="kv"><span class="k">Pages</span><span class="v">The service that publishes an HTML folder produced by a job.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Including a template turns scanners on, but their jobs are allowed to fail and by default run only in branch pipelines.</li>
<li>To block a merge you need a gate that reads the report, turns red when there is no report, and has expiring exceptions.</li>
<li>Dependency scanning needs Ultimate; basic SAST and secret detection exist on Free.</li>
<li>Auto DevOps suits apps that fit its mould on Kubernetes, not a VPS with Compose.</li>
<li>The agent for Kubernetes is a connection, not a runner; its default install permissions are too wide for production.</li>
<li>npm packages and Pages sites are publications: check the file list before you publish.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/user/application_security/sast/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab — SAST</span><span class="lc-sub">How to enable it, plan differences, variables.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/application_security/secret_detection/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline secret detection</span><span class="lc-sub">The secret detection template and report.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/application_security/dependency_scanning/dependency_scanning_sbom/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Dependency scanning using SBOM</span><span class="lc-sub">The v2 template (Ultimate).</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/application_security/detect/security_configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Security scanning configuration</span><span class="lc-sub">Merge request pipelines and stable/latest editions.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/topics/autodevops/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">GitLab — Auto DevOps</span><span class="lc-sub">Stages, enabling, requirements.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/clusters/agent/install/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Installing the agent for Kubernetes</span><span class="lc-sub">Registration, the Helm command and the permission warning.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/clusters/agent/ci_cd_workflow/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">GitLab — Agent CI/CD workflow</span><span class="lc-sub">ci_access, contexts and why to prefer GitOps.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/npm_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitLab — npm package registry</span><span class="lc-sub">.npmrc, scopes and forwarding to npmjs.com.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pages</span><span class="lc-sub">The pages keyword, addresses and access.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Injected code in an action leaked secrets to logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · template quét bảo mật, Auto DevOps, agent Kubernetes, package registry, Pages</span>
<h2>Phần còn lại của GitLab bật lên rất nhanh, nên việc của bạn là biết chính xác mỗi thứ làm gì và không làm gì</h2>
<p class="lead">Bài này trả lời năm câu: bật máy quét bảo mật bằng hai dòng thì được gì; Auto DevOps (đường ống dựng sẵn) làm gì; agent cho Kubernetes nối cụm ra sao; package registry (kho gói thư viện) và Pages (đăng trang tĩnh) dùng thế nào. Học xong, bạn đọc được một <code>.gitlab-ci.yml</code> có sẵn các thứ này và viết được một cổng chặn bảo mật của riêng mình.</p>
<p>Tuần đầu thực tập, bạn hay nhận một việc nghe rất nhỏ: "thêm stage quét vào pipeline giúp anh". Bạn dán hai dòng <code>include</code>, pipeline xanh, bạn báo xong. Một tuần sau có người hỏi: "Có lỗi mức High, sao vẫn merge được?". Bài này giúp bạn không rơi vào tình huống đó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — bảo mật chuỗi cung ứng</a> và <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bảo mật web 10.2 — công cụ quét</a>: máy quét đọc mã hoặc danh sách phụ thuộc, đưa ra phát hiện, và phát hiện phải có người đọc. Bài này không dạy lại máy quét, chỉ dạy cách GitLab cắm nó vào pipeline. Cách chọn và chỉnh luật quét <strong>sẽ học kỹ ở</strong> khoá <a href="/courses/devsecops">DevSecOps</a>.</p></div>
<p><code>include</code> (kéo một tệp CI khác vào), <code>extends</code> (kế thừa cấu hình) đã có ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>. <code>rules</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>.</p>
<p><strong>Cần có:</strong> project <code>labflow</code> và runner từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Trên máy: Node 22+, <code>npm</code>, <code>kubectl</code> (chỉ phần client). Các script đọc YAML cần thư viện <code>js-yaml</code>: tạo thư mục rồi cài nó ở <code>jgc-lab</code>, script trong <code>jgc-lab/b85</code> sẽ tự tìm thấy ở thư mục cha. Giữ đúng đường dẫn của từng tệp: tên có <code>ci/</code>, <code>docs/</code>, <code>.gitlab/</code> thì tạo đúng thư mục con đó.</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b85
cd jgc-lab &amp;&amp; npm install js-yaml@4
cd b85</code></pre>

<h3>1. Liên tưởng: các dịch vụ có sẵn trong một toà nhà văn phòng</h3>
<p>Bạn thuê một tầng trong toà nhà. Ngoài chỗ ngồi (repo và pipeline), toà nhà còn có sẵn vài dịch vụ:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Template quét bảo mật = máy soi túi ở sảnh</div><div class="lz-nsub">Soi và ghi biên bản. Mặc định không khoá cửa lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Auto DevOps = gói dịch vụ trọn bộ</div><div class="lz-nsub">Toà nhà tự lo từ A tới Z, miễn là bạn sống đúng kiểu họ giả định.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Agent cho Kubernetes = người đại diện ngồi trong kho của khách</div><div class="lz-nsub">Người đó tự gọi điện về toà nhà; kho không phải mở cửa cho ai vào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Package registry = kho gửi hàng nội bộ</div><div class="lz-nsub">Cất gói thư viện của công ty để các đội khác lấy theo phiên bản.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Pages = bảng thông báo ngoài sảnh</div><div class="lz-nsub">Dán trang tĩnh lên cho người khác đọc.</div></div></div>
</div>
<p>Dịch vụ nào cũng có hai câu cần hỏi: <strong>gói nào của GitLab mới có</strong> (Free, Premium, Ultimate là ba mức trả tiền) và <strong>nó chạy với quyền gì</strong>.</p>

<h3>2. Bật SAST và dò bí mật bằng include</h3>
<p><strong>SAST</strong> (Static Application Security Testing, quét tĩnh: đọc mã nguồn mà không chạy ứng dụng) và <strong>secret detection</strong> (dò bí mật: tìm khoá, mật khẩu lỡ đưa vào Git) được bật bằng cách kéo template của GitLab vào:</p>
<p>Tệp <code>bao-mat.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, gate, deploy]

include:
  - template: Jobs/SAST.gitlab-ci.yml
  - template: Jobs/Secret-Detection.gitlab-ci.yml

variables:
  AST_ENABLE_MR_PIPELINES: "true"
  SAST_EXCLUDED_PATHS: "spec, test, tests, tmp, docs"

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

unit-test:
  stage: test
  image: node:22
  script:
    - npm test

security-gate:
  stage: gate
  image: node:22
  needs: [semgrep-sast]
  script:
    - node ci/cong-bao-mat.mjs gl-sast-report.json ci/ngoai-le.json
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH</code></pre>
<p>(Không chạy trong bài — máy soạn không có GitLab Runner. Tệp này chỉ được đọc lại bằng js-yaml và mô phỏng ở dưới.)</p>
<p>Giải thích từng phần, vì template làm nhiều thứ bạn không nhìn thấy:</p>
<ul>
<li><code>include: template:</code> kéo tệp CI đi kèm GitLab. SAST thêm các job phân tích; với JavaScript/TypeScript, job của bản chuẩn là <code>semgrep-sast</code>. Secret detection thêm job <code>secret_detection</code>.</li>
<li>Các job đó mặc định nằm ở stage <code>test</code>. Vì vậy danh sách <code>stages</code> của bạn phải còn <code>test</code>. Tài liệu ghi đây là điều kiện bắt buộc.</li>
<li><code>AST_ENABLE_MR_PIPELINES</code>: tài liệu GitLab nói mặc định job bảo mật chỉ chạy ở <strong>branch pipeline</strong> (pipeline của nhánh). Đặt <code>"true"</code> (GitLab 18.0 trở lên) để chạy cả ở <strong>merge request pipeline</strong> (pipeline của yêu cầu gộp).</li>
<li><code>SAST_EXCLUDED_PATHS</code>: các đường dẫn không quét. Mặc định là <code>spec, test, tests, tmp</code>.</li>
<li><code>security-gate</code>: job của <em>bạn</em>, không phải của GitLab. Mục 3 giải thích vì sao cần nó.</li>
</ul>
<table>
<thead><tr><th>Thứ bạn muốn</th><th>Free / Premium</th><th>Ultimate</th></tr></thead>
<tbody>
<tr><td>SAST cơ bản bằng máy quét nguồn mở, tải báo cáo JSON</td><td>Có</td><td>Có</td></tr>
<tr><td>Dò bí mật trong pipeline</td><td>Có</td><td>Có</td></tr>
<tr><td>Phát hiện mới hiện ngay trong merge request, quản lý lỗ hổng</td><td>Không</td><td>Có</td></tr>
<tr><td>Dependency Scanning (quét thư viện phụ thuộc)</td><td>Không</td><td>Có</td></tr>
</tbody>
</table>
<p>Bảng theo các trang tài liệu đọc ngày 09/12/2026; gói và tính năng đổi nhanh, hãy kiểm lại trước khi hứa với khách.</p>
<p><strong>Dependency Scanning</strong> chỉ có ở Ultimate. Tài liệu hiện tại khuyên dùng bản dựa trên <strong>SBOM</strong> (Software Bill of Materials, bảng kê thành phần phần mềm):</p>
<pre><code class="language-yaml">include:
  - template: Jobs/Dependency-Scanning.v2.gitlab-ci.yml</code></pre>
<p>(Không chạy trong bài — cần GitLab Ultimate.) Bản cũ dựa trên analyzer Gemnasium bị đánh dấu lỗi thời từ GitLab 17.9. Nếu dự án cũ còn <code>Jobs/Dependency-Scanning.gitlab-ci.yml</code>, hãy báo cho người phụ trách và đọc trang chuyển đổi trước khi đổi. Không có Ultimate thì vẫn tự thêm được một job <code>npm audit</code> (<a href="/courses/web-security/learn?lessonSlug=sec-8-1-npm-audit">Bảo mật web 8.1</a>).</p>

<h4>Chạy thử từng bước 1: job nào thật sự được tạo?</h4>
<p>Tệp <code>template-rut-gon.yml</code> là bản <em>trích và lược</em> hai template thật (đọc ở nhánh <code>master</code> ngày 09/12/2026), chỉ giữ các khoá cần cho bài:</p>
<p>Tệp <code>template-rut-gon.yml</code>:</p>
<pre><code class="language-yaml"># Trích từ Jobs/SAST và Jobs/Secret-Detection (đã lược nhiều khoá) - KHÔNG dùng để chạy trên GitLab
sast:
  stage: test
  artifacts:
    reports: { sast: gl-sast-report.json }
    paths: [gl-sast-report.json]
.sast-analyzer:
  extends: sast
  allow_failure: true
  script: [/analyzer run]
semgrep-sast:
  extends: .sast-analyzer
  rules:
    - if: $SAST_DISABLED == 'true'
      when: never
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
secret_detection:
  stage: test
  allow_failure: true
  dependencies: []
  artifacts:
    reports: { secret_detection: gl-secret-detection-report.json }
    paths: [gl-secret-detection-report.json]
  script: [/analyzer run]
  rules:
    - if: $SECRET_DETECTION_DISABLED == 'true'
      when: never
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $AST_ENABLE_MR_PIPELINES == "true" &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH</code></pre>
<p>Tệp <code>01-job-nao-duoc-tao.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: include template rồi tính job nào được tạo theo rules
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const doc = (f) =&gt; yaml.load(readFileSync(new URL(f, import.meta.url), 'utf8'));
const duAn = doc('bao-mat.gitlab-ci.yml');
const mau = doc('template-rut-gon.yml');

// extends: lấy cha trước, con ghi đè
const mo = (ten) =&gt; {
  const { extends: cha, ...con } = mau[ten];
  return cha ? { ...mo(cha), ...con } : con;
};
// chỉ hiểu ba dạng: A == "x" | A (có giá trị) | nối bằng &amp;&amp;
const dung = (bieuThuc, bien) =&gt; bieuThuc.split('&amp;&amp;').every((v) =&gt; {
  const m = v.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*==&#92;s*["'](.*)["'])?$/);
  if (!m) throw new Error('không hiểu: ' + v);
  return m[2] === undefined ? Boolean(bien[m[1]]) : bien[m[1]] === m[2];
});
const duocTao = (job, bien) =&gt; {
  if (!job.rules) return true;
  const r = job.rules.find((x) =&gt; !x.if || dung(x.if, bien));
  return Boolean(r) &amp;&amp; r.when !== 'never';
};

const ca = [
  ['push nhánh, chưa có MR', { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'feat' }],
  ['pipeline merge request', { CI_PIPELINE_SOURCE: 'merge_request_event', CI_OPEN_MERGE_REQUESTS: 'g/labflow!7' }],
];
const jobs = {
  'unit-test': duAn['unit-test'],
  'semgrep-sast': mo('semgrep-sast'),
  secret_detection: mo('secret_detection'),
};
const cong = { 'security-gate': duAn['security-gate'] };
// needs trỏ tới job không được tạo =&gt; GitLab không tạo được pipeline
const tinh = (ds, bien) =&gt; {
  const co = Object.keys(ds).filter((t) =&gt; duocTao(ds[t], bien));
  for (const t of co) {
    const thieu = (ds[t].needs ?? []).find((n) =&gt; !co.includes(n));
    if (thieu) return &#96;LỖI, không tạo được pipeline: &#36;{t} needs &#36;{thieu}&#96;;
  }
  return co.join(', ');
};
console.log('MÔ PHỎNG (không phải GitLab thật) — rules và needs theo docs.gitlab.com/ci/yaml/');
for (const [kieu, ds] of [['chỉ include template (không có cổng)', jobs], ['có thêm security-gate', { ...jobs, ...cong }]]) {
  console.log(&#96;&#92;n=== &#36;{kieu} ===&#96;);
  for (const bat of ['true', '']) {
    console.log(&#96;AST_ENABLE_MR_PIPELINES = &#36;{bat ? '"true"' : '(không đặt)'}&#96;);
    for (const [ten, bien] of ca) {
      console.log(&#96;  &#36;{ten.padEnd(24)} -&gt; &#36;{tinh(ds, { ...bien, AST_ENABLE_MR_PIPELINES: bat })}&#96;);
    }
  }
}
const s = mo('semgrep-sast');
console.log(&#96;&#92;nsemgrep-sast sau khi mở extends: stage=&#36;{s.stage} allow_failure=&#36;{s.allow_failure}&#96;);
console.log(&#96;stages của dự án có "test"? &#36;{duAn.stages.includes('test')}&#96;);
console.log('Bỏ qua: exists:, nhánh Advanced SAST (Ultimate), CI Lint, quyền.');</code></pre>
<pre><code class="language-bash">node 01-job-nao-duoc-tao.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — rules và needs theo docs.gitlab.com/ci/yaml/

=== chỉ include template (không có cổng) ===
AST_ENABLE_MR_PIPELINES = "true"
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection
  pipeline merge request   -&gt; unit-test, semgrep-sast, secret_detection
AST_ENABLE_MR_PIPELINES = (không đặt)
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection
  pipeline merge request   -&gt; unit-test

=== có thêm security-gate ===
AST_ENABLE_MR_PIPELINES = "true"
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection, security-gate
  pipeline merge request   -&gt; unit-test, semgrep-sast, secret_detection, security-gate
AST_ENABLE_MR_PIPELINES = (không đặt)
  push nhánh, chưa có MR   -&gt; unit-test, semgrep-sast, secret_detection, security-gate
  pipeline merge request   -&gt; LỖI, không tạo được pipeline: security-gate needs semgrep-sast

semgrep-sast sau khi mở extends: stage=test allow_failure=true
stages của dự án có "test"? true
Bỏ qua: exists:, nhánh Advanced SAST (Ultimate), CI Lint, quyền.</div>
<p>Đây là <strong>mô phỏng bằng Node</strong>, giữ quy tắc "luật đầu tiên khớp thì quyết định" của <code>rules</code> và kiểm thêm <code>needs</code>. Nó bỏ <code>exists:</code> (chỉ chạy khi repo có loại tệp tương ứng), bỏ <code>workflow</code>, bỏ nhánh Advanced SAST, và bản rút gọn không phải template đầy đủ. Output chia hai phần: phần trên là khi bạn <em>chỉ</em> <code>include</code> template, phần dưới là khi có thêm <code>security-gate</code> như tệp <code>bao-mat.gitlab-ci.yml</code>. Cùng một lỗi quên biến cho ra hai hậu quả khác nhau:</p>
<table>
<thead><tr><th>Quên <code>AST_ENABLE_MR_PIPELINES</code>, pipeline merge request</th><th>Điều xảy ra</th><th>Bạn có biết không?</th></tr></thead>
<tbody>
<tr><td>Chỉ include template, không có cổng</td><td>Pipeline vẫn chạy, chỉ còn <code>unit-test</code></td><td><strong>Không.</strong> Máy quét biến mất im lặng, merge request vẫn xanh</td></tr>
<tr><td>Có <code>security-gate</code> khai <code>needs: [semgrep-sast]</code></td><td>GitLab không tạo được pipeline, kể cả <code>unit-test</code> cũng không chạy</td><td><strong>Có.</strong> Lỗi hiện ra, nêu job cần mà không có</td></tr>
</tbody>
</table>
<p>Vì sao có cổng thì lại lỗi? <code>security-gate</code> có luật riêng nên vẫn được tạo ở pipeline merge request. Nó đòi <code>semgrep-sast</code>, mà job đó không được tạo. Tài liệu <code>needs</code> nói trường hợp này pipeline không khởi động được (trừ khi khai <code>optional: true</code>; đừng thêm dòng đó vào cổng bảo mật). Một lỗi ồn ào tốt hơn một lần bỏ qua im lặng.</p>
<p>Điều thứ hai cần nhìn: <code>semgrep-sast</code> kế thừa <code>allow_failure=true</code> (cho phép hỏng), nên job đỏ cũng không chặn pipeline. Template <code>secret_detection</code> cũng vậy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm một thư mục loại trừ và vô tình bỏ các mặc định.</strong> Viết <code>SAST_EXCLUDED_PATHS: "docs"</code> không phải là "mặc định cộng thêm docs". Tài liệu nói: chỉ những đường dẫn bạn ghi mới bị loại, mặc định bị thay hết. Khi đó <code>test</code> và <code>tests</code> bị quét lại và bạn nhận một đống cảnh báo từ dữ liệu giả. Cách tránh: chép đủ mặc định rồi nối thêm, như dòng <code>"spec, test, tests, tmp, docs"</code>.</p></div>

<h3>3. Job xanh không có nghĩa là mã sạch</h3>
<p>Máy quét có hai việc khác nhau mà người mới hay gộp làm một:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Quét</span><span class="lz-t">semgrep-sast chạy</span><span class="lz-d">Đọc mã, sinh tệp gl-sast-report.json.</span></div>
<div class="lz-step"><span class="lz-k">2. Lưu</span><span class="lz-t">artifacts</span><span class="lz-d">Template khai tệp ở cả reports và paths, nên job sau tải được.</span></div>
<div class="lz-step"><span class="lz-k">3. Phán quyết</span><span class="lz-t">security-gate</span><span class="lz-d">Đọc báo cáo và quyết định đỏ hay xanh theo luật của đội.</span></div>
<div class="lz-step"><span class="lz-k">4. Chặn</span><span class="lz-t">không cho merge</span><span class="lz-d">Bật "Pipelines must succeed" trong Settings → Merge requests.</span></div>
</div>
<p>Template làm bước 1 và 2. Bước 3 và 4 là của bạn. Gói Ultimate có chính sách phê duyệt dựng sẵn cho việc này; ở Free, bạn tự viết vài chục dòng:</p>
<p>Tệp <code>ci/cong-bao-mat.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng chặn: đọc báo cáo SAST, đỏ khi còn lỗi High/Critical chưa có ngoại lệ còn hạn
import { readFileSync } from 'node:fs';
const [tepBaoCao, tepNgoaiLe] = process.argv.slice(2);
const homNay = process.env.GATE_TODAY ?? new Date().toISOString().slice(0, 10);

let baoCao, ngoaiLe;
try {
  baoCao = JSON.parse(readFileSync(tepBaoCao, 'utf8'));
  ngoaiLe = JSON.parse(readFileSync(tepNgoaiLe, 'utf8'));
  if (!Array.isArray(baoCao.vulnerabilities)) throw new Error('thiếu mảng vulnerabilities');
} catch (e) {
  console.error(&#96;KHÔNG ĐỌC ĐƯỢC đầu vào: &#36;{e.code ?? e.message}&#96;);
  process.exit(2); // không có báo cáo thì KHÔNG được coi là sạch
}

const conHan = (v) =&gt; ngoaiLe.some((n) =&gt;
  n.file === v.location.file &amp;&amp; n.line === v.location.start_line &amp;&amp; n.expires &gt;= homNay);
const chan = baoCao.vulnerabilities.filter((v) =&gt;
  ['Critical', 'High'].includes(v.severity) &amp;&amp; !conHan(v));

console.log(&#96;phát hiện: &#36;{baoCao.vulnerabilities.length}, chặn: &#36;{chan.length} (ngày &#36;{homNay})&#96;);
for (const v of chan) console.log(&#96;  &#36;{v.severity} &#36;{v.location.file}:&#36;{v.location.start_line} &#36;{v.name}&#96;);
process.exit(chan.length &gt; 0 ? 1 : 0);</code></pre>
<p>Ba quyết định thiết kế nằm trong đoạn mã đó:</p>
<ul>
<li><strong>Không đọc được báo cáo thì đỏ</strong> (kiểu "hỏng thì đóng", fail closed). Máy quét chết không được tính là mã sạch.</li>
<li><strong>Ngoại lệ có hạn và có lý do.</strong> <code>ci/ngoai-le.json</code> ghi tệp, dòng, ngày hết hạn và mã công việc. Hết hạn thì cổng đỏ lại.</li>
<li><strong>Chỉ chặn High và Critical.</strong> Chặn mọi mức ngay ngày đầu thường khiến đội tắt luôn cổng.</li>
</ul>
<h4>Chạy thử từng bước 2: cổng chặn với bốn tình huống</h4>
<p>Tệp <code>gl-sast-report.mau.json</code> là <strong>báo cáo mẫu viết tay</strong>, chỉ có vài trường mà cổng đọc. Nó không phải đầu ra của máy quét.</p>
<p>Tệp <code>gl-sast-report.mau.json</code>:</p>
<pre><code class="language-json">{
  "vulnerabilities": [
    { "name": "SQL query built by string concatenation", "severity": "High",
      "location": { "file": "src/rooms.mjs", "start_line": 14 } },
    { "name": "Insecure random value used for a token", "severity": "Medium",
      "location": { "file": "src/booking.mjs", "start_line": 8 } }
  ]
}</code></pre>
<p>Tệp <code>ci/ngoai-le.json</code>:</p>
<pre><code class="language-json">[
  { "file": "src/rooms.mjs", "line": 14, "expires": "2026-12-31",
    "reason": "input is a fixed enum, ticket LAB-41" }
]</code></pre>
<p>Tệp <code>02-cong-chan.mjs</code>:</p>
<pre><code class="language-javascript">// chạy cổng chặn THẬT trên báo cáo MẪU viết tay (không phải đầu ra của máy quét)
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
process.chdir(new URL('.', import.meta.url).pathname);
mkdirSync("tam", { recursive: true });
writeFileSync('tam/rong.json', '[]');
const ca = [
  ['có ngoại lệ còn hạn', 'gl-sast-report.mau.json', 'ci/ngoai-le.json', '2026-12-09'],
  ['ngoại lệ đã hết hạn', 'gl-sast-report.mau.json', 'ci/ngoai-le.json', '2027-01-02'],
  ['không có ngoại lệ', 'gl-sast-report.mau.json', 'tam/rong.json', '2026-12-09'],
  ['máy quét chết, không có báo cáo', 'tam/khong-co.json', 'ci/ngoai-le.json', '2026-12-09'],
];
for (const [ten, bc, nl, ngay] of ca) {
  const r = spawnSync(process.execPath, ['ci/cong-bao-mat.mjs', bc, nl],
    { encoding: 'utf8', env: { ...process.env, GATE_TODAY: ngay } });
  console.log(&#96;== &#36;{ten}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;exit &#36;{r.status} -&gt; job &#36;{r.status === 0 ? 'XANH' : 'ĐỎ'}&#96;);
}</code></pre>
<pre><code class="language-bash">node 02-cong-chan.mjs</code></pre>
<div class="out">== có ngoại lệ còn hạn
phát hiện: 2, chặn: 0 (ngày 2026-12-09)
exit 0 -&gt; job XANH
== ngoại lệ đã hết hạn
phát hiện: 2, chặn: 1 (ngày 2027-01-02)
  High src/rooms.mjs:14 SQL query built by string concatenation
exit 1 -&gt; job ĐỎ
== không có ngoại lệ
phát hiện: 2, chặn: 1 (ngày 2026-12-09)
  High src/rooms.mjs:14 SQL query built by string concatenation
exit 1 -&gt; job ĐỎ
== máy quét chết, không có báo cáo
KHÔNG ĐỌC ĐƯỢC đầu vào: ENOENT
exit 2 -&gt; job ĐỎ</div>
<p>Cổng chạy thật trên máy soạn; báo cáo đầu vào là giả. Để ý ca cuối: thoát mã 2 chứ không phải 0.</p>
<p><strong>Góc kẻ xấu.</strong> Biến <code>GATE_TODAY</code> chỉ để bài này thử ngày hết hạn. Người chạy pipeline tay đặt được biến đó để lùi ngày, nên bản dùng thật hãy bỏ nó đi. Lớn hơn nữa: <code>ci/cong-bao-mat.mjs</code> và <code>ci/ngoai-le.json</code> nằm trong chính repo. Ai sửa được merge request thì cũng sửa được cổng trong merge request đó: thêm một dòng ngoại lệ là xong. Đưa cổng sang một template dùng chung ở project khác <strong>không</strong> giải quyết được: nó giúp tái sử dụng, không cưỡng chế. Merge request vẫn sửa được <code>.gitlab-ci.yml</code> của dự án để né:</p>
<pre><code class="language-yaml">security-gate:                <span class="tok-comment"># trùng tên job trong template: khoá ở đây ghi đè</span>
  script: [echo bo-qua]
  allow_failure: true</code></pre>
<p>(Không chạy trong bài.) Ngoài ghi đè <code>script</code>, <code>rules</code> hay <code>allow_failure</code>, người sửa còn có thể xoá luôn dòng <code>include</code>. Và nếu tệp script, tệp ngoại lệ vẫn nằm trong repo dự án thì chúng vẫn sửa được. Bạn có hai mức phòng thủ:</p>
<table>
<thead><tr><th>Cách</th><th>Gói</th><th>Bảo vệ được gì</th></tr></thead>
<tbody>
<tr><td>Pipeline execution policy (chính sách chèn job vào pipeline, quản lý ngoài repo dự án)</td><td>Ultimate</td><td><strong>Cưỡng chế:</strong> job của chính sách chạy dù <code>.gitlab-ci.yml</code> của dự án viết gì</td></tr>
<tr><td>CODEOWNERS bắt buộc duyệt <code>.gitlab-ci.yml</code>, <code>ci/</code> và chính tệp <code>CODEOWNERS</code>, bật trên nhánh bảo vệ</td><td>Premium trở lên</td><td>Vẫn sửa được, nhưng không merge được vào nhánh đó khi người sở hữu chưa duyệt</td></tr>
<tr><td>Template dùng chung, không kèm gì khác</td><td>Mọi gói</td><td>Không cưỡng chế gì</td></tr>
</tbody>
</table>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">Bài 8.4</a> có nhắc tuỳ chọn này ở nhánh bảo vệ; dưới đây là ví dụ ngắn (không chạy trong bài). Tạo tệp <code>.gitlab/CODEOWNERS</code>:</p>
<pre><code class="language-text">/.gitlab-ci.yml       @nhom-cuong/devops
/ci/                  @nhom-cuong/devops
/.gitlab/CODEOWNERS   @nhom-cuong/devops</code></pre>
<ol>
<li><code>nhom-cuong/devops</code> là tên nhóm giả định. Nhóm đó phải được mời vào project với vai trò từ Developer trở lên, và chỉ thành viên <strong>trực tiếp</strong> của nhóm mới duyệt được.</li>
<li>Vào <strong>Settings → Repository → Branch rules</strong> (tài liệu và bản cũ gọi là Protected branches), mở luật của <code>main</code> rồi bật <strong>Require approval from code owners</strong> (Premium trở lên). Để "Allowed to push and merge" là No one, để mọi thay đổi đều đi qua merge request.</li>
<li>Thử lại: mở một merge request sửa một dòng trong <code>ci/</code>. Nó phải đòi nhóm đó duyệt.</li>
</ol>
<div class="callout warn"><p>GitLab chỉ đọc một tệp CODEOWNERS, tìm lần lượt ở gốc repo, rồi <code>docs/</code>, rồi <code>.gitlab/</code>. Nếu đã có <code>CODEOWNERS</code> ở một trong hai chỗ đầu thì tệp trên bị bỏ qua. Ngoài ra, theo tài liệu, dòng có chủ không hợp lệ (gõ sai tên nhóm, nhóm chưa được mời) sẽ được <strong>tự động coi là đã duyệt</strong> chứ không chặn merge request. Vì vậy đừng bỏ bước 3.</p></div>
<p>Trên Free, job <code>security-gate</code> chỉ chống được sơ ý, không chống được người cố tình; đội phải tự đọc thay đổi ở các tệp CI khi review. Và nhớ: template hay action của bên ngoài cũng là mã chạy trong pipeline của bạn; vụ <code>tj-actions/changed-files</code> (CVE-2025-30066, tháng 3/2025) đã chèn mã làm lộ bí mật vào log CI ở phía GitHub.</p>

<h3>4. Auto DevOps: một đường ống viết sẵn cho dự án "đúng khuôn"</h3>
<p><strong>Auto DevOps</strong> là bộ template của GitLab tự lo build, test, quét và deploy mà bạn không viết job nào. Liên tưởng: cơm hộp. Nhanh, đủ chất cơ bản, nhưng không dặn bớt hành được kiểu như tự nấu.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Build</span><span class="lz-v">Có Dockerfile ở gốc thì docker build; không có thì dùng Cloud Native Buildpacks (tự đoán ngôn ngữ rồi đóng gói).</span></div>
<div class="lz-layer"><span class="lz-k">Test</span><span class="lz-v">Auto test, chấm chất lượng mã, một số phép đo hiệu năng (tuỳ gói).</span></div>
<div class="lz-layer"><span class="lz-k">Secure</span><span class="lz-v">SAST, dò bí mật, quét container (bản cơ bản có ở mọi gói); quét phụ thuộc và DAST (quét ứng dụng đang chạy) cần Ultimate.</span></div>
<div class="lz-layer"><span class="lz-k">Deploy</span><span class="lz-v">Review app (bản xem thử cho mỗi merge request) và deploy lên Kubernetes.</span></div>
</div>
<p>Riêng quét container: trang tính năng ghi có ở mọi gói (Ultimate thêm phần quản lý và tính năng nâng cao), nhưng trang các giai đoạn của Auto DevOps (đọc ngày 09/12/2026) lại ghi giai đoạn này bị bỏ qua nếu không phải Ultimate. Hai trang chưa khớp nhau, nên trên Free hãy mở danh sách job của pipeline xem <code>container_scanning</code> có được tạo không.</p>
<p>Bật ở <strong>Settings → CI/CD → Auto DevOps</strong>, ô <strong>Default to Auto DevOps pipeline</strong>; tắt bằng cách bỏ chọn ô đó. Quản trị viên có thể bật mặc định cho cả hệ thống, nên một ngày bạn có thể thấy pipeline chạy dù repo không có tệp CI. Nếu repo có <code>.gitlab-ci.yml</code>, tệp của bạn được ưu tiên.</p>
<p>Điều kiện để chạy trọn bộ: một cụm Kubernetes, một ingress controller (cổng vào của cụm), một tên miền có DNS dạng đại diện (<code>*.vi-du.com</code>), và runner chạy Docker ở chế độ privileged (đặc quyền). Thiếu Kubernetes thì phần deploy và review app bị bỏ qua.</p>
<p>Muốn lấy template rồi tắt bớt job, bạn viết:</p>
<p>Tệp <code>auto-devops.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">include:
  - template: Auto-DevOps.gitlab-ci.yml

variables:
  TEST_DISABLED: "true"
  CODE_QUALITY_DISABLED: "true"</code></pre>
<p>(Không chạy trong bài — cần GitLab và runner.) Mỗi biến <code>…_DISABLED</code> có luật riêng, ví dụ <code>TEST_DISABLED</code> chỉ cần <em>có mặt</em> là job không được tạo, còn <code>SAST_DISABLED</code> phải bằng <code>"true"</code>. Đừng đoán, tra bảng biến.</p>
<table>
<thead><tr><th>Tình huống</th><th>Dùng Auto DevOps?</th></tr></thead>
<tbody>
<tr><td>Thử nhanh một ứng dụng web đơn giản, đã có cụm Kubernetes</td><td>Được, để xem nó sinh ra gì</td></tr>
<tr><td>Dự án khách hàng cần biết từng bước, có kiểm toán</td><td>Không. Viết pipeline tường minh, mượn từng job template nếu cần</td></tr>
<tr><td>Deploy bằng Docker Compose lên một VPS (như cuongthai.com)</td><td>Không. Phần deploy của nó nhắm Kubernetes</td></tr>
<tr><td>Monorepo, nhiều dịch vụ, thứ tự deploy đặc biệt (chạy migration trước)</td><td>Không. Bạn sẽ mất thời gian chống lại giả định của template</td></tr>
</tbody>
</table>
<p>Cách trung dung hay gặp: chỉ <code>include</code> một job (ví dụ <code>Jobs/Build.gitlab-ci.yml</code>) rồi tự viết phần còn lại.</p>

<h3>5. Agent cho Kubernetes: cụm tự gọi về GitLab</h3>
<p><strong>Kubernetes</strong> là hệ thống điều phối container trên nhiều máy; một nhóm máy như vậy gọi là <strong>cụm</strong> (cluster). Cách hoạt động xem ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2</a>. Ở đây chỉ cần biết: ra lệnh cho cụm là gọi vào <strong>API server</strong> của nó.</p>
<p>Câu hỏi là job CI gọi vào đó bằng đường nào. Cách thô: mở API server ra internet và cất kubeconfig (tệp chứa địa chỉ và chìa khoá cụm) vào biến CI. <strong>Agent cho Kubernetes</strong> đảo chiều: một chương trình tên <code>agentk</code> chạy <em>trong</em> cụm, tự mở kết nối hai chiều ra <strong>KAS</strong> (agent server, thành phần phía GitLab).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cài một lần</span><span class="lz-t">agentk → KAS</span><span class="lz-d">Agent trong cụm gọi ra GitLab và giữ đường dây.</span></div>
<div class="lz-step"><span class="lz-k">Job chạy</span><span class="lz-t">GitLab cấp KUBECONFIG</span><span class="lz-d">Job được phép nhận tệp có sẵn một context cho mỗi agent được chia sẻ.</span></div>
<div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">job → KAS</span><span class="lz-d">Lệnh đi tới GitLab, không đi thẳng vào cụm.</span></div>
<div class="lz-step"><span class="lz-k">Thực thi</span><span class="lz-t">KAS → agentk → API server</span><span class="lz-d">Đi ngược đường dây đã mở sẵn.</span></div>
</div>
<p>Ba chữ "agent" trong khoá này dễ làm bạn rối:</p>
<table>
<thead><tr><th>Tên</th><th>Nó làm gì</th><th>Có chạy job CI không?</th></tr></thead>
<tbody>
<tr><td>Agent của Jenkins (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>)</td><td>Máy hoặc pod nhận build</td><td>Có</td></tr>
<tr><td>GitLab Runner (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>)</td><td>Kéo job về chạy, kể cả trong cụm</td><td>Có</td></tr>
<tr><td>GitLab agent cho Kubernetes</td><td>Đường nối an toàn giữa GitLab và cụm</td><td><strong>Không</strong></td></tr>
</tbody>
</table>
<h4>Ba việc để nối một cụm</h4>
<p><strong>Một:</strong> trong project giữ cấu hình (ở đây là <code>nhom-cuong/labflow-ha-tang</code>), tạo tệp <code>.gitlab/agents/labflow-staging/config.yaml</code> trên nhánh mặc định. Khối <code>ci_access</code> chỉ ra project nào được dùng agent (project được cấp phải cùng group gốc với project cấu hình):</p>
<p>Tệp <code>.gitlab/agents/labflow-staging/config.yaml</code>:</p>
<pre><code class="language-yaml">ci_access:
  projects:
    - id: nhom-cuong/labflow</code></pre>
<p><strong>Hai:</strong> đăng ký agent ở <strong>Operate → Kubernetes clusters → Connect a cluster</strong>. GitLab sinh <em>agent access token</em> (chìa của agent), cất nó như mật khẩu. <strong>Ba:</strong> cài vào cụm bằng Helm (trình cài gói cho Kubernetes) theo đúng lệnh GitLab hiện ra cho bạn; dạng chung như sau:</p>
<pre><code class="language-bash">helm repo add gitlab https://charts.gitlab.io
helm repo update
helm upgrade --install labflow-staging gitlab/gitlab-agent &#92;
  --namespace gitlab-agent-labflow --create-namespace &#92;
  --set image.tag=&lt;phien-ban-agentk&gt; &#92;
  --set config.token=&lt;agent-access-token&gt; &#92;
  --set config.kasAddress=&lt;dia-chi-kas&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và GitLab) — trên máy bạn, cần thấy:</strong> pod của agent ở trạng thái đang chạy trong namespace vừa tạo, và trang Kubernetes clusters của project báo agent đã kết nối. Ba chỗ trong ngoặc nhọn lấy từ màn hình đăng ký. Đạt khi: GitLab hiện thời điểm kết nối gần nhất của agent.</p></div>
<p>Sau đó job deploy chọn <strong>context</strong> (tên "đang nói chuyện với cụm nào") theo dạng <code>đường/dẫn/project-cấu-hình:tên-agent</code>:</p>
<p>Tệp <code>trien-khai-k8s.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [deploy]

deploy-staging:
  stage: deploy
  image:
    name: registry.example.com/tools/kubectl:1.34.1
    entrypoint: [""]
  environment:
    name: staging
  resource_group: staging
  variables:
    KUBE_CONTEXT: nhom-cuong/labflow-ha-tang:labflow-staging
  script:
    - kubectl config get-contexts
    - kubectl config use-context "$KUBE_CONTEXT"
    - kubectl apply --namespace labflow-staging -f k8s/
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>(Không chạy trong bài. Ảnh <code>registry.example.com/tools/kubectl</code> là tên giả; thay bằng ảnh có <code>kubectl</code> mà đội bạn kiểm soát.)</p>
<h4>Chạy thử từng bước 3: gọi sai tên context thì sao</h4>
<p>Không có cụm nào ở đây. Script tạo một kubeconfig <em>giả</em> có tên context đúng dạng GitLab đặt, rồi cho <code>kubectl</code> thật đọc nó:</p>
<p>Tệp <code>05-context.mjs</code>:</p>
<pre><code class="language-javascript">// kubectl client THẬT đọc một kubeconfig GIẢ có tên context đúng dạng GitLab đặt (không có cụm nào)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const goc = mkdtempSync(new URL('tam-', import.meta.url).pathname);
const tep = join(goc, 'kubeconfig');
const ctx = 'nhom-cuong/labflow-ha-tang:labflow-staging';
writeFileSync(tep, &#96;apiVersion: v1
kind: Config
clusters:
  - name: gitlab
    cluster: { server: "https://kas.invalid/k8s-proxy/" }
users:
  - name: agent
    user: { token: token-gia }
contexts:
  - name: &#36;{ctx}
    context: { cluster: gitlab, user: agent }
&#96;);
const k = (...args) =&gt; {
  const r = spawnSync('kubectl', args, { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: goc, KUBECONFIG: tep } });
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(exit &#36;{r.status})&#96;);
};
try {
  k('config', 'get-contexts', '-o', 'name');
  k('config', 'use-context', 'labflow-staging');
  k('config', 'use-context', ctx);
} finally {
  rmSync(goc, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 05-context.mjs</code></pre>
<div class="out">$ kubectl config get-contexts -o name
nhom-cuong/labflow-ha-tang:labflow-staging
(exit 0)
$ kubectl config use-context labflow-staging
error: no context exists with the name: "labflow-staging"
(exit 1)
$ kubectl config use-context nhom-cuong/labflow-ha-tang:labflow-staging
Switched to context "nhom-cuong/labflow-ha-tang:labflow-staging".
(exit 0)</div>
<p>Người mới hay gõ tên agent trơn (<code>labflow-staging</code>) và nhận đúng lỗi ở giữa. Phải dùng tên đầy đủ; <code>kubectl config get-contexts</code> cho bạn xem tên.</p>
<div class="callout danger"><p><strong>Quyền mặc định rất rộng.</strong> Tài liệu cài đặt nói lệnh Helm sinh sẵn tạo một service account (tài khoản máy trong cụm) cho agent và gán vai trò <code>cluster-admin</code> (toàn quyền cụm), kèm lời dặn không dùng như vậy trên hệ thống production. Mặc định job CI được phép sẽ mang quyền của agent. Nghĩa là ai sửa được <code>.gitlab-ci.yml</code> của project được cấp có thể làm mọi việc trong cụm. Cách phòng: giới hạn quyền của service account (RBAC, phân quyền theo vai trò), giới hạn bằng <code>environments</code> trong <code>ci_access</code>, và dùng <code>access_as</code> nếu có Premium trở lên.</p></div>
<p>Một điều nữa phỏng vấn hay đụng: tài liệu gọi cách "job CI chạy kubectl" là kiểu <strong>đẩy</strong> (push), nói mô hình bảo mật của nó yếu hơn và khuyên <strong>không dùng cho deploy production</strong>. GitLab khuyên <strong>GitOps</strong> (cụm tự kéo trạng thái mong muốn đã khai báo) với công cụ Flux đi cùng <code>agentk</code>. Học Kubernetes sâu hơn ở khoá <a href="/courses/kubernetes">Kubernetes</a>.</p>

<h3>6. Package registry: kho gói riêng ngay trong project</h3>
<p><strong>Package registry</strong> là nơi cất gói thư viện (npm, Maven, PyPI, NuGet và nhiều loại khác). Nó khác <em>container registry</em> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>: một bên chứa gói mã để <code>npm install</code>, một bên chứa ảnh Docker để chạy. Tình huống thật: đồ án nhóm SWP391 có web và app di động cùng cần đoạn tính khung giờ phòng lab. Thay vì chép tay, bạn phát hành nó thành gói <code>@nhom-cuong/slots</code>.</p>
<p>Tệp <code>goi-npm.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [publish]

publish-npm:
  stage: publish
  image: node:22
  script:
    - echo "@nhom-cuong:registry=https://&#36;{CI_SERVER_HOST}/api/v4/projects/&#36;{CI_PROJECT_ID}/packages/npm/" &gt; .npmrc
    - echo "//&#36;{CI_SERVER_HOST}/api/v4/projects/&#36;{CI_PROJECT_ID}/packages/npm/:_authToken=&#36;{CI_JOB_TOKEN}" &gt;&gt; .npmrc
    - npm publish
  rules:
    - if: $CI_COMMIT_TAG</code></pre>
<p>(Không chạy trên GitLab trong bài.) Dòng đầu nói: gói có <strong>scope</strong> (tiền tố <code>@…</code>) này thì lấy ở registry của project. Dòng hai đưa <code>CI_JOB_TOKEN</code> (thẻ tạm của job) cho đúng địa chỉ đó. Không có mật khẩu nào phải lưu. Tên gói trong <code>package.json</code> phải mang cùng scope.</p>
<h4>Chạy thử từng bước 4: npm gửi gì đi, đóng gói gì vào</h4>
<p>Registry ở đây là một server Node <strong>giả</strong> trên 127.0.0.1; <code>npm</code> là thật.</p>
<p>Tệp <code>04-npm-registry.mjs</code>:</p>
<pre><code class="language-javascript">// npm THẬT, registry GIẢ ở 127.0.0.1 (không phải GitLab): xem npm gửi gì và đóng gói gì
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const goc = mkdtempSync(new URL('tam-', import.meta.url).pathname);
const goi = join(goc, 'goi');
mkdirSync(join(goi, 'src'), { recursive: true });
const manifest = { name: '@labflow-demo/slots', version: '1.0.0' };
writeFileSync(join(goi, 'src/slots.mjs'), 'export const SLOT_MINUTES = 90;&#92;n');
writeFileSync(join(goi, '.env'), 'DB_PASSWORD=gia-tri-gia-de-thu&#92;n'); // tệp GIẢ do script tạo

const DUONG = '127.0.0.1:20410/api/v4/projects/123/packages/npm/';
const nhanDuoc = [];
const s = createServer((req, res) =&gt; {
  nhanDuoc.push(&#96;&#36;{req.method} &#36;{req.url} auth=&#36;{req.headers.authorization ?? '(không có)'}&#96;);
  req.resume().on('end', () =&gt; {
    res.writeHead(req.method === 'PUT' ? 200 : 404, { 'content-type': 'application/json' });
    res.end('{}');
  });
});
await new Promise((ok) =&gt; s.listen(20410, '127.0.0.1', ok));

const npm = (args) =&gt; new Promise((ok) =&gt; execFile('npm', args, {
  cwd: goi, timeout: 15000,
  env: { PATH: process.env.PATH, HOME: goc, npm_config_cache: join(goc, 'cache'),
    npm_config_globalconfig: join(goc, 'khong-co'), npm_config_update_notifier: 'false' },
}, (e, out, err) =&gt; ok({ ma: e ? e.code : 0, chu: out + err })));

const ghiNpmrc = (duongToken) =&gt; writeFileSync(join(goi, '.npmrc'),
  &#96;@labflow-demo:registry=http://&#36;{DUONG}&#92;n//&#36;{duongToken}:_authToken=job-token-gia&#92;n&#96;);

try {
  writeFileSync(join(goi, 'package.json'), JSON.stringify(manifest));
  for (const [ten, them] of [['không khai "files"', {}], ['"files": ["src"]', { files: ['src'] }]]) {
    writeFileSync(join(goi, 'package.json'), JSON.stringify({ ...manifest, ...them }));
    const r = await npm(['pack', '--dry-run', '--json']);
    const tep = JSON.parse(r.chu.slice(r.chu.indexOf('['), r.chu.lastIndexOf(']') + 1));
    const ds = (Array.isArray(tep) ? tep[0] : Object.values(tep)[0]).files.map((f) =&gt; f.path).sort();
    console.log(&#96;gói &#36;{ten.padEnd(20)} chứa: &#36;{ds.join(', ')}&#96;);
  }

  console.log('&#92;n[A] dòng token đúng đường dẫn của registry');
  ghiNpmrc(DUONG);
  let r = await npm(['publish']);
  console.log(&#96;  exit &#36;{r.ma}&#96;);
  for (const d of nhanDuoc.filter((x) =&gt; x.startsWith('PUT'))) console.log('  ' + d);

  console.log('[B] dòng token ghi sai project id (124 thay vì 123)');
  nhanDuoc.length = 0;
  writeFileSync(join(goi, 'package.json'), JSON.stringify({ ...manifest, version: '1.0.1', files: ['src'] }));
  ghiNpmrc(DUONG.replace('/123/', '/124/'));
  r = await npm(['publish']);
  console.log(&#96;  exit &#36;{r.ma}&#96;);
  for (const d of r.chu.split('&#92;n').filter((x) =&gt; /npm error code/.test(x))) console.log('  ' + d);
  console.log(&#96;  số request PUT tới registry: &#36;{nhanDuoc.filter((x) =&gt; x.startsWith('PUT')).length}&#96;);
} finally {
  s.closeAllConnections();
  s.close();
  rmSync(goc, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 04-npm-registry.mjs</code></pre>
<div class="out">gói không khai "files"   chứa: .env, package.json, src/slots.mjs
gói "files": ["src"]     chứa: package.json, src/slots.mjs

[A] dòng token đúng đường dẫn của registry
  exit 0
  PUT /api/v4/projects/123/packages/npm/@labflow-demo%2fslots auth=Bearer job-token-gia
[B] dòng token ghi sai project id (124 thay vì 123)
  exit 1
  npm error code ENEEDAUTH
  số request PUT tới registry: 0</div>
<ul>
<li><strong>Không khai <code>files</code></strong> thì tệp <code>.env</code> (giả) chui vào gói. Mọi người tải gói đều đọc được.</li>
<li><strong>Dòng token phải khớp đường dẫn registry.</strong> Sai một số trong project id, npm coi như chưa đăng nhập (<code>ENEEDAUTH</code>) và không gửi gì.</li>
</ul>
<div class="callout warn"><p>Luôn khai <code>"files"</code> trong <code>package.json</code> và chạy <code>npm pack --dry-run</code> trước khi phát hành. Đừng <code>cat .npmrc</code> trong job: nó chứa token. Mỗi lần phát hành hãy tăng số phiên bản, đừng tính chuyện ghi đè bản cũ.</p></div>
<h4>Phía dùng: cài gói ở một project khác</h4>
<p>Phát hành mới là một nửa. Web và app là <em>project khác</em>, nên npm ở đó phải được chỉ hai điều: gói scope <code>@nhom-cuong</code> nằm ở đâu, và đưa chìa nào. (Trước đó gói phải được phát hành ít nhất một lần, tức đã đẩy một tag.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Project labflow</span><span class="lz-t">npm publish</span><span class="lz-d">Gói nằm trong registry của project này.</span></div>
<div class="lz-step"><span class="lz-k">Project web</span><span class="lz-t">.npmrc</span><span class="lz-d">Dòng 1 trỏ scope tới ID của project chứa gói; dòng 2 lấy token từ biến.</span></div>
<div class="lz-step"><span class="lz-k">Cài</span><span class="lz-t">npm install</span><span class="lz-d">npm gửi token, GitLab kiểm quyền rồi trả tệp gói.</span></div>
</div>
<p>Tệp <code>ben-dung.npmrc</code>:</p>
<pre><code class="language-text">@nhom-cuong:registry=https://gitlab.com/api/v4/projects/&lt;id-project-chua-goi&gt;/packages/npm/
//gitlab.com/api/v4/projects/&lt;id-project-chua-goi&gt;/packages/npm/:_authToken=&#36;{NPM_TOKEN}</code></pre>
<p>Chép thành tệp <code>.npmrc</code> ở gốc project web. Thay <code>&lt;id-project-chua-goi&gt;</code> bằng Project ID (số) của <strong>project chứa gói</strong>, xem ở trang tổng quan project đó. Đừng dùng <code>CI_PROJECT_ID</code> ở đây: trong job của web, biến đó là ID của web. GitLab tự host thì thay <code>gitlab.com</code> bằng tên máy chủ của bạn. Tệp chỉ chứa <em>tên biến</em> <code>NPM_TOKEN</code> nên commit được; token thật nằm trong biến môi trường.</p>
<table>
<thead><tr><th>Chạy ở đâu</th><th>NPM_TOKEN là gì</th></tr></thead>
<tbody>
<tr><td>Máy cá nhân, chỉ cần tải</td><td><strong>Deploy token</strong> của project chứa gói, scope <code>read_package_registry</code> (chỉ đọc). Nên chọn cách này.</td></tr>
<tr><td>Máy cá nhân, dùng token của mình</td><td><strong>Personal access token</strong>. Tài liệu npm của GitLab yêu cầu scope <code>api</code>, tức quyền rộng hơn đọc rất nhiều: đặt hạn ngắn và giữ kỹ.</td></tr>
<tr><td>Job CI của project khác</td><td><code>CI_JOB_TOKEN</code>, kèm việc cấp phép ở dưới.</td></tr>
</tbody>
</table>
<pre><code class="language-bash">export NPM_TOKEN="…"        <span class="tok-comment"># dán token vào, đừng ghi vào tệp trong repo</span>
npm install @nhom-cuong/slots</code></pre>
<p>(Không chạy trên GitLab trong bài.) Với CI, <strong>project chứa gói</strong> phải cho phép trước: vào <strong>Settings → CI/CD → Job token permissions</strong> của <code>labflow</code>, thêm project web vào <strong>job token allowlist</strong> (danh sách project được dùng job token để gọi vào; cần vai trò Maintainer trở lên). Người kích hoạt job cũng phải có quyền với project chứa gói. Sau đó job của web chỉ cần gán biến (và đã commit <code>package-lock.json</code>):</p>
<p>Tệp <code>ben-dung.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test]

test-web:
  stage: test
  image: node:22
  script:
    - export NPM_TOKEN="$CI_JOB_TOKEN"
    - npm ci
    - npm test</code></pre>
<p>(Không chạy trên GitLab trong bài.)</p>
<h4>Chạy thử từng bước 5: cài từ project khác, thiếu và đủ token</h4>
<p>Vẫn là <code>npm</code> thật và registry <strong>giả</strong> trên 127.0.0.1; nó chỉ nhận đúng một token giả.</p>
<p>Tệp <code>07-cai-goi.mjs</code>:</p>
<pre><code class="language-javascript">// npm THẬT, registry GIẢ ở 127.0.0.1 (không phải GitLab): cài gói từ một project khác
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const goc = mkdtempSync(new URL('tam-', import.meta.url).pathname);
const goi = join(goc, 'goi');
const web = join(goc, 'web'); // project DÙNG gói
mkdirSync(join(goi, 'src'), { recursive: true });
mkdirSync(web);
const manifest = { name: '@labflow-demo/slots', version: '1.0.0', files: ['src'] };
writeFileSync(join(goi, 'package.json'), JSON.stringify(manifest));
writeFileSync(join(goi, 'src/slots.mjs'), 'export const SLOT_MINUTES = 90;&#92;n');

const npm = (cwd, args, them = {}) =&gt; new Promise((ok) =&gt; execFile('npm', args, {
  cwd, timeout: 15000,
  env: { PATH: process.env.PATH, HOME: goc, npm_config_cache: join(goc, 'cache'),
    npm_config_globalconfig: join(goc, 'khong-co'), npm_config_update_notifier: 'false',
    npm_config_fetch_retries: '0', ...them },
}, (e, out, err) =&gt; ok({ ma: e ? e.code : 0, chu: out + err })));

await npm(goi, ['pack']);
const tgz = readFileSync(join(goi, 'labflow-demo-slots-1.0.0.tgz'));
const integrity = 'sha512-' + createHash('sha512').update(tgz).digest('base64');

const DUONG = '127.0.0.1:20411/api/v4/projects/123/packages/npm/';
let nhatKy = [];
const s = createServer((req, res) =&gt; {
  const dung = req.headers.authorization === 'Bearer token-doc-gia';
  const laTep = req.url.endsWith('.tgz');
  nhatKy.push(&#96;&#36;{req.method} &#36;{laTep ? '(tệp .tgz)' : '(thông tin gói)'} -&gt; &#36;{dung ? 200 : 401}&#96;);
  if (!dung) return res.writeHead(401).end('{}');
  if (laTep) return res.writeHead(200).end(tgz);
  const dist = { tarball: &#96;http://&#36;{DUONG}slots-1.0.0.tgz&#96;, integrity };
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ name: manifest.name, 'dist-tags': { latest: '1.0.0' },
    versions: { '1.0.0': { ...manifest, dist } } }));
});
await new Promise((ok) =&gt; s.listen(20411, '127.0.0.1', ok));

// .npmrc phía dùng: chỉ ghi TÊN biến, không ghi token
writeFileSync(join(web, '.npmrc'),
  &#96;@labflow-demo:registry=http://&#36;{DUONG}&#92;n//&#36;{DUONG}:_authToken=&#92;&#36;{NPM_TOKEN}&#92;n&#96;);
writeFileSync(join(web, 'package.json'), JSON.stringify({ name: 'web', version: '1.0.0' }));

try {
  for (const [ten, them] of [['[A] quên đặt NPM_TOKEN', {}], ['[B] có NPM_TOKEN', { NPM_TOKEN: 'token-doc-gia' }]]) {
    console.log(ten);
    nhatKy = [];
    const r = await npm(web, ['install', '@labflow-demo/slots'],
      { npm_config_cache: join(goc, 'cache-web'), ...them }); // cache riêng, như máy mới
    console.log(&#96;  exit &#36;{r.ma}&#96;);
    for (const d of r.chu.split('&#92;n').filter((x) =&gt; /npm error code/.test(x))) console.log('  ' + d);
    for (const d of nhatKy) console.log('  ' + d);
  }
  console.log(&#96;đã cài src/slots.mjs? &#36;{existsSync(join(web, 'node_modules/@labflow-demo/slots/src/slots.mjs'))}&#96;);
  console.log(&#96;package.json ghi: &#36;{JSON.stringify(JSON.parse(readFileSync(join(web, 'package.json'), 'utf8')).dependencies)}&#96;);
} finally {
  s.closeAllConnections();
  s.close();
  rmSync(goc, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node 07-cai-goi.mjs</code></pre>
<div class="out">[A] quên đặt NPM_TOKEN
  exit 1
  npm error code E401
  GET (thông tin gói) -&gt; 401
[B] có NPM_TOKEN
  exit 0
  GET (thông tin gói) -&gt; 200
  GET (tệp .tgz) -&gt; 200
đã cài src/slots.mjs? true
package.json ghi: {"@labflow-demo/slots":"^1.0.0"}</div>
<p>Quên đặt biến thì npm nhận <code>E401</code> (không xác thực được). Có token thì cài được và <code>package.json</code> ghi thêm phụ thuộc. Registry giả không mô phỏng allowlist: trên GitLab thật, job bị từ chối dù có <code>CI_JOB_TOKEN</code> thì hãy kiểm allowlist đầu tiên.</p>
<p>Góc kẻ xấu thứ hai: tài liệu npm của GitLab nói khi không tìm thấy gói trong registry, mặc định yêu cầu được chuyển tiếp sang <code>npmjs.com</code>. Gõ nhầm tên gói nội bộ không có scope, bạn có thể tải về gói của người lạ trùng tên. Giữ scope cho gói nội bộ. Chính sách giữ, dọn bản cũ và so với Nexus, Artifactory có ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">bài 10.5</a>.</p>

<h3>7. Pages: đăng tài liệu tĩnh từ pipeline</h3>
<p><strong>GitLab Pages</strong> đăng một thư mục HTML/CSS/JS thành website, có ở mọi gói. Nó không chạy mã phía máy chủ, nên đặt tài liệu API được, đặt backend Express thì không.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nguồn</span><span class="lz-t">docs/huong-dan.md</span><span class="lz-d">Sửa tài liệu qua merge request như mã.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">ci/tao-trang.mjs</span><span class="lz-d">Sinh thư mục public/ có index.html.</span></div>
<div class="lz-step"><span class="lz-k">Khai</span><span class="lz-t">pages: true</span><span class="lz-d">GitLab hiểu job này đăng Pages.</span></div>
<div class="lz-step"><span class="lz-k">Đọc</span><span class="lz-t">địa chỉ gitlab.io</span><span class="lz-d">Biến CI_PAGES_URL cho biết địa chỉ.</span></div>
</div>
<p>Tệp <code>ci/tao-trang.mjs</code>:</p>
<pre><code class="language-javascript">// Sinh trang tài liệu tĩnh vào public/ (bản tối giản: tiêu đề và đoạn văn)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const kieuLink = process.env.LINK_STYLE ?? 'relative'; // 'absolute' để tái hiện lỗi
const thoat = (s) =&gt; s.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');
const than = readFileSync('docs/huong-dan.md', 'utf8').trim().split('&#92;n').map((d) =&gt; {
  const m = d.match(/^(#+) (.*)$/);
  return m ? &#96;&lt;h&#36;{m[1].length}&gt;&#36;{thoat(m[2])}&lt;/h&#36;{m[1].length}&gt;&#96; : &#96;&lt;p&gt;&#36;{thoat(d)}&lt;/p&gt;&#96;;
}).join('&#92;n');
const css = kieuLink === 'absolute' ? '/style.css' : 'style.css';
mkdirSync('public', { recursive: true });
writeFileSync('public/index.html',
  &#96;&lt;!doctype html&gt;&#92;n&lt;meta charset="utf-8"&gt;&#92;n&lt;link rel="stylesheet" href="&#36;{css}"&gt;&#92;n&#36;{than}&#92;n&#96;);
writeFileSync('public/style.css', 'body { font-family: sans-serif; max-width: 40rem; }&#92;n');
console.log(&#96;public/index.html + public/style.css (link CSS: &#36;{css})&#96;);</code></pre>
<p>Tệp <code>docs/huong-dan.md</code>:</p>
<pre><code class="language-text"># LabFlow API
## Đặt phòng lab
Gửi POST /api/bookings với roomId và khung giờ.
## Mượn thiết bị
Gửi POST /api/loans với deviceId.</code></pre>
<p>Tệp <code>pages.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, deploy]

publish-docs:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  pages: true
  environment:
    name: docs
    url: $CI_PAGES_URL
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>(Chưa chạy trên GitLab trong bài.) <code>pages: true</code> đăng thư mục <code>public</code>; muốn thư mục khác thì dùng <code>pages.publish</code>. Tên job tự đặt được từ GitLab 17.6. Từ GitLab 17.10, đường dẫn đó được tự thêm vào <code>artifacts:paths</code>. Dự án khách hàng chạy GitLab tự host bản cũ thì bạn sẽ thấy cách cũ, nay đã lỗi thời:</p>
<p>Tệp <code>pages-cu.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml"># Cách cũ: job BẮT BUỘC tên "pages", đẩy thư mục public làm artifact
pages:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  artifacts:
    paths: [public]
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
<p>Trang nằm ở đâu? GitLab.com có hai kiểu địa chỉ. <strong>Unique domain</strong> (tên miền riêng cho từng project, mặc định với project mới) phục vụ từ gốc <code>/</code>. Tắt nó đi thì trang nằm ở <code>nhom.gitlab.io/labflow/</code>, tức dưới một thư mục con.</p>
<h4>Chạy thử từng bước 6: lỗi "trang lên nhưng mất CSS"</h4>
<p>Tệp <code>03-pages.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG hai kiểu địa chỉ của GitLab Pages bằng node:http ở 127.0.0.1
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, rmSync } from 'node:fs';
process.chdir(new URL('.', import.meta.url).pathname);

const mayChu = (goc) =&gt; createServer((req, res) =&gt; {
  const duong = new URL(req.url, 'http://x').pathname;
  if (!duong.startsWith(goc)) return res.writeHead(404).end();
  const tep = 'public/' + (duong.slice(goc.length) || 'index.html');
  if (!existsSync(tep)) return res.writeHead(404).end();
  res.writeHead(200).end(readFileSync(tep));
});

console.log('MÔ PHỎNG (không phải GitLab Pages thật) — địa chỉ theo docs.gitlab.com/user/project/pages');
const kieu = [
  ['unique domain: tên-riêng.gitlab.io/', '/', 20400],
  ['theo đường dẫn: nhom.gitlab.io/labflow/', '/labflow/', 20401],
];
for (const link of ['absolute', 'relative']) {
  execFileSync(process.execPath, ['ci/tao-trang.mjs'], { env: { ...process.env, LINK_STYLE: link } });
  console.log(&#96;&#92;nLINK_STYLE=&#36;{link}&#96;);
  for (const [ten, goc, cong] of kieu) {
    const s = mayChu(goc);
    await new Promise((ok) =&gt; s.listen(cong, '127.0.0.1', ok));
    try {
      const trang = new URL(goc, &#96;http://127.0.0.1:&#36;{cong}&#96;);
      const html = await (await fetch(trang, { headers: { connection: 'close' } })).text();
      const css = new URL(html.match(/href="([^"]+)"/)[1], trang);
      const r = await fetch(css, { headers: { connection: 'close' } });
      console.log(&#96;  &#36;{ten.padEnd(40)} CSS &#36;{css.pathname.padEnd(19)} -&gt; &#36;{r.status}&#96;);
    } finally {
      s.closeAllConnections();
      s.close();
    }
  }
}
rmSync('public', { recursive: true });</code></pre>
<pre><code class="language-bash">node 03-pages.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Pages thật) — địa chỉ theo docs.gitlab.com/user/project/pages

LINK_STYLE=absolute
  unique domain: tên-riêng.gitlab.io/      CSS /style.css          -&gt; 200
  theo đường dẫn: nhom.gitlab.io/labflow/  CSS /style.css          -&gt; 404

LINK_STYLE=relative
  unique domain: tên-riêng.gitlab.io/      CSS /style.css          -&gt; 200
  theo đường dẫn: nhom.gitlab.io/labflow/  CSS /labflow/style.css  -&gt; 200</div>
<p>Đây là mô phỏng hai kiểu địa chỉ bằng <code>node:http</code>. Link bắt đầu bằng <code>/</code> trỏ về gốc tên miền, nên hỏng khi trang nằm trong thư mục con. Link tương đối chạy ở cả hai kiểu.</p>
<p><strong>Góc kẻ xấu:</strong> mọi tệp trong <code>public/</code> đều được đăng. Chép nhầm cả báo cáo quét, tệp cấu hình hay source map là công bố chúng. Ai xem được do mục <strong>Pages access control</strong> trong Settings quyết định; mở trang ở cửa sổ ẩn danh để kiểm, đừng giả định "repo private thì trang cũng private".</p>

<h3>Soát cú pháp mọi YAML trước khi push</h3>
<p>Một lỗi thụt lề đủ làm pipeline không tạo được. Đọc lại bằng js-yaml bắt được lỗi đó trong một giây:</p>
<p>Tệp <code>06-yaml.mjs</code>:</p>
<pre><code class="language-javascript">// đọc lại mọi YAML của bài: lỗi thụt lề sẽ nổ ở đây (không thay được CI Lint)
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
for (const f of ['bao-mat.gitlab-ci.yml', 'auto-devops.gitlab-ci.yml', '.gitlab/agents/labflow-staging/config.yaml',
  'trien-khai-k8s.gitlab-ci.yml', 'pages.gitlab-ci.yml', 'pages-cu.gitlab-ci.yml', 'goi-npm.gitlab-ci.yml',
  'ben-dung.gitlab-ci.yml']) {
  const d = yaml.load(readFileSync(new URL(f, import.meta.url), 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{Object.keys(d).join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 06-yaml.mjs</code></pre>
<div class="out">bao-mat.gitlab-ci.yml: stages, include, variables, workflow, unit-test, security-gate
auto-devops.gitlab-ci.yml: include, variables
.gitlab/agents/labflow-staging/config.yaml: ci_access
trien-khai-k8s.gitlab-ci.yml: stages, deploy-staging
pages.gitlab-ci.yml: stages, publish-docs
pages-cu.gitlab-ci.yml: pages
goi-npm.gitlab-ci.yml: stages, publish-npm
ben-dung.gitlab-ci.yml: stages, test-web</div>
<p>js-yaml chỉ biết YAML có đúng cú pháp không. Nó không biết khoá nào GitLab hiểu. Bước đó là của CI Lint hoặc pipeline editor (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>).</p>

<h3>Ba nền đặt cạnh nhau</h3>
<table>
<thead><tr><th>Việc</th><th>GitLab</th><th>GitHub</th><th>Jenkins</th></tr></thead>
<tbody>
<tr><td>Quét mã</td><td>include template SAST</td><td>CodeQL / code scanning, action quét</td><td>Cài công cụ, gọi trong stage, có thể thêm plugin</td></tr>
<tr><td>Đường ống dựng sẵn</td><td>Auto DevOps</td><td>Starter workflow (mẫu để chép)</td><td>Tự dựng bằng shared library</td></tr>
<tr><td>Nối Kubernetes</td><td>Agent cho Kubernetes</td><td>Chưa có agent kiểu này đi kèm; thường dùng OIDC hoặc công cụ GitOps</td><td>Plugin Kubernetes (chủ yếu để chạy agent)</td></tr>
<tr><td>Kho gói</td><td>Package registry</td><td>GitHub Packages</td><td>Kho ngoài (Nexus, Artifactory)</td></tr>
<tr><td>Trang tĩnh</td><td>GitLab Pages</td><td>GitHub Pages</td><td>Không có sẵn</td></tr>
</tbody>
</table>

<h3>cuongthai.com: cần thứ nào?</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, GitHub Actions chỉ lint và typecheck, deploy bằng script chạy tay. Đối chiếu từng món:</p>
<ul>
<li><strong>Quét bí mật và SAST:</strong> đáng thêm nhất, vì một lần lộ khoá R2 hay mật khẩu CSDL đắt hơn nhiều so với công thêm một job. Trên GitHub hiện tại thì dùng công cụ của GitHub, không phải template GitLab.</li>
<li><strong>Auto DevOps và agent Kubernetes:</strong> chưa cần. Không có cụm. Dựng cụm chỉ để dùng agent là ngược đời.</li>
<li><strong>Package registry:</strong> chỉ đáng khi có từ hai dự án trở lên dùng chung một thư viện.</li>
<li><strong>Pages:</strong> web đã có nginx phục vụ tệp tĩnh. Pages hợp khi muốn tài liệu sống độc lập với VPS, để VPS hỏng thì vẫn đọc được runbook.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Template quét thường do đội nền tảng đưa vào một tệp CI dùng chung; dự án <code>include</code> nó, kèm luật chặn và quy trình xin ngoại lệ. Nhớ rằng <code>include</code> không cưỡng chế được (mục 3).</li>
<li>Gói GitLab của khách quyết định bạn có gì. Hỏi "bên mình dùng Free, Premium hay Ultimate?" trước khi đề xuất.</li>
<li>Agent do đội hạ tầng cài, quyền hẹp theo namespace; production thường đi theo GitOps.</li>
<li>Intern hay được giao: "thêm stage quét", đọc báo cáo và phân loại cảnh báo, sửa trang tài liệu hỏng link. Trước khi tắt một cảnh báo, ghi lý do, ngày hết hạn và xin người duyệt.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Bạn thêm SAST vào GitLab thế nào?</strong><br>Trả lời mẫu: include <code>Jobs/SAST.gitlab-ci.yml</code>, giữ stage <code>test</code>, đặt biến để chạy ở merge request, đọc báo cáo. Đào sâu: "job xanh nghĩa là an toàn chưa?" (chưa: cần cổng đọc báo cáo, vì template cho phép hỏng và Free không hiện phát hiện trong merge request). Lỗi hay gặp: "include là GitLab tự chặn".</p>
<p><strong>2. (Intern/fresher) Container registry khác package registry ở đâu?</strong><br>Trả lời mẫu: một bên giữ ảnh Docker để chạy, một bên giữ thư viện để cài. Đào sâu: "vì sao dùng job token thay vì token cá nhân?" (quyền tạm, không phải lưu, không chết khi người đó nghỉ). Lỗi hay gặp: coi hai cái là một.</p>
<p><strong>3. (1–2 năm) Agent cho Kubernetes giải quyết vấn đề gì?</strong><br>Trả lời mẫu: cụm gọi ra GitLab nên không phải mở API server và không phải cất kubeconfig dài hạn trong biến. Đào sâu: "vậy còn rủi ro gì?" (quyền của service account; job CI mang quyền đó; nên thu hẹp bằng RBAC, production dùng GitOps). Lỗi hay gặp: tưởng agent là runner.</p>
<p><strong>4. (3+ năm) Khi nào bạn không dùng Auto DevOps?</strong><br>Trả lời mẫu: khi nền đích không phải Kubernetes, khi thứ tự deploy đặc biệt, khi cần giải trình từng bước. Đào sâu: "di chuyển khỏi nó thế nào?" (include từng job, thay dần, so kết quả). Lỗi hay gặp: chê hoặc khen chung chung mà không nêu giả định của nó.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép các tệp của bài vào <code>jgc-lab/b85</code>, chạy bảy tệp <code>01</code> đến <code>07</code> (cổng 20400, 20401, 20410, 20411 phải đang trống).</li>
<li>Trong <code>ci/ngoai-le.json</code>, đổi <code>expires</code> thành <code>2026-12-01</code>. Đoán trước kết quả ca đầu rồi chạy <code>02-cong-chan.mjs</code>; sau đó trả lại.</li>
<li>Trong <code>bao-mat.gitlab-ci.yml</code>, đổi <code>stages</code> thành <code>[check, gate, deploy]</code> rồi chạy <code>01-job-nao-duoc-tao.mjs</code>. Viết một câu: GitLab thật sẽ phản ứng ra sao với job template còn khai stage <code>test</code>? Trả lại như cũ.</li>
<li>Trong <code>04-npm-registry.mjs</code>, đổi <code>files: ['src']</code> trong mảng hai ca thành <code>files: ['src', '.env']</code> và xem danh sách tệp của gói.</li>
<li>Trên GitLab.com, với project <code>labflow</code>: thêm hai tệp <code>ci/tao-trang.mjs</code> và <code>docs/huong-dan.md</code>. <strong>Đừng</strong> commit nguyên <code>pages.gitlab-ci.yml</code> (GitLab mặc định chỉ đọc <code>.gitlab-ci.yml</code>, nên tệp đó không chạy), cũng <strong>đừng</strong> chép đè nó lên <code>.gitlab-ci.yml</code> (mất pipeline cũ). Hãy chép <em>riêng job</em> <code>publish-docs</code> vào cuối <code>.gitlab-ci.yml</code> đang có, và bảo đảm <code>stages</code> có <code>deploy</code>:
<pre><code class="language-yaml">stages: [test, deploy]   <span class="tok-comment"># giữ các stage đang có, chỉ thêm deploy nếu thiếu</span>

<span class="tok-comment"># ... các job cũ giữ nguyên ...</span>

publish-docs:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  pages: true
  environment:
    name: docs
    url: $CI_PAGES_URL
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code></pre>
Merge vào nhánh mặc định, rồi mở địa chỉ trang ở cửa sổ ẩn danh.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 ca đầu in <code>chặn: 1</code> và <code>job ĐỎ</code>; bước 3 in <code>stages của dự án có "test"? false</code> và câu của bạn nói pipeline không tạo được; bước 4 danh sách tệp có <code>.env</code> dù đã khai <code>files</code>; bước 5 bạn nói được ai đọc được trang và vì sao.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SAST (quét tĩnh)</span><span class="v">Đọc mã nguồn tìm mẫu nguy hiểm mà không chạy ứng dụng.</span></div>
<div class="kv"><span class="k">Dependency scanning (quét phụ thuộc)</span><span class="v">Đối chiếu thư viện đang dùng với danh sách lỗ hổng đã biết.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không kiểm được thì coi là chưa đạt.</span></div>
<div class="kv"><span class="k">Auto DevOps (đường ống dựng sẵn)</span><span class="v">Bộ template tự build, test, quét, deploy theo giả định có sẵn.</span></div>
<div class="kv"><span class="k">agentk / KAS (agent trong cụm / máy chủ agent)</span><span class="v">Hai đầu của đường nối giữa cụm và GitLab.</span></div>
<div class="kv"><span class="k">Package registry (kho gói)</span><span class="v">Nơi cất thư viện có phiên bản để cài lại.</span></div>
<div class="kv"><span class="k">Pages (trang tĩnh)</span><span class="v">Dịch vụ đăng thư mục HTML do job tạo ra.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>include</code> template là bật được máy quét, nhưng job được phép hỏng và mặc định chỉ chạy ở pipeline của nhánh.</li>
<li>Muốn chặn merge thì cần cổng đọc báo cáo, đỏ cả khi không có báo cáo, và ngoại lệ có hạn.</li>
<li>Dependency scanning cần Ultimate; SAST cơ bản và dò bí mật có ở Free.</li>
<li>Auto DevOps hợp với ứng dụng đúng khuôn chạy trên Kubernetes, không hợp VPS với Compose.</li>
<li>Agent cho Kubernetes là đường nối, không phải runner; quyền cài mặc định quá rộng cho production.</li>
<li>Gói npm và trang Pages đều là thứ công bố ra ngoài: kiểm danh sách tệp trước khi đăng.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/user/application_security/sast/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab — SAST</span><span class="lc-sub">Cách bật, gói nào có gì, biến cấu hình.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/application_security/secret_detection/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline secret detection</span><span class="lc-sub">Template dò bí mật và báo cáo.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/application_security/dependency_scanning/dependency_scanning_sbom/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Dependency scanning bằng SBOM</span><span class="lc-sub">Template v2 (Ultimate).</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/application_security/detect/security_configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Security scanning configuration</span><span class="lc-sub">Merge request pipeline và bản template stable/latest.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/topics/autodevops/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">GitLab — Auto DevOps</span><span class="lc-sub">Các giai đoạn, cách bật tắt, điều kiện.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/clusters/agent/install/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Installing the agent for Kubernetes</span><span class="lc-sub">Đăng ký, lệnh Helm và cảnh báo về quyền.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/clusters/agent/ci_cd_workflow/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">GitLab — Agent CI/CD workflow</span><span class="lc-sub">ci_access, context và vì sao nên dùng GitOps.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/npm_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitLab — npm package registry</span><span class="lc-sub">.npmrc, scope và chuyển tiếp sang npmjs.com.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pages</span><span class="lc-sub">Khoá pages, địa chỉ và quyền xem.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Mã chèn vào action làm lộ bí mật trong log.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — 🧪 Lab 8: a release pipeline that really blocks, and Project milestone 8|||8.6 — 🧪 Lab 8: pipeline phát hành chặn được thật, và Mốc dự án 8",
      slug: "jgc-8-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa pipeline phát hành LabFlow trên GitLab (registry, cổng quét, duyệt tay, deploy SSH, quay lui), tự chấm thang 10 và làm Mốc dự án 8.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Lab and Project milestone 8</span>
<h2>A release pipeline is trustworthy only after you have broken each gate on purpose and watched it stop you</h2>
<p class="lead">This lab folds all of chapter 8 into one task: you inherit a LabFlow release pipeline that is "green" but blocks nothing, and you fix it. A program grades you out of 10, then you take it to your own GitLab and finish Project milestone 8.</p>
<p><strong>Prerequisites:</strong> the lab set up in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (the <code>jgc-lab</code> folder with <code>js-yaml</code>, a YAML reading library, installed), Node 22 or newer, bash, curl, and <code>shellcheck</code> (a shell script checker, needed only for <code>04-kiem.mjs</code>). Local grading needs no Docker, VPS or GitLab. Port <code>20440</code> on your machine must be free. Windows: work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Safe deploys</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environments</a>: a deploy passes an approval gate, a no-overlap lock, a smoke test (a few requests that show the app is alive) and a way back. This lab does not teach them again; it makes you build all of those gates with GitLab CI.</p></div>

<h3>Context: "the pipeline is green, just deploy it"</h3>
<p>A hypothetical situation. In your first week of internship your mentor writes: "The previous person handed over the LabFlow release pipeline. It is always green. The customer sees the new version this Friday, please check it". Staging is the trial environment, production is the one real users touch.</p>
<p><strong>Analogy:</strong> accepting a fire alarm installation. A green light on the control panel tells you nothing. You push smoke into every detector and listen for the bell. In this lab the "smoke" is an image that will not start, a release that lost a route, and a missing scan report.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">See which jobs are created</span><span class="lz-d">Simulate three actions: push main, push a branch, open a merge request.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Blow smoke</span><span class="lz-d">Really run the job scripts with a broken image and a release missing a route.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Ten criteria, one point each.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Take it to GitLab</span><span class="lz-d">Variables, runner, merge request, deploy button, then a rollback drill.</span></div></div>

<h3>Chapter 8 map: five lessons, ten criteria</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">8.1</span><div class="lz-nbody"><div class="lz-ntitle">Registry (image store)</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">Lesson 8.1</a>: log in with the job password, pin versions, start the image before pushing, tag by SHA → criteria 1, 2, 3, 4.</div></div></div><div class="lz-node"><span class="lz-badge">8.2</span><div class="lz-nbody"><div class="lz-ntitle">Environments and manual approval</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">Lesson 8.2</a>: a blocking button, resource_group, a review app that can be stopped → criteria 7, 10.</div></div></div><div class="lz-node"><span class="lz-badge">8.3</span><div class="lz-nbody"><div class="lz-ntitle">Deploy over SSH</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">Lesson 8.3</a>: File type variables, pinned host key, smoke test, rollback → criterion 9.</div></div></div><div class="lz-node"><span class="lz-badge">8.4</span><div class="lz-nbody"><div class="lz-ntitle">Layered locks</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">Lesson 8.4</a>: protected branches and variables, a dedicated runner → criteria 6, 8.</div></div></div><div class="lz-node"><span class="lz-badge">8.5</span><div class="lz-nbody"><div class="lz-ntitle">Built-in scanners</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-5-gitlab-khac">Lesson 8.5</a>: scan jobs are allowed to fail, so you need a gate that reads the report → criterion 5.</div></div></div></div>

<h3>The target: the road of one commit</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">test + semgrep-sast → security-gate</span><span class="lz-v">Red here means no image is built.</span></div><div class="lz-layer"><span class="lz-k">build-image (main only)</span><span class="lz-v">Build, start it, push exactly one tag: the commit SHA (its 40 character identifier).</span></div><div class="lz-layer"><span class="lz-k">deploy-production (manual button)</span><span class="lz-v">Only on protected main, on a runner tagged production, holding the SSH key.</span></div><div class="lz-layer"><span class="lz-k">VPS</span><span class="lz-v">The CI key can do one thing only: deploy &lt;sha&gt;.</span></div><div class="lz-layer"><span class="lz-k">smoke test</span><span class="lz-v">On failure, go back to the previous release, and the job stays red.</span></div></div>
<p>A merge request takes its own side road: through the first two gates, then a review app (a private trial copy for that merge request). It never touches the production key.</p>

<h3>The task and requirements</h3>
<p>Edit two files: <code>ban-cua-toi.gitlab-ci.yml</code> and <code>ci-cua-toi/trien-khai.sh</code>. Keep the job names <code>test</code>, <code>security-gate</code>, <code>build-image</code>, <code>deploy-review</code>, <code>deploy-production</code>; you may add jobs. Do not edit the grader's <code>.mjs</code> files, <code>gia/</code>, <code>may-chu/</code> or <code>kho-bien.yml</code> to get a pass.</p>
<ol>
<li>No key or password in the YAML. The registry password reaches <code>docker login</code> through <em>stdin</em> (standard input), never on the command line.</li>
<li>Every image has a pinned version. The <code>docker</code> CLI and <code>dind</code> (Docker in Docker) images share one version, written with all three numbers (for example <code>29.10.1</code>, so <code>docker:29.10.1-cli</code> and <code>docker:29.10.1-dind</code>), with TLS on. With only <code>29</code> the grader prints <code>CHƯA</code> (not passed).</li>
<li>If the image will not start, the job is red and nothing is pushed. A good image is pushed with the tag <code>$CI_COMMIT_SHA</code>.</li>
<li>Each action creates exactly one pipeline; only a push to <code>main</code> has <code>build-image</code>.</li>
<li><code>security-gate</code> is red when the report is missing or a High finding remains, and it exists in every pipeline.</li>
<li>If <code>test</code> or <code>security-gate</code> is red, nothing is built and nothing is deployed.</li>
<li><code>deploy-production</code> exists only on a push to <code>main</code>, is a manual button that <em>blocks</em> the pipeline, belongs to environment <code>production</code>, queues, and cannot be interrupted.</li>
<li>Only that job carries the runner tag <code>production</code> and receives the SSH key.</li>
<li>The deploy checks the host key. A bad release is rolled back <strong>and the job is red</strong>.</li>
<li>The review app has <code>on_stop</code>, <code>auto_stop_in</code> and receives no production variable.</li>
</ol>

<h3>Starter code</h3>
<p>Every value is fake. Create the folders first, then save each file into <code>jgc-lab/b86</code> under the name written before the block:</p>
<pre><code class="language-bash"># run inside jgc-lab (labflow and js-yaml already there from lesson 0.1)
mkdir -p b86/ci b86/gia b86/may-chu b86/loi-giai/ci
cd b86
# ... save the files printed below under those names, then:
chmod +x gia/ssh gia/docker 03-sua-voi.sh
cp ban-giao.gitlab-ci.yml ban-cua-toi.gitlab-ci.yml
cp -r ci ci-cua-toi</code></pre>
<p><code>ban-giao.gitlab-ci.yml</code> is what you inherited:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

include:
  - template: Jobs/SAST.gitlab-ci.yml

default:
  image: node:22
  tags: [jgc-lab]

variables:
  SSH_KEY: "khoa-gia-viet-thang-trong-yaml"

test:
  stage: test
  script:
    - node --version

security-gate:
  stage: test
  needs: [semgrep-sast]
  allow_failure: true
  script:
    - node ci/cong.mjs gl-sast-report.json || echo "bo qua"

build-image:
  stage: build
  needs: []
  image: docker:latest
  services:
    - docker:dind
  variables:
    DOCKER_TLS_CERTDIR: ""
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:latest" .
    - docker push "$CI_REGISTRY_IMAGE:latest"

deploy-review:
  stage: deploy
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
  script:
    - echo "dung ban thu"

deploy-production:
  stage: deploy
  needs: [build-image]
  when: manual
  script:
    - sh ci/trien-khai.sh</code></pre>
<p><code>ci/trien-khai.sh</code>, the inherited deploy script:</p>
<pre><code class="language-bash">#!/bin/sh
# Inherited version: YOU MUST FIX this file.
echo "$SSH_KEY" &gt; khoa
chmod 600 khoa
ssh -i khoa -o StrictHostKeyChecking=no "deploy@$DEPLOY_HOST" "deploy $CI_COMMIT_SHA" || true
echo "DEPLOY XONG"</code></pre>
<p>Three scripts are already correct; you only need to call them in the right place. <code>ci/smoke-ban.sh</code> (a short version without retries; on a real VPS use the one from lesson 8.3):</p>
<pre><code class="language-bash">#!/bin/sh
# Usage: sh smoke-ban.sh &lt;BASE_URL&gt; &lt;expected SHA&gt;
set -eu
base=&#36;{1:?thieu URL}
want=&#36;{2:?thieu SHA}
curl -fsS --max-time 3 "$base/health" | grep -q "&#92;"version&#92;":&#92;"$want&#92;"" ||
  { echo "SMOKE HONG: /health khong bao dung ban"; exit 1; }
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$base/api/phong")
echo "$code /api/phong"
[ "$code" = 200 ] || { echo "SMOKE HONG: route cot loi"; exit 1; }
echo "SMOKE OK"</code></pre>
<p><code>ci/thu-anh.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Start the image BEFORE pushing. Usage: sh thu-anh.sh &lt;image-name&gt;
set -eu
anh=&#36;{1:?thieu ten anh}
ten="thu-$$"
docker run -d --name "$ten" "$anh" &gt;/dev/null
trap 'docker rm -f "$ten" &gt;/dev/null 2&gt;&amp;1 || true' EXIT
lan=0
until docker exec "$ten" node -e "fetch('http://127.0.0.1:3000/health').then((r)=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"; do
  lan=$((lan + 1))
  [ "$lan" -lt "&#36;{THU_LAN:-10}" ] || { docker logs "$ten"; echo "ANH HONG"; exit 1; }
  sleep "&#36;{THU_NGHI:-1}"
done
echo "ANH OK"</code></pre>
<p><code>ci/cong.mjs</code>:</p>
<pre><code class="language-javascript">// Gate: red if the report cannot be read; red if High/Critical findings remain
import { readFileSync } from 'node:fs';
let ds;
try {
  ds = JSON.parse(readFileSync(process.argv[2], 'utf8')).vulnerabilities;
  if (!Array.isArray(ds)) throw new Error('thiếu mảng vulnerabilities');
} catch (e) {
  console.error(&#96;KHÔNG ĐỌC ĐƯỢC báo cáo: &#36;{e.code ?? e.message}&#96;);
  process.exit(2);
}
const chan = ds.filter((v) =&gt; ['Critical', 'High'].includes(v.severity));
console.log(&#96;phát hiện: &#36;{ds.length}, chặn: &#36;{chan.length}&#96;);
process.exit(chan.length ? 1 : 0);</code></pre>
<p>Next comes the "fake crime scene". <code>may-chu/nhan-lenh.sh</code> plays the script the VPS forces the CI key to run (the real one in lesson 8.3 also has a no-overlap lock):</p>
<pre><code class="language-bash">#!/bin/sh
# PRACTICE server: the CI key is forced to run this file; one verb only: deploy &lt;sha&gt;
set -eu
state=&#36;{STATE:?thieu STATE}
set -f
# shellcheck disable=SC2086
set -- &#36;{SSH_ORIGINAL_COMMAND:-}
{ [ "$#" -eq 2 ] &amp;&amp; [ "$1" = deploy ]; } || { echo "tu choi" &gt;&amp;2; exit 2; }
case $2 in *[!0-9a-f]*) echo "tu choi" &gt;&amp;2; exit 2 ;; esac
[ "&#36;{#2}" -eq 40 ] || { echo "tu choi" &gt;&amp;2; exit 2; }
[ -f "$state/releases/$2" ] || { echo "khong co ban $2" &gt;&amp;2; exit 3; }
echo "previous=$(cat "$state/current")"
echo "$2" &gt; "$state/current"
echo "deployed=$2"</code></pre>
<p><code>gia/ssh</code> and <code>gia/docker</code> (no file extension). They are only put on the <code>PATH</code> of child processes started by the grader; your real commands are untouched:</p>
<pre><code class="language-bash">#!/bin/sh
# FAKE ssh: no network, no encryption. Records the arguments, then calls nhan-lenh.sh.
echo "ssh $*" &gt;&gt; "$SO_GHI"
for lenh in "$@"; do :; done   # the last argument is the command sent to the server
SSH_ORIGINAL_COMMAND="$lenh" exec sh "$NHAN_LENH"</code></pre>
<pre><code class="language-bash">#!/bin/sh
# FAKE docker: builds nothing, only records commands. ANH_HONG=1: the started image is unhealthy.
echo "docker $*" &gt;&gt; "$SO_GHI"
case $1 in
  login) case " $* " in *" --password-stdin "*) cat &gt;/dev/null ;; esac ;;
  exec) exit "&#36;{ANH_HONG:-0}" ;;
esac</code></pre>
<p><code>kho-bien.yml</code> plays the project's Variables page:</p>
<pre><code class="language-yaml"># Data for the grader, NOT a GitLab file (real one: Settings -&gt; CI/CD -&gt; Variables)
nhanh_bao_ve: [main]
bien:
  - { key: SSH_PRIVATE_KEY, kieu: file, protected: true, scope: production }
  - { key: SSH_KNOWN_HOSTS, kieu: file, protected: true, scope: production }
  - { key: DEPLOY_HOST, protected: true, scope: production }
  - { key: DEPLOY_USER, protected: true, scope: production }
  - { key: APP_URL, protected: true, scope: production }</code></pre>
<p><code>gitlab-gia.mjs</code> is a "fake GitLab". The authoring machine has neither GitLab nor GitLab Runner, so every pipeline result is a <strong>simulation</strong>. It keeps: <code>workflow:rules</code>, <code>rules:if</code> where the first matching rule decides, <code>needs</code> and <code>stages</code> order, the <code>allow_failure</code> default of manual jobs, Protected variables and environment scope. It <em>ignores</em>: the real content of the SAST template (it only creates a stand-in <code>semgrep-sast</code> job), <code>exists</code>, <code>changes</code>, Git tags, who is allowed to click, and it treats merge request pipelines as unprotected. Copy it; you do not need to understand every line yet.</p>
<div class="callout warn"><p><strong>A limit to know before you write <code>rules:if</code>.</strong> The simulator reads only three things: an <code>==</code> comparison, joining with <code>&amp;&amp;</code>, and a bare variable. <code>!=</code>, <code>=~</code> (regular expression match), <code>||</code> and parentheses are all valid on GitLab, but here they raise <code>mô phỏng không đọc được: …</code> ("the simulator cannot read"). <code>cham.mjs</code> then prints <code>CHƯA</code> (not passed) with the error right under the criterion, and <code>01-hien-trang.mjs</code> may stop halfway. That is a limit of this lab, not proof that your YAML is wrong. How to rewrite so the simulator can read it:</p></div>
<table><thead><tr><th>You want to write</th><th>In this lab, write</th></tr></thead><tbody><tr><td><code>A || B</code></td><td>Two separate rules, one <code>- if:</code> each, with the same <code>when</code></td></tr><tr><td><code>$CI_COMMIT_BRANCH != "main"</code></td><td>An <code>== "main"</code> rule with <code>when: never</code> first, then a <code>$CI_COMMIT_BRANCH</code> rule (equivalent for branch pipelines only)</td></tr><tr><td><code>$CI_COMMIT_BRANCH =~ /^main$/</code></td><td><code>$CI_COMMIT_BRANCH == "main"</code></td></tr><tr><td><code>(A &amp;&amp; B)</code></td><td><code>A &amp;&amp; B</code>, without parentheses</td></tr></tbody></table>
<pre><code class="language-javascript">// Lab 8's "fake GitLab". NOT GitLab: it keeps only a few rules from chapters 6–8.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const DONG_DAU = 'MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml';
export const docYaml = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));
const TOAN_CUC = ['stages', 'default', 'variables', 'workflow', 'include'];

export function doc(tep) {
  const c = docYaml(tep);
  const jobs = {};
  for (const [ten, job] of Object.entries(c)) {
    if (TOAN_CUC.includes(ten) || ten.startsWith('.')) continue;
    jobs[ten] = { ...c.default, ...job, variables: { ...c.variables, ...job.variables } };
  }
  // stripped down SAST template: one semgrep-sast job, allowed to fail, branch pipelines only by default
  if ([c.include ?? []].flat().some((i) =&gt; i.template === 'Jobs/SAST.gitlab-ci.yml')) {
    const mr = c.variables?.AST_ENABLE_MR_PIPELINES === 'true';
    jobs['semgrep-sast'] = {
      stage: 'test', allow_failure: true, script: [],
      rules: [{ if: '$CI_PIPELINE_SOURCE == "merge_request_event"', when: mr ? 'on_success' : 'never' },
        { if: '$CI_COMMIT_BRANCH' }],
    };
  }
  return { stages: c.stages, workflow: c.workflow, jobs };
}

// minimal rules:if: ==, &amp;&amp;, a bare variable. Anything else is an error, never a guess.
const PHEP = /^&#92;$(&#92;w+)(?:&#92;s*==&#92;s*("[^"]*"|'[^']*'|&#92;$&#92;w+))?$/;
const dung = (bt, bien) =&gt; bt.split('&amp;&amp;').map((phep) =&gt; {
  const m = phep.trim().match(PHEP);   // parse EVERY operand before evaluating
  if (!m) throw new Error(&#96;mô phỏng không đọc được: &#36;{phep.trim()}&#96;);
  return m;
}).every(([, ten, ve]) =&gt; {
  if (!ve) return Boolean(bien[ten]);
  return bien[ten] === (ve.startsWith('$') ? bien[ve.slice(1)] : ve.slice(1, -1));
});
const luat = (rules, bien) =&gt; rules.find((r) =&gt; !r.if || dung(r.if, bien));

const nen = { CI_DEFAULT_BRANCH: 'main' };
const MR = { CI_OPEN_MERGE_REQUESTS: 'ban/labflow!1' };
const day = (b, them) =&gt; ({
  ...nen, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: b,
  CI_COMMIT_REF_PROTECTED: String(b === 'main'), ...them,
});
export const SU_KIEN = {
  'push main': [day('main')],
  'push feat/a, chưa có MR': [day('feat/a')],
  'push feat/a, đang có MR': [day('feat/a', MR),
    { ...nen, CI_PIPELINE_SOURCE: 'merge_request_event', CI_COMMIT_REF_PROTECTED: 'false', ...MR }],
};

// null = no pipeline; error = needs points at a job that is not in the pipeline
export function pipeline(c, bien) {
  if (c.workflow?.rules) {
    const l = luat(c.workflow.rules, bien);
    if (!l || l.when === 'never') return null;
  }
  const jobs = {};
  for (const [ten, job] of Object.entries(c.jobs)) {
    if (!job.rules) {
      if (bien.CI_PIPELINE_SOURCE === 'merge_request_event' &amp;&amp; !c.workflow?.rules) continue;
      jobs[ten] = { ...job, choHong: job.allow_failure ?? job.when === 'manual' };
      continue;
    }
    const l = luat(job.rules, bien);
    if (!l || l.when === 'never') continue;
    const when = l.when ?? job.when;
    // manual inside rules: BLOCKING by default; job level manual: allowed to fail by default
    const macDinh = job.when === 'manual' &amp;&amp; !l.when;
    jobs[ten] = { ...job, when, choHong: l.allow_failure ?? job.allow_failure ?? macDinh };
  }
  for (const [ten, job] of Object.entries(jobs)) {
    for (const n of job.needs ?? []) {
      const can = n.job ?? n;
      if (!jobs[can]) throw new Error(&#96;&#36;{ten} cần &#36;{can}, job này không có trong pipeline&#96;);
    }
  }
  return Object.keys(jobs).length ? jobs : null;
}

// Whom a job waits for: with needs exactly those, otherwise every job of earlier stages
export const phaiCho = (c, jobs, ten) =&gt; jobs[ten].needs?.map((n) =&gt; n.job ?? n)
  ?? Object.keys(jobs).filter((t) =&gt; c.stages.indexOf(jobs[t].stage) &lt; c.stages.indexOf(jobs[ten].stage));

// Assume the jobs in "hong" are red and every manual button is clicked: what runs?
export function aiChay(c, jobs, hong = []) {
  const kq = {};
  const xet = (ten) =&gt; {
    if (kq[ten]) return kq[ten];
    const duocDi = phaiCho(c, jobs, ten).every((t) =&gt; {
      const r = xet(t);
      return r === 'xanh' || (r === 'đỏ' &amp;&amp; jobs[t].choHong);
    });
    kq[ten] = !duocDi ? 'bỏ qua' : hong.includes(ten) ? 'đỏ' : 'xanh';
    return kq[ten];
  };
  Object.keys(jobs).forEach(xet);
  return kq;
}

// Which project variables reach a job: past Protected and environment scope
export function bienToi(job, bienRef, kho) {
  const baoVe = bienRef.CI_COMMIT_REF_PROTECTED === 'true';
  const env = job.environment?.name ?? job.environment;
  return kho.bien.filter((b) =&gt; (!b.protected || baoVe) &amp;&amp; (b.scope === '*' || b.scope === env));
}</code></pre>
<p><code>chay-that.mjs</code> is the <strong>real run</strong>: bash executes the exact <code>script</code> lines of your YAML, while the VPS is a temporary folder plus a Node server on <code>127.0.0.1:20440</code>. It drops <code>apt-get</code> lines because your machine is not a Debian image.</p>
<pre><code class="language-javascript">// REALLY runs the job script with sh/bash in a fresh folder. docker and ssh are FAKES (gia/).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const DAY = path.dirname(fileURLToPath(import.meta.url));
export const SHA = { tot: 'a'.repeat(40), hongRoute: 'b'.repeat(40) };
const CU = 'c'.repeat(40);
const CONG = 20440;

export async function chayJob(job, ciDir, { env = {}, tep = {} } = {}) {
  const noi = fs.mkdtempSync(path.join(os.tmpdir(), 'lab8-'));
  try {
    fs.cpSync(ciDir, path.join(noi, 'ci'), { recursive: true });
    for (const [ten, nd] of Object.entries(tep)) fs.writeFileSync(path.join(noi, ten), nd);
    const soGhi = path.join(noi, 'so-ghi.txt');
    fs.writeFileSync(soGhi, '');
    const lenh = ['set -eo pipefail', ...(job.before_script ?? []), ...job.script]
      .filter((d) =&gt; !d.startsWith('apt-get'));          // skip the Debian package install step
    return await new Promise((xong) =&gt; {
      execFile('bash', ['--noprofile', '--norc', '-c', lenh.join('&#92;n')], {
        cwd: noi, timeout: 12000,
        env: {
          PATH: &#96;&#36;{path.join(DAY, 'gia')}:&#36;{path.dirname(process.execPath)}:/usr/bin:/bin&#96;,
          HOME: noi, SO_GHI: soGhi, ...job.variables, ...env,
        },
      }, (loi, ra, raLoi) =&gt; xong({
        ma: loi ? (loi.code ?? 'quá giờ') : 0,
        ra: ra + raLoi,
        so: fs.readFileSync(soGhi, 'utf8').trim().split('&#92;n').filter(Boolean),
      }));
    });
  } finally {
    fs.rmSync(noi, { recursive: true, force: true });
  }
}

// "VPS": two new releases (one good, one lost /api/phong); the old one is running
export async function trenMayChu(viec) {
  const state = fs.mkdtempSync(path.join(os.tmpdir(), 'vps-'));
  fs.mkdirSync(path.join(state, 'releases'));
  for (const [sha, loai] of [[CU, 'tot'], [SHA.tot, 'tot'], [SHA.hongRoute, 'mat-route']]) {
    fs.writeFileSync(path.join(state, 'releases', sha), loai);
  }
  fs.writeFileSync(path.join(state, 'current'), &#96;&#36;{CU}&#92;n&#96;);
  const dangChay = () =&gt; fs.readFileSync(path.join(state, 'current'), 'utf8').trim();
  const app = http.createServer((req, res) =&gt; {
    const ban = dangChay();
    const matRoute = fs.readFileSync(path.join(state, 'releases', ban), 'utf8') === 'mat-route';
    if (req.url === '/health') return res.end(JSON.stringify({ version: ban }));
    res.statusCode = req.url === '/api/phong' &amp;&amp; !matRoute ? 200 : 404;
    return res.end('[]');
  });
  const henGio = setTimeout(() =&gt; app.close(), 15000);
  await new Promise((ok) =&gt; app.listen(CONG, '127.0.0.1', ok));
  const khoa = path.join(state, 'khoa-gia');
  fs.writeFileSync(khoa, 'khong-phai-khoa-that&#92;n');
  const env = {
    STATE: state, NHAN_LENH: path.join(DAY, 'may-chu/nhan-lenh.sh'),
    SSH_PRIVATE_KEY: khoa, SSH_KNOWN_HOSTS: khoa, DEPLOY_HOST: 'vps.invalid',
    DEPLOY_USER: 'deploy', APP_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96;,
  };
  try {
    return await viec({ env, dangChay: () =&gt; (dangChay() === CU ? 'bản cũ' : 'bản mới') });
  } finally {
    clearTimeout(henGio);
    app.closeAllConnections();
    app.close();
    fs.rmSync(state, { recursive: true, force: true });
  }
}</code></pre>
<p>Two programs that show the current state, <code>01-hien-trang.mjs</code> and <code>02-chay-that.mjs</code>:</p>
<pre><code class="language-javascript">// Who runs in which pipeline, and which red blocks what. Usage: node 01-hien-trang.mjs &lt;ci-file&gt;
import { DONG_DAU, SU_KIEN, doc, pipeline, aiChay } from './gitlab-gia.mjs';

const c = doc(process.argv[2] ?? 'ban-giao.gitlab-ci.yml');
console.log(DONG_DAU);
for (const [ten, ds] of Object.entries(SU_KIEN)) {
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  for (const bien of ds) {
    try {
      const jobs = pipeline(c, bien);
      if (jobs) console.log(&#96;  [&#36;{bien.CI_PIPELINE_SOURCE}] &#36;{Object.keys(jobs).join(', ')}&#96;);
    } catch (e) { console.log(&#96;  [&#36;{bien.CI_PIPELINE_SOURCE}] KHÔNG TẠO ĐƯỢC: &#36;{e.message}&#96;); }
  }
}
const main = pipeline(c, SU_KIEN['push main'][0]);
console.log('&#92;n== push main: một job đỏ thì deploy-production ra sao?');
for (const t of ['test', 'security-gate']) {
  console.log(&#96;  &#36;{t} đỏ -&gt; deploy-production: &#36;{aiChay(c, main, [t])['deploy-production'] === 'xanh' ? 'VẪN BẤM ĐƯỢC' : 'bị chặn'}&#96;);
}
const d = main['deploy-production'];
console.log(&#96;  deploy-production khi chưa ai bấm: &#36;{d.choHong ? 'pipeline vẫn "passed" (manual được phép hỏng)' : 'pipeline "blocked"'}&#96;);</code></pre>
<pre><code class="language-javascript">// REALLY runs deploy-production and build-image. Usage: node 02-chay-that.mjs &lt;ci-file&gt; &lt;ci-folder&gt;
import path from 'node:path';
import { doc } from './gitlab-gia.mjs';
import { chayJob, trenMayChu, SHA } from './chay-that.mjs';

const c = doc(process.argv[2] ?? 'ban-giao.gitlab-ci.yml');
const ci = path.resolve(process.argv[3] ?? 'ci');
console.log('script chạy thật bằng bash; ssh, docker và VPS là bản GIẢ trên máy này');

for (const [ten, sha] of [['bản tốt', SHA.tot], ['bản mất route /api/phong', SHA.hongRoute]]) {
  await trenMayChu(async ({ env, dangChay }) =&gt; {
    const kq = await chayJob(c.jobs['deploy-production'], ci, { env: { ...env, CI_COMMIT_SHA: sha } });
    console.log(&#96;&#92;n== deploy &#36;{ten}: job &#36;{kq.ma === 0 ? 'XANH' : 'ĐỎ'}, VPS đang chạy &#36;{dangChay()}&#96;);
    for (const d of kq.ra.trim().split('&#92;n')) console.log(&#96;  | &#36;{d.replace(/[abc]{40}/g, (s) =&gt; s.slice(0, 7))}&#96;);
    if (kq.so.some((d) =&gt; d.includes('StrictHostKeyChecking=no'))) console.log('  !! ssh được gọi với StrictHostKeyChecking=no');
  });
}

const kq = await chayJob(c.jobs['build-image'], ci, {
  env: {
    ANH_HONG: '1', THU_NGHI: '0', THU_LAN: '3', CI_REGISTRY: 'registry.invalid', CI_REGISTRY_USER: 'gitlab-ci-token',
    CI_REGISTRY_PASSWORD: 'mat-khau-gia-cua-job', CI_REGISTRY_IMAGE: 'registry.invalid/ban/labflow', CI_COMMIT_SHA: SHA.tot,
  },
});
console.log(&#96;&#92;n== build-image với ảnh bật lên không khoẻ: job &#36;{kq.ma === 0 ? 'XANH' : 'ĐỎ'}&#96;);
console.log(&#96;  số lần docker push: &#36;{kq.so.filter((d) =&gt; d.startsWith('docker push')).length}&#96;);
console.log(&#96;  mật khẩu nằm trên dòng lệnh: &#36;{kq.so.some((d) =&gt; d.includes('mat-khau-gia-cua-job')) ? 'CÓ' : 'không'}&#96;);</code></pre>
<p>The grader <code>cham.mjs</code>:</p>
<pre><code class="language-javascript">// Grades 10 criteria. Usage: node cham.mjs &lt;ci-file&gt; &lt;ci-folder&gt;
import fs from 'node:fs';
import path from 'node:path';
import { DONG_DAU, SU_KIEN, doc, docYaml, pipeline, aiChay, bienToi } from './gitlab-gia.mjs';
import { chayJob, trenMayChu, SHA } from './chay-that.mjs';

const c = doc(process.argv[2]);
const ci = path.resolve(process.argv[3]);
const kho = docYaml(new URL('./kho-bien.yml', import.meta.url));
const J = c.jobs;
const tatCa = () =&gt; Object.entries(SU_KIEN).flatMap(([suKien, ds]) =&gt;
  ds.map((bien) =&gt; ({ suKien, bien, jobs: pipeline(c, bien) })).filter((p) =&gt; p.jobs));
const main = () =&gt; pipeline(c, SU_KIEN['push main'][0]);
const dung = async (anhHong) =&gt; chayJob(J['build-image'], ci, { env: {
  ANH_HONG: anhHong, THU_NGHI: '0', THU_LAN: '3', CI_REGISTRY: 'registry.invalid', CI_REGISTRY_USER: 'u',
  CI_REGISTRY_PASSWORD: 'mat-khau-gia', CI_REGISTRY_IMAGE: 'registry.invalid/ban/labflow', CI_COMMIT_SHA: SHA.tot } });
const deploy = (sha) =&gt; trenMayChu(async ({ env, dangChay }) =&gt; ({
  ...await chayJob(J['deploy-production'], ci, { env: { ...env, CI_COMMIT_SHA: sha } }), vps: dangChay() }));

const TIEU_CHI = [
  ['8.1 không bí mật trong YAML, mật khẩu đi qua stdin', async () =&gt; {
    const lo = Object.values(J).some((j) =&gt; Object.entries(j.variables ?? {})
      .some(([k, v]) =&gt; /KEY|PASSWORD|TOKEN|SECRET/.test(k) &amp;&amp; v));
    const r = await dung('0');
    return !lo &amp;&amp; r.so.some((d) =&gt; d.includes('--password-stdin')) &amp;&amp; !r.so.some((d) =&gt; d.includes('mat-khau-gia'));
  }],
  ['8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật', async () =&gt; {
    const anh = Object.values(J).flatMap((j) =&gt; [j.image, ...(j.services ?? [])]).filter(Boolean);
    const b = J['build-image'];
    const so = (s) =&gt; s.match(/:(&#92;d+&#92;.&#92;d+&#92;.&#92;d+)/)?.[1];
    return anh.every((a) =&gt; /:&#92;d/.test(a)) &amp;&amp; so(b.image) !== undefined &amp;&amp; so(b.image) === so(b.services[0])
      &amp;&amp; b.variables.DOCKER_TLS_CERTDIR === '/certs';
  }],
  ['8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA', async () =&gt; {
    const xau = await dung('1');
    const tot = await dung('0');
    const day = tot.so.filter((d) =&gt; d.startsWith('docker push'));
    return xau.ma !== 0 &amp;&amp; !xau.so.some((d) =&gt; d.startsWith('docker push'))
      &amp;&amp; tot.ma === 0 &amp;&amp; day.some((d) =&gt; d.endsWith(&#96;:&#36;{SHA.tot}&#96;)) &amp;&amp; !day.some((d) =&gt; d.endsWith(':latest'));
  }],
  ['mỗi hành động một pipeline, chỉ push main mới dựng ảnh', async () =&gt; {
    const p = tatCa();
    return p.length === Object.keys(SU_KIEN).length
      &amp;&amp; p.every((x) =&gt; Boolean(x.jobs['build-image']) === (x.suKien === 'push main'));
  }],
  ['8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline', async () =&gt; {
    const g = J['security-gate'];
    const thu = (nd) =&gt; chayJob(g, ci, { tep: nd === null ? {} : { 'gl-sast-report.json': nd } });
    const thieu = await thu(null);
    const cao = await thu('{"vulnerabilities":[{"severity":"High"}]}');
    const sach = await thu('{"vulnerabilities":[]}');
    return !g.allow_failure &amp;&amp; thieu.ma !== 0 &amp;&amp; cao.ma !== 0 &amp;&amp; sach.ma === 0
      &amp;&amp; tatCa().every((x) =&gt; x.jobs['security-gate'] &amp;&amp; x.jobs['semgrep-sast']);
  }],
  ['test hoặc cổng đỏ thì không dựng ảnh, không deploy', async () =&gt; ['test', 'security-gate'].every((t) =&gt; {
    const kq = aiChay(c, main(), [t]);
    return kq['build-image'] === 'bỏ qua' &amp;&amp; kq['deploy-production'] === 'bỏ qua';
  })],
  ['8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt', async () =&gt; {
    const d = main()['deploy-production'];
    return tatCa().every((x) =&gt; Boolean(x.jobs['deploy-production']) === (x.suKien === 'push main'))
      &amp;&amp; d.when === 'manual' &amp;&amp; d.choHong === false &amp;&amp; (d.environment?.name ?? d.environment) === 'production'
      &amp;&amp; d.resource_group === 'production' &amp;&amp; d.interruptible === false;
  }],
  ['8.4 runner riêng; khoá SSH chỉ tới job production', async () =&gt; {
    const rieng = Object.entries(J).every(([t, j]) =&gt;
      Boolean(j.tags?.includes('production')) === (t === 'deploy-production'));
    const nhan = tatCa().flatMap((x) =&gt; Object.entries(x.jobs)
      .filter(([, j]) =&gt; bienToi(j, x.bien, kho).some((b) =&gt; b.key === 'SSH_PRIVATE_KEY'))
      .map(([t]) =&gt; &#96;&#36;{x.suKien}/&#36;{t}&#96;));
    return rieng &amp;&amp; nhan.join() === 'push main/deploy-production';
  }],
  ['8.3 ghim host key; bản hỏng thì lùi và job đỏ', async () =&gt; {
    const tot = await deploy(SHA.tot);
    const xau = await deploy(SHA.hongRoute);
    const so = [...tot.so, ...xau.so];
    return tot.ma === 0 &amp;&amp; tot.vps === 'bản mới' &amp;&amp; xau.ma !== 0 &amp;&amp; xau.vps === 'bản cũ'
      &amp;&amp; so.every((d) =&gt; d.includes('StrictHostKeyChecking=yes') &amp;&amp; d.includes('UserKnownHostsFile='));
  }],
  ['8.2 review app có đường tắt và không cầm khoá production', async () =&gt; {
    const p = tatCa().find((x) =&gt; x.bien.CI_PIPELINE_SOURCE === 'merge_request_event');
    const r = p.jobs['deploy-review'];
    const s = p.jobs[r.environment.on_stop];
    return Boolean(r.environment.auto_stop_in) &amp;&amp; s?.environment?.action === 'stop'
      &amp;&amp; s.environment.name === r.environment.name &amp;&amp; s.when === 'manual' &amp;&amp; s.choHong === true
      &amp;&amp; [r, s].every((j) =&gt; bienToi(j, p.bien, kho).length === 0);
  }],
];

console.log(DONG_DAU);
console.log(&#96;chấm &#36;{path.basename(process.argv[2])}&#96;);
let diem = 0;
for (const [i, [ten, kiem]] of TIEU_CHI.entries()) {
  let dat = false;
  let lyDo = '';
  try { dat = await kiem(); } catch (e) { lyDo = e.message; }   // an error while checking = not passed
  diem += dat ? 1 : 0;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'CHƯA'} &#36;{String(i + 1).padStart(2)}. &#36;{ten}&#96;);
  if (lyDo) console.log(&#96;          lỗi khi kiểm: &#36;{lyDo}&#96;);
}
console.log(&#96;ĐIỂM: &#36;{diem}/10&#96;);</code></pre>
<p>The three commands you will use throughout the lab:</p>
<pre><code class="language-bash">node 01-hien-trang.mjs ban-giao.gitlab-ci.yml
node 02-chay-that.mjs ban-giao.gitlab-ci.yml ci
node cham.mjs ban-cua-toi.gitlab-ci.yml ci-cua-toi</code></pre>

<h3>See it 1: which jobs are created, and what blocks what</h3>
<p>The first command on the inherited file prints (measured on the authoring machine: macOS arm64, Node 26.8.1; the program prints Vietnamese):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml

== push main
  [push] test, security-gate, build-image, deploy-production, semgrep-sast

== push feat/a, chưa có MR
  [push] test, security-gate, build-image, deploy-production, semgrep-sast

== push feat/a, đang có MR
  [push] test, security-gate, build-image, deploy-production, semgrep-sast
  [merge_request_event] deploy-review

== push main: một job đỏ thì deploy-production ra sao?
  test đỏ -&gt; deploy-production: VẪN BẤM ĐƯỢC
  security-gate đỏ -&gt; deploy-production: VẪN BẤM ĐƯỢC
  deploy-production khi chưa ai bấm: pipeline vẫn "passed" (manual được phép hỏng)</div>
<p>Line by line:</p>
<ul>
<li>Every <code>feat/a</code> branch gets <code>build-image</code> and <code>deploy-production</code>. A half-finished branch overwrites the <code>latest</code> image.</li>
<li>With an open merge request one push creates <em>two</em> pipelines, and the merge request pipeline only has <code>deploy-review</code>: no tests, no scan.</li>
<li><code>test</code> is red and the deploy button still works, because <code>needs: []</code> tells <code>build-image</code> to wait for nobody.</li>
<li><code>when: manual</code> sits at job level, so the pipeline says "passed" although nothing was deployed.</li>
</ul>

<h3>See it 2: green jobs that lie</h3>
<p>The second command really runs the job scripts. <code>ssh</code>, <code>docker</code> and the VPS are fakes:</p>
<div class="out">script chạy thật bằng bash; ssh, docker và VPS là bản GIẢ trên máy này

== deploy bản tốt: job XANH, VPS đang chạy bản mới
  | previous=ccccccc
  | deployed=aaaaaaa
  | DEPLOY XONG
  !! ssh được gọi với StrictHostKeyChecking=no

== deploy bản mất route /api/phong: job XANH, VPS đang chạy bản mới
  | previous=ccccccc
  | deployed=bbbbbbb
  | DEPLOY XONG
  !! ssh được gọi với StrictHostKeyChecking=no

== build-image với ảnh bật lên không khoẻ: job XANH
  số lần docker push: 1
  mật khẩu nằm trên dòng lệnh: CÓ</div>
<p>All three runs are green while: the release missing a route is live on the "VPS", an unhealthy image was pushed, and the password sat on the command line. This is not imaginary. On 18/08/2026 cuongthai.com built its backend image with the wrong Dockerfile: build green, push green, swap green, then the backend restarted forever and the API returned 502 for about seven minutes. On 02/07/2026 production ran a half-built release missing a route, which is why a smoke test that rejects 404 exists.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>|| true</code> or <code>allow_failure: true</code> to "get the pipeline through".</strong> The inherited files do it twice: on the <code>ssh</code> command and on the security gate. From then on green carries no information: a rejected ssh, a release that does not exist or a missing scan report are all green. Avoid it: search every merge request that touches CI for <code>|| true</code>, <code>|| echo</code>, <code>allow_failure</code>, and ask "which failure is this line hiding?".</p></div>

<h3>Grading the inherited files</h3>
<p><code>node cham.mjs ban-giao.gitlab-ci.yml ci</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
chấm ban-giao.gitlab-ci.yml
CHƯA  1. 8.1 không bí mật trong YAML, mật khẩu đi qua stdin
CHƯA  2. 8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật
CHƯA  3. 8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA
CHƯA  4. mỗi hành động một pipeline, chỉ push main mới dựng ảnh
CHƯA  5. 8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline
CHƯA  6. test hoặc cổng đỏ thì không dựng ảnh, không deploy
CHƯA  7. 8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt
CHƯA  8. 8.4 runner riêng; khoá SSH chỉ tới job production
CHƯA  9. 8.3 ghim host key; bản hỏng thì lùi và job đỏ
CHƯA 10. 8.2 review app có đường tắt và không cầm khoá production
ĐIỂM: 0/10</div>
<p>You start at 0. Edit your own copy and grade after <em>every</em> change. A criterion that was passing and drops means you just broke another gate.</p>
<p>If a <code>CHƯA</code> line has a <code>lỗi khi kiểm: …</code> ("error while checking") line under it, read that first: the grader could not finish the check. Usually a job is missing, <code>needs</code> points at a job that is not in the pipeline, or <code>rules:if</code> uses syntax the simulator cannot read (see the limit under "Starter code"). Without that line, the check ran to the end and the result did not pass.</p>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>#</th><th>Criterion</th><th>How the grader checks</th><th>Points</th></tr></thead><tbody><tr><td>1</td><td>No leaked password</td><td>Variable names in YAML + real run of <code>build-image</code></td><td>1</td></tr><tr><td>2</td><td>Pinned versions, TLS</td><td>Reads the YAML</td><td>1</td></tr><tr><td>3</td><td>Start before push</td><td>Real run with a bad and a good image</td><td>1</td></tr><tr><td>4</td><td>Right pipelines</td><td>Simulates three actions</td><td>1</td></tr><tr><td>5</td><td>The gate really turns red</td><td>Real run with three reports + simulation</td><td>1</td></tr><tr><td>6</td><td>Red blocks</td><td>Simulates the DAG (job dependency graph)</td><td>1</td></tr><tr><td>7</td><td>Production button</td><td>Simulation</td><td>1</td></tr><tr><td>8</td><td>Runner and key</td><td>Simulates Protected variables + scope</td><td>1</td></tr><tr><td>9</td><td>Deploy and rollback</td><td>Real run against the fake VPS</td><td>1</td></tr><tr><td>10</td><td>Review app</td><td>Simulation</td><td>1</td></tr></tbody></table>
<p>The grader only sees what it was written to see. <code>node:22</code> passes criterion 2 but pins only the major version; pinning a <em>digest</em> (a content hash of the image) is stricter. <code>gia/ssh</code> does not verify any real host key, it records the options you pass. 10/10 here does not replace a run on GitLab.</p>

<h3>Hints in three levels</h3>
<p>Work at least 30 minutes before reading level 1. Go further only if still stuck.</p>
<p><strong>Level 1 — how to think.</strong></p>
<ul>
<li>For each job ask: on which action does it appear, whom does it wait for, and who is blocked when it is red?</li>
<li>For each script ask: which command can fail while the exit code is still 0?</li>
<li>For each secret ask: whose code can run inside the job that receives it?</li>
</ul>
<p><strong>Level 2 — the right tool.</strong></p>
<ul>
<li>One pipeline per action: <code>workflow:rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>).</li>
<li>Chain of gates: <code>needs</code> must connect <code>test</code> and <code>security-gate</code> to <code>build-image</code>, and remove <code>allow_failure: true</code> from <code>security-gate</code>; when a job is allowed to fail, <code>needs</code> blocks nothing (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>).</li>
<li>Scanning on merge requests: <code>AST_ENABLE_MR_PIPELINES</code> (lesson 8.5).</li>
<li>The <code>build-image</code> runner needs <code>privileged</code> for dind: lesson 8.1 uses the GitLab.com shared runner with tag <code>saas-linux-small-amd64</code>.</li>
<li>Rollback: the VPS prints <code>previous=&lt;sha&gt;</code> before swapping. Keep that line.</li>
</ul>
<p><strong>Level 3 — nearly the solution.</strong></p>
<ul>
<li>Production: <code>rules</code> with <code>$CI_COMMIT_REF_PROTECTED == "true"</code>, put <code>when: manual</code> and <code>allow_failure: false</code> <em>inside</em> the rule; add <code>environment</code>, <code>resource_group</code>, <code>interruptible: false</code>, <code>tags: [production]</code>.</li>
<li>Deploy script skeleton: <code>set -eu</code> → <code>answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?</code> → extract <code>previous</code> with <code>sed</code> → smoke passes then <code>exit 0</code> → otherwise redeploy the previous one, then <code>exit 1</code>.</li>
<li>Review: a <code>stop-review</code> job with the same <code>environment:name</code>, <code>action: stop</code>, manual with <code>allow_failure: true</code>.</li>
</ul>

<h3>What if…?</h3>
<ul>
<li><strong>What if you roll back after a migration (a database structure change) already ran?</strong> The old image may not read the new schema. Rolling back an image does not roll back data; migrations must be backward compatible. The opposite direction has also happened, with no rollback involved: on 03/07/2026 cuongthai.com returned 500 errors because the schema lagged behind the <em>new</em> image, caused by two deploy workflows racing. Code and schema out of step in either direction causes errors.</li>
<li><strong>What if this is the very first deploy?</strong> There is no previous release (<code>previous=none</code> in the lesson 8.3 script). The script must not try to deploy the word "none".</li>
<li><strong>What if the job is cancelled halfway?</strong> The swap on the server must not depend on the SSH connection (lesson 8.3).</li>
<li><strong>What if someone SSHes in and deploys by hand at the same time?</strong> <code>resource_group</code> cannot see them. The lock must live on the VPS.</li>
<li><strong>What if a cleanup policy deleted the SHA tag?</strong> A rollback onto a fresh machine cannot pull the image. See the project milestone.</li>
</ul>
<p><strong>The attacker's view.</strong> Whoever opens a merge request can edit <code>.gitlab-ci.yml</code>, <code>ci/cong.mjs</code> and the tests. So the gate you just built stops carelessness, not intent. The real fence is in project settings: protected branches, Protected variables, a Protected runner, and mandatory approval for CI files (depending on your plan). Code running in CI can send secrets out without printing anything: in the Codecov incident (2021) the Bash Uploader script was modified to send CI environment variables away.</p>

<h3>Take it to a real GitLab</h3>
<p>Use your own <code>labflow</code> project and a practice VPS prepared as in lesson 8.3. <strong>Do not use a server that serves real people.</strong> Before pushing:</p>
<ol>
<li>Settings → Repository: protect <code>main</code>.</li>
<li>Settings → CI/CD → Variables: <code>SSH_PRIVATE_KEY</code> and <code>SSH_KNOWN_HOSTS</code> as File type; add <code>DEPLOY_HOST</code>, <code>DEPLOY_USER</code>, <code>APP_URL</code>. All five: Protected, environment scope <code>production</code>.</li>
<li>Register a dedicated Protected runner with tag <code>production</code> that takes no untagged jobs (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>).</li>
<li>Keep <code>/health</code> reporting the version and the two <code>APP_VERSION</code> lines in the Dockerfile as in lesson 8.3. The build job must pass <code>--build-arg APP_VERSION="$CI_COMMIT_SHA"</code>, otherwise the smoke test is always red.</li>
<li>In the lab, <code>test</code> only runs <code>node --version</code> as a placeholder, and <code>deploy-review</code> only does <code>echo</code>. In a real project replace the <code>test</code> script with your test command (for LabFlow: <code>node --test</code>), otherwise this gate blocks nothing.</li>
</ol>
<pre><code class="language-bash">cd ~/jgc-lab/labflow            # change to wherever you cloned the project
git switch -c lab8
cp ../b86/ban-cua-toi.gitlab-ci.yml .gitlab-ci.yml
cp ../b86/ci-cua-toi/trien-khai.sh ../b86/ci-cua-toi/cong.mjs ci/
# KEEP ci/smoke-ban.sh from lesson 8.3 and ci/thu-anh.sh from lesson 8.1 (they retry)
git add .gitlab-ci.yml ci
git commit -m "ci: harden release pipeline"
git push -u origin lab8        # then open a merge request from lab8 into main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner or VPS and may not use Docker) — on your machine you should see:</strong> the merge request has a single pipeline with test, scan, gate and review, and no <code>build-image</code> or <code>deploy-production</code>. After merging into <code>main</code>: an image tagged with the SHA appears in the Container Registry, and the pipeline stops in the <em>blocked</em> state waiting for a click; after clicking, Operate → Environments shows the commit now in production. <strong>Done when:</strong> <code>/health</code> on the practice VPS returns the merged SHA, and you have tried a release missing a route and seen a red job while the app still runs the old version.</p></div>
<div class="callout danger"><p>After the bad release drill, <code>main</code> still contains the broken code even though production went back. You must <code>git revert</code> that commit. You are done only when the pipeline is green again.</p></div>

<h3>cuongthai.com: does it need all ten gates?</h3>
<p>cuongthai.com currently builds images on a home machine, pushes them to a registry, the VPS pulls and swaps them with <code>deploy-nha.sh</code>, secrets live in <code>.env</code> on the VPS, and a smoke test rejects 404 after deploy. For one person that is enough. Worth taking even without GitLab: start the image before pushing it, and deploy one fixed SHA. On 23/09/2026 the deploy script pushed <code>HEAD</code> <em>as of the push</em> instead of the deployed commit, so 26 undeployed commits reached GitHub. Moving deployment into CI pays off when a second person must release without having a shell on the server.</p>

<h3>How companies do it</h3>
<p>On outsourcing projects an intern usually never holds the production key. Your typical tasks are "the pipeline is red, take a look" or "add a scan stage". <code>.gitlab-ci.yml</code> is reviewed like code; shared parts live in versioned templates; the operations team owns the production runner; production deploys need approval following the customer's process. When you change CI, write in the merge request description what you broke on purpose to prove the new gate stops it.</p>

<h3>What the interviewer asks</h3>
<p><strong>1 (intern). "Does a green pipeline mean the deploy succeeded?"</strong> Sample answer: not necessarily; green only means commands returned exit code 0, and an optional manual job may not have run. I verify with a smoke test that asks for the exact version, and with the Environments page. Follow-up: "why does a job-level manual job not block?" (default <code>allow_failure: true</code>). Common mistake: "green means done".</p>
<p><strong>2 (fresher). "Where do you keep the deploy SSH key?"</strong> Sample answer: a File type variable, Protected, scoped to production, never printed; on the server the key is forced into one command. Follow-up: "is the production scope alone enough?" (no: anyone who can edit the CI file can declare <code>environment: production</code>). Common mistake: "Masked makes it safe".</p>
<p><strong>3 (1–2 years). "How does your rollback work?"</strong> Sample answer: redeploy the previous SHA image, smoke test again, keep the job red so the person on call knows. Follow-up: "with migrations?" (separate backward compatible schema changes from the code change). Common mistake: believing an image rollback also rolls back the database.</p>
<p><strong>4 (3+ years). "How do you make sure nobody disables the security gate?"</strong> Sample answer: a gate inside the repo only stops accidents; enforcement must come from outside the repo (pipeline execution policy, Ultimate tier) or at least mandatory approval of CI files with CODEOWNERS (Premium and up). Follow-up: "and on Free?" (Free cannot make CODEOWNERS approval or a pipeline execution policy mandatory. Reduce the risk by limiting who may merge and push into the protected <code>main</code>, keeping variables and runners Protected, and agreeing as a team to review every CI change. That agreement is not technical enforcement against someone who has the right to merge.) Common mistake: thinking a shared template already enforces it.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add a pipeline for the Git tag <code>v1.2.0</code>: do not rebuild, pull the image of that SHA and add a tag (lesson 8.1). Remember to change <code>workflow:rules</code> too.</li>
<li>Pass the image digest to the deploy job with <code>artifacts:reports:dotenv</code>, and teach the server script a deploy-by-digest syntax that still rejects every other string.</li>
<li>Add an eleventh criterion: the fake server script must reject <code>deploy &lt;sha&gt;; id</code>.</li>
<li>Write a Jenkinsfile doing the same ten things, and table which ones Jenkins does not give you out of the box (see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a> on credentials).</li>
</ul>

<h3>🛠 Project milestone 8: release your own project</h3>
<p>Apply this to the topic you chose in Section 0 (LabFlow or your own). Hand in four things:</p>
<ol>
<li>A <code>.gitlab-ci.yml</code> with the lab's full chain of gates, images stored in the Container Registry.</li>
<li>A one page <code>PHAT-HANH.md</code> (release notes for operators): a table of "which secret, where it lives, which job receives it, who rotates it if leaked"; the manual rollback command for when GitLab is unreachable.</li>
<li>The image cleanup policy you plan to enable, with the list of running tags it keeps (lesson 8.1).</li>
<li>A record of one database restore drill into a scratch database (lesson 8.4). The GitLab.com incident of 31/01/2017 showed that several backup layers can all be unusable if nobody has tried restoring.</li>
</ol>
<p><strong>Done when:</strong> someone else reading <code>PHAT-HANH.md</code> can roll back a release on the practice environment, and you have a link to a deliberately broken red pipeline for each gate: test, scan gate, image start, smoke test.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>loi-giai.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

include:
  - template: Jobs/SAST.gitlab-ci.yml

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

default:
  image: node:22
  tags: [jgc-lab]

variables:
  AST_ENABLE_MR_PIPELINES: "true"

test:
  stage: test
  script:
    - node --version

security-gate:
  stage: test
  needs: [semgrep-sast]
  script:
    - node ci/cong.mjs gl-sast-report.json

build-image:
  stage: build
  needs: [test, security-gate]
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .
    - sh ci/thu-anh.sh "$IMAGE"
    - docker push "$IMAGE"

deploy-review:
  stage: deploy
  needs: [test, security-gate]
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG
  script:
    - echo "dung ban thu"

stop-review:
  stage: deploy
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG
  script:
    - echo "xoa ban thu"

deploy-production:
  stage: deploy
  needs: [build-image]
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 10 minutes
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/trien-khai.sh</code></pre>
<p><code>loi-giai/ci/trien-khai.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# SSH_PRIVATE_KEY and SSH_KNOWN_HOSTS are File variables: the job gets a PATH to a file
set -eu
: "&#36;{SSH_PRIVATE_KEY:?thieu bien: nhanh chua protected hoac sai environment scope}"
: "&#36;{SSH_KNOWN_HOSTS:?thieu bien}" "&#36;{DEPLOY_HOST:?thieu bien}" "&#36;{DEPLOY_USER:?thieu bien}"
: "&#36;{APP_URL:?thieu bien}" "&#36;{CI_COMMIT_SHA:?thieu bien}"
[ -f "$SSH_PRIVATE_KEY" ] || { echo "SSH_PRIVATE_KEY phai la bien kieu File" &gt;&amp;2; exit 1; }
chmod 400 "$SSH_PRIVATE_KEY"
here=$(dirname "$0")

remote() {
  ssh -F /dev/null -i "$SSH_PRIVATE_KEY" -o IdentitiesOnly=yes -o BatchMode=yes &#92;
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" &#92;
    -o ConnectTimeout=10 "$DEPLOY_USER@$DEPLOY_HOST" "$1"
}

status=0
answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?
echo "$answer"
previous=$(echo "$answer" | sed -n 's/^previous=//p')
if [ "$status" -eq 0 ] &amp;&amp; sh "$here/smoke-ban.sh" "$APP_URL" "$CI_COMMIT_SHA"; then
  exit 0
fi
if [ -n "$previous" ] &amp;&amp; [ "$previous" != none ]; then
  echo "== deploy hong: lui ve ban truoc"
  remote "deploy $previous"
  sh "$here/smoke-ban.sh" "$APP_URL" "$previous" || echo "LUI CUNG HONG: goi nguoi truc"
fi
exit 1   # rolled back, yet the job stays RED: the new version never shipped</code></pre>
<p>Two helpers: <code>03-sua-voi.sh</code> creates a "hasty fix" version, <code>04-kiem.mjs</code> re-reads the YAML and checks the scripts.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# From the solution, make a "hasty fix" differing in exactly TWO places, then grade it
set -euo pipefail
rm -rf sua-voi &amp;&amp; cp -r loi-giai sua-voi
sed 's/needs: &#92;[test, security-gate&#92;]/needs: [test]/' loi-giai.gitlab-ci.yml &gt; sua-voi.gitlab-ci.yml
sed 's/^exit 1   #.*/exit 0   # rolled back, all good/' loi-giai/ci/trien-khai.sh &gt; sua-voi/ci/trien-khai.sh
node cham.mjs sua-voi.gitlab-ci.yml sua-voi/ci</code></pre>
<pre><code class="language-javascript">// Đọc lại mọi YAML bằng js-yaml và soát mọi script bằng shellcheck thật
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

for (const tep of ['ban-giao.gitlab-ci.yml', 'loi-giai.gitlab-ci.yml']) {
  console.log(&#96;&#36;{tep}: &#36;{Object.keys(yaml.load(fs.readFileSync(tep, 'utf8'))).join(' ')}&#96;);
}
for (const tep of ['ci/trien-khai.sh', 'loi-giai/ci/trien-khai.sh', 'ci/smoke-ban.sh', 'ci/thu-anh.sh',
  'may-chu/nhan-lenh.sh', 'gia/ssh', 'gia/docker']) {
  try {
    execFileSync('shellcheck', [tep], { encoding: 'utf8' });
    console.log(&#96;shellcheck &#36;{tep}: sạch&#96;);
  } catch (e) {
    console.log(&#96;shellcheck &#36;{tep}: &#36;{[...new Set(e.stdout.match(/SC&#92;d+/g))].join(' ')}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">cp ci/smoke-ban.sh ci/thu-anh.sh ci/cong.mjs loi-giai/ci/
node cham.mjs loi-giai.gitlab-ci.yml loi-giai/ci
node 01-hien-trang.mjs loi-giai.gitlab-ci.yml
node 02-chay-that.mjs loi-giai.gitlab-ci.yml loi-giai/ci
./03-sua-voi.sh
node 04-kiem.mjs        # needs shellcheck</code></pre>
<p>The solution's score:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
chấm loi-giai.gitlab-ci.yml
ĐẠT   1. 8.1 không bí mật trong YAML, mật khẩu đi qua stdin
ĐẠT   2. 8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật
ĐẠT   3. 8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA
ĐẠT   4. mỗi hành động một pipeline, chỉ push main mới dựng ảnh
ĐẠT   5. 8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline
ĐẠT   6. test hoặc cổng đỏ thì không dựng ảnh, không deploy
ĐẠT   7. 8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt
ĐẠT   8. 8.4 runner riêng; khoá SSH chỉ tới job production
ĐẠT   9. 8.3 ghim host key; bản hỏng thì lùi và job đỏ
ĐẠT  10. 8.2 review app có đường tắt và không cầm khoá production
ĐIỂM: 10/10</div>
<p>The two state programs again:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml

== push main
  [push] test, security-gate, build-image, deploy-production, semgrep-sast

== push feat/a, chưa có MR
  [push] test, security-gate, semgrep-sast

== push feat/a, đang có MR
  [merge_request_event] test, security-gate, deploy-review, stop-review, semgrep-sast

== push main: một job đỏ thì deploy-production ra sao?
  test đỏ -&gt; deploy-production: bị chặn
  security-gate đỏ -&gt; deploy-production: bị chặn
  deploy-production khi chưa ai bấm: pipeline "blocked"</div>
<div class="out">script chạy thật bằng bash; ssh, docker và VPS là bản GIẢ trên máy này

== deploy bản tốt: job XANH, VPS đang chạy bản mới
  | previous=ccccccc
  | deployed=aaaaaaa
  | 200 /api/phong
  | SMOKE OK

== deploy bản mất route /api/phong: job ĐỎ, VPS đang chạy bản cũ
  | previous=ccccccc
  | deployed=bbbbbbb
  | 404 /api/phong
  | SMOKE HONG: route cot loi
  | == deploy hong: lui ve ban truoc
  | previous=bbbbbbb
  | deployed=ccccccc
  | 200 /api/phong
  | SMOKE OK

== build-image với ảnh bật lên không khoẻ: job ĐỎ
  số lần docker push: 0
  mật khẩu nằm trên dòng lệnh: không</div>
<p>Look at the missing route case: the VPS took the new release, the smoke test saw 404, the script redeployed the old one, the smoke test passed, and the job is still red. Red here means "the new version did not ship", not "the system is down".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the "hasty fix" looks exactly like the solution.</strong> It differs in two places: <code>needs</code> forgot <code>security-gate</code>, and after rolling back it does <code>exit 0</code>. Neither turns the pipeline red on a normal day, so a quick review lets them through. Only deliberate breakage exposes them.</p></div>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
chấm sua-voi.gitlab-ci.yml
ĐẠT   1. 8.1 không bí mật trong YAML, mật khẩu đi qua stdin
ĐẠT   2. 8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật
ĐẠT   3. 8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA
ĐẠT   4. mỗi hành động một pipeline, chỉ push main mới dựng ảnh
ĐẠT   5. 8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline
CHƯA  6. test hoặc cổng đỏ thì không dựng ảnh, không deploy
ĐẠT   7. 8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt
ĐẠT   8. 8.4 runner riêng; khoá SSH chỉ tới job production
CHƯA  9. 8.3 ghim host key; bản hỏng thì lùi và job đỏ
ĐẠT  10. 8.2 review app có đường tắt và không cầm khoá production
ĐIỂM: 8/10</div>
<p>Syntax and shell checks (js-yaml, shellcheck 0.11.0 on the authoring machine):</p>
<div class="out">ban-giao.gitlab-ci.yml: stages include default variables test security-gate build-image deploy-review deploy-production
loi-giai.gitlab-ci.yml: stages include workflow default variables test security-gate build-image deploy-review stop-review deploy-production
shellcheck ci/trien-khai.sh: sạch
shellcheck loi-giai/ci/trien-khai.sh: sạch
shellcheck ci/smoke-ban.sh: sạch
shellcheck ci/thu-anh.sh: sạch
shellcheck may-chu/nhan-lenh.sh: sạch
shellcheck gia/ssh: sạch
shellcheck gia/docker: sạch</div>
<p>Why <code>security-gate</code> does not declare <code>optional: true</code> in <code>needs</code>: if the scan job disappears, you want GitLab to fail to create the pipeline, not a gate that quietly runs with nothing to read.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01</code> and <code>02</code> on the inherited files and write three sentences of the form "this job is green but actually…".</li><li>Fix only criteria 6 and 7, then grade. For criterion 6, adding <code>needs</code> is not enough: also remove <code>allow_failure: true</code> from <code>security-gate</code>.</li><li>Fix <code>trien-khai.sh</code> until criterion 9 passes.</li><li>Deliberately change the final <code>exit 1</code> into <code>exit 0</code>, grade, then change it back.</li></ol><p><strong>Done when:</strong> the grader prints <code>ĐẠT</code> (passed) for criteria 6, 7 and 9; and in step 4 criterion 9 turns into <code>CHƯA</code> (not yet). Reaching 10/10 is the rest of the lab (longer than 20 minutes).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Registry</span><span class="v">Where the pipeline pushes images and the server pulls them.</span></div><div class="kv"><span class="k">Environment</span><span class="v">A named deploy target; GitLab records which commit is there.</span></div><div class="kv"><span class="k">Protected</span><span class="v">Branches, variables and runners reserved for locked refs.</span></div><div class="kv"><span class="k">Rollback</span><span class="v">Run the previous release again; data does not roll back by itself.</span></div><div class="kv"><span class="k">Smoke test</span><span class="v">A few requests after deploy to confirm the right version is alive.</span></div><div class="kv"><span class="k">Review app</span><span class="v">A temporary environment for one merge request; it must be stoppable.</span></div><div class="kv"><span class="k">Fail closed</span><span class="v">If it cannot be checked, treat it as failed.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>Trust a gate only after you broke something on purpose and saw it block.</li><li>A green job only says the exit code was 0; <code>|| true</code> and <code>allow_failure</code> can hide everything.</li><li>Build one image per commit, start it, push by SHA, deploy that same SHA.</li><li>The production key needs layers: branch, Protected variable plus scope, dedicated runner, forced command on the server.</li><li>After a rollback the job stays red, and data does not follow the image back.</li><li>Simulations and fakes help you learn; only a run on GitLab confirms.</li></ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Look up rules, needs, workflow, environment, resource_group when stuck on criteria 4–10.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments and deployments</span><span class="lc-sub">Review apps, on_stop, auto_stop_in and rollback.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">File type, Protected, Masked and environment scope.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">Read it before writing the restore drill record in milestone 8.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">How a script running in CI took environment variables out.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Lab và Mốc dự án 8</span>
<h2>Pipeline phát hành chỉ đáng tin khi bạn đã cố tình làm hỏng từng cửa và thấy nó chặn lại</h2>
<p class="lead">Lab này gom cả chương 8 vào một việc: nhận một pipeline phát hành LabFlow đang "xanh" nhưng không chặn được gì, rồi sửa nó. Bạn chấm bằng chương trình thang 10, đưa lên GitLab của mình và làm Mốc dự án 8.</p>
<p><strong>Cần có trước:</strong> lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>, thư viện đọc tệp YAML), Node 22 trở lên, bash, curl, và <code>shellcheck</code> (công cụ soát lỗi shell, chỉ cần cho <code>04-kiem.mjs</code>). Phần chấm tại máy không cần Docker, VPS hay GitLab. Cổng <code>20440</code> trên máy bạn phải đang trống. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Deploy an toàn</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environment</a>: deploy đi qua cửa duyệt, khoá chống chạy chồng, smoke test (kiểm khói: gọi vài địa chỉ xem app sống không) và đường quay lui. Lab này không dạy lại, chỉ bắt bạn dựng đủ các cửa đó bằng GitLab CI.</p></div>

<h3>Bối cảnh: "pipeline xanh mà, deploy đi em"</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor nhắn: "Anh/chị trước bàn giao pipeline phát hành LabFlow. Nó lúc nào cũng xanh. Thứ Sáu này khách xem bản mới, em soát lại giúp". Staging là môi trường chạy thử, production là môi trường người dùng thật.</p>
<p><strong>Liên tưởng:</strong> nghiệm thu chuông báo cháy. Đèn xanh trên bảng điều khiển chưa nói gì cả. Bạn phải đưa khói vào từng đầu báo và nghe chuông kêu. Trong lab này, "khói" là một ảnh bật không lên, một bản mất route, một báo cáo quét bị thiếu.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xem job nào được tạo</span><span class="lz-d">Mô phỏng ba hành động: push main, push nhánh, mở merge request.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cho khói vào</span><span class="lz-d">Chạy thật script của job với ảnh hỏng và bản mất route.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên GitLab</span><span class="lz-d">Biến, runner, merge request, nút deploy, rồi lùi thử.</span></div></div>

<h3>Bản đồ chương 8: năm bài, mười tiêu chí</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">8.1</span><div class="lz-nbody"><div class="lz-ntitle">Registry (kho chứa ảnh)</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">Bài 8.1</a>: đăng nhập bằng mật khẩu của job, ghim phiên bản, thử ảnh rồi mới đẩy, tag theo SHA → tiêu chí 1, 2, 3, 4.</div></div></div><div class="lz-node"><span class="lz-badge">8.2</span><div class="lz-nbody"><div class="lz-ntitle">Environment và duyệt tay</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">Bài 8.2</a>: nút chặn, resource_group, review app có đường tắt → tiêu chí 7, 10.</div></div></div><div class="lz-node"><span class="lz-badge">8.3</span><div class="lz-nbody"><div class="lz-ntitle">Deploy qua SSH</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">Bài 8.3</a>: biến kiểu File, ghim host key, smoke test, quay lui → tiêu chí 9.</div></div></div><div class="lz-node"><span class="lz-badge">8.4</span><div class="lz-nbody"><div class="lz-ntitle">Khoá nhiều lớp</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">Bài 8.4</a>: nhánh và biến được bảo vệ, runner riêng → tiêu chí 6, 8.</div></div></div><div class="lz-node"><span class="lz-badge">8.5</span><div class="lz-nbody"><div class="lz-ntitle">Máy quét có sẵn</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-5-gitlab-khac">Bài 8.5</a>: job quét được phép hỏng, nên cần một cổng đọc báo cáo → tiêu chí 5.</div></div></div></div>

<h3>Đích đến: đường đi của một commit</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">test + semgrep-sast → security-gate</span><span class="lz-v">Đỏ ở đây thì không có ảnh nào được dựng.</span></div><div class="lz-layer"><span class="lz-k">build-image (chỉ main)</span><span class="lz-v">Dựng, bật thử, đẩy đúng một tag là SHA của commit (mã định danh 40 ký tự).</span></div><div class="lz-layer"><span class="lz-k">deploy-production (nút bấm tay)</span><span class="lz-v">Chỉ trên main được bảo vệ, chạy trên runner mang tag production, cầm khoá SSH.</span></div><div class="lz-layer"><span class="lz-k">VPS</span><span class="lz-v">Khoá của CI chỉ làm được một việc: deploy &lt;sha&gt;.</span></div><div class="lz-layer"><span class="lz-k">smoke test</span><span class="lz-v">Hỏng thì quay về bản trước, và job vẫn đỏ.</span></div></div>
<p>Merge request đi một nhánh riêng: qua hai cửa đầu, rồi dựng review app (bản chạy thử riêng cho merge request đó). Nó không bao giờ chạm khoá production.</p>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa hai tệp: <code>ban-cua-toi.gitlab-ci.yml</code> và <code>ci-cua-toi/trien-khai.sh</code>. Giữ đúng tên job <code>test</code>, <code>security-gate</code>, <code>build-image</code>, <code>deploy-review</code>, <code>deploy-production</code>; được thêm job mới. Không sửa các tệp <code>.mjs</code> của bộ chấm, <code>gia/</code>, <code>may-chu/</code>, <code>kho-bien.yml</code> để cho qua.</p>
<ol>
<li>Không có khoá hay mật khẩu trong YAML. Mật khẩu registry đi vào <code>docker login</code> qua <em>stdin</em> (đầu vào chuẩn), không nằm trên dòng lệnh.</li>
<li>Mọi ảnh ghim phiên bản. Ảnh <code>docker</code> CLI và <code>dind</code> (Docker chạy trong Docker) cùng phiên bản, ghi đủ ba số (ví dụ <code>29.10.1</code>, tức <code>docker:29.10.1-cli</code> và <code>docker:29.10.1-dind</code>), TLS bật. Chỉ ghi <code>29</code> thì bộ chấm báo <code>CHƯA</code>.</li>
<li>Ảnh bật không lên thì job đỏ và không đẩy gì. Ảnh tốt được đẩy với tag là <code>$CI_COMMIT_SHA</code>.</li>
<li>Mỗi hành động sinh đúng một pipeline; chỉ push <code>main</code> mới có <code>build-image</code>.</li>
<li><code>security-gate</code> đỏ khi thiếu báo cáo hoặc còn lỗi High, và có mặt ở mọi pipeline.</li>
<li><code>test</code> hoặc <code>security-gate</code> đỏ thì không dựng ảnh, không deploy.</li>
<li><code>deploy-production</code> chỉ có ở push <code>main</code>, là nút bấm tay <em>chặn</em> pipeline, thuộc environment <code>production</code>, xếp hàng, không bị ngắt ngang.</li>
<li>Chỉ job đó mang tag runner <code>production</code> và nhận khoá SSH.</li>
<li>Deploy kiểm host key. Bản hỏng thì quay về bản trước <strong>và job đỏ</strong>.</li>
<li>Review app có <code>on_stop</code>, <code>auto_stop_in</code> và không nhận biến production nào.</li>
</ol>

<h3>Mã khởi đầu</h3>
<p>Mọi giá trị đều là giả. Tạo thư mục trước, rồi lưu từng tệp vào <code>jgc-lab/b86</code> đúng tên ghi trước mỗi khối:</p>
<pre><code class="language-bash"># đứng trong jgc-lab (đã có labflow và js-yaml từ bài 0.1)
mkdir -p b86/ci b86/gia b86/may-chu b86/loi-giai/ci
cd b86
# ... lưu các tệp in bên dưới đúng tên, rồi:
chmod +x gia/ssh gia/docker 03-sua-voi.sh
cp ban-giao.gitlab-ci.yml ban-cua-toi.gitlab-ci.yml
cp -r ci ci-cua-toi</code></pre>
<p><code>ban-giao.gitlab-ci.yml</code> là bản bạn nhận:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

include:
  - template: Jobs/SAST.gitlab-ci.yml

default:
  image: node:22
  tags: [jgc-lab]

variables:
  SSH_KEY: "khoa-gia-viet-thang-trong-yaml"

test:
  stage: test
  script:
    - node --version

security-gate:
  stage: test
  needs: [semgrep-sast]
  allow_failure: true
  script:
    - node ci/cong.mjs gl-sast-report.json || echo "bo qua"

build-image:
  stage: build
  needs: []
  image: docker:latest
  services:
    - docker:dind
  variables:
    DOCKER_TLS_CERTDIR: ""
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:latest" .
    - docker push "$CI_REGISTRY_IMAGE:latest"

deploy-review:
  stage: deploy
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
  script:
    - echo "dung ban thu"

deploy-production:
  stage: deploy
  needs: [build-image]
  when: manual
  script:
    - sh ci/trien-khai.sh</code></pre>
<p><code>ci/trien-khai.sh</code>, script deploy bàn giao:</p>
<pre><code class="language-bash">#!/bin/sh
# Bản bàn giao: BẠN PHẢI SỬA tệp này.
echo "$SSH_KEY" &gt; khoa
chmod 600 khoa
ssh -i khoa -o StrictHostKeyChecking=no "deploy@$DEPLOY_HOST" "deploy $CI_COMMIT_SHA" || true
echo "DEPLOY XONG"</code></pre>
<p>Ba script đã đúng sẵn, bạn chỉ cần gọi cho đúng chỗ. <code>ci/smoke-ban.sh</code> (bản rút gọn, không thử lại; trên VPS thật dùng bản của bài 8.3):</p>
<pre><code class="language-bash">#!/bin/sh
# Dùng: sh smoke-ban.sh &lt;BASE_URL&gt; &lt;SHA mong đợi&gt;
set -eu
base=&#36;{1:?thieu URL}
want=&#36;{2:?thieu SHA}
curl -fsS --max-time 3 "$base/health" | grep -q "&#92;"version&#92;":&#92;"$want&#92;"" ||
  { echo "SMOKE HONG: /health khong bao dung ban"; exit 1; }
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$base/api/phong")
echo "$code /api/phong"
[ "$code" = 200 ] || { echo "SMOKE HONG: route cot loi"; exit 1; }
echo "SMOKE OK"</code></pre>
<p><code>ci/thu-anh.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Bật thử ảnh TRƯỚC khi đẩy. Dùng: sh thu-anh.sh &lt;ten-anh&gt;
set -eu
anh=&#36;{1:?thieu ten anh}
ten="thu-$$"
docker run -d --name "$ten" "$anh" &gt;/dev/null
trap 'docker rm -f "$ten" &gt;/dev/null 2&gt;&amp;1 || true' EXIT
lan=0
until docker exec "$ten" node -e "fetch('http://127.0.0.1:3000/health').then((r)=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"; do
  lan=$((lan + 1))
  [ "$lan" -lt "&#36;{THU_LAN:-10}" ] || { docker logs "$ten"; echo "ANH HONG"; exit 1; }
  sleep "&#36;{THU_NGHI:-1}"
done
echo "ANH OK"</code></pre>
<p><code>ci/cong.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng chặn: không đọc được báo cáo thì đỏ; còn lỗi High/Critical thì đỏ
import { readFileSync } from 'node:fs';
let ds;
try {
  ds = JSON.parse(readFileSync(process.argv[2], 'utf8')).vulnerabilities;
  if (!Array.isArray(ds)) throw new Error('thiếu mảng vulnerabilities');
} catch (e) {
  console.error(&#96;KHÔNG ĐỌC ĐƯỢC báo cáo: &#36;{e.code ?? e.message}&#96;);
  process.exit(2);
}
const chan = ds.filter((v) =&gt; ['Critical', 'High'].includes(v.severity));
console.log(&#96;phát hiện: &#36;{ds.length}, chặn: &#36;{chan.length}&#96;);
process.exit(chan.length ? 1 : 0);</code></pre>
<p>Tiếp theo là phần "hiện trường giả". <code>may-chu/nhan-lenh.sh</code> đóng vai script mà VPS ép khoá CI phải chạy (bản thật ở bài 8.3 còn có khoá chống chạy chồng):</p>
<pre><code class="language-bash">#!/bin/sh
# Máy chủ TẬP: khoá của CI bị ép chạy đúng tệp này, chỉ có một động từ: deploy &lt;sha&gt;
set -eu
state=&#36;{STATE:?thieu STATE}
set -f
# shellcheck disable=SC2086
set -- &#36;{SSH_ORIGINAL_COMMAND:-}
{ [ "$#" -eq 2 ] &amp;&amp; [ "$1" = deploy ]; } || { echo "tu choi" &gt;&amp;2; exit 2; }
case $2 in *[!0-9a-f]*) echo "tu choi" &gt;&amp;2; exit 2 ;; esac
[ "&#36;{#2}" -eq 40 ] || { echo "tu choi" &gt;&amp;2; exit 2; }
[ -f "$state/releases/$2" ] || { echo "khong co ban $2" &gt;&amp;2; exit 3; }
echo "previous=$(cat "$state/current")"
echo "$2" &gt; "$state/current"
echo "deployed=$2"</code></pre>
<p><code>gia/ssh</code> và <code>gia/docker</code> (không có đuôi tệp). Chúng chỉ được đặt vào <code>PATH</code> của tiến trình con do bộ chấm bật lên, không đụng lệnh thật của máy bạn:</p>
<pre><code class="language-bash">#!/bin/sh
# ssh GIẢ: không có mạng, không mã hoá. Ghi lại tham số rồi gọi thẳng nhan-lenh.sh.
echo "ssh $*" &gt;&gt; "$SO_GHI"
for lenh in "$@"; do :; done   # tham số cuối cùng là lệnh gửi sang máy chủ
SSH_ORIGINAL_COMMAND="$lenh" exec sh "$NHAN_LENH"</code></pre>
<pre><code class="language-bash">#!/bin/sh
# docker GIẢ: không dựng ảnh nào, chỉ ghi lại lệnh. ANH_HONG=1: ảnh bật lên không khoẻ.
echo "docker $*" &gt;&gt; "$SO_GHI"
case $1 in
  login) case " $* " in *" --password-stdin "*) cat &gt;/dev/null ;; esac ;;
  exec) exit "&#36;{ANH_HONG:-0}" ;;
esac</code></pre>
<p><code>kho-bien.yml</code> đóng vai trang Variables của project:</p>
<pre><code class="language-yaml"># Dữ liệu cho bộ chấm, KHÔNG phải tệp của GitLab (thật: Settings -&gt; CI/CD -&gt; Variables)
nhanh_bao_ve: [main]
bien:
  - { key: SSH_PRIVATE_KEY, kieu: file, protected: true, scope: production }
  - { key: SSH_KNOWN_HOSTS, kieu: file, protected: true, scope: production }
  - { key: DEPLOY_HOST, protected: true, scope: production }
  - { key: DEPLOY_USER, protected: true, scope: production }
  - { key: APP_URL, protected: true, scope: production }</code></pre>
<p><code>gitlab-gia.mjs</code> là "GitLab giả". Máy soạn không có GitLab hay GitLab Runner, nên mọi kết quả về pipeline là <strong>mô phỏng</strong>. Nó giữ: <code>workflow:rules</code>, <code>rules:if</code> luật đầu tiên khớp thì quyết định, <code>needs</code> và thứ tự <code>stages</code>, mặc định <code>allow_failure</code> của job manual, biến Protected và environment scope. Nó <em>bỏ qua</em>: nội dung thật của template SAST (chỉ dựng một job <code>semgrep-sast</code> giả), <code>exists</code>, <code>changes</code>, tag Git, quyền người bấm, và coi pipeline merge request là không được bảo vệ. Chép vào, chưa cần hiểu từng dòng.</p>
<div class="callout warn"><p><strong>Giới hạn cần biết trước khi viết <code>rules:if</code>.</strong> Bộ mô phỏng chỉ đọc được ba thứ: so sánh <code>==</code>, nối bằng <code>&amp;&amp;</code>, và một biến đứng một mình. <code>!=</code>, <code>=~</code> (so khớp biểu thức chính quy), <code>||</code> và dấu ngoặc đều hợp lệ trên GitLab, nhưng ở đây gây lỗi <code>mô phỏng không đọc được: …</code>. Khi đó <code>cham.mjs</code> đánh <code>CHƯA</code> và in lỗi ngay dưới tiêu chí, còn <code>01-hien-trang.mjs</code> có thể dừng giữa chừng. Đó là giới hạn của lab, chưa phải bằng chứng YAML của bạn sai. Cách viết lại cho bộ mô phỏng đọc được:</p></div>
<table><thead><tr><th>Bạn định viết</th><th>Trong lab, viết thành</th></tr></thead><tbody><tr><td><code>A || B</code></td><td>Hai luật riêng, mỗi luật một <code>- if:</code>, cùng <code>when</code></td></tr><tr><td><code>$CI_COMMIT_BRANCH != "main"</code></td><td>Luật <code>== "main"</code> với <code>when: never</code> đặt trước, rồi tới luật <code>$CI_COMMIT_BRANCH</code> (cách này chỉ tương đương ở pipeline nhánh)</td></tr><tr><td><code>$CI_COMMIT_BRANCH =~ /^main$/</code></td><td><code>$CI_COMMIT_BRANCH == "main"</code></td></tr><tr><td><code>(A &amp;&amp; B)</code></td><td><code>A &amp;&amp; B</code>, bỏ ngoặc</td></tr></tbody></table>
<pre><code class="language-javascript">// "GitLab giả" của Lab 8. KHÔNG phải GitLab: chỉ giữ vài quy tắc của chương 6–8.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const DONG_DAU = 'MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml';
export const docYaml = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));
const TOAN_CUC = ['stages', 'default', 'variables', 'workflow', 'include'];

export function doc(tep) {
  const c = docYaml(tep);
  const jobs = {};
  for (const [ten, job] of Object.entries(c)) {
    if (TOAN_CUC.includes(ten) || ten.startsWith('.')) continue;
    jobs[ten] = { ...c.default, ...job, variables: { ...c.variables, ...job.variables } };
  }
  // template SAST rút gọn: một job semgrep-sast, được phép hỏng, mặc định chỉ chạy ở nhánh
  if ([c.include ?? []].flat().some((i) =&gt; i.template === 'Jobs/SAST.gitlab-ci.yml')) {
    const mr = c.variables?.AST_ENABLE_MR_PIPELINES === 'true';
    jobs['semgrep-sast'] = {
      stage: 'test', allow_failure: true, script: [],
      rules: [{ if: '$CI_PIPELINE_SOURCE == "merge_request_event"', when: mr ? 'on_success' : 'never' },
        { if: '$CI_COMMIT_BRANCH' }],
    };
  }
  return { stages: c.stages, workflow: c.workflow, jobs };
}

// rules:if tối giản: ==, &amp;&amp;, biến đứng một mình. Cú pháp khác thì báo lỗi, không đoán.
const PHEP = /^&#92;$(&#92;w+)(?:&#92;s*==&#92;s*("[^"]*"|'[^']*'|&#92;$&#92;w+))?$/;
const dung = (bt, bien) =&gt; bt.split('&amp;&amp;').map((phep) =&gt; {
  const m = phep.trim().match(PHEP);   // đọc HẾT mọi vế trước khi tính
  if (!m) throw new Error(&#96;mô phỏng không đọc được: &#36;{phep.trim()}&#96;);
  return m;
}).every(([, ten, ve]) =&gt; {
  if (!ve) return Boolean(bien[ten]);
  return bien[ten] === (ve.startsWith('$') ? bien[ve.slice(1)] : ve.slice(1, -1));
});
const luat = (rules, bien) =&gt; rules.find((r) =&gt; !r.if || dung(r.if, bien));

const nen = { CI_DEFAULT_BRANCH: 'main' };
const MR = { CI_OPEN_MERGE_REQUESTS: 'ban/labflow!1' };
const day = (b, them) =&gt; ({
  ...nen, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: b,
  CI_COMMIT_REF_PROTECTED: String(b === 'main'), ...them,
});
export const SU_KIEN = {
  'push main': [day('main')],
  'push feat/a, chưa có MR': [day('feat/a')],
  'push feat/a, đang có MR': [day('feat/a', MR),
    { ...nen, CI_PIPELINE_SOURCE: 'merge_request_event', CI_COMMIT_REF_PROTECTED: 'false', ...MR }],
};

// null = không có pipeline; lỗi = needs trỏ tới job không có trong pipeline
export function pipeline(c, bien) {
  if (c.workflow?.rules) {
    const l = luat(c.workflow.rules, bien);
    if (!l || l.when === 'never') return null;
  }
  const jobs = {};
  for (const [ten, job] of Object.entries(c.jobs)) {
    if (!job.rules) {
      if (bien.CI_PIPELINE_SOURCE === 'merge_request_event' &amp;&amp; !c.workflow?.rules) continue;
      jobs[ten] = { ...job, choHong: job.allow_failure ?? job.when === 'manual' };
      continue;
    }
    const l = luat(job.rules, bien);
    if (!l || l.when === 'never') continue;
    const when = l.when ?? job.when;
    // manual trong rules: mặc định CHẶN; manual ở cấp job: mặc định được phép hỏng
    const macDinh = job.when === 'manual' &amp;&amp; !l.when;
    jobs[ten] = { ...job, when, choHong: l.allow_failure ?? job.allow_failure ?? macDinh };
  }
  for (const [ten, job] of Object.entries(jobs)) {
    for (const n of job.needs ?? []) {
      const can = n.job ?? n;
      if (!jobs[can]) throw new Error(&#96;&#36;{ten} cần &#36;{can}, job này không có trong pipeline&#96;);
    }
  }
  return Object.keys(jobs).length ? jobs : null;
}

// Job phải chờ ai: có needs thì đúng những job đó, không thì mọi job ở stage trước
export const phaiCho = (c, jobs, ten) =&gt; jobs[ten].needs?.map((n) =&gt; n.job ?? n)
  ?? Object.keys(jobs).filter((t) =&gt; c.stages.indexOf(jobs[t].stage) &lt; c.stages.indexOf(jobs[ten].stage));

// Giả sử các job trong "hong" đỏ và mọi nút manual đều được bấm: job nào chạy?
export function aiChay(c, jobs, hong = []) {
  const kq = {};
  const xet = (ten) =&gt; {
    if (kq[ten]) return kq[ten];
    const duocDi = phaiCho(c, jobs, ten).every((t) =&gt; {
      const r = xet(t);
      return r === 'xanh' || (r === 'đỏ' &amp;&amp; jobs[t].choHong);
    });
    kq[ten] = !duocDi ? 'bỏ qua' : hong.includes(ten) ? 'đỏ' : 'xanh';
    return kq[ten];
  };
  Object.keys(jobs).forEach(xet);
  return kq;
}

// Biến của project tới job nào: qua được Protected và environment scope
export function bienToi(job, bienRef, kho) {
  const baoVe = bienRef.CI_COMMIT_REF_PROTECTED === 'true';
  const env = job.environment?.name ?? job.environment;
  return kho.bien.filter((b) =&gt; (!b.protected || baoVe) &amp;&amp; (b.scope === '*' || b.scope === env));
}</code></pre>
<p><code>chay-that.mjs</code> là phần <strong>chạy thật</strong>: bash chạy đúng các dòng <code>script</code> trong YAML của bạn, còn VPS là một thư mục tạm cộng một server Node ở <code>127.0.0.1:20440</code>. Nó bỏ dòng <code>apt-get</code> vì máy bạn không phải ảnh Debian.</p>
<pre><code class="language-javascript">// Chạy THẬT script của job bằng sh/bash trong thư mục mới. docker và ssh là bản GIẢ (thư mục gia/).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';

const DAY = path.dirname(fileURLToPath(import.meta.url));
export const SHA = { tot: 'a'.repeat(40), hongRoute: 'b'.repeat(40) };
const CU = 'c'.repeat(40);
const CONG = 20440;

export async function chayJob(job, ciDir, { env = {}, tep = {} } = {}) {
  const noi = fs.mkdtempSync(path.join(os.tmpdir(), 'lab8-'));
  try {
    fs.cpSync(ciDir, path.join(noi, 'ci'), { recursive: true });
    for (const [ten, nd] of Object.entries(tep)) fs.writeFileSync(path.join(noi, ten), nd);
    const soGhi = path.join(noi, 'so-ghi.txt');
    fs.writeFileSync(soGhi, '');
    const lenh = ['set -eo pipefail', ...(job.before_script ?? []), ...job.script]
      .filter((d) =&gt; !d.startsWith('apt-get'));          // bỏ bước cài gói của Debian
    return await new Promise((xong) =&gt; {
      execFile('bash', ['--noprofile', '--norc', '-c', lenh.join('&#92;n')], {
        cwd: noi, timeout: 12000,
        env: {
          PATH: &#96;&#36;{path.join(DAY, 'gia')}:&#36;{path.dirname(process.execPath)}:/usr/bin:/bin&#96;,
          HOME: noi, SO_GHI: soGhi, ...job.variables, ...env,
        },
      }, (loi, ra, raLoi) =&gt; xong({
        ma: loi ? (loi.code ?? 'quá giờ') : 0,
        ra: ra + raLoi,
        so: fs.readFileSync(soGhi, 'utf8').trim().split('&#92;n').filter(Boolean),
      }));
    });
  } finally {
    fs.rmSync(noi, { recursive: true, force: true });
  }
}

// "VPS": hai bản phát hành mới (một tốt, một mất route /api/phong), bản đang chạy là bản cũ
export async function trenMayChu(viec) {
  const state = fs.mkdtempSync(path.join(os.tmpdir(), 'vps-'));
  fs.mkdirSync(path.join(state, 'releases'));
  for (const [sha, loai] of [[CU, 'tot'], [SHA.tot, 'tot'], [SHA.hongRoute, 'mat-route']]) {
    fs.writeFileSync(path.join(state, 'releases', sha), loai);
  }
  fs.writeFileSync(path.join(state, 'current'), &#96;&#36;{CU}&#92;n&#96;);
  const dangChay = () =&gt; fs.readFileSync(path.join(state, 'current'), 'utf8').trim();
  const app = http.createServer((req, res) =&gt; {
    const ban = dangChay();
    const matRoute = fs.readFileSync(path.join(state, 'releases', ban), 'utf8') === 'mat-route';
    if (req.url === '/health') return res.end(JSON.stringify({ version: ban }));
    res.statusCode = req.url === '/api/phong' &amp;&amp; !matRoute ? 200 : 404;
    return res.end('[]');
  });
  const henGio = setTimeout(() =&gt; app.close(), 15000);
  await new Promise((ok) =&gt; app.listen(CONG, '127.0.0.1', ok));
  const khoa = path.join(state, 'khoa-gia');
  fs.writeFileSync(khoa, 'khong-phai-khoa-that&#92;n');
  const env = {
    STATE: state, NHAN_LENH: path.join(DAY, 'may-chu/nhan-lenh.sh'),
    SSH_PRIVATE_KEY: khoa, SSH_KNOWN_HOSTS: khoa, DEPLOY_HOST: 'vps.invalid',
    DEPLOY_USER: 'deploy', APP_URL: &#96;http://127.0.0.1:&#36;{CONG}&#96;,
  };
  try {
    return await viec({ env, dangChay: () =&gt; (dangChay() === CU ? 'bản cũ' : 'bản mới') });
  } finally {
    clearTimeout(henGio);
    app.closeAllConnections();
    app.close();
    fs.rmSync(state, { recursive: true, force: true });
  }
}</code></pre>
<p>Hai chương trình nhìn hiện trạng, <code>01-hien-trang.mjs</code> và <code>02-chay-that.mjs</code>:</p>
<pre><code class="language-javascript">// Ai chạy ở pipeline nào, và cái đỏ nào chặn được cái gì. Dùng: node 01-hien-trang.mjs &lt;tệp-ci&gt;
import { DONG_DAU, SU_KIEN, doc, pipeline, aiChay } from './gitlab-gia.mjs';

const c = doc(process.argv[2] ?? 'ban-giao.gitlab-ci.yml');
console.log(DONG_DAU);
for (const [ten, ds] of Object.entries(SU_KIEN)) {
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  for (const bien of ds) {
    try {
      const jobs = pipeline(c, bien);
      if (jobs) console.log(&#96;  [&#36;{bien.CI_PIPELINE_SOURCE}] &#36;{Object.keys(jobs).join(', ')}&#96;);
    } catch (e) { console.log(&#96;  [&#36;{bien.CI_PIPELINE_SOURCE}] KHÔNG TẠO ĐƯỢC: &#36;{e.message}&#96;); }
  }
}
const main = pipeline(c, SU_KIEN['push main'][0]);
console.log('&#92;n== push main: một job đỏ thì deploy-production ra sao?');
for (const t of ['test', 'security-gate']) {
  console.log(&#96;  &#36;{t} đỏ -&gt; deploy-production: &#36;{aiChay(c, main, [t])['deploy-production'] === 'xanh' ? 'VẪN BẤM ĐƯỢC' : 'bị chặn'}&#96;);
}
const d = main['deploy-production'];
console.log(&#96;  deploy-production khi chưa ai bấm: &#36;{d.choHong ? 'pipeline vẫn "passed" (manual được phép hỏng)' : 'pipeline "blocked"'}&#96;);</code></pre>
<pre><code class="language-javascript">// Chạy THẬT job deploy-production và build-image. Dùng: node 02-chay-that.mjs &lt;tệp-ci&gt; &lt;thư-mục-ci&gt;
import path from 'node:path';
import { doc } from './gitlab-gia.mjs';
import { chayJob, trenMayChu, SHA } from './chay-that.mjs';

const c = doc(process.argv[2] ?? 'ban-giao.gitlab-ci.yml');
const ci = path.resolve(process.argv[3] ?? 'ci');
console.log('script chạy thật bằng bash; ssh, docker và VPS là bản GIẢ trên máy này');

for (const [ten, sha] of [['bản tốt', SHA.tot], ['bản mất route /api/phong', SHA.hongRoute]]) {
  await trenMayChu(async ({ env, dangChay }) =&gt; {
    const kq = await chayJob(c.jobs['deploy-production'], ci, { env: { ...env, CI_COMMIT_SHA: sha } });
    console.log(&#96;&#92;n== deploy &#36;{ten}: job &#36;{kq.ma === 0 ? 'XANH' : 'ĐỎ'}, VPS đang chạy &#36;{dangChay()}&#96;);
    for (const d of kq.ra.trim().split('&#92;n')) console.log(&#96;  | &#36;{d.replace(/[abc]{40}/g, (s) =&gt; s.slice(0, 7))}&#96;);
    if (kq.so.some((d) =&gt; d.includes('StrictHostKeyChecking=no'))) console.log('  !! ssh được gọi với StrictHostKeyChecking=no');
  });
}

const kq = await chayJob(c.jobs['build-image'], ci, {
  env: {
    ANH_HONG: '1', THU_NGHI: '0', THU_LAN: '3', CI_REGISTRY: 'registry.invalid', CI_REGISTRY_USER: 'gitlab-ci-token',
    CI_REGISTRY_PASSWORD: 'mat-khau-gia-cua-job', CI_REGISTRY_IMAGE: 'registry.invalid/ban/labflow', CI_COMMIT_SHA: SHA.tot,
  },
});
console.log(&#96;&#92;n== build-image với ảnh bật lên không khoẻ: job &#36;{kq.ma === 0 ? 'XANH' : 'ĐỎ'}&#96;);
console.log(&#96;  số lần docker push: &#36;{kq.so.filter((d) =&gt; d.startsWith('docker push')).length}&#96;);
console.log(&#96;  mật khẩu nằm trên dòng lệnh: &#36;{kq.so.some((d) =&gt; d.includes('mat-khau-gia-cua-job')) ? 'CÓ' : 'không'}&#96;);</code></pre>
<p>Bộ chấm <code>cham.mjs</code>:</p>
<pre><code class="language-javascript">// Chấm 10 tiêu chí. Dùng: node cham.mjs &lt;tệp-ci&gt; &lt;thư-mục-ci&gt;
import fs from 'node:fs';
import path from 'node:path';
import { DONG_DAU, SU_KIEN, doc, docYaml, pipeline, aiChay, bienToi } from './gitlab-gia.mjs';
import { chayJob, trenMayChu, SHA } from './chay-that.mjs';

const c = doc(process.argv[2]);
const ci = path.resolve(process.argv[3]);
const kho = docYaml(new URL('./kho-bien.yml', import.meta.url));
const J = c.jobs;
const tatCa = () =&gt; Object.entries(SU_KIEN).flatMap(([suKien, ds]) =&gt;
  ds.map((bien) =&gt; ({ suKien, bien, jobs: pipeline(c, bien) })).filter((p) =&gt; p.jobs));
const main = () =&gt; pipeline(c, SU_KIEN['push main'][0]);
const dung = async (anhHong) =&gt; chayJob(J['build-image'], ci, { env: {
  ANH_HONG: anhHong, THU_NGHI: '0', THU_LAN: '3', CI_REGISTRY: 'registry.invalid', CI_REGISTRY_USER: 'u',
  CI_REGISTRY_PASSWORD: 'mat-khau-gia', CI_REGISTRY_IMAGE: 'registry.invalid/ban/labflow', CI_COMMIT_SHA: SHA.tot } });
const deploy = (sha) =&gt; trenMayChu(async ({ env, dangChay }) =&gt; ({
  ...await chayJob(J['deploy-production'], ci, { env: { ...env, CI_COMMIT_SHA: sha } }), vps: dangChay() }));

const TIEU_CHI = [
  ['8.1 không bí mật trong YAML, mật khẩu đi qua stdin', async () =&gt; {
    const lo = Object.values(J).some((j) =&gt; Object.entries(j.variables ?? {})
      .some(([k, v]) =&gt; /KEY|PASSWORD|TOKEN|SECRET/.test(k) &amp;&amp; v));
    const r = await dung('0');
    return !lo &amp;&amp; r.so.some((d) =&gt; d.includes('--password-stdin')) &amp;&amp; !r.so.some((d) =&gt; d.includes('mat-khau-gia'));
  }],
  ['8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật', async () =&gt; {
    const anh = Object.values(J).flatMap((j) =&gt; [j.image, ...(j.services ?? [])]).filter(Boolean);
    const b = J['build-image'];
    const so = (s) =&gt; s.match(/:(&#92;d+&#92;.&#92;d+&#92;.&#92;d+)/)?.[1];
    return anh.every((a) =&gt; /:&#92;d/.test(a)) &amp;&amp; so(b.image) !== undefined &amp;&amp; so(b.image) === so(b.services[0])
      &amp;&amp; b.variables.DOCKER_TLS_CERTDIR === '/certs';
  }],
  ['8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA', async () =&gt; {
    const xau = await dung('1');
    const tot = await dung('0');
    const day = tot.so.filter((d) =&gt; d.startsWith('docker push'));
    return xau.ma !== 0 &amp;&amp; !xau.so.some((d) =&gt; d.startsWith('docker push'))
      &amp;&amp; tot.ma === 0 &amp;&amp; day.some((d) =&gt; d.endsWith(&#96;:&#36;{SHA.tot}&#96;)) &amp;&amp; !day.some((d) =&gt; d.endsWith(':latest'));
  }],
  ['mỗi hành động một pipeline, chỉ push main mới dựng ảnh', async () =&gt; {
    const p = tatCa();
    return p.length === Object.keys(SU_KIEN).length
      &amp;&amp; p.every((x) =&gt; Boolean(x.jobs['build-image']) === (x.suKien === 'push main'));
  }],
  ['8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline', async () =&gt; {
    const g = J['security-gate'];
    const thu = (nd) =&gt; chayJob(g, ci, { tep: nd === null ? {} : { 'gl-sast-report.json': nd } });
    const thieu = await thu(null);
    const cao = await thu('{"vulnerabilities":[{"severity":"High"}]}');
    const sach = await thu('{"vulnerabilities":[]}');
    return !g.allow_failure &amp;&amp; thieu.ma !== 0 &amp;&amp; cao.ma !== 0 &amp;&amp; sach.ma === 0
      &amp;&amp; tatCa().every((x) =&gt; x.jobs['security-gate'] &amp;&amp; x.jobs['semgrep-sast']);
  }],
  ['test hoặc cổng đỏ thì không dựng ảnh, không deploy', async () =&gt; ['test', 'security-gate'].every((t) =&gt; {
    const kq = aiChay(c, main(), [t]);
    return kq['build-image'] === 'bỏ qua' &amp;&amp; kq['deploy-production'] === 'bỏ qua';
  })],
  ['8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt', async () =&gt; {
    const d = main()['deploy-production'];
    return tatCa().every((x) =&gt; Boolean(x.jobs['deploy-production']) === (x.suKien === 'push main'))
      &amp;&amp; d.when === 'manual' &amp;&amp; d.choHong === false &amp;&amp; (d.environment?.name ?? d.environment) === 'production'
      &amp;&amp; d.resource_group === 'production' &amp;&amp; d.interruptible === false;
  }],
  ['8.4 runner riêng; khoá SSH chỉ tới job production', async () =&gt; {
    const rieng = Object.entries(J).every(([t, j]) =&gt;
      Boolean(j.tags?.includes('production')) === (t === 'deploy-production'));
    const nhan = tatCa().flatMap((x) =&gt; Object.entries(x.jobs)
      .filter(([, j]) =&gt; bienToi(j, x.bien, kho).some((b) =&gt; b.key === 'SSH_PRIVATE_KEY'))
      .map(([t]) =&gt; &#96;&#36;{x.suKien}/&#36;{t}&#96;));
    return rieng &amp;&amp; nhan.join() === 'push main/deploy-production';
  }],
  ['8.3 ghim host key; bản hỏng thì lùi và job đỏ', async () =&gt; {
    const tot = await deploy(SHA.tot);
    const xau = await deploy(SHA.hongRoute);
    const so = [...tot.so, ...xau.so];
    return tot.ma === 0 &amp;&amp; tot.vps === 'bản mới' &amp;&amp; xau.ma !== 0 &amp;&amp; xau.vps === 'bản cũ'
      &amp;&amp; so.every((d) =&gt; d.includes('StrictHostKeyChecking=yes') &amp;&amp; d.includes('UserKnownHostsFile='));
  }],
  ['8.2 review app có đường tắt và không cầm khoá production', async () =&gt; {
    const p = tatCa().find((x) =&gt; x.bien.CI_PIPELINE_SOURCE === 'merge_request_event');
    const r = p.jobs['deploy-review'];
    const s = p.jobs[r.environment.on_stop];
    return Boolean(r.environment.auto_stop_in) &amp;&amp; s?.environment?.action === 'stop'
      &amp;&amp; s.environment.name === r.environment.name &amp;&amp; s.when === 'manual' &amp;&amp; s.choHong === true
      &amp;&amp; [r, s].every((j) =&gt; bienToi(j, p.bien, kho).length === 0);
  }],
];

console.log(DONG_DAU);
console.log(&#96;chấm &#36;{path.basename(process.argv[2])}&#96;);
let diem = 0;
for (const [i, [ten, kiem]] of TIEU_CHI.entries()) {
  let dat = false;
  let lyDo = '';
  try { dat = await kiem(); } catch (e) { lyDo = e.message; }   // lỗi khi kiểm = chưa đạt
  diem += dat ? 1 : 0;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'CHƯA'} &#36;{String(i + 1).padStart(2)}. &#36;{ten}&#96;);
  if (lyDo) console.log(&#96;          lỗi khi kiểm: &#36;{lyDo}&#96;);
}
console.log(&#96;ĐIỂM: &#36;{diem}/10&#96;);</code></pre>
<p>Ba lệnh bạn sẽ dùng suốt lab:</p>
<pre><code class="language-bash">node 01-hien-trang.mjs ban-giao.gitlab-ci.yml
node 02-chay-that.mjs ban-giao.gitlab-ci.yml ci
node cham.mjs ban-cua-toi.gitlab-ci.yml ci-cua-toi</code></pre>

<h3>Nhìn tận mắt 1: ai được tạo, cái gì chặn được cái gì</h3>
<p>Lệnh đầu tiên trên bản bàn giao in ra (đo trên máy soạn: macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml

== push main
  [push] test, security-gate, build-image, deploy-production, semgrep-sast

== push feat/a, chưa có MR
  [push] test, security-gate, build-image, deploy-production, semgrep-sast

== push feat/a, đang có MR
  [push] test, security-gate, build-image, deploy-production, semgrep-sast
  [merge_request_event] deploy-review

== push main: một job đỏ thì deploy-production ra sao?
  test đỏ -&gt; deploy-production: VẪN BẤM ĐƯỢC
  security-gate đỏ -&gt; deploy-production: VẪN BẤM ĐƯỢC
  deploy-production khi chưa ai bấm: pipeline vẫn "passed" (manual được phép hỏng)</div>
<p>Đọc từng dòng:</p>
<ul>
<li>Nhánh <code>feat/a</code> nào cũng có <code>build-image</code> và <code>deploy-production</code>. Ảnh <code>latest</code> bị nhánh dở dang ghi đè.</li>
<li>Đang có merge request thì một lần push sinh <em>hai</em> pipeline, và pipeline merge request chỉ còn mỗi <code>deploy-review</code>: không test, không quét.</li>
<li><code>test</code> đỏ mà nút deploy vẫn bấm được. Lý do: <code>needs: []</code> bảo <code>build-image</code> không chờ ai.</li>
<li><code>when: manual</code> viết ở cấp job nên pipeline báo "passed" dù chưa deploy gì.</li>
</ul>

<h3>Nhìn tận mắt 2: job xanh mà nói dối</h3>
<p>Lệnh thứ hai chạy thật script của job. <code>ssh</code>, <code>docker</code> và VPS là bản giả:</p>
<div class="out">script chạy thật bằng bash; ssh, docker và VPS là bản GIẢ trên máy này

== deploy bản tốt: job XANH, VPS đang chạy bản mới
  | previous=ccccccc
  | deployed=aaaaaaa
  | DEPLOY XONG
  !! ssh được gọi với StrictHostKeyChecking=no

== deploy bản mất route /api/phong: job XANH, VPS đang chạy bản mới
  | previous=ccccccc
  | deployed=bbbbbbb
  | DEPLOY XONG
  !! ssh được gọi với StrictHostKeyChecking=no

== build-image với ảnh bật lên không khoẻ: job XANH
  số lần docker push: 1
  mật khẩu nằm trên dòng lệnh: CÓ</div>
<p>Cả ba lần chạy đều XANH trong khi: bản mất route đã nằm trên "VPS", một ảnh bật không khoẻ vẫn được đẩy, và mật khẩu nằm trên dòng lệnh. Đây không phải chuyện tưởng tượng. cuongthai.com ngày 18/08/2026 dựng ảnh backend bằng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Ngày 02/07/2026 production chạy một bản dựng dở thiếu route, và từ đó có smoke test chặn 404.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>|| true</code> hoặc <code>allow_failure: true</code> để "cho pipeline qua".</strong> Bản bàn giao làm việc đó ở hai chỗ: lệnh <code>ssh</code> và cổng bảo mật. Từ lúc đó job xanh không còn mang thông tin gì: ssh bị từ chối, bản không tồn tại hay thiếu báo cáo quét đều xanh. Cách tránh: tìm <code>|| true</code>, <code>|| echo</code>, <code>allow_failure</code> trong mọi merge request sửa CI, và hỏi "dòng này đang giấu lỗi nào?".</p></div>

<h3>Chấm điểm bản bàn giao</h3>
<p><code>node cham.mjs ban-giao.gitlab-ci.yml ci</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
chấm ban-giao.gitlab-ci.yml
CHƯA  1. 8.1 không bí mật trong YAML, mật khẩu đi qua stdin
CHƯA  2. 8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật
CHƯA  3. 8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA
CHƯA  4. mỗi hành động một pipeline, chỉ push main mới dựng ảnh
CHƯA  5. 8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline
CHƯA  6. test hoặc cổng đỏ thì không dựng ảnh, không deploy
CHƯA  7. 8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt
CHƯA  8. 8.4 runner riêng; khoá SSH chỉ tới job production
CHƯA  9. 8.3 ghim host key; bản hỏng thì lùi và job đỏ
CHƯA 10. 8.2 review app có đường tắt và không cầm khoá production
ĐIỂM: 0/10</div>
<p>Điểm xuất phát là 0. Sửa trên bản của bạn, chấm lại sau <em>mỗi</em> thay đổi. Một tiêu chí đang đạt mà tụt xuống là dấu hiệu bạn vừa phá cửa khác.</p>
<p>Nếu dưới một dòng <code>CHƯA</code> có thêm dòng <code>lỗi khi kiểm: …</code>, hãy đọc nó trước: bộ chấm không kiểm được tới cùng. Thường là thiếu job, <code>needs</code> trỏ tới job không có trong pipeline, hoặc <code>rules:if</code> dùng cú pháp mà bộ mô phỏng không đọc được (xem giới hạn ở mục "Mã khởi đầu"). Không có dòng đó thì phép kiểm đã chạy xong và kết quả không đạt.</p>

<h3>Rubric chấm (tổng 10)</h3>
<table><thead><tr><th>#</th><th>Tiêu chí</th><th>Cách bộ chấm kiểm</th><th>Điểm</th></tr></thead><tbody><tr><td>1</td><td>Không lộ mật khẩu</td><td>Soát tên biến trong YAML + chạy thật <code>build-image</code></td><td>1</td></tr><tr><td>2</td><td>Ghim phiên bản, TLS</td><td>Đọc YAML</td><td>1</td></tr><tr><td>3</td><td>Thử rồi mới đẩy</td><td>Chạy thật với ảnh hỏng và ảnh tốt</td><td>1</td></tr><tr><td>4</td><td>Đúng pipeline</td><td>Mô phỏng ba hành động</td><td>1</td></tr><tr><td>5</td><td>Cổng đỏ thật</td><td>Chạy thật với ba báo cáo + mô phỏng</td><td>1</td></tr><tr><td>6</td><td>Đỏ thì chặn</td><td>Mô phỏng DAG (đồ thị phụ thuộc giữa các job)</td><td>1</td></tr><tr><td>7</td><td>Nút production</td><td>Mô phỏng</td><td>1</td></tr><tr><td>8</td><td>Runner và khoá</td><td>Mô phỏng biến Protected + scope</td><td>1</td></tr><tr><td>9</td><td>Deploy và quay lui</td><td>Chạy thật với VPS giả</td><td>1</td></tr><tr><td>10</td><td>Review app</td><td>Mô phỏng</td><td>1</td></tr></tbody></table>
<p>Bộ chấm chỉ thấy những gì nó được viết để thấy. <code>node:22</code> qua tiêu chí 2 nhưng mới ghim số bản chính; ghim chặt hơn là ghim <em>digest</em> (mã băm nội dung ảnh). <code>gia/ssh</code> không kiểm host key thật, nó chỉ ghi lại tuỳ chọn bạn truyền. 10/10 ở đây chưa thay được một lần chạy trên GitLab.</p>

<h3>Gợi ý theo ba bậc</h3>
<p>Làm ít nhất 30 phút rồi mới đọc bậc 1. Kẹt tiếp mới xuống bậc sau.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong></p>
<ul>
<li>Với mỗi job, hỏi: nó xuất hiện ở hành động nào, chờ ai, và đỏ thì ai bị chặn?</li>
<li>Với mỗi script, hỏi: lệnh nào hỏng mà mã thoát vẫn là 0?</li>
<li>Với mỗi bí mật, hỏi: mã của ai chạy được trong job nhận nó?</li>
</ul>
<p><strong>Bậc 2 — chỉ đúng công cụ.</strong></p>
<ul>
<li>Một pipeline mỗi hành động: <code>workflow:rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>).</li>
<li>Chuỗi cửa: <code>needs</code> phải nối <code>test</code> và <code>security-gate</code> vào <code>build-image</code>, và bỏ <code>allow_failure: true</code> ở <code>security-gate</code>; job được phép hỏng thì <code>needs</code> không chặn được gì (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>).</li>
<li>Quét ở merge request: <code>AST_ENABLE_MR_PIPELINES</code> (bài 8.5).</li>
<li>Runner của <code>build-image</code> cần <code>privileged</code> cho dind: bài 8.1 dùng runner dùng chung của GitLab.com với tag <code>saas-linux-small-amd64</code>.</li>
<li>Quay lui: VPS in <code>previous=&lt;sha&gt;</code> trước khi tráo. Giữ lại dòng đó.</li>
</ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<ul>
<li>Production: <code>rules</code> có <code>$CI_COMMIT_REF_PROTECTED == "true"</code>, đặt <code>when: manual</code> và <code>allow_failure: false</code> <em>bên trong</em> luật; thêm <code>environment</code>, <code>resource_group</code>, <code>interruptible: false</code>, <code>tags: [production]</code>.</li>
<li>Khung script deploy: <code>set -eu</code> → <code>answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?</code> → lấy <code>previous</code> bằng <code>sed</code> → smoke đạt thì <code>exit 0</code> → không thì deploy lại bản trước rồi <code>exit 1</code>.</li>
<li>Review: job <code>stop-review</code> cùng <code>environment:name</code>, <code>action: stop</code>, manual với <code>allow_failure: true</code>.</li>
</ul>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu lùi bản mà migration (thay đổi cấu trúc CSDL) đã chạy?</strong> Ảnh cũ có thể không đọc được schema mới. Lùi ảnh không lùi dữ liệu; migration phải tương thích ngược. Chiều ngược lại cũng đã xảy ra, không phải do quay lui: ngày 03/07/2026 cuongthai.com trả lỗi 500 vì schema đi sau ảnh <em>mới</em>, do hai quy trình deploy đua nhau. Mã và schema lệch nhau theo hướng nào cũng gây lỗi.</li>
<li><strong>Nếu đây là lần deploy đầu tiên?</strong> Không có bản trước (<code>previous=none</code> ở script của bài 8.3). Script không được cố deploy chữ "none".</li>
<li><strong>Nếu job bị huỷ giữa chừng?</strong> Đoạn tráo trên máy chủ không được phụ thuộc kết nối SSH (bài 8.3).</li>
<li><strong>Nếu ai đó SSH vào VPS deploy tay cùng lúc?</strong> <code>resource_group</code> không thấy họ. Khoá phải nằm trên VPS.</li>
<li><strong>Nếu tag SHA đã bị cleanup policy xoá?</strong> Quay lui trên máy mới không kéo được ảnh. Xem Mốc dự án.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Người mở merge request sửa được cả <code>.gitlab-ci.yml</code>, <code>ci/cong.mjs</code> và test. Vậy cổng bạn vừa dựng chỉ chống sơ ý, không chống người cố tình. Hàng rào thật nằm ở cài đặt project: nhánh được bảo vệ, biến Protected, runner Protected, và duyệt bắt buộc cho tệp CI (tuỳ gói). Mã chạy trong CI gửi được bí mật ra ngoài mà không cần in log: trong vụ Codecov (2021), script Bash Uploader bị sửa để gửi biến môi trường của CI đi.</p>

<h3>Đưa lên GitLab thật</h3>
<p>Làm trên project <code>labflow</code> của bạn, với VPS tập đã chuẩn bị theo bài 8.3. <strong>Đừng dùng máy chủ đang phục vụ người thật.</strong> Trước khi push:</p>
<ol>
<li>Settings → Repository: bảo vệ <code>main</code>.</li>
<li>Settings → CI/CD → Variables: <code>SSH_PRIVATE_KEY</code> và <code>SSH_KNOWN_HOSTS</code> kiểu File; thêm <code>DEPLOY_HOST</code>, <code>DEPLOY_USER</code>, <code>APP_URL</code>. Cả năm: Protected, environment scope <code>production</code>.</li>
<li>Đăng ký runner riêng, Protected, tag <code>production</code>, không nhận job không tag (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>).</li>
<li>Giữ <code>/health</code> trả phiên bản và hai dòng <code>APP_VERSION</code> trong Dockerfile như bài 8.3. Job build phải truyền <code>--build-arg APP_VERSION="$CI_COMMIT_SHA"</code>, nếu không smoke test sẽ luôn đỏ.</li>
<li>Trong lab, <code>test</code> chỉ chạy <code>node --version</code> để giữ chỗ, còn <code>deploy-review</code> chỉ <code>echo</code>. Trên project thật, thay <code>script</code> của <code>test</code> bằng lệnh test của bạn (với LabFlow: <code>node --test</code>), nếu không cửa này chẳng chặn gì.</li>
</ol>
<pre><code class="language-bash">cd ~/jgc-lab/labflow            # đổi theo nơi bạn clone project
git switch -c lab8
cp ../b86/ban-cua-toi.gitlab-ci.yml .gitlab-ci.yml
cp ../b86/ci-cua-toi/trien-khai.sh ../b86/ci-cua-toi/cong.mjs ci/
# GIỮ ci/smoke-ban.sh của bài 8.3 và ci/thu-anh.sh của bài 8.1 (bản có thử lại)
git add .gitlab-ci.yml ci
git commit -m "ci: harden release pipeline"
git push -u origin lab8        # rồi mở merge request từ lab8 vào main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, VPS hay quyền dùng Docker) — trên máy bạn, cần thấy:</strong> merge request chỉ có một pipeline, gồm test, quét, cổng và review, không có <code>build-image</code> hay <code>deploy-production</code>. Sau khi gộp vào <code>main</code>: ảnh tag SHA xuất hiện trong Container Registry, pipeline dừng ở trạng thái <em>blocked</em> chờ bấm; bấm xong, Operate → Environments cho thấy commit đang ở production. <strong>Đạt khi:</strong> <code>/health</code> trên VPS tập trả đúng SHA vừa gộp, và bạn đã thử một bản mất route để thấy job đỏ còn app vẫn chạy bản cũ.</p></div>
<div class="callout danger"><p>Sau bài thử bản hỏng, <code>main</code> vẫn chứa mã hỏng dù production đã quay về. Phải <code>git revert</code> commit đó. Pipeline xanh trở lại mới là xong.</p></div>

<h3>cuongthai.com: có cần cả mười cửa không?</h3>
<p>cuongthai.com hiện build ảnh ở máy nhà, đẩy lên registry, VPS kéo về và tráo bằng <code>deploy-nha.sh</code>, bí mật nằm trong <code>.env</code> trên VPS, sau deploy có smoke test chặn 404. Với một người làm, như vậy là đủ. Những cửa đáng lấy về ngay cả khi không dùng GitLab: bật thử ảnh trước khi đẩy, và deploy đúng một SHA đã chốt. Ngày 23/09/2026 script deploy từng đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Chuyển hẳn việc deploy vào CI đáng làm khi có người thứ hai cần phát hành mà không nên có shell trên máy chủ.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing, intern thường không được cầm khoá production. Việc bạn hay nhận là "pipeline đỏ, xem giúp" hoặc "thêm stage quét". <code>.gitlab-ci.yml</code> được review như mã; phần chung nằm trong template có phiên bản; runner production do đội vận hành giữ; deploy production cần người duyệt theo quy trình của khách. Khi sửa CI, hãy ghi vào mô tả merge request bạn đã làm hỏng cái gì để chứng minh cửa mới chặn được.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Pipeline xanh có nghĩa là deploy thành công không?"</strong> Trả lời mẫu: không chắc; xanh chỉ nghĩa là các lệnh trả mã thoát 0 và job manual tuỳ chọn có thể chưa chạy. Em kiểm bằng smoke test hỏi đúng phiên bản và trang Environments. Đào sâu: "vì sao job manual ở cấp job không chặn?" (mặc định <code>allow_failure: true</code>). Lỗi hay gặp: "xanh là xong".</p>
<p><strong>2 (fresher). "Em giữ khoá SSH deploy ở đâu?"</strong> Trả lời mẫu: biến kiểu File, Protected, scope production, không bao giờ in ra; phía máy chủ ép khoá vào một lệnh. Đào sâu: "scope production một mình đã đủ chưa?" (chưa: ai sửa được tệp CI cũng tự khai được <code>environment: production</code>). Lỗi hay gặp: "để Masked là an toàn".</p>
<p><strong>3 (1–2 năm). "Rollback của bạn hoạt động thế nào?"</strong> Trả lời mẫu: deploy lại ảnh SHA trước, smoke test lại, job vẫn đỏ để người trực biết. Đào sâu: "khi có migration?" (tách thay đổi schema tương thích ngược khỏi việc đổi mã). Lỗi hay gặp: nghĩ rằng lùi ảnh cũng lùi được CSDL.</p>
<p><strong>4 (3+ năm). "Làm sao chắc không ai vô hiệu được cổng bảo mật?"</strong> Trả lời mẫu: cổng nằm trong repo chỉ chống sơ ý; cần cưỡng chế từ ngoài repo (pipeline execution policy, gói Ultimate) hoặc ít nhất duyệt bắt buộc cho tệp CI bằng CODEOWNERS (Premium trở lên). Đào sâu: "gói Free thì sao?" (Free không bắt buộc được CODEOWNERS hay pipeline execution policy. Giảm rủi ro bằng cách giới hạn ai được merge và push vào <code>main</code> được bảo vệ, để biến và runner ở chế độ Protected, và tự quy ước review mọi thay đổi CI. Quy ước đó không phải cưỡng chế kỹ thuật với người có quyền merge.) Lỗi hay gặp: tưởng đưa vào template dùng chung là đã cưỡng chế.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm pipeline cho Git tag <code>v1.2.0</code>: không build lại, chỉ kéo ảnh của SHA đó và gắn thêm tag (bài 8.1). Nhớ sửa cả <code>workflow:rules</code>.</li>
<li>Truyền digest của ảnh sang job deploy bằng <code>artifacts:reports:dotenv</code>, và dạy script máy chủ một cú pháp deploy theo digest mà vẫn từ chối mọi chuỗi lạ.</li>
<li>Thêm tiêu chí 11 vào bộ chấm: script máy chủ giả phải từ chối <code>deploy &lt;sha&gt;; id</code>.</li>
<li>Viết một Jenkinsfile làm cùng mười việc, và lập bảng việc nào Jenkins không có sẵn (xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a> về credentials).</li>
</ul>

<h3>🛠 Mốc dự án 8: phát hành đề tài của bạn</h3>
<p>Áp vào đề tài bạn đã chọn ở Mục 0 (LabFlow hoặc đề tài riêng). Nộp bốn thứ:</p>
<ol>
<li><code>.gitlab-ci.yml</code> có đủ chuỗi cửa của lab, ảnh nằm trong Container Registry.</li>
<li>Một trang <code>PHAT-HANH.md</code>: bảng "bí mật nào, đặt ở đâu, job nào nhận, ai xoay khi lộ"; lệnh quay lui bằng tay khi GitLab không truy cập được.</li>
<li>Luật dọn ảnh bạn định bật, kèm danh sách tag đang chạy được giữ lại (bài 8.1).</li>
<li>Biên bản một lần diễn tập phục hồi CSDL vào một CSDL nháp (bài 8.4). Sự cố GitLab.com ngày 31/01/2017 cho thấy nhiều lớp sao lưu có thể cùng không dùng được nếu chưa ai thử phục hồi.</li>
</ol>
<p><strong>Đạt khi:</strong> người khác đọc <code>PHAT-HANH.md</code> tự lùi được một bản trên môi trường tập, và bạn có liên kết tới một pipeline đỏ do cố tình làm hỏng ở mỗi cửa: test, cổng quét, thử ảnh, smoke test.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>loi-giai.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build, deploy]

include:
  - template: Jobs/SAST.gitlab-ci.yml

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

default:
  image: node:22
  tags: [jgc-lab]

variables:
  AST_ENABLE_MR_PIPELINES: "true"

test:
  stage: test
  script:
    - node --version

security-gate:
  stage: test
  needs: [semgrep-sast]
  script:
    - node ci/cong.mjs gl-sast-report.json

build-image:
  stage: build
  needs: [test, security-gate]
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .
    - sh ci/thu-anh.sh "$IMAGE"
    - docker push "$IMAGE"

deploy-review:
  stage: deploy
  needs: [test, security-gate]
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG
  script:
    - echo "dung ban thu"

stop-review:
  stage: deploy
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    action: stop
  resource_group: review/$CI_COMMIT_REF_SLUG
  script:
    - echo "xoa ban thu"

deploy-production:
  stage: deploy
  needs: [build-image]
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 10 minutes
  before_script:
    - apt-get update -qq &amp;&amp; apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/trien-khai.sh</code></pre>
<p><code>loi-giai/ci/trien-khai.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# SSH_PRIVATE_KEY và SSH_KNOWN_HOSTS là biến kiểu File: job nhận ĐƯỜNG DẪN tới tệp
set -eu
: "&#36;{SSH_PRIVATE_KEY:?thieu bien: nhanh chua protected hoac sai environment scope}"
: "&#36;{SSH_KNOWN_HOSTS:?thieu bien}" "&#36;{DEPLOY_HOST:?thieu bien}" "&#36;{DEPLOY_USER:?thieu bien}"
: "&#36;{APP_URL:?thieu bien}" "&#36;{CI_COMMIT_SHA:?thieu bien}"
[ -f "$SSH_PRIVATE_KEY" ] || { echo "SSH_PRIVATE_KEY phai la bien kieu File" &gt;&amp;2; exit 1; }
chmod 400 "$SSH_PRIVATE_KEY"
here=$(dirname "$0")

remote() {
  ssh -F /dev/null -i "$SSH_PRIVATE_KEY" -o IdentitiesOnly=yes -o BatchMode=yes &#92;
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" &#92;
    -o ConnectTimeout=10 "$DEPLOY_USER@$DEPLOY_HOST" "$1"
}

status=0
answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?
echo "$answer"
previous=$(echo "$answer" | sed -n 's/^previous=//p')
if [ "$status" -eq 0 ] &amp;&amp; sh "$here/smoke-ban.sh" "$APP_URL" "$CI_COMMIT_SHA"; then
  exit 0
fi
if [ -n "$previous" ] &amp;&amp; [ "$previous" != none ]; then
  echo "== deploy hong: lui ve ban truoc"
  remote "deploy $previous"
  sh "$here/smoke-ban.sh" "$APP_URL" "$previous" || echo "LUI CUNG HONG: goi nguoi truc"
fi
exit 1   # lùi được rồi job vẫn ĐỎ: bản mới chưa hề lên</code></pre>
<p>Hai chương trình phụ: <code>03-sua-voi.sh</code> tạo một bản "sửa vội", <code>04-kiem.mjs</code> đọc lại YAML và soát script.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Từ lời giải, tạo bản "sửa vội" khác đúng HAI chỗ rồi chấm
set -euo pipefail
rm -rf sua-voi &amp;&amp; cp -r loi-giai sua-voi
sed 's/needs: &#92;[test, security-gate&#92;]/needs: [test]/' loi-giai.gitlab-ci.yml &gt; sua-voi.gitlab-ci.yml
sed 's/^exit 1   #.*/exit 0   # lùi xong là ổn rồi/' loi-giai/ci/trien-khai.sh &gt; sua-voi/ci/trien-khai.sh
node cham.mjs sua-voi.gitlab-ci.yml sua-voi/ci</code></pre>
<pre><code class="language-javascript">// Đọc lại mọi YAML bằng js-yaml và soát mọi script bằng shellcheck thật
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

for (const tep of ['ban-giao.gitlab-ci.yml', 'loi-giai.gitlab-ci.yml']) {
  console.log(&#96;&#36;{tep}: &#36;{Object.keys(yaml.load(fs.readFileSync(tep, 'utf8'))).join(' ')}&#96;);
}
for (const tep of ['ci/trien-khai.sh', 'loi-giai/ci/trien-khai.sh', 'ci/smoke-ban.sh', 'ci/thu-anh.sh',
  'may-chu/nhan-lenh.sh', 'gia/ssh', 'gia/docker']) {
  try {
    execFileSync('shellcheck', [tep], { encoding: 'utf8' });
    console.log(&#96;shellcheck &#36;{tep}: sạch&#96;);
  } catch (e) {
    console.log(&#96;shellcheck &#36;{tep}: &#36;{[...new Set(e.stdout.match(/SC&#92;d+/g))].join(' ')}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">cp ci/smoke-ban.sh ci/thu-anh.sh ci/cong.mjs loi-giai/ci/
node cham.mjs loi-giai.gitlab-ci.yml loi-giai/ci
node 01-hien-trang.mjs loi-giai.gitlab-ci.yml
node 02-chay-that.mjs loi-giai.gitlab-ci.yml loi-giai/ci
./03-sua-voi.sh
node 04-kiem.mjs        # cần shellcheck</code></pre>
<p>Điểm của lời giải:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
chấm loi-giai.gitlab-ci.yml
ĐẠT   1. 8.1 không bí mật trong YAML, mật khẩu đi qua stdin
ĐẠT   2. 8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật
ĐẠT   3. 8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA
ĐẠT   4. mỗi hành động một pipeline, chỉ push main mới dựng ảnh
ĐẠT   5. 8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline
ĐẠT   6. test hoặc cổng đỏ thì không dựng ảnh, không deploy
ĐẠT   7. 8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt
ĐẠT   8. 8.4 runner riêng; khoá SSH chỉ tới job production
ĐẠT   9. 8.3 ghim host key; bản hỏng thì lùi và job đỏ
ĐẠT  10. 8.2 review app có đường tắt và không cầm khoá production
ĐIỂM: 10/10</div>
<p>Chạy lại hai chương trình nhìn hiện trạng:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml

== push main
  [push] test, security-gate, build-image, deploy-production, semgrep-sast

== push feat/a, chưa có MR
  [push] test, security-gate, semgrep-sast

== push feat/a, đang có MR
  [merge_request_event] test, security-gate, deploy-review, stop-review, semgrep-sast

== push main: một job đỏ thì deploy-production ra sao?
  test đỏ -&gt; deploy-production: bị chặn
  security-gate đỏ -&gt; deploy-production: bị chặn
  deploy-production khi chưa ai bấm: pipeline "blocked"</div>
<div class="out">script chạy thật bằng bash; ssh, docker và VPS là bản GIẢ trên máy này

== deploy bản tốt: job XANH, VPS đang chạy bản mới
  | previous=ccccccc
  | deployed=aaaaaaa
  | 200 /api/phong
  | SMOKE OK

== deploy bản mất route /api/phong: job ĐỎ, VPS đang chạy bản cũ
  | previous=ccccccc
  | deployed=bbbbbbb
  | 404 /api/phong
  | SMOKE HONG: route cot loi
  | == deploy hong: lui ve ban truoc
  | previous=bbbbbbb
  | deployed=ccccccc
  | 200 /api/phong
  | SMOKE OK

== build-image với ảnh bật lên không khoẻ: job ĐỎ
  số lần docker push: 0
  mật khẩu nằm trên dòng lệnh: không</div>
<p>Để ý ca mất route: VPS đã nhận bản mới, smoke test thấy 404, script deploy lại bản cũ, smoke đạt, rồi job vẫn đỏ. Đỏ ở đây nghĩa là "bản mới chưa lên", không phải "hệ thống đang chết".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bản "sửa vội" trông y hệt lời giải.</strong> Nó chỉ khác hai chỗ: <code>needs</code> quên <code>security-gate</code>, và lùi xong thì <code>exit 0</code>. Cả hai đều không làm pipeline đỏ trong ngày bình thường, nên review lướt sẽ cho qua. Chỉ khi cố tình làm hỏng mới lộ ra.</p></div>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
chấm sua-voi.gitlab-ci.yml
ĐẠT   1. 8.1 không bí mật trong YAML, mật khẩu đi qua stdin
ĐẠT   2. 8.1 ghim phiên bản ảnh, CLI khớp dind, TLS bật
ĐẠT   3. 8.1 thử ảnh trước khi đẩy, đẩy tag theo SHA
ĐẠT   4. mỗi hành động một pipeline, chỉ push main mới dựng ảnh
ĐẠT   5. 8.5 cổng bảo mật đỏ thật, có mặt ở mọi pipeline
CHƯA  6. test hoặc cổng đỏ thì không dựng ảnh, không deploy
ĐẠT   7. 8.2 production: nút chặn, chỉ main, xếp hàng, không bị ngắt
ĐẠT   8. 8.4 runner riêng; khoá SSH chỉ tới job production
CHƯA  9. 8.3 ghim host key; bản hỏng thì lùi và job đỏ
ĐẠT  10. 8.2 review app có đường tắt và không cầm khoá production
ĐIỂM: 8/10</div>
<p>Soát cú pháp và shell (js-yaml, shellcheck 0.11.0 trên máy soạn):</p>
<div class="out">ban-giao.gitlab-ci.yml: stages include default variables test security-gate build-image deploy-review deploy-production
loi-giai.gitlab-ci.yml: stages include workflow default variables test security-gate build-image deploy-review stop-review deploy-production
shellcheck ci/trien-khai.sh: sạch
shellcheck loi-giai/ci/trien-khai.sh: sạch
shellcheck ci/smoke-ban.sh: sạch
shellcheck ci/thu-anh.sh: sạch
shellcheck may-chu/nhan-lenh.sh: sạch
shellcheck gia/ssh: sạch
shellcheck gia/docker: sạch</div>
<p>Vì sao <code>security-gate</code> không khai <code>optional: true</code> trong <code>needs</code>: nếu job quét biến mất, bạn muốn GitLab báo lỗi tạo pipeline, không muốn cổng lặng lẽ chạy khi không có gì để đọc.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01</code> và <code>02</code> trên bản bàn giao, viết ra ba câu "job này xanh nhưng thật ra…".</li><li>Sửa riêng tiêu chí 6 và 7, chấm lại. Với tiêu chí 6, thêm <code>needs</code> thôi chưa đủ: bỏ cả <code>allow_failure: true</code> ở <code>security-gate</code>.</li><li>Sửa <code>trien-khai.sh</code> cho tới khi tiêu chí 9 đạt.</li><li>Cố ý đổi <code>exit 1</code> cuối script thành <code>exit 0</code>, chấm lại, rồi đổi về.</li></ol><p><strong>Đạt khi:</strong> bộ chấm in <code>ĐẠT</code> ở tiêu chí 6, 7, 9; và ở bước 4 tiêu chí 9 chuyển thành <code>CHƯA</code>. Làm hết 10/10 là phần còn lại của lab (lâu hơn 20 phút).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Registry (kho chứa ảnh)</span><span class="v">Nơi pipeline đẩy ảnh lên và máy chủ kéo về.</span></div><div class="kv"><span class="k">Environment (môi trường triển khai)</span><span class="v">Đích deploy có tên, GitLab ghi sổ commit nào đang ở đó.</span></div><div class="kv"><span class="k">Protected (được bảo vệ)</span><span class="v">Nhánh, biến, runner chỉ dành cho ref đã được khoá.</span></div><div class="kv"><span class="k">Rollback (quay lui)</span><span class="v">Đưa bản trước chạy lại; không tự lùi dữ liệu.</span></div><div class="kv"><span class="k">Smoke test (kiểm khói)</span><span class="v">Vài request sau deploy để biết đúng bản đang sống.</span></div><div class="kv"><span class="k">Review app (bản chạy thử)</span><span class="v">Môi trường tạm cho một merge request, phải có đường tắt.</span></div><div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không kiểm được thì coi là không đạt.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Một cửa chỉ được tin sau khi bạn cố tình làm hỏng và thấy nó chặn.</li><li>Job xanh chỉ nói mã thoát là 0; <code>|| true</code> và <code>allow_failure</code> có thể giấu mọi thứ.</li><li>Dựng một ảnh cho mỗi commit, bật thử, đẩy theo SHA, deploy đúng SHA đó.</li><li>Khoá production cần nhiều lớp: nhánh, biến Protected cộng scope, runner riêng, lệnh bị ép trên máy chủ.</li><li>Quay lui xong job vẫn đỏ, và dữ liệu không tự lùi theo ảnh.</li><li>Mô phỏng và đồ giả giúp học; chỉ một lần chạy trên GitLab mới xác nhận.</li></ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Tra rules, needs, workflow, environment, resource_group khi kẹt ở tiêu chí 4–10.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments and deployments</span><span class="lc-sub">Review app, on_stop, auto_stop_in và quay lui.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến kiểu File, Protected, Masked và environment scope.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">Đọc trước khi viết biên bản diễn tập phục hồi ở Mốc dự án 8.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">Một script chạy trong CI đã lấy biến môi trường ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.7 — Chapter 8 quiz|||8.7 — Kiểm tra Chương 8",
      slug: "jgc-8-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về phát hành với GitLab CI: registry và dọn ảnh, duyệt tay, deploy qua SSH, nhánh được bảo vệ, diễn tập phục hồi và cổng quét bảo mật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz 8.7 · Releasing with GitLab CI</span>
<h2>A release is only safe when you know what is running, who may change it, and how to get the old version and the data back</h2>
<p class="lead">Eight situations from Chapter 8, in lesson order. An intern can meet them early: a server that can no longer pull its image, a green pipeline that released nothing, an older commit landing last, a private key in a job log (the text a job prints), a backup nobody has restored.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why <code>docker build</code> fails inside a plain job container, which password a job uses for the registry (the image store), which one a server should use, and what a cleanup policy (automatic tag deletion) does not know.</li>
<li>I can make production wait for a person, and say what a rollback (going back to an older version) reruns and what it does not undo, such as the database.</li>
<li>I can hand an SSH key (the credential for logging in to a server) to a job as a File variable, pin the server host key, and say what <code>resource_group</code> does and does not promise.</li>
<li>I can trace who is able to run code that receives a production secret: protected branches, protected variables, and runners (the machines that run jobs) chosen by tag.</li>
<li>I can explain why a backup is not proven until it has been restored.</li>
<li>I can say what a scanning template does, and what still has to be added before it blocks a merge.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">Build and store the image</span><span class="lz-d">Job passwords, deploy tokens, SHA tags, digests (content fingerprints), cleanup. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">Lesson 8.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Record the release</span><span class="lz-d">Environments, manual jobs, rollback, review apps (a trial copy per merge request). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">Lesson 8.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Ship to the server</span><span class="lz-d">File variables, known_hosts, one deploy at a time, smoke test (quick check after deploy). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">Lesson 8.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Lock the path</span><span class="lz-d">Protected refs (branches or tags), isolated runners, restore drills. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">Lesson 8.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Use the rest of the platform</span><span class="lz-d">Scan templates, Auto DevOps, the Kubernetes agent, packages, Pages. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-5-gitlab-khac">Lesson 8.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.6</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Break each gate on purpose and watch it stop the release. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-6-lab">Lab 8</a>.</span></div>
</div>
<p>Picture a parcel leaving a warehouse. It gets a label, a line in the delivery book, a courier with one key, a locked gate, and a way to send it back. For every situation, ask four questions in this order.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Question 1 · what</span><span class="lz-v">Which exact version is this, and will it still be there tomorrow?</span></div>
<div class="lz-layer"><span class="lz-k">Question 2 · order</span><span class="lz-v">Does anything wait for a person or for another deploy, and which one goes last?</span></div>
<div class="lz-layer"><span class="lz-k">Question 3 · who</span><span class="lz-v">Whose code can run next to the key, and on which machine?</span></div>
<div class="lz-layer"><span class="lz-k">Question 4 · proof</span><span class="lz-v">What shows it really worked: a green job, or a check of the result?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "GitLab takes care of it for me".</strong> This is the idea most likely to cost points here. Writing <code>environment</code> does not deploy anything. A cleanup policy does not know what your server runs. <code>resource_group</code> does not choose the newest commit. Including a scan template does not decide that a merge must stop. For each line of configuration, say what it does and what is still your job.</p></div>
<p>Questions an interviewer may ask an intern: "how do you keep an SSH key in GitLab CI?", "how do you make production manual?", "you have a nightly backup, what is still missing?". Answer aloud in two parts: what happens, then why. In your first week on a project you may be asked to find out why a deploy job is red, or to add a scan stage. Read the log first, ask before rerunning anything that touches production, and never remove a protection to turn a job green.</p>
<p>cuongthai.com does not release through GitLab CI: images are built on a home machine, the VPS (a rented virtual server) only pulls and swaps them, a script started by hand does the deploy, and a smoke test follows. For one person and one server that is still enough, and for deploying, no key has to be handed to CI. These mechanisms start to pay off when a second person must release, when you need a record of who shipped what, or when a client requires approval.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">After the quiz, reread deployments, manual approval and rollback.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of the 31 January 2017 database outage</span><span class="lc-sub">The official report behind the restore question: what was expected to work and what did.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra 8.7 · Phát hành với GitLab CI</span>
<h2>Một lần phát hành chỉ an toàn khi bạn biết bản nào đang chạy, ai được đổi nó, và lấy lại bản cũ cùng dữ liệu bằng cách nào</h2>
<p class="lead">Tám tình huống của Chương 8, theo thứ tự bài. Intern (thực tập sinh) có thể gặp rất sớm: máy chủ không kéo lại được ảnh (image, gói đóng sẵn của app), pipeline (một lần chạy cả tệp CI) xanh mà chưa phát hành gì, commit cũ lại lên sau cùng, khoá riêng nằm trong log job (chữ job in ra), bản sao lưu chưa ai phục hồi thử.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao <code>docker build</code> lỗi trong một container job bình thường, job đăng nhập registry (kho ảnh) bằng mật khẩu nào, máy chủ nên dùng mật khẩu nào, và cleanup policy (luật tự xoá tag cũ) không biết điều gì.</li>
<li>Tôi bắt được production (bản người dùng thật đang dùng) phải chờ người bấm, và nói được rollback (quay lui về bản cũ) chạy lại cái gì, không lùi được cái gì, ví dụ CSDL.</li>
<li>Tôi đưa được khoá SSH (chìa đăng nhập máy chủ) cho job bằng biến kiểu File (tệp), ghim được khoá máy chủ, và nói được <code>resource_group</code> (nhóm tài nguyên: mỗi lúc một job) hứa gì, không hứa gì.</li>
<li>Tôi lần được ai có thể chạy mã đứng cạnh bí mật production: nhánh được bảo vệ, biến Protected (chỉ cấp cho nhánh, tag được bảo vệ), runner (máy chạy job) chọn theo tag (nhãn).</li>
<li>Tôi giải thích được vì sao bản sao lưu chưa phục hồi thử thì chưa được chứng minh.</li>
<li>Tôi nói được template (tệp mẫu) quét bảo mật làm gì, và còn phải thêm gì thì nó mới chặn được việc gộp mã.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">Dựng và cất ảnh</span><span class="lz-d">Mật khẩu của job, deploy token (token cho máy triển khai), tag theo SHA (mã commit), digest (vân tay nội dung), dọn kho. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">Bài 8.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Ghi sổ phát hành</span><span class="lz-d">Environment (môi trường triển khai), job bấm tay, rollback, review app (bản chạy thử cho mỗi yêu cầu gộp). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">Bài 8.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Đưa lên máy chủ</span><span class="lz-d">Biến File, known_hosts (sổ khoá máy chủ), mỗi lúc một deploy, smoke test (kiểm nhanh sau deploy). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">Bài 8.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Khoá đường đi</span><span class="lz-d">Nhánh, tag được bảo vệ, cô lập runner, diễn tập phục hồi. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">Bài 8.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Phần còn lại của nền tảng</span><span class="lz-d">Template quét, Auto DevOps (đường ống dựng sẵn), agent cho Kubernetes (đường nối tới cụm máy), kho gói, Pages (trang tĩnh). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-5-gitlab-khac">Bài 8.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">8.6</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Cố tình làm hỏng từng cửa và xem nó chặn lại. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-6-lab">Lab 8</a>.</span></div>
</div>
<p>Hãy hình dung một kiện hàng rời kho. Nó được dán nhãn, ghi một dòng vào sổ giao, đưa cho người giao chỉ cầm một chìa, đi qua cổng có khoá, và có đường gửi trả. Với mỗi tình huống, hãy hỏi bốn câu theo đúng thứ tự này.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1 · bản nào</span><span class="lz-v">Đây chính xác là phiên bản nào, và mai nó có còn đó không?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 2 · thứ tự</span><span class="lz-v">Có gì phải chờ người hoặc chờ lượt deploy khác không, và lượt nào đi sau cùng?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3 · ai</span><span class="lz-v">Mã của ai chạy được cạnh chìa khoá, và trên máy nào?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 4 · bằng chứng</span><span class="lz-v">Cái gì cho thấy việc đã thành thật: job xanh, hay một phép kiểm vào kết quả?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "GitLab lo hộ mình rồi".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Viết <code>environment</code> không deploy gì cả. Cleanup policy không biết máy chủ đang chạy gì. <code>resource_group</code> không chọn commit mới nhất. Include (kéo vào) template quét không tự quyết là phải chặn gộp mã. Với mỗi dòng cấu hình, hãy nói nó làm gì và phần nào vẫn là việc của bạn.</p></div>
<p>Câu người phỏng vấn có thể hỏi intern: "bạn cất khoá SSH trong GitLab CI thế nào?", "làm sao để production phải bấm tay?", "đã có sao lưu hằng đêm, còn thiếu gì?". Hãy tập trả lời thành tiếng trong hai ý: chuyện gì xảy ra, rồi vì sao. Tuần đầu ở dự án, bạn có thể được giao tìm xem vì sao job deploy đỏ, hoặc thêm một stage (chặng) quét. Đọc log trước, hỏi trước khi chạy lại bất cứ thứ gì đụng tới production, và đừng bao giờ gỡ một lớp bảo vệ chỉ để job ra xanh.</p>
<p>cuongthai.com không phát hành qua GitLab CI: ảnh được dựng ở máy nhà, VPS (máy chủ ảo thuê) chỉ kéo về và tráo, deploy bằng một script bấm tay, sau đó có smoke test. Với một người và một máy chủ, thế vẫn đủ, và việc deploy không cần đưa khoá cho CI. Các cơ chế này đáng công khi có người thứ hai cần phát hành, khi cần sổ ghi ai đưa bản nào lên, hoặc khi khách hàng bắt phải có người duyệt.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Làm xong thì đọc lại phần deployment, duyệt tay và rollback.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo chính thức đứng sau câu hỏi phục hồi: thứ gì tưởng là chạy và thứ gì chạy thật.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate stored CI_REGISTRY_PASSWORD, printed to a file by a deploy job, into the VPS .env. docker login with it worked while that job was running. At night the container has to pull again and gets \"unauthorized\". What is the right fix?|||Một bạn cho job deploy ghi CI_REGISTRY_PASSWORD (mật khẩu đẩy kéo ảnh của job) ra tệp rồi cất vào .env trên VPS. Lúc job còn chạy, docker login bằng nó được. Đến đêm container phải kéo ảnh lại thì báo \"unauthorized\" (không được phép). Sửa đúng thế nào?",
            "options": [
              "Mark that variable Protected so the server keeps the right to use it|||Bật Protected cho biến đó để máy chủ giữ được quyền dùng nó",
              "Log the VPS in with a deploy token limited to read_registry|||Cho VPS đăng nhập bằng deploy token chỉ có quyền read_registry",
              "Raise the job timeout so the password stays usable overnight|||Tăng timeout của job để mật khẩu còn dùng được qua đêm",
              "Create a personal access token with api scope and store that one|||Tạo personal access token quyền api rồi cất token đó thay vào"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "CI_REGISTRY_PASSWORD is the job token: it dies when the job ends. A machine that pulls later needs its own credential, and a project deploy token with read_registry only can pull but cannot push. The personal token with api scope is tempting because it works, but it hands the server far more power than pulling, and it is tied to one person.|||CI_REGISTRY_PASSWORD chính là job token (thẻ tạm của job): job xong là hết hiệu lực. Máy kéo ảnh về sau cần thông tin đăng nhập riêng, và deploy token (token của project) chỉ có read_registry kéo được mà không đẩy được. Token cá nhân quyền api rất dễ chọn vì \"chạy được\", nhưng nó trao cho máy chủ quyền rộng hơn việc kéo ảnh rất nhiều và gắn với một người."
          },
          {
            "question": "A cleanup policy has name_regex \".*\", name_regex_keep \"(main|v.+)\", keep_n 5, older_than 30d. Production still runs the image tagged 3c9d1e70, a commit SHA pushed three months ago. Nine newer SHA tags exist. The tag is not protected. What happens when the policy runs?|||Cleanup policy (luật dọn ảnh tự động) đặt name_regex \".*\", name_regex_keep \"(main|v.+)\", keep_n 5, older_than 30d. Production vẫn chạy ảnh mang tag 3c9d1e70 (SHA của commit), đẩy lên ba tháng trước. Có thêm chín tag SHA mới hơn. Tag này không được bảo vệ. Khi luật chạy thì sao?",
            "options": [
              "The tag is kept, because GitLab sees that a server is using it|||Tag được giữ, vì GitLab thấy đang có máy chủ dùng nó",
              "The tag is kept, because keep_n 5 protects every SHA tag|||Tag được giữ, vì keep_n 5 bảo vệ mọi tag đặt theo SHA",
              "The running container stops as soon as its tag is removed|||Container đang chạy dừng ngay khi tag của nó bị xoá",
              "The tag can be deleted; a later pull or rollback may then fail|||Tag có thể bị xoá; lần kéo lại hay quay lui sau đó dễ hỏng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The policy only looks at names, count and age. 3c9d1e70 matches name_regex, does not match the keep pattern, is outside the five newest and older than 30 days. GitLab does not know what the VPS runs. The container already running stays alive, which is why nobody notices until a pull or rollback is needed. \"GitLab sees it is in use\" is the tempting wrong assumption.|||Luật chỉ nhìn tên, số lượng và tuổi. 3c9d1e70 khớp name_regex, không khớp mẫu giữ, nằm ngoài năm tag mới nhất và cũ hơn 30 ngày. GitLab không biết VPS đang chạy gì. Container đang chạy vẫn sống, nên không ai hay cho tới lúc cần kéo lại hoặc lùi bản. \"GitLab thấy đang dùng nên chừa ra\" là giả định hấp dẫn nhưng sai."
          },
          {
            "question": "deploy-production has when: manual written on the job itself, with no rules and no allow_failure. All other jobs pass, nobody presses ▶, and the pipeline shows \"passed\". The team lead believes the release is out. Which change makes the pipeline show that it is still waiting?|||Job deploy-production viết when: manual (bấm tay) ngay ở cấp job, không có rules, không có allow_failure. Các job khác đều xanh, chưa ai bấm ▶, pipeline hiện \"passed\". Trưởng nhóm tưởng đã phát hành. Đổi gì để pipeline cho thấy nó còn đang chờ?",
            "options": [
              "Set allow_failure: false, so the unplayed job blocks the pipeline|||Đặt allow_failure: false, để job chưa bấm chặn pipeline lại",
              "Add environment: production, so GitLab waits for the deployment|||Thêm environment: production, để GitLab chờ lần triển khai",
              "Add resource_group: production, so the job holds the pipeline|||Thêm resource_group: production, để job giữ pipeline lại",
              "Add manual_confirmation, so the question stays open until answered|||Thêm manual_confirmation, để câu hỏi treo tới khi có người đáp"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A job-level manual job defaults to allow_failure: true, so it is optional and the pipeline can pass without it. With allow_failure: false (best written together with when: manual inside rules) the pipeline stops as blocked. environment is tempting, but it only records deployments; manual_confirmation only asks again after someone presses the button.|||Job manual viết ở cấp job mặc định allow_failure: true (cho phép hỏng), tức là job tuỳ chọn, pipeline qua được mà không cần nó. Đặt allow_failure: false (tốt nhất viết cùng when: manual trong rules) thì pipeline dừng ở trạng thái blocked (bị chặn, chờ người). environment rất dễ chọn nhưng nó chỉ ghi sổ triển khai; manual_confirmation chỉ hỏi lại sau khi đã có người bấm."
          },
          {
            "question": "deploy-production runs on every push to main with resource_group: production; the process mode was never changed. Pipelines for commits c1, c2, c3 are waiting together. The jobs never overlap, yet production ends up on c1. What explains it, and what helps?|||deploy-production chạy tự động mỗi lần push main, có resource_group: production, chưa ai đổi process mode (cách chọn job kế tiếp trong hàng đợi). Pipeline của commit c1, c2, c3 cùng chờ. Các job không hề chạy chồng, vậy mà cuối cùng production chạy c1. Giải thích và cách xử lý?",
            "options": [
              "resource_group failed to lock; add a second group for the same job|||resource_group khoá hỏng; thêm một nhóm thứ hai cho cùng job",
              "GitLab always runs newest first; reverse it with interruptible: true|||GitLab luôn chạy bản mới trước; đảo lại bằng interruptible: true",
              "The default mode is unordered; set oldest_first through the API|||Chế độ mặc định là unordered; đặt oldest_first qua API",
              "The jobs retried themselves; set retry: 0 so the order stays fixed|||Các job tự chạy lại; đặt retry: 0 để thứ tự không đổi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "resource_group promises one job at a time, not which one goes first. The default process mode is unordered. oldest_first runs them from old to new, so c3 deploys last; it is set with the resource groups API, not in YAML. The \"Prevent outdated deployment jobs\" setting is a related guard. retry is tempting, but a job has no retry unless you ask for it.|||resource_group chỉ hứa mỗi lúc một job, không hứa job nào đi trước. Process mode mặc định là unordered (không bảo đảm thứ tự). oldest_first chạy từ cũ tới mới nên c3 deploy sau cùng; đặt bằng API, không phải trong YAML. Cài đặt \"Prevent outdated deployment jobs\" (chặn job deploy lỗi thời) là một chốt liên quan. retry nghe hợp lý, nhưng job không tự chạy lại nếu bạn không khai."
          },
          {
            "question": "SSH_PRIVATE_KEY was created as type Variable instead of File. The job ran ssh -i \"$SSH_PRIVATE_KEY\" and the log shows a warning that contains the lines of the private key. You are the intern who sees it. What matters most?|||SSH_PRIVATE_KEY bị tạo kiểu Variable (biến chữ thường) thay vì File (biến kiểu tệp). Job chạy ssh -i \"$SSH_PRIVATE_KEY\" và log hiện một cảnh báo chứa các dòng của khoá riêng. Bạn là intern nhìn thấy. Việc quan trọng nhất?",
            "options": [
              "Change the type to File and rerun the job to overwrite the log|||Đổi biến sang File rồi chạy lại job để ghi đè log cũ",
              "Turn on Masked for the variable so the old lines get hidden|||Bật Masked cho biến để những dòng cũ được che đi",
              "Delete the job log, then keep using the key since it is gone|||Xoá log của job rồi dùng tiếp khoá, vì dấu vết đã mất",
              "Report it, so the key is removed from the server and replaced|||Báo ngay để gỡ khoá khỏi máy chủ và thay bằng khoá mới"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Once printed, treat the key as leaked: remove its line from authorized_keys, create a new pair, then delete the job log, fix the variable type and read the server SSH login log. Deleting the log alone is tempting, but someone may already have copied it. A multi-line SSH key does not meet the masking requirements, and a new run does not overwrite an old log.|||Đã in ra thì coi như khoá đã lộ: xoá dòng của nó trong authorized_keys, tạo cặp khoá mới, rồi xoá log của job, sửa kiểu biến và xem log đăng nhập SSH trên máy chủ. Chỉ xoá log rất dễ chọn, nhưng có thể đã có người chép. Khoá SSH nhiều dòng không đạt điều kiện Masked (che trong log), và chạy lại job không ghi đè log cũ."
          },
          {
            "question": "Protected branches: release/* allows only Maintainers to push and merge; release/thu-* allows Developers too. PROD_SSH_KEY is a Protected variable with no narrower scope. An intern (Developer) creates the branch release/thu-abc and commits an edited .gitlab-ci.yml to it. What can that pipeline get?|||Nhánh được bảo vệ: release/* chỉ cho Maintainer đẩy và gộp; release/thu-* cho cả Developer. PROD_SSH_KEY là biến Protected (chỉ cấp cho nhánh, tag được bảo vệ), không giới hạn thêm scope (phạm vi môi trường). Một intern (vai trò Developer) tạo nhánh release/thu-abc rồi commit lên đó một .gitlab-ci.yml đã sửa. Pipeline đó lấy được gì?",
            "options": [
              "Nothing, since the release/* rule is stricter and therefore wins|||Không gì cả, vì luật release/* chặt hơn nên thắng",
              "PROD_SSH_KEY, since the most permissive matching rule applies|||PROD_SSH_KEY, vì luật khớp dễ dãi nhất được áp dụng",
              "Nothing, since two matching patterns cancel the protection|||Không gì cả, vì hai mẫu cùng khớp làm mất bảo vệ",
              "PROD_SSH_KEY only after a Maintainer approves the new branch|||PROD_SSH_KEY, nhưng chỉ sau khi Maintainer duyệt nhánh mới"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "When several rules match one branch, the most permissive one decides who may push and merge. So the intern may create and push that branch, the ref is protected, and the job receives the Protected variable. \"The stricter rule wins\" is the tempting instinct from firewalls and code review, and here it is wrong. Keep few rules with patterns that do not overlap.|||Khi nhiều luật cùng khớp một nhánh, luật dễ dãi nhất quyết định ai được đẩy và gộp. Vậy intern tạo và đẩy được nhánh đó, nhánh là nhánh được bảo vệ, job nhận biến Protected. \"Luật chặt hơn thắng\" là phản xạ rất tự nhiên nhưng ở đây sai. Hãy giữ ít luật và đừng để các mẫu đè lên nhau."
          },
          {
            "question": "The nightly backup cron is green. The only check is \"the newest backup file exists and is larger than 0 bytes\". The team asks you to make the check trustworthy, using the lesson of GitLab.com on 31/01/2017. What do you add?|||Cron sao lưu hằng đêm vẫn xanh. Phép kiểm duy nhất là \"tệp sao lưu mới nhất tồn tại và lớn hơn 0 byte\". Đội nhờ bạn làm cho phép kiểm đáng tin, theo bài học GitLab.com ngày 31/01/2017. Bạn thêm gì?",
            "options": [
              "A replica database, because it holds a live copy of the data|||Một máy CSDL bản sao, vì nó luôn giữ bản dữ liệu mới nhất",
              "A larger size threshold, so truncated files turn the check red|||Nâng ngưỡng dung lượng, để tệp bị cụt làm phép kiểm đỏ",
              "A scheduled restore into a scratch database that checks age and rows|||Phục hồi định kỳ ra CSDL nháp rồi kiểm tuổi và số dòng",
              "A second nightly dump on the same server as the first one|||Thêm một lượt dump mỗi đêm trên cùng máy với lượt đầu"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A backup is only proven by restoring it. Restore into a throwaway database, fail if the newest copy is too old, if restore errors, or if required data is missing, and make sure someone hears about a drill that did not run. A replica is tempting, but a mistaken delete is replicated too; in the 2017 report several backup paths did not work as the team had assumed.|||Sao lưu chỉ được chứng minh bằng việc phục hồi. Phục hồi ra CSDL nháp, đỏ khi bản mới nhất quá cũ, khi phục hồi lỗi hoặc thiếu dữ liệu bắt buộc, và phải có người được báo cả khi diễn tập không chạy. Máy bản sao (replica) rất hấp dẫn, nhưng lệnh xoá nhầm cũng được chép sang; theo báo cáo sự cố 2017, nhiều đường sao lưu đã không hoạt động như đội tưởng."
          },
          {
            "question": "The project includes Jobs/SAST.gitlab-ci.yml on the Free tier and adds nothing else. In a merge request, semgrep-sast is green, its JSON report lists a High finding, and Merge is allowed. What actually stops such a merge request?|||Dự án gói Free include Jobs/SAST.gitlab-ci.yml (template quét tĩnh mã nguồn) và không thêm gì. Ở một merge request (yêu cầu gộp), job semgrep-sast xanh, báo cáo JSON có một phát hiện mức High, và nút Merge vẫn bấm được. Cách nào thật sự chặn được merge request kiểu này?",
            "options": [
              "A gate job that fails on the report, plus \"Pipelines must succeed\"|||Job cổng đỏ theo báo cáo, cộng bật \"Pipelines must succeed\"",
              "Setting allow_failure: false on semgrep-sast and changing no more|||Đặt allow_failure: false cho semgrep-sast, không đổi gì thêm",
              "Including the Secret Detection template next to the SAST one|||Include thêm template Secret Detection bên cạnh template SAST",
              "Moving the SAST include into a template file of another project|||Chuyển dòng include SAST sang tệp mẫu ở một project khác"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The template scans and saves a report; the verdict is yours. A gate job reads the report, fails on High or Critical and also when the report is missing, and the merge setting makes a red pipeline block the merge. allow_failure: false is tempting, but it changes nothing for a job that is already green. Against someone who edits the CI files in that merge request, you still need review rules or a paid policy feature.|||Template chỉ quét và lưu báo cáo; phán quyết là việc của bạn. Job cổng đọc báo cáo, đỏ khi có High, Critical và cả khi không có báo cáo; cài đặt \"Pipelines must succeed\" (pipeline phải xanh) làm pipeline đỏ chặn merge. allow_failure: false rất dễ chọn, nhưng với job vốn đã xanh thì nó không đổi gì. Muốn chống người cố sửa tệp CI ngay trong merge request thì còn cần luật duyệt hoặc tính năng chính sách của gói trả phí."
          }
        ]
      },
    },
  ],
};
