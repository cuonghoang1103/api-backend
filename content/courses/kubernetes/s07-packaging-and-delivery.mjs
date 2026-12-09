/**
 * kubernetes — Chapter 7 — Packaging and delivery / Chương 7 — Đóng gói và đưa lên
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T19:33. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 7 — Packaging and delivery|||Chương 7 — Đóng gói và đưa lên",
  description: "Helm, GitOps và CI/CD.",
  lessons: [
    {
      title: "7.1 — Helm charts|||7.1 — Helm chart",
      slug: "k8s-7-1-helm",
      type: "LESSON",
      isFreePreview: true,
      description: "Soi và cài chart có sẵn, tự viết chart cho LabFlow, hiểu thứ tự ưu tiên của values, lược đồ, hook, nâng cấp và quay lui release.",
      content: `${SL('k8s-07-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Helm charts</span>
<h2>Helm packages a whole set of manifests into something you can install, upgrade and roll back</h2>
<p class="lead">How do you install someone else's software on a cluster without copying dozens of YAML files? How do you package your own app so that dev and prod differ only by a few numbers? After this lesson you can inspect an unfamiliar chart before installing it, write a small chart for LabFlow, and predict which values win during an upgrade.</p>
<p>You need <code>helm</code>, Node 22 or newer, and <code>npm install js-yaml@4</code>. Most of the lesson runs <em>without a cluster</em>: <code>helm template</code> and <code>helm lint</code> only read files on your machine. The real installs need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Printed results come from the authoring machine (macOS arm64, Node 26.8.1, Helm 3.19.0).</p>
<div class="callout warn"><p><strong>Helm 3 or Helm 4?</strong> The commands and output in this lesson were run on <strong>Helm 3.19.0</strong>. As of December 2026, a newcomer installing Helm usually gets <strong>Helm 4</strong> (released November 2025). Helm 3 <strong>stopped receiving bug fixes on 9 September 2026</strong> and <strong>security fixes end on 10 February 2027</strong>: use Helm 4 on a new machine, and schedule the upgrade wherever Helm 3 remains. Run <code>helm version</code> first. Three differences to know on Helm 4:</p>
<ul>
<li><code>--atomic</code> is renamed <code>--rollback-on-failure</code>. The old name still works but prints a warning.</li>
<li><code>--force</code> is renamed <code>--force-replace</code>. The old name also still works, with a warning.</li>
<li><em>Newly installed</em> releases use <strong>server-side apply</strong> by default: the API server merges the change and records which tool manages which field, so it can report a conflict when another tool has changed the same field. Existing releases keep their previous apply method by default on upgrade or rollback.</li>
</ul>
<p>This lesson has not been run on Helm 4, so error and warning wording on your machine may differ from what is printed here.</p></div>
<div class="callout ok"><p>↪ Already met in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a>: apps on a cluster are usually installed as a Helm chart, a package of templated manifests. That lesson only names it. Here you open it and build one.</p></div>

<h3>1. What problem Helm solves</h3>
<p>After six chapters LabFlow has a Deployment, Service, ConfigMap, Ingress and Job. To add another environment you edit names, replica counts and domains in many places. To roll back you have to remember which files you applied last time.</p>
<p><strong>Helm</strong> is a package manager for Kubernetes, much like <code>npm</code> for Node. <strong>Analogy:</strong> a chart is the standard "open a new branch" dossier of a restaurant chain. The forms inside have blanks ("number of kitchen teams: ___"). Each branch submits only one sheet of parameters. Head office also keeps a log of every change so it can return to the previous one.</p>
<div class="kv-grid">
<div class="kv"><span class="k">chart</span><span class="v">A directory or archive with manifest templates and default values.</span></div>
<div class="kv"><span class="k">template</span><span class="v">A YAML file with blanks written as <code>{{ ... }}</code>.</span></div>
<div class="kv"><span class="k">values</span><span class="v">The parameters that fill the blanks.</span></div>
<div class="kv"><span class="k">release</span><span class="v">One installation of a chart in the cluster, with its own name. One chart can have many releases.</span></div>
<div class="kv"><span class="k">revision</span><span class="v">Each install, upgrade or rollback adds a new entry to the release log.</span></div>
<div class="kv"><span class="k">repository / registry</span><span class="v">Where charts are downloaded from: an HTTP repository or an OCI registry (the same kind that stores container images).</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · input</span><span class="lz-t">chart + values</span><span class="lz-d">Manifest templates and your parameter sheet.</span></div>
<div class="lz-step"><span class="lz-k">2 · render</span><span class="lz-t">fill the templates</span><span class="lz-d">Runs on your machine or in CI and produces ordinary YAML.</span></div>
<div class="lz-step"><span class="lz-k">3 · send</span><span class="lz-t">API server</span><span class="lz-d">Helm sends each object using the permissions in your kubeconfig.</span></div>
<div class="lz-step"><span class="lz-k">4 · record</span><span class="lz-t">release + revision</span><span class="lz-d">Helm stores a Secret describing this change.</span></div>
</div>
<p>Since Helm 3, Helm has had no component running inside the cluster. (Helm 2 had one called Tiller, which was removed.) The cluster only sees normal objects.</p>

<h3>2. Using an existing chart: read first, install later</h3>
<p><strong>Situation:</strong> your team project needs an Ingress controller, or your company asks you to install a log viewer. Someone has already written the chart. You find it on Artifact Hub (a public chart index) or in the project's official documentation. Installing an unknown chart is like running a stranger's script with your permissions, so take all five steps:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Choose the source</div><div class="lz-nsub">The project's official repository. Is the project still maintained?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pin the version</div><div class="lz-nsub">Always pass <code>--version</code>. Without it Helm takes the latest.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Read the values</div><div class="lz-nsub"><code>helm show values</code>: which knobs exist.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Render and inspect</div><div class="lz-nsub"><code>helm template --include-crds</code> with your values file; read permissions and images.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Install and keep the values file in Git</div><div class="lz-nsub">Do not type configuration by hand and forget it.</div></div></div>
</div>
<p>On your machine (network required), try steps 1 to 4 with the Traefik chart installed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>. These commands only read; they do not touch the cluster:</p>
<pre><code class="language-bash">helm repo add traefik https://traefik.github.io/charts
helm repo update
helm search repo traefik/traefik --versions
helm show chart traefik/traefik --version 43.1.0
helm show values traefik/traefik --version 43.1.0 &gt; traefik-mac-dinh.yaml
helm template traefik traefik/traefik --version 43.1.0 -n traefik --include-crds -f chay/k8s-3-3-ingress/traefik-values.yaml &gt; traefik-dung.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> (these commands really need the network more than a cluster; the authoring machine may not reach it) <code>search</code> lists CHART VERSION and APP VERSION columns; <code>show chart</code> prints the name, <code>version</code> and <code>appVersion</code>; two new files appear (the last command reads <code>chay/k8s-3-3-ingress/traefik-values.yaml</code> from lesson 3.3). <strong>Done when:</strong> you open <code>traefik-dung.yaml</code> and can list the <code>kind</code>s it creates. If 43.1.0 is not listed, pick one from the <code>search</code> output.</p></div>
<p><strong>Why <code>--include-crds</code>:</strong> by default <code>helm template</code> does <em>not</em> print the CRDs (declarations of new object types) in the chart's <code>crds/</code> directory, although installing does create them. Without the flag you inspect less than you install and miss some of the <code>kind</code>s the chart creates, here <code>CustomResourceDefinition</code>. The values file passed with <code>-f</code> is the one from <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>: install exactly the configuration you inspected.</p>
<p><strong>Step 5 — install.</strong> This command <em>does</em> change the cluster, so check <code>kubectl config current-context</code> first. The values file lives in Git:</p>
<pre><code class="language-bash">helm upgrade --install traefik traefik/traefik --version 43.1.0 -n traefik --create-namespace -f chay/k8s-3-3-ingress/traefik-values.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster).</strong> <code>upgrade --install</code> means: install if there is no release, upgrade if there is one (for example from lesson 3.3). The cluster this values file expects, and the checks after installing, are taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>. <strong>Done when:</strong> <code>helm list -n traefik</code> shows release <code>traefik</code> as <code>deployed</code>.</p></div>
<p><strong>Charts from an OCI registry</strong> need no <code>helm repo add</code>; point straight at the address: <code>helm install &lt;name&gt; oci://&lt;registry&gt;/&lt;chart&gt; --version &lt;version&gt;</code>.</p>
<p><strong>version</strong> numbers the <em>chart package</em>. <strong>appVersion</strong> numbers the <em>software inside</em>. They move independently.</p>
<p>The authoring machine cannot download external charts, so the lesson ships a <strong>made-up</strong> chart called <code>log-viewer</code> that plays the stranger's chart. Program 05 packages it, shows its values, renders it and looks for frightening things:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/05-soi-chart-la.mjs</code></pre>
<div class="out">$ helm show values tmp/k8s-7-1-dist/log-viewer-2.3.0.tgz
image: busybox:latest
rbac:
  create: true
hostLogs:
  enabled: true

== chart defaults: ServiceAccount, ClusterRoleBinding, DaemonSet
  ! ClusterRoleBinding -&gt; cluster-admin
  ! hostPath volume: /
  ! image not pinned: busybox:latest
  ! no resource limits: viewer

== with our overrides: ServiceAccount, DaemonSet
  ! no resource limits: viewer</div>
<p>In plain words:</p>
<ul>
<li><code>ClusterRoleBinding -&gt; cluster-admin</code>: this Pod gets full control of the whole cluster (<strong>cluster-admin</strong> is the top administrator role, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</li>
<li><code>hostPath volume: /</code>: the node's entire disk is mounted into the container.</li>
<li><code>image not pinned</code>: the <code>latest</code> tag may be one image today and another next week.</li>
<li>Moving from <code>latest</code> to <code>busybox:1.36</code> only reduces drift: a tag can still be re-pointed to another image. For an <em>immutable</em> reference, pin the digest (a hash of the image content), as in <code>busybox@sha256:…</code>. Program 05 only rejects the <code>latest</code> tag and images without a tag, so it lets <code>busybox:1.36</code> through.</li>
</ul>
<p>The second run removes the two big risks with nothing but our own values file. That works only because the author <em>provided the knobs</em> <code>rbac.create</code> and <code>hostLogs.enabled</code>. Without them you cannot switch the behaviour off through values: choose another chart or ask the author. The file:</p>
<p><strong><code>chay/k8s-7-1-helm/envs/viewer-an-toan.yaml</code></strong></p>
<pre><code class="language-yaml">image: busybox:1.36
rbac:
  create: false
hostLogs:
  enabled: false</code></pre>
<div class="callout danger"><p><strong>The attacker's angle.</strong> A malicious chart (or a hijacked repository) needs no password cracking: you run it yourself with admin rights. Defence: use official repositories only; pin <code>--version</code>; read the rendered output, especially <code>ClusterRole</code>, <code>hostPath</code>, <code>privileged</code> and where images come from; use <code>helm pull --verify</code> when the chart ships a provenance (signature) file; in a company, copy reviewed charts into an internal registry.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it installs, so it is still safe".</strong> Ingress NGINX was announced for retirement (kubernetes.io blog, 11 November 2025): no security fixes after March 2026, while existing installs keep running. An old chart still installs software that nobody patches. Check that the project is alive before installing, and schedule version reviews afterwards.</p></div>

<h3>3. Writing your own chart for LabFlow</h3>
<p><code>helm create my-chart</code> generates a full skeleton. It contains many files and can overwhelm a beginner. Here we hand-write a small chart so you understand every line. The API is still a tiny busybox server that prints its environment and log level.</p>
<pre><code class="language-text">chay/k8s-7-1-helm/
  chart/labflow-api/
    Chart.yaml
    values.yaml
    values.schema.json
    templates/  _helpers.tpl  configmap.yaml  deployment.yaml  service.yaml
                ingress.yaml  migrate-job.yaml  NOTES.txt
  envs/      dev.yaml  prod.yaml  viewer-an-toan.yaml
  bay/       tag-so.yaml  tag-chuoi.yaml
  umbrella/labflow/    Chart.yaml  values.yaml
  vendor/log-viewer/   Chart.yaml  values.yaml  templates/all.yaml
  vong-lap/            Chart.yaml  values.yaml  templates/configmap.yaml
  hz.mjs  01-…07-*.mjs  11-range-with.mjs</code></pre>
<p><strong>Chart.yaml</strong> is the package's identity card. <code>apiVersion: v2</code> is the chart format introduced with Helm 3.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow-api
description: Tiny LabFlow API for lesson 7.1
type: application
version: 0.1.0
appVersion: "1.36"</code></pre>
<p><strong>values.yaml</strong> holds the defaults. Treat it as the chart's public control panel: whatever an installer may change belongs here.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/values.yaml</code></strong></p>
<pre><code class="language-yaml">replicaCount: 1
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
  enabled: false</code></pre>
<p><strong>_helpers.tpl</strong> holds reusable snippets. Files starting with <code>_</code> produce no objects. <code>define</code> names a snippet, <code>include</code> calls it.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/_helpers.tpl</code></strong></p>
<pre><code class="language-yaml">{{- define "labflow.fullname" -}}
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
{{- end -}}</code></pre>
<p>The <strong>Deployment</strong> deserves the closest reading:</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      {{- include "labflow.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      labels:
        {{- include "labflow.selectorLabels" . | nindent 8 }}
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: {{ include "labflow.fullname" . }}
          readinessProbe:
            httpGet:
              path: /
              port: http
          resources:
            {{- toYaml .Values.resources | nindent 12 }}</code></pre>
<table><thead><tr><th>Written in a template</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>.</code> (the dot)</td><td><strong>The current context</strong>: "the data you are holding". At the top level it contains <code>.Values</code>, <code>.Release</code>, <code>.Chart</code>, <code>.Template</code></td></tr>
<tr><td><code>include "labflow.labels" .</code></td><td>Call the snippet named <code>labflow.labels</code>. The final <code>.</code> is <strong>the context passed into the snippet</strong>: inside it, <code>.</code> is whatever you handed over. Leave it out and the snippet has no <code>.Release</code> or <code>.Chart</code> to read</td></tr>
<tr><td><code>define "…"</code> … <code>end</code></td><td>Open and close a named snippet</td></tr>
<tr><td><code>if .Values.ingress.enabled</code> … <code>end</code></td><td>Render the middle part only when the condition holds. <code>false</code>, 0, an empty string, an empty list and <code>null</code> all count as false</td></tr>
<tr><td><code>printf "%s-%s" .Release.Name .Chart.Name</code></td><td>Build a string from a pattern, one value per <code>%s</code>: <code>labflow</code> + <code>labflow-api</code> gives <code>labflow-labflow-api</code></td></tr>
<tr><td><code>trunc 63</code></td><td>Cut to at most 63 characters, because many Kubernetes names and labels are limited to 63</td></tr>
<tr><td><code>trimSuffix "-"</code></td><td>Drop a trailing <code>-</code> left by the cut, since a name may not end with <code>-</code></td></tr>
<tr><td><code>$.Template.BasePath</code></td><td><code>$</code> is the root context. <code>BasePath</code> is the template directory path, here <code>labflow-api/templates</code></td></tr>
<tr><td><code>print a b</code></td><td>Join strings: template directory + <code>"/configmap.yaml"</code></td></tr>
<tr><td><code>sha256sum</code></td><td>Compute the SHA-256 hash of the input string; change one character and the hash differs (see section 8)</td></tr>
<tr><td><code>.Values.replicaCount</code></td><td>Read a value</td></tr>
<tr><td><code>.Release.Name</code>, <code>.Chart.Name</code></td><td>Release name, chart name</td></tr>
<tr><td><code>| default .Chart.AppVersion</code></td><td>Use appVersion when empty. <code>|</code> pipes a result into the next function</td></tr>
<tr><td><code>nindent 8</code></td><td>New line, then indent by 8 spaces</td></tr>
<tr><td><code>toYaml</code></td><td>Dump a whole values branch as YAML</td></tr>
<tr><td><code>{{-</code></td><td>Eat the whitespace and blank line before</td></tr>
</tbody></table>
<p>The other three are short: ConfigMap, Service, and an Ingress that exists only when enabled.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/configmap.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
data:
  APP_ENV: {{ .Values.config.appEnv | quote }}
  LOG_LEVEL: {{ .Values.config.logLevel | quote }}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector:
    {{- include "labflow.selectorLabels" . | nindent 4 }}
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/ingress.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
spec:
  rules:
    - host: {{ required "ingress.host is required when ingress.enabled=true" .Values.ingress.host | quote }}
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ include "labflow.fullname" . }}
                port:
                  number: 80
{{- end }}</code></pre>
<p><code>quote</code> wraps a value in quotes because ConfigMap data must be strings. <code>required</code> stops immediately with your message when a value is missing. <code>templates/NOTES.txt</code> is the message printed after installing:</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/NOTES.txt</code></strong></p>
<pre><code class="language-text">LabFlow API: release {{ .Release.Name }}, namespace {{ .Release.Namespace }}.
Test: kubectl port-forward -n {{ .Release.Namespace }} service/{{ include "labflow.fullname" . }} 19907:80</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting a version number into the selector.</strong> The label <code>helm.sh/chart: labflow-api-0.1.0</code> changes with every chart version. A Deployment selector cannot change after creation, so if that label were in the selector the next chart upgrade would be rejected. That is why the chart keeps two snippets: <code>selectorLabels</code> (name and release only, never changing) and <code>labels</code> (everything, for reading and filtering).</p></div>

<h4>range and with: the dot changes meaning</h4>
<p>Real charts (including the skeleton from <code>helm create</code>) use these two constructs constantly. <code>range</code> loops over each item of a list. <code>with</code> "steps into" a values branch and skips the whole block when that branch is empty. The easy place to fall: <strong>inside these blocks <code>.</code> is no longer the root</strong> but the current item, or the branch you stepped into. Write <code>$</code> to get the root back.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">outside any block</span><span class="lz-v"><code>.</code> is the root: <code>.Values</code> and <code>.Release.Name</code> are readable</span></div>
<div class="lz-layer"><span class="lz-k">in range .Values.env</span><span class="lz-v"><code>.</code> is one item: <code>.name</code>, <code>.value</code>; the root is <code>$</code></span></div>
<div class="lz-layer"><span class="lz-k">in with .Values.ingress</span><span class="lz-v"><code>.</code> is the ingress branch: <code>.className</code>; the release name must be written <code>$.Release.Name</code></span></div>
</div>
<p>A tiny practice chart, kept apart from the LabFlow chart:</p>
<p><strong><code>chay/k8s-7-1-helm/vong-lap/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: vong-lap
version: 0.1.0</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vong-lap/values.yaml</code></strong></p>
<pre><code class="language-yaml">env:
  - name: APP_ENV
    value: dev
  - name: LOG_LEVEL
    value: debug
hosts:
  - labflow.test
  - api.labflow.test
ingress:
  className: traefik</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vong-lap/templates/configmap.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}-demo
data:
  {{- range .Values.env }}
  {{ .name }}: {{ .value | quote }}
  {{- end }}
  {{- range $i, $host := .Values.hosts }}
  host-{{ $i }}: "{{ $host }} ({{ $.Release.Name }})"
  {{- end }}
  {{- with .Values.ingress }}
  className: {{ .className | quote }}
  release: {{ $.Release.Name | quote }}
  {{- end }}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-1-helm/11-range-with.mjs</code></pre>
<div class="out">== defaults
---
# Source: vong-lap/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-demo
data:
  APP_ENV: "dev"
  LOG_LEVEL: "debug"
  host-0: "labflow.test (labflow)"
  host-1: "api.labflow.test (labflow)"
  className: "traefik"
  release: "labflow"

== --set ingress=null: the "with" block is skipped
---
# Source: vong-lap/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-demo
data:
  APP_ENV: "dev"
  LOG_LEVEL: "debug"
  host-0: "labflow.test (labflow)"
  host-1: "api.labflow.test (labflow)"

== inside "with", .Release.Name instead of $.Release.Name
Error: template: vong-lap/templates/configmap.yaml:14:22: executing "vong-lap/templates/configmap.yaml" at &lt;.Release.Name&gt;: nil pointer evaluating interface {}.Name
Use --debug flag to render out invalid YAML</div>
<ul>
<li><code>range .Values.env</code> produces one line per item; <code>range $i, $host := …</code> names the index and the item.</li>
<li>With <code>ingress=null</code> the whole <code>with</code> block disappears, without an error.</li>
<li>Forget the <code>$</code>: Helm looks for <code>Release</code> <em>inside</em> the ingress branch, finds nothing and reports <code>nil pointer</code>. When you see this error, first ask: "what is <code>.</code> on that line?".</li>
</ul>

<h3>4. Lint and render, no cluster needed</h3>
<pre><code class="language-bash">helm lint chay/k8s-7-1-helm/chart/labflow-api
helm template labflow chay/k8s-7-1-helm/chart/labflow-api -n labflow-dev</code></pre>
<p>Program 01 runs exactly those two commands. The result (middle part omitted):</p>
<div class="out">==&gt; Linting chay/k8s-7-1-helm/chart/labflow-api
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed
--- helm template labflow ---
…
---
# Source: labflow-api/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-labflow-api
  labels:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow
    app.kubernetes.io/managed-by: Helm
    helm.sh/chart: labflow-api-0.1.0
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: labflow-api
      app.kubernetes.io/instance: labflow
  template:
    metadata:
      labels:
        app.kubernetes.io/name: labflow-api
        app.kubernetes.io/instance: labflow
      annotations:
        checksum/config: 4cd8ac34ed2586641b037d75f6f66eee04e4db503f8a1a7756fc1b6abc7f5bc2
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: "busybox:1.36"
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: labflow-labflow-api
          readinessProbe:
            httpGet:
              path: /
              port: http
          resources:
            requests:
              cpu: 10m</div>
<p>Notice three things: the name is <code>labflow-labflow-api</code> (release name plus chart name); the image is <code>busybox:1.36</code> from <code>appVersion</code> because <code>tag</code> is empty; every blank is filled. <code>helm lint</code> only catches chart problems, and <code>helm template</code> does <em>not</em> ask the cluster: it cannot tell whether your cluster will accept these objects.</p>

<h4>Ask the cluster before applying, read back afterwards</h4>
<p>Once you have a cluster, add two commands. <code>--dry-run=server</code> rehearses an upgrade with a connection to the cluster and prints the manifests, but writes nothing. <code>helm get manifest</code> prints the manifests of the <em>installed revision</em>, that is, what Helm sent, not what is in the chart directory right now.</p>
<pre><code class="language-bash">helm upgrade labflow chay/k8s-7-1-helm/chart/labflow-api -n labflow-dev -f chay/k8s-7-1-helm/envs/dev.yaml --dry-run=server
helm get manifest labflow -n labflow-dev</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">on your machine</span><span class="lz-t">helm template</span><span class="lz-d">Renders from files, never asks the cluster.</span></div>
<div class="lz-step"><span class="lz-k">before applying</span><span class="lz-t">--dry-run=server</span><span class="lz-d">Renders while asking the cluster; changes nothing.</span></div>
<div class="lz-step"><span class="lz-k">after applying</span><span class="lz-t">helm get manifest</span><span class="lz-d">Reads back the installed revision.</span></div>
</div>
<p>These two commands were not run for this lesson (they need a cluster with the <code>labflow</code> release, see section 11). Three limits: a clean dry run does <em>not</em> guarantee a successful deploy (no Pod runs, no image is pulled, hooks do not run); <code>get manifest</code> leaves out hooks (use <code>helm get hooks</code>) and does not reflect a later <code>kubectl edit</code> (use <code>kubectl get … -o yaml</code>); if the chart has Secrets, both print their content, so keep it out of CI logs.</p>

<h3>5. values: which layer wins</h3>
<p>Each environment gets a small file holding only the differences:</p>
<p><strong><code>chay/k8s-7-1-helm/envs/dev.yaml</code></strong></p>
<pre><code class="language-yaml">config:
  appEnv: dev
  logLevel: debug</code></pre>
<p><strong><code>chay/k8s-7-1-helm/envs/prod.yaml</code></strong></p>
<pre><code class="language-yaml">replicaCount: 3
config:
  appEnv: prod
  logLevel: warn
resources:
  requests:
    cpu: 100m
    memory: 64Mi
  limits:
    memory: 128Mi
ingress:
  enabled: true
  host: labflow.test
migration:
  enabled: true</code></pre>
<p>Helm stacks the layers from the bottom up. A higher layer overrides a lower one:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">wins last</span><span class="lz-v"><code>--set</code>, <code>--set-string</code> on the command line</span></div>
<div class="lz-layer"><span class="lz-k">middle</span><span class="lz-v">the <code>-f</code> files; a file further right overrides one on the left</span></div>
<div class="lz-layer"><span class="lz-k">bottom</span><span class="lz-v">the <code>values.yaml</code> inside the chart</span></div>
</div>
<p>Program 02 renders the chart six times with six stackings and reads the results:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/02-values.mjs</code></pre>
<div class="out">layers              replicas  APP_ENV  LOG_LEVEL  limit.memory  kinds
defaults            1         base     info       -             3
-f dev              1         dev      debug      -             3
-f prod             3         prod     warn       128Mi         5
-f prod -f dev      3         dev      debug      128Mi         5
-f dev -f prod      3         prod     warn       128Mi         5
--set x2, -f prod   2         prod     warn       128Mi         5</div>
<ul>
<li><code>-f prod -f dev</code> and <code>-f dev -f prod</code> give different results: <strong>order matters</strong>.</li>
<li>Even with dev last, <code>replicas</code> stays 3 and the memory limit stays 128Mi: dev says nothing about those keys, so prod's values survive. Key–value branches are <em>merged</em>, not replaced wholesale. Lists are replaced as a whole.</li>
<li>Last row: <code>--set</code> written before <code>-f</code> in the command still wins.</li>
</ul>
<p>To <em>delete</em> a default key, set it to <code>null</code> in a higher layer.</p>

<h3>6. Four ways values go wrong</h3>
<p><strong>values.schema.json</strong> describes which keys are allowed and their types. Helm checks it during <code>lint</code>, <code>template</code>, <code>install</code> and <code>upgrade</code>.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/values.schema.json</code></strong></p>
<pre><code class="language-json">{
  "$schema": "https://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "global": { "type": "object" },
    "enabled": { "type": "boolean" },
    "replicaCount": { "type": "integer", "minimum": 1 },
    "image": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "repository": { "type": "string", "minLength": 1 },
        "tag": { "type": "string" }
      }
    },
    "config": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "appEnv": { "type": "string" },
        "logLevel": { "enum": ["debug", "info", "warn", "error"] }
      }
    },
    "resources": { "type": "object" },
    "ingress": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "enabled": { "type": "boolean" },
        "host": { "type": "string" }
      }
    },
    "migration": {
      "type": "object",
      "additionalProperties": false,
      "properties": { "enabled": { "type": "boolean" } }
    }
  }
}</code></pre>
<p>Program 04 compares the chart with a copy that has the schema removed:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/04-bay.mjs</code></pre>
<p><strong><code>chay/k8s-7-1-helm/bay/tag-so.yaml</code></strong></p>
<pre><code class="language-yaml">image:
  tag: 1.10</code></pre>
<div class="out">== 1. typo in a key: replicaCout
no schema :
  rendered: replicas=1 image=busybox:1.36
schema    :
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '': additional properties 'replicaCout' not allowed
== 2. image tag 1.10 written without quotes in a values file
no schema :
  rendered: replicas=1 image=busybox:1.1
schema    :
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '/image/tag': got number, want string
quoted    :
  rendered: replicas=1 image=busybox:1.10
--set 1.10:
  rendered: replicas=1 image=busybox:1.10
--set 2   :
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '/image/tag': got number, want string
== 3. a required value is empty
ingress on, host empty:
  Error: execution error at (labflow-api/templates/ingress.yaml:10:15): ingress.host is required when ingress.enabled=true
  Use --debug flag to render out invalid YAML
== 4. wrong indentation inside a template (nindent 12 -&gt; 8)
template  :
  Error: YAML parse error on labflow-api/templates/deployment.yaml: error converting YAML to JSON: yaml: line 41: did not find expected '-' indicator
  Use --debug flag to render out invalid YAML
helm lint exit ok: false</div>
<ul>
<li><strong>Mistyped key:</strong> without a schema, <code>replicaCout</code> is silently ignored; you think you scaled to 3 and you still have 1.</li>
<li><strong>Unquoted tag 1.10:</strong> YAML reads the number 1.1 and the image becomes <code>busybox:1.1</code>, a completely different image. Always write <code>tag: "1.10"</code>. With <code>--set</code> on Helm 3.19.0, <code>1.10</code> stayed a string but <code>2</code> became a number; use <code>--set-string</code> when it must be a string.</li>
<li><strong>Missing required value:</strong> <code>required</code> says what is missing.</li>
<li><strong>Wrong indentation in a template:</strong> the error gives the line in the <em>rendered</em> output, not in the template. Add <code>--debug</code> to see the broken render.</li>
</ul>
<div class="callout ok"><p><strong>Template debugging tip:</strong> <code>helm template ... --show-only templates/deployment.yaml</code> renders one file only, so there is less to scroll.</p></div>

<h3>7. Release, revision and rollback</h3>
<p>Three main commands: <code>helm install</code> (create a release), <code>helm upgrade</code> (change it), <code>helm rollback</code> (return to an old revision). <code>helm upgrade --install</code> covers the first two and suits CI.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">revision 1 — install</div><div class="lz-nsub">Chart 0.1.0 with the prod file.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">revision 2 — upgrade</div><div class="lz-nsub">A new version; the configuration turns out wrong.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">revision 3 — rollback to 1</div><div class="lz-nsub">History is not erased. A rollback adds a new entry with the old entry's content.</div></div></div>
</div>
<p>The easiest place to fall: during an upgrade, <em>where</em> does Helm take values from? It does not keep last time's <code>-f</code> file if you pass new values this time. Program 06 simulates four ways. It assumes chart 0.2.0 adds a 96Mi memory limit to its defaults, and uses the prod file without its <code>resources</code> block:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/06-mo-phong-release.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/helm/helm_upgrade/
skips: cluster, hooks, manifests, deleting keys with null.

rev 1: replicas=3 logLevel=warn  limit=-

now upgrade to chart 0.2.0 and set only logLevel=error, four ways:
  (no flag)                   replicas=1 logLevel=error limit=96Mi
  --reset-values              replicas=1 logLevel=error limit=96Mi
  --reuse-values              replicas=3 logLevel=error limit=-
  --reset-then-reuse-values   replicas=3 logLevel=error limit=96Mi

upgrade to chart 0.2.0 with NO values and no flag:
  (no flag, nothing given)    replicas=3 logLevel=warn  limit=96Mi

release history:
  rev 1  replicas=3 logLevel=warn  limit=-  | install chart 0.1.0 -f prod
  rev 2  replicas=1 logLevel=error limit=96Mi  | upgrade --set config.logLevel=error
  rev 3  replicas=3 logLevel=warn  limit=-  | rollback to 1</div>
<table><thead><tr><th>How you call it</th><th>Chart defaults</th><th>Values you set last time</th></tr></thead><tbody>
<tr><td>With <code>--set</code>/<code>-f</code>, no flag</td><td>New</td><td><strong>Lost</strong></td></tr>
<tr><td><code>--reset-values</code></td><td>New</td><td>Lost</td></tr>
<tr><td><code>--reuse-values</code></td><td><strong>Old</strong></td><td>Kept</td></tr>
<tr><td><code>--reset-then-reuse-values</code></td><td>New</td><td>Kept</td></tr>
<tr><td>Nothing passed, no flag</td><td>New</td><td>Kept</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "just one value" and production drops from 3 replicas to 1.</strong> <code>helm upgrade labflow ... --set config.logLevel=error</code> discards last time's prod file. The durable fix: pass the complete values file from Git <em>every time</em> (<code>-f envs/prod.yaml</code>) instead of relying on the cluster's memory. <code>--reuse-values</code> has its own trap: new chart defaults are not picked up.</p></div>
<p><strong>A Helm rollback is not a time machine.</strong> It re-applies old manifests. It does <em>not</em> reverse a database migration or restore data in a PVC (the locker rental slip, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>). Compared with <code>kubectl rollout undo</code> from <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>: that command reverts one Deployment, while <code>helm rollback</code> reverts the release's whole set of objects.</p>

<h3>8. Config changed, so Pods must be replaced: checksum</h3>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Lesson 4.4</a> used a hash in the ConfigMap name. This chart uses another approach common in Helm documentation: it writes a checksum of the rendered ConfigMap into an annotation (a note attached to an object) on the Pod template. When the content changes, the note changes and the Deployment rolls out.</p>
<p>The line in the Deployment is <code>include (print $.Template.BasePath "/configmap.yaml") . | sha256sum</code>. Read it <strong>from the inside out</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · in the parentheses</span><span class="lz-t">print $.Template.BasePath "/configmap.yaml"</span><span class="lz-d">Builds the template file name: labflow-api/templates/configmap.yaml.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">include (that name) .</span><span class="lz-d">Renders that whole file into a string, with the dot as its context.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">| sha256sum</span><span class="lz-d">Hashes the rendered string into 64 hex characters.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">checksum/config: …</span><span class="lz-d">Writes the hash into the Pod template annotation.</span></div>
</div>
<p>Try it:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/03-checksum.mjs</code></pre>
<div class="out">(defaults)               checksum/config = 4cd8ac34ed258664…
config.logLevel=debug    checksum/config = 240145e9ea334268…
replicaCount=3           checksum/config = 4cd8ac34ed258664…
(defaults)               checksum/config = 4cd8ac34ed258664…</div>
<p>Changing the log level changes the sum. Changing the replica count does not. Because the sum covers the whole ConfigMap file (including the <code>helm.sh/chart</code> label), bumping the chart version also replaces the Pods.</p>

<h3>9. Hooks: work that must run before the app changes</h3>
<p>A <strong>hook</strong> is an object Helm runs at a special moment, for example a migration (changing table structure) <em>before</em> Pods are replaced. <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">Lesson 2.4</a> taught Jobs; here we only add three annotations:</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/migrate-job.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.migration.enabled }}
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ include "labflow.fullname" . }}-migrate
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-weight": "0"
    "helm.sh/hook-delete-policy": before-hook-creation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          command: ["sh", "-c", "echo migrate-ok"]
{{- end }}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">pre-upgrade</span><span class="lz-d">Helm creates the migration Job and waits for it.</span></div>
<div class="lz-step"><span class="lz-k">2a · Job fails</span><span class="lz-t">stop</span><span class="lz-d">The upgrade fails; the Deployment is not changed yet.</span></div>
<div class="lz-step"><span class="lz-k">2b · Job succeeds</span><span class="lz-t">apply manifests</span><span class="lz-d">The new Deployment starts rolling out.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">clean up</span><span class="lz-d"><code>before-hook-creation</code>: the old Job is kept until the next run, so you can read its logs.</span></div>
</div>
<ul>
<li><code>pre-install</code> runs <em>before</em> the chart's own ConfigMap and Secret exist. That is why the Job above does not read that ConfigMap. If it needs configuration, create it outside the chart beforehand.</li>
<li>Hook objects are not counted as part of the release: <code>helm uninstall</code> will not remove this Job for you.</li>
<li>The migration must still be <strong>idempotent</strong> (safe to run again) and compatible with the old app version that is still serving.</li>
</ul>

<h3>10. Charts that pull charts: dependencies</h3>
<p>A chart can pull in another as a <strong>subchart</strong>, for example an app that brings Redis. The parent declares it in <code>Chart.yaml</code>; values for the subchart live under a key with its name.</p>
<p><strong><code>chay/k8s-7-1-helm/umbrella/labflow/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow
version: 0.1.0
dependencies:
  - name: labflow-api
    version: 0.1.0
    repository: file://../../chart/labflow-api
    condition: labflow-api.enabled</code></pre>
<p><strong><code>chay/k8s-7-1-helm/umbrella/labflow/values.yaml</code></strong></p>
<pre><code class="language-yaml">labflow-api:
  enabled: true
  replicaCount: 2</code></pre>
<pre><code class="language-bash">node chay/k8s-7-1-helm/07-chart-con.mjs</code></pre>
<div class="out">dependency build ok: true
files in charts/   : labflow-api-0.1.0.tgz
Chart.lock exists  : true
(defaults)                 objects=3 replicas=2 name=demo-labflow-api
labflow-api.enabled=false  objects=0 
replicaCount=5             objects=3 replicas=2 name=demo-labflow-api

subchart schema without "enabled":
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '': additional properties 'enabled' not allowed</div>
<ul>
<li><code>helm dependency build</code> packs the subchart into <code>charts/</code> and writes <code>Chart.lock</code> (a version lock, like <code>package-lock.json</code>).</li>
<li><code>--set replicaCount=5</code> on the parent has no effect: it must be <code>labflow-api.replicaCount</code>.</li>
<li>The last part is a real error hit while writing this lesson: <code>condition</code> puts an <code>enabled</code> key into the subchart's values, and a strict schema (<code>additionalProperties: false</code>) had not declared it. That is why the schema in section 6 has an <code>enabled</code> line.</li>
</ul>
<p>A <strong>CRD</strong> (declaration of a new object type) placed in <code>crds/</code> is installed by Helm if missing, but Helm does <em>not</em> upgrade or delete it for you. When upgrading a chart with CRDs, read its upgrade notes.</p>

<h3>11. Running on your kind cluster</h3>
<p>From the project directory:</p>
<pre><code class="language-bash">C=chay/k8s-7-1-helm/chart/labflow-api
helm install labflow $C -n labflow-dev --create-namespace -f chay/k8s-7-1-helm/envs/dev.yaml --wait
helm list -n labflow-dev
helm get values labflow -n labflow-dev
kubectl get deploy,pod,svc,configmap -n labflow-dev

<span class="tok-comment"># window 1</span>
kubectl port-forward -n labflow-dev service/labflow-labflow-api 19907:80
<span class="tok-comment"># window 2</span>
curl http://127.0.0.1:19907/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>helm list</code> shows release <code>labflow</code>, STATUS <code>deployed</code>, REVISION 1; <code>get values</code> prints only what you supplied (no defaults; add <code>--all</code> for everything); the Deployment is READY 1/1 and the Pod Running. <strong>Done when:</strong> <code>curl</code> returns <code>env=dev log=debug</code>.</p></div>
<p>Now step into the trap from section 7 on purpose, then roll back:</p>
<pre><code class="language-bash"><span class="tok-comment"># preview: nothing changes yet</span>
helm upgrade labflow $C -n labflow-dev --set config.logLevel=warn --dry-run=server
<span class="tok-comment"># apply for real</span>
helm upgrade labflow $C -n labflow-dev --set config.logLevel=warn --wait
helm get manifest labflow -n labflow-dev
helm get values labflow -n labflow-dev
<span class="tok-comment"># restart port-forward, then curl (the Pod was replaced)</span>
helm history labflow -n labflow-dev
helm rollback labflow 1 -n labflow-dev --wait
helm history labflow -n labflow-dev
kubectl get secret -n labflow-dev -l owner=helm</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after the upgrade, <code>get values</code> holds only <code>logLevel</code> and <code>curl</code> returns <code>env=base log=warn</code> (the dev file is gone); both the dry run and <code>get manifest</code> show <code>APP_ENV: "base"</code>, so you could have caught the mistake before applying. After the rollback <code>curl</code> returns <code>env=dev log=debug</code> again; <code>history</code> shows three revisions, the last describing a return to 1. The final command shows one Secret of type <code>helm.sh/release.v1</code> per revision. <strong>Done when:</strong> you see both changes in <code>curl</code>.</p></div>
<p>Try prod: it has the hook, plus the "remove or roll back on failure" flag (<code>--rollback-on-failure</code> on Helm 4, <code>--atomic</code> on Helm 3). Then clean up:</p>
<pre><code class="language-bash"><span class="tok-comment"># Helm 4</span>
helm upgrade --install labflow $C -n labflow-prod --create-namespace -f chay/k8s-7-1-helm/envs/prod.yaml --rollback-on-failure --timeout 3m
<span class="tok-comment"># Helm 3: replace --rollback-on-failure with --atomic</span>
kubectl get job,deploy,ingress -n labflow-prod

helm uninstall labflow -n labflow-dev
helm uninstall labflow -n labflow-prod
kubectl get job -n labflow-prod
kubectl delete namespace labflow-dev labflow-prod</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Job <code>labflow-labflow-api-migrate</code> completed, the Deployment READY 3/3, and one Ingress (it serves traffic only if a controller picks it up). After <code>uninstall</code> the hook Job is <em>still there</em>. <strong>Done when:</strong> you observe exactly that. Delete namespaces only on a test cluster; check <code>kubectl config current-context</code> first.</p></div>

<h3>12. Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">your machine / CI</span><span class="lz-v"><code>helm</code>: reads the chart, merges values, checks the schema, renders YAML</span></div>
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">authenticates, authorises, accepts each object</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">stores the objects and the release-log Secrets</span></div>
<div class="lz-layer"><span class="lz-k">controllers + scheduler</span><span class="lz-v">Deployment creates ReplicaSet and Pods; nodes are chosen; the hook Job runs</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">pulls images, runs containers, runs the readiness probe</span></div>
</div>
<p>Helm does not stand guard. If somebody runs <code>kubectl edit</code> by hand, Helm will not repair it on its own. Continuous drift detection is the job of GitOps, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>.</p>

<h3>13. What if…, and does cuongthai.com need it</h3>
<ul>
<li><strong>What if</strong> the new image dies on startup? On 18 August 2026 a backend image built from the wrong Dockerfile left cuongthai.com's API returning 502 for about seven minutes. With <code>--rollback-on-failure</code> (Helm 3: <code>--atomic</code>) and a readiness probe, an upgrade whose new Pods never become Ready is rolled back when <code>--timeout</code> expires. The gradual rollout is what keeps old Pods serving. Helm cannot tell a good image from a bad one.</li>
<li><strong>What if</strong> two people upgrade the same release? cuongthai.com once had two deploy processes racing (3 July 2026). Helm marks a release as in progress (<code>pending-upgrade</code>) and usually refuses an overlapping operation, but do not treat that as a reliable lock: you still need <em>one</em> deploy path. If a process is killed midway, a release can stay stuck; check <code>helm history</code>, then <code>helm rollback</code>.</li>
<li><strong>What if</strong> you pass a password with <code>--set</code>? It lands in shell history, in CI logs if commands are echoed, and in the release-log Secret (compressed and base64 encoded, <em>not</em> encrypted). Anyone who can read Secrets in the namespace can read it. Keep secrets in Sealed/External Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>) and give the chart only the Secret's <em>name</em>.</li>
</ul>
<table><thead><tr><th>Situation</th><th>Use</th></tr></thead><tbody>
<tr><td>Installing someone else's software</td><td>The official Helm chart, version pinned</td></tr>
<tr><td>Your team's app, a few environments that differ little</td><td>Kustomize is enough (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>)</td></tr>
<tr><td>Packaging for many teams to install with many options</td><td>Write your own chart</td></tr>
</tbody></table>
<div class="note-ct"><p><strong>cuongthai.com:</strong> one VPS running Docker Compose; images are built on a home machine, the VPS pulls and swaps them, and a smoke test follows. Helm does not drive Compose, so there is nothing to add. The equivalent of "keep a log and roll back" is tagging images with the commit hash and keeping the Compose file in Git. Helm is worth it once a Kubernetes cluster exists: to install other people's software, or when the same app has to be stood up repeatedly. The smoke test is still needed: <code>--wait</code> only knows Pods are Ready, not which route returns 404.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Charts and per-environment values files live in Git and change through reviewed pull requests.</li>
<li>CI runs <code>helm lint</code> and <code>helm template</code> for <em>every</em> values file, plus a check on the rendered output.</li>
<li>A packaged chart gets a new <code>version</code> on every change; a published number is never overwritten.</li>
<li>Production is deployed by CI or GitOps, not by <code>helm upgrade</code> from a laptop; developers are usually read-only.</li>
<li>Third-party charts are pinned, reviewed and upgraded on a schedule; the runbook states how to roll back and which data <em>cannot</em> be rolled back.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher: "How do chart, release and revision differ?"</strong><br>Sample: a chart is a package of templates; a release is one named installation; a revision is each change to that release. <em>Follow-up:</em> "Why can one chart be installed twice?" Object names and labels include the release name. <em>Common mistake:</em> treating a chart as a Docker image.</p>
<p><strong>1–2 years: "What is the precedence of values?"</strong><br>Sample: chart defaults, then <code>-f</code> files left to right, then <code>--set</code>. <em>Follow-up:</em> "Why did an upgrade with a single <code>--set</code> lose the prod settings?" With new values and no flag, Helm computes again from the defaults. <em>Common mistake:</em> claiming Helm always remembers old values.</p>
<p><strong>1–2 years: "A Helm deploy failed. What do you do?"</strong><br>Sample: <code>helm status</code>, <code>helm history</code>, <code>helm get manifest</code> (what was sent), then <code>kubectl describe</code>, events, and logs of the Pods and hook Job; if urgent, <code>helm rollback</code>, then fix Git and preview the fix with <code>helm upgrade … --dry-run=server</code>. <em>Follow-up:</em> "Does rollback recover data?" No. <em>Common mistake:</em> running <code>uninstall</code> on production to "clean up".</p>
<p><strong>3+ years: "Helm or Kustomize for a company with many teams?"</strong><br>Sample: it depends on who installs and how much differs; Helm for reusable parameterised packages, Kustomize for patching your own YAML; both can coexist. <em>Follow-up:</em> "What is the risk of an internal chart with too many options?" Nobody can predict the render, and the combinations cannot all be tested. <em>Common mistake:</em> choosing by taste without stating criteria.</p>

<h3>Full code of the remaining files</h3>
<p>Every file block in this lesson, here and in the sections above, has its <strong>full path</strong> (from the project directory) right above it. Save each file at that path so the programs and the practice run. Below are the files not printed earlier.</p>
<p><strong><code>chay/k8s-7-1-helm/vendor/log-viewer/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: log-viewer
description: Made-up third-party chart for the audit exercise
version: 2.3.0
appVersion: "1.0"</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vendor/log-viewer/values.yaml</code></strong></p>
<pre><code class="language-yaml">image: busybox:latest
rbac:
  create: true
hostLogs:
  enabled: true</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vendor/log-viewer/templates/all.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: {{ .Release.Name }}-viewer
{{- if .Values.rbac.create }}
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: {{ .Release.Name }}-viewer
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
  - kind: ServiceAccount
    name: {{ .Release.Name }}-viewer
    namespace: {{ .Release.Namespace }}
{{- end }}
---
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: {{ .Release.Name }}-viewer
spec:
  selector:
    matchLabels:
      app: {{ .Release.Name }}-viewer
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}-viewer
    spec:
      serviceAccountName: {{ .Release.Name }}-viewer
      containers:
        - name: viewer
          image: {{ .Values.image }}
          command: ["sleep", "3600"]
          {{- if .Values.hostLogs.enabled }}
          volumeMounts:
            - name: host
              mountPath: /host
          {{- end }}
      {{- if .Values.hostLogs.enabled }}
      volumes:
        - name: host
          hostPath:
            path: /
      {{- end }}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/bay/tag-chuoi.yaml</code></strong></p>
<pre><code class="language-yaml">image:
  tag: "1.10"</code></pre>
<p><strong><code>chay/k8s-7-1-helm/hz.mjs</code></strong></p>
<pre><code class="language-javascript">// Shared part: call the real helm (no cluster needed); its config lives in tmp/.
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-7-1-helm';
export const CHART = &#96;&#36;{ROOT}/chart/labflow-api&#96;;
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};

export function helm(...args) {
  const r = spawnSync('helm', args, { encoding: 'utf8', env });
  if (r.error) throw r.error;
  return { ok: r.status === 0, out: r.stdout, err: r.stderr.trim() };
}

export function render(...args) {
  const r = helm('template', ...args);
  return { ...r, docs: r.ok ? yaml.loadAll(r.out).filter(Boolean) : [] };
}

export const find = (docs, kind) =&gt; docs.find((d) =&gt; d.kind === kind);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/01-lint-render.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — helm lint, then helm template with the default values.
import { helm, CHART } from './hz.mjs';

process.stdout.write(helm('lint', CHART).out);
console.log('--- helm template labflow ---');
process.stdout.write(helm('template', 'labflow', CHART, '-n', 'labflow-dev').out);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/02-values.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — one chart, several values layers: see which value wins.
import { render, find, ROOT, CHART } from './hz.mjs';

const dev = &#96;&#36;{ROOT}/envs/dev.yaml&#96;;
const prod = &#96;&#36;{ROOT}/envs/prod.yaml&#96;;
const cases = [
  ['defaults', []],
  ['-f dev', ['-f', dev]],
  ['-f prod', ['-f', prod]],
  ['-f prod -f dev', ['-f', prod, '-f', dev]],
  ['-f dev -f prod', ['-f', dev, '-f', prod]],
  ['--set x2, -f prod', ['--set', 'replicaCount=2', '-f', prod]],
];
console.log('layers'.padEnd(20) + 'replicas  APP_ENV  LOG_LEVEL  limit.memory  kinds');
for (const [name, args] of cases) {
  const { docs } = render('labflow', CHART, ...args);
  const dep = find(docs, 'Deployment');
  const cm = find(docs, 'ConfigMap');
  const c = dep.spec.template.spec.containers[0];
  console.log(
    name.padEnd(20) +
      String(dep.spec.replicas).padEnd(10) +
      cm.data.APP_ENV.padEnd(9) +
      cm.data.LOG_LEVEL.padEnd(11) +
      String(c.resources.limits?.memory ?? '-').padEnd(14) +
      docs.length,
  );
}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/03-checksum.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — a config change alters the checksum annotation; a replica change does not.
import { render, find, CHART } from './hz.mjs';

for (const args of [[], ['--set', 'config.logLevel=debug'], ['--set', 'replicaCount=3'], []]) {
  const dep = find(render('labflow', CHART, ...args).docs, 'Deployment');
  const sum = dep.spec.template.metadata.annotations['checksum/config'];
  console.log((args[1] ?? '(defaults)').padEnd(24), 'checksum/config =', sum.slice(0, 16) + '…');
}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/04-bay.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — four ways values go wrong. "no schema" is a copy of the chart without values.schema.json.
import fs from 'node:fs';
import { helm, render, find, CHART, ROOT } from './hz.mjs';

const noSchema = 'tmp/k8s-7-1-noschema';
fs.rmSync(noSchema, { recursive: true, force: true });
fs.cpSync(CHART, noSchema, { recursive: true });
fs.rmSync(&#96;&#36;{noSchema}/values.schema.json&#96;);

function show(label, chart, ...args) {
  const r = render('labflow', chart, ...args);
  console.log(label);
  if (!r.ok) {
    for (const line of r.err.split('&#92;n').slice(0, 4)) if (line) console.log('  ' + line);
    return;
  }
  const dep = find(r.docs, 'Deployment');
  console.log(&#96;  rendered: replicas=&#36;{dep.spec.replicas} image=&#36;{dep.spec.template.spec.containers[0].image}&#96;);
}

console.log('== 1. typo in a key: replicaCout');
show('no schema :', noSchema, '--set', 'replicaCout=3');
show('schema    :', CHART, '--set', 'replicaCout=3');

console.log('== 2. image tag 1.10 written without quotes in a values file');
show('no schema :', noSchema, '-f', &#96;&#36;{ROOT}/bay/tag-so.yaml&#96;);
show('schema    :', CHART, '-f', &#96;&#36;{ROOT}/bay/tag-so.yaml&#96;);
show('quoted    :', CHART, '-f', &#96;&#36;{ROOT}/bay/tag-chuoi.yaml&#96;);

show('--set 1.10:', CHART, '--set', 'image.tag=1.10');
show('--set 2   :', CHART, '--set', 'image.tag=2');

console.log('== 3. a required value is empty');
show('ingress on, host empty:', CHART, '--set', 'ingress.enabled=true', '--set', 'ingress.host=');

console.log('== 4. wrong indentation inside a template (nindent 12 -&gt; 8)');
const file = &#96;&#36;{noSchema}/templates/deployment.yaml&#96;;
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('nindent 12', 'nindent 8'));
show('template  :', noSchema);
const lint = helm('lint', noSchema);
console.log('helm lint exit ok:', lint.ok);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/05-soi-chart-la.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — inspect "someone else's" chart BEFORE installing: package, read values, render, find dangerous rights.
import fs from 'node:fs';
import { helm, render, ROOT } from './hz.mjs';

const dist = 'tmp/k8s-7-1-dist';
fs.rmSync(dist, { recursive: true, force: true });
helm('package', &#96;&#36;{ROOT}/vendor/log-viewer&#96;, '-d', dist);
const tgz = &#96;&#36;{dist}/log-viewer-2.3.0.tgz&#96;;
console.log('$ helm show values', tgz);
process.stdout.write(helm('show', 'values', tgz).out.trimEnd() + '&#92;n');

function audit(label, ...args) {
  const { docs } = render('viewer', tgz, '-n', 'tools', ...args);
  console.log(&#96;&#92;n== &#36;{label}: &#36;{docs.map((d) =&gt; d.kind).join(', ')}&#96;);
  const found = [];
  for (const d of docs) {
    if (d.kind.startsWith('ClusterRole')) found.push(&#96;&#36;{d.kind} -&gt; &#36;{d.roleRef?.name ?? d.metadata.name}&#96;);
    const pod = d.spec?.template?.spec;
    if (!pod) continue;
    for (const v of pod.volumes ?? []) if (v.hostPath) found.push(&#96;hostPath volume: &#36;{v.hostPath.path}&#96;);
    for (const c of pod.containers) {
      if (!/:(?!latest$)[&#92;w.-]+$|@sha256:/.test(c.image)) found.push(&#96;image not pinned: &#36;{c.image}&#96;);
      if (!c.resources?.limits) found.push(&#96;no resource limits: &#36;{c.name}&#96;);
    }
  }
  for (const f of found) console.log('  ! ' + f);
}

audit('chart defaults');
audit('with our overrides', '-f', &#96;&#36;{ROOT}/envs/viewer-an-toan.yaml&#96;);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/06-mo-phong-release.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — simulate a release revision log and how "helm upgrade" picks values.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { CHART, ROOT } from './hz.mjs';

const isMap = (v) =&gt; v !== null &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v);
function merge(low, high) {
  const out = { ...low };
  for (const [k, v] of Object.entries(high)) out[k] = isMap(v) &amp;&amp; isMap(out[k]) ? merge(out[k], v) : v;
  return out;
}
const load = (f) =&gt; yaml.load(fs.readFileSync(f, 'utf8'));

const v1 = load(&#96;&#36;{CHART}/values.yaml&#96;);
// chart 0.2.0 (assumed): the author adds a memory limit to the defaults
const v2 = merge(v1, { resources: { limits: { memory: '96Mi' } } });
const prod = load(&#96;&#36;{ROOT}/envs/prod.yaml&#96;);
delete prod.resources;

const history = [];
function record(chartDefaults, user, note) {
  history.push({ rev: history.length + 1, chartDefaults, user, note });
}
function upgrade(newDefaults, given, flag) {
  const last = history.at(-1);
  let defaults = newDefaults;
  let user = given;
  if (flag === '--reuse-values') {
    defaults = last.chartDefaults;
    user = merge(last.user, given);
  } else if (flag === '--reset-then-reuse-values') {
    user = merge(last.user, given);
  } else if (flag !== '--reset-values' &amp;&amp; Object.keys(given).length === 0) {
    user = last.user;
  }
  return { defaults, user };
}
const line = (u) =&gt; {
  const v = merge(u.defaults, u.user);
  return &#96;replicas=&#36;{v.replicaCount} logLevel=&#36;{v.config.logLevel.padEnd(5)} limit=&#36;{v.resources.limits?.memory ?? '-'}&#96;;
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/helm/helm_upgrade/');
console.log('skips: cluster, hooks, manifests, deleting keys with null.&#92;n');

record(v1, prod, 'install chart 0.1.0 -f prod');
console.log('rev 1:', line({ defaults: v1, user: prod }));
console.log('&#92;nnow upgrade to chart 0.2.0 and set only logLevel=error, four ways:');
const given = { config: { logLevel: 'error' } };
for (const flag of ['(no flag)', '--reset-values', '--reuse-values', '--reset-then-reuse-values']) {
  console.log(' ', flag.padEnd(27), line(upgrade(v2, given, flag)));
}
console.log('&#92;nupgrade to chart 0.2.0 with NO values and no flag:');
console.log(' ', '(no flag, nothing given)'.padEnd(27), line(upgrade(v2, {}, '(no flag)')));

console.log('&#92;nrelease history:');
const bad = upgrade(v2, given, '(no flag)');
record(bad.defaults, bad.user, 'upgrade --set config.logLevel=error');
const back = history[0];
record(back.chartDefaults, back.user, 'rollback to 1');
for (const r of history) {
  console.log(&#96;  rev &#36;{r.rev}  &#36;{line({ defaults: r.chartDefaults, user: r.user })}  | &#36;{r.note}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/07-chart-con.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — a parent chart pulls a subchart through a file:// path, no network needed.
import fs from 'node:fs';
import { helm, render, find, ROOT } from './hz.mjs';

const work = 'tmp/k8s-7-1-umbrella';
fs.rmSync(work, { recursive: true, force: true });
fs.cpSync(&#96;&#36;{ROOT}/umbrella/labflow&#96;, &#96;&#36;{work}/umbrella/labflow&#96;, { recursive: true });
fs.cpSync(&#96;&#36;{ROOT}/chart&#96;, &#96;&#36;{work}/chart&#96;, { recursive: true });
const parent = &#96;&#36;{work}/umbrella/labflow&#96;;

const dep = helm('dependency', 'build', parent, '--skip-refresh');
console.log('dependency build ok:', dep.ok);
console.log('files in charts/   :', fs.readdirSync(&#96;&#36;{parent}/charts&#96;).join(', '));
console.log('Chart.lock exists  :', fs.existsSync(&#96;&#36;{parent}/Chart.lock&#96;));

for (const args of [[], ['--set', 'labflow-api.enabled=false'], ['--set', 'replicaCount=5']]) {
  const r = render('demo', parent, ...args);
  const d = find(r.docs, 'Deployment');
  console.log((args[1] ?? '(defaults)').padEnd(26), &#96;objects=&#36;{r.docs.length}&#96;, d ? &#96;replicas=&#36;{d.spec.replicas} name=&#36;{d.metadata.name}&#96; : '');
}

// remove the "enabled" line from the subchart schema and render again
const sub = &#96;&#36;{work}/chart/labflow-api/values.schema.json&#96;;
const schema = JSON.parse(fs.readFileSync(sub, 'utf8'));
delete schema.properties.enabled;
fs.writeFileSync(sub, JSON.stringify(schema));
helm('dependency', 'update', parent, '--skip-refresh');
console.log('&#92;nsubchart schema without "enabled":');
for (const l of render('demo', parent).err.split('&#92;n').slice(0, 3)) console.log('  ' + l);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/11-range-with.mjs</code></strong></p>
<pre><code class="language-javascript">// 11 — range and with change what the dot means; $ stays the root context.
import fs from 'node:fs';
import { helm, ROOT } from './hz.mjs';

const chart = &#96;&#36;{ROOT}/vong-lap&#96;;
console.log('== defaults');
console.log(helm('template', 'labflow', chart).out.trim());

console.log('&#92;n== --set ingress=null: the "with" block is skipped');
console.log(helm('template', 'labflow', chart, '--set', 'ingress=null').out.trim());

// a deliberately broken copy: drop the $ inside "with"
const broken = 'tmp/k8s-7-1-vonglap';
fs.rmSync(broken, { recursive: true, force: true });
fs.cpSync(chart, broken, { recursive: true });
const file = &#96;&#36;{broken}/templates/configmap.yaml&#96;;
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('release: {{ $.Release.Name', 'release: {{ .Release.Name'));
console.log('&#92;n== inside "with", .Release.Name instead of $.Release.Name');
for (const l of helm('template', 'labflow', broken).err.split('&#92;n').slice(0, 3)) if (l) console.log(l);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>helm template labflow chay/k8s-7-1-helm/chart/labflow-api -f chay/k8s-7-1-helm/envs/dev.yaml -f chay/k8s-7-1-helm/envs/prod.yaml</code>. Predict <code>replicas</code> and <code>APP_ENV</code> first.</li>
<li>Add the line <code>replicaCout: 5</code> to <code>envs/dev.yaml</code>, then render <em>with the dev file only</em> (drop the <code>-f .../prod.yaml</code> part). Remove the line afterwards.</li>
<li>Change <code>logLevel</code> in <code>envs/dev.yaml</code> to <code>verbose</code> and again render with the dev file only (with prod included, prod overrides <code>logLevel</code> and you see no error). Then restore <code>debug</code>.</li>
<li>In <code>envs/viewer-an-toan.yaml</code> change <code>create: false</code> to <code>true</code> and run <code>05-soi-chart-la.mjs</code>.</li>
<li>If you have a cluster, do section 11.</li>
</ol>
<p><strong>Done when:</strong> step 1 gives <code>replicas: 3</code> and <code>APP_ENV: "prod"</code>; step 2 fails with <code>additional properties 'replicaCout' not allowed</code>; step 3 fails with <code>value must be one of</code>; in step 4 the "with our overrides" part shows <code>ClusterRoleBinding -&gt; cluster-admin</code> again. The chapter's project milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-5-lab">lesson 7.5</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">chart</span><span class="v">Manifest templates with default values.</span></div>
<div class="kv"><span class="k">values</span><span class="v">Parameters, stacked in layers.</span></div>
<div class="kv"><span class="k">release</span><span class="v">A named installation with a history.</span></div>
<div class="kv"><span class="k">render</span><span class="v">Fill templates with values to get YAML.</span></div>
<div class="kv"><span class="k">rollback</span><span class="v">Re-apply an old revision as a new one.</span></div>
<div class="kv"><span class="k">hook</span><span class="v">Work run at a special moment, such as before an upgrade.</span></div>
<div class="kv"><span class="k">schema</span><span class="v">Rules about value keys and types.</span></div>
<div class="kv"><span class="k">subchart</span><span class="v">A chart pulled in by another chart.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Helm renders templates on your machine, sends ordinary YAML to the cluster and keeps a revision log.</li>
<li>An unknown chart runs with your permissions: pin the version, read the values, read the render.</li>
<li>Values stack from defaults, through the <code>-f</code> files, to <code>--set</code>.</li>
<li>Always upgrade with the complete values files from Git; do not rely on the release's memory.</li>
<li>A schema, <code>required</code> and <code>quote</code> turn silent errors into loud ones.</li>
<li>Rollback restores manifests, not data; a single VPS on Compose does not need Helm yet.</li>
</ul>
<a class="link-card" href="https://helm.sh/blog/helm-v3-end-of-life" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Helm 3 end of life</span><span class="lc-sub">When Helm 3 bug fixes and security fixes end.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">🆕</span>
  <span class="lc-body"><span class="lc-title">Helm 4 overview</span><span class="lc-sub">Renamed flags, server-side apply and other changes.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Official Helm documentation</span><span class="lc-sub">Entry point: commands, template guide, best practices.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/topics/charts/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Helm — Charts</span><span class="lc-sub">Chart.yaml, dependencies, CRDs, values schema.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/topics/charts_hooks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Helm — Chart hooks</span><span class="lc-sub">Hook list, weights and deletion policies.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ingress NGINX retirement</span><span class="lc-sub">Why "still installs" does not mean "still patched".</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Helm chart</span>
<h2>Helm đóng gói cả bộ manifest thành một thứ cài được, nâng được và quay lui được</h2>
<p class="lead">Cài phần mềm của người khác lên cụm sao cho không phải chép hàng chục tệp YAML? Đóng gói app của chính mình để dev và prod chỉ khác vài con số? Học xong, bạn soi được một chart lạ trước khi cài, tự viết được chart nhỏ cho LabFlow, và hiểu values nào thắng khi nâng cấp.</p>
<p>Bạn cần <code>helm</code>, Node 22 trở lên, <code>npm install js-yaml@4</code>. Phần lớn bài chạy <em>không cần cụm</em>: <code>helm template</code> và <code>helm lint</code> chỉ đọc tệp trên máy. Phần cài thật cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Kết quả in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, Helm 3.19.0).</p>
<div class="callout warn"><p><strong>Helm 3 hay Helm 4?</strong> Lệnh và output trong bài chạy trên <strong>Helm 3.19.0</strong>. Tính đến 12/2026, người mới cài Helm thường nhận <strong>Helm 4</strong> (ra 11/2025). Helm 3 đã <strong>ngừng sửa lỗi từ 09/09/2026</strong> và <strong>hết vá bảo mật ngày 10/02/2027</strong>: máy mới thì dùng Helm 4, nơi còn Helm 3 thì cần lên lịch nâng. Gõ <code>helm version</code> trước. Ba khác biệt cần biết khi dùng Helm 4:</p>
<ul>
<li><code>--atomic</code> đổi tên thành <code>--rollback-on-failure</code>. Tên cũ còn chạy nhưng in cảnh báo.</li>
<li><code>--force</code> đổi tên thành <code>--force-replace</code>. Tên cũ cũng còn chạy, có cảnh báo.</li>
<li>Release <em>cài mới</em> mặc định dùng <strong>server-side apply</strong>: API server là bên trộn thay đổi và ghi nhớ công cụ nào quản trường nào, nên có thể báo xung đột khi công cụ khác đã sửa cùng trường. Release có sẵn khi nâng hoặc quay lui thì mặc định giữ cách áp cũ.</li>
</ul>
<p>Bài chưa chạy trên Helm 4, nên câu chữ của lỗi và cảnh báo trên máy bạn có thể khác bản in ở đây.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a>: ứng dụng trên cụm thường được cài dưới dạng Helm chart, tức gói manifest có khuôn mẫu. Bài đó chỉ gọi tên. Bài này mở nó ra và tự làm.</p></div>

<h3>1. Helm giải quyết việc gì</h3>
<p>Qua sáu chương, LabFlow đã có Deployment, Service, ConfigMap, Ingress, Job. Muốn dựng thêm một môi trường, bạn phải sửa tên, số bản sao, tên miền ở nhiều chỗ. Muốn quay lui, bạn phải nhớ lần trước đã áp những tệp nào.</p>
<p><strong>Helm</strong> là trình quản lý gói (package manager) cho Kubernetes, giống <code>npm</code> cho Node. <strong>Liên tưởng:</strong> chart là bộ hồ sơ mở chi nhánh mẫu của chuỗi quán ăn. Trong hồ sơ có các biểu mẫu chừa chỗ trống (“số tổ bếp: ___”). Mỗi chi nhánh chỉ nộp một tờ thông số. Trụ sở còn giữ sổ ghi từng lần thay đổi, để trở lại lần trước.</p>
<div class="kv-grid">
<div class="kv"><span class="k">chart (gói cài)</span><span class="v">Thư mục hoặc tệp nén chứa khuôn manifest và giá trị mặc định.</span></div>
<div class="kv"><span class="k">template (khuôn)</span><span class="v">Tệp YAML có chỗ trống dạng <code>{{ ... }}</code>.</span></div>
<div class="kv"><span class="k">values (giá trị)</span><span class="v">Thông số điền vào chỗ trống.</span></div>
<div class="kv"><span class="k">release (bản cài)</span><span class="v">Một lần cài chart vào cụm, có tên riêng. Một chart cài được nhiều release.</span></div>
<div class="kv"><span class="k">revision (số lần sửa)</span><span class="v">Mỗi lần cài, nâng, quay lui là một dòng mới trong sổ của release.</span></div>
<div class="kv"><span class="k">repository / registry (kho chart)</span><span class="v">Nơi tải chart về: kho HTTP hoặc kho kiểu OCI (cùng loại kho chứa ảnh container).</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · đầu vào</span><span class="lz-t">chart + values</span><span class="lz-d">Khuôn manifest và tờ thông số của bạn.</span></div>
<div class="lz-step"><span class="lz-k">2 · dựng</span><span class="lz-t">render (điền khuôn)</span><span class="lz-d">Chạy ngay trên máy bạn hoặc trên CI, ra YAML thường.</span></div>
<div class="lz-step"><span class="lz-k">3 · gửi</span><span class="lz-t">API server</span><span class="lz-d">Helm gửi từng đối tượng bằng quyền trong kubeconfig của bạn.</span></div>
<div class="lz-step"><span class="lz-k">4 · ghi sổ</span><span class="lz-t">release + revision</span><span class="lz-d">Helm lưu một Secret ghi lại lần này.</span></div>
</div>
<p>Từ Helm 3, Helm không có thành phần nào chạy trong cụm. (Helm 2 từng có một thành phần tên Tiller, đã bị bỏ.) Cụm chỉ thấy đối tượng bình thường.</p>

<h3>2. Dùng chart có sẵn: đọc trước, cài sau</h3>
<p><strong>Tình huống:</strong> đồ án nhóm cần một Ingress controller, hoặc công ty bảo bạn cài một công cụ xem log. Có người đã viết chart rồi. Bạn tìm trên Artifact Hub (trang mục lục chart công khai) hoặc tài liệu chính thức của phần mềm. Cài chart lạ giống chạy script của người lạ bằng quyền của bạn, nên đi đủ năm bước:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn nguồn</div><div class="lz-nsub">Kho chính thức của dự án. Dự án còn được bảo trì không?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghim phiên bản</div><div class="lz-nsub">Luôn ghi <code>--version</code>. Không ghi thì Helm lấy bản mới nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đọc values</div><div class="lz-nsub"><code>helm show values</code>: có những núm vặn nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dựng và soi</div><div class="lz-nsub"><code>helm template --include-crds</code> với tệp values của bạn, đọc quyền và ảnh.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cài, lưu tệp values vào Git</div><div class="lz-nsub">Không gõ cấu hình bằng tay rồi quên.</div></div></div>
</div>
<p>Trên máy bạn (cần mạng), thử bước 1 đến 4 với chart Traefik đã cài ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>. Các lệnh này chỉ đọc, chưa đụng vào cụm:</p>
<pre><code class="language-bash">helm repo add traefik https://traefik.github.io/charts
helm repo update
helm search repo traefik/traefik --versions
helm show chart traefik/traefik --version 43.1.0
helm show values traefik/traefik --version 43.1.0 &gt; traefik-mac-dinh.yaml
helm template traefik traefik/traefik --version 43.1.0 -n traefik --include-crds -f chay/k8s-3-3-ingress/traefik-values.yaml &gt; traefik-dung.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> (các lệnh này thật ra cần mạng hơn là cần cụm; máy soạn không được gọi mạng) <code>search</code> liệt kê cột CHART VERSION và APP VERSION; <code>show chart</code> in tên, <code>version</code>, <code>appVersion</code>; hai tệp mới xuất hiện (lệnh cuối đọc tệp values <code>chay/k8s-3-3-ingress/traefik-values.yaml</code> của bài 3.3). <strong>Đạt khi:</strong> bạn mở <code>traefik-dung.yaml</code> và kể được nó tạo những <code>kind</code> nào. Nếu không thấy bản 43.1.0, chọn một bản trong danh sách <code>search</code>.</p></div>
<p><strong>Vì sao cần <code>--include-crds</code>:</strong> mặc định <code>helm template</code> <em>không</em> in các CRD (khai báo loại đối tượng mới) nằm trong thư mục <code>crds/</code> của chart, trong khi lúc cài thì Helm vẫn tạo chúng. Thiếu cờ này, bạn soi sót và kể thiếu các <code>kind</code> chart sẽ tạo, ở đây là <code>CustomResourceDefinition</code>. Tệp values truyền bằng <code>-f</code> là tệp của <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>: soi đúng cấu hình nào thì cài đúng cấu hình đó.</p>
<p><strong>Bước 5 — cài.</strong> Lệnh này <em>có</em> đổi cụm, nên kiểm <code>kubectl config current-context</code> trước. Tệp values nằm trong Git:</p>
<pre><code class="language-bash">helm upgrade --install traefik traefik/traefik --version 43.1.0 -n traefik --create-namespace -f chay/k8s-3-3-ingress/traefik-values.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm).</strong> <code>upgrade --install</code> nghĩa là: chưa có release thì cài, có rồi (ví dụ từ bài 3.3) thì nâng. Cụm dùng cho tệp values này và cách kiểm sau khi cài đã dạy ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>. <strong>Đạt khi:</strong> <code>helm list -n traefik</code> có release <code>traefik</code> ở trạng thái <code>deployed</code>.</p></div>
<p><strong>Chart từ kho OCI</strong> thì không cần <code>helm repo add</code>, trỏ thẳng địa chỉ: <code>helm install &lt;tên&gt; oci://&lt;kho&gt;/&lt;chart&gt; --version &lt;bản&gt;</code>.</p>
<p><strong>version</strong> là số của <em>gói chart</em>. <strong>appVersion</strong> là số của <em>phần mềm bên trong</em>. Hai số tăng độc lập.</p>
<p>Máy soạn không tải được chart ngoài, nên bài tự viết một chart <strong>giả định</strong> tên <code>log-viewer</code>, đóng vai chart của người lạ. Chương trình 05 đóng gói nó, xem values, dựng rồi tìm những thứ đáng sợ:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/05-soi-chart-la.mjs</code></pre>
<div class="out">$ helm show values tmp/k8s-7-1-dist/log-viewer-2.3.0.tgz
image: busybox:latest
rbac:
  create: true
hostLogs:
  enabled: true

== chart defaults: ServiceAccount, ClusterRoleBinding, DaemonSet
  ! ClusterRoleBinding -&gt; cluster-admin
  ! hostPath volume: /
  ! image not pinned: busybox:latest
  ! no resource limits: viewer

== with our overrides: ServiceAccount, DaemonSet
  ! no resource limits: viewer</div>
<p>Đọc bằng tiếng người:</p>
<ul>
<li><code>ClusterRoleBinding -&gt; cluster-admin</code>: Pod này được toàn quyền cả cụm (<strong>cluster-admin</strong> là vai quản trị tối cao, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</li>
<li><code>hostPath volume: /</code>: gắn toàn bộ đĩa của node vào container.</li>
<li><code>image not pinned</code>: tag <code>latest</code>, hôm nay và tuần sau có thể là hai ảnh khác nhau.</li>
<li>Đổi <code>latest</code> sang <code>busybox:1.36</code> mới chỉ đỡ trôi: tag vẫn có thể bị trỏ sang ảnh khác. Muốn <em>bất biến</em> thì ghim theo digest (mã băm nội dung ảnh), dạng <code>busybox@sha256:…</code>. Chương trình 05 chỉ loại tag <code>latest</code> và ảnh không có tag, nên nó cho <code>busybox:1.36</code> qua.</li>
</ul>
<p>Lần hai, chỉ bằng một tệp values của mình, hai mối nguy lớn biến mất. Nhưng chỉ vì tác giả <em>đã chừa núm vặn</em> <code>rbac.create</code> và <code>hostLogs.enabled</code>. Chart không chừa thì bạn không tắt được bằng values: đổi chart khác, hoặc xin tác giả. Tệp values đó:</p>
<p><strong><code>chay/k8s-7-1-helm/envs/viewer-an-toan.yaml</code></strong></p>
<pre><code class="language-yaml">image: busybox:1.36
rbac:
  create: false
hostLogs:
  enabled: false</code></pre>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Một chart độc (hoặc kho chart bị chiếm) không cần phá mật khẩu: bạn tự chạy nó bằng quyền quản trị. Phòng: chỉ lấy từ kho chính thức; ghim <code>--version</code>; đọc bản dựng, nhất là <code>ClusterRole</code>, <code>hostPath</code>, <code>privileged</code>, ảnh lấy từ đâu; dùng <code>helm pull --verify</code> khi chart có tệp chữ ký (provenance); với công ty, chép chart đã duyệt về kho nội bộ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “cài được tức là còn an toàn”.</strong> Ingress NGINX đã được thông báo ngừng bảo trì (blog kubernetes.io, 11/11/2025): sau 03/2026 không còn bản vá bảo mật, còn bản đã cài vẫn chạy. Chart cũ vẫn cài ra phần mềm không ai vá. Trước khi cài, xem dự án còn sống không; sau khi cài, có lịch xem lại phiên bản.</p></div>

<h3>3. Tự viết chart cho LabFlow</h3>
<p><code>helm create ten-chart</code> sinh một khung đầy đủ. Khung đó có nhiều tệp, người mới dễ ngợp. Bài này viết tay một chart nhỏ để bạn hiểu từng dòng. API vẫn là máy chủ tí hon bằng busybox, in ra môi trường và mức log.</p>
<pre><code class="language-text">chay/k8s-7-1-helm/
  chart/labflow-api/
    Chart.yaml
    values.yaml
    values.schema.json
    templates/  _helpers.tpl  configmap.yaml  deployment.yaml  service.yaml
                ingress.yaml  migrate-job.yaml  NOTES.txt
  envs/      dev.yaml  prod.yaml  viewer-an-toan.yaml
  bay/       tag-so.yaml  tag-chuoi.yaml
  umbrella/labflow/    Chart.yaml  values.yaml
  vendor/log-viewer/   Chart.yaml  values.yaml  templates/all.yaml
  vong-lap/            Chart.yaml  values.yaml  templates/configmap.yaml
  hz.mjs  01-…07-*.mjs  11-range-with.mjs</code></pre>
<p><strong>Chart.yaml</strong> là căn cước của gói. <code>apiVersion: v2</code> là định dạng chart có từ Helm 3.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow-api
description: Tiny LabFlow API for lesson 7.1
type: application
version: 0.1.0
appVersion: "1.36"</code></pre>
<p><strong>values.yaml</strong> là giá trị mặc định. Hãy coi nó là “bảng điều khiển” công khai của chart: cái gì người cài được đổi thì nằm ở đây.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/values.yaml</code></strong></p>
<pre><code class="language-yaml">replicaCount: 1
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
  enabled: false</code></pre>
<p><strong>_helpers.tpl</strong> chứa các đoạn dùng lại. Tệp bắt đầu bằng <code>_</code> không sinh ra đối tượng. <code>define</code> đặt tên cho một đoạn, <code>include</code> gọi nó ra.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/_helpers.tpl</code></strong></p>
<pre><code class="language-yaml">{{- define "labflow.fullname" -}}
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
{{- end -}}</code></pre>
<p><strong>Deployment</strong> là nơi đáng đọc kỹ nhất:</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      {{- include "labflow.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      labels:
        {{- include "labflow.selectorLabels" . | nindent 8 }}
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: {{ include "labflow.fullname" . }}
          readinessProbe:
            httpGet:
              path: /
              port: http
          resources:
            {{- toYaml .Values.resources | nindent 12 }}</code></pre>
<table><thead><tr><th>Viết trong khuôn</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>.</code> (dấu chấm)</td><td><strong>Ngữ cảnh hiện tại</strong>, tức “đang cầm dữ liệu gì trong tay”. Ở ngoài cùng, nó chứa <code>.Values</code>, <code>.Release</code>, <code>.Chart</code>, <code>.Template</code></td></tr>
<tr><td><code>include "labflow.labels" .</code></td><td>Gọi đoạn tên <code>labflow.labels</code>. Dấu <code>.</code> cuối là <strong>ngữ cảnh truyền vào đoạn</strong>: bên trong đoạn, <code>.</code> chính là thứ bạn đưa vào. Bỏ nó thì đoạn không có <code>.Release</code>, <code>.Chart</code> để đọc</td></tr>
<tr><td><code>define "…"</code> … <code>end</code></td><td>Mở và đóng một đoạn có tên</td></tr>
<tr><td><code>if .Values.ingress.enabled</code> … <code>end</code></td><td>Chỉ dựng phần ở giữa khi điều kiện đúng. <code>false</code>, số 0, chuỗi rỗng, danh sách rỗng, <code>null</code> đều tính là sai</td></tr>
<tr><td><code>printf "%s-%s" .Release.Name .Chart.Name</code></td><td>Ghép chuỗi theo mẫu, mỗi <code>%s</code> nhận một giá trị: <code>labflow</code> + <code>labflow-api</code> ra <code>labflow-labflow-api</code></td></tr>
<tr><td><code>trunc 63</code></td><td>Cắt còn tối đa 63 ký tự, vì nhiều tên và nhãn trong Kubernetes bị giới hạn 63</td></tr>
<tr><td><code>trimSuffix "-"</code></td><td>Nếu cắt xong còn dấu <code>-</code> ở cuối thì bỏ đi, vì tên không được kết thúc bằng <code>-</code></td></tr>
<tr><td><code>$.Template.BasePath</code></td><td><code>$</code> là ngữ cảnh gốc. <code>BasePath</code> là đường dẫn thư mục khuôn, ở đây là <code>labflow-api/templates</code></td></tr>
<tr><td><code>print a b</code></td><td>Nối các chuỗi lại: thư mục khuôn + <code>"/configmap.yaml"</code></td></tr>
<tr><td><code>sha256sum</code></td><td>Tính mã băm SHA-256 của chuỗi đưa vào; nội dung đổi một ký tự là mã khác (xem mục 8)</td></tr>
<tr><td><code>.Values.replicaCount</code></td><td>Lấy giá trị từ values</td></tr>
<tr><td><code>.Release.Name</code>, <code>.Chart.Name</code></td><td>Tên bản cài, tên chart</td></tr>
<tr><td><code>| default .Chart.AppVersion</code></td><td>Để trống thì dùng appVersion. Dấu <code>|</code> chuyển kết quả sang hàm sau</td></tr>
<tr><td><code>nindent 8</code></td><td>Xuống dòng rồi thụt 8 khoảng trắng</td></tr>
<tr><td><code>toYaml</code></td><td>Đổ cả một nhánh values thành YAML</td></tr>
<tr><td><code>{{-</code></td><td>Nuốt khoảng trắng và dòng trống phía trước</td></tr>
</tbody></table>
<p>Ba tệp còn lại ngắn: ConfigMap, Service, và Ingress chỉ xuất hiện khi bật.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/configmap.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
data:
  APP_ENV: {{ .Values.config.appEnv | quote }}
  LOG_LEVEL: {{ .Values.config.logLevel | quote }}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector:
    {{- include "labflow.selectorLabels" . | nindent 4 }}
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/ingress.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "labflow.fullname" . }}
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
spec:
  rules:
    - host: {{ required "ingress.host is required when ingress.enabled=true" .Values.ingress.host | quote }}
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ include "labflow.fullname" . }}
                port:
                  number: 80
{{- end }}</code></pre>
<p><code>quote</code> bọc giá trị trong dấu nháy, vì dữ liệu ConfigMap phải là chuỗi. <code>required</code> dừng ngay với lời nhắn của bạn nếu thiếu giá trị. <code>templates/NOTES.txt</code> là lời nhắn in ra sau khi cài:</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/NOTES.txt</code></strong></p>
<pre><code class="language-text">LabFlow API: release {{ .Release.Name }}, namespace {{ .Release.Namespace }}.
Test: kubectl port-forward -n {{ .Release.Namespace }} service/{{ include "labflow.fullname" . }} 19907:80</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa số phiên bản vào selector.</strong> Nhãn <code>helm.sh/chart: labflow-api-0.1.0</code> đổi theo mỗi bản chart. Selector của Deployment không đổi được sau khi tạo, nên nếu nhãn này nằm trong selector, lần nâng chart sau sẽ bị từ chối. Vì vậy chart tách hai đoạn: <code>selectorLabels</code> (chỉ tên và release, không bao giờ đổi) và <code>labels</code> (đầy đủ, chỉ để đọc và lọc).</p></div>

<h4>range và with: dấu chấm đổi nghĩa</h4>
<p>Chart thật (kể cả khung do <code>helm create</code> sinh ra) dùng hai cấu trúc này liên tục. <code>range</code> lặp qua từng phần tử của danh sách. <code>with</code> “bước vào” một nhánh values, và bỏ qua cả khối nếu nhánh đó rỗng. Điểm dễ ngã: <strong>bên trong hai khối này, <code>.</code> không còn là gốc</strong> mà là phần tử đang lặp, hoặc nhánh vừa bước vào. Muốn lấy lại gốc, viết <code>$</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ngoài mọi khối</span><span class="lz-v"><code>.</code> là gốc: <code>.Values</code>, <code>.Release.Name</code> đều đọc được</span></div>
<div class="lz-layer"><span class="lz-k">trong range .Values.env</span><span class="lz-v"><code>.</code> là một phần tử: <code>.name</code>, <code>.value</code>; gốc là <code>$</code></span></div>
<div class="lz-layer"><span class="lz-k">trong with .Values.ingress</span><span class="lz-v"><code>.</code> là nhánh ingress: <code>.className</code>; tên release phải viết <code>$.Release.Name</code></span></div>
</div>
<p>Một chart thử nhỏ, tách riêng khỏi chart LabFlow:</p>
<p><strong><code>chay/k8s-7-1-helm/vong-lap/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: vong-lap
version: 0.1.0</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vong-lap/values.yaml</code></strong></p>
<pre><code class="language-yaml">env:
  - name: APP_ENV
    value: dev
  - name: LOG_LEVEL
    value: debug
hosts:
  - labflow.test
  - api.labflow.test
ingress:
  className: traefik</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vong-lap/templates/configmap.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}-demo
data:
  {{- range .Values.env }}
  {{ .name }}: {{ .value | quote }}
  {{- end }}
  {{- range $i, $host := .Values.hosts }}
  host-{{ $i }}: "{{ $host }} ({{ $.Release.Name }})"
  {{- end }}
  {{- with .Values.ingress }}
  className: {{ .className | quote }}
  release: {{ $.Release.Name | quote }}
  {{- end }}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-1-helm/11-range-with.mjs</code></pre>
<div class="out">== defaults
---
# Source: vong-lap/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-demo
data:
  APP_ENV: "dev"
  LOG_LEVEL: "debug"
  host-0: "labflow.test (labflow)"
  host-1: "api.labflow.test (labflow)"
  className: "traefik"
  release: "labflow"

== --set ingress=null: the "with" block is skipped
---
# Source: vong-lap/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-demo
data:
  APP_ENV: "dev"
  LOG_LEVEL: "debug"
  host-0: "labflow.test (labflow)"
  host-1: "api.labflow.test (labflow)"

== inside "with", .Release.Name instead of $.Release.Name
Error: template: vong-lap/templates/configmap.yaml:14:22: executing "vong-lap/templates/configmap.yaml" at &lt;.Release.Name&gt;: nil pointer evaluating interface {}.Name
Use --debug flag to render out invalid YAML</div>
<ul>
<li><code>range .Values.env</code> sinh một dòng cho mỗi phần tử; <code>range $i, $host := …</code> đặt tên cho số thứ tự và phần tử.</li>
<li>Đặt <code>ingress=null</code> thì cả khối <code>with</code> biến mất, không lỗi.</li>
<li>Quên <code>$</code>: Helm tìm <code>Release</code> <em>bên trong</em> nhánh ingress, không có, nên báo <code>nil pointer</code>. Gặp lỗi này, hãy hỏi trước: “<code>.</code> ở dòng đó đang là gì?”.</li>
</ul>

<h3>4. Kiểm rồi dựng, chưa cần cụm</h3>
<pre><code class="language-bash">helm lint chay/k8s-7-1-helm/chart/labflow-api
helm template labflow chay/k8s-7-1-helm/chart/labflow-api -n labflow-dev</code></pre>
<p>Chương trình 01 chạy đúng hai lệnh đó. Kết quả (lược phần giữa):</p>
<div class="out">==&gt; Linting chay/k8s-7-1-helm/chart/labflow-api
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed
--- helm template labflow ---
…
---
# Source: labflow-api/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-labflow-api
  labels:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow
    app.kubernetes.io/managed-by: Helm
    helm.sh/chart: labflow-api-0.1.0
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: labflow-api
      app.kubernetes.io/instance: labflow
  template:
    metadata:
      labels:
        app.kubernetes.io/name: labflow-api
        app.kubernetes.io/instance: labflow
      annotations:
        checksum/config: 4cd8ac34ed2586641b037d75f6f66eee04e4db503f8a1a7756fc1b6abc7f5bc2
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: "busybox:1.36"
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: labflow-labflow-api
          readinessProbe:
            httpGet:
              path: /
              port: http
          resources:
            requests:
              cpu: 10m</div>
<p>Ba điều nên nhìn: tên là <code>labflow-labflow-api</code> (tên release ghép tên chart); ảnh là <code>busybox:1.36</code> lấy từ <code>appVersion</code> vì <code>tag</code> để trống; mọi chỗ trống đã được điền. <code>helm lint</code> chỉ bắt lỗi chart, còn <code>helm template</code> <em>không</em> hỏi cụm: nó không biết cụm của bạn có nhận các đối tượng này không.</p>

<h4>Hỏi cụm trước khi áp, xem lại sau khi áp</h4>
<p>Khi đã có cụm, thêm hai lệnh. <code>--dry-run=server</code> chạy thử một lần nâng có kết nối tới cụm và in manifest, nhưng không ghi gì. <code>helm get manifest</code> in manifest của <em>revision đang cài</em>, tức thứ Helm đã gửi lên, chứ không phải thứ trong thư mục chart lúc này.</p>
<pre><code class="language-bash">helm upgrade labflow chay/k8s-7-1-helm/chart/labflow-api -n labflow-dev -f chay/k8s-7-1-helm/envs/dev.yaml --dry-run=server
helm get manifest labflow -n labflow-dev</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">trên máy</span><span class="lz-t">helm template</span><span class="lz-d">Dựng từ tệp, không hỏi cụm.</span></div>
<div class="lz-step"><span class="lz-k">trước khi áp</span><span class="lz-t">--dry-run=server</span><span class="lz-d">Dựng có hỏi cụm, chưa đổi gì.</span></div>
<div class="lz-step"><span class="lz-k">sau khi áp</span><span class="lz-t">helm get manifest</span><span class="lz-d">Đọc lại bản của revision đang cài.</span></div>
</div>
<p>Hai lệnh này chưa chạy trong bài (cần cụm có release <code>labflow</code>, xem mục 11). Ba giới hạn: dry-run sạch <em>không</em> bảo đảm deploy thành công (không Pod nào chạy, không ảnh nào được kéo, hook không chạy); <code>get manifest</code> không gồm hook (dùng <code>helm get hooks</code>) và không phản ánh việc ai đó <code>kubectl edit</code> sau này (dùng <code>kubectl get … -o yaml</code>); chart có Secret thì cả hai in nội dung Secret ra màn hình, đừng để vào log CI.</p>

<h3>5. values: lớp nào thắng</h3>
<p>Mỗi môi trường một tệp nhỏ, chỉ ghi phần khác:</p>
<p><strong><code>chay/k8s-7-1-helm/envs/dev.yaml</code></strong></p>
<pre><code class="language-yaml">config:
  appEnv: dev
  logLevel: debug</code></pre>
<p><strong><code>chay/k8s-7-1-helm/envs/prod.yaml</code></strong></p>
<pre><code class="language-yaml">replicaCount: 3
config:
  appEnv: prod
  logLevel: warn
resources:
  requests:
    cpu: 100m
    memory: 64Mi
  limits:
    memory: 128Mi
ingress:
  enabled: true
  host: labflow.test
migration:
  enabled: true</code></pre>
<p>Helm chồng các lớp từ dưới lên. Lớp trên đè lớp dưới:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">thắng cùng</span><span class="lz-v"><code>--set</code>, <code>--set-string</code> trên dòng lệnh</span></div>
<div class="lz-layer"><span class="lz-k">giữa</span><span class="lz-v">các tệp <code>-f</code>, tệp đứng bên phải đè tệp bên trái</span></div>
<div class="lz-layer"><span class="lz-k">đáy</span><span class="lz-v"><code>values.yaml</code> nằm trong chart</span></div>
</div>
<p>Chương trình 02 dựng chart sáu lần với sáu cách chồng rồi đọc kết quả:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/02-values.mjs</code></pre>
<div class="out">layers              replicas  APP_ENV  LOG_LEVEL  limit.memory  kinds
defaults            1         base     info       -             3
-f dev              1         dev      debug      -             3
-f prod             3         prod     warn       128Mi         5
-f prod -f dev      3         dev      debug      128Mi         5
-f dev -f prod      3         prod     warn       128Mi         5
--set x2, -f prod   2         prod     warn       128Mi         5</div>
<ul>
<li><code>-f prod -f dev</code> và <code>-f dev -f prod</code> ra hai kết quả khác nhau: <strong>thứ tự có ý nghĩa</strong>.</li>
<li>Dù dev đứng sau, <code>replicas</code> vẫn là 3 và trần bộ nhớ vẫn 128Mi: dev không nói gì về hai khoá đó nên giá trị của prod còn nguyên. Các nhánh dạng khoá–giá trị được <em>trộn</em>, không bị thay cả cục. Danh sách thì bị thay cả danh sách.</li>
<li>Dòng cuối: <code>--set</code> đứng trước <code>-f</code> trong lệnh vẫn thắng.</li>
</ul>
<p>Muốn <em>xoá</em> một khoá mặc định thì đặt nó bằng <code>null</code> trong lớp trên.</p>

<h3>6. Bốn cách values sai mà bạn sẽ gặp</h3>
<p><strong>values.schema.json</strong> (lược đồ) là bản mô tả khoá nào được phép, kiểu gì. Helm kiểm nó khi <code>lint</code>, <code>template</code>, <code>install</code>, <code>upgrade</code>.</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/values.schema.json</code></strong></p>
<pre><code class="language-json">{
  "$schema": "https://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "global": { "type": "object" },
    "enabled": { "type": "boolean" },
    "replicaCount": { "type": "integer", "minimum": 1 },
    "image": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "repository": { "type": "string", "minLength": 1 },
        "tag": { "type": "string" }
      }
    },
    "config": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "appEnv": { "type": "string" },
        "logLevel": { "enum": ["debug", "info", "warn", "error"] }
      }
    },
    "resources": { "type": "object" },
    "ingress": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "enabled": { "type": "boolean" },
        "host": { "type": "string" }
      }
    },
    "migration": {
      "type": "object",
      "additionalProperties": false,
      "properties": { "enabled": { "type": "boolean" } }
    }
  }
}</code></pre>
<p>Chương trình 04 so chart có lược đồ với một bản chép đã bỏ lược đồ:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/04-bay.mjs</code></pre>
<p><strong><code>chay/k8s-7-1-helm/bay/tag-so.yaml</code></strong></p>
<pre><code class="language-yaml">image:
  tag: 1.10</code></pre>
<div class="out">== 1. typo in a key: replicaCout
no schema :
  rendered: replicas=1 image=busybox:1.36
schema    :
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '': additional properties 'replicaCout' not allowed
== 2. image tag 1.10 written without quotes in a values file
no schema :
  rendered: replicas=1 image=busybox:1.1
schema    :
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '/image/tag': got number, want string
quoted    :
  rendered: replicas=1 image=busybox:1.10
--set 1.10:
  rendered: replicas=1 image=busybox:1.10
--set 2   :
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '/image/tag': got number, want string
== 3. a required value is empty
ingress on, host empty:
  Error: execution error at (labflow-api/templates/ingress.yaml:10:15): ingress.host is required when ingress.enabled=true
  Use --debug flag to render out invalid YAML
== 4. wrong indentation inside a template (nindent 12 -&gt; 8)
template  :
  Error: YAML parse error on labflow-api/templates/deployment.yaml: error converting YAML to JSON: yaml: line 41: did not find expected '-' indicator
  Use --debug flag to render out invalid YAML
helm lint exit ok: false</div>
<ul>
<li><strong>Gõ sai khoá:</strong> không có lược đồ thì <code>replicaCout</code> bị lờ đi trong im lặng, bạn tưởng đã tăng lên 3 mà vẫn là 1.</li>
<li><strong>Tag 1.10 không nháy:</strong> YAML đọc thành số 1,1 và ảnh thành <code>busybox:1.1</code>, một ảnh khác hẳn. Luôn viết <code>tag: "1.10"</code>. Với <code>--set</code> trên Helm 3.19.0, <code>1.10</code> còn giữ là chuỗi nhưng <code>2</code> thành số; muốn chắc là chuỗi thì dùng <code>--set-string</code>.</li>
<li><strong>Thiếu giá trị bắt buộc:</strong> <code>required</code> nói rõ thiếu gì.</li>
<li><strong>Thụt lề sai trong khuôn:</strong> lỗi báo theo dòng của <em>bản đã dựng</em>, không phải dòng trong khuôn. Thêm <code>--debug</code> để xem bản dựng hỏng.</li>
</ul>
<div class="callout ok"><p><strong>Mẹo gỡ khuôn:</strong> <code>helm template ... --show-only templates/deployment.yaml</code> chỉ dựng một tệp, đỡ phải cuộn.</p></div>

<h3>7. Release, revision và quay lui</h3>
<p>Ba lệnh chính: <code>helm install</code> (tạo release), <code>helm upgrade</code> (đổi), <code>helm rollback</code> (trở về một revision cũ). <code>helm upgrade --install</code> làm cả hai việc đầu, hợp cho CI.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">revision 1 — install</div><div class="lz-nsub">Chart 0.1.0 với tệp prod.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">revision 2 — upgrade</div><div class="lz-nsub">Bản mới, phát hiện cấu hình sai.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">revision 3 — rollback về 1</div><div class="lz-nsub">Không xoá lịch sử. Quay lui là thêm một dòng mới có nội dung của dòng cũ.</div></div></div>
</div>
<p>Chỗ dễ ngã nhất: khi nâng cấp, Helm lấy values <em>từ đâu</em>? Nó không tự nhớ tệp <code>-f</code> lần trước nếu lần này bạn đưa giá trị mới. Chương trình 06 mô phỏng bốn cách. Nó giả định chart 0.2.0 thêm trần bộ nhớ 96Mi vào mặc định, và dùng tệp prod đã bỏ khối <code>resources</code>:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/06-mo-phong-release.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/helm/helm_upgrade/
skips: cluster, hooks, manifests, deleting keys with null.

rev 1: replicas=3 logLevel=warn  limit=-

now upgrade to chart 0.2.0 and set only logLevel=error, four ways:
  (no flag)                   replicas=1 logLevel=error limit=96Mi
  --reset-values              replicas=1 logLevel=error limit=96Mi
  --reuse-values              replicas=3 logLevel=error limit=-
  --reset-then-reuse-values   replicas=3 logLevel=error limit=96Mi

upgrade to chart 0.2.0 with NO values and no flag:
  (no flag, nothing given)    replicas=3 logLevel=warn  limit=96Mi

release history:
  rev 1  replicas=3 logLevel=warn  limit=-  | install chart 0.1.0 -f prod
  rev 2  replicas=1 logLevel=error limit=96Mi  | upgrade --set config.logLevel=error
  rev 3  replicas=3 logLevel=warn  limit=-  | rollback to 1</div>
<table><thead><tr><th>Cách gọi</th><th>Mặc định của chart</th><th>Values bạn đặt lần trước</th></tr></thead><tbody>
<tr><td>Có đưa <code>--set</code>/<code>-f</code>, không cờ</td><td>Bản mới</td><td><strong>Mất</strong></td></tr>
<tr><td><code>--reset-values</code></td><td>Bản mới</td><td>Mất</td></tr>
<tr><td><code>--reuse-values</code></td><td><strong>Bản cũ</strong></td><td>Giữ</td></tr>
<tr><td><code>--reset-then-reuse-values</code></td><td>Bản mới</td><td>Giữ</td></tr>
<tr><td>Không đưa gì, không cờ</td><td>Bản mới</td><td>Giữ</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “chỉ đổi một giá trị” mà production tụt từ 3 bản sao về 1.</strong> <code>helm upgrade labflow ... --set config.logLevel=error</code> bỏ hết tệp prod của lần trước. Cách tránh bền nhất: <em>lần nào cũng</em> truyền đủ tệp values nằm trong Git (<code>-f envs/prod.yaml</code>), không dựa vào trí nhớ của cụm. <code>--reuse-values</code> cũng có bẫy riêng: giá trị mặc định mới của chart không được nhận.</p></div>
<p><strong>Quay lui của Helm không phải cỗ máy thời gian.</strong> Nó áp lại manifest cũ. Nó <em>không</em> đảo migration trong cơ sở dữ liệu, không trả lại dữ liệu trong PVC (phiếu thuê tủ đồ, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>). So với <code>kubectl rollout undo</code> ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>: lệnh đó chỉ quay một Deployment, còn <code>helm rollback</code> quay cả bộ đối tượng của release.</p>

<h3>8. Cấu hình đổi thì Pod phải thay: checksum</h3>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Bài 4.4</a> dùng hash trong tên ConfigMap. Chart này dùng cách khác, hay gặp trong tài liệu Helm: ghi mã băm (checksum) của tệp ConfigMap đã dựng vào annotation (ghi chú gắn vào đối tượng) của Pod template. Nội dung đổi thì ghi chú đổi, Deployment rollout.</p>
<p>Dòng trong Deployment là <code>include (print $.Template.BasePath "/configmap.yaml") . | sha256sum</code>. Đọc <strong>từ trong ra ngoài</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · trong ngoặc</span><span class="lz-t">print $.Template.BasePath "/configmap.yaml"</span><span class="lz-d">Ghép ra tên tệp khuôn: labflow-api/templates/configmap.yaml.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">include (tên đó) .</span><span class="lz-d">Dựng cả tệp ấy thành chuỗi, với ngữ cảnh hiện tại là dấu chấm.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">| sha256sum</span><span class="lz-d">Băm chuỗi vừa dựng thành 64 ký tự hex.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">checksum/config: …</span><span class="lz-d">Ghi mã vào annotation của Pod template.</span></div>
</div>
<p>Chạy thử:</p>
<pre><code class="language-bash">node chay/k8s-7-1-helm/03-checksum.mjs</code></pre>
<div class="out">(defaults)               checksum/config = 4cd8ac34ed258664…
config.logLevel=debug    checksum/config = 240145e9ea334268…
replicaCount=3           checksum/config = 4cd8ac34ed258664…
(defaults)               checksum/config = 4cd8ac34ed258664…</div>
<p>Đổi mức log thì mã đổi. Đổi số bản sao thì không. Vì mã tính trên cả tệp ConfigMap (gồm nhãn <code>helm.sh/chart</code>), tăng số bản chart cũng làm Pod được thay.</p>

<h3>9. Hook: việc phải chạy trước khi đổi app</h3>
<p><strong>Hook</strong> (móc) là đối tượng Helm chạy ở một thời điểm riêng, ví dụ migration (đổi cấu trúc bảng) <em>trước</em> khi thay Pod. <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">Bài 2.4</a> đã dạy Job; ở đây chỉ thêm ba annotation:</p>
<p><strong><code>chay/k8s-7-1-helm/chart/labflow-api/templates/migrate-job.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.migration.enabled }}
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ include "labflow.fullname" . }}-migrate
  labels:
    {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-weight": "0"
    "helm.sh/hook-delete-policy": before-hook-creation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          command: ["sh", "-c", "echo migrate-ok"]
{{- end }}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">pre-upgrade</span><span class="lz-d">Helm tạo Job migration rồi chờ nó xong.</span></div>
<div class="lz-step"><span class="lz-k">2a · Job hỏng</span><span class="lz-t">dừng</span><span class="lz-d">Upgrade thất bại, Deployment chưa bị đổi.</span></div>
<div class="lz-step"><span class="lz-k">2b · Job xong</span><span class="lz-t">áp manifest</span><span class="lz-d">Deployment mới bắt đầu rollout.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">dọn</span><span class="lz-d"><code>before-hook-creation</code>: Job cũ được giữ tới lần chạy sau mới xoá, để bạn đọc log.</span></div>
</div>
<ul>
<li><code>pre-install</code> chạy <em>trước</em> khi ConfigMap và Secret của chính chart được tạo. Vì thế Job trên không đọc ConfigMap đó. Cần cấu hình thì tạo sẵn ngoài chart.</li>
<li>Đối tượng hook không được tính là phần của release: <code>helm uninstall</code> không dọn Job này hộ bạn.</li>
<li>Migration vẫn phải <strong>idempotent</strong> (chạy lại không hỏng) và tương thích với bản app cũ đang còn phục vụ.</li>
</ul>

<h3>10. Chart gọi chart: dependency</h3>
<p>Một chart có thể kéo chart khác làm <strong>subchart</strong> (chart con), ví dụ app kèm Redis. Chart cha khai trong <code>Chart.yaml</code>; values cho chart con nằm dưới khoá mang tên nó.</p>
<p><strong><code>chay/k8s-7-1-helm/umbrella/labflow/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow
version: 0.1.0
dependencies:
  - name: labflow-api
    version: 0.1.0
    repository: file://../../chart/labflow-api
    condition: labflow-api.enabled</code></pre>
<p><strong><code>chay/k8s-7-1-helm/umbrella/labflow/values.yaml</code></strong></p>
<pre><code class="language-yaml">labflow-api:
  enabled: true
  replicaCount: 2</code></pre>
<pre><code class="language-bash">node chay/k8s-7-1-helm/07-chart-con.mjs</code></pre>
<div class="out">dependency build ok: true
files in charts/   : labflow-api-0.1.0.tgz
Chart.lock exists  : true
(defaults)                 objects=3 replicas=2 name=demo-labflow-api
labflow-api.enabled=false  objects=0 
replicaCount=5             objects=3 replicas=2 name=demo-labflow-api

subchart schema without "enabled":
  Error: values don't meet the specifications of the schema(s) in the following chart(s):
  labflow-api:
  - at '': additional properties 'enabled' not allowed</div>
<ul>
<li><code>helm dependency build</code> gói chart con vào <code>charts/</code> và ghi <code>Chart.lock</code> (khoá phiên bản, giống <code>package-lock.json</code>).</li>
<li><code>--set replicaCount=5</code> ở chart cha không có tác dụng: phải là <code>labflow-api.replicaCount</code>.</li>
<li>Phần cuối là lỗi thật gặp khi soạn bài: <code>condition</code> đặt khoá <code>enabled</code> vào values của chart con, còn lược đồ chặt (<code>additionalProperties: false</code>) chưa khai khoá đó. Vì vậy lược đồ ở mục 6 có dòng <code>enabled</code>.</li>
</ul>
<p><strong>CRD</strong> (khai báo loại đối tượng mới) đặt trong thư mục <code>crds/</code> được Helm cài nếu chưa có, nhưng <em>không</em> được nâng cấp hay xoá hộ. Khi nâng một chart có CRD, đọc ghi chú nâng cấp của nó.</p>

<h3>11. Chạy trên cụm kind của bạn</h3>
<p>Đứng ở thư mục dự án:</p>
<pre><code class="language-bash">C=chay/k8s-7-1-helm/chart/labflow-api
helm install labflow $C -n labflow-dev --create-namespace -f chay/k8s-7-1-helm/envs/dev.yaml --wait
helm list -n labflow-dev
helm get values labflow -n labflow-dev
kubectl get deploy,pod,svc,configmap -n labflow-dev

<span class="tok-comment"># cửa sổ 1</span>
kubectl port-forward -n labflow-dev service/labflow-labflow-api 19907:80
<span class="tok-comment"># cửa sổ 2</span>
curl http://127.0.0.1:19907/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>helm list</code> có release <code>labflow</code>, STATUS <code>deployed</code>, REVISION 1; <code>get values</code> chỉ in phần bạn đưa vào (không in mặc định, muốn đủ thì thêm <code>--all</code>); Deployment READY 1/1, Pod Running. <strong>Đạt khi:</strong> <code>curl</code> trả <code>env=dev log=debug</code>.</p></div>
<p>Giờ cố ý giẫm bẫy ở mục 7, rồi quay lui:</p>
<pre><code class="language-bash"><span class="tok-comment"># xem trước: chưa đổi gì</span>
helm upgrade labflow $C -n labflow-dev --set config.logLevel=warn --dry-run=server
<span class="tok-comment"># áp thật</span>
helm upgrade labflow $C -n labflow-dev --set config.logLevel=warn --wait
helm get manifest labflow -n labflow-dev
helm get values labflow -n labflow-dev
<span class="tok-comment"># chạy lại port-forward rồi curl (Pod đã được thay)</span>
helm history labflow -n labflow-dev
helm rollback labflow 1 -n labflow-dev --wait
helm history labflow -n labflow-dev
kubectl get secret -n labflow-dev -l owner=helm</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau upgrade, <code>get values</code> chỉ còn <code>logLevel</code>, và <code>curl</code> trả <code>env=base log=warn</code> (đã mất tệp dev); bản dry-run và <code>get manifest</code> đều cho thấy <code>APP_ENV: "base"</code>, tức bạn đã có thể bắt lỗi trước khi áp. Sau rollback, <code>curl</code> lại trả <code>env=dev log=debug</code>; <code>history</code> có ba revision, dòng cuối mô tả quay về 1. Lệnh cuối thấy mỗi revision một Secret loại <code>helm.sh/release.v1</code>. <strong>Đạt khi:</strong> đủ hai lần đổi của <code>curl</code>.</p></div>
<p>Thử prod: có hook, và có cờ “hỏng thì tự gỡ/quay lui” (<code>--rollback-on-failure</code> ở Helm 4, <code>--atomic</code> ở Helm 3). Rồi dọn:</p>
<pre><code class="language-bash"><span class="tok-comment"># Helm 4</span>
helm upgrade --install labflow $C -n labflow-prod --create-namespace -f chay/k8s-7-1-helm/envs/prod.yaml --rollback-on-failure --timeout 3m
<span class="tok-comment"># Helm 3: thay --rollback-on-failure bằng --atomic</span>
kubectl get job,deploy,ingress -n labflow-prod

helm uninstall labflow -n labflow-dev
helm uninstall labflow -n labflow-prod
kubectl get job -n labflow-prod
kubectl delete namespace labflow-dev labflow-prod</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Job <code>labflow-labflow-api-migrate</code> ở trạng thái hoàn thành, Deployment READY 3/3, có một Ingress (chỉ phục vụ nếu cụm có controller nhận nó). Sau <code>uninstall</code>, Job hook <em>vẫn còn</em>. <strong>Đạt khi:</strong> bạn thấy đúng điều đó. Lệnh xoá namespace chỉ dùng trên cụm thử; kiểm <code>kubectl config current-context</code> trước.</p></div>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">máy bạn / CI</span><span class="lz-v"><code>helm</code>: đọc chart, trộn values, kiểm lược đồ, dựng YAML</span></div>
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">xác thực, kiểm quyền, nhận từng đối tượng</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">lưu đối tượng, và Secret ghi sổ release</span></div>
<div class="lz-layer"><span class="lz-k">controller + scheduler</span><span class="lz-v">Deployment tạo ReplicaSet, Pod; chọn node; chạy Job hook</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">kéo ảnh, chạy container, chạy readiness probe</span></div>
</div>
<p>Helm không đứng canh. Ai đó <code>kubectl edit</code> tay thì Helm không tự sửa lại. Việc canh lệch liên tục là của GitOps, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>.</p>

<h3>13. Nếu… thì sao, và cuongthai.com có cần không</h3>
<ul>
<li><strong>Nếu</strong> ảnh mới chạy là chết? Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile làm API của cuongthai.com chết 502 khoảng bảy phút. Với <code>--rollback-on-failure</code> (Helm 3: <code>--atomic</code>) và readiness probe, một bản nâng mà Pod mới không bao giờ Ready sẽ bị quay lui khi hết <code>--timeout</code>. Rollout dần mới là thứ giữ Pod cũ phục vụ. Helm không biết ảnh đúng hay sai.</li>
<li><strong>Nếu</strong> hai người cùng nâng một release? Cuongthai.com từng bị hai quy trình deploy đua nhau (03/07/2026). Helm đánh dấu release đang dở (<code>pending-upgrade</code>) và thường từ chối thao tác chen vào, nhưng đừng coi đó là khoá chắc chắn: vẫn cần <em>một</em> đường deploy duy nhất. Nếu tiến trình bị giết giữa chừng, release có thể kẹt ở trạng thái dở; xem <code>helm history</code> rồi <code>helm rollback</code>.</li>
<li><strong>Nếu</strong> bạn truyền mật khẩu bằng <code>--set</code>? Nó nằm trong lịch sử shell, trong log CI nếu in lệnh, và trong Secret ghi sổ release (nén và mã base64, <em>không</em> mã hoá). Ai đọc được Secret trong namespace là đọc được. Để bí mật ở Sealed/External Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>), chart chỉ nhận <em>tên</em> Secret.</li>
</ul>
<table><thead><tr><th>Tình huống</th><th>Nên dùng</th></tr></thead><tbody>
<tr><td>Cài phần mềm của người khác</td><td>Helm chart chính thức, ghim phiên bản</td></tr>
<tr><td>App của đội, vài môi trường khác nhau ít</td><td>Kustomize là đủ (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>)</td></tr>
<tr><td>Đóng gói để nhiều đội cài với nhiều tuỳ chọn</td><td>Tự viết chart</td></tr>
</tbody></table>
<div class="note-ct"><p><strong>cuongthai.com:</strong> một VPS chạy Docker Compose; build ảnh ở máy nhà, VPS kéo về và tráo, có smoke-test. Helm không chạy trên Compose, nên không có gì để thêm. Việc tương đương “ghi sổ và quay lui” là gắn tag ảnh theo mã commit và giữ tệp Compose trong Git. Helm đáng dùng khi đã có cụm Kubernetes: để cài phần mềm của người khác, hoặc khi cùng một app phải dựng lặp lại nhiều lần. Smoke-test vẫn cần: <code>--wait</code> chỉ biết Pod đã Ready, không biết route nào đang trả 404.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chart và tệp values mỗi môi trường nằm trong Git, sửa qua pull request có người duyệt.</li>
<li>CI chạy <code>helm lint</code> và <code>helm template</code> cho <em>mọi</em> tệp values, kèm chốt kiểm bản dựng.</li>
<li>Chart đóng gói có số <code>version</code> tăng mỗi lần đổi; không đẩy đè một số đã phát hành.</li>
<li>Production deploy bằng CI hoặc GitOps, không gõ <code>helm upgrade</code> từ laptop; lập trình viên thường chỉ được đọc.</li>
<li>Chart bên thứ ba được ghim, soi, và có lịch nâng; runbook ghi rõ quay lui thế nào và dữ liệu nào <em>không</em> quay lui được.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: “Chart, release, revision khác gì nhau?”</strong><br>Mẫu: chart là gói khuôn; release là một lần cài có tên; revision là mỗi lần release thay đổi. <em>Đào sâu:</em> “Vì sao một chart cài được hai lần?” Vì tên đối tượng và nhãn ghép tên release. <em>Lỗi hay gặp:</em> coi chart là ảnh Docker.</p>
<p><strong>1–2 năm: “values được ưu tiên thế nào?”</strong><br>Mẫu: mặc định của chart, rồi các tệp <code>-f</code> trái sang phải, rồi <code>--set</code>. <em>Đào sâu:</em> “Vì sao nâng cấp chỉ với một <code>--set</code> làm mất cấu hình prod?” Vì có values mới và không có cờ thì Helm tính lại từ mặc định. <em>Lỗi hay gặp:</em> khẳng định Helm luôn nhớ values cũ.</p>
<p><strong>1–2 năm: “Deploy bằng Helm hỏng, bạn làm gì?”</strong><br>Mẫu: <code>helm status</code>, <code>helm history</code>, <code>helm get manifest</code> (đã gửi gì lên), rồi <code>kubectl describe</code>, sự kiện, log của Pod và Job hook; cần cứu gấp thì <code>helm rollback</code>, sau đó sửa Git và xem trước bản sửa bằng <code>helm upgrade … --dry-run=server</code>. <em>Đào sâu:</em> “Rollback có cứu được dữ liệu?” Không. <em>Lỗi hay gặp:</em> gỡ cài (<code>uninstall</code>) để “làm sạch” trên production.</p>
<p><strong>3+ năm: “Helm hay Kustomize cho một công ty nhiều đội?”</strong><br>Mẫu: tuỳ ai là người cài và mức khác nhau; Helm cho gói dùng lại có tham số, Kustomize cho vá YAML của chính đội; có thể dùng cả hai. <em>Đào sâu:</em> “Rủi ro của một chart nội bộ quá nhiều tuỳ chọn?” Không ai đoán được bản dựng; thử tổ hợp không xuể. <em>Lỗi hay gặp:</em> chọn theo sở thích, không nói tiêu chí.</p>

<h3>Mã đầy đủ của các tệp còn lại</h3>
<p>Mọi khối tệp trong bài, ở đây và ở các mục trên, đều ghi <strong>đường dẫn đầy đủ</strong> (tính từ thư mục dự án) ngay phía trên. Lưu đúng đường dẫn đó thì các chương trình và bài thực hành chạy được. Dưới đây là những tệp chưa in ở trên.</p>
<p><strong><code>chay/k8s-7-1-helm/vendor/log-viewer/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: log-viewer
description: Made-up third-party chart for the audit exercise
version: 2.3.0
appVersion: "1.0"</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vendor/log-viewer/values.yaml</code></strong></p>
<pre><code class="language-yaml">image: busybox:latest
rbac:
  create: true
hostLogs:
  enabled: true</code></pre>
<p><strong><code>chay/k8s-7-1-helm/vendor/log-viewer/templates/all.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: {{ .Release.Name }}-viewer
{{- if .Values.rbac.create }}
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: {{ .Release.Name }}-viewer
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
  - kind: ServiceAccount
    name: {{ .Release.Name }}-viewer
    namespace: {{ .Release.Namespace }}
{{- end }}
---
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: {{ .Release.Name }}-viewer
spec:
  selector:
    matchLabels:
      app: {{ .Release.Name }}-viewer
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}-viewer
    spec:
      serviceAccountName: {{ .Release.Name }}-viewer
      containers:
        - name: viewer
          image: {{ .Values.image }}
          command: ["sleep", "3600"]
          {{- if .Values.hostLogs.enabled }}
          volumeMounts:
            - name: host
              mountPath: /host
          {{- end }}
      {{- if .Values.hostLogs.enabled }}
      volumes:
        - name: host
          hostPath:
            path: /
      {{- end }}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/bay/tag-chuoi.yaml</code></strong></p>
<pre><code class="language-yaml">image:
  tag: "1.10"</code></pre>
<p><strong><code>chay/k8s-7-1-helm/hz.mjs</code></strong></p>
<pre><code class="language-javascript">// Phần dùng chung: gọi helm thật (không cần cụm), cấu hình nằm trong tmp/.
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-7-1-helm';
export const CHART = &#96;&#36;{ROOT}/chart/labflow-api&#96;;
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};

export function helm(...args) {
  const r = spawnSync('helm', args, { encoding: 'utf8', env });
  if (r.error) throw r.error;
  return { ok: r.status === 0, out: r.stdout, err: r.stderr.trim() };
}

export function render(...args) {
  const r = helm('template', ...args);
  return { ...r, docs: r.ok ? yaml.loadAll(r.out).filter(Boolean) : [] };
}

export const find = (docs, kind) =&gt; docs.find((d) =&gt; d.kind === kind);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/01-lint-render.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — helm lint rồi helm template với giá trị mặc định.
import { helm, CHART } from './hz.mjs';

process.stdout.write(helm('lint', CHART).out);
console.log('--- helm template labflow ---');
process.stdout.write(helm('template', 'labflow', CHART, '-n', 'labflow-dev').out);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/02-values.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — cùng một chart, nhiều lớp values: xem giá trị nào thắng.
import { render, find, ROOT, CHART } from './hz.mjs';

const dev = &#96;&#36;{ROOT}/envs/dev.yaml&#96;;
const prod = &#96;&#36;{ROOT}/envs/prod.yaml&#96;;
const cases = [
  ['defaults', []],
  ['-f dev', ['-f', dev]],
  ['-f prod', ['-f', prod]],
  ['-f prod -f dev', ['-f', prod, '-f', dev]],
  ['-f dev -f prod', ['-f', dev, '-f', prod]],
  ['--set x2, -f prod', ['--set', 'replicaCount=2', '-f', prod]],
];
console.log('layers'.padEnd(20) + 'replicas  APP_ENV  LOG_LEVEL  limit.memory  kinds');
for (const [name, args] of cases) {
  const { docs } = render('labflow', CHART, ...args);
  const dep = find(docs, 'Deployment');
  const cm = find(docs, 'ConfigMap');
  const c = dep.spec.template.spec.containers[0];
  console.log(
    name.padEnd(20) +
      String(dep.spec.replicas).padEnd(10) +
      cm.data.APP_ENV.padEnd(9) +
      cm.data.LOG_LEVEL.padEnd(11) +
      String(c.resources.limits?.memory ?? '-').padEnd(14) +
      docs.length,
  );
}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/03-checksum.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — đổi cấu hình thì annotation checksum đổi; đổi số bản sao thì không.
import { render, find, CHART } from './hz.mjs';

for (const args of [[], ['--set', 'config.logLevel=debug'], ['--set', 'replicaCount=3'], []]) {
  const dep = find(render('labflow', CHART, ...args).docs, 'Deployment');
  const sum = dep.spec.template.metadata.annotations['checksum/config'];
  console.log((args[1] ?? '(defaults)').padEnd(24), 'checksum/config =', sum.slice(0, 16) + '…');
}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/04-bay.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — bốn cách values sai. "khong schema" là bản chép chart đã bỏ values.schema.json.
import fs from 'node:fs';
import { helm, render, find, CHART, ROOT } from './hz.mjs';

const noSchema = 'tmp/k8s-7-1-noschema';
fs.rmSync(noSchema, { recursive: true, force: true });
fs.cpSync(CHART, noSchema, { recursive: true });
fs.rmSync(&#96;&#36;{noSchema}/values.schema.json&#96;);

function show(label, chart, ...args) {
  const r = render('labflow', chart, ...args);
  console.log(label);
  if (!r.ok) {
    for (const line of r.err.split('&#92;n').slice(0, 4)) if (line) console.log('  ' + line);
    return;
  }
  const dep = find(r.docs, 'Deployment');
  console.log(&#96;  rendered: replicas=&#36;{dep.spec.replicas} image=&#36;{dep.spec.template.spec.containers[0].image}&#96;);
}

console.log('== 1. typo in a key: replicaCout');
show('no schema :', noSchema, '--set', 'replicaCout=3');
show('schema    :', CHART, '--set', 'replicaCout=3');

console.log('== 2. image tag 1.10 written without quotes in a values file');
show('no schema :', noSchema, '-f', &#96;&#36;{ROOT}/bay/tag-so.yaml&#96;);
show('schema    :', CHART, '-f', &#96;&#36;{ROOT}/bay/tag-so.yaml&#96;);
show('quoted    :', CHART, '-f', &#96;&#36;{ROOT}/bay/tag-chuoi.yaml&#96;);

show('--set 1.10:', CHART, '--set', 'image.tag=1.10');
show('--set 2   :', CHART, '--set', 'image.tag=2');

console.log('== 3. a required value is empty');
show('ingress on, host empty:', CHART, '--set', 'ingress.enabled=true', '--set', 'ingress.host=');

console.log('== 4. wrong indentation inside a template (nindent 12 -&gt; 8)');
const file = &#96;&#36;{noSchema}/templates/deployment.yaml&#96;;
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('nindent 12', 'nindent 8'));
show('template  :', noSchema);
const lint = helm('lint', noSchema);
console.log('helm lint exit ok:', lint.ok);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/05-soi-chart-la.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — soi một chart "của người khác" TRƯỚC khi cài: đóng gói, xem values, dựng, tìm quyền nguy hiểm.
import fs from 'node:fs';
import { helm, render, ROOT } from './hz.mjs';

const dist = 'tmp/k8s-7-1-dist';
fs.rmSync(dist, { recursive: true, force: true });
helm('package', &#96;&#36;{ROOT}/vendor/log-viewer&#96;, '-d', dist);
const tgz = &#96;&#36;{dist}/log-viewer-2.3.0.tgz&#96;;
console.log('$ helm show values', tgz);
process.stdout.write(helm('show', 'values', tgz).out.trimEnd() + '&#92;n');

function audit(label, ...args) {
  const { docs } = render('viewer', tgz, '-n', 'tools', ...args);
  console.log(&#96;&#92;n== &#36;{label}: &#36;{docs.map((d) =&gt; d.kind).join(', ')}&#96;);
  const found = [];
  for (const d of docs) {
    if (d.kind.startsWith('ClusterRole')) found.push(&#96;&#36;{d.kind} -&gt; &#36;{d.roleRef?.name ?? d.metadata.name}&#96;);
    const pod = d.spec?.template?.spec;
    if (!pod) continue;
    for (const v of pod.volumes ?? []) if (v.hostPath) found.push(&#96;hostPath volume: &#36;{v.hostPath.path}&#96;);
    for (const c of pod.containers) {
      if (!/:(?!latest$)[&#92;w.-]+$|@sha256:/.test(c.image)) found.push(&#96;image not pinned: &#36;{c.image}&#96;);
      if (!c.resources?.limits) found.push(&#96;no resource limits: &#36;{c.name}&#96;);
    }
  }
  for (const f of found) console.log('  ! ' + f);
}

audit('chart defaults');
audit('with our overrides', '-f', &#96;&#36;{ROOT}/envs/viewer-an-toan.yaml&#96;);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/06-mo-phong-release.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — mô phỏng sổ revision của một release và cách "helm upgrade" chọn values.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { CHART, ROOT } from './hz.mjs';

const isMap = (v) =&gt; v !== null &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v);
function merge(low, high) {
  const out = { ...low };
  for (const [k, v] of Object.entries(high)) out[k] = isMap(v) &amp;&amp; isMap(out[k]) ? merge(out[k], v) : v;
  return out;
}
const load = (f) =&gt; yaml.load(fs.readFileSync(f, 'utf8'));

const v1 = load(&#96;&#36;{CHART}/values.yaml&#96;);
// chart 0.2.0 (giả định): tác giả thêm trần bộ nhớ vào giá trị mặc định
const v2 = merge(v1, { resources: { limits: { memory: '96Mi' } } });
const prod = load(&#96;&#36;{ROOT}/envs/prod.yaml&#96;);
delete prod.resources;

const history = [];
function record(chartDefaults, user, note) {
  history.push({ rev: history.length + 1, chartDefaults, user, note });
}
function upgrade(newDefaults, given, flag) {
  const last = history.at(-1);
  let defaults = newDefaults;
  let user = given;
  if (flag === '--reuse-values') {
    defaults = last.chartDefaults;
    user = merge(last.user, given);
  } else if (flag === '--reset-then-reuse-values') {
    user = merge(last.user, given);
  } else if (flag !== '--reset-values' &amp;&amp; Object.keys(given).length === 0) {
    user = last.user;
  }
  return { defaults, user };
}
const line = (u) =&gt; {
  const v = merge(u.defaults, u.user);
  return &#96;replicas=&#36;{v.replicaCount} logLevel=&#36;{v.config.logLevel.padEnd(5)} limit=&#36;{v.resources.limits?.memory ?? '-'}&#96;;
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/helm/helm_upgrade/');
console.log('skips: cluster, hooks, manifests, deleting keys with null.&#92;n');

record(v1, prod, 'install chart 0.1.0 -f prod');
console.log('rev 1:', line({ defaults: v1, user: prod }));
console.log('&#92;nnow upgrade to chart 0.2.0 and set only logLevel=error, four ways:');
const given = { config: { logLevel: 'error' } };
for (const flag of ['(no flag)', '--reset-values', '--reuse-values', '--reset-then-reuse-values']) {
  console.log(' ', flag.padEnd(27), line(upgrade(v2, given, flag)));
}
console.log('&#92;nupgrade to chart 0.2.0 with NO values and no flag:');
console.log(' ', '(no flag, nothing given)'.padEnd(27), line(upgrade(v2, {}, '(no flag)')));

console.log('&#92;nrelease history:');
const bad = upgrade(v2, given, '(no flag)');
record(bad.defaults, bad.user, 'upgrade --set config.logLevel=error');
const back = history[0];
record(back.chartDefaults, back.user, 'rollback to 1');
for (const r of history) {
  console.log(&#96;  rev &#36;{r.rev}  &#36;{line({ defaults: r.chartDefaults, user: r.user })}  | &#36;{r.note}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-1-helm/07-chart-con.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — chart cha kéo chart con (dependency) bằng đường dẫn file://, không cần mạng.
import fs from 'node:fs';
import { helm, render, find, ROOT } from './hz.mjs';

const work = 'tmp/k8s-7-1-umbrella';
fs.rmSync(work, { recursive: true, force: true });
fs.cpSync(&#96;&#36;{ROOT}/umbrella/labflow&#96;, &#96;&#36;{work}/umbrella/labflow&#96;, { recursive: true });
fs.cpSync(&#96;&#36;{ROOT}/chart&#96;, &#96;&#36;{work}/chart&#96;, { recursive: true });
const parent = &#96;&#36;{work}/umbrella/labflow&#96;;

const dep = helm('dependency', 'build', parent, '--skip-refresh');
console.log('dependency build ok:', dep.ok);
console.log('files in charts/   :', fs.readdirSync(&#96;&#36;{parent}/charts&#96;).join(', '));
console.log('Chart.lock exists  :', fs.existsSync(&#96;&#36;{parent}/Chart.lock&#96;));

for (const args of [[], ['--set', 'labflow-api.enabled=false'], ['--set', 'replicaCount=5']]) {
  const r = render('demo', parent, ...args);
  const d = find(r.docs, 'Deployment');
  console.log((args[1] ?? '(defaults)').padEnd(26), &#96;objects=&#36;{r.docs.length}&#96;, d ? &#96;replicas=&#36;{d.spec.replicas} name=&#36;{d.metadata.name}&#96; : '');
}

// bỏ dòng "enabled" khỏi schema của chart con rồi dựng lại
const sub = &#96;&#36;{work}/chart/labflow-api/values.schema.json&#96;;
const schema = JSON.parse(fs.readFileSync(sub, 'utf8'));
delete schema.properties.enabled;
fs.writeFileSync(sub, JSON.stringify(schema));
helm('dependency', 'update', parent, '--skip-refresh');
console.log('&#92;nsubchart schema without "enabled":');
for (const l of render('demo', parent).err.split('&#92;n').slice(0, 3)) console.log('  ' + l);</code></pre>
<p><strong><code>chay/k8s-7-1-helm/11-range-with.mjs</code></strong></p>
<pre><code class="language-javascript">// 11 — range và with đổi nghĩa của dấu chấm; $ vẫn là ngữ cảnh gốc.
import fs from 'node:fs';
import { helm, ROOT } from './hz.mjs';

const chart = &#96;&#36;{ROOT}/vong-lap&#96;;
console.log('== defaults');
console.log(helm('template', 'labflow', chart).out.trim());

console.log('&#92;n== --set ingress=null: the "with" block is skipped');
console.log(helm('template', 'labflow', chart, '--set', 'ingress=null').out.trim());

// bản chép cố ý viết sai: bỏ dấu $ bên trong "with"
const broken = 'tmp/k8s-7-1-vonglap';
fs.rmSync(broken, { recursive: true, force: true });
fs.cpSync(chart, broken, { recursive: true });
const file = &#96;&#36;{broken}/templates/configmap.yaml&#96;;
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('release: {{ $.Release.Name', 'release: {{ .Release.Name'));
console.log('&#92;n== inside "with", .Release.Name instead of $.Release.Name');
for (const l of helm('template', 'labflow', broken).err.split('&#92;n').slice(0, 3)) if (l) console.log(l);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>helm template labflow chay/k8s-7-1-helm/chart/labflow-api -f chay/k8s-7-1-helm/envs/dev.yaml -f chay/k8s-7-1-helm/envs/prod.yaml</code>. Đoán trước <code>replicas</code> và <code>APP_ENV</code>.</li>
<li>Thêm dòng <code>replicaCout: 5</code> vào <code>envs/dev.yaml</code>, rồi dựng <em>chỉ với tệp dev</em> (bỏ phần <code>-f .../prod.yaml</code>). Xong thì xoá dòng đó.</li>
<li>Đổi <code>logLevel</code> trong <code>envs/dev.yaml</code> thành <code>verbose</code>, lại dựng chỉ với tệp dev (nếu kèm prod thì prod đè <code>logLevel</code> và bạn không thấy lỗi). Rồi trả về <code>debug</code>.</li>
<li>Trong <code>envs/viewer-an-toan.yaml</code> đổi <code>create: false</code> thành <code>true</code>, chạy <code>05-soi-chart-la.mjs</code>.</li>
<li>Có cụm thì làm mục 11.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 ra <code>replicas: 3</code> và <code>APP_ENV: "prod"</code>; bước 2 lỗi có <code>additional properties 'replicaCout' not allowed</code>; bước 3 lỗi có <code>value must be one of</code>; bước 4 phần “with our overrides” hiện lại <code>ClusterRoleBinding -&gt; cluster-admin</code>. Mốc dự án của chương nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-5-lab">bài 7.5</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">chart (gói cài)</span><span class="v">Khuôn manifest kèm giá trị mặc định.</span></div>
<div class="kv"><span class="k">values (giá trị điền khuôn)</span><span class="v">Thông số, chồng theo lớp.</span></div>
<div class="kv"><span class="k">release (bản cài)</span><span class="v">Một lần cài có tên và lịch sử.</span></div>
<div class="kv"><span class="k">render (dựng khuôn)</span><span class="v">Điền values vào template ra YAML.</span></div>
<div class="kv"><span class="k">rollback (quay lui)</span><span class="v">Áp lại một revision cũ thành revision mới.</span></div>
<div class="kv"><span class="k">hook (móc)</span><span class="v">Việc chạy ở thời điểm riêng như trước khi nâng.</span></div>
<div class="kv"><span class="k">schema (lược đồ)</span><span class="v">Luật về khoá và kiểu của values.</span></div>
<div class="kv"><span class="k">subchart (chart con)</span><span class="v">Chart được chart khác kéo vào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Helm dựng khuôn ở máy bạn rồi gửi YAML thường lên cụm, kèm sổ revision.</li>
<li>Chart lạ chạy bằng quyền của bạn: ghim phiên bản, đọc values, đọc bản dựng.</li>
<li>values chồng từ mặc định, qua các tệp <code>-f</code>, tới <code>--set</code>.</li>
<li>Nâng cấp luôn kèm đủ tệp values trong Git, đừng trông vào trí nhớ của release.</li>
<li>Lược đồ, <code>required</code> và <code>quote</code> biến lỗi im lặng thành lỗi nói to.</li>
<li>Quay lui trả manifest chứ không trả dữ liệu; một VPS dùng Compose thì chưa cần Helm.</li>
</ul>
<a class="link-card" href="https://helm.sh/blog/helm-v3-end-of-life" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Helm 3 ngừng hỗ trợ</span><span class="lc-sub">Mốc hết sửa lỗi và hết vá bảo mật của Helm 3.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">🆕</span>
  <span class="lc-body"><span class="lc-title">Helm 4 — tổng quan</span><span class="lc-sub">Cờ đổi tên, server-side apply và các thay đổi khác.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Helm</span><span class="lc-sub">Điểm vào: lệnh, hướng dẫn viết khuôn, thực hành tốt.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/topics/charts/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Helm — Charts</span><span class="lc-sub">Chart.yaml, dependency, CRD, lược đồ values.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/topics/charts_hooks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Helm — Chart hooks</span><span class="lc-sub">Danh sách hook, trọng số và cách dọn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ingress NGINX ngừng bảo trì</span><span class="lc-sub">Vì sao “vẫn cài được” không có nghĩa là còn được vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — GitOps with Argo CD|||7.2 — GitOps với Argo CD",
      slug: "k8s-7-2-gitops",
      type: "LESSON",
      isFreePreview: true,
      description: "Lấy Git làm nguồn sự thật cho cụm: khai Application và AppProject, hiểu automated/prune/selfHeal, thứ tự đồng bộ và quay lui bằng git revert.",
      content: `${SL('k8s-07-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · GitOps with Argo CD</span>
<h2>With GitOps you change Git, and a controller inside the cluster makes the cluster match it</h2>
<p class="lead">Who changed what in production, and does what is running match what is in Git? After this lesson you can declare an Argo CD Application, predict when it syncs, repairs or deletes on its own, and roll back without being overwritten.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code> and <code>git</code>. The programs in this lesson run <em>without a cluster</em>. Installing Argo CD needs the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Printed results come from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1, git 2.51.1). That kubectl release is out of support; use a supported one on your machine.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: <code>git revert</code> only saves you when code or configuration is what broke, and schema changes (table structure) need the expand-then-contract pattern. Those two ideas are not repeated here. The question here is how rollback changes when a controller in the cluster keeps syncing from Git.</p></div>

<h3>1. The problem: cluster and Git drift apart unnoticed</h3>
<p>Since chapter 1 you have changed the cluster by typing <code>kubectl apply</code>. That works for one person. A team gets three questions that are hard to answer:</p>
<ul>
<li>Whose local file is the one actually running?</li>
<li>Last night someone used <code>kubectl edit</code> to put out a fire. This morning someone else applied the old file. The fix vanished.</li>
<li>To rebuild the cluster from nothing, which files do you apply, and in what order?</li>
</ul>
<p>The gap between "what is written down" and "what is running" is called <strong>drift</strong>. <strong>GitOps</strong> is the practice of writing everything you want on the cluster into Git and letting a program pull it, compare and apply it.</p>
<p><strong>Analogy:</strong> a restaurant chain keeps one master rulebook at head office. Each branch has a supervisor who reads the book, looks at the kitchen, and reports "out of line" when they differ. To change the menu you edit the book instead of telling a cook in passing.</p>
<p>The OpenGitOps group states four principles. In plain words:</p>
<table><thead><tr><th>Principle</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Declarative</td><td>Write the <em>state you want</em>, not a list of commands to run</td></tr>
<tr><td>Versioned and Immutable</td><td>Keep the full history; old versions are not rewritten</td></tr>
<tr><td>Pulled Automatically</td><td>A software agent fetches the desired state from the source by itself</td></tr>
<tr><td>Continuously Reconciled</td><td>It keeps observing the real state and tries to bring it back in line</td></tr>
</tbody></table>
<p>You have met the last idea: the Deployment <strong>reconcile loop</strong> in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>. GitOps adds one more loop a level up: compare Git with the cluster.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · people</span><span class="lz-t">pull request into Git</span><span class="lz-d">Edit YAML, a teammate reviews, then merge.</span></div>
<div class="lz-step"><span class="lz-k">2 · Argo CD</span><span class="lz-t">pull Git, render</span><span class="lz-d">Read the repo, run Kustomize or Helm to get plain YAML.</span></div>
<div class="lz-step"><span class="lz-k">3 · Argo CD</span><span class="lz-t">compare with cluster</span><span class="lz-d">Same means Synced, different means OutOfSync.</span></div>
<div class="lz-step"><span class="lz-k">4 · sync</span><span class="lz-t">apply to the API server</span><span class="lz-d">Automatically or when someone clicks, depending on policy.</span></div>
<div class="lz-step"><span class="lz-k">5 · cluster</span><span class="lz-t">Deployment rolls Pods</span><span class="lz-d">Exactly as in chapter 2.</span></div>
</div>
<p><strong>Argo CD</strong> is a GitOps tool that runs <em>inside</em> the cluster. The Argo project has been a CNCF graduated project since 6 December 2022. Flux is another tool of the same kind; this lesson uses only Argo CD. "CI pushes into the cluster" versus "the cluster pulls" is discussed properly in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">lesson 7.3</a>.</p>

<h3>2. Git is the source of truth: what the config repo looks like</h3>
<p><strong>Source of truth</strong> means: when the cluster and Git disagree, Git is right. The Argo CD documentation recommends keeping manifests in <em>a separate repository</em> from application source: changing a replica count does not rebuild the app, the history stays clean, and permissions can differ.</p>
<p>The lesson repo uses Kustomize as in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>. The app is still a tiny busybox web server that answers <code>labflow v1</code>.</p>
<pre><code class="language-text">chay/k8s-7-2-gitops/
  repo/                      (what you push to your own Git repository)
    apps/labflow/base/       deployment.yaml  service.yaml  kustomization.yaml
    apps/labflow/overlays/   dev/kustomization.yaml  prod/kustomization.yaml
  argocd/                    project.yaml  app-dev.yaml  app-prod.yaml
  waves/                     settings.yaml  migrate-job.yaml  api.yaml  smoke-job.yaml
  argo.mjs  01-…07-*.mjs</code></pre>
<p>Every file is printed in full under "Full code" near the end. Program 01 reads each YAML back, then builds both environments with the real <code>kubectl kustomize</code>:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/01-doc-yaml.mjs</code></pre>
<div class="out">argocd/app-dev.yaml                          Application/labflow-dev
argocd/app-prod.yaml                         Application/labflow-prod
argocd/project.yaml                          AppProject/labflow
repo/apps/labflow/base/deployment.yaml       Deployment/labflow-api
repo/apps/labflow/base/kustomization.yaml    Kustomization/-
repo/apps/labflow/base/service.yaml          Service/labflow-api
repo/apps/labflow/overlays/dev/kustomization.yaml Kustomization/-
repo/apps/labflow/overlays/prod/kustomization.yaml Kustomization/-
waves/api.yaml                               Deployment/labflow-api, Service/labflow-api
waves/migrate-job.yaml                       Job/labflow-migrate
waves/settings.yaml                          ConfigMap/labflow-settings
waves/smoke-job.yaml                         Job/labflow-smoke

$ kubectl kustomize repo/apps/labflow/overlays/dev
  ConfigMap  labflow-dev/labflow-env-58cm6htc42
  Service    labflow-dev/labflow-api
  Deployment labflow-dev/labflow-api  replicas=2 image=busybox:1.36

$ kubectl kustomize repo/apps/labflow/overlays/prod
  ConfigMap  labflow-prod/labflow-env-58cm6htc42
  Service    labflow-prod/labflow-api
  Deployment labflow-prod/labflow-api  replicas=3 image=busybox:1.36</div>
<p>Argo CD does the same on its side: take one commit and one directory (<code>path</code>) and render YAML. When it finds <code>kustomization.yaml</code> it uses Kustomize.</p>
<ul>
<li><strong>Pin images with an immutable tag or a digest</strong> (a hash of the image content). The tag in Git is "the version I want running".</li>
<li><strong>Pin whatever you pull from elsewhere.</strong> A remote base must point to a tag or commit, or the same commit of yours may render something else tomorrow.</li>
<li><strong>No plain passwords in the repo.</strong> Use Sealed Secrets or External Secrets from <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>. A Secret that is only base64 is readable by anyone who can read the repo.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — overwrite an old tag and wait for Argo CD to deploy it.</strong> You rebuild and push <code>labflow-api:latest</code>. Not one character changed in Git, so Argo CD sees <code>Synced</code> and does nothing. Running Pods keep the old image, while Pods created later may get the new one: two versions mixed. Avoid it: give every build its own tag (for example from the commit id) and change that tag in Git.</p></div>

<h3>3. Application and AppProject: the two forms you hand to Argo CD</h3>
<p>Argo CD adds new object kinds to the cluster through <strong>CRDs</strong> (Custom Resource Definitions). The most important is <strong>Application</strong>: "take this directory in Git and put it in that namespace".</p>
<p><strong><code>chay/k8s-7-2-gitops/argocd/app-dev.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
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
    namespace: labflow-dev
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<table><thead><tr><th>Field</th><th>Question it answers</th></tr></thead><tbody>
<tr><td><code>metadata.namespace: argocd</code></td><td>Where the form lives (where Argo CD is installed)</td></tr>
<tr><td><code>spec.project</code></td><td>Which project's fences apply</td></tr>
<tr><td><code>source.repoURL</code></td><td>Which Git repository. Replace <code>YOUR-NAME</code> with your account</td></tr>
<tr><td><code>source.targetRevision</code></td><td>Which branch, tag or commit</td></tr>
<tr><td><code>source.path</code></td><td>Which directory in the repository</td></tr>
<tr><td><code>destination.server</code></td><td>Which cluster. <code>https://kubernetes.default.svc</code> is the one Argo CD runs in</td></tr>
<tr><td><code>destination.namespace</code></td><td>Default namespace for the objects</td></tr>
<tr><td><code>syncPolicy.automated</code></td><td>Whether to sync automatically (section 6)</td></tr>
<tr><td><code>CreateNamespace=true</code></td><td>Create the target namespace if missing; without it the sync fails</td></tr>
</tbody></table>
<p>Production uses the same repository, another directory, and has <strong>no</strong> <code>automated</code> block: a person triggers the sync. Promotion from dev to staging to prod, and who approves, belong to <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">lesson 7.4</a>.</p>
<p><strong><code>chay/k8s-7-2-gitops/argocd/app-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  project: labflow
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-prod
  syncPolicy:
    syncOptions:
      - CreateNamespace=true</code></pre>
<p>An <strong>AppProject</strong> is the fence around Applications: which repositories they may read, where they may deploy, which cluster-scoped kinds they may create.</p>
<p><strong><code>chay/k8s-7-2-gitops/argocd/project.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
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
      kind: Namespace</code></pre>
<p>The <code>default</code> project exists after install and <em>permits any repository, any cluster, any kind</em>. Convenient for learning, dangerous for real use. Section 11 shows the difference.</p>

<h3>4. Install Argo CD on kind and create the first Application</h3>
<p>Check your context first, then install as in the Getting Started page:</p>
<pre><code class="language-bash">kubectl config current-context
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl -n argocd get pods
kubectl -n argocd rollout status deployment/argocd-server --timeout=300s
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
<span class="tok-comment"># the next command takes over this window: leave it running, open a second terminal for what follows</span>
kubectl port-forward svc/argocd-server -n argocd 18080:443</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a context starting with <code>kind-</code>; Pods in the <code>argocd</code> namespace reaching <code>Running</code> with full READY counts; <code>base64 -d</code> printing the initial password of the <code>admin</code> account (again proof that a Secret is only base64); at <code>https://localhost:18080</code> the browser warns about a self-signed certificate. Port 18080 is used because the cluster from lesson 0.1 already holds 8080. <strong>Done when:</strong> you can log in to the web UI. Then change the password and delete the <code>argocd-initial-admin-secret</code> Secret.</p></div>
<p>The URL containing <code>stable</code> gives whatever is stable when you run it. At work, pin an exact version in the URL so two installs produce the same thing.</p>
<p>Next, push the <em>contents</em> of <code>repo/</code> to a GitHub repository of yours named <code>labflow-gitops</code> (the <code>apps</code> directory sits at the repository root). A public repository is the easiest for learning, and because it is public it must contain no secrets at all. Replace <code>YOUR-NAME</code> in the three files under <code>argocd/</code>, then:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-7-2-gitops/argocd/project.yaml
kubectl apply -f chay/k8s-7-2-gitops/argocd/app-dev.yaml
kubectl -n argocd get application labflow-dev -o jsonpath="{.status.sync.status} {.status.health.status} {.status.sync.revision}"; echo
kubectl -n labflow-dev get deployment,service,configmap</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a while the jsonpath command prints <code>Synced</code>, then <code>Healthy</code> (possibly <code>Progressing</code> first) and a full commit id; the <code>labflow-dev</code> namespace is created with a Deployment READY 2/2, a Service, and a ConfigMap named <code>labflow-env-</code> plus a hash suffix. <strong>Done when:</strong> the printed commit id equals <code>git rev-parse HEAD</code> in your config repository.</p></div>
<p>These are the <em>last</em> two manual applies for this app: handing in the forms. From now on, to change the app you change Git. For a private repository Argo CD needs credentials, added with <code>argocd repo add</code> or the web UI; do not write a token into YAML kept in Git.</p>
<div class="callout warn"><p><strong>The <code>argocd</code> command is a separate CLI (command-line tool).</strong> The install steps above only put Argo CD into the cluster and install nothing on your machine, so typing <code>argocd</code> now gives <code>command not found</code>. Install it as in the Getting Started page (macOS, Linux, WSL with Homebrew: <code>brew install argocd</code>; otherwise download it from the project's releases page). Then keep the port-forward running and log in from the second terminal as <code>admin</code>:</p></div>
<pre><code class="language-bash">brew install argocd
argocd login localhost:18080 --insecure</code></pre>
<p><code>--insecure</code> skips verification of the self-signed certificate: acceptable only for a learning cluster on your own machine. The lesson uses this CLI for <code>argocd repo add</code> (section 4), <code>argocd app rollback</code> and <code>argocd app set</code> (sections 8 and 11) and <code>argocd app delete</code> (section 11). The main path of the lesson (submitting the Application, rolling back with <code>git revert</code>) does not need it.</p>

<h3>5. Sync: two different questions, two status columns</h3>
<p>In Argo CD the <strong>target state</strong> is what Git says and the <strong>live state</strong> is what is on the cluster. <strong>Refresh</strong> means read Git and compare. <strong>Sync</strong> means move the cluster to the target state.</p>
<table><thead><tr><th>Question</th><th>Column</th><th>Common values</th></tr></thead><tbody>
<tr><td>Does the cluster match Git?</td><td>Sync status</td><td><code>Synced</code>, <code>OutOfSync</code></td></tr>
<tr><td>Is the app running well?</td><td>Health</td><td><code>Healthy</code>, <code>Progressing</code>, <code>Degraded</code> (broken), <code>Suspended</code> (paused), <code>Missing</code>, <code>Unknown</code></td></tr>
</tbody></table>
<p>The two columns are independent. A mistyped image tag is synced exactly as Git wrote it: <code>Synced</code>, yet the Pod cannot pull the image. Health shows <code>Progressing</code>, and once the Deployment exceeds <code>progressDeadlineSeconds</code> (600 seconds by default) it turns <code>Degraded</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "Synced" and reporting "deployed".</strong> <code>Synced</code> only says the manifests match. You also need <code>Healthy</code> and a check that actually calls the app. Put monitoring alerts on both columns.</p></div>
<p><strong>How long until Argo CD notices a new commit?</strong> By default it polls Git every 120 seconds plus up to 60 seconds of jitter, so at most 3 minutes (the <code>timeout.reconciliation</code> key in the <code>argocd-cm</code> ConfigMap). To be faster, configure a webhook (Git notifies Argo CD) or press Refresh. Nothing happening right after a push is not yet a failure.</p>

<h3>6. automated, prune, selfHeal: three separate switches</h3>
<table><thead><tr><th>Switch</th><th>When on</th><th>Default</th></tr></thead><tbody>
<tr><td><code>automated: {}</code></td><td>A new commit that makes the app OutOfSync is synced automatically</td><td>no such block: wait for a person</td></tr>
<tr><td><code>prune: true</code></td><td>Objects removed from Git are deleted from the cluster too</td><td>off</td></tr>
<tr><td><code>selfHeal: true</code></td><td>Manual edits that diverge from Git are synced back</td><td>off</td></tr>
<tr><td><code>allowEmpty: true</code></td><td>Pruning may leave the app with no objects at all</td><td>off (safety catch)</td></tr>
</tbody></table>
<p>Two rules that are often missed (Automated Sync page):</p>
<ul>
<li>Each "commit + parameters" pair is auto-synced <em>once</em>, unless <code>selfHeal</code> is on.</li>
<li>If that sync <em>fails</em>, Argo CD does not retry the same commit by itself. To retry, declare <code>syncPolicy.retry</code>, sync manually, or push a new commit.</li>
</ul>
<p>Program 03 runs the same four events through three policies. The first policy is read from <code>argocd/app-dev.yaml</code> itself: edit the file, run again, the result changes.</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/03-mo-phong-dong-bo.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/

=== policy: app-dev.yaml  {"prune":true,"selfHeal":true}
1. new commit c1
    sees OutOfSync -&gt; syncs: apply 3, delete 0
    now  Synced, replicas=2, Service=true
2. someone runs: kubectl scale --replicas=5
    sees OutOfSync -&gt; syncs: apply 1, delete 0
    now  Synced, replicas=2, Service=true
3. someone creates ConfigMap debug-notes by hand
    sees Synced -&gt; nothing to do
    now  Synced, replicas=2, Service=true
4. commit c2 removes service.yaml
    sees OutOfSync -&gt; syncs: apply 0, delete 1
    now  Synced, replicas=2, Service=false
    debug-notes still there: true

=== policy: automated: {}  {}
1. new commit c1
    sees OutOfSync -&gt; syncs: apply 3, delete 0
    now  Synced, replicas=2, Service=true
2. someone runs: kubectl scale --replicas=5
    sees OutOfSync -&gt; skips: this commit was already synced once
    now  OutOfSync, replicas=5, Service=true
3. someone creates ConfigMap debug-notes by hand
    sees OutOfSync -&gt; skips: this commit was already synced once
    now  OutOfSync, replicas=5, Service=true
4. commit c2 removes service.yaml
    sees OutOfSync -&gt; syncs: apply 1, delete 0
    now  OutOfSync, replicas=2, Service=true
    debug-notes still there: true

=== policy: manual  "no automated block"
1. new commit c1
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=-, Service=false
    (a human presses Sync)
2. someone runs: kubectl scale --replicas=5
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=5, Service=true
3. someone creates ConfigMap debug-notes by hand
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=5, Service=true
4. commit c2 removes service.yaml
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=5, Service=true
    debug-notes still there: true</div>
<p>Reading the three blocks:</p>
<ul>
<li><strong>app-dev.yaml</strong> (all switches): <code>kubectl scale</code> to 5 is brought back to 2; a Service removed from Git is removed from the cluster.</li>
<li><strong><code>automated: {}</code></strong>: the manual edit <em>stays</em> and the app sits at <code>OutOfSync</code>. A new commit resets the replica count, but the Service survives because <code>prune</code> is off.</li>
<li><strong>manual</strong>: Argo CD only reports the difference.</li>
</ul>
<p>In all three, the hand-made <code>debug-notes</code> ConfigMap is left alone. Argo CD manages only objects it tracks, marked by default with the <code>argocd.argoproj.io/tracking-id</code> annotation. So GitOps is <em>not</em> a detector for everything strange in the cluster: an attacker who creates a brand-new Pod does not show up in your app by default.</p>
<p>The simulation keeps three rules: once per commit without <code>selfHeal</code>, no deletion without <code>prune</code>, no pruning to empty. It ignores the real diffing (only fields declared in Git are compared), the pause before self-heal (5 seconds by default), retry, and failed syncs.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on <code>prune</code>, then renaming or moving files without reading the diff.</strong> With <code>prune</code>, "no longer in Git" means "delete". Changing an object's <code>metadata.name</code> deletes the old one and creates a new one. For a PVC (disk claim) deletion can take the data with it. Protect precious objects with the annotation <code>argocd.argoproj.io/sync-options: Prune=false</code> (never prune) or <code>Prune=confirm</code> (a person must confirm).</p></div>

<h3>7. Sync order: hooks and sync waves</h3>
<p>A migration (database structure change) must finish before the new code runs. Argo CD splits a sync into phases: <code>PreSync</code>, <code>Sync</code>, <code>PostSync</code>. A <strong>hook</strong> is an object attached to a phase. Within a phase the <strong>sync wave</strong> sets the order: lower numbers go first, the default is 0, negatives are allowed.</p>
<p><strong><code>chay/k8s-7-2-gitops/waves/migrate-job.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo migrate schema"]</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/waves/settings.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-settings
  annotations:
    argocd.argoproj.io/sync-wave: "-1"
data:
  BOOKING_ENABLED: "true"</code></pre>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/06-mo-phong-song.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/

--- everything succeeds
1. PreSync  wave  0  Job/labflow-migrate
2. Sync     wave -1  ConfigMap/labflow-settings
3. Sync     wave  0  Deployment/labflow-api
4. Sync     wave  0  Service/labflow-api
5. PostSync wave  0  Job/labflow-smoke

--- Job/labflow-migrate fails
1. PreSync  wave  0  Job/labflow-migrate  FAILED
sync marked Failed; not started: ConfigMap/labflow-settings, Deployment/labflow-api, Service/labflow-api, Job/labflow-smoke

--- Job/labflow-smoke fails
1. PreSync  wave  0  Job/labflow-migrate
2. Sync     wave -1  ConfigMap/labflow-settings
3. Sync     wave  0  Deployment/labflow-api
4. Sync     wave  0  Service/labflow-api
5. PostSync wave  0  Job/labflow-smoke  FAILED
sync marked Failed; not started: nothing (Sync phase already applied)</div>
<ul>
<li><strong>Phase beats wave.</strong> The ConfigMap in wave -1 still goes <em>after</em> the PreSync Job in wave 0. A migration Job that needs that ConfigMap fails on the first install.</li>
<li>If PreSync fails, the new Deployment is not applied: the old version keeps running.</li>
<li>If PostSync fails, the new version is <em>already live</em>. Argo CD records a failed sync but does not roll back by itself.</li>
</ul>
<p>The simulation sorts only by phase, wave, then name; real Argo CD also orders by object kind (Namespaces first, for instance) and waits for a wave to be healthy before the next.</p>
<p><strong>What about Helm charts?</strong> Argo CD uses Helm only to render YAML with <code>helm template</code>; Argo CD, not Helm, handles the lifecycle. So <code>helm list</code> does not show the app and <code>helm rollback</code> does not apply. Helm hooks from <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a> are mapped to Argo CD hooks (for example <code>pre-install</code> and <code>pre-upgrade</code> become <code>PreSync</code>). The documentation also says that from Argo CD 3.5 the Helm used for rendering is version 4.</p>

<h3>8. Rollback: fix the rulebook, not the branch kitchen</h3>
<p>The standard <strong>rollback</strong> in GitOps is <code>git revert</code>: a <em>new</em> commit that reverses the broken one. Program 02 uses a real Git repository in a temporary directory and renders every commit with <code>kubectl kustomize</code>:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/02-git-su-that.mjs</code></pre>
<div class="out">good   a2d42d6  image=busybox:1.36  APP_VERSION=v1  labflow-env-58cm6htc42
bad    88f2b73  image=busybox:1.36-typo  APP_VERSION=v2  labflow-env-9mtk7h9tbk

$ git diff HEAD~1 --unified=0 (only changed lines)
-      - APP_VERSION=v1
+      - APP_VERSION=v2
-    newTag: "1.36"
+    newTag: "1.36-typo"

$ git revert --no-edit HEAD
after  87e4fbd  image=busybox:1.36  APP_VERSION=v1  labflow-env-58cm6htc42

$ git log --oneline
87e4fbd Revert "release v2"
88f2b73 release v2
a2d42d6 labflow v1

rendered output identical to the good commit: true</div>
<p>Three things to notice:</p>
<ul>
<li>The history has three lines; the broken release is not erased. Three weeks later you can still tell what happened.</li>
<li>The render after the revert is <em>identical</em> to the good one, including the hashed ConfigMap name.</li>
<li>Commit ids on your machine match if the files match character for character, because the program fixes author and time.</li>
</ul>
<p>Do not "roll back" with <code>git reset --hard</code> and a force push: history is lost, and someone still holding that commit can push it again.</p>
<p>And the familiar shortcuts? Program 04:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/04-mo-phong-quay-lui.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/

A. kubectl rollout undo, selfHeal: true
    right after undo:
    running image=busybox:1.36  Git says=busybox:1.36-typo  OutOfSync
    next loop -&gt; syncs: apply 1, delete 0
    running image=busybox:1.36-typo  Git says=busybox:1.36-typo  Synced

B. kubectl rollout undo, selfHeal: false
    next loop -&gt; skips: this commit was already synced once
    running image=busybox:1.36  Git says=busybox:1.36-typo  OutOfSync

C. argocd app rollback while automated sync is on
    refused: rollback needs automated sync turned off first

D. git revert (new commit c3 with the old content)
    next loop -&gt; syncs: apply 1, delete 0
    running image=busybox:1.36  Git says=busybox:1.36  Synced</div>
<table><thead><tr><th>Way</th><th>When it works</th><th>What you still owe</th></tr></thead><tbody>
<tr><td><code>git revert</code> + sync</td><td>Always the main road</td><td>Wait for the next poll or press Refresh; a manually synced app still needs Sync</td></tr>
<tr><td><code>argocd app rollback</code> (or the button in History)</td><td>Only with automated sync <em>off</em> (how to turn it off is just below the table)</td><td>Git still names the broken version, the app turns <code>OutOfSync</code>; the next sync brings it back</td></tr>
<tr><td><code>kubectl rollout undo</code></td><td>Avoid it on apps managed by Argo CD</td><td><code>selfHeal</code> overwrites it; without <code>selfHeal</code>, Git and cluster tell different stories</td></tr>
</tbody></table>
<p><code>kubectl rollout undo</code> carries one more risk: it only restores the Pod template. If <code>prune</code> already deleted the old hashed ConfigMap, the old Pods point to a ConfigMap that no longer exists. <code>git revert</code> restores both the ConfigMap and the Deployment.</p>
<h4>Turning automated sync off and back on</h4>
<p>This is the move you need during an incident: before <code>argocd app rollback</code>, or before a manual fix (section 11). It needs the logged-in CLI (section 4).</p>
<pre><code class="language-bash"><span class="tok-comment"># turn off automated sync for this one app</span>
argocd app set labflow-dev --sync-policy none
<span class="tok-comment"># turn it back on once Git is right</span>
argocd app set labflow-dev --sync-policy automated --self-heal --auto-prune</code></pre>
<p>Without the CLI, edit the Application itself: delete the whole <code>syncPolicy.automated</code> block (including <code>prune</code> and <code>selfHeal</code>) in <code>argocd/app-dev.yaml</code>, keep <code>syncOptions</code>, then run <code>kubectl apply -f chay/k8s-7-2-gitops/argocd/app-dev.yaml</code>. To turn it back on, restore the block and apply again.</p>
<div class="callout warn"><p><strong>Who holds the original of the Application?</strong> If the Application itself is managed from Git (another Application syncs it, the "app of apps" pattern), turn it off in Git; a manual change can be overwritten, switching automated sync back on in the middle of your firefight. For an Application generated by an ApplicationSet, change the ApplicationSet. In this lesson you submit the file by hand, so the command above holds until someone applies a file that still has the <code>automated</code> block.</p></div>
<div class="callout danger"><p><strong>Data does not roll back.</strong> <code>git revert</code> restores YAML. A dropped column, modified rows and sent emails stay as they are. Reverting a commit that only changes an image tag runs no "reverse migration".</p></div>
<p>On your kind cluster, rehearse exactly this inside the config repository:</p>
<pre><code class="language-bash">sed -i.bak 's/newTag: "1.36"/newTag: "1.36-typo"/' apps/labflow/overlays/dev/kustomization.yaml &amp;&amp; rm apps/labflow/overlays/dev/kustomization.yaml.bak
git commit -am "release v2" &amp;&amp; git push
<span class="tok-comment"># wait until Argo CD sees the commit (or press Refresh), look at the Pods, then continue</span>
kubectl -n labflow-dev get pods
git revert --no-edit HEAD &amp;&amp; git push
<span class="tok-comment"># press Refresh or wait until Synced Healthy before typing the rest</span>
kubectl -n argocd get application labflow-dev -o jsonpath="{.status.sync.status} {.status.health.status}"; echo
kubectl -n labflow-dev scale deployment labflow-api --replicas=5
kubectl -n labflow-dev get deployment labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> wait until Argo CD sees the commit (about 3 minutes at most, or press Refresh) before looking at the Pods: the new Pod is in <code>ErrImagePull</code> or <code>ImagePullBackOff</code> while the old Pods stay <code>Running</code> (the rolling update from <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a> keeps them). After the revert the broken Pod disappears and the app returns to <code>Synced Healthy</code>. After <code>scale</code>, the replica count goes back to 2 very quickly. <strong>Done when:</strong> you rolled back without typing any command that edits the Deployment, and you can explain why <code>scale</code> was undone.</p></div>

<h3>9. Two drivers at one wheel: HPA and Git</h3>
<p>The <strong>HPA</strong> (Horizontal Pod Autoscaler, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>) edits <code>replicas</code> according to load. Git also says <code>replicas: 2</code>. They fight:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/05-mo-phong-hpa.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/diffing/ và công thức HPA trên kubernetes.io
Git replicas=2, total load=300%, target=60%

replicas in Git, selfHeal on
    hpa-&gt;5  argo-&gt;2  hpa-&gt;5  argo-&gt;2  [new commit]
    end: replicas=2

replicas removed from Git
    hpa-&gt;5  [new commit]
    end: replicas=5

ignoreDifferences only
    hpa-&gt;5  [new commit]  argo-&gt;2
    end: replicas=2

ignoreDifferences + RespectIgnoreDifferences
    hpa-&gt;5  [new commit]
    end: replicas=5</div>
<p>What the documentation advises: <strong>do not write <code>replicas</code> in Git</strong> once an HPA exists. The alternative is to tell Argo CD to ignore the field:</p>
<pre><code class="language-yaml">spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
  syncPolicy:
    syncOptions:
      - RespectIgnoreDifferences=true</code></pre>
<p>Without <code>RespectIgnoreDifferences=true</code>, Argo CD stops <em>reporting</em> the difference, but the next sync still overwrites it (third block). The option only has an effect when the object already exists.</p>
<div class="callout warn"><p><strong>Careful during the switch.</strong> Removing the <code>replicas</code> line from a running manifest can drop the Pod count to the default of 1 on one apply. The HPA page on kubernetes.io has a migration section; read it before doing this in production. Simulation 05 does not reproduce that dip.</p></div>

<h3>10. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">argocd-repo-server</div><div class="lz-nsub">Keeps a cache of the Git repository, runs Kustomize/Helm, returns YAML.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">argocd-application-controller</div><div class="lz-nsub">Compares that YAML with the live state, records Synced/OutOfSync and Health, performs syncs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API server</div><div class="lz-nsub">Treats Argo CD like any client: authentication, authorization, admission checks.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Stores Applications, AppProjects and the applied objects.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">controller manager → scheduler → kubelet</div><div class="lz-nsub">Create ReplicaSets and Pods, place them on nodes, run containers. Argo CD does not do this for them.</div></div></div>
</div>
<p><code>argocd-server</code> serves the web UI, the <code>argocd</code> command line and webhooks. kube-proxy and CoreDNS take no part in sync decisions; they only let components reach each other and reach your app.</p>

<h3>11. What if…, and the attacker's view</h3>
<ul>
<li><strong>Git is down for an hour?</strong> Running apps keep running: Pods do not need Git. You just cannot ship changes.</li>
<li><strong>Argo CD is down?</strong> The cluster runs and Deployments still replace Pods. You lose the comparison with Git and self-heal.</li>
<li><strong>An Application is deleted?</strong> It depends on how. <code>argocd app delete</code> removes the resources too by default (cascade); <code>--cascade=false</code> removes only the form. With <code>kubectl delete</code>, resources go with it when the form carries the finalizer <code>resources-finalizer.argocd.argoproj.io</code>.</li>
<li><strong>An urgent fix at 2 a.m.?</strong> Turn off automated sync for that one app (<code>argocd app set labflow-dev --sync-policy none</code>), note it in the incident channel, fix, then put the change into Git and turn it back on (<code>argocd app set labflow-dev --sync-policy automated --self-heal --auto-prune</code>). Do not forget. If the Application is itself managed from Git, turn it off in Git, or your manual change may be overwritten (the way without the CLI is in section 8).</li>
</ul>
<p>A quick diagnosis tree:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">error, manifests cannot be generated</span><span class="lz-v">Wrong repoURL or path, no read access, Kustomize/Helm error. Run <code>kubectl kustomize</code> locally.</span></div>
<div class="lz-layer"><span class="lz-k">OutOfSync forever</span><span class="lz-v">No automated sync; the last sync failed; or another controller edits the same field. Read the diff.</span></div>
<div class="lz-layer"><span class="lz-k">Synced + Progressing/Degraded</span><span class="lz-v">Manifests match Git, the app is unwell. <code>kubectl describe</code>, events, logs.</span></div>
<div class="lz-layer"><span class="lz-k">Synced + Healthy but users still see errors</span><span class="lz-v">Shallow probe, configuration that is wrong in meaning, or data. GitOps cannot see it.</span></div>
</div>
<p><strong>The attacker's view.</strong> With GitOps, <em>whoever can merge into the config branch can deploy</em>. Argo CD also holds very broad rights in the cluster. Attackers aim at the Git repository, the Argo CD admin account and Argo CD itself. Program 07 compares the <code>default</code> project with a fenced one:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/07-mo-phong-project.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/projects/ (chỉ xét ký tự * đứng một mình)

project: default
  dev app, our repo               allow
  a stranger repo                 allow
  deploy into kube-system         allow
  repo adds a ClusterRoleBinding  allow

project: labflow
  dev app, our repo               allow
  a stranger repo                 DENY  repo not allowed
  deploy into kube-system         DENY  destination not allowed
  repo adds a ClusterRoleBinding  DENY  cluster-scoped kind not allowed</div>
<p>The simulation checks only three things (repository, destination, cluster-scoped kind); real Argo CD also has namespaced deny lists, its own RBAC and richer wildcard patterns.</p>
<p><strong>A real vulnerability: CVE-2022-24348</strong> (published 3 February 2022, severity High). Argo CD let Helm values file paths escape (path traversal), including through symbolic links in a chart. Someone able to create or update Applications could read data they were not allowed to read. Patched in 2.1.9, 2.2.4 and 2.3.0. <strong>Lesson:</strong> a deployment tool is privileged software; follow its security advisories, upgrade on a schedule, and do not let everyone create Applications.</p>
<ul>
<li>Protect the config branch: pull requests required, a reviewer, no force push.</li>
<li>One narrow AppProject per team; lock down the <code>default</code> project.</li>
<li>Do not expose the Argo CD UI to the Internet unless needed; use single sign-on (SSO) instead of a shared <code>admin</code>.</li>
</ul>

<h3>12. What cuongthai.com does by hand, and when you do NOT need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS and is deployed by a script run by hand: build on the home machine, push the image, the VPS pulls and swaps, then a smoke test. Compared with its own real incidents:</p>
<table><thead><tr><th>Real incident</th><th>What GitOps helps with</th><th>What GitOps does NOT help with</th></tr></thead><tbody>
<tr><td>3 July 2026: two deploy pipelines raced, the feed returned 500 because the schema lagged behind the image</td><td>One controller writes to the cluster, following the latest state of the branch (it does not run commits one by one); the migration goes in PreSync</td><td>The order of two releases must still be kept at the step that writes to Git: two CI pipelines can still race to write the tag. A migration that is not backward compatible still breaks things</td></tr>
<tr><td>23 September 2026: the script pushed <code>HEAD</code> at push time instead of the deployed commit</td><td>The direction is reversed: a commit is in Git before it is deployed, and Argo CD records the synced commit id</td><td>A commit not ready for release that reaches the tracked branch is still deployed</td></tr>
<tr><td>18 August 2026: wrong Dockerfile, the backend restarted endlessly, about seven minutes of 502</td><td>Rollback is one revert commit; with a rolling update and a correct readiness probe the old Pods are kept</td><td>Argo CD cannot know an image is broken before it runs, and does not roll back by itself</td></tr>
</tbody></table>
<p><strong>When you do not need it yet:</strong> one VPS, one person deploying, and a script with guards and a smoke test: Compose is enough. Argo CD needs a Kubernetes cluster and is itself several more components to feed, upgrade and secure on a 6 GB machine already carrying the app and the database. With Compose you can still borrow the GitOps spirit: compose file and image tag in Git, deploy exactly one commit, no hand edits on the server. Argo CD earns its place once you already have a cluster, several people or teams shipping changes, several environments, and a need to answer "who changed what, when".</p>
<p>For a SWP391 team project, setting up Argo CD on kind is a good way to learn, but do not make the demo depend on it if nobody in the team can debug it.</p>

<h3>How teams do it at work</h3>
<ul>
<li>The config repository is separate from source; every change goes through a pull request, and CI renders every overlay and rejects the <code>latest</code> tag.</li>
<li>Dev usually auto-syncs with <code>selfHeal</code>; production depends on the team: manual sync, or auto-sync with the approval gate on the pull request.</li>
<li>Developers may view Argo CD and logs but not <code>kubectl edit</code> production.</li>
<li>Alerts when an app stays <code>OutOfSync</code> too long or is <code>Degraded</code>.</li>
<li>The runbook says: roll back by revert, who may disable automated sync in an emergency, which data cannot be rolled back.</li>
<li>Argo CD itself is installed and upgraded from manifests in Git, with a pinned version.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher: "What is GitOps, and how is it different from running <code>kubectl apply</code> in CI?"</strong><br>Sample: the desired state lives in Git; a controller in the cluster keeps pulling, comparing and applying. CI running <code>apply</code> acts only while the pipeline runs. <em>Follow-up:</em> "Why is pulling safer?" An outside CI need not hold cluster credentials. <em>Common mistake:</em> "YAML in Git is GitOps".</p>
<p><strong>Fresher: "Can an app be Synced while users report errors?"</strong><br>Sample: yes. Sync status compares manifests, Health says whether the app is well, and neither replaces checking from the user's side. <em>Follow-up:</em> "Why is a wrong tag still Synced?" Because the cluster matches what Git says. <em>Common mistake:</em> treating the two statuses as one.</p>
<p><strong>1–2 years: "How do you roll back in a GitOps setup?"</strong><br>Sample: revert the commit in the config repository, sync, check Health and the smoke test; handle schema and data separately. <em>Follow-up:</em> "Why does <code>kubectl rollout undo</code> not stick?" Git still names the new version, so <code>selfHeal</code> reapplies it. <em>Common mistake:</em> forgetting that Argo CD's rollback is blocked while automated sync is on.</p>
<p><strong>3+ years: "How would you design permissions for many teams sharing one Argo CD?"</strong><br>Sample: one AppProject per team limiting repositories, namespaces and resource kinds; Argo CD RBAC mapped to SSO groups; branch protection; consider a separate Argo CD or cluster for production. <em>Follow-up:</em> "Why not let anyone deploy into the <code>argocd</code> namespace?" Creating objects there means creating Applications with broad rights, close to being an administrator. <em>Common mistake:</em> leaving everything in the <code>default</code> project.</p>

<h3>Full code of the remaining files</h3>
<p>Each file block states its full path just above it. Save them there and the programs run from the project directory.</p>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/base/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "labflow $APP_VERSION" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: labflow-env
          readinessProbe:
            httpGet:
              path: /
              port: http
          resources:
            requests:
              cpu: 10m
              memory: 16Mi</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/base/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/base/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_VERSION=v1</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/overlays/dev/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
resources:
  - ../../base
images:
  - name: busybox
    newTag: "1.36"</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/overlays/prod/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-prod
resources:
  - ../../base
images:
  - name: busybox
    newTag: "1.36"
replicas:
  - name: labflow-api
    count: 3</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/waves/api.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "labflow v1" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 8080</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/waves/smoke-job.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-smoke
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: smoke
          image: busybox:1.36
          command: ["sh", "-c", "wget -q -O- -T 5 http://labflow-api/"]</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/argo.mjs</code></strong></p>
<pre><code class="language-javascript">// Shared part: render manifests with the REAL kubectl kustomize and simulate a few Argo CD rules.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-7-2-gitops';
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/';
export const read = (p) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{p}&#96;, 'utf8'));
export const readAll = (p) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{p}&#96;, 'utf8')).filter(Boolean);

export function kustomize(dir) {
  const out = execFileSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  return { text: out, docs: yaml.loadAll(out).filter(Boolean) };
}

export const key = (o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;;
export const toMap = (docs) =&gt; new Map(docs.map((o) =&gt; [key(o), structuredClone(o)]));

// Compare only the fields Git declares (a cut-down version of the real diff).
export function matches(want, have) {
  if (want === null || typeof want !== 'object') return want === have;
  if (have === null || typeof have !== 'object') return false;
  return Object.entries(want).every(([k, v]) =&gt; matches(v, have[k]));
}

export function compare(desired, live) {
  const changed = [], extra = [];
  for (const [k, want] of desired) if (!live.has(k) || !matches(want, live.get(k))) changed.push(k);
  for (const [k, obj] of live) if (obj.tracked &amp;&amp; !desired.has(k)) extra.push(k);
  return { changed, extra, status: changed.length + extra.length ? 'OutOfSync' : 'Synced' };
}

export function apply(desired, live, keys) {
  for (const k of keys) live.set(k, { ...structuredClone(desired.get(k)), tracked: true });
}

// One controller loop. state remembers "which commits were already synced".
export function controller(app, revision, desired, live, state) {
  const auto = app.spec.syncPolicy?.automated;
  const diff = compare(desired, live);
  if (diff.status === 'Synced') return 'nothing to do';
  if (!auto || auto.enabled === false) return 'waits for a human (manual sync)';
  if (state.tried.has(revision) &amp;&amp; !auto.selfHeal) return 'skips: this commit was already synced once';
  if (!diff.changed.length &amp;&amp; !auto.prune) return 'skips: only deletions needed, prune is off';
  if (auto.prune &amp;&amp; !auto.allowEmpty &amp;&amp; desired.size === 0) return 'refuses: would delete everything';
  state.tried.add(revision);
  apply(desired, live, diff.changed);
  if (auto.prune) for (const k of diff.extra) live.delete(k);
  const pruned = auto.prune ? diff.extra : [];
  return &#96;syncs: apply &#36;{diff.changed.length}, delete &#36;{pruned.length}&#96;;
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/01-doc-yaml.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — read every YAML file of the lesson with js-yaml, then build both overlays with the real kubectl.
import fs from 'node:fs';
import { ROOT, readAll, kustomize } from './argo.mjs';

for (const f of fs.readdirSync(ROOT, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml') &amp;&amp; !x.startsWith('.')).sort())
  console.log(f.padEnd(44), readAll(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', '));

for (const env of ['dev', 'prod']) {
  const { docs } = kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/&#36;{env}&#96;);
  console.log(&#96;&#92;n$ kubectl kustomize repo/apps/labflow/overlays/&#36;{env}&#96;);
  for (const d of docs) {
    const extra = d.kind === 'Deployment' ? &#96;  replicas=&#36;{d.spec.replicas} image=&#36;{d.spec.template.spec.containers[0].image}&#96; : '';
    console.log(&#96;  &#36;{d.kind.padEnd(11)}&#36;{d.metadata.namespace}/&#36;{d.metadata.name}&#36;{extra}&#96;);
  }
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/02-git-su-that.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — a REAL Git repo in a temporary directory: commit, broken release, git revert; each commit rendered with kubectl kustomize.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { ROOT, kustomize } from './argo.mjs';

const tmp = &#96;&#36;{ROOT}/.tmp-git&#96;;
const overlay = &#96;&#36;{tmp}/apps/labflow/overlays/dev&#96;;
const when = '2026-12-01T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (...a) =&gt; execFileSync('git', ['-C', tmp, ...a], { encoding: 'utf8', env }).trimEnd();

function show(label) {
  const { docs } = kustomize(overlay);
  const dep = docs.find((d) =&gt; d.kind === 'Deployment');
  const cm = docs.find((d) =&gt; d.kind === 'ConfigMap');
  console.log(&#96;&#36;{label}  &#36;{git('rev-parse', '--short', 'HEAD')}  image=&#36;{dep.spec.template.spec.containers[0].image}  APP_VERSION=&#36;{cm.data.APP_VERSION}  &#36;{cm.metadata.name}&#96;);
  return kustomize(overlay).text;
}

fs.rmSync(tmp, { recursive: true, force: true });
try {
  fs.cpSync(&#96;&#36;{ROOT}/repo&#96;, tmp, { recursive: true });
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-q', '-m', 'labflow v1');
  const v1 = show('good ');

  const file = &#96;&#36;{overlay}/kustomization.yaml&#96;;
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('newTag: "1.36"', 'newTag: "1.36-typo"'));
  const base = &#96;&#36;{tmp}/apps/labflow/base/kustomization.yaml&#96;;
  fs.writeFileSync(base, fs.readFileSync(base, 'utf8').replace('APP_VERSION=v1', 'APP_VERSION=v2'));
  git('commit', '-q', '-am', 'release v2');
  show('bad  ');
  console.log('&#92;n$ git diff HEAD~1 --unified=0 (only changed lines)');
  console.log(git('diff', 'HEAD~1', '--unified=0').split('&#92;n').filter((l) =&gt; /^[+-] /.test(l)).join('&#92;n'));

  console.log('&#92;n$ git revert --no-edit HEAD');
  git('revert', '--no-edit', 'HEAD');
  const v3 = show('after');
  console.log('&#92;n$ git log --oneline');
  console.log(git('log', '--oneline'));
  console.log(&#96;&#92;nrendered output identical to the good commit: &#36;{v1 === v3}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/03-mo-phong-dong-bo.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — the same events under three sync policies. The first policy is read from argocd/app-dev.yaml.
import { HEADER, ROOT, read, kustomize, toMap, compare, controller, key } from './argo.mjs';

const fromFile = read('argocd/app-dev.yaml');
const withPolicy = (automated) =&gt; ({ spec: { syncPolicy: automated === undefined ? {} : { automated } } });
const policies = [
  ['app-dev.yaml', fromFile],
  ['automated: {}', withPolicy({})],
  ['manual', withPolicy(undefined)],
];
const c1 = toMap(kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/dev&#96;).docs);
const c2 = new Map([...c1].filter(([k]) =&gt; k !== 'Service/labflow-api')); // commit c2 removes the Service file

console.log(HEADER + 'user-guide/auto_sync/');
for (const [name, app] of policies) {
  const live = new Map();
  const state = { tried: new Set() };
  let desired = c1, rev = 'c1';
  console.log(&#96;&#92;n=== policy: &#36;{name}  &#36;{JSON.stringify(app.spec.syncPolicy?.automated ?? 'no automated block')}&#96;);
  const tick = (event) =&gt; {
    const before = compare(desired, live).status;
    const action = controller(app, rev, desired, live, state);
    const replicas = live.get('Deployment/labflow-api')?.spec.replicas ?? '-';
    console.log(&#96;&#36;{event}&#92;n    sees &#36;{before} -&gt; &#36;{action}&#96;);
    console.log(&#96;    now  &#36;{compare(desired, live).status}, replicas=&#36;{replicas}, Service=&#36;{live.has('Service/labflow-api')}&#96;);
  };
  tick('1. new commit c1');
  if (!live.size) { for (const [k, o] of c1) live.set(k, { ...structuredClone(o), tracked: true }); console.log('    (a human presses Sync)'); }
  live.get('Deployment/labflow-api').spec.replicas = 5;
  tick('2. someone runs: kubectl scale --replicas=5');
  const manual = { kind: 'ConfigMap', metadata: { name: 'debug-notes' } };
  live.set(key(manual), manual); // made by hand, not tracked by Argo CD
  tick('3. someone creates ConfigMap debug-notes by hand');
  desired = c2; rev = 'c2';
  tick('4. commit c2 removes service.yaml');
  console.log(&#96;    debug-notes still there: &#36;{live.has('ConfigMap/debug-notes')}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/04-mo-phong-quay-lui.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — the broken v2 has been synced. Try four ways back.
import { HEADER, ROOT, read, kustomize, toMap, compare, controller, apply } from './argo.mjs';

const good = toMap(kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/dev&#96;).docs);
const bad = structuredClone(good);
bad.get('Deployment/labflow-api').spec.template.spec.containers[0].image = 'busybox:1.36-typo';
const image = (m) =&gt; m.get('Deployment/labflow-api').spec.template.spec.containers[0].image;
const app = read('argocd/app-dev.yaml');
const noHeal = structuredClone(app);
noHeal.spec.syncPolicy.automated.selfHeal = false;

function broken(policy) {
  const live = new Map(), state = { tried: new Set() };
  controller(policy, 'c1', good, live, state);
  controller(policy, 'c2', bad, live, state);
  return { live, state };
}
const report = (live, desired) =&gt;
  console.log(&#96;    running image=&#36;{image(live)}  Git says=&#36;{image(desired)}  &#36;{compare(desired, live).status}&#96;);

console.log(HEADER + 'user-guide/auto_sync/');
console.log('&#92;nA. kubectl rollout undo, selfHeal: true');
let { live, state } = broken(app);
apply(good, live, ['Deployment/labflow-api']);
console.log('    right after undo:'); report(live, bad);
console.log(&#96;    next loop -&gt; &#36;{controller(app, 'c2', bad, live, state)}&#96;); report(live, bad);

console.log('&#92;nB. kubectl rollout undo, selfHeal: false');
({ live, state } = broken(noHeal));
apply(good, live, ['Deployment/labflow-api']);
console.log(&#96;    next loop -&gt; &#36;{controller(noHeal, 'c2', bad, live, state)}&#96;); report(live, bad);

console.log('&#92;nC. argocd app rollback while automated sync is on');
console.log(app.spec.syncPolicy.automated ? '    refused: rollback needs automated sync turned off first' : '    allowed');

console.log('&#92;nD. git revert (new commit c3 with the old content)');
({ live, state } = broken(app));
console.log(&#96;    next loop -&gt; &#36;{controller(app, 'c3', good, live, state)}&#96;); report(live, good);</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/05-mo-phong-hpa.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — Git says replicas: 2, the HPA wants more under load. Who wins?
import { HEADER, ROOT, kustomize } from './argo.mjs';

const dep = kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/dev&#96;).docs.find((d) =&gt; d.kind === 'Deployment');
const inGit = dep.spec.replicas;
const totalLoad = 300; // assumption: total CPU as a % of ONE Pod request
const target = 60;     // the HPA targets a 60% average
const hpa = (now) =&gt; {
  const ratio = totalLoad / now / target;
  return Math.abs(ratio - 1) &lt;= 0.1 ? now : Math.ceil(now * ratio);
};
const cases = [
  ['replicas in Git, selfHeal on', { heal: true, gitHasReplicas: true, ignore: false, respect: false }],
  ['replicas removed from Git', { heal: true, gitHasReplicas: false, ignore: false, respect: false }],
  ['ignoreDifferences only', { heal: true, gitHasReplicas: true, ignore: true, respect: false }],
  ['ignoreDifferences + RespectIgnoreDifferences', { heal: true, gitHasReplicas: true, ignore: true, respect: true }],
];
console.log(HEADER + 'user-guide/diffing/ và công thức HPA trên kubernetes.io');
console.log(&#96;Git replicas=&#36;{inGit}, total load=&#36;{totalLoad}%, target=&#36;{target}%&#96;);
for (const [name, c] of cases) {
  let replicas = inGit;
  const trace = [];
  const argo = (newCommit) =&gt; {
    const drift = c.gitHasReplicas &amp;&amp; !c.ignore &amp;&amp; replicas !== inGit;
    if ((drift &amp;&amp; c.heal) || newCommit) {
      if (c.gitHasReplicas &amp;&amp; !(c.ignore &amp;&amp; c.respect) &amp;&amp; replicas !== inGit) {
        replicas = inGit; trace.push(&#96;argo-&gt;&#36;{replicas}&#96;);
      }
    }
  };
  for (let i = 0; i &lt; 2; i++) {
    const next = hpa(replicas);
    if (next !== replicas) { replicas = next; trace.push(&#96;hpa-&gt;&#36;{replicas}&#96;); }
    argo(false);
  }
  trace.push('[new commit]');
  argo(true);
  console.log(&#96;&#92;n&#36;{name}&#92;n    &#36;{trace.join('  ')}&#92;n    end: replicas=&#36;{replicas}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/06-mo-phong-song.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — sync order: phase (PreSync, Sync, PostSync) first, then sync-wave, then name.
import fs from 'node:fs';
import { HEADER, ROOT, readAll } from './argo.mjs';

const phases = ['PreSync', 'Sync', 'PostSync'];
const docs = fs.readdirSync(&#96;&#36;{ROOT}/waves&#96;).filter((f) =&gt; f.endsWith('.yaml')).sort().flatMap((f) =&gt; readAll(&#96;waves/&#36;{f}&#96;));
const items = docs.map((d) =&gt; ({
  id: &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;,
  phase: d.metadata.annotations?.['argocd.argoproj.io/hook'] ?? 'Sync',
  wave: Number(d.metadata.annotations?.['argocd.argoproj.io/sync-wave'] ?? 0),
})).sort((a, b) =&gt; phases.indexOf(a.phase) - phases.indexOf(b.phase) || a.wave - b.wave || a.id.localeCompare(b.id));

console.log(HEADER + 'user-guide/sync-waves/');
for (const fail of [null, 'Job/labflow-migrate', 'Job/labflow-smoke']) {
  console.log(fail ? &#96;&#92;n--- &#36;{fail} fails&#96; : '&#92;n--- everything succeeds');
  for (const [i, it] of items.entries()) {
    console.log(&#96;&#36;{i + 1}. &#36;{it.phase.padEnd(9)}wave &#36;{String(it.wave).padStart(2)}  &#36;{it.id}&#36;{it.id === fail ? '  FAILED' : ''}&#96;);
    if (it.id === fail) {
      console.log(&#96;sync marked Failed; not started: &#36;{items.slice(i + 1).map((x) =&gt; x.id).join(', ') || 'nothing (Sync phase already applied)'}&#96;);
      break;
    }
  }
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/07-mo-phong-project.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — an AppProject is a fence: which repo, which destination, which cluster-scoped kinds.
import { HEADER, read } from './argo.mjs';

const mine = read('argocd/project.yaml');
// the "default" project right after install, per the Projects page
const def = { metadata: { name: 'default' }, spec: { sourceRepos: ['*'], destinations: [{ server: '*', namespace: '*' }], clusterResourceWhitelist: [{ group: '*', kind: '*' }] } };
const ok = (rule, value) =&gt; rule === '*' || rule === value;
const dev = read('argocd/app-dev.yaml');
const repo = dev.spec.source.repoURL, server = dev.spec.destination.server;
const requests = [
  ['dev app, our repo', { repo, ns: 'labflow-dev' }],
  ['a stranger repo', { repo: 'https://github.com/someone-else/tools.git', ns: 'labflow-dev' }],
  ['deploy into kube-system', { repo, ns: 'kube-system' }],
  ['repo adds a ClusterRoleBinding', { repo, ns: 'labflow-dev', cluster: { group: 'rbac.authorization.k8s.io', kind: 'ClusterRoleBinding' } }],
];
console.log(HEADER + 'user-guide/projects/ (chỉ xét ký tự * đứng một mình)');
for (const project of [def, mine]) {
  console.log(&#96;&#92;nproject: &#36;{project.metadata.name}&#96;);
  for (const [label, r] of requests) {
    const why = [];
    if (!project.spec.sourceRepos.some((x) =&gt; ok(x, r.repo))) why.push('repo not allowed');
    if (!project.spec.destinations.some((d) =&gt; ok(d.server, server) &amp;&amp; ok(d.namespace, r.ns))) why.push('destination not allowed');
    if (r.cluster &amp;&amp; !(project.spec.clusterResourceWhitelist ?? []).some((w) =&gt; ok(w.group, r.cluster.group) &amp;&amp; ok(w.kind, r.cluster.kind))) why.push('cluster-scoped kind not allowed');
    console.log(&#96;  &#36;{label.padEnd(32)}&#36;{why.length ? 'DENY  ' + why.join(', ') : 'allow'}&#96;);
  }
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-git-su-that.mjs</code>. Before running, guess how many lines <code>git log</code> has after the rollback.</li>
<li>In <code>argocd/app-dev.yaml</code> change <code>selfHeal: true</code> to <code>false</code>, guess, then run <code>03-mo-phong-dong-bo.mjs</code>. Restore <code>true</code>.</li>
<li>In <code>waves/migrate-job.yaml</code> change <code>hook: PreSync</code> to <code>hook: PostSync</code>, run <code>06-mo-phong-song.mjs</code> and say why this is a bad idea. Restore <code>PreSync</code>.</li>
<li>In <code>argocd/project.yaml</code> add a <code>kube-system</code> destination and run <code>07-mo-phong-project.mjs</code>. Then remove it.</li>
<li>If you have a cluster, do sections 4 and 8.</li>
</ol>
<p><strong>Done when:</strong> step 1 shows three log lines and the <code>identical ... true</code> line; in step 2 event 2 of the first block prints <code>skips: this commit was already synced once</code> and <code>replicas=5</code>; in step 3 the migration Job comes after the Deployment; in step 4 the <code>deploy into kube-system</code> line of the <code>labflow</code> project becomes <code>allow</code>. The chapter project milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-5-lab">lesson 7.5</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">GitOps</span><span class="v">Git records the desired state; a controller pulls and reconciles it.</span></div>
<div class="kv"><span class="k">drift</span><span class="v">The cluster differs from what is written down.</span></div>
<div class="kv"><span class="k">Application</span><span class="v">The Git source and cluster destination of one app.</span></div>
<div class="kv"><span class="k">sync</span><span class="v">Move the cluster to the state recorded in Git.</span></div>
<div class="kv"><span class="k">prune</span><span class="v">Delete from the cluster what was removed from Git.</span></div>
<div class="kv"><span class="k">self-heal</span><span class="v">Sync again when the cluster was edited by hand.</span></div>
<div class="kv"><span class="k">sync wave</span><span class="v">An order number within a phase.</span></div>
<div class="kv"><span class="k">AppProject</span><span class="v">Limits on repositories, destinations and resource kinds.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>GitOps puts the desired state in Git and lets a controller in the cluster pull, compare and apply it.</li>
<li>Sync status answers "does the cluster match Git", Health answers "is the app well"; read both.</li>
<li><code>automated</code>, <code>prune</code> and <code>selfHeal</code> are three separate decisions, and the last two are off by default.</li>
<li>The standard rollback is <code>git revert</code>; it does not roll back data.</li>
<li>One field should have one owner: with an HPA, do not write <code>replicas</code> in Git.</li>
<li>The right to merge into the config repository is the right to deploy, so protect the repository, the projects and Argo CD itself.</li>
</ul>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automated Sync Policy</span><span class="lc-sub">The exact rules of automated, prune, selfHeal and retry.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Best Practices</span><span class="lc-sub">Separate config repository, immutable manifests, room for the HPA.</span></span>
</a>
<a class="link-card" href="https://opengitops.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenGitOps — the four principles</span><span class="lc-sub">A tool-independent definition of GitOps.</span></span>
</a>
<a class="link-card" href="https://github.com/argoproj/argo-cd/security/advisories/GHSA-63qx-x74g-jcr7" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Security advisory CVE-2022-24348</span><span class="lc-sub">Path traversal through Helm values files in Argo CD: impact and patches.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · GitOps với Argo CD</span>
<h2>Với GitOps, bạn sửa Git, còn một bộ điều khiển trong cụm làm cho cụm giống Git</h2>
<p class="lead">Ai đã đổi gì trên production, và bản đang chạy có đúng với bản trong Git không? Học xong, bạn khai được một Application của Argo CD, đoán đúng lúc nào nó tự đồng bộ, tự sửa hay xoá, và quay lui mà không bị nó ghi đè.</p>
<p>Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code> và <code>git</code>. Các chương trình trong bài chạy <em>không cần cụm</em>. Phần cài Argo CD cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Kết quả in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1, git 2.51.1). Bản kubectl này đã hết hỗ trợ; trên máy bạn hãy dùng bản còn hỗ trợ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: <code>git revert</code> chỉ cứu được khi thứ hỏng là mã hoặc cấu hình, còn thay đổi schema (cấu trúc bảng) phải làm theo kiểu mở rộng trước, thu hẹp sau. Bài này không giảng lại hai ý đó. Bài này hỏi: khi một bộ điều khiển trong cụm tự đồng bộ theo Git, thì quay lui khác đi thế nào.</p></div>

<h3>1. Vấn đề: cụm và Git lệch nhau mà không ai biết</h3>
<p>Từ chương 1 tới giờ, bạn đưa thay đổi lên cụm bằng <code>kubectl apply</code> gõ tay. Một người thì ổn. Cả đội thì sinh ra ba câu hỏi khó trả lời:</p>
<ul>
<li>Tệp trên máy ai mới là bản đang chạy?</li>
<li>Đêm qua có người <code>kubectl edit</code> để chữa cháy. Sáng nay người khác <code>apply</code> tệp cũ. Bản chữa cháy biến mất.</li>
<li>Muốn dựng lại cụm từ đầu thì áp những tệp nào, theo thứ tự nào?</li>
</ul>
<p>Độ lệch giữa “cái đã ghi” và “cái đang chạy” gọi là <strong>drift</strong> (trôi cấu hình). <strong>GitOps</strong> (vận hành lấy Git làm gốc) là cách làm: mọi thứ muốn có trên cụm được ghi trong Git, và một chương trình tự kéo về, so sánh, áp lên.</p>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn có một cuốn sổ quy định gốc ở trụ sở. Mỗi chi nhánh có một người giám sát. Người đó đọc sổ, nhìn quán, và báo “lệch” khi quán khác sổ. Muốn đổi thực đơn thì sửa sổ, không dặn miệng đầu bếp.</p>
<p>Nhóm OpenGitOps nêu bốn nguyên tắc. Đọc bằng tiếng người:</p>
<table><thead><tr><th>Nguyên tắc</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td>Declarative (khai báo)</td><td>Ghi <em>trạng thái muốn có</em>, không ghi danh sách lệnh phải chạy</td></tr>
<tr><td>Versioned and Immutable (có phiên bản, không sửa lén)</td><td>Giữ đủ lịch sử; bản cũ không bị đổi nội dung</td></tr>
<tr><td>Pulled Automatically (tự kéo về)</td><td>Phần mềm đại diện tự lấy trạng thái muốn có từ nguồn</td></tr>
<tr><td>Continuously Reconciled (điều hoà liên tục)</td><td>Luôn nhìn trạng thái thật và cố đưa nó về đúng</td></tr>
</tbody></table>
<p>Ý cuối bạn đã gặp: <strong>vòng điều hoà</strong> của Deployment ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>. GitOps đặt thêm một vòng nữa ở tầng trên: so Git với cụm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · người</span><span class="lz-t">pull request vào Git</span><span class="lz-d">Sửa YAML, đồng đội duyệt, rồi trộn (merge).</span></div>
<div class="lz-step"><span class="lz-k">2 · Argo CD</span><span class="lz-t">kéo Git, dựng manifest</span><span class="lz-d">Đọc kho, chạy Kustomize hoặc Helm để ra YAML thường.</span></div>
<div class="lz-step"><span class="lz-k">3 · Argo CD</span><span class="lz-t">so với cụm</span><span class="lz-d">Giống thì Synced, khác thì OutOfSync.</span></div>
<div class="lz-step"><span class="lz-k">4 · đồng bộ</span><span class="lz-t">áp lên API server</span><span class="lz-d">Tự động hoặc chờ người bấm, tuỳ chính sách.</span></div>
<div class="lz-step"><span class="lz-k">5 · cụm</span><span class="lz-t">Deployment cuộn Pod</span><span class="lz-d">Phần này giống hệt chương 2.</span></div>
</div>
<p><strong>Argo CD</strong> là công cụ GitOps chạy <em>bên trong</em> cụm. Dự án Argo là dự án đã “tốt nghiệp” (graduated) của CNCF từ 06/12/2022. Công cụ khác cùng loại là Flux; bài này chỉ dùng Argo CD. Cách “CI đẩy vào cụm” so với “cụm tự kéo” được bàn kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">bài 7.3</a>.</p>

<h3>2. Git là nguồn sự thật: kho cấu hình trông thế nào</h3>
<p><strong>Nguồn sự thật</strong> (source of truth) nghĩa là: khi cụm và Git cãi nhau, Git đúng. Tài liệu Argo CD khuyên để manifest ở <em>một kho riêng</em>, tách khỏi kho mã nguồn: đổi số bản sao không phải build lại app, lịch sử sạch, và chia quyền được.</p>
<p>Kho của bài dùng Kustomize như <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>. App vẫn là máy chủ tí hon bằng busybox, trả về chữ <code>labflow v1</code>.</p>
<pre><code class="language-text">chay/k8s-7-2-gitops/
  repo/                      (nội dung bạn đưa lên kho Git riêng)
    apps/labflow/base/       deployment.yaml  service.yaml  kustomization.yaml
    apps/labflow/overlays/   dev/kustomization.yaml  prod/kustomization.yaml
  argocd/                    project.yaml  app-dev.yaml  app-prod.yaml
  waves/                     settings.yaml  migrate-job.yaml  api.yaml  smoke-job.yaml
  argo.mjs  01-…07-*.mjs</code></pre>
<p>Mọi tệp được in đầy đủ ở mục “Mã đầy đủ” gần cuối bài. Chương trình 01 đọc lại từng YAML rồi dựng hai môi trường bằng <code>kubectl kustomize</code> thật:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/01-doc-yaml.mjs</code></pre>
<div class="out">argocd/app-dev.yaml                          Application/labflow-dev
argocd/app-prod.yaml                         Application/labflow-prod
argocd/project.yaml                          AppProject/labflow
repo/apps/labflow/base/deployment.yaml       Deployment/labflow-api
repo/apps/labflow/base/kustomization.yaml    Kustomization/-
repo/apps/labflow/base/service.yaml          Service/labflow-api
repo/apps/labflow/overlays/dev/kustomization.yaml Kustomization/-
repo/apps/labflow/overlays/prod/kustomization.yaml Kustomization/-
waves/api.yaml                               Deployment/labflow-api, Service/labflow-api
waves/migrate-job.yaml                       Job/labflow-migrate
waves/settings.yaml                          ConfigMap/labflow-settings
waves/smoke-job.yaml                         Job/labflow-smoke

$ kubectl kustomize repo/apps/labflow/overlays/dev
  ConfigMap  labflow-dev/labflow-env-58cm6htc42
  Service    labflow-dev/labflow-api
  Deployment labflow-dev/labflow-api  replicas=2 image=busybox:1.36

$ kubectl kustomize repo/apps/labflow/overlays/prod
  ConfigMap  labflow-prod/labflow-env-58cm6htc42
  Service    labflow-prod/labflow-api
  Deployment labflow-prod/labflow-api  replicas=3 image=busybox:1.36</div>
<p>Argo CD làm đúng việc này ở phía nó: lấy một commit, một thư mục (<code>path</code>), dựng ra YAML. Thấy <code>kustomization.yaml</code> thì nó dùng Kustomize.</p>
<ul>
<li><strong>Ghim ảnh bằng tag bất biến hoặc digest</strong> (mã băm nội dung ảnh). Tag trong Git là “bản đang muốn chạy”.</li>
<li><strong>Ghim cả phần kéo từ nơi khác.</strong> Base lấy từ kho ngoài phải trỏ tag hoặc commit, nếu không cùng một commit của bạn hôm sau lại dựng ra thứ khác.</li>
<li><strong>Không có mật khẩu dạng thường trong kho.</strong> Dùng Sealed Secrets hoặc External Secrets ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>. Secret chỉ mã hoá base64 thì ai đọc được kho là đọc được.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đẩy ảnh mới đè lên tag cũ rồi đợi Argo CD triển khai.</strong> Bạn build lại và đẩy <code>labflow-api:latest</code>. Git không đổi một chữ nào, nên Argo CD thấy <code>Synced</code> và không làm gì. Pod đang chạy vẫn là ảnh cũ, còn Pod mới sinh ra sau đó có thể lấy ảnh mới: hai phiên bản lẫn lộn. Tránh: mỗi bản một tag riêng (ví dụ theo mã commit), và đổi tag đó trong Git.</p></div>

<h3>3. Application và AppProject: hai tờ phiếu bạn nộp cho Argo CD</h3>
<p>Argo CD thêm vào cụm các loại đối tượng mới bằng <strong>CRD</strong> (Custom Resource Definition — khai báo loại đối tượng tự định nghĩa). Quan trọng nhất là <strong>Application</strong>: “lấy thư mục này trong Git, đưa vào namespace kia”.</p>
<p><strong><code>chay/k8s-7-2-gitops/argocd/app-dev.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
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
    namespace: labflow-dev
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<table><thead><tr><th>Trường</th><th>Trả lời câu hỏi</th></tr></thead><tbody>
<tr><td><code>metadata.namespace: argocd</code></td><td>Phiếu nằm ở đâu (cùng chỗ Argo CD được cài)</td></tr>
<tr><td><code>spec.project</code></td><td>Phiếu chịu hàng rào của dự án nào</td></tr>
<tr><td><code>source.repoURL</code></td><td>Kho Git nào. Thay <code>YOUR-NAME</code> bằng tài khoản của bạn</td></tr>
<tr><td><code>source.targetRevision</code></td><td>Nhánh, tag hoặc commit nào</td></tr>
<tr><td><code>source.path</code></td><td>Thư mục nào trong kho</td></tr>
<tr><td><code>destination.server</code></td><td>Cụm nào. <code>https://kubernetes.default.svc</code> là chính cụm Argo CD đang chạy</td></tr>
<tr><td><code>destination.namespace</code></td><td>Namespace mặc định để đặt đối tượng</td></tr>
<tr><td><code>syncPolicy.automated</code></td><td>Có tự đồng bộ không (mục 6)</td></tr>
<tr><td><code>CreateNamespace=true</code></td><td>Chưa có namespace đích thì tạo; không có tuỳ chọn này thì đồng bộ lỗi</td></tr>
</tbody></table>
<p>Production dùng cùng kho, khác thư mục, và <strong>không</strong> có khối <code>automated</code>: có người bấm đồng bộ. Chuyện dev → staging → prod và ai duyệt để dành cho <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">bài 7.4</a>.</p>
<p><strong><code>chay/k8s-7-2-gitops/argocd/app-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  project: labflow
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-prod
  syncPolicy:
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><strong>AppProject</strong> (dự án) là hàng rào quanh các Application: được đọc kho nào, được đưa vào đâu, được tạo loại đối tượng cấp cụm nào.</p>
<p><strong><code>chay/k8s-7-2-gitops/argocd/project.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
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
      kind: Namespace</code></pre>
<p>Dự án tên <code>default</code> có sẵn khi cài và <em>cho phép mọi kho, mọi cụm, mọi loại</em>. Tiện để học, nguy hiểm để dùng thật. Mục 11 cho bạn thấy khác biệt.</p>

<h3>4. Cài Argo CD lên kind và tạo Application đầu tiên</h3>
<p>Kiểm ngữ cảnh trước, rồi cài theo trang Getting Started:</p>
<pre><code class="language-bash">kubectl config current-context
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl -n argocd get pods
kubectl -n argocd rollout status deployment/argocd-server --timeout=300s
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
<span class="tok-comment"># lệnh dưới chiếm luôn cửa sổ này: để nó chạy, mở terminal thứ hai cho các lệnh sau</span>
kubectl port-forward svc/argocd-server -n argocd 18080:443</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ngữ cảnh bắt đầu bằng <code>kind-</code>; các Pod trong namespace <code>argocd</code> lần lượt lên <code>Running</code> với READY đủ; lệnh <code>base64 -d</code> in mật khẩu ban đầu của tài khoản <code>admin</code> (lại là minh chứng Secret chỉ là base64); mở <code>https://localhost:18080</code>, trình duyệt cảnh báo chứng chỉ tự ký. Bài dùng cổng 18080 vì cụm của bài 0.1 đã chiếm 8080. <strong>Đạt khi:</strong> đăng nhập được vào giao diện web. Sau đó đổi mật khẩu và xoá Secret <code>argocd-initial-admin-secret</code>.</p></div>
<p>URL có chữ <code>stable</code> là bản ổn định tại lúc bạn chạy. Ở công ty, ghim đúng số phiên bản trong URL để hai lần cài ra cùng một thứ.</p>
<p>Tiếp theo, đưa <em>nội dung</em> thư mục <code>repo/</code> lên một kho GitHub của bạn tên <code>labflow-gitops</code> (thư mục <code>apps</code> nằm ở gốc kho). Kho công khai là dễ nhất để học, và vì công khai nên tuyệt đối không có bí mật. Sửa <code>YOUR-NAME</code> trong ba tệp ở <code>argocd/</code> rồi:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-7-2-gitops/argocd/project.yaml
kubectl apply -f chay/k8s-7-2-gitops/argocd/app-dev.yaml
kubectl -n argocd get application labflow-dev -o jsonpath="{.status.sync.status} {.status.health.status} {.status.sync.revision}"; echo
kubectl -n labflow-dev get deployment,service,configmap</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau một lúc, lệnh jsonpath in <code>Synced</code>, rồi <code>Healthy</code> (trước đó có thể là <code>Progressing</code>) và mã commit đầy đủ; namespace <code>labflow-dev</code> được tạo, có Deployment READY 2/2, Service và một ConfigMap tên <code>labflow-env-</code> kèm hậu tố băm. <strong>Đạt khi:</strong> mã commit in ra trùng với <code>git rev-parse HEAD</code> trong kho cấu hình của bạn.</p></div>
<p>Đây là hai lần <code>apply</code> tay <em>cuối cùng</em> cho app này: nộp phiếu. Từ giờ muốn đổi app thì sửa Git. Nếu kho riêng tư, Argo CD cần thông tin đăng nhập, thêm bằng <code>argocd repo add</code> hoặc giao diện web; đừng viết token vào tệp YAML trong Git.</p>
<div class="callout warn"><p><strong>Lệnh <code>argocd</code> là một CLI (công cụ dòng lệnh) riêng.</strong> Các bước cài ở trên chỉ đưa Argo CD vào cụm, chưa cài gì lên máy bạn, nên gõ <code>argocd</code> lúc này sẽ gặp <code>command not found</code>. Cài theo trang Getting Started (macOS, Linux, WSL có Homebrew: <code>brew install argocd</code>; cách khác: tải từ trang releases của dự án). Rồi giữ port-forward đang chạy và đăng nhập ở terminal thứ hai bằng tài khoản <code>admin</code>:</p></div>
<pre><code class="language-bash">brew install argocd
argocd login localhost:18080 --insecure</code></pre>
<p><code>--insecure</code> bỏ qua việc kiểm chứng chỉ tự ký: chỉ chấp nhận với cụm học trên máy mình. Bài cần CLI này cho <code>argocd repo add</code> (mục 4), <code>argocd app rollback</code> và <code>argocd app set</code> (mục 8, 11), <code>argocd app delete</code> (mục 11). Đường chính của bài (nộp Application, quay lui bằng <code>git revert</code>) không cần nó.</p>

<h3>5. Đồng bộ: hai câu hỏi khác nhau, hai cột trạng thái</h3>
<p>Trong Argo CD, <strong>target state</strong> (trạng thái đích) là thứ ghi trong Git, <strong>live state</strong> (trạng thái sống) là thứ đang ở cụm. <strong>Refresh</strong> (làm mới) là đọc Git rồi so. <strong>Sync</strong> (đồng bộ) là làm cho cụm đi tới trạng thái đích.</p>
<table><thead><tr><th>Câu hỏi</th><th>Cột</th><th>Giá trị hay gặp</th></tr></thead><tbody>
<tr><td>Cụm có giống Git không?</td><td>Sync status</td><td><code>Synced</code>, <code>OutOfSync</code></td></tr>
<tr><td>App có đang chạy khoẻ không?</td><td>Health</td><td><code>Healthy</code>, <code>Progressing</code> (đang lên), <code>Degraded</code> (hỏng), <code>Suspended</code> (đang tạm dừng), <code>Missing</code> (thiếu), <code>Unknown</code> (không rõ)</td></tr>
</tbody></table>
<p>Hai cột này độc lập. Tag ảnh gõ sai được đồng bộ đúng y như Git viết: <code>Synced</code>, nhưng Pod không kéo được ảnh. Health ở <code>Progressing</code>, và khi Deployment quá hạn <code>progressDeadlineSeconds</code> (mặc định 600 giây) thì chuyển sang <code>Degraded</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy “Synced” liền báo “đã deploy xong”.</strong> <code>Synced</code> chỉ nói manifest đã khớp. Phải thấy cả <code>Healthy</code>, và một phép thử gọi vào app thật. Cảnh báo giám sát nên đặt trên cả hai cột.</p></div>
<p><strong>Bao lâu thì Argo CD thấy commit mới?</strong> Mặc định nó hỏi Git theo chu kỳ 120 giây cộng tối đa 60 giây ngẫu nhiên, tức tối đa 3 phút (khoá <code>timeout.reconciliation</code> trong ConfigMap <code>argocd-cm</code>). Muốn nhanh hơn thì cấu hình webhook (Git gọi báo Argo CD) hoặc bấm Refresh. Vừa push mà chưa thấy gì thì chưa phải là hỏng.</p>

<h3>6. automated, prune, selfHeal: ba công tắc khác nhau</h3>
<table><thead><tr><th>Công tắc</th><th>Bật thì</th><th>Mặc định</th></tr></thead><tbody>
<tr><td><code>automated: {}</code></td><td>Có commit mới làm app OutOfSync thì tự đồng bộ</td><td>không có khối này: chờ người bấm</td></tr>
<tr><td><code>prune: true</code> (tỉa)</td><td>Đối tượng bị xoá khỏi Git cũng bị xoá khỏi cụm</td><td>tắt</td></tr>
<tr><td><code>selfHeal: true</code> (tự chữa)</td><td>Cụm bị sửa tay lệch Git thì đồng bộ lại</td><td>tắt</td></tr>
<tr><td><code>allowEmpty: true</code></td><td>Cho phép tỉa tới mức app không còn đối tượng nào</td><td>tắt (chốt an toàn)</td></tr>
</tbody></table>
<p>Hai luật hay bị bỏ sót (trang Automated Sync):</p>
<ul>
<li>Mỗi cặp “commit + tham số” chỉ được tự đồng bộ <em>một lần</em>, trừ khi bật <code>selfHeal</code>.</li>
<li>Nếu lần đồng bộ đó <em>thất bại</em>, Argo CD không tự thử lại cùng commit. Muốn thử lại phải khai <code>syncPolicy.retry</code>, bấm tay, hoặc đẩy commit mới.</li>
</ul>
<p>Chương trình 03 chạy cùng bốn sự kiện qua ba chính sách. Chính sách đầu đọc từ chính <code>argocd/app-dev.yaml</code>: sửa tệp, chạy lại, kết quả đổi.</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/03-mo-phong-dong-bo.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/

=== policy: app-dev.yaml  {"prune":true,"selfHeal":true}
1. new commit c1
    sees OutOfSync -&gt; syncs: apply 3, delete 0
    now  Synced, replicas=2, Service=true
2. someone runs: kubectl scale --replicas=5
    sees OutOfSync -&gt; syncs: apply 1, delete 0
    now  Synced, replicas=2, Service=true
3. someone creates ConfigMap debug-notes by hand
    sees Synced -&gt; nothing to do
    now  Synced, replicas=2, Service=true
4. commit c2 removes service.yaml
    sees OutOfSync -&gt; syncs: apply 0, delete 1
    now  Synced, replicas=2, Service=false
    debug-notes still there: true

=== policy: automated: {}  {}
1. new commit c1
    sees OutOfSync -&gt; syncs: apply 3, delete 0
    now  Synced, replicas=2, Service=true
2. someone runs: kubectl scale --replicas=5
    sees OutOfSync -&gt; skips: this commit was already synced once
    now  OutOfSync, replicas=5, Service=true
3. someone creates ConfigMap debug-notes by hand
    sees OutOfSync -&gt; skips: this commit was already synced once
    now  OutOfSync, replicas=5, Service=true
4. commit c2 removes service.yaml
    sees OutOfSync -&gt; syncs: apply 1, delete 0
    now  OutOfSync, replicas=2, Service=true
    debug-notes still there: true

=== policy: manual  "no automated block"
1. new commit c1
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=-, Service=false
    (a human presses Sync)
2. someone runs: kubectl scale --replicas=5
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=5, Service=true
3. someone creates ConfigMap debug-notes by hand
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=5, Service=true
4. commit c2 removes service.yaml
    sees OutOfSync -&gt; waits for a human (manual sync)
    now  OutOfSync, replicas=5, Service=true
    debug-notes still there: true</div>
<p>Đọc ba khối:</p>
<ul>
<li><strong>app-dev.yaml</strong> (đủ công tắc): <code>kubectl scale</code> lên 5 bị đưa về 2; Service bị xoá khỏi Git thì bị xoá khỏi cụm.</li>
<li><strong><code>automated: {}</code></strong>: sửa tay <em>được giữ nguyên</em>, app đứng ở <code>OutOfSync</code>. Commit mới đè lại số bản sao, nhưng Service vẫn còn vì <code>prune</code> tắt.</li>
<li><strong>manual</strong>: Argo CD chỉ báo lệch.</li>
</ul>
<p>Ở cả ba, ConfigMap <code>debug-notes</code> tạo tay không bị đụng tới. Argo CD chỉ quản đối tượng nó theo dõi, mặc định đánh dấu bằng annotation <code>argocd.argoproj.io/tracking-id</code>. Vậy GitOps <em>không</em> phải máy dò mọi thứ lạ trong cụm: kẻ tạo thêm một Pod mới tinh thì theo mặc định không hiện trong app của bạn.</p>
<p>Mô phỏng giữ ba luật: một lần cho mỗi commit nếu không <code>selfHeal</code>, không xoá nếu không <code>prune</code>, chặn tỉa về rỗng. Nó bỏ qua: phép so sánh thật (chỉ so trường Git có khai), khoảng nghỉ trước khi tự chữa (mặc định 5 giây), retry, và đồng bộ thất bại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>prune</code> rồi đổi tên hoặc dời tệp mà không xem diff.</strong> Với <code>prune</code>, “không còn trong Git” nghĩa là “xoá”. Đổi <code>metadata.name</code> của một đối tượng là xoá cái cũ, tạo cái mới. Với PVC (phiếu thuê ổ đĩa), xoá có thể kéo theo mất dữ liệu. Bảo vệ đối tượng quý bằng annotation <code>argocd.argoproj.io/sync-options: Prune=false</code> (không bao giờ tỉa) hoặc <code>Prune=confirm</code> (phải có người xác nhận).</p></div>

<h3>7. Thứ tự đồng bộ: hook và sync wave</h3>
<p>Migration (đổi cấu trúc CSDL) phải xong trước khi code mới chạy. Argo CD chia một lần đồng bộ thành các pha: <code>PreSync</code>, <code>Sync</code>, <code>PostSync</code>. <strong>Hook</strong> (móc) là đối tượng được gắn vào một pha. Trong mỗi pha, <strong>sync wave</strong> (đợt sóng) quyết định thứ tự: số nhỏ đi trước, mặc định 0, được phép âm.</p>
<p><strong><code>chay/k8s-7-2-gitops/waves/migrate-job.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo migrate schema"]</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/waves/settings.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-settings
  annotations:
    argocd.argoproj.io/sync-wave: "-1"
data:
  BOOKING_ENABLED: "true"</code></pre>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/06-mo-phong-song.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/

--- everything succeeds
1. PreSync  wave  0  Job/labflow-migrate
2. Sync     wave -1  ConfigMap/labflow-settings
3. Sync     wave  0  Deployment/labflow-api
4. Sync     wave  0  Service/labflow-api
5. PostSync wave  0  Job/labflow-smoke

--- Job/labflow-migrate fails
1. PreSync  wave  0  Job/labflow-migrate  FAILED
sync marked Failed; not started: ConfigMap/labflow-settings, Deployment/labflow-api, Service/labflow-api, Job/labflow-smoke

--- Job/labflow-smoke fails
1. PreSync  wave  0  Job/labflow-migrate
2. Sync     wave -1  ConfigMap/labflow-settings
3. Sync     wave  0  Deployment/labflow-api
4. Sync     wave  0  Service/labflow-api
5. PostSync wave  0  Job/labflow-smoke  FAILED
sync marked Failed; not started: nothing (Sync phase already applied)</div>
<ul>
<li><strong>Pha thắng wave.</strong> ConfigMap ở wave -1 vẫn đi <em>sau</em> Job PreSync wave 0. Job migrate mà cần ConfigMap đó thì lần cài đầu sẽ hỏng.</li>
<li>PreSync hỏng thì Deployment mới không được áp: bản cũ chạy tiếp.</li>
<li>PostSync hỏng thì bản mới <em>đã lên rồi</em>. Argo CD ghi lần đồng bộ là thất bại, nhưng không tự quay lui.</li>
</ul>
<p>Mô phỏng chỉ sắp theo pha, wave rồi tên; Argo CD thật còn có thứ tự theo loại đối tượng (ví dụ Namespace đi trước), và chờ đợt trước khoẻ rồi mới sang đợt sau.</p>
<p><strong>Còn chart Helm thì sao?</strong> Argo CD chỉ dùng <code>helm template</code> để dựng YAML; vòng đời do Argo CD lo, không phải Helm. Hệ quả: <code>helm list</code> không thấy app, <code>helm rollback</code> không dùng được. Hook của Helm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a> được đổi sang hook Argo CD (ví dụ <code>pre-install</code> và <code>pre-upgrade</code> thành <code>PreSync</code>). Tài liệu cũng ghi từ Argo CD 3.5, Helm dùng để dựng là bản 4.</p>

<h3>8. Quay lui: sửa sổ gốc, không sửa quán</h3>
<p><strong>Quay lui</strong> (rollback) trong GitOps chuẩn là <code>git revert</code>: tạo một commit <em>mới</em> có nội dung đảo ngược commit hỏng. Chương trình 02 dùng một kho Git thật trong thư mục tạm, và dựng từng commit bằng <code>kubectl kustomize</code>:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/02-git-su-that.mjs</code></pre>
<div class="out">good   a2d42d6  image=busybox:1.36  APP_VERSION=v1  labflow-env-58cm6htc42
bad    88f2b73  image=busybox:1.36-typo  APP_VERSION=v2  labflow-env-9mtk7h9tbk

$ git diff HEAD~1 --unified=0 (only changed lines)
-      - APP_VERSION=v1
+      - APP_VERSION=v2
-    newTag: "1.36"
+    newTag: "1.36-typo"

$ git revert --no-edit HEAD
after  87e4fbd  image=busybox:1.36  APP_VERSION=v1  labflow-env-58cm6htc42

$ git log --oneline
87e4fbd Revert "release v2"
88f2b73 release v2
a2d42d6 labflow v1

rendered output identical to the good commit: true</div>
<p>Ba điều nên nhìn:</p>
<ul>
<li>Lịch sử có ba dòng, bản hỏng không bị xoá. Ba tuần sau vẫn biết chuyện gì xảy ra.</li>
<li>Bản dựng sau revert <em>giống hệt</em> bản tốt, kể cả tên ConfigMap có hậu tố băm.</li>
<li>Mã commit trên máy bạn sẽ giống nếu tệp giống từng ký tự, vì chương trình cố định tác giả và giờ.</li>
</ul>
<p>Đừng “quay lui” bằng <code>git reset --hard</code> rồi push ép (force): lịch sử mất, và người khác đang giữ commit đó có thể đẩy nó lên lại.</p>
<p>Còn các đường tắt quen tay? Chương trình 04:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/04-mo-phong-quay-lui.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/

A. kubectl rollout undo, selfHeal: true
    right after undo:
    running image=busybox:1.36  Git says=busybox:1.36-typo  OutOfSync
    next loop -&gt; syncs: apply 1, delete 0
    running image=busybox:1.36-typo  Git says=busybox:1.36-typo  Synced

B. kubectl rollout undo, selfHeal: false
    next loop -&gt; skips: this commit was already synced once
    running image=busybox:1.36  Git says=busybox:1.36-typo  OutOfSync

C. argocd app rollback while automated sync is on
    refused: rollback needs automated sync turned off first

D. git revert (new commit c3 with the old content)
    next loop -&gt; syncs: apply 1, delete 0
    running image=busybox:1.36  Git says=busybox:1.36  Synced</div>
<table><thead><tr><th>Cách</th><th>Khi nào dùng được</th><th>Còn nợ gì</th></tr></thead><tbody>
<tr><td><code>git revert</code> + đồng bộ</td><td>Luôn là đường chính</td><td>Chờ chu kỳ hỏi Git hoặc bấm Refresh; app đồng bộ tay thì còn phải bấm Sync</td></tr>
<tr><td><code>argocd app rollback</code> (hoặc nút trong History)</td><td>Chỉ khi <em>tắt</em> tự đồng bộ (cách tắt ở ngay dưới bảng)</td><td>Git vẫn ghi bản hỏng, app thành <code>OutOfSync</code>; lần đồng bộ sau đưa bản hỏng trở lại</td></tr>
<tr><td><code>kubectl rollout undo</code></td><td>Không nên với app do Argo CD quản</td><td><code>selfHeal</code> ghi đè; không có <code>selfHeal</code> thì Git và cụm nói hai chuyện khác nhau</td></tr>
</tbody></table>
<p><code>kubectl rollout undo</code> còn một rủi ro: nó chỉ đưa Pod template về cũ. Nếu <code>prune</code> đã xoá ConfigMap băm cũ, Pod cũ trỏ tới một ConfigMap không còn. <code>git revert</code> dựng lại cả ConfigMap lẫn Deployment.</p>
<h4>Tắt và bật lại tự đồng bộ</h4>
<p>Đây là thao tác bạn cần khi có sự cố: trước <code>argocd app rollback</code>, hoặc trước khi sửa tay (mục 11). Cần CLI đã đăng nhập (mục 4).</p>
<pre><code class="language-bash"><span class="tok-comment"># tắt tự đồng bộ của riêng app này</span>
argocd app set labflow-dev --sync-policy none
<span class="tok-comment"># bật lại sau khi Git đã đúng</span>
argocd app set labflow-dev --sync-policy automated --self-heal --auto-prune</code></pre>
<p>Không có CLI thì sửa chính Application: xoá cả khối <code>syncPolicy.automated</code> (gồm <code>prune</code>, <code>selfHeal</code>) trong <code>argocd/app-dev.yaml</code>, giữ <code>syncOptions</code>, rồi <code>kubectl apply -f chay/k8s-7-2-gitops/argocd/app-dev.yaml</code>. Bật lại: trả khối đó về và <code>apply</code> lần nữa.</p>
<div class="callout warn"><p><strong>Ai đang giữ bản gốc của Application?</strong> Nếu chính Application cũng được quản bằng Git (một Application khác đồng bộ nó, kiểu “app of apps”), phải tắt trong Git; thay đổi tay có thể bị ghi đè, tự đồng bộ bật lại giữa lúc bạn đang chữa cháy. Application do ApplicationSet sinh ra thì sửa ở ApplicationSet. Trong bài này bạn nộp tệp bằng tay, nên lệnh trên có hiệu lực cho tới khi ai đó <code>apply</code> lại tệp còn khối <code>automated</code>.</p></div>
<div class="callout danger"><p><strong>Không quay lui được dữ liệu.</strong> <code>git revert</code> đưa YAML về cũ. Cột bảng đã xoá, hàng đã sửa, email đã gửi thì vẫn thế. Revert một commit chỉ đổi tag ảnh không hề chạy “migration ngược”.</p></div>
<p>Trên kind của bạn, diễn tập đúng cảnh này trong kho cấu hình:</p>
<pre><code class="language-bash">sed -i.bak 's/newTag: "1.36"/newTag: "1.36-typo"/' apps/labflow/overlays/dev/kustomization.yaml &amp;&amp; rm apps/labflow/overlays/dev/kustomization.yaml.bak
git commit -am "release v2" &amp;&amp; git push
<span class="tok-comment"># chờ Argo CD thấy commit (hoặc bấm Refresh), xem Pod rồi mới gõ tiếp</span>
kubectl -n labflow-dev get pods
git revert --no-edit HEAD &amp;&amp; git push
<span class="tok-comment"># bấm Refresh hoặc chờ tới khi Synced Healthy rồi mới gõ tiếp</span>
kubectl -n argocd get application labflow-dev -o jsonpath="{.status.sync.status} {.status.health.status}"; echo
kubectl -n labflow-dev scale deployment labflow-api --replicas=5
kubectl -n labflow-dev get deployment labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> chờ Argo CD thấy commit (tối đa khoảng 3 phút, hoặc bấm Refresh) rồi mới xem Pod: Pod mới ở <code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code>, Pod cũ vẫn <code>Running</code> (rolling update của <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a> giữ chúng). Sau revert, Pod lỗi biến mất, app về <code>Synced Healthy</code>. Sau lệnh <code>scale</code>, số bản sao tự về 2 rất nhanh. <strong>Đạt khi:</strong> bạn quay lui mà không gõ lệnh nào sửa Deployment, và giải thích được vì sao <code>scale</code> bị huỷ.</p></div>

<h3>9. Khi hai người cùng cầm lái: HPA và Git</h3>
<p><strong>HPA</strong> (tự co giãn số Pod, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>) sửa <code>replicas</code> theo tải. Git cũng ghi <code>replicas: 2</code>. Hai bên giành nhau:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/05-mo-phong-hpa.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/diffing/ và công thức HPA trên kubernetes.io
Git replicas=2, total load=300%, target=60%

replicas in Git, selfHeal on
    hpa-&gt;5  argo-&gt;2  hpa-&gt;5  argo-&gt;2  [new commit]
    end: replicas=2

replicas removed from Git
    hpa-&gt;5  [new commit]
    end: replicas=5

ignoreDifferences only
    hpa-&gt;5  [new commit]  argo-&gt;2
    end: replicas=2

ignoreDifferences + RespectIgnoreDifferences
    hpa-&gt;5  [new commit]
    end: replicas=5</div>
<p>Cách tài liệu khuyên: <strong>không ghi <code>replicas</code> trong Git</strong> khi đã có HPA. Cách khác là bảo Argo CD bỏ qua trường đó:</p>
<pre><code class="language-yaml">spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
  syncPolicy:
    syncOptions:
      - RespectIgnoreDifferences=true</code></pre>
<p>Thiếu dòng <code>RespectIgnoreDifferences=true</code> thì Argo CD không còn <em>báo</em> lệch, nhưng lần đồng bộ sau vẫn ghi đè (khối thứ ba). Tuỳ chọn này chỉ có tác dụng khi đối tượng đã tồn tại.</p>
<div class="callout warn"><p><strong>Cẩn thận lúc chuyển đổi.</strong> Xoá dòng <code>replicas</code> khỏi một manifest đang chạy có thể làm số Pod tụt về mặc định 1 trong một lần áp. Trang HPA trên kubernetes.io có mục hướng dẫn chuyển đổi; đọc nó trước khi làm trên production. Mô phỏng 05 không tái hiện cú tụt này.</p></div>

<h3>10. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">argocd-repo-server</div><div class="lz-nsub">Giữ bản sao kho Git, chạy Kustomize/Helm, trả về YAML.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">argocd-application-controller</div><div class="lz-nsub">So YAML đó với trạng thái sống, ghi Synced/OutOfSync và Health, và thực hiện đồng bộ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API server</div><div class="lz-nsub">Nhận yêu cầu của Argo CD như của bất kỳ ai: xác thực, kiểm quyền, admission (chốt kiểm khi nhận).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Lưu Application, AppProject và các đối tượng được áp.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">controller manager → scheduler → kubelet</div><div class="lz-nsub">Tạo ReplicaSet, Pod, xếp node, chạy container. Argo CD không làm thay.</div></div></div>
</div>
<p><code>argocd-server</code> phục vụ giao diện web, dòng lệnh <code>argocd</code> và webhook. kube-proxy và CoreDNS không tham gia quyết định đồng bộ; chúng chỉ giúp các thành phần gọi được nhau và gọi được app của bạn.</p>

<h3>11. Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Git sập một giờ?</strong> App đang chạy vẫn chạy: Pod không cần Git. Chỉ là không đưa thay đổi mới lên được.</li>
<li><strong>Argo CD sập?</strong> Cụm vẫn chạy, Deployment vẫn tự dựng Pod. Mất phần so với Git và tự chữa.</li>
<li><strong>Xoá một Application?</strong> Tuỳ cách xoá. <code>argocd app delete</code> mặc định xoá luôn tài nguyên (cascade); <code>--cascade=false</code> chỉ xoá phiếu. Với <code>kubectl delete</code>, tài nguyên bị xoá theo khi phiếu có finalizer <code>resources-finalizer.argocd.argoproj.io</code>.</li>
<li><strong>Cần sửa gấp lúc 2 giờ sáng?</strong> Tắt tự đồng bộ của đúng app đó (<code>argocd app set labflow-dev --sync-policy none</code>), ghi lại trong kênh sự cố, sửa, rồi đưa thay đổi vào Git và bật lại (<code>argocd app set labflow-dev --sync-policy automated --self-heal --auto-prune</code>). Đừng để quên. Nếu Application cũng được quản bằng Git thì tắt trong Git, kẻo thay đổi tay bị ghi đè (cách làm không cần CLI ở mục 8).</li>
</ul>
<p>Cây chẩn đoán nhanh:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">báo lỗi, không dựng được manifest</span><span class="lz-v">Sai repoURL, path, thiếu quyền đọc kho, lỗi Kustomize/Helm. Chạy <code>kubectl kustomize</code> trên máy.</span></div>
<div class="lz-layer"><span class="lz-k">OutOfSync mãi</span><span class="lz-v">Không bật tự đồng bộ; lần đồng bộ trước thất bại; hoặc một bộ khác sửa cùng trường. Xem diff.</span></div>
<div class="lz-layer"><span class="lz-k">Synced + Progressing/Degraded</span><span class="lz-v">Manifest đúng như Git, app không khoẻ. <code>kubectl describe</code>, sự kiện, log.</span></div>
<div class="lz-layer"><span class="lz-k">Synced + Healthy mà người dùng vẫn lỗi</span><span class="lz-v">Probe nông, cấu hình sai về nghĩa, hoặc dữ liệu. GitOps không nhìn thấy.</span></div>
</div>
<p><strong>Góc kẻ xấu.</strong> Với GitOps, <em>ai trộn được vào nhánh cấu hình là người đó deploy được</em>. Argo CD lại cầm quyền rất rộng trong cụm. Kẻ tấn công nhắm vào kho Git, tài khoản admin của Argo CD và bản thân Argo CD. Chương trình 07 so dự án <code>default</code> với dự án có hàng rào:</p>
<pre><code class="language-bash">node chay/k8s-7-2-gitops/07-mo-phong-project.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/projects/ (chỉ xét ký tự * đứng một mình)

project: default
  dev app, our repo               allow
  a stranger repo                 allow
  deploy into kube-system         allow
  repo adds a ClusterRoleBinding  allow

project: labflow
  dev app, our repo               allow
  a stranger repo                 DENY  repo not allowed
  deploy into kube-system         DENY  destination not allowed
  repo adds a ClusterRoleBinding  DENY  cluster-scoped kind not allowed</div>
<p>Mô phỏng chỉ kiểm ba điều (kho, đích, loại cấp cụm); Argo CD thật còn có danh sách cấm theo namespace, RBAC của riêng nó và mẫu ký tự đại diện phong phú hơn.</p>
<p><strong>Sự cố có thật: CVE-2022-24348</strong> (công bố 03/02/2022, mức High). Argo CD cho phép đường dẫn tệp values của Helm đi lạc ra ngoài (path traversal), kể cả qua liên kết tượng trưng trong chart. Người tạo hoặc sửa được Application có thể đọc dữ liệu họ không được phép đọc. Bản vá: 2.1.9, 2.2.4, 2.3.0. <strong>Bài học:</strong> công cụ deploy là phần mềm đặc quyền; theo dõi thông báo bảo mật của nó, nâng theo lịch, và đừng cho ai cũng tạo được Application.</p>
<ul>
<li>Bảo vệ nhánh cấu hình: bắt buộc pull request, người duyệt, không force push.</li>
<li>Mỗi đội một AppProject hẹp; khoá bớt dự án <code>default</code>.</li>
<li>Không mở giao diện Argo CD ra Internet nếu không cần; đăng nhập một lần (SSO) thay cho <code>admin</code> chung.</li>
</ul>

<h3>12. cuongthai.com đang làm tay những gì, và khi nào KHÔNG cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, deploy bằng một script chạy tay: build ở máy nhà, đẩy ảnh, VPS kéo về và tráo, rồi smoke test. Đối chiếu với các sự cố thật của chính nó:</p>
<table><thead><tr><th>Sự cố thật</th><th>GitOps giúp gì</th><th>GitOps KHÔNG giúp gì</th></tr></thead><tbody>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, feed lỗi 500 vì schema đi sau ảnh</td><td>Một bộ điều khiển ghi vào cụm, theo trạng thái mới nhất của nhánh (không chạy từng commit một); migration đặt ở PreSync</td><td>Thứ tự hai lần phát hành vẫn phải giữ ở bước ghi vào Git: hai pipeline CI vẫn có thể đua nhau ghi tag. Migration không tương thích ngược vẫn làm hỏng</td></tr>
<tr><td>23/09/2026: script đẩy <code>HEAD</code> lúc đẩy chứ không phải commit đã deploy</td><td>Chiều đảo lại: commit đã nằm trên Git rồi mới được deploy, và Argo CD ghi mã commit đã đồng bộ</td><td>Commit chưa nên phát hành mà đã vào nhánh theo dõi thì vẫn được triển khai</td></tr>
<tr><td>18/08/2026: dựng nhầm Dockerfile, backend khởi động lại vô tận, 502 khoảng bảy phút</td><td>Quay lui là một commit revert; với rolling update và readiness đúng, Pod cũ được giữ lại</td><td>Argo CD không biết ảnh hỏng trước khi chạy, và không tự quay lui</td></tr>
</tbody></table>
<p><strong>Khi nào chưa cần:</strong> một VPS, một người deploy, một script đã có chốt và smoke test thì Compose là đủ. Argo CD cần một cụm Kubernetes và tự nó là thêm nhiều thành phần phải nuôi, nâng, bảo vệ trên máy 6 GB RAM đang chở cả app lẫn CSDL. Với Compose, bạn vẫn mượn được tinh thần GitOps: tệp compose và tag ảnh nằm trong Git, deploy đúng một commit, không sửa tay trên máy chủ. Đáng dùng Argo CD khi đã có cụm, nhiều người hoặc nhiều đội cùng đưa thay đổi, nhiều môi trường, và cần trả lời “ai đổi gì, lúc nào”.</p>
<p>Với đồ án nhóm SWP391, dựng Argo CD trên kind là cách học tốt, nhưng đừng bắt buổi demo phụ thuộc vào nó nếu cả nhóm chưa ai gỡ lỗi được.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Kho cấu hình tách khỏi kho mã; mọi thay đổi qua pull request, CI dựng thử mọi overlay và chặn tag <code>latest</code>.</li>
<li>Dev thường tự đồng bộ có <code>selfHeal</code>; production chọn theo đội: đồng bộ tay, hoặc tự đồng bộ nhưng cửa duyệt nằm ở pull request.</li>
<li>Lập trình viên được xem Argo CD và log, không được <code>kubectl edit</code> production.</li>
<li>Cảnh báo khi app <code>OutOfSync</code> quá lâu hoặc <code>Degraded</code>.</li>
<li>Runbook ghi: quay lui bằng revert, ai được tắt tự đồng bộ khi khẩn cấp, dữ liệu nào không quay lui được.</li>
<li>Chính Argo CD được cài và nâng cấp bằng manifest trong Git, ghim phiên bản.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: “GitOps là gì, khác chạy <code>kubectl apply</code> trong CI thế nào?”</strong><br>Mẫu: trạng thái muốn có nằm trong Git; một bộ điều khiển trong cụm tự kéo, so và áp liên tục. CI chạy <code>apply</code> chỉ tác động lúc pipeline chạy. <em>Đào sâu:</em> “Vì sao cụm tự kéo an toàn hơn?” CI bên ngoài không cần giữ chìa khoá cụm. <em>Lỗi hay gặp:</em> “có YAML trong Git là GitOps”.</p>
<p><strong>Fresher: “Synced mà người dùng báo lỗi, có thể không?”</strong><br>Mẫu: có. Sync status so manifest, Health mới nói app có khoẻ, và cả hai không thay được kiểm tra từ góc người dùng. <em>Đào sâu:</em> “Vì sao tag sai vẫn Synced?” Vì cụm khớp đúng cái Git ghi. <em>Lỗi hay gặp:</em> gộp hai trạng thái làm một.</p>
<p><strong>1–2 năm: “Quay lui trên hệ GitOps thế nào?”</strong><br>Mẫu: revert commit trong kho cấu hình, đồng bộ, kiểm Health và smoke test; schema và dữ liệu xử lý riêng. <em>Đào sâu:</em> “Vì sao <code>kubectl rollout undo</code> không giữ được?” Git vẫn ghi bản mới nên <code>selfHeal</code> áp lại. <em>Lỗi hay gặp:</em> quên rằng nút rollback của Argo CD bị chặn khi tự đồng bộ đang bật.</p>
<p><strong>3+ năm: “Bạn thiết kế quyền cho nhiều đội dùng chung một Argo CD thế nào?”</strong><br>Mẫu: mỗi đội một AppProject giới hạn kho, namespace, loại tài nguyên; RBAC của Argo CD theo nhóm SSO; bảo vệ nhánh; cân nhắc tách Argo CD hoặc cụm cho production. <em>Đào sâu:</em> “Vì sao không cho ai triển khai vào namespace <code>argocd</code>?” Tạo được đối tượng ở đó là tạo được Application với quyền rộng, tức gần như quản trị. <em>Lỗi hay gặp:</em> để mọi thứ trong dự án <code>default</code>.</p>

<h3>Mã đầy đủ của các tệp còn lại</h3>
<p>Mỗi khối tệp ghi đường dẫn đầy đủ ngay phía trên. Lưu đúng chỗ thì các chương trình chạy được từ thư mục dự án.</p>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/base/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "labflow $APP_VERSION" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: labflow-env
          readinessProbe:
            httpGet:
              path: /
              port: http
          resources:
            requests:
              cpu: 10m
              memory: 16Mi</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/base/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/base/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_VERSION=v1</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/overlays/dev/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
resources:
  - ../../base
images:
  - name: busybox
    newTag: "1.36"</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/repo/apps/labflow/overlays/prod/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-prod
resources:
  - ../../base
images:
  - name: busybox
    newTag: "1.36"
replicas:
  - name: labflow-api
    count: 3</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/waves/api.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "labflow v1" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 8080</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/waves/smoke-job.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-smoke
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: smoke
          image: busybox:1.36
          command: ["sh", "-c", "wget -q -O- -T 5 http://labflow-api/"]</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/argo.mjs</code></strong></p>
<pre><code class="language-javascript">// Phần dùng chung: dựng manifest bằng kubectl kustomize THẬT và mô phỏng vài quy tắc của Argo CD.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-7-2-gitops';
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/';
export const read = (p) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{p}&#96;, 'utf8'));
export const readAll = (p) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{p}&#96;, 'utf8')).filter(Boolean);

export function kustomize(dir) {
  const out = execFileSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  return { text: out, docs: yaml.loadAll(out).filter(Boolean) };
}

export const key = (o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;;
export const toMap = (docs) =&gt; new Map(docs.map((o) =&gt; [key(o), structuredClone(o)]));

// Chỉ so những trường Git có khai (bản rút gọn của phép so thật).
export function matches(want, have) {
  if (want === null || typeof want !== 'object') return want === have;
  if (have === null || typeof have !== 'object') return false;
  return Object.entries(want).every(([k, v]) =&gt; matches(v, have[k]));
}

export function compare(desired, live) {
  const changed = [], extra = [];
  for (const [k, want] of desired) if (!live.has(k) || !matches(want, live.get(k))) changed.push(k);
  for (const [k, obj] of live) if (obj.tracked &amp;&amp; !desired.has(k)) extra.push(k);
  return { changed, extra, status: changed.length + extra.length ? 'OutOfSync' : 'Synced' };
}

export function apply(desired, live, keys) {
  for (const k of keys) live.set(k, { ...structuredClone(desired.get(k)), tracked: true });
}

// Một vòng của bộ điều khiển. state nhớ "commit nào đã thử đồng bộ rồi".
export function controller(app, revision, desired, live, state) {
  const auto = app.spec.syncPolicy?.automated;
  const diff = compare(desired, live);
  if (diff.status === 'Synced') return 'nothing to do';
  if (!auto || auto.enabled === false) return 'waits for a human (manual sync)';
  if (state.tried.has(revision) &amp;&amp; !auto.selfHeal) return 'skips: this commit was already synced once';
  if (!diff.changed.length &amp;&amp; !auto.prune) return 'skips: only deletions needed, prune is off';
  if (auto.prune &amp;&amp; !auto.allowEmpty &amp;&amp; desired.size === 0) return 'refuses: would delete everything';
  state.tried.add(revision);
  apply(desired, live, diff.changed);
  if (auto.prune) for (const k of diff.extra) live.delete(k);
  const pruned = auto.prune ? diff.extra : [];
  return &#96;syncs: apply &#36;{diff.changed.length}, delete &#36;{pruned.length}&#96;;
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/01-doc-yaml.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — đọc lại mọi tệp YAML của bài bằng js-yaml, rồi dựng hai overlay bằng kubectl thật.
import fs from 'node:fs';
import { ROOT, readAll, kustomize } from './argo.mjs';

for (const f of fs.readdirSync(ROOT, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml') &amp;&amp; !x.startsWith('.')).sort())
  console.log(f.padEnd(44), readAll(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', '));

for (const env of ['dev', 'prod']) {
  const { docs } = kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/&#36;{env}&#96;);
  console.log(&#96;&#92;n$ kubectl kustomize repo/apps/labflow/overlays/&#36;{env}&#96;);
  for (const d of docs) {
    const extra = d.kind === 'Deployment' ? &#96;  replicas=&#36;{d.spec.replicas} image=&#36;{d.spec.template.spec.containers[0].image}&#96; : '';
    console.log(&#96;  &#36;{d.kind.padEnd(11)}&#36;{d.metadata.namespace}/&#36;{d.metadata.name}&#36;{extra}&#96;);
  }
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/02-git-su-that.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — kho Git THẬT trong thư mục tạm: commit, bản hỏng, git revert; mỗi commit dựng bằng kubectl kustomize.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { ROOT, kustomize } from './argo.mjs';

const tmp = &#96;&#36;{ROOT}/.tmp-git&#96;;
const overlay = &#96;&#36;{tmp}/apps/labflow/overlays/dev&#96;;
const when = '2026-12-01T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (...a) =&gt; execFileSync('git', ['-C', tmp, ...a], { encoding: 'utf8', env }).trimEnd();

function show(label) {
  const { docs } = kustomize(overlay);
  const dep = docs.find((d) =&gt; d.kind === 'Deployment');
  const cm = docs.find((d) =&gt; d.kind === 'ConfigMap');
  console.log(&#96;&#36;{label}  &#36;{git('rev-parse', '--short', 'HEAD')}  image=&#36;{dep.spec.template.spec.containers[0].image}  APP_VERSION=&#36;{cm.data.APP_VERSION}  &#36;{cm.metadata.name}&#96;);
  return kustomize(overlay).text;
}

fs.rmSync(tmp, { recursive: true, force: true });
try {
  fs.cpSync(&#96;&#36;{ROOT}/repo&#96;, tmp, { recursive: true });
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-q', '-m', 'labflow v1');
  const v1 = show('good ');

  const file = &#96;&#36;{overlay}/kustomization.yaml&#96;;
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('newTag: "1.36"', 'newTag: "1.36-typo"'));
  const base = &#96;&#36;{tmp}/apps/labflow/base/kustomization.yaml&#96;;
  fs.writeFileSync(base, fs.readFileSync(base, 'utf8').replace('APP_VERSION=v1', 'APP_VERSION=v2'));
  git('commit', '-q', '-am', 'release v2');
  show('bad  ');
  console.log('&#92;n$ git diff HEAD~1 --unified=0 (only changed lines)');
  console.log(git('diff', 'HEAD~1', '--unified=0').split('&#92;n').filter((l) =&gt; /^[+-] /.test(l)).join('&#92;n'));

  console.log('&#92;n$ git revert --no-edit HEAD');
  git('revert', '--no-edit', 'HEAD');
  const v3 = show('after');
  console.log('&#92;n$ git log --oneline');
  console.log(git('log', '--oneline'));
  console.log(&#96;&#92;nrendered output identical to the good commit: &#36;{v1 === v3}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/03-mo-phong-dong-bo.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — cùng một chuỗi sự kiện, ba chính sách đồng bộ. Chính sách đầu đọc từ argocd/app-dev.yaml.
import { HEADER, ROOT, read, kustomize, toMap, compare, controller, key } from './argo.mjs';

const fromFile = read('argocd/app-dev.yaml');
const withPolicy = (automated) =&gt; ({ spec: { syncPolicy: automated === undefined ? {} : { automated } } });
const policies = [
  ['app-dev.yaml', fromFile],
  ['automated: {}', withPolicy({})],
  ['manual', withPolicy(undefined)],
];
const c1 = toMap(kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/dev&#96;).docs);
const c2 = new Map([...c1].filter(([k]) =&gt; k !== 'Service/labflow-api')); // commit c2 xoá tệp Service

console.log(HEADER + 'user-guide/auto_sync/');
for (const [name, app] of policies) {
  const live = new Map();
  const state = { tried: new Set() };
  let desired = c1, rev = 'c1';
  console.log(&#96;&#92;n=== policy: &#36;{name}  &#36;{JSON.stringify(app.spec.syncPolicy?.automated ?? 'no automated block')}&#96;);
  const tick = (event) =&gt; {
    const before = compare(desired, live).status;
    const action = controller(app, rev, desired, live, state);
    const replicas = live.get('Deployment/labflow-api')?.spec.replicas ?? '-';
    console.log(&#96;&#36;{event}&#92;n    sees &#36;{before} -&gt; &#36;{action}&#96;);
    console.log(&#96;    now  &#36;{compare(desired, live).status}, replicas=&#36;{replicas}, Service=&#36;{live.has('Service/labflow-api')}&#96;);
  };
  tick('1. new commit c1');
  if (!live.size) { for (const [k, o] of c1) live.set(k, { ...structuredClone(o), tracked: true }); console.log('    (a human presses Sync)'); }
  live.get('Deployment/labflow-api').spec.replicas = 5;
  tick('2. someone runs: kubectl scale --replicas=5');
  const manual = { kind: 'ConfigMap', metadata: { name: 'debug-notes' } };
  live.set(key(manual), manual); // tạo tay, Argo CD không theo dõi
  tick('3. someone creates ConfigMap debug-notes by hand');
  desired = c2; rev = 'c2';
  tick('4. commit c2 removes service.yaml');
  console.log(&#96;    debug-notes still there: &#36;{live.has('ConfigMap/debug-notes')}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/04-mo-phong-quay-lui.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — bản v2 hỏng đã được đồng bộ. Thử bốn cách quay lui.
import { HEADER, ROOT, read, kustomize, toMap, compare, controller, apply } from './argo.mjs';

const good = toMap(kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/dev&#96;).docs);
const bad = structuredClone(good);
bad.get('Deployment/labflow-api').spec.template.spec.containers[0].image = 'busybox:1.36-typo';
const image = (m) =&gt; m.get('Deployment/labflow-api').spec.template.spec.containers[0].image;
const app = read('argocd/app-dev.yaml');
const noHeal = structuredClone(app);
noHeal.spec.syncPolicy.automated.selfHeal = false;

function broken(policy) {
  const live = new Map(), state = { tried: new Set() };
  controller(policy, 'c1', good, live, state);
  controller(policy, 'c2', bad, live, state);
  return { live, state };
}
const report = (live, desired) =&gt;
  console.log(&#96;    running image=&#36;{image(live)}  Git says=&#36;{image(desired)}  &#36;{compare(desired, live).status}&#96;);

console.log(HEADER + 'user-guide/auto_sync/');
console.log('&#92;nA. kubectl rollout undo, selfHeal: true');
let { live, state } = broken(app);
apply(good, live, ['Deployment/labflow-api']);
console.log('    right after undo:'); report(live, bad);
console.log(&#96;    next loop -&gt; &#36;{controller(app, 'c2', bad, live, state)}&#96;); report(live, bad);

console.log('&#92;nB. kubectl rollout undo, selfHeal: false');
({ live, state } = broken(noHeal));
apply(good, live, ['Deployment/labflow-api']);
console.log(&#96;    next loop -&gt; &#36;{controller(noHeal, 'c2', bad, live, state)}&#96;); report(live, bad);

console.log('&#92;nC. argocd app rollback while automated sync is on');
console.log(app.spec.syncPolicy.automated ? '    refused: rollback needs automated sync turned off first' : '    allowed');

console.log('&#92;nD. git revert (new commit c3 with the old content)');
({ live, state } = broken(app));
console.log(&#96;    next loop -&gt; &#36;{controller(app, 'c3', good, live, state)}&#96;); report(live, good);</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/05-mo-phong-hpa.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — Git ghi replicas: 2, còn HPA muốn nhiều hơn khi đông khách. Ai thắng?
import { HEADER, ROOT, kustomize } from './argo.mjs';

const dep = kustomize(&#96;&#36;{ROOT}/repo/apps/labflow/overlays/dev&#96;).docs.find((d) =&gt; d.kind === 'Deployment');
const inGit = dep.spec.replicas;
const totalLoad = 300; // giả định: tổng CPU tính theo % request của MỘT Pod
const target = 60;     // HPA muốn trung bình 60%
const hpa = (now) =&gt; {
  const ratio = totalLoad / now / target;
  return Math.abs(ratio - 1) &lt;= 0.1 ? now : Math.ceil(now * ratio);
};
const cases = [
  ['replicas in Git, selfHeal on', { heal: true, gitHasReplicas: true, ignore: false, respect: false }],
  ['replicas removed from Git', { heal: true, gitHasReplicas: false, ignore: false, respect: false }],
  ['ignoreDifferences only', { heal: true, gitHasReplicas: true, ignore: true, respect: false }],
  ['ignoreDifferences + RespectIgnoreDifferences', { heal: true, gitHasReplicas: true, ignore: true, respect: true }],
];
console.log(HEADER + 'user-guide/diffing/ và công thức HPA trên kubernetes.io');
console.log(&#96;Git replicas=&#36;{inGit}, total load=&#36;{totalLoad}%, target=&#36;{target}%&#96;);
for (const [name, c] of cases) {
  let replicas = inGit;
  const trace = [];
  const argo = (newCommit) =&gt; {
    const drift = c.gitHasReplicas &amp;&amp; !c.ignore &amp;&amp; replicas !== inGit;
    if ((drift &amp;&amp; c.heal) || newCommit) {
      if (c.gitHasReplicas &amp;&amp; !(c.ignore &amp;&amp; c.respect) &amp;&amp; replicas !== inGit) {
        replicas = inGit; trace.push(&#96;argo-&gt;&#36;{replicas}&#96;);
      }
    }
  };
  for (let i = 0; i &lt; 2; i++) {
    const next = hpa(replicas);
    if (next !== replicas) { replicas = next; trace.push(&#96;hpa-&gt;&#36;{replicas}&#96;); }
    argo(false);
  }
  trace.push('[new commit]');
  argo(true);
  console.log(&#96;&#92;n&#36;{name}&#92;n    &#36;{trace.join('  ')}&#92;n    end: replicas=&#36;{replicas}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/06-mo-phong-song.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — thứ tự đồng bộ: pha (PreSync, Sync, PostSync) trước, rồi sync-wave, rồi tên.
import fs from 'node:fs';
import { HEADER, ROOT, readAll } from './argo.mjs';

const phases = ['PreSync', 'Sync', 'PostSync'];
const docs = fs.readdirSync(&#96;&#36;{ROOT}/waves&#96;).filter((f) =&gt; f.endsWith('.yaml')).sort().flatMap((f) =&gt; readAll(&#96;waves/&#36;{f}&#96;));
const items = docs.map((d) =&gt; ({
  id: &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;,
  phase: d.metadata.annotations?.['argocd.argoproj.io/hook'] ?? 'Sync',
  wave: Number(d.metadata.annotations?.['argocd.argoproj.io/sync-wave'] ?? 0),
})).sort((a, b) =&gt; phases.indexOf(a.phase) - phases.indexOf(b.phase) || a.wave - b.wave || a.id.localeCompare(b.id));

console.log(HEADER + 'user-guide/sync-waves/');
for (const fail of [null, 'Job/labflow-migrate', 'Job/labflow-smoke']) {
  console.log(fail ? &#96;&#92;n--- &#36;{fail} fails&#96; : '&#92;n--- everything succeeds');
  for (const [i, it] of items.entries()) {
    console.log(&#96;&#36;{i + 1}. &#36;{it.phase.padEnd(9)}wave &#36;{String(it.wave).padStart(2)}  &#36;{it.id}&#36;{it.id === fail ? '  FAILED' : ''}&#96;);
    if (it.id === fail) {
      console.log(&#96;sync marked Failed; not started: &#36;{items.slice(i + 1).map((x) =&gt; x.id).join(', ') || 'nothing (Sync phase already applied)'}&#96;);
      break;
    }
  }
}</code></pre>
<p><strong><code>chay/k8s-7-2-gitops/07-mo-phong-project.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — AppProject là hàng rào: repo nào, đưa vào đâu, được tạo loại cấp cụm nào.
import { HEADER, read } from './argo.mjs';

const mine = read('argocd/project.yaml');
// project "default" lúc mới cài, theo trang Projects
const def = { metadata: { name: 'default' }, spec: { sourceRepos: ['*'], destinations: [{ server: '*', namespace: '*' }], clusterResourceWhitelist: [{ group: '*', kind: '*' }] } };
const ok = (rule, value) =&gt; rule === '*' || rule === value;
const dev = read('argocd/app-dev.yaml');
const repo = dev.spec.source.repoURL, server = dev.spec.destination.server;
const requests = [
  ['dev app, our repo', { repo, ns: 'labflow-dev' }],
  ['a stranger repo', { repo: 'https://github.com/someone-else/tools.git', ns: 'labflow-dev' }],
  ['deploy into kube-system', { repo, ns: 'kube-system' }],
  ['repo adds a ClusterRoleBinding', { repo, ns: 'labflow-dev', cluster: { group: 'rbac.authorization.k8s.io', kind: 'ClusterRoleBinding' } }],
];
console.log(HEADER + 'user-guide/projects/ (chỉ xét ký tự * đứng một mình)');
for (const project of [def, mine]) {
  console.log(&#96;&#92;nproject: &#36;{project.metadata.name}&#96;);
  for (const [label, r] of requests) {
    const why = [];
    if (!project.spec.sourceRepos.some((x) =&gt; ok(x, r.repo))) why.push('repo not allowed');
    if (!project.spec.destinations.some((d) =&gt; ok(d.server, server) &amp;&amp; ok(d.namespace, r.ns))) why.push('destination not allowed');
    if (r.cluster &amp;&amp; !(project.spec.clusterResourceWhitelist ?? []).some((w) =&gt; ok(w.group, r.cluster.group) &amp;&amp; ok(w.kind, r.cluster.kind))) why.push('cluster-scoped kind not allowed');
    console.log(&#96;  &#36;{label.padEnd(32)}&#36;{why.length ? 'DENY  ' + why.join(', ') : 'allow'}&#96;);
  }
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-git-su-that.mjs</code>. Trước khi chạy, đoán xem <code>git log</code> có mấy dòng sau khi quay lui.</li>
<li>Trong <code>argocd/app-dev.yaml</code> đổi <code>selfHeal: true</code> thành <code>false</code>, đoán rồi chạy <code>03-mo-phong-dong-bo.mjs</code>. Xong trả về <code>true</code>.</li>
<li>Trong <code>waves/migrate-job.yaml</code> đổi <code>hook: PreSync</code> thành <code>hook: PostSync</code>, chạy <code>06-mo-phong-song.mjs</code> và nói vì sao đó là ý tồi. Trả về <code>PreSync</code>.</li>
<li>Trong <code>argocd/project.yaml</code> thêm đích <code>kube-system</code>, chạy <code>07-mo-phong-project.mjs</code>. Xong xoá đi.</li>
<li>Có cụm thì làm mục 4 và mục 8.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 có ba dòng log và dòng <code>identical ... true</code>; bước 2 khối đầu cho sự kiện 2 in <code>skips: this commit was already synced once</code> và <code>replicas=5</code>; bước 3 Job migrate đứng sau Deployment; bước 4 dòng <code>deploy into kube-system</code> của dự án <code>labflow</code> đổi thành <code>allow</code>. Mốc dự án của chương nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-5-lab">bài 7.5</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">GitOps (vận hành lấy Git làm gốc)</span><span class="v">Git ghi trạng thái muốn có, bộ điều khiển tự kéo và điều hoà.</span></div>
<div class="kv"><span class="k">drift (trôi cấu hình)</span><span class="v">Cụm khác với cái đã ghi.</span></div>
<div class="kv"><span class="k">Application (phiếu ứng dụng)</span><span class="v">Nguồn Git và đích trên cụm của một app.</span></div>
<div class="kv"><span class="k">sync (đồng bộ)</span><span class="v">Đưa cụm tới trạng thái ghi trong Git.</span></div>
<div class="kv"><span class="k">prune (tỉa)</span><span class="v">Xoá khỏi cụm thứ đã bị xoá khỏi Git.</span></div>
<div class="kv"><span class="k">self-heal (tự chữa)</span><span class="v">Đồng bộ lại khi cụm bị sửa tay.</span></div>
<div class="kv"><span class="k">sync wave (đợt đồng bộ)</span><span class="v">Số thứ tự trong một pha.</span></div>
<div class="kv"><span class="k">AppProject (dự án, hàng rào)</span><span class="v">Giới hạn kho, đích, loại tài nguyên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>GitOps đặt trạng thái muốn có trong Git và để một bộ điều khiển trong cụm tự kéo, so, áp.</li>
<li>Sync status trả lời “cụm giống Git chưa”, Health trả lời “app khoẻ chưa”; cần xem cả hai.</li>
<li><code>automated</code>, <code>prune</code>, <code>selfHeal</code> là ba quyết định riêng, và hai cái sau mặc định tắt.</li>
<li>Quay lui chuẩn là <code>git revert</code>; nó không quay lui dữ liệu.</li>
<li>Một trường chỉ nên có một chủ: đã có HPA thì đừng ghi <code>replicas</code> trong Git.</li>
<li>Quyền trộn vào kho cấu hình là quyền deploy, nên bảo vệ kho, dự án và chính Argo CD.</li>
</ul>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automated Sync Policy</span><span class="lc-sub">Đúng từng luật của automated, prune, selfHeal và retry.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Best Practices</span><span class="lc-sub">Tách kho cấu hình, manifest bất biến, chừa trường cho HPA.</span></span>
</a>
<a class="link-card" href="https://opengitops.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenGitOps — bốn nguyên tắc</span><span class="lc-sub">Định nghĩa GitOps không phụ thuộc công cụ.</span></span>
</a>
<a class="link-card" href="https://github.com/argoproj/argo-cd/security/advisories/GHSA-63qx-x74g-jcr7" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Thông báo bảo mật CVE-2022-24348</span><span class="lc-sub">Path traversal qua tệp values Helm trong Argo CD: ảnh hưởng và bản vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — CI/CD into a cluster|||7.3 — CI/CD vào cụm",
      slug: "k8s-7-3-cicd",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa bản mới từ commit tới cụm: ghim digest, CI cập nhật manifest, chặn bản cũ ghi đè, chọn đẩy hay kéo, cấp quyền hẹp và kiểm đúng phiên bản đã chạy.",
      content: `${SL('k8s-07-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · CI/CD into a cluster</span>
<h2>CI/CD into a cluster means changing one image line in a manifest, then proving the new build runs</h2>
<p class="lead">You merge code into the main branch. How does exactly that build reach the cluster without anyone typing commands? After this lesson you can build the path from commit to Pod, choose between “CI pushes” and “the cluster pulls”, and never report green while the app is not running.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code> and <code>git</code>. The programs run <em>without a cluster</em>. The cluster exercises need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Printed output comes from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1). That kubectl release is out of support; use a supported one on your machine. The GitHub Actions workflows here <strong>have not been run on GitHub</strong>: they were only parsed with js-yaml.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — safe deployment</a> and <a href="/courses/docker/learn?lessonSlug=dk-16-3-ci-ghcr-deploy">Docker 16.3 — CI build, GHCR, deploy</a>: CI builds an image, pushes it to a registry, deploys over SSH, smoke tests and rolls back. This lesson does not repeat that. It asks how the “deploy” step changes when the target is a cluster.</p></div>

<h3>1. The road from commit to Pod</h3>
<p><strong>CI</strong> (Continuous Integration) is the part where machines check and package code on every change. <strong>CD</strong> (Continuous Delivery/Deployment) is the part that takes the package to where it runs.</p>
<p><strong>Picture it:</strong> the central kitchen of a restaurant chain cooks, boxes the food and puts a <em>seal number</em> on each box. That is CI. Then someone writes in the book “branches use box number so-and-so”, and the branch swaps boxes. That is CD. Without a seal number nobody knows which batch is being served.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Git (code)</span><span class="lz-t">commit to main</span><span class="lz-d">Every commit has its own SHA.</span></div>
<div class="lz-step"><span class="lz-k">2 · CI</span><span class="lz-t">build and try the image</span><span class="lz-d">A broken image stops here, before it goes anywhere.</span></div>
<div class="lz-step"><span class="lz-k">3 · registry</span><span class="lz-t">push, receive a digest</span><span class="lz-d">The digest is the seal number of that exact image.</span></div>
<div class="lz-step"><span class="lz-k">4 · manifest</span><span class="lz-t">write the new digest</span><span class="lz-d">This is when the “wish” changes.</span></div>
<div class="lz-step"><span class="lz-k">5 · cluster</span><span class="lz-t">roll the Pods</span><span class="lz-d">The Deployment works as in chapter 2.</span></div>
<div class="lz-step"><span class="lz-k">6 · verify</span><span class="lz-t">right version, ready</span><span class="lz-d">Not done until this passes.</span></div>
</div>
<p>The big difference from SSH deployment: you do not tell the cluster “stop this container, start that one”. You only change the <em>desired state</em>. The <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rolling update (lesson 2.2)</a> does the rest.</p>

<h3>2. A tag can move, a digest cannot</h3>
<p>An image address looks like <code>registry/name:tag</code> or <code>registry/name@digest</code>. A <strong>tag</strong> is a name people choose, and it can be pointed at another image. A <strong>digest</strong> (<code>sha256:…</code>) is computed from the image content itself: different content, different digest.</p>
<p>One more piece: <code>imagePullPolicy</code> (when the kubelet pulls). If you leave it out, the default depends on how the address is written. The program below simulates a registry and two nodes:</p>
<p><strong><code>chay/k8s-7-3-cicd/01-tag-digest.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — a tag is a movable pointer, a digest is a hash of the content. Plus the default imagePullPolicy rules.
import { createHash } from 'node:crypto';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/containers/images/&#92;n');

const registry = { blobs: new Map(), tags: new Map() };
function push(tag, content) {
  const digest = 'sha256:' + createHash('sha256').update(content).digest('hex');
  registry.blobs.set(digest, content);
  registry.tags.set(tag, digest);
  return digest;
}
const short = (d) =&gt; d.slice(0, 19) + '…';

function defaultPolicy(ref) {
  if (ref.includes('@')) return 'IfNotPresent';
  const last = ref.split('/').at(-1);
  const tag = last.includes(':') ? last.split(':')[1] : null;
  return tag === null || tag === 'latest' ? 'Always' : 'IfNotPresent';
}

// every node has its own image store: ref -&gt; digest already pulled
function start(node, ref) {
  const policy = defaultPolicy(ref);
  const wanted = ref.includes('@') ? ref.split('@')[1] : registry.tags.get(ref.split(':')[1]);
  if (policy === 'Always' || !node.cache.has(ref)) node.cache.set(ref, wanted);
  return registry.blobs.get(node.cache.get(ref));
}

const d1 = push('v1', 'labflow-api build A');
const nodeA = { cache: new Map() };
const nodeB = { cache: new Map() };
console.log(&#96;push v1 -&gt; &#36;{short(d1)}&#96;);
console.log(&#96;node-a starts labflow-api:v1       runs "&#36;{start(nodeA, 'labflow-api:v1')}"&#96;);

const d2 = push('v1', 'labflow-api build B');
console.log(&#96;&#92;npush v1 AGAIN -&gt; &#36;{short(d2)}  (same tag, new content)&#96;);
console.log(&#96;node-a restarts labflow-api:v1     runs "&#36;{start(nodeA, 'labflow-api:v1')}"&#96;);
console.log(&#96;node-b starts   labflow-api:v1     runs "&#36;{start(nodeB, 'labflow-api:v1')}"&#96;);

const byDigest = &#96;labflow-api@&#36;{d1}&#96;;
console.log(&#96;&#92;nby digest of build A:&#96;);
console.log(&#96;node-a runs "&#36;{start(nodeA, byDigest)}" | node-b runs "&#36;{start(nodeB, byDigest)}"&#96;);

console.log('&#92;ndefault imagePullPolicy:');
for (const ref of ['labflow-api', 'labflow-api:latest', 'labflow-api:v1', 'ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;'])
  console.log(&#96;  &#36;{ref.padEnd(48)} &#36;{defaultPolicy(ref)}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/01-tag-digest.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/containers/images/

push v1 -&gt; sha256:aae428c56a18…
node-a starts labflow-api:v1       runs "labflow-api build A"

push v1 AGAIN -&gt; sha256:682204d2c948…  (same tag, new content)
node-a restarts labflow-api:v1     runs "labflow-api build A"
node-b starts   labflow-api:v1     runs "labflow-api build B"

by digest of build A:
node-a runs "labflow-api build A" | node-b runs "labflow-api build A"

default imagePullPolicy:
  labflow-api                                      Always
  labflow-api:latest                               Always
  labflow-api:v1                                   IfNotPresent
  ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;    IfNotPresent</div>
<p>Reading it: with the same word <code>v1</code>, node-a runs batch A while node-b runs batch B. Two clicks may meet two behaviours, and Git shows nothing. With a digest both nodes run exactly batch A. The simulation skips image layers, authentication and node image cleanup.</p>
<table><thead><tr><th>Form</th><th>Human readable</th><th>Can its content change</th><th>Use for</th></tr></thead><tbody>
<tr><td><code>:latest</code></td><td>No idea which build</td><td>Yes</td><td>Not for deployment</td></tr>
<tr><td><code>:sha-&lt;commit&gt;</code></td><td>Tells the commit</td><td>Yes, if someone overwrites it</td><td>Trials, kind clusters</td></tr>
<tr><td><code>@sha256:…</code></td><td>Hard to read</td><td>No</td><td>Real environments</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing the tag and expecting imagePullPolicy to follow.</strong> The default is filled in <em>once</em>, when the object is created. A Deployment created with <code>:latest</code> gets <code>Always</code>, and keeps it after you switch to another tag. The reverse also holds: created with <code>:v1</code> then switched to <code>:latest</code>, it stays <code>IfNotPresent</code>. Avoid it: write <code>imagePullPolicy</code> explicitly when it matters, and do not deploy with <code>:latest</code>.</p></div>

<h3>3. The tiny app: it must be able to say which build it is</h3>
<p>We use a shrunken LabFlow API. The key is the <code>/version</code> route: it returns the commit that was baked into the image at build time.</p>
<p><strong><code>chay/k8s-7-3-cicd/app/server.mjs</code></strong></p>
<pre><code class="language-javascript">import http from 'node:http';

const port = Number(process.env.PORT ?? 3000);
const gitSha = process.env.GIT_SHA ?? 'unknown';

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/healthz') return res.end('ok&#92;n');
  if (req.url === '/version') {
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ app: 'labflow-api', gitSha }) + '&#92;n');
  }
  res.statusCode = 404;
  res.end('not found&#92;n');
});

server.listen(port);
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/app/Dockerfile</code></strong></p>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA
USER node
CMD ["node", "server.mjs"]</code></pre>
<p><code>ARG</code> is a variable that exists only during the build. <code>ENV</code> copies it into the image so the app can read it at run time. This <code>Dockerfile</code> was not built on the authoring machine (no Docker); <code>server.mjs</code> itself really ran in section 9. Manifests live in <code>gitops/</code>, playing the separate config repo from <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>:</p>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/base/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 3
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: labflow-api
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 5</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/base/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - port: 80
      targetPort: 3000</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/base/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/overlays/dev/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
resources:
  - ../../base
patches:
  - patch: |-
      apiVersion: apps/v1
      kind: Deployment
      metadata:
        name: labflow-api
      spec:
        template:
          spec:
            imagePullSecrets:
              - name: ghcr-pull
images:
  - name: labflow-api
    newName: ghcr.io/your-name/labflow-api
    newTag: sha-0000000</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/overlays/kind/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-ci
resources:
  - ../../base
images:
  - name: labflow-api
    newTag: v1</code></pre>
<p><code>image: labflow-api</code> in the base is only a <em>placeholder name</em>. The <code>images</code> field of the overlay (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>) swaps in the real address, so CI edits a single place. <code>maxUnavailable: 0</code> means no old Pod is removed while the new one is not ready. The <code>dev</code> overlay also has <code>patches</code> declaring <code>imagePullSecrets</code> (explained in section 4).</p>

<h3>4. The CI half: build, try, and only then push</h3>
<p>A <strong>workflow</strong> is a YAML file describing what GitHub Actions must do; a <strong>job</strong> is a group of steps on one machine. The image goes to <strong>GHCR</strong> (GitHub Container Registry). Building images well is covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2</a>.</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/release.yaml</code></strong></p>
<pre><code class="language-yaml">name: release
on:
  push:
    branches: [main]
    paths: ['app/**', 'ci/**']
  workflow_dispatch:

concurrency:
  group: release-labflow-api
  cancel-in-progress: false

env:
  IMAGE: ghcr.io/your-name/labflow-api

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      digest: &#36;{{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ secrets.GITHUB_TOKEN }}
      - name: Build for testing (not pushed yet)
        uses: docker/build-push-action@v7
        with:
          context: app
          load: true
          tags: labflow-api:test
          build-args: GIT_SHA=&#36;{{ github.sha }}
      - name: Run the image and ask for its version
        run: |
          docker run -d --name t -p 3000:3000 labflow-api:test
          curl --retry 10 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3000/version | grep -F "&#36;{{ github.sha }}"
      - name: Push the image
        id: push
        uses: docker/build-push-action@v7
        with:
          context: app
          push: true
          platforms: linux/amd64
          tags: &#36;{{ env.IMAGE }}:sha-&#36;{{ github.sha }}
          build-args: GIT_SHA=&#36;{{ github.sha }}

  update-manifest:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      contents: read
    outputs:
      current: &#36;{{ steps.write.outputs.current }}
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - id: token
        uses: actions/create-github-app-token@v3
        with:
          client-id: &#36;{{ vars.GITOPS_APP_CLIENT_ID }}
          private-key: &#36;{{ secrets.GITOPS_APP_PRIVATE_KEY }}
          owner: your-name
          repositories: labflow-gitops
      - uses: actions/checkout@v7
        with:
          repository: your-name/labflow-gitops
          token: &#36;{{ steps.token.outputs.token }}
          path: gitops
      - name: Write the digest and push
        id: write
        env:
          DIGEST: &#36;{{ needs.build.outputs.digest }}
        run: |
          node ci/set-image.mjs gitops/apps/labflow/overlays/dev labflow-api "$DIGEST" "$GITHUB_SHA" .
          cd gitops
          git config user.name labflow-ci
          git config user.email ci@labflow.test
          git add apps/labflow/overlays/dev
          if ! git diff --cached --quiet; then
            git commit -m "dev: labflow-api &#36;{GITHUB_SHA::7}"
            git push
          fi
          if [ "$(cat apps/labflow/overlays/dev/SOURCE_SHA)" = "$GITHUB_SHA" ]; then
            echo "current=true" &gt;&gt; "$GITHUB_OUTPUT"
          fi

  verify:
    needs: update-manifest
    if: needs.update-manifest.outputs.current == 'true'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - name: Wait for Argo CD to sync and report healthy
        env:
          ARGOCD_SERVER: &#36;{{ vars.ARGOCD_SERVER }}
          ARGOCD_AUTH_TOKEN: &#36;{{ secrets.ARGOCD_AUTH_TOKEN }}
        run: |
          curl -fsSL -o "$RUNNER_TEMP/argocd" "https://$ARGOCD_SERVER/download/argocd-linux-amd64"
          chmod +x "$RUNNER_TEMP/argocd"
          "$RUNNER_TEMP/argocd" app get labflow-dev --refresh &gt; /dev/null
          "$RUNNER_TEMP/argocd" app wait labflow-dev --sync --health --operation --timeout 300
      - name: Ask the running app for its version
        env:
          APP_URL: &#36;{{ vars.LABFLOW_DEV_URL }}
        run: node ci/check-version.mjs "$APP_URL" "$GITHUB_SHA"</code></pre>
<p>Copy it into <code>.github/workflows/</code> of the code repo and replace <code>your-name</code>. Five places deserve attention:</p>
<ul>
<li><strong>Try before pushing.</strong> The image is loaded into the CI machine’s Docker, started, and must return the right SHA. A green build does not prove the image boots.</li>
<li><strong>The digest leaves through <code>outputs</code>.</strong> <code>docker/build-push-action</code> has a <code>digest</code> output. The next job reads <code>needs.build.outputs.digest</code>.</li>
<li><strong>CPU architecture.</strong> <code>platforms: linux/amd64</code> assumes your nodes are amd64. Change it for arm64 nodes; with the wrong architecture the container cannot run. Note that the trial build uses the CI machine’s architecture.</li>
<li><strong>Action versions.</strong> The file uses major numbers for readability. A real project should pin full SHAs (section 12).</li>
<li><strong>The <code>verify</code> job: a pushed commit is not yet a deployment.</strong> A successful <code>git push</code> only means the config repo changed. This job asks Argo CD to re-read Git (<code>--refresh</code>), waits for the app <code>labflow-dev</code> to be synced and healthy (<code>argocd app wait</code>), then asks the running app for <code>/version</code> (script in section 9). You must also set: the variable <code>ARGOCD_SERVER</code> (host name, without <code>https://</code>), the variable <code>LABFLOW_DEV_URL</code> (root address of the app), and the secret <code>ARGOCD_AUTH_TOKEN</code> (an Argo CD token that may only view that app). The CI machine must reach both Argo CD and the app; a closed cluster needs a runner inside that network. If the guard skipped this build because it is older, the job is skipped.</li>
</ul>
<h4>Private packages: the cluster must log in too</h4>
<p>A package newly pushed to GHCR is usually private. The <code>GITHUB_TOKEN</code> of CI does nothing for the kubelet in your cluster. You need two things. One: a Secret of type <code>docker-registry</code> holding a personal access token (classic) with only <code>read:packages</code>. Two: the name of that Secret in the Pod template. <strong>The Secret must be in the same namespace as the Pod</strong> (here <code>labflow-dev</code>); the kubelet cannot use a Secret from another namespace.</p>
<pre><code class="language-bash">kubectl create namespace labflow-dev          <span class="tok-comment"># skip if it exists</span>
read -rs GHCR_TOKEN                            <span class="tok-comment"># paste the token, press Enter; it stays out of shell history</span>
kubectl -n labflow-dev create secret docker-registry ghcr-pull --docker-server=ghcr.io --docker-username=your-name --docker-password="$GHCR_TOKEN"
unset GHCR_TOKEN</code></pre>
<pre><code class="language-yaml">spec:
  template:
    spec:
      imagePullSecrets: [{ name: ghcr-pull }]   <span class="tok-comment"># the dev overlay already adds this through patches</span></code></pre>
<p>The <code>dev</code> overlay in section 3 already declares this, so you only create the Secret. If either is missing the Pod is stuck in <code>ImagePullBackOff</code> (pull failed, waiting to retry); see why with <code>kubectl -n labflow-dev describe pod &lt;pod-name&gt;</code>. Do not commit this Secret in plain form to Git (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>). Another namespace pulling the same private package needs its own Secret and declaration. These commands have not been run on a cluster.</p>

<h3>5. Updating the manifest: the joint between CI and the cluster</h3>
<p>You can use <code>kustomize edit set image</code> (it needs the standalone <code>kustomize</code> tool). This lesson writes a short script instead, so you see what happens and can add a guard in section 6:</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/set-image.mjs</code></strong></p>
<pre><code class="language-javascript">// Write the new digest into kustomization.yaml, and refuse an older build that arrives late. No packages needed.
// node ci/set-image.mjs &lt;overlay&gt; &lt;image-name&gt; &lt;digest&gt; &lt;source-sha&gt; &lt;app-repo&gt;
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const [overlay, name, digest, sha, appRepo] = process.argv.slice(2);
const fail = (m) =&gt; { console.error('set-image: ' + m); process.exit(1); };
if (!/^sha256:[0-9a-f]{64}$/.test(digest ?? '')) fail('digest must be sha256:&lt;64 hex&gt;');
if (!/^[0-9a-f]{40}$/.test(sha ?? '')) fail('source sha must be 40 hex');

const isAncestor = (a, b) =&gt; {
  try { execFileSync('git', ['-C', appRepo, 'merge-base', '--is-ancestor', a, b], { stdio: 'ignore' }); return true; }
  catch (e) { if (e.status === 1) return false; throw e; }
};

const shaFile = &#96;&#36;{overlay}/SOURCE_SHA&#96;;
const old = fs.existsSync(shaFile) ? fs.readFileSync(shaFile, 'utf8').trim() : null;
if (old &amp;&amp; old !== sha &amp;&amp; !isAncestor(old, sha)) {
  if (isAncestor(sha, old)) {
    console.log(&#96;skip: &#36;{sha.slice(0, 7)} is older than &#36;{old.slice(0, 7)} already in Git&#96;);
    process.exit(0);
  }
  fail(&#96;history diverged between &#36;{old.slice(0, 7)} and &#36;{sha.slice(0, 7)}&#96;);
}

const file = &#96;&#36;{overlay}/kustomization.yaml&#96;;
const lines = fs.readFileSync(file, 'utf8').split('&#92;n');
const start = lines.findIndex((l) =&gt; l.trim() === &#96;- name: &#36;{name}&#96;);
if (start &lt; 0) fail(&#96;no images entry named &#36;{name}&#96;);
const pad = ' '.repeat(lines[start].indexOf('-') + 2);
let end = start + 1;
while (end &lt; lines.length &amp;&amp; lines[end].startsWith(pad)) end++;
const kept = lines.slice(start + 1, end).filter((l) =&gt; !/^&#92;s*(newTag|digest):/.test(l));
lines.splice(start + 1, end - start - 1, ...kept, &#96;&#36;{pad}digest: &#36;{digest}&#96;);
fs.writeFileSync(file, lines.join('&#92;n'));
fs.writeFileSync(shaFile, sha + '&#92;n');
console.log(&#96;set: &#36;{name} -&gt; &#36;{digest.slice(0, 19)}… from &#36;{sha.slice(0, 7)}&#96;);</code></pre>
<p>The script only understands the <code>images</code> style of this repo; it is not a general YAML editor. Run it on a copy of the config repo, then render with the real <code>kubectl kustomize</code>:</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/02-set-image.mjs</code></pre>
<div class="out">before: ghcr.io/your-name/labflow-api:sha-0000000
set: labflow-api -&gt; sha256:aae428c56a18… from aaaaaaa
after:  ghcr.io/your-name/labflow-api@sha256:aae428c56a18848e13b4f7cfe96ee79d8eb5a79fa593d9398ae9a304d2d9dc17

kustomization.yaml, images block:
images:
  - name: labflow-api
    newName: ghcr.io/your-name/labflow-api
    digest: sha256:aae428c56a18848e13b4f7cfe96ee79d8eb5a79fa593d9398ae9a304d2d9dc17

a tag instead of a digest:
exit 1: set-image: digest must be sha256:&lt;64 hex&gt;</div>
<p>(The digest here is the hash of a sample string, not of a real image.) The config repo history now answers: when did dev change image, and from which code commit.</p>
<p><strong>Where does write access to the config repo come from?</strong> <code>GITHUB_TOKEN</code> is a temporary key GitHub gives each job, but its permissions stop at the repo that holds the workflow. To push elsewhere, the workflow above uses a <strong>GitHub App</strong> (an application with its own identity) installed only on <code>labflow-gitops</code>, with content write permission. The token it mints is short-lived. A deploy key with write access is another option. Avoid a broad personal token: when that person leaves or the key leaks, many repos are affected.</p>
<p>If you keep manifests in the same repo as the code, remember two things. A commit pushed with <code>GITHUB_TOKEN</code> does not start a new workflow (apart from a few exception events). If you push with another token, filter by path so CI does not call itself forever.</p>

<h3>6. Two runs finishing in the wrong order</h3>
<p><strong>What if</strong> you merge commit A, then commit B a minute later, and the run for A takes longer? A writes last, and dev goes back to old code while every light stays green.</p>
<p>The first guard is <code>concurrency</code> (a group that runs one at a time), covered in <a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">GitHub Actions 7.2</a>. By default a group has one running and one pending run; a new pending run replaces the old pending one. <code>queue: max</code> keeps a longer queue. GitHub’s documentation also says ordering is <em>not guaranteed</em>.</p>
<p>So a second guard sits in the script: write only if the new commit is <em>not older</em> than the one recorded in <code>SOURCE_SHA</code>. Git answers that with <code>git merge-base --is-ancestor</code> (is this commit an ancestor of that one).</p>
<p><strong><code>chay/k8s-7-3-cicd/04-git-dua.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — REAL Git repos: two CI runs for two commits, the run for the OLDER commit finishes LAST.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = path.resolve(&#96;&#36;{ROOT}/.tmp-race&#96;);
const script = path.resolve(&#96;&#36;{ROOT}/ci/set-image.mjs&#96;);
const when = '2026-12-01T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (dir, ...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (dir, ...a) =&gt; spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', env }).status;
const digestOf = (s) =&gt; 'sha256:' + createHash('sha256').update(s).digest('hex');
const setImage = (clone, build) =&gt; execFileSync('node',
  [script, &#96;&#36;{clone}/apps/labflow/overlays/dev&#96;, 'labflow-api', digestOf(build.name), build.sha, &#96;&#36;{tmp}/app&#96;],
  { encoding: 'utf8', env }).trim();
const commit = (clone, build) =&gt; { git(clone, 'add', '.'); git(clone, 'commit', '-q', '-m', &#96;dev: build &#36;{build.name}&#96;); };

fs.rmSync(tmp, { recursive: true, force: true });
try {
  // source repo: commit A, then commit B
  fs.mkdirSync(&#96;&#36;{tmp}/app&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/app&#96;, 'init', '-q', '-b', 'main');
  const builds = ['A', 'B'].map((name) =&gt; {
    fs.writeFileSync(&#96;&#36;{tmp}/app/version.txt&#96;, name + '&#92;n');
    git(&#96;&#36;{tmp}/app&#96;, 'add', '.');
    git(&#96;&#36;{tmp}/app&#96;, 'commit', '-q', '-m', name);
    return { name, sha: git(&#96;&#36;{tmp}/app&#96;, 'rev-parse', 'HEAD') };
  });
  const [A, B] = builds;

  // config repo: a bare repo plays "GitHub", each CI run has its own clone
  fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, &#96;&#36;{tmp}/seed&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/seed&#96;, 'init', '-q', '-b', 'main');
  git(&#96;&#36;{tmp}/seed&#96;, 'add', '.');
  git(&#96;&#36;{tmp}/seed&#96;, 'commit', '-q', '-m', 'seed');
  execFileSync('git', ['clone', '-q', '--bare', &#96;&#36;{tmp}/seed&#96;, &#96;&#36;{tmp}/origin.git&#96;], { env });
  for (const n of ['runA', 'runB']) execFileSync('git', ['clone', '-q', &#96;&#36;{tmp}/origin.git&#96;, &#96;&#36;{tmp}/&#36;{n}&#96;], { env });

  console.log(&#96;commit A = &#36;{A.sha.slice(0, 7)} (older), commit B = &#36;{B.sha.slice(0, 7)} (newer)&#92;n&#96;);
  console.log('run B finishes first');
  console.log('  ' + setImage(&#96;&#36;{tmp}/runB&#96;, B));
  commit(&#96;&#36;{tmp}/runB&#96;, B);
  console.log(&#96;  git push -&gt; exit &#36;{tryGit(&#96;&#36;{tmp}/runB&#96;, 'push', '-q')}&#96;);

  console.log('&#92;nrun A finishes later, with a clone taken BEFORE B pushed');
  console.log('  ' + setImage(&#96;&#36;{tmp}/runA&#96;, A));
  commit(&#96;&#36;{tmp}/runA&#96;, A);
  console.log(&#96;  git push -&gt; exit &#36;{tryGit(&#96;&#36;{tmp}/runA&#96;, 'push', '-q')} (rejected: remote has commits we do not have)&#96;);
  console.log(&#96;  git pull --rebase -&gt; exit &#36;{tryGit(&#96;&#36;{tmp}/runA&#96;, 'pull', '-q', '--rebase')} (conflict on the same lines)&#96;);
  git(&#96;&#36;{tmp}/runA&#96;, 'rebase', '--abort');

  console.log('&#92;nrun A retries correctly: fetch the newest config, then run the script again');
  git(&#96;&#36;{tmp}/runA&#96;, 'fetch', '-q');
  git(&#96;&#36;{tmp}/runA&#96;, 'reset', '-q', '--hard', 'origin/main');
  console.log('  ' + setImage(&#96;&#36;{tmp}/runA&#96;, A));
  const changed = git(&#96;&#36;{tmp}/runA&#96;, 'status', '--porcelain') !== '';
  console.log(&#96;  files changed: &#36;{changed ? 'yes' : 'none'}&#96;);
  if (changed) { commit(&#96;&#36;{tmp}/runA&#96;, A); tryGit(&#96;&#36;{tmp}/runA&#96;, 'push', '-q'); }

  git(&#96;&#36;{tmp}/seed&#96;, 'pull', '-q', &#96;&#36;{tmp}/origin.git&#96;, 'main');
  const deployed = fs.readFileSync(&#96;&#36;{tmp}/seed/apps/labflow/overlays/dev/SOURCE_SHA&#96;, 'utf8').slice(0, 7);
  console.log(&#96;&#92;nGit now asks for: &#36;{deployed === B.sha.slice(0, 7) ? 'B (newer)' : 'A (older)'}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/04-git-dua.mjs</code></pre>
<div class="out">commit A = aadef1d (older), commit B = 0719d12 (newer)

run B finishes first
  set: labflow-api -&gt; sha256:df7e70e50215… from 0719d12
  git push -&gt; exit 0

run A finishes later, with a clone taken BEFORE B pushed
  set: labflow-api -&gt; sha256:559aead08264… from aadef1d
  git push -&gt; exit 1 (rejected: remote has commits we do not have)
  git pull --rebase -&gt; exit 1 (conflict on the same lines)

run A retries correctly: fetch the newest config, then run the script again
  skip: aadef1d is older than 0719d12 already in Git
  files changed: none

Git now asks for: B (newer)</div>
<p>Three things really happened in Git. One: the late push was rejected. Two: <code>pull --rebase</code> hit a conflict, and if you “resolve” it by taking your side, old code wins. Three: the right way is to take the newest config and run the script again, letting the guard decide. The workflow does not retry by itself when <code>git push</code> is rejected: the job goes red and you re-run it.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">concurrency</div><div class="lz-nsub">Fewer overlapping runs.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">SOURCE_SHA + merge-base</div><div class="lz-nsub">An older build cannot overwrite a newer one.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">rejected git push</div><div class="lz-nsub">Two writers cannot both overwrite the same branch tip (without force).</div></div></div>
</div>
<p>This guard also blocks “rolling back by re-running an old pipeline”. That is intended: roll back with <code>git revert</code> in the config repo, as in lesson 7.2.</p>
<div class="callout danger"><p><strong>After reverting the config repo, the broken build can still come back.</strong> <code>SOURCE_SHA</code> is part of the reverted commit, so it goes back to the old commit A. If someone then re-runs the job of the broken build B, the guard sees B as <em>newer</em> than A and lets it through. A new commit C on top of B that does not fix the bug brings it back too.</p></div>
<p>Run for real in Git:</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/11-revert.mjs</code></pre>
<div class="out">set: labflow-api -&gt; sha256:559aead08264… from aadef1d
set: labflow-api -&gt; sha256:df7e70e50215… from 0719d12
Git asks for: B (broken)

git revert HEAD in the config repo
Git asks for: A (good)

someone re-runs the job of build B
  set: labflow-api -&gt; sha256:df7e70e50215… from 0719d12
Git asks for: B (broken)</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · hold</span><span class="lz-t">do not re-run old jobs</span><span class="lz-d">If needed, disable the workflow for now: <code>gh workflow disable release</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · stop the damage</span><span class="lz-t">revert the config repo</span><span class="lz-d">The environment returns to build A.</span></div>
<div class="lz-step"><span class="lz-k">3 · fix the source</span><span class="lz-t">revert the code commit too, or push a fix</span><span class="lz-d">In the code repo, so the main branch no longer has the bug.</span></div>
<div class="lz-step"><span class="lz-k">4 · reopen</span><span class="lz-t">let the pipeline run again</span><span class="lz-d"><code>gh workflow enable release</code>, then <code>gh workflow run release --ref main</code>: the second command runs the latest commit of <code>main</code>, so the fix must be there. Commits pushed while it was disabled are not run afterwards by themselves, which is why <code>release.yaml</code> also declares <code>workflow_dispatch</code> for manual runs.</span></div>
</div>

<h3>7. Does CI push into the cluster, or does the cluster pull?</h3>
<p><strong>Push</strong>: the pipeline holds a cluster key and runs <code>kubectl</code> or <code>helm</code>. <strong>Pull</strong>: a controller inside the cluster, such as Argo CD, reads Git and applies it. The pipeline never touches the cluster.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PUSH · CI machine</span><span class="lz-v">Holds the cluster key. Must be able to reach the API server.</span></div>
<div class="lz-layer"><span class="lz-k">PUSH · cluster</span><span class="lz-v">Receives orders only when a pipeline runs.</span></div>
<div class="lz-layer"><span class="lz-k">PULL · CI machine</span><span class="lz-v">Holds write access to the config repo. No cluster key. To wait for the result, add a view-only Argo CD token.</span></div>
<div class="lz-layer"><span class="lz-k">PULL · cluster</span><span class="lz-v">Argo CD reaches out to Git and keeps comparing.</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/05-push-vs-pull.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật, không phải Argo CD thật) — mô hình rút gọn theo opengitops.dev và trang auto_sync của Argo CD

PUSH: CI runs kubectl once per release
  release v2                                   git=v2  cluster=v2  in sync
  someone changes the cluster by hand          git=v2  cluster=v9  DRIFT
  a while later                                git=v2  cluster=v9  DRIFT
  cluster rebuilt from nothing                 git=v2  cluster=empty  DRIFT
  nobody re-runs the pipeline                  git=v2  cluster=empty  DRIFT

PULL: a controller in the cluster follows Git (automated + selfHeal)
  release v2                                   git=v2  cluster=v2  in sync
  someone changes the cluster by hand          git=v2  cluster=v9  DRIFT
  a while later                                git=v2  cluster=v2  in sync
  cluster rebuilt from nothing                 git=v2  cluster=empty  DRIFT
  controller installed and pointed at Git      git=v2  cluster=v2  in sync</div>
<p>The simulation assumes pull has both <code>automated</code> and <code>selfHeal</code> on. With them off, Argo CD only reports the difference. It also ignores data: rebuilding a cluster from Git does not bring back PostgreSQL data (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">backups, lesson 5.4</a>).</p>
<table><thead><tr><th>Question</th><th>Push</th><th>Pull (GitOps)</th></tr></thead><tbody>
<tr><td>Where is the cluster key</td><td>In the CI system</td><td>In the cluster</td></tr>
<tr><td>Who must reach the API server</td><td>The CI machine</td><td>No need to open it to CI</td></tr>
<tr><td>Learning a deploy failed</td><td>Easy: same job</td><td>Ask Argo CD or set up notifications</td></tr>
<tr><td>Someone edits the cluster by hand</td><td>The pipeline never knows</td><td>Reported as drift, or reverted</td></tr>
<tr><td>Extra thing to look after</td><td>None</td><td>Argo CD or a similar tool</td></tr>
</tbody></table>
<p>How to choose: a small team with one cluster and no wish to run another tool is well served by push with narrow permissions. Many environments, many people and a need for a clear trail make pull worth the effort. Never let both manage the same Deployment: CI runs <code>set image</code>, Argo CD restores what Git says, and they fight.</p>

<h3>8. If you push: give CI a narrow key</h3>
<p>A common mistake is pasting the whole admin kubeconfig into a GitHub secret. The right way: a <strong>ServiceAccount</strong> (an identity for a program), a <strong>Role</strong> (the list of allowed actions in one namespace) and a <strong>RoleBinding</strong> (which ties the two). <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Lesson 8.1</a> teaches <strong>RBAC</strong> (role-based access control) properly.</p>
<p><strong>Picture it:</strong> the person changing light bulbs gets a card that opens one floor, not the key ring for the whole building.</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/deployer-role.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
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
    verbs: ["get", "list", "watch"]</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/ci/deployer-account.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci-deployer
  namespace: labflow-ci
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deployer
  namespace: labflow-ci
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: ci-deployer
subjects:
- kind: ServiceAccount
  name: ci-deployer
  namespace: labflow-ci</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/06-rbac.mjs</code></pre>
<div class="out">objects: ServiceAccount/ci-deployer, RoleBinding/ci-deployer, Role/ci-deployer

rules:
- apiGroups: [apps]
  resources: [deployments]
  verbs: [get, list, watch, patch]
- apiGroups: [apps]
  resources: [replicasets]
  verbs: [get, list, watch]

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
  patch  deployments  in labflow-ci   yes
  watch  deployments  in labflow-ci   yes
  list   replicasets  in labflow-ci   yes
  delete deployments  in labflow-ci   no
  get    secrets      in labflow-ci   no
  create pods         in labflow-ci   no
  patch  deployments  in labflow-dev  no

pull secret type: kubernetes.io/dockerconfigjson
decoded with base64 only: {"auths":{"ghcr.io":{"username":"your-name","password":"NOT-A-REAL-TOKEN","a…</div>
<p><code>replicasets</code> is there because <code>rollout undo</code> must read old ReplicaSets. The simulated part looks only at this one Role: no ClusterRoles or other bindings. The last two lines show that the image pull Secret is only <em>base64 encoded</em>, not encrypted: whoever reads the Secret can decode the token.</p>
<p>This is the push workflow, started by hand with an existing digest and the full SHA of the commit that built it. After <code>rollout status</code> it asks <code>/version</code> at the address in the environment variable <code>LABFLOW_URL</code> and compares it with that SHA (script in section 9):</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/deploy-push.yaml</code></strong></p>
<pre><code class="language-yaml">name: deploy-push
on:
  workflow_dispatch:
    inputs:
      digest:
        description: Image digest, sha256:...
        required: true
      git_sha:
        description: Full 40-character commit the image was built from
        required: true

concurrency:
  group: deploy-labflow
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: ci-demo
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - name: Write kubeconfig of the narrow ServiceAccount
        env:
          KUBECONFIG_DATA: &#36;{{ secrets.LABFLOW_DEPLOYER_KUBECONFIG }}
        run: |
          umask 077
          printf '%s' "$KUBECONFIG_DATA" &gt; "$RUNNER_TEMP/kubeconfig"
      - name: Set the image and wait for the result
        env:
          KUBECONFIG: &#36;{{ runner.temp }}/kubeconfig
          DIGEST: &#36;{{ inputs.digest }}
        run: |
          kubectl -n labflow-ci set image deployment/labflow-api api="ghcr.io/your-name/labflow-api@$DIGEST"
          if ! kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=180s; then
            kubectl -n labflow-ci rollout undo deployment/labflow-api
            exit 1
          fi
      - name: Ask the running app for its version
        env:
          APP_URL: &#36;{{ vars.LABFLOW_URL }}
          GIT_SHA: &#36;{{ inputs.git_sha }}
        run: node ci/check-version.mjs "$APP_URL" "$GIT_SHA"</code></pre>
<p><code>environment</code> is where GitHub lets you attach separate secrets and reviewers; who approves is the subject of <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">lesson 7.4</a>. A GitHub-hosted runner cannot reach the kind cluster on your laptop, so this workflow is for a cluster whose address the CI machine can reach. For long-running clusters, especially cloud ones, use <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">OIDC (sign-in with a short-lived identity)</a> so no long-lived key is stored.</p>
<h4>Building the kubeconfig for the secret <code>LABFLOW_DEPLOYER_KUBECONFIG</code></h4>
<p>A kubeconfig has three parts, like an access card: <strong>which building</strong> (the API server address, plus the CA certificate used to trust the right server), <strong>who you are</strong> (a token), and a <strong>context</strong> joining the two with a default namespace. Run these with your own admin access, pointed at the right target cluster that already has the namespace <code>labflow-ci</code>, from the folder containing <code>chay/</code>:</p>
<pre><code class="language-bash">umask 077                                      <span class="tok-comment"># files created are readable by you only</span>
kubectl apply -f chay/k8s-7-3-cicd/ci/deployer-account.yaml -f chay/k8s-7-3-cicd/ci/deployer-role.yaml
SERVER=$(kubectl config view --minify --flatten -o jsonpath='{.clusters[0].cluster.server}')
kubectl config view --minify --flatten -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d &gt; ca.crt
TOKEN=$(kubectl -n labflow-ci create token ci-deployer --duration=24h)

KC=ci-deployer.kubeconfig                      <span class="tok-comment"># a separate file; ~/.kube/config is untouched</span>
kubectl --kubeconfig="$KC" config set-cluster target --server="$SERVER" --certificate-authority=ca.crt --embed-certs=true
kubectl --kubeconfig="$KC" config set-credentials ci-deployer --token="$TOKEN"
kubectl --kubeconfig="$KC" config set-context ci --cluster=target --user=ci-deployer --namespace=labflow-ci
kubectl --kubeconfig="$KC" config use-context ci

kubectl --kubeconfig="$KC" auth can-i patch deployments   <span class="tok-comment"># must print yes</span>
gh secret set LABFLOW_DEPLOYER_KUBECONFIG --env ci-demo &lt; "$KC"
rm ca.crt "$KC"
unset TOKEN</code></pre>
<p>The <code>kubectl config</code> part was run for real with a fake server, CA and token (no cluster needed). <code>create token</code>, <code>auth can-i</code> and <code>gh secret set</code> were not run:</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/10-kubeconfig.mjs</code></pre>
<div class="out">Cluster "target" set.
User "ci-deployer" set.
Context "ci" created.
Switched to context "ci".

kubectl config view (secrets hidden by kubectl):
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://k8s.example.test:6443
  name: target
contexts:
- context:
    cluster: target
    namespace: labflow-ci
    user: ci-deployer
  name: ci
current-context: ci
kind: Config
users:
- name: ci-deployer
  user:
    token: REDACTED</div>
<div class="callout warn"><p><strong>This token expires.</strong> <code>--duration=24h</code> is only a <em>request</em>: the server may return a shorter or longer lifetime. Without it the server decides. Once expired, the <code>kubectl</code> step of the pipeline fails to authenticate and you must rebuild the secret. Fine for learning and trials, not for long-running use.</p></div>
<table><thead><tr><th>How CI gets its key</th><th>Gain</th><th>Cost</th></tr></thead><tbody>
<tr><td><code>create token</code>, pasted into a secret</td><td>Expires by itself</td><td>Replace it by hand before it expires</td></tr>
<tr><td>Long-lived token (Secret of type <code>kubernetes.io/service-account-token</code>)</td><td>No replacing</td><td>Never expires: if leaked it works until you delete that Secret. The Kubernetes docs advise it only when a short-lived token is not an option</td></tr>
<tr><td>OIDC: each run requests a short-lived identity</td><td>No long-lived key stored in GitHub</td><td>The cluster or cloud must be set up to trust GitHub; the RoleBinding must name that identity, not this ServiceAccount</td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/03-doc-workflow.mjs</code></pre>
<div class="out">ci/release.yaml  (concurrency: release-labflow-api)
  job build  needs=-
    permissions: contents:read, packages:write
    secrets:     GITHUB_TOKEN
    runs kubectl against the cluster: no
  job update-manifest  needs=build
    permissions: contents:read
    secrets:     GITOPS_APP_PRIVATE_KEY
    runs kubectl against the cluster: no
  job verify  needs=update-manifest
    permissions: contents:read
    secrets:     ARGOCD_AUTH_TOKEN
    runs kubectl against the cluster: no
ci/deploy-push.yaml  (concurrency: deploy-labflow)
  job deploy  needs=-
    permissions: contents:read
    secrets:     LABFLOW_DEPLOYER_KUBECONFIG
    runs kubectl against the cluster: YES

manifests:
  apps/labflow/base/deployment.yaml          Deployment/labflow-api
  apps/labflow/base/kustomization.yaml       Kustomization/-
  apps/labflow/base/service.yaml             Service/labflow-api
  apps/labflow/overlays/dev/kustomization.yaml Kustomization/-
  apps/labflow/overlays/kind/kustomization.yaml Kustomization/-</div>
<p>Compare the two workflows: in the GitOps one, no job runs <code>kubectl</code> against the cluster.</p>
<div class="callout danger"><p><strong>“get secrets: no” does not yet mean safe.</strong> Whoever can <code>patch</code> a Deployment can edit the Pod template: switch to their own image, mount a Secret of that namespace and read it from inside the container. The <em>RBAC good practices</em> page says permission to create workloads implicitly grants access to Secrets in that namespace. So guard the deploy key like an important secret, and separate namespaces by trust level.</p></div>

<h3>9. Green CI is not yet a running app</h3>
<p><code>kubectl set image</code> and <code>kubectl apply</code> return as soon as the API server has <em>recorded</em> the request. No new Pod is ready at that moment. To learn the result, use <code>kubectl rollout status</code> with <code>--timeout</code>: it waits, and exits non-zero on failure or timeout.</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/08-rollout-status.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
replicas=3 maxSurge=1 maxUnavailable=0 progressDeadlineSeconds=120

good image
  step 1: +1 new Pod Ready, then remove old | old Ready=2 new Ready=1
  step 2: +1 new Pod Ready, then remove old | old Ready=1 new Ready=2
  step 3: +1 new Pod Ready, then remove old | old Ready=0 new Ready=3
  rollout status: exit code 0

image that never passes readiness
  step 1: +1 new Pod, not Ready | old Ready=3 new Ready=0
  no progress for 120s -&gt; Progressing=False (ProgressDeadlineExceeded)
  rollout status: exit code != 0, 3 old Pods still serving</div>
<p>The simulation treats new Pods as ready at once or never, and skips image pull time. Remember this: after <code>progressDeadlineSeconds</code>, Kubernetes <em>marks</em> the rollout as failed but <strong>does not roll back by itself</strong>. The pipeline must do it, like the <code>rollout undo</code> line of the push workflow. In the pull model you <code>git revert</code>; to make CI wait for the result, use <code>argocd app wait</code>, as the <code>verify</code> job in <code>release.yaml</code> does.</p>
<p>A green rollout is still not enough: it only says the Pods are Ready, not that they are the build you think. Run two real servers, one old and one new:</p>
<p><strong><code>chay/k8s-7-3-cicd/07-smoke-version.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — REAL servers (app/server.mjs): "returns 200" does not prove the new build is running.
import { spawn } from 'node:child_process';
import { ROOT } from './lib.mjs';

const expected = 'bbbbbbb';
const start = (port, gitSha) =&gt; spawn('node', [&#96;&#36;{ROOT}/app/server.mjs&#96;], {
  env: { ...process.env, PORT: String(port), GIT_SHA: gitSha }, stdio: 'inherit',
});
async function get(port, p) {
  for (let i = 0; i &lt; 40; i++) {
    try { return await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{p}&#96;, { signal: AbortSignal.timeout(1000) }); }
    catch { await new Promise((r) =&gt; setTimeout(r, 100)); }
  }
  throw new Error('server did not answer');
}

const servers = [start(19900, 'aaaaaaa'), start(19901, expected)];
const timer = setTimeout(() =&gt; { servers.forEach((s) =&gt; s.kill('SIGKILL')); process.exit(1); }, 12000);
try {
  for (const [label, port] of [['old build still running', 19900], ['new build', 19901]]) {
    const health = await get(port, '/healthz');
    const { gitSha } = await (await get(port, '/version')).json();
    console.log(&#96;&#36;{label}:&#96;);
    console.log(&#96;  GET /healthz -&gt; &#36;{health.status}            naive smoke test: PASS&#96;);
    console.log(&#96;  GET /version -&gt; gitSha=&#36;{gitSha}  expected=&#36;{expected}  version check: &#36;{gitSha === expected ? 'PASS' : 'FAIL'}&#96;);
  }
} finally {
  clearTimeout(timer);
  servers.forEach((s) =&gt; s.kill('SIGTERM'));
}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/07-smoke-version.mjs</code></pre>
<div class="out">old build still running:
  GET /healthz -&gt; 200            naive smoke test: PASS
  GET /version -&gt; gitSha=aaaaaaa  expected=bbbbbbb  version check: FAIL
new build:
  GET /healthz -&gt; 200            naive smoke test: PASS
  GET /version -&gt; gitSha=bbbbbbb  expected=bbbbbbb  version check: PASS</div>
<p>Both sample workflows make this comparison with the same script. It asks repeatedly because the new build may be slow to appear, and exits 1 if it is still wrong after the last try:</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/check-version.mjs</code></strong></p>
<pre><code class="language-javascript">// Ask /version until it reports the expected commit; exit 1 when out of tries. No packages needed.
// node ci/check-version.mjs &lt;base-url&gt; &lt;git-sha&gt; [tries] [delay-ms]
const [base, expected, tries = '30', delay = '5000'] = process.argv.slice(2);
if (!base || !expected) {
  console.error('check-version: need &lt;base-url&gt; &lt;git-sha&gt;');
  process.exit(2);
}

let seen = 'no answer';
for (let i = 1; i &lt;= Number(tries); i++) {
  try {
    const res = await fetch(new URL('/version', base), { signal: AbortSignal.timeout(5000) });
    seen = res.ok ? (await res.json()).gitSha : &#96;HTTP &#36;{res.status}&#96;;
  } catch {
    seen = 'no answer';
  }
  if (seen === expected) {
    console.log(&#96;ok: gitSha=&#36;{seen} (try &#36;{i})&#96;);
    process.exit(0);
  }
  if (i &lt; Number(tries)) await new Promise((r) =&gt; setTimeout(r, Number(delay)));
}
console.error(&#96;check-version: expected &#36;{expected}, last saw &#36;{seen}&#96;);
process.exit(1);</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/09-check-version.mjs</code></pre>
<div class="out">server runs aaaaaaa, pipeline expects aaaaaaa
  ok: gitSha=aaaaaaa
  exit 0
server runs aaaaaaa, pipeline expects bbbbbbb
  check-version: expected bbbbbbb, last saw aaaaaaa
  exit 1</div>
<p>In <code>deploy-push.yaml</code> a wrong version turns the job red but does <em>not</em> <code>undo</code> automatically: the cause may be a mistyped URL or SHA, so look before deciding. Neither workflow has been run on GitHub; only the version check script was run for real.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a smoke test that only asks “is it 200”.</strong> The old build also returns 200. If the manifest did not change (the script wrote the wrong overlay, Argo CD has not synced), everything stays green. Avoid it: ask <code>/version</code> through the app’s URL and compare it with the SHA.</p></div>
<p><strong>Another way: compare the Pod digest.</strong> This command prints each Pod with its <code>imageID</code>. The part after <code>@</code> should be the digest you just pushed; old Pods that are shutting down may still be listed. The shape of <code>imageID</code> depends on the container runtime, and the command has not been tried on a cluster.</p>
<pre><code class="language-bash">kubectl -n labflow-ci get pods -l app=labflow-api -o jsonpath='{range .items[*]}{.metadata.name}{"  "}{.status.containerStatuses[0].imageID}{"&#92;n"}{end}'</code></pre>
<pre><code class="language-yaml">  - apiGroups: [""]          <span class="tok-comment"># add to the rules of the ci-deployer Role</span>
    resources: ["pods"]
    verbs: ["get", "list"]</code></pre>
<p>The <code>ci-deployer</code> Role of section 8 <strong>cannot</strong> read Pods, so CI using the narrow key would be refused. To compare digests, add the YAML rule above (<code>get</code>, <code>list</code> on <code>pods</code>, apiGroup <code>""</code>). If you would rather not widen it, keep asking <code>/version</code> through the URL; that needs no extra cluster permission and no <code>port-forward</code> (which requires <code>pods/portforward</code>).</p>

<h3>10. Step by step on your kind cluster</h3>
<p>A kind cluster does not have your registry, so we build locally and load images straight into it (lesson 0.1). Images loaded this way are referred to by <em>tag</em>, not by a registry digest. The lesson uses its own namespace <code>labflow-ci</code> so it does not collide with the app Argo CD manages from lesson 7.2.</p>
<pre><code class="language-bash">cd chay/k8s-7-3-cicd
docker build -t labflow-api:v1 --build-arg GIT_SHA=v1 app
docker build -t labflow-api:v2 --build-arg GIT_SHA=v2 app
kind load docker-image labflow-api:v1 labflow-api:v2 --name labflow

kubectl create namespace labflow-ci
kubectl apply -k gitops/apps/labflow/overlays/kind
kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=120s

# play the push pipeline
kubectl -n labflow-ci set image deployment/labflow-api api=labflow-api:v2
kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=120s
kubectl -n labflow-ci port-forward service/labflow-api 8080:80
# keep that running; open another terminal window:
curl -s http://127.0.0.1:8080/version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> both <code>rollout status</code> calls end with a message that the rollout succeeded; <code>curl</code> returns JSON whose <code>gitSha</code> is <code>v2</code>. <strong>Done when:</strong> it really says <code>v2</code>, and <code>echo $?</code> after <code>rollout status</code> prints <code>0</code>.</p></div>
<pre><code class="language-bash"># run in the second window (cd chay/k8s-7-3-cicd); port-forward stays open in the first
# a broken release: this tag was never built
kubectl -n labflow-ci set image deployment/labflow-api api=labflow-api:khong-co
kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=60s; echo "exit=$?"
kubectl -n labflow-ci get pods
curl -s http://127.0.0.1:8080/version   # check BEFORE undo: must still be v2
kubectl -n labflow-ci rollout undo deployment/labflow-api

# the narrow key: ask about permissions without creating a key
kubectl apply -f ci/deployer-account.yaml -f ci/deployer-role.yaml
kubectl auth can-i patch deployments -n labflow-ci --as=system:serviceaccount:labflow-ci:ci-deployer
kubectl auth can-i get secrets -n labflow-ci --as=system:serviceaccount:labflow-ci:ci-deployer</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>rollout status</code> reports that it timed out and <code>exit</code> is not 0; in the Pod list the three old Pods are still <code>Running</code> and Ready, one new Pod shows an image pull error (<code>ErrImagePull</code> or <code>ImagePullBackOff</code>); after <code>undo</code> the broken Pod is gone. The two <code>can-i</code> questions answer <code>yes</code> then <code>no</code>. <strong>Done when:</strong> while the broken release is hanging (before <code>undo</code>), the <code>curl</code> line before <code>undo</code> (through the <code>port-forward</code> still open from the block above) returns <code>v2</code>.</p></div>
<p>If you need a real key for experiments, <code>kubectl create token ci-deployer -n labflow-ci</code> issues one with an expiry (section 8 shows how to build a kubeconfig from it). Never paste it into chat, Git or a screenshot.</p>

<h3>11. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">checks identity and rights</span><span class="lz-d">CI (push) or Argo CD (pull) asks to change the image. RBAC answers yes or no.</span></div>
<div class="lz-step"><span class="lz-k">etcd</span><span class="lz-t">stores the new Pod template</span><span class="lz-d">The command returns after this; nothing runs yet.</span></div>
<div class="lz-step"><span class="lz-k">controller manager</span><span class="lz-t">creates a new ReplicaSet</span><span class="lz-d">Scales new up and old down within maxSurge/maxUnavailable.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">picks nodes</span><span class="lz-d">For each new Pod.</span></div>
<div class="lz-step"><span class="lz-k">kubelet + runtime</span><span class="lz-t">pull, run, probe</span><span class="lz-d">This is where ImagePullBackOff is born.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">takes in Ready Pods</span><span class="lz-d">Only now do users meet the new build.</span></div>
</div>

<h3>12. What attackers aim at</h3>
<p>A pipeline can push images and change production, so it is a valuable target. In March 2025 the tags of the action <code>tj-actions/changed-files</code> were moved to a malicious commit whose code printed the runner’s secrets into logs (CVE-2025-30066).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim">GitHub Actions 4.2 — @v4 is a pointer</a>: pin <code>uses:</code> to a full SHA. It is the “tags can move” lesson of section 2, this time for actions.</p></div>
<ul>
<li><strong>What if the kubeconfig secret leaks?</strong> The thief can do exactly what the Role allows, plus the detour through the Pod template from section 8. Revoke, reissue, review history.</li>
<li><strong>What if someone overwrites an image in the registry?</strong> With a pinned digest the cluster still pulls the original. But a digest does not say the image is <em>clean</em>; signing and verification are in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">lesson 8.4</a>.</li>
<li><strong>What if the config repo is taken over?</strong> With pull, writing to Git is almost the same as deploying. Protect the branch for real environments.</li>
</ul>

<h3>13. How cuongthai.com does this, and when you do NOT need it</h3>
<p>cuongthai.com runs Docker Compose on one VPS. Images are built on a home machine and pushed to a registry; the VPS pulls and swaps them, then runs a smoke test. In essence that already is push-style CI/CD driven by a script. Compare four real events:</p>
<table><thead><tr><th>What happened</th><th>What in this lesson helps</th><th>What does not</th></tr></thead><tbody>
<tr><td>02/07/2026: a half-built release lacked a route and returned 404</td><td>Version check and smoke test of core routes</td><td>Kubernetes cannot know a route is missing if no probe asks for it</td></tr>
<tr><td>03/07/2026: two deploys raced, schema lagged behind the image</td><td>One deploy path, queueing, blocking old builds</td><td>Migration ordering still has to be designed</td></tr>
<tr><td>18/08/2026: image built from the wrong Dockerfile, API returned 502 for about seven minutes</td><td>Try the image before pushing; readiness with <code>maxUnavailable: 0</code> keeps old Pods</td><td>Without a readiness probe a broken Pod may briefly count as fine</td></tr>
<tr><td>23/09/2026: the script ran <code>git push</code> on whatever HEAD was at the moment of pushing to GitHub, not the deployed commit, so 26 undeployed commits went up</td><td>Fix the SHA at the start; record digest and <code>SOURCE_SHA</code></td><td>Your own script must still pass the right variable</td></tr>
</tbody></table>
<p><strong>When you do not need it yet:</strong> with one VPS, one person deploying and short interruptions acceptable, keep Compose. Still borrow three habits: pin images by digest or per-commit tag, try the image before pushing, and smoke test the version. Move to a pipeline into a cluster when you actually have a cluster.</p>

<h3>How companies do it</h3>
<ul>
<li>Manifests live in Git and change through pull requests like code. No hand-typed <code>kubectl apply</code> on production.</li>
<li>Build the image <em>once</em> and carry that same digest through dev, staging and prod (lesson 7.4). Do not rebuild per environment.</li>
<li>Each environment has its own namespace or cluster, permissions and secrets.</li>
<li>Developers usually only read production; write access belongs to the pipeline or the GitOps controller.</li>
<li>There is a runbook for a red deployment: read events, read logs, where to roll back, whom to tell.</li>
<li>Actions are pinned by SHA, with a tool that proposes updates.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — “Why not deploy with the <code>latest</code> tag?”</strong> Model answer: you cannot tell what is running, two nodes may run two builds, and there is nothing to point back to. <em>Follow-up:</em> “Why does pushing a new image not roll the Deployment?” Because the Pod template did not change. <em>Common mistake:</em> saying <code>latest</code> is always the newest image.</p>
<p><strong>1–2 years — “Describe the pipeline from commit to cluster.”</strong> Model answer: test, build, try the image, push, write the digest into the manifest, apply (push) or sync (pull), wait for the rollout, smoke test. <em>Follow-up:</em> “Why can <code>kubectl apply</code> succeed and still fail?” It only records the wish. <em>Common mistake:</em> stopping at apply.</p>
<p><strong>1–2 years — “How do push and pull differ?”</strong> Model answer: in who holds the cluster key and whether there is continuous comparison. <em>Follow-up:</em> “Why is pull not automatically safer in every way?” Git write access and the controller itself become targets. <em>Common mistake:</em> describing GitOps as “CI running kubectl from Git”.</p>
<p><strong>3+ years — “Two builds finish in the wrong order. How do you stop it?”</strong> Model answer: queue with concurrency, and check the ancestor relation between the new commit and the recorded one. <em>Follow-up:</em> “Why is concurrency alone not enough?” Ordering is not guaranteed and re-running an old run still gets through. <em>Common mistake:</em> “try <code>git push -f</code>”.</p>

<h3>Full code of the remaining files</h3>
<p>Copy each block to the path shown above it, stand in the folder that contains <code>chay/</code> and run. You need not type <code>ci/deployer-account.yaml</code>: program 06 generates it.</p>
<p><strong><code>chay/k8s-7-3-cicd/lib.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-7-3-cicd';
export const readAll = (p) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{p}&#96;, 'utf8')).filter(Boolean);
export const kubectl = (...args) =&gt; execFileSync('kubectl', args, {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
});</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/02-set-image.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — run the very ci/set-image.mjs on a copy of the config repo, render with the REAL kubectl kustomize.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { ROOT, kubectl } from './lib.mjs';

const tmp = &#96;&#36;{ROOT}/.tmp-set&#96;;
const overlay = &#96;&#36;{tmp}/apps/labflow/overlays/dev&#96;;
const image = () =&gt; yaml.loadAll(kubectl('kustomize', overlay)).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0].image;

fs.rmSync(tmp, { recursive: true, force: true });
try {
  fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, tmp, { recursive: true });
  console.log('before:', image());
  const digest = 'sha256:' + createHash('sha256').update('labflow-api build A').digest('hex');
  const sha = 'a'.repeat(40);
  process.stdout.write(execFileSync('node', [&#96;&#36;{ROOT}/ci/set-image.mjs&#96;, overlay, 'labflow-api', digest, sha, '.'], { encoding: 'utf8' }));
  console.log('after: ', image());
  console.log('&#92;nkustomization.yaml, images block:');
  const text = fs.readFileSync(&#96;&#36;{overlay}/kustomization.yaml&#96;, 'utf8');
  console.log(text.slice(text.indexOf('images:')).trimEnd());
  console.log('&#92;na tag instead of a digest:');
  try {
    execFileSync('node', [&#96;&#36;{ROOT}/ci/set-image.mjs&#96;, overlay, 'labflow-api', 'latest', sha, '.'], { stdio: 'pipe' });
  } catch (e) {
    console.log(&#96;exit &#36;{e.status}: &#36;{e.stderr.toString().trim()}&#96;);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/03-doc-workflow.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — parse both workflows and every manifest with js-yaml: permissions, secrets, which job touches the cluster.
import fs from 'node:fs';
import { ROOT, readAll } from './lib.mjs';

for (const f of ['ci/release.yaml', 'ci/deploy-push.yaml']) {
  const [wf] = readAll(f);
  console.log(&#96;&#36;{f}  (concurrency: &#36;{wf.concurrency.group})&#96;);
  for (const [id, job] of Object.entries(wf.jobs)) {
    const text = JSON.stringify(job);
    const secrets = [...new Set([...text.matchAll(/secrets&#92;.([A-Z_]+)/g)].map((m) =&gt; m[1]))];
    console.log(&#96;  job &#36;{id}  needs=&#36;{job.needs ?? '-'}&#96;);
    console.log(&#96;    permissions: &#36;{Object.entries(job.permissions).map((e) =&gt; e.join(':')).join(', ')}&#96;);
    console.log(&#96;    secrets:     &#36;{secrets.join(', ') || '-'}&#96;);
    console.log(&#96;    runs kubectl against the cluster: &#36;{/kubectl /.test(text) ? 'YES' : 'no'}&#96;);
  }
}

console.log('&#92;nmanifests:');
for (const f of fs.readdirSync(&#96;&#36;{ROOT}/gitops&#96;, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml')).sort())
  console.log(&#96;  &#36;{f.padEnd(42)} &#36;{readAll(&#96;gitops/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/05-push-vs-pull.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — the same three events, two delivery models.
console.log('MÔ PHỎNG (không phải Kubernetes thật, không phải Argo CD thật) — mô hình rút gọn theo opengitops.dev và trang auto_sync của Argo CD&#92;n');

function run(model) {
  const s = { git: 'v1', cluster: 'v1' };
  const sync = () =&gt; { if (model === 'pull') s.cluster = s.git; };
  const log = (e) =&gt; console.log(&#96;  &#36;{e.padEnd(44)} git=&#36;{s.git}  cluster=&#36;{s.cluster}  &#36;{s.git === s.cluster ? 'in sync' : 'DRIFT'}&#96;);
  console.log(model === 'push' ? 'PUSH: CI runs kubectl once per release' : 'PULL: a controller in the cluster follows Git (automated + selfHeal)');

  s.git = 'v2';
  if (model === 'push') s.cluster = 'v2'; else sync();
  log('release v2');

  s.cluster = 'v9';
  log('someone changes the cluster by hand');
  sync();
  log('a while later');

  s.cluster = 'empty';
  log('cluster rebuilt from nothing');
  sync();
  log(model === 'push' ? 'nobody re-runs the pipeline' : 'controller installed and pointed at Git');
  console.log('');
}
run('push');
run('pull');</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/06-rbac.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — ServiceAccount + RoleBinding generated by the REAL kubectl, Role read from ci/deployer-role.yaml; simulate "is it allowed?".
import fs from 'node:fs';
import yaml from 'js-yaml';
import { ROOT, kubectl, readAll } from './lib.mjs';

const ns = ['-n', 'labflow-ci', '--dry-run=client', '-o', 'yaml'];
const parts = [
  kubectl('create', 'serviceaccount', 'ci-deployer', ...ns),
  kubectl('create', 'rolebinding', 'ci-deployer', '--role=ci-deployer', '--serviceaccount=labflow-ci:ci-deployer', ...ns),
];
fs.writeFileSync(&#96;&#36;{ROOT}/ci/deployer-account.yaml&#96;, parts.join('---&#92;n'));
const [role] = readAll('ci/deployer-role.yaml');
const docs = [...readAll('ci/deployer-account.yaml'), role];
console.log('objects:', docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', '));
console.log('&#92;nrules:');
console.log(yaml.dump(role.rules, { flowLevel: 2 }).trimEnd());

console.log('&#92;nMÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/');
const canI = (verb, group, resource, namespace) =&gt; namespace === role.metadata.namespace &amp;&amp; role.rules.some(
  (r) =&gt; r.apiGroups.includes(group) &amp;&amp; r.resources.includes(resource) &amp;&amp; r.verbs.includes(verb));
for (const [verb, group, res, space] of [
  ['patch', 'apps', 'deployments', 'labflow-ci'],
  ['watch', 'apps', 'deployments', 'labflow-ci'],
  ['list', 'apps', 'replicasets', 'labflow-ci'],
  ['delete', 'apps', 'deployments', 'labflow-ci'],
  ['get', '', 'secrets', 'labflow-ci'],
  ['create', '', 'pods', 'labflow-ci'],
  ['patch', 'apps', 'deployments', 'labflow-dev'],
]) console.log(&#96;  &#36;{verb.padEnd(7)}&#36;{res.padEnd(13)}in &#36;{space.padEnd(13)}&#36;{canI(verb, group, res, space) ? 'yes' : 'no'}&#96;);

const pull = yaml.load(kubectl('create', 'secret', 'docker-registry', 'ghcr-pull', '--docker-server=ghcr.io',
  '--docker-username=your-name', '--docker-password=NOT-A-REAL-TOKEN', ...ns));
console.log(&#96;&#92;npull secret type: &#36;{pull.type}&#96;);
console.log('decoded with base64 only:', Buffer.from(pull.data['.dockerconfigjson'], 'base64').toString().slice(0, 76) + '…');</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/08-rollout-status.mjs</code></strong></p>
<pre><code class="language-javascript">// 08 — how CI waits for a result: read the very deployment.yaml, simulate a good release and one that never becomes Ready.
import { readAll } from './lib.mjs';

const [dep] = readAll('gitops/apps/labflow/base/deployment.yaml');
const { replicas, progressDeadlineSeconds: deadline } = dep.spec;
const { maxSurge, maxUnavailable } = dep.spec.strategy.rollingUpdate;
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log(&#96;replicas=&#36;{replicas} maxSurge=&#36;{maxSurge} maxUnavailable=&#36;{maxUnavailable} progressDeadlineSeconds=&#36;{deadline}&#92;n&#96;);

function rollout(label, newBecomesReady) {
  console.log(label);
  let oldReady = replicas, newReady = 0, step = 0;
  while (newReady &lt; replicas) {
    step++;
    const extra = Math.min(maxSurge, replicas - newReady);
    if (!newBecomesReady) {
      console.log(&#96;  step &#36;{step}: +&#36;{extra} new Pod, not Ready | old Ready=&#36;{oldReady} new Ready=&#36;{newReady}&#96;);
      console.log(&#96;  no progress for &#36;{deadline}s -&gt; Progressing=False (ProgressDeadlineExceeded)&#96;);
      console.log(&#96;  rollout status: exit code != 0, &#36;{oldReady} old Pods still serving&#96;);
      return;
    }
    newReady += extra;
    const remove = Math.max(0, oldReady + newReady - (replicas - maxUnavailable));
    oldReady -= Math.min(remove, oldReady);
    console.log(&#96;  step &#36;{step}: +&#36;{extra} new Pod Ready, then remove old | old Ready=&#36;{oldReady} new Ready=&#36;{newReady}&#96;);
  }
  console.log('  rollout status: exit code 0');
}
rollout('good image', true);
console.log('');
rollout('image that never passes readiness', false);</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/09-check-version.mjs</code></strong></p>
<pre><code class="language-javascript">// 09 — run the very ci/check-version.mjs against a REAL server: right build exits 0, old build exits 1.
import { spawn, spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const server = spawn('node', [&#96;&#36;{ROOT}/app/server.mjs&#96;], {
  env: { ...process.env, PORT: '19902', GIT_SHA: 'aaaaaaa' }, stdio: 'inherit',
});
try {
  for (const expected of ['aaaaaaa', 'bbbbbbb']) {
    const r = spawnSync('node', [&#96;&#36;{ROOT}/ci/check-version.mjs&#96;, 'http://127.0.0.1:19902', expected, '20', '100'],
      { encoding: 'utf8', timeout: 20000 });
    console.log(&#96;server runs aaaaaaa, pipeline expects &#36;{expected}&#96;);
    console.log(&#96;  &#36;{(r.stdout + r.stderr).trim().replace(/&#92;(try &#92;d+&#92;)/, '')}&#96;.trimEnd());
    console.log(&#96;  exit &#36;{r.status}&#96;);
  }
} finally {
  server.kill('SIGTERM');
}</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/10-kubeconfig.mjs</code></strong></p>
<pre><code class="language-javascript">// 10 — build the narrow kubeconfig with the REAL kubectl config, no cluster. Server, CA and token are FAKE.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = &#96;&#36;{ROOT}/.tmp-kc&#96;;
const file = &#96;&#36;{tmp}/ci-deployer.kubeconfig&#96;;
const kc = (...a) =&gt; execFileSync('kubectl', [&#96;--kubeconfig=&#36;{file}&#96;, 'config', ...a], { encoding: 'utf8' }).trim();

fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
try {
  fs.writeFileSync(&#96;&#36;{tmp}/ca.crt&#96;, 'NOT-A-REAL-CA&#92;n');
  console.log(kc('set-cluster', 'target', '--server=https://k8s.example.test:6443', &#96;--certificate-authority=&#36;{tmp}/ca.crt&#96;, '--embed-certs=true'));
  console.log(kc('set-credentials', 'ci-deployer', '--token=NOT-A-REAL-TOKEN'));
  console.log(kc('set-context', 'ci', '--cluster=target', '--user=ci-deployer', '--namespace=labflow-ci'));
  console.log(kc('use-context', 'ci'));
  console.log('&#92;nkubectl config view (secrets hidden by kubectl):');
  console.log(kc('view'));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/11-revert.mjs</code></strong></p>
<pre><code class="language-javascript">// 11 — REAL Git repos: after git revert in the config repo, re-running the broken build still gets THROUGH the guard.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = path.resolve(&#96;&#36;{ROOT}/.tmp-revert&#96;);
const script = path.resolve(&#96;&#36;{ROOT}/ci/set-image.mjs&#96;);
const when = '2026-12-01T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (dir, ...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const digestOf = (s) =&gt; 'sha256:' + createHash('sha256').update(s).digest('hex');
const setImage = (clone, build) =&gt; execFileSync('node',
  [script, &#96;&#36;{clone}/apps/labflow/overlays/dev&#96;, 'labflow-api', digestOf(build.name), build.sha, &#96;&#36;{tmp}/app&#96;],
  { encoding: 'utf8', env }).trim();
const commit = (clone, build) =&gt; { git(clone, 'add', '.'); git(clone, 'commit', '-q', '-m', &#96;dev: build &#36;{build.name}&#96;); };

fs.rmSync(tmp, { recursive: true, force: true });
try {
  // source repo: commit A, then commit B
  fs.mkdirSync(&#96;&#36;{tmp}/app&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/app&#96;, 'init', '-q', '-b', 'main');
  const builds = ['A', 'B'].map((name) =&gt; {
    fs.writeFileSync(&#96;&#36;{tmp}/app/version.txt&#96;, name + '&#92;n');
    git(&#96;&#36;{tmp}/app&#96;, 'add', '.');
    git(&#96;&#36;{tmp}/app&#96;, 'commit', '-q', '-m', name);
    return { name, sha: git(&#96;&#36;{tmp}/app&#96;, 'rev-parse', 'HEAD') };
  });
  const [A, B] = builds;

  // config repo: a bare repo plays "GitHub", each CI run has its own clone
  fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, &#96;&#36;{tmp}/seed&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/seed&#96;, 'init', '-q', '-b', 'main');
  git(&#96;&#36;{tmp}/seed&#96;, 'add', '.');
  git(&#96;&#36;{tmp}/seed&#96;, 'commit', '-q', '-m', 'seed');
  execFileSync('git', ['clone', '-q', '--bare', &#96;&#36;{tmp}/seed&#96;, &#96;&#36;{tmp}/origin.git&#96;], { env });
  execFileSync('git', ['clone', '-q', &#96;&#36;{tmp}/origin.git&#96;, &#96;&#36;{tmp}/cfg&#96;], { env });

  const cfg = &#96;&#36;{tmp}/cfg&#96;;
  const asks = () =&gt; {
    const sha = fs.readFileSync(&#96;&#36;{cfg}/apps/labflow/overlays/dev/SOURCE_SHA&#96;, 'utf8').trim();
    return sha === B.sha ? 'B (broken)' : 'A (good)';
  };
  for (const build of [A, B]) { console.log(setImage(cfg, build)); commit(cfg, build); }
  console.log(&#96;Git asks for: &#36;{asks()}&#96;);

  console.log('&#92;ngit revert HEAD in the config repo');
  git(cfg, 'revert', '--no-edit', 'HEAD');
  console.log(&#96;Git asks for: &#36;{asks()}&#96;);

  console.log('&#92;nsomeone re-runs the job of build B');
  console.log('  ' + setImage(cfg, B));
  commit(cfg, B);
  console.log(&#96;Git asks for: &#36;{asks()}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-tag-digest.mjs</code>. In the file change <code>push('v1', 'labflow-api build B')</code> to <code>push('v2', …)</code> (keep the second argument), predict what node-b runs, then run it again.</li>
<li>Run <code>04-git-dua.mjs</code>. Then switch the guard off: in <code>ci/set-image.mjs</code> change <code>if (old &amp;&amp; old !== sha</code> to <code>if (false &amp;&amp; old &amp;&amp; old !== sha</code>, run again and read the last line. Restore the script.</li>
<li>In <code>gitops/apps/labflow/base/deployment.yaml</code> set <code>maxSurge</code> to <code>2</code>, run <code>08-rollout-status.mjs</code>, compare the number of steps and new Pods per step. Restore <code>1</code>.</li>
<li>If you have a cluster: do all of section 10.</li>
</ol><p><strong>Done when:</strong> for step 1 you can explain in one sentence why node-b changed or not; in step 2 the last line becomes <code>A (older)</code> with the guard off and returns to <code>B (newer)</code> after restoring; in step 3 the good release takes only two steps; in step 4 <code>/version</code> still returns <code>v2</code> while the broken release is hanging.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CI/CD</span><span class="v">Machines check and package code, then take it to where it runs.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">An image name that can be pointed at another image.</span></div>
<div class="kv"><span class="k">Digest</span><span class="v">An identifier computed from image content; it cannot be repointed.</span></div>
<div class="kv"><span class="k">Push model</span><span class="v">The pipeline holds cluster rights and applies changes itself.</span></div>
<div class="kv"><span class="k">Pull model</span><span class="v">A controller in the cluster reads Git and applies it.</span></div>
<div class="kv"><span class="k">ServiceAccount</span><span class="v">The account a program uses to call the API server.</span></div>
<div class="kv"><span class="k">Smoke test</span><span class="v">A few quick checks right after a deployment.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Deploying into a cluster means changing the image address in the Pod template; the Deployment rolls the Pods.</li>
<li>Real environments pin digests; a tag is a movable pointer.</li>
<li>CI tries the image before pushing, then writes the digest into the config repo.</li>
<li>Stop old builds overwriting new ones with both queueing and a commit ancestor check.</li>
<li>With push, keep the cluster key narrow; with pull, guard Git write access.</li>
<li>Report done only when the rollout succeeded and the right version is answering.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Images</span><span class="lc-sub">Tags, digests, default imagePullPolicy and private registries.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automation from CI Pipelines</span><span class="lc-sub">The CI steps that update a config repo for GitOps.</span></span>
</a>
<a class="link-card" href="https://github.com/docker/build-push-action" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">docker/build-push-action</span><span class="lc-sub">Inputs and outputs of the build action, including the digest.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Control workflow concurrency</span><span class="lc-sub">Which run executes, which waits, and the limits on ordering.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — RBAC good practices</span><span class="lc-sub">Why creating or editing workloads is more powerful than it looks.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Advisory GHSA-mrrh-fwg8-r2c3 (tj-actions)</span><span class="lc-sub">The official description of the 2025 supply-chain incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · CI/CD vào cụm</span>
<h2>CI/CD vào cụm là đổi đúng một dòng ảnh trong manifest, rồi chứng minh bản mới đã chạy</h2>
<p class="lead">Bạn trộn mã vào nhánh chính. Làm sao đúng bản đó lên cụm, mà không ai phải gõ lệnh tay? Học xong, bạn dựng được đường đi từ commit tới Pod, chọn được giữa “CI đẩy” và “cụm tự kéo”, và không báo “xanh” khi app chưa chạy.</p>
<p>Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code> và <code>git</code>. Các chương trình trong bài chạy <em>không cần cụm</em>. Phần thực hành trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1). Bản kubectl này đã hết hỗ trợ; máy bạn hãy dùng bản còn hỗ trợ. Các workflow GitHub Actions trong bài <strong>chưa được chạy trên GitHub</strong>: chúng mới được đọc lại bằng js-yaml.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3 — Deploy an toàn</a> và <a href="/courses/docker/learn?lessonSlug=dk-16-3-ci-ghcr-deploy">Docker 16.3 — CI build, GHCR, deploy</a>: CI dựng ảnh, đẩy lên kho ảnh, đưa lên máy chủ qua SSH, smoke test rồi quay lui. Bài này không giảng lại. Bài này hỏi: khi đích là một cụm, bước “đưa lên” đổi thế nào.</p></div>

<h3>1. Con đường từ commit tới Pod</h3>
<p><strong>CI</strong> (Continuous Integration — tích hợp liên tục) là phần máy tự kiểm và đóng gói mã mỗi lần có thay đổi. <strong>CD</strong> (Continuous Delivery/Deployment — chuyển giao, triển khai liên tục) là phần đưa gói đó tới nơi chạy.</p>
<p><strong>Liên tưởng:</strong> bếp trung tâm của chuỗi quán nấu xong thì đóng hộp, dán <em>số niêm phong</em>. Đó là CI. Sau đó ai đó phải ghi vào sổ “chi nhánh dùng hộp số này”, và chi nhánh đổi hộp. Đó là CD. Hộp không có số niêm phong thì không ai biết quán đang bán mẻ nào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Git (mã)</span><span class="lz-t">commit vào main</span><span class="lz-d">Mỗi commit có một mã SHA riêng.</span></div>
<div class="lz-step"><span class="lz-k">2 · CI</span><span class="lz-t">dựng ảnh và chạy thử</span><span class="lz-d">Ảnh hỏng thì dừng ngay, chưa đẩy đi đâu.</span></div>
<div class="lz-step"><span class="lz-k">3 · kho ảnh</span><span class="lz-t">đẩy ảnh, nhận digest</span><span class="lz-d">Digest là số niêm phong của đúng ảnh đó.</span></div>
<div class="lz-step"><span class="lz-k">4 · manifest</span><span class="lz-t">ghi digest mới</span><span class="lz-d">Đây là lúc “ý muốn” đổi.</span></div>
<div class="lz-step"><span class="lz-k">5 · cụm</span><span class="lz-t">cuộn Pod</span><span class="lz-d">Deployment làm như ở chương 2.</span></div>
<div class="lz-step"><span class="lz-k">6 · kiểm</span><span class="lz-t">đúng bản, đã sẵn sàng</span><span class="lz-d">Chưa qua bước này thì chưa xong.</span></div>
</div>
<p>Khác biệt lớn so với deploy bằng SSH: bạn không bảo cụm “tắt container này, chạy container kia”. Bạn chỉ đổi <em>trạng thái mong muốn</em>. <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">Cập nhật dần (bài 2.2)</a> lo phần còn lại.</p>

<h3>2. Tag dời được, digest thì không</h3>
<p>Một địa chỉ ảnh có dạng <code>kho/tên:tag</code> hoặc <code>kho/tên@digest</code>. <strong>Tag</strong> (nhãn phiên bản) là cái tên người đặt, và có thể bị trỏ sang ảnh khác. <strong>Digest</strong> (mã băm nội dung, dạng <code>sha256:…</code>) được tính từ chính nội dung ảnh: nội dung khác thì mã khác.</p>
<p>Còn một mảnh nữa: <code>imagePullPolicy</code> (khi nào kubelet kéo ảnh). Nếu bạn không ghi, giá trị mặc định phụ thuộc cách viết địa chỉ. Chương trình dưới mô phỏng một kho ảnh và hai node:</p>
<p><strong><code>chay/k8s-7-3-cicd/01-tag-digest.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — tag là con trỏ dời được, digest là mã băm của nội dung. Kèm quy tắc imagePullPolicy mặc định.
import { createHash } from 'node:crypto';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/containers/images/&#92;n');

const registry = { blobs: new Map(), tags: new Map() };
function push(tag, content) {
  const digest = 'sha256:' + createHash('sha256').update(content).digest('hex');
  registry.blobs.set(digest, content);
  registry.tags.set(tag, digest);
  return digest;
}
const short = (d) =&gt; d.slice(0, 19) + '…';

function defaultPolicy(ref) {
  if (ref.includes('@')) return 'IfNotPresent';
  const last = ref.split('/').at(-1);
  const tag = last.includes(':') ? last.split(':')[1] : null;
  return tag === null || tag === 'latest' ? 'Always' : 'IfNotPresent';
}

// Mỗi node có kho ảnh riêng: ref -&gt; digest đã kéo về
function start(node, ref) {
  const policy = defaultPolicy(ref);
  const wanted = ref.includes('@') ? ref.split('@')[1] : registry.tags.get(ref.split(':')[1]);
  if (policy === 'Always' || !node.cache.has(ref)) node.cache.set(ref, wanted);
  return registry.blobs.get(node.cache.get(ref));
}

const d1 = push('v1', 'labflow-api build A');
const nodeA = { cache: new Map() };
const nodeB = { cache: new Map() };
console.log(&#96;push v1 -&gt; &#36;{short(d1)}&#96;);
console.log(&#96;node-a starts labflow-api:v1       runs "&#36;{start(nodeA, 'labflow-api:v1')}"&#96;);

const d2 = push('v1', 'labflow-api build B');
console.log(&#96;&#92;npush v1 AGAIN -&gt; &#36;{short(d2)}  (same tag, new content)&#96;);
console.log(&#96;node-a restarts labflow-api:v1     runs "&#36;{start(nodeA, 'labflow-api:v1')}"&#96;);
console.log(&#96;node-b starts   labflow-api:v1     runs "&#36;{start(nodeB, 'labflow-api:v1')}"&#96;);

const byDigest = &#96;labflow-api@&#36;{d1}&#96;;
console.log(&#96;&#92;nby digest of build A:&#96;);
console.log(&#96;node-a runs "&#36;{start(nodeA, byDigest)}" | node-b runs "&#36;{start(nodeB, byDigest)}"&#96;);

console.log('&#92;ndefault imagePullPolicy:');
for (const ref of ['labflow-api', 'labflow-api:latest', 'labflow-api:v1', 'ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;'])
  console.log(&#96;  &#36;{ref.padEnd(48)} &#36;{defaultPolicy(ref)}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/01-tag-digest.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/containers/images/

push v1 -&gt; sha256:aae428c56a18…
node-a starts labflow-api:v1       runs "labflow-api build A"

push v1 AGAIN -&gt; sha256:682204d2c948…  (same tag, new content)
node-a restarts labflow-api:v1     runs "labflow-api build A"
node-b starts   labflow-api:v1     runs "labflow-api build B"

by digest of build A:
node-a runs "labflow-api build A" | node-b runs "labflow-api build A"

default imagePullPolicy:
  labflow-api                                      Always
  labflow-api:latest                               Always
  labflow-api:v1                                   IfNotPresent
  ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;    IfNotPresent</div>
<p>Đọc kết quả: cùng chữ <code>v1</code>, node-a chạy mẻ A còn node-b chạy mẻ B. Hai khách bấm hai lần có thể gặp hai hành vi khác nhau, và bạn không thấy gì trong Git. Ghi theo digest thì cả hai node chạy đúng mẻ A. Mô phỏng này bỏ qua tầng (layer) ảnh, xác thực và việc node dọn ảnh cũ.</p>
<table><thead><tr><th>Cách ghi</th><th>Đọc được bằng mắt</th><th>Bị đổi nội dung được không</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>:latest</code></td><td>Không biết là bản nào</td><td>Có</td><td>Không dùng để deploy</td></tr>
<tr><td><code>:sha-&lt;commit&gt;</code></td><td>Biết commit nào</td><td>Có, nếu ai đó đẩy đè</td><td>Chạy thử, cụm kind</td></tr>
<tr><td><code>@sha256:…</code></td><td>Khó đọc</td><td>Không</td><td>Môi trường thật</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi tag rồi tưởng imagePullPolicy cũng đổi theo.</strong> Mặc định được điền <em>một lần</em>, lúc đối tượng được tạo. Deployment tạo ra với <code>:latest</code> mang <code>Always</code>, sau này bạn đổi sang tag khác thì nó vẫn là <code>Always</code>. Chiều ngược lại cũng vậy: tạo với <code>:v1</code> rồi đổi sang <code>:latest</code> thì vẫn <code>IfNotPresent</code>. Cách tránh: ghi rõ <code>imagePullPolicy</code> khi nó quan trọng, và đừng deploy bằng <code>:latest</code>.</p></div>

<h3>3. App tí hon của bài: nó phải tự nói được mình là bản nào</h3>
<p>Ta dùng một API LabFlow thu nhỏ. Điểm mấu chốt là route <code>/version</code>: nó trả mã commit được nhét vào ảnh lúc dựng.</p>
<p><strong><code>chay/k8s-7-3-cicd/app/server.mjs</code></strong></p>
<pre><code class="language-javascript">import http from 'node:http';

const port = Number(process.env.PORT ?? 3000);
const gitSha = process.env.GIT_SHA ?? 'unknown';

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/healthz') return res.end('ok&#92;n');
  if (req.url === '/version') {
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ app: 'labflow-api', gitSha }) + '&#92;n');
  }
  res.statusCode = 404;
  res.end('not found&#92;n');
});

server.listen(port);
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/app/Dockerfile</code></strong></p>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA
USER node
CMD ["node", "server.mjs"]</code></pre>
<p><code>ARG</code> là biến chỉ có lúc dựng ảnh. <code>ENV</code> chép nó vào ảnh để app đọc được lúc chạy. <code>Dockerfile</code> này chưa được dựng trên máy soạn (không có Docker); riêng <code>server.mjs</code> đã chạy thật ở mục 9. Manifest nằm ở thư mục <code>gitops/</code>, đóng vai kho cấu hình riêng đã làm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>:</p>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/base/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 3
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: labflow-api
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 5</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/base/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - port: 80
      targetPort: 3000</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/base/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/overlays/dev/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
resources:
  - ../../base
patches:
  - patch: |-
      apiVersion: apps/v1
      kind: Deployment
      metadata:
        name: labflow-api
      spec:
        template:
          spec:
            imagePullSecrets:
              - name: ghcr-pull
images:
  - name: labflow-api
    newName: ghcr.io/your-name/labflow-api
    newTag: sha-0000000</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/gitops/apps/labflow/overlays/kind/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-ci
resources:
  - ../../base
images:
  - name: labflow-api
    newTag: v1</code></pre>
<p><code>image: labflow-api</code> trong base chỉ là <em>tên giữ chỗ</em>. Mục <code>images</code> của overlay (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>) thay nó bằng địa chỉ thật. Vì vậy CI chỉ cần sửa một chỗ. <code>maxUnavailable: 0</code> nghĩa là không gỡ Pod cũ khi Pod mới chưa sẵn sàng. Overlay <code>dev</code> còn có <code>patches</code> khai <code>imagePullSecrets</code> (giải thích ở mục 4).</p>

<h3>4. Phần CI: dựng, chạy thử, rồi mới đẩy</h3>
<p><strong>Workflow</strong> là tệp YAML mô tả việc GitHub Actions phải làm; <strong>job</strong> là một nhóm bước chạy trên một máy. Ảnh được đẩy lên <strong>GHCR</strong> (GitHub Container Registry — kho ảnh của GitHub). Cách dựng ảnh cho tử tế đã có ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2</a>.</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/release.yaml</code></strong></p>
<pre><code class="language-yaml">name: release
on:
  push:
    branches: [main]
    paths: ['app/**', 'ci/**']
  workflow_dispatch:

concurrency:
  group: release-labflow-api
  cancel-in-progress: false

env:
  IMAGE: ghcr.io/your-name/labflow-api

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      digest: &#36;{{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ secrets.GITHUB_TOKEN }}
      - name: Build for testing (not pushed yet)
        uses: docker/build-push-action@v7
        with:
          context: app
          load: true
          tags: labflow-api:test
          build-args: GIT_SHA=&#36;{{ github.sha }}
      - name: Run the image and ask for its version
        run: |
          docker run -d --name t -p 3000:3000 labflow-api:test
          curl --retry 10 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3000/version | grep -F "&#36;{{ github.sha }}"
      - name: Push the image
        id: push
        uses: docker/build-push-action@v7
        with:
          context: app
          push: true
          platforms: linux/amd64
          tags: &#36;{{ env.IMAGE }}:sha-&#36;{{ github.sha }}
          build-args: GIT_SHA=&#36;{{ github.sha }}

  update-manifest:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      contents: read
    outputs:
      current: &#36;{{ steps.write.outputs.current }}
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - id: token
        uses: actions/create-github-app-token@v3
        with:
          client-id: &#36;{{ vars.GITOPS_APP_CLIENT_ID }}
          private-key: &#36;{{ secrets.GITOPS_APP_PRIVATE_KEY }}
          owner: your-name
          repositories: labflow-gitops
      - uses: actions/checkout@v7
        with:
          repository: your-name/labflow-gitops
          token: &#36;{{ steps.token.outputs.token }}
          path: gitops
      - name: Write the digest and push
        id: write
        env:
          DIGEST: &#36;{{ needs.build.outputs.digest }}
        run: |
          node ci/set-image.mjs gitops/apps/labflow/overlays/dev labflow-api "$DIGEST" "$GITHUB_SHA" .
          cd gitops
          git config user.name labflow-ci
          git config user.email ci@labflow.test
          git add apps/labflow/overlays/dev
          if ! git diff --cached --quiet; then
            git commit -m "dev: labflow-api &#36;{GITHUB_SHA::7}"
            git push
          fi
          if [ "$(cat apps/labflow/overlays/dev/SOURCE_SHA)" = "$GITHUB_SHA" ]; then
            echo "current=true" &gt;&gt; "$GITHUB_OUTPUT"
          fi

  verify:
    needs: update-manifest
    if: needs.update-manifest.outputs.current == 'true'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - name: Wait for Argo CD to sync and report healthy
        env:
          ARGOCD_SERVER: &#36;{{ vars.ARGOCD_SERVER }}
          ARGOCD_AUTH_TOKEN: &#36;{{ secrets.ARGOCD_AUTH_TOKEN }}
        run: |
          curl -fsSL -o "$RUNNER_TEMP/argocd" "https://$ARGOCD_SERVER/download/argocd-linux-amd64"
          chmod +x "$RUNNER_TEMP/argocd"
          "$RUNNER_TEMP/argocd" app get labflow-dev --refresh &gt; /dev/null
          "$RUNNER_TEMP/argocd" app wait labflow-dev --sync --health --operation --timeout 300
      - name: Ask the running app for its version
        env:
          APP_URL: &#36;{{ vars.LABFLOW_DEV_URL }}
        run: node ci/check-version.mjs "$APP_URL" "$GITHUB_SHA"</code></pre>
<p>Chép tệp này vào <code>.github/workflows/</code> của kho mã, đổi <code>your-name</code>. Năm chỗ đáng đọc kỹ:</p>
<ul>
<li><strong>Chạy thử trước khi đẩy.</strong> Ảnh được nạp vào Docker của máy CI, chạy lên, và phải trả đúng SHA. “Dựng xanh” không chứng minh ảnh khởi động được.</li>
<li><strong>Digest đi ra bằng <code>outputs</code>.</strong> Action <code>docker/build-push-action</code> có output <code>digest</code>. Job sau đọc qua <code>needs.build.outputs.digest</code>.</li>
<li><strong>Kiến trúc CPU.</strong> <code>platforms: linux/amd64</code> giả định node của bạn là amd64. Node arm64 thì phải đổi; sai kiến trúc thì container không chạy được. Lưu ý bước chạy thử dựng theo kiến trúc của máy CI.</li>
<li><strong>Phiên bản action.</strong> Tệp dùng số major cho dễ đọc. Dự án thật nên ghim theo SHA đầy đủ (mục 12).</li>
<li><strong>Job <code>verify</code>: push xong Git chưa phải đã deploy.</strong> <code>git push</code> thành công chỉ nghĩa là kho cấu hình đã đổi. Job này bảo Argo CD đọc lại Git (<code>--refresh</code>), chờ app <code>labflow-dev</code> đồng bộ và khoẻ (<code>argocd app wait</code>), rồi hỏi <code>/version</code> của app đang chạy (script ở mục 9). Cần khai thêm: biến <code>ARGOCD_SERVER</code> (tên máy, không kèm <code>https://</code>), biến <code>LABFLOW_DEV_URL</code> (địa chỉ gốc của app), secret <code>ARGOCD_AUTH_TOKEN</code> (token Argo CD chỉ đủ quyền xem app đó). Máy CI phải gọi tới được cả Argo CD lẫn app; cụm kín thì cần runner nằm trong mạng đó. Nếu script chốt đã bỏ qua vì bản này cũ hơn, job được bỏ qua.</li>
</ul>
<h4>Gói riêng tư: cụm cũng phải đăng nhập mới kéo được ảnh</h4>
<p>Gói mới đẩy lên GHCR thường ở chế độ riêng tư. <code>GITHUB_TOKEN</code> của CI không giúp được kubelet trong cụm. Bạn cần hai việc. Một: tạo Secret loại <code>docker-registry</code> chứa một personal access token (classic) chỉ có quyền <code>read:packages</code>. Hai: khai tên Secret đó trong mẫu Pod. <strong>Secret phải nằm cùng namespace với Pod</strong> (ở đây là <code>labflow-dev</code>); Secret ở namespace khác thì kubelet không dùng được.</p>
<pre><code class="language-bash">kubectl create namespace labflow-dev          <span class="tok-comment"># bỏ qua nếu đã có</span>
read -rs GHCR_TOKEN                            <span class="tok-comment"># dán token rồi Enter; token không vào lịch sử lệnh</span>
kubectl -n labflow-dev create secret docker-registry ghcr-pull --docker-server=ghcr.io --docker-username=your-name --docker-password="$GHCR_TOKEN"
unset GHCR_TOKEN</code></pre>
<pre><code class="language-yaml">spec:
  template:
    spec:
      imagePullSecrets: [{ name: ghcr-pull }]   <span class="tok-comment"># overlay dev đã thêm đoạn này bằng patches</span></code></pre>
<p>Overlay <code>dev</code> ở mục 3 đã khai sẵn đoạn trên, bạn chỉ cần tạo Secret. Thiếu một trong hai, Pod kẹt ở <code>ImagePullBackOff</code> (kéo ảnh hỏng, đang chờ thử lại); xem lý do bằng <code>kubectl -n labflow-dev describe pod &lt;tên-pod&gt;</code>. Đừng commit Secret này dạng thô vào Git (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>). Namespace khác kéo cùng gói riêng tư cũng cần Secret và khai báo của riêng nó. Các lệnh này chưa chạy trên cụm.</p>

<h3>5. Cập nhật manifest: bước nối CI với cụm</h3>
<p>Bạn có thể dùng <code>kustomize edit set image</code> (cần cài công cụ <code>kustomize</code> rời). Bài này tự viết một script ngắn để bạn thấy rõ nó làm gì, và để thêm một chốt chặn ở mục 6:</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/set-image.mjs</code></strong></p>
<pre><code class="language-javascript">// Ghi digest mới vào kustomization.yaml, và từ chối bản build cũ về muộn. Không cần gói ngoài.
// node ci/set-image.mjs &lt;overlay&gt; &lt;image-name&gt; &lt;digest&gt; &lt;source-sha&gt; &lt;app-repo&gt;
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const [overlay, name, digest, sha, appRepo] = process.argv.slice(2);
const fail = (m) =&gt; { console.error('set-image: ' + m); process.exit(1); };
if (!/^sha256:[0-9a-f]{64}$/.test(digest ?? '')) fail('digest must be sha256:&lt;64 hex&gt;');
if (!/^[0-9a-f]{40}$/.test(sha ?? '')) fail('source sha must be 40 hex');

const isAncestor = (a, b) =&gt; {
  try { execFileSync('git', ['-C', appRepo, 'merge-base', '--is-ancestor', a, b], { stdio: 'ignore' }); return true; }
  catch (e) { if (e.status === 1) return false; throw e; }
};

const shaFile = &#96;&#36;{overlay}/SOURCE_SHA&#96;;
const old = fs.existsSync(shaFile) ? fs.readFileSync(shaFile, 'utf8').trim() : null;
if (old &amp;&amp; old !== sha &amp;&amp; !isAncestor(old, sha)) {
  if (isAncestor(sha, old)) {
    console.log(&#96;skip: &#36;{sha.slice(0, 7)} is older than &#36;{old.slice(0, 7)} already in Git&#96;);
    process.exit(0);
  }
  fail(&#96;history diverged between &#36;{old.slice(0, 7)} and &#36;{sha.slice(0, 7)}&#96;);
}

const file = &#96;&#36;{overlay}/kustomization.yaml&#96;;
const lines = fs.readFileSync(file, 'utf8').split('&#92;n');
const start = lines.findIndex((l) =&gt; l.trim() === &#96;- name: &#36;{name}&#96;);
if (start &lt; 0) fail(&#96;no images entry named &#36;{name}&#96;);
const pad = ' '.repeat(lines[start].indexOf('-') + 2);
let end = start + 1;
while (end &lt; lines.length &amp;&amp; lines[end].startsWith(pad)) end++;
const kept = lines.slice(start + 1, end).filter((l) =&gt; !/^&#92;s*(newTag|digest):/.test(l));
lines.splice(start + 1, end - start - 1, ...kept, &#96;&#36;{pad}digest: &#36;{digest}&#96;);
fs.writeFileSync(file, lines.join('&#92;n'));
fs.writeFileSync(shaFile, sha + '&#92;n');
console.log(&#96;set: &#36;{name} -&gt; &#36;{digest.slice(0, 19)}… from &#36;{sha.slice(0, 7)}&#96;);</code></pre>
<p>Script chỉ hiểu đúng kiểu viết <code>images</code> của kho này; nó không phải trình sửa YAML tổng quát. Chạy nó trên một bản chép của kho cấu hình, rồi dựng bằng <code>kubectl kustomize</code> thật:</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/02-set-image.mjs</code></pre>
<div class="out">before: ghcr.io/your-name/labflow-api:sha-0000000
set: labflow-api -&gt; sha256:aae428c56a18… from aaaaaaa
after:  ghcr.io/your-name/labflow-api@sha256:aae428c56a18848e13b4f7cfe96ee79d8eb5a79fa593d9398ae9a304d2d9dc17

kustomization.yaml, images block:
images:
  - name: labflow-api
    newName: ghcr.io/your-name/labflow-api
    digest: sha256:aae428c56a18848e13b4f7cfe96ee79d8eb5a79fa593d9398ae9a304d2d9dc17

a tag instead of a digest:
exit 1: set-image: digest must be sha256:&lt;64 hex&gt;</div>
<p>(Digest ở đây là mã băm của một chuỗi mẫu, không phải của ảnh thật.) Lịch sử Git của kho cấu hình giờ trả lời được: môi trường dev đổi ảnh lúc nào, do commit mã nào.</p>
<p><strong>Quyền ghi vào kho cấu hình lấy ở đâu?</strong> <code>GITHUB_TOKEN</code> là chìa tạm GitHub cấp cho mỗi job, nhưng quyền của nó chỉ nằm trong kho chứa workflow. Muốn đẩy sang kho khác, workflow trên dùng một <strong>GitHub App</strong> (ứng dụng có danh tính riêng) được cài chỉ vào kho <code>labflow-gitops</code>, với quyền ghi nội dung. Token nó sinh ra sống ngắn. Deploy key có quyền ghi là một lựa chọn khác. Tránh token cá nhân quyền rộng: người đó nghỉ việc hay lộ khoá là hỏng cả loạt kho.</p>
<p>Nếu bạn gộp manifest chung kho với mã, nhớ hai điều. Commit đẩy bằng <code>GITHUB_TOKEN</code> không khởi động workflow mới (trừ vài sự kiện ngoại lệ). Còn nếu đẩy bằng token khác, hãy lọc đường dẫn để CI không tự gọi chính nó mãi.</p>

<h3>6. Hai lượt về đích sai thứ tự</h3>
<p><strong>Nếu</strong> bạn trộn commit A, rồi một phút sau trộn commit B, <strong>thì sao</strong> khi lượt của A chạy lâu hơn? A ghi sau cùng, và dev quay về mã cũ mà mọi đèn vẫn xanh.</p>
<p>Chốt thứ nhất là <code>concurrency</code> (nhóm chạy lần lượt), đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">GitHub Actions 7.2</a>. Mặc định mỗi nhóm có một lượt đang chạy và một lượt chờ; lượt chờ mới đẩy lượt chờ cũ ra. Có thêm <code>queue: max</code> để giữ hàng dài hơn. Tài liệu GitHub cũng nói thứ tự <em>không được bảo đảm</em>.</p>
<p>Nên cần chốt thứ hai nằm ngay trong script: chỉ ghi nếu commit mới <em>không cũ hơn</em> commit đang ghi trong <code>SOURCE_SHA</code>. Git trả lời câu đó bằng <code>git merge-base --is-ancestor</code> (commit này có phải tổ tiên của commit kia không).</p>
<p><strong><code>chay/k8s-7-3-cicd/04-git-dua.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — kho Git THẬT: hai lượt CI cho hai commit, lượt của commit CŨ về đích SAU.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = path.resolve(&#96;&#36;{ROOT}/.tmp-race&#96;);
const script = path.resolve(&#96;&#36;{ROOT}/ci/set-image.mjs&#96;);
const when = '2026-12-01T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (dir, ...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (dir, ...a) =&gt; spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', env }).status;
const digestOf = (s) =&gt; 'sha256:' + createHash('sha256').update(s).digest('hex');
const setImage = (clone, build) =&gt; execFileSync('node',
  [script, &#96;&#36;{clone}/apps/labflow/overlays/dev&#96;, 'labflow-api', digestOf(build.name), build.sha, &#96;&#36;{tmp}/app&#96;],
  { encoding: 'utf8', env }).trim();
const commit = (clone, build) =&gt; { git(clone, 'add', '.'); git(clone, 'commit', '-q', '-m', &#96;dev: build &#36;{build.name}&#96;); };

fs.rmSync(tmp, { recursive: true, force: true });
try {
  // kho mã nguồn: commit A rồi commit B
  fs.mkdirSync(&#96;&#36;{tmp}/app&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/app&#96;, 'init', '-q', '-b', 'main');
  const builds = ['A', 'B'].map((name) =&gt; {
    fs.writeFileSync(&#96;&#36;{tmp}/app/version.txt&#96;, name + '&#92;n');
    git(&#96;&#36;{tmp}/app&#96;, 'add', '.');
    git(&#96;&#36;{tmp}/app&#96;, 'commit', '-q', '-m', name);
    return { name, sha: git(&#96;&#36;{tmp}/app&#96;, 'rev-parse', 'HEAD') };
  });
  const [A, B] = builds;

  // kho cấu hình: một kho trần làm "GitHub", mỗi lượt CI clone riêng
  fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, &#96;&#36;{tmp}/seed&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/seed&#96;, 'init', '-q', '-b', 'main');
  git(&#96;&#36;{tmp}/seed&#96;, 'add', '.');
  git(&#96;&#36;{tmp}/seed&#96;, 'commit', '-q', '-m', 'seed');
  execFileSync('git', ['clone', '-q', '--bare', &#96;&#36;{tmp}/seed&#96;, &#96;&#36;{tmp}/origin.git&#96;], { env });
  for (const n of ['runA', 'runB']) execFileSync('git', ['clone', '-q', &#96;&#36;{tmp}/origin.git&#96;, &#96;&#36;{tmp}/&#36;{n}&#96;], { env });

  console.log(&#96;commit A = &#36;{A.sha.slice(0, 7)} (older), commit B = &#36;{B.sha.slice(0, 7)} (newer)&#92;n&#96;);
  console.log('run B finishes first');
  console.log('  ' + setImage(&#96;&#36;{tmp}/runB&#96;, B));
  commit(&#96;&#36;{tmp}/runB&#96;, B);
  console.log(&#96;  git push -&gt; exit &#36;{tryGit(&#96;&#36;{tmp}/runB&#96;, 'push', '-q')}&#96;);

  console.log('&#92;nrun A finishes later, with a clone taken BEFORE B pushed');
  console.log('  ' + setImage(&#96;&#36;{tmp}/runA&#96;, A));
  commit(&#96;&#36;{tmp}/runA&#96;, A);
  console.log(&#96;  git push -&gt; exit &#36;{tryGit(&#96;&#36;{tmp}/runA&#96;, 'push', '-q')} (rejected: remote has commits we do not have)&#96;);
  console.log(&#96;  git pull --rebase -&gt; exit &#36;{tryGit(&#96;&#36;{tmp}/runA&#96;, 'pull', '-q', '--rebase')} (conflict on the same lines)&#96;);
  git(&#96;&#36;{tmp}/runA&#96;, 'rebase', '--abort');

  console.log('&#92;nrun A retries correctly: fetch the newest config, then run the script again');
  git(&#96;&#36;{tmp}/runA&#96;, 'fetch', '-q');
  git(&#96;&#36;{tmp}/runA&#96;, 'reset', '-q', '--hard', 'origin/main');
  console.log('  ' + setImage(&#96;&#36;{tmp}/runA&#96;, A));
  const changed = git(&#96;&#36;{tmp}/runA&#96;, 'status', '--porcelain') !== '';
  console.log(&#96;  files changed: &#36;{changed ? 'yes' : 'none'}&#96;);
  if (changed) { commit(&#96;&#36;{tmp}/runA&#96;, A); tryGit(&#96;&#36;{tmp}/runA&#96;, 'push', '-q'); }

  git(&#96;&#36;{tmp}/seed&#96;, 'pull', '-q', &#96;&#36;{tmp}/origin.git&#96;, 'main');
  const deployed = fs.readFileSync(&#96;&#36;{tmp}/seed/apps/labflow/overlays/dev/SOURCE_SHA&#96;, 'utf8').slice(0, 7);
  console.log(&#96;&#92;nGit now asks for: &#36;{deployed === B.sha.slice(0, 7) ? 'B (newer)' : 'A (older)'}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/04-git-dua.mjs</code></pre>
<div class="out">commit A = aadef1d (older), commit B = 0719d12 (newer)

run B finishes first
  set: labflow-api -&gt; sha256:df7e70e50215… from 0719d12
  git push -&gt; exit 0

run A finishes later, with a clone taken BEFORE B pushed
  set: labflow-api -&gt; sha256:559aead08264… from aadef1d
  git push -&gt; exit 1 (rejected: remote has commits we do not have)
  git pull --rebase -&gt; exit 1 (conflict on the same lines)

run A retries correctly: fetch the newest config, then run the script again
  skip: aadef1d is older than 0719d12 already in Git
  files changed: none

Git now asks for: B (newer)</div>
<p>Ba điều đã xảy ra thật trên Git. Một: lần đẩy muộn bị từ chối. Hai: <code>pull --rebase</code> đụng xung đột, và nếu bạn “giải” bằng cách lấy bản của mình thì mã cũ thắng. Ba: cách đúng là lấy cấu hình mới nhất rồi chạy lại script, để chốt quyết định. Workflow trong bài không tự thử lại khi <code>git push</code> bị từ chối: job đỏ, bạn chạy lại job.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">concurrency</div><div class="lz-nsub">Giảm số lượt chạy chồng nhau.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">SOURCE_SHA + merge-base</div><div class="lz-nsub">Chặn bản cũ ghi đè bản mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">git push bị từ chối</div><div class="lz-nsub">Hai người không thể cùng ghi đè lên một đầu nhánh (khi không dùng force).</div></div></div>
</div>
<p>Chốt này cũng chặn việc “quay lui bằng cách chạy lại pipeline cũ”. Đó là chủ ý: quay lui thì <code>git revert</code> trong kho cấu hình, như bài 7.2.</p>
<div class="callout danger"><p><strong>Revert kho cấu hình xong, bản hỏng vẫn có thể quay lại.</strong> <code>SOURCE_SHA</code> nằm trong chính commit bị revert, nên nó lùi về commit cũ A. Lúc đó chạy lại job của bản hỏng B, chốt thấy B <em>mới hơn</em> A và cho qua. Một commit mới C nằm trên B mà chưa sửa lỗi cũng mang lỗi lên lại.</p></div>
<p>Chạy thật trên Git:</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/11-revert.mjs</code></pre>
<div class="out">set: labflow-api -&gt; sha256:559aead08264… from aadef1d
set: labflow-api -&gt; sha256:df7e70e50215… from 0719d12
Git asks for: B (broken)

git revert HEAD in the config repo
Git asks for: A (good)

someone re-runs the job of build B
  set: labflow-api -&gt; sha256:df7e70e50215… from 0719d12
Git asks for: B (broken)</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · chặn lại</span><span class="lz-t">đừng chạy lại job cũ</span><span class="lz-d">Cần thì tạm tắt workflow: <code>gh workflow disable release</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · chữa cháy</span><span class="lz-t">revert kho cấu hình</span><span class="lz-d">Môi trường quay về bản A.</span></div>
<div class="lz-step"><span class="lz-k">3 · sửa gốc</span><span class="lz-t">revert cả commit mã, hoặc đẩy bản sửa</span><span class="lz-d">Làm trong kho mã, để nhánh chính không còn lỗi.</span></div>
<div class="lz-step"><span class="lz-k">4 · mở lại</span><span class="lz-t">cho pipeline chạy tiếp</span><span class="lz-d"><code>gh workflow enable release</code>, rồi <code>gh workflow run release --ref main</code>: lệnh sau chạy commit mới nhất của <code>main</code>, nên bản sửa phải nằm ở đó. Commit đẩy lúc workflow đang tắt không tự được chạy bù, vì vậy <code>release.yaml</code> khai thêm <code>workflow_dispatch</code> để chạy tay.</span></div>
</div>

<h3>7. CI đẩy vào cụm, hay cụm tự kéo về?</h3>
<p><strong>Push</strong> (đẩy): pipeline cầm chìa khoá cụm và chạy <code>kubectl</code> hay <code>helm</code>. <strong>Pull</strong> (kéo): một bộ điều khiển trong cụm, như Argo CD, đọc Git và tự áp. Pipeline không chạm vào cụm.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PUSH · máy CI</span><span class="lz-v">Giữ chìa khoá cụm. Phải gọi được tới API server.</span></div>
<div class="lz-layer"><span class="lz-k">PUSH · cụm</span><span class="lz-v">Chỉ nhận lệnh khi pipeline chạy.</span></div>
<div class="lz-layer"><span class="lz-k">PULL · máy CI</span><span class="lz-v">Giữ quyền ghi kho cấu hình. Không có chìa khoá cụm. Muốn chờ kết quả thì thêm một token Argo CD quyền xem.</span></div>
<div class="lz-layer"><span class="lz-k">PULL · cụm</span><span class="lz-v">Argo CD đi ra Git để đọc, và so liên tục.</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/05-push-vs-pull.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật, không phải Argo CD thật) — mô hình rút gọn theo opengitops.dev và trang auto_sync của Argo CD

PUSH: CI runs kubectl once per release
  release v2                                   git=v2  cluster=v2  in sync
  someone changes the cluster by hand          git=v2  cluster=v9  DRIFT
  a while later                                git=v2  cluster=v9  DRIFT
  cluster rebuilt from nothing                 git=v2  cluster=empty  DRIFT
  nobody re-runs the pipeline                  git=v2  cluster=empty  DRIFT

PULL: a controller in the cluster follows Git (automated + selfHeal)
  release v2                                   git=v2  cluster=v2  in sync
  someone changes the cluster by hand          git=v2  cluster=v9  DRIFT
  a while later                                git=v2  cluster=v2  in sync
  cluster rebuilt from nothing                 git=v2  cluster=empty  DRIFT
  controller installed and pointed at Git      git=v2  cluster=v2  in sync</div>
<p>Mô phỏng này giả định pull bật cả <code>automated</code> và <code>selfHeal</code>. Tắt chúng thì Argo CD chỉ báo lệch. Nó cũng không tính dữ liệu: dựng lại cụm từ Git không mang lại dữ liệu PostgreSQL (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">sao lưu, bài 5.4</a>).</p>
<table><thead><tr><th>Câu hỏi</th><th>Push</th><th>Pull (GitOps)</th></tr></thead><tbody>
<tr><td>Chìa khoá cụm nằm đâu</td><td>Trong hệ CI</td><td>Trong cụm</td></tr>
<tr><td>API server phải mở cho ai</td><td>Cho máy CI</td><td>Không cần mở cho CI</td></tr>
<tr><td>Biết ngay deploy hỏng</td><td>Dễ: cùng một job</td><td>Phải hỏi Argo CD hoặc đặt thông báo</td></tr>
<tr><td>Ai sửa tay trên cụm</td><td>Pipeline không hề biết</td><td>Bị báo lệch, hoặc bị sửa lại</td></tr>
<tr><td>Phải nuôi thêm gì</td><td>Không</td><td>Argo CD hoặc công cụ tương tự</td></tr>
</tbody></table>
<p>Gợi ý chọn: đội nhỏ, một cụm, không muốn nuôi thêm công cụ thì push với quyền hẹp là đủ tốt. Nhiều môi trường, nhiều người, cần dấu vết rõ thì pull đáng công hơn. Đừng bật cả hai cùng quản một Deployment: CI <code>set image</code>, Argo CD sửa về như Git, hai bên giằng co.</p>

<h3>8. Nếu chọn push: đưa cho CI một chìa khoá hẹp</h3>
<p>Sai lầm hay gặp là chép nguyên tệp kubeconfig quản trị vào secret của GitHub. Cách đúng: một <strong>ServiceAccount</strong> (danh tính cho chương trình), một <strong>Role</strong> (danh sách việc được làm trong một namespace), và một <strong>RoleBinding</strong> (gắn hai thứ lại). <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Bài 8.1</a> dạy kỹ <strong>RBAC</strong> (phân quyền theo vai).</p>
<p><strong>Liên tưởng:</strong> thợ thay bóng đèn nhận thẻ từ mở đúng một tầng, không nhận chùm chìa khoá cả toà nhà.</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/deployer-role.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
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
    verbs: ["get", "list", "watch"]</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/ci/deployer-account.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci-deployer
  namespace: labflow-ci
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-deployer
  namespace: labflow-ci
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: ci-deployer
subjects:
- kind: ServiceAccount
  name: ci-deployer
  namespace: labflow-ci</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/06-rbac.mjs</code></pre>
<div class="out">objects: ServiceAccount/ci-deployer, RoleBinding/ci-deployer, Role/ci-deployer

rules:
- apiGroups: [apps]
  resources: [deployments]
  verbs: [get, list, watch, patch]
- apiGroups: [apps]
  resources: [replicasets]
  verbs: [get, list, watch]

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
  patch  deployments  in labflow-ci   yes
  watch  deployments  in labflow-ci   yes
  list   replicasets  in labflow-ci   yes
  delete deployments  in labflow-ci   no
  get    secrets      in labflow-ci   no
  create pods         in labflow-ci   no
  patch  deployments  in labflow-dev  no

pull secret type: kubernetes.io/dockerconfigjson
decoded with base64 only: {"auths":{"ghcr.io":{"username":"your-name","password":"NOT-A-REAL-TOKEN","a…</div>
<p><code>replicasets</code> có mặt vì <code>rollout undo</code> cần đọc các ReplicaSet cũ. Phần mô phỏng chỉ xét đúng một Role này: không tính ClusterRole hay binding khác. Hai dòng cuối cho thấy Secret để kéo ảnh chỉ được ghi dưới dạng <em>base64</em> (đây không phải mã hoá bảo mật); ai đọc được Secret là giải ra token.</p>
<p>Đây là workflow push, chạy tay với một digest có sẵn và SHA đầy đủ của commit đã dựng ra nó. Sau <code>rollout status</code>, nó hỏi <code>/version</code> qua địa chỉ trong biến <code>LABFLOW_URL</code> của environment và so với SHA đó (script ở mục 9):</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/deploy-push.yaml</code></strong></p>
<pre><code class="language-yaml">name: deploy-push
on:
  workflow_dispatch:
    inputs:
      digest:
        description: Image digest, sha256:...
        required: true
      git_sha:
        description: Full 40-character commit the image was built from
        required: true

concurrency:
  group: deploy-labflow
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: ci-demo
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v7
      - name: Write kubeconfig of the narrow ServiceAccount
        env:
          KUBECONFIG_DATA: &#36;{{ secrets.LABFLOW_DEPLOYER_KUBECONFIG }}
        run: |
          umask 077
          printf '%s' "$KUBECONFIG_DATA" &gt; "$RUNNER_TEMP/kubeconfig"
      - name: Set the image and wait for the result
        env:
          KUBECONFIG: &#36;{{ runner.temp }}/kubeconfig
          DIGEST: &#36;{{ inputs.digest }}
        run: |
          kubectl -n labflow-ci set image deployment/labflow-api api="ghcr.io/your-name/labflow-api@$DIGEST"
          if ! kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=180s; then
            kubectl -n labflow-ci rollout undo deployment/labflow-api
            exit 1
          fi
      - name: Ask the running app for its version
        env:
          APP_URL: &#36;{{ vars.LABFLOW_URL }}
          GIT_SHA: &#36;{{ inputs.git_sha }}
        run: node ci/check-version.mjs "$APP_URL" "$GIT_SHA"</code></pre>
<p><code>environment</code> là chỗ GitHub cho phép đặt secret riêng và người duyệt; chuyện ai duyệt để ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">bài 7.4</a>. Máy chạy của GitHub không gọi được tới cụm kind trên laptop bạn, nên workflow này dành cho cụm có địa chỉ mà máy CI tới được. Với cụm chạy lâu dài, nhất là trên cloud, dùng <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">OIDC (đăng nhập bằng danh tính ngắn hạn)</a> để khỏi lưu khoá lâu dài.</p>
<h4>Tạo kubeconfig cho secret <code>LABFLOW_DEPLOYER_KUBECONFIG</code></h4>
<p>Một kubeconfig gồm ba mảnh, như một tấm thẻ ra vào: <strong>toà nhà nào</strong> (địa chỉ API server, kèm CA là chứng chỉ để tin đúng máy chủ), <strong>bạn là ai</strong> (token), và <strong>ngữ cảnh</strong> ghép hai thứ đó với namespace mặc định. Chạy các lệnh sau bằng quyền quản trị của bạn, đang trỏ vào đúng cụm đích đã có namespace <code>labflow-ci</code>, từ thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-bash">umask 077                                      <span class="tok-comment"># tệp tạo ra chỉ mình bạn đọc được</span>
kubectl apply -f chay/k8s-7-3-cicd/ci/deployer-account.yaml -f chay/k8s-7-3-cicd/ci/deployer-role.yaml
SERVER=$(kubectl config view --minify --flatten -o jsonpath='{.clusters[0].cluster.server}')
kubectl config view --minify --flatten -o jsonpath='{.clusters[0].cluster.certificate-authority-data}' | base64 -d &gt; ca.crt
TOKEN=$(kubectl -n labflow-ci create token ci-deployer --duration=24h)

KC=ci-deployer.kubeconfig                      <span class="tok-comment"># tệp riêng, không đụng ~/.kube/config</span>
kubectl --kubeconfig="$KC" config set-cluster target --server="$SERVER" --certificate-authority=ca.crt --embed-certs=true
kubectl --kubeconfig="$KC" config set-credentials ci-deployer --token="$TOKEN"
kubectl --kubeconfig="$KC" config set-context ci --cluster=target --user=ci-deployer --namespace=labflow-ci
kubectl --kubeconfig="$KC" config use-context ci

kubectl --kubeconfig="$KC" auth can-i patch deployments   <span class="tok-comment"># phải in yes</span>
gh secret set LABFLOW_DEPLOYER_KUBECONFIG --env ci-demo &lt; "$KC"
rm ca.crt "$KC"
unset TOKEN</code></pre>
<p>Phần <code>kubectl config</code> đã chạy thật với máy chủ, CA và token giả (không cần cụm). <code>create token</code>, <code>auth can-i</code> và <code>gh secret set</code> chưa chạy:</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/10-kubeconfig.mjs</code></pre>
<div class="out">Cluster "target" set.
User "ci-deployer" set.
Context "ci" created.
Switched to context "ci".

kubectl config view (secrets hidden by kubectl):
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: DATA+OMITTED
    server: https://k8s.example.test:6443
  name: target
contexts:
- context:
    cluster: target
    namespace: labflow-ci
    user: ci-deployer
  name: ci
current-context: ci
kind: Config
users:
- name: ci-deployer
  user:
    token: REDACTED</div>
<div class="callout warn"><p><strong>Token này có hạn.</strong> <code>--duration=24h</code> chỉ là <em>yêu cầu</em>: máy chủ có thể trả token ngắn hơn hoặc dài hơn. Không ghi thì máy chủ tự quyết. Hết hạn, bước <code>kubectl</code> trong pipeline báo lỗi xác thực và bạn phải tạo lại secret. Cách này hợp để học và thử, không hợp để chạy lâu dài.</p></div>
<table><thead><tr><th>Cách cấp khoá cho CI</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td><code>create token</code> rồi dán vào secret</td><td>Tự hết hạn</td><td>Phải thay tay trước khi hết hạn</td></tr>
<tr><td>Token dài hạn (Secret loại <code>kubernetes.io/service-account-token</code>)</td><td>Không phải thay</td><td>Không tự hết hạn: lộ là dùng được tới khi bạn xoá Secret đó. Tài liệu Kubernetes chỉ khuyên dùng khi không lấy được token ngắn hạn</td></tr>
<tr><td>OIDC: mỗi lượt chạy xin danh tính ngắn hạn</td><td>Không lưu khoá lâu dài trong GitHub</td><td>Phải cấu hình cụm hoặc cloud tin GitHub; RoleBinding phải gắn cho danh tính đó, không phải ServiceAccount này</td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/03-doc-workflow.mjs</code></pre>
<div class="out">ci/release.yaml  (concurrency: release-labflow-api)
  job build  needs=-
    permissions: contents:read, packages:write
    secrets:     GITHUB_TOKEN
    runs kubectl against the cluster: no
  job update-manifest  needs=build
    permissions: contents:read
    secrets:     GITOPS_APP_PRIVATE_KEY
    runs kubectl against the cluster: no
  job verify  needs=update-manifest
    permissions: contents:read
    secrets:     ARGOCD_AUTH_TOKEN
    runs kubectl against the cluster: no
ci/deploy-push.yaml  (concurrency: deploy-labflow)
  job deploy  needs=-
    permissions: contents:read
    secrets:     LABFLOW_DEPLOYER_KUBECONFIG
    runs kubectl against the cluster: YES

manifests:
  apps/labflow/base/deployment.yaml          Deployment/labflow-api
  apps/labflow/base/kustomization.yaml       Kustomization/-
  apps/labflow/base/service.yaml             Service/labflow-api
  apps/labflow/overlays/dev/kustomization.yaml Kustomization/-
  apps/labflow/overlays/kind/kustomization.yaml Kustomization/-</div>
<p>So hai workflow: bản GitOps không có job nào chạy <code>kubectl</code> vào cụm.</p>
<div class="callout danger"><p><strong>“get secrets: no” chưa phải là an toàn.</strong> Ai <code>patch</code> được Deployment thì sửa được mẫu Pod: đổi ảnh thành ảnh của mình, gắn Secret của namespace vào, và đọc nó từ trong container. Tài liệu <em>RBAC good practices</em> nói quyền tạo workload ngầm kéo theo quyền chạm Secret trong namespace đó. Vì vậy chìa khoá deploy vẫn phải giữ như bí mật quan trọng, và nên tách namespace theo mức tin cậy.</p></div>

<h3>9. CI xanh chưa phải là app đã chạy</h3>
<p><code>kubectl set image</code> và <code>kubectl apply</code> trả về ngay khi API server <em>ghi nhận</em> yêu cầu. Lúc đó chưa có Pod mới nào sẵn sàng. Muốn biết kết quả, dùng <code>kubectl rollout status</code> kèm <code>--timeout</code>: nó chờ, và trả mã khác 0 khi hỏng hoặc quá giờ.</p>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/08-rollout-status.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
replicas=3 maxSurge=1 maxUnavailable=0 progressDeadlineSeconds=120

good image
  step 1: +1 new Pod Ready, then remove old | old Ready=2 new Ready=1
  step 2: +1 new Pod Ready, then remove old | old Ready=1 new Ready=2
  step 3: +1 new Pod Ready, then remove old | old Ready=0 new Ready=3
  rollout status: exit code 0

image that never passes readiness
  step 1: +1 new Pod, not Ready | old Ready=3 new Ready=0
  no progress for 120s -&gt; Progressing=False (ProgressDeadlineExceeded)
  rollout status: exit code != 0, 3 old Pods still serving</div>
<p>Mô phỏng coi Pod mới sẵn sàng ngay hoặc không bao giờ, bỏ qua thời gian kéo ảnh. Điểm cần nhớ: hết <code>progressDeadlineSeconds</code>, Kubernetes <em>đánh dấu</em> rollout hỏng nhưng <strong>không tự quay lui</strong>. Pipeline phải làm việc đó, như dòng <code>rollout undo</code> ở workflow push. Ở mô hình pull, bạn <code>git revert</code>; muốn CI chờ kết quả thì dùng <code>argocd app wait</code>, như job <code>verify</code> trong <code>release.yaml</code>.</p>
<p>Rollout xanh vẫn chưa đủ: nó chỉ nói Pod đã Ready, không nói đó là bản bạn nghĩ. Chạy hai máy chủ thật, một bản cũ một bản mới:</p>
<p><strong><code>chay/k8s-7-3-cicd/07-smoke-version.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — máy chủ THẬT (app/server.mjs): "trả 200" chưa chứng minh được bản mới đang chạy.
import { spawn } from 'node:child_process';
import { ROOT } from './lib.mjs';

const expected = 'bbbbbbb';
const start = (port, gitSha) =&gt; spawn('node', [&#96;&#36;{ROOT}/app/server.mjs&#96;], {
  env: { ...process.env, PORT: String(port), GIT_SHA: gitSha }, stdio: 'inherit',
});
async function get(port, p) {
  for (let i = 0; i &lt; 40; i++) {
    try { return await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{p}&#96;, { signal: AbortSignal.timeout(1000) }); }
    catch { await new Promise((r) =&gt; setTimeout(r, 100)); }
  }
  throw new Error('server did not answer');
}

const servers = [start(19900, 'aaaaaaa'), start(19901, expected)];
const timer = setTimeout(() =&gt; { servers.forEach((s) =&gt; s.kill('SIGKILL')); process.exit(1); }, 12000);
try {
  for (const [label, port] of [['old build still running', 19900], ['new build', 19901]]) {
    const health = await get(port, '/healthz');
    const { gitSha } = await (await get(port, '/version')).json();
    console.log(&#96;&#36;{label}:&#96;);
    console.log(&#96;  GET /healthz -&gt; &#36;{health.status}            naive smoke test: PASS&#96;);
    console.log(&#96;  GET /version -&gt; gitSha=&#36;{gitSha}  expected=&#36;{expected}  version check: &#36;{gitSha === expected ? 'PASS' : 'FAIL'}&#96;);
  }
} finally {
  clearTimeout(timer);
  servers.forEach((s) =&gt; s.kill('SIGTERM'));
}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/07-smoke-version.mjs</code></pre>
<div class="out">old build still running:
  GET /healthz -&gt; 200            naive smoke test: PASS
  GET /version -&gt; gitSha=aaaaaaa  expected=bbbbbbb  version check: FAIL
new build:
  GET /healthz -&gt; 200            naive smoke test: PASS
  GET /version -&gt; gitSha=bbbbbbb  expected=bbbbbbb  version check: PASS</div>
<p>Hai workflow mẫu làm phép so này bằng cùng một script. Nó hỏi lại nhiều lần vì bản mới có thể lên chậm, và thoát mã 1 nếu hết lượt vẫn chưa đúng:</p>
<p><strong><code>chay/k8s-7-3-cicd/ci/check-version.mjs</code></strong></p>
<pre><code class="language-javascript">// Hỏi /version cho tới khi đúng commit đang đợi; hết lượt thì thoát mã 1. Không cần gói ngoài.
// node ci/check-version.mjs &lt;base-url&gt; &lt;git-sha&gt; [tries] [delay-ms]
const [base, expected, tries = '30', delay = '5000'] = process.argv.slice(2);
if (!base || !expected) {
  console.error('check-version: need &lt;base-url&gt; &lt;git-sha&gt;');
  process.exit(2);
}

let seen = 'no answer';
for (let i = 1; i &lt;= Number(tries); i++) {
  try {
    const res = await fetch(new URL('/version', base), { signal: AbortSignal.timeout(5000) });
    seen = res.ok ? (await res.json()).gitSha : &#96;HTTP &#36;{res.status}&#96;;
  } catch {
    seen = 'no answer';
  }
  if (seen === expected) {
    console.log(&#96;ok: gitSha=&#36;{seen} (try &#36;{i})&#96;);
    process.exit(0);
  }
  if (i &lt; Number(tries)) await new Promise((r) =&gt; setTimeout(r, Number(delay)));
}
console.error(&#96;check-version: expected &#36;{expected}, last saw &#36;{seen}&#96;);
process.exit(1);</code></pre>
<pre><code class="language-bash">node chay/k8s-7-3-cicd/09-check-version.mjs</code></pre>
<div class="out">server runs aaaaaaa, pipeline expects aaaaaaa
  ok: gitSha=aaaaaaa
  exit 0
server runs aaaaaaa, pipeline expects bbbbbbb
  check-version: expected bbbbbbb, last saw aaaaaaa
  exit 1</div>
<p>Trong <code>deploy-push.yaml</code>, sai phiên bản thì job đỏ nhưng <em>không</em> tự <code>undo</code>: lỗi có thể do URL hoặc SHA nhập sai, hãy xem rồi mới quyết. Hai workflow này chưa chạy trên GitHub; mới chạy thật script so phiên bản.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — smoke test chỉ hỏi “có trả 200 không”.</strong> Bản cũ cũng trả 200. Nếu manifest không đổi (script ghi nhầm overlay, Argo CD chưa đồng bộ), mọi thứ vẫn xanh. Cách tránh: hỏi <code>/version</code> qua URL của app và so với SHA.</p></div>
<p><strong>Cách khác: so digest của Pod.</strong> Lệnh dưới in từng Pod kèm <code>imageID</code>. Phần sau chữ <code>@</code> phải là digest vừa đẩy; Pod cũ đang tắt có thể còn trong danh sách. Dạng của <code>imageID</code> tuỳ container runtime, và lệnh chưa được thử trên cụm.</p>
<pre><code class="language-bash">kubectl -n labflow-ci get pods -l app=labflow-api -o jsonpath='{range .items[*]}{.metadata.name}{"  "}{.status.containerStatuses[0].imageID}{"&#92;n"}{end}'</code></pre>
<pre><code class="language-yaml">  - apiGroups: [""]          <span class="tok-comment"># thêm vào rules của Role ci-deployer</span>
    resources: ["pods"]
    verbs: ["get", "list"]</code></pre>
<p>Role <code>ci-deployer</code> ở mục 8 <strong>không</strong> đọc được Pod, nên CI dùng khoá hẹp sẽ bị từ chối. Muốn so digest thì thêm quy tắc YAML ở trên (<code>get</code>, <code>list</code> trên <code>pods</code>, apiGroup <code>""</code>). Không muốn nới quyền thì giữ cách hỏi <code>/version</code> qua URL; cách đó không cần thêm quyền nào trên cụm, cũng không cần <code>port-forward</code> (vốn đòi quyền <code>pods/portforward</code>).</p>

<h3>10. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cụm kind không có kho ảnh của bạn, nên ta dựng ảnh trên máy rồi nạp thẳng vào cụm (bài 0.1). Ảnh nạp kiểu này dùng <em>tag</em>, không dùng digest của registry. Bài dùng namespace riêng <code>labflow-ci</code> để không đụng app mà Argo CD đang quản ở bài 7.2.</p>
<pre><code class="language-bash">cd chay/k8s-7-3-cicd
docker build -t labflow-api:v1 --build-arg GIT_SHA=v1 app
docker build -t labflow-api:v2 --build-arg GIT_SHA=v2 app
kind load docker-image labflow-api:v1 labflow-api:v2 --name labflow

kubectl create namespace labflow-ci
kubectl apply -k gitops/apps/labflow/overlays/kind
kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=120s

# đóng vai pipeline push
kubectl -n labflow-ci set image deployment/labflow-api api=labflow-api:v2
kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=120s
kubectl -n labflow-ci port-forward service/labflow-api 8080:80
# giữ lệnh trên chạy; mở cửa sổ terminal khác:
curl -s http://127.0.0.1:8080/version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai lần <code>rollout status</code> đều kết thúc bằng câu báo rollout thành công; <code>curl</code> trả JSON có <code>gitSha</code> là <code>v2</code>. <strong>Đạt khi:</strong> đúng chữ <code>v2</code>, và <code>echo $?</code> sau lệnh <code>rollout status</code> in <code>0</code>.</p></div>
<pre><code class="language-bash"># chạy ở cửa sổ thứ hai (cd chay/k8s-7-3-cicd); port-forward ở cửa sổ đầu vẫn mở
# một bản hỏng: tag này chưa từng được dựng
kubectl -n labflow-ci set image deployment/labflow-api api=labflow-api:khong-co
kubectl -n labflow-ci rollout status deployment/labflow-api --timeout=60s; echo "exit=$?"
kubectl -n labflow-ci get pods
curl -s http://127.0.0.1:8080/version   # kiểm TRƯỚC khi undo: vẫn phải là v2
kubectl -n labflow-ci rollout undo deployment/labflow-api

# chìa khoá hẹp: hỏi quyền mà không cần tạo khoá
kubectl apply -f ci/deployer-account.yaml -f ci/deployer-role.yaml
kubectl auth can-i patch deployments -n labflow-ci --as=system:serviceaccount:labflow-ci:ci-deployer
kubectl auth can-i get secrets -n labflow-ci --as=system:serviceaccount:labflow-ci:ci-deployer</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>rollout status</code> báo hết giờ chờ và <code>exit</code> khác 0; trong danh sách Pod, ba Pod cũ vẫn <code>Running</code> và Ready, một Pod mới ở trạng thái lỗi kéo ảnh (<code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code>); sau <code>undo</code> Pod lỗi biến mất. Hai câu <code>can-i</code> lần lượt trả <code>yes</code> và <code>no</code>. <strong>Đạt khi:</strong> trong lúc bản hỏng đang treo (trước lệnh <code>undo</code>), dòng <code>curl</code> đứng trước lệnh <code>undo</code> (đi qua <code>port-forward</code> đang mở từ khối trên) vẫn trả <code>v2</code>.</p></div>
<p>Cần khoá thật cho thử nghiệm thì <code>kubectl create token ci-deployer -n labflow-ci</code> cấp một token có hạn (cách ghép thành kubeconfig ở mục 8). Đừng dán nó vào chat, vào Git hay vào ảnh chụp màn hình.</p>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">kiểm danh tính, quyền</span><span class="lz-d">CI (push) hoặc Argo CD (pull) gửi yêu cầu đổi ảnh. RBAC trả lời được hay không.</span></div>
<div class="lz-step"><span class="lz-k">etcd</span><span class="lz-t">lưu mẫu Pod mới</span><span class="lz-d">Lệnh trả về sau bước này, chưa có gì chạy.</span></div>
<div class="lz-step"><span class="lz-k">controller manager</span><span class="lz-t">tạo ReplicaSet mới</span><span class="lz-d">Tăng mới, giảm cũ theo maxSurge/maxUnavailable.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">chọn node</span><span class="lz-d">Cho từng Pod mới.</span></div>
<div class="lz-step"><span class="lz-k">kubelet + runtime</span><span class="lz-t">kéo ảnh, chạy, probe</span><span class="lz-d">Chỗ này sinh ra ImagePullBackOff.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">đón Pod đã Ready</span><span class="lz-d">Chỉ lúc này khách mới gặp bản mới.</span></div>
</div>

<h3>12. Kẻ xấu nhắm vào đâu</h3>
<p>Pipeline có quyền đẩy ảnh và đổi production, nên nó là mục tiêu đáng giá. Tháng 03/2025, các tag của action <code>tj-actions/changed-files</code> bị dời sang một commit độc, mã đó in bí mật của máy chạy ra log (CVE-2025-30066).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim">GitHub Actions 4.2 — @v4 là một con trỏ</a>: ghim <code>uses:</code> theo SHA đầy đủ. Đây chính là bài học “tag dời được” của mục 2, lần này cho action.</p></div>
<ul>
<li><strong>Nếu secret kubeconfig bị lộ thì sao?</strong> Kẻ lấy được làm được đúng những gì Role cho phép, cộng đường vòng qua mẫu Pod ở mục 8. Thu hồi, cấp lại, đọc lại lịch sử.</li>
<li><strong>Nếu ai đó đẩy đè ảnh trong kho ảnh thì sao?</strong> Ghim digest thì cụm vẫn kéo đúng ảnh cũ. Nhưng digest không nói ảnh đó <em>sạch</em>; ký và kiểm chữ ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">bài 8.4</a>.</li>
<li><strong>Nếu kho cấu hình bị chiếm thì sao?</strong> Với pull, ghi được vào Git gần như là deploy được. Bật bảo vệ nhánh cho môi trường thật.</li>
</ul>

<h3>13. cuongthai.com làm việc này thế nào, và khi nào KHÔNG cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Ảnh được dựng ở máy nhà, đẩy lên kho ảnh, VPS kéo về và tráo, rồi smoke test. Về bản chất đó đã là CI/CD kiểu push, chạy bằng một script. Đối chiếu bốn chuyện thật:</p>
<table><thead><tr><th>Chuyện đã xảy ra</th><th>Cơ chế trong bài giúp được</th><th>Không giúp được</th></tr></thead><tbody>
<tr><td>02/07/2026: bản dựng dở, thiếu route, trả 404</td><td>So phiên bản và smoke test route cốt lõi</td><td>Kubernetes không biết app thiếu route nếu probe không hỏi tới</td></tr>
<tr><td>03/07/2026: hai deploy đua nhau, schema đi sau ảnh</td><td>Một đường deploy, xếp hàng, chặn bản cũ</td><td>Thứ tự migration vẫn phải tự thiết kế</td></tr>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, API 502 khoảng bảy phút</td><td>Chạy thử ảnh trước khi đẩy; readiness với <code>maxUnavailable: 0</code> giữ Pod cũ</td><td>Không có readiness probe thì Pod hỏng vẫn có thể được coi là ổn trong chốc lát</td></tr>
<tr><td>23/09/2026: script <code>git push</code> HEAD tại lúc push lên GitHub, không phải commit đã deploy, nên 26 commit chưa deploy lọt lên</td><td>Chốt SHA từ đầu, ghi digest và <code>SOURCE_SHA</code></td><td>Script tự viết vẫn phải truyền đúng biến</td></tr>
</tbody></table>
<p><strong>Khi nào chưa cần:</strong> một VPS, một người deploy, chấp nhận gián đoạn ngắn thì giữ Compose. Bạn vẫn nên mượn ba thói quen: ảnh ghim digest hoặc tag theo commit, chạy thử ảnh trước khi đẩy, và smoke test so phiên bản. Chuyển sang pipeline vào cụm khi đã thật sự có cụm.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest nằm trong Git, đổi qua pull request như mã. Không <code>kubectl apply</code> tay lên production.</li>
<li>Dựng ảnh <em>một lần</em>, mang đúng digest đó qua dev, staging, prod (bài 7.4). Không dựng lại cho từng môi trường.</li>
<li>Mỗi môi trường một namespace hoặc một cụm, một bộ quyền, một bộ secret.</li>
<li>Dev thường chỉ được đọc production; quyền ghi thuộc pipeline hoặc bộ điều khiển GitOps.</li>
<li>Có runbook (sổ tay xử lý) cho deploy đỏ: xem sự kiện, xem log, quay lui ở đâu, báo ai.</li>
<li>Ghim action theo SHA và có công cụ đề xuất cập nhật.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Vì sao không deploy bằng tag <code>latest</code>?”</strong> Trả lời mẫu: không biết đang chạy bản nào, hai node có thể chạy hai bản, quay lui không có gì để trỏ về. <em>Đào sâu:</em> “Vì sao đẩy ảnh mới mà Deployment không cuộn?” Vì mẫu Pod không đổi. <em>Lỗi hay gặp:</em> nói <code>latest</code> luôn là ảnh mới nhất.</p>
<p><strong>1–2 năm — “Mô tả pipeline từ commit tới cụm.”</strong> Trả lời mẫu: test, dựng, chạy thử ảnh, đẩy, ghi digest vào manifest, áp (push) hoặc đồng bộ (pull), chờ rollout, smoke test. <em>Đào sâu:</em> “Vì sao <code>kubectl apply</code> thành công mà vẫn hỏng?” Vì nó chỉ ghi ý muốn. <em>Lỗi hay gặp:</em> dừng ở bước apply.</p>
<p><strong>1–2 năm — “Push khác pull thế nào?”</strong> Trả lời mẫu: khác ở chỗ ai cầm chìa khoá cụm và có so sánh liên tục không. <em>Đào sâu:</em> “Vì sao pull không tự động an toàn hơn trong mọi mặt?” Vì quyền ghi Git và bản thân bộ điều khiển trở thành mục tiêu. <em>Lỗi hay gặp:</em> bảo GitOps là “CI chạy kubectl từ Git”.</p>
<p><strong>3+ năm — “Hai bản build về đích sai thứ tự, bạn chặn thế nào?”</strong> Trả lời mẫu: xếp hàng bằng concurrency, và kiểm quan hệ tổ tiên giữa commit mới với commit đang ghi. <em>Đào sâu:</em> “Vì sao chỉ concurrency chưa đủ?” Vì thứ tự không được bảo đảm và chạy lại một lượt cũ vẫn lọt. <em>Lỗi hay gặp:</em> “thử <code>git push -f</code>”.</p>

<h3>Mã đầy đủ của các tệp còn lại</h3>
<p>Chép đúng đường dẫn ghi trên mỗi khối, đứng ở thư mục chứa <code>chay/</code> rồi chạy. Không cần chép <code>ci/deployer-account.yaml</code> bằng tay: chương trình 06 tự sinh nó.</p>
<p><strong><code>chay/k8s-7-3-cicd/lib.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-7-3-cicd';
export const readAll = (p) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{p}&#96;, 'utf8')).filter(Boolean);
export const kubectl = (...args) =&gt; execFileSync('kubectl', args, {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
});</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/02-set-image.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — chạy CHÍNH ci/set-image.mjs trên bản chép của kho cấu hình, dựng bằng kubectl kustomize THẬT.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { ROOT, kubectl } from './lib.mjs';

const tmp = &#96;&#36;{ROOT}/.tmp-set&#96;;
const overlay = &#96;&#36;{tmp}/apps/labflow/overlays/dev&#96;;
const image = () =&gt; yaml.loadAll(kubectl('kustomize', overlay)).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0].image;

fs.rmSync(tmp, { recursive: true, force: true });
try {
  fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, tmp, { recursive: true });
  console.log('before:', image());
  const digest = 'sha256:' + createHash('sha256').update('labflow-api build A').digest('hex');
  const sha = 'a'.repeat(40);
  process.stdout.write(execFileSync('node', [&#96;&#36;{ROOT}/ci/set-image.mjs&#96;, overlay, 'labflow-api', digest, sha, '.'], { encoding: 'utf8' }));
  console.log('after: ', image());
  console.log('&#92;nkustomization.yaml, images block:');
  const text = fs.readFileSync(&#96;&#36;{overlay}/kustomization.yaml&#96;, 'utf8');
  console.log(text.slice(text.indexOf('images:')).trimEnd());
  console.log('&#92;na tag instead of a digest:');
  try {
    execFileSync('node', [&#96;&#36;{ROOT}/ci/set-image.mjs&#96;, overlay, 'labflow-api', 'latest', sha, '.'], { stdio: 'pipe' });
  } catch (e) {
    console.log(&#96;exit &#36;{e.status}: &#36;{e.stderr.toString().trim()}&#96;);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/03-doc-workflow.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — đọc hai workflow và mọi manifest bằng js-yaml: ai cần quyền gì, bí mật nào, job nào chạm cụm.
import fs from 'node:fs';
import { ROOT, readAll } from './lib.mjs';

for (const f of ['ci/release.yaml', 'ci/deploy-push.yaml']) {
  const [wf] = readAll(f);
  console.log(&#96;&#36;{f}  (concurrency: &#36;{wf.concurrency.group})&#96;);
  for (const [id, job] of Object.entries(wf.jobs)) {
    const text = JSON.stringify(job);
    const secrets = [...new Set([...text.matchAll(/secrets&#92;.([A-Z_]+)/g)].map((m) =&gt; m[1]))];
    console.log(&#96;  job &#36;{id}  needs=&#36;{job.needs ?? '-'}&#96;);
    console.log(&#96;    permissions: &#36;{Object.entries(job.permissions).map((e) =&gt; e.join(':')).join(', ')}&#96;);
    console.log(&#96;    secrets:     &#36;{secrets.join(', ') || '-'}&#96;);
    console.log(&#96;    runs kubectl against the cluster: &#36;{/kubectl /.test(text) ? 'YES' : 'no'}&#96;);
  }
}

console.log('&#92;nmanifests:');
for (const f of fs.readdirSync(&#96;&#36;{ROOT}/gitops&#96;, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml')).sort())
  console.log(&#96;  &#36;{f.padEnd(42)} &#36;{readAll(&#96;gitops/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/05-push-vs-pull.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — cùng ba sự kiện, hai mô hình đưa lên.
console.log('MÔ PHỎNG (không phải Kubernetes thật, không phải Argo CD thật) — mô hình rút gọn theo opengitops.dev và trang auto_sync của Argo CD&#92;n');

function run(model) {
  const s = { git: 'v1', cluster: 'v1' };
  const sync = () =&gt; { if (model === 'pull') s.cluster = s.git; };
  const log = (e) =&gt; console.log(&#96;  &#36;{e.padEnd(44)} git=&#36;{s.git}  cluster=&#36;{s.cluster}  &#36;{s.git === s.cluster ? 'in sync' : 'DRIFT'}&#96;);
  console.log(model === 'push' ? 'PUSH: CI runs kubectl once per release' : 'PULL: a controller in the cluster follows Git (automated + selfHeal)');

  s.git = 'v2';
  if (model === 'push') s.cluster = 'v2'; else sync();
  log('release v2');

  s.cluster = 'v9';
  log('someone changes the cluster by hand');
  sync();
  log('a while later');

  s.cluster = 'empty';
  log('cluster rebuilt from nothing');
  sync();
  log(model === 'push' ? 'nobody re-runs the pipeline' : 'controller installed and pointed at Git');
  console.log('');
}
run('push');
run('pull');</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/06-rbac.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — ServiceAccount + RoleBinding sinh bằng kubectl THẬT, Role đọc từ ci/deployer-role.yaml; mô phỏng "được phép không?".
import fs from 'node:fs';
import yaml from 'js-yaml';
import { ROOT, kubectl, readAll } from './lib.mjs';

const ns = ['-n', 'labflow-ci', '--dry-run=client', '-o', 'yaml'];
const parts = [
  kubectl('create', 'serviceaccount', 'ci-deployer', ...ns),
  kubectl('create', 'rolebinding', 'ci-deployer', '--role=ci-deployer', '--serviceaccount=labflow-ci:ci-deployer', ...ns),
];
fs.writeFileSync(&#96;&#36;{ROOT}/ci/deployer-account.yaml&#96;, parts.join('---&#92;n'));
const [role] = readAll('ci/deployer-role.yaml');
const docs = [...readAll('ci/deployer-account.yaml'), role];
console.log('objects:', docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', '));
console.log('&#92;nrules:');
console.log(yaml.dump(role.rules, { flowLevel: 2 }).trimEnd());

console.log('&#92;nMÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/');
const canI = (verb, group, resource, namespace) =&gt; namespace === role.metadata.namespace &amp;&amp; role.rules.some(
  (r) =&gt; r.apiGroups.includes(group) &amp;&amp; r.resources.includes(resource) &amp;&amp; r.verbs.includes(verb));
for (const [verb, group, res, space] of [
  ['patch', 'apps', 'deployments', 'labflow-ci'],
  ['watch', 'apps', 'deployments', 'labflow-ci'],
  ['list', 'apps', 'replicasets', 'labflow-ci'],
  ['delete', 'apps', 'deployments', 'labflow-ci'],
  ['get', '', 'secrets', 'labflow-ci'],
  ['create', '', 'pods', 'labflow-ci'],
  ['patch', 'apps', 'deployments', 'labflow-dev'],
]) console.log(&#96;  &#36;{verb.padEnd(7)}&#36;{res.padEnd(13)}in &#36;{space.padEnd(13)}&#36;{canI(verb, group, res, space) ? 'yes' : 'no'}&#96;);

const pull = yaml.load(kubectl('create', 'secret', 'docker-registry', 'ghcr-pull', '--docker-server=ghcr.io',
  '--docker-username=your-name', '--docker-password=NOT-A-REAL-TOKEN', ...ns));
console.log(&#96;&#92;npull secret type: &#36;{pull.type}&#96;);
console.log('decoded with base64 only:', Buffer.from(pull.data['.dockerconfigjson'], 'base64').toString().slice(0, 76) + '…');</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/08-rollout-status.mjs</code></strong></p>
<pre><code class="language-javascript">// 08 — CI chờ kết quả thế nào: đọc CHÍNH deployment.yaml, mô phỏng một bản tốt và một bản không bao giờ Ready.
import { readAll } from './lib.mjs';

const [dep] = readAll('gitops/apps/labflow/base/deployment.yaml');
const { replicas, progressDeadlineSeconds: deadline } = dep.spec;
const { maxSurge, maxUnavailable } = dep.spec.strategy.rollingUpdate;
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log(&#96;replicas=&#36;{replicas} maxSurge=&#36;{maxSurge} maxUnavailable=&#36;{maxUnavailable} progressDeadlineSeconds=&#36;{deadline}&#92;n&#96;);

function rollout(label, newBecomesReady) {
  console.log(label);
  let oldReady = replicas, newReady = 0, step = 0;
  while (newReady &lt; replicas) {
    step++;
    const extra = Math.min(maxSurge, replicas - newReady);
    if (!newBecomesReady) {
      console.log(&#96;  step &#36;{step}: +&#36;{extra} new Pod, not Ready | old Ready=&#36;{oldReady} new Ready=&#36;{newReady}&#96;);
      console.log(&#96;  no progress for &#36;{deadline}s -&gt; Progressing=False (ProgressDeadlineExceeded)&#96;);
      console.log(&#96;  rollout status: exit code != 0, &#36;{oldReady} old Pods still serving&#96;);
      return;
    }
    newReady += extra;
    const remove = Math.max(0, oldReady + newReady - (replicas - maxUnavailable));
    oldReady -= Math.min(remove, oldReady);
    console.log(&#96;  step &#36;{step}: +&#36;{extra} new Pod Ready, then remove old | old Ready=&#36;{oldReady} new Ready=&#36;{newReady}&#96;);
  }
  console.log('  rollout status: exit code 0');
}
rollout('good image', true);
console.log('');
rollout('image that never passes readiness', false);</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/09-check-version.mjs</code></strong></p>
<pre><code class="language-javascript">// 09 — chạy CHÍNH ci/check-version.mjs với máy chủ THẬT: đúng bản thì mã 0, còn bản cũ thì mã 1.
import { spawn, spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const server = spawn('node', [&#96;&#36;{ROOT}/app/server.mjs&#96;], {
  env: { ...process.env, PORT: '19902', GIT_SHA: 'aaaaaaa' }, stdio: 'inherit',
});
try {
  for (const expected of ['aaaaaaa', 'bbbbbbb']) {
    const r = spawnSync('node', [&#96;&#36;{ROOT}/ci/check-version.mjs&#96;, 'http://127.0.0.1:19902', expected, '20', '100'],
      { encoding: 'utf8', timeout: 20000 });
    console.log(&#96;server runs aaaaaaa, pipeline expects &#36;{expected}&#96;);
    console.log(&#96;  &#36;{(r.stdout + r.stderr).trim().replace(/&#92;(try &#92;d+&#92;)/, '')}&#96;.trimEnd());
    console.log(&#96;  exit &#36;{r.status}&#96;);
  }
} finally {
  server.kill('SIGTERM');
}</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/10-kubeconfig.mjs</code></strong></p>
<pre><code class="language-javascript">// 10 — dựng kubeconfig hẹp bằng kubectl config THẬT, không cần cụm. Máy chủ, CA và token đều là GIẢ.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = &#96;&#36;{ROOT}/.tmp-kc&#96;;
const file = &#96;&#36;{tmp}/ci-deployer.kubeconfig&#96;;
const kc = (...a) =&gt; execFileSync('kubectl', [&#96;--kubeconfig=&#36;{file}&#96;, 'config', ...a], { encoding: 'utf8' }).trim();

fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
try {
  fs.writeFileSync(&#96;&#36;{tmp}/ca.crt&#96;, 'NOT-A-REAL-CA&#92;n');
  console.log(kc('set-cluster', 'target', '--server=https://k8s.example.test:6443', &#96;--certificate-authority=&#36;{tmp}/ca.crt&#96;, '--embed-certs=true'));
  console.log(kc('set-credentials', 'ci-deployer', '--token=NOT-A-REAL-TOKEN'));
  console.log(kc('set-context', 'ci', '--cluster=target', '--user=ci-deployer', '--namespace=labflow-ci'));
  console.log(kc('use-context', 'ci'));
  console.log('&#92;nkubectl config view (secrets hidden by kubectl):');
  console.log(kc('view'));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-3-cicd/11-revert.mjs</code></strong></p>
<pre><code class="language-javascript">// 11 — kho Git THẬT: sau khi git revert kho cấu hình, chạy lại job của bản hỏng vẫn LỌT qua chốt.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const tmp = path.resolve(&#96;&#36;{ROOT}/.tmp-revert&#96;);
const script = path.resolve(&#96;&#36;{ROOT}/ci/set-image.mjs&#96;);
const when = '2026-12-01T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (dir, ...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const digestOf = (s) =&gt; 'sha256:' + createHash('sha256').update(s).digest('hex');
const setImage = (clone, build) =&gt; execFileSync('node',
  [script, &#96;&#36;{clone}/apps/labflow/overlays/dev&#96;, 'labflow-api', digestOf(build.name), build.sha, &#96;&#36;{tmp}/app&#96;],
  { encoding: 'utf8', env }).trim();
const commit = (clone, build) =&gt; { git(clone, 'add', '.'); git(clone, 'commit', '-q', '-m', &#96;dev: build &#36;{build.name}&#96;); };

fs.rmSync(tmp, { recursive: true, force: true });
try {
  // kho mã nguồn: commit A rồi commit B
  fs.mkdirSync(&#96;&#36;{tmp}/app&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/app&#96;, 'init', '-q', '-b', 'main');
  const builds = ['A', 'B'].map((name) =&gt; {
    fs.writeFileSync(&#96;&#36;{tmp}/app/version.txt&#96;, name + '&#92;n');
    git(&#96;&#36;{tmp}/app&#96;, 'add', '.');
    git(&#96;&#36;{tmp}/app&#96;, 'commit', '-q', '-m', name);
    return { name, sha: git(&#96;&#36;{tmp}/app&#96;, 'rev-parse', 'HEAD') };
  });
  const [A, B] = builds;

  // kho cấu hình: một kho trần làm "GitHub", mỗi lượt CI clone riêng
  fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, &#96;&#36;{tmp}/seed&#96;, { recursive: true });
  git(&#96;&#36;{tmp}/seed&#96;, 'init', '-q', '-b', 'main');
  git(&#96;&#36;{tmp}/seed&#96;, 'add', '.');
  git(&#96;&#36;{tmp}/seed&#96;, 'commit', '-q', '-m', 'seed');
  execFileSync('git', ['clone', '-q', '--bare', &#96;&#36;{tmp}/seed&#96;, &#96;&#36;{tmp}/origin.git&#96;], { env });
  execFileSync('git', ['clone', '-q', &#96;&#36;{tmp}/origin.git&#96;, &#96;&#36;{tmp}/cfg&#96;], { env });

  const cfg = &#96;&#36;{tmp}/cfg&#96;;
  const asks = () =&gt; {
    const sha = fs.readFileSync(&#96;&#36;{cfg}/apps/labflow/overlays/dev/SOURCE_SHA&#96;, 'utf8').trim();
    return sha === B.sha ? 'B (broken)' : 'A (good)';
  };
  for (const build of [A, B]) { console.log(setImage(cfg, build)); commit(cfg, build); }
  console.log(&#96;Git asks for: &#36;{asks()}&#96;);

  console.log('&#92;ngit revert HEAD in the config repo');
  git(cfg, 'revert', '--no-edit', 'HEAD');
  console.log(&#96;Git asks for: &#36;{asks()}&#96;);

  console.log('&#92;nsomeone re-runs the job of build B');
  console.log('  ' + setImage(cfg, B));
  commit(cfg, B);
  console.log(&#96;Git asks for: &#36;{asks()}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-tag-digest.mjs</code>. Trong tệp, đổi lần <code>push('v1', 'labflow-api build B')</code> thành <code>push('v2', …)</code>, đoán trước node-b chạy gì rồi chạy lại.</li>
<li>Chạy <code>04-git-dua.mjs</code>. Sau đó tắt chốt: trong <code>ci/set-image.mjs</code> đổi <code>if (old &amp;&amp; old !== sha</code> thành <code>if (false &amp;&amp; old &amp;&amp; old !== sha</code>, chạy lại, đọc dòng cuối. Trả script về như cũ.</li>
<li>Trong <code>gitops/apps/labflow/base/deployment.yaml</code> đổi <code>maxSurge</code> thành <code>2</code>, chạy <code>08-rollout-status.mjs</code>, so số bước và số Pod mới ở mỗi bước. Trả về <code>1</code>.</li>
<li>Nếu có cụm: làm mục 10 trọn vẹn.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 giải thích được bằng một câu vì sao node-b đổi hay không đổi; bước 2 dòng cuối thành <code>A (older)</code> khi bỏ chốt và về <code>B (newer)</code> khi trả lại; bước 3 bản tốt chỉ còn hai bước; bước 4 <code>/version</code> vẫn trả <code>v2</code> khi bản hỏng đang treo.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CI/CD (tích hợp / triển khai liên tục)</span><span class="v">Máy tự kiểm, đóng gói, rồi đưa mã tới nơi chạy.</span></div>
<div class="kv"><span class="k">Tag (nhãn phiên bản)</span><span class="v">Tên của ảnh, có thể bị trỏ sang ảnh khác.</span></div>
<div class="kv"><span class="k">Digest (mã băm nội dung)</span><span class="v">Định danh tính từ nội dung ảnh, không đổi được.</span></div>
<div class="kv"><span class="k">Push model (mô hình đẩy)</span><span class="v">Pipeline cầm quyền cụm và tự áp thay đổi.</span></div>
<div class="kv"><span class="k">Pull model (mô hình kéo)</span><span class="v">Bộ điều khiển trong cụm đọc Git và tự áp.</span></div>
<div class="kv"><span class="k">ServiceAccount (danh tính cho chương trình)</span><span class="v">Tài khoản mà máy dùng để gọi API server.</span></div>
<div class="kv"><span class="k">Smoke test (thử khói)</span><span class="v">Vài phép kiểm nhanh ngay sau deploy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Deploy vào cụm là đổi địa chỉ ảnh trong mẫu Pod; Deployment lo cuộn Pod.</li>
<li>Môi trường thật ghim digest; tag là con trỏ dời được.</li>
<li>CI chạy thử ảnh trước khi đẩy, rồi ghi digest vào kho cấu hình.</li>
<li>Chặn bản cũ ghi đè bản mới bằng cả xếp hàng lẫn kiểm tổ tiên commit.</li>
<li>Push thì chìa khoá cụm phải hẹp; pull thì quyền ghi Git phải được canh.</li>
<li>Chỉ báo xong khi rollout thành công và đúng phiên bản đang trả lời.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Images</span><span class="lc-sub">Tag, digest, imagePullPolicy mặc định và kéo ảnh từ kho riêng tư.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/ci_automation/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automation from CI Pipelines</span><span class="lc-sub">Chuỗi bước CI cập nhật kho cấu hình cho GitOps.</span></span>
</a>
<a class="link-card" href="https://github.com/docker/build-push-action" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">docker/build-push-action</span><span class="lc-sub">Các input và output (trong đó có digest) của action dựng ảnh.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Control workflow concurrency</span><span class="lc-sub">Lượt nào chạy, lượt nào chờ, và giới hạn về thứ tự.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — RBAC good practices</span><span class="lc-sub">Vì sao quyền tạo, sửa workload mạnh hơn bạn tưởng.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Cảnh báo GHSA-mrrh-fwg8-r2c3 (tj-actions)</span><span class="lc-sub">Mô tả chính thức của sự cố chuỗi cung ứng năm 2025.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Environments and promotion|||7.4 — Môi trường và thăng cấp",
      slug: "k8s-7-4-moi-truong",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng dev → staging → prod trong một kho cấu hình, thăng cấp bằng chép digest, và đặt các chốt duyệt cho production.",
      content: `${SL('k8s-07-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Environments and promotion</span>
<h2>Promotion means moving one tested image up a step, after the right person agrees</h2>
<p class="lead">Are the builds on your laptop, on staging and on production really the same one? Who is allowed to say “ship it”? After this lesson you can set up dev → staging → prod in one config repository, promote by copying a digest, and put approval gates in place that one person cannot get past alone.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code> and <code>git</code>. Every program here runs <em>without a cluster</em>; run them from the folder that contains <code>chay/</code>. The cluster exercise needs the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Output printed here comes from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1, git 2.51.1). That kubectl version is out of support; use a supported one on yours. Digests and SHAs in the demos are <em>sample values</em>, not those of real images.</p>
<div class="callout warn"><p><strong>Before running any command, copy all the files, including those under “Full code of the remaining files”, to the exact paths.</strong> Each file is printed with its path right above the code block: some sit in the numbered sections, the rest in that section near the end of the lesson. The very first command (section 2) already needs the base, the staging and prod overlays, <code>lib.mjs</code> and the program itself; working top to bottom without copying them first gives missing-file errors.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1 — Dev, staging and production</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environments and the human</a>: one image runs with several configurations, and a GitHub environment can require a person to approve before a job runs. This lesson does not repeat them. It asks: in a GitOps world, which line exactly changes when you “ship to prod”, and who may change it.</p></div>
<p>Splitting configuration into base and overlays belongs to <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>. Quick reminder: the <em>base</em> is the shared YAML, an <em>overlay</em> records what differs for one environment, and <code>kubectl kustomize</code> merges the two into the final YAML.</p>

<h3>1. Three environments, three different questions</h3>
<p>An <strong>environment</strong> is a separate running copy of the same system, with its own configuration and data. <strong>Promotion</strong> is moving a version that passed a lower environment into a higher one.</p>
<p><strong>Analogy:</strong> a restaurant chain has a new dish. The test kitchen cooks it first (dev). One rehearsal branch cooks it exactly as for real, for staff to eat (staging). Only then does every branch sell it to customers (prod). The key point: all three use <em>the same recipe</em>. If the selling branch cooks an “almost identical” one, the two earlier trials were wasted.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">dev (development)</span><span class="lz-t">Does it work together?</span><span class="lz-d">Changes constantly, may break, fake data.</span></div>
<div class="lz-step"><span class="lz-k">staging (rehearsal)</span><span class="lz-t">Does it behave when run for real?</span><span class="lz-d">Configuration close to prod; QA (testers) look here.</span></div>
<div class="lz-step"><span class="lz-k">prod (production)</span><span class="lz-t">Real users</span><span class="lz-d">Real data, changes are approved and reversible.</span></div>
</div>
<table><thead><tr><th>Thing</th><th>May it differ between environments?</th></tr></thead><tbody>
<tr><td>Container image (digest)</td><td><strong>No.</strong> Only the <em>timing</em> differs: a new build reaches dev first, prod later.</td></tr>
<tr><td>Replica count, requests/limits</td><td>Yes. Prod usually has more.</td></tr>
<tr><td>Configuration: log level, service addresses, domain</td><td>Yes, and it lives in the overlay.</td></tr>
<tr><td>Secrets, database, file storage, email keys</td><td><strong>Must differ.</strong> Sharing them lets a test damage real data.</td></tr>
<tr><td>Kubernetes version, infrastructure shape</td><td>Should match. The more they differ, the less staging tells you.</td></tr>
</tbody></table>
<p><strong>Student project case:</strong> an SWP391 team builds LabFlow (lab room booking). Student A is demoing to the lecturer exactly when student B pushes half-finished code to the same machine. Two environments — one the team can play with, one that changes only when the team agrees — prevent that.</p>

<h3>2. Namespaces or separate clusters</h3>
<p>A <strong>namespace</strong> is a compartment inside a cluster for grouping objects, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>. Three namespaces are the cheapest way to get three environments. But a drawer is not a separate house:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Separated by namespaces</span><span class="lz-v">Object names; Role/RoleBinding (permissions); ResourceQuota (a ceiling on a namespace's total resources).</span></div>
<div class="lz-layer"><span class="lz-k">Needs extra setup</span><span class="lz-v">Network: by default every Pod can reach every Pod; you need NetworkPolicy (lesson 8.2).</span></div>
<div class="lz-layer"><span class="lz-k">Still shared</span><span class="lz-v">API server, etcd, nodes; cluster-scoped objects such as CRDs (custom resource types), StorageClasses, webhooks.</span></div>
</div>
<p><strong>What if</strong> a load test in dev eats the node's CPU? Prod Pods on that node may slow down. <code>requests</code>, <code>limits</code> (lesson 6.2) and ResourceQuota reduce the risk, they do not remove it. <strong>What if</strong> you upgrade the cluster? All three environments are upgraded at once, with nowhere to rehearse.</p>
<table><thead><tr><th>Separation</th><th>Fits when</th><th>Price</th></tr></thead><tbody>
<tr><td>3 namespaces, 1 cluster</td><td>Student projects, small teams, learning</td><td>Shared fate when the cluster breaks or is upgraded</td></tr>
<tr><td>Prod in one cluster; dev and staging in another</td><td>Common once prod has real customers</td><td>One more cluster to pay for and look after</td></tr>
<tr><td>One cluster per environment</td><td>Strong isolation needed: client, audit</td><td>Three times the operations work</td></tr>
</tbody></table>
<p>The <code>dev</code> overlay here also has a ResourceQuota so dev cannot take more than its share. The first program reads every YAML file and renders the three environments with the real <code>kubectl kustomize</code>:</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/dev/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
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
    digest: sha256:83061fd15a1fe98e0b82e9d1403e091720802d5e88cacb30e5690f907d9324cd</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/dev/quota.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: dev-quota
spec:
  hard:
    pods: "10"
    requests.cpu: 500m
    requests.memory: 512Mi</code></pre>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/01-ba-moi-truong.mjs</code></pre>
<div class="out">argocd/app-dev.yaml                                  Application/labflow-dev
argocd/app-prod.yaml                                 Application/labflow-prod
argocd/app-staging.yaml                              Application/labflow-staging
argocd/project-nonprod.yaml                          AppProject/labflow-nonprod
argocd/project-prod.yaml                             AppProject/labflow-prod
gitops/.github/workflows/check-promotion.yaml        workflow/-
gitops/apps/labflow/base/deployment.yaml             Deployment/labflow-api
gitops/apps/labflow/base/kustomization.yaml          Kustomization/-
gitops/apps/labflow/base/service.yaml                Service/labflow-api
gitops/apps/labflow/overlays/dev/kustomization.yaml  Kustomization/-
gitops/apps/labflow/overlays/dev/quota.yaml          ResourceQuota/dev-quota
gitops/apps/labflow/overlays/prod/kustomization.yaml Kustomization/-
gitops/apps/labflow/overlays/staging/kustomization.yaml Kustomization/-
gitops/apps/labflow/promotion/policy.yaml            policy/-

field         dev               staging           prod              
namespace     labflow-dev       labflow-staging   labflow-prod
replicas      1                 2                 3
LOG_LEVEL     debug             info              info
image digest  83061fd15a1f      5690677f8edc      5690677f8edc
quota         dev-quota         -                 -</div>
<p>Reading the table: dev runs a <em>newer</em> image (different digest), staging and prod are still on the previous one. That is the normal state while a build is on its way up. The app in the demo is <code>nginx</code> standing in for the LabFlow API, so you can run it on kind without building an image.</p>
<div class="callout warn"><p><strong>Once there is a CPU/memory quota, Pods must declare requests.</strong> When a namespace sets a quota on <code>requests.cpu</code> or <code>requests.memory</code>, a Pod that does not declare that value (and has no LimitRange filling it in) is rejected at creation. The base here already declares them.</p></div>

<h3>3. One folder per environment, not one branch per environment</h3>
<p>The natural idea: a <code>dev</code> branch, a <code>staging</code> branch, a <code>prod</code> branch; promotion is <code>git merge</code>. The problem: a merge carries <em>every</em> difference, including things meant only for dev. Run on real Git:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/02-nhanh.mjs</code></pre>
<div class="out">branch dev : replicas: 1 | image: labflow-api:v2 | logLevel: debug
branch prod: replicas: 3 | image: labflow-api:v1 | logLevel: info

"promote" with: git merge dev   (no conflict)
branch prod: replicas: 3 | image: labflow-api:v2 | logLevel: debug</div>
<p>No conflict, Git is happy, and prod now logs at <code>debug</code> level. You only wanted image <code>v2</code>, but a merge has no notion of “just the image”. Kostis Kapelonis's article (2021, now on the Octopus blog) reaches the same conclusion for manifest repositories: do not use Git branches to model environments. Use one branch, one folder per environment:</p>
<pre><code class="language-text">gitops/
  apps/labflow/base/                  (shared part)
  apps/labflow/overlays/dev/          kustomization.yaml  SOURCE_SHA  quota.yaml
  apps/labflow/overlays/staging/      kustomization.yaml  SOURCE_SHA
  apps/labflow/overlays/prod/         kustomization.yaml  SOURCE_SHA
  apps/labflow/promotion/policy.yaml  (the team's promotion rules)
  tools/                              set-digest.mjs  promote.mjs  check-promotion.mjs
  .github/                            CODEOWNERS  workflows/check-promotion.yaml</code></pre>
<p>To see how prod differs from staging, compare two folders at one commit. <code>SOURCE_SHA</code> (used in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">lesson 7.3</a>) records the code commit the image was built from.</p>

<h3>4. Promotion copies a digest, it does not rebuild</h3>
<p>The <strong>digest</strong> (a hash of the image content) was covered in lesson 7.3. The rule of promotion: <em>build once, run in many places</em>. If you rebuild for prod, libraries or the base image may have changed; what you tested on staging is no longer what customers use.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CI builds once</div><div class="lz-nsub">Gets one digest, writes it into the dev overlay.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">dev behaves</div><div class="lz-nsub">Copy that digest into the staging overlay through a pull request.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">staging passes, QA signs</div><div class="lz-nsub">Copy the very same digest into the prod overlay through another pull request.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The person on duty syncs prod</div><div class="lz-nsub">The Deployment rolls Pods as in chapter 2.</div></div></div>
</div>
<p>A <strong>pull request</strong> (PR) is a proposed change to code or configuration that someone else reads before it enters the main branch. The <code>promote.mjs</code> tool allows exactly one step and copies only the digest:</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/tools/promote.mjs</code></strong></p>
<pre><code class="language-javascript">// node tools/promote.mjs &lt;repo&gt; &lt;from&gt; &lt;to&gt;
// Copies the image digest of one environment to the NEXT one. It builds nothing.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { setDigest } from './set-digest.mjs';

const [repo, from, to] = process.argv.slice(2);
const fail = (m) =&gt; { console.error('promote: ' + m); process.exit(1); };
const app = &#96;&#36;{repo}/apps/labflow&#96;;
const { chain } = yaml.load(fs.readFileSync(&#96;&#36;{app}/promotion/policy.yaml&#96;, 'utf8'));
if (chain.indexOf(from) &lt; 0 || chain.indexOf(to) !== chain.indexOf(from) + 1)
  fail(&#96;&#36;{from} -&gt; &#36;{to} is not one step of &#36;{chain.join(' -&gt; ')}&#96;);

const read = (env) =&gt; {
  const k = yaml.load(fs.readFileSync(&#96;&#36;{app}/overlays/&#36;{env}/kustomization.yaml&#96;, 'utf8'));
  return {
    digest: k.images[0].digest,
    sha: fs.readFileSync(&#96;&#36;{app}/overlays/&#36;{env}/SOURCE_SHA&#96;, 'utf8').trim(),
  };
};
const src = read(from);
const old = read(to);
if (!src.digest) fail(&#96;&#36;{from} has no digest (a tag can move, refuse to promote it)&#96;);
if (src.digest === old.digest) { console.log(&#96;nothing to promote: &#36;{to} already runs this digest&#96;); process.exit(0); }
try { setDigest(repo, to, src.digest, src.sha); } catch (e) { fail(e.message); }
console.log(&#96;promote &#36;{from} -&gt; &#36;{to}&#96;);
console.log(&#96;  digest &#36;{old.digest.slice(7, 19)} -&gt; &#36;{src.digest.slice(7, 19)}&#96;);
console.log(&#96;  source &#36;{old.sha.slice(0, 7)} -&gt; &#36;{src.sha.slice(0, 7)}&#96;);</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/tools/set-digest.mjs</code></strong></p>
<pre><code class="language-javascript">// node tools/set-digest.mjs &lt;repo&gt; &lt;env&gt; &lt;digest&gt; &lt;source-sha&gt;
import fs from 'node:fs';

export function setDigest(repo, env, digest, sha) {
  if (!/^sha256:[0-9a-f]{64}$/.test(digest ?? '')) throw new Error(&#96;not a digest: &#36;{digest}&#96;);
  if (!/^[0-9a-f]{40}$/.test(sha ?? '')) throw new Error('source sha must be 40 hex');
  const dir = &#96;&#36;{repo}/apps/labflow/overlays/&#36;{env}&#96;;
  const file = &#96;&#36;{dir}/kustomization.yaml&#96;;
  const text = fs.readFileSync(file, 'utf8');
  const line = /^( +digest: ).*$/gm;
  if ((text.match(line) ?? []).length !== 1) throw new Error(&#96;&#36;{file}: need exactly one digest line&#96;);
  fs.writeFileSync(file, text.replace(line, &#96;$1&#36;{digest}&#96;));
  fs.writeFileSync(&#96;&#36;{dir}/SOURCE_SHA&#96;, sha + '&#92;n');
}

if (import.meta.main ?? process.argv[1]?.endsWith('set-digest.mjs')) {
  const [repo, env, digest, sha] = process.argv.slice(2);
  try { setDigest(repo, env, digest, sha); console.log(&#96;&#36;{env}: &#36;{digest.slice(0, 19)}…&#96;); }
  catch (e) { console.error('set-digest: ' + e.message); process.exit(1); }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/03-thang-cap.mjs</code></pre>
<div class="out">before : dev=83061fd15a1f  staging=5690677f8edc  prod=5690677f8edc
promote dev -&gt; staging
  digest 5690677f8edc -&gt; 83061fd15a1f
  source c79aa65 -&gt; 909c5e9
after  : dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc

git diff --stat
apps/labflow/overlays/staging/SOURCE_SHA         | 2 +-
 apps/labflow/overlays/staging/kustomization.yaml | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)

try to skip staging:
  exit 1: promote: dev -&gt; prod is not one step of dev -&gt; staging -&gt; prod

try to promote a tag:
  exit 1: promote: staging has no digest (a tag can move, refuse to promote it)</div>
<p>The whole promotion is <strong>two changed lines in two files</strong>. A reviewer reads all of it in seconds. Jumping dev → prod is refused. A <code>newTag</code> is refused too, because a tag can be pointed at another image.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — building a separate image per environment.</strong> Common with frontends: configuration values are baked into the bundle at build time (for example Next.js <code>NEXT_PUBLIC_</code> variables), so people build a “staging image” and a “prod image”. Then what was tested is not what is released. Avoid it by reading configuration at run time; if you must bake it in, state that it is a different image and re-verify it higher up.</p></div>

<h3>5. The gate before promotion: evidence, not a feeling</h3>
<p>“Dev looks fine to me” is not evidence. A <strong>gate</strong> is a list of things that must be true before moving on. <strong>Soak time</strong> is how long the new build runs in the lower environment so slow faults can surface: memory leaks, nightly jobs.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/promotion/policy.yaml</code></strong></p>
<pre><code class="language-yaml">chain: [dev, staging, prod]
gates:
  staging:
    minSoakMinutes: 30
    require: [rolloutOk, smokeOk]
  prod:
    minSoakMinutes: 1440
    require: [rolloutOk, smokeOk, qaSignOff]</code></pre>
<p>These numbers are <em>the team's choice</em>, not a standard. Kubernetes does not read this file. The program below shows how the rules apply:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/08-cong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — luật do chính bài này đặt trong promotion/policy.yaml, Kubernetes không có sẵn cổng này

-&gt; staging build 42 just deployed to dev
   STOP: soaked 3 of 30 minutes
-&gt; staging same build, 45 minutes later
   GO: open the promotion pull request
-&gt; prod    two hours in staging, "it looks fine"
   STOP: qaSignOff is false; soaked 120 of 1440 minutes
-&gt; prod    next day, QA has signed
   GO: open the promotion pull request
-&gt; prod    signed, but the smoke test failed
   STOP: smokeOk is false</div>
<p>In practice, here is where each piece of evidence comes from:</p>
<table><thead><tr><th>Evidence</th><th>Obtained with</th><th>Does not prove</th></tr></thead><tbody>
<tr><td><code>rolloutOk</code></td><td><code>kubectl rollout status</code> or Argo CD's Healthy state</td><td>The app answers correctly for the business</td></tr>
<tr><td><code>smokeOk</code></td><td>Call a few core routes, ask <code>/version</code> (lesson 7.3)</td><td>It survives real load</td></tr>
<tr><td><code>qaSignOff</code></td><td>QA records approval on the pull request</td><td>Anything QA did not try</td></tr>
<tr><td>Soak time</td><td>Merge time of the previous promotion, plus error graphs</td><td>Faults that only appear with real data</td></tr>
</tbody></table>
<p>How close staging must be to prod for this evidence to be trusted will be covered in depth in <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Performance 2.5 — The test environment</a>.</p>

<h3>6. A machine check on the pull request: has this build been one step below?</h3>
<p><code>promote.mjs</code> only helps people do it right. Someone can still hand-edit the prod file. You need a check on the PR: <em>a digest new to an environment must already be in the main branch history of the environment directly below</em>.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/tools/check-promotion.mjs</code></strong></p>
<pre><code class="language-javascript">// node tools/check-promotion.mjs &lt;repo&gt; &lt;base-ref&gt;
// Run on a pull request: a digest NEW to an environment must ALREADY be in the base branch history
// of the environment before it.
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const [repo, base] = process.argv.slice(2);
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
const show = (ref, path) =&gt; yaml.load(git('show', &#96;&#36;{ref}:&#36;{path}&#96;));
const path = (env) =&gt; &#96;apps/labflow/overlays/&#36;{env}/kustomization.yaml&#96;;
const { chain } = show(base, 'apps/labflow/promotion/policy.yaml'); // read from BASE, not from the PR

let bad = 0;
for (let i = 1; i &lt; chain.length; i++) {
  const [prev, env] = [chain[i - 1], chain[i]];
  const now = show('HEAD', path(env)).images[0].digest;
  if (now === show(base, path(env)).images[0].digest) { console.log(&#96;  &#36;{env}: image unchanged&#96;); continue; }
  const seen = now &amp;&amp; git('log', base, '--format=%h', &#96;-S&#36;{now}&#96;, '--', path(prev)).trim() !== '';
  console.log(&#96;  &#36;{env}: new digest &#36;{String(now).slice(7, 19)} &#36;{seen ? &#96;was in &#36;{prev} -&gt; ok&#96; : &#96;NEVER in &#36;{prev} -&gt; REJECT&#96;}&#96;);
  if (!seen) bad++;
}
process.exit(bad ? 1 : 0);</code></pre>
<p><code>git log -S&lt;string&gt;</code> finds commits that changed the number of occurrences of the string. The script asks the <em>target branch</em> (<code>base</code>), not the PR, and also reads the environment order from the target branch.</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/04-kiem-pr.mjs</code></pre>
<div class="out">PR "prod: promote build 42"
  staging: image unchanged
  prod: new digest 83061fd15a1f was in staging -&gt; ok
  check exit 0

PR "prod: hotfix straight to prod"
  staging: image unchanged
  prod: new digest 01a3e9b8e5f5 NEVER in staging -&gt; REJECT
  check exit 1

PR "staging+prod: build 43 in one go"
  staging: new digest d4bd36680e02 NEVER in dev -&gt; REJECT
  prod: new digest d4bd36680e02 NEVER in staging -&gt; REJECT
  check exit 1</div>
<p>Note the third PR: it pushes a new build into staging and prod in one go. Because the check trusts only merged history, both are rejected. Run it on every PR with a workflow:</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/.github/workflows/check-promotion.yaml</code></strong></p>
<pre><code class="language-yaml">name: check-promotion
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - run: npm install --no-save js-yaml@4
      - run: node tools/check-promotion.mjs . "origin/$GITHUB_BASE_REF"</code></pre>
<p><code>fetch-depth: 0</code> is required: by default checkout fetches only the latest commit and the check would see no history. This workflow <strong>has not been run on GitHub</strong>; it was only parsed with js-yaml. For it to block merges, mark the <code>check</code> job as required in branch protection.</p>
<div class="callout warn"><p><strong>This check proves less than you might think.</strong> “It is in staging history” means staging was <em>asked</em> to run it, not that it ran healthily. A build that was rolled back for a bug also passes. Health evidence still comes from section 5. The check also reads only the first <code>images</code> entry: someone determined can still change the image with a patch. A stronger check would read the image from the <code>kubectl kustomize</code> output.</p></div>

<h3>7. Editing base edits prod too</h3>
<p>Image promotion goes one step at a time. Configuration in <code>base/</code> does not: all three overlays read it. Change one line, say a typo that sets memory to 8Gi:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/05-base.mjs</code></pre>
<div class="out">one edit in base/deployment.yaml: memory: 32Mi -&gt; memory: 8Gi

dev      memory request 32Mi  -&gt;  memory request 8Gi
staging  memory request 32Mi  -&gt;  memory request 8Gi
prod     memory request 32Mi  -&gt;  memory request 8Gi</div>
<p>A “small, base-only” PR changes prod without going through dev or staging. Dev and staging auto-sync, so they take it at once; manually synced prod shows <code>OutOfSync</code> and takes it at the next click, <em>mixed into</em> another release. Here is how to move configuration step by step:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">add to the dev overlay</span><span class="lz-d">Use a patch, try it in dev.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">copy to staging</span><span class="lz-d">Separate PR, QA looks.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">copy to prod</span><span class="lz-d">Separate PR, the release group approves.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">fold into base</span><span class="lz-d">Delete the three patches. The rendered output must be identical to before.</span></div>
</div>
<h4>Writing step 1: a patch in the dev overlay</h4>
<p>A <strong>patch</strong> is a piece of YAML that states only what should change; Kustomize merges it onto the base. A <em>strategic merge patch</em> looks like a trimmed-down Deployment: <code>apiVersion</code>, <code>kind</code> and <code>metadata.name</code> pick the object, the container's <code>name</code> picks the container, then comes the field to change. Whatever you leave out (image, ports, <code>cpu</code>) stays as it is. Overlay syntax: <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>.</p>
<p>Example: raise <code>requests.memory</code> of the <code>api</code> container in the <code>labflow-api</code> Deployment from 32Mi to 64Mi, in dev only. The <code>patches:</code> key is added at the end of <code>overlays/dev/kustomization.yaml</code>. The commands below work on a copy so the other demos keep their results:</p>
<pre><code class="language-bash">cp -r chay/k8s-7-4-moi-truong/gitops lab74-patch   <span class="tok-comment"># a copy to experiment on</span>
cat &gt;&gt; lab74-patch/apps/labflow/overlays/dev/kustomization.yaml &lt;&lt;'EOF'
patches:
  - patch: |-
      apiVersion: apps/v1
      kind: Deployment
      metadata:
        name: labflow-api          <span class="tok-comment"># the Deployment name</span>
      spec:
        template:
          spec:
            containers:
              - name: api          <span class="tok-comment"># the container name</span>
                resources:
                  requests:
                    memory: 64Mi   <span class="tok-comment"># only the field that changes</span>
EOF
for e in dev staging prod; do
  echo "$e: $(kubectl kustomize lab74-patch/apps/labflow/overlays/$e | grep -E '^ +memory:')"
done</code></pre>
<div class="out">dev:             memory: 64Mi
staging:             memory: 32Mi
prod:             memory: 32Mi</div>
<p>Only dev changed. Steps 2 and 3: copy the whole <code>patches:</code> block to the end of staging's <code>kustomization.yaml</code>, then prod's, one PR each. Step 4: change <code>memory: 32Mi</code> to <code>memory: 64Mi</code> in <code>base/deployment.yaml</code> and delete all three <code>patches:</code> blocks in the same PR. When you are done, <code>rm -rf lab74-patch</code>.</p>
<p>You can verify step 4 by rendering with <code>kubectl kustomize</code> before and after and comparing: not one line differs. Another good habit: CI renders all three overlays and posts the differences on the PR.</p>

<h3>8. Who approves: three layers of gates</h3>
<p><strong>Analogy:</strong> changing the chain's menu needs the signature of the person in charge, and whoever wrote the proposal does not sign for themselves. This is the <strong>four-eyes principle</strong>: every important change is looked at by at least two people.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Git</span><span class="lz-v">Who may merge a change into the prod folder: branch protection + CODEOWNERS + required checks.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Delivery tool</span><span class="lz-v">Who may sync prod, and at what hours: AppProject, roles, sync windows.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Cluster</span><span class="lz-v">Who may edit objects directly: RBAC (lesson 8.1). Developers are usually read-only on prod.</span></div>
</div>
<h4>CODEOWNERS: every folder has someone responsible</h4>
<p><strong>CODEOWNERS</strong> is a file that says “this path belongs to that group”. GitHub requests their review automatically. When several lines match, <strong>the last matching line wins</strong>. Approval from any one of the owners is enough.</p>
<div class="callout warn"><p><strong>An owner without write access disables the gate and nobody notices.</strong> A person or team named in CODEOWNERS must have <em>write</em> permission on the repository; a team must also be <em>visible</em> (not secret) and hold write permission as a team, even if each member already has access. Otherwise that line cannot assign a reviewer. To check: (1) open the CODEOWNERS file on GitHub and look for reported errors; (2) once the rules below are on, open a test PR that changes something harmless in the prod overlay, such as the replica count (not the digest, or the check from section 6 blocks it instead); (3) ask someone who has write access but is <em>not</em> in the release team to approve: the PR must still be blocked, waiting for a code owner. Then close the PR without merging.</p></div>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/.github/CODEOWNERS</code></strong></p>
<pre><code class="language-text"># The LAST matching line wins.
*                                  @your-org/dev
/apps/labflow/base/                @your-org/release
/apps/labflow/overlays/staging/    @your-org/qa
/apps/labflow/overlays/prod/       @your-org/release
/apps/labflow/promotion/           @your-org/release
/tools/                            @your-org/release
/.github/                          @your-org/release</code></pre>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/06-codeowners.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com: About code owners

1. change dev
  author=cuong approvals=an
  -&gt; can merge
2. change prod, approved by a teammate
  author=cuong approvals=an
  -&gt; BLOCKED, still needs @your-org/release
3. change prod, approved by release
  author=cuong approvals=giang
  -&gt; can merge
4. release engineer approves own change
  author=giang approvals=giang
  -&gt; BLOCKED, still needs @your-org/release
5. "small" change in base
  author=cuong approvals=an
  -&gt; BLOCKED, still needs @your-org/release
6. dev + prod in one PR
  author=cuong approvals=ha
  -&gt; BLOCKED, still needs @your-org/dev</div>
<p>The simulation understands only the two pattern shapes in this file, requires for each file one approver from its owning group, and ignores self-approval (GitHub docs: authors cannot approve their own pull requests). It does not model a minimum approval count or bypass rights.</p>
<p>With only a CODEOWNERS file, GitHub <em>asks</em> for review but does not yet <em>require</em> it. On <code>main</code> enable:</p>
<ul>
<li><strong>Require a pull request before merging</strong> and <strong>Require review from Code Owners</strong>.</li>
<li><strong>Require status checks</strong>: select the <code>check</code> job from section 6.</li>
<li><strong>Dismiss stale pull request approvals</strong>: pushing a commit that changes the diff cancels old approvals.</li>
<li><strong>Do not allow bypassing</strong>: by default, people with admin permission are not bound by branch protection rules.</li>
</ul>
<p>For private repositories, whether you can enable these depends on your GitHub plan: check the documentation before promising the team. The <code>@your-org/…</code> teams also need an organization with teams; working alone, use account names instead.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing CI only writes the dev folder.</strong> Write permission on GitHub is granted per <em>repository</em>, not per folder. In lesson 7.3, CI pushes straight to <code>main</code> of the config repository. Keep that and the same key can write the prod overlay. Turn on “require a PR” for <code>main</code> and CI's direct push is rejected. You have to pick one option from the table below.</p></div>
<table><thead><tr><th>Way out</th><th>Gain</th><th>Loss</th></tr></thead><tbody>
<tr><td>CI opens a PR for dev instead of pushing</td><td>Every change uses the same door</td><td>Dev is slower; you must work out how the bot's PR gets merged</td></tr>
<tr><td>Let the bot bypass the rules</td><td>Pipeline unchanged</td><td>The bot, or whoever steals its key, can write prod without review</td></tr>
<tr><td>Separate config repository for prod</td><td>Clear boundary: CI's key does not reach prod</td><td>Promotion spans two repositories; the section 6 check must change</td></tr>
</tbody></table>
<p>GitHub also has push rulesets that block changes by path for some repository types; read the rulesets documentation if you want that route.</p>
<h4>GitHub environments, when you deploy push-style</h4>
<p>If the pipeline runs <code>kubectl</code> itself (the <code>deploy-push</code> workflow of 7.3), the approval gate lives in the <strong>environment</strong>: up to 6 users or teams as reviewers, one approval lets the job run; an option to prevent self-review; restrictions on which branches may deploy; environment secrets readable only by approved jobs. Two things catch people out: according to the docs, on Free, Pro and Team plans <em>required reviewers are only available for public repositories</em>; and administrators can bypass the rules by default unless you turn that off.</p>

<h3>9. Argo CD: separate rights and pick the hours for prod</h3>
<p>Lesson 7.2 used one AppProject. Here there are two: <code>labflow-nonprod</code> for dev and staging (auto-sync), <code>labflow-prod</code> for prod (<em>no</em> <code>automated</code>). An <strong>AppProject</strong> limits which repository an Application may read and which namespace it may write.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/project-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-gitops.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-prod
  roles:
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
      applications: [labflow-prod]
    - kind: deny
      schedule: "0 12 * * *"
      duration: 1h
      timeZone: Asia/Ho_Chi_Minh
      applications: [labflow-prod]</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/app-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  project: labflow-prod
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-prod
  syncPolicy:
    syncOptions:
      - CreateNamespace=true</code></pre>
<ul>
<li><strong>roles</strong>: the group <code>your-org:release</code> (coming from single sign-on, SSO) may view and sync apps in the prod project. Argo CD's global permissions still add to this, so also check <code>policy.default</code>: the role every authenticated user gets, which a <code>deny</code> rule cannot take back.</li>
<li><strong>syncWindows</strong>: allow syncing Monday to Thursday from 9:00 for 7 hours; deny lunch time. When a <code>deny</code> and an <code>allow</code> window both match, <code>deny</code> wins.</li>
</ul>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/07-cua-so.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Argo CD thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync_windows/

allow  "0 9 * * 1-4" for 7h
deny   "0 12 * * *" for 1h

Tue 2026-12-08 10:30  labflow-prod  allowed
Tue 2026-12-08 12:30  labflow-prod  blocked: inside a deny window
Tue 2026-12-08 17:00  labflow-prod  blocked: outside every allow window
Fri 2026-12-11 10:30  labflow-prod  blocked: outside every allow window
Sat 2026-12-12 23:00  labflow-prod  blocked: outside every allow window

Fri 2026-12-11 10:30  labflow-dev   allowed (no window names it)</div>
<p>The simulation understands only the cron shape in this file, windows that do not cross midnight, and ignores <code>manualSync</code> and <code>syncOverrun</code>. Why no Fridays? So a failure does not blow up after the team has gone home. That is a choice, not a law. But you must have a written <strong>emergency path</strong>: who may open the window while prod is broken, and where that is recorded.</p>
<p>When you sync prod, Argo CD takes the <em>latest</em> commit of <code>main</code>, which may hold more than you just approved (for example a base-editing PR). Look at the difference first:</p>
<pre><code class="language-bash">argocd app diff labflow-prod     <span class="tok-comment"># read every line that will change</span>
argocd app sync labflow-prod     <span class="tok-comment"># only once you understand the difference</span></code></pre>
<p>(These two commands were not run in this lesson: they need a running Argo CD.) The <code>sync</code> permission is more than “press the button”: read the Argo CD RBAC page on syncing a different revision and on the <code>override</code> action before deciding who gets it.</p>

<h3>10. Rollback and hotfixes</h3>
<p>Rolling back one environment is <code>git revert</code> of its promotion commit, then sync. Other environments are untouched:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/09-quay-lui.mjs</code></pre>
<div class="out">start                     dev=83061fd15a1f  staging=5690677f8edc  prod=5690677f8edc
after staging PR          dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc
after prod PR             dev=83061fd15a1f  staging=83061fd15a1f  prod=83061fd15a1f
git revert HEAD           dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc

history of the prod folder:
- Revert "prod: promote build 42"
- prod: promote build 42
- seed</div>
<p>The history of the prod folder answers “what was prod running yesterday”. Two limits: revert does not turn the database back (expand then contract, see <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>); and staging still holds the bad build, so the section 6 check would let it into prod again. Fix it in dev so staging receives a good build; do not leave a broken one sitting there for someone to click by mistake.</p>
<p>A <strong>hotfix</strong> still goes dev → staging → prod, only with a <em>shorter</em> soak, by a rule written in advance. <strong>What if</strong> you <code>kubectl edit</code> prod directly? Git does not know. The next sync overwrites your fix, and the bug returns when nobody expects it.</p>

<h3>11. Step by step on your kind cluster</h3>
<p>Use two real <code>nginx</code> versions as “old build” and “new build”. Get the digests with Docker and write them into a <em>copy</em> of the config repository placed inside your working folder (so Node can find <code>js-yaml</code>):</p>
<pre><code class="language-bash">cp -r chay/k8s-7-4-moi-truong/gitops lab74
docker pull nginx:1.27 &amp;&amp; docker pull nginx:1.28
OLD=$(docker inspect --format '{{index .RepoDigests 0}}' nginx:1.27 | cut -d@ -f2)
NEW=$(docker inspect --format '{{index .RepoDigests 0}}' nginx:1.28 | cut -d@ -f2)
S1=1111111111111111111111111111111111111111   <span class="tok-comment"># fake SHA for the exercise</span>
S2=2222222222222222222222222222222222222222

node lab74/tools/set-digest.mjs lab74 staging "$OLD" $S1
node lab74/tools/set-digest.mjs lab74 prod    "$OLD" $S1
node lab74/tools/set-digest.mjs lab74 dev     "$NEW" $S2

for e in dev staging prod; do
  kubectl create namespace labflow-$e
  kubectl apply -k lab74/apps/labflow/overlays/$e
  kubectl -n labflow-$e rollout status deployment/labflow-api --timeout=180s
done

kubectl -n labflow-staging port-forward service/labflow-api 8081:80
<span class="tok-comment"># in another terminal:</span>
curl -sI http://127.0.0.1:8081/ | grep -i '^server'</code></pre>
<p>Leave the staging forward running and check dev on another port:</p>
<pre><code class="language-bash"><span class="tok-comment"># third terminal: dev on port 8083</span>
kubectl -n labflow-dev port-forward service/labflow-api 8083:80
<span class="tok-comment"># fourth terminal:</span>
curl -sI http://127.0.0.1:8083/ | grep -i '^server'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> all three <code>rollout status</code> calls report success; staging's <code>Server</code> header names an nginx 1.27 release. If a <code>labflow-…</code> namespace exists from an earlier lesson, <code>create namespace</code> says it already exists and you can ignore that. <strong>Done when:</strong> port 8081 (staging) answers 1.27 while port 8083 (dev) answers 1.28.</p></div>
<p>Now promote. Stop the old <code>port-forward</code> first, because it is attached to a Pod that is about to be replaced:</p>
<pre><code class="language-bash">node lab74/tools/promote.mjs lab74 dev staging
kubectl apply -k lab74/apps/labflow/overlays/staging
kubectl -n labflow-staging rollout status deployment/labflow-api --timeout=180s
kubectl -n labflow-staging port-forward service/labflow-api 8081:80
<span class="tok-comment"># in another terminal:</span>
curl -sI http://127.0.0.1:8081/ | grep -i '^server'

kubectl -n labflow-dev describe resourcequota dev-quota
kubectl get pods -A -l app=labflow-api</code></pre>
<p>Check prod, which you have <em>not</em> promoted:</p>
<pre><code class="language-bash"><span class="tok-comment"># one more terminal: prod on port 8082, because staging holds 8081</span>
kubectl -n labflow-prod port-forward service/labflow-api 8082:80
<span class="tok-comment"># then in yet another terminal:</span>
curl -sI http://127.0.0.1:8082/ | grep -i '^server'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> staging now answers with an nginx 1.28 release; the dev quota lists used versus hard limit for <code>pods</code>, <code>requests.cpu</code>, <code>requests.memory</code>; the last command lists the Pods of all three <code>labflow-…</code> namespaces, all <code>Running</code> and Ready. <strong>Done when:</strong> port 8082 (prod) still answers 1.27 while port 8081 (staging) already answers 1.28.</p></div>
<p>Clean up: press Ctrl+C in the terminals running <code>port-forward</code>, then <code>kubectl delete namespace labflow-dev labflow-staging labflow-prod</code> and <code>rm -rf lab74</code>. Deleting a namespace deletes everything inside it, so run this only on your kind cluster.</p>

<h3>12. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Outside: Git</span><span class="lz-t">PR approved and merged</span><span class="lz-d">All the approving happens here. The cluster knows nothing yet.</span></div>
<div class="lz-step"><span class="lz-k">Argo CD</span><span class="lz-t">compares Git and cluster</span><span class="lz-d">Dev and staging apply automatically; prod waits for a click.</span></div>
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">authentication, RBAC, admission</span><span class="lz-d">Who you are, whether you may write, whether the object is accepted.</span></div>
<div class="lz-step"><span class="lz-k">etcd</span><span class="lz-t">stores the new Pod template</span><span class="lz-d">Only the digest changed.</span></div>
<div class="lz-step"><span class="lz-k">controller manager</span><span class="lz-t">rolls ReplicaSets, creates Pods</span><span class="lz-d">Creates Pods following maxSurge/maxUnavailable; the API server checks ResourceQuota at this step, and if the limit is exceeded look at the ReplicaSet Events (<code>kubectl describe rs</code>).</span></div>
<div class="lz-step"><span class="lz-k">scheduler → kubelet</span><span class="lz-t">picks a node, pulls the digest</span><span class="lz-d">Pulls exactly the content that was tested.</span></div>
</div>
<p><strong>What does exceeding the quota look like?</strong> A ResourceQuota on CPU, memory or Pod count does not block writing the Deployment: <code>kubectl apply</code> still succeeds. It is the new Pods that are rejected (a <code>FailedCreate</code> event), so the rollout stalls. In dev, for example:</p>
<pre><code class="language-bash">kubectl -n labflow-dev get rs
kubectl -n labflow-dev describe rs   <span class="tok-comment"># read the Events at the bottom</span></code></pre>

<h3>13. Where attackers and people in a hurry aim</h3>
<ul>
<li><strong>Editing the gate itself.</strong> A PR changes prod and also loosens <code>CODEOWNERS</code>, the workflow or <code>check-promotion.mjs</code>. Defence: give <code>/.github/</code> and <code>/tools/</code> owners too, as the file in section 8 does.</li>
<li><strong>Pushing after approval.</strong> An old signature covers new content. Defence: dismiss approvals on new commits, or require someone else to approve the last push.</li>
<li><strong>The back door.</strong> A cluster admin runs <code>kubectl apply</code> directly. Defence: only the controller writes to prod; every use of an emergency account is recorded.</li>
<li><strong>Dev to prod inside one cluster.</strong> A compromised dev Pod calls the prod database directly. Namespaces do not block traffic; you need NetworkPolicy (lesson 8.2) or a separate cluster.</li>
<li><strong>Copying prod Secrets into dev for convenience.</strong> Dev has more readers and less watching. Each environment gets its own keys (lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">4.3</a>).</li>
</ul>

<h3>14. How cuongthai.com does this, and when you do NOT need it</h3>
<p>cuongthai.com runs Docker Compose on one VPS, deployed by a script run by hand. Compare a few things that really happened:</p>
<table><thead><tr><th>What happened</th><th>What this lesson helps with</th><th>What it does not</th></tr></thead><tbody>
<tr><td>10 Oct 2026: tests run on a personal machine with the real R2 keys left junk in the production bucket; an automated run sent real email outside</td><td>Separate keys and external services per environment; anything that is not prod uses a sandbox</td><td>Separate namespaces help nothing if real keys still sit in the dev config</td></tr>
<tr><td>3 Jul 2026: two deploy processes raced, the schema lagged behind the image</td><td>A single promotion path</td><td>Migration order still has to be designed</td></tr>
<tr><td>19–20 Aug 2026: several sessions released the desktop app at once, one version was built twice on top of itself</td><td>A version is built once and promoted by copying its identifier</td><td>Queuing (<code>concurrency</code>) does not block duplicates; a check is still needed</td></tr>
<tr><td>18 Aug 2026: image built with the wrong Dockerfile, API returned 502 for about seven minutes</td><td>A lower environment running that same image would show it restarting over and over</td><td>Only if the same image is tried, not a different build</td></tr>
</tbody></table>
<p><strong>When you do not need it yet:</strong> one person, one VPS, short interruptions acceptable — you do not need three environments running all day. Good enough: Compose on your own machine as dev, a trial run of the exact image you are about to ship against a fake database, tags by commit, old images kept for rollback, real keys only on the server. Add staging and approvers when a second person deploys too, or when a prod bug costs someone else money or data.</p>

<h3>How companies do it</h3>
<ul>
<li>Manifests in a config repository, one folder per environment; prod changes only through a reviewed PR.</li>
<li>Prod usually in its own cluster; rights by role: developers read logs and status, they do not write.</li>
<li>Outsourcing projects: a UAT (user acceptance testing, done by the client) environment often sits between staging and prod, and the client's sign-off is a gate.</li>
<li>A promotion PR states: digest, old → new SHA, list of commits (<code>git log --oneline old..new</code> in the code repository), whether there is a migration, how to roll back, who is on duty.</li>
<li>A release calendar, freeze periods (no prod changes), and a written emergency path.</li>
<li>Cluster upgrades are “promoted” too: lower clusters first, prod later, since each version is supported for only about a year.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — “How do dev, staging and prod differ?”</strong> Sample answer: different purpose, configuration, data and who may change them; the same image. <em>Follow-up:</em> “Why must the image be the same?” Only then do test results say anything about prod. <em>Common mistake:</em> “each environment builds its own image”.</p>
<p><strong>1–2 years — “How do you make sure prod runs what was tested?”</strong> Sample answer: build once, pin the digest, promote by copying it, check on the PR, compare versions after deploy. <em>Follow-up:</em> “Why is a SHA tag not enough?” A tag can still be overwritten. <em>Common mistake:</em> “same commit means same image” — two builds can produce two different images.</p>
<p><strong>1–2 years — “Are namespaces enough to separate environments?”</strong> Sample answer: enough for names, rights and quota; not for network by default, nodes, the control plane or cluster-scoped objects. <em>Follow-up:</em> “When would you split clusters?” For fault isolation, security, or rehearsing upgrades. <em>Common mistake:</em> “Pods in different namespaces cannot talk to each other”.</p>
<p><strong>3+ years — “Design the approval process for prod.”</strong> Sample answer: per-folder PRs with CODEOWNERS and required checks, no self-approval, syncing prod is a separate right, time windows and an audited emergency path. <em>Follow-up:</em> “Where can things still slip through?” Admin rights, the CI bot's key, changes in base. <em>Common mistake:</em> only saying “add more approvers” — many signatures with nobody reading the diff add no safety.</p>

<h3>Full code of the remaining files</h3>
<p>Copy to the path written above each block. The <code>staging</code> and <code>prod</code> overlays look like the <code>dev</code> overlay in section 2, differing in four places: namespace, replica count, the <code>literals</code> values, the digest; and they have no <code>quota.yaml</code>. Each overlay has a <code>SOURCE_SHA</code> file holding 40 hex characters.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/base/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  selector:
    matchLabels: { app: labflow-api }
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: nginx
          ports:
            - containerPort: 80
          envFrom:
            - configMapRef: { name: labflow-env }
          readinessProbe:
            httpGet: { path: /, port: 80 }
          resources:
            requests: { cpu: 10m, memory: 32Mi }</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/base/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/base/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/staging/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-staging
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 2
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_ENV=staging
      - LOG_LEVEL=info
images:
  - name: nginx
    digest: sha256:5690677f8edc391f423140dfb41185ec6feb5871629262f408c359409d0cdb88</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/staging/SOURCE_SHA</code></strong></p>
<pre><code class="language-text">c79aa6539c8dd9252f5e2120ad199d6d8d70dd31</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/prod/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-prod
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 3
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=info
images:
  - name: nginx
    digest: sha256:5690677f8edc391f423140dfb41185ec6feb5871629262f408c359409d0cdb88</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/prod/SOURCE_SHA</code></strong></p>
<pre><code class="language-text">c79aa6539c8dd9252f5e2120ad199d6d8d70dd31</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/dev/SOURCE_SHA</code></strong></p>
<pre><code class="language-text">909c5e93ef315e536946cc77d48724297478d467</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/project-nonprod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-nonprod
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-gitops.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-dev
    - server: https://kubernetes.default.svc
      namespace: labflow-staging</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/app-dev.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-dev
  namespace: argocd
spec:
  project: labflow-nonprod
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/dev
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-dev
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/app-staging.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-staging
  namespace: argocd
spec:
  project: labflow-nonprod
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/staging
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-staging
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/lib.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import yaml from 'js-yaml';

export const ROOT = path.resolve('chay/k8s-7-4-moi-truong');
export const ENVS = ['dev', 'staging', 'prod'];
export const readAll = (p) =&gt; yaml.loadAll(fs.readFileSync(p, 'utf8')).filter(Boolean);
export const render = (repo, env) =&gt; yaml.loadAll(execFileSync('kubectl', ['kustomize', &#96;&#36;{repo}/apps/labflow/overlays/&#36;{env}&#96;], {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
})).filter(Boolean);
export const digestOf = (s) =&gt; 'sha256:' + createHash('sha256').update(s).digest('hex');
export const shaOf = (s) =&gt; createHash('sha1').update(s).digest('hex');
export const short = (image) =&gt; image.split('sha256:')[1].slice(0, 12);

const when = '2026-12-01T09:00:00+07:00';
const gitEnv = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
export const git = (dir, ...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env: gitEnv }).trim();
export const commitAll = (dir, msg) =&gt; { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', msg); };
export const tool = (name, ...args) =&gt; {
  const r = spawnSync('node', [&#96;&#36;{ROOT}/gitops/tools/&#36;{name}&#96;, ...args], { encoding: 'utf8', env: gitEnv });
  return { status: r.status, text: (r.stdout + r.stderr).trimEnd() };
};

// A throw-away copy of the config repo, as a real Git repo.
export function withRepo(name, fn) {
  const dir = &#96;&#36;{ROOT}/.tmp-&#36;{name}&#96;;
  fs.rmSync(dir, { recursive: true, force: true });
  try {
    fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, dir, { recursive: true });
    git(dir, 'init', '-q', '-b', 'main');
    commitAll(dir, 'seed');
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/01-ba-moi-truong.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — read every YAML of the lesson, then render the three environments with the REAL kubectl kustomize.
import fs from 'node:fs';
import { ROOT, ENVS, readAll, render, short } from './lib.mjs';

for (const f of fs.readdirSync(ROOT, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml')).sort())
  console.log(&#96;&#36;{f.padEnd(52)} &#36;{readAll(&#96;&#36;{ROOT}/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind ?? (d.jobs ? 'workflow' : 'policy')}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);

const rows = ENVS.map((env) =&gt; {
  const docs = render(&#96;&#36;{ROOT}/gitops&#96;, env);
  const of = (kind) =&gt; docs.find((d) =&gt; d.kind === kind);
  const dep = of('Deployment');
  return {
    namespace: dep.metadata.namespace,
    replicas: String(dep.spec.replicas),
    LOG_LEVEL: of('ConfigMap').data.LOG_LEVEL,
    'image digest': short(dep.spec.template.spec.containers[0].image),
    quota: of('ResourceQuota')?.metadata.name ?? '-',
  };
});
console.log('&#92;n' + 'field'.padEnd(14) + ENVS.map((e) =&gt; e.padEnd(18)).join(''));
for (const key of Object.keys(rows[0]))
  console.log(key.padEnd(14) + rows.map((r) =&gt; r[key].padEnd(18)).join('').trimEnd());</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/02-nhanh.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — why NOT "one branch per environment": REAL git, a clean merge still hands prod the dev configuration.
import fs from 'node:fs';
import { ROOT, git, commitAll } from './lib.mjs';

const dir = &#96;&#36;{ROOT}/.tmp-branch&#96;;
const file = &#96;&#36;{dir}/app.yaml&#96;;
const write = (v) =&gt; fs.writeFileSync(file,
  &#96;replicas: &#36;{v.replicas}&#92;n#&#92;n#&#92;n#&#92;nimage: labflow-api:&#36;{v.image}&#92;n#&#92;n#&#92;n#&#92;nlogLevel: &#36;{v.log}&#92;n&#96;);
const read = () =&gt; fs.readFileSync(file, 'utf8').split('&#92;n').filter((l) =&gt; l &amp;&amp; l !== '#').join(' | ');

fs.rmSync(dir, { recursive: true, force: true });
try {
  fs.mkdirSync(dir);
  git(dir, 'init', '-q', '-b', 'prod');
  write({ replicas: 1, image: 'v1', log: 'info' }); commitAll(dir, 'start');
  git(dir, 'branch', 'dev');
  write({ replicas: 3, image: 'v1', log: 'info' }); commitAll(dir, 'prod: 3 replicas');
  git(dir, 'switch', '-q', 'dev');
  write({ replicas: 1, image: 'v1', log: 'debug' }); commitAll(dir, 'dev: debug logging while hunting a bug');
  write({ replicas: 1, image: 'v2', log: 'debug' }); commitAll(dir, 'dev: release v2');
  console.log('branch dev :', read());
  git(dir, 'switch', '-q', 'prod');
  console.log('branch prod:', read());
  git(dir, 'merge', '-q', '--no-edit', 'dev');
  console.log('&#92;n"promote" with: git merge dev   (no conflict)');
  console.log('branch prod:', read());
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/03-thang-cap.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — promote dev -&gt; staging in a REAL Git repo, then try two ways of cheating.
import fs from 'node:fs';
import { withRepo, git, commitAll, render, short, tool } from './lib.mjs';

const image = (repo, env) =&gt; short(render(repo, env).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0].image);
const all = (repo) =&gt; ['dev', 'staging', 'prod'].map((e) =&gt; &#96;&#36;{e}=&#36;{image(repo, e)}&#96;).join('  ');

withRepo('promote', (repo) =&gt; {
  console.log('before :', all(repo));
  console.log(tool('promote.mjs', repo, 'dev', 'staging').text);
  console.log('after  :', all(repo));
  console.log('&#92;ngit diff --stat');
  console.log(git(repo, 'diff', '--stat'));
  commitAll(repo, 'staging: promote build 42');

  console.log('&#92;ntry to skip staging:');
  const skip = tool('promote.mjs', repo, 'dev', 'prod');
  console.log(&#96;  exit &#36;{skip.status}: &#36;{skip.text}&#96;);

  console.log('&#92;ntry to promote a tag:');
  const f = &#96;&#36;{repo}/apps/labflow/overlays/staging/kustomization.yaml&#96;;
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/digest: .*/, 'newTag: latest'));
  const tag = tool('promote.mjs', repo, 'staging', 'prod');
  console.log(&#96;  exit &#36;{tag.status}: &#36;{tag.text}&#96;);
});</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/04-kiem-pr.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — the pull request check on REAL Git: has the build asking to move up ever been one environment below?
import { withRepo, git, commitAll, digestOf, shaOf, tool } from './lib.mjs';
import { setDigest } from './gitops/tools/set-digest.mjs';

withRepo('check', (repo) =&gt; {
  const set = (env, build) =&gt; setDigest(repo, env, digestOf(build), shaOf(build));
  const pr = (title, change) =&gt; {
    git(repo, 'switch', '-q', '-c', 'pr', 'main');
    change();
    commitAll(repo, title);
    const r = tool('check-promotion.mjs', repo, 'main');
    console.log(&#96;PR "&#36;{title}"&#96;);
    console.log(r.text);
    console.log(&#96;  check exit &#36;{r.status}&#92;n&#96;);
    git(repo, 'switch', '-q', 'main');
    git(repo, 'branch', '-q', '-D', 'pr');
  };

  // build 42 reaches staging and is merged first
  set('staging', 'build 42');
  commitAll(repo, 'staging: build 42');

  pr('prod: promote build 42', () =&gt; set('prod', 'build 42'));
  pr('prod: hotfix straight to prod', () =&gt; set('prod', 'build 99 from a laptop'));
  pr('staging+prod: build 43 in one go', () =&gt; { set('staging', 'build 43'); set('prod', 'build 43'); });
});</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/05-base.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — edit ONE line in base: which environments change? (REAL kubectl kustomize, before and after)
import fs from 'node:fs';
import { ENVS, withRepo, render } from './lib.mjs';

const pick = (repo, env) =&gt; {
  const c = render(repo, env).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0];
  return &#96;memory request &#36;{c.resources.requests.memory}&#96;;
};

withRepo('base', (repo) =&gt; {
  const before = ENVS.map((e) =&gt; pick(repo, e));
  const f = &#96;&#36;{repo}/apps/labflow/base/deployment.yaml&#96;;
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('memory: 32Mi', 'memory: 8Gi'));
  console.log('one edit in base/deployment.yaml: memory: 32Mi -&gt; memory: 8Gi&#92;n');
  ENVS.forEach((e, i) =&gt; console.log(&#96;&#36;{e.padEnd(8)} &#36;{before[i]}  -&gt;  &#36;{pick(repo, e)}&#96;));
});</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/06-codeowners.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — who has to approve which pull request. Reads the very gitops/.github/CODEOWNERS.
import fs from 'node:fs';
import { ROOT } from './lib.mjs';

console.log('MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com: About code owners&#92;n');

const rules = fs.readFileSync(&#96;&#36;{ROOT}/gitops/.github/CODEOWNERS&#96;, 'utf8').split('&#92;n')
  .filter((l) =&gt; l.trim() &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; { const [pattern, ...owners] = l.trim().split(/&#92;s+/); return { pattern, owners }; });
// only the two pattern shapes this file uses: "*" and "/some/folder/"
const ownersOf = (file) =&gt; rules.filter((r) =&gt; r.pattern === '*' || ('/' + file).startsWith(r.pattern)).at(-1)?.owners ?? [];

const teams = {
  '@your-org/dev': ['an', 'binh', 'cuong'],
  '@your-org/qa': ['dung'],
  '@your-org/release': ['giang', 'ha'],
};
function check({ title, author, files, approvals }) {
  const missing = new Set();
  for (const f of files) {
    const owners = ownersOf(f);
    const ok = approvals.some((p) =&gt; p !== author &amp;&amp; owners.some((o) =&gt; teams[o].includes(p)));
    if (!ok) missing.add(owners.join(' '));
  }
  console.log(&#96;&#36;{title}&#92;n  author=&#36;{author} approvals=&#36;{approvals.join(',') || '-'}&#96;);
  console.log(&#96;  -&gt; &#36;{missing.size ? 'BLOCKED, still needs ' + [...missing].join(' and ') : 'can merge'}&#96;);
}

const dev = 'apps/labflow/overlays/dev/kustomization.yaml';
const prod = 'apps/labflow/overlays/prod/kustomization.yaml';
const base = 'apps/labflow/base/deployment.yaml';
check({ title: '1. change dev', author: 'cuong', files: [dev], approvals: ['an'] });
check({ title: '2. change prod, approved by a teammate', author: 'cuong', files: [prod], approvals: ['an'] });
check({ title: '3. change prod, approved by release', author: 'cuong', files: [prod], approvals: ['giang'] });
check({ title: '4. release engineer approves own change', author: 'giang', files: [prod], approvals: ['giang'] });
check({ title: '5. "small" change in base', author: 'cuong', files: [base], approvals: ['an'] });
check({ title: '6. dev + prod in one PR', author: 'cuong', files: [dev, prod], approvals: ['ha'] });</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/07-cua-so.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — when prod may be synced. Reads the very argocd/project-prod.yaml.
import { ROOT, readAll } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Argo CD thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync_windows/&#92;n');

const [project] = readAll(&#96;&#36;{ROOT}/argocd/project-prod.yaml&#96;);
const windows = project.spec.syncWindows;

// Only the cron shape used here: "0 H * * D" or "0 H * * D1-D2". Times are Asia/Ho_Chi_Minh (UTC+7).
function active(w, t) {
  const [, hour, , , dow] = w.schedule.split(' ');
  const [lo, hi = lo] = dow === '*' ? [0, 6] : dow.split('-').map(Number);
  const day = t.getUTCDay();
  const h = t.getUTCHours() + t.getUTCMinutes() / 60;
  return day &gt;= lo &amp;&amp; day &lt;= hi &amp;&amp; h &gt;= Number(hour) &amp;&amp; h &lt; Number(hour) + parseInt(w.duration, 10);
}
function decide(app, t) {
  const mine = windows.filter((w) =&gt; w.applications.includes(app));
  if (mine.some((w) =&gt; w.kind === 'deny' &amp;&amp; active(w, t))) return 'blocked: inside a deny window';
  const allow = mine.filter((w) =&gt; w.kind === 'allow');
  if (allow.length &amp;&amp; !allow.some((w) =&gt; active(w, t))) return 'blocked: outside every allow window';
  return 'allowed';
}
for (const w of windows) console.log(&#96;&#36;{w.kind.padEnd(6)} "&#36;{w.schedule}" for &#36;{w.duration}&#96;);
console.log('');
const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
for (const local of ['2026-12-08T10:30', '2026-12-08T12:30', '2026-12-08T17:00', '2026-12-11T10:30', '2026-12-12T23:00']) {
  const t = new Date(local + ':00Z'); // read the wall-clock fields with getUTC*
  console.log(&#96;&#36;{names[t.getUTCDay()]} &#36;{local.replace('T', ' ')}  labflow-prod  &#36;{decide('labflow-prod', t)}&#96;);
}
console.log(&#96;&#92;nFri 2026-12-11 10:30  labflow-dev   &#36;{decide('labflow-dev', new Date('2026-12-11T10:30:00Z'))} (no window names it)&#96;);</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/08-cong.mjs</code></strong></p>
<pre><code class="language-javascript">// 08 — the promotion gate: enough evidence? Reads the very promotion/policy.yaml.
import { ROOT, readAll } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — luật do chính bài này đặt trong promotion/policy.yaml, Kubernetes không có sẵn cổng này&#92;n');

const [policy] = readAll(&#96;&#36;{ROOT}/gitops/apps/labflow/promotion/policy.yaml&#96;);
function gate(target, e) {
  const g = policy.gates[target];
  const why = g.require.filter((k) =&gt; !e[k]).map((k) =&gt; &#96;&#36;{k} is false&#96;);
  if (e.soakMinutes &lt; g.minSoakMinutes) why.push(&#96;soaked &#36;{e.soakMinutes} of &#36;{g.minSoakMinutes} minutes&#96;);
  return why;
}
for (const [target, label, evidence] of [
  ['staging', 'build 42 just deployed to dev', { rolloutOk: true, smokeOk: true, soakMinutes: 3 }],
  ['staging', 'same build, 45 minutes later', { rolloutOk: true, smokeOk: true, soakMinutes: 45 }],
  ['prod', 'two hours in staging, "it looks fine"', { rolloutOk: true, smokeOk: true, soakMinutes: 120 }],
  ['prod', 'next day, QA has signed', { rolloutOk: true, smokeOk: true, qaSignOff: true, soakMinutes: 1500 }],
  ['prod', 'signed, but the smoke test failed', { rolloutOk: true, smokeOk: false, qaSignOff: true, soakMinutes: 1500 }],
]) {
  const why = gate(target, evidence);
  console.log(&#96;-&gt; &#36;{target.padEnd(8)}&#36;{label}&#96;);
  console.log(&#96;   &#36;{why.length ? 'STOP: ' + why.join('; ') : 'GO: open the promotion pull request'}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/09-quay-lui.mjs</code></strong></p>
<pre><code class="language-javascript">// 09 — roll prod back with git revert in a REAL repo: only prod goes back, dev and staging stay.
import { withRepo, git, commitAll, render, short, tool } from './lib.mjs';

const image = (repo, env) =&gt; short(render(repo, env).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0].image);
const show = (repo, label) =&gt; console.log(&#96;&#36;{label.padEnd(26)}&#96; + ['dev', 'staging', 'prod'].map((e) =&gt; &#96;&#36;{e}=&#36;{image(repo, e)}&#96;).join('  '));

withRepo('revert', (repo) =&gt; {
  show(repo, 'start');
  tool('promote.mjs', repo, 'dev', 'staging'); commitAll(repo, 'staging: promote build 42');
  show(repo, 'after staging PR');
  tool('promote.mjs', repo, 'staging', 'prod'); commitAll(repo, 'prod: promote build 42');
  show(repo, 'after prod PR');
  git(repo, 'revert', '--no-edit', 'HEAD');
  show(repo, 'git revert HEAD');
  console.log('&#92;nhistory of the prod folder:');
  console.log(git(repo, 'log', '--format=- %s', '--', 'apps/labflow/overlays/prod'));
});</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>06-codeowners.mjs</code>. Move the <code>*</code> line of <code>gitops/.github/CODEOWNERS</code> to the <em>end</em> of the file, predict what happens to cases 2 and 5, run again. Restore the file.</li>
<li>In <code>promotion/policy.yaml</code> change prod's <code>minSoakMinutes</code> to <code>60</code>, run <code>08-cong.mjs</code>, read the remaining reason for the “two hours in staging” line. Restore <code>1440</code>.</li>
<li>In <code>argocd/project-prod.yaml</code> change <code>1-4</code> to <code>1-5</code>, run <code>07-cua-so.mjs</code>. Restore.</li>
<li>If you have a cluster: do all of section 11.</li>
<li>Write five lines for your own project: which environments, who may ship to each, what evidence, how to roll back, the emergency path.</li>
</ol><p><strong>Done when:</strong> in step 1 cases 2 and 5 become <code>can merge</code> (the gate stopped working) and you can explain why; step 2 leaves only <code>qaSignOff is false</code>; step 3 turns the Friday 10:30 line into <code>allowed</code>; in step 4 prod (port 8082) still answers 1.27 once staging (port 8081) answers 1.28.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Environment</span><span class="v">A separate running copy of the system with its own configuration and data.</span></div>
<div class="kv"><span class="k">Promotion</span><span class="v">Moving the exact tested version into the next environment.</span></div>
<div class="kv"><span class="k">Soak time</span><span class="v">Time spent in a lower environment so slow faults show up.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">Conditions that must hold before moving on.</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">A file saying which group reviews which path.</span></div>
<div class="kv"><span class="k">Sync window</span><span class="v">Hours during which Argo CD allows or denies syncing.</span></div>
<div class="kv"><span class="k">ResourceQuota</span><span class="v">A limit on the total resources one namespace may use.</span></div>
<div class="kv"><span class="k">Hotfix</span><span class="v">An urgent fix that still climbs the steps, only faster.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The image is identical everywhere; configuration, data and keys are separate.</li>
<li>Namespaces split names, rights and quota; they are not a network wall or a separate cluster.</li>
<li>One folder per environment on one branch; promotion copies a digest through a PR.</li>
<li>The machine checks the build passed the lower step; the reviewer reads the diff and the evidence.</li>
<li>Approval is worth something only without self-approval, without bypass, and with the gates themselves guarded.</li>
<li>Editing base edits prod: configuration changes must climb the steps too.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Multi-tenancy</span><span class="lc-sub">What namespaces isolate, and when you need more.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Resource Quotas</span><span class="lc-sub">Capping resources per namespace.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About code owners</span><span class="lc-sub">CODEOWNERS syntax, match order, requiring review.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Deployments and environments</span><span class="lc-sub">Environment protection rules and plan limits.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync_windows/" target="_blank" rel="noopener">
  <span class="lc-ico">🕘</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Sync Windows</span><span class="lc-sub">Allow/deny windows and how they overlap.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Argo CD — RBAC Configuration</span><span class="lc-sub">Who may sync and override; the default role.</span></span>
</a>
<a class="link-card" href="https://octopus.com/blog/stop-using-branches-deploying-different-gitops-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Octopus — Stop using branches for environments</span><span class="lc-sub">Kostis Kapelonis on why folders work better.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Môi trường và thăng cấp</span>
<h2>Thăng cấp là mang đúng một ảnh đã được thử lên bậc kế tiếp, sau khi đúng người đồng ý</h2>
<p class="lead">Bản chạy trên máy bạn, trên staging và trên production có thật sự là một không? Ai được quyền nói “đưa lên”? Học xong, bạn dựng được ba môi trường dev → staging → prod trong một kho cấu hình, thăng cấp bằng cách chép digest, và đặt được các chốt duyệt mà một người không tự vượt qua được.</p>
<p>Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code> và <code>git</code>. Mọi chương trình trong bài chạy <em>không cần cụm</em>; chạy chúng từ thư mục chứa <code>chay/</code>. Phần thực hành trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1, git 2.51.1). Bản kubectl này đã hết hỗ trợ; máy bạn hãy dùng bản còn hỗ trợ. Các digest và SHA trong demo là <em>mã mẫu</em>, không phải của ảnh thật.</p>
<div class="callout warn"><p><strong>Trước khi chạy lệnh nào, chép hết các tệp, kể cả mục “Mã đầy đủ của các tệp còn lại”, đúng đường dẫn.</strong> Mỗi tệp được in kèm đường dẫn ngay phía trên khối mã: một số nằm trong các mục đánh số, phần còn lại nằm ở mục đó, gần cuối bài. Ngay lệnh đầu tiên (mục 2) đã cần base, overlay staging và prod, <code>lib.mjs</code> và chính chương trình; làm tuần tự từ trên xuống mà chưa chép sẽ gặp lỗi thiếu tệp.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1 — Dev, staging và production</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment và con người</a>: một ảnh chạy với nhiều bộ cấu hình, và environment của GitHub có thể bắt một người bấm duyệt trước khi job chạy. Bài này không giảng lại. Bài này hỏi: trong thế giới GitOps, “đưa lên prod” cụ thể là đổi dòng nào, và ai được đổi dòng đó.</p></div>
<p>Cách tách cấu hình bằng base và overlay thuộc <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>. Nhắc nhanh: <em>base</em> là bộ YAML chung, <em>overlay</em> là lớp phủ ghi phần khác đi của từng môi trường, và <code>kubectl kustomize</code> ghép hai lớp thành YAML cuối cùng.</p>

<h3>1. Ba môi trường, ba câu hỏi khác nhau</h3>
<p><strong>Môi trường</strong> (environment) là một bản chạy riêng của cùng hệ thống, có cấu hình và dữ liệu riêng. <strong>Thăng cấp</strong> (promotion) là đưa một phiên bản đã qua môi trường dưới lên môi trường trên.</p>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn có món mới. Bếp thử nghiệm nấu trước (dev). Một chi nhánh diễn tập nấu y như thật cho người nội bộ ăn (staging). Sau đó mới đưa vào mọi chi nhánh bán cho khách (prod). Điều quan trọng: ba nơi dùng <em>cùng một công thức</em>. Nếu chi nhánh bán khách nấu theo công thức “gần giống”, hai bước thử trước coi như bỏ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">dev (phát triển)</span><span class="lz-t">Ghép lại có chạy không?</span><span class="lz-d">Đổi liên tục, hỏng được, dữ liệu giả.</span></div>
<div class="lz-step"><span class="lz-k">staging (diễn tập)</span><span class="lz-t">Chạy như thật có ổn không?</span><span class="lz-d">Cấu hình gần prod, QA (người kiểm thử) xem ở đây.</span></div>
<div class="lz-step"><span class="lz-k">prod (sản xuất)</span><span class="lz-t">Khách dùng thật</span><span class="lz-d">Dữ liệu thật, đổi có người duyệt, quay lui được.</span></div>
</div>
<table><thead><tr><th>Thứ</th><th>Có được khác nhau giữa môi trường?</th></tr></thead><tbody>
<tr><td>Ảnh container (digest)</td><td><strong>Không.</strong> Chỉ khác về <em>thời điểm</em>: bản mới tới dev trước, prod sau.</td></tr>
<tr><td>Số bản sao, request/limit</td><td>Được. Prod thường nhiều hơn.</td></tr>
<tr><td>Cấu hình: mức log, địa chỉ dịch vụ, tên miền</td><td>Được, và nằm trong overlay.</td></tr>
<tr><td>Secret, CSDL, kho tệp, khoá gửi email</td><td><strong>Bắt buộc khác.</strong> Dùng chung là test có thể phá dữ liệu thật.</td></tr>
<tr><td>Phiên bản Kubernetes, kiểu hạ tầng</td><td>Nên giống. Càng khác, staging càng báo được ít điều.</td></tr>
</tbody></table>
<p><strong>Tình huống đồ án:</strong> nhóm SWP391 làm LabFlow (đặt phòng lab). Bạn A demo cho giảng viên đúng lúc bạn B đẩy mã đang dở lên cùng một máy. Hai môi trường — một để cả nhóm nghịch, một chỉ đổi khi cả nhóm đồng ý — chặn được chuyện đó.</p>

<h3>2. Namespace hay cụm riêng</h3>
<p><strong>Namespace</strong> (không gian tên) là một ngăn trong cụm để chia đối tượng, đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>. Ba namespace là cách rẻ nhất để có ba môi trường. Nhưng ngăn tủ không phải căn nhà riêng:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tách bởi namespace</span><span class="lz-v">Tên đối tượng; Role/RoleBinding (phân quyền); ResourceQuota (trần tổng tài nguyên của một namespace).</span></div>
<div class="lz-layer"><span class="lz-k">Phải cấu hình thêm</span><span class="lz-v">Mạng: mặc định mọi Pod gọi được nhau, cần NetworkPolicy (bài 8.2).</span></div>
<div class="lz-layer"><span class="lz-k">Vẫn dùng chung</span><span class="lz-v">API server, etcd, các node; đối tượng cấp cụm như CRD (loại tài nguyên tự định nghĩa), StorageClass, webhook.</span></div>
</div>
<p><strong>Nếu</strong> một bài thử tải ở dev ăn hết CPU của node <strong>thì sao?</strong> Pod prod cùng node có thể chậm. <code>requests</code>, <code>limits</code> (bài 6.2) và ResourceQuota giảm rủi ro, không xoá được. <strong>Nếu</strong> bạn nâng cấp cụm <strong>thì sao?</strong> Cả ba môi trường bị nâng cùng lúc, không có chỗ diễn tập.</p>
<table><thead><tr><th>Cách tách</th><th>Hợp khi</th><th>Giá phải trả</th></tr></thead><tbody>
<tr><td>3 namespace, 1 cụm</td><td>Đồ án, đội nhỏ, học tập</td><td>Chung số phận khi cụm hỏng hay nâng cấp</td></tr>
<tr><td>Prod một cụm; dev và staging chung cụm khác</td><td>Phổ biến khi prod có khách thật</td><td>Thêm một cụm để trả tiền và chăm</td></tr>
<tr><td>Mỗi môi trường một cụm</td><td>Cần cách ly mạnh: khách hàng, kiểm toán</td><td>Gấp ba việc vận hành</td></tr>
</tbody></table>
<p>Overlay <code>dev</code> của bài có thêm một ResourceQuota để dev không ăn quá phần. Chương trình đầu tiên đọc mọi tệp YAML rồi dựng ba môi trường bằng <code>kubectl kustomize</code> thật:</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/dev/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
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
    digest: sha256:83061fd15a1fe98e0b82e9d1403e091720802d5e88cacb30e5690f907d9324cd</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/dev/quota.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: dev-quota
spec:
  hard:
    pods: "10"
    requests.cpu: 500m
    requests.memory: 512Mi</code></pre>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/01-ba-moi-truong.mjs</code></pre>
<div class="out">argocd/app-dev.yaml                                  Application/labflow-dev
argocd/app-prod.yaml                                 Application/labflow-prod
argocd/app-staging.yaml                              Application/labflow-staging
argocd/project-nonprod.yaml                          AppProject/labflow-nonprod
argocd/project-prod.yaml                             AppProject/labflow-prod
gitops/.github/workflows/check-promotion.yaml        workflow/-
gitops/apps/labflow/base/deployment.yaml             Deployment/labflow-api
gitops/apps/labflow/base/kustomization.yaml          Kustomization/-
gitops/apps/labflow/base/service.yaml                Service/labflow-api
gitops/apps/labflow/overlays/dev/kustomization.yaml  Kustomization/-
gitops/apps/labflow/overlays/dev/quota.yaml          ResourceQuota/dev-quota
gitops/apps/labflow/overlays/prod/kustomization.yaml Kustomization/-
gitops/apps/labflow/overlays/staging/kustomization.yaml Kustomization/-
gitops/apps/labflow/promotion/policy.yaml            policy/-

field         dev               staging           prod              
namespace     labflow-dev       labflow-staging   labflow-prod
replicas      1                 2                 3
LOG_LEVEL     debug             info              info
image digest  83061fd15a1f      5690677f8edc      5690677f8edc
quota         dev-quota         -                 -</div>
<p>Đọc bảng: dev đang chạy một ảnh <em>mới hơn</em> (digest khác), staging và prod còn ở bản trước. Đó là trạng thái bình thường khi một bản đang trên đường đi lên. App trong demo là <code>nginx</code> đóng vai API LabFlow, để bạn chạy được trên kind mà không phải dựng ảnh.</p>
<div class="callout warn"><p><strong>Đã có quota CPU/bộ nhớ thì Pod phải khai request.</strong> Khi namespace đặt quota cho <code>requests.cpu</code> hay <code>requests.memory</code>, Pod không khai giá trị đó (và không được LimitRange điền hộ) sẽ bị từ chối lúc tạo. Base của bài đã khai sẵn.</p></div>

<h3>3. Mỗi môi trường một thư mục, đừng mỗi môi trường một nhánh</h3>
<p>Ý nghĩ tự nhiên: nhánh <code>dev</code>, nhánh <code>staging</code>, nhánh <code>prod</code>; thăng cấp là <code>git merge</code>. Vấn đề: merge mang theo <em>mọi</em> khác biệt, kể cả thứ chỉ dành cho dev. Chạy thật trên Git:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/02-nhanh.mjs</code></pre>
<div class="out">branch dev : replicas: 1 | image: labflow-api:v2 | logLevel: debug
branch prod: replicas: 3 | image: labflow-api:v1 | logLevel: info

"promote" with: git merge dev   (no conflict)
branch prod: replicas: 3 | image: labflow-api:v2 | logLevel: debug</div>
<p>Không có xung đột nào, Git hài lòng, và prod giờ ghi log mức <code>debug</code>. Bạn chỉ muốn mang ảnh <code>v2</code> lên, nhưng merge không có khái niệm “chỉ ảnh”. Bài viết của Kostis Kapelonis (2021, nay trên blog Octopus) nêu cùng kết luận cho kho manifest: đừng dùng nhánh Git để mô hình hoá môi trường. Dùng một nhánh, mỗi môi trường một thư mục:</p>
<pre><code class="language-text">gitops/
  apps/labflow/base/                  (phần chung)
  apps/labflow/overlays/dev/          kustomization.yaml  SOURCE_SHA  quota.yaml
  apps/labflow/overlays/staging/      kustomization.yaml  SOURCE_SHA
  apps/labflow/overlays/prod/         kustomization.yaml  SOURCE_SHA
  apps/labflow/promotion/policy.yaml  (luật thăng cấp của đội)
  tools/                              set-digest.mjs  promote.mjs  check-promotion.mjs
  .github/                            CODEOWNERS  workflows/check-promotion.yaml</code></pre>
<p>Muốn biết prod khác staging chỗ nào, bạn so hai thư mục trên cùng một commit. <code>SOURCE_SHA</code> (đã dùng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">bài 7.3</a>) ghi commit mã đã dựng ra ảnh.</p>

<h3>4. Thăng cấp là chép digest, không dựng lại</h3>
<p><strong>Digest</strong> (mã băm nội dung ảnh) đã học ở bài 7.3. Quy tắc của thăng cấp: <em>dựng một lần, chạy nhiều nơi</em>. Nếu bạn dựng lại ảnh cho prod, thư viện hay ảnh nền có thể đã khác; thứ bạn đã thử ở staging không còn là thứ khách dùng.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CI dựng ảnh một lần</div><div class="lz-nsub">Nhận một digest, ghi vào overlay dev.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">dev chạy ổn</div><div class="lz-nsub">Chép digest đó sang overlay staging qua pull request.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">staging đạt, QA ký</div><div class="lz-nsub">Chép đúng digest đó sang overlay prod qua một pull request khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Người trực bấm đồng bộ prod</div><div class="lz-nsub">Deployment cuộn Pod như ở chương 2.</div></div></div>
</div>
<p><strong>Pull request</strong> (PR — yêu cầu gộp thay đổi) là đề nghị đổi mã hay cấu hình, được người khác đọc trước khi vào nhánh chính. Công cụ <code>promote.mjs</code> chỉ cho đi đúng một bậc và chỉ chép digest:</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/tools/promote.mjs</code></strong></p>
<pre><code class="language-javascript">// node tools/promote.mjs &lt;repo&gt; &lt;from&gt; &lt;to&gt;
// Copies the image digest of one environment to the NEXT one. It builds nothing.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { setDigest } from './set-digest.mjs';

const [repo, from, to] = process.argv.slice(2);
const fail = (m) =&gt; { console.error('promote: ' + m); process.exit(1); };
const app = &#96;&#36;{repo}/apps/labflow&#96;;
const { chain } = yaml.load(fs.readFileSync(&#96;&#36;{app}/promotion/policy.yaml&#96;, 'utf8'));
if (chain.indexOf(from) &lt; 0 || chain.indexOf(to) !== chain.indexOf(from) + 1)
  fail(&#96;&#36;{from} -&gt; &#36;{to} is not one step of &#36;{chain.join(' -&gt; ')}&#96;);

const read = (env) =&gt; {
  const k = yaml.load(fs.readFileSync(&#96;&#36;{app}/overlays/&#36;{env}/kustomization.yaml&#96;, 'utf8'));
  return {
    digest: k.images[0].digest,
    sha: fs.readFileSync(&#96;&#36;{app}/overlays/&#36;{env}/SOURCE_SHA&#96;, 'utf8').trim(),
  };
};
const src = read(from);
const old = read(to);
if (!src.digest) fail(&#96;&#36;{from} has no digest (a tag can move, refuse to promote it)&#96;);
if (src.digest === old.digest) { console.log(&#96;nothing to promote: &#36;{to} already runs this digest&#96;); process.exit(0); }
try { setDigest(repo, to, src.digest, src.sha); } catch (e) { fail(e.message); }
console.log(&#96;promote &#36;{from} -&gt; &#36;{to}&#96;);
console.log(&#96;  digest &#36;{old.digest.slice(7, 19)} -&gt; &#36;{src.digest.slice(7, 19)}&#96;);
console.log(&#96;  source &#36;{old.sha.slice(0, 7)} -&gt; &#36;{src.sha.slice(0, 7)}&#96;);</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/tools/set-digest.mjs</code></strong></p>
<pre><code class="language-javascript">// node tools/set-digest.mjs &lt;repo&gt; &lt;env&gt; &lt;digest&gt; &lt;source-sha&gt;
import fs from 'node:fs';

export function setDigest(repo, env, digest, sha) {
  if (!/^sha256:[0-9a-f]{64}$/.test(digest ?? '')) throw new Error(&#96;not a digest: &#36;{digest}&#96;);
  if (!/^[0-9a-f]{40}$/.test(sha ?? '')) throw new Error('source sha must be 40 hex');
  const dir = &#96;&#36;{repo}/apps/labflow/overlays/&#36;{env}&#96;;
  const file = &#96;&#36;{dir}/kustomization.yaml&#96;;
  const text = fs.readFileSync(file, 'utf8');
  const line = /^( +digest: ).*$/gm;
  if ((text.match(line) ?? []).length !== 1) throw new Error(&#96;&#36;{file}: need exactly one digest line&#96;);
  fs.writeFileSync(file, text.replace(line, &#96;$1&#36;{digest}&#96;));
  fs.writeFileSync(&#96;&#36;{dir}/SOURCE_SHA&#96;, sha + '&#92;n');
}

if (import.meta.main ?? process.argv[1]?.endsWith('set-digest.mjs')) {
  const [repo, env, digest, sha] = process.argv.slice(2);
  try { setDigest(repo, env, digest, sha); console.log(&#96;&#36;{env}: &#36;{digest.slice(0, 19)}…&#96;); }
  catch (e) { console.error('set-digest: ' + e.message); process.exit(1); }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/03-thang-cap.mjs</code></pre>
<div class="out">before : dev=83061fd15a1f  staging=5690677f8edc  prod=5690677f8edc
promote dev -&gt; staging
  digest 5690677f8edc -&gt; 83061fd15a1f
  source c79aa65 -&gt; 909c5e9
after  : dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc

git diff --stat
apps/labflow/overlays/staging/SOURCE_SHA         | 2 +-
 apps/labflow/overlays/staging/kustomization.yaml | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)

try to skip staging:
  exit 1: promote: dev -&gt; prod is not one step of dev -&gt; staging -&gt; prod

try to promote a tag:
  exit 1: promote: staging has no digest (a tag can move, refuse to promote it)</div>
<p>Cả lần thăng cấp là <strong>hai dòng đổi trong hai tệp</strong>. Người duyệt đọc được hết trong vài giây. Nhảy thẳng dev → prod bị từ chối. Một <code>newTag</code> cũng bị từ chối, vì tag có thể bị trỏ sang ảnh khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng ảnh riêng cho từng môi trường.</strong> Hay gặp với frontend: giá trị cấu hình bị nhúng vào gói lúc dựng (ví dụ biến <code>NEXT_PUBLIC_</code> của Next.js), nên người ta dựng “ảnh staging” và “ảnh prod”. Khi đó thứ được thử không phải thứ được phát hành. Cách tránh: đọc cấu hình lúc chạy; nếu buộc phải nhúng thì ghi rõ đây là ảnh khác và phải kiểm lại ở môi trường trên.</p></div>

<h3>5. Cổng trước khi thăng cấp: bằng chứng, không phải cảm giác</h3>
<p>“Em thấy dev ổn rồi” không phải bằng chứng. <strong>Cổng</strong> (gate) là danh sách điều phải đúng trước khi đi tiếp. <strong>Thời gian ngâm</strong> (soak time) là thời gian bản mới chạy ở môi trường dưới để lỗi chậm kịp lộ ra: rò bộ nhớ, job chạy mỗi đêm.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/promotion/policy.yaml</code></strong></p>
<pre><code class="language-yaml">chain: [dev, staging, prod]
gates:
  staging:
    minSoakMinutes: 30
    require: [rolloutOk, smokeOk]
  prod:
    minSoakMinutes: 1440
    require: [rolloutOk, smokeOk, qaSignOff]</code></pre>
<p>Các con số này là <em>lựa chọn của đội</em>, không phải chuẩn nào. Kubernetes không đọc tệp này. Chương trình dưới cho bạn thấy luật được áp ra sao:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/08-cong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — luật do chính bài này đặt trong promotion/policy.yaml, Kubernetes không có sẵn cổng này

-&gt; staging build 42 just deployed to dev
   STOP: soaked 3 of 30 minutes
-&gt; staging same build, 45 minutes later
   GO: open the promotion pull request
-&gt; prod    two hours in staging, "it looks fine"
   STOP: qaSignOff is false; soaked 120 of 1440 minutes
-&gt; prod    next day, QA has signed
   GO: open the promotion pull request
-&gt; prod    signed, but the smoke test failed
   STOP: smokeOk is false</div>
<p>Trong thực tế, mỗi bằng chứng đến từ đâu:</p>
<table><thead><tr><th>Bằng chứng</th><th>Lấy bằng gì</th><th>Không chứng minh được</th></tr></thead><tbody>
<tr><td><code>rolloutOk</code></td><td><code>kubectl rollout status</code> hoặc trạng thái Healthy của Argo CD</td><td>App trả lời đúng nghiệp vụ</td></tr>
<tr><td><code>smokeOk</code></td><td>Gọi vài route cốt lõi, hỏi <code>/version</code> (bài 7.3)</td><td>Chịu được tải thật</td></tr>
<tr><td><code>qaSignOff</code></td><td>QA ghi xác nhận trong pull request</td><td>Những gì QA không thử</td></tr>
<tr><td>Thời gian ngâm</td><td>Giờ merge của lần thăng cấp trước, cộng biểu đồ lỗi</td><td>Lỗi chỉ xảy ra với dữ liệu thật</td></tr>
</tbody></table>
<p>Staging nên giống prod tới đâu để các bằng chứng này đáng tin sẽ học kỹ ở <a href="/courses/performance-load-testing/learn?lessonSlug=perf-2-5-moi-truong">Performance 2.5 — Môi trường test</a>.</p>

<h3>6. Máy kiểm pull request: bản này đã từng ở bậc dưới chưa?</h3>
<p><code>promote.mjs</code> chỉ giúp người làm đúng. Ai đó vẫn có thể sửa tay tệp prod. Cần một chốt chạy trên PR: <em>digest mới của một môi trường phải đã có trong lịch sử nhánh chính của môi trường liền dưới</em>.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/tools/check-promotion.mjs</code></strong></p>
<pre><code class="language-javascript">// node tools/check-promotion.mjs &lt;repo&gt; &lt;base-ref&gt;
// Run on a pull request: a digest NEW to an environment must ALREADY be in the base branch history
// of the environment before it.
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const [repo, base] = process.argv.slice(2);
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
const show = (ref, path) =&gt; yaml.load(git('show', &#96;&#36;{ref}:&#36;{path}&#96;));
const path = (env) =&gt; &#96;apps/labflow/overlays/&#36;{env}/kustomization.yaml&#96;;
const { chain } = show(base, 'apps/labflow/promotion/policy.yaml'); // read from BASE, not from the PR

let bad = 0;
for (let i = 1; i &lt; chain.length; i++) {
  const [prev, env] = [chain[i - 1], chain[i]];
  const now = show('HEAD', path(env)).images[0].digest;
  if (now === show(base, path(env)).images[0].digest) { console.log(&#96;  &#36;{env}: image unchanged&#96;); continue; }
  const seen = now &amp;&amp; git('log', base, '--format=%h', &#96;-S&#36;{now}&#96;, '--', path(prev)).trim() !== '';
  console.log(&#96;  &#36;{env}: new digest &#36;{String(now).slice(7, 19)} &#36;{seen ? &#96;was in &#36;{prev} -&gt; ok&#96; : &#96;NEVER in &#36;{prev} -&gt; REJECT&#96;}&#96;);
  if (!seen) bad++;
}
process.exit(bad ? 1 : 0);</code></pre>
<p><code>git log -S&lt;chuỗi&gt;</code> tìm các commit làm số lần xuất hiện của chuỗi thay đổi. Script hỏi trên <em>nhánh đích</em> (<code>base</code>), không phải trên PR, và đọc cả thứ tự môi trường từ nhánh đích.</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/04-kiem-pr.mjs</code></pre>
<div class="out">PR "prod: promote build 42"
  staging: image unchanged
  prod: new digest 83061fd15a1f was in staging -&gt; ok
  check exit 0

PR "prod: hotfix straight to prod"
  staging: image unchanged
  prod: new digest 01a3e9b8e5f5 NEVER in staging -&gt; REJECT
  check exit 1

PR "staging+prod: build 43 in one go"
  staging: new digest d4bd36680e02 NEVER in dev -&gt; REJECT
  prod: new digest d4bd36680e02 NEVER in staging -&gt; REJECT
  check exit 1</div>
<p>PR thứ ba đáng chú ý: nhét bản mới vào cả staging lẫn prod trong một lần. Vì chốt chỉ tin lịch sử đã merge, cả hai bị từ chối. Chạy chốt này trên mỗi PR bằng workflow:</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/.github/workflows/check-promotion.yaml</code></strong></p>
<pre><code class="language-yaml">name: check-promotion
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - run: npm install --no-save js-yaml@4
      - run: node tools/check-promotion.mjs . "origin/$GITHUB_BASE_REF"</code></pre>
<p><code>fetch-depth: 0</code> là bắt buộc: mặc định checkout chỉ lấy commit mới nhất, chốt sẽ không thấy lịch sử. Workflow này <strong>chưa được chạy trên GitHub</strong>; nó mới được đọc lại bằng js-yaml. Muốn nó chặn được merge, phải đánh dấu job <code>check</code> là bắt buộc trong luật bảo vệ nhánh.</p>
<div class="callout warn"><p><strong>Chốt này chứng minh được ít hơn bạn tưởng.</strong> “Đã có trong lịch sử staging” nghĩa là đã được <em>yêu cầu</em> chạy ở staging, không phải đã chạy khoẻ. Bản từng bị quay lui vì lỗi cũng qua được. Bằng chứng khoẻ vẫn phải lấy ở mục 5. Chốt cũng chỉ đọc mục <code>images</code> đầu tiên: người cố tình vẫn đổi được ảnh bằng patch. Chốt chắc hơn phải đọc ảnh từ bản dựng <code>kubectl kustomize</code>.</p></div>

<h3>7. Sửa base là sửa luôn prod</h3>
<p>Thăng cấp ảnh đi từng bậc. Cấu hình trong <code>base/</code> thì không: cả ba overlay cùng đọc nó. Thử đổi một dòng, ví dụ gõ nhầm bộ nhớ thành 8Gi:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/05-base.mjs</code></pre>
<div class="out">one edit in base/deployment.yaml: memory: 32Mi -&gt; memory: 8Gi

dev      memory request 32Mi  -&gt;  memory request 8Gi
staging  memory request 32Mi  -&gt;  memory request 8Gi
prod     memory request 32Mi  -&gt;  memory request 8Gi</div>
<p>Một PR “nhỏ, chỉ sửa base” đổi cả prod mà không đi qua dev hay staging. Dev và staging bật tự đồng bộ nên nhận ngay; prod đồng bộ tay thì hiện <code>OutOfSync</code> và nhận ở lần bấm kế tiếp, <em>lẫn trong</em> bản phát hành khác. Cách đi từng bậc cho cấu hình:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">thêm vào overlay dev</span><span class="lz-d">Dùng patch, thử ở dev.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">chép sang staging</span><span class="lz-d">PR riêng, QA xem.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">chép sang prod</span><span class="lz-d">PR riêng, nhóm release duyệt.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">gộp vào base</span><span class="lz-d">Xoá ba patch. Bản dựng ra phải giống hệt trước khi gộp.</span></div>
</div>
<h4>Bước 1 viết thế nào: một patch trong overlay dev</h4>
<p><strong>Patch</strong> (miếng vá) là đoạn YAML chỉ ghi phần cần đổi; Kustomize trộn nó lên base. Kiểu <em>strategic merge patch</em> trông như một Deployment bị lược bớt: <code>apiVersion</code>, <code>kind</code>, <code>metadata.name</code> để chỉ đúng đối tượng, <code>name</code> của container để chỉ đúng container, rồi tới trường cần đổi. Những gì không ghi (ảnh, cổng, <code>cpu</code>) được giữ nguyên. Cú pháp overlay: <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>.</p>
<p>Ví dụ: nâng <code>requests.memory</code> của container <code>api</code> trong Deployment <code>labflow-api</code> từ 32Mi lên 64Mi, chỉ ở dev. Khoá <code>patches:</code> được thêm vào cuối <code>overlays/dev/kustomization.yaml</code>. Lệnh dưới làm trên một bản chép để các demo khác không đổi kết quả:</p>
<pre><code class="language-bash">cp -r chay/k8s-7-4-moi-truong/gitops lab74-patch   <span class="tok-comment"># bản chép để thử</span>
cat &gt;&gt; lab74-patch/apps/labflow/overlays/dev/kustomization.yaml &lt;&lt;'EOF'
patches:
  - patch: |-
      apiVersion: apps/v1
      kind: Deployment
      metadata:
        name: labflow-api          <span class="tok-comment"># đúng tên Deployment</span>
      spec:
        template:
          spec:
            containers:
              - name: api          <span class="tok-comment"># đúng tên container</span>
                resources:
                  requests:
                    memory: 64Mi   <span class="tok-comment"># chỉ trường cần đổi</span>
EOF
for e in dev staging prod; do
  echo "$e: $(kubectl kustomize lab74-patch/apps/labflow/overlays/$e | grep -E '^ +memory:')"
done</code></pre>
<div class="out">dev:             memory: 64Mi
staging:             memory: 32Mi
prod:             memory: 32Mi</div>
<p>Chỉ dev đổi. Bước 2 và 3: chép nguyên khối <code>patches:</code> sang cuối <code>kustomization.yaml</code> của staging, rồi của prod, mỗi lần một PR. Bước 4: sửa <code>memory: 32Mi</code> thành <code>memory: 64Mi</code> trong <code>base/deployment.yaml</code> và xoá cả ba khối <code>patches:</code> trong cùng một PR. Thử xong thì <code>rm -rf lab74-patch</code>.</p>
<p>Bước 4 kiểm được bằng cách dựng <code>kubectl kustomize</code> trước và sau rồi so: không khác một dòng nào. Thói quen tốt khác: CI dựng cả ba overlay và dán phần khác biệt vào PR.</p>

<h3>8. Ai duyệt: ba lớp chốt</h3>
<p><strong>Liên tưởng:</strong> đổi thực đơn của chuỗi quán cần chữ ký của người phụ trách, và người viết đề nghị không tự ký cho mình. Đó là <strong>nguyên tắc bốn mắt</strong>: mỗi thay đổi quan trọng được ít nhất hai người nhìn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1 · Git</span><span class="lz-v">Ai được merge thay đổi vào thư mục prod: bảo vệ nhánh + CODEOWNERS + check bắt buộc.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 · Công cụ triển khai</span><span class="lz-v">Ai được bấm đồng bộ prod, và vào giờ nào: AppProject, vai, sync window.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 · Cụm</span><span class="lz-v">Ai được sửa trực tiếp đối tượng: RBAC (bài 8.1). Dev thường chỉ đọc prod.</span></div>
</div>
<h4>CODEOWNERS: mỗi thư mục có người chịu trách nhiệm</h4>
<p><strong>CODEOWNERS</strong> là tệp khai “đường dẫn này thuộc nhóm nào”. GitHub tự mời nhóm đó duyệt. Khi nhiều dòng cùng khớp, <strong>dòng khớp cuối cùng thắng</strong>. Một người trong số chủ sở hữu duyệt là đủ.</p>
<div class="callout warn"><p><strong>Chủ sở hữu không có quyền ghi thì chốt mất tác dụng mà không ai để ý.</strong> Người hoặc team ghi trong CODEOWNERS phải có quyền <em>write</em> với kho; team còn phải ở trạng thái <em>visible</em> (không phải secret) và được cấp quyền write cho chính team, kể cả khi từng thành viên đã có quyền. Nếu không, dòng đó không gán được người duyệt. Cách kiểm: (1) mở tệp CODEOWNERS trên GitHub và xem có báo lỗi nào không; (2) mở một PR thử đổi thứ vô hại trong overlay prod, ví dụ số bản sao (đừng đổi digest, kẻo check ở mục 6 chặn thay), sau khi đã bật các luật bên dưới; (3) nhờ một người có quyền write nhưng <em>không</em> thuộc nhóm release bấm duyệt: PR vẫn phải bị chặn, chờ code owner. Xong thì đóng PR, đừng merge.</p></div>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/.github/CODEOWNERS</code></strong></p>
<pre><code class="language-text"># The LAST matching line wins.
*                                  @your-org/dev
/apps/labflow/base/                @your-org/release
/apps/labflow/overlays/staging/    @your-org/qa
/apps/labflow/overlays/prod/       @your-org/release
/apps/labflow/promotion/           @your-org/release
/tools/                            @your-org/release
/.github/                          @your-org/release</code></pre>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/06-codeowners.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com: About code owners

1. change dev
  author=cuong approvals=an
  -&gt; can merge
2. change prod, approved by a teammate
  author=cuong approvals=an
  -&gt; BLOCKED, still needs @your-org/release
3. change prod, approved by release
  author=cuong approvals=giang
  -&gt; can merge
4. release engineer approves own change
  author=giang approvals=giang
  -&gt; BLOCKED, still needs @your-org/release
5. "small" change in base
  author=cuong approvals=an
  -&gt; BLOCKED, still needs @your-org/release
6. dev + prod in one PR
  author=cuong approvals=ha
  -&gt; BLOCKED, still needs @your-org/dev</div>
<p>Mô phỏng chỉ hiểu hai dạng mẫu của tệp này, coi mỗi tệp cần một người duyệt thuộc nhóm chủ, và bỏ người tự duyệt (tài liệu GitHub: tác giả không duyệt được PR của chính mình). Nó không tính số lượt duyệt tối thiểu hay quyền vượt rào.</p>
<p>Chỉ có tệp CODEOWNERS thôi thì GitHub <em>mời</em> duyệt chứ chưa <em>bắt</em>. Trên nhánh <code>main</code> cần bật:</p>
<ul>
<li><strong>Require a pull request before merging</strong> và <strong>Require review from Code Owners</strong> (bắt chủ thư mục duyệt).</li>
<li><strong>Require status checks</strong>: chọn job <code>check</code> ở mục 6.</li>
<li><strong>Dismiss stale pull request approvals</strong>: đẩy thêm commit đổi nội dung thì chữ ký cũ bị huỷ.</li>
<li><strong>Do not allow bypassing</strong>: mặc định người có quyền admin không bị luật bảo vệ nhánh ràng buộc.</li>
</ul>
<p>Với kho riêng tư, khả năng bật các luật này tuỳ gói GitHub: kiểm trang tài liệu trước khi hứa với đội. Đội <code>@your-org/…</code> cũng cần một tổ chức (organization) có nhóm; làm một mình thì thay bằng tên tài khoản.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng CI chỉ ghi vào thư mục dev.</strong> Quyền ghi trên GitHub cấp theo <em>kho</em>, không theo thư mục. Ở bài 7.3, CI đẩy thẳng vào <code>main</code> của kho cấu hình. Nếu giữ nguyên, chìa khoá đó cũng ghi được overlay prod. Nếu bật “bắt buộc PR” trên <code>main</code>, lệnh đẩy thẳng của CI lại bị từ chối. Phải chọn một cách ở bảng dưới.</p></div>
<table><thead><tr><th>Cách gỡ</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>CI mở PR cho dev thay vì đẩy thẳng</td><td>Mọi thay đổi đều qua cùng một cửa</td><td>Dev chậm hơn; cần tính xem PR của bot được merge ra sao</td></tr>
<tr><td>Cho bot được vượt luật (bypass)</td><td>Không đổi pipeline</td><td>Bot, hay kẻ lấy được khoá bot, ghi được prod không qua duyệt</td></tr>
<tr><td>Tách kho cấu hình prod riêng</td><td>Ranh giới rõ: khoá của CI không chạm tới prod</td><td>Thăng cấp đi qua hai kho; phải sửa chốt ở mục 6</td></tr>
</tbody></table>
<p>GitHub còn có luật đẩy (push ruleset) chặn thay đổi theo đường dẫn, cho một số loại kho; đọc tài liệu rulesets nếu muốn đi hướng đó.</p>
<h4>Environment của GitHub, khi bạn deploy kiểu push</h4>
<p>Nếu pipeline tự chạy <code>kubectl</code> (workflow <code>deploy-push</code> ở 7.3), chốt duyệt nằm ở <strong>environment</strong>: tối đa 6 người hoặc nhóm duyệt, một người đồng ý là job chạy; có tuỳ chọn cấm tự duyệt; giới hạn nhánh được deploy; secret của environment chỉ job đã được duyệt mới đọc. Hai điều dễ vấp: theo tài liệu, với gói Free, Pro và Team, <em>người duyệt bắt buộc chỉ có ở kho công khai</em>; và admin mặc định được phép vượt rào, trừ khi bạn tắt.</p>

<h3>9. Argo CD: tách quyền và chọn giờ cho prod</h3>
<p>Bài 7.2 dùng một AppProject. Ở đây tách hai: <code>labflow-nonprod</code> cho dev và staging (tự đồng bộ), <code>labflow-prod</code> cho prod (<em>không</em> có <code>automated</code>). <strong>AppProject</strong> giới hạn Application được lấy từ kho nào và đẩy vào namespace nào.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/project-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-gitops.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-prod
  roles:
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
      applications: [labflow-prod]
    - kind: deny
      schedule: "0 12 * * *"
      duration: 1h
      timeZone: Asia/Ho_Chi_Minh
      applications: [labflow-prod]</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/app-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  project: labflow-prod
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-prod
  syncPolicy:
    syncOptions:
      - CreateNamespace=true</code></pre>
<ul>
<li><strong>roles</strong>: nhóm <code>your-org:release</code> (đến từ đăng nhập một lần — SSO) được xem và đồng bộ app trong dự án prod. Quyền chung của Argo CD vẫn cộng thêm vào, nên xem cả <code>policy.default</code>: vai mặc định cho mọi người đã đăng nhập, và quy tắc <code>deny</code> không chặn lại được quyền đó.</li>
<li><strong>syncWindows</strong> (cửa sổ đồng bộ): cho đồng bộ thứ Hai đến thứ Năm, 9 giờ, kéo dài 7 tiếng; cấm giờ nghỉ trưa. Khi cửa sổ <code>deny</code> và <code>allow</code> cùng khớp, <code>deny</code> thắng.</li>
</ul>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/07-cua-so.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Argo CD thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync_windows/

allow  "0 9 * * 1-4" for 7h
deny   "0 12 * * *" for 1h

Tue 2026-12-08 10:30  labflow-prod  allowed
Tue 2026-12-08 12:30  labflow-prod  blocked: inside a deny window
Tue 2026-12-08 17:00  labflow-prod  blocked: outside every allow window
Fri 2026-12-11 10:30  labflow-prod  blocked: outside every allow window
Sat 2026-12-12 23:00  labflow-prod  blocked: outside every allow window

Fri 2026-12-11 10:30  labflow-dev   allowed (no window names it)</div>
<p>Mô phỏng chỉ hiểu kiểu cron trong tệp, cửa sổ không vắt qua nửa đêm, và không xét <code>manualSync</code> hay <code>syncOverrun</code>. Vì sao nghỉ thứ Sáu? Để lỗi không nổ lúc cả đội đã về. Đó là lựa chọn, không phải luật. Nhưng phải có <strong>đường khẩn cấp</strong> ghi sẵn: ai được mở cửa sổ khi prod đang hỏng, và ghi lại ở đâu.</p>
<p>Khi bấm đồng bộ prod, Argo CD lấy commit <em>mới nhất</em> của <code>main</code>, có thể nhiều hơn thứ bạn vừa duyệt (ví dụ một PR sửa base). Xem khác biệt trước:</p>
<pre><code class="language-bash">argocd app diff labflow-prod     <span class="tok-comment"># đọc từng dòng sẽ đổi</span>
argocd app sync labflow-prod     <span class="tok-comment"># chỉ chạy khi đã hiểu phần khác biệt</span></code></pre>
<p>(Hai lệnh này không chạy trong bài: cần Argo CD đang chạy.) Quyền <code>sync</code> không chỉ là “bấm nút”: đọc trang RBAC của Argo CD về việc đồng bộ một revision khác và về quyền <code>override</code>, rồi mới quyết cấp cho ai.</p>

<h3>10. Quay lui và bản vá khẩn</h3>
<p>Quay lui một môi trường là <code>git revert</code> đúng commit thăng cấp của nó, rồi đồng bộ. Các môi trường khác không bị đụng:</p>
<pre><code class="language-bash">node chay/k8s-7-4-moi-truong/09-quay-lui.mjs</code></pre>
<div class="out">start                     dev=83061fd15a1f  staging=5690677f8edc  prod=5690677f8edc
after staging PR          dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc
after prod PR             dev=83061fd15a1f  staging=83061fd15a1f  prod=83061fd15a1f
git revert HEAD           dev=83061fd15a1f  staging=83061fd15a1f  prod=5690677f8edc

history of the prod folder:
- Revert "prod: promote build 42"
- prod: promote build 42
- seed</div>
<p>Lịch sử thư mục prod trả lời được “hôm qua prod chạy gì”. Hai giới hạn: revert không quay ngược CSDL (mở rộng rồi thu hẹp, xem <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>); và staging giờ vẫn giữ bản lỗi, nên chốt ở mục 6 vẫn cho nó lên prod lại. Hãy sửa ở dev để staging nhận bản tốt, đừng để bản hỏng nằm đó chờ ai bấm nhầm.</p>
<p><strong>Bản vá khẩn</strong> (hotfix) vẫn đi dev → staging → prod, chỉ <em>rút ngắn</em> thời gian ngâm theo luật đã viết trước. <strong>Nếu</strong> bạn <code>kubectl edit</code> thẳng trên prod <strong>thì sao?</strong> Git không biết. Lần đồng bộ sau ghi đè bản sửa đó, và lỗi quay lại đúng lúc không ai ngờ.</p>

<h3>11. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Dùng hai bản <code>nginx</code> thật làm “bản cũ” và “bản mới”. Lấy digest bằng Docker, ghi vào một <em>bản chép</em> của kho cấu hình đặt ngay trong thư mục làm việc (để Node tìm được <code>js-yaml</code>):</p>
<pre><code class="language-bash">cp -r chay/k8s-7-4-moi-truong/gitops lab74
docker pull nginx:1.27 &amp;&amp; docker pull nginx:1.28
OLD=$(docker inspect --format '{{index .RepoDigests 0}}' nginx:1.27 | cut -d@ -f2)
NEW=$(docker inspect --format '{{index .RepoDigests 0}}' nginx:1.28 | cut -d@ -f2)
S1=1111111111111111111111111111111111111111   <span class="tok-comment"># SHA giả cho bài tập</span>
S2=2222222222222222222222222222222222222222

node lab74/tools/set-digest.mjs lab74 staging "$OLD" $S1
node lab74/tools/set-digest.mjs lab74 prod    "$OLD" $S1
node lab74/tools/set-digest.mjs lab74 dev     "$NEW" $S2

for e in dev staging prod; do
  kubectl create namespace labflow-$e
  kubectl apply -k lab74/apps/labflow/overlays/$e
  kubectl -n labflow-$e rollout status deployment/labflow-api --timeout=180s
done

kubectl -n labflow-staging port-forward service/labflow-api 8081:80
<span class="tok-comment"># cửa sổ khác:</span>
curl -sI http://127.0.0.1:8081/ | grep -i '^server'</code></pre>
<p>Giữ nguyên staging đang chạy, kiểm dev ở một cổng khác:</p>
<pre><code class="language-bash"><span class="tok-comment"># cửa sổ thứ ba: dev ở cổng 8083</span>
kubectl -n labflow-dev port-forward service/labflow-api 8083:80
<span class="tok-comment"># cửa sổ thứ tư:</span>
curl -sI http://127.0.0.1:8083/ | grep -i '^server'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba lần <code>rollout status</code> đều báo thành công; dòng <code>Server</code> của staging nói nginx nhánh 1.27. Nếu namespace <code>labflow-…</code> đã có từ bài trước, <code>create namespace</code> báo đã tồn tại và bạn bỏ qua được. <strong>Đạt khi:</strong> cổng 8081 (staging) trả 1.27 trong khi cổng 8083 (dev) trả 1.28.</p></div>
<p>Giờ thăng cấp. Tắt <code>port-forward</code> cũ trước, vì nó gắn với một Pod sắp bị thay:</p>
<pre><code class="language-bash">node lab74/tools/promote.mjs lab74 dev staging
kubectl apply -k lab74/apps/labflow/overlays/staging
kubectl -n labflow-staging rollout status deployment/labflow-api --timeout=180s
kubectl -n labflow-staging port-forward service/labflow-api 8081:80
<span class="tok-comment"># cửa sổ khác:</span>
curl -sI http://127.0.0.1:8081/ | grep -i '^server'

kubectl -n labflow-dev describe resourcequota dev-quota
kubectl get pods -A -l app=labflow-api</code></pre>
<p>Kiểm prod, thứ bạn <em>chưa</em> thăng cấp:</p>
<pre><code class="language-bash"><span class="tok-comment"># thêm một cửa sổ: prod ở cổng 8082, vì 8081 đang bị staging giữ</span>
kubectl -n labflow-prod port-forward service/labflow-api 8082:80
<span class="tok-comment"># rồi trong một cửa sổ khác nữa:</span>
curl -sI http://127.0.0.1:8082/ | grep -i '^server'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> staging giờ trả nginx nhánh 1.28; quota của dev liệt kê phần đã dùng so với trần cho <code>pods</code>, <code>requests.cpu</code>, <code>requests.memory</code>; lệnh cuối liệt kê Pod của cả ba namespace <code>labflow-…</code>, tất cả <code>Running</code> và Ready. <strong>Đạt khi:</strong> cổng 8082 (prod) vẫn trả 1.27 trong khi cổng 8081 (staging) đã trả 1.28.</p></div>
<p>Dọn: bấm Ctrl+C ở các cửa sổ đang <code>port-forward</code>, rồi <code>kubectl delete namespace labflow-dev labflow-staging labflow-prod</code> và <code>rm -rf lab74</code>. Lệnh xoá namespace xoá mọi thứ bên trong, nên chỉ chạy trên cụm kind của bạn.</p>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngoài cụm: Git</span><span class="lz-t">PR được duyệt, merge</span><span class="lz-d">Toàn bộ chuyện duyệt xảy ra ở đây. Cụm chưa biết gì.</span></div>
<div class="lz-step"><span class="lz-k">Argo CD</span><span class="lz-t">so Git với cụm</span><span class="lz-d">Dev, staging tự áp; prod chờ người bấm.</span></div>
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">xác thực, RBAC, admission</span><span class="lz-d">Bạn là ai, được ghi không, đối tượng có được nhận không.</span></div>
<div class="lz-step"><span class="lz-k">etcd</span><span class="lz-t">lưu mẫu Pod mới</span><span class="lz-d">Chỉ digest đổi.</span></div>
<div class="lz-step"><span class="lz-k">controller manager</span><span class="lz-t">cuộn ReplicaSet, tạo Pod</span><span class="lz-d">Tạo Pod theo maxSurge/maxUnavailable; API server kiểm ResourceQuota ở bước này, vượt trần thì xem Events của ReplicaSet (<code>kubectl describe rs</code>).</span></div>
<div class="lz-step"><span class="lz-k">scheduler → kubelet</span><span class="lz-t">chọn node, kéo digest</span><span class="lz-d">Kéo đúng nội dung đã thử.</span></div>
</div>
<p><strong>Vượt quota trông ra sao?</strong> ResourceQuota về CPU, bộ nhớ, số Pod không chặn lúc ghi Deployment: <code>kubectl apply</code> vẫn thành công. Pod mới mới là thứ bị từ chối (sự kiện <code>FailedCreate</code>), nên rollout đứng yên. Ví dụ ở dev:</p>
<pre><code class="language-bash">kubectl -n labflow-dev get rs
kubectl -n labflow-dev describe rs   <span class="tok-comment"># đọc phần Events ở cuối</span></code></pre>

<h3>13. Kẻ xấu và người vội nhắm vào đâu</h3>
<ul>
<li><strong>Sửa chính cái chốt.</strong> PR vừa đổi prod vừa nới <code>CODEOWNERS</code>, workflow hay <code>check-promotion.mjs</code>. Phòng: các đường dẫn <code>/.github/</code> và <code>/tools/</code> cũng có chủ sở hữu, như tệp ở mục 8.</li>
<li><strong>Duyệt xong rồi đẩy thêm.</strong> Chữ ký cũ che nội dung mới. Phòng: huỷ duyệt khi có commit mới, hoặc bắt người khác duyệt lần đẩy cuối.</li>
<li><strong>Đi cửa sau.</strong> Người giữ quyền admin cụm <code>kubectl apply</code> thẳng. Phòng: quyền ghi prod chỉ thuộc bộ điều khiển; tài khoản khẩn cấp dùng thì phải ghi lại.</li>
<li><strong>Đi từ dev sang prod trong cùng cụm.</strong> Pod dev bị chiếm gọi thẳng CSDL prod. Namespace không chặn mạng; cần NetworkPolicy (bài 8.2) hoặc cụm riêng.</li>
<li><strong>Chép Secret prod xuống dev cho tiện.</strong> Dev có nhiều người đọc hơn, ít canh hơn. Mỗi môi trường một bộ khoá riêng (bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">4.3</a>).</li>
</ul>

<h3>14. cuongthai.com làm việc này thế nào, và khi nào KHÔNG cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, deploy bằng một script chạy tay. Đối chiếu vài chuyện đã xảy ra thật:</p>
<table><thead><tr><th>Chuyện đã xảy ra</th><th>Ý của bài giúp được</th><th>Không giúp được</th></tr></thead><tbody>
<tr><td>10/10/2026: chạy test ở máy cá nhân bằng khoá R2 thật, rác nằm trên bucket production; một lượt chạy tự động gửi email thật ra ngoài</td><td>Mỗi môi trường một bộ khoá và dịch vụ ngoài riêng; không phải prod thì dùng hộp cát</td><td>Tách namespace không giúp gì nếu khoá thật vẫn nằm trong tệp cấu hình dev</td></tr>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, schema đi sau ảnh</td><td>Một đường thăng cấp duy nhất</td><td>Thứ tự migration vẫn phải tự thiết kế</td></tr>
<tr><td>19–20/08/2026: nhiều phiên cùng bấm phát hành app desktop, một phiên bản bị dựng hai lượt chồng nhau</td><td>Một phiên bản dựng một lần, thăng cấp bằng chép định danh</td><td>Xếp hàng (<code>concurrency</code>) không chặn việc trùng; vẫn cần chốt kiểm</td></tr>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, API 502 khoảng bảy phút</td><td>Một môi trường dưới chạy đúng ảnh đó sẽ thấy nó khởi động lại liên tục</td><td>Chỉ khi cùng một ảnh được chạy thử, không phải bản dựng khác</td></tr>
</tbody></table>
<p><strong>Khi nào chưa cần:</strong> một người, một VPS, chấp nhận gián đoạn ngắn thì không cần ba môi trường chạy suốt ngày. Mức đủ dùng: chạy Compose ở máy mình làm dev, chạy thử đúng ảnh sắp đưa lên với cơ sở dữ liệu giả, tag theo commit, giữ ảnh cũ để quay lui, khoá thật chỉ nằm trên máy chủ. Thêm staging và người duyệt khi có người thứ hai cùng deploy, hoặc khi một lỗi trên prod làm người khác mất tiền hay mất dữ liệu.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest ở kho cấu hình, mỗi môi trường một thư mục; prod chỉ đổi qua PR có người duyệt.</li>
<li>Prod thường ở cụm riêng; quyền theo vai: dev đọc log và trạng thái, không ghi.</li>
<li>Dự án outsourcing: môi trường UAT (khách hàng nghiệm thu) hay nằm giữa staging và prod, và chữ ký của khách là một cổng.</li>
<li>PR thăng cấp ghi đủ: digest, SHA cũ → mới, danh sách commit (<code>git log --oneline cũ..mới</code> trong kho mã), có migration không, quay lui thế nào, ai trực.</li>
<li>Có lịch phát hành, giai đoạn đóng băng (không đổi prod), và đường khẩn cấp viết sẵn.</li>
<li>Nâng cấp cụm cũng được “thăng cấp”: cụm dưới trước, prod sau, vì mỗi bản chỉ được hỗ trợ khoảng một năm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Dev, staging, prod khác nhau thế nào?”</strong> Trả lời mẫu: khác mục đích, cấu hình, dữ liệu và người được đổi; giống ảnh. <em>Đào sâu:</em> “Vì sao ảnh phải giống?” Vì chỉ khi đó kết quả thử mới nói được điều gì về prod. <em>Lỗi hay gặp:</em> “mỗi môi trường build một ảnh”.</p>
<p><strong>1–2 năm — “Làm sao chắc bản trên prod đúng là bản đã test?”</strong> Trả lời mẫu: dựng một lần, ghim digest, thăng cấp bằng chép digest, có chốt kiểm trên PR, so phiên bản sau deploy. <em>Đào sâu:</em> “Vì sao tag theo SHA chưa đủ?” Vì tag vẫn có thể bị đẩy đè. <em>Lỗi hay gặp:</em> “cùng commit thì cùng ảnh” — hai lần dựng có thể ra hai ảnh khác nhau.</p>
<p><strong>1–2 năm — “Tách môi trường bằng namespace đã đủ chưa?”</strong> Trả lời mẫu: đủ để chia tên, quyền, quota; không chia mạng mặc định, node, control plane và đối tượng cấp cụm. <em>Đào sâu:</em> “Khi nào bạn tách cụm?” Khi cần cách ly lỗi, bảo mật, hay diễn tập nâng cấp. <em>Lỗi hay gặp:</em> “namespace khác thì Pod không gọi được nhau”.</p>
<p><strong>3+ năm — “Thiết kế quy trình duyệt cho prod.”</strong> Trả lời mẫu: PR theo thư mục có CODEOWNERS và check bắt buộc, tác giả không tự duyệt, đồng bộ prod là quyền riêng, có cửa sổ giờ và đường khẩn cấp có ghi vết. <em>Đào sâu:</em> “Chỗ nào còn lọt?” Quyền admin, khoá của bot CI, thay đổi ở base. <em>Lỗi hay gặp:</em> chỉ nói “thêm nhiều người duyệt” — nhiều chữ ký mà không ai đọc diff thì không thêm an toàn.</p>

<h3>Mã đầy đủ của các tệp còn lại</h3>
<p>Chép đúng đường dẫn ghi trên mỗi khối. Overlay <code>staging</code> và <code>prod</code> giống overlay <code>dev</code> ở mục 2, khác bốn chỗ: namespace, số bản sao, giá trị trong <code>literals</code>, digest; và không có <code>quota.yaml</code>. Mỗi overlay có tệp <code>SOURCE_SHA</code> chứa 40 ký tự hex.</p>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/base/deployment.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  selector:
    matchLabels: { app: labflow-api }
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: nginx
          ports:
            - containerPort: 80
          envFrom:
            - configMapRef: { name: labflow-env }
          readinessProbe:
            httpGet: { path: /, port: 80 }
          resources:
            requests: { cpu: 10m, memory: 32Mi }</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/base/service.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/base/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/staging/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-staging
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 2
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_ENV=staging
      - LOG_LEVEL=info
images:
  - name: nginx
    digest: sha256:5690677f8edc391f423140dfb41185ec6feb5871629262f408c359409d0cdb88</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/staging/SOURCE_SHA</code></strong></p>
<pre><code class="language-text">c79aa6539c8dd9252f5e2120ad199d6d8d70dd31</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/prod/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-prod
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 3
configMapGenerator:
  - name: labflow-env
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=info
images:
  - name: nginx
    digest: sha256:5690677f8edc391f423140dfb41185ec6feb5871629262f408c359409d0cdb88</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/prod/SOURCE_SHA</code></strong></p>
<pre><code class="language-text">c79aa6539c8dd9252f5e2120ad199d6d8d70dd31</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/gitops/apps/labflow/overlays/dev/SOURCE_SHA</code></strong></p>
<pre><code class="language-text">909c5e93ef315e536946cc77d48724297478d467</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/project-nonprod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-nonprod
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-gitops.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-dev
    - server: https://kubernetes.default.svc
      namespace: labflow-staging</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/app-dev.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-dev
  namespace: argocd
spec:
  project: labflow-nonprod
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/dev
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-dev
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/argocd/app-staging.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-staging
  namespace: argocd
spec:
  project: labflow-nonprod
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-gitops.git
    targetRevision: main
    path: apps/labflow/overlays/staging
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-staging
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/lib.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import yaml from 'js-yaml';

export const ROOT = path.resolve('chay/k8s-7-4-moi-truong');
export const ENVS = ['dev', 'staging', 'prod'];
export const readAll = (p) =&gt; yaml.loadAll(fs.readFileSync(p, 'utf8')).filter(Boolean);
export const render = (repo, env) =&gt; yaml.loadAll(execFileSync('kubectl', ['kustomize', &#96;&#36;{repo}/apps/labflow/overlays/&#36;{env}&#96;], {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
})).filter(Boolean);
export const digestOf = (s) =&gt; 'sha256:' + createHash('sha256').update(s).digest('hex');
export const shaOf = (s) =&gt; createHash('sha1').update(s).digest('hex');
export const short = (image) =&gt; image.split('sha256:')[1].slice(0, 12);

const when = '2026-12-01T09:00:00+07:00';
const gitEnv = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
export const git = (dir, ...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env: gitEnv }).trim();
export const commitAll = (dir, msg) =&gt; { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', msg); };
export const tool = (name, ...args) =&gt; {
  const r = spawnSync('node', [&#96;&#36;{ROOT}/gitops/tools/&#36;{name}&#96;, ...args], { encoding: 'utf8', env: gitEnv });
  return { status: r.status, text: (r.stdout + r.stderr).trimEnd() };
};

// A throw-away copy of the config repo, as a real Git repo.
export function withRepo(name, fn) {
  const dir = &#96;&#36;{ROOT}/.tmp-&#36;{name}&#96;;
  fs.rmSync(dir, { recursive: true, force: true });
  try {
    fs.cpSync(&#96;&#36;{ROOT}/gitops&#96;, dir, { recursive: true });
    git(dir, 'init', '-q', '-b', 'main');
    commitAll(dir, 'seed');
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/01-ba-moi-truong.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — đọc mọi YAML của bài, rồi dựng ba môi trường bằng kubectl kustomize THẬT.
import fs from 'node:fs';
import { ROOT, ENVS, readAll, render, short } from './lib.mjs';

for (const f of fs.readdirSync(ROOT, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml')).sort())
  console.log(&#96;&#36;{f.padEnd(52)} &#36;{readAll(&#96;&#36;{ROOT}/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind ?? (d.jobs ? 'workflow' : 'policy')}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);

const rows = ENVS.map((env) =&gt; {
  const docs = render(&#96;&#36;{ROOT}/gitops&#96;, env);
  const of = (kind) =&gt; docs.find((d) =&gt; d.kind === kind);
  const dep = of('Deployment');
  return {
    namespace: dep.metadata.namespace,
    replicas: String(dep.spec.replicas),
    LOG_LEVEL: of('ConfigMap').data.LOG_LEVEL,
    'image digest': short(dep.spec.template.spec.containers[0].image),
    quota: of('ResourceQuota')?.metadata.name ?? '-',
  };
});
console.log('&#92;n' + 'field'.padEnd(14) + ENVS.map((e) =&gt; e.padEnd(18)).join(''));
for (const key of Object.keys(rows[0]))
  console.log(key.padEnd(14) + rows.map((r) =&gt; r[key].padEnd(18)).join('').trimEnd());</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/02-nhanh.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — vì sao KHÔNG nên "mỗi môi trường một nhánh": git THẬT, merge sạch mà prod vẫn nhận cấu hình của dev.
import fs from 'node:fs';
import { ROOT, git, commitAll } from './lib.mjs';

const dir = &#96;&#36;{ROOT}/.tmp-branch&#96;;
const file = &#96;&#36;{dir}/app.yaml&#96;;
const write = (v) =&gt; fs.writeFileSync(file,
  &#96;replicas: &#36;{v.replicas}&#92;n#&#92;n#&#92;n#&#92;nimage: labflow-api:&#36;{v.image}&#92;n#&#92;n#&#92;n#&#92;nlogLevel: &#36;{v.log}&#92;n&#96;);
const read = () =&gt; fs.readFileSync(file, 'utf8').split('&#92;n').filter((l) =&gt; l &amp;&amp; l !== '#').join(' | ');

fs.rmSync(dir, { recursive: true, force: true });
try {
  fs.mkdirSync(dir);
  git(dir, 'init', '-q', '-b', 'prod');
  write({ replicas: 1, image: 'v1', log: 'info' }); commitAll(dir, 'start');
  git(dir, 'branch', 'dev');
  write({ replicas: 3, image: 'v1', log: 'info' }); commitAll(dir, 'prod: 3 replicas');
  git(dir, 'switch', '-q', 'dev');
  write({ replicas: 1, image: 'v1', log: 'debug' }); commitAll(dir, 'dev: debug logging while hunting a bug');
  write({ replicas: 1, image: 'v2', log: 'debug' }); commitAll(dir, 'dev: release v2');
  console.log('branch dev :', read());
  git(dir, 'switch', '-q', 'prod');
  console.log('branch prod:', read());
  git(dir, 'merge', '-q', '--no-edit', 'dev');
  console.log('&#92;n"promote" with: git merge dev   (no conflict)');
  console.log('branch prod:', read());
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/03-thang-cap.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — thăng cấp dev -&gt; staging trên một kho Git THẬT, rồi thử hai cách gian.
import fs from 'node:fs';
import { withRepo, git, commitAll, render, short, tool } from './lib.mjs';

const image = (repo, env) =&gt; short(render(repo, env).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0].image);
const all = (repo) =&gt; ['dev', 'staging', 'prod'].map((e) =&gt; &#96;&#36;{e}=&#36;{image(repo, e)}&#96;).join('  ');

withRepo('promote', (repo) =&gt; {
  console.log('before :', all(repo));
  console.log(tool('promote.mjs', repo, 'dev', 'staging').text);
  console.log('after  :', all(repo));
  console.log('&#92;ngit diff --stat');
  console.log(git(repo, 'diff', '--stat'));
  commitAll(repo, 'staging: promote build 42');

  console.log('&#92;ntry to skip staging:');
  const skip = tool('promote.mjs', repo, 'dev', 'prod');
  console.log(&#96;  exit &#36;{skip.status}: &#36;{skip.text}&#96;);

  console.log('&#92;ntry to promote a tag:');
  const f = &#96;&#36;{repo}/apps/labflow/overlays/staging/kustomization.yaml&#96;;
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/digest: .*/, 'newTag: latest'));
  const tag = tool('promote.mjs', repo, 'staging', 'prod');
  console.log(&#96;  exit &#36;{tag.status}: &#36;{tag.text}&#96;);
});</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/04-kiem-pr.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — cửa kiểm trên pull request, chạy trên Git THẬT: bản đòi vào môi trường trên đã từng ở môi trường dưới chưa?
import { withRepo, git, commitAll, digestOf, shaOf, tool } from './lib.mjs';
import { setDigest } from './gitops/tools/set-digest.mjs';

withRepo('check', (repo) =&gt; {
  const set = (env, build) =&gt; setDigest(repo, env, digestOf(build), shaOf(build));
  const pr = (title, change) =&gt; {
    git(repo, 'switch', '-q', '-c', 'pr', 'main');
    change();
    commitAll(repo, title);
    const r = tool('check-promotion.mjs', repo, 'main');
    console.log(&#96;PR "&#36;{title}"&#96;);
    console.log(r.text);
    console.log(&#96;  check exit &#36;{r.status}&#92;n&#96;);
    git(repo, 'switch', '-q', 'main');
    git(repo, 'branch', '-q', '-D', 'pr');
  };

  // build 42 reaches staging and is merged first
  set('staging', 'build 42');
  commitAll(repo, 'staging: build 42');

  pr('prod: promote build 42', () =&gt; set('prod', 'build 42'));
  pr('prod: hotfix straight to prod', () =&gt; set('prod', 'build 99 from a laptop'));
  pr('staging+prod: build 43 in one go', () =&gt; { set('staging', 'build 43'); set('prod', 'build 43'); });
});</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/05-base.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — sửa MỘT dòng trong base: môi trường nào đổi? (kubectl kustomize THẬT, dựng trước và sau)
import fs from 'node:fs';
import { ENVS, withRepo, render } from './lib.mjs';

const pick = (repo, env) =&gt; {
  const c = render(repo, env).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0];
  return &#96;memory request &#36;{c.resources.requests.memory}&#96;;
};

withRepo('base', (repo) =&gt; {
  const before = ENVS.map((e) =&gt; pick(repo, e));
  const f = &#96;&#36;{repo}/apps/labflow/base/deployment.yaml&#96;;
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('memory: 32Mi', 'memory: 8Gi'));
  console.log('one edit in base/deployment.yaml: memory: 32Mi -&gt; memory: 8Gi&#92;n');
  ENVS.forEach((e, i) =&gt; console.log(&#96;&#36;{e.padEnd(8)} &#36;{before[i]}  -&gt;  &#36;{pick(repo, e)}&#96;));
});</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/06-codeowners.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — ai phải duyệt pull request nào. Đọc CHÍNH gitops/.github/CODEOWNERS.
import fs from 'node:fs';
import { ROOT } from './lib.mjs';

console.log('MÔ PHỎNG (không phải GitHub thật) — quy tắc theo docs.github.com: About code owners&#92;n');

const rules = fs.readFileSync(&#96;&#36;{ROOT}/gitops/.github/CODEOWNERS&#96;, 'utf8').split('&#92;n')
  .filter((l) =&gt; l.trim() &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; { const [pattern, ...owners] = l.trim().split(/&#92;s+/); return { pattern, owners }; });
// only the two pattern shapes this file uses: "*" and "/some/folder/"
const ownersOf = (file) =&gt; rules.filter((r) =&gt; r.pattern === '*' || ('/' + file).startsWith(r.pattern)).at(-1)?.owners ?? [];

const teams = {
  '@your-org/dev': ['an', 'binh', 'cuong'],
  '@your-org/qa': ['dung'],
  '@your-org/release': ['giang', 'ha'],
};
function check({ title, author, files, approvals }) {
  const missing = new Set();
  for (const f of files) {
    const owners = ownersOf(f);
    const ok = approvals.some((p) =&gt; p !== author &amp;&amp; owners.some((o) =&gt; teams[o].includes(p)));
    if (!ok) missing.add(owners.join(' '));
  }
  console.log(&#96;&#36;{title}&#92;n  author=&#36;{author} approvals=&#36;{approvals.join(',') || '-'}&#96;);
  console.log(&#96;  -&gt; &#36;{missing.size ? 'BLOCKED, still needs ' + [...missing].join(' and ') : 'can merge'}&#96;);
}

const dev = 'apps/labflow/overlays/dev/kustomization.yaml';
const prod = 'apps/labflow/overlays/prod/kustomization.yaml';
const base = 'apps/labflow/base/deployment.yaml';
check({ title: '1. change dev', author: 'cuong', files: [dev], approvals: ['an'] });
check({ title: '2. change prod, approved by a teammate', author: 'cuong', files: [prod], approvals: ['an'] });
check({ title: '3. change prod, approved by release', author: 'cuong', files: [prod], approvals: ['giang'] });
check({ title: '4. release engineer approves own change', author: 'giang', files: [prod], approvals: ['giang'] });
check({ title: '5. "small" change in base', author: 'cuong', files: [base], approvals: ['an'] });
check({ title: '6. dev + prod in one PR', author: 'cuong', files: [dev, prod], approvals: ['ha'] });</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/07-cua-so.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — được bấm đồng bộ prod lúc nào. Đọc CHÍNH argocd/project-prod.yaml.
import { ROOT, readAll } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Argo CD thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync_windows/&#92;n');

const [project] = readAll(&#96;&#36;{ROOT}/argocd/project-prod.yaml&#96;);
const windows = project.spec.syncWindows;

// Only the cron shape used here: "0 H * * D" or "0 H * * D1-D2". Times are Asia/Ho_Chi_Minh (UTC+7).
function active(w, t) {
  const [, hour, , , dow] = w.schedule.split(' ');
  const [lo, hi = lo] = dow === '*' ? [0, 6] : dow.split('-').map(Number);
  const day = t.getUTCDay();
  const h = t.getUTCHours() + t.getUTCMinutes() / 60;
  return day &gt;= lo &amp;&amp; day &lt;= hi &amp;&amp; h &gt;= Number(hour) &amp;&amp; h &lt; Number(hour) + parseInt(w.duration, 10);
}
function decide(app, t) {
  const mine = windows.filter((w) =&gt; w.applications.includes(app));
  if (mine.some((w) =&gt; w.kind === 'deny' &amp;&amp; active(w, t))) return 'blocked: inside a deny window';
  const allow = mine.filter((w) =&gt; w.kind === 'allow');
  if (allow.length &amp;&amp; !allow.some((w) =&gt; active(w, t))) return 'blocked: outside every allow window';
  return 'allowed';
}
for (const w of windows) console.log(&#96;&#36;{w.kind.padEnd(6)} "&#36;{w.schedule}" for &#36;{w.duration}&#96;);
console.log('');
const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
for (const local of ['2026-12-08T10:30', '2026-12-08T12:30', '2026-12-08T17:00', '2026-12-11T10:30', '2026-12-12T23:00']) {
  const t = new Date(local + ':00Z'); // read the wall-clock fields with getUTC*
  console.log(&#96;&#36;{names[t.getUTCDay()]} &#36;{local.replace('T', ' ')}  labflow-prod  &#36;{decide('labflow-prod', t)}&#96;);
}
console.log(&#96;&#92;nFri 2026-12-11 10:30  labflow-dev   &#36;{decide('labflow-dev', new Date('2026-12-11T10:30:00Z'))} (no window names it)&#96;);</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/08-cong.mjs</code></strong></p>
<pre><code class="language-javascript">// 08 — cổng thăng cấp: đủ bằng chứng chưa? Đọc CHÍNH promotion/policy.yaml.
import { ROOT, readAll } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — luật do chính bài này đặt trong promotion/policy.yaml, Kubernetes không có sẵn cổng này&#92;n');

const [policy] = readAll(&#96;&#36;{ROOT}/gitops/apps/labflow/promotion/policy.yaml&#96;);
function gate(target, e) {
  const g = policy.gates[target];
  const why = g.require.filter((k) =&gt; !e[k]).map((k) =&gt; &#96;&#36;{k} is false&#96;);
  if (e.soakMinutes &lt; g.minSoakMinutes) why.push(&#96;soaked &#36;{e.soakMinutes} of &#36;{g.minSoakMinutes} minutes&#96;);
  return why;
}
for (const [target, label, evidence] of [
  ['staging', 'build 42 just deployed to dev', { rolloutOk: true, smokeOk: true, soakMinutes: 3 }],
  ['staging', 'same build, 45 minutes later', { rolloutOk: true, smokeOk: true, soakMinutes: 45 }],
  ['prod', 'two hours in staging, "it looks fine"', { rolloutOk: true, smokeOk: true, soakMinutes: 120 }],
  ['prod', 'next day, QA has signed', { rolloutOk: true, smokeOk: true, qaSignOff: true, soakMinutes: 1500 }],
  ['prod', 'signed, but the smoke test failed', { rolloutOk: true, smokeOk: false, qaSignOff: true, soakMinutes: 1500 }],
]) {
  const why = gate(target, evidence);
  console.log(&#96;-&gt; &#36;{target.padEnd(8)}&#36;{label}&#96;);
  console.log(&#96;   &#36;{why.length ? 'STOP: ' + why.join('; ') : 'GO: open the promotion pull request'}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-7-4-moi-truong/09-quay-lui.mjs</code></strong></p>
<pre><code class="language-javascript">// 09 — quay lui prod bằng git revert trên kho THẬT: chỉ prod lùi, dev và staging giữ nguyên.
import { withRepo, git, commitAll, render, short, tool } from './lib.mjs';

const image = (repo, env) =&gt; short(render(repo, env).find((d) =&gt; d.kind === 'Deployment').spec.template.spec.containers[0].image);
const show = (repo, label) =&gt; console.log(&#96;&#36;{label.padEnd(26)}&#96; + ['dev', 'staging', 'prod'].map((e) =&gt; &#96;&#36;{e}=&#36;{image(repo, e)}&#96;).join('  '));

withRepo('revert', (repo) =&gt; {
  show(repo, 'start');
  tool('promote.mjs', repo, 'dev', 'staging'); commitAll(repo, 'staging: promote build 42');
  show(repo, 'after staging PR');
  tool('promote.mjs', repo, 'staging', 'prod'); commitAll(repo, 'prod: promote build 42');
  show(repo, 'after prod PR');
  git(repo, 'revert', '--no-edit', 'HEAD');
  show(repo, 'git revert HEAD');
  console.log('&#92;nhistory of the prod folder:');
  console.log(git(repo, 'log', '--format=- %s', '--', 'apps/labflow/overlays/prod'));
});</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>06-codeowners.mjs</code>. Chuyển dòng <code>*</code> trong <code>gitops/.github/CODEOWNERS</code> xuống <em>cuối</em> tệp, đoán trước tình huống 2 và 5 đổi ra sao, chạy lại. Trả tệp về như cũ.</li>
<li>Trong <code>promotion/policy.yaml</code> đổi <code>minSoakMinutes</code> của prod thành <code>60</code>, chạy <code>08-cong.mjs</code>, đọc lý do còn lại của dòng “two hours in staging”. Trả về <code>1440</code>.</li>
<li>Trong <code>argocd/project-prod.yaml</code> đổi <code>1-4</code> thành <code>1-5</code>, chạy <code>07-cua-so.mjs</code>. Trả về.</li>
<li>Nếu có cụm: làm mục 11 trọn vẹn.</li>
<li>Viết cho đồ án của bạn năm dòng: môi trường nào, ai được đưa lên từng môi trường, bằng chứng gì, quay lui thế nào, đường khẩn cấp.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 tình huống 2 và 5 thành <code>can merge</code> (chốt đã mất tác dụng) và bạn giải thích được vì sao; bước 2 chỉ còn <code>qaSignOff is false</code>; bước 3 dòng thứ Sáu 10:30 thành <code>allowed</code>; bước 4 prod (cổng 8082) vẫn trả 1.27 khi staging (cổng 8081) đã trả 1.28.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Environment (môi trường)</span><span class="v">Một bản chạy riêng của hệ thống, có cấu hình và dữ liệu riêng.</span></div>
<div class="kv"><span class="k">Promotion (thăng cấp)</span><span class="v">Đưa đúng phiên bản đã thử lên môi trường kế tiếp.</span></div>
<div class="kv"><span class="k">Soak time (thời gian ngâm)</span><span class="v">Thời gian chạy ở môi trường dưới để lỗi chậm kịp lộ.</span></div>
<div class="kv"><span class="k">Gate (cổng kiểm)</span><span class="v">Điều kiện phải đúng trước khi đi tiếp.</span></div>
<div class="kv"><span class="k">CODEOWNERS (chủ sở hữu mã)</span><span class="v">Tệp khai nhóm nào duyệt đường dẫn nào.</span></div>
<div class="kv"><span class="k">Sync window (cửa sổ đồng bộ)</span><span class="v">Khung giờ Argo CD cho phép hoặc cấm đồng bộ.</span></div>
<div class="kv"><span class="k">ResourceQuota (trần tài nguyên)</span><span class="v">Giới hạn tổng tài nguyên một namespace được dùng.</span></div>
<div class="kv"><span class="k">Hotfix (bản vá khẩn)</span><span class="v">Sửa gấp, vẫn đi qua các bậc nhưng nhanh hơn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ảnh giống nhau ở mọi môi trường; cấu hình, dữ liệu và khoá thì tách.</li>
<li>Namespace chia tên, quyền, quota; không phải bức tường mạng hay cụm riêng.</li>
<li>Mỗi môi trường một thư mục trên một nhánh; thăng cấp là chép digest qua PR.</li>
<li>Máy kiểm bản đã qua bậc dưới, còn người duyệt đọc diff và bằng chứng.</li>
<li>Duyệt chỉ có giá trị khi không tự duyệt, không vượt rào được, và chính các chốt cũng được canh.</li>
<li>Sửa base là sửa prod: đổi cấu hình cũng phải đi từng bậc.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Multi-tenancy</span><span class="lc-sub">Namespace cách ly được gì, và khi nào cần mạnh hơn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Resource Quotas</span><span class="lc-sub">Đặt trần tài nguyên cho từng namespace.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About code owners</span><span class="lc-sub">Cú pháp CODEOWNERS, thứ tự khớp, cách bắt buộc duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Deployments and environments</span><span class="lc-sub">Luật bảo vệ environment và giới hạn theo gói.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync_windows/" target="_blank" rel="noopener">
  <span class="lc-ico">🕘</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Sync Windows</span><span class="lc-sub">Cửa sổ allow/deny và cách chúng chồng lên nhau.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Argo CD — RBAC Configuration</span><span class="lc-sub">Ai được sync, override; vai mặc định.</span></span>
</a>
<a class="link-card" href="https://octopus.com/blog/stop-using-branches-deploying-different-gitops-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Octopus — Stop using branches for environments</span><span class="lc-sub">Kostis Kapelonis giải thích vì sao nên dùng thư mục.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: A release path with Helm, GitOps and promotion that survives bad days|||7.5 — 🧪 Lab 7: Đường phát hành bằng Helm, GitOps và thăng cấp chịu được ngày xấu",
      slug: "k8s-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa chart và cấu hình Argo CD của LabFlow cho đạt 10/10, viết script thăng cấp, quay lui bằng Git, phá thử trên cụm kind và đưa Helm + GitOps vào đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · 🧪 Chapter 7 lab + 🛠 Project milestone 7</span>
<h2>A release path deserves trust only after you have tried to break it</h2>
<p class="lead">You receive the release repository of the LabFlow API: a Helm chart (an installable package), a few Argo CD requests and a promotion script. It “works”, yet it fails in all seven release-day situations. You fix it until the gate scores 10/10, rewrite the promotion script, roll back with Git, break things on your own cluster, then do project milestone 7.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environments and people</a> and <a href="/courses/docker/learn?lessonSlug=dk-16-3-ci-ghcr-deploy">Docker 16.3 — CI build, GHCR, deploy and rollback</a>: rolling code back with Git, an approval gate, and building an image once before shipping it. This lab does not teach them again. It makes you combine those ideas with cluster objects and prove it with results.</p></div>
<p>The lab combines all four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">7.1 Helm charts</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2 GitOps with Argo CD</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">7.3 CI/CD into a cluster</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">7.4 Environments and promotion</a>. When something has faded, open that lesson and come back.</p>

<h3>1. The situation — Thursday afternoon, before the project defence</h3>
<p>A hypothetical case: your SWP391 team builds LabFlow (a lab-room booking app). A teammate has “moved to Helm and Argo CD”. Tonight the lecturer will open production (the copy real users use). You review it before anyone releases.</p>
<p>An everyday picture: a restaurant chain. The <strong>chart</strong> is the template folder for opening a branch, with blanks to fill in. <strong>values</strong> are one branch's sheet of settings. <strong>GitOps</strong> (Git as the source of truth) is the rule book at head office that each branch copies, reporting differences. A <strong>digest</strong> (hash of the image content) is the seal number on an ingredient box. <strong>Promotion</strong> is carrying exactly the box tested in the test kitchen to the restaurant that serves customers.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Break it on paper</span><span class="lz-d">Simulate seven incidents on the starter: 7/7 open.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Grade G1–G10</span><span class="lz-d">Fix the chart and the Argo CD files from 0/10 to 10/10.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Write the promotion script</span><span class="lz-d">Four tests T1–T4 that really run on files.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Roll back and break</span><span class="lz-d">Real Git on your machine, then Helm and Argo CD on kind.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Milestone 7</span><span class="lz-d">Do it again for your own project topic.</span></div></div>

<h3>2. Where you are in the cluster</h3>
<p>Every line you edit has a reader. When something fails, ask: whose hands is this job in?</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Your machine or CI: helm template, helm lint</div><div class="lz-nsub">Fills values into templates and checks the schema. The cluster is not touched yet.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Argo CD (runs inside the cluster)</div><div class="lz-nsub">Reads Git, renders the chart, compares with the cluster, then applies. Application and AppProject are the requests you hand to it.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API server (the front door) and etcd (the state store)</div><div class="lz-nsub">Accept and store Deployments, Jobs, ConfigMaps, Secrets. Refuse invalid changes, such as editing a Job's Pod template.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Controller manager (reconcile loops) and scheduler (picks a node)</div><div class="lz-nsub">The Deployment rolls ReplicaSets, the Job creates the migration Pod, the scheduler chooses a node.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (the manager on each node)</div><div class="lz-nsub">Pulls the image by digest, injects environment variables when the container starts, runs the readinessProbe.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy (network rules on the node) and CoreDNS (name directory)</div><div class="lz-nsub">The name labflow-api points to the Service; new connections go only to ready Pods.</div></div></div></div>

<h3>3. The task — numbered requirements</h3>
<p>Keep these names, because the grader reads exactly them: the folder <code>chart/labflow-api</code>; three files <code>values-dev.yaml</code>, <code>values-staging.yaml</code>, <code>values-prod.yaml</code> inside it; <code>argocd/project.yaml</code> and <code>argocd/app-dev.yaml</code>, <code>app-staging.yaml</code>, <code>app-prod.yaml</code>; the namespaces (a “private room” in the cluster) <code>labflow-lab7-dev</code>, <code>labflow-lab7-staging</code>, <code>labflow-lab7-prod</code>; <code>tools/promote.mjs</code>.</p>
<table><thead><tr><th>Id</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody>
<tr><td>G1</td><td>Values for all three environments; <code>helm lint</code> passes for each</td><td>7.1, 7.4</td></tr>
<tr><td>G2</td><td>The image of every environment is pinned with <code>@sha256:…</code></td><td>7.3</td></tr>
<tr><td>G3</td><td>A <code>values.schema.json</code> (rules for values) rejects <code>replicaCount=0</code>, the mistyped key <code>replicas</code>, <code>logLevel=verbose</code></td><td>7.1</td></tr>
<tr><td>G4</td><td>A configuration change must change the Pod template</td><td>7.1</td></tr>
<tr><td>G5</td><td>A <code>readinessProbe</code> (“ready for customers?”) and <code>maxUnavailable: 0</code></td><td>7.3</td></tr>
<tr><td>G6</td><td>No password in values; the chart creates no Secret and only takes the <em>name</em> of an existing one</td><td>7.2, 4.3</td></tr>
<tr><td>G7</td><td>The migration Job (a one-off database structure change) is a hook before install and upgrade, deletes its old copy, uses the same image as the app, and does not read the chart's ConfigMap</td><td>7.1</td></tr>
<tr><td>G8</td><td>The AppProject uses no <code>*</code>; no Application belongs to the <code>default</code> project</td><td>7.2</td></tr>
<tr><td>G9</td><td>dev and staging sync automatically (dev with <code>prune</code> + <code>selfHeal</code>); prod syncs by hand</td><td>7.2, 7.4</td></tr>
<tr><td>G10</td><td>Each Application reads its own values, targets its own namespace, and the project allows it</td><td>7.4</td></tr>
</tbody></table>
<p>These are <strong>the rules of this lab</strong> so that a machine can grade them, not rules of Kubernetes. Some teams, for example, let prod sync automatically because the approval gate is the pull request (PR, a request to merge a change).</p>
<p><strong>Coding part (T1–T4).</strong> Rewrite <code>tools/promote.mjs &lt;chart-dir&gt; &lt;from&gt; &lt;to&gt;</code>: copy only <code>image.digest</code> and <code>sourceSha</code> (the commit that built the image), keeping every other line including comments (T1); refuse to jump from dev to prod (T2); refuse when the source has no valid digest (T3); on a second run print a sentence containing <code>nothing</code>, change nothing, exit 0 (T4).</p>

<h3>4. Starter code — copy it to your machine</h3>
<p>This part needs no cluster. You need Node 22.18 or newer, git, helm and the js-yaml package. On Windows, use Git Bash or WSL. Every result block in this lesson is a real run on the authoring machine (macOS arm64, Node 26.8.1, Helm 3.19.0). Helm 3 stopped receiving bug fixes on 09/09/2026, so a fresh install is likely Helm 4; this lesson was not run on Helm 4, and error wording may differ.</p>
<pre><code class="language-bash">mkdir -p lab-7-5/chay/k8s-7-5-lab lab-7-5/tmp
cd lab-7-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-7-5-lab/starter/argocd chay/k8s-7-5-lab/starter/tools chay/k8s-7-5-lab/starter/chart/labflow-api/templates</code></pre>
<pre><code class="language-text">chay/k8s-7-5-lab/
  hz.mjs  01-cham.mjs  02-pha-thu.mjs  03-thang-cap.mjs
  04-quay-lui.mjs  05-moc7.mjs  06-doc-yaml.mjs
  starter/
    chart/labflow-api/   Chart.yaml  values.yaml  values-dev.yaml  values-prod.yaml
      templates/         deployment.yaml  configmap.yaml  secret.yaml  service.yaml  migrate-job.yaml
    argocd/              project.yaml  app-dev.yaml  app-prod.yaml
    tools/               promote.mjs</code></pre>
<p>The starter chart:</p>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/Chart.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow-api
description: LabFlow API for lab 7.5
type: application
version: 0.1.0
appVersion: "1.36"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/values.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 1
image:
  repository: busybox
  tag: "1.36"
sourceSha: ""
config:
  appEnv: base
  logLevel: info
dbPassword: "change-me"
resources:
  requests:
    cpu: 10m
    memory: 16Mi</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/values-dev.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 1
image:
  tag: latest
config:
  appEnv: dev
  logLevel: debug
dbPassword: "labflow123"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/values-prod.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 3
image:
  tag: latest
config:
  appEnv: prod
  logLevel: info
dbPassword: "Pr0d-demo-only"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/deployment.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "$APP_ENV $LOG_LEVEL $SOURCE_SHA" &gt; /tmp/www/version &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          env:
            - name: SOURCE_SHA
              value: {{ .Values.sourceSha | quote }}
          envFrom:
            - configMapRef: { name: labflow-env }
            - secretRef: { name: labflow-db }
          ports:
            - { name: http, containerPort: 8080 }
          resources:
            {{- toYaml .Values.resources | nindent 12 }}</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/configmap.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
data:
  APP_ENV: {{ .Values.config.appEnv | quote }}
  LOG_LEVEL: {{ .Values.config.logLevel | quote }}</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/secret.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
stringData:
  DB_PASSWORD: {{ .Values.dbPassword | quote }}</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/service.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/migrate-job.yaml</code></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          command: ["sh", "-c", "echo migrate-ok"]</code></pre>
<p>The app is tiny: a busybox file server whose <code>/version</code> path answers “environment, log level, commit”. After each release you can therefore ask which version is answering. The passwords above are made-up text for the exercise.</p>
<p>The starter Argo CD files and promotion script. Replace <code>YOUR-NAME</code> only for the cluster part.</p>
<p><code>chay/k8s-7-5-lab/starter/argocd/project.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-lab7
  namespace: argocd
spec:
  sourceRepos:
    - "*"
  destinations:
    - server: "*"
      namespace: "*"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/argocd/app-dev.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-dev
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-dev.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-dev
  syncPolicy:
    automated: {}
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/starter/argocd/app-prod.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-dev.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/starter/tools/promote.mjs</code></p>
<pre><code class="language-javascript">// node tools/promote.mjs &lt;chart-dir&gt; &lt;from&gt; &lt;to&gt;
// Starter version: "promotion" = overwrite the target values file with the source one.
import fs from 'node:fs';

const [chart, from, to] = process.argv.slice(2);
fs.copyFileSync(&#96;&#36;{chart}/values-&#36;{from}.yaml&#96;, &#96;&#36;{chart}/values-&#36;{to}.yaml&#96;);
console.log(&#96;promoted &#36;{from} -&gt; &#36;{to}&#96;);</code></pre>
<p>The graders. <code>hz.mjs</code> calls the real <code>helm template</code> and <code>helm lint</code>, so it grades what the chart <em>actually produces</em>, not how you wrote the template. Their console messages are in Vietnamese: ĐẠT = pass, HỎNG = fail.</p>
<p><code>chay/k8s-7-5-lab/hz.mjs</code></p>
<pre><code class="language-javascript">// Shared helpers: real &#96;helm template/lint&#96; (no cluster needed), config kept in tmp/.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const ENVS = ['dev', 'staging', 'prod'];
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};

export function helm(...args) {
  const r = spawnSync('helm', args, { encoding: 'utf8', env });
  if (r.error) throw r.error;
  return { ok: r.status === 0, out: r.stdout, err: r.stderr.trim() };
}

export const chartOf = (dir) =&gt; &#96;&#36;{dir}/chart/labflow-api&#96;;

// Rendered objects of one values file, or null when helm refuses to render.
export function render(chart, values, ...extra) {
  const file = &#96;&#36;{chart}/&#36;{values}&#96;;
  if (!fs.existsSync(file)) return null;
  const r = helm('template', 'labflow', chart, '-f', file, ...extra);
  return r.ok ? yaml.loadAll(r.out).filter(Boolean) : null;
}

export const read = (file) =&gt; (fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8')) : null);
export const find = (docs, kind) =&gt; docs?.find((d) =&gt; d.kind === kind);
export const container = (docs, kind = 'Deployment') =&gt; find(docs, kind)?.spec.template.spec.containers[0];

// The Application of one environment and the objects it would render (from ITS valueFiles).
export function appOf(dir, name) {
  const app = read(&#96;&#36;{dir}/argocd/app-&#36;{name}.yaml&#96;);
  const values = app?.spec.source.helm?.valueFiles?.[0];
  return { app, values, docs: values ? render(chartOf(dir), values) : null };
}

export const PINNED = /@sha256:[a-f0-9]{64}$/;</code></pre>
<p><code>chay/k8s-7-5-lab/01-cham.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/01-cham.mjs &lt;dir&gt;   — gate G1..G10 on what helm really renders
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { ENVS, helm, chartOf, render, read, find, container, appOf, PINNED } from './hz.mjs';

const dir = process.argv[2];
const chart = chartOf(dir);
const docs = Object.fromEntries(ENVS.map((e) =&gt; [e, render(chart, &#96;values-&#36;{e}.yaml&#96;)]));
const all = ENVS.every((e) =&gt; docs[e]);
const every = (fn) =&gt; all &amp;&amp; ENVS.every((e) =&gt; fn(docs[e], e));
const apps = Object.fromEntries(ENVS.map((e) =&gt; [e, appOf(dir, e)]));
const project = read(&#96;&#36;{dir}/argocd/project.yaml&#96;);

const rejects = (...set) =&gt; Boolean(docs.dev) &amp;&amp; render(chart, 'values-dev.yaml', ...set) === null;
const podTemplate = (d) =&gt; find(d, 'Deployment')?.spec.template;

// a key that looks like a secret and holds a value (existingSecret only holds a NAME)
const leaks = (obj, key = '') =&gt; (obj &amp;&amp; typeof obj === 'object'
  ? Object.entries(obj).some(([k, v]) =&gt; leaks(v, k))
  : key !== 'existingSecret' &amp;&amp; /password|passwd|token|apikey|secret/i.test(key) &amp;&amp; Boolean(obj));
const valueFiles = fs.readdirSync(chart).filter((f) =&gt; /^values.*&#92;.yaml$/.test(f));

const hookOk = (d) =&gt; {
  const job = find(d, 'Job');
  const a = job?.metadata.annotations ?? {};
  const hooks = (a['helm.sh/hook'] ?? '').split(',').map((s) =&gt; s.trim());
  return hooks.includes('pre-install') &amp;&amp; hooks.includes('pre-upgrade')
    &amp;&amp; (a['helm.sh/hook-delete-policy'] ?? '').includes('before-hook-creation')
    &amp;&amp; container(d, 'Job').image === container(d).image
    &amp;&amp; !(container(d, 'Job').envFrom ?? []).some((s) =&gt; s.configMapRef?.name === find(d, 'ConfigMap')?.metadata.name);
};

const automated = (e) =&gt; apps[e].app?.spec.syncPolicy?.automated;
const checks = [
  ['G1', 'đủ values cho dev, staging, prod; helm lint đạt cả ba',
    every((d, e) =&gt; helm('lint', chart, '-f', &#96;&#36;{chart}/values-&#36;{e}.yaml&#96;).ok)],
  ['G2', 'ảnh của mọi môi trường ghim bằng digest sha256',
    every((d) =&gt; PINNED.test(container(d).image))],
  ['G3', 'lược đồ từ chối replicaCount=0, khoá gõ sai, logLevel lạ',
    rejects('--set', 'replicaCount=0') &amp;&amp; rejects('--set', 'replicas=3') &amp;&amp; rejects('--set', 'config.logLevel=verbose')],
  ['G4', 'đổi cấu hình thì mẫu Pod đổi (Pod được thay)',
    Boolean(docs.dev) &amp;&amp; !isDeepStrictEqual(podTemplate(docs.dev), podTemplate(render(chart, 'values-dev.yaml', '--set', 'config.logLevel=error')))],
  ['G5', 'có readinessProbe và maxUnavailable 0',
    every((d) =&gt; container(d).readinessProbe &amp;&amp; find(d, 'Deployment').spec.strategy?.rollingUpdate?.maxUnavailable === 0)],
  ['G6', 'không mật khẩu trong values, chart không sinh Secret',
    every((d) =&gt; !find(d, 'Secret')) &amp;&amp; valueFiles.every((f) =&gt; !leaks(read(&#96;&#36;{chart}/&#36;{f}&#96;)))],
  ['G7', 'migration là hook trước cài/nâng, cùng ảnh với app',
    every(hookOk)],
  ['G8', 'AppProject hẹp (không dấu *), không app nào dùng default',
    Boolean(project) &amp;&amp; !JSON.stringify([project.spec.sourceRepos, project.spec.destinations]).includes('*')
    &amp;&amp; ENVS.every((e) =&gt; apps[e].app?.spec.project === project.metadata.name)],
  ['G9', 'dev, staging tự đồng bộ (dev có prune + selfHeal); prod đồng bộ tay',
    Boolean(automated('dev')?.prune &amp;&amp; automated('dev')?.selfHeal &amp;&amp; automated('staging'))
    &amp;&amp; Boolean(apps.prod.app) &amp;&amp; !automated('prod')],
  ['G10', 'mỗi Application trỏ đúng values và namespace của mình, project cho phép',
    ENVS.every((e) =&gt; apps[e].values === &#96;values-&#36;{e}.yaml&#96;
      &amp;&amp; apps[e].app.spec.destination.namespace === &#96;labflow-lab7-&#36;{e}&#96;
      &amp;&amp; project?.spec.destinations.some((d) =&gt; d.namespace === &#96;labflow-lab7-&#36;{e}&#96;))],
];

console.log(&#96;chấm &#36;{dir.split('/').pop()} — values dựng được: &#36;{ENVS.filter((e) =&gt; docs[e]).join(', ') || 'không'}&#96;);
for (const [id, text, ok] of checks) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id.padEnd(3)} &#36;{text}&#96;);
const score = checks.filter((c) =&gt; c[2]).length;
console.log(&#96;ĐIỂM CỬA KIỂM: &#36;{score}/10&#96;);
process.exitCode = score === 10 ? 0 : 1;</code></pre>
<p><code>chay/k8s-7-5-lab/02-pha-thu.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/02-pha-thu.mjs &lt;dir&gt;   — SIMULATION of seven release-day incidents
import { isDeepStrictEqual } from 'node:util';
import { chartOf, render, find, container, appOf, PINNED } from './hz.mjs';

const dir = process.argv[2];
const chart = chartOf(dir);
const dev = appOf(dir, 'dev');
const prod = appOf(dir, 'prod');
const devDocs = render(chart, 'values-dev.yaml');
const prodDocs = render(chart, 'values-prod.yaml');
let open = 0;
const report = (n, title, safe, detail) =&gt; {
  if (!safe) open++;
  console.log(&#96;&#36;{safe ? 'ỔN ' : 'HỞ '} &#36;{n}. &#36;{title}&#92;n    &#36;{detail}&#96;);
};

// Rolling update when the new version starts but never serves.
// Without a readinessProbe a started container counts as Ready.
function rollout(dep) {
  const replicas = dep.spec.replicas ?? 1;
  const ru = dep.spec.strategy?.rollingUpdate ?? {};
  const num = (v, up) =&gt; (typeof v === 'string' ? (up ? Math.ceil : Math.floor)((parseInt(v, 10) * replicas) / 100) : v);
  const surge = num(ru.maxSurge ?? '25%', true);
  const unavailable = num(ru.maxUnavailable ?? '25%', false);
  const probe = Boolean(dep.spec.template.spec.containers[0].readinessProbe);
  let old = replicas;
  let fresh = 0;
  for (;;) {
    const create = Math.min(replicas - fresh, replicas + surge - old - fresh);
    fresh += create;
    const available = old + (probe ? 0 : fresh);
    const kill = Math.max(0, Math.min(old, available - (replicas - unavailable)));
    old -= kill;
    if (!create &amp;&amp; !kill) return { replicas, serving: old, probe };
  }
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Deployment, Job; argo-cd: Automated Sync, Helm');

const auto = Boolean(prod.app?.spec.syncPolicy?.automated);
report(1, 'Nửa đêm có commit trộn vào main', !auto,
  auto ? 'labflow-lab7-prod tự đồng bộ: production đổi khi không ai trực' : 'prod chỉ báo OutOfSync, chờ người bấm đồng bộ');

const heal = Boolean(dev.app?.spec.syncPolicy?.automated?.selfHeal);
report(2, 'Có người gõ kubectl scale ở dev', heal,
  heal ? 'selfHeal đưa số bản sao về đúng Git' : 'cụm lệch Git và đứng yên như thế');

const image = prodDocs ? container(prodDocs).image : '(không dựng được)';
report(3, 'Một ảnh khác bị đẩy đè lên cùng tag', PINNED.test(image),
  PINNED.test(image) ? 'prod trỏ digest: nội dung không đổi được' : &#96;prod trỏ &#36;{image}: Pod mới có thể chạy ảnh khác Pod cũ&#96;);

const changed = devDocs ? render(chart, 'values-dev.yaml', '--set', 'config.logLevel=error') : null;
const rolls = Boolean(changed) &amp;&amp; !isDeepStrictEqual(find(devDocs, 'Deployment').spec.template, find(changed, 'Deployment').spec.template);
report(4, 'Chỉ đổi logLevel rồi đồng bộ', rolls,
  rolls ? 'mẫu Pod đổi: Deployment thay Pod, cấu hình mới có hiệu lực' : 'chỉ ConfigMap đổi: Pod đang chạy giữ biến môi trường cũ');

const r = rollout(find(prodDocs, 'Deployment'));
report(5, 'Bản mới khởi động được nhưng không phục vụ (prod)', r.serving === r.replicas,
  &#96;còn &#36;{r.serving}/&#36;{r.replicas} Pod cũ phục vụ (&#36;{r.probe ? 'có' : 'không có'} readinessProbe)&#96;);

const hook = Boolean(find(prodDocs, 'Job')?.metadata.annotations?.['helm.sh/hook']);
report(6, 'Lần phát hành thứ hai, ảnh của Job migration đổi', hook,
  hook ? 'Job hook được xoá bản cũ rồi tạo lại trước khi cập nhật app' : 'Job thường: mẫu Pod của Job không sửa được, lần áp thứ hai bị từ chối');

const appEnv = find(prod.docs, 'ConfigMap')?.data.APP_ENV;
report(7, 'Mở prod xem nó đang chạy cấu hình nào', appEnv === 'prod',
  &#96;app-prod.yaml đọc &#36;{prod.values}: APP_ENV=&#36;{appEnv}, &#36;{find(prod.docs, 'Deployment')?.spec.replicas} bản sao&#96;);

console.log(&#96;SỰ CỐ CÒN HỞ: &#36;{open}/7&#96;);
process.exitCode = open ? 1 : 0;</code></pre>
<p><code>chay/k8s-7-5-lab/03-thang-cap.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/03-thang-cap.mjs &lt;dir&gt;  — runs YOUR tools/promote.mjs on fixed test files in tmp/
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const dir = process.argv[2];
const work = 'tmp/k8s-7-5-promote';
const A = 'sha256:' + 'a'.repeat(64);
const B = 'sha256:' + 'b'.repeat(64);
const values = (env, n, digest, sha) =&gt; &#96;# &#36;{env}
replicaCount: &#36;{n}
image:
  digest: "&#36;{digest}"
sourceSha: "&#36;{sha}"
config:
  appEnv: &#36;{env}
&#96;;
const reset = (devDigest = B) =&gt; {
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  fs.writeFileSync(&#96;&#36;{work}/values-dev.yaml&#96;, values('dev', 1, devDigest, '2'.repeat(40)));
  fs.writeFileSync(&#96;&#36;{work}/values-staging.yaml&#96;, values('staging', 2, A, '1'.repeat(40)));
  fs.writeFileSync(&#96;&#36;{work}/values-prod.yaml&#96;, values('prod', 3, A, '1'.repeat(40)));
};
const get = (env) =&gt; fs.readFileSync(&#96;&#36;{work}/values-&#36;{env}.yaml&#96;, 'utf8');
const run = (from, to) =&gt; spawnSync('node', [&#96;&#36;{dir}/tools/promote.mjs&#96;, work, from, to], { encoding: 'utf8' });

const results = [];
const test = (id, text, fn) =&gt; results.push([id, text, ...fn()]);

test('T1', 'dev -&gt; staging chỉ đổi digest và sourceSha', () =&gt; {
  reset();
  const r = run('dev', 'staging');
  const want = values('staging', 2, B, '2'.repeat(40));
  const diff = get('staging').split('&#92;n').filter((l, i) =&gt; l !== want.split('&#92;n')[i]).length;
  return [r.status === 0 &amp;&amp; diff === 0, &#96;mã &#36;{r.status}, &#36;{diff} dòng khác mong đợi&#96;];
});
test('T2', 'từ chối nhảy cóc dev -&gt; prod', () =&gt; {
  reset();
  const before = get('prod');
  const r = run('dev', 'prod');
  const same = get('prod') === before;
  return [r.status !== 0 &amp;&amp; same, &#96;mã &#36;{r.status}, prod &#36;{same ? 'giữ nguyên' : 'ĐÃ BỊ SỬA'}&#96;];
});
test('T3', 'từ chối khi nguồn không có digest hợp lệ', () =&gt; {
  reset('');
  const before = get('staging');
  const r = run('dev', 'staging');
  const same = get('staging') === before;
  return [r.status !== 0 &amp;&amp; same, &#96;mã &#36;{r.status}, staging &#36;{same ? 'giữ nguyên' : 'ĐÃ BỊ SỬA'}&#96;];
});
test('T4', 'chạy lại lần hai không đổi gì, vẫn mã 0', () =&gt; {
  reset();
  run('dev', 'staging');
  const before = get('staging');
  const r = run('dev', 'staging');
  const same = get('staging') === before;
  return [r.status === 0 &amp;&amp; same &amp;&amp; /nothing/i.test(r.stdout), &#96;mã &#36;{r.status}: &#36;{r.stdout.trim()}&#96;];
});

console.log(&#96;tools/promote.mjs của thư mục &#36;{dir.split('/').pop()}&#96;);
for (const [id, text, ok, seen] of results) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id}  &#36;{text} | thấy: &#36;{seen}&#96;);
const n = results.filter((x) =&gt; x[2]).length;
console.log(&#96;THĂNG CẤP: &#36;{n}/4&#96;);
process.exitCode = n === 4 ? 0 : 1;</code></pre>
<p><code>02-pha-thu.mjs</code> is a <strong>simulation</strong> (ỔN = safe, HỞ = open). It keeps these rules: how <code>maxSurge</code>/<code>maxUnavailable</code> are computed, a container without a readinessProbe counts as Ready once it runs, environment variables are read only when the container starts, a Job's Pod template cannot be edited, and the meaning of <code>automated</code> and <code>selfHeal</code>. It ignores a real API server, timing, the scheduler, the network and Argo CD itself.</p>

<h3>5. Run it step by step</h3>
<p>Step 1: see where the starter breaks. Read each line and answer “why” before fixing anything.</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/02-pha-thu.mjs chay/k8s-7-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Deployment, Job; argo-cd: Automated Sync, Helm
HỞ  1. Nửa đêm có commit trộn vào main
    labflow-lab7-prod tự đồng bộ: production đổi khi không ai trực
HỞ  2. Có người gõ kubectl scale ở dev
    cụm lệch Git và đứng yên như thế
HỞ  3. Một ảnh khác bị đẩy đè lên cùng tag
    prod trỏ busybox:latest: Pod mới có thể chạy ảnh khác Pod cũ
HỞ  4. Chỉ đổi logLevel rồi đồng bộ
    chỉ ConfigMap đổi: Pod đang chạy giữ biến môi trường cũ
HỞ  5. Bản mới khởi động được nhưng không phục vụ (prod)
    còn 0/3 Pod cũ phục vụ (không có readinessProbe)
HỞ  6. Lần phát hành thứ hai, ảnh của Job migration đổi
    Job thường: mẫu Pod của Job không sửa được, lần áp thứ hai bị từ chối
HỞ  7. Mở prod xem nó đang chạy cấu hình nào
    app-prod.yaml đọc values-dev.yaml: APP_ENV=dev, 1 bản sao
SỰ CỐ CÒN HỞ: 7/7</div>
<p>Step 2: grade the gate.</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/01-cham.mjs chay/k8s-7-5-lab/starter</code></pre>
<div class="out">chấm starter — values dựng được: dev, prod
HỎNG G1  đủ values cho dev, staging, prod; helm lint đạt cả ba
HỎNG G2  ảnh của mọi môi trường ghim bằng digest sha256
HỎNG G3  lược đồ từ chối replicaCount=0, khoá gõ sai, logLevel lạ
HỎNG G4  đổi cấu hình thì mẫu Pod đổi (Pod được thay)
HỎNG G5  có readinessProbe và maxUnavailable 0
HỎNG G6  không mật khẩu trong values, chart không sinh Secret
HỎNG G7  migration là hook trước cài/nâng, cùng ảnh với app
HỎNG G8  AppProject hẹp (không dấu *), không app nào dùng default
HỎNG G9  dev, staging tự đồng bộ (dev có prune + selfHeal); prod đồng bộ tay
HỎNG G10 mỗi Application trỏ đúng values và namespace của mình, project cho phép
ĐIỂM CỬA KIỂM: 0/10</div>
<p>Step 3: test the promotion script. It works on sample files in <code>tmp/</code> and does not touch your chart.</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/03-thang-cap.mjs chay/k8s-7-5-lab/starter</code></pre>
<div class="out">tools/promote.mjs của thư mục starter
HỎNG T1  dev -&gt; staging chỉ đổi digest và sourceSha | thấy: mã 0, 3 dòng khác mong đợi
HỎNG T2  từ chối nhảy cóc dev -&gt; prod | thấy: mã 0, prod ĐÃ BỊ SỬA
HỎNG T3  từ chối khi nguồn không có digest hợp lệ | thấy: mã 0, staging ĐÃ BỊ SỬA
HỎNG T4  chạy lại lần hai không đổi gì, vẫn mã 0 | thấy: mã 0: promoted dev -&gt; staging
THĂNG CẤP: 0/4</div>
<p>Step 4: copy to a working folder <code>myfix</code>, fix, and rerun all three until green.</p>
<pre><code class="language-bash">cp -R chay/k8s-7-5-lab/starter chay/k8s-7-5-lab/myfix
node chay/k8s-7-5-lab/01-cham.mjs chay/k8s-7-5-lab/myfix
node chay/k8s-7-5-lab/02-pha-thu.mjs chay/k8s-7-5-lab/myfix
node chay/k8s-7-5-lab/03-thang-cap.mjs chay/k8s-7-5-lab/myfix</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the password line from values is enough.</strong> Git keeps history. Anyone who clones the repository can still read a committed password in an old commit. Do it in this order: <em>change the real password</em> first, then clean the file (and consider cleaning history). Prevent it from the start: values hold only the Secret's name; the value comes from <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">Sealed Secrets or External Secrets</a>. Attackers scan public repositories for exactly this kind of line.</p></div>

<h3>6. Hints in three levels</h3>
<p>Try on your own first. If stuck, read level 1, and go lower only if you are still stuck.</p>
<p><strong>Level 1 — how to think.</strong> For every failing line ask three things: who reads this line (helm, Argo CD, the API server or the kubelet)? What if two people act at once? Would a rerun next week produce the same thing? G8–G10 are fixed only in <code>argocd/</code>; G1–G7 only in the chart.</p>
<p><strong>Why does G7 forbid the Job from reading the chart's ConfigMap?</strong> A <code>pre-install</code> hook runs <em>before</em> Helm creates the chart's ordinary objects, including the ConfigMap <code>labflow-env</code>. A Job Pod that references it gets stuck in <code>CreateContainerConfigError</code> on the first install: the kubelet cannot find the ConfigMap, so it cannot create the container. The order on a first install:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Already there, outside the chart</span><span class="lz-d">The Secret <code>labflow-db</code> that you created beforehand. The Job can use it.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">pre-install hook</span><span class="lz-d">The migration Job runs. The ConfigMap <code>labflow-env</code> does not exist yet.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ordinary objects</span><span class="lz-d">Only after the Job finishes does Helm create the ConfigMap, Service and Deployment.</span></div></div>
<p>On later upgrades the ConfigMap exists but is still the <em>old</em> one, so the failure shows only when you install somewhere new. A real migration Job needs the database password, which means <code>envFrom</code> with a <code>secretRef</code> to <code>labflow-db</code>. The Job in the solution only runs <code>echo</code>, so it declares none.</p>
<p><strong>Level 2 — tools.</strong> G2: add <code>image.digest</code> and a snippet in <code>_helpers.tpl</code> that picks <code>@digest</code> or <code>:tag</code>. G3: <code>additionalProperties: false</code>; remember to allow the <code>global</code> key. G4: an annotation hashing the ConfigMap content. G7: two <code>helm.sh/…</code> annotations. T1: replace exactly those lines; do not parse the YAML and rewrite the file (comments would be lost).</p>
<p><strong>Level 3 — nearly the answer.</strong></p>
<pre><code class="language-yaml"># templates/deployment.yaml, inside spec.template.metadata
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
# templates/migrate-job.yaml, inside metadata
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-delete-policy": before-hook-creation
# argocd/app-prod.yaml: remove the whole automated block, fix project and valueFiles</code></pre>

<h3>7. Break it on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> (context name <code>kind-labflow</code>) and a <code>myfix</code> that scores 10/10. The digests in the solution are samples and no image has them, so you fetch the real digest of <code>busybox:1.36</code>.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
h() { helm --kube-context kind-labflow "$@"; }
kubectl config current-context
docker pull busybox:1.36
D=$(docker inspect --format '{{index .RepoDigests 0}}' busybox:1.36 | cut -d@ -f2); echo "$D"
for e in dev staging prod; do
  k create namespace labflow-lab7-$e
  k -n labflow-lab7-$e create secret generic labflow-db --from-literal=DB_PASSWORD=for-learning-only
done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the context is your kind cluster; <code>echo</code> prints a string starting with <code>sha256:</code>; three namespaces and three Secrets are created. <strong>Done when:</strong> <code>k get secret -A</code> lists <code>labflow-db</code> in all three namespaces. Without the Secret, Pods stay in <code>CreateContainerConfigError</code>.</p></div>
<p><strong>Drill A — install and change configuration with Helm.</strong></p>
<pre><code class="language-bash">C=chay/k8s-7-5-lab/myfix/chart/labflow-api
N=labflow-lab7-dev
up() { h upgrade --install labflow $C -n $N -f $C/values-dev.yaml --wait "$@"; }
up --set-string image.digest="$D" --timeout 120s
k -n $N get deployment,pod,job
k -n $N port-forward svc/labflow-api 18081:80          # keep this terminal running
# terminal 2
curl -s http://localhost:18081/version
# terminal 1: stop port-forward with Ctrl+C, then change the config
up --set-string image.digest="$D" --set config.logLevel=warn --timeout 120s
k -n $N get pod
h history labflow -n $N
# terminal 1: start port-forward again so it reaches the new Pod
k -n $N port-forward svc/labflow-api 18081:80
# terminal 2
curl -s http://localhost:18081/version
# terminal 1: Ctrl+C before moving on to drill B</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>labflow-migrate</code> Job completes first, then the Deployment is READY 1/1; <code>curl</code> returns three words: <code>dev</code>, <code>debug</code>, the commit from values. After the second upgrade the Pod has a new name and the answer changes to <code>warn</code> (port-forward sticks to one Pod, so restart it after the Pod is replaced). The first <code>curl</code> shows <code>debug</code>; the second one (after restarting port-forward) shows <code>warn</code> in the same position. <strong>Done when:</strong> <code>h history labflow</code> shows two revisions.</p></div>
<p><strong>Drill B — release an image that does not exist.</strong></p>
<pre><code class="language-bash"># terminal 2: start port-forward BEFORE breaking and leave it running (no k function there, so type it in full)
#   kubectl --context kind-labflow -n labflow-lab7-dev port-forward svc/labflow-api 18081:80
# terminal 3: run this repeatedly during the drill
#   curl -s http://localhost:18081/version
# terminal 1: the commands below
BAD="sha256:$(printf '0%.0s' $(seq 64))"
up --set-string image.digest="$BAD" --timeout 60s
k -n $N get job,pod
k -n $N get deployment labflow-api -o jsonpath='{.spec.template.spec.containers[0].image}'; echo
# for learning only: skip hooks so the Deployment does change
up --set-string image.digest="$BAD" --no-hooks --timeout 60s
k -n $N get pod
h history labflow -n $N
h rollback labflow 2 -n $N --wait        # 2: the last good revision in your own history</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first upgrade fails once <code>--timeout</code> expires; the Job's Pod is stuck on the image pull (<code>ErrImagePull</code> or <code>ImagePullBackOff</code>), while the <code>jsonpath</code> command still prints the <em>good</em> digest: the hook stopped the release before the app was touched. The second command skips hooks (<code>--no-hooks</code>, for learning only): the Deployment changes, a new Pod appears that cannot pull, and the old Pod stays Running and Ready. <code>history</code> records two <code>failed</code> entries; <code>rollback</code> adds a new revision and erases no history. <strong>Done when:</strong> throughout the drill, calling <code>/version</code> still gets an answer.</p></div>
<p><strong>Drill C — hand it to Argo CD.</strong> Install Argo CD and log in with the CLI as in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>. Remove the Helm release first: an object should have only one owner.</p>
<p>The commands below also need <code>gh</code> (the GitHub CLI) and a GitHub account: install <code>gh</code> (macOS with Homebrew: <code>brew install gh</code>) and run <code>gh auth login</code> once. Keep the Argo CD <code>port-forward</code> terminal from lesson 7.2 (<code>kubectl port-forward svc/argocd-server -n argocd 18080:443</code>) open, otherwise <code>argocd app sync</code> cannot reach the server.</p>
<pre><code class="language-bash">h uninstall labflow -n $N
k -n $N delete job labflow-migrate --ignore-not-found
for e in dev staging prod; do sed -i.bak "s|^  digest: .*|  digest: $D|" $C/values-$e.yaml; done
rm $C/values-*.yaml.bak
cp -R chay/k8s-7-5-lab/myfix ../labflow-lab7 &amp;&amp; cd ../labflow-lab7
GH=your-github-name
sed -i.bak "s|YOUR-NAME|$GH|" argocd/*.yaml &amp;&amp; rm argocd/*.bak
git init -b main &amp;&amp; git add . &amp;&amp; git commit -m "lab 7"
gh repo create labflow-lab7 --public --source=. --push
k apply -f argocd/
k -n argocd get applications
argocd app sync labflow-lab7-prod        # or press Sync in the web UI
k -n labflow-lab7-dev scale deployment labflow-api --replicas=3
k -n labflow-lab7-dev get deployment labflow-api -w     # Ctrl+C
sed -i.bak "s|logLevel: debug|logLevel: warn|" chart/labflow-api/values-dev.yaml &amp;&amp; rm chart/labflow-api/*.bak
git commit -am "dev: log warn" &amp;&amp; git push
k -n labflow-lab7-dev get pod -w          # Ctrl+C
git revert --no-edit HEAD &amp;&amp; git push
h list -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>labflow-lab7-dev</code> and <code>-staging</code> move to Synced and Healthy; <code>-prod</code> stays OutOfSync until you sync it by hand. After <code>scale</code>, the replica count returns to the value in Git. After the <code>logLevel</code> commit the Pod is replaced (Argo CD can take a few minutes to notice a commit; press Refresh if impatient); after <code>git revert</code> it goes back. <code>h list -A</code> shows <em>no</em> release for this app, because Argo CD only uses <code>helm template</code>. <strong>Done when:</strong> you rolled back without any command that edits cluster objects.</p></div>
<p>Drill C relies on two points from the Argo CD documentation, read on 09/12/2026. One: Argo CD cannot tell a first install from an upgrade, so <code>pre-install</code> and <code>pre-upgrade</code> hooks both become the PreSync phase. Your migration Job will run many times, so it must be <strong>harmless to repeat</strong> (idempotent). Two: since version 3.5, Argo CD renders charts with Helm 4, while this grader runs Helm 3.19.0. The lab chart is simple, but you still have to look at the real sync result.</p>
<p>Clean up:</p>
<pre><code class="language-bash">k delete -f argocd/
k delete namespace labflow-lab7-dev labflow-lab7-staging labflow-lab7-prod</code></pre>

<h3>8. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Gate G1–G10</td><td>Output of <code>01-cham.mjs</code>, 0.4 per passing line</td><td>4</td></tr>
<tr><td>Promotion script T1–T4</td><td>Output of <code>03-thang-cap.mjs</code>, 0.5 per line</td><td>2</td></tr>
<tr><td>Seven incidents closed</td><td><code>SỰ CỐ CÒN HỞ: 0/7</code> (open incidents: 0/7)</td><td>1</td></tr>
<tr><td>Three drills on kind</td><td>Notes: commands, what you saw, what differed from your prediction</td><td>2</td></tr>
<tr><td>Explanation</td><td><code>docs/lab-7.md</code>: for each fix, one sentence on what happens without it</td><td>1</td></tr>
</tbody></table>
<p>No cluster yet: the drills count for at most 1 point if you submit a real run of <code>04-quay-lui.mjs</code> and state “not verified on a cluster”. The source of <code>04-quay-lui.mjs</code> is in the solution section; copy only that file, then run <code>node chay/k8s-7-5-lab/04-quay-lui.mjs chay/k8s-7-5-lab/myfix</code>. The dev digest in <code>myfix</code> must differ from the staging one, otherwise there is nothing to promote and the program stops with an error.</p>

<h3>🛠 Project milestone 7 — a chart and a GitOps path for your topic</h3>
<p>Apply it to the topic you registered in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">opening lesson</a> of the “LabFlow on Kubernetes” project.</p>
<table><thead><tr><th>Topic</th><th>What the chart must contain</th><th>Hard question to answer in your notes</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>API, web, notification worker, migration Job</td><td>How do you change the booking tables so old and new versions can both run?</td></tr>
<tr><td>Clinic or court booking</td><td>API, reminder CronJob</td><td>What if a promotion happens at reminder time?</td></tr>
<tr><td>ShopFlow</td><td>Catalogue API, order worker</td><td>What if you roll back the API while the worker stays new?</td></tr>
<tr><td>Mini LMS</td><td>Submission API, grading worker</td><td>During which hours are releases forbidden?</td></tr>
<tr><td>IoT</td><td>Ingest API, alert worker</td><td>Is losing packets during a rollout acceptable?</td></tr>
<tr><td>Your own topic</td><td>At least one web/API component and one background job</td><td>Ask yourself one question and answer it</td></tr>
</tbody></table>
<p><strong>Deliverables:</strong> a chart folder with a schema and values for at least two environments; an <code>argocd/</code> folder; <code>docs/mile-7.md</code> covering who may release to prod, on what evidence, how to roll back, and what <em>cannot</em> be rolled back. Run the generic gate below (change the three paths to yours). Keep Secrets and the database the way you did them in milestones 4 and 5.</p>
<p><code>chay/k8s-7-5-lab/05-moc7.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/05-moc7.mjs &lt;chart-dir&gt; &lt;argocd-dir&gt; &lt;values-file&gt;...  — gate for YOUR topic
import fs from 'node:fs';
import { helm, render, read, find, PINNED } from './hz.mjs';

const [chart, argo, ...files] = process.argv.slice(2);
let bad = 0;
const check = (who, ok, text) =&gt; {
  if (!ok) bad++;
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{who}: &#36;{text}&#96;);
};

check('chart', fs.existsSync(&#96;&#36;{chart}/values.schema.json&#96;), 'có values.schema.json');
for (const f of files) {
  const docs = render(chart, f);
  check(f, Boolean(docs) &amp;&amp; helm('lint', chart, '-f', &#96;&#36;{chart}/&#36;{f}&#96;).ok, 'dựng được và lint đạt');
  if (!docs) continue;
  const pods = docs.map((d) =&gt; (d.spec?.template ?? d.spec?.jobTemplate?.spec.template)?.spec).filter(Boolean);
  check(f, pods.every((p) =&gt; p.containers.every((c) =&gt; PINNED.test(c.image))), 'mọi ảnh ghim digest');
  check(f, !find(docs, 'Secret'), 'chart không sinh Secret');
}
const apps = fs.readdirSync(argo).map((f) =&gt; read(&#96;&#36;{argo}/&#36;{f}&#96;)).filter((d) =&gt; d?.kind === 'Application');
check('argocd', apps.length &gt;= 2, &#96;có ít nhất 2 Application (thấy &#36;{apps.length})&#96;);
for (const a of apps) check(a.metadata.name, a.spec.project !== 'default', 'không dùng project default');
const prod = apps.filter((a) =&gt; /prod/.test(a.metadata.name));
check('argocd', prod.length &gt; 0 &amp;&amp; prod.every((a) =&gt; !a.spec.syncPolicy?.automated), 'app tên có "prod" đồng bộ tay');
console.log(&#96;&#36;{files.length} môi trường, &#36;{bad} chỗ hỏng&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/k8s-7-5-lab/05-moc7.mjs chay/k8s-7-5-lab/starter/chart/labflow-api chay/k8s-7-5-lab/starter/argocd values-dev.yaml values-prod.yaml</code></pre>
<p>A real run against the starter:</p>
<div class="out">HỎNG chart: có values.schema.json
ĐẠT  values-dev.yaml: dựng được và lint đạt
HỎNG values-dev.yaml: mọi ảnh ghim digest
HỎNG values-dev.yaml: chart không sinh Secret
ĐẠT  values-prod.yaml: dựng được và lint đạt
HỎNG values-prod.yaml: mọi ảnh ghim digest
HỎNG values-prod.yaml: chart không sinh Secret
ĐẠT  argocd: có ít nhất 2 Application (thấy 2)
HỎNG labflow-lab7-dev: không dùng project default
HỎNG labflow-lab7-prod: không dùng project default
HỎNG argocd: app tên có "prod" đồng bộ tay
2 môi trường, 8 chỗ hỏng</div>
<p><strong>Done when:</strong> the gate prints <code>0 chỗ hỏng</code> (0 failures) for your topic, and you have rolled back once yourself (on a cluster, or with real git on your machine).</p>

<h3>🚀 Extra challenges</h3>
<ul><li>Add rule G11: the prod digest must have appeared in staging in Git history (see <code>check-promotion.mjs</code> in lesson 7.4).</li><li>Move prod into its own AppProject with a <code>releaser</code> role and a sync window.</li><li>Write a CI workflow that records the digest in <code>values-dev.yaml</code> and opens a promotion PR, following lesson 7.3.</li><li>Rebuild this chart with Kustomize and write five lines: which one you choose for your topic, and why.</li></ul>

<h3>9. How cuongthai.com does this, and when you do not need it</h3>
<p>cuongthai.com runs Docker Compose on one VPS. Images are built on a home machine, the VPS only pulls and swaps them, then runs a smoke test (a quick check of the core routes). Compare with four things that really happened:</p>
<table><thead><tr><th>Real event</th><th>What in this lab helps</th><th>What does not</th></tr></thead><tbody>
<tr><td>03/07/2026: two deploy processes raced, the schema (database structure) lagged behind the new image, the feed returned 500</td><td>One single path through Git; the migration is PreSync and runs before the app</td><td>A migration that breaks compatibility still breaks the old version</td></tr>
<tr><td>18/08/2026: an image built from the wrong Dockerfile, the API returned 502 for about seven minutes</td><td>readinessProbe + <code>maxUnavailable: 0</code> keep the old Pods</td><td>A chart cannot know an image is broken before it runs; CI still has to try it</td></tr>
<tr><td>23/09/2026: the script pushed <code>HEAD</code> as it was at push time, so 26 undeployed commits reached GitHub</td><td><code>sourceSha</code> travels with the digest; promotion copies exactly that pair</td><td>A home-made script that passes the wrong variable is still wrong</td></tr>
<tr><td>19–20/08/2026: several sessions released the desktop app at once; some version numbers were bumped and never released</td><td>Read the real state (Synced, Healthy, <code>/version</code>) before saying “done”</td><td>Two people editing one values file still need a PR and a reviewer</td></tr>
</tbody></table>
<p>With one person, one machine and short interruptions acceptable, Compose is enough. Do not install Argo CD just to “look like a company”. Borrow three habits that need no cluster first: pin images, keep configuration in Git, and practise rolling back. Helm and GitOps are worth it once you really have a cluster, several environments and several people releasing.</p>

<h3>How companies do it</h3>
<p>Charts and values live in Git and change through PRs like code. CI runs <code>helm lint</code>, the schema and rules like G1–G10 on <em>every</em> environment before allowing a merge. dev, staging and prod are separate namespaces or separate clusters. Developers usually have read-only access to production; writing is the job of Argo CD or the pipeline, and nobody runs <code>kubectl apply</code> by hand. There are runbooks (incident guides) for a red sync, CrashLoopBackOff and OOMKilled. Tools expire too: clusters, Helm and Argo CD are upgraded on a schedule (each Kubernetes release is patched for about a year), lower environments first. Cost is tracked per namespace.</p>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — “What does Helm solve?”</strong> Sample: “It packages manifests into a chart; environments differ only in values files; releases can be upgraded and rolled back.” Follow-up: why a values schema? A mistyped key is otherwise silently ignored. Common mistake: saying Helm runs containers.</p>
<p><strong>1–2 years — “You changed a ConfigMap but the app kept the old setting. Why?”</strong> Sample: “Environment variables are read only at container start; the Pod template did not change, so the Deployment did not roll. Add a checksum annotation.” Follow-up: and a ConfigMap mounted as files? The files update after a while (not with <code>subPath</code>), but the app must reread them. Common mistake: “Kubernetes restarts the Pod by itself”.</p>
<p><strong>1–2 years — “With Argo CD, can you use <code>helm rollback</code>?”</strong> Sample: “No. Argo CD uses helm only to render YAML and creates no release. Roll back with <code>git revert</code>.” Follow-up: and the migration? A revert does not reverse data. Common mistake: editing the cluster by hand and being overwritten by selfHeal.</p>
<p><strong>3+ years — “Design a release path for three environments.”</strong> Sample: “Build once, pin the digest, promote through a PR that copies it, sync prod by hand inside a time window, migrate by expanding first and contracting later.” Follow-up: which gate can be bypassed? Admin rights, the CI bot's key, edits to the shared chart. Common mistake: forgetting that editing a chart template edits prod too. Measuring how safe a new version is (canary, SLO) will be studied properly in the course <a href="/courses/van-hanh-he-thong-lon">Operating large systems</a>.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<p>Compared with the starter: delete <code>templates/secret.yaml</code>; add <code>_helpers.tpl</code>, <code>values.schema.json</code>, <code>values-staging.yaml</code>, <code>app-staging.yaml</code>; <code>Chart.yaml</code>, <code>configmap.yaml</code>, <code>service.yaml</code> stay the same.</p>
<p>You have not created a <code>solution</code> folder yet. From <code>lab-7-5</code>, make it from the starter and remove the Secret template:</p>
<pre><code class="language-bash">cp -R chay/k8s-7-5-lab/starter chay/k8s-7-5-lab/solution
rm chay/k8s-7-5-lab/solution/chart/labflow-api/templates/secret.yaml</code></pre>
<p>Then overwrite (or create) each file below at the path shown above its block. The grading commands that follow read this folder.</p>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 1
image:
  repository: busybox
  tag: "1.36"
  digest: ""
sourceSha: ""
config:
  appEnv: base
  logLevel: info
existingSecret: labflow-db
resources:
  requests:
    cpu: 10m
    memory: 16Mi</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values-dev.yaml</code></p>
<pre><code class="language-yaml"># dev: sample digest and SHA, replace with real ones on your cluster
replicaCount: 1
image:
  digest: "sha256:ab0fbae91609bd7fcc90dc9a98a113c537b38f5251e262062ecd5e39c4f2e408"
sourceSha: "5982b5b789dc3d192b979fabaa897a7aa8c33861"
config:
  appEnv: dev
  logLevel: debug</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values-staging.yaml</code></p>
<pre><code class="language-yaml"># staging: sample digest and SHA, replace with real ones on your cluster
replicaCount: 2
image:
  digest: "sha256:94ca5694fabf988d01192d132a29f533d808a2c4a7b65c2d0ca0597ca18857a1"
sourceSha: "fe1d55eff65c1ec53281323a13260510cb4aa6bb"
config:
  appEnv: staging
  logLevel: info</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values-prod.yaml</code></p>
<pre><code class="language-yaml"># prod: sample digest and SHA, replace with real ones on your cluster
replicaCount: 3
image:
  digest: "sha256:94ca5694fabf988d01192d132a29f533d808a2c4a7b65c2d0ca0597ca18857a1"
sourceSha: "fe1d55eff65c1ec53281323a13260510cb4aa6bb"
config:
  appEnv: prod
  logLevel: info</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values.schema.json</code></p>
<pre><code class="language-json">{
  "$schema": "https://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "global": { "type": "object" },
    "replicaCount": { "type": "integer", "minimum": 1 },
    "image": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "repository": { "type": "string", "minLength": 1 },
        "tag": { "type": "string" },
        "digest": { "type": "string", "pattern": "^(sha256:[a-f0-9]{64})?$" }
      }
    },
    "sourceSha": { "type": "string" },
    "config": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "appEnv": { "type": "string" },
        "logLevel": { "enum": ["debug", "info", "warn", "error"] }
      }
    },
    "existingSecret": { "type": "string", "minLength": 1 },
    "resources": { "type": "object" }
  }
}</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/templates/_helpers.tpl</code></p>
<pre><code class="language-text">{{- define "labflow.image" -}}
{{- if .Values.image.digest -}}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest -}}
{{- else -}}
{{- printf "%s:%s" .Values.image.repository .Values.image.tag -}}
{{- end -}}
{{- end -}}</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/templates/deployment.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: {{ .Values.replicaCount }}
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: {{ include "labflow.image" . | quote }}
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "$APP_ENV $LOG_LEVEL $SOURCE_SHA" &gt; /tmp/www/version &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          env:
            - name: SOURCE_SHA
              value: {{ .Values.sourceSha | quote }}
          envFrom:
            - configMapRef: { name: labflow-env }
            - secretRef: { name: {{ .Values.existingSecret }} }
          ports:
            - { name: http, containerPort: 8080 }
          readinessProbe:
            httpGet: { path: /version, port: http }
          resources:
            {{- toYaml .Values.resources | nindent 12 }}</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/templates/migrate-job.yaml</code></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-delete-policy": before-hook-creation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: {{ include "labflow.image" . | quote }}
          command: ["sh", "-c", "echo migrate-ok"]</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/project.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-lab7
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-lab7.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-lab7-dev
    - server: https://kubernetes.default.svc
      namespace: labflow-lab7-staging
    - server: https://kubernetes.default.svc
      namespace: labflow-lab7-prod
  clusterResourceWhitelist:
    - group: ""
      kind: Namespace</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/app-dev.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-dev
  namespace: argocd
spec:
  project: labflow-lab7
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-dev.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-dev
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/app-staging.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-staging
  namespace: argocd
spec:
  project: labflow-lab7
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-staging.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-staging
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/app-prod.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-prod
  namespace: argocd
spec:
  project: labflow-lab7
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-prod
  syncPolicy:
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/solution/tools/promote.mjs</code></p>
<pre><code class="language-javascript">// node tools/promote.mjs &lt;chart-dir&gt; &lt;from&gt; &lt;to&gt;
// Copies image.digest and sourceSha one step up. Builds nothing, touches no other line.
import fs from 'node:fs';
import yaml from 'js-yaml';

const CHAIN = ['dev', 'staging', 'prod'];
const [chart, from, to] = process.argv.slice(2);
const fail = (m) =&gt; { console.error('promote: ' + m); process.exit(1); };

if (!CHAIN.includes(from) || CHAIN.indexOf(to) !== CHAIN.indexOf(from) + 1)
  fail(&#96;&#36;{from} -&gt; &#36;{to} is not one step of &#36;{CHAIN.join(' -&gt; ')}&#96;);

const file = (env) =&gt; &#96;&#36;{chart}/values-&#36;{env}.yaml&#96;;
const read = (env) =&gt; yaml.load(fs.readFileSync(file(env), 'utf8'));
const src = read(from);
const digest = src.image?.digest ?? '';
const sha = String(src.sourceSha ?? '');
if (!/^sha256:[a-f0-9]{64}$/.test(digest)) fail(&#96;&#36;{from} has no sha256 digest&#96;);
if (!/^[a-f0-9]{40}$/.test(sha)) fail(&#96;&#36;{from} has no 40-character sourceSha&#96;);
if (read(to).image?.digest === digest) {
  console.log(&#96;nothing to promote: &#36;{to} already runs this digest&#96;);
  process.exit(0);
}

let text = fs.readFileSync(file(to), 'utf8');
const set = (re, line) =&gt; {
  if (!re.test(text)) fail(&#96;&#36;{file(to)}: line &#36;{re} not found&#96;);
  text = text.replace(re, line);
};
set(/^  digest: .*$/m, &#96;  digest: "&#36;{digest}"&#96;);
set(/^sourceSha: .*$/m, &#96;sourceSha: "&#36;{sha}"&#96;);
fs.writeFileSync(file(to), text);
console.log(&#96;promoted &#36;{from} -&gt; &#36;{to}: &#36;{digest.slice(7, 19)} (commit &#36;{sha.slice(0, 7)})&#96;);</code></pre>
<p>dev runs the new version (v2) while staging and prod still run the previous one: that is what a version on its way up looks like. Also copy the read-back program below, because the grading commands run it too:</p>
<p><code>chay/k8s-7-5-lab/06-doc-yaml.mjs</code></p>
<pre><code class="language-javascript">// Reads every plain YAML of this lab and renders the solution chart with real helm.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { ENVS, chartOf, render, container, find } from './hz.mjs';

const dir = 'chay/k8s-7-5-lab/solution';
for (const f of ['argocd/project.yaml', ...ENVS.map((e) =&gt; &#96;argocd/app-&#36;{e}.yaml&#96;)]) {
  const d = yaml.load(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
  console.log(&#96;&#36;{f}  &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}
for (const e of ENVS) {
  const docs = render(chartOf(dir), &#96;values-&#36;{e}.yaml&#96;);
  console.log(&#96;values-&#36;{e}.yaml  &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
  console.log(&#96;  image=&#36;{container(docs).image.slice(0, 27)}...  replicas=&#36;{find(docs, 'Deployment').spec.replicas}&#96;);
}</code></pre>
<p>The grading results:</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/01-cham.mjs chay/k8s-7-5-lab/solution
node chay/k8s-7-5-lab/02-pha-thu.mjs chay/k8s-7-5-lab/solution
node chay/k8s-7-5-lab/03-thang-cap.mjs chay/k8s-7-5-lab/solution
node chay/k8s-7-5-lab/06-doc-yaml.mjs</code></pre>
<div class="out">chấm solution — values dựng được: dev, staging, prod
ĐẠT  G1  đủ values cho dev, staging, prod; helm lint đạt cả ba
ĐẠT  G2  ảnh của mọi môi trường ghim bằng digest sha256
ĐẠT  G3  lược đồ từ chối replicaCount=0, khoá gõ sai, logLevel lạ
ĐẠT  G4  đổi cấu hình thì mẫu Pod đổi (Pod được thay)
ĐẠT  G5  có readinessProbe và maxUnavailable 0
ĐẠT  G6  không mật khẩu trong values, chart không sinh Secret
ĐẠT  G7  migration là hook trước cài/nâng, cùng ảnh với app
ĐẠT  G8  AppProject hẹp (không dấu *), không app nào dùng default
ĐẠT  G9  dev, staging tự đồng bộ (dev có prune + selfHeal); prod đồng bộ tay
ĐẠT  G10 mỗi Application trỏ đúng values và namespace của mình, project cho phép
ĐIỂM CỬA KIỂM: 10/10</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Deployment, Job; argo-cd: Automated Sync, Helm
ỔN  1. Nửa đêm có commit trộn vào main
    prod chỉ báo OutOfSync, chờ người bấm đồng bộ
ỔN  2. Có người gõ kubectl scale ở dev
    selfHeal đưa số bản sao về đúng Git
ỔN  3. Một ảnh khác bị đẩy đè lên cùng tag
    prod trỏ digest: nội dung không đổi được
ỔN  4. Chỉ đổi logLevel rồi đồng bộ
    mẫu Pod đổi: Deployment thay Pod, cấu hình mới có hiệu lực
ỔN  5. Bản mới khởi động được nhưng không phục vụ (prod)
    còn 3/3 Pod cũ phục vụ (có readinessProbe)
ỔN  6. Lần phát hành thứ hai, ảnh của Job migration đổi
    Job hook được xoá bản cũ rồi tạo lại trước khi cập nhật app
ỔN  7. Mở prod xem nó đang chạy cấu hình nào
    app-prod.yaml đọc values-prod.yaml: APP_ENV=prod, 3 bản sao
SỰ CỐ CÒN HỞ: 0/7</div>
<div class="out">tools/promote.mjs của thư mục solution
ĐẠT  T1  dev -&gt; staging chỉ đổi digest và sourceSha | thấy: mã 0, 0 dòng khác mong đợi
ĐẠT  T2  từ chối nhảy cóc dev -&gt; prod | thấy: mã 1, prod giữ nguyên
ĐẠT  T3  từ chối khi nguồn không có digest hợp lệ | thấy: mã 1, staging giữ nguyên
ĐẠT  T4  chạy lại lần hai không đổi gì, vẫn mã 0 | thấy: mã 0: nothing to promote: staging already runs this digest
THĂNG CẤP: 4/4</div>
<p>Reading every file back shows what the chart produces for each environment:</p>
<div class="out">argocd/project.yaml  AppProject/labflow-lab7
argocd/app-dev.yaml  Application/labflow-lab7-dev
argocd/app-staging.yaml  Application/labflow-lab7-staging
argocd/app-prod.yaml  Application/labflow-lab7-prod
values-dev.yaml  ConfigMap/labflow-env, Service/labflow-api, Deployment/labflow-api, Job/labflow-migrate
  image=busybox@sha256:ab0fbae91609...  replicas=1
values-staging.yaml  ConfigMap/labflow-env, Service/labflow-api, Deployment/labflow-api, Job/labflow-migrate
  image=busybox@sha256:94ca5694fabf...  replicas=2
values-prod.yaml  ConfigMap/labflow-env, Service/labflow-api, Deployment/labflow-api, Job/labflow-migrate
  image=busybox@sha256:94ca5694fabf...  replicas=3</div>
<p><strong>Rolling back with real Git.</strong> The program copies the solution into <code>tmp/</code>, promotes two steps, then runs <code>git revert</code> on the last commit.</p>
<p><code>chay/k8s-7-5-lab/04-quay-lui.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/04-quay-lui.mjs &lt;dir&gt;  — real git + real helm: promote, then roll back with git revert
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { render, container } from './hz.mjs';

const dir = process.argv[2];
const repo = 'tmp/k8s-7-5-git';
const chart = &#96;&#36;{repo}/chart/labflow-api&#96;;
fs.rmSync(repo, { recursive: true, force: true });
fs.cpSync(dir, repo, { recursive: true });

const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } }).trim();
const promote = (from, to) =&gt; console.log(execFileSync('node', [&#96;&#36;{dir}/tools/promote.mjs&#96;, chart, from, to], { encoding: 'utf8' }).trim());
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const show = (label) =&gt; {
  const row = ['dev', 'staging', 'prod'].map((e) =&gt; &#96;&#36;{e}=&#36;{container(render(chart, &#96;values-&#36;{e}.yaml&#96;)).image.split(':')[1].slice(0, 8)}&#96;);
  console.log(&#96;&#36;{label.padEnd(26)} &#36;{row.join('  ')}&#96;);
};

git('init', '-q', '-b', 'main');
commit('baseline');
show('1. ban đầu');
promote('dev', 'staging');
commit('promote dev -&gt; staging');
promote('staging', 'prod');
commit('promote staging -&gt; prod');
show('2. sau hai lần thăng cấp');
git('revert', '--no-edit', 'HEAD');
show('3. git revert HEAD');
console.log('tệp đổi trong commit revert: ' + git('show', '--name-only', '--format=', 'HEAD'));
console.log('số commit trong lịch sử: ' + git('rev-list', '--count', 'HEAD'));</code></pre>
<pre><code class="language-bash">node chay/k8s-7-5-lab/04-quay-lui.mjs chay/k8s-7-5-lab/solution</code></pre>
<div class="out">1. ban đầu                 dev=ab0fbae9  staging=94ca5694  prod=94ca5694
promoted dev -&gt; staging: ab0fbae91609 (commit 5982b5b)
promoted staging -&gt; prod: ab0fbae91609 (commit 5982b5b)
2. sau hai lần thăng cấp   dev=ab0fbae9  staging=ab0fbae9  prod=ab0fbae9
3. git revert HEAD         dev=ab0fbae9  staging=ab0fbae9  prod=94ca5694
tệp đổi trong commit revert: chart/labflow-api/values-prod.yaml
số commit trong lịch sử: 4</div>
<p>Reading the result: only prod goes back to the old version. dev and staging keep the new one, so you still have somewhere to investigate. History is not rewritten: the fourth commit records the rollback. The program stops at the Git repository; making the cluster follow is Argo CD's job in drill C.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Record the digest in dev</span><span class="lz-d">By CI or by you, with sourceSha.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">promote dev → staging</span><span class="lz-d">Two changed lines in one PR.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">promote staging → prod</span><span class="lz-d">Another PR, another reviewer.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sync by hand</span><span class="lz-d">The PreSync Job, then the Deployment rolls.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">If broken, revert</span><span class="lz-d">Sync again; data that changed does not come back by itself.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a 10/10 gate means a safe release.</strong> Change the digest in <code>values-prod.yaml</code> to 64 zeros and rerun: still 10/10 and 0/7, although no such image exists. The gate only reads text; it does not ask the registry and does not know whether that version passed staging. Avoid it: add a promotion check based on Git history, try the image before pushing it, and compare <code>/version</code> after syncing.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Copy the solution (the <code>solution</code> folder you made in the ✅ section, or your passing <code>myfix</code>) to <code>chay/k8s-7-5-lab/thu</code>. In <code>thu/chart/labflow-api/templates/deployment.yaml</code> delete the two lines <code>annotations:</code> and <code>checksum/config:</code>. Predict first, then run <code>01-cham.mjs</code> and <code>02-pha-thu.mjs</code> on <code>thu</code>.</li><li>Restore it, then delete the <code>readinessProbe</code> block (two lines). Run both again.</li><li>Restore it. Add the line <code>automated: {}</code> right under <code>syncPolicy:</code> in <code>thu/argocd/app-prod.yaml</code>.</li><li>In <code>thu/tools/promote.mjs</code> delete the <code>if</code> that checks <code>CHAIN</code> (with its <code>fail</code> line), then run <code>03-thang-cap.mjs</code>.</li></ol><p><strong>Done when:</strong> step 1 prints <code>ĐIỂM CỬA KIỂM: 9/10</code> (gate score; G4 fails) and incident 4 is open; step 2 fails G5 and incident 5 reports <code>còn 0/3 Pod cũ phục vụ</code> (0 of 3 old Pods serving); step 3 fails G9 and incident 1 is open; step 4 prints <code>THĂNG CẤP: 3/4</code> (promotion) with T2 failing.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Chart</span><span class="v">Manifest templates with default values.</span></div><div class="kv"><span class="k">Values schema</span><span class="v">Rules that let Helm reject wrong values.</span></div><div class="kv"><span class="k">Hook</span><span class="v">An object run before or after install and upgrade.</span></div><div class="kv"><span class="k">AppProject</span><span class="v">Argo CD's fence: which repository, which destination.</span></div><div class="kv"><span class="k">selfHeal / prune</span><span class="v">Undo manual changes / delete what was removed from Git.</span></div><div class="kv"><span class="k">Digest</span><span class="v">An image identifier that cannot be moved.</span></div><div class="kv"><span class="k">Promotion</span><span class="v">Moving the tested version to the next environment.</span></div><div class="kv"><span class="k">Idempotent</span><span class="v">What a migration must be when it runs many times.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>Grade a chart by what it renders for each environment, not by reading templates.</li><li>Pin images by digest, keep passwords out of Git, let the schema block bad values.</li><li>The migration is a hook and must be safe to repeat.</li><li>Promotion copies only the digest and commit, one step at a time.</li><li>With Argo CD, roll back through Git; changed data does not come back by itself.</li><li>A green gate is not proof yet; a failure drill is.</li></ul>
<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Documentation</span><span class="lc-sub">Template functions, values schemas, hooks, upgrade and rollback.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/helm/" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Helm</span><span class="lc-sub">How Argo CD renders a chart, which phase each Helm hook becomes, where the release name comes from.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automated Sync Policy</span><span class="lc-sub">automated, prune, selfHeal and when it does not retry.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Deployments — kubernetes.io</span><span class="lc-sub">maxSurge, maxUnavailable and how a rollout gets stuck.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real failure write-ups; read some to add incidents for your own topic.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · 🧪 Lab chương 7 + 🛠 Mốc dự án 7</span>
<h2>Một đường phát hành chỉ đáng tin khi bạn đã thử làm nó hỏng</h2>
<p class="lead">Bạn nhận kho phát hành của LabFlow API: một Helm chart (gói cài), vài phiếu Argo CD và một script thăng cấp. Nó “chạy được”, nhưng hỏng ở cả bảy tình huống của ngày phát hành. Bạn sửa cho cửa kiểm đạt 10/10, viết lại script thăng cấp, quay lui bằng Git, phá thử trên cụm của mình, rồi làm Mốc dự án 7.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment và con người</a> và <a href="/courses/docker/learn?lessonSlug=dk-16-3-ci-ghcr-deploy">Docker 16.3 — CI build, GHCR, deploy và quay lui</a>: quay lui mã bằng Git, chốt người duyệt, và dựng ảnh một lần rồi đưa đi. Lab này không giảng lại. Nó bắt bạn ghép các ý đó với đối tượng trên cụm và chứng minh bằng kết quả chạy.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">7.1 Helm chart</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2 GitOps với Argo CD</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">7.3 CI/CD vào cụm</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">7.4 Môi trường và thăng cấp</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>

<h3>1. Bối cảnh — chiều thứ Năm, trước buổi bảo vệ đồ án</h3>
<p>Tình huống giả định: nhóm SWP391 làm LabFlow (app đặt phòng lab). Một bạn trong nhóm đã “chuyển sang Helm và Argo CD”. Tối nay giảng viên sẽ mở bản production (bản người dùng thật dùng). Bạn là người rà lại trước khi bấm phát hành.</p>
<p>Liên tưởng đời thường: chuỗi quán ăn. <strong>Chart</strong> là bộ hồ sơ mở chi nhánh mẫu, có chỗ trống để điền. <strong>values</strong> (giá trị điền vào) là tờ thông số của từng chi nhánh. <strong>GitOps</strong> (lấy Git làm gốc) là sổ quy định ở trụ sở, chi nhánh tự chép theo và báo lệch. <strong>Digest</strong> (mã băm nội dung ảnh) là số niêm phong trên hộp nguyên liệu. <strong>Thăng cấp</strong> (promotion) là mang đúng hộp đã thử ở bếp thử sang quán bán thật.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Phá thử trên giấy</span><span class="lz-d">Mô phỏng bảy sự cố với bộ khởi đầu: hở 7/7.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Chấm G1–G10</span><span class="lz-d">Sửa chart và phiếu Argo CD từ 0/10 lên 10/10.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Viết script thăng cấp</span><span class="lz-d">Bốn phép thử T1–T4 chạy thật trên tệp.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Quay lui và phá thử</span><span class="lz-d">Git thật trên máy, rồi Helm và Argo CD trên kind.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Mốc dự án 7</span><span class="lz-d">Làm lại cho đề tài của bạn.</span></div></div>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Mỗi dòng bạn sửa có một bên đọc nó. Khi hỏng, hãy hỏi: việc này đang nằm trong tay ai?</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy bạn hoặc CI: helm template, helm lint</div><div class="lz-nsub">Điền values vào khuôn, kiểm lược đồ. Chưa đụng tới cụm.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Argo CD (chạy trong cụm)</div><div class="lz-nsub">Đọc Git, tự dựng chart, so với cụm, rồi áp. Application và AppProject là phiếu bạn nộp cho nó.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API server (cửa nhận lệnh) và etcd (kho trạng thái)</div><div class="lz-nsub">Nhận và lưu Deployment, Job, ConfigMap, Secret. Từ chối thay đổi không hợp lệ, ví dụ sửa mẫu Pod của một Job.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Controller manager (các vòng điều hoà) và scheduler (bộ xếp chỗ)</div><div class="lz-nsub">Deployment cuộn ReplicaSet, Job tạo Pod migration, scheduler chọn node.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (người quản lý trên mỗi node)</div><div class="lz-nsub">Kéo ảnh theo digest, đưa biến môi trường vào lúc container khởi động, chạy readinessProbe.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy (luật mạng trên node) và CoreDNS (danh bạ tên)</div><div class="lz-nsub">Tên labflow-api trỏ tới Service; kết nối mới chỉ tới Pod đã sẵn sàng.</div></div></div></div>

<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Giữ nguyên các tên sau, vì máy chấm đọc đúng tên: thư mục <code>chart/labflow-api</code>; ba tệp <code>values-dev.yaml</code>, <code>values-staging.yaml</code>, <code>values-prod.yaml</code> trong đó; <code>argocd/project.yaml</code> và <code>argocd/app-dev.yaml</code>, <code>app-staging.yaml</code>, <code>app-prod.yaml</code>; namespace (không gian tên, “phòng riêng” trong cụm) <code>labflow-lab7-dev</code>, <code>labflow-lab7-staging</code>, <code>labflow-lab7-prod</code>; <code>tools/promote.mjs</code>.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody>
<tr><td>G1</td><td>Đủ values cho ba môi trường; <code>helm lint</code> đạt cả ba</td><td>7.1, 7.4</td></tr>
<tr><td>G2</td><td>Ảnh của mọi môi trường ghim bằng <code>@sha256:…</code></td><td>7.3</td></tr>
<tr><td>G3</td><td>Có <code>values.schema.json</code> (lược đồ, tức luật cho values): từ chối <code>replicaCount=0</code>, khoá gõ sai <code>replicas</code>, <code>logLevel=verbose</code></td><td>7.1</td></tr>
<tr><td>G4</td><td>Đổi cấu hình thì mẫu Pod phải đổi</td><td>7.1</td></tr>
<tr><td>G5</td><td>Có <code>readinessProbe</code> (hỏi “sẵn sàng nhận khách chưa”) và <code>maxUnavailable: 0</code></td><td>7.3</td></tr>
<tr><td>G6</td><td>Không mật khẩu trong values; chart không tự sinh Secret, chỉ nhận <em>tên</em> Secret có sẵn</td><td>7.2, 4.3</td></tr>
<tr><td>G7</td><td>Job migration (việc đổi cấu trúc CSDL, chạy một lần) là hook trước cài và trước nâng, có xoá bản cũ, cùng ảnh với app, không đọc ConfigMap của chart</td><td>7.1</td></tr>
<tr><td>G8</td><td>AppProject không dùng dấu <code>*</code>; không Application nào thuộc project <code>default</code></td><td>7.2</td></tr>
<tr><td>G9</td><td>dev và staging tự đồng bộ (dev có <code>prune</code> + <code>selfHeal</code>); prod đồng bộ tay</td><td>7.2, 7.4</td></tr>
<tr><td>G10</td><td>Mỗi Application đọc đúng values, đưa vào đúng namespace, và project cho phép</td><td>7.4</td></tr>
</tbody></table>
<p>Đây là <strong>luật của đề lab</strong> để máy chấm được, không phải luật của Kubernetes. Ví dụ, có đội vẫn cho prod tự đồng bộ vì cổng duyệt nằm ở pull request (PR, yêu cầu gộp thay đổi).</p>
<p><strong>Phần viết mã (T1–T4).</strong> Viết lại <code>tools/promote.mjs &lt;thư-mục-chart&gt; &lt;từ&gt; &lt;tới&gt;</code>: chỉ chép <code>image.digest</code> và <code>sourceSha</code> (mã commit đã dựng ra ảnh), mọi dòng khác giữ nguyên kể cả chú thích (T1); từ chối nhảy cóc dev → prod (T2); từ chối khi nguồn không có digest hợp lệ (T3); chạy lại lần hai thì in một câu có chữ <code>nothing</code>, không sửa gì, mã thoát 0 (T4).</p>

<h3>4. Mã khởi đầu — chép về máy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên, git, helm và gói js-yaml. Trên Windows, gõ các lệnh trong Git Bash hoặc WSL. Mọi khối kết quả trong bài là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, Helm 3.19.0). Helm 3 đã ngừng sửa lỗi từ 09/09/2026, nên máy mới của bạn nhiều khả năng là Helm 4; bài chưa chạy trên Helm 4, câu chữ lỗi có thể khác.</p>
<pre><code class="language-bash">mkdir -p lab-7-5/chay/k8s-7-5-lab lab-7-5/tmp
cd lab-7-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-7-5-lab/starter/argocd chay/k8s-7-5-lab/starter/tools chay/k8s-7-5-lab/starter/chart/labflow-api/templates</code></pre>
<pre><code class="language-text">chay/k8s-7-5-lab/
  hz.mjs  01-cham.mjs  02-pha-thu.mjs  03-thang-cap.mjs
  04-quay-lui.mjs  05-moc7.mjs  06-doc-yaml.mjs
  starter/
    chart/labflow-api/   Chart.yaml  values.yaml  values-dev.yaml  values-prod.yaml
      templates/         deployment.yaml  configmap.yaml  secret.yaml  service.yaml  migrate-job.yaml
    argocd/              project.yaml  app-dev.yaml  app-prod.yaml
    tools/               promote.mjs</code></pre>
<p>Chart khởi đầu:</p>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/Chart.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow-api
description: LabFlow API for lab 7.5
type: application
version: 0.1.0
appVersion: "1.36"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/values.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 1
image:
  repository: busybox
  tag: "1.36"
sourceSha: ""
config:
  appEnv: base
  logLevel: info
dbPassword: "change-me"
resources:
  requests:
    cpu: 10m
    memory: 16Mi</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/values-dev.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 1
image:
  tag: latest
config:
  appEnv: dev
  logLevel: debug
dbPassword: "labflow123"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/values-prod.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 3
image:
  tag: latest
config:
  appEnv: prod
  logLevel: info
dbPassword: "Pr0d-demo-only"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/deployment.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "$APP_ENV $LOG_LEVEL $SOURCE_SHA" &gt; /tmp/www/version &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          env:
            - name: SOURCE_SHA
              value: {{ .Values.sourceSha | quote }}
          envFrom:
            - configMapRef: { name: labflow-env }
            - secretRef: { name: labflow-db }
          ports:
            - { name: http, containerPort: 8080 }
          resources:
            {{- toYaml .Values.resources | nindent 12 }}</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/configmap.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
data:
  APP_ENV: {{ .Values.config.appEnv | quote }}
  LOG_LEVEL: {{ .Values.config.logLevel | quote }}</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/secret.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
stringData:
  DB_PASSWORD: {{ .Values.dbPassword | quote }}</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/service.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }</code></pre>
<p><code>chay/k8s-7-5-lab/starter/chart/labflow-api/templates/migrate-job.yaml</code></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          command: ["sh", "-c", "echo migrate-ok"]</code></pre>
<p>App rất nhỏ: một máy chủ tệp bằng busybox, đường <code>/version</code> trả “môi trường, mức log, mã commit”. Nhờ vậy sau mỗi lần phát hành bạn hỏi được: bản nào đang trả lời? Các mật khẩu ở trên là chữ bịa để làm đề.</p>
<p>Phiếu Argo CD và script thăng cấp khởi đầu. Thay <code>YOUR-NAME</code> chỉ khi làm phần trên cụm.</p>
<p><code>chay/k8s-7-5-lab/starter/argocd/project.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-lab7
  namespace: argocd
spec:
  sourceRepos:
    - "*"
  destinations:
    - server: "*"
      namespace: "*"</code></pre>
<p><code>chay/k8s-7-5-lab/starter/argocd/app-dev.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-dev
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-dev.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-dev
  syncPolicy:
    automated: {}
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/starter/argocd/app-prod.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-dev.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/starter/tools/promote.mjs</code></p>
<pre><code class="language-javascript">// node tools/promote.mjs &lt;thư-mục-chart&gt; &lt;từ&gt; &lt;tới&gt;
// Bản khởi đầu: "thăng cấp" = chép đè tệp values nguồn lên tệp đích.
import fs from 'node:fs';

const [chart, from, to] = process.argv.slice(2);
fs.copyFileSync(&#96;&#36;{chart}/values-&#36;{from}.yaml&#96;, &#96;&#36;{chart}/values-&#36;{to}.yaml&#96;);
console.log(&#96;promoted &#36;{from} -&gt; &#36;{to}&#96;);</code></pre>
<p>Máy chấm. <code>hz.mjs</code> gọi <code>helm template</code> và <code>helm lint</code> thật, nên nó chấm thứ chart <em>thật sự sinh ra</em>, không chấm cách bạn viết khuôn.</p>
<p><code>chay/k8s-7-5-lab/hz.mjs</code></p>
<pre><code class="language-javascript">// Hàm dùng chung: gọi &#96;helm template/lint&#96; thật (không cần cụm), cấu hình nằm trong tmp/.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const ENVS = ['dev', 'staging', 'prod'];
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};

export function helm(...args) {
  const r = spawnSync('helm', args, { encoding: 'utf8', env });
  if (r.error) throw r.error;
  return { ok: r.status === 0, out: r.stdout, err: r.stderr.trim() };
}

export const chartOf = (dir) =&gt; &#96;&#36;{dir}/chart/labflow-api&#96;;

// Các đối tượng dựng từ một tệp values, hoặc null khi helm từ chối dựng.
export function render(chart, values, ...extra) {
  const file = &#96;&#36;{chart}/&#36;{values}&#96;;
  if (!fs.existsSync(file)) return null;
  const r = helm('template', 'labflow', chart, '-f', file, ...extra);
  return r.ok ? yaml.loadAll(r.out).filter(Boolean) : null;
}

export const read = (file) =&gt; (fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8')) : null);
export const find = (docs, kind) =&gt; docs?.find((d) =&gt; d.kind === kind);
export const container = (docs, kind = 'Deployment') =&gt; find(docs, kind)?.spec.template.spec.containers[0];

// Application của một môi trường và thứ nó sẽ dựng (theo valueFiles CỦA NÓ).
export function appOf(dir, name) {
  const app = read(&#96;&#36;{dir}/argocd/app-&#36;{name}.yaml&#96;);
  const values = app?.spec.source.helm?.valueFiles?.[0];
  return { app, values, docs: values ? render(chartOf(dir), values) : null };
}

export const PINNED = /@sha256:[a-f0-9]{64}$/;</code></pre>
<p><code>chay/k8s-7-5-lab/01-cham.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/01-cham.mjs &lt;dir&gt;   — chấm G1..G10 trên thứ helm thật sự dựng ra
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { ENVS, helm, chartOf, render, read, find, container, appOf, PINNED } from './hz.mjs';

const dir = process.argv[2];
const chart = chartOf(dir);
const docs = Object.fromEntries(ENVS.map((e) =&gt; [e, render(chart, &#96;values-&#36;{e}.yaml&#96;)]));
const all = ENVS.every((e) =&gt; docs[e]);
const every = (fn) =&gt; all &amp;&amp; ENVS.every((e) =&gt; fn(docs[e], e));
const apps = Object.fromEntries(ENVS.map((e) =&gt; [e, appOf(dir, e)]));
const project = read(&#96;&#36;{dir}/argocd/project.yaml&#96;);

const rejects = (...set) =&gt; Boolean(docs.dev) &amp;&amp; render(chart, 'values-dev.yaml', ...set) === null;
const podTemplate = (d) =&gt; find(d, 'Deployment')?.spec.template;

// khoá trông như bí mật mà có giá trị (existingSecret chỉ giữ TÊN)
const leaks = (obj, key = '') =&gt; (obj &amp;&amp; typeof obj === 'object'
  ? Object.entries(obj).some(([k, v]) =&gt; leaks(v, k))
  : key !== 'existingSecret' &amp;&amp; /password|passwd|token|apikey|secret/i.test(key) &amp;&amp; Boolean(obj));
const valueFiles = fs.readdirSync(chart).filter((f) =&gt; /^values.*&#92;.yaml$/.test(f));

const hookOk = (d) =&gt; {
  const job = find(d, 'Job');
  const a = job?.metadata.annotations ?? {};
  const hooks = (a['helm.sh/hook'] ?? '').split(',').map((s) =&gt; s.trim());
  return hooks.includes('pre-install') &amp;&amp; hooks.includes('pre-upgrade')
    &amp;&amp; (a['helm.sh/hook-delete-policy'] ?? '').includes('before-hook-creation')
    &amp;&amp; container(d, 'Job').image === container(d).image
    &amp;&amp; !(container(d, 'Job').envFrom ?? []).some((s) =&gt; s.configMapRef?.name === find(d, 'ConfigMap')?.metadata.name);
};

const automated = (e) =&gt; apps[e].app?.spec.syncPolicy?.automated;
const checks = [
  ['G1', 'đủ values cho dev, staging, prod; helm lint đạt cả ba',
    every((d, e) =&gt; helm('lint', chart, '-f', &#96;&#36;{chart}/values-&#36;{e}.yaml&#96;).ok)],
  ['G2', 'ảnh của mọi môi trường ghim bằng digest sha256',
    every((d) =&gt; PINNED.test(container(d).image))],
  ['G3', 'lược đồ từ chối replicaCount=0, khoá gõ sai, logLevel lạ',
    rejects('--set', 'replicaCount=0') &amp;&amp; rejects('--set', 'replicas=3') &amp;&amp; rejects('--set', 'config.logLevel=verbose')],
  ['G4', 'đổi cấu hình thì mẫu Pod đổi (Pod được thay)',
    Boolean(docs.dev) &amp;&amp; !isDeepStrictEqual(podTemplate(docs.dev), podTemplate(render(chart, 'values-dev.yaml', '--set', 'config.logLevel=error')))],
  ['G5', 'có readinessProbe và maxUnavailable 0',
    every((d) =&gt; container(d).readinessProbe &amp;&amp; find(d, 'Deployment').spec.strategy?.rollingUpdate?.maxUnavailable === 0)],
  ['G6', 'không mật khẩu trong values, chart không sinh Secret',
    every((d) =&gt; !find(d, 'Secret')) &amp;&amp; valueFiles.every((f) =&gt; !leaks(read(&#96;&#36;{chart}/&#36;{f}&#96;)))],
  ['G7', 'migration là hook trước cài/nâng, cùng ảnh với app',
    every(hookOk)],
  ['G8', 'AppProject hẹp (không dấu *), không app nào dùng default',
    Boolean(project) &amp;&amp; !JSON.stringify([project.spec.sourceRepos, project.spec.destinations]).includes('*')
    &amp;&amp; ENVS.every((e) =&gt; apps[e].app?.spec.project === project.metadata.name)],
  ['G9', 'dev, staging tự đồng bộ (dev có prune + selfHeal); prod đồng bộ tay',
    Boolean(automated('dev')?.prune &amp;&amp; automated('dev')?.selfHeal &amp;&amp; automated('staging'))
    &amp;&amp; Boolean(apps.prod.app) &amp;&amp; !automated('prod')],
  ['G10', 'mỗi Application trỏ đúng values và namespace của mình, project cho phép',
    ENVS.every((e) =&gt; apps[e].values === &#96;values-&#36;{e}.yaml&#96;
      &amp;&amp; apps[e].app.spec.destination.namespace === &#96;labflow-lab7-&#36;{e}&#96;
      &amp;&amp; project?.spec.destinations.some((d) =&gt; d.namespace === &#96;labflow-lab7-&#36;{e}&#96;))],
];

console.log(&#96;chấm &#36;{dir.split('/').pop()} — values dựng được: &#36;{ENVS.filter((e) =&gt; docs[e]).join(', ') || 'không'}&#96;);
for (const [id, text, ok] of checks) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id.padEnd(3)} &#36;{text}&#96;);
const score = checks.filter((c) =&gt; c[2]).length;
console.log(&#96;ĐIỂM CỬA KIỂM: &#36;{score}/10&#96;);
process.exitCode = score === 10 ? 0 : 1;</code></pre>
<p><code>chay/k8s-7-5-lab/02-pha-thu.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/02-pha-thu.mjs &lt;dir&gt;   — MÔ PHỎNG bảy sự cố ngày phát hành
import { isDeepStrictEqual } from 'node:util';
import { chartOf, render, find, container, appOf, PINNED } from './hz.mjs';

const dir = process.argv[2];
const chart = chartOf(dir);
const dev = appOf(dir, 'dev');
const prod = appOf(dir, 'prod');
const devDocs = render(chart, 'values-dev.yaml');
const prodDocs = render(chart, 'values-prod.yaml');
let open = 0;
const report = (n, title, safe, detail) =&gt; {
  if (!safe) open++;
  console.log(&#96;&#36;{safe ? 'ỔN ' : 'HỞ '} &#36;{n}. &#36;{title}&#92;n    &#36;{detail}&#96;);
};

// Cập nhật dần khi bản mới khởi động được nhưng không bao giờ phục vụ.
// Không có readinessProbe thì container đã chạy được tính là Ready.
function rollout(dep) {
  const replicas = dep.spec.replicas ?? 1;
  const ru = dep.spec.strategy?.rollingUpdate ?? {};
  const num = (v, up) =&gt; (typeof v === 'string' ? (up ? Math.ceil : Math.floor)((parseInt(v, 10) * replicas) / 100) : v);
  const surge = num(ru.maxSurge ?? '25%', true);
  const unavailable = num(ru.maxUnavailable ?? '25%', false);
  const probe = Boolean(dep.spec.template.spec.containers[0].readinessProbe);
  let old = replicas;
  let fresh = 0;
  for (;;) {
    const create = Math.min(replicas - fresh, replicas + surge - old - fresh);
    fresh += create;
    const available = old + (probe ? 0 : fresh);
    const kill = Math.max(0, Math.min(old, available - (replicas - unavailable)));
    old -= kill;
    if (!create &amp;&amp; !kill) return { replicas, serving: old, probe };
  }
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Deployment, Job; argo-cd: Automated Sync, Helm');

const auto = Boolean(prod.app?.spec.syncPolicy?.automated);
report(1, 'Nửa đêm có commit trộn vào main', !auto,
  auto ? 'labflow-lab7-prod tự đồng bộ: production đổi khi không ai trực' : 'prod chỉ báo OutOfSync, chờ người bấm đồng bộ');

const heal = Boolean(dev.app?.spec.syncPolicy?.automated?.selfHeal);
report(2, 'Có người gõ kubectl scale ở dev', heal,
  heal ? 'selfHeal đưa số bản sao về đúng Git' : 'cụm lệch Git và đứng yên như thế');

const image = prodDocs ? container(prodDocs).image : '(không dựng được)';
report(3, 'Một ảnh khác bị đẩy đè lên cùng tag', PINNED.test(image),
  PINNED.test(image) ? 'prod trỏ digest: nội dung không đổi được' : &#96;prod trỏ &#36;{image}: Pod mới có thể chạy ảnh khác Pod cũ&#96;);

const changed = devDocs ? render(chart, 'values-dev.yaml', '--set', 'config.logLevel=error') : null;
const rolls = Boolean(changed) &amp;&amp; !isDeepStrictEqual(find(devDocs, 'Deployment').spec.template, find(changed, 'Deployment').spec.template);
report(4, 'Chỉ đổi logLevel rồi đồng bộ', rolls,
  rolls ? 'mẫu Pod đổi: Deployment thay Pod, cấu hình mới có hiệu lực' : 'chỉ ConfigMap đổi: Pod đang chạy giữ biến môi trường cũ');

const r = rollout(find(prodDocs, 'Deployment'));
report(5, 'Bản mới khởi động được nhưng không phục vụ (prod)', r.serving === r.replicas,
  &#96;còn &#36;{r.serving}/&#36;{r.replicas} Pod cũ phục vụ (&#36;{r.probe ? 'có' : 'không có'} readinessProbe)&#96;);

const hook = Boolean(find(prodDocs, 'Job')?.metadata.annotations?.['helm.sh/hook']);
report(6, 'Lần phát hành thứ hai, ảnh của Job migration đổi', hook,
  hook ? 'Job hook được xoá bản cũ rồi tạo lại trước khi cập nhật app' : 'Job thường: mẫu Pod của Job không sửa được, lần áp thứ hai bị từ chối');

const appEnv = find(prod.docs, 'ConfigMap')?.data.APP_ENV;
report(7, 'Mở prod xem nó đang chạy cấu hình nào', appEnv === 'prod',
  &#96;app-prod.yaml đọc &#36;{prod.values}: APP_ENV=&#36;{appEnv}, &#36;{find(prod.docs, 'Deployment')?.spec.replicas} bản sao&#96;);

console.log(&#96;SỰ CỐ CÒN HỞ: &#36;{open}/7&#96;);
process.exitCode = open ? 1 : 0;</code></pre>
<p><code>chay/k8s-7-5-lab/03-thang-cap.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/03-thang-cap.mjs &lt;dir&gt;  — chạy tools/promote.mjs CỦA BẠN trên tệp thử cố định trong tmp/
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const dir = process.argv[2];
const work = 'tmp/k8s-7-5-promote';
const A = 'sha256:' + 'a'.repeat(64);
const B = 'sha256:' + 'b'.repeat(64);
const values = (env, n, digest, sha) =&gt; &#96;# &#36;{env}
replicaCount: &#36;{n}
image:
  digest: "&#36;{digest}"
sourceSha: "&#36;{sha}"
config:
  appEnv: &#36;{env}
&#96;;
const reset = (devDigest = B) =&gt; {
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  fs.writeFileSync(&#96;&#36;{work}/values-dev.yaml&#96;, values('dev', 1, devDigest, '2'.repeat(40)));
  fs.writeFileSync(&#96;&#36;{work}/values-staging.yaml&#96;, values('staging', 2, A, '1'.repeat(40)));
  fs.writeFileSync(&#96;&#36;{work}/values-prod.yaml&#96;, values('prod', 3, A, '1'.repeat(40)));
};
const get = (env) =&gt; fs.readFileSync(&#96;&#36;{work}/values-&#36;{env}.yaml&#96;, 'utf8');
const run = (from, to) =&gt; spawnSync('node', [&#96;&#36;{dir}/tools/promote.mjs&#96;, work, from, to], { encoding: 'utf8' });

const results = [];
const test = (id, text, fn) =&gt; results.push([id, text, ...fn()]);

test('T1', 'dev -&gt; staging chỉ đổi digest và sourceSha', () =&gt; {
  reset();
  const r = run('dev', 'staging');
  const want = values('staging', 2, B, '2'.repeat(40));
  const diff = get('staging').split('&#92;n').filter((l, i) =&gt; l !== want.split('&#92;n')[i]).length;
  return [r.status === 0 &amp;&amp; diff === 0, &#96;mã &#36;{r.status}, &#36;{diff} dòng khác mong đợi&#96;];
});
test('T2', 'từ chối nhảy cóc dev -&gt; prod', () =&gt; {
  reset();
  const before = get('prod');
  const r = run('dev', 'prod');
  const same = get('prod') === before;
  return [r.status !== 0 &amp;&amp; same, &#96;mã &#36;{r.status}, prod &#36;{same ? 'giữ nguyên' : 'ĐÃ BỊ SỬA'}&#96;];
});
test('T3', 'từ chối khi nguồn không có digest hợp lệ', () =&gt; {
  reset('');
  const before = get('staging');
  const r = run('dev', 'staging');
  const same = get('staging') === before;
  return [r.status !== 0 &amp;&amp; same, &#96;mã &#36;{r.status}, staging &#36;{same ? 'giữ nguyên' : 'ĐÃ BỊ SỬA'}&#96;];
});
test('T4', 'chạy lại lần hai không đổi gì, vẫn mã 0', () =&gt; {
  reset();
  run('dev', 'staging');
  const before = get('staging');
  const r = run('dev', 'staging');
  const same = get('staging') === before;
  return [r.status === 0 &amp;&amp; same &amp;&amp; /nothing/i.test(r.stdout), &#96;mã &#36;{r.status}: &#36;{r.stdout.trim()}&#96;];
});

console.log(&#96;tools/promote.mjs của thư mục &#36;{dir.split('/').pop()}&#96;);
for (const [id, text, ok, seen] of results) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{id}  &#36;{text} | thấy: &#36;{seen}&#96;);
const n = results.filter((x) =&gt; x[2]).length;
console.log(&#96;THĂNG CẤP: &#36;{n}/4&#96;);
process.exitCode = n === 4 ? 0 : 1;</code></pre>
<p><code>02-pha-thu.mjs</code> là <strong>mô phỏng</strong>. Nó giữ đúng các quy tắc: cách tính <code>maxSurge</code>/<code>maxUnavailable</code>, container không có readinessProbe được coi là Ready khi đã chạy, biến môi trường chỉ đọc lúc container khởi động, mẫu Pod của Job không sửa được, ý nghĩa của <code>automated</code> và <code>selfHeal</code>. Nó bỏ qua: API server thật, thời gian, scheduler, mạng, và bản thân Argo CD.</p>

<h3>5. Chạy thử từng bước</h3>
<p>Bước 1: xem bộ khởi đầu vỡ ở đâu. Đọc từng dòng và tự trả lời “vì sao” trước khi sửa.</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/02-pha-thu.mjs chay/k8s-7-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Deployment, Job; argo-cd: Automated Sync, Helm
HỞ  1. Nửa đêm có commit trộn vào main
    labflow-lab7-prod tự đồng bộ: production đổi khi không ai trực
HỞ  2. Có người gõ kubectl scale ở dev
    cụm lệch Git và đứng yên như thế
HỞ  3. Một ảnh khác bị đẩy đè lên cùng tag
    prod trỏ busybox:latest: Pod mới có thể chạy ảnh khác Pod cũ
HỞ  4. Chỉ đổi logLevel rồi đồng bộ
    chỉ ConfigMap đổi: Pod đang chạy giữ biến môi trường cũ
HỞ  5. Bản mới khởi động được nhưng không phục vụ (prod)
    còn 0/3 Pod cũ phục vụ (không có readinessProbe)
HỞ  6. Lần phát hành thứ hai, ảnh của Job migration đổi
    Job thường: mẫu Pod của Job không sửa được, lần áp thứ hai bị từ chối
HỞ  7. Mở prod xem nó đang chạy cấu hình nào
    app-prod.yaml đọc values-dev.yaml: APP_ENV=dev, 1 bản sao
SỰ CỐ CÒN HỞ: 7/7</div>
<p>Bước 2: chấm cửa kiểm.</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/01-cham.mjs chay/k8s-7-5-lab/starter</code></pre>
<div class="out">chấm starter — values dựng được: dev, prod
HỎNG G1  đủ values cho dev, staging, prod; helm lint đạt cả ba
HỎNG G2  ảnh của mọi môi trường ghim bằng digest sha256
HỎNG G3  lược đồ từ chối replicaCount=0, khoá gõ sai, logLevel lạ
HỎNG G4  đổi cấu hình thì mẫu Pod đổi (Pod được thay)
HỎNG G5  có readinessProbe và maxUnavailable 0
HỎNG G6  không mật khẩu trong values, chart không sinh Secret
HỎNG G7  migration là hook trước cài/nâng, cùng ảnh với app
HỎNG G8  AppProject hẹp (không dấu *), không app nào dùng default
HỎNG G9  dev, staging tự đồng bộ (dev có prune + selfHeal); prod đồng bộ tay
HỎNG G10 mỗi Application trỏ đúng values và namespace của mình, project cho phép
ĐIỂM CỬA KIỂM: 0/10</div>
<p>Bước 3: thử script thăng cấp. Nó làm việc trên tệp mẫu trong <code>tmp/</code>, không đụng chart của bạn.</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/03-thang-cap.mjs chay/k8s-7-5-lab/starter</code></pre>
<div class="out">tools/promote.mjs của thư mục starter
HỎNG T1  dev -&gt; staging chỉ đổi digest và sourceSha | thấy: mã 0, 3 dòng khác mong đợi
HỎNG T2  từ chối nhảy cóc dev -&gt; prod | thấy: mã 0, prod ĐÃ BỊ SỬA
HỎNG T3  từ chối khi nguồn không có digest hợp lệ | thấy: mã 0, staging ĐÃ BỊ SỬA
HỎNG T4  chạy lại lần hai không đổi gì, vẫn mã 0 | thấy: mã 0: promoted dev -&gt; staging
THĂNG CẤP: 0/4</div>
<p>Bước 4: chép ra bản làm việc <code>myfix</code>, sửa, rồi chạy lại cả ba cho tới khi xanh.</p>
<pre><code class="language-bash">cp -R chay/k8s-7-5-lab/starter chay/k8s-7-5-lab/myfix
node chay/k8s-7-5-lab/01-cham.mjs chay/k8s-7-5-lab/myfix
node chay/k8s-7-5-lab/02-pha-thu.mjs chay/k8s-7-5-lab/myfix
node chay/k8s-7-5-lab/03-thang-cap.mjs chay/k8s-7-5-lab/myfix</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá dòng mật khẩu trong values là xong.</strong> Git giữ lịch sử. Mật khẩu đã commit thì ai clone kho vẫn đọc được ở commit cũ. Việc phải làm theo thứ tự: <em>đổi mật khẩu thật</em> trước, rồi mới dọn tệp (và cân nhắc dọn lịch sử). Phòng từ đầu: values chỉ giữ tên Secret; giá trị đến từ <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">Sealed Secrets hoặc External Secrets</a>. Kẻ xấu quét kho công khai tìm đúng loại dòng này.</p></div>

<h3>6. Gợi ý theo ba bậc</h3>
<p>Tự làm trước. Kẹt thì đọc bậc 1, vẫn kẹt mới xuống bậc dưới.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Với mỗi dòng HỎNG, hỏi ba câu: ai đọc dòng này (helm, Argo CD, API server hay kubelet)? Nếu hai người làm cùng lúc thì sao? Nếu tuần sau mới chạy lại thì có ra đúng thứ cũ không? G8–G10 chỉ sửa trong <code>argocd/</code>; G1–G7 chỉ sửa trong chart.</p>
<p><strong>Vì sao G7 cấm Job đọc ConfigMap của chart?</strong> Hook <code>pre-install</code> chạy <em>trước khi</em> Helm tạo các đối tượng thường của chart, trong đó có ConfigMap <code>labflow-env</code>. Pod của Job mà tham chiếu nó thì ở lần cài đầu sẽ kẹt <code>CreateContainerConfigError</code>: kubelet không tìm thấy ConfigMap nên chưa tạo được container. Thứ tự của lần cài đầu:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Có sẵn ngoài chart</span><span class="lz-d">Secret <code>labflow-db</code> do bạn tạo trước. Job dùng được.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hook pre-install</span><span class="lz-d">Job migration chạy. ConfigMap <code>labflow-env</code> chưa tồn tại.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đối tượng thường</span><span class="lz-d">Job xong thì Helm mới tạo ConfigMap, Service, Deployment.</span></div></div>
<p>Ở những lần nâng sau, ConfigMap đã có nhưng vẫn là bản <em>cũ</em>, nên lỗi chỉ lộ khi cài vào chỗ mới. Một Job migration thật cần mật khẩu CSDL, tức là khai <code>envFrom</code> với <code>secretRef</code> tới <code>labflow-db</code>. Job trong lời giải chỉ <code>echo</code> nên không khai.</p>
<p><strong>Bậc 2 — công cụ.</strong> G2: thêm <code>image.digest</code> và một đoạn trong <code>_helpers.tpl</code> chọn giữa <code>@digest</code> và <code>:tag</code>. G3: <code>additionalProperties: false</code>; nhớ cho phép khoá <code>global</code>. G4: annotation băm nội dung ConfigMap. G7: hai annotation <code>helm.sh/…</code>. T1: sửa tệp bằng thay đúng dòng, đừng đọc YAML rồi ghi lại cả tệp (sẽ mất chú thích).</p>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<pre><code class="language-yaml"># templates/deployment.yaml, trong spec.template.metadata
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
# templates/migrate-job.yaml, trong metadata
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-delete-policy": before-hook-creation
# argocd/app-prod.yaml: bỏ hẳn khối automated, sửa project và valueFiles</code></pre>

<h3>7. Phá thử trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> (tên ngữ cảnh <code>kind-labflow</code>) và một bản <code>myfix</code> đã đạt 10/10. Digest trong lời giải là mã mẫu, không có ảnh nào mang mã đó, nên bạn lấy digest thật của <code>busybox:1.36</code>.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
h() { helm --kube-context kind-labflow "$@"; }
kubectl config current-context
docker pull busybox:1.36
D=$(docker inspect --format '{{index .RepoDigests 0}}' busybox:1.36 | cut -d@ -f2); echo "$D"
for e in dev staging prod; do
  k create namespace labflow-lab7-$e
  k -n labflow-lab7-$e create secret generic labflow-db --from-literal=DB_PASSWORD=chi-de-hoc
done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ngữ cảnh đúng là cụm kind; <code>echo</code> in một chuỗi bắt đầu bằng <code>sha256:</code>; ba namespace và ba Secret được tạo. <strong>Đạt khi:</strong> <code>k get secret -A</code> liệt kê <code>labflow-db</code> ở đủ ba namespace. Thiếu Secret, Pod sẽ kẹt ở <code>CreateContainerConfigError</code>.</p></div>
<p><strong>Diễn tập A — cài, đổi cấu hình, bằng Helm.</strong></p>
<pre><code class="language-bash">C=chay/k8s-7-5-lab/myfix/chart/labflow-api
N=labflow-lab7-dev
up() { h upgrade --install labflow $C -n $N -f $C/values-dev.yaml --wait "$@"; }
up --set-string image.digest="$D" --timeout 120s
k -n $N get deployment,pod,job
k -n $N port-forward svc/labflow-api 18081:80          # giữ cửa sổ này chạy
# cửa sổ 2
curl -s http://localhost:18081/version
# cửa sổ 1: dừng port-forward bằng Ctrl+C, rồi đổi cấu hình
up --set-string image.digest="$D" --set config.logLevel=warn --timeout 120s
k -n $N get pod
h history labflow -n $N
# cửa sổ 1: chạy lại port-forward để nối vào Pod mới
k -n $N port-forward svc/labflow-api 18081:80
# cửa sổ 2
curl -s http://localhost:18081/version
# cửa sổ 1: Ctrl+C trước khi sang diễn tập B</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Job <code>labflow-migrate</code> hoàn thành trước, rồi Deployment READY 1/1; <code>curl</code> trả ba chữ: <code>dev</code>, <code>debug</code>, mã commit trong values. Sau lần nâng thứ hai, Pod mang tên mới và câu trả lời đổi thành <code>warn</code> (port-forward bám vào một Pod, nên phải chạy lại nó sau khi Pod bị thay). Lần <code>curl</code> thứ nhất có chữ <code>debug</code>, lần thứ hai (sau khi chạy lại port-forward) có chữ <code>warn</code> ở cùng vị trí. <strong>Đạt khi:</strong> <code>h history labflow</code> có hai revision (số lần sửa).</p></div>
<p><strong>Diễn tập B — phát hành một ảnh không tồn tại.</strong></p>
<pre><code class="language-bash"># cửa sổ 2: chạy port-forward TRƯỚC khi phá và giữ nguyên (cửa sổ này không có hàm k nên gõ đủ)
#   kubectl --context kind-labflow -n labflow-lab7-dev port-forward svc/labflow-api 18081:80
# cửa sổ 3: gọi lệnh này nhiều lần trong lúc diễn tập
#   curl -s http://localhost:18081/version
# cửa sổ 1: các lệnh dưới đây
BAD="sha256:$(printf '0%.0s' $(seq 64))"
up --set-string image.digest="$BAD" --timeout 60s
k -n $N get job,pod
k -n $N get deployment labflow-api -o jsonpath='{.spec.template.spec.containers[0].image}'; echo
# chỉ để học: bỏ qua hook để Deployment bị đổi
up --set-string image.digest="$BAD" --no-hooks --timeout 60s
k -n $N get pod
h history labflow -n $N
h rollback labflow 2 -n $N --wait        # số 2: revision tốt gần nhất trong history của bạn</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh nâng thứ nhất báo lỗi sau khi hết <code>--timeout</code>; Pod của Job kẹt vì kéo ảnh hỏng (<code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code>), còn lệnh <code>jsonpath</code> vẫn in digest <em>tốt</em>: hook đã chặn trước khi app bị đụng. Lệnh thứ hai bỏ qua hook (<code>--no-hooks</code>, chỉ để học): Deployment đổi, xuất hiện một Pod mới không kéo được ảnh, Pod cũ vẫn Running và Ready. <code>history</code> ghi hai lần <code>failed</code>; <code>rollback</code> thêm một revision mới, không xoá lịch sử. <strong>Đạt khi:</strong> suốt diễn tập, gọi <code>/version</code> vẫn có câu trả lời.</p></div>
<p><strong>Diễn tập C — giao cho Argo CD.</strong> Cài Argo CD và đăng nhập CLI theo <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>. Gỡ release Helm trước: một đối tượng chỉ nên có một chủ.</p>
<p>Khối lệnh dưới còn cần <code>gh</code> (GitHub CLI, công cụ dòng lệnh của GitHub) và một tài khoản GitHub: cài <code>gh</code> (macOS có Homebrew: <code>brew install gh</code>) rồi chạy <code>gh auth login</code> một lần. Giữ cửa sổ <code>port-forward</code> của Argo CD ở bài 7.2 (<code>kubectl port-forward svc/argocd-server -n argocd 18080:443</code>) đang mở, nếu không <code>argocd app sync</code> không nối được tới máy chủ.</p>
<pre><code class="language-bash">h uninstall labflow -n $N
k -n $N delete job labflow-migrate --ignore-not-found
for e in dev staging prod; do sed -i.bak "s|^  digest: .*|  digest: $D|" $C/values-$e.yaml; done
rm $C/values-*.yaml.bak
cp -R chay/k8s-7-5-lab/myfix ../labflow-lab7 &amp;&amp; cd ../labflow-lab7
GH=ten-tai-khoan-github
sed -i.bak "s|YOUR-NAME|$GH|" argocd/*.yaml &amp;&amp; rm argocd/*.bak
git init -b main &amp;&amp; git add . &amp;&amp; git commit -m "lab 7"
gh repo create labflow-lab7 --public --source=. --push
k apply -f argocd/
k -n argocd get applications
argocd app sync labflow-lab7-prod        # hoặc bấm Sync trên giao diện web
k -n labflow-lab7-dev scale deployment labflow-api --replicas=3
k -n labflow-lab7-dev get deployment labflow-api -w     # Ctrl+C
sed -i.bak "s|logLevel: debug|logLevel: warn|" chart/labflow-api/values-dev.yaml &amp;&amp; rm chart/labflow-api/*.bak
git commit -am "dev: log warn" &amp;&amp; git push
k -n labflow-lab7-dev get pod -w          # Ctrl+C
git revert --no-edit HEAD &amp;&amp; git push
h list -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>labflow-lab7-dev</code> và <code>-staging</code> tiến tới Synced và Healthy; <code>-prod</code> ở OutOfSync cho tới khi bạn đồng bộ tay. Sau <code>scale</code>, số bản sao tự trở về giá trị trong Git. Sau commit đổi <code>logLevel</code> thì Pod được thay (Argo CD có thể mất vài phút mới thấy commit; bấm Refresh nếu sốt ruột); sau <code>git revert</code> thì trở lại. <code>h list -A</code> <em>không</em> có release cho app này, vì Argo CD chỉ dùng <code>helm template</code>. <strong>Đạt khi:</strong> bạn quay lui được mà không gõ lệnh nào sửa đối tượng trên cụm.</p></div>
<p>Hai điều từ tài liệu Argo CD, đọc ngày 09/12/2026, mà diễn tập C dựa vào. Một: Argo CD không phân biệt “cài lần đầu” với “nâng cấp”, nên hook <code>pre-install</code> và <code>pre-upgrade</code> đều thành pha PreSync. Job migration của bạn sẽ chạy lại nhiều lần, vì vậy nó phải <strong>chạy lại không gây hại</strong> (idempotent). Hai: từ bản 3.5, Argo CD dựng chart bằng Helm 4, còn máy chấm này chạy Helm 3.19.0. Chart của lab đơn giản, nhưng bạn vẫn phải xem kết quả đồng bộ thật.</p>
<p>Dọn dẹp:</p>
<pre><code class="language-bash">k delete -f argocd/
k delete namespace labflow-lab7-dev labflow-lab7-staging labflow-lab7-prod</code></pre>

<h3>8. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Cửa kiểm G1–G10</td><td>Output <code>01-cham.mjs</code>, mỗi dòng đạt 0,4 điểm</td><td>4</td></tr>
<tr><td>Script thăng cấp T1–T4</td><td>Output <code>03-thang-cap.mjs</code>, mỗi dòng 0,5 điểm</td><td>2</td></tr>
<tr><td>Bảy sự cố khép kín</td><td><code>SỰ CỐ CÒN HỞ: 0/7</code></td><td>1</td></tr>
<tr><td>Ba diễn tập trên kind</td><td>Ghi chép lệnh, điều thấy được, điều khác dự đoán</td><td>2</td></tr>
<tr><td>Giải thích</td><td><code>docs/lab-7.md</code>: mỗi chỗ sửa một câu “nếu không sửa thì chuyện gì xảy ra”</td><td>1</td></tr>
</tbody></table>
<p>Chưa dựng được cụm: phần diễn tập chỉ tính tối đa 1 điểm nếu bạn nộp <code>04-quay-lui.mjs</code> chạy thật và ghi rõ “chưa kiểm trên cụm”. Mã của <code>04-quay-lui.mjs</code> nằm trong mục lời giải; chỉ chép riêng tệp đó, rồi chạy <code>node chay/k8s-7-5-lab/04-quay-lui.mjs chay/k8s-7-5-lab/myfix</code>. Digest của dev trong <code>myfix</code> phải khác của staging, nếu không sẽ không có gì để thăng cấp và chương trình dừng với lỗi.</p>

<h3>🛠 Mốc dự án 7 — chart và đường GitOps cho đề tài của bạn</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">bài mở đầu</a> của dự án “LabFlow lên Kubernetes”.</p>
<table><thead><tr><th>Đề tài</th><th>Phải đưa vào chart</th><th>Câu hỏi khó cần trả lời trong tài liệu</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>API, web, worker thông báo, Job migration</td><td>Đổi cấu trúc bảng đặt phòng thế nào để bản cũ và bản mới cùng chạy được?</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td>API, CronJob nhắc hẹn</td><td>Thăng cấp đúng giờ nhắc hẹn thì sao?</td></tr>
<tr><td>ShopFlow</td><td>API danh mục, worker đơn hàng</td><td>Quay lui API mà worker vẫn là bản mới thì sao?</td></tr>
<tr><td>LMS mini</td><td>API nộp bài, worker chấm</td><td>Giờ nào cấm phát hành?</td></tr>
<tr><td>IoT</td><td>API nhận gói tin, worker cảnh báo</td><td>Mất gói trong lúc cuộn Pod có chấp nhận được không?</td></tr>
<tr><td>Đề tài tự chọn</td><td>Ít nhất một thành phần web/API và một việc nền</td><td>Tự đặt một câu và trả lời</td></tr>
</tbody></table>
<p><strong>Đầu ra nộp được:</strong> thư mục chart có lược đồ và values cho ít nhất hai môi trường; thư mục <code>argocd/</code>; <code>docs/mile-7.md</code> gồm: ai được đưa lên prod, bằng chứng gì, quay lui bằng cách nào, việc gì <em>không</em> quay lui được. Chạy cửa kiểm chung dưới đây (đổi ba đường dẫn thành của bạn). Phần Secret và cơ sở dữ liệu giữ theo cách bạn đã làm ở mốc 4 và mốc 5.</p>
<p><code>chay/k8s-7-5-lab/05-moc7.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/05-moc7.mjs &lt;chart-dir&gt; &lt;argocd-dir&gt; &lt;values-file&gt;...  — cửa kiểm cho đề tài CỦA BẠN
import fs from 'node:fs';
import { helm, render, read, find, PINNED } from './hz.mjs';

const [chart, argo, ...files] = process.argv.slice(2);
let bad = 0;
const check = (who, ok, text) =&gt; {
  if (!ok) bad++;
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{who}: &#36;{text}&#96;);
};

check('chart', fs.existsSync(&#96;&#36;{chart}/values.schema.json&#96;), 'có values.schema.json');
for (const f of files) {
  const docs = render(chart, f);
  check(f, Boolean(docs) &amp;&amp; helm('lint', chart, '-f', &#96;&#36;{chart}/&#36;{f}&#96;).ok, 'dựng được và lint đạt');
  if (!docs) continue;
  const pods = docs.map((d) =&gt; (d.spec?.template ?? d.spec?.jobTemplate?.spec.template)?.spec).filter(Boolean);
  check(f, pods.every((p) =&gt; p.containers.every((c) =&gt; PINNED.test(c.image))), 'mọi ảnh ghim digest');
  check(f, !find(docs, 'Secret'), 'chart không sinh Secret');
}
const apps = fs.readdirSync(argo).map((f) =&gt; read(&#96;&#36;{argo}/&#36;{f}&#96;)).filter((d) =&gt; d?.kind === 'Application');
check('argocd', apps.length &gt;= 2, &#96;có ít nhất 2 Application (thấy &#36;{apps.length})&#96;);
for (const a of apps) check(a.metadata.name, a.spec.project !== 'default', 'không dùng project default');
const prod = apps.filter((a) =&gt; /prod/.test(a.metadata.name));
check('argocd', prod.length &gt; 0 &amp;&amp; prod.every((a) =&gt; !a.spec.syncPolicy?.automated), 'app tên có "prod" đồng bộ tay');
console.log(&#96;&#36;{files.length} môi trường, &#36;{bad} chỗ hỏng&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/k8s-7-5-lab/05-moc7.mjs chay/k8s-7-5-lab/starter/chart/labflow-api chay/k8s-7-5-lab/starter/argocd values-dev.yaml values-prod.yaml</code></pre>
<p>Ví dụ thật trên bộ khởi đầu:</p>
<div class="out">HỎNG chart: có values.schema.json
ĐẠT  values-dev.yaml: dựng được và lint đạt
HỎNG values-dev.yaml: mọi ảnh ghim digest
HỎNG values-dev.yaml: chart không sinh Secret
ĐẠT  values-prod.yaml: dựng được và lint đạt
HỎNG values-prod.yaml: mọi ảnh ghim digest
HỎNG values-prod.yaml: chart không sinh Secret
ĐẠT  argocd: có ít nhất 2 Application (thấy 2)
HỎNG labflow-lab7-dev: không dùng project default
HỎNG labflow-lab7-prod: không dùng project default
HỎNG argocd: app tên có "prod" đồng bộ tay
2 môi trường, 8 chỗ hỏng</div>
<p><strong>Đạt khi:</strong> cửa kiểm in <code>0 chỗ hỏng</code> trên đề tài của bạn, và bạn đã tự quay lui một lần (trên cụm, hoặc bằng git thật trên máy).</p>

<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm luật G11: digest của prod phải từng xuất hiện ở staging trong lịch sử Git (xem <code>check-promotion.mjs</code> ở bài 7.4).</li><li>Tách prod sang một AppProject riêng có vai <code>releaser</code> và cửa sổ đồng bộ.</li><li>Viết workflow cho CI ghi digest vào <code>values-dev.yaml</code> rồi mở PR thăng cấp, theo khung ở bài 7.3.</li><li>Làm lại chart này bằng Kustomize và viết năm dòng: bạn chọn cái nào cho đề tài, vì sao.</li></ul>

<h3>9. cuongthai.com làm việc này thế nào, và khi nào không cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Ảnh được dựng ở máy nhà, VPS chỉ kéo về và tráo, sau đó smoke test (thử nhanh các route cốt lõi). Đối chiếu bốn chuyện đã xảy ra:</p>
<table><thead><tr><th>Chuyện thật</th><th>Phần nào của lab giúp</th><th>Phần nào không giúp</th></tr></thead><tbody>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, schema (cấu trúc CSDL) đi sau ảnh mới, feed trả 500</td><td>Một đường đi duy nhất qua Git; migration là PreSync, chạy trước app</td><td>Migration phá tương thích vẫn làm bản cũ lỗi</td></tr>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, API chết 502 khoảng bảy phút</td><td>readinessProbe + <code>maxUnavailable: 0</code> giữ Pod cũ</td><td>Chart không biết ảnh hỏng trước khi chạy; vẫn cần chạy thử ảnh ở CI</td></tr>
<tr><td>23/09/2026: script đẩy <code>HEAD</code> lúc đẩy, 26 commit chưa deploy lọt lên GitHub</td><td><code>sourceSha</code> đi cùng digest, thăng cấp chép đúng cặp đó</td><td>Script tự viết truyền sai biến thì vẫn sai</td></tr>
<tr><td>19–20/08/2026: nhiều phiên cùng phát hành app desktop, có phiên bản tăng mà không bao giờ được phát hành</td><td>Phải đọc trạng thái thật (Synced, Healthy, <code>/version</code>) rồi mới báo xong</td><td>Hai người cùng sửa một values vẫn cần PR và người duyệt</td></tr>
</tbody></table>
<p>Một người, một máy, chấp nhận gián đoạn ngắn thì Compose vẫn đủ. Đừng cài Argo CD chỉ để “giống công ty”. Hãy mượn trước ba thói quen không cần cụm: ghim ảnh, cấu hình nằm trong Git, và quay lui đã tập. Helm và GitOps đáng dùng khi đã có cụm thật, nhiều môi trường và nhiều người cùng phát hành.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Chart và values nằm trong Git, đổi qua PR như mã. CI chạy <code>helm lint</code>, lược đồ và các luật kiểu G1–G10 trên <em>từng</em> môi trường trước khi cho trộn. dev, staging, prod tách namespace hoặc tách cụm. Lập trình viên thường chỉ đọc được production; ghi là việc của Argo CD hoặc pipeline, không ai <code>kubectl apply</code> tay. Có runbook (sổ tay xử lý) cho đồng bộ đỏ, CrashLoopBackOff và OOMKilled. Công cụ cũng có hạn dùng: cụm, Helm, Argo CD đều được nâng theo lịch (mỗi bản Kubernetes chỉ được vá khoảng một năm), thử ở môi trường dưới trước. Chi phí xem theo namespace.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Helm giải quyết gì?”</strong> Mẫu: “Đóng gói manifest thành chart, mỗi môi trường chỉ khác tệp values, có thể nâng và quay lui.” Đào sâu: vì sao cần lược đồ values? Vì khoá gõ sai bị bỏ qua lặng lẽ. Lỗi hay gặp: nói Helm là thứ chạy container.</p>
<p><strong>1–2 năm — “Đổi ConfigMap mà app không nhận cấu hình mới, vì sao?”</strong> Mẫu: “Biến môi trường chỉ đọc lúc container khởi động; mẫu Pod không đổi nên Deployment không cuộn. Thêm annotation checksum.” Đào sâu: ConfigMap gắn làm tệp thì sao? Tệp được cập nhật sau một lúc (trừ <code>subPath</code>), nhưng app phải tự đọc lại. Lỗi hay gặp: “Kubernetes tự khởi động lại Pod”.</p>
<p><strong>1–2 năm — “Dùng Argo CD rồi thì quay lui bằng <code>helm rollback</code> được không?”</strong> Mẫu: “Không. Argo CD chỉ dùng helm để dựng YAML, không tạo release. Quay lui bằng <code>git revert</code>.” Đào sâu: còn migration? Revert không đảo dữ liệu. Lỗi hay gặp: sửa tay trên cụm rồi bị selfHeal ghi đè.</p>
<p><strong>3+ năm — “Thiết kế đường phát hành cho ba môi trường.”</strong> Mẫu: “Dựng một lần, ghim digest, thăng cấp bằng PR chép digest, prod đồng bộ tay trong cửa sổ giờ, migration mở rộng trước thu hẹp sau.” Đào sâu: chốt nào bị vượt được? Quyền admin, khoá của bot CI, sửa chart dùng chung. Lỗi hay gặp: quên rằng sửa khuôn chart là sửa cả prod. Cách đo bản mới an toàn tới đâu (canary, SLO) sẽ học kỹ ở khoá <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>So với bộ khởi đầu: xoá <code>templates/secret.yaml</code>, thêm <code>_helpers.tpl</code>, <code>values.schema.json</code>, <code>values-staging.yaml</code>, <code>app-staging.yaml</code>; <code>Chart.yaml</code>, <code>configmap.yaml</code>, <code>service.yaml</code> giữ nguyên.</p>
<p>Đến giờ bạn chưa tạo thư mục <code>solution</code>. Đứng ở <code>lab-7-5</code>, tạo nó từ bộ khởi đầu và xoá tệp Secret:</p>
<pre><code class="language-bash">cp -R chay/k8s-7-5-lab/starter chay/k8s-7-5-lab/solution
rm chay/k8s-7-5-lab/solution/chart/labflow-api/templates/secret.yaml</code></pre>
<p>Sau đó ghi đè (hoặc tạo mới) từng tệp bên dưới theo đúng đường dẫn ghi trên mỗi khối. Các lệnh chấm phía sau đọc thư mục này.</p>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values.yaml</code></p>
<pre><code class="language-yaml">replicaCount: 1
image:
  repository: busybox
  tag: "1.36"
  digest: ""
sourceSha: ""
config:
  appEnv: base
  logLevel: info
existingSecret: labflow-db
resources:
  requests:
    cpu: 10m
    memory: 16Mi</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values-dev.yaml</code></p>
<pre><code class="language-yaml"># dev: digest và SHA mẫu, thay bằng giá trị thật trên cụm của bạn
replicaCount: 1
image:
  digest: "sha256:ab0fbae91609bd7fcc90dc9a98a113c537b38f5251e262062ecd5e39c4f2e408"
sourceSha: "5982b5b789dc3d192b979fabaa897a7aa8c33861"
config:
  appEnv: dev
  logLevel: debug</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values-staging.yaml</code></p>
<pre><code class="language-yaml"># staging: digest và SHA mẫu, thay bằng giá trị thật trên cụm của bạn
replicaCount: 2
image:
  digest: "sha256:94ca5694fabf988d01192d132a29f533d808a2c4a7b65c2d0ca0597ca18857a1"
sourceSha: "fe1d55eff65c1ec53281323a13260510cb4aa6bb"
config:
  appEnv: staging
  logLevel: info</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values-prod.yaml</code></p>
<pre><code class="language-yaml"># prod: digest và SHA mẫu, thay bằng giá trị thật trên cụm của bạn
replicaCount: 3
image:
  digest: "sha256:94ca5694fabf988d01192d132a29f533d808a2c4a7b65c2d0ca0597ca18857a1"
sourceSha: "fe1d55eff65c1ec53281323a13260510cb4aa6bb"
config:
  appEnv: prod
  logLevel: info</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/values.schema.json</code></p>
<pre><code class="language-json">{
  "$schema": "https://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "global": { "type": "object" },
    "replicaCount": { "type": "integer", "minimum": 1 },
    "image": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "repository": { "type": "string", "minLength": 1 },
        "tag": { "type": "string" },
        "digest": { "type": "string", "pattern": "^(sha256:[a-f0-9]{64})?$" }
      }
    },
    "sourceSha": { "type": "string" },
    "config": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "appEnv": { "type": "string" },
        "logLevel": { "enum": ["debug", "info", "warn", "error"] }
      }
    },
    "existingSecret": { "type": "string", "minLength": 1 },
    "resources": { "type": "object" }
  }
}</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/templates/_helpers.tpl</code></p>
<pre><code class="language-text">{{- define "labflow.image" -}}
{{- if .Values.image.digest -}}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest -}}
{{- else -}}
{{- printf "%s:%s" .Values.image.repository .Values.image.tag -}}
{{- end -}}
{{- end -}}</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/templates/deployment.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: {{ .Values.replicaCount }}
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: {{ include "labflow.image" . | quote }}
          command: ["sh", "-c"]
          args:
            - 'mkdir -p /tmp/www &amp;&amp; echo "$APP_ENV $LOG_LEVEL $SOURCE_SHA" &gt; /tmp/www/version &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          env:
            - name: SOURCE_SHA
              value: {{ .Values.sourceSha | quote }}
          envFrom:
            - configMapRef: { name: labflow-env }
            - secretRef: { name: {{ .Values.existingSecret }} }
          ports:
            - { name: http, containerPort: 8080 }
          readinessProbe:
            httpGet: { path: /version, port: http }
          resources:
            {{- toYaml .Values.resources | nindent 12 }}</code></pre>
<p><code>chay/k8s-7-5-lab/solution/chart/labflow-api/templates/migrate-job.yaml</code></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-delete-policy": before-hook-creation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: {{ include "labflow.image" . | quote }}
          command: ["sh", "-c", "echo migrate-ok"]</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/project.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-lab7
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-lab7.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: labflow-lab7-dev
    - server: https://kubernetes.default.svc
      namespace: labflow-lab7-staging
    - server: https://kubernetes.default.svc
      namespace: labflow-lab7-prod
  clusterResourceWhitelist:
    - group: ""
      kind: Namespace</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/app-dev.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-dev
  namespace: argocd
spec:
  project: labflow-lab7
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-dev.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-dev
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/app-staging.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-staging
  namespace: argocd
spec:
  project: labflow-lab7
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-staging.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-staging
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/solution/argocd/app-prod.yaml</code></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-lab7-prod
  namespace: argocd
spec:
  project: labflow-lab7
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-lab7.git
    targetRevision: main
    path: chart/labflow-api
    helm:
      releaseName: labflow
      valueFiles:
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow-lab7-prod
  syncPolicy:
    syncOptions:
      - CreateNamespace=true</code></pre>
<p><code>chay/k8s-7-5-lab/solution/tools/promote.mjs</code></p>
<pre><code class="language-javascript">// node tools/promote.mjs &lt;thư-mục-chart&gt; &lt;từ&gt; &lt;tới&gt;
// Chép image.digest và sourceSha lên đúng một bậc. Không dựng gì, không đụng dòng khác.
import fs from 'node:fs';
import yaml from 'js-yaml';

const CHAIN = ['dev', 'staging', 'prod'];
const [chart, from, to] = process.argv.slice(2);
const fail = (m) =&gt; { console.error('promote: ' + m); process.exit(1); };

if (!CHAIN.includes(from) || CHAIN.indexOf(to) !== CHAIN.indexOf(from) + 1)
  fail(&#96;&#36;{from} -&gt; &#36;{to} is not one step of &#36;{CHAIN.join(' -&gt; ')}&#96;);

const file = (env) =&gt; &#96;&#36;{chart}/values-&#36;{env}.yaml&#96;;
const read = (env) =&gt; yaml.load(fs.readFileSync(file(env), 'utf8'));
const src = read(from);
const digest = src.image?.digest ?? '';
const sha = String(src.sourceSha ?? '');
if (!/^sha256:[a-f0-9]{64}$/.test(digest)) fail(&#96;&#36;{from} has no sha256 digest&#96;);
if (!/^[a-f0-9]{40}$/.test(sha)) fail(&#96;&#36;{from} has no 40-character sourceSha&#96;);
if (read(to).image?.digest === digest) {
  console.log(&#96;nothing to promote: &#36;{to} already runs this digest&#96;);
  process.exit(0);
}

let text = fs.readFileSync(file(to), 'utf8');
const set = (re, line) =&gt; {
  if (!re.test(text)) fail(&#96;&#36;{file(to)}: line &#36;{re} not found&#96;);
  text = text.replace(re, line);
};
set(/^  digest: .*$/m, &#96;  digest: "&#36;{digest}"&#96;);
set(/^sourceSha: .*$/m, &#96;sourceSha: "&#36;{sha}"&#96;);
fs.writeFileSync(file(to), text);
console.log(&#96;promoted &#36;{from} -&gt; &#36;{to}: &#36;{digest.slice(7, 19)} (commit &#36;{sha.slice(0, 7)})&#96;);</code></pre>
<p>Dev đang chạy bản mới (v2), staging và prod còn bản trước: đó là lúc một bản đang trên đường đi lên. Chép thêm chương trình đọc lại dưới đây, vì lệnh chấm cũng chạy nó:</p>
<p><code>chay/k8s-7-5-lab/06-doc-yaml.mjs</code></p>
<pre><code class="language-javascript">// Đọc lại mọi tệp YAML thường của lab và dựng chart lời giải bằng helm thật.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { ENVS, chartOf, render, container, find } from './hz.mjs';

const dir = 'chay/k8s-7-5-lab/solution';
for (const f of ['argocd/project.yaml', ...ENVS.map((e) =&gt; &#96;argocd/app-&#36;{e}.yaml&#96;)]) {
  const d = yaml.load(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
  console.log(&#96;&#36;{f}  &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}
for (const e of ENVS) {
  const docs = render(chartOf(dir), &#96;values-&#36;{e}.yaml&#96;);
  console.log(&#96;values-&#36;{e}.yaml  &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
  console.log(&#96;  image=&#36;{container(docs).image.slice(0, 27)}...  replicas=&#36;{find(docs, 'Deployment').spec.replicas}&#96;);
}</code></pre>
<p>Kết quả chấm:</p>
<pre><code class="language-bash">node chay/k8s-7-5-lab/01-cham.mjs chay/k8s-7-5-lab/solution
node chay/k8s-7-5-lab/02-pha-thu.mjs chay/k8s-7-5-lab/solution
node chay/k8s-7-5-lab/03-thang-cap.mjs chay/k8s-7-5-lab/solution
node chay/k8s-7-5-lab/06-doc-yaml.mjs</code></pre>
<div class="out">chấm solution — values dựng được: dev, staging, prod
ĐẠT  G1  đủ values cho dev, staging, prod; helm lint đạt cả ba
ĐẠT  G2  ảnh của mọi môi trường ghim bằng digest sha256
ĐẠT  G3  lược đồ từ chối replicaCount=0, khoá gõ sai, logLevel lạ
ĐẠT  G4  đổi cấu hình thì mẫu Pod đổi (Pod được thay)
ĐẠT  G5  có readinessProbe và maxUnavailable 0
ĐẠT  G6  không mật khẩu trong values, chart không sinh Secret
ĐẠT  G7  migration là hook trước cài/nâng, cùng ảnh với app
ĐẠT  G8  AppProject hẹp (không dấu *), không app nào dùng default
ĐẠT  G9  dev, staging tự đồng bộ (dev có prune + selfHeal); prod đồng bộ tay
ĐẠT  G10 mỗi Application trỏ đúng values và namespace của mình, project cho phép
ĐIỂM CỬA KIỂM: 10/10</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Deployment, Job; argo-cd: Automated Sync, Helm
ỔN  1. Nửa đêm có commit trộn vào main
    prod chỉ báo OutOfSync, chờ người bấm đồng bộ
ỔN  2. Có người gõ kubectl scale ở dev
    selfHeal đưa số bản sao về đúng Git
ỔN  3. Một ảnh khác bị đẩy đè lên cùng tag
    prod trỏ digest: nội dung không đổi được
ỔN  4. Chỉ đổi logLevel rồi đồng bộ
    mẫu Pod đổi: Deployment thay Pod, cấu hình mới có hiệu lực
ỔN  5. Bản mới khởi động được nhưng không phục vụ (prod)
    còn 3/3 Pod cũ phục vụ (có readinessProbe)
ỔN  6. Lần phát hành thứ hai, ảnh của Job migration đổi
    Job hook được xoá bản cũ rồi tạo lại trước khi cập nhật app
ỔN  7. Mở prod xem nó đang chạy cấu hình nào
    app-prod.yaml đọc values-prod.yaml: APP_ENV=prod, 3 bản sao
SỰ CỐ CÒN HỞ: 0/7</div>
<div class="out">tools/promote.mjs của thư mục solution
ĐẠT  T1  dev -&gt; staging chỉ đổi digest và sourceSha | thấy: mã 0, 0 dòng khác mong đợi
ĐẠT  T2  từ chối nhảy cóc dev -&gt; prod | thấy: mã 1, prod giữ nguyên
ĐẠT  T3  từ chối khi nguồn không có digest hợp lệ | thấy: mã 1, staging giữ nguyên
ĐẠT  T4  chạy lại lần hai không đổi gì, vẫn mã 0 | thấy: mã 0: nothing to promote: staging already runs this digest
THĂNG CẤP: 4/4</div>
<p>Đọc lại mọi tệp và xem chart dựng ra gì cho từng môi trường:</p>
<div class="out">argocd/project.yaml  AppProject/labflow-lab7
argocd/app-dev.yaml  Application/labflow-lab7-dev
argocd/app-staging.yaml  Application/labflow-lab7-staging
argocd/app-prod.yaml  Application/labflow-lab7-prod
values-dev.yaml  ConfigMap/labflow-env, Service/labflow-api, Deployment/labflow-api, Job/labflow-migrate
  image=busybox@sha256:ab0fbae91609...  replicas=1
values-staging.yaml  ConfigMap/labflow-env, Service/labflow-api, Deployment/labflow-api, Job/labflow-migrate
  image=busybox@sha256:94ca5694fabf...  replicas=2
values-prod.yaml  ConfigMap/labflow-env, Service/labflow-api, Deployment/labflow-api, Job/labflow-migrate
  image=busybox@sha256:94ca5694fabf...  replicas=3</div>
<p><strong>Quay lui bằng Git thật.</strong> Chương trình chép lời giải vào <code>tmp/</code>, thăng cấp hai bậc, rồi <code>git revert</code> commit cuối.</p>
<p><code>chay/k8s-7-5-lab/04-quay-lui.mjs</code></p>
<pre><code class="language-javascript">// node chay/k8s-7-5-lab/04-quay-lui.mjs &lt;dir&gt;  — git thật + helm thật: thăng cấp, rồi quay lui bằng git revert
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { render, container } from './hz.mjs';

const dir = process.argv[2];
const repo = 'tmp/k8s-7-5-git';
const chart = &#96;&#36;{repo}/chart/labflow-api&#96;;
fs.rmSync(repo, { recursive: true, force: true });
fs.cpSync(dir, repo, { recursive: true });

const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } }).trim();
const promote = (from, to) =&gt; console.log(execFileSync('node', [&#96;&#36;{dir}/tools/promote.mjs&#96;, chart, from, to], { encoding: 'utf8' }).trim());
const commit = (msg) =&gt; { git('add', '-A'); git('commit', '-qm', msg); };
const show = (label) =&gt; {
  const row = ['dev', 'staging', 'prod'].map((e) =&gt; &#96;&#36;{e}=&#36;{container(render(chart, &#96;values-&#36;{e}.yaml&#96;)).image.split(':')[1].slice(0, 8)}&#96;);
  console.log(&#96;&#36;{label.padEnd(26)} &#36;{row.join('  ')}&#96;);
};

git('init', '-q', '-b', 'main');
commit('baseline');
show('1. ban đầu');
promote('dev', 'staging');
commit('promote dev -&gt; staging');
promote('staging', 'prod');
commit('promote staging -&gt; prod');
show('2. sau hai lần thăng cấp');
git('revert', '--no-edit', 'HEAD');
show('3. git revert HEAD');
console.log('tệp đổi trong commit revert: ' + git('show', '--name-only', '--format=', 'HEAD'));
console.log('số commit trong lịch sử: ' + git('rev-list', '--count', 'HEAD'));</code></pre>
<pre><code class="language-bash">node chay/k8s-7-5-lab/04-quay-lui.mjs chay/k8s-7-5-lab/solution</code></pre>
<div class="out">1. ban đầu                 dev=ab0fbae9  staging=94ca5694  prod=94ca5694
promoted dev -&gt; staging: ab0fbae91609 (commit 5982b5b)
promoted staging -&gt; prod: ab0fbae91609 (commit 5982b5b)
2. sau hai lần thăng cấp   dev=ab0fbae9  staging=ab0fbae9  prod=ab0fbae9
3. git revert HEAD         dev=ab0fbae9  staging=ab0fbae9  prod=94ca5694
tệp đổi trong commit revert: chart/labflow-api/values-prod.yaml
số commit trong lịch sử: 4</div>
<p>Đọc kết quả: chỉ prod trở về bản cũ. dev và staging giữ bản mới, nên bạn còn chỗ để điều tra. Lịch sử không bị viết lại: commit thứ tư ghi rõ đã quay lui. Chương trình dừng ở kho Git; việc cụm đổi theo là của Argo CD ở diễn tập C.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ghi digest vào dev</span><span class="lz-d">CI hoặc bạn, kèm sourceSha.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">promote dev → staging</span><span class="lz-d">Hai dòng đổi trong một PR.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">promote staging → prod</span><span class="lz-d">PR khác, người khác duyệt.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đồng bộ tay</span><span class="lz-d">Job PreSync, rồi Deployment cuộn.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Hỏng thì revert</span><span class="lz-d">Đồng bộ lại; dữ liệu đã đổi thì không tự quay về.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cửa kiểm 10/10 là phát hành an toàn.</strong> Sửa digest trong <code>values-prod.yaml</code> thành 64 số 0 rồi chạy lại: vẫn 10/10 và 0/7, dù không có ảnh nào như thế. Cửa kiểm chỉ đọc chữ, nó không hỏi kho ảnh và không biết bản đó đã qua staging chưa. Cách tránh: thêm chốt thăng cấp theo lịch sử Git, chạy thử ảnh trước khi đẩy, và sau đồng bộ phải so <code>/version</code>.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chép lời giải (thư mục <code>solution</code> đã tạo ở mục ✅, hoặc <code>myfix</code> đã đạt) thành <code>chay/k8s-7-5-lab/thu</code>. Trong <code>thu/chart/labflow-api/templates/deployment.yaml</code> xoá hai dòng <code>annotations:</code> và <code>checksum/config:</code>. Đoán trước, rồi chạy <code>01-cham.mjs</code> và <code>02-pha-thu.mjs</code> trên <code>thu</code>.</li><li>Trả lại như cũ, rồi xoá khối <code>readinessProbe</code> (hai dòng). Chạy lại cả hai.</li><li>Trả lại. Thêm dòng <code>automated: {}</code> ngay dưới <code>syncPolicy:</code> trong <code>thu/argocd/app-prod.yaml</code>.</li><li>Trong <code>thu/tools/promote.mjs</code> xoá câu <code>if</code> kiểm <code>CHAIN</code> (kèm dòng <code>fail</code> của nó), chạy <code>03-thang-cap.mjs</code>.</li></ol><p><strong>Đạt khi:</strong> bước 1 in <code>ĐIỂM CỬA KIỂM: 9/10</code> (G4 HỎNG) và sự cố 4 HỞ; bước 2 G5 HỎNG và sự cố 5 báo <code>còn 0/3 Pod cũ phục vụ</code>; bước 3 G9 HỎNG và sự cố 1 HỞ; bước 4 in <code>THĂNG CẤP: 3/4</code> với T2 HỎNG.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Chart (gói cài)</span><span class="v">Khuôn manifest kèm giá trị mặc định.</span></div><div class="kv"><span class="k">Values schema (lược đồ giá trị)</span><span class="v">Luật để Helm từ chối values sai.</span></div><div class="kv"><span class="k">Hook (móc chạy theo giai đoạn)</span><span class="v">Đối tượng được chạy trước hoặc sau khi cài, nâng.</span></div><div class="kv"><span class="k">AppProject (dự án của Argo CD)</span><span class="v">Hàng rào: đọc kho nào, đưa vào đâu.</span></div><div class="kv"><span class="k">selfHeal / prune (tự chữa / tỉa)</span><span class="v">Sửa lại thay đổi tay / xoá thứ đã bỏ khỏi Git.</span></div><div class="kv"><span class="k">Digest (mã băm nội dung)</span><span class="v">Định danh ảnh không đổi được.</span></div><div class="kv"><span class="k">Promotion (thăng cấp)</span><span class="v">Đưa đúng bản đã thử lên môi trường kế tiếp.</span></div><div class="kv"><span class="k">Idempotent (chạy lại không đổi kết quả)</span><span class="v">Tính chất migration cần có khi bị chạy nhiều lần.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Chấm chart bằng thứ nó dựng ra cho từng môi trường, không bằng cách nhìn khuôn.</li><li>Ảnh ghim digest, mật khẩu ở ngoài Git, values sai bị lược đồ chặn.</li><li>Migration là hook và phải chạy lại được an toàn.</li><li>Thăng cấp chỉ chép digest và mã commit, đi đúng một bậc.</li><li>Có Argo CD thì quay lui bằng Git; dữ liệu đã đổi không tự quay về.</li><li>Cửa kiểm xanh chưa phải bằng chứng; diễn tập hỏng mới là bằng chứng.</li></ul>
<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Documentation</span><span class="lc-sub">Tra hàm khuôn, lược đồ values, hook và các lệnh upgrade, rollback.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/helm/" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Helm</span><span class="lc-sub">Argo CD dựng chart thế nào, hook Helm đổi thành pha nào, tên release lấy từ đâu.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automated Sync Policy</span><span class="lc-sub">automated, prune, selfHeal và những lúc nó không tự thử lại.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Deployments — kubernetes.io</span><span class="lc-sub">maxSurge, maxUnavailable và cách một lần cuộn bị kẹt.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục bài kể sự cố thật; đọc để thêm dòng phá thử cho đề tài của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "k8s-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về Helm, GitOps với Argo CD, CI/CD vào cụm và thăng cấp giữa các môi trường.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Chapter 7 Quiz</span>
<h2>A safe release means you know what is requested, who applies it and what proves it works</h2>
<p class="lead">Eight situations on Helm (the package manager for Kubernetes), GitOps (Git as the source of truth), CI/CD (automated build and delivery) into a cluster, and promotion between environments, in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Lesson 8.1 — RBAC and service accounts</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>what is written down</em> (values, manifest, Git commit), <em>who applies it</em> (you, Helm, CI or Argo CD, the in-cluster controller that follows Git), and <em>what that check really proves</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can say where each value of a Helm release (one named installation) comes from, both at install and at upgrade.</li>
<li>I can predict whether a change in a chart (installable package) will replace the running Pods.</li>
<li>I can tell apart what automated, prune and selfHeal do, and roll back an application that Argo CD manages.</li>
<li>I can put the objects of one sync in order, using phases and waves.</li>
<li>I can explain tag against digest (content hash of an image), and judge how much a leaked CI key could do.</li>
<li>I can say what changes in dev, staging and prod after a given pull request, and what each gate does not prove.</li>
</ul>

<h3>Chapter 7 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 7.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">Helm charts</a></span><span class="lz-d">Templates, values, releases, hooks. Questions 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps with Argo CD</a></span><span class="lz-d">Compare, sync, order, roll back. Questions 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">CI/CD into a cluster</a></span><span class="lz-d">Image identity, who holds the keys. Questions 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">Environments and promotion</a></span><span class="lz-d">One image going up step by step, with gates. Questions 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-5-lab">Lab 7 and project milestone 7</a></span><span class="lz-d">Put all four together, break it, roll it back.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Outside: Git, CI, your machine</span><span class="lz-v">Review happens here. Helm renders (fills in) templates here; CI builds images and writes the config repo.</span></div>
<div class="lz-layer"><span class="lz-k">Argo CD (inside the cluster)</span><span class="lz-v">Reads Git, builds the manifests, compares them with the cluster and syncs according to policy.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">The front door checks who you are and what you may write; the state store keeps the objects and Helm release records.</span></div>
<div class="lz-layer"><span class="lz-k">Controllers and scheduler</span><span class="lz-v">The Deployment controller rolls out Pods when the Pod template changes; the scheduler picks a node.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">The node agent pulls the image, sets environment variables at container start and runs the probes.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy and CoreDNS</span><span class="lz-v">Carry traffic and resolve names; they take no part in release decisions.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “it says Synced, so the release is done”.</strong> Synced (the cluster matches Git) says nothing about health. A wrong image tag can be Synced while the new Pod cannot even pull it. Look at Health too, then call the application and check which version answers.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server) and is deployed by one script run by hand; none of these tools is needed there today. The habits still apply: identify exactly which commit and image you ship, keep one deploy path, and test after deploying. On 23/09/2026 the script pushed the HEAD of push time instead of the deployed commit, and 26 commits that had not been deployed reached GitHub. Argo CD pays off once there is a cluster, several people releasing and several environments.</p>
</div>

<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm Documentation</span><span class="lc-sub">Review values, upgrades and templates (questions 1–2).</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD Documentation</span><span class="lc-sub">Review automated sync, phases and waves (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — RBAC Authorization</span><span class="lc-sub">Review Roles and bindings (question 6).</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize</span><span class="lc-sub">Review base and overlays (question 7).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra Chương 7</span>
<h2>Phát hành an toàn là biết mình đang đòi gì, ai đem áp và cái gì chứng minh nó chạy</h2>
<p class="lead">Tám tình huống về Helm (trình quản lý gói của Kubernetes), GitOps (lấy Git làm nguồn sự thật), CI/CD (tự động dựng và đưa bản mới) vào cụm, và thăng cấp giữa các môi trường, theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Bài 8.1 — RBAC và service account</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>cái gì đang được ghi</em> (values tức giá trị điền vào, manifest tức tệp khai báo, commit trong Git), <em>ai đem áp</em> (bạn, Helm, CI hay Argo CD là bộ điều khiển trong cụm chạy theo Git), và <em>phép kiểm đó thật sự chứng minh được gì</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được mỗi giá trị của một release (bản cài có tên) trong Helm đến từ đâu, cả lúc cài lẫn lúc nâng cấp.</li>
<li>Tôi đoán được một thay đổi trong chart (gói cài) có làm Pod đang chạy bị thay hay không.</li>
<li>Tôi phân biệt được automated (tự đồng bộ), prune (tỉa), selfHeal (tự chữa), và quay lui được một app do Argo CD quản.</li>
<li>Tôi xếp được thứ tự các đối tượng trong một lần đồng bộ theo phase (pha) và wave (đợt).</li>
<li>Tôi giải thích được tag (nhãn phiên bản) khác digest (mã băm nội dung ảnh), và ước được một khoá CI bị lộ làm được tới đâu.</li>
<li>Tôi nói được sau một pull request (yêu cầu gộp thay đổi) thì dev, staging, prod đổi gì, và mỗi cổng không chứng minh được gì.</li>
</ul>

<h3>Mạch kiến thức Chương 7</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 7.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">Helm chart</a></span><span class="lz-d">Template (khuôn), values, release, hook (móc). Câu 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps với Argo CD</a></span><span class="lz-d">So sánh, đồng bộ, thứ tự, quay lui. Câu 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">CI/CD vào cụm</a></span><span class="lz-d">Danh tính của ảnh, ai giữ chìa khoá. Câu 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">Môi trường và thăng cấp</a></span><span class="lz-d">Một ảnh đi lên từng bậc, qua các cổng. Câu 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-5-lab">Lab 7 và Mốc dự án 7</a></span><span class="lz-d">Ghép cả bốn, phá thử, quay lui.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ngoài cụm: Git, CI, máy bạn</span><span class="lz-v">Việc duyệt xảy ra ở đây. Helm render (điền khuôn) ở đây; CI dựng ảnh và ghi vào kho cấu hình.</span></div>
<div class="lz-layer"><span class="lz-k">Argo CD (trong cụm)</span><span class="lz-v">Đọc Git, dựng manifest, so với cụm rồi đồng bộ theo chính sách.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Cửa nhận lệnh kiểm bạn là ai, được ghi gì; kho trạng thái giữ các đối tượng và sổ release của Helm.</span></div>
<div class="lz-layer"><span class="lz-k">Controller và scheduler</span><span class="lz-v">Controller của Deployment cuộn Pod khi Pod template (mẫu Pod) đổi; scheduler (bộ xếp chỗ) chọn node (máy của cụm).</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Tác nhân trên node: kéo ảnh, đặt biến môi trường lúc container khởi động, chạy probe (thăm dò sức khoẻ).</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy và CoreDNS</span><span class="lz-v">Dẫn lưu lượng và phân giải tên; không tham gia quyết định phát hành.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “báo Synced rồi, vậy là deploy xong”.</strong> Synced (cụm khớp với Git) không nói gì về sức khoẻ. Một tag ảnh gõ sai vẫn Synced trong khi Pod mới còn không kéo nổi ảnh. Hãy xem cả Health (tình trạng khoẻ), rồi gọi vào app thật và kiểm phiên bản nào đang trả lời.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Docker Compose trên một VPS (máy chủ ảo), deploy bằng một script chạy tay; hôm nay chưa cần công cụ nào trong số này. Thói quen thì vẫn dùng được: chỉ đích danh commit và ảnh mình phát hành, giữ một đường deploy duy nhất, deploy xong phải thử. Ngày 23/09/2026, script đẩy HEAD lúc đẩy thay vì commit đã deploy, khiến 26 commit chưa deploy lọt lên GitHub. Argo CD đáng dùng khi đã có cụm, nhiều người cùng phát hành và nhiều môi trường.</p>
</div>

<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Helm</span><span class="lc-sub">Ôn values, nâng cấp và template (câu 1–2).</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Argo CD</span><span class="lc-sub">Ôn tự đồng bộ, phase và wave (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — RBAC (phân quyền theo vai)</span><span class="lc-sub">Ôn Role và cách gắn quyền (câu 6).</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize</span><span class="lc-sub">Ôn base và overlay (câu 7).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A chart has replicaCount: 1 in values.yaml. Release shop was installed with -f values-prod.yaml, which sets replicaCount: 4. Today a teammate runs only: helm upgrade shop ./chart --set image.tag=2.4.1 (Helm 3, no other flag). What happens to the replica count?|||Chart (gói cài) có replicaCount: 1 trong values.yaml. Release (bản cài) shop được cài bằng -f values-prod.yaml, tệp này đặt replicaCount: 4. Hôm nay một bạn chỉ gõ: helm upgrade shop ./chart --set image.tag=2.4.1 (Helm 3, không thêm cờ nào). Số bản sao Pod ra sao?",
            "options": [
              "It stays at 4, because Helm remembers the -f file of the last run and changes only the tag|||Vẫn là 4, vì Helm nhớ tệp -f của lần trước và lần này chỉ đổi đúng cái tag",
              "It drops to 1; values are recomputed from chart defaults plus this --set, so pass -f again|||Tụt về 1; values được tính lại từ mặc định của chart cộng --set này, nên phải truyền lại -f",
              "The upgrade is refused, because the values file used at install time was not supplied|||Lệnh nâng bị từ chối, vì tệp values dùng lúc cài đã không được đưa vào lần này",
              "It stays at 4 for the running Pods, and only Pods created later follow the default of 1|||Pod đang chạy vẫn đủ 4, chỉ những Pod được tạo về sau mới theo mặc định là 1"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "When an upgrade supplies new values and no reuse flag, Helm starts again from the chart defaults and applies only what you give now, so replicaCount returns to 1. \"Helm remembers\" is the tempting one: that happens when you give no values at all, not when you give some. Pass the full values file from Git every time. The replica count belongs to the whole Deployment, not to individual Pods.|||Khi nâng cấp có đưa values mới mà không kèm cờ giữ lại, Helm tính lại từ mặc định của chart rồi chỉ áp thứ bạn đưa lần này, nên replicaCount về 1. Phương án hấp dẫn nhất là “Helm nhớ”: điều đó đúng khi bạn không đưa values nào, không đúng khi đã đưa một phần. Lần nào cũng truyền đủ tệp values lấy từ Git. Số bản sao là của cả Deployment, không gắn riêng từng Pod."
          },
          {
            "question": "In your own chart the Deployment reads a ConfigMap (settings object) through envFrom, and the ConfigMap name is fixed. You change only config.logLevel in values and run helm upgrade with the full values. It succeeds and the ConfigMap shows debug, but the app still logs at warn. What is the lasting fix?|||Trong chart của bạn, Deployment đọc một ConfigMap (đối tượng chứa cấu hình) qua envFrom (nạp thành biến môi trường), tên ConfigMap cố định. Bạn chỉ đổi config.logLevel trong values rồi helm upgrade với đủ tệp values. Lệnh thành công, ConfigMap đã ghi debug, nhưng app vẫn log mức warn. Cách sửa dứt điểm là gì?",
            "options": [
              "Uninstall the release and install it again, so that Helm throws away its cached templates|||Gỡ release rồi cài lại, để Helm bỏ các template (khuôn) mà nó đang lưu đệm",
              "Wait a few minutes, since kubelet refreshes the environment variables of running containers|||Chờ vài phút, vì kubelet sẽ cập nhật biến môi trường của container đang chạy",
              "Add readinessProbe to the container, so that Kubernetes reloads the configuration in place|||Thêm readinessProbe cho container, để Kubernetes nạp lại cấu hình ngay tại chỗ",
              "Put a checksum of the rendered ConfigMap into an annotation of the Pod template|||Ghi mã băm của ConfigMap đã dựng vào annotation (ghi chú) của Pod template"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A Deployment rolls out only when its Pod template changes, and here it did not. A checksum/config annotation changes whenever the configuration changes, so new Pods are created. Waiting is the tempting one: mounted ConfigMap files can be refreshed, but environment variables are set when the container starts. A readiness probe only asks whether the Pod can take traffic.|||Deployment chỉ cuộn Pod khi Pod template (mẫu Pod) đổi, mà ở đây mẫu không đổi. Annotation checksum/config đổi mỗi khi cấu hình đổi, nên Pod mới được tạo. Phương án hấp dẫn nhất là ngồi chờ: tệp ConfigMap gắn dạng volume có thể được cập nhật, còn biến môi trường chỉ được đặt lúc container khởi động. Readiness probe chỉ hỏi Pod đã nhận khách được chưa."
          },
          {
            "question": "Argo CD Application shop-dev has automated: { prune: true, selfHeal: true }. A bad image tag was merged into the config repo. On call, you run kubectl rollout undo; the Pods go back, then moments later the broken version returns. What should you do?|||Application (phiếu khai app) shop-dev của Argo CD có automated: { prune: true, selfHeal: true }. Một tag ảnh hỏng đã được merge vào kho cấu hình. Đang trực, bạn gõ kubectl rollout undo; Pod quay về bản cũ, rồi lát sau bản hỏng lại hiện ra. Nên làm gì?",
            "options": [
              "Revert the bad commit in the config repo and let Argo CD sync the reverted content|||git revert commit hỏng trong kho cấu hình rồi để Argo CD đồng bộ nội dung đã đảo",
              "Run rollout undo again with --to-revision, so that Argo CD accepts the older revision|||Gõ lại rollout undo kèm --to-revision, để Argo CD chấp nhận bản cũ hơn đó",
              "Set prune: false on the Application, so that Argo CD stops overwriting your undo|||Đặt prune: false cho Application, để Argo CD thôi ghi đè lên lần undo của bạn",
              "Press rollback in Argo CD at once, which works while automated sync is still on|||Bấm rollback trong Argo CD ngay, thao tác này chạy được khi tự đồng bộ vẫn bật"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "selfHeal (repairing manual changes) makes the cluster match Git again, and Git still asks for the bad tag. git revert changes what Git asks for. The prune option is tempting but only controls deleting objects that left Git; it does not protect a manual change. Argo CD rollback is refused while automated sync is on, and another rollout undo is overwritten the same way.|||selfHeal (tự chữa chỗ bị sửa tay) đưa cụm về đúng Git, mà Git vẫn đòi tag hỏng. git revert đổi chính điều Git đang đòi. Phương án prune nghe hấp dẫn nhưng nó chỉ quyết việc xoá đối tượng đã rời Git, không che chở thay đổi tay. Rollback của Argo CD bị từ chối khi tự đồng bộ đang bật, còn rollout undo lần nữa cũng bị ghi đè y như vậy."
          },
          {
            "question": "First deploy into an empty namespace with Argo CD. ConfigMap shop-settings has sync-wave \"-5\" and no hook. Job shop-migrate has hook PreSync and reads that ConfigMap with envFrom (not optional). No wave is set on the Job. What happens?|||Lần deploy đầu bằng Argo CD vào một namespace trống. ConfigMap shop-settings có sync-wave (đợt thứ tự) \"-5\", không phải hook. Job shop-migrate là hook (móc) PreSync và đọc ConfigMap đó bằng envFrom (không đặt optional). Job không ghi wave. Chuyện gì xảy ra?",
            "options": [
              "The ConfigMap is created first because -5 is below 0, and the migration then runs normally|||ConfigMap được tạo trước vì -5 nhỏ hơn 0, sau đó migration chạy bình thường",
              "The Job is skipped on the first install, and the Deployment is applied without a migration|||Job bị bỏ qua ở lần cài đầu, Deployment được áp mà không chạy migration",
              "The Job cannot start: PreSync comes before Sync, so the ConfigMap does not exist yet|||Job không khởi động được: PreSync đi trước Sync nên ConfigMap chưa hề tồn tại",
              "Argo CD reads the envFrom reference and moves the ConfigMap ahead of the Job by itself|||Argo CD đọc tham chiếu envFrom và tự đưa ConfigMap lên đứng trước Job"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Order is decided by phase first and by wave only within a phase. The Job is in PreSync, the ConfigMap in Sync, so wave -5 does not help. The Pod waits for a ConfigMap that is not there, and the Sync phase does not begin. Comparing -5 with 0 is the tempting mistake. Give the migration its input before PreSync, or put that input in PreSync with an earlier wave.|||Thứ tự được quyết bởi pha (phase) trước, wave chỉ xếp bên trong một pha. Job ở pha PreSync, ConfigMap ở pha Sync, nên wave -5 không giúp. Pod của Job đứng chờ một ConfigMap chưa có, và pha Sync không bắt đầu. Hiểu nhầm hấp dẫn nhất là đem -5 so với 0. Hãy cấp đầu vào cho migration từ trước PreSync, hoặc đưa đầu vào đó vào PreSync với wave sớm hơn."
          },
          {
            "question": "A Deployment uses ghcr.io/your-team/shop-api:stable and was created without imagePullPolicy. CI rebuilds and pushes the same tag. Git does not change and Argo CD shows Synced. Later one Pod is recreated on a new node and behaves differently from the others. What do you change?|||Một Deployment dùng ghcr.io/your-team/shop-api:stable và lúc tạo không ghi imagePullPolicy (khi nào kéo ảnh). CI dựng lại và đẩy đè đúng tag đó. Git không đổi, Argo CD báo Synced. Về sau một Pod được tạo lại trên node mới và chạy khác hẳn các Pod còn lại. Bạn đổi điều gì?",
            "options": [
              "Turn on selfHeal, so that Argo CD notices the new image in the registry and rolls it out|||Bật selfHeal, để Argo CD nhận ra ảnh mới trong kho ảnh và tự cuộn bản đó lên",
              "Delete all the Pods, so that every node is forced to download the newest stable image|||Xoá hết Pod, để node nào cũng buộc phải tải lại ảnh stable mới nhất về",
              "Raise the replica count, so that most Pods land on nodes that pull the newer build|||Tăng số bản sao, để phần lớn Pod rơi vào node kéo được mẻ dựng mới hơn",
              "Write the digest of each build into Git, so that each release changes the manifest|||Ghi digest (mã băm) của mỗi mẻ dựng vào Git, để bản mới nào cũng đổi manifest"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The tag moved. With a tag other than latest the default policy is IfNotPresent, so a node that already has an image under that name keeps it, while a new node downloads the new content. A digest names exactly one content, and changing it in Git starts a normal rollout. Deleting the Pods is tempting, but nodes with a cached copy still reuse it. selfHeal compares Git with the cluster, and neither mentions the new content.|||Tag đã bị trỏ sang nội dung khác. Với tag không phải latest, chính sách mặc định là IfNotPresent: node đã có ảnh mang tên đó thì dùng lại, còn node mới tải nội dung mới. Digest chỉ đúng một nội dung, và đổi digest trong Git sẽ khởi động một rollout bình thường. Xoá Pod nghe hấp dẫn nhưng node còn bản lưu vẫn dùng lại nó. selfHeal so Git với cụm, mà cả hai đều không nói gì về nội dung mới."
          },
          {
            "question": "A CI key is bound to a Role in namespace shop: apiGroups [\"apps\"], resources [\"deployments\"], verbs get, list, watch, patch. Nothing else. A teammate says: \"If it leaks, our Secrets in shop are safe, there is no get secrets.\" Is that right?|||Khoá của CI được gắn một Role (danh sách quyền) trong namespace shop: apiGroups [\"apps\"], resources [\"deployments\"], verbs get, list, watch, patch. Không còn gì khác. Một bạn nói: “Khoá có lộ thì Secret trong shop vẫn an toàn, vì không có quyền get secrets.” Đúng không?",
            "options": [
              "No: patching the Pod template can run an attacker image that receives a Secret and sends it out|||Sai: sửa được mẫu Pod là chạy được ảnh của kẻ xấu, nạp Secret vào rồi gửi ra ngoài",
              "Yes: RBAC checks the secrets permission again when a patched Pod tries to use a Secret|||Đúng: RBAC kiểm lại quyền trên secrets khi Pod vừa bị sửa tìm cách dùng một Secret",
              "Yes: a Role only covers one namespace, so nothing sensitive in it can be reached this way|||Đúng: Role chỉ có hiệu lực trong một namespace nên không với tới được thứ gì nhạy cảm",
              "No, but only because Secrets are base64; encrypting etcd would close this path completely|||Sai, nhưng chỉ vì Secret là base64; mã hoá etcd (kho của cụm) là bịt kín đường này"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Permission to change a workload implies access to what that workload can use. Changing the Pod template can start another image with a Secret of the same namespace as environment variables or files. The RBAC option is tempting, but RBAC judges the request that patches the Deployment, not what the container later reads. Encryption at rest protects stored data, not a Secret handed to a running Pod. Keep the key secret and separate namespaces by trust.|||Quyền sửa workload (thứ đang chạy) ngầm kéo theo quyền chạm vào những gì workload dùng được. Sửa mẫu Pod là khởi động được một ảnh khác, nạp Secret cùng namespace thành biến môi trường hoặc tệp. Phương án RBAC nghe hấp dẫn, nhưng RBAC chỉ xét yêu cầu sửa Deployment, không xét container đọc gì sau đó. Mã hoá khi lưu bảo vệ dữ liệu nằm trong kho, không che Secret đã giao cho Pod đang chạy. Giữ khoá này như bí mật và tách namespace theo mức tin cậy."
          },
          {
            "question": "One config repo: base/ plus overlays dev, staging, prod. No overlay overrides memory. dev and staging auto-sync; prod is synced by hand. A merged pull request changes only base: requests.memory 64Mi to 256Mi. What is the effect?|||Một kho cấu hình gồm base/ (phần chung) và ba overlay (lớp phủ) dev, staging, prod. Không overlay nào ghi đè bộ nhớ. dev và staging tự đồng bộ; prod đồng bộ tay. Một pull request đã merge chỉ sửa base: requests.memory từ 64Mi lên 256Mi. Hệ quả là gì?",
            "options": [
              "Only dev changes now; the promotion script carries the new base value up one step at a time|||Chỉ dev đổi ngay; script thăng cấp sẽ mang giá trị base mới lên từng bậc một",
              "All three environments roll out the new value right after the merge, prod included|||Cả ba môi trường cuộn giá trị mới ngay sau khi merge, tính cả prod",
              "All three renders change: dev and staging apply it, and prod waits as OutOfSync for a sync|||Cả ba bản dựng đổi: dev và staging áp luôn, prod thành OutOfSync chờ người đồng bộ",
              "Nothing changes anywhere until each overlay is also edited to accept the new base value|||Chưa nơi nào đổi cho tới khi từng overlay cũng được sửa để nhận giá trị base mới"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Every overlay reads the same base, so one edit changes all three rendered results; promotion by digest does not stage base changes. Prod has no automated sync, so it shows OutOfSync and takes the change at the next manual sync, perhaps mixed with an unrelated release. \"All roll out at once\" is tempting but ignores the manual policy. To go step by step, patch dev, then staging, then prod, and only then fold it into base.|||Overlay nào cũng đọc chung base, nên một lần sửa đổi cả ba bản dựng; thăng cấp bằng digest không chia bậc cho thay đổi ở base. Prod không tự đồng bộ nên hiện OutOfSync và sẽ nhận ở lần bấm tay kế tiếp, có thể lẫn vào một bản phát hành khác. “Cả ba cuộn ngay” nghe hấp dẫn nhưng quên chính sách đồng bộ tay. Muốn đi từng bậc: vá ở dev, rồi staging, rồi prod, cuối cùng mới gộp vào base."
          },
          {
            "question": "Build 57 was promoted to staging, crashed, and the staging commit was reverted. Next week a pull request puts its digest into prod. The check \"this digest is in the main-branch history of staging\" passes. What is the correct conclusion?|||Bản dựng 57 được thăng cấp lên staging, chạy là chết, và commit của staging đã bị revert. Tuần sau một pull request đưa digest của nó vào prod. Chốt kiểm “digest này có trong lịch sử nhánh chính của staging” báo đạt. Kết luận đúng là gì?",
            "options": [
              "The check is broken: a git revert removes the digest from history, so it should not be found|||Chốt bị lỗi: git revert xoá digest khỏi lịch sử, đáng lẽ không thể tìm thấy nó",
              "The check only proves it was once requested there; healthy-run evidence is a separate gate|||Chốt chỉ chứng minh từng yêu cầu chạy ở đó; bằng chứng chạy khoẻ là cổng riêng",
              "Reverts should be replaced by git reset --hard with a forced push, to erase the bad digest|||Nên thay revert bằng git reset --hard rồi đẩy ép, để xoá sạch digest hỏng",
              "It is safe to merge, because Argo CD refuses to sync a digest that staging has reverted|||Merge được, vì Argo CD sẽ từ chối đồng bộ digest mà staging đã revert"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "git revert adds a new commit and keeps the old one, so the digest is still in staging history. The check answers \"was it ever asked for there?\", not \"did it run well?\". Require evidence such as a successful rollout, a smoke test and a sign-off, and have the reviewer read the history. Calling the check broken is tempting, but it does what it was written to do. A forced push destroys the record, and Argo CD does not compare environments.|||git revert thêm commit mới và giữ nguyên commit cũ, nên digest vẫn nằm trong lịch sử staging. Chốt trả lời câu “đã từng được yêu cầu chạy ở đó chưa?”, không trả lời “chạy có ổn không?”. Phải đòi thêm bằng chứng: rollout thành công, smoke test (thử nhanh), chữ ký xác nhận, và người duyệt đọc lịch sử. Gọi chốt là lỗi nghe hấp dẫn, nhưng nó làm đúng điều được viết. Đẩy ép làm mất dấu vết, còn Argo CD không so môi trường này với môi trường kia."
          }
        ]
      },
    },
  ],
};
