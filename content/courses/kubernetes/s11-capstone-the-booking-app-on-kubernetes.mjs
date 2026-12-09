/**
 * kubernetes — Chapter 11 — Capstone: the booking app on Kubernetes / Chương 11 — Dự án cuối khoá: app đặt lịch trên Kubernetes
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T03:37. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 11 — Capstone: the booking app on Kubernetes|||Chương 11 — Dự án cuối khoá: app đặt lịch trên Kubernetes",
  description: "Từ file Compose tới Helm chart và GitOps.",
  lessons: [
    {
      title: "11.1 — From Compose to manifests|||11.1 — Từ Compose sang manifest",
      slug: "k8s-11-1-chuyen-doi",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuyển trọn file Compose của LabFlow sang manifest Kubernetes từng service một, soát bản dịch tự động và tránh các lỗi command/args, đơn vị bộ nhớ, service link, dữ liệu cũ.",
      content: `${SL('k8s-11-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Capstone</span>
<h2>Moving from Compose to Kubernetes means rewriting each service's intent, not converting syntax</h2>
<p class="lead">This lesson takes the whole seven-service Compose file of LabFlow (the lab booking app) and turns it, one service at a time, into manifests (YAML files declaring what you want the cluster to run). Afterwards you can take stock of a Compose file, audit an automatic conversion, and name the places where no tool can guess for you.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a>: the concept mapping table, and a real Kompose run on two services that exposed three gaps (a local image cannot be pulled, a service without <code>ports</code> gets no Service, <code>depends_on</code> disappears). <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> taught <code>depends_on</code> and <code>healthcheck</code>. We do not repeat that; we walk through a whole system: secrets, disks, migrations, memory units, injected variables and existing data.</p></div>
<p>For the cluster commands you need the kind cluster <code>labflow</code> from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The Node programs (Node 22 or newer, <code>npm install js-yaml@4</code> at the root, plus <code>kubectl</code>) run without a cluster. Copy the files shown here and in the 📦 section into <code>chay/k8s-11-1-chuyen-doi/</code> under the same names, and run commands from the root folder. The 📄 line right above each code block gives the path to save it at, relative to <code>chay/k8s-11-1-chuyen-doi/</code> (for example <code>k8s/db.yaml</code>). Program output is in Vietnamese; the text around it explains it.</p>

<h3>1. Moving house, not photocopying paperwork</h3>
<p>Docker Compose is like a restaurant with one location: everyone shares a kitchen, calls each other by name, and you tell them who starts first. Kubernetes is a whole chain with a management office. You cannot carry over the note taped to the wall. You rewrite it as contracts: which team always needs how many people, which switchboard number, which locker, who holds the safe key.</p>
<p>A Compose file packs several intentions into a few lines. Kubernetes gives each intention its own object. A few words first: a <strong>Pod</strong> is the smallest unit that runs (one or a few containers kept together); a <strong>ConfigMap</strong> holds ordinary settings; a <strong>Secret</strong> holds secrets. This is where LabFlow ends up, in the namespace (a separate compartment of the cluster) <code>labflow</code>:</p>
<table><thead><tr><th>Compose service</th><th>Its real job</th><th>Kubernetes objects</th></tr></thead><tbody>
<tr><td><code>proxy</code> (nginx)</td><td>Front door, path routing</td><td>Ingress (HTTP routing rules) + controller; no Deployment of its own</td></tr>
<tr><td><code>web</code></td><td>Web pages, holds no data</td><td>Deployment (keeps N copies) + Service (stable name)</td></tr>
<tr><td><code>api</code></td><td>Booking API</td><td>Deployment + Service + ConfigMap + Secret</td></tr>
<tr><td><code>worker</code></td><td>Sends notifications from a queue</td><td>Deployment, no Service because nobody calls it</td></tr>
<tr><td><code>migrate</code></td><td>Changes the tables, then exits</td><td>Job (a task that runs to completion)</td></tr>
<tr><td><code>db</code></td><td>PostgreSQL</td><td>StatefulSet (Pods with their own name and disk) + Service without a virtual IP</td></tr>
<tr><td><code>redis</code></td><td>Queue persisted to disk</td><td>Deployment with Recreate + PVC (a request for a disk) + Service</td></tr>
</tbody></table>
<p>Work from the foundation upwards, and verify each step before the next:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Namespace, Secret, ConfigMap</div><div class="lz-nsub">Configuration must exist before Pods can start.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">db and redis</div><div class="lz-nsub">They hold data and need disks. Check Ready and PVC Bound (disk provided).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The migrate Job</div><div class="lz-nsub">It must finish with exit code 0 before the app.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">api, worker, web</div><div class="lz-nsub">Stateless, free to replace.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ingress</div><div class="lz-nsub">Open the door to outsiders last.</div></div></div>
</div>

<p>These five steps are the order for production, where a pipeline applies one group at a time and waits. <strong>Section 13</strong>, a first install on a learning cluster, takes a shortcut that sends everything at once and therefore does <em>not</em> keep this order. That section says what the shortcut skips.</p>

<h3>2. Take stock: read the Compose file before writing any YAML</h3>
<p>This is the starting file. <code>proxy</code> uses <code>nginx.conf</code> (see 📦). <code>DB_PASSWORD</code> comes from the <code>.env</code> file Compose reads on its own.</p>
<p>📄 <code>compose.yaml</code></p>
<pre><code class="language-yaml">name: labflow
services:
  proxy:
    image: nginx:1.27
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on: [web, api]
    restart: unless-stopped

  web:
    image: labflow-mini:1.0
    build: ./app
    command: ["web"]
    restart: unless-stopped

  api:
    image: labflow-mini:1.0
    command: ["api"]
    environment:
      DB_HOST: db
      REDIS_HOST: redis
      DATABASE_URL: postgresql://app:&#36;{DB_PASSWORD}@db:5432/app
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/readyz').then(r=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"]
      interval: 10s
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
      migrate: { condition: service_completed_successfully }
    deploy:
      resources:
        limits: { cpus: "0.50", memory: 256m }
    restart: unless-stopped

  worker:
    image: labflow-mini:1.0
    command: ["worker"]
    environment:
      REDIS_HOST: redis
    depends_on: [redis]
    restart: unless-stopped

  migrate:
    image: postgres:17
    entrypoint: ["psql"]
    command: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
    environment:
      PGPASSWORD: &#36;{DB_PASSWORD}
    volumes:
      - ./k8s/schema.sql:/sql/schema.sql:ro
    depends_on:
      db: { condition: service_healthy }
    restart: "no"

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_DB: app
      POSTGRES_PASSWORD: &#36;{DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "app"]
      interval: 5s
    restart: unless-stopped

  redis:
    image: redis:7
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redisdata:/data
    restart: unless-stopped

volumes:
  pgdata:
  redisdata:</code></pre>
<p>The inventory program walks every key and answers: where does this key live in Kubernetes?</p>
<p>📄 <code>01-kiem-ke.mjs</code></p>
<pre><code class="language-javascript">import { compose } from './lib.mjs';

const WHERE = {
  image: 'containers[].image',
  build: 'KHÔNG có chỗ (CI dựng ảnh)',
  command: 'containers[].args',
  entrypoint: 'containers[].command',
  environment: 'env / ConfigMap / Secret',
  ports: 'Service / Ingress',
  volumes: 'PVC hoặc ConfigMap',
  healthcheck: 'readinessProbe / livenessProbe',
  depends_on: 'KHÔNG có chỗ (thử lại, initContainer, Job)',
  deploy: 'replicas, resources',
  restart: 'chọn kind: Deployment hay Job',
};

const c = compose();
let total = 0;
const none = [];
for (const [name, s] of Object.entries(c.services)) {
  console.log(&#96;&#92;n[&#36;{name}]&#96;);
  for (const key of Object.keys(s)) {
    const to = WHERE[key] ?? '??? (chưa biết, phải tra)';
    console.log(&#96;  &#36;{key.padEnd(12)} -&gt; &#36;{to}&#96;);
    total++;
    if (to.startsWith('KHÔNG')) none.push(&#96;&#36;{name}.&#36;{key}&#96;);
  }
}
console.log(&#96;&#92;n&#36;{Object.keys(c.services).length} service, &#36;{total} khoá; &#36;{none.length} khoá không có ô tương ứng:&#96;);
console.log(&#96;  &#36;{none.join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/01-kiem-ke.mjs</code></pre>
<p>Real run on the authoring machine:</p>
<div class="out">
[proxy]
  image        -&gt; containers[].image
  ports        -&gt; Service / Ingress
  volumes      -&gt; PVC hoặc ConfigMap
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  restart      -&gt; chọn kind: Deployment hay Job

[web]
  image        -&gt; containers[].image
  build        -&gt; KHÔNG có chỗ (CI dựng ảnh)
  command      -&gt; containers[].args
  restart      -&gt; chọn kind: Deployment hay Job

[api]
  image        -&gt; containers[].image
  command      -&gt; containers[].args
  environment  -&gt; env / ConfigMap / Secret
  healthcheck  -&gt; readinessProbe / livenessProbe
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  deploy       -&gt; replicas, resources
  restart      -&gt; chọn kind: Deployment hay Job

[worker]
  image        -&gt; containers[].image
  command      -&gt; containers[].args
  environment  -&gt; env / ConfigMap / Secret
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  restart      -&gt; chọn kind: Deployment hay Job

[migrate]
  image        -&gt; containers[].image
  entrypoint   -&gt; containers[].command
  command      -&gt; containers[].args
  environment  -&gt; env / ConfigMap / Secret
  volumes      -&gt; PVC hoặc ConfigMap
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  restart      -&gt; chọn kind: Deployment hay Job

[db]
  image        -&gt; containers[].image
  environment  -&gt; env / ConfigMap / Secret
  volumes      -&gt; PVC hoặc ConfigMap
  healthcheck  -&gt; readinessProbe / livenessProbe
  restart      -&gt; chọn kind: Deployment hay Job

[redis]
  image        -&gt; containers[].image
  command      -&gt; containers[].args
  volumes      -&gt; PVC hoặc ConfigMap
  restart      -&gt; chọn kind: Deployment hay Job

7 service, 37 khoá; 5 khoá không có ô tương ứng:
  proxy.depends_on, web.build, api.depends_on, worker.depends_on, migrate.depends_on</div>
<p>The last line matters most. <code>depends_on</code> and <code>build</code> have no counterpart. The other keys have a place to go, but having a place does not mean the value can be copied unchanged. The table inside the program is the mapping this lesson chose for LabFlow, not a standard.</p>

<h3>3. Errors of automatic conversion, and a home-made auditor</h3>
<p><strong>Kompose</strong> is a Kubernetes project tool that turns a Compose file into manifests. The authoring machine does not have it, so this lesson copies <em>none</em> of its output. Instead, <code>02-dich-may-moc.mjs</code> (in 📦) translates one-to-one in the most naive way into <code>naive/</code>. It is <strong>not Kompose</strong> and does not simulate Kompose. It only shows the kinds of errors you get when syntax is translated without understanding intent.</p>
<div class="out">Bản dịch MÁY MÓC 1:1 tự viết cho bài này (đây KHÔNG phải Kompose)
  proxy    -&gt; Deployment + Service
  web      -&gt; Deployment
  api      -&gt; Deployment
  worker   -&gt; Deployment
  migrate  -&gt; Deployment
  db       -&gt; Deployment + PersistentVolumeClaim
  redis    -&gt; Deployment + PersistentVolumeClaim</div>
<p>Next, <code>03-soat.mjs</code> audits a manifest folder against <code>compose.yaml</code>:</p>
<p>📄 <code>03-soat.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { compose, read, manifests, HERE } from './lib.mjs';

const dir = path.resolve(process.argv[2] ?? path.join(HERE, 'k8s'));
const c = compose();
const docs = manifests(dir);
const found = [];
const add = (rule, who, why) =&gt; found.push(&#96;  [&#36;{rule}] &#36;{who}: &#36;{why}&#96;);

const services = new Set(docs.filter((d) =&gt; d.kind === 'Service').map((d) =&gt; d.metadata.name));
const text = JSON.stringify(c.services) + read('nginx.conf');
for (const name of Object.keys(c.services)) {
  const called = new RegExp(&#96;(//|@)&#36;{name}[:/]|HOST":"&#36;{name}"|"-h","&#36;{name}"&#96;).test(text);
  if (called &amp;&amp; !services.has(name)) add('DNS', name, 'có nơi gọi tên này nhưng không có Service');
}

for (const d of docs.filter((x) =&gt; ['Deployment', 'StatefulSet', 'Job'].includes(x.kind))) {
  const name = d.metadata.name.replace(/-v&#92;d+$/, '');
  const src = c.services[name];
  const pod = d.spec.template.spec;
  for (const box of pod.containers) {
    for (const e of box.env ?? []) {
      if (e.value?.includes('&#36;{')) add('BIẾN', &#96;&#36;{name}.&#36;{e.name}&#96;, 'Kubernetes không thay cú pháp &#36;{...}');
      if (e.value !== undefined &amp;&amp; /PASSWORD/.test(e.name)) add('BÍ MẬT', &#96;&#36;{name}.&#36;{e.name}&#96;, 'mật khẩu ghi thẳng trong manifest');
    }
    const mem = box.resources?.limits?.memory;
    if (/^[0-9.]+m$/.test(mem ?? '')) add('ĐƠN VỊ', name, &#96;memory "&#36;{mem}" là mili-byte, không phải mebibyte&#96;);
    if (!/:(?!latest$)[^/]+$|@sha256:/.test(box.image)) add('ẢNH', name, &#96;ảnh "&#36;{box.image}" không ghim tag&#96;);
    if (src?.command &amp;&amp; !src.entrypoint &amp;&amp; JSON.stringify(box.command) === JSON.stringify(src.command))
      add('LỆNH', name, 'command của Compose phải thành args, không phải command');
    if (src?.healthcheck &amp;&amp; !box.readinessProbe) add('SỨC KHOẺ', name, 'mất healthcheck, không có readinessProbe');
    const pg = box.volumeMounts?.some((m) =&gt; m.mountPath === '/var/lib/postgresql/data');
    if (pg &amp;&amp; !box.env?.some((e) =&gt; e.name === 'PGDATA')) add('PGDATA', name, 'initdb vào thẳng gốc volume, nên dùng thư mục con');
    if (box.image.startsWith('labflow') &amp;&amp; services.has('redis') &amp;&amp; pod.enableServiceLinks !== false)
      add('LINK', name, 'sẽ bị tiêm REDIS_PORT=tcp://... đè lên mặc định của app');
  }
  if (src?.restart === 'no' &amp;&amp; d.kind !== 'Job') add('LOẠI', name, 'việc chạy một lần phải là Job');
  if (d.kind === 'Deployment' &amp;&amp; pod.volumes?.some((v) =&gt; v.persistentVolumeClaim) &amp;&amp; d.spec.strategy?.type !== 'Recreate')
    add('Ổ ĐĨA', name, 'cập nhật dần có thể cho hai Pod cùng ghi một PVC');
}

console.log(&#96;Soát &#36;{path.basename(dir)}/ : &#36;{docs.length} đối tượng, &#36;{found.length} chỗ phải sửa&#96;);
for (const line of found) console.log(line);
process.exitCode = found.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/02-dich-may-moc.mjs
node chay/k8s-11-1-chuyen-doi/03-soat.mjs chay/k8s-11-1-chuyen-doi/naive</code></pre>
<div class="out">Soát naive/ : 10 đối tượng, 20 chỗ phải sửa
  [DNS] web: có nơi gọi tên này nhưng không có Service
  [DNS] api: có nơi gọi tên này nhưng không có Service
  [DNS] db: có nơi gọi tên này nhưng không có Service
  [DNS] redis: có nơi gọi tên này nhưng không có Service
  [BIẾN] api.DATABASE_URL: Kubernetes không thay cú pháp &#36;{...}
  [ĐƠN VỊ] api: memory "256m" là mili-byte, không phải mebibyte
  [LỆNH] api: command của Compose phải thành args, không phải command
  [SỨC KHOẺ] api: mất healthcheck, không có readinessProbe
  [BIẾN] db.POSTGRES_PASSWORD: Kubernetes không thay cú pháp &#36;{...}
  [BÍ MẬT] db.POSTGRES_PASSWORD: mật khẩu ghi thẳng trong manifest
  [SỨC KHOẺ] db: mất healthcheck, không có readinessProbe
  [PGDATA] db: initdb vào thẳng gốc volume, nên dùng thư mục con
  [Ổ ĐĨA] db: cập nhật dần có thể cho hai Pod cùng ghi một PVC
  [BIẾN] migrate.PGPASSWORD: Kubernetes không thay cú pháp &#36;{...}
  [BÍ MẬT] migrate.PGPASSWORD: mật khẩu ghi thẳng trong manifest
  [LOẠI] migrate: việc chạy một lần phải là Job
  [LỆNH] redis: command của Compose phải thành args, không phải command
  [Ổ ĐĨA] redis: cập nhật dần có thể cho hai Pod cùng ghi một PVC
  [LỆNH] web: command của Compose phải thành args, không phải command
  [LỆNH] worker: command của Compose phải thành args, không phải command</div>
<p>Twenty things to fix, while the YAML is syntactically fine. That is the danger: the errors do not show when you write, they show when the Pod runs, or later. The auditor only knows the rules written into it. Zero findings does not prove a manifest is correct.</p>
<p>Proof, right here: <strong>those 20 do not include two serious breakages</strong> that <code>02-dich-may-moc.mjs</code> causes and the auditor never reports.</p>
<table><thead><tr><th>In <code>compose.yaml</code></th><th>In <code>naive/</code></th><th>Consequence and fix</th></tr></thead><tbody>
<tr><td><code>migrate</code>: <code>entrypoint: ["psql"]</code> + <code>command: ["-v", …]</code></td><td><code>psql</code> is gone; only <code>command: ["-v", …]</code> remains</td><td><code>migrate</code> cannot run: Kubernetes takes <code>-v</code> as the program name. Fix: <code>command: ["psql"]</code>, the rest goes into <code>args</code>.</td></tr>
<tr><td><code>migrate</code>: mounts <code>./k8s/schema.sql</code></td><td>No volume at all</td><td>There is no <code>/sql/schema.sql</code> in the container. Fix: put the file in a ConfigMap and add a <code>volumeMount</code>.</td></tr>
<tr><td><code>proxy</code>: mounts <code>./nginx.conf</code></td><td>No volume at all</td><td>nginx runs with the image's default configuration and forwards <code>/api/</code> nowhere. If you keep nginx: ConfigMap + <code>volumeMount</code>.</td></tr>
</tbody></table>
<p>Why did they slip through? The <code>LỆNH</code> (command) rule skips any service that has an <code>entrypoint</code> (the <code>!src.entrypoint</code> condition), and the auditor has no rule about bind mounts (a file from the host mounted into a container). The version in <code>k8s/</code> handles it like this: <code>migrate.yaml</code> mounts the ConfigMap <code>labflow-schema</code>, and <code>proxy</code> is replaced by an Ingress, so the rules of <code>nginx.conf</code> move into <code>ingress.yaml</code>.</p>
<p>To try real Kompose on your machine (install it from its official page), send its output to a separate folder and audit it with the same tool:</p>
<pre><code class="language-bash">cd chay/k8s-11-1-chuyen-doi
mkdir -p kompose-out
DB_PASSWORD=chi-de-hoc kompose convert -f compose.yaml -o kompose-out/
cd ../..
node chay/k8s-11-1-chuyen-doi/03-soat.mjs chay/k8s-11-1-chuyen-doi/kompose-out</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Kompose) — on your machine you should:</strong> read every warning Kompose prints, then open every generated file. For each error class in the table below, write "present", "absent" or "not applicable". Do not predict the result: versions may behave differently. Check for real passwords before committing anything. <strong>Done when:</strong> you have a table naming the Kompose version you used and everything you had to fix by hand.</p></div>
<table><thead><tr><th>Question to ask of any converter's output</th><th>Why a tool cannot know by itself</th></tr></thead><tbody>
<tr><td>Which service is called by name but has no Service?</td><td>Who calls whom lives in code and config files.</td></tr>
<tr><td>Which value is a secret?</td><td>To a tool a password is just a string.</td></tr>
<tr><td>Which runs forever and which runs once?</td><td>Choosing Deployment or Job requires knowing the purpose.</td></tr>
<tr><td>Which data must survive, and can two processes write it?</td><td>A <code>volumes</code> line does not say.</td></tr>
<tr><td>How do you check "ready" and "alive"?</td><td>One <code>healthcheck</code> does not separate the two questions.</td></tr>
<tr><td>How many copies, how much CPU and RAM?</td><td>That takes measuring real load.</td></tr>
</tbody></table>

<h3>4. Service by service: db (PostgreSQL)</h3>
<p>Start with what hurts most to lose: data. A StatefulSet gives the Pod the stable name <code>db-0</code> and creates its own PVC from <code>volumeClaimTemplates</code>. <code>clusterIP: None</code> makes a headless Service (no virtual IP, the DNS name points straight at the Pod). Review <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">lesson 5.2</a>.</p>
<p>📄 <code>k8s/db.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector: { app: db }
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      enableServiceLinks: false
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: app
            - name: POSTGRES_DB
              value: app
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "app"]
            periodSeconds: 5
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 512Mi }
          volumeMounts:
            - name: pgdata
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: pgdata
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: 1Gi }</code></pre>
<ul>
<li><strong><code>PGDATA</code> points to a subfolder.</strong> On some disk types the root of the disk already contains <code>lost+found</code>, and <code>initdb</code> (first-time database creation) refuses a non-empty folder. The <code>postgres</code> image documentation recommends a subfolder. These paths belong to the <code>postgres:17</code> image; for another major version, read the image documentation first.</li>
<li><strong><code>pg_isready -h 127.0.0.1</code>.</strong> During first-time initialisation the image runs a temporary server that only listens on a local socket. Asking over TCP avoids a premature "ready".</li>
<li><strong>No port opened to the outside.</strong> To look at data use <code>kubectl port-forward</code> (a temporary tunnel from your machine into the cluster).</li>
</ul>
<p>A single-Pod PostgreSQL like this is fine for learning. It has no replication or automatic failover. Whether to run PostgreSQL in the cluster at all was discussed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>.</p>

<h3>5. Service by service: redis</h3>
<p>📄 <code>k8s/redis.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: redis
spec:
  selector: { app: redis }
  ports:
    - port: 6379
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: redisdata
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests: { storage: 1Gi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels: { app: redis }
  template:
    metadata:
      labels: { app: redis }
    spec:
      enableServiceLinks: false
      containers:
        - name: redis
          image: redis:7
          args: ["redis-server", "--appendonly", "yes"]
          ports:
            - containerPort: 6379
          readinessProbe:
            exec:
              command: ["redis-cli", "ping"]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 256Mi }
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: redisdata</code></pre>
<p>Compose says <code>command: ["redis-server", "--appendonly", "yes"]</code>. In Kubernetes that becomes <code>args</code>, not <code>command</code>. <code>strategy: Recreate</code> says: stop the old Pod before creating the new one, because two Redis processes must not write the same data folder. The price is a short interruption on each update. <code>ReadWriteOnce</code> restricts by node (machine), not by Pod, so it does not prevent this on its own.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying Compose <code>command</code> into Kubernetes <code>command</code>.</strong> Same word, different meaning. Compose <code>command</code> replaces the Dockerfile <code>CMD</code> (default arguments). Kubernetes <code>command</code> replaces <code>ENTRYPOINT</code> (the program that is run). With <code>labflow-mini</code>, <code>command: ["worker"]</code> makes the runtime look for a program called <code>worker</code>, which does not exist. With the <code>redis</code> image you silently skip the image's startup script. Remember: <strong>Compose <code>entrypoint</code> → <code>command</code>; Compose <code>command</code> → <code>args</code>.</strong></p></div>

<h3>6. Service by service: migrate becomes a Job</h3>
<p>Compose uses <code>restart: "no"</code> and <code>service_completed_successfully</code>. In Kubernetes, "run once and finish" is a Job (taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>). Put it in a Deployment and it is restarted after every successful exit.</p>
<p>📄 <code>k8s/migrate.yaml</code></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: migrate-v1
spec:
  backoffLimit: 4
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      initContainers:
        - name: wait-db
          image: postgres:17
          command: ["sh", "-c", "until pg_isready -h db -U app; do sleep 2; done"]
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
          env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
          volumeMounts:
            - name: sql
              mountPath: /sql
              readOnly: true
      volumes:
        - name: sql
          configMap:
            name: labflow-schema</code></pre>
<p><code>initContainers</code> (containers that finish before the main one starts) wait for <code>db</code> to accept connections. <code>migrate</code> is the only service declaring both <code>entrypoint</code> and <code>command</code>, so here you see the <code>command</code> + <code>args</code> pair used properly. A real Node project usually reuses the API image and runs <code>npx prisma migrate deploy</code>; we use <code>psql</code> so you can run it without installing packages.</p>
<p>The <code>-v1</code> suffix is deliberate. A Job's Pod template cannot be changed after creation. When <code>schema.sql</code> changes, Kustomize renames the ConfigMap, the Pod template changes with it, and applying over the old Job is rejected. Give each release a new Job name.</p>

<h3>7. Service by service: api</h3>
<p>📄 <code>k8s/api.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      enableServiceLinks: false
      containers:
        - name: api
          image: labflow-mini:1.0
          args: ["api"]
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef: { name: labflow-config }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
            - name: DATABASE_URL
              value: postgresql://app:$(DB_PASSWORD)@db:5432/app
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { cpu: 500m, memory: 256Mi }</code></pre>
<table><thead><tr><th>Compose</th><th>In the manifest above</th><th>What changed in meaning</th></tr></thead><tbody>
<tr><td><code>command: ["api"]</code></td><td><code>args: ["api"]</code></td><td>The image's <code>ENTRYPOINT</code> is kept.</td></tr>
<tr><td><code>DB_HOST</code>, <code>REDIS_HOST</code></td><td><code>envFrom</code> a ConfigMap</td><td>Names <code>db</code> and <code>redis</code> stay, so code is unchanged.</td></tr>
<tr><td><code>&#36;{DB_PASSWORD}</code></td><td>Secret + <code>$(DB_PASSWORD)</code></td><td>Compose substitutes on your machine; Kubernetes when creating the container.</td></tr>
<tr><td><code>healthcheck</code></td><td><code>readinessProbe</code> and <code>livenessProbe</code></td><td>Two separate questions.</td></tr>
<tr><td><code>cpus: "0.50"</code>, <code>memory: 256m</code></td><td><code>cpu: 500m</code>, <code>memory: 256Mi</code></td><td>The units are written very differently.</td></tr>
<tr><td>One copy</td><td><code>replicas: 2</code>, <code>maxUnavailable: 0</code></td><td>The new copy must be Ready before an old one stops.</td></tr>
</tbody></table>
<p>The readiness probe ("can you take customers?") calls <code>/readyz</code>, which checks Redis and the database. The liveness probe ("are you alive?") calls <code>/healthz</code>, which does <em>not</em> check dependencies. If liveness also asked the database, a slow database would restart every healthy API Pod. Review <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>. The requests and limits here are a starting point for learning; real systems measure and adjust.</p>

<h3>8. Service by service: worker and web</h3>
<p><code>worker</code> listens on no port, so it needs no Service. <code>web</code> is like <code>api</code> without secrets; <code>web.yaml</code> is in 📦.</p>
<p>📄 <code>k8s/worker.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
    spec:
      enableServiceLinks: false
      containers:
        - name: worker
          image: labflow-mini:1.0
          args: ["worker"]
          envFrom:
            - configMapRef: { name: labflow-config }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }</code></pre>
<p>Easy to miss with a Next.js frontend: <code>NEXT_PUBLIC_*</code> variables are baked into the bundle at <em>build</em> time. Putting them in a ConfigMap changes nothing in the browser. See <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-2-luc-dung-va-luc-chay">Deploy to VPS 4.2 — build time versus run time</a>.</p>

<h3>9. Service by service: the nginx proxy becomes an Ingress</h3>
<p>📄 <code>k8s/ingress.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
spec:
  ingressClassName: traefik
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service: { name: api, port: { number: 3000 } }
          - path: /
            pathType: Prefix
            backend:
              service: { name: web, port: { number: 3000 } }</code></pre>
<p>An Ingress takes over the doorman role of nginx, but only if the cluster has an Ingress controller (the program that enforces the rules). Setup is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>. The Ingress NGINX project stopped being maintained in March 2026, so the example uses the <code>traefik</code> class; the newer direction is the <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a>.</p>
<p><strong>The difference that often yields 404:</strong> in <code>nginx.conf</code>, <code>proxy_pass http://api:3000/;</code> (with the trailing <code>/</code>) strips the <code>/api/</code> prefix. An Ingress forwards the path unchanged; rewriting is a controller-specific feature. So <code>server.mjs</code> strips <code>/api</code> itself and works in both environments.</p>

<h3>10. Three silent things: variables, units, injected variables</h3>
<p>The next program reads <code>k8s/api.yaml</code> and applies three documented rules. It keeps: the order in which <code>$(NAME)</code> is resolved, the meaning of unit suffixes, the variable names a Service produces. It ignores: a real kubelet, <code>envFrom</code>, and most of the other variables a Service creates.</p>
<p>📄 <code>04-bien-va-don-vi.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { manifests, HERE } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: biến phụ thuộc, biến của Service, đơn vị bộ nhớ');

const UNIT = { '': 1, m: 0.001, k: 1e3, M: 1e6, G: 1e9, Ki: 1024, Mi: 1024 ** 2, Gi: 1024 ** 3 };
console.log('&#92;n1) Cùng con số 256, ba hậu tố:');
for (const q of ['256m', '256M', '256Mi']) {
  const [, n, u] = q.match(/^([0-9.]+)([A-Za-z]*)$/);
  console.log(&#96;  &#36;{q.padEnd(6)} = &#36;{Number(n) * UNIT[u]} byte&#96;);
}

const api = manifests(path.join(HERE, 'k8s')).find((d) =&gt; d.kind === 'Deployment' &amp;&amp; d.metadata.name === 'api');
const box = api.spec.template.spec.containers[0];

function resolve(list, secret = 'S3cret-demo') {
  const seen = {};
  for (const e of list) {
    const raw = e.valueFrom ? secret : e.value;
    seen[e.name] = raw.replace(/&#92;$&#92;((&#92;w+)&#92;)/g, (all, k) =&gt; seen[k] ?? all);
  }
  return seen;
}
console.log('&#92;n2) $(DB_PASSWORD) trong k8s/api.yaml (mật khẩu giả):');
console.log(&#96;  đúng thứ tự : &#36;{resolve(box.env).DATABASE_URL}&#96;);
console.log(&#96;  đảo thứ tự  : &#36;{resolve([...box.env].reverse()).DATABASE_URL}&#96;);
const dollar = [box.env[0], { name: 'DATABASE_URL', value: 'postgresql://app:&#36;{DB_PASSWORD}@db:5432/app' }];
console.log(&#96;  kiểu Compose: &#36;{resolve(dollar).DATABASE_URL}&#96;);

console.log('&#92;n3) Service tên "redis" đã có trước khi Pod được tạo (IP giả định):');
for (const links of [true, false]) {
  const injected = links ? { REDIS_SERVICE_HOST: '10.96.0.12', REDIS_PORT: 'tcp://10.96.0.12:6379' } : {};
  const value = injected.REDIS_PORT ?? '6379';
  console.log(&#96;  enableServiceLinks=&#36;{links}: app đọc REDIS_PORT ?? 6379 = "&#36;{value}" -&gt; Number() = &#36;{Number(value)}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/04-bien-va-don-vi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: biến phụ thuộc, biến của Service, đơn vị bộ nhớ

1) Cùng con số 256, ba hậu tố:
  256m   = 0.256 byte
  256M   = 256000000 byte
  256Mi  = 268435456 byte

2) $(DB_PASSWORD) trong k8s/api.yaml (mật khẩu giả):
  đúng thứ tự : postgresql://app:S3cret-demo@db:5432/app
  đảo thứ tự  : postgresql://app:$(DB_PASSWORD)@db:5432/app
  kiểu Compose: postgresql://app:&#36;{DB_PASSWORD}@db:5432/app

3) Service tên "redis" đã có trước khi Pod được tạo (IP giả định):
  enableServiceLinks=true: app đọc REDIS_PORT ?? 6379 = "tcp://10.96.0.12:6379" -&gt; Number() = NaN
  enableServiceLinks=false: app đọc REDIS_PORT ?? 6379 = "6379" -&gt; Number() = 6379</div>
<p><strong>Units.</strong> In Docker, <code>256m</code> is 256 mebibytes. In Kubernetes <code>m</code> means "one thousandth": <code>cpu: 500m</code> is half a CPU, while <code>memory: 256m</code> is less than one byte.</p>
<p>What happens next depends on whether you also declared a request (this lesson did not run either case on a cluster):</p>
<table><thead><tr><th>You write</th><th>What happens</th></tr></thead><tbody>
<tr><td>Only <code>limits.memory: 256m</code></td><td>The API server accepts it and <code>apply</code> looks successful. But the container cannot start because the limit is far too small; look for the reason under Events in <code>kubectl describe pod</code>.</td></tr>
<tr><td><code>requests.memory: 128Mi</code> with <code>limits.memory: 256m</code> (exactly the situation in practice step 2)</td><td><code>apply</code> is rejected immediately, because a request must not exceed its limit.</td></tr>
</tbody></table>
<p><strong>Dependent variables.</strong> <code>$(DB_PASSWORD)</code> is replaced only if that variable is declared <em>above</em>. In the wrong order the string stays as written, with no error. A password containing URL special characters (such as <code>@</code> or <code>/</code>) must be percent-encoded; generating it with <code>openssl rand -hex 24</code> avoids the issue.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — naming a Service <code>redis</code> while the app reads <code>REDIS_PORT</code>.</strong> By default every Pod receives variables describing the Services that already exist in its namespace (service links). A Service <code>redis</code> produces <code>REDIS_PORT=tcp://&lt;IP&gt;:6379</code>, not the number <code>6379</code>. Compose does nothing of the kind. It also depends on order: only Pods created <em>after</em> the Service get them, so the first run may work and a later restart may die. Avoid it with <code>enableServiceLinks: false</code> and declare the variables you need.</p></div>

<h3>11. Where did depends_on go?</h3>
<p>Kubernetes has no start-up ordering between Deployments. <code>apply</code> sends everything at nearly the same time. Replace <code>depends_on</code> with one of three mechanisms, according to intent:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Long-running app</span><span class="lz-t">Retry itself</span><span class="lz-d">Do not exit when a dependency is missing; readiness says not ready.</span></div>
<div class="lz-step"><span class="lz-k">One-off task</span><span class="lz-t">initContainer waits</span><span class="lz-d">As the migrate Job waits on <code>pg_isready</code>.</span></div>
<div class="lz-step"><span class="lz-k">Release order</span><span class="lz-t">Pipeline waits</span><span class="lz-d"><code>kubectl wait</code> for the Job, then update the app image.</span></div>
</div>
<p>Why is "exit and let Kubernetes restart me" a poor approach? This simulation computes the kubelet's growing delay (10, 20, 40 seconds…, capped at 300). It ignores image pulls and real jitter.</p>
<p>📄 <code>07-thu-tu-khoi-dong.mjs</code></p>
<pre><code class="language-javascript">console.log('MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/');

const DB_READY = Number(process.argv[2] ?? 35);
const RUN = 1;

console.log(&#96;Giả định: db nhận kết nối từ giây &#36;{DB_READY}; mỗi lần api chết mất &#36;{RUN} giây&#92;n&#96;);

console.log('A) api thoát ngay khi không thấy db');
let t = 0;
let delay = 0;
for (let n = 1; ; n++) {
  if (t &gt;= DB_READY) { console.log(&#96;  lần &#36;{n}: giây &#36;{t} -&gt; nối được, chạy tiếp&#96;); break; }
  console.log(&#96;  lần &#36;{n}: giây &#36;{t} -&gt; chết; chờ &#36;{delay} giây&#96;);
  t += RUN + delay;
  delay = delay === 0 ? 10 : Math.min(delay * 2, 300);
}

console.log('&#92;nB) api ở lại, readiness hỏi mỗi 5 giây');
let probe = 0;
while (probe &lt; DB_READY) probe += 5;
console.log(&#96;  0 lần khởi động lại; Ready ở giây &#36;{probe}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/07-thu-tu-khoi-dong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Giả định: db nhận kết nối từ giây 35; mỗi lần api chết mất 1 giây

A) api thoát ngay khi không thấy db
  lần 1: giây 0 -&gt; chết; chờ 0 giây
  lần 2: giây 1 -&gt; chết; chờ 10 giây
  lần 3: giây 12 -&gt; chết; chờ 20 giây
  lần 4: giây 33 -&gt; chết; chờ 40 giây
  lần 5: giây 74 -&gt; nối được, chạy tiếp

B) api ở lại, readiness hỏi mỗi 5 giây
  0 lần khởi động lại; Ready ở giây 35</div>
<p>With the same database ready at second 35, approach A waits until second 74 and leaves four restarts in the history. These numbers are computed from the assumptions printed at the top, not measured on a cluster.</p>

<h3>12. Run the real app: probes and graceful shutdown</h3>
<p>A manifest is only right if the app keeps its promises. <code>app/server.mjs</code> (in 📦) is a mini LabFlow with no external packages. <code>05-chay-app.mjs</code> really runs it on <code>127.0.0.1</code>, ports 19901–19903, against a fake Redis and a fake database.</p>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/05-chay-app.mjs</code></pre>
<p>One run on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">CHẠY THẬT app/server.mjs trên 127.0.0.1 (redis và db là bản giả)

1) api và worker khởi động
    | api listening on 19901
    | worker started
  GET /healthz       -&gt; 200 alive
  GET /readyz        -&gt; 200 ready
  POST /api/bookings -&gt; 201 booked
    | worker: notify B203

2) tắt db
  GET /readyz        -&gt; 503 dependency down: ECONNREFUSED
  GET /healthz       -&gt; 200 alive

3) gửi SIGTERM như khi Pod bị thay
    | api: SIGTERM, closing
  api thoát mã 0
    | worker stopped cleanly
  worker thoát mã 0

4) bị tiêm REDIS_PORT kiểu service link
    | FATAL REDIS_PORT="tcp://10.96.0.12:6379" is not a number
  api thoát mã 1</div>
<ul>
<li>Database off: <code>/readyz</code> returns 503, <code>/healthz</code> still 200. On a cluster, after several failed probes in a row the Pod leaves the Service but is not killed. The downside: every API copy asks the same database, so when it is down the <code>api</code> Service has no Pod left to send to. Many teams put into readiness only the dependencies without which no request can be answered at all.</li>
<li>On SIGTERM (the request to shut down) the app closes cleanly with exit code 0.</li>
<li>With a service-link style <code>REDIS_PORT</code> injected it dies at start-up. On a cluster that is CrashLoopBackOff.</li>
</ul>

<p><strong>Exit code 0 is still not enough when Pods are replaced.</strong> When a Pod is deleted, removing it from the Service runs <em>in parallel</em> with sending SIGTERM; one does not wait for the other. An app that calls <code>server.close()</code> at once, as <code>server.mjs</code> does, can refuse a few new requests that are still routed to it, even with <code>maxUnavailable: 0</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">At once: network side</span><span class="lz-v">The Pod is marked as no longer taking traffic; every node and the Ingress controller need a moment to catch up.</span></div>
<div class="lz-layer"><span class="lz-k">At once: container side</span><span class="lz-v">The kubelet runs <code>preStop</code> (if any), then sends SIGTERM; the app closes its port and exits.</span></div>
</div>
<p>The fix is to wait a few seconds before closing: add <code>lifecycle: { preStop: { sleep: { seconds: 5 } } }</code> to the container (this needs a cluster version that supports the <code>sleep</code> action; check the documentation for the exact version you use), or delay <code>server.close()</code> in the app. The wait plus the shutdown must fit inside <code>terminationGracePeriodSeconds</code> (30 seconds by default); past that the process is killed with SIGKILL. The lesson's <code>api.yaml</code> does not have this line yet; 5 seconds is a starting point, not a measured value.</p>

<h3>13. Build the manifests, then deploy to the cluster</h3>
<p>The Secret does <em>not</em> live in the repository. The one below only shows its shape, with a fake password. <code>Y2hpLWRlLWhvYw==</code> is base64 and anyone can decode it (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>). Kustomize assembles the files and appends a hash to ConfigMap names (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">lesson 4.4</a>).</p>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/06-dung-manifest.mjs
node chay/k8s-11-1-chuyen-doi/03-soat.mjs</code></pre>
<div class="out">$ kubectl create secret generic labflow-secret --from-literal=DB_PASSWORD=chi-de-hoc --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: Y2hpLWRlLWhvYw==
kind: Secret
metadata:
  name: labflow-secret
  namespace: labflow

$ kubectl kustomize k8s/   (đọc lại bằng js-yaml)
  Namespace              labflow
  ConfigMap              labflow-config-t9btd9k2m5
  ConfigMap              labflow-schema-m96h998tgt
  Service                api
  Service                db
  Service                redis
  Service                web
  PersistentVolumeClaim  redisdata
  Deployment             api
  Deployment             redis
  Deployment             web
  Deployment             worker
  StatefulSet            db
  Job                    migrate-v1
  Ingress                labflow
  tổng: 15 đối tượng</div>
<div class="out">Soát k8s/ : 15 đối tượng, 0 chỗ phải sửa</div>
<p>Now your kind cluster. Run these from <code>chay/k8s-11-1-chuyen-doi/</code>:</p>
<pre><code class="language-bash">docker build -t labflow-mini:1.0 app/
kind load docker-image labflow-mini:1.0 --name labflow

kubectl config current-context
kubectl apply -f k8s/namespace.yaml
kubectl -n labflow create secret generic labflow-secret &#92;
  --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
kubectl apply -k k8s/

kubectl -n labflow rollout status statefulset/db --timeout=180s
kubectl -n labflow wait --for=condition=complete job/migrate-v1 --timeout=180s
kubectl -n labflow rollout status deployment/api --timeout=180s
kubectl -n labflow get pods,svc,pvc
kubectl -n labflow logs job/migrate-v1

kubectl -n labflow port-forward svc/api 8080:3000</code></pre>
<p>Open a second terminal:</p>
<pre><code class="language-bash">curl -i http://localhost:8080/readyz
curl -i -X POST "http://localhost:8080/bookings?room=B203"
kubectl -n labflow logs deployment/worker --tail=5</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the current context is <code>kind-labflow</code>; the db and redis PVCs are Bound; Pod <code>db-0</code> and the redis, api, web and worker Pods are Running with all containers READY; the <code>migrate-v1</code> Pod is Completed and its log contains <code>CREATE TABLE</code>; <code>/readyz</code> returns 200; the worker log mentions room B203. The Ingress has no address without a controller, which does not affect port-forward. <code>CreateContainerConfigError</code> usually means a missing Secret or wrong key; <code>ErrImagePull</code> usually means you forgot <code>kind load</code>. <strong>Done when:</strong> booking through the API returns 201 and the worker logs that same room.</p></div>

<div class="callout warn"><p><strong><code>kubectl apply -k k8s/</code> is a shortcut for a first install on a learning cluster.</strong> It sends everything at once: api, web and the Ingress go up before the migrate Job has finished. The <code>wait</code> commands that follow only watch; they do not hold the app back. And <code>/readyz</code> only tries to connect to db without checking tables, so api can be Ready while the <code>booking</code> table does not exist yet. A real app reading that table at that moment would fail.</p></div>
<p>For production, keep the five-step order of section 1: apply one group at a time, <code>kubectl wait</code> for the Job, and only then apply the app. The block below only shows the shape of such a pipeline. This lesson does <em>not</em> ship those <code>deploy/</code> folders and has not run it. To use it, split <code>k8s/</code> into four folders yourself, each with its own <code>kustomization.yaml</code> setting <code>namespace: labflow</code>; <code>labflow-schema</code> goes with the migrate group and <code>labflow-config</code> with the app group. Namespace and Secret are still created first, as above.</p>
<pre><code class="language-bash">set -euo pipefail
<span class="tok-comment"># Group 1: db and redis, wait until ready</span>
kubectl apply -k deploy/1-data/
kubectl -n labflow rollout status statefulset/db --timeout=180s
kubectl -n labflow rollout status deployment/redis --timeout=180s
<span class="tok-comment"># Group 2: migrate; if the Job does not complete, the script stops here</span>
kubectl apply -k deploy/2-migrate/
kubectl -n labflow wait --for=condition=complete job/migrate-v1 --timeout=180s
<span class="tok-comment"># Group 3: api, worker, web</span>
kubectl apply -k deploy/3-app/
kubectl -n labflow rollout status deployment/api --timeout=180s
kubectl -n labflow rollout status deployment/web --timeout=180s
kubectl -n labflow rollout status deployment/worker --timeout=180s
<span class="tok-comment"># Group 4: open the door last</span>
kubectl apply -k deploy/4-ingress/</code></pre>

<h3>14. Existing data does not follow by itself</h3>
<p>A new PVC is an <em>empty</em> disk. The Compose volume <code>pgdata</code> stays on the old machine. The easiest approach to understand is dump and restore, with writes stopped on both sides. Rehearse it like this. From the lesson folder, the first commands start the old Compose stack with sample data (port 80 must be free):</p>
<p><strong>Redis holds data too.</strong> The <code>redisdata</code> volume keeps the <code>notify</code> queue, and the new PVC on the cluster is empty as well. Stopping <code>api</code> and <code>worker</code> together can leave unsent notifications behind, and they will not reach the cluster. So cut over in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Stop api</span><span class="lz-d">Nobody pushes new work into the queue any more.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Let the worker finish</span><span class="lz-d"><code>LLEN notify</code> (the queue length) returns 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Stop the worker</span><span class="lz-d">This worker finishes its current loop before exiting.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Dump PostgreSQL</span><span class="lz-d">Nothing is writing now.</span></div>
</div>
<p>This worker takes one job every 2 seconds, so a backlog of 30 needs about a minute; count that in your downtime. If the wait loop never ends, press Ctrl+C and check <code>docker compose logs worker</code>: a dead worker will not drain anything.</p>
<p>This only takes care of the queue. Other data in Redis (login sessions or scheduled jobs, if your system has them) does not drain away like that: either move the Redis data files onto the new disk, or decide to drop that data and write the decision into the migration plan. This lesson neither explains nor has tried copying the files. If you do it yourself, note that with <code>appendonly</code> on, Redis loads from the AOF (append-only log) files, so copying <code>dump.rdb</code> alone is not enough.</p>
<pre><code class="language-bash">echo "DB_PASSWORD=chi-de-hoc" &gt; .env
docker compose up -d --build
docker compose exec db psql -U app -d app -c "INSERT INTO booking(room) VALUES ('A101');"
docker compose exec db psql -U app -d app -c "SELECT count(*) FROM booking;"

<span class="tok-comment"># Stop accepting new work</span>
docker compose stop api
<span class="tok-comment"># Wait for the worker to drain the queue: LLEN must return 0</span>
until [ "$(docker compose exec -T redis redis-cli LLEN notify)" = "0" ]; do sleep 2; done
<span class="tok-comment"># The queue is empty, only now stop the worker</span>
docker compose stop worker
<span class="tok-comment"># Dump the PostgreSQL data</span>
docker compose exec -T db pg_dump -U app -Fc app &gt; labflow.dump

kubectl -n labflow scale deployment api worker --replicas=0
kubectl -n labflow exec -i db-0 -- &#92;
  pg_restore -U app -d app --clean --if-exists --no-owner &lt; labflow.dump
kubectl -n labflow exec db-0 -- psql -U app -d app -c "SELECT count(*) FROM booking;"
kubectl -n labflow scale deployment api --replicas=2
kubectl -n labflow scale deployment worker --replicas=1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>LLEN notify</code> on the Compose side returning 0 before the worker is stopped, a non-empty <code>labflow.dump</code>, <code>pg_restore</code> finishing without errors, and a <code>booking</code> row count equal to the count on the Compose side. <strong>Done when:</strong> the two numbers match and the API returns 200 on <code>/readyz</code> again.</p></div>
<div class="callout danger"><p>Do not run <code>docker compose down -v</code> until the new setup is verified and you have a backup: <code>-v</code> deletes volumes. On the cluster, deleting the namespace deletes the PVCs too, and with kind's default StorageClass the data on those disks goes with them. The dump file contains user data: never commit it, delete it afterwards.</p></div>

<h3>15. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubectl + Kustomize</span><span class="lz-t">Assemble on your machine</span><span class="lz-d">Each object is sent to the API server (the cluster's front door).</span></div>
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">Validate and store</span><span class="lz-d">etcd keeps the desired state.</span></div>
<div class="lz-step"><span class="lz-k">controllers</span><span class="lz-t">Create Pods and PVCs</span><span class="lz-d">Deployment, StatefulSet and Job each have their own.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Pick a node</span><span class="lz-d">Based on the requests you declared.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Run containers, run probes</span><span class="lz-d">Reads Secret and ConfigMap, expands <code>$(…)</code>, injects variables.</span></div>
<div class="lz-step"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-t">Call each other by name</span><span class="lz-d"><code>db</code>, <code>redis</code>, <code>api</code> resolve inside the namespace.</span></div>
</div>
<p>The path of a request after the move:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Browser</span><span class="lz-v">Calls <code>labflow.test/api/bookings</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Ingress controller</span><span class="lz-v">Replaces the <code>proxy</code> container; <code>/api</code> goes to Service <code>api</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Service api</span><span class="lz-v">Sends only to Ready Pods.</span></div>
<div class="lz-layer"><span class="lz-k">api Pod</span><span class="lz-v">Pushes work into <code>redis</code>.</span></div>
<div class="lz-layer"><span class="lz-k">worker Pod</span><span class="lz-v">Takes it out and sends the notification.</span></div>
</div>

<h3>16. What if…, and the attacker's view</h3>
<ul>
<li><strong>What if api is applied before the Secret exists?</strong> The container is not created until the Secret appears. Nothing is lost, but the rollout stalls.</li>
<li><strong>What if the new api needs a new column and the Job has not finished?</strong> New code runs against old tables and fails. The pipeline must wait for the Job, and table changes must suit both old and new code.</li>
<li><strong>What if you delete Pod <code>db-0</code>?</strong> The StatefulSet recreates <code>db-0</code> and reattaches the same PVC. That is not a backup: if data was deleted by mistake, the disk holds the deletion.</li>
<li><strong>What does an attacker look for?</strong> A database port open to the Internet (one line <code>ports: "5432:5432"</code> is enough, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">how Docker goes around your firewall</a>) and passwords in Git. Defence: db and redis get internal Services only; create Secrets outside the repository; read every generated file before committing. Inside the cluster any Pod can reach <code>db</code> by default; restrict that with a <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>. The Redis in this lesson has no password yet either.</li>
</ul>
<p>This conversion is not production ready: no hardening (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security</a>), no scheduled backups, no TLS on the Ingress.</p>

<h3>17. For cuongthai.com: should it move?</h3>
<div class="note-ct"><p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS with 6 GB of RAM. On 18 August 2026 a backend image built from the wrong Dockerfile was swapped in, restarted endlessly, and the API returned 502 for about seven minutes. With a Deployment using <code>maxUnavailable: 0</code> and a readiness probe, Pods of the broken image never become Ready, so the old Pods keep serving. But on 2 July 2026 production ran a half-built version missing the <code>/api/v1/gifs</code> route: a <code>/readyz</code> probe would <em>not</em> catch that, a smoke test is still needed. And on 3 July 2026 two deploy processes raced and the schema lagged behind the new image: <code>kubectl apply</code> is not a lock either, you still own the migration order.</p></div>
<p>One VPS is still enough when one machine handles the load, downtime on machine failure is acceptable, and one person operates it. The inventory from this lesson already helps on Compose: separate secrets, separate liveness from readiness, retry in the app, shut down gracefully. Move to Kubernetes only when you truly need several machines, healing across machines, or your company already runs a cluster.</p>

<h3>How it is done at work</h3>
<ul>
<li>Move one service at a time, keep the old system running, and have a way back before shifting traffic.</li>
<li>Manifests live in Git and are reviewed like code. Converter output is a draft, not something to commit as is.</li>
<li>Dev, staging and prod use separate namespaces or clusters, differing through overlays or values (<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-2-helm-chart">lesson 11.2</a>).</li>
<li>No manual <code>apply</code> to production; CI or GitOps does it (<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">lesson 11.3</a>). Developers often have read-only access to production.</li>
<li>The database is often kept in a managed service outside the cluster; stateless parts move first.</li>
<li>Runbooks for CrashLoopBackOff and OOMKilled exist before moving day.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "What is Compose <code>command</code> in Kubernetes?"</strong> Sample answer: "It is <code>args</code>, because it replaces <code>CMD</code>. Kubernetes <code>command</code> replaces <code>ENTRYPOINT</code>." Follow-up: "Why does mixing them up fail?" The runtime treats the first argument as the program name. Common mistake: saying the two <code>command</code> keys are the same.</p>
<p><strong>Fresher — "After Kompose, can you just apply?"</strong> Sample answer: "It is a draft. I review Services, secrets, workload kinds, probes, disks and resources." Follow-up: "Why can't the tool do that?" Those are intentions, not written in the Compose file. Common mistake: assuming valid YAML means a correct system.</p>
<p><strong>1–2 years — "Without <code>depends_on</code>, how does api wait for the database?"</strong> Sample answer: "The app retries and readiness reports not ready; one-off tasks use an initContainer; release order belongs to the pipeline." Follow-up: "Why not let it crash and restart?" Growing delays slow recovery and fill logs with false errors. Common mistake: adding <code>sleep 30</code>.</p>
<p><strong>3+ years — "How would you move a Compose system with data to Kubernetes?"</strong> Sample answer: "Inventory, move stateless parts first, decide about the database separately; rehearse the data move and time the write freeze; shift traffic last and keep the old system for rollback." Follow-up: "Why is rollback hard once the new side has taken writes?" The new data exists only there; you need a way to bring it back. Common mistake: talking only about YAML and forgetting data.</p>

<h3>📦 The remaining files</h3>
<p>Place them next to <code>compose.yaml</code> at the same paths: <code>nginx.conf</code>, <code>app/</code>, <code>k8s/</code>, and the <code>.mjs</code> files.</p>
<p><code>nginx.conf</code>, <code>app/Dockerfile</code>, <code>app/server.mjs</code>:</p>
<p>📄 <code>nginx.conf</code></p>
<pre><code class="language-text">server {
  listen 80;
  location /api/ { proxy_pass http://api:3000/; }
  location /     { proxy_pass http://web:3000; }
}</code></pre>
<p>📄 <code>app/Dockerfile</code></p>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
USER node
ENTRYPOINT ["node", "server.mjs"]
CMD ["api"]</code></pre>
<p>📄 <code>app/server.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';
import net from 'node:net';

const role = process.argv[2] ?? 'api';
const env = process.env;

function port(name, fallback) {
  const raw = env[name] ?? String(fallback);
  const n = Number(raw);
  if (!Number.isInteger(n)) {
    console.error(&#96;FATAL &#36;{name}="&#36;{raw}" is not a number&#96;);
    process.exit(1);
  }
  return n;
}

const PORT = port('PORT', 3000);
const redis = { host: env.REDIS_HOST ?? 'redis', port: port('REDIS_PORT', 6379) };
const db = { host: env.DB_HOST ?? 'db', port: port('DB_PORT', 5432) };

function talk(target, payload) {
  return new Promise((resolve, reject) =&gt; {
    const s = net.connect(target);
    s.setTimeout(800, () =&gt; s.destroy(new Error('timeout')));
    s.once('error', reject);
    s.once('connect', () =&gt; {
      if (!payload) { s.end(); return resolve(''); }
      s.write(payload);
      s.once('data', (d) =&gt; { s.end(); resolve(d.toString()); });
    });
  });
}

const resp = (...a) =&gt; &#96;*&#36;{a.length}&#92;r&#92;n&#96; + a.map((x) =&gt; &#96;$&#36;{Buffer.byteLength(x)}&#92;r&#92;n&#36;{x}&#92;r&#92;n&#96;).join('');

if (role === 'worker') {
  let stop = false;
  process.on('SIGTERM', () =&gt; { stop = true; });
  console.log('worker started');
  while (!stop) {
    try {
      const r = await talk(redis, resp('LPOP', 'notify'));
      if (!r.startsWith('$-1')) console.log(&#96;worker: notify &#36;{r.split('&#92;r&#92;n')[1]}&#96;);
    } catch (e) {
      console.log(&#96;worker: redis unavailable (&#36;{e.code ?? e.message})&#96;);
    }
    await new Promise((r) =&gt; setTimeout(r, Number(env.POLL_MS ?? 2000)));
  }
  console.log('worker stopped cleanly');
} else {
  const server = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://x');
    const path = url.pathname.replace(/^&#92;/api(?=&#92;/|$)/, '') || '/';
    const send = (code, body) =&gt; { res.writeHead(code, { connection: 'close' }); res.end(body + '&#92;n'); };
    if (path === '/healthz') return send(200, 'alive');
    if (role === 'web') return send(200, path === '/readyz' ? 'ready' : 'LabFlow web');
    try {
      if (path === '/readyz') {
        await talk(redis, resp('PING'));
        await talk(db);
        return send(200, 'ready');
      }
      if (path === '/bookings' &amp;&amp; req.method === 'POST') {
        await talk(redis, resp('RPUSH', 'notify', url.searchParams.get('room') ?? 'A1'));
        return send(201, 'booked');
      }
      send(404, 'not found');
    } catch (e) {
      send(503, &#96;dependency down: &#36;{e.code ?? e.message}&#96;);
    }
  });
  server.listen(PORT, () =&gt; console.log(&#96;&#36;{role} listening on &#36;{PORT}&#96;));
  process.on('SIGTERM', () =&gt; {
    console.log(&#96;&#36;{role}: SIGTERM, closing&#96;);
    server.close(() =&gt; process.exit(0));
  });
}</code></pre>
<p><code>k8s/namespace.yaml</code>, <code>k8s/web.yaml</code>, <code>k8s/schema.sql</code>, <code>k8s/kustomization.yaml</code>:</p>
<p>📄 <code>k8s/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow</code></pre>
<p>📄 <code>k8s/web.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      enableServiceLinks: false
      containers:
        - name: web
          image: labflow-mini:1.0
          args: ["web"]
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }</code></pre>
<p>📄 <code>k8s/schema.sql</code></p>
<pre><code class="language-sql">CREATE TABLE IF NOT EXISTS booking (
  id   serial PRIMARY KEY,
  room text NOT NULL,
  at   timestamptz NOT NULL DEFAULT now()
);</code></pre>
<p>📄 <code>k8s/kustomization.yaml</code></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow
resources:
  - namespace.yaml
  - db.yaml
  - redis.yaml
  - migrate.yaml
  - api.yaml
  - worker.yaml
  - web.yaml
  - ingress.yaml
configMapGenerator:
  - name: labflow-config
    literals:
      - DB_HOST=db
      - REDIS_HOST=redis
  - name: labflow-schema
    files:
      - schema.sql</code></pre>
<p><code>lib.mjs</code>, <code>02-dich-may-moc.mjs</code>, <code>05-chay-app.mjs</code>, <code>06-dung-manifest.mjs</code>:</p>
<p>📄 <code>lib.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

export const HERE = path.dirname(new URL(import.meta.url).pathname);
export const read = (f) =&gt; fs.readFileSync(path.join(HERE, f), 'utf8');
export const compose = () =&gt; yaml.load(read('compose.yaml'));

export function manifests(dir) {
  if (fs.existsSync(path.join(dir, 'kustomization.yaml'))) {
    const out = execFileSync('kubectl', ['kustomize', dir], {
      encoding: 'utf8',
      env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
    });
    return yaml.loadAll(out).filter(Boolean);
  }
  return fs.readdirSync(dir)
    .filter((f) =&gt; /&#92;.ya?ml$/.test(f))
    .sort()
    .flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(path.join(dir, f), 'utf8')))
    .filter(Boolean)
    .flatMap((d) =&gt; (d.kind === 'List' ? d.items : [d]));
}</code></pre>
<p>📄 <code>02-dich-may-moc.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { compose, HERE } from './lib.mjs';

const out = path.join(HERE, 'naive');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);

console.log('Bản dịch MÁY MÓC 1:1 tự viết cho bài này (đây KHÔNG phải Kompose)');
for (const [name, s] of Object.entries(compose().services)) {
  const container = { name, image: s.image };
  if (s.command) container.command = s.command;
  if (s.environment) container.env = Object.entries(s.environment).map(([k, v]) =&gt; ({ name: k, value: String(v) }));
  const memory = s.deploy?.resources?.limits?.memory;
  if (memory) container.resources = { limits: { memory } };

  const named = (s.volumes ?? []).map((v) =&gt; v.split(':')).filter(([src]) =&gt; !src.startsWith('.'));
  if (named.length) container.volumeMounts = named.map(([src, dst]) =&gt; ({ name: src, mountPath: dst }));
  const docs = [{
    apiVersion: 'apps/v1', kind: 'Deployment', metadata: { name },
    spec: {
      selector: { matchLabels: { app: name } },
      template: {
        metadata: { labels: { app: name } },
        spec: {
          containers: [container],
          ...(named.length &amp;&amp; { volumes: named.map(([src]) =&gt; ({ name: src, persistentVolumeClaim: { claimName: src } })) }),
        },
      },
    },
  }];
  for (const [src] of named) docs.push({
    apiVersion: 'v1', kind: 'PersistentVolumeClaim', metadata: { name: src },
    spec: { accessModes: ['ReadWriteOnce'], resources: { requests: { storage: '1Gi' } } },
  });
  if (s.ports) docs.push({
    apiVersion: 'v1', kind: 'Service', metadata: { name },
    spec: { selector: { app: name }, ports: s.ports.map((p) =&gt; ({ port: Number(p.split(':').at(-1)) })) },
  });
  fs.writeFileSync(path.join(out, &#96;&#36;{name}.yaml&#96;), docs.map((d) =&gt; yaml.dump(d)).join('---&#92;n'));
  console.log(&#96;  &#36;{name.padEnd(8)} -&gt; &#36;{docs.map((d) =&gt; d.kind).join(' + ')}&#96;);
}</code></pre>
<p>📄 <code>05-chay-app.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { HERE } from './lib.mjs';

const APP = path.join(HERE, 'app/server.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const queue = [];

const fakeRedis = net.createServer((s) =&gt; s.on('data', (d) =&gt; {
  const p = d.toString().split('&#92;r&#92;n');
  if (p[2] === 'PING') s.write('+PONG&#92;r&#92;n');
  if (p[2] === 'RPUSH') { queue.push(p[6]); s.write(&#96;:&#36;{queue.length}&#92;r&#92;n&#96;); }
  if (p[2] === 'LPOP') { const v = queue.shift(); s.write(v ? &#96;$&#36;{v.length}&#92;r&#92;n&#36;{v}&#92;r&#92;n&#96; : '$-1&#92;r&#92;n'); }
}));
const fakeDb = net.createServer((s) =&gt; s.on('error', () =&gt; {}));

const env = { PATH: process.env.PATH, PORT: '19901', REDIS_HOST: '127.0.0.1', REDIS_PORT: '19902', DB_HOST: '127.0.0.1', DB_PORT: '19903', POLL_MS: '100' };
const children = [];
function run(role, extra = {}) {
  const child = spawn(process.execPath, [APP, role], { env: { ...env, ...extra } });
  child.stdout.on('data', (d) =&gt; process.stdout.write(&#96;    | &#36;{d}&#96;));
  child.stderr.on('data', (d) =&gt; process.stdout.write(&#96;    | &#36;{d}&#96;));
  child.done = new Promise((r) =&gt; child.once('exit', (code, signal) =&gt; r(code ?? signal)));
  children.push(child);
  return child;
}
const call = (p, method = 'GET') =&gt; new Promise((resolve, reject) =&gt; {
  const req = http.request({ host: '127.0.0.1', port: 19901, path: p, method, agent: false }, (res) =&gt; {
    let body = '';
    res.on('data', (d) =&gt; { body += d; });
    res.on('end', () =&gt; resolve(&#96;&#36;{res.statusCode} &#36;{body.trim()}&#96;));
  });
  req.on('error', reject);
  req.end();
});

const guard = setTimeout(() =&gt; process.exit(2), 15000);
try {
  await new Promise((r) =&gt; fakeRedis.listen(19902, '127.0.0.1', r));
  await new Promise((r) =&gt; fakeDb.listen(19903, '127.0.0.1', r));
  console.log('CHẠY THẬT app/server.mjs trên 127.0.0.1 (redis và db là bản giả)');

  console.log('&#92;n1) api và worker khởi động');
  const api = run('api');
  const worker = run('worker');
  await sleep(500);
  console.log(&#96;  GET /healthz       -&gt; &#36;{await call('/healthz')}&#96;);
  console.log(&#96;  GET /readyz        -&gt; &#36;{await call('/readyz')}&#96;);
  console.log(&#96;  POST /api/bookings -&gt; &#36;{await call('/api/bookings?room=B203', 'POST')}&#96;);
  await sleep(400);

  console.log('&#92;n2) tắt db');
  await new Promise((r) =&gt; fakeDb.close(r));
  console.log(&#96;  GET /readyz        -&gt; &#36;{await call('/readyz')}&#96;);
  console.log(&#96;  GET /healthz       -&gt; &#36;{await call('/healthz')}&#96;);

  console.log('&#92;n3) gửi SIGTERM như khi Pod bị thay');
  api.kill('SIGTERM');
  console.log(&#96;  api thoát mã &#36;{await api.done}&#96;);
  worker.kill('SIGTERM');
  console.log(&#96;  worker thoát mã &#36;{await worker.done}&#96;);

  console.log('&#92;n4) bị tiêm REDIS_PORT kiểu service link');
  const bad = run('api', { REDIS_PORT: 'tcp://10.96.0.12:6379' });
  console.log(&#96;  api thoát mã &#36;{await bad.done}&#96;);
} finally {
  for (const child of children) child.kill('SIGKILL');
  fakeRedis.close();
  fakeDb.close();
  clearTimeout(guard);
}</code></pre>
<p>📄 <code>06-dung-manifest.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { manifests, HERE } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
console.log('$ kubectl create secret generic labflow-secret --from-literal=DB_PASSWORD=chi-de-hoc --dry-run=client -o yaml');
process.stdout.write(execFileSync('kubectl', ['create', 'secret', 'generic', 'labflow-secret', '-n', 'labflow',
  '--from-literal=DB_PASSWORD=chi-de-hoc', '--dry-run=client', '-o', 'yaml'], { encoding: 'utf8', env }));

console.log('&#92;n$ kubectl kustomize k8s/   (đọc lại bằng js-yaml)');
const docs = manifests(path.join(HERE, 'k8s'));
for (const d of docs) console.log(&#96;  &#36;{d.kind.padEnd(22)} &#36;{d.metadata.name}&#96;);
console.log(&#96;  tổng: &#36;{docs.length} đối tượng&#96;);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-dich-may-moc.mjs</code>, then <code>03-soat.mjs</code> on <code>naive/</code>. Pick three lines and explain the consequence of each.</li>
<li>In <code>k8s/api.yaml</code> change <code>args: ["api"]</code> to <code>command: ["api"]</code> and the limit <code>256Mi</code> to <code>256m</code>. Run <code>03-soat.mjs</code>, read the result, then restore the file.</li>
<li>Run <code>07-thu-tu-khoi-dong.mjs 5</code> and <code>07-thu-tu-khoi-dong.mjs 100</code>. Compare approaches A and B.</li>
<li>On your kind cluster: deploy LabFlow as in section 13, book a room, delete Pod <code>db-0</code> and count the rows of <code>booking</code> again. (This lesson's API only pushes to the queue, so insert one row before deleting: <code>kubectl -n labflow exec db-0 -- psql -U app -d app -c "INSERT INTO booking(room) VALUES ('B203');"</code>)</li>
</ol><p><strong>Done when:</strong> step 2 reports exactly 2 findings (<code>ĐƠN VỊ</code>, the unit, and <code>LỆNH</code>, the command) and 0 after restoring; in step 3 approach A connects at seconds 12 and 155 while B is Ready at 5 and 100; in step 4 your row is still there after <code>db-0</code> is recreated.</p></div>
<p>Steps 2 and 3 as tried on the authoring machine (step 2 ran on a copy of <code>k8s/</code>, hence the different folder name):</p>
<div class="out">Soát _ban-sao/ : 15 đối tượng, 2 chỗ phải sửa
  [ĐƠN VỊ] api: memory "256m" là mili-byte, không phải mebibyte
  [LỆNH] api: command của Compose phải thành args, không phải command</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Giả định: db nhận kết nối từ giây 5; mỗi lần api chết mất 1 giây

A) api thoát ngay khi không thấy db
  lần 1: giây 0 -&gt; chết; chờ 0 giây
  lần 2: giây 1 -&gt; chết; chờ 10 giây
  lần 3: giây 12 -&gt; nối được, chạy tiếp

B) api ở lại, readiness hỏi mỗi 5 giây
  0 lần khởi động lại; Ready ở giây 5</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Giả định: db nhận kết nối từ giây 100; mỗi lần api chết mất 1 giây

A) api thoát ngay khi không thấy db
  lần 1: giây 0 -&gt; chết; chờ 0 giây
  lần 2: giây 1 -&gt; chết; chờ 10 giây
  lần 3: giây 12 -&gt; chết; chờ 20 giây
  lần 4: giây 33 -&gt; chết; chờ 40 giây
  lần 5: giây 74 -&gt; chết; chờ 80 giây
  lần 6: giây 155 -&gt; nối được, chạy tiếp

B) api ở lại, readiness hỏi mỗi 5 giây
  0 lần khởi động lại; Ready ở giây 100</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Manifest</span><span class="v">YAML describing an object you want the cluster to keep.</span></div>
<div class="kv"><span class="k">Kompose</span><span class="v">Turns a Compose file into draft manifests.</span></div>
<div class="kv"><span class="k">command / args</span><span class="v">Replace the image's ENTRYPOINT / CMD.</span></div>
<div class="kv"><span class="k">Service link</span><span class="v">Environment variables generated for each existing Service.</span></div>
<div class="kv"><span class="k">initContainer</span><span class="v">Finishes before the main container starts.</span></div>
<div class="kv"><span class="k">Recreate</span><span class="v">Update strategy that does not overlap old and new during a rollout.</span></div>
<div class="kv"><span class="k">Job</span><span class="v">Runs until it succeeds, then stops.</span></div>
<div class="kv"><span class="k">Dump / restore</span><span class="v">How data moves onto a new disk.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Take stock of the Compose file first; <code>depends_on</code> and <code>build</code> have no counterpart.</li>
<li>Compose <code>command</code> becomes <code>args</code>; <code>entrypoint</code> becomes <code>command</code>.</li>
<li>Write memory in <code>Mi</code>, never copy <code>256m</code>; remember <code>enableServiceLinks: false</code>.</li>
<li>Long-running means Deployment, data means thinking about disks, one-off means Job.</li>
<li>A converter gives a draft; the intent is yours to write.</li>
<li>Data does not travel with manifests: dump, restore, count again.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/translate-compose-kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Translate a Docker Compose File</span><span class="lc-sub">The official guide to using Kompose.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/inject-data-application/define-command-argument-container/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Command and arguments for a container</span><span class="lc-sub">The mapping to ENTRYPOINT and CMD.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📞</span>
  <span class="lc-body"><span class="lc-title">Service</span><span class="lc-sub">Read the sections on environment variables and headless Services.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource management for containers</span><span class="lc-sub">CPU and memory units.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Dự án cuối khoá</span>
<h2>Chuyển Compose sang Kubernetes là viết lại ý định của từng service, không phải đổi cú pháp</h2>
<p class="lead">Bài này lấy trọn file Compose bảy service của LabFlow (app đặt phòng lab) và chuyển từng service thành manifest (tệp YAML khai báo thứ bạn muốn cụm chạy). Học xong, bạn kiểm kê được một file Compose, soát được bản dịch tự động, và biết những chỗ nào máy không thể đoán thay bạn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a>: bảng đối chiếu khái niệm, và một lần chạy Kompose thật trên hai service cho thấy ba lỗ hổng (ảnh cục bộ không kéo được, service không khai <code>ports</code> thì không có Service, <code>depends_on</code> biến mất). Còn <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> đã dạy <code>depends_on</code> và <code>healthcheck</code>. Bài này không giảng lại, mà đi hết một hệ thống thật: bí mật, ổ đĩa, migration, đơn vị bộ nhớ, biến bị tiêm, dữ liệu cũ.</p></div>
<p>Bạn cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> cho phần gõ lệnh. Các chương trình Node (Node 22 trở lên, <code>npm install js-yaml@4</code> ở thư mục gốc, có <code>kubectl</code>) chạy được khi chưa có cụm. Chép tệp trong bài và trong mục 📦 vào <code>chay/k8s-11-1-chuyen-doi/</code> đúng tên, rồi chạy lệnh từ thư mục gốc. Dòng 📄 ngay trên mỗi khối mã cho biết đường dẫn lưu tệp, tính từ <code>chay/k8s-11-1-chuyen-doi/</code> (ví dụ <code>k8s/db.yaml</code>).</p>

<h3>1. Chuyển nhà, không phải photo giấy tờ</h3>
<p>Docker Compose giống một quán ăn một mặt bằng: mọi người đứng chung một bếp, gọi nhau bằng tên, ai vào ca trước ai bạn tự dặn. Kubernetes là cả chuỗi quán có ban quản lý. Bạn không bê tờ dặn dò dán tường sang được. Bạn phải viết lại thành hợp đồng: bộ phận nào luôn cần mấy người, số tổng đài nào, tủ đồ nào, chìa khoá két ai giữ.</p>
<p>Một file Compose gói nhiều ý định vào vài dòng. Kubernetes tách mỗi ý định thành một đối tượng riêng. Vài từ cần trước: <strong>Pod</strong> là đơn vị chạy nhỏ nhất (một hay vài container đi cùng nhau); <strong>ConfigMap</strong> giữ cấu hình thường; <strong>Secret</strong> giữ bí mật. Đây là đích đến của LabFlow trong namespace (không gian tên, ngăn riêng trong cụm) <code>labflow</code>:</p>
<table><thead><tr><th>Service Compose</th><th>Việc thật nó làm</th><th>Đối tượng Kubernetes</th></tr></thead><tbody>
<tr><td><code>proxy</code> (nginx)</td><td>Cửa vào, chia đường dẫn</td><td>Ingress (luật định tuyến HTTP) + controller; không còn Deployment riêng</td></tr>
<tr><td><code>web</code></td><td>Trang web, không giữ dữ liệu</td><td>Deployment (giữ đủ N bản) + Service (tên cố định)</td></tr>
<tr><td><code>api</code></td><td>API đặt phòng</td><td>Deployment + Service + ConfigMap + Secret</td></tr>
<tr><td><code>worker</code></td><td>Gửi thông báo từ hàng đợi</td><td>Deployment, không Service vì không ai gọi nó</td></tr>
<tr><td><code>migrate</code></td><td>Đổi cấu trúc bảng rồi thoát</td><td>Job (việc chạy một lần cho xong)</td></tr>
<tr><td><code>db</code></td><td>PostgreSQL</td><td>StatefulSet (Pod có tên và ổ riêng) + Service không IP ảo</td></tr>
<tr><td><code>redis</code></td><td>Hàng đợi có ghi đĩa</td><td>Deployment kiểu Recreate + PVC (phiếu xin ổ đĩa) + Service</td></tr>
</tbody></table>
<p>Làm theo thứ tự từ dưới nền lên. Mỗi bước kiểm xong mới sang bước sau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Namespace, Secret, ConfigMap</div><div class="lz-nsub">Cấu hình phải có trước, Pod mới khởi động được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">db và redis</div><div class="lz-nsub">Có dữ liệu, cần ổ đĩa. Kiểm Ready và PVC Bound (đã cấp ổ).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Job migrate</div><div class="lz-nsub">Chạy xong, thoát mã 0, mới tới app.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">api, worker, web</div><div class="lz-nsub">Không giữ dữ liệu, thay thoải mái.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ingress</div><div class="lz-nsub">Mở cửa cho người ngoài sau cùng.</div></div></div>
</div>

<p>Năm bước này là thứ tự cho production, nơi pipeline đưa lên từng nhóm và chờ. Ở <strong>mục 13</strong>, để cài lần đầu trên cụm học, bài dùng lối tắt đẩy tất cả cùng một lúc, nên <em>không</em> giữ thứ tự này. Mục đó nói rõ lối tắt bỏ qua điều gì.</p>

<h3>2. Kiểm kê: đọc file Compose trước khi viết dòng YAML nào</h3>
<p>Đây là file gốc. <code>proxy</code> dùng <code>nginx.conf</code> (có trong mục 📦). <code>DB_PASSWORD</code> lấy từ tệp <code>.env</code> mà Compose tự đọc.</p>
<p>📄 <code>compose.yaml</code></p>
<pre><code class="language-yaml">name: labflow
services:
  proxy:
    image: nginx:1.27
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on: [web, api]
    restart: unless-stopped

  web:
    image: labflow-mini:1.0
    build: ./app
    command: ["web"]
    restart: unless-stopped

  api:
    image: labflow-mini:1.0
    command: ["api"]
    environment:
      DB_HOST: db
      REDIS_HOST: redis
      DATABASE_URL: postgresql://app:&#36;{DB_PASSWORD}@db:5432/app
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/readyz').then(r=&gt;process.exit(r.ok?0:1),()=&gt;process.exit(1))"]
      interval: 10s
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
      migrate: { condition: service_completed_successfully }
    deploy:
      resources:
        limits: { cpus: "0.50", memory: 256m }
    restart: unless-stopped

  worker:
    image: labflow-mini:1.0
    command: ["worker"]
    environment:
      REDIS_HOST: redis
    depends_on: [redis]
    restart: unless-stopped

  migrate:
    image: postgres:17
    entrypoint: ["psql"]
    command: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
    environment:
      PGPASSWORD: &#36;{DB_PASSWORD}
    volumes:
      - ./k8s/schema.sql:/sql/schema.sql:ro
    depends_on:
      db: { condition: service_healthy }
    restart: "no"

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_DB: app
      POSTGRES_PASSWORD: &#36;{DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "app"]
      interval: 5s
    restart: unless-stopped

  redis:
    image: redis:7
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redisdata:/data
    restart: unless-stopped

volumes:
  pgdata:
  redisdata:</code></pre>
<p>Chương trình kiểm kê đi qua từng khoá và trả lời: khoá này sang Kubernetes thì nằm ở đâu?</p>
<p>📄 <code>01-kiem-ke.mjs</code></p>
<pre><code class="language-javascript">import { compose } from './lib.mjs';

const WHERE = {
  image: 'containers[].image',
  build: 'KHÔNG có chỗ (CI dựng ảnh)',
  command: 'containers[].args',
  entrypoint: 'containers[].command',
  environment: 'env / ConfigMap / Secret',
  ports: 'Service / Ingress',
  volumes: 'PVC hoặc ConfigMap',
  healthcheck: 'readinessProbe / livenessProbe',
  depends_on: 'KHÔNG có chỗ (thử lại, initContainer, Job)',
  deploy: 'replicas, resources',
  restart: 'chọn kind: Deployment hay Job',
};

const c = compose();
let total = 0;
const none = [];
for (const [name, s] of Object.entries(c.services)) {
  console.log(&#96;&#92;n[&#36;{name}]&#96;);
  for (const key of Object.keys(s)) {
    const to = WHERE[key] ?? '??? (chưa biết, phải tra)';
    console.log(&#96;  &#36;{key.padEnd(12)} -&gt; &#36;{to}&#96;);
    total++;
    if (to.startsWith('KHÔNG')) none.push(&#96;&#36;{name}.&#36;{key}&#96;);
  }
}
console.log(&#96;&#92;n&#36;{Object.keys(c.services).length} service, &#36;{total} khoá; &#36;{none.length} khoá không có ô tương ứng:&#96;);
console.log(&#96;  &#36;{none.join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/01-kiem-ke.mjs</code></pre>
<p>Chạy thật trên máy soạn:</p>
<div class="out">
[proxy]
  image        -&gt; containers[].image
  ports        -&gt; Service / Ingress
  volumes      -&gt; PVC hoặc ConfigMap
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  restart      -&gt; chọn kind: Deployment hay Job

[web]
  image        -&gt; containers[].image
  build        -&gt; KHÔNG có chỗ (CI dựng ảnh)
  command      -&gt; containers[].args
  restart      -&gt; chọn kind: Deployment hay Job

[api]
  image        -&gt; containers[].image
  command      -&gt; containers[].args
  environment  -&gt; env / ConfigMap / Secret
  healthcheck  -&gt; readinessProbe / livenessProbe
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  deploy       -&gt; replicas, resources
  restart      -&gt; chọn kind: Deployment hay Job

[worker]
  image        -&gt; containers[].image
  command      -&gt; containers[].args
  environment  -&gt; env / ConfigMap / Secret
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  restart      -&gt; chọn kind: Deployment hay Job

[migrate]
  image        -&gt; containers[].image
  entrypoint   -&gt; containers[].command
  command      -&gt; containers[].args
  environment  -&gt; env / ConfigMap / Secret
  volumes      -&gt; PVC hoặc ConfigMap
  depends_on   -&gt; KHÔNG có chỗ (thử lại, initContainer, Job)
  restart      -&gt; chọn kind: Deployment hay Job

[db]
  image        -&gt; containers[].image
  environment  -&gt; env / ConfigMap / Secret
  volumes      -&gt; PVC hoặc ConfigMap
  healthcheck  -&gt; readinessProbe / livenessProbe
  restart      -&gt; chọn kind: Deployment hay Job

[redis]
  image        -&gt; containers[].image
  command      -&gt; containers[].args
  volumes      -&gt; PVC hoặc ConfigMap
  restart      -&gt; chọn kind: Deployment hay Job

7 service, 37 khoá; 5 khoá không có ô tương ứng:
  proxy.depends_on, web.build, api.depends_on, worker.depends_on, migrate.depends_on</div>
<p>Dòng cuối là điều đáng nhớ nhất. <code>depends_on</code> và <code>build</code> không có ô tương ứng. Những khoá còn lại có chỗ để đặt, nhưng "có chỗ" chưa có nghĩa là chép nguyên giá trị sang được. Bảng trong chương trình là cách chuyển bài này chọn cho LabFlow, không phải một chuẩn.</p>

<h3>3. Lỗi của bản dịch tự động, và bộ soát tự viết</h3>
<p><strong>Kompose</strong> là công cụ của dự án Kubernetes đổi file Compose thành manifest. Máy soạn không cài Kompose, nên bài <em>không</em> chép output nào của nó. Thay vào đó, <code>02-dich-may-moc.mjs</code> (trong mục 📦) tự dịch một-đổi-một theo kiểu ngây thơ nhất vào thư mục <code>naive/</code>. Nó <strong>không phải Kompose</strong> và không mô phỏng Kompose. Nó chỉ cho bạn thấy các loại lỗi sinh ra khi dịch cú pháp mà không hiểu ý định.</p>
<div class="out">Bản dịch MÁY MÓC 1:1 tự viết cho bài này (đây KHÔNG phải Kompose)
  proxy    -&gt; Deployment + Service
  web      -&gt; Deployment
  api      -&gt; Deployment
  worker   -&gt; Deployment
  migrate  -&gt; Deployment
  db       -&gt; Deployment + PersistentVolumeClaim
  redis    -&gt; Deployment + PersistentVolumeClaim</div>
<p>Tiếp theo là <code>03-soat.mjs</code>, bộ soát đọc một thư mục manifest và so với <code>compose.yaml</code>:</p>
<p>📄 <code>03-soat.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { compose, read, manifests, HERE } from './lib.mjs';

const dir = path.resolve(process.argv[2] ?? path.join(HERE, 'k8s'));
const c = compose();
const docs = manifests(dir);
const found = [];
const add = (rule, who, why) =&gt; found.push(&#96;  [&#36;{rule}] &#36;{who}: &#36;{why}&#96;);

const services = new Set(docs.filter((d) =&gt; d.kind === 'Service').map((d) =&gt; d.metadata.name));
const text = JSON.stringify(c.services) + read('nginx.conf');
for (const name of Object.keys(c.services)) {
  const called = new RegExp(&#96;(//|@)&#36;{name}[:/]|HOST":"&#36;{name}"|"-h","&#36;{name}"&#96;).test(text);
  if (called &amp;&amp; !services.has(name)) add('DNS', name, 'có nơi gọi tên này nhưng không có Service');
}

for (const d of docs.filter((x) =&gt; ['Deployment', 'StatefulSet', 'Job'].includes(x.kind))) {
  const name = d.metadata.name.replace(/-v&#92;d+$/, '');
  const src = c.services[name];
  const pod = d.spec.template.spec;
  for (const box of pod.containers) {
    for (const e of box.env ?? []) {
      if (e.value?.includes('&#36;{')) add('BIẾN', &#96;&#36;{name}.&#36;{e.name}&#96;, 'Kubernetes không thay cú pháp &#36;{...}');
      if (e.value !== undefined &amp;&amp; /PASSWORD/.test(e.name)) add('BÍ MẬT', &#96;&#36;{name}.&#36;{e.name}&#96;, 'mật khẩu ghi thẳng trong manifest');
    }
    const mem = box.resources?.limits?.memory;
    if (/^[0-9.]+m$/.test(mem ?? '')) add('ĐƠN VỊ', name, &#96;memory "&#36;{mem}" là mili-byte, không phải mebibyte&#96;);
    if (!/:(?!latest$)[^/]+$|@sha256:/.test(box.image)) add('ẢNH', name, &#96;ảnh "&#36;{box.image}" không ghim tag&#96;);
    if (src?.command &amp;&amp; !src.entrypoint &amp;&amp; JSON.stringify(box.command) === JSON.stringify(src.command))
      add('LỆNH', name, 'command của Compose phải thành args, không phải command');
    if (src?.healthcheck &amp;&amp; !box.readinessProbe) add('SỨC KHOẺ', name, 'mất healthcheck, không có readinessProbe');
    const pg = box.volumeMounts?.some((m) =&gt; m.mountPath === '/var/lib/postgresql/data');
    if (pg &amp;&amp; !box.env?.some((e) =&gt; e.name === 'PGDATA')) add('PGDATA', name, 'initdb vào thẳng gốc volume, nên dùng thư mục con');
    if (box.image.startsWith('labflow') &amp;&amp; services.has('redis') &amp;&amp; pod.enableServiceLinks !== false)
      add('LINK', name, 'sẽ bị tiêm REDIS_PORT=tcp://... đè lên mặc định của app');
  }
  if (src?.restart === 'no' &amp;&amp; d.kind !== 'Job') add('LOẠI', name, 'việc chạy một lần phải là Job');
  if (d.kind === 'Deployment' &amp;&amp; pod.volumes?.some((v) =&gt; v.persistentVolumeClaim) &amp;&amp; d.spec.strategy?.type !== 'Recreate')
    add('Ổ ĐĨA', name, 'cập nhật dần có thể cho hai Pod cùng ghi một PVC');
}

console.log(&#96;Soát &#36;{path.basename(dir)}/ : &#36;{docs.length} đối tượng, &#36;{found.length} chỗ phải sửa&#96;);
for (const line of found) console.log(line);
process.exitCode = found.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/02-dich-may-moc.mjs
node chay/k8s-11-1-chuyen-doi/03-soat.mjs chay/k8s-11-1-chuyen-doi/naive</code></pre>
<div class="out">Soát naive/ : 10 đối tượng, 20 chỗ phải sửa
  [DNS] web: có nơi gọi tên này nhưng không có Service
  [DNS] api: có nơi gọi tên này nhưng không có Service
  [DNS] db: có nơi gọi tên này nhưng không có Service
  [DNS] redis: có nơi gọi tên này nhưng không có Service
  [BIẾN] api.DATABASE_URL: Kubernetes không thay cú pháp &#36;{...}
  [ĐƠN VỊ] api: memory "256m" là mili-byte, không phải mebibyte
  [LỆNH] api: command của Compose phải thành args, không phải command
  [SỨC KHOẺ] api: mất healthcheck, không có readinessProbe
  [BIẾN] db.POSTGRES_PASSWORD: Kubernetes không thay cú pháp &#36;{...}
  [BÍ MẬT] db.POSTGRES_PASSWORD: mật khẩu ghi thẳng trong manifest
  [SỨC KHOẺ] db: mất healthcheck, không có readinessProbe
  [PGDATA] db: initdb vào thẳng gốc volume, nên dùng thư mục con
  [Ổ ĐĨA] db: cập nhật dần có thể cho hai Pod cùng ghi một PVC
  [BIẾN] migrate.PGPASSWORD: Kubernetes không thay cú pháp &#36;{...}
  [BÍ MẬT] migrate.PGPASSWORD: mật khẩu ghi thẳng trong manifest
  [LOẠI] migrate: việc chạy một lần phải là Job
  [LỆNH] redis: command của Compose phải thành args, không phải command
  [Ổ ĐĨA] redis: cập nhật dần có thể cho hai Pod cùng ghi một PVC
  [LỆNH] web: command của Compose phải thành args, không phải command
  [LỆNH] worker: command của Compose phải thành args, không phải command</div>
<p>20 chỗ phải sửa, trong khi YAML vẫn đúng cú pháp. Đó là điểm nguy hiểm: lỗi không hiện lúc bạn viết, mà hiện lúc Pod chạy, hoặc muộn hơn nữa. Bộ soát chỉ biết các luật được viết trong nó. Báo "0 chỗ" không chứng minh manifest đúng.</p>
<p>Bằng chứng ngay tại đây: <strong>20 chỗ đó chưa gồm hai lỗi nặng</strong> mà <code>02-dich-may-moc.mjs</code> gây ra và bộ soát không báo.</p>
<table><thead><tr><th>Trong <code>compose.yaml</code></th><th>Trong <code>naive/</code></th><th>Hậu quả và cách sửa</th></tr></thead><tbody>
<tr><td><code>migrate</code>: <code>entrypoint: ["psql"]</code> + <code>command: ["-v", …]</code></td><td><code>psql</code> biến mất; chỉ còn <code>command: ["-v", …]</code></td><td><code>migrate</code> không chạy được: Kubernetes coi <code>-v</code> là tên chương trình. Sửa: <code>command: ["psql"]</code>, phần còn lại đưa vào <code>args</code>.</td></tr>
<tr><td><code>migrate</code>: gắn <code>./k8s/schema.sql</code></td><td>Không có volume nào</td><td>Trong container không có <code>/sql/schema.sql</code>. Sửa: đưa tệp vào ConfigMap rồi <code>volumeMount</code>.</td></tr>
<tr><td><code>proxy</code>: gắn <code>./nginx.conf</code></td><td>Không có volume nào</td><td>nginx chạy với cấu hình mặc định của ảnh, không chuyển <code>/api/</code> đi đâu cả. Nếu giữ nginx: ConfigMap + <code>volumeMount</code>.</td></tr>
</tbody></table>
<p>Vì sao lọt? Luật <code>LỆNH</code> bỏ qua service có <code>entrypoint</code> (điều kiện <code>!src.entrypoint</code>), và bộ soát không có luật nào về bind mount (gắn tệp từ máy vào container). Bản trong <code>k8s/</code> xử lý như sau: <code>migrate.yaml</code> gắn ConfigMap <code>labflow-schema</code>, còn <code>proxy</code> được thay bằng Ingress nên luật của <code>nginx.conf</code> chuyển sang <code>ingress.yaml</code>.</p>
<p>Muốn thử Kompose thật trên máy bạn (cài theo trang chính thức), cho nó xuất ra thư mục riêng rồi soát bằng cùng công cụ:</p>
<pre><code class="language-bash">cd chay/k8s-11-1-chuyen-doi
mkdir -p kompose-out
DB_PASSWORD=chi-de-hoc kompose convert -f compose.yaml -o kompose-out/
cd ../..
node chay/k8s-11-1-chuyen-doi/03-soat.mjs chay/k8s-11-1-chuyen-doi/kompose-out</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Kompose) — trên máy của bạn, cần làm:</strong> đọc hết các dòng cảnh báo Kompose in ra, rồi mở từng tệp sinh ra. Với mỗi loại lỗi trong bảng dưới, ghi "có", "không" hoặc "không áp dụng". Đừng đoán trước kết quả: mỗi phiên bản có thể xử lý khác nhau. Xem cả tệp có chứa mật khẩu thật không trước khi commit. <strong>Đạt khi:</strong> bạn có một bảng ghi rõ phiên bản Kompose đã dùng và những chỗ phải sửa tay.</p></div>
<table><thead><tr><th>Câu hỏi để soát đầu ra của mọi bộ chuyển đổi</th><th>Vì sao máy không tự biết được</th></tr></thead><tbody>
<tr><td>Service nào được gọi bằng tên mà thiếu Service?</td><td>Ai gọi ai nằm trong mã và file cấu hình, không nằm trong khai báo.</td></tr>
<tr><td>Giá trị nào là bí mật?</td><td>Với máy, mật khẩu cũng chỉ là một chuỗi.</td></tr>
<tr><td>Cái nào chạy mãi, cái nào chạy một lần?</td><td>Chọn Deployment hay Job là hiểu mục đích.</td></tr>
<tr><td>Dữ liệu nào phải sống sót, ghi đồng thời được không?</td><td>Một dòng <code>volumes</code> không nói điều đó.</td></tr>
<tr><td>"Sẵn sàng" và "còn sống" kiểm thế nào?</td><td>Một <code>healthcheck</code> không phân biệt hai câu hỏi.</td></tr>
<tr><td>Cần bao nhiêu bản, bao nhiêu CPU/RAM?</td><td>Phải đo tải thật.</td></tr>
</tbody></table>

<h3>4. Từng service: db (PostgreSQL)</h3>
<p>Bắt đầu từ thứ mất đi thì đau nhất: dữ liệu. StatefulSet cho Pod tên cố định <code>db-0</code> và tạo PVC riêng từ <code>volumeClaimTemplates</code>. <code>clusterIP: None</code> tạo headless Service (Service không có IP ảo, tên DNS trỏ thẳng vào Pod). Ôn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">bài 5.2</a>.</p>
<p>📄 <code>k8s/db.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector: { app: db }
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      enableServiceLinks: false
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: app
            - name: POSTGRES_DB
              value: app
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "app"]
            periodSeconds: 5
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 512Mi }
          volumeMounts:
            - name: pgdata
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: pgdata
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: 1Gi }</code></pre>
<ul>
<li><strong><code>PGDATA</code> trỏ vào thư mục con.</strong> Với một số loại ổ đĩa, gốc ổ đã có sẵn thư mục <code>lost+found</code>, và <code>initdb</code> (bước tạo cơ sở dữ liệu lần đầu) từ chối thư mục không rỗng. Tài liệu ảnh <code>postgres</code> khuyên dùng thư mục con. Đường dẫn ở bài này là của ảnh <code>postgres:17</code>; bản lớn khác thì đọc lại tài liệu ảnh trước.</li>
<li><strong><code>pg_isready -h 127.0.0.1</code>.</strong> Trong lúc khởi tạo lần đầu, ảnh chạy một máy chủ tạm chỉ nghe socket nội bộ. Hỏi qua TCP thì không bị trả lời "sẵn sàng" quá sớm.</li>
<li><strong>Không mở cổng ra ngoài.</strong> Cần xem dữ liệu thì dùng <code>kubectl port-forward</code> (đường hầm tạm từ máy bạn vào cụm).</li>
</ul>
<p>Một bản PostgreSQL một Pod như vậy đủ để học. Nó không có nhân bản hay tự chuyển đổi dự phòng. Có nên chạy PostgreSQL trong cụm hay không đã bàn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>.</p>

<h3>5. Từng service: redis</h3>
<p>📄 <code>k8s/redis.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: redis
spec:
  selector: { app: redis }
  ports:
    - port: 6379
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: redisdata
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests: { storage: 1Gi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels: { app: redis }
  template:
    metadata:
      labels: { app: redis }
    spec:
      enableServiceLinks: false
      containers:
        - name: redis
          image: redis:7
          args: ["redis-server", "--appendonly", "yes"]
          ports:
            - containerPort: 6379
          readinessProbe:
            exec:
              command: ["redis-cli", "ping"]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 256Mi }
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: redisdata</code></pre>
<p>Compose viết <code>command: ["redis-server", "--appendonly", "yes"]</code>. Sang Kubernetes nó thành <code>args</code>, không phải <code>command</code>. Còn <code>strategy: Recreate</code> bảo: tắt Pod cũ rồi mới tạo Pod mới, vì hai tiến trình Redis không được cùng ghi một thư mục dữ liệu. Đổi lại là một quãng gián đoạn ngắn mỗi lần cập nhật. <code>ReadWriteOnce</code> giới hạn theo node (máy), không theo Pod, nên nó không tự chặn được chuyện này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép <code>command</code> của Compose vào <code>command</code> của Kubernetes.</strong> Hai chữ giống nhau nhưng khác nghĩa. <code>command</code> của Compose thay <code>CMD</code> trong Dockerfile (tham số mặc định). <code>command</code> của Kubernetes thay <code>ENTRYPOINT</code> (chương trình được chạy). Với <code>labflow-mini</code>, viết <code>command: ["worker"]</code> khiến runtime đi tìm một chương trình tên <code>worker</code> và không thấy. Với ảnh <code>redis</code>, bạn vô tình bỏ qua script khởi động của ảnh. Cách nhớ: <strong>Compose <code>entrypoint</code> → <code>command</code>; Compose <code>command</code> → <code>args</code>.</strong></p></div>

<h3>6. Từng service: migrate thành Job</h3>
<p>Compose dùng <code>restart: "no"</code> và <code>service_completed_successfully</code>. Trong Kubernetes, việc "chạy xong rồi thôi" là Job (đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>). Đặt nó vào Deployment thì mỗi lần thoát thành công, nó lại bị khởi động lại.</p>
<p>📄 <code>k8s/migrate.yaml</code></p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: migrate-v1
spec:
  backoffLimit: 4
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      initContainers:
        - name: wait-db
          image: postgres:17
          command: ["sh", "-c", "until pg_isready -h db -U app; do sleep 2; done"]
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
          env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
          volumeMounts:
            - name: sql
              mountPath: /sql
              readOnly: true
      volumes:
        - name: sql
          configMap:
            name: labflow-schema</code></pre>
<p><code>initContainers</code> (container chạy trước, xong mới tới container chính) chờ <code>db</code> nhận kết nối. Ở đây <code>migrate</code> là service duy nhất khai cả <code>entrypoint</code> lẫn <code>command</code>, nên bạn thấy cặp <code>command</code> + <code>args</code> đúng chỗ. Dự án Node thật thường dùng chính ảnh API và chạy <code>npx prisma migrate deploy</code>; bài dùng <code>psql</code> để bạn chạy được mà không cần cài gói.</p>
<p>Tên có đuôi <code>-v1</code> là cố ý. Phần mẫu Pod của Job không sửa được sau khi tạo. Khi đổi <code>schema.sql</code>, Kustomize đổi tên ConfigMap, mẫu Pod đổi theo, và <code>apply</code> lên Job cũ bị từ chối. Mỗi bản phát hành hãy đặt một tên Job mới.</p>

<h3>7. Từng service: api</h3>
<p>📄 <code>k8s/api.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      enableServiceLinks: false
      containers:
        - name: api
          image: labflow-mini:1.0
          args: ["api"]
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef: { name: labflow-config }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
            - name: DATABASE_URL
              value: postgresql://app:$(DB_PASSWORD)@db:5432/app
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { cpu: 500m, memory: 256Mi }</code></pre>
<table><thead><tr><th>Compose</th><th>Ở manifest trên</th><th>Điều đã đổi về ý nghĩa</th></tr></thead><tbody>
<tr><td><code>command: ["api"]</code></td><td><code>args: ["api"]</code></td><td>Giữ <code>ENTRYPOINT</code> của ảnh.</td></tr>
<tr><td><code>DB_HOST</code>, <code>REDIS_HOST</code></td><td><code>envFrom</code> một ConfigMap</td><td>Tên <code>db</code>, <code>redis</code> giữ nguyên nên mã không phải sửa.</td></tr>
<tr><td><code>&#36;{DB_PASSWORD}</code></td><td>Secret + <code>$(DB_PASSWORD)</code></td><td>Compose thay chuỗi trên máy bạn; Kubernetes thay lúc tạo container.</td></tr>
<tr><td><code>healthcheck</code></td><td><code>readinessProbe</code> và <code>livenessProbe</code></td><td>Tách hai câu hỏi.</td></tr>
<tr><td><code>cpus: "0.50"</code>, <code>memory: 256m</code></td><td><code>cpu: 500m</code>, <code>memory: 256Mi</code></td><td>Đơn vị viết khác hẳn.</td></tr>
<tr><td>Một bản</td><td><code>replicas: 2</code>, <code>maxUnavailable: 0</code></td><td>Bản mới phải Ready rồi bản cũ mới bị tắt.</td></tr>
</tbody></table>
<p>Readiness probe (hỏi "nhận khách được chưa?") gọi <code>/readyz</code>, đường này kiểm Redis và db. Liveness probe (hỏi "còn sống không?") gọi <code>/healthz</code>, đường này <em>không</em> kiểm phụ thuộc. Nếu liveness cũng hỏi db, db chậm một lúc là mọi Pod API bị khởi động lại dù chúng không hỏng. Ôn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>. Con số requests/limits ở đây là điểm khởi đầu để học; hệ thống thật phải đo rồi chỉnh.</p>

<h3>8. Từng service: worker và web</h3>
<p><code>worker</code> không nghe cổng nào nên không cần Service. <code>web</code> giống <code>api</code> nhưng không có bí mật; tệp <code>web.yaml</code> nằm trong mục 📦.</p>
<p>📄 <code>k8s/worker.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
    spec:
      enableServiceLinks: false
      containers:
        - name: worker
          image: labflow-mini:1.0
          args: ["worker"]
          envFrom:
            - configMapRef: { name: labflow-config }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }</code></pre>
<p>Một chỗ dễ sót với frontend Next.js: biến <code>NEXT_PUBLIC_*</code> được ghi cứng vào bundle lúc <em>build</em>. Đặt nó trong ConfigMap không đổi được gì trên trình duyệt. Ôn ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-2-luc-dung-va-luc-chay">Deploy lên VPS 4.2 — lúc dựng và lúc chạy</a>.</p>

<h3>9. Từng service: proxy nginx thành Ingress</h3>
<p>📄 <code>k8s/ingress.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
spec:
  ingressClassName: traefik
  rules:
    - host: labflow.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service: { name: api, port: { number: 3000 } }
          - path: /
            pathType: Prefix
            backend:
              service: { name: web, port: { number: 3000 } }</code></pre>
<p>Ingress thay vai nginx đứng cửa, nhưng chỉ khi cụm có Ingress controller (chương trình thực thi luật). Cài đặt xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>. Dự án Ingress NGINX đã ngừng bảo trì từ 03/2026, nên ví dụ dùng lớp <code>traefik</code>; hướng đi mới là <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a>.</p>
<p><strong>Chỗ khác nhau hay làm trang trả 404:</strong> trong <code>nginx.conf</code>, <code>proxy_pass http://api:3000/;</code> (có dấu <code>/</code> cuối) cắt bỏ tiền tố <code>/api/</code>. Ingress thì chuyển nguyên đường dẫn; viết lại đường dẫn là tính năng riêng của từng controller. Vì vậy <code>server.mjs</code> tự bỏ tiền tố <code>/api</code>, để cả hai môi trường cùng chạy được.</p>

<h3>10. Ba thứ im lặng: biến, đơn vị, biến bị tiêm</h3>
<p>Chương trình sau đọc <code>k8s/api.yaml</code> và áp ba quy tắc trong tài liệu. Nó giữ đúng: thứ tự giải <code>$(TÊN)</code>, ý nghĩa hậu tố đơn vị, tên biến sinh từ Service. Nó bỏ qua: kubelet thật, <code>envFrom</code>, phần lớn các biến khác mà một Service sinh ra.</p>
<p>📄 <code>04-bien-va-don-vi.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { manifests, HERE } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: biến phụ thuộc, biến của Service, đơn vị bộ nhớ');

const UNIT = { '': 1, m: 0.001, k: 1e3, M: 1e6, G: 1e9, Ki: 1024, Mi: 1024 ** 2, Gi: 1024 ** 3 };
console.log('&#92;n1) Cùng con số 256, ba hậu tố:');
for (const q of ['256m', '256M', '256Mi']) {
  const [, n, u] = q.match(/^([0-9.]+)([A-Za-z]*)$/);
  console.log(&#96;  &#36;{q.padEnd(6)} = &#36;{Number(n) * UNIT[u]} byte&#96;);
}

const api = manifests(path.join(HERE, 'k8s')).find((d) =&gt; d.kind === 'Deployment' &amp;&amp; d.metadata.name === 'api');
const box = api.spec.template.spec.containers[0];

function resolve(list, secret = 'S3cret-demo') {
  const seen = {};
  for (const e of list) {
    const raw = e.valueFrom ? secret : e.value;
    seen[e.name] = raw.replace(/&#92;$&#92;((&#92;w+)&#92;)/g, (all, k) =&gt; seen[k] ?? all);
  }
  return seen;
}
console.log('&#92;n2) $(DB_PASSWORD) trong k8s/api.yaml (mật khẩu giả):');
console.log(&#96;  đúng thứ tự : &#36;{resolve(box.env).DATABASE_URL}&#96;);
console.log(&#96;  đảo thứ tự  : &#36;{resolve([...box.env].reverse()).DATABASE_URL}&#96;);
const dollar = [box.env[0], { name: 'DATABASE_URL', value: 'postgresql://app:&#36;{DB_PASSWORD}@db:5432/app' }];
console.log(&#96;  kiểu Compose: &#36;{resolve(dollar).DATABASE_URL}&#96;);

console.log('&#92;n3) Service tên "redis" đã có trước khi Pod được tạo (IP giả định):');
for (const links of [true, false]) {
  const injected = links ? { REDIS_SERVICE_HOST: '10.96.0.12', REDIS_PORT: 'tcp://10.96.0.12:6379' } : {};
  const value = injected.REDIS_PORT ?? '6379';
  console.log(&#96;  enableServiceLinks=&#36;{links}: app đọc REDIS_PORT ?? 6379 = "&#36;{value}" -&gt; Number() = &#36;{Number(value)}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/04-bien-va-don-vi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: biến phụ thuộc, biến của Service, đơn vị bộ nhớ

1) Cùng con số 256, ba hậu tố:
  256m   = 0.256 byte
  256M   = 256000000 byte
  256Mi  = 268435456 byte

2) $(DB_PASSWORD) trong k8s/api.yaml (mật khẩu giả):
  đúng thứ tự : postgresql://app:S3cret-demo@db:5432/app
  đảo thứ tự  : postgresql://app:$(DB_PASSWORD)@db:5432/app
  kiểu Compose: postgresql://app:&#36;{DB_PASSWORD}@db:5432/app

3) Service tên "redis" đã có trước khi Pod được tạo (IP giả định):
  enableServiceLinks=true: app đọc REDIS_PORT ?? 6379 = "tcp://10.96.0.12:6379" -&gt; Number() = NaN
  enableServiceLinks=false: app đọc REDIS_PORT ?? 6379 = "6379" -&gt; Number() = 6379</div>
<p><strong>Đơn vị.</strong> Trong Docker, <code>256m</code> là 256 mebibyte. Trong Kubernetes, <code>m</code> nghĩa là "một phần nghìn": <code>cpu: 500m</code> là nửa CPU, còn <code>memory: 256m</code> là chưa tới một byte.</p>
<p>Hậu quả phụ thuộc vào việc bạn có khai request hay không (bài không chạy hai trường hợp này trên cụm):</p>
<table><thead><tr><th>Bạn viết</th><th>Chuyện xảy ra</th></tr></thead><tbody>
<tr><td>Chỉ có <code>limits.memory: 256m</code></td><td>API server vẫn nhận, <code>apply</code> trông như thành công. Nhưng container không khởi động được vì giới hạn quá nhỏ; xem lý do ở phần Events của <code>kubectl describe pod</code>.</td></tr>
<tr><td><code>requests.memory: 128Mi</code> và <code>limits.memory: 256m</code> (đúng tình huống bước 2 phần thực hành)</td><td><code>apply</code> bị từ chối ngay, vì request không được lớn hơn limit.</td></tr>
</tbody></table>
<p><strong>Biến phụ thuộc.</strong> <code>$(DB_PASSWORD)</code> chỉ được thay khi biến đó khai <em>phía trên</em>. Sai thứ tự thì chuỗi giữ nguyên, không báo lỗi. Mật khẩu có ký tự đặc biệt của URL (như <code>@</code>, <code>/</code>) phải được mã hoá phần trăm; sinh bằng <code>openssl rand -hex 24</code> thì tránh được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt Service tên <code>redis</code> rồi app đọc <code>REDIS_PORT</code>.</strong> Mặc định, mỗi Pod được tiêm các biến mô tả những Service đã có trong cùng namespace (gọi là service link). Service <code>redis</code> sinh ra <code>REDIS_PORT=tcp://&lt;IP&gt;:6379</code>, không phải số <code>6379</code>. Ở Compose không có chuyện đó. Lỗi còn phụ thuộc thứ tự: chỉ Pod tạo <em>sau</em> Service mới bị tiêm, nên có thể lần đầu chạy tốt, lần khởi động sau mới chết. Cách tránh: đặt <code>enableServiceLinks: false</code> và khai rõ biến bạn cần.</p></div>

<h3>11. depends_on đi đâu?</h3>
<p>Kubernetes không có thứ tự khởi động giữa các Deployment. <code>apply</code> gửi mọi thứ gần như cùng lúc. Bạn thay <code>depends_on</code> bằng ba cơ chế, tuỳ ý định:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">App chạy mãi</span><span class="lz-t">Tự thử lại</span><span class="lz-d">Không thoát khi thiếu phụ thuộc; readiness báo chưa sẵn sàng.</span></div>
<div class="lz-step"><span class="lz-k">Việc một lần</span><span class="lz-t">initContainer chờ</span><span class="lz-d">Như Job migrate chờ <code>pg_isready</code>.</span></div>
<div class="lz-step"><span class="lz-k">Thứ tự phát hành</span><span class="lz-t">Pipeline (dây chuyền CI) chờ</span><span class="lz-d"><code>kubectl wait</code> Job xong rồi mới cập nhật ảnh app.</span></div>
</div>
<p>Vì sao "thoát rồi để Kubernetes khởi động lại" là cách tệ? Mô phỏng sau tính khoảng chờ tăng dần của kubelet (10, 20, 40 giây…, trần 300 giây). Nó bỏ qua thời gian kéo ảnh và độ dao động thật.</p>
<p>📄 <code>07-thu-tu-khoi-dong.mjs</code></p>
<pre><code class="language-javascript">console.log('MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/');

const DB_READY = Number(process.argv[2] ?? 35);
const RUN = 1;

console.log(&#96;Giả định: db nhận kết nối từ giây &#36;{DB_READY}; mỗi lần api chết mất &#36;{RUN} giây&#92;n&#96;);

console.log('A) api thoát ngay khi không thấy db');
let t = 0;
let delay = 0;
for (let n = 1; ; n++) {
  if (t &gt;= DB_READY) { console.log(&#96;  lần &#36;{n}: giây &#36;{t} -&gt; nối được, chạy tiếp&#96;); break; }
  console.log(&#96;  lần &#36;{n}: giây &#36;{t} -&gt; chết; chờ &#36;{delay} giây&#96;);
  t += RUN + delay;
  delay = delay === 0 ? 10 : Math.min(delay * 2, 300);
}

console.log('&#92;nB) api ở lại, readiness hỏi mỗi 5 giây');
let probe = 0;
while (probe &lt; DB_READY) probe += 5;
console.log(&#96;  0 lần khởi động lại; Ready ở giây &#36;{probe}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/07-thu-tu-khoi-dong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Giả định: db nhận kết nối từ giây 35; mỗi lần api chết mất 1 giây

A) api thoát ngay khi không thấy db
  lần 1: giây 0 -&gt; chết; chờ 0 giây
  lần 2: giây 1 -&gt; chết; chờ 10 giây
  lần 3: giây 12 -&gt; chết; chờ 20 giây
  lần 4: giây 33 -&gt; chết; chờ 40 giây
  lần 5: giây 74 -&gt; nối được, chạy tiếp

B) api ở lại, readiness hỏi mỗi 5 giây
  0 lần khởi động lại; Ready ở giây 35</div>
<p>Cùng một db sẵn sàng ở giây 35, cách A phải đợi tới giây 74 và để lại 4 lần khởi động lại trong lịch sử. Số này là kết quả tính theo giả định ghi ở đầu output, không phải số đo trên cụm.</p>

<h3>12. Chạy app thật: probe và tắt êm</h3>
<p>Manifest chỉ đúng khi app giữ đúng lời hứa. <code>app/server.mjs</code> (mục 📦) là LabFlow mini không cần gói ngoài. <code>05-chay-app.mjs</code> chạy nó thật trên <code>127.0.0.1</code>, cổng 19901–19903, với Redis và db giả.</p>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/05-chay-app.mjs</code></pre>
<p>Một lần chạy trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">CHẠY THẬT app/server.mjs trên 127.0.0.1 (redis và db là bản giả)

1) api và worker khởi động
    | api listening on 19901
    | worker started
  GET /healthz       -&gt; 200 alive
  GET /readyz        -&gt; 200 ready
  POST /api/bookings -&gt; 201 booked
    | worker: notify B203

2) tắt db
  GET /readyz        -&gt; 503 dependency down: ECONNREFUSED
  GET /healthz       -&gt; 200 alive

3) gửi SIGTERM như khi Pod bị thay
    | api: SIGTERM, closing
  api thoát mã 0
    | worker stopped cleanly
  worker thoát mã 0

4) bị tiêm REDIS_PORT kiểu service link
    | FATAL REDIS_PORT="tcp://10.96.0.12:6379" is not a number
  api thoát mã 1</div>
<ul>
<li>Tắt db: <code>/readyz</code> trả 503, <code>/healthz</code> vẫn 200. Trên cụm, sau vài lần probe hỏng liên tiếp, Pod bị rút khỏi Service nhưng không bị giết. Mặt trái: mọi bản API cùng hỏi một db, nên db sập là Service <code>api</code> không còn Pod nào để gửi. Nhiều đội chỉ đưa vào readiness những phụ thuộc mà thiếu nó thì thật sự không trả lời được request nào.</li>
<li>Nhận SIGTERM (tín hiệu yêu cầu tắt): app đóng gọn, thoát mã 0.</li>
<li>Bị tiêm <code>REDIS_PORT</code> kiểu service link: chết ngay lúc khởi động. Trên cụm, đó là CrashLoopBackOff.</li>
</ul>

<p><strong>Thoát mã 0 vẫn chưa đủ khi thay Pod.</strong> Lúc một Pod bị xoá, việc rút nó khỏi Service chạy <em>song song</em> với việc gửi SIGTERM, không phải xong rồi mới gửi. App gọi <code>server.close()</code> ngay, như <code>server.mjs</code> đang làm, thì vài request mới còn được chuyển tới có thể bị từ chối, dù đã đặt <code>maxUnavailable: 0</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cùng lúc: nhánh mạng</span><span class="lz-v">Pod được đánh dấu không còn nhận khách; cần một lúc để mọi node và Ingress controller cập nhật.</span></div>
<div class="lz-layer"><span class="lz-k">Cùng lúc: nhánh container</span><span class="lz-v">kubelet chạy <code>preStop</code> (nếu có), xong mới gửi SIGTERM; app đóng cổng rồi thoát.</span></div>
</div>
<p>Cách sửa là chờ vài giây trước khi đóng: thêm vào container <code>lifecycle: { preStop: { sleep: { seconds: 5 } } }</code> (cần phiên bản cụm có hỗ trợ hành động <code>sleep</code>; kiểm tài liệu đúng phiên bản bạn dùng), hoặc cho app trì hoãn <code>server.close()</code>. Tổng thời gian chờ cộng thời gian đóng phải nằm trong <code>terminationGracePeriodSeconds</code> (mặc định 30 giây), quá hạn là tiến trình bị giết bằng SIGKILL. <code>api.yaml</code> của bài chưa có dòng này; 5 giây là điểm khởi đầu, không phải số đã đo.</p>

<h3>13. Dựng manifest, rồi đưa lên cụm</h3>
<p>Secret <em>không</em> nằm trong kho mã. Bản dưới đây chỉ để xem hình dạng, với mật khẩu giả. <code>Y2hpLWRlLWhvYw==</code> là base64, ai cũng giải lại được (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>). Kustomize gộp mọi tệp và gắn đuôi băm vào tên ConfigMap (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài 4.4</a>).</p>
<pre><code class="language-bash">node chay/k8s-11-1-chuyen-doi/06-dung-manifest.mjs
node chay/k8s-11-1-chuyen-doi/03-soat.mjs</code></pre>
<div class="out">$ kubectl create secret generic labflow-secret --from-literal=DB_PASSWORD=chi-de-hoc --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: Y2hpLWRlLWhvYw==
kind: Secret
metadata:
  name: labflow-secret
  namespace: labflow

$ kubectl kustomize k8s/   (đọc lại bằng js-yaml)
  Namespace              labflow
  ConfigMap              labflow-config-t9btd9k2m5
  ConfigMap              labflow-schema-m96h998tgt
  Service                api
  Service                db
  Service                redis
  Service                web
  PersistentVolumeClaim  redisdata
  Deployment             api
  Deployment             redis
  Deployment             web
  Deployment             worker
  StatefulSet            db
  Job                    migrate-v1
  Ingress                labflow
  tổng: 15 đối tượng</div>
<div class="out">Soát k8s/ : 15 đối tượng, 0 chỗ phải sửa</div>
<p>Giờ tới cụm kind của bạn. Gõ từ thư mục <code>chay/k8s-11-1-chuyen-doi/</code>:</p>
<pre><code class="language-bash">docker build -t labflow-mini:1.0 app/
kind load docker-image labflow-mini:1.0 --name labflow

kubectl config current-context
kubectl apply -f k8s/namespace.yaml
kubectl -n labflow create secret generic labflow-secret &#92;
  --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
kubectl apply -k k8s/

kubectl -n labflow rollout status statefulset/db --timeout=180s
kubectl -n labflow wait --for=condition=complete job/migrate-v1 --timeout=180s
kubectl -n labflow rollout status deployment/api --timeout=180s
kubectl -n labflow get pods,svc,pvc
kubectl -n labflow logs job/migrate-v1

kubectl -n labflow port-forward svc/api 8080:3000</code></pre>
<p>Mở cửa sổ thứ hai:</p>
<pre><code class="language-bash">curl -i http://localhost:8080/readyz
curl -i -X POST "http://localhost:8080/bookings?room=B203"
kubectl -n labflow logs deployment/worker --tail=5</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> context hiện tại là <code>kind-labflow</code>; PVC của db và redis ở trạng thái Bound; Pod <code>db-0</code>, redis, api, web, worker ở Running với các container đều READY; Pod của <code>migrate-v1</code> ở Completed và log có <code>CREATE TABLE</code>; <code>/readyz</code> trả 200; log worker có dòng nhắc phòng B203. Ingress chưa có địa chỉ nếu bạn chưa cài controller, điều đó không cản port-forward. Pod báo <code>CreateContainerConfigError</code> thường do thiếu Secret hoặc sai tên khoá; <code>ErrImagePull</code> thường do quên <code>kind load</code>. <strong>Đạt khi:</strong> đặt phòng qua API trả 201 và worker ghi nhận đúng phòng đó.</p></div>

<div class="callout warn"><p><strong><code>kubectl apply -k k8s/</code> là lối tắt cho lần cài đầu trên cụm học.</strong> Nó đẩy tất cả cùng lúc: api, web và Ingress lên trước khi Job migrate chạy xong. Mấy lệnh <code>wait</code> phía sau chỉ đứng chờ, không giữ app lại. <code>/readyz</code> lại chỉ thử kết nối tới db, không kiểm bảng, nên api có thể Ready khi bảng <code>booking</code> chưa có. App thật đọc bảng lúc đó sẽ lỗi.</p></div>
<p>Với production, giữ đúng thứ tự 5 bước ở mục 1: apply từng nhóm, <code>kubectl wait</code> Job xong rồi mới apply app. Đoạn dưới chỉ cho thấy hình dạng của một pipeline như vậy. Bài <em>không</em> kèm các thư mục <code>deploy/</code> này và chưa chạy nó. Muốn dùng, bạn tự tách <code>k8s/</code> thành bốn thư mục, mỗi thư mục có <code>kustomization.yaml</code> riêng ghi <code>namespace: labflow</code>; <code>labflow-schema</code> đi cùng nhóm migrate, <code>labflow-config</code> đi cùng nhóm app. Namespace và Secret vẫn tạo trước như trên.</p>
<pre><code class="language-bash">set -euo pipefail
<span class="tok-comment"># Nhóm 1: db và redis, chờ sẵn sàng</span>
kubectl apply -k deploy/1-data/
kubectl -n labflow rollout status statefulset/db --timeout=180s
kubectl -n labflow rollout status deployment/redis --timeout=180s
<span class="tok-comment"># Nhóm 2: migrate; Job không xong thì script dừng ở đây</span>
kubectl apply -k deploy/2-migrate/
kubectl -n labflow wait --for=condition=complete job/migrate-v1 --timeout=180s
<span class="tok-comment"># Nhóm 3: api, worker, web</span>
kubectl apply -k deploy/3-app/
kubectl -n labflow rollout status deployment/api --timeout=180s
kubectl -n labflow rollout status deployment/web --timeout=180s
kubectl -n labflow rollout status deployment/worker --timeout=180s
<span class="tok-comment"># Nhóm 4: mở cửa sau cùng</span>
kubectl apply -k deploy/4-ingress/</code></pre>

<h3>14. Dữ liệu cũ không tự đi theo</h3>
<p>PVC mới là ổ <em>rỗng</em>. Volume <code>pgdata</code> của Compose vẫn nằm nguyên trên máy cũ. Cách chuyển dễ hiểu nhất là dump rồi restore. Trong lúc đó phải ngừng ghi ở cả hai bên. Diễn tập trên máy bạn như sau. Đứng ở thư mục bài; lệnh đầu dựng stack Compose cũ với dữ liệu mẫu (cổng 80 phải đang trống):</p>
<p><strong>Redis cũng có dữ liệu.</strong> Volume <code>redisdata</code> giữ hàng đợi <code>notify</code>, và PVC mới bên cụm cũng rỗng. Dừng <code>api</code> và <code>worker</code> cùng lúc có thể bỏ lại thông báo chưa gửi, chúng sẽ không sang cụm. Vì vậy phải cắt theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dừng api</span><span class="lz-d">Không còn ai đẩy việc mới vào hàng đợi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ worker gửi hết</span><span class="lz-d"><code>LLEN notify</code> (độ dài hàng đợi) trả 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dừng worker</span><span class="lz-d">Worker của bài làm xong vòng đang dở rồi mới thoát.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dump PostgreSQL</span><span class="lz-d">Lúc này không còn ai ghi.</span></div>
</div>
<p>Worker của bài lấy mỗi 2 giây một việc, nên 30 việc tồn mất khoảng một phút; tính khoảng này vào thời gian ngừng. Nếu vòng chờ không kết thúc, bấm Ctrl+C và xem <code>docker compose logs worker</code>: worker đã chết thì hàng đợi không tự vơi.</p>
<p>Cách này chỉ lo hàng đợi. Dữ liệu khác trong Redis (nếu hệ của bạn có phiên đăng nhập, việc hẹn giờ…) không vơi đi theo cách đó: hoặc chuyển tệp dữ liệu Redis sang ổ mới, hoặc quyết định bỏ và ghi rõ vào kế hoạch chuyển. Bài không hướng dẫn và chưa thử việc chuyển tệp. Lưu ý khi tự làm: đã bật <code>appendonly</code> thì Redis nạp từ tệp AOF (nhật ký ghi nối), chép riêng <code>dump.rdb</code> là không đủ.</p>
<pre><code class="language-bash">echo "DB_PASSWORD=chi-de-hoc" &gt; .env
docker compose up -d --build
docker compose exec db psql -U app -d app -c "INSERT INTO booking(room) VALUES ('A101');"
docker compose exec db psql -U app -d app -c "SELECT count(*) FROM booking;"

<span class="tok-comment"># Ngừng nhận việc mới</span>
docker compose stop api
<span class="tok-comment"># Chờ worker gửi hết hàng đợi: LLEN phải trả 0</span>
until [ "$(docker compose exec -T redis redis-cli LLEN notify)" = "0" ]; do sleep 2; done
<span class="tok-comment"># Hàng đợi đã trống, giờ mới dừng worker</span>
docker compose stop worker
<span class="tok-comment"># Xuất dữ liệu PostgreSQL</span>
docker compose exec -T db pg_dump -U app -Fc app &gt; labflow.dump

kubectl -n labflow scale deployment api worker --replicas=0
kubectl -n labflow exec -i db-0 -- &#92;
  pg_restore -U app -d app --clean --if-exists --no-owner &lt; labflow.dump
kubectl -n labflow exec db-0 -- psql -U app -d app -c "SELECT count(*) FROM booking;"
kubectl -n labflow scale deployment api --replicas=2
kubectl -n labflow scale deployment worker --replicas=1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>LLEN notify</code> bên Compose trả 0 trước khi dừng worker, tệp <code>labflow.dump</code> khác rỗng, <code>pg_restore</code> kết thúc không lỗi, và số dòng của bảng <code>booking</code> bằng đúng số đếm bên Compose. <strong>Đạt khi:</strong> hai con số khớp nhau và API trả <code>/readyz</code> 200 trở lại.</p></div>
<div class="callout danger"><p>Đừng chạy <code>docker compose down -v</code> cho tới khi đã kiểm bản mới và có bản sao lưu: cờ <code>-v</code> xoá volume. Phía cụm, xoá namespace sẽ xoá luôn PVC, và với StorageClass mặc định của kind thì dữ liệu trong ổ cũng mất. Tệp dump chứa dữ liệu người dùng: không commit, xoá sau khi xong.</p></div>

<h3>15. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubectl + Kustomize</span><span class="lz-t">Gộp manifest trên máy bạn</span><span class="lz-d">Gửi từng đối tượng tới API server (cửa vào của cụm).</span></div>
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">Kiểm rồi lưu</span><span class="lz-d">etcd là kho giữ trạng thái mong muốn.</span></div>
<div class="lz-step"><span class="lz-k">controller</span><span class="lz-t">Tạo Pod và PVC</span><span class="lz-d">Deployment, StatefulSet, Job mỗi loại có bộ điều khiển riêng.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Chọn node</span><span class="lz-d">Dựa trên requests bạn khai.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Chạy container, hỏi probe</span><span class="lz-d">Đọc Secret, ConfigMap, thay <code>$(…)</code>, tiêm biến.</span></div>
<div class="lz-step"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-t">Gọi nhau bằng tên</span><span class="lz-d"><code>db</code>, <code>redis</code>, <code>api</code> phân giải trong namespace.</span></div>
</div>
<p>Đường đi của một request sau khi chuyển xong:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trình duyệt</span><span class="lz-v">Gọi <code>labflow.test/api/bookings</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Ingress controller</span><span class="lz-v">Thay container <code>proxy</code>; <code>/api</code> đi về Service <code>api</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Service api</span><span class="lz-v">Chỉ gửi tới Pod đang Ready.</span></div>
<div class="lz-layer"><span class="lz-k">Pod api</span><span class="lz-v">Đẩy việc vào <code>redis</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Pod worker</span><span class="lz-v">Lấy việc ra và gửi thông báo.</span></div>
</div>

<h3>16. Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu apply api trước khi có Secret?</strong> Container không được tạo cho tới khi Secret xuất hiện. Không mất gì, nhưng rollout (đợt cập nhật) đứng.</li>
<li><strong>Nếu phát hành bản api cần cột mới mà Job chưa xong?</strong> Bản mới chạy trên bảng cũ và lỗi. Pipeline phải chờ Job, và thay đổi bảng phải tương thích với cả bản cũ lẫn mới.</li>
<li><strong>Nếu xoá Pod <code>db-0</code>?</strong> StatefulSet tạo lại <code>db-0</code> và gắn lại đúng PVC. Đây không phải sao lưu: xoá nhầm dữ liệu thì ổ vẫn giữ dữ liệu đã bị xoá.</li>
<li><strong>Kẻ xấu nhìn gì?</strong> Cổng cơ sở dữ liệu mở ra Internet (một dòng <code>ports: "5432:5432"</code> là đủ, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">cách Docker đi vòng qua tường lửa</a>), và mật khẩu nằm trong Git. Phòng: db và redis chỉ có Service nội bộ; Secret tạo ngoài kho mã; đọc mọi tệp sinh tự động trước khi commit. Trong cụm, mặc định Pod nào cũng gọi được <code>db</code>; chặn bằng <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>. Redis ở bài này cũng chưa đặt mật khẩu.</li>
</ul>
<p>Bản chuyển đổi này chưa phải bản production: chưa siết quyền (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security</a>), chưa có sao lưu định kỳ, chưa có TLS ở Ingress.</p>

<h3>17. Với cuongthai.com: có nên chuyển không?</h3>
<div class="note-ct"><p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM. Ngày 18/08/2026, một ảnh backend dựng nhầm Dockerfile đã được tráo lên, khởi động lại vô tận, và API trả 502 khoảng bảy phút. Với Deployment đặt <code>maxUnavailable: 0</code> và readiness probe, Pod của ảnh hỏng không bao giờ Ready, nên Pod cũ tiếp tục phục vụ. Nhưng ngày 02/07/2026, production chạy bản dựng dở thiếu route <code>/api/v1/gifs</code>: một probe <code>/readyz</code> sẽ <em>không</em> bắt được, vẫn cần smoke-test (gọi thử các đường chính sau deploy). Và ngày 03/07/2026, hai quy trình deploy đua nhau làm schema đi sau ảnh mới: <code>kubectl apply</code> cũng không phải ổ khoá, thứ tự migration vẫn do bạn giữ.</p></div>
<p>Một VPS vẫn đủ khi một máy chịu được tải, chấp nhận gián đoạn lúc máy hỏng, và một người vận hành. Việc kiểm kê ở bài này vẫn có ích ngay trên Compose: tách bí mật, tách liveness với readiness, để app tự thử lại, tắt êm. Chỉ chuyển sang Kubernetes khi bạn thật sự cần nhiều máy, tự lành giữa các máy, hoặc công ty đã có cụm.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chuyển từng service, chạy song song bản cũ, có kế hoạch quay lại trước khi chuyển lưu lượng.</li>
<li>Manifest nằm trong Git và được review như mã. Đầu ra của công cụ chuyển đổi là bản nháp, không commit nguyên.</li>
<li>Dev, staging, prod tách namespace hoặc tách cụm; khác nhau bằng overlay hoặc values (<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-2-helm-chart">bài 11.2</a>).</li>
<li>Không <code>apply</code> tay lên production; CI hoặc GitOps làm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">bài 11.3</a>). Dev thường chỉ có quyền đọc production.</li>
<li>Cơ sở dữ liệu hay được giữ ở dịch vụ quản lý, ngoài cụm; chỉ chuyển phần không trạng thái trước.</li>
<li>Có runbook (sổ tay xử lý) cho CrashLoopBackOff và OOMKilled trước ngày chuyển.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “<code>command</code> trong Compose tương ứng gì trong Kubernetes?”</strong> Trả lời mẫu: “Là <code>args</code>, vì nó thay <code>CMD</code>. <code>command</code> của Kubernetes thay <code>ENTRYPOINT</code>.” Đào sâu: “Vì sao nhầm thì lỗi?” Vì runtime coi tham số đầu tiên là tên chương trình. Lỗi hay gặp: bảo hai chữ <code>command</code> là một.</p>
<p><strong>Fresher — “Kompose xong thì apply được chưa?”</strong> Trả lời mẫu: “Đó là bản nháp. Em soát Service, bí mật, loại workload, probe, ổ đĩa, tài nguyên.” Đào sâu: “Vì sao công cụ không tự làm được?” Vì các điều đó là ý định, không ghi trong file Compose. Lỗi hay gặp: coi YAML đúng cú pháp là hệ thống đúng.</p>
<p><strong>1–2 năm — “Không có <code>depends_on</code> thì api chờ db thế nào?”</strong> Trả lời mẫu: “App tự thử lại và readiness báo chưa sẵn sàng; việc một lần thì dùng initContainer; thứ tự phát hành do pipeline.” Đào sâu: “Vì sao không để nó chết rồi khởi động lại?” Vì khoảng chờ tăng dần làm hồi phục chậm hơn và log đầy lỗi giả. Lỗi hay gặp: chèn <code>sleep 30</code>.</p>
<p><strong>3+ năm — “Chuyển một hệ Compose đang có dữ liệu sang Kubernetes ra sao?”</strong> Trả lời mẫu: “Kiểm kê, chuyển phần không trạng thái trước, db quyết định riêng; diễn tập chuyển dữ liệu và đo thời gian ngừng ghi; chuyển lưu lượng sau cùng, giữ bản cũ để quay lại.” Đào sâu: “Vì sao quay lại khó sau khi bản mới đã nhận ghi?” Vì dữ liệu mới chỉ có ở bên mới; phải có cách đưa ngược về. Lỗi hay gặp: chỉ nói chuyện YAML, quên dữ liệu.</p>

<h3>📦 Các tệp còn lại</h3>
<p>Đặt cạnh <code>compose.yaml</code> theo đúng đường dẫn: <code>nginx.conf</code>, <code>app/</code>, <code>k8s/</code>, và các tệp <code>.mjs</code>.</p>
<p><code>nginx.conf</code>, <code>app/Dockerfile</code>, <code>app/server.mjs</code>:</p>
<p>📄 <code>nginx.conf</code></p>
<pre><code class="language-text">server {
  listen 80;
  location /api/ { proxy_pass http://api:3000/; }
  location /     { proxy_pass http://web:3000; }
}</code></pre>
<p>📄 <code>app/Dockerfile</code></p>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY server.mjs .
USER node
ENTRYPOINT ["node", "server.mjs"]
CMD ["api"]</code></pre>
<p>📄 <code>app/server.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';
import net from 'node:net';

const role = process.argv[2] ?? 'api';
const env = process.env;

function port(name, fallback) {
  const raw = env[name] ?? String(fallback);
  const n = Number(raw);
  if (!Number.isInteger(n)) {
    console.error(&#96;FATAL &#36;{name}="&#36;{raw}" is not a number&#96;);
    process.exit(1);
  }
  return n;
}

const PORT = port('PORT', 3000);
const redis = { host: env.REDIS_HOST ?? 'redis', port: port('REDIS_PORT', 6379) };
const db = { host: env.DB_HOST ?? 'db', port: port('DB_PORT', 5432) };

function talk(target, payload) {
  return new Promise((resolve, reject) =&gt; {
    const s = net.connect(target);
    s.setTimeout(800, () =&gt; s.destroy(new Error('timeout')));
    s.once('error', reject);
    s.once('connect', () =&gt; {
      if (!payload) { s.end(); return resolve(''); }
      s.write(payload);
      s.once('data', (d) =&gt; { s.end(); resolve(d.toString()); });
    });
  });
}

const resp = (...a) =&gt; &#96;*&#36;{a.length}&#92;r&#92;n&#96; + a.map((x) =&gt; &#96;$&#36;{Buffer.byteLength(x)}&#92;r&#92;n&#36;{x}&#92;r&#92;n&#96;).join('');

if (role === 'worker') {
  let stop = false;
  process.on('SIGTERM', () =&gt; { stop = true; });
  console.log('worker started');
  while (!stop) {
    try {
      const r = await talk(redis, resp('LPOP', 'notify'));
      if (!r.startsWith('$-1')) console.log(&#96;worker: notify &#36;{r.split('&#92;r&#92;n')[1]}&#96;);
    } catch (e) {
      console.log(&#96;worker: redis unavailable (&#36;{e.code ?? e.message})&#96;);
    }
    await new Promise((r) =&gt; setTimeout(r, Number(env.POLL_MS ?? 2000)));
  }
  console.log('worker stopped cleanly');
} else {
  const server = http.createServer(async (req, res) =&gt; {
    const url = new URL(req.url, 'http://x');
    const path = url.pathname.replace(/^&#92;/api(?=&#92;/|$)/, '') || '/';
    const send = (code, body) =&gt; { res.writeHead(code, { connection: 'close' }); res.end(body + '&#92;n'); };
    if (path === '/healthz') return send(200, 'alive');
    if (role === 'web') return send(200, path === '/readyz' ? 'ready' : 'LabFlow web');
    try {
      if (path === '/readyz') {
        await talk(redis, resp('PING'));
        await talk(db);
        return send(200, 'ready');
      }
      if (path === '/bookings' &amp;&amp; req.method === 'POST') {
        await talk(redis, resp('RPUSH', 'notify', url.searchParams.get('room') ?? 'A1'));
        return send(201, 'booked');
      }
      send(404, 'not found');
    } catch (e) {
      send(503, &#96;dependency down: &#36;{e.code ?? e.message}&#96;);
    }
  });
  server.listen(PORT, () =&gt; console.log(&#96;&#36;{role} listening on &#36;{PORT}&#96;));
  process.on('SIGTERM', () =&gt; {
    console.log(&#96;&#36;{role}: SIGTERM, closing&#96;);
    server.close(() =&gt; process.exit(0));
  });
}</code></pre>
<p><code>k8s/namespace.yaml</code>, <code>k8s/web.yaml</code>, <code>k8s/schema.sql</code>, <code>k8s/kustomization.yaml</code>:</p>
<p>📄 <code>k8s/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow</code></pre>
<p>📄 <code>k8s/web.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      enableServiceLinks: false
      containers:
        - name: web
          image: labflow-mini:1.0
          args: ["web"]
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }</code></pre>
<p>📄 <code>k8s/schema.sql</code></p>
<pre><code class="language-sql">CREATE TABLE IF NOT EXISTS booking (
  id   serial PRIMARY KEY,
  room text NOT NULL,
  at   timestamptz NOT NULL DEFAULT now()
);</code></pre>
<p>📄 <code>k8s/kustomization.yaml</code></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: labflow
resources:
  - namespace.yaml
  - db.yaml
  - redis.yaml
  - migrate.yaml
  - api.yaml
  - worker.yaml
  - web.yaml
  - ingress.yaml
configMapGenerator:
  - name: labflow-config
    literals:
      - DB_HOST=db
      - REDIS_HOST=redis
  - name: labflow-schema
    files:
      - schema.sql</code></pre>
<p><code>lib.mjs</code>, <code>02-dich-may-moc.mjs</code>, <code>05-chay-app.mjs</code>, <code>06-dung-manifest.mjs</code>:</p>
<p>📄 <code>lib.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

export const HERE = path.dirname(new URL(import.meta.url).pathname);
export const read = (f) =&gt; fs.readFileSync(path.join(HERE, f), 'utf8');
export const compose = () =&gt; yaml.load(read('compose.yaml'));

export function manifests(dir) {
  if (fs.existsSync(path.join(dir, 'kustomization.yaml'))) {
    const out = execFileSync('kubectl', ['kustomize', dir], {
      encoding: 'utf8',
      env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
    });
    return yaml.loadAll(out).filter(Boolean);
  }
  return fs.readdirSync(dir)
    .filter((f) =&gt; /&#92;.ya?ml$/.test(f))
    .sort()
    .flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(path.join(dir, f), 'utf8')))
    .filter(Boolean)
    .flatMap((d) =&gt; (d.kind === 'List' ? d.items : [d]));
}</code></pre>
<p>📄 <code>02-dich-may-moc.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { compose, HERE } from './lib.mjs';

const out = path.join(HERE, 'naive');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);

console.log('Bản dịch MÁY MÓC 1:1 tự viết cho bài này (đây KHÔNG phải Kompose)');
for (const [name, s] of Object.entries(compose().services)) {
  const container = { name, image: s.image };
  if (s.command) container.command = s.command;
  if (s.environment) container.env = Object.entries(s.environment).map(([k, v]) =&gt; ({ name: k, value: String(v) }));
  const memory = s.deploy?.resources?.limits?.memory;
  if (memory) container.resources = { limits: { memory } };

  const named = (s.volumes ?? []).map((v) =&gt; v.split(':')).filter(([src]) =&gt; !src.startsWith('.'));
  if (named.length) container.volumeMounts = named.map(([src, dst]) =&gt; ({ name: src, mountPath: dst }));
  const docs = [{
    apiVersion: 'apps/v1', kind: 'Deployment', metadata: { name },
    spec: {
      selector: { matchLabels: { app: name } },
      template: {
        metadata: { labels: { app: name } },
        spec: {
          containers: [container],
          ...(named.length &amp;&amp; { volumes: named.map(([src]) =&gt; ({ name: src, persistentVolumeClaim: { claimName: src } })) }),
        },
      },
    },
  }];
  for (const [src] of named) docs.push({
    apiVersion: 'v1', kind: 'PersistentVolumeClaim', metadata: { name: src },
    spec: { accessModes: ['ReadWriteOnce'], resources: { requests: { storage: '1Gi' } } },
  });
  if (s.ports) docs.push({
    apiVersion: 'v1', kind: 'Service', metadata: { name },
    spec: { selector: { app: name }, ports: s.ports.map((p) =&gt; ({ port: Number(p.split(':').at(-1)) })) },
  });
  fs.writeFileSync(path.join(out, &#96;&#36;{name}.yaml&#96;), docs.map((d) =&gt; yaml.dump(d)).join('---&#92;n'));
  console.log(&#96;  &#36;{name.padEnd(8)} -&gt; &#36;{docs.map((d) =&gt; d.kind).join(' + ')}&#96;);
}</code></pre>
<p>📄 <code>05-chay-app.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { HERE } from './lib.mjs';

const APP = path.join(HERE, 'app/server.mjs');
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const queue = [];

const fakeRedis = net.createServer((s) =&gt; s.on('data', (d) =&gt; {
  const p = d.toString().split('&#92;r&#92;n');
  if (p[2] === 'PING') s.write('+PONG&#92;r&#92;n');
  if (p[2] === 'RPUSH') { queue.push(p[6]); s.write(&#96;:&#36;{queue.length}&#92;r&#92;n&#96;); }
  if (p[2] === 'LPOP') { const v = queue.shift(); s.write(v ? &#96;$&#36;{v.length}&#92;r&#92;n&#36;{v}&#92;r&#92;n&#96; : '$-1&#92;r&#92;n'); }
}));
const fakeDb = net.createServer((s) =&gt; s.on('error', () =&gt; {}));

const env = { PATH: process.env.PATH, PORT: '19901', REDIS_HOST: '127.0.0.1', REDIS_PORT: '19902', DB_HOST: '127.0.0.1', DB_PORT: '19903', POLL_MS: '100' };
const children = [];
function run(role, extra = {}) {
  const child = spawn(process.execPath, [APP, role], { env: { ...env, ...extra } });
  child.stdout.on('data', (d) =&gt; process.stdout.write(&#96;    | &#36;{d}&#96;));
  child.stderr.on('data', (d) =&gt; process.stdout.write(&#96;    | &#36;{d}&#96;));
  child.done = new Promise((r) =&gt; child.once('exit', (code, signal) =&gt; r(code ?? signal)));
  children.push(child);
  return child;
}
const call = (p, method = 'GET') =&gt; new Promise((resolve, reject) =&gt; {
  const req = http.request({ host: '127.0.0.1', port: 19901, path: p, method, agent: false }, (res) =&gt; {
    let body = '';
    res.on('data', (d) =&gt; { body += d; });
    res.on('end', () =&gt; resolve(&#96;&#36;{res.statusCode} &#36;{body.trim()}&#96;));
  });
  req.on('error', reject);
  req.end();
});

const guard = setTimeout(() =&gt; process.exit(2), 15000);
try {
  await new Promise((r) =&gt; fakeRedis.listen(19902, '127.0.0.1', r));
  await new Promise((r) =&gt; fakeDb.listen(19903, '127.0.0.1', r));
  console.log('CHẠY THẬT app/server.mjs trên 127.0.0.1 (redis và db là bản giả)');

  console.log('&#92;n1) api và worker khởi động');
  const api = run('api');
  const worker = run('worker');
  await sleep(500);
  console.log(&#96;  GET /healthz       -&gt; &#36;{await call('/healthz')}&#96;);
  console.log(&#96;  GET /readyz        -&gt; &#36;{await call('/readyz')}&#96;);
  console.log(&#96;  POST /api/bookings -&gt; &#36;{await call('/api/bookings?room=B203', 'POST')}&#96;);
  await sleep(400);

  console.log('&#92;n2) tắt db');
  await new Promise((r) =&gt; fakeDb.close(r));
  console.log(&#96;  GET /readyz        -&gt; &#36;{await call('/readyz')}&#96;);
  console.log(&#96;  GET /healthz       -&gt; &#36;{await call('/healthz')}&#96;);

  console.log('&#92;n3) gửi SIGTERM như khi Pod bị thay');
  api.kill('SIGTERM');
  console.log(&#96;  api thoát mã &#36;{await api.done}&#96;);
  worker.kill('SIGTERM');
  console.log(&#96;  worker thoát mã &#36;{await worker.done}&#96;);

  console.log('&#92;n4) bị tiêm REDIS_PORT kiểu service link');
  const bad = run('api', { REDIS_PORT: 'tcp://10.96.0.12:6379' });
  console.log(&#96;  api thoát mã &#36;{await bad.done}&#96;);
} finally {
  for (const child of children) child.kill('SIGKILL');
  fakeRedis.close();
  fakeDb.close();
  clearTimeout(guard);
}</code></pre>
<p>📄 <code>06-dung-manifest.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { manifests, HERE } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
console.log('$ kubectl create secret generic labflow-secret --from-literal=DB_PASSWORD=chi-de-hoc --dry-run=client -o yaml');
process.stdout.write(execFileSync('kubectl', ['create', 'secret', 'generic', 'labflow-secret', '-n', 'labflow',
  '--from-literal=DB_PASSWORD=chi-de-hoc', '--dry-run=client', '-o', 'yaml'], { encoding: 'utf8', env }));

console.log('&#92;n$ kubectl kustomize k8s/   (đọc lại bằng js-yaml)');
const docs = manifests(path.join(HERE, 'k8s'));
for (const d of docs) console.log(&#96;  &#36;{d.kind.padEnd(22)} &#36;{d.metadata.name}&#96;);
console.log(&#96;  tổng: &#36;{docs.length} đối tượng&#96;);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-dich-may-moc.mjs</code> rồi <code>03-soat.mjs</code> trên <code>naive/</code>. Chọn ba dòng, tự giải thích hậu quả của từng dòng.</li>
<li>Trong <code>k8s/api.yaml</code>, đổi <code>args: ["api"]</code> thành <code>command: ["api"]</code> và đổi giới hạn <code>256Mi</code> thành <code>256m</code>. Chạy <code>03-soat.mjs</code>, đọc kết quả, rồi sửa lại.</li>
<li>Chạy <code>07-thu-tu-khoi-dong.mjs 5</code> và <code>07-thu-tu-khoi-dong.mjs 100</code>. So cách A với cách B.</li>
<li>Trên cụm kind: đưa LabFlow lên theo mục 13, đặt một phòng, xoá Pod <code>db-0</code> rồi đếm lại số dòng của bảng <code>booking</code>. (API bài này chỉ đẩy vào hàng đợi, nên hãy tự chèn một dòng trước khi xoá: <code>kubectl -n labflow exec db-0 -- psql -U app -d app -c "INSERT INTO booking(room) VALUES ('B203');"</code>)</li>
</ol><p><strong>Đạt khi:</strong> bước 2 báo đúng 2 chỗ phải sửa (<code>ĐƠN VỊ</code> và <code>LỆNH</code>), sửa lại thì còn 0; ở bước 3 bạn thấy cách A nối được ở giây 12 và 155, cách B Ready ở giây 5 và 100; ở bước 4 dòng bạn chèn vẫn còn sau khi <code>db-0</code> được tạo lại.</p></div>
<p>Kết quả bước 2 và 3 khi chạy thử trên máy soạn (bước 2 chạy trên bản sao của <code>k8s/</code> nên tên thư mục khác):</p>
<div class="out">Soát _ban-sao/ : 15 đối tượng, 2 chỗ phải sửa
  [ĐƠN VỊ] api: memory "256m" là mili-byte, không phải mebibyte
  [LỆNH] api: command của Compose phải thành args, không phải command</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Giả định: db nhận kết nối từ giây 5; mỗi lần api chết mất 1 giây

A) api thoát ngay khi không thấy db
  lần 1: giây 0 -&gt; chết; chờ 0 giây
  lần 2: giây 1 -&gt; chết; chờ 10 giây
  lần 3: giây 12 -&gt; nối được, chạy tiếp

B) api ở lại, readiness hỏi mỗi 5 giây
  0 lần khởi động lại; Ready ở giây 5</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — back-off khởi động lại theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Giả định: db nhận kết nối từ giây 100; mỗi lần api chết mất 1 giây

A) api thoát ngay khi không thấy db
  lần 1: giây 0 -&gt; chết; chờ 0 giây
  lần 2: giây 1 -&gt; chết; chờ 10 giây
  lần 3: giây 12 -&gt; chết; chờ 20 giây
  lần 4: giây 33 -&gt; chết; chờ 40 giây
  lần 5: giây 74 -&gt; chết; chờ 80 giây
  lần 6: giây 155 -&gt; nối được, chạy tiếp

B) api ở lại, readiness hỏi mỗi 5 giây
  0 lần khởi động lại; Ready ở giây 100</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Manifest (tệp khai báo)</span><span class="v">YAML mô tả đối tượng bạn muốn cụm giữ.</span></div>
<div class="kv"><span class="k">Kompose (công cụ chuyển đổi)</span><span class="v">Đổi file Compose thành manifest nháp.</span></div>
<div class="kv"><span class="k">command / args (chương trình / tham số)</span><span class="v">Thay ENTRYPOINT / CMD của ảnh.</span></div>
<div class="kv"><span class="k">Service link (biến tiêm từ Service)</span><span class="v">Biến môi trường tự sinh cho mỗi Service có sẵn.</span></div>
<div class="kv"><span class="k">initContainer (container khởi tạo)</span><span class="v">Chạy xong rồi container chính mới chạy.</span></div>
<div class="kv"><span class="k">Recreate (tắt rồi mới tạo)</span><span class="v">Kiểu cập nhật không cho hai bản cùng tồn tại khi rollout.</span></div>
<div class="kv"><span class="k">Job (việc chạy một lần)</span><span class="v">Chạy tới khi thành công rồi dừng.</span></div>
<div class="kv"><span class="k">Dump / restore (xuất / nạp dữ liệu)</span><span class="v">Cách chuyển dữ liệu sang ổ mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm kê file Compose trước; <code>depends_on</code> và <code>build</code> không có chỗ tương ứng.</li>
<li>Compose <code>command</code> thành <code>args</code>; <code>entrypoint</code> thành <code>command</code>.</li>
<li>Bộ nhớ viết <code>Mi</code>, đừng chép <code>256m</code>; nhớ cả <code>enableServiceLinks: false</code>.</li>
<li>Chạy mãi là Deployment, có dữ liệu cần tính ổ đĩa, chạy một lần là Job.</li>
<li>Công cụ chuyển đổi cho bản nháp; ý định thì bạn phải tự viết.</li>
<li>Dữ liệu không tự đi theo manifest: dump, restore, đếm lại.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/translate-compose-kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Translate a Docker Compose File</span><span class="lc-sub">Hướng dẫn chính thức dùng Kompose.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/inject-data-application/define-command-argument-container/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Command và args cho container</span><span class="lc-sub">Bảng đối chiếu với ENTRYPOINT và CMD.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">📞</span>
  <span class="lc-body"><span class="lc-title">Service</span><span class="lc-sub">Đọc mục biến môi trường và headless Service.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Quản lý tài nguyên container</span><span class="lc-sub">Đơn vị CPU và bộ nhớ.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Packaging as a Helm chart|||11.2 — Đóng gói thành Helm chart",
      slug: "k8s-11-2-helm-chart",
      type: "LESSON",
      isFreePreview: true,
      description: "Đóng trọn LabFlow thành một Helm chart với values dev/prod: so bản dựng với manifest cũ, lược đồ chặn cấu hình sai, hook migration đúng chỗ, giữ dữ liệu và nhận lại hệ đang chạy.",
      content: `${SL('k8s-11-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Capstone project</span>
<h2>A good chart packages all of LabFlow without changing its behaviour, then exposes only what really differs between dev and prod</h2>
<p class="lead">In <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">lesson 11.1</a> you ended with 15 Kubernetes objects for LabFlow (a lab booking app). This lesson turns them into one Helm chart (an installable package) with two values files (parameter files) for dev (development) and prod (the live system). Afterwards you can prove the chart did not change the app, block bad configuration before it reaches the cluster, run the migration (table structure change) at the right moment and keep your data.</p>
<div class="callout warn"><p><strong>This lesson does not teach Helm from scratch again.</strong> Templates, values precedence, <code>helm rollback</code>, checksums and hooks are in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a>, on a chart that only had the API. Here it is the whole system, with data. Quick reminder: a <strong>chart</strong> is a folder of YAML templates plus default values; a <strong>release</strong> is one installation of a chart in a cluster, with a name and a history.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5 — multiple files: dev and prod</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploying to a VPS 14.1 — one image, many configurations</a>: keep one shared description, let each environment state only its differences, and move the same image through the environments. This lesson applies that idea to Helm.</p></div>
<p>You need <code>helm</code>, <code>kubectl</code>, <code>tar</code>, Node 22 or newer, <code>npm install js-yaml@4</code> in the project folder, and the <code>chay/k8s-11-1-chuyen-doi/k8s/</code> folder from lesson 11.1. The Node programs run <em>without a cluster</em>; real installation needs the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Every printed result comes from the authoring machine (macOS arm64, Node 26.8.1, Helm 3.19.0). If you have Helm 4, see the renamed flags in lesson 7.1. Program messages are in Vietnamese; the text around each block explains them.</p>

<h3>1. From a pile of paper to a branch-opening kit</h3>
<p><strong>Analogy:</strong> the manifests of lesson 11.1 are the file of <em>one</em> restaurant branch, with every number written in ink. A chart is the template file: how the kitchen is organised stays, while the number of cooks, the address and the size of the storeroom are left blank for each branch. The hard part is not cutting blanks. It is knowing <em>where</em> to cut them, and being sure the restaurant still runs the same afterwards.</p>
<p>Five steps, each one only after the previous one passes:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Package as is</div><div class="lz-nsub">Default values render exactly what lesson 11.1 wrote.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Split dev and prod</div><div class="lz-nsub">Two small values files, differences only.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Add gates</div><div class="lz-nsub">A values schema and a pre-upgrade checker.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Handle the stateful part</div><div class="lz-nsub">Migration, disks, uninstall.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ship to the cluster</div><div class="lz-nsub">Fresh install for dev, and adoption of what 11.1 applied.</div></div></div>
</div>

<h3>2. Deciding what becomes a value</h3>
<p>Every knob is something you must test and explain. Open one only when two environments truly need to differ.</p>
<table><thead><tr><th>Item</th><th>Put in values?</th><th>Why</th></tr></thead><tbody>
<tr><td>Replica count, requests/limits (reserved share / ceiling)</td><td>Yes</td><td>Load differs.</td></tr>
<tr><td>Image name, tag (image version label)</td><td>Yes</td><td>Changes every release; prod pulls from a registry (image store).</td></tr>
<tr><td>Domain, TLS (HTTPS encryption)</td><td>Yes</td><td>One address per environment.</td></tr>
<tr><td>Password</td><td><strong>Only the Secret name</strong></td><td>Values live in Git and in the release history.</td></tr>
<tr><td>Service names <code>db</code>, <code>redis</code>, <code>api</code></td><td>No</td><td>The code and the Ingress rules call exactly these names.</td></tr>
<tr><td>Selector (how an object finds its Pods)</td><td>No</td><td>Cannot be edited after creation.</td></tr>
<tr><td>Image <code>postgres:17</code></td><td>No</td><td>A new PostgreSQL major version needs a data move, not a one-line change.</td></tr>
<tr><td>Probe paths, <code>args</code></td><td>No</td><td>They are the code's contract, the same everywhere.</td></tr>
</tbody></table>
<p>Fixed names have a price: <strong>only one release per namespace</strong> (a separate compartment in the cluster). A second release in the same place collides on names. For LabFlow, dev and prod already live in separate namespaces (or clusters), so this is acceptable. A chart that many teams install side by side must add the release name to object names, like the chart in lesson 7.1.</p>

<h3>3. The chart layout</h3>
<pre><code class="language-text">chay/k8s-11-2-helm-chart/
  labflow/                  chart
    Chart.yaml  values.yaml  values.schema.json  .helmignore
    files/schema.sql        (copied unchanged from lesson 11.1)
    templates/  _helpers.tpl config.yaml api.yaml web.yaml worker.yaml
                db.yaml redis.yaml migrate.yaml ingress.yaml NOTES.txt
  envs/  values-dev.yaml  values-prod.yaml
  hz.mjs  01-…08-*.mjs</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow
description: LabFlow mini - api, web, worker, PostgreSQL, Redis
type: application
version: 0.1.0
appVersion: "1.0"</code></pre>
<p><code>version</code> numbers the chart package, <code>appVersion</code> numbers the app. The default <code>values.yaml</code> <strong>deliberately matches</strong> the numbers of lesson 11.1:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/values.yaml</code></strong></p>
<pre><code class="language-yaml">environment: dev

image:
  repository: labflow-mini
  tag: ""

existingSecret: labflow-secret

config:
  pollMs: ""

api:
  replicas: 2
  resources:
    requests: { cpu: 100m, memory: 128Mi }
    limits: { cpu: 500m, memory: 256Mi }
  autoscaling:
    enabled: false
    maxReplicas: 6
    cpuPercent: 70
  pdb:
    enabled: false

web:
  replicas: 2
  resources:
    requests: { cpu: 50m, memory: 64Mi }
    limits: { memory: 128Mi }

worker:
  replicas: 1
  resources:
    requests: { cpu: 50m, memory: 64Mi }
    limits: { memory: 128Mi }

db:
  storage: 1Gi
  resources:
    requests: { cpu: 100m, memory: 256Mi }
    limits: { memory: 512Mi }

redis:
  storage: 1Gi
  resources:
    requests: { cpu: 50m, memory: 64Mi }
    limits: { memory: 256Mi }

ingress:
  enabled: true
  className: traefik
  host: labflow.test
  tlsSecret: ""</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/_helpers.tpl</code></strong></p>
<pre><code class="language-text">{{- define "labflow.labels" -}}
app.kubernetes.io/part-of: labflow
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end -}}

{{- define "labflow.image" -}}
{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}
{{- end -}}</code></pre>
<p>The API template is the one to read closely. It holds a Service, a Deployment, and two objects that appear only when enabled: an HPA (adds or removes replicas with load, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>) and a PDB (how many Pods may be absent during maintenance, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>).</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/api.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector: { app: api }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  {{- if not .Values.api.autoscaling.enabled }}
  replicas: {{ .Values.api.replicas }}
  {{- end }}
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/config.yaml") . | sha256sum }}
    spec:
      enableServiceLinks: false
      containers:
        - name: api
          image: {{ include "labflow.image" . }}
          args: ["api"]
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef: { name: labflow-config }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
            - name: DATABASE_URL
              value: postgresql://app:$(DB_PASSWORD)@db:5432/app
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
          resources: {{- toYaml .Values.api.resources | nindent 12 }}
{{- if .Values.api.autoscaling.enabled }}
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: {{ .Values.api.replicas }}
  maxReplicas: {{ .Values.api.autoscaling.maxReplicas }}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: {{ .Values.api.autoscaling.cpuPercent }} }
{{- end }}
{{- if .Values.api.pdb.enabled }}
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: api }
{{- end }}</code></pre>
<ul>
<li>Helm labels sit only in object <code>metadata</code>. The selector and Pod labels are still <code>app: api</code>.</li>
<li>With the HPA on, the template <strong>drops the <code>replicas</code> line entirely</strong>. If it stayed, every chart upgrade would pull the Pod count back to the number in Git, fighting the HPA.</li>
<li><code>toYaml … | nindent 12</code> pours the whole <code>resources</code> block from values at the right indentation.</li>
</ul>
<p>The ConfigMap (plain configuration) keeps a fixed name; the <code>checksum/config</code> hash on the Pod replaces Pods when configuration changes (instead of Kustomize's hash suffix in 11.1).</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/config.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
  labels: {{- include "labflow.labels" . | nindent 4 }}
data:
  DB_HOST: db
  REDIS_HOST: redis
  {{- with .Values.config.pollMs }}
  POLL_MS: {{ . | quote }}
  {{- end }}</code></pre>
<p>Web, worker and Ingress (HTTP routing rules into the cluster). The <code>tls</code> block exists only when you name the Secret holding the certificate:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/web.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: web
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector: { app: web }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.web.replicas }}
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      enableServiceLinks: false
      containers:
        - name: web
          image: {{ include "labflow.image" . }}
          args: ["web"]
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          resources: {{- toYaml .Values.web.resources | nindent 12 }}</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/worker.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.worker.replicas }}
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/config.yaml") . | sha256sum }}
    spec:
      enableServiceLinks: false
      containers:
        - name: worker
          image: {{ include "labflow.image" . }}
          args: ["worker"]
          envFrom:
            - configMapRef: { name: labflow-config }
          resources: {{- toYaml .Values.worker.resources | nindent 12 }}</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/ingress.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  ingressClassName: {{ .Values.ingress.className }}
  {{- with .Values.ingress.tlsSecret }}
  tls:
    - hosts: [{{ $.Values.ingress.host | quote }}]
      secretName: {{ . }}
  {{- end }}
  rules:
    - host: {{ .Values.ingress.host }}
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service: { name: api, port: { number: 3000 } }
          - path: /
            pathType: Prefix
            backend:
              service: { name: web, port: { number: 3000 } }
{{- end }}</code></pre>
<p>The two files with data. Note the annotation (a note attached to an object) <code>helm.sh/resource-policy: keep</code> on the Redis disk, explained in section 10.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/db.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: db
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  clusterIP: None
  selector: { app: db }
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      enableServiceLinks: false
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: app
            - name: POSTGRES_DB
              value: app
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "app"]
            periodSeconds: 5
          resources: {{- toYaml .Values.db.resources | nindent 12 }}
          volumeMounts:
            - name: pgdata
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: pgdata
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: {{ .Values.db.storage }} }</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/redis.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: redis
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector: { app: redis }
  ports:
    - port: 6379
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: redisdata
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/resource-policy: keep
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests: { storage: {{ .Values.redis.storage }} }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels: { app: redis }
  template:
    metadata:
      labels: { app: redis }
    spec:
      enableServiceLinks: false
      containers:
        - name: redis
          image: redis:7
          args: ["redis-server", "--appendonly", "yes"]
          ports:
            - containerPort: 6379
          readinessProbe:
            exec:
              command: ["redis-cli", "ping"]
          resources: {{- toYaml .Values.redis.resources | nindent 12 }}
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: redisdata</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/NOTES.txt</code></strong></p>
<pre><code class="language-text">Release {{ .Release.Name }} ({{ .Values.environment }}), revision {{ .Release.Revision }}.
Secret "{{ .Values.existingSecret }}" must exist in namespace {{ .Release.Namespace }}.
Check: kubectl -n {{ .Release.Namespace }} get pods</code></pre>

<h3>4. Package and check</h3>
<p><strong><code>chay/k8s-11-2-helm-chart/hz.mjs</code></strong></p>
<pre><code class="language-javascript">// Shared part: call the real helm and kubectl (no cluster needed).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import yaml from 'js-yaml';

export const HERE = path.relative(process.cwd(), path.dirname(new URL(import.meta.url).pathname));
export const CHART = path.join(HERE, 'labflow');
export const envFile = (n) =&gt; path.join(HERE, 'envs', &#96;values-&#36;{n}.yaml&#96;);

const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};
export const run = (cmd, args) =&gt;
  execFileSync(cmd, args, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] });
export const helm = (...a) =&gt; run('helm', a);

export function render(...extra) {
  const out = helm('template', 'labflow', CHART, '-n', 'labflow', ...extra);
  return yaml.loadAll(out).filter(Boolean);
}
export const id = (d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;;
export const isHook = (d) =&gt; Boolean(d.metadata.annotations?.['helm.sh/hook']);</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/01-dong-goi.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — lint, render with default values, package into a .tgz file.
import fs from 'node:fs';
import { helm, run, render, id, isHook, CHART } from './hz.mjs';

process.stdout.write(helm('lint', CHART));

console.log('&#92;nĐối tượng chart sinh ra (giá trị mặc định):');
const docs = render();
for (const d of docs) console.log(&#96;  &#36;{id(d).padEnd(32)}&#36;{isHook(d) ? 'hook' : ''}&#96;.trimEnd());
console.log(&#96;  tổng: &#36;{docs.length}&#96;);

fs.mkdirSync('tmp/goi-11-2', { recursive: true });
helm('package', CHART, '-d', 'tmp/goi-11-2');
const tgz = 'tmp/goi-11-2/labflow-0.1.0.tgz';
console.log('&#92;nTrong labflow-0.1.0.tgz:');
for (const f of run('tar', ['-tzf', tgz]).trim().split('&#92;n').sort()) console.log(&#96;  &#36;{f}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/01-dong-goi.mjs</code></pre>
<div class="out">==&gt; Linting chay/k8s-11-2-helm-chart/labflow
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

Đối tượng chart sinh ra (giá trị mặc định):
  ConfigMap/labflow-config
  PersistentVolumeClaim/redisdata
  Service/api
  Service/db
  Service/redis
  Service/web
  Deployment/api
  Deployment/redis
  Deployment/web
  Deployment/worker
  StatefulSet/db
  Ingress/labflow
  ConfigMap/labflow-schema        hook
  Job/migrate                     hook
  tổng: 14

Trong labflow-0.1.0.tgz:
  labflow/.helmignore
  labflow/Chart.yaml
  labflow/files/schema.sql
  labflow/templates/NOTES.txt
  labflow/templates/_helpers.tpl
  labflow/templates/api.yaml
  labflow/templates/config.yaml
  labflow/templates/db.yaml
  labflow/templates/ingress.yaml
  labflow/templates/migrate.yaml
  labflow/templates/redis.yaml
  labflow/templates/web.yaml
  labflow/templates/worker.yaml
  labflow/values.schema.json
  labflow/values.yaml</div>
<p>The program really calls <code>helm lint</code>, <code>helm template</code> (render templates into YAML) and <code>helm package</code>. The list shows 14 objects, two of them marked <code>hook</code>, then the files inside the archive. The <code>.tgz</code> is a versioned archive you can push to a chart repository so others install exactly that version. <code>icon is recommended</code> is a hint, not an error.</p>
<p><code>helm package</code> packs <em>every</em> file in the chart folder, except what <code>.helmignore</code> excludes:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/.helmignore</code></strong></p>
<pre><code class="language-text">.git/
*.tgz
*.env
*.dump</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/08-goi-lot-tep.mjs</code></strong></p>
<pre><code class="language-javascript">// 08 — "helm package" packs every file in the chart folder except what .helmignore excludes.
import fs from 'node:fs';
import { helm, run, CHART } from './hz.mjs';

const tam = 'tmp/lot-11-2';
fs.rmSync(tam, { recursive: true, force: true });
fs.cpSync(CHART, &#96;&#36;{tam}/labflow&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/labflow/local.env&#96;, 'DB_PASSWORD=gia-de-thu&#92;n');
fs.writeFileSync(&#96;&#36;{tam}/labflow/labflow.dump&#96;, 'du lieu gia&#92;n');

function goi(ten) {
  helm('package', &#96;&#36;{tam}/labflow&#96;, '-d', tam);
  const la = run('tar', ['-tzf', &#96;&#36;{tam}/labflow-0.1.0.tgz&#96;]).split('&#92;n').filter((f) =&gt; /&#92;.(env|dump)$/.test(f));
  console.log(&#96;&#36;{ten}: &#36;{la.length ? &#96;LỌT &#36;{la.sort().join(', ')}&#96; : 'không có tệp .env/.dump trong gói'}&#96;);
}
goi('có .helmignore  ');
fs.rmSync(&#96;&#36;{tam}/labflow/.helmignore&#96;);
goi('không .helmignore');</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/08-goi-lot-tep.mjs</code></pre>
<div class="out">có .helmignore  : không có tệp .env/.dump trong gói
không .helmignore: LỌT labflow/labflow.dump, labflow/local.env</div>
<p>With <code>.helmignore</code> nothing leaks; without it both fake files are inside the package.</p>
<div class="callout danger"><p><strong>The attacker's view.</strong> A forgotten <code>.env</code> or database dump in the chart folder travels with the package to the repository, and whoever downloads the chart can read it. Defence: keep secrets out of the chart folder, keep <code>.helmignore</code>, and list the package contents before publishing. If it was already pushed, treat the secret as leaked and change it.</p></div>

<h3>5. Prove the chart did not change behaviour</h3>
<p>Rewriting 15 objects as templates makes it easy to drop a line. Do not check by eye. Compare the chart's render with the <code>kubectl kustomize</code> output of lesson 11.1:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — does the chart (default values) match the manifests of lesson 11.1?
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import yaml from 'js-yaml';
import { run, render, id, HERE } from './hz.mjs';

const goc = path.join(HERE, '..', 'k8s-11-1-chuyen-doi', 'k8s');
const cu = yaml.loadAll(run('kubectl', ['kustomize', goc])).filter(Boolean);
const moi = render();

// Kustomize adds hash suffixes to ConfigMap names and the old Job is migrate-v1: map to the chart's names.
const ten = (s) =&gt; s.replace(/^(labflow-(?:config|schema))-[a-z0-9]{10}$/, '$1').replace(/^migrate-v1$/, 'migrate');
const doiTen = (x) =&gt; Array.isArray(x) ? x.map(doiTen)
  : x &amp;&amp; typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) =&gt; [k, doiTen(v)]))
  : typeof x === 'string' ? ten(x) : x;

function khac(a, b, duong, ra) {
  if (isDeepStrictEqual(a, b)) return ra;
  const vat = (v) =&gt; v &amp;&amp; typeof v === 'object';
  if (vat(a) &amp;&amp; vat(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) khac(a[k], b[k], duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k, ra);
  } else ra.push(&#96;&#36;{a === undefined ? 'thêm' : b === undefined ? 'mất' : 'đổi'} &#36;{duong}&#96;);
  return ra;
}

const tim = new Map(moi.map((d) =&gt; [id(d), d]));
let giong = 0;
const lech = [];
for (const d of cu.map(doiTen)) {
  if (d.kind === 'Namespace') { console.log(&#96;&#36;{id(d)}: chart không tạo (dùng --create-namespace)&#96;); continue; }
  const m = tim.get(id(d));
  if (!m) { lech.push(&#96;&#36;{id(d)}: THIẾU trong chart&#96;); continue; }
  tim.delete(id(d));
  // compare only what decides behaviour: spec and data (skip metadata labels and annotations)
  const ra = khac(d.spec ?? d.data, m.spec ?? m.data, d.spec ? 'spec' : 'data', []);
  if (ra.length) lech.push(&#96;&#36;{id(d)}: &#36;{ra.join('; ')}&#96;);
  else giong++;
}
console.log(&#96;spec/data giống hệt: &#36;{giong} đối tượng&#96;);
console.log('khác:');
for (const l of lech) console.log(&#96;  &#36;{l}&#96;);
console.log(&#96;chart có thêm: &#36;{[...tim.keys()].join(', ') || 'không'}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs</code></pre>
<div class="out">Namespace/labflow: chart không tạo (dùng --create-namespace)
spec/data giống hệt: 12 đối tượng
khác:
  Deployment/api: thêm spec.template.metadata.annotations
  Deployment/worker: thêm spec.template.metadata.annotations
chart có thêm: không</div>
<p>12 objects are identical in <code>spec</code>/<code>data</code>. The two differences are the added checksum annotation, which is intentional; on a cluster it replaces the api and worker Pods once. The selectors and <code>volumeClaimTemplates</code> (the StatefulSet's disk request template) are unchanged, which is the condition for section 11 to adopt the running system.</p>
<p><strong>Limits of the comparison:</strong> it ignores labels and annotations in object <code>metadata</code>, and it normalises the ConfigMap and Job names first. In the chart the Job and the schema ConfigMap are hooks, so they run differently even though their contents match.</p>

<h3>6. Two values files: dev and prod</h3>
<p><strong><code>chay/k8s-11-2-helm-chart/envs/values-dev.yaml</code></strong></p>
<pre><code class="language-yaml">environment: dev
config:
  pollMs: "500"
api:
  replicas: 1
web:
  replicas: 1
ingress:
  host: dev.labflow.test</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/envs/values-prod.yaml</code></strong></p>
<pre><code class="language-yaml">environment: prod
image:
  repository: registry.example.com/labflow/labflow-mini
  tag: "1.0.0"
api:
  replicas: 3
  resources:
    requests: { cpu: 250m, memory: 256Mi }
    limits: { cpu: "1", memory: 512Mi }
  autoscaling:
    enabled: true
  pdb:
    enabled: true
db:
  storage: 10Gi
  resources:
    requests: { cpu: 500m, memory: 1Gi }
    limits: { memory: 1Gi }
ingress:
  host: labflow.example.com
  tlsSecret: labflow-tls</code></pre>
<p><code>registry.example.com</code> is a placeholder; replace it with your real registry. Prod enables the HPA, so <code>api.replicas: 3</code> becomes <code>minReplicas</code> (the smallest Pod count). The cluster needs metrics-server (the component that measures Pod CPU and memory, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>); without it the HPA object is still created but does not scale.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">envs/values-prod.yaml or values-dev.yaml</span><span class="lz-v">Differences only. The upper layer wins.</span></div>
<div class="lz-layer"><span class="lz-k">labflow/values.yaml</span><span class="lz-v">Defaults, matching lesson 11.1.</span></div>
<div class="lz-layer"><span class="lz-k">labflow/templates/</span><span class="lz-v">One set of templates for every environment.</span></div>
</div>
<p><strong><code>chay/k8s-11-2-helm-chart/03-dev-va-prod.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — one chart, two values files: read back the dev and prod renders.
import { render, envFile, id } from './hz.mjs';

const dung = (n) =&gt; render('-f', envFile(n));
const tim = (docs, k) =&gt; docs.find((d) =&gt; id(d) === k);
const the = { dev: dung('dev'), prod: dung('prod') };

const dong = {
  'số đối tượng': (d) =&gt; d.length,
  'api replicas (Deployment)': (d) =&gt; tim(d, 'Deployment/api').spec.replicas ?? '(HPA giữ)',
  'HPA min..max': (d) =&gt; { const h = tim(d, 'HorizontalPodAutoscaler/api'); return h ? &#96;&#36;{h.spec.minReplicas}..&#36;{h.spec.maxReplicas}&#96; : 'không có'; },
  'PodDisruptionBudget': (d) =&gt; (tim(d, 'PodDisruptionBudget/api') ? 'có' : 'không có'),
  'web replicas': (d) =&gt; tim(d, 'Deployment/web').spec.replicas,
  'ảnh': (d) =&gt; tim(d, 'Deployment/api').spec.template.spec.containers[0].image,
  'POLL_MS': (d) =&gt; tim(d, 'ConfigMap/labflow-config').data.POLL_MS ?? '(app tự dùng 2000)',
  'ổ của db': (d) =&gt; tim(d, 'StatefulSet/db').spec.volumeClaimTemplates[0].spec.resources.requests.storage,
  'host': (d) =&gt; tim(d, 'Ingress/labflow').spec.rules[0].host,
  'TLS': (d) =&gt; tim(d, 'Ingress/labflow').spec.tls?.[0].secretName ?? 'không',
  'đối tượng Secret trong bản dựng': (d) =&gt; d.filter((x) =&gt; x.kind === 'Secret').length,
};
for (const [ten, f] of Object.entries(dong)) {
  console.log(ten);
  for (const [env, docs] of Object.entries(the)) console.log(&#96;  &#36;{env.padEnd(5)}&#36;{f(docs)}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/03-dev-va-prod.mjs</code></pre>
<div class="out">số đối tượng
  dev  14
  prod 16
api replicas (Deployment)
  dev  1
  prod (HPA giữ)
HPA min..max
  dev  không có
  prod 3..6
PodDisruptionBudget
  dev  không có
  prod có
web replicas
  dev  1
  prod 2
ảnh
  dev  labflow-mini:1.0
  prod registry.example.com/labflow/labflow-mini:1.0.0
POLL_MS
  dev  500
  prod (app tự dùng 2000)
ổ của db
  dev  1Gi
  prod 10Gi
host
  dev  dev.labflow.test
  prod labflow.example.com
TLS
  dev  không
  prod labflow-tls
đối tượng Secret trong bản dựng
  dev  0
  prod 0</div>
<p>Two things to notice: prod has exactly two more objects than dev (HPA, PDB); both renders contain <strong>0 Secrets</strong>. The <code>labflow-secret</code> Secret is created separately in each namespace, with a different password per environment.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — sprinkling <code>if eq .Values.environment "prod"</code> across templates.</strong> Prod then runs branches that dev never ran, and adding a staging (rehearsal) environment means editing templates. Name switches after <em>features</em> (<code>autoscaling.enabled</code>, <code>pdb.enabled</code>) and let the values file choose. This chart uses <code>environment</code> only in the schema and the notes.</p></div>

<h3>7. A gate: a values schema with rules for prod</h3>
<p>The <strong>schema</strong> (<code>values.schema.json</code>) says which keys are allowed and of what type. Helm checks it on <code>lint</code>, <code>template</code>, <code>install</code>, <code>upgrade</code>. New compared with 7.1 is the JSON Schema <code>if</code>/<code>then</code> pair: <em>if</em> the environment is prod <em>then</em> a tag, at least 2 API replicas and TLS are required.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/values.schema.json</code></strong></p>
<pre><code class="language-json">{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "definitions": {
    "workload": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "replicas": { "type": "integer", "minimum": 0 },
        "resources": { "type": "object" }
      }
    },
    "store": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "storage": { "type": "string", "pattern": "^[0-9]+(Mi|Gi)$" },
        "resources": { "type": "object" }
      }
    }
  },
  "properties": {
    "environment": { "enum": ["dev", "prod"] },
    "global": { "type": "object" },
    "image": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "repository": { "type": "string", "minLength": 1 },
        "tag": { "type": "string", "not": { "const": "latest" } }
      }
    },
    "existingSecret": { "type": "string", "minLength": 1 },
    "config": {
      "type": "object",
      "additionalProperties": false,
      "properties": { "pollMs": { "type": "string", "pattern": "^[0-9]*$" } }
    },
    "api": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "replicas": { "type": "integer", "minimum": 1 },
        "resources": { "type": "object" },
        "autoscaling": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "enabled": { "type": "boolean" },
            "maxReplicas": { "type": "integer", "minimum": 1 },
            "cpuPercent": { "type": "integer", "minimum": 1 }
          }
        },
        "pdb": {
          "type": "object",
          "additionalProperties": false,
          "properties": { "enabled": { "type": "boolean" } }
        }
      }
    },
    "web": { "$ref": "#/definitions/workload" },
    "worker": { "$ref": "#/definitions/workload" },
    "db": { "$ref": "#/definitions/store" },
    "redis": { "$ref": "#/definitions/store" },
    "ingress": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "enabled": { "type": "boolean" },
        "className": { "type": "string" },
        "host": { "type": "string", "minLength": 1 },
        "tlsSecret": { "type": "string" }
      }
    }
  },
  "if": { "properties": { "environment": { "const": "prod" } } },
  "then": {
    "properties": {
      "image": {
        "required": ["tag"],
        "properties": { "tag": { "minLength": 1 } }
      },
      "api": { "properties": { "replicas": { "minimum": 2 } } },
      "ingress": { "properties": { "tlsSecret": { "minLength": 1 } } }
    }
  }
}</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/04-cua-chan.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — the values schema blocks bad configuration BEFORE it reaches the cluster.
import { helm, envFile, CHART } from './hz.mjs';

const thu = [
  ['prod đúng', 'prod', []],
  ['prod bỏ TLS', 'prod', ['--set', 'ingress.tlsSecret=']],
  ['prod chỉ 1 bản api', 'prod', ['--set', 'api.replicas=1']],
  ['prod quên tag', 'prod', ['--set', 'image.tag=']],
  ['dev dùng tag latest', 'dev', ['--set', 'image.tag=latest']],
  ['dev gõ sai khoá', 'dev', ['--set', 'api.replica=5']],
  ['dev 1 bản, không TLS', 'dev', []],
  ['tệp prod, ghi nhầm dev', 'prod', ['--set', 'environment=dev', '--set', 'ingress.tlsSecret=']],
];
for (const [ten, env, them] of thu) {
  try {
    helm('template', 'labflow', CHART, '-f', envFile(env), ...them);
    console.log(&#96;QUA   &#36;{ten}&#96;);
  } catch (e) {
    const ly = e.stderr.split('&#92;n').filter((l) =&gt; l.startsWith('- at ')).join(' | ');
    console.log(&#96;CHẶN  &#36;{ten}&#92;n        &#36;{ly || e.stderr.trim()}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/04-cua-chan.mjs</code></pre>
<div class="out">QUA   prod đúng
CHẶN  prod bỏ TLS
        - at '/ingress/tlsSecret': minLength: got 0, want 1
CHẶN  prod chỉ 1 bản api
        - at '/api/replicas': minimum: got 1, want 2
CHẶN  prod quên tag
        - at '/image/tag': minLength: got 0, want 1
CHẶN  dev dùng tag latest
        - at '/image/tag': 'not' failed
CHẶN  dev gõ sai khoá
        - at '/api': additional properties 'replica' not allowed
QUA   dev 1 bản, không TLS
QUA   tệp prod, ghi nhầm dev</div>
<p><code>QUA</code> means accepted, <code>CHẶN</code> means blocked. Read the last line carefully. Take the prod file but set <code>environment=dev</code> and removing TLS still <strong>passes</strong>. The schema only believes what the file declares about itself. So CI (the automated checking server) must also verify that the file used for production really says <code>environment: prod</code>.</p>
<p>There is one more hole: this schema cannot compare two fields with each other. Rendering prod with <code>--set api.autoscaling.maxReplicas=1</code> still passes and produces <code>minReplicas: 3</code> with <code>maxReplicas: 1</code>, an HPA the cluster will reject. CI or the template must check it, for example with one template line using <code>fail</code> (stop rendering with a message): <code>{{- if and .Values.api.autoscaling.enabled (lt (int .Values.api.autoscaling.maxReplicas) (int .Values.api.replicas)) }}{{ fail "maxReplicas &lt; replicas" }}{{ end }}</code>. The chart printed in this lesson does not have this line yet.</p>

<h3>8. Check before upgrading: changes that are not smooth</h3>
<p>Valid YAML and a passing schema are still not enough. Some changes are rejected by the cluster, or accepted and then hurt. The checker below compares two renders with a few hand-written rules. It does <em>not</em> ask the cluster and does not know every immutable field.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/06-truoc-khi-nang.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — pre-upgrade check: compare the running render with the one about to be applied.
import { isDeepStrictEqual } from 'node:util';
import { render, envFile, id, isHook } from './hz.mjs';

export function soat(cu, moi) {
  const ra = [];
  const truoc = new Map(cu.map((d) =&gt; [id(d), d]));
  for (const d of moi.filter((x) =&gt; !isHook(x))) {
    const c = truoc.get(id(d));
    if (!c) continue;
    const doi = (f) =&gt; !isDeepStrictEqual(f(c), f(d));
    if (d.kind === 'StatefulSet' &amp;&amp; doi((x) =&gt; x.spec.volumeClaimTemplates))
      ra.push(&#96;CHẶN     &#36;{id(d)}: volumeClaimTemplates đổi&#96;);
    if (['StatefulSet', 'Deployment'].includes(d.kind) &amp;&amp; doi((x) =&gt; x.spec.selector))
      ra.push(&#96;CHẶN     &#36;{id(d)}: selector đổi&#96;);
    if (d.kind === 'Deployment' &amp;&amp; c.spec.replicas !== undefined &amp;&amp; d.spec.replicas === undefined)
      ra.push(&#96;CẨN THẬN &#36;{id(d)}: bỏ trường replicas (đang là &#36;{c.spec.replicas})&#96;);
    if (d.kind === 'PersistentVolumeClaim' &amp;&amp; doi((x) =&gt; x.spec.resources))
      ra.push(&#96;CẨN THẬN &#36;{id(d)}: đổi dung lượng (tuỳ StorageClass; không thu nhỏ được)&#96;);
  }
  for (const k of truoc.keys())
    if (!moi.some((d) =&gt; id(d) === k)) ra.push(&#96;CẨN THẬN &#36;{k}: sẽ bị xoá&#96;);
  return ra;
}

const thu = [
  ['tăng ổ db 1Gi -&gt; 5Gi', [], ['--set', 'db.storage=5Gi']],
  ['bật autoscaling', [], ['--set', 'api.autoscaling.enabled=true']],
  ['tắt ingress', [], ['--set', 'ingress.enabled=false']],
  ['đổi ảnh', [], ['--set', 'image.tag=1.1']],
  ['nhầm tệp: đang prod, dựng dev', ['-f', envFile('prod')], ['-f', envFile('dev')]],
];
// With an argument: node 06-truoc-khi-nang.mjs redis.storage=5Gi (against the defaults)
const rieng = process.argv[2];
for (const [ten, cu, moi] of rieng ? [[rieng, [], ['--set', rieng]]] : thu) {
  console.log(&#96;# &#36;{ten}&#96;);
  const ra = soat(render(...cu), render(...moi));
  for (const l of ra.length ? ra : ['không thấy gì trong các luật đã viết']) console.log(&#96;  &#36;{l}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/06-truoc-khi-nang.mjs</code></pre>
<div class="out"># tăng ổ db 1Gi -&gt; 5Gi
  CHẶN     StatefulSet/db: volumeClaimTemplates đổi
# bật autoscaling
  CẨN THẬN Deployment/api: bỏ trường replicas (đang là 2)
# tắt ingress
  CẨN THẬN Ingress/labflow: sẽ bị xoá
# đổi ảnh
  không thấy gì trong các luật đã viết
# nhầm tệp: đang prod, dựng dev
  CHẶN     StatefulSet/db: volumeClaimTemplates đổi
  CẨN THẬN PodDisruptionBudget/api: sẽ bị xoá
  CẨN THẬN HorizontalPodAutoscaler/api: sẽ bị xoá</div>
<p><code>CHẶN</code> (blocked) = the cluster will reject the change to <em>that object</em> (not the whole upgrade, see the box below); <code>CẨN THẬN</code> (careful) = the cluster accepts it, but it can hurt.</p>
<ul>
<li><strong>Growing <code>db.storage</code>:</strong> most of a StatefulSet's <code>spec</code> cannot be edited after creation, including <code>volumeClaimTemplates</code>. The cluster rejects the StatefulSet patch and the upgrade reports an error, but other parts of the release may already have changed. A bigger disk means editing the PVC (disk claim) <code>pgdata-db-0</code> if the StorageClass (disk type) allows expansion, a separate task with a runbook (written procedure) and a backup.</li>
<li><strong>Enabling autoscaling on a running release:</strong> the <code>replicas</code> field disappears from the manifest. The HPA documentation warns that removing it can drop the Pod count to 1 (the default) for a while; read the migration section before doing this under real traffic.</li>
<li><strong>Wrong file:</strong> prod is running and you upgrade with the dev file. The cluster rejects the StatefulSet patch, but <strong>prod can still break</strong>: the Ingress moves to <code>dev.labflow.test</code> and loses TLS, and the Deployments and ConfigMap take the dev configuration.</li>
</ul>
<div class="callout danger"><p><strong>An error does NOT mean nothing changed.</strong> <code>helm upgrade</code> is not atomic (not “all or nothing”). The cluster judges one object at a time: it rejects the StatefulSet alone, while the other objects may still be applied.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">pre-upgrade hook</span><span class="lz-d">The migration Job has already finished; the database may have changed.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Apply object by object</span><span class="lz-d">Deployment, ConfigMap, Ingress: may already be changed. StatefulSet: rejected.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Record</span><span class="lz-d">The command errors and the release is marked <code>failed</code>. The cluster is half old, half new.</span></div>
</div>
<p>So you must <strong>stop it before running upgrade</strong> (CI checks the right environment file, you read the checker's result). If it already ran: look at <code>helm history</code>, then <code>helm rollback</code> to the last good revision and check the objects again. Or upgrade with <code>--atomic</code> (Helm 4: <code>--rollback-on-failure</code>) from the start so Helm rolls back by itself on failure. Neither undoes what the migration changed in the database, and the wrong configuration may already have served users before the rollback.</p>
<pre><code class="language-bash">helm history labflow -n labflow
helm rollback labflow &lt;REVISION&gt; -n labflow --wait</code></pre>
<p>Replace <code>&lt;REVISION&gt;</code> with the number of the last good one. This sequence was not run in the lesson because the authoring machine has no cluster.</p>

<h3>9. Migration: the hook in the right place, and a trap that only shows on first install</h3>
<p>Lesson 11.1 ran the Job <code>migrate-v1</code> and renamed it each release. With Helm the Job becomes a <strong>hook</strong>: an object Helm runs at a specific moment, and for a Job Helm waits until it finishes. Lesson 7.1 could use <code>pre-install,pre-upgrade</code> because the database was outside the chart. Here the database is <em>inside</em>:</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>pre-install</code> for a migration when the chart also creates the database.</strong> <code>pre-install</code> runs before <em>any</em> ordinary object is created. The Job waits for <code>db</code>, and <code>db</code> waits for the Job to finish before being created: a deadlock, until <code>--timeout</code> (5 minutes by default) fails the install. This chart avoids it with <code>post-install,pre-upgrade</code>.</p></div>
<p>There is a second trap. On upgrade, <code>pre-upgrade</code> runs before ordinary objects are updated. If the ConfigMap holding <code>schema.sql</code> were an ordinary object, the Job would read the <strong>old</strong> one. So that ConfigMap is a hook too, with weight (<code>hook-weight</code>, smaller runs first) <code>-5</code>:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/migrate.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-schema
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "-5"
    helm.sh/hook-delete-policy: before-hook-creation
data:
  schema.sql: |
    {{- .Files.Get "files/schema.sql" | nindent 4 }}
---
apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: before-hook-creation
spec:
  backoffLimit: 4
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      initContainers:
        - name: wait-db
          image: postgres:17
          command: ["sh", "-c", "until pg_isready -h db -U app; do sleep 2; done"]
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
          env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
          volumeMounts:
            - name: sql
              mountPath: /sql
              readOnly: true
      volumes:
        - name: sql
          configMap:
            name: labflow-schema</code></pre>
<p>The following simulation reads the chart's real render and applies the ordering rules from the hook documentation. It tries three designs. It ignores time, image pulls and real Pods.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/05-thu-tu-hook.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — SIMULATION of the order Helm runs hooks, reading the chart's real render.
import { render, id, isHook } from './hz.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/topics/charts_hooks/');
const docs = render();
const SU_KIEN = { install: ['pre-install', 'post-install'], upgrade: ['pre-upgrade', 'post-upgrade'] };

function chay(thaoTac, ghiDe = {}, daCo = new Map()) {
  const cum = new Map(daCo);
  const [truoc, sau] = SU_KIEN[thaoTac];
  const hook = (d) =&gt; (d.kind in ghiDe ? ghiDe[d.kind] : d.metadata.annotations?.['helm.sh/hook']);
  const nang = (ev) =&gt; docs
    .filter((d) =&gt; hook(d)?.split(',').includes(ev))
    .sort((a, b) =&gt; Number(a.metadata.annotations['helm.sh/hook-weight']) - Number(b.metadata.annotations['helm.sh/hook-weight']));
  const chayHook = (ev) =&gt; {
    for (const d of nang(ev)) {
      console.log(&#96;  &#36;{ev}: tạo &#36;{id(d)}&#96;);
      if (d.kind !== 'Job') { cum.set(id(d), 'mới'); continue; }
      const can = ['Service/db', 'StatefulSet/db'].filter((k) =&gt; !cum.has(k));
      if (can.length) { console.log(&#96;    wait-db lặp mãi: chưa có &#36;{can.join(', ')} ⇒ Helm chờ tới hết --timeout, thao tác HỎNG&#96;); return false; }
      const sql = cum.get('ConfigMap/labflow-schema');
      console.log(sql ? &#96;    Job chạy với schema &#36;{sql === 'mới' ? 'MỚI' : 'CŨ (của lần cài trước)'}&#96; : '    Pod của Job kẹt: chưa có ConfigMap/labflow-schema');
      if (!sql) return false;
    }
    return true;
  };
  if (!chayHook(truoc)) return;
  const thuong = docs.filter((d) =&gt; !hook(d));
  for (const d of thuong) cum.set(id(d), 'mới');
  console.log(&#96;  áp &#36;{thuong.length} đối tượng thường&#96;);
  chayHook(sau);
}

const cuaLanTruoc = new Map(docs.map((d) =&gt; [id(d), 'cũ']));
// Designs A and B override annotations for comparison; design C is the chart as is.
const schema = docs.find((d) =&gt; id(d) === 'ConfigMap/labflow-schema');
const goc = structuredClone(schema.metadata.annotations);
const datSchema = (v) =&gt; { if (v) schema.metadata.annotations = { ...goc, 'helm.sh/hook': v }; else delete schema.metadata.annotations; };

console.log('&#92;n[A] hook "pre-install,pre-upgrade" — cài lần đầu');
datSchema('pre-install,pre-upgrade');
chay('install', { Job: 'pre-install,pre-upgrade' });

console.log('&#92;n[B] Job là hook, ConfigMap schema là đối tượng thường — nâng cấp');
datSchema(null);
chay('upgrade', { Job: 'post-install,pre-upgrade' }, cuaLanTruoc);

console.log('&#92;n[C] đúng như chart — cài lần đầu');
datSchema('post-install,pre-upgrade');
chay('install');

console.log('&#92;n[C] đúng như chart — nâng cấp');
chay('upgrade', {}, cuaLanTruoc);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/05-thu-tu-hook.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/topics/charts_hooks/

[A] hook "pre-install,pre-upgrade" — cài lần đầu
  pre-install: tạo ConfigMap/labflow-schema
  pre-install: tạo Job/migrate
    wait-db lặp mãi: chưa có Service/db, StatefulSet/db ⇒ Helm chờ tới hết --timeout, thao tác HỎNG

[B] Job là hook, ConfigMap schema là đối tượng thường — nâng cấp
  pre-upgrade: tạo Job/migrate
    Job chạy với schema CŨ (của lần cài trước)
  áp 13 đối tượng thường

[C] đúng như chart — cài lần đầu
  áp 12 đối tượng thường
  post-install: tạo ConfigMap/labflow-schema
  post-install: tạo Job/migrate
    Job chạy với schema MỚI

[C] đúng như chart — nâng cấp
  pre-upgrade: tạo ConfigMap/labflow-schema
  pre-upgrade: tạo Job/migrate
    Job chạy với schema MỚI
  áp 12 đối tượng thường</div>
<p>[A] deadlocks on first install; [B] runs the upgrade with the old SQL (<code>CŨ</code>); [C], the chart as written, uses the new SQL (<code>MỚI</code>) both times.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">First install</span><span class="lz-t">create objects → post-install</span><span class="lz-d">db is created first, the Job waits for it and creates tables.</span></div>
<div class="lz-step"><span class="lz-k">Upgrade</span><span class="lz-t">pre-upgrade → update objects</span><span class="lz-d">Tables change before new Pods appear. If the Job fails, the app stays on the old version.</span></div>
<div class="lz-step"><span class="lz-k">Rollback</span><span class="lz-t">no migration runs</span><span class="lz-d">The chart declares no rollback hook. Tables stay as they are.</span></div>
</div>
<p>Consequences to remember:</p>
<ul>
<li>On first install the API may be Ready before the tables exist, because <code>/readyz</code> only tests the connection to db.</li>
<li>Do not make <code>/readyz</code> require the table and then install with <code>--wait</code>: Helm waits for Ready Pods before <code>post-install</code>, while the Pods wait for the table. Another deadlock.</li>
<li>During an upgrade the <em>old</em> Pods run against the <em>new</em> tables. Schema changes must work with both versions.</li>
<li>Argo CD in <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">lesson 11.3</a> handles hooks its own way; do not assume it behaves exactly like the <code>helm</code> command.</li>
</ul>

<h3>10. Uninstall: what goes, what stays</h3>
<p><strong><code>chay/k8s-11-2-helm-chart/07-go-cai.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — SIMULATION of helm uninstall: what is deleted, what stays.
import { render, id, isHook } from './hz.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs (hooks, resource-policy) và kubernetes.io (StatefulSet)');
const docs = render();
const bi = [], con = [];
for (const d of docs) {
  if (isHook(d)) con.push([id(d), 'đối tượng hook, release không quản']);
  else if (d.metadata.annotations?.['helm.sh/resource-policy'] === 'keep') con.push([id(d), 'resource-policy: keep']);
  else bi.push(id(d));
}
for (const s of docs.filter((d) =&gt; d.kind === 'StatefulSet'))
  for (const t of s.spec.volumeClaimTemplates ?? [])
    for (let i = 0; i &lt; s.spec.replicas; i++)
      con.push([&#96;PersistentVolumeClaim/&#36;{t.metadata.name}-&#36;{s.metadata.name}-&#36;{i}&#96;, 'do StatefulSet tạo, mặc định giữ lại']);
con.push(['Secret/labflow-secret', 'bạn tạo tay, ngoài chart']);

console.log(&#96;&#92;nbị xoá (&#36;{bi.length}):&#96;);
for (const k of bi) console.log(&#96;  &#36;{k}&#96;);
console.log(&#96;&#92;nở lại (&#36;{con.length}):&#96;);
for (const [k, vi] of con) console.log(&#96;  &#36;{k.padEnd(36)}&#36;{vi}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/07-go-cai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs (hooks, resource-policy) và kubernetes.io (StatefulSet)

bị xoá (11):
  ConfigMap/labflow-config
  Service/api
  Service/db
  Service/redis
  Service/web
  Deployment/api
  Deployment/redis
  Deployment/web
  Deployment/worker
  StatefulSet/db
  Ingress/labflow

ở lại (5):
  PersistentVolumeClaim/redisdata     resource-policy: keep
  ConfigMap/labflow-schema            đối tượng hook, release không quản
  Job/migrate                         đối tượng hook, release không quản
  PersistentVolumeClaim/pgdata-db-0   do StatefulSet tạo, mặc định giữ lại
  Secret/labflow-secret               bạn tạo tay, ngoài chart</div>
<p>The first list is deleted (11 objects), the second stays (5), with the reason.</p>
<ul>
<li><code>redisdata</code> belongs to the release, so <code>helm uninstall</code> would delete it with the notification queue. <code>resource-policy: keep</code> tells Helm to skip it. In exchange it becomes “orphaned”: Helm no longer manages it, check it when reinstalling, and delete it yourself when it is truly unneeded.</li>
<li><code>pgdata-db-0</code> is created by the StatefulSet and is not deleted with it by default.</li>
<li>Deleting the <strong>namespace</strong> removes everything above, PVCs included. <code>keep</code> will not save you.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — uninstall, generate a new password, reinstall.</strong> The <code>pgdata-db-0</code> disk still holds the old data. The <code>postgres</code> image only uses <code>POSTGRES_PASSWORD</code> when initialising an <em>empty</em> data directory, so the database keeps the old password while the app holds the new one. This lesson's <code>/readyz</code> only opens a TCP connection, so the API stays Ready and the authentication error shows up in the migrate Job. Avoid it: keep the old Secret, or change the password inside the database first and then the Secret.</p></div>

<h3>11. Onto your kind cluster</h3>
<p><strong>A. Fresh install of the dev environment.</strong> From the project folder:</p>
<pre><code class="language-bash">C=chay/k8s-11-2-helm-chart/labflow
E=chay/k8s-11-2-helm-chart/envs
docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.0 --name labflow
kubectl config current-context

kubectl create namespace labflow-dev
kubectl -n labflow-dev create secret generic labflow-secret &#92;
  --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
helm install labflow $C -n labflow-dev -f $E/values-dev.yaml --wait --timeout 5m

helm list -n labflow-dev
kubectl -n labflow-dev get pods,job,pvc
kubectl -n labflow-dev logs job/migrate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the context is <code>kind-labflow</code>; <code>install</code> prints the text of <code>NOTES.txt</code>; release <code>labflow</code> is <code>deployed</code>, revision 1; PVCs are Bound; the <code>migrate</code> Job's Pod is Completed and its log contains <code>CREATE TABLE</code>; the other Pods are Running and READY. <strong>Done when:</strong> run <code>kubectl -n labflow-dev port-forward svc/api 19920:3000</code>, then in another window <code>curl -i -X POST "http://127.0.0.1:19920/bookings?room=B203"</code> returns 201.</p></div>
<p><strong>B. Upgrade and roll back.</strong> Always pass the values file. This uses <code>--set-string</code> because <code>--set</code> guesses the type (<code>1000</code> becomes a number, the schema wants a string, so you get <code>got number, want string</code>), while <code>--set-string</code> always keeps the value a string:</p>
<pre><code class="language-bash">helm upgrade labflow $C -n labflow-dev -f $E/values-dev.yaml --set-string config.pollMs=1000 --wait
helm history labflow -n labflow-dev
kubectl -n labflow-dev get pods,job
helm rollback labflow 1 -n labflow-dev --wait
kubectl -n labflow-dev get configmap labflow-config -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> on upgrade the <code>migrate</code> Job is recreated (the previous one is deleted first), then api and worker Pods are replaced because the checksum changed; the Job does not fail although the table exists, thanks to <code>IF NOT EXISTS</code>. After rollback the history has three revisions and <code>POLL_MS</code> is back to <code>500</code>. <strong>Done when:</strong> you see that value and no additional migration Job ran during the rollback.</p></div>
<p><strong>C. Adopt the system built with <code>kubectl apply -k</code> in lesson 11.1.</strong> The objects in namespace <code>labflow</code> exist but belong to no release. By default Helm refuses to overwrite them. The <code>--take-ownership</code> flag skips that check and takes over management. Back up the database first (see section 14 of lesson 11.1).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Compare and back up</span><span class="lz-d">Run 02, dump the database.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Rehearse</span><span class="lz-d"><code>--dry-run=server</code>, read the render.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Take ownership</span><span class="lz-d"><code>helm install --take-ownership</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Remove leftovers</span><span class="lz-d">Job <code>migrate-v1</code> and the hash-suffixed ConfigMaps.</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs
helm install labflow $C -n labflow --dry-run=server --take-ownership
helm install labflow $C -n labflow --take-ownership --wait --timeout 5m
helm get manifest labflow -n labflow
kubectl -n labflow get configmap,job
kubectl -n labflow delete job migrate-v1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> release <code>labflow</code> is created; <code>db-0</code> keeps its old PVC; api and worker Pods are replaced once. The two Kustomize ConfigMaps with hash suffixes remain; delete them yourself using the names you actually see. If you use Helm 4 and get a field conflict from server-side apply (the cluster merges the changes itself), stop and read the message; this lesson has not tried that case. <strong>Done when:</strong> the row count of table <code>booking</code> is the same before and after.</p></div>
<div class="callout danger"><p>Once Helm owns the objects, <strong>do not run <code>kubectl delete -k</code> on the lesson 11.1 folder</strong> to “tidy up”. The object names are identical, and that folder also declares the Namespace: the command would delete the running system together with its data disks. Delete only the spare objects, one by one, by name. From now on the chart is the only source.</p></div>

<h3>12. Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">your machine / CI</span><span class="lz-v"><code>helm</code> merges values, checks the schema, renders YAML. HPA, TLS and domain are decided here.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Accept and store objects, plus the Secret that records the release.</span></div>
<div class="lz-layer"><span class="lz-k">controllers</span><span class="lz-v">The Job controller runs the migration; Deployments and the StatefulSet create Pods.</span></div>
<div class="lz-layer"><span class="lz-k">scheduler + kubelet</span><span class="lz-v">Pick a node using each environment's requests; run containers and probes.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-v">Pods call <code>db</code> and <code>redis</code> by the names the chart kept.</span></div>
</div>

<h3>13. What if, and what about cuongthai.com</h3>
<ul>
<li><strong>What if the migration Job fails during an upgrade?</strong> The upgrade fails before the Deployment changes. Read <code>kubectl logs job/migrate</code>, fix, upgrade again. A half-run SQL file may already have changed part of the schema.</li>
<li><strong>What if the new image dies on start?</strong> Add <code>--atomic</code> (Helm 4: <code>--rollback-on-failure</code>) so Helm rolls back when Pods are not Ready in time. Changed tables are not reverted.</li>
<li><strong>What if dev and prod share a cluster?</strong> Separate namespaces are not enough isolation: you also need permissions (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>) and NetworkPolicy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>). This chart has neither.</li>
</ul>
<div class="note-ct"><p><strong>cuongthai.com</strong> runs Docker Compose on one VPS, so Helm has no place there. Three ideas of this lesson still apply today. One: pin exactly what gets released; on 23/09/2026 the deploy script pushed whatever <code>HEAD</code> was at push time instead of the deployed commit, and 26 undeployed commits reached GitHub. Two: one set of secrets per environment; on 10/10/2026 tests run with real R2 keys left junk in the production bucket. Three: a gate before running; on 18/08/2026 an image built from the wrong Dockerfile made the API return 502 for about seven minutes. A values schema would <em>not</em> catch that kind of fault, since the tag is valid while the image is broken: you still need to run the image and smoke-test it (call the main routes). A chart is worth writing once you have a cluster and must build the same app repeatedly.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The chart and values files live in Git and change through reviewed pull requests.</li>
<li>CI runs <code>helm lint --strict</code> and <code>helm template</code> for every environment file and attaches the render so reviewers see the difference.</li>
<li>Every chart change raises <code>version</code>; a published number is never overwritten.</li>
<li>Production is deployed by CI or GitOps (the cluster pulls from Git), not by <code>helm upgrade</code> from a laptop; developers often have read-only access.</li>
<li>The production database is often a managed service outside the cluster (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>); migrations have their own approval and backup step.</li>
<li>A dedicated tool provides secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>); the chart only receives names.</li>
</ul>
<pre><code class="language-bash">set -euo pipefail
for env in dev prod; do
  helm lint chay/k8s-11-2-helm-chart/labflow --strict -f chay/k8s-11-2-helm-chart/envs/values-$env.yaml
  helm template labflow chay/k8s-11-2-helm-chart/labflow -f chay/k8s-11-2-helm-chart/envs/values-$env.yaml &gt; dung-$env.yaml
done
grep -qx "environment: prod" chay/k8s-11-2-helm-chart/envs/values-prod.yaml</code></pre>
<p>The last line is what the schema cannot do alone: check that the prod file declares itself as prod.</p>

<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher — “Dev and prod differ: two charts or one?”</strong> Sample answer: “One chart, and per environment a values file with only the differences.” Follow-up: “Why not copy it?” The copies drift apart, and what runs in prod was never tried in dev. Common mistake: saying you edit <code>values.yaml</code> by hand before each deploy.</p>
<p><strong>1–2 years — “Where does the migration go in a chart?”</strong> Sample answer: “A hook Job that runs before the app is upgraded; the first install depends on whether the database is inside or outside the chart.” Follow-up: “Why can <code>pre-install</code> hang?” Ordinary objects, the database included, do not exist yet. Common mistake: running the migration in every Pod's start command without discussing many Pods starting at once.</p>
<p><strong>1–2 years — “A system runs via <code>kubectl apply</code>; how do you move it to Helm?”</strong> Sample answer: “Write a chart that renders the same thing, compare by program, back up, then take ownership instead of delete and reinstall.” Follow-up: “Why keep the selectors?” They cannot be edited. Common mistake: wiping the namespace to start clean.</p>
<p><strong>3+ years — “Your team chart keeps growing <code>if</code>s. What do you do?”</strong> Sample answer: “Remove knobs nobody uses, keep feature switches, render every values file in CI, diff renders when editing templates; split the chart if the differences are too large.” Follow-up: “How do you know a refactor changed nothing?” Compare the renders before and after. Common mistake: adding a variable for every field “for flexibility”.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>envs/values-prod.yaml</code> change <code>replicas: 3</code> to <code>1</code> and run <code>04-cua-chan.mjs</code>. Read the error, then restore 3.</li>
<li>Run <code>node chay/k8s-11-2-helm-chart/06-truoc-khi-nang.mjs redis.storage=5Gi</code>. Explain why the warning level differs from growing the db disk.</li>
<li>In <code>labflow/templates/migrate.yaml</code> change weight <code>"-5"</code> to <code>"5"</code>, run <code>05-thu-tu-hook.mjs</code> and read the two <code>[C]</code> blocks. Restore it.</li>
<li>In <code>labflow/templates/redis.yaml</code> delete the two lines <code>annotations:</code> and <code>helm.sh/resource-policy: keep</code>, run <code>07-go-cai.mjs</code>. Restore them.</li>
<li>If you have a cluster, do parts A and B of section 11.</li>
</ol><p><strong>Done when:</strong> the first four steps print what the blocks below show, and after restoring, <code>02-so-voi-11-1.mjs</code> still reports 12 identical objects.</p></div>
<p>Results on the authoring machine (run on a copy of the folder; steps 1 and 3 show only the first lines or the relevant part):</p>
<div class="out">CHẶN  prod đúng
        - at '/api/replicas': minimum: got 1, want 2</div>
<div class="out"># redis.storage=5Gi
  CẨN THẬN PersistentVolumeClaim/redisdata: đổi dung lượng (tuỳ StorageClass; không thu nhỏ được)</div>
<div class="out">[C] đúng như chart — cài lần đầu
  áp 12 đối tượng thường
  post-install: tạo Job/migrate
    Pod của Job kẹt: chưa có ConfigMap/labflow-schema

[C] đúng như chart — nâng cấp
  pre-upgrade: tạo Job/migrate
    Job chạy với schema CŨ (của lần cài trước)
  pre-upgrade: tạo ConfigMap/labflow-schema
  áp 12 đối tượng thường</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs (hooks, resource-policy) và kubernetes.io (StatefulSet)

bị xoá (12):
  ConfigMap/labflow-config
  PersistentVolumeClaim/redisdata
  Service/api
  Service/db
  Service/redis
  Service/web
  Deployment/api
  Deployment/redis
  Deployment/web
  Deployment/worker
  StatefulSet/db
  Ingress/labflow

ở lại (4):
  ConfigMap/labflow-schema            đối tượng hook, release không quản
  Job/migrate                         đối tượng hook, release không quản
  PersistentVolumeClaim/pgdata-db-0   do StatefulSet tạo, mặc định giữ lại
  Secret/labflow-secret               bạn tạo tay, ngoài chart</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">values</span><span class="v">Numbers and names poured into templates, one file per environment.</span></div>
<div class="kv"><span class="k">schema</span><span class="v">Rules that check values before rendering.</span></div>
<div class="kv"><span class="k">package</span><span class="v">Compress a chart into a versioned <code>.tgz</code>.</span></div>
<div class="kv"><span class="k">hook weight</span><span class="v">Number deciding hook order; smaller runs first.</span></div>
<div class="kv"><span class="k">take ownership</span><span class="v">Let Helm manage objects that already exist.</span></div>
<div class="kv"><span class="k">resource policy keep</span><span class="v">Helm skips the object when it would delete it.</span></div>
<div class="kv"><span class="k">immutable field</span><span class="v">A field that cannot be edited after creation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Package as is first, compare renders by program, only then split environments.</li>
<li>One set of templates, two small values files; secrets are referenced by name only.</li>
<li>The schema blocks a prod without TLS or tag, but only believes what the file declares.</li>
<li>With the database in the chart, migrate on <code>post-install,pre-upgrade</code>, and ship the SQL as a hook too.</li>
<li>Uninstalling is not wiping, deleting the namespace wipes everything: know which is which.</li>
<li>Move a running system to Helm by taking ownership, not by delete and rebuild.</li>
</ul>
<a class="link-card" href="https://helm.sh/docs/topics/charts_hooks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Helm — Chart hooks</span><span class="lc-sub">When each hook runs, weights, and what is not removed on uninstall.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/topics/charts/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Helm — Charts</span><span class="lc-sub">Chart layout, packaging and values schema files.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/howto/charts_tips_and_tricks/" target="_blank" rel="noopener">
  <span class="lc-ico">🧷</span>
  <span class="lc-body"><span class="lc-title">Helm — Tips and tricks</span><span class="lc-sub">The checksum annotation and the resource-policy keep annotation.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/helm/helm_install/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">helm install</span><span class="lc-sub">Reference for --take-ownership, --wait and --timeout.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Horizontal Pod Autoscaling</span><span class="lc-sub">Read the section on migrating a Deployment to autoscaling.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Dự án cuối khoá</span>
<h2>Một chart tốt gói cả LabFlow mà không đổi hành vi, rồi chỉ để lộ đúng những chỗ dev và prod khác nhau</h2>
<p class="lead">Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">bài 11.1</a> bạn đã có 15 đối tượng Kubernetes cho LabFlow (app đặt phòng lab). Bài này đóng chúng thành một Helm chart (gói cài) với hai tệp values (thông số) cho dev (máy phát triển) và prod (bản chạy thật). Học xong, bạn chứng minh được chart không làm đổi app, chặn được cấu hình sai trước khi chạm cụm, chạy migration (đổi cấu trúc bảng) đúng lúc và không làm mất dữ liệu.</p>
<div class="callout warn"><p><strong>Bài này không dạy lại Helm từ đầu.</strong> Template (khuôn), thứ tự ưu tiên values, <code>helm rollback</code> (quay lui), checksum và hook (móc) đã nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a>, trên một chart chỉ có API. Ở đây là cả hệ thống có dữ liệu. Nhắc nhanh: <strong>chart</strong> là thư mục gồm khuôn YAML và giá trị mặc định; <strong>release</strong> là một lần cài chart vào cụm, có tên và sổ lịch sử.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-9-5-nhieu-file">Docker 9.5 — Nhiều file: dev với prod</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-1-staging-preview">Deploy lên VPS 14.1 — một ảnh, nhiều cấu hình</a>: giữ một bộ mô tả chung, mỗi môi trường chỉ ghi phần khác, và cùng một ảnh đi qua các môi trường. Bài này áp đúng ý đó vào Helm.</p></div>
<p>Bạn cần <code>helm</code>, <code>kubectl</code>, <code>tar</code>, Node 22 trở lên, <code>npm install js-yaml@4</code> ở thư mục dự án, và thư mục <code>chay/k8s-11-1-chuyen-doi/k8s/</code> của bài 11.1. Các chương trình Node chạy <em>không cần cụm</em>; phần cài thật cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Mọi kết quả in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, Helm 3.19.0). Máy bạn có Helm 4 thì xem khác biệt tên cờ ở bài 7.1.</p>

<h3>1. Từ chồng giấy tới bộ hồ sơ mở chi nhánh</h3>
<p><strong>Liên tưởng:</strong> bộ manifest của bài 11.1 là hồ sơ của <em>một</em> chi nhánh quán ăn, ghi cứng mọi con số. Chart là hồ sơ mẫu: cách tổ chức bếp giữ nguyên, còn số đầu bếp, địa chỉ, cỡ kho để trống cho từng chi nhánh điền. Cái khó không phải khoét chỗ trống. Cái khó là biết <em>khoét ở đâu</em>, và chắc rằng sau khi khoét, quán vẫn chạy như cũ.</p>
<p>Bài đi theo năm bước, bước sau chỉ làm khi bước trước đạt:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gói nguyên trạng</div><div class="lz-nsub">Giá trị mặc định dựng ra đúng thứ bài 11.1 đã viết.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tách dev và prod</div><div class="lz-nsub">Hai tệp values nhỏ, chỉ ghi phần khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đặt cửa chặn</div><div class="lz-nsub">Lược đồ values và bộ soát trước khi nâng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lo phần có trạng thái</div><div class="lz-nsub">Migration, ổ đĩa, gỡ cài.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đưa lên cụm</div><div class="lz-nsub">Cài mới cho dev, và nhận lại bộ đã apply ở 11.1.</div></div></div>
</div>

<h3>2. Quyết định cái gì được thành values</h3>
<p>Mỗi núm vặn là một thứ bạn phải thử và giải thích. Chỉ mở núm khi hai môi trường thật sự cần khác nhau.</p>
<table><thead><tr><th>Thứ</th><th>Đưa vào values?</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Số bản sao, requests/limits (suất đăng ký / trần)</td><td>Có</td><td>Tải khác nhau.</td></tr>
<tr><td>Tên ảnh, tag (nhãn phiên bản ảnh)</td><td>Có</td><td>Đổi mỗi lần phát hành; prod kéo từ registry (kho ảnh).</td></tr>
<tr><td>Tên miền, TLS (mã hoá HTTPS)</td><td>Có</td><td>Mỗi môi trường một địa chỉ.</td></tr>
<tr><td>Mật khẩu</td><td><strong>Chỉ tên Secret</strong></td><td>values nằm trong Git và trong sổ release.</td></tr>
<tr><td>Tên Service <code>db</code>, <code>redis</code>, <code>api</code></td><td>Không</td><td>Mã và luật Ingress gọi đúng các tên này.</td></tr>
<tr><td>Selector (cách đối tượng tìm Pod của nó)</td><td>Không</td><td>Không sửa được sau khi tạo.</td></tr>
<tr><td>Ảnh <code>postgres:17</code></td><td>Không</td><td>Đổi bản lớn của PostgreSQL cần chuyển dữ liệu, không phải đổi một dòng.</td></tr>
<tr><td>Đường dẫn probe, <code>args</code></td><td>Không</td><td>Là hợp đồng của mã, giống nhau ở mọi nơi.</td></tr>
</tbody></table>
<p>Giữ tên cố định có cái giá: <strong>mỗi namespace (ngăn riêng trong cụm) chỉ cài được một release</strong>. Cài release thứ hai vào cùng chỗ sẽ đụng tên. Với LabFlow, dev và prod vốn đã ở hai namespace (hoặc hai cụm), nên chấp nhận được. Chart để nhiều đội cài chồng lên nhau thì phải ghép tên release vào tên đối tượng, như chart ở bài 7.1.</p>

<h3>3. Khung chart</h3>
<pre><code class="language-text">chay/k8s-11-2-helm-chart/
  labflow/                  chart
    Chart.yaml  values.yaml  values.schema.json  .helmignore
    files/schema.sql        (chép nguyên từ bài 11.1)
    templates/  _helpers.tpl config.yaml api.yaml web.yaml worker.yaml
                db.yaml redis.yaml migrate.yaml ingress.yaml NOTES.txt
  envs/  values-dev.yaml  values-prod.yaml
  hz.mjs  01-…08-*.mjs</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/Chart.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow
description: LabFlow mini - api, web, worker, PostgreSQL, Redis
type: application
version: 0.1.0
appVersion: "1.0"</code></pre>
<p><code>version</code> là số của gói chart, <code>appVersion</code> là số của app. <code>values.yaml</code> mặc định <strong>cố ý trùng</strong> con số của bài 11.1:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/values.yaml</code></strong></p>
<pre><code class="language-yaml">environment: dev

image:
  repository: labflow-mini
  tag: ""

existingSecret: labflow-secret

config:
  pollMs: ""

api:
  replicas: 2
  resources:
    requests: { cpu: 100m, memory: 128Mi }
    limits: { cpu: 500m, memory: 256Mi }
  autoscaling:
    enabled: false
    maxReplicas: 6
    cpuPercent: 70
  pdb:
    enabled: false

web:
  replicas: 2
  resources:
    requests: { cpu: 50m, memory: 64Mi }
    limits: { memory: 128Mi }

worker:
  replicas: 1
  resources:
    requests: { cpu: 50m, memory: 64Mi }
    limits: { memory: 128Mi }

db:
  storage: 1Gi
  resources:
    requests: { cpu: 100m, memory: 256Mi }
    limits: { memory: 512Mi }

redis:
  storage: 1Gi
  resources:
    requests: { cpu: 50m, memory: 64Mi }
    limits: { memory: 256Mi }

ingress:
  enabled: true
  className: traefik
  host: labflow.test
  tlsSecret: ""</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/_helpers.tpl</code></strong></p>
<pre><code class="language-text">{{- define "labflow.labels" -}}
app.kubernetes.io/part-of: labflow
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end -}}

{{- define "labflow.image" -}}
{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}
{{- end -}}</code></pre>
<p>API là khuôn đáng đọc nhất. Nó có Service, Deployment, và hai đối tượng chỉ xuất hiện khi bật: HPA (tự thêm bớt bản sao theo tải, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>) và PDB (số Pod tối đa được phép vắng khi bảo trì, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>).</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/api.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector: { app: api }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  {{- if not .Values.api.autoscaling.enabled }}
  replicas: {{ .Values.api.replicas }}
  {{- end }}
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/config.yaml") . | sha256sum }}
    spec:
      enableServiceLinks: false
      containers:
        - name: api
          image: {{ include "labflow.image" . }}
          args: ["api"]
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef: { name: labflow-config }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
            - name: DATABASE_URL
              value: postgresql://app:$(DB_PASSWORD)@db:5432/app
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 3000 }
          resources: {{- toYaml .Values.api.resources | nindent 12 }}
{{- if .Values.api.autoscaling.enabled }}
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: {{ .Values.api.replicas }}
  maxReplicas: {{ .Values.api.autoscaling.maxReplicas }}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: {{ .Values.api.autoscaling.cpuPercent }} }
{{- end }}
{{- if .Values.api.pdb.enabled }}
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: api }
{{- end }}</code></pre>
<ul>
<li>Nhãn của Helm chỉ nằm ở <code>metadata</code> của đối tượng. Selector và nhãn Pod vẫn là <code>app: api</code> như cũ.</li>
<li>Khi bật HPA, khuôn <strong>bỏ hẳn dòng <code>replicas</code></strong>. Nếu giữ, mỗi lần nâng chart sẽ kéo số Pod về con số trong Git, giành quyền với HPA.</li>
<li><code>toYaml … | nindent 12</code> đổ cả khối <code>resources</code> từ values vào đúng độ thụt.</li>
</ul>
<p>ConfigMap (cấu hình thường) giữ tên cố định; mã băm <code>checksum/config</code> trong Pod làm Pod được thay khi cấu hình đổi (thay cho đuôi băm của Kustomize ở 11.1).</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/config.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
  labels: {{- include "labflow.labels" . | nindent 4 }}
data:
  DB_HOST: db
  REDIS_HOST: redis
  {{- with .Values.config.pollMs }}
  POLL_MS: {{ . | quote }}
  {{- end }}</code></pre>
<p>Web, worker và Ingress (luật định tuyến HTTP vào cụm). Khối <code>tls</code> chỉ có khi khai tên Secret chứa chứng chỉ:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/web.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: web
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector: { app: web }
  ports:
    - port: 3000
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.web.replicas }}
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      enableServiceLinks: false
      containers:
        - name: web
          image: {{ include "labflow.image" . }}
          args: ["web"]
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /readyz, port: 3000 }
          resources: {{- toYaml .Values.web.resources | nindent 12 }}</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/worker.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.worker.replicas }}
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/config.yaml") . | sha256sum }}
    spec:
      enableServiceLinks: false
      containers:
        - name: worker
          image: {{ include "labflow.image" . }}
          args: ["worker"]
          envFrom:
            - configMapRef: { name: labflow-config }
          resources: {{- toYaml .Values.worker.resources | nindent 12 }}</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/ingress.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  ingressClassName: {{ .Values.ingress.className }}
  {{- with .Values.ingress.tlsSecret }}
  tls:
    - hosts: [{{ $.Values.ingress.host | quote }}]
      secretName: {{ . }}
  {{- end }}
  rules:
    - host: {{ .Values.ingress.host }}
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service: { name: api, port: { number: 3000 } }
          - path: /
            pathType: Prefix
            backend:
              service: { name: web, port: { number: 3000 } }
{{- end }}</code></pre>
<p>Hai tệp có dữ liệu. Để ý annotation (ghi chú gắn vào đối tượng) <code>helm.sh/resource-policy: keep</code> ở ổ của Redis, sẽ giải thích ở mục 10.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/db.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: db
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  clusterIP: None
  selector: { app: db }
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  serviceName: db
  replicas: 1
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      enableServiceLinks: false
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: app
            - name: POSTGRES_DB
              value: app
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "app", "-d", "app"]
            periodSeconds: 5
          resources: {{- toYaml .Values.db.resources | nindent 12 }}
          volumeMounts:
            - name: pgdata
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: pgdata
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: {{ .Values.db.storage }} }</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/redis.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: redis
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  selector: { app: redis }
  ports:
    - port: 6379
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: redisdata
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/resource-policy: keep
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests: { storage: {{ .Values.redis.storage }} }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  labels: {{- include "labflow.labels" . | nindent 4 }}
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels: { app: redis }
  template:
    metadata:
      labels: { app: redis }
    spec:
      enableServiceLinks: false
      containers:
        - name: redis
          image: redis:7
          args: ["redis-server", "--appendonly", "yes"]
          ports:
            - containerPort: 6379
          readinessProbe:
            exec:
              command: ["redis-cli", "ping"]
          resources: {{- toYaml .Values.redis.resources | nindent 12 }}
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: redisdata</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/NOTES.txt</code></strong></p>
<pre><code class="language-text">Release {{ .Release.Name }} ({{ .Values.environment }}), revision {{ .Release.Revision }}.
Secret "{{ .Values.existingSecret }}" must exist in namespace {{ .Release.Namespace }}.
Check: kubectl -n {{ .Release.Namespace }} get pods</code></pre>

<h3>4. Đóng gói và kiểm</h3>
<p><strong><code>chay/k8s-11-2-helm-chart/hz.mjs</code></strong></p>
<pre><code class="language-javascript">// Phần dùng chung: gọi helm và kubectl thật (không cần cụm).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import yaml from 'js-yaml';

export const HERE = path.relative(process.cwd(), path.dirname(new URL(import.meta.url).pathname));
export const CHART = path.join(HERE, 'labflow');
export const envFile = (n) =&gt; path.join(HERE, 'envs', &#96;values-&#36;{n}.yaml&#96;);

const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};
export const run = (cmd, args) =&gt;
  execFileSync(cmd, args, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] });
export const helm = (...a) =&gt; run('helm', a);

export function render(...extra) {
  const out = helm('template', 'labflow', CHART, '-n', 'labflow', ...extra);
  return yaml.loadAll(out).filter(Boolean);
}
export const id = (d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;;
export const isHook = (d) =&gt; Boolean(d.metadata.annotations?.['helm.sh/hook']);</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/01-dong-goi.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — lint, dựng bằng giá trị mặc định, đóng gói thành tệp .tgz.
import fs from 'node:fs';
import { helm, run, render, id, isHook, CHART } from './hz.mjs';

process.stdout.write(helm('lint', CHART));

console.log('&#92;nĐối tượng chart sinh ra (giá trị mặc định):');
const docs = render();
for (const d of docs) console.log(&#96;  &#36;{id(d).padEnd(32)}&#36;{isHook(d) ? 'hook' : ''}&#96;.trimEnd());
console.log(&#96;  tổng: &#36;{docs.length}&#96;);

fs.mkdirSync('tmp/goi-11-2', { recursive: true });
helm('package', CHART, '-d', 'tmp/goi-11-2');
const tgz = 'tmp/goi-11-2/labflow-0.1.0.tgz';
console.log('&#92;nTrong labflow-0.1.0.tgz:');
for (const f of run('tar', ['-tzf', tgz]).trim().split('&#92;n').sort()) console.log(&#96;  &#36;{f}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/01-dong-goi.mjs</code></pre>
<div class="out">==&gt; Linting chay/k8s-11-2-helm-chart/labflow
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

Đối tượng chart sinh ra (giá trị mặc định):
  ConfigMap/labflow-config
  PersistentVolumeClaim/redisdata
  Service/api
  Service/db
  Service/redis
  Service/web
  Deployment/api
  Deployment/redis
  Deployment/web
  Deployment/worker
  StatefulSet/db
  Ingress/labflow
  ConfigMap/labflow-schema        hook
  Job/migrate                     hook
  tổng: 14

Trong labflow-0.1.0.tgz:
  labflow/.helmignore
  labflow/Chart.yaml
  labflow/files/schema.sql
  labflow/templates/NOTES.txt
  labflow/templates/_helpers.tpl
  labflow/templates/api.yaml
  labflow/templates/config.yaml
  labflow/templates/db.yaml
  labflow/templates/ingress.yaml
  labflow/templates/migrate.yaml
  labflow/templates/redis.yaml
  labflow/templates/web.yaml
  labflow/templates/worker.yaml
  labflow/values.schema.json
  labflow/values.yaml</div>
<p>Chương trình gọi thật <code>helm lint</code>, <code>helm template</code> (dựng khuôn ra YAML) và <code>helm package</code>. Kết quả <code>.tgz</code> là một tệp nén mang số phiên bản, đẩy được lên kho chart để người khác cài đúng bản đó. Dòng <code>icon is recommended</code> chỉ là gợi ý, không phải lỗi.</p>
<p><code>helm package</code> gói <em>mọi</em> tệp trong thư mục chart, trừ những gì <code>.helmignore</code> loại ra:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/.helmignore</code></strong></p>
<pre><code class="language-text">.git/
*.tgz
*.env
*.dump</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/08-goi-lot-tep.mjs</code></strong></p>
<pre><code class="language-javascript">// 08 — "helm package" gói mọi tệp trong thư mục chart, trừ thứ .helmignore loại ra.
import fs from 'node:fs';
import { helm, run, CHART } from './hz.mjs';

const tam = 'tmp/lot-11-2';
fs.rmSync(tam, { recursive: true, force: true });
fs.cpSync(CHART, &#96;&#36;{tam}/labflow&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{tam}/labflow/local.env&#96;, 'DB_PASSWORD=gia-de-thu&#92;n');
fs.writeFileSync(&#96;&#36;{tam}/labflow/labflow.dump&#96;, 'du lieu gia&#92;n');

function goi(ten) {
  helm('package', &#96;&#36;{tam}/labflow&#96;, '-d', tam);
  const la = run('tar', ['-tzf', &#96;&#36;{tam}/labflow-0.1.0.tgz&#96;]).split('&#92;n').filter((f) =&gt; /&#92;.(env|dump)$/.test(f));
  console.log(&#96;&#36;{ten}: &#36;{la.length ? &#96;LỌT &#36;{la.sort().join(', ')}&#96; : 'không có tệp .env/.dump trong gói'}&#96;);
}
goi('có .helmignore  ');
fs.rmSync(&#96;&#36;{tam}/labflow/.helmignore&#96;);
goi('không .helmignore');</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/08-goi-lot-tep.mjs</code></pre>
<div class="out">có .helmignore  : không có tệp .env/.dump trong gói
không .helmignore: LỌT labflow/labflow.dump, labflow/local.env</div>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Một tệp <code>.env</code> hay bản dump (xuất dữ liệu) để quên trong thư mục chart sẽ đi theo gói tới kho chart, ai tải chart là đọc được. Phòng: đừng để bí mật trong thư mục chart, giữ <code>.helmignore</code>, và liệt kê nội dung gói trước khi phát hành. Đã lỡ đẩy thì coi bí mật là đã lộ và đổi nó.</p></div>

<h3>5. Chứng minh chart không đổi hành vi</h3>
<p>Viết lại 15 đối tượng thành khuôn rất dễ rơi một dòng. Đừng soát bằng mắt. So bản dựng của chart với bản <code>kubectl kustomize</code> của bài 11.1:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — chart (giá trị mặc định) có giống bộ manifest của bài 11.1 không?
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import yaml from 'js-yaml';
import { run, render, id, HERE } from './hz.mjs';

const goc = path.join(HERE, '..', 'k8s-11-1-chuyen-doi', 'k8s');
const cu = yaml.loadAll(run('kubectl', ['kustomize', goc])).filter(Boolean);
const moi = render();

// Kustomize gắn đuôi băm vào tên ConfigMap, Job cũ tên migrate-v1: quy về tên của chart.
const ten = (s) =&gt; s.replace(/^(labflow-(?:config|schema))-[a-z0-9]{10}$/, '$1').replace(/^migrate-v1$/, 'migrate');
const doiTen = (x) =&gt; Array.isArray(x) ? x.map(doiTen)
  : x &amp;&amp; typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) =&gt; [k, doiTen(v)]))
  : typeof x === 'string' ? ten(x) : x;

function khac(a, b, duong, ra) {
  if (isDeepStrictEqual(a, b)) return ra;
  const vat = (v) =&gt; v &amp;&amp; typeof v === 'object';
  if (vat(a) &amp;&amp; vat(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) khac(a[k], b[k], duong ? &#96;&#36;{duong}.&#36;{k}&#96; : k, ra);
  } else ra.push(&#96;&#36;{a === undefined ? 'thêm' : b === undefined ? 'mất' : 'đổi'} &#36;{duong}&#96;);
  return ra;
}

const tim = new Map(moi.map((d) =&gt; [id(d), d]));
let giong = 0;
const lech = [];
for (const d of cu.map(doiTen)) {
  if (d.kind === 'Namespace') { console.log(&#96;&#36;{id(d)}: chart không tạo (dùng --create-namespace)&#96;); continue; }
  const m = tim.get(id(d));
  if (!m) { lech.push(&#96;&#36;{id(d)}: THIẾU trong chart&#96;); continue; }
  tim.delete(id(d));
  // chỉ so phần quyết định hành vi: spec và data (bỏ nhãn, annotation ở metadata)
  const ra = khac(d.spec ?? d.data, m.spec ?? m.data, d.spec ? 'spec' : 'data', []);
  if (ra.length) lech.push(&#96;&#36;{id(d)}: &#36;{ra.join('; ')}&#96;);
  else giong++;
}
console.log(&#96;spec/data giống hệt: &#36;{giong} đối tượng&#96;);
console.log('khác:');
for (const l of lech) console.log(&#96;  &#36;{l}&#96;);
console.log(&#96;chart có thêm: &#36;{[...tim.keys()].join(', ') || 'không'}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs</code></pre>
<div class="out">Namespace/labflow: chart không tạo (dùng --create-namespace)
spec/data giống hệt: 12 đối tượng
khác:
  Deployment/api: thêm spec.template.metadata.annotations
  Deployment/worker: thêm spec.template.metadata.annotations
chart có thêm: không</div>
<p>12 đối tượng giống hệt ở phần <code>spec</code>/<code>data</code>. Hai chỗ khác là annotation checksum, thêm có chủ ý; trên cụm nó làm Pod api và worker được thay một lần. Selector và <code>volumeClaimTemplates</code> (mẫu xin ổ đĩa của StatefulSet) không đổi, điều kiện để mục 11 nhận lại hệ đang chạy.</p>
<p><strong>Giới hạn của phép so:</strong> nó bỏ qua nhãn và annotation ở <code>metadata</code> của đối tượng, và đã quy đổi tên ConfigMap, tên Job trước khi so. Job và ConfigMap schema trong chart là hook, cách chạy khác dù phần ruột giống.</p>

<h3>6. Hai tệp values: dev và prod</h3>
<p><strong><code>chay/k8s-11-2-helm-chart/envs/values-dev.yaml</code></strong></p>
<pre><code class="language-yaml">environment: dev
config:
  pollMs: "500"
api:
  replicas: 1
web:
  replicas: 1
ingress:
  host: dev.labflow.test</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/envs/values-prod.yaml</code></strong></p>
<pre><code class="language-yaml">environment: prod
image:
  repository: registry.example.com/labflow/labflow-mini
  tag: "1.0.0"
api:
  replicas: 3
  resources:
    requests: { cpu: 250m, memory: 256Mi }
    limits: { cpu: "1", memory: 512Mi }
  autoscaling:
    enabled: true
  pdb:
    enabled: true
db:
  storage: 10Gi
  resources:
    requests: { cpu: 500m, memory: 1Gi }
    limits: { memory: 1Gi }
ingress:
  host: labflow.example.com
  tlsSecret: labflow-tls</code></pre>
<p><code>registry.example.com</code> là địa chỉ giữ chỗ; bạn thay bằng kho ảnh thật. Prod bật HPA, nên <code>api.replicas: 3</code> trở thành <code>minReplicas</code> (số Pod ít nhất). Cụm cần có metrics-server (thành phần đo CPU, RAM của Pod, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>); thiếu nó, đối tượng HPA vẫn được tạo nhưng không co giãn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">envs/values-prod.yaml hoặc values-dev.yaml</span><span class="lz-v">Chỉ phần khác. Lớp trên thắng.</span></div>
<div class="lz-layer"><span class="lz-k">labflow/values.yaml</span><span class="lz-v">Mặc định, trùng bài 11.1.</span></div>
<div class="lz-layer"><span class="lz-k">labflow/templates/</span><span class="lz-v">Một bộ khuôn duy nhất cho mọi môi trường.</span></div>
</div>
<p><strong><code>chay/k8s-11-2-helm-chart/03-dev-va-prod.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — cùng một chart, hai tệp values: đọc lại kết quả dựng của dev và prod.
import { render, envFile, id } from './hz.mjs';

const dung = (n) =&gt; render('-f', envFile(n));
const tim = (docs, k) =&gt; docs.find((d) =&gt; id(d) === k);
const the = { dev: dung('dev'), prod: dung('prod') };

const dong = {
  'số đối tượng': (d) =&gt; d.length,
  'api replicas (Deployment)': (d) =&gt; tim(d, 'Deployment/api').spec.replicas ?? '(HPA giữ)',
  'HPA min..max': (d) =&gt; { const h = tim(d, 'HorizontalPodAutoscaler/api'); return h ? &#96;&#36;{h.spec.minReplicas}..&#36;{h.spec.maxReplicas}&#96; : 'không có'; },
  'PodDisruptionBudget': (d) =&gt; (tim(d, 'PodDisruptionBudget/api') ? 'có' : 'không có'),
  'web replicas': (d) =&gt; tim(d, 'Deployment/web').spec.replicas,
  'ảnh': (d) =&gt; tim(d, 'Deployment/api').spec.template.spec.containers[0].image,
  'POLL_MS': (d) =&gt; tim(d, 'ConfigMap/labflow-config').data.POLL_MS ?? '(app tự dùng 2000)',
  'ổ của db': (d) =&gt; tim(d, 'StatefulSet/db').spec.volumeClaimTemplates[0].spec.resources.requests.storage,
  'host': (d) =&gt; tim(d, 'Ingress/labflow').spec.rules[0].host,
  'TLS': (d) =&gt; tim(d, 'Ingress/labflow').spec.tls?.[0].secretName ?? 'không',
  'đối tượng Secret trong bản dựng': (d) =&gt; d.filter((x) =&gt; x.kind === 'Secret').length,
};
for (const [ten, f] of Object.entries(dong)) {
  console.log(ten);
  for (const [env, docs] of Object.entries(the)) console.log(&#96;  &#36;{env.padEnd(5)}&#36;{f(docs)}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/03-dev-va-prod.mjs</code></pre>
<div class="out">số đối tượng
  dev  14
  prod 16
api replicas (Deployment)
  dev  1
  prod (HPA giữ)
HPA min..max
  dev  không có
  prod 3..6
PodDisruptionBudget
  dev  không có
  prod có
web replicas
  dev  1
  prod 2
ảnh
  dev  labflow-mini:1.0
  prod registry.example.com/labflow/labflow-mini:1.0.0
POLL_MS
  dev  500
  prod (app tự dùng 2000)
ổ của db
  dev  1Gi
  prod 10Gi
host
  dev  dev.labflow.test
  prod labflow.example.com
TLS
  dev  không
  prod labflow-tls
đối tượng Secret trong bản dựng
  dev  0
  prod 0</div>
<p>Hai dòng đáng nhìn: prod nhiều hơn dev đúng hai đối tượng (HPA, PDB); cả hai bản dựng có <strong>0 Secret</strong>. Secret <code>labflow-secret</code> được tạo riêng trong từng namespace, mỗi môi trường một mật khẩu khác nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — rải <code>if eq .Values.environment "prod"</code> khắp khuôn.</strong> Khi đó prod chạy những nhánh mà dev chưa bao giờ chạy, và muốn thêm môi trường staging (bản diễn tập) thì phải sửa khuôn. Hãy đặt công tắc theo <em>tính năng</em> (<code>autoscaling.enabled</code>, <code>pdb.enabled</code>) và để tệp values chọn. Chart này chỉ dùng <code>environment</code> cho lược đồ và lời nhắn.</p></div>

<h3>7. Cửa chặn: lược đồ values có luật riêng cho prod</h3>
<p><strong>Lược đồ</strong> (<code>values.schema.json</code>) mô tả khoá nào được phép, kiểu gì. Helm kiểm nó khi <code>lint</code>, <code>template</code>, <code>install</code>, <code>upgrade</code>. Điểm mới so với 7.1 là cặp <code>if</code>/<code>then</code> của chuẩn JSON Schema: <em>nếu</em> môi trường là prod <em>thì</em> bắt buộc có tag, ít nhất 2 bản API và có TLS.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/values.schema.json</code></strong></p>
<pre><code class="language-json">{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "additionalProperties": false,
  "definitions": {
    "workload": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "replicas": { "type": "integer", "minimum": 0 },
        "resources": { "type": "object" }
      }
    },
    "store": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "storage": { "type": "string", "pattern": "^[0-9]+(Mi|Gi)$" },
        "resources": { "type": "object" }
      }
    }
  },
  "properties": {
    "environment": { "enum": ["dev", "prod"] },
    "global": { "type": "object" },
    "image": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "repository": { "type": "string", "minLength": 1 },
        "tag": { "type": "string", "not": { "const": "latest" } }
      }
    },
    "existingSecret": { "type": "string", "minLength": 1 },
    "config": {
      "type": "object",
      "additionalProperties": false,
      "properties": { "pollMs": { "type": "string", "pattern": "^[0-9]*$" } }
    },
    "api": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "replicas": { "type": "integer", "minimum": 1 },
        "resources": { "type": "object" },
        "autoscaling": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "enabled": { "type": "boolean" },
            "maxReplicas": { "type": "integer", "minimum": 1 },
            "cpuPercent": { "type": "integer", "minimum": 1 }
          }
        },
        "pdb": {
          "type": "object",
          "additionalProperties": false,
          "properties": { "enabled": { "type": "boolean" } }
        }
      }
    },
    "web": { "$ref": "#/definitions/workload" },
    "worker": { "$ref": "#/definitions/workload" },
    "db": { "$ref": "#/definitions/store" },
    "redis": { "$ref": "#/definitions/store" },
    "ingress": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "enabled": { "type": "boolean" },
        "className": { "type": "string" },
        "host": { "type": "string", "minLength": 1 },
        "tlsSecret": { "type": "string" }
      }
    }
  },
  "if": { "properties": { "environment": { "const": "prod" } } },
  "then": {
    "properties": {
      "image": {
        "required": ["tag"],
        "properties": { "tag": { "minLength": 1 } }
      },
      "api": { "properties": { "replicas": { "minimum": 2 } } },
      "ingress": { "properties": { "tlsSecret": { "minLength": 1 } } }
    }
  }
}</code></pre>
<p><strong><code>chay/k8s-11-2-helm-chart/04-cua-chan.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — lược đồ values chặn cấu hình sai TRƯỚC khi chạm cụm.
import { helm, envFile, CHART } from './hz.mjs';

const thu = [
  ['prod đúng', 'prod', []],
  ['prod bỏ TLS', 'prod', ['--set', 'ingress.tlsSecret=']],
  ['prod chỉ 1 bản api', 'prod', ['--set', 'api.replicas=1']],
  ['prod quên tag', 'prod', ['--set', 'image.tag=']],
  ['dev dùng tag latest', 'dev', ['--set', 'image.tag=latest']],
  ['dev gõ sai khoá', 'dev', ['--set', 'api.replica=5']],
  ['dev 1 bản, không TLS', 'dev', []],
  ['tệp prod, ghi nhầm dev', 'prod', ['--set', 'environment=dev', '--set', 'ingress.tlsSecret=']],
];
for (const [ten, env, them] of thu) {
  try {
    helm('template', 'labflow', CHART, '-f', envFile(env), ...them);
    console.log(&#96;QUA   &#36;{ten}&#96;);
  } catch (e) {
    const ly = e.stderr.split('&#92;n').filter((l) =&gt; l.startsWith('- at ')).join(' | ');
    console.log(&#96;CHẶN  &#36;{ten}&#92;n        &#36;{ly || e.stderr.trim()}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/04-cua-chan.mjs</code></pre>
<div class="out">QUA   prod đúng
CHẶN  prod bỏ TLS
        - at '/ingress/tlsSecret': minLength: got 0, want 1
CHẶN  prod chỉ 1 bản api
        - at '/api/replicas': minimum: got 1, want 2
CHẶN  prod quên tag
        - at '/image/tag': minLength: got 0, want 1
CHẶN  dev dùng tag latest
        - at '/image/tag': 'not' failed
CHẶN  dev gõ sai khoá
        - at '/api': additional properties 'replica' not allowed
QUA   dev 1 bản, không TLS
QUA   tệp prod, ghi nhầm dev</div>
<p>Đọc dòng cuối thật kỹ. Lấy tệp prod nhưng ghi <code>environment=dev</code> thì bỏ TLS vẫn <strong>qua</strong>. Lược đồ chỉ tin điều tệp tự khai. Vì vậy CI (máy chạy kiểm tự động) phải tự kiểm thêm: tệp dùng để lên production có đúng <code>environment: prod</code> không.</p>
<p>Còn một lỗ nữa: lược đồ này không so được hai trường với nhau. Dựng prod kèm <code>--set api.autoscaling.maxReplicas=1</code> vẫn qua, ra <code>minReplicas: 3</code> và <code>maxReplicas: 1</code>, một HPA mà cụm sẽ từ chối. CI hoặc template phải tự kiểm, ví dụ thêm vào khuôn một dòng dùng <code>fail</code> (dừng việc dựng kèm lời báo): <code>{{- if and .Values.api.autoscaling.enabled (lt (int .Values.api.autoscaling.maxReplicas) (int .Values.api.replicas)) }}{{ fail "maxReplicas &lt; replicas" }}{{ end }}</code>. Chart in trong bài chưa có dòng này.</p>

<h3>8. Soát trước khi nâng: những thay đổi không êm</h3>
<p>YAML đúng và lược đồ qua vẫn chưa đủ. Một số thay đổi bị cụm từ chối, hoặc được nhận rồi gây đau. Bộ soát sau so hai bản dựng theo vài luật tự viết. Nó <em>không</em> hỏi cụm và không biết hết mọi trường bất biến.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/06-truoc-khi-nang.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — soát trước khi nâng: so bản dựng đang chạy với bản sắp áp.
import { isDeepStrictEqual } from 'node:util';
import { render, envFile, id, isHook } from './hz.mjs';

export function soat(cu, moi) {
  const ra = [];
  const truoc = new Map(cu.map((d) =&gt; [id(d), d]));
  for (const d of moi.filter((x) =&gt; !isHook(x))) {
    const c = truoc.get(id(d));
    if (!c) continue;
    const doi = (f) =&gt; !isDeepStrictEqual(f(c), f(d));
    if (d.kind === 'StatefulSet' &amp;&amp; doi((x) =&gt; x.spec.volumeClaimTemplates))
      ra.push(&#96;CHẶN     &#36;{id(d)}: volumeClaimTemplates đổi&#96;);
    if (['StatefulSet', 'Deployment'].includes(d.kind) &amp;&amp; doi((x) =&gt; x.spec.selector))
      ra.push(&#96;CHẶN     &#36;{id(d)}: selector đổi&#96;);
    if (d.kind === 'Deployment' &amp;&amp; c.spec.replicas !== undefined &amp;&amp; d.spec.replicas === undefined)
      ra.push(&#96;CẨN THẬN &#36;{id(d)}: bỏ trường replicas (đang là &#36;{c.spec.replicas})&#96;);
    if (d.kind === 'PersistentVolumeClaim' &amp;&amp; doi((x) =&gt; x.spec.resources))
      ra.push(&#96;CẨN THẬN &#36;{id(d)}: đổi dung lượng (tuỳ StorageClass; không thu nhỏ được)&#96;);
  }
  for (const k of truoc.keys())
    if (!moi.some((d) =&gt; id(d) === k)) ra.push(&#96;CẨN THẬN &#36;{k}: sẽ bị xoá&#96;);
  return ra;
}

const thu = [
  ['tăng ổ db 1Gi -&gt; 5Gi', [], ['--set', 'db.storage=5Gi']],
  ['bật autoscaling', [], ['--set', 'api.autoscaling.enabled=true']],
  ['tắt ingress', [], ['--set', 'ingress.enabled=false']],
  ['đổi ảnh', [], ['--set', 'image.tag=1.1']],
  ['nhầm tệp: đang prod, dựng dev', ['-f', envFile('prod')], ['-f', envFile('dev')]],
];
// Có tham số: node 06-truoc-khi-nang.mjs redis.storage=5Gi (so với giá trị mặc định)
const rieng = process.argv[2];
for (const [ten, cu, moi] of rieng ? [[rieng, [], ['--set', rieng]]] : thu) {
  console.log(&#96;# &#36;{ten}&#96;);
  const ra = soat(render(...cu), render(...moi));
  for (const l of ra.length ? ra : ['không thấy gì trong các luật đã viết']) console.log(&#96;  &#36;{l}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/06-truoc-khi-nang.mjs</code></pre>
<div class="out"># tăng ổ db 1Gi -&gt; 5Gi
  CHẶN     StatefulSet/db: volumeClaimTemplates đổi
# bật autoscaling
  CẨN THẬN Deployment/api: bỏ trường replicas (đang là 2)
# tắt ingress
  CẨN THẬN Ingress/labflow: sẽ bị xoá
# đổi ảnh
  không thấy gì trong các luật đã viết
# nhầm tệp: đang prod, dựng dev
  CHẶN     StatefulSet/db: volumeClaimTemplates đổi
  CẨN THẬN PodDisruptionBudget/api: sẽ bị xoá
  CẨN THẬN HorizontalPodAutoscaler/api: sẽ bị xoá</div>
<p><code>CHẶN</code> = cụm sẽ từ chối thay đổi trên <em>đối tượng đó</em> (không phải cả lần nâng, xem hộp bên dưới); <code>CẨN THẬN</code> = cụm nhận, nhưng có thể gây đau.</p>
<ul>
<li><strong>Tăng <code>db.storage</code>:</strong> phần lớn <code>spec</code> của StatefulSet không sửa được sau khi tạo, trong đó có <code>volumeClaimTemplates</code>. Cụm từ chối bản vá StatefulSet và lần nâng báo lỗi, nhưng phần khác của release vẫn có thể đã đổi. Muốn ổ to hơn phải sửa PVC (phiếu xin ổ) <code>pgdata-db-0</code> nếu StorageClass (loại ổ) cho phép giãn, một việc riêng có runbook (sổ tay xử lý) và sao lưu.</li>
<li><strong>Bật autoscaling trên release đang chạy:</strong> trường <code>replicas</code> biến mất khỏi manifest. Tài liệu HPA cảnh báo việc gỡ trường này có thể làm số Pod tụt về 1 (giá trị mặc định) một lúc; đọc mục chuyển sang autoscaling trước khi làm lúc đông người dùng.</li>
<li><strong>Nhầm tệp:</strong> đang prod mà nâng bằng tệp dev. Cụm từ chối bản vá StatefulSet, nhưng <strong>prod vẫn có thể hỏng</strong>: Ingress đổi sang <code>dev.labflow.test</code> và mất TLS, Deployment và ConfigMap nhận cấu hình dev.</li>
</ul>
<div class="callout danger"><p><strong>Bị báo lỗi KHÔNG có nghĩa là chưa đổi gì.</strong> <code>helm upgrade</code> không nguyên tử (không phải “được cả hoặc không gì cả”). Cụm xét từng đối tượng một: nó từ chối riêng StatefulSet, còn những đối tượng khác vẫn có thể được áp.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Hook pre-upgrade</span><span class="lz-d">Job migration đã chạy xong, database có thể đã đổi.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Áp từng đối tượng</span><span class="lz-d">Deployment, ConfigMap, Ingress: có thể đã đổi. StatefulSet: bị từ chối.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ghi sổ</span><span class="lz-d">Lệnh báo lỗi, release bị ghi <code>failed</code>. Cụm ở trạng thái nửa cũ nửa mới.</span></div>
</div>
<p>Vì vậy phải <strong>chặn trước khi chạy upgrade</strong> (CI kiểm đúng tệp môi trường, đọc kết quả bộ soát). Nếu đã lỡ chạy: xem <code>helm history</code>, rồi <code>helm rollback</code> về revision tốt gần nhất và kiểm lại các đối tượng. Hoặc ngay từ đầu nâng với <code>--atomic</code> (Helm 4: <code>--rollback-on-failure</code>) để Helm tự quay lui khi lỗi. Cả hai cách đều không hoàn lại những gì migration đã đổi trong database, và trong lúc chờ quay lui cấu hình sai vẫn có thể đã phục vụ người dùng.</p>
<pre><code class="language-bash">helm history labflow -n labflow
helm rollback labflow &lt;REVISION&gt; -n labflow --wait</code></pre>
<p>Thay <code>&lt;REVISION&gt;</code> bằng số của bản tốt gần nhất. Chuỗi sự việc trên chưa được chạy trong bài vì máy soạn không có cụm.</p>

<h3>9. Migration: hook đúng chỗ, và một cái bẫy chỉ lộ khi cài lần đầu</h3>
<p>Bài 11.1 chạy Job <code>migrate-v1</code> rồi mỗi bản lại đổi tên. Với Helm, Job thành <strong>hook</strong>: đối tượng được Helm chạy ở một thời điểm riêng, và với Job thì Helm chờ nó xong. Bài 7.1 dùng <code>pre-install,pre-upgrade</code> được vì database nằm ngoài chart. Ở đây database nằm <em>trong</em> chart:</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>pre-install</code> cho migration khi database cũng do chart tạo.</strong> <code>pre-install</code> chạy trước khi <em>bất kỳ</em> đối tượng thường nào được tạo. Job chờ <code>db</code>, mà <code>db</code> chờ Job xong mới được tạo: kẹt vòng, tới hết <code>--timeout</code> (mặc định 5 phút) thì cài hỏng. Cách tránh trong chart này: <code>post-install,pre-upgrade</code>.</p></div>
<p>Còn một bẫy nữa. Ở lần nâng, <code>pre-upgrade</code> chạy trước khi đối tượng thường được cập nhật. Nếu ConfigMap chứa <code>schema.sql</code> là đối tượng thường, Job đọc <strong>bản cũ</strong>. Vì thế ConfigMap đó cũng là hook, với trọng số (<code>hook-weight</code>, số nhỏ chạy trước) <code>-5</code>:</p>
<p><strong><code>chay/k8s-11-2-helm-chart/labflow/templates/migrate.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-schema
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "-5"
    helm.sh/hook-delete-policy: before-hook-creation
data:
  schema.sql: |
    {{- .Files.Get "files/schema.sql" | nindent 4 }}
---
apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: before-hook-creation
spec:
  backoffLimit: 4
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      initContainers:
        - name: wait-db
          image: postgres:17
          command: ["sh", "-c", "until pg_isready -h db -U app; do sleep 2; done"]
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
          env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
          volumeMounts:
            - name: sql
              mountPath: /sql
              readOnly: true
      volumes:
        - name: sql
          configMap:
            name: labflow-schema</code></pre>
<p>Mô phỏng sau đọc bản dựng thật của chart và áp quy tắc thứ tự trong tài liệu hook. Nó thử ba phương án. Nó bỏ qua thời gian, việc kéo ảnh, Pod thật.</p>
<p><strong><code>chay/k8s-11-2-helm-chart/05-thu-tu-hook.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — MÔ PHỎNG thứ tự Helm chạy hook, đọc đúng bản dựng của chart.
import { render, id, isHook } from './hz.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/topics/charts_hooks/');
const docs = render();
const SU_KIEN = { install: ['pre-install', 'post-install'], upgrade: ['pre-upgrade', 'post-upgrade'] };

function chay(thaoTac, ghiDe = {}, daCo = new Map()) {
  const cum = new Map(daCo);
  const [truoc, sau] = SU_KIEN[thaoTac];
  const hook = (d) =&gt; (d.kind in ghiDe ? ghiDe[d.kind] : d.metadata.annotations?.['helm.sh/hook']);
  const nang = (ev) =&gt; docs
    .filter((d) =&gt; hook(d)?.split(',').includes(ev))
    .sort((a, b) =&gt; Number(a.metadata.annotations['helm.sh/hook-weight']) - Number(b.metadata.annotations['helm.sh/hook-weight']));
  const chayHook = (ev) =&gt; {
    for (const d of nang(ev)) {
      console.log(&#96;  &#36;{ev}: tạo &#36;{id(d)}&#96;);
      if (d.kind !== 'Job') { cum.set(id(d), 'mới'); continue; }
      const can = ['Service/db', 'StatefulSet/db'].filter((k) =&gt; !cum.has(k));
      if (can.length) { console.log(&#96;    wait-db lặp mãi: chưa có &#36;{can.join(', ')} ⇒ Helm chờ tới hết --timeout, thao tác HỎNG&#96;); return false; }
      const sql = cum.get('ConfigMap/labflow-schema');
      console.log(sql ? &#96;    Job chạy với schema &#36;{sql === 'mới' ? 'MỚI' : 'CŨ (của lần cài trước)'}&#96; : '    Pod của Job kẹt: chưa có ConfigMap/labflow-schema');
      if (!sql) return false;
    }
    return true;
  };
  if (!chayHook(truoc)) return;
  const thuong = docs.filter((d) =&gt; !hook(d));
  for (const d of thuong) cum.set(id(d), 'mới');
  console.log(&#96;  áp &#36;{thuong.length} đối tượng thường&#96;);
  chayHook(sau);
}

const cuaLanTruoc = new Map(docs.map((d) =&gt; [id(d), 'cũ']));
// Phương án A, B ghi đè annotation để so; phương án C giữ nguyên chart.
const schema = docs.find((d) =&gt; id(d) === 'ConfigMap/labflow-schema');
const goc = structuredClone(schema.metadata.annotations);
const datSchema = (v) =&gt; { if (v) schema.metadata.annotations = { ...goc, 'helm.sh/hook': v }; else delete schema.metadata.annotations; };

console.log('&#92;n[A] hook "pre-install,pre-upgrade" — cài lần đầu');
datSchema('pre-install,pre-upgrade');
chay('install', { Job: 'pre-install,pre-upgrade' });

console.log('&#92;n[B] Job là hook, ConfigMap schema là đối tượng thường — nâng cấp');
datSchema(null);
chay('upgrade', { Job: 'post-install,pre-upgrade' }, cuaLanTruoc);

console.log('&#92;n[C] đúng như chart — cài lần đầu');
datSchema('post-install,pre-upgrade');
chay('install');

console.log('&#92;n[C] đúng như chart — nâng cấp');
chay('upgrade', {}, cuaLanTruoc);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/05-thu-tu-hook.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs/topics/charts_hooks/

[A] hook "pre-install,pre-upgrade" — cài lần đầu
  pre-install: tạo ConfigMap/labflow-schema
  pre-install: tạo Job/migrate
    wait-db lặp mãi: chưa có Service/db, StatefulSet/db ⇒ Helm chờ tới hết --timeout, thao tác HỎNG

[B] Job là hook, ConfigMap schema là đối tượng thường — nâng cấp
  pre-upgrade: tạo Job/migrate
    Job chạy với schema CŨ (của lần cài trước)
  áp 13 đối tượng thường

[C] đúng như chart — cài lần đầu
  áp 12 đối tượng thường
  post-install: tạo ConfigMap/labflow-schema
  post-install: tạo Job/migrate
    Job chạy với schema MỚI

[C] đúng như chart — nâng cấp
  pre-upgrade: tạo ConfigMap/labflow-schema
  pre-upgrade: tạo Job/migrate
    Job chạy với schema MỚI
  áp 12 đối tượng thường</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cài lần đầu</span><span class="lz-t">tạo đối tượng → post-install</span><span class="lz-d">db được tạo trước, Job chờ db rồi tạo bảng.</span></div>
<div class="lz-step"><span class="lz-k">Nâng cấp</span><span class="lz-t">pre-upgrade → cập nhật đối tượng</span><span class="lz-d">Bảng đổi xong rồi Pod mới mới ra. Job hỏng thì app giữ nguyên bản cũ.</span></div>
<div class="lz-step"><span class="lz-k">Quay lui</span><span class="lz-t">không chạy migration</span><span class="lz-d">Chart không khai hook rollback. Bảng giữ nguyên.</span></div>
</div>
<p>Hệ quả phải nhớ:</p>
<ul>
<li>Cài lần đầu, API có thể Ready trước khi bảng được tạo, vì <code>/readyz</code> chỉ thử kết nối tới db.</li>
<li>Đừng sửa <code>/readyz</code> để đòi bảng rồi cài với <code>--wait</code>: Helm chờ Pod Ready mới chạy <code>post-install</code>, mà Pod chờ bảng. Lại kẹt vòng.</li>
<li>Khi nâng, Pod <em>cũ</em> đang chạy trên bảng <em>mới</em>. Đổi bảng phải tương thích với cả hai bản.</li>
<li>Argo CD ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">bài 11.3</a> có cách xử lý hook riêng; đừng giả định nó giống hệt lệnh <code>helm</code>.</li>
</ul>

<h3>10. Gỡ cài: cái gì mất, cái gì ở lại</h3>
<p><strong><code>chay/k8s-11-2-helm-chart/07-go-cai.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — MÔ PHỎNG helm uninstall: thứ gì bị xoá, thứ gì ở lại.
import { render, id, isHook } from './hz.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs (hooks, resource-policy) và kubernetes.io (StatefulSet)');
const docs = render();
const bi = [], con = [];
for (const d of docs) {
  if (isHook(d)) con.push([id(d), 'đối tượng hook, release không quản']);
  else if (d.metadata.annotations?.['helm.sh/resource-policy'] === 'keep') con.push([id(d), 'resource-policy: keep']);
  else bi.push(id(d));
}
for (const s of docs.filter((d) =&gt; d.kind === 'StatefulSet'))
  for (const t of s.spec.volumeClaimTemplates ?? [])
    for (let i = 0; i &lt; s.spec.replicas; i++)
      con.push([&#96;PersistentVolumeClaim/&#36;{t.metadata.name}-&#36;{s.metadata.name}-&#36;{i}&#96;, 'do StatefulSet tạo, mặc định giữ lại']);
con.push(['Secret/labflow-secret', 'bạn tạo tay, ngoài chart']);

console.log(&#96;&#92;nbị xoá (&#36;{bi.length}):&#96;);
for (const k of bi) console.log(&#96;  &#36;{k}&#96;);
console.log(&#96;&#92;nở lại (&#36;{con.length}):&#96;);
for (const [k, vi] of con) console.log(&#96;  &#36;{k.padEnd(36)}&#36;{vi}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/07-go-cai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs (hooks, resource-policy) và kubernetes.io (StatefulSet)

bị xoá (11):
  ConfigMap/labflow-config
  Service/api
  Service/db
  Service/redis
  Service/web
  Deployment/api
  Deployment/redis
  Deployment/web
  Deployment/worker
  StatefulSet/db
  Ingress/labflow

ở lại (5):
  PersistentVolumeClaim/redisdata     resource-policy: keep
  ConfigMap/labflow-schema            đối tượng hook, release không quản
  Job/migrate                         đối tượng hook, release không quản
  PersistentVolumeClaim/pgdata-db-0   do StatefulSet tạo, mặc định giữ lại
  Secret/labflow-secret               bạn tạo tay, ngoài chart</div>
<ul>
<li><code>redisdata</code> là đối tượng của release, nên <code>helm uninstall</code> sẽ xoá nó cùng hàng đợi thông báo. <code>resource-policy: keep</code> bảo Helm bỏ qua. Đổi lại nó thành “mồ côi”: Helm không quản nữa, cài lại phải kiểm, và bạn tự xoá khi thật sự không cần.</li>
<li><code>pgdata-db-0</code> do StatefulSet tạo ra, mặc định không bị xoá theo.</li>
<li>Xoá <strong>namespace</strong> thì mọi thứ ở trên đều đi, kể cả PVC. <code>keep</code> không cứu được.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gỡ, tạo mật khẩu mới, cài lại.</strong> Ổ <code>pgdata-db-0</code> còn dữ liệu cũ. Ảnh <code>postgres</code> chỉ dùng <code>POSTGRES_PASSWORD</code> khi khởi tạo thư mục dữ liệu <em>rỗng</em>, nên mật khẩu trong database vẫn là cái cũ, còn app cầm cái mới. <code>/readyz</code> của bài chỉ mở kết nối TCP nên API vẫn Ready, lỗi xác thực hiện ở Job migrate. Cách tránh: giữ Secret cũ, hoặc đổi mật khẩu trong database trước rồi mới đổi Secret.</p></div>

<h3>11. Lên cụm kind của bạn</h3>
<p><strong>A. Cài mới môi trường dev.</strong> Đứng ở thư mục dự án:</p>
<pre><code class="language-bash">C=chay/k8s-11-2-helm-chart/labflow
E=chay/k8s-11-2-helm-chart/envs
docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.0 --name labflow
kubectl config current-context

kubectl create namespace labflow-dev
kubectl -n labflow-dev create secret generic labflow-secret &#92;
  --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
helm install labflow $C -n labflow-dev -f $E/values-dev.yaml --wait --timeout 5m

helm list -n labflow-dev
kubectl -n labflow-dev get pods,job,pvc
kubectl -n labflow-dev logs job/migrate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> context là <code>kind-labflow</code>; lệnh <code>install</code> in lời nhắn của <code>NOTES.txt</code>; release <code>labflow</code> ở trạng thái <code>deployed</code>, revision 1; PVC Bound; Pod của Job <code>migrate</code> ở Completed, log có <code>CREATE TABLE</code>; các Pod còn lại Running và READY. <strong>Đạt khi:</strong> chạy <code>kubectl -n labflow-dev port-forward svc/api 19920:3000</code>, rồi ở cửa sổ khác <code>curl -i -X POST "http://127.0.0.1:19920/bookings?room=B203"</code> trả 201.</p></div>
<p><strong>B. Nâng và quay lui.</strong> Lần nào cũng kèm tệp values. Ở đây dùng <code>--set-string</code> vì <code>--set</code> tự đoán kiểu (<code>1000</code> thành số, lược đồ đòi chuỗi nên báo <code>got number, want string</code>), còn <code>--set-string</code> luôn giữ giá trị là chuỗi:</p>
<pre><code class="language-bash">helm upgrade labflow $C -n labflow-dev -f $E/values-dev.yaml --set-string config.pollMs=1000 --wait
helm history labflow -n labflow-dev
kubectl -n labflow-dev get pods,job
helm rollback labflow 1 -n labflow-dev --wait
kubectl -n labflow-dev get configmap labflow-config -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> khi nâng, Job <code>migrate</code> được tạo lại (bản cũ bị xoá trước), rồi Pod api và worker được thay vì checksum đổi; Job không lỗi dù bảng đã có, nhờ <code>IF NOT EXISTS</code>. Sau rollback, lịch sử có ba revision và <code>POLL_MS</code> trở lại <code>500</code>. <strong>Đạt khi:</strong> đúng giá trị đó và không có Job migration nào chạy thêm lúc quay lui.</p></div>
<p><strong>C. Nhận lại hệ đã dựng bằng <code>kubectl apply -k</code> ở bài 11.1.</strong> Các đối tượng trong namespace <code>labflow</code> đã tồn tại nhưng không thuộc release nào. Helm mặc định từ chối đè lên chúng. Cờ <code>--take-ownership</code> bỏ kiểm tra đó và nhận quyền quản lý. Sao lưu database trước (cách làm ở mục 14 bài 11.1).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">So và sao lưu</span><span class="lz-d">Chạy 02, dump database.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Diễn tập</span><span class="lz-d"><code>--dry-run=server</code>, đọc bản dựng.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nhận quyền</span><span class="lz-d"><code>helm install --take-ownership</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Dọn đồ cũ</span><span class="lz-d">Job <code>migrate-v1</code> và ConfigMap đuôi băm.</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs
helm install labflow $C -n labflow --dry-run=server --take-ownership
helm install labflow $C -n labflow --take-ownership --wait --timeout 5m
helm get manifest labflow -n labflow
kubectl -n labflow get configmap,job
kubectl -n labflow delete job migrate-v1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> release <code>labflow</code> được tạo; <code>db-0</code> giữ nguyên PVC cũ; Pod api và worker được thay một lần. Hai ConfigMap tên có đuôi băm của Kustomize vẫn còn, bạn tự xoá bằng đúng tên đang thấy. Nếu bạn dùng Helm 4 và gặp báo xung đột trường do server-side apply (cụm tự trộn thay đổi), dừng lại đọc thông báo; bài chưa thử trường hợp này. <strong>Đạt khi:</strong> số dòng bảng <code>booking</code> trước và sau bằng nhau.</p></div>
<div class="callout danger"><p>Sau khi Helm nhận quyền, <strong>đừng chạy <code>kubectl delete -k</code> trên thư mục của bài 11.1</strong> để “dọn đồ cũ”. Tên đối tượng trùng nhau, và thư mục đó còn khai cả Namespace: lệnh sẽ xoá hệ đang chạy cùng ổ dữ liệu. Chỉ xoá từng đối tượng thừa theo tên. Từ đây chart là nguồn duy nhất.</p></div>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">máy bạn / CI</span><span class="lz-v"><code>helm</code> trộn values, kiểm lược đồ, dựng YAML. HPA, TLS, tên miền được quyết định ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Nhận và lưu đối tượng, kèm Secret ghi sổ release.</span></div>
<div class="lz-layer"><span class="lz-k">controller</span><span class="lz-v">Job controller chạy migration; Deployment, StatefulSet tạo Pod.</span></div>
<div class="lz-layer"><span class="lz-k">scheduler + kubelet</span><span class="lz-v">Chọn node theo requests của từng môi trường; chạy container, hỏi probe.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-v">Pod gọi <code>db</code>, <code>redis</code> bằng đúng tên chart giữ nguyên.</span></div>
</div>

<h3>13. Nếu… thì sao, và với cuongthai.com</h3>
<ul>
<li><strong>Nếu Job migration hỏng khi nâng?</strong> Lần nâng thất bại trước khi Deployment bị đổi. Đọc <code>kubectl logs job/migrate</code>, sửa, nâng lại. Tệp SQL chạy dở có thể đã đổi một phần bảng.</li>
<li><strong>Nếu ảnh mới chạy là chết?</strong> Thêm <code>--atomic</code> (Helm 4: <code>--rollback-on-failure</code>) để Helm tự quay lui khi Pod không Ready trong hạn. Bảng đã đổi thì không quay lại.</li>
<li><strong>Nếu dev và prod ở chung một cụm?</strong> Tách namespace chưa đủ cách ly: còn cần quyền (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>) và NetworkPolicy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>). Chart này chưa có hai thứ đó.</li>
</ul>
<div class="note-ct"><p><strong>cuongthai.com</strong> chạy Docker Compose trên một VPS, nên không có chỗ cho Helm. Nhưng ba ý của bài áp dụng được ngay. Một: ghim đúng thứ được phát hành; ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy thay vì commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Hai: mỗi môi trường một bộ bí mật; ngày 10/10/2026 chạy test với khoá R2 thật đã để rác trên bucket production. Ba: cửa chặn trước khi chạy; ngày 18/08/2026 một ảnh dựng nhầm Dockerfile làm API trả 502 khoảng bảy phút. Lược đồ values <em>không</em> bắt được lỗi kiểu đó, vì tag hợp lệ mà ảnh vẫn hỏng: vẫn phải chạy thử ảnh và smoke-test (gọi thử các đường chính). Chart đáng viết khi bạn đã có cụm và phải dựng cùng một app nhiều lần.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chart và tệp values nằm trong Git, đổi qua pull request (yêu cầu gộp mã) có người duyệt.</li>
<li>CI chạy <code>helm lint --strict</code> và <code>helm template</code> cho từng tệp môi trường, đính bản dựng để người duyệt xem khác biệt.</li>
<li>Mỗi lần đổi chart tăng <code>version</code>; một số đã phát hành không bị ghi đè.</li>
<li>Production lên bằng CI hoặc GitOps (cụm tự kéo theo Git), không <code>helm upgrade</code> từ laptop; dev thường chỉ được đọc.</li>
<li>Database production hay là dịch vụ quản lý ngoài cụm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>); migration có bước duyệt và sao lưu riêng.</li>
<li>Bí mật do công cụ riêng cấp (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>); chart chỉ nhận tên.</li>
</ul>
<pre><code class="language-bash">set -euo pipefail
for env in dev prod; do
  helm lint chay/k8s-11-2-helm-chart/labflow --strict -f chay/k8s-11-2-helm-chart/envs/values-$env.yaml
  helm template labflow chay/k8s-11-2-helm-chart/labflow -f chay/k8s-11-2-helm-chart/envs/values-$env.yaml &gt; dung-$env.yaml
done
grep -qx "environment: prod" chay/k8s-11-2-helm-chart/envs/values-prod.yaml</code></pre>
<p>Dòng cuối là phần lược đồ không tự làm được: kiểm tệp prod khai đúng là prod.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Dev và prod khác nhau thì làm hai chart hay một?”</strong> Trả lời mẫu: “Một chart, mỗi môi trường một tệp values chỉ ghi phần khác.” Đào sâu: “Vì sao không chép hai bản?” Vì hai bản sẽ trôi xa nhau, và thứ chạy ở prod chưa từng được thử ở dev. Lỗi hay gặp: nói đổi <code>values.yaml</code> bằng tay trước mỗi lần deploy.</p>
<p><strong>1–2 năm — “Migration đặt ở đâu trong chart?”</strong> Trả lời mẫu: “Job làm hook, chạy trước khi nâng app; lần cài đầu thì tuỳ database ở trong hay ngoài chart.” Đào sâu: “Vì sao <code>pre-install</code> có thể kẹt?” Vì đối tượng thường, gồm database, chưa được tạo. Lỗi hay gặp: bảo chạy migration trong lệnh khởi động của mọi Pod mà không nói chuyện nhiều Pod chạy cùng lúc.</p>
<p><strong>1–2 năm — “Đang có hệ chạy bằng <code>kubectl apply</code>, chuyển sang Helm ra sao?”</strong> Trả lời mẫu: “Làm chart dựng ra giống hệt, so bằng máy, sao lưu, rồi nhận quyền, không xoá đi cài lại.” Đào sâu: “Vì sao selector phải giữ?” Vì nó không sửa được. Lỗi hay gặp: xoá namespace cho sạch rồi cài.</p>
<p><strong>3+ năm — “Chart của đội ngày càng nhiều <code>if</code>, bạn làm gì?”</strong> Trả lời mẫu: “Bỏ núm không ai dùng, giữ công tắc theo tính năng, thử mọi tệp values trong CI, so bản dựng khi sửa khuôn; phần khác biệt quá lớn thì tách chart.” Đào sâu: “Làm sao biết một lần refactor (sửa cấu trúc, giữ hành vi) không đổi gì?” So bản dựng trước và sau. Lỗi hay gặp: thêm biến cho mọi trường “để linh hoạt”.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>envs/values-prod.yaml</code> đổi <code>replicas: 3</code> thành <code>1</code>, chạy <code>04-cua-chan.mjs</code>. Đọc lỗi rồi trả lại 3.</li>
<li>Chạy <code>node chay/k8s-11-2-helm-chart/06-truoc-khi-nang.mjs redis.storage=5Gi</code>. Giải thích vì sao mức báo khác với khi đổi ổ của db.</li>
<li>Trong <code>labflow/templates/migrate.yaml</code> đổi trọng số <code>"-5"</code> thành <code>"5"</code>, chạy <code>05-thu-tu-hook.mjs</code>, đọc hai khối <code>[C]</code>. Rồi trả lại.</li>
<li>Trong <code>labflow/templates/redis.yaml</code> xoá hai dòng <code>annotations:</code> và <code>helm.sh/resource-policy: keep</code>, chạy <code>07-go-cai.mjs</code>. Rồi trả lại.</li>
<li>Có cụm thì làm phần A và B của mục 11.</li>
</ol><p><strong>Đạt khi:</strong> bốn bước đầu ra giống các khối dưới đây, và sau khi trả lại thì <code>02-so-voi-11-1.mjs</code> vẫn báo 12 đối tượng giống hệt.</p></div>
<p>Kết quả trên máy soạn (chạy trên bản sao của thư mục; bước 1 và 3 chỉ trích phần đầu hoặc phần cần xem):</p>
<div class="out">CHẶN  prod đúng
        - at '/api/replicas': minimum: got 1, want 2</div>
<div class="out"># redis.storage=5Gi
  CẨN THẬN PersistentVolumeClaim/redisdata: đổi dung lượng (tuỳ StorageClass; không thu nhỏ được)</div>
<div class="out">[C] đúng như chart — cài lần đầu
  áp 12 đối tượng thường
  post-install: tạo Job/migrate
    Pod của Job kẹt: chưa có ConfigMap/labflow-schema

[C] đúng như chart — nâng cấp
  pre-upgrade: tạo Job/migrate
    Job chạy với schema CŨ (của lần cài trước)
  pre-upgrade: tạo ConfigMap/labflow-schema
  áp 12 đối tượng thường</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo helm.sh/docs (hooks, resource-policy) và kubernetes.io (StatefulSet)

bị xoá (12):
  ConfigMap/labflow-config
  PersistentVolumeClaim/redisdata
  Service/api
  Service/db
  Service/redis
  Service/web
  Deployment/api
  Deployment/redis
  Deployment/web
  Deployment/worker
  StatefulSet/db
  Ingress/labflow

ở lại (4):
  ConfigMap/labflow-schema            đối tượng hook, release không quản
  Job/migrate                         đối tượng hook, release không quản
  PersistentVolumeClaim/pgdata-db-0   do StatefulSet tạo, mặc định giữ lại
  Secret/labflow-secret               bạn tạo tay, ngoài chart</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">values (tệp thông số)</span><span class="v">Giá trị điền vào khuôn, mỗi môi trường một tệp.</span></div>
<div class="kv"><span class="k">schema (lược đồ)</span><span class="v">Luật kiểm values trước khi dựng.</span></div>
<div class="kv"><span class="k">package (đóng gói)</span><span class="v">Nén chart thành tệp <code>.tgz</code> có số phiên bản.</span></div>
<div class="kv"><span class="k">hook weight (trọng số móc)</span><span class="v">Số quyết định hook nào chạy trước; nhỏ chạy trước.</span></div>
<div class="kv"><span class="k">take ownership (nhận quyền quản)</span><span class="v">Cho Helm quản đối tượng đã tồn tại.</span></div>
<div class="kv"><span class="k">resource policy keep (giữ lại)</span><span class="v">Helm bỏ qua khi lẽ ra phải xoá.</span></div>
<div class="kv"><span class="k">immutable field (trường bất biến)</span><span class="v">Trường không sửa được sau khi tạo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gói nguyên trạng trước, so bản dựng bằng máy, rồi mới tách môi trường.</li>
<li>Một bộ khuôn, hai tệp values nhỏ; bí mật chỉ khai bằng tên.</li>
<li>Lược đồ chặn prod thiếu TLS hay tag, nhưng chỉ tin điều tệp tự khai.</li>
<li>Database trong chart thì migration dùng <code>post-install,pre-upgrade</code>, SQL đi cùng hook.</li>
<li>Gỡ cài không phải xoá sạch, xoá namespace thì mất hết: biết rõ cái nào là cái nào.</li>
<li>Chuyển hệ đang chạy sang Helm bằng cách nhận quyền, không xoá đi dựng lại.</li>
</ul>
<a class="link-card" href="https://helm.sh/docs/topics/charts_hooks/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Helm — Hook</span><span class="lc-sub">Mỗi hook chạy lúc nào, trọng số, và thứ gì không bị gỡ theo release.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/topics/charts/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Helm — Chart</span><span class="lc-sub">Cấu trúc chart, đóng gói và lược đồ values.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/howto/charts_tips_and_tricks/" target="_blank" rel="noopener">
  <span class="lc-ico">🧷</span>
  <span class="lc-body"><span class="lc-title">Helm — Mẹo viết chart</span><span class="lc-sub">Annotation checksum và resource-policy keep.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/helm/helm_install/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">helm install</span><span class="lc-sub">Tra cứu --take-ownership, --wait và --timeout.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Horizontal Pod Autoscaling</span><span class="lc-sub">Đọc mục chuyển Deployment sang tự co giãn.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Delivering with Argo CD|||11.3 — Đưa lên bằng Argo CD",
      slug: "k8s-11-3-gitops",
      type: "LESSON",
      isFreePreview: true,
      description: "Giao chart LabFlow cho Argo CD: thứ tự đồng bộ bằng pha và sync wave, smoke test sau triển khai, cập nhật bằng commit và quay lui bằng git revert.",
      content: `${SL('k8s-11-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Capstone</span>
<h2>Delivering LabFlow with Argo CD means designing the sync order, not just pointing at a chart</h2>
<p class="lead">Lesson 11.2 gave you a Helm chart that you install by typing <code>helm</code> commands. This lesson hands that chart to Argo CD, which reads Git and delivers it to the cluster. Afterwards you can install, update and roll back all of LabFlow with commits only, and you know four places where a sync tends to stall.</p>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Lesson 7.2</a> taught GitOps (operating with Git as the source), the Application (a form saying "take this Git folder, put it in that namespace"), Synced/Healthy, <code>prune</code> (delete what was removed from Git), <code>selfHeal</code> (repair manual edits) and <code>git revert</code>, on a tiny app. This lesson does not repeat it. Here the system is more real: a database, a queue, a migration (table structure change) and a post-deploy check.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: rolling back code does not roll back data, so table changes should expand first and contract later. This lesson applies that to an Argo CD sync.</p></div>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>helm</code>, <code>git</code>, and the folders <code>chay/k8s-11-1-chuyen-doi/</code> and <code>chay/k8s-11-2-helm-chart/</code> from the previous two lessons. The programs run <em>without a cluster</em>. The real deployment needs the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> and Argo CD installed as in lesson 7.2. The printed results come from the authoring machine (macOS arm64, Node 26.8.1, Helm 3.19.0, git 2.51.1).</p>

<h3>1. A different hand on the button: from helm upgrade to a commit</h3>
<p><strong>Analogy:</strong> in lesson 11.2 you carried the branch dossier to the restaurant yourself and directed the setup. Now the dossier stays at head office and a branch manager reads and executes it. That manager needs the <em>order</em>: water and power first, kitchen next, taste test before opening the doors. You must write that order into the dossier.</p>
<table><thead><tr><th>Task</th><th>Lesson 11.2 (Helm by hand)</th><th>Lesson 11.3 (Argo CD)</th></tr></thead><tbody>
<tr><td>Release a version</td><td><code>helm upgrade … -f values</code></td><td>commit to the config repository</td></tr>
<tr><td>Run the migration</td><td>Helm hook</td><td>Argo CD sync phases and waves</td></tr>
<tr><td>Check afterwards</td><td>you <code>curl</code> it</td><td>a Job in the PostSync (after sync) phase</td></tr>
<tr><td>Roll back</td><td><code>helm rollback</code></td><td><code>git revert</code></td></tr>
<tr><td>History</td><td><code>helm history</code></td><td><code>git log</code> and the Application history</td></tr>
</tbody></table>
<p>Argo CD uses only <code>helm template</code> to produce YAML. So <code>helm list</code> does not see the app, and <code>helm rollback</code> is no longer your way back.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you / CI</span><span class="lz-t">commit a new image tag</span><span class="lz-d">Change one line under <code>envs/</code> in the config repository.</span></div>
<div class="lz-step"><span class="lz-k">2 · Argo CD</span><span class="lz-t">render, compare</span><span class="lz-d">Renders with the environment values and sees OutOfSync.</span></div>
<div class="lz-step"><span class="lz-k">3 · Sync phase</span><span class="lz-t">data → migration → app</span><span class="lz-d">Wave by wave; the next one waits for health.</span></div>
<div class="lz-step"><span class="lz-k">4 · PostSync phase</span><span class="lz-t">smoke test</span><span class="lz-d">Calls a few core paths. If it fails, the sync is marked failed.</span></div>
<div class="lz-step"><span class="lz-k">5 · you</span><span class="lz-t">decide</span><span class="lz-d">Keep it, or revert the commit.</span></div>
</div>

<h3>2. The config repository and an Application for a chart</h3>
<p>The <strong>config repository</strong> is a separate Git repository, <code>labflow-deploy</code>, holding the chart and the values files. Program 00 builds it from the 11.2 chart and overlays this lesson's new files (its messages are in Vietnamese: <em>sửa … N chỗ</em> means "edited N places"):</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/00-dung-repo.mjs</code></pre>
<div class="out">  sửa templates/redis.yaml    1 chỗ
  sửa templates/redis.yaml    2 chỗ
  sửa templates/redis.yaml    1 chỗ
  sửa templates/db.yaml       2 chỗ
  sửa templates/config.yaml   1 chỗ
  sửa values.yaml             1 chỗ
  sửa values.schema.json      1 chỗ

Tệp mới hoặc thay hẳn (từ them/):
  envs/values-kind.yaml
  labflow/files/smoke.mjs
  labflow/templates/migrate.yaml
  labflow/templates/smoke.yaml</div>
<pre><code class="language-text">repo/                        (content to push to labflow-deploy)
  labflow/                   the 11.2 chart, modified
    files/schema.sql  files/smoke.mjs
    templates/  migrate.yaml  smoke.yaml  db.yaml  redis.yaml  ...
  envs/                      values-dev.yaml  values-prod.yaml  values-kind.yaml
argocd/                      project.yaml  app-dev.yaml  app-prod.yaml</code></pre>
<p>The dev Application points at the chart folder and says how to render it:</p>
<p><strong><code>chay/k8s-11-3-gitops/argocd/app-dev.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: capstone-dev
  namespace: argocd
spec:
  project: labflow-capstone
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-deploy.git
    targetRevision: main
    path: labflow
    helm:
      releaseName: labflow
      valueFiles:
        - ../envs/values-dev.yaml
        - ../envs/values-kind.yaml
      parameters:
        - name: gitops.enabled
          value: "true"
  destination:
    server: https://kubernetes.default.svc
    namespace: capstone-dev
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    retry:
      limit: 2
      backoff:
        duration: 30s
        factor: 2
        maxDuration: 2m</code></pre>
<table><thead><tr><th>Field that is new since 7.2</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>helm.releaseName</code></td><td>Release name used for rendering. Without it, the Application name is used.</td></tr>
<tr><td><code>helm.valueFiles</code></td><td>Values files, paths relative to the chart folder. Later files win.</td></tr>
<tr><td><code>helm.parameters</code></td><td>Like <code>--set</code>. Here it switches on the chart's GitOps mode.</td></tr>
<tr><td><code>syncPolicy.retry</code></td><td>Retry a failed sync at most twice, waiting 30 seconds then doubling, capped at 2 minutes.</td></tr>
</tbody></table>
<p>There is no <code>CreateNamespace=true</code> because you must create the namespace (a separate compartment in the cluster) and the Secret (object holding secrets) <em>first</em>. The password is not in Git. To keep secrets safely in Git, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>.</p>
<p>Production uses the same chart with other values and has <strong>no</strong> <code>automated</code> block: a person reads the diff (what differs) and presses sync. Who may approve was covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">lesson 7.4</a>.</p>
<p><strong><code>chay/k8s-11-3-gitops/argocd/app-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: capstone-prod
  namespace: argocd
spec:
  project: labflow-capstone
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-deploy.git
    targetRevision: main
    path: labflow
    helm:
      releaseName: labflow
      valueFiles:
        - ../envs/values-prod.yaml
      parameters:
        - name: gitops.enabled
          value: "true"
  destination:
    server: https://kubernetes.default.svc
    namespace: capstone-prod</code></pre>
<div class="callout warn"><p><strong>Both environments read the same place.</strong> <code>capstone-dev</code> and <code>capstone-prod</code> share <code>targetRevision: main</code> and the same chart folder. Edit <code>templates/</code> or <code>files/schema.sql</code> to try something in dev and it is also a pending change for prod: prod shows <code>OutOfSync</code>, and <code>argocd app sync capstone-prod</code> ships <em>whatever is on</em> <code>main</code> at that moment. In <code>envs/</code>, only dev uses <code>values-dev.yaml</code> and <code>values-kind.yaml</code>; the chart’s <code>templates/</code>, <code>files/</code> and <code>values.yaml</code> are shared.</p>
<p>In practice prod is usually pinned to a Git tag or SHA (the id of one exact commit), or to its own branch. That pointer is moved only after dev has passed, for example by changing <code>targetRevision: main</code> in <code>app-prod.yaml</code> to <code>targetRevision: refs/tags/prod-1.1</code> and running <code>kubectl apply</code> on the file again. The pointer holds both the chart and <code>values-prod.yaml</code>, so a prod config change also needs it moved. For promotion between environments see <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">lesson 7.4</a>. This lesson keeps <code>main</code> for brevity.</p></div>
<p>The AppProject (a fence around Applications) allows reading exactly one repository and writing to exactly two namespaces:</p>
<p><strong><code>chay/k8s-11-3-gitops/argocd/project.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-capstone
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-deploy.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: capstone-dev
    - server: https://kubernetes.default.svc
      namespace: capstone-prod</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>releaseName</code>.</strong> The release takes the Application's name (<code>capstone-dev</code>). Everything in the chart that uses <code>.Release.Name</code> changes with it, including the <code>app.kubernetes.io/instance</code> label. A chart that puts the release name into object names would produce a completely differently named set. State it explicitly, especially when taking over a system installed with Helm.</p></div>

<h3>3. The biggest trap: Helm hooks change meaning</h3>
<p>A <strong>hook</strong> is an object that runs at a special moment. The 11.2 chart runs its migration with <code>post-install,pre-upgrade</code>: after a fresh install, before an upgrade. Argo CD has no "install" or "upgrade". Every operation is a <em>sync</em>. Its documentation maps <code>pre-install</code> and <code>pre-upgrade</code> to <code>PreSync</code> (before sync), and <code>post-install</code> and <code>post-upgrade</code> to <code>PostSync</code>.</p>
<p>So a Job carrying both <code>post-install</code> and <code>pre-upgrade</code> belongs to <em>both</em> phases. Program 02 reads the real render of the 11.2 chart and applies that table:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/02-hook-cu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/helm/

ConfigMap/labflow-schema  post-install,pre-upgrade  -&gt;  PreSync + PostSync
Job/migrate               post-install,pre-upgrade  -&gt;  PreSync + PostSync

Lần đồng bộ ĐẦU TIÊN (namespace trống):
  PreSync chạy trước: ConfigMap/labflow-schema, Job/migrate
  Job/migrate đợi database, mà Service/db và StatefulSet/db nằm ở pha Sync
  =&gt; PreSync không xong, pha Sync không bắt đầu</div>
<p>(The Vietnamese output says: on the first sync into an empty namespace, PreSync runs first; Job/migrate waits for the database, but the database is in the Sync phase; so PreSync never finishes and Sync never starts.) The two wait for each other. This follows from the documentation and a simulation; the lesson has not run it on a cluster.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the chart works with helm, so just give it to Argo CD".</strong> A chart that installs correctly with <code>helm install</code> can still stall under Argo CD because hook timing differs. Before handing it over, list every <code>helm.sh/hook</code> annotation and answer: on the very first sync, does the thing the hook needs already exist?</p></div>

<h3>4. Redesigning the order with sync waves</h3>
<p>A <strong>sync wave</strong> is a number attached to an object. Within a phase, lower numbers go first; the default is 0 and negatives are allowed. Argo CD applies one wave, waits for it to be healthy, then moves on. The fix: put the migration <em>inside</em> the Sync phase (<code>hook: Sync</code>), after the database and before the app.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Sync · wave -3</span><span class="lz-v">Two ConfigMaps (plain configuration): <code>labflow-config</code>, <code>labflow-schema</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · wave -2</span><span class="lz-v">Data: StatefulSet <code>db</code>, Redis, the PVC (disk claim) and their Services.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · wave -1</span><span class="lz-v">Job <code>migrate</code>. If it fails, everything stops and the old app is untouched.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · wave 0</span><span class="lz-v"><code>api</code>, <code>web</code>, <code>worker</code> (prod adds HPA, PDB, Ingress).</span></div>
<div class="lz-layer"><span class="lz-k">PostSync</span><span class="lz-v">Job <code>smoke</code> tries the app.</span></div>
</div>
<p>The chart must still install with <code>helm</code> for people without Argo CD. A switch, <code>gitops.enabled</code>, picks <em>one of two</em> sets of annotations (notes attached to objects) and never mixes them. The documentation says that once Argo CD hooks are defined, Helm hooks are ignored; mixing them leaves readers unable to guess what runs.</p>
<p><strong><code>chay/k8s-11-3-gitops/them/labflow/templates/migrate.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-schema
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/sync-wave: "-3"
    {{- else }}
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "-5"
    helm.sh/hook-delete-policy: before-hook-creation
    {{- end }}
data:
  schema.sql: |
    {{- .Files.Get "files/schema.sql" | nindent 4 }}
---
apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/hook: Sync
    argocd.argoproj.io/sync-wave: "-1"
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
    {{- else }}
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: before-hook-creation
    {{- end }}
spec:
  backoffLimit: 4
  activeDeadlineSeconds: 180
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      initContainers:
        - name: wait-db
          image: postgres:17
          command: ["sh", "-c", "until pg_isready -h db -U app; do sleep 2; done"]
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
          env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
          volumeMounts:
            - name: sql
              mountPath: /sql
              readOnly: true
      volumes:
        - name: sql
          configMap:
            name: labflow-schema</code></pre>
<p>Two lines deserve attention:</p>
<ul>
<li><code>activeDeadlineSeconds: 180</code> — a Job older than 180 seconds is marked failed. Without it the <code>until pg_isready</code> loop can wait forever and the sync hangs with it.</li>
<li><code>BeforeHookCreation</code> — delete the old Job before creating the new one. A Job's Pod template cannot be edited, so it has to be recreated.</li>
</ul>
<p>Program 00 inserts the waves into the data objects. The Redis PVC ends up like this in <code>repo/labflow/templates/redis.yaml</code>:</p>
<pre><code class="language-yaml">metadata:
  name: redisdata
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/resource-policy: keep
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/sync-wave: "-2"
    argocd.argoproj.io/sync-options: Prune=false,Delete=false
    {{- end }}</code></pre>
<p><strong>There are two ways to delete an Application.</strong> A non-cascade delete removes only the Application "ticket" and leaves every object in the cluster; this lesson's two Applications declare no <code>resources-finalizer.argocd.argoproj.io</code> finalizer (a marker that forces cleanup before deletion), so <code>kubectl delete -f app-dev.yaml</code> is this kind. A cascade delete also removes what the Application manages; it happens when that finalizer is present or when you run <code>argocd app delete capstone-dev</code> (cascade by default; add <code>--cascade=false</code> to keep the objects).</p>
<table><thead><tr><th>Delete command</th><th>Deployments, Services…</th><th>PVC <code>redisdata</code></th></tr></thead><tbody>
<tr><td><code>kubectl delete -f app-dev.yaml</code></td><td>stay, still running</td><td>stays</td></tr>
<tr><td><code>argocd app delete capstone-dev</code></td><td>deleted</td><td>stays, thanks to <code>Delete=false</code></td></tr>
</tbody></table>
<p>So <code>Delete=false</code> only matters for a cascade delete: it keeps the volume. <code>Prune=false</code>: even if a commit removes the PVC from the chart, Argo CD does not delete it. The documentation treats <code>resource-policy: keep</code> as <code>Delete=false</code>; pruning has to be stated separately.</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/01-dung-hai-che-do.mjs</code></pre>
<div class="out">argocd/app-dev.yaml   Application/capstone-dev
argocd/app-prod.yaml  Application/capstone-prod
argocd/project.yaml   AppProject/labflow-capstone

1 chart(s) linted, 0 chart(s) failed

capstone-dev (gitops.enabled=true):
  Sync     wave -3  ConfigMap/labflow-config
  Sync     wave -3  ConfigMap/labflow-schema
  Sync     wave -2  Deployment/redis
  Sync     wave -2  PersistentVolumeClaim/redisdata
  Sync     wave -2  Service/db
  Sync     wave -2  Service/redis
  Sync     wave -2  StatefulSet/db
  Sync     wave -1  Job/migrate
  Sync     wave  0  Deployment/api
  Sync     wave  0  Deployment/web
  Sync     wave  0  Deployment/worker
  Sync     wave  0  Service/api
  Sync     wave  0  Service/web
  PostSync wave  0  Job/smoke

annotation helm.sh/hook: gitops bật = 0, gitops tắt = 2
Job smoke khi gitops tắt: false
capstone-prod: 17 đối tượng</div>
<p>The program calls real <code>helm lint</code> and <code>helm template</code>, with the <code>releaseName</code>, values and parameters read from the Application file. With the switch on (<em>bật</em>) there are 0 Helm hooks. With it off (<em>tắt</em>) the chart keeps its 2 hooks as in lesson 11.2.</p>

<h3>5. Four places where a sync stands still</h3>
<p>Argo CD waits for the previous wave to be <strong>Healthy</strong>. "Healthy" is defined per object kind. A Deployment or StatefulSet must have all replicas updated. A PVC must be <code>Bound</code> (attached to a volume). An Ingress (HTTP entry rule) must have an address in <code>status.loadBalancer.ingress</code>. Program 03 runs the waves one by one on the real render, in five situations:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/03-mo-phong-dong-bo.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/ và operator-manual/health/

[A] đúng như kho
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  khoẻ
  Sync wave 0     áp 5  khoẻ
  PostSync wave 0 áp 1  khoẻ
  =&gt; Synced + Healthy, smoke đã chạy

[B] PVC redisdata bị đẩy lên wave -3
  Sync wave -3    áp 3  DỪNG Ở ĐÂY
      PersistentVolumeClaim/redisdata Pending: chưa có Pod nào dùng
      chưa áp: 11 đối tượng; smoke chạy: false; api được áp: false

[C] quên values-kind.yaml: Ingress bật, không ai ghi địa chỉ
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  khoẻ
  Sync wave 0     áp 6  DỪNG Ở ĐÂY
      Ingress/labflow Progressing: status.loadBalancer.ingress trống
      chưa áp: 1 đối tượng; smoke chạy: false; api được áp: true

[D] migration hỏng
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  DỪNG Ở ĐÂY
      Job/migrate thất bại
      chưa áp: 6 đối tượng; smoke chạy: false; api được áp: false

[E] tag ảnh gõ sai
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  khoẻ
  Sync wave 0     áp 5  DỪNG Ở ĐÂY
      Deployment/api: Pod mới không kéo được ảnh
      Deployment/web: Pod mới không kéo được ảnh
      Deployment/worker: Pod mới không kéo được ảnh
      chưa áp: 1 đối tượng; smoke chạy: false; api được áp: true</div>
<p>Reading the output: <em>áp</em> = applied, <em>khoẻ</em> = healthy, <em>DỪNG Ở ĐÂY</em> = stops here, <em>chưa áp</em> = not applied.</p>
<table><thead><tr><th>Block</th><th>What happens</th><th>How to avoid it</th></tr></thead><tbody>
<tr><td>B</td><td>kind's <code>standard</code> StorageClass (volume type) provisions only once a Pod uses the claim (<code>WaitForFirstConsumer</code>, lesson 5.1). A PVC alone in an early wave stays <code>Pending</code>.</td><td>Put the PVC in the same wave as the Pod using it.</td></tr>
<tr><td>C</td><td>Nobody writes an address into the Ingress, so it stays <code>Progressing</code>. The app is running but the smoke test never gets its turn.</td><td>Learning cluster: disable the Ingress. Real cluster: the controller must write status, or define a custom Ingress health check.</td></tr>
<tr><td>D</td><td>The migration fails at wave -1: the new Deployments are not applied.</td><td>This is behaviour you <em>want</em>. Fix the SQL, make a new commit.</td></tr>
<tr><td>E</td><td>Wrong tag: manifests applied, new Pods never start. Past <code>progressDeadlineSeconds</code> (default 600 seconds) the Deployment becomes <code>Degraded</code>.</td><td>Revert. <code>api</code> has <code>maxUnavailable: 0</code>, so old Pods keep serving.</td></tr>
</tbody></table>
<p>The simulation keeps: phase → wave order, waiting for health, and the health conditions above. It ignores: time, the pause between waves, retries, probes, and any fault outside its list. It cannot tell you what your cluster does with other failures.</p>
<p><strong><code>chay/k8s-11-3-gitops/them/envs/values-kind.yaml</code></strong></p>
<pre><code class="language-yaml"># kind learning cluster only: Ingress off, nothing writes an address into its status.
ingress:
  enabled: false</code></pre>
<div class="callout warn"><p>Disabling the Ingress lets the exercise run end to end on kind; it is not advice for production. Without it you reach the app with <code>kubectl port-forward</code>.</p></div>

<h3>6. The smoke test becomes part of the chart</h3>
<p>A <strong>smoke test</strong> is a short check right after deployment: call a few core paths and see that they answer. cuongthai.com does this in its deploy script. A route returning 404 counts as failure, because once (02/07/2026) a half-built version did not mount <code>/api/v1/gifs</code>. Here the check travels with the chart and runs at PostSync:</p>
<p><strong><code>chay/k8s-11-3-gitops/them/labflow/files/smoke.mjs</code></strong></p>
<pre><code class="language-javascript">const urls = (process.env.SMOKE_URLS ?? '').split(/&#92;s+/).filter(Boolean);
let failed = 0;
for (const url of urls) {
  let got;
  try {
    got = (await fetch(url, { signal: AbortSignal.timeout(3000) })).status;
  } catch (e) {
    got = e.cause?.code ?? e.name;
  }
  if (got !== 200) failed++;
  console.log(&#96;&#36;{got === 200 ? 'ok  ' : 'FAIL'} &#36;{got} &#36;{url}&#96;);
}
console.log(&#96;smoke: &#36;{urls.length - failed}/&#36;{urls.length} passed&#96;);
process.exit(failed || urls.length === 0 ? 1 : 0);</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/them/labflow/templates/smoke.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.gitops.enabled }}
apiVersion: batch/v1
kind: Job
metadata:
  name: smoke
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 2
  activeDeadlineSeconds: 120
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      containers:
        - name: smoke
          image: {{ include "labflow.image" . }}
          command: ["node", "--input-type=module", "-e"]
          args:
            - |
              {{- .Files.Get "files/smoke.mjs" | nindent 14 }}
          env:
            - name: SMOKE_URLS
              value: http://api:3000/healthz http://api:3000/readyz http://web:3000/readyz
{{- end }}</code></pre>
<p>The Job uses the app's own image (it already has Node), so nothing extra is pulled. Program 05 <em>really</em> runs that file, with the same <code>node --input-type=module -e</code> command, against the server from lesson 11.1. Redis and the database are two fake local ports.</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/05-smoke-that.mjs</code></pre>
<div class="out">[1] mọi thứ đang chạy
ok   200 http://127.0.0.1:19900/healthz
ok   200 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
smoke: 3/3 passed
mã thoát 0

[2] thêm một đường dẫn mà bản này không có
ok   200 http://127.0.0.1:19900/healthz
ok   200 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
FAIL 404 http://127.0.0.1:19900/rooms
smoke: 3/4 passed
mã thoát 1

[3] Redis tắt
ok   200 http://127.0.0.1:19900/healthz
FAIL 503 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
smoke: 2/3 passed
mã thoát 1</div>
<ul>
<li>Block 2: a path that does not exist returns 404 and the script exits with code 1 (<em>mã thoát</em> = exit code).</li>
<li>Block 3: with Redis off, <code>/readyz</code> (ready for customers?) returns 503 while <code>/healthz</code> (alive?) stays 200.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing a failed smoke test makes Argo CD roll back.</strong> PostSync runs when the new version is <em>already up and healthy</em>. A failed Job only marks the sync as failed. Users stay on the new version until you revert. To stop it before it takes users you need blue-green or canary (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a>).</p></div>
<p>The check only sends <code>GET</code>. Calling <code>POST /bookings</code> would push a real notification into the queue on every deployment.</p>

<h3>7. First delivery to kind</h3>
<p>Stand in the project folder. Replace <code>YOUR-NAME</code> in the three <code>argocd/</code> files with your GitHub account, and create an empty repository named <code>labflow-deploy</code>. The <code>argocd</code> commands need the port-forward running and an <code>argocd login</code> as in section 4 of lesson 7.2.</p>
<pre><code class="language-bash">kubectl config current-context
docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.0 --name labflow
kubectl create namespace capstone-dev
kubectl -n capstone-dev create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"

node chay/k8s-11-3-gitops/00-dung-repo.mjs
cp -r chay/k8s-11-3-gitops/repo ../labflow-deploy
git -C ../labflow-deploy init -b main
git -C ../labflow-deploy add .
git -C ../labflow-deploy commit -m "labflow 1.0"
git -C ../labflow-deploy remote add origin https://github.com/YOUR-NAME/labflow-deploy.git
git -C ../labflow-deploy push -u origin main

kubectl apply -f chay/k8s-11-3-gitops/argocd/project.yaml
kubectl apply -f chay/k8s-11-3-gitops/argocd/app-dev.yaml
argocd app wait capstone-dev --sync --health --timeout 600
kubectl -n capstone-dev get pods,job,pvc
kubectl -n capstone-dev logs job/smoke</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the context is <code>kind-labflow</code>; Pods appear data first, then the <code>migrate</code> Job, then <code>api</code>, <code>web</code>, <code>worker</code>; the PVCs are <code>Bound</code>; both Jobs complete; the <code>smoke</code> log has three <code>ok</code> lines. <strong>Done when:</strong> <code>argocd app wait</code> ends without error and the log prints <code>smoke: 3/3 passed</code>.</p></div>
<p>A private repository needs read access for Argo CD (<code>argocd repo add</code>). Do not write tokens into YAML. If you cannot use the <code>argocd</code> command, read the two status columns in the web UI.</p>
<p>Do not apply <code>app-prod.yaml</code> to kind: the prod values point at <code>registry.example.com</code> (a placeholder) and need a TLS Secret.</p>

<h3>8. Updating: three kinds of change take three paths</h3>
<table><thead><tr><th>You change</th><th>Objects that change</th><th>What happens</th></tr></thead><tbody>
<tr><td>Image tag in <code>envs/</code></td><td>3 Deployments, smoke Job</td><td>New Pods roll out, the check runs again</td></tr>
<tr><td><code>config.pollMs</code></td><td>ConfigMap, <code>api</code>, <code>worker</code></td><td>The <code>checksum/config</code> hash changes, so Pods are replaced</td></tr>
<tr><td><code>files/schema.sql</code></td><td>ConfigMap <code>labflow-schema</code></td><td>The sync runs the migrate Job again; app Pods do not change</td></tr>
</tbody></table>
<p>This table is not a guess. Section 9 shows the output of program 04 listing exactly which objects change after each commit. That program compares two <code>helm template</code> renders, so it lists hooks too; Argo CD behaves differently.</p>
<div class="callout warn"><p><strong>Change only a hook and nothing runs by itself.</strong> Hook Jobs (<code>migrate</code>, <code>smoke</code>) are not counted in the <code>OutOfSync</code> comparison. A commit that only edits <code>files/smoke.mjs</code> or only the <strong>Job</strong> part of <code>templates/migrate.yaml</code> leaves the app <code>Synced</code>, so automated sync does not start; Argo CD is not broken. The new hook runs only at the next sync, or when you call <code>argocd app sync capstone-dev</code> yourself. Editing <code>schema.sql</code> is different, because a ConfigMap is an ordinary object. Likewise, inside <code>migrate.yaml</code>, changing the annotations or content of the <code>labflow-schema</code> ConfigMap makes the app <code>OutOfSync</code>.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">commit edits smoke.mjs</span><span class="lz-t">only a hook Job changes</span><span class="lz-d">The app stays <code>Synced</code>. No sync, the Job does not run.</span></div>
<div class="lz-step"><span class="lz-k">commit edits schema.sql</span><span class="lz-t">a ConfigMap changes</span><span class="lz-d">The app is <code>OutOfSync</code>. A sync runs and brings both hooks with it.</span></div>
</div>
<p>Because the migrate Job runs again on later syncs, the SQL must be <strong>idempotent</strong> (safe to repeat): <code>IF NOT EXISTS</code>. And while the Job runs, the <em>old</em> app is still serving on the <em>new</em> tables, so a table change must suit both versions. A release that adds a column and changes the tag should be split: commit the column first, check, then commit the tag.</p>
<p>On kind, release version 1.1:</p>
<pre><code class="language-bash">docker build -t labflow-mini:1.1 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.1 --name labflow
<span class="tok-comment"># open ../labflow-deploy/envs/values-dev.yaml, add two lines:  image:  /  tag: "1.1"</span>
git -C ../labflow-deploy commit -am "image 1.1"
git -C ../labflow-deploy push
argocd app get capstone-dev --refresh
argocd app wait capstone-dev --sync --health --timeout 600
kubectl -n capstone-dev get deployment api -o jsonpath="{.spec.template.spec.containers[0].image}"; echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>migrate</code> Job is recreated, then a new <code>api</code> Pod comes up before an old one is stopped, and finally the <code>smoke</code> Job runs again. <strong>Done when:</strong> the last command prints <code>labflow-mini:1.1</code> and you typed no <code>kubectl</code> command that edits a Deployment.</p></div>
<p>In real life CI (the machine that builds and tests) writes that tag line, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">lesson 7.3</a>. For production, read before you press:</p>
<pre><code class="language-bash">argocd app diff capstone-prod
argocd app sync capstone-prod
argocd app wait capstone-prod --sync --health --timeout 600</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> this is a template for a real environment, not for kind. <code>argocd app diff</code> exits 1 when there is a difference, 0 when there is none, 2 on errors; a CI script must not treat 1 as a crash. <strong>Done when:</strong> you can explain every diff line before typing <code>sync</code>.</p></div>

<h3>9. Rolling back: revert the right commit, and know what does not come back</h3>
<p>Program 04 creates a real Git repository in a temporary folder, releases three commits, then rolls back in two steps. After each step it renders the chart with <code>helm template</code> and compares with the first version:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/04-cap-nhat-quay-lui.mjs</code></pre>
<div class="out">commit "labflow 1.0"  4e87d29  (14 đối tượng)

commit "image 1.1"  f3916a2
  đối tượng đổi: Deployment/api, Deployment/web, Deployment/worker, Job/smoke

commit "poll every 1000 ms"  975b082
  đối tượng đổi: ConfigMap/labflow-config, Deployment/api, Deployment/worker

commit "add column note"  083e1d0
  đối tượng đổi: ConfigMap/labflow-schema

[1] $ git revert --no-edit HEAD~2..HEAD   (chỉ hai commit mới nhất)
  image api: labflow-mini:1.1
  khác bản 1.0: Deployment/api, Deployment/web, Deployment/worker, Job/smoke

[2] $ git revert --no-edit f3916a2   (đúng commit đổi ảnh)
  image api: labflow-mini:1.0
  khác bản 1.0: không đối tượng nào

$ git log --oneline
9494c98 Revert "image 1.1"
c67954b Revert "poll every 1000 ms"
c7f7600 Revert "add column note"
083e1d0 add column note
975b082 poll every 1000 ms
f3916a2 image 1.1
4e87d29 labflow 1.0

schema.sql còn ALTER: false, có câu DROP: false</div>
<p>Reading the output: <em>đối tượng đổi</em> = changed objects, <em>khác bản 1.0</em> = differs from version 1.0, <em>không đối tượng nào</em> = no object, <em>còn / có câu</em> = still contains / has a statement.</p>
<ul>
<li>Step [1] undoes the two newest commits. The image is <em>still 1.1</em>. Revert undoes exactly the commits you pick; it does not "go back to yesterday".</li>
<li>Step [2] undoes the image commit even though it sits deeper. The render equals version 1.0.</li>
<li>Last line: <code>schema.sql</code> no longer has the <code>ALTER</code>, but has no <code>DROP</code> either. The Job reruns the old file, and column <code>note</code> <em>is still in the table</em>.</li>
</ul>
<table><thead><tr><th>What just changed</th><th>Does revert save you?</th></tr></thead><tbody>
<tr><td>Image tag, config value, replica count</td><td>Yes, if the old image is still in the registry</td></tr>
<tr><td>Added column or table</td><td>The structure stays. Usually harmless if the old app can ignore it</td></tr>
<tr><td>Dropped or renamed column</td><td>No. You need a backup or a new migration</td></tr>
<tr><td>Volume size in <code>volumeClaimTemplates</code></td><td>Not this way: the field cannot be edited after creation, the sync reports an error</td></tr>
<tr><td>Messages already queued, emails already sent</td><td>No</td></tr>
</tbody></table>
<p><strong>When the failed sync is still running.</strong> Argo CD may still be waiting for the broken version to become healthy, or waiting for its next retry (<code>retry.limit: 2</code> in <code>app-dev.yaml</code>). Retries <em>keep using the old operation's commit</em>, which is the broken one; they do not pick up the revert commit. Waiting for a retry to "catch" the fix is wasted time. (Argo CD has an option, <code>retry.refresh: true</code>, that makes a retry take the new commit; this lesson does not enable it.) If the old operation is still <code>Running</code>, including while it waits to retry, stop it so that the revert can be synced:</p>
<table><thead><tr><th>Moment</th><th>Git (<code>main</code>)</th><th>Commit being synced by the <code>Running</code> operation</th></tr></thead><tbody>
<tr><td>push broken commit A</td><td>A</td><td>A</td></tr>
<tr><td>push revert B, old operation not finished</td><td>B</td><td>still A, including retries 1 and 2</td></tr>
<tr><td>after <code>terminate-op</code></td><td>B</td><td>a new operation: B</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">revert + push</span><span class="lz-d">Git must be right first.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">old operation still Running?</span><span class="lz-d">Check with <code>argocd app get</code>. Waiting to retry counts as Running.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">terminate-op</span><span class="lz-d">Stop the stuck operation.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">wait + smoke</span><span class="lz-d">Confirm with Healthy and the check log.</span></div>
</div>
<p>On kind, rehearse with a tag that does not exist:</p>
<pre><code class="language-bash"><span class="tok-comment"># in ../labflow-deploy/envs/values-dev.yaml change the tag to "1.9-typo", then:</span>
git -C ../labflow-deploy commit -am "image 1.9-typo"
git -C ../labflow-deploy push
argocd app get capstone-dev --refresh
kubectl -n capstone-dev get job,pods
git -C ../labflow-deploy revert --no-edit HEAD
git -C ../labflow-deploy push
argocd app get capstone-dev --refresh
<span class="tok-comment"># only if the old operation is still Running (including waiting to retry) and the revert has not been applied:</span>
argocd app terminate-op capstone-dev
argocd app wait capstone-dev --sync --health --timeout 600
argocd app history capstone-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after the broken commit, new Pods report <code>ErrImagePull</code> or <code>ImagePullBackOff</code> while the old <code>api</code> Pod stays <code>Running</code>; the <code>smoke</code> Job does not run <em>again</em> (see the note just below). After the revert the app returns to <code>Synced</code> and <code>Healthy</code>. <strong>Done when:</strong> the <code>api</code> image is <code>1.1</code> again, and you noted whether you needed <code>terminate-op</code>.</p></div>
<p><strong>Still see a Completed <code>smoke</code>? That is the previous run.</strong> <code>BeforeHookCreation</code> deletes the old Job only when <em>a new one is about to be created</em>. The <code>1.9-typo</code> sync never reaches PostSync, so the <code>smoke</code> Job and Pod from the 1.1 release are still there: <code>kubectl get job,pods</code> still shows them, and <code>kubectl logs job/smoke</code> still prints <code>3/3 passed</code>. Read the <code>AGE</code> column: if the <code>smoke</code> Job is older than the Pod that fails to pull, it says nothing about the new version.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1 sync</span><span class="lz-t">smoke Job created</span><span class="lz-d">Completed, log says <code>3/3 passed</code>.</span></div>
<div class="lz-step"><span class="lz-k">1.9-typo sync</span><span class="lz-t">stops at wave 0</span><span class="lz-d">PostSync is never reached, so nothing deletes or creates <code>smoke</code>. The old log remains.</span></div>
<div class="lz-step"><span class="lz-k">after revert</span><span class="lz-t">reaches PostSync</span><span class="lz-d">Old Job deleted, new one created. <code>AGE</code> is very small again.</span></div>
</div>
<p><code>argocd app rollback capstone-dev ID</code> goes back to a history entry, but is refused while automated sync is on. You must turn it off first (<code>argocd app set capstone-dev --sync-policy none</code>), and Git still records the broken version. Treat it as an emergency brake, then still revert in Git.</p>

<h3>10. A diagnosis tree for one sync</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Manifests cannot be rendered</span><span class="lz-v">Wrong <code>path</code>, missing values file, values schema refusal. Run <code>01-dung-hai-che-do.mjs</code> or <code>helm template</code> locally.</span></div>
<div class="lz-layer"><span class="lz-k">Stuck at wave -2</span><span class="lz-v">Database or PVC not healthy. <code>kubectl describe pvc</code>, <code>describe pod db-0</code>. A missing Secret also shows here.</span></div>
<div class="lz-layer"><span class="lz-k">Stuck at migrate</span><span class="lz-v"><code>kubectl logs job/migrate</code>: SQL error, wrong password, or waiting for the database.</span></div>
<div class="lz-layer"><span class="lz-k">Stuck at wave 0</span><span class="lz-v">Image pull, probes, not enough resources (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>), or an Ingress without an address.</span></div>
<div class="lz-layer"><span class="lz-k">Smoke failed</span><span class="lz-v">The new version already takes users. Read the Job log and decide on a revert now.</span></div>
</div>
<p><strong>Before trusting a Job log, check its <code>AGE</code></strong> (<code>kubectl -n capstone-dev get job</code>). When a sync stops early, <code>job/smoke</code>, and sometimes <code>job/migrate</code> too, is still the Job from the previous run.</p>

<h3>11. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">argocd-repo-server</div><div class="lz-nsub">Fetches the commit, runs helm template with values and parameters.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">argocd-application-controller</div><div class="lz-nsub">Orders phases and waves, applies each wave, judges health.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API server and etcd</div><div class="lz-nsub">Accept and store each object. Immutable fields are refused here.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">controller manager, scheduler</div><div class="lz-nsub">Create Pods for Jobs, Deployments, StatefulSets; place them on nodes.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet, CoreDNS, kube-proxy</div><div class="lz-nsub">Run containers; the smoke Job finds <code>api</code> and <code>web</code> through DNS and Services.</div></div></div>
</div>

<h3>12. What if, and the attacker's view</h3>
<ul>
<li><strong>Someone runs <code>kubectl set image</code> at midnight?</strong> Dev has <code>selfHeal</code>, so it is brought back to Git. Prod, synced by hand, only shows <code>OutOfSync</code>.</li>
<li><strong><code>db.yaml</code> deleted by mistake and merged, on an app with <code>prune</code>?</strong> Argo CD is allowed to delete the <code>db</code> StatefulSet and Service (not tried on a cluster here). PVC <code>pgdata-db-0</code> is created by the StatefulSet, not declared by the chart, so it is not on the prune list. You still need backups (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">lesson 5.4</a>).</li>
<li><strong>Reinstalling after deleting the Application?</strong> It depends on how you deleted it (section 4). After <code>kubectl delete -f app-dev.yaml</code> the app is still running; apply the file again and Argo CD takes over those objects once more. After a cascade delete the app is gone but the data volumes remain (<code>redisdata</code> thanks to <code>Delete=false</code>, <code>pgdata-db-0</code> because the StatefulSet created it). The database volume keeps the old password, so reuse the same old Secret, as lesson 11.2 warned.</li>
</ul>
<p><strong>The attacker's view.</strong> A hook is arbitrary code running in your cluster. Whoever can edit <code>templates/</code> can add a Job that reads <code>labflow-secret</code> and sends it out; Argo CD will obediently run it. An AppProject blocks foreign namespaces and repositories, but does <em>not</em> block a malicious Job in the allowed namespace. Defences: require reviewers on the config branch, give <code>templates/</code> stricter owners than <code>envs/</code>, block outbound traffic with a <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>, and allow only images from trusted registries (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">lesson 8.4</a>).</p>

<h3>13. What about cuongthai.com, and when you do NOT need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS with 6 GB of RAM and deploys with a hand-run script: build on a home machine, the VPS pulls the image and swaps, then a smoke test.</p>
<table><thead><tr><th>Real event</th><th>How this design helps</th><th>What it does not do</th></tr></thead><tbody>
<tr><td>03/07/2026: two deploy processes raced, the feed returned 500 because the schema lagged behind the image</td><td>The migration has its own wave and finishes before the app</td><td>Two pipelines can still fight over writing the tag to Git</td></tr>
<tr><td>18/08/2026: image built from the wrong Dockerfile, backend restarting endlessly, 502 for about seven minutes</td><td>With <code>maxUnavailable: 0</code> and correct readiness the old Pods stay; rolling back is one revert</td><td>It cannot know the image is broken before running it</td></tr>
<tr><td>02/07/2026: a half-built version lacked a route and returned 404</td><td>The smoke Job catches a missing route</td><td>It only catches routes that are on its list</td></tr>
</tbody></table>
<p><strong>When you do not need it yet:</strong> with one VPS, one person deploying, and a script that already has guards and a smoke test, Compose is enough. Argo CD needs a Kubernetes cluster and adds several components to maintain. Ideas worth borrowing right away: a fixed order (data → migration → app → check), tags pinned in Git, rollback by commit. Argo CD pays off once you have a cluster, several people releasing, and several environments.</p>

<h3>How companies do it</h3>
<ul>
<li>The config repository is separate from the code. CI runs <code>helm lint</code> and <code>helm template</code> for <em>every</em> environment before allowing a merge.</li>
<li>Dev syncs automatically; production syncs by hand or behind an approval, and whoever presses must read the diff.</li>
<li>Prod does not follow the tip of <code>main</code>: <code>targetRevision</code> is pinned to a Git tag or SHA (or a separate branch) and moved only after dev has passed (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">lesson 7.4</a>).</li>
<li>Destructive migrations follow their own procedure with a backup, not inside an ordinary release.</li>
<li>Alert when an app is <code>OutOfSync</code> for long, <code>Degraded</code>, or a sync fails.</li>
<li>The runbook says which commit to revert, when <code>terminate-op</code> is allowed, who may disable automated sync and how to turn it back on.</li>
<li>Failure drills continue in <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-4-tong-ket">lesson 11.4</a>.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>Intern/fresher: "How does Argo CD deploy a Helm chart? Does <code>helm list</code> show it?"</strong><br>Sample: Argo CD renders with <code>helm template</code> and manages the objects itself, so there is no Helm release. <em>Follow-up:</em> "Then how do you roll back?" Revert in Git. <em>Common mistake:</em> answering "<code>helm rollback</code>".</p>
<p><strong>1–2 years: "The migration must run before the app. How?"</strong><br>Sample: a Job in the Sync phase, with a sync wave after the database and before the Deployments, with a deadline, and repeatable SQL. <em>Follow-up:</em> "Why not PreSync?" On the first run the database is also created by the chart and does not exist at PreSync. If the database lives outside the chart, PreSync is reasonable. <em>Common mistake:</em> keeping the Helm hooks without knowing their phases change.</p>
<p><strong>1–2 years: "A sync stays Progressing forever. Where do you look?"</strong><br>Sample: find the wave that stopped, find the unhealthy object, then describe it and read its logs. <em>Follow-up:</em> "All Pods are Running but it is still Progressing?" <code>Running</code> is not <code>Ready</code>. First check the <code>READY</code> column (<code>0/1</code> means not ready), use <code>kubectl describe pod</code> to see whether the readiness probe (the "can it take users yet" check) is failing, and run <code>kubectl rollout status deployment/api</code> to see whether enough new replicas are up. Only when those are fine, suspect an Ingress or LoadBalancer Service without an address. <em>Common mistake:</em> pressing Sync again and again.</p>
<p><strong>3+ years: "A release with a schema change is broken. How do you go back?"</strong><br>Sample: revert the tag in Git; keep the schema if it was expand-first; if data was destroyed, restore or write a forward migration. <em>Follow-up:</em> "How do you keep revert always possible?" Separate schema releases from code releases, each step compatible with the previous version. <em>Common mistake:</em> thinking <code>git revert</code> also reverses the database.</p>

<h3>Full source of the programs</h3>
<p><strong><code>chay/k8s-11-3-gitops/lib.mjs</code></strong></p>
<pre><code class="language-javascript">// Shared: paths, real helm template, YAML reading.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const HERE = 'chay/k8s-11-3-gitops';
export const REPO = &#96;&#36;{HERE}/repo&#96;;
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};
export const helm = (...a) =&gt; execFileSync('helm', a, { encoding: 'utf8', env });
export const load = (file) =&gt; yaml.loadAll(fs.readFileSync(file, 'utf8')).filter(Boolean);

// Render the chart as the Application declares it: releaseName, valueFiles, parameters, namespace.
export function render(app, repo = REPO) {
  const h = app.spec.source.helm;
  const chart = &#96;&#36;{repo}/&#36;{app.spec.source.path}&#96;;
  const args = ['template', h.releaseName, chart, '-n', app.spec.destination.namespace];
  for (const f of h.valueFiles) args.push('-f', &#96;&#36;{chart}/&#36;{f}&#96;);
  for (const p of h.parameters ?? []) args.push('--set', &#96;&#36;{p.name}=&#36;{p.value}&#96;);
  return yaml.loadAll(helm(...args)).filter(Boolean);
}
export const appFile = (env) =&gt; load(&#96;&#36;{HERE}/argocd/app-&#36;{env}.yaml&#96;)[0];

export const id = (d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;;
export const note = (d, k) =&gt; d.metadata.annotations?.[k];
export const PHASES = ['PreSync', 'Sync', 'PostSync'];
export const phaseOf = (d) =&gt; note(d, 'argocd.argoproj.io/hook') ?? 'Sync';
export const waveOf = (d) =&gt; Number(note(d, 'argocd.argoproj.io/sync-wave') ?? 0);
export const byOrder = (a, b) =&gt;
  PHASES.indexOf(phaseOf(a)) - PHASES.indexOf(phaseOf(b)) || waveOf(a) - waveOf(b) || id(a).localeCompare(id(b));</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/00-dung-repo.mjs</code></strong></p>
<pre><code class="language-javascript">// 00 — build the config repo: copy the 11.2 chart, overlay new files, add sync waves.
import fs from 'node:fs';
import { HERE, REPO } from './lib.mjs';

const OLD = 'chay/k8s-11-2-helm-chart';
fs.rmSync(REPO, { recursive: true, force: true });
fs.cpSync(&#96;&#36;{OLD}/labflow&#96;, &#96;&#36;{REPO}/labflow&#96;, { recursive: true });
fs.cpSync(&#96;&#36;{OLD}/envs&#96;, &#96;&#36;{REPO}/envs&#96;, { recursive: true });
fs.cpSync(&#96;&#36;{HERE}/them&#96;, REPO, { recursive: true });

function edit(file, from, to) {
  const path = &#96;&#36;{REPO}/labflow/&#36;{file}&#96;;
  const text = fs.readFileSync(path, 'utf8');
  const n = text.split(from).length - 1;
  if (n === 0) throw new Error(&#96;không thấy chỗ cần sửa trong &#36;{file}&#96;);
  fs.writeFileSync(path, text.replaceAll(from, to));
  console.log(&#96;  sửa &#36;{file.padEnd(24)}&#36;{n} chỗ&#96;);
}

const labels = '  labels: {{- include "labflow.labels" . | nindent 4 }}&#92;n';
const wave = (n) =&gt; [
  '  {{- if .Values.gitops.enabled }}',
  '  annotations:',
  &#96;    argocd.argoproj.io/sync-wave: "&#36;{n}"&#96;,
  '  {{- end }}',
].join('&#92;n') + '&#92;n';

// The Redis PVC already has an annotations block, so insert inside it.
const keep = '    helm.sh/resource-policy: keep&#92;n';
edit('templates/redis.yaml', labels + '  annotations:&#92;n' + keep, 'PVC_MARK');
edit('templates/redis.yaml', labels, labels + wave(-2));
edit('templates/redis.yaml', 'PVC_MARK', labels + '  annotations:&#92;n' + keep + [
  '    {{- if .Values.gitops.enabled }}',
  '    argocd.argoproj.io/sync-wave: "-2"',
  '    argocd.argoproj.io/sync-options: Prune=false,Delete=false',
  '    {{- end }}',
].join('&#92;n') + '&#92;n');
edit('templates/db.yaml', labels, labels + wave(-2));
edit('templates/config.yaml', labels, labels + wave(-3));

edit('values.yaml', 'environment: dev&#92;n', 'environment: dev&#92;n&#92;ngitops:&#92;n  enabled: false&#92;n');
edit('values.schema.json', '"global": { "type": "object" },', [
  '"global": { "type": "object" },',
  '    "gitops": {',
  '      "type": "object",',
  '      "additionalProperties": false,',
  '      "properties": { "enabled": { "type": "boolean" } }',
  '    },',
].join('&#92;n'));

console.log('&#92;nTệp mới hoặc thay hẳn (từ them/):');
for (const f of fs.readdirSync(&#96;&#36;{HERE}/them&#96;, { recursive: true }).sort())
  if (fs.statSync(&#96;&#36;{HERE}/them/&#36;{f}&#96;).isFile()) console.log(&#96;  &#36;{f}&#96;);</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/01-dung-hai-che-do.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — real helm lint + helm template; which phase and wave each object falls into.
import fs from 'node:fs';
import { HERE, REPO, helm, load, render, appFile, id, note, phaseOf, waveOf, byOrder } from './lib.mjs';

for (const f of fs.readdirSync(&#96;&#36;{HERE}/argocd&#96;).sort())
  console.log(&#96;argocd/&#36;{f.padEnd(15)}&#36;{load(&#96;&#36;{HERE}/argocd/&#36;{f}&#96;).map(id).join(', ')}&#96;);

const lint = helm('lint', &#96;&#36;{REPO}/labflow&#96;);
console.log('&#92;n' + lint.trim().split('&#92;n').at(-1));

const docs = render(appFile('dev'));
console.log('&#92;ncapstone-dev (gitops.enabled=true):');
for (const d of [...docs].sort(byOrder))
  console.log(&#96;  &#36;{phaseOf(d).padEnd(9)}wave &#36;{String(waveOf(d)).padStart(2)}  &#36;{id(d)}&#96;);

const helmHooks = (list) =&gt; list.filter((d) =&gt; note(d, 'helm.sh/hook')).length;
const plain = render({ ...appFile('dev'), spec: { ...appFile('dev').spec, source: {
  ...appFile('dev').spec.source, helm: { ...appFile('dev').spec.source.helm, parameters: [] } } } });
console.log(&#96;&#92;nannotation helm.sh/hook: gitops bật = &#36;{helmHooks(docs)}, gitops tắt = &#36;{helmHooks(plain)}&#96;);
console.log(&#96;Job smoke khi gitops tắt: &#36;{plain.some((d) =&gt; id(d) === 'Job/smoke')}&#96;);
console.log(&#96;capstone-prod: &#36;{render(appFile('prod')).length} đối tượng&#96;);</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/02-hook-cu.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — the ORIGINAL 11.2 chart: what does Argo CD turn its Helm hooks into?
import { helm, id, note } from './lib.mjs';
import yaml from 'js-yaml';

// Mapping table from the Argo CD Helm page.
const MAP = { 'pre-install': 'PreSync', 'pre-upgrade': 'PreSync', 'post-install': 'PostSync', 'post-upgrade': 'PostSync' };
const docs = yaml.loadAll(helm('template', 'labflow', 'chay/k8s-11-2-helm-chart/labflow')).filter(Boolean);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/helm/&#92;n');
const phases = { PreSync: [], Sync: [], PostSync: [] };
for (const d of docs) {
  const hooks = note(d, 'helm.sh/hook')?.split(',');
  if (!hooks) { phases.Sync.push(id(d)); continue; }
  const to = [...new Set(hooks.map((h) =&gt; MAP[h.trim()]))].sort().reverse();
  console.log(&#96;&#36;{id(d).padEnd(26)}&#36;{hooks.join(',')}  -&gt;  &#36;{to.join(' + ')}&#96;);
  for (const p of to) phases[p].push(id(d));
}

console.log('&#92;nLần đồng bộ ĐẦU TIÊN (namespace trống):');
console.log(&#96;  PreSync chạy trước: &#36;{phases.PreSync.join(', ')}&#96;);
const needs = ['Service/db', 'StatefulSet/db'];
const missing = needs.filter((x) =&gt; !phases.PreSync.includes(x));
console.log(&#96;  Job/migrate đợi database, mà &#36;{missing.join(' và ')} nằm ở pha Sync&#96;);
console.log('  =&gt; PreSync không xong, pha Sync không bắt đầu');</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/03-mo-phong-dong-bo.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — walk the waves of the real render: apply, then wait for health.
import { render, appFile, id, phaseOf, waveOf, byOrder } from './lib.mjs';

function sync(docs, fault = {}) {
  const have = new Set();
  const steps = [...new Set([...docs].sort(byOrder).map((d) =&gt; &#96;&#36;{phaseOf(d)} &#36;{waveOf(d)}&#96;))];
  for (const step of steps) {
    const batch = docs.filter((d) =&gt; &#96;&#36;{phaseOf(d)} &#36;{waveOf(d)}&#96; === step);
    for (const d of batch) have.add(id(d));
    const bad = [];
    for (const d of batch) {
      const claims = (d.spec?.template?.spec?.volumes ?? []).map((v) =&gt; v.persistentVolumeClaim?.claimName);
      // kind: StorageClass standard is WaitForFirstConsumer — a PVC binds only once a Pod uses it.
      if (d.kind === 'PersistentVolumeClaim' &amp;&amp;
          !docs.some((x) =&gt; have.has(id(x)) &amp;&amp; x.spec?.template?.spec?.volumes?.some(
            (v) =&gt; v.persistentVolumeClaim?.claimName === d.metadata.name)))
        bad.push(&#96;&#36;{id(d)} Pending: chưa có Pod nào dùng&#96;);
      if (claims.some((c) =&gt; c &amp;&amp; !have.has(&#96;PersistentVolumeClaim/&#36;{c}&#96;)))
        bad.push(&#96;&#36;{id(d)}: thiếu PVC&#96;);
      if (d.kind === 'Ingress' &amp;&amp; !fault.ingressHasAddress)
        bad.push(&#96;&#36;{id(d)} Progressing: status.loadBalancer.ingress trống&#96;);
      if (id(d) === 'Job/migrate' &amp;&amp; !have.has('StatefulSet/db')) bad.push('Job/migrate đợi database chưa được áp');
      if (id(d) === 'Job/migrate' &amp;&amp; fault.migrationFails) bad.push('Job/migrate thất bại');
      if (fault.badImage &amp;&amp; d.kind === 'Deployment' &amp;&amp; d.spec.template.spec.containers[0].image.startsWith('labflow-mini'))
        bad.push(&#96;&#36;{id(d)}: Pod mới không kéo được ảnh&#96;);
    }
    const label = step.replace(' ', ' wave ');
    console.log(&#96;  &#36;{label.padEnd(16)}áp &#36;{batch.length}  &#36;{bad.length ? 'DỪNG Ở ĐÂY' : 'khoẻ'}&#96;);
    if (bad.length) {
      for (const b of bad) console.log(&#96;      &#36;{b}&#96;);
      const left = docs.filter((d) =&gt; !have.has(id(d))).map(id);
      console.log(&#96;      chưa áp: &#36;{left.length} đối tượng; smoke chạy: &#36;{have.has('Job/smoke')}; api được áp: &#36;{have.has('Deployment/api')}&#96;);
      return;
    }
  }
  console.log('  =&gt; Synced + Healthy, smoke đã chạy');
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/ và operator-manual/health/');
const dev = render(appFile('dev'));

console.log('&#92;n[A] đúng như kho');
sync(dev);

console.log('&#92;n[B] PVC redisdata bị đẩy lên wave -3');
const b = structuredClone(dev);
b.find((d) =&gt; id(d) === 'PersistentVolumeClaim/redisdata').metadata.annotations['argocd.argoproj.io/sync-wave'] = '-3';
sync(b);

console.log('&#92;n[C] quên values-kind.yaml: Ingress bật, không ai ghi địa chỉ');
const app = appFile('dev');
app.spec.source.helm.valueFiles = ['../envs/values-dev.yaml'];
sync(render(app));

console.log('&#92;n[D] migration hỏng');
sync(dev, { migrationFails: true });

console.log('&#92;n[E] tag ảnh gõ sai');
sync(dev, { badImage: true });</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/04-cap-nhat-quay-lui.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — REAL Git repo: release, see what changes, git revert, re-render with real helm template.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { REPO, render, appFile, id } from './lib.mjs';

const tmp = 'tmp/kho-11-3';
const when = '2026-12-09T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (...a) =&gt; execFileSync('git', ['-C', tmp, ...a], { encoding: 'utf8', env }).trimEnd();
const snapshot = () =&gt; new Map(render(appFile('dev'), tmp).map((d) =&gt; [id(d), JSON.stringify(d)]));
const changed = (a, b) =&gt; [...b.keys()].filter((k) =&gt; a.get(k) !== b.get(k));
function replace(file, from, to) {
  const text = fs.readFileSync(&#96;&#36;{tmp}/&#36;{file}&#96;, 'utf8');
  if (!text.includes(from)) throw new Error(&#96;không thấy "&#36;{from}" trong &#36;{file}&#96;);
  fs.writeFileSync(&#96;&#36;{tmp}/&#36;{file}&#96;, text.replace(from, to));
}

function release(message, edit) {
  const before = snapshot();
  edit();
  git('commit', '-q', '-am', message);
  const after = snapshot();
  console.log(&#96;&#92;ncommit "&#36;{message}"  &#36;{git('rev-parse', '--short', 'HEAD')}&#96;);
  console.log(&#96;  đối tượng đổi: &#36;{changed(before, after).join(', ')}&#96;);
  return after;
}

fs.rmSync(tmp, { recursive: true, force: true });
try {
  fs.cpSync(REPO, tmp, { recursive: true });
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-q', '-m', 'labflow 1.0');
  const v1 = snapshot();
  console.log(&#96;commit "labflow 1.0"  &#36;{git('rev-parse', '--short', 'HEAD')}  (&#36;{v1.size} đối tượng)&#96;);

  release('image 1.1', () =&gt;
    replace('envs/values-dev.yaml', 'environment: dev&#92;n', 'environment: dev&#92;nimage:&#92;n  tag: "1.1"&#92;n'));
  release('poll every 1000 ms', () =&gt; replace('envs/values-dev.yaml', 'pollMs: "500"', 'pollMs: "1000"'));
  release('add column note', () =&gt;
    fs.appendFileSync(&#96;&#36;{tmp}/labflow/files/schema.sql&#96;, 'ALTER TABLE booking ADD COLUMN IF NOT EXISTS note text;&#92;n'));

  const image = (m) =&gt; JSON.parse(m.get('Deployment/api')).spec.template.spec.containers[0].image;
  const sql = () =&gt; fs.readFileSync(&#96;&#36;{tmp}/labflow/files/schema.sql&#96;, 'utf8');
  const report = () =&gt; {
    const now = snapshot();
    console.log(&#96;  image api: &#36;{image(now)}&#96;);
    console.log(&#96;  khác bản 1.0: &#36;{changed(v1, now).join(', ') || 'không đối tượng nào'}&#96;);
  };

  console.log('&#92;n[1] $ git revert --no-edit HEAD~2..HEAD   (chỉ hai commit mới nhất)');
  git('revert', '--no-edit', 'HEAD~2..HEAD');
  report();

  const bad = git('log', '--format=%h', '--grep=^image 1.1$');
  console.log(&#96;&#92;n[2] $ git revert --no-edit &#36;{bad}   (đúng commit đổi ảnh)&#96;);
  git('revert', '--no-edit', bad);
  report();

  console.log('&#92;n$ git log --oneline');
  console.log(git('log', '--oneline'));
  console.log(&#96;&#92;nschema.sql còn ALTER: &#36;{sql().includes('ALTER')}, có câu DROP: &#36;{sql().includes('DROP')}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/05-smoke-that.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — REALLY run the chart’s smoke.mjs, with the Job’s command, against the 11.1 app.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import { REPO } from './lib.mjs';

const script = fs.readFileSync(&#96;&#36;{REPO}/labflow/files/smoke.mjs&#96;, 'utf8');
const app = 'chay/k8s-11-1-chuyen-doi/app/server.mjs';
const children = [];
const listen = (port, onData) =&gt; new Promise((ok, fail) =&gt; {
  const s = net.createServer((c) =&gt; { c.on('error', () =&gt; {}); if (onData) c.on('data', () =&gt; c.write(onData)); });
  s.once('error', fail);
  s.listen(port, '127.0.0.1', () =&gt; ok(s));
});
const start = (role, port) =&gt; new Promise((ok, fail) =&gt; {
  const p = spawn(process.execPath, [app, role], {
    env: { PORT: String(port), REDIS_HOST: '127.0.0.1', REDIS_PORT: '19902', DB_HOST: '127.0.0.1', DB_PORT: '19903' },
  });
  children.push(p);
  p.stdout.once('data', ok);
  p.once('exit', (code) =&gt; fail(new Error(&#96;&#36;{role} thoát sớm, mã &#36;{code}&#96;)));
});
const smoke = (urls) =&gt; new Promise((ok) =&gt; {
  const p = spawn(process.execPath, ['--input-type=module', '-e', script], { env: { SMOKE_URLS: urls.join(' ') } });
  let out = '';
  p.stdout.on('data', (d) =&gt; { out += d; });
  p.stderr.on('data', (d) =&gt; { out += d; });
  p.on('close', (code) =&gt; ok(&#96;&#36;{out.trim()}&#92;nmã thoát &#36;{code}&#96;));
});

const timer = setTimeout(() =&gt; { children.forEach((c) =&gt; c.kill('SIGKILL')); process.exit(2); }, 15000);
const base = ['http://127.0.0.1:19900/healthz', 'http://127.0.0.1:19900/readyz', 'http://127.0.0.1:19901/readyz'];
let redis, db;
try {
  redis = await listen(19902, '+PONG&#92;r&#92;n'); // fake Redis
  db = await listen(19903);                 // fake database port
  await start('api', 19900);
  await start('web', 19901);
  console.log('[1] mọi thứ đang chạy');
  console.log(await smoke(base));
  console.log('&#92;n[2] thêm một đường dẫn mà bản này không có');
  console.log(await smoke([...base, 'http://127.0.0.1:19900/rooms']));
  console.log('&#92;n[3] Redis tắt');
  await new Promise((r) =&gt; redis.close(r));
  console.log(await smoke(base));
} finally {
  clearTimeout(timer);
  children.forEach((c) =&gt; c.kill('SIGTERM'));
  redis?.close();
  db?.close();
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>00-dung-repo.mjs</code> then <code>01-dung-hai-che-do.mjs</code>. Point out which wave holds the database and which holds <code>api</code>.</li>
<li>In <code>them/labflow/templates/migrate.yaml</code> change <code>sync-wave: "-1"</code> to <code>"-3"</code>. Predict, rerun <code>00</code> then <code>03-mo-phong-dong-bo.mjs</code>. Restore <code>"-1"</code> and rerun <code>00</code>.</li>
<li>In <code>argocd/app-dev.yaml</code> delete the <code>values-kind.yaml</code> line and run <code>03</code>. Explain why the smoke test does not run although <code>api</code> was applied. Put the line back.</li>
<li>In <code>05-smoke-that.mjs</code> change <code>/rooms</code> to <code>/bookings</code> and run it. The app <em>has</em> this path, so why 404?</li>
<li>Capstone: with a cluster, do sections 7, 8 and 9 and hand in the <code>git log</code> of <code>labflow-deploy</code> showing a release commit, a broken commit and a revert commit.</li>
</ol>
<p><strong>Done when:</strong> in step 2, block [A] stops at <code>Sync wave -3</code> with the line saying Job/migrate waits for a database that has not been applied; in step 3, block [A] stops at <code>Sync wave 0</code> because of <code>Ingress/labflow</code>; step 4 prints <code>FAIL 404</code> and you can say why: the code only accepts <code>POST /bookings</code>, while the check sends <code>GET</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">config repository</span><span class="v">The Git repository with the chart and values that Argo CD reads.</span></div>
<div class="kv"><span class="k">release name</span><span class="v">Name used when rendering the chart; set in the Application.</span></div>
<div class="kv"><span class="k">PreSync / Sync / PostSync</span><span class="v">The three phases of a sync.</span></div>
<div class="kv"><span class="k">sync wave</span><span class="v">Order number within a phase.</span></div>
<div class="kv"><span class="k">health</span><span class="v">Per-kind condition that lets the next wave proceed.</span></div>
<div class="kv"><span class="k">smoke test</span><span class="v">A short check after deployment.</span></div>
<div class="kv"><span class="k">idempotent</span><span class="v">Running it many times gives the same result.</span></div>
<div class="kv"><span class="k">terminate-op</span><span class="v">Stops a running sync operation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Argo CD renders charts with <code>helm template</code>, so an update is a commit and a rollback is a revert.</li>
<li>Helm hooks are translated into Argo CD phases; <code>post-install,pre-upgrade</code> lands in both PreSync and PostSync.</li>
<li>LabFlow's safe order: configuration → data → migration → app → smoke.</li>
<li>Each wave waits for the previous one to be healthy, so a lonely PVC or an Ingress without an address stalls the sync.</li>
<li>A failed smoke test does not roll back; a person has to decide.</li>
<li>Revert restores YAML, not data.</li>
</ul>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/helm/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Helm</span><span class="lc-sub">valueFiles, releaseName, parameters and the hook mapping table.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Sync Phases and Waves</span><span class="lc-sub">Order of phases and waves, and hook deletion policies.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/health/" target="_blank" rel="noopener">
  <span class="lc-ico">💚</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Resource Health</span><span class="lc-sub">What "healthy" means for Deployment, PVC, Ingress.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Sync Options</span><span class="lc-sub">Prune=false, Delete=false and other options.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Dự án cuối khoá</span>
<h2>Đưa LabFlow lên bằng Argo CD là thiết kế thứ tự đồng bộ, không chỉ là trỏ vào chart</h2>
<p class="lead">Bài 11.2 cho bạn một Helm chart (gói cài) chạy bằng lệnh <code>helm</code> gõ tay. Bài này giao chart đó cho Argo CD: nó đọc Git và tự đưa lên cụm. Học xong, bạn cài, cập nhật và quay lui được cả LabFlow chỉ bằng commit, và biết bốn chỗ một lần đồng bộ hay đứng im.</p>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Bài 7.2</a> đã dạy GitOps (vận hành lấy Git làm gốc), Application (phiếu "lấy thư mục này trong Git, đưa vào namespace kia"), Synced/Healthy, <code>prune</code> (xoá thứ đã bỏ khỏi Git), <code>selfHeal</code> (tự chữa khi bị sửa tay) và <code>git revert</code>, trên một app tí hon. Bài này không giảng lại. Ở đây là hệ thật hơn: database, hàng đợi, migration (đổi cấu trúc bảng) và phép thử sau triển khai.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: quay lui mã không quay lui được dữ liệu, nên đổi cấu trúc bảng phải theo kiểu mở rộng trước, thu hẹp sau. Bài này áp ý đó vào một lần đồng bộ của Argo CD.</p></div>
<p>Bạn cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>helm</code>, <code>git</code>, và hai thư mục <code>chay/k8s-11-1-chuyen-doi/</code>, <code>chay/k8s-11-2-helm-chart/</code> của hai bài trước. Các chương trình chạy <em>không cần cụm</em>. Phần triển khai thật cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> và Argo CD cài như bài 7.2. Kết quả in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, Helm 3.19.0, git 2.51.1).</p>

<h3>1. Đổi người bấm nút: từ helm upgrade sang commit</h3>
<p><strong>Liên tưởng:</strong> ở bài 11.2 bạn tự mang bộ hồ sơ tới chi nhánh và chỉ huy dựng bếp. Giờ hồ sơ nằm ở trụ sở, chi nhánh có một quản lý tự đọc và tự làm. Quản lý đó cần biết <em>thứ tự</em>: điện nước trước, bếp sau, nếm thử rồi mới mở cửa. Bạn phải ghi thứ tự đó vào hồ sơ.</p>
<table><thead><tr><th>Việc</th><th>Bài 11.2 (Helm gõ tay)</th><th>Bài 11.3 (Argo CD)</th></tr></thead><tbody>
<tr><td>Ra bản mới</td><td><code>helm upgrade … -f values</code></td><td>commit vào kho cấu hình</td></tr>
<tr><td>Chạy migration</td><td>hook của Helm</td><td>pha và đợt đồng bộ của Argo CD</td></tr>
<tr><td>Thử sau khi lên</td><td>bạn tự <code>curl</code></td><td>Job chạy ở pha PostSync (sau đồng bộ)</td></tr>
<tr><td>Quay lui</td><td><code>helm rollback</code></td><td><code>git revert</code></td></tr>
<tr><td>Sổ lịch sử</td><td><code>helm history</code></td><td><code>git log</code> và lịch sử của Application</td></tr>
</tbody></table>
<p>Argo CD chỉ dùng <code>helm template</code> để dựng YAML. Vì thế <code>helm list</code> không thấy app, và <code>helm rollback</code> không còn là đường quay lui.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · bạn / CI</span><span class="lz-t">commit tag ảnh mới</span><span class="lz-d">Sửa một dòng trong <code>envs/</code> của kho cấu hình.</span></div>
<div class="lz-step"><span class="lz-k">2 · Argo CD</span><span class="lz-t">dựng chart, so cụm</span><span class="lz-d">Ra YAML bằng values của môi trường, thấy OutOfSync.</span></div>
<div class="lz-step"><span class="lz-k">3 · pha Sync</span><span class="lz-t">dữ liệu → migration → app</span><span class="lz-d">Từng đợt, đợt trước khoẻ mới sang đợt sau.</span></div>
<div class="lz-step"><span class="lz-k">4 · pha PostSync</span><span class="lz-t">smoke test</span><span class="lz-d">Gọi vài đường dẫn cốt lõi. Hỏng thì lần đồng bộ bị ghi thất bại.</span></div>
<div class="lz-step"><span class="lz-k">5 · bạn</span><span class="lz-t">quyết định</span><span class="lz-d">Giữ, hoặc revert commit.</span></div>
</div>

<h3>2. Kho cấu hình và Application cho một chart</h3>
<p><strong>Kho cấu hình</strong> là một kho Git riêng, tên <code>labflow-deploy</code>, chứa chart và các tệp values. Chương trình 00 dựng nó từ chart của bài 11.2, rồi đè những tệp mới của bài này:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/00-dung-repo.mjs</code></pre>
<div class="out">  sửa templates/redis.yaml    1 chỗ
  sửa templates/redis.yaml    2 chỗ
  sửa templates/redis.yaml    1 chỗ
  sửa templates/db.yaml       2 chỗ
  sửa templates/config.yaml   1 chỗ
  sửa values.yaml             1 chỗ
  sửa values.schema.json      1 chỗ

Tệp mới hoặc thay hẳn (từ them/):
  envs/values-kind.yaml
  labflow/files/smoke.mjs
  labflow/templates/migrate.yaml
  labflow/templates/smoke.yaml</div>
<pre><code class="language-text">repo/                        (nội dung đưa lên kho labflow-deploy)
  labflow/                   chart của 11.2, đã sửa
    files/schema.sql  files/smoke.mjs
    templates/  migrate.yaml  smoke.yaml  db.yaml  redis.yaml  ...
  envs/                      values-dev.yaml  values-prod.yaml  values-kind.yaml
argocd/                      project.yaml  app-dev.yaml  app-prod.yaml</code></pre>
<p>Application của dev trỏ vào thư mục chart và nói cách dựng:</p>
<p><strong><code>chay/k8s-11-3-gitops/argocd/app-dev.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: capstone-dev
  namespace: argocd
spec:
  project: labflow-capstone
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-deploy.git
    targetRevision: main
    path: labflow
    helm:
      releaseName: labflow
      valueFiles:
        - ../envs/values-dev.yaml
        - ../envs/values-kind.yaml
      parameters:
        - name: gitops.enabled
          value: "true"
  destination:
    server: https://kubernetes.default.svc
    namespace: capstone-dev
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    retry:
      limit: 2
      backoff:
        duration: 30s
        factor: 2
        maxDuration: 2m</code></pre>
<table><thead><tr><th>Trường mới so với 7.2</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>helm.releaseName</code></td><td>Tên release dùng khi dựng. Không khai thì lấy tên Application.</td></tr>
<tr><td><code>helm.valueFiles</code></td><td>Tệp values, đường dẫn tính từ thư mục chart. Tệp sau thắng tệp trước.</td></tr>
<tr><td><code>helm.parameters</code></td><td>Giống <code>--set</code>. Ở đây bật chế độ GitOps của chart.</td></tr>
<tr><td><code>syncPolicy.retry</code></td><td>Đồng bộ hỏng thì thử lại tối đa 2 lần, chờ 30 giây rồi gấp đôi, trần 2 phút.</td></tr>
</tbody></table>
<p>Không có <code>CreateNamespace=true</code> vì bạn phải tự tạo namespace (ngăn riêng trong cụm) và Secret (đối tượng giữ bí mật) <em>trước</em>. Mật khẩu không nằm trong Git. Muốn để bí mật trong Git an toàn thì xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>.</p>
<p>Production dùng cùng chart, khác values, và <strong>không</strong> có <code>automated</code>: một người đọc diff (phần khác nhau) rồi bấm đồng bộ. Ai được duyệt đã bàn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">bài 7.4</a>.</p>
<p><strong><code>chay/k8s-11-3-gitops/argocd/app-prod.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: capstone-prod
  namespace: argocd
spec:
  project: labflow-capstone
  source:
    repoURL: https://github.com/YOUR-NAME/labflow-deploy.git
    targetRevision: main
    path: labflow
    helm:
      releaseName: labflow
      valueFiles:
        - ../envs/values-prod.yaml
      parameters:
        - name: gitops.enabled
          value: "true"
  destination:
    server: https://kubernetes.default.svc
    namespace: capstone-prod</code></pre>
<div class="callout warn"><p><strong>Cả hai môi trường đang đọc cùng một chỗ.</strong> <code>capstone-dev</code> và <code>capstone-prod</code> cùng <code>targetRevision: main</code>, cùng thư mục chart. Bạn sửa <code>templates/</code> hay <code>files/schema.sql</code> để thử ở dev thì đó cũng thành thay đổi đang chờ của prod: prod hiện <code>OutOfSync</code>, và <code>argocd app sync capstone-prod</code> đưa lên <em>bất cứ gì đang có ở</em> <code>main</code> lúc đó. Trong <code>envs/</code>, <code>values-dev.yaml</code> và <code>values-kind.yaml</code> chỉ dev dùng; <code>templates/</code>, <code>files/</code> và <code>values.yaml</code> của chart là dùng chung.</p>
<p>Thực tế thường ghim prod vào một Git tag hoặc SHA (mã của đúng một commit), hay một nhánh riêng. Dev qua rồi mới nâng con trỏ đó, ví dụ đổi <code>targetRevision: main</code> trong <code>app-prod.yaml</code> thành <code>targetRevision: refs/tags/prod-1.1</code> rồi <code>kubectl apply</code> lại tệp. Con trỏ giữ cả chart lẫn <code>values-prod.yaml</code>, nên đổi cấu hình prod cũng phải nâng nó. Cách thăng cấp giữa môi trường: <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">bài 7.4</a>. Bài giữ <code>main</code> cho gọn.</p></div>
<p>AppProject (hàng rào quanh các Application) chỉ cho đọc đúng một kho và ghi vào đúng hai namespace:</p>
<p><strong><code>chay/k8s-11-3-gitops/argocd/project.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: labflow-capstone
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-deploy.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: capstone-dev
    - server: https://kubernetes.default.svc
      namespace: capstone-prod</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>releaseName</code>.</strong> Release sẽ mang tên Application (<code>capstone-dev</code>). Mọi chỗ trong chart dùng <code>.Release.Name</code> đổi theo, trong đó có nhãn <code>app.kubernetes.io/instance</code>. Với chart ghép tên release vào tên đối tượng, bạn được một bộ đối tượng tên khác hẳn. Hãy khai rõ, nhất là khi nhận lại hệ đã cài bằng Helm.</p></div>

<h3>3. Bẫy lớn nhất: hook của Helm đổi nghĩa</h3>
<p><strong>Hook</strong> (móc) là đối tượng chạy ở một thời điểm riêng. Chart 11.2 chạy migration bằng <code>post-install,pre-upgrade</code>: cài mới thì chạy sau, nâng cấp thì chạy trước. Argo CD không có "cài mới" hay "nâng cấp". Với nó, lần nào cũng là <em>đồng bộ</em>. Tài liệu của nó đổi <code>pre-install</code> và <code>pre-upgrade</code> thành <code>PreSync</code> (trước đồng bộ), <code>post-install</code> và <code>post-upgrade</code> thành <code>PostSync</code>.</p>
<p>Vậy một Job ghi cả <code>post-install</code> lẫn <code>pre-upgrade</code> thuộc <em>cả hai</em> pha. Chương trình 02 đọc bản dựng thật của chart 11.2 và áp bảng đó:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/02-hook-cu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/helm/

ConfigMap/labflow-schema  post-install,pre-upgrade  -&gt;  PreSync + PostSync
Job/migrate               post-install,pre-upgrade  -&gt;  PreSync + PostSync

Lần đồng bộ ĐẦU TIÊN (namespace trống):
  PreSync chạy trước: ConfigMap/labflow-schema, Job/migrate
  Job/migrate đợi database, mà Service/db và StatefulSet/db nằm ở pha Sync
  =&gt; PreSync không xong, pha Sync không bắt đầu</div>
<p>Lần đầu, Job migrate nằm ở PreSync và đợi database. Database lại nằm ở pha Sync, mà pha Sync chỉ bắt đầu khi PreSync xong. Hai bên đợi nhau. Đây là suy ra từ tài liệu và mô phỏng; bài chưa chạy cảnh này trên cụm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chart đã chạy tốt với helm thì giao cho Argo CD là xong".</strong> Chart chạy đúng với <code>helm install</code> vẫn có thể kẹt dưới Argo CD vì thời điểm hook khác đi. Trước khi giao, liệt kê mọi annotation <code>helm.sh/hook</code> và tự trả lời: ở lần đồng bộ đầu tiên, thứ hook cần đã tồn tại chưa?</p></div>

<h3>4. Thiết kế lại thứ tự bằng sync wave</h3>
<p><strong>Sync wave</strong> (đợt đồng bộ) là một số gắn vào đối tượng. Trong một pha, số nhỏ đi trước, mặc định 0, được phép âm. Argo CD áp một đợt, chờ nó khoẻ, rồi mới sang đợt sau. Cách sửa: đưa migration vào <em>trong</em> pha Sync (<code>hook: Sync</code>), xếp sau database và trước app.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Sync · wave -3</span><span class="lz-v">Hai ConfigMap (cấu hình thường): <code>labflow-config</code>, <code>labflow-schema</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · wave -2</span><span class="lz-v">Dữ liệu: StatefulSet <code>db</code>, Redis, PVC (phiếu xin ổ đĩa) và Service của chúng.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · wave -1</span><span class="lz-v">Job <code>migrate</code>. Hỏng thì dừng, app cũ còn nguyên.</span></div>
<div class="lz-layer"><span class="lz-k">Sync · wave 0</span><span class="lz-v"><code>api</code>, <code>web</code>, <code>worker</code> (prod thêm HPA, PDB, Ingress).</span></div>
<div class="lz-layer"><span class="lz-k">PostSync</span><span class="lz-v">Job <code>smoke</code> gọi thử.</span></div>
</div>
<p>Chart vẫn phải cài được bằng <code>helm</code> cho người không dùng Argo CD. Một công tắc <code>gitops.enabled</code> chọn <em>một trong hai</em> bộ annotation (ghi chú gắn vào đối tượng), không trộn. Tài liệu ghi: đã khai hook của Argo CD thì hook của Helm bị bỏ qua; trộn hai loại làm người đọc không đoán được cái gì chạy.</p>
<p><strong><code>chay/k8s-11-3-gitops/them/labflow/templates/migrate.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-schema
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/sync-wave: "-3"
    {{- else }}
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "-5"
    helm.sh/hook-delete-policy: before-hook-creation
    {{- end }}
data:
  schema.sql: |
    {{- .Files.Get "files/schema.sql" | nindent 4 }}
---
apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/hook: Sync
    argocd.argoproj.io/sync-wave: "-1"
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
    {{- else }}
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: before-hook-creation
    {{- end }}
spec:
  backoffLimit: 4
  activeDeadlineSeconds: 180
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      initContainers:
        - name: wait-db
          image: postgres:17
          command: ["sh", "-c", "until pg_isready -h db -U app; do sleep 2; done"]
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
          env:
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef: { name: {{ .Values.existingSecret }}, key: DB_PASSWORD }
          volumeMounts:
            - name: sql
              mountPath: /sql
              readOnly: true
      volumes:
        - name: sql
          configMap:
            name: labflow-schema</code></pre>
<p>Hai dòng đáng nhìn:</p>
<ul>
<li><code>activeDeadlineSeconds: 180</code> — Job quá 180 giây thì bị đánh dấu thất bại. Không có nó, vòng <code>until pg_isready</code> có thể đợi mãi và lần đồng bộ treo theo.</li>
<li><code>BeforeHookCreation</code> — xoá Job cũ trước khi tạo Job mới. Job không cho sửa phần Pod template, nên phải tạo lại.</li>
</ul>
<p>Các đối tượng dữ liệu được chương trình 00 chèn đợt. Riêng PVC của Redis trông như sau trong <code>repo/labflow/templates/redis.yaml</code>:</p>
<pre><code class="language-yaml">metadata:
  name: redisdata
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/resource-policy: keep
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/sync-wave: "-2"
    argocd.argoproj.io/sync-options: Prune=false,Delete=false
    {{- end }}</code></pre>
<p><strong>Xoá Application có hai kiểu.</strong> Kiểu thường (non-cascade) chỉ xoá "phiếu" Application và để nguyên mọi đối tượng trong cụm; hai Application của bài không khai finalizer (dấu buộc dọn dẹp trước khi xoá) <code>resources-finalizer.argocd.argoproj.io</code>, nên <code>kubectl delete -f app-dev.yaml</code> là kiểu này. Kiểu cascade (kèm tài nguyên) xoá cả những gì Application quản, xảy ra khi có finalizer đó hoặc khi gõ <code>argocd app delete capstone-dev</code> (mặc định cascade; thêm <code>--cascade=false</code> để giữ).</p>
<table><thead><tr><th>Lệnh xoá</th><th>Deployment, Service…</th><th>PVC <code>redisdata</code></th></tr></thead><tbody>
<tr><td><code>kubectl delete -f app-dev.yaml</code></td><td>còn, vẫn chạy</td><td>còn</td></tr>
<tr><td><code>argocd app delete capstone-dev</code></td><td>bị xoá</td><td>còn, nhờ <code>Delete=false</code></td></tr>
</tbody></table>
<p><code>Delete=false</code> vì thế chỉ có ý nghĩa ở kiểu cascade: giữ lại ổ. <code>Prune=false</code>: dù một commit bỏ PVC khỏi chart, Argo CD không xoá nó. Tài liệu coi <code>resource-policy: keep</code> tương đương <code>Delete=false</code>; còn chuyện tỉa phải khai riêng.</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/01-dung-hai-che-do.mjs</code></pre>
<div class="out">argocd/app-dev.yaml   Application/capstone-dev
argocd/app-prod.yaml  Application/capstone-prod
argocd/project.yaml   AppProject/labflow-capstone

1 chart(s) linted, 0 chart(s) failed

capstone-dev (gitops.enabled=true):
  Sync     wave -3  ConfigMap/labflow-config
  Sync     wave -3  ConfigMap/labflow-schema
  Sync     wave -2  Deployment/redis
  Sync     wave -2  PersistentVolumeClaim/redisdata
  Sync     wave -2  Service/db
  Sync     wave -2  Service/redis
  Sync     wave -2  StatefulSet/db
  Sync     wave -1  Job/migrate
  Sync     wave  0  Deployment/api
  Sync     wave  0  Deployment/web
  Sync     wave  0  Deployment/worker
  Sync     wave  0  Service/api
  Sync     wave  0  Service/web
  PostSync wave  0  Job/smoke

annotation helm.sh/hook: gitops bật = 0, gitops tắt = 2
Job smoke khi gitops tắt: false
capstone-prod: 17 đối tượng</div>
<p>Chương trình gọi <code>helm lint</code> và <code>helm template</code> thật, với đúng <code>releaseName</code>, values và tham số đọc từ tệp Application. Bật công tắc thì còn 0 hook Helm. Tắt thì chart giữ 2 hook như bài 11.2.</p>

<h3>5. Bốn chỗ một lần đồng bộ đứng im</h3>
<p>Argo CD chờ đợt trước <strong>Healthy</strong> (khoẻ). "Khoẻ" được định nghĩa theo loại đối tượng. Deployment và StatefulSet phải cập nhật đủ số bản sao. PVC phải <code>Bound</code> (đã gắn ổ). Ingress (luật đưa HTTP vào cụm) phải có địa chỉ trong <code>status.loadBalancer.ingress</code>. Chương trình 03 chạy từng đợt trên bản dựng thật, với năm tình huống:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/03-mo-phong-dong-bo.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/ và operator-manual/health/

[A] đúng như kho
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  khoẻ
  Sync wave 0     áp 5  khoẻ
  PostSync wave 0 áp 1  khoẻ
  =&gt; Synced + Healthy, smoke đã chạy

[B] PVC redisdata bị đẩy lên wave -3
  Sync wave -3    áp 3  DỪNG Ở ĐÂY
      PersistentVolumeClaim/redisdata Pending: chưa có Pod nào dùng
      chưa áp: 11 đối tượng; smoke chạy: false; api được áp: false

[C] quên values-kind.yaml: Ingress bật, không ai ghi địa chỉ
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  khoẻ
  Sync wave 0     áp 6  DỪNG Ở ĐÂY
      Ingress/labflow Progressing: status.loadBalancer.ingress trống
      chưa áp: 1 đối tượng; smoke chạy: false; api được áp: true

[D] migration hỏng
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  DỪNG Ở ĐÂY
      Job/migrate thất bại
      chưa áp: 6 đối tượng; smoke chạy: false; api được áp: false

[E] tag ảnh gõ sai
  Sync wave -3    áp 2  khoẻ
  Sync wave -2    áp 5  khoẻ
  Sync wave -1    áp 1  khoẻ
  Sync wave 0     áp 5  DỪNG Ở ĐÂY
      Deployment/api: Pod mới không kéo được ảnh
      Deployment/web: Pod mới không kéo được ảnh
      Deployment/worker: Pod mới không kéo được ảnh
      chưa áp: 1 đối tượng; smoke chạy: false; api được áp: true</div>
<table><thead><tr><th>Khối</th><th>Chuyện gì</th><th>Cách tránh</th></tr></thead><tbody>
<tr><td>B</td><td>StorageClass (loại ổ) <code>standard</code> của kind chỉ cấp ổ khi đã có Pod dùng (<code>WaitForFirstConsumer</code>, bài 5.1). PVC đứng một mình ở đợt sớm thì <code>Pending</code> mãi.</td><td>PVC cùng đợt với Pod dùng nó.</td></tr>
<tr><td>C</td><td>Không ai ghi địa chỉ vào Ingress nên nó cứ <code>Progressing</code>. App đã chạy mà smoke không bao giờ tới lượt.</td><td>Cụm học: tắt Ingress. Cụm thật: controller phải ghi status, hoặc khai health check riêng cho Ingress.</td></tr>
<tr><td>D</td><td>Migration hỏng ở đợt -1: Deployment mới chưa được áp.</td><td>Đây là hành vi bạn <em>muốn</em>. Sửa SQL, commit mới.</td></tr>
<tr><td>E</td><td>Tag sai: manifest đã áp, Pod mới không lên. Quá <code>progressDeadlineSeconds</code> (mặc định 600 giây) thì Deployment thành <code>Degraded</code>.</td><td>Revert. <code>api</code> có <code>maxUnavailable: 0</code> nên Pod cũ vẫn phục vụ.</td></tr>
</tbody></table>
<p>Mô phỏng giữ: thứ tự pha → đợt, chờ khoẻ, và vài điều kiện khoẻ nói trên. Nó bỏ qua: thời gian, khoảng nghỉ giữa các đợt, thử lại, probe, và mọi lỗi ngoài danh sách. Nó không nói được cụm của bạn sẽ làm gì với lỗi khác.</p>
<p><strong><code>chay/k8s-11-3-gitops/them/envs/values-kind.yaml</code></strong></p>
<pre><code class="language-yaml"># Chỉ cho cụm học kind: tắt Ingress vì không có gì ghi địa chỉ vào status của nó.
ingress:
  enabled: false</code></pre>
<div class="callout warn"><p>Tắt Ingress là để bài tập đi hết đường trên kind, không phải lời khuyên cho production. Khi bỏ nó, bạn vào app bằng <code>kubectl port-forward</code>.</p></div>

<h3>6. Smoke test trở thành một đối tượng của chart</h3>
<p><strong>Smoke test</strong> (thử khói) là phép thử ngắn ngay sau triển khai: gọi vài đường dẫn cốt lõi xem còn sống không. cuongthai.com làm việc này trong script deploy. Route nào trả 404 thì coi là hỏng, vì từng có lần (02/07/2026) bản build dở không gắn route <code>/api/v1/gifs</code>. Ở đây phép thử đi cùng chart, chạy ở PostSync:</p>
<p><strong><code>chay/k8s-11-3-gitops/them/labflow/files/smoke.mjs</code></strong></p>
<pre><code class="language-javascript">const urls = (process.env.SMOKE_URLS ?? '').split(/&#92;s+/).filter(Boolean);
let failed = 0;
for (const url of urls) {
  let got;
  try {
    got = (await fetch(url, { signal: AbortSignal.timeout(3000) })).status;
  } catch (e) {
    got = e.cause?.code ?? e.name;
  }
  if (got !== 200) failed++;
  console.log(&#96;&#36;{got === 200 ? 'ok  ' : 'FAIL'} &#36;{got} &#36;{url}&#96;);
}
console.log(&#96;smoke: &#36;{urls.length - failed}/&#36;{urls.length} passed&#96;);
process.exit(failed || urls.length === 0 ? 1 : 0);</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/them/labflow/templates/smoke.yaml</code></strong></p>
<pre><code class="language-yaml">{{- if .Values.gitops.enabled }}
apiVersion: batch/v1
kind: Job
metadata:
  name: smoke
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 2
  activeDeadlineSeconds: 120
  template:
    spec:
      restartPolicy: Never
      enableServiceLinks: false
      containers:
        - name: smoke
          image: {{ include "labflow.image" . }}
          command: ["node", "--input-type=module", "-e"]
          args:
            - |
              {{- .Files.Get "files/smoke.mjs" | nindent 14 }}
          env:
            - name: SMOKE_URLS
              value: http://api:3000/healthz http://api:3000/readyz http://web:3000/readyz
{{- end }}</code></pre>
<p>Job dùng chính ảnh của app (đã có Node), nên không cần kéo thêm ảnh. Chương trình 05 chạy <em>thật</em> đúng tệp đó, đúng câu lệnh <code>node --input-type=module -e</code>, vào máy chủ của bài 11.1. Redis và database ở đây là hai cổng giả trên máy.</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/05-smoke-that.mjs</code></pre>
<div class="out">[1] mọi thứ đang chạy
ok   200 http://127.0.0.1:19900/healthz
ok   200 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
smoke: 3/3 passed
mã thoát 0

[2] thêm một đường dẫn mà bản này không có
ok   200 http://127.0.0.1:19900/healthz
ok   200 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
FAIL 404 http://127.0.0.1:19900/rooms
smoke: 3/4 passed
mã thoát 1

[3] Redis tắt
ok   200 http://127.0.0.1:19900/healthz
FAIL 503 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
smoke: 2/3 passed
mã thoát 1</div>
<ul>
<li>Khối 2: một đường dẫn không tồn tại cho 404, Job thoát mã 1.</li>
<li>Khối 3: Redis tắt thì <code>/readyz</code> (đã sẵn sàng nhận khách chưa) trả 503, còn <code>/healthz</code> (còn sống không) vẫn 200.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng smoke test hỏng thì Argo CD tự quay lui.</strong> Pha PostSync chạy khi bản mới <em>đã lên và đã khoẻ</em>. Job hỏng chỉ làm lần đồng bộ bị ghi thất bại. Người dùng vẫn đang dùng bản mới cho tới khi bạn revert. Muốn chặn trước khi nhận người dùng thì cần blue-green hoặc canary (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a>).</p></div>
<p>Phép thử chỉ gọi <code>GET</code>. Gọi <code>POST /bookings</code> sẽ đẩy một thông báo thật vào hàng đợi mỗi lần triển khai.</p>

<h3>7. Đưa lên kind lần đầu</h3>
<p>Đứng ở thư mục dự án. Thay <code>YOUR-NAME</code> trong ba tệp <code>argocd/</code> bằng tài khoản GitHub của bạn, và tạo sẵn một kho trống tên <code>labflow-deploy</code>. Các lệnh <code>argocd</code> cần port-forward đang chạy và bạn đã <code>argocd login</code> như mục 4 của bài 7.2.</p>
<pre><code class="language-bash">kubectl config current-context
docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.0 --name labflow
kubectl create namespace capstone-dev
kubectl -n capstone-dev create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"

node chay/k8s-11-3-gitops/00-dung-repo.mjs
cp -r chay/k8s-11-3-gitops/repo ../labflow-deploy
git -C ../labflow-deploy init -b main
git -C ../labflow-deploy add .
git -C ../labflow-deploy commit -m "labflow 1.0"
git -C ../labflow-deploy remote add origin https://github.com/YOUR-NAME/labflow-deploy.git
git -C ../labflow-deploy push -u origin main

kubectl apply -f chay/k8s-11-3-gitops/argocd/project.yaml
kubectl apply -f chay/k8s-11-3-gitops/argocd/app-dev.yaml
argocd app wait capstone-dev --sync --health --timeout 600
kubectl -n capstone-dev get pods,job,pvc
kubectl -n capstone-dev logs job/smoke</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ngữ cảnh là <code>kind-labflow</code>; Pod hiện ra theo thứ tự dữ liệu trước, Job <code>migrate</code>, rồi <code>api</code>, <code>web</code>, <code>worker</code>; PVC <code>Bound</code>; hai Job ở trạng thái hoàn thành; log của <code>smoke</code> có ba dòng <code>ok</code>. <strong>Đạt khi:</strong> lệnh <code>argocd app wait</code> kết thúc không lỗi và log in <code>smoke: 3/3 passed</code>.</p></div>
<p>Kho riêng tư thì Argo CD cần quyền đọc (<code>argocd repo add</code>). Đừng ghi token vào YAML. Không dùng lệnh <code>argocd</code> được thì xem hai cột trạng thái trên giao diện web.</p>
<p>Đừng áp <code>app-prod.yaml</code> lên kind: values của prod trỏ tới <code>registry.example.com</code> (địa chỉ giữ chỗ) và cần Secret TLS.</p>

<h3>8. Cập nhật: ba loại thay đổi đi ba đường khác nhau</h3>
<table><thead><tr><th>Bạn sửa gì</th><th>Đối tượng đổi</th><th>Chuyện xảy ra</th></tr></thead><tbody>
<tr><td>Tag ảnh trong <code>envs/</code></td><td>3 Deployment, Job smoke</td><td>Cuộn Pod mới, thử lại</td></tr>
<tr><td><code>config.pollMs</code></td><td>ConfigMap, <code>api</code>, <code>worker</code></td><td>Mã băm <code>checksum/config</code> đổi nên Pod được thay</td></tr>
<tr><td><code>files/schema.sql</code></td><td>ConfigMap <code>labflow-schema</code></td><td>Đồng bộ chạy lại Job migrate; Pod app không đổi</td></tr>
</tbody></table>
<p>Bảng này không phải đoán. Mục 9 có output của chương trình 04 liệt kê đúng các đối tượng đổi sau từng commit. Chương trình đó so hai bản <code>helm template</code> nên liệt kê cả hook; Argo CD thì khác.</p>
<div class="callout warn"><p><strong>Chỉ sửa hook thì không có gì tự chạy.</strong> Job hook (<code>migrate</code>, <code>smoke</code>) không được tính vào phép so sánh <code>OutOfSync</code>. Commit chỉ sửa <code>files/smoke.mjs</code> hoặc phần <strong>Job</strong> trong <code>templates/migrate.yaml</code> để app vẫn <code>Synced</code>, nên tự đồng bộ không chạy; Argo CD không hỏng. Hook mới chỉ chạy ở lần đồng bộ sau, hoặc khi bạn tự gọi <code>argocd app sync capstone-dev</code>. Sửa <code>schema.sql</code> thì khác, vì ConfigMap là đối tượng thường. Cũng trong <code>migrate.yaml</code>, sửa annotation hay nội dung của ConfigMap <code>labflow-schema</code> thì app thành <code>OutOfSync</code>.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">commit sửa smoke.mjs</span><span class="lz-t">chỉ Job hook đổi</span><span class="lz-d">App vẫn <code>Synced</code>. Không có đồng bộ, Job không chạy.</span></div>
<div class="lz-step"><span class="lz-k">commit sửa schema.sql</span><span class="lz-t">ConfigMap đổi</span><span class="lz-d">App <code>OutOfSync</code>. Đồng bộ chạy, kéo theo cả hai hook.</span></div>
</div>
<p>Vì Job migrate chạy lại ở các lần đồng bộ sau, SQL phải <strong>chạy lặp được</strong> (idempotent): <code>IF NOT EXISTS</code>. Và trong lúc Job chạy, app <em>cũ</em> vẫn đang phục vụ trên bảng <em>mới</em>, nên đổi bảng phải hợp với cả hai bản. Một bản vừa thêm cột vừa đổi tag thì nên tách: commit cột trước, thấy ổn, rồi commit tag.</p>
<p>Trên kind, phát hành bản 1.1:</p>
<pre><code class="language-bash">docker build -t labflow-mini:1.1 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.1 --name labflow
<span class="tok-comment"># mở ../labflow-deploy/envs/values-dev.yaml, thêm hai dòng:  image:  /  tag: "1.1"</span>
git -C ../labflow-deploy commit -am "image 1.1"
git -C ../labflow-deploy push
argocd app get capstone-dev --refresh
argocd app wait capstone-dev --sync --health --timeout 600
kubectl -n capstone-dev get deployment api -o jsonpath="{.spec.template.spec.containers[0].image}"; echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Job <code>migrate</code> được tạo lại, rồi Pod mới của <code>api</code> lên trước khi Pod cũ bị tắt, cuối cùng Job <code>smoke</code> chạy lại. <strong>Đạt khi:</strong> lệnh cuối in <code>labflow-mini:1.1</code> và bạn không gõ <code>kubectl</code> nào để sửa Deployment.</p></div>
<p>Ngoài đời, dòng tag này do CI (máy tự build và kiểm) ghi, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">bài 7.3</a>. Với production, đọc trước khi bấm:</p>
<pre><code class="language-bash">argocd app diff capstone-prod
argocd app sync capstone-prod
argocd app wait capstone-prod --sync --health --timeout 600</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> đây là mẫu cho môi trường thật, không chạy trên kind. <code>argocd app diff</code> thoát mã 1 khi có khác biệt, 0 khi giống, 2 khi lỗi; script CI đừng coi mã 1 là sập. <strong>Đạt khi:</strong> bạn giải thích được từng dòng diff trước khi gõ <code>sync</code>.</p></div>

<h3>9. Quay lui: revert đúng commit, và biết cái gì không quay lại</h3>
<p>Chương trình 04 tạo một kho Git thật trong thư mục tạm, phát hành ba commit, rồi quay lui hai bước. Sau mỗi bước, nó dựng lại chart bằng <code>helm template</code> và so với bản đầu:</p>
<pre><code class="language-bash">node chay/k8s-11-3-gitops/04-cap-nhat-quay-lui.mjs</code></pre>
<div class="out">commit "labflow 1.0"  4e87d29  (14 đối tượng)

commit "image 1.1"  f3916a2
  đối tượng đổi: Deployment/api, Deployment/web, Deployment/worker, Job/smoke

commit "poll every 1000 ms"  975b082
  đối tượng đổi: ConfigMap/labflow-config, Deployment/api, Deployment/worker

commit "add column note"  083e1d0
  đối tượng đổi: ConfigMap/labflow-schema

[1] $ git revert --no-edit HEAD~2..HEAD   (chỉ hai commit mới nhất)
  image api: labflow-mini:1.1
  khác bản 1.0: Deployment/api, Deployment/web, Deployment/worker, Job/smoke

[2] $ git revert --no-edit f3916a2   (đúng commit đổi ảnh)
  image api: labflow-mini:1.0
  khác bản 1.0: không đối tượng nào

$ git log --oneline
9494c98 Revert "image 1.1"
c67954b Revert "poll every 1000 ms"
c7f7600 Revert "add column note"
083e1d0 add column note
975b082 poll every 1000 ms
f3916a2 image 1.1
4e87d29 labflow 1.0

schema.sql còn ALTER: false, có câu DROP: false</div>
<ul>
<li>Bước [1] đảo hai commit mới nhất. Ảnh <em>vẫn là 1.1</em>. Revert chỉ đảo đúng commit bạn chọn, không "quay về hôm qua".</li>
<li>Bước [2] đảo đúng commit đổi ảnh dù nó nằm sâu hơn. Bản dựng trùng bản 1.0.</li>
<li>Dòng cuối: <code>schema.sql</code> hết câu <code>ALTER</code>, nhưng cũng không có câu <code>DROP</code>. Job chạy lại tệp cũ, và cột <code>note</code> <em>vẫn nằm trong bảng</em>.</li>
</ul>
<table><thead><tr><th>Thứ vừa đổi</th><th>Revert có cứu không</th></tr></thead><tbody>
<tr><td>Tag ảnh, biến cấu hình, số bản sao</td><td>Có, nếu ảnh cũ còn trong registry (kho ảnh)</td></tr>
<tr><td>Thêm cột, thêm bảng</td><td>Cấu trúc ở lại. Thường vô hại nếu app cũ bỏ qua được</td></tr>
<tr><td>Xoá hoặc đổi tên cột</td><td>Không. Cần sao lưu hoặc một migration mới</td></tr>
<tr><td>Dung lượng ổ trong <code>volumeClaimTemplates</code></td><td>Không đi đường này: trường đó không sửa được sau khi tạo, đồng bộ sẽ báo lỗi</td></tr>
<tr><td>Tin nhắn đã nằm trong hàng đợi, email đã gửi</td><td>Không</td></tr>
</tbody></table>
<p><strong>Khi lần đồng bộ hỏng vẫn đang chạy.</strong> Argo CD có thể còn đang chờ bản lỗi khoẻ lại, hoặc đang chờ tới lượt thử lại (<code>retry.limit: 2</code> trong <code>app-dev.yaml</code>). Các lần thử lại <em>vẫn dùng đúng commit của thao tác cũ</em>, tức commit lỗi; chúng không tự lấy commit revert. Ngồi chờ retry "ăn" bản sửa là chờ vô ích. (Argo CD có tuỳ chọn <code>retry.refresh: true</code> để lần thử lại lấy commit mới; bài không bật.) Thao tác cũ còn <code>Running</code>, kể cả đang chờ retry, thì dừng nó để bản revert được đồng bộ:</p>
<table><thead><tr><th>Thời điểm</th><th>Git (<code>main</code>)</th><th>Thao tác đang <code>Running</code> đồng bộ commit nào</th></tr></thead><tbody>
<tr><td>push commit lỗi A</td><td>A</td><td>A</td></tr>
<tr><td>push revert B, thao tác cũ chưa xong</td><td>B</td><td>vẫn A, kể cả lần thử lại 1 và 2</td></tr>
<tr><td>sau <code>terminate-op</code></td><td>B</td><td>thao tác mới: B</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">revert + push</span><span class="lz-d">Git phải đúng trước.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">thao tác cũ còn Running?</span><span class="lz-d">Xem bằng <code>argocd app get</code>. Đang chờ retry cũng là Running.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">terminate-op</span><span class="lz-d">Dừng thao tác đang kẹt.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">wait + smoke</span><span class="lz-d">Xác nhận bằng Healthy và log thử.</span></div>
</div>
<p>Trên kind, diễn tập với một tag không tồn tại:</p>
<pre><code class="language-bash"><span class="tok-comment"># trong ../labflow-deploy/envs/values-dev.yaml đổi tag thành "1.9-typo" rồi:</span>
git -C ../labflow-deploy commit -am "image 1.9-typo"
git -C ../labflow-deploy push
argocd app get capstone-dev --refresh
kubectl -n capstone-dev get job,pods
git -C ../labflow-deploy revert --no-edit HEAD
git -C ../labflow-deploy push
argocd app get capstone-dev --refresh
<span class="tok-comment"># chỉ khi thao tác cũ còn Running (kể cả đang chờ retry) và bản revert chưa được áp:</span>
argocd app terminate-op capstone-dev
argocd app wait capstone-dev --sync --health --timeout 600
argocd app history capstone-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau commit lỗi, Pod mới báo <code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code>, còn Pod <code>api</code> cũ vẫn <code>Running</code>; Job <code>smoke</code> không chạy <em>lần mới</em> (xem ghi chú ngay dưới). Sau revert, app về <code>Synced</code> và <code>Healthy</code>. <strong>Đạt khi:</strong> ảnh của <code>api</code> là <code>1.1</code> trở lại, và bạn ghi được: lần đó có phải dùng <code>terminate-op</code> không.</p></div>
<p><strong>Vẫn thấy <code>smoke</code> Completed? Đó là của lần trước.</strong> <code>BeforeHookCreation</code> chỉ xoá Job cũ khi <em>sắp tạo Job mới</em>. Lần đồng bộ <code>1.9-typo</code> không tới PostSync, nên Job và Pod <code>smoke</code> của lần 1.1 còn nguyên: <code>kubectl get job,pods</code> vẫn thấy chúng, và <code>kubectl logs job/smoke</code> vẫn in <code>3/3 passed</code>. Xem cột <code>AGE</code>: nếu Job <code>smoke</code> già hơn Pod đang lỗi kéo ảnh thì nó không nói gì về bản mới.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">lần 1.1</span><span class="lz-t">tạo Job smoke</span><span class="lz-d">Completed, log <code>3/3 passed</code>.</span></div>
<div class="lz-step"><span class="lz-k">lần 1.9-typo</span><span class="lz-t">dừng ở wave 0</span><span class="lz-d">Không tới PostSync nên không ai xoá hay tạo <code>smoke</code>. Log cũ còn đó.</span></div>
<div class="lz-step"><span class="lz-k">sau revert</span><span class="lz-t">tới PostSync</span><span class="lz-d">Xoá Job cũ, tạo Job mới. <code>AGE</code> trở lại rất nhỏ.</span></div>
</div>
<p><code>argocd app rollback capstone-dev ID</code> đưa về một mục trong lịch sử, nhưng bị từ chối khi tự đồng bộ đang bật. Phải tắt trước (<code>argocd app set capstone-dev --sync-policy none</code>), và Git vẫn ghi bản lỗi. Coi nó là phanh khẩn cấp, rồi vẫn revert trong Git.</p>

<h3>10. Cây chẩn đoán một lần đồng bộ</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Không dựng được manifest</span><span class="lz-v">Sai <code>path</code>, thiếu tệp values, lược đồ values từ chối. Chạy <code>01-dung-hai-che-do.mjs</code> hoặc <code>helm template</code> trên máy.</span></div>
<div class="lz-layer"><span class="lz-k">Đứng ở wave -2</span><span class="lz-v">Database hoặc PVC chưa khoẻ. <code>kubectl describe pvc</code>, <code>describe pod db-0</code>. Thiếu Secret cũng hiện ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Đứng ở migrate</span><span class="lz-v"><code>kubectl logs job/migrate</code>: SQL lỗi, sai mật khẩu, hay đợi database.</span></div>
<div class="lz-layer"><span class="lz-k">Đứng ở wave 0</span><span class="lz-v">Kéo ảnh, probe, thiếu tài nguyên (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>), hoặc Ingress không có địa chỉ.</span></div>
<div class="lz-layer"><span class="lz-k">Smoke thất bại</span><span class="lz-v">Bản mới đã nhận khách. Đọc log Job, quyết định revert ngay.</span></div>
</div>
<p><strong>Trước khi tin log của một Job, xem <code>AGE</code></strong> (<code>kubectl -n capstone-dev get job</code>). Lần đồng bộ dừng sớm thì <code>job/smoke</code>, có khi cả <code>job/migrate</code>, vẫn là Job của lần trước.</p>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">argocd-repo-server</div><div class="lz-nsub">Lấy commit, chạy helm template với values và parameters.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">argocd-application-controller</div><div class="lz-nsub">Xếp pha và đợt, áp từng đợt, chấm health.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API server và etcd</div><div class="lz-nsub">Nhận từng đối tượng, lưu lại. Trường bất biến bị từ chối ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">controller manager, scheduler</div><div class="lz-nsub">Tạo Pod cho Job, Deployment, StatefulSet; xếp vào node.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet, CoreDNS, kube-proxy</div><div class="lz-nsub">Chạy container; Job smoke tìm được <code>api</code>, <code>web</code> nhờ DNS và Service.</div></div></div>
</div>

<h3>12. Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Ai đó <code>kubectl set image</code> lúc nửa đêm?</strong> Dev có <code>selfHeal</code> nên bị đưa về theo Git. Prod đồng bộ tay thì chỉ hiện <code>OutOfSync</code>.</li>
<li><strong>Xoá nhầm <code>db.yaml</code> rồi merge, ở app có <code>prune</code>?</strong> Argo CD được phép xoá StatefulSet và Service <code>db</code> (bài chưa thử cảnh này trên cụm). PVC <code>pgdata-db-0</code> do StatefulSet tạo, không phải đối tượng chart khai, nên không nằm trong danh sách tỉa. Vẫn phải có sao lưu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">bài 5.4</a>).</li>
<li><strong>Cài lại sau khi xoá Application?</strong> Tuỳ bạn xoá kiểu nào (mục 4). Xoá bằng <code>kubectl delete -f app-dev.yaml</code> thì app vẫn đang chạy; áp lại tệp là Argo CD quản tiếp các đối tượng đó. Xoá kiểu cascade thì app mất nhưng ổ dữ liệu còn (<code>redisdata</code> nhờ <code>Delete=false</code>, <code>pgdata-db-0</code> vì do StatefulSet tạo). Ổ database còn giữ mật khẩu cũ, nên dùng lại đúng Secret cũ, như bài 11.2 đã cảnh báo.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Hook là mã tuỳ ý chạy trong cụm. Ai sửa được <code>templates/</code> có thể thêm một Job đọc <code>labflow-secret</code> rồi gửi ra ngoài; Argo CD sẽ chạy nó ngoan ngoãn. AppProject chặn được namespace và kho lạ, <em>không</em> chặn được một Job xấu trong đúng namespace. Phòng: bắt buộc người duyệt cho nhánh cấu hình, quy định người sở hữu cho <code>templates/</code> khắt khe hơn <code>envs/</code>, chặn đường ra mạng bằng <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>, và chỉ cho ảnh từ kho tin cậy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">bài 8.4</a>).</p>

<h3>13. cuongthai.com thì sao, và khi nào KHÔNG cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS 6 GB RAM, deploy bằng một script chạy tay: build ở máy nhà, VPS kéo ảnh và tráo, rồi smoke test.</p>
<table><thead><tr><th>Chuyện thật</th><th>Thiết kế của bài giúp gì</th><th>Không giúp gì</th></tr></thead><tbody>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, feed lỗi 500 vì schema đi sau ảnh</td><td>Migration có đợt riêng, xong mới tới app</td><td>Hai pipeline vẫn có thể giành nhau ghi tag vào Git</td></tr>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, backend khởi động lại vô tận, 502 khoảng bảy phút</td><td>Với <code>maxUnavailable: 0</code> và readiness đúng, Pod cũ được giữ; quay lui là một revert</td><td>Không biết ảnh hỏng trước khi chạy nó</td></tr>
<tr><td>02/07/2026: bản build dở thiếu route, trả 404</td><td>Job smoke bắt được route thiếu</td><td>Chỉ bắt route có trong danh sách</td></tr>
</tbody></table>
<p><strong>Khi nào chưa cần:</strong> một VPS, một người deploy, script đã có chốt và smoke test thì Compose đủ. Argo CD cần cụm Kubernetes và thêm nhiều thành phần phải nuôi. Ý đáng mượn ngay: thứ tự cố định (dữ liệu → migration → app → thử), tag ghim trong Git, quay lui bằng commit. Đáng dùng Argo CD khi đã có cụm, nhiều người cùng phát hành, nhiều môi trường.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Kho cấu hình tách khỏi kho mã. CI chạy <code>helm lint</code> và <code>helm template</code> cho <em>mọi</em> môi trường trước khi cho merge.</li>
<li>Dev tự đồng bộ; production đồng bộ tay hoặc có cửa duyệt, người bấm phải đọc diff.</li>
<li>Prod không đi theo đầu nhánh <code>main</code>: <code>targetRevision</code> ghim vào Git tag hoặc SHA (hoặc nhánh riêng), và chỉ nâng sau khi dev đã qua (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-4-moi-truong">bài 7.4</a>).</li>
<li>Migration phá huỷ dữ liệu đi quy trình riêng, có sao lưu, không đi chung một lần phát hành thường.</li>
<li>Cảnh báo khi app <code>OutOfSync</code> lâu, <code>Degraded</code>, hoặc đồng bộ thất bại.</li>
<li>Runbook (sổ tay xử lý) ghi: revert commit nào, khi nào được <code>terminate-op</code>, ai được tắt tự đồng bộ, cách bật lại.</li>
<li>Nội dung diễn tập sự cố làm tiếp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-4-tong-ket">bài 11.4</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: "Argo CD triển khai Helm chart thế nào? Có <code>helm list</code> được không?"</strong><br>Mẫu: Argo CD dựng chart bằng <code>helm template</code> rồi tự quản đối tượng, nên không có release của Helm. <em>Đào sâu:</em> "Vậy quay lui bằng gì?" Revert trong Git. <em>Lỗi hay gặp:</em> trả lời "<code>helm rollback</code>".</p>
<p><strong>1–2 năm: "Migration phải chạy trước app. Bạn làm sao?"</strong><br>Mẫu: Job trong pha Sync, sync wave sau database và trước Deployment, có hạn thời gian, SQL chạy lặp được. <em>Đào sâu:</em> "Vì sao không dùng PreSync?" Lần đầu database cũng do chart tạo, chưa tồn tại ở PreSync. Nếu database nằm ngoài chart thì PreSync hợp lý. <em>Lỗi hay gặp:</em> chép nguyên hook Helm mà không biết nó bị đổi pha.</p>
<p><strong>1–2 năm: "Đồng bộ đứng ở Progressing mãi, tìm ở đâu?"</strong><br>Mẫu: tìm đợt đang dừng, tìm đối tượng chưa khoẻ, rồi <code>describe</code> và log đúng đối tượng đó. <em>Đào sâu:</em> "Pod đều Running mà vẫn Progressing?" <code>Running</code> chưa phải <code>Ready</code>. Trước hết xem cột <code>READY</code> (<code>0/1</code> là chưa sẵn sàng), <code>kubectl describe pod</code> để thấy readiness probe (phép thử "nhận khách được chưa") có fail không, và <code>kubectl rollout status deployment/api</code> để biết đã đủ bản mới chưa. Những thứ đó ổn rồi mới nghĩ tới Ingress hoặc Service LoadBalancer chưa có địa chỉ. <em>Lỗi hay gặp:</em> bấm Sync lại nhiều lần.</p>
<p><strong>3+ năm: "Bản mới kèm đổi schema bị lỗi. Quay lui thế nào?"</strong><br>Mẫu: revert tag trong Git; giữ schema nếu đã làm kiểu mở rộng trước; nếu đã phá huỷ dữ liệu thì khôi phục hoặc viết migration tiến tới. <em>Đào sâu:</em> "Làm sao để lúc nào cũng revert được?" Tách phát hành schema khỏi phát hành mã, mỗi bước tương thích với bản liền trước. <em>Lỗi hay gặp:</em> nghĩ <code>git revert</code> đảo luôn database.</p>

<h3>Mã đầy đủ của các chương trình</h3>
<p><strong><code>chay/k8s-11-3-gitops/lib.mjs</code></strong></p>
<pre><code class="language-javascript">// Phần dùng chung: đường dẫn, helm template thật, đọc YAML.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const HERE = 'chay/k8s-11-3-gitops';
export const REPO = &#96;&#36;{HERE}/repo&#96;;
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};
export const helm = (...a) =&gt; execFileSync('helm', a, { encoding: 'utf8', env });
export const load = (file) =&gt; yaml.loadAll(fs.readFileSync(file, 'utf8')).filter(Boolean);

// Dựng chart đúng như Application khai: releaseName, valueFiles, parameters, namespace.
export function render(app, repo = REPO) {
  const h = app.spec.source.helm;
  const chart = &#96;&#36;{repo}/&#36;{app.spec.source.path}&#96;;
  const args = ['template', h.releaseName, chart, '-n', app.spec.destination.namespace];
  for (const f of h.valueFiles) args.push('-f', &#96;&#36;{chart}/&#36;{f}&#96;);
  for (const p of h.parameters ?? []) args.push('--set', &#96;&#36;{p.name}=&#36;{p.value}&#96;);
  return yaml.loadAll(helm(...args)).filter(Boolean);
}
export const appFile = (env) =&gt; load(&#96;&#36;{HERE}/argocd/app-&#36;{env}.yaml&#96;)[0];

export const id = (d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;;
export const note = (d, k) =&gt; d.metadata.annotations?.[k];
export const PHASES = ['PreSync', 'Sync', 'PostSync'];
export const phaseOf = (d) =&gt; note(d, 'argocd.argoproj.io/hook') ?? 'Sync';
export const waveOf = (d) =&gt; Number(note(d, 'argocd.argoproj.io/sync-wave') ?? 0);
export const byOrder = (a, b) =&gt;
  PHASES.indexOf(phaseOf(a)) - PHASES.indexOf(phaseOf(b)) || waveOf(a) - waveOf(b) || id(a).localeCompare(id(b));</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/00-dung-repo.mjs</code></strong></p>
<pre><code class="language-javascript">// 00 — dựng kho cấu hình: chép chart của bài 11.2, đè các tệp mới, gắn sync-wave.
import fs from 'node:fs';
import { HERE, REPO } from './lib.mjs';

const OLD = 'chay/k8s-11-2-helm-chart';
fs.rmSync(REPO, { recursive: true, force: true });
fs.cpSync(&#96;&#36;{OLD}/labflow&#96;, &#96;&#36;{REPO}/labflow&#96;, { recursive: true });
fs.cpSync(&#96;&#36;{OLD}/envs&#96;, &#96;&#36;{REPO}/envs&#96;, { recursive: true });
fs.cpSync(&#96;&#36;{HERE}/them&#96;, REPO, { recursive: true });

function edit(file, from, to) {
  const path = &#96;&#36;{REPO}/labflow/&#36;{file}&#96;;
  const text = fs.readFileSync(path, 'utf8');
  const n = text.split(from).length - 1;
  if (n === 0) throw new Error(&#96;không thấy chỗ cần sửa trong &#36;{file}&#96;);
  fs.writeFileSync(path, text.replaceAll(from, to));
  console.log(&#96;  sửa &#36;{file.padEnd(24)}&#36;{n} chỗ&#96;);
}

const labels = '  labels: {{- include "labflow.labels" . | nindent 4 }}&#92;n';
const wave = (n) =&gt; [
  '  {{- if .Values.gitops.enabled }}',
  '  annotations:',
  &#96;    argocd.argoproj.io/sync-wave: "&#36;{n}"&#96;,
  '  {{- end }}',
].join('&#92;n') + '&#92;n';

// PVC của Redis đã có khối annotations, nên chèn vào trong khối đó.
const keep = '    helm.sh/resource-policy: keep&#92;n';
edit('templates/redis.yaml', labels + '  annotations:&#92;n' + keep, 'PVC_MARK');
edit('templates/redis.yaml', labels, labels + wave(-2));
edit('templates/redis.yaml', 'PVC_MARK', labels + '  annotations:&#92;n' + keep + [
  '    {{- if .Values.gitops.enabled }}',
  '    argocd.argoproj.io/sync-wave: "-2"',
  '    argocd.argoproj.io/sync-options: Prune=false,Delete=false',
  '    {{- end }}',
].join('&#92;n') + '&#92;n');
edit('templates/db.yaml', labels, labels + wave(-2));
edit('templates/config.yaml', labels, labels + wave(-3));

edit('values.yaml', 'environment: dev&#92;n', 'environment: dev&#92;n&#92;ngitops:&#92;n  enabled: false&#92;n');
edit('values.schema.json', '"global": { "type": "object" },', [
  '"global": { "type": "object" },',
  '    "gitops": {',
  '      "type": "object",',
  '      "additionalProperties": false,',
  '      "properties": { "enabled": { "type": "boolean" } }',
  '    },',
].join('&#92;n'));

console.log('&#92;nTệp mới hoặc thay hẳn (từ them/):');
for (const f of fs.readdirSync(&#96;&#36;{HERE}/them&#96;, { recursive: true }).sort())
  if (fs.statSync(&#96;&#36;{HERE}/them/&#36;{f}&#96;).isFile()) console.log(&#96;  &#36;{f}&#96;);</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/01-dung-hai-che-do.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — helm lint + helm template thật; mỗi đối tượng rơi vào pha nào, đợt nào.
import fs from 'node:fs';
import { HERE, REPO, helm, load, render, appFile, id, note, phaseOf, waveOf, byOrder } from './lib.mjs';

for (const f of fs.readdirSync(&#96;&#36;{HERE}/argocd&#96;).sort())
  console.log(&#96;argocd/&#36;{f.padEnd(15)}&#36;{load(&#96;&#36;{HERE}/argocd/&#36;{f}&#96;).map(id).join(', ')}&#96;);

const lint = helm('lint', &#96;&#36;{REPO}/labflow&#96;);
console.log('&#92;n' + lint.trim().split('&#92;n').at(-1));

const docs = render(appFile('dev'));
console.log('&#92;ncapstone-dev (gitops.enabled=true):');
for (const d of [...docs].sort(byOrder))
  console.log(&#96;  &#36;{phaseOf(d).padEnd(9)}wave &#36;{String(waveOf(d)).padStart(2)}  &#36;{id(d)}&#96;);

const helmHooks = (list) =&gt; list.filter((d) =&gt; note(d, 'helm.sh/hook')).length;
const plain = render({ ...appFile('dev'), spec: { ...appFile('dev').spec, source: {
  ...appFile('dev').spec.source, helm: { ...appFile('dev').spec.source.helm, parameters: [] } } } });
console.log(&#96;&#92;nannotation helm.sh/hook: gitops bật = &#36;{helmHooks(docs)}, gitops tắt = &#36;{helmHooks(plain)}&#96;);
console.log(&#96;Job smoke khi gitops tắt: &#36;{plain.some((d) =&gt; id(d) === 'Job/smoke')}&#96;);
console.log(&#96;capstone-prod: &#36;{render(appFile('prod')).length} đối tượng&#96;);</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/02-hook-cu.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — chart NGUYÊN BẢN của bài 11.2: Argo CD sẽ đọc hook Helm thành gì?
import { helm, id, note } from './lib.mjs';
import yaml from 'js-yaml';

// Bảng ánh xạ theo trang Helm của Argo CD.
const MAP = { 'pre-install': 'PreSync', 'pre-upgrade': 'PreSync', 'post-install': 'PostSync', 'post-upgrade': 'PostSync' };
const docs = yaml.loadAll(helm('template', 'labflow', 'chay/k8s-11-2-helm-chart/labflow')).filter(Boolean);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/helm/&#92;n');
const phases = { PreSync: [], Sync: [], PostSync: [] };
for (const d of docs) {
  const hooks = note(d, 'helm.sh/hook')?.split(',');
  if (!hooks) { phases.Sync.push(id(d)); continue; }
  const to = [...new Set(hooks.map((h) =&gt; MAP[h.trim()]))].sort().reverse();
  console.log(&#96;&#36;{id(d).padEnd(26)}&#36;{hooks.join(',')}  -&gt;  &#36;{to.join(' + ')}&#96;);
  for (const p of to) phases[p].push(id(d));
}

console.log('&#92;nLần đồng bộ ĐẦU TIÊN (namespace trống):');
console.log(&#96;  PreSync chạy trước: &#36;{phases.PreSync.join(', ')}&#96;);
const needs = ['Service/db', 'StatefulSet/db'];
const missing = needs.filter((x) =&gt; !phases.PreSync.includes(x));
console.log(&#96;  Job/migrate đợi database, mà &#36;{missing.join(' và ')} nằm ở pha Sync&#96;);
console.log('  =&gt; PreSync không xong, pha Sync không bắt đầu');</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/03-mo-phong-dong-bo.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — chạy từng đợt trên bản dựng thật: áp, rồi chờ khoẻ mới sang đợt sau.
import { render, appFile, id, phaseOf, waveOf, byOrder } from './lib.mjs';

function sync(docs, fault = {}) {
  const have = new Set();
  const steps = [...new Set([...docs].sort(byOrder).map((d) =&gt; &#96;&#36;{phaseOf(d)} &#36;{waveOf(d)}&#96;))];
  for (const step of steps) {
    const batch = docs.filter((d) =&gt; &#96;&#36;{phaseOf(d)} &#36;{waveOf(d)}&#96; === step);
    for (const d of batch) have.add(id(d));
    const bad = [];
    for (const d of batch) {
      const claims = (d.spec?.template?.spec?.volumes ?? []).map((v) =&gt; v.persistentVolumeClaim?.claimName);
      // kind: StorageClass standard là WaitForFirstConsumer — PVC chỉ Bound khi đã có Pod dùng nó.
      if (d.kind === 'PersistentVolumeClaim' &amp;&amp;
          !docs.some((x) =&gt; have.has(id(x)) &amp;&amp; x.spec?.template?.spec?.volumes?.some(
            (v) =&gt; v.persistentVolumeClaim?.claimName === d.metadata.name)))
        bad.push(&#96;&#36;{id(d)} Pending: chưa có Pod nào dùng&#96;);
      if (claims.some((c) =&gt; c &amp;&amp; !have.has(&#96;PersistentVolumeClaim/&#36;{c}&#96;)))
        bad.push(&#96;&#36;{id(d)}: thiếu PVC&#96;);
      if (d.kind === 'Ingress' &amp;&amp; !fault.ingressHasAddress)
        bad.push(&#96;&#36;{id(d)} Progressing: status.loadBalancer.ingress trống&#96;);
      if (id(d) === 'Job/migrate' &amp;&amp; !have.has('StatefulSet/db')) bad.push('Job/migrate đợi database chưa được áp');
      if (id(d) === 'Job/migrate' &amp;&amp; fault.migrationFails) bad.push('Job/migrate thất bại');
      if (fault.badImage &amp;&amp; d.kind === 'Deployment' &amp;&amp; d.spec.template.spec.containers[0].image.startsWith('labflow-mini'))
        bad.push(&#96;&#36;{id(d)}: Pod mới không kéo được ảnh&#96;);
    }
    const label = step.replace(' ', ' wave ');
    console.log(&#96;  &#36;{label.padEnd(16)}áp &#36;{batch.length}  &#36;{bad.length ? 'DỪNG Ở ĐÂY' : 'khoẻ'}&#96;);
    if (bad.length) {
      for (const b of bad) console.log(&#96;      &#36;{b}&#96;);
      const left = docs.filter((d) =&gt; !have.has(id(d))).map(id);
      console.log(&#96;      chưa áp: &#36;{left.length} đối tượng; smoke chạy: &#36;{have.has('Job/smoke')}; api được áp: &#36;{have.has('Deployment/api')}&#96;);
      return;
    }
  }
  console.log('  =&gt; Synced + Healthy, smoke đã chạy');
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/ và operator-manual/health/');
const dev = render(appFile('dev'));

console.log('&#92;n[A] đúng như kho');
sync(dev);

console.log('&#92;n[B] PVC redisdata bị đẩy lên wave -3');
const b = structuredClone(dev);
b.find((d) =&gt; id(d) === 'PersistentVolumeClaim/redisdata').metadata.annotations['argocd.argoproj.io/sync-wave'] = '-3';
sync(b);

console.log('&#92;n[C] quên values-kind.yaml: Ingress bật, không ai ghi địa chỉ');
const app = appFile('dev');
app.spec.source.helm.valueFiles = ['../envs/values-dev.yaml'];
sync(render(app));

console.log('&#92;n[D] migration hỏng');
sync(dev, { migrationFails: true });

console.log('&#92;n[E] tag ảnh gõ sai');
sync(dev, { badImage: true });</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/04-cap-nhat-quay-lui.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — kho Git THẬT: phát hành, xem cái gì đổi, git revert, dựng lại bằng helm template thật.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { REPO, render, appFile, id } from './lib.mjs';

const tmp = 'tmp/kho-11-3';
const when = '2026-12-09T09:00:00+07:00';
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'labflow', GIT_AUTHOR_EMAIL: 'bot@labflow.test',
  GIT_COMMITTER_NAME: 'labflow', GIT_COMMITTER_EMAIL: 'bot@labflow.test',
  GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when,
};
const git = (...a) =&gt; execFileSync('git', ['-C', tmp, ...a], { encoding: 'utf8', env }).trimEnd();
const snapshot = () =&gt; new Map(render(appFile('dev'), tmp).map((d) =&gt; [id(d), JSON.stringify(d)]));
const changed = (a, b) =&gt; [...b.keys()].filter((k) =&gt; a.get(k) !== b.get(k));
function replace(file, from, to) {
  const text = fs.readFileSync(&#96;&#36;{tmp}/&#36;{file}&#96;, 'utf8');
  if (!text.includes(from)) throw new Error(&#96;không thấy "&#36;{from}" trong &#36;{file}&#96;);
  fs.writeFileSync(&#96;&#36;{tmp}/&#36;{file}&#96;, text.replace(from, to));
}

function release(message, edit) {
  const before = snapshot();
  edit();
  git('commit', '-q', '-am', message);
  const after = snapshot();
  console.log(&#96;&#92;ncommit "&#36;{message}"  &#36;{git('rev-parse', '--short', 'HEAD')}&#96;);
  console.log(&#96;  đối tượng đổi: &#36;{changed(before, after).join(', ')}&#96;);
  return after;
}

fs.rmSync(tmp, { recursive: true, force: true });
try {
  fs.cpSync(REPO, tmp, { recursive: true });
  git('init', '-q', '-b', 'main');
  git('add', '.');
  git('commit', '-q', '-m', 'labflow 1.0');
  const v1 = snapshot();
  console.log(&#96;commit "labflow 1.0"  &#36;{git('rev-parse', '--short', 'HEAD')}  (&#36;{v1.size} đối tượng)&#96;);

  release('image 1.1', () =&gt;
    replace('envs/values-dev.yaml', 'environment: dev&#92;n', 'environment: dev&#92;nimage:&#92;n  tag: "1.1"&#92;n'));
  release('poll every 1000 ms', () =&gt; replace('envs/values-dev.yaml', 'pollMs: "500"', 'pollMs: "1000"'));
  release('add column note', () =&gt;
    fs.appendFileSync(&#96;&#36;{tmp}/labflow/files/schema.sql&#96;, 'ALTER TABLE booking ADD COLUMN IF NOT EXISTS note text;&#92;n'));

  const image = (m) =&gt; JSON.parse(m.get('Deployment/api')).spec.template.spec.containers[0].image;
  const sql = () =&gt; fs.readFileSync(&#96;&#36;{tmp}/labflow/files/schema.sql&#96;, 'utf8');
  const report = () =&gt; {
    const now = snapshot();
    console.log(&#96;  image api: &#36;{image(now)}&#96;);
    console.log(&#96;  khác bản 1.0: &#36;{changed(v1, now).join(', ') || 'không đối tượng nào'}&#96;);
  };

  console.log('&#92;n[1] $ git revert --no-edit HEAD~2..HEAD   (chỉ hai commit mới nhất)');
  git('revert', '--no-edit', 'HEAD~2..HEAD');
  report();

  const bad = git('log', '--format=%h', '--grep=^image 1.1$');
  console.log(&#96;&#92;n[2] $ git revert --no-edit &#36;{bad}   (đúng commit đổi ảnh)&#96;);
  git('revert', '--no-edit', bad);
  report();

  console.log('&#92;n$ git log --oneline');
  console.log(git('log', '--oneline'));
  console.log(&#96;&#92;nschema.sql còn ALTER: &#36;{sql().includes('ALTER')}, có câu DROP: &#36;{sql().includes('DROP')}&#96;);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><strong><code>chay/k8s-11-3-gitops/05-smoke-that.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — chạy THẬT tệp smoke.mjs của chart, đúng câu lệnh trong Job, vào app của bài 11.1.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import { REPO } from './lib.mjs';

const script = fs.readFileSync(&#96;&#36;{REPO}/labflow/files/smoke.mjs&#96;, 'utf8');
const app = 'chay/k8s-11-1-chuyen-doi/app/server.mjs';
const children = [];
const listen = (port, onData) =&gt; new Promise((ok, fail) =&gt; {
  const s = net.createServer((c) =&gt; { c.on('error', () =&gt; {}); if (onData) c.on('data', () =&gt; c.write(onData)); });
  s.once('error', fail);
  s.listen(port, '127.0.0.1', () =&gt; ok(s));
});
const start = (role, port) =&gt; new Promise((ok, fail) =&gt; {
  const p = spawn(process.execPath, [app, role], {
    env: { PORT: String(port), REDIS_HOST: '127.0.0.1', REDIS_PORT: '19902', DB_HOST: '127.0.0.1', DB_PORT: '19903' },
  });
  children.push(p);
  p.stdout.once('data', ok);
  p.once('exit', (code) =&gt; fail(new Error(&#96;&#36;{role} thoát sớm, mã &#36;{code}&#96;)));
});
const smoke = (urls) =&gt; new Promise((ok) =&gt; {
  const p = spawn(process.execPath, ['--input-type=module', '-e', script], { env: { SMOKE_URLS: urls.join(' ') } });
  let out = '';
  p.stdout.on('data', (d) =&gt; { out += d; });
  p.stderr.on('data', (d) =&gt; { out += d; });
  p.on('close', (code) =&gt; ok(&#96;&#36;{out.trim()}&#92;nmã thoát &#36;{code}&#96;));
});

const timer = setTimeout(() =&gt; { children.forEach((c) =&gt; c.kill('SIGKILL')); process.exit(2); }, 15000);
const base = ['http://127.0.0.1:19900/healthz', 'http://127.0.0.1:19900/readyz', 'http://127.0.0.1:19901/readyz'];
let redis, db;
try {
  redis = await listen(19902, '+PONG&#92;r&#92;n'); // Redis giả
  db = await listen(19903);                 // cổng database giả
  await start('api', 19900);
  await start('web', 19901);
  console.log('[1] mọi thứ đang chạy');
  console.log(await smoke(base));
  console.log('&#92;n[2] thêm một đường dẫn mà bản này không có');
  console.log(await smoke([...base, 'http://127.0.0.1:19900/rooms']));
  console.log('&#92;n[3] Redis tắt');
  await new Promise((r) =&gt; redis.close(r));
  console.log(await smoke(base));
} finally {
  clearTimeout(timer);
  children.forEach((c) =&gt; c.kill('SIGTERM'));
  redis?.close();
  db?.close();
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>00-dung-repo.mjs</code> rồi <code>01-dung-hai-che-do.mjs</code>. Chỉ ra đợt nào chứa database và đợt nào chứa <code>api</code>.</li>
<li>Trong <code>them/labflow/templates/migrate.yaml</code> đổi <code>sync-wave: "-1"</code> thành <code>"-3"</code>. Đoán trước, chạy lại <code>00</code> rồi <code>03-mo-phong-dong-bo.mjs</code>. Xong trả về <code>"-1"</code> và chạy lại <code>00</code>.</li>
<li>Trong <code>argocd/app-dev.yaml</code> xoá dòng <code>values-kind.yaml</code>, chạy <code>03</code>. Giải thích vì sao smoke không chạy dù <code>api</code> đã được áp. Trả dòng đó lại.</li>
<li>Trong <code>05-smoke-that.mjs</code> đổi <code>/rooms</code> thành <code>/bookings</code> rồi chạy. App <em>có</em> đường dẫn này, sao vẫn 404?</li>
<li>Dự án cuối khoá: có cụm thì làm mục 7, 8, 9 và nộp <code>git log</code> của kho <code>labflow-deploy</code> có đủ commit phát hành, commit lỗi, commit revert.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2, khối [A] dừng ở <code>Sync wave -3</code> với dòng <code>Job/migrate đợi database chưa được áp</code>; bước 3, khối [A] dừng ở <code>Sync wave 0</code> vì <code>Ingress/labflow</code>; bước 4 in <code>FAIL 404</code> và bạn nói được: mã chỉ nhận <code>POST /bookings</code>, còn smoke gọi <code>GET</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">config repo (kho cấu hình)</span><span class="v">Kho Git chứa chart và values mà Argo CD đọc.</span></div>
<div class="kv"><span class="k">release name (tên bản cài)</span><span class="v">Tên chart dùng khi dựng; khai trong Application.</span></div>
<div class="kv"><span class="k">PreSync / Sync / PostSync (trước / trong / sau đồng bộ)</span><span class="v">Ba pha của một lần đồng bộ.</span></div>
<div class="kv"><span class="k">sync wave (đợt đồng bộ)</span><span class="v">Số thứ tự trong một pha.</span></div>
<div class="kv"><span class="k">health (độ khoẻ)</span><span class="v">Điều kiện theo loại đối tượng để đợt sau được đi.</span></div>
<div class="kv"><span class="k">smoke test (thử khói)</span><span class="v">Phép thử ngắn sau triển khai.</span></div>
<div class="kv"><span class="k">idempotent (chạy lặp được)</span><span class="v">Chạy nhiều lần cho cùng kết quả.</span></div>
<div class="kv"><span class="k">terminate-op (dừng thao tác)</span><span class="v">Dừng một lần đồng bộ đang chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Argo CD dựng chart bằng <code>helm template</code>, nên cập nhật là commit và quay lui là revert.</li>
<li>Hook Helm bị đổi sang pha của Argo CD; <code>post-install,pre-upgrade</code> rơi vào cả PreSync lẫn PostSync.</li>
<li>Thứ tự an toàn của LabFlow: cấu hình → dữ liệu → migration → app → smoke.</li>
<li>Đợt sau chờ đợt trước khoẻ, nên PVC lẻ loi hay Ingress không địa chỉ làm đồng bộ đứng im.</li>
<li>Smoke hỏng không tự quay lui; người phải quyết định.</li>
<li>Revert đưa YAML về cũ, không đưa dữ liệu về cũ.</li>
</ul>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/helm/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Helm</span><span class="lc-sub">valueFiles, releaseName, parameters và bảng đổi hook Helm.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Sync Phases and Waves</span><span class="lc-sub">Thứ tự pha, đợt, và chính sách xoá hook.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/health/" target="_blank" rel="noopener">
  <span class="lc-ico">💚</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Resource Health</span><span class="lc-sub">"Khoẻ" nghĩa là gì với Deployment, PVC, Ingress.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/sync-options/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Sync Options</span><span class="lc-sub">Prune=false, Delete=false và các tuỳ chọn khác.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — Operate, break, fix — and the checklist|||11.4 — Vận hành, phá, sửa — và checklist",
      slug: "k8s-11-4-tong-ket",
      type: "LESSON",
      isFreePreview: true,
      description: "Diễn tập sáu sự cố trên LabFlow (Pod chết, bản lỗi, Redis tắt, mất bảng, drain node, sửa tay dưới GitOps), soát và vá chart bằng chương trình, checklist cả khoá và bảo vệ dự án.",
      content: `${SL('k8s-11-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Capstone</span>
<h2>A system is trustworthy only after you have broken it yourself and brought it back</h2>
<p class="lead">LabFlow now runs on the cluster through Helm and Argo CD. This last capstone lesson asks: when something dies, what happens, who notices, how do you fix it, and what is still missing. Afterwards you can run an incident drill, audit the whole system with a runnable checklist, and defend the project against "why" questions.</p>
<p>It builds on the app from <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">lesson 11.1</a>, the chart from <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-2-helm-chart">lesson 11.2</a> and the config repository from <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">lesson 11.3</a>. You need Node 22.18 or later, <code>npm install js-yaml@4</code>, <code>helm</code> and <code>kubectl</code>. The numbered programs run <em>without a cluster</em>. The real drills need the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Printed results come from the authoring machine (macOS arm64, Node 26.8.1, Helm 3.19.0, kubectl 1.34.1). Program messages are in Vietnamese; each one is explained next to it.</p>
<p>From the project folder, run <code>node chay/k8s-11-3-gitops/00-dung-repo.mjs</code> once to create <code>chay/k8s-11-3-gitops/repo/</code>. Every program here reads the chart there. Full code is in "📦 Lesson files".</p>

<h3>1. What an incident drill is</h3>
<p><strong>Analogy:</strong> every building has fire extinguishers. Only a fire drill tells you whether they still work, whether the emergency door is locked, and who calls the fire brigade. An <strong>incident drill</strong> (often called a <em>game day</em>) is the same: you break something on purpose, while you are calm, in a place that is allowed to break.</p>
<p>What separates it from breaking things for fun: before you break anything you <em>write down your prediction</em>. A correct prediction means you understand the system. A wrong one means you found a hole before your users did.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · hypothesis</span><span class="lz-t">"If X dies, then Y"</span><span class="lz-d">One concrete, checkable sentence. Record the normal state too, for comparison.</span></div>
<div class="lz-step"><span class="lz-k">2 · abort condition</span><span class="lz-t">when to give up</span><span class="lz-d">How long, or what loss, makes you stop and recover.</span></div>
<div class="lz-step"><span class="lz-k">3 · inject</span><span class="lz-t">one fault at a time</span><span class="lz-d">With two faults stacked you cannot tell which caused the symptom.</span></div>
<div class="lz-step"><span class="lz-k">4 · observe</span><span class="lz-t">what users see</span><span class="lz-d">Look from the caller's side first, at Pods second.</span></div>
<div class="lz-step"><span class="lz-k">5 · recover, verify</span><span class="lz-t">prove it is over</span><span class="lz-d">"I ran the command again" is not the same as done.</span></div>
<div class="lz-step"><span class="lz-k">6 · record</span><span class="lz-t">what to fix</span><span class="lz-d">With an owner's name. Then back to step 1 for the next fault.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging Methodically 11.3 — the small postmortem</a>: a postmortem (the write-up after an incident) holds a timeline, repeated "why" questions, action items, and no blaming of people. This lesson applies the same spirit to incidents <em>you cause yourself</em>.</p></div>
<p>Running a game day for a whole team will be covered in <a href="/courses/incident-response/learn?lessonSlug=ir-11-4-game-day">Incident Response 11.4</a>. Chaos engineering (deliberately injecting faults to test resilience) at large scale will be covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Operating Large-Scale Systems 11.1</a>.</p>

<h3>2. Where you are in the cluster</h3>
<p>Each drill hits a different place. Knowing the place tells you where to look.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd (command door + state ledger)</div><div class="lz-nsub">Every command that breaks or fixes goes here first.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">controller manager (the reconcilers)</div><div class="lz-nsub">Drills 1 and 2: replace Pods, step through the rollout, update EndpointSlices (the Pod addresses behind a Service).</div></div></div>
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">scheduler (the seat assigner)</div><div class="lz-nsub">Drill 5: looks for a node for <code>db-0</code> and finds none.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (the shift manager on each node)</div><div class="lz-nsub">Runs probes, restarts dead containers, counts back-off (the growing wait between restarts).</div></div></div>
<div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy and CNI (node networking)</div><div class="lz-nsub">Drill 3: send callers only to ready Pods. The CNI (network plugin) is where NetworkPolicy is enforced.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS (the in-cluster phone book)</div><div class="lz-nsub">Turns <code>api</code>, <code>db</code>, <code>redis</code> into addresses. This lesson does not break it.</div></div></div>
</div>

<h3>3. A separate practice ground, and four safety rules</h3>
<p>Do not break <code>capstone-dev</code> yet. Argo CD has <code>selfHeal</code> (repair manual changes) on there, so your fault may be erased before you see it. Create a namespace (a separate compartment) called <code>drill</code> and install the chart with Helm:</p>
<pre><code class="language-bash">kubectl config current-context
docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.0 --name labflow

kubectl create namespace drill
kubectl -n drill create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
helm install labflow chay/k8s-11-3-gitops/repo/labflow -n drill --set ingress.enabled=false --wait --timeout 5m
kubectl -n drill get deploy,statefulset,job,pvc</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the context is <code>kind-labflow</code>; the four Deployments <code>api</code>, <code>web</code>, <code>worker</code>, <code>redis</code> and the StatefulSet <code>db</code> have all replicas; Job <code>migrate</code> completed; two PVCs (disk claims) are <code>Bound</code>. <strong>Done when:</strong> api shows READY 2/2 and Job migrate 1/1.</p></div>
<table><thead><tr><th>Rule</th><th>Why</th></tr></thead><tbody>
<tr><td>Read the context before every session</td><td>The same delete command on the wrong cluster is a real incident.</td></tr>
<tr><td>Always type <code>-n drill</code></td><td>Keeps the blast radius (what can be harmed) inside one namespace. Drain is the exception: it touches a whole node, see section 8.</td></tr>
<tr><td>Fake data only</td><td>Drill 4 really drops a table.</td></tr>
<tr><td>Know the way back before breaking</td><td>If you cannot write the recovery command, do not inject the fault.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing you are on the practice cluster.</strong> <code>kubectl</code> remembers the last context. After working with a company cluster, your terminal still points at it. Run <code>kubectl config current-context</code> at the start, and add <code>--context kind-labflow</code> if your machine knows several clusters.</p></div>

<h3>4. The drill sheet and a "fake user"</h3>
<p>You need someone outside calling continuously, to learn what <em>users</em> see. <code>theo-doi.mjs</code> calls one URL every second and prints only when the result changes. Do not use <code>port-forward</code> for this: it attaches to exactly one Pod, so killing that Pod breaks the tunnel and you think the whole service died.</p>
<p>Before taking them into the cluster, try the lesson's two tools on your machine:</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/06-thu-dung-cu.mjs</code></pre>
<div class="out">lần 1: 200
  ... 3 lần liên tiếp 200
lần 4: 503
  ... 2 lần liên tiếp 503
lần 6: 200
  ... 3 lần liên tiếp 200
127.0.0.1:19920 OPEN
127.0.0.1:19921 ECONNREFUSED</div>
<p>The first six lines are the fake user ("lần" = attempt, "lần liên tiếp" = times in a row): three 200s, two 503s, then 200 again. The last two lines are <code>thu-cong.mjs</code>: a port with a listener is <code>OPEN</code>, one without gives <code>ECONNREFUSED</code> (connection refused). Now run the fake user <em>inside</em> the cluster, in its own window:</p>
<pre><code class="language-bash">kubectl -n drill run drill-probe --image=labflow-mini:1.0 --labels=app=drill-probe --restart=Never --command -- node --input-type=module -e "$(cat chay/k8s-11-4-tong-ket/theo-doi.mjs)"
kubectl -n drill logs -f drill-probe</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pod <code>drill-probe</code> is Running; its log has one timestamped line with status 200 and then silence, because nothing changes. <strong>Done when:</strong> you see <code>lần 1: 200</code> (or an early error that turns into 200). Write that down as the normal state.</p></div>

<h3>5. Rehearse on your machine, no cluster needed</h3>
<div class="callout ok"><p><strong>Before you read on:</strong> this section gives away the result of drill 3. Write your hypothesis down now: "with Redis off, what do users see, what happens to the api Pods, are they restarted?".</p></div>
<p>Program 03 runs the <em>real</em> api app from lesson 11.1 as two processes. Redis and the database are fake ports. The Kubernetes part is a simulation: a "kubelet" asks <code>/readyz</code> using numbers read from the chart, and a "Service" sends callers only to ready copies. Each round adds 5 <em>virtual</em> seconds.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/03-dien-tap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
đọc từ chart: replicas=2 period=5s failureThreshold=3 maxSurge=1 maxUnavailable=0

[A] giết api-1 (SIGKILL), kubelet chưa kịp biết
t= 5s trước khi phá              sẵn sàng=[api-1 api-2] khách: 4×200
t= 5s vừa giết api-1             sẵn sàng=[api-1 api-2] khách: 2×200, 2×mất kết nối
t= 5s danh sách đã cập nhật      sẵn sàng=[api-2] khách: 4×200
t=10s api-1 được chạy lại        sẵn sàng=[api-1 api-2] khách: 4×200

[B] bản mới cấu hình sai: REDIS_PORT=abc
api-moi thoát mã 1: FATAL REDIS_PORT="abc" is not a number
maxUnavailable=0: Pod mới chưa sẵn sàng thì không được bớt Pod cũ
t=15s rollout đứng lại           sẵn sàng=[api-1 api-2] khách: 4×200

[C] Redis tắt
t=20s Redis tắt, lượt hỏi 1      sẵn sàng=[api-1 api-2] khách: 4×503
t=25s Redis tắt, lượt hỏi 2      sẵn sàng=[api-1 api-2] khách: 4×503
t=30s Redis tắt, lượt hỏi 3      sẵn sàng=[] khách: 4×không có Pod nhận
liveness (/healthz) của api-1, api-2: 200, 200
t=35s Redis bật lại              sẵn sàng=[api-1 api-2] khách: 4×200</div>
<p>("sẵn sàng" = ready, "khách" = callers, "mất kết nối" = connection lost, "không có Pod nhận" = no Pod to take the request.) Read the three parts:</p>
<ul>
<li><strong>[A]</strong> Kill one copy and there is a gap before the list is updated, so callers hit the dead copy. Once updated, the other copy takes everything. The simulation does <em>not</em> measure how long that gap is on a real cluster.</li>
<li><strong>[B]</strong> The new copy exits at once with code 1. Because <code>maxUnavailable=0</code>, no old copy is removed and callers keep getting 200.</li>
<li><strong>[C]</strong> With Redis off, <em>both</em> copies fail readiness ("are you ready for customers?"). After three rounds nobody takes requests. Liveness ("are you still alive?") stays 200, so nothing is restarted.</li>
</ul>
<p>The simulation leaves out inter-node networking, back-off, container start time and everything about etcd. Probe rules: <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>.</p>

<h3>6. Drills 1, 2, 3: dead Pod, bad release, dead dependency</h3>
<p><strong>Drill 1.</strong> Hypothesis: "delete one api Pod, the Deployment replaces it, users barely notice".</p>
<pre><code class="language-bash">kubectl -n drill delete "$(kubectl -n drill get pod -l app=api -o name | head -n 1)"
kubectl -n drill get pods -l app=api -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one Pod goes Terminating, a Pod with a different name appears and reaches READY 1/1. The fake user window may print nothing, or a short run of errors; record what you actually see. <strong>Done when:</strong> Deployment <code>api</code> is back to 2/2 without any repair command from you.</p></div>
<p><strong>Why deleting a Pod can still drop requests, and how to fix it.</strong> When a Pod is deleted, two things start <em>at the same time</em> and do not wait for each other:</p>
<table><thead><tr><th>Track 1: remove the address</th><th>Track 2: stop the container</th></tr></thead><tbody>
<tr><td>The Pod is marked as terminating in the EndpointSlice</td><td>The kubelet runs <code>preStop</code> (if any)</td></tr>
<tr><td>kube-proxy on each node (and the Ingress controller) gradually updates its own list</td><td>The kubelet sends SIGTERM to the app</td></tr>
<tr><td>Until that finishes, new connections are still sent to this Pod</td><td>This lesson's app calls <code>server.close()</code> at once: the port closes and late connections are refused</td></tr>
</tbody></table>
<p>The fix is to make track 2 <em>wait a few seconds</em> so that track 1 can finish. First way, no code change: add <code>preStop</code> to the Deployment (the <code>sleep</code> command exists in the app's Alpine image).</p>
<pre><code class="language-yaml">spec:
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          lifecycle:
            preStop:
              exec:
                command: ["sleep", "5"]</code></pre>
<p>Second way: the app itself delays closing the port after SIGTERM and keeps serving while it waits. Open <code>chay/k8s-11-1-chuyen-doi/app/server.mjs</code> and <strong>replace</strong> the existing <code>process.on('SIGTERM', …)</code> handler at the end of <code>server.mjs</code> (the api/web branch) with this snippet; <strong>do not paste it in addition</strong>. Leave the worker's handler higher up as it is.</p>
<pre><code class="language-javascript"><span class="tok-comment">// REPLACE the old SIGTERM handler of the api/web branch, do not add a second one</span>
process.on('SIGTERM', () => {
  console.log(&#96;&#36;{role}: SIGTERM, closing&#96;);
  <span class="tok-comment">// keep accepting connections for 5 more seconds, then close the port</span>
  setTimeout(() => server.close(() => process.exit(0)), 5000);
});</code></pre>
<div class="callout warn"><p><strong>Why pasting it in addition does nothing:</strong> <code>process.on</code> only <em>adds</em> a listener (a function registered for the signal); it does not replace the old one. When SIGTERM arrives, both handlers run: the old one calls <code>server.close()</code> at once, so the port still closes immediately, and the process exits before the 5-second wait is over.</p></div>
<p>After the code change, the Pods are still running the old image. Rebuild the image with a <strong>new tag</strong> (<code>1.1</code> here), load it into kind with <code>kind load</code>, then make the Pods run again from that image:</p>
<pre><code class="language-bash">docker build -t labflow-mini:1.1 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.1 --name labflow
helm upgrade labflow chay/k8s-11-3-gitops/repo/labflow -n drill --reuse-values --set image.tag=1.1 --wait --timeout 5m
kubectl -n drill rollout status deploy/api
kubectl -n drill rollout status deploy/web</code></pre>
<p>Changing the tag changes the Pod template, so <code>api</code>, <code>web</code> and <code>worker</code> (which share this image) get new Pods. If you rebuild over <code>1.0</code> instead, the Pod template does not change, <code>helm upgrade</code> replaces no Pod and the running Pods still have the old code. This rollout stops the <em>old</em> Pods, which do not wait yet; to test the fix, let the command above finish and then repeat drill 1.</p>
<ul>
<li>Either one is enough. The wait is counted <em>inside</em> <code>terminationGracePeriodSeconds</code> (default 30 seconds): after waiting 5 seconds about 25 remain to finish requests in flight. A container still running at the deadline gets SIGKILL.</li>
<li>The number 5 is an example, not a guarantee. Watch your fake user and adjust. <code>web</code> needs the same treatment.</li>
<li>This only helps with planned shutdowns (Pod deletion, rollout, drain). A crash, running out of memory or a dead node gives no graceful SIGTERM; callers must be able to retry.</li>
</ul>
<p>Neither way is already in place in this lesson, and neither was run on a cluster. In real GitOps you send the change through Git: for <code>preStop</code> you edit <code>templates/</code>; for the second way you change the code, build an image with a new tag and update <code>image.tag</code> in the values file.</p>
<p><strong>Drill 2.</strong> Hypothesis: "ship a bad setting, the rollout (the replacement of Pods) stalls, the old version keeps serving".</p>
<pre><code class="language-bash">kubectl -n drill set env deploy/api REDIS_PORT=abc
kubectl -n drill rollout status deploy/api --timeout=60s
kubectl -n drill get pods -l app=api
kubectl -n drill logs TEN_POD_MOI --previous
kubectl -n drill rollout undo deploy/api
kubectl -n drill rollout status deploy/api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first <code>rollout status</code> times out with an error; two old Pods are READY 1/1 and one new Pod goes Error then CrashLoopBackOff (dies, restarts, waits longer each time); its log has a <code>FATAL REDIS_PORT</code> line. Replace <code>TEN_POD_MOI</code> with the failing Pod's name. <strong>Done when:</strong> the fake user never changes state during all this, and after <code>undo</code> the rollout reports success.</p></div>
<p>Kubernetes <em>does not roll back by itself</em>. After <code>progressDeadlineSeconds</code> (default 600 seconds) it only marks the rollout as failed. Under GitOps you roll back with <code>git revert</code>, as in <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">lesson 11.3</a>.</p>
<p><strong>Drill 3.</strong> A common naive hypothesis is "turn Redis off and only booking breaks". The simulation in section 5 already showed otherwise. Take the hypothesis you wrote at the start of section 5, compare, then check on a real cluster.</p>
<pre><code class="language-bash">kubectl -n drill scale deploy/redis --replicas=0
kubectl -n drill get pods -l app=api -w
kubectl -n drill get endpointslices -l kubernetes.io/service-name=api -o yaml
kubectl -n drill logs deploy/worker --tail=5
kubectl -n drill scale deploy/redis --replicas=1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> both api Pods stay Running but READY becomes 0/1 and RESTARTS does not grow; in the EndpointSlice the addresses have <code>ready: false</code>; the worker log repeats <code>redis unavailable</code>; the fake user switches from 200 to errors. <strong>Done when:</strong> after the last command api returns to 1/1 and the fake user prints 200 again without anyone restarting api.</p></div>
<p><strong>Design lesson:</strong> api readiness checks both Redis and the database. When one shared dependency fails, <em>every</em> copy leaves the line at once, and adding replicas does not help. Even a feature that needs no Redis (say, listing rooms) goes down with it. A common fix: readiness asks only for what you <em>cannot do anything without</em>; if another dependency fails, only that route returns 503.</p>

<h3>7. Drill 4: lost data — what Kubernetes cannot save</h3>
<p>A PVC keeps data when a Pod dies. It cannot keep data through a <code>DROP TABLE</code>: that is a perfectly valid write. Only a backup stored <em>outside</em> that disk can save you. The mini app never writes to the table, so insert rows with <code>psql</code>. On Windows use WSL, because PowerShell redirection can corrupt a binary file.</p>
<pre><code class="language-bash">kubectl -n drill exec db-0 -- psql -U app -d app -c "INSERT INTO booking(room) VALUES ('A1'),('B2'),('C3');"
kubectl -n drill exec db-0 -- psql -U app -d app -tAc "SELECT count(*) FROM booking;"
kubectl -n drill exec db-0 -- pg_dump -U app -d app -Fc > labflow.dump

kubectl -n drill exec db-0 -- psql -U app -d app -c "DROP TABLE booking;"
kubectl -n drill get pods -l app=api

kubectl -n drill exec -i db-0 -- pg_restore -U app -d app --clean --if-exists < labflow.dump
kubectl -n drill exec db-0 -- psql -U app -d app -tAc "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>labflow.dump</code> on your machine is not empty; after the drop, api Pods are <em>still</em> READY 1/1 and the fake user still gets 200; after the restore, the count equals the number before the drop. <strong>Done when:</strong> the two counts match.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "every light is green, so the data is fine".</strong> This app's <code>/readyz</code> only tries to <em>open a TCP connection</em> to the database. With the table gone the probe still passes, and so does the smoke test from lesson 11.3. To catch it, a check must read what users actually need. And a dump you never restored is not yet a backup.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">Deploy to a VPS 15.3 — rollback and a backup that has been restored</a>: a backup must be test-restored. On a cluster the principle is unchanged.</p></div>
<p>Backing up both objects and volumes with Velero belongs to <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">lesson 5.4</a>.</p>

<h3>8. Drills 5 and 6: losing a node, and a manual fix at midnight</h3>
<p><strong>Drill 5.</strong> <code>drain</code> evicts all Pods from a node for maintenance. Hypothesis: "db-0 moves to another node and carries on". This command touches <em>every namespace</em> with Pods on that node, so do it only on a practice cluster. <code>drain</code> also refuses to delete "orphan" Pods (managed by no controller, like <code>drill-probe</code>), so delete the fake user first and recreate it afterwards with the command in section 4.</p>
<pre><code class="language-bash">kubectl -n drill delete pod drill-probe --ignore-not-found
NODE="$(kubectl -n drill get pod db-0 -o jsonpath='{.spec.nodeName}')"
kubectl drain "$NODE" --ignore-daemonsets
kubectl -n drill get pod db-0 -o wide
kubectl -n drill describe pod db-0
kubectl uncordon "$NODE"
kubectl -n drill get pod db-0 -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the new <code>db-0</code> is Pending; the Events in <code>describe</code> say no node fits and mention the disk being tied to another node (volume node affinity). If <code>drain</code> refuses because some Pods use <code>emptyDir</code> (temporary folder), read which Pods they are before adding <code>--delete-emptydir-data</code>; their temporary data is lost. <strong>Done when:</strong> after <code>uncordon</code> (reopening the node), <code>db-0</code> is Running and the row count is unchanged.</p></div>
<p>Why: kind's default StorageClass puts the volume on one node's disk (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>). The Pod can travel, the disk cannot. <code>redis</code> uses a disk too: if it sits on the same node, it goes Pending as well. In the cloud, network disks can usually be reattached to another node but are often limited to one zone; read your provider's StorageClass documentation.</p>
<p><strong>What if a node dies suddenly?</strong> Replacement is not immediate. By default Pods get a toleration (permission to stay) with <code>tolerationSeconds=300</code> for a not-ready or unreachable node, so eviction happens about 5 minutes after detection. A StatefulSet such as <code>db</code> is even more careful: while it is unsure the old Pod has stopped, the cluster does not create a second one with the same name. A PodDisruptionBudget (PDB) only holds back planned evictions, it cannot stop a node from burning (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>).</p>
<p><strong>Drill 6</strong> uses <code>capstone-dev</code> from lesson 11.3: play the on-call person fixing things by hand at midnight.</p>
<pre><code class="language-bash">kubectl -n capstone-dev scale deploy/redis --replicas=0
kubectl -n capstone-dev get deploy redis -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> desired replicas drop to 0 and Argo CD brings them back to 1 because <code>selfHeal</code> is on. <strong>Done when:</strong> Deployment <code>redis</code> returns to 1/1 without you changing anything.</p></div>
<p>One mechanism, two sides: it erases a mistyped command, and it also erases an emergency hand patch. Your runbook (handling guide) must say: under GitOps, fix by commit; if you must edit by hand, turn auto-sync off first and remember to turn it back on.</p>

<h3>9. When you are lost, what to look at first</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">What do users see?</span><span class="lz-d">Fake user, error code, since when.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">What just changed?</span><span class="lz-d"><code>rollout history</code>, <code>helm history</code>, <code>git log</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">What state are Pods in?</span><span class="lz-d">STATUS, READY, RESTARTS.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">What does the cluster say?</span><span class="lz-d"><code>describe</code>, events, <code>logs --previous</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Stop the bleeding first</span><span class="lz-d">Roll back if the latest change is the suspect. Find the root cause later.</span></div>
</div>
<table><thead><tr><th>You see</th><th>Think of</th><th>First command</th></tr></thead><tbody>
<tr><td>Pending</td><td>not enough resources, disk pinned to a node, node cordoned (closed to new Pods)</td><td><code>describe pod</code></td></tr>
<tr><td>ImagePullBackOff</td><td>wrong name or tag, forgotten <code>kind load</code>, no pull permission</td><td><code>describe pod</code></td></tr>
<tr><td>CrashLoopBackOff</td><td>app exits, bad config, OOMKilled (killed for exceeding the memory limit)</td><td><code>logs --previous</code></td></tr>
<tr><td>Running but 0/1</td><td>readiness failing, often a dependency</td><td><code>describe pod</code>, then call the dependency</td></tr>
<tr><td>All green, users still fail</td><td>shallow probe, Ingress, DNS, NetworkPolicy</td><td>call from inside the cluster, hop by hop</td></tr>
</tbody></table>
<p>The full tree is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>.</p>

<h3>10. Audit the whole project with a program</h3>
<p>Drills find faults by breaking. A checklist audit finds them by reading. Program 01 renders the chart with a real <code>helm template</code> using the prod values, then applies rules <em>written for this lesson</em> (not an official tool).</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/01-soat-chart.mjs</code></pre>
<div class="out">soát bản dựng của chart 11.3 với values-prod.yaml (luật tự viết)
                      api     web     worker  db      redis   
tag ảnh cụ thể        đạt     đạt     đạt     đạt     đạt     
request + trần RAM    đạt     đạt     đạt     đạt     đạt     
readinessProbe        đạt     đạt     —       đạt     đạt     
4 trường restricted   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
không gắn token API   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
từ 2 bản trở lên      đạt     đạt     THIẾU   THIẾU   THIẾU   
có PDB                đạt     THIẾU   —       —       —       
NetworkPolicy chọn    THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
đạt    không có Secret nằm trong bản dựng
THIẾU  có việc sao lưu định kỳ (CronJob)
=&gt; 20 ô THIẾU</div>
<p>("đạt" = pass, "THIẾU" = missing. Rows: specific image tag; request + memory limit; readinessProbe; the 4 restricted fields; no API token mounted; at least 2 replicas; has a PDB; selected by a NetworkPolicy; then: no Secret inside the render; a scheduled backup CronJob exists.) The chart survived three lessons and still has 20 gaps. That is normal: "it runs" and "it can be operated" are different milestones. Not every cell must pass. A single <code>db</code> replica can be acceptable for a course project, as long as you can <em>say out loud</em> that it is a single point of failure and that you have backups.</p>

<h3>11. Fix, then audit again</h3>
<p>Folder <code>va/</code> ("patch") holds fixes for the three Deployments using the Node image, a PDB for <code>web</code>, and the NetworkPolicies. Program 02 lays them over the render with a real <code>kubectl kustomize</code>.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/02-va-roi-soat.mjs</code></pre>
<div class="out">netpol.yaml          NetworkPolicy/db NetworkPolicy/redis NetworkPolicy/api NetworkPolicy/web NetworkPolicy/worker
netpol-ingress.yaml  NetworkPolicy/tu-ingress-controller
pdb-web.yaml         PodDisruptionBudget/web

kubectl kustomize ra 23 đối tượng. Soát lại:
                      api     web     worker  db      redis   
tag ảnh cụ thể        đạt     đạt     đạt     đạt     đạt     
request + trần RAM    đạt     đạt     đạt     đạt     đạt     
readinessProbe        đạt     đạt     —       đạt     đạt     
4 trường restricted   đạt     đạt     đạt     THIẾU   THIẾU   
không gắn token API   đạt     đạt     đạt     THIẾU   THIẾU   
từ 2 bản trở lên      đạt     đạt     THIẾU   THIẾU   THIẾU   
có PDB                đạt     đạt     —       —       —       
NetworkPolicy chọn    đạt     đạt     đạt     đạt     đạt     
đạt    không có Secret nằm trong bản dựng
THIẾU  có việc sao lưu định kỳ (CronJob)
đạt    Ingress controller được mở cửa
=&gt; 8 ô THIẾU</div>
<p>From 20 down to 8. The remaining eight are <em>recorded debt</em> (the last line, "Ingress controller được mở cửa", means the Ingress controller is let in):</p>
<ul>
<li><code>db</code> and <code>redis</code> are not hardened: their official images have their own startup steps, and tightening them untested can easily stop the database from starting. Do it separately and test separately.</li>
<li><code>worker</code>, <code>db</code>, <code>redis</code> have one replica: adding database replicas is not a matter of changing a number (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>).</li>
<li>No scheduled backup yet: you only dumped by hand in section 7. A backup must leave the cluster.</li>
</ul>
<p>Jobs <code>migrate</code> and <code>smoke</code> are not audited either: the rules only look at Deployments and StatefulSets. Write that down, so the number 8 does not reassure you too much.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on <code>runAsNonRoot</code> without <code>runAsUser</code>.</strong> The Dockerfile from lesson 11.1 says <code>USER node</code>, which is a <em>name</em>. The kubelet cannot tell whether a name means root, so it refuses to start the container with "image has non-numeric user". The patch states <code>runAsUser: 1000</code> (the number of the <code>node</code> user in the official Node image). Details in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">lesson 8.3</a>.</p></div>
<p>In real GitOps these lines belong in the chart's <code>templates/</code> and go through Git. The hand patch below is only for practice in <code>drill</code>.</p>

<h3>12. Network fences: block the right things, not the wrong ones</h3>
<p><strong>Analogy:</strong> staff-only doors in a restaurant open only to people with business there. A NetworkPolicy (rules allowing connections between Pods) is the same. Program 04 reads <code>va/netpol.yaml</code> and draws who can reach whom.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/04-ma-tran-mang.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels

từ &#92; tới  api     web     db      redis   
api       CHẶN    CHẶN    cho     cho     
worker    CHẶN    CHẶN    CHẶN    cho     
web       CHẶN    CHẶN    CHẶN    CHẶN    
migrate   CHẶN    CHẶN    cho     CHẶN    
smoke     cho     cho     CHẶN    CHẶN    
pod lạ    CHẶN    CHẶN    CHẶN    CHẶN    

đường CẦN mà bị chặn: không
đường THỪA còn mở:    không</div>
<p>("cho" = allowed, "CHẶN" = blocked, "pod lạ" = stranger Pod; the last two lines list needed paths that are blocked and unneeded paths still open.) Now try forgetting the inspector, the smoke test:</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/04-ma-tran-mang.mjs smoke</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels

(thử: bỏ "smoke" khỏi mọi luật)

từ &#92; tới  api     web     db      redis   
api       CHẶN    CHẶN    cho     cho     
worker    CHẶN    CHẶN    CHẶN    cho     
web       CHẶN    CHẶN    CHẶN    CHẶN    
migrate   CHẶN    CHẶN    cho     CHẶN    
smoke     CHẶN    CHẶN    CHẶN    CHẶN    
pod lạ    CHẶN    CHẶN    CHẶN    CHẶN    

đường CẦN mà bị chặn: smoke → api, smoke → web
đường THỪA còn mở:    không</div>
<p>Tightening security without re-running your checks creates an incident: at the next sync, the PostSync Job (run after sync) cannot reach <code>api</code> and the sync is recorded as failed. The table leaves out <code>drill-probe</code>, which is opened only for practice; remove that line for real environments.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — locking the front door too.</strong> Once a policy selects a Pod, every source not listed is blocked, including the Ingress controller (the receiver of outside traffic). That is why <code>va/netpol-ingress.yaml</code> opens the <code>traefik</code> namespace. It is an <em>assumption</em> of this lesson: check which namespace your controller lives in and edit it.</p></div>
<p>A "cannot get in" test means something only if you know it <em>could get in before</em>. So the block below runs the same <code>nghich</code> ("mischief") Pod twice: first without the fence (the control), then with it.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. control: db-0 must be 1/1, remove an old fence if any, the stranger Pod must get in</span>
kubectl -n drill get pod db-0
kubectl -n drill delete -f chay/k8s-11-4-tong-ket/va/netpol.yaml --ignore-not-found
kubectl -n drill run nghich --image=labflow-mini:1.0 --labels=app=nghich --restart=Never --env=HOST=db --env=PORT=5432 --command -- node --input-type=module -e "$(cat chay/k8s-11-4-tong-ket/thu-cong.mjs)"
kubectl -n drill wait --for=jsonpath='{.status.phase}'=Succeeded pod/nghich --timeout=60s
kubectl -n drill logs nghich
kubectl -n drill delete pod nghich

<span class="tok-comment"># 2. build the fence and patch</span>
kubectl -n drill apply -f chay/k8s-11-4-tong-ket/va/netpol.yaml -f chay/k8s-11-4-tong-ket/va/pdb-web.yaml
for n in api web worker; do kubectl -n drill patch deploy "$n" --patch-file "chay/k8s-11-4-tong-ket/va/an-toan-$n.yaml"; done
for n in api web worker; do kubectl -n drill rollout status "deploy/$n"; done

<span class="tok-comment"># 3. try again with the very same Pod</span>
kubectl -n drill run nghich --image=labflow-mini:1.0 --labels=app=nghich --restart=Never --env=HOST=db --env=PORT=5432 --command -- node --input-type=module -e "$(cat chay/k8s-11-4-tong-ket/thu-cong.mjs)"
kubectl -n drill wait --for=jsonpath='{.status.phase}'=Succeeded pod/nghich --timeout=60s
kubectl -n drill logs nghich
kubectl -n drill get pods -l app=api
kubectl -n drill delete pod nghich</code></pre>
<p>If you deleted <code>drill-probe</code> in drill 5, recreate it before running this block.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>db-0</code> is READY 1/1; the first try prints <code>db:5432 OPEN</code>; the rollout succeeds for the three patched Deployments; the second try prints <code>db:5432 BLOCKED</code>; the fake user still gets (or returns to) 200. kind enforces NetworkPolicy from v0.24.0; older clusters accept the YAML but block nothing. <strong>Done when:</strong> you get <code>OPEN</code> before the fence and exactly <code>db:5432 BLOCKED</code> after it, while <code>db-0</code> stays 1/1 and <code>api</code> stays READY 1/1.</p></div>
<table><thead><tr><th>Log of <code>nghich</code> with the fence up</th><th>What it means</th></tr></thead><tbody>
<tr><td><code>db:5432 BLOCKED</code></td><td>Packets are silently dropped. Together with the earlier <code>OPEN</code>, this proves the fence works.</td></tr>
<tr><td><code>db:5432 OPEN</code></td><td>The fence blocks nothing: not applied, labels do not match, or the CNI does not enforce NetworkPolicy.</td></tr>
<tr><td><code>db:5432 ENOTFOUND</code></td><td>The name did not resolve: a mistyped HOST, or <code>db</code> (a headless Service) has no ready Pod. Nothing was tested.</td></tr>
<tr><td><code>db:5432 ECONNREFUSED</code></td><td>It got there but nobody listens on that port. On kind this proves nothing about the fence.</td></tr>
</tbody></table>
<p>When you finish, clean up with <code>kubectl delete namespace drill</code>. It also deletes the PVCs and practice data, so re-read your context before typing.</p>

<h3>13. The whole-course checklist</h3>
<p>Each row is a question answered with evidence. No evidence counts as "not yet".</p>
<table><thead><tr><th>Chapter</th><th>Question</th><th>Evidence</th></tr></thead><tbody>
<tr><td>0 · cluster</td><td>Which cluster am I on?</td><td><code>kubectl config current-context</code>, <code>kubectl get nodes</code></td></tr>
<tr><td>1 · Pods, manifests</td><td>Does everything running have a file in Git?</td><td>Argo CD <code>Synced</code> (what is in Git matches the cluster) <em>and</em> <code>kubectl get all,cm,secret,pvc,ingress -n &lt;ns&gt;</code> compared with Git / the Application resource tree</td></tr>
<tr><td>2 · Deployments</td><td>Can I return to the previous version?</td><td>drill 2 has been done</td></tr>
<tr><td>3 · networking</td><td>Does each Service have Pod addresses? TLS at the outer door?</td><td><code>get endpointslices</code>, <code>get ingress</code></td></tr>
<tr><td>4 · configuration</td><td>Any password in Git or in an image?</td><td>repository scan; Secrets created outside Git or encrypted</td></tr>
<tr><td>5 · data</td><td>When was the last test restore?</td><td>date, row counts before and after</td></tr>
<tr><td>6 · health</td><td>Are probes, requests/limits, HPA and PDB right?</td><td>program 01 (readiness, requests/memory limit, PDB); liveness: read the manifest; HPA: <code>kubectl get hpa</code> (the TARGETS column must not be <code>&lt;unknown&gt;</code>); <code>kubectl get pdb</code></td></tr>
<tr><td>7 · delivery</td><td>How does a commit reach the cluster, and who approves?</td><td>Application history and <code>git log</code></td></tr>
<tr><td>8 · security</td><td>Can a stranger Pod reach the database? What may the app do with the API?</td><td>section 12; <code>kubectl auth can-i --list --as=system:serviceaccount:drill:default -n drill</code></td></tr>
<tr><td>9 · observability</td><td>Who knows before users complain? Is there a runbook?</td><td>an alert that has fired in a test; the runbook file</td></tr>
<tr><td>10 · operations</td><td>Is the cluster still supported? What does it cost per month?</td><td><code>kubectl version</code> against the releases page; a cost sheet</td></tr>
</tbody></table>
<p><strong>Row 1: <code>Synced</code> is not enough.</strong> <code>Synced</code> only compares the objects the Application manages: it proves that what is in Git matches the cluster. A Pod, Secret or Deployment someone created by hand outside Git still leaves the app <code>Synced</code>. And Argo CD does not look at the <code>drill</code> namespace at all. To find <em>extra</em> things you must list and compare. Anything that is not in Git needs an explanation: Pods produced by a Deployment, the <code>kube-root-ca.crt</code> ConfigMap created by the cluster, PVCs created by a StatefulSet, the <code>labflow-secret</code> Secret you made by hand on purpose, and in <code>drill</code> the <code>sh.helm.release.*</code> Secret written by Helm. Note that <code>get all</code> does not cover every kind; name NetworkPolicy, PDB or Role separately.</p>
<p><strong>Row 6: program 01 does not check everything.</strong> It does not check liveness (in the chart only <code>api</code> has it), and it says nothing when an HPA is missing; it only reads <code>minReplicas</code> to count replicas. The chart's HPA is on only with the prod values, so in <code>drill</code> the <code>get hpa</code> command lists nothing.</p>
<p>For row 10 the authoring machine is an example: its <code>kubectl</code> is 1.34.1, while on 06/12/2026 (6 December 2026) the project maintained only 1.37, 1.36 and 1.35. Old tools do not warn you. Each minor version is patched for about a year, so upgrading belongs on a calendar.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">data</span><span class="lz-v">Backup off the cluster, test-restored. Lose this layer and the ones above mean nothing.</span></div>
<div class="lz-layer"><span class="lz-k">way back</span><span class="lz-v">Rehearsed rollback; backward-compatible migrations.</span></div>
<div class="lz-layer"><span class="lz-k">visibility</span><span class="lz-v">Smoke tests, alerts, logs good enough to know what broke.</span></div>
<div class="lz-layer"><span class="lz-k">fault tolerance</span><span class="lz-v">Replicas, probes, PDB, resource limits.</span></div>
<div class="lz-layer"><span class="lz-k">fences</span><span class="lz-v">RBAC, Pod Security, NetworkPolicy.</span></div>
</div>
<p>Short on time? Work from the top down. That order is this lesson's advice, not anyone's standard.</p>

<h3>14. Real incidents: what the mechanisms block, and what they do not</h3>
<table><thead><tr><th>What happened</th><th>Kubernetes helps</th><th>Kubernetes does NOT help</th></tr></thead><tbody>
<tr><td>cuongthai.com, 18 August 2026: image built from the wrong Dockerfile, backend restarted forever, API returned 502 for about seven minutes</td><td>RollingUpdate + readiness keep the old version serving (drill 2)</td><td>it cannot know the image is wrong before you ship it</td></tr>
<tr><td>2 July 2026: half-built release missing a route, returning 404</td><td>Argo CD runs a smoke-test Job after every sync</td><td>a <code>/healthz</code> probe stays green; the smoke test must list the right route</td></tr>
<tr><td>3 July 2026: two deploys raced, schema lagged behind the new image, error 500</td><td>one source of truth in Git, ordered sync</td><td>a backward-incompatible migration still breaks</td></tr>
<tr><td>18 August 2026: disk filled up mid-deploy</td><td>kubelet cleans up and evicts Pods when a node disk runs low</td><td>it adds no disk; builds are still better off the node</td></tr>
<tr><td>10 October 2026: tests used the real R2 key, junk landed in the production bucket</td><td>separate Secrets per namespace</td><td>if someone pastes the prod key into dev, the cluster cannot tell</td></tr>
</tbody></table>
<p><strong>Datadog, 8 March 2023</strong> (their official blog): a systemd security update applied itself to many virtual machines; when the operating system's network service restarted, it removed routes managed by the Cilium CNI, cutting nodes off in several regions. Checklist lesson: automatic updates of the <em>node operating system</em> are also a change and should roll out in waves.</p>
<p><strong>Reddit, 14 March 2023</strong> ("Pi-Day", listed at k8s.af): down for hours after upgrading a cluster from 1.23 to 1.24, because network configuration selected nodes by a label that no longer existed in the new version. Lesson: rehearse <em>upgrades</em> too, on a cluster that resembles the real one.</p>
<p><strong>The attacker's view.</strong> A drill is the moment to play them. Having taken over a web Pod, what would they try? Call <code>db</code> and <code>redis</code> directly (section 12 blocks it), read the ServiceAccount (Pod identity) token to question the API server (not mounting it blocks this), drop a malicious file into the container (<code>readOnlyRootFilesystem</code> makes it harder). The <code>labflow.dump</code> file on your laptop is the whole database too: keep it out of Git and delete it after the drill.</p>
<p><strong>What if…?</strong> The only on-call person is asleep? Alerts need a second person. GitHub is unreachable? Argo CD cannot read new changes; running apps keep running, but fixing by commit is temporarily gone, so the runbook needs a fallback. A Secret is deleted? Running Pods do not die at once, but new Pods that read variables from it will not start.</p>

<h3>15. For cuongthai.com: drilling on a single VPS</h3>
<p>cuongthai.com runs Docker Compose on one VPS. <strong>You do not need Kubernetes to drill.</strong> On a copy at home (not production), stop Redis with <code>docker compose stop redis</code> and see what the API returns; create a temporary database and restore a backup into it; try shipping a deliberately broken image and see whether the smoke test blocks it.</p>
<table><thead><tr><th>Done by hand today</th><th>Matching K8s mechanism</th></tr></thead><tbody>
<tr><td>swap the container, watch whether it lives</td><td>RollingUpdate + readiness</td></tr>
<tr><td>deploy script run by hand, fixed order</td><td>Argo CD + sync waves</td></tr>
<tr><td>smoke test after deploy</td><td>PostSync Job</td></tr>
<tr><td>weekly disk cleanup cron</td><td>kubelet cleans images; logs and volumes are still yours</td></tr>
<tr><td>restart on crash</td><td>kubelet + Deployment (Compose also has <code>restart</code>)</td></tr>
</tbody></table>
<p>A cluster becomes worthwhile when you need several machines, several people shipping, or a dead machine must not mean a dead service. If one VPS carries the load and a few minutes of interruption are acceptable, Compose plus the habit of drilling is still a good choice. Costs are compared in <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">lesson 10.2</a>.</p>

<h3>16. Defending the project</h3>
<p>Turn every drill into a record. Program 05 points at empty fields. The sample <code>so-dien-tap.json</code> is an example for you to replace with your own observations.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/05-cham-bien-ban.mjs</code></pre>
<div class="out">đủ     Tắt Redis
THIẾU  Xoá nhầm bảng booking: kiem_khoi_phuc, nguoi_lam
1/2 biên bản đủ</div>
<p>("đủ" = complete, "biên bản" = records; the keys mean: verification of recovery, and owner.) The program exits with code 1 while any record is incomplete, so it can plug into CI (automatic checks on every push). It checks only that fields are <em>filled in</em>, not that they are right.</p>
<table><thead><tr><th>Criterion (total 10)</th><th>Points</th></tr></thead><tbody>
<tr><td>The whole app reaches the cluster from Git, matching the files in the repository</td><td>2</td></tr>
<tr><td>At least four drills with a hypothesis and real observations</td><td>2</td></tr>
<tr><td>A successful test restore, with row counts before and after</td><td>2</td></tr>
<tr><td>Checklist: fewer gaps, and every remaining gap has a reason</td><td>2</td></tr>
<tr><td>You can answer "why" and "when is Kubernetes not needed"</td><td>2</td></tr>
</tbody></table>
<p>Ask a teammate or an AI assistant to play the examination panel with these: What is the single point of failure? If the database is lost at 2 a.m., how much data can you lose at most? Why does readiness check those things? What did you predict wrongly? What did you deliberately leave undone? "I predicted this wrong, and here is how I fixed it" is usually more convincing than an all-green table.</p>
<p>If your project is not LabFlow (clinic, shop, e-learning, IoT), keep the frame: rename services in the network rules and the audit, then rewrite the six hypotheses. After the capstone, <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">chapter 12</a> is the extension, and the <a href="/roadmap/kubernetes">Kubernetes roadmap</a> helps you pick the next step.</p>

<h3>How companies do it</h3>
<ul>
<li>Drills are scheduled, have a leader, and the affected teams are told. They usually start in staging (a production-like environment) and reach production only once there is a way to stop.</li>
<li>Runbooks live in Git next to the manifests and are reviewed like code. Alerts link straight to the matching section.</li>
<li>Developers usually have read-only access to production. Changes go through pull requests and GitOps; emergency access is logged.</li>
<li>Cluster upgrades are scheduled, tried in lower environments first, with the removed-API notes read.</li>
<li>After an incident there is a blameless write-up, and every action has an owner and a date.</li>
<li>As an intern: never inject faults into a company cluster on your own. Ask to join a drill as the note taker.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "A Pod is in CrashLoopBackOff, what do you do?"</strong><br>Sample: check <code>describe</code> for the exit code and events, read <code>logs --previous</code>, ask what changed, and if it is a new release roll back first.<br><em>Follow-up:</em> why <code>--previous</code>? The current container may have just started; the last words are in the previous run.<br><em>Common mistake:</em> "delete the Pod so it restarts". The new one fails the same way.</p>
<p><strong>2 (1–2 years). "How do you deploy without downtime on K8s?"</strong><br>Sample: RollingUpdate with a suitable <code>maxUnavailable</code>, correct readiness, graceful shutdown on SIGTERM, expand-then-contract migrations, smoke test and a way back.<br><em>Follow-up:</em> why can requests still drop with readiness in place? Removing the Pod from the list and sending SIGTERM happen in parallel, so an app that closes its port at once refuses late connections. Fix: a <code>preStop</code> that waits a few seconds (or the app delays closing after SIGTERM); that time is inside <code>terminationGracePeriodSeconds</code> (default 30 seconds). See section 6.<br><em>Common mistake:</em> saying only "K8s handles it".</p>
<p><strong>3 (1–2 years). "One dependency died, why did the whole service disappear?"</strong><br>Sample: readiness checks a shared dependency, so all copies leave the Service together.<br><em>Follow-up:</em> why is putting dependencies in liveness even worse? The cluster would restart a healthy app over and over, all copies at once.<br><em>Common mistake:</em> "add replicas".</p>
<p><strong>4 (3+ years). "How do you prove the system can recover?"</strong><br>Sample: timed drills that measure how much data is lost (RPO, recovery point) and how long it takes (RTO, recovery time), including losing the whole cluster.<br><em>Follow-up:</em> why is GitOps not enough? Git rebuilds objects, not data, and not Secrets created outside Git.<br><em>Common mistake:</em> "we have backups" that were never restored.</p>

<h3>📦 Lesson files: copy to your machine</h3>
<p>Put them under <code>chay/k8s-11-4-tong-ket/</code>. <code>an-toan-web.yaml</code> and <code>an-toan-worker.yaml</code> are identical to the api file except for the name; create them with this after saving the api file:</p>
<pre><code class="language-bash">cd chay/k8s-11-4-tong-ket/va
for n in web worker; do sed "s/name: api/name: $n/" an-toan-api.yaml > an-toan-$n.yaml; done
cd ../../..</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/lib.mjs</code></strong></p>
<pre><code class="language-javascript">// Shared part: render lesson 11.3's real chart with helm, read YAML.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const HERE = 'chay/k8s-11-4-tong-ket';
export const REPO = 'chay/k8s-11-3-gitops/repo';
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};
const run = (cmd, ...a) =&gt; execFileSync(cmd, a, { encoding: 'utf8', env });
export const parse = (text) =&gt; yaml.loadAll(text).filter(Boolean);
export const load = (file) =&gt; parse(fs.readFileSync(file, 'utf8'));
export const renderText = (valuesFile) =&gt; run('helm', 'template', 'labflow', &#96;&#36;{REPO}/labflow&#96;,
  ...(valuesFile ? ['-f', &#96;&#36;{REPO}/envs/&#36;{valuesFile}&#96;] : []));
export const kustomize = (dir) =&gt; run('kubectl', 'kustomize', dir);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/soat.mjs</code></strong></p>
<pre><code class="language-javascript">// Checklist auditor: rules WRITTEN FOR THIS LESSON, reading manifests. Not a Kubernetes tool.
const WORKLOADS = ['Deployment', 'StatefulSet'];
const ORDER = ['api', 'web', 'worker', 'db', 'redis'];
const has = (obj, sel) =&gt; Object.entries(sel ?? {}).every(([k, v]) =&gt; obj?.[k] === v);

export function soat(docs) {
  const kind = (k) =&gt; docs.filter((d) =&gt; d.kind === k);
  const works = docs.filter((d) =&gt; WORKLOADS.includes(d.kind))
    .sort((a, b) =&gt; ORDER.indexOf(a.metadata.name) - ORDER.indexOf(b.metadata.name));
  const policies = kind('NetworkPolicy');
  const labels = (w) =&gt; w.spec.template.metadata.labels;
  const pod = (w) =&gt; w.spec.template.spec;
  const all = (w, test) =&gt; pod(w).containers.every(test);
  const replicas = (w) =&gt; kind('HorizontalPodAutoscaler')
    .find((h) =&gt; h.spec.scaleTargetRef.name === w.metadata.name)?.spec.minReplicas ?? w.spec.replicas ?? 1;
  const serves = (w) =&gt; kind('Service').some((s) =&gt; has(labels(w), s.spec.selector));

  const rules = [
    ['tag ảnh cụ thể', (w) =&gt; all(w, (c) =&gt; /:[^/]+$/.test(c.image) &amp;&amp; !c.image.endsWith(':latest'))],
    ['request + trần RAM', (w) =&gt; all(w, (c) =&gt; c.resources?.requests?.cpu &amp;&amp; c.resources?.requests?.memory &amp;&amp; c.resources?.limits?.memory)],
    ['readinessProbe', (w) =&gt; (serves(w) ? all(w, (c) =&gt; !!c.readinessProbe) : null)],
    ['4 trường restricted', (w) =&gt; all(w, (c) =&gt; {
      const s = c.securityContext ?? {}, p = pod(w).securityContext ?? {};
      return (s.runAsNonRoot ?? p.runAsNonRoot) === true &amp;&amp; s.allowPrivilegeEscalation === false
        &amp;&amp; !!s.capabilities?.drop?.includes('ALL') &amp;&amp; !!(s.seccompProfile ?? p.seccompProfile);
    })],
    ['không gắn token API', (w) =&gt; pod(w).automountServiceAccountToken === false],
    ['từ 2 bản trở lên', (w) =&gt; replicas(w) &gt;= 2],
    ['có PDB', (w) =&gt; (replicas(w) &gt;= 2 ? kind('PodDisruptionBudget').some((p) =&gt; has(labels(w), p.spec.selector.matchLabels)) : null)],
    ['NetworkPolicy chọn', (w) =&gt; policies.some((p) =&gt; has(labels(w), p.spec.podSelector.matchLabels))],
  ];

  const col = (s) =&gt; String(s).padEnd(8);
  const lines = [&#96;&#36;{''.padEnd(22)}&#36;{works.map((w) =&gt; col(w.metadata.name)).join('')}&#96;];
  let missing = 0;
  for (const [name, test] of rules) {
    const cells = works.map((w) =&gt; {
      const r = test(w);
      if (r === null) return col('—');
      if (!r) missing++;
      return col(r ? 'đạt' : 'THIẾU');
    });
    lines.push(&#96;&#36;{name.padEnd(22)}&#36;{cells.join('')}&#96;);
  }

  const whole = [
    ['không có Secret nằm trong bản dựng', kind('Secret').length === 0],
    ['có việc sao lưu định kỳ (CronJob)', kind('CronJob').length &gt; 0],
  ];
  if (kind('Ingress').length &amp;&amp; policies.length) {
    whole.push(['Ingress controller được mở cửa', policies.some((p) =&gt; p.spec.ingress?.some((r) =&gt; r.from?.some((f) =&gt; f.namespaceSelector)))]);
  }
  for (const [name, ok] of whole) {
    if (!ok) missing++;
    lines.push(&#96;&#36;{ok ? 'đạt  ' : 'THIẾU'}  &#36;{name}&#96;);
  }
  lines.push(&#96;=&gt; &#36;{missing} ô THIẾU&#96;);
  return lines.join('&#92;n');
}</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/01-soat-chart.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — render the REAL chart (helm template, prod values) and audit it with the rules in soat.mjs.
import { renderText, parse } from './lib.mjs';
import { soat } from './soat.mjs';

const values = process.argv[2] ?? 'values-prod.yaml';
console.log(&#96;soát bản dựng của chart 11.3 với &#36;{values} (luật tự viết)&#96;);
console.log(soat(parse(renderText(values))));</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - render.yaml
  - netpol.yaml
  - netpol-ingress.yaml
  - pdb-web.yaml
patches:
  - path: an-toan-api.yaml
  - path: an-toan-web.yaml
  - path: an-toan-worker.yaml</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/an-toan-api.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  template:
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: api
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/netpol.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db
spec:
  podSelector:
    matchLabels: { app: db }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
        - podSelector: { matchLabels: { batch.kubernetes.io/job-name: migrate } }
      ports: [{ port: 5432 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
spec:
  podSelector:
    matchLabels: { app: redis }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
        - podSelector: { matchLabels: { app: worker } }
      ports: [{ port: 6379 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { batch.kubernetes.io/job-name: smoke } }
        - podSelector: { matchLabels: { app: drill-probe } }
      ports: [{ port: 3000 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web
spec:
  podSelector:
    matchLabels: { app: web }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { batch.kubernetes.io/job-name: smoke } }
        - podSelector: { matchLabels: { app: drill-probe } }
      ports: [{ port: 3000 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker
spec:
  podSelector:
    matchLabels: { app: worker }
  policyTypes: ["Ingress"]
  ingress: []</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/netpol-ingress.yaml</code></strong></p>
<pre><code class="language-yaml"># Only needed with Ingress on. Assumes the controller lives in a namespace called traefik.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: tu-ingress-controller
spec:
  podSelector:
    matchExpressions:
      - { key: app, operator: In, values: ["api", "web"] }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: traefik }
      ports: [{ port: 3000 }]</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/pdb-web.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: web }</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/02-va-roi-soat.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — lay the patches over the render with a REAL kubectl kustomize, then audit again.
import fs from 'node:fs';
import { HERE, renderText, kustomize, parse, load } from './lib.mjs';
import { soat } from './soat.mjs';

fs.writeFileSync(&#96;&#36;{HERE}/va/render.yaml&#96;, renderText('values-prod.yaml'));
const docs = parse(kustomize(&#96;&#36;{HERE}/va&#96;));
for (const f of ['netpol.yaml', 'netpol-ingress.yaml', 'pdb-web.yaml']) {
  console.log(&#96;&#36;{f.padEnd(20)} &#36;{load(&#96;&#36;{HERE}/va/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(' ')}&#96;);
}
console.log(&#96;&#92;nkubectl kustomize ra &#36;{docs.length} đối tượng. Soát lại:&#96;);
console.log(soat(docs));</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/03-dien-tap.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — drill without a cluster: the REAL api of lesson 11.1 + a SIMULATED "Service" that sends callers only to ready Pods.
import { spawn } from 'node:child_process';
import net from 'node:net';
import { renderText, parse } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/');
const dep = parse(renderText()).find((d) =&gt; d.kind === 'Deployment' &amp;&amp; d.metadata.name === 'api');
const probe = dep.spec.template.spec.containers[0].readinessProbe;
const period = probe.periodSeconds ?? 10;
const failAt = probe.failureThreshold ?? 3;
const okAt = probe.successThreshold ?? 1;
const { maxSurge, maxUnavailable } = dep.spec.strategy.rollingUpdate;
console.log(&#96;đọc từ chart: replicas=&#36;{dep.spec.replicas} period=&#36;{period}s failureThreshold=&#36;{failAt} maxSurge=&#36;{maxSurge} maxUnavailable=&#36;{maxUnavailable}&#96;);

const APP = 'chay/k8s-11-1-chuyen-doi/app/server.mjs';
const REDIS = 19912, DB = 19913;
const children = [], logs = {};
const fake = (port, reply) =&gt; new Promise((ok, fail) =&gt; {
  const s = net.createServer((c) =&gt; { c.on('error', () =&gt; {}); if (reply) c.on('data', () =&gt; c.write(reply)); });
  s.once('error', fail);
  s.listen(port, '127.0.0.1', () =&gt; ok(s));
});
const startPod = (name, port, extra = {}) =&gt; new Promise((ok) =&gt; {
  const p = spawn(process.execPath, [APP, 'api'], {
    env: { PORT: String(port), REDIS_HOST: '127.0.0.1', REDIS_PORT: String(REDIS), DB_HOST: '127.0.0.1', DB_PORT: String(DB), ...extra },
  });
  children.push(p);
  const pod = { name, port, ready: true, fails: 0, oks: 0, proc: p };
  logs[name] = '';
  p.stderr.on('data', (d) =&gt; { logs[name] += d; });
  p.stdout.once('data', () =&gt; ok(pod));
  p.once('close', (code) =&gt; { pod.exit = code; ok(pod); });
});
const get = async (port, path) =&gt; {
  try {
    return (await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, { signal: AbortSignal.timeout(2000) })).status;
  } catch {
    return 'mất kết nối';
  }
};

let pods = [], t = 0, turn = 0;
// kubelet: one readiness round for each Pod
async function kubelet() {
  for (const p of pods) {
    const ok = (await get(p.port, '/readyz')) === 200;
    p.oks = ok ? p.oks + 1 : 0;
    p.fails = ok ? 0 : p.fails + 1;
    if (p.fails &gt;= failAt) p.ready = false;
    if (p.oks &gt;= okAt) p.ready = true;
  }
}
// callers: 4 requests, round-robin over the Pods in the ready list
async function traffic(label) {
  const list = pods.filter((p) =&gt; p.ready);
  const count = {};
  for (let i = 0; i &lt; 4; i++) {
    const code = list.length ? await get(list[turn++ % list.length].port, '/readyz') : 'không có Pod nhận';
    count[code] = (count[code] ?? 0) + 1;
  }
  const result = Object.entries(count).map(([k, v]) =&gt; &#96;&#36;{v}×&#36;{k}&#96;).join(', ');
  console.log(&#96;t=&#36;{String(t).padStart(2)}s &#36;{label.padEnd(26)} sẵn sàng=[&#36;{list.map((p) =&gt; p.name).join(' ')}] khách: &#36;{result}&#96;);
}
async function round(label) {
  t += period;
  await kubelet();
  await traffic(label);
}

const timer = setTimeout(() =&gt; { children.forEach((c) =&gt; c.kill('SIGKILL')); process.exit(2); }, 18000);
let redis, db;
try {
  redis = await fake(REDIS, '+PONG&#92;r&#92;n');
  db = await fake(DB);
  pods = [await startPod('api-1', 19910), await startPod('api-2', 19911)];

  console.log('&#92;n[A] giết api-1 (SIGKILL), kubelet chưa kịp biết');
  await round('trước khi phá');
  pods[0].proc.kill('SIGKILL');
  await new Promise((r) =&gt; pods[0].proc.once('close', r));
  await traffic('vừa giết api-1');
  pods[0].ready = false;
  await traffic('danh sách đã cập nhật');
  pods[0] = await startPod('api-1', 19910);
  await round('api-1 được chạy lại');

  console.log('&#92;n[B] bản mới cấu hình sai: REDIS_PORT=abc');
  const bad = await startPod('api-moi', 19914, { REDIS_PORT: 'abc' });
  console.log(&#96;api-moi thoát mã &#36;{bad.exit}: &#36;{logs['api-moi'].trim()}&#96;);
  console.log(&#96;maxUnavailable=&#36;{maxUnavailable}: Pod mới chưa sẵn sàng thì không được bớt Pod cũ&#96;);
  await round('rollout đứng lại');

  console.log('&#92;n[C] Redis tắt');
  await new Promise((r) =&gt; redis.close(r));
  for (let i = 1; i &lt;= failAt; i++) await round(&#96;Redis tắt, lượt hỏi &#36;{i}&#96;);
  console.log(&#96;liveness (/healthz) của api-1, api-2: &#36;{await get(19910, '/healthz')}, &#36;{await get(19911, '/healthz')}&#96;);
  redis = await fake(REDIS, '+PONG&#92;r&#92;n');
  await round('Redis bật lại');
} finally {
  clearTimeout(timer);
  children.forEach((c) =&gt; c.kill('SIGTERM'));
  redis?.close();
  db?.close();
}</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/04-ma-tran-mang.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — who can talk to whom, following the NetworkPolicies in va/netpol.yaml.
import { HERE, load } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/');
console.log('chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels&#92;n');
const without = process.argv[2];
let policies = load(&#96;&#36;{HERE}/va/netpol.yaml&#96;);
if (without) {
  policies = JSON.parse(JSON.stringify(policies));
  for (const p of policies) for (const r of p.spec.ingress) {
    r.from = r.from.filter((f) =&gt; !Object.values(f.podSelector.matchLabels).includes(without));
  }
  console.log(&#96;(thử: bỏ "&#36;{without}" khỏi mọi luật)&#92;n&#96;);
}
const match = (labels, sel) =&gt; Object.entries(sel).every(([k, v]) =&gt; labels[k] === v);
function allowed(from, to, port) {
  const mine = policies.filter((p) =&gt; match(to, p.spec.podSelector.matchLabels));
  if (mine.length === 0) return true; // no policy selects the target Pod: open
  return mine.some((p) =&gt; p.spec.ingress.some((r) =&gt;
    r.from.some((f) =&gt; match(from, f.podSelector.matchLabels)) &amp;&amp; r.ports.some((x) =&gt; x.port === port)));
}
const job = (name) =&gt; ({ 'batch.kubernetes.io/job-name': name });
const sources = { api: { app: 'api' }, worker: { app: 'worker' }, web: { app: 'web' }, migrate: job('migrate'), smoke: job('smoke'), 'pod lạ': { app: 'nghich' } };
const targets = [['api', 3000], ['web', 3000], ['db', 5432], ['redis', 6379]];
const needed = ['api&gt;db', 'api&gt;redis', 'worker&gt;redis', 'migrate&gt;db', 'smoke&gt;api', 'smoke&gt;web'];

console.log(&#96;&#36;{'từ &#92;&#92; tới'.padEnd(10)}&#36;{targets.map(([n]) =&gt; n.padEnd(8)).join('')}&#96;);
const broken = [], extra = [];
for (const [from, labels] of Object.entries(sources)) {
  const cells = targets.map(([to, port]) =&gt; {
    const ok = allowed(labels, { app: to }, port);
    const need = needed.includes(&#96;&#36;{from}&gt;&#36;{to}&#96;);
    if (need &amp;&amp; !ok) broken.push(&#96;&#36;{from} → &#36;{to}&#96;);
    if (!need &amp;&amp; ok &amp;&amp; from !== to) extra.push(&#96;&#36;{from} → &#36;{to}&#96;);
    return (ok ? 'cho' : 'CHẶN').padEnd(8);
  });
  console.log(&#96;&#36;{from.padEnd(10)}&#36;{cells.join('')}&#96;);
}
console.log(&#96;&#92;nđường CẦN mà bị chặn: &#36;{broken.join(', ') || 'không'}&#96;);
console.log(&#96;đường THỪA còn mở:    &#36;{extra.join(', ') || 'không'}&#96;);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/so-dien-tap.json</code></strong></p>
<pre><code class="language-json">[
  {
    "ten": "Tắt Redis",
    "gia_thuyet": "api rời khỏi Service, không khởi động lại, hàng đợi còn nguyên",
    "dieu_kien_dung": "sau 5 phút chưa bật lại được thì xoá namespace drill",
    "quan_sat": "api READY 0/1, RESTARTS không đổi, khách không gọi được",
    "kiem_khoi_phuc": "theo-doi.mjs in lại 200",
    "viec_sua": "tách readiness: Redis hỏng thì chỉ đường ghi trả 503",
    "nguoi_lam": "Cường"
  },
  {
    "ten": "Xoá nhầm bảng booking",
    "gia_thuyet": "readiness phát hiện được",
    "dieu_kien_dung": "không có tệp dump thì không được xoá",
    "quan_sat": "api vẫn READY 1/1 dù bảng đã mất",
    "kiem_khoi_phuc": "",
    "viec_sua": "thêm kiểm tra đọc bảng vào smoke test"
  }
]</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/05-cham-bien-ban.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — which fields are missing in the drill records? Edit so-dien-tap.json and run again.
import fs from 'node:fs';
import { HERE } from './lib.mjs';

const FIELDS = ['gia_thuyet', 'dieu_kien_dung', 'quan_sat', 'kiem_khoi_phuc', 'viec_sua', 'nguoi_lam'];
const records = JSON.parse(fs.readFileSync(process.argv[2] ?? &#96;&#36;{HERE}/so-dien-tap.json&#96;, 'utf8'));
let bad = 0;
for (const r of records) {
  const missing = FIELDS.filter((f) =&gt; !String(r[f] ?? '').trim());
  if (missing.length) bad++;
  console.log(&#96;&#36;{missing.length ? 'THIẾU' : 'đủ   '}  &#36;{r.ten}&#36;{missing.length ? &#96;: &#36;{missing.join(', ')}&#96; : ''}&#96;);
}
console.log(&#96;&#36;{records.length - bad}/&#36;{records.length} biên bản đủ&#96;);
process.exit(bad ? 1 : 0);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/theo-doi.mjs</code></strong></p>
<pre><code class="language-javascript">// Fake user: call one URL steadily, print only when the result CHANGES.
const url = process.env.URL ?? 'http://api:3000/readyz';
const every = Number(process.env.EVERY_MS ?? 1000);
const max = Number(process.env.MAX ?? Infinity);
let last, count = 0;
for (let n = 1; n &lt;= max; n++) {
  let got;
  try {
    got = String((await fetch(url, { signal: AbortSignal.timeout(2000) })).status);
  } catch (e) {
    got = e.cause?.code ?? e.name;
  }
  if (got !== last) {
    if (last) console.log(&#96;  ... &#36;{count} lần liên tiếp &#36;{last}&#96;);
    console.log(&#96;&#36;{process.env.NO_TIME ? '' : new Date().toISOString() + ' '}lần &#36;{n}: &#36;{got}&#96;);
    last = got;
    count = 0;
  }
  count++;
  await new Promise((r) =&gt; setTimeout(r, every));
}
console.log(&#96;  ... &#36;{count} lần liên tiếp &#36;{last}&#96;);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/thu-cong.mjs</code></strong></p>
<pre><code class="language-javascript">// Try one TCP connection: OPEN (got in), BLOCKED (silent for over 3 seconds) or an error code.
import net from 'node:net';
const host = process.env.HOST ?? 'db';
const port = Number(process.env.PORT ?? 5432);
const s = net.connect({ host, port });
const done = (word) =&gt; { console.log(&#96;&#36;{host}:&#36;{port} &#36;{word}&#96;); s.destroy(); };
s.setTimeout(3000, () =&gt; done('BLOCKED'));
s.once('connect', () =&gt; done('OPEN'));
s.once('error', (e) =&gt; done(e.code));</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/06-thu-dung-cu.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — try both tools before taking them into the cluster: a fake server returns 200, then 503 twice, then 200.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { HERE } from './lib.mjs';

let n = 0;
const server = http.createServer((req, res) =&gt; {
  n++;
  res.writeHead(n === 4 || n === 5 ? 503 : 200, { connection: 'close' });
  res.end();
});
const run = (file, env) =&gt; new Promise((ok) =&gt; {
  const p = spawn(process.execPath, [&#96;&#36;{HERE}/&#36;{file}&#96;], { env });
  let out = '';
  p.stdout.on('data', (d) =&gt; { out += d; });
  p.stderr.on('data', (d) =&gt; { out += d; });
  p.on('close', () =&gt; ok(out.trimEnd()));
});
const timer = setTimeout(() =&gt; process.exit(2), 10000);
try {
  await new Promise((ok, fail) =&gt; { server.once('error', fail); server.listen(19920, '127.0.0.1', ok); });
  console.log(await run('theo-doi.mjs', { URL: 'http://127.0.0.1:19920/', EVERY_MS: '50', MAX: '8', NO_TIME: '1' }));
  console.log(await run('thu-cong.mjs', { HOST: '127.0.0.1', PORT: '19920' }));
  console.log(await run('thu-cong.mjs', { HOST: '127.0.0.1', PORT: '19921' }));
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-soat-chart.mjs</code> with the argument <code>values-dev.yaml</code>. Before running, predict the "at least 2 replicas" row for <code>api</code> and <code>web</code>.</li>
<li>Run <code>04-ma-tran-mang.mjs migrate</code>. Write one sentence: where will the next install or sync fail.</li>
<li>In <code>so-dien-tap.json</code>, fill the two empty fields in your own words and run <code>05</code> again.</li>
<li>With a kind cluster: do drill 3, writing the hypothesis <em>first</em> (how long until api shows 0/1, does RESTARTS grow), then add a third record. Without a cluster: edit <code>03-dien-tap.mjs</code> so that part [C] closes and reopens the fake database port instead of Redis (the printed labels still say "Redis" unless you edit them), predict the result, then run.</li>
</ol><p><strong>Done when:</strong></p><ul>
<li>Exercise 1: you wrote your prediction first, the table shows <code>api</code> and <code>web</code> as "THIẾU" (missing) on the "từ 2 bản trở lên" (at least 2 replicas) row, and you can explain why the "có PDB" (has a PDB) row is "—".</li>
<li>Exercise 2: program 04 lists <code>migrate → db</code> on its "needed but blocked" line, and your sentence names the Job that fails.</li>
<li>Exercise 3: program 05 marks every record complete and exits with code 0.</li>
<li>Exercise 4, with a cluster: <code>05</code> prints <code>3/3 biên bản đủ</code> (3 of 3 records complete) and both api Pods are READY 1/1 again. Without a cluster: part [C] has run after you wrote your prediction, and its last line is back to <code>4×200</code>.</li>
</ul></div>
<p><strong>✅ Reference solution (read only after you finish — stop here if you have not)</strong></p>
<p><strong>Exercise 1.</strong> The dev values give <code>api</code> and <code>web</code> one replica, so both are "THIẾU" (missing). The PDB row is "—" because the auditor asks for a PDB only from 2 replicas up. Total 21 gaps: 4 rows × 5 workloads, plus 1 for the missing scheduled backup.</p>
<div class="out">soát bản dựng của chart 11.3 với values-dev.yaml (luật tự viết)
                      api     web     worker  db      redis   
tag ảnh cụ thể        đạt     đạt     đạt     đạt     đạt     
request + trần RAM    đạt     đạt     đạt     đạt     đạt     
readinessProbe        đạt     đạt     —       đạt     đạt     
4 trường restricted   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
không gắn token API   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
từ 2 bản trở lên      THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
có PDB                —       —       —       —       —       
NetworkPolicy chọn    THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
đạt    không có Secret nằm trong bản dựng
THIẾU  có việc sao lưu định kỳ (CronJob)
=&gt; 21 ô THIẾU</div>
<p><strong>Exercise 2.</strong> The path <code>migrate → db</code> is blocked, so Job <code>migrate</code> cannot connect to the database. In the chart, the <code>wait-db</code> initContainer keeps looping on <code>pg_isready</code> until the Job passes <code>activeDeadlineSeconds: 180</code> and fails; that <code>helm upgrade</code> or sync fails with it.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels

(thử: bỏ "migrate" khỏi mọi luật)

từ &#92; tới  api     web     db      redis   
api       CHẶN    CHẶN    cho     cho     
worker    CHẶN    CHẶN    CHẶN    cho     
web       CHẶN    CHẶN    CHẶN    CHẶN    
migrate   CHẶN    CHẶN    CHẶN    CHẶN    
smoke     cho     cho     CHẶN    CHẶN    
pod lạ    CHẶN    CHẶN    CHẶN    CHẶN    

đường CẦN mà bị chặn: migrate → db
đường THỪA còn mở:    không</div>
<p><strong>Exercise 3.</strong> The two empty fields are in the second record (the dropped booking table): <code>kiem_khoi_phuc</code> (recovery check, for example "count the booking table again, same number as before the drop") and <code>nguoi_lam</code> (owner: your name). Before filling them in:</p>
<div class="out">đủ     Tắt Redis
THIẾU  Xoá nhầm bảng booking: kiem_khoi_phuc, nguoi_lam
1/2 biên bản đủ</div>
<p>After filling them in:</p>
<div class="out">đủ     Tắt Redis
đủ     Xoá nhầm bảng booking
2/2 biên bản đủ</div>
<p><strong>Exercise 4.</strong> Turning the database off gives the same part [C] as turning Redis off: 503 for the first two rounds, no Pod to take requests from the third, liveness still 200 (nothing is restarted), and recovery once it is back. The reason: <code>/readyz</code> asks for both. To do it, in part [C] change <code>redis.close(r)</code> to <code>db.close(r)</code>, and change the reopening line to <code>db = await fake(DB);</code>. The output still says "Redis" because the labels were not edited. With a cluster, what you should see is the "you should see" box of drill 3 in section 6.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
đọc từ chart: replicas=2 period=5s failureThreshold=3 maxSurge=1 maxUnavailable=0

[A] giết api-1 (SIGKILL), kubelet chưa kịp biết
t= 5s trước khi phá              sẵn sàng=[api-1 api-2] khách: 4×200
t= 5s vừa giết api-1             sẵn sàng=[api-1 api-2] khách: 2×200, 2×mất kết nối
t= 5s danh sách đã cập nhật      sẵn sàng=[api-2] khách: 4×200
t=10s api-1 được chạy lại        sẵn sàng=[api-1 api-2] khách: 4×200

[B] bản mới cấu hình sai: REDIS_PORT=abc
api-moi thoát mã 1: FATAL REDIS_PORT="abc" is not a number
maxUnavailable=0: Pod mới chưa sẵn sàng thì không được bớt Pod cũ
t=15s rollout đứng lại           sẵn sàng=[api-1 api-2] khách: 4×200

[C] Redis tắt
t=20s Redis tắt, lượt hỏi 1      sẵn sàng=[api-1 api-2] khách: 4×503
t=25s Redis tắt, lượt hỏi 2      sẵn sàng=[api-1 api-2] khách: 4×503
t=30s Redis tắt, lượt hỏi 3      sẵn sàng=[] khách: 4×không có Pod nhận
liveness (/healthz) của api-1, api-2: 200, 200
t=35s Redis bật lại              sẵn sàng=[api-1 api-2] khách: 4×200</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Game day</span><span class="v">A planned, deliberate fault injection used to test a hypothesis.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">The largest area a fault or command can harm.</span></div>
<div class="kv"><span class="k">Drain / cordon</span><span class="v">Evict Pods from a node / stop new Pods landing on it.</span></div>
<div class="kv"><span class="k">Rollback</span><span class="v">Return to the previous working version; it does not return data.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">Prepared steps for one symptom.</span></div>
<div class="kv"><span class="k">RPO / RTO</span><span class="v">How much data you accept to lose / how long you accept to be down.</span></div>
<div class="kv"><span class="k">Single point of failure</span><span class="v">One thing whose failure takes the whole system down.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A drill is a hypothesis, an abort condition, one fault, observation from the user's side, verified recovery, and recorded fixes.</li>
<li>Deployments and readiness hide a dead Pod and a bad release, but one shared dependency can pull every copy out at once.</li>
<li>A PVC is not a backup; a green probe does not prove the data is there.</li>
<li>A disk pinned to a node means the Pod cannot follow to another node.</li>
<li>After tightening security, re-run your checks, because a wrong fence is also an incident.</li>
<li>A checklist has value when every row has evidence and every gap has a reason.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Disruptions</span><span class="lc-sub">Voluntary and involuntary disruptions, drain and PodDisruptionBudget.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod lifecycle</span><span class="lc-sub">Probes, restarts and CrashLoopBackOff, the rules behind drills 1 to 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">How selectors combine and what happens once a Pod is selected.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes releases</span><span class="lc-sub">Check which versions are still maintained before an upgrade.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Datadog — 8 March 2023 outage</span><span class="lc-sub">The official account of the update that cut node networking.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A list of public failure reports; good material for new drills.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Dự án cuối khoá</span>
<h2>Hệ thống chỉ đáng tin sau khi bạn đã tự tay làm hỏng nó và đưa nó sống lại</h2>
<p class="lead">LabFlow đã chạy trên cụm bằng Helm và Argo CD. Bài cuối trả lời: khi một thứ chết thì chuyện gì xảy ra, ai biết, sửa thế nào, và còn thiếu gì. Học xong, bạn tổ chức được một buổi diễn tập sự cố, soát cả hệ bằng một checklist chạy được, và bảo vệ dự án trước câu hỏi "vì sao".</p>
<p>Dự án dùng tiếp: app của <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">bài 11.1</a>, chart của <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-2-helm-chart">bài 11.2</a>, kho cấu hình của <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">bài 11.3</a>. Bạn cần Node 22.18 trở lên, <code>npm install js-yaml@4</code>, <code>helm</code>, <code>kubectl</code>. Các chương trình đánh số chạy <em>không cần cụm</em>. Phần diễn tập thật cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Kết quả in trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, Helm 3.19.0, kubectl 1.34.1).</p>
<p>Đứng ở thư mục dự án, chạy <code>node chay/k8s-11-3-gitops/00-dung-repo.mjs</code> một lần để có thư mục <code>chay/k8s-11-3-gitops/repo/</code>. Mọi chương trình của bài đọc chart ở đó. Mã đầy đủ nằm ở mục "📦 Tệp của bài".</p>

<h3>1. Diễn tập sự cố là gì</h3>
<p><strong>Liên tưởng:</strong> toà nhà nào cũng có bình chữa cháy. Chỉ buổi diễn tập mới cho biết bình còn khí không, cửa thoát hiểm có bị khoá không, và ai gọi cứu hoả. <strong>Diễn tập sự cố</strong> (tiếng Anh hay gọi <em>game day</em>, "ngày tập trận") cũng vậy: bạn chủ động làm hỏng một thứ, trong lúc tỉnh táo, ở nơi được phép hỏng.</p>
<p>Điểm khác với "phá cho vui": trước khi phá, bạn <em>viết ra điều mình đoán</em>. Đoán đúng thì bạn hiểu hệ thống. Đoán sai thì bạn vừa tìm được một lỗ hổng trước khi người dùng tìm ra.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · giả thuyết</span><span class="lz-t">"Nếu X chết thì Y"</span><span class="lz-d">Một câu cụ thể, kiểm được. Ghi cả trạng thái bình thường để so.</span></div>
<div class="lz-step"><span class="lz-k">2 · điều kiện dừng</span><span class="lz-t">khi nào bỏ cuộc</span><span class="lz-d">Quá bao lâu, mất gì thì ngừng tập và khôi phục.</span></div>
<div class="lz-step"><span class="lz-k">3 · bơm lỗi</span><span class="lz-t">một lỗi một lần</span><span class="lz-d">Hai lỗi chồng nhau thì không biết triệu chứng từ đâu.</span></div>
<div class="lz-step"><span class="lz-k">4 · quan sát</span><span class="lz-t">khách thấy gì</span><span class="lz-d">Nhìn từ phía người gọi trước, nhìn Pod sau.</span></div>
<div class="lz-step"><span class="lz-k">5 · khôi phục, kiểm</span><span class="lz-t">chứng minh đã xong</span><span class="lz-d">"Chạy lại lệnh rồi" chưa phải là xong.</span></div>
<div class="lz-step"><span class="lz-k">6 · ghi lại</span><span class="lz-t">việc phải sửa</span><span class="lz-d">Có tên người làm. Rồi quay về bước 1 cho lỗi tiếp.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debug có phương pháp 11.3 — Postmortem nhỏ</a>: postmortem (biên bản sau sự cố) gồm dòng thời gian, hỏi "vì sao" nhiều lần, việc phải làm, và không đổ lỗi cho người. Bài này dùng đúng tinh thần đó cho sự cố <em>do bạn tự gây</em>.</p></div>
<p>Cách tổ chức game day cho cả đội sẽ học kỹ ở <a href="/courses/incident-response/learn?lessonSlug=ir-11-4-game-day">Incident Response 11.4</a>. Nguyên tắc chaos engineering (kỹ thuật chủ động bơm lỗi để thử độ bền) ở quy mô lớn sẽ học ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Vận hành hệ thống lớn 11.1</a>.</p>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Mỗi bài diễn tập đánh vào một chỗ khác nhau. Biết chỗ đó thì biết nhìn vào đâu.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd (cửa nhận lệnh + sổ ghi trạng thái)</div><div class="lz-nsub">Mọi lệnh phá và sửa của bạn đi vào đây trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">controller manager (các bộ điều hoà)</div><div class="lz-nsub">Diễn tập 1, 2: dựng bù Pod, đi từng bước rollout, cập nhật danh sách EndpointSlice (địa chỉ Pod đứng sau một Service).</div></div></div>
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">scheduler (bộ xếp chỗ)</div><div class="lz-nsub">Diễn tập 5: tìm node cho <code>db-0</code> và không tìm được.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (quản lý ca trên mỗi node)</div><div class="lz-nsub">Hỏi probe, khởi động lại container chết, đếm back-off (khoảng chờ tăng dần giữa các lần chạy lại).</div></div></div>
<div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy và CNI (mạng của node)</div><div class="lz-nsub">Diễn tập 3: chỉ gửi khách tới Pod sẵn sàng. CNI (trình cắm mạng) là nơi NetworkPolicy được thực thi.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS (danh bạ trong cụm)</div><div class="lz-nsub">Đổi tên <code>api</code>, <code>db</code>, <code>redis</code> thành địa chỉ. Bài này không phá nó.</div></div></div>
</div>

<h3>3. Sân tập riêng, và bốn luật an toàn</h3>
<p>Đừng phá <code>capstone-dev</code> ngay. Ở đó Argo CD bật <code>selfHeal</code> (tự chữa khi bị sửa tay), nên lỗi bạn bơm vào có thể bị xoá trước khi bạn kịp nhìn. Dựng một namespace (ngăn riêng trong cụm) tên <code>drill</code> và cài chart bằng Helm:</p>
<pre><code class="language-bash">kubectl config current-context
docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.0 --name labflow

kubectl create namespace drill
kubectl -n drill create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
helm install labflow chay/k8s-11-3-gitops/repo/labflow -n drill --set ingress.enabled=false --wait --timeout 5m
kubectl -n drill get deploy,statefulset,job,pvc</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ngữ cảnh là <code>kind-labflow</code>; bốn Deployment <code>api</code>, <code>web</code>, <code>worker</code>, <code>redis</code> và StatefulSet <code>db</code> đủ số bản; Job <code>migrate</code> hoàn thành; hai PVC (phiếu xin ổ đĩa) ở trạng thái <code>Bound</code>. <strong>Đạt khi:</strong> cột READY của api là 2/2 và Job migrate là 1/1.</p></div>
<table><thead><tr><th>Luật</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Đọc ngữ cảnh (context) trước mỗi buổi</td><td>Cùng một lệnh xoá, chạy nhầm cụm là sự cố thật.</td></tr>
<tr><td>Luôn gõ <code>-n drill</code></td><td>Giới hạn bán kính ảnh hưởng (phạm vi có thể bị hại) trong một namespace. Riêng drain đụng cả node, xem mục 8.</td></tr>
<tr><td>Chỉ dữ liệu giả</td><td>Diễn tập 4 xoá bảng thật sự.</td></tr>
<tr><td>Biết đường lui trước khi phá</td><td>Không viết được lệnh khôi phục thì chưa được bơm lỗi.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng mình đang ở cụm tập.</strong> <code>kubectl</code> nhớ ngữ cảnh dùng lần cuối. Sau khi làm việc với cụm công ty, cửa sổ lệnh vẫn trỏ vào đó. Hãy chạy <code>kubectl config current-context</code> đầu buổi, và thêm <code>--context kind-labflow</code> nếu máy bạn có nhiều cụm.</p></div>

<h3>4. Phiếu diễn tập và "người dùng giả"</h3>
<p>Bạn cần một người đứng ngoài gọi liên tục, để biết <em>khách</em> thấy gì. Tệp <code>theo-doi.mjs</code> gọi một đường dẫn mỗi giây và chỉ in khi kết quả đổi. Đừng dùng <code>port-forward</code> cho việc này: nó nối vào đúng một Pod, giết Pod đó là đường hầm đứt, và bạn tưởng cả dịch vụ chết.</p>
<p>Trước khi đem vào cụm, thử hai dụng cụ của bài trên máy:</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/06-thu-dung-cu.mjs</code></pre>
<div class="out">lần 1: 200
  ... 3 lần liên tiếp 200
lần 4: 503
  ... 2 lần liên tiếp 503
lần 6: 200
  ... 3 lần liên tiếp 200
127.0.0.1:19920 OPEN
127.0.0.1:19921 ECONNREFUSED</div>
<p>Sáu dòng đầu là người dùng giả: ba lần 200, hai lần 503, rồi 200 trở lại. Hai dòng cuối là <code>thu-cong.mjs</code>: cổng có người nghe thì <code>OPEN</code>, không có thì <code>ECONNREFUSED</code> (bị từ chối kết nối). Giờ chạy người dùng giả <em>bên trong</em> cụm, giữ ở một cửa sổ riêng:</p>
<pre><code class="language-bash">kubectl -n drill run drill-probe --image=labflow-mini:1.0 --labels=app=drill-probe --restart=Never --command -- node --input-type=module -e "$(cat chay/k8s-11-4-tong-ket/theo-doi.mjs)"
kubectl -n drill logs -f drill-probe</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>drill-probe</code> ở trạng thái Running; log có một dòng thời gian với mã 200 rồi im lặng, vì không có gì đổi. <strong>Đạt khi:</strong> bạn thấy dòng <code>lần 1: 200</code> (hoặc lỗi lúc đầu rồi chuyển sang 200). Ghi lại đó là trạng thái bình thường.</p></div>

<h3>5. Tập trước trên máy, không cần cụm</h3>
<div class="callout ok"><p><strong>Trước khi đọc tiếp:</strong> mục này sẽ lộ kết quả của diễn tập 3. Hãy viết ra giấy giả thuyết của bạn ngay bây giờ: "tắt Redis thì khách thấy gì, Pod api thành ra thế nào, có bị khởi động lại không?".</p></div>
<p>Chương trình 03 chạy <em>thật</em> app api của bài 11.1 thành hai tiến trình. Redis và database là cổng giả. Phần Kubernetes là mô phỏng: một "kubelet" hỏi <code>/readyz</code> theo số đọc từ chart, và một "Service" chỉ gửi khách tới bản đang sẵn sàng. Mỗi lượt cộng 5 giây <em>ảo</em>.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/03-dien-tap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
đọc từ chart: replicas=2 period=5s failureThreshold=3 maxSurge=1 maxUnavailable=0

[A] giết api-1 (SIGKILL), kubelet chưa kịp biết
t= 5s trước khi phá              sẵn sàng=[api-1 api-2] khách: 4×200
t= 5s vừa giết api-1             sẵn sàng=[api-1 api-2] khách: 2×200, 2×mất kết nối
t= 5s danh sách đã cập nhật      sẵn sàng=[api-2] khách: 4×200
t=10s api-1 được chạy lại        sẵn sàng=[api-1 api-2] khách: 4×200

[B] bản mới cấu hình sai: REDIS_PORT=abc
api-moi thoát mã 1: FATAL REDIS_PORT="abc" is not a number
maxUnavailable=0: Pod mới chưa sẵn sàng thì không được bớt Pod cũ
t=15s rollout đứng lại           sẵn sàng=[api-1 api-2] khách: 4×200

[C] Redis tắt
t=20s Redis tắt, lượt hỏi 1      sẵn sàng=[api-1 api-2] khách: 4×503
t=25s Redis tắt, lượt hỏi 2      sẵn sàng=[api-1 api-2] khách: 4×503
t=30s Redis tắt, lượt hỏi 3      sẵn sàng=[] khách: 4×không có Pod nhận
liveness (/healthz) của api-1, api-2: 200, 200
t=35s Redis bật lại              sẵn sàng=[api-1 api-2] khách: 4×200</div>
<p>Đọc ba đoạn:</p>
<ul>
<li><strong>[A]</strong> Giết một bản thì có một khoảng danh sách chưa kịp cập nhật, khách đụng bản đã chết. Cập nhật xong thì bản còn lại gánh hết. Mô phỏng <em>không</em> đo được khoảng đó dài bao lâu trên cụm thật.</li>
<li><strong>[B]</strong> Bản mới thoát ngay với mã 1. Vì <code>maxUnavailable=0</code>, bản cũ không bị bớt, khách vẫn nhận 200.</li>
<li><strong>[C]</strong> Redis tắt thì <em>cả hai</em> bản cùng trượt readiness (câu hỏi "sẵn sàng nhận khách chưa"). Sau ba lượt không còn bản nào nhận. Liveness (câu hỏi "còn sống không") vẫn 200, nên không ai bị khởi động lại.</li>
</ul>
<p>Mô phỏng bỏ qua: mạng giữa các node, back-off, thời gian khởi động container, và mọi thứ về etcd. Quy tắc probe xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>.</p>

<h3>6. Diễn tập 1, 2, 3: Pod chết, bản lỗi, phụ thuộc chết</h3>
<p><strong>Diễn tập 1.</strong> Giả thuyết: "xoá một Pod api, Deployment dựng bù, khách gần như không thấy".</p>
<pre><code class="language-bash">kubectl -n drill delete "$(kubectl -n drill get pod -l app=api -o name | head -n 1)"
kubectl -n drill get pods -l app=api -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> một Pod chuyển sang Terminating, một Pod tên khác xuất hiện rồi đạt READY 1/1. Cửa sổ người dùng giả có thể không in gì thêm, hoặc in một đoạn lỗi ngắn; ghi lại đúng điều bạn thấy. <strong>Đạt khi:</strong> Deployment <code>api</code> trở lại 2/2 mà bạn không gõ thêm lệnh sửa nào.</p></div>
<p><strong>Vì sao xoá Pod vẫn có thể rớt request, và chữa thế nào.</strong> Khi Pod bị xoá, hai việc bắt đầu <em>cùng lúc</em> và không chờ nhau:</p>
<table><thead><tr><th>Nhánh 1: gỡ địa chỉ</th><th>Nhánh 2: tắt container</th></tr></thead><tbody>
<tr><td>Pod bị đánh dấu đang kết thúc trong EndpointSlice</td><td>kubelet chạy <code>preStop</code> (nếu có)</td></tr>
<tr><td>kube-proxy trên từng node (và Ingress controller) cập nhật dần danh sách của mình</td><td>kubelet gửi SIGTERM cho app</td></tr>
<tr><td>Trước khi cập nhật xong, vẫn có kết nối mới được gửi tới Pod này</td><td>App của bài gọi <code>server.close()</code> ngay: cổng đóng, kết nối đến muộn bị từ chối</td></tr>
</tbody></table>
<p>Cách chữa là cho nhánh 2 <em>chờ vài giây</em> để nhánh 1 kịp xong. Cách thứ nhất, không sửa mã: thêm <code>preStop</code> vào Deployment (lệnh <code>sleep</code> có sẵn trong image Alpine của app).</p>
<pre><code class="language-yaml">spec:
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          lifecycle:
            preStop:
              exec:
                command: ["sleep", "5"]</code></pre>
<p>Cách thứ hai: app tự trì hoãn việc đóng cổng sau khi nhận SIGTERM, vẫn phục vụ trong lúc chờ. Mở <code>chay/k8s-11-1-chuyen-doi/app/server.mjs</code> và <strong>thay</strong> handler <code>process.on('SIGTERM', …)</code> đang có ở cuối <code>server.mjs</code> (nhánh api/web) bằng đoạn này, <strong>không dán thêm</strong>. Handler của worker ở phía trên giữ nguyên.</p>
<pre><code class="language-javascript"><span class="tok-comment">// THAY handler SIGTERM cũ của nhánh api/web, không dán thêm</span>
process.on('SIGTERM', () => {
  console.log(&#96;&#36;{role}: SIGTERM, closing&#96;);
  <span class="tok-comment">// vẫn nhận kết nối thêm 5 giây rồi mới đóng cổng</span>
  setTimeout(() => server.close(() => process.exit(0)), 5000);
});</code></pre>
<div class="callout warn"><p><strong>Vì sao dán thêm thì không có tác dụng:</strong> <code>process.on</code> chỉ <em>thêm</em> một listener (hàm đăng ký nghe tín hiệu), không thay cái cũ. Khi SIGTERM đến, cả hai handler đều chạy: handler cũ gọi <code>server.close()</code> ngay nên cổng vẫn đóng tức thì, và tiến trình thoát trước khi hết 5 giây chờ.</p></div>
<p>Sửa mã xong, Pod vẫn đang chạy image cũ. Phải build lại image với <strong>tag mới</strong> (ở đây là <code>1.1</code>), nạp vào kind bằng <code>kind load</code>, rồi cho Pod chạy lại bằng image đó:</p>
<pre><code class="language-bash">docker build -t labflow-mini:1.1 chay/k8s-11-1-chuyen-doi/app
kind load docker-image labflow-mini:1.1 --name labflow
helm upgrade labflow chay/k8s-11-3-gitops/repo/labflow -n drill --reuse-values --set image.tag=1.1 --wait --timeout 5m
kubectl -n drill rollout status deploy/api
kubectl -n drill rollout status deploy/web</code></pre>
<p>Đổi tag làm thay đổi mẫu Pod, nên <code>api</code>, <code>web</code> và <code>worker</code> (dùng chung image này) được thay Pod. Nếu build đè lên <code>1.0</code> thì mẫu Pod không đổi, <code>helm upgrade</code> không thay Pod nào và Pod đang chạy vẫn là mã cũ. Lần rollout này tắt các Pod <em>cũ</em>, chưa có phần chờ; muốn thử cách chữa, hãy đợi lệnh trên xong rồi mới làm lại diễn tập 1.</p>
<ul>
<li>Chọn một trong hai là đủ. Thời gian chờ nằm <em>trong</em> <code>terminationGracePeriodSeconds</code> (mặc định 30 giây): chờ 5 giây thì còn khoảng 25 giây để xong các request dở. Hết hạn mà chưa thoát thì container bị SIGKILL.</li>
<li>Con số 5 là ví dụ, không phải bảo đảm. Hãy xem người dùng giả của bạn rồi chỉnh. <code>web</code> cũng cần làm tương tự.</li>
<li>Cách này chỉ giúp khi tắt có chủ đích (xoá Pod, rollout, drain). App tự sập, hết RAM hay node chết thì không có SIGTERM êm nào; phía gọi phải biết thử lại.</li>
</ul>
<p>Cả hai cách đều chưa có sẵn trong bài và chưa chạy trên cụm. Trong GitOps thật, bạn đưa thay đổi qua Git: với <code>preStop</code> là sửa <code>templates/</code>; với cách thứ hai là sửa mã, build image tag mới rồi đổi <code>image.tag</code> trong tệp values.</p>
<p><strong>Diễn tập 2.</strong> Giả thuyết: "đưa cấu hình sai lên, rollout (đợt thay Pod) đứng lại, bản cũ vẫn phục vụ".</p>
<pre><code class="language-bash">kubectl -n drill set env deploy/api REDIS_PORT=abc
kubectl -n drill rollout status deploy/api --timeout=60s
kubectl -n drill get pods -l app=api
kubectl -n drill logs TEN_POD_MOI --previous
kubectl -n drill rollout undo deploy/api
kubectl -n drill rollout status deploy/api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>rollout status</code> đầu hết giờ và báo lỗi; có hai Pod cũ READY 1/1 và một Pod mới đi vào Error rồi CrashLoopBackOff (chết đi chạy lại, chờ lâu dần); log của nó có dòng <code>FATAL REDIS_PORT</code>. Thay <code>TEN_POD_MOI</code> bằng tên Pod đang hỏng. <strong>Đạt khi:</strong> trong suốt thời gian đó người dùng giả không đổi trạng thái, và sau <code>undo</code> rollout báo thành công.</p></div>
<p>Kubernetes <em>không tự quay lui</em>. Quá <code>progressDeadlineSeconds</code> (mặc định 600 giây) nó chỉ đánh dấu rollout thất bại. Dưới GitOps thì quay lui bằng <code>git revert</code>, như <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-3-gitops">bài 11.3</a>.</p>
<p><strong>Diễn tập 3.</strong> Giả thuyết ngây thơ thường gặp là "tắt Redis thì chỉ chức năng đặt lịch hỏng". Mô phỏng ở mục 5 đã cho thấy khác. Giờ lấy giả thuyết bạn viết ở đầu mục 5, đối chiếu, rồi kiểm trên cụm thật.</p>
<pre><code class="language-bash">kubectl -n drill scale deploy/redis --replicas=0
kubectl -n drill get pods -l app=api -w
kubectl -n drill get endpointslices -l kubernetes.io/service-name=api -o yaml
kubectl -n drill logs deploy/worker --tail=5
kubectl -n drill scale deploy/redis --replicas=1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai Pod api còn Running nhưng READY thành 0/1, cột RESTARTS không tăng; trong EndpointSlice các địa chỉ có điều kiện <code>ready: false</code>; log worker lặp dòng <code>redis unavailable</code>; người dùng giả chuyển từ 200 sang lỗi. <strong>Đạt khi:</strong> sau lệnh cuối, api về 1/1 và người dùng giả in lại 200 mà không ai phải khởi động lại api.</p></div>
<p><strong>Bài học thiết kế:</strong> readiness của api hỏi cả Redis lẫn database. Một phụ thuộc chung hỏng thì <em>mọi</em> bản rời hàng cùng lúc, và thêm bản sao không giúp gì. Nếu một chức năng không cần Redis (ví dụ xem danh sách phòng), nó cũng sập theo. Cách sửa thường gặp: readiness chỉ hỏi thứ mà <em>không có thì không làm được gì</em>; phụ thuộc còn lại hỏng thì riêng đường đó trả 503.</p>

<h3>7. Diễn tập 4: mất dữ liệu — thứ Kubernetes không cứu</h3>
<p>PVC giữ dữ liệu qua việc Pod chết. Nó không giữ được dữ liệu qua một lệnh <code>DROP TABLE</code>: lệnh đó là một lần ghi hợp lệ. Chỉ bản sao lưu nằm <em>ngoài</em> ổ đó mới cứu được. App thu nhỏ không ghi vào bảng, nên bạn chèn dữ liệu bằng <code>psql</code>. Trên Windows hãy chạy trong WSL, vì chuyển hướng tệp nhị phân của PowerShell có thể làm hỏng tệp.</p>
<pre><code class="language-bash">kubectl -n drill exec db-0 -- psql -U app -d app -c "INSERT INTO booking(room) VALUES ('A1'),('B2'),('C3');"
kubectl -n drill exec db-0 -- psql -U app -d app -tAc "SELECT count(*) FROM booking;"
kubectl -n drill exec db-0 -- pg_dump -U app -d app -Fc > labflow.dump

kubectl -n drill exec db-0 -- psql -U app -d app -c "DROP TABLE booking;"
kubectl -n drill get pods -l app=api

kubectl -n drill exec -i db-0 -- pg_restore -U app -d app --clean --if-exists < labflow.dump
kubectl -n drill exec db-0 -- psql -U app -d app -tAc "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> tệp <code>labflow.dump</code> trên máy bạn có dung lượng khác 0; sau khi xoá bảng, Pod api <em>vẫn</em> READY 1/1 và người dùng giả vẫn 200; sau khi phục hồi, câu đếm ra lại đúng số trước khi xoá. <strong>Đạt khi:</strong> hai lần đếm bằng nhau.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mọi đèn xanh nên dữ liệu ổn".</strong> <code>/readyz</code> của app này chỉ thử <em>mở kết nối TCP</em> tới database. Bảng mất, probe vẫn đạt, smoke test của bài 11.3 vẫn qua. Muốn bắt được, phép thử phải đọc đúng thứ người dùng cần. Và một tệp dump chưa từng phục hồi thử thì chưa phải bản sao lưu.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">Deploy VPS 15.3 — Lùi bản, bản sao lưu đã từng phục hồi</a>: bản sao lưu phải được phục hồi thử. Trên cụm, nguyên tắc đó không đổi.</p></div>
<p>Sao lưu cả đối tượng lẫn volume bằng Velero thuộc <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">bài 5.4</a>.</p>

<h3>8. Diễn tập 5 và 6: mất node, và người sửa tay giữa đêm</h3>
<p><strong>Diễn tập 5.</strong> <code>drain</code> là lệnh dọn hết Pod khỏi một node để bảo trì. Giả thuyết: "db-0 sẽ chuyển sang node khác và chạy tiếp". Lệnh này đụng <em>mọi namespace</em> có Pod trên node đó, nên chỉ làm trên cụm tập. <code>drain</code> cũng từ chối xoá Pod "mồ côi" (không có bộ điều khiển nào quản, như <code>drill-probe</code>), nên xoá người dùng giả trước và tạo lại sau bằng lệnh ở mục 4.</p>
<pre><code class="language-bash">kubectl -n drill delete pod drill-probe --ignore-not-found
NODE="$(kubectl -n drill get pod db-0 -o jsonpath='{.spec.nodeName}')"
kubectl drain "$NODE" --ignore-daemonsets
kubectl -n drill get pod db-0 -o wide
kubectl -n drill describe pod db-0
kubectl uncordon "$NODE"
kubectl -n drill get pod db-0 -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>db-0</code> mới ở trạng thái Pending; phần Events của <code>describe</code> nói không node nào hợp, có nhắc tới việc ổ đĩa gắn với node khác (volume node affinity). Nếu <code>drain</code> từ chối vì có Pod dùng <code>emptyDir</code> (thư mục tạm), đọc xem đó là Pod nào rồi mới thêm <code>--delete-emptydir-data</code>; dữ liệu tạm của chúng sẽ mất. <strong>Đạt khi:</strong> sau <code>uncordon</code> (mở node lại), <code>db-0</code> Running và số dòng trong bảng không đổi.</p></div>
<p>Lý do: StorageClass mặc định của kind đặt ổ trên đĩa của đúng một node (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>). Pod đi được, ổ thì không. <code>redis</code> cũng dùng một ổ: nếu nó nằm cùng node, nó cũng Pending. Trên đám mây, ổ mạng thường gắn lại được sang node khác nhưng hay bị giới hạn trong một vùng; hãy đọc tài liệu StorageClass của nhà cung cấp.</p>
<p><strong>Nếu node chết đột ngột thì sao?</strong> Không dựng bù ngay. Mặc định Pod được gắn toleration (giấy phép ở lại) <code>tolerationSeconds=300</code> cho trạng thái node không sẵn sàng hoặc mất liên lạc, nên khoảng 5 phút sau khi phát hiện nó mới bị đuổi. Một StatefulSet như <code>db</code> còn thận trọng hơn: khi chưa chắc Pod cũ đã dừng, cụm không tự tạo Pod thứ hai cùng tên. Ngân sách gián đoạn (PDB) chỉ giữ chân việc dọn có chủ ý, không chặn được node cháy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>).</p>
<p><strong>Diễn tập 6</strong> làm trên <code>capstone-dev</code> của bài 11.3: đóng vai người trực sửa tay lúc nửa đêm.</p>
<pre><code class="language-bash">kubectl -n capstone-dev scale deploy/redis --replicas=0
kubectl -n capstone-dev get deploy redis -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> số bản mong muốn về 0 rồi được Argo CD đưa lại 1 vì <code>selfHeal</code> đang bật. <strong>Đạt khi:</strong> Deployment <code>redis</code> trở lại 1/1 mà bạn không sửa gì.</p></div>
<p>Hai mặt của một cơ chế: nó xoá được cú gõ nhầm, nhưng cũng xoá luôn bản vá khẩn bằng tay. Runbook (sổ tay xử lý) của bạn phải ghi: dưới GitOps, sửa bằng commit; muốn sửa tay thì tắt tự đồng bộ trước và nhớ bật lại.</p>

<h3>9. Đang rối thì nhìn gì trước</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Khách thấy gì?</span><span class="lz-d">Người dùng giả, mã lỗi, từ lúc nào.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Vừa đổi gì?</span><span class="lz-d"><code>rollout history</code>, <code>helm history</code>, <code>git log</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Pod ở trạng thái nào?</span><span class="lz-d">STATUS, READY, RESTARTS.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Cụm nói gì?</span><span class="lz-d"><code>describe</code>, events, <code>logs --previous</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Cầm máu trước</span><span class="lz-d">Quay lui nếu thay đổi gần nhất là nghi phạm. Tìm gốc sau.</span></div>
</div>
<table><thead><tr><th>Thấy</th><th>Nghĩ tới</th><th>Lệnh đầu tiên</th></tr></thead><tbody>
<tr><td>Pending</td><td>thiếu tài nguyên, ổ đĩa ghim node, node bị cordon (khoá không nhận Pod mới)</td><td><code>describe pod</code></td></tr>
<tr><td>ImagePullBackOff</td><td>sai tên hoặc tag, quên <code>kind load</code>, thiếu quyền kéo</td><td><code>describe pod</code></td></tr>
<tr><td>CrashLoopBackOff</td><td>app tự thoát, cấu hình sai, OOMKilled (bị giết vì quá trần RAM)</td><td><code>logs --previous</code></td></tr>
<tr><td>Running nhưng 0/1</td><td>readiness trượt, thường do phụ thuộc</td><td><code>describe pod</code> rồi gọi thử phụ thuộc</td></tr>
<tr><td>Mọi thứ xanh, khách vẫn lỗi</td><td>probe hỏi chưa đủ sâu, Ingress, DNS, NetworkPolicy</td><td>gọi từ trong cụm, từng chặng</td></tr>
</tbody></table>
<p>Cây đầy đủ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>.</p>

<h3>10. Soát cả dự án bằng một chương trình</h3>
<p>Diễn tập tìm lỗi bằng cách phá. Soát checklist tìm lỗi bằng cách đọc. Chương trình 01 dựng chart bằng <code>helm template</code> thật với values của prod, rồi áp các luật <em>bài này tự viết</em> (không phải công cụ chính thức).</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/01-soat-chart.mjs</code></pre>
<div class="out">soát bản dựng của chart 11.3 với values-prod.yaml (luật tự viết)
                      api     web     worker  db      redis   
tag ảnh cụ thể        đạt     đạt     đạt     đạt     đạt     
request + trần RAM    đạt     đạt     đạt     đạt     đạt     
readinessProbe        đạt     đạt     —       đạt     đạt     
4 trường restricted   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
không gắn token API   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
từ 2 bản trở lên      đạt     đạt     THIẾU   THIẾU   THIẾU   
có PDB                đạt     THIẾU   —       —       —       
NetworkPolicy chọn    THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
đạt    không có Secret nằm trong bản dựng
THIẾU  có việc sao lưu định kỳ (CronJob)
=&gt; 20 ô THIẾU</div>
<p>Chart đã đi qua ba bài mà vẫn còn 20 ô thiếu. Đó là bình thường: "chạy được" và "vận hành được" là hai mốc khác nhau. Không phải ô nào cũng phải xanh. <code>db</code> một bản là quyết định có thể chấp nhận cho đồ án, miễn bạn <em>nói ra được</em> rằng nó là điểm chết duy nhất và bạn có bản sao lưu.</p>

<h3>11. Sửa, rồi soát lại</h3>
<p>Thư mục <code>va/</code> chứa bản vá cho ba Deployment dùng image Node, một PDB cho <code>web</code>, và các NetworkPolicy. Chương trình 02 chồng chúng lên bản dựng bằng <code>kubectl kustomize</code> thật.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/02-va-roi-soat.mjs</code></pre>
<div class="out">netpol.yaml          NetworkPolicy/db NetworkPolicy/redis NetworkPolicy/api NetworkPolicy/web NetworkPolicy/worker
netpol-ingress.yaml  NetworkPolicy/tu-ingress-controller
pdb-web.yaml         PodDisruptionBudget/web

kubectl kustomize ra 23 đối tượng. Soát lại:
                      api     web     worker  db      redis   
tag ảnh cụ thể        đạt     đạt     đạt     đạt     đạt     
request + trần RAM    đạt     đạt     đạt     đạt     đạt     
readinessProbe        đạt     đạt     —       đạt     đạt     
4 trường restricted   đạt     đạt     đạt     THIẾU   THIẾU   
không gắn token API   đạt     đạt     đạt     THIẾU   THIẾU   
từ 2 bản trở lên      đạt     đạt     THIẾU   THIẾU   THIẾU   
có PDB                đạt     đạt     —       —       —       
NetworkPolicy chọn    đạt     đạt     đạt     đạt     đạt     
đạt    không có Secret nằm trong bản dựng
THIẾU  có việc sao lưu định kỳ (CronJob)
đạt    Ingress controller được mở cửa
=&gt; 8 ô THIẾU</div>
<p>Từ 20 còn 8. Tám ô còn lại là <em>nợ có ghi sổ</em>:</p>
<ul>
<li><code>db</code>, <code>redis</code> chưa siết quyền: image chính thức của chúng có bước khởi động riêng, siết mà chưa thử dễ làm database không lên. Làm riêng, thử riêng.</li>
<li><code>worker</code>, <code>db</code>, <code>redis</code> một bản: tăng số bản của database không phải là sửa một con số (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>).</li>
<li>Chưa có sao lưu định kỳ: bạn mới dump tay ở mục 7. Bản sao lưu phải rời khỏi cụm.</li>
</ul>
<p>Job <code>migrate</code> và <code>smoke</code> cũng chưa được soát: bộ luật chỉ nhìn Deployment và StatefulSet. Ghi điều đó ra, đừng để con số 8 làm bạn yên tâm quá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>runAsNonRoot</code> mà quên <code>runAsUser</code>.</strong> Dockerfile của bài 11.1 ghi <code>USER node</code>, là một cái <em>tên</em>. kubelet không đoán được tên đó có phải root không, nên từ chối chạy container với lời "image has non-numeric user". Bản vá của bài ghi rõ <code>runAsUser: 1000</code> (số của người dùng <code>node</code> trong image Node chính thức). Chi tiết ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">bài 8.3</a>.</p></div>
<p>Trong GitOps thật, những dòng này phải nằm trong <code>templates/</code> của chart và đi qua Git. Vá tay dưới đây chỉ để tập trên <code>drill</code>.</p>

<h3>12. Rào mạng: chặn đúng, không chặn nhầm</h3>
<p><strong>Liên tưởng:</strong> cửa nội bộ trong quán chỉ mở cho người có phận sự. NetworkPolicy (luật cho phép kết nối giữa các Pod) cũng thế. Chương trình 04 đọc <code>va/netpol.yaml</code> và vẽ bảng ai vào được đâu.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/04-ma-tran-mang.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels

từ &#92; tới  api     web     db      redis   
api       CHẶN    CHẶN    cho     cho     
worker    CHẶN    CHẶN    CHẶN    cho     
web       CHẶN    CHẶN    CHẶN    CHẶN    
migrate   CHẶN    CHẶN    cho     CHẶN    
smoke     cho     cho     CHẶN    CHẶN    
pod lạ    CHẶN    CHẶN    CHẶN    CHẶN    

đường CẦN mà bị chặn: không
đường THỪA còn mở:    không</div>
<p>Giờ thử quên người thợ kiểm hàng (smoke test):</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/04-ma-tran-mang.mjs smoke</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels

(thử: bỏ "smoke" khỏi mọi luật)

từ &#92; tới  api     web     db      redis   
api       CHẶN    CHẶN    cho     cho     
worker    CHẶN    CHẶN    CHẶN    cho     
web       CHẶN    CHẶN    CHẶN    CHẶN    
migrate   CHẶN    CHẶN    cho     CHẶN    
smoke     CHẶN    CHẶN    CHẶN    CHẶN    
pod lạ    CHẶN    CHẶN    CHẶN    CHẶN    

đường CẦN mà bị chặn: smoke → api, smoke → web
đường THỪA còn mở:    không</div>
<p>Siết an ninh xong mà không chạy lại phép thử là tự tạo sự cố: lần đồng bộ sau, Job PostSync (chạy sau đồng bộ) không gọi được <code>api</code> và bị ghi thất bại. Bảng không kể <code>drill-probe</code>, vốn được mở riêng để tập; bỏ dòng đó khi lên môi trường thật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoá luôn cửa chính.</strong> Khi một Pod đã bị policy chọn, mọi nguồn không được kể tên đều bị chặn, gồm cả Ingress controller (bộ nhận khách từ ngoài). Vì vậy <code>va/netpol-ingress.yaml</code> mở cho namespace <code>traefik</code>. Đó là <em>giả định</em> của bài: hãy xem controller của bạn nằm ở namespace nào rồi sửa.</p></div>
<p>Một phép thử "không vào được" chỉ có nghĩa khi bạn biết <em>trước đó nó vào được</em>. Vì vậy khối dưới chạy cùng một Pod <code>nghich</code> hai lần: lần đầu khi chưa có rào (đối chứng), lần sau khi đã dựng rào.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. đối chứng: db-0 phải 1/1, gỡ rào cũ nếu có, Pod lạ phải vào được</span>
kubectl -n drill get pod db-0
kubectl -n drill delete -f chay/k8s-11-4-tong-ket/va/netpol.yaml --ignore-not-found
kubectl -n drill run nghich --image=labflow-mini:1.0 --labels=app=nghich --restart=Never --env=HOST=db --env=PORT=5432 --command -- node --input-type=module -e "$(cat chay/k8s-11-4-tong-ket/thu-cong.mjs)"
kubectl -n drill wait --for=jsonpath='{.status.phase}'=Succeeded pod/nghich --timeout=60s
kubectl -n drill logs nghich
kubectl -n drill delete pod nghich

<span class="tok-comment"># 2. dựng rào và vá</span>
kubectl -n drill apply -f chay/k8s-11-4-tong-ket/va/netpol.yaml -f chay/k8s-11-4-tong-ket/va/pdb-web.yaml
for n in api web worker; do kubectl -n drill patch deploy "$n" --patch-file "chay/k8s-11-4-tong-ket/va/an-toan-$n.yaml"; done
for n in api web worker; do kubectl -n drill rollout status "deploy/$n"; done

<span class="tok-comment"># 3. thử lại bằng đúng Pod đó</span>
kubectl -n drill run nghich --image=labflow-mini:1.0 --labels=app=nghich --restart=Never --env=HOST=db --env=PORT=5432 --command -- node --input-type=module -e "$(cat chay/k8s-11-4-tong-ket/thu-cong.mjs)"
kubectl -n drill wait --for=jsonpath='{.status.phase}'=Succeeded pod/nghich --timeout=60s
kubectl -n drill logs nghich
kubectl -n drill get pods -l app=api
kubectl -n drill delete pod nghich</code></pre>
<p>Nếu đã xoá <code>drill-probe</code> ở diễn tập 5, hãy tạo lại nó trước khi chạy khối này.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>db-0</code> READY 1/1; lần thử đầu in <code>db:5432 OPEN</code>; rollout thành công với ba Deployment đã vá; lần thử sau in <code>db:5432 BLOCKED</code>; người dùng giả vẫn (hoặc trở lại) 200. kind thực thi NetworkPolicy từ bản v0.24.0; cụm cũ hơn nhận YAML nhưng không chặn. <strong>Đạt khi:</strong> trước khi có rào là <code>OPEN</code>, sau khi có rào là đúng <code>db:5432 BLOCKED</code>, trong khi <code>db-0</code> vẫn 1/1 và <code>api</code> vẫn READY 1/1.</p></div>
<table><thead><tr><th>Log của <code>nghich</code> sau khi dựng rào</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td><code>db:5432 BLOCKED</code></td><td>Gói tin bị bỏ im lặng. Cùng với lần <code>OPEN</code> trước đó, đây là bằng chứng rào có tác dụng.</td></tr>
<tr><td><code>db:5432 OPEN</code></td><td>Rào không chặn: chưa apply, nhãn không khớp, hoặc CNI không thực thi NetworkPolicy.</td></tr>
<tr><td><code>db:5432 ENOTFOUND</code></td><td>Không phân giải được tên: gõ sai HOST, hoặc <code>db</code> (Service headless) chưa có Pod sẵn sàng. Chưa thử được gì.</td></tr>
<tr><td><code>db:5432 ECONNREFUSED</code></td><td>Tới nơi nhưng không ai nghe cổng đó. Không chứng minh gì về rào trên kind.</td></tr>
</tbody></table>
<p>Xong buổi, dọn sân bằng <code>kubectl delete namespace drill</code>. Lệnh này xoá luôn PVC và dữ liệu tập, nên đọc lại ngữ cảnh trước khi gõ.</p>

<h3>13. Checklist cả khoá</h3>
<p>Mỗi dòng là một câu hỏi trả lời được bằng bằng chứng. Không có bằng chứng thì coi là "chưa".</p>
<table><thead><tr><th>Chương</th><th>Câu hỏi</th><th>Bằng chứng</th></tr></thead><tbody>
<tr><td>0 · cụm</td><td>Tôi đang đứng ở cụm nào?</td><td><code>kubectl config current-context</code>, <code>kubectl get nodes</code></td></tr>
<tr><td>1 · Pod, manifest</td><td>Mọi thứ đang chạy đều có tệp trong Git?</td><td>Argo CD <code>Synced</code> (thứ có trong Git khớp với cụm) <em>và</em> <code>kubectl get all,cm,secret,pvc,ingress -n &lt;ns&gt;</code> đối chiếu với Git / cây tài nguyên của Application</td></tr>
<tr><td>2 · Deployment</td><td>Quay lui được bản trước không?</td><td>đã làm thử diễn tập 2</td></tr>
<tr><td>3 · mạng</td><td>Service có địa chỉ Pod đứng sau? Có TLS ở cửa ngoài?</td><td><code>get endpointslices</code>, <code>get ingress</code></td></tr>
<tr><td>4 · cấu hình</td><td>Có mật khẩu nào trong Git hay trong image?</td><td>quét kho; Secret tạo ngoài Git hoặc được mã hoá</td></tr>
<tr><td>5 · dữ liệu</td><td>Lần phục hồi thử gần nhất là khi nào?</td><td>ngày, số dòng trước và sau</td></tr>
<tr><td>6 · sức khoẻ</td><td>Probe, request/limit, HPA, PDB đúng chưa?</td><td>chương trình 01 (readiness, request/trần RAM, PDB); liveness: đọc manifest; HPA: <code>kubectl get hpa</code> (cột TARGETS không được là <code>&lt;unknown&gt;</code>); <code>kubectl get pdb</code></td></tr>
<tr><td>7 · đưa lên</td><td>Một commit đi tới cụm bằng đường nào, ai duyệt?</td><td>lịch sử Application và <code>git log</code></td></tr>
<tr><td>8 · bảo mật</td><td>Pod lạ chạm được database không? App có quyền gì với API?</td><td>mục 12; <code>kubectl auth can-i --list --as=system:serviceaccount:drill:default -n drill</code></td></tr>
<tr><td>9 · quan sát</td><td>Ai biết trước khi khách phàn nàn? Có runbook không?</td><td>một cảnh báo đã kêu thử; tệp runbook</td></tr>
<tr><td>10 · vận hành</td><td>Cụm còn trong thời hạn hỗ trợ? Tốn bao nhiêu mỗi tháng?</td><td><code>kubectl version</code> so với trang releases; bảng chi phí</td></tr>
</tbody></table>
<p><strong>Dòng 1: <code>Synced</code> chưa đủ.</strong> <code>Synced</code> chỉ so những đối tượng mà Application đang quản: nó chứng minh những gì có trong Git khớp với cụm. Một Pod, Secret hay Deployment ai đó tạo tay ngoài Git vẫn để app <code>Synced</code>. Cả namespace <code>drill</code> thì Argo CD không hề nhìn tới. Muốn tìm thứ <em>thừa</em> phải liệt kê rồi đối chiếu. Thấy thứ không có trong Git thì phải giải thích được: Pod do Deployment sinh ra, ConfigMap <code>kube-root-ca.crt</code> do cụm tạo, PVC do StatefulSet tạo, Secret <code>labflow-secret</code> bạn cố ý tạo tay, và ở <code>drill</code> là Secret <code>sh.helm.release.*</code> do Helm ghi. Lưu ý <code>get all</code> không gồm mọi loại; NetworkPolicy, PDB hay Role phải gọi tên riêng.</p>
<p><strong>Dòng 6: chương trình 01 không soát hết.</strong> Nó không soát liveness (trong chart chỉ <code>api</code> có), và không báo gì khi thiếu HPA; nó chỉ đọc <code>minReplicas</code> để đếm số bản. HPA của chart chỉ bật với values của prod, nên ở <code>drill</code> lệnh <code>get hpa</code> không ra dòng nào.</p>
<p>Về dòng 10, có ví dụ ngay trên máy soạn: <code>kubectl</code> ở đó là 1.34.1, trong khi ngày 06/12/2026 dự án chỉ còn duy trì 1.37, 1.36 và 1.35. Công cụ cũ không tự báo cho bạn. Mỗi bản minor được vá khoảng một năm, nên nâng cấp là việc có lịch.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dữ liệu</span><span class="lz-v">Sao lưu rời cụm, đã phục hồi thử. Mất tầng này thì các tầng trên vô nghĩa.</span></div>
<div class="lz-layer"><span class="lz-k">đường lui</span><span class="lz-v">Rollback đã tập; migration tương thích ngược.</span></div>
<div class="lz-layer"><span class="lz-k">nhìn thấy</span><span class="lz-v">Smoke test, cảnh báo, log đủ để biết cái gì hỏng.</span></div>
<div class="lz-layer"><span class="lz-k">chịu lỗi</span><span class="lz-v">Số bản, probe, PDB, trần tài nguyên.</span></div>
<div class="lz-layer"><span class="lz-k">rào chắn</span><span class="lz-v">RBAC, Pod Security, NetworkPolicy.</span></div>
</div>
<p>Thiếu thời gian thì làm theo thứ tự từ trên xuống. Thứ tự này là lời khuyên của bài, không phải chuẩn của ai.</p>

<h3>14. Sự cố thật: cơ chế nào chặn, cơ chế nào không</h3>
<table><thead><tr><th>Chuyện thật</th><th>Kubernetes giúp</th><th>Kubernetes KHÔNG giúp</th></tr></thead><tbody>
<tr><td>cuongthai.com, 18/08/2026: dựng nhầm Dockerfile, backend khởi động lại vô tận, API 502 khoảng bảy phút</td><td>RollingUpdate + readiness giữ bản cũ phục vụ (diễn tập 2)</td><td>không biết ảnh sai trước khi bạn đưa lên</td></tr>
<tr><td>02/07/2026: bản build dở thiếu route, trả 404</td><td>Argo CD chạy Job smoke test sau mỗi lần đồng bộ</td><td>probe <code>/healthz</code> vẫn xanh; smoke phải kể đúng route</td></tr>
<tr><td>03/07/2026: hai deploy đua nhau, schema đi sau ảnh mới, lỗi 500</td><td>một nguồn sự thật trong Git, có thứ tự đồng bộ</td><td>migration không tương thích ngược vẫn hỏng</td></tr>
<tr><td>18/08/2026: hết đĩa giữa lúc deploy</td><td>kubelet dọn và đuổi Pod khi đĩa node cạn</td><td>không tự thêm đĩa; build vẫn nên ở ngoài node</td></tr>
<tr><td>10/10/2026: test với khoá R2 thật, rác lên bucket production</td><td>Secret riêng theo namespace</td><td>ai dán khoá prod vào dev thì cụm không biết</td></tr>
</tbody></table>
<p><strong>Datadog, 08/03/2023</strong> (blog chính thức của họ): một bản cập nhật bảo mật systemd tự áp lên nhiều máy ảo; khi dịch vụ mạng của hệ điều hành khởi động lại, nó xoá các route (đường đi) do CNI Cilium quản lý, làm các node mất liên lạc trên nhiều vùng. Bài học cho checklist: cập nhật tự động của <em>hệ điều hành node</em> cũng là một thay đổi, cần đi từng đợt.</p>
<p><strong>Reddit, 14/03/2023</strong> ("Pi-Day", liệt kê ở k8s.af): sập nhiều giờ sau khi nâng cụm từ 1.23 lên 1.24, vì cấu hình mạng chọn node theo một nhãn không còn ở bản mới. Bài học: diễn tập cả <em>nâng cấp</em>, trên một cụm giống thật.</p>
<p><strong>Góc kẻ xấu.</strong> Buổi diễn tập là lúc nên đóng vai họ. Chiếm được một Pod web, họ sẽ thử gì? Gọi thẳng <code>db</code> và <code>redis</code> (mục 12 chặn), đọc token của ServiceAccount (danh tính của Pod) để hỏi API server (tắt gắn token chặn), ghi thêm tệp độc vào container (<code>readOnlyRootFilesystem</code> làm khó). Tệp <code>labflow.dump</code> trên laptop cũng là toàn bộ database: đừng để nó vào Git, xoá khi tập xong.</p>
<p><strong>Nếu… thì sao?</strong> Nếu người trực duy nhất đang ngủ? Cảnh báo cần người thứ hai. Nếu GitHub không vào được? Argo CD không đọc được thay đổi mới; app đang chạy vẫn chạy, nhưng đường sửa bằng commit tạm mất, nên runbook cần ghi đường dự phòng. Nếu Secret bị xoá? Pod đang chạy chưa chết ngay, nhưng Pod mới đọc biến từ Secret đó sẽ không khởi động được.</p>

<h3>15. Với cuongthai.com: một VPS thì diễn tập thế nào</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. <strong>Không cần Kubernetes mới diễn tập được.</strong> Trên một bản sao ở máy nhà (không phải production), bạn tắt Redis bằng <code>docker compose stop redis</code> rồi xem API trả gì; dựng một database tạm và phục hồi bản sao lưu vào đó; thử đưa lên một ảnh cố tình hỏng rồi xem smoke test có chặn không.</p>
<table><thead><tr><th>Việc đang làm tay</th><th>Cơ chế tương ứng trên K8s</th></tr></thead><tbody>
<tr><td>tráo container, canh xem sống không</td><td>RollingUpdate + readiness</td></tr>
<tr><td>script deploy chạy tay, trình tự cố định</td><td>Argo CD + đợt đồng bộ</td></tr>
<tr><td>smoke test sau deploy</td><td>Job PostSync</td></tr>
<tr><td>cron dọn đĩa hằng tuần</td><td>kubelet dọn ảnh; log và volume vẫn phải tự quản</td></tr>
<tr><td>khởi động lại khi chết</td><td>kubelet + Deployment (Compose cũng có <code>restart</code>)</td></tr>
</tbody></table>
<p>Đáng chuyển sang cụm khi bạn cần chạy trên nhiều máy, nhiều người cùng đưa bản, hoặc một máy chết không được phép làm dịch vụ chết. Còn một VPS đủ tải và chấp nhận được vài phút gián đoạn thì Compose cộng với thói quen diễn tập vẫn là lựa chọn tốt. Chi phí so sánh ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">bài 10.2</a>.</p>

<h3>16. Bảo vệ dự án</h3>
<p>Ghi mỗi buổi diễn tập thành một biên bản. Chương trình 05 chỉ ra ô còn trống. Tệp mẫu <code>so-dien-tap.json</code> là ví dụ để bạn thay bằng quan sát của chính mình.</p>
<pre><code class="language-bash">node chay/k8s-11-4-tong-ket/05-cham-bien-ban.mjs</code></pre>
<div class="out">đủ     Tắt Redis
THIẾU  Xoá nhầm bảng booking: kiem_khoi_phuc, nguoi_lam
1/2 biên bản đủ</div>
<p>Chương trình thoát với mã 1 khi còn biên bản thiếu, nên cắm được vào CI (hệ tự kiểm mỗi lần đẩy mã). Nó chỉ kiểm <em>có điền</em>, không kiểm điền đúng.</p>
<table><thead><tr><th>Tiêu chí (tổng 10)</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Cả app lên được cụm từ Git, theo đúng tệp trong kho</td><td>2</td></tr>
<tr><td>Ít nhất bốn buổi diễn tập có giả thuyết và quan sát thật</td><td>2</td></tr>
<tr><td>Phục hồi dữ liệu thử thành công, có số dòng trước và sau</td><td>2</td></tr>
<tr><td>Checklist: ô thiếu giảm, ô còn lại có lý do</td><td>2</td></tr>
<tr><td>Trả lời được "vì sao" và "khi nào không cần Kubernetes"</td><td>2</td></tr>
</tbody></table>
<p>Nhờ bạn cùng nhóm hoặc một trợ lý AI đóng vai hội đồng với các câu này: Điểm chết duy nhất của hệ này là gì? Nếu database mất lúc 2 giờ sáng, bạn mất tối đa bao nhiêu dữ liệu? Vì sao readiness hỏi những thứ đó? Bạn đã đoán sai điều gì? Phần nào bạn cố tình chưa làm? Câu "tôi đã đoán sai chỗ này, và đã sửa thế này" thường thuyết phục hơn một bảng toàn xanh.</p>
<p>Đề tài của bạn khác LabFlow (phòng khám, cửa hàng, học trực tuyến, IoT) thì giữ nguyên khung: đổi tên service trong luật mạng và bộ soát, rồi viết lại sáu giả thuyết. Sau dự án, <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">chương 12</a> là phần mở rộng, và lộ trình <a href="/roadmap/kubernetes">Kubernetes</a> giúp bạn chọn bước tiếp.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Diễn tập có lịch, có người chỉ huy, báo trước cho đội liên quan. Thường bắt đầu ở staging (môi trường giống thật), chỉ lên production khi đã có cách dừng.</li>
<li>Runbook nằm trong Git cạnh manifest, được review như mã. Cảnh báo dẫn thẳng tới đoạn runbook tương ứng.</li>
<li>Dev thường chỉ đọc được production. Sửa đi qua pull request và GitOps; quyền khẩn cấp được ghi log.</li>
<li>Nâng cấp cụm theo lịch, thử trước ở môi trường thấp, đọc ghi chú API bị gỡ.</li>
<li>Sau sự cố có biên bản không đổ lỗi, việc phải làm có người nhận và hạn.</li>
<li>Là thực tập sinh: đừng tự bơm lỗi vào cụm công ty. Hỏi xin tham gia buổi diễn tập và làm người ghi chép.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Pod bị CrashLoopBackOff, bạn làm gì?"</strong><br>Mẫu: xem <code>describe</code> để biết mã thoát và sự kiện, đọc <code>logs --previous</code>, hỏi vừa đổi gì, nếu là bản mới thì quay lui trước.<br><em>Đào sâu:</em> vì sao phải <code>--previous</code>? Vì container hiện tại có thể vừa khởi động, lời trăng trối nằm ở lần chạy trước.<br><em>Lỗi hay gặp:</em> "xoá Pod cho nó chạy lại". Pod mới lỗi y hệt.</p>
<p><strong>2 (1–2 năm). "Deploy không downtime trên K8s ra sao?"</strong><br>Mẫu: RollingUpdate với <code>maxUnavailable</code> phù hợp, readiness đúng, tắt êm khi nhận SIGTERM, migration mở rộng trước thu hẹp sau, smoke test và đường lui.<br><em>Đào sâu:</em> vì sao có readiness rồi vẫn có thể rớt request? Vì việc gỡ Pod khỏi danh sách và gửi SIGTERM chạy song song, nên app đóng cổng ngay thì kết nối đến muộn bị từ chối. Chữa: <code>preStop</code> chờ vài giây (hoặc app trì hoãn đóng cổng sau SIGTERM); thời gian đó nằm trong <code>terminationGracePeriodSeconds</code> (mặc định 30 giây). Xem mục 6.<br><em>Lỗi hay gặp:</em> chỉ nói "K8s tự lo".</p>
<p><strong>3 (1–2 năm). "Một phụ thuộc chết, vì sao cả dịch vụ biến mất?"</strong><br>Mẫu: readiness hỏi phụ thuộc chung nên mọi bản rời Service cùng lúc.<br><em>Đào sâu:</em> vì sao càng không nên đưa phụ thuộc vào liveness? Vì khi đó cụm khởi động lại hàng loạt một app vốn khoẻ.<br><em>Lỗi hay gặp:</em> "tăng replicas".</p>
<p><strong>4 (3+ năm). "Bạn chứng minh hệ thống phục hồi được bằng cách nào?"</strong><br>Mẫu: diễn tập có bấm giờ, đo mất bao nhiêu dữ liệu (RPO, điểm phục hồi) và mất bao lâu (RTO, thời gian phục hồi), gồm cả trường hợp mất nguyên cụm.<br><em>Đào sâu:</em> vì sao GitOps chưa đủ? Git dựng lại được đối tượng, không dựng lại được dữ liệu và những Secret tạo ngoài Git.<br><em>Lỗi hay gặp:</em> "chúng tôi có backup" mà chưa từng phục hồi.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt dưới <code>chay/k8s-11-4-tong-ket/</code>. Hai tệp <code>an-toan-web.yaml</code> và <code>an-toan-worker.yaml</code> giống hệt tệp của api, chỉ đổi tên; tạo chúng bằng lệnh này sau khi lưu tệp api:</p>
<pre><code class="language-bash">cd chay/k8s-11-4-tong-ket/va
for n in web worker; do sed "s/name: api/name: $n/" an-toan-api.yaml > an-toan-$n.yaml; done
cd ../../..</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/lib.mjs</code></strong></p>
<pre><code class="language-javascript">// Phần dùng chung: dựng chart thật của bài 11.3 bằng helm, đọc YAML.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export const HERE = 'chay/k8s-11-4-tong-ket';
export const REPO = 'chay/k8s-11-3-gitops/repo';
const env = {
  ...process.env,
  KUBECONFIG: 'tmp/kubeconfig-trong',
  HELM_CACHE_HOME: 'tmp/helm/cache',
  HELM_CONFIG_HOME: 'tmp/helm/config',
  HELM_DATA_HOME: 'tmp/helm/data',
};
const run = (cmd, ...a) =&gt; execFileSync(cmd, a, { encoding: 'utf8', env });
export const parse = (text) =&gt; yaml.loadAll(text).filter(Boolean);
export const load = (file) =&gt; parse(fs.readFileSync(file, 'utf8'));
export const renderText = (valuesFile) =&gt; run('helm', 'template', 'labflow', &#96;&#36;{REPO}/labflow&#96;,
  ...(valuesFile ? ['-f', &#96;&#36;{REPO}/envs/&#36;{valuesFile}&#96;] : []));
export const kustomize = (dir) =&gt; run('kubectl', 'kustomize', dir);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/soat.mjs</code></strong></p>
<pre><code class="language-javascript">// Bộ soát checklist: luật TỰ VIẾT của bài, đọc manifest. Không phải công cụ của Kubernetes.
const WORKLOADS = ['Deployment', 'StatefulSet'];
const ORDER = ['api', 'web', 'worker', 'db', 'redis'];
const has = (obj, sel) =&gt; Object.entries(sel ?? {}).every(([k, v]) =&gt; obj?.[k] === v);

export function soat(docs) {
  const kind = (k) =&gt; docs.filter((d) =&gt; d.kind === k);
  const works = docs.filter((d) =&gt; WORKLOADS.includes(d.kind))
    .sort((a, b) =&gt; ORDER.indexOf(a.metadata.name) - ORDER.indexOf(b.metadata.name));
  const policies = kind('NetworkPolicy');
  const labels = (w) =&gt; w.spec.template.metadata.labels;
  const pod = (w) =&gt; w.spec.template.spec;
  const all = (w, test) =&gt; pod(w).containers.every(test);
  const replicas = (w) =&gt; kind('HorizontalPodAutoscaler')
    .find((h) =&gt; h.spec.scaleTargetRef.name === w.metadata.name)?.spec.minReplicas ?? w.spec.replicas ?? 1;
  const serves = (w) =&gt; kind('Service').some((s) =&gt; has(labels(w), s.spec.selector));

  const rules = [
    ['tag ảnh cụ thể', (w) =&gt; all(w, (c) =&gt; /:[^/]+$/.test(c.image) &amp;&amp; !c.image.endsWith(':latest'))],
    ['request + trần RAM', (w) =&gt; all(w, (c) =&gt; c.resources?.requests?.cpu &amp;&amp; c.resources?.requests?.memory &amp;&amp; c.resources?.limits?.memory)],
    ['readinessProbe', (w) =&gt; (serves(w) ? all(w, (c) =&gt; !!c.readinessProbe) : null)],
    ['4 trường restricted', (w) =&gt; all(w, (c) =&gt; {
      const s = c.securityContext ?? {}, p = pod(w).securityContext ?? {};
      return (s.runAsNonRoot ?? p.runAsNonRoot) === true &amp;&amp; s.allowPrivilegeEscalation === false
        &amp;&amp; !!s.capabilities?.drop?.includes('ALL') &amp;&amp; !!(s.seccompProfile ?? p.seccompProfile);
    })],
    ['không gắn token API', (w) =&gt; pod(w).automountServiceAccountToken === false],
    ['từ 2 bản trở lên', (w) =&gt; replicas(w) &gt;= 2],
    ['có PDB', (w) =&gt; (replicas(w) &gt;= 2 ? kind('PodDisruptionBudget').some((p) =&gt; has(labels(w), p.spec.selector.matchLabels)) : null)],
    ['NetworkPolicy chọn', (w) =&gt; policies.some((p) =&gt; has(labels(w), p.spec.podSelector.matchLabels))],
  ];

  const col = (s) =&gt; String(s).padEnd(8);
  const lines = [&#96;&#36;{''.padEnd(22)}&#36;{works.map((w) =&gt; col(w.metadata.name)).join('')}&#96;];
  let missing = 0;
  for (const [name, test] of rules) {
    const cells = works.map((w) =&gt; {
      const r = test(w);
      if (r === null) return col('—');
      if (!r) missing++;
      return col(r ? 'đạt' : 'THIẾU');
    });
    lines.push(&#96;&#36;{name.padEnd(22)}&#36;{cells.join('')}&#96;);
  }

  const whole = [
    ['không có Secret nằm trong bản dựng', kind('Secret').length === 0],
    ['có việc sao lưu định kỳ (CronJob)', kind('CronJob').length &gt; 0],
  ];
  if (kind('Ingress').length &amp;&amp; policies.length) {
    whole.push(['Ingress controller được mở cửa', policies.some((p) =&gt; p.spec.ingress?.some((r) =&gt; r.from?.some((f) =&gt; f.namespaceSelector)))]);
  }
  for (const [name, ok] of whole) {
    if (!ok) missing++;
    lines.push(&#96;&#36;{ok ? 'đạt  ' : 'THIẾU'}  &#36;{name}&#96;);
  }
  lines.push(&#96;=&gt; &#36;{missing} ô THIẾU&#96;);
  return lines.join('&#92;n');
}</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/01-soat-chart.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — dựng chart THẬT (helm template, values của prod) rồi soát bằng luật trong soat.mjs.
import { renderText, parse } from './lib.mjs';
import { soat } from './soat.mjs';

const values = process.argv[2] ?? 'values-prod.yaml';
console.log(&#96;soát bản dựng của chart 11.3 với &#36;{values} (luật tự viết)&#96;);
console.log(soat(parse(renderText(values))));</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/kustomization.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - render.yaml
  - netpol.yaml
  - netpol-ingress.yaml
  - pdb-web.yaml
patches:
  - path: an-toan-api.yaml
  - path: an-toan-web.yaml
  - path: an-toan-worker.yaml</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/an-toan-api.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  template:
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: api
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/netpol.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db
spec:
  podSelector:
    matchLabels: { app: db }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
        - podSelector: { matchLabels: { batch.kubernetes.io/job-name: migrate } }
      ports: [{ port: 5432 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
spec:
  podSelector:
    matchLabels: { app: redis }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: api } }
        - podSelector: { matchLabels: { app: worker } }
      ports: [{ port: 6379 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { batch.kubernetes.io/job-name: smoke } }
        - podSelector: { matchLabels: { app: drill-probe } }
      ports: [{ port: 3000 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web
spec:
  podSelector:
    matchLabels: { app: web }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector: { matchLabels: { batch.kubernetes.io/job-name: smoke } }
        - podSelector: { matchLabels: { app: drill-probe } }
      ports: [{ port: 3000 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker
spec:
  podSelector:
    matchLabels: { app: worker }
  policyTypes: ["Ingress"]
  ingress: []</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/netpol-ingress.yaml</code></strong></p>
<pre><code class="language-yaml"># Chỉ cần khi bật Ingress. Giả định controller nằm ở namespace tên traefik.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: tu-ingress-controller
spec:
  podSelector:
    matchExpressions:
      - { key: app, operator: In, values: ["api", "web"] }
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: traefik }
      ports: [{ port: 3000 }]</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/va/pdb-web.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: web }</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/02-va-roi-soat.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — chồng bản vá lên bản dựng bằng kubectl kustomize THẬT, rồi soát lại.
import fs from 'node:fs';
import { HERE, renderText, kustomize, parse, load } from './lib.mjs';
import { soat } from './soat.mjs';

fs.writeFileSync(&#96;&#36;{HERE}/va/render.yaml&#96;, renderText('values-prod.yaml'));
const docs = parse(kustomize(&#96;&#36;{HERE}/va&#96;));
for (const f of ['netpol.yaml', 'netpol-ingress.yaml', 'pdb-web.yaml']) {
  console.log(&#96;&#36;{f.padEnd(20)} &#36;{load(&#96;&#36;{HERE}/va/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(' ')}&#96;);
}
console.log(&#96;&#92;nkubectl kustomize ra &#36;{docs.length} đối tượng. Soát lại:&#96;);
console.log(soat(docs));</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/03-dien-tap.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — diễn tập không cần cụm: api THẬT của bài 11.1 + "Service" MÔ PHỎNG chỉ gửi khách tới Pod sẵn sàng.
import { spawn } from 'node:child_process';
import net from 'node:net';
import { renderText, parse } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/');
const dep = parse(renderText()).find((d) =&gt; d.kind === 'Deployment' &amp;&amp; d.metadata.name === 'api');
const probe = dep.spec.template.spec.containers[0].readinessProbe;
const period = probe.periodSeconds ?? 10;
const failAt = probe.failureThreshold ?? 3;
const okAt = probe.successThreshold ?? 1;
const { maxSurge, maxUnavailable } = dep.spec.strategy.rollingUpdate;
console.log(&#96;đọc từ chart: replicas=&#36;{dep.spec.replicas} period=&#36;{period}s failureThreshold=&#36;{failAt} maxSurge=&#36;{maxSurge} maxUnavailable=&#36;{maxUnavailable}&#96;);

const APP = 'chay/k8s-11-1-chuyen-doi/app/server.mjs';
const REDIS = 19912, DB = 19913;
const children = [], logs = {};
const fake = (port, reply) =&gt; new Promise((ok, fail) =&gt; {
  const s = net.createServer((c) =&gt; { c.on('error', () =&gt; {}); if (reply) c.on('data', () =&gt; c.write(reply)); });
  s.once('error', fail);
  s.listen(port, '127.0.0.1', () =&gt; ok(s));
});
const startPod = (name, port, extra = {}) =&gt; new Promise((ok) =&gt; {
  const p = spawn(process.execPath, [APP, 'api'], {
    env: { PORT: String(port), REDIS_HOST: '127.0.0.1', REDIS_PORT: String(REDIS), DB_HOST: '127.0.0.1', DB_PORT: String(DB), ...extra },
  });
  children.push(p);
  const pod = { name, port, ready: true, fails: 0, oks: 0, proc: p };
  logs[name] = '';
  p.stderr.on('data', (d) =&gt; { logs[name] += d; });
  p.stdout.once('data', () =&gt; ok(pod));
  p.once('close', (code) =&gt; { pod.exit = code; ok(pod); });
});
const get = async (port, path) =&gt; {
  try {
    return (await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, { signal: AbortSignal.timeout(2000) })).status;
  } catch {
    return 'mất kết nối';
  }
};

let pods = [], t = 0, turn = 0;
// kubelet: một vòng hỏi readiness cho từng Pod
async function kubelet() {
  for (const p of pods) {
    const ok = (await get(p.port, '/readyz')) === 200;
    p.oks = ok ? p.oks + 1 : 0;
    p.fails = ok ? 0 : p.fails + 1;
    if (p.fails &gt;= failAt) p.ready = false;
    if (p.oks &gt;= okAt) p.ready = true;
  }
}
// khách: 4 yêu cầu, chia vòng cho các Pod đang nằm trong danh sách sẵn sàng
async function traffic(label) {
  const list = pods.filter((p) =&gt; p.ready);
  const count = {};
  for (let i = 0; i &lt; 4; i++) {
    const code = list.length ? await get(list[turn++ % list.length].port, '/readyz') : 'không có Pod nhận';
    count[code] = (count[code] ?? 0) + 1;
  }
  const result = Object.entries(count).map(([k, v]) =&gt; &#96;&#36;{v}×&#36;{k}&#96;).join(', ');
  console.log(&#96;t=&#36;{String(t).padStart(2)}s &#36;{label.padEnd(26)} sẵn sàng=[&#36;{list.map((p) =&gt; p.name).join(' ')}] khách: &#36;{result}&#96;);
}
async function round(label) {
  t += period;
  await kubelet();
  await traffic(label);
}

const timer = setTimeout(() =&gt; { children.forEach((c) =&gt; c.kill('SIGKILL')); process.exit(2); }, 18000);
let redis, db;
try {
  redis = await fake(REDIS, '+PONG&#92;r&#92;n');
  db = await fake(DB);
  pods = [await startPod('api-1', 19910), await startPod('api-2', 19911)];

  console.log('&#92;n[A] giết api-1 (SIGKILL), kubelet chưa kịp biết');
  await round('trước khi phá');
  pods[0].proc.kill('SIGKILL');
  await new Promise((r) =&gt; pods[0].proc.once('close', r));
  await traffic('vừa giết api-1');
  pods[0].ready = false;
  await traffic('danh sách đã cập nhật');
  pods[0] = await startPod('api-1', 19910);
  await round('api-1 được chạy lại');

  console.log('&#92;n[B] bản mới cấu hình sai: REDIS_PORT=abc');
  const bad = await startPod('api-moi', 19914, { REDIS_PORT: 'abc' });
  console.log(&#96;api-moi thoát mã &#36;{bad.exit}: &#36;{logs['api-moi'].trim()}&#96;);
  console.log(&#96;maxUnavailable=&#36;{maxUnavailable}: Pod mới chưa sẵn sàng thì không được bớt Pod cũ&#96;);
  await round('rollout đứng lại');

  console.log('&#92;n[C] Redis tắt');
  await new Promise((r) =&gt; redis.close(r));
  for (let i = 1; i &lt;= failAt; i++) await round(&#96;Redis tắt, lượt hỏi &#36;{i}&#96;);
  console.log(&#96;liveness (/healthz) của api-1, api-2: &#36;{await get(19910, '/healthz')}, &#36;{await get(19911, '/healthz')}&#96;);
  redis = await fake(REDIS, '+PONG&#92;r&#92;n');
  await round('Redis bật lại');
} finally {
  clearTimeout(timer);
  children.forEach((c) =&gt; c.kill('SIGTERM'));
  redis?.close();
  db?.close();
}</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/04-ma-tran-mang.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — ai nói chuyện được với ai, theo đúng các NetworkPolicy trong va/netpol.yaml.
import { HERE, load } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/');
console.log('chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels&#92;n');
const without = process.argv[2];
let policies = load(&#96;&#36;{HERE}/va/netpol.yaml&#96;);
if (without) {
  policies = JSON.parse(JSON.stringify(policies));
  for (const p of policies) for (const r of p.spec.ingress) {
    r.from = r.from.filter((f) =&gt; !Object.values(f.podSelector.matchLabels).includes(without));
  }
  console.log(&#96;(thử: bỏ "&#36;{without}" khỏi mọi luật)&#92;n&#96;);
}
const match = (labels, sel) =&gt; Object.entries(sel).every(([k, v]) =&gt; labels[k] === v);
function allowed(from, to, port) {
  const mine = policies.filter((p) =&gt; match(to, p.spec.podSelector.matchLabels));
  if (mine.length === 0) return true; // không policy nào chọn Pod đích: mở
  return mine.some((p) =&gt; p.spec.ingress.some((r) =&gt;
    r.from.some((f) =&gt; match(from, f.podSelector.matchLabels)) &amp;&amp; r.ports.some((x) =&gt; x.port === port)));
}
const job = (name) =&gt; ({ 'batch.kubernetes.io/job-name': name });
const sources = { api: { app: 'api' }, worker: { app: 'worker' }, web: { app: 'web' }, migrate: job('migrate'), smoke: job('smoke'), 'pod lạ': { app: 'nghich' } };
const targets = [['api', 3000], ['web', 3000], ['db', 5432], ['redis', 6379]];
const needed = ['api&gt;db', 'api&gt;redis', 'worker&gt;redis', 'migrate&gt;db', 'smoke&gt;api', 'smoke&gt;web'];

console.log(&#96;&#36;{'từ &#92;&#92; tới'.padEnd(10)}&#36;{targets.map(([n]) =&gt; n.padEnd(8)).join('')}&#96;);
const broken = [], extra = [];
for (const [from, labels] of Object.entries(sources)) {
  const cells = targets.map(([to, port]) =&gt; {
    const ok = allowed(labels, { app: to }, port);
    const need = needed.includes(&#96;&#36;{from}&gt;&#36;{to}&#96;);
    if (need &amp;&amp; !ok) broken.push(&#96;&#36;{from} → &#36;{to}&#96;);
    if (!need &amp;&amp; ok &amp;&amp; from !== to) extra.push(&#96;&#36;{from} → &#36;{to}&#96;);
    return (ok ? 'cho' : 'CHẶN').padEnd(8);
  });
  console.log(&#96;&#36;{from.padEnd(10)}&#36;{cells.join('')}&#96;);
}
console.log(&#96;&#92;nđường CẦN mà bị chặn: &#36;{broken.join(', ') || 'không'}&#96;);
console.log(&#96;đường THỪA còn mở:    &#36;{extra.join(', ') || 'không'}&#96;);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/so-dien-tap.json</code></strong></p>
<pre><code class="language-json">[
  {
    "ten": "Tắt Redis",
    "gia_thuyet": "api rời khỏi Service, không khởi động lại, hàng đợi còn nguyên",
    "dieu_kien_dung": "sau 5 phút chưa bật lại được thì xoá namespace drill",
    "quan_sat": "api READY 0/1, RESTARTS không đổi, khách không gọi được",
    "kiem_khoi_phuc": "theo-doi.mjs in lại 200",
    "viec_sua": "tách readiness: Redis hỏng thì chỉ đường ghi trả 503",
    "nguoi_lam": "Cường"
  },
  {
    "ten": "Xoá nhầm bảng booking",
    "gia_thuyet": "readiness phát hiện được",
    "dieu_kien_dung": "không có tệp dump thì không được xoá",
    "quan_sat": "api vẫn READY 1/1 dù bảng đã mất",
    "kiem_khoi_phuc": "",
    "viec_sua": "thêm kiểm tra đọc bảng vào smoke test"
  }
]</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/05-cham-bien-ban.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — biên bản diễn tập thiếu ô nào? Sửa so-dien-tap.json rồi chạy lại.
import fs from 'node:fs';
import { HERE } from './lib.mjs';

const FIELDS = ['gia_thuyet', 'dieu_kien_dung', 'quan_sat', 'kiem_khoi_phuc', 'viec_sua', 'nguoi_lam'];
const records = JSON.parse(fs.readFileSync(process.argv[2] ?? &#96;&#36;{HERE}/so-dien-tap.json&#96;, 'utf8'));
let bad = 0;
for (const r of records) {
  const missing = FIELDS.filter((f) =&gt; !String(r[f] ?? '').trim());
  if (missing.length) bad++;
  console.log(&#96;&#36;{missing.length ? 'THIẾU' : 'đủ   '}  &#36;{r.ten}&#36;{missing.length ? &#96;: &#36;{missing.join(', ')}&#96; : ''}&#96;);
}
console.log(&#96;&#36;{records.length - bad}/&#36;{records.length} biên bản đủ&#96;);
process.exit(bad ? 1 : 0);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/theo-doi.mjs</code></strong></p>
<pre><code class="language-javascript">// Người dùng giả: gọi một đường dẫn đều đặn, chỉ in khi kết quả ĐỔI.
const url = process.env.URL ?? 'http://api:3000/readyz';
const every = Number(process.env.EVERY_MS ?? 1000);
const max = Number(process.env.MAX ?? Infinity);
let last, count = 0;
for (let n = 1; n &lt;= max; n++) {
  let got;
  try {
    got = String((await fetch(url, { signal: AbortSignal.timeout(2000) })).status);
  } catch (e) {
    got = e.cause?.code ?? e.name;
  }
  if (got !== last) {
    if (last) console.log(&#96;  ... &#36;{count} lần liên tiếp &#36;{last}&#96;);
    console.log(&#96;&#36;{process.env.NO_TIME ? '' : new Date().toISOString() + ' '}lần &#36;{n}: &#36;{got}&#96;);
    last = got;
    count = 0;
  }
  count++;
  await new Promise((r) =&gt; setTimeout(r, every));
}
console.log(&#96;  ... &#36;{count} lần liên tiếp &#36;{last}&#96;);</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/thu-cong.mjs</code></strong></p>
<pre><code class="language-javascript">// Thử mở một kết nối TCP: OPEN (vào được), BLOCKED (im lặng quá 3 giây) hoặc mã lỗi.
import net from 'node:net';
const host = process.env.HOST ?? 'db';
const port = Number(process.env.PORT ?? 5432);
const s = net.connect({ host, port });
const done = (word) =&gt; { console.log(&#96;&#36;{host}:&#36;{port} &#36;{word}&#96;); s.destroy(); };
s.setTimeout(3000, () =&gt; done('BLOCKED'));
s.once('connect', () =&gt; done('OPEN'));
s.once('error', (e) =&gt; done(e.code));</code></pre>
<p><strong><code>chay/k8s-11-4-tong-ket/06-thu-dung-cu.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — thử hai dụng cụ trước khi đem vào cụm: máy chủ giả trả 200, rồi 503 hai lần, rồi 200.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { HERE } from './lib.mjs';

let n = 0;
const server = http.createServer((req, res) =&gt; {
  n++;
  res.writeHead(n === 4 || n === 5 ? 503 : 200, { connection: 'close' });
  res.end();
});
const run = (file, env) =&gt; new Promise((ok) =&gt; {
  const p = spawn(process.execPath, [&#96;&#36;{HERE}/&#36;{file}&#96;], { env });
  let out = '';
  p.stdout.on('data', (d) =&gt; { out += d; });
  p.stderr.on('data', (d) =&gt; { out += d; });
  p.on('close', () =&gt; ok(out.trimEnd()));
});
const timer = setTimeout(() =&gt; process.exit(2), 10000);
try {
  await new Promise((ok, fail) =&gt; { server.once('error', fail); server.listen(19920, '127.0.0.1', ok); });
  console.log(await run('theo-doi.mjs', { URL: 'http://127.0.0.1:19920/', EVERY_MS: '50', MAX: '8', NO_TIME: '1' }));
  console.log(await run('thu-cong.mjs', { HOST: '127.0.0.1', PORT: '19920' }));
  console.log(await run('thu-cong.mjs', { HOST: '127.0.0.1', PORT: '19921' }));
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-soat-chart.mjs</code> với tham số <code>values-dev.yaml</code>. Trước khi chạy, đoán dòng "từ 2 bản trở lên" của <code>api</code> và <code>web</code>.</li>
<li>Chạy <code>04-ma-tran-mang.mjs migrate</code>. Viết một câu: lần cài hay đồng bộ sau sẽ hỏng ở đâu.</li>
<li>Trong <code>so-dien-tap.json</code>, điền hai ô còn thiếu bằng lời của bạn rồi chạy lại <code>05</code>.</li>
<li>Có cụm kind: làm diễn tập 3, ghi giả thuyết <em>trước</em> (sau bao lâu api thành 0/1, RESTARTS có tăng không), rồi thêm một biên bản thứ ba. Chưa có cụm: sửa <code>03-dien-tap.mjs</code> để ở đoạn [C] tắt rồi bật lại cổng database giả thay vì Redis (nhãn in ra vẫn ghi "Redis" nếu bạn không sửa chữ), đoán kết quả rồi chạy.</li>
</ol><p><strong>Đạt khi:</strong></p><ul>
<li>Bài 1: bạn đã ghi dự đoán trước, và bảng in ra có <code>api</code>, <code>web</code> là "THIẾU" ở dòng "từ 2 bản trở lên"; bạn giải thích được vì sao dòng "có PDB" là "—".</li>
<li>Bài 2: chương trình 04 in <code>migrate → db</code> ở dòng "CẦN mà bị chặn", và câu của bạn nêu được Job nào hỏng.</li>
<li>Bài 3: chương trình 05 in mọi biên bản là "đủ", mã thoát 0.</li>
<li>Bài 4, có cụm: <code>05</code> in <code>3/3 biên bản đủ</code> và hai Pod api đã READY 1/1 trở lại. Chưa có cụm: đoạn [C] in kết quả sau khi bạn đã ghi dự đoán, và dòng cuối trở lại <code>4×200</code>.</li>
</ul></div>
<p><strong>✅ Lời giải tham khảo (làm xong mới đọc — dừng ở đây nếu chưa làm)</strong></p>
<p><strong>Bài 1.</strong> values của dev đặt <code>api</code> và <code>web</code> 1 bản, nên cả hai "THIẾU". Dòng PDB là "—" vì bộ soát chỉ đòi PDB khi có từ 2 bản. Tổng 21 ô: 4 dòng × 5 workload, cộng 1 ô thiếu sao lưu định kỳ.</p>
<div class="out">soát bản dựng của chart 11.3 với values-dev.yaml (luật tự viết)
                      api     web     worker  db      redis   
tag ảnh cụ thể        đạt     đạt     đạt     đạt     đạt     
request + trần RAM    đạt     đạt     đạt     đạt     đạt     
readinessProbe        đạt     đạt     —       đạt     đạt     
4 trường restricted   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
không gắn token API   THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
từ 2 bản trở lên      THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
có PDB                —       —       —       —       —       
NetworkPolicy chọn    THIẾU   THIẾU   THIẾU   THIẾU   THIẾU   
đạt    không có Secret nằm trong bản dựng
THIẾU  có việc sao lưu định kỳ (CronJob)
=&gt; 21 ô THIẾU</div>
<p><strong>Bài 2.</strong> Đường <code>migrate → db</code> bị chặn, nên Job <code>migrate</code> không nối được database. Trong chart, initContainer <code>wait-db</code> sẽ lặp <code>pg_isready</code> cho tới khi Job quá <code>activeDeadlineSeconds: 180</code> và thất bại; lần <code>helm upgrade</code> hay lần đồng bộ đó hỏng theo.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
chỉ xét chiều VÀO, trong cùng một namespace, chỉ podSelector.matchLabels

(thử: bỏ "migrate" khỏi mọi luật)

từ &#92; tới  api     web     db      redis   
api       CHẶN    CHẶN    cho     cho     
worker    CHẶN    CHẶN    CHẶN    cho     
web       CHẶN    CHẶN    CHẶN    CHẶN    
migrate   CHẶN    CHẶN    CHẶN    CHẶN    
smoke     cho     cho     CHẶN    CHẶN    
pod lạ    CHẶN    CHẶN    CHẶN    CHẶN    

đường CẦN mà bị chặn: migrate → db
đường THỪA còn mở:    không</div>
<p><strong>Bài 3.</strong> Hai ô còn thiếu nằm ở biên bản "Xoá nhầm bảng booking": <code>kiem_khoi_phuc</code> (ví dụ "đếm lại bảng booking, bằng số trước khi xoá") và <code>nguoi_lam</code> (tên của bạn). Trước khi điền:</p>
<div class="out">đủ     Tắt Redis
THIẾU  Xoá nhầm bảng booking: kiem_khoi_phuc, nguoi_lam
1/2 biên bản đủ</div>
<p>Sau khi điền:</p>
<div class="out">đủ     Tắt Redis
đủ     Xoá nhầm bảng booking
2/2 biên bản đủ</div>
<p><strong>Bài 4.</strong> Tắt database cho kết quả đoạn [C] giống tắt Redis: hai lượt đầu 503, tới lượt thứ ba không còn Pod nhận, liveness vẫn 200 (không ai bị khởi động lại), bật lại thì hồi. Lý do: <code>/readyz</code> hỏi cả hai. Để làm, trong đoạn [C] đổi <code>redis.close(r)</code> thành <code>db.close(r)</code>, và đổi dòng bật lại thành <code>db = await fake(DB);</code>. Chữ in ra vẫn ghi "Redis" vì bạn chưa sửa nhãn. Có cụm thì kết quả cần thấy là ô "cần thấy" của diễn tập 3 ở mục 6.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
đọc từ chart: replicas=2 period=5s failureThreshold=3 maxSurge=1 maxUnavailable=0

[A] giết api-1 (SIGKILL), kubelet chưa kịp biết
t= 5s trước khi phá              sẵn sàng=[api-1 api-2] khách: 4×200
t= 5s vừa giết api-1             sẵn sàng=[api-1 api-2] khách: 2×200, 2×mất kết nối
t= 5s danh sách đã cập nhật      sẵn sàng=[api-2] khách: 4×200
t=10s api-1 được chạy lại        sẵn sàng=[api-1 api-2] khách: 4×200

[B] bản mới cấu hình sai: REDIS_PORT=abc
api-moi thoát mã 1: FATAL REDIS_PORT="abc" is not a number
maxUnavailable=0: Pod mới chưa sẵn sàng thì không được bớt Pod cũ
t=15s rollout đứng lại           sẵn sàng=[api-1 api-2] khách: 4×200

[C] Redis tắt
t=20s Redis tắt, lượt hỏi 1      sẵn sàng=[api-1 api-2] khách: 4×503
t=25s Redis tắt, lượt hỏi 2      sẵn sàng=[api-1 api-2] khách: 4×503
t=30s Redis tắt, lượt hỏi 3      sẵn sàng=[] khách: 4×không có Pod nhận
liveness (/healthz) của api-1, api-2: 200, 200
t=35s Redis bật lại              sẵn sàng=[api-1 api-2] khách: 4×200</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Game day (buổi diễn tập sự cố)</span><span class="v">Chủ động bơm lỗi có kế hoạch để kiểm giả thuyết.</span></div>
<div class="kv"><span class="k">Blast radius (bán kính ảnh hưởng)</span><span class="v">Phạm vi tối đa một lỗi hay một lệnh có thể làm hại.</span></div>
<div class="kv"><span class="k">Drain / cordon (dọn node / khoá node)</span><span class="v">Đuổi Pod khỏi node / không cho xếp Pod mới vào.</span></div>
<div class="kv"><span class="k">Rollback (quay lui)</span><span class="v">Đưa về bản trước đã chạy được; không trả lại dữ liệu.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay xử lý)</span><span class="v">Các bước làm sẵn cho một triệu chứng.</span></div>
<div class="kv"><span class="k">RPO / RTO (điểm / thời gian phục hồi)</span><span class="v">Chấp nhận mất bao nhiêu dữ liệu / ngừng bao lâu.</span></div>
<div class="kv"><span class="k">Single point of failure (điểm chết duy nhất)</span><span class="v">Một thứ hỏng là cả hệ hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Diễn tập là giả thuyết, điều kiện dừng, một lỗi, quan sát từ phía khách, khôi phục có kiểm, ghi việc phải sửa.</li>
<li>Deployment và readiness che được Pod chết và bản lỗi, nhưng một phụ thuộc chung chết có thể rút hết mọi bản cùng lúc.</li>
<li>PVC không phải bản sao lưu; probe xanh không chứng minh dữ liệu còn.</li>
<li>Ổ đĩa ghim vào node thì Pod không đi theo node khác được.</li>
<li>Siết bảo mật xong phải chạy lại phép thử, vì rào chắn sai cũng là sự cố.</li>
<li>Checklist có giá trị khi mỗi dòng có bằng chứng và mỗi ô thiếu có lý do.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Gián đoạn</span><span class="lc-sub">Gián đoạn tự nguyện và không tự nguyện, drain và PodDisruptionBudget.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Vòng đời Pod</span><span class="lc-sub">Probe, khởi động lại và CrashLoopBackOff, quy tắc đứng sau diễn tập 1 đến 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — NetworkPolicy</span><span class="lc-sub">Các selector kết hợp ra sao và chuyện gì xảy ra khi Pod đã bị chọn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Các bản phát hành Kubernetes</span><span class="lc-sub">Xem bản nào còn được duy trì trước khi nâng cấp.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Datadog — sự cố 08/03/2023</span><span class="lc-sub">Bài tường thuật chính thức về bản cập nhật làm đứt mạng giữa các node.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Chuyện hỏng hóc Kubernetes</span><span class="lc-sub">Danh mục báo cáo sự cố công khai; nguồn ý tưởng cho buổi diễn tập mới.</span></span>
</a>
</div>
`,
    },
  ],
};
