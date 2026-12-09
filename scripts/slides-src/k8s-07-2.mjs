/**
 * k8s-07-2 — Kubernetes · Chapter 7 · Lesson 7.2 "GitOps with Argo CD" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s07-packaging-and-delivery.mjs › k8s-7-2-gitops.
 * Output terminal = chép NGUYÊN từ bài (kubectl 1.34.1 + git 2.51.1 thật trên máy soạn, không có cụm): 01-doc-yaml (phần kustomize),
 * 02-git-su-that. Các chương trình MÔ PHỎNG 03/04/05/06/07 in dòng tiêu đề tiếng Việt "MÔ PHỎNG (không phải Kubernetes thật)…" ⇒
 * slide bỏ/dịch dòng đó (ghi "Vietnamese header translated"), phần còn lại (vốn tiếng Anh) giữ đúng chữ hoặc dựng lại thành bảng.
 * Lệnh cần cụm kind mà bài ghi "not run" ⇒ terminal nhãn "reference", không kèm output.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, steps, timeline, loop } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-07-2', code: 'K8S 7.2', title: 'GitOps with Argo CD', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const MK = (id, m = N) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker></defs>`;

/* Ví von: sổ quy tắc gốc ở trụ sở (Git) — giám sát chi nhánh (Argo CD) đọc sổ, nhìn bếp (cụm), báo "lệch"; dặn miệng đầu bếp (kubectl edit) ✗. */
const rulebook = () => {
  const W = 1110, H = 230;
  const ar = (x1, y1, x2, y2, m = N, d = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" stroke-width="3" ${d ? `stroke-dasharray="${d}"` : ''} marker-end="url(#rb)"/>`;
  const card = (x, w, m, icon, t, s1, s2) => `<rect x="${x}" y="20" width="${w}" height="150" rx="14" fill="${m}10" stroke="${m}" stroke-width="2.5"/>` +
    ic(icon, { x: x + w / 2 - 20, y: 32, s: 40, m }) +
    `<text x="${x + w / 2}" y="102" text-anchor="middle" font-size="21" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="128" text-anchor="middle" font-size="16" fill="#444">${s1}</text>` +
    `<text x="${x + w / 2}" y="150" text-anchor="middle" font-size="16" fill="#444">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('rb')}`;
  s += card(0, 250, B, 'book', 'Master rulebook', 'head office', '= Git (config repo)');
  s += card(330, 250, O, 'eye', 'Supervisor', 'reads the book, looks', '= Argo CD (in the cluster)');
  s += card(660, 250, G, 'server', 'Branch kitchen', 'what is really cooked', '= the cluster');
  s += ar(252, 95, 326, 95) + ar(582, 95, 656, 95);
  s += `<text x="290" y="82" text-anchor="middle" font-size="14" fill="#555">pull</text><text x="619" y="82" text-anchor="middle" font-size="14" fill="#555">compare</text>`;
  s += `<rect x="960" y="20" width="150" height="150" rx="14" fill="#fdf0ee" stroke="${R}" stroke-width="2.5"/>` + ic('user', { x: 1015, y: 32, s: 40, m: R }) +
    `<text x="1035" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">“Cook, add</text>` +
    `<text x="1035" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">salt!”</text>` +
    `<text x="1035" y="152" text-anchor="middle" font-size="15" fill="#444">= kubectl edit</text>`;
  s += ar(958, 95, 912, 95, R, '6 5');
 s += `<rect x="150" y="186" width="810" height="38" rx="9" fill="#fff3c4" stroke="${O}" stroke-width="2"/>` +
    `<text x="555" y="211" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Book ≠ kitchen ⇒ report “out of line” (OutOfSync) — change the book, not the cook</text>`;
  return s + '</svg>';
};

/* Hai cột trạng thái độc lập: Sync status × Health. */
const matrix = () => {
  const W = 620, H = 300;
  const cell = (x, y, m, t, s1, s2) => `<rect x="${x}" y="${y}" width="235" height="116" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + 117}" y="${y + 38}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 117}" y="${y + 68}" text-anchor="middle" font-size="15.5" fill="#333">${s1}</text>` +
    `<text x="${x + 117}" y="${y + 92}" text-anchor="middle" font-size="15.5" fill="#333">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="267" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Healthy</text>`;
  s += `<text x="502" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Progressing / Degraded</text>`;
  s += `<text x="62" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Synced</text>`;
  s += `<text x="62" y="236" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">OutOfSync</text>`;
  s += cell(150, 40, G, '✓ done (almost)', 'matches Git and runs —', 'still call the app');
  s += cell(385, 40, R, 'wrong tag in Git', 'synced exactly as written;', 'Pod cannot pull the image');
  s += cell(150, 172, O, 'drift, app fine', 'someone scaled by hand,', 'or a new commit waits');
  s += cell(385, 172, R, 'investigate', 'read the diff and', 'describe / events / logs');
  return s + '</svg>';
};

/* Pha thắng sóng: PreSync | Sync (wave -1, wave 0) | PostSync. */
const phases = () => {
  const W = 1110, H = 215;
  const lane = (x, w, m, t) => `<rect x="${x}" y="6" width="${w}" height="200" rx="14" fill="${m}0d" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 16}" y="34" font-size="20" font-weight="800" fill="${m}">${t}</text>`;
  const obj = (x, y, w, m, t, wv) => `<rect x="${x}" y="${y}" width="${w}" height="56" rx="10" fill="#fff" stroke="${m}" stroke-width="2"/>` +
    `<text x="${x + 12}" y="${y + 24}" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${m}">${t}</text>` +
    `<text x="${x + 12}" y="${y + 45}" font-size="14.5" fill="#555">${wv}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('ph')}`;
  s += lane(0, 250, B, 'PreSync') + lane(290, 530, O, 'Sync') + lane(860, 250, G, 'PostSync');
  s += obj(14, 56, 222, B, 'Job/labflow-migrate', '① wave 0 — hook');
  s += obj(304, 56, 240, O, 'ConfigMap/…-settings', '② wave -1');
  s += obj(566, 56, 240, O, 'Deployment/labflow-api', '③ wave 0');
  s += obj(566, 128, 240, O, 'Service/labflow-api', '④ wave 0');
  s += obj(874, 56, 222, G, 'Job/labflow-smoke', '⑤ wave 0 — hook');
  s += `<line x1="252" y1="84" x2="300" y2="84" stroke="${N}" stroke-width="3" marker-end="url(#ph)"/>`;
  s += `<line x1="822" y1="84" x2="870" y2="84" stroke="${N}" stroke-width="3" marker-end="url(#ph)"/>`;
  s += `<text x="20" y="150" font-size="15" fill="${R}" font-weight="700">fails ⇒ nothing else starts;</text><text x="20" y="172" font-size="15" fill="${R}" font-weight="700">old version keeps running</text>`;
  s += `<text x="304" y="150" font-size="15" fill="#444">lower wave first;</text><text x="304" y="172" font-size="15" fill="#444">wave -1 still AFTER PreSync</text>`;
  s += `<text x="874" y="150" font-size="15" fill="${R}" font-weight="700">fails ⇒ sync Failed, but</text><text x="874" y="172" font-size="15" fill="${R}" font-weight="700">new version already live</text>`;
  return s + '</svg>';
};

/* Lịch sử git: tốt → hỏng → revert (render giống hệt bản tốt). */
const gitGraph = () => {
 const W = 1110, H = 172;
  const node = (x, m, id, t, s1) => `<circle cx="${x}" cy="72" r="20" fill="#fff" stroke="${m}" stroke-width="5"/>` +
    `<text x="${x}" y="122" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="${m}">${id}</text>` +
    `<text x="${x}" y="146" text-anchor="middle" font-size="16" fill="#333">${t}</text>` +
    `<text x="${x}" y="166" text-anchor="middle" font-size="14.5" fill="#666">${s1}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('gg', G)}`;
  s += `<line x1="150" y1="72" x2="960" y2="72" stroke="#999" stroke-width="5"/>`;
  s += node(150, G, 'a2d42d6', 'labflow v1', 'busybox:1.36 · labflow-env-58cm6htc42');
  s += node(555, R, '88f2b73', 'release v2', 'busybox:1.36-typo · labflow-env-9mtk7h9tbk');
  s += node(960, G, '87e4fbd', 'Revert "release v2"', 'busybox:1.36 · labflow-env-58cm6htc42');
 s += `<path d="M942,50 C800,14 310,14 170,48" fill="none" stroke="${G}" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#gg)"/>`;
  s += `<text x="555" y="18" text-anchor="middle" font-size="15" font-weight="800" fill="${G}">rendered output identical to the good commit: true</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 7 — Packaging and delivery', bai: '7.2' }, [
  { cover: true, t: 'GitOps with Argo CD', sub: 'Change Git — a controller inside the cluster<br>makes the cluster match it.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Lay out a <b>config repo</b> that Argo CD can render (Kustomize, as in 4.4)</li>
<li>Declare an <b>Application</b> and fence it with an <b>AppProject</b></li>
<li>Predict when Argo CD <b>syncs, repairs or deletes</b> on its own</li>
<li>Order a sync with <b>hooks and waves</b> — migrations before new code</li>
<li>Roll back with <b>git revert</b> — and not get overwritten</li>
</ul>
${box('Already met in GitHub Actions 9.3', '<code>git revert</code> only saves you when code or config broke; schema changes need expand-then-contract. New here: how rollback changes when a controller keeps syncing from Git.', 'lam')}` },

  { t: 'The problem: cluster and Git drift apart', body: `
${icards([
    ['user', 'Whose file is running?', 'Everyone has a local copy; which one was applied last?', O],
    ['fire', 'The fix vanished', 'Last night a <code>kubectl edit</code> put out a fire. This morning someone applied the old file.', R],
    ['folder', 'Rebuild from nothing?', 'Which files do you apply, and in what order?', B],
  ], 3)}
${rulebook()}
<p style="margin:0;font-size:22px">The gap between “written down” and “running” is <b>drift</b>. <b>GitOps</b>: write everything you want into Git; a program <b>pulls</b>, <b>compares</b> and <b>applies</b> it.</p>` },

  { t: 'Four principles, one more loop', body: two(
    icards([
      ['file', 'Declarative', 'Write the state you want, not commands to run.', B],
      ['clock', 'Versioned and Immutable', 'Keep the full history; old versions are not rewritten.', O],
      ['sync', 'Pulled Automatically', 'An agent fetches the desired state by itself.', G],
      ['eye', 'Continuously Reconciled', 'It keeps observing and brings reality back in line.', N],
    ], 1) + `<p class="cap" style="margin:0">The four principles of the OpenGitOps group, in plain words.</p>`,
    loop([
      { t: 'pull request', s: 'review, merge', i: 'git', mau: B },
      { t: 'pull + render', s: 'Kustomize / Helm', i: 'file', mau: O },
      { t: 'compare', s: 'Synced / OutOfSync', i: 'search', mau: N },
      { t: 'sync', s: 'apply to API server', i: 'rocket', mau: G },
    ], { w: 560, h: 410, r: 168, bw: 180, c: 'Argo CD', cs: 'one loop up' }) +
    `<p style="margin:0;font-size:20px">Then the <b>Deployment rolls Pods</b> exactly as in chapter 2. Argo CD runs <b>inside</b> the cluster — a CNCF graduated project since 6 Dec 2022. Flux is a similar tool.</p>`, 'r46') },

  { t: 'Git is the source of truth: the config repo', body: two(
    sh(`chay/k8s-7-2-gitops/
  repo/      (what you push to your Git repo)
    apps/labflow/base/      deployment.yaml
                            service.yaml
                            kustomization.yaml
    apps/labflow/overlays/  dev/kustomization.yaml
                            prod/kustomization.yaml
  argocd/    project.yaml  app-dev.yaml  app-prod.yaml
  waves/     settings.yaml  migrate-job.yaml
             api.yaml  smoke-job.yaml`, { title: 'lesson layout (excerpt)', sm: true }) +
    sh(`$ kubectl kustomize repo/apps/labflow/overlays/dev
  ConfigMap  labflow-dev/labflow-env-58cm6htc42
  Service    labflow-dev/labflow-api
  Deployment labflow-dev/labflow-api  replicas=2 image=busybox:1.36`, { title: 'node chay/k8s-7-2-gitops/01-doc-yaml.mjs (excerpt)', sm: true }) +
    box('Trap — re-push :latest', 'Git unchanged ⇒ Argo CD sees <b>Synced</b>, does nothing; old and new images get mixed. Give every build its own tag.', 'do2'),
    icards([
      ['git', 'Separate config repo', 'Changing replicas does not rebuild the app; clean history; different permissions.', B],
      ['tag', 'Pin images and remote bases', 'Immutable tag or digest; a remote base points to a tag or commit.', G],
      ['lock', 'No plain passwords', 'Sealed / External Secrets (lesson 4.3). base64 is readable by anyone with the repo.', O],
    ], 1) + `<p style="margin:0;font-size:20px">Cluster and Git disagree ⇒ <b>Git is right</b>. Argo CD renders one commit + one path.</p>`, 'r64') },

  { t: 'Application: take this folder, put it there', body: two(
    yml(`apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-dev
  namespace: argocd
spec:
  project: labflow
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/dev
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-dev`, { sm: true, hl: [9, 10, 11] }) +
    yml(`  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true`, { sm: true, hl: [2] }) + `<p class="cap" style="margin:0">argocd/app-dev.yaml — a CRD kind added by Argo CD.</p>`,
    cmp(['Field', 'Question it answers'], [
      ['metadata.namespace', 'Where the form lives: <code>argocd</code>'],
      ['spec.project', 'Which project’s fences apply'],
      ['source.repoURL', 'Which Git repo (replace YOUR-NAME)'],
      ['targetRevision', 'Which branch, tag or commit'],
      ['source.path', 'Which directory in the repo'],
      ['destination.server', 'Which cluster — here the one Argo CD runs in'],
      ['destination.namespace', 'Default namespace for the objects'],
      ['CreateNamespace=true', 'Create it if missing — else the sync fails'],
    ], { fs: 17, kw: 170, hm: ['#404040', B] }), 'r64') },

  { t: 'AppProject: the fence around Applications', body: two(
    yml(`apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-gitops.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-dev
    - server: https://kubernetes.default.svc
      namespace: labflow-prod
  clusterResourceWhitelist:
    - group: ""
      kind: Namespace`, { sm: true, hl: [7, 9, 14] }) + `<p class="cap" style="margin:0">argocd/project.yaml</p>`,
    cmp(['Fence', 'Limits'], [
      ['sourceRepos', 'Which repositories its Applications may read'],
      ['destinations', 'Which cluster + namespace they may deploy into'],
      ['clusterResourceWhitelist', 'Which cluster-scoped kinds — here only Namespace'],
    ], { fs: 17, kw: 150, hm: ['#404040', B] }) +
    cmp(['', 'labflow-dev', 'labflow-prod'], [
      ['path', 'overlays/dev', 'overlays/prod'],
      ['syncPolicy', '<code>automated</code> + prune + selfHeal', '<b>no automated block</b>: a person syncs'],
    ], { fs: 17, kw: 120, hm: ['#404040', G, R] }) +
    box('The default project', 'Permits <b>any</b> repo, cluster and kind — fine for learning, dangerous for real use.', 'do2')) },

  { t: 'Install Argo CD on kind, hand in the forms', body: two(
    sh(`$ kubectl config current-context
$ kubectl create namespace argocd
$ kubectl apply -n argocd --server-side \\
    --force-conflicts -f https://raw.githubusercontent.com/\\
argoproj/argo-cd/stable/manifests/install.yaml
$ kubectl -n argocd rollout status \\
    deployment/argocd-server --timeout=300s
$ kubectl -n argocd get secret argocd-initial-admin-secret \\
    -o jsonpath="{.data.password}" | base64 -d; echo
$ kubectl port-forward svc/argocd-server -n argocd 18080:443`, { title: 'reference — needs the kind cluster (not run)', sm: true }) +
    sh(`$ kubectl apply -f chay/k8s-7-2-gitops/argocd/project.yaml
$ kubectl apply -f chay/k8s-7-2-gitops/argocd/app-dev.yaml`, { title: 'reference — the last two manual applies', sm: true }),
    steps([
      'Context starts with <b>kind-</b>; Pods in <code>argocd</code> Running',
      '<code>base64 -d</code> prints the admin password — a Secret is only base64',
      'Browser at <b>localhost:18080</b> (8080 is taken by lesson 0.1’s cluster)',
      'Push <code>repo/</code> to your <b>labflow-gitops</b> repo; replace YOUR-NAME',
      'Status shows <b>Synced Healthy</b> + the commit id of <code>git rev-parse HEAD</code>',
    ]) + box('At work', 'Pin a version, not <code>stable</code>. Private repo ⇒ <code>argocd repo add</code>, never a token in Git.', 'lam'), 'r64') },

  { t: 'Sync status and Health: two different questions', body: two(
    matrix() + `<p class="cap" style="margin:0">Target state = what Git says · live state = what is on the cluster · <b>Refresh</b> = read Git and compare · <b>Sync</b> = move the cluster.</p>`,
    box('Two columns, independent', '<b>Sync status</b> — does the cluster match Git? Synced, OutOfSync.<br><b>Health</b> — is the app running well? Healthy, Progressing, Degraded, Suspended, Missing, Unknown.', 'lam') +
    box('Trap — “Synced” = deployed?', 'A mistyped tag is Synced, then <b>Degraded</b> after <code>progressDeadlineSeconds</code> (600 s). Also need Healthy + a real call to the app.', 'do2') +
    box('How fast?', 'Polled every <b>120 s + up to 60 s</b> jitter ⇒ at most 3 min. Faster: webhook or Refresh.', 'xanh'), 'r64') },

  { t: 'automated, prune, selfHeal: three separate switches', body: `
${cmp(['Switch', 'When on', 'Default'], [
    ['automated: {}', 'A new commit that makes the app OutOfSync is synced automatically', 'no block: wait for a person'],
    ['prune: true', 'Objects removed from Git are deleted from the cluster too', 'off'],
    ['selfHeal: true', 'Manual edits that diverge from Git are synced back', 'off'],
    ['allowEmpty: true', 'Pruning may leave the app with no objects at all', 'off (safety catch)'],
  ], { fs: 20, kw: 210, hm: ['#404040', B, O] })}
${two(box('Two rules often missed', '① Each “commit + parameters” pair is auto-synced <b>once</b>, unless selfHeal is on. ② A failed sync is <b>not retried</b> for the same commit — declare <code>syncPolicy.retry</code>, sync by hand, or push a new commit.', 'lam'),
    box('Trap — prune + renaming files', 'With prune, “no longer in Git” = <b>delete</b>. A new <code>metadata.name</code> deletes the old object; for a PVC the data can go with it. Protect with <code>argocd.argoproj.io/sync-options: Prune=false</code> or <code>Prune=confirm</code>.', 'do2'))}` },

  { t: 'Same four events, three policies', body: `
${cmp(['Event', 'app-dev.yaml (prune + selfHeal)', 'automated: {}', 'manual'], [
    ['1 · new commit c1', 'syncs: apply 3 ⇒ Synced, replicas=2', 'syncs: apply 3 ⇒ Synced', 'waits for a human'],
    ['2 · kubectl scale --replicas=5', '<span class="xanh">syncs back ⇒ replicas=2</span>', '<span class="do">skips: already synced once</span> ⇒ OutOfSync, 5', 'waits ⇒ OutOfSync, 5'],
    ['3 · ConfigMap debug-notes by hand', 'Synced — nothing to do', 'skips ⇒ still OutOfSync', 'waits'],
    ['4 · commit c2 removes service.yaml', '<span class="xanh">delete 1 ⇒ Service=false</span>', 'apply 1 ⇒ replicas=2, <b>Service stays</b>', 'waits ⇒ replicas=5'],
  ], { fs: 17.5, kw: 230, hm: ['#404040', G, O, B] })}
<p class="cap" style="margin:0">node chay/k8s-7-2-gitops/03-mo-phong-dong-bo.mjs — a simulation (Vietnamese header translated); policy 1 is read from argocd/app-dev.yaml itself.</p>
${two(box('debug-notes is left alone — in all three', 'Argo CD manages only objects it tracks (annotation <code>argocd.argoproj.io/tracking-id</code>). An attacker’s brand-new Pod does <b>not</b> show up in your app.', 'do2'),
    box('What the simulation skips', 'Real diffing (only fields declared in Git), the 5 s pause before self-heal, retry and failed syncs.', 'lam'))}` },

  { t: 'Sync order: phase beats wave', body: `
${phases()}
${two(yml(`metadata:
  name: labflow-migrate
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation`, { sm: true, hl: [4] }) +
    yml(`metadata:
  name: labflow-settings
  annotations:
    argocd.argoproj.io/sync-wave: "-1"`, { sm: true, hl: [4] }),
    box('Phase beats wave', 'Lower wave first (default 0) — only <b>within</b> a phase. A migration Job needing the wave -1 ConfigMap fails on first install.', 'lam') +
    box('Helm charts in Argo CD', 'Rendered with <code>helm template</code> only: no <code>helm list</code>, no <code>helm rollback</code>; pre-upgrade hooks ⇒ PreSync.', ''), 'r64')}` },

  { t: 'Rollback: fix the rulebook, not the kitchen', body: `
${gitGraph()}
${two(sh(`$ git diff HEAD~1 --unified=0 (only changed lines)
-      - APP_VERSION=v1
+      - APP_VERSION=v2
-    newTag: "1.36"
+    newTag: "1.36-typo"

$ git revert --no-edit HEAD
after  87e4fbd  image=busybox:1.36  APP_VERSION=v1  labflow-env-58cm6htc42

rendered output identical to the good commit: true`, { title: 'node chay/k8s-7-2-gitops/02-git-su-that.mjs (excerpt; git log drawn above)', sm: true, hl: [7, 9] }),
    icards([
      ['list', 'History keeps three lines', 'The broken release is not erased — three weeks later you still know what happened. Even the hashed ConfigMap name returns to <code>58cm6htc42</code>.', G],
      ['x', 'Not reset --hard + force push', 'History is lost, and whoever holds that commit can push it again.', R],
    ], 1), 'r64')}` },

  { t: 'The familiar shortcuts do not stick', body: cmp(['Way', 'What happens next (program 04)', 'Verdict'], [
      ['A · kubectl rollout undo, selfHeal on', 'next loop syncs ⇒ running <b>1.36-typo</b> again, Synced', '<span class="do">overwritten</span>'],
      ['B · rollout undo, selfHeal off', 'skips (already synced once) ⇒ runs 1.36 but <b>OutOfSync</b>', '<span class="do">Git and cluster disagree</span>'],
      ['C · argocd app rollback, auto on', 'refused: rollback needs automated sync turned off first', '<span class="do">blocked</span>'],
      ['D · git revert (new commit c3)', 'syncs ⇒ running busybox:1.36, Git says busybox:1.36, Synced', '<span class="xanh">the main road</span>'],
    ], { fs: 18, kw: 330, hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">node chay/k8s-7-2-gitops/04-mo-phong-quay-lui.mjs — a simulation (Vietnamese header translated).</p>` + two(
    sh(`# turn off automated sync for this one app
$ argocd app set labflow-dev --sync-policy none
# turn it back on once Git is right
$ argocd app set labflow-dev \\
    --sync-policy automated --self-heal --auto-prune`, { title: 'reference — during an incident (needs the CLI login)', sm: true }) +
    box('Who holds the original?', 'App managed from Git (“app of apps”) or an ApplicationSet ⇒ turn it off <b>there</b>.', 'lam'),
    box('Data does not roll back', 'git revert restores YAML. A dropped column, changed rows, sent emails stay. <code>rollout undo</code> restores only the Pod template — if prune deleted the old hashed ConfigMap, old Pods point at nothing; git revert restores both.', 'do2')) },

  { t: 'Two drivers at one wheel: HPA and Git', body: two(
    timeline([
      ['hpa', '→ 5', 'load 300%'],
      ['argo', '→ 2', 'selfHeal'],
      ['hpa', '→ 5', 'again'],
      ['argo', '→ 2', 'again'],
    ], { hl: [1, 3], h: 210, w: 600 }) +
    cmp(['Setup (program 05)', 'End'], [
      ['replicas in Git, selfHeal on', 'replicas=2 (fight)'],
      ['replicas removed from Git', '<span class="xanh">replicas=5</span>'],
      ['ignoreDifferences only', 'replicas=2'],
      ['+ RespectIgnoreDifferences', '<span class="xanh">replicas=5</span>'],
    ], { fs: 17.5, kw: 290, hm: ['#404040', G] }) + `<p class="cap" style="margin:0">Git replicas=2, total load=300%, target=60% — a simulation (Vietnamese header translated).</p>`,
    yml(`spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
  syncPolicy:
    syncOptions:
      - RespectIgnoreDifferences=true`, { sm: true, hl: [6, 9] }) +
    box('Advice: one field, one owner', 'With an HPA (lesson 6.3), do not write replicas in Git. Without <code>RespectIgnoreDifferences=true</code> Argo CD stops <i>reporting</i> the difference but the next sync still overwrites it.', 'xanh') +
    box('Careful during the switch', 'Removing the replicas line from a running manifest can drop to <b>1 Pod</b> on one apply. Read the HPA migration section on kubernetes.io first.', 'do2'), 'r46') },

  { t: 'Where you are — and a quick diagnosis tree', body: two(
    '<style>.pg .nd .k8-l{padding:7px 12px}.pg .nd .k8-l b{min-width:150px!important;font-size:19px}.pg .nd .k8-l span{font-size:16.5px}</style>' + layers([
      { t: 'repo-server', s: 'Git cache, runs Kustomize/Helm, returns YAML', i: 'git', mau: B },
      { t: 'app-controller', s: 'compares with live state, sets Synced/Health, syncs', i: 'sync', mau: O },
      { t: 'API server', s: 'Argo CD is just a client: authn, authz, admission', i: 'door', mau: N },
      { t: 'etcd', s: 'Applications, AppProjects, applied objects', i: 'db', mau: G },
      { t: 'controllers', s: 'ReplicaSets, Pods, kubelet — not Argo CD’s job', i: 'server', mau: B },
    ]) + `<p class="cap" style="margin:0"><code>argocd-server</code> serves the web UI, the CLI and webhooks.</p>`,
    cmp(['Symptom', 'Look at'], [
      ['manifests cannot be generated', 'repoURL / path, read access, Kustomize or Helm error — run <code>kubectl kustomize</code> locally'],
      ['OutOfSync forever', 'no automated sync; last sync failed; another controller edits the field — read the diff'],
      ['Synced + Progressing / Degraded', 'the app is unwell: describe, events, logs'],
      ['Synced + Healthy, users see errors', 'shallow probe, wrong-meaning config, data — GitOps cannot see it'],
    ], { fs: 17, kw: 190, hm: ['#404040', R] }) +
    box('Git down? Argo CD down?', 'Pods keep running — you only lose shipping (Git) or comparison + self-heal (Argo CD).', 'lam'), 'r46') },

  { t: 'The attacker’s view: merge rights = deploy rights', body: two(
    cmp(['Request (program 07)', 'default', 'labflow'], [
      ['dev app, our repo', 'allow', 'allow'],
      ['a stranger repo', '<span class="do">allow</span>', '<span class="xanh">DENY</span> repo not allowed'],
      ['deploy into kube-system', '<span class="do">allow</span>', '<span class="xanh">DENY</span> destination not allowed'],
      ['repo adds a ClusterRoleBinding', '<span class="do">allow</span>', '<span class="xanh">DENY</span> cluster-scoped kind not allowed'],
    ], { fs: 17.5, kw: 260, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">07-mo-phong-project.mjs — a simulation (Vietnamese header translated); it checks only repo, destination and cluster-scoped kind.</p>` +
    box('CVE-2022-24348 · 3 Feb 2022 · High', 'Helm values file paths could escape (path traversal, also via symlinks in a chart) ⇒ whoever could create or update Applications read data they should not. Patched in 2.1.9, 2.2.4, 2.3.0.', 'do2'),
    icards([
      ['git', 'Protect the config branch', 'Pull requests required, a reviewer, no force push.', B],
      ['shield', 'One narrow AppProject per team', 'Lock down the default project.', G],
      ['lock', 'Hide the UI, use SSO', 'Not on the Internet unless needed; no shared admin account.', O],
      ['sync', 'Treat Argo CD as privileged', 'Follow its advisories, upgrade on a schedule.', N],
    ], 1), 'r64') },

  { t: 'cuongthai.com: what GitOps would and would not fix', body: `
${cmp(['Real incident', 'GitOps helps', 'GitOps does NOT help'], [
    ['3 Jul 2026: two deploy pipelines raced; feed 500, schema behind the image', 'One controller follows the latest branch state; migration goes in PreSync', 'Two CI pipelines can still race to write the tag; a non-backward-compatible migration still breaks'],
    ['23 Sep 2026: script pushed HEAD at push time, not the deployed commit', 'Direction reversed: commit is in Git first; Argo CD records the synced id', 'A not-ready commit on the tracked branch is still deployed'],
    ['18 Aug 2026: wrong Dockerfile, ~7 min of 502', 'Rollback = one revert commit; rolling update + readiness keeps old Pods', 'Cannot know an image is broken before it runs; no auto-rollback'],
  ], { fs: 17, kw: 300, hm: ['#404040', G, R] })}
${box('Not needed yet', 'One VPS, one person, a guarded script + smoke test: Compose is enough — Argo CD would be several more components on a 6 GB machine. Borrow the spirit: compose file + image tag in Git, deploy exactly one commit, no hand edits on the server. For SWP391: learn it on kind, but do not make the demo depend on it.', 'lam')}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'GitOps vs kubectl apply in CI?', 'Desired state in Git; a controller in the cluster keeps pulling, comparing, applying. CI acts only while it runs — and pulling means CI holds no cluster credentials.'],
    ['Fresher', 'Synced while users see errors?', 'Yes: Sync compares manifests, Health says if it runs, neither replaces a check from the user’s side. A wrong tag is still Synced.'],
    ['1–2 yrs', 'Rolling back with GitOps?', 'Revert in the config repo, sync, check Health + smoke test; schema/data separately. <code>rollout undo</code> does not stick: selfHeal re-applies Git.'],
    ['3+ yrs', 'Many teams on one Argo CD?', 'AppProject per team (repos, namespaces, kinds), RBAC on SSO groups, branch protection; maybe a separate Argo CD for prod.'],
  ], { kw: 120, fs: 19, hm: ['#404040', O, G] }) + box('Common mistakes', '“YAML in Git is GitOps” · treating Sync and Health as one · forgetting app rollback is blocked while automated sync is on · leaving everything in the default project.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Desired state in Git; a controller <b>pulls, compares, applies</b></li>
<li><b>Sync status</b>: matches Git? · <b>Health</b>: running well? — read both</li>
<li>automated, <b>prune</b>, <b>selfHeal</b>: three decisions, last two off by default</li>
<li>Standard rollback = <b>git revert</b>; it does not roll back data</li>
<li>One field, one owner: with an HPA, no replicas in Git</li>
<li>Merge rights = deploy rights: protect repo, projects, Argo CD</li>
</ul>
${box('Next', '<b>7.3 — CI/CD into a cluster</b>: from commit to cluster — pin digests, let CI update the manifest, push or pull, narrow permissions, verify what really runs.', 'lam')}` },
]);
