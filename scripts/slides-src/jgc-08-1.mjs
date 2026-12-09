/**
 * jgc-08-1 — Jenkins & GitLab CI · Chapter 8 · Lesson 8.1 "Building images and pushing to the GitLab container registry"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s08-delivering-with-gitlab.mjs › jgc-8-1-registry.
 * YAML / script / lệnh chép nguyên (cắt đoạn thì ghi "excerpt"). Output mô phỏng 01-kho-gia, 02-tag, 03-soi-yaml, 04-don-anh có
 * dòng TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh cần GitLab/VPS bài
 * ghi "Not run" ⇒ terminal "reference", kết quả mong đợi chỉ lấy từ câu "you should see".
 */
import { lamDeck, yml, sh, two, three, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-08-1', code: 'JGC 8.1', title: 'Images and the GitLab container registry', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

/* Địa chỉ một ảnh: host / namespace/project : tag @ digest. */
const addrFig = () => {
  const W = 1110, H = 190;
  const parts = [
    [0, 250, 'registry.gitlab.com', 'the registry server', 'CI_REGISTRY', B],
    [262, 270, '/cuong-demo/labflow', 'namespace / project (example)', 'with ① = CI_REGISTRY_IMAGE', G],
    [544, 230, ':9f2c1ab0…', 'tag — a human label', 'can be repointed', O],
    [786, 324, '@sha256:…', 'digest — from content', 'pull by digest = that exact crate', P],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  parts.forEach(([x, w, t, a, b2, m], i) => {
    s += `<rect x="${x}" y="8" width="${w}" height="62" rx="10" fill="${hx(m)}16" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + w / 2}" y="48" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="${m}">${t}</text>`;
    s += `<circle cx="${x + w / 2}" cy="100" r="15" fill="${m}"/><text x="${x + w / 2}" y="106" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${i + 1}</text>`;
    s += `<text x="${x + w / 2}" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#333">${a}</text>`;
    s += `<text x="${x + w / 2}" y="166" text-anchor="middle" font-size="15" fill="#666">${b2}</text>`;
  });
  return s + '</svg>';
};

/* Hai đường đi của một commit: pipeline main dựng, pipeline tag chỉ gắn tên. */
const twoPaths = () => {
  const W = 1110, H = 178;
  const MK = `<marker id="p8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}14" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="${y + h / 2 - 5}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + h / 2 + 17}" text-anchor="middle" font-size="15" fill="#444">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += bx(0, 4, 300, 68, B, 'main pipeline · build once', 'build → start it → push :SHA, :main');
  s += bx(400, 4, 300, 68, O, 'later: git tag v0.1.0', 'on a commit that already has an image');
  s += bx(800, 4, 310, 68, G, 'tag pipeline · no rebuild', 'pull :SHA → add :v0.1.0 → push');
  s += `<line x1="302" y1="38" x2="396" y2="38" stroke="${N}" stroke-width="2.6" marker-end="url(#p8)"/>`;
  s += `<line x1="702" y1="38" x2="796" y2="38" stroke="${N}" stroke-width="2.6" marker-end="url(#p8)"/>`;
  s += `<rect x="0" y="86" width="545" height="88" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="1.6"/>`;
  s += `<text x="16" y="112" font-size="16.5" font-weight="800" fill="${G}">Same digest under :SHA, :main, :v0.1.0</text>`;
  s += `<text x="16" y="136" font-size="14.5" fill="#444">Precondition: main’s build-image green first. No image</text>`;
  s += `<text x="16" y="158" font-size="14.5" fill="#444">for that commit ⇒ pull fails, job red — intended.</text>`;
  s += `<rect x="565" y="86" width="545" height="88" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="1.6"/>`;
  s += `<text x="581" y="112" font-size="16.5" font-weight="800" fill="${R}">Still one way to overwrite :SHA</text>`;
  s += `<text x="581" y="136" font-size="14.5" fill="#444">Retrying build-image on main (or a schedule on the same</text>`;
  s += `<text x="581" y="158" font-size="14.5" fill="#444">commit) rebuilds and pushes again ⇒ immutable tags.</text>`;
  return s + '</svg>';
};

/* 04-don-anh: 13 tag × 4 ca — tag nào bị xoá. */
const cleanFig = () => {
  const tags = [['latest', '03-01'], ['v1.0.0', '06-02'], ['3c9d1e70', '09-14'], ['a41b77c2', '09-20'], ['e05f9a13', '10-03'], ['7d2b0c8e', '10-15'],
    ['v1.1.0', '10-16'], ['b9e4f256', '11-18'], ['51ac8d9f', '11-27'], ['c7730ab4', '12-01'], ['9f2c1ab0', '12-05'], ['4be07d15', '12-08'], ['main', '12-08']];
  const del = {
    A: ['7d2b0c8e', 'e05f9a13', 'a41b77c2', '3c9d1e70'],
    B: ['v1.1.0', '7d2b0c8e', 'e05f9a13', 'a41b77c2', '3c9d1e70', 'v1.0.0'],
    C: ['7d2b0c8e', 'e05f9a13', 'a41b77c2'],
    D: [],
  };
  const rows = [['A', 'lesson policy.json', '4/13'], ['B', 'keep-by-name empty', '6/13'], ['C', '+ keep running tag', '3/13'], ['D', 'SHA tags only, keep 10', '0/13']];
  const lw = 190, cw = (1110 - lw - 64) / 13, W = 1110, H = 62 + rows.length * 40 + 4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  tags.forEach(([t, d], i) => {
    const x = lw + i * cw, run = t === '3c9d1e70';
    s += `<rect x="${x + 1}" y="2" width="${cw - 2}" height="54" rx="6" fill="${run ? '#fff3c4' : '#f2f2f2'}" stroke="${run ? '#c9a227' : '#ccc'}" stroke-width="${run ? 2 : 1}"/>`;
    s += `<text x="${x + cw / 2}" y="24" text-anchor="middle" font-size="11.5" font-weight="700" font-family="Menlo,monospace" fill="#333">${t}</text>`;
    s += `<text x="${x + cw / 2}" y="44" text-anchor="middle" font-size="12.5" fill="#777">${run ? '▶ running' : d}</text>`;
  });
  s += `<text x="${W - 58}" y="34" font-size="13" font-weight="800" fill="${R}">deleted</text>`;
  rows.forEach(([k, lab, n], r) => {
    const y = 62 + r * 40;
    s += `<text x="0" y="${y + 25}" font-size="17" font-weight="800" fill="${B}">${k}.</text><text x="24" y="${y + 25}" font-size="14.5" fill="#333">${lab}</text>`;
    tags.forEach(([t], i) => {
      const x = lw + i * cw, d = del[k].includes(t);
      s += `<rect x="${x + 3}" y="${y + 4}" width="${cw - 6}" height="31" rx="6" fill="${d ? '#fbe1de' : '#e3f4e9'}" stroke="${d ? R : G}" stroke-width="1.5"/>`;
      s += `<text x="${x + cw / 2}" y="${y + 25}" text-anchor="middle" font-size="16" font-weight="800" fill="${d ? R : G}">${d ? '✗' : '✓'}</text>`;
    });
    s += `<text x="${W - 48}" y="${y + 25}" font-size="17" font-weight="800" fill="${del[k].length ? R : G}">${n}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 8 — Delivering with GitLab', bai: '8.1' }, [
  { cover: true, t: 'Building images and the<br>GitLab container registry', sub: 'One image per commit, started once to prove it works,<br>in a registry where you know who may push, pull and delete.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:27px">
<li>How a job (itself a container) <b>builds a Docker image</b> · which <b>password</b> it logs in with</li>
<li>How to <b>tag</b> · how to <b>clean up</b> old images without deleting the one that is running</li>
</ul>
${flow([
    { t: '1 · commit to main', s: 'test and smoke first', mau: B },
    { t: '2 · build-image', s: 'reads the Dockerfile', mau: O },
    { t: '3 · start it once', s: '/health — broken ⇒ no push', mau: R },
    { t: '4 · push', s: 'job password, SHA tag', mau: G },
    { t: '5 · server pulls', s: 'own read-only token (8.3)', mau: P },
  ], { h: 140, fs: 17 })}
${two(box('First week of an internship', '“The image build is red: <b>Cannot connect to the Docker daemon</b>, can you look?” On your laptop <code>docker build</code> works fine. Why not in CI?', 'do2'),
    box('↪ Docker 3.3 · GitHub Actions 15.2 · Deploy VPS 13.2', 'Build machine pushes, runtime machine pulls; a per-commit tag should not move; green build ≠ image runs. Here only what GitLab does differently.', 'lam'))}` },

  { t: 'Analogy, and the address of an image', body: `
${icards([
    ['box', 'Image', 'A sealed crate: the app and all it needs.', B],
    ['server', 'Registry', 'The warehouse.', G],
    ['tag', 'Tag', 'A paper label — can be peeled off and stuck on another crate.', O],
    ['search', 'Digest', '<code>sha256:…</code> — the crate’s fingerprint; one byte changes it.', P],
    ['key', 'Job token', 'A visitor badge: works during your shift only.', R],
  ], 5)}
${addrFig()}
<p class="cap" style="margin:0">registry-host/namespace/project[/extra-name]:tag — up to two extra name levels after the project; every GitLab project has a registry.</p>` },

  { t: 'The job is a container — who builds?', body: `
<p style="margin:0"><code>docker build</code> only sends a request to the <b>Docker daemon</b>. A docker-executor job is a brand-new container with <b>no daemon</b> inside.</p>
${cmp(['Approach', 'Where the daemon is', 'Privileged?', 'The price'], [
    ['Shell executor', 'runner host’s daemon', 'No', 'gitlab-runner in the docker group ≈ full root on the host'],
    ['Docker socket binding', 'runner host’s daemon', 'No', 'the job commands the host daemon: sees and removes others’ containers'],
    ['Docker-in-Docker (dind)', 'a docker:…-dind service for this job', '<span class="do">Yes</span>', 'most of the container/host wall gone; empty daemon, no cache'],
    ['BuildKit rootless, Buildah, Kaniko', 'no long-running daemon', 'Possibly not', 'different commands and errors; more config; some syscalls still needed'],
  ], { fs: 17.5, kw: 290, hm: ['#404040', B, R, O] })}
${icards([
    ['door', 'Socket binding', 'Borrowing the landlord’s kitchen — keys included.', R],
    ['fire', 'dind', 'Installing a real kitchen in the rented room: permission to knock through walls.', O],
    ['plug', 'Rootless', 'A small electric cooker: nothing knocked through, you cook a bit differently.', G],
  ], 3)}` },

  { t: 'Way 1 — Docker-in-Docker (1/2)', body: `
${yml(`build-image:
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
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin`, { fs: 14.5, hl: [3, 8] })}
<p class="cap" style="margin:0">labflow.gitlab-ci.yml — excerpt (also: stages [test, smoke, build], default image node:22 + tag jgc-lab, jobs test and smoke).</p>
${icards([
    ['tag', 'tags', 'GitLab.com Linux runner: privileged for dind, a fresh VM per job.', B],
    ['layers', 'image + services', 'Job box = docker CLI only; the daemon is a side container (7.5). Same version.', O],
    ['lock', 'TLS on', '<code>/certs</code>. Old blogs set it empty + port 2375: do not copy.', G],
    ['branch', 'rules', 'Default branch builds; a Git tag adds a name. Feature branches: no images.', P],
  ], 4)}` },

  { t: 'Way 1 — Docker-in-Docker (2/2)', body: `
${yml(`  script:
    - IMAGE="$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    - |
      set -e
      if [ -n "$CI_COMMIT_TAG" ]; then
        docker pull "$IMAGE"
      else
        docker build --pull -t "$IMAGE" .
        sh ci/thu-anh.sh "$IMAGE"
      fi
    - sh ci/tag-anh.sh > tags.txt
    - while read -r t; do docker tag "$IMAGE" "$t" && docker push "$t" || exit 1; done < tags.txt
    - DIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE")
    - echo "IMAGE_DIGEST=$DIGEST" > build.env`, { fs: 13, hl: [6] })}
<p class="cap" style="margin:0">build-image, continued — excerpt; then <code>artifacts: reports: dotenv: build.env</code>. <code>set -e</code> stops at the first failing command; one failed push ⇒ <code>exit 1</code>; the last two lines record the digest (section 8).</p>
${twoPaths()}` },

  { t: 'dind layers, and the privileged switch', body: two(
    layers([
      { t: 'Runner machine', s: 'on GitLab.com: a new VM for each job', i: 'server', mau: '#555' },
      { t: 'Job container (docker:…-cli)', s: 'runs your script; types docker build but builds nothing', i: 'term', mau: B },
      { t: 'Service (docker:…-dind, privileged)', s: 'the real daemon; TLS, host name “docker”', i: 'gear', mau: O },
      { t: 'Inside that daemon', s: 'the new image and trial container — gone when the job ends', i: 'box', mau: G },
    ], { kw: 0, doc: true, thut: 18 }),
    yml(`[[runners]]
  executor = "docker"
  [runners.docker]
    image = "docker:29.10.1-cli"
    privileged = true
    volumes = ["/certs/client", "/cache"]`, { lang: 'ini', fs: 16, hl: [5] }) +
    `<p class="cap" style="margin:0">Self-hosted runner, per the Docker-in-Docker page — not for the laptop runner from lab 0.1.</p>` +
    box('privileged is not a harmless switch', 'GitLab docs: it disables the container’s security mechanisms and can lead to breaking out onto the host. Whoever can edit .gitlab-ci.yml on that runner can effectively touch the machine. <b>Dedicated, ideally throwaway machines only.</b>', 'do2'), 'r46') },

  { t: 'Start the image BEFORE pushing it', body: `
${sh(`set -eu
anh="\${1:?dung: sh thu-anh.sh <ten-anh>}"
ten="thu-$$"
docker run -d --name "$ten" "$anh" >/dev/null
trap 'docker rm -f "$ten" >/dev/null 2>&1 || true' EXIT
lan=0
until docker exec "$ten" node -e "fetch('http://127.0.0.1:3000/health').then((r)=>process.exit(r.ok?0:1),()=>process.exit(1))"; do
  lan=$((lan + 1))
  if [ "$lan" -ge 10 ]; then
    docker logs "$ten"
    echo "ANH HONG: /health khong tra 200"
    exit 1
  fi
  sleep 1
done
echo "ANH OK"`, { title: 'ci/thu-anh.sh — excerpt (after #!/bin/sh and the usage comment)', fs: 13.5 })}
${three(box('Why', 'A green <code>docker build</code> only says the Dockerfile ran to the end. Up to ten /health calls.', 'lam'),
    box('sh · docker exec', 'docker:…-cli images do not promise bash. With dind a published port lives on host “docker”.', ''),
    box('You should see (not run here)', '<b>ANH OK</b> (“image OK”), then the pushes; the registry shows the full SHA tag and <b>main</b>.', 'xanh'))}` },

  { t: 'Way 2a — BuildKit rootless', body: `
${yml(`build-rootless:
  stage: build
  image:
    name: moby/buildkit:v0.35.1-rootless
    entrypoint: [""]
  variables:
    BUILDKITD_FLAGS: --oci-worker-no-process-sandbox
  before_script:
    - mkdir -p ~/.docker
    - printf '{"auths":{"%s":{"username":"%s","password":"%s"}}}' "$CI_REGISTRY" "$CI_REGISTRY_USER" "$CI_REGISTRY_PASSWORD" > ~/.docker/config.json
  script:
    - buildctl-daemonless.sh build --frontend dockerfile.v0 --local context=. --local dockerfile=.
      --output type=image,name=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA,push=true`, { fs: 11.5, hl: [5, 7] })}
<p class="cap" style="margin:0">buildkit.gitlab-ci.yml (the GitLab docs’ example) — the last command is one line in the lesson, wrapped here for the slide (YAML folds it back). BuildKit reads credentials from ~/.docker/config.json, so before_script writes it.</p>
${two(box('entrypoint: [""]', 'Disables the image’s start command so the runner can run the script — without it the job hangs.', 'lam'),
    box('No privileged ≠ no risk', 'The sandbox flag is required here, yet BuildKit’s docs warn it weakens process isolation.', 'do2'))}
${two(box('You should see (not run here)', 'The job builds and pushes without privileged mode; the registry holds its SHA tag.', 'xanh'),
    box('“operation not permitted”', 'seccomp blocked it: custom seccomp profile or rootless Buildah — never <code>seccomp:unconfined</code>.', 'do2'))}` },

  { t: 'Way 2b — Buildah; Kaniko; what to pick', body: `
${yml(`build-buildah:
  stage: build
  image: quay.io/buildah/stable:v1.46.1
  variables:
    STORAGE_DRIVER: vfs
    BUILDAH_FORMAT: docker
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | buildah login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
  script:
    - buildah build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA" .
    - buildah push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"`, { fs: 12 })}
${two(box('Daemonless, NOT rootless', 'This image runs as root inside. <code>vfs</code>: no overlay needed, slower, full copy per layer. <code>docker</code>: Docker manifest, not OCI.', 'do2') +
    box('Kaniko — archived 3 June 2025', 'No longer maintained; GitLab does not support the fork. New pipeline: don’t pick it.', ''),
    cmp(['Situation', 'Pick'], [
      ['GitLab.com hosted runners', 'dind: a throwaway VM per job'],
      ['Self-hosted, no privileged', 'BuildKit rootless or rootless Buildah — try on that runner'],
      ['Client still on Kaniko', 'keep running, open a migration ticket'],
    ], { fs: 15, kw: 200, km: '#404040', hm: ['#404040', G] }))}
<p class="cap" style="margin:0">Cut-down examples: replace build-image (not alongside), set runner tags, add rules, try a temporary tag before the real names.</p>` },

  { t: 'CI_REGISTRY and the job’s password', body: two(
    cmp(['Variable', 'What it holds (per the docs)'], [
      ['CI_REGISTRY', 'registry address; only if the registry is enabled'],
      ['CI_REGISTRY_IMAGE', 'base address of the project’s images'],
      ['CI_REGISTRY_USER', 'username for pushing'],
      ['CI_REGISTRY_PASSWORD', '= CI_JOB_TOKEN, alive only while the job runs'],
      ['CI_COMMIT_SHA / _SHORT_SHA', 'full hash / first eight characters'],
      ['CI_COMMIT_REF_SLUG', 'branch/tag name: lowercase, ≤ 63 bytes, others ⇒ -'],
    ], { fs: 16, hm: ['#404040', B] }),
    box('Always <code>--password-stdin</code>', 'Writing <code>-p password</code> puts it on the command line, where process lists and history may see it.', 'do2') +
    icards([
      ['user', 'Rights follow the trigger', 'The job token acts with the rights of whoever triggered the pipeline.', B],
      ['db', 'Its own registry', 'Read and write the registry of the project running the job.', G],
      ['lock', 'Other projects', 'Governed by that project’s allowlist — closed by default.', O],
      ['server', 'Consequence', 'A VPS <b>cannot</b> use the job token to pull later.', R],
    ], 2), 'r46') },

  { t: 'Program 01: a fake registry', body: two(
    sh(`SIMULATION (not the real GitLab Container Registry) — token rights per docs.gitlab.com
--- pipeline 1 (commit 9f2c1ab0)
job-41     PUT 9f2c1ab0            -> 201 sha256:fa08983b1c77
job-41     PUT main                -> 201 sha256:fa08983b1c77
--- pipeline 2 (commit 4be07d15)
job-42     PUT 4be07d15            -> 201 sha256:4396ccaf1e87
job-42     PUT main                -> 201 sha256:4396ccaf1e87
--- later, the VPS and the old job call again
job-41     GET 9f2c1ab0            -> 401
deploy-vps GET 9f2c1ab0            -> 200 sha256:fa08983b1c77
deploy-vps GET main                -> 200 sha256:4396ccaf1e87
deploy-vps PUT main                -> 403
--- anyone with push rights can still overwrite a SHA tag
job-42     PUT 9f2c1ab0            -> 201 sha256:97c30fd5d34c
deploy-vps GET 9f2c1ab0            -> 200 sha256:97c30fd5d34c
deploy-vps GET sha256:fa08983b1c77 -> 200 sha256:fa08983b1c77`, { title: 'node 01-kho-gia.mjs — real output (macOS arm64, Node 26.8.1)', fs: 11.8, hl: [9, 12, 15, 16] }) +
    `<p class="cap" style="margin:0">Fake registry on port 20400 — a real one has a token flow and layers. Header lines ${TR}.</p>`,
    icards([
      ['clock', 'One', 'After job 41 finished, its own token gets <b>401</b>.', R],
      ['lock', 'Two', 'deploy-vps can pull; pushing gives <b>403</b>.', O],
      ['search', 'Three', 'main moved; once someone pushed over it, <b>9f2c1ab0 changed too</b>. Only pulling by the old digest returns the original (while its manifest is kept).', B],
    ], 1), 'r64') },

  { t: 'The VPS pulls with a deploy token', body: `
${sh(`read -rs DEPLOY_PASS          # paste the token, press Enter; nothing is echoed
echo "$DEPLOY_PASS" | docker login registry.gitlab.com -u "USERNAME_CUA_DEPLOY_TOKEN" --password-stdin
unset DEPLOY_PASS
docker pull registry.gitlab.com/NHOM_CUA_BAN/labflow:SHA_DAY_DU`, { title: 'reference — on the server (not run: no real VPS on the authoring machine)', fs: 15.5 })}
${two(steps([
      'Settings → Repository → <b>Deploy tokens</b>: tick only <code>read_registry</code>',
      '<code>-u</code> = the token’s <b>username</b> (e.g. <code>gitlab+deploy-token-N</code>), not its Name',
      'You should see: login and pull succeed; a push with the same login is <b>refused</b>',
    ]) + box('', 'docker login usually stores the credential in ~/.docker/config.json merely base64-encoded — another reason for a read-only token.', 'lam'),
    box('Trap — “I pasted CI_JOB_TOKEN into the VPS .env”', 'It logs in while the job still runs. At night, when the container must pull again: <b>unauthorized</b>. A job password is born to die with its job. Servers use a read-only deploy token with a recorded <b>expiry date and owner</b>.', 'do2'), 'r64')}` },

  { t: 'Tagging by commit SHA', body: two(
    cmp(['Tag', 'May it move?', 'Used for'], [
      ['Full SHA', 'Not, by convention', 'deploy, rollback, tracing'],
      ['v1.2.0 (Git tag)', 'Not, by convention', 'releases people read'],
      ['main', '<span class="do">Yes</span>, every push', 'latest build to try; cache source'],
    ], { fs: 16, kw: 140, hm: ['#404040', O, B] }) +
    box('The 2 a.m. question', '“Which code is production running?” A SHA tag answers at once. Don’t build straight to <code>latest</code>.', 'lam') +
    box('No <code>/</code> in an image tag', 'By branch: <code>CI_COMMIT_REF_SLUG</code>, not _REF_NAME.', 'do2'),
    sh(`: "\${CI_REGISTRY_IMAGE:?thieu CI_REGISTRY_IMAGE}"
: "\${CI_COMMIT_SHA:?thieu CI_COMMIT_SHA}"
if [ -n "\${CI_COMMIT_TAG:-}" ]; then
  case "$CI_COMMIT_TAG" in
    *[!A-Za-z0-9._-]* | .* | -*)
      echo "tag Git khong dung lam tag anh duoc: $CI_COMMIT_TAG" >&2
      exit 1
      ;;
  esac
  echo "$CI_REGISTRY_IMAGE:$CI_COMMIT_TAG"
  exit 0
fi
echo "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
if [ "\${CI_COMMIT_BRANCH:-}" = "\${CI_DEFAULT_BRANCH:-main}" ]; then
  echo "$CI_REGISTRY_IMAGE:main"
fi`, { title: 'ci/tag-anh.sh — excerpt (after #!/bin/sh, comment, set -eu; one comment line omitted)', fs: 12.5 }), 'r46') },

  { t: 'Program 02: tag-anh.sh, really run', body: `
${cmp(['Case', 'Exit', 'Printed'], [
    ['push to main', '<span class="xanh">0</span>', '<code>…/labflow:9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d</code><br><code>…/labflow:main</code>'],
    ['push a feature branch', '<span class="xanh">0</span>', '<code>…/labflow:9f2c1ab04d6e8f10a2b3c4d5e6f708192a3b4c5d</code>'],
    ['Git tag v1.2.0', '<span class="xanh">0</span>', '<code>…/labflow:v1.2.0</code> — no SHA line'],
    ['Git tag release/1.2', '<span class="do">1</span>', 'tag Git khong dung lam tag anh duoc: release/1.2 <i>(“Git tag not usable as image tag”)</i>'],
    ['SHA variable missing', '<span class="do">1</span>', 'CI_COMMIT_SHA: thieu CI_COMMIT_SHA <i>(“missing”)</i>'],
    ['shellcheck tag-anh.sh thu-anh.sh', '<span class="xanh">0</span>', '(nothing)'],
  ], { fs: 16.5, kw: 260, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">node 02-tag.mjs — real run; … = registry.gitlab.com/cuong-demo; case names ${TR}.</p>
${icards([
    ['tag', 'Tag pipelines', 'Print only the tag name, so :SHA is never pushed again.', G],
    ['x', 'release/1.2', 'Exit 1, no name printed — the job stops before the push loop.', R],
    ['warn', '<code>:?</code> fails early', 'Instead of pushing a truncated name (sh wording may differ on Linux).', O],
  ], 3)}` },

  { t: 'Guards stronger than a convention', body: `
${cmp(['Guard', 'What it stops', 'Limit'], [
    ['Protected tag', 'people below the required role cannot overwrite or delete', 'role only: the job token carries the trigger’s rights — malicious code in a Maintainer’s job can still overwrite'],
    ['Immutable tag (Ultimate)', 'nobody can overwrite, whatever the role', 'paid tier; only tags matching the rule — not tags that must move, like main'],
    ['Deploy by recorded digest', 'repointing a tag does not change what is deployed', 'does not stop the overwrite; manifest must still exist; no help if poisoned during the build'],
  ], { fs: 17.5, kw: 250, hm: ['#404040', G, R] })}
${sh(`docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE"
# prints something like:  registry.gitlab.com/NHOM_CUA_BAN/labflow@sha256:…`, { title: 'last two lines of build-image ⇒ build.env (dotenv) ⇒ a later job gets IMAGE_DIGEST — not run in the lesson', fs: 15 })}
${box('cuongthai.com, 23/09/2026', 'The deploy script pushed HEAD <i>as it was at push time</i>, not the deployed commit: 26 undeployed commits reached GitHub. Fix: pin the SHA at the start. In GitLab, <b>CI_COMMIT_SHA is already pinned</b> for the whole pipeline.', 'do2')}` },

  { t: 'Program 03: check the CI file first', body: `
${yml(`build-image:
  image: docker:latest
  services:
    - docker:29.10.1-dind
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:latest" .
    - docker push "$CI_REGISTRY_IMAGE:latest"`, { fs: 14.5, hl: [2, 6] })}
<p class="cap" style="margin:0">xau.gitlab-ci.yml (“bad”) — deliberately broken. 03-soi-yaml.mjs checks 4 rules with js-yaml (not CI Lint): images pinned · CLI and dind same version · no password through -p · a SHA tag.</p>
${two(cmp(['File', 'Job', 'Result'], [
      ['labflow', 'build-image', '<span class="xanh">passes all 4 rules</span>'],
      ['buildkit', 'build-rootless', '<span class="xanh">passes all 4 rules</span>'],
      ['buildah', 'build-buildah', '<span class="xanh">passes all 4 rules</span>'],
      ['xau', 'build-image', '<span class="do">4 errors</span> ⇒'],
    ], { fs: 16, kw: 90, hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">node 03-soi-yaml.mjs — real run; ${TR}.</p>`,
    icards([
      ['x', 'xau.gitlab-ci.yml: 4 errors', 'image not pinned: docker:latest · CLI and dind versions differ · password on the command line (-p) · no CI_COMMIT_SHA tag', R],
    ], 1) + box('“Passes all 4 rules” means only that', 'Not that the pipeline will run. Full syntax: GitLab’s CI Lint (6.2).', 'lam'))}` },

  { t: 'Why CI builds are slower: registry cache', body: two(
    yml(`        docker context create my-builder
        docker buildx create my-builder --driver docker-container --use
        docker buildx build --push --provenance=false -t "$IMAGE-thu" \\
          --cache-to type=registry,ref=$CI_REGISTRY_IMAGE/cache-image,mode=max \\
          --cache-from type=registry,ref=$CI_REGISTRY_IMAGE/cache-image .
        docker pull "$IMAGE-thu"
        sh ci/thu-anh.sh "$IMAGE-thu"
        docker tag "$IMAGE-thu" "$IMAGE"`, { fs: 12.5 }) +
    `<p class="cap" style="margin:0">Excerpt: the new <code>else</code> branch of build-image’s script (rest unchanged) — not run here, it needs Docker.</p>` +
    box('Read it', 'Trailing <code>\\</code> joins lines. <code>--provenance=false</code> ⇒ one manifest, digest unchanged when re-pushed under real names. Tag pipelines still don’t build. Add <code>-thu</code> tags to the cleanup rule. Not the job <code>cache:</code> of 7.2.', 'lam'),
    flow([{ t: '1 · push :SHA-thu', s: 'cache in the registry', mau: B }], { w: 420, h: 104, fs: 19 }) +
    flow([{ t: '2 · pull, start it', s: 'broken ⇒ stop, no :SHA', mau: R }], { w: 420, h: 104, fs: 19 }) +
    flow([{ t: '3 · real names', s: 'tag, push :SHA and :main', mau: G }], { w: 420, h: 104, fs: 19 }) +
    box('Laptop vs dind', 'Your laptop keeps built layers. Every dind job starts with an <b>empty daemon</b>.', 'do2'), 'r64') },

  { t: 'Cleanup policy: the evaluation order', body: two(
    layers([
      { t: '1–2', s: 'collect all tags, drop <b>latest</b> (always kept)', mau: '#666' },
      { t: '3–4', s: 'only names matching name_regex; remove those matching name_regex_keep', mau: B },
      { t: '5–6', s: 'drop tags with no manifest; sort by creation date', mau: P },
      { t: '7–8', s: 'spare the keep_n newest and everything newer than older_than', mau: G },
      { t: '9–11', s: 'skip protected / immutable tags, then delete what is left', mau: R },
    ], { kw: 60 }) +
    `<p class="cap" style="margin:0">GitLab anchors both patterns at both ends: <code>v.+</code> = the whole name starts with v.</p>`,
    sh(`{
  "container_expiration_policy_attributes": {
    "enabled": true,
    "cadence": "7d",
    "keep_n": 5,
    "older_than": "30d",
    "name_regex": ".*",
    "name_regex_keep": "(main|v.+)"
  }
}`, { title: 'policy.json — body sent to the API', fs: 15 }) +
    sh(`curl --request PUT --header "Content-Type: application/json" \\
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \\
  --data-binary @policy.json \\
  "https://gitlab.com/api/v4/projects/PROJECT_ID"`, { title: 'reference — not run (no external services)', fs: 13 }), 'r46') },

  { t: 'Program 04: who loses the running tag?', body: `
${cleanFig()}
<p class="cap" style="margin:0">node 04-don-anh.mjs — SIMULATION (skips steps 5, 10 and run-time limits); today fixed at 2026-12-09; tags shortened to 8 chars; ${TR}.</p>
${icards([
    ['warn', 'A', 'A sane-looking rule still deletes the <b>production tag</b>: nothing released from it for long.', R],
    ['x', 'B', 'Forget keep-by-name ⇒ v1.0.0 and v1.1.0 go too.', R],
    ['check', 'C', 'Keeping the running tag saves it — but update the rule after every deploy.', O],
    ['list', 'D', 'keep_n counts only tags past the name filter: 9 SHA tags, keep 10 ⇒ none.', B],
  ], 4)}
<p class="cap" style="margin:0"><b>Sturdier:</b> production runs only <code>v…</code> tags and the rule always keeps <code>v.+</code>. Deleting a tag frees space only after garbage collection.</p>` },

  { t: 'Attacker’s view, and three platforms', body: `
${icards([
    ['key', 'Secrets baked in', 'ARG/ENV persist in the final image — whoever pulls reads them. Use <code>docker build --secret</code>.', R],
    ['bug', 'Forged image', 'Malicious code reads CI_REGISTRY_PASSWORD and overwrites a tag — e.g. Codecov (disclosed April 2021). Deploy by digest.', O],
    ['server', 'Runner takeover', 'A privileged runner shared by many projects: one hostile MR reaches others’ secrets ⇒ dedicated runners (8.4).', P],
  ], 3)}
${cmp(['Task', 'GitHub Actions', 'GitLab CI', 'Jenkins'], [
    ['Password for pushing', 'GITHUB_TOKEN + permissions: packages: write (GHCR)', 'built-in CI_REGISTRY_* variables', 'a stored credential + withCredentials (4.2)'],
    ['Where the build runs', 'ubuntu runner with Docker preinstalled', 'dind, rootless, or shell', 'agent with Docker or rootless agent (ch. 3)'],
    ['Commit SHA', 'github.sha', 'CI_COMMIT_SHA', 'GIT_COMMIT'],
  ], { fs: 19, kw: 230, hm: ['#404040', '#555', O, R] })}
${box('', 'Image vulnerability scanning is one more pipeline stage — the scanners belong to the DevSecOps course.', 'lam')}` },

  { t: 'On your GitLab, and in real teams', body: two(
    steps([
      'Copy thu-anh.sh and tag-anh.sh to labflow/ci/, update .gitlab-ci.yml',
      'Settings → CI/CD → Runners: turn instance runners back on (uses your compute minutes)',
      'git push; open build-image, then Deploy → Container Registry',
      'When main is green: <code>git tag v0.1.0 && git push origin v0.1.0</code>',
    ]) +
    box('You should see (not run here)', 'Tag pipeline: docker pull, no build, pushes only v0.1.0 (same digest). Done when the registry has <b>SHA, main, v0.1.0</b>.', 'xanh'),
    box('cuongthai.com', 'Builds on a home machine → GHCR; the VPS only pulls and swaps (building on the VPS was killed for RAM). Enough for one person — CI builds pay off with several releasers or audit needs. The weekly VPS disk job ≠ registry cleanup.', 'lam') +
    icards([
      ['lock', 'Only pipelines push to prod', 'nobody pushes from a laptop; build job in a shared template (7.3)', B],
      ['list', 'Intern task “registry is full”', 'hand in the list of tags that would be deleted — do not switch it on yourself', O],
    ], 1), 'r64') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'docker build works on the laptop, fails in CI?', 'Job container has no daemon: dind (privileged), socket binding, or a daemonless builder. Follow-up: socket binding lets the job control the host daemon.', '“Install Docker in the image” — the CLI is not a daemon'],
    ['Fresher', 'What does the pushing job log in with?', 'CI_REGISTRY_USER / _PASSWORD, per job, via --password-stdin. The VPS: a read_registry deploy token (the job password expires).', 'A personal token with api scope in a variable'],
    ['1–2 yrs', 'Is a SHA tag immutable enough?', 'No — a convention. Deploy by recorded digest; only immutable tags block every role; protected tags only limit by role.', '“The registry blocks overwrites by itself”'],
    ['3+ yrs', 'Build chain with privileged forbidden?', 'BuildKit rootless or rootless Buildah on dedicated runners, seccomp checked, registry cache, pinned + scanned tool images, protected release tags, retention policy.', 'Proposing the archived original Kaniko'],
  ], { fs: 20, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:25px">
<li>A containerised job has <b>no Docker daemon</b>: dind, socket, shell or a rootless builder — each with its own risk</li>
<li>dind needs <b>privileged</b>; pin CLI and dind to the same version, keep TLS on; original Kaniko archived since 3 June 2025</li>
<li><b>CI_REGISTRY_PASSWORD dies with the job</b>; servers use a read-only deploy token</li>
<li>Tag by <b>CI_COMMIT_SHA</b>, deploy by <b>digest</b>; only immutable tags block every role</li>
<li>A cleanup policy does not know what production runs — <b>simulate and compare</b> first</li>
</ul>
${box('Next', '<b>8.2 — Environments, deployments and manual approval</b>.', 'lam')}` },
]);
