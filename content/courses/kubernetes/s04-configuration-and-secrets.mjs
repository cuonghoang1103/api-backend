/**
 * kubernetes — Chapter 4 — Configuration and secrets / Chương 4 — Cấu hình và bí mật
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T14:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 4 — Configuration and secrets|||Chương 4 — Cấu hình và bí mật",
  description: "ConfigMap, Secret, và bí mật thật sự an toàn.",
  lessons: [
    {
      title: "4.1 — ConfigMaps|||4.1 — ConfigMap",
      slug: "k8s-4-1-configmap",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa cấu hình vào Pod bằng biến môi trường và tệp, hiểu ai nhận giá trị mới khi ConfigMap đổi, và cập nhật có đường quay lui.",
      content: `${SL('k8s-04-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · ConfigMap</span>
<h2>You can change configuration without rebuilding the image, but a running container may not see the new value</h2>
<p class="lead">How does a single image serve both dev and production? And why does the app keep using the old value after you edited the ConfigMap? After this lesson you can feed configuration into a Pod as environment variables and as files, predict who receives a new value, and pick a safe way to update it.</p>
<p>The lesson needs the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. You can still learn without a cluster: the programs run on Node 22 or newer (run <code>npm install js-yaml@4</code>; program 01 also needs <code>kubectl</code>). Words used throughout: <strong>configuration</strong> is whatever differs between the places that run the same app; a <strong>manifest</strong> is a YAML file describing an object you want the cluster to have; to <strong>mount</strong> is to attach a data source to a directory inside a container. The programs print their messages in Vietnamese; the text around each output explains it.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy VPS 4.1 — Configuration lives outside the artifact</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-4-bien-profile">Docker 9.4 — Variables, .env and profiles</a>: build the image once, inject configuration at run time. <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> showed that a ConfigMap is the bigger sibling of <code>.env</code> and <code>environment:</code>. This lesson does not repeat that; it covers the Kubernetes rules.</p></div>

<h3>1. A ConfigMap is the menu pinned on the wall, not something the cook memorised</h3>
<p><strong>Analogy:</strong> a restaurant chain uses the same recipe in every branch (the container image). Prices and opening hours differ per branch, so they are printed on a sheet pinned to the wall. Changing a price means replacing the sheet, not retraining the cook.</p>
<p>A <strong>ConfigMap</strong> is a Kubernetes object holding non-secret <strong>key – value</strong> pairs (name – content). A Pod only names the ConfigMap it needs. The same Deployment manifest reads the dev ConfigMap in the dev namespace and the prod ConfigMap in the prod namespace.</p>
<p><strong>Real situation:</strong> cuongthai.com keeps a “task → AI model” table that can be changed through environment variables without touching code. On Kubernetes that table is a natural ConfigMap candidate. The AI API keys are not: they belong in a Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you</span><span class="lz-t">write YAML in Git</span><span class="lz-d">A ConfigMap is a text file you can review like code.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">validates and accepts</span><span class="lz-d">The only door for reading and writing cluster objects.</span></div>
<div class="lz-step"><span class="lz-k">3 · etcd</span><span class="lz-t">stores it</span><span class="lz-d">The cluster's ledger keeps the ConfigMap.</span></div>
<div class="lz-step"><span class="lz-k">4 · kubelet</span><span class="lz-t">fetches it on the node</span><span class="lz-d">The agent on each machine reads the ConfigMaps its Pods need.</span></div>
<div class="lz-step"><span class="lz-k">5 · container</span><span class="lz-t">gets env or files</span><span class="lz-d">The app reads ordinary variables or files; it needs no Kubernetes knowledge.</span></div>
</div>
<p>Four limits to remember right away:</p>
<ul>
<li>The data in one ConfigMap cannot exceed <strong>1 MiB</strong> (about a million bytes). It is not a place for images or datasets.</li>
<li>The Pod and the ConfigMap must be in the <strong>same namespace</strong> (a “department” inside the cluster).</li>
<li>It <strong>neither encrypts nor hides</strong> anything. Passwords and tokens do not belong here.</li>
<li>A <strong>static Pod</strong> (run by the kubelet from a file on the node, not through the API) cannot reference a ConfigMap.</li>
</ul>

<h3>2. Creating a ConfigMap: write the YAML, or let kubectl generate a skeleton</h3>
<p>This is the configuration of LabFlow mini used here. There are two ConfigMaps: one for environment variables, one for files. Save it as <code>chay/k8s-4-1-configmap/labflow-config.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-4-1
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
  namespace: bai-4-1
data:
  APP_ENV: "dev"
  LOG_LEVEL: "info"
  GREETING: "hello v1"
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-files
  namespace: bai-4-1
data:
  banner.txt: "banner v1"
  app.json: |
    {
      "labRooms": ["A101", "A102"],
      "slotMinutes": 90
    }</code></pre>
<p>Under <code>data</code>, every key has a <strong>string</strong> value. The <code>|</code> after <code>app.json:</code> means “keep the lines below as one multi-line string”. <code>binaryData</code> is for binary content, written as base64 (a way of spelling bytes with letters, not encryption). Key names may contain only letters, digits, <code>-</code>, <code>_</code> and <code>.</code>; one key cannot appear in both places.</p>
<p>Create two more files, then run <code>01-sinh.mjs</code> (code at the end). <code>labflow-config-v2.yaml</code> is a copy of the file above with <code>hello v1</code> → <code>hello v2</code> and <code>banner v1</code> → <code>banner v2</code>. <code>settings.properties</code> holds one <code>NAME=value</code> pair per line:</p>
<pre><code class="language-text"># a comment line is ignored
APP_ENV=prod
LOG_LEVEL="warn"
GREETING=hello from file</code></pre>
<p>The program re-reads every YAML file of the lesson, then calls the real <code>kubectl</code> on your machine only (<code>--dry-run=client</code>: print, send nowhere). The other four YAML files in the list appear in later sections; if you have not created them yet the program still runs, just without those lines:</p>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/01-sinh.mjs</code></pre>
<div class="out">items-demo.yaml: Pod/items-demo
labflow-api.yaml: Deployment/labflow-api
labflow-config-v2.yaml: Namespace/bai-4-1, ConfigMap/labflow-env, ConfigMap/labflow-files
labflow-config.yaml: Namespace/bai-4-1, ConfigMap/labflow-env, ConfigMap/labflow-files
labflow-env-immutable.yaml: ConfigMap/labflow-env-v2
missing-key.yaml: Pod/missing-key

$ kubectl create configmap from-literal --from-literal=BOOKING_ENABLED=false --from-literal=MAX_BOOKINGS_PER_DAY=3 --dry-run=client -o yaml
apiVersion: v1
data:
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"
kind: ConfigMap
metadata:
  name: from-literal

$ kubectl create configmap from-file --from-file=banner.txt --from-file=welcome=banner.txt --dry-run=client -o yaml
apiVersion: v1
data:
  banner.txt: |
    banner v1
  welcome: |
    banner v1
kind: ConfigMap
metadata:
  name: from-file

$ kubectl create configmap from-env-file --from-env-file=settings.properties --dry-run=client -o yaml
apiVersion: v1
data:
  APP_ENV: prod
  GREETING: hello from file
  LOG_LEVEL: '"warn"'
kind: ConfigMap
metadata:
  name: from-env-file

kiểu mà YAML đọc ra khi KHÔNG đặt nháy:
  BOOKING_ENABLED       false   boolean   ← API từ chối: data chỉ nhận chuỗi
  MAX_BOOKINGS_PER_DAY  3       number   ← API từ chối: data chỉ nhận chuỗi
  COUNTRY               VN      string</div>
<p>Read three things carefully:</p>
<ul>
<li><code>--from-file</code> uses the <em>file name</em> as the key; <code>welcome=banner.txt</code> renames the key. The content keeps its trailing newline.</li>
<li><code>--from-env-file</code> turns each line into a key and skips comment lines.</li>
<li>Look at <code>LOG_LEVEL: '"warn"'</code>: <strong>the quotes became part of the value</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — feeding the .env file you use with Compose straight into <code>--from-env-file</code>.</strong> Compose understands quotes around a value; <code>kubectl</code> keeps them, as the output shows. The app receives <code>"warn"</code> with quotes and matches no log level. Remove the quotes, and always look at <code>--dry-run=client -o yaml</code> before applying. Further reading: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-3-env-khong-phai-mot-dinh-dang">.env is not one format</a>.</p></div>
<p>The last part of the output is about types, already met in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">lesson 1.3</a>: under <code>data</code>, quote every value that looks like a number or a boolean. (The Vietnamese note says: the API rejects it, data takes strings only.)</p>

<h3>3. Environment variables: take the whole sheet, or one line</h3>
<p>An <strong>environment variable</strong> is a name – value pair the operating system hands to a process when it starts. There are two ways to take it from a ConfigMap:</p>
<table>
<thead><tr><th>Syntax</th><th>What it takes</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td><code>envFrom.configMapRef</code></td><td>Every key; variable name = key name (an optional <code>prefix</code> can be added)</td><td>The ConfigMap was written for this app</td></tr>
<tr><td><code>env[].valueFrom.configMapKeyRef</code></td><td>Exactly one key, under a name you choose</td><td>The ConfigMap is shared, or you need another name</td></tr>
</tbody>
</table>
<p>The Deployment below uses both and contains a few deliberate traps. <code>volumeMounts</code> is for section 5. The command in <code>args</code> prints one line every 10 seconds showing three ways of reading the same configuration. Save it as <code>labflow-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-4-1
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
            - 'while true; do echo "env=$GREETING | dir=$(cat /etc/labflow/banner.txt) | subPath=$(cat /opt/banner.txt)"; sleep 10; done'
          envFrom:
            - configMapRef:
                name: labflow-env
          env:
            - name: LOG_LEVEL
              value: "debug"
            - name: DB_HOST
              value: "labflow-db"
            - name: DB_PORT
              value: "5432"
            - name: DB_ADDRESS
              value: "$(DB_HOST):$(DB_PORT)"
            - name: LITERAL_TEXT
              value: "$$(DB_HOST)"
            - name: TOO_EARLY
              value: "$(DEFINED_LATER)"
            - name: DEFINED_LATER
              value: "ok"
            - name: ROOM_LIMIT
              valueFrom:
                configMapKeyRef:
                  name: labflow-env
                  key: MAX_BOOKINGS_PER_DAY
            - name: SENTRY_URL
              valueFrom:
                configMapKeyRef:
                  name: labflow-env
                  key: SENTRY_URL
                  optional: true
          volumeMounts:
            - name: files
              mountPath: /etc/labflow
              readOnly: true
            - name: files
              mountPath: /opt/banner.txt
              subPath: banner.txt
              readOnly: true
      volumes:
        - name: files
          configMap:
            name: labflow-files</code></pre>
<p><strong>Do not confuse two look-alikes inside <code>args</code>.</strong> <code>$(cat …)</code> and <code>$GREETING</code> are <strong>shell</strong> syntax: <code>sh -c</code> processes them at run time, on every loop. Kubernetes also has a <code>$(NAME)</code> syntax (explained just below), but it substitutes only when NAME is an environment variable declared for the container; anything else is left alone. No variable is called <code>cat /etc/labflow/banner.txt</code>, so that text reaches the shell exactly as you wrote it.</p>
<table>
<thead><tr><th>What you write in <code>args</code></th><th>Who substitutes</th><th>When</th></tr></thead>
<tbody>
<tr><td><code>$(LOG_LEVEL)</code> (a declared variable)</td><td>Kubernetes (the kubelet)</td><td>Once, when the container is created</td></tr>
<tr><td><code>$(cat /etc/labflow/banner.txt)</code></td><td>The shell: runs <code>cat</code> and inserts the result</td><td>Every time the shell reaches that line</td></tr>
<tr><td><code>$GREETING</code> (no parentheses)</td><td>The shell: reads its own environment variable</td><td>Every time the shell reaches that line (the value is still the one received at startup)</td></tr>
</tbody>
</table>
<p>When one name comes from several places, the higher layer of this stack wins:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · env</span><span class="lz-v">Individually declared variables. Beats everything.</span></div>
<div class="lz-layer"><span class="lz-k">2 · envFrom (later source)</span><span class="lz-v">If two sources share a key, the one listed later wins.</span></div>
<div class="lz-layer"><span class="lz-k">3 · envFrom (earlier source)</span><span class="lz-v">Overridden by the later one.</span></div>
<div class="lz-layer"><span class="lz-k">4 · ENV in the image</span><span class="lz-v">Defaults from the Dockerfile. Overridden by <code>env</code> and <code>envFrom</code>.</span></div>
</div>
<p>The <code>$(NAME)</code> syntax inside <code>value</code> inserts another variable. Two rules: within the <code>env</code> list, the referenced variable must be declared <em>above</em>; <code>$$(NAME)</code> stays as the literal text <code>$(NAME)</code>. A reference that cannot be resolved is left as it is, with no error.</p>
<p><strong><code>$(NAME)</code> also works in <code>command</code> and <code>args</code>.</strong> This suits programs that take configuration only through command-line flags. NAME may come from <code>env</code> or <code>envFrom</code>, so it can come from a ConfigMap:</p>
<pre><code class="language-yaml"># fragment of a container spec, for a real app (not part of labflow-api.yaml)
command: ["node", "server.js"]
args: ["--level=$(LOG_LEVEL)"]   # LOG_LEVEL is debug, so the process receives --level=debug</code></pre>
<p>No shell is involved here: Kubernetes itself replaces <code>$(LOG_LEVEL)</code> before running <code>node</code>. Writing <code>$LOG_LEVEL</code> (no parentheses) in this case hands the app that literal text. The substitution happens <strong>when the container is created</strong>, so after you edit the ConfigMap the arguments of the running process <strong>do not update</strong>, exactly like environment variables. To keep the literal text <code>$(NAME)</code>, write <code>$$(NAME)</code> here too.</p>
<p><code>missing-key.yaml</code> asks for a key that does not exist:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: missing-key
  namespace: bai-4-1
spec:
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      env:
        - name: SMTP_HOST
          valueFrom:
            configMapKeyRef:
              name: labflow-env
              key: SMTP_HOST</code></pre>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/02-env.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/
Bỏ qua: biến Service do kubelet tự thêm, secretRef, fieldRef.

== labflow-api.yaml
  (bỏ qua SENTRY_URL: khoá SENTRY_URL không có, optional: true)
  PATH                  /usr/bin               ảnh (ENV)
  LOG_LEVEL             debug                  env
  APP_ENV               dev                    envFrom labflow-env
  GREETING              hello v1               envFrom labflow-env
  BOOKING_ENABLED       false                  envFrom labflow-env
  MAX_BOOKINGS_PER_DAY  3                      envFrom labflow-env
  DB_HOST               labflow-db             env
  DB_PORT               5432                   env
  DB_ADDRESS            labflow-db:5432        env
  LITERAL_TEXT          $(DB_HOST)             env
  TOO_EARLY             $(DEFINED_LATER)       env
  DEFINED_LATER         ok                     env
  ROOM_LIMIT            3                      env ← labflow-env/MAX_BOOKINGS_PER_DAY
== missing-key.yaml
  LỖI: ConfigMap labflow-env không có khoá SMTP_HOST ⇒ container KHÔNG được khởi động</div>
<p>Check line by line: <code>LOG_LEVEL</code> is <code>debug</code> because the <code>env</code> entry beats both the image's <code>error</code> and the ConfigMap's <code>info</code>; <code>TOO_EARLY</code> keeps its literal text because of the wrong order; <code>SENTRY_URL</code> silently disappears thanks to <code>optional: true</code>. <code>PATH</code> and <code>LOG_LEVEL=error</code> in the image are assumptions of the simulation. The final line says the container is not started because the key is missing.</p>
<p><strong>What if something is missing?</strong> A reference to a ConfigMap or key that does not exist, without <code>optional: true</code>, means the Pod <strong>cannot start</strong>. That is good: failing loudly beats running with empty configuration. Use <code>optional</code> only when the app really has a safe default.</p>
<p><strong>Unusual key names:</strong> the API of currently supported releases allows any printable ASCII character except <code>=</code> in variable names. Older clusters were stricter: invalid keys were skipped, leaving only a warning event. Whatever the cluster, do not <code>envFrom</code> a ConfigMap that holds files: a shell cannot read a variable named <code>app.json</code>. That is why this lesson uses two ConfigMaps.</p>

<h3>4. On the Node side: every environment variable is a string</h3>
<p>Kubernetes delivers exactly the string you wrote. Interpreting it is the app's job. This bug slips through review easily because the code looks reasonable:</p>
<pre><code class="language-javascript">// Read configuration ONCE, validate it, and refuse to start when it is wrong.
export function loadConfig(env) {
  const errors = [];
  const bool = (name) =&gt; {
    if (env[name] === 'true') return true;
    if (env[name] === 'false') return false;
    errors.push(&#96;&#36;{name} phải là "true" hoặc "false", đang là &#36;{JSON.stringify(env[name])}&#96;);
  };
  const int = (name) =&gt; {
    const n = Number(env[name]);
    if (env[name]?.trim() &amp;&amp; Number.isInteger(n) &amp;&amp; n &gt; 0) return n;
    errors.push(&#96;&#36;{name} phải là số nguyên dương, đang là &#36;{JSON.stringify(env[name])}&#96;);
  };
  const config = { bookingEnabled: bool('BOOKING_ENABLED'), maxPerDay: int('MAX_BOOKINGS_PER_DAY') };
  if (errors.length) throw new Error(errors.join('&#92;n  '));
  return Object.freeze(config);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/05-doc-cau-hinh.mjs</code></pre>
<div class="out">BOOKING_ENABLED = "false" (string)
Boolean(giá trị) → true   ← "false" vẫn là chuỗi khác rỗng
"3" + 1          → "31"

đúng tệp của bài: {"bookingEnabled":false,"maxPerDay":3}
gõ nhầm giá trị: TỪ CHỐI KHỞI ĐỘNG
  BOOKING_ENABLED phải là "true" hoặc "false", đang là "False"
  MAX_BOOKINGS_PER_DAY phải là số nguyên dương, đang là "ba"</div>
<p><code>if (process.env.BOOKING_ENABLED)</code> would <em>enable</em> room booking although you wrote <code>"false"</code>. The fix: read configuration once in one place, check types, and refuse to start when it is wrong (the output shows the correct file accepted and the mistyped one rejected). On Kubernetes this fail-fast style helps a rolling update (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>), but <strong>on its own it is not enough</strong> to block a bad version. The Deployment needs a way to tell whether a new Pod is fine; section 7 shows what else to declare.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — Deployment checklist</a>: refuse to start and list every bad variable in one go.</p></div>

<h3>5. Configuration files: each key becomes a file in the mounted directory</h3>
<p>Some things do not fit in environment variables: <code>nginx.conf</code>, a multi-line JSON file, a list of lab rooms. Declare a <strong>volume</strong> (storage attached to a Pod) of type <code>configMap</code> and mount it into a directory. Every key appears as a read-only file. <code>labflow-api.yaml</code> has two kinds of mount: the whole directory <code>/etc/labflow</code>, and the single file <code>/opt/banner.txt</code> using <code>subPath</code> (only one sub-path of the volume).</p>
<p>To choose keys, change paths or set permissions, use <code>items</code> and <code>defaultMode</code>. Save as <code>items-demo.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: items-demo
  namespace: bai-4-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      volumeMounts:
        - name: files
          mountPath: /etc/labflow
          readOnly: true
  volumes:
    - name: files
      configMap:
        name: labflow-files
        defaultMode: 0440
        items:
          - key: app.json
            path: conf/app.json</code></pre>
<ul>
<li>Once <code>items</code> is present, <strong>only the listed keys</strong> appear. <code>banner.txt</code> will not exist in this Pod. Listing a key that does not exist makes volume setup fail (unless <code>optional</code>).</li>
<li><code>path</code> is relative to the mount directory, here giving <code>/etc/labflow/conf/app.json</code>.</li>
<li><code>defaultMode</code> is the Linux file permission, <code>0644</code> by default (owner reads and writes, others read). In JSON you must write the decimal number.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — mounting a ConfigMap over a directory that already exists in the image.</strong> Every file the image had there <strong>is no longer visible</strong>; only the ConfigMap files remain. Mounting at <code>/etc/nginx</code> to add one file loses the rest of the nginx configuration. Mount into a dedicated directory, or exactly the subdirectory you mean to replace.</p></div>
<p><code>subPath</code> looks like a way out, because it places a single file without hiding the directory. It has a price, shown in the next section.</p>

<h3>6. Updates: env stays put, files change after a while, subPath never changes</h3>
<table>
<thead><tr><th>How the app receives configuration</th><th>After editing the ConfigMap, what does the running container see?</th></tr></thead>
<tbody>
<tr><td><code>env</code>, <code>envFrom</code></td><td><strong>Still the old value</strong>, including <code>command</code>/<code>args</code> written with <code>$(NAME)</code>. A new container is required.</td></tr>
<tr><td>Volume mounted as a directory</td><td>Files switch to the new version <strong>after a delay</strong>. The app must re-read them.</td></tr>
<tr><td>Mounted with <code>subPath</code></td><td><strong>Never receives</strong> updates.</td></tr>
</tbody>
</table>
<p>Where does the delay come from? The kubelet does not rewrite files the moment you type <code>apply</code>. The documentation says it can take as long as <em>the kubelet sync period plus the cache propagation delay</em>; the sync period is 1 minute by default. Do not write a script that applies, waits 5 seconds and checks.</p>
<p>The kubelet does not overwrite files one by one. It writes the new set into a hidden directory, then redirects a <strong>symlink</strong> (a signpost pointing somewhere else) in a single operation:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">banner.txt (the name the app opens)</div><div class="lz-nsub">A symlink to ..data/banner.txt. It never changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">..data (the signpost)</div><div class="lz-nsub">A symlink to the current version directory. One switch moves every file to the new version together.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">hidden directory of the new version</div><div class="lz-nsub">Holds the real files. The old one is removed after the switch.</div></div></div>
</div>
<p><code>03-cap-nhat.mjs</code> rebuilds this mechanism with real files and symlinks on your machine, then runs a real Node API on ports 19900/19901 and asks “what do you see?”. It is not Kubernetes: it imitates how the kubelet swaps files, and uses a hard link (another name for the very same old file) to imitate <code>subPath</code>.</p>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/03-cap-nhat.mjs</code></pre>
<div class="out">thư mục mount lúc đầu:
  ..data -&gt; ..version_1
  ..version_1/
  app.json -&gt; ..data/app.json
  banner.txt -&gt; ..data/banner.txt

1. container vừa chạy              {"env":"hello v1","dir":"banner v1","subPath":"banner v1"}
2. ConfigMap đã đổi, chưa đồng bộ  {"env":"hello v1","dir":"banner v1","subPath":"banner v1"}
3. kubelet đã đồng bộ volume       {"env":"hello v1","dir":"banner v2","subPath":"banner v1"}
4. container mới (restart)         {"env":"hello v2","dir":"banner v2","subPath":"banner v2"}

thư mục mount sau khi đổi:
  ..data -&gt; ..version_2
  ..version_2/
  app.json -&gt; ..data/app.json
  banner.txt -&gt; ..data/banner.txt</div>
<p>The four numbered lines are the whole lesson. Line 2: the new ConfigMap exists but the container sees nothing. Line 3, after the volume sync: only <code>dir</code> changed. Line 4: only a new container brings <code>env</code> and <code>subPath</code> up to date. The <code>..version_N</code> directory names are chosen by the program; on a real node they carry a timestamp.</p>
<p><strong>A changed file does not mean a changed app.</strong> An app that reads the file once at startup keeps the old copy in memory. To reload, re-read periodically or watch the file, and <em>validate before replacing</em> the configuration in use:</p>
<pre><code class="language-javascript">import fs from 'node:fs';

const file = '/etc/labflow/app.json';
let current = JSON.parse(fs.readFileSync(file, 'utf8'));

// polls the file's metadata; follows the symlinks to the new version
fs.watchFile(file, { interval: 5000 }, () =&gt; {
  try {
    current = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error('keeping the previous config:', err.message);
  }
});</code></pre>
<p>(This snippet is not run in the lesson: <code>/etc/labflow</code> exists only inside the Pod. The “re-reading shows the new version” behaviour ran in demo 03.)</p>

<h3>7. Getting every Pod onto the new configuration in a controlled way</h3>
<p>What surprises many people: <strong>editing a ConfigMap restarts no Pod and starts no rollout</strong> (the gradual replacement of Pods). A Deployment only watches its <strong>Pod template</strong> (<code>.spec.template</code>). If the ConfigMap name in the template is unchanged, nothing has changed as far as it is concerned.</p>
<p>Worse than “still old” is <strong>half old, half new</strong>: a container that restarts by itself (crash, out of memory) gets its env from the <em>current</em> ConfigMap, while the Pod next to it keeps the old value. To detect this you have to ask <em>each Pod</em> (commands in section 9); asking through <code>deployment/…</code> reaches only one. <code>04-rollout.mjs</code> shows both. It needs one more file, <code>labflow-env-immutable.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env-v2
  namespace: bai-4-1
immutable: true
data:
  APP_ENV: "dev"
  LOG_LEVEL: "info"
  GREETING: "hello v2"
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"</code></pre>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/04-rollout.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Luật: Deployment chỉ rollout khi .spec.template đổi. Mã băm ở đây là sha256 rút gọn, KHÔNG phải pod-template-hash thật.

template đang chạy: a73feac7

sửa data của labflow-env       a73feac7  KHÔNG rollout — Pod cũ giữ env cũ
kubectl rollout restart        636a099f  CÓ rollout
gắn annotation băm nội dung    6887d9bc  CÓ rollout
đổi tên: labflow-env-v2        42b23983  CÓ rollout

sửa tại chỗ, rồi 1 trong 2 container tự khởi động lại:
  pod-A: GREETING=hello v1
  pod-B: GREETING=hello v2</div>
<p>In the output, <code>KHÔNG rollout</code> means no rollout and <code>CÓ rollout</code> means a rollout starts. Three ways to trigger one, from quickest to most solid:</p>
<table>
<thead><tr><th>Way</th><th>What it does</th><th>Rolling back</th></tr></thead>
<tbody>
<tr><td><code>kubectl rollout restart deployment/labflow-api</code></td><td>Stamps a timestamp on the Pod template and replaces Pods gradually</td><td>The configuration is still the new one; edit the ConfigMap back and restart again</td></tr>
<tr><td>Annotation holding a hash of the configuration</td><td>When configuration changes, the annotation (a note attached to an object) changes too. Helm charts often do this (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a>)</td><td>Revert in Git, then re-apply both ConfigMap and Deployment; the hash must return (or be regenerated) for the Pod template to change. If you apply by hand and the annotation stays the same, add <code>kubectl rollout restart</code></td></tr>
<tr><td>Versioned ConfigMap name: <code>labflow-env-v2</code></td><td>Create a new object and change the name in the Deployment. Kustomize automates this (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>)</td><td><code>rollout undo</code> points back to the old name, as long as the old ConfigMap still exists</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — expecting <code>kubectl rollout undo</code> to restore the configuration too.</strong> Rollout history keeps only Pod templates. If you edited <code>labflow-env</code> <em>in place</em>, the “old” Pods after an undo still read the new value that broke things. The way to avoid it: version the ConfigMap names. If you already edited in place: revert in Git, apply again, <strong>then <code>kubectl rollout restart deployment/labflow-api</code></strong>. Re-applying the old ConfigMap alone does not change the Pod template, so env and <code>subPath</code> files in running Pods keep the broken value. No separate restart is needed when the revert also changes the Pod template, as with versioned names or a regenerated hash annotation.</p></div>
<p><strong><code>immutable: true</code></strong> locks <code>data</code> and <code>binaryData</code>: they cannot be edited, the flag cannot be removed, you can only delete and recreate. You gain two things: nobody changes live configuration by accident, and the API server carries less load because kubelets do not watch for changes. Stable since Kubernetes 1.21. If you delete and recreate under the same name, replace the Pods using it too, because they still hold the mount of the deleted object.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">create labflow-env-v2</span><span class="lz-d">v1 stays intact; old Pods are untouched.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">change the name in the Deployment</span><span class="lz-d">The Pod template changes ⇒ rolling update.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">new Pods must become ready</span><span class="lz-d">With a readinessProbe that passes only on valid configuration, a broken version stalls the rollout and old Pods keep serving.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">clean up later</span><span class="lz-d">Delete v1 only when you are sure no rollback is needed.</span></div>
</div>
<p><strong>Step 3 does not come for free.</strong> The lesson's <code>labflow-api.yaml</code> declares no <code>readinessProbe</code> and no <code>minReadySeconds</code>. In that case a Pod counts as <strong>Ready</strong> and <strong>available</strong> as soon as its container is running. An app that spends two seconds reading configuration and then exits can still be counted as good for a moment, so the Deployment moves on and removes the old Pod too:</p>
<table>
<thead><tr><th>What you declare</th><th>A new Pod reads broken configuration and exits 2 seconds later</th></tr></thead>
<tbody>
<tr><td>Nothing</td><td>May be counted available during those 2 seconds ⇒ the rollout continues and old Pods are replaced</td></tr>
<tr><td><code>minReadySeconds: 20</code></td><td>It did not last 20 seconds ⇒ not counted, the rollout waits. An app that fails <em>after</em> 20 seconds still slips through</td></tr>
<tr><td><code>readinessProbe</code> that passes only after configuration is valid</td><td>Never Ready ⇒ the rollout does not continue</td></tr>
</tbody>
</table>
<p>A <code>readinessProbe</code> is a question the kubelet keeps asking the container: “can you take work yet?” (covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>). <code>minReadySeconds</code> is how many seconds a new Pod must stay Ready, with no container crashing, before it counts as available; the default is 0. An example declaring both:</p>
<pre><code class="language-yaml"># fragment of a Deployment, for an app that serves HTTP (not part of labflow-api.yaml)
spec:
  minReadySeconds: 20          # a new Pod must stay Ready this long before it counts as available
  template:
    spec:
      containers:
        - name: api
          readinessProbe:      # the app opens this endpoint only after its config check passed
            httpGet:
              path: /ready
              port: 3000</code></pre>
<p>Enough old Pods must also be kept while waiting: with <code>replicas: 2</code> and the default 25%, <code>maxUnavailable</code> rounds down to 0. A stalled rollout does not roll itself back either; you still have to fix or revert. This YAML and the cases in the table were not run in this lesson.</p>

<h3>8. Run it on your kind cluster</h3>
<p>Work from the <code>chay/k8s-4-1-configmap</code> directory.</p>
<p><strong>Step 1 — deploy and watch the three ways of reading.</strong></p>
<pre><code class="language-bash">kubectl apply -f labflow-config.yaml -f labflow-api.yaml
kubectl -n bai-4-1 rollout status deployment/labflow-api
kubectl -n bai-4-1 logs -f deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the rollout reports success; roughly every 10 seconds a log line appears with <code>env</code>, <code>dir</code> and <code>subPath</code> all showing v1. <strong>Done when:</strong> all three values are v1. Press Ctrl+C to stop following the log.</p></div>
<p><strong>Step 2 — change the ConfigMap without touching the Deployment.</strong></p>
<pre><code class="language-bash">kubectl apply -f labflow-config-v2.yaml
kubectl -n bai-4-1 get pods
kubectl -n bai-4-1 logs -f deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the two Pods keep their names and RESTARTS stays 0. After a while (possibly a couple of minutes) <code>dir</code> turns to v2 while <code>env</code> and <code>subPath</code> stay v1. <strong>Done when:</strong> one log line mixes v1 and v2 exactly like that.</p></div>
<p><strong>Step 3 — replace the Pods.</strong></p>
<pre><code class="language-bash">kubectl -n bai-4-1 rollout restart deployment/labflow-api
kubectl -n bai-4-1 rollout status deployment/labflow-api
kubectl -n bai-4-1 logs deployment/labflow-api --tail=3
kubectl -n bai-4-1 exec deployment/labflow-api -- ls -la /etc/labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pods with new names; the log shows v2 in all three places; <code>ls</code> shows <code>..data</code> as a symlink, with <code>banner.txt</code> and <code>app.json</code> pointing into <code>..data</code>. <strong>Done when:</strong> all three values are v2.</p></div>
<p><strong>Step 4 — break it, and try the lock.</strong></p>
<pre><code class="language-bash">kubectl apply -f missing-key.yaml -f items-demo.yaml
kubectl -n bai-4-1 get pods
kubectl -n bai-4-1 describe pod missing-key
kubectl -n bai-4-1 exec items-demo -- ls -lLR /etc/labflow
kubectl apply -f labflow-env-immutable.yaml
kubectl -n bai-4-1 patch configmap labflow-env-v2 --type merge -p '{"data":{"GREETING":"changed"}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>missing-key</code> Pod does not reach Running (typically <code>CreateContainerConfigError</code>) and its Events name the key <code>SMTP_HOST</code>; <code>items-demo</code> has only <code>conf/app.json</code>, readable by owner and group only; the final <code>patch</code> is rejected because the object is immutable. <strong>Done when:</strong> all three hold. Clean up: <code>kubectl delete namespace bai-4-1</code>.</p></div>

<h3>9. When configuration is wrong: look at the Pod status first</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">CreateContainerConfigError</div><div class="lz-nsub">Usually <code>env</code>/<code>envFrom</code> pointing at a missing ConfigMap or key. Read the Events in <code>describe</code>; check name, key, namespace.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Stuck in ContainerCreating</div><div class="lz-nsub">If Events say <code>FailedMount</code>: the volume points at a missing ConfigMap, or at a missing key in <code>items</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff</div><div class="lz-nsub">The container starts but the app exits, for example after failing its config check. Read <code>kubectl logs --previous</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Running but behaving as before</div><div class="lz-nsub">Compare <code>get configmap -o yaml</code> with what is in <em>each</em> Pod. Ask: env, directory or subPath? Was the Pod created before or after the edit? Does the app re-read?</div></div></div>
</div>
<pre><code class="language-bash">kubectl -n bai-4-1 get configmap labflow-env -o yaml
kubectl -n bai-4-1 exec deployment/labflow-api -- env
kubectl -n bai-4-1 exec deployment/labflow-api -- cat /etc/labflow/app.json
kubectl -n bai-4-1 get events --sort-by=.lastTimestamp</code></pre>
<p><strong>Careful: <code>exec deployment/labflow-api</code> goes into ONE Pod that kubectl picks.</strong> If two Pods hold different values (the “half old, half new” case of section 7), that command cannot reveal it. List the Pods and ask each one, replacing <code>&lt;pod-name&gt;</code> with a real name:</p>
<pre><code class="language-bash">kubectl -n bai-4-1 get pods -l app=labflow-api
# repeat for EVERY name in that list
kubectl -n bai-4-1 exec &lt;pod-name&gt; -- env
kubectl -n bai-4-1 exec &lt;pod-name&gt; -- cat /etc/labflow/app.json</code></pre>
<p>How to read it, for example: the first Pod showing <code>GREETING=hello v1</code> and the second <code>GREETING=hello v2</code> means the container in the second Pod was created after the ConfigMap edit and the one in the first Pod before it (an illustration, not real output). <code>exec env</code> shows environment variables, not what the process has loaded from files into memory.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> four viewpoints: what the API holds, what a new process in the container is given (<code>exec env</code> prints the container's env), the mounted file content, and events over time; repeat the <code>exec</code> commands by Pod name to compare Pods with each other. <strong>Done when:</strong> you have looked at every <code>labflow-api</code> Pod and can say whether they agree, and where they differ from the ConfigMap.</p></div>
<p><strong>What if someone deletes the ConfigMap while Pods are running?</strong> The cluster does not prevent the deletion. Running processes keep the env they received, so everything looks fine. At the next restart the container asks for an object that is gone and cannot start. That is a time bomb.</p>

<h3>10. Where you are inside the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Accept, validate and store ConfigMaps. Reject edits to immutable objects.</span></div>
<div class="lz-layer"><span class="lz-k">Deployment controller</span><span class="lz-v">Reacts only to Pod template changes. Does not read ConfigMap content.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Picks a node for the Pod; never touches configuration values.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">The main actor: builds env when creating containers, writes and refreshes volume files.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy, CoreDNS</span><span class="lz-v">Handle networking and names (CoreDNS itself takes its configuration from a ConfigMap).</span></div>
</div>
<p>How the kubelet learns about changes is one of its own settings; the default is <strong>watch</strong> (subscribe to object changes), with cache time-to-live or direct API requests as alternatives.</p>

<h3>11. The attacker's view, and a real incident about configuration in the wrong place</h3>
<p>A ConfigMap holds no secrets but is still a target. Whoever can <strong>read</strong> it gets a map of the system: internal addresses, feature flags, and sometimes a connection string with a password someone pasted in. Whoever can <strong>write</strong> it changes app behaviour without touching code: pointing a payment URL at their own machine, lowering checks, editing a proxy configuration file. Three defences:</p>
<ul>
<li>Grant ConfigMap write access only to roles that need it (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC, lesson 8.1</a>).</li>
<li>Every change goes through Git and a reviewer.</li>
<li>Never dump the whole <code>process.env</code> into logs to debug.</li>
</ul>
<div class="note-ct"><p><strong>A real cuongthai.com incident, 10/10/2026:</strong> tests/dev ran on a personal machine with the real R2 (image storage) keys, so test junk landed in the production bucket and 98 files had to be removed by hand; one automated run also sent a real report email outside. The fix was a sandbox for storage and email whenever the environment is not production.</p></div>
<p><strong>How far does Kubernetes help?</strong> With separate dev and prod namespaces, each with its own ConfigMaps and Secrets, a dev manifest cannot accidentally point at prod objects (a Pod can only reference its own namespace). But if you <em>copy prod values into</em> the dev ConfigMap, or run the app outside the cluster with real keys, the cluster neither knows nor stops you. Safe defaults for non-production still have to live in the code.</p>

<h3>12. For cuongthai.com: a single VPS does not need ConfigMaps yet</h3>
<p>cuongthai.com currently runs Docker Compose on one VPS. Configuration sits in an environment file on that machine; changing a value means recreating the container. Simple, sufficient, and one person can remember it all.</p>
<p>ConfigMaps pay off when at least one of these holds: several machines need the same configuration; several environments share manifests; several people change configuration and need history and permissions; or you want configuration changes to roll out gradually and be stopped midway when broken (this needs a <code>readinessProbe</code> as in section 7; it is not automatic). If none holds, do not build a cluster just to have ConfigMaps.</p>

<h3>How companies do it</h3>
<ul>
<li>ConfigMaps live in Git next to Deployments and change through pull requests. No <code>kubectl edit</code> on production: the next deployment overwrites it and nobody knows what was changed.</li>
<li>dev, staging and prod are separate namespaces or clusters; one shared base, different value layers (Kustomize or Helm).</li>
<li>A pipeline or a GitOps tool (the cluster copies from Git) applies to production. Developers are often read-only.</li>
<li>A configuration change is treated as a release: it is watched after applying and has a way back. Many incidents start in configuration, not in code.</li>
<li>The app validates configuration at startup and logs the <em>names</em> of bad variables, not sensitive values.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) “What is a ConfigMap and how does it differ from a Secret?”</strong><br>Sample: a ConfigMap holds non-secret configuration separate from the image; a Secret is for sensitive data and is treated separately, but by default it is only base64-encoded, which is not protective encryption.<br><em>Follow-up:</em> “Why not bake everything into the image?” You would rebuild per environment, and the values travel wherever the image goes.<br><em>Common mistake:</em> saying a Secret is “encrypted, therefore safe”.</p>
<p><strong>(Intern/fresher) “How can a ConfigMap reach a Pod?”</strong><br>Sample: environment variables (<code>envFrom</code>, <code>configMapKeyRef</code>), files through a volume, and using those variables in <code>command</code>/<code>args</code> with <code>$(NAME)</code> (substituted at container creation, never auto-updated); the app can also call the API, which needs permissions.<br><em>Follow-up:</em> “When do you choose files?” Multi-line configuration, or when you want changes without replacing the container.<br><em>Common mistake:</em> forgetting the same-namespace rule.</p>
<p><strong>(1–2 years) “You edited a ConfigMap and the app did not change. What do you check?”</strong><br>Sample: how the app receives it. Env needs new Pods; a mounted directory needs the kubelet sync and the app must re-read; <code>subPath</code> never changes.<br><em>Follow-up:</em> “Why can env not change?” It is handed to the process at startup.<br><em>Common mistake:</em> answering “the Deployment rolls out automatically”.</p>
<p><strong>(3+ years) “Design a safe way to change production configuration.”</strong><br>Sample: immutable ConfigMaps with versioned names, through Git; the name change triggers a rolling update; a <code>readinessProbe</code> that passes only on valid configuration blocks a bad version (just letting the app exit is not enough); revert to roll back, which changes the name in the Deployment back and so triggers a rollout.<br><em>Follow-up:</em> “What about flags that must flip within seconds?” Use a feature flag system or a validated hot-reloaded file, accepting that Pods do not switch simultaneously.<br><em>Common mistake:</em> mentioning only <code>rollout restart</code> with no way back.</p>

<h3>Full program code</h3>
<p>Keep these in the same directory as the YAML files. <code>load-config.mjs</code> is printed in section 4.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — real kubectl (client only) builds ConfigMaps; js-yaml re-reads every manifest of the lesson.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('./', import.meta.url));
const env = { ...process.env, KUBECONFIG: dir + 'no-such-kubeconfig' };
const kubectl = (...args) =&gt; {
  console.log(&#96;&#92;n$ kubectl &#36;{args.join(' ')} --dry-run=client -o yaml&#96;);
  process.stdout.write(execFileSync('kubectl', [...args, '--dry-run=client', '-o', 'yaml'], { cwd: dir, env, encoding: 'utf8' }));
};

for (const f of fs.readdirSync(dir).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(dir + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

fs.writeFileSync(dir + 'banner.txt', 'banner v1&#92;n');
kubectl('create', 'configmap', 'from-literal', '--from-literal=BOOKING_ENABLED=false', '--from-literal=MAX_BOOKINGS_PER_DAY=3');
kubectl('create', 'configmap', 'from-file', '--from-file=banner.txt', '--from-file=welcome=banner.txt');
kubectl('create', 'configmap', 'from-env-file', '--from-env-file=settings.properties');

// data values must be strings: what does YAML make of unquoted values?
const bad = 'data:&#92;n  BOOKING_ENABLED: false&#92;n  MAX_BOOKINGS_PER_DAY: 3&#92;n  COUNTRY: "VN"&#92;n';
console.log('&#92;nkiểu mà YAML đọc ra khi KHÔNG đặt nháy:');
for (const [k, v] of Object.entries(yaml.load(bad).data)) {
  console.log(&#96;  &#36;{k.padEnd(22)}&#36;{String(v).padEnd(8)}&#36;{typeof v}&#36;{typeof v === 'string' ? '' : '   ← API từ chối: data chỉ nhận chuỗi'}&#96;);
}</code></pre>
<p><strong>02-env.mjs</strong></p>
<pre><code class="language-javascript">// 02 — build the environment of the "api" container from the lesson's own YAML files.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const maps = Object.fromEntries(load('labflow-config.yaml').filter((d) =&gt; d.kind === 'ConfigMap').map((d) =&gt; [d.metadata.name, d.data]));
const imageEnv = { PATH: '/usr/bin', LOG_LEVEL: 'error' }; // assumption: values baked in with ENV

function buildEnv(container) {
  const out = new Map(Object.entries(imageEnv).map(([k, v]) =&gt; [k, [v, 'ảnh (ENV)']]));
  for (const src of container.envFrom ?? []) {
    const data = maps[src.configMapRef.name];
    if (!data &amp;&amp; !src.configMapRef.optional) throw new Error(&#96;không có ConfigMap &#36;{src.configMapRef.name}&#96;);
    for (const [k, v] of Object.entries(data ?? {})) out.set((src.prefix ?? '') + k, [v, &#96;envFrom &#36;{src.configMapRef.name}&#96;]);
  }
  // names that $(VAR) may refer to: envFrom keys + EARLIER entries of env (never the image's ENV)
  const declared = new Map([...out].filter(([, [, from]]) =&gt; from.startsWith('envFrom')).map(([k, [v]]) =&gt; [k, v]));
  const expand = (s) =&gt; s.replace(/&#92;$&#92;$|&#92;$&#92;((&#92;w+)&#92;)/g, (m, name) =&gt; (m === '$$' ? '$' : declared.get(name) ?? m));
  for (const e of container.env ?? []) {
    const ref = e.valueFrom?.configMapKeyRef;
    let value;
    if (ref) {
      value = maps[ref.name]?.[ref.key];
      if (value === undefined) {
        if (ref.optional) { console.log(&#96;  (bỏ qua &#36;{e.name}: khoá &#36;{ref.key} không có, optional: true)&#96;); continue; }
        throw new Error(&#96;ConfigMap &#36;{ref.name} không có khoá &#36;{ref.key} ⇒ container KHÔNG được khởi động&#96;);
      }
    } else value = expand(e.value ?? '');
    declared.set(e.name, value);
    out.set(e.name, [value, ref ? &#96;env ← &#36;{ref.name}/&#36;{ref.key}&#96; : 'env']);
  }
  return out;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/');
console.log('Bỏ qua: biến Service do kubelet tự thêm, secretRef, fieldRef.&#92;n');
for (const [file, kind] of [['labflow-api.yaml', 'Deployment'], ['missing-key.yaml', 'Pod']]) {
  const doc = load(file).find((d) =&gt; d.kind === kind);
  const container = (doc.spec.template?.spec ?? doc.spec).containers[0];
  console.log(&#96;== &#36;{file}&#96;);
  try {
    for (const [k, [v, from]] of buildEnv(container)) console.log(&#96;  &#36;{k.padEnd(21)} &#36;{v.padEnd(22)} &#36;{from}&#96;);
  } catch (err) {
    console.log(&#96;  LỖI: &#36;{err.message}&#96;);
  }
}</code></pre>
<p><strong>config-server.mjs</strong></p>
<pre><code class="language-javascript">// A tiny API: GET /config shows what the PROCESS sees right now.
import http from 'node:http';
import fs from 'node:fs';

const { PORT, CONFIG_DIR, SUBPATH_FILE } = process.env;
const read = (f) =&gt; fs.readFileSync(f, 'utf8').trim();

const server = http.createServer((req, res) =&gt; {
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    env: process.env.GREETING,             // fixed when the process started
    dir: read(&#96;&#36;{CONFIG_DIR}/banner.txt&#96;), // read again on every request
    subPath: read(SUBPATH_FILE),
  }));
});
server.listen(Number(PORT), '127.0.0.1', () =&gt; process.send?.('ready'));
setTimeout(() =&gt; process.exit(0), 15_000).unref();
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<p><strong>03-cap-nhat.mjs</strong> (writes temporary files to <code>tmp/k8s-4-1-volume</code>, two levels above the program directory; needs macOS or Linux, on Windows creating symlinks may require Developer Mode)</p>
<pre><code class="language-javascript">// 03 — REAL process + REAL files on this machine. Imitates how the kubelet swaps a ConfigMap volume
// (hidden timestamped directory + "..data" symlink, replaced by an atomic rename). No cluster involved.
import fs from 'node:fs';
import path from 'node:path';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = fileURLToPath(new URL('./', import.meta.url));
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(here + f, 'utf8'));
const pick = (f, name) =&gt; load(f).find((d) =&gt; d.metadata.name === name).data;
const root = path.join(here, '../../tmp/k8s-4-1-volume');
fs.rmSync(root, { recursive: true, force: true });
const vol = path.join(root, 'etc-labflow');
fs.mkdirSync(vol, { recursive: true });

let generation = 0;
function project(data) {
  const next = &#96;..version_&#36;{++generation}&#96;;
  fs.mkdirSync(path.join(vol, next));
  for (const [k, v] of Object.entries(data)) fs.writeFileSync(path.join(vol, next, k), v);
  const old = generation &gt; 1 ? fs.readlinkSync(path.join(vol, '..data')) : null;
  fs.symlinkSync(next, path.join(vol, '..data_tmp'));
  fs.renameSync(path.join(vol, '..data_tmp'), path.join(vol, '..data')); // atomic switch
  for (const k of Object.keys(data)) if (!fs.existsSync(path.join(vol, k))) fs.symlinkSync(&#96;..data/&#36;{k}&#96;, path.join(vol, k));
  if (old) fs.rmSync(path.join(vol, old), { recursive: true });
}
const tree = () =&gt; fs.readdirSync(vol).sort().map((n) =&gt; {
  const p = path.join(vol, n);
  return fs.lstatSync(p).isSymbolicLink() ? &#96;  &#36;{n} -&gt; &#36;{fs.readlinkSync(p)}&#96; : &#96;  &#36;{n}/&#96;;
}).join('&#92;n');

let child;
const subPathFile = path.join(root, 'opt-banner.txt');
async function startContainer(envData, port) {
  fs.rmSync(subPathFile, { force: true });
  // subPath pins ONE real file at container start; a hard link behaves the same way here
  fs.linkSync(fs.realpathSync(path.join(vol, 'banner.txt')), subPathFile);
  child = fork(here + 'config-server.mjs', {
    env: { ...envData, PORT: String(port), CONFIG_DIR: vol, SUBPATH_FILE: subPathFile },
  });
  await once(child, 'message');
}
const stop = async () =&gt; { const done = once(child, 'exit'); child.kill('SIGTERM'); await done; };
const show = async (label, port) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{port}/config&#96;, { headers: { connection: 'close' } });
  console.log(&#96;&#36;{label.padEnd(34)} &#36;{await r.text()}&#96;);
};

try {
  project(pick('labflow-config.yaml', 'labflow-files'));
  await startContainer(pick('labflow-config.yaml', 'labflow-env'), 19900);
  console.log('thư mục mount lúc đầu:&#92;n' + tree() + '&#92;n');
  await show('1. container vừa chạy', 19900);

  // "kubectl apply -f labflow-config-v2.yaml": API objects change, then the kubelet refreshes the volume
  const envV2 = pick('labflow-config-v2.yaml', 'labflow-env');
  await show('2. ConfigMap đã đổi, chưa đồng bộ', 19900);
  project(pick('labflow-config-v2.yaml', 'labflow-files'));
  await show('3. kubelet đã đồng bộ volume', 19900);

  await stop();
  await startContainer(envV2, 19901);
  await show('4. container mới (restart)', 19901);
  console.log('&#92;nthư mục mount sau khi đổi:&#92;n' + tree());
} finally {
  if (child &amp;&amp; child.exitCode === null) child.kill('SIGKILL');
}</code></pre>
<p><strong>04-rollout.mjs</strong></p>
<pre><code class="language-javascript">// 04 — which action changes the Pod template (and therefore starts a rollout)?
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const deploy = load('labflow-api.yaml')[0];
const cm = (f) =&gt; load(f).find((d) =&gt; d.metadata.name === 'labflow-env');
const sha = (x) =&gt; createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 8);
const clone = (x) =&gt; structuredClone(x);
const annotate = (t, k, v) =&gt; { (t.metadata.annotations ??= {})[k] = v; };

const base = deploy.spec.template;
const cases = [
  ['sửa data của labflow-env', (t) =&gt; {}],
  ['kubectl rollout restart', (t) =&gt; annotate(t, 'kubectl.kubernetes.io/restartedAt', '2026-12-08T10:00:00+07:00')],
  ['gắn annotation băm nội dung', (t) =&gt; annotate(t, 'checksum/config', sha(cm('labflow-config-v2.yaml').data))],
  ['đổi tên: labflow-env-v2', (t) =&gt; { t.spec.containers[0].envFrom[0].configMapRef.name = load('labflow-env-immutable.yaml')[0].metadata.name; }],
];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log('Luật: Deployment chỉ rollout khi .spec.template đổi. Mã băm ở đây là sha256 rút gọn, KHÔNG phải pod-template-hash thật.&#92;n');
console.log(&#96;template đang chạy: &#36;{sha(base)}&#92;n&#96;);
for (const [label, change] of cases) {
  const t = clone(base);
  change(t);
  console.log(&#96;&#36;{label.padEnd(30)} &#36;{sha(t)}  &#36;{sha(t) === sha(base) ? 'KHÔNG rollout — Pod cũ giữ env cũ' : 'CÓ rollout'}&#96;);
}

console.log('&#92;nsửa tại chỗ, rồi 1 trong 2 container tự khởi động lại:');
let live = cm('labflow-config.yaml').data;
const pods = [{ name: 'pod-A', env: live.GREETING }, { name: 'pod-B', env: live.GREETING }];
live = cm('labflow-config-v2.yaml').data;
pods[1].env = live.GREETING; // a restarted container is configured from the CURRENT ConfigMap
for (const p of pods) console.log(&#96;  &#36;{p.name}: GREETING=&#36;{p.env}&#96;);</code></pre>
<p><strong>05-doc-cau-hinh.mjs</strong></p>
<pre><code class="language-javascript">// 05 — environment variables are ALWAYS strings.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { loadConfig } from './load-config.mjs';

const data = yaml.loadAll(fs.readFileSync(new URL('labflow-config.yaml', import.meta.url), 'utf8'))
  .find((d) =&gt; d.metadata.name === 'labflow-env').data;

console.log(&#96;BOOKING_ENABLED = &#36;{JSON.stringify(data.BOOKING_ENABLED)} (&#36;{typeof data.BOOKING_ENABLED})&#96;);
console.log(&#96;Boolean(giá trị) → &#36;{Boolean(data.BOOKING_ENABLED)}   ← "false" vẫn là chuỗi khác rỗng&#96;);
console.log(&#96;"3" + 1          → &#36;{JSON.stringify(data.MAX_BOOKINGS_PER_DAY + 1)}&#92;n&#96;);

for (const [label, env] of [
  ['đúng tệp của bài', data],
  ['gõ nhầm giá trị', { ...data, BOOKING_ENABLED: 'False', MAX_BOOKINGS_PER_DAY: 'ba' }],
]) {
  try {
    console.log(&#96;&#36;{label}: &#36;{JSON.stringify(loadConfig(env))}&#96;);
  } catch (err) {
    console.log(&#96;&#36;{label}: TỪ CHỐI KHỞI ĐỘNG&#92;n  &#36;{err.message}&#96;);
  }
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>labflow-api.yaml</code>, remove the <code>optional: true</code> line of <code>SENTRY_URL</code>, run <code>02-env.mjs</code>, then restore it.</li>
<li>Add <code>prefix: CFG_</code> at the same level as <code>configMapRef</code> under <code>envFrom</code>, run <code>02-env.mjs</code> again, compare <code>LOG_LEVEL</code> with <code>CFG_LOG_LEVEL</code>, then remove it.</li>
<li>Move the <code>DEFINED_LATER</code> block above the <code>TOO_EARLY</code> block, run again, then restore it.</li>
<li>In <code>labflow-config-v2.yaml</code>, change <code>banner v2</code> to <code>banner v3</code> and predict the 4 lines of <code>03-cap-nhat.mjs</code> before running it.</li>
<li>If you have a cluster: do steps 1 to 3 of section 8.</li>
</ol>
<p><strong>Done when:</strong> step 1 prints a <code>LỖI</code> (error) line naming <code>SENTRY_URL</code>; step 2 shows <code>LOG_LEVEL</code> as <code>debug</code> and <code>CFG_LOG_LEVEL</code> as <code>info</code>; step 3 turns <code>TOO_EARLY</code> into <code>ok</code>; in step 4 line 3 has <code>dir</code> equal to <code>banner v3</code> while <code>subPath</code> stays <code>banner v1</code>. The chapter project milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">lesson 4.5</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ConfigMap</span><span class="v">An object holding non-secret key – value pairs.</span></div>
<div class="kv"><span class="k">environment variable</span><span class="v">A value handed to a process when it starts.</span></div>
<div class="kv"><span class="k">volume mount</span><span class="v">Makes the keys appear as files inside the container.</span></div>
<div class="kv"><span class="k">subPath</span><span class="v">Mounts part of a volume; does not receive ConfigMap updates.</span></div>
<div class="kv"><span class="k">rollout</span><span class="v">Gradual Pod replacement; happens only when the Pod template changes.</span></div>
<div class="kv"><span class="k">immutable</span><span class="v">Content cannot be edited, only deleted and recreated.</span></div>
<div class="kv"><span class="k">symlink</span><span class="v">A signpost file pointing to another file or directory.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A ConfigMap separates non-secret configuration from the image; <code>data</code> values are strings, at most 1 MiB.</li>
<li><code>env</code> beats <code>envFrom</code>, both beat the image's <code>ENV</code>; a missing required key stops the container from starting.</li>
<li>A directory mount hides whatever that directory already contained.</li>
<li>Env stays put, mounted files change after a while, <code>subPath</code> never changes.</li>
<li>Editing a ConfigMap starts no rollout; use restart, a hash, or versioned names.</li>
<li>If configuration must be reversible, do not edit it in place.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — ConfigMaps</span><span class="lc-sub">Definition, limits, update behaviour and immutability.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Configure a Pod to use a ConfigMap</span><span class="lc-sub">Every way to create and attach one, with worked examples.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/configuration/updating-configuration-via-a-configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Updating configuration via a ConfigMap</span><span class="lc-sub">A tutorial comparing env, volumes and immutable objects.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/inject-data-application/define-interdependent-environment-variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Dependent environment variables</span><span class="lc-sub">The rules of $(NAME) and $$.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/fs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — the fs module</span><span class="lc-sub">watchFile, watch and the caveats of each.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · ConfigMap</span>
<h2>Đổi cấu hình không cần dựng lại ảnh, nhưng container đang chạy chưa chắc thấy giá trị mới</h2>
<p class="lead">Làm sao một ảnh duy nhất chạy được cả dev lẫn production? Và vì sao bạn đã sửa ConfigMap mà app vẫn chạy theo giá trị cũ? Học xong, bạn đưa được cấu hình vào Pod bằng biến môi trường và bằng tệp, đoán đúng ai nhận giá trị mới, và chọn được cách cập nhật an toàn.</p>
<p>Bài cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chưa có cụm vẫn học được: các chương trình chạy bằng Node 22 trở lên (cần <code>npm install js-yaml@4</code>; chương trình 01 cần thêm <code>kubectl</code>). Vài chữ dùng suốt bài: <strong>cấu hình</strong> (configuration) là những gì khác nhau giữa các nơi chạy cùng một app; <strong>manifest</strong> là tệp YAML mô tả đối tượng bạn muốn cụm có; <strong>mount</strong> là gắn một kho dữ liệu vào một thư mục bên trong container.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy VPS 4.1 — Cấu hình sống ngoài tạo tác</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-4-bien-profile">Docker 9.4 — Biến, .env và profile</a>: ảnh build một lần, cấu hình đưa vào lúc chạy. <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> đã cho thấy ConfigMap là “người anh” của <code>.env</code> và <code>environment:</code>. Bài này không giảng lại, mà đi vào luật của Kubernetes.</p></div>

<h3>1. ConfigMap là tờ thực đơn dán tường, không nằm trong đầu người đầu bếp</h3>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn có một công thức nấu giống nhau ở mọi chi nhánh (ảnh container). Giá món và giờ mở cửa thì mỗi chi nhánh một khác, nên được in thành tờ dán tường. Đổi giá chỉ cần thay tờ giấy, không phải đào tạo lại đầu bếp.</p>
<p><strong>ConfigMap</strong> là một đối tượng của Kubernetes chứa các cặp <strong>khoá – giá trị</strong> (key – value, tức “tên – nội dung”) không bí mật. Pod chỉ ghi tên ConfigMap nó cần. Cùng một manifest Deployment, ở namespace dev đọc ConfigMap của dev, ở namespace prod đọc ConfigMap của prod.</p>
<p><strong>Tình huống thật:</strong> cuongthai.com có một bảng “việc → model AI” đổi được bằng biến môi trường mà không sửa mã. Trên Kubernetes, bảng đó là ứng viên tự nhiên cho ConfigMap. Khoá gọi AI thì không: nó thuộc về Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · bạn</span><span class="lz-t">viết YAML trong Git</span><span class="lz-d">ConfigMap là một tệp văn bản, review được như mã.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">kiểm và nhận</span><span class="lz-d">Cửa duy nhất để đọc, ghi đối tượng trong cụm.</span></div>
<div class="lz-step"><span class="lz-k">3 · etcd</span><span class="lz-t">lưu lại</span><span class="lz-d">Sổ cái của cụm giữ ConfigMap.</span></div>
<div class="lz-step"><span class="lz-k">4 · kubelet</span><span class="lz-t">lấy về trên node</span><span class="lz-d">Người quản lý ở từng máy đọc ConfigMap mà Pod trên máy đó cần.</span></div>
<div class="lz-step"><span class="lz-k">5 · container</span><span class="lz-t">nhận env hoặc tệp</span><span class="lz-d">App đọc như đọc biến môi trường hay tệp thường, không cần biết Kubernetes.</span></div>
</div>
<p>Bốn giới hạn cần nhớ ngay:</p>
<ul>
<li>Dữ liệu trong một ConfigMap không được quá <strong>1 MiB</strong> (khoảng một triệu byte). Nó không phải chỗ chứa ảnh hay bộ dữ liệu.</li>
<li>Pod và ConfigMap phải <strong>cùng namespace</strong> (không gian tên, “phòng ban” trong cụm).</li>
<li>Nó <strong>không mã hoá, không giấu</strong> gì cả. Mật khẩu và token không được nằm ở đây.</li>
<li><strong>Static Pod</strong> (Pod do kubelet tự chạy từ tệp trên node, không qua API) không tham chiếu được ConfigMap.</li>
</ul>

<h3>2. Tạo ConfigMap: viết YAML, hoặc để kubectl sinh khung</h3>
<p>Đây là cấu hình của LabFlow mini trong bài. Có hai ConfigMap: một cho biến môi trường, một cho tệp. Lưu thành <code>chay/k8s-4-1-configmap/labflow-config.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-4-1
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
  namespace: bai-4-1
data:
  APP_ENV: "dev"
  LOG_LEVEL: "info"
  GREETING: "hello v1"
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-files
  namespace: bai-4-1
data:
  banner.txt: "banner v1"
  app.json: |
    {
      "labRooms": ["A101", "A102"],
      "slotMinutes": 90
    }</code></pre>
<p>Trong <code>data</code>, mỗi khoá có một giá trị là <strong>chuỗi</strong>. Dấu <code>|</code> sau <code>app.json:</code> nghĩa là “giữ nguyên nhiều dòng bên dưới thành một chuỗi”. Còn <code>binaryData</code> dành cho dữ liệu nhị phân, ghi dạng base64 (cách viết byte bằng chữ cái, không phải mã hoá). Tên khoá chỉ gồm chữ, số, <code>-</code>, <code>_</code> và <code>.</code>; một khoá không được có ở cả hai chỗ.</p>
<p>Tạo thêm hai tệp nữa rồi chạy chương trình <code>01-sinh.mjs</code> (mã ở cuối bài). <code>labflow-config-v2.yaml</code> là bản sao của tệp trên, chỉ đổi <code>hello v1</code> → <code>hello v2</code> và <code>banner v1</code> → <code>banner v2</code>. <code>settings.properties</code> có dạng mỗi dòng một cặp <code>TÊN=giá trị</code>:</p>
<pre><code class="language-text"># dòng chú thích bị bỏ qua
APP_ENV=prod
LOG_LEVEL="warn"
GREETING=hello from file</code></pre>
<p>Chương trình đọc lại mọi tệp YAML của bài, rồi gọi <code>kubectl</code> thật ở phía máy bạn (<code>--dry-run=client</code>: chỉ in ra, không gửi đi đâu). Bốn tệp YAML còn lại trong danh sách xuất hiện ở các mục sau; chưa tạo chúng thì chương trình vẫn chạy, chỉ thiếu những dòng đó:</p>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/01-sinh.mjs</code></pre>
<div class="out">items-demo.yaml: Pod/items-demo
labflow-api.yaml: Deployment/labflow-api
labflow-config-v2.yaml: Namespace/bai-4-1, ConfigMap/labflow-env, ConfigMap/labflow-files
labflow-config.yaml: Namespace/bai-4-1, ConfigMap/labflow-env, ConfigMap/labflow-files
labflow-env-immutable.yaml: ConfigMap/labflow-env-v2
missing-key.yaml: Pod/missing-key

$ kubectl create configmap from-literal --from-literal=BOOKING_ENABLED=false --from-literal=MAX_BOOKINGS_PER_DAY=3 --dry-run=client -o yaml
apiVersion: v1
data:
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"
kind: ConfigMap
metadata:
  name: from-literal

$ kubectl create configmap from-file --from-file=banner.txt --from-file=welcome=banner.txt --dry-run=client -o yaml
apiVersion: v1
data:
  banner.txt: |
    banner v1
  welcome: |
    banner v1
kind: ConfigMap
metadata:
  name: from-file

$ kubectl create configmap from-env-file --from-env-file=settings.properties --dry-run=client -o yaml
apiVersion: v1
data:
  APP_ENV: prod
  GREETING: hello from file
  LOG_LEVEL: '"warn"'
kind: ConfigMap
metadata:
  name: from-env-file

kiểu mà YAML đọc ra khi KHÔNG đặt nháy:
  BOOKING_ENABLED       false   boolean   ← API từ chối: data chỉ nhận chuỗi
  MAX_BOOKINGS_PER_DAY  3       number   ← API từ chối: data chỉ nhận chuỗi
  COUNTRY               VN      string</div>
<p>Đọc kỹ ba điều:</p>
<ul>
<li><code>--from-file</code> lấy <em>tên tệp</em> làm khoá; viết <code>welcome=banner.txt</code> thì đổi được tên khoá. Nội dung giữ cả dấu xuống dòng cuối.</li>
<li><code>--from-env-file</code> tách từng dòng thành một khoá, bỏ qua dòng chú thích.</li>
<li>Nhìn <code>LOG_LEVEL: '"warn"'</code>: <strong>dấu nháy đã trở thành một phần của giá trị</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép nguyên tệp .env quen dùng với Compose vào <code>--from-env-file</code>.</strong> Compose hiểu dấu nháy bao quanh giá trị; <code>kubectl</code> thì giữ nguyên, như output trên. App nhận <code>"warn"</code> có nháy và không khớp mức log nào. Bỏ nháy trong tệp, và luôn xem bản <code>--dry-run=client -o yaml</code> trước khi áp. Đọc thêm: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-3-env-khong-phai-mot-dinh-dang">tệp .env không phải một định dạng</a>.</p></div>
<p>Phần cuối output là chuyện kiểu dữ liệu, đã gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">bài 1.3</a>: trong <code>data</code>, hãy đặt nháy cho mọi giá trị trông giống số hoặc đúng/sai.</p>

<h3>3. Biến môi trường: lấy cả tờ, hoặc chỉ một dòng</h3>
<p><strong>Biến môi trường</strong> (environment variable) là cặp tên – giá trị mà hệ điều hành trao cho tiến trình lúc nó khởi động. Có hai cách lấy từ ConfigMap:</p>
<table>
<thead><tr><th>Cách viết</th><th>Lấy gì</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td><code>envFrom.configMapRef</code></td><td>Mọi khoá, tên biến = tên khoá (thêm được <code>prefix</code>, tiền tố)</td><td>ConfigMap được viết riêng cho app này</td></tr>
<tr><td><code>env[].valueFrom.configMapKeyRef</code></td><td>Đúng một khoá, tự đặt tên biến</td><td>ConfigMap dùng chung, hoặc cần đổi tên</td></tr>
</tbody>
</table>
<p>Deployment dưới đây dùng cả hai, cố ý có vài dòng “gài bẫy”. Phần <code>volumeMounts</code> để dành cho mục 5. Lệnh trong <code>args</code> cứ 10 giây in một dòng cho thấy ba cách đọc cùng một cấu hình. Lưu thành <code>labflow-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-4-1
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
            - 'while true; do echo "env=$GREETING | dir=$(cat /etc/labflow/banner.txt) | subPath=$(cat /opt/banner.txt)"; sleep 10; done'
          envFrom:
            - configMapRef:
                name: labflow-env
          env:
            - name: LOG_LEVEL
              value: "debug"
            - name: DB_HOST
              value: "labflow-db"
            - name: DB_PORT
              value: "5432"
            - name: DB_ADDRESS
              value: "$(DB_HOST):$(DB_PORT)"
            - name: LITERAL_TEXT
              value: "$$(DB_HOST)"
            - name: TOO_EARLY
              value: "$(DEFINED_LATER)"
            - name: DEFINED_LATER
              value: "ok"
            - name: ROOM_LIMIT
              valueFrom:
                configMapKeyRef:
                  name: labflow-env
                  key: MAX_BOOKINGS_PER_DAY
            - name: SENTRY_URL
              valueFrom:
                configMapKeyRef:
                  name: labflow-env
                  key: SENTRY_URL
                  optional: true
          volumeMounts:
            - name: files
              mountPath: /etc/labflow
              readOnly: true
            - name: files
              mountPath: /opt/banner.txt
              subPath: banner.txt
              readOnly: true
      volumes:
        - name: files
          configMap:
            name: labflow-files</code></pre>
<p><strong>Đừng nhầm hai thứ trông giống nhau trong <code>args</code>.</strong> <code>$(cat …)</code> và <code>$GREETING</code> là cú pháp của <strong>shell</strong>: <code>sh -c</code> xử lý chúng lúc chạy, ở mỗi vòng lặp. Kubernetes cũng có cú pháp <code>$(TÊN)</code> (nói ngay dưới đây), nhưng nó chỉ thay khi TÊN là một biến môi trường mà container được khai; còn lại để nguyên. Không có biến nào tên <code>cat /etc/labflow/banner.txt</code>, nên chuỗi đó tới tay shell y như bạn viết.</p>
<table>
<thead><tr><th>Bạn viết trong <code>args</code></th><th>Ai thay</th><th>Thay lúc nào</th></tr></thead>
<tbody>
<tr><td><code>$(LOG_LEVEL)</code> (biến đã khai)</td><td>Kubernetes (kubelet)</td><td>Một lần, khi tạo container</td></tr>
<tr><td><code>$(cat /etc/labflow/banner.txt)</code></td><td>Shell: chạy lệnh <code>cat</code> rồi chèn kết quả</td><td>Mỗi lần shell chạy tới dòng đó</td></tr>
<tr><td><code>$GREETING</code> (không ngoặc)</td><td>Shell: đọc biến môi trường của nó</td><td>Mỗi lần shell chạy tới dòng đó (giá trị biến vẫn là bản nhận lúc khởi động)</td></tr>
</tbody>
</table>
<p>Khi cùng một tên đến từ nhiều nơi, thứ nằm cao hơn trong chồng này thắng:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · env</span><span class="lz-v">Dòng khai riêng từng biến. Thắng tất cả.</span></div>
<div class="lz-layer"><span class="lz-k">2 · envFrom (nguồn ghi sau)</span><span class="lz-v">Hai nguồn trùng khoá thì nguồn đứng sau trong danh sách thắng.</span></div>
<div class="lz-layer"><span class="lz-k">3 · envFrom (nguồn ghi trước)</span><span class="lz-v">Bị nguồn sau đè.</span></div>
<div class="lz-layer"><span class="lz-k">4 · ENV trong ảnh</span><span class="lz-v">Giá trị mặc định từ Dockerfile. Bị <code>env</code> và <code>envFrom</code> đè.</span></div>
</div>
<p>Cú pháp <code>$(TÊN)</code> trong <code>value</code> chèn giá trị của biến khác. Hai luật: trong danh sách <code>env</code>, biến được nhắc phải khai <em>phía trên</em>; viết <code>$$(TÊN)</code> thì giữ nguyên chữ <code>$(TÊN)</code>. Tham chiếu không giải được sẽ nằm lại y nguyên, không báo lỗi.</p>
<p><strong><code>$(TÊN)</code> dùng được cả trong <code>command</code> và <code>args</code>.</strong> Cách này hợp với chương trình chỉ nhận cấu hình qua tham số dòng lệnh. TÊN có thể đến từ <code>env</code> hoặc <code>envFrom</code>, tức là từ ConfigMap cũng được:</p>
<pre><code class="language-yaml"># trích phần khai container, cho một app thật (không thuộc labflow-api.yaml)
command: ["node", "server.js"]
args: ["--level=$(LOG_LEVEL)"]   # LOG_LEVEL là debug, nên tiến trình nhận --level=debug</code></pre>
<p>Ở đây không có shell nào cả: chính Kubernetes thay <code>$(LOG_LEVEL)</code> trước khi chạy <code>node</code>. Viết <code>$LOG_LEVEL</code> (không ngoặc) trong trường hợp này thì app nhận nguyên chữ đó. Việc thay diễn ra <strong>lúc tạo container</strong>, nên sửa ConfigMap rồi thì tham số của tiến trình đang chạy <strong>không tự đổi</strong>, giống hệt biến môi trường. Muốn giữ nguyên chữ <code>$(TÊN)</code> thì cũng viết <code>$$(TÊN)</code>.</p>
<p>Tệp <code>missing-key.yaml</code> đòi một khoá không tồn tại:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: missing-key
  namespace: bai-4-1
spec:
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      env:
        - name: SMTP_HOST
          valueFrom:
            configMapKeyRef:
              name: labflow-env
              key: SMTP_HOST</code></pre>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/02-env.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/
Bỏ qua: biến Service do kubelet tự thêm, secretRef, fieldRef.

== labflow-api.yaml
  (bỏ qua SENTRY_URL: khoá SENTRY_URL không có, optional: true)
  PATH                  /usr/bin               ảnh (ENV)
  LOG_LEVEL             debug                  env
  APP_ENV               dev                    envFrom labflow-env
  GREETING              hello v1               envFrom labflow-env
  BOOKING_ENABLED       false                  envFrom labflow-env
  MAX_BOOKINGS_PER_DAY  3                      envFrom labflow-env
  DB_HOST               labflow-db             env
  DB_PORT               5432                   env
  DB_ADDRESS            labflow-db:5432        env
  LITERAL_TEXT          $(DB_HOST)             env
  TOO_EARLY             $(DEFINED_LATER)       env
  DEFINED_LATER         ok                     env
  ROOM_LIMIT            3                      env ← labflow-env/MAX_BOOKINGS_PER_DAY
== missing-key.yaml
  LỖI: ConfigMap labflow-env không có khoá SMTP_HOST ⇒ container KHÔNG được khởi động</div>
<p>Soát từng dòng: <code>LOG_LEVEL</code> là <code>debug</code> vì dòng trong <code>env</code> đè cả <code>error</code> của ảnh lẫn <code>info</code> của ConfigMap; <code>TOO_EARLY</code> còn nguyên chữ vì khai sai thứ tự; <code>SENTRY_URL</code> biến mất êm vì <code>optional: true</code> (cho phép thiếu). <code>PATH</code> và <code>LOG_LEVEL=error</code> trong ảnh là giả định của mô phỏng.</p>
<p><strong>Thiếu thì sao?</strong> Tham chiếu tới ConfigMap hoặc khoá không có, mà không ghi <code>optional: true</code>, thì Pod <strong>không khởi động được</strong>. Đó là điều tốt: hỏng ồn ào hơn chạy với cấu hình rỗng. Chỉ đặt <code>optional</code> khi app thật sự có giá trị mặc định an toàn.</p>
<p><strong>Tên khoá lạ:</strong> API của các bản đang được hỗ trợ cho tên biến chứa mọi ký tự ASCII in được trừ <code>=</code>. Cụm đời cũ khắt khe hơn: khoá không hợp lệ bị bỏ qua và chỉ để lại một sự kiện (event) cảnh báo. Dù cụm nào, đừng <code>envFrom</code> một ConfigMap chứa tệp: shell không đọc nổi một biến tên <code>app.json</code>. Vì vậy bài tách thành hai ConfigMap.</p>

<h3>4. Phía Node: mọi biến môi trường đều là chuỗi</h3>
<p>Kubernetes giao đúng chuỗi bạn viết. Việc hiểu chuỗi đó là của app. Đây là lỗi rất dễ lọt qua review vì mã trông hợp lý:</p>
<pre><code class="language-javascript">// Đọc cấu hình MỘT lần, kiểm hợp lệ, sai thì từ chối khởi động.
export function loadConfig(env) {
  const errors = [];
  const bool = (name) =&gt; {
    if (env[name] === 'true') return true;
    if (env[name] === 'false') return false;
    errors.push(&#96;&#36;{name} phải là "true" hoặc "false", đang là &#36;{JSON.stringify(env[name])}&#96;);
  };
  const int = (name) =&gt; {
    const n = Number(env[name]);
    if (env[name]?.trim() &amp;&amp; Number.isInteger(n) &amp;&amp; n &gt; 0) return n;
    errors.push(&#96;&#36;{name} phải là số nguyên dương, đang là &#36;{JSON.stringify(env[name])}&#96;);
  };
  const config = { bookingEnabled: bool('BOOKING_ENABLED'), maxPerDay: int('MAX_BOOKINGS_PER_DAY') };
  if (errors.length) throw new Error(errors.join('&#92;n  '));
  return Object.freeze(config);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/05-doc-cau-hinh.mjs</code></pre>
<div class="out">BOOKING_ENABLED = "false" (string)
Boolean(giá trị) → true   ← "false" vẫn là chuỗi khác rỗng
"3" + 1          → "31"

đúng tệp của bài: {"bookingEnabled":false,"maxPerDay":3}
gõ nhầm giá trị: TỪ CHỐI KHỞI ĐỘNG
  BOOKING_ENABLED phải là "true" hoặc "false", đang là "False"
  MAX_BOOKINGS_PER_DAY phải là số nguyên dương, đang là "ba"</div>
<p><code>if (process.env.BOOKING_ENABLED)</code> sẽ <em>bật</em> tính năng đặt phòng dù bạn ghi <code>"false"</code>. Cách chữa: đọc cấu hình một lần ở một chỗ, kiểm kiểu, sai thì từ chối khởi động. Trên Kubernetes, kiểu “hỏng sớm” này giúp được rolling update (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>), nhưng <strong>một mình nó chưa đủ</strong> để chặn bản hỏng. Deployment cần một cách biết Pod mới đã ổn hay chưa; mục 7 nói rõ cần khai thêm gì.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — Checklist triển khai</a>: từ chối khởi động và liệt kê mọi biến sai trong một lần.</p></div>

<h3>5. Tệp cấu hình: mỗi khoá thành một tệp trong thư mục mount</h3>
<p>Có thứ không hợp làm biến môi trường: <code>nginx.conf</code>, một tệp JSON nhiều dòng, danh sách phòng lab. Khi đó khai một <strong>volume</strong> (ổ gắn vào Pod) kiểu <code>configMap</code>, rồi mount vào một thư mục. Mỗi khoá hiện ra thành một tệp, chỉ đọc. Trong <code>labflow-api.yaml</code> có hai kiểu mount: cả thư mục <code>/etc/labflow</code>, và một tệp đơn <code>/opt/banner.txt</code> bằng <code>subPath</code> (chỉ lấy một đường dẫn con trong volume).</p>
<p>Cần chọn khoá, đổi đường dẫn hay quyền tệp thì dùng <code>items</code> và <code>defaultMode</code>. Lưu thành <code>items-demo.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: items-demo
  namespace: bai-4-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      volumeMounts:
        - name: files
          mountPath: /etc/labflow
          readOnly: true
  volumes:
    - name: files
      configMap:
        name: labflow-files
        defaultMode: 0440
        items:
          - key: app.json
            path: conf/app.json</code></pre>
<ul>
<li>Đã ghi <code>items</code> thì <strong>chỉ các khoá được liệt kê</strong> xuất hiện. <code>banner.txt</code> sẽ không có trong Pod này. Liệt kê khoá không tồn tại thì dựng volume bị lỗi (trừ khi <code>optional</code>).</li>
<li><code>path</code> là đường dẫn tương đối trong thư mục mount, ở đây thành <code>/etc/labflow/conf/app.json</code>.</li>
<li><code>defaultMode</code> là quyền tệp kiểu Linux, mặc định <code>0644</code> (chủ đọc ghi, người khác chỉ đọc). Viết bằng JSON thì phải đổi sang số thập phân.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mount ConfigMap đè lên một thư mục có sẵn trong ảnh.</strong> Mọi tệp ảnh đã để trong thư mục đó <strong>không còn nhìn thấy</strong> nữa; chỉ còn các tệp từ ConfigMap. Mount vào <code>/etc/nginx</code> để thêm một tệp là mất luôn phần cấu hình còn lại của nginx. Hãy mount vào một thư mục riêng, hoặc đúng thư mục con dành cho phần bạn muốn thay.</p></div>
<p><code>subPath</code> trông như lối thoát cho cái bẫy này, vì nó đặt đúng một tệp mà không che cả thư mục. Nhưng nó có giá, ở ngay mục sau.</p>

<h3>6. Cập nhật: env đứng yên, tệp đổi sau một lúc, subPath không đổi</h3>
<table>
<thead><tr><th>Cách app nhận cấu hình</th><th>Sửa ConfigMap rồi, container đang chạy thấy gì?</th></tr></thead>
<tbody>
<tr><td><code>env</code>, <code>envFrom</code></td><td><strong>Vẫn giá trị cũ</strong>, kể cả tham số <code>command</code>/<code>args</code> viết bằng <code>$(TÊN)</code>. Phải có container mới.</td></tr>
<tr><td>Volume mount cả thư mục</td><td>Tệp đổi sang bản mới <strong>sau một độ trễ</strong>. App phải tự đọc lại.</td></tr>
<tr><td>Mount bằng <code>subPath</code></td><td><strong>Không bao giờ nhận</strong> bản cập nhật.</td></tr>
</tbody>
</table>
<p>Độ trễ đến từ đâu? Kubelet không đổi tệp ngay khi bạn gõ <code>apply</code>. Tài liệu nói độ trễ có thể dài tới <em>chu kỳ đồng bộ của kubelet cộng độ trễ cập nhật cache</em> (bộ nhớ đệm); chu kỳ đồng bộ mặc định là 1 phút. Đừng viết script “apply xong đợi 5 giây rồi kiểm”.</p>
<p>Khi cập nhật, kubelet không ghi đè từng tệp. Nó viết bộ tệp mới vào một thư mục ẩn, rồi đổi một <strong>symlink</strong> (liên kết mềm, một “biển chỉ đường” trỏ sang chỗ khác) trong một thao tác duy nhất:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">banner.txt (tên app mở)</div><div class="lz-nsub">Symlink trỏ tới ..data/banner.txt. Không bao giờ đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">..data (biển chỉ đường)</div><div class="lz-nsub">Symlink trỏ tới thư mục phiên bản hiện hành. Đổi hướng một phát là mọi tệp cùng sang bản mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">thư mục ẩn của phiên bản mới</div><div class="lz-nsub">Chứa tệp thật. Bản cũ bị xoá sau khi đã chuyển biển.</div></div></div>
</div>
<p>Chương trình <code>03-cap-nhat.mjs</code> dựng lại đúng cơ chế này bằng tệp và symlink thật trên máy bạn, rồi chạy một API Node thật ở cổng 19900/19901 để hỏi “mày đang thấy gì?”. Đây không phải Kubernetes: nó bắt chước cách kubelet đổi tệp, và dùng hard link (một tên khác của đúng tệp cũ) để bắt chước <code>subPath</code>.</p>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/03-cap-nhat.mjs</code></pre>
<div class="out">thư mục mount lúc đầu:
  ..data -&gt; ..version_1
  ..version_1/
  app.json -&gt; ..data/app.json
  banner.txt -&gt; ..data/banner.txt

1. container vừa chạy              {"env":"hello v1","dir":"banner v1","subPath":"banner v1"}
2. ConfigMap đã đổi, chưa đồng bộ  {"env":"hello v1","dir":"banner v1","subPath":"banner v1"}
3. kubelet đã đồng bộ volume       {"env":"hello v1","dir":"banner v2","subPath":"banner v1"}
4. container mới (restart)         {"env":"hello v2","dir":"banner v2","subPath":"banner v2"}

thư mục mount sau khi đổi:
  ..data -&gt; ..version_2
  ..version_2/
  app.json -&gt; ..data/app.json
  banner.txt -&gt; ..data/banner.txt</div>
<p>Bốn dòng đánh số là cả bài học. Dòng 2: API đã có bản mới mà container chưa thấy gì. Dòng 3: chỉ <code>dir</code> đổi. Dòng 4: phải có container mới thì <code>env</code> và <code>subPath</code> mới theo kịp. Tên thư mục <code>..version_N</code> là do chương trình đặt; trên node thật tên mang dấu thời gian.</p>
<p><strong>Tệp đổi không có nghĩa app đổi.</strong> App đọc tệp một lần lúc khởi động thì vẫn giữ bản cũ trong bộ nhớ. Muốn nạp lại, hãy đọc lại định kỳ hoặc theo dõi tệp, và <em>kiểm hợp lệ trước khi thay</em> cấu hình đang dùng:</p>
<pre><code class="language-javascript">import fs from 'node:fs';

const file = '/etc/labflow/app.json';
let current = JSON.parse(fs.readFileSync(file, 'utf8'));

// hỏi thăm thông tin tệp theo chu kỳ; đi theo symlink tới bản mới
fs.watchFile(file, { interval: 5000 }, () =&gt; {
  try {
    current = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error('keeping the previous config:', err.message);
  }
});</code></pre>
<p>(Đoạn này không chạy trong bài: đường dẫn <code>/etc/labflow</code> chỉ có trong Pod. Hành vi “đọc lại thì thấy bản mới” đã chạy ở demo 03.)</p>

<h3>7. Làm cho mọi Pod nhận cấu hình mới một cách có kiểm soát</h3>
<p>Điều làm nhiều người bất ngờ: <strong>sửa ConfigMap không khởi động lại Pod nào, cũng không tạo rollout</strong> (đợt thay Pod dần dần). Deployment chỉ để mắt tới <strong>Pod template</strong> (khuôn Pod, phần <code>.spec.template</code>). Tên ConfigMap trong khuôn không đổi thì với nó chẳng có gì đổi.</p>
<p>Tệ hơn “vẫn cũ” là <strong>nửa cũ nửa mới</strong>: một container tự khởi động lại (vì lỗi, hết bộ nhớ) sẽ được dựng env từ ConfigMap <em>hiện tại</em>, trong khi Pod bên cạnh giữ giá trị cũ. Muốn phát hiện cảnh này phải hỏi <em>từng Pod</em> (lệnh ở mục 9); hỏi qua <code>deployment/…</code> chỉ trúng một Pod. Chương trình <code>04-rollout.mjs</code> cho thấy cả hai chuyện. Nó cần thêm tệp <code>labflow-env-immutable.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env-v2
  namespace: bai-4-1
immutable: true
data:
  APP_ENV: "dev"
  LOG_LEVEL: "info"
  GREETING: "hello v2"
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"</code></pre>
<pre><code class="language-bash">node chay/k8s-4-1-configmap/04-rollout.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Luật: Deployment chỉ rollout khi .spec.template đổi. Mã băm ở đây là sha256 rút gọn, KHÔNG phải pod-template-hash thật.

template đang chạy: a73feac7

sửa data của labflow-env       a73feac7  KHÔNG rollout — Pod cũ giữ env cũ
kubectl rollout restart        636a099f  CÓ rollout
gắn annotation băm nội dung    6887d9bc  CÓ rollout
đổi tên: labflow-env-v2        42b23983  CÓ rollout

sửa tại chỗ, rồi 1 trong 2 container tự khởi động lại:
  pod-A: GREETING=hello v1
  pod-B: GREETING=hello v2</div>
<p>Ba cách tạo rollout, từ nhanh tay tới chắc chắn:</p>
<table>
<thead><tr><th>Cách</th><th>Làm gì</th><th>Quay lui</th></tr></thead>
<tbody>
<tr><td><code>kubectl rollout restart deployment/labflow-api</code></td><td>Gắn dấu thời gian vào khuôn Pod, thay Pod dần</td><td>Cấu hình vẫn là bản mới; phải sửa lại ConfigMap rồi restart lần nữa</td></tr>
<tr><td>Annotation chứa mã băm của cấu hình</td><td>Cấu hình đổi thì annotation (ghi chú gắn vào đối tượng) đổi theo. Helm hay làm kiểu này (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a>)</td><td>Revert trong Git rồi áp lại cả ConfigMap lẫn Deployment; mã băm phải trở về (hoặc được sinh lại) thì khuôn Pod mới đổi. Áp tay mà annotation không đổi thì thêm <code>kubectl rollout restart</code></td></tr>
<tr><td>ConfigMap tên có phiên bản: <code>labflow-env-v2</code></td><td>Tạo đối tượng mới, đổi tên trong Deployment. Kustomize tự động hoá việc này (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>)</td><td><code>rollout undo</code> trỏ lại tên cũ, miễn ConfigMap cũ còn đó</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>kubectl rollout undo</code> sẽ trả cả cấu hình về cũ.</strong> Lịch sử rollout chỉ giữ khuôn Pod. Nếu bạn sửa <em>tại chỗ</em> nội dung <code>labflow-env</code>, undo xong Pod “bản cũ” vẫn đọc giá trị mới đang gây lỗi. Cách tránh: đổi tên ConfigMap theo phiên bản. Nếu đã lỡ sửa tại chỗ: revert trong Git, áp lại, <strong>rồi <code>kubectl rollout restart deployment/labflow-api</code></strong>. Chỉ áp lại ConfigMap cũ không làm đổi khuôn Pod, nên env và tệp <code>subPath</code> trong Pod đang chạy vẫn giữ giá trị lỗi. Không cần restart riêng khi khuôn Pod cũng đổi theo lần revert, như tên có phiên bản hoặc annotation băm được sinh lại.</p></div>
<p><strong><code>immutable: true</code></strong> (bất biến) khoá luôn <code>data</code> và <code>binaryData</code>: không sửa được, cũng không gỡ cờ được, chỉ có xoá và tạo lại. Được hai thứ: không ai lỡ tay đổi cấu hình đang chạy, và API server đỡ tải vì kubelet không phải theo dõi thay đổi. Tính năng ổn định từ Kubernetes 1.21. Nếu xoá rồi tạo lại đúng tên cũ, hãy thay luôn các Pod đang dùng, vì chúng còn giữ bản mount của đối tượng đã xoá.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">tạo labflow-env-v2</span><span class="lz-d">v1 vẫn nguyên; Pod cũ không bị đụng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">sửa tên trong Deployment</span><span class="lz-d">Khuôn Pod đổi ⇒ rolling update.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Pod mới phải sẵn sàng</span><span class="lz-d">Có readinessProbe chỉ đạt khi cấu hình hợp lệ thì bản hỏng làm rollout đứng lại, Pod cũ vẫn phục vụ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">dọn bản cũ sau</span><span class="lz-d">Chỉ xoá v1 khi chắc không cần quay lui nữa.</span></div>
</div>
<p><strong>Bước 3 không tự có.</strong> <code>labflow-api.yaml</code> của bài không khai <code>readinessProbe</code> hay <code>minReadySeconds</code>. Khi đó container vừa chạy là Pod được tính <strong>Ready</strong> (sẵn sàng) và <strong>available</strong> (dùng được) ngay. Một app mất hai giây đọc cấu hình rồi mới thoát vẫn kịp được tính là tốt trong chốc lát, thế là Deployment đi tiếp và gỡ luôn Pod cũ:</p>
<table>
<thead><tr><th>Bạn khai gì</th><th>Pod mới đọc cấu hình hỏng, 2 giây sau thoát</th></tr></thead>
<tbody>
<tr><td>Không khai gì</td><td>Có thể được tính available trong 2 giây đó ⇒ rollout đi tiếp, Pod cũ bị thay</td></tr>
<tr><td><code>minReadySeconds: 20</code></td><td>Chưa trụ đủ 20 giây ⇒ không được tính, rollout chờ. App hỏng <em>sau</em> 20 giây vẫn lọt</td></tr>
<tr><td><code>readinessProbe</code> chỉ đạt sau khi cấu hình hợp lệ</td><td>Không bao giờ Ready ⇒ rollout không đi tiếp</td></tr>
</tbody>
</table>
<p><code>readinessProbe</code> là câu hỏi kubelet lặp lại với container: “nhận việc được chưa?” (học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>). <code>minReadySeconds</code> là số giây một Pod mới phải giữ được trạng thái Ready, không container nào sập, trước khi được tính là available; mặc định 0. Ví dụ khai cả hai:</p>
<pre><code class="language-yaml"># trích Deployment, cho app có phục vụ HTTP (không thuộc labflow-api.yaml)
spec:
  minReadySeconds: 20          # Pod mới phải giữ Ready chừng này giây mới được tính là available
  template:
    spec:
      containers:
        - name: api
          readinessProbe:      # app chỉ mở đường này sau khi kiểm cấu hình đạt
            httpGet:
              path: /ready
              port: 3000</code></pre>
<p>Còn phải giữ đủ Pod cũ trong lúc chờ: với <code>replicas: 2</code> và mặc định 25%, <code>maxUnavailable</code> làm tròn xuống thành 0. Rollout đứng lại cũng không tự quay lui; bạn vẫn phải sửa hoặc revert. Đoạn YAML này và các tình huống trong bảng không được chạy trong bài.</p>

<h3>8. Chạy trên cụm kind của bạn</h3>
<p>Đứng ở thư mục <code>chay/k8s-4-1-configmap</code>.</p>
<p><strong>Bước 1 — triển khai và xem ba cách đọc.</strong></p>
<pre><code class="language-bash">kubectl apply -f labflow-config.yaml -f labflow-api.yaml
kubectl -n bai-4-1 rollout status deployment/labflow-api
kubectl -n bai-4-1 logs -f deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> rollout báo thành công; cứ khoảng 10 giây có một dòng log, cả ba phần <code>env</code>, <code>dir</code>, <code>subPath</code> đều mang v1. <strong>Đạt khi:</strong> ba giá trị đều là v1. Nhấn Ctrl+C để dừng xem log.</p></div>
<p><strong>Bước 2 — đổi ConfigMap, không đụng Deployment.</strong></p>
<pre><code class="language-bash">kubectl apply -f labflow-config-v2.yaml
kubectl -n bai-4-1 get pods
kubectl -n bai-4-1 logs -f deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai Pod không đổi tên, cột RESTARTS vẫn 0. Sau một lúc (có thể một vài phút), phần <code>dir</code> chuyển sang v2, còn <code>env</code> và <code>subPath</code> vẫn v1. <strong>Đạt khi:</strong> có một dòng log trộn v1 và v2 đúng như vậy.</p></div>
<p><strong>Bước 3 — thay Pod.</strong></p>
<pre><code class="language-bash">kubectl -n bai-4-1 rollout restart deployment/labflow-api
kubectl -n bai-4-1 rollout status deployment/labflow-api
kubectl -n bai-4-1 logs deployment/labflow-api --tail=3
kubectl -n bai-4-1 exec deployment/labflow-api -- ls -la /etc/labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod có tên mới; log mang v2 ở cả ba phần; lệnh <code>ls</code> cho thấy <code>..data</code> là symlink, và <code>banner.txt</code>, <code>app.json</code> trỏ vào <code>..data</code>. <strong>Đạt khi:</strong> ba giá trị đều v2.</p></div>
<p><strong>Bước 4 — thử hỏng và thử khoá.</strong></p>
<pre><code class="language-bash">kubectl apply -f missing-key.yaml -f items-demo.yaml
kubectl -n bai-4-1 get pods
kubectl -n bai-4-1 describe pod missing-key
kubectl -n bai-4-1 exec items-demo -- ls -lLR /etc/labflow
kubectl apply -f labflow-env-immutable.yaml
kubectl -n bai-4-1 patch configmap labflow-env-v2 --type merge -p '{"data":{"GREETING":"changed"}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>missing-key</code> không lên Running (thường hiện <code>CreateContainerConfigError</code>), phần Events nhắc tên khoá <code>SMTP_HOST</code>; <code>items-demo</code> chỉ có <code>conf/app.json</code> với quyền chỉ đọc cho chủ và nhóm; lệnh <code>patch</code> cuối bị từ chối vì đối tượng bất biến. <strong>Đạt khi:</strong> cả ba điều đúng. Dọn: <code>kubectl delete namespace bai-4-1</code>.</p></div>

<h3>9. Khi cấu hình sai: nhìn trạng thái Pod trước</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">CreateContainerConfigError</div><div class="lz-nsub">Thường do <code>env</code>/<code>envFrom</code> trỏ ConfigMap hay khoá không có. Đọc Events trong <code>describe</code>; kiểm tên, khoá, namespace.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Kẹt ở ContainerCreating</div><div class="lz-nsub">Nếu Events báo <code>FailedMount</code>: volume trỏ ConfigMap hoặc khoá trong <code>items</code> không có.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff</div><div class="lz-nsub">Container chạy được nhưng app thoát, ví dụ vì kiểm cấu hình thất bại. Đọc <code>kubectl logs --previous</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Running mà hành vi cũ</div><div class="lz-nsub">So <code>get configmap -o yaml</code> với thứ trong <em>từng</em> Pod. Hỏi: nhận bằng env, thư mục hay subPath? Pod sinh trước hay sau lúc sửa? App có đọc lại không?</div></div></div>
</div>
<pre><code class="language-bash">kubectl -n bai-4-1 get configmap labflow-env -o yaml
kubectl -n bai-4-1 exec deployment/labflow-api -- env
kubectl -n bai-4-1 exec deployment/labflow-api -- cat /etc/labflow/app.json
kubectl -n bai-4-1 get events --sort-by=.lastTimestamp</code></pre>
<p><strong>Cẩn thận: <code>exec deployment/labflow-api</code> chỉ vào MỘT Pod do kubectl chọn.</strong> Hai Pod lệch giá trị nhau (cảnh “nửa cũ nửa mới” ở mục 7) thì lệnh đó không phát hiện được. Hãy liệt kê Pod rồi hỏi từng cái, thay <code>&lt;pod-name&gt;</code> bằng tên thật:</p>
<pre><code class="language-bash">kubectl -n bai-4-1 get pods -l app=labflow-api
# lặp lại cho TỪNG tên trong danh sách đó
kubectl -n bai-4-1 exec &lt;pod-name&gt; -- env
kubectl -n bai-4-1 exec &lt;pod-name&gt; -- cat /etc/labflow/app.json</code></pre>
<p>Ví dụ cách đọc kết quả: Pod thứ nhất có <code>GREETING=hello v1</code>, Pod thứ hai có <code>GREETING=hello v2</code> nghĩa là container ở Pod thứ hai được tạo sau lúc sửa ConfigMap, còn ở Pod thứ nhất thì trước đó (đây là ví dụ minh hoạ, không phải output chạy thật). <code>exec env</code> cho thấy biến môi trường, không cho thấy tiến trình đã nạp gì từ tệp vào bộ nhớ.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bốn góc nhìn: thứ API đang giữ, thứ tiến trình mới được trao (lệnh <code>exec env</code> in env của container), nội dung tệp đã mount, và sự kiện theo thời gian; lặp lệnh <code>exec</code> theo tên từng Pod để so các Pod với nhau. <strong>Đạt khi:</strong> bạn đã xem đủ mọi Pod của <code>labflow-api</code> và nói được chúng giống hay lệch nhau, và lệch với ConfigMap ở đâu.</p></div>
<p><strong>Nếu ai đó xoá ConfigMap khi Pod đang chạy thì sao?</strong> Cụm không ngăn việc xoá. Tiến trình đang chạy vẫn giữ env đã nhận, nên mọi thứ trông bình thường. Tới lần khởi động lại kế tiếp, container đòi đối tượng không còn nữa và không lên được. Đó là quả bom hẹn giờ.</p>

<h3>10. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Nhận, kiểm và lưu ConfigMap. Từ chối sửa đối tượng immutable.</span></div>
<div class="lz-layer"><span class="lz-k">Deployment controller</span><span class="lz-v">Chỉ phản ứng khi khuôn Pod đổi. Không đọc nội dung ConfigMap.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Chọn node cho Pod; không đụng tới giá trị cấu hình.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Nhân vật chính: dựng env khi tạo container, ghi và cập nhật tệp trong volume.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy, CoreDNS</span><span class="lz-v">Lo mạng và tên (CoreDNS cũng lấy cấu hình từ một ConfigMap).</span></div>
</div>
<p>Kubelet biết có thay đổi bằng cách nào là một thiết lập của chính nó; mặc định là <strong>watch</strong> (đăng ký nhận báo khi đối tượng đổi), ngoài ra có kiểu theo thời hạn cache hoặc hỏi thẳng API server.</p>

<h3>11. Góc kẻ xấu, và một sự cố thật về “cấu hình sai nơi”</h3>
<p>ConfigMap không chứa bí mật nhưng vẫn là mục tiêu. Ai <strong>đọc</strong> được thì biết bản đồ hệ thống: địa chỉ nội bộ, cờ tính năng, và đôi khi cả chuỗi kết nối có mật khẩu mà ai đó lỡ dán vào. Ai <strong>sửa</strong> được thì đổi được hành vi app mà không cần đụng mã: trỏ URL thanh toán sang máy của họ, hạ mức kiểm tra, sửa tệp cấu hình proxy. Phòng bằng ba việc:</p>
<ul>
<li>Chỉ cấp quyền sửa ConfigMap cho đúng vai cần sửa (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC, bài 8.1</a>).</li>
<li>Mọi thay đổi đi qua Git và có người duyệt.</li>
<li>Không in toàn bộ <code>process.env</code> ra log để gỡ lỗi.</li>
</ul>
<div class="note-ct"><p><strong>Sự cố thật của cuongthai.com, 10/10/2026:</strong> chạy test/dev ở máy cá nhân với khoá R2 (kho ảnh) thật, nên rác test nằm trên bucket production và phải dọn tay 98 tệp; một lượt chạy tự động còn gửi email báo cáo thật ra ngoài. Cách sửa là “hộp cát” cho lưu trữ và email khi không phải production.</p></div>
<p><strong>Kubernetes giúp được tới đâu?</strong> Tách namespace dev và prod, mỗi bên ConfigMap và Secret riêng, thì manifest dev không vô tình trỏ vào đối tượng prod (Pod chỉ tham chiếu được trong namespace của nó). Nhưng nếu bạn <em>chép giá trị prod vào</em> ConfigMap dev, hoặc chạy app ngoài cụm với khoá thật, cụm không biết và không cản. Phần “mặc định an toàn khi không phải production” vẫn phải nằm trong mã.</p>

<h3>12. Với cuongthai.com: một VPS thì chưa cần ConfigMap</h3>
<p>Hiện nay cuongthai.com chạy Docker Compose trên một VPS. Cấu hình nằm trong tệp môi trường trên máy đó; đổi giá trị thì tạo lại container. Đơn giản, đủ dùng, một người nhớ được hết.</p>
<p>ConfigMap đáng giá khi có ít nhất một trong các điều sau: nhiều máy cùng cần một cấu hình; nhiều môi trường dùng chung manifest; nhiều người cùng đổi cấu hình và cần lịch sử, phân quyền; hoặc muốn đổi cấu hình theo kiểu thay dần, bản hỏng bị chặn giữa chừng (cần khai <code>readinessProbe</code> như ở mục 7, không tự có). Chưa có điều nào thì đừng dựng cụm chỉ để có ConfigMap.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>ConfigMap nằm trong Git cạnh Deployment, đổi qua pull request. Không <code>kubectl edit</code> trên production, vì lần triển khai sau sẽ ghi đè và không ai biết đã sửa gì.</li>
<li>dev, staging, prod tách namespace hoặc tách cụm; cùng một bộ khung, khác lớp giá trị (Kustomize hoặc Helm).</li>
<li>Pipeline hoặc công cụ GitOps (cụm tự chép theo Git) là nơi áp lên production. Người phát triển thường chỉ được đọc.</li>
<li>Đổi cấu hình được coi là một lần phát hành: có theo dõi sau khi áp và có đường quay lui. Nhiều sự cố bắt đầu từ cấu hình chứ không từ mã.</li>
<li>App kiểm cấu hình lúc khởi động và ghi log <em>tên</em> các biến sai, không ghi giá trị nhạy cảm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) “ConfigMap là gì, khác Secret ra sao?”</strong><br>Mẫu: ConfigMap chứa cấu hình không bí mật, tách khỏi ảnh; Secret dành cho dữ liệu nhạy cảm và được đối xử riêng, nhưng mặc định chỉ mã hoá base64, không phải mã hoá bảo vệ.<br><em>Đào sâu:</em> “Vì sao không bỏ hết vào ảnh?” Vì phải build lại cho mỗi môi trường, và giá trị đi theo ảnh tới mọi nơi.<br><em>Lỗi hay gặp:</em> nói Secret “đã mã hoá nên an toàn”.</p>
<p><strong>(Intern/fresher) “Có mấy cách đưa ConfigMap vào Pod?”</strong><br>Mẫu: biến môi trường (<code>envFrom</code>, <code>configMapKeyRef</code>), tệp qua volume, và dùng biến đó trong <code>command</code>/<code>args</code> bằng <code>$(TÊN)</code> (thay lúc tạo container, không tự cập nhật); app cũng có thể gọi API nhưng cần quyền.<br><em>Đào sâu:</em> “Khi nào chọn tệp?” Cấu hình nhiều dòng, hoặc muốn đổi mà không thay container.<br><em>Lỗi hay gặp:</em> quên rằng phải cùng namespace.</p>
<p><strong>(1–2 năm) “Sửa ConfigMap rồi mà app không đổi. Bạn kiểm gì?”</strong><br>Mẫu: xem app nhận bằng gì. Env thì cần thay Pod; thư mục mount thì đợi kubelet đồng bộ và app phải đọc lại; <code>subPath</code> thì không bao giờ đổi.<br><em>Đào sâu:</em> “Vì sao env không đổi được?” Env được trao cho tiến trình lúc khởi động.<br><em>Lỗi hay gặp:</em> trả lời “Deployment tự rollout”.</p>
<p><strong>(3+ năm) “Thiết kế cách đổi cấu hình production an toàn.”</strong><br>Mẫu: ConfigMap bất biến, tên có phiên bản, đi qua Git; đổi tên tạo rolling update; <code>readinessProbe</code> chỉ đạt khi cấu hình hợp lệ để chặn bản hỏng (chỉ cho app thoát là chưa đủ); quay lui bằng revert, tên trong Deployment đổi lại nên có rollout.<br><em>Đào sâu:</em> “Còn cờ cần bật tắt ngay trong vài giây?” Dùng hệ cờ tính năng hoặc tệp được app nạp lại có kiểm hợp lệ, chấp nhận các Pod đổi không cùng lúc.<br><em>Lỗi hay gặp:</em> chỉ nói <code>rollout restart</code> mà không nói quay lui.</p>

<h3>Mã đầy đủ của các chương trình</h3>
<p>Đặt cùng thư mục với các tệp YAML. <code>load-config.mjs</code> đã in ở mục 4.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — kubectl thật (chỉ client) dựng ConfigMap; js-yaml đọc lại mọi manifest của bài.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('./', import.meta.url));
const env = { ...process.env, KUBECONFIG: dir + 'no-such-kubeconfig' };
const kubectl = (...args) =&gt; {
  console.log(&#96;&#92;n$ kubectl &#36;{args.join(' ')} --dry-run=client -o yaml&#96;);
  process.stdout.write(execFileSync('kubectl', [...args, '--dry-run=client', '-o', 'yaml'], { cwd: dir, env, encoding: 'utf8' }));
};

for (const f of fs.readdirSync(dir).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(dir + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

fs.writeFileSync(dir + 'banner.txt', 'banner v1&#92;n');
kubectl('create', 'configmap', 'from-literal', '--from-literal=BOOKING_ENABLED=false', '--from-literal=MAX_BOOKINGS_PER_DAY=3');
kubectl('create', 'configmap', 'from-file', '--from-file=banner.txt', '--from-file=welcome=banner.txt');
kubectl('create', 'configmap', 'from-env-file', '--from-env-file=settings.properties');

// giá trị trong data phải là chuỗi: không đặt nháy thì YAML đọc ra gì?
const bad = 'data:&#92;n  BOOKING_ENABLED: false&#92;n  MAX_BOOKINGS_PER_DAY: 3&#92;n  COUNTRY: "VN"&#92;n';
console.log('&#92;nkiểu mà YAML đọc ra khi KHÔNG đặt nháy:');
for (const [k, v] of Object.entries(yaml.load(bad).data)) {
  console.log(&#96;  &#36;{k.padEnd(22)}&#36;{String(v).padEnd(8)}&#36;{typeof v}&#36;{typeof v === 'string' ? '' : '   ← API từ chối: data chỉ nhận chuỗi'}&#96;);
}</code></pre>
<p><strong>02-env.mjs</strong></p>
<pre><code class="language-javascript">// 02 — dựng env của container "api" từ chính các tệp YAML của bài.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const maps = Object.fromEntries(load('labflow-config.yaml').filter((d) =&gt; d.kind === 'ConfigMap').map((d) =&gt; [d.metadata.name, d.data]));
const imageEnv = { PATH: '/usr/bin', LOG_LEVEL: 'error' }; // giả định: giá trị nướng sẵn bằng ENV

function buildEnv(container) {
  const out = new Map(Object.entries(imageEnv).map(([k, v]) =&gt; [k, [v, 'ảnh (ENV)']]));
  for (const src of container.envFrom ?? []) {
    const data = maps[src.configMapRef.name];
    if (!data &amp;&amp; !src.configMapRef.optional) throw new Error(&#96;không có ConfigMap &#36;{src.configMapRef.name}&#96;);
    for (const [k, v] of Object.entries(data ?? {})) out.set((src.prefix ?? '') + k, [v, &#96;envFrom &#36;{src.configMapRef.name}&#96;]);
  }
  // tên mà $(VAR) được nhắc tới: khoá envFrom + các dòng env PHÍA TRÊN (không gồm ENV của ảnh)
  const declared = new Map([...out].filter(([, [, from]]) =&gt; from.startsWith('envFrom')).map(([k, [v]]) =&gt; [k, v]));
  const expand = (s) =&gt; s.replace(/&#92;$&#92;$|&#92;$&#92;((&#92;w+)&#92;)/g, (m, name) =&gt; (m === '$$' ? '$' : declared.get(name) ?? m));
  for (const e of container.env ?? []) {
    const ref = e.valueFrom?.configMapKeyRef;
    let value;
    if (ref) {
      value = maps[ref.name]?.[ref.key];
      if (value === undefined) {
        if (ref.optional) { console.log(&#96;  (bỏ qua &#36;{e.name}: khoá &#36;{ref.key} không có, optional: true)&#96;); continue; }
        throw new Error(&#96;ConfigMap &#36;{ref.name} không có khoá &#36;{ref.key} ⇒ container KHÔNG được khởi động&#96;);
      }
    } else value = expand(e.value ?? '');
    declared.set(e.name, value);
    out.set(e.name, [value, ref ? &#96;env ← &#36;{ref.name}/&#36;{ref.key}&#96; : 'env']);
  }
  return out;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/');
console.log('Bỏ qua: biến Service do kubelet tự thêm, secretRef, fieldRef.&#92;n');
for (const [file, kind] of [['labflow-api.yaml', 'Deployment'], ['missing-key.yaml', 'Pod']]) {
  const doc = load(file).find((d) =&gt; d.kind === kind);
  const container = (doc.spec.template?.spec ?? doc.spec).containers[0];
  console.log(&#96;== &#36;{file}&#96;);
  try {
    for (const [k, [v, from]] of buildEnv(container)) console.log(&#96;  &#36;{k.padEnd(21)} &#36;{v.padEnd(22)} &#36;{from}&#96;);
  } catch (err) {
    console.log(&#96;  LỖI: &#36;{err.message}&#96;);
  }
}</code></pre>
<p><strong>config-server.mjs</strong></p>
<pre><code class="language-javascript">// API tí hon: GET /config cho biết TIẾN TRÌNH đang thấy gì.
import http from 'node:http';
import fs from 'node:fs';

const { PORT, CONFIG_DIR, SUBPATH_FILE } = process.env;
const read = (f) =&gt; fs.readFileSync(f, 'utf8').trim();

const server = http.createServer((req, res) =&gt; {
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    env: process.env.GREETING,             // chốt từ lúc tiến trình khởi động
    dir: read(&#96;&#36;{CONFIG_DIR}/banner.txt&#96;), // đọc lại ở mỗi request
    subPath: read(SUBPATH_FILE),
  }));
});
server.listen(Number(PORT), '127.0.0.1', () =&gt; process.send?.('ready'));
setTimeout(() =&gt; process.exit(0), 15_000).unref();
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));</code></pre>
<p><strong>03-cap-nhat.mjs</strong> (ghi tệp tạm vào <code>tmp/k8s-4-1-volume</code>, hai cấp trên thư mục chương trình; cần macOS hoặc Linux, trên Windows tạo symlink có thể cần bật Developer Mode)</p>
<pre><code class="language-javascript">// 03 — tiến trình THẬT + tệp THẬT trên máy này. Bắt chước cách kubelet đổi volume ConfigMap
// (thư mục ẩn theo phiên bản + symlink "..data", thay bằng một lần rename nguyên tử). Không có cụm.
import fs from 'node:fs';
import path from 'node:path';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = fileURLToPath(new URL('./', import.meta.url));
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(here + f, 'utf8'));
const pick = (f, name) =&gt; load(f).find((d) =&gt; d.metadata.name === name).data;
const root = path.join(here, '../../tmp/k8s-4-1-volume');
fs.rmSync(root, { recursive: true, force: true });
const vol = path.join(root, 'etc-labflow');
fs.mkdirSync(vol, { recursive: true });

let generation = 0;
function project(data) {
  const next = &#96;..version_&#36;{++generation}&#96;;
  fs.mkdirSync(path.join(vol, next));
  for (const [k, v] of Object.entries(data)) fs.writeFileSync(path.join(vol, next, k), v);
  const old = generation &gt; 1 ? fs.readlinkSync(path.join(vol, '..data')) : null;
  fs.symlinkSync(next, path.join(vol, '..data_tmp'));
  fs.renameSync(path.join(vol, '..data_tmp'), path.join(vol, '..data')); // chuyển một phát
  for (const k of Object.keys(data)) if (!fs.existsSync(path.join(vol, k))) fs.symlinkSync(&#96;..data/&#36;{k}&#96;, path.join(vol, k));
  if (old) fs.rmSync(path.join(vol, old), { recursive: true });
}
const tree = () =&gt; fs.readdirSync(vol).sort().map((n) =&gt; {
  const p = path.join(vol, n);
  return fs.lstatSync(p).isSymbolicLink() ? &#96;  &#36;{n} -&gt; &#36;{fs.readlinkSync(p)}&#96; : &#96;  &#36;{n}/&#96;;
}).join('&#92;n');

let child;
const subPathFile = path.join(root, 'opt-banner.txt');
async function startContainer(envData, port) {
  fs.rmSync(subPathFile, { force: true });
  // subPath ghim MỘT tệp thật lúc container khởi động; ở đây hard link cư xử giống vậy
  fs.linkSync(fs.realpathSync(path.join(vol, 'banner.txt')), subPathFile);
  child = fork(here + 'config-server.mjs', {
    env: { ...envData, PORT: String(port), CONFIG_DIR: vol, SUBPATH_FILE: subPathFile },
  });
  await once(child, 'message');
}
const stop = async () =&gt; { const done = once(child, 'exit'); child.kill('SIGTERM'); await done; };
const show = async (label, port) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{port}/config&#96;, { headers: { connection: 'close' } });
  console.log(&#96;&#36;{label.padEnd(34)} &#36;{await r.text()}&#96;);
};

try {
  project(pick('labflow-config.yaml', 'labflow-files'));
  await startContainer(pick('labflow-config.yaml', 'labflow-env'), 19900);
  console.log('thư mục mount lúc đầu:&#92;n' + tree() + '&#92;n');
  await show('1. container vừa chạy', 19900);

  // "kubectl apply -f labflow-config-v2.yaml": đối tượng ở API đổi trước, rồi kubelet mới làm mới volume
  const envV2 = pick('labflow-config-v2.yaml', 'labflow-env');
  await show('2. ConfigMap đã đổi, chưa đồng bộ', 19900);
  project(pick('labflow-config-v2.yaml', 'labflow-files'));
  await show('3. kubelet đã đồng bộ volume', 19900);

  await stop();
  await startContainer(envV2, 19901);
  await show('4. container mới (restart)', 19901);
  console.log('&#92;nthư mục mount sau khi đổi:&#92;n' + tree());
} finally {
  if (child &amp;&amp; child.exitCode === null) child.kill('SIGKILL');
}</code></pre>
<p><strong>04-rollout.mjs</strong></p>
<pre><code class="language-javascript">// 04 — việc nào làm đổi Pod template (và do đó tạo rollout)?
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const deploy = load('labflow-api.yaml')[0];
const cm = (f) =&gt; load(f).find((d) =&gt; d.metadata.name === 'labflow-env');
const sha = (x) =&gt; createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 8);
const clone = (x) =&gt; structuredClone(x);
const annotate = (t, k, v) =&gt; { (t.metadata.annotations ??= {})[k] = v; };

const base = deploy.spec.template;
const cases = [
  ['sửa data của labflow-env', (t) =&gt; {}],
  ['kubectl rollout restart', (t) =&gt; annotate(t, 'kubectl.kubernetes.io/restartedAt', '2026-12-08T10:00:00+07:00')],
  ['gắn annotation băm nội dung', (t) =&gt; annotate(t, 'checksum/config', sha(cm('labflow-config-v2.yaml').data))],
  ['đổi tên: labflow-env-v2', (t) =&gt; { t.spec.containers[0].envFrom[0].configMapRef.name = load('labflow-env-immutable.yaml')[0].metadata.name; }],
];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log('Luật: Deployment chỉ rollout khi .spec.template đổi. Mã băm ở đây là sha256 rút gọn, KHÔNG phải pod-template-hash thật.&#92;n');
console.log(&#96;template đang chạy: &#36;{sha(base)}&#92;n&#96;);
for (const [label, change] of cases) {
  const t = clone(base);
  change(t);
  console.log(&#96;&#36;{label.padEnd(30)} &#36;{sha(t)}  &#36;{sha(t) === sha(base) ? 'KHÔNG rollout — Pod cũ giữ env cũ' : 'CÓ rollout'}&#96;);
}

console.log('&#92;nsửa tại chỗ, rồi 1 trong 2 container tự khởi động lại:');
let live = cm('labflow-config.yaml').data;
const pods = [{ name: 'pod-A', env: live.GREETING }, { name: 'pod-B', env: live.GREETING }];
live = cm('labflow-config-v2.yaml').data;
pods[1].env = live.GREETING; // container khởi động lại được cấu hình từ ConfigMap HIỆN TẠI
for (const p of pods) console.log(&#96;  &#36;{p.name}: GREETING=&#36;{p.env}&#96;);</code></pre>
<p><strong>05-doc-cau-hinh.mjs</strong></p>
<pre><code class="language-javascript">// 05 — biến môi trường LUÔN là chuỗi.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { loadConfig } from './load-config.mjs';

const data = yaml.loadAll(fs.readFileSync(new URL('labflow-config.yaml', import.meta.url), 'utf8'))
  .find((d) =&gt; d.metadata.name === 'labflow-env').data;

console.log(&#96;BOOKING_ENABLED = &#36;{JSON.stringify(data.BOOKING_ENABLED)} (&#36;{typeof data.BOOKING_ENABLED})&#96;);
console.log(&#96;Boolean(giá trị) → &#36;{Boolean(data.BOOKING_ENABLED)}   ← "false" vẫn là chuỗi khác rỗng&#96;);
console.log(&#96;"3" + 1          → &#36;{JSON.stringify(data.MAX_BOOKINGS_PER_DAY + 1)}&#92;n&#96;);

for (const [label, env] of [
  ['đúng tệp của bài', data],
  ['gõ nhầm giá trị', { ...data, BOOKING_ENABLED: 'False', MAX_BOOKINGS_PER_DAY: 'ba' }],
]) {
  try {
    console.log(&#96;&#36;{label}: &#36;{JSON.stringify(loadConfig(env))}&#96;);
  } catch (err) {
    console.log(&#96;&#36;{label}: TỪ CHỐI KHỞI ĐỘNG&#92;n  &#36;{err.message}&#96;);
  }
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>labflow-api.yaml</code>, bỏ dòng <code>optional: true</code> của <code>SENTRY_URL</code>, chạy <code>02-env.mjs</code>, rồi trả lại.</li>
<li>Thêm <code>prefix: CFG_</code> cùng cấp với <code>configMapRef</code> trong <code>envFrom</code>, chạy lại <code>02-env.mjs</code>, so <code>LOG_LEVEL</code> với <code>CFG_LOG_LEVEL</code>, rồi bỏ đi.</li>
<li>Chuyển khối <code>DEFINED_LATER</code> lên trên khối <code>TOO_EARLY</code>, chạy lại, rồi trả lại.</li>
<li>Trong <code>labflow-config-v2.yaml</code>, đổi <code>banner v2</code> thành <code>banner v3</code>, đoán 4 dòng của <code>03-cap-nhat.mjs</code> trước khi chạy.</li>
<li>Nếu có cụm: làm bước 1 đến 3 ở mục 8.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 in dòng <code>LỖI</code> nhắc khoá <code>SENTRY_URL</code>; bước 2 có <code>LOG_LEVEL</code> là <code>debug</code> và <code>CFG_LOG_LEVEL</code> là <code>info</code>; bước 3 <code>TOO_EARLY</code> thành <code>ok</code>; bước 4 dòng 3 có <code>dir</code> là <code>banner v3</code> còn <code>subPath</code> vẫn <code>banner v1</code>. Mốc dự án của chương nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">bài 4.5</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ConfigMap (bảng cấu hình)</span><span class="v">Đối tượng chứa cặp khoá – giá trị không bí mật.</span></div>
<div class="kv"><span class="k">environment variable (biến môi trường)</span><span class="v">Giá trị trao cho tiến trình lúc khởi động.</span></div>
<div class="kv"><span class="k">volume mount (gắn ổ vào thư mục)</span><span class="v">Làm các khoá hiện ra thành tệp trong container.</span></div>
<div class="kv"><span class="k">subPath (đường dẫn con)</span><span class="v">Mount một phần của volume; không nhận cập nhật từ ConfigMap.</span></div>
<div class="kv"><span class="k">rollout (đợt thay Pod dần)</span><span class="v">Chỉ xảy ra khi khuôn Pod đổi.</span></div>
<div class="kv"><span class="k">immutable (bất biến)</span><span class="v">Không sửa được nội dung, chỉ xoá và tạo lại.</span></div>
<div class="kv"><span class="k">symlink (liên kết mềm)</span><span class="v">Tệp “biển chỉ đường” trỏ tới tệp hay thư mục khác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>ConfigMap tách cấu hình không bí mật khỏi ảnh; giá trị trong <code>data</code> là chuỗi, tối đa 1 MiB.</li>
<li><code>env</code> thắng <code>envFrom</code>, cả hai thắng <code>ENV</code> của ảnh; thiếu khoá bắt buộc thì container không khởi động.</li>
<li>Mount thư mục che mất nội dung có sẵn ở thư mục đó.</li>
<li>Env đứng yên, tệp mount đổi sau một lúc, <code>subPath</code> không đổi.</li>
<li>Sửa ConfigMap không tạo rollout; dùng restart, mã băm, hoặc tên có phiên bản.</li>
<li>Muốn quay lui được cấu hình thì đừng sửa tại chỗ.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — ConfigMaps</span><span class="lc-sub">Định nghĩa, giới hạn, cách cập nhật và immutable.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Cấu hình Pod bằng ConfigMap</span><span class="lc-sub">Mọi cách tạo và gắn, kèm ví dụ chạy từng bước.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/configuration/updating-configuration-via-a-configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Cập nhật cấu hình qua ConfigMap</span><span class="lc-sub">Bài hướng dẫn so env, volume và immutable.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/inject-data-application/define-interdependent-environment-variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Biến môi trường phụ thuộc nhau</span><span class="lc-sub">Luật của $(TÊN) và $$.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/fs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — module fs</span><span class="lc-sub">watchFile, watch và những lưu ý của từng cách.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Secrets, and why base64 is not encryption|||4.2 — Secret, và vì sao base64 không phải mã hoá",
      slug: "k8s-4-2-secret",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải mã Secret thật, đưa bí mật vào Pod bằng tệp, tìm các đường đọc trộm qua quyền và bật mã hoá lúc lưu trong etcd đúng thứ tự.",
      content: `${SL('k8s-04-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Secret</span>
<h2>A Secret hides nothing by itself: whoever can read the object has the password</h2>
<p class="lead">How is base64 different from encryption? Where does a password live inside a cluster, and who can get it? After this lesson you can create a Secret properly, hand it to a Pod as a file, find the indirect ways of reading it, and turn on encryption at rest in the right order.</p>
<p>The cluster steps need the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Without a cluster you can still learn: the programs run on Node 22 or newer (install <code>npm install js-yaml@4</code>; programs 01 and 03 also need <code>kubectl</code>, and 01 needs <code>openssl</code>). Program messages are printed in Vietnamese; the text explains the lines that matter. A <strong>manifest</strong> is a YAML file describing an object you want the cluster to have. Every password here is <strong>fake</strong> and contains <code>FAKE</code>. Never paste a real password into an exercise.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — Where secrets live, and where they must not</a>: secrets stay out of code, Git, images and logs, and never get a fallback value. <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 — tmpfs, read-only root, and secrets</a> treated this at container level. This lesson does not repeat that; it answers where a secret lives <strong>inside Kubernetes</strong> and who can read it.</p></div>

<h3>1. A Secret is an envelope, not a safe</h3>
<p><strong>Analogy:</strong> the manager of a restaurant chain puts the safe key in an <strong>envelope</strong> and files it in a drawer. The envelope keeps the key apart from the menu on the wall, and it only travels to the branch that needs it. But the envelope has no lock: whoever holds it can open it.</p>
<p>A <strong>Secret</strong> is a Kubernetes object holding a small amount of sensitive data: a password, a token (a string that grants access), a TLS key (the key used for HTTPS). It resembles the ConfigMap of <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>: key–value pairs, same namespace as the Pod, delivered as environment variables or files. Each Secret is limited to <strong>1 MiB</strong> (about a million bytes).</p>
<table>
<thead><tr><th></th><th>ConfigMap</th><th>Secret</th></tr></thead>
<tbody>
<tr><td>Meant for</td><td>Configuration anyone may see</td><td>Things that grant access: passwords, tokens, private keys</td></tr>
<tr><td>Values in <code>data</code></td><td>Plain text</td><td>Written as base64</td></tr>
<tr><td>Read permission</td><td>Resource <code>configmaps</code></td><td>Resource <code>secrets</code>, granted separately</td></tr>
<tr><td>On the node</td><td>Files in a volume</td><td>Files in a volume backed by <strong>tmpfs</strong> (a file system in memory)</td></tr>
<tr><td>Encrypted out of the box?</td><td>No</td><td><strong>No</strong> (by default)</td></tr>
</tbody>
</table>
<p>A Secret really gives you two things: <em>a separate read permission</em>, and <em>a node only receives the Secrets its own Pods need</em>. Hiding the content is extra work that is yours to do.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you</span><span class="lz-t">create the Secret</span><span class="lz-d">By command or manifest, over HTTPS to the cluster.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">check permission, accept</span><span class="lz-d">The only door for reading and writing objects.</span></div>
<div class="lz-step"><span class="lz-k">3 · etcd</span><span class="lz-t">store</span><span class="lz-d">The cluster's state store. Written <strong>unencrypted</strong> by default.</span></div>
<div class="lz-step"><span class="lz-k">4 · kubelet</span><span class="lz-t">fetch to the node</span><span class="lz-d">The kubelet is the agent on each machine. It fetches only when a Pod on that node needs it.</span></div>
<div class="lz-step"><span class="lz-k">5 · container</span><span class="lz-t">receive file or env</span><span class="lz-d">Already base64-decoded. The app sees the real text.</span></div>
</div>

<h3>2. Writing a Secret: data, stringData and type</h3>
<p>Save as <code>chay/k8s-4-2-secret/secret.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: bai-4-2
---
apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-2
type: Opaque
data:
  DB_USER: bGFiZmxvdw==
stringData:
  DB_PASSWORD: "FAKE-pass-4-2"</code></pre>
<p>The file holds three objects: the namespace, a <strong>ServiceAccount</strong> (an account for a program) named <code>labflow-api</code> that the Pod of section 4 runs as, and the Secret. The ServiceAccount lives here so it already exists when you apply the Deployment. About the Secret:</p>
<ul>
<li><code>data</code>: values that <strong>you have already converted to base64</strong>.</li>
<li><code>stringData</code>: you write plain text, the API server converts it and merges it into <code>data</code>. If a key appears in both, <code>stringData</code> wins. The documentation also notes that <code>stringData</code> does not work well with server-side apply (the mode where the server merges your changes).</li>
<li><code>type</code>: a label saying what kind of content this is. The API server checks the keys that type requires.</li>
</ul>
<table>
<thead><tr><th><code>type</code></th><th>Used for</th><th>Required keys</th></tr></thead>
<tbody>
<tr><td><code>Opaque</code> (default)</td><td>Anything you define</td><td>None enforced</td></tr>
<tr><td><code>kubernetes.io/tls</code></td><td>Certificates for HTTPS (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>)</td><td><code>tls.crt</code>, <code>tls.key</code></td></tr>
<tr><td><code>kubernetes.io/dockerconfigjson</code></td><td>Logging in to a private image registry</td><td><code>.dockerconfigjson</code></td></tr>
<tr><td><code>kubernetes.io/basic-auth</code></td><td>User name and password</td><td><code>username</code> / <code>password</code></td></tr>
<tr><td><code>kubernetes.io/ssh-auth</code></td><td>SSH key</td><td><code>ssh-privatekey</code></td></tr>
</tbody>
</table>
<p>You need not write them by hand: <code>kubectl</code> generates them. Program <code>01-sinh.mjs</code> calls the real <code>kubectl</code> on your machine only (<code>--dry-run=client</code>: print, send nothing). It also re-reads every YAML file of the lesson; files you have not created yet are simply missing from the list. Full source is at the end.</p>
<pre><code class="language-bash">node chay/k8s-4-2-secret/01-sinh.mjs</code></pre>
<div class="out">encryption-config.yaml: EncryptionConfiguration/-
labflow-api.yaml: Deployment/labflow-api
missing-secret.yaml: Pod/missing-secret
rbac.yaml: ServiceAccount/dev-an, ServiceAccount/ci-bot, ServiceAccount/dashboard, ServiceAccount/tls-renewer, Role/debug-pods, Role/deployer, Role/list-everything, Role/one-secret, RoleBinding/dev-an-debug, RoleBinding/ci-bot-deploy, RoleBinding/dashboard-list, RoleBinding/tls-renewer-one
secret.yaml: Namespace/bai-4-2, ServiceAccount/labflow-api, Secret/labflow-db

$ kubectl create secret generic labflow-db --from-literal=DB_PASSWORD=FAKE-pass-4-2 --save-config --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: RkFLRS1wYXNzLTQtMg==
kind: Secret
metadata:
  annotations:
    kubectl.kubernetes.io/last-applied-configuration: |
      {"kind":"Secret","apiVersion":"v1","metadata":{"name":"labflow-db"},"data":{"DB_PASSWORD":"RkFLRS1wYXNzLTQtMg=="}}
  name: labflow-db

$ kubectl create secret docker-registry pull-cred --docker-server=registry.example.invalid --docker-username=ci --docker-password=FAKE-token …
type: kubernetes.io/dockerconfigjson
.dockerconfigjson sau khi giải base64: {"auths":{"registry.example.invalid":{"username":"ci","password":"FAKE-token","auth":"Y2k6RkFLRS10b2tlbg=="}}}

$ kubectl create secret tls labflow-tls --cert=tls.crt --key=tls.key …
type: kubernetes.io/tls
  tls.crt: dòng đầu sau giải mã = -----BEGIN CERTIFICATE-----
  tls.key: dòng đầu sau giải mã = -----BEGIN PRIVATE KEY-----</div>
<p>Notice three things. One: the registry password sits verbatim inside <code>.dockerconfigjson</code> after a single decode. Two: the TLS private key is only base64 too. Three: the <code>--save-config</code> flag copies the whole content into an <strong>annotation</strong> (a note attached to the object) called <code>last-applied-configuration</code>. Ordinary <code>kubectl apply</code> writes this annotation as well. So blurring only the <code>data</code> field in a screenshot is not enough.</p>
<div class="callout warn"><p><strong>Mind your shell history:</strong> <code>--from-literal=DB_PASSWORD=…</code> leaves the password in it. For real values, read from a file with <code>--from-file=DB_PASSWORD=./file</code> and delete the file, or let a secret management tool create the Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>).</p></div>

<h3>3. It can be decoded: base64 is a way of writing, not a lock</h3>
<p><strong>base64</strong> writes any bytes using 64 safe characters (letters, digits, <code>+</code>, <code>/</code>) so binary data fits in a text file. The rule is public and there is <strong>no key at all</strong>. It is like writing in Morse code: anyone with the table reads it at once.</p>
<table>
<thead><tr><th>Name</th><th>Needs a key?</th><th>Can you get the original back?</th><th>Used to</th></tr></thead>
<tbody>
<tr><td><strong>encoding</strong>, e.g. base64</td><td>No</td><td>Anyone can</td><td>Carry data in the right format</td></tr>
<tr><td><strong>encryption</strong>, e.g. AES-GCM</td><td>Yes</td><td>Only with the key</td><td>Hide content</td></tr>
<tr><td><strong>hashing</strong>, e.g. bcrypt</td><td>No</td><td>Cannot be reversed</td><td>Check user passwords</td></tr>
</tbody>
</table>
<pre><code class="language-bash">node chay/k8s-4-2-secret/02-giai-ma.mjs</code></pre>
<div class="out">1) giải data của secret.yaml bằng lệnh base64 của hệ điều hành, không cần khoá nào:
   DB_USER: bGFiZmxvdw==  →  labflow

2) MÔ PHỎNG việc API server gộp stringData vào data:
   DB_USER: bGFiZmxvdw==
   DB_PASSWORD: RkFLRS1wYXNzLTQtMg==

3) cái bẫy dấu xuống dòng:
   printf 'FAKE-pass-4-2' | base64  →  RkFLRS1wYXNzLTQtMg==   13 byte, byte cuối 0x32
   echo   'FAKE-pass-4-2' | base64  →  RkFLRS1wYXNzLTQtMgo=   14 byte, byte cuối 0x0a

4) so với mã hoá thật (AES-256-GCM):
   có đúng khoá  → FAKE-pass-4-2
   sai khoá      → Unsupported state or unable to authenticate data</div>
<p>Part 1 calls the operating system's own <code>base64 -d</code>: one command yields <code>labflow</code>. Part 4 shows how different real encryption is: with the wrong key nothing comes out.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — converting to base64 with <code>echo</code>.</strong> Part 3 above: <code>echo</code> appends a newline (byte <code>0x0a</code>), so the password in the cluster is 14 bytes, not 13. The database rejects the login while the value looks exactly right to your eyes. Use <code>printf '%s'</code> (or <code>echo -n</code> in bash), or simply use <code>stringData</code> and <code>kubectl create secret</code>.</p></div>
<p><strong>What if someone pushes <code>secret.yaml</code> to Git?</strong> Treat the password as leaked, base64 or not. First <em>change the password</em>, only then clean the history (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">a secret that reached Git history</a>). This is a very familiar scene in a student group project such as SWP391: the whole <code>k8s/</code> folder gets <code>git add .</code>, Secret file included. For keeping secrets in Git safely, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>.</p>

<h3>4. Handing a Secret to a Pod: file or environment variable?</h3>
<p>Save as <code>labflow-api.yaml</code>. The user name travels as an environment variable (to show the <code>secretKeyRef</code> syntax). The password travels as a <strong>file</strong> through a volume (storage attached to the Pod) of type <code>secret</code>. The app only receives the <em>path</em> in <code>DB_PASSWORD_FILE</code>.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-4-2
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      serviceAccountName: labflow-api
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'while true; do echo "user=$DB_USER password_bytes=$(wc -c &lt; $DB_PASSWORD_FILE)"; sleep 10; done'
          env:
            - name: DB_USER
              valueFrom:
                secretKeyRef:
                  name: labflow-db
                  key: DB_USER
            - name: DB_PASSWORD_FILE
              value: /run/secrets/labflow/db-password
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/labflow
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: labflow-db
            defaultMode: 0400
            items:
              - key: DB_PASSWORD
                path: db-password</code></pre>
<ul>
<li>The three ways of pointing at a Secret use three different field names. A volume uses <code>secret.secretName</code> (a ConfigMap volume uses <code>configMap.name</code>); taking one key as an env variable uses <code>valueFrom.secretKeyRef</code>; taking every key uses <code>envFrom[].secretRef</code>.</li>
<li><code>serviceAccountName: labflow-api</code>: the Pod runs as the account created in <code>secret.yaml</code>. Without this line the Pod uses the namespace's <code>default</code> ServiceAccount.</li>
<li><code>items</code> delivers only the keys needed and renames the files.</li>
<li><code>defaultMode: 0400</code>: only the file owner may read. The default is <code>0644</code>. If your app runs as an ordinary user and cannot read the file, look at <code>securityContext.fsGroup</code> (sets the owning group of the volume).</li>
<li><code>automountServiceAccountToken: false</code>: do not attach an API token to this Pod, because the app does not call the API. More in chapter 8.</li>
<li>Only containers that declare <code>volumeMounts</code> or <code>env</code> see the secret. Do not give it to a sidecar (a helper container) that does not need it.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Secret labflow-db (in the API)</div><div class="lz-nsub">Two keys: DB_USER and DB_PASSWORD.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">env DB_USER</div><div class="lz-nsub">The kubelet sets it when the container is created.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">file /run/secrets/labflow/db-password</div><div class="lz-nsub">The kubelet writes it into a tmpfs-backed volume, not into a durable file on the node's disk.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">env DB_PASSWORD_FILE</div><div class="lz-nsub">Only a path. Logging it leaks no password.</div></div></div>
</div>
<p><strong>The two other declarations: <code>envFrom</code> and <code>imagePullSecrets</code>.</strong> They sit at two different levels. <code>envFrom</code> belongs to <em>one container</em>: every key of the Secret becomes an environment variable of the same name. <code>imagePullSecrets</code> belongs to <em>the whole Pod</em> (a sibling of <code>containers</code>): the kubelet uses it to log in to the registry when pulling the image, and the app receives nothing from it. The fragment below is only part of a manifest, to show the positions; its image address is fake, so do not apply it:</p>
<pre><code class="language-yaml">spec:                          # the Pod spec (spec.template.spec inside a Deployment)
  imagePullSecrets:            # Pod level, a sibling of containers
    - name: pull-cred
  containers:
    - name: api
      image: registry.example.invalid/labflow-api:1.0
      envFrom:                 # under the container
        - secretRef:
            name: labflow-db</code></pre>
<p>Both Secrets must be in the <strong>same namespace</strong> as the Pod. <code>pull-cred</code> has type <code>kubernetes.io/dockerconfigjson</code>; program 01 only previewed it, so to use one for real run <code>kubectl -n bai-4-2 create secret docker-registry pull-cred …</code> with your registry details. Note that <code>envFrom</code> with <code>labflow-db</code> also puts <code>DB_PASSWORD</code> into env, which is exactly what the text below advises against for passwords.</p>
<p>The app reads it with a small function, <code>read-secret.mjs</code>. It refuses an empty value or a trailing newline, and never prints the value:</p>
<pre><code class="language-javascript">// Read a secret from the file named by &lt;NAME&gt;_FILE. Never fall back to a default value.
// For passwords and tokens only: a PEM key legitimately ends with a newline.
import fs from 'node:fs';

export function readSecret(name, env = process.env) {
  const file = env[&#96;&#36;{name}_FILE&#96;];
  if (!file) throw new Error(&#96;thiếu biến &#36;{name}_FILE&#96;);
  const value = fs.readFileSync(file, 'utf8');
  if (value === '') throw new Error(&#96;tệp của &#36;{name} rỗng&#96;);
  if (/&#92;s$/.test(value)) throw new Error(&#96;&#36;{name} kết thúc bằng khoảng trắng hoặc dấu xuống dòng&#96;);
  return value;
}</code></pre>
<p>A third file, <code>missing-secret.yaml</code>, asks for a key that does not exist:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: missing-secret
  namespace: bai-4-2
spec:
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      env:
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: labflow-db
              key: JWT_SECRET</code></pre>
<p>Program <code>03-vao-pod.mjs</code> builds env and files from those very manifests using <strong>real</strong> processes and files on your machine. It is not a kubelet. Through <code>kubectl label --local</code> (runs locally, no cluster needed) it parses the manifest the way <code>kubectl</code> does.</p>
<pre><code class="language-bash">node chay/k8s-4-2-secret/03-vao-pod.mjs</code></pre>
<div class="out">defaultMode: 0400 trong tệp YAML
  js-yaml 4 đọc ra 400 (bát phân 620)   kubectl đọc ra 256 (bát phân 400)

== labflow-api.yaml (cách của bài: mật khẩu là TỆP)
  tệp /run/secrets/labflow/db-password  quyền 400  13 byte
  env của app: DB_USER, DB_PASSWORD_FILE
  app đọc được mật khẩu dài 13 ký tự

một tiến trình con (kế thừa env của app) in DB_PASSWORD:
  mật khẩu nằm trong env  → FAKE-pass-4-2
  mật khẩu nằm trong tệp  → (không thấy)

một "báo cáo lỗi" lười biếng gửi kèm cả process.env:
  env : LỘ mật khẩu
  tệp : không có mật khẩu (chỉ có đường dẫn)

== tệp có dấu xuống dòng thừa
  TỪ CHỐI: DB_PASSWORD kết thúc bằng khoảng trắng hoặc dấu xuống dòng

== missing-secret.yaml
  LỖI: Secret labflow-db không có khoá JWT_SECRET ⇒ container KHÔNG được khởi động</div>
<table>
<thead><tr><th>Question</th><th>Environment variable</th><th>File in a volume</th></tr></thead>
<tbody>
<tr><td>Do child processes get it automatically?</td><td>Yes, inherited by default</td><td>No; but with the same permissions they can still open it</td></tr>
<tr><td>Ends up in an error report that dumps env?</td><td>Yes</td><td>Only the path does</td></tr>
<tr><td>Secret changes: does a running container see it?</td><td>No, the container must be replaced</td><td>Yes, after a delay (except <code>subPath</code>)</td></tr>
<tr><td>Attacker already running code inside the app?</td><td colspan="2">Reads both. Nothing can be hidden from the app itself.</td></tr>
</tbody>
</table>
<p>A file is no magic. It only removes some kinds of <em>accidental</em> leaks.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming every YAML tool reads <code>0400</code> the same way.</strong> The first three output lines: <code>kubectl</code> reads <code>0400</code> as octal (base 8, a normal Linux file mode), while the <code>js-yaml</code> 4 library reads it as decimal 400, which is mode <code>620</code>. If you write Node scripts that generate or check manifests, this goes wrong silently. In a JSON manifest you must write the decimal number <code>256</code>.</p></div>

<h3>5. Changing a password: a new Secret may not reach the app yet</h3>
<p>Update rules match the ConfigMap rules of <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>: env stays put; a fully mounted directory changes after a while and the app must re-read it; <code>subPath</code> never changes; editing a Secret starts no rollout (gradual replacement of Pods). A Secret can also be <code>immutable: true</code>: once set it cannot be unset and the data cannot be edited; you can only delete and recreate.</p>
<p>What is special about secrets: <strong>you change them in two places</strong>. Editing the Secret does not change the password inside PostgreSQL, and the reverse is also true. Out of step, logins fail. The safe order keeps a window where <em>both old and new work</em>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">issue a new credential</span><span class="lz-d">Create a second database account or API key; the old one stays alive.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">bring it into the cluster</span><span class="lz-d">A Secret with a new name such as <code>labflow-db-v2</code>; point the Deployment at it, which starts a rolling update.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">check every Pod</span><span class="lz-d">Rollout finished, the app connects with the new one.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">revoke the old one</span><span class="lz-d">Remove the old account or key, then delete the old Secret.</span></div>
</div>
<p>The general idea is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — Rotating a secret</a>; Kubernetes only takes care of replacing Pods.</p>

<h3>6. Who can read it? More paths than you think</h3>
<p><strong>RBAC</strong> (role-based access control) works like key cards: a <code>Role</code> says which rooms a card opens, a <code>RoleBinding</code> hands the card to someone. A <strong>ServiceAccount</strong> is an account for a program. RBAC only <em>allows</em>; it has no <em>deny</em>. That is all you need here; <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a> teaches the rest.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Path 1 · API</span><span class="lz-v">Permission to <code>get</code>, <code>list</code> or <code>watch</code> <code>secrets</code>. <strong><code>list</code> returns the contents</strong>, not just names.</span></div>
<div class="lz-layer"><span class="lz-k">Path 2 · create Pods</span><span class="lz-v">Whoever can create a Pod (or Deployment) in a namespace can mount <em>any</em> Secret of that namespace and print it.</span></div>
<div class="lz-layer"><span class="lz-k">Path 3 · exec</span><span class="lz-v">Entering a container that holds the secret exposes its files and env.</span></div>
<div class="lz-layer"><span class="lz-k">Path 4 · infrastructure</span><span class="lz-v">Access to etcd, an etcd backup, a control plane machine, or root on a node running the Pod.</span></div>
</div>
<p>The program examines five familiar characters: the app (ServiceAccount <code>labflow-api</code>, declared in <code>secret.yaml</code> and used by the Pod through <code>serviceAccountName</code>), a developer allowed to debug, a CI bot, a dashboard that "only lists", and a certificate renewal job. File <code>rbac.yaml</code> creates the last four accounts and grants them permissions; <code>labflow-api</code> is deliberately granted nothing.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: dev-an
  namespace: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci-bot
  namespace: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: dashboard
  namespace: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: tls-renewer
  namespace: bai-4-2
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: debug-pods
  namespace: bai-4-2
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list"]
  - apiGroups: [""]
    resources: ["pods/exec"]
    verbs: ["create"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: bai-4-2
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "create", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: list-everything
  namespace: bai-4-2
rules:
  - apiGroups: [""]
    resources: ["pods", "services", "secrets"]
    verbs: ["list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: one-secret
  namespace: bai-4-2
rules:
  - apiGroups: [""]
    resources: ["secrets"]
    resourceNames: ["labflow-tls"]
    verbs: ["get", "update"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-an-debug
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: dev-an
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: debug-pods
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-bot-deploy
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: ci-bot
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dashboard-list
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: dashboard
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: list-everything
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: tls-renewer-one
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: tls-renewer
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: one-secret</code></pre>
<pre><code class="language-bash">node chay/k8s-4-2-secret/04-ai-doc-duoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/secrets-good-practices/
Bỏ qua: ClusterRole, nhóm người dùng, kiểm soát nhận (admission), mọi quyền ngoài namespace bai-4-2.

== Secret labflow-db (đang được một Pod gắn)
  labflow-api  can-i get: no    lấy được giá trị: không
  dev-an       can-i get: no    lấy được giá trị: CÓ — exec vào Pod đang giữ nó
  ci-bot       can-i get: no    lấy được giá trị: CÓ — create deployment gắn Secret; patch deployment gắn Secret
  dashboard    can-i get: no    lấy được giá trị: CÓ — list secrets
  tls-renewer  can-i get: no    lấy được giá trị: không
== Secret labflow-tls (không Pod nào gắn)
  labflow-api  can-i get: no    lấy được giá trị: không
  dev-an       can-i get: no    lấy được giá trị: không
  ci-bot       can-i get: no    lấy được giá trị: CÓ — create deployment gắn Secret; patch deployment gắn Secret
  dashboard    can-i get: no    lấy được giá trị: CÓ — list secrets
  tls-renewer  can-i get: yes   lấy được giá trị: CÓ — get secrets</div>
<p>Compare the two columns: the first answers "can-i get", the second "can obtain the value" (<code>CÓ</code> = yes, <code>không</code> = no). <code>dashboard</code> gets <code>no</code> for <code>get</code> yet obtains everything through <code>list</code>. <code>ci-bot</code> has no mention of <code>secrets</code> in its Role and still gets it. <code>labflow-api</code>, the account the app's Pod runs as, is bound to no Role, yet the app receives its password: the mounting is done by the <strong>kubelet</strong>, so the app needs no API permission. Do not grant one "just in case".</p>
<ul>
<li>For people, restrict <code>get</code>, <code>list</code> and <code>watch</code> on <code>secrets</code>. Leave <code>list</code> and <code>watch</code> to the most trusted system components only.</li>
<li><code>resourceNames</code> can narrow <code>get</code> to one Secret, but it does <strong>not</strong> narrow Pod <code>create</code>.</li>
<li>The built-in <code>view</code> ClusterRole cannot see Secrets; <code>edit</code> can. Granting <code>edit</code> "so developers can work" also hands them that namespace's passwords.</li>
<li>Separate namespaces by environment and team: permission to create Pods in dev cannot touch prod Secrets.</li>
</ul>

<h3>7. Encryption at rest: locking the drawer inside etcd</h3>
<p><strong>Encryption at rest</strong> means encrypting data before it is written to storage. By default the API server writes Secrets to etcd <strong>unencrypted</strong>: anyone who can read the disk or an etcd backup reads the passwords, with no RBAC permission needed. (etcd keeps data consistent across machines with the Raft algorithm; the <a href="/courses/distributed-systems">Distributed Systems</a> course will cover it in depth.)</p>
<p>You enable it with an <code>EncryptionConfiguration</code> file given to <code>kube-apiserver</code> through the <code>--encryption-provider-config</code> flag. Save as <code>encryption-config.yaml</code>. The key below is <strong>fake</strong>, for the simulation only:</p>
<pre><code class="language-yaml">apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - secretbox:
          keys:
            - name: key1
              secret: RkFLRS1kZW1vLWtleS1kby1ub3QtdXNlLTMyYnl0ZXM=
      - identity: {}</code></pre>
<p>The most important rule: <strong>the first provider is used for writing</strong>; every provider in the list may be tried for reading. A <em>provider</em> is a method of encryption.</p>
<table>
<thead><tr><th>Provider</th><th>What the official documentation says</th></tr></thead>
<tbody>
<tr><td><code>identity</code></td><td>No encryption at all (the default behaviour)</td></tr>
<tr><td><code>secretbox</code></td><td>Strong; a 32-byte key kept in the config file</td></tr>
<tr><td><code>aesgcm</code></td><td>Not recommended without automated key rotation</td></tr>
<tr><td><code>aescbc</code></td><td>Not recommended (weak against padding oracle attacks)</td></tr>
<tr><td><code>kms</code> v2</td><td>Hands the master key to an external key management service (KMS); a good choice when you have one. <code>kms</code> v1 is deprecated</td></tr>
</tbody>
</table>
<p>Program <code>05-ma-hoa-luc-luu.mjs</code> reads that file and imitates etcd with a <code>Map</code>. It borrows ChaCha20-Poly1305 to play the part of <code>secretbox</code>, so byte counts do <strong>not</strong> match a real cluster. Column <code>trong etcd</code> means "inside etcd", <code>qua API</code> means "through the API".</p>
<pre><code class="language-bash">node chay/k8s-4-2-secret/05-ma-hoa-luc-luu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/encrypt-data/
Bỏ qua: định dạng protobuf, thuật toán thật của secretbox, KMS, nhiều control plane.

== A. mặc định: chưa cấu hình gì
  old-db   trong etcd: FAKE-old-pass                                qua API: FAKE-old-pass

== B. bật cấu hình (secretbox đứng đầu), rồi tạo Secret mới
  old-db   trong etcd: FAKE-old-pass                                qua API: FAKE-old-pass
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: FAKE-new-jwt

== C. ghi lại mọi Secret: get -o json | replace -f -
  old-db   trong etcd: k8s:enc:secretbox:v1:key1:&lt;41 byte khó đọc&gt;  qua API: FAKE-old-pass
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: FAKE-new-jwt

== D. nếu đánh mất khoá key1 (cấu hình chỉ còn identity)
  old-db   trong etcd: k8s:enc:secretbox:v1:key1:&lt;41 byte khó đọc&gt;  qua API: LỖI: không provider nào đọc được
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: LỖI: không provider nào đọc được

== E. nếu đảo thứ tự, identity đứng đầu, rồi tạo thêm một Secret
  old-db   trong etcd: k8s:enc:secretbox:v1:key1:&lt;41 byte khó đọc&gt;  qua API: FAKE-old-pass
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: FAKE-new-jwt
  later    trong etcd: FAKE-later                                   qua API: FAKE-later</div>
<ul>
<li><strong>B:</strong> after enabling, <code>old-db</code> is <em>still in the clear</em>. The setting only affects the next write.</li>
<li><strong>C:</strong> every Secret has to be rewritten.</li>
<li><strong>D:</strong> lose the key and you lose the data. Back the key up and store it <em>apart from</em> the etcd backups.</li>
<li><strong>E:</strong> put <code>identity</code> first and new Secrets are written in the clear again, while the API still reads everything normally, so it is hard to notice.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">make a key, write the config</span><span class="lz-d">Encrypting provider first, <code>identity</code> last so old data stays readable.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">give it to every API server</span><span class="lz-d">With several control plane machines, do each one.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">rewrite old Secrets</span><span class="lz-d"><code>kubectl get secrets --all-namespaces -o json | kubectl replace -f -</code></span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">verify in etcd</span><span class="lz-d">The value must start with <code>k8s:enc:</code>.</span></div>
</div>
<p>What encryption at rest <strong>covers and what it does not</strong>:</p>
<table>
<thead><tr><th>The attacker has</th><th>Does encryption at rest stop them?</th></tr></thead>
<tbody>
<tr><td>etcd disk or backup, but no key</td><td><strong>Yes</strong></td></tr>
<tr><td>Permission to <code>get/list secrets</code> or to create Pods</td><td>No: the API server decrypts for them</td></tr>
<tr><td>Root on a control plane machine (where the key file is)</td><td>Not with a key in a file; KMS helps partly</td></tr>
<tr><td>Root on a node running the Pod</td><td>No: the kubelet receives the decrypted value</td></tr>
</tbody>
</table>
<p>On a managed cluster (the cloud provider runs the control plane) you cannot change API server flags; read that service's documentation for its defaults and how to enable KMS. Deeper etcd security will be covered in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course.</p>

<h3>8. Run it on your kind cluster</h3>
<p>Work inside <code>chay/k8s-4-2-secret</code>, with the context set to the <code>labflow</code> cluster.</p>
<p><strong>Step 1 — create, look, decode.</strong></p>
<pre><code class="language-bash">kubectl apply -f secret.yaml -f labflow-api.yaml
kubectl -n bai-4-2 describe secret labflow-db
kubectl -n bai-4-2 get secret labflow-db -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
kubectl -n bai-4-2 get secret labflow-db -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>describe</code> lists key names and byte counts without printing values; the <code>jsonpath</code> command prints the fake password; the <code>-o yaml</code> output has <code>data</code> (no more <code>stringData</code>) and a <code>last-applied-configuration</code> annotation repeating what you applied. <strong>Done when:</strong> you find the password in two different places of the last output.</p></div>
<p><strong>Step 2 — look from inside the Pod.</strong></p>
<pre><code class="language-bash">kubectl -n bai-4-2 rollout status deployment/labflow-api
kubectl -n bai-4-2 logs deployment/labflow-api --tail=2
kubectl -n bai-4-2 exec deployment/labflow-api -- ls -laL /run/secrets/labflow
kubectl -n bai-4-2 exec deployment/labflow-api -- sh -c 'mount | grep /run/secrets'
kubectl -n bai-4-2 exec deployment/labflow-api -- env</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the log shows <code>user=labflow</code> and 13 bytes; <code>db-password</code> is readable by its owner only; the mount line says <code>tmpfs</code>; <code>env</code> contains <code>DB_USER</code> and <code>DB_PASSWORD_FILE</code> but no password. <strong>Done when:</strong> all four hold.</p></div>
<p><strong>Step 3 — ask about permissions.</strong></p>
<pre><code class="language-bash">kubectl apply -f rbac.yaml
SA=system:serviceaccount:bai-4-2
kubectl -n bai-4-2 auth can-i get secrets/labflow-db --as=$SA:dashboard
kubectl -n bai-4-2 auth can-i list secrets --as=$SA:dashboard
kubectl -n bai-4-2 get secrets -o yaml --as=$SA:dashboard
kubectl -n bai-4-2 auth can-i create deployments.apps --as=$SA:ci-bot
kubectl -n bai-4-2 auth can-i create pods --subresource=exec --as=$SA:dev-an
kubectl apply -f missing-secret.yaml
kubectl -n bai-4-2 describe pod missing-secret</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>dashboard</code> gets <code>no</code> for <code>get</code> but <code>yes</code> for <code>list</code>, and <code>get secrets -o yaml</code> returns the <code>data</code>; the questions for <code>ci-bot</code> and <code>dev-an</code> both answer <code>yes</code>; the <code>missing-secret</code> Pod never reaches Running and its Events mention the key <code>JWT_SECRET</code>. <strong>Done when:</strong> you have read the password yourself with an account that was told <code>no</code> for <code>get</code>.</p></div>
<p><strong>Step 4 — look straight into etcd.</strong> Only on your own learning cluster.</p>
<pre><code class="language-bash">kubectl -n kube-system exec etcd-labflow-control-plane -- etcdctl &#92;
  --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  get /registry/secrets/bai-4-2/labflow-db</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a block of bytes with odd characters in which <code>FAKE-pass-4-2</code> is <strong>readable directly</strong>, no base64 decoding needed. <strong>Done when:</strong> you see that string. If the etcd Pod is not found, list it with <code>kubectl -n kube-system get pods -l component=etcd</code> and use the real name.</p></div>
<p><strong>Step 5 (optional) — enable encryption on a throwaway cluster.</strong> A mistake in the API server's file makes the cluster stop answering, so do not do this on <code>labflow</code>.</p>
<pre><code class="language-bash">kind create cluster --name enc
kubectl create secret generic before --from-literal=p=FAKE-before

cp encryption-config.yaml enc-local.yaml
openssl rand -base64 32      # paste the result into the secret field of enc-local.yaml
docker exec enc-control-plane mkdir -p /etc/kubernetes/enc
docker cp enc-local.yaml enc-control-plane:/etc/kubernetes/enc/enc.yaml
docker cp enc-control-plane:/etc/kubernetes/manifests/kube-apiserver.yaml ./kube-apiserver.yaml
cp kube-apiserver.yaml kube-apiserver.backup.yaml</code></pre>
<p><strong>Before editing, know what this file is.</strong> In a kind cluster the API server is a <strong>static Pod</strong>: a Pod that the node's kubelet builds by itself from a file on the node, without being told by an API server. The kubelet watches the directory <code>/etc/kubernetes/manifests</code>; when a file there changes, it recreates the matching Pod. That is why copying the edited file in is enough to restart the API server. <code>hostPath</code> mounts a directory of the <em>node</em> into the Pod: it is what lets the API server container read the <code>enc.yaml</code> you just copied onto the node (with kind, the "node" is the Docker container <code>enc-control-plane</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">on the node</span><span class="lz-t">/etc/kubernetes/enc/enc.yaml</span><span class="lz-d">The key file, copied up with <code>docker cp</code>.</span></div>
<div class="lz-step"><span class="lz-k">hostPath + volumeMounts</span><span class="lz-t">mounted into the Pod</span><span class="lz-d">The API server container sees that same directory, read-only.</span></div>
<div class="lz-step"><span class="lz-k">flag in command</span><span class="lz-t">--encryption-provider-config</span><span class="lz-d">Tells the API server which file to read.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">recreates the Pod</span><span class="lz-d">Happens when the manifest file on the node is replaced.</span></div>
</div>
<p>Open <code>kube-apiserver.yaml</code> and add three things (keep the file's indentation):</p>
<pre><code class="language-yaml"># in the command of the kube-apiserver container
    - --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
# in the volumeMounts of that container
    - name: enc
      mountPath: /etc/kubernetes/enc
      readOnly: true
# in the volumes of the Pod
  - name: enc
    hostPath:
      path: /etc/kubernetes/enc
      type: DirectoryOrCreate</code></pre>
<pre><code class="language-bash">docker cp kube-apiserver.yaml enc-control-plane:/etc/kubernetes/manifests/kube-apiserver.yaml
# wait for the API server to restart. This must print a line with the new flag before you go on
kubectl -n kube-system get pod -l component=kube-apiserver -o yaml | grep encryption-provider-config
kubectl get --raw=/readyz          # must answer ok</code></pre>
<p><strong>What if the API server does not come back?</strong> While it restarts, <code>kubectl</code> failing to connect is normal; try again. If it is still failing after a few minutes, <code>kubectl</code> cannot help any more, because it goes through that very API server. Go into the node with <code>docker exec</code>: read the error first, then put the backup back.</p>
<pre><code class="language-bash"># find the ID of the kube-apiserver container (exited ones too), then read its log
docker exec enc-control-plane crictl ps -a
docker exec enc-control-plane crictl logs &lt;id&gt;
# no new container at all (for example broken YAML indentation): read the kubelet log
docker exec enc-control-plane journalctl -u kubelet --no-pager --since "10 min ago"
# restore the original file; the kubelet rebuilds the API server as it was
docker cp kube-apiserver.backup.yaml enc-control-plane:/etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<p>If that still fails, run <code>kind delete cluster --name enc</code> and redo step 5 from the start: this cluster exists to be thrown away. Once the API server answers <code>ok</code> <em>and</em> the <code>grep</code> command prints the new flag, carry on:</p>
<pre><code class="language-bash">kubectl create secret generic after --from-literal=p=FAKE-after

read_etcd() {
  kubectl -n kube-system exec etcd-enc-control-plane -- etcdctl &#92;
    --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
    --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
    get /registry/secrets/default/$1
}
read_etcd after
read_etcd before
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
read_etcd before

kind delete cluster --name enc
rm enc-local.yaml kube-apiserver.yaml kube-apiserver.backup.yaml
kubectl config use-context kind-labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> once the API server is back, <code>after</code> in etcd starts with <code>k8s:enc:secretbox:v1:key1:</code> and <code>FAKE-after</code> cannot be read; <code>before</code> still shows <code>FAKE-before</code> until after the <code>replace</code> command. <strong>Done when:</strong> you have seen states A, B and C of the simulation on a real etcd.</p></div>

<h3>9. When it breaks: look in the right place</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">CreateContainerConfigError</div><div class="lz-nsub">Usually a <code>secretKeyRef</code> pointing at a missing Secret or key. Read the Events; check name, key, namespace.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Stuck in ContainerCreating</div><div class="lz-nsub">Events show <code>FailedMount</code>: the volume points at a Secret that does not exist.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">ImagePullBackOff with a private registry</div><div class="lz-nsub">One cause: missing <code>imagePullSecrets</code> (the registry login Secret, declared at Pod level; see the YAML in section 4), the Secret in the wrong namespace, or an expired token.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">"Wrong password" although it looks right</div><div class="lz-nsub">Count the bytes: a stray newline. Or an old Pod still holds the old env.</div></div></div>
</div>
<p>While debugging, do not print the password. Printing its <em>length</em> or comparing hashes is enough.</p>

<h3>10. Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">Checks RBAC, turns <code>stringData</code> into <code>data</code>, encrypts before writing and decrypts when reading.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Stores exactly what the API server hands over: clear or encrypted. It does not encrypt values on its own.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler, controller manager</span><span class="lz-v">Pick nodes and create Pods; they do not need the secret's value for that.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Fetches Secrets for Pods on its node, writes tmpfs, sets env, deletes its copy when the Pod is deleted.</span></div>
<div class="lz-layer"><span class="lz-k">container</span><span class="lz-v">Sees the real value. From here on, safety is your code's job.</span></div>
</div>

<h3>11. The attacker's view</h3>
<p>Attackers need not break any cipher. They look for one of the four paths of section 6: a kubeconfig (cluster login file) left on a laptop, a CI bot token printed in a log, a dashboard with <code>list secrets</code> exposed to the Internet, or an etcd backup in a public storage bucket. Sometimes the hole is in the cluster itself: <strong>CVE-2018-1002105</strong> (published 12/2018) was a flaw in how the API server handled connection upgrades, allowing privilege escalation, rated high severity. Since read access goes through the API server, a flaw there reaches Secrets too.</p>
<p><strong>Defence:</strong> least privilege; upgrade the cluster on a schedule; enable the audit log (a record of who called which API) and watch for unusual reads of <code>secrets</code>; if you suspect a leak, <em>change the value first</em>, investigate afterwards.</p>

<h3>12. For cuongthai.com: one VPS does not need Kubernetes Secrets yet</h3>
<p>cuongthai.com runs Docker Compose on one VPS. At that scale an environment file kept outside the Git repository, mode <code>600</code>, readable by the deploy account only, is a reasonable choice. Anyone with root on the machine can read everything, and installing Kubernetes does not change that fact.</p>
<p>Kubernetes Secrets are worth it when several nodes need the same secret, several people or teams need different permissions, you want to connect a secret management system, or you need a central audit log. Moving from <code>.env</code> to a Secret without tightening RBAC or encrypting at rest makes you <em>no safer</em>; you only moved the hiding place.</p>

<h3>How companies do it</h3>
<ul>
<li>Application manifests live in Git and are reviewed; secret values are <strong>not</strong> there in the clear. They use Sealed Secrets or External Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>).</li>
<li>One namespace or one cluster per environment, with entirely different secrets. A leaked dev key opens nothing in prod.</li>
<li>Developers usually cannot read production Secrets or create Pods there; changes go through CI or GitOps (the cluster copies what Git says).</li>
<li>Encryption at rest is enabled, preferably with KMS; etcd backups are protected like secrets.</li>
<li>There is a runbook for a leaked secret: who revokes, in what order to rotate, what to check afterwards.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) "Is a Secret safer than a ConfigMap?"</strong><br>Sample: it can be managed separately (own RBAC permission, tmpfs, sent only to nodes that need it), but base64 is not encryption and etcd stores it in the clear by default.<br><em>Follow-up:</em> "Then why base64?" To carry binary data in YAML/JSON.<br><em>Common mistake:</em> "Secrets are encrypted already."</p>
<p><strong>(Intern/fresher) "How can a Secret reach a Pod, and which would you pick?"</strong><br>Sample: env, <code>envFrom</code>, a file through a volume, and <code>imagePullSecrets</code> for registries. For passwords, prefer a file.<br><em>Follow-up:</em> "Why?" env is inherited by child processes, often lands in error reports, and does not update.<br><em>Common mistake:</em> claiming that with a file "hackers cannot read it".</p>
<p><strong>(1–2 years) "Someone lacks get on secrets. Can they still read one?"</strong><br>Sample: possibly, with <code>list</code>/<code>watch</code>, the right to create Pods or Deployments in the namespace, or exec into a Pod using it.<br><em>Follow-up:</em> "How do you close the Pod-creation path?" Do not grant create in namespaces holding sensitive secrets; split namespaces; go through GitOps.<br><em>Common mistake:</em> believing <code>resourceNames</code> blocks it.</p>
<p><strong>(3+ years) "How do you enable encryption at rest on a running cluster, and what does it not solve?"</strong><br>Sample: add a provider at the front, keep <code>identity</code> to read old data, apply to every API server, rewrite all Secrets, verify in etcd; back up the key. It does not stop anyone with access through the API.<br><em>Follow-up:</em> "How do you rotate the key?" Add the new key second on all API servers, restart, move it first, restart, rewrite Secrets, only then drop the old key.<br><em>Common mistake:</em> forgetting to rewrite old data.</p>

<h3>Full source of the programs</h3>
<p>Keep them in the same folder as the YAML files and <code>read-secret.mjs</code>.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — real kubectl (client only) builds Secrets; js-yaml re-reads every manifest of the lesson.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('./', import.meta.url));
const tmp = dir + '../../tmp/k8s-4-2/';
fs.mkdirSync(tmp, { recursive: true });
const env = { ...process.env, KUBECONFIG: tmp + 'no-such-kubeconfig' };
const create = (...args) =&gt; execFileSync('kubectl', ['create', 'secret', ...args, '--dry-run=client', '-o', 'yaml'], { cwd: tmp, env, encoding: 'utf8' });

for (const f of fs.readdirSync(dir).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(dir + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);
}

console.log('&#92;n$ kubectl create secret generic labflow-db --from-literal=DB_PASSWORD=FAKE-pass-4-2 --save-config --dry-run=client -o yaml');
process.stdout.write(create('generic', 'labflow-db', '--from-literal=DB_PASSWORD=FAKE-pass-4-2', '--save-config'));

console.log('&#92;n$ kubectl create secret docker-registry pull-cred --docker-server=registry.example.invalid --docker-username=ci --docker-password=FAKE-token …');
const reg = yaml.load(create('docker-registry', 'pull-cred', '--docker-server=registry.example.invalid', '--docker-username=ci', '--docker-password=FAKE-token'));
console.log('type:', reg.type);
console.log('.dockerconfigjson sau khi giải base64:', Buffer.from(reg.data['.dockerconfigjson'], 'base64').toString());

// a throwaway self-signed certificate, only for this demo
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=labflow.local', '-keyout', 'tls.key', '-out', 'tls.crt'], { cwd: tmp, stdio: 'ignore' });
console.log('&#92;n$ kubectl create secret tls labflow-tls --cert=tls.crt --key=tls.key …');
const tls = yaml.load(create('tls', 'labflow-tls', '--cert=tls.crt', '--key=tls.key'));
console.log('type:', tls.type);
for (const [k, v] of Object.entries(tls.data)) {
  console.log(&#96;  &#36;{k}: dòng đầu sau giải mã = &#36;{Buffer.from(v, 'base64').toString().split('&#92;n')[0]}&#96;);
}
fs.rmSync(tmp + 'tls.key');
fs.rmSync(tmp + 'tls.crt');</code></pre>
<p><strong>02-giai-ma.mjs</strong></p>
<pre><code class="language-javascript">// 02 — base64 can be reversed by anyone; encryption needs a key.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import yaml from 'js-yaml';

const secret = yaml.loadAll(fs.readFileSync(new URL('secret.yaml', import.meta.url), 'utf8')).find((d) =&gt; d.kind === 'Secret');
const base64 = (input, ...args) =&gt; execFileSync('base64', args, { input }).toString();

console.log('1) giải data của secret.yaml bằng lệnh base64 của hệ điều hành, không cần khoá nào:');
for (const [k, v] of Object.entries(secret.data)) console.log(&#96;   &#36;{k}: &#36;{v}  →  &#36;{base64(v, '-d')}&#96;);

// what the API server stores: data + stringData merged, stringData wins on the same key
const stored = { ...secret.data };
for (const [k, v] of Object.entries(secret.stringData ?? {})) stored[k] = Buffer.from(v).toString('base64');
console.log('&#92;n2) MÔ PHỎNG việc API server gộp stringData vào data:');
for (const [k, v] of Object.entries(stored)) console.log(&#96;   &#36;{k}: &#36;{v}&#96;);

console.log('&#92;n3) cái bẫy dấu xuống dòng:');
for (const [label, input] of [["printf 'FAKE-pass-4-2'", 'FAKE-pass-4-2'], ["echo   'FAKE-pass-4-2'", 'FAKE-pass-4-2&#92;n']]) {
  const encoded = base64(input).trim();
  const decoded = Buffer.from(encoded, 'base64');
  console.log(&#96;   &#36;{label} | base64  →  &#36;{encoded.padEnd(22)} &#36;{decoded.length} byte, byte cuối 0x&#36;{decoded.at(-1).toString(16).padStart(2, '0')}&#96;);
}

console.log('&#92;n4) so với mã hoá thật (AES-256-GCM):');
const key = randomBytes(32), iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const box = Buffer.concat([cipher.update('FAKE-pass-4-2'), cipher.final()]);
const tag = cipher.getAuthTag();
const open = (k) =&gt; {
  const d = createDecipheriv('aes-256-gcm', k, iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(box), d.final()]).toString();
};
console.log('   có đúng khoá  →', open(key));
try { open(randomBytes(32)); } catch (err) { console.log('   sai khoá      →', err.message); }</code></pre>
<p><strong>03-vao-pod.mjs</strong> (writes temporary files to <code>tmp/k8s-4-2/pod</code>, two levels above the program folder; a mode like <code>400</code> is fully meaningful on macOS and Linux only)</p>
<pre><code class="language-javascript">// 03 — REAL files + REAL processes on this machine. Builds env and files from the lesson's YAML,
// then compares what leaks by itself. This is not a kubelet.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { readSecret } from './read-secret.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(here + f, 'utf8'));
// kubectl itself parses the manifest: it reads 0400 as OCTAL, js-yaml 4 reads it as decimal 400
const viaKubectl = (f) =&gt; JSON.parse(execFileSync('kubectl', ['label', '--local', '-f', here + f, 'demo=1', '-o', 'json'],
  { env: { ...process.env, KUBECONFIG: here + 'no-such-kubeconfig' }, encoding: 'utf8' }));
const secret = load('secret.yaml').find((d) =&gt; d.kind === 'Secret');
const data = {
  ...Object.fromEntries(Object.entries(secret.data).map(([k, v]) =&gt; [k, Buffer.from(v, 'base64').toString()])),
  ...secret.stringData,
};
const root = path.join(here, '../../tmp/k8s-4-2/pod');
fs.rmSync(root, { recursive: true, force: true });

function start(file) {
  const doc = viaKubectl(file);
  const spec = doc.spec.template?.spec ?? doc.spec;
  const container = spec.containers[0];
  const env = {};
  for (const e of container.env ?? []) {
    const ref = e.valueFrom?.secretKeyRef;
    if (ref &amp;&amp; data[ref.key] === undefined &amp;&amp; !ref.optional) {
      throw new Error(&#96;Secret &#36;{ref.name} không có khoá &#36;{ref.key} ⇒ container KHÔNG được khởi động&#96;);
    }
    env[e.name] = ref ? data[ref.key] : e.value;
  }
  for (const m of container.volumeMounts ?? []) {
    const vol = spec.volumes.find((v) =&gt; v.name === m.name).secret;
    const dir = path.join(root, m.mountPath);
    fs.mkdirSync(dir, { recursive: true });
    for (const item of vol.items) {
      const target = path.join(dir, item.path);
      fs.writeFileSync(target, data[item.key]);
      fs.chmodSync(target, vol.defaultMode);
      console.log(&#96;  tệp &#36;{m.mountPath}/&#36;{item.path}  quyền &#36;{(fs.statSync(target).mode &amp; 0o777).toString(8)}  &#36;{data[item.key].length} byte&#96;);
      env.DB_PASSWORD_FILE = target; // on this machine the "mount" lives under tmp/
    }
  }
  return env;
}

const rawMode = load('labflow-api.yaml')[0].spec.template.spec.volumes[0].secret.defaultMode;
const realMode = viaKubectl('labflow-api.yaml').spec.template.spec.volumes[0].secret.defaultMode;
console.log('defaultMode: 0400 trong tệp YAML');
console.log(&#96;  js-yaml 4 đọc ra &#36;{rawMode} (bát phân &#36;{rawMode.toString(8)})   kubectl đọc ra &#36;{realMode} (bát phân &#36;{realMode.toString(8)})&#92;n&#96;);

console.log('== labflow-api.yaml (cách của bài: mật khẩu là TỆP)');
const fileEnv = start('labflow-api.yaml');
console.log('  env của app:', Object.keys(fileEnv).join(', '));
console.log('  app đọc được mật khẩu dài', readSecret('DB_PASSWORD', fileEnv).length, 'ký tự');

// the other way: password straight in an environment variable
const envStyle = { DB_USER: data.DB_USER, DB_PASSWORD: data.DB_PASSWORD };
const child = (env) =&gt; execFileSync(process.execPath, ['-e', 'console.log(process.env.DB_PASSWORD ?? "(không thấy)")'], { env, encoding: 'utf8' }).trim();
const crashReport = (env) =&gt; JSON.stringify({ error: 'connect failed', env });

console.log('&#92;nmột tiến trình con (kế thừa env của app) in DB_PASSWORD:');
console.log('  mật khẩu nằm trong env  →', child(envStyle));
console.log('  mật khẩu nằm trong tệp  →', child(fileEnv));
console.log('&#92;nmột "báo cáo lỗi" lười biếng gửi kèm cả process.env:');
console.log('  env :', crashReport(envStyle).includes(data.DB_PASSWORD) ? 'LỘ mật khẩu' : 'không có mật khẩu');
console.log('  tệp :', crashReport(fileEnv).includes(data.DB_PASSWORD) ? 'LỘ mật khẩu' : 'không có mật khẩu (chỉ có đường dẫn)');

console.log('&#92;n== tệp có dấu xuống dòng thừa');
const bad = path.join(root, 'bad-password');
fs.writeFileSync(bad, data.DB_PASSWORD + '&#92;n');
try { readSecret('DB_PASSWORD', { DB_PASSWORD_FILE: bad }); } catch (err) { console.log('  TỪ CHỐI:', err.message); }

console.log('&#92;n== missing-secret.yaml');
try { start('missing-secret.yaml'); } catch (err) { console.log('  LỖI:', err.message); }</code></pre>
<p><strong>04-ai-doc-duoc.mjs</strong></p>
<pre><code class="language-javascript">// 04 — SIMULATION: who can get hold of the value of one Secret? Reads secret.yaml and rbac.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
// ServiceAccount labflow-api is in secret.yaml; the other accounts and every Role are in rbac.yaml
const docs = [...load('secret.yaml'), ...load('rbac.yaml')];
const roles = new Map(docs.filter((d) =&gt; d.kind === 'Role').map((d) =&gt; [d.metadata.name, d.rules]));
const bindings = docs.filter((d) =&gt; d.kind === 'RoleBinding');
const accounts = docs.filter((d) =&gt; d.kind === 'ServiceAccount').map((d) =&gt; d.metadata.name);
const rulesOf = (who) =&gt; bindings.filter((b) =&gt; b.subjects.some((s) =&gt; s.name === who)).flatMap((b) =&gt; roles.get(b.roleRef.name));

// RBAC is allow-only: one matching rule is enough, there is no "deny"
function can(who, verb, group, resource, name) {
  return rulesOf(who).some((r) =&gt; r.apiGroups.includes(group) &amp;&amp; r.resources.includes(resource) &amp;&amp; r.verbs.includes(verb)
    &amp;&amp; (!r.resourceNames || verb === 'create' || r.resourceNames.includes(name)));
}

function paths(who, name, mounted) {
  const found = [];
  for (const verb of ['get', 'list', 'watch']) if (can(who, verb, '', 'secrets', name)) found.push(&#96;&#36;{verb} secrets&#96;);
  if (can(who, 'create', '', 'pods')) found.push('tạo Pod gắn Secret');
  for (const verb of ['create', 'patch']) if (can(who, verb, 'apps', 'deployments')) found.push(&#96;&#36;{verb} deployment gắn Secret&#96;);
  if (mounted &amp;&amp; can(who, 'create', '', 'pods/exec')) found.push('exec vào Pod đang giữ nó');
  return found;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/secrets-good-practices/');
console.log('Bỏ qua: ClusterRole, nhóm người dùng, kiểm soát nhận (admission), mọi quyền ngoài namespace bai-4-2.&#92;n');
for (const [name, mounted] of [['labflow-db', true], ['labflow-tls', false]]) {
  console.log(&#96;== Secret &#36;{name} (&#36;{mounted ? 'đang được một Pod gắn' : 'không Pod nào gắn'})&#96;);
  for (const who of accounts) {
    const direct = can(who, 'get', '', 'secrets', name);
    const found = paths(who, name, mounted);
    console.log(&#96;  &#36;{who.padEnd(12)} can-i get: &#36;{direct ? 'yes' : 'no '}   lấy được giá trị: &#36;{found.length ? &#96;CÓ — &#36;{found.join('; ')}&#96; : 'không'}&#96;);
  }
}</code></pre>
<p><strong>05-ma-hoa-luc-luu.mjs</strong></p>
<pre><code class="language-javascript">// 05 — SIMULATION of encryption at rest. Reads encryption-config.yaml; the "etcd" is a Map.
import fs from 'node:fs';
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import yaml from 'js-yaml';

const config = yaml.load(fs.readFileSync(new URL('encryption-config.yaml', import.meta.url), 'utf8'));
const providers = config.resources.find((r) =&gt; r.resources.includes('secrets')).providers;
const withIdentityFirst = [{ identity: {} }, ...providers.filter((p) =&gt; !p.identity)];
const etcd = new Map();

// stand-in cipher: ChaCha20-Poly1305 (the real secretbox provider uses a different algorithm and format)
function encrypt(list, plain) {
  const [kind, body] = Object.entries(list[0])[0]; // the FIRST provider writes
  if (kind === 'identity') return Buffer.from(plain);
  const { name, secret } = body.keys[0];
  const nonce = randomBytes(12);
  const c = createCipheriv('chacha20-poly1305', Buffer.from(secret, 'base64'), nonce, { authTagLength: 16 });
  const sealed = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([Buffer.from(&#96;k8s:enc:&#36;{kind}:v1:&#36;{name}:&#96;), nonce, c.getAuthTag(), sealed]);
}

function decrypt(list, stored) {
  const head = stored.toString('latin1').match(/^k8s:enc:(&#92;w+):v1:([^:]+):/);
  for (const p of list) {
    const [kind, body] = Object.entries(p)[0];
    if (!head) { if (kind === 'identity') return stored.toString(); continue; }
    const key = kind === head[1] &amp;&amp; body.keys?.find((k) =&gt; k.name === head[2]);
    if (!key) continue;
    const rest = stored.subarray(head[0].length);
    const d = createDecipheriv('chacha20-poly1305', Buffer.from(key.secret, 'base64'), rest.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(rest.subarray(12, 28));
    return Buffer.concat([d.update(rest.subarray(28)), d.final()]).toString();
  }
  throw new Error('không provider nào đọc được');
}

const look = (name) =&gt; {
  const raw = etcd.get(name).toString('latin1');
  const head = raw.match(/^k8s:enc:&#92;w+:v1:[^:]+:/);
  return head ? &#96;&#36;{head[0]}&lt;&#36;{etcd.get(name).length - head[0].length} byte khó đọc&gt;&#96; : raw;
};
const dump = (title, list) =&gt; {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  for (const name of etcd.keys()) {
    let api;
    try { api = decrypt(list, etcd.get(name)); } catch (err) { api = &#96;LỖI: &#36;{err.message}&#96;; }
    console.log(&#96;  &#36;{name.padEnd(8)} trong etcd: &#36;{look(name).padEnd(44)} qua API: &#36;{api}&#96;);
  }
};
const identityOnly = [{ identity: {} }];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/encrypt-data/');
console.log('Bỏ qua: định dạng protobuf, thuật toán thật của secretbox, KMS, nhiều control plane.');

etcd.set('old-db', encrypt(identityOnly, 'FAKE-old-pass'));
dump('A. mặc định: chưa cấu hình gì', identityOnly);

etcd.set('new-jwt', encrypt(providers, 'FAKE-new-jwt'));
dump(&#96;B. bật cấu hình (&#36;{Object.keys(providers[0])[0]} đứng đầu), rồi tạo Secret mới&#96;, providers);

for (const name of etcd.keys()) etcd.set(name, encrypt(providers, decrypt(providers, etcd.get(name))));
dump('C. ghi lại mọi Secret: get -o json | replace -f -', providers);

dump('D. nếu đánh mất khoá key1 (cấu hình chỉ còn identity)', identityOnly);

etcd.set('later', encrypt(withIdentityFirst, 'FAKE-later'));
dump('E. nếu đảo thứ tự, identity đứng đầu, rồi tạo thêm một Secret', withIdentityFirst);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>secret.yaml</code>, add the line <code>DB_USER: "admin"</code> under <code>stringData</code>, run <code>02-giai-ma.mjs</code>, look at part 2, then remove the line.</li>
<li>In <code>rbac.yaml</code>, remove <code>"secrets"</code> from Role <code>list-everything</code> and delete the <code>pods/exec</code> rule of <code>debug-pods</code>. Predict first, then run <code>04-ai-doc-duoc.mjs</code>. Restore.</li>
<li>In <code>encryption-config.yaml</code>, move <code>identity</code> to the top of <code>providers</code>, run <code>05-ma-hoa-luc-luu.mjs</code>, then restore.</li>
<li>Explain why <code>ci-bot</code> still shows <code>CÓ</code> after step 2, and propose a way to block it.</li>
<li>With a cluster: do steps 1 to 4 of section 8, then <code>kubectl delete namespace bai-4-2</code>.</li>
</ol>
<p><strong>Done when:</strong> step 1, part 2 prints <code>DB_USER: YWRtaW4=</code>; step 2, only <code>ci-bot</code> still shows <code>CÓ</code> for <code>labflow-db</code>; step 3, the <code>new-jwt</code> line in section B shows <code>FAKE-new-jwt</code> directly in the etcd column; step 4 names the <code>create</code>/<code>patch</code> permission on deployments as the cause and gives a block that matches the answer below. The chapter's project milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">lesson 4.5</a>.</p>
<p><strong>Answer to step 4 (read only after trying).</strong> <code>ci-bot</code> does not read Secrets through the API, but it can create or change Deployments, which means it can write a Pod template that mounts any Secret of the namespace by name and prints it. Step 2 does not touch that permission. Ways to block it:</p>
<ul>
<li>Remove <code>create</code>/<code>patch</code> on <code>deployments</code> from <code>ci-bot</code> (and <code>update</code> if present) in the namespace holding the secrets. RBAC has no deny rule, so you must remove it from every Role that grants it.</li>
<li>Or move sensitive secrets to a namespace where the bot has no permission. The Pods using them must live in that namespace too.</li>
<li>If the bot <em>must</em> deploy right there, RBAC cannot stop it from mounting a Secret by name. Route changes through reviewed GitOps (the bot only proposes a change in Git; a person approves before the cluster applies it), or use an admission policy (a rule the API server checks before accepting an object) that rejects Pod templates pointing at Secrets that are not allowed.</li>
</ul></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Secret</span><span class="v">Holds sensitive data; not encrypted by default.</span></div>
<div class="kv"><span class="k">base64 / encoding</span><span class="v">Reversible without any key.</span></div>
<div class="kv"><span class="k">encryption at rest</span><span class="v">Encrypting before writing to etcd.</span></div>
<div class="kv"><span class="k">provider</span><span class="v">An encryption method; the first one writes.</span></div>
<div class="kv"><span class="k">tmpfs</span><span class="v">In-memory file system where the kubelet puts secret files.</span></div>
<div class="kv"><span class="k">RBAC</span><span class="v">Allow rules only, and they add up.</span></div>
<div class="kv"><span class="k">KMS</span><span class="v">External service that guards the master key.</span></div>
<div class="kv"><span class="k">rotation</span><span class="v">Replacing a secret value without an outage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>base64 only changes the way bytes are written; one command decodes it.</li>
<li>Give Pods passwords as files; environment variables leak by accident more easily and never update.</li>
<li><code>list</code>, the right to create Pods and <code>exec</code> are all ways to read Secrets.</li>
<li>etcd stores them in the clear by default; after enabling encryption, rewrite old data and guard the key.</li>
<li>Encryption at rest stops someone holding the etcd disk, not someone with API access.</li>
<li>Once leaked, change the value first and clean up traces second.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/secret/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Secrets</span><span class="lc-sub">Types, ways into a Pod, limits and warnings.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Encrypting data at rest</span><span class="lc-sub">Providers, write/read order, checking etcd, key rotation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Good practices for Secrets</span><span class="lc-sub">Why list/watch and Pod creation are dangerous.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">RBAC</span><span class="lc-sub">Role, RoleBinding, resourceNames and built-in roles.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105</span><span class="lc-sub">The original notice of the privilege escalation flaw in the API server.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Secret</span>
<h2>Secret không tự giấu được gì: ai đọc được đối tượng là có mật khẩu</h2>
<p class="lead">base64 khác mã hoá ở đâu? Mật khẩu trong cụm nằm ở những chỗ nào, và ai lấy được nó? Học xong, bạn tạo được Secret đúng cách, đưa nó vào Pod bằng tệp, tìm ra các đường vòng để đọc trộm, và biết bật mã hoá lúc lưu theo đúng thứ tự.</p>
<p>Phần chạy trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chưa có cụm vẫn học được: các chương trình chạy bằng Node 22 trở lên (cần <code>npm install js-yaml@4</code>; chương trình 01 và 03 cần thêm <code>kubectl</code>, 01 cần cả <code>openssl</code>). <strong>Manifest</strong> là tệp YAML mô tả đối tượng bạn muốn cụm có. Mọi mật khẩu trong bài đều là <strong>giả</strong>, có chữ <code>FAKE</code>. Đừng bao giờ dán mật khẩu thật vào bài tập.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — Bí mật sống ở đâu, và không được ở đâu</a>: bí mật không nằm trong mã, Git, ảnh hay log, và không có giá trị dự phòng. <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 — tmpfs, gốc chỉ đọc, và bí mật</a> đã bàn chuyện đó ở mức container. Bài này không giảng lại, mà trả lời: <strong>trong Kubernetes</strong>, bí mật nằm ở đâu và ai đọc được.</p></div>

<h3>1. Secret là cái phong bì, không phải cái két</h3>
<p><strong>Liên tưởng:</strong> quản lý chuỗi quán bỏ chìa khoá két vào một <strong>phong bì</strong> rồi để trong ngăn hồ sơ. Phong bì giúp chìa khoá không nằm lẫn với thực đơn dán tường, và chỉ chuyển tới chi nhánh cần nó. Nhưng phong bì không có ổ khoá: ai cầm được là mở được.</p>
<p><strong>Secret</strong> (bí mật) là đối tượng Kubernetes chứa một lượng nhỏ dữ liệu nhạy cảm: mật khẩu, token (chuỗi cấp quyền), khoá TLS (khoá dùng cho HTTPS). Nó giống ConfigMap ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>: cặp khoá – giá trị, cùng namespace (không gian tên) với Pod, vào Pod bằng biến môi trường hoặc tệp. Mỗi Secret tối đa <strong>1 MiB</strong> (khoảng một triệu byte).</p>
<table>
<thead><tr><th></th><th>ConfigMap</th><th>Secret</th></tr></thead>
<tbody>
<tr><td>Dành cho</td><td>Cấu hình ai xem cũng được</td><td>Thứ cho quyền: mật khẩu, token, khoá riêng</td></tr>
<tr><td>Giá trị trong <code>data</code></td><td>Chữ thường</td><td>Viết dạng base64</td></tr>
<tr><td>Quyền đọc</td><td>Tài nguyên <code>configmaps</code></td><td>Tài nguyên <code>secrets</code>, cấp riêng được</td></tr>
<tr><td>Trên node</td><td>Tệp trong volume</td><td>Tệp trong volume nằm trên <strong>tmpfs</strong> (hệ tệp trong bộ nhớ)</td></tr>
<tr><td>Mã hoá sẵn?</td><td>Không</td><td><strong>Không</strong> (mặc định)</td></tr>
</tbody>
</table>
<p>Hai điều Secret thật sự cho bạn: <em>quyền đọc tách riêng</em>, và <em>node chỉ nhận Secret mà Pod trên node đó cần</em>. Còn “giấu nội dung” thì bạn phải tự làm thêm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · bạn</span><span class="lz-t">tạo Secret</span><span class="lz-d">Bằng lệnh hoặc manifest, qua kênh HTTPS tới cụm.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">kiểm quyền, nhận</span><span class="lz-d">Cửa duy nhất để đọc, ghi đối tượng.</span></div>
<div class="lz-step"><span class="lz-k">3 · etcd</span><span class="lz-t">lưu</span><span class="lz-d">Kho trạng thái của cụm. Mặc định ghi <strong>không mã hoá</strong>.</span></div>
<div class="lz-step"><span class="lz-k">4 · kubelet</span><span class="lz-t">lấy về node</span><span class="lz-d">kubelet là người quản lý ở từng máy. Chỉ lấy khi một Pod trên node đó cần.</span></div>
<div class="lz-step"><span class="lz-k">5 · container</span><span class="lz-t">nhận tệp hoặc env</span><span class="lz-d">Đã giải base64. App thấy chữ thật.</span></div>
</div>

<h3>2. Viết một Secret: data, stringData và type</h3>
<p>Lưu thành <code>chay/k8s-4-2-secret/secret.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: bai-4-2
---
apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-2
type: Opaque
data:
  DB_USER: bGFiZmxvdw==
stringData:
  DB_PASSWORD: "FAKE-pass-4-2"</code></pre>
<p>Tệp có ba đối tượng: namespace, một <strong>ServiceAccount</strong> (tài khoản cho chương trình) tên <code>labflow-api</code> mà Pod ở mục 4 sẽ chạy bằng, và Secret. ServiceAccount đặt ở đây để nó có sẵn trước khi bạn apply Deployment. Về Secret:</p>
<ul>
<li><code>data</code>: giá trị <strong>bạn tự đổi sang base64</strong> trước.</li>
<li><code>stringData</code>: bạn viết chữ thường, API server đổi sang base64 hộ rồi gộp vào <code>data</code>. Cùng một khoá có ở cả hai thì <code>stringData</code> thắng. Tài liệu cũng lưu ý <code>stringData</code> không hợp với server-side apply (kiểu apply để máy chủ tự gộp thay đổi).</li>
<li><code>type</code>: nhãn cho biết Secret chứa loại gì. API server kiểm các khoá bắt buộc của loại đó.</li>
</ul>
<table>
<thead><tr><th><code>type</code></th><th>Dùng cho</th><th>Khoá cần có</th></tr></thead>
<tbody>
<tr><td><code>Opaque</code> (mặc định)</td><td>Bất kỳ thứ gì bạn tự đặt</td><td>Không ép</td></tr>
<tr><td><code>kubernetes.io/tls</code></td><td>Chứng chỉ cho HTTPS (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>)</td><td><code>tls.crt</code>, <code>tls.key</code></td></tr>
<tr><td><code>kubernetes.io/dockerconfigjson</code></td><td>Đăng nhập kho ảnh riêng</td><td><code>.dockerconfigjson</code></td></tr>
<tr><td><code>kubernetes.io/basic-auth</code></td><td>Tên và mật khẩu</td><td><code>username</code> / <code>password</code></td></tr>
<tr><td><code>kubernetes.io/ssh-auth</code></td><td>Khoá SSH</td><td><code>ssh-privatekey</code></td></tr>
</tbody>
</table>
<p>Không cần viết tay: <code>kubectl</code> sinh được. Chương trình <code>01-sinh.mjs</code> gọi <code>kubectl</code> thật ở phía máy bạn (<code>--dry-run=client</code>: chỉ in ra, không gửi đi đâu). Nó cũng đọc lại mọi tệp YAML của bài; những tệp bạn chưa tạo thì chỉ thiếu dòng tương ứng. Mã đầy đủ ở cuối bài.</p>
<pre><code class="language-bash">node chay/k8s-4-2-secret/01-sinh.mjs</code></pre>
<div class="out">encryption-config.yaml: EncryptionConfiguration/-
labflow-api.yaml: Deployment/labflow-api
missing-secret.yaml: Pod/missing-secret
rbac.yaml: ServiceAccount/dev-an, ServiceAccount/ci-bot, ServiceAccount/dashboard, ServiceAccount/tls-renewer, Role/debug-pods, Role/deployer, Role/list-everything, Role/one-secret, RoleBinding/dev-an-debug, RoleBinding/ci-bot-deploy, RoleBinding/dashboard-list, RoleBinding/tls-renewer-one
secret.yaml: Namespace/bai-4-2, ServiceAccount/labflow-api, Secret/labflow-db

$ kubectl create secret generic labflow-db --from-literal=DB_PASSWORD=FAKE-pass-4-2 --save-config --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: RkFLRS1wYXNzLTQtMg==
kind: Secret
metadata:
  annotations:
    kubectl.kubernetes.io/last-applied-configuration: |
      {"kind":"Secret","apiVersion":"v1","metadata":{"name":"labflow-db"},"data":{"DB_PASSWORD":"RkFLRS1wYXNzLTQtMg=="}}
  name: labflow-db

$ kubectl create secret docker-registry pull-cred --docker-server=registry.example.invalid --docker-username=ci --docker-password=FAKE-token …
type: kubernetes.io/dockerconfigjson
.dockerconfigjson sau khi giải base64: {"auths":{"registry.example.invalid":{"username":"ci","password":"FAKE-token","auth":"Y2k6RkFLRS10b2tlbg=="}}}

$ kubectl create secret tls labflow-tls --cert=tls.crt --key=tls.key …
type: kubernetes.io/tls
  tls.crt: dòng đầu sau giải mã = -----BEGIN CERTIFICATE-----
  tls.key: dòng đầu sau giải mã = -----BEGIN PRIVATE KEY-----</div>
<p>Nhìn ba điều. Một: mật khẩu đăng nhập kho ảnh nằm nguyên văn trong <code>.dockerconfigjson</code> sau một lần giải mã. Hai: khoá riêng TLS cũng chỉ là base64. Ba: cờ <code>--save-config</code> chép cả nội dung vào một <strong>annotation</strong> (ghi chú gắn kèm đối tượng) tên <code>last-applied-configuration</code>. <code>kubectl apply</code> kiểu thường cũng ghi annotation này. Hệ quả: che trường <code>data</code> khi chụp màn hình là chưa đủ.</p>
<div class="callout warn"><p><strong>Cẩn thận lịch sử lệnh:</strong> <code>--from-literal=DB_PASSWORD=…</code> để mật khẩu nằm trong lịch sử shell. Với giá trị thật, đọc từ tệp bằng <code>--from-file=DB_PASSWORD=./tệp</code> rồi xoá tệp, hoặc để công cụ quản lý bí mật tạo (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>).</p></div>

<h3>3. Giải mã lại được: base64 là đổi cách viết, không phải khoá</h3>
<p><strong>base64</strong> là cách viết mọi byte bằng 64 ký tự an toàn (chữ, số, <code>+</code>, <code>/</code>), để nhét được dữ liệu nhị phân vào tệp chữ. Quy tắc đổi công khai và <strong>không có khoá nào cả</strong>. Giống viết tiếng Việt theo kiểu gõ Telex: người biết bảng gõ đọc ra ngay.</p>
<table>
<thead><tr><th>Tên</th><th>Cần khoá?</th><th>Lấy lại được bản gốc?</th><th>Dùng để</th></tr></thead>
<tbody>
<tr><td><strong>encoding</strong> (đổi cách viết), ví dụ base64</td><td>Không</td><td>Ai cũng lấy được</td><td>Chở dữ liệu cho đúng định dạng</td></tr>
<tr><td><strong>encryption</strong> (mã hoá), ví dụ AES-GCM</td><td>Có</td><td>Chỉ người có khoá</td><td>Giấu nội dung</td></tr>
<tr><td><strong>hashing</strong> (băm), ví dụ bcrypt</td><td>Không</td><td>Không giải ngược được</td><td>Kiểm mật khẩu người dùng</td></tr>
</tbody>
</table>
<pre><code class="language-bash">node chay/k8s-4-2-secret/02-giai-ma.mjs</code></pre>
<div class="out">1) giải data của secret.yaml bằng lệnh base64 của hệ điều hành, không cần khoá nào:
   DB_USER: bGFiZmxvdw==  →  labflow

2) MÔ PHỎNG việc API server gộp stringData vào data:
   DB_USER: bGFiZmxvdw==
   DB_PASSWORD: RkFLRS1wYXNzLTQtMg==

3) cái bẫy dấu xuống dòng:
   printf 'FAKE-pass-4-2' | base64  →  RkFLRS1wYXNzLTQtMg==   13 byte, byte cuối 0x32
   echo   'FAKE-pass-4-2' | base64  →  RkFLRS1wYXNzLTQtMgo=   14 byte, byte cuối 0x0a

4) so với mã hoá thật (AES-256-GCM):
   có đúng khoá  → FAKE-pass-4-2
   sai khoá      → Unsupported state or unable to authenticate data</div>
<p>Phần 1 gọi đúng lệnh <code>base64 -d</code> của hệ điều hành: một lệnh là ra <code>labflow</code>. Phần 4 cho thấy mã hoá thật khác hẳn: sai khoá thì không ra gì.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi sang base64 bằng <code>echo</code>.</strong> Phần 3 ở trên: <code>echo</code> thêm một dấu xuống dòng (byte <code>0x0a</code>), nên mật khẩu trong cụm dài 14 byte chứ không phải 13. App đăng nhập CSDL bị báo sai mật khẩu, trong khi nhìn bằng mắt thì “đúng y”. Dùng <code>printf '%s'</code> (hoặc <code>echo -n</code> trong bash), hay đơn giản là dùng <code>stringData</code> và <code>kubectl create secret</code>.</p></div>
<p><strong>Nếu ai đó đẩy <code>secret.yaml</code> lên Git thì sao?</strong> Coi như mật khẩu đã lộ, dù nó “đã base64”. Việc đầu tiên là <em>đổi mật khẩu</em>, sau đó mới dọn lịch sử (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">bí mật lỡ vào lịch sử Git</a>). Tình huống rất quen ở đồ án nhóm SWP391: cả thư mục <code>k8s/</code> được <code>git add .</code>, trong đó có tệp Secret. Muốn để bí mật trong Git cho đúng cách, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>.</p>

<h3>4. Đưa Secret vào Pod: tệp hay biến môi trường?</h3>
<p>Lưu thành <code>labflow-api.yaml</code>. Tên người dùng đi bằng biến môi trường (để thấy cú pháp <code>secretKeyRef</code>). Mật khẩu đi bằng <strong>tệp</strong> qua volume (ổ gắn vào Pod) kiểu <code>secret</code>. App chỉ nhận <em>đường dẫn</em> trong <code>DB_PASSWORD_FILE</code>.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-4-2
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      serviceAccountName: labflow-api
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'while true; do echo "user=$DB_USER password_bytes=$(wc -c &lt; $DB_PASSWORD_FILE)"; sleep 10; done'
          env:
            - name: DB_USER
              valueFrom:
                secretKeyRef:
                  name: labflow-db
                  key: DB_USER
            - name: DB_PASSWORD_FILE
              value: /run/secrets/labflow/db-password
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/labflow
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: labflow-db
            defaultMode: 0400
            items:
              - key: DB_PASSWORD
                path: db-password</code></pre>
<ul>
<li>Ba cách trỏ tới Secret có ba tên trường khác nhau. Volume dùng <code>secret.secretName</code> (volume ConfigMap dùng <code>configMap.name</code>); lấy một khoá làm env dùng <code>valueFrom.secretKeyRef</code>; lấy mọi khoá dùng <code>envFrom[].secretRef</code>.</li>
<li><code>serviceAccountName: labflow-api</code>: Pod chạy bằng tài khoản đã tạo trong <code>secret.yaml</code>. Không khai dòng này thì Pod dùng ServiceAccount <code>default</code> của namespace.</li>
<li><code>items</code> chỉ đưa đúng khoá cần, đặt lại tên tệp.</li>
<li><code>defaultMode: 0400</code>: chỉ chủ tệp được đọc. Mặc định là <code>0644</code>. Nếu app chạy bằng người dùng thường mà không đọc được tệp, hãy xem <code>securityContext.fsGroup</code> (đặt nhóm sở hữu cho volume).</li>
<li><code>automountServiceAccountToken: false</code>: không gắn sẵn token gọi API cho Pod này, vì app không gọi API. Chi tiết ở chương 8.</li>
<li>Chỉ container nào khai <code>volumeMounts</code> hoặc <code>env</code> mới thấy bí mật. Sidecar (container phụ chạy kèm) không cần thì đừng gắn.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Secret labflow-db (trong API)</div><div class="lz-nsub">Hai khoá: DB_USER và DB_PASSWORD.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">env DB_USER</div><div class="lz-nsub">kubelet đặt vào môi trường lúc tạo container.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">tệp /run/secrets/labflow/db-password</div><div class="lz-nsub">kubelet ghi vào volume nằm trên tmpfs, không ghi thành tệp bền trên đĩa node.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">env DB_PASSWORD_FILE</div><div class="lz-nsub">Chỉ là đường dẫn. In ra log cũng không lộ mật khẩu.</div></div></div>
</div>
<p><strong>Hai cách khai còn lại: <code>envFrom</code> và <code>imagePullSecrets</code>.</strong> Chúng nằm ở hai tầng khác nhau. <code>envFrom</code> thuộc về <em>một container</em>: mỗi khoá của Secret thành một biến môi trường cùng tên. <code>imagePullSecrets</code> thuộc về <em>cả Pod</em> (ngang hàng với <code>containers</code>): kubelet dùng nó để đăng nhập kho ảnh khi kéo ảnh, app không nhận gì từ nó. Đoạn dưới chỉ là một phần manifest để chỉ vị trí, với địa chỉ ảnh giả, đừng apply:</p>
<pre><code class="language-yaml">spec:                          # spec của Pod (trong Deployment là spec.template.spec)
  imagePullSecrets:            # cấp Pod, ngang hàng với containers
    - name: pull-cred
  containers:
    - name: api
      image: registry.example.invalid/labflow-api:1.0
      envFrom:                 # nằm dưới container
        - secretRef:
            name: labflow-db</code></pre>
<p>Cả hai Secret phải <strong>cùng namespace</strong> với Pod. <code>pull-cred</code> là loại <code>kubernetes.io/dockerconfigjson</code>; chương trình 01 mới chỉ in thử, muốn dùng thật thì chạy <code>kubectl -n bai-4-2 create secret docker-registry pull-cred …</code> với thông tin kho ảnh của bạn. Lưu ý <code>envFrom</code> với <code>labflow-db</code> đưa cả <code>DB_PASSWORD</code> vào env, đúng kiểu mà phần dưới khuyên tránh cho mật khẩu.</p>
<p>App đọc bằng một hàm nhỏ, <code>read-secret.mjs</code>. Nó từ chối giá trị rỗng hoặc dính dấu xuống dòng, và không bao giờ in giá trị:</p>
<pre><code class="language-javascript">// Đọc bí mật từ tệp có đường dẫn trong &lt;TÊN&gt;_FILE. Không bao giờ lùi về giá trị mặc định.
// Chỉ cho mật khẩu và token: khoá PEM kết thúc bằng xuống dòng là bình thường.
import fs from 'node:fs';

export function readSecret(name, env = process.env) {
  const file = env[&#96;&#36;{name}_FILE&#96;];
  if (!file) throw new Error(&#96;thiếu biến &#36;{name}_FILE&#96;);
  const value = fs.readFileSync(file, 'utf8');
  if (value === '') throw new Error(&#96;tệp của &#36;{name} rỗng&#96;);
  if (/&#92;s$/.test(value)) throw new Error(&#96;&#36;{name} kết thúc bằng khoảng trắng hoặc dấu xuống dòng&#96;);
  return value;
}</code></pre>
<p>Tệp thứ ba, <code>missing-secret.yaml</code>, đòi một khoá không tồn tại:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: missing-secret
  namespace: bai-4-2
spec:
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      env:
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: labflow-db
              key: JWT_SECRET</code></pre>
<p>Chương trình <code>03-vao-pod.mjs</code> dựng env và tệp từ chính các manifest trên, bằng tiến trình và tệp <strong>thật</strong> trên máy bạn. Nó không phải kubelet. Nhờ <code>kubectl label --local</code> (chỉ chạy ở máy, không cần cụm), nó đọc manifest đúng như <code>kubectl</code> đọc.</p>
<pre><code class="language-bash">node chay/k8s-4-2-secret/03-vao-pod.mjs</code></pre>
<div class="out">defaultMode: 0400 trong tệp YAML
  js-yaml 4 đọc ra 400 (bát phân 620)   kubectl đọc ra 256 (bát phân 400)

== labflow-api.yaml (cách của bài: mật khẩu là TỆP)
  tệp /run/secrets/labflow/db-password  quyền 400  13 byte
  env của app: DB_USER, DB_PASSWORD_FILE
  app đọc được mật khẩu dài 13 ký tự

một tiến trình con (kế thừa env của app) in DB_PASSWORD:
  mật khẩu nằm trong env  → FAKE-pass-4-2
  mật khẩu nằm trong tệp  → (không thấy)

một "báo cáo lỗi" lười biếng gửi kèm cả process.env:
  env : LỘ mật khẩu
  tệp : không có mật khẩu (chỉ có đường dẫn)

== tệp có dấu xuống dòng thừa
  TỪ CHỐI: DB_PASSWORD kết thúc bằng khoảng trắng hoặc dấu xuống dòng

== missing-secret.yaml
  LỖI: Secret labflow-db không có khoá JWT_SECRET ⇒ container KHÔNG được khởi động</div>
<table>
<thead><tr><th>Câu hỏi</th><th>Biến môi trường</th><th>Tệp trong volume</th></tr></thead>
<tbody>
<tr><td>Tiến trình con tự nhận?</td><td>Có, kế thừa mặc định</td><td>Không; nhưng cùng quyền thì vẫn mở được</td></tr>
<tr><td>Lọt vào báo cáo lỗi in cả env?</td><td>Có</td><td>Chỉ lọt đường dẫn</td></tr>
<tr><td>Secret đổi, container đang chạy thấy?</td><td>Không, phải thay container</td><td>Có, sau một độ trễ (trừ <code>subPath</code>)</td></tr>
<tr><td>Kẻ đã chạy được mã trong app?</td><td colspan="2">Đọc được cả hai. Không cách nào giấu với chính app.</td></tr>
</tbody>
</table>
<p>Tệp không phải phép màu. Nó chỉ bớt những kiểu <em>lộ vô tình</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng mọi công cụ YAML đọc <code>0400</code> giống nhau.</strong> Ba dòng đầu của output: <code>kubectl</code> hiểu <code>0400</code> là số bát phân (hệ cơ số 8, đúng quyền tệp Linux), còn thư viện <code>js-yaml</code> 4 đọc thành số thập phân 400, tức quyền <code>620</code>. Nếu bạn viết script tự sinh hay tự kiểm manifest bằng Node, đây là chỗ sai lặng lẽ. Trong manifest JSON thì phải ghi thẳng số thập phân <code>256</code>.</p></div>

<h3>5. Đổi mật khẩu: Secret mới chưa chắc tới được app</h3>
<p>Luật cập nhật giống ConfigMap đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>: env đứng yên; tệp mount cả thư mục đổi sau một lúc và app phải đọc lại; <code>subPath</code> không đổi; sửa Secret không tự tạo rollout (đợt thay Pod dần). Secret cũng đặt được <code>immutable: true</code> (bất biến): đã đặt thì không gỡ, không sửa dữ liệu, chỉ xoá rồi tạo lại.</p>
<p>Điểm riêng của bí mật: <strong>đổi ở hai nơi</strong>. Sửa Secret không đổi mật khẩu bên trong PostgreSQL, và ngược lại. Đổi lệch nhịp là app đăng nhập hỏng. Thứ tự an toàn là có một khoảng <em>cả cũ lẫn mới đều dùng được</em>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">cấp chứng cứ mới</span><span class="lz-d">Tạo tài khoản CSDL hoặc khoá API thứ hai; bản cũ vẫn sống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">đưa vào cụm</span><span class="lz-d">Secret tên mới, ví dụ <code>labflow-db-v2</code>; Deployment trỏ sang, tạo rolling update.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kiểm mọi Pod</span><span class="lz-d">Rollout xong, app kết nối được bằng bản mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">thu hồi bản cũ</span><span class="lz-d">Xoá tài khoản hoặc khoá cũ, rồi xoá Secret cũ.</span></div>
</div>
<p>Ý tưởng chung đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — Xoay một bí mật</a>; Kubernetes chỉ lo phần thay Pod.</p>

<h3>6. Ai đọc được? Nhiều đường hơn bạn tưởng</h3>
<p><strong>RBAC</strong> (phân quyền theo vai) giống thẻ từ: <code>Role</code> ghi thẻ mở được phòng nào, <code>RoleBinding</code> phát thẻ cho ai. <strong>ServiceAccount</strong> là “tài khoản cho chương trình”. RBAC chỉ có <em>cho phép</em>, không có <em>cấm</em>. Bài này chỉ cần chừng đó; <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a> dạy trọn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đường 1 · API</span><span class="lz-v">Quyền <code>get</code>, <code>list</code> hoặc <code>watch</code> trên <code>secrets</code>. <strong><code>list</code> trả về cả nội dung</strong>, không chỉ tên.</span></div>
<div class="lz-layer"><span class="lz-k">Đường 2 · tạo Pod</span><span class="lz-v">Ai tạo được Pod (hoặc Deployment) trong namespace thì gắn được <em>mọi</em> Secret của namespace đó rồi in ra.</span></div>
<div class="lz-layer"><span class="lz-k">Đường 3 · exec</span><span class="lz-v">Vào được container đang giữ bí mật thì đọc được tệp và env.</span></div>
<div class="lz-layer"><span class="lz-k">Đường 4 · hạ tầng</span><span class="lz-v">Vào được etcd, bản sao lưu etcd, máy control plane, hoặc có quyền root trên node chạy Pod.</span></div>
</div>
<p>Chương trình xét năm “nhân vật” quen mặt: app (ServiceAccount <code>labflow-api</code>, đã khai trong <code>secret.yaml</code> và được Pod dùng qua <code>serviceAccountName</code>), một dev được gỡ lỗi, bot CI, một bảng điều khiển “chỉ liệt kê”, và một job gia hạn chứng chỉ. Tệp <code>rbac.yaml</code> tạo bốn tài khoản sau và cấp quyền cho chúng; <code>labflow-api</code> cố ý không được cấp gì.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: dev-an
  namespace: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci-bot
  namespace: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: dashboard
  namespace: bai-4-2
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: tls-renewer
  namespace: bai-4-2
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: debug-pods
  namespace: bai-4-2
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list"]
  - apiGroups: [""]
    resources: ["pods/exec"]
    verbs: ["create"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: bai-4-2
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "create", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: list-everything
  namespace: bai-4-2
rules:
  - apiGroups: [""]
    resources: ["pods", "services", "secrets"]
    verbs: ["list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: one-secret
  namespace: bai-4-2
rules:
  - apiGroups: [""]
    resources: ["secrets"]
    resourceNames: ["labflow-tls"]
    verbs: ["get", "update"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dev-an-debug
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: dev-an
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: debug-pods
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ci-bot-deploy
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: ci-bot
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: dashboard-list
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: dashboard
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: list-everything
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: tls-renewer-one
  namespace: bai-4-2
subjects:
  - kind: ServiceAccount
    name: tls-renewer
    namespace: bai-4-2
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: one-secret</code></pre>
<pre><code class="language-bash">node chay/k8s-4-2-secret/04-ai-doc-duoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/secrets-good-practices/
Bỏ qua: ClusterRole, nhóm người dùng, kiểm soát nhận (admission), mọi quyền ngoài namespace bai-4-2.

== Secret labflow-db (đang được một Pod gắn)
  labflow-api  can-i get: no    lấy được giá trị: không
  dev-an       can-i get: no    lấy được giá trị: CÓ — exec vào Pod đang giữ nó
  ci-bot       can-i get: no    lấy được giá trị: CÓ — create deployment gắn Secret; patch deployment gắn Secret
  dashboard    can-i get: no    lấy được giá trị: CÓ — list secrets
  tls-renewer  can-i get: no    lấy được giá trị: không
== Secret labflow-tls (không Pod nào gắn)
  labflow-api  can-i get: no    lấy được giá trị: không
  dev-an       can-i get: no    lấy được giá trị: không
  ci-bot       can-i get: no    lấy được giá trị: CÓ — create deployment gắn Secret; patch deployment gắn Secret
  dashboard    can-i get: no    lấy được giá trị: CÓ — list secrets
  tls-renewer  can-i get: yes   lấy được giá trị: CÓ — get secrets</div>
<p>Đọc kỹ cột giữa và cột phải. <code>dashboard</code> trả lời <code>no</code> cho <code>can-i get</code> mà vẫn lấy được mọi thứ nhờ <code>list</code>. <code>ci-bot</code> không có chữ <code>secrets</code> nào trong Role mà vẫn lấy được. <code>labflow-api</code>, tài khoản mà Pod của app đang chạy bằng, không được cấp Role nào, thế mà app vẫn nhận mật khẩu: việc gắn do <strong>kubelet</strong> làm, app không cần quyền gọi API. Đừng cấp “cho chắc”.</p>
<ul>
<li>Với người, hạn chế cả <code>get</code>, <code>list</code>, <code>watch</code> trên <code>secrets</code>. <code>list</code> và <code>watch</code> chỉ nên để cho thành phần hệ thống tin cậy nhất.</li>
<li><code>resourceNames</code> thu hẹp được <code>get</code> về một Secret, nhưng <strong>không</strong> thu hẹp được <code>create</code> Pod.</li>
<li>ClusterRole <code>view</code> có sẵn không cho xem Secret; <code>edit</code> thì có. Cấp <code>edit</code> “cho dev tiện làm” là cấp luôn mật khẩu của namespace đó.</li>
<li>Tách namespace theo môi trường và theo nhóm: quyền tạo Pod ở dev không chạm được Secret của prod.</li>
</ul>

<h3>7. Mã hoá lúc lưu: khoá cái ngăn hồ sơ trong etcd</h3>
<p><strong>Mã hoá lúc lưu</strong> (encryption at rest) là mã hoá dữ liệu trước khi ghi xuống kho. Mặc định API server ghi Secret vào etcd <strong>không mã hoá</strong>: ai đọc được đĩa hay bản sao lưu etcd là đọc được mật khẩu, không cần quyền RBAC nào. (etcd giữ dữ liệu đồng nhất giữa nhiều máy bằng thuật toán Raft; sẽ học kỹ ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>.)</p>
<p>Bật bằng một tệp <code>EncryptionConfiguration</code>, đưa cho <code>kube-apiserver</code> qua cờ <code>--encryption-provider-config</code>. Lưu thành <code>encryption-config.yaml</code>. Khoá dưới đây là khoá <strong>giả</strong> chỉ để mô phỏng:</p>
<pre><code class="language-yaml">apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - secretbox:
          keys:
            - name: key1
              secret: RkFLRS1kZW1vLWtleS1kby1ub3QtdXNlLTMyYnl0ZXM=
      - identity: {}</code></pre>
<p>Quy tắc quan trọng nhất: <strong>provider đứng đầu dùng để ghi</strong>; mọi provider trong danh sách đều được thử khi đọc. <em>Provider</em> là “cách mã hoá”.</p>
<table>
<thead><tr><th>Provider</th><th>Tài liệu chính thức nói gì</th></tr></thead>
<tbody>
<tr><td><code>identity</code></td><td>Không mã hoá gì cả (hành vi mặc định)</td></tr>
<tr><td><code>secretbox</code></td><td>Mạnh; khoá 32 byte nằm trong tệp cấu hình</td></tr>
<tr><td><code>aesgcm</code></td><td>Không khuyên dùng nếu không có xoay khoá tự động</td></tr>
<tr><td><code>aescbc</code></td><td>Không khuyên dùng (yếu trước kiểu tấn công “padding oracle”)</td></tr>
<tr><td><code>kms</code> v2</td><td>Giao khoá chính cho hệ quản lý khoá bên ngoài (KMS); lựa chọn tốt khi có hệ đó. <code>kms</code> v1 đã bị đánh dấu lỗi thời</td></tr>
</tbody>
</table>
<p>Chương trình <code>05-ma-hoa-luc-luu.mjs</code> đọc đúng tệp trên và mô phỏng kho etcd bằng một <code>Map</code>. Nó mượn thuật toán ChaCha20-Poly1305 để đóng vai <code>secretbox</code>, nên số byte <strong>không</strong> giống cụm thật.</p>
<pre><code class="language-bash">node chay/k8s-4-2-secret/05-ma-hoa-luc-luu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/encrypt-data/
Bỏ qua: định dạng protobuf, thuật toán thật của secretbox, KMS, nhiều control plane.

== A. mặc định: chưa cấu hình gì
  old-db   trong etcd: FAKE-old-pass                                qua API: FAKE-old-pass

== B. bật cấu hình (secretbox đứng đầu), rồi tạo Secret mới
  old-db   trong etcd: FAKE-old-pass                                qua API: FAKE-old-pass
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: FAKE-new-jwt

== C. ghi lại mọi Secret: get -o json | replace -f -
  old-db   trong etcd: k8s:enc:secretbox:v1:key1:&lt;41 byte khó đọc&gt;  qua API: FAKE-old-pass
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: FAKE-new-jwt

== D. nếu đánh mất khoá key1 (cấu hình chỉ còn identity)
  old-db   trong etcd: k8s:enc:secretbox:v1:key1:&lt;41 byte khó đọc&gt;  qua API: LỖI: không provider nào đọc được
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: LỖI: không provider nào đọc được

== E. nếu đảo thứ tự, identity đứng đầu, rồi tạo thêm một Secret
  old-db   trong etcd: k8s:enc:secretbox:v1:key1:&lt;41 byte khó đọc&gt;  qua API: FAKE-old-pass
  new-jwt  trong etcd: k8s:enc:secretbox:v1:key1:&lt;40 byte khó đọc&gt;  qua API: FAKE-new-jwt
  later    trong etcd: FAKE-later                                   qua API: FAKE-later</div>
<ul>
<li><strong>B:</strong> bật xong, <code>old-db</code> <em>vẫn nằm trần</em>. Cấu hình chỉ tác động lên lần ghi tiếp theo.</li>
<li><strong>C:</strong> phải ghi lại mọi Secret.</li>
<li><strong>D:</strong> mất khoá là mất dữ liệu. Khoá phải được sao lưu, cất <em>tách khỏi</em> bản sao lưu etcd.</li>
<li><strong>E:</strong> đặt <code>identity</code> lên đầu thì Secret mới lại ghi trần, dù API vẫn đọc mọi thứ bình thường nên rất khó phát hiện.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">sinh khoá, viết cấu hình</span><span class="lz-d">Provider mã hoá đứng đầu, <code>identity</code> đứng cuối để còn đọc được dữ liệu cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">đưa cho mọi API server</span><span class="lz-d">Cụm nhiều control plane phải làm đủ từng máy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ghi lại Secret cũ</span><span class="lz-d"><code>kubectl get secrets --all-namespaces -o json | kubectl replace -f -</code></span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">kiểm trong etcd</span><span class="lz-d">Giá trị phải bắt đầu bằng <code>k8s:enc:</code>.</span></div>
</div>
<p>Mã hoá lúc lưu <strong>che được gì, không che được gì</strong>:</p>
<table>
<thead><tr><th>Kẻ xấu có</th><th>Mã hoá lúc lưu có chặn?</th></tr></thead>
<tbody>
<tr><td>Đĩa hoặc bản sao lưu etcd, không có khoá</td><td><strong>Có</strong></td></tr>
<tr><td>Quyền <code>get/list secrets</code> hoặc tạo Pod</td><td>Không: API server giải mã hộ</td></tr>
<tr><td>Quyền root trên máy control plane (nơi có tệp khoá)</td><td>Không với khoá để trong tệp; KMS giúp một phần</td></tr>
<tr><td>Quyền root trên node đang chạy Pod</td><td>Không: kubelet nhận bản đã giải mã</td></tr>
</tbody>
</table>
<p>Với cụm managed (do nhà cung cấp cloud vận hành control plane), bạn không sửa cờ của API server; hãy đọc tài liệu của dịch vụ đó để biết mặc định và cách bật KMS. Bảo mật etcd sâu hơn sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>.</p>

<h3>8. Chạy trên cụm kind của bạn</h3>
<p>Đứng ở thư mục <code>chay/k8s-4-2-secret</code>, ngữ cảnh (context) đang là cụm <code>labflow</code>.</p>
<p><strong>Bước 1 — tạo, xem, giải mã.</strong></p>
<pre><code class="language-bash">kubectl apply -f secret.yaml -f labflow-api.yaml
kubectl -n bai-4-2 describe secret labflow-db
kubectl -n bai-4-2 get secret labflow-db -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
kubectl -n bai-4-2 get secret labflow-db -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>describe</code> chỉ ghi tên khoá và số byte, không in giá trị; lệnh <code>jsonpath</code> in ra đúng mật khẩu giả; bản <code>-o yaml</code> có <code>data</code> (không còn <code>stringData</code>) và một annotation <code>last-applied-configuration</code> chứa lại nội dung bạn đã apply. <strong>Đạt khi:</strong> bạn tìm được mật khẩu ở hai chỗ khác nhau trong output cuối.</p></div>
<p><strong>Bước 2 — nhìn từ trong Pod.</strong></p>
<pre><code class="language-bash">kubectl -n bai-4-2 rollout status deployment/labflow-api
kubectl -n bai-4-2 logs deployment/labflow-api --tail=2
kubectl -n bai-4-2 exec deployment/labflow-api -- ls -laL /run/secrets/labflow
kubectl -n bai-4-2 exec deployment/labflow-api -- sh -c 'mount | grep /run/secrets'
kubectl -n bai-4-2 exec deployment/labflow-api -- env</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> log in <code>user=labflow</code> và số byte 13; tệp <code>db-password</code> chỉ chủ được đọc; dòng mount có chữ <code>tmpfs</code>; trong <code>env</code> có <code>DB_USER</code> và <code>DB_PASSWORD_FILE</code> nhưng không có mật khẩu. <strong>Đạt khi:</strong> cả bốn điều đúng.</p></div>
<p><strong>Bước 3 — hỏi quyền.</strong></p>
<pre><code class="language-bash">kubectl apply -f rbac.yaml
SA=system:serviceaccount:bai-4-2
kubectl -n bai-4-2 auth can-i get secrets/labflow-db --as=$SA:dashboard
kubectl -n bai-4-2 auth can-i list secrets --as=$SA:dashboard
kubectl -n bai-4-2 get secrets -o yaml --as=$SA:dashboard
kubectl -n bai-4-2 auth can-i create deployments.apps --as=$SA:ci-bot
kubectl -n bai-4-2 auth can-i create pods --subresource=exec --as=$SA:dev-an
kubectl apply -f missing-secret.yaml
kubectl -n bai-4-2 describe pod missing-secret</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>dashboard</code> bị từ chối <code>get</code> (<code>no</code>) nhưng <code>list</code> là <code>yes</code> và lệnh <code>get secrets -o yaml</code> trả cả <code>data</code>; hai câu hỏi của <code>ci-bot</code> và <code>dev-an</code> đều <code>yes</code>; Pod <code>missing-secret</code> không lên Running, phần Events nhắc khoá <code>JWT_SECRET</code>. <strong>Đạt khi:</strong> bạn đã tự đọc được mật khẩu bằng một tài khoản bị trả lời <code>no</code> cho <code>get</code>.</p></div>
<p><strong>Bước 4 — soi thẳng vào etcd.</strong> Chỉ làm trên cụm học của bạn.</p>
<pre><code class="language-bash">kubectl -n kube-system exec etcd-labflow-control-plane -- etcdctl &#92;
  --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key &#92;
  get /registry/secrets/bai-4-2/labflow-db</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> một khối byte lẫn ký tự lạ, trong đó <strong>đọc được thẳng</strong> <code>FAKE-pass-4-2</code>, không cần giải base64. <strong>Đạt khi:</strong> bạn nhìn thấy chuỗi đó. Nếu không tìm thấy Pod etcd, liệt kê bằng <code>kubectl -n kube-system get pods -l component=etcd</code> và dùng đúng tên.</p></div>
<p><strong>Bước 5 (tuỳ chọn) — bật mã hoá trên một cụm vứt đi.</strong> Sửa sai tệp của API server làm cụm ngừng trả lời, nên đừng làm trên cụm <code>labflow</code>.</p>
<pre><code class="language-bash">kind create cluster --name enc
kubectl create secret generic before --from-literal=p=FAKE-before

cp encryption-config.yaml enc-local.yaml
openssl rand -base64 32      # dán kết quả vào trường secret của enc-local.yaml
docker exec enc-control-plane mkdir -p /etc/kubernetes/enc
docker cp enc-local.yaml enc-control-plane:/etc/kubernetes/enc/enc.yaml
docker cp enc-control-plane:/etc/kubernetes/manifests/kube-apiserver.yaml ./kube-apiserver.yaml
cp kube-apiserver.yaml kube-apiserver.backup.yaml</code></pre>
<p><strong>Trước khi sửa, hiểu tệp này là gì.</strong> API server trong cụm kind là một <strong>static Pod</strong>: Pod do kubelet của node tự dựng từ một tệp trên node, không cần API server ra lệnh. kubelet theo dõi thư mục <code>/etc/kubernetes/manifests</code>; tệp trong đó đổi thì nó dựng lại Pod tương ứng. Vì vậy chỉ cần chép tệp đã sửa vào là API server tự khởi động lại. Còn <code>hostPath</code> là gắn một thư mục của <em>node</em> vào trong Pod: nhờ nó mà container API server đọc được <code>enc.yaml</code> bạn vừa chép lên node (với kind, “node” là container Docker <code>enc-control-plane</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">trên node</span><span class="lz-t">/etc/kubernetes/enc/enc.yaml</span><span class="lz-d">Tệp khoá, đưa lên bằng <code>docker cp</code>.</span></div>
<div class="lz-step"><span class="lz-k">hostPath + volumeMounts</span><span class="lz-t">gắn vào Pod</span><span class="lz-d">Container API server thấy cùng thư mục đó, chỉ đọc.</span></div>
<div class="lz-step"><span class="lz-k">cờ trong command</span><span class="lz-t">--encryption-provider-config</span><span class="lz-d">Bảo API server đọc tệp nào.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">dựng lại Pod</span><span class="lz-d">Xảy ra khi tệp manifest trên node bị thay.</span></div>
</div>
<p>Mở <code>kube-apiserver.yaml</code> và thêm ba chỗ (giữ đúng thụt lề của tệp):</p>
<pre><code class="language-yaml"># trong command của container kube-apiserver
    - --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
# trong volumeMounts của container đó
    - name: enc
      mountPath: /etc/kubernetes/enc
      readOnly: true
# trong volumes của Pod
  - name: enc
    hostPath:
      path: /etc/kubernetes/enc
      type: DirectoryOrCreate</code></pre>
<pre><code class="language-bash">docker cp kube-apiserver.yaml enc-control-plane:/etc/kubernetes/manifests/kube-apiserver.yaml
# đợi API server khởi động lại. Lệnh dưới phải in ra dòng có cờ mới rồi mới đi tiếp
kubectl -n kube-system get pod -l component=kube-apiserver -o yaml | grep encryption-provider-config
kubectl get --raw=/readyz          # phải trả ok</code></pre>
<p><strong>API server không sống lại thì sao?</strong> Trong lúc khởi động lại, <code>kubectl</code> báo không kết nối được là bình thường; hãy thử lại. Nếu vài phút vẫn vậy, <code>kubectl</code> không giúp được nữa vì nó phải đi qua chính API server. Vào thẳng node bằng <code>docker exec</code>: xem lỗi trước, rồi trả bản sao lưu về.</p>
<pre><code class="language-bash"># tìm ID container kube-apiserver (kể cả cái đã thoát), rồi đọc log của nó
docker exec enc-control-plane crictl ps -a
docker exec enc-control-plane crictl logs &lt;id&gt;
# không thấy container nào mới (ví dụ YAML sai thụt lề): xem log của kubelet
docker exec enc-control-plane journalctl -u kubelet --no-pager --since "10 min ago"
# trả tệp gốc về; kubelet dựng lại API server như lúc đầu
docker cp kube-apiserver.backup.yaml enc-control-plane:/etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<p>Vẫn không được thì <code>kind delete cluster --name enc</code> và làm lại từ đầu bước 5: cụm này sinh ra để vứt. Khi API server đã trả <code>ok</code> <em>và</em> lệnh <code>grep</code> in ra cờ mới, đi tiếp:</p>
<pre><code class="language-bash">kubectl create secret generic after --from-literal=p=FAKE-after

read_etcd() {
  kubectl -n kube-system exec etcd-enc-control-plane -- etcdctl &#92;
    --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
    --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key &#92;
    get /registry/secrets/default/$1
}
read_etcd after
read_etcd before
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
read_etcd before

kind delete cluster --name enc
rm enc-local.yaml kube-apiserver.yaml kube-apiserver.backup.yaml
kubectl config use-context kind-labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi API server sống lại, <code>after</code> trong etcd bắt đầu bằng <code>k8s:enc:secretbox:v1:key1:</code> và không đọc được <code>FAKE-after</code>; <code>before</code> vẫn đọc được <code>FAKE-before</code> cho tới sau lệnh <code>replace</code>. <strong>Đạt khi:</strong> bạn thấy đúng ba trạng thái A, B, C của mô phỏng trên etcd thật.</p></div>

<h3>9. Khi hỏng: nhìn đúng chỗ</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">CreateContainerConfigError</div><div class="lz-nsub">Thường do <code>secretKeyRef</code> trỏ Secret hay khoá không có. Đọc Events; kiểm tên, khoá, namespace.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Kẹt ở ContainerCreating</div><div class="lz-nsub">Events báo <code>FailedMount</code>: volume trỏ Secret không tồn tại.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">ImagePullBackOff với kho ảnh riêng</div><div class="lz-nsub">Một nguyên nhân: thiếu <code>imagePullSecrets</code> (khai Secret đăng nhập kho ảnh ở cấp Pod, xem YAML ở mục 4), Secret nằm sai namespace hoặc token hết hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">“Sai mật khẩu” dù nhìn đúng</div><div class="lz-nsub">Đếm byte: dấu xuống dòng thừa. Hoặc Pod cũ còn giữ env cũ.</div></div></div>
</div>
<p>Khi gỡ lỗi, đừng in mật khẩu ra màn hình. In <em>độ dài</em> hoặc so mã băm là đủ.</p>

<h3>10. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">Kiểm RBAC, đổi <code>stringData</code> thành <code>data</code>, mã hoá trước khi ghi và giải mã khi đọc.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Giữ đúng thứ API server đưa: trần hoặc đã mã hoá. Nó không tự mã hoá giá trị.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler, controller manager</span><span class="lz-v">Chọn node, tạo Pod; không cần giá trị của bí mật để làm việc đó.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Lấy Secret cho Pod trên node mình, ghi tmpfs, đặt env, xoá bản chép khi Pod bị xoá.</span></div>
<div class="lz-layer"><span class="lz-k">container</span><span class="lz-v">Thấy giá trị thật. Từ đây trở đi, an toàn do mã của bạn.</span></div>
</div>

<h3>11. Góc kẻ xấu</h3>
<p>Kẻ xấu không cần phá mã hoá. Họ tìm một trong bốn đường ở mục 6: một kubeconfig (tệp đăng nhập cụm) để quên trên laptop, token của bot CI in ra log, một bảng điều khiển có quyền <code>list secrets</code> mở ra Internet, hoặc bản sao lưu etcd nằm trên một kho lưu trữ công khai. Cũng có lúc lỗ hổng nằm ngay ở cụm: <strong>CVE-2018-1002105</strong> (công bố 12/2018) là lỗi xử lý nâng cấp kết nối ở API server, cho phép leo thang quyền, mức nghiêm trọng cao. Khi quyền đọc đi qua API server thì lỗi ở đó chạm tới cả Secret.</p>
<p><strong>Cách phòng:</strong> cấp quyền tối thiểu; nâng cấp cụm theo lịch; bật audit log (sổ ghi ai gọi API gì) và để ý lượt đọc <code>secrets</code> lạ; khi nghi lộ thì <em>đổi giá trị trước</em>, điều tra sau.</p>

<h3>12. Với cuongthai.com: một VPS thì chưa cần Secret của Kubernetes</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Ở quy mô đó, một tệp môi trường nằm ngoài kho Git, quyền <code>600</code>, chỉ tài khoản deploy đọc được là cách hợp lý. Ai có root trên máy đọc được hết, và dựng Kubernetes không đổi được sự thật đó.</p>
<p>Secret của Kubernetes đáng dùng khi: nhiều node cần cùng một bí mật; nhiều người, nhiều nhóm cần quyền khác nhau; muốn nối với hệ quản lý bí mật; hoặc cần audit log tập trung. Chỉ chuyển từ <code>.env</code> sang Secret mà không siết RBAC, không mã hoá lúc lưu thì bạn <em>chưa an toàn hơn</em>, chỉ đổi chỗ cất.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest ứng dụng nằm trong Git và được review; giá trị bí mật <strong>không</strong> nằm ở đó dưới dạng trần. Dùng Sealed Secrets hoặc External Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>).</li>
<li>Mỗi môi trường một namespace hoặc một cụm, bí mật khác nhau hoàn toàn. Khoá dev lộ không mở được prod.</li>
<li>Dev thường không đọc được Secret production và không tự tạo Pod ở đó; thay đổi đi qua CI hoặc GitOps (cụm tự chép theo Git).</li>
<li>Bật mã hoá lúc lưu, ưu tiên KMS; sao lưu etcd cũng được bảo vệ như bí mật.</li>
<li>Có runbook (sổ tay xử lý) “lộ bí mật”: ai thu hồi, xoay theo thứ tự nào, kiểm gì sau đó.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) “Secret có an toàn hơn ConfigMap không?”</strong><br>Mẫu: có thể quản riêng (quyền RBAC riêng, tmpfs, chỉ gửi tới node cần), nhưng base64 không phải mã hoá và mặc định etcd lưu trần.<br><em>Đào sâu:</em> “Vậy base64 để làm gì?” Để chở được dữ liệu nhị phân trong YAML/JSON.<br><em>Lỗi hay gặp:</em> “Secret được mã hoá sẵn.”</p>
<p><strong>(Intern/fresher) “Có mấy cách đưa Secret vào Pod, bạn chọn cách nào?”</strong><br>Mẫu: env, <code>envFrom</code>, tệp qua volume, và <code>imagePullSecrets</code> cho kho ảnh. Với mật khẩu, ưu tiên tệp.<br><em>Đào sâu:</em> “Vì sao?” env được tiến trình con kế thừa, hay lọt vào báo cáo lỗi, và không tự cập nhật.<br><em>Lỗi hay gặp:</em> nói tệp thì “hacker không đọc được”.</p>
<p><strong>(1–2 năm) “Một người không có quyền get secrets. Họ còn đọc được không?”</strong><br>Mẫu: có thể, nếu có <code>list</code>/<code>watch</code>, tạo được Pod hay Deployment trong namespace, hoặc exec được vào Pod đang dùng.<br><em>Đào sâu:</em> “Chặn đường tạo Pod thế nào?” Không cấp quyền tạo ở namespace chứa bí mật nhạy cảm; tách namespace; đi qua GitOps.<br><em>Lỗi hay gặp:</em> nghĩ <code>resourceNames</code> chặn được.</p>
<p><strong>(3+ năm) “Bật mã hoá lúc lưu cho cụm đang chạy thế nào, và nó không giải quyết gì?”</strong><br>Mẫu: thêm provider đứng đầu, giữ <code>identity</code> để đọc dữ liệu cũ, áp cho mọi API server, ghi lại mọi Secret, kiểm trong etcd; sao lưu khoá. Không chặn được người có quyền qua API.<br><em>Đào sâu:</em> “Xoay khoá ra sao?” Thêm khoá mới ở vị trí thứ hai cho mọi API server, khởi động lại, đưa lên đầu, khởi động lại, ghi lại Secret, rồi mới bỏ khoá cũ.<br><em>Lỗi hay gặp:</em> quên bước ghi lại dữ liệu cũ.</p>

<h3>Mã đầy đủ của các chương trình</h3>
<p>Đặt cùng thư mục với các tệp YAML và <code>read-secret.mjs</code>.</p>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — kubectl thật (chỉ client) dựng Secret; js-yaml đọc lại mọi manifest của bài.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('./', import.meta.url));
const tmp = dir + '../../tmp/k8s-4-2/';
fs.mkdirSync(tmp, { recursive: true });
const env = { ...process.env, KUBECONFIG: tmp + 'no-such-kubeconfig' };
const create = (...args) =&gt; execFileSync('kubectl', ['create', 'secret', ...args, '--dry-run=client', '-o', 'yaml'], { cwd: tmp, env, encoding: 'utf8' });

for (const f of fs.readdirSync(dir).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(dir + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);
}

console.log('&#92;n$ kubectl create secret generic labflow-db --from-literal=DB_PASSWORD=FAKE-pass-4-2 --save-config --dry-run=client -o yaml');
process.stdout.write(create('generic', 'labflow-db', '--from-literal=DB_PASSWORD=FAKE-pass-4-2', '--save-config'));

console.log('&#92;n$ kubectl create secret docker-registry pull-cred --docker-server=registry.example.invalid --docker-username=ci --docker-password=FAKE-token …');
const reg = yaml.load(create('docker-registry', 'pull-cred', '--docker-server=registry.example.invalid', '--docker-username=ci', '--docker-password=FAKE-token'));
console.log('type:', reg.type);
console.log('.dockerconfigjson sau khi giải base64:', Buffer.from(reg.data['.dockerconfigjson'], 'base64').toString());

// chứng chỉ tự ký dùng một lần, chỉ cho demo
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=labflow.local', '-keyout', 'tls.key', '-out', 'tls.crt'], { cwd: tmp, stdio: 'ignore' });
console.log('&#92;n$ kubectl create secret tls labflow-tls --cert=tls.crt --key=tls.key …');
const tls = yaml.load(create('tls', 'labflow-tls', '--cert=tls.crt', '--key=tls.key'));
console.log('type:', tls.type);
for (const [k, v] of Object.entries(tls.data)) {
  console.log(&#96;  &#36;{k}: dòng đầu sau giải mã = &#36;{Buffer.from(v, 'base64').toString().split('&#92;n')[0]}&#96;);
}
fs.rmSync(tmp + 'tls.key');
fs.rmSync(tmp + 'tls.crt');</code></pre>
<p><strong>02-giai-ma.mjs</strong></p>
<pre><code class="language-javascript">// 02 — base64 ai cũng đảo ngược được; mã hoá thì cần khoá.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import yaml from 'js-yaml';

const secret = yaml.loadAll(fs.readFileSync(new URL('secret.yaml', import.meta.url), 'utf8')).find((d) =&gt; d.kind === 'Secret');
const base64 = (input, ...args) =&gt; execFileSync('base64', args, { input }).toString();

console.log('1) giải data của secret.yaml bằng lệnh base64 của hệ điều hành, không cần khoá nào:');
for (const [k, v] of Object.entries(secret.data)) console.log(&#96;   &#36;{k}: &#36;{v}  →  &#36;{base64(v, '-d')}&#96;);

// thứ API server lưu: gộp data + stringData, trùng khoá thì stringData thắng
const stored = { ...secret.data };
for (const [k, v] of Object.entries(secret.stringData ?? {})) stored[k] = Buffer.from(v).toString('base64');
console.log('&#92;n2) MÔ PHỎNG việc API server gộp stringData vào data:');
for (const [k, v] of Object.entries(stored)) console.log(&#96;   &#36;{k}: &#36;{v}&#96;);

console.log('&#92;n3) cái bẫy dấu xuống dòng:');
for (const [label, input] of [["printf 'FAKE-pass-4-2'", 'FAKE-pass-4-2'], ["echo   'FAKE-pass-4-2'", 'FAKE-pass-4-2&#92;n']]) {
  const encoded = base64(input).trim();
  const decoded = Buffer.from(encoded, 'base64');
  console.log(&#96;   &#36;{label} | base64  →  &#36;{encoded.padEnd(22)} &#36;{decoded.length} byte, byte cuối 0x&#36;{decoded.at(-1).toString(16).padStart(2, '0')}&#96;);
}

console.log('&#92;n4) so với mã hoá thật (AES-256-GCM):');
const key = randomBytes(32), iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', key, iv);
const box = Buffer.concat([cipher.update('FAKE-pass-4-2'), cipher.final()]);
const tag = cipher.getAuthTag();
const open = (k) =&gt; {
  const d = createDecipheriv('aes-256-gcm', k, iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(box), d.final()]).toString();
};
console.log('   có đúng khoá  →', open(key));
try { open(randomBytes(32)); } catch (err) { console.log('   sai khoá      →', err.message); }</code></pre>
<p><strong>03-vao-pod.mjs</strong> (ghi tệp tạm vào <code>tmp/k8s-4-2/pod</code>, hai cấp trên thư mục chương trình; quyền tệp kiểu <code>400</code> chỉ có nghĩa đầy đủ trên macOS và Linux)</p>
<pre><code class="language-javascript">// 03 — tệp THẬT + tiến trình THẬT trên máy này. Dựng env và tệp từ YAML của bài,
// rồi so xem cái gì tự lộ ra. Đây không phải kubelet.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { readSecret } from './read-secret.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(here + f, 'utf8'));
// để chính kubectl đọc manifest: nó hiểu 0400 là BÁT PHÂN, js-yaml 4 hiểu là 400 thập phân
const viaKubectl = (f) =&gt; JSON.parse(execFileSync('kubectl', ['label', '--local', '-f', here + f, 'demo=1', '-o', 'json'],
  { env: { ...process.env, KUBECONFIG: here + 'no-such-kubeconfig' }, encoding: 'utf8' }));
const secret = load('secret.yaml').find((d) =&gt; d.kind === 'Secret');
const data = {
  ...Object.fromEntries(Object.entries(secret.data).map(([k, v]) =&gt; [k, Buffer.from(v, 'base64').toString()])),
  ...secret.stringData,
};
const root = path.join(here, '../../tmp/k8s-4-2/pod');
fs.rmSync(root, { recursive: true, force: true });

function start(file) {
  const doc = viaKubectl(file);
  const spec = doc.spec.template?.spec ?? doc.spec;
  const container = spec.containers[0];
  const env = {};
  for (const e of container.env ?? []) {
    const ref = e.valueFrom?.secretKeyRef;
    if (ref &amp;&amp; data[ref.key] === undefined &amp;&amp; !ref.optional) {
      throw new Error(&#96;Secret &#36;{ref.name} không có khoá &#36;{ref.key} ⇒ container KHÔNG được khởi động&#96;);
    }
    env[e.name] = ref ? data[ref.key] : e.value;
  }
  for (const m of container.volumeMounts ?? []) {
    const vol = spec.volumes.find((v) =&gt; v.name === m.name).secret;
    const dir = path.join(root, m.mountPath);
    fs.mkdirSync(dir, { recursive: true });
    for (const item of vol.items) {
      const target = path.join(dir, item.path);
      fs.writeFileSync(target, data[item.key]);
      fs.chmodSync(target, vol.defaultMode);
      console.log(&#96;  tệp &#36;{m.mountPath}/&#36;{item.path}  quyền &#36;{(fs.statSync(target).mode &amp; 0o777).toString(8)}  &#36;{data[item.key].length} byte&#96;);
      env.DB_PASSWORD_FILE = target; // trên máy này "mount" nằm dưới tmp/
    }
  }
  return env;
}

const rawMode = load('labflow-api.yaml')[0].spec.template.spec.volumes[0].secret.defaultMode;
const realMode = viaKubectl('labflow-api.yaml').spec.template.spec.volumes[0].secret.defaultMode;
console.log('defaultMode: 0400 trong tệp YAML');
console.log(&#96;  js-yaml 4 đọc ra &#36;{rawMode} (bát phân &#36;{rawMode.toString(8)})   kubectl đọc ra &#36;{realMode} (bát phân &#36;{realMode.toString(8)})&#92;n&#96;);

console.log('== labflow-api.yaml (cách của bài: mật khẩu là TỆP)');
const fileEnv = start('labflow-api.yaml');
console.log('  env của app:', Object.keys(fileEnv).join(', '));
console.log('  app đọc được mật khẩu dài', readSecret('DB_PASSWORD', fileEnv).length, 'ký tự');

// cách còn lại: nhét thẳng mật khẩu vào biến môi trường
const envStyle = { DB_USER: data.DB_USER, DB_PASSWORD: data.DB_PASSWORD };
const child = (env) =&gt; execFileSync(process.execPath, ['-e', 'console.log(process.env.DB_PASSWORD ?? "(không thấy)")'], { env, encoding: 'utf8' }).trim();
const crashReport = (env) =&gt; JSON.stringify({ error: 'connect failed', env });

console.log('&#92;nmột tiến trình con (kế thừa env của app) in DB_PASSWORD:');
console.log('  mật khẩu nằm trong env  →', child(envStyle));
console.log('  mật khẩu nằm trong tệp  →', child(fileEnv));
console.log('&#92;nmột "báo cáo lỗi" lười biếng gửi kèm cả process.env:');
console.log('  env :', crashReport(envStyle).includes(data.DB_PASSWORD) ? 'LỘ mật khẩu' : 'không có mật khẩu');
console.log('  tệp :', crashReport(fileEnv).includes(data.DB_PASSWORD) ? 'LỘ mật khẩu' : 'không có mật khẩu (chỉ có đường dẫn)');

console.log('&#92;n== tệp có dấu xuống dòng thừa');
const bad = path.join(root, 'bad-password');
fs.writeFileSync(bad, data.DB_PASSWORD + '&#92;n');
try { readSecret('DB_PASSWORD', { DB_PASSWORD_FILE: bad }); } catch (err) { console.log('  TỪ CHỐI:', err.message); }

console.log('&#92;n== missing-secret.yaml');
try { start('missing-secret.yaml'); } catch (err) { console.log('  LỖI:', err.message); }</code></pre>
<p><strong>04-ai-doc-duoc.mjs</strong></p>
<pre><code class="language-javascript">// 04 — MÔ PHỎNG: ai lấy được giá trị của một Secret? Đọc secret.yaml và rbac.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
// ServiceAccount labflow-api nằm ở secret.yaml; các tài khoản khác và mọi Role nằm ở rbac.yaml
const docs = [...load('secret.yaml'), ...load('rbac.yaml')];
const roles = new Map(docs.filter((d) =&gt; d.kind === 'Role').map((d) =&gt; [d.metadata.name, d.rules]));
const bindings = docs.filter((d) =&gt; d.kind === 'RoleBinding');
const accounts = docs.filter((d) =&gt; d.kind === 'ServiceAccount').map((d) =&gt; d.metadata.name);
const rulesOf = (who) =&gt; bindings.filter((b) =&gt; b.subjects.some((s) =&gt; s.name === who)).flatMap((b) =&gt; roles.get(b.roleRef.name));

// RBAC chỉ có cho phép: một luật khớp là đủ, không có "cấm"
function can(who, verb, group, resource, name) {
  return rulesOf(who).some((r) =&gt; r.apiGroups.includes(group) &amp;&amp; r.resources.includes(resource) &amp;&amp; r.verbs.includes(verb)
    &amp;&amp; (!r.resourceNames || verb === 'create' || r.resourceNames.includes(name)));
}

function paths(who, name, mounted) {
  const found = [];
  for (const verb of ['get', 'list', 'watch']) if (can(who, verb, '', 'secrets', name)) found.push(&#96;&#36;{verb} secrets&#96;);
  if (can(who, 'create', '', 'pods')) found.push('tạo Pod gắn Secret');
  for (const verb of ['create', 'patch']) if (can(who, verb, 'apps', 'deployments')) found.push(&#96;&#36;{verb} deployment gắn Secret&#96;);
  if (mounted &amp;&amp; can(who, 'create', '', 'pods/exec')) found.push('exec vào Pod đang giữ nó');
  return found;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/secrets-good-practices/');
console.log('Bỏ qua: ClusterRole, nhóm người dùng, kiểm soát nhận (admission), mọi quyền ngoài namespace bai-4-2.&#92;n');
for (const [name, mounted] of [['labflow-db', true], ['labflow-tls', false]]) {
  console.log(&#96;== Secret &#36;{name} (&#36;{mounted ? 'đang được một Pod gắn' : 'không Pod nào gắn'})&#96;);
  for (const who of accounts) {
    const direct = can(who, 'get', '', 'secrets', name);
    const found = paths(who, name, mounted);
    console.log(&#96;  &#36;{who.padEnd(12)} can-i get: &#36;{direct ? 'yes' : 'no '}   lấy được giá trị: &#36;{found.length ? &#96;CÓ — &#36;{found.join('; ')}&#96; : 'không'}&#96;);
  }
}</code></pre>
<p><strong>05-ma-hoa-luc-luu.mjs</strong></p>
<pre><code class="language-javascript">// 05 — MÔ PHỎNG mã hoá lúc lưu. Đọc encryption-config.yaml; "etcd" là một Map.
import fs from 'node:fs';
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import yaml from 'js-yaml';

const config = yaml.load(fs.readFileSync(new URL('encryption-config.yaml', import.meta.url), 'utf8'));
const providers = config.resources.find((r) =&gt; r.resources.includes('secrets')).providers;
const withIdentityFirst = [{ identity: {} }, ...providers.filter((p) =&gt; !p.identity)];
const etcd = new Map();

// thuật toán đóng thế: ChaCha20-Poly1305 (secretbox thật dùng thuật toán và định dạng khác)
function encrypt(list, plain) {
  const [kind, body] = Object.entries(list[0])[0]; // provider ĐỨNG ĐẦU là cái ghi
  if (kind === 'identity') return Buffer.from(plain);
  const { name, secret } = body.keys[0];
  const nonce = randomBytes(12);
  const c = createCipheriv('chacha20-poly1305', Buffer.from(secret, 'base64'), nonce, { authTagLength: 16 });
  const sealed = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([Buffer.from(&#96;k8s:enc:&#36;{kind}:v1:&#36;{name}:&#96;), nonce, c.getAuthTag(), sealed]);
}

function decrypt(list, stored) {
  const head = stored.toString('latin1').match(/^k8s:enc:(&#92;w+):v1:([^:]+):/);
  for (const p of list) {
    const [kind, body] = Object.entries(p)[0];
    if (!head) { if (kind === 'identity') return stored.toString(); continue; }
    const key = kind === head[1] &amp;&amp; body.keys?.find((k) =&gt; k.name === head[2]);
    if (!key) continue;
    const rest = stored.subarray(head[0].length);
    const d = createDecipheriv('chacha20-poly1305', Buffer.from(key.secret, 'base64'), rest.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(rest.subarray(12, 28));
    return Buffer.concat([d.update(rest.subarray(28)), d.final()]).toString();
  }
  throw new Error('không provider nào đọc được');
}

const look = (name) =&gt; {
  const raw = etcd.get(name).toString('latin1');
  const head = raw.match(/^k8s:enc:&#92;w+:v1:[^:]+:/);
  return head ? &#96;&#36;{head[0]}&lt;&#36;{etcd.get(name).length - head[0].length} byte khó đọc&gt;&#96; : raw;
};
const dump = (title, list) =&gt; {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  for (const name of etcd.keys()) {
    let api;
    try { api = decrypt(list, etcd.get(name)); } catch (err) { api = &#96;LỖI: &#36;{err.message}&#96;; }
    console.log(&#96;  &#36;{name.padEnd(8)} trong etcd: &#36;{look(name).padEnd(44)} qua API: &#36;{api}&#96;);
  }
};
const identityOnly = [{ identity: {} }];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/encrypt-data/');
console.log('Bỏ qua: định dạng protobuf, thuật toán thật của secretbox, KMS, nhiều control plane.');

etcd.set('old-db', encrypt(identityOnly, 'FAKE-old-pass'));
dump('A. mặc định: chưa cấu hình gì', identityOnly);

etcd.set('new-jwt', encrypt(providers, 'FAKE-new-jwt'));
dump(&#96;B. bật cấu hình (&#36;{Object.keys(providers[0])[0]} đứng đầu), rồi tạo Secret mới&#96;, providers);

for (const name of etcd.keys()) etcd.set(name, encrypt(providers, decrypt(providers, etcd.get(name))));
dump('C. ghi lại mọi Secret: get -o json | replace -f -', providers);

dump('D. nếu đánh mất khoá key1 (cấu hình chỉ còn identity)', identityOnly);

etcd.set('later', encrypt(withIdentityFirst, 'FAKE-later'));
dump('E. nếu đảo thứ tự, identity đứng đầu, rồi tạo thêm một Secret', withIdentityFirst);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>secret.yaml</code>, thêm dòng <code>DB_USER: "admin"</code> vào <code>stringData</code>, chạy <code>02-giai-ma.mjs</code>, xem phần 2, rồi bỏ dòng đó.</li>
<li>Trong <code>rbac.yaml</code>, bỏ <code>"secrets"</code> khỏi Role <code>list-everything</code> và bỏ cả luật <code>pods/exec</code> của <code>debug-pods</code>. Đoán trước, rồi chạy <code>04-ai-doc-duoc.mjs</code>. Trả lại như cũ.</li>
<li>Trong <code>encryption-config.yaml</code>, đưa <code>identity</code> lên đầu danh sách <code>providers</code>, chạy <code>05-ma-hoa-luc-luu.mjs</code>, rồi trả lại.</li>
<li>Giải thích vì sao <code>ci-bot</code> vẫn “CÓ” sau bước 2, và đề xuất một cách chặn.</li>
<li>Nếu có cụm: làm bước 1 đến 4 ở mục 8, rồi <code>kubectl delete namespace bai-4-2</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1, phần 2 in <code>DB_USER: YWRtaW4=</code>; bước 2, chỉ <code>ci-bot</code> còn “CÓ” với <code>labflow-db</code>; bước 3, dòng <code>new-jwt</code> ở mục B đọc được thẳng <code>FAKE-new-jwt</code> trong cột etcd; bước 4 nêu được nguyên nhân là quyền <code>create</code>/<code>patch</code> deployment và một cách chặn khớp với đáp án dưới. Mốc dự án của chương nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">bài 4.5</a>.</p>
<p><strong>Đáp án câu 4 (tự trả lời xong mới đọc).</strong> <code>ci-bot</code> không đọc Secret qua API, nhưng nó tạo hoặc sửa được Deployment, tức là viết được một Pod template gắn bất kỳ Secret nào của namespace theo tên rồi in ra. Bước 2 không đụng tới quyền đó. Cách chặn:</p>
<ul>
<li>Bỏ <code>create</code>/<code>patch</code> trên <code>deployments</code> của <code>ci-bot</code> (cả <code>update</code> nếu có) ở namespace chứa bí mật. RBAC không có luật cấm, nên phải gỡ ở mọi Role đang cấp.</li>
<li>Hoặc tách bí mật nhạy cảm sang namespace mà bot không có quyền. Pod dùng bí mật đó cũng phải nằm ở namespace ấy.</li>
<li>Nếu bot <em>buộc phải</em> deploy ngay tại đó thì RBAC không chặn được việc gắn Secret theo tên. Cần đưa thay đổi qua GitOps có review (bot chỉ đề xuất thay đổi vào Git, người duyệt rồi cụm mới áp), hoặc dùng chính sách admission (luật API server kiểm trước khi nhận đối tượng) để từ chối Pod template trỏ tới Secret không được phép.</li>
</ul></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Secret (đối tượng bí mật)</span><span class="v">Chứa dữ liệu nhạy cảm; mặc định không được mã hoá.</span></div>
<div class="kv"><span class="k">base64 / encoding (đổi cách viết)</span><span class="v">Đảo ngược được mà không cần khoá.</span></div>
<div class="kv"><span class="k">encryption at rest (mã hoá lúc lưu)</span><span class="v">Mã hoá trước khi ghi vào etcd.</span></div>
<div class="kv"><span class="k">provider (cách mã hoá)</span><span class="v">Cái đứng đầu dùng để ghi.</span></div>
<div class="kv"><span class="k">tmpfs (hệ tệp trong bộ nhớ)</span><span class="v">Nơi kubelet đặt tệp bí mật trên node.</span></div>
<div class="kv"><span class="k">RBAC (phân quyền theo vai)</span><span class="v">Chỉ có luật cho phép, cộng dồn.</span></div>
<div class="kv"><span class="k">KMS (hệ quản lý khoá)</span><span class="v">Dịch vụ ngoài giữ khoá chính.</span></div>
<div class="kv"><span class="k">rotation (xoay khoá)</span><span class="v">Thay giá trị bí mật mà dịch vụ không đứt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>base64 chỉ đổi cách viết; một lệnh là giải ra.</li>
<li>Mật khẩu nên vào Pod bằng tệp; biến môi trường dễ lộ vô tình và không tự cập nhật.</li>
<li><code>list</code>, quyền tạo Pod và <code>exec</code> đều là đường đọc Secret.</li>
<li>Mặc định etcd lưu trần; bật mã hoá xong phải ghi lại dữ liệu cũ và giữ khoá cẩn thận.</li>
<li>Mã hoá lúc lưu chặn kẻ có đĩa etcd, không chặn người có quyền qua API.</li>
<li>Đã lộ thì đổi giá trị trước, dọn dấu vết sau.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/secret/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Secrets</span><span class="lc-sub">Loại Secret, cách đưa vào Pod, giới hạn và cảnh báo.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Mã hoá dữ liệu lúc lưu</span><span class="lc-sub">Các provider, thứ tự ghi/đọc, kiểm trong etcd, xoay khoá.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Thực hành tốt với Secret</span><span class="lc-sub">Vì sao list/watch và quyền tạo Pod nguy hiểm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">RBAC</span><span class="lc-sub">Role, RoleBinding, resourceNames và các vai có sẵn.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105</span><span class="lc-sub">Thông báo gốc về lỗi leo thang quyền qua API server.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Sealed Secrets and External Secrets|||4.3 — Sealed Secrets và External Secrets",
      slug: "k8s-4-3-sealed",
      type: "LESSON",
      isFreePreview: true,
      description: "Giữ bí mật an toàn khi quản lý cụm bằng Git: niêm phong bằng Sealed Secrets, kéo từ kho bí mật bằng External Secrets, sao lưu khoá, xoay mật khẩu và chọn cách phù hợp.",
      content: `${SL('k8s-04-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Sealed Secrets and External Secrets</span>
<h2>Git should hold a sealed copy or a pick-up slip, never the password</h2>
<p class="lead">Every manifest belongs in Git, yet a Secret cannot go there. So where does the cluster get the password? After this lesson you can seal a Secret so it is safe to commit, let the cluster pull secrets from an outside store, tell where each approach breaks, and pick the one that fits your project.</p>
<p>The cluster steps need the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Without a cluster you can still learn: the programs run on Node 22 or newer (<code>npm install js-yaml@4</code> is required; program 01 also needs <code>kubectl</code>). A <strong>manifest</strong> is a YAML file describing an object you want the cluster to have. Every password here is <strong>fake</strong> and contains <code>FAKE</code>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — where secrets live, and where they must not</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 — a secret in Git history</a>: readable secrets do not belong in Git, and one that reached the history counts as leaked. This lesson does not repeat that. It answers: how can you <strong>still manage everything through Git</strong> on Kubernetes?</p></div>

<h3>1. The problem: the whole k8s folder goes into Git, except one file</h3>
<p>Your SWP391 team project has a <code>k8s/</code> folder: Deployment, Service, ConfigMap. Everyone can see who changed what. The Secret file cannot be committed, because <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a> showed that one command decodes base64. So the file travels through the group chat. Two weeks later nobody knows which copy is newest, and a rebuilt cluster has no password.</p>
<p>There are two ways out, and they differ in <em>where the real value lives</em>:</p>
<ul>
<li><strong>Sealed Secrets</strong>: the value lives <em>in Git</em>, encrypted; only the target cluster can open it. <strong>Analogy:</strong> a letter box with a slot. Anyone can drop a letter in; only headquarters has the key.</li>
<li><strong>External Secrets</strong>: the value lives in a <strong>secret manager</strong> (a service built to keep passwords, with permissions and an audit log). Git only records <em>the name of the item</em>. <strong>Analogy:</strong> a pick-up slip. The slip can be pinned anywhere; collecting the item needs the right person at the right counter.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Git holds a plain Secret</div><div class="lz-nsub">Anyone who can read the repo has the password.</div></div></div>
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Git holds a SealedSecret</div><div class="lz-nsub">Ciphertext. The opening key is in the cluster.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Git holds an ExternalSecret</div><div class="lz-nsub">Only a path to an item. The value stays in the store.</div></div></div>
</div>
<p>Both A and B need an extra <strong>controller</strong> (a program running the loop “see the object, make reality match”). Each brings a <strong>CRD</strong> (Custom Resource Definition, a new object type), so the API server understands <code>kind: SealedSecret</code> or <code>kind: ExternalSecret</code>. Such a controller is often called an <strong>operator</strong>. Both end with an <strong>ordinary Secret</strong> in the cluster, so Pods need no change.</p>

<h3>2. Sealed Secrets: seal on your machine, open in the cluster</h3>
<p>The <code>sealed-secrets</code> project (Bitnami) has two parts: a <strong>controller</strong> in the cluster and the <code>kubeseal</code> command on your machine. The controller generates a key pair. The <strong>public key</strong> can only seal and may be given to anyone. The <strong>private key</strong> opens, and stays in the cluster.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you</span><span class="lz-t">write a Secret</span><span class="lz-d">A temporary copy, never committed.</span></div>
<div class="lz-step"><span class="lz-k">2 · kubeseal</span><span class="lz-t">seal</span><span class="lz-d">Uses the cluster’s public key and outputs a SealedSecret file.</span></div>
<div class="lz-step"><span class="lz-k">3 · Git</span><span class="lz-t">commit, review</span><span class="lz-d">Reviewers see key names, not values.</span></div>
<div class="lz-step"><span class="lz-k">4 · API server</span><span class="lz-t">accept SealedSecret</span><span class="lz-d">Stored like any object.</span></div>
<div class="lz-step"><span class="lz-k">5 · controller</span><span class="lz-t">open, create Secret</span><span class="lz-d">A Secret with the same name appears for Pods.</span></div>
</div>
<p>The input is a normal Secret, <code>labflow-db.secret.yaml</code> (this file is <strong>not</strong> committed):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-3
type: Opaque
stringData:
  DB_PASSWORD: "FAKE-pass-4-3"</code></pre>
<p>The output is the file <code>labflow-db.sealed.yaml</code>. Create it under exactly that name in <code>chay/k8s-4-3-sealed/</code>, next to the input file, because programs 01 and 05 read and list it. It has this shape. The encrypted line here is a <strong>placeholder</strong>: the real file is written by <code>kubeseal</code>, long and unreadable, and you never type it.</p>
<pre><code class="language-yaml">apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: bai-4-3
spec:
  encryptedData:
    DB_PASSWORD: AgFAKE-placeholder-kubeseal-writes-this-line
  template:
    type: Opaque
    metadata:
      labels:
        app: labflow-api</code></pre>
<ul>
<li><code>encryptedData</code>: each key is encrypted <em>separately</em>. The key name <code>DB_PASSWORD</code> stays readable.</li>
<li><code>template</code>: the mould for the generated Secret: <code>type</code>, labels, annotations (notes attached to an object).</li>
<li>The generated Secret belongs to the SealedSecret (<code>ownerReference</code>, “who owns me”): delete the SealedSecret and the Secret is cleaned up too.</li>
</ul>
<p>Program 01 re-reads every YAML of the lesson and lets <code>kubectl</code> generate the input Secret so you do not hand-write it (<code>--dry-run=client</code>: print only, send nothing).</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/01-sinh.mjs</code></pre>
<div class="out">aws-store.yaml: ServiceAccount/eso-labflow, SecretStore/aws-store
cluster-store.yaml: ClusterSecretStore/shared-dev-store
external-secret.yaml: ExternalSecret/labflow-db
fake-store.yaml: SecretStore/lab-store
labflow-api.yaml: Deployment/labflow-api
labflow-db.sealed.yaml: SealedSecret/labflow-db
labflow-db.secret.yaml: Secret/labflow-db

$ kubectl create secret generic labflow-db --namespace=bai-4-3 --from-literal=DB_PASSWORD=FAKE-pass-4-3 --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: RkFLRS1wYXNzLTQtMw==
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-3</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — moving a running project to SealedSecret when a Secret of the same name was created by hand.</strong> You apply the SealedSecret, but by default the controller <em>does not overwrite</em> a Secret it does not manage. The app keeps running on the old value, so the move looks finished when it is not. To let the controller take over, put the annotation <code>sealedsecrets.bitnami.com/managed: "true"</code> on the <em>old</em> Secret, ideally before applying the SealedSecret:</p>
<pre><code class="language-bash">kubectl -n bai-4-3 annotate secret labflow-db sealedsecrets.bitnami.com/managed="true"</code></pre>
<p>Careful: the old content <strong>will be overwritten</strong>, and the SealedSecret becomes the owner of the Secret (delete the SealedSecret and the Secret goes too). First check that the SealedSecret has every key the app needs. This command was not run in the lesson.</p></div>

<h3>3. Watch sealing happen with real cryptography</h3>
<p>Sealed Secrets uses <strong>hybrid encryption</strong>: the value is encrypted with AES-256-GCM (fast, one shared key) under a key used exactly once; that one-time key is then encrypted with RSA-OAEP (public/private key encryption). By default the controller uses a 4096-bit RSA key. The best part: the Secret’s <strong>namespace and name</strong> are mixed into the encryption (the OAEP <em>label</em>). Opening under another name fails.</p>
<p>Program 02 does the same idea with Node’s <code>crypto</code> library (module <code>crypto-lab.mjs</code>, listed at the end). It does <em>not</em> produce a file that <code>kubeseal</code> can read.</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/02-niem-phong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets
Bỏ qua: định dạng byte của kubeseal, chứng chỉ X.509, controller thật.

scope = strict
niêm phong lần 1: AgBwzAH4Onw4VvS7Ux145nhXXHLUcPTj…  (724 ký tự)
niêm phong lần 2: AgAAgW8L0960j2y/Q+u+Ybpmd4vySnT1…  (724 ký tự)
cùng một mật khẩu, hai bản niêm phong giống nhau? không

controller (có khoá riêng) mở bản niêm phong đặt ở:
  bai-4-3/labflow-db           MỞ ĐƯỢC → FAKE-pass-4-3
  bai-4-3/other-name           KHÔNG mở được
  dev-of-mallory/labflow-db    KHÔNG mở được

người chỉ có khoá công khai (ai đọc được Git):
  KHÔNG mở được: khoá công khai chỉ để niêm phong</div>
<p>Reading the output (printed in Vietnamese): <code>niêm phong lần 1</code> / <code>lần 2</code> = first / second sealing; <code>ký tự</code> = characters; <code>không</code> = no; <code>MỞ ĐƯỢC</code> = opened; <code>KHÔNG mở được</code> = could NOT open. The last block is someone holding only the public key.</p>
<p>Three takeaways. One: the same password gives a different result every time, because the one-time key is random. So do not re-seal every file on each CI run, or <code>git diff</code> keeps changing although the password did not. Two: change the name or namespace and it no longer opens. Three: the public key can seal but cannot open.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing <code>name</code> or <code>namespace</code> in a SealedSecret file.</strong> You copy the <code>dev</code> file to <code>staging</code> and edit the namespace line: the controller cannot decrypt, no Secret appears, the Pod waits. The right way is to seal again from the original value for the new namespace. The same bites when a tool adds a name prefix or changes the namespace, such as Kustomize in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>.</p></div>

<h3>4. Sealing scope: tight or loose</h3>
<p><strong>Scope</strong> decides how far a sealed value may be reused:</p>
<table>
<thead><tr><th>Scope</th><th>Opens when</th><th>Annotation on the input Secret</th></tr></thead>
<tbody>
<tr><td><code>strict</code> (default)</td><td>Same name <em>and</em> same namespace</td><td>None</td></tr>
<tr><td><code>namespace-wide</code></td><td>Same namespace, any name</td><td><code>sealedsecrets.bitnami.com/namespace-wide: "true"</code></td></tr>
<tr><td><code>cluster-wide</code></td><td>Any namespace, any name</td><td><code>sealedsecrets.bitnami.com/cluster-wide: "true"</code></td></tr>
</tbody>
</table>
<p>The <code>kubeseal --scope</code> flag selects it too. Run program 02 again with the widest scope:</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/02-niem-phong.mjs cluster-wide</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets
Bỏ qua: định dạng byte của kubeseal, chứng chỉ X.509, controller thật.

scope = cluster-wide
niêm phong lần 1: AgCT8wi/QSjuzl2kpUnVAxwCygR3gNh+…  (724 ký tự)
niêm phong lần 2: AgABCZiz2sRBDcHH8E+ecufZUU4hQtr3…  (724 ký tự)
cùng một mật khẩu, hai bản niêm phong giống nhau? không

controller (có khoá riêng) mở bản niêm phong đặt ở:
  bai-4-3/labflow-db           MỞ ĐƯỢC → FAKE-pass-4-3
  bai-4-3/other-name           MỞ ĐƯỢC → FAKE-pass-4-3
  dev-of-mallory/labflow-db    MỞ ĐƯỢC → FAKE-pass-4-3

người chỉ có khoá công khai (ai đọc được Git):
  KHÔNG mở được: khoá công khai chỉ để niêm phong</div>
<p>Reading the output: the same phrases as above. All three places now show <code>MỞ ĐƯỢC</code> (opened), including <code>dev-of-mallory</code>.</p>
<p><strong>What if an outsider reads the repo?</strong> With <code>strict</code> they only see ciphertext. With <code>cluster-wide</code> they still cannot decrypt it, but someone <em>allowed to create SealedSecrets in their own namespace</em> of the same cluster can copy the ciphertext there, let the controller open it, and read the Secret. Keep the default <code>strict</code> unless you have a clear reason.</p>

<h3>5. Sealing keys: the thing you must back up</h3>
<p>Per the documentation, by default the controller <strong>adds a new key every 30 days</strong> (flag <code>--key-renew-period</code>, <code>0</code> disables it). Old keys are <strong>not deleted</strong>, so last month’s files still open. Each key is a Secret in the cluster, labelled <code>sealedsecrets.bitnami.com/sealed-secrets-key</code>.</p>
<p>The scary question: <em>what if the cluster is lost?</em> Program 03 replays four situations.</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/03-khoa-niem-phong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets
Bỏ qua: lịch gia hạn 30 ngày chạy thật, Secret chứa khoá, controller khởi động lại.

== A. sau một lần gia hạn khoá, trên cụm đang chạy
  tệp 1: mở được bằng key1 → FAKE-march
  tệp 2: mở được bằng key2 → FAKE-april

== B. mất cụm, dựng cụm mới, controller tự sinh khoá mới
  tệp 1: KHÔNG mở được
  tệp 2: KHÔNG mở được

== C. khôi phục bản sao lưu cũ (chỉ có key1)
  tệp 1: mở được bằng key1 → FAKE-march
  tệp 2: KHÔNG mở được

== D. key1 bị lộ; bạn đã niêm phong lại tệp 1 bằng key2
  kẻ có key1 mở bản MỚI trong Git     : KHÔNG mở được
  kẻ có key1 mở bản CŨ trong lịch sử : mở được bằng key1 → FAKE-march</div>
<p>Reading the output: <code>tệp 1</code> = file 1; <code>mở được bằng key1</code> = opened with key1; <code>KHÔNG mở được</code> = could NOT open. A = after one renewal; B = cluster lost, new keys; C = old backup restored (key1 only); D = key1 leaked: <code>bản MỚI</code> / <code>bản CŨ</code> = the NEW copy in Git / the OLD copy in history.</p>
<ul>
<li><strong>B:</strong> without the old keys every file in Git is waste paper. You must get the original values elsewhere and seal again.</li>
<li><strong>C:</strong> one backup at install time is not enough. Back up again after each new key.</li>
<li><strong>D:</strong> re-sealing (<code>kubeseal --re-encrypt</code>) cannot repair what is already in Git history. If a private key leaks, every value ever sealed with it counts as leaked.</li>
</ul>
<h4>Restoring the keys into a new cluster</h4>
<p>For an install made from <code>controller.yaml</code>, once the controller is installed on the new cluster and your context points at it, load the backup and delete the controller Pod. The Deployment creates a new Pod, which reads the keys you just loaded:</p>
<pre><code class="language-bash">kubectl apply -f ~/sealed-keys-kind.yaml
kubectl delete pod -n kube-system -l name=sealed-secrets-controller</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">install controller</span><span class="lz-d">The new cluster makes its own new key, which cannot open old files.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">apply the backup</span><span class="lz-d">The Secrets holding the old keys return to kube-system.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">delete controller Pod</span><span class="lz-d">The new Pod loads the old keys too.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">check</span><span class="lz-d">SealedSecrets from Git produce Secrets again.</span></div>
</div>
<p>These two commands follow the project README and were <strong>not run in this lesson</strong>. A Helm install uses a different Pod label (the README gives <code>app.kubernetes.io/name=sealed-secrets</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “the controller rotates keys, so I need not change passwords”.</strong> <em>Renewing the sealing key</em> only changes the key used for the next sealing. The PostgreSQL password inside is untouched. <em>Rotating the secret</em> (changing the value itself) is still your job.</p></div>
<p>When a private key leaks, the documented order is: force a new key immediately (<code>--key-cutoff-time</code>), <em>then</em> fetch the new certificate, <em>then</em> change every real value, <em>then</em> seal again. Done backwards, the new values get sealed with the leaked key. The key backup is the most sensitive item of the whole setup: keep it outside the repo, where few people can reach it.</p>

<div class="callout danger"><p><strong>A saved certificate file does not update itself.</strong> <code>pub-cert.pem</code> is a snapshot of the public key at the moment you downloaded it. When the controller makes a new key, the file on your machine <em>is still the old key</em>; sealing a new value with it means sealing with the leaked key. After every renewal or forced renewal, fetch it again before you seal:</p>
<pre><code class="language-bash">kubeseal --fetch-cert &gt; pub-cert.pem</code></pre></div>

<h3>6. External Secrets: Git keeps only the pick-up slip</h3>
<p><strong>External Secrets Operator</strong> (ESO) reads an outside store (AWS Secrets Manager, Google Secret Manager, Azure Key Vault, HashiCorp Vault…) and writes a Secret into the cluster. You write two objects:</p>
<ul>
<li><code>SecretStore</code> (where the store is and how to log in), used within <em>one</em> namespace. The cluster-wide form is <code>ClusterSecretStore</code>.</li>
<li><code>ExternalSecret</code> (which item to fetch, which Secret to fill, how often to look again).</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Git</span><span class="lz-t">ExternalSecret</span><span class="lz-d">The item name in the store, no value.</span></div>
<div class="lz-step"><span class="lz-k">operator</span><span class="lz-t">read SecretStore</span><span class="lz-d">Learns which store and which identity.</span></div>
<div class="lz-step"><span class="lz-k">secret manager</span><span class="lz-t">check access, return value</span><span class="lz-d">The store records who asked (if logging is on).</span></div>
<div class="lz-step"><span class="lz-k">operator</span><span class="lz-t">write Secret</span><span class="lz-d">Then repeats on a schedule.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">deliver to Pod</span><span class="lz-d">Like any other Secret.</span></div>
</div>
<p>No cloud account needed to learn: ESO ships a <code>fake</code> provider (a pretend store whose values are written straight in YAML). Precisely because of that it is <strong>for learning only</strong>. File <code>fake-store.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: lab-store
  namespace: bai-4-3
spec:
  provider:
    fake:
      data:
        - key: /labflow/dev/db-password
          value: FAKE-from-store-1</code></pre>
<p>File <code>external-secret.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: labflow-db
  namespace: bai-4-3
spec:
  refreshInterval: 1m
  secretStoreRef:
    name: lab-store
    kind: SecretStore
  target:
    name: labflow-db-eso
    creationPolicy: Owner
    deletionPolicy: Retain
  data:
    - secretKey: DB_PASSWORD
      remoteRef:
        key: /labflow/dev/db-password</code></pre>
<table>
<thead><tr><th>Field</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>refreshInterval</code></td><td>How often to re-read the store. <code>0</code>: create once and stop.</td></tr>
<tr><td><code>secretStoreRef</code></td><td>Which store; <code>kind</code> is <code>SecretStore</code> or <code>ClusterSecretStore</code>.</td></tr>
<tr><td><code>target.name</code></td><td>Name of the Secret to write.</td></tr>
<tr><td><code>target.creationPolicy</code></td><td><code>Owner</code> (default): ESO creates and owns it. <code>Orphan</code>: creates without owning. <code>Merge</code>: only merges into an existing Secret. <code>None</code>: writes nothing.</td></tr>
<tr><td><code>target.deletionPolicy</code></td><td>When the item is deleted in the store: <code>Retain</code> (default) keeps the Secret and reports an error; <code>Delete</code> removes the Secret; <code>Merge</code> drops the keys and keeps the Secret.</td></tr>
<tr><td><code>data[].remoteRef.key</code></td><td>Item name in the store. <code>secretKey</code> is the key name in the Secret.</td></tr>
</tbody>
</table>
<p>One ExternalSecret can also fetch a group of keys at once with <code>dataFrom.extract</code> (splitting one JSON item into several keys).</p>

<h3>7. A password changes in the store: when does the app find out?</h3>
<p>Program 04 reads those two files and fast-forwards time: at second 90 the password changes in the store, at second 200 the item is deleted.</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/04-eso.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo external-secrets.io/latest/api/externalsecret/
Bỏ qua: mạng tới kho, xác thực, thử lại khi lỗi, một ExternalSecret nhiều khoá.
refreshInterval=1m creationPolicy=Owner deletionPolicy=Retain

t=  0s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-1
t= 60s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-1
t= 90s  trong kho: ĐỔI mật khẩu
t=120s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-2
t=150s  biến môi trường của container chạy từ t=0 vẫn là: FAKE-from-store-1
t=180s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-2
t=200s  trong kho: XOÁ khoá
t=240s  đồng bộ    Ready=False (SecretSyncedError)  Secret: FAKE-from-store-2
t=300s  đồng bộ    Ready=False (SecretSyncedError)  Secret: FAKE-from-store-2

xoá ExternalSecret (creationPolicy=Owner):
  Secret bị dọn theo (có ownerReference)</div>
<p>Reading the output: <code>đồng bộ</code> = sync; <code>trong kho: ĐỔI mật khẩu</code> = in the store: password CHANGED; <code>trong kho: XOÁ khoá</code> = in the store: item DELETED; the line at <code>t=150s</code> says the environment variable of the container started at t=0 is still the old value; <code>Secret bị dọn theo</code> = the Secret is cleaned up along with its ExternalSecret.</p>
<p>Read it along the clock. The change happens at second 90, but the Secret only changes at second 120, the next sync. At second 150 the old container’s environment variable <strong>still holds the old password</strong>. A file in a volume is updated by the kubelet after a delay (rules in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>), and the app must re-read it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Leg 1</span><span class="lz-v">store changes → Secret changes: wait up to <code>refreshInterval</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Leg 2</span><span class="lz-v">Secret changes → file in the Pod changes: wait for the kubelet. Environment variables never change by themselves.</span></div>
<div class="lz-layer"><span class="lz-k">Leg 3</span><span class="lz-v">file changes → app uses the new value: the app re-reads, or you trigger a rollout (gradual Pod replacement).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing the password in the store and revoking the old one at once.</strong> Until those three legs finish, Pods still hold the old password and the database rejects them. Keep both valid until every Pod has moved, as in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — rotating a secret</a>.</p></div>
<p><strong>What if the store cannot be reached?</strong> The <code>Ready</code> condition of the ExternalSecret becomes <code>False</code> when the last refresh failed. Alert on that condition, because the app may keep running happily long after syncing has broken.</p>

<h3>8. Connecting a real store: do not keep the store’s key in the cluster</h3>
<p>To read the store, the operator must prove who it is. The poor way is a long-lived access key in a Secret: now you have one more secret to guard. On AWS EKS (Amazon’s Kubernetes service) you can attach an <strong>IAM role</strong> (a set of AWS permissions) to a ServiceAccount (an account for programs); this is called IRSA. Same spirit as <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">OIDC in GitHub Actions</a>: a short-lived identity instead of a stored password.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: eso-labflow
  namespace: bai-4-3
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/labflow-dev-read-secrets
---
apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: aws-store
  namespace: bai-4-3
spec:
  provider:
    aws:
      service: SecretsManager
      region: ap-southeast-1
      auth:
        jwt:
          serviceAccountRef:
            name: eso-labflow</code></pre>
<p>The account number and role name above are <strong>fake</strong>; this part is not run in the lesson (it needs an EKS cluster and an AWS account). The role should only read its own items. The ESO documentation lists four read permissions: <code>secretsmanager:GetSecretValue</code>, <code>DescribeSecret</code>, <code>GetResourcePolicy</code>, <code>ListSecretVersionIds</code>, which can be limited by item path. For the AWS store itself see <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">AWS 6.3 — Secrets Manager and Parameter Store</a>.</p>
<p><code>ClusterSecretStore</code> is handy but broad: any namespace may point at it. Narrow it with <code>conditions</code>. File <code>cluster-store.yaml</code> allows only namespaces labelled <code>env: dev</code>:</p>
<pre><code class="language-yaml">apiVersion: external-secrets.io/v1
kind: ClusterSecretStore
metadata:
  name: shared-dev-store
spec:
  conditions:
    - namespaceSelector:
        matchLabels:
          env: dev
  provider:
    fake:
      data:
        - key: /shared/dev/smtp-password
          value: FAKE-smtp-dev</code></pre>

<h3>9. The attacker’s view: two real vulnerabilities and one detour</h3>
<p>Secret tooling is software and has bugs too. Two official Sealed Secrets advisories from 2026, both rated Moderate:</p>
<table>
<thead><tr><th>ID</th><th>What happened</th><th>Fixed in</th></tr></thead>
<tbody>
<tr><td>CVE-2026-22728 (published 25 Feb 2026)</td><td>The re-sealing function (<code>/v1/rotate</code>) trusted annotations the sender put in <code>template</code>. Someone able to submit another team’s SealedSecret could obtain a <code>cluster-wide</code> copy and open it in their own namespace.</td><td>0.36.0</td></tr>
<tr><td>CVE-2026-59341 (published 11 Sep 2026)</td><td>The in-cluster check endpoint <code>/v1/verify</code> could be abused to recover content bit by bit, by changing <code>template</code> and watching the responses. Affects versions up to 0.38.4.</td><td>0.40.0</td></tr>
</tbody>
</table>
<p><strong>Lesson:</strong> watch and upgrade the controller like any software; limit who can reach it inside the cluster (NetworkPolicy, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>); and do not assume ciphertext is fine in a public repo. At the time of writing (8 Dec 2026) the latest release was v0.41.2.</p>
<p><strong>The detour with ESO</strong> needs no bug at all: whoever can create an <code>ExternalSecret</code> in a namespace that has a <code>SecretStore</code> can request <em>anything that store’s identity can read</em>. If one IAM role reads both <code>dev</code> and <code>prod</code>, a developer in the dev namespace only has to change <code>remoteRef.key</code>. Therefore:</p>
<ul>
<li>One identity per environment, with permissions boxed into that environment’s path.</li>
<li>Restrict who may create or edit <code>ExternalSecret</code> and <code>SecretStore</code> with RBAC (role-based access control, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</li>
<li>ESO can read and write Secrets very widely; treat its namespace as sensitive and restrict <code>exec</code> into its Pods.</li>
</ul>
<div class="callout danger"><p><strong>Neither tool hides secrets from people inside the cluster.</strong> When they finish you have an ordinary Secret: still base64, still stored unencrypted in etcd (the cluster’s state store) unless you enabled encryption, and every read path from lesson 4.2 is still open.</p></div>

<h3>10. Which one to choose</h3>
<table>
<thead><tr><th>Question</th><th>Sealed Secrets</th><th>External Secrets</th></tr></thead>
<tbody>
<tr><td>Needs an outside service?</td><td>No</td><td>Yes: a secret manager</td></tr>
<tr><td>Where is the source value?</td><td>Git (encrypted) and cluster</td><td>The store; the cluster holds a copy</td></tr>
<tr><td>Changing a value</td><td>Seal again, commit</td><td>Change it in the store, no commit</td></tr>
<tr><td>Several clusters</td><td>One key per cluster, usually sealed per cluster</td><td>Many clusters read one store</td></tr>
<tr><td>What must stay alive</td><td>The private key backup</td><td>The store, plus network and permission to reach it</td></tr>
<tr><td>Fits</td><td>Small team, few clusters, no store yet</td><td>A company with a store that needs audit and central rotation</td></tr>
</tbody>
</table>
<p>Two other names you will hear. <strong>Secrets Store CSI Driver</strong> mounts items from an outside store straight into the Pod as a volume; copying them into Kubernetes Secrets is optional and listed as alpha (early experimental). <strong>SOPS</strong> is a tool that encrypts the values inside a YAML file before commit; your deployment tool must know how to decrypt.</p>

<h3>11. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Accept and store the SealedSecret or ExternalSecret (thanks to the CRD), and then the generated Secret.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">the tool’s controller (an ordinary Pod)</div><div class="lz-nsub">Watches objects through the API server and creates or updates Secrets. This is what the lesson adds.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">scheduler</div><div class="lz-nsub">Only picks nodes for Pods, controller Pods included. Never touches secret content.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet</div><div class="lz-nsub">Mounts the Secret into the app Pod. It does not know where the Secret came from.</div></div></div>
</div>

<h3>12. Run it on your kind cluster</h3>
<p>Stand in <code>chay/k8s-4-3-sealed</code>, with your <code>labflow</code> cluster as the current context.</p>
<p><strong>Step 1 — install Sealed Secrets, seal, apply.</strong> (<code>brew</code> is for macOS; other systems: see the release page.)</p>
<pre><code class="language-bash">kubectl create namespace bai-4-3
kubectl apply -f https://github.com/bitnami/sealed-secrets/releases/download/v0.41.2/controller.yaml
kubectl -n kube-system rollout status deployment/sealed-secrets-controller
brew install kubeseal
kubeseal --fetch-cert &gt; pub-cert.pem
kubeseal --cert pub-cert.pem --format yaml &lt; labflow-db.secret.yaml &gt; real.sealed.yaml
kubectl apply -f real.sealed.yaml -f labflow-api.yaml
kubectl -n bai-4-3 get sealedsecret,secret
kubectl -n bai-4-3 rollout status deployment/labflow-api
kubectl -n bai-4-3 logs deployment/labflow-api --tail=2</code></pre>
<p>Right after <code>apply</code> the Pod may still be <code>ContainerCreating</code> because it is waiting for the Secret or pulling the image. That is not a failure yet: <code>rollout status</code> waits until the Pod is ready before the log command runs. Also, <code>pub-cert.pem</code> is only current until the controller changes keys: for later sealing, run <code>kubeseal --fetch-cert &gt; pub-cert.pem</code> again first (see section 5).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>real.sealed.yaml</code> has <code>kind: SealedSecret</code> and a long encrypted line, without the text <code>FAKE-pass-4-3</code>; both a SealedSecret and a Secret named <code>labflow-db</code> exist; the log prints a byte count of 13. <strong>Done when:</strong> you never applied the plain Secret file and the Pod still has the password.</p></div>
<p><strong>Step 2 — break it, then back up the keys.</strong></p>
<pre><code class="language-bash">sed 's/name: labflow-db/name: renamed-db/' real.sealed.yaml &gt; broken.sealed.yaml
kubectl apply -f broken.sealed.yaml
kubectl -n bai-4-3 get secret renamed-db
kubectl -n bai-4-3 describe sealedsecret renamed-db
kubectl -n kube-system logs deployment/sealed-secrets-controller --tail=20
kubectl -n kube-system get secret -l sealedsecrets.bitnami.com/sealed-secrets-key -o yaml &gt; ~/sealed-keys-kind.yaml
chmod 600 ~/sealed-keys-kind.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> there is no Secret <code>renamed-db</code> (NotFound); the description or the controller log says decryption failed; the backup file sits <em>outside</em> the repo and contains private keys. <strong>Done when:</strong> you can point at the decryption error line. Then delete <code>broken.sealed.yaml</code> and the <code>renamed-db</code> object.</p></div>
<p><strong>Step 3 — External Secrets with the fake store.</strong> Needs Helm (the Kubernetes package installer, taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a>; here just copy the commands). The project’s support table pairs each ESO release with a Kubernetes release (at the time of writing: ESO 2.15 with 1.37), so check it first.</p>
<pre><code class="language-bash">helm repo add external-secrets https://charts.external-secrets.io
helm install external-secrets external-secrets/external-secrets -n external-secrets --create-namespace --wait
kubectl apply -f fake-store.yaml -f external-secret.yaml
kubectl -n bai-4-3 get secretstore,externalsecret
kubectl -n bai-4-3 get secret labflow-db-eso -o jsonpath='{.data.DB_PASSWORD}' | base64 -d</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> both the store and the ExternalSecret are Ready; the last command prints <code>FAKE-from-store-1</code>. <strong>Done when:</strong> the Secret <code>labflow-db-eso</code> exists although you never wrote it.</p></div>
<p><strong>Step 4 — change the value, then lose the item.</strong> Edit <code>value</code> in <code>fake-store.yaml</code> to <code>FAKE-from-store-2</code>:</p>
<pre><code class="language-bash">kubectl apply -f fake-store.yaml
kubectl -n bai-4-3 annotate externalsecret labflow-db force-sync=$(date +%s) --overwrite
kubectl -n bai-4-3 get secret labflow-db-eso -o jsonpath='{.data.DB_PASSWORD}' | base64 -d</code></pre>
<p>Then change <code>key</code> in <code>fake-store.yaml</code> to another name, run the first two commands again and look at <code>kubectl -n bai-4-3 describe externalsecret labflow-db</code>. Clean up: restore the file, then <code>kubectl delete namespace bai-4-3</code> and <code>helm uninstall external-secrets -n external-secrets</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after the forced sync the value is <code>FAKE-from-store-2</code>; after changing <code>key</code>, the ExternalSecret reports it cannot sync while the Secret keeps the previous value (because of <code>deletionPolicy: Retain</code>). <strong>Done when:</strong> you have seen both.</p></div>

<h3>13. Does cuongthai.com need this?</h3>
<p>cuongthai.com runs Docker Compose on <em>one</em> VPS. On one machine, a controller plus a secret manager are more things to operate, while an environment file on the server, narrowly readable, outside Git and copied somewhere safe is usually enough (general advice). The two tools start paying off when manifests are applied automatically from Git (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps, lesson 7.2</a>), there are several environments or clusters, and many people must change configuration without seeing passwords.</p>
<div class="note-ct"><p><strong>A real incident on 10 Oct 2026:</strong> test/dev code ran on a personal machine with the real R2 key, so test junk landed in the production bucket (98 files cleaned by hand), and an automated run sent a real report email outside. The fix: a storage and email “sandbox” whenever not in production. <strong>On Kubernetes:</strong> one store and one identity per environment keeps the dev cluster from <em>fetching</em> production keys by itself. It does <strong>not</strong> stop a person from copying a real key onto their laptop. The guard in the code is still needed.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>The repo contains only <code>SealedSecret</code> or <code>ExternalSecret</code>. A gate before commit and in CI rejects plain Secrets.</li>
<li>Each environment has its own namespace or cluster, with its own store or identity. Developers cannot read Secrets in production.</li>
<li>Someone owns upgrading the controller when advisories appear.</li>
<li>Runbooks (incident playbooks) for two cases: “secret not syncing” and “secret leaked” (change the value first).</li>
<li>With Sealed Secrets: rehearse restoring keys into an empty cluster; do not just trust that a backup exists.</li>
</ul>
<p>Program 05 is a small gate that really runs. It reads every YAML in a folder and exits with an error if it meets a Secret carrying values:</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/05-cong-git.mjs</code></pre>
<div class="out">aws-store.yaml           ServiceAccount      cho qua
aws-store.yaml           SecretStore         cho qua
cluster-store.yaml       ClusterSecretStore  cho qua — CHÚ Ý: provider fake chứa giá trị trần, chỉ để học
external-secret.yaml     ExternalSecret      cho qua
fake-store.yaml          SecretStore         cho qua — CHÚ Ý: provider fake chứa giá trị trần, chỉ để học
labflow-api.yaml         Deployment          cho qua
labflow-db.sealed.yaml   SealedSecret        cho qua
labflow-db.secret.yaml   Secret              CHẶN — Secret mang giá trị (DB_PASSWORD)

1 tệp không được commit</div>
<p>It catches exactly the input file you must not commit (the messages are in Vietnamese: CHẶN means blocked). Limits: it reads plain YAML in one folder only, not Helm templates, objects wrapped in <code>kind: List</code>, JSON files or passwords written in a ConfigMap. It warns about the <code>fake</code> provider but does not block it. Use it together with a real secret scanner.</p>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher: “Can you commit a Secret file to a private repo?”</strong><br>Sample: No. base64 is not encryption, anyone with the repo has the value; use SealedSecret or ExternalSecret. <em>Follow-up:</em> “It is private, why not?” Many people and CI machines read it, copies spread, history keeps it forever. <em>Common mistake:</em> “it is base64 so it is safe”.</p>
<p><strong>1–2 years: “How do Sealed Secrets and External Secrets differ?”</strong><br>Sample: Sealed puts ciphertext in Git and the in-cluster controller decrypts it. ESO keeps the value in an outside store, Git holds a reference, and the operator syncs it into a Secret. <em>Follow-up:</em> “Why do large companies often pick an outside store?” Central permissions, audit and value changes across many systems. <em>Common mistake:</em> claiming either one removes the need for a Secret in the Pod.</p>
<p><strong>1–2 years: “After rebuilding the cluster no SealedSecret opens. Why?”</strong><br>Sample: The new controller generated new keys; the ciphertext was sealed with old ones. Restore the key Secrets from backup and restart the controller: for a <code>controller.yaml</code> install, <code>kubectl apply -f ~/sealed-keys-kind.yaml</code>, then <code>kubectl delete pod -n kube-system -l name=sealed-secrets-controller</code> (section 5; not run in this lesson). <em>Follow-up:</em> “No backup?” Get the original values elsewhere or issue new ones, then seal again. <em>Common mistake:</em> thinking the files in Git are enough to recover.</p>
<p><strong>3+ years: “Design a zero-downtime database password change with ESO.”</strong><br>Sample: Create a second credential, write it to the store, wait for sync, make the app re-read or roll out, check every Pod, then revoke the old one; alert on the ExternalSecret <code>Ready</code> condition. <em>Follow-up:</em> “Why not just set a very short <code>refreshInterval</code>?” It only shortens leg one and increases calls to the store; environment variables still do not change. <em>Common mistake:</em> changing one account in place and hoping all Pods update at once.</p>

<h3>Full source of the programs</h3>
<p>Copy them into <code>chay/k8s-4-3-sealed/</code> next to the YAML files above.</p>
<p><strong>labflow-api.yaml</strong> (a Pod reading the password from Secret <code>labflow-db</code>)</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-4-3
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'while true; do echo "password_bytes=$(wc -c &lt; /run/secrets/labflow/DB_PASSWORD)"; sleep 10; done'
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/labflow
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: labflow-db</code></pre>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — re-read every manifest of the lesson with js-yaml; real kubectl (client only) builds the input Secret.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = fileURLToPath(new URL('./', import.meta.url));
for (const f of fs.readdirSync(here).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(here + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

const args = ['create', 'secret', 'generic', 'labflow-db', '--namespace=bai-4-3',
  '--from-literal=DB_PASSWORD=FAKE-pass-4-3', '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{args.join(' ')}&#96;);
process.stdout.write(execFileSync('kubectl', args,
  { env: { ...process.env, KUBECONFIG: here + 'no-such-kubeconfig' }, encoding: 'utf8' }));</code></pre>
<p><strong>crypto-lab.mjs</strong></p>
<pre><code class="language-javascript">// Hybrid encryption in the style described by Sealed Secrets: AES-256-GCM for the value,
// RSA-OAEP (SHA-256) for the one-time AES key, the scope goes into the OAEP label.
// The byte format and the label string here are our own: kubeseal cannot read this.
import { constants, createCipheriv, createDecipheriv, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes } from 'node:crypto';

export const newKeyPair = () =&gt; generateKeyPairSync('rsa', {
  modulusLength: 4096,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

export function labelFor(scope, namespace, name) {
  if (scope === 'cluster-wide') return '';
  if (scope === 'namespace-wide') return namespace;
  return &#96;&#36;{namespace}/&#36;{name}&#96;; // strict
}

const rsa = (key, label) =&gt; ({ key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256', oaepLabel: Buffer.from(label) });
const ZERO_IV = Buffer.alloc(12); // acceptable only because every AES key is used exactly once

export function seal(publicKey, value, label) {
  const sessionKey = randomBytes(32);
  const wrapped = publicEncrypt(rsa(publicKey, label), sessionKey);
  const aes = createCipheriv('aes-256-gcm', sessionKey, ZERO_IV);
  const body = Buffer.concat([aes.update(value), aes.final(), aes.getAuthTag()]);
  const size = Buffer.alloc(2);
  size.writeUInt16BE(wrapped.length);
  return Buffer.concat([size, wrapped, body]).toString('base64');
}

export function unseal(privateKey, sealed, label) {
  const raw = Buffer.from(sealed, 'base64');
  const size = raw.readUInt16BE(0);
  const sessionKey = privateDecrypt(rsa(privateKey, label), raw.subarray(2, 2 + size));
  const body = raw.subarray(2 + size);
  const aes = createDecipheriv('aes-256-gcm', sessionKey, ZERO_IV);
  aes.setAuthTag(body.subarray(-16));
  return Buffer.concat([aes.update(body.subarray(0, -16)), aes.final()]).toString();
}</code></pre>
<p><strong>02-niem-phong.mjs</strong></p>
<pre><code class="language-javascript">// 02 — SIMULATION with REAL cryptography: seal with the public key, open with the private key.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { labelFor, newKeyPair, seal, unseal } from './crypto-lab.mjs';

const secret = yaml.load(fs.readFileSync(new URL('labflow-db.secret.yaml', import.meta.url), 'utf8'));
const { name, namespace } = secret.metadata;
const value = secret.stringData.DB_PASSWORD;
const scope = process.argv[2] ?? 'strict';
const cluster = newKeyPair(); // the private half never leaves the "controller"

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets');
console.log('Bỏ qua: định dạng byte của kubeseal, chứng chỉ X.509, controller thật.&#92;n');

const a = seal(cluster.publicKey, value, labelFor(scope, namespace, name));
const b = seal(cluster.publicKey, value, labelFor(scope, namespace, name));
console.log(&#96;scope = &#36;{scope}&#96;);
console.log(&#96;niêm phong lần 1: &#36;{a.slice(0, 32)}…  (&#36;{a.length} ký tự)&#96;);
console.log(&#96;niêm phong lần 2: &#36;{b.slice(0, 32)}…  (&#36;{b.length} ký tự)&#96;);
console.log(&#96;cùng một mật khẩu, hai bản niêm phong giống nhau? &#36;{a === b ? 'có' : 'không'}&#96;);

console.log('&#92;ncontroller (có khoá riêng) mở bản niêm phong đặt ở:');
for (const [ns, nm] of [[namespace, name], [namespace, 'other-name'], ['dev-of-mallory', name]]) {
  let result;
  try { result = &#96;MỞ ĐƯỢC → &#36;{unseal(cluster.privateKey, a, labelFor(scope, ns, nm))}&#96;; }
  catch { result = 'KHÔNG mở được'; }
  console.log(&#96;  &#36;{&#96;&#36;{ns}/&#36;{nm}&#96;.padEnd(28)} &#36;{result}&#96;);
}

console.log('&#92;nngười chỉ có khoá công khai (ai đọc được Git):');
try { unseal(cluster.publicKey, a, labelFor(scope, namespace, name)); console.log('  mở được'); }
catch { console.log('  KHÔNG mở được: khoá công khai chỉ để niêm phong'); }</code></pre>
<p><strong>03-khoa-niem-phong.mjs</strong></p>
<pre><code class="language-javascript">// 03 — SIMULATION: the life of sealing keys. Renewal adds a key, old keys stay.
import { labelFor, newKeyPair, seal, unseal } from './crypto-lab.mjs';

const label = labelFor('strict', 'bai-4-3', 'labflow-db');
const open = (keys, sealed) =&gt; {
  for (const k of keys) {
    try { return &#96;mở được bằng &#36;{k.id} → &#36;{unseal(k.privateKey, sealed, label)}&#96;; } catch { /* next key */ }
  }
  return 'KHÔNG mở được';
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets');
console.log('Bỏ qua: lịch gia hạn 30 ngày chạy thật, Secret chứa khoá, controller khởi động lại.&#92;n');

const key1 = { id: 'key1', ...newKeyPair() };
const git = [seal(key1.publicKey, 'FAKE-march', label)];
const backup = [key1]; // taken once, right after installing

const key2 = { id: 'key2', ...newKeyPair() }; // automatic renewal
const controller = [key2, key1];
git.push(seal(controller[0].publicKey, 'FAKE-april', label));

console.log('== A. sau một lần gia hạn khoá, trên cụm đang chạy');
git.forEach((s, i) =&gt; console.log(&#96;  tệp &#36;{i + 1}: &#36;{open(controller, s)}&#96;));

console.log('&#92;n== B. mất cụm, dựng cụm mới, controller tự sinh khoá mới');
const fresh = [{ id: 'key9', ...newKeyPair() }];
git.forEach((s, i) =&gt; console.log(&#96;  tệp &#36;{i + 1}: &#36;{open(fresh, s)}&#96;));

console.log('&#92;n== C. khôi phục bản sao lưu cũ (chỉ có key1)');
git.forEach((s, i) =&gt; console.log(&#96;  tệp &#36;{i + 1}: &#36;{open([...backup, ...fresh], s)}&#96;));

console.log('&#92;n== D. key1 bị lộ; bạn đã niêm phong lại tệp 1 bằng key2');
const resealed = seal(key2.publicKey, unseal(key1.privateKey, git[0], label), label);
console.log(&#96;  kẻ có key1 mở bản MỚI trong Git     : &#36;{open([key1], resealed)}&#96;);
console.log(&#96;  kẻ có key1 mở bản CŨ trong lịch sử : &#36;{open([key1], git[0])}&#96;);</code></pre>
<p><strong>04-eso.mjs</strong> (understands only a single-unit <code>refreshInterval</code> such as <code>90s</code>, <code>1m</code>, <code>1h</code>)</p>
<pre><code class="language-javascript">// 04 — SIMULATION of the External Secrets loop. Reads fake-store.yaml and external-secret.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const store = load('fake-store.yaml');
const es = load('external-secret.yaml');
const remote = new Map(store.spec.provider.fake.data.map((d) =&gt; [d.key, d.value]));
const { refreshInterval, target, data } = es.spec;
const match = /^(&#92;d+)(s|m|h)$/.exec(refreshInterval);
const every = match[1] * { s: 1, m: 60, h: 3600 }[match[2]];
const { creationPolicy = 'Owner', deletionPolicy = 'Retain' } = target;

let secret = null;   // the Kubernetes Secret the operator writes
let envCopy = null;  // what a container read into an env var when it started
const show = (v) =&gt; (v === null ? '(không có Secret)' : v);

function reconcile(t) {
  const { secretKey, remoteRef } = data[0];
  let status = 'Ready=True  (SecretSynced)';
  if (remote.has(remoteRef.key)) secret = { [secretKey]: remote.get(remoteRef.key) };
  else if (deletionPolicy === 'Retain') status = 'Ready=False (SecretSyncedError)';
  else if (deletionPolicy === 'Delete') secret = null;
  else secret = {}; // Merge: drop the keys, keep the Secret
  const value = secret === null ? null : secret[secretKey] ?? '(Secret rỗng)';
  console.log(&#96;t=&#36;{String(t).padStart(3)}s  đồng bộ    &#36;{status.padEnd(32)} Secret: &#36;{show(value)}&#96;);
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo external-secrets.io/latest/api/externalsecret/');
console.log('Bỏ qua: mạng tới kho, xác thực, thử lại khi lỗi, một ExternalSecret nhiều khoá.');
console.log(&#96;refreshInterval=&#36;{refreshInterval} creationPolicy=&#36;{creationPolicy} deletionPolicy=&#36;{deletionPolicy}&#92;n&#96;);

const key = data[0].remoteRef.key;
const events = { 90: 'đổi', 200: 'xoá' };
for (let t = 0; t &lt;= 5 * every; t += 10) {
  if (events[t] === 'đổi') { remote.set(key, 'FAKE-from-store-2'); console.log(&#96;t=&#36;{String(t).padStart(3)}s  trong kho: ĐỔI mật khẩu&#96;); }
  if (events[t] === 'xoá') { remote.delete(key); console.log(&#96;t=&#36;{String(t).padStart(3)}s  trong kho: XOÁ khoá&#96;); }
  if (t % every === 0) reconcile(t);
  if (t === 0) envCopy = secret[data[0].secretKey];
  if (t === 150) console.log(&#96;t=&#36;{t}s  biến môi trường của container chạy từ t=0 vẫn là: &#36;{envCopy}&#96;);
}

console.log(&#96;&#92;nxoá ExternalSecret (creationPolicy=&#36;{creationPolicy}):&#96;);
console.log(creationPolicy === 'Owner' ? '  Secret bị dọn theo (có ownerReference)' : '  Secret ở lại (không có ownerReference)');</code></pre>
<p><strong>05-cong-git.mjs</strong></p>
<pre><code class="language-javascript">// 05 — a REAL gate you can run before committing: refuse plain Secret manifests that carry values.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? path.dirname(new URL(import.meta.url).pathname);
let bad = 0;
for (const file of fs.readdirSync(dir).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).sort()) {
  for (const doc of yaml.loadAll(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    if (!doc?.kind) continue;
    const keys = Object.keys({ ...doc.data, ...doc.stringData });
    const leaked = doc.kind === 'Secret' &amp;&amp; keys.length &gt; 0;
    const fakeStore = doc.spec?.provider?.fake !== undefined;
    if (leaked) bad += 1;
    const verdict = leaked ? &#96;CHẶN — Secret mang giá trị (&#36;{keys.join(', ')})&#96;
      : fakeStore ? 'cho qua — CHÚ Ý: provider fake chứa giá trị trần, chỉ để học'
        : 'cho qua';
    console.log(&#96;&#36;{file.padEnd(24)} &#36;{doc.kind.padEnd(19)} &#36;{verdict}&#96;);
  }
}
console.log(bad ? &#96;&#92;n&#36;{bad} tệp không được commit&#96; : '&#92;nsạch');
process.exitCode = bad ? 1 : 0;</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Predict first, then run <code>02-niem-phong.mjs namespace-wide</code>.</li>
<li>In <code>external-secret.yaml</code>, set <code>deletionPolicy</code> to <code>Delete</code> and run <code>04-eso.mjs</code>. Put <code>Retain</code> back.</li>
<li>Set <code>refreshInterval</code> to <code>5m</code>, run <code>04-eso.mjs</code> again and explain why <code>FAKE-from-store-2</code> never shows up. Put <code>1m</code> back.</li>
<li>Copy the folder elsewhere inside your project (so Node still finds <code>js-yaml</code>), delete <code>labflow-db.secret.yaml</code> in the copy, and run <code>05-cong-git.mjs</code> with that folder path.</li>
<li>If you have a cluster: do steps 1 to 4 of section 12.</li>
</ol>
<p><strong>Done when:</strong> step 1, the first two lines say “MỞ ĐƯỢC” (opened) and <code>dev-of-mallory</code> does not; step 2, from <code>t=240s</code> the Secret column reads <code>(không có Secret)</code> (no Secret); step 3, you can say the store changed and then deleted the item between two syncs, so the cluster never read the new value; step 4 prints <code>sạch</code> (clean). The chapter project milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">lesson 4.5</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SealedSecret</span><span class="v">Committable ciphertext; the controller opens it into a Secret.</span></div>
<div class="kv"><span class="k">public / private key</span><span class="v">One seals, the other opens.</span></div>
<div class="kv"><span class="k">scope</span><span class="v">strict, namespace-wide, cluster-wide.</span></div>
<div class="kv"><span class="k">secret manager</span><span class="v">Outside service keeping values with access control.</span></div>
<div class="kv"><span class="k">operator / controller</span><span class="v">A loop making reality match the object you declared.</span></div>
<div class="kv"><span class="k">CRD</span><span class="v">Teaches the API server a new kind.</span></div>
<div class="kv"><span class="k">refreshInterval</span><span class="v">How often the store is re-read.</span></div>
<div class="kv"><span class="k">rotation</span><span class="v">Changing the value itself, not the sealing key.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Git holds ciphertext (Sealed Secrets) or a reference (External Secrets), never a plain Secret.</li>
<li>By default a sealed value is bound to its name and namespace.</li>
<li>Losing the controller’s private key means you cannot open; leaking it means changing every value.</li>
<li>A new value in the store does not mean the app already uses it.</li>
<li>The end of the road is still an ordinary Secret, so RBAC and encryption at rest still matter.</li>
<li>One VPS does not need this; several environments and GitOps make it worthwhile.</li>
</ul>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Sealed Secrets</span><span class="lc-sub">Install, kubeseal, scopes, key renewal and backup.</span></span>
</a>
<a class="link-card" href="https://external-secrets.io/latest/api/externalsecret/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">External Secrets — ExternalSecret</span><span class="lc-sub">refreshInterval, creationPolicy, deletionPolicy.</span></span>
</a>
<a class="link-card" href="https://external-secrets.io/latest/guides/security-best-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">External Secrets — security</span><span class="lc-sub">Narrowing ClusterSecretStore, RBAC, network.</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets/security/advisories/GHSA-465p-v42x-3fmj" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2026-22728</span><span class="lc-sub">Official advisory: scope widening through rotate.</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets/security/advisories/GHSA-qj4p-m373-p2wg" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2026-59341</span><span class="lc-sub">Official advisory: plaintext recovery through verify.</span></span>
</a>
<a class="link-card" href="https://secrets-store-csi-driver.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Secrets Store CSI Driver</span><span class="lc-sub">Mounting outside secrets as a volume.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Sealed Secrets và External Secrets</span>
<h2>Git chỉ nên giữ bản đã niêm phong hoặc tờ phiếu lấy hàng, không giữ mật khẩu</h2>
<p class="lead">Mọi manifest nên nằm trong Git, nhưng Secret thì không đưa lên được. Vậy cụm lấy mật khẩu từ đâu? Học xong, bạn niêm phong được một Secret để commit an toàn, cho cụm tự kéo bí mật từ kho ngoài, biết hai cách này hỏng ở đâu và chọn được cách hợp với dự án của mình.</p>
<p>Phần chạy trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chưa có cụm vẫn học được: các chương trình chạy bằng Node 22 trở lên (cần <code>npm install js-yaml@4</code>; chương trình 01 cần thêm <code>kubectl</code>). <strong>Manifest</strong> là tệp YAML mô tả đối tượng bạn muốn cụm có. Mọi mật khẩu trong bài đều <strong>giả</strong>, có chữ <code>FAKE</code>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — Bí mật sống ở đâu, và không được ở đâu</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4 — Bí mật lỡ vào lịch sử git</a>: bí mật dạng đọc được không nằm trong Git, và đã lọt vào lịch sử thì coi như đã lộ. Bài này không giảng lại, mà trả lời: làm sao <strong>vẫn quản lý mọi thứ bằng Git</strong> khi chạy trên Kubernetes.</p></div>

<h3>1. Bài toán: cả thư mục k8s vào Git, trừ đúng một tệp</h3>
<p>Đồ án SWP391 của nhóm bạn có thư mục <code>k8s/</code>: Deployment, Service, ConfigMap. Cả nhóm xem được ai sửa gì. Nhưng tệp Secret thì không commit được, vì <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a> đã cho thấy base64 một lệnh là giải ra. Thế là tệp đó được gửi qua tin nhắn nhóm. Hai tuần sau không ai biết bản nào mới nhất. Dựng lại cụm thì thiếu mật khẩu.</p>
<p>Có hai lối thoát, và chúng khác nhau ở chỗ <em>giá trị thật nằm ở đâu</em>:</p>
<ul>
<li><strong>Sealed Secrets</strong> (bí mật niêm phong): giá trị nằm <em>trong Git</em>, nhưng đã mã hoá; chỉ cụm đích mở được. <strong>Liên tưởng:</strong> hộp thư có khe. Ai cũng nhét thư vào được, chỉ trụ sở có chìa mở hộp.</li>
<li><strong>External Secrets</strong> (bí mật để ở ngoài): giá trị nằm trong một <strong>secret manager</strong> (kho bí mật: dịch vụ chuyên giữ mật khẩu, có phân quyền và nhật ký). Git chỉ ghi <em>tên món cần lấy</em>. <strong>Liên tưởng:</strong> phiếu lĩnh đồ. Phiếu dán ở đâu cũng được, muốn nhận đồ phải đúng người tới đúng kho.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Git giữ Secret thường</div><div class="lz-nsub">Ai đọc được repo là có mật khẩu.</div></div></div>
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Git giữ SealedSecret</div><div class="lz-nsub">Bản mã. Khoá mở nằm trong cụm.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Git giữ ExternalSecret</div><div class="lz-nsub">Chỉ có đường dẫn tới món trong kho. Giá trị nằm ở kho.</div></div></div>
</div>
<p>Cả A lẫn B đều cần cài thêm một <strong>controller</strong> (bộ điều khiển: chương trình chạy vòng lặp “thấy đối tượng, làm cho thực tế khớp”). Mỗi cái mang theo <strong>CRD</strong> (Custom Resource Definition, định nghĩa loại đối tượng mới), nhờ đó API server hiểu <code>kind: SealedSecret</code> hay <code>kind: ExternalSecret</code>. Controller kiểu này thường được gọi là <strong>operator</strong>. Và cả hai đều kết thúc bằng một <strong>Secret bình thường</strong> trong cụm, nên Pod không phải sửa gì.</p>

<h3>2. Sealed Secrets: đóng phong bì ở máy bạn, mở trong cụm</h3>
<p>Dự án <code>sealed-secrets</code> (Bitnami) gồm hai phần: <strong>controller</strong> chạy trong cụm và lệnh <code>kubeseal</code> chạy trên máy bạn. Controller sinh một cặp khoá. <strong>Khoá công khai</strong> (public key) chỉ dùng để đóng, phát cho ai cũng được. <strong>Khoá riêng</strong> (private key) để mở, nằm trong cụm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · máy bạn</span><span class="lz-t">viết Secret</span><span class="lz-d">Bản tạm, không commit.</span></div>
<div class="lz-step"><span class="lz-k">2 · kubeseal</span><span class="lz-t">niêm phong</span><span class="lz-d">Dùng khoá công khai của cụm, ra tệp SealedSecret.</span></div>
<div class="lz-step"><span class="lz-k">3 · Git</span><span class="lz-t">commit, review</span><span class="lz-d">Người xem thấy tên khoá, không thấy giá trị.</span></div>
<div class="lz-step"><span class="lz-k">4 · API server</span><span class="lz-t">nhận SealedSecret</span><span class="lz-d">Lưu như mọi đối tượng.</span></div>
<div class="lz-step"><span class="lz-k">5 · controller</span><span class="lz-t">mở, tạo Secret</span><span class="lz-d">Secret cùng tên xuất hiện cho Pod dùng.</span></div>
</div>
<p>Đầu vào là một Secret thường, tệp <code>labflow-db.secret.yaml</code> (tệp này <strong>không</strong> commit):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-3
type: Opaque
stringData:
  DB_PASSWORD: "FAKE-pass-4-3"</code></pre>
<p>Đầu ra là tệp <code>labflow-db.sealed.yaml</code>. Hãy tạo đúng tên này trong <code>chay/k8s-4-3-sealed/</code>, cạnh tệp đầu vào, vì chương trình 01 và 05 đọc và liệt kê nó. Nội dung có hình dạng như sau. Dòng mã hoá ở đây là <strong>chỗ giữ</strong>: tệp thật do <code>kubeseal</code> viết, dài và khó đọc, bạn không gõ tay.</p>
<pre><code class="language-yaml">apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: bai-4-3
spec:
  encryptedData:
    DB_PASSWORD: AgFAKE-placeholder-kubeseal-writes-this-line
  template:
    type: Opaque
    metadata:
      labels:
        app: labflow-api</code></pre>
<ul>
<li><code>encryptedData</code>: từng khoá được mã hoá <em>riêng</em>. Tên khoá <code>DB_PASSWORD</code> vẫn đọc được.</li>
<li><code>template</code>: khuôn của Secret sẽ sinh ra: <code>type</code>, nhãn, annotation (ghi chú đi kèm đối tượng).</li>
<li>Secret sinh ra thuộc về SealedSecret (<code>ownerReference</code>, “ghi tên chủ”): xoá SealedSecret thì Secret bị dọn theo.</li>
</ul>
<p>Chương trình 01 đọc lại mọi YAML của bài và cho <code>kubectl</code> sinh Secret đầu vào, để bạn khỏi viết tay (<code>--dry-run=client</code>: chỉ in, không gửi đi đâu).</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/01-sinh.mjs</code></pre>
<div class="out">aws-store.yaml: ServiceAccount/eso-labflow, SecretStore/aws-store
cluster-store.yaml: ClusterSecretStore/shared-dev-store
external-secret.yaml: ExternalSecret/labflow-db
fake-store.yaml: SecretStore/lab-store
labflow-api.yaml: Deployment/labflow-api
labflow-db.sealed.yaml: SealedSecret/labflow-db
labflow-db.secret.yaml: Secret/labflow-db

$ kubectl create secret generic labflow-db --namespace=bai-4-3 --from-literal=DB_PASSWORD=FAKE-pass-4-3 --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: RkFLRS1wYXNzLTQtMw==
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-3</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chuyển dự án đang chạy sang SealedSecret khi Secret cùng tên đã được tạo tay.</strong> Bạn <code>apply</code> SealedSecret, nhưng controller mặc định <em>không ghi đè</em> một Secret mà nó không quản lý. App vẫn chạy với giá trị cũ, nên dễ tưởng việc chuyển đã xong. Muốn controller tiếp quản, gắn annotation <code>sealedsecrets.bitnami.com/managed: "true"</code> lên Secret <em>cũ</em>, tốt nhất trước khi áp SealedSecret:</p>
<pre><code class="language-bash">kubectl -n bai-4-3 annotate secret labflow-db sealedsecrets.bitnami.com/managed="true"</code></pre>
<p>Cẩn thận: nội dung cũ <strong>sẽ bị ghi đè</strong>, và SealedSecret trở thành chủ của Secret (xoá SealedSecret là Secret mất theo). Trước đó hãy kiểm rằng SealedSecret có đủ mọi khoá app đang cần. Lệnh trên chưa chạy trong bài.</p></div>

<h3>3. Nhìn thấy việc niêm phong bằng mã hoá thật</h3>
<p>Sealed Secrets dùng <strong>mã hoá lai</strong> (hybrid): giá trị được mã bằng AES-256-GCM (một loại mã hoá dùng chung một khoá, nhanh) với một khoá dùng đúng một lần; rồi khoá một lần đó được mã bằng RSA-OAEP (mã hoá bằng cặp khoá công khai – riêng). Controller mặc định dùng khoá RSA 4096 bit. Điểm hay nhất: <strong>namespace (không gian tên, như một phòng riêng trong cụm) và tên</strong> của Secret được trộn vào lúc mã hoá (gọi là <em>label</em> của OAEP). Mở ở chỗ khác tên là thất bại.</p>
<p>Chương trình 02 làm đúng ý đó bằng thư viện <code>crypto</code> của Node (module <code>crypto-lab.mjs</code>, mã ở cuối bài). Nó <em>không</em> tạo ra tệp mà <code>kubeseal</code> đọc được.</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/02-niem-phong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets
Bỏ qua: định dạng byte của kubeseal, chứng chỉ X.509, controller thật.

scope = strict
niêm phong lần 1: AgBwzAH4Onw4VvS7Ux145nhXXHLUcPTj…  (724 ký tự)
niêm phong lần 2: AgAAgW8L0960j2y/Q+u+Ybpmd4vySnT1…  (724 ký tự)
cùng một mật khẩu, hai bản niêm phong giống nhau? không

controller (có khoá riêng) mở bản niêm phong đặt ở:
  bai-4-3/labflow-db           MỞ ĐƯỢC → FAKE-pass-4-3
  bai-4-3/other-name           KHÔNG mở được
  dev-of-mallory/labflow-db    KHÔNG mở được

người chỉ có khoá công khai (ai đọc được Git):
  KHÔNG mở được: khoá công khai chỉ để niêm phong</div>
<p>Ba điều cần mang về. Một: cùng mật khẩu mà mỗi lần ra một bản khác, vì khoá một lần được sinh ngẫu nhiên. Vậy đừng niêm phong lại mọi tệp mỗi lần chạy CI, <code>git diff</code> sẽ đổi liên tục dù mật khẩu không đổi. Hai: đổi tên hoặc đổi namespace là không mở được. Ba: có khoá công khai chỉ đóng được, không mở được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa <code>name</code> hoặc <code>namespace</code> trong tệp SealedSecret.</strong> Bạn chép tệp của <code>dev</code> sang <code>staging</code> rồi sửa dòng namespace: controller không giải mã được, Secret không xuất hiện, Pod đứng chờ. Cách đúng là niêm phong lại từ giá trị gốc cho namespace mới. Chuyện này cũng dễ vấp khi dùng công cụ tự thêm tiền tố tên hay đổi namespace, như Kustomize ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>.</p></div>

<h3>4. Phạm vi niêm phong: chặt hay lỏng</h3>
<p><strong>Scope</strong> (phạm vi) quyết định bản niêm phong được “dùng lại” tới đâu:</p>
<table>
<thead><tr><th>Scope</th><th>Mở được khi</th><th>Annotation trên Secret đầu vào</th></tr></thead>
<tbody>
<tr><td><code>strict</code> (mặc định)</td><td>Đúng tên <em>và</em> đúng namespace</td><td>Không cần</td></tr>
<tr><td><code>namespace-wide</code></td><td>Đúng namespace, tên nào cũng được</td><td><code>sealedsecrets.bitnami.com/namespace-wide: "true"</code></td></tr>
<tr><td><code>cluster-wide</code></td><td>Namespace và tên bất kỳ</td><td><code>sealedsecrets.bitnami.com/cluster-wide: "true"</code></td></tr>
</tbody>
</table>
<p>Cũng chọn được bằng cờ <code>kubeseal --scope</code>. Chạy lại chương trình 02 với phạm vi rộng nhất:</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/02-niem-phong.mjs cluster-wide</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets
Bỏ qua: định dạng byte của kubeseal, chứng chỉ X.509, controller thật.

scope = cluster-wide
niêm phong lần 1: AgCT8wi/QSjuzl2kpUnVAxwCygR3gNh+…  (724 ký tự)
niêm phong lần 2: AgABCZiz2sRBDcHH8E+ecufZUU4hQtr3…  (724 ký tự)
cùng một mật khẩu, hai bản niêm phong giống nhau? không

controller (có khoá riêng) mở bản niêm phong đặt ở:
  bai-4-3/labflow-db           MỞ ĐƯỢC → FAKE-pass-4-3
  bai-4-3/other-name           MỞ ĐƯỢC → FAKE-pass-4-3
  dev-of-mallory/labflow-db    MỞ ĐƯỢC → FAKE-pass-4-3

người chỉ có khoá công khai (ai đọc được Git):
  KHÔNG mở được: khoá công khai chỉ để niêm phong</div>
<p><strong>Nếu repo bị người ngoài đọc thì sao?</strong> Với <code>strict</code>, họ chỉ thấy bản mã. Với <code>cluster-wide</code>, họ vẫn không giải mã được, nhưng một người <em>có quyền tạo SealedSecret ở namespace riêng của họ</em> trong cùng cụm có thể chép bản mã vào đó, để controller mở hộ, rồi đọc Secret. Giữ mặc định <code>strict</code> trừ khi có lý do rõ ràng.</p>

<h3>5. Khoá niêm phong: thứ bạn phải sao lưu</h3>
<p>Theo tài liệu, mặc định controller <strong>sinh thêm khoá mới mỗi 30 ngày</strong> (cờ <code>--key-renew-period</code>, đặt <code>0</code> là tắt). Khoá cũ <strong>không bị xoá</strong>, nên tệp niêm phong từ tháng trước vẫn mở được. Mỗi khoá là một Secret trong cụm, mang nhãn <code>sealedsecrets.bitnami.com/sealed-secrets-key</code>.</p>
<p>Câu hỏi đáng sợ: <em>mất cụm thì sao?</em> Chương trình 03 diễn lại bốn tình huống.</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/03-khoa-niem-phong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets
Bỏ qua: lịch gia hạn 30 ngày chạy thật, Secret chứa khoá, controller khởi động lại.

== A. sau một lần gia hạn khoá, trên cụm đang chạy
  tệp 1: mở được bằng key1 → FAKE-march
  tệp 2: mở được bằng key2 → FAKE-april

== B. mất cụm, dựng cụm mới, controller tự sinh khoá mới
  tệp 1: KHÔNG mở được
  tệp 2: KHÔNG mở được

== C. khôi phục bản sao lưu cũ (chỉ có key1)
  tệp 1: mở được bằng key1 → FAKE-march
  tệp 2: KHÔNG mở được

== D. key1 bị lộ; bạn đã niêm phong lại tệp 1 bằng key2
  kẻ có key1 mở bản MỚI trong Git     : KHÔNG mở được
  kẻ có key1 mở bản CŨ trong lịch sử : mở được bằng key1 → FAKE-march</div>
<ul>
<li><strong>B:</strong> không có khoá cũ thì mọi tệp trong Git thành giấy lộn. Bạn phải lấy lại giá trị gốc ở nơi khác và niêm phong lại.</li>
<li><strong>C:</strong> sao lưu một lần lúc cài là chưa đủ. Phải sao lưu lại sau mỗi lần có khoá mới.</li>
<li><strong>D:</strong> niêm phong lại (<code>kubeseal --re-encrypt</code>) không cứu được gì đã nằm trong lịch sử Git. Khoá riêng lộ thì mọi giá trị từng niêm phong bằng nó phải coi là lộ.</li>
</ul>
<h4>Khôi phục khoá lên cụm mới</h4>
<p>Với bản cài bằng <code>controller.yaml</code>, sau khi đã cài controller trên cụm mới và đang trỏ đúng context, nạp lại tệp sao lưu rồi xoá Pod controller. Deployment sẽ tạo Pod mới, và Pod này đọc các khoá vừa nạp:</p>
<pre><code class="language-bash">kubectl apply -f ~/sealed-keys-kind.yaml
kubectl delete pod -n kube-system -l name=sealed-secrets-controller</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">cài controller</span><span class="lz-d">Cụm mới tự sinh một khoá mới, chưa mở được tệp cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">apply bản sao lưu</span><span class="lz-d">Các Secret chứa khoá cũ trở lại kube-system.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">xoá Pod controller</span><span class="lz-d">Pod mới nạp cả khoá cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">kiểm</span><span class="lz-d">SealedSecret từ Git sinh lại được Secret.</span></div>
</div>
<p>Hai lệnh này lấy theo README của dự án và <strong>chưa chạy trong bài</strong>. Cài bằng Helm thì nhãn của Pod khác (README ghi <code>app.kubernetes.io/name=sealed-secrets</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “controller tự xoay khoá rồi nên khỏi đổi mật khẩu”.</strong> <em>Gia hạn khoá niêm phong</em> chỉ đổi cái khoá dùng cho lần đóng sau. Mật khẩu PostgreSQL bên trong vẫn y nguyên. <em>Xoay bí mật</em> (đổi chính giá trị) vẫn là việc của bạn.</p></div>
<p>Khi khoá riêng bị lộ, tài liệu hướng dẫn theo thứ tự: ép controller sinh khoá mới ngay (<code>--key-cutoff-time</code>), <em>rồi</em> lấy lại chứng chỉ mới, <em>rồi</em> đổi mọi giá trị thật, <em>rồi</em> niêm phong lại. Làm ngược thì giá trị mới lại được đóng bằng khoá đã lộ. Bản sao lưu khoá là thứ nhạy cảm nhất của cả hệ: cất ngoài repo, nơi ít người tới được.</p>

<div class="callout danger"><p><strong>Tệp chứng chỉ đã lưu không tự đổi.</strong> <code>pub-cert.pem</code> là bản chụp khoá công khai tại lúc bạn tải. Controller sinh khoá mới thì tệp trên máy bạn <em>vẫn là khoá cũ</em>; niêm phong giá trị mới bằng nó là đóng bằng khoá đã lộ. Sau mỗi lần gia hạn hoặc ép sinh khoá, tải lại rồi mới niêm phong:</p>
<pre><code class="language-bash">kubeseal --fetch-cert &gt; pub-cert.pem</code></pre></div>

<h3>6. External Secrets: Git chỉ giữ phiếu lĩnh</h3>
<p><strong>External Secrets Operator</strong> (viết tắt ESO) đọc kho bí mật bên ngoài (AWS Secrets Manager, Google Secret Manager, Azure Key Vault, HashiCorp Vault…) và ghi ra Secret trong cụm. Bạn viết hai đối tượng:</p>
<ul>
<li><code>SecretStore</code> (kho ở đâu, đăng nhập thế nào), dùng trong <em>một</em> namespace. Bản dùng chung cả cụm là <code>ClusterSecretStore</code>.</li>
<li><code>ExternalSecret</code> (lấy món nào, đổ vào Secret tên gì, bao lâu xem lại một lần).</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Git</span><span class="lz-t">ExternalSecret</span><span class="lz-d">Tên khoá trong kho, không có giá trị.</span></div>
<div class="lz-step"><span class="lz-k">operator</span><span class="lz-t">đọc SecretStore</span><span class="lz-d">Biết kho nào và dùng danh tính nào.</span></div>
<div class="lz-step"><span class="lz-k">kho bí mật</span><span class="lz-t">kiểm quyền, trả giá trị</span><span class="lz-d">Kho ghi lại ai đã hỏi (nếu bật nhật ký).</span></div>
<div class="lz-step"><span class="lz-k">operator</span><span class="lz-t">ghi Secret</span><span class="lz-d">Rồi lặp lại theo chu kỳ.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">đưa vào Pod</span><span class="lz-d">Như mọi Secret khác.</span></div>
</div>
<p>Chưa có tài khoản cloud vẫn học được: ESO có sẵn <strong>provider</strong> (phần nối với một loại kho) tên <code>fake</code> (kho giả, giá trị viết thẳng trong YAML). Chính vì viết thẳng nên nó <strong>chỉ để học</strong>. Tệp <code>fake-store.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: lab-store
  namespace: bai-4-3
spec:
  provider:
    fake:
      data:
        - key: /labflow/dev/db-password
          value: FAKE-from-store-1</code></pre>
<p>Tệp <code>external-secret.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: labflow-db
  namespace: bai-4-3
spec:
  refreshInterval: 1m
  secretStoreRef:
    name: lab-store
    kind: SecretStore
  target:
    name: labflow-db-eso
    creationPolicy: Owner
    deletionPolicy: Retain
  data:
    - secretKey: DB_PASSWORD
      remoteRef:
        key: /labflow/dev/db-password</code></pre>
<table>
<thead><tr><th>Trường</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>refreshInterval</code></td><td>Bao lâu đọc lại kho. Đặt <code>0</code>: tạo một lần rồi thôi.</td></tr>
<tr><td><code>secretStoreRef</code></td><td>Dùng kho nào; <code>kind</code> là <code>SecretStore</code> hoặc <code>ClusterSecretStore</code>.</td></tr>
<tr><td><code>target.name</code></td><td>Tên Secret sẽ ghi ra.</td></tr>
<tr><td><code>target.creationPolicy</code></td><td><code>Owner</code> (mặc định): ESO tạo và làm chủ. <code>Orphan</code>: tạo nhưng không làm chủ. <code>Merge</code>: chỉ trộn vào Secret đã có. <code>None</code>: không ghi.</td></tr>
<tr><td><code>target.deletionPolicy</code></td><td>Khi món trong kho bị xoá: <code>Retain</code> (mặc định) giữ Secret và báo lỗi; <code>Delete</code> xoá Secret; <code>Merge</code> bỏ khoá, giữ Secret.</td></tr>
<tr><td><code>data[].remoteRef.key</code></td><td>Tên món trong kho. <code>secretKey</code> là tên khoá trong Secret.</td></tr>
</tbody>
</table>
<p>Một ExternalSecret cũng lấy được cả cụm khoá một lúc bằng <code>dataFrom.extract</code> (tách một món dạng JSON thành nhiều khoá).</p>

<h3>7. Đổi mật khẩu trong kho: bao giờ app mới biết?</h3>
<p>Chương trình 04 đọc đúng hai tệp trên rồi tua thời gian: giây 90 đổi mật khẩu trong kho, giây 200 xoá món đó.</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/04-eso.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo external-secrets.io/latest/api/externalsecret/
Bỏ qua: mạng tới kho, xác thực, thử lại khi lỗi, một ExternalSecret nhiều khoá.
refreshInterval=1m creationPolicy=Owner deletionPolicy=Retain

t=  0s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-1
t= 60s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-1
t= 90s  trong kho: ĐỔI mật khẩu
t=120s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-2
t=150s  biến môi trường của container chạy từ t=0 vẫn là: FAKE-from-store-1
t=180s  đồng bộ    Ready=True  (SecretSynced)       Secret: FAKE-from-store-2
t=200s  trong kho: XOÁ khoá
t=240s  đồng bộ    Ready=False (SecretSyncedError)  Secret: FAKE-from-store-2
t=300s  đồng bộ    Ready=False (SecretSyncedError)  Secret: FAKE-from-store-2

xoá ExternalSecret (creationPolicy=Owner):
  Secret bị dọn theo (có ownerReference)</div>
<p>Đọc theo thời gian. Đổi ở giây 90, Secret chỉ đổi ở giây 120, tức lần đồng bộ kế tiếp. Sang giây 150, biến môi trường của container cũ <strong>vẫn là mật khẩu cũ</strong>. Tệp trong volume (ổ gắn vào Pod) thì được kubelet cập nhật sau một độ trễ (luật ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>), và app phải tự đọc lại.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chặng 1</span><span class="lz-v">kho đổi → Secret đổi: chờ tới <code>refreshInterval</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 2</span><span class="lz-v">Secret đổi → tệp trong Pod đổi: chờ kubelet. Biến môi trường: không bao giờ tự đổi.</span></div>
<div class="lz-layer"><span class="lz-k">Chặng 3</span><span class="lz-v">tệp đổi → app dùng giá trị mới: app đọc lại, hoặc bạn cho rollout (thay Pod dần).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi mật khẩu trong kho rồi thu hồi bản cũ ngay.</strong> Ba chặng trên chưa xong thì Pod còn đang cầm mật khẩu cũ và sẽ bị CSDL từ chối. Giữ cả hai cùng dùng được cho tới khi mọi Pod đã chuyển, như quy trình ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — Xoay một bí mật</a>.</p></div>
<p><strong>Nếu kho không liên lạc được thì sao?</strong> Điều kiện <code>Ready</code> của ExternalSecret thành <code>False</code> khi lần làm mới gần nhất thất bại. Hãy đặt cảnh báo theo điều kiện này, vì app có thể vẫn chạy ngon trong khi việc đồng bộ đã hỏng từ lâu.</p>

<h3>8. Nối kho thật: đừng cất chìa khoá của kho trong cụm</h3>
<p>Để đọc kho, operator cần chứng minh mình là ai. Cách dở là bỏ một khoá truy cập sống lâu vào một Secret: bạn lại có một bí mật nữa phải giữ. Trên AWS EKS (dịch vụ Kubernetes của Amazon) có cách gắn <strong>vai IAM</strong> (bộ quyền của AWS) vào ServiceAccount (tài khoản cho chương trình), gọi là IRSA. Cùng tinh thần với <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">OIDC trong GitHub Actions</a>: dùng danh tính ngắn hạn thay cho mật khẩu cất sẵn.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: eso-labflow
  namespace: bai-4-3
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/labflow-dev-read-secrets
---
apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: aws-store
  namespace: bai-4-3
spec:
  provider:
    aws:
      service: SecretsManager
      region: ap-southeast-1
      auth:
        jwt:
          serviceAccountRef:
            name: eso-labflow</code></pre>
<p>Số tài khoản và tên vai ở trên là <strong>giả</strong>; đoạn này không chạy trong bài (cần cụm EKS và tài khoản AWS). Vai chỉ nên có quyền đọc đúng những món của nó. Tài liệu ESO liệt kê bốn quyền đọc: <code>secretsmanager:GetSecretValue</code>, <code>DescribeSecret</code>, <code>GetResourcePolicy</code>, <code>ListSecretVersionIds</code>, và giới hạn được theo đường dẫn món. Bản thân kho của AWS xem ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">AWS 6.3 — Secrets Manager và Parameter Store</a>.</p>
<p><code>ClusterSecretStore</code> tiện nhưng rộng: mọi namespace đều có thể trỏ vào. Thu hẹp bằng <code>conditions</code>. Tệp <code>cluster-store.yaml</code> chỉ cho namespace mang nhãn <code>env: dev</code>:</p>
<pre><code class="language-yaml">apiVersion: external-secrets.io/v1
kind: ClusterSecretStore
metadata:
  name: shared-dev-store
spec:
  conditions:
    - namespaceSelector:
        matchLabels:
          env: dev
  provider:
    fake:
      data:
        - key: /shared/dev/smtp-password
          value: FAKE-smtp-dev</code></pre>

<h3>9. Góc kẻ xấu: hai lỗ hổng thật và một đường vòng</h3>
<p>Công cụ giữ bí mật cũng là phần mềm, cũng có lỗi. Hai thông báo bảo mật chính thức của Sealed Secrets trong năm 2026, cả hai xếp mức trung bình (Moderate):</p>
<table>
<thead><tr><th>Mã</th><th>Chuyện gì</th><th>Bản vá</th></tr></thead>
<tbody>
<tr><td>CVE-2026-22728 (công bố 25/02/2026)</td><td>Chức năng niêm phong lại (<code>/v1/rotate</code>) tin annotation do người gửi đặt trong <code>template</code>. Kẻ gửi được SealedSecret của người khác có thể xin bản <code>cluster-wide</code> rồi mở ở namespace của mình.</td><td>0.36.0</td></tr>
<tr><td>CVE-2026-59341 (công bố 11/09/2026)</td><td>Cổng kiểm tra <code>/v1/verify</code> trong cụm có thể bị lợi dụng để dò dần ra nội dung, bằng cách sửa <code>template</code> và quan sát phản hồi. Ảnh hưởng tới 0.38.4.</td><td>0.40.0</td></tr>
</tbody>
</table>
<p><strong>Bài học:</strong> theo dõi và nâng cấp controller như mọi phần mềm; hạn chế ai gọi tới được nó trong cụm (NetworkPolicy, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>); và đừng nghĩ bản mã thì đưa lên repo công khai cũng được. Lúc soạn (08/12/2026) bản mới nhất là v0.41.2.</p>
<p><strong>Đường vòng với ESO</strong> không cần lỗi nào cả: ai tạo được <code>ExternalSecret</code> trong namespace có một <code>SecretStore</code> thì xin được <em>mọi món mà danh tính của kho đó đọc được</em>. Nếu một vai IAM đọc cả <code>dev</code> lẫn <code>prod</code>, lập trình viên ở namespace dev chỉ cần đổi <code>remoteRef.key</code>. Vì vậy:</p>
<ul>
<li>Mỗi môi trường một danh tính, quyền gói trong đường dẫn của môi trường đó.</li>
<li>Hạn chế ai được tạo, sửa <code>ExternalSecret</code> và <code>SecretStore</code> bằng RBAC (phân quyền theo vai, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</li>
<li>ESO đọc ghi được Secret rất rộng; coi namespace của nó là vùng nhạy cảm, hạn chế <code>exec</code> vào Pod của nó.</li>
</ul>
<div class="callout danger"><p><strong>Cả hai công cụ đều không giấu bí mật khỏi người trong cụm.</strong> Sau khi chúng làm xong, bạn có một Secret bình thường: vẫn là base64, vẫn nằm trong etcd (kho trạng thái của cụm) không mã hoá nếu chưa bật, và mọi đường đọc ở bài 4.2 vẫn mở.</p></div>

<h3>10. Chọn cách nào</h3>
<table>
<thead><tr><th>Câu hỏi</th><th>Sealed Secrets</th><th>External Secrets</th></tr></thead>
<tbody>
<tr><td>Cần thêm dịch vụ ngoài?</td><td>Không</td><td>Có: một kho bí mật</td></tr>
<tr><td>Giá trị gốc nằm đâu?</td><td>Git (đã mã hoá) và cụm</td><td>Kho; cụm giữ bản chép</td></tr>
<tr><td>Đổi giá trị</td><td>Niêm phong lại, commit</td><td>Đổi trong kho, không cần commit</td></tr>
<tr><td>Dùng chung nhiều cụm</td><td>Mỗi cụm một khoá, thường đóng riêng từng cụm</td><td>Nhiều cụm cùng đọc một kho</td></tr>
<tr><td>Thứ phải giữ sống</td><td>Bản sao lưu khoá riêng</td><td>Kho, và đường mạng + quyền tới kho</td></tr>
<tr><td>Hợp với</td><td>Nhóm nhỏ, một vài cụm, chưa có kho</td><td>Công ty đã có kho, cần nhật ký và xoay tập trung</td></tr>
</tbody>
</table>
<p>Hai lựa chọn khác bạn sẽ nghe tên. <strong>Secrets Store CSI Driver</strong> gắn bí mật từ kho ngoài thẳng vào Pod dưới dạng volume; việc chép thành Secret của Kubernetes là tính năng tuỳ chọn, tài liệu xếp ở mức alpha (thử nghiệm sớm). <strong>SOPS</strong> là công cụ mã hoá giá trị ngay trong tệp YAML trước khi commit; công cụ triển khai phải biết giải mã.</p>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Nhận và lưu SealedSecret hoặc ExternalSecret (nhờ CRD), rồi lưu cả Secret sinh ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">controller của công cụ (một Pod bình thường)</div><div class="lz-nsub">Theo dõi đối tượng qua API server, tạo hoặc cập nhật Secret. Đây là phần bài này thêm vào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">scheduler</div><div class="lz-nsub">Chỉ chọn node cho các Pod, kể cả Pod controller. Không đụng tới nội dung bí mật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet</div><div class="lz-nsub">Gắn Secret vào Pod của app. Nó không biết Secret từ đâu ra.</div></div></div>
</div>

<h3>12. Chạy trên cụm kind của bạn</h3>
<p>Đứng ở thư mục <code>chay/k8s-4-3-sealed</code>, ngữ cảnh (context) đang là cụm <code>labflow</code> của bạn.</p>
<p><strong>Bước 1 — cài Sealed Secrets, niêm phong, áp.</strong> (<code>brew</code> dành cho macOS; hệ khác xem trang phát hành.)</p>
<pre><code class="language-bash">kubectl create namespace bai-4-3
kubectl apply -f https://github.com/bitnami/sealed-secrets/releases/download/v0.41.2/controller.yaml
kubectl -n kube-system rollout status deployment/sealed-secrets-controller
brew install kubeseal
kubeseal --fetch-cert &gt; pub-cert.pem
kubeseal --cert pub-cert.pem --format yaml &lt; labflow-db.secret.yaml &gt; real.sealed.yaml
kubectl apply -f real.sealed.yaml -f labflow-api.yaml
kubectl -n bai-4-3 get sealedsecret,secret
kubectl -n bai-4-3 rollout status deployment/labflow-api
kubectl -n bai-4-3 logs deployment/labflow-api --tail=2</code></pre>
<p>Ngay sau <code>apply</code>, Pod có thể còn ở <code>ContainerCreating</code> vì đang chờ Secret hoặc đang kéo ảnh. Đó chưa phải là hỏng: <code>rollout status</code> đứng chờ tới khi Pod sẵn sàng rồi mới tới lệnh xem log. Còn <code>pub-cert.pem</code> chỉ đúng cho tới khi controller đổi khoá: những lần niêm phong sau, chạy lại <code>kubeseal --fetch-cert &gt; pub-cert.pem</code> trước (xem mục 5).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>real.sealed.yaml</code> có <code>kind: SealedSecret</code> và dòng mã dài, không có chữ <code>FAKE-pass-4-3</code>; có cả SealedSecret lẫn Secret tên <code>labflow-db</code>; log in số byte 13. <strong>Đạt khi:</strong> bạn chưa hề <code>apply</code> tệp Secret thường mà Pod vẫn có mật khẩu.</p></div>
<p><strong>Bước 2 — phá thử, rồi sao lưu khoá.</strong></p>
<pre><code class="language-bash">sed 's/name: labflow-db/name: renamed-db/' real.sealed.yaml &gt; broken.sealed.yaml
kubectl apply -f broken.sealed.yaml
kubectl -n bai-4-3 get secret renamed-db
kubectl -n bai-4-3 describe sealedsecret renamed-db
kubectl -n kube-system logs deployment/sealed-secrets-controller --tail=20
kubectl -n kube-system get secret -l sealedsecrets.bitnami.com/sealed-secrets-key -o yaml &gt; ~/sealed-keys-kind.yaml
chmod 600 ~/sealed-keys-kind.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> không có Secret <code>renamed-db</code> (báo NotFound); phần mô tả hoặc log của controller cho biết không giải mã được; tệp sao lưu nằm <em>ngoài</em> repo và chứa khoá riêng. <strong>Đạt khi:</strong> bạn chỉ ra được dòng báo lỗi giải mã. Xong thì xoá <code>broken.sealed.yaml</code> và đối tượng <code>renamed-db</code>.</p></div>
<p><strong>Bước 3 — External Secrets với kho giả.</strong> Cần Helm (công cụ cài gói cho Kubernetes, học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a>; ở đây chỉ chép lệnh). Bảng hỗ trợ của dự án ghép mỗi bản ESO với một bản Kubernetes (lúc soạn: ESO 2.15 đi với 1.37), hãy xem bảng đó trước.</p>
<pre><code class="language-bash">helm repo add external-secrets https://charts.external-secrets.io
helm install external-secrets external-secrets/external-secrets -n external-secrets --create-namespace --wait
kubectl apply -f fake-store.yaml -f external-secret.yaml
kubectl -n bai-4-3 get secretstore,externalsecret
kubectl -n bai-4-3 get secret labflow-db-eso -o jsonpath='{.data.DB_PASSWORD}' | base64 -d</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> kho và ExternalSecret đều Ready; lệnh cuối in <code>FAKE-from-store-1</code>. <strong>Đạt khi:</strong> Secret <code>labflow-db-eso</code> tồn tại dù bạn chưa viết nó bao giờ.</p></div>
<p><strong>Bước 4 — đổi giá trị, rồi làm mất món.</strong> Sửa <code>value</code> trong <code>fake-store.yaml</code> thành <code>FAKE-from-store-2</code>:</p>
<pre><code class="language-bash">kubectl apply -f fake-store.yaml
kubectl -n bai-4-3 annotate externalsecret labflow-db force-sync=$(date +%s) --overwrite
kubectl -n bai-4-3 get secret labflow-db-eso -o jsonpath='{.data.DB_PASSWORD}' | base64 -d</code></pre>
<p>Sau đó sửa <code>key</code> trong <code>fake-store.yaml</code> thành tên khác, chạy lại hai lệnh đầu và xem <code>kubectl -n bai-4-3 describe externalsecret labflow-db</code>. Dọn dẹp: trả tệp về như cũ, rồi <code>kubectl delete namespace bai-4-3</code> và <code>helm uninstall external-secrets -n external-secrets</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau lần ép đồng bộ, giá trị thành <code>FAKE-from-store-2</code>; sau khi đổi <code>key</code>, ExternalSecret báo không đồng bộ được còn Secret vẫn giữ giá trị trước đó (vì <code>deletionPolicy: Retain</code>). <strong>Đạt khi:</strong> bạn thấy cả hai.</p></div>

<h3>13. cuongthai.com có cần không?</h3>
<p>cuongthai.com chạy Docker Compose trên <em>một</em> VPS. Một máy thì thêm một controller và một kho bí mật là thêm thứ phải vận hành, trong khi tệp môi trường đặt trên máy chủ, quyền đọc hẹp, nằm ngoài Git và có bản sao ở nơi an toàn thường đã đủ (đây là lời khuyên chung). Hai công cụ này bắt đầu đáng khi manifest được áp tự động từ Git (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps, bài 7.2</a>), có nhiều môi trường hay nhiều cụm, và nhiều người cần đổi cấu hình mà không nên thấy mật khẩu.</p>
<div class="note-ct"><p><strong>Sự cố thật ngày 10/10/2026:</strong> chạy test/dev ở máy cá nhân với khoá R2 thật, nên rác test nằm trên bucket (thùng chứa tệp) production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài. Cách sửa đã làm: “hộp cát” lưu trữ và email khi không phải production. <strong>Trên Kubernetes:</strong> mỗi môi trường một kho và một danh tính giúp cụm dev <em>không tự lấy được</em> khoá production. Nhưng nó <strong>không</strong> chặn được việc một người chép khoá thật vào máy mình. Chốt chặn trong mã vẫn cần.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Repo chỉ chứa <code>SealedSecret</code> hoặc <code>ExternalSecret</code>. Một cửa kiểm trước commit và trong CI chặn Secret thường.</li>
<li>Mỗi môi trường tách namespace hoặc tách cụm, kèm kho/danh tính riêng. Lập trình viên không có quyền đọc Secret ở production.</li>
<li>Có người chịu trách nhiệm nâng cấp controller theo thông báo bảo mật.</li>
<li>Runbook (sổ tay xử lý sự cố) cho hai việc: “bí mật không đồng bộ” và “lộ bí mật” (đổi giá trị trước).</li>
<li>Nếu dùng Sealed Secrets: diễn tập khôi phục khoá lên một cụm trống, đừng chỉ tin là đã sao lưu.</li>
</ul>
<p>Chương trình 05 là một cửa kiểm nhỏ, chạy thật. Nó đọc mọi YAML trong thư mục và trả mã lỗi nếu gặp Secret mang giá trị:</p>
<pre><code class="language-bash">node chay/k8s-4-3-sealed/05-cong-git.mjs</code></pre>
<div class="out">aws-store.yaml           ServiceAccount      cho qua
aws-store.yaml           SecretStore         cho qua
cluster-store.yaml       ClusterSecretStore  cho qua — CHÚ Ý: provider fake chứa giá trị trần, chỉ để học
external-secret.yaml     ExternalSecret      cho qua
fake-store.yaml          SecretStore         cho qua — CHÚ Ý: provider fake chứa giá trị trần, chỉ để học
labflow-api.yaml         Deployment          cho qua
labflow-db.sealed.yaml   SealedSecret        cho qua
labflow-db.secret.yaml   Secret              CHẶN — Secret mang giá trị (DB_PASSWORD)

1 tệp không được commit</div>
<p>Nó bắt đúng tệp đầu vào mà bạn không được commit. Giới hạn: chỉ đọc YAML thuần trong một thư mục, không hiểu khuôn Helm, đối tượng gói trong <code>kind: List</code>, tệp JSON hay mật khẩu viết trong ConfigMap. Nó nhắc về provider <code>fake</code> nhưng không chặn. Dùng nó cùng một công cụ quét bí mật thật.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: “Có commit được tệp Secret lên Git riêng tư không?”</strong><br>Mẫu: Không, base64 không phải mã hoá, ai có repo là có giá trị; dùng SealedSecret hoặc ExternalSecret. <em>Đào sâu:</em> “Repo riêng tư mà, vì sao vẫn không?” Vì nhiều người và máy CI đọc được, bản sao nằm khắp nơi, lịch sử giữ mãi. <em>Lỗi hay gặp:</em> “đã base64 nên an toàn”.</p>
<p><strong>1–2 năm: “Sealed Secrets khác External Secrets thế nào?”</strong><br>Mẫu: Sealed đưa bản mã vào Git, controller trong cụm giải mã. ESO để giá trị trong kho ngoài, Git chỉ có tham chiếu, operator đồng bộ thành Secret. <em>Đào sâu:</em> “Vì sao công ty lớn hay chọn kho ngoài?” Phân quyền, nhật ký và đổi giá trị tập trung cho nhiều hệ thống. <em>Lỗi hay gặp:</em> bảo một trong hai làm Pod không cần Secret nữa.</p>
<p><strong>1–2 năm: “Dựng lại cụm thì mọi SealedSecret không mở được. Vì sao?”</strong><br>Mẫu: Controller mới sinh khoá mới; bản mã đóng bằng khoá cũ. Khôi phục các Secret chứa khoá từ bản sao lưu rồi khởi động lại controller: với bản cài bằng <code>controller.yaml</code> là <code>kubectl apply -f ~/sealed-keys-kind.yaml</code>, rồi <code>kubectl delete pod -n kube-system -l name=sealed-secrets-controller</code> (mục 5; chưa chạy trong bài). <em>Đào sâu:</em> “Không có bản sao lưu?” Phải lấy giá trị gốc từ nguồn khác hoặc cấp mới, rồi niêm phong lại. <em>Lỗi hay gặp:</em> nghĩ rằng chép tệp từ Git là đủ khôi phục.</p>
<p><strong>3+ năm: “Thiết kế việc đổi mật khẩu CSDL khi dùng ESO, không gián đoạn.”</strong><br>Mẫu: Tạo thông tin đăng nhập thứ hai (user/mật khẩu CSDL thứ hai), ghi vào kho, chờ đồng bộ, cho app đọc lại hoặc rollout, kiểm mọi Pod, rồi thu hồi bản cũ; cảnh báo theo <code>Ready</code> của ExternalSecret. <em>Đào sâu:</em> “Vì sao không đặt <code>refreshInterval</code> thật ngắn cho xong?” Vì chỉ rút được chặng một, lại tăng số lần gọi kho; biến môi trường vẫn không đổi. <em>Lỗi hay gặp:</em> đổi tại chỗ một tài khoản rồi hy vọng mọi Pod cập nhật cùng lúc.</p>

<h3>Mã đầy đủ của các chương trình</h3>
<p>Chép vào <code>chay/k8s-4-3-sealed/</code> cạnh các tệp YAML ở trên.</p>
<p><strong>labflow-api.yaml</strong> (Pod đọc mật khẩu từ Secret <code>labflow-db</code>)</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-4-3
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 2
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c"]
          args:
            - 'while true; do echo "password_bytes=$(wc -c &lt; /run/secrets/labflow/DB_PASSWORD)"; sleep 10; done'
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/labflow
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: labflow-db</code></pre>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — js-yaml đọc lại mọi manifest của bài; kubectl thật (chỉ client) dựng Secret đầu vào.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = fileURLToPath(new URL('./', import.meta.url));
for (const f of fs.readdirSync(here).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(here + f, 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
}

const args = ['create', 'secret', 'generic', 'labflow-db', '--namespace=bai-4-3',
  '--from-literal=DB_PASSWORD=FAKE-pass-4-3', '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{args.join(' ')}&#96;);
process.stdout.write(execFileSync('kubectl', args,
  { env: { ...process.env, KUBECONFIG: here + 'no-such-kubeconfig' }, encoding: 'utf8' }));</code></pre>
<p><strong>crypto-lab.mjs</strong></p>
<pre><code class="language-javascript">// Mã hoá lai theo kiểu Sealed Secrets mô tả: AES-256-GCM cho giá trị,
// RSA-OAEP (SHA-256) cho khoá AES dùng một lần, phạm vi đi vào label của OAEP.
// Định dạng byte và chuỗi label ở đây là tự đặt: kubeseal không đọc được.
import { constants, createCipheriv, createDecipheriv, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes } from 'node:crypto';

export const newKeyPair = () =&gt; generateKeyPairSync('rsa', {
  modulusLength: 4096,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

export function labelFor(scope, namespace, name) {
  if (scope === 'cluster-wide') return '';
  if (scope === 'namespace-wide') return namespace;
  return &#96;&#36;{namespace}/&#36;{name}&#96;; // strict: chặt nhất
}

const rsa = (key, label) =&gt; ({ key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256', oaepLabel: Buffer.from(label) });
const ZERO_IV = Buffer.alloc(12); // chấp nhận được chỉ vì mỗi khoá AES dùng đúng một lần

export function seal(publicKey, value, label) {
  const sessionKey = randomBytes(32);
  const wrapped = publicEncrypt(rsa(publicKey, label), sessionKey);
  const aes = createCipheriv('aes-256-gcm', sessionKey, ZERO_IV);
  const body = Buffer.concat([aes.update(value), aes.final(), aes.getAuthTag()]);
  const size = Buffer.alloc(2);
  size.writeUInt16BE(wrapped.length);
  return Buffer.concat([size, wrapped, body]).toString('base64');
}

export function unseal(privateKey, sealed, label) {
  const raw = Buffer.from(sealed, 'base64');
  const size = raw.readUInt16BE(0);
  const sessionKey = privateDecrypt(rsa(privateKey, label), raw.subarray(2, 2 + size));
  const body = raw.subarray(2 + size);
  const aes = createDecipheriv('aes-256-gcm', sessionKey, ZERO_IV);
  aes.setAuthTag(body.subarray(-16));
  return Buffer.concat([aes.update(body.subarray(0, -16)), aes.final()]).toString();
}</code></pre>
<p><strong>02-niem-phong.mjs</strong></p>
<pre><code class="language-javascript">// 02 — MÔ PHỎNG bằng mật mã THẬT: đóng bằng khoá công khai, mở bằng khoá riêng.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { labelFor, newKeyPair, seal, unseal } from './crypto-lab.mjs';

const secret = yaml.load(fs.readFileSync(new URL('labflow-db.secret.yaml', import.meta.url), 'utf8'));
const { name, namespace } = secret.metadata;
const value = secret.stringData.DB_PASSWORD;
const scope = process.argv[2] ?? 'strict';
const cluster = newKeyPair(); // nửa riêng không bao giờ rời "controller"

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets');
console.log('Bỏ qua: định dạng byte của kubeseal, chứng chỉ X.509, controller thật.&#92;n');

const a = seal(cluster.publicKey, value, labelFor(scope, namespace, name));
const b = seal(cluster.publicKey, value, labelFor(scope, namespace, name));
console.log(&#96;scope = &#36;{scope}&#96;);
console.log(&#96;niêm phong lần 1: &#36;{a.slice(0, 32)}…  (&#36;{a.length} ký tự)&#96;);
console.log(&#96;niêm phong lần 2: &#36;{b.slice(0, 32)}…  (&#36;{b.length} ký tự)&#96;);
console.log(&#96;cùng một mật khẩu, hai bản niêm phong giống nhau? &#36;{a === b ? 'có' : 'không'}&#96;);

console.log('&#92;ncontroller (có khoá riêng) mở bản niêm phong đặt ở:');
for (const [ns, nm] of [[namespace, name], [namespace, 'other-name'], ['dev-of-mallory', name]]) {
  let result;
  try { result = &#96;MỞ ĐƯỢC → &#36;{unseal(cluster.privateKey, a, labelFor(scope, ns, nm))}&#96;; }
  catch { result = 'KHÔNG mở được'; }
  console.log(&#96;  &#36;{&#96;&#36;{ns}/&#36;{nm}&#96;.padEnd(28)} &#36;{result}&#96;);
}

console.log('&#92;nngười chỉ có khoá công khai (ai đọc được Git):');
try { unseal(cluster.publicKey, a, labelFor(scope, namespace, name)); console.log('  mở được'); }
catch { console.log('  KHÔNG mở được: khoá công khai chỉ để niêm phong'); }</code></pre>
<p><strong>03-khoa-niem-phong.mjs</strong></p>
<pre><code class="language-javascript">// 03 — MÔ PHỎNG: vòng đời khoá niêm phong. Gia hạn là thêm khoá, khoá cũ ở lại.
import { labelFor, newKeyPair, seal, unseal } from './crypto-lab.mjs';

const label = labelFor('strict', 'bai-4-3', 'labflow-db');
const open = (keys, sealed) =&gt; {
  for (const k of keys) {
    try { return &#96;mở được bằng &#36;{k.id} → &#36;{unseal(k.privateKey, sealed, label)}&#96;; } catch { /* thử khoá kế tiếp */ }
  }
  return 'KHÔNG mở được';
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo github.com/bitnami-labs/sealed-secrets');
console.log('Bỏ qua: lịch gia hạn 30 ngày chạy thật, Secret chứa khoá, controller khởi động lại.&#92;n');

const key1 = { id: 'key1', ...newKeyPair() };
const git = [seal(key1.publicKey, 'FAKE-march', label)];
const backup = [key1]; // sao lưu một lần, ngay sau khi cài

const key2 = { id: 'key2', ...newKeyPair() }; // tự gia hạn
const controller = [key2, key1];
git.push(seal(controller[0].publicKey, 'FAKE-april', label));

console.log('== A. sau một lần gia hạn khoá, trên cụm đang chạy');
git.forEach((s, i) =&gt; console.log(&#96;  tệp &#36;{i + 1}: &#36;{open(controller, s)}&#96;));

console.log('&#92;n== B. mất cụm, dựng cụm mới, controller tự sinh khoá mới');
const fresh = [{ id: 'key9', ...newKeyPair() }];
git.forEach((s, i) =&gt; console.log(&#96;  tệp &#36;{i + 1}: &#36;{open(fresh, s)}&#96;));

console.log('&#92;n== C. khôi phục bản sao lưu cũ (chỉ có key1)');
git.forEach((s, i) =&gt; console.log(&#96;  tệp &#36;{i + 1}: &#36;{open([...backup, ...fresh], s)}&#96;));

console.log('&#92;n== D. key1 bị lộ; bạn đã niêm phong lại tệp 1 bằng key2');
const resealed = seal(key2.publicKey, unseal(key1.privateKey, git[0], label), label);
console.log(&#96;  kẻ có key1 mở bản MỚI trong Git     : &#36;{open([key1], resealed)}&#96;);
console.log(&#96;  kẻ có key1 mở bản CŨ trong lịch sử : &#36;{open([key1], git[0])}&#96;);</code></pre>
<p><strong>04-eso.mjs</strong> (chỉ hiểu <code>refreshInterval</code> một đơn vị như <code>90s</code>, <code>1m</code>, <code>1h</code>)</p>
<pre><code class="language-javascript">// 04 — MÔ PHỎNG vòng lặp External Secrets. Đọc fake-store.yaml và external-secret.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const store = load('fake-store.yaml');
const es = load('external-secret.yaml');
const remote = new Map(store.spec.provider.fake.data.map((d) =&gt; [d.key, d.value]));
const { refreshInterval, target, data } = es.spec;
const match = /^(&#92;d+)(s|m|h)$/.exec(refreshInterval);
const every = match[1] * { s: 1, m: 60, h: 3600 }[match[2]];
const { creationPolicy = 'Owner', deletionPolicy = 'Retain' } = target;

let secret = null;   // Secret của Kubernetes do operator ghi
let envCopy = null;  // thứ container đọc vào biến môi trường lúc khởi động
const show = (v) =&gt; (v === null ? '(không có Secret)' : v);

function reconcile(t) {
  const { secretKey, remoteRef } = data[0];
  let status = 'Ready=True  (SecretSynced)';
  if (remote.has(remoteRef.key)) secret = { [secretKey]: remote.get(remoteRef.key) };
  else if (deletionPolicy === 'Retain') status = 'Ready=False (SecretSyncedError)';
  else if (deletionPolicy === 'Delete') secret = null;
  else secret = {}; // Merge: bỏ khoá, giữ Secret
  const value = secret === null ? null : secret[secretKey] ?? '(Secret rỗng)';
  console.log(&#96;t=&#36;{String(t).padStart(3)}s  đồng bộ    &#36;{status.padEnd(32)} Secret: &#36;{show(value)}&#96;);
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo external-secrets.io/latest/api/externalsecret/');
console.log('Bỏ qua: mạng tới kho, xác thực, thử lại khi lỗi, một ExternalSecret nhiều khoá.');
console.log(&#96;refreshInterval=&#36;{refreshInterval} creationPolicy=&#36;{creationPolicy} deletionPolicy=&#36;{deletionPolicy}&#92;n&#96;);

const key = data[0].remoteRef.key;
const events = { 90: 'đổi', 200: 'xoá' };
for (let t = 0; t &lt;= 5 * every; t += 10) {
  if (events[t] === 'đổi') { remote.set(key, 'FAKE-from-store-2'); console.log(&#96;t=&#36;{String(t).padStart(3)}s  trong kho: ĐỔI mật khẩu&#96;); }
  if (events[t] === 'xoá') { remote.delete(key); console.log(&#96;t=&#36;{String(t).padStart(3)}s  trong kho: XOÁ khoá&#96;); }
  if (t % every === 0) reconcile(t);
  if (t === 0) envCopy = secret[data[0].secretKey];
  if (t === 150) console.log(&#96;t=&#36;{t}s  biến môi trường của container chạy từ t=0 vẫn là: &#36;{envCopy}&#96;);
}

console.log(&#96;&#92;nxoá ExternalSecret (creationPolicy=&#36;{creationPolicy}):&#96;);
console.log(creationPolicy === 'Owner' ? '  Secret bị dọn theo (có ownerReference)' : '  Secret ở lại (không có ownerReference)');</code></pre>
<p><strong>05-cong-git.mjs</strong></p>
<pre><code class="language-javascript">// 05 — cửa kiểm THẬT chạy trước khi commit: từ chối manifest Secret thường mang giá trị.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? path.dirname(new URL(import.meta.url).pathname);
let bad = 0;
for (const file of fs.readdirSync(dir).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).sort()) {
  for (const doc of yaml.loadAll(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    if (!doc?.kind) continue;
    const keys = Object.keys({ ...doc.data, ...doc.stringData });
    const leaked = doc.kind === 'Secret' &amp;&amp; keys.length &gt; 0;
    const fakeStore = doc.spec?.provider?.fake !== undefined;
    if (leaked) bad += 1;
    const verdict = leaked ? &#96;CHẶN — Secret mang giá trị (&#36;{keys.join(', ')})&#96;
      : fakeStore ? 'cho qua — CHÚ Ý: provider fake chứa giá trị trần, chỉ để học'
        : 'cho qua';
    console.log(&#96;&#36;{file.padEnd(24)} &#36;{doc.kind.padEnd(19)} &#36;{verdict}&#96;);
  }
}
console.log(bad ? &#96;&#92;n&#36;{bad} tệp không được commit&#96; : '&#92;nsạch');
process.exitCode = bad ? 1 : 0;</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Đoán trước, rồi chạy <code>02-niem-phong.mjs namespace-wide</code>.</li>
<li>Trong <code>external-secret.yaml</code>, đổi <code>deletionPolicy</code> thành <code>Delete</code>, chạy <code>04-eso.mjs</code>. Trả lại <code>Retain</code>.</li>
<li>Đổi <code>refreshInterval</code> thành <code>5m</code>, chạy lại <code>04-eso.mjs</code> và giải thích vì sao <code>FAKE-from-store-2</code> biến mất. Trả lại <code>1m</code>.</li>
<li>Chép cả thư mục sang một chỗ khác trong dự án (để Node còn tìm thấy <code>js-yaml</code>), xoá <code>labflow-db.secret.yaml</code> trong bản chép, chạy <code>05-cong-git.mjs</code> với đường dẫn thư mục đó.</li>
<li>Nếu có cụm: làm bước 1 đến 4 ở mục 12.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1, hai dòng đầu “MỞ ĐƯỢC” còn <code>dev-of-mallory</code> thì không; bước 2, từ <code>t=240s</code> cột Secret là <code>(không có Secret)</code>; bước 3, bạn nói được rằng kho đổi rồi xoá món giữa hai lần đồng bộ nên cụm chưa từng đọc giá trị mới; bước 4 in <code>sạch</code>. Mốc dự án của chương nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">bài 4.5</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SealedSecret (bí mật niêm phong)</span><span class="v">Bản mã commit được; controller mở thành Secret.</span></div>
<div class="kv"><span class="k">public / private key (khoá công khai / khoá riêng)</span><span class="v">Một để đóng, một để mở.</span></div>
<div class="kv"><span class="k">scope (phạm vi niêm phong)</span><span class="v">strict, namespace-wide, cluster-wide.</span></div>
<div class="kv"><span class="k">secret manager (kho bí mật)</span><span class="v">Dịch vụ ngoài giữ giá trị, có phân quyền.</span></div>
<div class="kv"><span class="k">operator / controller (bộ điều khiển)</span><span class="v">Vòng lặp làm thực tế khớp với đối tượng bạn khai.</span></div>
<div class="kv"><span class="k">CRD (định nghĩa loại đối tượng mới)</span><span class="v">Dạy API server hiểu kind mới.</span></div>
<div class="kv"><span class="k">refreshInterval (chu kỳ làm mới)</span><span class="v">Bao lâu đọc lại kho.</span></div>
<div class="kv"><span class="k">rotation (xoay bí mật)</span><span class="v">Đổi chính giá trị, khác với đổi khoá niêm phong.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Git giữ bản mã (Sealed Secrets) hoặc tham chiếu (External Secrets), không giữ Secret thường.</li>
<li>Mặc định bản niêm phong gắn chặt với tên và namespace.</li>
<li>Mất khoá riêng của controller là mất khả năng mở; lộ nó là phải đổi mọi giá trị.</li>
<li>Kho đổi giá trị chưa có nghĩa app đã dùng giá trị mới.</li>
<li>Cuối đường vẫn là một Secret thường, nên RBAC và mã hoá lúc lưu vẫn cần.</li>
<li>Một VPS thì chưa cần; nhiều môi trường và GitOps thì đáng.</li>
</ul>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Sealed Secrets</span><span class="lc-sub">Cách cài, kubeseal, phạm vi, gia hạn và sao lưu khoá.</span></span>
</a>
<a class="link-card" href="https://external-secrets.io/latest/api/externalsecret/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">External Secrets — ExternalSecret</span><span class="lc-sub">refreshInterval, creationPolicy, deletionPolicy.</span></span>
</a>
<a class="link-card" href="https://external-secrets.io/latest/guides/security-best-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">External Secrets — bảo mật</span><span class="lc-sub">Thu hẹp ClusterSecretStore, RBAC, mạng.</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets/security/advisories/GHSA-465p-v42x-3fmj" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2026-22728</span><span class="lc-sub">Thông báo chính thức: nới phạm vi niêm phong qua rotate.</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets/security/advisories/GHSA-qj4p-m373-p2wg" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CVE-2026-59341</span><span class="lc-sub">Thông báo chính thức: dò nội dung qua cổng verify.</span></span>
</a>
<a class="link-card" href="https://secrets-store-csi-driver.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Secrets Store CSI Driver</span><span class="lc-sub">Cách gắn bí mật từ kho ngoài thành volume.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Kustomize for environments|||4.4 — Kustomize cho nhiều môi trường",
      slug: "k8s-4-4-kustomize",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng base và overlay cho dev, staging, prod bằng Kustomize, hiểu generator và hai kiểu patch, và kiểm bản dựng trước khi áp lên cụm.",
      content: `${SL('k8s-04-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Kustomize</span>
<h2>One set of base manifests, and each environment writes down only what differs</h2>
<p class="lead">Dev needs 1 replica and verbose logs; prod needs 3 replicas and quiet logs. How do you avoid copying the whole YAML folder twice? By the end you can build a base and overlays for dev, staging and prod, read the result before applying it, and recognise the places where Kustomize does the wrong thing silently.</p>
<p>A <strong>manifest</strong> is a YAML file describing an object you want the cluster to have. Most of this lesson runs <em>without a cluster</em>: <code>kubectl kustomize</code> only reads files on your machine and prints YAML. You need <code>kubectl</code>, Node 22 or newer and <code>npm install js-yaml@4</code>. The part that applies to a cluster needs the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1 — Dev, staging and production: one image, many configs</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5 — Multiple files: dev and prod</a>: the same image runs everywhere, configuration lives outside it and is layered per environment. This lesson does not repeat why; it does exactly that for Kubernetes objects.</p></div>

<h3>1. Copying a folder is the fastest way to make two environments diverge</h3>
<p>Your SWP391 team project has a <code>k8s-dev/</code> folder with a Deployment, a Service and an Ingress. Close to the defence, someone copies it to <code>k8s-prod/</code> and edits a few lines. A week later a teammate adds a <code>readinessProbe</code> (the question “are you ready to take customers yet?”) to dev and forgets prod. No error appears. The two copies just quietly differ, and you find out during the demo. This is called <strong>drift</strong>.</p>
<p><strong>Kustomize</strong> solves it by keeping <em>one</em> base set, with each environment recording only <em>the difference</em>. <strong>Analogy:</strong> a restaurant chain has one standard branch-opening binder. The downtown branch does not rewrite the binder. It clips on one sheet: “3 kitchen teams here, later closing time”. Fix the binder and every branch gets the fix.</p>
<ul>
<li>Kustomize uses <strong>no blanks to fill in</strong> (no templates). The base files remain ordinary Kubernetes YAML, readable and applicable.</li>
<li>It is a subproject of SIG CLI (the group in charge of Kubernetes command-line tooling), introduced on the kubernetes.io blog on 29 May 2018.</li>
<li>Since kubectl 1.14 it is built into <code>kubectl</code>: <code>kubectl kustomize &lt;dir&gt;</code> to view, <code>kubectl apply -k &lt;dir&gt;</code> to apply.</li>
</ul>

<h3>2. Layout: base and overlay</h3>
<p>The <strong>base</strong> holds what every environment shares. An <strong>overlay</strong> points back at the base and records the differences. Each folder has a file with a fixed name, <code>kustomization.yaml</code>, which is that folder’s table of contents. The tree of this lesson, inside <code>chay/k8s-4-4-kustomize/</code>:</p>
<pre><code class="language-text">k8s/
  base/                kustomization.yaml  deployment.yaml  service.yaml  ingress.yaml
  components/tls/      kustomization.yaml  add-tls.yaml
  overlays/dev/        kustomization.yaml  namespace.yaml
  overlays/staging/    kustomization.yaml  namespace.yaml
  overlays/prod/       kustomization.yaml  namespace.yaml  patch-api.yaml</code></pre>
<p>The base’s table of contents: <code>resources</code> lists manifests, and <code>configMapGenerator</code> creates a ConfigMap (the menu pinned on the wall from <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>) from <code>key=value</code> lines.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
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
      - BOOKING_ENABLED=true</code></pre>
<p>The base Deployment is a tiny busybox API: it writes three environment variables into a page and serves it on port 8080. Calling it later tells you which environment you are in.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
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
            - 'mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL booking=$BOOKING_ENABLED" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: labflow-env
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
          readinessProbe:
            httpGet:
              path: /
              port: http</code></pre>
<p>And this is the dev overlay. Top to bottom: set the namespace (a separate area in the cluster), pull in the base, add a label, merge configuration, patch the Ingress host name.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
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
      - LOG_LEVEL=debug
patches:
  - target:
      kind: Ingress
      name: labflow
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: labflow-dev.test</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · base</span><span class="lz-t">shared manifests</span><span class="lz-d">Deployment, Service, Ingress, default config.</span></div>
<div class="lz-step"><span class="lz-k">2 · overlay</span><span class="lz-t">the difference</span><span class="lz-d">Namespace, replicas, image, config, patches.</span></div>
<div class="lz-step"><span class="lz-k">3 · build</span><span class="lz-t">kubectl kustomize</span><span class="lz-d">Runs on your machine or in CI, outputs plain YAML.</span></div>
<div class="lz-step"><span class="lz-k">4 · apply</span><span class="lz-t">kubectl apply -k</span><span class="lz-d">Sends that built YAML to the API server.</span></div>
</div>

<h3>3. Look at the real dev build</h3>
<p>Program 02 just calls <code>kubectl kustomize</code> on the dev overlay. You can type it directly too:</p>
<pre><code class="language-bash">kubectl kustomize chay/k8s-4-4-kustomize/k8s/overlays/dev
node chay/k8s-4-4-kustomize/02-dung-dev.mjs</code></pre>
<p>Real result on the authoring machine (kubectl v1.34.1 with bundled Kustomize v5.7.1; no cluster):</p>
<div class="out">apiVersion: v1
kind: Namespace
metadata:
  labels:
    env: dev
  name: labflow-dev
---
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
  namespace: labflow-dev
---
apiVersion: v1
kind: Service
metadata:
  labels:
    env: dev
  name: labflow-api
  namespace: labflow-dev
spec:
  ports:
  - port: 80
    targetPort: http
  selector:
    app: labflow-api
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    env: dev
  name: labflow-api
  namespace: labflow-dev
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - args:
        - mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL booking=$BOOKING_ENABLED"
          &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www
        command:
        - sh
        - -c
        envFrom:
        - configMapRef:
            name: labflow-env-9htf82d729
        image: busybox:1.36
        name: api
        ports:
        - containerPort: 8080
          name: http
        readinessProbe:
          httpGet:
            path: /
            port: http
        resources:
          requests:
            cpu: 10m
            memory: 16Mi
      terminationGracePeriodSeconds: 2
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  labels:
    env: dev
  name: labflow
  namespace: labflow-dev
spec:
  rules:
  - host: labflow-dev.test
    http:
      paths:
      - backend:
          service:
            name: labflow-api
            port:
              number: 80
        path: /
        pathType: Prefix</div>
<p>Find five things:</p>
<ul>
<li>Every object now has <code>namespace: labflow-dev</code>, although the base never mentions a namespace.</li>
<li>The label <code>env: dev</code> is in each object’s <code>metadata</code>, but <em>not</em> in selectors or the Pod template.</li>
<li>The ConfigMap is named <code>labflow-env-9htf82d729</code>: it gained a suffix.</li>
<li>The Deployment points at that suffixed name. You edited nothing by hand.</li>
<li><code>LOG_LEVEL: debug</code> overrides <code>info</code>, while <code>BOOKING_ENABLED</code> is kept from the base.</li>
</ul>
<div class="callout warn"><p><strong>Note:</strong> the build is <em>rewritten</em>: keys are ordered differently and your comments and indentation are gone. That is normal. The cluster only cares about content.</p></div>

<h3>4. What an overlay can change</h3>
<p>The prod overlay uses most of the common tools:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-prod
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      env: prod
    includeTemplates: true
images:
  - name: busybox
    newTag: "1.36.1"
replicas:
  - name: labflow-api
    count: 3
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=warn
patches:
  - path: patch-api.yaml</code></pre>
<table><thead><tr><th>Field</th><th>What it does</th><th>Remember</th></tr></thead><tbody>
<tr><td><code>namespace</code></td><td>Sets the namespace of every object</td><td>The namespace must still exist, hence <code>namespace.yaml</code></td></tr>
<tr><td><code>namePrefix</code>, <code>nameSuffix</code></td><td>Adds to the front or end of names</td><td>References Kustomize understands are updated too (see section 8)</td></tr>
<tr><td><code>labels</code></td><td>Adds labels</td><td><code>includeTemplates</code>: also on Pods. <code>includeSelectors</code>: also in selectors (careful)</td></tr>
<tr><td><code>images</code></td><td>Changes image name, tag or digest (the image’s hash)</td><td>Matches by <em>image name</em>, not container name</td></tr>
<tr><td><code>replicas</code></td><td>Changes the replica count</td><td>Matches by object name; the number field is <code>count</code></td></tr>
<tr><td><code>configMapGenerator</code></td><td>Generates or merges a ConfigMap</td><td><code>behavior</code>: <code>create</code> (default), <code>merge</code>, <code>replace</code></td></tr>
<tr><td><code>patches</code></td><td>Patches any field</td><td>Section 6</td></tr>
</tbody></table>
<p>Two things people misread:</p>
<ul>
<li><code>images: name: busybox</code> changes <em>every</em> container using the <code>busybox</code> image, including a sidecar (a helper container running alongside) if it uses the same image.</li>
<li>If you later add an <strong>HPA</strong> (the autoscaler for replica counts, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>), your manifests must not fight it over the number. Removing only the <code>replicas:</code> block in the kustomization is <em>not enough</em>: <code>k8s/base/deployment.yaml</code> still says <code>spec.replicas: 1</code>, so every re-apply pulls the count back to 1. Remove <em>both</em>: the <code>replicas:</code> block and the <code>spec.replicas</code> line in the base manifest (or keep the base and delete <code>/spec/replicas</code> with a patch in the overlay that has the HPA).</li>
<li><strong>Be careful with the first removal</strong> on a running Deployment: a removed field falls back to its default of 1, so the Pod count can drop to 1 once. Before applying, follow “Migrating Deployments and StatefulSets to horizontal autoscaling” in the <a href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">official HPA documentation</a>. For the default (client-side) apply, it says to run <code>kubectl apply edit-last-applied deployment/&lt;name&gt;</code>, delete <code>spec.replicas</code> in the editor, save, and only then delete it from the file.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting the environment label into selectors.</strong> <code>includeSelectors: true</code> (or the old <code>commonLabels</code> field) pushes the label into Deployment and Service selectors. A <strong>selector</strong> says “I manage the Pods wearing this tag” (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>). An <code>apps/v1</code> Deployment selector <em>cannot change after creation</em>. Add this to a running app and you get a <strong>half-done apply</strong>: <code>apply</code> handles <em>one object at a time</em>, so the Deployment fails but the Service still changes. The app can go down. <code>labels</code> with <code>includeTemplates</code> is enough to filter Pods.</p></div>
<div class="out">[doi-selector] build ok: true
  Deployment selector: {"app":"labflow-api","env":"prod"}
  Service selector   : {"app":"labflow-api","env":"prod"}
[nhan-cu] build ok: true
  # Warning: 'commonLabels' is deprecated. Please use 'labels' instead. Run 'kustomize edit fix' to update your Kustomization automatically.</div>
<p>Those lines are the real result of the folders <code>bay/doi-selector</code> and <code>bay/nhan-cu</code>. The build still “succeeds”; the failure appears only when applied over an existing app. The last line warns that <code>commonLabels</code> is deprecated. In old repositories you will also meet <code>bases</code> and <code>patchesStrategicMerge</code>, now replaced by <code>resources</code> and <code>patches</code>.</p>

<p>What happens when you <code>apply -k</code> the new selector over a running app (reasoned from how <code>apply</code> works; the authoring machine has no cluster, so this was not run):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">Working normally</span><span class="lz-d">The Service selects <code>app: labflow-api</code>. Pods carry that label, so they are its endpoints (the addresses that receive requests).</span></div>
<div class="lz-step"><span class="lz-k">Deployment</span><span class="lz-t">Rejected</span><span class="lz-d">The selector is immutable. The Deployment stays as it was, so Pods do <em>not</em> get the <code>env: prod</code> label.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Updated anyway</span><span class="lz-d">A Service selector can change, and it now also demands <code>env: prod</code>.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Connection lost</span><span class="lz-d">No Pod matches: the Service has no endpoints, although Pods are still Running.</span></div>
</div>
<div class="callout danger"><p><strong>A command that reports an error may still have changed the cluster.</strong></p><ul>
<li><strong>Before applying:</strong> run <code>kubectl diff -k</code> and read both the differences and the error messages. If a selector changes or you see <code>field is immutable</code>, stop.</li>
<li><strong>Prevent:</strong> do not turn on <code>includeSelectors</code> (or <code>commonLabels</code>) for a running app.</li>
<li><strong>If it already happened:</strong> put the old selector back in the kustomization and apply again, so the Service selects the Pods as before. Check with <code>kubectl get endpointslices -n &lt;namespace&gt;</code>: the Pod addresses must be back.</li>
</ul></div>

<h3>5. configMapGenerator: change the config, the name changes, Pods are replaced</h3>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">Lesson 4.1</a> showed that editing a ConfigMap does <em>not</em> change environment variables of running Pods. Kustomize handles this by adding a <strong>hash</strong> (a digest computed from the content) to the name. Different content, different name. Different name, different Pod template. Different Pod template, the Deployment rolls out (replaces Pods gradually, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">You edit LOG_LEVEL</div><div class="lz-nsub">One line in the overlay.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hash changes, so the ConfigMap name changes</div><div class="lz-nsub">A new ConfigMap; the old one stays in the cluster.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Deployment points at the new name</div><div class="lz-nsub">The Pod template changed.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rollout</div><div class="lz-nsub">New Pods read the new value. Rollback works because the old config still exists.</div></div></div>
</div>
<p>Program 04 copies <code>k8s/</code> into <code>tmp/</code>, changes one value and changes it back, building all three times with the real kubectl:</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/04-hash.mjs</code></pre>
<div class="out">1) LOG_LEVEL=debug
  ConfigMap name      : labflow-env-9htf82d729
  Deployment envFrom  : labflow-env-9htf82d729
  template fingerprint: a8c18801   (our own sha256, only to see "changed or not")
2) LOG_LEVEL=info
  ConfigMap name      : labflow-env-7h64tggt54
  Deployment envFrom  : labflow-env-7h64tggt54
  template fingerprint: 452ac835   (our own sha256, only to see "changed or not")
3) back to LOG_LEVEL=debug
  ConfigMap name      : labflow-env-9htf82d729
  Deployment envFrom  : labflow-env-9htf82d729
  template fingerprint: a8c18801   (our own sha256, only to see "changed or not")</div>
<p>Runs 1 and 3 produce the same name: the hash depends on content, not on when you run it. The fingerprint is this program’s own, only to show whether the template changed; Kubernetes computes its hash differently.</p>
<ul>
<li>To keep a fixed name (because something outside Kustomize reads exactly that name) there is <code>generatorOptions: disableNameSuffixHash: true</code>. You then lose the automatic rollout.</li>
<li><code>secretGenerator</code> does the same for Secrets. Read section 8 before using it.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>apply -k</code> cleans up old things.</strong> Every config change adds a new ConfigMap. The old one stays. Likewise, if you remove a file from <code>resources</code>, the matching object in the cluster is <em>not</em> deleted. Clean up deliberately: keep enough old versions to roll back, or use a GitOps tool that can prune (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>).</p></div>

<h3>6. Patches: change exactly the spot you mean</h3>
<p>A <strong>patch</strong> is a piece of YAML saying “change this”. There are two kinds.</p>
<p><strong>Kind 1: strategic merge patch</strong> (a structure-aware merge). You write an incomplete Deployment with just the object name and the fields to change:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  strategy:
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: api
          resources:
            requests:
              cpu: 100m
              memory: 64Mi
            limits:
              memory: 128Mi</code></pre>
<p>The nice part: the <code>containers</code> list is not replaced wholesale. Kustomize finds the item with the same <code>name</code> and merges into it. Here <code>name</code> is the <strong>merge key</strong> (the key used to pair items). <strong>Analogy:</strong> editing an attendance book by student ID, not by row number.</p>
<p>To see the rule, program 06 is a hand-written <em>simulation</em> of a few dozen lines that reads this lesson’s own files. It knows only three merge keys and skips much of what Kustomize really does. The last line compares with the real tool.</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/06-mo-phong-gop.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/manage-kubernetes-objects/update-api-object-kubectl-patch/
keeps: strategic merge by merge key. skips: all but 3 keys, $patch directives, schema.

== prod patch: k8s/overlays/prod/patch-api.yaml
  spec.strategy: added
  spec.template.spec.containers: name=api found, merge into it
  spec.template.spec.containers[api].resources.requests.cpu: "10m" -&gt; "100m"
  spec.template.spec.containers[api].resources.requests.memory: "16Mi" -&gt; "64Mi"
  spec.template.spec.containers[api].resources.limits: added
  containers in result: api

== wrong container name: bay/sai-ten-container/patch.yaml
  spec.template.spec.containers: name=app NOT found, add a new item
  containers in result: api, app

real kubectl kustomize, same wrong patch: app, api</div>
<p>The second half is the most common mistake: typing container name <code>app</code> instead of <code>api</code>. There is no message. You get <em>an extra container</em> with no image. (The two containers are ordered differently by the simulation and the real tool; do not rely on order.) A wrong <em>object</em> name, however, fails immediately:</p>
<div class="out">[sai-ten-container] build ok: true
  containers: app (image: MISSING) + api (image: busybox:1.36)
[sai-muc-tieu] build ok: false
  error: no resource matches strategic merge patch "Deployment.v1.apps/labflow-apl.[noNs]"</div>
<p>The API server rejects a container without an image when you apply. But if the mistyped container does carry an <code>image</code>, you will run an extra container and nobody tells you.</p>
<p><strong>Kind 2: JSON patch</strong> (a list of operations on paths). Each operation has <code>op</code> and <code>path</code>; <code>add</code> and <code>replace</code> also need <code>value</code>, while <code>remove</code> does not (there are also <code>move</code>, <code>copy</code>, <code>test</code>). The dev overlay uses it to change <code>/spec/rules/0/host</code>. The <code>0</code> means the first item. That is exactly the danger.</p>
<p>The folder <code>bay/json-chi-so</code> adds a sidecar with a merge patch, then changes the image at <code>containers/0</code>, intending to change the <code>api</code> image:</p>
<div class="out">[json-chi-so] build ok: true
  containers: log-agent (image: busybox:1.36.1) + api (image: busybox:1.36)</div>
<p>In this build position 0 is <code>log-agent</code>, so the wrong container changed. How to choose:</p>
<table><thead><tr><th>Task</th><th>Use</th></tr></thead><tbody>
<tr><td>Change resources or env, add a field to a container</td><td>Strategic merge (paired by name)</td></tr>
<tr><td>Remove a field, edit one item that has no merge key</td><td>JSON patch</td></tr>
<tr><td>Patch several objects at once</td><td><code>patches</code> with <code>target</code> (filter by kind, name, labels)</td></tr>
</tbody></table>
<p>One more exception: for <strong>custom resources</strong> (object types added by installed tools), Kustomize does not know the merge keys by default. Lists are <em>replaced wholesale</em>:</p>
<div class="out">[crd-danh-sach] build ok: true
  devices after patch: [{"count":8,"name":"oscilloscope"}]</div>
<p>The lab room has a projector and 4 oscilloscopes. The patch only wanted to raise the oscilloscopes to 8, and the projector vanished from the result. When patching an unfamiliar type, write the whole list again, and always read the build.</p>

<h3>7. Three environments side by side, and components</h3>
<p>Program 03 builds all three overlays and lines the values up:</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/03-so-sanh.mjs</code></pre>
<div class="out">field            dev                     staging                 prod                    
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
objects          5                       5                       5</div>
<p>This is the table you want to be able to read at a glance: every difference is <em>intentional</em> and has a matching line in an overlay. Everything else comes from one base.</p>
<p>Only staging has a value in the <code>tls</code> row. It comes from a <strong>component</strong> (an optional piece of configuration that any overlay can plug in). Unlike a base, a component is not a complete app; it is an “extra feature”, such as turning on TLS (HTTPS, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>).</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1alpha1
kind: Component
patches:
  - target:
      kind: Ingress
      name: labflow
    path: add-tls.yaml</code></pre>
<pre><code class="language-yaml">- op: add
  path: /spec/tls
  value:
    - hosts:
        - labflow-staging.test
      secretName: labflow-tls</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-staging
resources:
  - namespace.yaml
  - ../../base
components:
  - ../../components/tls
labels:
  - pairs:
      env: staging
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=staging
patches:
  - target:
      kind: Ingress
      name: labflow
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: labflow-staging.test</code></pre>
<p>The component only names the Secret <code>labflow-tls</code>; it creates no certificate. Plugged into prod as is, the host name inside it would still be staging’s. To share it, move the host name out of the component or patch it again in the overlay.</p>

<h3>8. Secrets and Kustomize: convenient, but keep values out of Git</h3>
<p><code>secretGenerator</code> reads values from literals or files and generates a Secret. But if that literal or file is in the repository, so is the password. <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Lesson 4.2</a>: base64 is not encryption. So in a shared repository each overlay should hold its own <code>SealedSecret</code> or <code>ExternalSecret</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>).</p>
<p>Lesson 4.3 promised a trap here. The folder <code>bay/niem-phong-tien-to</code> sets <code>namePrefix: dev-</code> on a SealedSecret and a Pod that reads the Secret:</p>
<div class="out">[niem-phong-tien-to] build ok: true
  SealedSecret name        : dev-labflow-db
  Pod envFrom.secretRef    : labflow-db</div>
<p>The SealedSecret was renamed while the Pod still points at the old name. Kustomize does not know a SealedSecret will “give birth” to a Secret. On top of that, by default a sealed value is bound to its name and namespace, so after a rename the controller cannot open it.</p>
<div class="callout warn"><p><strong>Do this:</strong> seal separately for each environment, with the final name and namespace. Do not let an overlay rename or re-namespace something sealed elsewhere.</p></div>

<h3>9. Read the build before applying, and let a machine read it too</h3>
<p>Reviewing the patch alone is not enough. A five-line patch with valid syntax can still produce a wrong result, as the three traps above showed. What you must check is the <strong>final build</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1</span><span class="lz-v">It builds: <code>kubectl kustomize</code> exits 0.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2</span><span class="lz-v">It follows team rules: your own gate reads the built YAML.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3</span><span class="lz-v">Compare with the live cluster: <code>kubectl diff -k</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4</span><span class="lz-v">It really runs: rollout succeeds and the main route answers.</span></div>
</div>
<p>Program 07 is layer 2. It runs seven rules against the prod overlay:</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/07-chot-prod.mjs
node chay/k8s-4-4-kustomize/07-chot-prod.mjs chay/k8s-4-4-kustomize/k8s/overlays/dev</code></pre>
<div class="out">PASS  namespace is labflow-prod
PASS  at least 2 replicas
PASS  every container has an image
PASS  image tag is pinned (has a tag, not latest)
PASS  every container has a memory request and limit
PASS  LOG_LEVEL is not debug
PASS  no plain Secret with values in the output
allowed</div>
<p>Feed the dev overlay to the gate by mistake and it is blocked (exit code 1, so CI stops):</p>
<div class="out">FAIL  namespace is labflow-prod
FAIL  at least 2 replicas
PASS  every container has an image
PASS  image tag is pinned (has a tag, not latest)
FAIL  every container has a memory request and limit
FAIL  LOG_LEVEL is not debug
PASS  no plain Secret with values in the output
blocked: 4 rule(s) failed</div>
<p>Limits: this gate knows one Deployment and one ConfigMap and checks only what we taught it. It does not replace the API server’s schema validation at apply time.</p>

<h3>10. Run it on your kind cluster</h3>
<p>Type these in order from the project folder. <code>port-forward</code> opens a temporary tunnel from your machine to a Service; it occupies the terminal, so run <code>curl</code> in a second window.</p>
<pre><code class="language-bash">cd chay/k8s-4-4-kustomize/k8s

kubectl diff -k overlays/dev
kubectl apply -k overlays/dev
kubectl apply -k overlays/prod

<span class="tok-comment"># wait until both environments are ready</span>
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl rollout status deployment/labflow-api -n labflow-prod
kubectl get deploy,pod,svc,ingress,configmap -n labflow-dev
kubectl get deploy,pod -n labflow-prod

<span class="tok-comment"># window 1</span>
kubectl port-forward -n labflow-dev service/labflow-api 19901:80
<span class="tok-comment"># window 2</span>
curl http://127.0.0.1:19901/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first time, <code>diff</code> will report namespace <code>labflow-dev</code> not found. This is normal: <code>diff</code> asks the API server for a dry run, and the namespace does not exist yet, so just <code>apply</code>. Only from then on can <code>diff</code> compare (exit code 0 = no differences, 1 = differences, greater than 1 = error). After applying, the dev Deployment is READY 1/1 and prod is 3/3, with Pods Running. The Ingress is created but serves nothing if the cluster has no Ingress controller. <strong>Done when:</strong> <code>curl</code> returns exactly <code>env=dev log=debug booking=true</code>.</p></div>
<p>Now change <code>LOG_LEVEL=debug</code> to <code>LOG_LEVEL=info</code> in <code>overlays/dev/kustomization.yaml</code>:</p>
<pre><code class="language-bash">kubectl diff -k overlays/dev
kubectl apply -k overlays/dev
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl get configmap -n labflow-dev
kubectl rollout undo deployment/labflow-api -n labflow-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>diff</code> shows a new ConfigMap and a changed ConfigMap name line in the Deployment. After applying there are <em>two</em> ConfigMaps starting with <code>labflow-env-</code>. Restart <code>port-forward</code> and <code>curl</code>: you see <code>log=info</code>. After <code>rollout undo</code>, repeat: you see <code>log=debug</code>. <strong>Done when:</strong> you observed both changes. Note: the file in Git still says <code>info</code>, so it now disagrees with the cluster. <code>undo</code> is only first aid; fix Git afterwards.</p></div>
<p>Clean up when finished:</p>
<pre><code class="language-bash">kubectl delete -k overlays/dev
kubectl delete -k overlays/prod</code></pre>
<div class="callout danger"><p><code>delete -k</code> deletes everything the build lists, <strong>including the Namespace</strong>, and deleting a namespace deletes everything inside it. Use it only on a practice cluster. Before typing, check the selected cluster with <code>kubectl config current-context</code>.</p></div>

<h3>11. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">your machine / CI</span><span class="lz-t">Kustomize</span><span class="lz-d">Reads base and overlay, merges, outputs YAML. The cluster is not touched yet.</span></div>
<div class="lz-step"><span class="lz-k">control plane</span><span class="lz-t">API server → etcd</span><span class="lz-d">Receives ordinary objects, validates, stores. It has no idea what an overlay is.</span></div>
<div class="lz-step"><span class="lz-k">control plane</span><span class="lz-t">controllers, scheduler</span><span class="lz-d">The Deployment creates a ReplicaSet and Pods; the scheduler picks nodes.</span></div>
<div class="lz-step"><span class="lz-k">node</span><span class="lz-t">kubelet</span><span class="lz-d">Pulls images, reads the ConfigMap, runs containers and the readiness probe.</span></div>
</div>
<p>Consequence: nothing in the cluster records “this object came from the prod overlay”, except labels you add. The source of truth is the folder in Git.</p>

<h3>12. What if…, and the attacker’s angle</h3>
<ul>
<li><strong>What if</strong> two people run <code>apply -k</code> from different branches against prod? The later one overwrites the earlier. Kustomize queues nobody. cuongthai.com hit this kind of problem outside Kubernetes: on 03/07/2026 two deploy processes raced and the feed returned error 500. The fix is in the process (a single deploy path), not in the YAML builder.</li>
<li><strong>What if</strong> a new image builds but dies when run? Kustomize cannot know. On 18/08/2026 a backend image built with the wrong Dockerfile left the cuongthai.com API answering 502 for about seven minutes. On Kubernetes, what cushions this is a readiness probe plus <code>maxUnavailable: 0</code> in the prod patch: while the new Pod is not ready, the old ones are not removed.</li>
<li><strong>What if</strong> the dev overlay accidentally points at a prod key? Tests write junk into real data. On 10/10/2026, running tests on a personal machine with the real R2 key left 98 junk files in the production bucket. Separate overlays help only when each has its <em>own</em> keys.</li>
</ul>
<p><strong>Attacker’s angle.</strong> An overlay is production code. Whoever can merge into <code>overlays/prod</code> can change the running image with three <code>images</code> lines. Kustomize also lets <code>resources</code> point at a remote Git repository. If you point at a <em>branch</em>, its owner (or whoever takes it over) changes the content and your next build takes it. Defences:</p>
<ul>
<li>Pin <code>?ref=</code> to a full commit hash, in the form <code>https://github.com/org/repo//some-dir?ref=&lt;commit&gt;</code>. A tag also works, but tags can be moved.</li>
<li>Require a second reviewer for <code>overlays/prod</code>, and have CI post the build or the difference in the merge request.</li>
<li>Give permission to apply to prod only to CI or a GitOps tool (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</li>
</ul>
<p>Kustomize also has a built-in guard: by default it refuses to read <em>files</em> outside the kustomization’s folder. So a stranger’s overlay cannot easily pull an arbitrary file from the build machine into a ConfigMap. Real result of <code>bay/ngoai-goc</code>:</p>
<div class="out">[ngoai-goc] build ok: false
  security; file 'chay/k8s-4-4-kustomize/bay/outside.txt' is not in or below 'chay/k8s-4-4-kustomize/bay/ngoai-goc'</div>

<h3>13. Kustomize or Helm, and does cuongthai.com need it</h3>
<table><thead><tr><th></th><th>Kustomize</th><th>Helm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a>)</th></tr></thead><tbody>
<tr><td>How you change things</td><td>Patch real YAML</td><td>Fill values into templates</td></tr>
<tr><td>Extra install</td><td>None, built into kubectl</td><td>Needs <code>helm</code></td></tr>
<tr><td>Good for</td><td>Your team’s own app, a few environments that differ little</td><td>Packaging for others to install, many options</td></tr>
<tr><td>Package-level rollback</td><td>No; rely on Git</td><td>Has releases and rollback</td></tr>
</tbody></table>
<p>They do not exclude each other. Many teams install third-party software with Helm and manage their own app with Kustomize.</p>
<div class="note-ct"><p><strong>cuongthai.com:</strong> one VPS running Docker Compose. At this size, if “dev differs from prod” is needed, it could be split with layered Compose files and environment files, needing neither Kubernetes nor Kustomize. Building images at home while the VPS only pulls and swaps is still enough. Kustomize pays off when you <em>already</em> run Kubernetes and have two or more environments of the same app, such as a company team with dev, staging and prod. Do not build a cluster just to use overlays.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>Manifests live in Git; changes go through reviewed merge requests, like code.</li>
<li>CI builds <em>every</em> overlay on each merge request. A base edit for dev that breaks prod shows up at once.</li>
<li>Prod pins images by a tag that is immutable by convention, or by digest. CI updates that line (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">lesson 7.3</a>).</li>
<li>No hand-typed <code>kubectl apply</code> to production. CI or GitOps does it; developers usually only read.</li>
<li>Environments are separated by namespace, or by whole clusters when strong isolation is needed. Promotion (moving the same image from dev to prod) is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">lesson 7.4</a>.</li>
<li>Keep overlays thin. When an overlay patches too much, nobody can guess the final result; move the shared part into the base or a component.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher: “What are a base and an overlay?”</strong><br>Sample: The base holds shared manifests; an overlay points at it and records only what differs for one environment; <code>kubectl apply -k</code> builds then applies. <em>Follow-up:</em> “Why not copy into two folders?” Shared fixes must be made twice and the copies eventually diverge. <em>Common mistake:</em> saying the overlay must repeat the whole Deployment.</p>
<p><strong>1–2 years: “You edited a ConfigMap but the app still uses the old value. How does Kustomize help?”</strong><br>Sample: <code>configMapGenerator</code> adds a hash to the name and updates references, so the Pod template changes and the Deployment rolls out. <em>Follow-up:</em> “Why does rollback still work?” The old ConfigMap is still in the cluster and the old ReplicaSet points at it. <em>Common mistake:</em> claiming Kubernetes restarts Pods whenever a ConfigMap changes.</p>
<p><strong>1–2 years: “How do strategic merge patch and JSON patch differ?”</strong><br>Sample: The first is a YAML fragment, and familiar lists are paired by merge key such as container name; the second is operations on paths, with lists addressed by index. <em>Follow-up:</em> “Risk of each?” A mistyped name adds a new item; an inserted item makes the index point elsewhere. <em>Common mistake:</em> assuming every list is merged, including in custom resources.</p>
<p><strong>3+ years: “Design a safe manifest repository for dev, staging and prod.”</strong><br>Sample: Thin base, one overlay per environment, separate secrets per environment, CI builds and checks every overlay, prod needs a reviewer, applied by CI or GitOps, images pinned by tag or digest. <em>Follow-up:</em> “How do you stop a base edit from flowing straight into prod?” Have prod reference the base at a pinned version, or promote in steps and compare the prod build before merging. <em>Common mistake:</em> one Git branch per environment, then not knowing how they differ.</p>

<h3>Full source of the files</h3>
<p>Copy them into <code>chay/k8s-4-4-kustomize/</code> at the path written above each block. Files already shown above (base, overlays, component, <code>patch-api.yaml</code>) are not repeated.</p>
<p><strong>k8s/base/service.yaml</strong></p>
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
<p><strong>k8s/base/ingress.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
spec:
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p><strong>k8s/overlays/dev/namespace.yaml</strong> (staging and prod are identical apart from the name: <code>labflow-staging</code>, <code>labflow-prod</code>)</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev</code></pre>
<p>The trap folders. Their <code>kustomization.yaml</code> omits the <code>apiVersion</code> and <code>kind</code> lines to stay short; kubectl still accepts them.</p>
<p><strong>bay/sai-ten-container/</strong> (<code>kustomization.yaml</code>, <code>patch.yaml</code>)</p>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
patches:
  - path: patch.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: app
          resources:
            limits:
              memory: 128Mi</code></pre>
<p><strong>bay/sai-muc-tieu/</strong> (<code>kustomization.yaml</code> same as above; <code>patch.yaml</code>)</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-apl
spec:
  replicas: 5</code></pre>
<p><strong>bay/json-chi-so/</strong> (<code>kustomization.yaml</code>, <code>sidecar.yaml</code>)</p>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
patches:
  - path: sidecar.yaml
  - target:
      kind: Deployment
      name: labflow-api
    patch: |-
      - op: replace
        path: /spec/template/spec/containers/0/image
        value: busybox:1.36.1</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: log-agent
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<p><strong>bay/doi-selector/kustomization.yaml</strong> and <strong>bay/nhan-cu/kustomization.yaml</strong></p>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
labels:
  - pairs:
      env: prod
    includeSelectors: true</code></pre>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
commonLabels:
  env: prod</code></pre>
<p><strong>bay/niem-phong-tien-to/</strong> (<code>kustomization.yaml</code>, <code>sealed.yaml</code> with fake ciphertext, <code>pod.yaml</code>)</p>
<pre><code class="language-yaml">namePrefix: dev-
resources:
  - sealed.yaml
  - pod.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: labflow-dev
spec:
  encryptedData:
    DB_PASSWORD: AgFAKE-placeholder-not-real-ciphertext</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: db-client
  namespace: labflow-dev
spec:
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      envFrom:
        - secretRef:
            name: labflow-db</code></pre>
<p><strong>bay/crd-danh-sach/</strong> (<code>kustomization.yaml</code>, <code>room.yaml</code>, <code>patch.yaml</code>)</p>
<pre><code class="language-yaml">resources:
  - room.yaml
patches:
  - path: patch.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1
kind: LabRoom
metadata:
  name: a101
spec:
  devices:
    - name: projector
      count: 1
    - name: oscilloscope
      count: 4</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1
kind: LabRoom
metadata:
  name: a101
spec:
  devices:
    - name: oscilloscope
      count: 8</code></pre>
<p><strong>bay/ngoai-goc/kustomization.yaml</strong> (also create <code>bay/outside.txt</code> with any one line of text)</p>
<pre><code class="language-yaml">configMapGenerator:
  - name: leaked
    files:
      - ../outside.txt</code></pre>
<p><strong>kz.mjs</strong> (shared helper)</p>
<pre><code class="language-javascript">// Shared helper: run the real "kubectl kustomize" (client only, no cluster).
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-4-4-kustomize';

export function build(dir) {
  const r = spawnSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  if (r.error) throw r.error;
  return {
    ok: r.status === 0,
    text: r.stdout,
    warn: r.stderr.trim(),
    docs: r.status === 0 ? yaml.loadAll(r.stdout).filter(Boolean) : [],
  };
}

export const find = (docs, kind) =&gt; docs.find((d) =&gt; d.kind === kind);</code></pre>
<p><strong>02-dung-dev.mjs</strong></p>
<pre><code class="language-javascript">// 02 — print what "kubectl kustomize" builds for the dev overlay.
import { build, ROOT } from './kz.mjs';

const r = build(&#96;&#36;{ROOT}/k8s/overlays/dev&#96;);
process.stdout.write(r.text);</code></pre>
<p><strong>03-so-sanh.mjs</strong></p>
<pre><code class="language-javascript">// 03 — build all three overlays and compare the values that differ.
import { build, find, ROOT } from './kz.mjs';

function summary(env) {
  const { docs } = build(&#96;&#36;{ROOT}/k8s/overlays/&#36;{env}&#96;);
  const dep = find(docs, 'Deployment');
  const cm = find(docs, 'ConfigMap');
  const ing = find(docs, 'Ingress');
  const c = dep.spec.template.spec.containers[0];
  return {
    namespace: dep.metadata.namespace,
    replicas: dep.spec.replicas,
    image: c.image,
    'requests.memory': c.resources.requests.memory,
    'limits.memory': c.resources.limits?.memory ?? '-',
    APP_ENV: cm.data.APP_ENV,
    LOG_LEVEL: cm.data.LOG_LEVEL,
    configMap: cm.metadata.name,
    host: ing.spec.rules[0].host,
    tls: ing.spec.tls ? ing.spec.tls[0].secretName : '-',
    objects: docs.length,
  };
}

const envs = ['dev', 'staging', 'prod'];
const rows = envs.map(summary);
console.log('field'.padEnd(17) + envs.map((e) =&gt; e.padEnd(24)).join(''));
for (const k of Object.keys(rows[0])) {
  console.log(k.padEnd(17) + rows.map((r) =&gt; String(r[k]).padEnd(24)).join(''));
}</code></pre>
<p><strong>04-hash.mjs</strong></p>
<pre><code class="language-javascript">// 04 — change one config value: the generated name changes, and so does the Pod template.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { build, find, ROOT } from './kz.mjs';

const copy = 'tmp/k8s-4-4-hash';
fs.rmSync(copy, { recursive: true, force: true });
fs.cpSync(&#96;&#36;{ROOT}/k8s&#96;, copy, { recursive: true });
const file = &#96;&#36;{copy}/overlays/dev/kustomization.yaml&#96;;
const original = fs.readFileSync(file, 'utf8');

function show(label) {
  const { docs } = build(&#96;&#36;{copy}/overlays/dev&#96;);
  const dep = find(docs, 'Deployment');
  const template = createHash('sha256').update(JSON.stringify(dep.spec.template)).digest('hex').slice(0, 8);
  console.log(label);
  console.log(&#96;  ConfigMap name      : &#36;{find(docs, 'ConfigMap').metadata.name}&#96;);
  console.log(&#96;  Deployment envFrom  : &#36;{dep.spec.template.spec.containers[0].envFrom[0].configMapRef.name}&#96;);
  console.log(&#96;  template fingerprint: &#36;{template}   (our own sha256, only to see "changed or not")&#96;);
}

show('1) LOG_LEVEL=debug');
fs.writeFileSync(file, original.replace('LOG_LEVEL=debug', 'LOG_LEVEL=info'));
show('2) LOG_LEVEL=info');
fs.writeFileSync(file, original);
show('3) back to LOG_LEVEL=debug');</code></pre>
<p><strong>05-bay.mjs</strong></p>
<pre><code class="language-javascript">// 05 — build each trap folder with the real kubectl and report what came out.
import { build, find, ROOT } from './kz.mjs';

const bay = (name) =&gt; build(&#96;&#36;{ROOT}/bay/&#36;{name}&#96;);
const containers = (docs) =&gt; find(docs, 'Deployment').spec.template.spec.containers
  .map((c) =&gt; &#96;&#36;{c.name} (image: &#36;{c.image ?? 'MISSING'})&#96;).join(' + ');
const firstLine = (s) =&gt; s.split('&#92;n')[0].replaceAll(process.cwd() + '/', '');

let r = bay('sai-ten-container');
console.log('[sai-ten-container] build ok:', r.ok);
console.log('  containers:', containers(r.docs));

r = bay('sai-muc-tieu');
console.log('[sai-muc-tieu] build ok:', r.ok);
console.log(' ', firstLine(r.warn).split(': no matches for Id')[0]);

r = bay('json-chi-so');
console.log('[json-chi-so] build ok:', r.ok);
console.log('  containers:', containers(r.docs));

r = bay('doi-selector');
console.log('[doi-selector] build ok:', r.ok);
console.log('  Deployment selector:', JSON.stringify(find(r.docs, 'Deployment').spec.selector.matchLabels));
console.log('  Service selector   :', JSON.stringify(find(r.docs, 'Service').spec.selector));

r = bay('nhan-cu');
console.log('[nhan-cu] build ok:', r.ok);
console.log(' ', r.warn);

r = bay('niem-phong-tien-to');
console.log('[niem-phong-tien-to] build ok:', r.ok);
console.log('  SealedSecret name        :', find(r.docs, 'SealedSecret').metadata.name);
console.log('  Pod envFrom.secretRef    :', find(r.docs, 'Pod').spec.containers[0].envFrom[0].secretRef.name);

r = bay('crd-danh-sach');
console.log('[crd-danh-sach] build ok:', r.ok);
console.log('  devices after patch:', JSON.stringify(find(r.docs, 'LabRoom').spec.devices));

r = bay('ngoai-goc');
console.log('[ngoai-goc] build ok:', r.ok);
console.log(' ', firstLine(r.warn).replace(/^.*?security; /, 'security; '));</code></pre>
<p><strong>06-mo-phong-gop.mjs</strong></p>
<pre><code class="language-javascript">// 06 — a tiny home-made merge, to SEE the idea "lists are merged by a key".
import fs from 'node:fs';
import yaml from 'js-yaml';
import { build, find, ROOT } from './kz.mjs';

const MERGE_KEYS = { containers: 'name', env: 'name', ports: 'containerPort' };
const isMap = (v) =&gt; v !== null &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v);

function merge(base, patch, field, log, path) {
  if (Array.isArray(patch) &amp;&amp; Array.isArray(base) &amp;&amp; MERGE_KEYS[field]) {
    const key = MERGE_KEYS[field];
    const out = [...base];
    for (const item of patch) {
      const i = out.findIndex((x) =&gt; x[key] === item[key]);
      log.push(&#96;&#36;{path}: &#36;{key}=&#36;{item[key]} &#36;{i &gt;= 0 ? 'found, merge into it' : 'NOT found, add a new item'}&#96;);
      if (i &gt;= 0) out[i] = merge(out[i], item, field, log, &#96;&#36;{path}[&#36;{item[key]}]&#96;);
      else out.push(item);
    }
    return out;
  }
  if (isMap(patch) &amp;&amp; isMap(base)) {
    const out = { ...base };
    for (const [k, v] of Object.entries(patch)) out[k] = merge(base[k], v, k, log, path ? &#96;&#36;{path}.&#36;{k}&#96; : k);
    return out;
  }
  if (base !== undefined &amp;&amp; base !== patch) log.push(&#96;&#36;{path}: &#36;{JSON.stringify(base)} -&gt; &#36;{JSON.stringify(patch)}&#96;);
  if (base === undefined) log.push(&#96;&#36;{path}: added&#96;);
  return patch;
}

const load = (f) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{f}&#96;, 'utf8'));
const base = load('k8s/base/deployment.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/manage-kubernetes-objects/update-api-object-kubectl-patch/');
console.log('keeps: strategic merge by merge key. skips: all but 3 keys, $patch directives, schema.');
for (const [title, patchFile] of [
  ['prod patch', 'k8s/overlays/prod/patch-api.yaml'],
  ['wrong container name', 'bay/sai-ten-container/patch.yaml'],
]) {
  const patch = load(patchFile);
  const log = [];
  const result = merge(base.spec, patch.spec, 'spec', log, 'spec');
  console.log(&#96;&#92;n== &#36;{title}: &#36;{patchFile}&#96;);
  for (const line of log) console.log('  ' + line);
  console.log('  containers in result:', result.template.spec.containers.map((c) =&gt; c.name).join(', '));
}

// compare with the real tool
const real = find(build(&#96;&#36;{ROOT}/bay/sai-ten-container&#96;).docs, 'Deployment');
console.log('&#92;nreal kubectl kustomize, same wrong patch:',
  real.spec.template.spec.containers.map((c) =&gt; c.name).join(', '));</code></pre>
<p><strong>07-chot-prod.mjs</strong></p>
<pre><code class="language-javascript">// 07 — a gate for CI: check the RENDERED production YAML, not the patch files.
import { build, find, ROOT } from './kz.mjs';

const dir = process.argv[2] ?? &#96;&#36;{ROOT}/k8s/overlays/prod&#96;;
const r = build(dir);
if (!r.ok) {
  console.log('BUILD FAILED:', r.warn.split('&#92;n')[0]);
  process.exit(1);
}
const dep = find(r.docs, 'Deployment');
const cm = find(r.docs, 'ConfigMap');
const containers = dep.spec.template.spec.containers;

const rules = [
  ['namespace is labflow-prod', r.docs.every((d) =&gt; d.kind === 'Namespace' || d.metadata.namespace === 'labflow-prod')],
  ['at least 2 replicas', dep.spec.replicas &gt;= 2],
  ['every container has an image', containers.every((c) =&gt; c.image)],
  ['image tag is pinned (has a tag, not latest)', containers.every((c) =&gt; /(:(?!latest$)[&#92;w.-]+|@sha256:[a-f0-9]{64})$/.test(c.image ?? ''))],
  ['every container has a memory request and limit', containers.every((c) =&gt; c.resources?.requests?.memory &amp;&amp; c.resources?.limits?.memory)],
  ['LOG_LEVEL is not debug', cm.data.LOG_LEVEL !== 'debug'],
  ['no plain Secret with values in the output', !r.docs.some((d) =&gt; d.kind === 'Secret' &amp;&amp; (d.data || d.stringData))],
];
let failed = 0;
for (const [name, ok] of rules) {
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{name}&#96;);
  if (!ok) failed++;
}
console.log(failed ? &#96;blocked: &#36;{failed} rule(s) failed&#96; : 'allowed');
process.exitCode = failed ? 1 : 0;</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>From the project folder, run <code>03-so-sanh.mjs</code>. Point out which line in <code>k8s/overlays/prod/</code> causes each difference in the prod column.</li>
<li>In <code>k8s/overlays/prod/patch-api.yaml</code> change <code>name: api</code> to <code>name: app</code>. Predict, then run <code>07-chot-prod.mjs</code>. Restore <code>api</code>.</li>
<li>In <code>k8s/overlays/prod/kustomization.yaml</code> change <code>count: 3</code> to <code>count: 1</code> and run the gate again. Restore <code>3</code>.</li>
<li>Copy <code>k8s/overlays/dev</code> to <code>k8s/overlays/demo</code>, change the namespace to <code>labflow-demo</code> (also in <code>namespace.yaml</code>) and add <code>replicas</code> for 2 copies. Build it with <code>kubectl kustomize</code>.</li>
<li>If you have a cluster: do section 10.</li>
</ol>
<p><strong>Done when:</strong> step 2 prints <code>blocked: 3 rule(s) failed</code> (a container without an image, an unpinned image, a missing limit); step 3 prints <code>FAIL  at least 2 replicas</code>; in step 4 the build has <code>namespace: labflow-demo</code> and <code>replicas: 2</code> while not one character of <code>k8s/base/</code> changed. The chapter’s project milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">lesson 4.5</a>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">base</span><span class="v">Manifests shared by every environment.</span></div>
<div class="kv"><span class="k">overlay</span><span class="v">A folder pointing at a base and recording only differences.</span></div>
<div class="kv"><span class="k">patch</span><span class="v">A fragment saying exactly what to change.</span></div>
<div class="kv"><span class="k">strategic merge patch</span><span class="v">Pairs list items by merge key.</span></div>
<div class="kv"><span class="k">JSON patch</span><span class="v">Operations on a path, such as add, replace, remove.</span></div>
<div class="kv"><span class="k">generator</span><span class="v">Creates a ConfigMap or Secret with a hash in its name.</span></div>
<div class="kv"><span class="k">component</span><span class="v">An optional bundle of changes an overlay can plug in.</span></div>
<div class="kv"><span class="k">drift</span><span class="v">Two places that should match slowly diverging.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The base keeps the shared part, overlays record only differences; there are no templates to fill.</li>
<li>Kustomize runs on your machine or in CI; the cluster only receives ordinary YAML.</li>
<li>Generators rename by content, so a config change triggers a rollout.</li>
<li>A mistyped container name adds a container; an index-based change can hit the wrong one.</li>
<li>Always read and check the final build of every overlay before applying.</li>
<li>For one VPS, Compose is enough; with Kubernetes and several environments, overlays pay off.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Managing objects with Kustomize</span><span class="lc-sub">Generators, base/overlay, patches and the -k commands.</span></span>
</a>
<a class="link-card" href="https://kubectl.docs.kubernetes.io/references/kustomize/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kustomization reference</span><span class="lc-sub">Look up each field: images, replicas, labels, patches, components.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2018/05/29/introducing-kustomize-template-free-configuration-customization-for-kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Introducing Kustomize (2018)</span><span class="lc-sub">Why the template-free approach was chosen.</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">kustomize.io</span><span class="lc-sub">The project home page and the standalone install.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Kustomize</span>
<h2>Một bộ manifest gốc, mỗi môi trường chỉ ghi phần khác đi</h2>
<p class="lead">Dev cần 1 bản sao và log chi tiết, prod cần 3 bản sao và log gọn. Làm sao không phải chép cả thư mục YAML thành hai bản? Học xong, bạn tự dựng được base (bộ gốc) và overlay (lớp phủ) cho dev, staging, prod, đọc được kết quả trước khi áp, và biết các chỗ Kustomize im lặng làm sai.</p>
<p><strong>Manifest</strong> là tệp YAML mô tả đối tượng bạn muốn cụm có. Phần lớn bài chạy được <em>không cần cụm</em>: lệnh <code>kubectl kustomize</code> chỉ đọc tệp trên máy bạn rồi in YAML ra. Bạn cần <code>kubectl</code>, Node 22 trở lên và <code>npm install js-yaml@4</code>. Phần áp lên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy VPS 14.1 — Dev, staging và production: một ảnh, nhiều cấu hình</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5 — Nhiều file: dev với prod</a>: cùng một ảnh chạy ở mọi môi trường, còn cấu hình tách ra ngoài và chồng thêm theo từng nơi. Bài này không giảng lại lý do, mà làm đúng ý đó cho đối tượng Kubernetes.</p></div>

<h3>1. Chép thư mục là cách nhanh nhất để hai môi trường lệch nhau</h3>
<p>Đồ án SWP391 của nhóm bạn có thư mục <code>k8s-dev/</code> với Deployment, Service, Ingress. Gần ngày bảo vệ, ai đó chép nguyên thành <code>k8s-prod/</code> rồi sửa vài dòng. Tuần sau, một bạn thêm <code>readinessProbe</code> (câu hỏi “đã sẵn sàng nhận khách chưa?”) vào bản dev và quên bản prod. Không có lỗi nào hiện ra. Hai bản chỉ lặng lẽ khác nhau, và bạn phát hiện đúng lúc demo. Hiện tượng này gọi là <strong>drift</strong> (trôi lệch).</p>
<p><strong>Kustomize</strong> giải quyết bằng cách giữ <em>một</em> bộ gốc, rồi mỗi môi trường chỉ ghi <em>phần khác</em>. <strong>Liên tưởng:</strong> chuỗi quán ăn có một bộ hồ sơ mở chi nhánh chuẩn. Chi nhánh trung tâm không chép lại cả quyển. Họ kẹp thêm một tờ: “ở đây 3 tổ bếp, đóng cửa muộn hơn”. Sửa quyển gốc thì mọi chi nhánh đều nhận.</p>
<ul>
<li>Kustomize <strong>không dùng chỗ trống để điền</strong> (template, khuôn mẫu). Tệp gốc vẫn là YAML Kubernetes bình thường, đọc được, áp được.</li>
<li>Nó là dự án con của SIG CLI (nhóm phụ trách công cụ dòng lệnh của Kubernetes), được giới thiệu trên blog kubernetes.io ngày 29/05/2018.</li>
<li>Từ kubectl 1.14 nó có sẵn trong <code>kubectl</code>: <code>kubectl kustomize &lt;thư mục&gt;</code> để xem, <code>kubectl apply -k &lt;thư mục&gt;</code> để áp.</li>
</ul>

<h3>2. Cấu trúc: base và overlay</h3>
<p><strong>Base</strong> (bộ gốc) chứa những gì mọi môi trường giống nhau. <strong>Overlay</strong> (lớp phủ) trỏ về base rồi ghi phần khác. Mỗi thư mục có một tệp tên cố định <code>kustomization.yaml</code>, là mục lục của thư mục đó. Cây thư mục của bài, đặt trong <code>chay/k8s-4-4-kustomize/</code>:</p>
<pre><code class="language-text">k8s/
  base/                kustomization.yaml  deployment.yaml  service.yaml  ingress.yaml
  components/tls/      kustomization.yaml  add-tls.yaml
  overlays/dev/        kustomization.yaml  namespace.yaml
  overlays/staging/    kustomization.yaml  namespace.yaml
  overlays/prod/       kustomization.yaml  namespace.yaml  patch-api.yaml</code></pre>
<p>Tệp mục lục của base: <code>resources</code> liệt kê manifest, còn <code>configMapGenerator</code> (bộ sinh ConfigMap, tức thực đơn dán tường đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>) tạo ConfigMap từ danh sách <code>khoá=giá trị</code>.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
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
      - BOOKING_ENABLED=true</code></pre>
<p>Deployment trong base là một API tí hon bằng busybox: ghi ba biến môi trường vào một trang rồi phục vụ trang đó ở cổng 8080. Nhờ vậy lát nữa bạn gọi vào là biết mình đang ở môi trường nào.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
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
            - 'mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL booking=$BOOKING_ENABLED" &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www'
          ports:
            - name: http
              containerPort: 8080
          envFrom:
            - configMapRef:
                name: labflow-env
          resources:
            requests:
              cpu: 10m
              memory: 16Mi
          readinessProbe:
            httpGet:
              path: /
              port: http</code></pre>
<p>Còn đây là overlay của dev. Đọc từ trên xuống: đặt namespace (khu riêng trong cụm), kéo base vào, gắn nhãn, trộn thêm cấu hình, vá tên miền của Ingress.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-dev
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
      - LOG_LEVEL=debug
patches:
  - target:
      kind: Ingress
      name: labflow
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: labflow-dev.test</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · base</span><span class="lz-t">manifest chung</span><span class="lz-d">Deployment, Service, Ingress, cấu hình mặc định.</span></div>
<div class="lz-step"><span class="lz-k">2 · overlay</span><span class="lz-t">phần khác đi</span><span class="lz-d">Namespace, số bản sao, ảnh, cấu hình, bản vá.</span></div>
<div class="lz-step"><span class="lz-k">3 · dựng</span><span class="lz-t">kubectl kustomize</span><span class="lz-d">Chạy trên máy bạn hoặc CI, ra YAML thuần.</span></div>
<div class="lz-step"><span class="lz-k">4 · áp</span><span class="lz-t">kubectl apply -k</span><span class="lz-d">Gửi đúng YAML đã dựng tới API server.</span></div>
</div>

<h3>3. Xem bản dựng thật của dev</h3>
<p>Chương trình 02 chỉ gọi <code>kubectl kustomize</code> cho overlay dev. Bạn cũng gõ thẳng được:</p>
<pre><code class="language-bash">kubectl kustomize chay/k8s-4-4-kustomize/k8s/overlays/dev
node chay/k8s-4-4-kustomize/02-dung-dev.mjs</code></pre>
<p>Kết quả thật trên máy soạn (kubectl v1.34.1, Kustomize v5.7.1 đi kèm; không có cụm):</p>
<div class="out">apiVersion: v1
kind: Namespace
metadata:
  labels:
    env: dev
  name: labflow-dev
---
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
  namespace: labflow-dev
---
apiVersion: v1
kind: Service
metadata:
  labels:
    env: dev
  name: labflow-api
  namespace: labflow-dev
spec:
  ports:
  - port: 80
    targetPort: http
  selector:
    app: labflow-api
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    env: dev
  name: labflow-api
  namespace: labflow-dev
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - args:
        - mkdir -p /tmp/www &amp;&amp; echo "env=$APP_ENV log=$LOG_LEVEL booking=$BOOKING_ENABLED"
          &gt; /tmp/www/index.html &amp;&amp; exec httpd -f -p 8080 -h /tmp/www
        command:
        - sh
        - -c
        envFrom:
        - configMapRef:
            name: labflow-env-9htf82d729
        image: busybox:1.36
        name: api
        ports:
        - containerPort: 8080
          name: http
        readinessProbe:
          httpGet:
            path: /
            port: http
        resources:
          requests:
            cpu: 10m
            memory: 16Mi
      terminationGracePeriodSeconds: 2
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  labels:
    env: dev
  name: labflow
  namespace: labflow-dev
spec:
  rules:
  - host: labflow-dev.test
    http:
      paths:
      - backend:
          service:
            name: labflow-api
            port:
              number: 80
        path: /
        pathType: Prefix</div>
<p>Hãy tìm năm điều:</p>
<ul>
<li>Mọi đối tượng đã có <code>namespace: labflow-dev</code>, dù base không hề ghi namespace.</li>
<li>Nhãn <code>env: dev</code> nằm ở <code>metadata</code> của đối tượng, nhưng <em>không</em> nằm trong selector hay Pod template.</li>
<li>ConfigMap tên <code>labflow-env-9htf82d729</code>: có thêm đuôi.</li>
<li>Deployment trỏ đúng tên có đuôi đó. Bạn không sửa tay dòng nào.</li>
<li><code>LOG_LEVEL: debug</code> đè giá trị <code>info</code>, còn <code>BOOKING_ENABLED</code> giữ từ base.</li>
</ul>
<div class="callout warn"><p><strong>Chú ý:</strong> bản dựng được <em>viết lại</em>: khoá xếp theo thứ tự khác, chú thích và cách thụt lề của bạn không còn. Điều đó bình thường. Cụm chỉ quan tâm nội dung.</p></div>

<h3>4. Overlay đổi được những gì</h3>
<p>Overlay của prod dùng gần đủ các công cụ hay gặp:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-prod
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      env: prod
    includeTemplates: true
images:
  - name: busybox
    newTag: "1.36.1"
replicas:
  - name: labflow-api
    count: 3
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=warn
patches:
  - path: patch-api.yaml</code></pre>
<table><thead><tr><th>Trường</th><th>Làm gì</th><th>Nhớ</th></tr></thead><tbody>
<tr><td><code>namespace</code></td><td>Đặt namespace cho mọi đối tượng</td><td>Namespace vẫn phải tồn tại, nên bài kèm <code>namespace.yaml</code></td></tr>
<tr><td><code>namePrefix</code>, <code>nameSuffix</code></td><td>Thêm đầu hoặc đuôi vào tên</td><td>Tham chiếu mà Kustomize hiểu được sửa theo (xem mục 8)</td></tr>
<tr><td><code>labels</code></td><td>Gắn nhãn</td><td><code>includeTemplates</code>: gắn cả vào Pod. <code>includeSelectors</code>: gắn cả vào selector (cẩn thận)</td></tr>
<tr><td><code>images</code></td><td>Đổi tên ảnh, tag hoặc digest (mã băm của ảnh)</td><td>Khớp theo <em>tên ảnh</em>, không theo tên container</td></tr>
<tr><td><code>replicas</code></td><td>Đổi số bản sao</td><td>Khớp theo tên đối tượng; trường số lượng là <code>count</code></td></tr>
<tr><td><code>configMapGenerator</code></td><td>Sinh hoặc trộn ConfigMap</td><td><code>behavior</code>: <code>create</code> (mặc định), <code>merge</code>, <code>replace</code></td></tr>
<tr><td><code>patches</code></td><td>Vá bất kỳ trường nào</td><td>Mục 6</td></tr>
</tbody></table>
<p>Vài điều dễ hiểu sai:</p>
<ul>
<li><code>images: name: busybox</code> đổi <em>mọi</em> container dùng ảnh <code>busybox</code>, kể cả sidecar (container phụ chạy kèm) nếu nó cùng ảnh.</li>
<li>Nếu sau này có <strong>HPA</strong> (bộ tự tăng giảm số bản sao, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>), manifest không được giành quyền đặt số bản sao với nó. Chỉ bỏ khối <code>replicas:</code> trong kustomization là <em>chưa đủ</em>: <code>k8s/base/deployment.yaml</code> vẫn ghi <code>spec.replicas: 1</code>, nên mỗi lần áp lại kéo số bản sao về 1. Phải bỏ <em>cả hai</em>: khối <code>replicas:</code> và dòng <code>spec.replicas</code> trong manifest base (hoặc giữ base, rồi dùng bản vá xoá <code>/spec/replicas</code> ở đúng overlay có HPA).</li>
<li><strong>Cẩn thận ở lần gỡ đầu tiên</strong> trên Deployment đang chạy: trường bị bỏ trở về mặc định là 1, nên số Pod có thể tụt về 1 một lần. Hãy làm theo mục “Migrating Deployments and StatefulSets to horizontal autoscaling” trong <a href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">tài liệu HPA chính thức</a> trước khi áp. Với cách áp mặc định (client-side), tài liệu bảo chạy <code>kubectl apply edit-last-applied deployment/&lt;tên&gt;</code>, xoá <code>spec.replicas</code> trong trình soạn thảo, lưu, rồi mới xoá khỏi tệp.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn nhãn môi trường vào cả selector.</strong> <code>includeSelectors: true</code> (hoặc trường cũ <code>commonLabels</code>) nhét nhãn vào selector của Deployment và Service. <strong>Selector</strong> là câu “tôi quản lý các Pod mang thẻ này” (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>). Selector của Deployment <code>apps/v1</code> <em>không đổi được sau khi tạo</em>. Thêm kiểu này vào một app đang chạy thì bạn bị <strong>áp dở dang</strong>: <code>apply</code> xử lý <em>từng đối tượng một</em>, Deployment báo lỗi nhưng Service vẫn đổi. App có thể sập. Dùng <code>labels</code> với <code>includeTemplates</code> là đủ để lọc Pod.</p></div>
<div class="out">[doi-selector] build ok: true
  Deployment selector: {"app":"labflow-api","env":"prod"}
  Service selector   : {"app":"labflow-api","env":"prod"}
[nhan-cu] build ok: true
  # Warning: 'commonLabels' is deprecated. Please use 'labels' instead. Run 'kustomize edit fix' to update your Kustomization automatically.</div>
<p>Hai khối trên là kết quả thật của hai thư mục <code>bay/doi-selector</code> và <code>bay/nhan-cu</code>. Bản dựng vẫn “thành công”, lỗi chỉ hiện khi áp lên một app đã tồn tại. Dòng cảnh báo cuối nói <code>commonLabels</code> đã lỗi thời. Trong repo cũ bạn cũng sẽ gặp <code>bases</code> và <code>patchesStrategicMerge</code>, nay thay bằng <code>resources</code> và <code>patches</code>.</p>

<p>Chuyện xảy ra khi bạn <code>apply -k</code> bản có selector mới lên app đang chạy (suy từ cách <code>apply</code> hoạt động; máy soạn không có cụm nên chưa chạy):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">Đang chạy tốt</span><span class="lz-d">Service chọn <code>app: labflow-api</code>. Pod mang nhãn đó nên nằm trong danh sách endpoint (địa chỉ nhận request).</span></div>
<div class="lz-step"><span class="lz-k">Deployment</span><span class="lz-t">Bị từ chối</span><span class="lz-d">Selector bất biến. Deployment giữ nguyên, nên Pod <em>không</em> được thêm nhãn <code>env: prod</code>.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Vẫn được cập nhật</span><span class="lz-d">Selector của Service đổi được, giờ đòi thêm <code>env: prod</code>.</span></div>
<div class="lz-step"><span class="lz-k">Hậu quả</span><span class="lz-t">Đứt kết nối</span><span class="lz-d">Không Pod nào khớp: Service hết endpoint, dù Pod vẫn Running.</span></div>
</div>
<div class="callout danger"><p><strong>Lệnh báo lỗi không có nghĩa là cụm chưa đổi gì.</strong></p><ul>
<li><strong>Trước khi áp:</strong> chạy <code>kubectl diff -k</code>, đọc cả phần khác biệt lẫn thông báo lỗi. Thấy selector đổi hoặc lỗi <code>field is immutable</code> thì dừng.</li>
<li><strong>Phòng:</strong> không bật <code>includeSelectors</code> (hay <code>commonLabels</code>) trên app đang chạy.</li>
<li><strong>Đã lỡ:</strong> trả kustomization về selector cũ rồi áp lại, để Service chọn đúng Pod như trước. Kiểm bằng <code>kubectl get endpointslices -n &lt;namespace&gt;</code>: phải thấy lại địa chỉ Pod.</li>
</ul></div>

<h3>5. configMapGenerator: đổi cấu hình thì tên đổi, Pod được thay</h3>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">Bài 4.1</a> đã chỉ ra: sửa ConfigMap thì biến môi trường trong Pod đang chạy <em>không đổi</em>. Kustomize xử lý bằng cách gắn vào tên một <strong>hash</strong> (mã tóm tắt tính từ nội dung). Nội dung khác thì tên khác. Tên khác thì Pod template khác. Pod template khác thì Deployment tự rollout (thay Pod dần, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bạn sửa LOG_LEVEL</div><div class="lz-nsub">Chỉ một dòng trong overlay.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hash đổi, tên ConfigMap đổi</div><div class="lz-nsub">Một ConfigMap mới, cái cũ vẫn còn trong cụm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Deployment trỏ tên mới</div><div class="lz-nsub">Pod template đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rollout</div><div class="lz-nsub">Pod mới đọc giá trị mới. Quay lui được vì cấu hình cũ chưa mất.</div></div></div>
</div>
<p>Chương trình 04 chép <code>k8s/</code> sang <code>tmp/</code>, đổi một giá trị rồi đổi lại, và dựng cả ba lần bằng kubectl thật:</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/04-hash.mjs</code></pre>
<div class="out">1) LOG_LEVEL=debug
  ConfigMap name      : labflow-env-9htf82d729
  Deployment envFrom  : labflow-env-9htf82d729
  template fingerprint: a8c18801   (our own sha256, only to see "changed or not")
2) LOG_LEVEL=info
  ConfigMap name      : labflow-env-7h64tggt54
  Deployment envFrom  : labflow-env-7h64tggt54
  template fingerprint: 452ac835   (our own sha256, only to see "changed or not")
3) back to LOG_LEVEL=debug
  ConfigMap name      : labflow-env-9htf82d729
  Deployment envFrom  : labflow-env-9htf82d729
  template fingerprint: a8c18801   (our own sha256, only to see "changed or not")</div>
<p>Lần 1 và lần 3 ra đúng một tên: hash phụ thuộc nội dung, không phụ thuộc giờ chạy. Dấu vân tay (fingerprint) là của riêng chương trình này, chỉ để thấy template “đổi hay không”; Kubernetes tính hash của nó theo cách khác.</p>
<ul>
<li>Muốn giữ nguyên tên (vì một thứ bên ngoài Kustomize đọc đúng tên đó), có <code>generatorOptions: disableNameSuffixHash: true</code>. Khi đó bạn mất luôn việc tự rollout.</li>
<li><code>secretGenerator</code> làm tương tự cho Secret. Xem mục 8 trước khi dùng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>apply -k</code> dọn giúp đồ cũ.</strong> Mỗi lần đổi cấu hình, cụm có thêm một ConfigMap mới. Cái cũ ở lại. Tương tự, bạn xoá một tệp khỏi <code>resources</code> thì đối tượng tương ứng trong cụm <em>không</em> bị xoá. Hãy dọn có kiểm soát: giữ đủ bản cũ để quay lui, hoặc dùng công cụ GitOps có chức năng dọn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>).</p></div>

<h3>6. Patch: vá đúng chỗ cần đổi</h3>
<p><strong>Patch</strong> (bản vá) là mảnh YAML nói “đổi chỗ này”. Có hai kiểu.</p>
<p><strong>Kiểu 1: strategic merge patch</strong> (vá trộn có hiểu cấu trúc). Bạn viết một Deployment thiếu, chỉ gồm tên đối tượng và những trường muốn đổi:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  strategy:
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: api
          resources:
            requests:
              cpu: 100m
              memory: 64Mi
            limits:
              memory: 128Mi</code></pre>
<p>Điểm hay: danh sách <code>containers</code> không bị thay cả cục. Kustomize tìm phần tử có cùng <code>name</code> rồi trộn vào. <code>name</code> ở đây gọi là <strong>merge key</strong> (khoá dùng để ghép cặp). <strong>Liên tưởng:</strong> sửa sổ điểm danh theo mã số sinh viên, không theo số thứ tự.</p>
<p>Để thấy quy tắc này, chương trình 06 là một <em>mô phỏng</em> viết tay vài chục dòng, đọc chính các tệp của bài. Nó chỉ biết ba merge key và bỏ qua rất nhiều thứ Kustomize làm thật. Dòng cuối so với công cụ thật.</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/06-mo-phong-gop.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/manage-kubernetes-objects/update-api-object-kubectl-patch/
keeps: strategic merge by merge key. skips: all but 3 keys, $patch directives, schema.

== prod patch: k8s/overlays/prod/patch-api.yaml
  spec.strategy: added
  spec.template.spec.containers: name=api found, merge into it
  spec.template.spec.containers[api].resources.requests.cpu: "10m" -&gt; "100m"
  spec.template.spec.containers[api].resources.requests.memory: "16Mi" -&gt; "64Mi"
  spec.template.spec.containers[api].resources.limits: added
  containers in result: api

== wrong container name: bay/sai-ten-container/patch.yaml
  spec.template.spec.containers: name=app NOT found, add a new item
  containers in result: api, app

real kubectl kustomize, same wrong patch: app, api</div>
<p>Phần dưới là lỗi hay gặp nhất: gõ nhầm tên container <code>app</code> thay vì <code>api</code>. Không có thông báo nào. Bạn được <em>thêm một container mới</em>, không có ảnh. (Thứ tự hai container giữa mô phỏng và công cụ thật khác nhau, đừng dựa vào thứ tự.) Còn nếu gõ sai tên <em>đối tượng</em> thì Kustomize báo lỗi ngay:</p>
<div class="out">[sai-ten-container] build ok: true
  containers: app (image: MISSING) + api (image: busybox:1.36)
[sai-muc-tieu] build ok: false
  error: no resource matches strategic merge patch "Deployment.v1.apps/labflow-apl.[noNs]"</div>
<p>API server sẽ từ chối container không có ảnh khi bạn áp. Nhưng nếu container gõ nhầm lại có đủ <code>image</code>, bạn sẽ chạy thêm một container thừa mà không ai báo.</p>
<p><strong>Kiểu 2: JSON patch</strong> (danh sách thao tác theo đường dẫn). Mỗi thao tác có <code>op</code> và <code>path</code>; <code>add</code> và <code>replace</code> cần thêm <code>value</code>, còn <code>remove</code> thì không (ngoài ra còn <code>move</code>, <code>copy</code>, <code>test</code>). Overlay dev dùng nó để đổi <code>/spec/rules/0/host</code>. Số <code>0</code> nghĩa là phần tử đầu tiên. Đó chính là chỗ nguy hiểm.</p>
<p>Thư mục <code>bay/json-chi-so</code> thêm một sidecar bằng bản vá trộn, rồi đổi ảnh ở <code>containers/0</code> với ý định đổi ảnh của <code>api</code>:</p>
<div class="out">[json-chi-so] build ok: true
  containers: log-agent (image: busybox:1.36.1) + api (image: busybox:1.36)</div>
<p>Trong lần dựng này, vị trí 0 là <code>log-agent</code>, nên đổi nhầm container. Quy tắc chọn:</p>
<table><thead><tr><th>Việc</th><th>Nên dùng</th></tr></thead><tbody>
<tr><td>Đổi tài nguyên, env, thêm trường vào container</td><td>Strategic merge (ghép theo tên)</td></tr>
<tr><td>Xoá một trường, sửa đúng một phần tử không có merge key</td><td>JSON patch</td></tr>
<tr><td>Vá nhiều đối tượng cùng lúc</td><td><code>patches</code> kèm <code>target</code> (lọc theo kind, tên, nhãn)</td></tr>
</tbody></table>
<p>Thêm một ngoại lệ: với <strong>tài nguyên tự định nghĩa</strong> (loại đối tượng do công cụ cài thêm), Kustomize mặc định không biết merge key. Danh sách bị <em>thay cả cục</em>:</p>
<div class="out">[crd-danh-sach] build ok: true
  devices after patch: [{"count":8,"name":"oscilloscope"}]</div>
<p>Phòng lab có máy chiếu và 4 máy hiện sóng. Bản vá chỉ muốn tăng số máy hiện sóng lên 8, và máy chiếu biến mất khỏi kết quả. Khi vá loại đối tượng lạ, hãy ghi lại đủ cả danh sách, và luôn đọc bản dựng.</p>

<h3>7. Ba môi trường cạnh nhau, và component</h3>
<p>Chương trình 03 dựng cả ba overlay rồi đặt các giá trị cạnh nhau:</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/03-so-sanh.mjs</code></pre>
<div class="out">field            dev                     staging                 prod                    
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
objects          5                       5                       5</div>
<p>Đây là bảng bạn muốn đọc được trong một cái liếc: khác nhau ở đâu đều là <em>chủ ý</em> và có dòng tương ứng trong overlay. Mọi thứ còn lại đến từ cùng một base.</p>
<p>Cột <code>tls</code> chỉ staging có. Nó đến từ một <strong>component</strong> (mảnh cấu hình tuỳ chọn, overlay nào cần thì cắm vào). Khác base ở chỗ component không phải một app hoàn chỉnh, nó là “tính năng thêm”, ví dụ bật TLS (HTTPS, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>).</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1alpha1
kind: Component
patches:
  - target:
      kind: Ingress
      name: labflow
    path: add-tls.yaml</code></pre>
<pre><code class="language-yaml">- op: add
  path: /spec/tls
  value:
    - hosts:
        - labflow-staging.test
      secretName: labflow-tls</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-staging
resources:
  - namespace.yaml
  - ../../base
components:
  - ../../components/tls
labels:
  - pairs:
      env: staging
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=staging
patches:
  - target:
      kind: Ingress
      name: labflow
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: labflow-staging.test</code></pre>
<p>Component chỉ khai tên Secret <code>labflow-tls</code>, không tạo chứng chỉ. Nếu cắm nó vào prod nguyên trạng, tên miền trong đó vẫn là của staging. Muốn dùng chung, hãy đưa tên miền ra khỏi component hoặc vá lại ở overlay.</p>

<h3>8. Secret và Kustomize: tiện, nhưng đừng đưa giá trị vào Git</h3>
<p><code>secretGenerator</code> đọc giá trị từ literal hoặc tệp rồi sinh Secret. Nhưng nếu literal hoặc tệp đó nằm trong repo thì mật khẩu cũng nằm trong repo. <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Bài 4.2</a>: base64 không phải mã hoá. Vì thế với repo dùng chung, mỗi overlay nên giữ <code>SealedSecret</code> hoặc <code>ExternalSecret</code> của riêng nó (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>).</p>
<p>Bài 4.3 đã hẹn một cái bẫy ở đây. Thư mục <code>bay/niem-phong-tien-to</code> đặt <code>namePrefix: dev-</code> cho một SealedSecret và một Pod đọc Secret:</p>
<div class="out">[niem-phong-tien-to] build ok: true
  SealedSecret name        : dev-labflow-db
  Pod envFrom.secretRef    : labflow-db</div>
<p>SealedSecret bị đổi tên, còn Pod vẫn trỏ tên cũ. Kustomize không biết SealedSecret sẽ “đẻ” ra Secret. Thêm nữa, bản niêm phong mặc định gắn chặt với tên và namespace, nên đổi tên là controller không mở được.</p>
<div class="callout warn"><p><strong>Cách làm:</strong> niêm phong riêng cho từng môi trường, đúng tên và namespace cuối cùng. Đừng để overlay đổi tên hay namespace của một bản đã niêm phong ở nơi khác.</p></div>

<h3>9. Đọc bản dựng trước khi áp, và để máy đọc giúp</h3>
<p>Review (đọc duyệt) bản vá thôi chưa đủ. Một bản vá 5 dòng đúng cú pháp vẫn có thể ra kết quả sai, như ba cái bẫy trên. Thứ cần kiểm là <strong>bản dựng cuối</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1</span><span class="lz-v">Dựng được: <code>kubectl kustomize</code> thoát mã 0.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2</span><span class="lz-v">Đúng luật của đội: chốt tự viết đọc YAML đã dựng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3</span><span class="lz-v">So với cụm thật: <code>kubectl diff -k</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4</span><span class="lz-v">Chạy được thật: rollout thành công và gọi thử đường chính.</span></div>
</div>
<p>Chương trình 07 là tầng 2. Nó chạy bảy luật trên overlay prod:</p>
<pre><code class="language-bash">node chay/k8s-4-4-kustomize/07-chot-prod.mjs
node chay/k8s-4-4-kustomize/07-chot-prod.mjs chay/k8s-4-4-kustomize/k8s/overlays/dev</code></pre>
<div class="out">PASS  namespace is labflow-prod
PASS  at least 2 replicas
PASS  every container has an image
PASS  image tag is pinned (has a tag, not latest)
PASS  every container has a memory request and limit
PASS  LOG_LEVEL is not debug
PASS  no plain Secret with values in the output
allowed</div>
<p>Đưa nhầm overlay dev vào chốt thì bị chặn (mã thoát 1, CI sẽ dừng):</p>
<div class="out">FAIL  namespace is labflow-prod
FAIL  at least 2 replicas
PASS  every container has an image
PASS  image tag is pinned (has a tag, not latest)
FAIL  every container has a memory request and limit
FAIL  LOG_LEVEL is not debug
PASS  no plain Secret with values in the output
blocked: 4 rule(s) failed</div>
<p>Giới hạn: chốt này chỉ biết một Deployment và một ConfigMap, và chỉ kiểm điều ta dạy nó. Nó không thay được việc API server kiểm lược đồ (schema) khi áp.</p>

<h3>10. Chạy trên cụm kind của bạn</h3>
<p>Gõ lần lượt từ thư mục dự án. <code>port-forward</code> mở một đường hầm tạm từ máy bạn vào Service; nó giữ cửa sổ terminal, nên chạy <code>curl</code> ở cửa sổ thứ hai.</p>
<pre><code class="language-bash">cd chay/k8s-4-4-kustomize/k8s

kubectl diff -k overlays/dev
kubectl apply -k overlays/dev
kubectl apply -k overlays/prod

<span class="tok-comment"># chờ cả hai môi trường sẵn sàng</span>
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl rollout status deployment/labflow-api -n labflow-prod
kubectl get deploy,pod,svc,ingress,configmap -n labflow-dev
kubectl get deploy,pod -n labflow-prod

<span class="tok-comment"># cửa sổ 1</span>
kubectl port-forward -n labflow-dev service/labflow-api 19901:80
<span class="tok-comment"># cửa sổ 2</span>
curl http://127.0.0.1:19901/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lần đầu, <code>diff</code> sẽ báo namespace <code>labflow-dev</code> not found. Đây là điều bình thường: <code>diff</code> nhờ API server chạy thử (dry-run), mà namespace chưa có, nên cứ <code>apply</code>. Từ lần sau <code>diff</code> mới so được (mã thoát 0 = không khác, 1 = có khác biệt, lớn hơn 1 = lỗi). Sau khi áp, Deployment ở dev có READY 1/1, ở prod là 3/3; Pod ở trạng thái Running. Ingress được tạo nhưng chưa phục vụ gì nếu cụm không có Ingress controller. <strong>Đạt khi:</strong> <code>curl</code> trả đúng dòng <code>env=dev log=debug booking=true</code>.</p></div>
<p>Giờ đổi <code>LOG_LEVEL=debug</code> thành <code>LOG_LEVEL=info</code> trong <code>overlays/dev/kustomization.yaml</code>:</p>
<pre><code class="language-bash">kubectl diff -k overlays/dev
kubectl apply -k overlays/dev
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl get configmap -n labflow-dev
kubectl rollout undo deployment/labflow-api -n labflow-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>diff</code> cho thấy một ConfigMap mới và dòng tên ConfigMap trong Deployment đổi. Sau khi áp, có <em>hai</em> ConfigMap bắt đầu bằng <code>labflow-env-</code>. Chạy lại <code>port-forward</code> rồi <code>curl</code>: thấy <code>log=info</code>. Sau <code>rollout undo</code>, làm lại: thấy <code>log=debug</code>. <strong>Đạt khi:</strong> đủ hai lần đổi đó. Lưu ý: tệp trong Git lúc này vẫn ghi <code>info</code>, lệch với cụm. <code>undo</code> chỉ để cứu gấp, sau đó phải sửa Git cho khớp.</p></div>
<p>Dọn dẹp khi xong:</p>
<pre><code class="language-bash">kubectl delete -k overlays/dev
kubectl delete -k overlays/prod</code></pre>
<div class="callout danger"><p><code>delete -k</code> xoá mọi thứ bản dựng liệt kê, <strong>kể cả Namespace</strong>, và xoá namespace là xoá mọi thứ nằm trong đó. Chỉ dùng trên cụm thử. Trước khi gõ, kiểm cụm đang chọn bằng <code>kubectl config current-context</code>.</p></div>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">máy bạn / CI</span><span class="lz-t">Kustomize</span><span class="lz-d">Đọc base và overlay, trộn, ra YAML. Chưa chạm cụm.</span></div>
<div class="lz-step"><span class="lz-k">control plane</span><span class="lz-t">API server → etcd</span><span class="lz-d">Nhận từng đối tượng thường, kiểm, lưu. Không biết overlay là gì.</span></div>
<div class="lz-step"><span class="lz-k">control plane</span><span class="lz-t">controller, scheduler</span><span class="lz-d">Deployment tạo ReplicaSet và Pod, scheduler chọn node.</span></div>
<div class="lz-step"><span class="lz-k">node</span><span class="lz-t">kubelet</span><span class="lz-d">Kéo ảnh, đọc ConfigMap, chạy container, chạy readiness probe.</span></div>
</div>
<p>Hệ quả: trong cụm không có gì ghi “đối tượng này từ overlay prod”, trừ nhãn bạn tự gắn. Nguồn sự thật là thư mục trong Git.</p>

<h3>12. Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu</strong> hai người cùng <code>apply -k</code> hai nhánh khác nhau lên prod? Người sau đè người trước. Kustomize không xếp hàng ai cả. cuongthai.com từng gặp đúng loại chuyện này ngoài Kubernetes: ngày 03/07/2026 hai quy trình deploy đua nhau làm feed trả lỗi 500. Cách chặn nằm ở quy trình (một đường deploy duy nhất), không ở công cụ dựng YAML.</li>
<li><strong>Nếu</strong> ảnh mới dựng được nhưng chạy là chết? Kustomize không biết. Ngày 18/08/2026, một ảnh backend dựng bằng nhầm Dockerfile làm API của cuongthai.com chết 502 khoảng bảy phút. Trên Kubernetes, thứ đỡ được là readiness probe cùng <code>maxUnavailable: 0</code> trong bản vá prod: Pod mới không sẵn sàng thì Pod cũ chưa bị gỡ.</li>
<li><strong>Nếu</strong> overlay dev trỏ nhầm vào khoá của prod? Test ghi rác vào dữ liệu thật. Ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật để lại 98 tệp rác trên bucket production. Tách overlay chỉ có ích khi mỗi overlay có khoá <em>riêng</em>.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Overlay là mã chạy production. Ai gộp được thay đổi vào <code>overlays/prod</code> thì đổi được ảnh đang chạy chỉ bằng ba dòng <code>images</code>. Kustomize còn cho <code>resources</code> trỏ tới một repo Git ở xa. Nếu bạn trỏ vào một <em>nhánh</em>, chủ repo đó (hoặc kẻ chiếm được nó) đổi nội dung là lần dựng sau của bạn nhận luôn. Phòng:</p>
<ul>
<li>Ghim <code>?ref=</code> vào mã commit đầy đủ, ví dụ dạng <code>https://github.com/org/repo//thu-muc?ref=&lt;commit&gt;</code>. Tag cũng được nhưng tag có thể bị dời.</li>
<li>Bắt buộc người thứ hai duyệt <code>overlays/prod</code>, và cho CI in bản dựng hoặc phần khác biệt vào yêu cầu gộp.</li>
<li>Quyền áp lên prod chỉ cấp cho CI hoặc công cụ GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</li>
</ul>
<p>Kustomize cũng có một chốt sẵn: mặc định không cho đọc <em>tệp</em> nằm ngoài thư mục của kustomization. Nhờ vậy một overlay lạ không dễ hút tệp bất kỳ trên máy dựng vào ConfigMap. Kết quả thật của <code>bay/ngoai-goc</code>:</p>
<div class="out">[ngoai-goc] build ok: false
  security; file 'chay/k8s-4-4-kustomize/bay/outside.txt' is not in or below 'chay/k8s-4-4-kustomize/bay/ngoai-goc'</div>

<h3>13. Kustomize hay Helm, và cuongthai.com có cần không</h3>
<table><thead><tr><th></th><th>Kustomize</th><th>Helm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a>)</th></tr></thead><tbody>
<tr><td>Cách đổi</td><td>Vá lên YAML thật</td><td>Điền giá trị vào khuôn</td></tr>
<tr><td>Cài thêm</td><td>Không, có sẵn trong kubectl</td><td>Cần <code>helm</code></td></tr>
<tr><td>Hợp với</td><td>App của chính đội, vài môi trường khác nhau ít</td><td>Đóng gói để người khác cài, nhiều tuỳ chọn</td></tr>
<tr><td>Quay lui theo gói</td><td>Không; dựa vào Git</td><td>Có khái niệm release và rollback</td></tr>
</tbody></table>
<p>Hai thứ không loại nhau. Nhiều đội cài phần mềm của người khác bằng Helm và quản app của mình bằng Kustomize.</p>
<div class="note-ct"><p><strong>cuongthai.com:</strong> một VPS chạy Docker Compose. Ở quy mô này, nếu cần “dev khác prod” thì có thể tách bằng tệp Compose chồng nhau và tệp môi trường, không cần Kubernetes lẫn Kustomize. Việc build ảnh ở máy nhà, VPS chỉ kéo và tráo vẫn đủ. Kustomize đáng dùng khi bạn <em>đã</em> chạy trên Kubernetes và có từ hai môi trường trở lên cùng một app, ví dụ đội ở công ty có dev, staging, prod. Đừng dựng cụm chỉ để được dùng overlay.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest nằm trong Git, thay đổi đi qua yêu cầu gộp có người duyệt, như mã.</li>
<li>CI dựng <em>mọi</em> overlay ở mỗi yêu cầu gộp. Sửa base cho dev mà làm vỡ prod thì thấy ngay.</li>
<li>Prod ghim ảnh theo tag bất biến theo quy ước hoặc theo digest. CI cập nhật dòng đó (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">bài 7.3</a>).</li>
<li>Không <code>kubectl apply</code> tay lên production. CI hoặc GitOps làm việc đó; lập trình viên thường chỉ được đọc.</li>
<li>Môi trường tách namespace, hoặc tách hẳn cụm khi cần cách ly mạnh. Thăng cấp (đưa cùng một ảnh từ dev lên prod) học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">bài 7.4</a>.</li>
<li>Giữ overlay mỏng. Overlay vá quá nhiều thì không ai đoán được bản cuối; lúc đó đưa phần chung về base hoặc component.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: “Base và overlay là gì?”</strong><br>Mẫu: Base chứa manifest chung; overlay trỏ tới base và chỉ ghi phần khác của một môi trường; <code>kubectl apply -k</code> dựng rồi áp. <em>Đào sâu:</em> “Vì sao không chép thành hai thư mục?” Vì sửa chung phải sửa hai nơi, sớm muộn sẽ lệch. <em>Lỗi hay gặp:</em> bảo overlay phải chép lại toàn bộ Deployment.</p>
<p><strong>1–2 năm: “Sửa ConfigMap rồi mà app vẫn dùng giá trị cũ. Kustomize giúp gì?”</strong><br>Mẫu: <code>configMapGenerator</code> gắn hash vào tên và sửa tham chiếu, nên Pod template đổi và Deployment rollout. <em>Đào sâu:</em> “Vì sao vẫn quay lui được?” ConfigMap cũ còn trong cụm, ReplicaSet cũ trỏ tới nó. <em>Lỗi hay gặp:</em> nói Kubernetes tự khởi động lại Pod mỗi khi ConfigMap đổi.</p>
<p><strong>1–2 năm: “Strategic merge patch khác JSON patch chỗ nào?”</strong><br>Mẫu: Kiểu đầu viết mảnh YAML, danh sách quen thuộc được ghép theo merge key như tên container; kiểu sau là thao tác theo đường dẫn, danh sách theo chỉ số. <em>Đào sâu:</em> “Rủi ro của mỗi kiểu?” Gõ sai tên thì thêm phần tử mới; chèn thêm phần tử thì chỉ số trỏ nhầm. <em>Lỗi hay gặp:</em> cho rằng mọi danh sách đều được trộn, kể cả ở tài nguyên tự định nghĩa.</p>
<p><strong>3+ năm: “Thiết kế repo manifest cho dev, staging, prod sao cho an toàn.”</strong><br>Mẫu: Base mỏng, overlay mỗi môi trường, bí mật riêng từng môi trường, CI dựng và kiểm mọi overlay, prod cần người duyệt, áp bằng CI hoặc GitOps, ảnh ghim tag hoặc digest. <em>Đào sâu:</em> “Sửa base thì sao để không đổ thẳng xuống prod?” Cho prod trỏ tới base theo một phiên bản đã ghim, hoặc thăng cấp theo bước và so bản dựng prod trước khi gộp. <em>Lỗi hay gặp:</em> dùng một nhánh Git cho mỗi môi trường rồi không biết chúng khác nhau chỗ nào.</p>

<h3>Mã đầy đủ của các tệp</h3>
<p>Chép vào <code>chay/k8s-4-4-kustomize/</code> đúng đường dẫn ghi trên mỗi khối. Các tệp đã in ở trên (base, overlay, component, <code>patch-api.yaml</code>) không lặp lại.</p>
<p><strong>k8s/base/service.yaml</strong></p>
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
<p><strong>k8s/base/ingress.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
spec:
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-api
                port:
                  number: 80</code></pre>
<p><strong>k8s/overlays/dev/namespace.yaml</strong> (staging và prod giống hệt, đổi tên thành <code>labflow-staging</code>, <code>labflow-prod</code>)</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev</code></pre>
<p>Các thư mục bẫy. Tệp <code>kustomization.yaml</code> ở đây bỏ hai dòng <code>apiVersion</code> và <code>kind</code> cho ngắn; kubectl vẫn nhận.</p>
<p><strong>bay/sai-ten-container/</strong> (<code>kustomization.yaml</code>, <code>patch.yaml</code>)</p>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
patches:
  - path: patch.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: app
          resources:
            limits:
              memory: 128Mi</code></pre>
<p><strong>bay/sai-muc-tieu/</strong> (<code>kustomization.yaml</code> giống trên; <code>patch.yaml</code>)</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-apl
spec:
  replicas: 5</code></pre>
<p><strong>bay/json-chi-so/</strong> (<code>kustomization.yaml</code>, <code>sidecar.yaml</code>)</p>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
patches:
  - path: sidecar.yaml
  - target:
      kind: Deployment
      name: labflow-api
    patch: |-
      - op: replace
        path: /spec/template/spec/containers/0/image
        value: busybox:1.36.1</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: log-agent
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<p><strong>bay/doi-selector/kustomization.yaml</strong> và <strong>bay/nhan-cu/kustomization.yaml</strong></p>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
labels:
  - pairs:
      env: prod
    includeSelectors: true</code></pre>
<pre><code class="language-yaml">resources:
  - ../../k8s/base
commonLabels:
  env: prod</code></pre>
<p><strong>bay/niem-phong-tien-to/</strong> (<code>kustomization.yaml</code>, <code>sealed.yaml</code> chứa bản mã giả, <code>pod.yaml</code>)</p>
<pre><code class="language-yaml">namePrefix: dev-
resources:
  - sealed.yaml
  - pod.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: labflow-dev
spec:
  encryptedData:
    DB_PASSWORD: AgFAKE-placeholder-not-real-ciphertext</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: db-client
  namespace: labflow-dev
spec:
  containers:
    - name: box
      image: busybox:1.36
      command: ["sleep", "3600"]
      envFrom:
        - secretRef:
            name: labflow-db</code></pre>
<p><strong>bay/crd-danh-sach/</strong> (<code>kustomization.yaml</code>, <code>room.yaml</code>, <code>patch.yaml</code>)</p>
<pre><code class="language-yaml">resources:
  - room.yaml
patches:
  - path: patch.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1
kind: LabRoom
metadata:
  name: a101
spec:
  devices:
    - name: projector
      count: 1
    - name: oscilloscope
      count: 4</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1
kind: LabRoom
metadata:
  name: a101
spec:
  devices:
    - name: oscilloscope
      count: 8</code></pre>
<p><strong>bay/ngoai-goc/kustomization.yaml</strong> (cần thêm tệp <code>bay/outside.txt</code> với một dòng chữ bất kỳ)</p>
<pre><code class="language-yaml">configMapGenerator:
  - name: leaked
    files:
      - ../outside.txt</code></pre>
<p><strong>kz.mjs</strong> (phần dùng chung)</p>
<pre><code class="language-javascript">// Phần dùng chung: chạy "kubectl kustomize" thật (chỉ client, không cần cụm).
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export const ROOT = 'chay/k8s-4-4-kustomize';

export function build(dir) {
  const r = spawnSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  if (r.error) throw r.error;
  return {
    ok: r.status === 0,
    text: r.stdout,
    warn: r.stderr.trim(),
    docs: r.status === 0 ? yaml.loadAll(r.stdout).filter(Boolean) : [],
  };
}

export const find = (docs, kind) =&gt; docs.find((d) =&gt; d.kind === kind);</code></pre>
<p><strong>02-dung-dev.mjs</strong></p>
<pre><code class="language-javascript">// 02 — in bản mà "kubectl kustomize" dựng cho overlay dev.
import { build, ROOT } from './kz.mjs';

const r = build(&#96;&#36;{ROOT}/k8s/overlays/dev&#96;);
process.stdout.write(r.text);</code></pre>
<p><strong>03-so-sanh.mjs</strong></p>
<pre><code class="language-javascript">// 03 — dựng cả ba overlay rồi so các giá trị khác nhau.
import { build, find, ROOT } from './kz.mjs';

function summary(env) {
  const { docs } = build(&#96;&#36;{ROOT}/k8s/overlays/&#36;{env}&#96;);
  const dep = find(docs, 'Deployment');
  const cm = find(docs, 'ConfigMap');
  const ing = find(docs, 'Ingress');
  const c = dep.spec.template.spec.containers[0];
  return {
    namespace: dep.metadata.namespace,
    replicas: dep.spec.replicas,
    image: c.image,
    'requests.memory': c.resources.requests.memory,
    'limits.memory': c.resources.limits?.memory ?? '-',
    APP_ENV: cm.data.APP_ENV,
    LOG_LEVEL: cm.data.LOG_LEVEL,
    configMap: cm.metadata.name,
    host: ing.spec.rules[0].host,
    tls: ing.spec.tls ? ing.spec.tls[0].secretName : '-',
    objects: docs.length,
  };
}

const envs = ['dev', 'staging', 'prod'];
const rows = envs.map(summary);
console.log('field'.padEnd(17) + envs.map((e) =&gt; e.padEnd(24)).join(''));
for (const k of Object.keys(rows[0])) {
  console.log(k.padEnd(17) + rows.map((r) =&gt; String(r[k]).padEnd(24)).join(''));
}</code></pre>
<p><strong>04-hash.mjs</strong></p>
<pre><code class="language-javascript">// 04 — đổi một giá trị cấu hình: tên được sinh đổi, và Pod template đổi theo.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { build, find, ROOT } from './kz.mjs';

const copy = 'tmp/k8s-4-4-hash';
fs.rmSync(copy, { recursive: true, force: true });
fs.cpSync(&#96;&#36;{ROOT}/k8s&#96;, copy, { recursive: true });
const file = &#96;&#36;{copy}/overlays/dev/kustomization.yaml&#96;;
const original = fs.readFileSync(file, 'utf8');

function show(label) {
  const { docs } = build(&#96;&#36;{copy}/overlays/dev&#96;);
  const dep = find(docs, 'Deployment');
  const template = createHash('sha256').update(JSON.stringify(dep.spec.template)).digest('hex').slice(0, 8);
  console.log(label);
  console.log(&#96;  ConfigMap name      : &#36;{find(docs, 'ConfigMap').metadata.name}&#96;);
  console.log(&#96;  Deployment envFrom  : &#36;{dep.spec.template.spec.containers[0].envFrom[0].configMapRef.name}&#96;);
  console.log(&#96;  template fingerprint: &#36;{template}   (our own sha256, only to see "changed or not")&#96;);
}

show('1) LOG_LEVEL=debug');
fs.writeFileSync(file, original.replace('LOG_LEVEL=debug', 'LOG_LEVEL=info'));
show('2) LOG_LEVEL=info');
fs.writeFileSync(file, original);
show('3) back to LOG_LEVEL=debug');</code></pre>
<p><strong>05-bay.mjs</strong></p>
<pre><code class="language-javascript">// 05 — dựng từng thư mục bẫy bằng kubectl thật và báo kết quả.
import { build, find, ROOT } from './kz.mjs';

const bay = (name) =&gt; build(&#96;&#36;{ROOT}/bay/&#36;{name}&#96;);
const containers = (docs) =&gt; find(docs, 'Deployment').spec.template.spec.containers
  .map((c) =&gt; &#96;&#36;{c.name} (image: &#36;{c.image ?? 'MISSING'})&#96;).join(' + ');
const firstLine = (s) =&gt; s.split('&#92;n')[0].replaceAll(process.cwd() + '/', '');

let r = bay('sai-ten-container');
console.log('[sai-ten-container] build ok:', r.ok);
console.log('  containers:', containers(r.docs));

r = bay('sai-muc-tieu');
console.log('[sai-muc-tieu] build ok:', r.ok);
console.log(' ', firstLine(r.warn).split(': no matches for Id')[0]);

r = bay('json-chi-so');
console.log('[json-chi-so] build ok:', r.ok);
console.log('  containers:', containers(r.docs));

r = bay('doi-selector');
console.log('[doi-selector] build ok:', r.ok);
console.log('  Deployment selector:', JSON.stringify(find(r.docs, 'Deployment').spec.selector.matchLabels));
console.log('  Service selector   :', JSON.stringify(find(r.docs, 'Service').spec.selector));

r = bay('nhan-cu');
console.log('[nhan-cu] build ok:', r.ok);
console.log(' ', r.warn);

r = bay('niem-phong-tien-to');
console.log('[niem-phong-tien-to] build ok:', r.ok);
console.log('  SealedSecret name        :', find(r.docs, 'SealedSecret').metadata.name);
console.log('  Pod envFrom.secretRef    :', find(r.docs, 'Pod').spec.containers[0].envFrom[0].secretRef.name);

r = bay('crd-danh-sach');
console.log('[crd-danh-sach] build ok:', r.ok);
console.log('  devices after patch:', JSON.stringify(find(r.docs, 'LabRoom').spec.devices));

r = bay('ngoai-goc');
console.log('[ngoai-goc] build ok:', r.ok);
console.log(' ', firstLine(r.warn).replace(/^.*?security; /, 'security; '));</code></pre>
<p><strong>06-mo-phong-gop.mjs</strong></p>
<pre><code class="language-javascript">// 06 — một phép trộn tự viết, để THẤY ý "danh sách được ghép theo khoá".
import fs from 'node:fs';
import yaml from 'js-yaml';
import { build, find, ROOT } from './kz.mjs';

const MERGE_KEYS = { containers: 'name', env: 'name', ports: 'containerPort' };
const isMap = (v) =&gt; v !== null &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v);

function merge(base, patch, field, log, path) {
  if (Array.isArray(patch) &amp;&amp; Array.isArray(base) &amp;&amp; MERGE_KEYS[field]) {
    const key = MERGE_KEYS[field];
    const out = [...base];
    for (const item of patch) {
      const i = out.findIndex((x) =&gt; x[key] === item[key]);
      log.push(&#96;&#36;{path}: &#36;{key}=&#36;{item[key]} &#36;{i &gt;= 0 ? 'found, merge into it' : 'NOT found, add a new item'}&#96;);
      if (i &gt;= 0) out[i] = merge(out[i], item, field, log, &#96;&#36;{path}[&#36;{item[key]}]&#96;);
      else out.push(item);
    }
    return out;
  }
  if (isMap(patch) &amp;&amp; isMap(base)) {
    const out = { ...base };
    for (const [k, v] of Object.entries(patch)) out[k] = merge(base[k], v, k, log, path ? &#96;&#36;{path}.&#36;{k}&#96; : k);
    return out;
  }
  if (base !== undefined &amp;&amp; base !== patch) log.push(&#96;&#36;{path}: &#36;{JSON.stringify(base)} -&gt; &#36;{JSON.stringify(patch)}&#96;);
  if (base === undefined) log.push(&#96;&#36;{path}: added&#96;);
  return patch;
}

const load = (f) =&gt; yaml.load(fs.readFileSync(&#96;&#36;{ROOT}/&#36;{f}&#96;, 'utf8'));
const base = load('k8s/base/deployment.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/manage-kubernetes-objects/update-api-object-kubectl-patch/');
console.log('keeps: strategic merge by merge key. skips: all but 3 keys, $patch directives, schema.');
for (const [title, patchFile] of [
  ['prod patch', 'k8s/overlays/prod/patch-api.yaml'],
  ['wrong container name', 'bay/sai-ten-container/patch.yaml'],
]) {
  const patch = load(patchFile);
  const log = [];
  const result = merge(base.spec, patch.spec, 'spec', log, 'spec');
  console.log(&#96;&#92;n== &#36;{title}: &#36;{patchFile}&#96;);
  for (const line of log) console.log('  ' + line);
  console.log('  containers in result:', result.template.spec.containers.map((c) =&gt; c.name).join(', '));
}

// so với công cụ thật
const real = find(build(&#96;&#36;{ROOT}/bay/sai-ten-container&#96;).docs, 'Deployment');
console.log('&#92;nreal kubectl kustomize, same wrong patch:',
  real.spec.template.spec.containers.map((c) =&gt; c.name).join(', '));</code></pre>
<p><strong>07-chot-prod.mjs</strong></p>
<pre><code class="language-javascript">// 07 — chốt cho CI: kiểm YAML production ĐÃ DỰNG, không phải tệp vá.
import { build, find, ROOT } from './kz.mjs';

const dir = process.argv[2] ?? &#96;&#36;{ROOT}/k8s/overlays/prod&#96;;
const r = build(dir);
if (!r.ok) {
  console.log('BUILD FAILED:', r.warn.split('&#92;n')[0]);
  process.exit(1);
}
const dep = find(r.docs, 'Deployment');
const cm = find(r.docs, 'ConfigMap');
const containers = dep.spec.template.spec.containers;

const rules = [
  ['namespace is labflow-prod', r.docs.every((d) =&gt; d.kind === 'Namespace' || d.metadata.namespace === 'labflow-prod')],
  ['at least 2 replicas', dep.spec.replicas &gt;= 2],
  ['every container has an image', containers.every((c) =&gt; c.image)],
  ['image tag is pinned (has a tag, not latest)', containers.every((c) =&gt; /(:(?!latest$)[&#92;w.-]+|@sha256:[a-f0-9]{64})$/.test(c.image ?? ''))],
  ['every container has a memory request and limit', containers.every((c) =&gt; c.resources?.requests?.memory &amp;&amp; c.resources?.limits?.memory)],
  ['LOG_LEVEL is not debug', cm.data.LOG_LEVEL !== 'debug'],
  ['no plain Secret with values in the output', !r.docs.some((d) =&gt; d.kind === 'Secret' &amp;&amp; (d.data || d.stringData))],
];
let failed = 0;
for (const [name, ok] of rules) {
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{name}&#96;);
  if (!ok) failed++;
}
console.log(failed ? &#96;blocked: &#36;{failed} rule(s) failed&#96; : 'allowed');
process.exitCode = failed ? 1 : 0;</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Đứng ở thư mục dự án, chạy <code>03-so-sanh.mjs</code>. Chỉ ra dòng nào trong <code>k8s/overlays/prod/</code> tạo ra từng khác biệt của cột prod.</li>
<li>Trong <code>k8s/overlays/prod/patch-api.yaml</code> đổi <code>name: api</code> thành <code>name: app</code>. Đoán trước, rồi chạy <code>07-chot-prod.mjs</code>. Trả lại <code>api</code>.</li>
<li>Trong <code>k8s/overlays/prod/kustomization.yaml</code> đổi <code>count: 3</code> thành <code>count: 1</code>, chạy lại chốt. Trả lại <code>3</code>.</li>
<li>Chép <code>k8s/overlays/dev</code> thành <code>k8s/overlays/demo</code>, đổi namespace thành <code>labflow-demo</code> (cả trong <code>namespace.yaml</code>) và thêm <code>replicas</code> để có 2 bản sao. Dựng bằng <code>kubectl kustomize</code>.</li>
<li>Nếu có cụm: làm mục 10.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 in <code>blocked: 3 rule(s) failed</code> (container thiếu ảnh, ảnh chưa ghim, thiếu limit); bước 3 in <code>FAIL  at least 2 replicas</code>; bước 4 bản dựng có <code>namespace: labflow-demo</code> và <code>replicas: 2</code>, còn <code>k8s/base/</code> không sửa chữ nào. Mốc dự án của chương nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">bài 4.5</a>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">base (bộ gốc)</span><span class="v">Manifest mà mọi môi trường dùng chung.</span></div>
<div class="kv"><span class="k">overlay (lớp phủ)</span><span class="v">Thư mục trỏ tới base và chỉ ghi phần khác.</span></div>
<div class="kv"><span class="k">patch (bản vá)</span><span class="v">Mảnh nói rõ đổi chỗ nào.</span></div>
<div class="kv"><span class="k">strategic merge patch (vá trộn hiểu cấu trúc)</span><span class="v">Ghép phần tử danh sách theo merge key.</span></div>
<div class="kv"><span class="k">JSON patch (vá theo đường dẫn)</span><span class="v">Thao tác theo đường dẫn, như add, replace, remove.</span></div>
<div class="kv"><span class="k">generator (bộ sinh)</span><span class="v">Tạo ConfigMap hoặc Secret, kèm hash trong tên.</span></div>
<div class="kv"><span class="k">component (mảnh tuỳ chọn)</span><span class="v">Gói thay đổi mà overlay nào cần thì cắm vào.</span></div>
<div class="kv"><span class="k">drift (trôi lệch)</span><span class="v">Hai nơi đáng lẽ giống nhau mà khác dần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Base giữ phần chung, overlay chỉ ghi phần khác; không có khuôn để điền.</li>
<li>Kustomize chạy ở máy bạn hoặc CI; cụm chỉ nhận YAML thường.</li>
<li>Generator đổi tên theo nội dung, nhờ đó đổi cấu hình là rollout.</li>
<li>Gõ sai tên container thì có thêm container; đổi theo chỉ số thì có thể trúng nhầm.</li>
<li>Luôn đọc và kiểm bản dựng cuối của mọi overlay trước khi áp.</li>
<li>Một VPS thì Compose đủ; có Kubernetes và nhiều môi trường thì overlay đáng dùng.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Quản lý đối tượng bằng Kustomize</span><span class="lc-sub">Generator, base/overlay, patch và các lệnh -k.</span></span>
</a>
<a class="link-card" href="https://kubectl.docs.kubernetes.io/references/kustomize/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tham chiếu kustomization</span><span class="lc-sub">Tra từng trường: images, replicas, labels, patches, components.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2018/05/29/introducing-kustomize-template-free-configuration-customization-for-kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Giới thiệu Kustomize (2018)</span><span class="lc-sub">Vì sao chọn cách không dùng template.</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">kustomize.io</span><span class="lc-sub">Trang chính của dự án và bản cài riêng.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — 🧪 Lab 4: Configuration, secrets and two environments|||4.5 — 🧪 Lab 4: Cấu hình, bí mật và hai môi trường",
      slug: "k8s-4-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa một bộ cấu hình LabFlow hỏng cho đạt 10/10, viết hàm đọc cấu hình biết từ chối giá trị sai, rồi tách dev/prod cho đề tài của bạn mà không để mật khẩu trong Git.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · 🧪 Lab 4 + 🛠 Project milestone 4</span>
<h2>Configuration is right only when the build is right, the app starts, and no password sits in Git</h2>
<p class="lead">You inherit a LabFlow configuration folder that builds but is broken almost everywhere. You fix it until the checker scores 10/10, write a config loader that refuses bad values, make the app start in both dev and prod, then do project milestone 4.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — where secrets live</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — deployment checklist</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5 — dev and prod</a>: secrets are not source code, an app should stop at once when its configuration is wrong, and each environment has its own differences. This lab does not teach that again; it makes you do those three things with Kubernetes objects.</p></div>
<p>The lab combines all four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">4.1 ConfigMap</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">4.2 Secret</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">4.3 Sealed Secrets and External Secrets</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">4.4 Kustomize</a>. If you forget something, open that lesson and come back. The programs print Vietnamese messages: <code>PASS</code>/<code>FAIL</code> are in English, "kiểm tra đạt" means checks passed, "KẾT QUẢ: ĐẠT" means result: passed.</p>
<h3>1. Context — "it builds, so why does it not run?"</h3>
<p>A made-up situation: an SWP391 student team moves LabFlow's lab-booking API to a kind cluster. One teammate writes the dev and prod configuration, sees that <code>kubectl kustomize</code> (the command that merges the files into final YAML) reports no error, and pushes to Git. The next morning you have to make it run.</p>
<p>Everyday picture: opening a restaurant branch. The <strong>menu on the wall</strong> is the ConfigMap (non-secret settings). The <strong>envelope with the safe key</strong> is the Secret. The <strong>master folder plus a sheet of per-branch differences</strong> is a Kustomize base and overlay. The cook reading the menu before the shift is the app's config loader. Being able to print the folder does not mean the restaurant can open.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Grade the starter</span><span class="lz-d">See 0/10 and read each error.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Trial start</span><span class="lz-d">Run the real app from the build, peel errors layer by layer.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Write loadConfig</span><span class="lz-d">The app rejects bad settings, 8/8.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Change a setting</span><span class="lz-d">Prove that one edited line causes a rollout.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Check on kind</span><span class="lz-d">Create the Secret outside Git, apply, roll back, break it.</span></div><div class="lz-step"><span class="lz-k">Station 6</span><span class="lz-t">Milestone 4</span><span class="lz-d">ConfigMap, Secret and dev/prod overlays for your topic.</span></div></div>
<h3>2. Where you are in the cluster</h3>
<p>A setting passes five stages before the app sees it. When something breaks, the first question is: <strong>at which stage did it die?</strong></p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Your machine or CI: Kustomize</div><div class="lz-nsub">Merges base and overlay, generates ConfigMaps with a hash in the name. The cluster is not touched yet.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API server (the front door), then etcd (the state store)</div><div class="lz-nsub">Checks the object shape and stores it. A container without <code>image</code> is stopped here.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Controllers and scheduler</div><div class="lz-nsub">The Deployment creates a ReplicaSet and Pods; the scheduler picks a node.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (the node manager)</div><div class="lz-nsub">Fetches ConfigMaps and Secrets, sets environment variables, mounts files. A missing key stops the container from starting.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The Node process in the container</div><div class="lz-nsub">Reads, validates, then listens. A bad value shows up only here, and only if the app checks.</div></div></div></div>
<p>CoreDNS and kube-proxy (met in chapter 3) take no part here: they handle calls between services, not getting configuration into a Pod.</p>
<h3>3. The task — numbered requirements</h3>
<p>Two namespaces (separate "rooms" in the cluster): <code>labflow-lab4-dev</code> and <code>labflow-lab4-prod</code>. Keep the file names in <code>app/</code> and the object names <code>labflow-api</code>, <code>labflow-env</code>, <code>labflow-db</code>.</p>
<table><thead><tr><th>Id</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody><tr><td>C1</td><td>Every prod object lives in <code>labflow-lab4-prod</code></td><td>4.4</td></tr><tr><td>C2</td><td>No file in the folder carries a secret value; this lab also forbids <code>secretGenerator</code>. Secret <code>labflow-db</code> (key <code>DB_PASSWORD</code>) is created outside Git</td><td>4.2, 4.3</td></tr><tr><td>C3</td><td>The password enters the Pod as a file; variable <code>DB_PASSWORD_FILE</code> holds that path</td><td>4.2</td></tr><tr><td>C4</td><td>Values have the right form (table below)</td><td>4.1</td></tr><tr><td>C5</td><td><code>labflow-env</code> is produced by <code>configMapGenerator</code></td><td>4.4</td></tr><tr><td>C6</td><td>dev has <code>APP_ENV=dev</code>; prod has <code>APP_ENV=prod</code> and does not log at <code>debug</code></td><td>4.4</td></tr><tr><td>C7</td><td>The prod patch hits container <code>api</code> and sets <code>limits.memory</code></td><td>4.4</td></tr><tr><td>C8</td><td>Every required referenced key exists</td><td>4.1</td></tr><tr><td>C9</td><td>prod has at least 2 replicas and a pinned image tag, not <code>latest</code></td><td>4.4</td></tr><tr><td>C10</td><td>The secret volume holds only key <code>DB_PASSWORD</code>, read-only, mode <code>0400</code></td><td>4.2</td></tr></tbody></table>
<table><thead><tr><th>Variable</th><th>Valid values</th></tr></thead><tbody><tr><td><code>APP_ENV</code></td><td><code>dev</code> or <code>prod</code></td></tr><tr><td><code>LOG_LEVEL</code></td><td><code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code></td></tr><tr><td><code>BOOKING_ENABLED</code></td><td>the string <code>true</code> or <code>false</code></td></tr><tr><td><code>MAX_BOOKINGS_PER_DAY</code></td><td>a positive integer</td></tr><tr><td><code>DB_PASSWORD_FILE</code></td><td>path to a non-empty file with no trailing space or newline</td></tr></tbody></table>
<p><strong>Coding part.</strong> In <code>base/app/config.mjs</code>, function <code>loadConfig(env, readFile)</code> returns <code>{ appEnv, logLevel, bookingEnabled, maxPerDay, dbPassword }</code>, where <code>bookingEnabled</code> is a boolean and <code>maxPerDay</code> a number. On bad input it throws an error naming <strong>every wrong variable</strong> in one message, and it <strong>never</strong> prints the password. <code>readFile</code> is passed in so the tests can supply fake files without touching the disk.</p>
<h3>4. Starter code — copy it and run</h3>
<p>No cluster is needed for this part. You need Node 22.18 or newer, <code>kubectl</code> (installed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>, client side only) and the <code>js-yaml</code> package. On Windows, type inside WSL (Linux inside Windows). Every result block in this lesson is a real run on the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1; that kubectl release is out of support, use a newer one; the hashes in ConfigMap names belong to that run).</p>
<pre><code class="language-bash">mkdir -p lab-4-5/chay/k8s-4-5-lab lab-4-5/tmp
cd lab-4-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-4-5-lab/starter/base/app chay/k8s-4-5-lab/starter/overlays/{dev,prod}</code></pre>
<p>The starter folder tree:</p>
<pre><code class="language-text">chay/k8s-4-5-lab/
  kz.mjs  01-cham.mjs  02-khoi-dong.mjs  03-thu-config.mjs
  starter/
    base/            kustomization.yaml  deployment.yaml  service.yaml
                     configmap.yaml  secret.yaml
    base/app/        server.mjs  config.mjs
    overlays/dev/    kustomization.yaml  namespace.yaml
    overlays/prod/   kustomization.yaml  namespace.yaml  patch-api.yaml</code></pre>
<p><code>starter/base/kustomization.yaml</code>. The <code>labflow-code</code> generator packs the two Node files into a ConfigMap so they run on a cluster <strong>without building an image</strong>. That is a lab shortcut; at work, code lives in the image.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
  - configmap.yaml
  - secret.yaml
configMapGenerator:
  - name: labflow-code
    files:
      - app/server.mjs
      - app/config.mjs</code></pre>
<p><code>starter/base/deployment.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - name: http
              containerPort: 3000
          envFrom:
            - configMapRef:
                name: labflow-env
          env:
            - name: DB_PASSWORD
              value: "FAKE-lab4-password"
            - name: MAX_BOOKINGS_PER_DAY
              valueFrom:
                configMapKeyRef:
                  name: labflow-env
                  key: MAX_PER_DAY
          resources:
            requests:
              cpu: 20m
              memory: 64Mi
          readinessProbe:
            httpGet:
              path: /healthz
              port: http
          volumeMounts:
            - name: code
              mountPath: /app
              readOnly: true
      volumes:
        - name: code
          configMap:
            name: labflow-code</code></pre>
<p><code>starter/base/service.yaml</code>, <code>configmap.yaml</code>, <code>secret.yaml</code> (a fake password, exposed on purpose):</p>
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
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
data:
  APP_ENV: "dev"
  LOG_LEVEL: "debug"
  BOOKING_ENABLED: "yes"
  MAX_BOOKINGS_PER_DAY: "3"</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
type: Opaque
stringData:
  DB_PASSWORD: "FAKE-lab4-password"</code></pre>
<p>The dev overlay is <code>kustomization.yaml</code> plus <code>namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab4-dev
resources:
  - namespace.yaml
  - ../../base</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab4-dev</code></pre>
<p>The prod overlay: <code>kustomization.yaml</code>, <code>patch-api.yaml</code>, and <code>namespace.yaml</code> (same as dev, renamed to <code>labflow-lab4-prod</code>):</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - ../../base
images:
  - name: node
    newTag: latest
patches:
  - path: patch-api.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: app
          resources:
            limits:
              memory: 128Mi</code></pre>
<p><code>starter/base/app/server.mjs</code> is already correct. <code>/config</code> returns only the password length, never the password:</p>
<pre><code class="language-javascript">import http from 'node:http';
import fs from 'node:fs';
import { loadConfig } from './config.mjs';

let config;
try {
  config = loadConfig(process.env, (file) =&gt; fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(&#96;config error: &#36;{error.message}&#96;);
  process.exit(1);
}

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/healthz') return res.end('ok');
  if (req.url === '/config') {
    const { dbPassword, ...visible } = config;
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ ...visible, passwordBytes: Buffer.byteLength(dbPassword ?? '') }));
  }
  res.statusCode = 404;
  res.end('not found');
});
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0');
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
if (process.env.LIFETIME_MS) setTimeout(() =&gt; process.exit(0), Number(process.env.LIFETIME_MS)).unref();</code></pre>
<p><code>starter/base/app/config.mjs</code> — the file you will rewrite:</p>
<pre><code class="language-javascript">export function loadConfig(env, readFile) {
  return {
    appEnv: env.APP_ENV,
    logLevel: env.LOG_LEVEL,
    bookingEnabled: Boolean(env.BOOKING_ENABLED),
    maxPerDay: Number(env.MAX_BOOKINGS_PER_DAY),
    dbPassword: env.DB_PASSWORD || 'postgres',
  };
}</code></pre>
<h4>The grading tools</h4>
<p>Save these four files into <code>chay/k8s-4-5-lab/</code>. Do not edit them. <code>kz.mjs</code> calls the real <code>kubectl kustomize</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export function build(dir) {
  const r = spawnSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(r.stderr.trim());
  return yaml.loadAll(r.stdout).filter(Boolean);
}

export const find = (docs, kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));

export const sourceDocs = (dir) =&gt; fs.readdirSync(dir, { recursive: true })
  .filter((f) =&gt; f.endsWith('.yaml'))
  .flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8')).filter(Boolean));</code></pre>
<p><code>01-cham.mjs</code> — the checker for C1 to C10:</p>
<pre><code class="language-javascript">import { build, find, sourceDocs } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const envs = ['dev', 'prod'].map((name) =&gt; {
  const docs = build(&#96;&#36;{dir}/overlays/&#36;{name}&#96;);
  const dep = find(docs, 'Deployment', 'labflow-api');
  const pod = dep.spec.template.spec;
  const api = pod.containers.find((c) =&gt; c.name === 'api');
  const refName = api.envFrom?.find((e) =&gt; e.configMapRef)?.configMapRef.name;
  return { name, docs, dep, pod, api, refName, data: find(docs, 'ConfigMap', refName)?.data ?? {} };
});
const [dev, prod] = envs;
const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
const each = (fn) =&gt; envs.flatMap((e) =&gt; [fn(e)].flat().filter(Boolean).map((m) =&gt; &#96;&#36;{e.name}: &#36;{m}&#96;));

check('C1 mọi đối tượng prod nằm trong labflow-lab4-prod', prod.docs
  .filter((d) =&gt; d.kind !== 'Namespace' &amp;&amp; d.metadata.namespace !== 'labflow-lab4-prod')
  .map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}: namespace &#36;{d.metadata.namespace ?? '(không ghi)'}&#96;));

const source = sourceDocs(dir);
check('C2 trong thư mục không có giá trị bí mật nào', [
  ...source.filter((d) =&gt; d.kind === 'Secret' &amp;&amp; (d.data || d.stringData)).map((d) =&gt; &#96;Secret/&#36;{d.metadata.name} mang giá trị&#96;),
  ...source.flatMap((d) =&gt; d.spec?.template?.spec?.containers ?? []).flatMap((c) =&gt; c.env ?? [])
    .filter((e) =&gt; /PASSWORD|TOKEN|SECRET/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value)
    .map((e) =&gt; &#96;env &#36;{e.name} ghi thẳng giá trị&#96;),
  ...source.flatMap((d) =&gt; d.secretGenerator ?? []).map((g) =&gt; &#96;có secretGenerator &#36;{g.name} (lab này không cho dùng)&#96;),
]);

const secretVolume = (e) =&gt; e.pod.volumes?.find((v) =&gt; v.secret?.secretName === 'labflow-db');
const secretMount = (e) =&gt; e.api.volumeMounts?.find((m) =&gt; m.name === secretVolume(e)?.name);
check('C3 mật khẩu đi vào Pod bằng tệp, không bằng env', each((e) =&gt; {
  const file = e.api.env?.find((x) =&gt; x.name === 'DB_PASSWORD_FILE')?.value;
  const mount = secretMount(e);
  return [
    e.api.env?.some((x) =&gt; x.name === 'DB_PASSWORD') &amp;&amp; 'còn env DB_PASSWORD',
    !(mount &amp;&amp; file?.startsWith(&#96;&#36;{mount.mountPath}/&#96;)) &amp;&amp; 'DB_PASSWORD_FILE không trỏ vào volume Secret labflow-db',
  ];
}));

const rules = {
  APP_ENV: /^(dev|prod)$/,
  LOG_LEVEL: /^(debug|info|warn|error)$/,
  BOOKING_ENABLED: /^(true|false)$/,
  MAX_BOOKINGS_PER_DAY: /^[1-9]&#92;d*$/,
};
check('C4 mọi giá trị cấu hình đúng dạng', each((e) =&gt; Object.entries(rules)
  .filter(([key, rule]) =&gt; !rule.test(e.data[key] ?? ''))
  .map(([key]) =&gt; &#96;&#36;{key}=&#36;{JSON.stringify(e.data[key])}&#96;)));

check('C5 ConfigMap cấu hình do generator sinh (tên có mã băm)', each((e) =&gt;
  !/^labflow-env-[a-z0-9]{10}$/.test(e.refName ?? '') &amp;&amp; &#96;đang trỏ tên cố định "&#36;{e.refName}"&#96;));

check('C6 dev và prod mang đúng cấu hình của mình', [
  dev.data.APP_ENV !== 'dev' &amp;&amp; &#96;dev: APP_ENV=&#36;{dev.data.APP_ENV}&#96;,
  prod.data.APP_ENV !== 'prod' &amp;&amp; &#96;prod: APP_ENV=&#36;{prod.data.APP_ENV}&#96;,
  prod.data.LOG_LEVEL === 'debug' &amp;&amp; 'prod: LOG_LEVEL=debug',
]);

check('C7 bản vá trúng đúng container của prod', [
  ...prod.pod.containers.filter((c) =&gt; !c.image).map((c) =&gt; &#96;container "&#36;{c.name}" không có image&#96;),
  !prod.api.resources?.limits?.memory &amp;&amp; 'container api chưa có limits.memory',
]);

check('C8 mọi khoá được tham chiếu đều tồn tại', each((e) =&gt; (e.api.env ?? [])
  .map((x) =&gt; x.valueFrom?.configMapKeyRef)
  .filter((ref) =&gt; ref &amp;&amp; !ref.optional &amp;&amp; !(ref.key in (find(e.docs, 'ConfigMap', ref.name)?.data ?? {})))
  .map((ref) =&gt; &#96;không có khoá &#36;{ref.key}&#96;)));

check('C9 prod có từ 2 bản sao, ảnh ghim tag', [
  prod.dep.spec.replicas &lt; 2 &amp;&amp; &#96;replicas=&#36;{prod.dep.spec.replicas}&#96;,
  ...prod.pod.containers.filter((c) =&gt; c.image &amp;&amp; !/:(?!latest$)[&#92;w.-]+$/.test(c.image)).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;),
]);

check('C10 tệp bí mật: chỉ đúng một khoá, chỉ đọc, quyền 0400', each((e) =&gt; {
  const secret = secretVolume(e)?.secret;
  if (!secret) return 'chưa có volume Secret labflow-db';
  return [
    secret.defaultMode !== 0o400 &amp;&amp; &#96;defaultMode=&#36;{secret.defaultMode} (cần 256, tức 0400)&#96;,
    !secretMount(e)?.readOnly &amp;&amp; 'mount chưa readOnly',
    !(secret.items?.length === 1 &amp;&amp; secret.items[0].key === 'DB_PASSWORD') &amp;&amp; 'chưa giới hạn items vào DB_PASSWORD',
  ];
}));

console.log(&#96;BỘ CHẤM (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(&#96;=&gt; &#36;{results.filter(([, e]) =&gt; !e.length).length}/&#36;{results.length} kiểm tra đạt&#96;);</code></pre>
<p>Why does C2 fail <strong>every</strong> <code>secretGenerator</code>, not only the <code>literals</code> form? With <code>envs:</code> or <code>files:</code> the password just moves into another file, and that file still sits in the folder for Git to pick up. The checker has a limit: it only reads the <code>.yaml</code> files (Secret objects, <code>env</code> variables, <code>secretGenerator</code>) and does not detect a loose password file. A C2 PASS does not replace your own review or a secret scanner.</p>
<p><code>02-khoi-dong.mjs</code> — plays the kubelet: reads the build, sets environment variables, writes files under <code>tmp/</code>, then runs <code>server.mjs</code> as a real Node process on ports 19910 and 19911. It <strong>ignores</strong> the container image, probes, file permissions, networking and etcd. The rules it keeps: <code>env</code> beats <code>envFrom</code>, and a missing required key prevents the start (<a href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">ConfigMap page</a>). The "outside Git" secret value is a fake string inside the program itself.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { build, find } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const outsideGit = { 'labflow-db': { DB_PASSWORD: 'FAKE-outside-git-value' } };

async function start(name, port) {
  const docs = build(&#96;&#36;{dir}/overlays/&#36;{name}&#96;);
  const pod = find(docs, 'Deployment', 'labflow-api').spec.template.spec;
  const bad = pod.containers.find((c) =&gt; !c.image);
  if (bad) return &#96;API server sẽ từ chối: container "&#36;{bad.name}" thiếu image&#96;;
  const api = pod.containers.find((c) =&gt; c.name === 'api');
  const cm = (n) =&gt; find(docs, 'ConfigMap', n)?.data;

  const env = {};
  for (const from of api.envFrom ?? []) Object.assign(env, cm(from.configMapRef.name));
  for (const item of api.env ?? []) {
    const ref = item.valueFrom?.configMapKeyRef;
    if (ref &amp;&amp; !(ref.key in (cm(ref.name) ?? {}))) return &#96;CreateContainerConfigError: không có khoá &#36;{ref.key}&#96;;
    env[item.name] = ref ? cm(ref.name)[ref.key] : item.value;
  }

  const root = path.resolve('tmp/k8s-4-5-pod', name);
  fs.rmSync(root, { recursive: true, force: true });
  for (const mount of api.volumeMounts ?? []) {
    const volume = pod.volumes.find((v) =&gt; v.name === mount.name);
    const data = volume.configMap
      ? cm(volume.configMap.name)
      : find(docs, 'Secret', volume.secret.secretName)?.stringData ?? outsideGit[volume.secret.secretName];
    const target = path.join(root, mount.mountPath);
    fs.mkdirSync(target, { recursive: true });
    const items = volume.secret?.items ?? Object.keys(data).map((key) =&gt; ({ key, path: key }));
    for (const item of items) fs.writeFileSync(path.join(target, item.path), data[item.key]);
    for (const key of Object.keys(env)) {
      if (env[key].startsWith(&#96;&#36;{mount.mountPath}/&#96;)) env[key] = path.join(root, env[key]);
    }
  }

  const child = spawn(process.execPath, [path.join(root, 'app/server.mjs')], {
    env: { ...env, PORT: String(port), HOST: '127.0.0.1', LIFETIME_MS: '8000' },
  });
  let stderr = '';
  child.stderr.on('data', (d) =&gt; (stderr += d));
  try {
    for (let i = 0; i &lt; 50; i += 1) {
      if (child.exitCode !== null) return &#96;tiến trình thoát mã &#36;{child.exitCode}: &#36;{stderr.trim()}&#96;;
      try {
        const res = await fetch(&#96;http://127.0.0.1:&#36;{port}/config&#96;);
        return &#96;/config &#36;{res.status} &#36;{await res.text()}&#96;;
      } catch (error) {
        if (error.cause?.code !== 'ECONNREFUSED') throw error;
        await new Promise((r) =&gt; setTimeout(r, 100));
      }
    }
    return 'quá 5 giây vẫn chưa nghe cổng';
  } finally {
    child.kill('SIGTERM');
  }
}

console.log('KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)');
console.log(&#96;thư mục: &#36;{dir}&#96;);
console.log(&#96;dev : &#36;{await start('dev', 19910)}&#96;);
console.log(&#96;prod: &#36;{await start('prod', 19911)}&#96;);</code></pre>
<p><code>03-thu-config.mjs</code> — eight cases for <code>loadConfig</code>:</p>
<pre><code class="language-javascript">import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const { loadConfig } = await import(pathToFileURL(path.resolve(dir, 'base/app/config.mjs')));

const good = {
  APP_ENV: 'prod',
  LOG_LEVEL: 'warn',
  BOOKING_ENABLED: 'false',
  MAX_BOOKINGS_PER_DAY: '3',
  DB_PASSWORD_FILE: '/s/db',
};
const files = { '/s/db': 'FAKE-s3cret', '/s/newline': 'FAKE-s3cret&#92;n' };
const read = (f) =&gt; {
  if (!(f in files)) throw new Error('ENOENT');
  return files[f];
};
const load = (change) =&gt; loadConfig({ ...good, ...change }, read);
const rejects = (change, ...names) =&gt; assert.throws(() =&gt; load(change), (error) =&gt; {
  assert.ok(names.every((n) =&gt; error.message.includes(n)), 'thông báo thiếu tên biến');
  assert.ok(!error.message.includes('FAKE-s3cret'), 'thông báo làm lộ mật khẩu');
  return true;
});

const cases = [
  ['cấu hình đúng: đọc được, kiểu đúng', () =&gt; {
    const c = load({});
    assert.deepEqual([c.maxPerDay, c.dbPassword], [3, 'FAKE-s3cret']);
  }],
  ['chuỗi "false" phải thành false', () =&gt; assert.equal(load({}).bookingEnabled, false)],
  ['BOOKING_ENABLED="yes" bị từ chối', () =&gt; rejects({ BOOKING_ENABLED: 'yes' }, 'BOOKING_ENABLED')],
  ['MAX_BOOKINGS_PER_DAY="three" bị từ chối', () =&gt; rejects({ MAX_BOOKINGS_PER_DAY: 'three' }, 'MAX_BOOKINGS_PER_DAY')],
  ['thiếu DB_PASSWORD_FILE: không dùng mật khẩu mặc định', () =&gt; rejects({ DB_PASSWORD_FILE: undefined }, 'DB_PASSWORD_FILE')],
  ['tệp mật khẩu không đọc được thì dừng', () =&gt; rejects({ DB_PASSWORD_FILE: '/s/none' }, 'DB_PASSWORD')],
  ['mật khẩu dính dấu xuống dòng thì dừng, không in ra', () =&gt; rejects({ DB_PASSWORD_FILE: '/s/newline' }, 'DB_PASSWORD')],
  ['hai lỗi thì báo đủ cả hai trong một lần', () =&gt; rejects({ APP_ENV: 'production', LOG_LEVEL: undefined }, 'APP_ENV', 'LOG_LEVEL')],
];

console.log(&#96;THỬ HÀM loadConfig: &#36;{dir}&#96;);
let passed = 0;
for (const [title, run] of cases) {
  try {
    run();
    passed += 1;
    console.log(&#96;PASS &#36;{title}&#96;);
  } catch {
    console.log(&#96;FAIL &#36;{title}&#96;);
  }
}
console.log(&#96;=&gt; &#36;{passed}/&#36;{cases.length} tình huống đúng&#96;);</code></pre>
<p>Run the checker on the starter:</p>
<pre><code class="language-bash">node chay/k8s-4-5-lab/01-cham.mjs chay/k8s-4-5-lab/starter</code></pre>
<div class="out">BỘ CHẤM (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-4-5-lab/starter
FAIL C1 mọi đối tượng prod nằm trong labflow-lab4-prod
     - ConfigMap/labflow-code-c9hh28g997: namespace (không ghi)
     - ConfigMap/labflow-env: namespace (không ghi)
     - Secret/labflow-db: namespace (không ghi)
     - Service/labflow-api: namespace (không ghi)
     - Deployment/labflow-api: namespace (không ghi)
FAIL C2 trong thư mục không có giá trị bí mật nào
     - Secret/labflow-db mang giá trị
     - env DB_PASSWORD ghi thẳng giá trị
FAIL C3 mật khẩu đi vào Pod bằng tệp, không bằng env
     - dev: còn env DB_PASSWORD
     - dev: DB_PASSWORD_FILE không trỏ vào volume Secret labflow-db
     - prod: còn env DB_PASSWORD
     - prod: DB_PASSWORD_FILE không trỏ vào volume Secret labflow-db
FAIL C4 mọi giá trị cấu hình đúng dạng
     - dev: BOOKING_ENABLED="yes"
     - prod: BOOKING_ENABLED="yes"
FAIL C5 ConfigMap cấu hình do generator sinh (tên có mã băm)
     - dev: đang trỏ tên cố định "labflow-env"
     - prod: đang trỏ tên cố định "labflow-env"
FAIL C6 dev và prod mang đúng cấu hình của mình
     - prod: APP_ENV=dev
     - prod: LOG_LEVEL=debug
FAIL C7 bản vá trúng đúng container của prod
     - container "app" không có image
     - container api chưa có limits.memory
FAIL C8 mọi khoá được tham chiếu đều tồn tại
     - dev: không có khoá MAX_PER_DAY
     - prod: không có khoá MAX_PER_DAY
FAIL C9 prod có từ 2 bản sao, ảnh ghim tag
     - replicas=1
     - ảnh node:latest
FAIL C10 tệp bí mật: chỉ đúng một khoá, chỉ đọc, quyền 0400
     - dev: chưa có volume Secret labflow-db
     - prod: chưa có volume Secret labflow-db
=&gt; 0/10 kiểm tra đạt</div>
<p>Read the C1 errors: when an overlay has no <code>namespace:</code>, the objects carry no namespace, so <code>kubectl apply</code> puts them wherever the typist's current namespace points. Today that is <code>default</code>; another day it may be somewhere else.</p>
<h3>5. Trial start: building is not running</h3>
<p><code>kubectl kustomize</code> builds the starter without complaint. Now let the app start from exactly that build:</p>
<pre><code class="language-bash">node chay/k8s-4-5-lab/02-khoi-dong.mjs chay/k8s-4-5-lab/starter</code></pre>
<div class="out">KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)
thư mục: chay/k8s-4-5-lab/starter
dev : CreateContainerConfigError: không có khoá MAX_PER_DAY
prod: API server sẽ từ chối: container "app" thiếu image</div>
<p>The two environments die at different stages. prod dies earlier (the API server rejects it, stage 2). dev passes stage 2 but dies at the kubelet (stage 4). <code>CreateContainerConfigError</code> is the Pod state shown when a container cannot be created because configuration is missing.</p>
<p>This is the result of a <strong>half-finished</strong> fix: the bad key reference is removed, the container name in the patch is corrected and <code>loadConfig</code> is written, but the values and the Secret are untouched:</p>
<div class="out">KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)
thư mục: tmp/k8s-4-5-thu/nua
dev : tiến trình thoát mã 1: config error: BOOKING_ENABLED must be one of: true, false; DB_PASSWORD_FILE is missing
prod: tiến trình thoát mã 1: config error: BOOKING_ENABLED must be one of: true, false; DB_PASSWORD_FILE is missing</div>
<p>The app now stops at start-up and names both errors. That is good: a Pod that will not start is far easier to notice than an app running with <code>BOOKING_ENABLED="yes"</code> and quietly interpreting it its own way. In a rolling update (replacing Pods gradually, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>), if the new Pod never becomes ready, the rollout stalls and does not replace all the old Pods that are still serving.</p>
<p><strong>What does this look like on a cluster?</strong> Program 02 only prints "the process exited with code 1". On a cluster, the container is created, runs, then exits. The kubelet restarts it, and because it fails every time, the wait between attempts grows: 10 seconds, 20, 40…, capped at 5 minutes. The STATUS column of <code>kubectl get pods</code> shows <code>Error</code> (just exited) or <code>CrashLoopBackOff</code> (waiting before the next try), and RESTARTS keeps climbing. The reason is in the log of the previous run: <code>kubectl logs &lt;pod&gt; --previous</code>. <code>CrashLoopBackOff</code> is not the cause; it only says "the container keeps dying, so I am spacing out the retries" (<a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">Pod lifecycle</a>).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Run</span><span class="lz-t">loadConfig throws</span><span class="lz-d">The app logs the reason and exits with code 1.</span></div><div class="lz-step"><span class="lz-k">STATUS</span><span class="lz-t">Error</span><span class="lz-d">The kubelet records that the container exited.</span></div><div class="lz-step"><span class="lz-k">STATUS</span><span class="lz-t">CrashLoopBackOff</span><span class="lz-d">Waits 10s, 20s, 40s… up to 5 minutes.</span></div><div class="lz-step"><span class="lz-k">Retry</span><span class="lz-t">Restart</span><span class="lz-d">If the setting is still wrong, the loop starts over.</span></div></div>
<table><thead><tr><th></th><th><code>CreateContainerConfigError</code></th><th><code>CrashLoopBackOff</code></th></tr></thead><tbody><tr><td>Has the container run?</td><td>Never</td><td>Ran and exited, repeatedly</td></tr><tr><td>Stage</td><td>4 (kubelet)</td><td>5 (the Node process)</td></tr><tr><td>Example in this lab</td><td>A reference to a key that does not exist</td><td><code>BOOKING_ENABLED=yes</code></td></tr><tr><td>Where the reason is</td><td>Events in <code>kubectl describe pod</code></td><td><code>kubectl logs &lt;pod&gt; --previous</code></td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the file mode as <code>400</code>.</strong> In Kubernetes YAML, <code>0400</code> (leading zero) is octal, which is 256 in decimal; <code>400</code> is four hundred in decimal, a completely different permission set. The API server accepts both. Avoid it: write the full <code>0400</code>, then read the build and see <code>defaultMode: 256</code>. Check C10 compares that exact number.</p></div>
<div class="callout warn"><p><strong><code>0400</code> works in this lab because <code>node:22-alpine</code> runs as root by default, and the Secret file belongs to root too.</strong> If you run the app as an ordinary user (<code>runAsUser</code>, <code>runAsNonRoot</code>, the recommended practice in production), it cannot read that file and stops with <code>DB_PASSWORD_FILE cannot be read</code>; also set the Pod-level <code>securityContext.fsGroup</code> (mentioned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>) so the process's group can read it, then test again on the cluster.</p></div>
<h3>6. Change a setting: are the Pods replaced?</h3>
<p>A process's environment is frozen at start-up (lesson 4.1). <code>04-doi-cau-hinh.mjs</code> copies your folder into <code>tmp/</code>, changes <code>LOG_LEVEL</code> to <code>error</code>, builds prod before and after, and compares the Pod template:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { build, find } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const copy = 'tmp/k8s-4-5-doi';
fs.rmSync(copy, { recursive: true, force: true });
fs.cpSync(dir, copy, { recursive: true });

const look = () =&gt; {
  const docs = build(&#96;&#36;{copy}/overlays/prod&#96;);
  const dep = find(docs, 'Deployment', 'labflow-api');
  const name = dep.spec.template.spec.containers.find((c) =&gt; c.name === 'api').envFrom[0].configMapRef.name;
  return { name, level: find(docs, 'ConfigMap', name).data.LOG_LEVEL, template: JSON.stringify(dep.spec.template) };
};

const before = look();
for (const file of fs.readdirSync(copy, { recursive: true }).filter((f) =&gt; f.endsWith('.yaml'))) {
  const text = fs.readFileSync(&#96;&#36;{copy}/&#36;{file}&#96;, 'utf8');
  fs.writeFileSync(&#96;&#36;{copy}/&#36;{file}&#96;, text.replace(/(LOG_LEVEL(=|: "))[a-z]+/g, '$1error'));
}
const after = look();

console.log(&#96;ĐỔI LOG_LEVEL của một bản sao rồi dựng lại prod: &#36;{dir}&#96;);
console.log(&#96;trước: LOG_LEVEL=&#36;{before.level.padEnd(6)} ConfigMap &#36;{before.name}&#96;);
console.log(&#96;sau  : LOG_LEVEL=&#36;{after.level.padEnd(6)} ConfigMap &#36;{after.name}&#96;);
console.log(before.template === after.template
  ? 'Pod template KHÔNG đổi -&gt; apply xong không có rollout, Pod cũ giữ env cũ'
  : 'Pod template ĐỔI -&gt; apply xong Deployment rollout Pod mới');</code></pre>
<pre><code class="language-bash">node chay/k8s-4-5-lab/04-doi-cau-hinh.mjs chay/k8s-4-5-lab/starter
<span class="tok-comment"># after fixing, run it on your own folder</span>
node chay/k8s-4-5-lab/04-doi-cau-hinh.mjs chay/k8s-4-5-lab/myfix</code></pre>
<div class="out">ĐỔI LOG_LEVEL của một bản sao rồi dựng lại prod: chay/k8s-4-5-lab/starter
trước: LOG_LEVEL=debug  ConfigMap labflow-env
sau  : LOG_LEVEL=error  ConfigMap labflow-env
Pod template KHÔNG đổi -&gt; apply xong không có rollout, Pod cũ giữ env cũ</div>
<p>With the starter, the ConfigMap content changes but its name stays, the Pod template is identical, so nothing happens to running Pods. After you finish C5, run it again on your folder: the ConfigMap name must change and a rollout follows.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Edit one line</span><span class="lz-v">LOG_LEVEL in the overlay</span></div><div class="lz-layer"><span class="lz-k">Name changes</span><span class="lz-v">labflow-env-&lt;new hash&gt;</span></div><div class="lz-layer"><span class="lz-k">Pod template changes</span><span class="lz-v">envFrom points to the new name</span></div><div class="lz-layer"><span class="lz-k">Rollout</span><span class="lz-v">New Pods read the new value; the old ConfigMap remains for rollback</span></div></div>
<h3>7. Hints — open one tier at a time</h3>
<p><strong>Tier 1 (direction).</strong> Copy <code>starter</code> to <code>myfix</code>. Fix in stage order: first what the API server rejects, then what blocks the kubelet, wrong values last. Rerun 01 and 02 after each fix. In this lesson, <code>myfix</code> means the folder <code>chay/k8s-4-5-lab/myfix</code>:</p>
<pre><code class="language-bash">cp -R chay/k8s-4-5-lab/starter chay/k8s-4-5-lab/myfix</code></pre>
<p><strong>Tier 2 (where to look).</strong> C1: which line does the dev overlay have that prod lacks? C5: remove <code>configmap.yaml</code> from <code>resources</code> and declare a generator in <code>kustomization.yaml</code>; overlays merge with <code>behavior: merge</code>. C7: the merge key (the key used to match list items) of <code>containers</code> is <code>name</code>. C8: <code>envFrom</code> already takes every key, so is the separate reference needed? C2 and C3: a <code>secret</code> volume with <code>secretName</code>; no Secret file in Git is needed.</p>
<p><strong>Tier 3 (nearly the answer).</strong> The secret volume needs four things: <code>secretName: labflow-db</code>, <code>defaultMode: 0400</code>, <code>items</code> mapping key <code>DB_PASSWORD</code> to file <code>db-password</code>, and <code>volumeMounts</code> with <code>readOnly: true</code>. In <code>loadConfig</code>, do not throw at the first error: collect them in an <code>errors</code> array and throw once. Compare strings against an allowed list; do not use <code>Boolean(...)</code>, because <code>Boolean('false')</code> is <code>true</code>.</p>
<h3>8. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody><tr><td>C1–C10, 0.5 each</td><td><code>01-cham.mjs myfix</code></td><td>5</td></tr><tr><td><code>loadConfig</code> passes 8 cases (0.25 each)</td><td><code>03-thu-config.mjs myfix</code></td><td>2</td></tr><tr><td>dev and prod both return <code>/config 200</code></td><td><code>02-khoi-dong.mjs myfix</code></td><td>1</td></tr><tr><td>Runs on kind; a setting is changed and rolled back</td><td>Section 9</td><td>1</td></tr><tr><td>You can explain why the starter's password must be replaced, not only the file deleted</td><td>Write 5–7 sentences</td><td>1</td></tr></tbody></table>
<h3>9. Check on your kind cluster</h3>
<p>You need the <code>labflow</code> cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Do this after <code>myfix</code> scores 10/10. The password is generated into a file <strong>outside</strong> the project folder, then sent to the cluster by command, not through YAML.</p>
<pre><code class="language-bash">cd chay/k8s-4-5-lab
k() { kubectl --context kind-labflow "$@"; }

mkdir -p ~/hoc-secret &amp;&amp; chmod 700 ~/hoc-secret
openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/lab4-dev
chmod 600 ~/hoc-secret/lab4-dev

k create namespace labflow-lab4-dev
k -n labflow-lab4-dev create secret generic labflow-db --from-file=DB_PASSWORD="$HOME/hoc-secret/lab4-dev"
k apply -k myfix/overlays/dev
k -n labflow-lab4-dev rollout status deployment/labflow-api
k -n labflow-lab4-dev get pods,configmap

<span class="tok-comment"># window 1: keeps the tunnel open</span>
k -n labflow-lab4-dev port-forward service/labflow-api 19920:80</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> on <code>apply</code>, possibly a warning about the namespace's <code>last-applied-configuration</code> annotation because you created it by hand (harmless); <code>rollout status</code> reports success; the Pod is READY 1/1, STATUS Running. In the second window, <code>curl</code> shows <code>appEnv</code> as <code>dev</code>, <code>logLevel</code> as <code>debug</code>, <code>passwordBytes</code> as 32. <strong>Done when:</strong> all three values match.</p></div>
<p>Window 2:</p>
<pre><code class="language-bash">curl -s http://127.0.0.1:19920/config</code></pre>
<p>Press Ctrl+C in window 1 to stop the tunnel. Change <code>LOG_LEVEL=debug</code> to <code>LOG_LEVEL=info</code> in <code>myfix/overlays/dev/kustomization.yaml</code>, then:</p>
<pre><code class="language-bash">k diff -k myfix/overlays/dev
k apply -k myfix/overlays/dev
k -n labflow-lab4-dev rollout status deployment/labflow-api
k -n labflow-lab4-dev get configmap
<span class="tok-comment"># call /config again, then roll back and call once more</span>
k -n labflow-lab4-dev rollout undo deployment/labflow-api
k -n labflow-lab4-dev rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>diff</code> shows a ConfigMap with a new name and that name inside the Deployment; after <code>apply</code> there are two ConfigMaps starting with <code>labflow-env-</code>. Restart <code>port-forward</code> (it is tied to one Pod, so the tunnel breaks when the Pod is replaced): you see <code>info</code>; after <code>rollout undo</code> you see <code>debug</code> again. <strong>Done when:</strong> both changes appear. Then set the file back to <code>debug</code> so Git matches the cluster.</p></div>
<p>Break it: delete the Secret and force new Pods.</p>
<pre><code class="language-bash">k -n labflow-lab4-dev delete secret labflow-db
k -n labflow-lab4-dev rollout restart deployment/labflow-api
k -n labflow-lab4-dev get pods
k -n labflow-lab4-dev describe pods -l app=labflow-api

<span class="tok-comment"># fix: recreate the Secret</span>
k -n labflow-lab4-dev create secret generic labflow-db --from-file=DB_PASSWORD="$HOME/hoc-secret/lab4-dev"
k -n labflow-lab4-dev rollout status deployment/labflow-api --timeout=300s</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the new Pod cannot come up (usually stuck in <code>ContainerCreating</code>, with the Events part of <code>describe</code> saying Secret <code>labflow-db</code> was not found); the old Pod stays Running, because of 1 replica and the default 25%/25%: <code>maxUnavailable</code> (how many Pods may be missing) is 25% of 1 = 0.25, rounded <strong>down</strong> to 0; <code>maxSurge</code> (how many extra Pods may be created) is 0.25, rounded <strong>up</strong> to 1. So the Deployment creates 1 new Pod and may not remove the old one while the new one is not ready. Recreate the Secret and after a while the new Pod runs. <strong>Done when:</strong> you can point at the event line naming what is missing, and <code>rollout status</code> succeeds after recreating it.</p></div>
<p>Second break: a wrong value, to see <code>CrashLoopBackOff</code>. Add the line <code>- BOOKING_ENABLED=yes</code> to <code>literals</code> in <code>myfix/overlays/dev/kustomization.yaml</code> (next to <code>LOG_LEVEL</code>), then:</p>
<pre><code class="language-bash">k apply -k myfix/overlays/dev
<span class="tok-comment"># wait until the new Pod shows RESTARTS 1 or more, then press Ctrl+C</span>
k -n labflow-lab4-dev get pods -w
<span class="tok-comment"># replace NEW_POD_NAME with the name of the failing Pod</span>
k -n labflow-lab4-dev logs NEW_POD_NAME --previous

<span class="tok-comment"># undo: delete the BOOKING_ENABLED=yes line from the file, then</span>
k apply -k myfix/overlays/dev
k -n labflow-lab4-dev rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the new Pod alternates between <code>Error</code> and <code>CrashLoopBackOff</code> with RESTARTS climbing; the old Pod stays 1/1 Running. <code>logs --previous</code> contains <code>config error: BOOKING_ENABLED must be one of: true, false</code>. If it says there is no previous container, wait for the first restart. <strong>Done when:</strong> you have read that error line, and <code>rollout status</code> succeeds after you undo the change.</p></div>
<p>Clean up and return to the <code>lab-4-5</code> folder:</p>
<pre><code class="language-bash">k delete namespace labflow-lab4-dev
cd ../..</code></pre>
<h3>10. "What if…?", the attacker, and cuongthai.com</h3>
<ul><li><strong>What if you delete <code>secret.yaml</code> and commit — done?</strong> Not yet. The old value is still in Git history. Treat it as leaked: change the password first (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — rotating a secret</a>), clean history afterwards.</li><li><strong>What if a new teammate applies the prod overlay but forgets the Secret?</strong> The Pod will not start. So the create-Secret step belongs in the runbook (operations handbook), or hand it to Sealed Secrets or External Secrets (lesson 4.3).</li><li><strong>What if you change the password inside the Secret?</strong> The Secret name is unchanged, so no rollout. The mounted file updates after a while, but <code>server.mjs</code> reads it only once at start-up: you need <code>rollout restart</code>. And if it is a database password, the most important step is still missing; see just below.</li></ul>
<div class="callout danger"><p><strong>Changing the Secret does not change the password inside PostgreSQL.</strong> The Secret is only the copy of the password that the connecting side carries. The <code>postgres</code> image uses <code>POSTGRES_PASSWORD_FILE</code> only when it initialises an <strong>empty</strong> data directory; with existing data it is ignored. The right order: (1) change it in the database with <code>ALTER ROLE … PASSWORD</code> (in <code>psql</code> you can use <code>&#92;password</code> so the password does not land in command history); (2) update the Secret; (3) <code>rollout restart</code> the app. Between steps 1 and 3, new connections using the old password are refused (to avoid that, see the 3+ years question below). Once PostgreSQL has a durable disk (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">chapter 5</a>), editing only the Secret makes the app send the wrong password.</p></div>
<p><strong>The attacker's view.</strong> Anyone who can read the starter's repository has the password without ever touching the cluster. Anyone allowed to create Pods in the namespace can mount <code>labflow-db</code> into their own Pod and read it, even without <code>get secrets</code>. Defence: keep values out of Git, add a secret-scanning gate in CI, and grant least privilege (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</p>
<p><strong>For cuongthai.com</strong> (Docker Compose on one VPS): an environment file kept out of Git plus a prod Compose file is enough; no ConfigMap or Kustomize needed yet. Compare two real incidents:</p>
<table><thead><tr><th>Real incident</th><th>What chapter 4 helps with</th><th>What it does NOT help with</th></tr></thead><tbody><tr><td>10/10/2026: tests run on a personal machine with the real R2 key left test junk in the production bucket (98 files removed by hand)</td><td>Each environment has its own Secret in its own namespace; dev need not hold the prod key</td><td>Kubernetes cannot tell whether a key is "real" or "test": copy the prod key into dev and it still breaks. A sandbox outside production is still needed</td></tr><tr><td>18/08/2026: build green, swap green, then the backend restarted endlessly; the API returned 502 for about seven minutes</td><td>If the new Pod is not ready, a rolling update keeps the old Pod serving (needs a readinessProbe)</td><td>Rendering YAML does not prove the app runs. This fault was inside the image (built from the wrong Dockerfile): you must trial-run the very image you will deploy; the lab trial start (02) does not check images</td></tr></tbody></table>
<h3>🛠 Project milestone 4 — one manifest set, two environments, no password in Git</h3>
<p>Take the topic you fixed in milestone 0 and the files of <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">milestone 3</a>. Commit:</p>
<ul><li><code>k8s/base/</code> plus <code>k8s/overlays/dev</code> and <code>k8s/overlays/prod</code>.</li><li>Settings through <code>configMapGenerator</code>; passwords through a Secret created outside Git (or SealedSecret, ExternalSecret).</li><li><code>docs/mile-4.md</code>: a table "which variable — secret or not — dev value — prod value — who may change it", and the command that creates the Secret (without the value).</li></ul>
<table><thead><tr><th>Topic</th><th>ConfigMap ideas</th><th>Secret ideas</th></tr></thead><tbody><tr><td>LabFlow</td><td>lab opening hours, maximum bookings</td><td>DB password, AI assistant key</td></tr><tr><td>Clinic / court booking</td><td>slot length, reminder time</td><td>DB password, email sending key</td></tr><tr><td>ShopFlow</td><td>currency, ordering on/off</td><td>DB password, payment webhook signing key</td></tr><tr><td>Mini LMS</td><td>maximum upload size</td><td>DB password, file storage key</td></tr><tr><td>IoT</td><td>alert thresholds</td><td>DB password, device token</td></tr><tr><td>Your own</td><td>Write it in the milestone document</td><td>Write it in the milestone document, with reasons</td></tr></tbody></table>
<p>A runnable example with the sample topic ShuttleBook (badminton court booking), folder <code>chay/k8s-4-5-lab/moc-4/</code>. The base is the milestone 3 files with the namespace and the <code>instance</code> label removed; each overlay puts both back.</p>
<p>Create the folders first, then save each file below under the path given:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-4-5-lab/moc-4/base chay/k8s-4-5-lab/moc-4/overlays/{dev,prod}</code></pre>
<p>First, see again why a Secret does not go into Git. <code>05-sinh-bi-mat.mjs</code> generates a skeleton with kubectl and decodes it straight back:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const out = execFileSync('kubectl', [
  'create', 'secret', 'generic', 'shuttle-db', '-n', 'shuttlebook-dev',
  '--from-literal=DB_PASSWORD=FAKE-only-for-this-demo', '--dry-run=client', '-o', 'yaml',
], { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });

console.log(out.trim());
const secret = yaml.load(out);
console.log(&#96;--- giải base64: &#36;{Buffer.from(secret.data.DB_PASSWORD, 'base64').toString()}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-4-5-lab/05-sinh-bi-mat.mjs</code></pre>
<div class="out">apiVersion: v1
data:
  DB_PASSWORD: RkFLRS1vbmx5LWZvci10aGlzLWRlbW8=
kind: Secret
metadata:
  name: shuttle-db
  namespace: shuttlebook-dev
--- giải base64: FAKE-only-for-this-demo</div>
<p><code>moc-4/base/kustomization.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - app.yaml
  - db.yaml
  - network.yaml
  - ingress.yaml
configMapGenerator:
  - name: shuttle-env
    literals:
      - APP_ENV=dev
      - LOG_LEVEL=info
      - DB_HOST=shuttle-postgres
      - REDIS_HOST=shuttle-redis</code></pre>
<p><code>moc-4/base/app.yaml</code> — the API receives settings and the password file:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-web
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-web
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-web
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: frontend
    spec:
      containers:
        - name: frontend
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-api
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-api
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-api
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
          envFrom:
            - configMapRef:
                name: shuttle-env
          env:
            - name: DB_PASSWORD_FILE
              value: /run/secrets/shuttle/db-password
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/shuttle
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: shuttle-db
            items:
              - key: DB_PASSWORD
                path: db-password
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-redis
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-redis
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-redis
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: cache
    spec:
      containers:
        - name: cache
          image: redis:7
          ports:
            - name: main
              containerPort: 6379</code></pre>
<p><code>moc-4/base/db.yaml</code> — the literal password line from milestone 3 is gone. The official <code>postgres</code> image can read <code>POSTGRES_PASSWORD_FILE</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: shuttle-postgres
  labels:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: database
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD_FILE
          value: /run/secrets/shuttle/db-password
      volumeMounts:
        - name: db-secret
          mountPath: /run/secrets/shuttle
          readOnly: true
  volumes:
    - name: db-secret
      secret:
        secretName: shuttle-db
        items:
          - key: DB_PASSWORD
            path: db-password</code></pre>
<p><strong>Note on this file:</strong> the <code>postgres</code> image reads that password only when initialising an empty data directory. Editing Secret <code>shuttle-db</code> later does not change the password in the database: run <code>ALTER ROLE … PASSWORD</code> first, then update the Secret and <code>rollout restart</code> (section 10). Today the Pod has no durable disk, so deleting it re-initialises the database; with a durable disk that is no longer true.</p>
<p><code>moc-4/base/network.yaml</code> and <code>ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: shuttle-web
spec:
  selector:
    app.kubernetes.io/name: shuttle-web
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-api
spec:
  selector:
    app.kubernetes.io/name: shuttle-api
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-redis
spec:
  selector:
    app.kubernetes.io/name: shuttle-redis
  ports:
    - port: 6379
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-postgres
spec:
  selector:
    app.kubernetes.io/name: shuttle-postgres
  ports:
    - port: 5432
      targetPort: 5432</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shuttlebook
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - shuttle.test
      secretName: shuttle-tls
  rules:
    - host: shuttle.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shuttle-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shuttle-web
                port:
                  number: 80</code></pre>
<p>The dev and prod overlays. Each folder also has a <code>namespace.yaml</code> declaring Namespace <code>shuttlebook-dev</code> or <code>shuttlebook-prod</code>, shaped like the one in section 4.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-dev
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-dev
    includeSelectors: true
configMapGenerator:
  - name: shuttle-env
    behavior: merge
    literals:
      - LOG_LEVEL=debug</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-prod
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-prod
    includeSelectors: true
replicas:
  - name: shuttle-api
    count: 3
configMapGenerator:
  - name: shuttle-env
    behavior: merge
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=warn
patches:
  - target:
      kind: Ingress
      name: shuttlebook
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: shuttle-prod.test
      - op: replace
        path: /spec/tls/0/hosts/0
        value: shuttle-prod.test</code></pre>
<div class="callout warn"><p><strong>The prod overlay changes the host but still points at a Secret named <code>shuttle-tls</code>.</strong> A Secret belongs to one namespace, and the certificate you created in milestone 3 lives in <code>shuttlebook-dev</code> and names only <code>shuttle.test</code>. To apply prod, you must create a separate <code>shuttle-tls</code> in <code>shuttlebook-prod</code>, with a certificate whose SAN (the list of names the certificate vouches for) is <code>DNS:shuttle-prod.test</code>. P5 only checks the <code>tls</code> declaration in the Ingress, so it still passes when the Secret is missing or the certificate names the wrong host. Prod also needs its own <code>shuttle-db</code> Secret.</p></div>
<p>Commands for a self-signed prod certificate, only if you really want to apply the prod overlay to your learning cluster (not run on a cluster in this lesson):</p>
<pre><code class="language-bash">mkdir -p ~/hoc-tls &amp;&amp; chmod 700 ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/shuttle-prod.key -out ~/hoc-tls/shuttle-prod.crt -subj /CN=shuttle-prod.test -addext subjectAltName=DNS:shuttle-prod.test
kubectl --context kind-labflow create namespace shuttlebook-prod
kubectl --context kind-labflow -n shuttlebook-prod create secret tls shuttle-tls --cert="$HOME/hoc-tls/shuttle-prod.crt" --key="$HOME/hoc-tls/shuttle-prod.key"</code></pre>
<p><code>includeSelectors: true</code> adds the label to selectors too. That gives dev exactly the selectors of milestone 3. A Deployment's selector cannot be edited after creation, so changing it on a running cluster is rejected.</p>
<p>The milestone checker <code>06-moc4.mjs</code>, which is also the runnable version for those without a cluster:</p>
<pre><code class="language-javascript">import { build, sourceDocs } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/moc-4';
const [dev, prod] = ['dev', 'prod'].map((n) =&gt; build(&#96;&#36;{dir}/overlays/&#36;{n}&#96;));
const all = [...dev, ...prod];
const podSpecs = (docs) =&gt; docs.flatMap((d) =&gt; d.kind === 'Pod' ? [d.spec]
  : [d.spec?.template?.spec, d.spec?.jobTemplate?.spec.template.spec].filter(Boolean));
const containers = (docs) =&gt; podSpecs(docs).flatMap((s) =&gt; s.containers);
const namespaces = (docs) =&gt; new Set(docs.filter((d) =&gt; d.kind !== 'Namespace').map((d) =&gt; d.metadata.namespace));
const configs = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'ConfigMap');
const refs = (docs) =&gt; containers(docs).flatMap((c) =&gt; (c.envFrom ?? []).map((e) =&gt; e.configMapRef?.name)).filter(Boolean);
const hosts = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'Ingress').flatMap((d) =&gt; d.spec.rules.map((r) =&gt; r.host));

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
check('P1 mỗi môi trường đúng một namespace, hai tên khác nhau', [
  (namespaces(dev).size !== 1 || namespaces(prod).size !== 1) &amp;&amp; 'có đối tượng nằm lạc namespace',
  [...namespaces(dev)][0] === [...namespaces(prod)][0] &amp;&amp; 'dev và prod chung namespace',
]);
check('P2 không giá trị bí mật trong tệp và trong bản dựng', [
  ...[...sourceDocs(dir), ...all].filter((d) =&gt; d.kind === 'Secret').map((d) =&gt; &#96;có Secret/&#36;{d.metadata.name}&#96;),
  ...containers(all).flatMap((c) =&gt; c.env ?? [])
    .filter((e) =&gt; /PASSWORD|TOKEN|SECRET/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value)
    .map((e) =&gt; &#96;env &#36;{e.name} ghi thẳng giá trị&#96;),
]);
check('P3 cấu hình sinh bằng generator và được tham chiếu đúng tên', [
  !refs(all).length &amp;&amp; 'chưa container nào dùng ConfigMap',
  ...refs(all).filter((n) =&gt; !configs(all).some((c) =&gt; c.metadata.name === n) || !/-[a-z0-9]{10}$/.test(n)).map((n) =&gt; &#96;tên &#36;{n}&#96;),
]);
check('P4 cấu hình prod khác dev', [
  JSON.stringify(configs(dev).map((c) =&gt; c.data)) === JSON.stringify(configs(prod).map((c) =&gt; c.data)) &amp;&amp; 'giống hệt nhau',
  configs(prod).some((c) =&gt; c.data?.LOG_LEVEL === 'debug') &amp;&amp; 'prod còn LOG_LEVEL=debug',
]);
check('P5 host của dev và prod không trùng, host nào cũng có TLS', [
  ...hosts(prod).filter((h) =&gt; hosts(dev).includes(h)).map((h) =&gt; &#96;trùng host &#36;{h}&#96;),
  ...all.filter((d) =&gt; d.kind === 'Ingress').flatMap((d) =&gt; d.spec.rules
    .filter((r) =&gt; !d.spec.tls?.some((t) =&gt; t.hosts?.includes(r.host))).map((r) =&gt; &#96;&#36;{r.host}: chưa khai TLS&#96;)),
]);
check('P6 ảnh nào cũng ghim tag', containers(all)
  .filter((c) =&gt; !/:(?!latest$)[&#92;w.-]+$/.test(c.image ?? '')).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;));

console.log(&#96;KIỂM MỐC 4 (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of [...new Set(errors)]) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(results.every(([, e]) =&gt; !e.length) ? 'KẾT QUẢ: ĐẠT' : 'KẾT QUẢ: CHƯA ĐẠT');</code></pre>
<pre><code class="language-bash">node chay/k8s-4-5-lab/06-moc4.mjs chay/k8s-4-5-lab/moc-4
<span class="tok-comment"># replace the path below with the k8s folder inside your own project repository</span>
node chay/k8s-4-5-lab/06-moc4.mjs "$HOME/path-to-your-repo/k8s"</code></pre>
<div class="out">KIỂM MỐC 4 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-4-5-lab/moc-4
PASS P1 mỗi môi trường đúng một namespace, hai tên khác nhau
PASS P2 không giá trị bí mật trong tệp và trong bản dựng
PASS P3 cấu hình sinh bằng generator và được tham chiếu đúng tên
PASS P4 cấu hình prod khác dev
PASS P5 host của dev và prod không trùng, host nào cũng có TLS
PASS P6 ảnh nào cũng ghim tag
KẾT QUẢ: ĐẠT</div>
<p>The second command is for your own topic. You are standing in <code>lab-4-5</code>, which does not contain your project repository's <code>k8s/</code> folder, so replace the sample path with the real path to the <code>k8s</code> folder in your repository (the folder holding <code>base/</code> and <code>overlays/</code>). The result block above belongs to the first command.</p>
<div class="callout warn"><p><strong>The checker requires <code>envFrom</code>.</strong> P3 only counts ConfigMaps used through <code>envFrom</code> with <code>configMapRef</code>. If you use only <code>configMapKeyRef</code> or mount the ConfigMap as a volume, the setup may be valid Kubernetes, but the checker reports "chưa container nào dùng ConfigMap" (no container uses a ConfigMap).</p></div>
<p>On the cluster, do dev only. Delete the old PostgreSQL Pod first, because the <code>env</code> and volumes of an existing Pod cannot be edited. Deleting it <strong>loses the data</strong> in that Pod: learning clusters only; chapter 5 gives it a durable disk.</p>
<pre><code class="language-bash">cd chay/k8s-4-5-lab/moc-4
k() { kubectl --context kind-labflow "$@"; }
mkdir -p ~/hoc-secret &amp;&amp; chmod 700 ~/hoc-secret
openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/shuttle-dev
chmod 600 ~/hoc-secret/shuttle-dev

k create namespace shuttlebook-dev
k -n shuttlebook-dev create secret generic shuttle-db --from-file=DB_PASSWORD="$HOME/hoc-secret/shuttle-dev"
<span class="tok-comment"># learning cluster only: delete the old database Pod (its data is lost)</span>
k -n shuttlebook-dev delete pod shuttle-postgres --ignore-not-found
k apply -k overlays/dev
k -n shuttlebook-dev wait --for=condition=Ready pod/shuttle-postgres --timeout=180s
k -n shuttlebook-dev rollout status deployment/shuttle-api
k -n shuttlebook-dev exec deploy/shuttle-api -- printenv LOG_LEVEL
k -n shuttlebook-dev exec deploy/shuttle-api -- ls /run/secrets/shuttle
cd ../../..</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pod <code>shuttle-postgres</code> Ready; Deployment <code>shuttle-api</code> finishes its rollout; <code>printenv</code> prints <code>debug</code>; <code>ls</code> shows file <code>db-password</code>. If the namespace does not exist, the create command succeeds; if it does, it says it already exists (ignore). If Secret <code>shuttle-tls</code> is missing, revisit the commands in milestone 3. <strong>Done when:</strong> the checker prints a pass for your folder, and <code>git grep -n -i password</code> finds only variable names or paths, never a value.</p></div>
<p>The prod overlay here is practice in separating environments, not real production: PostgreSQL is still a bare Pod with no durable disk or backup (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">chapter 5</a>).</p>
<h3>🚀 Stretch goals</h3>
<ul><li>Add a <code>staging</code> overlay without copying any base file.</li><li>Add a check to the grader: every prod container has <code>requests.memory</code>.</li><li>Replace the hand-made Secret with an ExternalSecret backed by the fake store of lesson 4.3.</li><li>Write a CI job running <code>01-cham.mjs</code> on every pull request, exiting non-zero on any FAIL (the program does not do that yet).</li></ul>
<h3>How companies do it</h3>
<p>Manifests live in Git and are reviewed like code; CI builds every overlay and runs gates on the <strong>final build</strong>. Secret values stay in a secret manager or in sealed form, never readable. Dev, staging and prod use separate namespaces or separate clusters; developers usually have read-only access to production; deployment goes through CI or GitOps (the cluster syncs itself from Git, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>), and nobody types <code>apply</code> there by hand. There is a runbook for "Pod does not start because of configuration" that separates two cases: <code>CreateContainerConfigError</code> (the container never ran; read Events) and <code>CrashLoopBackOff</code> (the app ran and exited; read <code>kubectl logs &lt;pod&gt; --previous</code>); and a password rotation schedule.</p>
<h3>Interview questions</h3>
<p><strong>Intern/fresher — "How do ConfigMap and Secret differ?"</strong> Sample: "ConfigMap holds non-secret settings; Secret holds sensitive data, its values are written in base64, and you can restrict access and enable encryption at rest." Follow-up: why does base64 not protect? Anyone can decode it, no key required. Common mistake: saying Secrets are encrypted out of the box.</p>
<p><strong>1–2 years — "A new Pod is stuck in CreateContainerConfigError. What do you do?"</strong> Sample: "Read the Events with <code>describe</code>, find the missing ConfigMap, Secret or key, check the namespace, then fix it in Git." Follow-up: why is the old Pod still serving? The rolling update may not remove old Pods while new ones are not ready, depending on <code>maxUnavailable</code>. Common mistake: reading app logs for a container that never ran.</p>
<p><strong>1–2 years — "A Pod is in CrashLoopBackOff after a configuration change. What do you do?"</strong> Sample: "Read <code>kubectl logs &lt;pod&gt; --previous</code> for the error of the run that just died, check the exit code with <code>describe</code>, compare with the latest configuration change, then roll back or fix it in Git." Follow-up: how does it differ from <code>CreateContainerConfigError</code>? Here the container ran and then exited; there it never ran. Common mistake: deleting the Pod to "restart it" while the setting is still wrong.</p>
<p><strong>1–2 years — "How do you change configuration so it can be rolled back?"</strong> Sample: "The ConfigMap name carries a version or hash and the Deployment points to that name; <code>rollout undo</code> returns to the old template, then I fix Git to match." Follow-up: what about old ConfigMaps piling up? Clean them deliberately and keep those a ReplicaSet still references. Common mistake: editing in place with <code>kubectl edit</code>.</p>
<p><strong>3+ years — "The database password just landed in Git. What now?"</strong> Sample: "Rotate in two steps to avoid downtime. Step 1: create a new credential that works alongside the old one, update the Secret and roll out. Step 2: once every Pod uses the new one, revoke the old one. Then check access logs, clean history and add a scanning gate. If it is being exploited right now, revoke immediately and accept the downtime." Follow-up: why not clean history first? Cleaning cannot recall copies already taken. Common mistake: treating a private repository as not leaked.</p>
<p>What does "alongside" mean? A PostgreSQL role (account) has only one password, so you normally use a second role with the same privileges. Say the app currently logs in as <code>app_a</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Now</span><span class="lz-t">app_a (leaked)</span><span class="lz-d">Every Pod uses this account.</span></div><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Add app_b</span><span class="lz-d">Create it in the database, put its name and password into config and Secret; roll out. Both can log in.</span></div><div class="lz-step"><span class="lz-k">Check</span><span class="lz-t">No app_a sessions</span><span class="lz-d">Look at the database sessions: every Pod and job has moved.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Revoke app_a</span><span class="lz-d">Forbid its login and end its remaining sessions.</span></div></div>
<h3>✅ Reference solution (read after you finish)</h3>
<p><code>solution/base/kustomization.yaml</code> (delete <code>configmap.yaml</code> and <code>secret.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
configMapGenerator:
  - name: labflow-code
    files:
      - app/server.mjs
      - app/config.mjs
  - name: labflow-env
    literals:
      - APP_ENV=dev
      - LOG_LEVEL=info
      - BOOKING_ENABLED=true
      - MAX_BOOKINGS_PER_DAY=3</code></pre>
<p><code>solution/base/deployment.yaml</code>. <code>defaultMode: 0400</code> here relies on the container running as root; if you switch to an ordinary user, add <code>fsGroup</code> and test again (see the note in section 5):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      automountServiceAccountToken: false
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - name: http
              containerPort: 3000
          envFrom:
            - configMapRef:
                name: labflow-env
          env:
            - name: DB_PASSWORD_FILE
              value: /run/secrets/labflow/db-password
          resources:
            requests:
              cpu: 20m
              memory: 64Mi
          readinessProbe:
            httpGet:
              path: /healthz
              port: http
          volumeMounts:
            - name: code
              mountPath: /app
              readOnly: true
            - name: db-secret
              mountPath: /run/secrets/labflow
              readOnly: true
      volumes:
        - name: code
          configMap:
            name: labflow-code
        - name: db-secret
          secret:
            secretName: labflow-db
            defaultMode: 0400
            items:
              - key: DB_PASSWORD
                path: db-password</code></pre>
<p><code>solution/overlays/dev</code> and <code>prod</code>:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab4-dev
resources:
  - namespace.yaml
  - ../../base
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - LOG_LEVEL=debug</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab4-prod
resources:
  - namespace.yaml
  - ../../base
replicas:
  - name: labflow-api
    count: 2
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=warn
patches:
  - path: patch-api.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: api
          resources:
            limits:
              memory: 128Mi</code></pre>
<p><code>solution/base/app/config.mjs</code>:</p>
<pre><code class="language-javascript">const LEVELS = ['debug', 'info', 'warn', 'error'];

export function loadConfig(env, readFile) {
  const errors = [];
  const oneOf = (name, allowed) =&gt; {
    if (allowed.includes(env[name])) return env[name];
    errors.push(&#96;&#36;{name} must be one of: &#36;{allowed.join(', ')}&#96;);
  };
  const positiveInt = (name) =&gt; {
    if (/^[1-9]&#92;d*$/.test(env[name] ?? '')) return Number(env[name]);
    errors.push(&#96;&#36;{name} must be a positive integer&#96;);
  };
  const secretFile = (name) =&gt; {
    const file = env[&#96;&#36;{name}_FILE&#96;];
    if (!file) return void errors.push(&#96;&#36;{name}_FILE is missing&#96;);
    let value;
    try {
      value = readFile(file);
    } catch {
      return void errors.push(&#96;&#36;{name}_FILE cannot be read&#96;);
    }
    if (value === '' || /&#92;s$/.test(value)) return void errors.push(&#96;&#36;{name} is empty or ends with whitespace&#96;);
    return value;
  };

  const config = {
    appEnv: oneOf('APP_ENV', ['dev', 'prod']),
    logLevel: oneOf('LOG_LEVEL', LEVELS),
    bookingEnabled: oneOf('BOOKING_ENABLED', ['true', 'false']) === 'true',
    maxPerDay: positiveInt('MAX_BOOKINGS_PER_DAY'),
    dbPassword: secretFile('DB_PASSWORD'),
  };
  if (errors.length) throw new Error(errors.join('; '));
  return Object.freeze(config);
}</code></pre>
<pre><code class="language-bash">for f in 01-cham 02-khoi-dong 03-thu-config 04-doi-cau-hinh; do
  node chay/k8s-4-5-lab/$f.mjs chay/k8s-4-5-lab/solution
done</code></pre>
<div class="out">BỘ CHẤM (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-4-5-lab/solution
PASS C1 mọi đối tượng prod nằm trong labflow-lab4-prod
PASS C2 trong thư mục không có giá trị bí mật nào
PASS C3 mật khẩu đi vào Pod bằng tệp, không bằng env
PASS C4 mọi giá trị cấu hình đúng dạng
PASS C5 ConfigMap cấu hình do generator sinh (tên có mã băm)
PASS C6 dev và prod mang đúng cấu hình của mình
PASS C7 bản vá trúng đúng container của prod
PASS C8 mọi khoá được tham chiếu đều tồn tại
PASS C9 prod có từ 2 bản sao, ảnh ghim tag
PASS C10 tệp bí mật: chỉ đúng một khoá, chỉ đọc, quyền 0400
=&gt; 10/10 kiểm tra đạt</div>
<div class="out">KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)
thư mục: chay/k8s-4-5-lab/solution
dev : /config 200 {"appEnv":"dev","logLevel":"debug","bookingEnabled":true,"maxPerDay":3,"passwordBytes":22}
prod: /config 200 {"appEnv":"prod","logLevel":"warn","bookingEnabled":true,"maxPerDay":3,"passwordBytes":22}</div>
<div class="out">THỬ HÀM loadConfig: chay/k8s-4-5-lab/solution
PASS cấu hình đúng: đọc được, kiểu đúng
PASS chuỗi "false" phải thành false
PASS BOOKING_ENABLED="yes" bị từ chối
PASS MAX_BOOKINGS_PER_DAY="three" bị từ chối
PASS thiếu DB_PASSWORD_FILE: không dùng mật khẩu mặc định
PASS tệp mật khẩu không đọc được thì dừng
PASS mật khẩu dính dấu xuống dòng thì dừng, không in ra
PASS hai lỗi thì báo đủ cả hai trong một lần
=&gt; 8/8 tình huống đúng</div>
<div class="out">ĐỔI LOG_LEVEL của một bản sao rồi dựng lại prod: chay/k8s-4-5-lab/solution
trước: LOG_LEVEL=warn   ConfigMap labflow-env-h42dbmbkf7
sau  : LOG_LEVEL=error  ConfigMap labflow-env-822tkbg49t
Pod template ĐỔI -&gt; apply xong Deployment rollout Pod mới</div>
<p><code>passwordBytes</code> is 22 here because program 02 uses a 22-byte fake password; on your cluster it is 32. <strong>Why the password must be replaced:</strong> once a file is committed, every copy of the repository keeps that value.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Copy <code>starter</code> to <code>myfix</code>; fix it until <code>01-cham.mjs</code> scores 10/10 and <code>03-thu-config.mjs</code> scores 8/8.</li><li>Predict, then try: rename the container in the prod patch to <code>apl</code>. What does 02 say? Undo.</li><li>Predict, then try: add <code>BOOKING_ENABLED=yes</code> to the prod overlay. Is dev affected? Undo.</li><li>Predict, then try: change <code>defaultMode: 0400</code> to <code>400</code>. Which check fails? Undo.</li></ol><p><strong>Done when:</strong> step 1 reaches both scores; step 2: 02 reports prod rejected because container <code>apl</code> has no image, dev still returns 200; step 3: prod exits with code 1 naming <code>BOOKING_ENABLED</code>, dev still 200; step 4: C10 fails with <code>defaultMode=400</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">ConfigMap</span><span class="v">Object holding non-secret settings.</span></div><div class="kv"><span class="k">Secret</span><span class="v">Object holding sensitive data; base64 is not encryption.</span></div><div class="kv"><span class="k">Overlay</span><span class="v">What one environment changes compared with the base.</span></div><div class="kv"><span class="k">configMapGenerator</span><span class="v">Creates a ConfigMap whose name carries a content hash.</span></div><div class="kv"><span class="k">Fail fast</span><span class="v">Refuse to start as soon as configuration is wrong.</span></div><div class="kv"><span class="k">defaultMode</span><span class="v">Permissions of files mounted from a Secret or ConfigMap.</span></div><div class="kv"><span class="k">CrashLoopBackOff</span><span class="v">A container keeps running and exiting; the kubelet waits longer before each restart.</span></div><div class="kv"><span class="k">Rollout</span><span class="v">The Deployment replacing old Pods with Pods from the new template.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A clean <code>kubectl kustomize</code> only means the YAML could be merged.</li><li>Configuration errors surface in three places: the API server, the kubelet, and the app itself (on a cluster: <code>CrashLoopBackOff</code>, read with <code>logs --previous</code>).</li><li>The app must check types, report every error at once, and never print secrets.</li><li>A hashed ConfigMap name turns a settings change into a rollout you can undo.</li><li>Secret values do not belong in Git; if they got there, change them.</li><li>Milestone 4: your topic has two environments from one manifest set. Chapter 5 gives data a durable home.</li></ul>
<p>Next: <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-6-quiz">4.6 — Chapter 4 quiz</a>. Full path: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ConfigMaps</span><span class="lc-sub">How settings reach a Pod and how they update.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/secret/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Secrets</span><span class="lc-sub">Secret types, file mounts, file modes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Good practices for Secrets</span><span class="lc-sub">The read paths to Secrets that need locking down.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize</span><span class="lc-sub">Generators, bases, overlays, patches.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · 🧪 Lab chương 4 + 🛠 Mốc dự án 4</span>
<h2>Cấu hình chỉ đúng khi bản dựng đúng, app khởi động được, và không mật khẩu nào nằm trong Git</h2>
<p class="lead">Bạn nhận một thư mục cấu hình LabFlow dựng được nhưng hỏng gần như mọi chỗ. Bạn sửa tới khi bộ chấm đạt 10/10, viết hàm đọc cấu hình biết từ chối giá trị sai, cho app khởi động thử ở cả dev lẫn prod, rồi làm Mốc dự án 4.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — bí mật sống ở đâu</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-7-trien-khai">API Design 12.7 — checklist triển khai</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5 — dev với prod</a>: bí mật không phải mã nguồn, app nên dừng ngay khi cấu hình sai, và mỗi môi trường có phần khác của riêng nó. Lab này không giảng lại, mà bắt bạn làm đúng ba việc đó bằng đối tượng Kubernetes.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">4.1 ConfigMap</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">4.2 Secret</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">4.3 Sealed Secrets và External Secrets</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">4.4 Kustomize</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>
<h3>1. Bối cảnh — “dựng được mà, sao không chạy?”</h3>
<p>Tình huống giả định: nhóm đồ án SWP391 đưa API đặt phòng lab của LabFlow lên cụm kind. Một bạn viết cấu hình cho dev và prod, thấy <code>kubectl kustomize</code> (lệnh trộn các tệp thành YAML cuối cùng) không báo lỗi nên đẩy lên Git. Sáng hôm sau bạn là người phải cho nó chạy.</p>
<p>Liên tưởng đời thường: mở chi nhánh quán ăn. <strong>Thực đơn dán tường</strong> là ConfigMap (cấu hình không bí mật). <strong>Phong bì đựng chìa khoá két</strong> là Secret (bí mật). <strong>Bộ hồ sơ mẫu kèm tờ ghi phần khác của từng chi nhánh</strong> là Kustomize base và overlay (bộ gốc và lớp phủ). Người đầu bếp đọc thực đơn trước ca là hàm đọc cấu hình của app. In được hồ sơ không có nghĩa là quán mở được cửa.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Chấm bộ khởi đầu</span><span class="lz-d">Thấy 0/10 và đọc từng lỗi.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Khởi động thử</span><span class="lz-d">Chạy app thật theo bản dựng, bóc từng lớp lỗi.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Viết loadConfig</span><span class="lz-d">App tự từ chối cấu hình sai, đạt 8/8.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Đổi cấu hình</span><span class="lz-d">Chứng minh đổi một dòng là có rollout.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Kiểm trên cụm kind</span><span class="lz-d">Tạo Secret ngoài Git, áp, quay lui, phá thử.</span></div><div class="lz-step"><span class="lz-k">Trạm 6</span><span class="lz-t">Mốc dự án 4</span><span class="lz-d">ConfigMap, Secret, overlay dev/prod cho đề tài của bạn.</span></div></div>
<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Một giá trị cấu hình đi qua năm chặng trước khi app nhìn thấy nó. Khi hỏng, câu hỏi đầu tiên là: <strong>nó chết ở chặng nào?</strong></p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy bạn hoặc CI: Kustomize</div><div class="lz-nsub">Trộn base và overlay, sinh ConfigMap có mã băm trong tên. Chưa chạm cụm.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API server (cửa nhận lệnh) rồi etcd (kho trạng thái)</div><div class="lz-nsub">Kiểm hình dạng đối tượng rồi lưu. Container thiếu <code>image</code> bị chặn ở đây.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Controller và scheduler</div><div class="lz-nsub">Deployment tạo ReplicaSet và Pod, scheduler (bộ xếp chỗ) chọn node.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (người quản lý node)</div><div class="lz-nsub">Lấy ConfigMap, Secret, đặt biến môi trường, gắn tệp. Thiếu khoá thì container không khởi động.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tiến trình Node trong container</div><div class="lz-nsub">Đọc, kiểm, rồi mới nghe cổng. Giá trị sai chỉ lộ ở đây, nếu app chịu kiểm.</div></div></div></div>
<p>CoreDNS và kube-proxy (đã gặp ở chương 3) không tham gia đoạn này: chúng lo việc gọi nhau, không lo đưa cấu hình vào Pod.</p>
<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Hai namespace (không gian tên, “phòng riêng” trong cụm): <code>labflow-lab4-dev</code> và <code>labflow-lab4-prod</code>. Giữ nguyên tên tệp trong <code>app/</code> và tên đối tượng <code>labflow-api</code>, <code>labflow-env</code>, <code>labflow-db</code>.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody><tr><td>C1</td><td>Mọi đối tượng của prod nằm trong <code>labflow-lab4-prod</code></td><td>4.4</td></tr><tr><td>C2</td><td>Không tệp nào trong thư mục mang giá trị bí mật; lab này cấm luôn <code>secretGenerator</code>. Secret <code>labflow-db</code> (khoá <code>DB_PASSWORD</code>) được tạo ngoài Git</td><td>4.2, 4.3</td></tr><tr><td>C3</td><td>Mật khẩu vào Pod bằng tệp; biến <code>DB_PASSWORD_FILE</code> ghi đường dẫn tệp đó</td><td>4.2</td></tr><tr><td>C4</td><td>Giá trị đúng dạng (bảng dưới)</td><td>4.1</td></tr><tr><td>C5</td><td><code>labflow-env</code> do <code>configMapGenerator</code> (bộ sinh ConfigMap) tạo</td><td>4.4</td></tr><tr><td>C6</td><td>dev có <code>APP_ENV=dev</code>; prod có <code>APP_ENV=prod</code> và không ghi log mức <code>debug</code></td><td>4.4</td></tr><tr><td>C7</td><td>Bản vá (patch) của prod trúng container <code>api</code>, đặt được <code>limits.memory</code></td><td>4.4</td></tr><tr><td>C8</td><td>Mọi khoá bắt buộc được tham chiếu đều tồn tại</td><td>4.1</td></tr><tr><td>C9</td><td>prod có ít nhất 2 bản sao, ảnh ghim tag, không <code>latest</code></td><td>4.4</td></tr><tr><td>C10</td><td>Volume bí mật chỉ chứa khoá <code>DB_PASSWORD</code>, chỉ đọc, quyền <code>0400</code></td><td>4.2</td></tr></tbody></table>
<table><thead><tr><th>Biến</th><th>Giá trị hợp lệ</th></tr></thead><tbody><tr><td><code>APP_ENV</code></td><td><code>dev</code> hoặc <code>prod</code></td></tr><tr><td><code>LOG_LEVEL</code></td><td><code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code></td></tr><tr><td><code>BOOKING_ENABLED</code></td><td>chuỗi <code>true</code> hoặc <code>false</code></td></tr><tr><td><code>MAX_BOOKINGS_PER_DAY</code></td><td>số nguyên dương</td></tr><tr><td><code>DB_PASSWORD_FILE</code></td><td>đường dẫn tới tệp không rỗng, không có khoảng trắng hay xuống dòng ở cuối</td></tr></tbody></table>
<p><strong>Phần viết mã.</strong> Trong <code>base/app/config.mjs</code>, hàm <code>loadConfig(env, readFile)</code> trả <code>{ appEnv, logLevel, bookingEnabled, maxPerDay, dbPassword }</code>, trong đó <code>bookingEnabled</code> là boolean (đúng/sai) và <code>maxPerDay</code> là số. Sai thì ném lỗi (throw) kèm <strong>tên của mọi biến sai</strong> trong một thông báo, và <strong>không bao giờ</strong> in giá trị mật khẩu. <code>readFile</code> được truyền vào từ ngoài để bộ thử đưa tệp giả mà không đụng đĩa.</p>
<h3>4. Mã khởi đầu — chép về máy rồi chạy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên, <code>kubectl</code> (cài ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>, chỉ dùng phía client) và gói <code>js-yaml</code>. Windows: gõ trong WSL (Linux chạy trong Windows). Mọi khối kết quả trong bài là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1; bản kubectl này đã hết hỗ trợ, bạn dùng bản mới hơn, mã băm trong tên ConfigMap là của lần chạy đó).</p>
<pre><code class="language-bash">mkdir -p lab-4-5/chay/k8s-4-5-lab lab-4-5/tmp
cd lab-4-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-4-5-lab/starter/base/app chay/k8s-4-5-lab/starter/overlays/{dev,prod}</code></pre>
<p>Cây thư mục của bộ khởi đầu:</p>
<pre><code class="language-text">chay/k8s-4-5-lab/
  kz.mjs  01-cham.mjs  02-khoi-dong.mjs  03-thu-config.mjs
  starter/
    base/            kustomization.yaml  deployment.yaml  service.yaml
                     configmap.yaml  secret.yaml
    base/app/        server.mjs  config.mjs
    overlays/dev/    kustomization.yaml  namespace.yaml
    overlays/prod/   kustomization.yaml  namespace.yaml  patch-api.yaml</code></pre>
<p><code>starter/base/kustomization.yaml</code>. Bộ sinh <code>labflow-code</code> gói hai tệp Node thành ConfigMap để chạy được trên cụm mà <strong>không phải build ảnh</strong>. Đây là đường tắt cho lab; đi làm thì mã nằm trong ảnh.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
  - configmap.yaml
  - secret.yaml
configMapGenerator:
  - name: labflow-code
    files:
      - app/server.mjs
      - app/config.mjs</code></pre>
<p><code>starter/base/deployment.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - name: http
              containerPort: 3000
          envFrom:
            - configMapRef:
                name: labflow-env
          env:
            - name: DB_PASSWORD
              value: "FAKE-lab4-password"
            - name: MAX_BOOKINGS_PER_DAY
              valueFrom:
                configMapKeyRef:
                  name: labflow-env
                  key: MAX_PER_DAY
          resources:
            requests:
              cpu: 20m
              memory: 64Mi
          readinessProbe:
            httpGet:
              path: /healthz
              port: http
          volumeMounts:
            - name: code
              mountPath: /app
              readOnly: true
      volumes:
        - name: code
          configMap:
            name: labflow-code</code></pre>
<p><code>starter/base/service.yaml</code>, <code>configmap.yaml</code>, <code>secret.yaml</code> (mật khẩu giả, cố ý để lộ):</p>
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
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
data:
  APP_ENV: "dev"
  LOG_LEVEL: "debug"
  BOOKING_ENABLED: "yes"
  MAX_BOOKINGS_PER_DAY: "3"</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
type: Opaque
stringData:
  DB_PASSWORD: "FAKE-lab4-password"</code></pre>
<p>Overlay dev gồm <code>kustomization.yaml</code> và <code>namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab4-dev
resources:
  - namespace.yaml
  - ../../base</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab4-dev</code></pre>
<p>Overlay prod: <code>kustomization.yaml</code>, <code>patch-api.yaml</code>, và <code>namespace.yaml</code> (giống của dev, đổi tên thành <code>labflow-lab4-prod</code>):</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - ../../base
images:
  - name: node
    newTag: latest
patches:
  - path: patch-api.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: app
          resources:
            limits:
              memory: 128Mi</code></pre>
<p><code>starter/base/app/server.mjs</code> đã đúng, không cần sửa. <code>/config</code> chỉ trả độ dài mật khẩu, không trả mật khẩu:</p>
<pre><code class="language-javascript">import http from 'node:http';
import fs from 'node:fs';
import { loadConfig } from './config.mjs';

let config;
try {
  config = loadConfig(process.env, (file) =&gt; fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(&#96;config error: &#36;{error.message}&#96;);
  process.exit(1);
}

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/healthz') return res.end('ok');
  if (req.url === '/config') {
    const { dbPassword, ...visible } = config;
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ ...visible, passwordBytes: Buffer.byteLength(dbPassword ?? '') }));
  }
  res.statusCode = 404;
  res.end('not found');
});
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0');
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
if (process.env.LIFETIME_MS) setTimeout(() =&gt; process.exit(0), Number(process.env.LIFETIME_MS)).unref();</code></pre>
<p><code>starter/base/app/config.mjs</code> — tệp bạn sẽ viết lại:</p>
<pre><code class="language-javascript">export function loadConfig(env, readFile) {
  return {
    appEnv: env.APP_ENV,
    logLevel: env.LOG_LEVEL,
    bookingEnabled: Boolean(env.BOOKING_ENABLED),
    maxPerDay: Number(env.MAX_BOOKINGS_PER_DAY),
    dbPassword: env.DB_PASSWORD || 'postgres',
  };
}</code></pre>
<h4>Bộ công cụ chấm</h4>
<p>Lưu bốn tệp sau vào <code>chay/k8s-4-5-lab/</code>. Đừng sửa chúng. <code>kz.mjs</code> gọi <code>kubectl kustomize</code> thật:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export function build(dir) {
  const r = spawnSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(r.stderr.trim());
  return yaml.loadAll(r.stdout).filter(Boolean);
}

export const find = (docs, kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));

export const sourceDocs = (dir) =&gt; fs.readdirSync(dir, { recursive: true })
  .filter((f) =&gt; f.endsWith('.yaml'))
  .flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8')).filter(Boolean));</code></pre>
<p><code>01-cham.mjs</code> — bộ chấm C1 tới C10:</p>
<pre><code class="language-javascript">import { build, find, sourceDocs } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const envs = ['dev', 'prod'].map((name) =&gt; {
  const docs = build(&#96;&#36;{dir}/overlays/&#36;{name}&#96;);
  const dep = find(docs, 'Deployment', 'labflow-api');
  const pod = dep.spec.template.spec;
  const api = pod.containers.find((c) =&gt; c.name === 'api');
  const refName = api.envFrom?.find((e) =&gt; e.configMapRef)?.configMapRef.name;
  return { name, docs, dep, pod, api, refName, data: find(docs, 'ConfigMap', refName)?.data ?? {} };
});
const [dev, prod] = envs;
const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
const each = (fn) =&gt; envs.flatMap((e) =&gt; [fn(e)].flat().filter(Boolean).map((m) =&gt; &#96;&#36;{e.name}: &#36;{m}&#96;));

check('C1 mọi đối tượng prod nằm trong labflow-lab4-prod', prod.docs
  .filter((d) =&gt; d.kind !== 'Namespace' &amp;&amp; d.metadata.namespace !== 'labflow-lab4-prod')
  .map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}: namespace &#36;{d.metadata.namespace ?? '(không ghi)'}&#96;));

const source = sourceDocs(dir);
check('C2 trong thư mục không có giá trị bí mật nào', [
  ...source.filter((d) =&gt; d.kind === 'Secret' &amp;&amp; (d.data || d.stringData)).map((d) =&gt; &#96;Secret/&#36;{d.metadata.name} mang giá trị&#96;),
  ...source.flatMap((d) =&gt; d.spec?.template?.spec?.containers ?? []).flatMap((c) =&gt; c.env ?? [])
    .filter((e) =&gt; /PASSWORD|TOKEN|SECRET/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value)
    .map((e) =&gt; &#96;env &#36;{e.name} ghi thẳng giá trị&#96;),
  ...source.flatMap((d) =&gt; d.secretGenerator ?? []).map((g) =&gt; &#96;có secretGenerator &#36;{g.name} (lab này không cho dùng)&#96;),
]);

const secretVolume = (e) =&gt; e.pod.volumes?.find((v) =&gt; v.secret?.secretName === 'labflow-db');
const secretMount = (e) =&gt; e.api.volumeMounts?.find((m) =&gt; m.name === secretVolume(e)?.name);
check('C3 mật khẩu đi vào Pod bằng tệp, không bằng env', each((e) =&gt; {
  const file = e.api.env?.find((x) =&gt; x.name === 'DB_PASSWORD_FILE')?.value;
  const mount = secretMount(e);
  return [
    e.api.env?.some((x) =&gt; x.name === 'DB_PASSWORD') &amp;&amp; 'còn env DB_PASSWORD',
    !(mount &amp;&amp; file?.startsWith(&#96;&#36;{mount.mountPath}/&#96;)) &amp;&amp; 'DB_PASSWORD_FILE không trỏ vào volume Secret labflow-db',
  ];
}));

const rules = {
  APP_ENV: /^(dev|prod)$/,
  LOG_LEVEL: /^(debug|info|warn|error)$/,
  BOOKING_ENABLED: /^(true|false)$/,
  MAX_BOOKINGS_PER_DAY: /^[1-9]&#92;d*$/,
};
check('C4 mọi giá trị cấu hình đúng dạng', each((e) =&gt; Object.entries(rules)
  .filter(([key, rule]) =&gt; !rule.test(e.data[key] ?? ''))
  .map(([key]) =&gt; &#96;&#36;{key}=&#36;{JSON.stringify(e.data[key])}&#96;)));

check('C5 ConfigMap cấu hình do generator sinh (tên có mã băm)', each((e) =&gt;
  !/^labflow-env-[a-z0-9]{10}$/.test(e.refName ?? '') &amp;&amp; &#96;đang trỏ tên cố định "&#36;{e.refName}"&#96;));

check('C6 dev và prod mang đúng cấu hình của mình', [
  dev.data.APP_ENV !== 'dev' &amp;&amp; &#96;dev: APP_ENV=&#36;{dev.data.APP_ENV}&#96;,
  prod.data.APP_ENV !== 'prod' &amp;&amp; &#96;prod: APP_ENV=&#36;{prod.data.APP_ENV}&#96;,
  prod.data.LOG_LEVEL === 'debug' &amp;&amp; 'prod: LOG_LEVEL=debug',
]);

check('C7 bản vá trúng đúng container của prod', [
  ...prod.pod.containers.filter((c) =&gt; !c.image).map((c) =&gt; &#96;container "&#36;{c.name}" không có image&#96;),
  !prod.api.resources?.limits?.memory &amp;&amp; 'container api chưa có limits.memory',
]);

check('C8 mọi khoá được tham chiếu đều tồn tại', each((e) =&gt; (e.api.env ?? [])
  .map((x) =&gt; x.valueFrom?.configMapKeyRef)
  .filter((ref) =&gt; ref &amp;&amp; !ref.optional &amp;&amp; !(ref.key in (find(e.docs, 'ConfigMap', ref.name)?.data ?? {})))
  .map((ref) =&gt; &#96;không có khoá &#36;{ref.key}&#96;)));

check('C9 prod có từ 2 bản sao, ảnh ghim tag', [
  prod.dep.spec.replicas &lt; 2 &amp;&amp; &#96;replicas=&#36;{prod.dep.spec.replicas}&#96;,
  ...prod.pod.containers.filter((c) =&gt; c.image &amp;&amp; !/:(?!latest$)[&#92;w.-]+$/.test(c.image)).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;),
]);

check('C10 tệp bí mật: chỉ đúng một khoá, chỉ đọc, quyền 0400', each((e) =&gt; {
  const secret = secretVolume(e)?.secret;
  if (!secret) return 'chưa có volume Secret labflow-db';
  return [
    secret.defaultMode !== 0o400 &amp;&amp; &#96;defaultMode=&#36;{secret.defaultMode} (cần 256, tức 0400)&#96;,
    !secretMount(e)?.readOnly &amp;&amp; 'mount chưa readOnly',
    !(secret.items?.length === 1 &amp;&amp; secret.items[0].key === 'DB_PASSWORD') &amp;&amp; 'chưa giới hạn items vào DB_PASSWORD',
  ];
}));

console.log(&#96;BỘ CHẤM (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(&#96;=&gt; &#36;{results.filter(([, e]) =&gt; !e.length).length}/&#36;{results.length} kiểm tra đạt&#96;);</code></pre>
<p>Vì sao C2 đánh trượt <strong>mọi</strong> <code>secretGenerator</code> (bộ sinh Secret), không riêng kiểu <code>literals</code>? Kiểu <code>envs:</code> hay <code>files:</code> chỉ chuyển mật khẩu sang một tệp khác, và tệp đó vẫn nằm trong thư mục để Git cầm. Giới hạn của bộ chấm: nó chỉ soi các tệp <code>.yaml</code> (đối tượng Secret, biến <code>env</code>, <code>secretGenerator</code>), không phát hiện một tệp mật khẩu nằm rời. PASS C2 không thay được việc tự soát và công cụ quét bí mật.</p>
<p><code>02-khoi-dong.mjs</code> — đóng vai kubelet: đọc bản dựng, đặt biến môi trường, ghi tệp ra <code>tmp/</code>, rồi chạy <code>server.mjs</code> bằng một tiến trình Node thật trên cổng 19910 và 19911. Nó <strong>bỏ qua</strong> ảnh container, probe, quyền tệp, mạng và etcd. Quy tắc nó giữ: <code>env</code> thắng <code>envFrom</code>, thiếu khoá bắt buộc thì không khởi động (trang <a href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">ConfigMap</a>). Giá trị bí mật “ngoài Git” là một chuỗi giả nằm trong chính chương trình.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { build, find } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const outsideGit = { 'labflow-db': { DB_PASSWORD: 'FAKE-outside-git-value' } };

async function start(name, port) {
  const docs = build(&#96;&#36;{dir}/overlays/&#36;{name}&#96;);
  const pod = find(docs, 'Deployment', 'labflow-api').spec.template.spec;
  const bad = pod.containers.find((c) =&gt; !c.image);
  if (bad) return &#96;API server sẽ từ chối: container "&#36;{bad.name}" thiếu image&#96;;
  const api = pod.containers.find((c) =&gt; c.name === 'api');
  const cm = (n) =&gt; find(docs, 'ConfigMap', n)?.data;

  const env = {};
  for (const from of api.envFrom ?? []) Object.assign(env, cm(from.configMapRef.name));
  for (const item of api.env ?? []) {
    const ref = item.valueFrom?.configMapKeyRef;
    if (ref &amp;&amp; !(ref.key in (cm(ref.name) ?? {}))) return &#96;CreateContainerConfigError: không có khoá &#36;{ref.key}&#96;;
    env[item.name] = ref ? cm(ref.name)[ref.key] : item.value;
  }

  const root = path.resolve('tmp/k8s-4-5-pod', name);
  fs.rmSync(root, { recursive: true, force: true });
  for (const mount of api.volumeMounts ?? []) {
    const volume = pod.volumes.find((v) =&gt; v.name === mount.name);
    const data = volume.configMap
      ? cm(volume.configMap.name)
      : find(docs, 'Secret', volume.secret.secretName)?.stringData ?? outsideGit[volume.secret.secretName];
    const target = path.join(root, mount.mountPath);
    fs.mkdirSync(target, { recursive: true });
    const items = volume.secret?.items ?? Object.keys(data).map((key) =&gt; ({ key, path: key }));
    for (const item of items) fs.writeFileSync(path.join(target, item.path), data[item.key]);
    for (const key of Object.keys(env)) {
      if (env[key].startsWith(&#96;&#36;{mount.mountPath}/&#96;)) env[key] = path.join(root, env[key]);
    }
  }

  const child = spawn(process.execPath, [path.join(root, 'app/server.mjs')], {
    env: { ...env, PORT: String(port), HOST: '127.0.0.1', LIFETIME_MS: '8000' },
  });
  let stderr = '';
  child.stderr.on('data', (d) =&gt; (stderr += d));
  try {
    for (let i = 0; i &lt; 50; i += 1) {
      if (child.exitCode !== null) return &#96;tiến trình thoát mã &#36;{child.exitCode}: &#36;{stderr.trim()}&#96;;
      try {
        const res = await fetch(&#96;http://127.0.0.1:&#36;{port}/config&#96;);
        return &#96;/config &#36;{res.status} &#36;{await res.text()}&#96;;
      } catch (error) {
        if (error.cause?.code !== 'ECONNREFUSED') throw error;
        await new Promise((r) =&gt; setTimeout(r, 100));
      }
    }
    return 'quá 5 giây vẫn chưa nghe cổng';
  } finally {
    child.kill('SIGTERM');
  }
}

console.log('KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)');
console.log(&#96;thư mục: &#36;{dir}&#96;);
console.log(&#96;dev : &#36;{await start('dev', 19910)}&#96;);
console.log(&#96;prod: &#36;{await start('prod', 19911)}&#96;);</code></pre>
<p><code>03-thu-config.mjs</code> — tám tình huống cho <code>loadConfig</code>:</p>
<pre><code class="language-javascript">import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const { loadConfig } = await import(pathToFileURL(path.resolve(dir, 'base/app/config.mjs')));

const good = {
  APP_ENV: 'prod',
  LOG_LEVEL: 'warn',
  BOOKING_ENABLED: 'false',
  MAX_BOOKINGS_PER_DAY: '3',
  DB_PASSWORD_FILE: '/s/db',
};
const files = { '/s/db': 'FAKE-s3cret', '/s/newline': 'FAKE-s3cret&#92;n' };
const read = (f) =&gt; {
  if (!(f in files)) throw new Error('ENOENT');
  return files[f];
};
const load = (change) =&gt; loadConfig({ ...good, ...change }, read);
const rejects = (change, ...names) =&gt; assert.throws(() =&gt; load(change), (error) =&gt; {
  assert.ok(names.every((n) =&gt; error.message.includes(n)), 'thông báo thiếu tên biến');
  assert.ok(!error.message.includes('FAKE-s3cret'), 'thông báo làm lộ mật khẩu');
  return true;
});

const cases = [
  ['cấu hình đúng: đọc được, kiểu đúng', () =&gt; {
    const c = load({});
    assert.deepEqual([c.maxPerDay, c.dbPassword], [3, 'FAKE-s3cret']);
  }],
  ['chuỗi "false" phải thành false', () =&gt; assert.equal(load({}).bookingEnabled, false)],
  ['BOOKING_ENABLED="yes" bị từ chối', () =&gt; rejects({ BOOKING_ENABLED: 'yes' }, 'BOOKING_ENABLED')],
  ['MAX_BOOKINGS_PER_DAY="three" bị từ chối', () =&gt; rejects({ MAX_BOOKINGS_PER_DAY: 'three' }, 'MAX_BOOKINGS_PER_DAY')],
  ['thiếu DB_PASSWORD_FILE: không dùng mật khẩu mặc định', () =&gt; rejects({ DB_PASSWORD_FILE: undefined }, 'DB_PASSWORD_FILE')],
  ['tệp mật khẩu không đọc được thì dừng', () =&gt; rejects({ DB_PASSWORD_FILE: '/s/none' }, 'DB_PASSWORD')],
  ['mật khẩu dính dấu xuống dòng thì dừng, không in ra', () =&gt; rejects({ DB_PASSWORD_FILE: '/s/newline' }, 'DB_PASSWORD')],
  ['hai lỗi thì báo đủ cả hai trong một lần', () =&gt; rejects({ APP_ENV: 'production', LOG_LEVEL: undefined }, 'APP_ENV', 'LOG_LEVEL')],
];

console.log(&#96;THỬ HÀM loadConfig: &#36;{dir}&#96;);
let passed = 0;
for (const [title, run] of cases) {
  try {
    run();
    passed += 1;
    console.log(&#96;PASS &#36;{title}&#96;);
  } catch {
    console.log(&#96;FAIL &#36;{title}&#96;);
  }
}
console.log(&#96;=&gt; &#36;{passed}/&#36;{cases.length} tình huống đúng&#96;);</code></pre>
<p>Chạy bộ chấm trên bộ khởi đầu:</p>
<pre><code class="language-bash">node chay/k8s-4-5-lab/01-cham.mjs chay/k8s-4-5-lab/starter</code></pre>
<div class="out">BỘ CHẤM (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-4-5-lab/starter
FAIL C1 mọi đối tượng prod nằm trong labflow-lab4-prod
     - ConfigMap/labflow-code-c9hh28g997: namespace (không ghi)
     - ConfigMap/labflow-env: namespace (không ghi)
     - Secret/labflow-db: namespace (không ghi)
     - Service/labflow-api: namespace (không ghi)
     - Deployment/labflow-api: namespace (không ghi)
FAIL C2 trong thư mục không có giá trị bí mật nào
     - Secret/labflow-db mang giá trị
     - env DB_PASSWORD ghi thẳng giá trị
FAIL C3 mật khẩu đi vào Pod bằng tệp, không bằng env
     - dev: còn env DB_PASSWORD
     - dev: DB_PASSWORD_FILE không trỏ vào volume Secret labflow-db
     - prod: còn env DB_PASSWORD
     - prod: DB_PASSWORD_FILE không trỏ vào volume Secret labflow-db
FAIL C4 mọi giá trị cấu hình đúng dạng
     - dev: BOOKING_ENABLED="yes"
     - prod: BOOKING_ENABLED="yes"
FAIL C5 ConfigMap cấu hình do generator sinh (tên có mã băm)
     - dev: đang trỏ tên cố định "labflow-env"
     - prod: đang trỏ tên cố định "labflow-env"
FAIL C6 dev và prod mang đúng cấu hình của mình
     - prod: APP_ENV=dev
     - prod: LOG_LEVEL=debug
FAIL C7 bản vá trúng đúng container của prod
     - container "app" không có image
     - container api chưa có limits.memory
FAIL C8 mọi khoá được tham chiếu đều tồn tại
     - dev: không có khoá MAX_PER_DAY
     - prod: không có khoá MAX_PER_DAY
FAIL C9 prod có từ 2 bản sao, ảnh ghim tag
     - replicas=1
     - ảnh node:latest
FAIL C10 tệp bí mật: chỉ đúng một khoá, chỉ đọc, quyền 0400
     - dev: chưa có volume Secret labflow-db
     - prod: chưa có volume Secret labflow-db
=&gt; 0/10 kiểm tra đạt</div>
<p>Đọc lỗi C1: khi overlay không ghi <code>namespace:</code>, các đối tượng không mang namespace nào, nên <code>kubectl apply</code> sẽ đặt chúng vào namespace đang chọn trên máy người gõ. Hôm nay là <code>default</code>, ngày khác có thể là nơi khác.</p>
<h3>5. Khởi động thử: dựng được chưa phải chạy được</h3>
<p><code>kubectl kustomize</code> dựng bộ khởi đầu mà không kêu gì. Giờ cho app khởi động theo đúng bản dựng đó:</p>
<pre><code class="language-bash">node chay/k8s-4-5-lab/02-khoi-dong.mjs chay/k8s-4-5-lab/starter</code></pre>
<div class="out">KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)
thư mục: chay/k8s-4-5-lab/starter
dev : CreateContainerConfigError: không có khoá MAX_PER_DAY
prod: API server sẽ từ chối: container "app" thiếu image</div>
<p>Hai môi trường chết ở hai chặng khác nhau. prod chết sớm hơn (API server từ chối, chặng 2). dev qua được chặng 2 nhưng chết ở kubelet (chặng 4). <code>CreateContainerConfigError</code> là tên trạng thái Pod khi container không tạo được vì cấu hình thiếu.</p>
<p>Đây là kết quả khi một người sửa <strong>dở dang</strong>: đã bỏ dòng tham chiếu khoá sai, sửa tên container trong bản vá, viết xong <code>loadConfig</code>, nhưng chưa đụng giá trị cấu hình và Secret:</p>
<div class="out">KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)
thư mục: tmp/k8s-4-5-thu/nua
dev : tiến trình thoát mã 1: config error: BOOKING_ENABLED must be one of: true, false; DB_PASSWORD_FILE is missing
prod: tiến trình thoát mã 1: config error: BOOKING_ENABLED must be one of: true, false; DB_PASSWORD_FILE is missing</div>
<p>App giờ dừng ngay lúc khởi động và nói rõ hai lỗi. Đó là điều tốt: một Pod không khởi động được dễ thấy hơn nhiều một app chạy với <code>BOOKING_ENABLED="yes"</code> rồi âm thầm hiểu theo ý nó. Trong rolling update (thay Pod dần dần, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>), Pod mới không bao giờ sẵn sàng thì rollout đứng lại, không thay hết Pod cũ đang phục vụ.</p>
<p><strong>Trên cụm thì lỗi này trông thế nào?</strong> Chương trình 02 chỉ in “tiến trình thoát mã 1”. Trên cụm, container được tạo, chạy, rồi thoát. kubelet khởi động lại nó, và vì lần nào cũng hỏng nên khoảng chờ giữa các lần tăng dần: 10 giây, 20 giây, 40 giây…, tối đa 5 phút. Cột STATUS của <code>kubectl get pods</code> lúc hiện <code>Error</code> (vừa thoát), lúc hiện <code>CrashLoopBackOff</code> (đang chờ để thử lại), cột RESTARTS tăng dần. Lý do nằm trong log của lần chạy trước: <code>kubectl logs &lt;pod&gt; --previous</code>. <code>CrashLoopBackOff</code> không phải nguyên nhân, nó chỉ nói “container cứ chết, tôi đang giãn nhịp thử lại” (<a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">vòng đời Pod</a>).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lần chạy</span><span class="lz-t">loadConfig ném lỗi</span><span class="lz-d">App in lý do ra log rồi thoát mã 1.</span></div><div class="lz-step"><span class="lz-k">STATUS</span><span class="lz-t">Error</span><span class="lz-d">kubelet ghi nhận container đã thoát.</span></div><div class="lz-step"><span class="lz-k">STATUS</span><span class="lz-t">CrashLoopBackOff</span><span class="lz-d">Chờ 10s, 20s, 40s… tối đa 5 phút.</span></div><div class="lz-step"><span class="lz-k">Thử lại</span><span class="lz-t">Khởi động lại</span><span class="lz-d">Cấu hình vẫn sai thì vòng lại từ đầu.</span></div></div>
<table><thead><tr><th></th><th><code>CreateContainerConfigError</code></th><th><code>CrashLoopBackOff</code></th></tr></thead><tbody><tr><td>Container đã chạy chưa?</td><td>Chưa từng chạy</td><td>Đã chạy rồi thoát, lặp lại</td></tr><tr><td>Chặng</td><td>4 (kubelet)</td><td>5 (tiến trình Node)</td></tr><tr><td>Ví dụ trong lab</td><td>Tham chiếu khoá không tồn tại</td><td><code>BOOKING_ENABLED=yes</code></td></tr><tr><td>Đọc lý do ở đâu</td><td>Events của <code>kubectl describe pod</code></td><td><code>kubectl logs &lt;pod&gt; --previous</code></td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết quyền tệp thành <code>400</code>.</strong> Trong YAML của Kubernetes, <code>0400</code> (có số 0 đứng đầu) là số bát phân, tức 256 ở hệ mười; <code>400</code> là bốn trăm ở hệ mười, một bộ quyền hoàn toàn khác. API server vẫn nhận cả hai. Cách tránh: viết đủ <code>0400</code>, rồi đọc bản dựng và thấy <code>defaultMode: 256</code>. Bộ chấm C10 so đúng con số đó.</p></div>
<div class="callout warn"><p><strong><code>0400</code> chạy được ở lab này vì <code>node:22-alpine</code> mặc định chạy bằng root, mà tệp Secret cũng thuộc root.</strong> Nếu cho app chạy bằng người dùng thường (<code>runAsUser</code>, <code>runAsNonRoot</code>, cách nên làm ở production), nó không đọc được tệp đó và dừng với <code>DB_PASSWORD_FILE cannot be read</code>; hãy đặt thêm <code>securityContext.fsGroup</code> ở cấp Pod (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a> đã nhắc) để nhóm của tiến trình đọc được, rồi thử lại trên cụm.</p></div>
<h3>6. Đổi cấu hình: Pod có được thay không?</h3>
<p>Env của tiến trình đứng yên từ lúc khởi động (bài 4.1). Chương trình <code>04-doi-cau-hinh.mjs</code> chép thư mục của bạn ra <code>tmp/</code>, đổi <code>LOG_LEVEL</code> thành <code>error</code>, dựng prod trước và sau, rồi so Pod template (khuôn tạo Pod):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { build, find } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/starter';
const copy = 'tmp/k8s-4-5-doi';
fs.rmSync(copy, { recursive: true, force: true });
fs.cpSync(dir, copy, { recursive: true });

const look = () =&gt; {
  const docs = build(&#96;&#36;{copy}/overlays/prod&#96;);
  const dep = find(docs, 'Deployment', 'labflow-api');
  const name = dep.spec.template.spec.containers.find((c) =&gt; c.name === 'api').envFrom[0].configMapRef.name;
  return { name, level: find(docs, 'ConfigMap', name).data.LOG_LEVEL, template: JSON.stringify(dep.spec.template) };
};

const before = look();
for (const file of fs.readdirSync(copy, { recursive: true }).filter((f) =&gt; f.endsWith('.yaml'))) {
  const text = fs.readFileSync(&#96;&#36;{copy}/&#36;{file}&#96;, 'utf8');
  fs.writeFileSync(&#96;&#36;{copy}/&#36;{file}&#96;, text.replace(/(LOG_LEVEL(=|: "))[a-z]+/g, '$1error'));
}
const after = look();

console.log(&#96;ĐỔI LOG_LEVEL của một bản sao rồi dựng lại prod: &#36;{dir}&#96;);
console.log(&#96;trước: LOG_LEVEL=&#36;{before.level.padEnd(6)} ConfigMap &#36;{before.name}&#96;);
console.log(&#96;sau  : LOG_LEVEL=&#36;{after.level.padEnd(6)} ConfigMap &#36;{after.name}&#96;);
console.log(before.template === after.template
  ? 'Pod template KHÔNG đổi -&gt; apply xong không có rollout, Pod cũ giữ env cũ'
  : 'Pod template ĐỔI -&gt; apply xong Deployment rollout Pod mới');</code></pre>
<pre><code class="language-bash">node chay/k8s-4-5-lab/04-doi-cau-hinh.mjs chay/k8s-4-5-lab/starter
<span class="tok-comment"># sau khi sửa xong, chạy trên thư mục của bạn</span>
node chay/k8s-4-5-lab/04-doi-cau-hinh.mjs chay/k8s-4-5-lab/myfix</code></pre>
<div class="out">ĐỔI LOG_LEVEL của một bản sao rồi dựng lại prod: chay/k8s-4-5-lab/starter
trước: LOG_LEVEL=debug  ConfigMap labflow-env
sau  : LOG_LEVEL=error  ConfigMap labflow-env
Pod template KHÔNG đổi -&gt; apply xong không có rollout, Pod cũ giữ env cũ</div>
<p>Với bộ khởi đầu, ConfigMap đổi nội dung nhưng giữ tên, khuôn Pod không đổi, nên không có gì xảy ra với Pod đang chạy. Sau khi bạn làm xong C5, chạy lại trên thư mục của mình: tên ConfigMap phải đổi theo và có rollout.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Sửa một dòng</span><span class="lz-v">LOG_LEVEL trong overlay</span></div><div class="lz-layer"><span class="lz-k">Tên đổi</span><span class="lz-v">labflow-env-&lt;mã băm mới&gt;</span></div><div class="lz-layer"><span class="lz-k">Khuôn Pod đổi</span><span class="lz-v">envFrom trỏ tên mới</span></div><div class="lz-layer"><span class="lz-k">Rollout</span><span class="lz-v">Pod mới đọc giá trị mới; ConfigMap cũ còn đó để quay lui</span></div></div>
<h3>7. Gợi ý — mở từng bậc, đừng đọc hết một lượt</h3>
<p><strong>Bậc 1 (hướng nghĩ).</strong> Chép <code>starter</code> thành <code>myfix</code>. Sửa theo thứ tự chặng: thứ làm API server từ chối trước, thứ làm kubelet kẹt sau, giá trị sai cuối cùng. Sau mỗi lần sửa chạy lại 01 và 02. Trong bài, <code>myfix</code> nghĩa là thư mục <code>chay/k8s-4-5-lab/myfix</code>:</p>
<pre><code class="language-bash">cp -R chay/k8s-4-5-lab/starter chay/k8s-4-5-lab/myfix</code></pre>
<p><strong>Bậc 2 (chỗ cần xem).</strong> C1: overlay dev có dòng nào mà prod không có? C5: xoá <code>configmap.yaml</code> khỏi <code>resources</code> và khai bộ sinh trong <code>kustomization.yaml</code>; overlay trộn bằng <code>behavior: merge</code>. C7: merge key (khoá để ghép phần tử danh sách) của <code>containers</code> là <code>name</code>. C8: <code>envFrom</code> đã lấy mọi khoá, có cần dòng tham chiếu riêng không? C2 và C3: volume kiểu <code>secret</code> với <code>secretName</code>, không cần tệp Secret trong Git.</p>
<p><strong>Bậc 3 (gần lời giải).</strong> Volume bí mật có bốn thứ: <code>secretName: labflow-db</code>, <code>defaultMode: 0400</code>, <code>items</code> đổi khoá <code>DB_PASSWORD</code> thành tệp <code>db-password</code>, và <code>volumeMounts</code> có <code>readOnly: true</code>. Trong <code>loadConfig</code>, đừng ném ở lỗi đầu tiên: gom vào một mảng <code>errors</code> rồi ném một lần. So chuỗi với danh sách cho phép, đừng dùng <code>Boolean(...)</code> vì <code>Boolean('false')</code> là <code>true</code>.</p>
<h3>8. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody><tr><td>C1–C10, mỗi mục 0,5</td><td><code>01-cham.mjs myfix</code></td><td>5</td></tr><tr><td><code>loadConfig</code> đúng 8 tình huống (mỗi tình huống 0,25)</td><td><code>03-thu-config.mjs myfix</code></td><td>2</td></tr><tr><td>dev và prod đều trả <code>/config 200</code></td><td><code>02-khoi-dong.mjs myfix</code></td><td>1</td></tr><tr><td>Chạy trên kind, đổi cấu hình rồi quay lui được</td><td>Mục 9</td><td>1</td></tr><tr><td>Giải thích được: vì sao mật khẩu trong bộ khởi đầu phải bị thay, không chỉ xoá tệp</td><td>Viết 5–7 câu</td><td>1</td></tr></tbody></table>
<h3>9. Kiểm trên cụm kind của bạn</h3>
<p>Cần cụm <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Làm sau khi <code>myfix</code> đạt 10/10. Mật khẩu được sinh vào một tệp <strong>ngoài</strong> thư mục dự án, rồi đưa lên cụm bằng lệnh, không qua YAML.</p>
<pre><code class="language-bash">cd chay/k8s-4-5-lab
k() { kubectl --context kind-labflow "$@"; }

mkdir -p ~/hoc-secret &amp;&amp; chmod 700 ~/hoc-secret
openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/lab4-dev
chmod 600 ~/hoc-secret/lab4-dev

k create namespace labflow-lab4-dev
k -n labflow-lab4-dev create secret generic labflow-db --from-file=DB_PASSWORD="$HOME/hoc-secret/lab4-dev"
k apply -k myfix/overlays/dev
k -n labflow-lab4-dev rollout status deployment/labflow-api
k -n labflow-lab4-dev get pods,configmap

<span class="tok-comment"># cửa sổ 1: giữ đường hầm</span>
k -n labflow-lab4-dev port-forward service/labflow-api 19920:80</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> khi <code>apply</code>, có thể có cảnh báo về annotation <code>last-applied-configuration</code> của namespace vì bạn đã tạo nó bằng tay (không sao); <code>rollout status</code> báo thành công; Pod READY 1/1, STATUS Running. Cửa sổ thứ hai gọi <code>curl</code> thấy <code>appEnv</code> là <code>dev</code>, <code>logLevel</code> là <code>debug</code>, <code>passwordBytes</code> là 32. <strong>Đạt khi:</strong> đủ ba giá trị đó.</p></div>
<p>Cửa sổ 2:</p>
<pre><code class="language-bash">curl -s http://127.0.0.1:19920/config</code></pre>
<p>Bấm Ctrl+C ở cửa sổ 1 để dừng đường hầm. Đổi <code>LOG_LEVEL=debug</code> thành <code>LOG_LEVEL=info</code> trong <code>myfix/overlays/dev/kustomization.yaml</code>, rồi:</p>
<pre><code class="language-bash">k diff -k myfix/overlays/dev
k apply -k myfix/overlays/dev
k -n labflow-lab4-dev rollout status deployment/labflow-api
k -n labflow-lab4-dev get configmap
<span class="tok-comment"># gọi lại /config, rồi quay lui và gọi lần nữa</span>
k -n labflow-lab4-dev rollout undo deployment/labflow-api
k -n labflow-lab4-dev rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>diff</code> cho thấy một ConfigMap tên mới và tên đó xuất hiện trong Deployment; sau <code>apply</code> có hai ConfigMap bắt đầu bằng <code>labflow-env-</code>. Bật lại <code>port-forward</code> (nó gắn với một Pod, Pod bị thay thì đường hầm đứt): thấy <code>info</code>; sau <code>rollout undo</code> thấy lại <code>debug</code>. <strong>Đạt khi:</strong> đủ hai lần đổi. Sau đó sửa tệp về <code>debug</code> để Git khớp với cụm.</p></div>
<p>Phá thử: xoá Secret rồi ép thay Pod.</p>
<pre><code class="language-bash">k -n labflow-lab4-dev delete secret labflow-db
k -n labflow-lab4-dev rollout restart deployment/labflow-api
k -n labflow-lab4-dev get pods
k -n labflow-lab4-dev describe pods -l app=labflow-api

<span class="tok-comment"># sửa: tạo lại Secret</span>
k -n labflow-lab4-dev create secret generic labflow-db --from-file=DB_PASSWORD="$HOME/hoc-secret/lab4-dev"
k -n labflow-lab4-dev rollout status deployment/labflow-api --timeout=300s</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod mới không lên được (thường đứng ở <code>ContainerCreating</code>, phần Events của <code>describe</code> nói không tìm thấy Secret <code>labflow-db</code>); Pod cũ vẫn Running, vì với 1 bản sao và mặc định 25%/25%: <code>maxUnavailable</code> (số Pod được phép thiếu) là 25% của 1 = 0,25, làm tròn <strong>xuống</strong> thành 0; <code>maxSurge</code> (số Pod được tạo dư) là 0,25, làm tròn <strong>lên</strong> thành 1. Vậy Deployment tạo thêm 1 Pod mới và chưa được gỡ Pod cũ khi Pod mới chưa sẵn sàng. Tạo lại Secret thì sau một lúc Pod mới chạy. <strong>Đạt khi:</strong> bạn chỉ được đúng dòng sự kiện nói thiếu gì, và <code>rollout status</code> thành công sau khi tạo lại.</p></div>
<p>Phá thử thứ hai: giá trị sai, để thấy <code>CrashLoopBackOff</code>. Thêm dòng <code>- BOOKING_ENABLED=yes</code> vào <code>literals</code> trong <code>myfix/overlays/dev/kustomization.yaml</code> (cùng chỗ với <code>LOG_LEVEL</code>), rồi:</p>
<pre><code class="language-bash">k apply -k myfix/overlays/dev
<span class="tok-comment"># đợi Pod mới có RESTARTS từ 1 trở lên rồi bấm Ctrl+C</span>
k -n labflow-lab4-dev get pods -w
<span class="tok-comment"># thay TEN_POD_MOI bằng tên Pod đang lỗi</span>
k -n labflow-lab4-dev logs TEN_POD_MOI --previous

<span class="tok-comment"># trả lại: xoá dòng BOOKING_ENABLED=yes trong tệp, rồi</span>
k apply -k myfix/overlays/dev
k -n labflow-lab4-dev rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod mới chuyển qua lại giữa <code>Error</code> và <code>CrashLoopBackOff</code>, RESTARTS tăng; Pod cũ vẫn 1/1 Running. <code>logs --previous</code> có dòng <code>config error: BOOKING_ENABLED must be one of: true, false</code>. Nếu nó báo chưa có container trước đó thì đợi tới lần khởi động lại đầu tiên. <strong>Đạt khi:</strong> bạn đọc được dòng lỗi đó, và sau khi trả lại thì <code>rollout status</code> thành công.</p></div>
<p>Dọn dẹp và quay về thư mục <code>lab-4-5</code>:</p>
<pre><code class="language-bash">k delete namespace labflow-lab4-dev
cd ../..</code></pre>
<h3>10. “Nếu… thì sao?”, kẻ xấu, và cuongthai.com</h3>
<ul><li><strong>Nếu bạn xoá <code>secret.yaml</code> rồi commit là xong?</strong> Chưa. Giá trị cũ vẫn nằm trong lịch sử Git. Coi như đã lộ: đổi mật khẩu trước (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — xoay bí mật</a>), dọn lịch sử sau.</li><li><strong>Nếu người mới vào nhóm áp overlay prod mà quên tạo Secret?</strong> Pod không khởi động. Vì thế bước tạo Secret phải ghi trong runbook (sổ tay thao tác), hoặc giao cho Sealed Secrets, External Secrets (bài 4.3).</li><li><strong>Nếu đổi mật khẩu trong Secret?</strong> Tên Secret không đổi nên không có rollout. Tệp gắn vào Pod sẽ được cập nhật sau một lúc, nhưng <code>server.mjs</code> chỉ đọc một lần lúc khởi động: phải <code>rollout restart</code>. Và nếu đó là mật khẩu CSDL thì còn thiếu bước quan trọng nhất, xem ngay dưới.</li></ul>
<div class="callout danger"><p><strong>Đổi Secret không đổi mật khẩu trong PostgreSQL.</strong> Secret chỉ là bản sao mật khẩu mà phía kết nối cầm theo. Ảnh <code>postgres</code> chỉ dùng <code>POSTGRES_PASSWORD_FILE</code> khi khởi tạo một thư mục dữ liệu <strong>trống</strong>; dữ liệu đã có thì nó bỏ qua. Thứ tự đúng: (1) đổi trong CSDL bằng <code>ALTER ROLE … PASSWORD</code> (trong <code>psql</code> có thể dùng <code>&#92;password</code> để mật khẩu không nằm trong lịch sử lệnh); (2) cập nhật Secret; (3) <code>rollout restart</code> app. Giữa bước 1 và bước 3, kết nối mới dùng mật khẩu cũ sẽ bị từ chối (muốn tránh thì xem câu hỏi 3+ năm bên dưới). Khi PostgreSQL có đĩa bền (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">chương 5</a>), chỉ sửa Secret sẽ làm app gửi sai mật khẩu.</p></div>
<p><strong>Góc kẻ xấu.</strong> Người đọc được kho mã của bộ khởi đầu có ngay mật khẩu, không cần chạm tới cụm. Người được tạo Pod trong namespace thì gắn được <code>labflow-db</code> vào Pod của họ để đọc, dù không có quyền <code>get secrets</code>. Phòng: không để giá trị trong Git, thêm cửa quét bí mật ở CI, và cấp quyền tối thiểu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</p>
<p><strong>Với cuongthai.com</strong> (Docker Compose trên một VPS): một tệp môi trường để ngoài Git và một tệp Compose cho prod là đủ, chưa cần ConfigMap hay Kustomize. Đối chiếu hai sự cố thật:</p>
<table><thead><tr><th>Sự cố thật</th><th>Cơ chế của chương 4 giúp được</th><th>Cơ chế KHÔNG giúp được</th></tr></thead><tbody><tr><td>10/10/2026: chạy test ở máy cá nhân với khoá R2 thật, rác test nằm trên bucket production (dọn tay 98 tệp)</td><td>Mỗi môi trường có Secret riêng trong namespace riêng; dev không cần cầm khoá prod</td><td>Kubernetes không biết một khoá là “thật” hay “thử”: ai chép khoá prod vào dev thì vẫn hỏng. Vẫn cần hộp cát khi không phải production</td></tr><tr><td>18/08/2026: build xanh, tráo xanh, rồi backend khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Pod mới không sẵn sàng thì rolling update giữ Pod cũ phục vụ (cần readinessProbe)</td><td>Dựng được YAML không chứng minh app chạy. Lỗi này nằm trong ảnh (dựng bằng nhầm Dockerfile): phải chạy thử chính ảnh sẽ deploy; khởi động thử của lab (02) không kiểm ảnh</td></tr></tbody></table>
<h3>🛠 Mốc dự án 4 — một bộ manifest, hai môi trường, không mật khẩu trong Git</h3>
<p>Lấy đề tài đã chốt ở Mốc 0 và các tệp của <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-5-lab">Mốc 3</a>. Nộp vào kho mã:</p>
<ul><li><code>k8s/base/</code> và <code>k8s/overlays/dev</code>, <code>k8s/overlays/prod</code>.</li><li>Cấu hình qua <code>configMapGenerator</code>; mật khẩu qua Secret tạo ngoài Git (hoặc SealedSecret, ExternalSecret).</li><li><code>docs/mile-4.md</code>: bảng “biến nào — bí mật hay không — dev bằng gì — prod bằng gì — ai được đổi”, và lệnh tạo Secret (không kèm giá trị).</li></ul>
<table><thead><tr><th>Đề tài</th><th>Gợi ý ConfigMap</th><th>Gợi ý Secret</th></tr></thead><tbody><tr><td>LabFlow</td><td>giờ mở phòng lab, số lượt đặt tối đa</td><td>mật khẩu DB, khoá của trợ lý AI</td></tr><tr><td>Đặt lịch phòng khám / sân</td><td>độ dài một khung giờ, giờ nhắc hẹn</td><td>mật khẩu DB, khoá gửi email</td></tr><tr><td>ShopFlow</td><td>đơn vị tiền, bật/tắt đặt hàng</td><td>mật khẩu DB, khoá ký webhook thanh toán</td></tr><tr><td>LMS mini</td><td>dung lượng nộp bài tối đa</td><td>mật khẩu DB, khoá lưu tệp</td></tr><tr><td>IoT</td><td>ngưỡng cảnh báo</td><td>mật khẩu DB, token của thiết bị</td></tr><tr><td>Tự chọn</td><td>Ghi trong tài liệu mốc</td><td>Ghi trong tài liệu mốc, kèm lý do</td></tr></tbody></table>
<p>Ví dụ chạy được với đề tài mẫu ShuttleBook (đặt sân cầu lông), thư mục <code>chay/k8s-4-5-lab/moc-4/</code>. Base là các tệp của Mốc 3 sau khi bỏ namespace và nhãn <code>instance</code> (tên bản cài); mỗi overlay gắn lại hai thứ đó.</p>
<p>Tạo thư mục trước, rồi lưu từng tệp bên dưới đúng đường dẫn ghi kèm:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-4-5-lab/moc-4/base chay/k8s-4-5-lab/moc-4/overlays/{dev,prod}</code></pre>
<p>Trước hết, thấy lại vì sao Secret không vào Git. Chương trình <code>05-sinh-bi-mat.mjs</code> sinh khung bằng kubectl rồi giải ngược ngay:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const out = execFileSync('kubectl', [
  'create', 'secret', 'generic', 'shuttle-db', '-n', 'shuttlebook-dev',
  '--from-literal=DB_PASSWORD=FAKE-only-for-this-demo', '--dry-run=client', '-o', 'yaml',
], { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } });

console.log(out.trim());
const secret = yaml.load(out);
console.log(&#96;--- giải base64: &#36;{Buffer.from(secret.data.DB_PASSWORD, 'base64').toString()}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-4-5-lab/05-sinh-bi-mat.mjs</code></pre>
<div class="out">apiVersion: v1
data:
  DB_PASSWORD: RkFLRS1vbmx5LWZvci10aGlzLWRlbW8=
kind: Secret
metadata:
  name: shuttle-db
  namespace: shuttlebook-dev
--- giải base64: FAKE-only-for-this-demo</div>
<p><code>moc-4/base/kustomization.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - app.yaml
  - db.yaml
  - network.yaml
  - ingress.yaml
configMapGenerator:
  - name: shuttle-env
    literals:
      - APP_ENV=dev
      - LOG_LEVEL=info
      - DB_HOST=shuttle-postgres
      - REDIS_HOST=shuttle-redis</code></pre>
<p><code>moc-4/base/app.yaml</code> — API nhận cấu hình và tệp mật khẩu:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-web
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-web
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-web
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: frontend
    spec:
      containers:
        - name: frontend
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-api
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-api
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-api
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
          envFrom:
            - configMapRef:
                name: shuttle-env
          env:
            - name: DB_PASSWORD_FILE
              value: /run/secrets/shuttle/db-password
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/shuttle
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: shuttle-db
            items:
              - key: DB_PASSWORD
                path: db-password
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-redis
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-redis
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-redis
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: cache
    spec:
      containers:
        - name: cache
          image: redis:7
          ports:
            - name: main
              containerPort: 6379</code></pre>
<p><code>moc-4/base/db.yaml</code> — dòng mật khẩu viết thẳng của Mốc 3 đã biến mất. Ảnh <code>postgres</code> chính thức đọc được <code>POSTGRES_PASSWORD_FILE</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: shuttle-postgres
  labels:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: database
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD_FILE
          value: /run/secrets/shuttle/db-password
      volumeMounts:
        - name: db-secret
          mountPath: /run/secrets/shuttle
          readOnly: true
  volumes:
    - name: db-secret
      secret:
        secretName: shuttle-db
        items:
          - key: DB_PASSWORD
            path: db-password</code></pre>
<p><strong>Lưu ý về tệp này:</strong> ảnh <code>postgres</code> chỉ đọc mật khẩu đó lúc khởi tạo thư mục dữ liệu trống. Sau này sửa Secret <code>shuttle-db</code> không đổi mật khẩu trong CSDL: phải <code>ALTER ROLE … PASSWORD</code> trước, rồi cập nhật Secret và <code>rollout restart</code> (mục 10). Hôm nay Pod chưa có đĩa bền nên xoá Pod là CSDL khởi tạo lại; có đĩa bền thì không còn như vậy.</p>
<p><code>moc-4/base/network.yaml</code> và <code>ingress.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: shuttle-web
spec:
  selector:
    app.kubernetes.io/name: shuttle-web
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-api
spec:
  selector:
    app.kubernetes.io/name: shuttle-api
  ports:
    - port: 80
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-redis
spec:
  selector:
    app.kubernetes.io/name: shuttle-redis
  ports:
    - port: 6379
      targetPort: main
---
apiVersion: v1
kind: Service
metadata:
  name: shuttle-postgres
spec:
  selector:
    app.kubernetes.io/name: shuttle-postgres
  ports:
    - port: 5432
      targetPort: 5432</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shuttlebook
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - shuttle.test
      secretName: shuttle-tls
  rules:
    - host: shuttle.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: shuttle-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: shuttle-web
                port:
                  number: 80</code></pre>
<p>Overlay dev và prod. Mỗi thư mục thêm một <code>namespace.yaml</code> khai Namespace <code>shuttlebook-dev</code> hoặc <code>shuttlebook-prod</code>, cùng dạng với tệp ở mục 4.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-dev
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-dev
    includeSelectors: true
configMapGenerator:
  - name: shuttle-env
    behavior: merge
    literals:
      - LOG_LEVEL=debug</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-prod
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-prod
    includeSelectors: true
replicas:
  - name: shuttle-api
    count: 3
configMapGenerator:
  - name: shuttle-env
    behavior: merge
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=warn
patches:
  - target:
      kind: Ingress
      name: shuttlebook
    patch: |-
      - op: replace
        path: /spec/rules/0/host
        value: shuttle-prod.test
      - op: replace
        path: /spec/tls/0/hosts/0
        value: shuttle-prod.test</code></pre>
<div class="callout warn"><p><strong>Overlay prod đổi host nhưng vẫn trỏ Secret tên <code>shuttle-tls</code>.</strong> Secret thuộc về một namespace, còn chứng chỉ bạn tạo ở Mốc 3 nằm trong <code>shuttlebook-dev</code> và chỉ ghi tên <code>shuttle.test</code>. Muốn áp prod, phải tạo <code>shuttle-tls</code> riêng trong <code>shuttlebook-prod</code>, với chứng chỉ có SAN (danh sách tên mà chứng chỉ bảo đảm) là <code>DNS:shuttle-prod.test</code>. P5 chỉ kiểm phần khai báo <code>tls</code> trong Ingress, nên vẫn PASS dù Secret chưa có hoặc chứng chỉ sai tên. Prod cũng cần Secret <code>shuttle-db</code> của riêng nó.</p></div>
<p>Lệnh tạo chứng chỉ tự ký cho prod, chỉ khi bạn thật sự muốn áp overlay prod lên cụm học (chưa chạy trên cụm trong bài):</p>
<pre><code class="language-bash">mkdir -p ~/hoc-tls &amp;&amp; chmod 700 ~/hoc-tls
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ~/hoc-tls/shuttle-prod.key -out ~/hoc-tls/shuttle-prod.crt -subj /CN=shuttle-prod.test -addext subjectAltName=DNS:shuttle-prod.test
kubectl --context kind-labflow create namespace shuttlebook-prod
kubectl --context kind-labflow -n shuttlebook-prod create secret tls shuttle-tls --cert="$HOME/hoc-tls/shuttle-prod.crt" --key="$HOME/hoc-tls/shuttle-prod.key"</code></pre>
<p><code>includeSelectors: true</code> đưa nhãn vào cả selector. Nhờ vậy dev có đúng selector như Mốc 3. Selector của Deployment không sửa được sau khi tạo, nên đổi nó trên một cụm đang chạy sẽ bị từ chối.</p>
<p>Bộ kiểm mốc <code>06-moc4.mjs</code>, cũng là bản chạy được cho người chưa dựng cụm:</p>
<pre><code class="language-javascript">import { build, sourceDocs } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-4-5-lab/moc-4';
const [dev, prod] = ['dev', 'prod'].map((n) =&gt; build(&#96;&#36;{dir}/overlays/&#36;{n}&#96;));
const all = [...dev, ...prod];
const podSpecs = (docs) =&gt; docs.flatMap((d) =&gt; d.kind === 'Pod' ? [d.spec]
  : [d.spec?.template?.spec, d.spec?.jobTemplate?.spec.template.spec].filter(Boolean));
const containers = (docs) =&gt; podSpecs(docs).flatMap((s) =&gt; s.containers);
const namespaces = (docs) =&gt; new Set(docs.filter((d) =&gt; d.kind !== 'Namespace').map((d) =&gt; d.metadata.namespace));
const configs = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'ConfigMap');
const refs = (docs) =&gt; containers(docs).flatMap((c) =&gt; (c.envFrom ?? []).map((e) =&gt; e.configMapRef?.name)).filter(Boolean);
const hosts = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'Ingress').flatMap((d) =&gt; d.spec.rules.map((r) =&gt; r.host));

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
check('P1 mỗi môi trường đúng một namespace, hai tên khác nhau', [
  (namespaces(dev).size !== 1 || namespaces(prod).size !== 1) &amp;&amp; 'có đối tượng nằm lạc namespace',
  [...namespaces(dev)][0] === [...namespaces(prod)][0] &amp;&amp; 'dev và prod chung namespace',
]);
check('P2 không giá trị bí mật trong tệp và trong bản dựng', [
  ...[...sourceDocs(dir), ...all].filter((d) =&gt; d.kind === 'Secret').map((d) =&gt; &#96;có Secret/&#36;{d.metadata.name}&#96;),
  ...containers(all).flatMap((c) =&gt; c.env ?? [])
    .filter((e) =&gt; /PASSWORD|TOKEN|SECRET/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value)
    .map((e) =&gt; &#96;env &#36;{e.name} ghi thẳng giá trị&#96;),
]);
check('P3 cấu hình sinh bằng generator và được tham chiếu đúng tên', [
  !refs(all).length &amp;&amp; 'chưa container nào dùng ConfigMap',
  ...refs(all).filter((n) =&gt; !configs(all).some((c) =&gt; c.metadata.name === n) || !/-[a-z0-9]{10}$/.test(n)).map((n) =&gt; &#96;tên &#36;{n}&#96;),
]);
check('P4 cấu hình prod khác dev', [
  JSON.stringify(configs(dev).map((c) =&gt; c.data)) === JSON.stringify(configs(prod).map((c) =&gt; c.data)) &amp;&amp; 'giống hệt nhau',
  configs(prod).some((c) =&gt; c.data?.LOG_LEVEL === 'debug') &amp;&amp; 'prod còn LOG_LEVEL=debug',
]);
check('P5 host của dev và prod không trùng, host nào cũng có TLS', [
  ...hosts(prod).filter((h) =&gt; hosts(dev).includes(h)).map((h) =&gt; &#96;trùng host &#36;{h}&#96;),
  ...all.filter((d) =&gt; d.kind === 'Ingress').flatMap((d) =&gt; d.spec.rules
    .filter((r) =&gt; !d.spec.tls?.some((t) =&gt; t.hosts?.includes(r.host))).map((r) =&gt; &#96;&#36;{r.host}: chưa khai TLS&#96;)),
]);
check('P6 ảnh nào cũng ghim tag', containers(all)
  .filter((c) =&gt; !/:(?!latest$)[&#92;w.-]+$/.test(c.image ?? '')).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;));

console.log(&#96;KIỂM MỐC 4 (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of [...new Set(errors)]) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(results.every(([, e]) =&gt; !e.length) ? 'KẾT QUẢ: ĐẠT' : 'KẾT QUẢ: CHƯA ĐẠT');</code></pre>
<pre><code class="language-bash">node chay/k8s-4-5-lab/06-moc4.mjs chay/k8s-4-5-lab/moc-4
<span class="tok-comment"># thay đường dẫn dưới bằng thư mục k8s trong kho đề tài của bạn</span>
node chay/k8s-4-5-lab/06-moc4.mjs "$HOME/duong-dan-toi-kho-cua-ban/k8s"</code></pre>
<div class="out">KIỂM MỐC 4 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-4-5-lab/moc-4
PASS P1 mỗi môi trường đúng một namespace, hai tên khác nhau
PASS P2 không giá trị bí mật trong tệp và trong bản dựng
PASS P3 cấu hình sinh bằng generator và được tham chiếu đúng tên
PASS P4 cấu hình prod khác dev
PASS P5 host của dev và prod không trùng, host nào cũng có TLS
PASS P6 ảnh nào cũng ghim tag
KẾT QUẢ: ĐẠT</div>
<p>Lệnh thứ hai dành cho đề tài của bạn. Bạn đang đứng ở <code>lab-4-5</code>, nơi không có thư mục <code>k8s/</code> của kho đề tài, nên phải thay đường dẫn mẫu bằng đường dẫn thật tới thư mục <code>k8s</code> trong kho của mình (thư mục chứa <code>base/</code> và <code>overlays/</code>). Khối kết quả ở trên là của lệnh thứ nhất.</p>
<div class="callout warn"><p><strong>Bộ kiểm yêu cầu <code>envFrom</code>.</strong> P3 chỉ đếm ConfigMap được dùng qua <code>envFrom</code> với <code>configMapRef</code>. Nếu bạn chỉ dùng <code>configMapKeyRef</code> hoặc gắn ConfigMap làm volume, cấu hình có thể vẫn đúng với Kubernetes nhưng bộ kiểm báo “chưa container nào dùng ConfigMap”.</p></div>
<p>Trên cụm, chỉ làm dev. Pod PostgreSQL cũ phải xoá trước vì không sửa được <code>env</code> và volume của một Pod đang tồn tại. Xoá là <strong>mất dữ liệu</strong> trong Pod đó: chỉ làm với cụm học; chương 5 mới cho nó đĩa bền.</p>
<pre><code class="language-bash">cd chay/k8s-4-5-lab/moc-4
k() { kubectl --context kind-labflow "$@"; }
mkdir -p ~/hoc-secret &amp;&amp; chmod 700 ~/hoc-secret
openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/shuttle-dev
chmod 600 ~/hoc-secret/shuttle-dev

k create namespace shuttlebook-dev
k -n shuttlebook-dev create secret generic shuttle-db --from-file=DB_PASSWORD="$HOME/hoc-secret/shuttle-dev"
<span class="tok-comment"># chỉ cụm học: xoá Pod CSDL cũ (mất dữ liệu trong đó)</span>
k -n shuttlebook-dev delete pod shuttle-postgres --ignore-not-found
k apply -k overlays/dev
k -n shuttlebook-dev wait --for=condition=Ready pod/shuttle-postgres --timeout=180s
k -n shuttlebook-dev rollout status deployment/shuttle-api
k -n shuttlebook-dev exec deploy/shuttle-api -- printenv LOG_LEVEL
k -n shuttlebook-dev exec deploy/shuttle-api -- ls /run/secrets/shuttle
cd ../../..</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>shuttle-postgres</code> Ready; Deployment <code>shuttle-api</code> rollout xong; lệnh <code>printenv</code> in <code>debug</code>; <code>ls</code> thấy tệp <code>db-password</code>. Nếu namespace chưa có thì lệnh tạo chạy được; nếu đã có, nó báo đã tồn tại (bỏ qua). Nếu Secret <code>shuttle-tls</code> chưa tạo, xem lại lệnh ở Mốc 3. <strong>Đạt khi:</strong> bộ kiểm in ĐẠT với thư mục của bạn, và <code>git grep -n -i password</code> chỉ ra tên biến hoặc đường dẫn, không ra giá trị nào.</p></div>
<p>Overlay prod ở đây để tập tách môi trường, chưa phải production thật: PostgreSQL còn là một Pod trần, chưa có đĩa bền và sao lưu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">chương 5</a>).</p>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm overlay <code>staging</code> mà không chép tệp nào của base.</li><li>Thêm vào bộ chấm một kiểm tra: container nào của prod cũng có <code>requests.memory</code>.</li><li>Thay Secret tạo tay bằng ExternalSecret với kho giả như bài 4.3.</li><li>Viết một job CI chạy <code>01-cham.mjs</code> trên mọi yêu cầu gộp; thoát mã khác 0 khi có FAIL (chương trình hiện chưa làm việc đó).</li></ul>
<h3>Ở công ty làm thế nào</h3>
<p>Manifest nằm trong Git và được review như mã; CI dựng mọi overlay rồi chạy cửa kiểm trên <strong>bản dựng cuối</strong>. Giá trị bí mật ở kho bí mật hoặc ở dạng niêm phong, không ở dạng đọc được. Dev, staging, prod tách namespace hoặc tách cụm; lập trình viên thường chỉ được đọc production; deploy qua CI hoặc GitOps (cụm tự đồng bộ theo Git, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>), không ai gõ <code>apply</code> tay lên đó. Có runbook cho “Pod không khởi động vì cấu hình”, tách hai ca: <code>CreateContainerConfigError</code> (container chưa từng chạy, đọc Events) và <code>CrashLoopBackOff</code> (app chạy rồi thoát, đọc <code>kubectl logs &lt;pod&gt; --previous</code>); và có lịch xoay mật khẩu.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “ConfigMap và Secret khác gì?”</strong> Mẫu: “ConfigMap cho cấu hình không bí mật; Secret cho dữ liệu nhạy cảm, giá trị viết bằng base64 và có thể siết quyền, bật mã hoá lúc lưu.” Đào sâu: vì sao base64 không bảo vệ? Ai cũng giải được, không cần khoá. Lỗi hay gặp: nói Secret được mã hoá sẵn.</p>
<p><strong>1–2 năm — “Pod mới kẹt ở CreateContainerConfigError, bạn làm gì?”</strong> Mẫu: “Xem Events bằng <code>describe</code>, tìm tên ConfigMap, Secret hoặc khoá còn thiếu, đúng namespace chưa, rồi sửa trong Git.” Đào sâu: vì sao Pod cũ vẫn phục vụ? Rolling update chưa được gỡ Pod cũ khi Pod mới chưa sẵn sàng, tuỳ <code>maxUnavailable</code>. Lỗi hay gặp: đọc log app trong khi container chưa từng chạy.</p>
<p><strong>1–2 năm — “Pod ở CrashLoopBackOff sau khi đổi cấu hình, bạn làm gì?”</strong> Mẫu: “Đọc <code>kubectl logs &lt;pod&gt; --previous</code> để lấy lỗi của lần chạy vừa chết, xem mã thoát bằng <code>describe</code>, đối chiếu với thay đổi cấu hình gần nhất, quay lui hoặc sửa trong Git.” Đào sâu: khác <code>CreateContainerConfigError</code> chỗ nào? Ở đây container đã chạy rồi mới thoát; ở kia nó chưa từng chạy. Lỗi hay gặp: xoá Pod cho “chạy lại”, trong khi cấu hình vẫn sai.</p>
<p><strong>1–2 năm — “Làm sao đổi cấu hình mà quay lui được?”</strong> Mẫu: “Tên ConfigMap mang phiên bản hoặc mã băm, Deployment trỏ tới tên đó; <code>rollout undo</code> trở về khuôn cũ, rồi sửa Git cho khớp.” Đào sâu: ConfigMap cũ tích lại thì sao? Phải dọn có chủ đích, và giữ những bản mà ReplicaSet còn trỏ tới. Lỗi hay gặp: sửa tại chỗ bằng <code>kubectl edit</code>.</p>
<p><strong>3+ năm — “Mật khẩu CSDL vừa lọt vào Git, xử lý thế nào?”</strong> Mẫu: “Đổi theo hai bước để không gián đoạn. Bước 1: tạo thông tin đăng nhập mới chạy song song với cái cũ, cập nhật Secret và rollout. Bước 2: khi mọi Pod đã dùng cái mới thì thu hồi cái cũ. Sau đó xem log truy cập, dọn lịch sử và thêm cửa quét. Nếu đang bị khai thác thì thu hồi ngay, chấp nhận gián đoạn.” Đào sâu: vì sao không dọn lịch sử trước? Dọn không thu hồi được bản đã bị chép. Lỗi hay gặp: coi kho private là chưa lộ.</p>
<p>“Song song” nghĩa là gì? Một role (tài khoản) PostgreSQL chỉ có một mật khẩu, nên thường phải dùng role thứ hai có cùng quyền. Ví dụ app đang đăng nhập bằng <code>app_a</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Hiện tại</span><span class="lz-t">app_a (đã lộ)</span><span class="lz-d">Mọi Pod đang dùng tài khoản này.</span></div><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thêm app_b</span><span class="lz-d">Tạo trong CSDL, đưa tên và mật khẩu vào cấu hình, Secret; rollout. Cả hai cùng đăng nhập được.</span></div><div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">Hết kết nối app_a</span><span class="lz-d">Xem phiên kết nối trong CSDL: Pod, job nào cũng đã chuyển.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu hồi app_a</span><span class="lz-d">Cấm đăng nhập và ngắt các phiên còn lại của nó.</span></div></div>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>solution/base/kustomization.yaml</code> (xoá <code>configmap.yaml</code> và <code>secret.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
configMapGenerator:
  - name: labflow-code
    files:
      - app/server.mjs
      - app/config.mjs
  - name: labflow-env
    literals:
      - APP_ENV=dev
      - LOG_LEVEL=info
      - BOOKING_ENABLED=true
      - MAX_BOOKINGS_PER_DAY=3</code></pre>
<p><code>solution/base/deployment.yaml</code>. <code>defaultMode: 0400</code> ở đây dựa vào việc container chạy bằng root; chuyển sang người dùng thường thì thêm <code>fsGroup</code> và thử lại (hộp lưu ý ở mục 5):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      terminationGracePeriodSeconds: 5
      automountServiceAccountToken: false
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - name: http
              containerPort: 3000
          envFrom:
            - configMapRef:
                name: labflow-env
          env:
            - name: DB_PASSWORD_FILE
              value: /run/secrets/labflow/db-password
          resources:
            requests:
              cpu: 20m
              memory: 64Mi
          readinessProbe:
            httpGet:
              path: /healthz
              port: http
          volumeMounts:
            - name: code
              mountPath: /app
              readOnly: true
            - name: db-secret
              mountPath: /run/secrets/labflow
              readOnly: true
      volumes:
        - name: code
          configMap:
            name: labflow-code
        - name: db-secret
          secret:
            secretName: labflow-db
            defaultMode: 0400
            items:
              - key: DB_PASSWORD
                path: db-password</code></pre>
<p><code>solution/overlays/dev</code> và <code>prod</code>:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab4-dev
resources:
  - namespace.yaml
  - ../../base
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - LOG_LEVEL=debug</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow-lab4-prod
resources:
  - namespace.yaml
  - ../../base
replicas:
  - name: labflow-api
    count: 2
configMapGenerator:
  - name: labflow-env
    behavior: merge
    literals:
      - APP_ENV=prod
      - LOG_LEVEL=warn
patches:
  - path: patch-api.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  template:
    spec:
      containers:
        - name: api
          resources:
            limits:
              memory: 128Mi</code></pre>
<p><code>solution/base/app/config.mjs</code>:</p>
<pre><code class="language-javascript">const LEVELS = ['debug', 'info', 'warn', 'error'];

export function loadConfig(env, readFile) {
  const errors = [];
  const oneOf = (name, allowed) =&gt; {
    if (allowed.includes(env[name])) return env[name];
    errors.push(&#96;&#36;{name} must be one of: &#36;{allowed.join(', ')}&#96;);
  };
  const positiveInt = (name) =&gt; {
    if (/^[1-9]&#92;d*$/.test(env[name] ?? '')) return Number(env[name]);
    errors.push(&#96;&#36;{name} must be a positive integer&#96;);
  };
  const secretFile = (name) =&gt; {
    const file = env[&#96;&#36;{name}_FILE&#96;];
    if (!file) return void errors.push(&#96;&#36;{name}_FILE is missing&#96;);
    let value;
    try {
      value = readFile(file);
    } catch {
      return void errors.push(&#96;&#36;{name}_FILE cannot be read&#96;);
    }
    if (value === '' || /&#92;s$/.test(value)) return void errors.push(&#96;&#36;{name} is empty or ends with whitespace&#96;);
    return value;
  };

  const config = {
    appEnv: oneOf('APP_ENV', ['dev', 'prod']),
    logLevel: oneOf('LOG_LEVEL', LEVELS),
    bookingEnabled: oneOf('BOOKING_ENABLED', ['true', 'false']) === 'true',
    maxPerDay: positiveInt('MAX_BOOKINGS_PER_DAY'),
    dbPassword: secretFile('DB_PASSWORD'),
  };
  if (errors.length) throw new Error(errors.join('; '));
  return Object.freeze(config);
}</code></pre>
<pre><code class="language-bash">for f in 01-cham 02-khoi-dong 03-thu-config 04-doi-cau-hinh; do
  node chay/k8s-4-5-lab/$f.mjs chay/k8s-4-5-lab/solution
done</code></pre>
<div class="out">BỘ CHẤM (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-4-5-lab/solution
PASS C1 mọi đối tượng prod nằm trong labflow-lab4-prod
PASS C2 trong thư mục không có giá trị bí mật nào
PASS C3 mật khẩu đi vào Pod bằng tệp, không bằng env
PASS C4 mọi giá trị cấu hình đúng dạng
PASS C5 ConfigMap cấu hình do generator sinh (tên có mã băm)
PASS C6 dev và prod mang đúng cấu hình của mình
PASS C7 bản vá trúng đúng container của prod
PASS C8 mọi khoá được tham chiếu đều tồn tại
PASS C9 prod có từ 2 bản sao, ảnh ghim tag
PASS C10 tệp bí mật: chỉ đúng một khoá, chỉ đọc, quyền 0400
=&gt; 10/10 kiểm tra đạt</div>
<div class="out">KHỞI ĐỘNG THỬ (mô phỏng phần việc của kubelet, tiến trình Node thật; không phải Kubernetes)
thư mục: chay/k8s-4-5-lab/solution
dev : /config 200 {"appEnv":"dev","logLevel":"debug","bookingEnabled":true,"maxPerDay":3,"passwordBytes":22}
prod: /config 200 {"appEnv":"prod","logLevel":"warn","bookingEnabled":true,"maxPerDay":3,"passwordBytes":22}</div>
<div class="out">THỬ HÀM loadConfig: chay/k8s-4-5-lab/solution
PASS cấu hình đúng: đọc được, kiểu đúng
PASS chuỗi "false" phải thành false
PASS BOOKING_ENABLED="yes" bị từ chối
PASS MAX_BOOKINGS_PER_DAY="three" bị từ chối
PASS thiếu DB_PASSWORD_FILE: không dùng mật khẩu mặc định
PASS tệp mật khẩu không đọc được thì dừng
PASS mật khẩu dính dấu xuống dòng thì dừng, không in ra
PASS hai lỗi thì báo đủ cả hai trong một lần
=&gt; 8/8 tình huống đúng</div>
<div class="out">ĐỔI LOG_LEVEL của một bản sao rồi dựng lại prod: chay/k8s-4-5-lab/solution
trước: LOG_LEVEL=warn   ConfigMap labflow-env-h42dbmbkf7
sau  : LOG_LEVEL=error  ConfigMap labflow-env-822tkbg49t
Pod template ĐỔI -&gt; apply xong Deployment rollout Pod mới</div>
<p><code>passwordBytes</code> là 22 ở đây vì chương trình 02 dùng một mật khẩu giả dài 22 byte; trên cụm của bạn nó là 32. <strong>Vì sao phải thay mật khẩu:</strong> tệp đã commit thì mọi bản sao của kho còn giữ giá trị đó.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chép <code>starter</code> thành <code>myfix</code>, sửa cho <code>01-cham.mjs</code> đạt 10/10 và <code>03-thu-config.mjs</code> đạt 8/8.</li><li>Đoán trước rồi thử: trong bản vá prod đổi tên container thành <code>apl</code>. 02 nói gì? Trả lại.</li><li>Đoán trước rồi thử: thêm <code>BOOKING_ENABLED=yes</code> vào overlay prod. dev có bị ảnh hưởng không? Trả lại.</li><li>Đoán trước rồi thử: đổi <code>defaultMode: 0400</code> thành <code>400</code>. Mục nào FAIL? Trả lại.</li></ol><p><strong>Đạt khi:</strong> bước 1 đủ hai điểm số; bước 2: 02 báo prod bị từ chối vì container <code>apl</code> thiếu image, dev vẫn 200; bước 3: prod thoát mã 1 và nêu <code>BOOKING_ENABLED</code>, dev vẫn 200; bước 4: C10 FAIL với <code>defaultMode=400</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">ConfigMap (bảng cấu hình)</span><span class="v">Đối tượng giữ cấu hình không bí mật.</span></div><div class="kv"><span class="k">Secret (bí mật)</span><span class="v">Đối tượng giữ dữ liệu nhạy cảm; base64 không phải mã hoá.</span></div><div class="kv"><span class="k">Overlay (lớp phủ)</span><span class="v">Phần khác đi của một môi trường so với base.</span></div><div class="kv"><span class="k">configMapGenerator (bộ sinh ConfigMap)</span><span class="v">Tạo ConfigMap với tên có mã băm theo nội dung.</span></div><div class="kv"><span class="k">Fail fast (hỏng sớm)</span><span class="v">Từ chối khởi động ngay khi cấu hình sai.</span></div><div class="kv"><span class="k">defaultMode (quyền mặc định của tệp)</span><span class="v">Quyền đọc ghi của tệp được gắn từ Secret hoặc ConfigMap.</span></div><div class="kv"><span class="k">CrashLoopBackOff (chết lặp, giãn nhịp thử lại)</span><span class="v">Container chạy rồi thoát nhiều lần; kubelet chờ lâu dần trước khi khởi động lại.</span></div><div class="kv"><span class="k">Rollout (đợt thay Pod)</span><span class="v">Quá trình Deployment thay Pod cũ bằng Pod theo khuôn mới.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li><code>kubectl kustomize</code> chạy không lỗi chỉ nghĩa là YAML trộn được.</li><li>Lỗi cấu hình lộ ở ba nơi khác nhau: API server, kubelet, và chính app (trên cụm thành <code>CrashLoopBackOff</code>, đọc bằng <code>logs --previous</code>).</li><li>App phải kiểm kiểu, báo đủ mọi lỗi một lần, và không in bí mật.</li><li>Tên ConfigMap có mã băm biến việc đổi cấu hình thành một rollout quay lui được.</li><li>Giá trị bí mật không nằm trong Git; đã nằm thì phải đổi.</li><li>Mốc 4: đề tài của bạn có hai môi trường từ một bộ manifest. Chương 5 cho dữ liệu một chỗ ở bền.</li></ul>
<p>Tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-6-quiz">4.6 — Kiểm tra chương 4</a>. Lộ trình đầy đủ: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ConfigMaps</span><span class="lc-sub">Cách đưa cấu hình vào Pod và cách nó cập nhật.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/secret/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Secrets</span><span class="lc-sub">Loại Secret, gắn dạng tệp, quyền tệp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Good practices for Secrets</span><span class="lc-sub">Những đường đọc Secret cần siết.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize</span><span class="lc-sub">Generator, base, overlay, patch.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4",
      slug: "k8s-4-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về ConfigMap, Secret, Sealed Secrets và External Secrets, Kustomize.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Chapter 4 Quiz</span>
<h2>Changing a value only matters once you know who received it and who can read it</h2>
<p class="lead">Eight situations on ConfigMap (non-secret settings), Secret (sensitive data), Sealed Secrets and External Secrets, and Kustomize (one base plus per-environment differences), in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Lesson 5.1 — Volumes, PV and PVC</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>which object actually changed</em>, <em>did the Pod template (the mould for new Pods) change too</em>, and <em>who is able to reach the value</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can predict what a running container sees after a ConfigMap edit, for each way of passing it in.</li>
<li>I can make a configuration change start a rollout (gradual replacement of Pods), and roll it back.</li>
<li>I can say why base64 (a way of writing bytes as letters) hides nothing, and list the ways to read a Secret besides asking for it.</li>
<li>I can turn on encryption at rest (encrypting before data is stored) in the right order, and say what it does not protect against.</li>
<li>I can choose between a sealed value in Git and a reference to an external store, and name what each needs to survive a lost cluster or a leak.</li>
<li>I can write a base and overlays (per-environment layers), and check the built YAML for a missed patch or a changed selector (label filter) before applying.</li>
</ul>

<h3>Chapter 4 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 4.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">ConfigMap</a></span><span class="lz-d">Environment variables, mounted files, what updates and what does not, rollouts.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Secret</a></span><span class="lz-d">Encoding is not encryption; who can read; encryption at rest.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">Sealed and External Secrets</a></span><span class="lz-d">What may live in Git, and where the real value stays.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize</a></span><span class="lz-d">Base, overlays, generators, patches, reading the build.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">Lab 4 and project milestone 4</a></span><span class="lz-d">A configuration that builds but does not run, repaired stage by stage.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your machine or CI</span><span class="lz-v">Kustomize builds plain YAML here; kubeseal (the sealing command) seals here. The cluster has not been touched.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">The API server (front door) checks rights and stores objects in etcd (the state store), encrypting Secrets only if configured.</span></div>
<div class="lz-layer"><span class="lz-k">Controllers</span><span class="lz-v">The Deployment controller reacts to template changes; the Sealed Secrets or External Secrets controller creates Secrets.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">The node agent: sets environment variables and writes mounted files for each container.</span></div>
<div class="lz-layer"><span class="lz-k">Your process</span><span class="lz-v">Reads, validates and decides when to read again. A wrong value shows up here only if the code checks it.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler, kube-proxy, CoreDNS</span><span class="lz-v">Placement and networking. They do not deliver configuration to your app.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “it is a Secret now (or sealed), so it is safe”.</strong> Both tools end with an ordinary Secret in the cluster. Sealing protects the copy in Git; it does not narrow who can use or read the Secret inside the cluster. Check permissions and encryption at rest, and if a value has ever leaked, change the value itself.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server). At that size, an environment file kept outside Git with narrow read permissions is a reasonable fit. The objects of this chapter pay off with several machines, several environments, or several people with different rights. In the incident of 10/10/2026, tests on a personal machine used the real R2 storage key and left junk in the production bucket. Separate Secrets per environment help, but Kubernetes cannot stop someone copying a real key to a laptop; a safe sandbox in the code is still needed.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — ConfigMaps</span><span class="lc-sub">Review how Pods consume and refresh configuration (questions 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/secret/" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Secrets</span><span class="lc-sub">Review who can read a Secret and how to protect it (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sealed Secrets — project repository</span><span class="lc-sub">Review scopes and sealing keys (question 5).</span></span>
</a>
<a class="link-card" href="https://external-secrets.io/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">External Secrets Operator — documentation</span><span class="lc-sub">Review stores and ExternalSecret (question 6).</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize — official site</span><span class="lc-sub">Review bases, overlays, patches and generators (questions 7–8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Kiểm tra Chương 4</span>
<h2>Đổi một giá trị chỉ có nghĩa khi bạn biết ai đã nhận nó và ai đọc được nó</h2>
<p class="lead">Tám tình huống về ConfigMap (cấu hình không bí mật), Secret (dữ liệu nhạy cảm), Sealed Secrets và External Secrets (hai cách quản bí mật cùng Git mà không để lộ), Kustomize (một bộ gốc cộng phần khác của từng môi trường), theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Bài 5.1 — Volume, PV và PVC</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>đối tượng nào thật sự đã đổi</em>, <em>Pod template (khuôn tạo Pod) có đổi theo không</em>, và <em>ai chạm tới được giá trị đó</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đoán được container đang chạy thấy gì sau khi sửa ConfigMap, với từng cách đưa vào Pod.</li>
<li>Tôi làm cho việc đổi cấu hình tạo được rollout (đợt thay Pod dần), và quay lui được nó.</li>
<li>Tôi giải thích được vì sao base64 (cách viết byte bằng chữ cái) không giấu gì, và kể được các đường đọc Secret ngoài việc xin thẳng.</li>
<li>Tôi bật được mã hoá lúc lưu (mã hoá trước khi ghi xuống kho) đúng thứ tự, và nói được nó không chặn được gì.</li>
<li>Tôi chọn được giữa bản niêm phong trong Git và tham chiếu tới kho ngoài, và nói được mỗi cách cần gì để sống sót khi mất cụm hoặc lộ khoá.</li>
<li>Tôi viết được base và overlay (lớp phủ theo môi trường), và soát bản dựng để bắt bản vá trượt hay selector (bộ lọc nhãn) bị đổi trước khi áp.</li>
</ul>

<h3>Mạch kiến thức Chương 4</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 4.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">ConfigMap</a></span><span class="lz-d">Biến môi trường, tệp mount (gắn vào thư mục), cái gì cập nhật và cái gì không, rollout.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Secret</a></span><span class="lz-d">Đổi cách viết không phải mã hoá; ai đọc được; mã hoá lúc lưu.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">Sealed Secrets và External Secrets</a></span><span class="lz-d">Cái gì được nằm trong Git, giá trị thật ở đâu.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize</a></span><span class="lz-d">Base, overlay, bộ sinh, bản vá, đọc bản dựng.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-4-5-lab">Lab 4 và Mốc dự án 4</a></span><span class="lz-d">Một bộ cấu hình dựng được mà không chạy, sửa từng chặng.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy bạn hoặc CI</span><span class="lz-v">Kustomize dựng ra YAML thường ở đây; kubeseal (lệnh niêm phong) đóng bí mật ở đây. Cụm chưa bị đụng tới.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">API server (cửa nhận lệnh) kiểm quyền và lưu đối tượng vào etcd (kho trạng thái), chỉ mã hoá Secret nếu đã cấu hình.</span></div>
<div class="lz-layer"><span class="lz-k">Các controller</span><span class="lz-v">Controller (bộ điều khiển) của Deployment phản ứng khi khuôn Pod đổi; controller của Sealed Secrets hay External Secrets tạo ra Secret.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Tác nhân trên node: đặt biến môi trường và ghi tệp mount cho từng container.</span></div>
<div class="lz-layer"><span class="lz-k">Tiến trình của bạn</span><span class="lz-v">Đọc, kiểm, và quyết định khi nào đọc lại. Giá trị sai chỉ lộ ở đây nếu mã chịu kiểm.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler, kube-proxy, CoreDNS</span><span class="lz-v">Xếp chỗ và mạng. Chúng không đưa cấu hình vào app của bạn.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “đã là Secret (hay đã niêm phong) thì an toàn rồi”.</strong> Cả hai công cụ đều kết thúc bằng một Secret thường trong cụm. Niêm phong bảo vệ bản nằm trong Git; nó không thu hẹp ai trong cụm được dùng hay đọc Secret đó. Hãy soát quyền và mã hoá lúc lưu, và nếu giá trị đã từng lộ thì đổi chính giá trị.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Docker Compose trên một VPS (máy chủ ảo). Ở quy mô đó, một tệp môi trường để ngoài Git, quyền đọc hẹp, là cách hợp lý. Các đối tượng của chương đáng dùng khi có nhiều máy, nhiều môi trường, hoặc nhiều người với quyền khác nhau. Sự cố 10/10/2026: chạy test ở máy cá nhân với khoá R2 (kho ảnh) thật nên rác test nằm trên bucket (thùng chứa tệp) production. Secret riêng cho từng môi trường có giúp, nhưng Kubernetes không cản được ai đó chép khoá thật về laptop. Hộp cát an toàn trong mã vẫn cần.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/configmap/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — ConfigMaps</span><span class="lc-sub">Ôn cách Pod dùng và làm mới cấu hình (câu 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/secret/" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Secrets</span><span class="lc-sub">Ôn ai đọc được Secret và cách bảo vệ (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami-labs/sealed-secrets" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sealed Secrets — kho mã của dự án</span><span class="lc-sub">Ôn phạm vi niêm phong và khoá niêm phong (câu 5).</span></span>
</a>
<a class="link-card" href="https://external-secrets.io/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">External Secrets Operator — tài liệu</span><span class="lc-sub">Ôn SecretStore và ExternalSecret (câu 6).</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize — trang chính thức</span><span class="lc-sub">Ôn base, overlay, bản vá và bộ sinh (câu 7–8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A Pod gets THEME from ConfigMap shop-ui as an environment variable. The same ConfigMap is mounted as the directory /etc/shop, and its key motd.txt is also mounted at /opt/motd.txt with subPath. You change both keys, wait several minutes and restart nothing. What does the running container see?|||Một Pod lấy THEME từ ConfigMap shop-ui làm biến môi trường. Cùng ConfigMap đó được mount (gắn) thành thư mục /etc/shop, và khoá motd.txt còn được mount vào /opt/motd.txt bằng subPath (đường dẫn con). Bạn đổi cả hai khoá, đợi vài phút, không khởi động lại gì. Container đang chạy thấy gì?",
            "options": [
              "New THEME, new files in /etc/shop, and the old text in /opt/motd.txt|||THEME mới, tệp trong /etc/shop mới, còn /opt/motd.txt vẫn chữ cũ",
              "Old THEME, old files in /etc/shop, and the old text in /opt/motd.txt|||THEME cũ, tệp trong /etc/shop cũ, và /opt/motd.txt cũng chữ cũ",
              "Old THEME, new files in /etc/shop, and the old text in /opt/motd.txt|||THEME cũ, tệp trong /etc/shop mới, còn /opt/motd.txt vẫn chữ cũ",
              "Old THEME, new files in /etc/shop, and the new text in /opt/motd.txt|||THEME cũ, tệp trong /etc/shop mới, và /opt/motd.txt cũng chữ mới"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "An environment variable is handed to the process when the container starts and then stays put. A mounted directory is refreshed by the kubelet after a delay. A subPath mount never receives the update. The tempting answer is the last one: it is the same ConfigMap and the same key, but the way it is mounted decides. A program that read a file once at start-up must also read it again.|||Biến môi trường được trao cho tiến trình lúc container khởi động rồi đứng yên. Thư mục mount được kubelet (tác nhân trên node) làm mới sau một độ trễ. Mount bằng subPath không bao giờ nhận bản cập nhật. Phương án hấp dẫn nhất là phương án cuối: cùng ConfigMap, cùng khoá, nhưng cách mount mới quyết định. Thêm nữa, chương trình chỉ đọc tệp một lần lúc khởi động thì còn phải tự đọc lại."
          },
          {
            "question": "shop-api reads ConfigMap shop-config with envFrom. You put a wrong value into that same object, then ran kubectl rollout restart; the API started failing. You ran kubectl rollout undo, it finished, and the API still fails. What do you do?|||shop-api đọc ConfigMap shop-config bằng envFrom. Bạn sửa sai một giá trị ngay trong đối tượng đó, rồi chạy kubectl rollout restart (thay Pod dần); API bắt đầu lỗi. Bạn chạy kubectl rollout undo (quay lui), lệnh xong, API vẫn lỗi. Bạn làm gì?",
            "options": [
              "Restore the old value in the ConfigMap (revert in Git, apply), then restart again|||Trả giá trị cũ cho ConfigMap (revert trong Git, apply), rồi restart lần nữa",
              "Run rollout undo with an older --to-revision, which brings back the old ConfigMap data|||Chạy rollout undo với --to-revision cũ hơn để lấy lại dữ liệu ConfigMap cũ",
              "Wait for the kubelet to sync, after which the running Pods receive the restored value|||Đợi kubelet đồng bộ, sau đó các Pod đang chạy sẽ nhận lại giá trị trước đó",
              "Delete the failing Pods, so that the ReplicaSet rebuilds them with the earlier value|||Xoá các Pod đang lỗi để ReplicaSet dựng lại chúng với giá trị trước đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Rollout history keeps only the Pod template. The template still names shop-config, so every new Pod reads its current, broken content. Fix the content first, then replace the Pods, because env does not update by itself. The tempting answer is an older revision: no revision stores ConfigMap data. Next time, use a new name for each version (Kustomize can do it for you), so that undo points back to the old object.|||Lịch sử rollout chỉ giữ khuôn Pod. Khuôn vẫn trỏ tên shop-config, nên Pod mới nào cũng đọc nội dung hiện tại đang hỏng. Phải sửa nội dung trước, rồi thay Pod, vì env không tự đổi. Phương án hấp dẫn nhất là lùi về revision (phiên bản rollout) cũ hơn: không revision nào chứa dữ liệu ConfigMap. Lần sau hãy đặt tên mới cho mỗi phiên bản cấu hình (Kustomize làm hộ được), để undo trỏ lại đúng đối tượng cũ."
          },
          {
            "question": "In namespace shop-prod, ServiceAccount ci-bot is bound to one Role: get, list, create and patch on deployments. It has no rule on secrets, and no admission policy or network restriction is in place. A teammate says the bot cannot learn the password in Secret shop-db. Is that right?|||Ở namespace shop-prod, ServiceAccount (tài khoản cho chương trình) ci-bot chỉ gắn một Role: get, list, create, patch trên deployments. Không có luật nào về secrets, cũng không có chính sách admission (luật kiểm trước khi nhận đối tượng) hay chặn mạng nào. Bạn cùng nhóm nói bot không thể biết mật khẩu trong Secret shop-db. Đúng không?",
            "options": [
              "Yes: without get or list on secrets, the value can never reach the bot|||Đúng: không có get hay list trên secrets thì giá trị không bao giờ tới được bot",
              "Yes: the kubelet refuses to mount a Secret that the Pod's creator cannot read|||Đúng: kubelet từ chối mount Secret mà người tạo Pod không có quyền đọc",
              "No: patch on deployments also grants get on every Secret that they reference|||Sai: quyền patch deployments kéo theo quyền get mọi Secret chúng tham chiếu",
              "No: it can deploy a Pod that is given shop-db and sends the value out|||Sai: bot deploy được một Pod nhận shop-db rồi gửi giá trị đó ra ngoài"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Whoever can create or change a Pod template in a namespace can name any Secret of that namespace in it. The kubelet hands the value to the container, and the template author's rights on secrets are not checked. The tempting answer is the first: it only covers reading through the API. To close the gap, remove that right, move sensitive Secrets to another namespace, or require reviewed GitOps changes or an admission policy.|||Ai tạo hoặc sửa được khuôn Pod trong một namespace thì ghi được tên bất kỳ Secret nào của namespace đó vào khuôn. kubelet trao giá trị cho container, và không ai kiểm quyền secrets của người đã viết khuôn. Phương án hấp dẫn nhất là phương án đầu: nó chỉ đúng với việc đọc thẳng qua API. Muốn bịt: gỡ quyền đó, dời Secret nhạy cảm sang namespace khác, hoặc bắt thay đổi đi qua GitOps (cụm chép theo Git) có người duyệt, hay một chính sách admission."
          },
          {
            "question": "Last week you enabled encryption at rest on every API server, with secretbox first in the provider list and identity second. In etcd, a Secret created today starts with k8s:enc:, but one created last month is still readable. What explains it?|||Tuần trước bạn bật mã hoá lúc lưu trên mọi API server, danh sách provider (cách mã hoá) có secretbox đứng đầu, identity đứng sau. Trong etcd, Secret tạo hôm nay bắt đầu bằng k8s:enc:, còn Secret tạo tháng trước vẫn đọc được. Giải thích nào đúng?",
            "options": [
              "identity is still listed, so API servers pick either provider for each new request|||identity còn trong danh sách nên mỗi lần API server chọn một trong hai provider",
              "Only writes are encrypted; the old Secret stays as it was until it is written again|||Chỉ lần ghi mới được mã hoá; Secret cũ giữ nguyên tới khi được ghi lại",
              "etcd encrypts older records in the background, and the job has not reached it yet|||etcd tự mã hoá dần bản ghi cũ ở chế độ nền, và chưa tới lượt bản này",
              "The old Secret holds base64 text, which secretbox treats as already encrypted|||Secret cũ chứa chữ base64, nên secretbox coi như đã được mã hoá rồi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The first provider is used for writing; all listed providers are tried for reading. Turning encryption on does not rewrite existing data, so you rewrite it: kubectl get secrets --all-namespaces -o json | kubectl replace -f -. Then check etcd again. The tempting answer blames identity, but in second place it only serves to read the old plain data; removing it now would make that Secret unreadable.|||Provider đứng đầu dùng để ghi; mọi provider trong danh sách được thử khi đọc. Bật mã hoá không tự ghi lại dữ liệu cũ, nên bạn phải làm: kubectl get secrets --all-namespaces -o json | kubectl replace -f -, rồi kiểm lại etcd. Phương án hấp dẫn nhất là đổ cho identity, nhưng đứng thứ hai nó chỉ để đọc dữ liệu trần cũ; gỡ nó lúc này thì Secret cũ không đọc được nữa."
          },
          {
            "question": "A SealedSecret was sealed with default settings for shop-db in namespace shop-dev. A teammate copied the file, changed only the namespace to shop-staging (same cluster) and applied it. No Secret appears. What is the right fix?|||Một SealedSecret (bí mật đã niêm phong) được đóng với thiết lập mặc định cho shop-db ở namespace shop-dev. Bạn cùng nhóm chép tệp, chỉ đổi namespace thành shop-staging (cùng cụm) rồi apply. Không có Secret nào xuất hiện. Cách sửa đúng là gì?",
            "options": [
              "Seal the original value again, for the name and namespace that staging will use|||Niêm phong lại từ giá trị gốc, đúng tên và namespace mà staging sẽ dùng",
              "Add the cluster-wide annotation to the copied file, then apply that file once more|||Thêm annotation cluster-wide vào tệp đã chép, rồi apply lại đúng tệp đó",
              "Base64-decode encryptedData and paste the result into a new Secret for staging|||Giải base64 phần encryptedData rồi dán kết quả vào một Secret mới cho staging",
              "Restart the controller so that it generates a sealing key for the new namespace|||Khởi động lại controller để nó sinh khoá niêm phong cho namespace mới"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The default scope is strict: namespace and name are mixed into the encryption, so the controller cannot open the value anywhere else. Seal again from the original value. The tempting answer is the annotation: scope is fixed at sealing time, and editing the finished file does not change the ciphertext. A cluster-wide seal would also let other namespaces of that cluster open a copy.|||Phạm vi mặc định là strict: namespace và tên được trộn vào lúc mã hoá, nên controller không mở được giá trị ở chỗ khác. Phải niêm phong lại từ giá trị gốc. Phương án hấp dẫn nhất là thêm annotation (ghi chú đi kèm đối tượng): phạm vi đã chốt lúc đóng, sửa tệp đã đóng không làm đổi bản mã. Niêm phong kiểu cluster-wide còn cho namespace khác trong cụm mở được bản chép."
          },
          {
            "question": "A SecretStore in shop-dev logs in to the cloud secret manager with an identity that reads everything under /shop/, including /shop/prod/. Developers may create ExternalSecrets and read Secrets in shop-dev, but have no rights in shop-prod. What follows?|||SecretStore ở shop-dev đăng nhập kho bí mật trên cloud bằng một danh tính đọc được mọi món dưới /shop/, kể cả /shop/prod/. Lập trình viên được tạo ExternalSecret và đọc Secret trong shop-dev, không có quyền gì ở shop-prod. Điều gì xảy ra?",
            "options": [
              "Production is safe: the operator only fetches paths that match its namespace|||Production vẫn an toàn: operator chỉ lấy đường dẫn khớp với namespace của nó",
              "Production is safe: the store checks the developer's RBAC rights before replying|||Production vẫn an toàn: kho kiểm quyền RBAC của lập trình viên rồi mới trả lời",
              "They can request a /shop/prod/ item and receive it as a Secret in shop-dev|||Họ xin được một món /shop/prod/ và nhận nó thành Secret ngay trong shop-dev",
              "They can request it, but the new Secret holds only an encrypted reference to it|||Họ xin được, nhưng Secret sinh ra chỉ chứa một tham chiếu đã được mã hoá"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The store sees the identity of the SecretStore, not the person who wrote remoteRef.key. The operator writes an ordinary Secret with the real value. Give each environment its own identity, limited to its own path, and restrict who may create or change ExternalSecrets and SecretStores. The tempting answer is RBAC: it governs the Kubernetes API, not what the external store returns to the operator.|||Kho chỉ thấy danh tính của SecretStore, không thấy ai đã viết remoteRef.key (tên món cần lấy). Operator (bộ điều khiển) ghi ra một Secret thường chứa giá trị thật. Mỗi môi trường phải có danh tính riêng, quyền gói trong đường dẫn của nó, và hạn chế ai được tạo, sửa ExternalSecret và SecretStore. Phương án hấp dẫn nhất là tin vào RBAC (phân quyền theo vai): RBAC quản API của Kubernetes, không quản việc kho ngoài trả gì cho operator."
          },
          {
            "question": "The base Deployment has one container named api. The prod overlay changes it with a strategic merge patch whose container reads name: server and sets only limits.memory. kubectl kustomize prints no error. What is in the result?|||Deployment trong base (bộ gốc) có một container tên api. Overlay (lớp phủ) prod vá nó bằng strategic merge patch (vá trộn theo cấu trúc), trong đó container ghi name: server và chỉ đặt limits.memory. kubectl kustomize không báo lỗi. Bản dựng có gì?",
            "options": [
              "One container, api, which now carries the memory limit from the patch|||Một container api, giờ đã mang giới hạn bộ nhớ lấy từ bản vá",
              "Two containers: api as before, and server with a limit but no image|||Hai container: api như cũ, và server có giới hạn nhưng không có image",
              "One container, renamed to server, which keeps the image that api had|||Một container được đổi tên thành server, vẫn giữ image mà api đang có",
              "One container, api, left as before because the unmatched part is dropped|||Một container api như cũ, vì phần không khớp tên trong bản vá bị bỏ đi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Containers are merged by name. A name that does not exist adds a new list item, so api gets no limit and server has no image; the API server would reject that on apply. Had the stray item carried an image, an extra container would run unnoticed. The tempting answer is that the patch lands on api because it is the only container. Always read the built output.|||Danh sách containers được ghép theo name. Tên không tồn tại thì thành một phần tử mới: api không được giới hạn, còn server không có image, API server sẽ từ chối khi áp. Nếu phần tử lạc đó lại có image thì bạn chạy thừa một container mà không ai báo. Phương án hấp dẫn nhất là \"chỉ có một container nên bản vá chắc trúng api\". Luôn đọc bản dựng cuối."
          },
          {
            "question": "A kustomization builds shop-env with configMapGenerator and sets disableNameSuffixHash: true; the Deployment reads it with envFrom. You change LOG_LEVEL from info to debug and run kubectl apply -k. Nothing else changes. What happens?|||Một kustomization sinh shop-env bằng configMapGenerator (bộ sinh ConfigMap) và đặt disableNameSuffixHash: true; Deployment đọc nó bằng envFrom. Bạn đổi LOG_LEVEL từ info sang debug rồi chạy kubectl apply -k. Không đổi gì khác. Chuyện gì xảy ra?",
            "options": [
              "A second ConfigMap appears beside the old one, and the Pods are rolled over to it|||Một ConfigMap thứ hai xuất hiện cạnh cái cũ, và Pod được thay dần sang nó",
              "The ConfigMap is updated in place, and the Deployment notices and rolls the Pods|||ConfigMap được sửa tại chỗ, Deployment nhận ra rồi tự thay dần các Pod",
              "The apply is refused, because a generated ConfigMap cannot be edited afterwards|||Lệnh apply bị từ chối, vì ConfigMap do bộ sinh tạo ra không sửa được nữa",
              "The ConfigMap is updated in place, no rollout starts, and running Pods keep info|||ConfigMap được sửa tại chỗ, không có rollout, Pod đang chạy vẫn giữ info"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The hash suffix is what makes a content change alter the name, then the Pod template, and so start a rollout. Without it the name is fixed and the template is identical. A container that restarts later would read debug while the others keep info. The tempting answer is that the Deployment notices the edit: it watches its Pod template, not the data of a ConfigMap.|||Đuôi hash (mã tóm tắt tính từ nội dung) là thứ khiến nội dung đổi thì tên đổi, khuôn Pod đổi, nên có rollout. Tắt nó đi thì tên cố định, khuôn y nguyên. Container nào tự khởi động lại sau đó sẽ đọc debug trong khi các Pod khác giữ info. Phương án hấp dẫn nhất là \"Deployment sẽ nhận ra\": nó chỉ để mắt tới khuôn Pod, không tới dữ liệu của ConfigMap."
          }
        ]
      },
    },
  ],
};
