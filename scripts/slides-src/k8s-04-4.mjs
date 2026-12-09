/**
 * k8s-04-4 — Kubernetes · Chapter 4 · Lesson 4.4 "Kustomize for environments" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s04-configuration-and-secrets.mjs › k8s-4-4-kustomize.
 * Output terminal = chép NGUYÊN từ bài (kubectl v1.34.1 + Kustomize v5.7.1 thật trên máy soạn, không có cụm): bản dựng dev,
 * 03-so-sanh, 04-hash, 06-mo-phong-gop (bỏ dòng tiêu đề tiếng Việt "MÔ PHỎNG…"), 07-chot-prod, các thư mục bay/*.
 * Chỉ CẮT đoạn (trích nguyên văn các dòng liền nhau), không sửa chữ. Lệnh chạy trên cụm kind bài ghi "not run" ⇒ terminal "reference".
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-04-4', code: 'K8S 4.4', title: 'Kustomize for environments', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Trôi dạt (drift): chép thư mục k8s-dev → k8s-prod, một tuần sau dev có readinessProbe còn prod thì không. */
const drift = () => {
  const W = 1110, H = 230;
  const folder = (x, m, t, rows, miss) => {
    let s = `<rect x="${x}" y="8" width="300" height="214" rx="14" fill="${m}10" stroke="${m}" stroke-width="2.5"/>` +
      ic('folder', { x: x + 16, y: 18, s: 30, m }) + `<text x="${x + 56}" y="41" font-family="Menlo,monospace" font-size="20" font-weight="700" fill="${m}">${t}</text>`;
    rows.forEach((r, k) => {
      const bad = miss && k === rows.length - 1;
      s += `<rect x="${x + 16}" y="${60 + k * 40}" width="268" height="32" rx="7" fill="${bad ? '#fdf0ee' : '#fff'}" stroke="${bad ? R : '#bbb'}" stroke-width="1.6"${bad ? ' stroke-dasharray="6 4"' : ''}/>` +
        `<text x="${x + 30}" y="${82 + k * 40}" font-family="Menlo,monospace" font-size="15.5" fill="${bad ? R : '#333'}">${r}</text>`;
    });
    return s;
  };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="dr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  s += folder(0, G, 'k8s-dev/', ['deployment.yaml', 'service.yaml', 'ingress.yaml', '+ readinessProbe ✓'], false);
  s += `<line x1="306" y1="115" x2="400" y2="115" stroke="${N}" stroke-width="3" marker-end="url(#dr)"/><text x="353" y="100" text-anchor="middle" font-size="16" fill="#555">cp -r</text>`;
  s += folder(406, O, 'k8s-prod/', ['deployment.yaml', 'service.yaml', 'ingress.yaml', 'readinessProbe ✗'], true);
  s += `<rect x="760" y="30" width="350" height="170" rx="14" fill="#fdf0ee" stroke="${R}" stroke-width="2.5"/>` + ic('warn', { x: 778, y: 46, s: 36, m: R }) +
    `<text x="826" y="72" font-size="22" font-weight="800" fill="${R}">Drift</text>` +
    `<text x="780" y="112" font-size="17" fill="#333">No error appears. The two copies</text>` +
    `<text x="780" y="138" font-size="17" fill="#333">quietly differ — and you find out</text>` +
    `<text x="780" y="164" font-size="17" font-weight="700" fill="#333">during the demo.</text>`;
  return s + '</svg>';
};

/* Đổi selector trên app đang chạy: Deployment bị từ chối, Service vẫn đổi ⇒ mất endpoint. */
const selectorFail = () => flow([
  { t: 'Before', s: 'Service selects app: labflow-api', mau: G },
  { t: 'Deployment', s: 'REJECTED — selector immutable', mau: R },
  { t: 'Service', s: 'updated anyway: + env: prod', mau: O },
  { t: 'Result', s: 'no endpoints, Pods still Running', mau: R },
], { h: 120, fs: 19 });

export const slides = lamDeck({ chuong: 'Chapter 4 — Configuration and secrets', bai: '4.4' }, [
  { cover: true, t: 'Kustomize for<br>environments', sub: 'One set of base manifests —<br>each environment writes down only what differs.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Build a <b>base</b> and <b>overlays</b> for dev, staging and prod</li>
<li>Read the <b>built YAML</b> before applying — <code>kubectl kustomize</code> needs no cluster</li>
<li>Use <b>configMapGenerator</b> so a config change rolls Pods automatically</li>
<li>Choose between <b>strategic merge</b> and <b>JSON patch</b> — and their silent failures</li>
<li>Gate the prod build in CI, and keep secrets out of overlays</li>
</ul>
${box('Key idea', 'A five-line patch with valid syntax can still produce a wrong result. What you review is <b>the final build</b>, not the patch.', 'lam')}` },

  { t: 'Copying a folder makes environments drift apart', body: `
${drift()}
${two(box('The restaurant binder', 'A chain has one standard branch-opening binder. The downtown branch does not rewrite it — it clips on one sheet: “3 kitchen teams here, later closing time”. Fix the binder and every branch gets the fix.', ''),
      icards([
        ['file', 'No templates', 'The base stays ordinary Kubernetes YAML — readable and applicable on its own.', B],
        ['term', 'Built into kubectl since 1.14', '<code>kubectl kustomize &lt;dir&gt;</code> to view · <code>kubectl apply -k &lt;dir&gt;</code> to apply. A SIG CLI subproject (2018).', G],
      ], 1))}` },

  { t: 'Layout: one base, thin overlays', to: true, body: '<style>.pg .nd .k8-l b{min-width:130px!important}</style>' + two(
    sh(`k8s/
  base/               kustomization.yaml
                      deployment.yaml
                      service.yaml  ingress.yaml
  components/tls/     kustomization.yaml
                      add-tls.yaml
  overlays/dev/       kustomization.yaml
                      namespace.yaml
  overlays/staging/   kustomization.yaml
                      namespace.yaml
  overlays/prod/      kustomization.yaml
                      namespace.yaml  patch-api.yaml`, { title: 'chay/k8s-4-4-kustomize/', sm: true }) +
    box('kustomization.yaml', 'Every folder has a file with this fixed name — that folder’s <b>table of contents</b>. Building only reads files: no cluster needed.', 'lam'),
    layers([
      { t: '1 · base', s: 'shared: Deployment, Service, Ingress, default config', i: 'layers', mau: B },
      { t: '2 · overlay', s: 'the difference: namespace, replicas, image, config, patches', i: 'file', mau: O },
      { t: '3 · build', s: '<code>kubectl kustomize</code> — your machine or CI, plain YAML out', i: 'gear', mau: G },
      { t: '4 · apply', s: '<code>kubectl apply -k</code> — sends that YAML to the API server', i: 'rocket', mau: N },
    ])) },

  { t: 'The base and the dev overlay', body: two(
    yml(`apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
  - ingress.yaml
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_ENV=base
      - LOG_LEVEL=info
      - BOOKING_ENABLED=true`, { sm: true, hl: [7] }) + `<p class="cap" style="margin:0">base/kustomization.yaml — <code>configMapGenerator</code> builds a ConfigMap from key=value lines.</p>`,
    yml(`namespace: labflow-dev
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      env: dev
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=dev
      - LOG_LEVEL=debug`, { sm: true, hl: [1, 4, 10] }) + `<p class="cap" style="margin:0">overlays/dev/kustomization.yaml (after apiVersion/kind) — plus a JSON patch that sets the Ingress host to <code>labflow-dev.test</code>.</p>`) +
    box('Read top to bottom', 'set the namespace → pull in the base → add a label → merge configuration → patch the Ingress host name.', 'lam') },

  { t: 'The real dev build — find five things', body: two(
    sh(`$ kubectl kustomize \\
    chay/k8s-4-4-kustomize/k8s/overlays/dev
…
apiVersion: v1
data:
  APP_ENV: dev
  BOOKING_ENABLED: "true"
  LOG_LEVEL: debug
kind: ConfigMap
metadata:
  labels:
    env: dev
  name: labflow-env-9htf82d729
  namespace: labflow-dev`, { sm: true, hl: [6, 8, 13], title: 'kubectl v1.34.1 · Kustomize v5.7.1 · excerpt' }) +
    sh(`        envFrom:
        - configMapRef:
            name: labflow-env-9htf82d729`, { sm: true, title: 'same build — the Deployment', hl: [3] }),
    icards([
      ['folder', 'namespace everywhere', 'Every object gets <code>labflow-dev</code> — the base never mentions one.', B],
      ['tag', 'label in metadata only', '<code>env: dev</code> is not in selectors or the Pod template.', O],
      ['link', 'a hash suffix', 'The ConfigMap became <code>labflow-env-9htf82d729</code>, and the Deployment points at it.', G],
      ['layers', 'merged values', '<code>LOG_LEVEL: debug</code> overrides info; <code>BOOKING_ENABLED</code> kept from the base.', N],
    ], 1), 'r46') },

  { t: 'What an overlay can change', body: `
${cmp(['Field', 'What it does', 'Remember'], [
    ['namespace', 'Sets the namespace of every object', 'It must still exist — hence <code>namespace.yaml</code>'],
    ['namePrefix / Suffix', 'Adds to the front or end of names', 'References Kustomize understands are updated too'],
    ['labels', 'Adds labels', '<code>includeTemplates</code>: Pods too · <code>includeSelectors</code>: selectors (careful)'],
    ['images', 'Changes image name, tag or digest', 'Matches by <b>image</b> name — a sidecar on busybox changes too'],
    ['replicas', 'Changes the replica count', 'Matches by object name; the field is <code>count</code>'],
    ['configMapGenerator', 'Generates or merges a ConfigMap', '<code>behavior</code>: create (default) · merge · replace'],
    ['patches', 'Patches any field', 'Strategic merge or JSON patch'],
  ], { fs: 17.5, kw: 210, hm: ['#404040', B, O] })}
${box('Adding an HPA later?', 'Remove <b>both</b> the <code>replicas:</code> block and <code>spec.replicas</code> in the base, or each re-apply pulls the count back to 1 (follow the HPA migration guide first).', 'do2')}` },

  { t: 'Trap: the environment label inside selectors', body: `
${two(sh(`[doi-selector] build ok: true
  Deployment selector: {"app":"labflow-api","env":"prod"}
  Service selector   : {"app":"labflow-api","env":"prod"}`, { sm: true, title: 'real build of bay/doi-selector', hl: [2, 3] }),
      sh(`[nhan-cu] build ok: true
  # Warning: 'commonLabels' is deprecated. Please use
  'labels' instead. Run 'kustomize edit fix' to update
  your Kustomization automatically.`, { sm: true, title: 'real build of bay/nhan-cu (line wrapped to fit)' }))}
<p style="margin:0;font-size:21px"><code>includeSelectors: true</code> (or old <code>commonLabels</code>) builds fine — the failure appears when applied over a running app (reasoned, not run):</p>
${selectorFail()}
${box('A command that reports an error may still have changed the cluster', 'Before: <code>kubectl diff -k</code> — stop on a selector change or <i>field is immutable</i>. Already hit? Put the old selector back, apply, check <code>kubectl get endpointslices</code>.', 'do2')}` },

  { t: 'configMapGenerator: a config change rolls the Pods', body: two(
    steps(['You edit <b>LOG_LEVEL</b> — one line in the overlay', 'The <b>hash</b> changes ⇒ a new ConfigMap name; the old one stays', 'The Deployment points at the new name ⇒ <b>the Pod template changed</b>', '<b>Rollout</b>: new Pods read the new value; rollback still works']) +
    box('Trade-off', '<code>generatorOptions: disableNameSuffixHash: true</code> keeps a fixed name — and loses the automatic rollout.', 'lam'),
    sh(`$ node chay/k8s-4-4-kustomize/04-hash.mjs
1) LOG_LEVEL=debug
  ConfigMap name      : labflow-env-9htf82d729
  Deployment envFrom  : labflow-env-9htf82d729
  template fingerprint: a8c18801
2) LOG_LEVEL=info
  ConfigMap name      : labflow-env-7h64tggt54
  Deployment envFrom  : labflow-env-7h64tggt54
  template fingerprint: 452ac835
3) back to LOG_LEVEL=debug
  ConfigMap name      : labflow-env-9htf82d729
  Deployment envFrom  : labflow-env-9htf82d729
  template fingerprint: a8c18801`, { sm: true, hl: [3, 11] }) +
    `<p style="margin:0;font-size:19px">Runs 1 and 3 match: the hash depends on <b>content</b>, not time. (Fingerprint = the program’s own sha256, trailing note trimmed.) Old ConfigMaps are <b>not</b> cleaned up by <code>apply -k</code>.</p>`) },

  { t: 'Strategic merge patch: paired by name', body: two(
    yml(`apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: api
          resources:
            requests:
              cpu: 100m
              memory: 64Mi`, { sm: true, hl: [9] }) +
    `<p class="cap" style="margin:0">Excerpt of overlays/prod/patch-api.yaml (also: maxUnavailable 0, a 128Mi limit).</p>` +
    box('Merge key', 'The list is not replaced: the item with the same <code>name</code> is merged — by student ID, not by row number.', 'xanh'),
    sh(`== prod patch: k8s/overlays/prod/patch-api.yaml
  spec.strategy: added
  spec.template.spec.containers: name=api found,
    merge into it
  …resources.requests.cpu: "10m" -> "100m"
  …resources.requests.memory: "16Mi" -> "64Mi"
  …resources.limits: added
  containers in result: api

== wrong container name: bay/sai-ten-container/patch.yaml
  spec.template.spec.containers: name=app NOT found,
    add a new item
  containers in result: api, app`, { sm: true, title: 'program 06 — simulation (long lines wrapped / prefix …)', hl: [11, 12, 13] }) +
    box('Typo app for api', 'No message — you get an <b>extra container</b>. The real kubectl kustomize does the same (<code>app, api</code>).', 'do2'), 'r46') },

  { t: 'JSON patch, custom resources — and what fails loudly', body: two(
    sh(`[json-chi-so] build ok: true
  containers: log-agent (image: busybox:1.36.1)
            + api (image: busybox:1.36)
[crd-danh-sach] build ok: true
  devices after patch: [{"count":8,"name":"oscilloscope"}]
[sai-ten-container] build ok: true
  containers: app (image: MISSING)
            + api (image: busybox:1.36)
[sai-muc-tieu] build ok: false
  error: no resource matches strategic merge patch
  "Deployment.v1.apps/labflow-apl.[noNs]"`, { sm: true, title: 'real builds of bay/* (long lines wrapped)', hl: [2, 5, 10] }) +
    `<ul style="font-size:18px"><li><b>json-chi-so</b>: <code>containers/0</code> meant api — a sidecar sits at 0</li><li><b>crd-danh-sach</b>: the projector vanished — CRD lists are replaced</li><li>A wrong <b>object</b> name fails at once</li></ul>`,
    cmp(['Use', 'When'], [
      ['Strategic merge', 'change resources or env, add a field to a container (paired by name)'],
      ['JSON patch', 'remove a field; edit an item with no merge key'],
      ['patches + target', 'patch several objects at once (kind, name, labels)'],
    ], { fs: 18, kw: 170, hm: ['#404040', G] }) +
    box('JSON patch = op + path', '<code>add</code> / <code>replace</code> need a value, <code>remove</code> does not. In <code>/spec/rules/0/host</code> the <b>0</b> is exactly the danger. Unfamiliar type? Write the whole list again and read the build.', 'do2')) },

  { t: 'Three environments side by side', body: `
${sh(`$ node chay/k8s-4-4-kustomize/03-so-sanh.mjs
field            dev                     staging                 prod
namespace        labflow-dev             labflow-staging         labflow-prod
replicas         1                       1                       3
image            busybox:1.36            busybox:1.36            busybox:1.36.1
requests.memory  16Mi                    16Mi                    64Mi
limits.memory    -                       -                       128Mi
APP_ENV          dev                     staging                 prod
LOG_LEVEL        debug                   info                    warn
configMap        labflow-env-9htf82d729  labflow-env-d9t68t8d47  labflow-env-28bh49cb56
host             labflow-dev.test        labflow-staging.test    labflow.test
tls              -                       labflow-tls             -
objects          5                       5                       5`, { hl: [12] })}
${two(box('Read at a glance', 'Every difference is intentional and has a line in an overlay; the rest is the base.', 'xanh'),
      box('The tls row = a component', '<code>kind: Component</code>: an optional piece any overlay plugs in (staging does). It names Secret <code>labflow-tls</code> but creates no certificate.', 'lam'))}` },

  { t: 'Secrets and Kustomize: keep values out of Git', body: `
${two(sh(`[niem-phong-tien-to] build ok: true
  SealedSecret name        : dev-labflow-db
  Pod envFrom.secretRef    : labflow-db`, { title: 'real build of bay/niem-phong-tien-to', hl: [2, 3] }) +
      `<p style="margin:0;font-size:21px"><code>namePrefix: dev-</code> renamed the SealedSecret — the Pod still points at the old name. Kustomize does not know a SealedSecret “gives birth” to a Secret.</p>` +
      flow([
        { t: 'namePrefix', s: 'dev- added', mau: O },
        { t: 'dev-labflow-db', s: 'cannot be opened', mau: R },
        { t: 'Pod', s: 'waits forever', mau: R },
      ], { w: 546, h: 120, fs: 19 }),
      icards([
        ['x', 'Two failures at once', 'The reference is not updated, <b>and</b> a strict seal is bound to its name + namespace (4.3) — the controller cannot open it.', R],
        ['lock', 'secretGenerator ≠ safe', 'Its literals and files are in the repo ⇒ so is the password. base64 is not encryption (4.2).', O],
        ['check', 'Do this', 'Each overlay holds its own SealedSecret or ExternalSecret, sealed with the <b>final</b> name and namespace.', G],
      ], 1))}` },

  { t: 'Read the build — and let a machine read it too', to: true, body: '<style>.pg .nd .k8-l b{min-width:130px!important}</style>' + two(
    layers([
      { t: 'Layer 1', s: 'it builds: <code>kubectl kustomize</code> exits 0', i: 'gear', mau: B },
      { t: 'Layer 2', s: 'team rules: a gate reads the build', i: 'shield', mau: O },
      { t: 'Layer 3', s: 'vs the live cluster: <code style="white-space:nowrap">kubectl diff -k</code>', i: 'search', mau: G },
      { t: 'Layer 4', s: 'really runs: rollout + main route', i: 'rocket', mau: N },
    ]) + box('Limits', 'Program 07 knows one Deployment and one ConfigMap; no schema validation.', 'lam'),
    sh(`$ node 07-chot-prod.mjs
PASS  namespace is labflow-prod
PASS  at least 2 replicas
PASS  every container has an image
PASS  image tag is pinned (has a tag, not latest)
PASS  every container has a memory request and limit
PASS  LOG_LEVEL is not debug
PASS  no plain Secret with values in the output
allowed
$ node 07-chot-prod.mjs …/k8s/overlays/dev
FAIL  namespace is labflow-prod
FAIL  at least 2 replicas
FAIL  every container has a memory request and limit
FAIL  LOG_LEVEL is not debug
blocked: 4 rule(s) failed`, { sm: true, title: 'program 07 · dev run: 3 PASS lines omitted', hl: [9, 15] })) },

  { t: 'What if…? And the attacker’s angle', body: two(
    icards([
      ['sync', 'Two people apply -k to prod', 'The later one overwrites. Kustomize queues nobody — cuongthai.com, 03/07/2026: two deploys raced, feed 500.', R],
      ['fire', 'The new image dies on start', 'Kustomize cannot know (18/08/2026: API 502 for ~7 min). Cushion: readiness probe + <code>maxUnavailable: 0</code>.', O],
      ['key', 'Dev points at a prod key', '10/10/2026: tests with the real R2 key left 98 junk files. Overlays help only with their own keys.', B],
    ], 1),
    box('An overlay is production code', 'Whoever merges into <code>overlays/prod</code> can change the running image with three <code>images</code> lines. A remote <code>resources</code> base on a <b>branch</b> changes under you.', 'do2') +
    steps(['Pin <code>?ref=</code> to a full <b>commit hash</b> (tags can move)', 'Second reviewer for prod; CI posts the build diff', 'Only CI or GitOps may apply to prod (8.1)']) +
    sh(`[ngoai-goc] build ok: false
  security; file '…/bay/outside.txt' is not in
  or below '…/bay/ngoai-goc'`, { sm: true, title: 'built-in guard — real build (paths shortened)' }), 'r46') },

  { t: 'Kustomize or Helm?', to: true, body: `
${cmp(['', 'Kustomize', 'Helm (lesson 7.1)'], [
    ['How you change things', 'Patch real YAML', 'Fill values into templates'],
    ['Extra install', 'None — built into kubectl', 'Needs <code>helm</code>'],
    ['Good for', 'Your own app, a few environments that differ little', 'Packaging for others to install, many options'],
    ['Package-level rollback', 'No — rely on Git', 'Has releases and rollback'],
  ], { fs: 22, kw: 270, hm: ['#404040', B, O] })}
${two(box('Not either-or', 'Many teams install third-party software with <b>Helm</b> and manage their own app with <b>Kustomize</b>.', 'xanh'),
      box('Does cuongthai.com need it?', 'One VPS with Docker Compose: layered Compose files + env files are enough. Kustomize pays off once you <b>already</b> run Kubernetes with 2+ environments. Do not build a cluster just to use overlays.', 'lam'))}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Base vs overlay?', 'Base = shared manifests; an overlay points at it and records only the difference; <code>apply -k</code> builds then applies. Copying folders ⇒ copies diverge.'],
    ['1–2 yrs', 'Edited a ConfigMap, app still old?', 'configMapGenerator hashes the name and updates references ⇒ template changes ⇒ rollout. Rollback works: the old ConfigMap still exists.'],
    ['1–2 yrs', 'Strategic merge vs JSON patch?', 'YAML fragment paired by merge key (container name) vs operations on paths with list indexes. Risks: typo adds an item; inserted item shifts the index.'],
    ['3+ yrs', 'A safe repo for dev/staging/prod?', 'Thin base, overlay per environment, separate secrets, CI builds + checks every overlay, prod reviewer, applied by CI/GitOps, images pinned.'],
  ], { kw: 120, fs: 20, hm: ['#404040', O, G] }) + box('Common mistakes', '“The overlay repeats the whole Deployment” · “Kubernetes restarts Pods when a ConfigMap changes” · one Git branch per environment.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>One base + thin overlays</b> — no copied folders, no drift</li>
<li><code>kubectl kustomize</code> builds offline: <b>read the build</b>, not just the patch</li>
<li><b>configMapGenerator</b> hashes names ⇒ config change = rollout, rollback still works</li>
<li>Strategic merge pairs by <b>name</b>; JSON patch by <b>index</b> — both can fail silently</li>
<li>Never push the env label into <b>selectors</b> of a running app</li>
<li>Seal secrets per environment with the final name; gate the prod build in CI</li>
</ul>
${box('Next', '<b>4.5 — Lab 4</b>: configuration, secrets and two environments. Then <b>Chapter 5 — Storage and stateful apps</b>.', 'lam')}` },
]);
