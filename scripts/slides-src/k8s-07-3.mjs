/**
 * k8s-07-3 — Kubernetes · Chapter 7 · Lesson 7.3 "CI/CD into a cluster" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s07-packaging-and-delivery.mjs › k8s-7-3-cicd.
 * Output terminal = chép NGUYÊN từ bài (kubectl 1.34.1, git, Node thật trên máy soạn, không có cụm): 02-set-image, 03-doc-workflow
 * (dựng lại thành sơ đồ job), 04-git-dua, 07-smoke-version, 09-check-version, 10-kubeconfig, 11-revert.
 * Các chương trình MÔ PHỎNG 01/05/06/08 in dòng tiêu đề tiếng Việt "MÔ PHỎNG (không phải Kubernetes thật)…" ⇒ slide bỏ dòng đó
 * (ghi "Vietnamese header translated"), phần còn lại giữ đúng chữ hoặc dựng thành bảng. Workflow GitHub Actions bài chỉ parse bằng
 * js-yaml (chưa chạy trên GitHub) ⇒ trích nguyên văn, không kèm output. Lệnh cần cụm mà bài ghi "not run" ⇒ terminal "reference".
 * Token/mật khẩu: chỉ giá trị GIẢ của bài (NOT-A-REAL-TOKEN, REDACTED).
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-07-3', code: 'K8S 7.3', title: 'CI/CD into a cluster', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const MK = (id, m = N) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker></defs>`;

/* Tag là con trỏ dời được: v1 → build A rồi → build B; node-a giữ A trong cache, node-b kéo B. Digest ghim cả hai về A. */
const tagMove = () => {
  const W = 1110, H = 250;
  const bx = (x, y, w, h, m, t, s1, fill = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="${y + h / 2 - 3}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + h / 2 + 19}" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#555">${s1}</text>`;
  const ar = (x1, y1, x2, y2, m = N, d = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" stroke-width="2.6" ${d ? `stroke-dasharray="${d}"` : ''} marker-end="url(#tm)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('tm')}`;
  s += `<rect x="0" y="4" width="470" height="240" rx="14" fill="${B}0d" stroke="${B}" stroke-width="2.2"/>` +
    `<text x="16" y="30" font-size="18" font-weight="800" fill="${B}">REGISTRY</text>`;
  s += bx(20, 50, 200, 66, G, 'build A', 'sha256:aae428c56a18…');
  s += bx(20, 160, 200, 66, R, 'build B', 'sha256:682204d2c948…');
  s += `<rect x="300" y="105" width="140" height="56" rx="28" fill="#fff3c4" stroke="${O}" stroke-width="2.4"/>` +
    `<text x="370" y="140" text-anchor="middle" font-family="Menlo,monospace" font-size="20" font-weight="700" fill="${N}">tag v1</text>`;
  s += ar(298, 122, 224, 86, '#999', '6 5') + ar(298, 146, 224, 190, R);
  s += `<text x="262" y="86" text-anchor="middle" font-size="13" fill="#888">before</text><text x="370" y="186" text-anchor="middle" font-size="13" font-weight="700" fill="${R}">push v1 AGAIN</text>`;
  s += bx(560, 30, 250, 76, G, 'node-a restarts :v1', 'cache ⇒ "build A"', '#f1f9f4');
  s += bx(560, 150, 250, 76, R, 'node-b starts :v1', 'pulls ⇒ "build B"', '#fdf0ee');
  s += ar(472, 110, 556, 70) + ar(472, 150, 556, 188);
  s += `<rect x="860" y="30" width="250" height="196" rx="14" fill="${G}" stroke="${G}"/>` + ic('lock', { x: 965, y: 44, s: 40, m: '#fff' }) +
    `<text x="985" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">by digest of build A</text>` +
    `<text x="985" y="146" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#e8f5ec">labflow-api@sha256:…</text>` +
    `<text x="985" y="180" text-anchor="middle" font-size="16" fill="#fff">node-a runs build A</text>` +
    `<text x="985" y="204" text-anchor="middle" font-size="16" fill="#fff">node-b runs build A</text>`;
  return s + '</svg>';
};

/* Hai workflow (03-doc-workflow.mjs): release.yaml (GitOps) không job nào chạy kubectl; deploy-push.yaml thì có. */
const jobs = () => {
  const W = 1110, H = 276;
  const job = (x, y, w, m, t, p, sct, kube) => `<rect x="${x}" y="${y}" width="${w}" height="100" rx="12" fill="${m}10" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + 14}" y="${y + 28}" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="${m}">job ${t}</text>` +
    `<text x="${x + 14}" y="${y + 52}" font-size="14.5" fill="#333">permissions: ${p}</text>` +
    `<text x="${x + 14}" y="${y + 72}" font-size="14.5" fill="#333">secrets: ${sct}</text>` +
    `<text x="${x + 14}" y="${y + 92}" font-size="14.5" font-weight="700" fill="${kube ? R : G}">runs kubectl against the cluster: ${kube ? 'YES' : 'no'}</text>`;
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.8" marker-end="url(#jb)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('jb')}`;
  s += `<text x="0" y="20" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#404040">ci/release.yaml  (concurrency: release-labflow-api) — pull / GitOps</text>`;
  s += job(0, 30, 340, B, 'build', 'contents:read, packages:write', 'GITHUB_TOKEN', false);
  s += job(385, 30, 340, O, 'update-manifest', 'contents:read', 'GITOPS_APP_PRIVATE_KEY', false);
  s += job(770, 30, 340, G, 'verify', 'contents:read', 'ARGOCD_AUTH_TOKEN', false);
  s += ar(342, 80, 381, 80) + ar(727, 80, 766, 80);
  s += `<text x="0" y="160" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#404040">ci/deploy-push.yaml  (concurrency: deploy-labflow) — push</text>`;
  s += job(0, 172, 340, R, 'deploy', 'contents:read', 'LABFLOW_DEPLOYER_KUBECONFIG', true);
  s += `<text x="385" y="214" font-size="17" fill="#333">One job holds a cluster key: <tspan font-weight="700">set image → rollout status → undo on failure</tspan></text>`;
  s += `<text x="385" y="242" font-size="17" fill="#333">→ then asks <tspan font-family="Menlo,monospace">/version</tspan> through the app URL.</text>`;
  return s + '</svg>';
};

/* Hai lượt chạy về sai thứ tự: B xong trước, A về sau ⇒ push bị từ chối ⇒ chạy lại đúng cách ⇒ skip. */
const race = () => {
  const W = 520, H = 300;
  const bar = (x, y, w, m, t) => `<rect x="${x}" y="${y}" width="${w}" height="42" rx="8" fill="${m}18" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 10}" y="${y + 28}" font-size="18" font-weight="700" fill="${m}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('rc')}`;
  s += `<line x1="10" y1="284" x2="510" y2="284" stroke="#999" stroke-width="2" marker-end="url(#rc)"/><text x="500" y="276" text-anchor="end" font-size="15" fill="#777">time</text>`;
  s += `<text x="0" y="22" font-size="19" font-weight="800" fill="#404040">run A · aadef1d (older)</text>`;
  s += bar(0, 32, 440, O, 'old clone … slow build');
  s += `<circle cx="452" cy="53" r="10" fill="${R}"/>`;
  s += `<text x="0" y="112" font-size="19" font-weight="800" fill="#404040">run B · 0719d12 (newer)</text>`;
  s += bar(90, 122, 200, B, 'fast build');
  s += `<circle cx="302" cy="143" r="10" fill="${G}"/><text x="318" y="149" font-size="16" font-weight="700" fill="${G}">push exit 0</text>`;
  s += `<rect x="150" y="196" width="370" height="64" rx="9" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>` +
    `<text x="335" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="${R}">A: push exit 1 · rebase exit 1</text>` +
    `<text x="335" y="248" text-anchor="middle" font-size="17" fill="#333">retry ⇒ skip: aadef1d is older</text>`;
  s += `<line x1="452" y1="65" x2="420" y2="192" stroke="${R}" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#rc)"/>`;
  return s + '</svg>';
};

/* Đẩy hay kéo: ai giữ chìa khoá cụm. */
const pushPull = () => {
  const W = 1110, H = 200;
  const bx = (x, y, w, m, icon, t, s1) => `<rect x="${x}" y="${y}" width="${w}" height="70" rx="11" fill="#fff" stroke="${m}" stroke-width="2.3"/>` +
    ic(icon, { x: x + 12, y: y + 20, s: 30, m }) +
    `<text x="${x + 52}" y="${y + 31}" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 52}" y="${y + 54}" font-size="14.5" fill="#444">${s1}</text>`;
  const ar = (x1, y1, x2, y2, m = N) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" stroke-width="2.8" marker-end="url(#pp)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('pp')}`;
  s += `<rect x="0" y="2" width="530" height="196" rx="14" fill="${R}0a" stroke="${R}" stroke-width="2"/><text x="16" y="28" font-size="19" font-weight="800" fill="${R}">PUSH</text>`;
  s += bx(16, 50, 230, R, 'term', 'CI machine', 'holds the cluster key');
  s += bx(290, 50, 225, B, 'door', 'API server', 'must be reachable by CI');
  s += ar(248, 85, 286, 85, R);
  s += `<text x="265" y="160" text-anchor="middle" font-size="15.5" fill="#333">orders arrive only while a pipeline runs</text>`;
  s += `<rect x="580" y="2" width="530" height="196" rx="14" fill="${G}0a" stroke="${G}" stroke-width="2"/><text x="596" y="28" font-size="19" font-weight="800" fill="${G}">PULL (GitOps)</text>`;
  s += bx(594, 50, 150, O, 'term', 'CI', 'writes Git only');
  s += bx(776, 50, 150, B, 'git', 'Git', 'config repo');
  s += bx(958, 50, 140, G, 'eye', 'Argo CD', 'in the cluster');
  s += ar(746, 85, 772, 85, O) + ar(956, 85, 930, 85, G);
  s += `<text x="845" y="160" text-anchor="middle" font-size="15.5" fill="#333">no cluster key in CI · keeps comparing (drift reported or reverted)</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 7 — Packaging and delivery', bai: '7.3' }, [
  { cover: true, t: 'CI/CD into a cluster', sub: 'Change one image line in a manifest —<br>then prove the new build really runs.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Pin images by <b>digest</b> — a tag is a pointer that can move</li>
<li>Let CI <b>try the image</b>, push it, and write the digest into the config repo</li>
<li>Stop an <b>older build</b> from overwriting a newer one</li>
<li>Choose <b>push or pull</b> — and give CI only a <b>narrow key</b></li>
<li>Never report green until the <b>right version</b> is answering</li>
</ul>
${box('Already met in GitHub Actions 15.3 and Docker 16.3', 'CI builds an image, pushes it to a registry, deploys over SSH, smoke tests, rolls back. Not repeated here — the question is how “deploy” changes when the target is a <b>cluster</b>.', 'lam')}` },

  { t: 'The road from commit to Pod', body: `
${flow([
    { t: '1 · Git', s: 'commit, own SHA', mau: N },
    { t: '2 · CI', s: 'build + try image', mau: O },
    { t: '3 · registry', s: 'push ⇒ digest', mau: B },
    { t: '4 · manifest', s: 'write the digest', mau: B },
    { t: '5 · cluster', s: 'roll the Pods', mau: G },
    { t: '6 · verify', s: 'right version?', mau: G },
  ], { h: 120, fs: 19 })}
${two(icards([
    ['box', 'CI = the central kitchen', 'Machines check and package code on every change; each box gets a <b>seal number</b>.', O],
    ['book', 'CD = “branches serve box no. …”', 'Someone writes the number in the book; the branch swaps boxes. No seal number ⇒ nobody knows which batch is served.', B],
  ], 1),
  box('The big difference from SSH deploys', 'You do not tell the cluster “stop this container, start that one”. You only change the <b>desired state</b> — the image line. The rolling update (lesson 2.2) does the rest.', 'xanh') +
  box('Not done at step 5', 'A broken image should stop at step 2; and nothing is “deployed” until step 6 passes.', 'do2'))}` },

  { t: 'A tag can move, a digest cannot', body: `
${tagMove()}
${two(sh(`push v1 -> sha256:aae428c56a18…
node-a starts labflow-api:v1       runs "labflow-api build A"

push v1 AGAIN -> sha256:682204d2c948…  (same tag, new content)
node-a restarts labflow-api:v1     runs "labflow-api build A"
node-b starts   labflow-api:v1     runs "labflow-api build B"

by digest of build A:
node-a runs "labflow-api build A" | node-b runs "labflow-api build A"`, { title: 'node chay/k8s-7-3-cicd/01-tag-digest.mjs (simulation, header translated)', sm: true, hl: [6] }),
  box('Same word, two behaviours', 'With <code>v1</code> node-a runs batch A while node-b runs batch B — two clicks may meet two behaviours, and <b>Git shows nothing</b>. A digest is computed from the content: different content, different digest.', 'do2'), 'r64')}` },

  { t: 'Which reference to deploy — and the pull policy', body: two(
    cmp(['Form', 'Readable', 'Content can change', 'Use for'], [
      [':latest', 'no idea which build', '<span class="do">yes</span>', 'not for deployment'],
      [':sha-&lt;commit&gt;', 'tells the commit', 'yes, if overwritten', 'trials, kind'],
      ['@sha256:…', 'hard to read', '<span class="xanh">no</span>', '<b>real environments</b>'],
    ], { fs: 19, kw: 150, hm: ['#404040', B, O, G] }) +
    sh(`default imagePullPolicy:
  labflow-api                                      Always
  labflow-api:latest                               Always
  labflow-api:v1                                   IfNotPresent
  ghcr.io/your-name/labflow-api@sha256:<digest>    IfNotPresent`, { title: '01-tag-digest.mjs (end of output)', sm: true }) +
    `<p class="cap" style="margin:0">Left out, the default depends on how the address is written. The simulation skips image layers, authentication and node image cleanup.</p>`,
    box('Trap — the policy does not follow the tag', 'The default is filled in <b>once</b>, when the object is created. Created with <code>:latest</code> ⇒ <b>Always</b>, and it keeps Always after you switch tags. Created with <code>:v1</code> then switched to <code>:latest</code> ⇒ stays <b>IfNotPresent</b>.', 'do2') +
    box('Avoid it', 'Write <code>imagePullPolicy</code> explicitly when it matters — and never deploy <code>:latest</code>.', 'xanh'), 'r64') },

  { t: 'The tiny app must say which build it is', body: two(
    sql(`import http from 'node:http';

const port = Number(process.env.PORT ?? 3000);
const gitSha = process.env.GIT_SHA ?? 'unknown';

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') return res.end('ok\\n');
  if (req.url === '/version') {
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ app: 'labflow-api', gitSha }) + '\\n');
  }
  res.statusCode = 404;
  res.end('not found\\n');
});`, { lang: 'javascript', sm: true, hl: [4, 8] }) + `<p class="cap" style="margin:0">app/server.mjs (first 14 lines; it then listens and closes on SIGTERM)</p>`,
    sql(`FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA
USER node
CMD ["node", "server.mjs"]`, { lang: 'dockerfile', sm: true, hl: [4, 5] }) + `<p class="cap" style="margin:0">app/Dockerfile — not built on the authoring machine (no Docker).</p>` +
    box('', 'server.mjs itself really ran (section 9).', 'xanh'), 'r73') + icards([
      ['tag', 'ARG → ENV', '<b>ARG</b> exists only during the build; <b>ENV</b> copies it into the image so the app reads it at run time.', O],
      ['search', '/version = the seal number', 'Returns the commit baked in at build time — the thing a smoke test must compare.', G],
    ], 2) },

  { t: 'Manifests: CI edits one place only', body: two(
    yml(`spec:
  replicas: 3
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  …
      containers:
        - name: api
          image: labflow-api
          readinessProbe:
            httpGet: { path: /healthz, port: 3000 }`, { sm: true, hl: [8, 12] }) + `<p class="cap" style="margin:0">gitops/apps/labflow/base/deployment.yaml (excerpt)</p>`,
    yml(`namespace: labflow-dev
resources:
  - ../../base
patches:
  - patch: |-   # adds imagePullSecrets: ghcr-pull
images:
  - name: labflow-api
    newName: ghcr.io/your-name/labflow-api
    newTag: sha-0000000`, { sm: true, hl: [7, 8, 9] }) + `<p class="cap" style="margin:0">overlays/dev/kustomization.yaml (shortened; the kind overlay uses <code>newTag: v1</code>)</p>` +
    icards([
      ['tag', 'A placeholder name', '<code>image: labflow-api</code> is swapped by the overlay’s <code>images</code> field (lesson 4.4).', B],
      ['shield', 'maxUnavailable: 0', 'No old Pod is removed while the new one is not Ready.', G],
    ], 1)) },

  { t: 'The CI half: build, try, and only then push', body: `
${jobs()}
${icards([
    ['check', 'Try before pushing', 'Load into the CI Docker, run it, <code>curl /version | grep sha</code>. Green build ≠ image boots.', G],
    ['link', 'The digest leaves via outputs', '<code>needs.build.outputs.digest</code> from build-push-action.', B],
    ['cpu', 'CPU architecture', '<code>platforms: linux/amd64</code> must match your nodes.', O],
    ['eye', 'verify job', 'git push ≠ deployed: <code>argocd app wait --sync --health</code>, then /version.', N],
  ], 4)}
<p class="cap" style="margin:0">node chay/k8s-7-3-cicd/03-doc-workflow.mjs reads both workflows (only parsed with js-yaml — never run on GitHub). A real project pins actions by full SHA.</p>` },

  { t: 'Private packages: the cluster must log in too', body: two(
    sh(`$ kubectl create namespace labflow-dev   # skip if it exists
$ read -rs GHCR_TOKEN   # stays out of shell history
$ kubectl -n labflow-dev create secret docker-registry \\
    ghcr-pull --docker-server=ghcr.io \\
    --docker-username=your-name \\
    --docker-password="$GHCR_TOKEN"
$ unset GHCR_TOKEN`, { title: 'reference — not run on a cluster', sm: true }) +
    yml(`spec:
  template:
    spec:
      imagePullSecrets: [{ name: ghcr-pull }]`, { sm: true, hl: [4] }) + `<p class="cap" style="margin:0">the dev overlay already adds this through <code>patches</code></p>`,
    icards([
      ['key', 'CI’s GITHUB_TOKEN does nothing here', 'The <b>kubelet</b> pulls: a <code>docker-registry</code> Secret with a classic token, only <b>read:packages</b>.', B],
      ['folder', 'Same namespace as the Pod', 'No Secret from another namespace — each namespace needs its own.', O],
      ['warn', 'Missing either piece', 'Pod stuck in <b>ImagePullBackOff</b> — see why with <code>kubectl describe pod</code>.', R],
    ], 1) + box('', 'Never commit this Secret in plain form — Sealed or External Secrets (lesson 4.3).', 'lam'), 'r64') },

  { t: 'Updating the manifest: the joint between CI and cluster', body: two(
    sh(`before: ghcr.io/your-name/labflow-api:sha-0000000
set: labflow-api -> sha256:aae428c56a18… from aaaaaaa
after:  ghcr.io/your-name/labflow-api@sha256:aae428c56a1…

kustomization.yaml, images block:
images:
  - name: labflow-api
    newName: ghcr.io/your-name/labflow-api
    digest: sha256:aae428c56a18848e13b4f7cfe96ee79d8eb5a79fa…

a tag instead of a digest:
exit 1: set-image: digest must be sha256:<64 hex>`, { title: 'node chay/k8s-7-3-cicd/02-set-image.mjs (long hashes cut)', sm: true, hl: [9, 12] }) +
    `<p class="cap" style="margin:0">ci/set-image.mjs writes the digest + SOURCE_SHA, rendered with the real kubectl kustomize. The digest is the hash of a sample string.</p>` +
    box('', 'The config repo history now answers: <b>when</b> did dev change image, and from <b>which code commit</b>. The script only understands this repo’s <code>images</code> style.', 'xanh'),
    icards([
      ['key', 'GITHUB_TOKEN stops at its own repo', 'To push to <b>labflow-gitops</b>: a GitHub App installed only there, short-lived token. A deploy key also works.', B],
      ['x', 'Not a broad personal token', 'The person leaves or the key leaks ⇒ many repos affected.', R],
      ['sync', 'Manifests in the code repo?', 'A push with GITHUB_TOKEN starts no new workflow; with another token, filter by path or CI calls itself forever.', O],
    ], 1), 'r64') },

  { t: 'Two runs finishing in the wrong order', body: two(
    race() + box('Trap — “resolve” by taking your side', 'Old code wins, every light green. Fetch the newest config, run the script again.', 'do2'),
    sh(`commit A = aadef1d (older), commit B = 0719d12 (newer)

run B finishes first
  set: labflow-api -> sha256:df7e70e50215… from 0719d12
  git push -> exit 0

run A finishes later, with a clone taken BEFORE B pushed
  set: labflow-api -> sha256:559aead08264… from aadef1d
  git push -> exit 1 (rejected: remote has commits we do not have)
  git pull --rebase -> exit 1 (conflict on the same lines)

run A retries correctly: fetch the newest config,
then run the script again
  skip: aadef1d is older than 0719d12 already in Git
  files changed: none

Git now asks for: B (newer)`, { title: 'node chay/k8s-7-3-cicd/04-git-dua.mjs — real Git repos (one line wrapped)', sm: true, hl: [14, 17] }), 'r46') +
  flow([
    { t: '1 · concurrency', s: 'fewer overlapping runs — order not guaranteed', mau: B },
    { t: '2 · SOURCE_SHA + merge-base', s: 'an older build cannot overwrite a newer one', mau: G },
    { t: '3 · rejected git push', s: 'two writers cannot both overwrite the tip', mau: O },
  ], { h: 104, fs: 19 }) },

  { t: 'After a revert, the broken build can come back', body: two(
    sh(`set: labflow-api -> sha256:559aead08264… from aadef1d
set: labflow-api -> sha256:df7e70e50215… from 0719d12
Git asks for: B (broken)

git revert HEAD in the config repo
Git asks for: A (good)

someone re-runs the job of build B
  set: labflow-api -> sha256:df7e70e50215… from 0719d12
Git asks for: B (broken)`, { title: 'node chay/k8s-7-3-cicd/11-revert.mjs — real Git', sm: true, hl: [6, 10] }) +
    box('Why', 'SOURCE_SHA is part of the reverted commit, so it goes back to A. A re-run of B looks <b>newer</b> than A and passes the guard. So does a new commit C on top of B that does not fix the bug.', 'do2'),
    steps([
      '<b>Hold</b> — do not re-run old jobs; if needed <code>gh workflow disable release</code>',
      '<b>Stop the damage</b> — revert the config repo: the environment returns to build A',
      '<b>Fix the source</b> — revert the code commit or push a fix, so main no longer has the bug',
      '<b>Reopen</b> — <code>gh workflow enable release</code>, then <code>gh workflow run release --ref main</code>',
    ]) + box('Why workflow_dispatch', 'Commits pushed while the workflow was disabled are <b>not</b> run afterwards by themselves — release.yaml declares <code>workflow_dispatch</code> for a manual run.', 'lam')) },

  { t: 'Does CI push into the cluster, or does the cluster pull?', body: `
${pushPull()}
${two(cmp(['Event (program 05)', 'Push', 'Pull'], [
    ['release v2', 'in sync', 'in sync'],
    ['someone changes the cluster', 'v9 DRIFT', 'v9 DRIFT'],
    ['a while later', '<span class="do">v9 DRIFT</span>', '<span class="xanh">v2 in sync</span>'],
    ['cluster rebuilt from nothing', 'empty DRIFT', 'empty DRIFT'],
    ['re-run? / controller installed', '<span class="do">empty DRIFT</span>', '<span class="xanh">v2 in sync</span>'],
  ], { fs: 16, kw: 250, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">05-push-vs-pull.mjs — simulation (header translated); pull = automated + selfHeal. Git does not bring back PostgreSQL data (5.4).</p>`,
  box('How to choose', 'Small team, one cluster ⇒ <b>push, narrow key</b>. Many environments and people, need a trail ⇒ <b>pull</b>.', 'lam') +
  box('Never both on one Deployment', 'CI runs <code>set image</code>, Argo CD restores what Git says — they fight.', 'do2'))}` },

  { t: 'If you push: give CI a narrow key', body: two(
    yml(`apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ci-deployer
  namespace: labflow-ci
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "patch"]
  - apiGroups: ["apps"]
    resources: ["replicasets"]
    verbs: ["get", "list", "watch"]`, { sm: true, hl: [9] }) + `<p class="cap" style="margin:0">ci/deployer-role.yaml (+ ServiceAccount, RoleBinding). replicasets: for <code>rollout undo</code>.</p>` +
    box('A card for one floor', 'The person changing light bulbs gets a card that opens one floor — not the key ring for the whole building. Never paste the admin kubeconfig into a GitHub secret.', ''),
    sh(`  patch  deployments  in labflow-ci   yes
  watch  deployments  in labflow-ci   yes
  list   replicasets  in labflow-ci   yes
  delete deployments  in labflow-ci   no
  get    secrets      in labflow-ci   no
  create pods         in labflow-ci   no
  patch  deployments  in labflow-dev  no

pull secret type: kubernetes.io/dockerconfigjson
decoded with base64 only: {"auths":{"ghcr.io":{"username":
"your-name","password":"NOT-A-REAL-TOKEN","a…`, { title: '06-rbac.mjs (simulation, header translated; last line wrapped)', sm: true, hl: [5] }) +
    box('“get secrets: no” is not yet safe', 'Whoever can <b>patch a Deployment</b> can edit the Pod template: their own image, mount a Secret, read it from inside. Creating workloads implicitly grants the namespace’s Secrets — guard the deploy key, separate namespaces by trust.', 'do2'), 'r46') },

  { t: 'A kubeconfig for CI — and how long the key lives', body: two(
    sh(`Cluster "target" set.
User "ci-deployer" set.
Context "ci" created.
Switched to context "ci".

kubectl config view (secrets hidden by kubectl):
…
    server: https://k8s.example.test:6443
  name: target
contexts:
- context:
    cluster: target
    namespace: labflow-ci
    user: ci-deployer
…
    token: REDACTED`, { title: 'node chay/k8s-7-3-cicd/10-kubeconfig.mjs — real kubectl, fake server', sm: true }) +
    `<p class="cap" style="margin:0">A kubeconfig = which building (server + CA) · who you are (token) · a context joining them.</p>`,
    cmp(['How CI gets its key', 'Gain', 'Cost'], [
      ['<code>create token</code> → secret', 'Expires by itself', 'Replace it by hand before it expires (<code>--duration=24h</code> is only a request)'],
      ['Long-lived token Secret', 'No replacing', '<span class="do">Never expires</span>: leaked ⇒ works until you delete the Secret'],
      ['OIDC per run', 'No long-lived key in GitHub', 'Cluster/cloud must trust GitHub; RoleBinding names that identity'],
    ], { fs: 17, kw: 175, hm: ['#404040', G, R] }) +
    sh(`$ TOKEN=$(kubectl -n labflow-ci create token \\
    ci-deployer --duration=24h)
$ kubectl --kubeconfig="$KC" auth can-i patch deployments
$ gh secret set LABFLOW_DEPLOYER_KUBECONFIG \\
    --env ci-demo < "$KC"`, { title: 'reference — create token, can-i, gh secret set not run', sm: true }), 'r46') },

  { t: 'Green CI is not yet a running app', body: two(
    sh(`good image
  step 1: +1 new Pod Ready, then remove old | old Ready=2 new Ready=1
  step 2: +1 new Pod Ready, then remove old | old Ready=1 new Ready=2
  step 3: +1 new Pod Ready, then remove old | old Ready=0 new Ready=3
  rollout status: exit code 0

image that never passes readiness
  step 1: +1 new Pod, not Ready | old Ready=3 new Ready=0
  no progress for 120s -> Progressing=False (ProgressDeadlineExceeded)
  rollout status: exit code != 0, 3 old Pods still serving`, { title: '08-rollout-status.mjs (simulation, header translated) · replicas=3 maxSurge=1 maxUnavailable=0', sm: true, hl: [9] }),
    box('Failed ≠ rolled back', 'No automatic rollback after the deadline. Push: the pipeline runs <code>rollout undo</code>. Pull: <code>git revert</code>.', 'do2'), 'r73') + two(
    sh(`old build still running:
  GET /healthz -> 200            naive smoke test: PASS
  GET /version -> gitSha=aaaaaaa  expected=bbbbbbb  version check: FAIL
new build:
  GET /healthz -> 200            naive smoke test: PASS
  GET /version -> gitSha=bbbbbbb  expected=bbbbbbb  version check: PASS`, { title: 'node chay/k8s-7-3-cicd/07-smoke-version.mjs — two real servers', sm: true, hl: [3] }),
    box('Trap — “is it 200?”', 'The old build answers 200 too. Compare <code>/version</code> with the SHA — <code>ci/check-version.mjs</code> retries, then exits 1.', 'do2'), 'r73') },

  { t: 'Where you are — and what attackers aim at', body: two(
    `<style>.pg .nd .k8-l{padding:6px 12px}.pg .nd .k8-l b{min-width:170px!important;font-size:19px}.pg .nd .k8-l span{font-size:16.5px}</style>` + layers([
      { t: 'API server', s: 'RBAC answers yes/no to CI (push) or Argo CD (pull)', i: 'door', mau: B },
      { t: 'etcd', s: 'stores the new Pod template — the command returns here', i: 'db', mau: G },
      { t: 'controller mgr', s: 'new ReplicaSet within maxSurge / maxUnavailable', i: 'sync', mau: O },
      { t: 'scheduler', s: 'picks a node for each new Pod', i: 'target', mau: N },
      { t: 'kubelet', s: 'pull, run, probe — where ImagePullBackOff is born', i: 'server', mau: R },
      { t: 'Service', s: 'takes in Ready Pods: users meet the new build', i: 'net', mau: G },
    ]) + box('CVE-2025-30066 · March 2025', 'Tags of <b>tj-actions/changed-files</b> were moved to a malicious commit that printed runner secrets into logs. <code>@v4</code> is a pointer too — pin <code>uses:</code> to a full SHA.', 'do2'),
    icards([
      ['key', 'kubeconfig secret leaks', 'Thief does what the Role allows + the Pod-template detour. Revoke, reissue, review.', R],
      ['box', 'Registry image overwritten', 'A pinned digest still pulls the original — but is not proof it is clean (signing: 8.4).', O],
      ['git', 'Config repo taken over', 'With pull, writing Git ≈ deploying. Protect the branch.', B],
    ], 1)) },

  { t: 'cuongthai.com already does push-style CI/CD', body: `
${cmp(['What happened', 'What helps', 'What does not'], [
    ['02/07/2026: a half-built release lacked a route ⇒ 404', 'Version check + smoke test of core routes', 'Kubernetes cannot know a route is missing if no probe asks'],
    ['03/07/2026: two deploys raced, schema behind the image', 'One deploy path, queueing, blocking old builds', 'Migration ordering still has to be designed'],
    ['18/08/2026: wrong Dockerfile, ~7 min of 502', 'Try the image before pushing; readiness + maxUnavailable: 0', 'Without a readiness probe a broken Pod may count as fine'],
    ['23/09/2026: script pushed HEAD at push time ⇒ 26 undeployed commits went up', 'Fix the SHA at the start; record digest + SOURCE_SHA', 'Your own script must still pass the right variable'],
  ], { fs: 17, kw: 330, hm: ['#404040', G, R] })}
${box('When you do not need a cluster pipeline yet', 'One VPS, one person deploying, short interruptions acceptable ⇒ keep Compose. But borrow three habits: <b>pin images</b> by digest or per-commit tag, <b>try the image</b> before pushing, <b>smoke test the version</b>.', 'lam')}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Why not deploy :latest?', 'You cannot tell what runs, two nodes may run two builds, nothing to point back to. A new image under the same tag does not roll the Deployment: the Pod template did not change.'],
    ['1–2 yrs', 'Commit to cluster, step by step?', 'Test, build, try the image, push, write the digest, apply (push) or sync (pull), wait for the rollout, smoke test. <code>kubectl apply</code> only records the wish.'],
    ['1–2 yrs', 'Push vs pull?', 'Who holds the cluster key, and whether there is continuous comparison. Pull is not safer in every way: Git write access and the controller become targets.'],
    ['3+ yrs', 'Two builds finish in the wrong order?', 'Queue with concurrency <b>and</b> check the ancestor relation with the recorded commit — ordering is not guaranteed and old re-runs slip through.'],
  ], { kw: 120, fs: 19, hm: ['#404040', O, G] }) + box('Common mistakes', '“latest is always the newest image” · stopping at apply · “GitOps = CI running kubectl from Git” · “just <code style="white-space:nowrap">git push -f</code>”.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Deploying = changing the <b>image line</b> of the Pod template</li>
<li>Real environments pin <b>digests</b>; a tag is a movable pointer</li>
<li>CI <b>tries</b> the image, pushes, writes the digest into the config repo</li>
<li>Queueing <b>and</b> an ancestor check stop old builds overwriting new</li>
<li>Push ⇒ narrow cluster key · pull ⇒ guard Git write access</li>
<li>Done = rollout succeeded <b>and</b> the right version answers</li>
</ul>
${box('Next', '<b>7.4 — Environments and promotion</b>: dev → staging → prod in one config repo; promote by copying the digest, with approval gates for production.', 'lam')}` },
]);
