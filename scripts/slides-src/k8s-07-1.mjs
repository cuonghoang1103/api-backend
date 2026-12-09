/**
 * k8s-07-1 — Kubernetes · Chapter 7 · Lesson 7.1 "Helm charts" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s07-packaging-and-delivery.mjs › k8s-7-1-helm.
 * Output terminal = chép NGUYÊN từ bài (Helm 3.19.0 thật trên máy soạn, không có cụm): 01-lint-render, 03-checksum, 05-soi-chart-la,
 * 07-chart-con, 11-range-with. Kết quả 02-values / 04-bay / 06-mo-phong-release dựng lại thành bảng (giữ đúng số/chữ lỗi của bài);
 * dòng tiêu đề tiếng Việt "MÔ PHỎNG…" của 06 dịch sang tiếng Anh. Chỉ CẮT đoạn (dòng liền nhau, "…" đánh dấu chỗ bỏ), không sửa chữ.
 * Lệnh cần cụm/mạng mà bài ghi "not run" ⇒ terminal nhãn "reference", không kèm output.
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, layers, flow, steps, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-07-1', code: 'K8S 7.1', title: 'Helm charts', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Ví von: bộ hồ sơ "mở chi nhánh" (chart) có chỗ trống + phiếu tham số mỗi chi nhánh (values) ⇒ chi nhánh (release) + sổ thay đổi (revision). */
const dossier = () => {
  const W = 1110, H = 250;
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="3" marker-end="url(#da)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="da" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  // hồ sơ chuẩn = chart
  s += `<rect x="0" y="10" width="300" height="230" rx="14" fill="${B}10" stroke="${B}" stroke-width="2.5"/>` + ic('book', { x: 16, y: 22, s: 32, m: B }) +
    `<text x="58" y="45" font-size="21" font-weight="800" fill="${B}">Standard dossier</text>` +
    `<text x="58" y="68" font-size="16" fill="#555">= chart (templates)</text>`;
  ['kitchen teams: ____', 'opening hours: ____', 'branch address: ____'].forEach((t, k) => {
    s += `<rect x="18" y="${88 + k * 48}" width="264" height="38" rx="7" fill="#fff" stroke="#bbb" stroke-width="1.5"/>` +
      `<text x="32" y="${113 + k * 48}" font-family="Menlo,monospace" font-size="15" fill="#333">${t}</text>`;
  });
  // phiếu tham số = values
  const sheet = (y, m, t, v) => `<rect x="380" y="${y}" width="250" height="100" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    ic('file', { x: 394, y: y + 12, s: 28, m }) + `<text x="432" y="${y + 34}" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="398" y="${y + 66}" font-family="Menlo,monospace" font-size="15" fill="#333">${v[0]}</text>` +
    `<text x="398" y="${y + 88}" font-family="Menlo,monospace" font-size="15" fill="#333">${v[1]}</text>`;
  s += sheet(10, O, 'Sheet: downtown', ['kitchen teams: 1', 'hours: 8–22']);
  s += sheet(140, G, 'Sheet: airport', ['kitchen teams: 3', 'hours: 24/7']);
  s += `<text x="505" y="128" text-anchor="middle" font-size="15" font-weight="700" fill="#555">= values</text>`;
  s += ar(302, 125, 376, 60) + ar(302, 125, 376, 190);
  // chi nhánh = release
  const br = (y, m, t) => `<rect x="710" y="${y}" width="190" height="100" rx="12" fill="#fff" stroke="${m}" stroke-width="2.3"/>` +
    ic('server', { x: 724, y: y + 14, s: 30, m }) + `<text x="762" y="${y + 38}" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="724" y="${y + 74}" font-size="16" fill="#555">= one release</text>`;
  s += br(10, O, 'Branch A') + br(140, G, 'Branch B');
  s += ar(632, 60, 706, 60) + ar(632, 190, 706, 190);
  // sổ = revision
  s += `<rect x="950" y="10" width="160" height="230" rx="14" fill="#fff7ef" stroke="${N}" stroke-width="2.5"/>` + ic('list', { x: 1012, y: 20, s: 34, m: N }) +
    `<text x="1030" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">Change log</text>` +
    `<text x="1030" y="106" text-anchor="middle" font-size="15" fill="#555">= revisions</text>`;
  ['rev 1 install', 'rev 2 upgrade', 'rev 3 rollback'].forEach((t, k) => {
    s += `<text x="966" y="${146 + k * 30}" font-family="Menlo,monospace" font-size="14.5" fill="#333">${t}</text>`;
  });
  s += ar(902, 60, 946, 100) + ar(902, 190, 946, 160);
  return s + '</svg>';
};

/* range / with: dấu chấm đổi nghĩa; $ luôn là gốc. */
const dots = () => {
  const W = 1110, H = 215;
  const bx = (x, w, m, h1, h2, h3) => `<rect x="${x}" y="10" width="${w}" height="150" rx="14" fill="${m}10" stroke="${m}" stroke-width="2.5"/>` +
    `<text x="${x + w / 2}" y="44" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="${m}">${h1}</text>` +
    `<text x="${x + w / 2}" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#333">${h2}</text>` +
    `<text x="${x + w / 2}" y="124" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#555">${h3}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="dt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${R}"/></marker></defs>`;
  s += bx(0, 340, B, 'outside any block', '. = the root', '.Values  .Release.Name');
  s += bx(385, 340, O, 'range .Values.env', '. = one item', '.name  .value');
  s += bx(770, 340, G, 'with .Values.ingress', '. = the ingress branch', '.className');
  s += `<path d="M555,160 C555,190 230,190 230,166" fill="none" stroke="${R}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#dt)"/>`;
  s += `<path d="M940,160 C940,210 110,210 110,166" fill="none" stroke="${R}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#dt)"/>`;
  s += `<rect x="958" y="176" width="152" height="30" rx="7" fill="#fff3c4" stroke="${R}" stroke-width="1.8"/>` +
    `<text x="1034" y="197" text-anchor="middle" font-size="16" font-weight="800" fill="${R}">$ = the root</text>`;
  return s + '</svg>';
};

/* Hook pre-upgrade: Job hỏng ⇒ dừng, Deployment chưa đổi; Job xong ⇒ áp manifest. */
const hookFlow = () => {
  const W = 545, H = 324;
  const bx = (x, y, w, m, t, l1, l2, fill) => `<rect x="${x}" y="${y}" width="${w}" height="88" rx="12" fill="${fill || m + '12'}" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 55}" text-anchor="middle" font-size="15" fill="#444">${l1}</text>` +
    `<text x="${x + w / 2}" y="${y + 75}" text-anchor="middle" font-size="15" fill="#444">${l2}</text>`;
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.8" marker-end="url(#hk)"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="hk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>
${bx(122, 2, 300, B, '1 · pre-upgrade', 'Helm creates the migration Job', 'and waits for it')}
${ar(220, 92, 140, 118)}${ar(325, 92, 405, 118)}
${bx(0, 120, 262, R, '2a · Job fails ⇒ stop', 'the upgrade fails;', 'Deployment not changed yet', '#fdf0ee')}
${bx(283, 120, 262, G, '2b · Job succeeds', 'apply manifests: the new', 'Deployment starts rolling out')}
${ar(414, 210, 414, 230)}
${bx(240, 210 + 22, 305, O, '3 · clean up', 'before-hook-creation: old Job kept', 'until the next run — read its logs')}
</svg>`;
};

const TPL_DEP = `# templates/deployment.yaml — excerpt (metadata, ports, probe, resources omitted)
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      {{- include "labflow.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"`;

export const slides = lamDeck({ chuong: 'Chapter 7 — Packaging and delivery', bai: '7.1' }, [
  { cover: true, t: 'Helm charts', sub: 'Package a whole set of manifests into something<br>you can install, upgrade and roll back.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li><b>Inspect</b> an unfamiliar chart before installing it — it runs with your permissions</li>
<li><b>Write</b> a small chart for LabFlow: Chart.yaml, values, templates, helpers</li>
<li><b>Predict</b> which values win: defaults, <code>-f</code> files, <code>--set</code></li>
<li>Catch silent mistakes with a <b>schema</b>, <code>required</code> and <code>quote</code></li>
<li>Upgrade, read the <b>revision log</b>, roll back — and know what rollback cannot undo</li>
</ul>
${box('Key idea', 'Helm renders templates <b>on your machine</b>, sends ordinary YAML to the API server and keeps a <b>log of revisions</b>. The cluster only sees normal objects.', 'lam')}` },

  { t: 'A chart is a branch-opening dossier', body: `
<p style="margin:0">After six chapters LabFlow has a Deployment, Service, ConfigMap, Ingress and Job. A new environment means editing names, replicas and domains in many places — and to roll back you must remember what you applied last time.</p>
${dossier()}
${box('Helm = a package manager for Kubernetes, much like npm for Node', 'A restaurant chain keeps one standard dossier with blanks. Each branch submits <b>one sheet of parameters</b>. Head office keeps a log of every change so it can return to the previous one.', '')}` },

  { t: 'Six words, four steps', body: `
${icards([
    ['folder', 'chart', 'A directory or archive with manifest templates and default values.', B],
    ['file', 'template', `A YAML file with blanks written as ${c('{{ ... }}')}.`, B],
    ['list', 'values', 'The parameters that fill the blanks.', O],
    ['rocket', 'release', 'One named installation of a chart. One chart can have many releases.', G],
    ['clock', 'revision', 'Each install, upgrade or rollback adds an entry to the release log.', G],
    ['cloud', 'repository / registry', 'Where charts come from: an HTTP repository or an OCI registry.', N],
  ], 3)}
${flow([
    { t: '1 · input', s: 'chart + values', mau: B },
    { t: '2 · render', s: 'on your machine / CI', mau: O },
    { t: '3 · send', s: 'API server, your kubeconfig', mau: N },
    { t: '4 · record', s: 'a Secret per revision', mau: G },
  ], { h: 120, fs: 20 })}
<p class="cap" style="margin:0">Since Helm 3 nothing of Helm runs inside the cluster (Helm 2’s Tiller was removed).</p>` },

  { t: 'Helm 3 or Helm 4? Run helm version first', body: `
${timeline([
    ['Nov 2025', 'Helm 4 released', 'what newcomers get'],
    ['9 Sep 2026', 'Helm 3: no bug fixes', 'end of bug fixes'],
    ['Dec 2026', 'today', 'use Helm 4 on new machines'],
    ['10 Feb 2027', 'Helm 3: no security fixes', 'schedule the upgrade'],
  ], { hl: [0, 2], h: 205 })}
${cmp(['Helm 3', 'Helm 4', 'Note'], [
    ['--atomic', '--rollback-on-failure', 'old name still works, prints a warning'],
    ['--force', '--force-replace', 'old name still works, prints a warning'],
    ['client-side apply', 'server-side apply (new releases)', 'API server records which tool owns which field ⇒ reports conflicts'],
  ], { fs: 19, kw: 190, hm: ['#404040', G, B] })}
${two(box('Already met in Docker 15.4', 'Apps on a cluster are usually installed as a Helm chart — that lesson only names it; here you build one.', 'lam'),
      box('Before anything else', 'Run <code>helm version</code>. Lesson output: <b>Helm 3.19.0</b> — Helm 4 wording may differ.', ''))}` },

  { t: 'Someone else’s chart: read first, install later', body: two(
    steps([
      '<b>Choose the source</b> — the project’s official repository; still maintained?',
      `<b>Pin the version</b> — always ${c('--version')}; without it Helm takes the latest`,
      `<b>Read the values</b> — ${c('helm show values')}: which knobs exist`,
      `<b>Render and inspect</b> — ${c('helm template --include-crds')}; read permissions, images`,
      '<b>Install</b> — and keep the values file in Git',
    ]) + box('Why --include-crds', '<code>helm template</code> hides the CRDs in <code>crds/</code> by default — but installing creates them.', 'lam'),
    sh(`$ helm repo add traefik \\
    https://traefik.github.io/charts
$ helm repo update
$ helm search repo traefik/traefik --versions
$ helm show chart traefik/traefik --version 43.1.0
$ helm show values traefik/traefik \\
    --version 43.1.0 > traefik-mac-dinh.yaml
$ helm template traefik traefik/traefik \\
    --version 43.1.0 -n traefik --include-crds \\
    -f chay/k8s-3-3-ingress/traefik-values.yaml \\
    > traefik-dung.yaml`, { title: 'reference — read only, needs network (not run)', sm: true }) +
    sh(`$ helm upgrade --install traefik traefik/traefik \\
    --version 43.1.0 -n traefik --create-namespace \\
    -f chay/k8s-3-3-ingress/traefik-values.yaml`, { title: 'reference — step 5 changes the cluster', sm: true }) +
    `<p class="cap" style="margin:0"><b>version</b> numbers the chart package; <b>appVersion</b> the software inside.</p>`, 'r46') },

  { t: 'Audit a stranger’s chart before it runs as you', body: two(
    sh(`$ helm show values tmp/k8s-7-1-dist/log-viewer-2.3.0.tgz
image: busybox:latest
rbac:
  create: true
hostLogs:
  enabled: true

== chart defaults: ServiceAccount, ClusterRoleBinding, DaemonSet
  ! ClusterRoleBinding -> cluster-admin
  ! hostPath volume: /
  ! image not pinned: busybox:latest
  ! no resource limits: viewer

== with our overrides: ServiceAccount, DaemonSet
  ! no resource limits: viewer`, { title: 'node chay/k8s-7-1-helm/05-soi-chart-la.mjs', sm: true, hl: [8, 9] }) +
    yml(`image: busybox:1.36
rbac:
  create: false
hostLogs:
  enabled: false`, { sm: true }) + `<p class="cap" style="margin:0">envs/viewer-an-toan.yaml — works only because the author offered the knobs.</p>`,
    icards([
      ['shield', 'cluster-admin', 'The Pod gets full control of the whole cluster.', R],
      ['folder', 'hostPath /', 'The node’s whole disk is mounted inside.', R],
      ['tag', 'busybox:latest', 'Tags move — pin a digest for real immutability.', O],
      ['warn', 'The attacker’s angle', '<b>You</b> run it with admin rights. Use official repos, pin versions, <code>helm pull --verify</code>.', N],
    ], 1), 'r64') },

  { t: 'Writing your own chart for LabFlow', body: two(
    sh(`chay/k8s-7-1-helm/
  chart/labflow-api/
    Chart.yaml
    values.yaml
    values.schema.json
    templates/  _helpers.tpl  configmap.yaml
                deployment.yaml  service.yaml
                ingress.yaml  migrate-job.yaml
                NOTES.txt
  envs/      dev.yaml  prod.yaml
  umbrella/labflow/   Chart.yaml  values.yaml`, { title: 'hand-written, small (excerpt)', sm: true }) +
    yml(`apiVersion: v2
name: labflow-api
description: Tiny LabFlow API for lesson 7.1
type: application
version: 0.1.0
appVersion: "1.36"`, { sm: true }) + `<p class="cap" style="margin:0">Chart.yaml — the package’s identity card; <code>apiVersion: v2</code> = the Helm 3 chart format.</p>`,
    yml(`replicaCount: 1
image:
  repository: busybox
  tag: ""
config:
  appEnv: base
  logLevel: info
resources:
  requests:
    cpu: 10m
    memory: 16Mi
ingress:
  enabled: false
  host: labflow.test
migration:
  enabled: false`, { sm: true }) +
    box('values.yaml = the public control panel', 'Whatever an installer may change belongs here. <code>helm create</code> makes a full skeleton — here we hand-write a small one so you understand every line.', 'lam')) },

  { t: 'The Deployment template, line by line', body: `
${yml(TPL_DEP, { sm: true, hl: [3, 10, 14] })}
${cmp(['Written', 'Meaning'], [
    [c('. (the dot)'), 'The current context. At the top level: <code>.Values</code>, <code>.Release</code>, <code>.Chart</code>, <code>.Template</code>'],
    [c('include "x" .'), 'Call snippet <b>x</b>, passing the dot. Leave the dot out ⇒ no <code>.Release</code> inside'],
    [c('| default .Chart.AppVersion'), 'Empty tag ⇒ use appVersion. <code>|</code> pipes a result into the next function'],
    [c('nindent 6') + ' · ' + c('{{-'), 'New line, then indent by 6 spaces · eat the whitespace before'],
  ], { fs: 16.5, kw: 290, hm: ['#404040', B] })}` },

  { t: 'Helpers: two label sets, on purpose', body: yml(`{{- define "labflow.fullname" -}}
{{- printf "%s-%s" .Release.Name .Chart.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "labflow.selectorLabels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{- define "labflow.labels" -}}
{{ include "labflow.selectorLabels" . }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
{{- end -}}`, { sm: true, hl: [5, 13] }) + two(
    cmp(['Function', 'Does'], [
      [c('define … end'), 'Open and close a named snippet'],
      [c('printf "%s-%s"'), 'labflow + labflow-api ⇒ <b>labflow-labflow-api</b>'],
      [c('trunc 63') + ' ' + c('trimSuffix "-"'), 'Max 63 chars; a name may not end with <code>-</code>'],
    ], { fs: 16, kw: 240, hm: ['#404040', O] }) + `<p class="cap" style="margin:0">templates/_helpers.tpl — files starting with <code>_</code> produce no objects.</p>`,
    box('Trap — version in the selector', '<code>helm.sh/chart</code> changes with every chart version; a Deployment selector <b>cannot change</b> ⇒ next upgrade rejected. Hence <b>selectorLabels</b> + <b>labels</b>.', 'do2'), 'r64') },

  { t: 'range and with: the dot changes meaning', body: `
${dots()}
${two(yml(`data:
  {{- range .Values.env }}
  {{ .name }}: {{ .value | quote }}
  {{- end }}
  {{- with .Values.ingress }}
  className: {{ .className | quote }}
  release: {{ $.Release.Name | quote }}
  {{- end }}`, { sm: true, hl: [7] }) + `<p class="cap" style="margin:0">vong-lap/templates/configmap.yaml (excerpt)</p>`,
    sh(`== inside "with", .Release.Name instead of $.Release.Name
Error: template: vong-lap/templates/configmap.yaml:14:22:
executing "vong-lap/templates/configmap.yaml"
at <.Release.Name>: nil pointer evaluating
interface {}.Name`, { title: 'node chay/k8s-7-1-helm/11-range-with.mjs (wrapped)', sm: true }) +
    box('', 'With <code>--set ingress=null</code> the whole <b>with</b> block disappears, no error. See <i>nil pointer</i>? First ask: <b>“what is . on that line?”</b>', 'lam'))}` },

  { t: 'Lint and render — no cluster needed', body: two(
    sh(`$ helm lint chay/k8s-7-1-helm/chart/labflow-api
==> Linting chay/k8s-7-1-helm/chart/labflow-api
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed
--- helm template labflow ---
…
# Source: labflow-api/templates/deployment.yaml
kind: Deployment
metadata:
  name: labflow-labflow-api
…
      annotations:
        checksum/config: 4cd8ac34ed2586641b037d75f6…
…
          image: "busybox:1.36"`, { title: 'node chay/k8s-7-1-helm/01-lint-render.mjs (excerpt)', sm: true, hl: [11, 16] }),
    '<style>.pg .nd .k8-l b{min-width:205px!important}</style>' + layers([
      { t: 'helm template', s: 'your machine: from files, never asks the cluster', i: 'laptop', mau: B },
      { t: '--dry-run=server', s: 'before applying: asks the cluster, writes nothing', i: 'search', mau: O },
      { t: 'helm get manifest', s: 'after applying: what Helm sent', i: 'file', mau: G },
    ]) + box('Three limits', 'A clean dry run ≠ a good deploy (no Pod runs, no image pulled, no hooks) · <code>get manifest</code> leaves out hooks and later <code>kubectl edit</code>s · both print Secrets — keep them out of CI logs.', 'do2')) },

  { t: 'values: which layer wins', body: two(
    layers([
      { t: 'wins last', s: '<code>--set</code>, <code>--set-string</code> on the command line', i: 'term', mau: R },
      { t: 'middle', s: 'the <code>-f</code> files — a file further right overrides one on the left', i: 'file', mau: O },
      { t: 'bottom', s: 'the <code>values.yaml</code> inside the chart', i: 'folder', mau: B },
    ]) + yml(`replicaCount: 3
config:
  appEnv: prod
  logLevel: warn`, { sm: true }) + `<p class="cap" style="margin:0">envs/prod.yaml (start) — also limits, ingress, migration. dev.yaml sets only appEnv + logLevel.</p>`,
    cmp(['Layers', 'replicas', 'APP_ENV', 'LOG_LEVEL', 'limit'], [
      ['defaults', '1', 'base', 'info', '-'],
      ['-f dev', '1', 'dev', 'debug', '-'],
      ['-f prod', '3', 'prod', 'warn', '128Mi'],
      ['-f prod -f dev', '<b>3</b>', '<b>dev</b>', 'debug', '<b>128Mi</b>'],
      ['-f dev -f prod', '3', 'prod', 'warn', '128Mi'],
      ['--set x2, -f prod', '<b>2</b>', 'prod', 'warn', '128Mi'],
    ], { fs: 16.5, hm: ['#404040', B, B, B, B] }) + `<p class="cap" style="margin:0">node chay/k8s-7-1-helm/02-values.mjs — real output as a table (column “kinds” left out).</p>` +
    box('', 'Order matters. Maps are <b>merged</b> (dev says nothing about replicas ⇒ prod’s 3 survives); lists are replaced whole. <code>--set</code> wins even when written first. Delete a key: set it to <code>null</code>.', 'xanh')) },

  { t: 'Four ways values go wrong — and a schema', body: two(
    sql(`{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "replicaCount": { "type": "integer", "minimum": 1 },
    "image": { …
        "tag": { "type": "string" } …
    "config": { …
        "logLevel": { "enum": ["debug", "info", "warn", "error"] }`, { lang: 'json', sm: true, hl: [3, 7] }),
    box('values.schema.json', 'Which keys are allowed and their types — checked during <b>lint, template, install and upgrade</b>. Debug: <code>--debug</code> shows the broken render; <code>--show-only</code> renders one file.', 'lam'), 'r64') +
    cmp(['Mistake', 'Without schema', 'With schema / guard'], [
      ['typo <code>replicaCout</code>', 'rendered: replicas=1 — silently ignored', `<span class="do">additional properties 'replicaCout' not allowed</span>`],
      ['<code>tag: 1.10</code> unquoted', 'image=<b>busybox:1.1</b> — another image!', `<span class="do">at '/image/tag': got number, want string</span>`],
      ['host empty', '—', `<span class="do">ingress.host is required when ingress.enabled=true</span>`],
      ['nindent 12 → 8', `<span class="do">YAML parse error … line 41: did not find expected '-' indicator</span>`, 'the line is in the <b>rendered</b> output'],
    ], { fs: 16.5, kw: 190, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">node chay/k8s-7-1-helm/04-bay.mjs — real errors. Write <code>tag: "1.10"</code>; <code>--set image.tag=2</code> becomes a number ⇒ use <code>--set-string</code>.</p>` },

  { t: 'Upgrade: where do the values come from?', body: `
${timeline([
    ['rev 1', 'install 0.1.0 -f prod', 'replicas=3 warn limit=-'],
    ['rev 2', 'upgrade --set logLevel', 'replicas=1 error 96Mi'],
    ['rev 3', 'rollback to 1', 'replicas=3 warn limit=-'],
  ], { hl: [0, 2], h: 205 })}
${two(cmp(['How you call it', 'Chart defaults', 'Last values'], [
    ['--set/-f, no flag', 'New', '<span class="do">Lost</span>'],
    ['--reset-values', 'New', '<span class="do">Lost</span>'],
    ['--reuse-values', '<span class="do">Old</span>', 'Kept'],
    ['--reset-then-reuse-values', 'New', 'Kept'],
    ['nothing passed, no flag', 'New', 'Kept'],
  ], { fs: 17.5, kw: 250, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">06-mo-phong-release.mjs — a simulation, not real Kubernetes (Vietnamese header translated).</p>`,
    box('Trap — “just one value”', '<code>--set config.logLevel=error</code> drops last time’s prod file: <b>3 replicas → 1</b>. Pass the complete files from Git every time.', 'do2') +
    box('Rollback is not a time machine', 'It re-applies old manifests as a <b>new</b> revision. It does not reverse a DB migration or restore PVC data.', ''))}` },

  { t: 'Config changed ⇒ Pods replaced: the checksum', body: `
${flow([
    { t: '1 · print', s: 'BasePath + "/configmap.yaml"', mau: B },
    { t: '2 · include', s: 'renders that whole file', mau: O },
    { t: '3 · sha256sum', s: '64 hex characters', mau: N },
    { t: '4 · annotation', s: 'checksum/config on Pod', mau: G },
  ], { h: 120, fs: 20 })}
${two(sh(`(defaults)               checksum/config = 4cd8ac34ed258664…
config.logLevel=debug    checksum/config = 240145e9ea334268…
replicaCount=3           checksum/config = 4cd8ac34ed258664…
(defaults)               checksum/config = 4cd8ac34ed258664…`, { title: 'node chay/k8s-7-1-helm/03-checksum.mjs', sm: true, hl: [2] }) +
    `<p class="cap" style="margin:0">Read the template line from the inside out: <code>include (print $.Template.BasePath "/configmap.yaml") . | sha256sum</code></p>` +
    box('Two ways to the same goal', 'Lesson 4.4 put a hash in the ConfigMap <b>name</b>. This chart writes a checksum into a Pod-template <b>annotation</b> — the approach common in Helm documentation.', 'lam'),
    icards([
      ['sync', 'Log level changed ⇒ new sum', 'The Pod template changes, so the Deployment rolls out new Pods.', G],
      ['check', 'Replicas changed ⇒ same sum', 'Scaling does not restart Pods.', B],
      ['tag', 'Chart version bumped ⇒ new sum', 'The sum covers the whole ConfigMap file, including the helm.sh/chart label.', O],
    ], 1))}` },

  { t: 'Hooks: work that must run before the app changes', body: two(
    yml(`{{- if .Values.migration.enabled }}
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ include "labflow.fullname" . }}-migrate
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-weight": "0"
    "helm.sh/hook-delete-policy": before-hook-creation
spec:
  backoffLimit: 1
  …
          command: ["sh", "-c", "echo migrate-ok"]
{{- end }}`, { sm: true, hl: [7, 8, 9] }) + `<p class="cap" style="margin:0">templates/migrate-job.yaml (excerpt) — a Job from lesson 2.4 plus three annotations.</p>` +
    box('pre-install runs early', 'It runs <b>before</b> the chart’s own ConfigMap and Secret exist — so this Job does not read that ConfigMap.', 'do2'),
    hookFlow() +
    box('Not part of the release', '<code>helm uninstall</code> leaves the hook Job behind. The migration must be <b>idempotent</b> and work with the old app version still serving.', 'do2')) },

  { t: 'Charts that pull charts: dependencies', body: two(
    yml(`apiVersion: v2
name: labflow
version: 0.1.0
dependencies:
  - name: labflow-api
    version: 0.1.0
    repository: file://../../chart/labflow-api
    condition: labflow-api.enabled`, { sm: true, hl: [8] }) +
    `<p class="cap" style="margin:0">CRDs in <code>crds/</code>: installed if missing, never upgraded or deleted by Helm.</p>`,
    yml(`labflow-api:
  enabled: true
  replicaCount: 2`, { sm: true }) + `<p style="margin:0;font-size:19px;line-height:1.35"><b>Chart.lock</b> = a version lock, like package-lock.json. <code>--set replicaCount=5</code> on the parent does nothing: write <code>labflow-api.replicaCount</code>. <code>condition</code> adds an <code>enabled</code> key a strict schema must allow.</p>`) +
    sh(`dependency build ok: true
files in charts/   : labflow-api-0.1.0.tgz
Chart.lock exists  : true
(defaults)                 objects=3 replicas=2 name=demo-labflow-api
labflow-api.enabled=false  objects=0
replicaCount=5             objects=3 replicas=2 name=demo-labflow-api

subchart schema without "enabled":
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '': additional properties 'enabled' not allowed`, { title: 'node chay/k8s-7-1-helm/07-chart-con.mjs', sm: true, hl: [6] }) },

  { t: 'What if… — and does cuongthai.com need Helm?', body: `
${icards([
    ['fire', 'The new image dies on startup', '18 Aug 2026: wrong-Dockerfile image ⇒ API 502 for ~7 min. <code>--rollback-on-failure</code> (Helm 3: <code>--atomic</code>) + a readiness probe roll back when <code>--timeout</code> expires.', R],
    ['user', 'Two people upgrade at once', '3 Jul 2026: two deploy processes raced. Helm marks <b>pending-upgrade</b> — not a reliable lock. Keep one deploy path.', O],
    ['key', 'A password passed with --set', 'Lands in shell history, CI logs and the release Secret (base64, not encrypted). Give the chart only a Secret’s <b>name</b> (lesson 4.3).', N],
  ], 3)}
${two(cmp(['Situation', 'Use'], [
    ['Someone else’s software', 'The official chart, version pinned'],
    ['Your app, few environments', 'Kustomize is enough (lesson 4.4)'],
    ['A package many teams install', 'Write your own chart'],
  ], { fs: 18, kw: 260, hm: ['#404040', G] }),
    box('cuongthai.com today', 'One VPS on Docker Compose — Helm does not drive Compose. The “log + rollback” equivalent: images tagged with the commit hash, Compose file in Git. The smoke test stays: <code>--wait</code> knows Ready, not which route 404s.', 'lam'))}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Chart vs release vs revision?', 'Package of templates · one named installation · each change to it. One chart installs twice because names include the release name.'],
    ['1–2 yrs', 'Precedence of values?', 'Chart defaults, then <code>-f</code> files left to right, then <code>--set</code>. A single <code>--set</code> upgrade recomputes from defaults ⇒ prod settings lost.'],
    ['1–2 yrs', 'A Helm deploy failed — now?', '<code>helm status</code>, <code>history</code>, <code>get manifest</code>, then describe/events/logs of Pods and hook Job; urgent ⇒ rollback, fix Git, preview with <code>--dry-run=server</code>.'],
    ['3+ yrs', 'Helm or Kustomize for many teams?', 'Who installs and how much differs: Helm for reusable parameterised packages, Kustomize for patching your own YAML; both can coexist.'],
  ], { kw: 120, fs: 19, hm: ['#404040', O, G] }) + box('Common mistakes', 'Treating a chart as a Docker image · “Helm always remembers old values” · running <code>helm uninstall</code> on production to “clean up” · believing rollback recovers data.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Helm renders on your machine, sends <b>ordinary YAML</b>, keeps a <b>revision log</b></li>
<li>An unknown chart runs with <b>your</b> permissions: pin, read values, read the render</li>
<li>Values stack: defaults → <code>-f</code> files (left to right) → <code>--set</code></li>
<li>Always upgrade with the <b>complete values files from Git</b></li>
<li>Schema, <code>required</code> and <code>quote</code> turn silent errors into loud ones</li>
<li>Rollback restores <b>manifests, not data</b></li>
</ul>
${box('Next', '<b>7.2 — GitOps with Argo CD</b>: Helm does not stand guard — if someone runs <code>kubectl edit</code>, nothing repairs it. GitOps detects and fixes drift continuously.', 'lam')}` },
]);
