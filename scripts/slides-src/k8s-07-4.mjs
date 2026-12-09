/**
 * k8s-07-4 — Kubernetes · Chapter 7 · Lesson 7.4 "Environments and promotion" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s07-packaging-and-delivery.mjs › k8s-7-4-moi-truong.
 * Output terminal = chép NGUYÊN từ bài (kubectl 1.34.1 + git 2.51.1 thật trên máy soạn, không có cụm): 01-ba-moi-truong (bảng
 * field), 02-nhanh, 03-thang-cap, 04-kiem-pr, 05-base, 09-quay-lui, khối patch dev (memory 64Mi). Digest/SHA = giá trị mẫu của bài.
 * Các chương trình MÔ PHỎNG 06/07/08 in dòng tiêu đề tiếng Việt "MÔ PHỎNG (không phải …)" ⇒ slide bỏ dòng đó (ghi "Vietnamese
 * header translated"), phần còn lại giữ đúng chữ hoặc dựng thành bảng. Lệnh cần cụm/Argo CD mà bài ghi "not run" ⇒ "reference".
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-07-4', code: 'K8S 7.4', title: 'Environments and promotion', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const MK = (id, m = N) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker></defs>`;

/* Ví von: món mới — bếp thử (dev) → chi nhánh tổng duyệt (staging) → mọi chi nhánh bán (prod); CÙNG một công thức (digest). */
const kitchens = () => {
  const W = 1110, H = 250;
  const st = (x, m, icon, t, q, d1, d2) => `<rect x="${x}" y="10" width="320" height="180" rx="14" fill="${m}10" stroke="${m}" stroke-width="2.5"/>` +
    ic(icon, { x: x + 16, y: 24, s: 34, m }) +
    `<text x="${x + 62}" y="48" font-size="22" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 160}" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#333">${q}</text>` +
    `<text x="${x + 160}" y="128" text-anchor="middle" font-size="16" fill="#555">${d1}</text>` +
    `<text x="${x + 160}" y="152" text-anchor="middle" font-size="16" fill="#555">${d2}</text>`;
  const ar = (x1, x2) => `<line x1="${x1}" y1="100" x2="${x2}" y2="100" stroke="${N}" stroke-width="3.2" marker-end="url(#kt)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('kt')}`;
  s += st(0, B, 'laptop', 'dev · test kitchen', 'Does it work together?', 'changes constantly, may break', 'fake data');
  s += st(395, O, 'search', 'staging · rehearsal', 'Behaves when run for real?', 'config close to prod', 'QA (testers) look here');
  s += st(790, G, 'user', 'prod · every branch', 'Real users', 'real data; changes approved', 'and reversible');
  s += ar(322, 391) + ar(717, 786);
  s += `<rect x="130" y="204" width="850" height="40" rx="10" fill="#fff3c4" stroke="${O}" stroke-width="2"/>` + ic('lock', { x: 146, y: 210, s: 28, m: N }) +
    `<text x="570" y="231" text-anchor="middle" font-size="17" font-weight="700" fill="#333">All three cook the SAME recipe = the same image digest; “almost identical” wastes both trials</text>`;
  return s + '</svg>';
};

/* Ba lớp chốt duyệt: Git (ai được merge) · công cụ giao hàng (ai được sync, giờ nào) · cụm (ai được sửa trực tiếp). */
const gates = () => {
  const W = 560, H = 330;
  const g = (y, m, icon, t, s1, s2) => `<rect x="0" y="${y}" width="560" height="96" rx="12" fill="${m}10" stroke="${m}" stroke-width="2.4"/>` +
    `<circle cx="44" cy="${y + 48}" r="27" fill="#fff" stroke="${m}" stroke-width="2"/>` + ic(icon, { x: 29, y: y + 33, s: 30, m }) +
    `<text x="88" y="${y + 34}" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="88" y="${y + 60}" font-size="16" fill="#333">${s1}</text>` +
    `<text x="88" y="${y + 82}" font-size="16" fill="#333">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += g(0, B, 'git', 'Layer 1 · Git', 'Who may merge into the prod folder:', 'branch protection + CODEOWNERS + checks');
  s += g(116, O, 'rocket', 'Layer 2 · Delivery tool', 'Who may sync prod, and at what hours:', 'AppProject, roles, sync windows');
  s += g(232, G, 'shield', 'Layer 3 · Cluster', 'Who may edit objects directly: RBAC (8.1).', 'Developers are usually read-only on prod');
  return s + '</svg>';
};

/* Một chìa khoá CI, một kho: cả ba thư mục môi trường đều với tới được. */
const keyReach = () => {
  const W = 1110, H = 118;
  const fold = (x, m, t, s1) => `<rect x="${x}" y="34" width="190" height="72" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    ic('folder', { x: x + 12, y: 55, s: 28, m }) + `<text x="${x + 50}" y="66" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${m}">${t}</text>` +
    `<text x="${x + 50}" y="90" font-size="14.5" fill="#444">${s1}</text>`;
  const ar = (x1, y1, x2, y2, m) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" stroke-width="2.6" marker-end="url(#kr)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('kr')}`;
  s += `<rect x="0" y="34" width="190" height="72" rx="11" fill="#fff" stroke="${O}" stroke-width="2.3"/>` + ic('key', { x: 12, y: 55, s: 28, m: O }) +
    `<text x="50" y="66" font-size="17" font-weight="800" fill="${O}">CI bot key</text><text x="50" y="90" font-size="14.5" fill="#444">write on the repo</text>`;
  s += `<rect x="250" y="4" width="860" height="110" rx="14" fill="#f7f7f7" stroke="#999" stroke-width="1.8" stroke-dasharray="6 4"/>` +
    `<text x="266" y="23" font-family="Menlo,monospace" font-size="14" fill="#666">labflow-gitops (one repository, branch main)</text>`;
  s += fold(300, G, 'dev/', 'meant for CI');
  s += fold(560, O, 'staging/', 'also reachable');
  s += fold(820, R, 'prod/', 'also reachable!');
  s += ar(192, 70, 296, 70, G) + `<path d="M192,84 C300,118 520,118 556,90" fill="none" stroke="${O}" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#kr)"/>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 7 — Packaging and delivery', bai: '7.4' }, [
  { cover: true, t: 'Environments<br>and promotion', sub: 'Move one tested image up a step —<br>after the right person agrees.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Set up <b>dev → staging → prod</b> in one config repo — one folder each</li>
<li><b>Promote by copying a digest</b>, never by rebuilding</li>
<li>Gate promotion on <b>evidence</b> and a <b>machine check</b> on the PR</li>
<li>Put <b>approval gates</b> in place that one person cannot pass alone</li>
<li>Roll back one environment without touching the others</li>
</ul>
${box('Already met in Deploy VPS 14.1 and GitHub Actions 9.4', 'One image with several configurations; a GitHub environment can require a person to approve. New here: in a GitOps world, <b>which line</b> changes when you “ship to prod” — and <b>who</b> may change it.', 'lam')}` },

  { t: 'Three environments, three different questions', body: `
${kitchens()}
${two(cmp(['Thing', 'May it differ?'], [
    ['Image (digest)', '<span class="do">No</span> — only the timing: dev first, prod later'],
    ['Replicas, requests/limits', '<span class="xanh">Yes</span> — prod usually has more'],
    ['Log level, addresses, domain', '<span class="xanh">Yes</span> — it lives in the overlay'],
    ['Secrets, DB, storage, email keys', '<b>Must</b> differ — sharing lets a test damage real data'],
    ['Kubernetes version, infra shape', 'Should match — the more they differ, the less staging tells'],
  ], { fs: 16.5, kw: 260, hm: ['#404040', B] }),
  box('SWP391 case', 'Student A demos LabFlow to the lecturer just as student B pushes half-finished code to the same machine. Two environments prevent that.', ''), 'r64')}` },

  { t: 'Namespaces or separate clusters', body: two(
    `<style>.pg .nd .k8-l b{min-width:150px!important}</style>` + layers([
      { t: 'Separated', s: 'object names · Role/RoleBinding · ResourceQuota', i: 'folder', mau: G },
      { t: 'Needs setup', s: 'network: every Pod reaches every Pod ⇒ NetworkPolicy (8.2)', i: 'net', mau: O },
      { t: 'Still shared', s: 'API server, etcd, nodes, CRDs, StorageClasses, webhooks', i: 'server', mau: R },
    ]) + box('Quota ⇒ Pods must declare requests', 'With a quota on <code>requests.cpu</code>/<code>memory</code>, a Pod without them (and no LimitRange) is rejected at creation.', 'lam'),
    cmp(['Separation', 'Fits when', 'Price'], [
      ['3 namespaces, 1 cluster', 'student projects, small teams, learning', 'shared fate when the cluster breaks or upgrades'],
      ['prod alone; dev + staging together', 'common once prod has real customers', 'one more cluster to pay for'],
      ['one cluster per environment', 'strong isolation: client, audit', '3× the operations work'],
    ], { fs: 17.5, kw: 170, hm: ['#404040', G, R] }) +
    box('A drawer is not a separate house', 'A dev load test eats a node’s CPU ⇒ prod Pods there slow down (quota reduces, not removes, the risk). A cluster upgrade hits all three at once.', 'do2')) },

  { t: 'Three environments rendered from one repo', body: two(
    yml(`namespace: labflow-dev
resources:
  - ../../base
  - quota.yaml
replicas:
  - name: labflow-api
    count: 1
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_ENV=dev
      - LOG_LEVEL=debug
images:
  - name: nginx
    digest: sha256:83061fd15a1fe98e0b82e9d…`, { sm: true, hl: [4, 15] }) + `<p class="cap" style="margin:0">overlays/dev/kustomization.yaml (header lines left out, digest cut). nginx stands in for the LabFlow API so it runs on kind without building an image.</p>`,
    sh(`field         dev               staging           prod
namespace     labflow-dev       labflow-staging   labflow-prod
replicas      1                 2                 3
LOG_LEVEL     debug             info              info
image digest  83061fd15a1f      5690677f8edc      5690677f8edc
quota         dev-quota         -                 -`, { title: 'node chay/k8s-7-4-moi-truong/01-ba-moi-truong.mjs (end of output)', sm: true, hl: [5] }) +
    icards([
      ['rocket', 'A build on its way up', 'Dev runs a newer image; staging and prod are still on the previous one — the normal state.', B],
      ['shield', 'dev-quota', 'pods 10 · requests.cpu 500m · requests.memory 512Mi — dev cannot take more than its share.', O],
    ], 1), 'r46') },

  { t: 'One folder per environment, not one branch', body: two(
    sh(`branch dev : replicas: 1 | image: labflow-api:v2 | logLevel: debug
branch prod: replicas: 3 | image: labflow-api:v1 | logLevel: info

"promote" with: git merge dev   (no conflict)
branch prod: replicas: 3 | image: labflow-api:v2 | logLevel: debug`, { title: 'node chay/k8s-7-4-moi-truong/02-nhanh.mjs — real Git', sm: true, hl: [5] }),
    box('No conflict — and prod logs at debug', 'You only wanted image v2, but a merge has no notion of “just the image”.', 'do2'), 'r64') + two(
    sh(`gitops/
  apps/labflow/base/            (shared part)
  apps/labflow/overlays/dev/
      kustomization.yaml  SOURCE_SHA  quota.yaml
  apps/labflow/overlays/staging/
      kustomization.yaml  SOURCE_SHA
  apps/labflow/overlays/prod/
      kustomization.yaml  SOURCE_SHA
  apps/labflow/promotion/policy.yaml
  tools/      set-digest.mjs  promote.mjs
              check-promotion.mjs
  .github/    CODEOWNERS
              workflows/check-promotion.yaml`, { title: 'one branch, one folder per environment (layout)', sm: true }),
    icards([
      ['git', 'Do not model environments as branches', 'Kostis Kapelonis (2021, now on the Octopus blog) reaches the same conclusion for manifest repos.', B],
      ['search', 'Compare two folders at one commit', 'That is how prod differs from staging. SOURCE_SHA records the code commit the image was built from (7.3).', G],
    ], 1)) },

  { t: 'Promotion copies a digest — it does not rebuild', body: `
${flow([
    { t: '1 · CI builds once', s: 'one digest → dev overlay', mau: B },
    { t: '2 · dev behaves', s: 'PR: copy digest → staging', mau: O },
    { t: '3 · QA signs', s: 'PR: same digest → prod', mau: N },
    { t: '4 · on-duty syncs', s: 'Deployment rolls Pods', mau: G },
  ], { h: 110, fs: 19 })}
${two(sh(`before : dev=83061fd15a1f  staging=5690677f8edc  prod=5690677f8edc
promote dev -> staging
  digest 5690677f8edc -> 83061fd15a1f
  source c79aa65 -> 909c5e9
after  : dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc

git diff --stat
apps/labflow/overlays/staging/SOURCE_SHA         | 2 +-
 apps/labflow/overlays/staging/kustomization.yaml | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)

try to skip staging:
  exit 1: promote: dev -> prod is not one step of dev -> staging -> prod`, { title: 'node chay/k8s-7-4-moi-truong/03-thang-cap.mjs (excerpt)', sm: true, hl: [5, 13] }),
  box('Two lines in two files', 'A reviewer reads the whole promotion in seconds. <code>promote.mjs</code> allows exactly one step and refuses a <code>newTag</code>: “a tag can move”.', 'xanh') +
  box('Trap — one image per environment', 'Common with frontends: config baked in at build time (Next.js <code>NEXT_PUBLIC_</code>) ⇒ a “staging image” and a “prod image”. What was tested is not what is released. Read config at run time.', 'do2'), 'r64')}` },

  { t: 'The gate before promotion: evidence, not a feeling', body: two(
    yml(`chain: [dev, staging, prod]
gates:
  staging:
    minSoakMinutes: 30
    require: [rolloutOk, smokeOk]
  prod:
    minSoakMinutes: 1440
    require: [rolloutOk, smokeOk, qaSignOff]`, { sm: true, hl: [7, 8] }) +
    box('Soak time', 'Time in the lower step for slow faults to surface.', 'lam'),
    cmp(['Request (program 08)', 'Verdict'], [
      ['→ staging, build 42 just in dev', '<span class="do">STOP</span>: soaked 3 of 30 minutes'],
      ['→ staging, 45 minutes later', '<span class="xanh">GO</span>: open the promotion pull request'],
      ['→ prod, 2 h in staging, “looks fine”', '<span class="do">STOP</span>: qaSignOff is false; soaked 120 of 1440'],
      ['→ prod, next day, QA has signed', '<span class="xanh">GO</span>: open the promotion pull request'],
      ['→ prod, signed, but smoke test failed', '<span class="do">STOP</span>: smokeOk is false'],
    ], { fs: 16, kw: 250, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">08-cong.mjs — simulation of the lesson’s own rules (Vietnamese header translated).</p>`, 'r46') +
    cmp(['Evidence', 'Obtained with', 'Does not prove'], [
      ['rolloutOk', '<code>rollout status</code> or Argo CD Healthy', 'correct answers for the business'],
      ['smokeOk', 'core routes, ask <code>/version</code> (7.3)', 'it survives real load'],
      ['qaSignOff', 'QA records approval on the PR', 'anything QA did not try'],
      ['soak time', 'previous merge time + error graphs', 'faults only real data shows'],
    ], { fs: 16, kw: 130, hm: ['#404040', G, R] }) },

  { t: 'A machine check on the PR: was it one step below?', body: two(
    sh(`PR "prod: promote build 42"
  staging: image unchanged
  prod: new digest 83061fd15a1f was in staging -> ok
  check exit 0

PR "prod: hotfix straight to prod"
  staging: image unchanged
  prod: new digest 01a3e9b8e5f5 NEVER in staging -> REJECT
  check exit 1

PR "staging+prod: build 43 in one go"
  staging: new digest d4bd36680e02 NEVER in dev -> REJECT
  prod: new digest d4bd36680e02 NEVER in staging -> REJECT
  check exit 1`, { title: 'node chay/k8s-7-4-moi-truong/04-kiem-pr.mjs — real Git', sm: true, hl: [8, 12, 13] }) +
    yml(`      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - run: npm install --no-save js-yaml@4
      - run: node tools/check-promotion.mjs . "origin/$GITHUB_BASE_REF"`, { sm: true, hl: [3] }) + `<p class="cap" style="margin:0">check-promotion.yaml (steps). PR 3 fails twice: only <b>merged</b> history counts.</p>`,
    icards([
      ['search', 'git log -S&lt;digest&gt;', 'Finds commits that changed how often the string occurs — asked of the <b>base</b> branch, not the PR.', B],
      ['check', 'Run on every PR', '<code>fetch-depth: 0</code> (else no history), marked <b>required</b> in branch protection. Parsed only.', G],
      ['warn', 'Proves less than you think', '“In staging history” = staging was <i>asked</i> to run it, not that it was healthy. A patch can sneak past.', R],
    ], 1), 'r64') },

  { t: 'Editing base edits prod too', body: `
${sh(`one edit in base/deployment.yaml: memory: 32Mi -> memory: 8Gi

dev      memory request 32Mi  ->  memory request 8Gi
staging  memory request 32Mi  ->  memory request 8Gi
prod     memory request 32Mi  ->  memory request 8Gi`, { title: 'node chay/k8s-7-4-moi-truong/05-base.mjs — a typo in base', hl: [5] })}
${box('A “small, base-only” PR changes prod without going through dev or staging', 'Image promotion goes one step at a time; <code>base/</code> does not — all three overlays read it. Dev and staging auto-sync and take it at once; manually synced prod shows OutOfSync and takes it at the <b>next click</b>, mixed into another release.', 'do2')}
${flow([
    { t: '1 · dev overlay', s: 'add a patch, try it in dev', mau: B },
    { t: '2 · staging', s: 'copy, separate PR, QA looks', mau: O },
    { t: '3 · prod', s: 'copy, PR, release approves', mau: N },
    { t: '4 · fold into base', s: 'delete patches, same render', mau: G },
  ], { h: 130, fs: 20 })}
<p class="cap" style="margin:0">Configuration climbs the steps the same way an image does — the next slide writes step 1.</p>` },

  { t: 'Step 1: a patch in the dev overlay', body: two(
    yml(`patches:
  - patch: |-
      apiVersion: apps/v1
      kind: Deployment
      metadata:
        name: labflow-api          # the Deployment name
      spec:
        template:
          spec:
            containers:
              - name: api          # the container name
                resources:
                  requests:
                    memory: 64Mi   # only the field that changes`, { sm: true, hl: [14] }) + `<p class="cap" style="margin:0">appended (cat &gt;&gt; … &lt;&lt;'EOF') to a copy: lab74-patch/apps/labflow/overlays/dev/kustomization.yaml</p>`,
    sh(`dev:             memory: 64Mi
staging:             memory: 32Mi
prod:             memory: 32Mi`, { title: 'kubectl kustomize … | grep -E \'^ +memory:\' for each env', hl: [1] }) +
    icards([
      ['file', 'A strategic merge patch', 'apiVersion, kind, metadata.name pick the object; the container name picks the container; whatever you leave out stays.', B],
      ['sync', 'Only dev changed — and step 4 is provable', 'Copy the block to staging, then prod (one PR each). After folding into base, the render is identical.', G],
    ], 1), 'r64') },

  { t: 'Who approves: three layers of gates', body: two(
    gates() + box('The four-eyes principle', 'Changing the chain’s menu needs the signature of the person in charge — and whoever wrote the proposal does not sign for themselves.', ''),
    sh(`# The LAST matching line wins.
*                                  @your-org/dev
/apps/labflow/base/                @your-org/release
/apps/labflow/overlays/staging/    @your-org/qa
/apps/labflow/overlays/prod/       @your-org/release
/apps/labflow/promotion/           @your-org/release
/tools/                            @your-org/release
/.github/                          @your-org/release`, { title: 'gitops/.github/CODEOWNERS', sm: true, hl: [5] }) +
    box('An owner without write access disables the gate', 'A person or team in CODEOWNERS must have <b>write</b> permission (a team: visible + write as a team). Check: errors shown on the file, then a harmless test PR on prod must stay blocked.', 'do2'), 'r46') },

  { t: 'CODEOWNERS is only half: turn on the rules', body: two(
    cmp(['PR (program 06)', 'Result'], [
      ['1 · change dev, approved by an', '<span class="xanh">can merge</span>'],
      ['2 · change prod, approved by a teammate', '<span class="do">BLOCKED</span>, still needs @your-org/release'],
      ['3 · change prod, approved by release', '<span class="xanh">can merge</span>'],
      ['4 · release engineer approves own change', '<span class="do">BLOCKED</span>, still needs @your-org/release'],
      ['5 · “small” change in base', '<span class="do">BLOCKED</span>, still needs @your-org/release'],
      ['6 · dev + prod in one PR', '<span class="do">BLOCKED</span>, still needs @your-org/dev'],
    ], { fs: 17, kw: 300, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">06-codeowners.mjs — simulation (Vietnamese header translated); authors cannot approve their own pull requests.</p>`,
    `<p style="margin:0;font-size:21px">A CODEOWNERS file alone only <b>asks</b> for review. On <code>main</code> enable:</p>` +
    steps([
      'Require a PR + <b>review from Code Owners</b>',
      'Require status checks — the PR check from before',
      '<b>Dismiss stale approvals</b> when new commits change the diff',
      '<b>Do not allow bypassing</b> — admins are exempt by default',
    ]) + box('Check your plan', 'Private repos: depends on the GitHub plan. Working alone, use account names instead of teams.', 'lam'), 'r64') },

  { t: 'Trap: CI’s key can write the prod folder', body: `
${box('“CI only writes the dev folder”', 'Write permission on GitHub is granted <b>per repository, not per folder</b>. In 7.3 CI pushes straight to <code>main</code> — the same key can write the prod overlay. Require a PR and CI’s direct push is rejected: pick one way out.', 'do2')}
${keyReach()}
${cmp(['Way out', 'Gain', 'Loss'], [
    ['CI opens a PR for dev instead of pushing', 'every change uses the same door', 'dev is slower; who merges the bot’s PR?'],
    ['Let the bot bypass the rules', 'pipeline unchanged', '<span class="do">the bot — or whoever steals its key — writes prod unreviewed</span>'],
    ['Separate config repository for prod', 'CI’s key does not reach prod', 'promotion spans two repos; the PR check must change'],
  ], { fs: 17, kw: 330, hm: ['#404040', G, R] })}
${box('', 'Push-style deploys put the gate in a <b>GitHub environment</b> (up to 6 reviewers, prevent self-review) — on Free/Pro/Team only for public repos; admins bypass unless turned off. Push rulesets can also block by path.', 'lam')}` },

  { t: 'Argo CD: separate rights, pick the hours for prod', body: `
${yml(`  roles:
    - name: releaser
      policies:
        - p, proj:labflow-prod:releaser, applications, get, labflow-prod/*, allow
        - p, proj:labflow-prod:releaser, applications, sync, labflow-prod/*, allow
      groups:
        - your-org:release
  syncWindows:
    - kind: allow
      schedule: "0 9 * * 1-4"
      duration: 7h
      timeZone: Asia/Ho_Chi_Minh
      applications: [labflow-prod]`, { sm: true, hl: [5, 10] })}
${two(sh(`allow  "0 9 * * 1-4" for 7h
deny   "0 12 * * *" for 1h
Tue 2026-12-08 10:30  labflow-prod  allowed
Tue 2026-12-08 12:30  labflow-prod  blocked: inside a deny window
Tue 2026-12-08 17:00  labflow-prod  blocked: outside every allow window
Fri 2026-12-11 10:30  labflow-prod  blocked: outside every allow window
Fri 2026-12-11 10:30  labflow-dev   allowed (no window names it)`, { title: '07-cua-so.mjs (simulation; excerpt)', sm: true, hl: [4] }),
  box('Deny beats allow', 'Above: <code>project-prod.yaml</code> (excerpt; a deny window blocks 12:00 for 1 h). No Fridays is a choice — write down the emergency path. Run <code>argocd app diff</code> before syncing.', 'lam'), 'r64')}` },

  { t: 'Rollback and hotfixes', body: `
${sh(`start                     dev=83061fd15a1f  staging=5690677f8edc  prod=5690677f8edc
after staging PR          dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc
after prod PR             dev=83061fd15a1f  staging=83061fd15a1f  prod=83061fd15a1f
git revert HEAD           dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc

history of the prod folder:
- Revert "prod: promote build 42"
- prod: promote build 42
- seed`, { title: 'node chay/k8s-7-4-moi-truong/09-quay-lui.mjs — real Git', hl: [4] })}
${icards([
    ['sync', 'One environment only', 'Revert that environment’s promotion commit, then sync. The prod folder’s history answers “what ran yesterday”.', G],
    ['db', 'The database does not turn back', 'Expand then contract (GitHub Actions 9.3).', R],
    ['warn', 'Staging still holds the bad build', 'The PR check would let it into prod again — fix it in dev so staging gets a good build.', O],
    ['fire', 'Hotfix = same road, shorter soak', 'By a rule written in advance. <code>kubectl edit</code> prod ⇒ the next sync overwrites it.', N],
  ], 4)}` },

  { t: 'Where you are — and where people aim', body: two(
    `<style>.pg .nd .k8-l{padding:6px 12px}.pg .nd .k8-l b{min-width:150px!important;font-size:19px}.pg .nd .k8-l span{font-size:16.5px}</style>` + layers([
      { t: 'Git (outside)', s: 'PR approved and merged — the cluster knows nothing yet', i: 'git', mau: B },
      { t: 'Argo CD', s: 'dev + staging apply automatically; prod waits for a click', i: 'eye', mau: O },
      { t: 'API server', s: 'authentication, RBAC, admission', i: 'door', mau: N },
      { t: 'etcd', s: 'stores the new Pod template — only the digest changed', i: 'db', mau: G },
      { t: 'controller mgr', s: 'new Pods; ResourceQuota checked here', i: 'sync', mau: R },
      { t: 'kubelet', s: 'pulls exactly the content that was tested', i: 'server', mau: B },
    ]) + box('Quota exceeded?', '<code>kubectl apply</code> still succeeds — the <b>new Pods</b> are rejected (FailedCreate), the rollout stalls: <code>describe rs</code>.', 'lam'),
    cmp(['Aim', 'What happens', 'Defence'], [
      ['The gate itself', 'a PR changes prod and loosens CODEOWNERS or the check', 'owners for <code>/.github/</code>, <code>/tools/</code>'],
      ['After approval', 'an old signature covers new content', 'dismiss stale approvals'],
      ['Back door', 'a cluster admin runs <code>kubectl apply</code>', 'only the controller writes prod'],
      ['Dev → prod', 'a compromised dev Pod calls the prod DB', 'NetworkPolicy (8.2) or another cluster'],
      ['Secrets in dev', 'prod Secrets copied for convenience', 'each environment its own keys'],
    ], { fs: 16.5, km: '${R}', hm: [R, '#404040', G] })) },

  { t: 'cuongthai.com — and when you do NOT need this', body: `
${cmp(['What happened', 'This lesson helps', 'It does not'], [
    ['10 Oct 2026: local tests with the real R2 keys left junk in the prod bucket; a run sent real email', 'Separate keys and services per environment; non-prod uses a sandbox', 'Namespaces help nothing if real keys still sit in dev config'],
    ['3 Jul 2026: two deploys raced, schema behind the image', 'A single promotion path', 'Migration order still has to be designed'],
    ['19–20 Aug 2026: several sessions released the desktop app; one version built twice', 'Build once, promote by copying its identifier', 'Queuing does not block duplicates; a check is needed'],
    ['18 Aug 2026: wrong Dockerfile, ~7 min of 502', 'A lower environment running the same image shows it restarting', 'Only if the same image is tried, not a different build'],
  ], { fs: 16, kw: 330, hm: ['#404040', G, R] })}
${box('Good enough for one person on one VPS', 'Compose on your own machine as dev, a trial run of the exact image against a fake database, tags by commit, old images kept for rollback, real keys only on the server. Add staging and approvers when a <b>second person</b> deploys or a prod bug costs <b>someone else</b> money or data.', 'lam')}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'dev vs staging vs prod?', 'Different purpose, configuration, data and who may change them — the <b>same image</b>, so test results say something about prod.'],
    ['1–2 yrs', 'Prod runs what was tested?', 'Build once, pin the digest, promote by copying, check on the PR, compare versions after deploy. A SHA tag can still be overwritten.'],
    ['1–2 yrs', 'Are namespaces enough?', 'For names, rights and quota — not for network by default, nodes, the control plane or cluster-scoped objects.'],
    ['3+ yrs', 'Design prod approval', 'Per-folder PRs + CODEOWNERS + required checks, no self-approval, sync is a separate right, time windows, audited emergency path.'],
  ], { kw: 120, fs: 19, hm: ['#404040', O, G] }) + box('Common mistakes', '“Each environment builds its own image” · “same commit = same image” · “Pods in different namespaces cannot talk” · “add more approvers” — signatures without reading the diff add no safety.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>The <b>image is identical</b> everywhere; config, data and keys are separate</li>
<li>Namespaces split names, rights, quota — <b>not</b> a network wall</li>
<li>One folder per environment; promotion <b>copies a digest</b> through a PR</li>
<li>The machine checks the step below; the reviewer reads diff + evidence</li>
<li>Approval counts only without self-approval, without bypass, gates guarded</li>
<li>Editing base edits prod: config changes climb the steps too</li>
</ul>
${box('Next', '<b>7.5 — Lab 7</b>: a release path with Helm, GitOps and promotion that survives bad days — the chapter’s project milestone.', 'lam')}` },
]);
