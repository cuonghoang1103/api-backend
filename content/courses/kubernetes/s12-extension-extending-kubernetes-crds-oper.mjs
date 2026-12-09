/**
 * kubernetes — Chapter 12 — (Extension) Extending Kubernetes: CRDs, operators and service mesh / Chương 12 — (Mở rộng) Mở rộng Kubernetes: CRD, operator và service mesh
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T05:03. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 12 — (Extension) Extending Kubernetes: CRDs, operators and service mesh|||Chương 12 — (Mở rộng) Mở rộng Kubernetes: CRD, operator và service mesh",
  description: "Học sau dự án cuối khoá: khi API có sẵn không đủ, và khi mạng giữa các service cần một lớp riêng.",
  lessons: [
    {
      title: "12.1 — Custom resources: CRDs, schemas and kubectl for your own objects|||12.1 — Tài nguyên tự định nghĩa: CRD, schema và kubectl cho đối tượng của riêng bạn",
      slug: "k8s-12-1-crd",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết CRD PhongLab cho LabFlow: khi nào hơn ConfigMap, openAPIV3Schema và CEL, cột kubectl, RBAC, phiên bản và conversion webhook.",
      content: `${SL('k8s-12-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Custom resources</span>
<h2>A CRD teaches the API server a new kind of object, but it only stores and checks it — it does no work for you</h2>
<p class="lead">How can you type <code>kubectl get phonglabs</code> and have the cluster refuse a lab room that declares more computers than seats? After this lesson you can write a CRD with a strict schema, use kubectl on your own objects, and change versions without losing data.</p>
<p>This is an extension chapter, to study after the capstone. You need Node 22 or later, <code>npm install js-yaml@4</code> and <code>kubectl</code>. The programs need <em>no cluster</em>. The real commands need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The output shown comes from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1 — that release is out of support, so use a supported one). <code>PhongLab</code> means "lab room"; <code>toa</code> is the building, <code>sucChua</code> the capacity, <code>soMay</code> the number of computers, <code>gio</code> the opening hours, <code>baoTri</code> under maintenance. The programs print Vietnamese; the text explains each result. Full source of every program is in section 10.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2 — validating input at the door</a> and <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">4.2 — versioning strategies</a>: bad data should be stopped at the door by a schema (a description of the data's shape), and changing a contract must keep old clients working. This lesson does not teach those ideas again. It does both when the "door" is the Kubernetes API server and you write no Express code.</p></div>

<h3>1. The picture: a new form template in the manager's filing cabinet</h3>
<p>Since chapter 1 you have used built-in kinds: Pod, Deployment, Service, ConfigMap. LabFlow has something the cluster does not know: a <strong>lab room</strong>, with a building, a capacity, a number of computers and opening hours.</p>
<p><strong>Analogy:</strong> the management of a restaurant chain accepts only pre-printed forms. You want a new "banquet room" form. You submit the <em>design of the form</em>: which boxes exist, which are mandatory, which accept only numbers. From then on the front desk accepts the new form, checks every box, and files it.</p>
<div class="kv-grid">
<div class="kv"><span class="k">CRD — CustomResourceDefinition</span><span class="v">The design of the form. It is itself a cluster-scoped object.</span></div>
<div class="kv"><span class="k">Custom resource (CR)</span><span class="v">One filled-in form, for example room <code>p201</code>.</span></div>
<div class="kv"><span class="k">Controller</span><span class="v">The person who reads forms and acts on them. A CRD does <em>not</em> bring this person.</span></div>
</div>
<p><strong>Where you are in the cluster:</strong> everything in this lesson happens in the <strong>API server</strong> (the front door for every request) and <strong>etcd</strong> (the store of cluster state). The scheduler, kubelet, kube-proxy and CoreDNS never touch a PhongLab.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you</span><span class="lz-t">kubectl apply phong-p201.yaml</span><span class="lz-d">The request goes to the REST path of the new API group.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">who are you, are you allowed</span><span class="lz-d">Authentication, then RBAC (role-based access control), as for a Pod.</span></div>
<div class="lz-step"><span class="lz-k">3 · API server</span><span class="lz-t">read according to the schema</span><span class="lz-d">Handle unknown fields, fill in default values.</span></div>
<div class="lz-step"><span class="lz-k">4 · API server</span><span class="lz-t">validation and admission</span><span class="lz-d">Types, ranges, CEL rules; admission control may modify or reject.</span></div>
<div class="lz-step"><span class="lz-k">5 · etcd</span><span class="lz-t">store the form</span><span class="lz-d">That is all. Action needs a controller (lesson 12.2).</span></div>
</div>

<h3>2. When you need a new object instead of a ConfigMap</h3>
<p>The cheapest place for room data is a ConfigMap from <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>. But a ConfigMap is only a bag of "name → string" pairs. Generate one full of rubbish with the real kubectl:</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/01-configmap-nhan-rac.mjs</code></pre>
<div class="out">$ kubectl create configmap phong-p201 --from-literal=... --dry-run=client -o yaml
apiVersion: v1
data:
  soMay: "-3"
  sucChua: bốn mươi
  toa: Z
kind: ConfigMap
metadata:
  name: phong-p201

$ kubectl apply --help   (trích tuỳ chọn --validate)
--validate='strict':
Must be one of: strict (or true), warn, ignore (or false). "true" or "strict" will use a schema to validate the input and fail the request if invalid.</div>
<p>Building <code>Z</code> does not exist, the capacity is the words "forty" in Vietnamese, the computer count is negative. Nothing complains, because a ConfigMap has no idea what a lab room is. The error shows up when the app reads it, possibly at midnight.</p>
<table><thead><tr><th>Question</th><th>ConfigMap</th><th>Custom resource</th></tr></thead><tbody>
<tr><td>What is the data</td><td>A config file or a few strings for your own app</td><td>A "thing" with a name, fields and many instances</td></tr>
<tr><td>Who reads it</td><td>Pods, through environment variables or mounted files</td><td>Controllers and tools, through the Kubernetes API</td></tr>
<tr><td>Does the cluster check it</td><td>Not for your meaning</td><td>Yes, against your schema</td></tr>
<tr><td>kubectl</td><td><code>get configmap</code>, generic columns</td><td><code>get phonglabs</code>, own columns, <code>explain</code></td></tr>
<tr><td>Cost</td><td>Almost none</td><td>Cluster-level rights to install, versions and a controller to look after</td></tr>
</tbody></table>
<p>The official guidance: if there is a well-known config file format (such as <code>mysql.cnf</code> or <code>pom.xml</code>), use a ConfigMap. If you want Kubernetes client libraries and CLIs to create and update a new thing, consider a custom resource.</p>
<p>Do not push all data in there either. Custom resources live in etcd next to the state of the whole cluster, and the documentation warns against using them for large amounts of data. For LabFlow:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API port, log level, feature switches</div><div class="lz-nsub">ConfigMap. Only your app reads it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lab rooms declared by the infrastructure team in Git</div><div class="lz-nsub">A candidate for a CRD: few records, rare changes, needs review, may get a controller.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Each room booking by a student</div><div class="lz-nsub">PostgreSQL. Business data, many writes, needs joins and transactions.</div></div></div>
</div>
<p><strong>What if your team project only has an admin web page to add and edit rooms?</strong> Then rooms are a PostgreSQL table. A CRD does not replace an application database.</p>
<p>There is another extension route, <strong>API aggregation</strong> (plugging in a separate API server that you write). It is more flexible (for example you choose the storage) but you must write and operate one more service. With a CRD the API server does the work, so beginners start there.</p>

<h3>3. Anatomy of the PhongLab CRD</h3>
<p>The full file, read top-down; section 4 explains the <code>schema</code> part.</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
    categories: [labflow]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: Gio
          type: string
          jsonPath: .spec.gio
          priority: 1
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      selectableFields:
        - jsonPath: .spec.toa
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer</code></pre>
<table><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>metadata.name</code></td><td>Must be <code>&lt;plural&gt;.&lt;group&gt;</code></td></tr>
<tr><td><code>spec.group</code></td><td>API group, based on your domain so you do not collide with others</td></tr>
<tr><td><code>spec.scope</code></td><td><code>Namespaced</code> or <code>Cluster</code></td></tr>
<tr><td><code>names.kind</code> / <code>plural</code> / <code>singular</code></td><td>Name in YAML / in the REST path / on the CLI</td></tr>
<tr><td><code>names.shortNames</code></td><td>Short form: <code>kubectl get pl</code></td></tr>
<tr><td><code>names.categories</code></td><td>Group alias: <code>kubectl get labflow</code></td></tr>
<tr><td><code>versions[].served</code></td><td>Whether this version is served by the API</td></tr>
<tr><td><code>versions[].storage</code></td><td>Version used to write to etcd; exactly <strong>one</strong> is <code>true</code></td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-12-1-crd/02-doc-yaml.mjs</code></pre>
<div class="out">crd-phonglab-v2.yaml     CustomResourceDefinition/phonglabs.labflow.example.com
crd-phonglab.yaml        CustomResourceDefinition/phonglabs.labflow.example.com
phong-go-sai.yaml        PhongLab/p410
phong-p201.yaml          PhongLab/p201
phong-sai.yaml           PhongLab/p999, PhongLab/p305
phonglab-configmap.yaml  ConfigMap/phong-p201
rbac-phonglab.yaml       ClusterRole/phonglab-view, ClusterRole/phonglab-edit

metadata.name          = phonglabs.labflow.example.com
plural + "." + group   = phonglabs.labflow.example.com
đường REST             = /apis/labflow.example.com/v1alpha1/namespaces/&lt;ns&gt;/phonglabs</div>
<p>Old tutorials often use <code>apiextensions.k8s.io/v1beta1</code>. It was removed in Kubernetes 1.22; use <code>apiextensions.k8s.io/v1</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing that once the CRD is applied the cluster "manages lab rooms".</strong> A CRD only adds a kind to the API. If you declare <code>baoTri: true</code>, the cluster stores exactly that; it does not block bookings or send email. Without a controller the form sits in the cabinet. Avoid it: before using a new kind, ask "who reads it?" and check that controller is running.</p></div>

<h3>4. openAPIV3Schema: let the API server check the form for you</h3>
<p><strong>openAPIV3Schema</strong> describes the shape of the object in the style of OpenAPI v3. With <code>apiextensions.k8s.io/v1</code> it must be a <strong>structural schema</strong>: the root, every field and every array item declare a <code>type</code> (apart from a few explicitly marked exceptions).</p>
<table><thead><tr><th>Keyword</th><th>What it stops or does in PhongLab</th></tr></thead><tbody>
<tr><td><code>type</code></td><td><code>sucChua: "40"</code> (a string) is rejected, an integer is required</td></tr>
<tr><td><code>required</code></td><td>Missing <code>toa</code>, <code>sucChua</code> or <code>gio</code> is rejected</td></tr>
<tr><td><code>enum</code></td><td>The building is A or B only</td></tr>
<tr><td><code>minimum</code> / <code>maximum</code></td><td>Capacity from 1 to 60</td></tr>
<tr><td><code>pattern</code></td><td>A regular expression for <code>gio</code></td></tr>
<tr><td><code>maxItems</code> / <code>maxLength</code></td><td>Size limits for arrays and strings</td></tr>
<tr><td><code>default</code></td><td>An omitted <code>baoTri</code> becomes <code>false</code></td></tr>
</tbody></table>
<p>Not every OpenAPI keyword is allowed. For example <code>$ref</code> cannot be set, and <code>additionalProperties: false</code> is forbidden. Unknown fields are handled by a different mechanism, below.</p>
<h4>How to read the nested structure of the schema</h4>
<p>The YAML in section 3 is long because the schema nests. Read it from the outside in; three keywords are enough to find your way. Here is a trimmed excerpt of that same CRD:</p>
<pre><code class="language-yaml">openAPIV3Schema:
  type: object                  <span class="tok-comment"># the root is an object</span>
  properties:                   <span class="tok-comment"># lists the CHILD fields of the object just above (here: spec)</span>
    spec:
      type: object
      required: [toa, sucChua]  <span class="tok-comment"># required sits on the PARENT object and names the mandatory child fields</span>
      properties:
        sucChua:
          type: integer
        thietBi:
          type: array
          items:                <span class="tok-comment"># items describes ONE element of the array, not the whole array</span>
            type: string
            maxLength: 40</code></pre>
<p>Rule of thumb: <code>properties</code> goes one level down into an object, <code>items</code> goes one level down into an array, and <code>required</code> does not go down at all: it only lists names at the level where it stands. To add a field <code>tang</code> to <code>spec</code> (see Practice), put it under <code>spec.properties</code> and add its name to the <code>required</code> of <code>spec</code>, not of the root.</p>
<h4>Unknown fields: pruned, warned or rejected</h4>
<p><strong>Pruning</strong>: a field that is not in the schema is dropped before saving. If you type <code>baotri</code> instead of <code>baoTri</code>, the outcome depends on the server-side <strong>field validation</strong> level:</p>
<table><thead><tr><th>Level</th><th>Result</th><th>Who uses it by default</th></tr></thead><tbody>
<tr><td><code>Strict</code></td><td>The whole request is rejected</td><td>kubectl (<code>--validate=strict</code>)</td></tr>
<tr><td><code>Warn</code></td><td>Accepted, unknown field dropped, with a warning</td><td>The API server when the client says nothing</td></tr>
<tr><td><code>Ignore</code></td><td>Dropped silently</td><td>Only when you ask for it</td></tr>
</tbody></table>
<p>So kubectl users are protected, while code that calls the API itself can lose a field and get only a warning nobody reads.</p>
<h4>Rules across fields: CEL</h4>
<p><code>maximum</code> looks at one field. "No more computers than seats" needs two. Use <code>x-kubernetes-validations</code> with <strong>CEL</strong> (Common Expression Language), stable since Kubernetes 1.29. Inside a rule, <code>self</code> is the value where the rule is attached.</p>
<p>A rule that mentions <code>oldSelf</code> (the previous value) is a <strong>transition rule</strong>: it runs only on <em>update</em>, never on create. <code>self == oldSelf</code> on <code>toa</code> means "once declared, the building cannot change".</p>
<p>One correct form and two wrong ones:</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p201
spec:
  toa: A
  sucChua: 40
  soMay: 36
  gio: "07:00-21:00"
  thietBi: [may-chieu, bang-trang]</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p999
spec:
  toa: Z
  sucChua: "40"
  gio: "7h-21h"
  succhua: 40
---
apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p305
spec:
  toa: B
  sucChua: 30
  soMay: 45
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-bash">node chay/k8s-12-1-crd/03-kiem-schema.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Extend the Kubernetes API with CustomResourceDefinitions

== tạo p201
  điền mặc định : spec.baoTri=false
  kết quả       : NHẬN

== tạo p999
  điền mặc định : spec.soMay=0, spec.baoTri=false
  trường lạ     : spec.succhua (bị cắt nếu không ai chặn)
  kết quả       : TỪ CHỐI
   - spec.toa: chỉ nhận A|B, nhận "Z"
   - spec.sucChua: phải là integer, nhận "40"
   - spec.gio: không khớp pattern, nhận "7h-21h"

== tạo p305
  điền mặc định : spec.baoTri=false
  kết quả       : TỪ CHỐI
   - spec: soMay không được lớn hơn sucChua

== sửa p201: đổi toà A -&gt; B
  kết quả       : TỪ CHỐI
   - spec.toa: không được đổi toà của một phòng</div>
<div class="callout warn"><p><strong>Unlike real kubectl:</strong> room p999 also carries the unknown field <code>succhua</code>. The simulation lists it next to the three schema errors, but kubectl validates in Strict mode by default, so the API server rejects the request at the decoding step with only <code>unknown field "spec.succhua"</code> and you will not see the other three. To see them, delete the <code>succhua</code> line or use <code>--validate=ignore</code> (see section 7).</p></div>
<p>In the output, <em>TỪ CHỐI</em> means rejected and <em>NHẬN</em> accepted. This is a simulation that reads the CRD above. It keeps these rules: types, <code>required</code>, <code>enum</code>, ranges, <code>pattern</code>, defaults, pruning, transition rules. It <em>ignores</em> admission, a real CEL engine (it only understands simple comparisons) and evaluation cost limits. Real API server error messages are worded differently.</p>
<p>CEL has a <strong>cost budget</strong>: the API server estimates the cost of a rule and rejects the CRD if it is too expensive. Declaring <code>maxItems</code> and <code>maxLength</code> lowers that estimate. CEL also sees only the object being checked: it cannot ask "is there already a room with this name in building A". Such rules belong in a controller or an admission webhook (an external server the API server consults before accepting).</p>
<h4>Tightening rules when data already exists</h4>
<p>The infrastructure team lowers <code>maximum</code> from 60 to 35 while <code>p201</code> stores 40. The old object is not deleted. <strong>Validation ratcheting</strong>, stable since 1.33, allows updates to a now-invalid object as long as the failing part <em>is not changed</em>.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/04-mac-dinh-va-sieu-chat.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Validation ratcheting; chỉ tha giá trị lá không đổi
Đội siết: sucChua.maximum 60 -&gt; 35. p201 đang lưu sucChua=40.

bật baoTri (không đụng sucChua)    NHẬN
đổi sucChua 40 -&gt; 38               TỪ CHỐI: spec.sucChua: phải &lt;= 35, nhận 38
đổi sucChua 40 -&gt; 35               NHẬN
tạo mới một phòng sucChua=40       TỪ CHỐI: spec.sucChua: phải &lt;= 35, nhận 40</div>
<p>The four lines are: turn on maintenance, change capacity to 38, change it to 35, create a new room with 40. Not every rule is ratcheted: transition rules and a newly added <code>required</code> are two exceptions. So adding a mandatory field to a CRD that has data is a breaking change.</p>

<h3>5. kubectl for your own objects</h3>
<h4>Printed columns</h4>
<p><code>additionalPrinterColumns</code> picks the columns of <code>kubectl get</code>, reading values by <code>jsonPath</code>. The name column is always there. <code>priority: 0</code> (default) shows in the normal table; greater than 0 only with <code>-o wide</code>.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/08-cot-in.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cột nào hiện, lấy giá trị theo jsonPath (đơn giản: chỉ đường chấm)
Toa      .spec.toa                      luôn hiện    = A
SucChua  .spec.sucChua                  luôn hiện    = 40
BaoTri   .spec.baoTri                   luôn hiện    = false
DangDat  .status.dangDat                luôn hiện    = (trống: chưa ai ghi)
Gio      .spec.gio                      chỉ -o wide  = 07:00-21:00
Age      .metadata.creationTimestamp    luôn hiện    = (API server ghi lúc tạo)</div>
<p>Reading the Vietnamese: <em>luôn hiện</em> = always shown; <em>chỉ -o wide</em> = only with <code>-o wide</code>; <em>trống: chưa ai ghi</em> = empty, nobody has written it yet; <em>API server ghi lúc tạo</em> = the API server records it at creation.</p>
<h4>spec and status</h4>
<p><code>spec</code> is what you <em>want</em>, <code>status</code> is what <em>is</em>. With <code>subresources.status</code> enabled, status gets its own <code>/status</code> endpoint:</p>
<ul>
<li>Writes to the main object ignore the <code>status</code> part.</li>
<li>Writes to <code>/status</code> ignore everything else.</li>
<li><code>metadata.generation</code> grows when <code>spec</code> changes, not for metadata or status changes. A controller records the generation it handled in <code>observedGeneration</code>.</li>
</ul>
<p>There is also a <code>scale</code> subresource, which lets <code>kubectl scale</code> and the HPA drive a replica count. A lab room has no replicas, so we do not enable it.</p>
<h4>Filtering, explaining, permissions</h4>
<p><code>selectableFields</code> (stable since 1.32) allows <code>--field-selector spec.toa=A</code>. The schema is published, so <code>kubectl explain phonglab.spec</code> works as it does for a Pod.</p>
<p>RBAC from <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a> has a catch: the built-in <code>view</code>, <code>edit</code> and <code>admin</code> roles do not know your new kind. You write ClusterRoles with <strong>aggregation</strong> labels so the cluster merges their rules into the built-in roles.</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: phonglab-view
  labels:
    rbac.authorization.k8s.io/aggregate-to-view: "true"
rules:
  - apiGroups: [labflow.example.com]
    resources: [phonglabs]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: phonglab-edit
  labels:
    rbac.authorization.k8s.io/aggregate-to-edit: "true"
    rbac.authorization.k8s.io/aggregate-to-admin: "true"
rules:
  - apiGroups: [labflow.example.com]
    resources: [phonglabs]
    verbs: [get, list, watch, create, update, patch, delete]</code></pre>
<pre><code class="language-bash">node chay/k8s-12-1-crd/09-rbac-gop.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo RBAC: Aggregated ClusterRoles

Mới apply CRD, chưa apply RBAC:
  vai view get    phonglabs -&gt; no
  vai view delete phonglabs -&gt; no
  vai edit get    phonglabs -&gt; no
  vai edit delete phonglabs -&gt; no

Sau khi apply rbac-phonglab.yaml:
  vai view get    phonglabs -&gt; yes
  vai view delete phonglabs -&gt; no
  vai edit get    phonglabs -&gt; yes
  vai edit delete phonglabs -&gt; yes</div>
<p>Reading the Vietnamese: <em>Mới apply CRD, chưa apply RBAC</em> = right after applying the CRD, before the RBAC; <em>Sau khi apply rbac-phonglab.yaml</em> = after applying <code>rbac-phonglab.yaml</code>; <em>vai</em> = role (<code>view</code> and <code>edit</code> are the built-in roles). <code>no</code>/<code>yes</code> is the answer to "may this role do this verb?".</p>
<p>One point is often forgotten: <code>status</code> is a subresource with its own permission. A grant on <code>phonglabs</code> does not allow writing <code>phonglabs/status</code>, and the <code>rbac-phonglab.yaml</code> above does not grant it either. A controller that updates status needs one more rule: <code>resources: [phonglabs/status]</code> with verbs <code>get, update, patch</code>.</p>

<h3>6. Versions of a CRD</h3>
<p>The team finds <code>gio: "07:00-21:00"</code> awkward and wants <code>gioMo</code> (opens) and <code>gioDong</code> (closes). Renaming a field breaks old clients that still send <code>gio</code>. The answer is to add version <code>v1</code> next to <code>v1alpha1</code>.</p>
<p><strong>Analogy:</strong> the chain changes its form. The cabinet files in <em>one</em> layout (storage). The desk accepts both old and new (served). Between the two someone must copy values into the right boxes (conversion).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">old client</span><span class="lz-v">reads/writes v1alpha1 (field gio), gets a deprecation warning</span></div>
<div class="lz-layer"><span class="lz-k">new client</span><span class="lz-v">reads/writes v1 (gioMo, gioDong)</span></div>
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">calls the conversion webhook when a version change is needed</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">each record stays in the storage version of the moment it was WRITTEN</span></div>
</div>
<p>The new part of <code>crd-phonglab-v2.yaml</code> (full file in section 10):</p>
<pre><code class="language-yaml">spec:
  conversion:
    strategy: Webhook
    webhook:
      conversionReviewVersions: [v1]
      clientConfig:
        service:
          namespace: labflow
          name: phonglab-convert
          path: /convert
          port: 443
        caBundle: Cg==  # replace with the real CA (base64)
  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      deprecationWarning: "labflow.example.com/v1alpha1 PhongLab sắp bỏ, hãy dùng v1"
      # ... old schema (gio)
    - name: v1
      served: true
      storage: true
      # ... new schema (gioMo, gioDong)</code></pre>
<h4>None or Webhook</h4>
<p><code>strategy: None</code> (the default) <em>translates no data</em>. It only changes the <code>apiVersion</code> string, and fields unknown to the schema may be pruned. Pruned or not, <code>gioMo</code> never grows out of <code>gio</code>. None fits only when versions share the same structure.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/05-none-vs-webhook.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Versions in CustomResourceDefinitions
trong etcd        : v1alpha1 {"toa":"A","sucChua":40,"soMay":36,"gio":"07:00-21:00","thietBi":["may-chieu","bang-trang"],"baoTri":false}

strategy: None   — client đọc v1
  trường bị mất   : spec.gio
  spec trả về     : {"toa":"A","sucChua":40,"soMay":36,"thietBi":["may-chieu","bang-trang"],"baoTri":false}
  thiếu           : spec.gioMo, spec.gioDong

strategy: Webhook — client đọc v1
  spec trả về     : {"toa":"A","sucChua":40,"soMay":36,"thietBi":["may-chieu","bang-trang"],"baoTri":false,"gioMo":"07:00","gioDong":"21:00"}
  hợp lệ với v1?  : true
  đi v1 rồi về    : giống bản gốc? true</div>
<p>Reading the Vietnamese: <em>trong etcd</em> = in etcd; <em>client đọc v1</em> = a client reads v1; <em>trường bị mất</em> = lost field; <em>spec trả về</em> = the spec returned; <em>thiếu</em> = missing; <em>hợp lệ với v1?</em> = valid for v1?; <em>đi v1 rồi về</em> = round-trip through v1 and back; <em>giống bản gốc?</em> = identical to the original?</p>
<p>The check "go and come back equal to the original" is a <strong>round-trip</strong>. Write it as a test for your converter: an old client that reads, writes back and loses data is a bug that is very hard to spot.</p>
<h4>A webhook is an ordinary HTTP server</h4>
<p>The API server sends a <code>ConversionReview</code> with the objects and the wanted version; the webhook returns the same <code>uid</code> and the result. It must not change the object's <code>name</code>, <code>namespace</code>, <code>uid</code> or <code>kind</code>. If you know Node, this is just one POST route:</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/06-webhook-that.mjs</code></pre>
<div class="out">POST /convert uid=u-1 muốn=v1 -&gt; HTTP 200
  result: {"status":"Success"}
  spec  : {"toa":"A","sucChua":40,"gioMo":"07:00","gioDong":"21:00"}
POST /convert uid=u-2 muốn=v9 -&gt; HTTP 200
  result: {"status":"Failed","message":"không biết phiên bản labflow.example.com/v9"}</div>
<p>Reading the Vietnamese: <em>muốn=v1</em> = wanted version is v1 (<code>desiredAPIVersion</code>); <code>result</code> is the ConversionReview result; <code>spec</code> is the converted object; the failure message <em>không biết phiên bản …/v9</em> = "unknown version …/v9".</p>
<p>This is a real server on <code>127.0.0.1:19900</code>, but the caller is the program itself, not an API server. In a cluster the webhook <strong>must use HTTPS</strong> with a certificate that <code>caBundle</code> verifies.</p>
<p><strong>What if the webhook dies?</strong> Reads and writes that need conversion fail. A small Deployment becomes critical for that kind: run several replicas, add probes, monitor it. Do not apply <code>crd-phonglab-v2.yaml</code> to a cluster before a real webhook is running.</p>
<h4>Changing storage does not change old data</h4>
<p>Moving <code>storage: true</code> to v1 does <em>not</em> rewrite old records. They become v1 only when something writes them. The API server remembers every version that was ever storage in <code>status.storedVersions</code>; a version still listed there cannot be removed from the CRD.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/07-uu-tien-va-stored.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Version priority và storedVersions
xếp ưu tiên: v10 &gt; v2 &gt; v1 &gt; v11beta2 &gt; v10beta3 &gt; v3beta1 &gt; v12alpha1 &gt; v11alpha2 &gt; foo1 &gt; foo10

1. apply CRD, storage = v1         etcd: {"p201":"v1alpha1","p305":"v1alpha1","p410":"v1alpha1"} storedVersions: ["v1alpha1","v1"]
2. có người sửa p201               etcd: {"p201":"v1","p305":"v1alpha1","p410":"v1alpha1"} storedVersions: ["v1alpha1","v1"]
3. ghi lại mọi object              etcd: {"p201":"v1","p305":"v1","p410":"v1"} storedVersions: ["v1alpha1","v1"]
4. tự vá status.storedVersions     etcd: {"p201":"v1","p305":"v1","p410":"v1"} storedVersions: ["v1"]
5. giờ mới được xoá v1alpha1 khỏi spec.versions</div>
<p>The first line is <strong>version priority</strong>: stable before beta, beta before alpha, bigger numbers first. So <code>kubectl get</code> defaults to <code>v1</code>, not <code>v1alpha1</code>, whichever one is storage. The numbered steps are: apply the CRD, someone edits p201, rewrite every object, patch <code>storedVersions</code> yourself, then remove the old version.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">run the webhook</span><span class="lz-d">With round-trip tests and HTTPS.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">add v1, served</span><span class="lz-d">Storage stays old; try reading with both.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">move storage to v1</span><span class="lz-d">Mark the old version deprecated.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">rewrite every object</span><span class="lz-d">Then clean up <code>storedVersions</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">served: false, later delete</span><span class="lz-d">Only when no old client remains.</span></div>
</div>
<p>Step 4 by hand looks like this (shown for reference; run only once a webhook exists):</p>
<pre><code class="language-bash">kubectl get phonglabs -A -o json | kubectl replace -f -
kubectl patch crd phonglabs.labflow.example.com --subresource=status --type=merge &#92;
  -p '{"status":{"storedVersions":["v1"]}}'</code></pre>
<p>(This snippet is not run in the lesson — it needs a cluster and a webhook; the order of steps was simulated in program 07.) Kubernetes also has a storage version migration mechanism that does the rewriting for you; see the versioning page linked at the end.</p>
<p><strong>Not every change needs a new version.</strong> Adding an <em>optional</em> field only needs a schema edit on the current version. Renaming, retyping or changing the meaning of a field is when you think about a new version.</p>

<h3>7. Step by step on your kind cluster</h3>
<p>Work inside <code>chay/k8s-12-1-crd/</code>. Check the context first: <code>kubectl config current-context</code> must be your kind cluster.</p>
<pre><code class="language-bash">kubectl create namespace bai-12-1
kubectl apply -f crd-phonglab.yaml
kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
kubectl api-resources --api-group=labflow.example.com
kubectl apply -n bai-12-1 -f phong-p201.yaml
kubectl get pl -n bai-12-1
kubectl get pl -n bai-12-1 -o wide
kubectl explain phonglab.spec
kubectl get labflow -n bai-12-1 --field-selector spec.toa=A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the CRD reaches the Established condition (the new REST path is open; it can take a few seconds); the resource list contains <code>phonglabs</code> with short name <code>pl</code>; the table has columns Toa, SucChua, BaoTri (false), DangDat (empty); the wide table adds Gio; filtering on building A still returns p201. <strong>Done when:</strong> all five hold.</p></div>
<p>Now break things on purpose:</p>
<pre><code class="language-bash">kubectl apply -n bai-12-1 -f phong-sai.yaml
# delete the line "succhua: 40" from phong-sai.yaml (or add --validate=ignore) and run again to see the schema errors
kubectl apply -n bai-12-1 -f phong-sai.yaml --validate=ignore
kubectl apply -n bai-12-1 -f phong-go-sai.yaml
kubectl apply -n bai-12-1 -f phong-go-sai.yaml --validate=ignore
kubectl get pl p410 -n bai-12-1 -o yaml
kubectl patch pl p201 -n bai-12-1 --type=merge -p '{"spec":{"toa":"B"}}'
kubectl patch pl p201 -n bai-12-1 --subresource=status --type=merge -p '{"status":{"dangDat":2}}'
kubectl get pl -n bai-12-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> for <code>phong-sai.yaml</code>: kubectl validates in Strict mode by default, so room p999 (which has the unknown field <code>succhua</code>) is rejected at the decoding step with only <code>unknown field "spec.succhua"</code>; you will <em>not</em> yet see the three <code>toa</code>/<code>sucChua</code>/<code>gio</code> errors of the section 4 simulation. Delete the line <code>succhua: 40</code> from the file (or add <code>--validate=ignore</code>) and apply again: only then do you see the schema errors for p999 with the bad field names, while p305 is rejected by the CEL rule. <code>phong-go-sai.yaml</code> (typo <code>baotri</code>) is rejected the first time; with <code>--validate=ignore</code> it is created, but the <code>spec</code> in the YAML read back has no <code>baotri</code> and shows <code>baoTri: false</code>. The word <code>baotri</code> still appears in the <code>kubectl.kubernetes.io/last-applied-configuration</code> annotation (kubectl apply stores the whole manifest you sent there); that is only a copy of the file you sent, not data of the spec. Changing the building is rejected with your message; after patching status the DangDat column shows 2. <strong>Done when:</strong> you can explain why room p410 "looks under maintenance" in your file but is not.</p></div>
<p>Try permissions, then clean up:</p>
<pre><code class="language-bash">kubectl create serviceaccount xem -n bai-12-1
kubectl create rolebinding xem-view --clusterrole=view --serviceaccount=bai-12-1:xem -n bai-12-1
kubectl auth can-i list phonglabs.labflow.example.com -n bai-12-1 --as=system:serviceaccount:bai-12-1:xem
kubectl apply -f rbac-phonglab.yaml
kubectl auth can-i list phonglabs.labflow.example.com -n bai-12-1 --as=system:serviceaccount:bai-12-1:xem

kubectl delete -f rbac-phonglab.yaml
kubectl delete crd phonglabs.labflow.example.com
kubectl get pl -n bai-12-1
kubectl delete namespace bai-12-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the permission question answers <code>no</code> before and <code>yes</code> after applying RBAC; after deleting the CRD, <code>kubectl get pl</code> reports that the cluster no longer has this resource type. <strong>Done when:</strong> you understand that p201 and p410 vanished with the CRD although you never deleted them.</p></div>

<h3>8. The dangerous parts: deletion, installation and attackers</h3>
<div class="callout danger"><p><strong>Deleting a CRD deletes every object of that kind, in every namespace.</strong> Recreating the CRD with the same name starts empty. A single <code>kubectl delete -f</code> on a folder that contains the CRD file is enough.</p></div>
<ul>
<li><strong>Backups:</strong> manifests live in Git. Velero (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">lesson 5.4</a>) can back up hand-made CRs. On restore, <code>status</code> is <em>not</em> restored by default; you must enable it separately (<code>--status-include-resources</code>). Usually you leave <code>status</code> for the controller to recompute.</li>
<li><strong>Helm:</strong> CRDs in the <code>crds/</code> folder are installed on <code>helm install</code> (not templated), but Helm does not upgrade or delete them. Upgrade the chart but not the CRD and the new controller talks to an old schema.</li>
<li><strong>Finalizer</strong> (a hold before deletion): an object with finalizers is only marked with <code>deletionTimestamp</code> and waits for a controller to remove the hold. If the controller has been uninstalled, the object is stuck. More in <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">lesson 12.2</a>.</li>
</ul>
<p><strong>The attacker's view.</strong> A controller often has wider rights than the person filling in the form. Suppose a controller reads an <code>image</code> field from a CR and creates a Pod: anyone who may create the CR can run any image through the controller's hands. Defence: grant CR creation only to those who need it; constrain values in the schema; give the controller least privilege; read the ClusterRole before installing an unknown operator.</p>
<p><strong>A real cuongthai.com incident.</strong> On 03/07/2026 two deploy processes raced and the feed returned 500 because the database schema lagged behind the new image. CRDs have the same ordering problem: the new schema must be on the cluster <em>before</em> new code writes the new field. The other way round, the field is pruned and a client using <code>Warn</code> still believes the write succeeded. A CRD does not order this for you.</p>

<h3>9. Does cuongthai.com need a CRD?</h3>
<p><strong>No.</strong> cuongthai.com runs Docker Compose on a single VPS. The jobs done by hand today — swapping containers, smoke tests, scheduled disk cleanup — need no new object kind. Config stays in <code>.env</code> and Compose, business data in PostgreSQL, checks in an Express schema.</p>
<p>A CRD is worth it when all three hold: you already run Kubernetes; some "thing" is declared again and again by several people; and there is (or you will write) a controller that turns declarations into action. Far more often you <em>use</em> other people's CRDs: Argo CD's Application in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>, Gateway API's HTTPRoute in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">lesson 3.4</a>.</p>

<h3>How companies do it</h3>
<ul>
<li>CRDs live in Git and are reviewed like code. Changing a schema is changing an API contract.</li>
<li>Installing a CRD is cluster-level work: usually only the platform team or a privileged pipeline; developers create CRs in their own namespaces.</li>
<li>CRD first, CRs second: wait for Established before applying objects. In GitOps, separate them or order the sync.</li>
<li>Try a new CRD on a staging cluster with realistic data, including old records.</li>
<li>Before upgrading an operator, read the upgrade notes for removed CRD versions and check <code>status.storedVersions</code>.</li>
<li>No <code>kubectl delete crd</code> in production without a backup whose restore has been tested.</li>
</ul>
<h3>What interviewers will ask</h3>
<p><strong>(Intern/fresher) "What is a CRD, and how does it differ from a custom resource?"</strong> Sample: "A CRD declares a new kind to the API server; a custom resource is one object of that kind. The CRD only gives storage and validation; behaviour needs a controller." Follow-up: why a controller? The API server does not know the business meaning of the fields. Common mistake: "a CRD runs logic".</p>
<p><strong>(Fresher) "ConfigMap or CRD?"</strong> Sample: "ConfigMap for my app's configuration; a CRD when I need a kind with a schema, its own permissions, and tools or controllers working through the API." Follow-up: why not store bookings as CRs? etcd holds cluster state, not business data. Common mistake: treating CRDs as a free database.</p>
<p><strong>(1–2 years) "What happens with a misspelled field in a CR?"</strong> Sample: "It depends on field validation. kubectl defaults to Strict and rejects; the API server defaults to Warn, accepts, prunes and warns." Follow-up: why prune? So etcd holds no undefined data that would clash with a future field of the same name. Common mistake: "the cluster always errors".</p>
<p><strong>(3+ years) "How do you rename a field in a production CRD?"</strong> Sample: "Add a version, write a conversion webhook with round-trip tests, serve both, switch storage, rewrite objects, clean storedVersions, then turn the old one off." Follow-up: why is None not enough? It translates no data. What if the webhook dies? Operations needing conversion fail. Common mistake: editing the old version's schema in place.</p>

<h3>10. Full source</h3>
<p>Create the folder <code>chay/k8s-12-1-crd/</code> and copy the YAML files above plus the files below. The three remaining YAML files:</p>
<p><strong><code>phonglab-configmap.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: phong-p201
data:
  toa: "Z"
  sucChua: "bốn mươi"
  soMay: "-3"</code></pre>
<p><strong><code>phong-go-sai.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p410
spec:
  toa: B
  sucChua: 30
  gio: "07:00-21:00"
  baotri: true</code></pre>
<p><strong><code>crd-phonglab-v2.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
    categories: [labflow]
  conversion:
    strategy: Webhook
    webhook:
      conversionReviewVersions: [v1]
      clientConfig:
        service:
          namespace: labflow
          name: phonglab-convert
          path: /convert
          port: 443
        caBundle: Cg==  # replace with the real CA (base64)
  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      deprecationWarning: "labflow.example.com/v1alpha1 PhongLab sắp bỏ, hãy dùng v1"
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: Gio
          type: string
          jsonPath: .spec.gio
          priority: 1
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      selectableFields:
        - jsonPath: .spec.toa
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer
    - name: v1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: GioMo
          type: string
          jsonPath: .spec.gioMo
          priority: 1
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      selectableFields:
        - jsonPath: .spec.toa
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gioMo, gioDong]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
                - rule: "self.gioMo &lt; self.gioDong"
                  message: "gioMo phải sớm hơn gioDong"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gioMo:
                  type: string
                  maxLength: 5
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$"
                gioDong:
                  type: string
                  maxLength: 5
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer</code></pre>
<p><strong><code>schema.mjs</code></strong></p>
<pre><code class="language-javascript">// A small SIMULATION of how the API server treats a custom object using openAPIV3Schema.
export function xuLy(schema, obj, cu) {
  const loi = [], cat = [], them = [];
  const di = (s, v, old, path) =&gt; {
    if (s.type === 'object') {
      if (typeof v !== 'object' || v === null || Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là object&#96;);
      for (const k of Object.keys(v)) if (!s.properties?.[k]) { cat.push(&#96;&#36;{path}.&#36;{k}&#96;); delete v[k]; }
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] === undefined &amp;&amp; sub.default !== undefined) { v[k] = sub.default; them.push(&#96;&#36;{path}.&#36;{k}=&#36;{sub.default}&#96;); }
      for (const k of s.required ?? []) if (v[k] === undefined) loi.push(&#96;&#36;{path}.&#36;{k}: bắt buộc&#96;);
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] !== undefined) di(sub, v[k], old?.[k], &#96;&#36;{path}.&#36;{k}&#96;);
    } else if (s.type === 'array') {
      if (!Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là array&#96;);
      if (s.maxItems !== undefined &amp;&amp; v.length &gt; s.maxItems) loi.push(&#96;&#36;{path}: tối đa &#36;{s.maxItems} phần tử&#96;);
      v.forEach((x, i) =&gt; di(s.items, x, undefined, &#96;&#36;{path}[&#36;{i}]&#96;));
    } else {
      const dung = s.type === 'integer' ? Number.isInteger(v) : typeof v === s.type;
      if (!dung) return loi.push(&#96;&#36;{path}: phải là &#36;{s.type}, nhận &#36;{JSON.stringify(v)}&#96;);
      const doi = old === undefined || old !== v; // ratcheting: an unchanged leaf value is forgiven
      const bao = (m) =&gt; doi &amp;&amp; loi.push(&#96;&#36;{path}: &#36;{m}&#96;);
      if (s.enum &amp;&amp; !s.enum.includes(v)) bao(&#96;chỉ nhận &#36;{s.enum.join('|')}, nhận &#36;{JSON.stringify(v)}&#96;);
      if (s.minimum !== undefined &amp;&amp; v &lt; s.minimum) bao(&#96;phải &gt;= &#36;{s.minimum}&#96;);
      if (s.maximum !== undefined &amp;&amp; v &gt; s.maximum) bao(&#96;phải &lt;= &#36;{s.maximum}, nhận &#36;{v}&#96;);
      if (s.maxLength !== undefined &amp;&amp; v.length &gt; s.maxLength) bao(&#96;dài tối đa &#36;{s.maxLength}&#96;);
      if (s.pattern &amp;&amp; !new RegExp(s.pattern).test(v)) bao(&#96;không khớp pattern, nhận &#36;{JSON.stringify(v)}&#96;);
    }
    for (const r of s['x-kubernetes-validations'] ?? []) {
      const chuyenTiep = r.rule.includes('oldSelf');
      if (chuyenTiep &amp;&amp; old === undefined) continue; // transition rules do not run on create
      if (loi.some((l) =&gt; l.startsWith(path))) continue;
      if (!tinh(r.rule, v, old)) loi.push(&#96;&#36;{path}: &#36;{r.message}&#96;);
    }
  };
  const moi = structuredClone(obj);
  for (const k of ['spec', 'status']) {
    if (moi[k] === undefined) { if (schema.required?.includes(k)) loi.push(&#96;&#36;{k}: bắt buộc&#96;); continue; }
    di(schema.properties[k], moi[k], cu?.[k], k);
  }
  return { loi, cat, them, obj: moi };
}
// Understands a tiny slice of CEL: self, oldSelf, .name, comparisons. NOT a real CEL engine.
function tinh(rule, self, oldSelf) {
  if (!/^(oldSelf|self)(&#92;.&#92;w+)? (==|!=|&lt;=|&gt;=|&lt;|&gt;) (oldSelf|self)(&#92;.&#92;w+)?$/.test(rule))
    throw new Error(&#96;mô phỏng không hiểu luật CEL: &#36;{rule}&#96;);
  return new Function('self', 'oldSelf', &#96;return &#36;{rule}&#96;)(self, oldSelf);
}</code></pre>
<p><strong><code>convert.mjs</code></strong></p>
<pre><code class="language-javascript">// Convert a PhongLab between v1alpha1 (gio: "07:00-21:00") and v1 (gioMo, gioDong)
export const G = 'labflow.example.com';
export function convert(obj, desiredAPIVersion) {
  const o = structuredClone(obj);
  if (o.apiVersion === desiredAPIVersion) return o;
  if (desiredAPIVersion === &#96;&#36;{G}/v1&#96;) {
    const [gioMo, gioDong] = o.spec.gio.split('-');
    delete o.spec.gio;
    Object.assign(o.spec, { gioMo, gioDong });
  } else if (desiredAPIVersion === &#96;&#36;{G}/v1alpha1&#96;) {
    o.spec.gio = &#96;&#36;{o.spec.gioMo}-&#36;{o.spec.gioDong}&#96;;
    delete o.spec.gioMo; delete o.spec.gioDong;
  } else throw new Error(&#96;không biết phiên bản &#36;{desiredAPIVersion}&#96;);
  o.apiVersion = desiredAPIVersion;
  return o;
}
export function review({ request }) {
  const response = { uid: request.uid };
  try {
    response.convertedObjects = request.objects.map((o) =&gt; convert(o, request.desiredAPIVersion));
    response.result = { status: 'Success' };
  } catch (e) {
    response.result = { status: 'Failed', message: e.message };
  }
  return { apiVersion: 'apiextensions.k8s.io/v1', kind: 'ConversionReview', response };
}</code></pre>
<p><strong><code>01-configmap-nhan-rac.mjs</code></strong></p>
<pre><code class="language-javascript">// A ConfigMap accepts anything: generated with the REAL kubectl client (no cluster needed)
import { execFileSync } from 'node:child_process';
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const args = ['create', 'configmap', 'phong-p201', '--from-literal=toa=Z',
  '--from-literal=sucChua=bốn mươi', '--from-literal=soMay=-3', '--dry-run=client', '-o', 'yaml'];
console.log('$ kubectl create configmap phong-p201 --from-literal=... --dry-run=client -o yaml');
console.log(execFileSync('kubectl', args, { env, encoding: 'utf8' }).trim());
console.log('&#92;n$ kubectl apply --help   (trích tuỳ chọn --validate)');
const help = execFileSync('kubectl', ['apply', '--help'], { env, encoding: 'utf8' });
const dong = help.split('&#92;n');
const i = dong.findIndex((l) =&gt; l.includes('--validate='));
console.log(dong[i].trim());
console.log(dong[i + 1].trim().split('. ').slice(0, 2).join('. ') + '.');</code></pre>
<p><strong><code>02-doc-yaml.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const dir = new URL('.', import.meta.url);
for (const f of fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(new URL(f, dir), 'utf8')).filter(Boolean);
  console.log(f.padEnd(24), docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', '));
}
const crd = yaml.load(fs.readFileSync(new URL('crd-phonglab.yaml', dir), 'utf8'));
const { group, names, versions } = crd.spec;
console.log('&#92;nmetadata.name          =', crd.metadata.name);
console.log('plural + "." + group   =', &#96;&#36;{names.plural}.&#36;{group}&#96;);
for (const v of versions) console.log('đường REST             =', &#96;/apis/&#36;{group}/&#36;{v.name}/namespaces/&lt;ns&gt;/&#36;{names.plural}&#96;);</code></pre>
<p><strong><code>03-kiem-schema.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { xuLy } from './schema.mjs';
const doc = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8')).filter(Boolean);
const schema = doc('crd-phonglab.yaml')[0].spec.versions[0].schema.openAPIV3Schema;
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Extend the Kubernetes API with CustomResourceDefinitions');
const in_ = (ten, r) =&gt; {
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  if (r.them.length) console.log('  điền mặc định :', r.them.join(', '));
  if (r.cat.length) console.log('  trường lạ     :', r.cat.join(', '), '(bị cắt nếu không ai chặn)');
  console.log('  kết quả       :', r.loi.length ? 'TỪ CHỐI' : 'NHẬN');
  for (const l of r.loi) console.log('   -', l);
};
for (const o of [...doc('phong-p201.yaml'), ...doc('phong-sai.yaml')]) in_(&#96;tạo &#36;{o.metadata.name}&#96;, xuLy(schema, o));
const p201 = xuLy(schema, doc('phong-p201.yaml')[0]).obj;
const doiToa = structuredClone(p201); doiToa.spec.toa = 'B';
in_('sửa p201: đổi toà A -&gt; B', xuLy(schema, doiToa, p201));</code></pre>
<p><strong><code>04-mac-dinh-va-sieu-chat.mjs</code></strong></p>
<pre><code class="language-javascript">// Tighten the schema AFTER data exists: validation ratcheting (stable since 1.33)
import fs from 'node:fs';
import yaml from 'js-yaml';
import { xuLy } from './schema.mjs';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const schema = doc('crd-phonglab.yaml').spec.versions[0].schema.openAPIV3Schema;
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Validation ratcheting; chỉ tha giá trị lá không đổi');
const cu = xuLy(schema, doc('phong-p201.yaml')).obj; // stored with sucChua = 40
const tran = 35; // the new capacity ceiling
schema.properties.spec.properties.sucChua.maximum = tran;
console.log(&#96;Đội siết: sucChua.maximum 60 -&gt; &#36;{tran}. p201 đang lưu sucChua=40.&#92;n&#96;);
const thu = (ten, sua) =&gt; {
  const moi = structuredClone(cu); sua(moi.spec);
  const r = xuLy(schema, moi, cu);
  console.log(ten.padEnd(34), r.loi.length ? &#96;TỪ CHỐI: &#36;{r.loi[0]}&#96; : 'NHẬN');
};
thu('bật baoTri (không đụng sucChua)', (s) =&gt; (s.baoTri = true));
thu('đổi sucChua 40 -&gt; 38', (s) =&gt; (s.sucChua = 38));
thu('đổi sucChua 40 -&gt; 35', (s) =&gt; { s.sucChua = 35; s.soMay = 35; });
const r = xuLy(schema, doc('phong-p201.yaml'));
console.log('tạo mới một phòng sucChua=40'.padEnd(34), r.loi.length ? &#96;TỪ CHỐI: &#36;{r.loi[0]}&#96; : 'NHẬN');</code></pre>
<p><strong><code>05-none-vs-webhook.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import yaml from 'js-yaml';
import { xuLy } from './schema.mjs';
import { convert, G } from './convert.mjs';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const crd = doc('crd-phonglab-v2.yaml');
const v1 = crd.spec.versions.find((v) =&gt; v.name === 'v1').schema.openAPIV3Schema;
const cuSchema = crd.spec.versions.find((v) =&gt; v.name === 'v1alpha1').schema.openAPIV3Schema;
const luu = xuLy(cuSchema, doc('phong-p201.yaml')).obj; // already stored in etcd as v1alpha1
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Versions in CustomResourceDefinitions');
console.log('trong etcd        :', luu.apiVersion.split('/')[1], JSON.stringify(luu.spec));
// strategy None: only change the apiVersion string, then prune by the requested version schema
const none = xuLy(v1, { ...structuredClone(luu), apiVersion: &#96;&#36;{G}/v1&#96; });
console.log('&#92;nstrategy: None   — client đọc v1');
console.log('  trường bị mất   :', none.cat.join(', '));
console.log('  spec trả về     :', JSON.stringify(none.obj.spec));
console.log('  thiếu           :', none.loi.map((l) =&gt; l.split(':')[0]).join(', '));
const wh = convert(luu, &#96;&#36;{G}/v1&#96;);
console.log('&#92;nstrategy: Webhook — client đọc v1');
console.log('  spec trả về     :', JSON.stringify(wh.spec));
console.log('  hợp lệ với v1?  :', xuLy(v1, wh).loi.length === 0);
const ve = convert(wh, &#96;&#36;{G}/v1alpha1&#96;);
console.log('  đi v1 rồi về    : giống bản gốc?', isDeepStrictEqual(ve.spec, luu.spec));</code></pre>
<p><strong><code>06-webhook-that.mjs</code></strong></p>
<pre><code class="language-javascript">// A REAL conversion server with node:http on 127.0.0.1 (in a cluster HTTPS is mandatory)
import http from 'node:http';
import { review, G } from './convert.mjs';
const server = http.createServer((req, res) =&gt; {
  let body = '';
  req.on('data', (c) =&gt; (body += c));
  req.on('end', () =&gt; {
    if (req.method !== 'POST' || req.url !== '/convert') return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(review(JSON.parse(body))));
  });
});
const hen = setTimeout(() =&gt; process.exit(1), 10_000);
await new Promise((ok) =&gt; server.listen(19900, '127.0.0.1', ok));
try {
  const goi = async (uid, desired, spec) =&gt; {
    const r = await fetch('http://127.0.0.1:19900/convert', { method: 'POST', body: JSON.stringify({
      apiVersion: 'apiextensions.k8s.io/v1', kind: 'ConversionReview',
      request: { uid, desiredAPIVersion: &#96;&#36;{G}/&#36;{desired}&#96;,
        objects: [{ apiVersion: &#96;&#36;{G}/v1alpha1&#96;, kind: 'PhongLab', metadata: { name: 'p201' }, spec }] } }) });
    const { response } = await r.json();
    console.log(&#96;POST /convert uid=&#36;{uid} muốn=&#36;{desired} -&gt; HTTP &#36;{r.status}&#96;);
    console.log('  result:', JSON.stringify(response.result));
    if (response.convertedObjects) console.log('  spec  :', JSON.stringify(response.convertedObjects[0].spec));
  };
  await goi('u-1', 'v1', { toa: 'A', sucChua: 40, gio: '07:00-21:00' });
  await goi('u-2', 'v9', { toa: 'A', sucChua: 40, gio: '07:00-21:00' });
} finally {
  clearTimeout(hen);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p><strong><code>07-uu-tien-va-stored.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Version priority và storedVersions');
const tach = (v) =&gt; /^v(&#92;d+)(?:(alpha|beta)(&#92;d+))?$/.exec(v);
const bac = { alpha: 0, beta: 1, undefined: 2 }; // GA &gt; beta &gt; alpha
export const soSanh = (a, b) =&gt; {
  const x = tach(a), y = tach(b);
  if (!x || !y) return x ? -1 : y ? 1 : a &lt; b ? -1 : 1; // non-conforming names sort last, alphabetically
  return bac[y[2]] - bac[x[2]] || y[1] - x[1] || (y[3] ?? 0) - (x[3] ?? 0);
};
const mau = ['foo10', 'v1', 'v11alpha2', 'v3beta1', 'v10', 'foo1', 'v2', 'v12alpha1', 'v10beta3', 'v11beta2'];
console.log('xếp ưu tiên:', mau.sort(soSanh).join(' &gt; '));

const crd = yaml.load(fs.readFileSync(new URL('crd-phonglab-v2.yaml', import.meta.url), 'utf8'));
const luu = crd.spec.versions.find((v) =&gt; v.storage).name;
const etcd = { p201: 'v1alpha1', p305: 'v1alpha1', p410: 'v1alpha1' };
const stored = new Set(['v1alpha1']);
stored.add(luu); // the API server records every version that was EVER storage
const in_ = (buoc) =&gt; console.log(buoc.padEnd(34), 'etcd:', JSON.stringify(etcd), 'storedVersions:', JSON.stringify([...stored]));
console.log('');
in_('1. apply CRD, storage = ' + luu);
etcd.p201 = luu; in_('2. có người sửa p201');
for (const k of Object.keys(etcd)) etcd[k] = luu;
in_('3. ghi lại mọi object');
if (Object.values(etcd).every((v) =&gt; v === luu)) { stored.clear(); stored.add(luu); }
in_('4. tự vá status.storedVersions');
console.log('5. giờ mới được xoá v1alpha1 khỏi spec.versions');</code></pre>
<p><strong><code>08-cot-in.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const cols = doc('crd-phonglab.yaml').spec.versions[0].additionalPrinterColumns;
const o = doc('phong-p201.yaml'); o.spec.baoTri ??= false; // the default was filled in when saved
console.log('MÔ PHỎNG (không phải Kubernetes thật) — cột nào hiện, lấy giá trị theo jsonPath (đơn giản: chỉ đường chấm)');
for (const c of cols) {
  const v = c.jsonPath.slice(1).split('.').reduce((x, k) =&gt; x?.[k], o);
  const o_dau = (c.priority ?? 0) === 0 ? 'luôn hiện' : 'chỉ -o wide';
  console.log(c.name.padEnd(8), c.jsonPath.padEnd(30), o_dau.padEnd(12), '=', v !== undefined ? v : c.name === 'Age' ? '(API server ghi lúc tạo)' : '(trống: chưa ai ghi)');
}</code></pre>
<p><strong><code>09-rbac-gop.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const roles = yaml.loadAll(fs.readFileSync(new URL('rbac-phonglab.yaml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo RBAC: Aggregated ClusterRoles');
// only looks at labels set on the two ClusterRoles (no view/edit/admin aggregation chain)
const hoi = (vai, verb, coGop) =&gt; coGop &amp;&amp; roles.some((r) =&gt;
  r.metadata.labels[&#96;rbac.authorization.k8s.io/aggregate-to-&#36;{vai}&#96;] === 'true' &amp;&amp;
  r.rules.some((x) =&gt; x.apiGroups.includes('labflow.example.com') &amp;&amp; x.resources.includes('phonglabs') &amp;&amp; x.verbs.includes(verb)));
for (const coGop of [false, true]) {
  console.log(coGop ? '&#92;nSau khi apply rbac-phonglab.yaml:' : '&#92;nMới apply CRD, chưa apply RBAC:');
  for (const vai of ['view', 'edit']) for (const verb of ['get', 'delete'])
    console.log(&#96;  vai &#36;{vai.padEnd(4)} &#36;{verb.padEnd(6)} phonglabs -&gt; &#36;{hoi(vai, verb, coGop) ? 'yes' : 'no'}&#96;);
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>phong-p201.yaml</code> change <code>soMay: 36</code> to <code>soMay: 41</code>, run <code>node chay/k8s-12-1-crd/03-kiem-schema.mjs</code> and read the rejection for p201. Change it back to 36.</li>
<li>In <code>crd-phonglab.yaml</code> add a field <code>tang</code> (floor; <code>type: integer</code>, <code>minimum: 1</code>) under <code>spec.properties</code> and add <code>tang</code> to <code>required</code>. Run 03 again: what happens to the old p201 form? Write one sentence on why this is a breaking change.</li>
<li>Remove <code>tang</code> from <code>required</code> and run again to see p201 accepted.</li>
<li>In <code>04-mac-dinh-va-sieu-chat.mjs</code> change <code>const tran = 35</code> to <code>45</code> and predict the four result lines before running.</li>
<li>If you have a kind cluster: do section 7.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>spec: soMay không được lớn hơn sucChua</code> for p201; step 2 prints <code>spec.tang: bắt buộc</code>; step 3 shows p201 as NHẬN again; step 4 shows all four lines as NHẬN.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CRD</span><span class="v">Teaches the API server a new kind of object.</span></div>
<div class="kv"><span class="k">Structural schema</span><span class="v">Every field declares a type; mandatory for v1 CRDs.</span></div>
<div class="kv"><span class="k">Pruning</span><span class="v">Dropping fields missing from the schema before saving.</span></div>
<div class="kv"><span class="k">CEL</span><span class="v">Expression language for cross-field or old-value rules.</span></div>
<div class="kv"><span class="k">Served / storage</span><span class="v">Version clients can use / version written to etcd.</span></div>
<div class="kv"><span class="k">Conversion webhook</span><span class="v">Translates objects between structurally different versions.</span></div>
<div class="kv"><span class="k">Status subresource</span><span class="v">Separate write paths for spec and status.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A CRD adds a kind to the API; without a controller the objects are only stored and checked.</li>
<li>ConfigMap for app settings, a custom resource for a "thing" with its own schema and permissions, PostgreSQL for business data.</li>
<li>openAPIV3Schema checks types and ranges, CEL checks cross-field rules; kubectl blocks unknown fields but the API server only warns by default.</li>
<li>Structural changes need a new version and a webhook; <code>None</code> translates nothing, and switching storage does not rewrite old records.</li>
<li>Deleting a CRD deletes every object of that kind.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Custom Resources</span><span class="lc-sub">When to use a ConfigMap, a CRD or API aggregation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Extend the Kubernetes API with CustomResourceDefinitions</span><span class="lc-sub">Reference for schemas, CEL, ratcheting, printer columns, subresources and finalizers.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Versions in CustomResourceDefinitions</span><span class="lc-sub">Served, storage, conversion webhooks, version priority, storage migration.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions</span><span class="lc-sub">What the crds/ folder does and does not do.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Tài nguyên tự định nghĩa</span>
<h2>CRD dạy API server một loại đối tượng mới, nhưng nó chỉ lưu và kiểm — chưa làm gì hộ bạn</h2>
<p class="lead">Làm sao để gõ <code>kubectl get phonglabs</code> và được cụm từ chối khi ai đó khai một phòng lab có số máy lớn hơn sức chứa? Học xong, bạn viết được một CRD có schema chặt, dùng kubectl với đối tượng của mình, và đổi phiên bản mà không mất dữ liệu.</p>
<p>Đây là chương mở rộng, học sau dự án cuối khoá. Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code> và <code>kubectl</code>. Các chương trình chạy <em>không cần cụm</em>. Phần gõ lệnh thật cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1 — bản này đã hết hỗ trợ, máy bạn hãy dùng bản còn hỗ trợ). Mã đầy đủ của mọi chương trình nằm ở mục 10.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2 — Kiểm dữ liệu vào ngay cửa</a> và <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">4.2 — Chiến lược đánh phiên bản</a>: dữ liệu sai phải bị chặn ngay cửa bằng schema (bản mô tả hình dạng dữ liệu), và đổi hợp đồng thì phải giữ được client cũ. Bài này không giảng lại hai ý đó. Bài này làm đúng hai việc ấy khi “cửa” là API server của Kubernetes và bạn không viết dòng Express nào.</p></div>

<h3>1. Bức tranh: mẫu phiếu mới trong tủ hồ sơ của ban quản lý</h3>
<p>Từ chương 1 tới giờ bạn dùng các loại đối tượng có sẵn: Pod, Deployment, Service, ConfigMap. LabFlow lại có một thứ cụm không biết: <strong>phòng lab</strong>. Mỗi phòng có toà, sức chứa, số máy, giờ mở cửa.</p>
<p><strong>Liên tưởng:</strong> ban quản lý chuỗi quán ăn chỉ nhận những mẫu phiếu đã in sẵn. Bạn muốn một mẫu mới “phiếu khai phòng tiệc”. Bạn nộp <em>bản thiết kế mẫu phiếu</em>: có ô nào, ô nào bắt buộc, ô nào chỉ nhận số. Từ đó nhân viên quầy nhận phiếu loại mới, soát từng ô, rồi cất vào tủ.</p>
<div class="kv-grid">
<div class="kv"><span class="k">CRD — CustomResourceDefinition (khai báo loại tài nguyên tự định nghĩa)</span><span class="v">Bản thiết kế mẫu phiếu. Bản thân nó là một đối tượng cấp cụm.</span></div>
<div class="kv"><span class="k">Custom resource, viết tắt CR (tài nguyên tự định nghĩa)</span><span class="v">Một phiếu đã điền, ví dụ phòng <code>p201</code>.</span></div>
<div class="kv"><span class="k">Controller (bộ điều khiển)</span><span class="v">Người đọc phiếu rồi đi làm. CRD <em>không</em> mang theo người này.</span></div>
</div>
<p><strong>Bạn đang ở đâu trong cụm:</strong> mọi thứ trong bài xảy ra ở <strong>API server</strong> (cửa tiếp nhận mọi yêu cầu) và <strong>etcd</strong> (kho lưu trạng thái cụm). Scheduler, kubelet, kube-proxy và CoreDNS không đụng tới một PhongLab nào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · bạn</span><span class="lz-t">kubectl apply phong-p201.yaml</span><span class="lz-d">Gửi yêu cầu tới đường REST của nhóm API mới.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">bạn là ai, được phép không</span><span class="lz-d">Xác thực, rồi RBAC (phân quyền theo vai) như với Pod.</span></div>
<div class="lz-step"><span class="lz-k">3 · API server</span><span class="lz-t">đọc theo schema</span><span class="lz-d">Xử lý trường lạ, điền giá trị mặc định.</span></div>
<div class="lz-step"><span class="lz-k">4 · API server</span><span class="lz-t">kiểm hợp lệ và admission</span><span class="lz-d">Kiểu, miền giá trị, luật CEL; admission (kiểm soát nhận) có thể sửa hoặc chặn.</span></div>
<div class="lz-step"><span class="lz-k">5 · etcd</span><span class="lz-t">lưu phiếu</span><span class="lz-d">Hết. Muốn có hành động thì cần controller ở bài 12.2.</span></div>
</div>

<h3>2. Khi nào cần đối tượng mới thay vì ConfigMap</h3>
<p>Cách rẻ nhất để cất thông tin phòng lab là ConfigMap ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>. Nhưng ConfigMap chỉ là một túi cặp “tên → chuỗi chữ”. Sinh thử một cái chứa toàn rác bằng kubectl thật:</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/01-configmap-nhan-rac.mjs</code></pre>
<div class="out">$ kubectl create configmap phong-p201 --from-literal=... --dry-run=client -o yaml
apiVersion: v1
data:
  soMay: "-3"
  sucChua: bốn mươi
  toa: Z
kind: ConfigMap
metadata:
  name: phong-p201

$ kubectl apply --help   (trích tuỳ chọn --validate)
--validate='strict':
Must be one of: strict (or true), warn, ignore (or false). "true" or "strict" will use a schema to validate the input and fail the request if invalid.</div>
<p>Toà <code>Z</code> không tồn tại, sức chứa là chữ “bốn mươi”, số máy âm. Không ai phàn nàn, vì ConfigMap không biết “phòng lab” là gì. Lỗi chỉ lộ ra khi app đọc tới, có thể là lúc nửa đêm.</p>
<table><thead><tr><th>Câu hỏi</th><th>ConfigMap</th><th>Custom resource</th></tr></thead><tbody>
<tr><td>Dữ liệu là gì</td><td>Tệp cấu hình hoặc vài chuỗi cho app của chính bạn</td><td>Một “thứ” có tên, có trường, có nhiều cá thể</td></tr>
<tr><td>Ai đọc</td><td>Pod, qua biến môi trường hoặc tệp gắn vào</td><td>Controller và công cụ, qua Kubernetes API</td></tr>
<tr><td>Cụm có kiểm nội dung không</td><td>Không kiểm theo nghĩa của bạn</td><td>Có, theo schema bạn viết</td></tr>
<tr><td>kubectl</td><td><code>get configmap</code>, cột chung chung</td><td><code>get phonglabs</code>, cột riêng, <code>explain</code></td></tr>
<tr><td>Cái giá</td><td>Gần như không</td><td>Quyền cấp cụm để cài, phải lo phiên bản và controller</td></tr>
</tbody></table>
<p>Tài liệu chính thức gợi ý: có sẵn một định dạng tệp cấu hình quen thuộc (như <code>mysql.cnf</code>, <code>pom.xml</code>) thì dùng ConfigMap. Muốn dùng thư viện và CLI của Kubernetes để tạo, sửa “thứ mới” thì nghĩ tới custom resource.</p>
<p>Cũng đừng đẩy mọi dữ liệu vào đây. Custom resource nằm trong etcd cùng trạng thái của cả cụm; tài liệu cảnh báo không dùng nó để chứa lượng dữ liệu lớn. Với LabFlow:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng API, mức log, bật/tắt tính năng</div><div class="lz-nsub">ConfigMap. Chỉ app của bạn đọc.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phòng lab do đội hạ tầng khai trong Git</div><div class="lz-nsub">Ứng viên cho CRD: ít bản ghi, ít đổi, cần soát, có thể có controller.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Từng lượt đặt phòng của sinh viên</div><div class="lz-nsub">PostgreSQL. Dữ liệu nghiệp vụ, ghi nhiều, cần join và giao dịch.</div></div></div>
</div>
<p><strong>Nếu đồ án SWP391 của bạn chỉ có một web quản trị thêm/sửa phòng thì sao?</strong> Thì phòng lab là một bảng trong PostgreSQL. CRD không thay cho CSDL của ứng dụng.</p>
<p>Còn một đường mở rộng khác là <strong>API aggregation</strong> (gắn thêm một API server riêng do bạn viết). Nó linh hoạt hơn (ví dụ tự chọn nơi lưu) nhưng bạn phải viết và vận hành thêm một dịch vụ. CRD thì API server lo sẵn, nên người mới bắt đầu bằng CRD.</p>

<h3>3. Giải phẫu CRD PhongLab</h3>
<p>Tệp đầy đủ, đọc từ trên xuống; mục 4 giải thích phần <code>schema</code>.</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
    categories: [labflow]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: Gio
          type: string
          jsonPath: .spec.gio
          priority: 1
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      selectableFields:
        - jsonPath: .spec.toa
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer</code></pre>
<table><thead><tr><th>Trường</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>metadata.name</code></td><td>Bắt buộc đúng dạng <code>&lt;plural&gt;.&lt;group&gt;</code></td></tr>
<tr><td><code>spec.group</code></td><td>Nhóm API, đặt theo tên miền của bạn để không đụng người khác</td></tr>
<tr><td><code>spec.scope</code></td><td><code>Namespaced</code> (thuộc một namespace) hoặc <code>Cluster</code> (cả cụm)</td></tr>
<tr><td><code>names.kind</code> / <code>plural</code> / <code>singular</code></td><td>Tên trong YAML / tên trên đường REST / tên gõ ở CLI</td></tr>
<tr><td><code>names.shortNames</code></td><td>Gõ tắt: <code>kubectl get pl</code></td></tr>
<tr><td><code>names.categories</code></td><td>Nhóm gọi chung: <code>kubectl get labflow</code></td></tr>
<tr><td><code>versions[].served</code></td><td>Phiên bản này có được phục vụ qua API không</td></tr>
<tr><td><code>versions[].storage</code></td><td>Phiên bản dùng để ghi vào etcd; đúng <strong>một</strong> bản là <code>true</code></td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-12-1-crd/02-doc-yaml.mjs</code></pre>
<div class="out">crd-phonglab-v2.yaml     CustomResourceDefinition/phonglabs.labflow.example.com
crd-phonglab.yaml        CustomResourceDefinition/phonglabs.labflow.example.com
phong-go-sai.yaml        PhongLab/p410
phong-p201.yaml          PhongLab/p201
phong-sai.yaml           PhongLab/p999, PhongLab/p305
phonglab-configmap.yaml  ConfigMap/phong-p201
rbac-phonglab.yaml       ClusterRole/phonglab-view, ClusterRole/phonglab-edit

metadata.name          = phonglabs.labflow.example.com
plural + "." + group   = phonglabs.labflow.example.com
đường REST             = /apis/labflow.example.com/v1alpha1/namespaces/&lt;ns&gt;/phonglabs</div>
<p>Bài hướng dẫn cũ trên mạng hay viết <code>apiextensions.k8s.io/v1beta1</code>. Bản đó đã bị gỡ ở Kubernetes 1.22; dùng <code>apiextensions.k8s.io/v1</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng apply CRD xong là cụm “biết quản lý phòng lab”.</strong> CRD chỉ thêm một loại đối tượng vào API. Bạn khai <code>baoTri: true</code> thì cụm lưu đúng chữ đó, không khoá lịch đặt, không gửi email. Không có controller thì phiếu nằm im trong tủ. Tránh: trước khi dùng một loại mới, hỏi “ai đọc nó?” rồi kiểm controller đó có đang chạy không.</p></div>

<h3>4. openAPIV3Schema: để API server soát phiếu hộ bạn</h3>
<p><strong>openAPIV3Schema</strong> là phần mô tả hình dạng đối tượng, viết theo kiểu của chuẩn OpenAPI v3. Với <code>apiextensions.k8s.io/v1</code>, schema phải là <strong>structural schema</strong> (schema có cấu trúc rõ): gốc, mỗi trường và mỗi phần tử mảng đều khai <code>type</code> (trừ vài ngoại lệ có đánh dấu riêng).</p>
<table><thead><tr><th>Từ khoá</th><th>Chặn hoặc làm gì trong PhongLab</th></tr></thead><tbody>
<tr><td><code>type</code></td><td><code>sucChua: "40"</code> (chuỗi) bị từ chối vì cần số nguyên</td></tr>
<tr><td><code>required</code></td><td>Thiếu <code>toa</code>, <code>sucChua</code> hoặc <code>gio</code> thì từ chối</td></tr>
<tr><td><code>enum</code></td><td>Toà chỉ là A hoặc B</td></tr>
<tr><td><code>minimum</code> / <code>maximum</code></td><td>Sức chứa từ 1 đến 60</td></tr>
<tr><td><code>pattern</code></td><td>Biểu thức chính quy cho <code>gio</code></td></tr>
<tr><td><code>maxItems</code> / <code>maxLength</code></td><td>Giới hạn độ lớn của mảng và chuỗi</td></tr>
<tr><td><code>default</code></td><td>Không khai <code>baoTri</code> thì được điền <code>false</code></td></tr>
</tbody></table>
<p>Không phải từ khoá OpenAPI nào cũng dùng được. Ví dụ <code>$ref</code> không được đặt, và <code>additionalProperties: false</code> bị cấm. Trường lạ được xử lý bằng cơ chế khác, ngay dưới đây.</p>
<h4>Cách đọc cấu trúc lồng nhau của schema</h4>
<p>YAML của mục 3 dài vì schema lồng nhau. Đọc từ ngoài vào trong, chỉ cần ba từ khoá để định hướng. Đây là một mẩu rút gọn từ chính CRD đó:</p>
<pre><code class="language-yaml">openAPIV3Schema:
  type: object                  <span class="tok-comment"># gốc là một object</span>
  properties:                   <span class="tok-comment"># liệt kê các trường CON của object ngay phía trên (ở đây: spec)</span>
    spec:
      type: object
      required: [toa, sucChua]  <span class="tok-comment"># required đặt ở object CHA và liệt kê tên các trường con bắt buộc</span>
      properties:
        sucChua:
          type: integer
        thietBi:
          type: array
          items:                <span class="tok-comment"># items mô tả MỘT phần tử của mảng, không phải cả mảng</span>
            type: string
            maxLength: 40</code></pre>
<p>Quy tắc nhớ: <code>properties</code> đi xuống một tầng của object, <code>items</code> đi xuống một tầng của mảng, còn <code>required</code> không đi xuống mà chỉ liệt kê tên ở tầng mình đang đứng. Muốn thêm trường <code>tang</code> vào <code>spec</code> (bài Thực hành), bạn thêm nó dưới <code>spec.properties</code> và thêm tên vào <code>required</code> của <code>spec</code>, không phải của gốc.</p>
<h4>Trường lạ: cắt tỉa, cảnh báo hay từ chối</h4>
<p><strong>Pruning</strong> (cắt tỉa): trường không có trong schema bị bỏ trước khi lưu. Bạn gõ nhầm <code>baotri</code> thay cho <code>baoTri</code> thì chuyện gì xảy ra tuỳ mức <strong>field validation</strong> (kiểm tên trường ở phía server):</p>
<table><thead><tr><th>Mức</th><th>Kết quả</th><th>Ai dùng mặc định</th></tr></thead><tbody>
<tr><td><code>Strict</code></td><td>Từ chối cả yêu cầu</td><td>kubectl (<code>--validate=strict</code>)</td></tr>
<tr><td><code>Warn</code></td><td>Vẫn nhận, trường lạ bị bỏ, kèm cảnh báo</td><td>API server khi client không nói gì</td></tr>
<tr><td><code>Ignore</code></td><td>Bỏ lặng lẽ</td><td>Chỉ khi bạn yêu cầu</td></tr>
</tbody></table>
<p>Nghĩa là: gõ kubectl thì được che, còn một đoạn mã tự gọi API có thể mất trường mà chỉ nhận một dòng cảnh báo không ai đọc.</p>
<h4>Luật liên quan nhiều trường: CEL</h4>
<p><code>maximum</code> chỉ nhìn một trường. “Số máy không quá sức chứa” cần nhìn hai trường. Dùng <code>x-kubernetes-validations</code> với <strong>CEL</strong> (Common Expression Language — ngôn ngữ biểu thức ngắn), ổn định từ Kubernetes 1.29. Trong luật, <code>self</code> là giá trị tại chỗ gắn luật.</p>
<p>Luật có nhắc <code>oldSelf</code> (giá trị cũ) gọi là <strong>transition rule</strong> (luật chuyển tiếp): chỉ chạy khi <em>sửa</em>, không chạy khi tạo mới. <code>self == oldSelf</code> trên <code>toa</code> nghĩa là “đã khai toà thì không đổi được”.</p>
<p>Một phiếu đúng và hai phiếu sai:</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p201
spec:
  toa: A
  sucChua: 40
  soMay: 36
  gio: "07:00-21:00"
  thietBi: [may-chieu, bang-trang]</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p999
spec:
  toa: Z
  sucChua: "40"
  gio: "7h-21h"
  succhua: 40
---
apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p305
spec:
  toa: B
  sucChua: 30
  soMay: 45
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-bash">node chay/k8s-12-1-crd/03-kiem-schema.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Extend the Kubernetes API with CustomResourceDefinitions

== tạo p201
  điền mặc định : spec.baoTri=false
  kết quả       : NHẬN

== tạo p999
  điền mặc định : spec.soMay=0, spec.baoTri=false
  trường lạ     : spec.succhua (bị cắt nếu không ai chặn)
  kết quả       : TỪ CHỐI
   - spec.toa: chỉ nhận A|B, nhận "Z"
   - spec.sucChua: phải là integer, nhận "40"
   - spec.gio: không khớp pattern, nhận "7h-21h"

== tạo p305
  điền mặc định : spec.baoTri=false
  kết quả       : TỪ CHỐI
   - spec: soMay không được lớn hơn sucChua

== sửa p201: đổi toà A -&gt; B
  kết quả       : TỪ CHỐI
   - spec.toa: không được đổi toà của một phòng</div>
<div class="callout warn"><p><strong>Khác với kubectl thật:</strong> phiếu p999 có thêm trường lạ <code>succhua</code>. Mô phỏng liệt kê nó cùng ba lỗi schema, nhưng kubectl mặc định kiểm Strict nên API server từ chối ngay ở bước giải mã, chỉ báo <code>unknown field "spec.succhua"</code>, và bạn không thấy ba lỗi kia. Muốn thấy chúng, xoá dòng <code>succhua</code> hoặc dùng <code>--validate=ignore</code> (xem mục 7).</p></div>
<p>Chương trình đọc <em>chính</em> CRD ở trên. Nó giữ các quy tắc: kiểu, <code>required</code>, <code>enum</code>, miền giá trị, <code>pattern</code>, mặc định, cắt tỉa, luật chuyển tiếp. Nó <em>bỏ qua</em>: admission, bộ chạy CEL thật (chỉ hiểu phép so sánh đơn giản), giới hạn chi phí tính toán. Lời báo lỗi thật của API server khác chữ.</p>
<p>CEL có <strong>ngân sách tính toán</strong>: API server ước lượng chi phí của luật và từ chối CRD nếu quá đắt. Khai <code>maxItems</code>, <code>maxLength</code> giúp ước lượng đó thấp xuống. CEL cũng chỉ nhìn được chính đối tượng đang xét: không hỏi được “toà A đã có phòng trùng tên chưa”. Luật kiểu đó thuộc về controller hoặc admission webhook (máy chủ ngoài được API server hỏi trước khi nhận).</p>
<h4>Siết luật khi đã có dữ liệu</h4>
<p>Đội hạ tầng hạ <code>maximum</code> từ 60 xuống 35, trong khi <code>p201</code> đang lưu 40. Phiếu cũ không bị xoá. <strong>Validation ratcheting</strong> (chỉ siết phần bạn đụng vào), ổn định từ 1.33, cho phép sửa đối tượng đã “lỗi thời” miễn phần sai <em>không bị thay đổi</em>.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/04-mac-dinh-va-sieu-chat.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Validation ratcheting; chỉ tha giá trị lá không đổi
Đội siết: sucChua.maximum 60 -&gt; 35. p201 đang lưu sucChua=40.

bật baoTri (không đụng sucChua)    NHẬN
đổi sucChua 40 -&gt; 38               TỪ CHỐI: spec.sucChua: phải &lt;= 35, nhận 38
đổi sucChua 40 -&gt; 35               NHẬN
tạo mới một phòng sucChua=40       TỪ CHỐI: spec.sucChua: phải &lt;= 35, nhận 40</div>
<p>Không phải luật nào cũng được tha: luật chuyển tiếp và <code>required</code> mới thêm là hai ví dụ không được ratcheting. Vì vậy thêm một trường bắt buộc vào CRD đang có dữ liệu là thay đổi phá vỡ.</p>

<h3>5. kubectl cho đối tượng của riêng bạn</h3>
<h4>Cột hiển thị</h4>
<p><code>additionalPrinterColumns</code> chọn cột cho <code>kubectl get</code>, lấy giá trị theo <code>jsonPath</code> (đường dẫn tới trường). Cột tên luôn có sẵn. <code>priority: 0</code> (mặc định) hiện ở bảng thường, lớn hơn 0 chỉ hiện khi <code>-o wide</code>.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/08-cot-in.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cột nào hiện, lấy giá trị theo jsonPath (đơn giản: chỉ đường chấm)
Toa      .spec.toa                      luôn hiện    = A
SucChua  .spec.sucChua                  luôn hiện    = 40
BaoTri   .spec.baoTri                   luôn hiện    = false
DangDat  .status.dangDat                luôn hiện    = (trống: chưa ai ghi)
Gio      .spec.gio                      chỉ -o wide  = 07:00-21:00
Age      .metadata.creationTimestamp    luôn hiện    = (API server ghi lúc tạo)</div>
<h4>spec và status</h4>
<p><code>spec</code> là điều bạn <em>muốn</em>, <code>status</code> là điều <em>đang thật</em>. Bật <code>subresources.status</code> thì status có cửa riêng <code>/status</code>:</p>
<ul>
<li>Ghi vào đối tượng chính thì phần <code>status</code> bị bỏ qua.</li>
<li>Ghi vào <code>/status</code> thì mọi phần khác bị bỏ qua.</li>
<li><code>metadata.generation</code> (số đời) tăng khi <code>spec</code> đổi, không tăng khi chỉ đổi metadata hay status. Controller ghi lại số đã xử lý vào <code>observedGeneration</code>.</li>
</ul>
<p>Còn một cửa phụ nữa là <code>scale</code>, cho phép <code>kubectl scale</code> và HPA điều khiển số bản sao của đối tượng. Phòng lab không có “bản sao” nên bài không bật.</p>
<h4>Lọc, giải thích, phân quyền</h4>
<p><code>selectableFields</code> (ổn định từ 1.32) cho phép <code>--field-selector spec.toa=A</code>. Schema được công bố nên <code>kubectl explain phonglab.spec</code> chạy được như với Pod.</p>
<p>RBAC ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a> có một chỗ dễ vấp: các vai có sẵn <code>view</code>, <code>edit</code>, <code>admin</code> không tự biết loại mới của bạn. Bạn viết ClusterRole rồi gắn nhãn <strong>aggregate</strong> (gộp) để cụm nhập quyền đó vào vai có sẵn.</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: phonglab-view
  labels:
    rbac.authorization.k8s.io/aggregate-to-view: "true"
rules:
  - apiGroups: [labflow.example.com]
    resources: [phonglabs]
    verbs: [get, list, watch]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: phonglab-edit
  labels:
    rbac.authorization.k8s.io/aggregate-to-edit: "true"
    rbac.authorization.k8s.io/aggregate-to-admin: "true"
rules:
  - apiGroups: [labflow.example.com]
    resources: [phonglabs]
    verbs: [get, list, watch, create, update, patch, delete]</code></pre>
<pre><code class="language-bash">node chay/k8s-12-1-crd/09-rbac-gop.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo RBAC: Aggregated ClusterRoles

Mới apply CRD, chưa apply RBAC:
  vai view get    phonglabs -&gt; no
  vai view delete phonglabs -&gt; no
  vai edit get    phonglabs -&gt; no
  vai edit delete phonglabs -&gt; no

Sau khi apply rbac-phonglab.yaml:
  vai view get    phonglabs -&gt; yes
  vai view delete phonglabs -&gt; no
  vai edit get    phonglabs -&gt; yes
  vai edit delete phonglabs -&gt; yes</div>
<p>Còn một ý hay bị quên: <code>status</code> là tài nguyên con có quyền riêng. Quyền trên <code>phonglabs</code> không cho ghi vào <code>phonglabs/status</code>, và <code>rbac-phonglab.yaml</code> ở trên cũng không cấp. Controller muốn cập nhật status cần thêm một rule <code>resources: [phonglabs/status]</code> với verbs <code>get, update, patch</code>.</p>

<h3>6. Phiên bản của CRD</h3>
<p>Nhóm LabFlow thấy <code>gio: "07:00-21:00"</code> khó dùng, muốn tách thành <code>gioMo</code> và <code>gioDong</code>. Đổi tên trường là phá vỡ: client cũ vẫn gửi <code>gio</code>. Giải pháp là thêm phiên bản <code>v1</code> bên cạnh <code>v1alpha1</code>.</p>
<p><strong>Liên tưởng:</strong> quán đổi mẫu phiếu. Tủ hồ sơ cất theo <em>một</em> mẫu (storage). Quầy vẫn nhận cả mẫu cũ lẫn mới (served). Giữa hai mẫu cần một người chép lại cho đúng ô (conversion — chuyển đổi).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">client cũ</span><span class="lz-v">đọc/ghi v1alpha1 (trường gio), nhận cảnh báo deprecated (sắp bỏ)</span></div>
<div class="lz-layer"><span class="lz-k">client mới</span><span class="lz-v">đọc/ghi v1 (gioMo, gioDong)</span></div>
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">cần đổi phiên bản thì gọi conversion webhook</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">mỗi bản ghi nằm ở phiên bản storage tại LÚC nó được ghi</span></div>
</div>
<p>Phần mới trong tệp <code>crd-phonglab-v2.yaml</code> (tệp đầy đủ ở mục 10):</p>
<pre><code class="language-yaml">spec:
  conversion:
    strategy: Webhook
    webhook:
      conversionReviewVersions: [v1]
      clientConfig:
        service:
          namespace: labflow
          name: phonglab-convert
          path: /convert
          port: 443
        caBundle: Cg==  # thay bằng CA thật (base64)
  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      deprecationWarning: "labflow.example.com/v1alpha1 PhongLab sắp bỏ, hãy dùng v1"
      # ... schema cũ (gio)
    - name: v1
      served: true
      storage: true
      # ... schema mới (gioMo, gioDong)</code></pre>
<h4>None hay Webhook</h4>
<p><code>strategy: None</code> (mặc định) <em>không dịch dữ liệu</em>. Nó chỉ đổi chuỗi <code>apiVersion</code>, và trường không có trong schema có thể bị cắt. Dù có cắt hay không, <code>gioMo</code> không tự mọc ra từ <code>gio</code>. None chỉ hợp khi các phiên bản có cùng cấu trúc.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/05-none-vs-webhook.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Versions in CustomResourceDefinitions
trong etcd        : v1alpha1 {"toa":"A","sucChua":40,"soMay":36,"gio":"07:00-21:00","thietBi":["may-chieu","bang-trang"],"baoTri":false}

strategy: None   — client đọc v1
  trường bị mất   : spec.gio
  spec trả về     : {"toa":"A","sucChua":40,"soMay":36,"thietBi":["may-chieu","bang-trang"],"baoTri":false}
  thiếu           : spec.gioMo, spec.gioDong

strategy: Webhook — client đọc v1
  spec trả về     : {"toa":"A","sucChua":40,"soMay":36,"thietBi":["may-chieu","bang-trang"],"baoTri":false,"gioMo":"07:00","gioDong":"21:00"}
  hợp lệ với v1?  : true
  đi v1 rồi về    : giống bản gốc? true</div>
<p>Phép thử “đi rồi về giống bản gốc” gọi là <strong>round-trip</strong>. Viết nó thành test cho hàm chuyển đổi: client cũ đọc rồi ghi lại mà mất dữ liệu là lỗi rất khó phát hiện.</p>
<h4>Webhook là một máy chủ HTTP bình thường</h4>
<p>API server gửi một <code>ConversionReview</code> chứa các đối tượng và phiên bản muốn có; webhook trả lại đúng <code>uid</code> cùng kết quả. Webhook không được đổi <code>name</code>, <code>namespace</code>, <code>uid</code>, <code>kind</code> của đối tượng. Bạn quen Node thì đây chỉ là một route POST:</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/06-webhook-that.mjs</code></pre>
<div class="out">POST /convert uid=u-1 muốn=v1 -&gt; HTTP 200
  result: {"status":"Success"}
  spec  : {"toa":"A","sucChua":40,"gioMo":"07:00","gioDong":"21:00"}
POST /convert uid=u-2 muốn=v9 -&gt; HTTP 200
  result: {"status":"Failed","message":"không biết phiên bản labflow.example.com/v9"}</div>
<p>Đây là máy chủ thật chạy trên <code>127.0.0.1:19900</code>, nhưng người gọi là chính chương trình, không phải API server. Trong cụm, webhook <strong>bắt buộc HTTPS</strong> với chứng chỉ mà <code>caBundle</code> xác nhận.</p>
<p><strong>Nếu webhook chết thì sao?</strong> Những lần đọc, ghi cần chuyển đổi sẽ lỗi. Một Deployment nhỏ trở thành điểm sống còn của loại đối tượng đó: chạy nhiều bản, đặt probe, giám sát. Không apply <code>crd-phonglab-v2.yaml</code> lên cụm khi chưa có webhook chạy thật.</p>
<h4>Đổi storage không đổi dữ liệu cũ</h4>
<p>Chuyển <code>storage: true</code> sang v1 <em>không</em> làm bản ghi cũ tự đổi. Chúng chỉ được ghi lại ở v1 khi có người ghi vào. API server nhớ mọi phiên bản từng làm storage trong <code>status.storedVersions</code>; phiên bản còn trong danh sách đó thì chưa gỡ được khỏi CRD.</p>
<pre><code class="language-bash">node chay/k8s-12-1-crd/07-uu-tien-va-stored.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Version priority và storedVersions
xếp ưu tiên: v10 &gt; v2 &gt; v1 &gt; v11beta2 &gt; v10beta3 &gt; v3beta1 &gt; v12alpha1 &gt; v11alpha2 &gt; foo1 &gt; foo10

1. apply CRD, storage = v1         etcd: {"p201":"v1alpha1","p305":"v1alpha1","p410":"v1alpha1"} storedVersions: ["v1alpha1","v1"]
2. có người sửa p201               etcd: {"p201":"v1","p305":"v1alpha1","p410":"v1alpha1"} storedVersions: ["v1alpha1","v1"]
3. ghi lại mọi object              etcd: {"p201":"v1","p305":"v1","p410":"v1"} storedVersions: ["v1alpha1","v1"]
4. tự vá status.storedVersions     etcd: {"p201":"v1","p305":"v1","p410":"v1"} storedVersions: ["v1"]
5. giờ mới được xoá v1alpha1 khỏi spec.versions</div>
<p>Dòng đầu là <strong>version priority</strong> (thứ tự ưu tiên tên phiên bản): bản ổn định trước beta, beta trước alpha, số lớn trước. Vì vậy <code>kubectl get</code> mặc định dùng <code>v1</code> chứ không phải <code>v1alpha1</code>, dù storage là bản nào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">chạy webhook</span><span class="lz-d">Có test round-trip, có HTTPS.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">thêm v1, served</span><span class="lz-d">Storage vẫn ở bản cũ; thử đọc bằng cả hai.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">chuyển storage sang v1</span><span class="lz-d">Đánh dấu bản cũ deprecated.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">ghi lại mọi object</span><span class="lz-d">Rồi dọn <code>storedVersions</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">served: false, sau đó xoá</span><span class="lz-d">Chỉ khi chắc không còn client cũ.</span></div>
</div>
<p>Bước 4 làm tay như sau (in để bạn biết, chỉ chạy khi đã có webhook):</p>
<pre><code class="language-bash">kubectl get phonglabs -A -o json | kubectl replace -f -
kubectl patch crd phonglabs.labflow.example.com --subresource=status --type=merge &#92;
  -p '{"status":{"storedVersions":["v1"]}}'</code></pre>
<p>(Đoạn này không chạy trong bài — cần cụm và webhook; thứ tự các bước đã mô phỏng ở chương trình 07.) Kubernetes cũng có cơ chế storage version migration làm hộ việc ghi lại; xem trang tài liệu phiên bản ở cuối bài.</p>
<p><strong>Không phải thay đổi nào cũng cần phiên bản mới.</strong> Thêm một trường <em>không bắt buộc</em> thì sửa schema của bản hiện có là đủ. Đổi tên, đổi kiểu, hay đổi ý nghĩa của trường mới là lúc nghĩ tới phiên bản mới.</p>

<h3>7. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Đứng trong thư mục <code>chay/k8s-12-1-crd/</code>. Kiểm context trước: <code>kubectl config current-context</code> phải là cụm kind của bạn.</p>
<pre><code class="language-bash">kubectl create namespace bai-12-1
kubectl apply -f crd-phonglab.yaml
kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
kubectl api-resources --api-group=labflow.example.com
kubectl apply -n bai-12-1 -f phong-p201.yaml
kubectl get pl -n bai-12-1
kubectl get pl -n bai-12-1 -o wide
kubectl explain phonglab.spec
kubectl get labflow -n bai-12-1 --field-selector spec.toa=A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> CRD đạt điều kiện Established (API server đã mở đường REST mới, có thể mất vài giây); danh sách tài nguyên có <code>phonglabs</code> với tên tắt <code>pl</code>; bảng có các cột Toa, SucChua, BaoTri (false), DangDat (trống); bảng wide thêm cột Gio; lọc theo toà A vẫn ra p201. <strong>Đạt khi:</strong> đủ năm điều đó.</p></div>
<p>Giờ cố tình làm sai:</p>
<pre><code class="language-bash">kubectl apply -n bai-12-1 -f phong-sai.yaml
# xoá dòng "succhua: 40" khỏi phong-sai.yaml (hoặc thêm --validate=ignore) rồi chạy lại để thấy lỗi schema
kubectl apply -n bai-12-1 -f phong-sai.yaml --validate=ignore
kubectl apply -n bai-12-1 -f phong-go-sai.yaml
kubectl apply -n bai-12-1 -f phong-go-sai.yaml --validate=ignore
kubectl get pl p410 -n bai-12-1 -o yaml
kubectl patch pl p201 -n bai-12-1 --type=merge -p '{"spec":{"toa":"B"}}'
kubectl patch pl p201 -n bai-12-1 --subresource=status --type=merge -p '{"status":{"dangDat":2}}'
kubectl get pl -n bai-12-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> với <code>phong-sai.yaml</code>: kubectl mặc định kiểm Strict nên phiếu p999 (có trường lạ <code>succhua</code>) bị từ chối ngay ở bước giải mã, chỉ báo <code>unknown field "spec.succhua"</code>; bạn <em>chưa</em> thấy ba lỗi <code>toa</code>/<code>sucChua</code>/<code>gio</code> như ở mô phỏng mục 4. Hãy xoá dòng <code>succhua: 40</code> trong tệp (hoặc thêm <code>--validate=ignore</code>) rồi apply lại: lúc đó mới thấy lỗi schema của p999 với tên trường sai, còn p305 bị luật CEL từ chối. <code>phong-go-sai.yaml</code> (gõ <code>baotri</code>) bị từ chối ở lần đầu; lần có <code>--validate=ignore</code> thì được tạo, nhưng phần <code>spec</code> trong YAML đọc lại không có <code>baotri</code>, còn <code>baoTri: false</code>. Chữ <code>baotri</code> vẫn xuất hiện trong annotation <code>kubectl.kubernetes.io/last-applied-configuration</code> (kubectl apply ghi nguyên manifest bạn gửi vào đó); đó chỉ là bản chép tệp bạn gửi, không phải dữ liệu của spec. Đổi toà bị từ chối với câu thông báo bạn viết; sau khi vá status, cột DangDat hiện 2. <strong>Đạt khi:</strong> bạn chỉ ra được phòng p410 “tưởng đang bảo trì” nhưng thật ra không.</p></div>
<p>Thử quyền, rồi dọn:</p>
<pre><code class="language-bash">kubectl create serviceaccount xem -n bai-12-1
kubectl create rolebinding xem-view --clusterrole=view --serviceaccount=bai-12-1:xem -n bai-12-1
kubectl auth can-i list phonglabs.labflow.example.com -n bai-12-1 --as=system:serviceaccount:bai-12-1:xem
kubectl apply -f rbac-phonglab.yaml
kubectl auth can-i list phonglabs.labflow.example.com -n bai-12-1 --as=system:serviceaccount:bai-12-1:xem

kubectl delete -f rbac-phonglab.yaml
kubectl delete crd phonglabs.labflow.example.com
kubectl get pl -n bai-12-1
kubectl delete namespace bai-12-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> câu hỏi quyền trả <code>no</code> trước và <code>yes</code> sau khi apply RBAC; sau khi xoá CRD, <code>kubectl get pl</code> báo cụm không còn loại tài nguyên này. <strong>Đạt khi:</strong> bạn hiểu rằng p201 và p410 đã mất theo CRD dù bạn không xoá chúng.</p></div>

<h3>8. Chỗ nguy hiểm: xoá, cài đặt và kẻ xấu</h3>
<div class="callout danger"><p><strong>Xoá CRD là xoá mọi đối tượng của loại đó, ở mọi namespace.</strong> Tạo lại CRD cùng tên thì bắt đầu từ con số không. Một lệnh <code>kubectl delete -f</code> trên cả thư mục chứa tệp CRD là đủ gây ra chuyện đó.</p></div>
<ul>
<li><strong>Sao lưu:</strong> manifest nằm trong Git. Velero (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">bài 5.4</a>) sao lưu được các CR tạo tay. Khi restore, <code>status</code> mặc định <em>không</em> được khôi phục; muốn có phải bật riêng (<code>--status-include-resources</code>). Thường thì để <code>status</code> cho controller tính lại.</li>
<li><strong>Helm:</strong> CRD đặt trong thư mục <code>crds/</code> được cài lúc <code>helm install</code> (không chạy template), nhưng Helm không nâng cấp và không xoá chúng. Nâng chart mà quên nâng CRD thì controller mới nói chuyện với schema cũ.</li>
<li><strong>Finalizer</strong> (chốt giữ trước khi xoá): đối tượng có finalizer chỉ bị đánh dấu <code>deletionTimestamp</code> và nằm chờ controller gỡ chốt. Controller đã bị gỡ thì đối tượng kẹt mãi. Học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">bài 12.2</a>.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Controller thường có quyền rộng hơn người khai phiếu. Giả sử một controller đọc trường <code>image</code> trong CR rồi tạo Pod: ai được tạo CR là gián tiếp chạy được ảnh tuỳ ý bằng tay controller. Phòng: chỉ cấp quyền tạo CR cho người cần; schema bó hẹp giá trị; controller chỉ có quyền tối thiểu; đọc kỹ ClusterRole trước khi cài operator lạ từ mạng.</p>
<p><strong>Đối chiếu sự cố thật của cuongthai.com.</strong> Ngày 03/07/2026, hai quy trình deploy đua nhau và feed trả 500 vì schema CSDL đi sau ảnh mới. CRD có đúng kiểu thứ tự ấy: schema mới phải có trên cụm <em>trước</em> khi mã mới ghi trường mới. Làm ngược thì trường mới bị cắt, và client dùng mức <code>Warn</code> vẫn tưởng đã ghi thành công. CRD không tự sắp thứ tự hộ bạn.</p>

<h3>9. cuongthai.com có cần CRD không?</h3>
<p><strong>Không.</strong> cuongthai.com chạy Docker Compose trên một VPS. Những việc đang làm tay — tráo container, smoke-test, dọn đĩa theo lịch — không cần loại đối tượng mới. Cấu hình để trong tệp <code>.env</code> và Compose, dữ liệu nghiệp vụ để trong PostgreSQL, soát bằng schema trong Express.</p>
<p>CRD đáng dùng khi đủ cả ba: đã chạy trên Kubernetes; có một “thứ” được khai lặp lại nhiều lần bởi nhiều người; và có (hoặc sẽ viết) controller biến lời khai thành hành động. Phổ biến hơn nhiều là bạn <em>dùng</em> CRD của người khác: Application của Argo CD ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>, HTTPRoute của Gateway API ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">bài 3.4</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>CRD nằm trong Git, được review như mã. Đổi schema là đổi hợp đồng API.</li>
<li>Cài CRD là việc cấp cụm: thường chỉ đội platform (đội nền tảng) hoặc pipeline có quyền; dev khai CR trong namespace của mình.</li>
<li>CRD đi trước, CR đi sau: đợi Established rồi mới apply đối tượng. Trong GitOps, tách hoặc xếp thứ tự đồng bộ.</li>
<li>Thử CRD mới trên cụm staging có dữ liệu giống thật, gồm cả bản ghi cũ.</li>
<li>Trước khi nâng operator: đọc ghi chú nâng cấp xem có phiên bản CRD nào bị bỏ; xem <code>status.storedVersions</code>.</li>
<li>Không <code>kubectl delete crd</code> trên production nếu chưa có bản sao lưu đã thử khôi phục.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) “CRD là gì? Khác custom resource ra sao?”</strong> Mẫu: “CRD khai một loại đối tượng mới cho API server; custom resource là từng đối tượng của loại đó. CRD chỉ cho lưu và kiểm, muốn có hành động thì cần controller.” Đào sâu: vì sao cần controller? Vì API server không biết nghĩa nghiệp vụ của các trường. Lỗi hay gặp: nói “CRD chạy được logic”.</p>
<p><strong>(Fresher) “Khi nào dùng ConfigMap, khi nào dùng CRD?”</strong> Mẫu: “ConfigMap cho cấu hình app của mình; CRD khi cần một loại đối tượng có schema, phân quyền riêng và công cụ hoặc controller thao tác qua API.” Đào sâu: vì sao không lưu đơn đặt phòng bằng CR? etcd giữ trạng thái cụm, không phải CSDL nghiệp vụ. Lỗi hay gặp: coi CRD là CSDL miễn phí.</p>
<p><strong>(1–2 năm) “Gõ sai tên trường trong CR thì sao?”</strong> Mẫu: “Tuỳ field validation. kubectl mặc định Strict nên bị từ chối; API server mặc định Warn nên nhận, cắt trường lạ và cảnh báo.” Đào sâu: vì sao phải cắt? Để etcd không giữ dữ liệu không ai định nghĩa, sau này thêm trường cùng tên khỏi đụng rác cũ. Lỗi hay gặp: nói “cụm luôn báo lỗi”.</p>
<p><strong>(3+ năm) “Đổi tên một trường của CRD đang chạy production thế nào?”</strong> Mẫu: “Thêm phiên bản mới, viết conversion webhook có round-trip, served cả hai, chuyển storage, ghi lại object, dọn storedVersions, rồi mới tắt bản cũ.” Đào sâu: vì sao None không đủ? Vì nó không dịch dữ liệu. Webhook chết thì sao? Đọc ghi cần chuyển đổi bị lỗi. Lỗi hay gặp: đổi thẳng schema bản cũ.</p>

<h3>10. Mã đầy đủ</h3>
<p>Tạo thư mục <code>chay/k8s-12-1-crd/</code>, chép các tệp YAML ở trên và các tệp dưới đây. Ba tệp YAML còn lại:</p>
<p><strong><code>phonglab-configmap.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: phong-p201
data:
  toa: "Z"
  sucChua: "bốn mươi"
  soMay: "-3"</code></pre>
<p><strong><code>phong-go-sai.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p410
spec:
  toa: B
  sucChua: 30
  gio: "07:00-21:00"
  baotri: true</code></pre>
<p><strong><code>crd-phonglab-v2.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
    categories: [labflow]
  conversion:
    strategy: Webhook
    webhook:
      conversionReviewVersions: [v1]
      clientConfig:
        service:
          namespace: labflow
          name: phonglab-convert
          path: /convert
          port: 443
        caBundle: Cg==  # thay bằng CA thật (base64)
  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      deprecationWarning: "labflow.example.com/v1alpha1 PhongLab sắp bỏ, hãy dùng v1"
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: Gio
          type: string
          jsonPath: .spec.gio
          priority: 1
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      selectableFields:
        - jsonPath: .spec.toa
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer
    - name: v1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: GioMo
          type: string
          jsonPath: .spec.gioMo
          priority: 1
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      selectableFields:
        - jsonPath: .spec.toa
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gioMo, gioDong]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
                - rule: "self.gioMo &lt; self.gioDong"
                  message: "gioMo phải sớm hơn gioDong"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gioMo:
                  type: string
                  maxLength: 5
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$"
                gioDong:
                  type: string
                  maxLength: 5
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer</code></pre>
<p><strong><code>schema.mjs</code></strong></p>
<pre><code class="language-javascript">// Bản MÔ PHỎNG nhỏ cách API server xử lý một custom object theo openAPIV3Schema.
export function xuLy(schema, obj, cu) {
  const loi = [], cat = [], them = [];
  const di = (s, v, old, path) =&gt; {
    if (s.type === 'object') {
      if (typeof v !== 'object' || v === null || Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là object&#96;);
      for (const k of Object.keys(v)) if (!s.properties?.[k]) { cat.push(&#96;&#36;{path}.&#36;{k}&#96;); delete v[k]; }
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] === undefined &amp;&amp; sub.default !== undefined) { v[k] = sub.default; them.push(&#96;&#36;{path}.&#36;{k}=&#36;{sub.default}&#96;); }
      for (const k of s.required ?? []) if (v[k] === undefined) loi.push(&#96;&#36;{path}.&#36;{k}: bắt buộc&#96;);
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] !== undefined) di(sub, v[k], old?.[k], &#96;&#36;{path}.&#36;{k}&#96;);
    } else if (s.type === 'array') {
      if (!Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là array&#96;);
      if (s.maxItems !== undefined &amp;&amp; v.length &gt; s.maxItems) loi.push(&#96;&#36;{path}: tối đa &#36;{s.maxItems} phần tử&#96;);
      v.forEach((x, i) =&gt; di(s.items, x, undefined, &#96;&#36;{path}[&#36;{i}]&#96;));
    } else {
      const dung = s.type === 'integer' ? Number.isInteger(v) : typeof v === s.type;
      if (!dung) return loi.push(&#96;&#36;{path}: phải là &#36;{s.type}, nhận &#36;{JSON.stringify(v)}&#96;);
      const doi = old === undefined || old !== v; // ratcheting: giá trị lá không đổi thì được tha
      const bao = (m) =&gt; doi &amp;&amp; loi.push(&#96;&#36;{path}: &#36;{m}&#96;);
      if (s.enum &amp;&amp; !s.enum.includes(v)) bao(&#96;chỉ nhận &#36;{s.enum.join('|')}, nhận &#36;{JSON.stringify(v)}&#96;);
      if (s.minimum !== undefined &amp;&amp; v &lt; s.minimum) bao(&#96;phải &gt;= &#36;{s.minimum}&#96;);
      if (s.maximum !== undefined &amp;&amp; v &gt; s.maximum) bao(&#96;phải &lt;= &#36;{s.maximum}, nhận &#36;{v}&#96;);
      if (s.maxLength !== undefined &amp;&amp; v.length &gt; s.maxLength) bao(&#96;dài tối đa &#36;{s.maxLength}&#96;);
      if (s.pattern &amp;&amp; !new RegExp(s.pattern).test(v)) bao(&#96;không khớp pattern, nhận &#36;{JSON.stringify(v)}&#96;);
    }
    for (const r of s['x-kubernetes-validations'] ?? []) {
      const chuyenTiep = r.rule.includes('oldSelf');
      if (chuyenTiep &amp;&amp; old === undefined) continue; // luật chuyển tiếp không chạy khi tạo mới
      if (loi.some((l) =&gt; l.startsWith(path))) continue;
      if (!tinh(r.rule, v, old)) loi.push(&#96;&#36;{path}: &#36;{r.message}&#96;);
    }
  };
  const moi = structuredClone(obj);
  for (const k of ['spec', 'status']) {
    if (moi[k] === undefined) { if (schema.required?.includes(k)) loi.push(&#96;&#36;{k}: bắt buộc&#96;); continue; }
    di(schema.properties[k], moi[k], cu?.[k], k);
  }
  return { loi, cat, them, obj: moi };
}
// Chỉ hiểu một mẩu rất nhỏ của CEL: self, oldSelf, .ten, so sánh. KHÔNG phải bộ chạy CEL thật.
function tinh(rule, self, oldSelf) {
  if (!/^(oldSelf|self)(&#92;.&#92;w+)? (==|!=|&lt;=|&gt;=|&lt;|&gt;) (oldSelf|self)(&#92;.&#92;w+)?$/.test(rule))
    throw new Error(&#96;mô phỏng không hiểu luật CEL: &#36;{rule}&#96;);
  return new Function('self', 'oldSelf', &#96;return &#36;{rule}&#96;)(self, oldSelf);
}</code></pre>
<p><strong><code>convert.mjs</code></strong></p>
<pre><code class="language-javascript">// Đổi một PhongLab giữa v1alpha1 (gio: "07:00-21:00") và v1 (gioMo, gioDong)
export const G = 'labflow.example.com';
export function convert(obj, desiredAPIVersion) {
  const o = structuredClone(obj);
  if (o.apiVersion === desiredAPIVersion) return o;
  if (desiredAPIVersion === &#96;&#36;{G}/v1&#96;) {
    const [gioMo, gioDong] = o.spec.gio.split('-');
    delete o.spec.gio;
    Object.assign(o.spec, { gioMo, gioDong });
  } else if (desiredAPIVersion === &#96;&#36;{G}/v1alpha1&#96;) {
    o.spec.gio = &#96;&#36;{o.spec.gioMo}-&#36;{o.spec.gioDong}&#96;;
    delete o.spec.gioMo; delete o.spec.gioDong;
  } else throw new Error(&#96;không biết phiên bản &#36;{desiredAPIVersion}&#96;);
  o.apiVersion = desiredAPIVersion;
  return o;
}
export function review({ request }) {
  const response = { uid: request.uid };
  try {
    response.convertedObjects = request.objects.map((o) =&gt; convert(o, request.desiredAPIVersion));
    response.result = { status: 'Success' };
  } catch (e) {
    response.result = { status: 'Failed', message: e.message };
  }
  return { apiVersion: 'apiextensions.k8s.io/v1', kind: 'ConversionReview', response };
}</code></pre>
<p><strong><code>01-configmap-nhan-rac.mjs</code></strong></p>
<pre><code class="language-javascript">// ConfigMap nhận mọi thứ: sinh bằng kubectl client THẬT (không cần cụm)
import { execFileSync } from 'node:child_process';
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const args = ['create', 'configmap', 'phong-p201', '--from-literal=toa=Z',
  '--from-literal=sucChua=bốn mươi', '--from-literal=soMay=-3', '--dry-run=client', '-o', 'yaml'];
console.log('$ kubectl create configmap phong-p201 --from-literal=... --dry-run=client -o yaml');
console.log(execFileSync('kubectl', args, { env, encoding: 'utf8' }).trim());
console.log('&#92;n$ kubectl apply --help   (trích tuỳ chọn --validate)');
const help = execFileSync('kubectl', ['apply', '--help'], { env, encoding: 'utf8' });
const dong = help.split('&#92;n');
const i = dong.findIndex((l) =&gt; l.includes('--validate='));
console.log(dong[i].trim());
console.log(dong[i + 1].trim().split('. ').slice(0, 2).join('. ') + '.');</code></pre>
<p><strong><code>02-doc-yaml.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const dir = new URL('.', import.meta.url);
for (const f of fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(new URL(f, dir), 'utf8')).filter(Boolean);
  console.log(f.padEnd(24), docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', '));
}
const crd = yaml.load(fs.readFileSync(new URL('crd-phonglab.yaml', dir), 'utf8'));
const { group, names, versions } = crd.spec;
console.log('&#92;nmetadata.name          =', crd.metadata.name);
console.log('plural + "." + group   =', &#96;&#36;{names.plural}.&#36;{group}&#96;);
for (const v of versions) console.log('đường REST             =', &#96;/apis/&#36;{group}/&#36;{v.name}/namespaces/&lt;ns&gt;/&#36;{names.plural}&#96;);</code></pre>
<p><strong><code>03-kiem-schema.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
import { xuLy } from './schema.mjs';
const doc = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8')).filter(Boolean);
const schema = doc('crd-phonglab.yaml')[0].spec.versions[0].schema.openAPIV3Schema;
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Extend the Kubernetes API with CustomResourceDefinitions');
const in_ = (ten, r) =&gt; {
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  if (r.them.length) console.log('  điền mặc định :', r.them.join(', '));
  if (r.cat.length) console.log('  trường lạ     :', r.cat.join(', '), '(bị cắt nếu không ai chặn)');
  console.log('  kết quả       :', r.loi.length ? 'TỪ CHỐI' : 'NHẬN');
  for (const l of r.loi) console.log('   -', l);
};
for (const o of [...doc('phong-p201.yaml'), ...doc('phong-sai.yaml')]) in_(&#96;tạo &#36;{o.metadata.name}&#96;, xuLy(schema, o));
const p201 = xuLy(schema, doc('phong-p201.yaml')[0]).obj;
const doiToa = structuredClone(p201); doiToa.spec.toa = 'B';
in_('sửa p201: đổi toà A -&gt; B', xuLy(schema, doiToa, p201));</code></pre>
<p><strong><code>04-mac-dinh-va-sieu-chat.mjs</code></strong></p>
<pre><code class="language-javascript">// Siết schema SAU KHI đã có dữ liệu: validation ratcheting (ổn định từ 1.33)
import fs from 'node:fs';
import yaml from 'js-yaml';
import { xuLy } from './schema.mjs';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const schema = doc('crd-phonglab.yaml').spec.versions[0].schema.openAPIV3Schema;
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Validation ratcheting; chỉ tha giá trị lá không đổi');
const cu = xuLy(schema, doc('phong-p201.yaml')).obj; // lưu với sucChua = 40
const tran = 35; // trần mới của sức chứa
schema.properties.spec.properties.sucChua.maximum = tran;
console.log(&#96;Đội siết: sucChua.maximum 60 -&gt; &#36;{tran}. p201 đang lưu sucChua=40.&#92;n&#96;);
const thu = (ten, sua) =&gt; {
  const moi = structuredClone(cu); sua(moi.spec);
  const r = xuLy(schema, moi, cu);
  console.log(ten.padEnd(34), r.loi.length ? &#96;TỪ CHỐI: &#36;{r.loi[0]}&#96; : 'NHẬN');
};
thu('bật baoTri (không đụng sucChua)', (s) =&gt; (s.baoTri = true));
thu('đổi sucChua 40 -&gt; 38', (s) =&gt; (s.sucChua = 38));
thu('đổi sucChua 40 -&gt; 35', (s) =&gt; { s.sucChua = 35; s.soMay = 35; });
const r = xuLy(schema, doc('phong-p201.yaml'));
console.log('tạo mới một phòng sucChua=40'.padEnd(34), r.loi.length ? &#96;TỪ CHỐI: &#36;{r.loi[0]}&#96; : 'NHẬN');</code></pre>
<p><strong><code>05-none-vs-webhook.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import yaml from 'js-yaml';
import { xuLy } from './schema.mjs';
import { convert, G } from './convert.mjs';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const crd = doc('crd-phonglab-v2.yaml');
const v1 = crd.spec.versions.find((v) =&gt; v.name === 'v1').schema.openAPIV3Schema;
const cuSchema = crd.spec.versions.find((v) =&gt; v.name === 'v1alpha1').schema.openAPIV3Schema;
const luu = xuLy(cuSchema, doc('phong-p201.yaml')).obj; // đã lưu trong etcd ở v1alpha1
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Versions in CustomResourceDefinitions');
console.log('trong etcd        :', luu.apiVersion.split('/')[1], JSON.stringify(luu.spec));
// strategy None: chỉ đổi chuỗi apiVersion, rồi cắt trường lạ theo schema của phiên bản được hỏi
const none = xuLy(v1, { ...structuredClone(luu), apiVersion: &#96;&#36;{G}/v1&#96; });
console.log('&#92;nstrategy: None   — client đọc v1');
console.log('  trường bị mất   :', none.cat.join(', '));
console.log('  spec trả về     :', JSON.stringify(none.obj.spec));
console.log('  thiếu           :', none.loi.map((l) =&gt; l.split(':')[0]).join(', '));
const wh = convert(luu, &#96;&#36;{G}/v1&#96;);
console.log('&#92;nstrategy: Webhook — client đọc v1');
console.log('  spec trả về     :', JSON.stringify(wh.spec));
console.log('  hợp lệ với v1?  :', xuLy(v1, wh).loi.length === 0);
const ve = convert(wh, &#96;&#36;{G}/v1alpha1&#96;);
console.log('  đi v1 rồi về    : giống bản gốc?', isDeepStrictEqual(ve.spec, luu.spec));</code></pre>
<p><strong><code>06-webhook-that.mjs</code></strong></p>
<pre><code class="language-javascript">// Máy chủ chuyển đổi THẬT bằng node:http trên 127.0.0.1 (bản trong cụm bắt buộc HTTPS)
import http from 'node:http';
import { review, G } from './convert.mjs';
const server = http.createServer((req, res) =&gt; {
  let body = '';
  req.on('data', (c) =&gt; (body += c));
  req.on('end', () =&gt; {
    if (req.method !== 'POST' || req.url !== '/convert') return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(review(JSON.parse(body))));
  });
});
const hen = setTimeout(() =&gt; process.exit(1), 10_000);
await new Promise((ok) =&gt; server.listen(19900, '127.0.0.1', ok));
try {
  const goi = async (uid, desired, spec) =&gt; {
    const r = await fetch('http://127.0.0.1:19900/convert', { method: 'POST', body: JSON.stringify({
      apiVersion: 'apiextensions.k8s.io/v1', kind: 'ConversionReview',
      request: { uid, desiredAPIVersion: &#96;&#36;{G}/&#36;{desired}&#96;,
        objects: [{ apiVersion: &#96;&#36;{G}/v1alpha1&#96;, kind: 'PhongLab', metadata: { name: 'p201' }, spec }] } }) });
    const { response } = await r.json();
    console.log(&#96;POST /convert uid=&#36;{uid} muốn=&#36;{desired} -&gt; HTTP &#36;{r.status}&#96;);
    console.log('  result:', JSON.stringify(response.result));
    if (response.convertedObjects) console.log('  spec  :', JSON.stringify(response.convertedObjects[0].spec));
  };
  await goi('u-1', 'v1', { toa: 'A', sucChua: 40, gio: '07:00-21:00' });
  await goi('u-2', 'v9', { toa: 'A', sucChua: 40, gio: '07:00-21:00' });
} finally {
  clearTimeout(hen);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p><strong><code>07-uu-tien-va-stored.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục Version priority và storedVersions');
const tach = (v) =&gt; /^v(&#92;d+)(?:(alpha|beta)(&#92;d+))?$/.exec(v);
const bac = { alpha: 0, beta: 1, undefined: 2 }; // GA &gt; beta &gt; alpha
export const soSanh = (a, b) =&gt; {
  const x = tach(a), y = tach(b);
  if (!x || !y) return x ? -1 : y ? 1 : a &lt; b ? -1 : 1; // tên không theo mẫu xếp sau, theo chữ cái
  return bac[y[2]] - bac[x[2]] || y[1] - x[1] || (y[3] ?? 0) - (x[3] ?? 0);
};
const mau = ['foo10', 'v1', 'v11alpha2', 'v3beta1', 'v10', 'foo1', 'v2', 'v12alpha1', 'v10beta3', 'v11beta2'];
console.log('xếp ưu tiên:', mau.sort(soSanh).join(' &gt; '));

const crd = yaml.load(fs.readFileSync(new URL('crd-phonglab-v2.yaml', import.meta.url), 'utf8'));
const luu = crd.spec.versions.find((v) =&gt; v.storage).name;
const etcd = { p201: 'v1alpha1', p305: 'v1alpha1', p410: 'v1alpha1' };
const stored = new Set(['v1alpha1']);
stored.add(luu); // API server ghi mọi phiên bản TỪNG là storage
const in_ = (buoc) =&gt; console.log(buoc.padEnd(34), 'etcd:', JSON.stringify(etcd), 'storedVersions:', JSON.stringify([...stored]));
console.log('');
in_('1. apply CRD, storage = ' + luu);
etcd.p201 = luu; in_('2. có người sửa p201');
for (const k of Object.keys(etcd)) etcd[k] = luu;
in_('3. ghi lại mọi object');
if (Object.values(etcd).every((v) =&gt; v === luu)) { stored.clear(); stored.add(luu); }
in_('4. tự vá status.storedVersions');
console.log('5. giờ mới được xoá v1alpha1 khỏi spec.versions');</code></pre>
<p><strong><code>08-cot-in.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const cols = doc('crd-phonglab.yaml').spec.versions[0].additionalPrinterColumns;
const o = doc('phong-p201.yaml'); o.spec.baoTri ??= false; // mặc định đã được điền khi lưu
console.log('MÔ PHỎNG (không phải Kubernetes thật) — cột nào hiện, lấy giá trị theo jsonPath (đơn giản: chỉ đường chấm)');
for (const c of cols) {
  const v = c.jsonPath.slice(1).split('.').reduce((x, k) =&gt; x?.[k], o);
  const o_dau = (c.priority ?? 0) === 0 ? 'luôn hiện' : 'chỉ -o wide';
  console.log(c.name.padEnd(8), c.jsonPath.padEnd(30), o_dau.padEnd(12), '=', v !== undefined ? v : c.name === 'Age' ? '(API server ghi lúc tạo)' : '(trống: chưa ai ghi)');
}</code></pre>
<p><strong><code>09-rbac-gop.mjs</code></strong></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const roles = yaml.loadAll(fs.readFileSync(new URL('rbac-phonglab.yaml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo RBAC: Aggregated ClusterRoles');
// chỉ xét nhãn gắn thẳng trên hai ClusterRole của bài (không mô phỏng chuỗi gộp giữa view/edit/admin)
const hoi = (vai, verb, coGop) =&gt; coGop &amp;&amp; roles.some((r) =&gt;
  r.metadata.labels[&#96;rbac.authorization.k8s.io/aggregate-to-&#36;{vai}&#96;] === 'true' &amp;&amp;
  r.rules.some((x) =&gt; x.apiGroups.includes('labflow.example.com') &amp;&amp; x.resources.includes('phonglabs') &amp;&amp; x.verbs.includes(verb)));
for (const coGop of [false, true]) {
  console.log(coGop ? '&#92;nSau khi apply rbac-phonglab.yaml:' : '&#92;nMới apply CRD, chưa apply RBAC:');
  for (const vai of ['view', 'edit']) for (const verb of ['get', 'delete'])
    console.log(&#96;  vai &#36;{vai.padEnd(4)} &#36;{verb.padEnd(6)} phonglabs -&gt; &#36;{hoi(vai, verb, coGop) ? 'yes' : 'no'}&#96;);
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>phong-p201.yaml</code> đổi <code>soMay: 36</code> thành <code>soMay: 41</code>, chạy <code>node chay/k8s-12-1-crd/03-kiem-schema.mjs</code>, đọc dòng từ chối của p201. Đổi lại 36.</li>
<li>Trong <code>crd-phonglab.yaml</code>, thêm trường <code>tang</code> (<code>type: integer</code>, <code>minimum: 1</code>) dưới <code>spec.properties</code> và thêm <code>tang</code> vào <code>required</code>. Chạy lại 03: phiếu p201 cũ giờ ra sao? Viết một câu giải thích vì sao đây là thay đổi phá vỡ.</li>
<li>Bỏ <code>tang</code> khỏi <code>required</code>, chạy lại để thấy p201 được nhận.</li>
<li>Trong <code>04-mac-dinh-va-sieu-chat.mjs</code> đổi <code>const tran = 35</code> thành <code>45</code>, đoán bốn dòng kết quả trước khi chạy.</li>
<li>Nếu có cụm kind: làm mục 7.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>spec: soMay không được lớn hơn sucChua</code> cho p201; bước 2 in <code>spec.tang: bắt buộc</code>; bước 3 p201 trở lại NHẬN; bước 4 cả bốn dòng đều NHẬN.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CRD (khai báo loại tài nguyên tự định nghĩa)</span><span class="v">Dạy API server một loại đối tượng mới.</span></div>
<div class="kv"><span class="k">Structural schema (schema có cấu trúc rõ)</span><span class="v">Mọi trường đều khai kiểu; bắt buộc với CRD v1.</span></div>
<div class="kv"><span class="k">Pruning (cắt tỉa)</span><span class="v">Bỏ trường không có trong schema trước khi lưu.</span></div>
<div class="kv"><span class="k">CEL (ngôn ngữ biểu thức)</span><span class="v">Viết luật kiểm liên quan nhiều trường hoặc giá trị cũ.</span></div>
<div class="kv"><span class="k">Served / storage (được phục vụ / dùng để lưu)</span><span class="v">Phiên bản client dùng được / phiên bản ghi vào etcd.</span></div>
<div class="kv"><span class="k">Conversion webhook (máy chủ chuyển đổi)</span><span class="v">Dịch đối tượng giữa các phiên bản khác cấu trúc.</span></div>
<div class="kv"><span class="k">Subresource status (cửa phụ cho trạng thái)</span><span class="v">Tách đường ghi của spec và status.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CRD thêm loại đối tượng vào API; không có controller thì đối tượng chỉ được lưu và kiểm.</li>
<li>ConfigMap cho cấu hình của app, custom resource cho “thứ” có schema và quyền riêng, PostgreSQL cho dữ liệu nghiệp vụ.</li>
<li>openAPIV3Schema soát kiểu và miền giá trị, CEL soát luật liên trường; kubectl chặn trường lạ nhưng API server mặc định chỉ cảnh báo.</li>
<li>Đổi cấu trúc cần phiên bản mới và webhook; <code>None</code> không dịch dữ liệu, đổi storage không ghi lại bản cũ.</li>
<li>Xoá CRD là xoá mọi đối tượng của loại đó.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Custom Resources</span><span class="lc-sub">Khi nào dùng ConfigMap, CRD hay API aggregation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Extend the Kubernetes API with CustomResourceDefinitions</span><span class="lc-sub">Tra schema, CEL, ratcheting, cột in, subresource, finalizer.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Versions in CustomResourceDefinitions</span><span class="lc-sub">Served, storage, conversion webhook, ưu tiên phiên bản, storage migration.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions</span><span class="lc-sub">Thư mục crds/ làm được gì và không làm được gì.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — Operators: the controller pattern, reconcile loops and frameworks (Kubebuilder, Operator SDK, Kopf)|||12.2 — Operator: mẫu controller, vòng lặp đối soát và framework (Kubebuilder, Operator SDK, Kopf)",
      slug: "k8s-12-2-operator",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết tay một controller chạy được cho PhongLab, hiểu status, owner reference, finalizer, leader election và RBAC, rồi biết chọn Kubebuilder, Operator SDK hay Kopf và chấm điểm operator có sẵn.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.2 — Operators: controller pattern, reconcile loops, Kubebuilder, Operator SDK, Kopf|||12.2 — Operator: mẫu controller, vòng đối soát, Kubebuilder, Operator SDK, Kopf
      content: `${SL('k8s-12-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Operators</span>
<h2>An operator is a loop that compares "what you want" with "what exists" and pulls them together — it is short to write and hard to write durably</h2>
<p class="lead">In lesson 12.1 you got a <code>PhongLab</code> object, but the cluster only stores it and does nothing. Who creates a ConfigMap for each room, and who cleans up when a room is deleted? After this lesson you can write a working controller yourself, understand status, owner references and finalizers, know when to pick Kubebuilder, Operator SDK or Kopf, and score an operator someone else wrote before you let it run in your cluster.</p>
<p>This lesson continues <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">lesson 12.1</a> (the <code>PhongLab</code> CRD) and is studied after the capstone. You need Node 22 or later and <code>npm install js-yaml@4</code>. The programs in the lesson need <em>no cluster</em>. The real commands (section 9) need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The output comes from the authoring machine (macOS arm64, Node 26.8.1); yours prints the same content except where it depends on time. <code>PhongLab</code> means "lab room"; <code>toa</code> is the building, <code>sucChua</code> the capacity, <code>soMay</code> the number of computers, <code>gio</code> the opening hours, <code>baoTri</code> under maintenance. The programs print Vietnamese; the text explains each result. The full source of every program is in section 10.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Background Jobs 4.1 — Cron on many machines</a>: when two copies of the same program do the same job, exactly one copy must "hold the schedule" (a lease — a time-limited hold, with fencing so an old copy cannot overwrite). Operators meet exactly this problem, and Kubernetes ships a <code>Lease</code> object for it (section 5). This lesson does not repeat that theory.</p></div>

<h3>1. The picture: desired state and actual state</h3>
<p><strong>Analogy:</strong> the management of a restaurant chain. You write on the board "every branch always has 3 cooks" — that is the <em>desired state</em>. A manager walks the branches and counts the people at the stoves — that is the <em>actual state</em>. If someone is missing, call a replacement; if the count is right, move on. The manager does <em>not</em> need to remember "who took the day off yesterday". Counting today is enough.</p>
<p>The Kubernetes documentation describes exactly this with a thermostat: you set the temperature (desired), the room temperature is the actual one, and the thermostat switches equipment on and off to bring the two closer. In Kubernetes a <strong>controller</strong> is a never-ending loop that does this: it watches one kind of object that has a <code>spec</code> field (desired), looks at reality, and sends requests to the API server to move reality toward the spec. A controller also records what is true in <code>status</code>.</p>
<p>You already use many controllers without knowing their names: you create a Deployment, the Deployment controller creates a ReplicaSet, the ReplicaSet controller creates Pods (details in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>). The built-in controllers run inside <code>kube-controller-manager</code>. When a Pod dies you call nobody: the loop counts again, sees one missing, creates a new Pod.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Controller</span><span class="v">A loop that reads the spec, looks at reality, and moves reality closer to the spec. The docs: a control loop is a non-terminating loop that regulates the state of a system.</span></div>
<div class="kv"><span class="k">Operator</span><span class="v">A controller for a custom resource that carries the operational knowledge of one application (install, backup, upgrade). The docs: an operator is a client of the Kubernetes API acting as a controller for a CR.</span></div>
<div class="kv"><span class="k">Reconcile</span><span class="v">One run of the loop for ONE object: read, compare, fix the difference.</span></div>
<div class="kv"><span class="k">Level-triggered</span><span class="v">Decisions rest on the current state, not on "which event just arrived".</span></div>
</div>
<p><strong>Where you are in the cluster:</strong> the <strong>API server</strong> is where the controller reads the spec and writes the status; <strong>etcd</strong> stores both; <strong>kube-controller-manager</strong> runs the built-in controllers. Your operator does <em>not</em> live in the control plane: it is an ordinary Pod (usually kept alive by a Deployment), placed on a node by the <strong>scheduler</strong> and run by the <strong>kubelet</strong> like any Pod, then it calls the API server over the network. The docs say controllers can run outside the control plane, just as you would run any containerized application.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · read</span><span class="lz-t">the object's spec</span><span class="lz-d">For example PhongLab p201: building A, 40 seats, 36 computers, not under maintenance.</span></div>
<div class="lz-step"><span class="lz-k">2 · look</span><span class="lz-t">at what exists</span><span class="lz-d">Is the room's ConfigMap there, is its content right, is there a row for the room in the outside book.</span></div>
<div class="lz-step"><span class="lz-k">3 · compare</span><span class="lz-t">find the difference</span><span class="lz-d">No difference: stop and write nothing.</span></div>
<div class="lz-step"><span class="lz-k">4 · act</span><span class="lz-t">send requests to the API server</span><span class="lz-d">Create or fix exactly the part that differs. The controller does not run containers itself.</span></div>
<div class="lz-step"><span class="lz-k">5 · report</span><span class="lz-t">write the status</span><span class="lz-d">"Handled up to spec generation N, result so-and-so." Then back to step 1.</span></div>
</div>
<p>The most commonly misunderstood point: a good controller does <strong>not react to events</strong>, it reacts to <strong>state</strong>. Program 01 gives two managers the same series of incidents; manager A listens only to "someone left" notifications, manager B recounts every round. One notification is lost on the way (a network blip, the operator restarting):</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/01-vong-doi-soat.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ (đo trạng thái hiện tại, so với mong muốn, rồi kéo lại gần)
mong muốn = 3

lượt | nghỉ | quản lý A (nghe thông báo) | quản lý B (đi đếm mỗi lượt)
   1 |    0 | không làm gì               | đếm thấy 3/3, đủ  (A có 3, B có 3)
   2 |    1 | nhận thông báo, gọi 1 người bù | đếm thấy 2/3, gọi 1 người bù  (A có 3, B có 3)
   3 |    1 | thông báo bị lỡ — không biết gì | đếm thấy 2/3, gọi 1 người bù  (A có 2, B có 3)
   4 |    0 | không làm gì               | đếm thấy 3/3, đủ  (A có 2, B có 3)
   5 |    0 | không làm gì               | đếm thấy 3/3, đủ  (A có 2, B có 3)

cuối: A có 2/3, B có 3/3</div>
<p>A stays one person short forever because nothing <em>reminds</em> it to recount. B misses the same notification and is still fine, because B never needed it. This is why every framework teaches: the reconcile function receives the <em>name</em> of an object, then re-reads the latest state itself instead of trusting an event's content. This program is a <em>simulation</em> of a restaurant; it keeps the "measure, then pull closer" rule of the docs and ignores everything else in Kubernetes.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing a controller as an event handler ("when a new X arrives, do Y").</strong> When the operator restarts it misses every event that happened while it was down; two events arriving close together are handled on top of each other; an event that fails halfway never gets another chance. Avoid it: your function always computes "what should exist" from the spec, compares it with "what exists", and fixes only the difference. Then running once too often does no harm, and running once too rarely is repaired by the next round.</p></div>

<h3>2. A hand-written reconcile loop: controller.mjs</h3>
<p>The Kubernetes documentation says you can write an operator in any language that can act as a client of the Kubernetes API. So we write it in Node, with no framework, to see the skeleton before using code generators. The goal: every <code>PhongLab</code> brings (1) a ConfigMap <code>phong-&lt;name&gt;</code> holding the room's data for other services to read, and (2) a row in an "outside book" — something that lives <em>outside</em> the cluster (for example a table in the booking system's PostgreSQL; here a JSON file so you can see it).</p>
<p>The first step is a <em>pure</em> function that computes the desired child object from the spec. No network, no memory of the past:</p>
<pre><code class="language-javascript">function mongMuonCM(lab) {
  const s = lab.spec;
  return {
    apiVersion: 'v1', kind: 'ConfigMap',
    metadata: {
      name: &#96;phong-&#36;{lab.metadata.name}&#96;, namespace: ns,
      labels: { 'app.kubernetes.io/managed-by': 'phonglab-operator' },
      ownerReferences: [{ apiVersion: &#96;&#36;{G}/&#36;{V}&#96;, kind: 'PhongLab', name: lab.metadata.name,
        uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
    },
    data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio,
            trangThai: s.baoTri ? 'bao-tri' : 'mo' },
  };
}</code></pre>
<p>The rest of <code>doiSoat(lab)</code> is simply: fetch the existing ConfigMap; if it is missing (404) create it; if it exists but its <code>data</code> differs then <code>PATCH</code>; if it is the same do nothing. Every call goes through one function <code>goi(method, path, body)</code> that uses Node's built-in <code>fetch</code>. The controller talks to <code>kubectl proxy</code> (a local port that forwards requests to the API server using your kubeconfig credentials), so it needs no authentication code — which also means the lab in section 9 (steps 4–8) runs the controller with your kubeconfig's admin rights and so does not prove that <code>rbac-operator.yaml</code> is sufficient (step 9 does).</p>
<p><strong>An easy mistake: how to compare <code>data</code>.</strong> The naive way is <code>JSON.stringify(current.data) !== JSON.stringify(desired.data)</code>. It is wrong because a JSON string depends on <em>key order</em>: a real API server returns a ConfigMap's <code>data</code> with the keys sorted (<code>gio</code>, <code>soMay</code>, <code>sucChua</code>, <code>toa</code>, <code>trangThai</code>), while our function builds it in the order <code>toa</code>, <code>sucChua</code>, <code>soMay</code>… The content is identical but the strings differ, so on a kind cluster the controller would print "ConfigMap differs… repairing" and <code>PATCH</code> forever, every 5-second round — the opposite of the promise that later rounds only print "ConfigMap is already right". So <code>controller.mjs</code> compares <em>each desired key</em> (the function <code>lechData</code>); extra keys added by others are ignored. Program 06 runs exactly this point on its own:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/06-thu-tu-khoa.mjs</code></pre>
<div class="out">ta tính ra : {"toa":"A","sucChua":"40","soMay":"36","gio":"07:00-21:00","trangThai":"mo"}
API trả về : {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"} (cùng nội dung, khác thứ tự)
so chuỗi JSON  → lệch? true  ← cách SAI: mỗi vòng 5 giây sẽ in "lệch, sửa lại" và PATCH mãi
so từng khoá   → lệch? false  ← cách của controller.mjs</div>
<div class="callout warn"><p><strong>The first version of the mock hid this bug.</strong> It kept the write order, so the JSON-string comparison looked right and demo 02 showed nothing. The current <code>mock-api.mjs</code> sorts keys like the real API; I put the string comparison back into the controller and ran 02 against the new mock, and it printed 6 "ConfigMap differs" lines instead of 2. The general lesson: a mock only proves what it imitates, so wherever the mock is simpler than the real thing (key order, admission, watch) is where bugs hide.</p></div>
<p>A run without a cluster: <code>02-chay-controller.mjs</code> runs <em>the very same</em> <code>controller.mjs</code> (real code) but talks to <code>mock-api.mjs</code>, a fake API of about 90 lines on port 19900. It reads the actual <code>phong-p201.yaml</code>, then plays a series of events: apply, do nothing, someone hand-edits the ConfigMap, a spec change, two writers colliding, a delete.</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/02-chay-controller.mjs</code></pre>
<div class="out">API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nhưng nơi nó gọi chỉ là mock-api.mjs.

▶ bạn: kubectl apply -f phong-p201.yaml
[vòng 1] p201: đặt finalizer → 200
[vòng 1] p201: ghi sổ ngoài
[vòng 1] p201: ConfigMap phong-p201 chưa có → tạo (201)
[vòng 1] p201: cập nhật status (phase=Mo, observedGeneration=1) → 200
   → PhongLab p201: generation=1 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=Mo observedGeneration=1
   → ConfigMap phong-p201: {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"}

▶ không ai làm gì thêm
[vòng 2] p201: ConfigMap đã đúng
[vòng 2] p201: status đã đúng

▶ ai đó sửa tay ConfigMap: soMay=999
[vòng 3] p201: ConfigMap lệch so với spec → sửa lại (200)
[vòng 3] p201: status đã đúng
   → PhongLab p201: generation=1 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=Mo observedGeneration=1
   → ConfigMap phong-p201: {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"}

▶ bạn: đặt baoTri=true (spec đổi → generation tăng)
[vòng 4] p201: ConfigMap lệch so với spec → sửa lại (200)
[vòng 4] p201: cập nhật status (phase=BaoTri, observedGeneration=2) → 200
   → PhongLab p201: generation=2 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=BaoTri observedGeneration=2
   → ConfigMap phong-p201: {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"bao-tri"}

▶ bạn: apply thêm phòng p202; đúng lúc controller đặt finalizer thì có người khác ghi vào p202 (mô phỏng 409)
[vòng 5] p201: ConfigMap đã đúng
[vòng 5] p201: status đã đúng
[vòng 5] p202: 409 xung đột phiên bản khi đặt finalizer → bỏ vòng này, vòng sau đọc lại và thử tiếp
[vòng 6] p201: ConfigMap đã đúng
[vòng 6] p201: status đã đúng
[vòng 6] p202: đặt finalizer → 200
[vòng 6] p202: ghi sổ ngoài
[vòng 6] p202: ConfigMap phong-p202 chưa có → tạo (201)
[vòng 6] p202: cập nhật status (phase=Mo, observedGeneration=1) → 200
   → PhongLab p202: generation=1 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=Mo observedGeneration=1
   → ConfigMap phong-p202: {"gio":"07:00-21:00","soMay":"28","sucChua":"30","toa":"B","trangThai":"mo"}

▶ bạn: kubectl delete phonglab p201
   → p201 còn trong kho: true (có deletionTimestamp: true)
[vòng 7] p201: đang xoá → gỡ khỏi sổ ngoài, nhả finalizer
[vòng 7] p201: PATCH nhả finalizer → 200
[vòng 7] p202: ConfigMap đã đúng
[vòng 7] p202: status đã đúng
   → p201 còn: false, ConfigMap phong-p201 còn: false (dọn theo ownerReferences)
   → sổ ngoài: { "p202": { "toa": "B", "sucChua": 30 } }

số lệnh gọi API của controller: 26</div>
<p>Read the output round by round:</p>
<ul>
<li><strong>Round 1:</strong> a new object. The controller sets a finalizer (section 4), writes the outside book, finds the ConfigMap 404 and creates it, then writes the status. One round does all four jobs because each job checks "does it already exist" on its own.</li>
<li><strong>Round 2:</strong> nothing changed, and not a single write. This is <strong>idempotency</strong> (running it any number of times gives one result).</li>
<li><strong>Round 3:</strong> someone changed <code>soMay</code> to 999 in the ConfigMap. The controller does not know who and does not need to: it sees a difference from the spec and repairs it. To change the number of computers, edit the <em>PhongLab</em>, not the child ConfigMap. This is an important operational lesson: the child object is owned by the controller, and hand edits get overwritten.</li>
<li><strong>Round 4:</strong> the spec changed (<code>baoTri: true</code>), <code>generation</code> became 2, the controller fixed the ConfigMap and wrote <code>observedGeneration=2</code>.</li>
<li><strong>Rounds 5–6:</strong> the call that sets the finalizer on p202 gets a 409. The next section explains it. The following round succeeds.</li>
<li><strong>Round 7:</strong> deleting p201 — section 4 dissects it.</li>
</ul>
<h4>409 Conflict: two parties write the same object</h4>
<p>Every object has a <code>metadata.resourceVersion</code> that changes on each write. The API concepts documentation: when a client sends a <code>resourceVersion</code> and it is stale, the API server returns <strong>409 Conflict</strong> so lost updates can be detected. The lesson's controller includes <code>resourceVersion</code> in the calls that set and release the finalizer; on a 409 it abandons the round, and the next round reads the new copy and continues. No locks and no special queue: <em>state</em> is the source of truth, so retrying is always safe.</p>
<p>This is the finalizer-setting code in <code>controller.mjs</code>. Newcomers often read <code>resourceVersion</code> here as a piece of data to store; it is actually a <em>condition</em>:</p>
<pre><code class="language-javascript">const r = await goi('PATCH', duongCR(ten), { metadata: {
  resourceVersion: lab.metadata.resourceVersion,  <span class="tok-comment">// CONDITION: "write only if nobody has changed this object since I read it"</span>
  finalizers: [...fins, FIN],                     <span class="tok-comment">// a merge-patch replaces the WHOLE array, so send the old list + the new key</span>
} });
if (r.code === 409) return;  <span class="tok-comment">// someone wrote first: abandon this round, the next round re-reads the new copy</span></code></pre>
<p>Why is it needed? Two writers both read <code>finalizers: [A]</code>; one writes <code>[A, B]</code>, the other writes <code>[A, C]</code>. Without the condition the later writer wipes out <code>B</code> and nobody notices (a <em>lost update</em>). With <code>resourceVersion</code> the later writer gets a 409, re-reads <code>[A, B]</code>, and writes <code>[A, B, C]</code>.</p>
<div class="callout warn"><p><strong>Not verified on a real cluster:</strong> the docs describe the 409 clearly for update (PUT) requests that carry a <code>resourceVersion</code>. I use the same approach in a PATCH body and have not verified that behavior on a real cluster; the mock imitates it. You can check it in section 9 (step 8). If your cluster does not return 409, the controller is still correct because everything else is idempotent; you only lose the protection against overwrites.</p></div>
<h4>When reconciling fails: back off, do not hammer</h4>
<p>Suppose the system outside the cluster (the booking book) is down. Retrying every millisecond would pour thousands of calls into a system that is already weak. A framework puts the object back in a queue and retries after an <em>increasing</em> delay on each failure: the controller-runtime documentation says its default rate limiter combines an overall token bucket with a per-item exponential backoff. Program 04 illustrates it with parameters chosen by this lesson — they are not the defaults of any framework; read your framework's docs for the real values:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/04-lui-lai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — minh hoạ mẫu "trả lỗi thì hàng đợi xếp lại sau một khoảng tăng dần" (controller-runtime mặc định có bộ lùi theo cấp số nhân cho từng đối tượng; con số ở đây do bài chọn)
tham số: cơ sở 1s, gấp đôi mỗi lần lỗi, trần 60s; hệ thống ngoài hỏng 6 lần đầu
t=  0s  lần 1: lỗi → thử lại sau 1s
t=  1s  lần 2: lỗi → thử lại sau 2s
t=  3s  lần 3: lỗi → thử lại sau 4s
t=  7s  lần 4: lỗi → thử lại sau 8s
t= 15s  lần 5: lỗi → thử lại sau 16s
t= 31s  lần 6: lỗi → thử lại sau 32s
t= 63s  lần 7: THÀNH CÔNG → xoá bộ đếm lỗi

đối chiếu: nếu thử lại mỗi 10 ms không lùi, trong 30 giây hệ thống ngoài đang hỏng sẽ nhận khoảng 3000 lời gọi; có lùi thì trong 30 giây đầu chỉ nhận 5.</div>
<p>It is the same idea as the kubelet's CrashLoopBackOff (10 seconds, 20 seconds, … capped at 5 minutes, which you will meet in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>): the system throttles itself so it does not make things worse.</p>
<h4>Simulation is not the real thing: five ways controller.mjs differs from a real operator</h4>
<table><thead><tr><th>controller.mjs in this lesson</th><th>An operator built with a framework</th></tr></thead><tbody>
<tr><td>Asks for the PhongLab list every 5 seconds (polling)</td><td>Uses an <strong>informer</strong>: a local cache kept in sync with the API server by list then watch. When something changes it pushes the object's <em>name</em> onto a queue</td></tr>
<tr><td>One round handles every object in sequence</td><td>A de-duplicating queue: many events for one object collapse into one reconcile; several workers handle different objects in parallel</td></tr>
<tr><td>On error it prints a log line and waits for the next round</td><td>If the function returns an error the object goes back on the queue with a growing delay; it can also return "retry in N seconds" to schedule itself</td></tr>
<tr><td>After writing the status, the next round just compares again and nothing more happens</td><td><strong>The most common trap when moving to a framework:</strong> writing <code>status</code> changes <code>resourceVersion</code>, produces a watch event and triggers a reconcile <em>again</em>, which writes the status again… a loop. Two ways to stop it: a predicate on <code>generation</code> (controller-runtime's <code>GenerationChangedPredicate</code>: react only when the spec changed, because <code>generation</code> does not rise when only the status changes — true for a CRD with the <code>/status</code> subresource), or write only when the value really differs. <code>controller.mjs</code> does the latter: it compares <code>observedGeneration</code> and <code>phase</code> before PATCHing <code>/status</code></td></tr>
<tr><td>A hand-edited child ConfigMap is repaired only on the next 5-second round</td><td>A framework also watches the <em>child objects</em>: in Kubebuilder, <code>Owns(&amp;corev1.ConfigMap{})</code> makes every ConfigMap change push the owning PhongLab's name (via ownerReferences) onto the queue ⇒ repaired almost at once. If you filtered PhongLab with <code>GenerationChangedPredicate</code> you still need <code>Owns</code>: child events come from their own source and that filter does not block them</td></tr>
</tbody></table>
<p>Kubebuilder's function looks like <code>Reconcile(ctx context.Context, req ctrl.Request)</code> and in the official tutorial begins with <code>r.Get(ctx, req.NamespacedName, &amp;obj)</code>: it receives a <em>name</em>, then re-reads. That is exactly what program 01 says.</p>

<h3>3. Status: where the controller says "what I saw and what I did"</h3>
<p><code>spec</code> is what you said, <code>status</code> is the controller's answer. Two important fields in <code>controller.mjs</code>:</p>
<ul>
<li><code>observedGeneration</code>: the spec generation the controller has finished handling. <code>metadata.generation</code> increases every time the spec changes (round 4 above: 1 → 2). If <code>generation=2</code> but <code>observedGeneration=1</code> then the status is <em>stale</em>: the controller has not caught up (or is dead). Rollout-waiting tools and on-call engineers use this pair to know whether the status can be trusted.</li>
<li><code>conditions</code>: a list of conditions such as <code>type: Ready</code>, <code>status: "True"</code>, with a <code>reason</code> (short code) and a <code>message</code> (a sentence for people). This shared shape lets one command wait on any CR that has <code>conditions</code>: <code>kubectl wait --for=condition=Ready phonglab/p201 -n labflow --timeout=60s</code> (as long as the status has a <code>Ready</code> condition with <code>status: "True"</code>). Do not overstate it: other tools do not understand arbitrary CRs by themselves. <code>helm --wait</code> (Helm 3) only waits for built-in kinds such as Pod, Deployment and Service; Argo CD needs a separate health check (a Lua script) per CRD to know which CR counts as healthy. Tool versions change, so read the docs of the version you use.</li>
</ul>
<p>Status sits in the <code>/status</code> subresource, so it is written by a separate call with a separate permission (lesson 12.1 said so: <code>phonglabs/status</code> is a different RBAC resource from <code>phonglabs</code>). This lesson's CRD (<code>crd-phonglab.yaml</code>) adds <code>phase</code>, <code>observedGeneration</code> and <code>conditions</code> to the <code>status</code> schema; fields missing from the schema are pruned, as lesson 12.1 taught.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — letting <code>Ready=True</code> lie.</strong> This lesson's operator only knows "the ConfigMap matches the spec"; it does not know whether any service reads it and works. It is the same kind of failure as the 18 August 2026 incident on cuongthai.com: green build, green push, green swap, and still the API was dead (502) for about seven minutes, because "green" only says the steps ran, not that the system can serve. Avoid it: name the condition after what you actually checked (<code>ConfigSynced</code>, not <code>Ready</code>, if you checked nothing more), and turn <code>Ready</code> on only after a real check (for example the readiness of the Pods the operator creates).</p></div>

<h3>4. Owner reference and finalizer: cleaning up on delete</h3>
<h4>Owner reference — owner and dependent</h4>
<p>The ConfigMap the controller creates carries <code>ownerReferences</code> pointing to the PhongLab (name, <code>uid</code>, <code>controller: true</code>, <code>blockOwnerDeletion: true</code>). The docs: an owner reference helps parts of Kubernetes avoid touching objects that are not theirs, and it is what the <strong>garbage collector</strong> (the cluster's tidy-up component) uses to delete dependents when the owner disappears. In round 7 of program 02 the ConfigMap <code>phong-p201</code> vanishes only because the PhongLab p201 is gone; the controller issues no delete call.</p>
<table><thead><tr><th></th><th>Labels and selectors</th><th>ownerReferences</th></tr></thead><tbody>
<tr><td>Used to</td><td>Group/select objects (a Service selects Pods)</td><td>Record "this object belongs to that object"</td></tr>
<tr><td>Who reads it</td><td>Controllers that need the set of related objects</td><td>The garbage collector when cleaning up; other controllers to avoid collisions</td></tr>
<tr><td>Constraint</td><td>Free-form</td><td>Same namespace; the docs say cross-namespace owner references are disallowed</td></tr>
</tbody></table>
<p>Two details from the docs: <code>blockOwnerDeletion</code> decides which dependents may block deletion of the owner in <em>foreground</em> deletion (dependents first, owner afterwards); and in <em>orphan</em> deletion the dependents are left behind instead of being deleted. When your own code creates children, always set an owner reference. Frameworks have a helper (in Kubebuilder it is <code>ctrl.SetControllerReference</code>).</p>
<h4>Finalizer — "wait, I still have cleanup to do"</h4>
<p>An owner reference only cleans up things <em>inside the cluster</em>. The p201 row in the outside book (a PostgreSQL table, a DNS record, a bucket) is invisible to the garbage collector. You need a mechanism that makes a delete wait until the controller has cleaned up: a <strong>finalizer</strong> (a deletion blocker). The docs: a finalizer is a list of keys in <code>metadata.finalizers</code>; when you delete an object that has finalizers, the API server sets <code>metadata.deletionTimestamp</code>, returns 202 and keeps the object in a <em>terminating</em> state; when the controller finishes cleaning up it removes its key; only when the list is empty is the object really deleted.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you</span><span class="lz-t">kubectl delete phonglab p201</span><span class="lz-d">There is a finalizer, so it is not deleted yet.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">sets deletionTimestamp</span><span class="lz-d">Returns 202. The object is still readable, now "terminating".</span></div>
<div class="lz-step"><span class="lz-k">3 · controller</span><span class="lz-t">sees deletionTimestamp</span><span class="lz-d">Removes the p201 row from the outside book.</span></div>
<div class="lz-step"><span class="lz-k">4 · controller</span><span class="lz-t">removes its finalizer</span><span class="lz-d">A PATCH drops its key from metadata.finalizers.</span></div>
<div class="lz-step"><span class="lz-k">5 · API server + GC</span><span class="lz-t">real delete, dependents cleaned</span><span class="lz-d">Empty list ⇒ the PhongLab is deleted; the child ConfigMap is collected by the garbage collector.</span></div>
</div>
<p>Two rules from the docs shape the design: a custom finalizer name <em>should</em> be a qualified name such as <code>example.com/key-name</code> (a bare name with no domain prefix easily collides with someone else's finalizer; since about v1.28 the API server only prints a warning for bare names and does not reject them — see the note right below), and once <code>deletionTimestamp</code> is set you can only <em>remove</em> finalizers, not <em>add</em> them. That is why this lesson's controller sets the finalizer in the very first reconcile, <em>before</em> it writes anything outside. If you create the outside thing first and set the finalizer afterwards, an object deleted in exactly that gap leaves garbage behind with no blocker to hold it.</p>
<div class="callout warn"><p><strong>The docs and real behavior may differ on bare names.</strong> The Kubernetes finalizers page says the API server "rejects" names that are not qualified, but the actual name check only requires a valid name (a bare name is still valid) and, since about v1.28, returns a warning like <em>prefer a domain-qualified finalizer name</em>. I could not try it on a cluster while writing this lesson: step 10 in section 9 lets you check on your own cluster. Whatever the result, use the form <code>example.com/key</code>: it is right under both readings.</p></div>
<p>What happens when the controller is <em>not running</em> at the moment you delete? Program 03 does two things: turn the controller back on (the right way) and remove the finalizer by hand while the controller is still off:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/03-controller-chet.mjs</code></pre>
<div class="out">API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nơi nó gọi là mock-api.mjs.

▶ controller chạy một vòng (tạo finalizer, ConfigMap, sổ ngoài)
[vòng 1] p201: đặt finalizer → 200
[vòng 1] p201: ghi sổ ngoài
[vòng 1] p201: ConfigMap phong-p201 chưa có → tạo (201)
[vòng 1] p201: cập nhật status (phase=Mo, observedGeneration=1) → 200

▶ controller bị tắt (Pod operator chết). Bạn: kubectl delete phonglab p201
   → p201 còn: true, deletionTimestamp: true, finalizers: ["labflow.example.com/giu-so-ngoai"]
   → (không ai chạy vòng nào: đối tượng đứng ở "Terminating" mãi)

▶ cách 1 — bật lại controller:
[vòng 2] p201: đang xoá → gỡ khỏi sổ ngoài, nhả finalizer
[vòng 2] p201: PATCH nhả finalizer → 200
   → p201 còn: false; sổ ngoài: {}

▶ làm lại từ đầu, lần này cách 2 — gỡ finalizer bằng tay (kubectl patch … finalizers null) khi controller vẫn tắt
[vòng 3] p201: đặt finalizer → 200
[vòng 3] p201: ghi sổ ngoài
[vòng 3] p201: ConfigMap phong-p201 chưa có → tạo (201)
[vòng 3] p201: cập nhật status (phase=Mo, observedGeneration=1) → 200
   → p201 còn: false; sổ ngoài: { "p201": { "toa": "A", "sucChua": 40 } }
   → đối tượng biến mất, nhưng dòng p201 trong sổ ngoài vẫn còn: rác mồ côi mà không ai dọn</div>
<p>Way 1 cleans up fully. Way 2 makes the object vanish but leaves the p201 row in the outside book: orphaned garbage. The Kubernetes docs warn about exactly this: for objects stuck in deletion, <strong>avoid removing finalizers by hand</strong>; do it only when you understand what that finalizer is for and have done its job some other way (for example by cleaning the outside row yourself).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — removing the operator (or the CRD) before deleting the objects that carry finalizers.</strong> No controller is left to release the keys, so those CRs stay "terminating" forever; deleting the CRD also deletes every CR of that kind (lesson 12.1). A safe removal order: delete the CRs first and wait until they are gone, then remove the operator, and only last remove the CRD. Before installing an operator, read what it uses finalizers for.</p></div>

<h3>5. Running several copies, permissions, and what an operator needs besides the loop</h3>
<h4>Two copies of the operator</h4>
<p>If the Deployment for the operator has 2 replicas for fault tolerance, both reconcile and race to write. It is the same family as the 3 July 2026 incident on cuongthai.com, when two deploy processes triggered by a push raced and produced 500 errors. Kubernetes' answer: <strong>leader election</strong> (choosing one copy as the boss) using a <code>Lease</code> object in the <code>coordination.k8s.io</code> group. The copies compete to write their name into the Lease and renew it regularly; only the copy holding the Lease runs the reconcile loop, the other waits. The Kubernetes docs use Lease for the leader election of system components. Frameworks have this option built in (Kubebuilder generates a flag to turn it on). It is the same "lease + a single schedule holder" idea you learned in the multi-machine cron lesson.</p>
<p>Two things to remember: (1) leader election reduces but does <em>not eliminate</em> the chance of two copies writing in the instant leadership changes, so the reconcile function must stay idempotent and rely on <code>resourceVersion</code> when writing (similar in spirit to fencing in the cron lesson — this is the lesson's own comparison; the two mechanisms are not identical). (2) When the leader dies, the other copy must wait for the Lease to expire before taking over, so there is a stretch where the operator is "silent" while the cluster keeps running: running workloads are unaffected, only new differences are not yet fixed.</p>
<h4>Least privilege for the operator's ServiceAccount</h4>
<p>An operator is a Pod with a ServiceAccount; every API call it makes is checked by RBAC just like a user (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>). The lesson's <code>rbac-operator.yaml</code> uses a <code>Role</code> (only inside the <code>labflow</code> namespace) instead of a <code>ClusterRole</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: phonglab-operator
  namespace: labflow
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs"]
    verbs: ["get", "list", "watch", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/status"]
    verbs: ["get", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/finalizers"]     # needed when the child ConfigMap has blockOwnerDeletion: true and the cluster enables the OwnerReferencesPermissionEnforcement admission plugin
    verbs: ["update"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list", "watch", "create", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operator
subjects:
  - kind: ServiceAccount
    name: phonglab-operator
    namespace: labflow</code></pre>
<p>The standard way to design permissions: run the operator, record <em>every real call</em>, then grant exactly that. Program 02 saved the controller's calls into <code>calls.json</code>; program 05 checks them against the <code>Role</code>:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/05-kiem-rbac.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (quyền chỉ CỘNG DỒN, khớp apiGroups + resources + verbs; không có luật "cấm")

Role trong rbac-operator.yaml:
  cho phép  list   phonglabs
  cho phép  patch  phonglabs
  cho phép  get    configmaps
  cho phép  create configmaps
  cho phép  patch  phonglabs/status
  cho phép  patch  configmaps
  → đủ quyền

Cùng Role nhưng bỏ luật phonglabs/status:
  cho phép  list   phonglabs
  cho phép  patch  phonglabs
  cho phép  get    configmaps
  cho phép  create configmaps
  TỪ CHỐI   patch  phonglabs/status
  cho phép  patch  configmaps
  → thiếu 1 quyền: controller sẽ nhận 403 Forbidden ở dòng bị từ chối

quyền đã cấp mà bản demo không dùng: get phonglabs, watch phonglabs, get phonglabs/status, update phonglabs/finalizers, list configmaps, watch configmaps</div>
<p>The last line shows the Role grants extras that the demo does not use: <code>watch</code>, <code>get</code>, and <code>update</code> on <code>phonglabs/finalizers</code>. <code>controller.mjs</code> polls so it needs no <code>watch</code> (framework operators do use it), while <code>phonglabs/finalizers</code> has its own reason, explained below. The line <code>TỪ CHỐI patch phonglabs/status</code> (TỪ CHỐI means denied) is the most common mistake: the operator can create ConfigMaps but its status never updates, and the log shows <code>403 Forbidden</code>. Kubebuilder generates RBAC comment markers for <code>phonglabs</code>, <code>phonglabs/status</code> and <code>phonglabs/finalizers</code>; if you write the YAML yourself, remember each subresource has its own permission. Program 05 is an RBAC <em>simulation</em>: it only compares apiGroups, resources and verbs, and ignores specific resource names (<code>resourceNames</code>) and the merging of several Roles.</p>
<p><strong>Why the Role has <code>phonglabs/finalizers</code> (verb <code>update</code>):</strong> the child ConfigMap carries <code>blockOwnerDeletion: true</code> (section 4). On a cluster that enables the <code>OwnerReferencesPermissionEnforcement</code> admission plugin (some distributions such as OpenShift, and some managed offerings, enable it; the admission controllers docs describe it), setting <code>blockOwnerDeletion</code> requires the caller to have <code>update</code> permission on the <code>finalizers</code> subresource of the <em>owner</em> being referenced. Without it, creating the ConfigMap fails with <code>403 Forbidden</code> even though the Role has <code>create configmaps</code>, and the symptom is hard to guess. That is also why Kubebuilder generates RBAC markers for <code>phonglabs/finalizers</code> next to <code>phonglabs</code> and <code>phonglabs/status</code>: an operator built with a framework almost always sets an owner reference. Program 05 and the mock cannot catch this because the mock has no admission; a default kind cluster does not enable that plugin either, so a missing permission only shows up on other clusters.</p>
<div class="callout danger"><p><strong>Attacker's corner:</strong> an operator Pod is a program that always runs with its ServiceAccount's permissions. Popular operators often ask for fairly wide permissions (many ask to read and write Secrets, or for cluster-wide rights) because they manage many kinds of resources. Whoever takes over that Pod (through a flaw in the operator itself, or a tampered image) has exactly that much power. Defence: read the <code>Role</code>/<code>ClusterRole</code> in the install manifest before you <code>apply</code>, prefer versions that need only a <code>Role</code> in one namespace, pin the image version. Cluster security is covered in depth in the cloud-container-security course (chapters not written yet).</p></div>

<h3>6. Frameworks: Kubebuilder, Operator SDK, Kopf — and when you need none</h3>
<p>A framework handles: informers, queues, backoff on errors, leader election, generating the CRD from a data type, generating RBAC, generating the Dockerfile and install manifests. You write only the reconcile function.</p>
<table><thead><tr><th>Tool</th><th>Language</th><th>Worth knowing (per each project's own documentation)</th></tr></thead><tbody>
<tr><td><strong>Kubebuilder</strong></td><td>Go</td><td>A scaffold from Kubernetes SIGs: generates the project, CRD, RBAC and Makefile with <code>kubebuilder init</code> and <code>kubebuilder create api</code>; its core is the controller-runtime library</td></tr>
<tr><td><strong>Operator SDK</strong></td><td>Go, Ansible or Helm</td><td>Part of the Operator Framework; its overview page says it uses controller-runtime and provides code-generation tools; it also has a route for writing operators in Ansible or Helm without Go</td></tr>
<tr><td><strong>Kopf</strong></td><td>Python</td><td>"Kubernetes Operator Pythonic Framework": you attach functions with decorators such as <code>@kopf.on.create</code>, <code>@kopf.on.update</code>, <code>@kopf.on.delete</code> and run it with <code>kopf run</code></td></tr>
<tr><td>Others in the Kubernetes docs list</td><td>Java, Rust, .NET, shell…</td><td>Java Operator SDK, kube-rs, KubeOps, shell-operator… The docs list them alphabetically and say they are third-party projects</td></tr>
</tbody></table>
<p>For a Node.js learner like you: the docs say an operator can be written in any language with an API client; <code>controller.mjs</code> proves it. But the framework list on that docs page has no tool for Node, so real products usually choose Go (Kubebuilder) or Python (Kopf), depending on what the team already knows.</p>
<p>Sketches so you can recognise them, <em>not run in this lesson</em> (they need Go, Kubebuilder and a cluster; the equivalent behavior has been run in demo 02). Starting a Kubebuilder project, commands per the official guide:</p>
<pre><code class="language-bash">kubebuilder init --domain example.com --repo example.com/phonglab-operator
kubebuilder create api --group labflow --version v1alpha1 --kind PhongLab
make manifests   <span class="tok-comment"># generate the CRD and RBAC from the Go types</span>
make install     <span class="tok-comment"># install the CRD into the cluster</span>
make run         <span class="tok-comment"># run the controller on your own machine, talking to the cluster through your kubeconfig</span></code></pre>
<p>The function you write has this shape (shortened; <code>CreateOrUpdate</code> and <code>SetControllerReference</code> are real controller-runtime functions):</p>
<pre><code class="language-text">func (r *PhongLabReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var lab labflowv1alpha1.PhongLab
    if err := r.Get(ctx, req.NamespacedName, &amp;lab); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)   // object already deleted: nothing to do
    }
    cm := &amp;corev1.ConfigMap{ObjectMeta: metav1.ObjectMeta{Name: "phong-" + lab.Name, Namespace: lab.Namespace}}
    _, err := controllerutil.CreateOrUpdate(ctx, r.Client, cm, func() error {
        cm.Data = map[string]string{"toa": lab.Spec.Toa /* ... */}
        return ctrl.SetControllerReference(&amp;lab, cm, r.Scheme)   // set ownerReferences
    })
    return ctrl.Result{}, err   // on error the framework requeues with growing delay
}</code></pre>
<p><strong>You do not need to learn Go.</strong> You only need to recognise the shape of the function. One line per unfamiliar symbol:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ctx context.Context</span><span class="v">The first parameter of most Go functions that do I/O; it carries a deadline and a cancel signal, close to <code>fetch</code>'s <code>AbortSignal</code>. Just pass it down to every call.</span></div>
<div class="kv"><span class="k">req ctrl.Request</span><span class="v">Holds only the namespace and the <em>name</em> of the object to reconcile, not its content: exactly the "receive a name, then re-read" idea of section 1.</span></div>
<div class="kv"><span class="k">(ctrl.Result, error)</span><span class="v">Go returns two values at once. A non-nil <code>error</code> ⇒ the framework requeues with growing delay; an empty <code>ctrl.Result{}</code> ⇒ done; <code>Result{RequeueAfter: …}</code> ⇒ come back later.</span></div>
<div class="kv"><span class="k">if err := …; err != nil</span><span class="v">Go has no exceptions: an error is a returned value that you check right after the call.</span></div>
<div class="kv"><span class="k">&amp;lab</span><span class="v">The address of the variable <code>lab</code>, so <code>r.Get</code> can fill data into it. Close to handing a function an empty object and letting it <code>Object.assign</code> into it.</span></div>
<div class="kv"><span class="k">client.IgnoreNotFound(err)</span><span class="v">Returns <code>nil</code> if the error is a 404, otherwise keeps the error. Here it means "the PhongLab is already deleted, that is not an error, nothing to do".</span></div>
<div class="kv"><span class="k">func() error { … }</span><span class="v">A callback passed to <code>CreateOrUpdate</code>: you describe the desired shape of <code>cm</code>; that function fetches the existing ConfigMap, runs the callback, then creates or updates if anything differs.</span></div>
</div>
<p>The same job in Kopf is a function per kind of change:</p>
<pre><code class="language-python">import kopf

@kopf.on.create('labflow.example.com', 'v1alpha1', 'phonglabs')
@kopf.on.update('labflow.example.com', 'v1alpha1', 'phonglabs')
def dong_bo(spec, name, namespace, **_):
    ...  # create or fix the ConfigMap from the spec, then return a dict for Kopf to put in the status

@kopf.on.delete('labflow.example.com', 'v1alpha1', 'phonglabs')
def don_dep(spec, name, **_):
    ...  # clean up what is outside the cluster; Kopf manages the finalizer for delete handlers</code></pre>
<p>Reading the Python function shape:</p>
<div class="kv-grid">
<div class="kv"><span class="k">@kopf.on.create(…)</span><span class="v">A decorator: it attaches the function below to the "a PhongLab was created" event, much like <code>app.on('create', fn)</code> in Node. Stacking two decorators on one function makes it run for both kinds of event.</span></div>
<div class="kv"><span class="k">spec, name, namespace</span><span class="v">Kopf fills values in by <em>parameter name</em>: declare the names you need and you receive them.</span></div>
<div class="kv"><span class="k">**_</span><span class="v">Collects every remaining keyword argument into a dict named <code>_</code> and discards it. Kopf passes many arguments (logger, status, meta…) that you will not all use; it is like <code>{ spec, name, ...rest }</code> where you ignore <code>rest</code>.</span></div>
<div class="kv"><span class="k">...</span><span class="v">The <code>...</code> (Ellipsis) is a placeholder for the function body, like <code>// TODO</code>: this sketch has no real body.</span></div>
</div>
<p>The two styles differ in whether you think "the state that should exist" (one Reconcile function for an object) or "what just happened" (create/update/delete). Either way your function must be safe to run again: the framework may call it again after a restart or an error. The Kopf decorator syntax above follows the <code>kopf.readthedocs.io</code> documentation; that documentation says Kopf's finalizers are added when you declare a delete handler (I did not run Kopf while writing this lesson).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is there already a good operator for this software?</div><div class="lz-nsub">Yes (PostgreSQL, cert-manager, Prometheus…) ⇒ use it, do not write your own. Go to section 7 to score it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Do you only need "from one declaration, generate a few objects"?</div><div class="lz-nsub">A Helm chart or Kustomize (chapters 4 and 7) is enough; no always-running program needed.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is there repetitive, state-dependent operational work (failover, backups, step-by-step upgrades)?</div><div class="lz-nsub">That is what operators are for. Team knows Go ⇒ Kubebuilder; knows Python ⇒ Kopf; has Ansible/Helm content ⇒ Operator SDK.</div></div></div>
</div>

<h3>7. How far can you trust an off-the-shelf operator</h3>
<p>Most of the time you <em>use</em> operators other people wrote, for example the PostgreSQL operator in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>. Installing an operator hands a stranger's program the right to change your cluster and sometimes to hold your data. Before installing, score it with this table:</p>
<table><thead><tr><th>Question</th><th>Where to look</th></tr></thead><tbody>
<tr><td>Who maintains it, is it alive?</td><td>The repository: latest release, whether issues and pull requests get answers</td></tr>
<tr><td>Which Kubernetes versions does it support?</td><td>Its compatibility docs. Each Kubernetes release is patched for only about a year, so an operator that lags will block your cluster upgrade</td></tr>
<tr><td>Is upgrading its CRD safe?</td><td>Remember lesson 12.1: versions, conversion, <code>storedVersions</code></td></tr>
<tr><td>What permissions does it ask for?</td><td>Read the <code>Role</code>/<code>ClusterRole</code> in the install manifest (section 5)</td></tr>
<tr><td>What does removing it leave behind?</td><td>Finalizers, CRDs, PVCs (section 4)</td></tr>
<tr><td>Are backups and restore proven?</td><td>Test the restore yourself; do not trust "has a backup feature"</td></tr>
<tr><td>Can you observe it?</td><td>Status/conditions, events, metrics; without them you are blind when it fails</td></tr>
</tbody></table>
<p>The Operator Framework has a <strong>five-level capability scale</strong>: 1 Basic Install, 2 Seamless Upgrades, 3 Full Lifecycle, 4 Deep Insights, 5 Auto Pilot. It is the project's own <em>self-declared</em> way to help users picture what an operator can do; it does not replace testing it yourself. A level-1 operator only installs for you; do not expect it to handle failover.</p>
<p><strong>A lesson from a community controller that was retired:</strong> Ingress NGINX, a popular Ingress controller, was announced by SIG Network and the Security Response Committee on 11 November 2025 to be maintained on a best-effort basis only until March 2026, after which there are no releases, bug fixes or security patches; existing installs keep working. (It is a controller rather than a true operator, but the lesson is the same.) Everything you add to a cluster with a CRD and a controller has a team behind it, and that team can stop. One line in your runbook for "what do we do if operator X is no longer maintained" is far cheaper than discovering the problem in the middle of an incident. Read real failure stories in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>kubectl apply -f https://…/install.yaml</code> without reading it.</strong> One command installs a CRD, ClusterRole, ClusterRoleBinding and a Deployment that runs with cluster-wide rights. Avoid it: download the file, read the RBAC part, put it in Git to be reviewed like code (section 8), pin the image and manifest versions, and install it on a kind cluster first.</p></div>

<h3>8. For cuongthai.com (one VPS + Compose): when an operator is worth it</h3>
<p>Today cuongthai.com does by hand the jobs a controller would do: swapping containers, checking after a deploy with a smoke test, restarting on a crash, cleaning the disk with a weekly cron. Side by side:</p>
<table><thead><tr><th>Job done by hand</th><th>Kubernetes mechanism</th><th>Operator needed?</th></tr></thead><tbody>
<tr><td>Swap containers to a new image</td><td>The Deployment controller (rolling update, lesson 2.2)</td><td>No, built in</td></tr>
<tr><td>Restart on a crash</td><td>The kubelet via <code>restartPolicy</code>, the ReplicaSet replaces Pods</td><td>No</td></tr>
<tr><td>Clean the disk on a schedule</td><td>CronJob (lesson 2.4)</td><td>No</td></tr>
<tr><td>Two deploys racing (3 July 2026)</td><td>resourceVersion stops two parties blindly overwriting <em>the same object</em>; but it does NOT stop two CI runs executing migrations on top of each other — process discipline is still needed</td><td>No</td></tr>
<tr><td>Wrong image swapped, API 502 for seven minutes (18 August 2026)</td><td>A readiness probe plus a rolling update keeps the old Pods while the new Pod is not ready (lesson 6.1). A home-made operator would not save you either if it reports "Ready" as soon as an object is created</td><td>No</td></tr>
<tr><td>Automatic failover and backup across many PostgreSQL instances</td><td>A PostgreSQL operator</td><td>Maybe — if you run enough instances to be worth it</td></tr>
</tbody></table>
<p>For one PostgreSQL on one VPS, adding an operator is one more thing to keep alive with no added value. An operator starts to pay off when you have <em>many instances</em> of the same software with complex operation (failover, backups, step-by-step upgrades) and someone on call. Writing your own operator makes sense only when no product does what you need and your team can maintain it as a product. For LabFlow, the <code>PhongLab</code> of this lesson is an exercise: with a few dozen rooms, a Helm chart or a PostgreSQL table serves you better.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>People use operators more than they write them.</strong> The daily work is <code>kubectl get</code>/<code>describe</code> on CRs, reading <code>status.conditions</code> and events, and reading the operator Pod's log when a CR is stuck.</li>
<li><strong>Operators and CRDs live in Git</strong> with the other manifests, installed through CI or GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>), version-pinned; nobody runs <code>apply</code> by hand on production.</li>
<li><strong>Upgrade the operator first, upgrade the cluster on a schedule:</strong> each Kubernetes release is supported for about a year; the operator must keep up, tested on staging first.</li>
<li><strong>Permissions by role:</strong> developers usually have read-only access to CRs on production; the pipeline edits them. Remember to aggregate permissions for the CR into the <code>view</code>/<code>edit</code> roles as lesson 12.1 showed.</li>
<li><strong>A runbook for operators:</strong> a CR stuck "terminating"? Check whose finalizer remains and whether that controller is still running. A CR whose <code>generation</code> differs from <code>observedGeneration</code>? The controller is stuck or dead; check its log and the Lease.</li>
<li><strong>Monitoring:</strong> operator metrics (queue depth, failed reconciles) go to Prometheus (<a href="/courses/observability-monitoring">the observability-monitoring course</a>); alert when the queue stays non-empty for long.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (intern/fresher) "What is an operator? How is it different from an ordinary controller?"</strong> Model answer: a controller is a loop that moves actual state toward desired state; an operator is a controller for a CRD that carries the operational knowledge of one application. Follow-up: "Does a controller run containers?" — No, it sends requests to the API server and other components (scheduler, kubelet) do the rest. Common mistake: calling an operator "a special kind of Pod"; it is an ordinary Pod running controller code.</p>
<p><strong>2. (fresher → 1–2 years) "Why must a reconcile function be idempotent?"</strong> Model answer: because it can be called again at any time (restart, error, duplicate events) and events can be lost; the function computes from current state so running again is harmless. Follow-up: "How do you avoid creating two ConfigMaps?" — create under a fixed name or use <code>CreateOrUpdate</code>, and create only on 404. Mistake: keeping an in-memory flag "already created", lost on restart.</p>
<p><strong>3. (1–2 years) "What is a finalizer for, and what happens when you delete a CR after the operator was removed?"</strong> Model answer: it keeps the object in a terminating state until the controller has cleaned up what is outside the cluster and then removed the key; if the operator is gone, the CR gets stuck. Follow-up: "Is removing the finalizer by hand a problem?" — fine if you do the cleanup yourself, otherwise you leave garbage outside. Mistake: believing <code>--force</code> solves everything.</p>
<p><strong>4. (3+ years) "How do you evaluate an open-source operator before putting it in a production cluster?"</strong> Model answer: who maintains it, Kubernetes version compatibility, the permissions it asks for, the CRD upgrade path, how it is removed, a tested data restore, observability, and a plan if the project stops. Follow-up: "A real example?" — Ingress NGINX stopped being maintained after March 2026. Mistake: looking only at GitHub stars.</p>

<h3>9. Step-by-step on your kind cluster</h3>
<p>You need the cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Copy the files from section 10 into a folder, for example <code>phonglab/</code>. Steps 1–3 install the CRD and create a PhongLab:</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl apply -f crd-phonglab.yaml
kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
kubectl apply -n labflow -f phong-p201.yaml
kubectl -n labflow get phonglab p201</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>wait</code> command reports the CRD as established; <code>get phonglab p201</code> shows one row whose PHASE column has <em>no value</em> (empty or <code>&lt;none&gt;</code>; no controller has written a status yet) and whose TOA column is A. <strong>Done when:</strong> the PhongLab exists but there is no ConfigMap <code>phong-p201</code> in the <code>labflow</code> namespace (<code>kubectl -n labflow get configmap phong-p201</code> reports not found) — exactly as lesson 12.1 said: a CRD does nothing by itself.</p></div>
<p>Step 4: open two terminals. Terminal A runs the proxy, terminal B runs this lesson's controller (nothing to install except Node):</p>
<pre><code class="language-bash"><span class="tok-comment"># terminal A</span>
kubectl proxy --port=8001
<span class="tok-comment"># terminal B</span>
node controller.mjs http://127.0.0.1:8001 labflow so-ngoai.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> terminal A prints a line saying the proxy is serving on 127.0.0.1:8001; terminal B prints a startup line, then in round 1 for p201 the lines for setting the finalizer, writing the outside book, creating the ConfigMap and updating the status; later rounds print only <code>ConfigMap đã đúng</code> and <code>status đã đúng</code> (the ConfigMap and the status are already right). <strong>Done when:</strong> <code>kubectl -n labflow get phonglab p201 -o yaml</code> has <code>metadata.finalizers</code> containing <code>labflow.example.com/giu-so-ngoai</code>, <code>status.phase: Mo</code>, and <code>status.observedGeneration</code> equal to <code>metadata.generation</code>; the file <code>so-ngoai.json</code> has the key <code>p201</code>; and while nobody changes anything, rounds 2, 3, 4… do <em>not</em> print the "ConfigMap differs" line (if you see it repeating forever, the comparison function <code>lechData</code> has the key-order bug — see section 2). Note: steps 4–8 run with your kubeconfig's admin rights through <code>kubectl proxy</code>, so they do not prove the Role in section 5 is sufficient; step 9 does.</p></div>
<p>Steps 5–6: hand-edit the ConfigMap, then change the spec:</p>
<pre><code class="language-bash">kubectl -n labflow patch configmap phong-p201 --type=merge -p '{"data":{"soMay":"999"}}'
kubectl -n labflow patch phonglab p201 --type=merge -p '{"spec":{"baoTri":true}}'
kubectl -n labflow get configmap phong-p201 -o yaml
kubectl -n labflow get phonglab p201 -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> within a few seconds at most (the 5-second cycle), terminal B prints the line saying the ConfigMap differs from the spec and is being repaired; <code>soMay</code> in the ConfigMap returns to 36 (the spec's value) instead of staying 999; after the spec change, <code>trangThai</code> in the ConfigMap becomes <code>bao-tri</code>, <code>status.phase</code> becomes <code>BaoTri</code>, and <code>observedGeneration</code> rises to equal <code>generation</code>. <strong>Done when:</strong> all three are true.</p></div>
<p>Step 7: delete while the controller is <em>running</em>. Then recreate p201, wait for the controller to set its finalizer, stop the controller (Ctrl+C in terminal B) and delete again:</p>
<pre><code class="language-bash">kubectl -n labflow delete phonglab p201
kubectl -n labflow get configmap
<span class="tok-comment"># recreate p201; when terminal B prints the finalizer line, press Ctrl+C in terminal B; then:</span>
kubectl apply -n labflow -f phong-p201.yaml
kubectl -n labflow delete phonglab p201 --wait=false
kubectl -n labflow get phonglab p201 -o jsonpath='{.metadata.deletionTimestamp}{"&#92;n"}{.metadata.finalizers}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> first delete: terminal B prints the line saying it is deleting, removing the row from the outside book and releasing the finalizer; the PhongLab and the ConfigMap <code>phong-p201</code> both disappear (the ConfigMap is collected by the garbage collector through ownerReferences), and <code>so-ngoai.json</code> no longer has the key <code>p201</code>. Second delete: the <code>jsonpath</code> command prints a timestamp (deletionTimestamp) and the finalizer list that still holds your key, meaning the object sits in the deleting state. Start the controller again (<code>node controller.mjs …</code>) and it disappears after the first round. <strong>Done when:</strong> you have seen the deleting state yourself and seen it finish by itself when the controller runs again. Remember: the docs advise against removing finalizers by hand unless you understand them.</p></div>
<p>Step 8 (checking the 409): recreate p201, then send a PATCH carrying a stale <code>resourceVersion</code>:</p>
<pre><code class="language-bash">kubectl apply -n labflow -f phong-p201.yaml
kubectl -n labflow patch phonglab p201 --type=merge -p '{"metadata":{"resourceVersion":"1"},"spec":{"baoTri":false}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> if the API server treats the <code>resourceVersion</code> in the PATCH body as a condition, the command fails with a Conflict (409) error saying the object has been modified; if not, the command succeeds. <strong>Done when:</strong> you have written down what your cluster does. This result decides whether you can rely on <code>resourceVersion</code> in a PATCH or must use PUT (updating the whole object) as the docs describe.</p></div>
<p>Step 9 (checking the Role's real permissions): so far the controller has always run with admin rights, so <code>rbac-operator.yaml</code> has never been applied and the claim "it is enough" rests only on simulation 05. Apply it, then ask the API server <em>on behalf of</em> the operator's ServiceAccount (needs impersonate permission; kind's admin has it):</p>
<pre><code class="language-bash">kubectl apply -f rbac-operator.yaml
SA=system:serviceaccount:labflow:phonglab-operator
kubectl auth can-i patch phonglabs.labflow.example.com --subresource=status     --as=$SA -n labflow  <span class="tok-comment"># expected: yes</span>
kubectl auth can-i update phonglabs.labflow.example.com --subresource=finalizers --as=$SA -n labflow  <span class="tok-comment"># yes</span>
kubectl auth can-i create configmaps --as=$SA -n labflow   <span class="tok-comment"># yes</span>
kubectl auth can-i delete configmaps --as=$SA -n labflow   <span class="tok-comment"># no (the controller does not delete ConfigMaps; the garbage collector does)</span>
kubectl auth can-i get secrets       --as=$SA -n labflow   <span class="tok-comment"># no</span></code></pre>
<p>Then run the controller as that identity: stop the proxy in terminal A (Ctrl+C), restart it with <code>--as</code>, and keep the same <code>node controller.mjs …</code> command in terminal B:</p>
<pre><code class="language-bash">kubectl proxy --port=8001 --as=system:serviceaccount:labflow:phonglab-operator</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the five <code>can-i</code> commands print <code>yes</code>, <code>yes</code>, <code>yes</code>, <code>no</code>, <code>no</code>; the controller running through the proxy with the ServiceAccount identity still does all the work of steps 4–6 (creates the ConfigMap, writes the status, repairs it when you hand-edit) and its log has <em>no</em> <code>403 Forbidden</code>. <strong>Done when:</strong> both are true. Try more: edit <code>rbac-operator.yaml</code> to drop the <code>phonglabs/status</code> rule, <code>apply</code> again, and you will see the ConfigMap still gets created but the status stays empty with a 403 in the log. <strong>Do not type</strong> <code>can-i patch phonglabs/status</code>: <code>kubectl</code> reads the form <code>type/name</code>, so that asks about a PhongLab <em>named "status"</em> and may wrongly answer <code>yes</code>; a subresource must go through <code>--subresource</code>. The closer-to-production way is to run the controller in a Pod that uses this ServiceAccount (needs a container image, outside this lab); <code>--as</code> checks the same RBAC rules but not how a Pod obtains its token.</p></div>
<p>Step 10 (checking a bare finalizer name): try it on a throwaway ConfigMap, leaving PhongLab alone:</p>
<pre><code class="language-bash">kubectl -n labflow create configmap thu-finalizer --from-literal=a=b
kubectl -n labflow patch configmap thu-finalizer --type=merge -p '{"metadata":{"finalizers":["tran"]}}'
kubectl -n labflow patch configmap thu-finalizer --type=merge -p '{"metadata":{"finalizers":null}}'
kubectl -n labflow delete configmap thu-finalizer</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first patch either fails with an error rejecting the finalizer name (as the docs page says), or succeeds with a <code>Warning:</code> line advising a domain-prefixed name (as many recent versions do). <strong>Done when:</strong> you have written down what your cluster does and its Kubernetes version (<code>kubectl version</code>). The second patch removes the test finalizer so the <code>delete</code> does not hang.</p></div>
<p>Clean up: <code>kubectl delete namespace labflow</code> and <code>kubectl delete crd phonglabs.labflow.example.com</code> (deleting the CRD also deletes every PhongLab that remains).</p>

<h3>10. Full code</h3>
<p>Create a folder, copy each file, and run from the parent folder like the commands above (the commands in the lesson use the path <code>chay/k8s-12-2-operator/</code>; put the files there or change the path). Of the YAML files, <code>phong-p201.yaml</code> is the same as in lesson 12.1.</p>
<p><code>crd-phonglab.yaml</code> — a shortened version of the CRD from lesson 12.1, with status fields added:</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Phase
          type: string
          jsonPath: .status.phase
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              properties:
                toa:
                  type: string
                  enum: [A, B]
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                observedGeneration:
                  type: integer
                phase:
                  type: string
                conditions:
                  type: array
                  items:
                    type: object
                    required: [type, status]
                    properties:
                      type:
                        type: string
                      status:
                        type: string
                      reason:
                        type: string
                      message:
                        type: string
                      lastTransitionTime:
                        type: string</code></pre>
<p><code>phong-p201.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p201
spec:
  toa: A
  sucChua: 40
  soMay: 36
  gio: "07:00-21:00"
  thietBi: [may-chieu, bang-trang]</code></pre>
<p><code>controller.mjs</code> — the controller (the same code works against kubectl proxy and against the fake API):</p>
<pre><code class="language-javascript">// controller.mjs — a minimal PhongLab operator, hand-written, no framework.
// Run against a real cluster:  kubectl proxy --port=8001   then   node controller.mjs http://127.0.0.1:8001 labflow
// It POLLS the PhongLab list every 5 seconds instead of using watch: simpler, still a level-triggered reconcile loop.
import fs from 'node:fs';

const G = 'labflow.example.com', V = 'v1alpha1', FIN = 'labflow.example.com/giu-so-ngoai';

export function tao({ base, ns, soNgoai, log = console.log }) {
  let vong = 0;
  const duongCR = (ten = '') =&gt; &#96;/apis/&#36;{G}/&#36;{V}/namespaces/&#36;{ns}/phonglabs&#36;{ten ? '/' + ten : ''}&#96;;
  const duongCM = (ten = '') =&gt; &#96;/api/v1/namespaces/&#36;{ns}/configmaps&#36;{ten ? '/' + ten : ''}&#96;;

  async function goi(method, path, body) {
    const r = await fetch(base + path, {
      method,
      headers: { 'content-type': method === 'PATCH' ? 'application/merge-patch+json' : 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const t = await r.text();
    return { code: r.status, body: t ? JSON.parse(t) : null };
  }
  const docSo = () =&gt; (fs.existsSync(soNgoai) ? JSON.parse(fs.readFileSync(soNgoai, 'utf8')) : {});
  const ghiSo = (o) =&gt; fs.writeFileSync(soNgoai, JSON.stringify(o, null, 2));

  // Compare KEY BY KEY, not JSON strings: a real API server returns a ConfigMap's data with its keys sorted (a-z),
  // while the data we compute has another order — JSON.stringify would report "drift" forever and PATCH forever. Extra keys added by others are ignored.
  const lechData = (hien, mong) =&gt; Object.keys(mong).some((k) =&gt; hien?.[k] !== mong[k]);

  // The DESIRED state of the child object, computed purely from the spec — never from "what was done last time".
  function mongMuonCM(lab) {
    const s = lab.spec;
    return {
      apiVersion: 'v1', kind: 'ConfigMap',
      metadata: {
        name: &#96;phong-&#36;{lab.metadata.name}&#96;, namespace: ns,
        labels: { 'app.kubernetes.io/managed-by': 'phonglab-operator' },
        ownerReferences: [{ apiVersion: &#96;&#36;{G}/&#36;{V}&#96;, kind: 'PhongLab', name: lab.metadata.name, uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
      },
      data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio, trangThai: s.baoTri ? 'bao-tri' : 'mo' },
    };
  }

  async function doiSoat(lab) {
    const ten = lab.metadata.name, nhan = &#96;[vòng &#36;{vong}] &#36;{ten}&#96;;
    const fins = lab.metadata.finalizers ?? [];

    if (lab.metadata.deletionTimestamp) {            // being deleted: clean up what is outside the cluster, then release the finalizer
      if (!fins.includes(FIN)) return log(&#96;&#36;{nhan}: đang xoá, không còn finalizer của mình — bỏ qua&#96;);
      const so = docSo(); delete so[ten]; ghiSo(so);
      log(&#96;&#36;{nhan}: đang xoá → gỡ khỏi sổ ngoài, nhả finalizer&#96;);
      // resourceVersion attached = "write only if nobody has changed this object since I read it"; if someone did, 409, no blind overwrite
      const r = await goi('PATCH', duongCR(ten), { metadata: { resourceVersion: lab.metadata.resourceVersion, finalizers: fins.filter((f) =&gt; f !== FIN) } });
      return log(&#96;&#36;{nhan}: PATCH nhả finalizer → &#36;{r.code}&#96;);
    }

    if (!fins.includes(FIN)) {                        // set the finalizer BEFORE creating anything outside the cluster
      // a merge-patch REPLACES the whole finalizers array, so send [...old, new]; the attached resourceVersion = "write only if nobody changed it since I read it",
      // without it, two writers would overwrite each other's finalizer (lost update). It is a condition, not data.
      const r = await goi('PATCH', duongCR(ten), { metadata: { resourceVersion: lab.metadata.resourceVersion, finalizers: [...fins, FIN] } });
      if (r.code === 409) return log(&#96;&#36;{nhan}: 409 xung đột phiên bản khi đặt finalizer → bỏ vòng này, vòng sau đọc lại và thử tiếp&#96;);
      log(&#96;&#36;{nhan}: đặt finalizer → &#36;{r.code}&#96;);
      lab = r.body;
    }

    const so = docSo();                               // the part OUTSIDE the cluster: writing it must be idempotent too
    const mong = { toa: lab.spec.toa, sucChua: lab.spec.sucChua };
    if (JSON.stringify(so[ten]) !== JSON.stringify(mong)) { so[ten] = mong; ghiSo(so); log(&#96;&#36;{nhan}: ghi sổ ngoài&#96;); }

    const cm = mongMuonCM(lab);                       // the child object inside the cluster
    const hien = await goi('GET', duongCM(cm.metadata.name));
    if (hien.code === 404) {
      const r = await goi('POST', duongCM(), cm);
      log(&#96;&#36;{nhan}: ConfigMap &#36;{cm.metadata.name} chưa có → tạo (&#36;{r.code})&#96;);
    } else if (lechData(hien.body.data, cm.data)) {
      const r = await goi('PATCH', duongCM(cm.metadata.name), { data: cm.data });
      log(&#96;&#36;{nhan}: ConfigMap lệch so với spec → sửa lại (&#36;{r.code})&#96;);
    } else log(&#96;&#36;{nhan}: ConfigMap đã đúng&#96;);

    const phase = lab.spec.baoTri ? 'BaoTri' : 'Mo';  // status: report which spec generation has been handled
    const status = { observedGeneration: lab.metadata.generation, phase, conditions: [{ type: 'Ready', status: 'True', reason: 'DaDongBo', message: 'ConfigMap và sổ ngoài khớp spec' }] };
    const cu = lab.status ?? {};
    if (cu.observedGeneration !== status.observedGeneration || cu.phase !== status.phase) {
      status.conditions[0].lastTransitionTime = new Date().toISOString();
      const r = await goi('PATCH', duongCR(ten) + '/status', { status });
      log(&#96;&#36;{nhan}: cập nhật status (phase=&#36;{phase}, observedGeneration=&#36;{status.observedGeneration}) → &#36;{r.code}&#96;);
    } else log(&#96;&#36;{nhan}: status đã đúng&#96;);
  }

  async function motVong() {
    vong++;
    const ds = await goi('GET', duongCR());
    for (const lab of ds.body.items) {
      try { await doiSoat(lab); } catch (e) { log(&#96;[vòng &#36;{vong}] &#36;{lab.metadata.name}: lỗi &#36;{e.message} → vòng sau thử lại&#96;); }
    }
    if (ds.body.items.length === 0) log(&#96;[vòng &#36;{vong}] không có PhongLab nào&#96;);
  }
  return { motVong };
}

// run directly: node controller.mjs &lt;base&gt; &lt;namespace&gt; [outside-book.json]
if (process.argv[1] &amp;&amp; import.meta.url === new URL(&#96;file://&#36;{process.argv[1]}&#96;).href) {
  const [base = 'http://127.0.0.1:8001', ns = 'labflow', soNgoai = 'so-ngoai.json'] = process.argv.slice(2);
  const c = tao({ base, ns, soNgoai });
  console.log(&#96;operator PhongLab: &#36;{base}, namespace &#36;{ns}, sổ ngoài &#36;{soNgoai} — Ctrl+C để dừng&#96;);
  for (;;) { await c.motVong().catch((e) =&gt; console.log('lỗi vòng:', e.message)); await new Promise((r) =&gt; setTimeout(r, 5000)); }
}</code></pre>
<p><code>mock-api.mjs</code> — the fake API (<em>not</em> kube-apiserver):</p>
<pre><code class="language-javascript">// mock-api.mjs — a tiny FAKE API (not kube-apiserver), just enough to run controller.mjs.
// Keeps: a growing resourceVersion, 409 when the resourceVersion in a patch is stale, the /status subresource,
// generation rising when the spec changes, deletionTimestamp while a finalizer remains, cleaning children by ownerReferences.
// Like the real API on an easy-to-forget point: a ConfigMap's data comes back with sorted keys (the old mock kept the write order and so HID the JSON-string comparison bug).
// IGNORES: authentication, RBAC, admission, the CRD schema, watch, etcd, anything except ConfigMap and PhongLab.
import http from 'node:http';
import { randomUUID } from 'node:crypto';

const G = 'labflow.example.com';
export function mergePatch(dich, vá) {
  if (vá === null || typeof vá !== 'object' || Array.isArray(vá)) return vá;
  const kq = dich &amp;&amp; typeof dich === 'object' &amp;&amp; !Array.isArray(dich) ? { ...dich } : {};
  for (const [k, v] of Object.entries(vá)) { if (v === null) delete kq[k]; else kq[k] = mergePatch(kq[k], v); }
  return kq;
}

// Like the real API server: a ConfigMap's data always comes back with its keys sorted (a-z), whatever the write order.
const sapKhoa = (data) =&gt; Object.fromEntries(Object.entries(data ?? {}).sort(([a], [b]) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)));

export function taoMock(cong) {
  const kho = { phonglabs: new Map(), configmaps: new Map() };
  const calls = [];
  let rv = 100;
  const co = { xungDotLanSau: false };
  const moi = () =&gt; String(++rv);

  function xoaConCuaChu(uid) {
    for (const [ten, cm] of kho.configmaps) if ((cm.metadata.ownerReferences ?? []).some((o) =&gt; o.uid === uid)) kho.configmaps.delete(ten);
  }
  function giaiPhong(lab) { kho.phonglabs.delete(lab.metadata.name); xoaConCuaChu(lab.metadata.uid); }

  function ap(obj) { // like &#96;kubectl apply&#96; of a NEW object
    obj = structuredClone(obj);
    obj.metadata = { ...obj.metadata, uid: randomUUID(), resourceVersion: moi(), generation: 1 };
    obj.spec = { soMay: 0, baoTri: false, ...obj.spec };
    kho.phonglabs.set(obj.metadata.name, obj); return obj;
  }
  function suaSpec(ten, vá) { // like &#96;kubectl edit/patch&#96; of the spec
    const lab = kho.phonglabs.get(ten); const cu = JSON.stringify(lab.spec);
    lab.spec = mergePatch(lab.spec, vá); if (JSON.stringify(lab.spec) !== cu) lab.metadata.generation++;
    lab.metadata.resourceVersion = moi();
  }
  function xoa(ten) { // like &#96;kubectl delete&#96;
    const lab = kho.phonglabs.get(ten);
    if ((lab.metadata.finalizers ?? []).length) { lab.metadata.deletionTimestamp ??= 'đã-đặt'; lab.metadata.resourceVersion = moi(); } else giaiPhong(lab);
  }
  function suaCM(ten, data) { const cm = kho.configmaps.get(ten); cm.data = sapKhoa({ ...cm.data, ...data }); cm.metadata.resourceVersion = moi(); }

  const server = http.createServer((req, res) =&gt; {
    let raw = ''; req.on('data', (c) =&gt; (raw += c)); req.on('end', () =&gt; {
      const body = raw ? JSON.parse(raw) : null;
      const u = new URL(req.url, 'http://x'); const p = u.pathname;
      const gui = (code, o) =&gt; { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
      const loi = (code, reason) =&gt; gui(code, { kind: 'Status', code, reason });
      let m;
      if ((m = p.match(new RegExp(&#96;^/apis/&#36;{G}/v1alpha1/namespaces/[^/]+/phonglabs(?:/([^/]+)(/status)?)?$&#96;)))) {
        const [, ten, sub] = m; const res_ = sub ? 'phonglabs/status' : 'phonglabs';
        if (!ten) { calls.push({ verb: 'list', resource: 'phonglabs' }); return gui(200, { kind: 'PhongLabList', items: [...kho.phonglabs.values()] }); }
        const lab = kho.phonglabs.get(ten); if (!lab) return loi(404, 'NotFound');
        if (req.method === 'PATCH') {
          calls.push({ verb: 'patch', resource: res_, name: ten });
          const rvBody = body.metadata?.resourceVersion;
          if (rvBody &amp;&amp; (rvBody !== lab.metadata.resourceVersion || co.xungDotLanSau)) {
            if (co.xungDotLanSau) { co.xungDotLanSau = false; lab.metadata.resourceVersion = moi(); } // "someone else just wrote"
            return loi(409, 'Conflict');
          }
          if (sub) lab.status = mergePatch(lab.status, body.status);
          else { const { status, ...kia } = body; const cuSpec = JSON.stringify(lab.spec); const m2 = mergePatch(lab, kia); Object.assign(lab, m2); if (JSON.stringify(lab.spec) !== cuSpec) lab.metadata.generation++; }
          lab.metadata.resourceVersion = moi();
          if (lab.metadata.deletionTimestamp &amp;&amp; !(lab.metadata.finalizers ?? []).length) { giaiPhong(lab); return gui(200, lab); }
          return gui(200, lab);
        }
        if (req.method === 'GET') { calls.push({ verb: 'get', resource: res_, name: ten }); return gui(200, lab); }
      }
      if ((m = p.match(/^&#92;/api&#92;/v1&#92;/namespaces&#92;/[^/]+&#92;/configmaps(?:&#92;/([^/]+))?$/))) {
        const ten = m[1];
        if (req.method === 'POST') { calls.push({ verb: 'create', resource: 'configmaps' }); const cm = body; cm.data = sapKhoa(cm.data); cm.metadata.resourceVersion = moi(); kho.configmaps.set(cm.metadata.name, cm); return gui(201, cm); }
        const cm = kho.configmaps.get(ten); if (req.method === 'GET') { calls.push({ verb: 'get', resource: 'configmaps', name: ten }); return cm ? gui(200, cm) : loi(404, 'NotFound'); }
        if (req.method === 'PATCH' &amp;&amp; cm) { calls.push({ verb: 'patch', resource: 'configmaps', name: ten }); cm.data = sapKhoa(mergePatch(cm.data, body.data)); cm.metadata.resourceVersion = moi(); return gui(200, cm); }
      }
      loi(404, 'NotFound');
    });
  });
  return {
    kho, calls, co, ap, suaSpec, xoa, suaCM,
    mo: () =&gt; new Promise((ok) =&gt; server.listen(cong, '127.0.0.1', ok)),
    dong: () =&gt; new Promise((ok) =&gt; { server.closeAllConnections?.(); server.close(ok); }),
  };
}</code></pre>
<p><code>01-vong-doi-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Restaurant simulation: 3 cooks wanted. Two kinds of manager see the same series of events, ONE of which is lost.
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ (đo trạng thái hiện tại, so với mong muốn, rồi kéo lại gần)');
const MONG_MUON = 3;
// each row: [people who left this round, whether the "someone left" notification reaches the manager]
const lich = [[0, true], [1, true], [1, false], [0, true], [0, true]];
let thucA = MONG_MUON, thucB = MONG_MUON;
console.log(&#96;mong muốn = &#36;{MONG_MUON}&#92;n&#96;);
console.log('lượt | nghỉ | quản lý A (nghe thông báo) | quản lý B (đi đếm mỗi lượt)');
lich.forEach(([nghi, toiDuoc], i) =&gt; {
  thucA -= nghi; thucB -= nghi;
  let a = 'không làm gì', b;
  if (nghi &amp;&amp; toiDuoc) { thucA += nghi; a = &#96;nhận thông báo, gọi &#36;{nghi} người bù&#96;; }
  else if (nghi) a = 'thông báo bị lỡ — không biết gì';
  if (thucB &lt; MONG_MUON) { const them = MONG_MUON - thucB; thucB += them; b = &#96;đếm thấy &#36;{thucB - them}/&#36;{MONG_MUON}, gọi &#36;{them} người bù&#96;; }
  else b = &#96;đếm thấy &#36;{thucB}/&#36;{MONG_MUON}, đủ&#96;;
  console.log(&#96;&#36;{String(i + 1).padStart(4)} | &#36;{String(nghi).padStart(4)} | &#36;{a.padEnd(26)} | &#36;{b}  (A có &#36;{thucA}, B có &#36;{thucB})&#96;);
});
console.log(&#96;&#92;ncuối: A có &#36;{thucA}/&#36;{MONG_MUON}, B có &#36;{thucB}/&#36;{MONG_MUON}&#96;);</code></pre>
<p><code>02-chay-controller.mjs</code>:</p>
<pre><code class="language-javascript">// Runs controller.mjs (REAL code) against a FAKE API on 127.0.0.1:19900, reading the actual phong-p201.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { tao } from './controller.mjs';
import { taoMock } from './mock-api.mjs';

const T = new URL('.', import.meta.url);
console.log('API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nhưng nơi nó gọi chỉ là mock-api.mjs.');
const soNgoai = new URL('tmp-so-ngoai-02.json', T).pathname; fs.rmSync(soNgoai, { force: true });
const mock = taoMock(19900); await mock.mo();
const watchdog = setTimeout(() =&gt; { console.error('quá giờ'); process.exit(2); }, 15000); watchdog.unref();
try {
  const c = tao({ base: 'http://127.0.0.1:19900', ns: 'labflow', soNgoai });
  const trangThai = (ten) =&gt; {
    const l = mock.kho.phonglabs.get(ten); const cm = mock.kho.configmaps.get(&#96;phong-&#36;{ten}&#96;);
    console.log(&#96;   → PhongLab &#36;{ten}: generation=&#36;{l?.metadata.generation} finalizers=&#36;{JSON.stringify(l?.metadata.finalizers ?? [])} status.phase=&#36;{l?.status?.phase} observedGeneration=&#36;{l?.status?.observedGeneration}&#96;);
    console.log(&#96;   → ConfigMap phong-&#36;{ten}: &#36;{cm ? JSON.stringify(cm.data) : '(không có)'}&#96;);
  };
  console.log('&#92;n▶ bạn: kubectl apply -f phong-p201.yaml');
  const p201 = yaml.load(fs.readFileSync(new URL('phong-p201.yaml', T), 'utf8'));
  mock.ap(p201);
  await c.motVong(); trangThai('p201');
  console.log('&#92;n▶ không ai làm gì thêm');
  await c.motVong();
  console.log('&#92;n▶ ai đó sửa tay ConfigMap: soMay=999');
  mock.suaCM('phong-p201', { soMay: '999' });
  await c.motVong(); trangThai('p201');
  console.log('&#92;n▶ bạn: đặt baoTri=true (spec đổi → generation tăng)');
  mock.suaSpec('p201', { baoTri: true });
  await c.motVong(); trangThai('p201');
  console.log('&#92;n▶ bạn: apply thêm phòng p202; đúng lúc controller đặt finalizer thì có người khác ghi vào p202 (mô phỏng 409)');
  mock.ap({ ...p201, metadata: { name: 'p202' }, spec: { ...p201.spec, toa: 'B', sucChua: 30, soMay: 28 } });
  mock.co.xungDotLanSau = true;
  await c.motVong();
  await c.motVong(); trangThai('p202');
  console.log('&#92;n▶ bạn: kubectl delete phonglab p201');
  mock.xoa('p201');
  console.log(&#96;   → p201 còn trong kho: &#36;{mock.kho.phonglabs.has('p201')} (có deletionTimestamp: &#36;{Boolean(mock.kho.phonglabs.get('p201').metadata.deletionTimestamp)})&#96;);
  await c.motVong();
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}, ConfigMap phong-p201 còn: &#36;{mock.kho.configmaps.has('phong-p201')} (dọn theo ownerReferences)&#96;);
  console.log(&#96;   → sổ ngoài: &#36;{fs.readFileSync(soNgoai, 'utf8').replace(/&#92;s+/g, ' ')}&#96;);
  fs.writeFileSync(new URL('calls.json', T), JSON.stringify([...new Map(mock.calls.map((x) =&gt; [&#96;&#36;{x.verb} &#36;{x.resource}&#96;, { verb: x.verb, resource: x.resource }])).values()], null, 1));
  console.log(&#96;&#92;nsố lệnh gọi API của controller: &#36;{mock.calls.length}&#96;);
} finally { clearTimeout(watchdog); await mock.dong(); fs.rmSync(soNgoai, { force: true }); }</code></pre>
<p><code>03-controller-chet.mjs</code>:</p>
<pre><code class="language-javascript">// Delete a PhongLab while NO controller runs: the finalizer keeps the object in the Terminating state.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { tao } from './controller.mjs';
import { taoMock, mergePatch } from './mock-api.mjs';

const T = new URL('.', import.meta.url);
console.log('API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nơi nó gọi là mock-api.mjs.');
const soNgoai = new URL('tmp-so-ngoai-03.json', T).pathname; fs.rmSync(soNgoai, { force: true });
const mock = taoMock(19901); await mock.mo();
const watchdog = setTimeout(() =&gt; { console.error('quá giờ'); process.exit(2); }, 15000); watchdog.unref();
try {
  const c = tao({ base: 'http://127.0.0.1:19901', ns: 'labflow', soNgoai });
  mock.ap(yaml.load(fs.readFileSync(new URL('phong-p201.yaml', T), 'utf8')));
  console.log('&#92;n▶ controller chạy một vòng (tạo finalizer, ConfigMap, sổ ngoài)');
  await c.motVong();
  console.log('&#92;n▶ controller bị tắt (Pod operator chết). Bạn: kubectl delete phonglab p201');
  mock.xoa('p201');
  const l = mock.kho.phonglabs.get('p201');
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}, deletionTimestamp: &#36;{Boolean(l.metadata.deletionTimestamp)}, finalizers: &#36;{JSON.stringify(l.metadata.finalizers)}&#96;);
  console.log('   → (không ai chạy vòng nào: đối tượng đứng ở "Terminating" mãi)');
  console.log('&#92;n▶ cách 1 — bật lại controller:');
  await c.motVong();
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}; sổ ngoài: &#36;{fs.readFileSync(soNgoai, 'utf8').replace(/&#92;s+/g, ' ')}&#96;);

  console.log('&#92;n▶ làm lại từ đầu, lần này cách 2 — gỡ finalizer bằng tay (kubectl patch … finalizers null) khi controller vẫn tắt');
  mock.ap(yaml.load(fs.readFileSync(new URL('phong-p201.yaml', T), 'utf8')));
  await c.motVong();
  mock.xoa('p201');
  const l2 = mock.kho.phonglabs.get('p201');
  const mergePatchTay = mergePatch(l2, { metadata: { finalizers: null } });
  Object.assign(l2, mergePatchTay);
  if (!(l2.metadata.finalizers ?? []).length) { mock.kho.phonglabs.delete('p201'); }
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}; sổ ngoài: &#36;{fs.readFileSync(soNgoai, 'utf8').replace(/&#92;s+/g, ' ')}&#96;);
  console.log('   → đối tượng biến mất, nhưng dòng p201 trong sổ ngoài vẫn còn: rác mồ côi mà không ai dọn');
} finally { clearTimeout(watchdog); await mock.dong(); fs.rmSync(soNgoai, { force: true }); }</code></pre>
<p><code>04-lui-lai.mjs</code>:</p>
<pre><code class="language-javascript">// When reconciling fails, do not retry at once: back off exponentially. The numbers are ILLUSTRATIVE PARAMETERS, not any framework's defaults.
console.log('MÔ PHỎNG (không phải Kubernetes thật) — minh hoạ mẫu "trả lỗi thì hàng đợi xếp lại sau một khoảng tăng dần" (controller-runtime mặc định có bộ lùi theo cấp số nhân cho từng đối tượng; con số ở đây do bài chọn)');
const CO_SO = 1, TRAN = 60; // seconds
let lan = 0, t = 0;
const hongToi = 6; // the outside system fails the first 6 times
console.log(&#96;tham số: cơ sở &#36;{CO_SO}s, gấp đôi mỗi lần lỗi, trần &#36;{TRAN}s; hệ thống ngoài hỏng &#36;{hongToi} lần đầu&#96;);
for (;;) {
  lan++;
  const ok = lan &gt; hongToi;
  if (ok) { console.log(&#96;t=&#36;{String(t).padStart(3)}s  lần &#36;{lan}: THÀNH CÔNG → xoá bộ đếm lỗi&#96;); break; }
  const cho = Math.min(CO_SO * 2 ** (lan - 1), TRAN);
  console.log(&#96;t=&#36;{String(t).padStart(3)}s  lần &#36;{lan}: lỗi → thử lại sau &#36;{cho}s&#96;);
  t += cho;
}
const lanTrong30s = (() =&gt; { let n = 0, tt = 0, l = 0; while (tt &lt; 30 &amp;&amp; l &lt; hongToi) { n++; tt += Math.min(CO_SO * 2 ** l, TRAN); l++; } return n; })();
console.log(&#96;&#92;nđối chiếu: nếu thử lại mỗi 10 ms không lùi, trong 30 giây hệ thống ngoài đang hỏng sẽ nhận khoảng &#36;{Math.ceil(30 / 0.01)} lời gọi; có lùi thì trong 30 giây đầu chỉ nhận &#36;{lanTrong30s}.&#96;);</code></pre>
<p><code>05-kiem-rbac.mjs</code> (it reads the <code>calls.json</code> written by program 02, so run 02 first):</p>
<pre><code class="language-javascript">// Least-privilege check: is every API call the controller really made (calls.json, written by 02) allowed by rbac-operator.yaml?
import fs from 'node:fs';
import yaml from 'js-yaml';
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (quyền chỉ CỘNG DỒN, khớp apiGroups + resources + verbs; không có luật "cấm")');
const T = new URL('.', import.meta.url);
const calls = JSON.parse(fs.readFileSync(new URL('calls.json', T), 'utf8'));
const role = yaml.loadAll(fs.readFileSync(new URL('rbac-operator.yaml', T), 'utf8')).find((d) =&gt; d.kind === 'Role');
const nhom = (r) =&gt; (r.startsWith('phonglabs') ? 'labflow.example.com' : '');
const duoc = (rules, c) =&gt; rules.some((r) =&gt; r.apiGroups.includes(nhom(c.resource)) &amp;&amp; r.resources.includes(c.resource) &amp;&amp; r.verbs.includes(c.verb));
function kiem(ten, rules) {
  console.log(&#96;&#92;n&#36;{ten}&#96;);
  let thieu = 0;
  for (const c of calls) { const ok = duoc(rules, c); if (!ok) thieu++; console.log(&#96;  &#36;{ok ? 'cho phép' : 'TỪ CHỐI '}  &#36;{c.verb.padEnd(6)} &#36;{c.resource}&#96;); }
  console.log(&#96;  → &#36;{thieu === 0 ? 'đủ quyền' : &#96;thiếu &#36;{thieu} quyền: controller sẽ nhận 403 Forbidden ở dòng bị từ chối&#96;}&#96;);
}
kiem('Role trong rbac-operator.yaml:', role.rules);
kiem('Cùng Role nhưng bỏ luật phonglabs/status:', role.rules.filter((r) =&gt; !r.resources.includes('phonglabs/status')));
const du = role.rules.flatMap((r) =&gt; r.resources.flatMap((x) =&gt; r.verbs.map((v) =&gt; ({ verb: v, resource: x }))));
const khongDung = du.filter((q) =&gt; !calls.some((c) =&gt; c.verb === q.verb &amp;&amp; c.resource === q.resource));
console.log(&#96;&#92;nquyền đã cấp mà bản demo không dùng: &#36;{khongDung.map((q) =&gt; &#96;&#36;{q.verb} &#36;{q.resource}&#96;).join(', ')}&#96;);</code></pre>
<p><code>06-thu-tu-khoa.mjs</code> (JSON-string comparison versus key-by-key):</p>
<pre><code class="language-javascript">// Comparing ConfigMap data: JSON strings (WRONG when key order differs) vs key by key (RIGHT). No network needed.
// Simulates something real: we build data in the order toa, sucChua, soMay...; the API server returns it sorted (a-z).
const mong = { toa: 'A', sucChua: '40', soMay: '36', gio: '07:00-21:00', trangThai: 'mo' };
const apiTra = Object.fromEntries(Object.entries(mong).sort(([a], [b]) =&gt; (a &lt; b ? -1 : 1)));
console.log('ta tính ra :', JSON.stringify(mong));
console.log('API trả về :', JSON.stringify(apiTra), '(cùng nội dung, khác thứ tự)');
const lechChuoi = JSON.stringify(apiTra) !== JSON.stringify(mong);
const lechKhoa = Object.keys(mong).some((k) =&gt; apiTra[k] !== mong[k]);
console.log(&#96;so chuỗi JSON  → lệch? &#36;{lechChuoi}  ← cách SAI: mỗi vòng 5 giây sẽ in "lệch, sửa lại" và PATCH mãi&#96;);
console.log(&#96;so từng khoá   → lệch? &#36;{lechKhoa}  ← cách của controller.mjs&#96;);</code></pre>
<p>Check that the YAML files parse (the program <code>00-doc-yaml.mjs</code> sits in the same folder and prints the <code>kind</code> and name of each document):</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/00-doc-yaml.mjs</code></pre>
<div class="out">crd-phonglab.yaml      CustomResourceDefinition phonglabs.labflow.example.com
phong-p201.yaml        PhongLab                 p201
rbac-operator.yaml     ServiceAccount           phonglab-operator
rbac-operator.yaml     Role                     phonglab-operator
rbac-operator.yaml     RoleBinding              phonglab-operator</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/k8s-12-2-operator/02-chay-controller.mjs</code>. In <code>controller.mjs</code>, add the key <code>tang: 'T2'</code> to the <code>data</code> object of <code>mongMuonCM</code>. Run again: does the ConfigMap get the new key? Why do the later rounds not report a difference?</li>
<li>Add the line <code>  baoTri: true</code> (indented two spaces, under <code>spec:</code>) to <code>phong-p201.yaml</code> and run 02 again. What does round 1 write as <code>status.phase</code>, and what is <code>trangThai</code> in the ConfigMap?</li>
<li>In <code>rbac-operator.yaml</code>, remove <code>create</code> from the <code>configmaps</code> rule. Run <code>05-kiem-rbac.mjs</code> again: which line is denied? What symptom would a real operator show in its log?</li>
<li>In <code>03-controller-chet.mjs</code>, in the "way 2" part, add two lines that write <code>{}</code> into the <code>soNgoai</code> file (use <code>fs.writeFileSync</code>) before removing the finalizer by hand. What does the last line of the output show? Why is this the "right" hand removal?</li>
<li>(With a kind cluster) do section 9, including step 9 (<code>kubectl auth can-i … --as=…</code> to check the Role) and step 10. Record <code>generation</code> and <code>observedGeneration</code> before and after changing <code>baoTri</code>, then run <code>kubectl wait --for=condition=Ready phonglab/p201 -n labflow</code>.</li>
</ol><p><strong>Done when:</strong> you can explain each change with one line of the 02/03/05 output, and in step 1 you see the key <code>tang</code> in the ConfigMap data line of round 1 and later rounds only report that the ConfigMap is already right. (Your output will differ from the lesson's, because you changed the code.)</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller</span><span class="v">A loop that moves actual state toward desired state.</span></div>
<div class="kv"><span class="k">Operator</span><span class="v">A controller plus a CRD that carries the operational knowledge of one application.</span></div>
<div class="kv"><span class="k">Reconcile</span><span class="v">One read–compare–fix pass for one object.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Running it once or ten times leaves the same final state.</span></div>
<div class="kv"><span class="k">Informer</span><span class="v">A component that keeps a local copy of objects in sync using list + watch.</span></div>
<div class="kv"><span class="k">observedGeneration</span><span class="v">The spec generation the controller has handled, compared with metadata.generation.</span></div>
<div class="kv"><span class="k">ownerReference</span><span class="v">Records which owner a child object belongs to; the garbage collector uses it to clean up children.</span></div>
<div class="kv"><span class="k">Finalizer</span><span class="v">A key in metadata.finalizers that keeps an object in the deleting state until the controller has cleaned up.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A controller is the loop "read the spec, look at reality, pull them closer, write the status"; an operator is a controller for a CRD carrying operational knowledge.</li>
<li>Write for <em>state</em>, not for <em>events</em>: the reconcile function receives an object's name, re-reads it, fixes only the difference (compare key by key, never JSON strings), and can run any number of times.</li>
<li>Status has <code>observedGeneration</code> and <code>conditions</code>; do not let "Ready" say more than you have checked.</li>
<li>OwnerReference lets the garbage collector clean up child objects inside the cluster; a finalizer cleans up things outside it, and it must be set in the very first reconcile.</li>
<li>Several copies need leader election; the operator's ServiceAccount should have exactly the permissions it uses, including the separate ones for <code>/status</code> and <code>/finalizers</code>; verify with <code>kubectl auth can-i --as</code>.</li>
<li>Frameworks (Kubebuilder, Operator SDK, Kopf) handle the plumbing; score an off-the-shelf operator before installing it, and remember a VPS with Compose usually needs no operator at all.</li>
</ul>
📌 Further reading:
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Operator pattern</span><span class="lc-sub">The official page: what an operator is, the SampleDB example, the list of tools for writing operators.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Controllers</span><span class="lc-sub">The thermostat, desired versus current state, built-in and external controllers.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Finalizers</span><span class="lc-sub">deletionTimestamp, the 202 code, and why not to remove finalizers by hand.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Owners and Dependents</span><span class="lc-sub">ownerReferences, blockOwnerDeletion, foreground and orphan deletion.</span></span>
</a>
<a class="link-card" href="https://book.kubebuilder.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">The Kubebuilder Book</span><span class="lc-sub">The quick start and a step-by-step CronJob controller tutorial in Go.</span></span>
</a>
<a class="link-card" href="https://sdk.operatorframework.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Operator SDK</span><span class="lc-sub">The Operator Framework: write operators in Go, Ansible or Helm, and the capability levels.</span></span>
</a>
<a class="link-card" href="https://kopf.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Kopf — Kubernetes Operator Pythonic Framework</span><span class="lc-sub">create/update/delete handlers as Python decorators.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents to learn from; read before trusting an add-on.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Operator</span>
<h2>Operator là một vòng lặp so “điều bạn muốn” với “điều đang có” rồi kéo hai thứ lại gần nhau — viết nó ngắn, viết cho bền mới khó</h2>
<p class="lead">Ở bài 12.1 bạn đã có đối tượng <code>PhongLab</code> nhưng cụm chỉ lưu nó, không làm gì. Ai tạo ConfigMap cho từng phòng, ai dọn khi phòng bị xoá? Học xong bài này bạn tự viết được một controller chạy thật, hiểu status, owner reference và finalizer, biết khi nào dùng Kubebuilder, Operator SDK hay Kopf, và biết chấm điểm một operator người khác viết trước khi cho nó chạy trong cụm của bạn.</p>
<p>Bài này nối tiếp <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">bài 12.1</a> (CRD <code>PhongLab</code>), học sau dự án cuối khoá. Bạn cần Node 22 trở lên và <code>npm install js-yaml@4</code>. Các chương trình trong bài chạy <em>không cần cụm</em>. Phần gõ lệnh thật (mục 9) cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output trong bài đến từ máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ in ra cùng nội dung nhưng khác ở những chỗ phụ thuộc thời gian. Mã đầy đủ mọi chương trình nằm ở mục 10.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Background Jobs 4.1 — Cron khi chạy nhiều máy</a>: khi hai bản của cùng một chương trình cùng làm một việc thì phải có đúng một bản “giữ lịch” (lease — bản thuê có hạn, kèm fencing để bản cũ không ghi đè). Operator gặp đúng vấn đề này, và Kubernetes có sẵn đối tượng <code>Lease</code> cho nó (mục 5). Bài này không giảng lại lý thuyết đó.</p></div>

<h3>1. Bức tranh: trạng thái mong muốn và trạng thái thực tế</h3>
<p><strong>Liên tưởng:</strong> ban quản lý chuỗi quán ăn. Bạn ghi lên bảng “mỗi chi nhánh luôn có 3 đầu bếp” — đó là <em>trạng thái mong muốn</em>. Quản lý đi vòng các chi nhánh, đếm số người đang đứng bếp — đó là <em>trạng thái thực tế</em>. Thấy thiếu thì gọi người bù, thấy đủ thì đi tiếp. Quản lý <em>không</em> cần nhớ “hôm qua ai nghỉ”. Chỉ cần đếm hôm nay.</p>
<p>Tài liệu Kubernetes mô tả đúng như vậy bằng ví dụ bộ điều nhiệt: bạn đặt nhiệt độ (mong muốn), nhiệt độ phòng là thực tế, bộ điều nhiệt bật/tắt máy để kéo hai số lại gần nhau. Trong Kubernetes, <strong>controller</strong> (bộ điều khiển) là một vòng lặp không bao giờ kết thúc làm việc đó: nó theo dõi một loại đối tượng có trường <code>spec</code> (mong muốn), nhìn thực tế, rồi gửi yêu cầu tới API server để kéo thực tế về gần mong muốn. Controller cũng ghi lại điều đang thật vào <code>status</code>.</p>
<p>Bạn đã dùng nhiều controller mà không biết tên: bạn tạo Deployment, controller của Deployment tạo ReplicaSet, controller của ReplicaSet tạo Pod (chi tiết ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>). Các controller có sẵn chạy trong <code>kube-controller-manager</code>. Khi một Pod chết, bạn không gọi ai: vòng lặp đếm lại, thấy thiếu một, tạo Pod mới.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Controller (bộ điều khiển)</span><span class="v">Vòng lặp đọc spec, nhìn thực tế, làm cho thực tế gần spec hơn. Tài liệu: một vòng điều khiển là vòng lặp không kết thúc điều chỉnh trạng thái hệ thống.</span></div>
<div class="kv"><span class="k">Operator (người vận hành bằng phần mềm)</span><span class="v">Controller cho một custom resource, chứa kiến thức vận hành của một ứng dụng cụ thể (cài, sao lưu, nâng cấp). Tài liệu: operator là client của Kubernetes API, đóng vai controller cho một CR.</span></div>
<div class="kv"><span class="k">Reconcile (đối soát, điều hoà)</span><span class="v">Một lần chạy của vòng lặp cho MỘT đối tượng: đọc, so, sửa phần lệch.</span></div>
<div class="kv"><span class="k">Level-triggered (kích theo mức)</span><span class="v">Quyết định dựa trên trạng thái hiện tại, không dựa trên “sự kiện nào vừa tới”.</span></div>
</div>
<p><strong>Bạn đang ở đâu trong cụm:</strong> <strong>API server</strong> là nơi controller đọc spec và ghi status; <strong>etcd</strong> lưu cả hai; <strong>kube-controller-manager</strong> chạy các controller có sẵn. Operator của bạn <em>không</em> nằm trong control plane: nó là một Pod bình thường (thường do một Deployment giữ), được <strong>scheduler</strong> xếp lên một node và <strong>kubelet</strong> chạy như mọi Pod, rồi gọi API server qua mạng. Tài liệu nói rõ: controller chạy ngoài control plane giống như bạn chạy một ứng dụng đóng gói thông thường.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · đọc</span><span class="lz-t">spec của đối tượng</span><span class="lz-d">Ví dụ PhongLab p201: toà A, 40 chỗ, 36 máy, không bảo trì.</span></div>
<div class="lz-step"><span class="lz-k">2 · nhìn</span><span class="lz-t">thực tế hiện có</span><span class="lz-d">ConfigMap của phòng có không, nội dung đúng không, sổ ngoài cụm có dòng của phòng không.</span></div>
<div class="lz-step"><span class="lz-k">3 · so</span><span class="lz-t">tìm chỗ lệch</span><span class="lz-d">Không lệch thì dừng, không ghi gì.</span></div>
<div class="lz-step"><span class="lz-k">4 · làm</span><span class="lz-t">gửi yêu cầu tới API server</span><span class="lz-d">Tạo hoặc sửa đúng phần lệch. Controller không tự chạy container.</span></div>
<div class="lz-step"><span class="lz-k">5 · báo</span><span class="lz-t">ghi status</span><span class="lz-d">“Đã xử lý tới đời spec số mấy, kết quả ra sao.” Rồi quay lại bước 1.</span></div>
</div>
<p>Điểm hay bị hiểu sai nhất: controller tốt <strong>không phản ứng với sự kiện</strong> mà phản ứng với <strong>trạng thái</strong>. Chương trình 01 cho hai quản lý cùng nhận một chuỗi biến cố; quản lý A chỉ nghe thông báo “có người nghỉ”, quản lý B mỗi lượt tự đếm lại. Một thông báo bị lỡ giữa đường (mạng chớp, operator đang khởi động lại):</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/01-vong-doi-soat.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ (đo trạng thái hiện tại, so với mong muốn, rồi kéo lại gần)
mong muốn = 3

lượt | nghỉ | quản lý A (nghe thông báo) | quản lý B (đi đếm mỗi lượt)
   1 |    0 | không làm gì               | đếm thấy 3/3, đủ  (A có 3, B có 3)
   2 |    1 | nhận thông báo, gọi 1 người bù | đếm thấy 2/3, gọi 1 người bù  (A có 3, B có 3)
   3 |    1 | thông báo bị lỡ — không biết gì | đếm thấy 2/3, gọi 1 người bù  (A có 2, B có 3)
   4 |    0 | không làm gì               | đếm thấy 3/3, đủ  (A có 2, B có 3)
   5 |    0 | không làm gì               | đếm thấy 3/3, đủ  (A có 2, B có 3)

cuối: A có 2/3, B có 3/3</div>
<p>A thiếu một người mãi mãi vì không có gì <em>nhắc</em> nó đếm lại. B lỡ cùng thông báo đó mà vẫn đủ, vì B không cần thông báo. Đây là lý do mọi framework đều dạy: hàm đối soát nhận <em>tên</em> đối tượng, rồi tự đọc lại trạng thái mới nhất, không tin vào nội dung sự kiện. Chương trình này là <em>mô phỏng</em> một quán ăn; nó giữ quy tắc “đo rồi kéo gần” của tài liệu và bỏ qua mọi thứ khác của Kubernetes.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết controller như một bộ xử lý sự kiện (“khi có cái X mới thì làm Y”).</strong> Operator khởi động lại thì lỡ mọi sự kiện lúc nó tắt; hai sự kiện tới dồn dập thì xử lý chồng; một sự kiện lỗi giữa chừng thì hết cơ hội làm lại. Tránh: hàm của bạn luôn tự tính “đáng lẽ phải có gì” từ spec, đối chiếu với “đang có gì”, và chỉ sửa phần lệch. Khi đó chạy thừa một lần không hại, chạy thiếu một lần sẽ được vòng sau vá.</p></div>

<h3>2. Vòng reconcile viết tay: controller.mjs</h3>
<p>Tài liệu Kubernetes nói bạn có thể viết operator bằng bất kỳ ngôn ngữ nào dùng được làm client của Kubernetes API. Vậy ta viết bằng Node, không framework, để thấy bộ xương trước khi dùng công cụ sinh mã. Mục tiêu: mỗi <code>PhongLab</code> kéo theo (1) một ConfigMap <code>phong-&lt;tên&gt;</code> chứa thông tin phòng cho các dịch vụ khác đọc, (2) một dòng trong “sổ ngoài” — thứ nằm <em>ngoài</em> cụm (ví dụ một bảng trong PostgreSQL của hệ thống đặt phòng; ở đây là một tệp JSON cho dễ thấy).</p>
<p>Bước đầu tiên là hàm <em>thuần</em> tính trạng thái mong muốn của đối tượng con từ spec. Không gọi mạng, không nhìn quá khứ:</p>
<pre><code class="language-javascript">function mongMuonCM(lab) {
  const s = lab.spec;
  return {
    apiVersion: 'v1', kind: 'ConfigMap',
    metadata: {
      name: &#96;phong-&#36;{lab.metadata.name}&#96;, namespace: ns,
      labels: { 'app.kubernetes.io/managed-by': 'phonglab-operator' },
      ownerReferences: [{ apiVersion: &#96;&#36;{G}/&#36;{V}&#96;, kind: 'PhongLab', name: lab.metadata.name,
        uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
    },
    data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio,
            trangThai: s.baoTri ? 'bao-tri' : 'mo' },
  };
}</code></pre>
<p>Phần còn lại của <code>doiSoat(lab)</code> chỉ là: lấy ConfigMap hiện có; không có (404) thì tạo; có mà <code>data</code> khác thì <code>PATCH</code>; giống thì không làm gì. Mọi lời gọi đi qua một hàm <code>goi(method, path, body)</code> dùng <code>fetch</code> có sẵn của Node. Controller nói chuyện với <code>kubectl proxy</code> (một cổng cục bộ chuyển yêu cầu tới API server bằng thông tin trong kubeconfig của bạn) nên không phải lo xác thực — và cũng nghĩa là lab ở mục 9 (bước 4–8) chạy controller bằng quyền admin của kubeconfig, chưa chứng minh được <code>rbac-operator.yaml</code> đủ quyền (bước 9 làm việc đó).</p>
<p><strong>Một chỗ dễ sai: so <code>data</code> thế nào.</strong> Cách ngây thơ là <code>JSON.stringify(hien.data) !== JSON.stringify(mong.data)</code>. Nó sai vì chuỗi JSON phụ thuộc <em>thứ tự khoá</em>: API server thật trả <code>data</code> của ConfigMap theo thứ tự khoá đã sắp (<code>gio</code>, <code>soMay</code>, <code>sucChua</code>, <code>toa</code>, <code>trangThai</code>), còn hàm của ta sinh theo thứ tự <code>toa</code>, <code>sucChua</code>, <code>soMay</code>… Hai bên cùng nội dung nhưng chuỗi khác nhau, nên trên cụm kind controller sẽ cứ mỗi vòng 5 giây in “ConfigMap lệch… sửa lại” rồi <code>PATCH</code> mãi — trái hẳn lời hứa “các vòng sau chỉ in ConfigMap đã đúng”. Vì vậy <code>controller.mjs</code> so <em>từng khoá mong muốn</em> (hàm <code>lechData</code>); khoá lạ do người khác thêm thì bỏ qua. Chương trình 06 chạy riêng đúng điểm này:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/06-thu-tu-khoa.mjs</code></pre>
<div class="out">ta tính ra : {"toa":"A","sucChua":"40","soMay":"36","gio":"07:00-21:00","trangThai":"mo"}
API trả về : {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"} (cùng nội dung, khác thứ tự)
so chuỗi JSON  → lệch? true  ← cách SAI: mỗi vòng 5 giây sẽ in "lệch, sửa lại" và PATCH mãi
so từng khoá   → lệch? false  ← cách của controller.mjs</div>
<div class="callout warn"><p><strong>Mock bản đầu đã giấu lỗi này.</strong> Nó giữ nguyên thứ tự ghi nên cách so chuỗi JSON trông vẫn đúng và demo 02 không lộ gì. Bản <code>mock-api.mjs</code> hiện tại sắp khoá như API thật; tôi thử gắn lại cách so chuỗi vào controller và chạy 02 trên mock mới thì nó in 6 dòng “ConfigMap lệch” thay vì 2. Bài học chung: mock chỉ chứng minh được những gì nó bắt chước, nên chỗ nào mock đơn giản hơn thật (thứ tự khoá, admission, watch) là chỗ lỗi ẩn.</p></div>
<p>Chạy thử không cần cụm: <code>02-chay-controller.mjs</code> chạy <em>chính</em> <code>controller.mjs</code> (mã thật) nhưng đối thoại với <code>mock-api.mjs</code>, một API giả ~90 dòng trên cổng 19900. Nó đọc chính <code>phong-p201.yaml</code>, rồi diễn một chuỗi việc: apply, không làm gì, ai đó sửa tay ConfigMap, đổi spec, hai người ghi đè nhau, xoá.</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/02-chay-controller.mjs</code></pre>
<div class="out">API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nhưng nơi nó gọi chỉ là mock-api.mjs.

▶ bạn: kubectl apply -f phong-p201.yaml
[vòng 1] p201: đặt finalizer → 200
[vòng 1] p201: ghi sổ ngoài
[vòng 1] p201: ConfigMap phong-p201 chưa có → tạo (201)
[vòng 1] p201: cập nhật status (phase=Mo, observedGeneration=1) → 200
   → PhongLab p201: generation=1 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=Mo observedGeneration=1
   → ConfigMap phong-p201: {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"}

▶ không ai làm gì thêm
[vòng 2] p201: ConfigMap đã đúng
[vòng 2] p201: status đã đúng

▶ ai đó sửa tay ConfigMap: soMay=999
[vòng 3] p201: ConfigMap lệch so với spec → sửa lại (200)
[vòng 3] p201: status đã đúng
   → PhongLab p201: generation=1 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=Mo observedGeneration=1
   → ConfigMap phong-p201: {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"}

▶ bạn: đặt baoTri=true (spec đổi → generation tăng)
[vòng 4] p201: ConfigMap lệch so với spec → sửa lại (200)
[vòng 4] p201: cập nhật status (phase=BaoTri, observedGeneration=2) → 200
   → PhongLab p201: generation=2 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=BaoTri observedGeneration=2
   → ConfigMap phong-p201: {"gio":"07:00-21:00","soMay":"36","sucChua":"40","toa":"A","trangThai":"bao-tri"}

▶ bạn: apply thêm phòng p202; đúng lúc controller đặt finalizer thì có người khác ghi vào p202 (mô phỏng 409)
[vòng 5] p201: ConfigMap đã đúng
[vòng 5] p201: status đã đúng
[vòng 5] p202: 409 xung đột phiên bản khi đặt finalizer → bỏ vòng này, vòng sau đọc lại và thử tiếp
[vòng 6] p201: ConfigMap đã đúng
[vòng 6] p201: status đã đúng
[vòng 6] p202: đặt finalizer → 200
[vòng 6] p202: ghi sổ ngoài
[vòng 6] p202: ConfigMap phong-p202 chưa có → tạo (201)
[vòng 6] p202: cập nhật status (phase=Mo, observedGeneration=1) → 200
   → PhongLab p202: generation=1 finalizers=["labflow.example.com/giu-so-ngoai"] status.phase=Mo observedGeneration=1
   → ConfigMap phong-p202: {"gio":"07:00-21:00","soMay":"28","sucChua":"30","toa":"B","trangThai":"mo"}

▶ bạn: kubectl delete phonglab p201
   → p201 còn trong kho: true (có deletionTimestamp: true)
[vòng 7] p201: đang xoá → gỡ khỏi sổ ngoài, nhả finalizer
[vòng 7] p201: PATCH nhả finalizer → 200
[vòng 7] p202: ConfigMap đã đúng
[vòng 7] p202: status đã đúng
   → p201 còn: false, ConfigMap phong-p201 còn: false (dọn theo ownerReferences)
   → sổ ngoài: { "p202": { "toa": "B", "sucChua": 30 } }

số lệnh gọi API của controller: 26</div>
<p>Đọc output theo từng vòng:</p>
<ul>
<li><strong>Vòng 1:</strong> đối tượng mới. Controller đặt finalizer (mục 4), ghi sổ ngoài, thấy ConfigMap 404 nên tạo, rồi ghi status. Một vòng làm xong cả bốn việc vì mỗi việc tự kiểm “đã có chưa”.</li>
<li><strong>Vòng 2:</strong> không có gì đổi, không một lời ghi nào. Đây là tính <strong>idempotent</strong> (chạy lại bao nhiêu lần cũng ra một kết quả).</li>
<li><strong>Vòng 3:</strong> ai đó sửa <code>soMay</code> thành 999 trong ConfigMap. Controller không biết ai làm, không cần biết: nó thấy lệch so với spec và sửa lại. Muốn đổi số máy thì sửa <em>PhongLab</em>, không sửa ConfigMap con. Đây là bài học vận hành quan trọng: đối tượng con do controller sở hữu, sửa tay sẽ bị ghi đè.</li>
<li><strong>Vòng 4:</strong> spec đổi (<code>baoTri: true</code>), <code>generation</code> thành 2, controller sửa ConfigMap và ghi <code>observedGeneration=2</code>.</li>
<li><strong>Vòng 5–6:</strong> lời gọi đặt finalizer cho p202 bị 409. Mục dưới giải thích. Vòng sau làm lại thành công.</li>
<li><strong>Vòng 7:</strong> xoá p201 — mục 4 mổ xẻ.</li>
</ul>
<h4>409 Conflict: hai bên cùng ghi một đối tượng</h4>
<p>Mỗi đối tượng có <code>metadata.resourceVersion</code> đổi mỗi lần ghi. Tài liệu API concepts: khi client gửi kèm <code>resourceVersion</code> và nó đã cũ, API server trả <strong>409 Conflict</strong> để phát hiện “cập nhật bị mất” (lost update). Controller của bài kèm <code>resourceVersion</code> trong lời gọi đặt/nhả finalizer; khi gặp 409 nó bỏ vòng, vòng sau đọc lại bản mới rồi làm tiếp. Không cần khoá, không cần hàng đợi riêng: <em>trạng thái</em> là nguồn sự thật nên thử lại luôn an toàn.</p>
<p>Đây là đoạn đặt finalizer trong <code>controller.mjs</code>. Người mới hay đọc <code>resourceVersion</code> ở đây như một mẩu dữ liệu để lưu; thật ra nó là một <em>điều kiện</em>:</p>
<pre><code class="language-javascript">const r = await goi('PATCH', duongCR(ten), { metadata: {
  resourceVersion: lab.metadata.resourceVersion,  <span class="tok-comment">// ĐIỀU KIỆN: "chỉ ghi nếu từ lúc tôi đọc chưa ai sửa đối tượng này"</span>
  finalizers: [...fins, FIN],                     <span class="tok-comment">// merge-patch thay CẢ mảng, nên gửi danh sách cũ + khoá mới</span>
} });
if (r.code === 409) return;  <span class="tok-comment">// có người ghi trước: bỏ vòng này, vòng sau đọc lại bản mới</span></code></pre>
<p>Vì sao cần? Hai bên cùng đọc <code>finalizers: [A]</code>; bên một ghi <code>[A, B]</code>, bên hai ghi <code>[A, C]</code>. Không có điều kiện thì bên ghi sau xoá mất <code>B</code> mà không ai hay (<em>lost update</em>). Có <code>resourceVersion</code>, bên ghi sau nhận 409, đọc lại thấy <code>[A, B]</code> rồi ghi <code>[A, B, C]</code>.</p>
<div class="callout warn"><p><strong>Chưa kiểm trên cụm thật:</strong> tài liệu mô tả 409 rõ cho yêu cầu cập nhật (PUT) có <code>resourceVersion</code>. Tôi dùng cùng cách trong thân PATCH và chưa kiểm hành vi này trên cụm thật; mock mô phỏng theo cách đó. Bạn kiểm được ở mục 9 (bước 8). Nếu cụm của bạn không trả 409, controller vẫn đúng vì mọi thứ khác là idempotent, chỉ mất lớp bảo vệ ghi đè.</p></div>
<h4>Khi đối soát thất bại: lùi dần, đừng dội</h4>
<p>Giả sử hệ thống ngoài cụm (sổ đặt phòng) đang hỏng. Thử lại ngay mỗi mili-giây sẽ dội hàng nghìn lời gọi vào một hệ thống đang yếu. Framework đặt đối tượng vào hàng đợi và thử lại sau khoảng <em>tăng dần</em> mỗi lần lỗi: tài liệu của controller-runtime ghi bộ giới hạn tốc độ mặc định gồm một giỏ token chung và một bộ lùi theo cấp số nhân cho từng đối tượng. Chương trình 04 minh hoạ với tham số do bài tự chọn — đây không phải giá trị mặc định của framework nào, bạn đọc tài liệu framework để biết giá trị thật:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/04-lui-lai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — minh hoạ mẫu "trả lỗi thì hàng đợi xếp lại sau một khoảng tăng dần" (controller-runtime mặc định có bộ lùi theo cấp số nhân cho từng đối tượng; con số ở đây do bài chọn)
tham số: cơ sở 1s, gấp đôi mỗi lần lỗi, trần 60s; hệ thống ngoài hỏng 6 lần đầu
t=  0s  lần 1: lỗi → thử lại sau 1s
t=  1s  lần 2: lỗi → thử lại sau 2s
t=  3s  lần 3: lỗi → thử lại sau 4s
t=  7s  lần 4: lỗi → thử lại sau 8s
t= 15s  lần 5: lỗi → thử lại sau 16s
t= 31s  lần 6: lỗi → thử lại sau 32s
t= 63s  lần 7: THÀNH CÔNG → xoá bộ đếm lỗi

đối chiếu: nếu thử lại mỗi 10 ms không lùi, trong 30 giây hệ thống ngoài đang hỏng sẽ nhận khoảng 3000 lời gọi; có lùi thì trong 30 giây đầu chỉ nhận 5.</div>
<p>Cùng ý với CrashLoopBackOff của kubelet (10 giây, 20 giây, … trần 5 phút, bạn sẽ gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>): hệ thống tự điều tiết để không tự làm mình chết thêm.</p>
<h4>Mô phỏng ≠ thật: năm chỗ controller.mjs khác một operator thật</h4>
<table><thead><tr><th>controller.mjs của bài</th><th>Operator dựng bằng framework</th></tr></thead><tbody>
<tr><td>Hỏi danh sách PhongLab mỗi 5 giây (polling)</td><td>Dùng <strong>informer</strong>: một bộ nhớ đệm cục bộ giữ đồng bộ với API server bằng list rồi watch (theo dõi thay đổi). Có thay đổi mới thì đẩy <em>tên</em> đối tượng vào hàng đợi</td></tr>
<tr><td>Một vòng xử lý tuần tự mọi đối tượng</td><td>Hàng đợi gộp trùng: nhiều sự kiện cho cùng một đối tượng chỉ còn một lần đối soát; nhiều worker song song cho các đối tượng khác nhau</td></tr>
<tr><td>Lỗi thì in dòng log rồi chờ vòng sau</td><td>Hàm trả lỗi thì đối tượng quay lại hàng đợi với độ trễ tăng dần; trả kết quả “thử lại sau N giây” khi cần hẹn lịch</td></tr>
<tr><td>Ghi status xong thì vòng sau chỉ so lại, không phát sinh gì thêm</td><td><strong>Bẫy phổ biến nhất khi chuyển sang framework:</strong> ghi <code>status</code> làm <code>resourceVersion</code> đổi, sinh sự kiện watch, kích reconcile <em>lại</em>, mà reconcile lại ghi status… thành vòng lặp. Hai cách chặn: predicate theo <code>generation</code> (<code>GenerationChangedPredicate</code> của controller-runtime: chỉ phản ứng khi spec đổi, vì <code>generation</code> không tăng khi chỉ status đổi — đúng với CRD có tài nguyên con <code>/status</code>), hoặc chỉ ghi khi giá trị thật sự khác. <code>controller.mjs</code> làm vế sau: so <code>observedGeneration</code> và <code>phase</code> rồi mới PATCH <code>/status</code></td></tr>
<tr><td>Ai sửa tay ConfigMap con thì tới vòng 5 giây sau mới được sửa lại</td><td>Framework watch cả <em>đối tượng con</em>: trong Kubebuilder, <code>Owns(&amp;corev1.ConfigMap{})</code> khiến mỗi thay đổi của ConfigMap đẩy tên PhongLab chủ (theo ownerReferences) vào hàng đợi ⇒ sửa lại gần như ngay. Nếu bạn đã lọc PhongLab bằng <code>GenerationChangedPredicate</code>, vẫn cần <code>Owns</code>: sự kiện của con đi theo nguồn riêng, không bị bộ lọc đó chặn</td></tr>
</tbody></table>
<p>Hàm của Kubebuilder trông như <code>Reconcile(ctx context.Context, req ctrl.Request)</code> và trong hướng dẫn chính thức bắt đầu bằng <code>r.Get(ctx, req.NamespacedName, &amp;obj)</code>: nó nhận <em>tên</em>, rồi tự đọc lại. Đó là đúng điều chương trình 01 nói.</p>

<h3>3. Status: nơi controller nói “tôi đã thấy gì, đã làm gì”</h3>
<p><code>spec</code> là lời bạn nói, <code>status</code> là lời controller đáp. Hai trường quan trọng trong <code>controller.mjs</code>:</p>
<ul>
<li><code>observedGeneration</code>: đời spec mà controller đã xử lý xong. <code>metadata.generation</code> tăng mỗi lần spec đổi (vòng 4 ở trên: 1 → 2). Nếu <code>generation=2</code> mà <code>observedGeneration=1</code> thì status đang <em>cũ</em>: controller chưa kịp (hoặc đã chết). Công cụ chờ rollout và người trực đều dùng cặp số này để biết có tin được status không.</li>
<li><code>conditions</code>: danh sách điều kiện kiểu <code>type: Ready</code>, <code>status: "True"</code>, kèm <code>reason</code> (mã ngắn) và <code>message</code> (câu cho người đọc). Cấu trúc chung này cho phép một lệnh chờ được mọi CR có <code>conditions</code>: <code>kubectl wait --for=condition=Ready phonglab/p201 -n labflow --timeout=60s</code> (miễn status có điều kiện <code>Ready</code> với <code>status: "True"</code>). Đừng nói quá: công cụ khác không tự hiểu CR tuỳ ý. <code>helm --wait</code> (Helm 3) chỉ chờ các loại tài nguyên có sẵn như Pod, Deployment, Service; Argo CD cần một health check (script Lua) riêng cho từng CRD để biết CR nào là “khoẻ”. Phiên bản công cụ có thể đổi, đọc tài liệu bản bạn dùng.</li>
</ul>
<p>Status nằm ở tài nguyên con <code>/status</code> nên ghi bằng một lời gọi riêng với quyền riêng (bài 12.1 đã nói: <code>phonglabs/status</code> là một rule RBAC khác <code>phonglabs</code>). Bản CRD của bài này (<code>crd-phonglab.yaml</code>) thêm <code>phase</code>, <code>observedGeneration</code>, <code>conditions</code> vào schema <code>status</code>; trường không có trong schema sẽ bị cắt như bài 12.1 đã dạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để <code>Ready=True</code> nói dối.</strong> Operator của bài chỉ biết “ConfigMap đã khớp spec”, chưa biết có dịch vụ nào đọc nó và chạy đúng chưa. Cùng loại với sự cố ngày 18/08/2026 của cuongthai.com: build xanh, đẩy xanh, tráo xanh rồi API vẫn chết 502 khoảng bảy phút, vì “xanh” chỉ nói các bước đã chạy, không nói hệ thống phục vụ được. Tránh: đặt tên điều kiện đúng điều bạn kiểm (<code>ConfigSynced</code> chứ không phải <code>Ready</code> nếu bạn chưa kiểm gì thêm), và chỉ bật <code>Ready</code> sau một phép kiểm thật (ví dụ readiness của các Pod mà operator tạo).</p></div>

<h3>4. Owner reference và finalizer: dọn dẹp khi xoá</h3>
<h4>Owner reference — chủ và con</h4>
<p>ConfigMap do controller tạo mang <code>ownerReferences</code> trỏ về PhongLab (tên, <code>uid</code>, <code>controller: true</code>, <code>blockOwnerDeletion: true</code>). Tài liệu: ownerReference giúp các phần của Kubernetes không đụng nhầm đối tượng không phải của mình, và là cái <strong>garbage collector</strong> (bộ dọn rác của cụm) dùng để xoá đối tượng con khi chủ biến mất. Ở vòng 7 của chương trình 02, ConfigMap <code>phong-p201</code> biến mất chỉ vì PhongLab p201 mất; controller không gọi lệnh xoá nào.</p>
<table><thead><tr><th></th><th>Label và selector</th><th>ownerReferences</th></tr></thead><tbody>
<tr><td>Dùng để</td><td>Nhóm/chọn đối tượng (Service chọn Pod)</td><td>Ghi “đối tượng này thuộc về đối tượng kia”</td></tr>
<tr><td>Ai đọc</td><td>Controller khi cần biết tập đối tượng liên quan</td><td>Garbage collector khi dọn; controller khác để khỏi đụng hàng</td></tr>
<tr><td>Ràng buộc</td><td>Tự do</td><td>Cùng namespace; tài liệu: không cho owner reference chéo namespace</td></tr>
</tbody></table>
<p>Hai chi tiết tài liệu cho: <code>blockOwnerDeletion</code> quyết định dependent nào được phép chặn việc xoá chủ khi xoá kiểu <em>foreground</em> (xoá con trước, chủ sau); và ngược lại, kiểu <em>orphan</em> thì con được để lại, không bị xoá theo. Khi tạo con bằng mã của mình hãy luôn đặt owner reference. Framework có hàm làm hộ (trong Kubebuilder là <code>ctrl.SetControllerReference</code>).</p>
<h4>Finalizer — “khoan, tôi còn phải dọn”</h4>
<p>Owner reference chỉ dọn được thứ <em>trong cụm</em>. Dòng của p201 trong sổ ngoài (một bảng PostgreSQL, một bản ghi DNS, một bucket) garbage collector không biết tới. Cần một cơ chế bắt xoá chờ controller dọn xong: <strong>finalizer</strong> (chốt chặn xoá). Tài liệu: finalizer là danh sách khoá trong <code>metadata.finalizers</code>; khi bạn xoá một đối tượng có finalizer, API server đặt <code>metadata.deletionTimestamp</code>, trả mã 202 và giữ đối tượng ở trạng thái <em>terminating</em> (đang xoá); controller dọn xong thì gỡ khoá của mình; danh sách rỗng thì đối tượng mới thật sự bị xoá.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · bạn</span><span class="lz-t">kubectl delete phonglab p201</span><span class="lz-d">Có finalizer ⇒ chưa xoá thật.</span></div>
<div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">đặt deletionTimestamp</span><span class="lz-d">Trả 202. Đối tượng vẫn đọc được, đang “terminating”.</span></div>
<div class="lz-step"><span class="lz-k">3 · controller</span><span class="lz-t">thấy deletionTimestamp</span><span class="lz-d">Gỡ dòng p201 khỏi sổ ngoài.</span></div>
<div class="lz-step"><span class="lz-k">4 · controller</span><span class="lz-t">gỡ finalizer của mình</span><span class="lz-d">PATCH bỏ khoá khỏi metadata.finalizers.</span></div>
<div class="lz-step"><span class="lz-k">5 · API server + GC</span><span class="lz-t">xoá thật, dọn con</span><span class="lz-d">Danh sách rỗng ⇒ xoá PhongLab; ConfigMap con bị garbage collector dọn.</span></div>
</div>
<p>Hai luật của tài liệu quyết định thiết kế: tên finalizer tự đặt <em>nên</em> có dạng đủ điều kiện như <code>example.com/ten-khoa</code> (tên trần không có tiền tố miền dễ đụng finalizer của bên khác; từ khoảng v1.28 API server chỉ in cảnh báo cho tên trần chứ không từ chối — xem ghi chú ngay dưới), và sau khi <code>deletionTimestamp</code> đã đặt thì chỉ <em>bỏ</em> được finalizer, không <em>thêm</em> được. Vì vậy controller của bài đặt finalizer ngay lần đối soát đầu tiên, <em>trước</em> khi ghi bất cứ thứ gì ra ngoài. Nếu tạo thứ ngoài cụm rồi mới đặt finalizer, đối tượng bị xoá đúng khe hở đó sẽ để lại rác mà không còn chốt nào giữ.</p>
<div class="callout warn"><p><strong>Tài liệu và thực tế có thể lệch nhau ở tên trần.</strong> Trang finalizers của Kubernetes viết rằng API server “từ chối” ghi tên không đủ điều kiện, nhưng kiểm tra tên thực tế chỉ đòi tên hợp lệ (tên trần vẫn hợp lệ) và từ khoảng v1.28 trả cảnh báo kiểu <em>prefer a domain-qualified finalizer name</em>. Tôi chưa thử được trên cụm trong phiên soạn: bước 10 mục 9 để bạn tự kiểm trên cụm của mình. Dù kết quả ra sao, cứ dùng dạng <code>example.com/khoa</code>: nó đúng ở cả hai cách đọc.</p></div>
<p>Điều gì xảy ra khi controller <em>không chạy</em> đúng lúc bạn xoá? Chương trình 03 làm hai việc: bật lại controller (cách đúng), và gỡ finalizer bằng tay khi controller vẫn tắt:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/03-controller-chet.mjs</code></pre>
<div class="out">API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nơi nó gọi là mock-api.mjs.

▶ controller chạy một vòng (tạo finalizer, ConfigMap, sổ ngoài)
[vòng 1] p201: đặt finalizer → 200
[vòng 1] p201: ghi sổ ngoài
[vòng 1] p201: ConfigMap phong-p201 chưa có → tạo (201)
[vòng 1] p201: cập nhật status (phase=Mo, observedGeneration=1) → 200

▶ controller bị tắt (Pod operator chết). Bạn: kubectl delete phonglab p201
   → p201 còn: true, deletionTimestamp: true, finalizers: ["labflow.example.com/giu-so-ngoai"]
   → (không ai chạy vòng nào: đối tượng đứng ở "Terminating" mãi)

▶ cách 1 — bật lại controller:
[vòng 2] p201: đang xoá → gỡ khỏi sổ ngoài, nhả finalizer
[vòng 2] p201: PATCH nhả finalizer → 200
   → p201 còn: false; sổ ngoài: {}

▶ làm lại từ đầu, lần này cách 2 — gỡ finalizer bằng tay (kubectl patch … finalizers null) khi controller vẫn tắt
[vòng 3] p201: đặt finalizer → 200
[vòng 3] p201: ghi sổ ngoài
[vòng 3] p201: ConfigMap phong-p201 chưa có → tạo (201)
[vòng 3] p201: cập nhật status (phase=Mo, observedGeneration=1) → 200
   → p201 còn: false; sổ ngoài: { "p201": { "toa": "A", "sucChua": 40 } }
   → đối tượng biến mất, nhưng dòng p201 trong sổ ngoài vẫn còn: rác mồ côi mà không ai dọn</div>
<p>Cách 1 dọn sạch. Cách 2 làm đối tượng biến mất nhưng dòng p201 vẫn nằm trong sổ ngoài: rác mồ côi. Tài liệu Kubernetes cảnh báo đúng chỗ này: đối tượng kẹt ở trạng thái xoá thì <strong>tránh gỡ finalizer bằng tay</strong>, chỉ làm khi bạn hiểu finalizer đó để làm gì và đã tự làm việc của nó theo cách khác (ví dụ tự dọn dòng ngoài sổ).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gỡ operator (hoặc CRD) trước khi xoá các đối tượng có finalizer.</strong> Không còn controller nào gỡ khoá, các CR kẹt “terminating” vĩnh viễn; xoá CRD còn kéo theo xoá mọi CR của nó (bài 12.1). Thứ tự gỡ an toàn: xoá các CR trước và chờ chúng biến mất, rồi gỡ operator, cuối cùng mới gỡ CRD. Trước khi cài operator, hãy đọc xem nó dùng finalizer cho việc gì.</p></div>

<h3>5. Chạy nhiều bản, quyền hạn, và những thứ operator cần ngoài vòng lặp</h3>
<h4>Hai bản operator cùng chạy</h4>
<p>Deployment cho operator đặt 2 bản để chịu lỗi thì cả hai cùng đối soát, đua nhau ghi. Cùng họ với sự cố 03/07/2026 của cuongthai.com, khi hai quy trình deploy tự chạy lúc push đua nhau và sinh lỗi 500. Cách Kubernetes giải: <strong>leader election</strong> (bầu một bản làm chủ) bằng đối tượng <code>Lease</code> trong nhóm <code>coordination.k8s.io</code>. Các bản tranh nhau ghi tên mình vào Lease và gia hạn đều đặn; chỉ bản giữ Lease được chạy vòng đối soát, bản kia đứng chờ. Tài liệu Kubernetes dùng chính Lease cho bầu leader của các thành phần hệ thống. Framework có sẵn tuỳ chọn này (Kubebuilder sinh cờ để bật). Đây là cùng ý “lease + giữ lịch duy nhất” bạn đã học ở bài cron nhiều máy.</p>
<p>Hai điều cần nhớ: (1) bầu leader giảm nhưng <em>không xoá</em> khả năng hai bản cùng ghi trong khoảnh khắc đổi leader, nên hàm đối soát vẫn phải idempotent và dựa vào <code>resourceVersion</code> khi ghi (giống vai trò fencing ở bài cron — đây là phép so sánh của bài này, hai cơ chế không giống hệt nhau). (2) Khi bản leader chết, bản kia phải chờ Lease hết hạn mới nhận việc, nên có một khoảng operator “im” trong lúc cụm vẫn chạy bình thường: việc đang chạy không bị ảnh hưởng, chỉ chưa ai sửa được lệch mới.</p>
<h4>Quyền tối thiểu cho ServiceAccount của operator</h4>
<p>Operator là một Pod có ServiceAccount; mọi lời gọi API của nó bị RBAC kiểm như người dùng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>). Bản <code>rbac-operator.yaml</code> của bài dùng <code>Role</code> (chỉ trong namespace <code>labflow</code>) thay vì <code>ClusterRole</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: phonglab-operator
  namespace: labflow
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs"]
    verbs: ["get", "list", "watch", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/status"]
    verbs: ["get", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/finalizers"]     # cần khi ConfigMap con có blockOwnerDeletion: true và cụm bật admission OwnerReferencesPermissionEnforcement
    verbs: ["update"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list", "watch", "create", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operator
subjects:
  - kind: ServiceAccount
    name: phonglab-operator
    namespace: labflow</code></pre>
<p>Cách thiết kế quyền chuẩn: chạy operator thử, ghi lại <em>mọi lời gọi thật</em>, rồi cấp đúng chừng đó. Chương trình 02 đã lưu các lời gọi của controller vào <code>calls.json</code>; chương trình 05 đối chiếu chúng với <code>Role</code>:</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/05-kiem-rbac.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (quyền chỉ CỘNG DỒN, khớp apiGroups + resources + verbs; không có luật "cấm")

Role trong rbac-operator.yaml:
  cho phép  list   phonglabs
  cho phép  patch  phonglabs
  cho phép  get    configmaps
  cho phép  create configmaps
  cho phép  patch  phonglabs/status
  cho phép  patch  configmaps
  → đủ quyền

Cùng Role nhưng bỏ luật phonglabs/status:
  cho phép  list   phonglabs
  cho phép  patch  phonglabs
  cho phép  get    configmaps
  cho phép  create configmaps
  TỪ CHỐI   patch  phonglabs/status
  cho phép  patch  configmaps
  → thiếu 1 quyền: controller sẽ nhận 403 Forbidden ở dòng bị từ chối

quyền đã cấp mà bản demo không dùng: get phonglabs, watch phonglabs, get phonglabs/status, update phonglabs/finalizers, list configmaps, watch configmaps</div>
<p>Đoạn cuối cho thấy Role cấp thêm <code>watch</code>, <code>get</code> và <code>update</code> trên <code>phonglabs/finalizers</code> mà demo không dùng: <code>controller.mjs</code> polling nên không cần <code>watch</code> (operator framework thì dùng), còn <code>phonglabs/finalizers</code> có lý do riêng ở đoạn dưới. Dòng “TỪ CHỐI patch phonglabs/status” là lỗi hay gặp nhất: operator tạo được ConfigMap nhưng status mãi không cập nhật, trong log có <code>403 Forbidden</code>. Kubebuilder sinh sẵn các dòng chú thích RBAC cho cả <code>phonglabs</code>, <code>phonglabs/status</code> và <code>phonglabs/finalizers</code>; nếu tự viết YAML, nhớ từng tài nguyên con có quyền riêng. Chương trình 05 là <em>mô phỏng</em> RBAC: nó chỉ so apiGroups, resources và verbs, bỏ qua tên tài nguyên cụ thể (<code>resourceNames</code>) và việc gộp nhiều Role.</p>
<p><strong>Vì sao Role có <code>phonglabs/finalizers</code> (verb <code>update</code>):</strong> ConfigMap con mang <code>blockOwnerDeletion: true</code> (mục 4). Trên cụm bật admission plugin <code>OwnerReferencesPermissionEnforcement</code> (một số bản phân phối như OpenShift hay bản managed bật sẵn; tài liệu admission controllers mô tả), muốn đặt <code>blockOwnerDeletion</code> thì người gọi phải có quyền <code>update</code> trên tài nguyên con <code>finalizers</code> của <em>chủ</em> được trỏ tới. Thiếu quyền này, việc tạo ConfigMap bị <code>403 Forbidden</code> dù Role đã có <code>create configmaps</code>, và triệu chứng rất khó đoán. Đó cũng là lý do Kubebuilder sinh marker RBAC cho <code>phonglabs/finalizers</code> bên cạnh <code>phonglabs</code> và <code>phonglabs/status</code>: operator dựng bằng framework hầu như luôn đặt owner reference. Chương trình 05 và mock không bắt được lỗi này vì mock không có admission; trên kind mặc định cũng không bật plugin đó, nên thiếu quyền chỉ lộ ra trên cụm khác.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> Pod operator là một chương trình luôn chạy với quyền của ServiceAccount của nó. Operator phổ biến thường xin quyền khá rộng (nhiều bản xin đọc và ghi Secret, hoặc quyền cấp cụm) vì phải quản lý nhiều loại tài nguyên. Kẻ chiếm được Pod đó (qua lỗ hổng trong chính operator, hay một ảnh bị thay độc) có đúng chừng đó quyền. Phòng: đọc <code>Role</code>/<code>ClusterRole</code> trong manifest cài đặt trước khi <code>apply</code>, ưu tiên bản chỉ cần <code>Role</code> trong một namespace, ghim phiên bản ảnh. Hệ thống bảo mật cụm sẽ học kỹ ở khoá cloud-container-security (chương chưa soạn).</p></div>

<h3>6. Framework: Kubebuilder, Operator SDK, Kopf — và khi nào không cần framework</h3>
<p>Framework lo giúp: informer, hàng đợi, lùi dần khi lỗi, leader election, sinh CRD từ kiểu dữ liệu, sinh RBAC, sinh Dockerfile và manifest cài đặt. Bạn chỉ viết hàm đối soát.</p>
<table><thead><tr><th>Công cụ</th><th>Ngôn ngữ</th><th>Điều đáng biết (theo tài liệu của chính dự án)</th></tr></thead><tbody>
<tr><td><strong>Kubebuilder</strong></td><td>Go</td><td>Bộ khung của Kubernetes SIG: sinh dự án, CRD, RBAC, Makefile bằng lệnh <code>kubebuilder init</code>, <code>kubebuilder create api</code>; lõi là thư viện controller-runtime</td></tr>
<tr><td><strong>Operator SDK</strong></td><td>Go, Ansible hoặc Helm</td><td>Một phần của Operator Framework; trang tổng quan nói nó dùng controller-runtime và cung cấp công cụ sinh mã; có cả đường viết operator bằng Ansible hoặc Helm không cần Go</td></tr>
<tr><td><strong>Kopf</strong></td><td>Python</td><td>“Kubernetes Operator Pythonic Framework”: bạn gắn hàm bằng decorator như <code>@kopf.on.create</code>, <code>@kopf.on.update</code>, <code>@kopf.on.delete</code>, chạy bằng <code>kopf run</code></td></tr>
<tr><td>Khác trong danh sách của tài liệu Kubernetes</td><td>Java, Rust, .NET, shell…</td><td>Java Operator SDK, kube-rs, KubeOps, shell-operator… Tài liệu liệt kê theo thứ tự chữ cái và nói họ là dự án bên thứ ba</td></tr>
</tbody></table>
<p>Với người học Node.js như bạn: tài liệu nói operator có thể viết bằng mọi ngôn ngữ có client API; <code>controller.mjs</code> chứng minh điều đó. Nhưng danh sách framework trong trang tài liệu không có công cụ nào cho Node, nên làm sản phẩm thật thường chọn Go (Kubebuilder) hoặc Python (Kopf), tuỳ nhóm đã quen gì.</p>
<p>Phác thảo để nhận mặt, <em>không chạy trong bài</em> (cần Go, Kubebuilder và cụm; hành vi tương đương đã chạy ở demo 02). Bắt đầu một dự án Kubebuilder, lệnh theo hướng dẫn chính thức:</p>
<pre><code class="language-bash">kubebuilder init --domain example.com --repo example.com/phonglab-operator
kubebuilder create api --group labflow --version v1alpha1 --kind PhongLab
make manifests   <span class="tok-comment"># sinh CRD và RBAC từ kiểu dữ liệu Go</span>
make install     <span class="tok-comment"># cài CRD vào cụm</span>
make run         <span class="tok-comment"># chạy controller ngay trên máy bạn, nói chuyện với cụm qua kubeconfig</span></code></pre>
<p>Hàm bạn viết có dạng sau (rút gọn; hàm <code>CreateOrUpdate</code> và <code>SetControllerReference</code> là hàm có thật của controller-runtime):</p>
<pre><code class="language-text">func (r *PhongLabReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var lab labflowv1alpha1.PhongLab
    if err := r.Get(ctx, req.NamespacedName, &amp;lab); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)   // đối tượng đã xoá: không có gì làm
    }
    cm := &amp;corev1.ConfigMap{ObjectMeta: metav1.ObjectMeta{Name: "phong-" + lab.Name, Namespace: lab.Namespace}}
    _, err := controllerutil.CreateOrUpdate(ctx, r.Client, cm, func() error {
        cm.Data = map[string]string{"toa": lab.Spec.Toa /* ... */}
        return ctrl.SetControllerReference(&amp;lab, cm, r.Scheme)   // đặt ownerReferences
    })
    return ctrl.Result{}, err   // lỗi thì framework tự xếp lại hàng đợi, lùi dần
}</code></pre>
<p><strong>Không cần học Go.</strong> Bạn chỉ cần nhận ra hình dạng hàm. Mỗi ký hiệu lạ, một dòng:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ctx context.Context</span><span class="v">Tham số đầu của hầu hết hàm Go có gọi mạng; mang hạn chót và tín hiệu huỷ, gần với <code>AbortSignal</code> của <code>fetch</code>. Cứ truyền nó xuống mọi lời gọi.</span></div>
<div class="kv"><span class="k">req ctrl.Request</span><span class="v">Chỉ chứa namespace và <em>tên</em> đối tượng cần đối soát, không chứa nội dung: đúng ý “nhận tên rồi tự đọc lại” của mục 1.</span></div>
<div class="kv"><span class="k">(ctrl.Result, error)</span><span class="v">Go trả hai giá trị cùng lúc. <code>error</code> khác nil ⇒ framework xếp lại hàng và lùi dần; <code>ctrl.Result{}</code> rỗng ⇒ xong; <code>Result{RequeueAfter: …}</code> ⇒ hẹn lần sau.</span></div>
<div class="kv"><span class="k">if err := …; err != nil</span><span class="v">Go không có exception: lỗi là một giá trị trả về và bạn kiểm ngay sau lời gọi.</span></div>
<div class="kv"><span class="k">&amp;lab</span><span class="v">Địa chỉ của biến <code>lab</code>, để <code>r.Get</code> điền dữ liệu vào đó. Gần với việc đưa một object rỗng cho hàm rồi để nó <code>Object.assign</code> vào.</span></div>
<div class="kv"><span class="k">client.IgnoreNotFound(err)</span><span class="v">Trả <code>nil</code> nếu lỗi là 404, còn lại giữ nguyên lỗi. Ở đây nghĩa là “PhongLab đã bị xoá thì không phải lỗi, không có gì để làm”.</span></div>
<div class="kv"><span class="k">func() error { … }</span><span class="v">Một callback truyền cho <code>CreateOrUpdate</code>: bạn mô tả dạng mong muốn của <code>cm</code>; hàm đó tự lấy ConfigMap hiện có, chạy callback, rồi tạo hoặc cập nhật nếu có khác.</span></div>
</div>
<p>Cùng việc đó bằng Kopf là một hàm theo loại thay đổi:</p>
<pre><code class="language-python">import kopf

@kopf.on.create('labflow.example.com', 'v1alpha1', 'phonglabs')
@kopf.on.update('labflow.example.com', 'v1alpha1', 'phonglabs')
def dong_bo(spec, name, namespace, **_):
    ...  # tạo hoặc sửa ConfigMap theo spec, rồi trả dict để Kopf ghi vào status

@kopf.on.delete('labflow.example.com', 'v1alpha1', 'phonglabs')
def don_dep(spec, name, **_):
    ...  # dọn phần ngoài cụm; Kopf tự quản finalizer cho handler xoá</code></pre>
<p>Đọc hình dạng hàm Python:</p>
<div class="kv-grid">
<div class="kv"><span class="k">@kopf.on.create(…)</span><span class="v">Decorator: gắn hàm bên dưới vào sự kiện “PhongLab được tạo”, gần như <code>app.on('create', fn)</code> trong Node. Xếp hai decorator lên cùng một hàm thì hàm chạy cho cả hai loại sự kiện.</span></div>
<div class="kv"><span class="k">spec, name, namespace</span><span class="v">Kopf tự điền giá trị theo <em>tên tham số</em>: khai báo tên nào bạn cần là nhận tên đó.</span></div>
<div class="kv"><span class="k">**_</span><span class="v">Gom mọi tham số theo tên còn lại vào một dict tên <code>_</code> rồi bỏ đi. Kopf truyền nhiều tham số (logger, status, meta…) mà bạn không dùng hết; nó giống <code>{ spec, name, ...rest }</code> khi bạn bỏ <code>rest</code>.</span></div>
<div class="kv"><span class="k">...</span><span class="v">Dấu <code>...</code> (Ellipsis) là chỗ giữ cho thân hàm, như <code>// TODO</code>: bản phác thảo này không có thân thật.</span></div>
</div>
<p>Hai phong cách khác nhau ở chỗ bạn nghĩ “trạng thái cần có” (một hàm Reconcile cho đối tượng) hay “chuyện vừa xảy ra” (create/update/delete). Dù chọn cách nào, hàm của bạn vẫn phải chạy lại được an toàn: framework có thể gọi lại sau khi khởi động lại hoặc sau lỗi. Cú pháp decorator của Kopf trên đây theo tài liệu <code>kopf.readthedocs.io</code>; tài liệu Kopf ghi finalizer của Kopf được đặt khi bạn khai báo handler xoá (tôi chưa chạy Kopf trong phiên soạn).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đã có operator tốt cho phần mềm này chưa?</div><div class="lz-nsub">Có (PostgreSQL, cert-manager, Prometheus…) ⇒ dùng, đừng tự viết. Đi tới mục 7 để chấm điểm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ cần “từ một khai báo, sinh vài đối tượng”?</div><div class="lz-nsub">Helm chart hoặc Kustomize (chương 4 và 7) là đủ, không cần viết chương trình chạy mãi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có việc vận hành lặp lại, phụ thuộc trạng thái (failover, sao lưu, nâng cấp từng bước)?</div><div class="lz-nsub">Đây mới là chỗ của operator. Nhóm biết Go ⇒ Kubebuilder; biết Python ⇒ Kopf; cần Ansible/Helm sẵn có ⇒ Operator SDK.</div></div></div>
</div>

<h3>7. Operator có sẵn đáng tin đến đâu</h3>
<p>Đa số thời gian bạn <em>dùng</em> operator người khác viết, ví dụ operator PostgreSQL ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>. Cài một operator là cho một chương trình lạ quyền sửa cụm của bạn và đôi khi giữ dữ liệu của bạn. Trước khi cài, chấm theo bảng:</p>
<table><thead><tr><th>Câu hỏi</th><th>Nhìn ở đâu</th></tr></thead><tbody>
<tr><td>Ai bảo trì, còn sống không?</td><td>Kho mã: lần phát hành gần nhất, issue và pull request có được trả lời không</td></tr>
<tr><td>Chạy trên phiên bản Kubernetes nào?</td><td>Tài liệu tương thích. Mỗi bản Kubernetes chỉ được vá khoảng một năm, operator lệch phiên bản sẽ chặn bạn nâng cấp cụm</td></tr>
<tr><td>Nâng cấp CRD của nó có an toàn?</td><td>Nhớ bài 12.1: phiên bản, conversion, <code>storedVersions</code></td></tr>
<tr><td>Nó xin quyền gì?</td><td>Đọc <code>Role</code>/<code>ClusterRole</code> trong manifest cài đặt (mục 5)</td></tr>
<tr><td>Gỡ nó có để lại gì?</td><td>Finalizer, CRD, PVC (mục 4)</td></tr>
<tr><td>Dữ liệu có sao lưu và khôi phục thử chưa?</td><td>Bạn tự thử khôi phục, đừng tin “có tính năng backup”</td></tr>
<tr><td>Quan sát được không?</td><td>Có status/conditions, events, metrics; nếu không bạn mù khi nó lỗi</td></tr>
</tbody></table>
<p>Operator Framework có thang <strong>năm mức khả năng</strong>: 1 Cài đặt cơ bản, 2 Nâng cấp liền mạch, 3 Vòng đời đầy đủ, 4 Thông tin sâu, 5 Tự lái (Auto Pilot). Thang này là cách <em>tự khai</em> của dự án để người dùng hình dung operator làm được tới đâu; nó không thay cho việc bạn thử. Operator ở mức 1 chỉ cài hộ, đừng kỳ vọng nó tự xử lý failover.</p>
<p><strong>Bài học từ một controller cộng đồng bị ngừng:</strong> Ingress NGINX, controller Ingress phổ biến, được SIG Network và Security Response Committee thông báo ngày 11/11/2025 là chỉ bảo trì cố gắng tới tháng 03/2026, sau đó không còn bản phát hành, sửa lỗi hay vá bảo mật; bản đang chạy vẫn hoạt động. (Nó là một controller chứ không phải operator đúng nghĩa, nhưng bài học giống nhau.) Mọi thứ bạn cài vào cụm bằng CRD và controller đều có một nhóm người đứng sau, và nhóm đó có thể dừng. Có một dòng trong runbook “nếu operator X không còn bảo trì thì ta làm gì” rẻ hơn rất nhiều so với phát hiện ra điều đó giữa một sự cố. Bạn đọc thêm các câu chuyện thất bại thật trên danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>kubectl apply -f https://…/install.yaml</code> mà không đọc.</strong> Một lệnh cài CRD, ClusterRole, ClusterRoleBinding và Deployment chạy với quyền cấp cụm. Tránh: tải tệp về, đọc phần RBAC, đưa vào Git để review như mã (mục 8), ghim phiên bản ảnh và phiên bản manifest, cài thử trên cụm kind trước.</p></div>

<h3>8. Với cuongthai.com (một VPS + Compose): khi nào mới cần operator</h3>
<p>Hôm nay cuongthai.com làm tay những việc một controller sẽ làm: tráo container, kiểm sau deploy bằng smoke-test, khởi động lại khi chết, dọn đĩa bằng cron hằng tuần. Đối chiếu:</p>
<table><thead><tr><th>Việc đang làm tay</th><th>Cơ chế Kubernetes</th><th>Cần operator không</th></tr></thead><tbody>
<tr><td>Tráo container sang ảnh mới</td><td>Controller của Deployment (rolling update, bài 2.2)</td><td>Không, có sẵn</td></tr>
<tr><td>Khởi động lại khi chết</td><td>kubelet theo <code>restartPolicy</code>, ReplicaSet bù Pod</td><td>Không</td></tr>
<tr><td>Dọn đĩa theo lịch</td><td>CronJob (bài 2.4)</td><td>Không</td></tr>
<tr><td>Hai deploy đua nhau (03/07/2026)</td><td>resourceVersion chặn hai bên ghi đè mù quáng lên <em>cùng một đối tượng</em>; nhưng KHÔNG chặn hai quy trình CI chạy migration chồng nhau — vẫn cần kỷ luật quy trình</td><td>Không</td></tr>
<tr><td>Ảnh tráo nhầm, API chết 502 bảy phút (18/08/2026)</td><td>readiness probe + rolling update giữ Pod cũ khi Pod mới chưa sẵn sàng (bài 6.1). Operator tự viết cũng không cứu nếu nó chỉ báo “Ready” khi tạo xong object</td><td>Không</td></tr>
<tr><td>Failover và sao lưu PostgreSQL tự động nhiều bản</td><td>Operator PostgreSQL</td><td>Có thể — nếu bạn vận hành đủ nhiều bản để đáng</td></tr>
</tbody></table>
<p>Một PostgreSQL trên một VPS thì thêm operator là thêm một thứ phải giữ sống mà không thêm giá trị. Operator bắt đầu đáng khi bạn có <em>nhiều bản</em> của cùng một loại phần mềm có vận hành phức tạp (failover, sao lưu, nâng cấp từng bước) và có người trực. Còn tự viết operator thì chỉ khi không có sản phẩm nào làm việc bạn cần và nhóm có người bảo trì nó như một sản phẩm. Với LabFlow, <code>PhongLab</code> ở bài này là bài tập: vài chục phòng thì một Helm chart hoặc một bảng PostgreSQL phục vụ tốt hơn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Người dùng operator nhiều hơn người viết.</strong> Việc hằng ngày là <code>kubectl get</code>/<code>describe</code> các CR, đọc <code>status.conditions</code> và events, đọc log của Pod operator khi CR kẹt.</li>
<li><strong>Operator và CRD nằm trong Git</strong> cùng các manifest khác, cài qua CI hoặc GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>), ghim phiên bản; không <code>apply</code> tay lên production.</li>
<li><strong>Nâng cấp operator trước, nâng cấp cụm theo lịch:</strong> mỗi bản Kubernetes chỉ được hỗ trợ khoảng một năm; operator phải theo kịp, kiểm trên staging trước.</li>
<li><strong>Quyền theo vai:</strong> developer thường chỉ đọc CR trên production; người sửa CR là pipeline. Nhớ gộp quyền cho CR vào các vai <code>view</code>/<code>edit</code> như bài 12.1 đã chỉ.</li>
<li><strong>Runbook cho operator:</strong> CR kẹt “terminating”? Xem finalizer còn khoá của ai, controller đó còn chạy không. CR có <code>generation</code> khác <code>observedGeneration</code>? Controller kẹt hoặc chết, xem log và Lease.</li>
<li><strong>Theo dõi:</strong> metrics của operator (độ dài hàng đợi, số lần đối soát lỗi) vào Prometheus (<a href="/courses/observability-monitoring">khoá observability-monitoring</a>), cảnh báo khi hàng đợi không rỗng lâu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) “Operator là gì? Khác controller thường ở đâu?”</strong> Mẫu: controller là vòng lặp kéo trạng thái thực tế về gần mong muốn; operator là controller cho một CRD, chứa kiến thức vận hành của một ứng dụng cụ thể. Đào sâu: “Controller có chạy container không?” — Không, nó gửi yêu cầu tới API server, các thành phần khác (scheduler, kubelet) làm tiếp. Lỗi hay gặp: nói operator là “một loại Pod đặc biệt”; thật ra nó là Pod bình thường chạy mã controller.</p>
<p><strong>2. (fresher → 1–2 năm) “Vì sao hàm reconcile phải idempotent?”</strong> Mẫu: vì có thể được gọi lại bất cứ lúc nào (khởi động lại, lỗi, sự kiện trùng) và vì sự kiện có thể lỡ; hàm tính từ trạng thái hiện tại nên chạy lại là vô hại. Đào sâu: “Làm sao tránh tạo hai ConfigMap?” — tạo theo tên cố định hoặc <code>CreateOrUpdate</code>, nhận 404 thì mới tạo. Lỗi: dùng biến trong bộ nhớ đếm “đã tạo chưa”, mất khi khởi động lại.</p>
<p><strong>3. (1–2 năm) “Finalizer dùng để làm gì, và chuyện gì xảy ra khi xoá CR mà operator đã bị gỡ?”</strong> Mẫu: giữ đối tượng ở trạng thái terminating đến khi controller dọn xong phần ngoài cụm rồi gỡ khoá; operator mất thì CR kẹt. Đào sâu: “Gỡ finalizer bằng tay có sao không?” — được nếu tự dọn phần mà finalizer bảo vệ, nếu không để lại rác ngoài cụm. Lỗi: nghĩ rằng xoá bằng <code>--force</code> giải quyết được mọi thứ.</p>
<p><strong>4. (3+ năm) “Bạn đánh giá thế nào trước khi đưa một operator mã nguồn mở vào cụm production?”</strong> Mẫu: ai bảo trì, tương thích phiên bản Kubernetes, quyền nó xin, đường nâng cấp CRD, cách gỡ, thử khôi phục dữ liệu, quan sát, và kế hoạch nếu dự án ngừng. Đào sâu: “Ví dụ thật?” — Ingress NGINX ngừng bảo trì sau 03/2026. Lỗi: chỉ nhìn số sao trên GitHub.</p>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cần cụm dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chép các tệp ở mục 10 vào một thư mục, ví dụ <code>phonglab/</code>. Bước 1–3 cài CRD và tạo một PhongLab:</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl apply -f crd-phonglab.yaml
kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
kubectl apply -n labflow -f phong-p201.yaml
kubectl -n labflow get phonglab p201</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>wait</code> báo CRD đã được thiết lập (Established); <code>get phonglab p201</code> hiện một dòng có cột PHASE <em>không có giá trị</em> (trống hoặc <code>&lt;none&gt;</code>; chưa có controller nào ghi status) và cột TOA là A. <strong>Đạt khi:</strong> PhongLab tồn tại nhưng không có ConfigMap <code>phong-p201</code> trong namespace <code>labflow</code> (<code>kubectl -n labflow get configmap phong-p201</code> báo không tìm thấy) — đúng như bài 12.1 nói: CRD không tự làm gì.</p></div>
<p>Bước 4: mở hai terminal. Terminal A cho proxy, terminal B chạy controller của bài (không cần cài gì thêm ngoài Node):</p>
<pre><code class="language-bash"><span class="tok-comment"># terminal A</span>
kubectl proxy --port=8001
<span class="tok-comment"># terminal B</span>
node controller.mjs http://127.0.0.1:8001 labflow so-ngoai.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> terminal A in dòng cho biết proxy đang phục vụ ở 127.0.0.1:8001; terminal B in dòng khởi động, rồi trong vòng 1 cho p201 các dòng đặt finalizer, ghi sổ ngoài, tạo ConfigMap và cập nhật status; các vòng sau chỉ in “ConfigMap đã đúng”, “status đã đúng”. <strong>Đạt khi:</strong> <code>kubectl -n labflow get phonglab p201 -o yaml</code> có <code>metadata.finalizers</code> chứa <code>labflow.example.com/giu-so-ngoai</code>, <code>status.phase: Mo</code> và <code>status.observedGeneration</code> bằng <code>metadata.generation</code>; tệp <code>so-ngoai.json</code> có khoá <code>p201</code>; và khi chưa ai sửa gì, vòng 2, 3, 4… <em>không</em> in dòng “ConfigMap lệch” (nếu thấy dòng đó lặp mãi, hàm so sánh <code>lechData</code> đang sai thứ tự khoá — xem mục 2). Lưu ý: bước 4–8 chạy bằng quyền admin của kubeconfig qua <code>kubectl proxy</code>, nên chưa chứng minh Role ở mục 5 đủ quyền; bước 9 làm việc đó.</p></div>
<p>Bước 5–6: sửa tay ConfigMap rồi đổi spec:</p>
<pre><code class="language-bash">kubectl -n labflow patch configmap phong-p201 --type=merge -p '{"data":{"soMay":"999"}}'
kubectl -n labflow patch phonglab p201 --type=merge -p '{"spec":{"baoTri":true}}'
kubectl -n labflow get configmap phong-p201 -o yaml
kubectl -n labflow get phonglab p201 -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trong vòng tối đa vài giây (chu kỳ 5 giây), terminal B in dòng “ConfigMap lệch so với spec → sửa lại”; <code>soMay</code> trong ConfigMap trở về 36 (giá trị của spec) chứ không giữ 999; sau lệnh đổi spec, <code>trangThai</code> trong ConfigMap thành <code>bao-tri</code>, <code>status.phase</code> thành <code>BaoTri</code> và <code>observedGeneration</code> tăng lên đúng <code>generation</code>. <strong>Đạt khi:</strong> cả ba điều trên đúng.</p></div>
<p>Bước 7: xoá khi controller <em>đang chạy</em>. Rồi tạo lại p201, chờ controller đặt finalizer, tắt controller (Ctrl+C ở terminal B) và xoá lần nữa:</p>
<pre><code class="language-bash">kubectl -n labflow delete phonglab p201
kubectl -n labflow get configmap
<span class="tok-comment"># tạo lại p201; khi terminal B in dòng "đặt finalizer", bấm Ctrl+C ở terminal B; rồi:</span>
kubectl apply -n labflow -f phong-p201.yaml
kubectl -n labflow delete phonglab p201 --wait=false
kubectl -n labflow get phonglab p201 -o jsonpath='{.metadata.deletionTimestamp}{"&#92;n"}{.metadata.finalizers}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lần xoá thứ nhất: terminal B in dòng “đang xoá → gỡ khỏi sổ ngoài, nhả finalizer”; PhongLab và ConfigMap <code>phong-p201</code> đều biến mất (ConfigMap do garbage collector dọn theo ownerReferences), <code>so-ngoai.json</code> không còn khoá <code>p201</code>. Lần xoá thứ hai: lệnh <code>jsonpath</code> in ra một thời điểm (deletionTimestamp) và danh sách finalizer còn khoá của bạn, tức đối tượng đứng ở trạng thái đang xoá. Bật lại controller (<code>node controller.mjs …</code>) thì nó biến mất sau vòng đầu. <strong>Đạt khi:</strong> bạn tự thấy trạng thái đang xoá và thấy nó tự kết thúc khi controller chạy lại. Nhớ: tài liệu khuyên đừng gỡ finalizer bằng tay trừ khi hiểu rõ.</p></div>
<p>Bước 8 (kiểm 409): tạo lại p201, rồi gửi một PATCH mang <code>resourceVersion</code> cũ:</p>
<pre><code class="language-bash">kubectl apply -n labflow -f phong-p201.yaml
kubectl -n labflow patch phonglab p201 --type=merge -p '{"metadata":{"resourceVersion":"1"},"spec":{"baoTri":false}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nếu API server coi <code>resourceVersion</code> trong thân PATCH là điều kiện, lệnh báo lỗi Conflict (409) nói đối tượng đã bị sửa; nếu không, lệnh thành công. <strong>Đạt khi:</strong> bạn ghi lại được cụm của mình làm gì. Kết quả này quyết định bạn có thể dựa vào <code>resourceVersion</code> trong PATCH hay phải dùng PUT (cập nhật cả đối tượng) như tài liệu mô tả.</p></div>
<p>Bước 9 (kiểm quyền thật của Role): đến đây controller luôn chạy bằng quyền admin, nên <code>rbac-operator.yaml</code> chưa được áp lần nào và lời “đủ quyền” mới chỉ do mô phỏng 05 nói. Áp nó, rồi hỏi API server <em>thay mặt</em> ServiceAccount của operator (cần quyền impersonate; admin của kind có):</p>
<pre><code class="language-bash">kubectl apply -f rbac-operator.yaml
SA=system:serviceaccount:labflow:phonglab-operator
kubectl auth can-i patch phonglabs.labflow.example.com --subresource=status     --as=$SA -n labflow  <span class="tok-comment"># mong đợi: yes</span>
kubectl auth can-i update phonglabs.labflow.example.com --subresource=finalizers --as=$SA -n labflow  <span class="tok-comment"># yes</span>
kubectl auth can-i create configmaps --as=$SA -n labflow   <span class="tok-comment"># yes</span>
kubectl auth can-i delete configmaps --as=$SA -n labflow   <span class="tok-comment"># no (controller không xoá ConfigMap; garbage collector xoá)</span>
kubectl auth can-i get secrets       --as=$SA -n labflow   <span class="tok-comment"># no</span></code></pre>
<p>Rồi chạy lại controller bằng đúng danh tính đó: dừng proxy ở terminal A (Ctrl+C), chạy lại với <code>--as</code>, giữ nguyên lệnh <code>node controller.mjs …</code> ở terminal B:</p>
<pre><code class="language-bash">kubectl proxy --port=8001 --as=system:serviceaccount:labflow:phonglab-operator</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> năm lệnh <code>can-i</code> lần lượt in <code>yes</code>, <code>yes</code>, <code>yes</code>, <code>no</code>, <code>no</code>; controller chạy qua proxy mang danh tính ServiceAccount vẫn làm đủ việc ở bước 4–6 (tạo ConfigMap, ghi status, sửa lại khi bạn sửa tay) và log <em>không</em> có <code>403 Forbidden</code>. <strong>Đạt khi:</strong> cả hai điều đúng. Thử thêm: sửa <code>rbac-operator.yaml</code> bỏ luật <code>phonglabs/status</code>, <code>apply</code> lại, và bạn sẽ thấy ConfigMap vẫn được tạo nhưng status mãi trống kèm 403 trong log. <strong>Đừng gõ</strong> <code>can-i patch phonglabs/status</code>: <code>kubectl</code> đọc dạng <code>loại/tên</code> nên câu đó hỏi về một PhongLab <em>tên “status”</em> và có thể trả <code>yes</code> sai; tài nguyên con phải đi qua <code>--subresource</code>. Cách sát production hơn là chạy controller trong một Pod dùng ServiceAccount này (cần ảnh container, ngoài phạm vi lab); <code>--as</code> kiểm đúng cùng bộ luật RBAC nhưng không kiểm việc Pod lấy token.</p></div>
<p>Bước 10 (kiểm tên finalizer trần): thử trên một ConfigMap tạm, không đụng PhongLab:</p>
<pre><code class="language-bash">kubectl -n labflow create configmap thu-finalizer --from-literal=a=b
kubectl -n labflow patch configmap thu-finalizer --type=merge -p '{"metadata":{"finalizers":["tran"]}}'
kubectl -n labflow patch configmap thu-finalizer --type=merge -p '{"metadata":{"finalizers":null}}'
kubectl -n labflow delete configmap thu-finalizer</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh patch thứ nhất hoặc báo lỗi từ chối tên finalizer (đúng như trang tài liệu viết), hoặc thành công kèm một dòng <code>Warning:</code> khuyên dùng tên có tiền tố miền (đúng như nhiều bản gần đây). <strong>Đạt khi:</strong> bạn ghi lại cụm của mình làm gì và phiên bản Kubernetes của nó (<code>kubectl version</code>). Lệnh patch thứ hai gỡ finalizer thử để lệnh <code>delete</code> không bị kẹt.</p></div>
<p>Dọn dẹp: <code>kubectl delete namespace labflow</code> và <code>kubectl delete crd phonglabs.labflow.example.com</code> (xoá CRD xoá luôn mọi PhongLab còn lại).</p>

<h3>10. Mã đầy đủ</h3>
<p>Tạo thư mục, chép từng tệp, chạy từ thư mục cha như các lệnh phía trên (các lệnh trong bài viết theo đường dẫn <code>chay/k8s-12-2-operator/</code>, bạn đặt tệp ở đó hoặc đổi đường dẫn). Các tệp YAML: <code>phong-p201.yaml</code> giống bài 12.1.</p>
<p><code>crd-phonglab.yaml</code> — bản rút gọn của CRD ở bài 12.1, thêm trường status:</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Phase
          type: string
          jsonPath: .status.phase
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              properties:
                toa:
                  type: string
                  enum: [A, B]
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                observedGeneration:
                  type: integer
                phase:
                  type: string
                conditions:
                  type: array
                  items:
                    type: object
                    required: [type, status]
                    properties:
                      type:
                        type: string
                      status:
                        type: string
                      reason:
                        type: string
                      message:
                        type: string
                      lastTransitionTime:
                        type: string</code></pre>
<p><code>phong-p201.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p201
spec:
  toa: A
  sucChua: 40
  soMay: 36
  gio: "07:00-21:00"
  thietBi: [may-chieu, bang-trang]</code></pre>
<p><code>controller.mjs</code> — controller (mã chạy được cả với kubectl proxy lẫn API giả):</p>
<pre><code class="language-javascript">// controller.mjs — operator PhongLab tối giản, viết tay, không framework.
// Chạy với cụm thật:  kubectl proxy --port=8001   rồi   node controller.mjs http://127.0.0.1:8001 labflow
// Nó THĂM DÒ (poll) danh sách PhongLab mỗi 5 giây thay vì dùng watch: đơn giản hơn, vẫn là vòng đối soát theo MỨC (level-triggered).
import fs from 'node:fs';

const G = 'labflow.example.com', V = 'v1alpha1', FIN = 'labflow.example.com/giu-so-ngoai';

export function tao({ base, ns, soNgoai, log = console.log }) {
  let vong = 0;
  const duongCR = (ten = '') =&gt; &#96;/apis/&#36;{G}/&#36;{V}/namespaces/&#36;{ns}/phonglabs&#36;{ten ? '/' + ten : ''}&#96;;
  const duongCM = (ten = '') =&gt; &#96;/api/v1/namespaces/&#36;{ns}/configmaps&#36;{ten ? '/' + ten : ''}&#96;;

  async function goi(method, path, body) {
    const r = await fetch(base + path, {
      method,
      headers: { 'content-type': method === 'PATCH' ? 'application/merge-patch+json' : 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const t = await r.text();
    return { code: r.status, body: t ? JSON.parse(t) : null };
  }
  const docSo = () =&gt; (fs.existsSync(soNgoai) ? JSON.parse(fs.readFileSync(soNgoai, 'utf8')) : {});
  const ghiSo = (o) =&gt; fs.writeFileSync(soNgoai, JSON.stringify(o, null, 2));

  // So SÁNH THEO TỪNG KHOÁ, không so chuỗi JSON: API server thật trả data của ConfigMap theo thứ tự khoá đã sắp (a-z),
  // còn data ta tính ra theo thứ tự khác — JSON.stringify sẽ báo "lệch" mãi và PATCH mãi. Khoá lạ do người khác thêm thì bỏ qua.
  const lechData = (hien, mong) =&gt; Object.keys(mong).some((k) =&gt; hien?.[k] !== mong[k]);

  // Trạng thái MONG MUỐN của đối tượng con, tính thuần từ spec — không nhìn vào việc "đã làm gì lần trước".
  function mongMuonCM(lab) {
    const s = lab.spec;
    return {
      apiVersion: 'v1', kind: 'ConfigMap',
      metadata: {
        name: &#96;phong-&#36;{lab.metadata.name}&#96;, namespace: ns,
        labels: { 'app.kubernetes.io/managed-by': 'phonglab-operator' },
        ownerReferences: [{ apiVersion: &#96;&#36;{G}/&#36;{V}&#96;, kind: 'PhongLab', name: lab.metadata.name, uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
      },
      data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio, trangThai: s.baoTri ? 'bao-tri' : 'mo' },
    };
  }

  async function doiSoat(lab) {
    const ten = lab.metadata.name, nhan = &#96;[vòng &#36;{vong}] &#36;{ten}&#96;;
    const fins = lab.metadata.finalizers ?? [];

    if (lab.metadata.deletionTimestamp) {            // đang bị xoá: dọn phần ngoài cụm rồi nhả finalizer
      if (!fins.includes(FIN)) return log(&#96;&#36;{nhan}: đang xoá, không còn finalizer của mình — bỏ qua&#96;);
      const so = docSo(); delete so[ten]; ghiSo(so);
      log(&#96;&#36;{nhan}: đang xoá → gỡ khỏi sổ ngoài, nhả finalizer&#96;);
      // kèm resourceVersion = "chỉ ghi nếu từ lúc tôi đọc chưa ai sửa đối tượng này"; có người sửa trước thì 409, không ghi đè mù
      const r = await goi('PATCH', duongCR(ten), { metadata: { resourceVersion: lab.metadata.resourceVersion, finalizers: fins.filter((f) =&gt; f !== FIN) } });
      return log(&#96;&#36;{nhan}: PATCH nhả finalizer → &#36;{r.code}&#96;);
    }

    if (!fins.includes(FIN)) {                        // đặt finalizer TRƯỚC khi tạo bất cứ thứ gì ngoài cụm
      // merge-patch THAY CẢ mảng finalizers, nên phải gửi [...cũ, mới]; resourceVersion kèm theo = "chỉ ghi nếu chưa ai sửa từ lúc tôi đọc",
      // không có nó, hai bên cùng ghi sẽ đè mất finalizer của nhau (lost update). Đây là điều kiện, không phải dữ liệu.
      const r = await goi('PATCH', duongCR(ten), { metadata: { resourceVersion: lab.metadata.resourceVersion, finalizers: [...fins, FIN] } });
      if (r.code === 409) return log(&#96;&#36;{nhan}: 409 xung đột phiên bản khi đặt finalizer → bỏ vòng này, vòng sau đọc lại và thử tiếp&#96;);
      log(&#96;&#36;{nhan}: đặt finalizer → &#36;{r.code}&#96;);
      lab = r.body;
    }

    const so = docSo();                               // phần NGOÀI cụm: ghi cũng phải idempotent
    const mong = { toa: lab.spec.toa, sucChua: lab.spec.sucChua };
    if (JSON.stringify(so[ten]) !== JSON.stringify(mong)) { so[ten] = mong; ghiSo(so); log(&#96;&#36;{nhan}: ghi sổ ngoài&#96;); }

    const cm = mongMuonCM(lab);                       // đối tượng con trong cụm
    const hien = await goi('GET', duongCM(cm.metadata.name));
    if (hien.code === 404) {
      const r = await goi('POST', duongCM(), cm);
      log(&#96;&#36;{nhan}: ConfigMap &#36;{cm.metadata.name} chưa có → tạo (&#36;{r.code})&#96;);
    } else if (lechData(hien.body.data, cm.data)) {
      const r = await goi('PATCH', duongCM(cm.metadata.name), { data: cm.data });
      log(&#96;&#36;{nhan}: ConfigMap lệch so với spec → sửa lại (&#36;{r.code})&#96;);
    } else log(&#96;&#36;{nhan}: ConfigMap đã đúng&#96;);

    const phase = lab.spec.baoTri ? 'BaoTri' : 'Mo';  // status: báo ĐÃ xử lý đời spec nào
    const status = { observedGeneration: lab.metadata.generation, phase, conditions: [{ type: 'Ready', status: 'True', reason: 'DaDongBo', message: 'ConfigMap và sổ ngoài khớp spec' }] };
    const cu = lab.status ?? {};
    if (cu.observedGeneration !== status.observedGeneration || cu.phase !== status.phase) {
      status.conditions[0].lastTransitionTime = new Date().toISOString();
      const r = await goi('PATCH', duongCR(ten) + '/status', { status });
      log(&#96;&#36;{nhan}: cập nhật status (phase=&#36;{phase}, observedGeneration=&#36;{status.observedGeneration}) → &#36;{r.code}&#96;);
    } else log(&#96;&#36;{nhan}: status đã đúng&#96;);
  }

  async function motVong() {
    vong++;
    const ds = await goi('GET', duongCR());
    for (const lab of ds.body.items) {
      try { await doiSoat(lab); } catch (e) { log(&#96;[vòng &#36;{vong}] &#36;{lab.metadata.name}: lỗi &#36;{e.message} → vòng sau thử lại&#96;); }
    }
    if (ds.body.items.length === 0) log(&#96;[vòng &#36;{vong}] không có PhongLab nào&#96;);
  }
  return { motVong };
}

// chạy trực tiếp: node controller.mjs &lt;base&gt; &lt;namespace&gt; [sổ-ngoài.json]
if (process.argv[1] &amp;&amp; import.meta.url === new URL(&#96;file://&#36;{process.argv[1]}&#96;).href) {
  const [base = 'http://127.0.0.1:8001', ns = 'labflow', soNgoai = 'so-ngoai.json'] = process.argv.slice(2);
  const c = tao({ base, ns, soNgoai });
  console.log(&#96;operator PhongLab: &#36;{base}, namespace &#36;{ns}, sổ ngoài &#36;{soNgoai} — Ctrl+C để dừng&#96;);
  for (;;) { await c.motVong().catch((e) =&gt; console.log('lỗi vòng:', e.message)); await new Promise((r) =&gt; setTimeout(r, 5000)); }
}</code></pre>
<p><code>mock-api.mjs</code> — API giả (<em>không phải</em> kube-apiserver):</p>
<pre><code class="language-javascript">// mock-api.mjs — API GIẢ cực nhỏ (không phải kube-apiserver) đủ để chạy controller.mjs.
// Giữ: resourceVersion tăng dần, 409 khi resourceVersion trong patch lệch, tài nguyên con /status,
// generation tăng khi spec đổi, deletionTimestamp khi còn finalizer, dọn đối tượng con theo ownerReferences.
// Giống API thật ở một điểm dễ quên: data của ConfigMap trả ra theo thứ tự khoá đã sắp (bản mock cũ giữ nguyên thứ tự ghi nên GIẤU lỗi so sánh chuỗi JSON).
// BỎ QUA: xác thực, RBAC, admission, schema CRD, watch, etcd, mọi thứ ngoài ConfigMap và PhongLab.
import http from 'node:http';
import { randomUUID } from 'node:crypto';

const G = 'labflow.example.com';
export function mergePatch(dich, vá) {
  if (vá === null || typeof vá !== 'object' || Array.isArray(vá)) return vá;
  const kq = dich &amp;&amp; typeof dich === 'object' &amp;&amp; !Array.isArray(dich) ? { ...dich } : {};
  for (const [k, v] of Object.entries(vá)) { if (v === null) delete kq[k]; else kq[k] = mergePatch(kq[k], v); }
  return kq;
}

// Như API server thật: data của ConfigMap luôn trả ra theo thứ tự khoá đã sắp (a-z), bất kể thứ tự lúc ghi.
const sapKhoa = (data) =&gt; Object.fromEntries(Object.entries(data ?? {}).sort(([a], [b]) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)));

export function taoMock(cong) {
  const kho = { phonglabs: new Map(), configmaps: new Map() };
  const calls = [];
  let rv = 100;
  const co = { xungDotLanSau: false };
  const moi = () =&gt; String(++rv);

  function xoaConCuaChu(uid) {
    for (const [ten, cm] of kho.configmaps) if ((cm.metadata.ownerReferences ?? []).some((o) =&gt; o.uid === uid)) kho.configmaps.delete(ten);
  }
  function giaiPhong(lab) { kho.phonglabs.delete(lab.metadata.name); xoaConCuaChu(lab.metadata.uid); }

  function ap(obj) { // như &#96;kubectl apply&#96; đối tượng MỚI
    obj = structuredClone(obj);
    obj.metadata = { ...obj.metadata, uid: randomUUID(), resourceVersion: moi(), generation: 1 };
    obj.spec = { soMay: 0, baoTri: false, ...obj.spec };
    kho.phonglabs.set(obj.metadata.name, obj); return obj;
  }
  function suaSpec(ten, vá) { // như &#96;kubectl edit/patch&#96; spec
    const lab = kho.phonglabs.get(ten); const cu = JSON.stringify(lab.spec);
    lab.spec = mergePatch(lab.spec, vá); if (JSON.stringify(lab.spec) !== cu) lab.metadata.generation++;
    lab.metadata.resourceVersion = moi();
  }
  function xoa(ten) { // như &#96;kubectl delete&#96;
    const lab = kho.phonglabs.get(ten);
    if ((lab.metadata.finalizers ?? []).length) { lab.metadata.deletionTimestamp ??= 'đã-đặt'; lab.metadata.resourceVersion = moi(); } else giaiPhong(lab);
  }
  function suaCM(ten, data) { const cm = kho.configmaps.get(ten); cm.data = sapKhoa({ ...cm.data, ...data }); cm.metadata.resourceVersion = moi(); }

  const server = http.createServer((req, res) =&gt; {
    let raw = ''; req.on('data', (c) =&gt; (raw += c)); req.on('end', () =&gt; {
      const body = raw ? JSON.parse(raw) : null;
      const u = new URL(req.url, 'http://x'); const p = u.pathname;
      const gui = (code, o) =&gt; { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
      const loi = (code, reason) =&gt; gui(code, { kind: 'Status', code, reason });
      let m;
      if ((m = p.match(new RegExp(&#96;^/apis/&#36;{G}/v1alpha1/namespaces/[^/]+/phonglabs(?:/([^/]+)(/status)?)?$&#96;)))) {
        const [, ten, sub] = m; const res_ = sub ? 'phonglabs/status' : 'phonglabs';
        if (!ten) { calls.push({ verb: 'list', resource: 'phonglabs' }); return gui(200, { kind: 'PhongLabList', items: [...kho.phonglabs.values()] }); }
        const lab = kho.phonglabs.get(ten); if (!lab) return loi(404, 'NotFound');
        if (req.method === 'PATCH') {
          calls.push({ verb: 'patch', resource: res_, name: ten });
          const rvBody = body.metadata?.resourceVersion;
          if (rvBody &amp;&amp; (rvBody !== lab.metadata.resourceVersion || co.xungDotLanSau)) {
            if (co.xungDotLanSau) { co.xungDotLanSau = false; lab.metadata.resourceVersion = moi(); } // "người khác vừa ghi"
            return loi(409, 'Conflict');
          }
          if (sub) lab.status = mergePatch(lab.status, body.status);
          else { const { status, ...kia } = body; const cuSpec = JSON.stringify(lab.spec); const m2 = mergePatch(lab, kia); Object.assign(lab, m2); if (JSON.stringify(lab.spec) !== cuSpec) lab.metadata.generation++; }
          lab.metadata.resourceVersion = moi();
          if (lab.metadata.deletionTimestamp &amp;&amp; !(lab.metadata.finalizers ?? []).length) { giaiPhong(lab); return gui(200, lab); }
          return gui(200, lab);
        }
        if (req.method === 'GET') { calls.push({ verb: 'get', resource: res_, name: ten }); return gui(200, lab); }
      }
      if ((m = p.match(/^&#92;/api&#92;/v1&#92;/namespaces&#92;/[^/]+&#92;/configmaps(?:&#92;/([^/]+))?$/))) {
        const ten = m[1];
        if (req.method === 'POST') { calls.push({ verb: 'create', resource: 'configmaps' }); const cm = body; cm.data = sapKhoa(cm.data); cm.metadata.resourceVersion = moi(); kho.configmaps.set(cm.metadata.name, cm); return gui(201, cm); }
        const cm = kho.configmaps.get(ten); if (req.method === 'GET') { calls.push({ verb: 'get', resource: 'configmaps', name: ten }); return cm ? gui(200, cm) : loi(404, 'NotFound'); }
        if (req.method === 'PATCH' &amp;&amp; cm) { calls.push({ verb: 'patch', resource: 'configmaps', name: ten }); cm.data = sapKhoa(mergePatch(cm.data, body.data)); cm.metadata.resourceVersion = moi(); return gui(200, cm); }
      }
      loi(404, 'NotFound');
    });
  });
  return {
    kho, calls, co, ap, suaSpec, xoa, suaCM,
    mo: () =&gt; new Promise((ok) =&gt; server.listen(cong, '127.0.0.1', ok)),
    dong: () =&gt; new Promise((ok) =&gt; { server.closeAllConnections?.(); server.close(ok); }),
  };
}</code></pre>
<p><code>01-vong-doi-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Mô phỏng quán ăn: mong muốn 3 đầu bếp. Hai kiểu quản lý cùng gặp một chuỗi sự kiện, trong đó có MỘT sự kiện bị lỡ.
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ (đo trạng thái hiện tại, so với mong muốn, rồi kéo lại gần)');
const MONG_MUON = 3;
// mỗi dòng: [số người nghỉ trong lượt, thông báo "có người nghỉ" có tới được quản lý không]
const lich = [[0, true], [1, true], [1, false], [0, true], [0, true]];
let thucA = MONG_MUON, thucB = MONG_MUON;
console.log(&#96;mong muốn = &#36;{MONG_MUON}&#92;n&#96;);
console.log('lượt | nghỉ | quản lý A (nghe thông báo) | quản lý B (đi đếm mỗi lượt)');
lich.forEach(([nghi, toiDuoc], i) =&gt; {
  thucA -= nghi; thucB -= nghi;
  let a = 'không làm gì', b;
  if (nghi &amp;&amp; toiDuoc) { thucA += nghi; a = &#96;nhận thông báo, gọi &#36;{nghi} người bù&#96;; }
  else if (nghi) a = 'thông báo bị lỡ — không biết gì';
  if (thucB &lt; MONG_MUON) { const them = MONG_MUON - thucB; thucB += them; b = &#96;đếm thấy &#36;{thucB - them}/&#36;{MONG_MUON}, gọi &#36;{them} người bù&#96;; }
  else b = &#96;đếm thấy &#36;{thucB}/&#36;{MONG_MUON}, đủ&#96;;
  console.log(&#96;&#36;{String(i + 1).padStart(4)} | &#36;{String(nghi).padStart(4)} | &#36;{a.padEnd(26)} | &#36;{b}  (A có &#36;{thucA}, B có &#36;{thucB})&#96;);
});
console.log(&#96;&#92;ncuối: A có &#36;{thucA}/&#36;{MONG_MUON}, B có &#36;{thucB}/&#36;{MONG_MUON}&#96;);</code></pre>
<p><code>02-chay-controller.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy controller.mjs (mã THẬT) với API GIẢ trên 127.0.0.1:19900, đọc chính tệp phong-p201.yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { tao } from './controller.mjs';
import { taoMock } from './mock-api.mjs';

const T = new URL('.', import.meta.url);
console.log('API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nhưng nơi nó gọi chỉ là mock-api.mjs.');
const soNgoai = new URL('tmp-so-ngoai-02.json', T).pathname; fs.rmSync(soNgoai, { force: true });
const mock = taoMock(19900); await mock.mo();
const watchdog = setTimeout(() =&gt; { console.error('quá giờ'); process.exit(2); }, 15000); watchdog.unref();
try {
  const c = tao({ base: 'http://127.0.0.1:19900', ns: 'labflow', soNgoai });
  const trangThai = (ten) =&gt; {
    const l = mock.kho.phonglabs.get(ten); const cm = mock.kho.configmaps.get(&#96;phong-&#36;{ten}&#96;);
    console.log(&#96;   → PhongLab &#36;{ten}: generation=&#36;{l?.metadata.generation} finalizers=&#36;{JSON.stringify(l?.metadata.finalizers ?? [])} status.phase=&#36;{l?.status?.phase} observedGeneration=&#36;{l?.status?.observedGeneration}&#96;);
    console.log(&#96;   → ConfigMap phong-&#36;{ten}: &#36;{cm ? JSON.stringify(cm.data) : '(không có)'}&#96;);
  };
  console.log('&#92;n▶ bạn: kubectl apply -f phong-p201.yaml');
  const p201 = yaml.load(fs.readFileSync(new URL('phong-p201.yaml', T), 'utf8'));
  mock.ap(p201);
  await c.motVong(); trangThai('p201');
  console.log('&#92;n▶ không ai làm gì thêm');
  await c.motVong();
  console.log('&#92;n▶ ai đó sửa tay ConfigMap: soMay=999');
  mock.suaCM('phong-p201', { soMay: '999' });
  await c.motVong(); trangThai('p201');
  console.log('&#92;n▶ bạn: đặt baoTri=true (spec đổi → generation tăng)');
  mock.suaSpec('p201', { baoTri: true });
  await c.motVong(); trangThai('p201');
  console.log('&#92;n▶ bạn: apply thêm phòng p202; đúng lúc controller đặt finalizer thì có người khác ghi vào p202 (mô phỏng 409)');
  mock.ap({ ...p201, metadata: { name: 'p202' }, spec: { ...p201.spec, toa: 'B', sucChua: 30, soMay: 28 } });
  mock.co.xungDotLanSau = true;
  await c.motVong();
  await c.motVong(); trangThai('p202');
  console.log('&#92;n▶ bạn: kubectl delete phonglab p201');
  mock.xoa('p201');
  console.log(&#96;   → p201 còn trong kho: &#36;{mock.kho.phonglabs.has('p201')} (có deletionTimestamp: &#36;{Boolean(mock.kho.phonglabs.get('p201').metadata.deletionTimestamp)})&#96;);
  await c.motVong();
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}, ConfigMap phong-p201 còn: &#36;{mock.kho.configmaps.has('phong-p201')} (dọn theo ownerReferences)&#96;);
  console.log(&#96;   → sổ ngoài: &#36;{fs.readFileSync(soNgoai, 'utf8').replace(/&#92;s+/g, ' ')}&#96;);
  fs.writeFileSync(new URL('calls.json', T), JSON.stringify([...new Map(mock.calls.map((x) =&gt; [&#96;&#36;{x.verb} &#36;{x.resource}&#96;, { verb: x.verb, resource: x.resource }])).values()], null, 1));
  console.log(&#96;&#92;nsố lệnh gọi API của controller: &#36;{mock.calls.length}&#96;);
} finally { clearTimeout(watchdog); await mock.dong(); fs.rmSync(soNgoai, { force: true }); }</code></pre>
<p><code>03-controller-chet.mjs</code>:</p>
<pre><code class="language-javascript">// Xoá một PhongLab khi KHÔNG có controller chạy: finalizer giữ đối tượng ở trạng thái Terminating.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { tao } from './controller.mjs';
import { taoMock, mergePatch } from './mock-api.mjs';

const T = new URL('.', import.meta.url);
console.log('API GIẢ (không phải Kubernetes thật): controller.mjs là mã thật, nơi nó gọi là mock-api.mjs.');
const soNgoai = new URL('tmp-so-ngoai-03.json', T).pathname; fs.rmSync(soNgoai, { force: true });
const mock = taoMock(19901); await mock.mo();
const watchdog = setTimeout(() =&gt; { console.error('quá giờ'); process.exit(2); }, 15000); watchdog.unref();
try {
  const c = tao({ base: 'http://127.0.0.1:19901', ns: 'labflow', soNgoai });
  mock.ap(yaml.load(fs.readFileSync(new URL('phong-p201.yaml', T), 'utf8')));
  console.log('&#92;n▶ controller chạy một vòng (tạo finalizer, ConfigMap, sổ ngoài)');
  await c.motVong();
  console.log('&#92;n▶ controller bị tắt (Pod operator chết). Bạn: kubectl delete phonglab p201');
  mock.xoa('p201');
  const l = mock.kho.phonglabs.get('p201');
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}, deletionTimestamp: &#36;{Boolean(l.metadata.deletionTimestamp)}, finalizers: &#36;{JSON.stringify(l.metadata.finalizers)}&#96;);
  console.log('   → (không ai chạy vòng nào: đối tượng đứng ở "Terminating" mãi)');
  console.log('&#92;n▶ cách 1 — bật lại controller:');
  await c.motVong();
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}; sổ ngoài: &#36;{fs.readFileSync(soNgoai, 'utf8').replace(/&#92;s+/g, ' ')}&#96;);

  console.log('&#92;n▶ làm lại từ đầu, lần này cách 2 — gỡ finalizer bằng tay (kubectl patch … finalizers null) khi controller vẫn tắt');
  mock.ap(yaml.load(fs.readFileSync(new URL('phong-p201.yaml', T), 'utf8')));
  await c.motVong();
  mock.xoa('p201');
  const l2 = mock.kho.phonglabs.get('p201');
  const mergePatchTay = mergePatch(l2, { metadata: { finalizers: null } });
  Object.assign(l2, mergePatchTay);
  if (!(l2.metadata.finalizers ?? []).length) { mock.kho.phonglabs.delete('p201'); }
  console.log(&#96;   → p201 còn: &#36;{mock.kho.phonglabs.has('p201')}; sổ ngoài: &#36;{fs.readFileSync(soNgoai, 'utf8').replace(/&#92;s+/g, ' ')}&#96;);
  console.log('   → đối tượng biến mất, nhưng dòng p201 trong sổ ngoài vẫn còn: rác mồ côi mà không ai dọn');
} finally { clearTimeout(watchdog); await mock.dong(); fs.rmSync(soNgoai, { force: true }); }</code></pre>
<p><code>04-lui-lai.mjs</code>:</p>
<pre><code class="language-javascript">// Khi đối soát thất bại, đừng thử lại ngay: lùi dần theo cấp số nhân. Số liệu là THAM SỐ MINH HOẠ, không phải mặc định của framework nào.
console.log('MÔ PHỎNG (không phải Kubernetes thật) — minh hoạ mẫu "trả lỗi thì hàng đợi xếp lại sau một khoảng tăng dần" (controller-runtime mặc định có bộ lùi theo cấp số nhân cho từng đối tượng; con số ở đây do bài chọn)');
const CO_SO = 1, TRAN = 60; // giây
let lan = 0, t = 0;
const hongToi = 6; // hệ thống ngoài hỏng 6 lần đầu
console.log(&#96;tham số: cơ sở &#36;{CO_SO}s, gấp đôi mỗi lần lỗi, trần &#36;{TRAN}s; hệ thống ngoài hỏng &#36;{hongToi} lần đầu&#96;);
for (;;) {
  lan++;
  const ok = lan &gt; hongToi;
  if (ok) { console.log(&#96;t=&#36;{String(t).padStart(3)}s  lần &#36;{lan}: THÀNH CÔNG → xoá bộ đếm lỗi&#96;); break; }
  const cho = Math.min(CO_SO * 2 ** (lan - 1), TRAN);
  console.log(&#96;t=&#36;{String(t).padStart(3)}s  lần &#36;{lan}: lỗi → thử lại sau &#36;{cho}s&#96;);
  t += cho;
}
const lanTrong30s = (() =&gt; { let n = 0, tt = 0, l = 0; while (tt &lt; 30 &amp;&amp; l &lt; hongToi) { n++; tt += Math.min(CO_SO * 2 ** l, TRAN); l++; } return n; })();
console.log(&#96;&#92;nđối chiếu: nếu thử lại mỗi 10 ms không lùi, trong 30 giây hệ thống ngoài đang hỏng sẽ nhận khoảng &#36;{Math.ceil(30 / 0.01)} lời gọi; có lùi thì trong 30 giây đầu chỉ nhận &#36;{lanTrong30s}.&#96;);</code></pre>
<p><code>05-kiem-rbac.mjs</code> (đọc <code>calls.json</code> do chương trình 02 ghi, nên chạy 02 trước):</p>
<pre><code class="language-javascript">// Kiểm "quyền tối thiểu": mọi lời gọi API mà controller thực sự đã làm (calls.json, ghi bởi 02) có được rbac-operator.yaml cho phép không?
import fs from 'node:fs';
import yaml from 'js-yaml';
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (quyền chỉ CỘNG DỒN, khớp apiGroups + resources + verbs; không có luật "cấm")');
const T = new URL('.', import.meta.url);
const calls = JSON.parse(fs.readFileSync(new URL('calls.json', T), 'utf8'));
const role = yaml.loadAll(fs.readFileSync(new URL('rbac-operator.yaml', T), 'utf8')).find((d) =&gt; d.kind === 'Role');
const nhom = (r) =&gt; (r.startsWith('phonglabs') ? 'labflow.example.com' : '');
const duoc = (rules, c) =&gt; rules.some((r) =&gt; r.apiGroups.includes(nhom(c.resource)) &amp;&amp; r.resources.includes(c.resource) &amp;&amp; r.verbs.includes(c.verb));
function kiem(ten, rules) {
  console.log(&#96;&#92;n&#36;{ten}&#96;);
  let thieu = 0;
  for (const c of calls) { const ok = duoc(rules, c); if (!ok) thieu++; console.log(&#96;  &#36;{ok ? 'cho phép' : 'TỪ CHỐI '}  &#36;{c.verb.padEnd(6)} &#36;{c.resource}&#96;); }
  console.log(&#96;  → &#36;{thieu === 0 ? 'đủ quyền' : &#96;thiếu &#36;{thieu} quyền: controller sẽ nhận 403 Forbidden ở dòng bị từ chối&#96;}&#96;);
}
kiem('Role trong rbac-operator.yaml:', role.rules);
kiem('Cùng Role nhưng bỏ luật phonglabs/status:', role.rules.filter((r) =&gt; !r.resources.includes('phonglabs/status')));
const du = role.rules.flatMap((r) =&gt; r.resources.flatMap((x) =&gt; r.verbs.map((v) =&gt; ({ verb: v, resource: x }))));
const khongDung = du.filter((q) =&gt; !calls.some((c) =&gt; c.verb === q.verb &amp;&amp; c.resource === q.resource));
console.log(&#96;&#92;nquyền đã cấp mà bản demo không dùng: &#36;{khongDung.map((q) =&gt; &#96;&#36;{q.verb} &#36;{q.resource}&#96;).join(', ')}&#96;);</code></pre>
<p><code>06-thu-tu-khoa.mjs</code> (so chuỗi JSON với so từng khoá):</p>
<pre><code class="language-javascript">// So sánh data ConfigMap: chuỗi JSON (SAI khi thứ tự khoá khác) và so theo từng khoá (ĐÚNG). Không cần mạng.
// Hai bên mô phỏng điều có thật: ta tính data theo thứ tự toa, sucChua, soMay...; API server trả về theo thứ tự đã sắp (a-z).
const mong = { toa: 'A', sucChua: '40', soMay: '36', gio: '07:00-21:00', trangThai: 'mo' };
const apiTra = Object.fromEntries(Object.entries(mong).sort(([a], [b]) =&gt; (a &lt; b ? -1 : 1)));
console.log('ta tính ra :', JSON.stringify(mong));
console.log('API trả về :', JSON.stringify(apiTra), '(cùng nội dung, khác thứ tự)');
const lechChuoi = JSON.stringify(apiTra) !== JSON.stringify(mong);
const lechKhoa = Object.keys(mong).some((k) =&gt; apiTra[k] !== mong[k]);
console.log(&#96;so chuỗi JSON  → lệch? &#36;{lechChuoi}  ← cách SAI: mỗi vòng 5 giây sẽ in "lệch, sửa lại" và PATCH mãi&#96;);
console.log(&#96;so từng khoá   → lệch? &#36;{lechKhoa}  ← cách của controller.mjs&#96;);</code></pre>
<p>Kiểm các tệp YAML đọc được (chương trình <code>00-doc-yaml.mjs</code> nằm cùng thư mục, in <code>kind</code> và tên từng tài liệu):</p>
<pre><code class="language-bash">node chay/k8s-12-2-operator/00-doc-yaml.mjs</code></pre>
<div class="out">crd-phonglab.yaml      CustomResourceDefinition phonglabs.labflow.example.com
phong-p201.yaml        PhongLab                 p201
rbac-operator.yaml     ServiceAccount           phonglab-operator
rbac-operator.yaml     Role                     phonglab-operator
rbac-operator.yaml     RoleBinding              phonglab-operator</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/k8s-12-2-operator/02-chay-controller.mjs</code>. Trong <code>controller.mjs</code>, thêm khoá <code>tang: 'T2'</code> vào đối tượng <code>data</code> của hàm <code>mongMuonCM</code>. Chạy lại: ConfigMap có khoá mới không? Vì sao các vòng sau không báo “lệch”?</li>
<li>Thêm dòng <code>  baoTri: true</code> (thụt hai khoảng trắng, dưới <code>spec:</code>) vào <code>phong-p201.yaml</code> và chạy lại 02. Vòng 1 ghi <code>status.phase</code> là gì, và <code>trangThai</code> trong ConfigMap là gì?</li>
<li>Trong <code>rbac-operator.yaml</code>, bỏ <code>create</code> ra khỏi luật của <code>configmaps</code>. Chạy lại <code>05-kiem-rbac.mjs</code>: dòng nào bị TỪ CHỐI? Operator thật sẽ có triệu chứng gì trong log?</li>
<li>Trong <code>03-controller-chet.mjs</code>, ở đoạn “cách 2”, thêm hai dòng ghi tệp <code>soNgoai</code> thành <code>{}</code> (dùng <code>fs.writeFileSync</code>) trước khi gỡ finalizer bằng tay. Dòng cuối của output cho thấy gì? Vì sao đây mới là cách “gỡ tay đúng”?</li>
<li>(Có cụm kind) làm mục 9, gồm bước 9 (<code>kubectl auth can-i … --as=…</code> để kiểm Role) và bước 10. Ghi lại <code>generation</code> và <code>observedGeneration</code> trước và sau khi đổi <code>baoTri</code>, rồi chạy <code>kubectl wait --for=condition=Ready phonglab/p201 -n labflow</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được từng thay đổi bằng một dòng trong output 02/03/05, và ở bước 1 thấy khoá <code>tang</code> xuất hiện trong dòng dữ liệu ConfigMap ở vòng 1 rồi các vòng sau chỉ báo “ConfigMap đã đúng”. (Output sẽ khác bản trong bài, vì bạn đã đổi mã.)</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller (bộ điều khiển)</span><span class="v">Vòng lặp kéo trạng thái thực tế về gần trạng thái mong muốn.</span></div>
<div class="kv"><span class="k">Operator (người vận hành bằng phần mềm)</span><span class="v">Controller + CRD mang kiến thức vận hành một ứng dụng.</span></div>
<div class="kv"><span class="k">Reconcile (đối soát)</span><span class="v">Một lần đọc–so–sửa cho một đối tượng.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại không đổi kết quả)</span><span class="v">Chạy một lần hay mười lần cũng cho cùng trạng thái cuối.</span></div>
<div class="kv"><span class="k">Informer (bộ theo dõi có bộ nhớ đệm)</span><span class="v">Thành phần giữ bản sao cục bộ của đối tượng, đồng bộ bằng list + watch.</span></div>
<div class="kv"><span class="k">observedGeneration (đời spec đã xử lý)</span><span class="v">Số đời spec mà controller đã xử lý, so với metadata.generation.</span></div>
<div class="kv"><span class="k">ownerReference (tham chiếu chủ sở hữu)</span><span class="v">Ghi đối tượng con thuộc về chủ nào; garbage collector dùng để dọn con.</span></div>
<div class="kv"><span class="k">Finalizer (chốt chặn xoá)</span><span class="v">Khoá trong metadata.finalizers giữ đối tượng ở trạng thái đang xoá tới khi controller dọn xong.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Controller là vòng lặp “đọc spec, nhìn thực tế, kéo gần lại, ghi status”; operator là controller cho một CRD mang kiến thức vận hành.</li>
<li>Viết theo <em>trạng thái</em>, không theo <em>sự kiện</em>: hàm đối soát nhận tên đối tượng, tự đọc lại, chỉ sửa chỗ lệch (so từng khoá, đừng so chuỗi JSON), chạy lại bao nhiêu lần cũng được.</li>
<li>Status có <code>observedGeneration</code> và <code>conditions</code>; đừng để “Ready” nói nhiều hơn điều bạn đã kiểm.</li>
<li>OwnerReference để garbage collector dọn đối tượng con trong cụm; finalizer để dọn thứ ngoài cụm, và đặt ngay lần đối soát đầu tiên.</li>
<li>Chạy nhiều bản thì cần leader election; ServiceAccount của operator chỉ nên có đúng quyền nó dùng, kể cả quyền riêng cho <code>/status</code> và <code>/finalizers</code>; hãy kiểm bằng <code>kubectl auth can-i --as</code>.</li>
<li>Framework (Kubebuilder, Operator SDK, Kopf) lo hạ tầng; chấm điểm operator có sẵn trước khi cài, và nhớ rằng một VPS với Compose thường chưa cần operator nào.</li>
</ul>
📌 Đọc thêm:
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Operator pattern</span><span class="lc-sub">Trang chính thức: operator là gì, ví dụ SampleDB, danh sách công cụ viết operator.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Controllers</span><span class="lc-sub">Bộ điều nhiệt, mong muốn so với hiện tại, controller có sẵn và controller bên ngoài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Finalizers</span><span class="lc-sub">deletionTimestamp, mã 202, vì sao đừng gỡ finalizer bằng tay.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Owners and Dependents</span><span class="lc-sub">ownerReferences, blockOwnerDeletion, xoá foreground và orphan.</span></span>
</a>
<a class="link-card" href="https://book.kubebuilder.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">The Kubebuilder Book</span><span class="lc-sub">Quick start và hướng dẫn controller CronJob từng bước bằng Go.</span></span>
</a>
<a class="link-card" href="https://sdk.operatorframework.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Operator SDK</span><span class="lc-sub">Operator Framework: viết operator bằng Go, Ansible hoặc Helm, và thang mức khả năng.</span></span>
</a>
<a class="link-card" href="https://kopf.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Kopf — Kubernetes Operator Pythonic Framework</span><span class="lc-sub">Handler create/update/delete bằng decorator Python.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật để học cách phòng, đọc trước khi tin một add-on.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Service mesh: mTLS, retries, traffic splitting and observability with Istio or Linkerd|||12.3 — Service mesh: mTLS, thử lại, chia lưu lượng và quan sát với Istio hoặc Linkerd",
      slug: "k8s-12-3-service-mesh",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu service mesh làm và không làm gì, sidecar so với ambient, mTLS và phân quyền theo danh tính, thử lại, chia 90/10 bằng Istio, Linkerd hoặc Gateway API, chạy thật mô phỏng trên máy và biết khi nào một VPS vẫn đủ.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.3 — Service mesh: mTLS, retries, traffic splitting, observability|||12.3 — Service mesh: mTLS, thử lại, chia lưu lượng, quan sát (Istio, Linkerd)
      content: `${SL('k8s-12-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Service mesh</span>
<h2>A service mesh is a private "driver" standing beside every service: it encrypts, retries, splits traffic and measures for you — and in return you operate one more system</h2>
<p class="lead">LabFlow's Node services call each other across the cluster network. Who guarantees that those calls are encrypted, and that only the right service may make them? Who retries when a Pod blinks, and who sends 10% of customers to the new version? After this lesson you can explain what a service mesh does and does NOT do, tell the sidecar model from the ambient (sidecar-less) model, read and write Istio and Linkerd configuration for mTLS, retries and 90/10 splits, and decide when a single VPS with nginx is still enough.</p>
<p>This lesson sits in the extension chapter, after the capstone, and builds on <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Services</a>, the <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>. You need Node 22 or newer; every program here runs <em>without a cluster</em> and needs no packages beyond the js-yaml that ships with the lab. The parts that need a real cluster (section 9) use the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Outputs were measured on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ wherever time or random numbers are involved.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">Networking for Developers 6.3 — Certificates, chains of trust and CAs</a>: a certificate binds an identity to a public key, and a CA (certificate authority) signs it so the other side can trust it. And in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — Retries, backoff and timeouts</a>: retrying is safe only when repeating the operation does no harm (idempotent). These two ideas underpin this lesson: mTLS is a certificate at BOTH ends, and mesh-level retries commit exactly the mistake API 5.2 warns about if you switch them on blindly.</p></div>

<h3>1. The problem: every service doing everything itself repeats work</h3>
<p><strong>Analogy:</strong> a restaurant chain. Each kitchen team (Pod) must call other teams for ingredients. If each cook handles it alone, everyone has to check delivery IDs, log calls and decide how many times to call back — each in their own way, and each branch wrong in a different spot. A <strong>service mesh</strong> is like hiring a <em>personal courier</em> who stands right beside every kitchen: every call in and out goes through the courier. The courier checks IDs, calls again when the line blips, splits orders to a new kitchen at the ratio you set, and logs every call. The cook (your Node code) changes not one line.</p>
<p>In LabFlow, say <code>web</code> calls <code>labflow-api</code>, and <code>labflow-api</code> calls <code>worker</code> and PostgreSQL. Traffic <em>inside</em> the cluster between services is called <strong>east-west</strong>; traffic from users into the cluster is <strong>north-south</strong> — Ingress and the Gateway API in chapter 3 handle that. The mesh handles east-west. Without a mesh you write, inside each Node service: two-way TLS handshakes, retries with backoff, timeouts, success/error counters. Three services, three times; add a Spring Boot service and you write it a fourth time in another language.</p>
<p>A mesh has two parts. The <strong>data plane</strong> is the set of <strong>proxies</strong> (relay stations) sitting on the path of each call — they actually move the bytes. The <strong>control plane</strong> is the central program: it issues certificates, receives the configuration you write (YAML) and pushes it down to the proxies. In Istio the control plane is a program called <code>istiod</code> and the proxy is based on Envoy. Linkerd has its own control plane and its own lightweight proxy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · you write</span><span class="lz-t">YAML (reviewed in Git)</span><span class="lz-d">PeerAuthentication, VirtualService, HTTPRoute… — configuration is a cluster object like a Deployment.</span></div>
<div class="lz-step"><span class="lz-k">2 · control plane</span><span class="lz-t">translates and pushes</span><span class="lz-d">Reads the objects from the API server, issues short-lived certificates to each workload, sends rules to the proxies.</span></div>
<div class="lz-step"><span class="lz-k">3 · data plane</span><span class="lz-t">a proxy beside each service</span><span class="lz-d">Intercepts calls in and out: encrypts, checks identity, splits ratios, retries, measures time.</span></div>
<div class="lz-step"><span class="lz-k">4 · your code</span><span class="lz-t">still calls http://labflow-api:3000</span><span class="lz-d">Unaware of the proxy. This is both its strength and the source of the traps below.</span></div>
</div>
<p>The two most used meshes are <strong>Istio</strong> and <strong>Linkerd</strong>; both have "graduated" in the CNCF — Linkerd on 28 July 2021, Istio on 12 July 2023 (per the CNCF project pages). This lesson teaches the shared ideas and puts Istio configuration beside Linkerd configuration so you see one idea written two ways.</p>

<h3>2. Sidecar or ambient: where the proxy lives</h3>
<p>A <strong>sidecar</strong> (the extra seat bolted to the side of a motorbike) is the classic way: the proxy runs as a container <em>inside the same Pod</em> as the application. Your one-container Pod becomes two. An injector adds the proxy container when the Pod is created: in Istio you label the namespace (<code>istio-injection=enabled</code>), in Linkerd you set the annotation <code>linkerd.io/inject: enabled</code> on the namespace or workload. Remember: Pods that are already running are <strong>not</strong> injected automatically — they must be rolled out again (the Linkerd docs say so explicitly; Istio is the same because injection happens at Pod creation).</p>
<p><strong>Ambient</strong> (sidecar-less) is Istio's way to avoid putting a proxy in every Pod. According to Istio's ambient documentation it has two layers: <strong>ztunnel</strong> is a proxy running on <em>each node</em> handling layer 4 (connections): mTLS, authentication, "who may connect to whom" authorization, traffic metrics; the <strong>waypoint proxy</strong> is an Envoy running <em>outside</em> the application Pods, created only for the namespaces/services that need layer 7 features (HTTP: ratio splits, retries by status code, path-based rules). ztunnels talk to each other over <strong>HBONE</strong> — the docs describe it as a tunnelling protocol based on HTTP CONNECT. To use ambient you label the namespace <code>istio.io/dataplane-mode=ambient</code>; no Pod restart is needed. <strong>A note on how rules are written:</strong> the 90/10 split with a VirtualService in section 5 (<code>istio-canary.yaml</code>) illustrates <em>sidecar</em> mode. In ambient, L7 routes are written as a Gateway API <strong>HTTPRoute attached to a Service</strong> and need a waypoint; per Istio's ambient L7 page, VirtualService in this mode is only Alpha and should not be mixed with Gateway API configuration. Check the Istio page for the version you use.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">sidecar</span><span class="lz-v">Every Pod has its own proxy. L4 + L7 features always available, isolated per Pod. In return: a container added to EVERY Pod, and a rollout is needed to enable or upgrade the proxy.</span></div>
<div class="lz-layer"><span class="lz-k">ambient · L4 layer</span><span class="lz-v">A ztunnel per node: mTLS and identity-based authorization for every Pod in the labelled namespace. Application Pods are untouched.</span></div>
<div class="lz-layer"><span class="lz-k">ambient · L7 layer</span><span class="lz-v">A waypoint added when needed: 90/10 splits, retries, HTTP rules. Namespaces that do not need it do not pay for it.</span></div>
<div class="lz-layer"><span class="lz-k">Linkerd</span><span class="lz-v">Linkerd uses sidecars (its own proxy, injected into each Pod); according to the current documentation it has no ambient mode like Istio's — see Linkerd's <a href="https://linkerd.io/2/features/proxy-injection/" target="_blank" rel="noopener">Proxy injection</a> page.</span></div>
</div>
<p>A count shows the difference in <em>how many proxies you operate</em>. The assumptions are printed in the output (3 nodes, 20 Pods per node, one namespace needing L7) — edit the numbers in the file and rerun:</p>
<pre><code class="language-javascript">// 06 — PHÉP ĐẾM (không phải đo): có bao nhiêu proxy phải chạy? Giả định ghi rõ ngay dưới; bạn đổi số rồi chạy lại.
const [nodes, podsMoiNode, nsDungL7] = [3, 20, 1];
const pods = nodes * podsMoiNode;
console.log(&#96;giả định: &#36;{nodes} node, &#36;{podsMoiNode} pod ứng dụng mỗi node (&#36;{pods} pod), &#36;{nsDungL7} namespace cần tính năng L7&#96;);
console.log(&#96;sidecar : mỗi pod một proxy                -&gt; &#36;{pods} proxy&#96;);
console.log(&#96;ambient : mỗi node một ztunnel             -&gt; &#36;{nodes} ztunnel&#96;);
console.log(&#96;          + mỗi namespace cần L7 một waypoint -&gt; &#36;{nsDungL7} waypoint (nhóm pod, không phải một pod mỗi pod)&#96;);
console.log(&#96;tổng ambient (tối thiểu) = &#36;{nodes + nsDungL7} thành phần proxy so với &#36;{pods}&#96;);</code></pre>
<div class="out">giả định: 3 node, 20 pod ứng dụng mỗi node (60 pod), 1 namespace cần tính năng L7
sidecar : mỗi pod một proxy                -&gt; 60 proxy
ambient : mỗi node một ztunnel             -&gt; 3 ztunnel
          + mỗi namespace cần L7 một waypoint -&gt; 1 waypoint (nhóm pod, không phải một pod mỗi pod)
tổng ambient (tối thiểu) = 4 thành phần proxy so với 60</div>
<p>This is a <em>count</em>, not a RAM or latency measurement. It only says: sidecars scale with the number of Pods, ambient scales with nodes plus the number of groups needing L7. Real latency and memory depend on the version — lesson 12.4 discusses whether it is worth it. Kubernetes also makes sidecars neater: native sidecars (an init container with <code>restartPolicy: Always</code>) are stable since 1.33, so the proxy starts before and stops after the application. According to the Linkerd docs, its proxy uses this mechanism from 2.20.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — labelling for injection and assuming every Pod is now protected.</strong> Pods that were already running still have no proxy, so calls to and from them go direct, without mTLS. Avoid: after labelling or annotating, run <code>kubectl rollout restart deployment -n labflow-mesh</code>, then check that the READY column of the Pod shows 2/2 (application + proxy).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — proxy and application start and stop out of step (LabFlow's <code>worker</code> Pod and <code>cron</code> CronJob hit both).</strong> (a) The application may start before the proxy is ready, so for the first few seconds every outgoing call (to the api, to PostgreSQL) fails and <code>worker</code> crashes and restarts. (b) For a Job/CronJob, the application container finishes but the sidecar proxy keeps running forever, so the Pod is stuck in <code>Running</code>/NotReady and the Job never completes. Avoid: use <strong>native sidecars</strong> (the proxy is an init container with <code>restartPolicy: Always</code>) — the proxy starts first, and a Job's Pod is allowed to finish even while the proxy still runs (on by default in Linkerd since 2.20; Istio has the <code>ENABLE_NATIVE_SIDECARS</code> option in its native-sidecars blog post — check it for your version). Without native sidecars: Istio offers <code>holdApplicationUntilProxyStarts</code> (via the <code>proxy.istio.io/config</code> annotation) and Linkerd the annotation <code>config.linkerd.io/proxy-await: enabled</code>, both making the application wait for the proxy; for Jobs, shut the proxy down when the work is done or do not inject a sidecar into the Job (<code>linkerd.io/inject: disabled</code> in Linkerd; in Istio the label <code>sidecar.istio.io/inject: "false"</code> on the Job's Pod template).</p></div>

<h3>3. Automatic mTLS: every workload has an identity</h3>
<p>Plain TLS (like the HTTPS you used with nginx) only proves who the <em>server</em> is; the client walks in anonymous. <strong>mTLS</strong> (mutual TLS) makes <em>both ends</em> present a certificate, so each side knows who the other is. The hard part of mTLS when you do it yourself is not the algorithm but the operations: issuing a certificate to every new Pod, renewing before expiry, distributing the root CA. A mesh automates this: the control plane acts as an internal CA; each workload receives a certificate tied to the Pod's <strong>ServiceAccount</strong>. Linkerd states that certificates expire after 24 hours and rotate automatically; Istio uses SPIFFE-style identities such as <code>spiffe://cluster.local/ns/labflow-mesh/sa/web</code> — namespace and ServiceAccount name sit right in the certificate.</p>
<p>To SEE this, program 03 builds a small CA with <code>openssl</code>, issues three certificates carrying an identity in the <code>subjectAltName</code> field, then runs a real <code>node:tls</code> server that requires a client certificate. This is <strong>a real run</strong>, but it is plain Node TLS, <em>not</em> Istio or Linkerd:</p>
<pre><code class="language-javascript">const server = tls.createServer({ key: rd('server.key'), cert: rd('server.crt'), ca: rd('ca-cum.crt'), requestCert: true, rejectUnauthorized: true }, (s) =&gt; {
  const san = s.getPeerCertificate().subjectaltname ?? '';
  const id = (san.match(/URI:([^,]+)/) ?? [])[1];
  s.once('data', (d) =&gt; {
    const method = d.toString().split(' ')[0];
    const ok = (CHO[id] ?? []).includes(method);
    s.end(&#96;&#36;{ok ? 200 : 403} danh-tinh=&#36;{id} &#36;{method}&#96;);
  });
});
server.on('tlsClientError', (e) =&gt; console.log(&#96;  [server] bắt tay hỏng: &#36;{e.code ?? e.message}&#96;));</code></pre>
<div class="out">Máy chủ TLS thật trên 127.0.0.1:19900, bắt buộc chứng chỉ client (requestCert + rejectUnauthorized)
Danh tính trong chứng chỉ web: URI:spiffe://cluster.local/ns/labflow-mesh/sa/web, DNS:localhost
web, GET                           -&gt; 200 danh-tinh=spiffe://cluster.local/ns/labflow-mesh/sa/web GET
web, DELETE                        -&gt; 403 danh-tinh=spiffe://cluster.local/ns/labflow-mesh/sa/web DELETE
cron (CA đúng, danh tính khác), GET -&gt; 403 danh-tinh=spiffe://cluster.local/ns/labflow-mesh/sa/cron GET
  [server] bắt tay hỏng: ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE
không có chứng chỉ client          -&gt; LỖI ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED
  [server] bắt tay hỏng: ECONNRESET
chứng chỉ do CA lạ cấp             -&gt; (không có phản hồi)</div>
<p>Read it line by line. <code>web</code> with a certificate from the cluster CA: through, and the server learns the identity <em>from the certificate</em>, not from what the client claims. Try <code>DELETE</code>: the handshake succeeds but the <strong>application's rule</strong> returns 403 — mTLS tells you "who you are", it does not decide "what you may do". <code>cron</code> has a valid certificate but a different identity: it gets through the door, then 403. No certificate, or a certificate from a stranger CA: cut off at the handshake, the request never reaches HTTP. A mesh does exactly this chain, except that the proxy does it for you and certificates are issued and renewed automatically.</p>
<p>In Istio these are two objects. <strong>PeerAuthentication</strong> decides whether mTLS is <em>required</em>: mode <code>PERMISSIVE</code> accepts both plaintext and mTLS, <code>STRICT</code> accepts only mTLS; per the docs, setting nothing (UNSET, no parent level) behaves like PERMISSIVE. <strong>AuthorizationPolicy</strong> decides <em>who may do what</em>, based on the identity from the certificate (<code>principals</code>) and the operation (<code>methods</code>):</p>
<pre><code class="language-yaml">apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: labflow-mesh
spec:
  mtls:
    mode: STRICT
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: api-chi-cho-web
  namespace: labflow-mesh
spec:
  selector:
    matchLabels:
      app: labflow-api
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/labflow-mesh/sa/web"]
      to:
        - operation:
            methods: ["GET", "POST"]</code></pre>
<p>Program 02 is a <strong>simulation</strong> that reads that very YAML and applies the rules: mTLS required under STRICT; once an ALLOW policy applies to the workload, a request must match a rule to pass. It ignores Envoy, real certificates, precedence between mesh/namespace/workload levels and DENY policies.</p>
<pre><code class="language-javascript">function quyetDinh(mode, req, coPolicy) {
  // 1) authenticate the connection (PeerAuthentication)
  if (mode === 'STRICT' &amp;&amp; !req.mtls) return 'TỪ CHỐI: kết nối không phải mTLS (STRICT)';
  // 2) authorize (AuthorizationPolicy, action ALLOW: once an ALLOW policy applies, a rule must match)
  if (!coPolicy) return 'CHO QUA (không có AuthorizationPolicy nào)';
  const khop = ap.spec.rules.some((r) =&gt;
    r.from.some((f) =&gt; f.source.principals.includes(req.principal ?? '')) &amp;&amp;
    r.to.some((t) =&gt; t.operation.methods.includes(req.method)));
  return khop ? 'CHO QUA' : 'TỪ CHỐI 403: không luật ALLOW nào khớp';
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Istio thật) — quy tắc theo istio.io/latest/docs/reference/config/security/peer_authentication/ và .../authorization-policy/
Bỏ qua: chứng chỉ thật, Envoy, thứ tự ưu tiên workload/namespace/mesh, policy DENY/CUSTOM.

mode = PERMISSIVE, KHÔNG có AuthorizationPolicy 
  web (đã mesh, sa web) GET            -&gt; CHO QUA (không có AuthorizationPolicy nào)
  web (đã mesh, sa web) DELETE         -&gt; CHO QUA (không có AuthorizationPolicy nào)
  cron (đã mesh, sa cron) GET          -&gt; CHO QUA (không có AuthorizationPolicy nào)
  pod không mesh, curl thường GET      -&gt; CHO QUA (không có AuthorizationPolicy nào)

mode = STRICT, KHÔNG có AuthorizationPolicy (mode đọc từ istio-mtls.yaml)
  web (đã mesh, sa web) GET            -&gt; CHO QUA (không có AuthorizationPolicy nào)
  web (đã mesh, sa web) DELETE         -&gt; CHO QUA (không có AuthorizationPolicy nào)
  cron (đã mesh, sa cron) GET          -&gt; CHO QUA (không có AuthorizationPolicy nào)
  pod không mesh, curl thường GET      -&gt; TỪ CHỐI: kết nối không phải mTLS (STRICT)

mode = STRICT, CÓ AuthorizationPolicy (mode đọc từ istio-mtls.yaml)
  web (đã mesh, sa web) GET            -&gt; CHO QUA
  web (đã mesh, sa web) DELETE         -&gt; TỪ CHỐI 403: không luật ALLOW nào khớp
  cron (đã mesh, sa cron) GET          -&gt; TỪ CHỐI 403: không luật ALLOW nào khớp
  pod không mesh, curl thường GET      -&gt; TỪ CHỐI: kết nối không phải mTLS (STRICT)</div>
<p>Compare the three blocks. Block 1 (PERMISSIVE, no policy) is the default state right after install: every call passes, including plaintext from Pods outside the mesh — mTLS "available but not enforced". Block 2 (STRICT) blocks plaintext, but <code>cron</code> can still call because no authorization policy exists. Only block 3 matches "only <code>web</code> may GET/POST into the api". The real rollout path: enable the mesh in PERMISSIVE, confirm every caller already has a proxy, only then switch to STRICT.</p>
<p>Linkerd is terser: mTLS is on by default for TCP traffic between meshed Pods with no object needed; its docs also say calls from/to unmeshed Pods (e.g. health checks) get no mTLS, and plaintext from unmeshed sources is accepted by default — to refuse it you need an authorization policy.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "mTLS is on" and assuming services are authorized.</strong> mTLS only proves identity. A hijacked Pod in the same namespace still holds a valid certificate and can call any service unless you write an AuthorizationPolicy (or Linkerd's authorization policy). Avoid: treat mTLS as layer 1 and add "deny by default, open exactly the identities needed" rules, as you did with NetworkPolicy in lesson 8.2.</p></div>

<h3>4. Retries and timeouts: useful, and dangerous when multiplied</h3>
<p>In Istio, retries and timeouts live in a <strong>VirtualService</strong> (a routing rule for a host). The fields used below, per the docs: <code>attempts</code> is the number of <em>re</em>tries (total tries = 1 + attempts), <code>perTryTimeout</code> is the deadline per try, <code>retryOn</code> lists the conditions that trigger a retry, <code>timeout</code> is the deadline of the whole request. Linkerd sets them through the annotations <code>retry.linkerd.io/http</code> and <code>timeout.linkerd.io/request</code> on an HTTPRoute or Service (see the Linkerd file in section 5); the Linkerd docs advise enabling retries only for idempotent operations.</p>
<p><strong>Istio retries even when you write no <code>retries</code> at all.</strong> According to Istio's traffic-management concepts page, the default behaviour for HTTP is to retry twice before returning the error; the VirtualService reference lists the default <code>retryOn</code> as <code>connect-failure,refused-stream,unavailable,cancelled</code>. So retries are something you must <em>turn off or tune</em>, not only <em>turn on</em>: <code>retries: {attempts: 0}</code> disables them (the reference page: 0 means disabled). This is also why the multi-layer amplification trap below happens to people who never meant to enable anything. Defaults can change between versions — check the Istio page for your version.</p>
<p><strong>The total timeout cuts first.</strong> In the YAML of section 5, <code>timeout: 5s</code> is the deadline of the whole request and <code>perTryTimeout: 1s</code> the deadline per try: 3 tries × 1 second = 3 seconds, comfortably inside 5. If you set <code>perTryTimeout: 2s</code> then 3 × 2 = 6 seconds &gt; 5: the overall clock runs out in the middle of the third try (at 5 seconds) and that try is cut off, so the customer gets a timeout error even though retries were still "allowed". Rule: (1 + attempts) × perTryTimeout should be ≤ timeout.</p>
<p>Program 04 is a <strong>real run</strong>: three Node servers on 127.0.0.1 (one "proxy" and two backends) in this course's port range. The proxy reads <code>weight</code> and <code>retries.attempts</code> from the very file <code>istio-canary.yaml</code> (section 5) and splits 90/10. Backend v2 deliberately fails with 503 about 40% of the time. What you should see: retries <em>greatly reduce</em> the errors the customer sees — and for <code>POST</code> they create extra work. This proxy is <strong>not Envoy</strong>; it only keeps the meaning of the two fields above, and it matches Envoy on one important point: it picks the subset (v1 or v2) <strong>once per request</strong>, and retries stay on the chosen subset. So a request that landed on v2 retries into v2 itself (just 1 Pod), it does not "slide" over to a healthy v1.</p>
<pre><code class="language-javascript">const proxy = http.createServer(async (req, res) =&gt; {
  let ma = 0;
  const subset = chon(rngPhanPhoi); // chọn subset MỘT lần cho cả request, như Envoy; lượt thử lại ở lại subset này
  for (let lan = 0; lan &lt;= attempts; lan++) { // the first try + at most &#96;attempts&#96; retries
    ma = await goiBackend(subset, req.method);
    if (ma &lt; 500 &amp;&amp; ma !== 0) break;
  }
  res.statusCode = ma; res.end();
});</code></pre>
<div class="out">weight đọc từ YAML: v1=90, v2=10; retries.attempts trong YAML = 2
v1 luôn trả 200; v2 trả 503 khoảng 40% số lần (bộ sinh số có hạt giống 11).
GET, không thử lại             attempts=0  khách thấy lỗi:  22/400  lượt tới v1: 355  v2:  45
GET, thử lại theo YAML         attempts=2  khách thấy lỗi:   6/400  lượt tới v1: 358  v2:  73
POST /dat-phong, không thử lại attempts=0  khách thấy lỗi:  12/400  lượt tới v1: 364  v2:  36  phòng bị ghi: 400
POST /dat-phong, thử lại       attempts=2  khách thấy lỗi:   1/400  lượt tới v1: 364  v2:  62  phòng bị ghi: 426</div>
<p>Measured on the authoring machine, one run: GET without retries — 22 of 400 requests failed, all landing on v2; with 2 retries — the customer still saw 6 errors (down from 22, <em>not</em> to 0). Reason: once a request has chosen v2, all three tries go to v2, and the chance that all three fail is 0.4 × 0.4 × 0.4 ≈ 6% of the requests that reach v2 (6 out of 400 is the noise of a small sample). Tries sent to v2 rose from 45 to 73: retries add load exactly where things are weak. But the POST lines are the lesson: 400 booking requests from customers, yet the system <strong>wrote 426 rooms</strong>. The backend finished writing before returning 503 (like losing the connection right after writing to PostgreSQL), the proxy saw 503 and called again, so 26 rooms were booked twice or three times. The numbers 22, 6 and 426 will differ on your machine if you change the seed; what does not change is that retries reduce errors but <em>do not erase them</em>, and that there <em>are</em> extras.</p>
<p>One more problem: retries at several layers <em>multiply</em>. If the whole chain web → api → worker → db is configured to retry twice and the last layer is fully down, one customer request turns into 27 calls to the last layer after only three sequential steps. Program 05 computes it (arithmetic, not measurement):</p>
<pre><code class="language-javascript">// 05 — PHÉP TÍNH (không phải đo): thử lại ở nhiều tầng nhân lên. Giả định: chuỗi web -&gt; api -&gt; worker -&gt; db,
// MỖI tầng được cấu hình thử lại &#96;a&#96; lần, và tầng cuối (db) hỏng hẳn. Bạn đổi a và số tầng rồi chạy lại.
const a = Number(process.argv[2] ?? 2);
console.log(&#96;giả định: mỗi bước thử lại tối đa &#36;{a} lần (tổng &#36;{1 + a} lượt/bước), tầng cuối hỏng hẳn&#96;);
console.log('số bước nối tiếp | lượt gọi tới tầng cuối cho MỘT request của khách');
for (let tang = 1; tang &lt;= 4; tang++) console.log(&#96;&#36;{String(tang).padStart(16)} | &#36;{(1 + a) ** tang}&#96;);</code></pre>
<div class="out">giả định: mỗi bước thử lại tối đa 2 lần (tổng 3 lượt/bước), tầng cuối hỏng hẳn
số bước nối tiếp | lượt gọi tới tầng cuối cho MỘT request của khách
               1 | 3
               2 | 9
               3 | 27
               4 | 81</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">layer 1</span><span class="lz-t">web: 1 + 2 tries</span><span class="lz-d">One customer request → up to 3 calls to the api.</span></div>
<div class="lz-step"><span class="lz-k">layer 2</span><span class="lz-t">api: each call again 1 + 2</span><span class="lz-d">3 × 3 = 9 calls to the worker if the worker is down.</span></div>
<div class="lz-step"><span class="lz-k">layer 3</span><span class="lz-t">worker: again 1 + 2</span><span class="lz-d">27 calls to a db that is already weak — exactly when it needs peace.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling retries for everything because "the mesh does it for me".</strong> Retrying a non-idempotent POST writes duplicate data (426 rooms for 400 requests above), and multi-layer retries amplify load onto exactly the component that is failing. Avoid: enable only for GET/idempotent calls; retry at EXACTLY ONE layer (usually the outermost); always set a total <code>timeout</code> smaller than the caller's timeout; and use idempotency keys as in API lesson 5.1 for writes.</p></div>

<h3>5. The 90/10 canary — and the Gateway API returns</h3>
<p>A <strong>canary</strong> (the canary bird that tested mine air) means releasing the new version to a small share of customers first. In lesson 3.4 you saw the Gateway API split by <code>weight</code> for traffic coming <em>from outside</em> through a Gateway. A mesh does the same job for traffic <em>between services</em>: <code>web</code> calls <code>labflow-api</code>, and the proxy beside <code>web</code> itself sends 90% to the v1 Pods and 10% to the v2 Pods — web never knows. Per the Istio and Linkerd docs, <code>weight</code> is a <em>relative</em> ratio: each backend's share is its weight divided by the total; weight 0 receives nothing. And the ratio <strong>does not depend on the number of Pods</strong>: v2 with just 1 Pod still gets 10%. LabFlow's two Deployments (3 v1 Pods, 1 v2 Pod) are in <code>app.yaml</code>.</p>
<p>First way to write it, Istio: a DestinationRule defines <strong>subsets</strong> (sub-groups of Pods chosen by label) and a VirtualService splits the weight. This is the file program 04 read:</p>
<pre><code class="language-yaml">apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: labflow-api
  namespace: labflow-mesh
spec:
  host: labflow-api
  subsets:
    - name: v1
      labels:
        version: v1
    - name: v2
      labels:
        version: v2
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: labflow-api
  namespace: labflow-mesh
spec:
  hosts:
    - labflow-api
  http:
    - timeout: 5s
      retries:
        attempts: 2
        perTryTimeout: 1s
        retryOn: 5xx,connect-failure
      route:
        - destination:
            host: labflow-api
            subset: v1
          weight: 90
        - destination:
            host: labflow-api
            subset: v2
          weight: 10</code></pre>
<p>Second way, Linkerd: an HTTPRoute from the <code>policy.linkerd.io</code> group, attached to the Service through <code>parentRefs</code> (note that <code>group: core</code> here is <em>Linkerd's own spelling</em>; standard Gateway API uses the empty string, see the third way), splitting between two separate Services (each selecting one version). Linkerd's "traffic shifting" page teaches exactly this shape; the older SMI TrafficSplit is marked deprecated:</p>
<pre><code class="language-yaml">apiVersion: policy.linkerd.io/v1beta2
kind: HTTPRoute
metadata:
  name: labflow-api-canary
  namespace: labflow-mesh
  annotations:
    retry.linkerd.io/http: 5xx
    timeout.linkerd.io/request: 5s
spec:
  parentRefs:
    - name: labflow-api
      kind: Service
      group: core
      port: 3000
  rules:
    - backendRefs:
        - name: labflow-api-v1
          port: 3000
          weight: 90
        - name: labflow-api-v2
          port: 3000
          weight: 10</code></pre>
<p>Third way, standard Gateway API through the <strong>GAMMA</strong> initiative (Gateway API for Mesh Management and Administration). The gateway-api.sigs.k8s.io page says the main difference is that a route attaches <em>directly to a Service</em>, with no Gateway or GatewayClass, and that this is in the Standard channel since v1.1.0. Same shape as Linkerd but the <code>apiVersion</code> is <code>gateway.networking.k8s.io/v1</code>, and a <code>parentRefs</code> entry pointing at a Service must say <code>group: ""</code> (the empty string = Kubernetes' core group, where Services live), as the Gateway API standard requires:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api-canary
  namespace: labflow-mesh
spec:
  parentRefs:
    - name: labflow-api
      kind: Service
      group: ""
      port: 3000
  rules:
    - backendRefs:
        - name: labflow-api-v1
          port: 3000
          weight: 90
        - name: labflow-api-v2
          port: 3000
          weight: 10</code></pre>
<p>Expected benefit: one route shape for several meshes; support differs per mesh and this lesson has not verified each one. Istio's page says Gateway API is not yet the default configuration but the project intends to make it the default API for traffic management in the future, and that it supports <code>parentRefs</code> pointing at a Service. Check the page of the mesh you choose for how far support goes. Note: the GAMMA page also says that when a route is attached to a Service and a request matches no route, it is rejected — so your first rule should have <code>backendRefs</code> covering everything (as in the example above, with no <code>matches</code>) so you do not lock out other paths by accident. Reminder: the VirtualService of the first way is for sidecar mode; in ambient you use an HTTPRoute attached to the Service through a waypoint, like the third way (check the Istio page for your version).</p>
<p>Re-read the files and check for indentation errors with program 01 — it uses js-yaml to read each file of this lesson and prints <code>apiVersion</code>, <code>kind</code> and name:</p>
<div class="out"># app.yaml
  v1                                 Namespace            labflow-mesh
  v1                                 ServiceAccount       web
  v1                                 ServiceAccount       api
  apps/v1                            Deployment           labflow-api-v1
  apps/v1                            Deployment           labflow-api-v2
  v1                                 Service              labflow-api
  v1                                 Service              labflow-api-v2
  v1                                 Service              labflow-api-v1
# istio-mtls.yaml
  security.istio.io/v1               PeerAuthentication   default
  security.istio.io/v1               AuthorizationPolicy  api-chi-cho-web
# istio-canary.yaml
  networking.istio.io/v1             DestinationRule      labflow-api
  networking.istio.io/v1             VirtualService       labflow-api
# linkerd-canary.yaml
  policy.linkerd.io/v1beta2          HTTPRoute            labflow-api-canary
# gamma-route.yaml
  gateway.networking.k8s.io/v1       HTTPRoute            labflow-api-canary</div>
<div class="callout warn"><p><strong>A canary needs eyes, not only a split.</strong> The mesh sends 10% but does not know whether v2 is good or bad. Someone (you, or a tool such as Argo Rollouts that reads metrics and moves 10% → 50% → 100% or rolls back) must watch v2's error rate and latency. Automated canary analysis is studied in depth in the <a href="/courses/van-hanh-he-thong-lon">Large-scale operations</a> course.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a VirtualService and a Gateway/Ingress both setting rules for the same path.</strong> When two places decide the split, you will debug the wrong one. Avoid: north-south traffic goes through Gateway/HTTPRoute (lesson 3.4), east-west traffic through a route attached to the Service; each path has exactly ONE place that splits, and the README says who owns it.</p></div>

<h3>6. Observability: the mesh measures for you — but cannot join traces for you</h3>
<p>Because every call passes through a proxy, the mesh has per-pair numbers without code changes: request count, error rate, latency (exactly three of the four "golden signals" — traffic, errors, latency — you met in the Observability course). The data usually goes to Prometheus and Grafana (<a href="/courses/observability-monitoring">Observability &amp; Monitoring course</a>). For a canary this is the table that compares v1 and v2: same web → api pair, split by version.</p>
<p>What the mesh does <em>not</em> do: a proxy sees one call "into api" and another "out of api to worker" but cannot know they belong to the same customer request. Only your code knows. For one continuous trace, the application must copy the context headers (such as the W3C Trace Context <code>traceparent</code>, lesson <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">obs 3.4</a>) from the incoming request to the outgoing one. The snippet below is <strong>not run in this lesson</strong> (it needs a cluster with a mesh; forwarding headers is plain Node) and shows how in Express:</p>
<pre><code class="language-javascript">// Express: forward the W3C trace header when calling the next service
app.get('/rooms', async (req, res) =&gt; {
  const headers = {};
  if (req.headers.traceparent) headers.traceparent = req.headers.traceparent;
  const r = await fetch('http://worker:4000/slots', { headers });
  res.json(await r.json());
});</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming the mesh gives end-to-end traces automatically.</strong> Without forwarded headers every edge becomes a separate trace fragment: you see "web calls api" and "api calls worker" as two unrelated stories. Avoid: put the header forwarding into the shared HTTP client library of every service, and verify with one test request.</p></div>

<h3>7. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Stores every object you write: VirtualService, PeerAuthentication, HTTPRoute. The mesh's CRDs are installed on top (lesson 12.1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The mesh control plane (istiod or Linkerd)</div><div class="lz-nsub">An ordinary Pod that watches the API server like a controller (lesson 12.2), issues certificates and pushes rules to the proxies.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Admission webhook (sidecar mode)</div><div class="lz-nsub">Intercepts Pod creation to add the proxy container. This is why old Pods have no proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime</div><div class="lz-nsub">Runs the proxy container like any other; if the proxy dies it is restarted — and the Pod's ability to call goes with it.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy / CNI and CoreDNS</div><div class="lz-nsub">Still provide Service names and the packet path underneath. The mesh sits ON TOP of this network, it does not replace it.</div></div></div>
</div>

<h3>8. "What if…"</h3>
<ul>
<li><strong>What if the control plane dies?</strong> Proxies keep the configuration they already received, so running traffic usually keeps running; what suffers is receiving new configuration and new certificates. But short-lived certificates (24 hours in Linkerd) that are not renewed eventually expire — so the control plane must be monitored like a critical service.</li>
<li><strong>What if a proxy breaks?</strong> With sidecars, a bad proxy makes that Pod lose the ability to call even though the code is healthy; the readiness probe from lesson 6.1 will see the Pod cannot serve. Set CPU and memory requests/limits for the proxy container too (lesson 6.2).</li>
<li><strong>What if you enable STRICT and forget one client?</strong> A client outside the mesh is cut at the handshake and sees a connection error, not a 403 — like the "certificate from a stranger CA" line in section 3.</li>
<li><strong>With a mesh, is NetworkPolicy redundant?</strong> No: NetworkPolicy blocks at the packet level even if the proxy is bypassed; the mesh authorizes by identity at the application layer. The two layers complement each other.</li>
</ul>

<h3>9. Step-by-step on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Installation command names change between versions, so open the official install page of the mesh you pick (links at the end) and follow the current version; the commands below are the kubectl checks, which are more stable. Istio with sidecars is suggested because it is easier to see; do ambient afterwards.</p>
<pre><code class="language-bash"># 1. Tao namespace va ung dung (tu thu muc chay/k8s-12-3-service-mesh)
kubectl apply -f app.yaml
# 2. Bat tiem sidecar cho namespace (Istio), roi khoi dong lai de Pod co proxy
kubectl label namespace labflow-mesh istio-injection=enabled
kubectl rollout restart deployment -n labflow-mesh labflow-api-v1 labflow-api-v2
kubectl get pods -n labflow-mesh
# 3. Ep mTLS va phan quyen
kubectl apply -f istio-mtls.yaml
# 4. Chia 90/10
kubectl apply -f istio-canary.yaml
kubectl get virtualservice,destinationrule -n labflow-mesh
# 5. Kiem tra tu mot Pod khong co proxy (namespace khac, khong gan nhan)
kubectl create namespace khach-la
kubectl run curl --rm -it --image=busybox:1.36 -n khach-la -- wget -qO- -T 3 http://labflow-api.labflow-mesh:3000/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after step 2, the READY column of every Pod in <code>labflow-mesh</code> shows 2/2 (application + proxy) and STATUS Running; the old Pods have been replaced by new ones. Steps 3 and 4: <code>kubectl apply</code> reports <code>created</code> for each object; <code>kubectl get virtualservice</code> lists <code>labflow-api</code>. Step 5 (a Pod outside the mesh, STRICT mode): the <code>wget</code> command reports a connection error or timeout and does NOT get any content — like the "no certificate / stranger CA" lines in section 3. Note: the image <code>labflow-api:1.0.0</code> in <code>app.yaml</code> is an image you build yourself and load into kind with <code>kind load docker-image</code> (lesson 0.1); if you do not have it, substitute an image you do have. <strong>Done when:</strong> (a) READY is 2/2 on every application Pod; (b) the Pod in <code>khach-la</code> cannot read from the api under STRICT; (c) after you remove <code>istio-mtls.yaml</code> (<code>kubectl delete -f istio-mtls.yaml</code>) that Pod can read again.</p></div>

<h3>10. The attacker's corner and real incidents</h3>
<p><strong>Datadog, 8 March 2023</strong> (<a href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">official blog</a>): a systemd security update was applied automatically to many machines; when systemd-networkd restarted it deleted the routes managed by the Cilium CNI, breaking connectivity between nodes across several regions. Lesson for a mesh: mTLS, retries and traffic splitting all sit <em>on top of</em> the cluster network. When the network itself breaks, the mesh cannot save you — it only adds one more layer to diagnose. Prevention: check node-to-node connectivity and treat operating-system changes as major events.</p>
<p><strong>CVE-2018-1002105</strong> (<a href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">kubernetes issue #71411</a>, December 2018): a flaw in connection-upgrade handling in the API server allowed privilege escalation. A mesh cannot hide this — it protects traffic between <em>workloads</em>, not the path into the API server. Prevention: patch the cluster on schedule (the upgrade lesson) and keep RBAC tight (lesson 8.1).</p>
<p><strong>An attacker inside the cluster:</strong> if someone takes over a <code>web</code> Pod it carries web's valid certificate, so under the rules in section 3 it can still GET/POST into the api. mTLS stops eavesdropping and impersonation from <em>outside</em> the mesh, not someone who already holds a valid identity inside. Limit the damage: narrow authorization rules (exact method, exact path), Pod Security and NetworkPolicy (chapter 8).</p>
<p><strong>cuongthai.com's own incident:</strong> on 18 August 2026 the backend image was built with the wrong Dockerfile and the API returned 502 for about seven minutes. Ask: could a mesh have prevented it? No. The proxy forwards requests to Pods; if Pods run a broken image the error is still an error. What can prevent it is the readiness probe and rolling update (lessons 6.1, 2.2), which keep new Pods out of rotation until they are ready. The mesh adds one thing: a 10% canary would have exposed only 10% of customers and shown the error rate by version on a dashboard.</p>

<h3>11. cuongthai.com: one VPS is still enough — and when it becomes worth it</h3>
<p>cuongthai.com runs Docker Compose on one VPS: nginx in front, frontend, backend, PostgreSQL and Redis in one Docker bridge network. For each mesh job, here is how it is done there: internal encryption — not needed, because on one machine container-to-container traffic never leaves the VPS; retries and timeouts — in Node code or nginx configuration; canary splitting — hard, so you just swap containers and smoke-test; measurement — application logs and metrics. With one VPS, a one-person team and three services, a mesh adds a control plane, more proxies and one more layer to debug without solving a job that hurts today. Only with several teams, several languages, a multi-node cluster and a legal or customer requirement to encrypt and authorize every internal call by identity does a mesh start to make sense. Lesson 12.4 continues with weighing that cost.</p>

<h3>How it works at a company</h3>
<ul>
<li>Mesh configuration (PeerAuthentication, VirtualService, HTTPRoute…) lives in Git with the manifests, is reviewed like code, and is shipped through GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>), not by a manual <code>kubectl apply</code> on production.</li>
<li>Usually a platform team owns the mesh and upgrades it on a schedule; application teams only write routes for their services. Each mesh release also has a support lifetime — check the release page.</li>
<li>mTLS is enabled PERMISSIVE → STRICT one namespace at a time; developers can view production configuration but not change it (read-only RBAC).</li>
<li>The runbook has its own entries: "Pod READY 1/2", "503 from the proxy", "STRICT cut off an old client"; mesh upgrades are always tried in staging first.</li>
<li>On outsourcing projects (as at FPT Software) the cluster is usually run by the customer or an infrastructure team; you will most likely <em>use</em> an existing mesh: understanding the sidecar-injection annotation and reading a route is enough for week one.</li>
</ul>

<h3>Interviewers will ask</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Intern/fresher: What problem does a service mesh solve?</span><span class="v">Sample: it moves encryption, retries, traffic splitting and observability for service-to-service calls into a shared proxy layer instead of rewriting them in every service. Follow-up: "Why not a library?" — a mesh is language-independent and managed centrally. Common mistake: confusing it with Ingress (Ingress handles traffic coming in from outside).</span></div>
<div class="kv"><span class="k">1–2 years: How does mTLS differ from plain TLS, and is mTLS enough for authorization?</span><span class="v">Sample: plain TLS authenticates only the server, mTLS authenticates both ends with certificates; not enough, because it only tells you "who", you need an AuthorizationPolicy to decide "what may be done". Follow-up: "What is the certificate tied to?" — the Pod's ServiceAccount. Common mistake: saying mTLS equals authorization.</span></div>
<div class="kv"><span class="k">1–2 years: What are the risks of mesh retries?</span><span class="v">Sample: retrying a non-idempotent operation writes duplicates; retries across layers multiply calls and hammer a service that is already weak. Follow-up: "How to reduce it?" — limit to one layer, GET only, a total timeout, idempotency keys. Common mistake: saying retries are always beneficial.</span></div>
<div class="kv"><span class="k">3+ years: How do sidecar and ambient differ, and how do you choose?</span><span class="v">Sample: sidecar is one proxy per Pod; ambient uses a ztunnel per node for L4 and an optional waypoint for L7, so fewer proxies and no Pod restart. Follow-up: "Risks of ambient?" — a newer model, so verify maturity and support in the version you run. Common mistake: saying ambient is "always better".</span></div>
</div>
<p>Related knowledge: deeper cluster security in the <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> course, canary operations in <a href="/courses/van-hanh-he-thong-lon">Large-scale operations</a>, and the right and wrong of retries in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>From the folder <code>chay/k8s-12-3-service-mesh</code>, run <code>node 02-mtls-quyet-dinh.mjs</code> and confirm that block 3 matches the output in the lesson.</li>
<li>Open <code>istio-mtls.yaml</code>, add <code>"DELETE"</code> to <code>methods</code>, rerun 02: the line <code>web … DELETE</code> must change from refused to allowed.</li>
<li>Open <code>istio-canary.yaml</code>, change the weights to 50/50 and <code>attempts</code> to 0; run <code>node 04-proxy-that.mjs</code> and note: calls to v2 rise, and the GET errors the customer sees rise.</li>
<li>Run <code>node 05-bao-nhieu-lan-goi.mjs 4</code> (4 retries per layer) and write down the number at layer 3.</li>
</ol><p><strong>Done when:</strong> (a) step 2 turns the DELETE line into allowed; (b) in step 3, calls to v2 exceed 150 out of 400 GET requests; (c) in step 4, layer 3 prints 125.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service mesh</span><span class="v">An infrastructure layer that handles calls between services through proxies, without changing application code.</span></div>
<div class="kv"><span class="k">Data plane / control plane</span><span class="v">The proxies that move bytes / the central program that issues certificates and pushes configuration.</span></div>
<div class="kv"><span class="k">Sidecar</span><span class="v">A proxy container running in the same Pod as the application.</span></div>
<div class="kv"><span class="k">Ambient (sidecar-less)</span><span class="v">Istio mode using a ztunnel per node (L4) and waypoints (L7) instead of a proxy per Pod.</span></div>
<div class="kv"><span class="k">mTLS (mutual TLS)</span><span class="v">Both ends present certificates, so each knows who the other is.</span></div>
<div class="kv"><span class="k">East-west / north-south</span><span class="v">Traffic between services inside the cluster / traffic from outside into the cluster.</span></div>
<div class="kv"><span class="k">Canary</span><span class="v">Releasing the new version to a small share of customers first, such as 90/10.</span></div>
<div class="kv"><span class="k">GAMMA</span><span class="v">The initiative to use the Gateway API for meshes: routes attach straight to a Service.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A mesh puts a proxy beside each service to handle encryption, retries, traffic splitting and measurement; the control plane issues certificates and pushes configuration.</li>
<li>Sidecar is a proxy per Pod (a rollout is needed after enabling); ambient uses a ztunnel per node and a waypoint when L7 is needed.</li>
<li>mTLS proves identity (tied to the ServiceAccount); authorization needs an AuthorizationPolicy or equivalent; roll out PERMISSIVE first, STRICT later.</li>
<li>Retries reduce errors but duplicate writes for non-idempotent operations and multiply across layers.</li>
<li>A 90/10 split can be written as a VirtualService, a Linkerd HTTPRoute or a Gateway API HTTPRoute attached to a Service (GAMMA); the mesh splits, but a person must watch the numbers.</li>
<li>With one VPS and a few services, nginx plus Node code is usually enough; a mesh pays off with several teams, several languages and internal identity requirements.</li>
</ul>
<a class="link-card" href="https://istio.io/latest/docs/ambient/overview/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Istio — Ambient mode overview</span><span class="lc-sub">ztunnel, waypoint and HBONE from the official documentation.</span></span></a>
<a class="link-card" href="https://linkerd.io/2/features/automatic-mtls/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Linkerd — Automatic mTLS</span><span class="lc-sub">Default mTLS, 24-hour certificates, identity by ServiceAccount.</span></span></a>
<a class="link-card" href="https://linkerd.io/2/tasks/traffic-shifting/" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">Linkerd — Traffic shifting</span><span class="lc-sub">Splitting traffic with HTTPRoute and weight.</span></span></a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/concepts/gamma/" target="_blank" rel="noopener"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Gateway API — GAMMA</span><span class="lc-sub">Gateway API for meshes: routes attach straight to a Service.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Service mesh</span>
<h2>Service mesh là một đội “tài xế riêng” đứng cạnh mỗi service: nó mã hoá, thử lại, chia lưu lượng và đo đếm hộ bạn — đổi lại bạn phải vận hành thêm một hệ thống</h2>
<p class="lead">Ba service Node của LabFlow gọi nhau qua mạng trong cụm. Ai bảo đảm cuộc gọi đó được mã hoá, và đúng service mới được gọi? Ai thử lại khi một Pod chớp lỗi, ai chia 10% khách sang bản mới? Học xong bài này bạn giải thích được service mesh làm gì và KHÔNG làm gì, phân biệt kiểu sidecar với kiểu ambient (không sidecar), đọc và viết được cấu hình mTLS, thử lại và chia 90/10 của Istio và Linkerd, và biết lúc nào một VPS với nginx vẫn đủ.</p>
<p>Bài này nằm ở chương mở rộng, học sau dự án cuối khoá, và dựa trên <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>. Bạn cần Node 22 trở lên; mọi chương trình trong bài chạy <em>không cần cụm</em> và không cần cài gói nào ngoài js-yaml có sẵn trong lab. Phần cần cụm thật (mục 9) dùng cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác ở những chỗ phụ thuộc thời gian hay số ngẫu nhiên.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-6-3-chung-chi">Mạng cho lập trình viên 6.3 — Chứng chỉ, chuỗi tin cậy và CA</a>: chứng chỉ gắn một danh tính với một khoá công khai, và một CA (nơi cấp chứng chỉ) ký vào đó để bên kia tin. Và ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — Thử lại, lùi dần và timeout</a>: thử lại chỉ an toàn khi thao tác lặp lại không gây hại (idempotent). Hai ý này là nền của cả bài: mTLS là chứng chỉ ở CẢ HAI đầu, còn thử lại ở mức mesh phạm đúng lỗi mà bài API 5.2 cảnh báo nếu bạn bật bừa.</p></div>

<h3>1. Vấn đề: mỗi service tự lo mọi thứ thì lặp đi lặp lại</h3>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn. Mỗi tổ bếp (Pod) cần gọi tổ khác để lấy nguyên liệu. Nếu để từng đầu bếp tự lo, ai cũng phải tự kiểm thẻ người giao hàng, tự ghi sổ cuộc gọi, tự quyết gọi lại mấy lần. Mỗi người làm một kiểu, quán nào cũng sai chỗ khác nhau. <strong>Service mesh</strong> (lưới service) giống như thuê một <em>bưu tá riêng</em> đứng sát cạnh mỗi tổ bếp: mọi cuộc gọi vào và ra đều qua bưu tá. Bưu tá kiểm thẻ, gọi lại khi đường dây chớp, chia đơn sang bếp mới theo tỉ lệ bạn đặt, và ghi sổ mọi cuộc gọi. Đầu bếp (code Node của bạn) không đổi một dòng.</p>
<p>Trong LabFlow, giả sử <code>web</code> gọi <code>labflow-api</code>, và <code>labflow-api</code> gọi <code>worker</code> và PostgreSQL. Lưu lượng đi <em>trong</em> cụm giữa các service gọi là <strong>east-west</strong> (đông–tây); lưu lượng từ người dùng vào cụm gọi là <strong>north-south</strong> (bắc–nam) — phần này Ingress và Gateway API ở chương 3 đã lo. Mesh lo phần east-west. Nếu không có mesh, bạn tự viết trong từng service Node: bắt tay TLS hai chiều, thử lại có lùi dần, timeout, đếm request thành công/lỗi. Ba service viết ba lần; thêm một service bằng Java Spring Boot thì viết lại lần thứ tư bằng ngôn ngữ khác.</p>
<p>Mesh gồm hai phần. <strong>Data plane</strong> (mặt phẳng dữ liệu) là các <strong>proxy</strong> (trạm trung chuyển) nằm trên đường đi của từng cuộc gọi — chúng thật sự chuyển byte. <strong>Control plane</strong> (mặt phẳng điều khiển) là chương trình trung tâm: cấp chứng chỉ, nhận cấu hình bạn viết (YAML) rồi đẩy xuống các proxy. Của Istio, control plane là chương trình <code>istiod</code>; proxy dựa trên Envoy. Linkerd có control plane riêng và proxy riêng nhẹ của nó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · bạn viết</span><span class="lz-t">YAML (Git review)</span><span class="lz-d">PeerAuthentication, VirtualService, HTTPRoute… — cấu hình là đối tượng của cụm như Deployment.</span></div>
<div class="lz-step"><span class="lz-k">2 · control plane</span><span class="lz-t">dịch và đẩy xuống</span><span class="lz-d">Đọc đối tượng từ API server, cấp chứng chỉ ngắn hạn cho từng workload, gửi luật cho các proxy.</span></div>
<div class="lz-step"><span class="lz-k">3 · data plane</span><span class="lz-t">proxy cạnh mỗi service</span><span class="lz-d">Chặn cuộc gọi ra/vào: mã hoá, kiểm danh tính, chia tỉ lệ, thử lại, đo thời gian.</span></div>
<div class="lz-step"><span class="lz-k">4 · code của bạn</span><span class="lz-t">vẫn gọi http://labflow-api:3000</span><span class="lz-d">Không biết có proxy. Đây vừa là điểm mạnh, vừa là nguồn của các bẫy ở dưới.</span></div>
</div>
<p>Hai mesh được dùng nhiều nhất là <strong>Istio</strong> và <strong>Linkerd</strong>; cả hai đã “tốt nghiệp” (graduated) ở CNCF — Linkerd ngày 28/07/2021, Istio ngày 12/07/2023 (theo trang dự án của CNCF). Bài này dạy khái niệm chung, và đặt cấu hình Istio cạnh cấu hình Linkerd để bạn thấy cùng một ý được viết hai cách.</p>

<h3>2. Sidecar hay ambient: proxy nằm ở đâu</h3>
<p><strong>Sidecar</strong> (xe phụ — thùng xe gắn bên hông xe máy) là cách cổ điển: proxy chạy như một container <em>trong cùng Pod</em> với ứng dụng. Pod của bạn có 1 container thành 2. Trình “tiêm” tự thêm container proxy vào Pod lúc tạo: ở Istio bạn gắn nhãn cho namespace (<code>istio-injection=enabled</code>), ở Linkerd bạn đặt annotation <code>linkerd.io/inject: enabled</code> trên namespace hoặc workload. Nhớ: Pod đang chạy <strong>không</strong> tự được tiêm — phải rollout lại (tài liệu Linkerd nói rõ điều này; Istio cũng vậy vì việc tiêm xảy ra lúc tạo Pod).</p>
<p><strong>Ambient</strong> (không sidecar) là cách của Istio để không phải nhét proxy vào từng Pod. Theo trang tài liệu ambient của Istio, nó có hai tầng: <strong>ztunnel</strong> là một proxy chạy trên <em>mỗi node</em>, lo tầng 4 (kết nối): mTLS, xác thực, phân quyền kiểu “ai được nối tới ai”, đo lưu lượng; còn <strong>waypoint proxy</strong> là Envoy chạy <em>ngoài</em> Pod ứng dụng, chỉ dựng cho namespace/service nào cần tính năng tầng 7 (HTTP: chia theo tỉ lệ, thử lại theo mã lỗi, luật theo đường dẫn). Hai ztunnel nói chuyện với nhau qua <strong>HBONE</strong> — tài liệu mô tả đây là giao thức đường hầm dựa trên HTTP CONNECT. Để dùng ambient, bạn gắn nhãn namespace <code>istio.io/dataplane-mode=ambient</code>, không cần rollout lại Pod. <strong>Lưu ý cách viết luật:</strong> ví dụ chia 90/10 bằng VirtualService ở mục 5 (<code>istio-canary.yaml</code>) minh hoạ cho chế độ <em>sidecar</em>. Ở ambient, route L7 viết bằng <strong>HTTPRoute của Gateway API gắn vào Service</strong> và cần có waypoint; theo trang L7 của ambient, VirtualService ở chế độ này mới ở mức Alpha và không nên trộn với cấu hình Gateway API. Kiểm lại trang Istio theo phiên bản bạn dùng.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">sidecar</span><span class="lz-v">Mỗi Pod có proxy riêng. Tính năng L4 + L7 luôn sẵn, cô lập theo từng Pod. Đổi lại: thêm container vào MỌI Pod, phải rollout lại khi bật/nâng cấp proxy.</span></div>
<div class="lz-layer"><span class="lz-k">ambient · tầng L4</span><span class="lz-v">ztunnel mỗi node: mTLS và phân quyền theo danh tính cho mọi Pod trong namespace đã gắn nhãn. Không đụng vào Pod ứng dụng.</span></div>
<div class="lz-layer"><span class="lz-k">ambient · tầng L7</span><span class="lz-v">waypoint dựng thêm khi cần: chia 90/10, thử lại, luật HTTP. Namespace nào không cần thì không trả giá.</span></div>
<div class="lz-layer"><span class="lz-k">Linkerd</span><span class="lz-v">Linkerd dùng sidecar (proxy riêng của nó, tiêm vào từng Pod); theo tài liệu hiện hành chưa có chế độ ambient như Istio — xem trang <a href="https://linkerd.io/2/features/proxy-injection/" target="_blank" rel="noopener">Proxy injection</a> của Linkerd.</span></div>
</div>
<p>Phép đếm cho thấy khác biệt về <em>số proxy phải vận hành</em>. Giả định ghi sẵn trong đầu ra (3 node, 20 Pod mỗi node, một namespace cần L7) — bạn sửa số trong tệp rồi chạy lại:</p>
<pre><code class="language-javascript">// 06 — PHÉP ĐẾM (không phải đo): có bao nhiêu proxy phải chạy? Giả định ghi rõ ngay dưới; bạn đổi số rồi chạy lại.
const [nodes, podsMoiNode, nsDungL7] = [3, 20, 1];
const pods = nodes * podsMoiNode;
console.log(&#96;giả định: &#36;{nodes} node, &#36;{podsMoiNode} pod ứng dụng mỗi node (&#36;{pods} pod), &#36;{nsDungL7} namespace cần tính năng L7&#96;);
console.log(&#96;sidecar : mỗi pod một proxy                -&gt; &#36;{pods} proxy&#96;);
console.log(&#96;ambient : mỗi node một ztunnel             -&gt; &#36;{nodes} ztunnel&#96;);
console.log(&#96;          + mỗi namespace cần L7 một waypoint -&gt; &#36;{nsDungL7} waypoint (nhóm pod, không phải một pod mỗi pod)&#96;);
console.log(&#96;tổng ambient (tối thiểu) = &#36;{nodes + nsDungL7} thành phần proxy so với &#36;{pods}&#96;);</code></pre>
<div class="out">giả định: 3 node, 20 pod ứng dụng mỗi node (60 pod), 1 namespace cần tính năng L7
sidecar : mỗi pod một proxy                -&gt; 60 proxy
ambient : mỗi node một ztunnel             -&gt; 3 ztunnel
          + mỗi namespace cần L7 một waypoint -&gt; 1 waypoint (nhóm pod, không phải một pod mỗi pod)
tổng ambient (tối thiểu) = 4 thành phần proxy so với 60</div>
<p>Đây là <em>phép đếm</em>, không phải đo RAM hay độ trễ. Nó chỉ nói: sidecar nhân theo số Pod, ambient nhân theo số node cộng số nhóm cần L7. Độ trễ và RAM thật phụ thuộc phiên bản — bài 12.4 sẽ bàn có đáng không. Kubernetes cũng giúp sidecar “gọn” hơn: sidecar gốc (init container có <code>restartPolicy: Always</code>) ổn định từ 1.33, nên proxy khởi động trước và tắt sau ứng dụng. Theo tài liệu Linkerd, từ bản 2.20 proxy của nó dùng cơ chế này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn nhãn tiêm sidecar xong rồi tưởng mọi Pod đã được bảo vệ.</strong> Pod đã chạy từ trước vẫn không có proxy, nên cuộc gọi tới/từ nó đi thẳng, không mTLS. Tránh: sau khi gắn nhãn hay annotation, chạy <code>kubectl rollout restart deployment -n labflow-mesh</code>, rồi kiểm cột READY của Pod là 2/2 (ứng dụng + proxy).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — proxy và ứng dụng khởi động/kết thúc lệch nhịp (Pod <code>worker</code> và CronJob <code>cron</code> của LabFlow dính cả hai).</strong> (a) Ứng dụng có thể chạy trước khi proxy sẵn sàng, nên vài giây đầu mọi cuộc gọi ra ngoài (gọi api, PostgreSQL) bị lỗi và <code>worker</code> crash rồi khởi động lại. (b) Với Job/CronJob, container ứng dụng chạy xong nhưng proxy sidecar vẫn chạy mãi, nên Pod kẹt ở <code>Running</code>/NotReady và Job không bao giờ hoàn tất. Tránh: dùng <strong>sidecar gốc</strong> (proxy là init container có <code>restartPolicy: Always</code>) — proxy khởi động trước, và Pod của Job được phép kết thúc dù proxy còn chạy (Linkerd bật mặc định từ 2.20; Istio có tuỳ chọn <code>ENABLE_NATIVE_SIDECARS</code> trong blog native sidecars, kiểm theo phiên bản bạn dùng). Nếu chưa dùng sidecar gốc: Istio đặt <code>holdApplicationUntilProxyStarts</code> (qua annotation <code>proxy.istio.io/config</code>), Linkerd đặt annotation <code>config.linkerd.io/proxy-await: enabled</code> để giữ ứng dụng đợi proxy; còn Job thì tắt proxy khi xong việc hoặc không tiêm sidecar cho Job (<code>linkerd.io/inject: disabled</code> với Linkerd; Istio dùng nhãn <code>sidecar.istio.io/inject: "false"</code> trên Pod template của Job).</p></div>

<h3>3. mTLS tự động: mỗi workload có một danh tính</h3>
<p>TLS thường (như HTTPS bạn đã dùng ở nginx) chỉ chứng minh <em>máy chủ</em> là ai; client vào ẩn danh. <strong>mTLS</strong> (mutual TLS — TLS hai chiều) bắt <em>cả hai đầu</em> trình chứng chỉ, nên mỗi bên biết chắc bên kia là ai. Điều khó của mTLS khi tự làm không nằm ở thuật toán mà ở vận hành: cấp chứng chỉ cho từng Pod mới, đổi chứng chỉ trước khi hết hạn, phân phát CA gốc. Mesh làm tự động: control plane đóng vai CA nội bộ; mỗi workload nhận một chứng chỉ gắn với <strong>ServiceAccount</strong> (tài khoản dịch vụ) của Pod. Linkerd ghi rõ: chứng chỉ hết hạn sau 24 giờ và tự xoay vòng; Istio dùng danh tính dạng SPIFFE kiểu <code>spiffe://cluster.local/ns/labflow-mesh/sa/web</code> — namespace và tên ServiceAccount nằm ngay trong chứng chỉ.</p>
<p>Để THẤY điều đó, chương trình 03 dựng một CA nhỏ bằng <code>openssl</code>, cấp ba chứng chỉ có danh tính trong trường <code>subjectAltName</code>, rồi chạy một máy chủ <code>node:tls</code> thật bắt buộc chứng chỉ client. Đây là <strong>chạy thật</strong>, nhưng là TLS thuần của Node, <em>không phải</em> Istio hay Linkerd:</p>
<pre><code class="language-javascript">const server = tls.createServer({ key: rd('server.key'), cert: rd('server.crt'), ca: rd('ca-cum.crt'), requestCert: true, rejectUnauthorized: true }, (s) =&gt; {
  const san = s.getPeerCertificate().subjectaltname ?? '';
  const id = (san.match(/URI:([^,]+)/) ?? [])[1];
  s.once('data', (d) =&gt; {
    const method = d.toString().split(' ')[0];
    const ok = (CHO[id] ?? []).includes(method);
    s.end(&#96;&#36;{ok ? 200 : 403} danh-tinh=&#36;{id} &#36;{method}&#96;);
  });
});
server.on('tlsClientError', (e) =&gt; console.log(&#96;  [server] bắt tay hỏng: &#36;{e.code ?? e.message}&#96;));</code></pre>
<div class="out">Máy chủ TLS thật trên 127.0.0.1:19900, bắt buộc chứng chỉ client (requestCert + rejectUnauthorized)
Danh tính trong chứng chỉ web: URI:spiffe://cluster.local/ns/labflow-mesh/sa/web, DNS:localhost
web, GET                           -&gt; 200 danh-tinh=spiffe://cluster.local/ns/labflow-mesh/sa/web GET
web, DELETE                        -&gt; 403 danh-tinh=spiffe://cluster.local/ns/labflow-mesh/sa/web DELETE
cron (CA đúng, danh tính khác), GET -&gt; 403 danh-tinh=spiffe://cluster.local/ns/labflow-mesh/sa/cron GET
  [server] bắt tay hỏng: ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE
không có chứng chỉ client          -&gt; LỖI ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED
  [server] bắt tay hỏng: ECONNRESET
chứng chỉ do CA lạ cấp             -&gt; (không có phản hồi)</div>
<p>Đọc từng dòng. <code>web</code> với chứng chỉ do CA của cụm cấp: qua, và máy chủ biết danh tính <em>từ chứng chỉ</em> chứ không từ lời client khai. Thử <code>DELETE</code>: bắt tay xong, nhưng <strong>luật của ứng dụng</strong> trả 403 — mTLS cho biết “bạn là ai”, nó không quyết định “bạn được làm gì”. <code>cron</code> có chứng chỉ hợp lệ nhưng danh tính khác: vào được cổng, rồi 403. Không có chứng chỉ, hoặc chứng chỉ do CA lạ cấp: bị cắt ngay ở bắt tay, request chưa tới tầng HTTP. Mesh làm đúng chuỗi này, chỉ khác ở chỗ proxy làm hộ và chứng chỉ được cấp, đổi tự động.</p>
<p>Trong Istio, hai việc đó là hai đối tượng. <strong>PeerAuthentication</strong> quyết định có <em>bắt buộc</em> mTLS không: mode <code>PERMISSIVE</code> nhận cả plaintext lẫn mTLS, <code>STRICT</code> chỉ nhận mTLS; theo tài liệu, không đặt gì (UNSET, không có cấp cha) thì hành xử như PERMISSIVE. <strong>AuthorizationPolicy</strong> quyết định <em>ai được làm gì</em>, dựa trên danh tính từ chứng chỉ (<code>principals</code>) và thao tác (<code>methods</code>):</p>
<pre><code class="language-yaml">apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: labflow-mesh
spec:
  mtls:
    mode: STRICT
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: api-chi-cho-web
  namespace: labflow-mesh
spec:
  selector:
    matchLabels:
      app: labflow-api
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/labflow-mesh/sa/web"]
      to:
        - operation:
            methods: ["GET", "POST"]</code></pre>
<p>Chương trình 02 là <strong>mô phỏng</strong> đọc chính tệp YAML trên rồi áp quy tắc: bắt buộc mTLS khi STRICT; khi đã có một policy ALLOW áp cho workload thì request phải khớp một luật mới qua. Nó bỏ qua Envoy, chứng chỉ thật, thứ tự ưu tiên giữa mesh/namespace/workload và policy DENY.</p>
<pre><code class="language-javascript">function quyetDinh(mode, req, coPolicy) {
  // 1) xác thực kết nối (PeerAuthentication)
  if (mode === 'STRICT' &amp;&amp; !req.mtls) return 'TỪ CHỐI: kết nối không phải mTLS (STRICT)';
  // 2) phân quyền (AuthorizationPolicy action ALLOW: có policy ALLOW thì phải khớp một luật)
  if (!coPolicy) return 'CHO QUA (không có AuthorizationPolicy nào)';
  const khop = ap.spec.rules.some((r) =&gt;
    r.from.some((f) =&gt; f.source.principals.includes(req.principal ?? '')) &amp;&amp;
    r.to.some((t) =&gt; t.operation.methods.includes(req.method)));
  return khop ? 'CHO QUA' : 'TỪ CHỐI 403: không luật ALLOW nào khớp';
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Istio thật) — quy tắc theo istio.io/latest/docs/reference/config/security/peer_authentication/ và .../authorization-policy/
Bỏ qua: chứng chỉ thật, Envoy, thứ tự ưu tiên workload/namespace/mesh, policy DENY/CUSTOM.

mode = PERMISSIVE, KHÔNG có AuthorizationPolicy 
  web (đã mesh, sa web) GET            -&gt; CHO QUA (không có AuthorizationPolicy nào)
  web (đã mesh, sa web) DELETE         -&gt; CHO QUA (không có AuthorizationPolicy nào)
  cron (đã mesh, sa cron) GET          -&gt; CHO QUA (không có AuthorizationPolicy nào)
  pod không mesh, curl thường GET      -&gt; CHO QUA (không có AuthorizationPolicy nào)

mode = STRICT, KHÔNG có AuthorizationPolicy (mode đọc từ istio-mtls.yaml)
  web (đã mesh, sa web) GET            -&gt; CHO QUA (không có AuthorizationPolicy nào)
  web (đã mesh, sa web) DELETE         -&gt; CHO QUA (không có AuthorizationPolicy nào)
  cron (đã mesh, sa cron) GET          -&gt; CHO QUA (không có AuthorizationPolicy nào)
  pod không mesh, curl thường GET      -&gt; TỪ CHỐI: kết nối không phải mTLS (STRICT)

mode = STRICT, CÓ AuthorizationPolicy (mode đọc từ istio-mtls.yaml)
  web (đã mesh, sa web) GET            -&gt; CHO QUA
  web (đã mesh, sa web) DELETE         -&gt; TỪ CHỐI 403: không luật ALLOW nào khớp
  cron (đã mesh, sa cron) GET          -&gt; TỪ CHỐI 403: không luật ALLOW nào khớp
  pod không mesh, curl thường GET      -&gt; TỪ CHỐI: kết nối không phải mTLS (STRICT)</div>
<p>Hãy so ba khối. Khối 1 (PERMISSIVE, chưa có policy) là trạng thái mặc định lúc mới cài: mọi cuộc gọi qua, kể cả plaintext từ Pod ngoài mesh — mTLS “có mà chưa ép”. Khối 2 (STRICT) chặn plaintext, nhưng <code>cron</code> vẫn gọi được vì không có policy phân quyền. Chỉ khối 3 mới đúng ý “chỉ <code>web</code> được GET/POST vào api”. Lộ trình triển khai thật: bật mesh ở PERMISSIVE, xác nhận mọi nơi gọi đều đã có proxy, rồi mới chuyển STRICT.</p>
<p>Linkerd gọn hơn: mTLS bật mặc định cho lưu lượng TCP giữa các Pod đã mesh, không cần đối tượng nào; trang tài liệu cũng nói cuộc gọi từ/đến Pod chưa mesh (vd health check) không có mTLS và plaintext từ nguồn không mesh vẫn được nhận mặc định, muốn chặn phải dùng authorization policy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy “mTLS đã bật” là tưởng service đã được phân quyền.</strong> mTLS chỉ chứng minh danh tính. Một Pod bị chiếm quyền trong cùng namespace vẫn có chứng chỉ hợp lệ, vẫn gọi được mọi service nếu bạn không viết AuthorizationPolicy (hoặc authorization policy của Linkerd). Tránh: coi mTLS là lớp 1, viết thêm luật “mặc định chặn, mở đúng danh tính cần” như bạn đã làm với NetworkPolicy ở bài 8.2.</p></div>

<h3>4. Thử lại và timeout: hữu ích, và nguy hiểm khi nhân lên</h3>
<p>Trong Istio, thử lại và timeout nằm trong <strong>VirtualService</strong> (luật định tuyến cho một host). Các trường dùng ở dưới theo tài liệu: <code>attempts</code> là số lần thử <em>lại</em> (tổng lượt = 1 + attempts), <code>perTryTimeout</code> là thời hạn mỗi lượt, <code>retryOn</code> là các điều kiện được thử lại, <code>timeout</code> là thời hạn của cả request. Linkerd đặt qua annotation <code>retry.linkerd.io/http</code> và <code>timeout.linkerd.io/request</code> trên HTTPRoute hoặc Service (xem tệp Linkerd ở mục 5); tài liệu Linkerd khuyên chỉ bật thử lại cho thao tác idempotent.</p>
<p><strong>Istio thử lại ngay cả khi bạn không viết <code>retries</code>.</strong> Theo trang khái niệm quản lý lưu lượng của Istio, hành vi mặc định với HTTP là thử lại 2 lần trước khi trả lỗi; trang tham chiếu VirtualService ghi <code>retryOn</code> mặc định là <code>connect-failure,refused-stream,unavailable,cancelled</code>. Vì vậy thử lại là thứ bạn phải <em>tắt hoặc chỉnh</em> chứ không chỉ <em>bật</em>: <code>retries: {attempts: 0}</code> tắt hẳn (trang tham chiếu: 0 là tắt). Đây cũng là lý do bẫy nhân lên nhiều tầng ở dưới xảy ra mà người viết không ngờ. Giá trị mặc định có thể đổi theo phiên bản — kiểm lại trang Istio của bản bạn dùng.</p>
<p><strong>Timeout tổng cắt trước.</strong> Trong YAML ở mục 5, <code>timeout: 5s</code> là hạn của cả request, <code>perTryTimeout: 1s</code> là hạn mỗi lượt: 3 lượt × 1 giây = 3 giây, nằm gọn trong 5 giây. Nếu bạn đặt <code>perTryTimeout: 2s</code> thì 3 × 2 = 6 giây &gt; 5 giây: đồng hồ tổng chạy hết ở giữa lượt thứ ba (sau 5 giây) và lượt đó bị cắt, khách nhận lỗi timeout dù còn “quyền” thử lại. Quy tắc: (1 + attempts) × perTryTimeout nên ≤ timeout.</p>
<p>Chương trình 04 là <strong>chạy thật</strong>: ba máy chủ Node trên 127.0.0.1 (một “proxy” và hai backend) trong dải cổng của khoá. Proxy đọc <code>weight</code> và <code>retries.attempts</code> từ chính tệp <code>istio-canary.yaml</code> (mục 5) và chia 90/10. Backend v2 cố ý hỏng 503 khoảng 40% số lần. Điều bạn cần thấy: thử lại <em>giảm mạnh</em> lỗi khách thấy — và với <code>POST</code> thì sinh việc làm thừa. Proxy này <strong>không phải Envoy</strong>; nó chỉ giữ ý nghĩa của hai trường trên, và giống Envoy ở một điểm quan trọng: nó chọn subset (v1 hay v2) <strong>một lần cho mỗi request</strong>, các lượt thử lại ở lại subset đã chọn. Vì vậy request rơi vào v2 sẽ thử lại vào chính v2 (chỉ 1 Pod), không “trượt” sang v1 khoẻ.</p>
<pre><code class="language-javascript">const proxy = http.createServer(async (req, res) =&gt; {
  let ma = 0;
  const subset = chon(rngPhanPhoi); // chọn subset MỘT lần cho cả request, như Envoy; lượt thử lại ở lại subset này
  for (let lan = 0; lan &lt;= attempts; lan++) { // 1 lượt đầu + tối đa &#96;attempts&#96; lượt thử lại
    ma = await goiBackend(subset, req.method);
    if (ma &lt; 500 &amp;&amp; ma !== 0) break;
  }
  res.statusCode = ma; res.end();
});</code></pre>
<div class="out">weight đọc từ YAML: v1=90, v2=10; retries.attempts trong YAML = 2
v1 luôn trả 200; v2 trả 503 khoảng 40% số lần (bộ sinh số có hạt giống 11).
GET, không thử lại             attempts=0  khách thấy lỗi:  22/400  lượt tới v1: 355  v2:  45
GET, thử lại theo YAML         attempts=2  khách thấy lỗi:   6/400  lượt tới v1: 358  v2:  73
POST /dat-phong, không thử lại attempts=0  khách thấy lỗi:  12/400  lượt tới v1: 364  v2:  36  phòng bị ghi: 400
POST /dat-phong, thử lại       attempts=2  khách thấy lỗi:   1/400  lượt tới v1: 364  v2:  62  phòng bị ghi: 426</div>
<p>Đo trên máy soạn, một lần chạy: GET không thử lại — 22 trong 400 request lỗi, toàn bộ rơi vào v2; thử lại 2 lần — khách còn thấy 6 lỗi (từ 22 xuống 6, <em>không</em> về 0). Lý do: request đã chọn v2 thì cả ba lượt đều đi vào v2, và xác suất cả ba cùng hỏng là 0,4 × 0,4 × 0,4 ≈ 6% số request tới v2 (6 trong 400 là sai số của một mẫu nhỏ). Số lượt tới v2 tăng từ 45 lên 73: thử lại tạo thêm tải đúng chỗ đang yếu. Nhưng dòng POST mới là bài học: 400 yêu cầu đặt phòng của khách, mà hệ thống <strong>ghi 426 phòng</strong>. Backend đã ghi xong rồi mới trả 503 (như mất kết nối sau khi ghi vào PostgreSQL), proxy thấy 503 và gọi lại, nên 26 phòng bị đặt hai hoặc ba lần. Các số 22, 6, 426 sẽ khác ở máy bạn nếu bạn đổi hạt giống; điều không đổi là thử lại giảm lỗi nhưng <em>không xoá hết</em>, và <em>có thừa</em>.</p>
<p>Còn một vấn đề nữa: thử lại ở nhiều tầng <em>nhân</em> nhau. Nếu cả chuỗi web → api → worker → db đều được cấu hình thử lại 2 lần, và tầng cuối hỏng hẳn, thì một request của khách thành tới 27 lượt gọi vào tầng cuối chỉ sau ba bước nối tiếp. Chương trình 05 tính (phép tính, không phải đo):</p>
<pre><code class="language-javascript">// 05 — PHÉP TÍNH (không phải đo): thử lại ở nhiều tầng nhân lên. Giả định: chuỗi web -&gt; api -&gt; worker -&gt; db,
// MỖI tầng được cấu hình thử lại &#96;a&#96; lần, và tầng cuối (db) hỏng hẳn. Bạn đổi a và số tầng rồi chạy lại.
const a = Number(process.argv[2] ?? 2);
console.log(&#96;giả định: mỗi bước thử lại tối đa &#36;{a} lần (tổng &#36;{1 + a} lượt/bước), tầng cuối hỏng hẳn&#96;);
console.log('số bước nối tiếp | lượt gọi tới tầng cuối cho MỘT request của khách');
for (let tang = 1; tang &lt;= 4; tang++) console.log(&#96;&#36;{String(tang).padStart(16)} | &#36;{(1 + a) ** tang}&#96;);</code></pre>
<div class="out">giả định: mỗi bước thử lại tối đa 2 lần (tổng 3 lượt/bước), tầng cuối hỏng hẳn
số bước nối tiếp | lượt gọi tới tầng cuối cho MỘT request của khách
               1 | 3
               2 | 9
               3 | 27
               4 | 81</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">tầng 1</span><span class="lz-t">web: 1 + 2 lượt</span><span class="lz-d">Một request của khách → tối đa 3 lượt tới api.</span></div>
<div class="lz-step"><span class="lz-k">tầng 2</span><span class="lz-t">api: mỗi lượt lại 1 + 2</span><span class="lz-d">3 × 3 = 9 lượt tới worker nếu worker hỏng.</span></div>
<div class="lz-step"><span class="lz-k">tầng 3</span><span class="lz-t">worker: lại 1 + 2</span><span class="lz-d">27 lượt tới db đang yếu — đúng lúc nó cần được yên.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật thử lại cho mọi thứ vì “mesh làm hộ tiện thế”.</strong> Thử lại POST không idempotent ghi trùng dữ liệu (426 phòng cho 400 yêu cầu ở trên), và thử lại nhiều tầng khuếch đại tải lên đúng thành phần đang hỏng. Tránh: chỉ bật cho GET/idempotent; thử lại ở ĐÚNG MỘT tầng (thường tầng ngoài cùng); luôn đặt <code>timeout</code> tổng nhỏ hơn timeout của người gọi; và dùng idempotency key như bài API 5.1 cho thao tác ghi.</p></div>

<h3>5. Chia 90/10 cho canary — và Gateway API quay lại</h3>
<p><strong>Canary</strong> (chim hoàng yến dò hầm mỏ) là thả bản mới cho một phần nhỏ khách trước. Ở bài 3.4 bạn đã thấy Gateway API chia theo <code>weight</code> cho lưu lượng <em>từ ngoài vào</em> qua Gateway. Mesh làm cùng việc cho lưu lượng <em>giữa các service</em>: <code>web</code> gọi <code>labflow-api</code>, và proxy cạnh <code>web</code> tự chia 90% sang Pod v1, 10% sang Pod v2 — web không cần biết. Theo tài liệu Istio và Linkerd, <code>weight</code> là tỉ lệ <em>tương đối</em>: phần của mỗi backend là weight của nó chia tổng weight; weight 0 là không nhận gì. Và tỉ lệ này <strong>không phụ thuộc số Pod</strong>: v2 chỉ 1 Pod vẫn nhận 10%. Hai Deployment của LabFlow (3 Pod v1, 1 Pod v2) nằm trong <code>app.yaml</code>.</p>
<p>Cách viết thứ nhất, Istio: một DestinationRule định nghĩa <strong>subset</strong> (nhóm con của Pod, chọn theo nhãn) và một VirtualService chia weight. Đây là tệp mà chương trình 04 đã đọc:</p>
<pre><code class="language-yaml">apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: labflow-api
  namespace: labflow-mesh
spec:
  host: labflow-api
  subsets:
    - name: v1
      labels:
        version: v1
    - name: v2
      labels:
        version: v2
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: labflow-api
  namespace: labflow-mesh
spec:
  hosts:
    - labflow-api
  http:
    - timeout: 5s
      retries:
        attempts: 2
        perTryTimeout: 1s
        retryOn: 5xx,connect-failure
      route:
        - destination:
            host: labflow-api
            subset: v1
          weight: 90
        - destination:
            host: labflow-api
            subset: v2
          weight: 10</code></pre>
<p>Cách viết thứ hai, Linkerd: một HTTPRoute thuộc nhóm <code>policy.linkerd.io</code>, gắn vào Service bằng <code>parentRefs</code> (chú ý <code>group: core</code> ở đây là <em>cách viết của Linkerd</em>; chuẩn Gateway API dùng chuỗi rỗng, xem cách thứ ba), chia cho hai Service riêng (mỗi Service chọn một version). Trang “traffic shifting” của Linkerd dạy đúng cấu trúc này; SMI TrafficSplit cũ đã được ghi deprecated:</p>
<pre><code class="language-yaml">apiVersion: policy.linkerd.io/v1beta2
kind: HTTPRoute
metadata:
  name: labflow-api-canary
  namespace: labflow-mesh
  annotations:
    retry.linkerd.io/http: 5xx
    timeout.linkerd.io/request: 5s
spec:
  parentRefs:
    - name: labflow-api
      kind: Service
      group: core
      port: 3000
  rules:
    - backendRefs:
        - name: labflow-api-v1
          port: 3000
          weight: 90
        - name: labflow-api-v2
          port: 3000
          weight: 10</code></pre>
<p>Cách viết thứ ba là Gateway API chuẩn, qua sáng kiến <strong>GAMMA</strong> (Gateway API for Mesh Management and Administration — Gateway API cho quản trị mesh). Trang gateway-api.sigs.k8s.io ghi: điểm khác chính là route gắn <em>trực tiếp vào Service</em>, không cần Gateway hay GatewayClass, và phần này ở kênh Standard từ bản v1.1.0. Cùng cấu trúc với Linkerd nhưng <code>apiVersion</code> là <code>gateway.networking.k8s.io/v1</code>, và <code>parentRefs</code> trỏ Service phải ghi <code>group: ""</code> (chuỗi rỗng = nhóm core của Kubernetes, nơi Service sống), đúng chuẩn Gateway API:</p>
<pre><code class="language-yaml">apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api-canary
  namespace: labflow-mesh
spec:
  parentRefs:
    - name: labflow-api
      kind: Service
      group: ""
      port: 3000
  rules:
    - backendRefs:
        - name: labflow-api-v1
          port: 3000
          weight: 90
        - name: labflow-api-v2
          port: 3000
          weight: 10</code></pre>
<p>Lợi ích mong đợi: cùng một dạng route cho nhiều mesh; mức hỗ trợ của từng mesh khác nhau và bài này chưa kiểm từng mesh. Trang Istio cho biết Gateway API chưa là cấu hình mặc định nhưng hãng có ý định biến nó thành API mặc định cho quản lý lưu lượng trong tương lai, và nó hỗ trợ <code>parentRefs</code> trỏ vào Service. Bạn nên kiểm trang của mesh bạn chọn xem hỗ trợ đến đâu. Hãy để ý: trang GAMMA cũng ghi khi có route gắn vào Service mà request không khớp route nào thì bị từ chối — rule đầu tiên của bạn nên có <code>backendRefs</code> bao hết (như ví dụ trên không có <code>matches</code>) để không khoá nhầm đường khác. Nhắc lại: VirtualService ở cách thứ nhất dành cho sidecar; ở ambient bạn dùng HTTPRoute gắn Service qua waypoint như cách thứ ba (kiểm trang Istio theo phiên bản).</p>
<p>Đọc lại tệp, kiểm không lỗi thụt lề bằng chương trình 01 — nó dùng js-yaml đọc chính từng tệp của bài và in <code>apiVersion</code>, <code>kind</code>, tên:</p>
<div class="out"># app.yaml
  v1                                 Namespace            labflow-mesh
  v1                                 ServiceAccount       web
  v1                                 ServiceAccount       api
  apps/v1                            Deployment           labflow-api-v1
  apps/v1                            Deployment           labflow-api-v2
  v1                                 Service              labflow-api
  v1                                 Service              labflow-api-v2
  v1                                 Service              labflow-api-v1
# istio-mtls.yaml
  security.istio.io/v1               PeerAuthentication   default
  security.istio.io/v1               AuthorizationPolicy  api-chi-cho-web
# istio-canary.yaml
  networking.istio.io/v1             DestinationRule      labflow-api
  networking.istio.io/v1             VirtualService       labflow-api
# linkerd-canary.yaml
  policy.linkerd.io/v1beta2          HTTPRoute            labflow-api-canary
# gamma-route.yaml
  gateway.networking.k8s.io/v1       HTTPRoute            labflow-api-canary</div>
<div class="callout warn"><p><strong>Canary cần mắt, không chỉ cần chia.</strong> Mesh chia 10% nhưng không tự biết v2 tốt hay xấu. Ai đó (bạn, hoặc công cụ như Argo Rollouts sẽ đọc chỉ số rồi tăng 10% → 50% → 100% hoặc quay lui) phải nhìn tỉ lệ lỗi và độ trễ của v2. Việc phân tích canary tự động sẽ học kỹ ở khoá <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — VirtualService và Gateway/Ingress cùng đặt luật cho một đường.</strong> Hai nơi cùng quyết định chia lưu lượng thì bạn sẽ debug nhầm nơi. Tránh: lưu lượng bắc–nam đi qua Gateway/HTTPRoute (bài 3.4), lưu lượng đông–tây qua route gắn Service; mỗi đường chỉ MỘT nơi chia, và ghi trong README ai sở hữu nó.</p></div>

<h3>6. Quan sát: mesh đo hộ bạn — nhưng không nối được trace hộ bạn</h3>
<p>Vì mọi cuộc gọi đi qua proxy, mesh có sẵn số liệu cho từng cặp service mà không sửa code: số request, tỉ lệ lỗi, độ trễ (đúng ba trong bốn “tín hiệu vàng” — lưu lượng, lỗi, độ trễ — bạn đã học ở khoá Observability). Dữ liệu này thường đẩy sang Prometheus và Grafana (<a href="/courses/observability-monitoring">khoá Observability &amp; Monitoring</a>). Với canary, đó là bảng để so v1 và v2: cùng cặp web → api, tách theo version.</p>
<p>Điều mesh <em>không</em> làm được: proxy thấy hai cuộc gọi “vào api” và “ra khỏi api tới worker” nhưng không biết chúng thuộc cùng một request của khách. Chỉ code của bạn biết. Muốn một trace liền mạch, ứng dụng phải sao chép các header ngữ cảnh (như <code>traceparent</code> của W3C Trace Context, bài <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">obs 3.4</a>) từ request vào sang request ra. Đoạn dưới <strong>không chạy trong bài</strong> (cần cụm có mesh; việc chuyển header là Node thuần), minh hoạ cách làm trong Express:</p>
<pre><code class="language-javascript">// Express: forward the W3C trace header when calling the next service
app.get('/rooms', async (req, res) =&gt; {
  const headers = {};
  if (req.headers.traceparent) headers.traceparent = req.headers.traceparent;
  const r = await fetch('http://worker:4000/slots', { headers });
  res.json(await r.json());
});</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng mesh cho trace tự động xuyên suốt.</strong> Không chuyển header thì mỗi cạnh gọi thành một mẩu trace rời, bạn thấy “web gọi api” và “api gọi worker” là hai chuyện không dây dưa. Tránh: thêm đoạn chuyển header vào thư viện HTTP client dùng chung của mọi service, và kiểm bằng một request thử.</p></div>

<h3>7. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Lưu mọi đối tượng bạn viết: VirtualService, PeerAuthentication, HTTPRoute. CRD của mesh được cài thêm (bài 12.1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Control plane của mesh (istiod hoặc Linkerd)</div><div class="lz-nsub">Một Pod bình thường, theo dõi API server như một controller (bài 12.2), cấp chứng chỉ và đẩy luật xuống proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Admission webhook (chế độ sidecar)</div><div class="lz-nsub">Chặn lúc tạo Pod để thêm container proxy. Đây là lý do Pod cũ không có proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime</div><div class="lz-nsub">Chạy container proxy như mọi container; proxy chết thì nó khởi động lại — và kéo theo khả năng gọi của Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy / CNI và CoreDNS</div><div class="lz-nsub">Vẫn đảm nhiệm tên Service và đường đi gói tin bên dưới. Mesh nằm TRÊN mạng này, không thay nó.</div></div></div>
</div>

<h3>8. “Nếu… thì sao”</h3>
<ul>
<li><strong>Control plane chết thì sao?</strong> Proxy giữ cấu hình đã nhận nên lưu lượng đang chạy thường vẫn chạy; thứ bị ảnh hưởng là việc nhận cấu hình mới và cấp chứng chỉ mới. Nhưng chứng chỉ ngắn hạn (24 giờ ở Linkerd) mà không được đổi thì cuối cùng hết hạn — nên control plane vẫn phải được giám sát như dịch vụ quan trọng.</li>
<li><strong>Proxy hỏng thì sao?</strong> Với sidecar, proxy sai làm Pod đó mất khả năng gọi dù code khoẻ; readiness probe của bài 6.1 sẽ thấy Pod không phục vụ được. Hãy đặt request/limit CPU và RAM cho cả container proxy (bài 6.2).</li>
<li><strong>Bật STRICT mà quên một client thì sao?</strong> Client ngoài mesh bị cắt ở bắt tay, thấy lỗi kết nối chứ không phải 403 — như dòng “chứng chỉ do CA lạ cấp” ở mục 3.</li>
<li><strong>Dùng mesh xong NetworkPolicy có thừa không?</strong> Không: NetworkPolicy chặn ở tầng gói tin, ngay cả khi proxy bị bỏ qua; mesh phân quyền theo danh tính ở tầng ứng dụng. Hai lớp bổ sung nhau.</li>
</ul>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Tên lệnh cài đặt thay đổi theo phiên bản, nên hãy mở trang cài đặt chính thức của mesh bạn chọn (link ở cuối bài) và làm theo bản hiện hành; các lệnh dưới đây là phần kiểm tra bằng kubectl, ổn định hơn. Gợi ý Istio dùng sidecar cho dễ thấy; ambient làm sau.</p>
<pre><code class="language-bash"># 1. Tao namespace va ung dung (tu thu muc chay/k8s-12-3-service-mesh)
kubectl apply -f app.yaml
# 2. Bat tiem sidecar cho namespace (Istio), roi khoi dong lai de Pod co proxy
kubectl label namespace labflow-mesh istio-injection=enabled
kubectl rollout restart deployment -n labflow-mesh labflow-api-v1 labflow-api-v2
kubectl get pods -n labflow-mesh
# 3. Ep mTLS va phan quyen
kubectl apply -f istio-mtls.yaml
# 4. Chia 90/10
kubectl apply -f istio-canary.yaml
kubectl get virtualservice,destinationrule -n labflow-mesh
# 5. Kiem tra tu mot Pod khong co proxy (namespace khac, khong gan nhan)
kubectl create namespace khach-la
kubectl run curl --rm -it --image=busybox:1.36 -n khach-la -- wget -qO- -T 3 http://labflow-api.labflow-mesh:3000/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau bước 2, cột READY của mỗi Pod trong <code>labflow-mesh</code> là 2/2 (ứng dụng + proxy) và STATUS Running; Pod cũ đã bị thay bằng Pod mới. Bước 3 và 4: <code>kubectl apply</code> báo <code>created</code> cho từng đối tượng; <code>kubectl get virtualservice</code> liệt kê <code>labflow-api</code>. Bước 5 (Pod ngoài mesh, mode STRICT): lệnh <code>wget</code> báo lỗi kết nối hoặc hết thời gian, KHÔNG nhận được nội dung — giống dòng “chứng chỉ do CA lạ cấp / không có chứng chỉ” ở mục 3. Lưu ý: image <code>labflow-api:1.0.0</code> trong <code>app.yaml</code> là ảnh bạn tự build và nạp vào kind bằng <code>kind load docker-image</code> (bài 0.1); nếu chưa có thì thay bằng ảnh bạn có. <strong>Đạt khi:</strong> (a) READY 2/2 ở mọi Pod ứng dụng; (b) Pod trong <code>khach-la</code> không đọc được từ api khi STRICT; (c) khi bạn xoá <code>istio-mtls.yaml</code> (<code>kubectl delete -f istio-mtls.yaml</code>) thì Pod đó đọc được trở lại.</p></div>

<h3>10. Góc kẻ xấu và sự cố thật</h3>
<p><strong>Datadog, 08/03/2023</strong> (<a href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">blog chính thức</a>): một bản cập nhật bảo mật của systemd tự áp lên nhiều máy; khi systemd-networkd khởi động lại nó xoá các route do CNI Cilium quản lý, làm mất kết nối giữa các node ở nhiều vùng. Bài học cho mesh: mTLS, thử lại, chia lưu lượng đều nằm <em>trên</em> mạng cụm. Khi chính mạng đứt, mesh không cứu được — nó chỉ làm cho việc chẩn đoán thêm một tầng. Phòng: kiểm tra kết nối node–node và theo dõi thay đổi hệ điều hành như sự kiện lớn.</p>
<p><strong>CVE-2018-1002105</strong> (<a href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">issue kubernetes #71411</a>, 12/2018): lỗi xử lý nâng cấp kết nối ở API server cho phép leo thang quyền. Mesh không che được cái này — nó bảo vệ lưu lượng giữa các <em>workload</em>, không phải đường vào API server. Phòng: vá cụm đúng lịch (bài nâng cấp) và RBAC chặt (bài 8.1).</p>
<p><strong>Kẻ xấu trong cụm:</strong> nếu ai đó chiếm một Pod của <code>web</code> thì nó mang chứng chỉ hợp lệ của danh tính web, nên với luật ở mục 3 nó vẫn được GET/POST vào api. mTLS ngăn nghe lén và mạo danh từ <em>ngoài</em> mesh, không ngăn kẻ đã vào trong danh tính hợp lệ. Giảm thiệt hại: luật phân quyền hẹp (đúng phương thức, đúng đường), Pod Security và NetworkPolicy (chương 8).</p>
<p><strong>Sự cố của chính cuongthai.com:</strong> ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile khiến API chết 502 khoảng bảy phút. Hãy hỏi: mesh có chặn được không? Không. Proxy chuyển request đến các Pod; nếu Pod chạy ảnh hỏng thì lỗi vẫn là lỗi. Cái chặn được là readiness probe và rolling update (bài 6.1, 2.2) giữ Pod mới ngoài vòng nhận khách cho đến khi sẵn sàng. Mesh bổ sung thêm: canary 10% sẽ làm lỗi chỉ chạm 10% khách và hiện rõ trên bảng tỉ lệ lỗi theo version.</p>

<h3>11. cuongthai.com: một VPS vẫn đủ — và khi nào mới đáng</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS: nginx phía trước, frontend, backend, PostgreSQL, Redis trong cùng một mạng bridge của Docker. Từng việc của mesh, bạn đã làm thế nào ở đó: mã hoá nội bộ — không, vì cùng một máy, lưu lượng giữa container không ra khỏi VPS; thử lại và timeout — trong code Node hoặc cấu hình nginx; chia lưu lượng canary — khó, nên chỉ tráo container và smoke-test; đo đếm — log và metric ứng dụng. Với một VPS, một đội một người và ba service, mesh thêm một control plane, thêm proxy và thêm một tầng để gỡ lỗi mà không giải quyết việc nào đang đau. Chỉ khi bạn có nhiều đội, nhiều ngôn ngữ, cụm nhiều node, và yêu cầu pháp lý/khách hàng phải mã hoá + phân quyền theo danh tính cho mọi cuộc gọi nội bộ, mesh mới bắt đầu có lý. Bài 12.4 đi tiếp về cân đo chi phí đó.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Cấu hình mesh (PeerAuthentication, VirtualService, HTTPRoute…) nằm trong Git cùng manifest, được review như mã, và đưa lên bằng GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>) chứ không <code>kubectl apply</code> tay lên production.</li>
<li>Thường một đội platform sở hữu mesh và nâng cấp theo lịch; đội ứng dụng chỉ viết route cho service của mình. Mỗi bản mesh cũng có vòng đời hỗ trợ — kiểm trang phát hành.</li>
<li>Bật mTLS theo đường PERMISSIVE → STRICT từng namespace; dev xem được cấu hình ở production nhưng không sửa (RBAC chỉ đọc).</li>
<li>Runbook có mục riêng: “Pod READY 1/2”, “503 từ proxy”, “STRICT làm client cũ mất kết nối”; nâng cấp mesh luôn thử ở staging trước.</li>
<li>Trên dự án outsourcing (như ở FPT Software), cụm thường do khách hoặc đội hạ tầng quản; bạn nhiều khả năng <em>dùng</em> mesh có sẵn: hiểu được annotation tiêm sidecar và đọc được route là đủ cho tuần đầu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Intern/fresher: Service mesh giải quyết vấn đề gì?</span><span class="v">Mẫu: đưa mã hoá, thử lại, chia lưu lượng, quan sát cho cuộc gọi giữa các service ra một lớp proxy dùng chung, khỏi viết lại trong từng service. Đào sâu: “Vì sao không dùng thư viện?” — mesh không phụ thuộc ngôn ngữ và quản lý tập trung. Lỗi hay gặp: nhầm với Ingress (Ingress lo lưu lượng từ ngoài vào).</span></div>
<div class="kv"><span class="k">1–2 năm: mTLS khác TLS thường thế nào, và mTLS đã đủ để phân quyền chưa?</span><span class="v">Mẫu: TLS thường chỉ xác thực máy chủ, mTLS xác thực cả hai đầu bằng chứng chỉ; chưa đủ vì chỉ cho biết “ai”, cần thêm AuthorizationPolicy để quyết “được làm gì”. Đào sâu: “Chứng chỉ gắn với gì?” — ServiceAccount của Pod. Lỗi hay gặp: nói mTLS = phân quyền.</span></div>
<div class="kv"><span class="k">1–2 năm: Bật thử lại ở mesh có rủi ro gì?</span><span class="v">Mẫu: thử lại thao tác không idempotent gây ghi trùng; thử lại nhiều tầng nhân lượt gọi lên và dập dịch vụ đang yếu. Đào sâu: “Cách giảm?” — giới hạn ở một tầng, chỉ GET, timeout tổng, idempotency key. Lỗi hay gặp: nói thử lại luôn có lợi.</span></div>
<div class="kv"><span class="k">3+ năm: Sidecar và ambient khác gì, bạn chọn thế nào?</span><span class="v">Mẫu: sidecar là một proxy mỗi Pod; ambient dùng ztunnel mỗi node cho L4 và waypoint tuỳ chọn cho L7, nên ít proxy hơn và không cần rollout lại Pod. Đào sâu: “Rủi ro của ambient?” — mô hình mới hơn, phải kiểm độ chín và hỗ trợ trong phiên bản bạn dùng. Lỗi hay gặp: nói ambient “luôn tốt hơn”.</span></div>
</div>
<p>Kiến thức liên quan: bảo mật cụm sâu hơn ở khoá <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a>, vận hành canary ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>, đúng sai của thử lại ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Đứng ở thư mục <code>chay/k8s-12-3-service-mesh</code>, chạy <code>node 02-mtls-quyet-dinh.mjs</code> và xác nhận khối 3 giống output trong bài.</li>
<li>Mở <code>istio-mtls.yaml</code>, thêm <code>"DELETE"</code> vào <code>methods</code>, chạy lại 02: dòng <code>web … DELETE</code> phải đổi từ TỪ CHỐI sang CHO QUA.</li>
<li>Mở <code>istio-canary.yaml</code>, đổi weight thành 50/50 và <code>attempts</code> thành 0; chạy <code>node 04-proxy-that.mjs</code> và nhận xét: lượt tới v2 tăng, lỗi GET thấy bởi khách tăng.</li>
<li>Chạy <code>node 05-bao-nhieu-lan-goi.mjs 4</code> (thử lại 4 lần mỗi tầng) và ghi lại con số ở tầng 3.</li>
</ol><p><strong>Đạt khi:</strong> (a) bước 2 làm dòng DELETE thành CHO QUA; (b) ở bước 3, số lượt tới v2 lớn hơn 150 trên 400 request GET; (c) ở bước 4, tầng 3 in ra 125.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service mesh (lưới service)</span><span class="v">Lớp hạ tầng xử lý cuộc gọi giữa các service bằng proxy, không sửa code ứng dụng.</span></div>
<div class="kv"><span class="k">Data plane / control plane (mặt phẳng dữ liệu / điều khiển)</span><span class="v">Proxy chuyển byte / chương trình trung tâm cấp chứng chỉ và đẩy cấu hình.</span></div>
<div class="kv"><span class="k">Sidecar (xe phụ)</span><span class="v">Container proxy chạy cùng Pod với ứng dụng.</span></div>
<div class="kv"><span class="k">Ambient (không sidecar)</span><span class="v">Chế độ Istio dùng ztunnel mỗi node (L4) và waypoint (L7) thay vì proxy mỗi Pod.</span></div>
<div class="kv"><span class="k">mTLS (TLS hai chiều)</span><span class="v">Cả hai đầu trình chứng chỉ nên biết nhau là ai.</span></div>
<div class="kv"><span class="k">East-west / north-south (đông–tây / bắc–nam)</span><span class="v">Lưu lượng giữa service trong cụm / từ ngoài vào cụm.</span></div>
<div class="kv"><span class="k">Canary (chim hoàng yến)</span><span class="v">Thả bản mới cho một phần nhỏ khách trước, như 90/10.</span></div>
<div class="kv"><span class="k">GAMMA</span><span class="v">Sáng kiến dùng Gateway API cho mesh: route gắn thẳng vào Service.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mesh đặt proxy cạnh mỗi service để xử lý mã hoá, thử lại, chia lưu lượng và đo đếm; control plane cấp chứng chỉ và đẩy cấu hình.</li>
<li>Sidecar là proxy mỗi Pod (phải rollout lại sau khi bật); ambient dùng ztunnel mỗi node và waypoint khi cần L7.</li>
<li>mTLS chứng minh danh tính (gắn với ServiceAccount); phân quyền cần AuthorizationPolicy hay tương đương; triển khai PERMISSIVE trước, STRICT sau.</li>
<li>Thử lại giảm lỗi nhưng ghi trùng với thao tác không idempotent và nhân lên qua nhiều tầng.</li>
<li>Chia 90/10 viết được bằng VirtualService, HTTPRoute của Linkerd hoặc HTTPRoute Gateway API gắn Service (GAMMA); mesh chia nhưng người phải nhìn số.</li>
<li>Với một VPS và vài service, nginx cộng code Node thường đủ; mesh đáng khi có nhiều đội, nhiều ngôn ngữ và yêu cầu danh tính nội bộ.</li>
</ul>
<a class="link-card" href="https://istio.io/latest/docs/ambient/overview/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Istio — Ambient mode overview</span><span class="lc-sub">ztunnel, waypoint và HBONE theo tài liệu chính thức.</span></span></a>
<a class="link-card" href="https://linkerd.io/2/features/automatic-mtls/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">Linkerd — Automatic mTLS</span><span class="lc-sub">mTLS mặc định, chứng chỉ 24 giờ, danh tính theo ServiceAccount.</span></span></a>
<a class="link-card" href="https://linkerd.io/2/tasks/traffic-shifting/" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">Linkerd — Traffic shifting</span><span class="lc-sub">Chia lưu lượng bằng HTTPRoute và weight.</span></span></a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/concepts/gamma/" target="_blank" rel="noopener"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Gateway API — GAMMA</span><span class="lc-sub">Dùng Gateway API cho mesh: route gắn thẳng vào Service.</span></span></a>
</div>
`,
    },
    {
      title: "12.4 — Do you need a mesh — and the enterprise Kubernetes distributions you may meet (OpenShift, Rancher)|||12.4 — Có cần mesh không — và các bản Kubernetes doanh nghiệp có thể gặp (OpenShift, Rancher)",
      slug: "k8s-12-4-mesh-hay-khong",
      type: "LESSON",
      isFreePreview: true,
      description: "Biết service mesh tốn gì (vận hành, tài nguyên, độ trễ), khi nào NetworkPolicy cộng thư viện là đủ, OpenShift và Rancher khác Kubernetes gốc ở đâu, với mô phỏng và demo chạy thật trên máy.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.4 — Do you need a mesh — and the enterprise Kubernetes distributions (OpenShift, Rancher)|||12.4 — Có cần mesh không — và các bản Kubernetes doanh nghiệp (OpenShift, Rancher)
      content: `${SL('k8s-12-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · Choosing tools and recognising Kubernetes distributions</span>
<h2>Most systems do not need a mesh yet: try NetworkPolicy and libraries first, then pay the mesh's operating cost — and learn where OpenShift and Rancher differ from plain Kubernetes</h2>
<p class="lead">Lesson 12.3 showed what a service mesh can do. This lesson answers the question people meet more often at work: "should our team use one?" By the end you can build a decision table with numbers, estimate the resource cost of sidecars, measure what each proxy layer costs, use NetworkPolicy and Node libraries instead of a mesh when they are enough, and read an OpenShift or Rancher cluster at your company without surprises.</p>
<p>This lesson builds on <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">lesson 12.3 (service mesh)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy in lesson 8.2</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security in lesson 8.3</a>. Every program here runs without a cluster and needs only Node 22 or newer (simulations and calculations use the js-yaml package provided in the lab). The parts that need a real cluster use the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Output was measured on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ wherever timing is involved.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — Retries, backoff and timeouts</a>: retrying is only safe for operations that are harmless to repeat (idempotent), and it needs a timeout and backoff so you do not pile more load onto a struggling service. In section 3 you will see that same lesson in a few lines of Node, with no mesh.</p></div>

<h3>1. Two questions in one lesson</h3>
<p><strong>Analogy:</strong> a restaurant chain. The manager hears "big chains hire a private courier for every kitchen team" (that is the mesh). A wise manager asks first: "is it a problem if kitchens just phone each other? Are the internal doors locked properly?" A courier has a salary, needs a seat, and adds one more leg to every trip. A <strong>enterprise Kubernetes distribution</strong> is like the chain being bought by a corporation: the kitchens and menus are still yours, but the corporation adds house rules (who may open the storeroom, who may use the big stove) and renames a few things.</p>
<p>The lesson answers two questions: <strong>(A)</strong> when a mesh is worth the money and when NetworkPolicy plus a library is enough; <strong>(B)</strong> when you start a job and meet a cluster that is not "plain Kubernetes" (Red Hat's OpenShift, SUSE's Rancher), what stays the same and what differs.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Step 4 · Service mesh</span><span class="lz-v">automatic mTLS + retries + traffic splitting + observability, paid for with a proxy in every Pod (or every node) and one more system to operate</span></div>
<div class="lz-layer"><span class="lz-k">Step 3 · Gateway/Ingress + libraries in code</span><span class="lz-v">routing at the edge; retries, timeouts and logging inside the application</span></div>
<div class="lz-layer"><span class="lz-k">Step 2 · NetworkPolicy</span><span class="lz-v">internal doors: who may connect to whom, at the IP/port level</span></div>
<div class="lz-layer"><span class="lz-k">Step 1 · Service + DNS + RBAC + Pod Security</span><span class="lz-v">the base you learned in chapters 3 and 8</span></div>
</div>
<p>How to read the diagram: go from the bottom up and stop at the first step that solves your REAL problem. Each higher step is more expensive and harder to debug.</p>

<h3>2. What a mesh costs: operations, resources and latency</h3>
<p>There are three kinds of price. Name them so that when someone says "let's install a mesh for safety" you know what is being bought.</p>
<p><strong>Operating price (people).</strong> A mesh is one more system in the cluster, with its own control plane, its own versions to upgrade alongside Kubernetes, and its own certificates to rotate. Whenever two services cannot talk, the list of suspects grows: the application, the Service, DNS, NetworkPolicy, <em>and</em> the mesh proxy at both ends. In the sidecar style the proxy must start before the application, and a Job that finishes also needs a way to stop its proxy — details you saw in lesson 12.3. There is one more price: <em>how the project is released</em>. According to Linkerd's releases page, since February 2024 the Linkerd open-source project no longer provides stable release artifacts itself; the vendors around Linkerd do that, while "edge" releases stay open source and come out about weekly. What it means for you: before choosing a mesh, read its releases page and licence AT THE TIME you choose, because this changes from year to year.</p>
<p><strong>Resource price (CPU, RAM).</strong> The sidecar style adds a proxy to EVERY Pod. Istio's performance page states: in Istio 1.24, at 1000 HTTP requests per second of 1 KB each with mTLS on, one two-thread sidecar uses about 0.20 vCPU and 60 MB of RAM. Run that arithmetic on LabFlow's own <code>app.yaml</code> (nine Pods). This is an <strong>estimate</strong>, not a measurement: the assumptions are in the first line of the output, so change the two constants and run it again.</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — giả định: mỗi sidecar ~0,20 vCPU và ~60 MB RAM ở tải 1000 req/s
  web       2 Pod
  api       3 Pod
  worker    2 Pod
  postgres  1 Pod
  redis     1 Pod
Tổng Pod: 9
Thêm nếu mỗi Pod có sidecar: 1.80 vCPU, 540 MB RAM
Lưu ý: 0,20 vCPU chỉ đúng ở tải 1000 req/s; Pod ít việc dùng ít hơn. RAM phụ thuộc cấu hình mesh phải nhớ.
So với VPS 6 GB RAM của cuongthai.com: 8.8% RAM chỉ cho proxy (tính theo 6144 MB).</div>
<p>For LabFlow mini, an extra 540 MB of RAM sounds small. But multiply by 40 services with 5 Pods each — recompute it in <code>02-chi-phi-sidecar.mjs</code>. And cuongthai.com's VPS has only 6 GB: roughly a tenth of its RAM just to run proxies. The ambient style (no sidecar, proxies shared per node) reduces this, in exchange for other components; Istio's performance page measures those separately too — read it for the version you use.</p>
<p><strong>Latency price.</strong> Each proxy on the path is one more leg: accept a connection, read the request, pick a target, open or reuse a connection, forward. In the sidecar style a single call crosses TWO proxies (caller side and receiver side). The authoring machine has no Envoy, so below is a toy proxy written in Node: its absolute numbers do NOT represent a real mesh and only prove "more legs means more work". One run, 2000 sequential requests per line:</p>
<div class="out">Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy, 2000 yêu cầu tuần tự mỗi dòng — máy bạn sẽ khác
trực tiếp (0 hop)  p50 0.046 ms   p99 0.108 ms
qua 1 proxy        p50 0.104 ms   p99 0.202 ms
qua 2 proxy        p50 0.156 ms   p99 0.284 ms</div>
<p>Read the shape, not the numbers: each leg adds a roughly constant amount, and the tail (p99) grows too. For a real mesh the yardstick is yours: Istio's page says latency is an important consideration because the proxy sits on the data path; measure p50/p99 of YOUR OWN service before and after enabling the mesh, then decide. If a user call passes through 5 services in a row, the legs add up 5 times.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">No mesh</span><span class="lz-t">web → api</span><span class="lz-d">One connection. A failure can only be in web, the network or api.</span></div>
<div class="lz-step"><span class="lz-k">Sidecar</span><span class="lz-t">web → proxy → proxy → api</span><span class="lz-d">Two proxies added; each costs CPU/RAM and each can be misconfigured.</span></div>
<div class="lz-step"><span class="lz-k">Ambient</span><span class="lz-t">web → ztunnel (node) → ztunnel → api</span><span class="lz-d">Proxies shared per node; layer-7 rules need an extra waypoint.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a mesh is free because it is open source".</strong> The licence is free, but CPU/RAM for proxies, upgrade time and the extra debugging layer are not. How to avoid it: before installing, write down exactly one problem the mesh will solve (for example "the customer requires every internal call to be encrypted"), and set an exit criterion in case it does not.</p></div>

<h3>3. When NetworkPolicy plus a library is enough</h3>
<div class="callout ok"><p>Recap from <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>: NetworkPolicy is the "internal door"; a Pod selected by no policy accepts every connection, a selected Pod accepts only what matches a rule. It needs a CNI (network plugin) that enforces it. This lesson only reuses it for comparison with a mesh and does not re-teach the syntax.</p></div>
<p>Split the needs of a system like LabFlow into separate jobs, then see which cheapest tool does each one:</p>
<table><thead><tr><th>Need</th><th>Can NetworkPolicy + a library do it?</th><th>You need a mesh when</th></tr></thead><tbody>
<tr><td>Only <code>api</code> may reach PostgreSQL</td><td>Yes: a rule by Pod label and port</td><td>Rarely</td></tr>
<tr><td>Block unknown Pods in the same namespace</td><td>Yes: default-deny plus allow rules</td><td>Rarely</td></tr>
<tr><td>Retries, timeouts, a log line for every call</td><td>Yes: a few lines of code (see the demo below)</td><td>Many languages, and you cannot change all the code at once</td></tr>
<tr><td>Let <code>web</code> send only <code>GET</code>, forbid <code>DELETE</code></td><td>NO: NetworkPolicy sees only IPs and ports</td><td>You need layer-7 rules by identity — or check inside the API itself</td></tr>
<tr><td>Encrypt every internal call, with audit evidence</td><td>NO: NetworkPolicy does not encrypt</td><td>A mandatory requirement that is hard to enforce evenly with in-app TLS</td></tr>
<tr><td>Send 10% of traffic to a new version</td><td>Partly: Gateway API splits at the edge; Argo Rollouts</td><td>Splitting between service and service</td></tr>
</tbody></table>
<p>The two runnable demos below are the two halves of the answer "enough". First half: a <strong>simulation</strong> of the NetworkPolicy evaluator reading this lesson's own <code>netpol.yaml</code> (default-deny plus three allow rules). It keeps the rules from the NetworkPolicy documentation page and SKIPS egress, namespaceSelector, ipBlock and a real CNI.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
      ports:
        - protocol: TCP
          port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-postgres
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: postgres}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-and-worker-to-redis
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: redis}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
        - podSelector:
            matchLabels: {app: worker}
      ports:
        - protocol: TCP
          port: 6379</code></pre>
<pre><code class="language-javascript">function choPhep(nguon, dich, cong) {
  const chon = pol.filter((p) =&gt; (p.spec.policyTypes ?? []).includes('Ingress') &amp;&amp; khop(p.spec.podSelector, dich.nhan));
  if (chon.length === 0) return 'CHO (không policy nào chọn Pod đích)';
  for (const p of chon) for (const r of p.spec.ingress ?? []) {
    const nguonOk = (r.from ?? []).some((f) =&gt; khop(f.podSelector, nguon.nhan));
    const congOk = (r.ports ?? []).some((q) =&gt; q.port === cong &amp;&amp; (q.protocol ?? 'TCP') === 'TCP');
    if (nguonOk &amp;&amp; congOk) return &#96;CHO (luật &#36;{p.metadata.name})&#96;;
  }
  return 'CHẶN (Pod đích bị chọn, không luật nào khớp)';
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
web     -&gt; api     :3000  CHO (luật web-to-api)
web     -&gt; postgres:5432  CHẶN (Pod đích bị chọn, không luật nào khớp)
api     -&gt; postgres:5432  CHO (luật api-to-postgres)
worker  -&gt; postgres:5432  CHẶN (Pod đích bị chọn, không luật nào khớp)
worker  -&gt; redis   :6379  CHO (luật api-and-worker-to-redis)
web     -&gt; redis   :6379  CHẶN (Pod đích bị chọn, không luật nào khớp)
api     -&gt; api     :3000  CHẶN (Pod đích bị chọn, không luật nào khớp)
web     -&gt; api     :22    CHẶN (Pod đích bị chọn, không luật nào khớp)
--- tầng 7: cùng cặp web -&gt; api:3000, ba yêu cầu khác nhau ---
GET /rooms       CHO (luật web-to-api)  (NetworkPolicy không thấy phương thức)
POST /rooms      CHO (luật web-to-api)  (NetworkPolicy không thấy phương thức)
DELETE /rooms/7  CHO (luật web-to-api)  (NetworkPolicy không thấy phương thức)</div>
<p>Read the result: <code>web → postgres</code> is blocked even in the same namespace — exactly what you want when <code>web</code> is compromised. But the last three lines show the limit: GET, POST and DELETE on the same web → api:3000 pair are all allowed. NetworkPolicy does not look inside the request. To forbid DELETE from <code>web</code>, check permissions in the API itself (the web security course covers this), or use a mesh's layer-7 rules.</p>
<p>Second half: a library in code. A real Node server answers 503 on the first two tries; the client uses <code>fetch</code> with <code>AbortSignal.timeout</code>, retries only GET, and backs off 10 then 20 ms. This is the core function (the whole script is <code>06-thu-vien.mjs</code>):</p>
<pre><code class="language-javascript">async function goi(url, opt = {}, { thuLai = 3, timeoutMs = 100 } = {}) {
  const lai = (opt.method ?? 'GET') === 'GET' ? thuLai : 0;
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(timeoutMs) });
      if (r.status &lt; 500 || i &gt;= lai) return &#96;HTTP &#36;{r.status} sau &#36;{i + 1} lượt&#96;;
    } catch (e) { if (i &gt;= lai) return &#96;LỖI &#36;{e.name} sau &#36;{i + 1} lượt&#96;; }
    await new Promise((r) =&gt; setTimeout(r, 10 * 2 ** i));
  }
}</code></pre>
<div class="out">GET  /rooms   -&gt; HTTP 200 sau 3 lượt
POST /rooms   -&gt; HTTP 503 sau 1 lượt
GET  /cham    -&gt; LỖI TimeoutError sau 2 lượt
Số lần server thực sự nhận POST /rooms: 1</div>
<p>Three lines, three lessons: GET is retried until 200 (3 tries); POST goes out once and the 503 is returned straight to the caller — the server counted exactly one POST, because retrying a write without an idempotency key may write twice; and <code>/cham</code> hits the 100 ms timeout on both tries instead of hanging forever. A mesh does the same at the proxy, but you can do it in code at almost zero cost — as long as there is ONE shared calling function, not three different styles scattered around.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a NetworkPolicy that exists but does nothing.</strong> The Kubernetes documentation says it plainly: creating a NetworkPolicy object without a controller that implements it has no effect, and you need a networking solution (CNI) that supports NetworkPolicy. Your local cluster may be in exactly that state. How to avoid it: ALWAYS test with an "intruder" Pod (section 9) — until you have seen it blocked, you are not protected.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">What is the real problem?</span><span class="lz-d">Write exactly one sentence: "the customer requires internal encryption", "several teams need traffic splitting"…</span></div>
<div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Does a cheaper step solve it?</span><span class="lz-d">NetworkPolicy, a library, Gateway API, permission checks in the API.</span></div>
<div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Is there a team to run the mesh?</span><span class="lz-d">Who is on call when a proxy fails, who upgrades it alongside the cluster?</span></div>
<div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">Measure before and after</span><span class="lz-d">p50/p99, CPU/RAM; if errors do not drop or the requirement is not met, remove it.</span></div>
</div>

<h3>4. When a mesh is REALLY worth it</h3>
<p>The mesh is not "bad". It is worth it when several of these hold together: there are many teams and languages (Node, Java, Python…) so a shared library cannot be imposed on everyone; encryption and service-to-service identity are mandatory and must be provable; you need layer-7 rules by identity (service A may only POST to one path); you need traffic splitting, retries and measurement that are consistent across dozens of services; and someone is assigned to operate the mesh. A missing operating team is the most common reason meshes fail in practice: it works on day one, then nobody upgrades it.</p>
<p>As a backend developer at a company working for customers (like an outsourcing project), a mesh is quite likely already installed by the platform team. Your job then is to <em>recognise</em> it (section 9, first command), know that your Pod has an extra proxy, and know why a request got rejected.</p>

<h3>5. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CNI plugin on every node</div><div class="lz-nsub">Enforces NetworkPolicy. If the CNI does not support it, your policy is just paper.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Stores NetworkPolicy, Route and the mesh's CRDs. Meshes and enterprise distributions both add objects here.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime</div><div class="lz-nsub">Runs the application container and (sidecar style) the proxy container in the same Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Admission (the intake gate)</div><div class="lz-nsub">Injects sidecars automatically; on OpenShift it is also where the platform's security rules decide whether a Pod may run.</div></div></div>
</div>

<h3>6. How OpenShift differs from plain Kubernetes</h3>
<p><strong>OpenShift</strong> is Red Hat's container platform built on Kubernetes; <strong>OKD</strong> is its community edition. Your application is still Pods, Deployments, Services, ConfigMaps, Secrets — exactly what you already learned. The differences lie in the platform layers built on top, and above all in <em>stricter defaults</em>. The table is a map to check against the Red Hat documentation for the exact version you meet (documentation changes between versions, so I do not copy version numbers or default counts).</p>
<table><thead><tr><th>Topic</th><th>Plain Kubernetes</th><th>OpenShift (a map to check against)</th></tr></thead><tbody>
<tr><td>Command-line tool</td><td><code>kubectl</code></td><td><code>oc</code>, accepts the familiar commands and adds its own (login, create project…)</td></tr>
<tr><td>Partitioning</td><td>Namespace</td><td>Project, wraps a Namespace and adds management information</td></tr>
<tr><td>Exposing HTTP</td><td>Ingress or Gateway API</td><td>Route (an OpenShift-specific object) handled by the platform's router; Ingress still exists</td></tr>
<tr><td>What a container may do</td><td>Pod Security Standards (lesson 8.3)</td><td>Security Context Constraints (SCC): by default no root, UIDs assigned by the platform per project</td></tr>
<tr><td>Installing software with a lifecycle</td><td>Helm, manifests</td><td>OperatorHub and Operator Lifecycle Manager</td></tr>
<tr><td>Images and builds</td><td>An external registry, your CI</td><td>Built-in registry and ImageStream; in-cluster build styles exist</td></tr>
<tr><td>Cluster upgrades</td><td>You orchestrate them (lesson 10)</td><td>The platform orchestrates upgrades including the node operating system</td></tr>
</tbody></table>
<p><strong>Not verified:</strong> none of the rows above has been checked against Red Hat's documentation for a specific version; cross-check before you rely on them (see the OKD/OpenShift documentation link at the end of the lesson).</p>
<p>What affects YOU most is the row about what a container may do. Many images from Docker Hub (such as the default <code>nginx</code>) run as root and listen on port 80 — on a platform that forbids root, the Pod will not start, or starts and then fails with permission errors on file writes. The cure is to write "portable" manifests from the start: no hard-coded <code>runAsUser: 0</code>, <code>runAsNonRoot: true</code>, drop all capabilities, ports 1024 and above, writable directories as volumes. That is also the restricted profile of Pod Security Standards, so such a manifest is clean on a normal cluster too. The simulation below checks two Deployments against 5 conditions of the restricted profile in the Kubernetes docs (runAsNonRoot, no runAsUser=0, no privilege escalation, drop all capabilities, seccomp); the "port &lt; 1024" line in the output is this lesson's own heuristic (root nginx needs a port ≥ 1024 once it runs as non-root), NOT a restricted-profile condition, and is labelled separately; "do not pin a fixed UID" is experience to confirm in Red Hat's documentation, and the simulation does not rebuild real SCC.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-portable
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: {app: api-portable}
  template:
    metadata:
      labels: {app: api-portable}
    spec:
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: labflow-api:1.0.0
          ports:
            - containerPort: 3000
          securityContext:
            allowPrivilegeEscalation: false
            capabilities:
              drop: [ALL]</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/ (5 điều kiện của profile restricted + 1 heuristic của bài, có ghi rõ)
portable-ok.yaml / api-portable: đạt
portable-root.yaml / nginx-root: KHÔNG di động — 6 điểm
   - nginx: runAsNonRoot chưa là true
   - nginx: runAsUser=0 (root)
   - nginx: allowPrivilegeEscalation chưa là false
   - nginx: chưa drop ALL capabilities
   - nginx: seccompProfile chưa đặt RuntimeDefault
   - nginx: [heuristic của bài, ngoài restricted] cổng 80 &lt; 1024 (cần quyền đặc biệt khi không root) — đổi sang cổng ≥ 1024</div>
<div class="callout warn"><p><strong>Simulation ≠ real OpenShift.</strong> The program above only reads manifests and checks a set of Pod Security Standards conditions. It does not know which SCC is assigned to your project, and it does not replace testing on a real cluster. The right test: use a trial OpenShift project (for example OpenShift Local or OKD) when your company gives you access.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it ran on kind, so it will run on OpenShift".</strong> A kind cluster does not block root, so an image that runs as root works fine; move it to a platform that blocks root and it breaks. How to avoid it: put the "restricted" check into CI (lessons 7.3 and 8.3), and test the image with <code>docker run --user 12345</code> using an unusual UID before pushing.</p></div>
<div class="callout danger"><p>Do not fix permission errors by asking an admin to grant the "anyuid" or "privileged" SCC to the whole project. You would be removing the very protection the platform turned on for you. Fixing the image (UID, directory permissions) is the right way.</p></div>

<h3>7. Rancher, K3s, RKE2 and managed clusters: who is who</h3>
<p>The names are easy to mix up, so separate them by ROLE:</p>
<table><thead><tr><th>Name</th><th>What it is</th><th>Use it when</th></tr></thead><tbody>
<tr><td>Rancher</td><td>A tool to MANAGE many clusters (one console, shared login and permissions); it sits on top of Kubernetes and is not a separate Kubernetes build; developed by SUSE</td><td>The company has many clusters in many places</td></tr>
<tr><td>K3s</td><td>A conformant Kubernetes build packaged as one binary or a small image; default datastore is sqlite3</td><td>Small machines, edge, experiments, a small VPS</td></tr>
<tr><td>RKE2</td><td>Rancher's Kubernetes build aimed at security and compliance (meets CIS, has a FIPS 140-2 mode)</td><td>Data centres that need strict security standards</td></tr>
<tr><td>EKS, GKE, AKS</td><td>Managed clusters from cloud providers (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a>)</td><td>You do not want to run the control plane yourself</td></tr>
</tbody></table>
<p>The consequence for someone starting work: Rancher is often the "front door" — you log in there, pick a cluster, download a kubeconfig, then use <code>kubectl</code> as usual. K3s deserves a note for cuongthai.com: if one day you want to try Kubernetes on ONE small VPS, K3s was made for that size (but read section 11 first).</p>
<p>What is true for OpenShift, Rancher and managed clusters alike: they claim to be conformant Kubernetes, so the core API (Pod, Deployment, Service…) works as you learned. What differs is the layer around it. A common beginner mistake is to assume the platform's own objects exist in other clusters — Route, SCC and ImageStream exist only on OpenShift. When writing manifests that must run in several places, use the core API (Ingress/Gateway API, Pod Security) and avoid platform-specific objects unless required.</p>

<h3>8. "What if…"</h3>
<ul>
<li><strong>What if</strong> a customer's contract demands "encrypt every internal connection"? That is a real, concrete problem and a legitimate reason to consider a mesh. Still compare with alternatives (TLS to each database, cert-manager), then choose by measurement and by who can operate it.</li>
<li><strong>What if</strong> one service becomes much slower after enabling the mesh? Measure each leg: p50/p99 straight to the Pod versus through the proxy; check whether the proxy has enough CPU (a limit set too low makes the proxy a bottleneck).</li>
<li><strong>What if</strong> NetworkPolicy blocks DNS too? With egress policies (rules for outgoing traffic) remember to allow Pods to reach CoreDNS, otherwise service names do not resolve. The ingress policies in this lesson do not have that problem.</li>
<li><strong>What if</strong> your company uses OpenShift and you are used to <code>kubectl</code>? Most of it works, but login usually goes through <code>oc login</code>; platform-specific objects need <code>oc</code> or <code>kubectl</code> with the exact resource name.</li>
<li><strong>What if</strong> you only have one VPS? See section 11: most reasons to use a mesh do not apply.</li>
</ul>

<h3>9. Step-by-step on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Step 1: check whether an unfamiliar (company) cluster has a mesh or a special platform — three read-only commands:</p>
<pre><code class="language-bash">kubectl get crd | grep -i -E "istio|linkerd|gateway"
kubectl get ns
kubectl get pods -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> on a fresh kind cluster the first command prints no line containing istio or linkerd (no mesh); you may see a CRD with gateway in its name if you installed Gateway API in chapter 3. The second command lists the default namespaces such as <code>default</code> and <code>kube-system</code>. The third lists system Pods (CoreDNS, kube-proxy, controllers…) with STATUS Running. On a company cluster with a mesh you will see the mesh's CRDs and namespaces. <strong>Done when:</strong> you can answer "does this cluster have a mesh?" using only three read commands.</p></div>
<p>Step 2: test NetworkPolicy with an "intruder" Pod. Run the commands from the <code>chay/k8s-12-4-mesh-hay-khong/</code> directory (where <code>netpol-thu.yaml</code> lives), or give the full path to the file. Use the file <code>netpol-thu.yaml</code> (already re-read by <code>01-doc-yaml.mjs</code>, so valid). The first two <code>wget</code> commands run BEFORE the policy is applied, the last two AFTER.</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl -n labflow run api --image=nginx:1.27 --port=80 --labels=app=api
kubectl -n labflow run web --image=busybox:1.36 --labels=app=web -- sleep 3600
kubectl -n labflow run intruder --image=busybox:1.36 --labels=app=intruder -- sleep 3600
kubectl -n labflow expose pod api --port=80
kubectl -n labflow wait --for=condition=Ready pod --all --timeout=120s
kubectl -n labflow exec web -- wget -qO- -T 3 http://api
kubectl -n labflow exec intruder -- wget -qO- -T 3 http://api
kubectl apply -f netpol-thu.yaml
kubectl -n labflow exec web -- wget -qO- -T 3 http://api
kubectl -n labflow exec intruder -- wget -qO- -T 3 http://api
kubectl delete namespace labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> before the policy is applied, both <code>wget</code> commands (from <code>web</code> and from <code>intruder</code>) print the nginx welcome page. After applying: the command from <code>web</code> still prints the welcome page; the one from <code>intruder</code> times out after 3 seconds and reports a connection error, with NO page received. <strong>If intruder can still read it</strong>, the CNI of your kind cluster does not enforce NetworkPolicy — exactly what the documentation warns about; then the cluster needs to be built with another CNI (kind lets you disable the default CNI in its config file), and you should check the kind documentation for your version. The last command deletes the namespace to clean up. <strong>Done when:</strong> web gets through, intruder is blocked — or you can state the correct reason the CNI does not enforce policy.</p></div>

<h3>10. The attacker's corner and real incidents</h3>
<p>Every network layer you add is a layer that can break. Three real cases with sources:</p>
<ul>
<li><strong>Datadog, 08/03/2023</strong> (Datadog's official blog): a systemd security update was applied automatically to many virtual machines; when systemd-networkd restarted (Ubuntu 22.04, systemd v249) it deleted routes managed by the Cilium CNI, cutting connectivity between nodes in several regions. Lesson for this lesson: the cluster's network layer is the most fragile part, and a mesh or NetworkPolicy sits ON TOP of it; adding layers does not protect you from failures below. Prevention: roll out updates in small batches and check node-to-node connectivity right after.</li>
<li><strong>Reddit "Pi-Day", 14/03/2023</strong> (RedditEng; listed on k8s.af): an outage of many hours after upgrading a cluster from 1.23 to 1.24, involving the Calico CNI and a node label that no longer exists in the new version. Prevention: rehearse the upgrade on a cluster like production and read the release notes for changed labels and APIs.</li>
<li><strong>CVE-2018-1002105</strong> (Kubernetes issue #71411, 12/2018): a flaw in connection-upgrade handling in the API server allowed privilege escalation, rated critical (the highest severity level). Lesson: a mesh's mTLS protects calls between application Pods; it does NOT hide a hole in the control plane itself. Prevention: apply Kubernetes patches on time (each version lives about a year).</li>
</ul>
<p>The attacker's corner: suppose an attacker takes over the <code>web</code> Pod. Without NetworkPolicy, it probes PostgreSQL and Redis directly. With default-deny, it can only touch the ports you opened, so the damage stays in a small radius. That is the biggest value of step 2, and a mesh does not replace it.</p>

<h3>11. cuongthai.com: one VPS is still enough — and when it becomes worth it</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one 6 GB VPS, with Next.js, Express, PostgreSQL and Redis. Look at the table in section 3: internal calls travel over one machine's Docker network; "internal encryption" is nearly meaningless when everything sits on one machine; retries and timeouts live in the Express/Next.js code; nginx does the routing. The roughly 9 Pods × 60 MB for proxies estimated in section 2 already take about a tenth of the RAM, while the site's real incidents (exit 137 from running out of RAM, a full disk, the wrong image swapped in and a 502) are build and resource problems that a mesh cannot fix. The straight conclusion: for cuongthai.com a mesh is a cost that buys nothing. The worthwhile work is the guards you already have: a smoke test after deploy, scheduled disk cleanup, and measurement.</p>
<p>A mesh starts to pay off when many teams build dozens of services in several languages, there are audit requirements for encryption and identity, and someone is responsible for operating it.</p>

<h3>How it works at a company</h3>
<ul>
<li>"Do we use a mesh" is a platform decision with a decision record (reason, alternatives, exit criteria), not a decision of one application team.</li>
<li>NetworkPolicy manifests live in Git next to the Deployment and are reviewed like code; every namespace has default-deny.</li>
<li>dev/staging/prod are separated by namespace or by cluster; mesh policies and SCC are tried in staging first.</li>
<li>Deploys go through CI or GitOps (a <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security check</a> runs in CI), never a hand-run <code>kubectl apply</code> to production; permissions by role, developers read-only on production.</li>
<li>The runbook for CrashLoopBackOff and OOMKilled gains a line: "does the Pod have a sidecar? which container died?" (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">lesson 9.4</a>).</li>
<li>Cluster and mesh upgrades follow a schedule, because each Kubernetes version is supported for only about a year; track resource cost per namespace, including the proxies' share.</li>
</ul>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>(Intern/fresher) "What is a service mesh for?"</strong> Sample: put a proxy next to each service to encrypt, retry, split traffic and measure without changing code. Follow-up: "What is the cost?" — extra CPU/RAM, extra legs, one more system to operate. Common mistake: listing only the benefits, not the price.</li>
<li><strong>(Fresher) "What does NetworkPolicy do, and what does a mesh do better?"</strong> Sample: NetworkPolicy blocks by label and port at the IP/port level, very cheap; it does not encrypt and cannot see the HTTP method. Follow-up: "You created a policy but nothing is blocked — why?" — the CNI does not enforce it. Mistake: thinking that creating it makes you safe.</li>
<li><strong>(1–2 years) "Your system has 6 services; should you install a mesh?"</strong> Sample: ask what the real problem is; try NetworkPolicy and libraries first; measure before and after; is there a team to operate it? Follow-up: "When would you change your mind?" — a mandatory encryption requirement or many teams/languages. Mistake: answering "yes" because meshes are fashionable.</li>
<li><strong>(3+ years) "The image runs on a normal cluster but fails with permission errors on OpenShift: what do you do?"</strong> Sample: read the Pod's logs and events; the image runs as root or writes to a path it has no rights to; fix the image (arbitrary UID, group-writable directories), do not ask for the anyuid SCC. Follow-up: "Why does the platform block root?" — container escape. Mistake: asking for broad rights to get it over with.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/k8s-12-4-mesh-hay-khong/02-chi-phi-sidecar.mjs</code>; change the <code>replicas</code> in <code>app.yaml</code> (for example api to 10) and run again: the total proxy RAM must change.</li>
<li>Run <code>04-netpol-mo-phong.mjs</code>; add to <code>netpol.yaml</code> a rule that lets worker reach postgres on port 5432, run again and watch the worker → postgres line change to allowed.</li>
<li>Run <code>05-di-dong.mjs</code>; edit <code>portable-root.yaml</code> until every item in the list disappears (change the port, add a securityContext).</li>
<li>If you have a kind cluster: do the commands in section 9 and write down what <code>intruder</code> got before and after.</li>
</ol><p><strong>Done when:</strong> (a) the computed total RAM changes in step with the replicas you edited; (b) the worker → postgres line goes from blocked to allowed; (c) <code>portable-root.yaml</code> prints a pass after your edits. With a kind cluster: intruder is blocked after the policy, or you state the right cause.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service mesh</span><span class="v">a proxy layer that handles encryption, retries, traffic splitting and measurement between services.</span></div>
<div class="kv"><span class="k">Sidecar</span><span class="v">a proxy container placed in the same Pod as the application.</span></div>
<div class="kv"><span class="k">NetworkPolicy</span><span class="v">rules that allow connections by label and port; needs a CNI that enforces them.</span></div>
<div class="kv"><span class="k">CNI (Container Network Interface)</span><span class="v">the cluster's network plugin; decides whether NetworkPolicy takes effect.</span></div>
<div class="kv"><span class="k">OpenShift</span><span class="v">Red Hat's Kubernetes platform, stricter by default, with Route, SCC and OperatorHub.</span></div>
<div class="kv"><span class="k">SCC (Security Context Constraints)</span><span class="v">OpenShift's mechanism that decides with what rights a Pod may run.</span></div>
<div class="kv"><span class="k">Rancher</span><span class="v">a tool to manage many Kubernetes clusters, not a separate Kubernetes build.</span></div>
<div class="kv"><span class="k">K3s / RKE2</span><span class="v">two Kubernetes builds from the Rancher family: lightweight / security-focused.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A mesh has three prices: operations, resources (each sidecar adds CPU/RAM) and latency (extra legs); measure, do not trust feelings.</li>
<li>NetworkPolicy blocks cheaply at IP/port level but does not encrypt, cannot see HTTP, and does nothing if the CNI does not enforce it.</li>
<li>Retries and timeouts can be done in Node code; retry only idempotent operations.</li>
<li>A mesh pays off with many teams and languages, mandatory encryption, layer-7 rules and an operating team.</li>
<li>OpenShift: the same core API plus Route, SCC, Project and OperatorHub; no root by default. Rancher is a multi-cluster management layer; K3s and RKE2 are Kubernetes builds.</li>
<li>To continue toward cluster administration and certification, read the Linux Foundation's CKA page; a separate CKA course is not on the site yet, and lesson 10.4 of this course discusses whether CKAD/CKA is worth taking.</li>
</ul>
<p>Continue with <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">lesson 10.4 — certification</a>; deep cluster security will be covered in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course; general operating mechanisms (canary, SLO) in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">Official page: how Pods are selected, ingress/egress rules, and the warning that a supporting CNI is required.</span></span></a>
<a class="link-card" href="https://istio.io/latest/docs/ops/deployment/performance-and-scalability/" target="_blank" rel="noopener"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Istio — Performance and Scalability</span><span class="lc-sub">CPU/RAM measurements for sidecar and ztunnel with the test conditions; read the version you use.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener"><span class="lc-ico">🛡</span><span class="lc-body"><span class="lc-title">Kubernetes — Pod Security Standards</span><span class="lc-sub">The restricted profile: what a manifest needs to run on platforms that block root.</span></span></a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">CKA certification — Linux Foundation</span><span class="lc-sub">Read on toward cluster administration: exam scope and how to register.</span></span></a>
<a class="link-card" href="https://docs.k3s.io/" target="_blank" rel="noopener"><span class="lc-ico">🪶</span><span class="lc-body"><span class="lc-title">K3s documentation</span><span class="lc-sub">The lightweight Kubernetes build from the Rancher family, suited to a small machine.</span></span></a>
<a class="link-card" href="https://docs.okd.io/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">OKD — documentation</span><span class="lc-sub">Documentation of the community edition of OpenShift: cross-check SCC, Route, OperatorHub and ImageStream for your exact version before relying on the table in section 6.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · Chọn công cụ và nhận diện bản Kubernetes</span>
<h2>Đa số hệ thống chưa cần mesh: hãy thử NetworkPolicy và thư viện trước, rồi mới trả giá vận hành của mesh — và biết OpenShift, Rancher khác Kubernetes gốc ở đâu</h2>
<p class="lead">Bài 12.3 cho bạn thấy service mesh làm được gì. Bài này trả lời câu hỏi người đi làm hay gặp hơn: “nhóm mình có NÊN dùng nó không?”. Học xong bạn dựng được một bảng quyết định có số liệu, tự tính chi phí tài nguyên của sidecar, đo cái giá của mỗi lớp proxy, dùng NetworkPolicy và thư viện Node thay cho mesh khi đủ, và đọc được cụm OpenShift hay Rancher của công ty mà không bị bất ngờ.</p>
<p>Bài dựa trên <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">bài 12.3 (service mesh)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy ở bài 8.2</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security ở bài 8.3</a>. Mọi chương trình trong bài chạy không cần cụm, chỉ cần Node 22 trở lên (mô phỏng và phép tính dùng js-yaml có sẵn trong lab). Phần cần cụm thật dùng cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác ở những chỗ phụ thuộc thời gian.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — Thử lại, lùi dần và timeout</a>: thử lại chỉ an toàn với thao tác lặp lại không gây hại (idempotent), phải có timeout và lùi dần để không đè thêm lên dịch vụ đang yếu. Ở mục 3 bạn sẽ thấy đúng bài học đó chạy bằng vài dòng Node, không cần mesh.</p></div>

<h3>1. Hai câu hỏi trong một bài</h3>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn. Quản lý nghe nói “quán lớn nên thuê bưu tá riêng cho từng tổ bếp” (đó là mesh). Trước khi thuê, người khôn hỏi: “tổ bếp tự gọi điện có sao không? Cửa nội bộ khoá đúng chưa?”. Bưu tá có lương, có chỗ ngồi, và đi đâu cũng thêm một chặng. Còn <strong>bản Kubernetes doanh nghiệp</strong> giống như chuỗi quán được một tập đoàn mua lại: bếp, thực đơn vẫn là của bạn, nhưng tập đoàn thêm quy định nội bộ (ai được mở cửa kho, ai được dùng bếp lửa lớn) và đổi tên một số thứ.</p>
<p>Bài trả lời hai câu: <strong>(A)</strong> khi nào mesh đáng tiền, khi nào NetworkPolicy cộng thư viện là đủ; <strong>(B)</strong> khi đi làm và gặp cụm không phải “Kubernetes thuần” (OpenShift của Red Hat, Rancher của SUSE) thì cái gì giữ nguyên, cái gì khác.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 4 · Service mesh</span><span class="lz-v">mTLS tự động + thử lại + chia lưu lượng + quan sát, đổi lấy thêm proxy ở mọi Pod (hoặc mỗi node) và một hệ thống phải vận hành</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3 · Gateway/Ingress + thư viện trong mã</span><span class="lz-v">định tuyến phía ngoài; thử lại, timeout, ghi log ngay trong ứng dụng</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2 · NetworkPolicy</span><span class="lz-v">cửa nội bộ: ai được nối tới ai, ở tầng IP/cổng</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 1 · Service + DNS + RBAC + Pod Security</span><span class="lz-v">nền bạn đã học ở các chương 3 và 8</span></div>
</div>
<p>Quy tắc đọc sơ đồ: đi từ dưới lên, dừng ở bậc đầu tiên đã giải quyết được vấn đề THẬT của bạn. Mỗi bậc cao hơn đắt hơn và khó gỡ lỗi hơn.</p>

<h3>2. Mesh tốn gì: chi phí vận hành, tài nguyên và độ trễ</h3>
<p>Có ba loại giá. Gọi tên rõ để khi ai đó nói “cài mesh cho an toàn” bạn biết đang hỏi mua cái gì.</p>
<p><strong>Giá vận hành (người).</strong> Mesh là một hệ thống nữa trong cụm, có control plane (bộ điều khiển) riêng, có phiên bản riêng cần nâng cấp song song với Kubernetes, có chứng chỉ riêng phải xoay vòng. Mỗi lần có lỗi mạng giữa hai service, danh sách nghi phạm dài thêm: ứng dụng, Service, DNS, NetworkPolicy, <em>và</em> proxy của mesh ở hai đầu. Ở kiểu sidecar, proxy phải khởi động trước ứng dụng, và Job chạy xong cũng phải có cách tắt proxy — chi tiết bạn đã thấy ở bài 12.3. Còn một giá nữa là <em>cách dự án được phát hành</em>: theo trang phát hành của Linkerd, từ tháng 2/2024 dự án mã nguồn mở Linkerd không còn phát hành các bản “stable” (ổn định) dạng tệp; việc đó do các nhà cung cấp quanh Linkerd đảm nhận, còn bản “edge” vẫn mở nguồn và ra gần hàng tuần. Ý nghĩa với bạn: trước khi chọn một mesh, đọc trang phát hành và giấy phép của nó ở THỜI ĐIỂM bạn chọn, vì điều này đổi theo năm.</p>
<p><strong>Giá tài nguyên (CPU, RAM).</strong> Kiểu sidecar thêm một proxy vào MỖI Pod. Trang hiệu năng của Istio ghi: ở Istio 1.24, tải 1000 yêu cầu HTTP/giây mỗi yêu cầu 1 KB, bật mTLS, một sidecar hai luồng dùng cỡ 0,20 vCPU và 60 MB RAM. Chạy phép tính với chính <code>app.yaml</code> của LabFlow (chín Pod). Đây là <strong>ước lượng</strong>, không phải đo: giả định ghi ngay trong đầu output, bạn tự sửa hai hằng số rồi chạy lại.</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — giả định: mỗi sidecar ~0,20 vCPU và ~60 MB RAM ở tải 1000 req/s
  web       2 Pod
  api       3 Pod
  worker    2 Pod
  postgres  1 Pod
  redis     1 Pod
Tổng Pod: 9
Thêm nếu mỗi Pod có sidecar: 1.80 vCPU, 540 MB RAM
Lưu ý: 0,20 vCPU chỉ đúng ở tải 1000 req/s; Pod ít việc dùng ít hơn. RAM phụ thuộc cấu hình mesh phải nhớ.
So với VPS 6 GB RAM của cuongthai.com: 8.8% RAM chỉ cho proxy (tính theo 6144 MB).</div>
<p>Ở LabFlow mini, 540 MB RAM thêm nghe nhỏ. Nhưng thử nhân với 40 service, mỗi service 5 Pod — tự tính lại trong tệp <code>02-chi-phi-sidecar.mjs</code>. Và VPS của cuongthai.com chỉ có 6 GB: cỡ một phần mười RAM chỉ để chạy proxy. Kiểu ambient (không sidecar, proxy dùng chung theo node) giảm phần này, đổi lại có thêm thành phần khác; trang hiệu năng Istio cũng đo riêng cho chúng — đọc trang đó với phiên bản bạn dùng.</p>
<p><strong>Giá độ trễ.</strong> Mỗi proxy trên đường đi là một chặng: nhận kết nối, đọc yêu cầu, chọn đích, mở/tái dùng kết nối, chuyển tiếp. Kiểu sidecar có HAI proxy trên một cuộc gọi (phía gọi và phía nhận). Máy soạn không có Envoy, nên dưới đây là một proxy đồ chơi viết bằng Node: số tuyệt đối KHÔNG đại diện cho mesh thật, chỉ chứng minh “thêm chặng thì thêm việc”. Một lần chạy, 2000 yêu cầu tuần tự mỗi dòng:</p>
<div class="out">Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy, 2000 yêu cầu tuần tự mỗi dòng — máy bạn sẽ khác
trực tiếp (0 hop)  p50 0.046 ms   p99 0.108 ms
qua 1 proxy        p50 0.104 ms   p99 0.202 ms
qua 2 proxy        p50 0.156 ms   p99 0.284 ms</div>
<p>Hãy đọc hình dạng chứ đừng đọc con số: mỗi chặng cộng thêm một lượng xấp xỉ cố định, và đuôi (p99) cũng dài ra. Với mesh thật tiêu chuẩn đo là của bạn: trang Istio nói độ trễ là cân nhắc quan trọng vì proxy nằm trên đường dữ liệu; hãy đo p50/p99 của CHÍNH dịch vụ của bạn trước và sau khi bật mesh, rồi mới kết luận. Nếu một cuộc gọi người dùng đi qua 5 service nối tiếp, chặng cộng lại 5 lần.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Không mesh</span><span class="lz-t">web → api</span><span class="lz-d">Một kết nối. Lỗi chỉ có thể ở web, mạng hoặc api.</span></div>
<div class="lz-step"><span class="lz-k">Sidecar</span><span class="lz-t">web → proxy → proxy → api</span><span class="lz-d">Hai proxy thêm vào, mỗi proxy tốn CPU/RAM, mỗi proxy có thể sai cấu hình.</span></div>
<div class="lz-step"><span class="lz-k">Ambient</span><span class="lz-t">web → ztunnel (node) → ztunnel → api</span><span class="lz-d">Proxy dùng chung theo node; muốn luật tầng 7 phải thêm waypoint.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “mesh miễn phí vì mã nguồn mở”.</strong> Giấy phép miễn phí, nhưng CPU/RAM cho proxy, thời gian nâng cấp, và giờ gỡ lỗi thêm một lớp thì không miễn phí. Cách tránh: viết ra TRƯỚC khi cài đúng một vấn đề mà mesh sẽ giải (ví dụ “bắt buộc mã hoá mọi cuộc gọi nội bộ theo yêu cầu của khách hàng”), và đặt tiêu chí gỡ bỏ nếu không giải được.</p></div>

<h3>3. Khi NetworkPolicy cộng thư viện là đủ</h3>
<div class="callout ok"><p>Nhắc lại từ <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>: NetworkPolicy là “cửa nội bộ”; Pod không bị policy nào chọn thì nhận mọi kết nối, Pod đã bị chọn thì chỉ nhận cái khớp một luật. Cần CNI (plugin mạng) có thực thi nó. Bài này chỉ dùng lại để so với mesh, không dạy lại cú pháp.</p></div>
<p>Tách “nhu cầu” của một hệ thống như LabFlow thành từng việc, rồi xem công cụ rẻ nhất làm được việc nào:</p>
<table><thead><tr><th>Nhu cầu</th><th>NetworkPolicy + thư viện làm được?</th><th>Cần mesh khi</th></tr></thead><tbody>
<tr><td>Chỉ <code>api</code> mới được nối tới PostgreSQL</td><td>Được: luật theo nhãn Pod và cổng</td><td>Hiếm khi</td></tr>
<tr><td>Chặn Pod lạ trong cùng namespace</td><td>Được: default-deny cộng luật cho phép</td><td>Hiếm khi</td></tr>
<tr><td>Thử lại, timeout, ghi log từng cuộc gọi</td><td>Được: vài dòng trong mã (xem demo dưới)</td><td>Nhiều ngôn ngữ, không thể sửa đồng loạt mọi mã</td></tr>
<tr><td>Chỉ cho <code>web</code> gọi <code>GET</code>, cấm <code>DELETE</code></td><td>KHÔNG: NetworkPolicy chỉ thấy IP và cổng</td><td>Cần luật tầng 7 theo danh tính — hoặc kiểm trong chính API</td></tr>
<tr><td>Mã hoá mọi cuộc gọi nội bộ, có bằng chứng cho kiểm toán</td><td>KHÔNG: NetworkPolicy không mã hoá</td><td>Có yêu cầu bắt buộc mà TLS trong ứng dụng khó áp đều</td></tr>
<tr><td>Chia 10% lưu lượng sang bản mới</td><td>Một phần: Gateway API chia ở rìa; Argo Rollouts</td><td>Chia giữa service với service</td></tr>
</tbody></table>
<p>Hai demo chạy được dưới đây chính là hai nửa của câu trả lời “đủ”. Nửa thứ nhất: <strong>mô phỏng</strong> bộ đánh giá NetworkPolicy đọc đúng tệp <code>netpol.yaml</code> của bài (default-deny cộng bốn luật cho phép). Nó giữ quy tắc trong trang tài liệu NetworkPolicy; BỎ QUA egress, namespaceSelector, ipBlock và CNI thật.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
      ports:
        - protocol: TCP
          port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-postgres
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: postgres}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-and-worker-to-redis
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: redis}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
        - podSelector:
            matchLabels: {app: worker}
      ports:
        - protocol: TCP
          port: 6379</code></pre>
<pre><code class="language-javascript">function choPhep(nguon, dich, cong) {
  const chon = pol.filter((p) =&gt; (p.spec.policyTypes ?? []).includes('Ingress') &amp;&amp; khop(p.spec.podSelector, dich.nhan));
  if (chon.length === 0) return 'CHO (không policy nào chọn Pod đích)';
  for (const p of chon) for (const r of p.spec.ingress ?? []) {
    const nguonOk = (r.from ?? []).some((f) =&gt; khop(f.podSelector, nguon.nhan));
    const congOk = (r.ports ?? []).some((q) =&gt; q.port === cong &amp;&amp; (q.protocol ?? 'TCP') === 'TCP');
    if (nguonOk &amp;&amp; congOk) return &#96;CHO (luật &#36;{p.metadata.name})&#96;;
  }
  return 'CHẶN (Pod đích bị chọn, không luật nào khớp)';
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
web     -&gt; api     :3000  CHO (luật web-to-api)
web     -&gt; postgres:5432  CHẶN (Pod đích bị chọn, không luật nào khớp)
api     -&gt; postgres:5432  CHO (luật api-to-postgres)
worker  -&gt; postgres:5432  CHẶN (Pod đích bị chọn, không luật nào khớp)
worker  -&gt; redis   :6379  CHO (luật api-and-worker-to-redis)
web     -&gt; redis   :6379  CHẶN (Pod đích bị chọn, không luật nào khớp)
api     -&gt; api     :3000  CHẶN (Pod đích bị chọn, không luật nào khớp)
web     -&gt; api     :22    CHẶN (Pod đích bị chọn, không luật nào khớp)
--- tầng 7: cùng cặp web -&gt; api:3000, ba yêu cầu khác nhau ---
GET /rooms       CHO (luật web-to-api)  (NetworkPolicy không thấy phương thức)
POST /rooms      CHO (luật web-to-api)  (NetworkPolicy không thấy phương thức)
DELETE /rooms/7  CHO (luật web-to-api)  (NetworkPolicy không thấy phương thức)</div>
<p>Đọc kết quả: <code>web → postgres</code> bị chặn dù cùng namespace — đúng điều bạn muốn khi <code>web</code> bị chiếm quyền. Nhưng ba dòng cuối cho thấy giới hạn: GET, POST và DELETE trên cùng cặp web → api:3000 đều “CHO”. NetworkPolicy không nhìn vào bên trong yêu cầu. Muốn cấm DELETE từ <code>web</code>, bạn kiểm quyền trong chính API (bài về web security đã dạy), hoặc dùng luật tầng 7 của mesh.</p>
<p>Nửa thứ hai: thư viện trong mã. Server Node thật trả 503 hai lượt đầu; client dùng <code>fetch</code> với <code>AbortSignal.timeout</code>, chỉ thử lại GET, lùi dần 10, 20 ms. Đây là hàm chính (toàn bộ script nằm trong <code>06-thu-vien.mjs</code>):</p>
<pre><code class="language-javascript">async function goi(url, opt = {}, { thuLai = 3, timeoutMs = 100 } = {}) {
  const lai = (opt.method ?? 'GET') === 'GET' ? thuLai : 0;
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(timeoutMs) });
      if (r.status &lt; 500 || i &gt;= lai) return &#96;HTTP &#36;{r.status} sau &#36;{i + 1} lượt&#96;;
    } catch (e) { if (i &gt;= lai) return &#96;LỖI &#36;{e.name} sau &#36;{i + 1} lượt&#96;; }
    await new Promise((r) =&gt; setTimeout(r, 10 * 2 ** i));
  }
}</code></pre>
<div class="out">GET  /rooms   -&gt; HTTP 200 sau 3 lượt
POST /rooms   -&gt; HTTP 503 sau 1 lượt
GET  /cham    -&gt; LỖI TimeoutError sau 2 lượt
Số lần server thực sự nhận POST /rooms: 1</div>
<p>Ba dòng, ba bài học: GET được thử lại tới khi 200 (3 lượt); POST chỉ đi 1 lượt rồi trả 503 thẳng cho người gọi — server đếm đúng một lần POST, vì thử lại thao tác ghi mà không có khoá idempotency có thể ghi hai lần; và <code>/cham</code> hết hạn timeout 100 ms ở cả hai lượt thay vì treo mãi. Mesh làm điều tương tự ở proxy, nhưng bạn có thể làm ngay trong mã với chi phí gần như bằng 0 — miễn là có MỘT hàm gọi chung, không rải ba kiểu khác nhau khắp nơi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — NetworkPolicy tạo ra mà không có tác dụng.</strong> Trang tài liệu Kubernetes nói thẳng: tạo đối tượng NetworkPolicy mà không có bộ điều khiển thực thi nó thì không có tác dụng gì, và cần giải pháp mạng (CNI) hỗ trợ NetworkPolicy. Cụm cục bộ của bạn có thể ở tình trạng đó. Cách tránh: LUÔN thử bằng một Pod “kẻ lạ” (mục 9) — chưa thử thấy bị chặn thì chưa được coi là đã bảo vệ.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Vấn đề thật là gì?</span><span class="lz-d">Viết đúng một câu: “khách yêu cầu mã hoá nội bộ”, “nhiều đội cần chia lưu lượng”…</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Bậc rẻ hơn giải được chưa?</span><span class="lz-d">NetworkPolicy, thư viện, Gateway API, kiểm quyền trong API.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Có đội vận hành mesh không?</span><span class="lz-d">Ai trực khi proxy lỗi, ai nâng cấp song song với cụm?</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Đo trước và sau</span><span class="lz-d">p50/p99, CPU/RAM; không giảm lỗi hay không đạt yêu cầu thì gỡ.</span></div>
</div>

<h3>4. Khi nào mesh THỰC SỰ đáng</h3>
<p>Không phải mesh “xấu”. Nó đáng khi nhiều điều sau cùng đúng: có nhiều đội, nhiều ngôn ngữ (Node, Java, Python…) nên thư viện chung không thể bắt mọi đội dùng; có yêu cầu mã hoá và định danh service-với-service bắt buộc và phải chứng minh được; cần luật tầng 7 theo danh tính (service A chỉ được POST vào một đường dẫn); cần chia lưu lượng, thử lại, đo đếm nhất quán trên hàng chục service; và có người được giao vận hành mesh. Thiếu đội vận hành là lý do mesh hỏng nhiều nhất trong thực tế: nó chạy tốt ngày đầu, rồi không ai nâng cấp.</p>
<p>Với tư cách backend developer ở công ty cho khách hàng (như dự án outsourcing), nhiều khả năng mesh đã được nền tảng cài sẵn. Việc của bạn khi đó là <em>nhận ra</em> nó (mục 9, lệnh đầu), biết Pod của mình có thêm proxy, và biết vì sao yêu cầu bị từ chối.</p>

<h3>5. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CNI plugin trên mỗi node</div><div class="lz-nsub">Thực thi NetworkPolicy. Nếu CNI không hỗ trợ, policy của bạn chỉ là giấy.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Lưu đối tượng NetworkPolicy, Route, CRD của mesh. Mesh và các bản doanh nghiệp đều thêm đối tượng ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime</div><div class="lz-nsub">Chạy container ứng dụng và (kiểu sidecar) cả container proxy trong cùng Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Admission (cổng kiểm nhận)</div><div class="lz-nsub">Chèn sidecar tự động; trên OpenShift còn là nơi luật bảo mật của nền tảng quyết định Pod được chạy hay không.</div></div></div>
</div>

<h3>6. OpenShift khác Kubernetes gốc chỗ nào</h3>
<p><strong>OpenShift</strong> là nền tảng container của Red Hat xây trên Kubernetes; <strong>OKD</strong> là bản cộng đồng của nó. Ứng dụng của bạn vẫn là Pod, Deployment, Service, ConfigMap, Secret — bạn đã học đúng những thứ đó. Khác biệt nằm ở những lớp nền tảng dựng thêm, và nhất là ở <em>mặc định chặt hơn</em>. Bảng dưới là bản đồ để đối chiếu với tài liệu Red Hat của đúng phiên bản bạn gặp (tài liệu đổi theo bản, tôi không chép số bản hay số lượng mặc định).</p>
<table><thead><tr><th>Việc</th><th>Kubernetes gốc</th><th>OpenShift (bản đồ để đối chiếu)</th></tr></thead><tbody>
<tr><td>Công cụ dòng lệnh</td><td><code>kubectl</code></td><td><code>oc</code>, dùng được các lệnh quen thuộc, thêm lệnh riêng (đăng nhập, tạo dự án…)</td></tr>
<tr><td>Phân vùng</td><td>Namespace</td><td>Project, bọc Namespace và thêm thông tin quản lý</td></tr>
<tr><td>Đưa HTTP ra ngoài</td><td>Ingress hoặc Gateway API</td><td>Route (đối tượng riêng của OpenShift) do router của nền tảng xử lý; vẫn có Ingress</td></tr>
<tr><td>Quyền chạy của container</td><td>Pod Security Standards (bài 8.3)</td><td>Security Context Constraints (SCC): mặc định không cho chạy root, UID do nền tảng cấp theo dự án</td></tr>
<tr><td>Cài phần mềm có vòng đời</td><td>Helm, manifest</td><td>OperatorHub và Operator Lifecycle Manager</td></tr>
<tr><td>Ảnh và build</td><td>Registry bên ngoài, CI của bạn</td><td>Registry và ImageStream tích hợp sẵn; có kiểu build trong cụm</td></tr>
<tr><td>Nâng cấp cụm</td><td>Bạn tự điều phối (bài 10)</td><td>Nền tảng điều phối nâng cấp cả hệ điều hành node</td></tr>
</tbody></table>
<p><strong>Chưa kiểm:</strong> mọi hàng trên chưa kiểm với tài liệu Red Hat ở bản cụ thể; đối chiếu trước khi dựa vào (xem liên kết tài liệu OKD/OpenShift ở cuối bài).</p>
<p>Điều ảnh hưởng ĐẾN BẠN nhiều nhất là hàng quyền chạy. Nhiều ảnh từ Docker Hub (như <code>nginx</code> bản mặc định) chạy root và nghe cổng 80 — trên nền tảng không cho root, Pod sẽ không khởi động được, hoặc khởi động rồi báo lỗi quyền ghi tệp. Cách phòng là viết manifest “di động” ngay từ đầu: không ghim <code>runAsUser: 0</code>, <code>runAsNonRoot: true</code>, bỏ mọi capability, cổng từ 1024 trở lên, thư mục ghi được phải là volume. Đó cũng chính là profile restricted của Pod Security Standards, nên một manifest như vậy sạch cả trên cụm thường. Mô phỏng dưới kiểm hai Deployment theo 5 điều kiện của profile restricted trong tài liệu Kubernetes (runAsNonRoot, không runAsUser=0, không leo thang đặc quyền, bỏ mọi capability, seccomp); dòng “cổng &lt; 1024” trong output là heuristic của bài (nginx chạy root cần cổng ≥ 1024 khi chuyển sang không root), KHÔNG phải điều kiện của restricted và đã được gắn nhãn riêng; điều “không ghim UID cố định” là kinh nghiệm cần đối chiếu tài liệu Red Hat, mô phỏng này không dựng lại SCC thật.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-portable
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: {app: api-portable}
  template:
    metadata:
      labels: {app: api-portable}
    spec:
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: labflow-api:1.0.0
          ports:
            - containerPort: 3000
          securityContext:
            allowPrivilegeEscalation: false
            capabilities:
              drop: [ALL]</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/ (5 điều kiện của profile restricted + 1 heuristic của bài, có ghi rõ)
portable-ok.yaml / api-portable: đạt
portable-root.yaml / nginx-root: KHÔNG di động — 6 điểm
   - nginx: runAsNonRoot chưa là true
   - nginx: runAsUser=0 (root)
   - nginx: allowPrivilegeEscalation chưa là false
   - nginx: chưa drop ALL capabilities
   - nginx: seccompProfile chưa đặt RuntimeDefault
   - nginx: [heuristic của bài, ngoài restricted] cổng 80 &lt; 1024 (cần quyền đặc biệt khi không root) — đổi sang cổng ≥ 1024</div>
<div class="callout warn"><p><strong>Mô phỏng ≠ OpenShift thật.</strong> Chương trình trên chỉ đọc manifest và đối chiếu một tập điều kiện của Pod Security Standards. Nó không biết SCC nào đang gán cho dự án của bạn, và không thay cho việc thử trên cụm thật. Cách thử đúng: dùng một dự án OpenShift thử nghiệm (ví dụ OpenShift Local hoặc OKD) khi công ty cấp cho bạn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “chạy ở kind rồi, lên OpenShift sẽ chạy”.</strong> Cụm kind không chặn root, nên ảnh chạy root vẫn chạy ngon; lên nền tảng chặn root thì hỏng. Cách tránh: đưa kiểm “restricted” vào CI (bài 7.3 và 8.3), và thử ảnh bằng <code>docker run --user 12345</code> với UID lạ trước khi đẩy.</p></div>
<div class="callout danger"><p>Đừng giải quyết lỗi quyền bằng cách xin quản trị cấp SCC “anyuid” hay “privileged” cho cả dự án. Bạn vừa gỡ đúng lớp bảo vệ mà nền tảng bật sẵn cho bạn. Sửa ảnh (UID, quyền thư mục) mới là cách đúng.</p></div>

<h3>7. Rancher, K3s, RKE2 và cụm managed: ai là ai</h3>
<p>Tên gọi dễ lẫn, nên tách theo VAI TRÒ:</p>
<table><thead><tr><th>Tên</th><th>Là gì</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td>Rancher</td><td>Công cụ QUẢN LÝ nhiều cụm (một bảng điều khiển, đăng nhập và phân quyền chung); đặt trên Kubernetes chứ không phải một bản Kubernetes riêng; do SUSE phát triển</td><td>Công ty có nhiều cụm ở nhiều nơi</td></tr>
<tr><td>K3s</td><td>Bản Kubernetes tuân thủ chuẩn, đóng gói thành một tệp nhị phân hoặc ảnh nhỏ; datastore mặc định sqlite3</td><td>Máy nhẹ, edge, thử nghiệm, một VPS nhỏ</td></tr>
<tr><td>RKE2</td><td>Bản Kubernetes của Rancher hướng bảo mật và tuân thủ (đáp ứng CIS, có chế độ FIPS 140-2)</td><td>Trung tâm dữ liệu cần chuẩn bảo mật chặt</td></tr>
<tr><td>EKS, GKE, AKS</td><td>Cụm managed của nhà cung cấp cloud (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a>)</td><td>Không muốn tự vận hành control plane</td></tr>
</tbody></table>
<p>Hệ quả cho người đi làm: Rancher thường gặp ở vai trò “cửa vào” — bạn đăng nhập vào đó, chọn cụm, tải kubeconfig về, rồi dùng <code>kubectl</code> như bình thường. K3s đáng chú ý với cuongthai.com: nếu một ngày bạn muốn thử Kubernetes trên MỘT VPS nhỏ thì K3s sinh ra cho cỡ đó (nhưng xem mục 11 trước khi làm).</p>
<p>Điều đúng cho cả OpenShift, Rancher và managed: các bản này tự nhận là Kubernetes chuẩn, nên API gốc (Pod, Deployment, Service…) hoạt động như bạn đã học. Cái khác là lớp quanh nó. Lỗi hay gặp của người mới là tưởng mọi đối tượng riêng của nền tảng cũng có ở cụm khác — Route, SCC, ImageStream chỉ có ở OpenShift. Khi viết manifest cần chạy nhiều nơi, dùng API gốc (Ingress/Gateway API, Pod Security), tránh đối tượng riêng của nền tảng trừ khi bắt buộc.</p>

<h3>8. “Nếu… thì sao”</h3>
<ul>
<li><strong>Nếu</strong> khách hàng yêu cầu “mã hoá mọi kết nối nội bộ” trong hợp đồng? Đó là vấn đề thật và cụ thể — lý do chính đáng để cân nhắc mesh. Vẫn so với cách khác (TLS tới từng DB, cert-manager), rồi chọn bằng đo và bằng người vận hành.</li>
<li><strong>Nếu</strong> bật mesh rồi một service chậm hẳn? Đo từng chặng: p50/p99 trực tiếp tới Pod so với qua proxy; xem proxy có đủ CPU (limit quá thấp làm proxy nghẽn).</li>
<li><strong>Nếu</strong> NetworkPolicy chặn cả DNS? Với policy egress (luật đi ra), nhớ cho phép Pod gọi CoreDNS, nếu không tên service không phân giải. Policy ingress ở bài này không có vấn đề đó.</li>
<li><strong>Nếu</strong> công ty dùng OpenShift mà bạn quen <code>kubectl</code>? Dùng được phần lớn, nhưng đăng nhập thường qua <code>oc login</code>; đối tượng riêng cần <code>oc</code> hoặc <code>kubectl</code> với đúng tên tài nguyên.</li>
<li><strong>Nếu</strong> chỉ có một VPS? Xem mục 11: đa số lý do dùng mesh không áp dụng.</li>
</ul>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Bước 1: kiểm xem một cụm lạ (của công ty) có mesh hay nền tảng đặc biệt không — ba lệnh chỉ đọc:</p>
<pre><code class="language-bash">kubectl get crd | grep -i -E "istio|linkerd|gateway"
kubectl get ns
kubectl get pods -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trên cụm kind mới, lệnh đầu không in dòng nào chứa istio hay linkerd (không có mesh); có thể thấy CRD có tên gateway nếu bạn đã cài Gateway API ở chương 3. Lệnh thứ hai liệt kê các namespace mặc định như <code>default</code> và <code>kube-system</code>. Lệnh thứ ba liệt kê Pod hệ thống (CoreDNS, kube-proxy, bộ điều khiển…) với STATUS Running. Trên cụm công ty có mesh bạn sẽ thấy CRD và namespace của mesh. <strong>Đạt khi:</strong> bạn trả lời được “cụm này có mesh không” chỉ bằng ba lệnh đọc.</p></div>
<p>Bước 2: thử NetworkPolicy bằng một Pod “kẻ lạ”. Chạy các lệnh từ thư mục <code>chay/k8s-12-4-mesh-hay-khong/</code> (nơi có tệp <code>netpol-thu.yaml</code>), hoặc ghi đường dẫn đầy đủ tới tệp. Dùng tệp <code>netpol-thu.yaml</code> (đã được <code>01-doc-yaml.mjs</code> đọc lại, hợp lệ). Hai lệnh <code>wget</code> đầu chạy TRƯỚC khi áp policy, hai lệnh sau chạy SAU.</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl -n labflow run api --image=nginx:1.27 --port=80 --labels=app=api
kubectl -n labflow run web --image=busybox:1.36 --labels=app=web -- sleep 3600
kubectl -n labflow run intruder --image=busybox:1.36 --labels=app=intruder -- sleep 3600
kubectl -n labflow expose pod api --port=80
kubectl -n labflow wait --for=condition=Ready pod --all --timeout=120s
kubectl -n labflow exec web -- wget -qO- -T 3 http://api
kubectl -n labflow exec intruder -- wget -qO- -T 3 http://api
kubectl apply -f netpol-thu.yaml
kubectl -n labflow exec web -- wget -qO- -T 3 http://api
kubectl -n labflow exec intruder -- wget -qO- -T 3 http://api
kubectl delete namespace labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trước khi áp policy, cả hai lệnh <code>wget</code> (từ <code>web</code> và từ <code>intruder</code>) in ra trang chào của nginx. Sau khi áp: lệnh từ <code>web</code> vẫn in trang chào; lệnh từ <code>intruder</code> hết hạn 3 giây và báo lỗi kết nối, KHÔNG nhận trang. <strong>Nếu intruder vẫn đọc được</strong>, thì CNI của cụm kind bạn không thực thi NetworkPolicy — đúng điều trang tài liệu cảnh báo; khi đó cụm cần được dựng với CNI khác (kind cho phép tắt CNI mặc định trong tệp cấu hình), và bạn kiểm tài liệu kind của bản bạn dùng. Lệnh cuối xoá namespace để dọn. <strong>Đạt khi:</strong> web truy cập được, intruder bị chặn — hoặc bạn nêu đúng lý do CNI không thực thi policy.</p></div>

<h3>10. Góc kẻ xấu và sự cố thật</h3>
<p>Mỗi lớp mạng thêm là một lớp có thể hỏng. Ba chuyện thật có nguồn:</p>
<ul>
<li><strong>Datadog, 08/03/2023</strong> (blog chính thức của Datadog): một bản cập nhật bảo mật systemd tự áp lên nhiều máy ảo; khi systemd-networkd khởi động lại (Ubuntu 22.04, systemd v249) nó xoá các route do CNI Cilium quản lý, làm mất kết nối giữa các node ở nhiều vùng. Bài học cho bài này: lớp mạng của cụm là phần dễ vỡ nhất, và mesh/NetworkPolicy đặt LÊN trên nó; thêm lớp không bảo vệ bạn khỏi sự cố ở lớp dưới. Phòng: cập nhật theo đợt nhỏ, kiểm kết nối giữa node ngay sau cập nhật.</li>
<li><strong>Reddit “Pi-Day”, 14/03/2023</strong> (RedditEng; được k8s.af liệt kê): sập nhiều giờ sau khi nâng cụm 1.23 lên 1.24, liên quan CNI Calico và một nhãn node không còn tồn tại ở bản mới. Phòng: nâng cấp thử trên cụm giống production, đọc ghi chú phát hành về nhãn và API bị đổi.</li>
<li><strong>CVE-2018-1002105</strong> (issue Kubernetes #71411, 12/2018): lỗi xử lý nâng cấp kết nối ở API server cho phép leo thang quyền, mức nghiêm trọng (được xếp mức cao nhất, Critical). Bài học: mTLS của mesh bảo vệ cuộc gọi giữa các Pod ứng dụng, KHÔNG che được lỗ hổng ở chính control plane. Phòng: cập nhật bản vá Kubernetes đúng hạn (vòng đời khoảng một năm mỗi bản).</li>
</ul>
<p>Góc kẻ xấu: giả sử kẻ tấn công chiếm được Pod <code>web</code>. Không có NetworkPolicy, nó dò thẳng PostgreSQL và Redis. Có default-deny, nó chỉ chạm được những cổng bạn mở, nên thiệt hại giới hạn trong bán kính nhỏ. Đó là giá trị lớn nhất của bậc 2 mà mesh không thay thế.</p>

<h3>11. cuongthai.com: một VPS vẫn đủ — và khi nào mới đáng</h3>
<p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS 6 GB, với Next.js, Express, PostgreSQL, Redis. Nhìn qua bảng ở mục 3: các cuộc gọi nội bộ chạy trên mạng Docker của một máy; “mã hoá nội bộ” gần như vô nghĩa khi mọi thứ trên một máy; thử lại và timeout nằm trong mã Express/Next.js; nginx lo việc định tuyến. Cỡ 9 Pod × 60 MB cho proxy ước ở mục 2 đã chiếm cỡ một phần mười RAM, trong khi sự cố thật của site (exit 137 vì hết RAM, đĩa đầy, tráo nhầm ảnh chết 502) là vấn đề của build và tài nguyên, mesh không chữa được. Kết luận thẳng: với cuongthai.com, mesh là chi phí không mua được gì. Việc đáng làm là các chốt bạn đã có: smoke-test sau deploy, dọn đĩa theo lịch, và đo.</p>
<p>Mesh bắt đầu đáng khi: nhiều đội cùng phát triển hàng chục service bằng nhiều ngôn ngữ, có yêu cầu kiểm toán về mã hoá và danh tính, và có người chịu trách nhiệm vận hành nó.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Quyết định “có dùng mesh” là quyết định nền tảng, có tài liệu quyết định (lý do, phương án khác, tiêu chí gỡ bỏ), không phải quyết định của một đội ứng dụng.</li>
<li>Manifest NetworkPolicy nằm trong Git cạnh Deployment và được review như mã; mỗi namespace có default-deny.</li>
<li>Môi trường dev/staging/prod tách namespace hoặc tách cụm; chính sách mesh và SCC thử ở staging trước.</li>
<li>Deploy qua CI hoặc GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">kiểm Pod Security</a> chạy trong CI), không <code>kubectl apply</code> tay lên production; quyền theo vai, developer chỉ đọc production.</li>
<li>Runbook cho CrashLoopBackOff và OOMKilled có thêm dòng “Pod có sidecar không? container nào chết?” (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">bài 9.4</a>).</li>
<li>Nâng cấp cụm và mesh theo lịch, vì mỗi bản Kubernetes chỉ được hỗ trợ khoảng một năm; theo dõi chi phí tài nguyên theo namespace, kể cả phần của proxy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern/fresher) “Service mesh để làm gì?”</strong> Mẫu: đặt proxy cạnh mỗi service để mã hoá, thử lại, chia lưu lượng và đo đếm mà không sửa mã. Đào sâu: “Cái giá là gì?” — CPU/RAM thêm, thêm chặng, thêm hệ thống phải vận hành. Lỗi hay gặp: chỉ kể lợi ích, không nói giá.</li>
<li><strong>(Fresher) “NetworkPolicy làm được gì mà mesh làm hơn?”</strong> Mẫu: NetworkPolicy chặn theo nhãn và cổng ở tầng IP/cổng, rất rẻ; không mã hoá, không thấy phương thức HTTP. Đào sâu: “Tạo policy rồi mà không chặn, vì sao?” — CNI không thực thi. Lỗi: tưởng tạo xong là an toàn.</li>
<li><strong>(1–2 năm) “Hệ thống bạn có 6 service, nên cài mesh không?”</strong> Mẫu: hỏi vấn đề thật; thử NetworkPolicy và thư viện trước; đo trước/sau; có đội vận hành không. Đào sâu: “Khi nào bạn đổi ý?” — có yêu cầu mã hoá bắt buộc hoặc nhiều đội/ngôn ngữ. Lỗi: trả lời “có” vì mesh đang thịnh.</li>
<li><strong>(3+ năm) “Ảnh chạy được trên cụm thường nhưng lỗi quyền trên OpenShift: bạn làm gì?”</strong> Mẫu: đọc log và sự kiện Pod; ảnh đang chạy root/ghi vào đường dẫn không có quyền; sửa ảnh (UID tuỳ ý, thư mục ghi quyền nhóm), không xin SCC anyuid. Đào sâu: “Vì sao nền tảng chặn root?” — container escape. Lỗi: xin quyền rộng cho xong.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/k8s-12-4-mesh-hay-khong/02-chi-phi-sidecar.mjs</code>; sửa số <code>replicas</code> trong <code>app.yaml</code> (ví dụ api thành 10) và chạy lại: tổng RAM cho proxy phải đổi.</li>
<li>Chạy <code>04-netpol-mo-phong.mjs</code>; thêm vào <code>netpol.yaml</code> một luật cho phép worker nối postgres cổng 5432, chạy lại và xem dòng worker → postgres đổi sang CHO.</li>
<li>Chạy <code>05-di-dong.mjs</code>; sửa <code>portable-root.yaml</code> để từng điểm trong danh sách biến mất (đổi cổng, thêm securityContext).</li>
<li>Nếu có cụm kind: làm các lệnh ở mục 9 và ghi lại kết quả của <code>intruder</code> trước và sau.</li>
</ol><p><strong>Đạt khi:</strong> (a) tổng RAM tính ra thay đổi đúng theo số replicas bạn sửa; (b) dòng worker → postgres chuyển từ CHẶN sang CHO; (c) <code>portable-root.yaml</code> sau khi sửa in “đạt”. Với cụm kind: intruder bị chặn sau khi áp policy, hoặc bạn nêu đúng nguyên nhân.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Service mesh (lưới service)</span><span class="v">lớp proxy xử lý mã hoá, thử lại, chia lưu lượng, đo đếm giữa các service.</span></div>
<div class="kv"><span class="k">Sidecar (container đi kèm)</span><span class="v">container proxy đặt trong cùng Pod với ứng dụng.</span></div>
<div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">luật cho phép kết nối theo nhãn và cổng; cần CNI thực thi.</span></div>
<div class="kv"><span class="k">CNI (giao diện mạng container)</span><span class="v">plugin mạng của cụm; quyết định NetworkPolicy có hiệu lực hay không.</span></div>
<div class="kv"><span class="k">OpenShift</span><span class="v">nền tảng Kubernetes của Red Hat, mặc định chặt hơn, có Route, SCC, OperatorHub.</span></div>
<div class="kv"><span class="k">SCC (Security Context Constraints, ràng buộc ngữ cảnh bảo mật)</span><span class="v">cơ chế của OpenShift quyết định Pod được chạy với quyền nào.</span></div>
<div class="kv"><span class="k">Rancher</span><span class="v">công cụ quản lý nhiều cụm Kubernetes, không phải một bản Kubernetes riêng.</span></div>
<div class="kv"><span class="k">K3s / RKE2</span><span class="v">hai bản Kubernetes của hệ Rancher: nhẹ gọn / hướng bảo mật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mesh có ba loại giá: vận hành, tài nguyên (mỗi sidecar thêm CPU/RAM) và độ trễ (thêm chặng); phải đo, đừng tin cảm giác.</li>
<li>NetworkPolicy chặn rẻ ở tầng IP/cổng nhưng không mã hoá, không thấy HTTP, và vô tác dụng nếu CNI không thực thi.</li>
<li>Thử lại và timeout làm được trong mã Node; chỉ thử lại thao tác idempotent.</li>
<li>Mesh đáng khi có nhiều đội và ngôn ngữ, yêu cầu mã hoá bắt buộc, luật tầng 7, và có đội vận hành.</li>
<li>OpenShift: cùng API gốc nhưng thêm Route, SCC, Project, OperatorHub; mặc định không root. Rancher là lớp quản lý nhiều cụm; K3s và RKE2 là bản Kubernetes.</li>
<li>Muốn học tiếp theo hướng vận hành cụm và chứng chỉ, đọc trang chứng chỉ CKA của Linux Foundation; khoá CKA riêng trên web chưa có, và bài 10.4 trong khoá này bàn việc CKAD/CKA có đáng thi không.</li>
</ul>
<p>Đọc tiếp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">bài 10.4 — chứng chỉ</a>; bảo mật cụm chuyên sâu sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>; cơ chế vận hành chung (canary, SLO) ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Kubernetes — Network Policies</span><span class="lc-sub">Trang chính thức: quy tắc chọn Pod, luật ingress/egress, và cảnh báo cần CNI hỗ trợ.</span></span></a>
<a class="link-card" href="https://istio.io/latest/docs/ops/deployment/performance-and-scalability/" target="_blank" rel="noopener"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Istio — Performance and Scalability</span><span class="lc-sub">Số đo CPU/RAM của sidecar và ztunnel kèm điều kiện đo; đọc đúng phiên bản bạn dùng.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener"><span class="lc-ico">🛡</span><span class="lc-body"><span class="lc-title">Kubernetes — Pod Security Standards</span><span class="lc-sub">Profile restricted: điều kiện để manifest chạy được cả trên nền tảng chặn root.</span></span></a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">Chứng chỉ CKA — Linux Foundation</span><span class="lc-sub">Đọc tiếp theo hướng quản trị cụm: phạm vi kỳ thi và cách đăng ký.</span></span></a>
<a class="link-card" href="https://docs.k3s.io/" target="_blank" rel="noopener"><span class="lc-ico">🪶</span><span class="lc-body"><span class="lc-title">K3s documentation</span><span class="lc-sub">Bản Kubernetes gọn nhẹ của hệ Rancher, hợp một máy nhỏ.</span></span></a>
<a class="link-card" href="https://docs.okd.io/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">OKD — tài liệu</span><span class="lc-sub">Tài liệu của bản cộng đồng OpenShift: đối chiếu SCC, Route, OperatorHub, ImageStream với đúng phiên bản trước khi dựa vào bảng mục 6.</span></span></a>
</div>
`,
    },
    {
      title: "12.5 — 🧪 Lab 12: CRD, operator, NetworkPolicy and the mesh decision|||12.5 — 🧪 Lab 12: CRD, operator, NetworkPolicy và quyết định có cần mesh",
      slug: "k8s-12-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa CRD PhongLab, operator, Role, NetworkPolicy và hồ sơ mesh của LabFlow tới khi máy chấm đạt 8/8, rồi làm Mốc dự án 12.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · 🧪 Lab 12 + 🛠 Project milestone 12</span>
<h2>Extending Kubernetes is only trustworthy when the schema stops bad forms, the controller survives a restart, and the dossier says plainly why you do not need a mesh yet</h2>
<p class="lead">Your SWP391 team lead wants LabFlow to have a “lab room form” as its own kind of cluster object, a controller (a reconciling program) that keeps a ConfigMap and an off-cluster ledger in line with it, minimum permissions, internal walls, and one page of paper answering “do we need a service mesh (a proxy layer that manages every call between services)?”. You get a starter with faults in all five places. Fix them until the grader prints 8/8, then defend the decision with numbers.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2 — validate data at the door</a> and <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — retries, backoff and timeouts</a>: bad data must be stopped at the door rather than let inside, and a retry that is not idempotent (running twice gives a different result from running once) is dangerous. This lab does not teach those two ideas again. It puts them in a cluster: a CRD schema is “the door”, and nested retries are the multiplication at the mesh station.</p></div>
<p>The lab combines the four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">12.1 CRDs</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">12.2 operators</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">12.3 service mesh</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-4-mesh-hay-khong">12.4 do you need a mesh</a>. This chapter comes after the capstone project, so Milestone 12 is an <strong>extension</strong> milestone: you do it once LabFlow already runs on a cluster.</p>

<h3>1. Background — inspect every door before opening a branch</h3>
<p>Hypothetical situation: your team manages lab rooms in a spreadsheet. Each room has a building, a capacity, a machine count, opening hours and a maintenance flag. Someone types capacity 500; someone types hours as “7h-21h”. The team lead decides: turn “lab room” into a Kubernetes object (a CRD, Custom Resource Definition, a definition of your own object kind) so the API server checks forms instead of people, and write an operator (a long-running program that compares what you want with what exists and pulls the two together) so every form generates a ConfigMap and a line in the room-booking ledger outside the cluster.</p>
<p>Everyday analogy: the restaurant chain prints a <strong>branch-opening form</strong> (the CRD) with required boxes and maximums. The front desk (the API server) rejects a wrongly filled form at the counter. A shift manager (the controller) takes approved forms on a round: if a branch lacks a kitchen they set one up; if someone hand-edited a kitchen they put it back to the form. The manager’s key card (RBAC) opens only the rooms needed. Internal doors (NetworkPolicy) open only for people with a reason. And before hiring a private driver for every vehicle (a mesh), the board counts whether it is worth it.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Fix the CRD</span><span class="lz-d">Wrong forms are rejected at the door; right forms are accepted and filled with defaults.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Fix the operator</span><span class="lz-d">Survives hand edits, spec changes, restarts and deletes.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Least privilege</span><span class="lz-d">A Role that covers what the controller does, no more.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Internal walls</span><span class="lz-d">13 flows: open the ones needed, close the rest.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Mesh dossier</span><span class="lz-d">Compute sidecar cost and the retry multiplication, then choose with numbers.</span></div><div class="lz-step"><span class="lz-k">Station 6</span><span class="lz-t">Try it on kind</span><span class="lz-d">Install the real CRD, see real rejections, check real permissions.</span></div></div>
<p>Before you start, remember the <strong>three kinds of content</strong> in this course. The lab uses all three and always says which one:</p>
<table><thead><tr><th>Kind</th><th>In this lab</th><th>Output in the lesson?</th></tr></thead><tbody>
<tr><td>Really run on the authoring machine</td><td>js-yaml reads every YAML file (program 00); the <code>kubectl</code> client generates the ServiceAccount and RoleBinding (program 07)</td><td>Yes, copied from the run</td></tr>
<tr><td>Node simulation</td><td>CRD schema, a fake cluster for the operator, RBAC, NetworkPolicy, mesh arithmetic (programs 01–06). The first line of each program says “SIMULATION” and which documentation page the rules follow</td><td>Yes, and it is never kubectl output</td></tr>
<tr><td>Commands on your kind cluster</td><td>Station 6: install the CRD, apply forms, ask about permissions</td><td>No. The lesson describes in words what to see, plus a “Done when”</td></tr>
</tbody></table>

<h3>2. Where you are in the cluster</h3>
<p>Each thing in the lab is handled by a different component. When something breaks, knowing who refused tells you where to fix.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">API server (the command door)</span><span class="lz-v">Receives the CRD, checks each PhongLab form against openAPIV3Schema, fills defaults, prunes unknown fields, asks RBAC “may this caller do it”. A wrong form is turned back here, before it touches storage.</span></div><div class="lz-layer"><span class="lz-k">etcd (the cluster’s state store)</span><span class="lz-v">Stores valid forms. etcd uses the Raft consensus algorithm; the theory belongs to the distributed-systems course and the lab does not touch it.</span></div><div class="lz-layer"><span class="lz-k">your operator (a Pod in the cluster)</span><span class="lz-v">Lists PhongLab objects, compares them with ConfigMaps and the ledger, writes back the difference. It is a <em>client</em> of the API server, using the ServiceAccount and Role you grant.</span></div><div class="lz-layer"><span class="lz-k">garbage collector (inside the controller manager)</span><span class="lz-v">When a PhongLab disappears it cleans up ConfigMaps whose ownerReferences point to it.</span></div><div class="lz-layer"><span class="lz-k">CNI plugin (the cluster’s networking software) on each node</span><span class="lz-v">Enforces NetworkPolicy. Without a supporting CNI the policy is created but has no effect (the network-policies page warns about this).</span></div><div class="lz-layer"><span class="lz-k">Mesh data plane (if you switch it on)</span><span class="lz-v">A sidecar proxy beside every Pod. The lab computes its price; it does not install it.</span></div></div>
<p>Three words to remember. <strong>Reconcile</strong> is one pass of comparing “what the spec wants” with “what exists” and fixing the difference. A <strong>finalizer</strong> is the name of an unfinished chore; an object with a finalizer that is deleted only gets a <code>deletionTimestamp</code> and waits in the “Terminating” state until the controller finishes the chore and removes the marker. <strong>ownerReferences</strong> is a line written on a child ConfigMap saying “I belong to this PhongLab”; when the owner is gone the child is cleaned up. Details in <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">lesson 12.2</a>.</p>

<h3>3. The task — ten requirements</h3>
<p>Keep the names, because the grader reads exactly these: the files <code>crd-phonglab.yaml</code>, <code>controller.mjs</code>, <code>rbac-operator.yaml</code>, <code>netpol.yaml</code>, <code>ho-so-mesh.yaml</code> in the <code>starter/</code> folder; the function <code>taoController(cum)</code> returning an object with a function <code>motVong()</code>.</p>
<table><thead><tr><th>Code</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody>
<tr><td>C1</td><td>The CRD accepts or rejects all 9 sample forms in <code>mau/</code> correctly (including pruning the unknown field)</td><td>12.1</td></tr>
<tr><td>C2</td><td>The CRD is named <code>plural.group</code>, has exactly one storage version, has the <code>status</code> subresource, and has print columns for <code>.spec.toa</code> and <code>.spec.sucChua</code></td><td>12.1</td></tr>
<tr><td>C3</td><td>The operator creates every ConfigMap, ledger line, finalizer and status; the next pass writes nothing more</td><td>12.2</td></tr>
<tr><td>C4</td><td>The operator repairs a hand-edited ConfigMap and follows a changed spec</td><td>12.2</td></tr>
<tr><td>C5</td><td>After being stopped and started again, the operator handles forms created or changed while it was off</td><td>12.2</td></tr>
<tr><td>C6</td><td>Deleting a PhongLab cleans up the child ConfigMap and the ledger line, and does not get stuck in Terminating</td><td>12.2</td></tr>
<tr><td>C7</td><td>The Role covers every API call of the controller, has no <code>*</code>, does not touch <code>secrets</code>, and the RoleBinding points correctly</td><td>8.1, 12.2</td></tr>
<tr><td>C8</td><td>NetworkPolicy: 13 flows correct (6 allowed, 7 blocked)</td><td>8.2, 12.4</td></tr>
<tr><td>C9</td><td>Mesh dossier: a choice with numbers, at least 2 reasons, at least 1 measurable condition for revisiting</td><td>12.3, 12.4</td></tr>
<tr><td>C10</td><td>Answer the 3 questions in section 12 aloud, each in under 2 minutes</td><td>12.1–12.4</td></tr>
</tbody></table>
<p>Thresholds such as “13 flows” or “no *” are <strong>rules of this lab</strong> so a machine can grade; they are not Kubernetes rules.</p>

<h3>4. Starter code — copy it to your machine</h3>
<p>Stations 1 to 5 need no cluster. You need Node 22.18 or later (it runs <code>.mjs</code> files directly), the js-yaml package, and <code>kubectl</code> for program 07. On Windows, type the commands in WSL (a Linux environment inside Windows). Run every <code>node chay/…</code> command from the <code>lab-12-5</code> folder.</p>
<pre><code class="language-bash">mkdir -p lab-12-5/chay/k8s-12-5-lab/{starter,solution,mau,phathu-bo-owner} lab-12-5/tmp
cd lab-12-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Copy the <code>solution/</code> folder too but <strong>do not open it yet</strong>: program 07 reads <code>solution/rbac-operator.yaml</code> to compare, and the other programs take the folder name <code>starter</code> or <code>solution</code> as an argument.</p>
<p>The shared “frame” files. <code>chay/k8s-12-5-lab/lib.mjs</code> picks the working folder and reads YAML:</p>
<pre><code class="language-javascript">// Shared: find the working folder, read YAML with js-yaml.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('.', import.meta.url));
// "starter" and "solution" are the two folders next to this file; any other path is used as given
export const thuMuc = (arg = 'starter') =&gt; (['starter', 'solution'].includes(arg) ? path.join(ROOT, arg) : path.resolve(arg));
export const doc = (...duong) =&gt; yaml.loadAll(fs.readFileSync(path.join(...duong), 'utf8')).filter(Boolean);
export const mot = (...duong) =&gt; doc(...duong)[0];
export const laChayTrucTiep = (url) =&gt; process.argv[1] &amp;&amp; url === new URL(&#96;file://&#36;{path.resolve(process.argv[1])}&#96;).href;</code></pre>
<p><code>chay/k8s-12-5-lab/schema.mjs</code> — a simulated schema checker (the same one as in lesson 12.1). It understands data types, <code>enum</code> (a list of allowed values), <code>minimum</code> and <code>maximum</code> (lower and upper bounds), <code>pattern</code> (a string pattern), <code>required</code> (mandatory fields), <code>default</code> (a prefilled value), pruning unknown fields, and a few simple comparison rules in CEL (Common Expression Language, a language for short validation expressions). It is <strong>not</strong> a real CEL engine:</p>
<pre><code class="language-javascript">// A small SIMULATION of how the API server treats a custom object using openAPIV3Schema.
export function xuLy(schema, obj, cu) {
  const loi = [], cat = [], them = [];
  const di = (s, v, old, path) =&gt; {
    if (s.type === 'object') {
      if (typeof v !== 'object' || v === null || Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là object&#96;);
      for (const k of Object.keys(v)) if (!s.properties?.[k]) { cat.push(&#96;&#36;{path}.&#36;{k}&#96;); delete v[k]; }
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] === undefined &amp;&amp; sub.default !== undefined) { v[k] = sub.default; them.push(&#96;&#36;{path}.&#36;{k}=&#36;{sub.default}&#96;); }
      for (const k of s.required ?? []) if (v[k] === undefined) loi.push(&#96;&#36;{path}.&#36;{k}: bắt buộc&#96;);
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] !== undefined) di(sub, v[k], old?.[k], &#96;&#36;{path}.&#36;{k}&#96;);
    } else if (s.type === 'array') {
      if (!Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là array&#96;);
      if (s.maxItems !== undefined &amp;&amp; v.length &gt; s.maxItems) loi.push(&#96;&#36;{path}: tối đa &#36;{s.maxItems} phần tử&#96;);
      v.forEach((x, i) =&gt; di(s.items, x, undefined, &#96;&#36;{path}[&#36;{i}]&#96;));
    } else {
      const dung = s.type === 'integer' ? Number.isInteger(v) : typeof v === s.type;
      if (!dung) return loi.push(&#96;&#36;{path}: phải là &#36;{s.type}, nhận &#36;{JSON.stringify(v)}&#96;);
      const doi = old === undefined || old !== v; // ratcheting: an unchanged leaf value is forgiven
      const bao = (m) =&gt; doi &amp;&amp; loi.push(&#96;&#36;{path}: &#36;{m}&#96;);
      if (s.enum &amp;&amp; !s.enum.includes(v)) bao(&#96;chỉ nhận &#36;{s.enum.join('|')}, nhận &#36;{JSON.stringify(v)}&#96;);
      if (s.minimum !== undefined &amp;&amp; v &lt; s.minimum) bao(&#96;phải &gt;= &#36;{s.minimum}&#96;);
      if (s.maximum !== undefined &amp;&amp; v &gt; s.maximum) bao(&#96;phải &lt;= &#36;{s.maximum}, nhận &#36;{v}&#96;);
      if (s.maxLength !== undefined &amp;&amp; v.length &gt; s.maxLength) bao(&#96;dài tối đa &#36;{s.maxLength}&#96;);
      if (s.pattern &amp;&amp; !new RegExp(s.pattern).test(v)) bao(&#96;không khớp pattern, nhận &#36;{JSON.stringify(v)}&#96;);
    }
    for (const r of s['x-kubernetes-validations'] ?? []) {
      const chuyenTiep = r.rule.includes('oldSelf');
      if (chuyenTiep &amp;&amp; old === undefined) continue; // transition rules do not run on create
      if (loi.some((l) =&gt; l.startsWith(path))) continue;
      if (!tinh(r.rule, v, old)) loi.push(&#96;&#36;{path}: &#36;{r.message}&#96;);
    }
  };
  const moi = structuredClone(obj);
  for (const k of ['spec', 'status']) {
    if (moi[k] === undefined) { if (schema.required?.includes(k)) loi.push(&#96;&#36;{k}: bắt buộc&#96;); continue; }
    di(schema.properties[k], moi[k], cu?.[k], k);
  }
  return { loi, cat, them, obj: moi };
}
// Understands a tiny slice of CEL: self, oldSelf, .name, comparisons. NOT a real CEL engine.
function tinh(rule, self, oldSelf) {
  if (!/^(oldSelf|self)(&#92;.&#92;w+)? (==|!=|&lt;=|&gt;=|&lt;|&gt;) (oldSelf|self)(&#92;.&#92;w+)?$/.test(rule))
    throw new Error(&#96;mô phỏng không hiểu luật CEL: &#36;{rule}&#96;);
  return new Function('self', 'oldSelf', &#96;return &#36;{rule}&#96;)(self, oldSelf);
}</code></pre>
<p><code>chay/k8s-12-5-lab/cum-gia.mjs</code> — an in-memory fake cluster for the operator. Read the top of the file: it states which rules it keeps and what it ignores.</p>
<pre><code class="language-javascript">// An in-memory FAKE cluster — NOT real Kubernetes. Just enough to try a PhongLab controller.
// It keeps these rules (kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/ and .../owners-dependents/):
// - deleting an object that still has a finalizer ⇒ only sets deletionTimestamp, the object stays ("Terminating") until every finalizer is removed;
// - a child with ownerReferences pointing at the owner uid ⇒ when the owner is gone the child is cleaned up (garbage collector);
// - generation grows when the spec changes (not when only the status changes);
// - creating a duplicate name ⇒ AlreadyExists error.
// IGNORED: etcd, resourceVersion/409, watch, RBAC, admission, the CRD schema (defaults are filled by hand in apDung), networking, several controllers at once.
export function mergePatch(dich, va) {
  if (va === null || typeof va !== 'object' || Array.isArray(va)) return va;
  const kq = dich &amp;&amp; typeof dich === 'object' &amp;&amp; !Array.isArray(dich) ? { ...dich } : {};
  for (const [k, v] of Object.entries(va)) { if (v === null) delete kq[k]; else kq[k] = mergePatch(kq[k], v); }
  return kq;
}
const G = 'labflow.example.com';

export class CumGia {
  labs = new Map(); cms = new Map(); soNgoai = new Map();
  calls = [];   // each API call of the controller: { verb, resource, group, lyDo? }
  ghi = 0;      // number of WRITES (create/patch) the controller made, including writes to the outside ledger
  #uid = 0;

  // ---- USER side (like kubectl) ----
  apDung(lab) {
    const o = structuredClone(lab);
    o.metadata = { ...o.metadata, uid: &#96;uid-&#36;{++this.#uid}&#96;, generation: 1 };
    o.spec = { soMay: 0, baoTri: false, ...o.spec };          // imitates the CRD "default"
    this.labs.set(o.metadata.name, o);
  }
  suaSpec(ten, va) {
    const l = this.labs.get(ten), cu = JSON.stringify(l.spec);
    l.spec = mergePatch(l.spec, va);
    if (JSON.stringify(l.spec) !== cu) l.metadata.generation++;
  }
  xoa(ten) {
    const l = this.labs.get(ten);
    if ((l.metadata.finalizers ?? []).length) l.metadata.deletionTimestamp ??= 'da-dat';
    else this.#giaiPhong(l);
  }
  suaTayCM(ten, data) { Object.assign(this.cms.get(ten).data, data); }
  #giaiPhong(l) {
    this.labs.delete(l.metadata.name);
    for (const [ten, cm] of this.cms) if ((cm.metadata.ownerReferences ?? []).some((o) =&gt; o.uid === l.metadata.uid)) this.cms.delete(ten);
  }

  // ---- CONTROLLER side (each function is one API call, recorded) ----
  #goi(verb, resource, group = '', lyDo) { this.calls.push({ verb, resource, group, ...(lyDo ? { lyDo } : {}) }); }
  list() { this.#goi('list', 'phonglabs', G); return [...this.labs.values()].map((x) =&gt; structuredClone(x)); }
  getCM(ten) { this.#goi('get', 'configmaps'); const c = this.cms.get(ten); return c ? structuredClone(c) : null; }
  createCM(cm) {
    this.#goi('create', 'configmaps');
    if ((cm.metadata.ownerReferences ?? []).some((o) =&gt; o.blockOwnerDeletion)) this.#goi('update', 'phonglabs/finalizers', G, 'blockOwnerDeletion: true');
    if (this.cms.has(cm.metadata.name)) throw new Error(&#96;AlreadyExists: configmap "&#36;{cm.metadata.name}"&#96;);
    this.cms.set(cm.metadata.name, structuredClone(cm)); this.ghi++;
  }
  patchCM(ten, va) { this.#goi('patch', 'configmaps'); const c = this.cms.get(ten); c.data = mergePatch(c.data, va.data); this.ghi++; }
  patchLab(ten, va) {
    this.#goi('patch', 'phonglabs', G);
    const l = this.labs.get(ten); if (!l) throw new Error(&#96;NotFound: phonglab "&#36;{ten}"&#96;);
    l.metadata = mergePatch(l.metadata, va.metadata); this.ghi++;
    if (l.metadata.deletionTimestamp &amp;&amp; !(l.metadata.finalizers ?? []).length) this.#giaiPhong(l);
    return structuredClone(l);
  }
  patchStatus(ten, status) { this.#goi('patch', 'phonglabs/status', G); this.labs.get(ten).status = structuredClone(status); this.ghi++; }
  // ledger outside the cluster (e.g. an old booking system): NOT an API call, so it does not go into calls
  ghiSoNgoai(k, v) { this.soNgoai.set(k, structuredClone(v)); this.ghi++; }
  xoaSoNgoai(k) { this.soNgoai.delete(k); this.ghi++; }
}</code></pre>
<p><code>chay/k8s-12-5-lab/app.yaml</code> — a mini LabFlow plus three “outsiders” to test the walls: Prometheus and a strange agent in namespace <code>giam-sat</code>, and a stray Pod in <code>thu-nghiem</code>. The <code>labflow-*</code> images are assumed images of the project and are not pulled in this lab.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow
---
apiVersion: v1
kind: Namespace
metadata:
  name: giam-sat
---
apiVersion: v1
kind: Namespace
metadata:
  name: thu-nghiem
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: labflow-web:1.0.0
          ports:
            - containerPort: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow
spec:
  replicas: 3
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
        - name: api
          image: labflow-api:1.0.0
          ports:
            - containerPort: 3000
            - containerPort: 9100
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: {app: worker}
  template:
    metadata:
      labels: {app: worker}
    spec:
      containers:
        - name: worker
          image: labflow-worker:1.0.0
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: phonglab-operator
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: {app: phonglab-operator}
  template:
    metadata:
      labels: {app: phonglab-operator}
    spec:
      serviceAccountName: phonglab-operator
      containers:
        - name: operator
          image: labflow-operator:1.0.0
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: labflow
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels: {app: postgres}
  template:
    metadata:
      labels: {app: postgres}
    spec:
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: {app: redis}
  template:
    metadata:
      labels: {app: redis}
    spec:
      containers:
        - name: redis
          image: redis:7.4
          ports:
            - containerPort: 6379
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: giam-sat
spec:
  replicas: 1
  selector:
    matchLabels: {app: prometheus}
  template:
    metadata:
      labels: {app: prometheus}
    spec:
      containers:
        - name: prometheus
          image: busybox:1.36
          command: ["sleep", "3600"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: agent-la
  namespace: giam-sat
spec:
  replicas: 1
  selector:
    matchLabels: {app: agent-la}
  template:
    metadata:
      labels: {app: agent-la}
    spec:
      containers:
        - name: agent
          image: busybox:1.36
          command: ["sleep", "3600"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: curl-lung-tung
  namespace: thu-nghiem
spec:
  replicas: 1
  selector:
    matchLabels: {app: curl-lung-tung}
  template:
    metadata:
      labels: {app: curl-lung-tung}
    spec:
      containers:
        - name: curl
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<p>Nine sample forms in <code>chay/k8s-12-5-lab/mau/</code>. The file name says what the form tests; the expected results live in program 01.</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p201
  namespace: labflow
spec:
  toa: A
  sucChua: 30
  soMay: 28
  gio: "07:00-21:00"
  thietBi: [may-chieu, bang-trang]</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p301
  namespace: labflow
spec:
  toa: B
  sucChua: 20
  gio: "08:00-17:30"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p302
  namespace: labflow
spec:
  toa: B
  sucChua: 24
  soMay: 24
  gio: "07:30-20:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p401
  namespace: labflow
spec:
  toa: C
  sucChua: 30
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p501
  namespace: labflow
spec:
  toa: A
  sucChua: 500
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p601
  namespace: labflow
spec:
  toa: A
  sucChua: 20
  soMay: 25
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p701
  namespace: labflow
spec:
  toa: B
  sucChua: 20
  gio: "7h-21h"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p801
  namespace: labflow
spec:
  sucChua: 20
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p901
  namespace: labflow
spec:
  toa: A
  sucChua: 20
  gio: "07:00-21:00"
  wifi: phong-lab-5g</code></pre>
<p>The five files <strong>you will fix</strong>, in <code>chay/k8s-12-5-lab/starter/</code>. First the CRD:</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglab.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [sucChua, gio]
              properties:
                toa:
                  type: string
                sucChua:
                  type: integer
                  minimum: 1
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer</code></pre>
<p>The controller (it has three faults, not said where):</p>
<pre><code class="language-javascript">// controller.mjs (STARTER) — the PhongLab operator looks like it works, but has three faults. Find and fix them.
// Contract with the test runner: export a function taoController(cum) returning { motVong() }.
// Each "pass" (vong) is one walk of the controller over every PhongLab (like the polling loop of lesson 12.2).
const FIN = 'labflow.example.com/giu-so-ngoai';

export function taoController(cum) {
  const daXuLy = new Set();                       // "which uid I already did" — remembered in RAM

  function lamMotPhong(lab) {
    const ten = lab.metadata.name;
    if (daXuLy.has(lab.metadata.uid)) return;     // already done, so skip
    daXuLy.add(lab.metadata.uid);

    cum.patchLab(ten, { metadata: { finalizers: [...(lab.metadata.finalizers ?? []), FIN] } });
    cum.ghiSoNgoai(ten, { toa: lab.spec.toa, sucChua: lab.spec.sucChua });
    cum.createCM({
      apiVersion: 'v1', kind: 'ConfigMap',
      metadata: { name: &#96;phong-&#36;{ten}&#96;, namespace: lab.metadata.namespace },
      data: { toa: lab.spec.toa, sucChua: String(lab.spec.sucChua), soMay: String(lab.spec.soMay), gio: lab.spec.gio, trangThai: lab.spec.baoTri ? 'bao-tri' : 'mo' },
    });
    cum.patchStatus(ten, { observedGeneration: lab.metadata.generation, phase: lab.spec.baoTri ? 'BaoTri' : 'Mo' });
  }

  return {
    motVong() { for (const lab of cum.list()) lamMotPhong(lab); },
  };
}</code></pre>
<p>The Role for the controller:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: phonglab-operator
  namespace: labflow
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs"]
    verbs: ["get", "list"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/status"]
    verbs: ["get"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list", "create"]
  - apiGroups: [""]
    resources: ["secrets"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operater
subjects:
  - kind: ServiceAccount
    name: phonglab-operator
    namespace: labflow</code></pre>
<p>The NetworkPolicy:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
      ports:
        - protocol: TCP
          port: 3000
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: giam-sat
        - podSelector:
            matchLabels: {app: prometheus}
      ports:
        - protocol: TCP
          port: 9100
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-postgres
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-redis
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: redis}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 6379</code></pre>
<p>The mesh dossier:</p>
<pre><code class="language-yaml"># Dossier "do we need a mesh" for LabFlow. The giaDinh part holds ASSUMED numbers for practice — measure again on your own cluster.
vps:
  ramMB: 6144                 # cuongthai.com: one VPS with 6 GB RAM (lesson 12.4 uses the same figure for comparison)
giaDinh:
  cpuMoiSidecar: 0.20         # vCPU per sidecar — from the Istio performance page at 1000 req/s, as cited in lesson 12.4
  ramMBMoiSidecar: 60         # MB of RAM per sidecar — same source
  thuLaiThemMoiChang: 2       # each hop may retry up to 2 more times after the first (a number you set for practice)
  soChangLongNhau: 3          # 3 hops in a row: an ASSUMED chain longer than LabFlow has today (the real LabFlow is only web -&gt; api -&gt; DB = 2 hops, (1+2)^2 = 9)
nhuCau:                       # set true only if LabFlow REALLY has this need right now
  mtlsGiuaService: false
  phanQuyenTheoPhuongThuc: false
  chiaLuuLuongTheoPhanTram: false
  quanSatMoiCuocGoi: false
quyetDinh:
  chon: ""                    # khong-mesh | mesh-sidecar (a proxy inside every Pod) | mesh-ambient (a proxy per node/waypoint, lesson 12.3)
  lyDo: []                    # each item: {noi: "...", so: &lt;number&gt;, don_vi: "...", nguon: tinh | gia-dinh}
  dieuKienXemLai: []          # each item: {khi: "...", nguong: &lt;number&gt;, don_vi: "..."}</code></pre>
<p>A quick check that every YAML file was copied with correct indentation. <code>chay/k8s-12-5-lab/00-doc-yaml.mjs</code>:</p>
<pre><code class="language-javascript">// 00 — re-read EVERY YAML file of the lab with js-yaml and print kind/name of each document. Bad indentation fails right here.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { ROOT } from './lib.mjs';
let tep = 0, tl = 0;
for (const thu of ['.', 'starter', 'solution', 'mau'].filter((t) =&gt; fs.existsSync(path.join(ROOT, t)))) {
  for (const f of fs.readdirSync(path.join(ROOT, thu)).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
    const ds = yaml.loadAll(fs.readFileSync(path.join(ROOT, thu, f), 'utf8')).filter(Boolean);
    tep++; tl += ds.length;
    console.log(&#96;&#36;{(thu + '/' + f).replace(/^&#92;.&#92;//, '')}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind ?? '(không có kind)'}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);
  }
}
console.log(&#96;đọc được &#36;{tep} tệp, &#36;{tl} tài liệu, không lỗi cú pháp&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/00-doc-yaml.mjs</code></pre>
<div class="out">app.yaml: Namespace/labflow, Namespace/giam-sat, Namespace/thu-nghiem, Deployment/web, Deployment/api, Deployment/worker, Deployment/phonglab-operator, StatefulSet/postgres, Deployment/redis, Deployment/prometheus, Deployment/agent-la, Deployment/curl-lung-tung
starter/crd-phonglab.yaml: CustomResourceDefinition/phonglab.labflow.example.com
starter/ho-so-mesh.yaml: (không có kind)/-
starter/netpol.yaml: NetworkPolicy/default-deny-ingress, NetworkPolicy/web-to-api, NetworkPolicy/api-to-postgres, NetworkPolicy/api-to-redis
starter/rbac-operator.yaml: ServiceAccount/phonglab-operator, Role/phonglab-operator, RoleBinding/phonglab-operator
solution/crd-phonglab.yaml: CustomResourceDefinition/phonglabs.labflow.example.com
solution/ho-so-mesh.yaml: (không có kind)/-
solution/netpol.yaml: NetworkPolicy/default-deny-ingress, NetworkPolicy/api-ingress, NetworkPolicy/api-to-postgres, NetworkPolicy/api-and-worker-to-redis
solution/rbac-operator.yaml: ServiceAccount/phonglab-operator, Role/phonglab-operator, RoleBinding/phonglab-operator
mau/p201-hop-le.yaml: PhongLab/p201
mau/p301-toi-thieu.yaml: PhongLab/p301
mau/p302-ky-thuat.yaml: PhongLab/p302
mau/p401-toa-la.yaml: PhongLab/p401
mau/p501-qua-lon.yaml: PhongLab/p501
mau/p601-may-nhieu-hon-cho.yaml: PhongLab/p601
mau/p701-gio-sai.yaml: PhongLab/p701
mau/p801-thieu-toa.yaml: PhongLab/p801
mau/p901-truong-la.yaml: PhongLab/p901
đọc được 18 tệp, 39 tài liệu, không lỗi cú pháp</div>
<p>The line <code>(không có kind)/-</code> for the two <code>ho-so-mesh.yaml</code> files is normal: that is your own dossier, not a Kubernetes object. On the authoring machine, with the full <code>solution/</code> folder, the result is 18 files and 39 documents. The program skips folders that are missing, so the numbers are smaller before you copy <code>solution/</code>; what matters is that no syntax error is reported.</p>

<h3>5. Station 1 — Fix the CRD: wrong forms must be stopped at the door</h3>
<p>In <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">lesson 12.1</a> you saw a schema stop forms. Now you <strong>write</strong> one. Program 01 reads the CRD in the working folder, takes the <code>openAPIV3Schema</code> of the storage version, passes each sample form through it and compares with the expected result.</p>
<pre><code class="language-javascript">// 01 — SIMULATION (not the real API server): read the CRD of the working folder, then pass 9 sample forms through openAPIV3Schema.
// Rules follow kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/ :
// type/enum/min/max/pattern/required, defaults filled before checking, unknown fields pruned, CEL rules (only simple comparisons).
// IGNORED: several versions, conversion webhooks, any complex CEL rule, kubectl field validation.
import fs from 'node:fs';
import { thuMuc, doc, mot, ROOT, laChayTrucTiep } from './lib.mjs';
import { xuLy } from './schema.mjs';

// expected result per form — a rule of the LAB (matches the reference CRD in solution/)
const MONG = [
  ['p201-hop-le', 'CHẤP NHẬN'], ['p301-toi-thieu', 'CHẤP NHẬN'], ['p302-ky-thuat', 'CHẤP NHẬN'],
  ['p401-toa-la', 'TỪ CHỐI'], ['p501-qua-lon', 'TỪ CHỐI'], ['p601-may-nhieu-hon-cho', 'TỪ CHỐI'],
  ['p701-gio-sai', 'TỪ CHỐI'], ['p801-thieu-toa', 'TỪ CHỐI'], ['p901-truong-la', 'CHẤP NHẬN, CẮT spec.wifi'],
];

export function chayCRD(dir) {
  const dong = [];
  const crd = mot(dir, 'crd-phonglab.yaml');
  const v = crd.spec.versions.find((x) =&gt; x.storage) ?? crd.spec.versions[0];
  const schema = v.schema.openAPIV3Schema;
  let dungMau = 0;
  dong.push('--- 9 phiếu mẫu đi qua schema ---');
  for (const [ten, mong] of MONG) {
    const obj = mot(ROOT, 'mau', &#96;&#36;{ten}.yaml&#96;);
    let nhan;
    try {
      const r = xuLy(schema, obj);
      nhan = r.loi.length ? 'TỪ CHỐI' : r.cat.length ? &#96;CHẤP NHẬN, CẮT &#36;{r.cat.join(',')}&#96; : 'CHẤP NHẬN';
      var lyDo = r.loi.length ? r.loi[0] : '';
    } catch (e) { nhan = 'KHÔNG MÔ PHỎNG ĐƯỢC'; lyDo = e.message; }
    const ok = nhan === mong; if (ok) dungMau++;
    dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{ten.padEnd(24)} mong &#36;{mong.padEnd(26)} nhận &#36;{nhan}&#36;{lyDo ? &#96;  (&#36;{lyDo})&#96; : ''}&#96;);
  }
  // structure checks (lab rules, based on the CRD documentation)
  dong.push('--- cấu trúc CRD ---');
  const so = (ok, t) =&gt; { dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{t}&#96;); return ok; };
  const a = so(crd.metadata.name === &#96;&#36;{crd.spec.names.plural}.&#36;{crd.spec.group}&#96;, &#96;metadata.name = "&#36;{crd.metadata.name}" (phải là &lt;plural&gt;.&lt;group&gt; = "&#36;{crd.spec.names.plural}.&#36;{crd.spec.group}")&#96;);
  const b = so(crd.spec.versions.filter((x) =&gt; x.storage).length === 1, &#96;đúng một phiên bản storage: true (có &#36;{crd.spec.versions.filter((x) =&gt; x.storage).length})&#96;);
  const c = so(v.subresources?.status !== undefined, 'phiên bản lưu có subresources.status (để controller ghi status riêng)');
  const cot = (v.additionalPrinterColumns ?? []).map((x) =&gt; x.jsonPath);
  const d = so(cot.includes('.spec.toa') &amp;&amp; cot.includes('.spec.sucChua'), &#96;cột in có .spec.toa và .spec.sucChua (hiện có: &#36;{cot.join(', ') || 'không có'})&#96;);
  return { dong, m1: dungMau === MONG.length, m2: a &amp;&amp; b &amp;&amp; c &amp;&amp; d, dungMau, tongMau: MONG.length };
}
if (laChayTrucTiep(import.meta.url)) {
  const dir = thuMuc(process.argv[2]);
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/');
  const r = chayCRD(dir);
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;phiếu xử lý đúng: &#36;{r.dungMau}/&#36;{r.tongMau}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/01-kiem-crd.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
--- 9 phiếu mẫu đi qua schema ---
✓ p201-hop-le              mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p301-toi-thieu           mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p302-ky-thuat            mong CHẤP NHẬN                  nhận CHẤP NHẬN
✗ p401-toa-la              mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p501-qua-lon             mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p601-may-nhieu-hon-cho   mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p701-gio-sai             mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p801-thieu-toa           mong TỪ CHỐI                    nhận CHẤP NHẬN
✓ p901-truong-la           mong CHẤP NHẬN, CẮT spec.wifi   nhận CHẤP NHẬN, CẮT spec.wifi
--- cấu trúc CRD ---
✗ metadata.name = "phonglab.labflow.example.com" (phải là &lt;plural&gt;.&lt;group&gt; = "phonglabs.labflow.example.com")
✓ đúng một phiên bản storage: true (có 1)
✗ phiên bản lưu có subresources.status (để controller ghi status riêng)
✗ cột in có .spec.toa và .spec.sucChua (hiện có: không có)
phiếu xử lý đúng: 4/9</div>
<p>Read the output group by group:</p>
<ul><li><strong>Five wrong forms are accepted.</strong> Building C, capacity 500, more machines than seats, hours “7h-21h”, missing building: the starter schema has no <code>enum</code>, <code>maximum</code>, <code>pattern</code>, CEL rule, and <code>required</code> does not list <code>toa</code>. Each is one line you add.</li><li><strong>Wrong CRD name.</strong> The API server demands <code>metadata.name</code> equal <code>plural</code> joined by a dot with <code>group</code> (“phonglabs.labflow.example.com”). A singular name is a common beginner error.</li><li><strong>Missing <code>subresources.status</code>.</strong> Without it the controller cannot write <code>status</code> separately, and permission to write spec and status are mixed together (lesson 12.1 section 5).</li><li><strong>No print columns yet.</strong> <code>kubectl get phonglabs</code> would show only a name and an age, and the on-call person cannot see at a glance which room is under maintenance.</li></ul>
<div class="callout warn"><p><strong>What this simulation keeps and drops.</strong> It keeps: type checks, <code>enum</code>, bounds, <code>pattern</code>, <code>required</code>, filling <code>default</code> before checking, pruning unknown fields, a few comparison CEL rules (per the custom-resource-definitions page). It drops: full CEL, several versions, conversion webhooks. And one easy-to-miss difference: the line <code>p901-truong-la</code> expecting “CHẤP NHẬN, CẮT spec.wifi” (accept, prune) is the behaviour of the <em>API server</em> when unknown-field checking is set to ignore. <code>kubectl apply</code> defaults to strict mode and reports the unknown field on your machine at once (lesson 12.1 section 7 said so). Station 6 uses <code>--validate=ignore</code> so you can see the pruning yourself.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>maximum</code> to look tidy and forgetting old data.</strong> If your cluster <em>already holds</em> a form with capacity 70 and you only now add <code>maximum: 60</code>, the old form still sits in etcd. Modern clusters have “ratcheting validation” (an unchanged value is forgiven, stable since 1.33 as lesson 12.1 said), so the old form with capacity 70 can still be edited in other fields (such as <code>baoTri</code>) as long as you do not touch <code>sucChua</code>; only editing the offending field itself is rejected. Two exceptions are not forgiven: transition rules (<code>oldSelf</code>) and a newly added <code>required</code>. So the bad form just sits there, silent, until the day someone touches it. How to avoid it: before tightening a schema, list the existing forms (<code>kubectl get phonglabs -A</code>) and decide whether to fix the data first.</p></div>
<p>Change one number to see the result change. This is <code>01-kiem-crd.mjs</code> run on a copy of <code>solution</code> after changing <code>maximum: 60</code> to <code>maximum: 25</code>:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
--- 9 phiếu mẫu đi qua schema ---
✗ p201-hop-le              mong CHẤP NHẬN                  nhận TỪ CHỐI  (spec.sucChua: phải &lt;= 25, nhận 30)
✓ p301-toi-thieu           mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p302-ky-thuat            mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p401-toa-la              mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: chỉ nhận A|B, nhận "C")
✓ p501-qua-lon             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.sucChua: phải &lt;= 25, nhận 500)
✓ p601-may-nhieu-hon-cho   mong TỪ CHỐI                    nhận TỪ CHỐI  (spec: soMay không được lớn hơn sucChua)
✓ p701-gio-sai             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.gio: không khớp pattern, nhận "7h-21h")
✓ p801-thieu-toa           mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: bắt buộc)
✓ p901-truong-la           mong CHẤP NHẬN, CẮT spec.wifi   nhận CHẤP NHẬN, CẮT spec.wifi
--- cấu trúc CRD ---
✓ metadata.name = "phonglabs.labflow.example.com" (phải là &lt;plural&gt;.&lt;group&gt; = "phonglabs.labflow.example.com")
✓ đúng một phiên bản storage: true (có 1)
✓ phiên bản lưu có subresources.status (để controller ghi status riêng)
✓ cột in có .spec.toa và .spec.sucChua (hiện có: .spec.toa, .spec.sucChua, .spec.baoTri, .status.dangDat, .metadata.creationTimestamp)
phiếu xử lý đúng: 8/9</div>
<p>Form <code>p201</code> (capacity 30) is now rejected, and the machine says “mong CHẤP NHẬN” (expected: accept) so you see that the tightened rule touched a valid form. That is how a PR (pull request, a proposal to merge code) tightening a schema is caught in CI if you keep a set of sample forms like this one.</p>

<h3>6. Station 2 — Fix the operator: the loop must work by LEVEL, not by event</h3>
<p>The starter controller looks fine: it sets the finalizer, writes the ledger, creates the ConfigMap, writes the status. But it uses a <code>Set</code> in RAM to remember “which uid I already handled”. That is <strong>event</strong> thinking (edge-triggered: react only to a new occurrence). A correct controller thinks by <strong>level</strong> (level-triggered: every pass looks at the current state and fixes the difference, needing no memory of past events).</p>
<p>This is the core of <code>starter/controller.mjs</code> (shortened, in file order); the three spots marked ❶❷❸ are the three faults:</p>
<pre><code class="language-javascript">const daXuLy = new Set();                       // "uid nào mình đã làm rồi" — remembered in RAM
function lamMotPhong(lab) {
  const ten = lab.metadata.name;
  if (daXuLy.has(lab.metadata.uid)) return;     // ❶ uid seen before ⇒ skip: the cluster is never looked at, so hand edits / spec changes are not reconciled
  daXuLy.add(lab.metadata.uid);                 //    (and no branch reads lab.metadata.deletionTimestamp ⇒ ❸ stuck in Terminating)
  cum.patchLab(ten, { metadata: { finalizers: [...(lab.metadata.finalizers ?? []), FIN] } });  // ❷ always appends the finalizer, never checks if it is there
  cum.ghiSoNgoai(ten, { toa: lab.spec.toa, sucChua: lab.spec.sucChua });
  cum.createCM({ /* ... ConfigMap phong-&#36;{ten} ... */ });      // ❷ creates straight away, no getCM first ⇒ AlreadyExists if the ConfigMap exists
  cum.patchStatus(ten, { observedGeneration: lab.metadata.generation, phase: /* ... */ });
}</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">List</span><span class="lz-d">Fetch every PhongLab. Remember nothing from the previous pass.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Being deleted?</span><span class="lz-d">With a deletionTimestamp: clean the ledger, remove the finalizer, stop.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Compute the desired state</span><span class="lz-d">The ConfigMap and the ledger line derive straight from the spec.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Compare with what exists</span><span class="lz-d">Missing: create. Different: fix. Already right: do nothing.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Report status</span><span class="lz-d">Write only when observedGeneration or phase changed.</span></div></div>
<p>Program 02 runs six scenarios on the fake cluster. Each one is something that really happens at a company: apply, do nothing, someone hand-edits, the spec changes, the controller dies and comes back, delete.</p>
<pre><code class="language-javascript">// 02 — SIMULATION (not real Kubernetes): run the controller.mjs of the working folder on the FAKE CLUSTER (cum-gia.mjs).
// Six scenarios S1–S6 in order; each pass has a try/catch like a real controller (log the error, retry next pass).
// IGNORED: watch, version conflict 409, several controller copies, networking.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { thuMuc, mot, ROOT, laChayTrucTiep } from './lib.mjs';
import { CumGia } from './cum-gia.mjs';

const phieu = (ten) =&gt; mot(ROOT, 'mau', &#96;&#36;{ten}.yaml&#96;);

export async function chayOperator(dir) {
  const { taoController } = await import(pathToFileURL(path.join(dir, 'controller.mjs')).href);
  const cum = new CumGia(); const dong = []; const ket = {};
  const log = (s) =&gt; dong.push(s);
  const vong = (c, nhan) =&gt; {
    const truoc = cum.ghi;
    try { c.motVong(); } catch (e) { log(&#96;   (vòng &#36;{nhan}: controller báo lỗi — &#36;{e.message}; vòng sau sẽ thử lại)&#96;); }
    return cum.ghi - truoc;
  };
  const kiem = (ok, t) =&gt; { log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{t}&#96;); return ok; };
  const cm = (ten) =&gt; cum.cms.get(&#96;phong-&#36;{ten}&#96;);
  const dongBo = (ten) =&gt; {
    const l = cum.labs.get(ten);
    return Boolean(l) &amp;&amp; (l.metadata.finalizers ?? []).includes('labflow.example.com/giu-so-ngoai') &amp;&amp; l.status?.observedGeneration === l.metadata.generation &amp;&amp; Boolean(cum.soNgoai.get(ten));
  };

  let c = taoController(cum);
  log('S1  apply p201 và p301, chạy 1 vòng');
  cum.apDung(phieu('p201-hop-le')); cum.apDung(phieu('p301-toi-thieu'));
  const ghi1 = vong(c, 1);
  const s1 = [kiem(cm('p201')?.data.soMay === '28' &amp;&amp; cm('p301')?.data.soMay === '0', &#96;ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi &#36;{ghi1} lần&#96;),
    kiem(dongBo('p201') &amp;&amp; dongBo('p301'), 'cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation')];
  log('S2  không ai làm gì, chạy thêm 1 vòng');
  const ghi2 = vong(c, 2);
  const s2 = kiem(ghi2 === 0, &#96;vòng yên lặng không ghi gì (ghi &#36;{ghi2} lần)&#96;);
  ket.m3 = [...s1, s2].every(Boolean);

  log('S3  ai đó sửa tay ConfigMap phong-p201: soMay=999');
  cum.suaTayCM('phong-p201', { soMay: '999' }); vong(c, 3);
  const s3 = kiem(cm('p201')?.data.soMay === '28', &#96;sau 1 vòng ConfigMap về lại soMay=&#36;{cm('p201')?.data.soMay} (mong 28)&#96;);
  log('S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)');
  cum.suaSpec('p201', { baoTri: true }); vong(c, 4);
  const l201 = cum.labs.get('p201');
  const s4 = kiem(cm('p201')?.data.trangThai === 'bao-tri' &amp;&amp; l201.status?.phase === 'BaoTri' &amp;&amp; l201.status?.observedGeneration === 2,
    &#96;trangThai=&#36;{cm('p201')?.data.trangThai}, status.phase=&#36;{l201.status?.phase}, observedGeneration=&#36;{l201.status?.observedGeneration} (mong bao-tri, BaoTri, 2)&#96;);
  ket.m4 = s3 &amp;&amp; s4;

  log('S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)');
  c = null; cum.apDung(phieu('p302-ky-thuat')); cum.suaSpec('p301', { soMay: 10 });
  c = taoController(cum); vong(c, 5); vong(c, 6);
  ket.m5 = kiem(Boolean(cm('p302')) &amp;&amp; cm('p301')?.data.soMay === '10', &#96;sau tối đa 2 vòng: ConfigMap p302 &#36;{cm('p302') ? 'có' : 'KHÔNG có'}, p301.soMay=&#36;{cm('p301')?.data.soMay} (mong 10)&#96;);

  log('S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng');
  cum.xoa('p201'); vong(c, 7); vong(c, 8);
  const con = cum.labs.get('p201');
  const s6 = [kiem(!con, con ? &#96;p201 còn đó, deletionTimestamp=&#36;{con.metadata.deletionTimestamp}, finalizers=&#36;{JSON.stringify(con.metadata.finalizers)} (kẹt Terminating)&#96; : 'p201 đã biến mất khỏi cụm'),
    kiem(!cm('p201'), cm('p201') ? 'ConfigMap phong-p201 vẫn còn (mồ côi)' : 'ConfigMap phong-p201 đã bị dọn theo chủ'),
    kiem(!cum.soNgoai.has('p201'), cum.soNgoai.has('p201') ? 'sổ ngoài vẫn còn dòng p201' : 'sổ ngoài đã xoá dòng p201')];
  ket.m6 = s6.every(Boolean);
  return { dong, ket, calls: cum.calls };
}

if (laChayTrucTiep(import.meta.url)) {
  const dir = thuMuc(process.argv[2]);
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/');
  const r = await chayOperator(dir);
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;M3 hội tụ + yên lặng: &#36;{r.ket.m3 ? 'đạt' : 'chưa'} | M4 tự sửa lệch: &#36;{r.ket.m4 ? 'đạt' : 'chưa'} | M5 khởi động lại: &#36;{r.ket.m5 ? 'đạt' : 'chưa'} | M6 xoá sạch: &#36;{r.ket.m6 ? 'đạt' : 'chưa'}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/02-chay-operator.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/
S1  apply p201 và p301, chạy 1 vòng
✓ ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi 8 lần
✓ cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation
S2  không ai làm gì, chạy thêm 1 vòng
✓ vòng yên lặng không ghi gì (ghi 0 lần)
S3  ai đó sửa tay ConfigMap phong-p201: soMay=999
✗ sau 1 vòng ConfigMap về lại soMay=999 (mong 28)
S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)
✗ trangThai=mo, status.phase=Mo, observedGeneration=1 (mong bao-tri, BaoTri, 2)
S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)
   (vòng 5: controller báo lỗi — AlreadyExists: configmap "phong-p201"; vòng sau sẽ thử lại)
   (vòng 6: controller báo lỗi — AlreadyExists: configmap "phong-p301"; vòng sau sẽ thử lại)
✗ sau tối đa 2 vòng: ConfigMap p302 KHÔNG có, p301.soMay=0 (mong 10)
S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng
✗ p201 còn đó, deletionTimestamp=da-dat, finalizers=["labflow.example.com/giu-so-ngoai","labflow.example.com/giu-so-ngoai"] (kẹt Terminating)
✗ ConfigMap phong-p201 vẫn còn (mồ côi)
✗ sổ ngoài vẫn còn dòng p201
M3 hội tụ + yên lặng: đạt | M4 tự sửa lệch: chưa | M5 khởi động lại: chưa | M6 xoá sạch: chưa</div>
<p>Three faults, three kinds of symptom:</p>
<ul><li><strong>S3 and S4: no self-repair.</strong> Because <code>daXuLy</code> already holds the uid, later passes skip that form. A hand-edited ConfigMap or a changed spec is never reconciled. The cure: drop the <code>Set</code>, and on every pass read the existing ConfigMap and compare it with the desired one.</li><li><strong>S5: it blows up on restart.</strong> RAM is empty, so the controller believes it never did anything, calls <code>createCM</code> on a ConfigMap that exists, and gets <code>AlreadyExists</code>. The pass is cut short, so form <code>p302</code> is never handled. Note the finalizer written twice in S6: the same bug, “not looking at the current state”. The cure: <em>create if missing, fix if different</em>, and set the finalizer only when absent.</li><li><strong>S6: stuck in Terminating.</strong> There is no branch for <code>deletionTimestamp</code>, so nobody removes the finalizer. The form stays forever, with an orphan ConfigMap (there is no <code>ownerReferences</code> yet) and a stray ledger line.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — “done already, so remember it in RAM”.</strong> Everything in a controller’s RAM is lost when the Pod is evicted, OOM-killed (out of memory, exit code 137) or upgraded. The source of truth must be the cluster (and the ledger), not your variable. How to avoid it: write each step as “if missing do it, if different fix it, if right stay quiet”, and keep a “stop then start” scenario like S5.</p></div>
<p>After you fix it, <strong>deliberately break one thing</strong> to see what each marker does. The folder <code>phathu-bo-owner/</code> is the solution minus the <code>ownerReferences</code> of the child ConfigMap:</p>
<pre><code class="language-bash">node chay/k8s-12-5-lab/02-chay-operator.mjs chay/k8s-12-5-lab/phathu-bo-owner</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/
S1  apply p201 và p301, chạy 1 vòng
✓ ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi 8 lần
✓ cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation
S2  không ai làm gì, chạy thêm 1 vòng
✓ vòng yên lặng không ghi gì (ghi 0 lần)
S3  ai đó sửa tay ConfigMap phong-p201: soMay=999
✓ sau 1 vòng ConfigMap về lại soMay=28 (mong 28)
S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)
✓ trangThai=bao-tri, status.phase=BaoTri, observedGeneration=2 (mong bao-tri, BaoTri, 2)
S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)
✓ sau tối đa 2 vòng: ConfigMap p302 có, p301.soMay=10 (mong 10)
S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng
✓ p201 đã biến mất khỏi cụm
✗ ConfigMap phong-p201 vẫn còn (mồ côi)
✓ sổ ngoài đã xoá dòng p201
M3 hội tụ + yên lặng: đạt | M4 tự sửa lệch: đạt | M5 khởi động lại: đạt | M6 xoá sạch: chưa</div>
<p>Only S6 fails, and on exactly one line: the orphan ConfigMap. The form is gone and the ledger is clean, but the ConfigMap stays because nothing says “I belong to that form”. Each marker (a finalizer for things outside the cluster, ownerReferences for things inside) cures a different kind of litter.</p>
<div class="callout warn"><p><strong>What this fake cluster ignores.</strong> No <code>resourceVersion</code> and no 409 Conflict (two writers overwriting each other; lesson 12.2 section 2 teaches handling it), no <code>watch</code> (real controllers usually listen for events instead of only polling, but must still be correct by level), no several copies of the controller running at once (one leader must be chosen; lesson 12.2 section 5), no etcd. Passing 4 of 4 at this station means the reconcile logic is sound, not that it is “ready for production”.</p></div>

<h3>7. Station 3 — Least privilege: the controller asks only for what it does</h3>
<p>A controller runs as a ServiceAccount (the identity of a Pod inside the cluster). It needs a Role (a set of permissions in one namespace) that is just enough. RBAC has only <em>allow</em> rules: if no rule matches, the request is denied (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>). Program 03 does the opposite of the usual way: it <strong>runs the controller on the fake cluster, records every API call</strong>, then asks whether your Role allows each call.</p>
<pre><code class="language-javascript">// 03 — SIMULATION of the RBAC evaluator (rules follow kubernetes.io/docs/reference/access-authn-authz/rbac/):
// RBAC has only ALLOW rules, no deny rules; permission = union of all rules; no matching rule means denied.
// Method: run the controller of the working folder on the fake cluster, collect every API call it made, then ask "does the Role allow it?".
// IGNORED: ClusterRole, aggregation, resourceNames, nonResourceURLs, the real admission. "Extra permission" is a rule of the LAB.
import { thuMuc, doc, laChayTrucTiep } from './lib.mjs';
import { chayOperator } from './02-chay-operator.mjs';

export async function chayRBAC(dir) {
  const dong = [];
  const { calls } = await chayOperator(dir);
  const can = [...new Map(calls.map((c) =&gt; [&#96;&#36;{c.group}|&#36;{c.resource}|&#36;{c.verb}&#96;, c])).values()];
  const ds = doc(dir, 'rbac-operator.yaml');
  const role = ds.find((d) =&gt; d.kind === 'Role'), rb = ds.find((d) =&gt; d.kind === 'RoleBinding'), sa = ds.find((d) =&gt; d.kind === 'ServiceAccount');
  const rules = role?.rules ?? [];
  const cho = (c) =&gt; rules.some((r) =&gt; r.apiGroups.includes(c.group) &amp;&amp; r.resources.includes(c.resource) &amp;&amp; r.verbs.includes(c.verb));
  const ten = (c) =&gt; { const [r, sub] = c.resource.split('/'); return &#96;&#36;{r}&#36;{c.group ? '.' + c.group : ''}&#36;{sub ? '/' + sub : ''}&#96;; };
  let thieu = 0;
  dong.push(&#96;controller đã gọi &#36;{calls.length} lần, thuộc &#36;{can.length} loại khác nhau:&#96;);
  for (const c of can) {
    const ok = cho(c); if (!ok) thieu++;
    dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{c.verb.padEnd(7)} &#36;{ten(c).padEnd(40)}&#36;{c.lyDo ? &#96; (vì &#36;{c.lyDo})&#96; : ''}&#96;);
  }
  const thua = rules.flatMap((r) =&gt; r.apiGroups.flatMap((g) =&gt; r.resources.flatMap((res) =&gt; r.verbs.map((v) =&gt; ({ group: g, resource: res, verb: v })))))
    .filter((x) =&gt; !can.some((c) =&gt; c.group === x.group &amp;&amp; c.resource === x.resource &amp;&amp; c.verb === x.verb));
  dong.push(&#96;--- quyền thừa (có trong Role, controller chưa dùng): &#36;{thua.length ? thua.map((x) =&gt; &#96;&#36;{x.verb} &#36;{x.resource}&#96;).join(', ') : 'không'}&#96;);
  const nguyHiem = rules.some((r) =&gt; [...r.verbs, ...r.resources, ...r.apiGroups].includes('*') || r.resources.includes('secrets'));
  const rbOk = Boolean(rb) &amp;&amp; rb.roleRef?.name === role?.metadata.name &amp;&amp; rb.subjects?.some((s) =&gt; s.kind === 'ServiceAccount' &amp;&amp; s.name === sa?.metadata.name &amp;&amp; s.namespace === sa?.metadata.namespace);
  const ghi = (ok, t) =&gt; dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{t}&#96;);
  ghi(!nguyHiem, 'Role không có dấu * và không đụng tới secrets');
  ghi(rbOk, &#96;RoleBinding trỏ đúng Role "&#36;{role?.metadata.name}" và đúng ServiceAccount "&#36;{sa?.metadata.name}" (roleRef.name hiện là "&#36;{rb?.roleRef?.name}")&#96;);
  return { dong, m7: thieu === 0 &amp;&amp; !nguyHiem &amp;&amp; rbOk, thieu };
}
if (laChayTrucTiep(import.meta.url)) {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/');
  const r = await chayRBAC(thuMuc(process.argv[2]));
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;thiếu quyền: &#36;{r.thieu} loại → M7 &#36;{r.m7 ? 'đạt' : 'chưa'}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/03-kiem-rbac.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
controller đã gọi 21 lần, thuộc 4 loại khác nhau:
✓ list    phonglabs.labflow.example.com           
✗ patch   phonglabs.labflow.example.com           
✓ create  configmaps                              
✗ patch   phonglabs.labflow.example.com/status    
--- quyền thừa (có trong Role, controller chưa dùng): get phonglabs, get phonglabs/status, get configmaps, list configmaps, get secrets, list secrets
✗ Role không có dấu * và không đụng tới secrets
✗ RoleBinding trỏ đúng Role "phonglab-operator" và đúng ServiceAccount "phonglab-operator" (roleRef.name hiện là "phonglab-operater")
thiếu quyền: 2 loại → M7 chưa</div>
<p>Two things are missing: the controller needs <code>patch</code> on <code>phonglabs</code> (to set and remove the finalizer) and <code>patch</code> on <code>phonglabs/status</code> (to write status), while the starter Role only has <code>get</code> and <code>list</code>. Two things are dangerously extra: the Role allows reading <code>secrets</code> though the controller never touches them, and <code>roleRef.name</code> is mistyped (“phonglab-operater”), so the RoleBinding speaks about a Role that does not exist and the ServiceAccount receives no permissions from it. That is a real, common typo.</p>
<p>One subtle point: when the child ConfigMap has <code>ownerReferences</code> with <code>blockOwnerDeletion: true</code>, the program records an extra <code>update</code> request on <code>phonglabs/finalizers</code>. That is the condition of the <code>OwnerReferencesPermissionEnforcement</code> admission controller (only clusters that enable it demand this; <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">lesson 12.2</a> mentioned it). The lab lists it as “required” to be safe.</p>
<p>The ServiceAccount and RoleBinding parts of the solution are <strong>generated by the real kubectl client</strong> and then compared. Program 07 runs <code>kubectl create … --dry-run=client -o yaml</code> (no cluster needed):</p>
<pre><code class="language-javascript">// 07 — REALLY RUN the kubectl client (no cluster needed): generate Namespace, ServiceAccount, RoleBinding with &#96;--dry-run=client -o yaml&#96;,
// then compare with solution/rbac-operator.yaml. (&#96;kubectl create role&#96; NEEDS a cluster to discover resources — the Role is written by hand.)
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { ROOT, doc } from './lib.mjs';
const env = { ...process.env, KUBECONFIG: new URL('../../tmp/kubeconfig-trong', import.meta.url).pathname };
const k = (...a) =&gt; execFileSync('kubectl', [...a, '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
console.log(execFileSync('kubectl', ['version', '--client'], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
const sa = k('create', 'serviceaccount', 'phonglab-operator', '-n', 'labflow');
const rb = k('create', 'rolebinding', 'phonglab-operator', '-n', 'labflow', '--role=phonglab-operator', '--serviceaccount=labflow:phonglab-operator');
console.log('--- kubectl create serviceaccount ... ---&#92;n' + sa.trim());
console.log('--- kubectl create rolebinding ... ---&#92;n' + rb.trim());
const tep = doc(ROOT, 'solution', 'rbac-operator.yaml');
const bang = (kind) =&gt; tep.find((d) =&gt; d.kind === kind);
const gioiHan = (d, ...khoa) =&gt; JSON.stringify(khoa.map((x) =&gt; d[x]));
const sinh = (t) =&gt; yaml.load(t);
console.log('--- đối chiếu với solution/rbac-operator.yaml ---');
console.log(&#96;ServiceAccount giống: &#36;{gioiHan(sinh(sa), 'apiVersion', 'kind', 'metadata') === gioiHan(bang('ServiceAccount'), 'apiVersion', 'kind', 'metadata')}&#96;);
console.log(&#96;RoleBinding giống:   &#36;{gioiHan(sinh(rb), 'apiVersion', 'kind', 'metadata', 'roleRef', 'subjects') === gioiHan(bang('RoleBinding'), 'apiVersion', 'kind', 'metadata', 'roleRef', 'subjects')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/07-kubectl-sinh.mjs</code></pre>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- kubectl create serviceaccount ... ---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
--- kubectl create rolebinding ... ---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operator
subjects:
- kind: ServiceAccount
  name: phonglab-operator
  namespace: labflow
--- đối chiếu với solution/rbac-operator.yaml ---
ServiceAccount giống: true
RoleBinding giống:   true</div>
<p>The kubectl version here is the authoring machine’s; yours will differ, and the result must still match the YAML below. The Role has to be written by hand: <code>kubectl create role</code> needs to ask a cluster whether the resources exist, and the authoring machine has no cluster (the command reports it cannot connect to the server).</p>

<h3>8. Station 4 — Internal walls: open the right flows, close the rest</h3>
<p>By default every Pod can talk to every Pod. <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">Lesson 8.2</a> taught locking down with “deny by default” and then opening each flow. Program 04 grades a matrix of 13 LabFlow flows. It is an extended version of the simulation in lesson 12.4, adding two things common at a company: a <strong>different namespace</strong> (Prometheus in <code>giam-sat</code>) and a <strong>stray Pod</strong> in another namespace (<code>thu-nghiem</code>).</p>
<pre><code class="language-javascript">// 04 — SIMULATION (not real Kubernetes, no real CNI) — rules follow kubernetes.io/docs/concepts/services-networking/network-policies/
// Keeps: (1) a Pod selected by no Ingress policy ⇒ accepts every connection; (2) a selected Pod ⇒ accepts only what matches AT LEAST one rule (union of rules);
// (3) inside ONE "from" element: podSelector AND namespaceSelector together ⇒ BOTH must match (AND); several "from" elements ⇒ ONE of them must match (OR);
// (4) podSelector alone ⇒ only Pods in the policy namespace; namespaceSelector alone ⇒ every Pod in a matching namespace; (5) no "ports" ⇒ every port.
// A namespace always has the label kubernetes.io/metadata.name = its name. IGNORED: egress, ipBlock, matchExpressions, named ports, endPort, a real CNI.
import { thuMuc, doc, ROOT, laChayTrucTiep } from './lib.mjs';

const khop = (sel, nhan) =&gt; Object.entries(sel?.matchLabels ?? {}).every(([k, v]) =&gt; nhan?.[k] === v);
export function taoMay(dir) {
  const app = doc(ROOT, 'app.yaml');
  const nsNhan = Object.fromEntries(app.filter((d) =&gt; d.kind === 'Namespace').map((d) =&gt; [d.metadata.name, { ...(d.metadata.labels ?? {}), 'kubernetes.io/metadata.name': d.metadata.name }]));
  const pods = app.filter((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind)).map((d) =&gt; ({ ten: d.metadata.name, ns: d.metadata.namespace, nhan: d.spec.template.metadata.labels }));
  const pol = doc(dir, 'netpol.yaml');
  function choPhep(nguon, dich, cong) {
    const chon = pol.filter((p) =&gt; p.metadata.namespace === dich.ns &amp;&amp; (p.spec.policyTypes ?? []).includes('Ingress') &amp;&amp; khop(p.spec.podSelector, dich.nhan));
    if (chon.length === 0) return { ok: true, vi: 'không policy nào chọn Pod đích' };
    for (const p of chon) for (const r of p.spec.ingress ?? []) {
      const congOk = !r.ports || r.ports.some((q) =&gt; q.port === cong &amp;&amp; (q.protocol ?? 'TCP') === 'TCP');
      const nguonOk = (r.from ?? []).some((f) =&gt; {
        if (f.namespaceSelector &amp;&amp; f.podSelector) return khop(f.namespaceSelector, nsNhan[nguon.ns]) &amp;&amp; khop(f.podSelector, nguon.nhan);
        if (f.namespaceSelector) return khop(f.namespaceSelector, nsNhan[nguon.ns]);
        return nguon.ns === p.metadata.namespace &amp;&amp; khop(f.podSelector, nguon.nhan);
      });
      if (nguonOk &amp;&amp; congOk) return { ok: true, vi: &#96;luật &#36;{p.metadata.name}&#96; };
    }
    return { ok: false, vi: 'Pod đích bị chọn, không luật nào khớp' };
  }
  return { pods, choPhep };
}
// the LAB matrix: [source, destination, port, expected ALLOW?]
export const MA_TRAN = [
  ['web', 'api', 3000, true], ['worker', 'api', 3000, true], ['api', 'postgres', 5432, true], ['api', 'redis', 6379, true], ['worker', 'redis', 6379, true],
  ['prometheus', 'api', 9100, true],
  ['web', 'postgres', 5432, false], ['web', 'redis', 6379, false], ['worker', 'postgres', 5432, false], ['api', 'api', 3000, false],
  ['web', 'api', 22, false], ['agent-la', 'api', 9100, false], ['curl-lung-tung', 'postgres', 5432, false],
];
export function chayNetpol(dir) {
  const { pods, choPhep } = taoMay(dir); const dong = []; let dung = 0;
  const p = (t) =&gt; pods.find((x) =&gt; x.ten === t);
  for (const [a, b, c, mong] of MA_TRAN) {
    const r = choPhep(p(a), p(b), c); const ok = r.ok === mong; if (ok) dung++;
    dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{(p(a).ns + '/' + a).padEnd(22)} -&gt; &#36;{b.padEnd(9)}:&#36;{String(c).padEnd(5)} mong &#36;{mong ? 'CHO ' : 'CHẶN'}  nhận &#36;{r.ok ? 'CHO ' : 'CHẶN'} (&#36;{r.vi})&#96;);
  }
  return { dong, m8: dung === MA_TRAN.length, dung, tong: MA_TRAN.length };
}
if (laChayTrucTiep(import.meta.url)) {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/');
  const r = chayNetpol(thuMuc(process.argv[2]));
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;đúng &#36;{r.dung}/&#36;{r.tong} luồng&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/04-netpol.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
✓ labflow/web            -&gt; api      :3000  mong CHO   nhận CHO  (luật web-to-api)
✗ labflow/worker         -&gt; api      :3000  mong CHO   nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✗ labflow/api            -&gt; postgres :5432  mong CHO   nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/api            -&gt; redis    :6379  mong CHO   nhận CHO  (luật api-to-redis)
✗ labflow/worker         -&gt; redis    :6379  mong CHO   nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ giam-sat/prometheus    -&gt; api      :9100  mong CHO   nhận CHO  (luật web-to-api)
✓ labflow/web            -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; redis    :6379  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/worker         -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/api            -&gt; api      :3000  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; api      :22    mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✗ giam-sat/agent-la      -&gt; api      :9100  mong CHẶN  nhận CHO  (luật web-to-api)
✓ thu-nghiem/curl-lung-tung -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
đúng 9/13 luồng</div>
<p>Four wrong lines, three different faults:</p>
<ul><li><strong>postgres is closed even to api.</strong> The policy selects Pods labelled <code>app: db</code>, but the StatefulSet carries <code>app: postgres</code>. No Pod is selected by that policy, so Postgres still suffers the default-deny and nobody gets in.</li><li><strong>worker cannot reach api or redis.</strong> An element is missing from <code>from</code>.</li><li><strong>The strange agent reaches port 9100 of api.</strong> This is the classic trap. The <code>from</code> block has two elements: a <code>namespaceSelector</code> <em>and</em> a <code>podSelector</code>, each standing alone. Two elements in <code>from</code> mean <strong>OR</strong>: any Pod in namespace <code>giam-sat</code>, or any Pod labelled <code>app: prometheus</code> in the same namespace as the policy. To say “the prometheus Pod in namespace giam-sat”, <strong>both selectors must be in the same element</strong> (AND).</li></ul>
<table><thead><tr><th>How it is written</th><th>Meaning</th><th>Strange agent in giam-sat</th></tr></thead><tbody>
<tr><td>Two <code>from</code> elements, one selector each</td><td>namespace giam-sat OR a prometheus Pod in the policy’s own namespace</td><td>Gets in (wrong)</td></tr>
<tr><td>One <code>from</code> element holding both <code>namespaceSelector</code> and <code>podSelector</code></td><td>a prometheus Pod AND in namespace giam-sat</td><td>Blocked (right)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — indented dash or not, the meaning flips entirely.</strong> Adding or removing a single <code>-</code> before <code>podSelector</code> turns “AND” into “OR”. No syntax error warns you. How to avoid it: test with a Pod that is <em>not allowed</em> (such as <code>agent-la</code>), not only with the allowed one.</p></div>
<div class="callout warn"><p><strong>NetworkPolicy sees only layers 3 and 4.</strong> It looks at IPs, ports and labels. It does not tell GET from DELETE, does not encrypt, and works only if the cluster’s CNI enforces it. This simulation also ignores egress (outgoing traffic), <code>ipBlock</code>, <code>matchExpressions</code> and named ports. To try it on a real cluster see <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-4-mesh-hay-khong">lesson 12.4 section 9</a>.</p></div>

<h3>9. Station 5 — The mesh dossier: compute first, then choose</h3>
<p>Program 05 does not simulate Kubernetes. It makes an <strong>estimate</strong> from <code>app.yaml</code> itself and the assumptions in <code>ho-so-mesh.yaml</code>: count the Pods, multiply by the assumed resources of one sidecar (a proxy attached beside each Pod), and compute the multiplication caused by nested retries. The two resource figures are those of lesson 12.4 (taken from the Istio performance page at 1000 requests per second); yours will differ, so measure on your own cluster.</p>
<pre><code class="language-javascript">// 05 — an ESTIMATE (not a measurement, not a Kubernetes simulation): sidecar cost if LabFlow used a mesh,
// call amplification from nested retries, and a structure check of the decision dossier. Every assumption lives in &lt;folder&gt;/ho-so-mesh.yaml.
// The machine checks only the FORM of the dossier (all fields, numbers, sources); whether the choice is reasonable is for the peer grader.
import { thuMuc, doc, mot, ROOT, laChayTrucTiep } from './lib.mjs';

export function chayMesh(dir) {
  const dong = []; const hs = mot(dir, 'ho-so-mesh.yaml');
  const pod = doc(ROOT, 'app.yaml').filter((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind) &amp;&amp; d.metadata.namespace === 'labflow')
    .map((d) =&gt; ({ ten: d.metadata.name, n: d.spec.replicas }));
  const tong = pod.reduce((s, p) =&gt; s + p.n, 0), g = hs.giaDinh;
  dong.push(&#96;Pod trong namespace labflow: &#36;{pod.map((p) =&gt; &#96;&#36;{p.ten} &#36;{p.n}&#96;).join(', ')} → tổng &#36;{tong}&#96;);
  dong.push(&#96;Nếu mỗi Pod thêm một sidecar: +&#36;{(tong * g.cpuMoiSidecar).toFixed(2)} vCPU, +&#36;{tong * g.ramMBMoiSidecar} MB RAM&#96;);
  dong.push(&#96;Riêng RAM của proxy bằng &#36;{((tong * g.ramMBMoiSidecar / hs.vps.ramMB) * 100).toFixed(1)}% của &#36;{hs.vps.ramMB} MB&#96;);
  dong.push(&#96;Thử lại thêm &#36;{g.thuLaiThemMoiChang} lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:&#96;);
  for (let d = 1; d &lt;= g.soChangLongNhau; d++) dong.push(&#96;   &#36;{d} chặng: (1+&#36;{g.thuLaiThemMoiChang})^&#36;{d} = &#36;{(1 + g.thuLaiThemMoiChang) ** d}&#96;);
  const q = hs.quyetDinh ?? {}; const loi = [];
  if (!['khong-mesh', 'mesh-sidecar', 'mesh-ambient'].includes(q.chon)) loi.push('chon phải là khong-mesh | mesh-sidecar | mesh-ambient');
  const lyDo = q.lyDo ?? [];
  if (lyDo.length &lt; 2) loi.push(&#96;cần ít nhất 2 lý do (có &#36;{lyDo.length})&#96;);
  lyDo.forEach((l, i) =&gt; { if (typeof l.so !== 'number') loi.push(&#96;lý do &#36;{i + 1} thiếu số&#96;); if (!['tinh', 'gia-dinh'].includes(l.nguon)) loi.push(&#96;lý do &#36;{i + 1}: nguon phải là tinh hoặc gia-dinh&#96;); });
  const dk = q.dieuKienXemLai ?? [];
  if (dk.length &lt; 1) loi.push('cần ít nhất 1 điều kiện xem lại');
  dk.forEach((x, i) =&gt; { if (typeof x.nguong !== 'number') loi.push(&#96;điều kiện &#36;{i + 1} thiếu ngưỡng bằng số&#96;); });
  const coNhuCau = Object.values(hs.nhuCau ?? {}).some(Boolean);
  if (String(q.chon).startsWith('mesh') &amp;&amp; !coNhuCau) loi.push('chọn mesh nhưng không nhu cầu nào ở mục nhuCau được đặt true — mesh để làm gì?');
  dong.push(loi.length ? &#96;HỒ SƠ CHƯA ĐẠT: &#36;{loi.join('; ')}&#96; : &#96;HỒ SƠ ĐỦ HÌNH THỨC: chọn "&#36;{q.chon}", &#36;{lyDo.length} lý do có số, &#36;{dk.length} điều kiện xem lại&#96;);
  return { dong, hinhThuc: loi.length === 0 };
}
if (laChayTrucTiep(import.meta.url)) {
  console.log('PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml');
  console.log(chayMesh(thuMuc(process.argv[2])).dong.join('&#92;n'));
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/05-mesh-tinh.mjs solution</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml
Pod trong namespace labflow: web 2, api 3, worker 2, phonglab-operator 1, postgres 1, redis 1 → tổng 10
Nếu mỗi Pod thêm một sidecar: +2.00 vCPU, +600 MB RAM
Riêng RAM của proxy bằng 9.8% của 6144 MB
Thử lại thêm 2 lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:
   1 chặng: (1+2)^1 = 3
   2 chặng: (1+2)^2 = 9
   3 chặng: (1+2)^3 = 27
HỒ SƠ ĐỦ HÌNH THỨC: chọn "khong-mesh", 3 lý do có số, 2 điều kiện xem lại</div>
<p>Read three numbers. Ten Pods, one sidecar each: 2.00 vCPU and 600 MB of RAM added <em>for proxies alone</em>, close to ten percent of a 6 GB VPS. Then the multiplication: retrying 2 extra times per hop means up to 3 attempts per hop; in the <strong>example chain of 3 assumed hops</strong> (<code>soChangLongNhau: 3</code>), the multiplication piles up to <code>3 × 3 × 3 = 27</code> calls on the last service for <em>one</em> user request. Note that 27 is <em>not</em> a number measured on LabFlow. The real LabFlow has only the chain web → api → Postgres, that is 2 hops, and the last hop is a database, not an HTTP service that a mesh would retry; with 2 hops the figure is only <code>(1+2)^2 = 9</code>. The 3-hop figure is an assumption so you can see how fast the multiplication grows as the chain lengthens (you may set <code>soChangLongNhau: 2</code> to match LabFlow). That is a maximum, not an average, and it is exactly why lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">12.3</a> warns about retries at several layers. Change <code>thuLaiThemMoiChang</code> from 2 to 1 and rerun (on a copy):</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml
Pod trong namespace labflow: web 2, api 3, worker 2, phonglab-operator 1, postgres 1, redis 1 → tổng 10
Nếu mỗi Pod thêm một sidecar: +2.00 vCPU, +600 MB RAM
Riêng RAM của proxy bằng 9.8% của 6144 MB
Thử lại thêm 1 lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:
   1 chặng: (1+1)^1 = 2
   2 chặng: (1+1)^2 = 4
   3 chặng: (1+1)^3 = 8
HỒ SƠ ĐỦ HÌNH THỨC: chọn "khong-mesh", 3 lý do có số, 2 điều kiện xem lại</div>
<p>For the assumed 3-hop chain, the multiplication shrinks from 27 to 8. One number in YAML changed the risk by more than three times (27 divided by 8): that is why every decision needs numbers with their assumptions.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — choosing a mesh because “every big company uses one”.</strong> Program 05 rejects a dossier that picks a mesh without any need in the <code>nhuCau</code> section set to <code>true</code>. That is a rule of this lab, not of Kubernetes, but it forces you to answer the interviewer’s first question: “which need does this mesh meet that NetworkPolicy plus a library cannot?”.</p></div>
<p>Three valid values for <code>quyetDinh.chon</code>: <code>khong-mesh</code> (no mesh); <code>mesh-sidecar</code> (each Pod gets an extra companion proxy); <code>mesh-ambient</code> (<strong>ambient</strong> = proxies that run per node, plus a waypoint when HTTP-level handling is needed, instead of one sidecar per Pod; see <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">lesson 12.3</a>). The lab does not grade which one you pick, only that the dossier gives reasons with numbers.</p>
<p>The starter dossier (<code>starter/ho-so-mesh.yaml</code>) has an empty <code>quyetDinh</code> section, so the machine says not yet:</p>
<pre><code class="language-bash">node chay/k8s-12-5-lab/05-mesh-tinh.mjs starter</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml
Pod trong namespace labflow: web 2, api 3, worker 2, phonglab-operator 1, postgres 1, redis 1 → tổng 10
Nếu mỗi Pod thêm một sidecar: +2.00 vCPU, +600 MB RAM
Riêng RAM của proxy bằng 9.8% của 6144 MB
Thử lại thêm 2 lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:
   1 chặng: (1+2)^1 = 3
   2 chặng: (1+2)^2 = 9
   3 chặng: (1+2)^3 = 27
HỒ SƠ CHƯA ĐẠT: chon phải là khong-mesh | mesh-sidecar | mesh-ambient; cần ít nhất 2 lý do (có 0); cần ít nhất 1 điều kiện xem lại</div>
<p>The machine checks only the <strong>form</strong> (all fields, numbers, sources). Whether the decision is <em>reasonable</em> is for the peer grader (criterion C9).</p>

<h3>10. Station 6 — Try it on your kind cluster</h3>
<p>You need the kind cluster <code>labflow</code> (1 control-plane, 2 workers) from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The commands below run from the <code>lab-12-5</code> folder. They use <code>solution/</code> so the answers are certain; once you have fixed <code>starter/</code> to 8/8, switch to your own files. Step one: install the CRD and try the forms.</p>
<pre><code class="language-bash">kubectl config use-context kind-labflow
kubectl create namespace labflow
kubectl apply -f chay/k8s-12-5-lab/solution/crd-phonglab.yaml
kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p201-hop-le.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p301-toi-thieu.yaml
kubectl -n labflow get phonglabs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> if namespace <code>labflow</code> already exists from earlier lessons, <code>create namespace</code> reports it exists, which you can ignore. <code>wait</code> reports the CRD is Established. The two applies report <code>created</code>. <code>get phonglabs</code> lists two rows, <code>p201</code> and <code>p301</code>, with the columns Toa, SucChua, BaoTri, DangDat, Age; DangDat is empty because no controller wrote status yet; BaoTri is <code>false</code> for p301 although it did not state it, because the schema fills the default. <strong>Done when:</strong> both forms show and p301’s BaoTri is <code>false</code>.</p></div>
<pre><code class="language-bash">kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p401-toa-la.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p501-qua-lon.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p601-may-nhieu-hon-cho.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p701-gio-sai.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p801-thieu-toa.yaml
kubectl -n labflow apply --validate=ignore -f chay/k8s-12-5-lab/mau/p901-truong-la.yaml
kubectl -n labflow get phonglab p901 -o jsonpath='{.spec}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first five commands are all rejected with an “invalid” message naming the offending field (<code>spec.toa</code>, <code>spec.sucChua</code>, <code>spec.gio</code>); for p601 the message contains exactly the sentence you wrote as the message of the CEL rule. The p901 command with <code>--validate=ignore</code> creates the form, and <code>jsonpath</code> prints the <code>spec</code> <em>without</em> <code>wifi</code> (the API server pruned it). If you drop <code>--validate=ignore</code>, strict-by-default kubectl rejects p901 because of the unknown field. <strong>Done when:</strong> the five wrong forms are blocked and p901 exists without <code>wifi</code>.</p></div>
<p>Step two: check the real permissions of the ServiceAccount by impersonating it (borrowing its identity to test):</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-12-5-lab/solution/rbac-operator.yaml
kubectl -n labflow auth can-i patch configmaps --as=system:serviceaccount:labflow:phonglab-operator
kubectl -n labflow auth can-i patch phonglabs.labflow.example.com --subresource=status --as=system:serviceaccount:labflow:phonglab-operator
kubectl -n labflow auth can-i get secrets --as=system:serviceaccount:labflow:phonglab-operator
kubectl -n labflow auth can-i delete configmaps --as=system:serviceaccount:labflow:phonglab-operator</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three objects created (ServiceAccount, Role, RoleBinding); the four <code>can-i</code> commands print <code>yes</code>, <code>yes</code>, <code>no</code>, <code>no</code> in that order. <strong>Done when:</strong> the two needed permissions answer yes and the two unneeded ones answer no.</p></div>
<p>Step three: run a real operator. <strong>This is a DIFFERENT <code>controller.mjs</code> from the lab’s <code>solution/controller.mjs</code>:</strong> the lab’s file runs on the fake cluster (function <code>taoController(cum)</code>), while the one from lesson 12.2 talks to the real API through <code>kubectl proxy</code>. Keep the lesson 12.2 file in its own folder <code>bai-12-2/</code> and do not overwrite the lab’s file. Reuse the <code>controller.mjs</code> you copied from section 10 of <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">lesson 12.2</a> (the polling version through <code>kubectl proxy</code>), because this lab’s fake cluster is not a real API:</p>
<pre><code class="language-bash"># terminal A
kubectl proxy --port=8001
# terminal B (the bai-12-2/ folder holding the controller.mjs of lesson 12.2)
cd bai-12-2
node controller.mjs http://127.0.0.1:8001 labflow so-ngoai.json
# terminal C
kubectl -n labflow get phonglabs,configmaps
kubectl -n labflow delete phonglab p201
kubectl -n labflow get phonglabs,configmaps</code></pre>
<div class="callout ok"><p><strong>Why the solution’s Role has only <code>list</code>.</strong> The lab’s controller (and the lesson 12.2 one) <em>polls</em>: each pass calls <code>list</code> and compares, with no open connection listening for events. A real controller built on an <strong>informer</strong> (it listens to events through <code>watch</code> and keeps a local cache) would also need <code>watch</code> on <code>phonglabs</code> and <code>configmaps</code> (and <code>list</code> on <code>configmaps</code>, because an informer lists first and then listens). Permissions follow the code: change how you read and the Role must change with it.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> terminal B prints lines for setting the finalizer, writing the ledger, creating the ConfigMap and updating the status for p201 and p301; the first listing shows ConfigMaps <code>phong-p201</code> and <code>phong-p301</code>, and the DangDat column of the forms stays empty (the controller of lesson 12.2 does not count booked seats; it only writes <code>phase</code> and <code>observedGeneration</code>). After the delete, terminal B prints the line releasing the finalizer; the second listing no longer shows p201 or <code>phong-p201</code>, and <code>so-ngoai.json</code> no longer has the key p201. Note: this step uses the admin rights of your kubeconfig through the proxy, so it does not prove the Role is sufficient — step two does that. <strong>Done when:</strong> p201 disappears together with its ConfigMap, not stuck in Terminating.</p></div>
<div class="callout danger"><p><strong>Where an attacker looks, and how you block it.</strong></p><ul><li><strong>The controller’s Role.</strong> If the controller is exploited (a bug in the code, a vulnerable library), the attacker holds exactly the ServiceAccount’s permissions. The starter allows reading <code>secrets</code>: the attacker reads every secret in the namespace (base64 is only a way of writing the text again, not encryption). Block it: least privilege as in the solution, verified with <code>auth can-i</code>.</li><li><strong>A CRD is a new API surface.</strong> Whoever may create a PhongLab can create forms; a schema blocks bad data but does not replace RBAC. Block it: grant permissions per kind and per namespace (lesson 12.1 section 8).</li><li><strong>The main door is the API server.</strong> CVE-2018-1002105 (issue <code>kubernetes/kubernetes#71411</code>, 12/2018) was a flaw in the API server’s connection-upgrade handling that allowed privilege escalation, high severity. Every CRD and operator goes through this door. Block it: stay on a supported Kubernetes version and upgrade on a schedule (lesson 10.1).</li></ul></div>

<h3>11. The grader, the rubric and a real incident</h3>
<p>Program 06 calls all five checkers above and prints a table. This is the starter: exactly 1/8, because only the “creates everything” part of the operator passes.</p>
<pre><code class="language-javascript">// 06 — the GRADER for the first 8 rubric points (rules set by the LAB, not by Kubernetes). The last two points are peer-graded.
import { thuMuc } from './lib.mjs';
import { chayCRD } from './01-kiem-crd.mjs';
import { chayOperator } from './02-chay-operator.mjs';
import { chayRBAC } from './03-kiem-rbac.mjs';
import { chayNetpol } from './04-netpol.mjs';
import { chayMesh } from './05-mesh-tinh.mjs';

const dir = thuMuc(process.argv[2]);
const crd = chayCRD(dir), op = await chayOperator(dir), rb = await chayRBAC(dir), np = chayNetpol(dir), ms = chayMesh(dir);
const bang = [
  ['M1', &#96;CRD: &#36;{crd.dungMau}/&#36;{crd.tongMau} phiếu mẫu được nhận hoặc từ chối đúng&#96;, crd.m1],
  ['M2', 'CRD: tên, một phiên bản lưu, subresource status, cột in', crd.m2],
  ['M3', 'Operator: tạo đủ mọi thứ và vòng sau yên lặng (S1, S2)', op.ket.m3],
  ['M4', 'Operator: tự sửa khi bị sửa tay và khi spec đổi (S3, S4)', op.ket.m4],
  ['M5', 'Operator: tắt rồi bật lại vẫn đúng (S5)', op.ket.m5],
  ['M6', 'Operator: xoá PhongLab thì dọn sạch, không kẹt Terminating (S6)', op.ket.m6],
  ['M7', 'RBAC: đủ quyền, không thừa quyền nguy hiểm, RoleBinding đúng', rb.m7],
  ['M8', &#96;NetworkPolicy: &#36;{np.dung}/&#36;{np.tong} luồng đúng&#96;, np.m8],
];
for (const [ma, mota, ok] of bang) console.log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{ma}  &#36;{mota}&#96;);
console.log(&#96;hồ sơ mesh (chỉ kiểm hình thức, không tính điểm máy): &#36;{ms.hinhThuc ? 'đủ hình thức' : 'chưa đủ hình thức'}&#96;);
console.log(&#96;MÁY CHẤM: &#36;{bang.filter((b) =&gt; b[2]).length}/8&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/06-cham.mjs starter</code></pre>
<div class="out">✗ M1  CRD: 4/9 phiếu mẫu được nhận hoặc từ chối đúng
✗ M2  CRD: tên, một phiên bản lưu, subresource status, cột in
✓ M3  Operator: tạo đủ mọi thứ và vòng sau yên lặng (S1, S2)
✗ M4  Operator: tự sửa khi bị sửa tay và khi spec đổi (S3, S4)
✗ M5  Operator: tắt rồi bật lại vẫn đúng (S5)
✗ M6  Operator: xoá PhongLab thì dọn sạch, không kẹt Terminating (S6)
✗ M7  RBAC: đủ quyền, không thừa quyền nguy hiểm, RoleBinding đúng
✗ M8  NetworkPolicy: 9/13 luồng đúng
hồ sơ mesh (chỉ kiểm hình thức, không tính điểm máy): chưa đủ hình thức
MÁY CHẤM: 1/8</div>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Graded by</th></tr></thead><tbody><tr><td>C1–C2 (M1, M2): CRD</td><td>2</td><td>Machine</td></tr><tr><td>C3–C6 (M3–M6): operator, 1 point per scenario group</td><td>4</td><td>Machine</td></tr><tr><td>C7 (M7): RBAC</td><td>1</td><td>Machine</td></tr><tr><td>C8 (M8): NetworkPolicy</td><td>1</td><td>Machine</td></tr><tr><td>C9: mesh dossier — a choice with reasons and numbers, assumptions stated, measurable revisit conditions</td><td>1</td><td>Peer grading</td></tr><tr><td>C10: oral defence of the 3 questions in section 12</td><td>1</td><td>Peer grading</td></tr></tbody></table>
<p>Compare with the real incidents of cuongthai.com itself (exactly as recorded), to see which cluster mechanism <strong>would stop</strong> each one and which would <strong>not</strong>:</p>
<table><thead><tr><th>Real cuongthai.com incident</th><th>On Kubernetes</th></tr></thead><tbody>
<tr><td>18/08/2026: image built with the wrong Dockerfile, build green, swap green, backend restarting endlessly, API 502 for about seven minutes</td><td>Mostly stopped: if the new Pod does not pass its readiness probe, a rolling update does not shut down all the old Pods (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>). A CRD or operator has nothing to do with this.</td></tr>
<tr><td>03/07 and 06/07/2026: two deploy processes raced; feed returned 500 because the database schema came after the new image</td><td>NOT stopped automatically. Two pipelines running <code>kubectl apply</code> can still overwrite each other (the API has <code>resourceVersion</code> for clients that use it). The order of migrations is yours to design (a Job that runs first, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>) and GitOps reduces the number of writers (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>).</td></tr>
<tr><td>02/07/2026: an unfinished build ran in production, route 404</td><td>Not stopped by itself: the cluster runs exactly the image you declare. You need a post-deploy smoke test (as cuongthai.com added) or a check in the pipeline.</td></tr>
</tbody></table>
<p>One real incident with a public source, to remember that the network layer sits <em>beneath</em> every policy you write: <strong>Datadog, 08/03/2023</strong> (Datadog’s official engineering blog). A systemd security update was applied automatically to many virtual machines; when systemd-networkd restarted (Ubuntu 22.04, systemd v249) it deleted the routes managed by the Cilium CNI, which cut connectivity between nodes in several regions. Lesson for this lab: NetworkPolicy and a mesh run on top of the cluster network, so they do not protect you from a failure in the layer below; test real connectivity after every operating-system update of a node.</p>

<h3>12. The interviewer will ask — used to grade C10</h3>
<p><strong>Intern / fresher: “How is a CRD different from a ConfigMap, and why not keep everything in a ConfigMap?”</strong> Model answer: a ConfigMap accepts any string and nobody checks it; a CRD has a schema so the API server rejects a wrong form at write time, it has its own <code>kubectl get</code> with its own columns, and RBAC per kind. But a CRD only stores and checks; to make it do something you need a controller. <em>Follow-up:</em> “Can a CRD create a ConfigMap by itself?” No. <em>Common mistake:</em> thinking that installing a CRD gives you the feature.</p>
<p><strong>1–2 years: “A custom resource is stuck in Terminating. What do you do?”</strong> Model answer: <code>kubectl get -o yaml</code> and read <code>metadata.finalizers</code> and <code>deletionTimestamp</code>; find the controller responsible for that marker and see whether it is dead or lacks permission; fix the controller so it cleans up and releases the marker. Remove the marker by hand only when you are sure the outside part was already cleaned. <em>Follow-up:</em> “Why is removing it blindly dangerous?” The outside part (such as a booking ledger) becomes an orphan and nobody remembers it exists. <em>Common mistake:</em> a <code>patch</code> that wipes all finalizers “to make it quick”.</p>
<p><strong>3+ years: “Design a fault-tolerant reconcile loop: what do you watch for?”</strong> Model answer: by level, not by event; no important state in RAM; every step idempotent (running again changes nothing more); set the finalizer before creating anything outside the cluster; write <code>observedGeneration</code> in the status; on a 409 re-read and try again next pass; with several copies of the controller, elect one leader. <em>Follow-up:</em> “How do you know it is idempotent?” A scenario that runs twice and checks the number of writes is 0 (like S2), and a stop-start scenario (S5). <em>Common mistake:</em> testing only the happy path.</p>
<p><strong>3+ years: “Convince me NOT to use a service mesh for this project.”</strong> Model answer: list the real needs (encryption inside the cluster required by contract? authorization by method? traffic splitting by percent?); for each need name the cheaper option (NetworkPolicy, TLS in a library, Gateway API); compute sidecar cost and the retry multiplication with numbers; state the condition that would change your mind. <em>Follow-up:</em> “Which assumption, if wrong, flips the conclusion?” The number of sidecars per Pod and the number of services. <em>Common mistake:</em> rejecting a mesh as “complicated” with no numbers.</p>

<h3>13. How it is done at a company</h3>
<ul><li><strong>CRDs and manifests live in Git and go through review like code.</strong> A PR that changes a schema ships with a set of sample forms (like <code>mau/</code>) run in CI (a system that automatically runs checks on every change), so you know whether the new rule wrongly blocks a valid form before merging.</li><li><strong>CRDs are installed first and upgraded separately from the application.</strong> With Helm, the <code>crds/</code> folder is not upgraded or deleted with the chart (lesson 12.1 section 8), so teams usually manage CRDs in a separate step. Deleting a CRD deletes every form of that kind.</li><li><strong>An operator runs under its own ServiceAccount with a minimal Role</strong>, usually in several copies with one elected leader, with logs and metrics about reconcile errors; there are runbooks for “form stuck in Terminating” and “controller keeps reporting errors”.</li><li><strong>NetworkPolicy defaults to deny in every namespace</strong>, flows are opened by PR; verified with a “stranger” Pod after a CNI change or a node upgrade. Permissions by role: developers have read-only access to production.</li><li><strong>The mesh decision is written as a decision page</strong> (reasons, assumptions, conditions to revisit) so the next person does not have to ask again.</li><li><strong>Cluster upgrades follow a schedule</strong> because each minor version is supported for about a year; CRDs and operators are tried on staging first.</li></ul>

<h3>14. cuongthai.com: one VPS is still enough — and when it becomes worth it</h3>
<p>cuongthai.com (Cloudflare → nginx → Docker Compose on one 6 GB VPS) has no CRD, no operator and no mesh, and does <strong>not need</strong> them. What these mechanisms do, cuongthai.com does with scripts and schedules:</p>
<ul><li><strong>A hand-made reconcile loop.</strong> The CT Work sweeper runs every 60 seconds: a lease (a time-limited claim on a job) that has expired is flagged Blocked and the owner is notified. That is exactly a loop comparing “what must be” with “what is” and fixing the difference, written in ordinary code. It needs no operator because it is one sweeping program of one application, not an API shared by many teams.</li><li><strong>“Internal walls”:</strong> on Compose, what plays the role of NetworkPolicy is a separate Docker network per group of containers and not publishing the database port outwards (see the <a href="/courses/docker">docker</a> course). That is an equivalent, not a claim about how cuongthai.com is configured.</li><li><strong>Encryption between services:</strong> traffic between containers stays on one machine and does not cross several nodes as in a cluster; the need for a mesh is therefore much smaller.</li></ul>
<p>When it becomes worth it: a CRD pays off when <em>several teams</em> share one cluster and need a kind of form with its own schema, permissions and <code>kubectl get</code>. An operator pays off when there is long-lived work that must keep itself in line and you will repeat it for many forms. A mesh pays off when encryption and authorization between services are required beyond what a library and NetworkPolicy give, and the team has enough people to run one more system. One VPS with Compose is still enough for most course projects (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">lesson 10.2</a> counts it with numbers).</p>
<p>Wider mechanisms such as SLOs, canary and disaster recovery belong to the course <a href="/courses/van-hanh-he-thong-lon">van-hanh-he-thong-lon</a>; deep cluster security (admission, supply chain) belongs to <a href="/courses/cloud-container-security">cloud-container-security</a>. Neither is finished yet; they are only places for you to read on.</p>

<h3>15. “What if…?”</h3>
<ul><li><strong>What if the controller is dead for 10 minutes?</strong> The forms and ConfigMaps stay as they are in the cluster; forms changed or created meanwhile are handled when it runs again, if it was written by level (S5 in the fake cluster). While it is dead nobody reconciles for you.</li><li><strong>What if two copies of the controller run?</strong> The fake cluster does not simulate it. Two copies writing will fight; in practice a leader-election mechanism is used (lesson 12.2 section 5).</li><li><strong>What if you create a NetworkPolicy but the CNI does not enforce it?</strong> The object is created normally but does nothing. That is why you must test with a “stranger” Pod.</li><li><strong>What if you switch on strict mTLS and a Pod without a sidecar calls in?</strong> In the simulation of lesson 12.3, a non-mTLS connection is rejected. Switch it on per namespace, not for the whole cluster at once.</li><li><strong>What if you delete the CRD?</strong> Every PhongLab of that kind is deleted with it. Back up the forms first.</li></ul>

<h3>💡 Hints in 3 levels</h3>
<p>Try first. Read level 1 only when stuck, then level 2, then level 3.</p>
<ul><li><strong>Level 1 — a direction.</strong> The machine names the wrong line; read the “mong” (expected) and “nhận” (received) columns. CRD: each failing form maps to exactly one missing rule. Operator: the question is “if I have just started and RAM is empty, does this pass do the right thing?”. Walls: write on paper who may reach whom, then compare with <code>app.yaml</code>.</li><li><strong>Level 2 — the place.</strong> CRD: <code>enum</code> for <code>toa</code>, <code>maximum</code> for <code>sucChua</code>, <code>pattern</code> for <code>gio</code>, add <code>toa</code> to <code>required</code>, one <code>x-kubernetes-validations</code> rule at <code>spec</code> level, a plural name, <code>subresources</code>, <code>additionalPrinterColumns</code>. Operator: delete <code>daXuLy</code>; read the ConfigMap with <code>getCM</code> before creating; add a <code>deletionTimestamp</code> branch; add <code>ownerReferences</code>. Role: add <code>patch</code>, drop <code>secrets</code>, fix <code>roleRef.name</code>. Walls: fix the <code>db</code> label, add a <code>from</code> element for worker, merge the two selectors into one element.</li><li><strong>Level 3 — near the answer.</strong> Compare <code>starter/controller.mjs</code> with <code>solution/controller.mjs</code>: they differ in four places (the delete branch, computing a desired ConfigMap that has ownerReferences, comparing the difference with <code>lech</code>, writing status only when it changed). For YAML files, use <code>diff starter/x.yaml solution/x.yaml</code> to see every line.</li></ul>

<h3>🚀 Stretch challenge</h3>
<ul><li>Add scenario <strong>S7: a write fails halfway</strong>. Make <code>createCM</code> in <code>cum-gia.mjs</code> throw on its second call, then check that after two passes every form still has its ConfigMap. Is your program truly idempotent?</li><li>Add <code>egress</code> support to <code>04-netpol.mjs</code> and try a default-deny for the outgoing direction with a rule for DNS. The simulation will show you why forgetting DNS makes everything “lose the network”.</li><li>Write a <code>v1</code> CRD that splits <code>gio</code> into <code>gioMo</code> and <code>gioDong</code> as in lesson 12.1 section 6, with a scenario testing conversion both ways.</li><li>On kind, count the API calls of the lesson 12.2 controller in one quiet minute and compare with what you count in the fake cluster (measure with your own counter; do not copy numbers from this lesson).</li></ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>chay/k8s-12-5-lab/solution/crd-phonglab.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer
                phase:
                  type: string
                conditions:
                  type: array
                  items:
                    type: object
                    x-kubernetes-preserve-unknown-fields: true</code></pre>
<p><code>chay/k8s-12-5-lab/solution/controller.mjs</code></p>
<pre><code class="language-javascript">// controller.mjs (SOLUTION) — a LEVEL-based reconcile loop: each pass compares "what the spec wants" with "what exists" and does only the difference.
// It does not remember "what I did" in RAM: restarting midway is still correct. Every step is idempotent (running again changes nothing more).
const FIN = 'labflow.example.com/giu-so-ngoai';
const G = 'labflow.example.com/v1alpha1';

export function taoController(cum) {
  function mongMuonCM(lab) {
    const s = lab.spec;
    return {
      apiVersion: 'v1', kind: 'ConfigMap',
      metadata: {
        name: &#96;phong-&#36;{lab.metadata.name}&#96;, namespace: lab.metadata.namespace,
        ownerReferences: [{ apiVersion: G, kind: 'PhongLab', name: lab.metadata.name, uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
      },
      data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio, trangThai: s.baoTri ? 'bao-tri' : 'mo' },
    };
  }
  const lech = (hien, mong) =&gt; Object.keys(mong).some((k) =&gt; hien?.[k] !== mong[k]);

  function doiSoat(lab) {
    const ten = lab.metadata.name, fins = lab.metadata.finalizers ?? [];

    if (lab.metadata.deletionTimestamp) {          // being deleted: clean the outside part, then RELEASE the finalizer
      if (fins.includes(FIN)) {
        cum.xoaSoNgoai(ten);
        cum.patchLab(ten, { metadata: { finalizers: fins.filter((f) =&gt; f !== FIN) } });
      }
      return;
    }
    if (!fins.includes(FIN)) lab = cum.patchLab(ten, { metadata: { finalizers: [...fins, FIN] } });  // set BEFORE creating anything outside the cluster

    const mongNgoai = { toa: lab.spec.toa, sucChua: lab.spec.sucChua };
    if (JSON.stringify(cum.soNgoai.get(ten)) !== JSON.stringify(mongNgoai)) cum.ghiSoNgoai(ten, mongNgoai);

    const mong = mongMuonCM(lab), hien = cum.getCM(mong.metadata.name);
    if (!hien) cum.createCM(mong);
    else if (lech(hien.data, mong.data)) cum.patchCM(mong.metadata.name, { data: mong.data });

    const status = { observedGeneration: lab.metadata.generation, phase: lab.spec.baoTri ? 'BaoTri' : 'Mo' };
    if (lab.status?.observedGeneration !== status.observedGeneration || lab.status?.phase !== status.phase) cum.patchStatus(ten, status);
  }

  return {
    motVong() { for (const lab of cum.list()) doiSoat(lab); },
  };
}</code></pre>
<p><code>chay/k8s-12-5-lab/solution/rbac-operator.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: phonglab-operator
  namespace: labflow
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs"]
    verbs: ["list", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/status"]
    verbs: ["patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/finalizers"]
    verbs: ["update"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "create", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operator
subjects:
  - kind: ServiceAccount
    name: phonglab-operator
    namespace: labflow</code></pre>
<p><code>chay/k8s-12-5-lab/solution/netpol.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-ingress
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
        - podSelector:
            matchLabels: {app: worker}
      ports:
        - protocol: TCP
          port: 3000
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: giam-sat
          podSelector:
            matchLabels: {app: prometheus}
      ports:
        - protocol: TCP
          port: 9100
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-postgres
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: postgres}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-and-worker-to-redis
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: redis}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
        - podSelector:
            matchLabels: {app: worker}
      ports:
        - protocol: TCP
          port: 6379</code></pre>
<p><code>chay/k8s-12-5-lab/solution/ho-so-mesh.yaml</code></p>
<pre><code class="language-yaml"># Dossier "do we need a mesh" for LabFlow — the reference solution.
vps:
  ramMB: 6144
giaDinh:
  cpuMoiSidecar: 0.20
  ramMBMoiSidecar: 60
  thuLaiThemMoiChang: 2
  soChangLongNhau: 3
nhuCau:
  mtlsGiuaService: false         # NetworkPolicy blocks the paths; no customer requirement of "encryption inside the cluster" yet
  phanQuyenTheoPhuongThuc: false
  chiaLuuLuongTheoPhanTram: false  # canary is already possible with the Gateway API of chapter 3
  quanSatMoiCuocGoi: false         # metrics and logs already exist in api
quyetDinh:
  chon: khong-mesh
  lyDo:
    - noi: "10 Pod mà mỗi Pod thêm sidecar thì tốn thêm CPU"
      so: 2.0
      don_vi: vCPU
      nguon: tinh                   # 10 Pods x 0.20 vCPU, printed by 05-mesh-tinh.mjs
    - noi: "RAM thêm cho riêng proxy, so với 6144 MB của một VPS"
      so: 600
      don_vi: MB
      nguon: tinh                   # 10 Pod x 60 MB
    - noi: "thử lại 2 lần ở mỗi chặng, trong chuỗi 3 chặng GIẢ ĐỊNH (LabFlow thật chỉ có 2): tối đa lần gọi tới dịch vụ cuối cho MỘT yêu cầu của người dùng"
      so: 27
      don_vi: lần
      nguon: gia-dinh               # (1+2)^3: the arithmetic is right, but 3 hops is an assumption
  dieuKienXemLai:
    - khi: "số dịch vụ riêng lẻ trong cụm (không tính Postgres, Redis) tăng tới"
      nguong: 12
      don_vi: dịch vụ               # a threshold set by the team, not a Kubernetes standard
    - khi: "một khách hàng yêu cầu mã hoá mọi kết nối trong cụm và có hợp đồng ghi rõ"
      nguong: 1
      don_vi: hợp đồng</code></pre>
<p>Run the grader on the solution:</p>
<pre><code class="language-bash">node chay/k8s-12-5-lab/06-cham.mjs solution</code></pre>
<div class="out">✓ M1  CRD: 9/9 phiếu mẫu được nhận hoặc từ chối đúng
✓ M2  CRD: tên, một phiên bản lưu, subresource status, cột in
✓ M3  Operator: tạo đủ mọi thứ và vòng sau yên lặng (S1, S2)
✓ M4  Operator: tự sửa khi bị sửa tay và khi spec đổi (S3, S4)
✓ M5  Operator: tắt rồi bật lại vẫn đúng (S5)
✓ M6  Operator: xoá PhongLab thì dọn sạch, không kẹt Terminating (S6)
✓ M7  RBAC: đủ quyền, không thừa quyền nguy hiểm, RoleBinding đúng
✓ M8  NetworkPolicy: 13/13 luồng đúng
hồ sơ mesh (chỉ kiểm hình thức, không tính điểm máy): đủ hình thức
MÁY CHẤM: 8/8</div>
<p>Each station on its own, to compare with your own output:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
--- 9 phiếu mẫu đi qua schema ---
✓ p201-hop-le              mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p301-toi-thieu           mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p302-ky-thuat            mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p401-toa-la              mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: chỉ nhận A|B, nhận "C")
✓ p501-qua-lon             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.sucChua: phải &lt;= 60, nhận 500)
✓ p601-may-nhieu-hon-cho   mong TỪ CHỐI                    nhận TỪ CHỐI  (spec: soMay không được lớn hơn sucChua)
✓ p701-gio-sai             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.gio: không khớp pattern, nhận "7h-21h")
✓ p801-thieu-toa           mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: bắt buộc)
✓ p901-truong-la           mong CHẤP NHẬN, CẮT spec.wifi   nhận CHẤP NHẬN, CẮT spec.wifi
--- cấu trúc CRD ---
✓ metadata.name = "phonglabs.labflow.example.com" (phải là &lt;plural&gt;.&lt;group&gt; = "phonglabs.labflow.example.com")
✓ đúng một phiên bản storage: true (có 1)
✓ phiên bản lưu có subresources.status (để controller ghi status riêng)
✓ cột in có .spec.toa và .spec.sucChua (hiện có: .spec.toa, .spec.sucChua, .spec.baoTri, .status.dangDat, .metadata.creationTimestamp)
phiếu xử lý đúng: 9/9</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/
S1  apply p201 và p301, chạy 1 vòng
✓ ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi 8 lần
✓ cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation
S2  không ai làm gì, chạy thêm 1 vòng
✓ vòng yên lặng không ghi gì (ghi 0 lần)
S3  ai đó sửa tay ConfigMap phong-p201: soMay=999
✓ sau 1 vòng ConfigMap về lại soMay=28 (mong 28)
S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)
✓ trangThai=bao-tri, status.phase=BaoTri, observedGeneration=2 (mong bao-tri, BaoTri, 2)
S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)
✓ sau tối đa 2 vòng: ConfigMap p302 có, p301.soMay=10 (mong 10)
S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng
✓ p201 đã biến mất khỏi cụm
✓ ConfigMap phong-p201 đã bị dọn theo chủ
✓ sổ ngoài đã xoá dòng p201
M3 hội tụ + yên lặng: đạt | M4 tự sửa lệch: đạt | M5 khởi động lại: đạt | M6 xoá sạch: đạt</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
controller đã gọi 44 lần, thuộc 7 loại khác nhau:
✓ list    phonglabs.labflow.example.com           
✓ patch   phonglabs.labflow.example.com           
✓ get     configmaps                              
✓ create  configmaps                              
✓ update  phonglabs.labflow.example.com/finalizers (vì blockOwnerDeletion: true)
✓ patch   phonglabs.labflow.example.com/status    
✓ patch   configmaps                              
--- quyền thừa (có trong Role, controller chưa dùng): không
✓ Role không có dấu * và không đụng tới secrets
✓ RoleBinding trỏ đúng Role "phonglab-operator" và đúng ServiceAccount "phonglab-operator" (roleRef.name hiện là "phonglab-operator")
thiếu quyền: 0 loại → M7 đạt</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
✓ labflow/web            -&gt; api      :3000  mong CHO   nhận CHO  (luật api-ingress)
✓ labflow/worker         -&gt; api      :3000  mong CHO   nhận CHO  (luật api-ingress)
✓ labflow/api            -&gt; postgres :5432  mong CHO   nhận CHO  (luật api-to-postgres)
✓ labflow/api            -&gt; redis    :6379  mong CHO   nhận CHO  (luật api-and-worker-to-redis)
✓ labflow/worker         -&gt; redis    :6379  mong CHO   nhận CHO  (luật api-and-worker-to-redis)
✓ giam-sat/prometheus    -&gt; api      :9100  mong CHO   nhận CHO  (luật api-ingress)
✓ labflow/web            -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; redis    :6379  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/worker         -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/api            -&gt; api      :3000  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; api      :22    mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ giam-sat/agent-la      -&gt; api      :9100  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ thu-nghiem/curl-lung-tung -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
đúng 13/13 luồng</div>
<p>Read three things carefully. One: the last two points (C9, C10) are not part of 8/8. The solution chooses “no mesh”, but someone who chooses a mesh still earns C9 if a real need is marked and the numbers make sense. Two: the solution’s Role has <em>no</em> <code>get</code> on <code>phonglabs</code> because the controller never calls it; if you change the controller to read each form, the grader will report it missing and you must add it. Least privilege follows the code. Three: 13/13 flows correct, yet NetworkPolicy is only one layer: it does not see the HTTP method, does not encrypt, and does not replace RBAC.</p>

<h3>🛠 Project milestone 12 — add a kind of object of your own, and decide about a mesh</h3>
<p>Apply it to the topic you registered in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">opening lesson</a> of the “LabFlow on Kubernetes” project. This is an extension milestone, done after the capstone of chapter 11 already runs. For the default LabFlow the object is <code>PhongLab</code> as in the lab; other topics choose an object of the same size.</p>
<h4>✅ Required</h4>
<ol><li>A CRD for your topic’s object with a schema containing at least: one <code>enum</code>, one numeric bound, one <code>required</code>, one <code>default</code>, one CEL rule; plus a set of sample forms (at least 3 valid, 4 invalid) and a checker program similar to program 01</li><li>A level-based controller with a test for all six kinds of scenario (create, quiet, hand edit, spec change, restart, delete), runnable on the fake cluster or on kind</li><li>A minimal Role for the controller, checked with <code>auth can-i</code> or program 03</li><li>A default-deny NetworkPolicy for your topic’s namespace, with a flow matrix of at least 8 pairs</li><li><code>docs/mesh.md</code>: a one-page decision with the needs, the cheaper options, the cost arithmetic and the conditions to revisit</li></ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>A second version of the CRD with a conversion test in both directions</li><li>Prove on kind that the policy really blocks (your cluster has an enforcing CNI) using a “stranger” Pod</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>Suggested object and the controller’s job</th><th>What to look at in the mesh dossier</th></tr></thead><tbody>
<tr><td>LabFlow</td><td><code>PhongLab</code>: a ConfigMap of opening hours and an off-cluster booking ledger</td><td>Worker calls api, api calls the database: how many hops in a row?</td></tr>
<tr><td>Clinic / sports court booking</td><td><code>KhungGio</code> or <code>San</code>: create a reminder CronJob from the opening hours</td><td>Outside peak hours do you still need all those sidecars?</td></tr>
<tr><td>ShopFlow</td><td><code>ChienDich</code> (promotion): switch a discount flag on and off by schedule</td><td>Do the cart and order services have a requirement to encrypt inside the cluster?</td></tr>
<tr><td>LMS mini</td><td><code>BaiTap</code> (assignment): create a grading Job by the due date</td><td>Does a sidecar bother a short Job (a Job waiting for its proxy)?</td></tr>
<tr><td>IoT</td><td><code>NguongCanhBao</code> (alert threshold): generate the configuration for the threshold-evaluating worker</td><td>More devices means more Pods, and sidecar cost grows with them</td></tr>
<tr><td>Self-chosen topic</td><td>Choose an object that has data rules and a background job</td><td>Pose one question for the mesh yourself and answer it with numbers</td></tr>
</tbody></table>
<p><strong>Deliverable:</strong> a folder <code>ops/phonglab/</code> (rename for your topic) holding the CRD, the sample forms, the controller, the Role and the NetworkPolicy; a checker program that prints a “✓/✗” table like the lab; and <code>docs/mesh.md</code>. If you rename the object, edit the list of forms in the matching checker program.</p>
<p><strong>Done when:</strong> your checker prints all ✓ for the six controller scenarios and the sample forms; there is at least one measurable revisit condition for the mesh; and you can answer the three questions of section 12 aloud for your own topic. When all the milestones are submitted you hold a repository that runs end to end on a cluster, ready to show in an internship interview.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-kiem-crd.mjs starter</code> and <code>04-netpol.mjs starter</code>. Write on paper the first three ✗ lines of each and guess which rule is missing before reading sections 5 and 8.</li><li>Fix each file in <code>starter/</code>, running <code>node chay/k8s-12-5-lab/06-cham.mjs starter</code> after every change until it prints <code>MÁY CHẤM: 8/8</code>.</li><li>In <code>solution/crd-phonglab.yaml</code> (restore it afterwards) change <code>maximum: 60</code> to <code>25</code>, run <code>node chay/k8s-12-5-lab/01-kiem-crd.mjs solution</code> and write one sentence: which form changes result, and why?</li><li>In <code>solution/ho-so-mesh.yaml</code> (restore it afterwards) change <code>thuLaiThemMoiChang</code> from 2 to 1, run <code>node chay/k8s-12-5-lab/05-mesh-tinh.mjs solution</code> and write down the maximum for the assumed 3-hop chain.</li></ol><p><strong>Done when:</strong> step 2 prints <code>MÁY CHẤM: 8/8</code>; step 3 reports <code>p201-hop-le</code> expected accept but received reject with “phải &lt;= 25, nhận 30”, and your sentence names that form; step 4 prints <code>(1+1)^3 = 8</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">CRD (Custom Resource Definition)</span><span class="v">Teaches the API server a new object kind with a schema; it only stores and checks, it does nothing by itself.</span></div><div class="kv"><span class="k">Reconcile</span><span class="v">One pass of comparing what the spec wants with what exists and fixing the difference.</span></div><div class="kv"><span class="k">Level-triggered / edge-triggered</span><span class="v">Look at the current state on every pass, or react only to a new event.</span></div><div class="kv"><span class="k">Finalizer</span><span class="v">Keeps an object in the deleting state until the controller has cleaned the outside part.</span></div><div class="kv"><span class="k">ownerReferences</span><span class="v">Written on a child object so the garbage collector deletes it when the owner disappears.</span></div><div class="kv"><span class="k">Idempotent</span><span class="v">Doing it twice gives the same result as doing it once.</span></div><div class="kv"><span class="k">NetworkPolicy</span><span class="v">Rules that allow flows by label, namespace and port; needs a CNI that enforces them.</span></div><div class="kv"><span class="k">Sidecar</span><span class="v">An extra container in every Pod doing encryption, retries and metrics; it costs CPU and RAM.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A CRD schema is the door: each missing rule lets one kind of wrong form in, and a set of sample forms should run in CI.</li><li>A correct controller thinks by level and remembers nothing in RAM; test it with quiet, hand-edit, spec-change, stop-start and delete scenarios.</li><li>A finalizer cleans what is outside the cluster, ownerReferences cleans what is inside; missing either leaves litter or a stuck Terminating.</li><li>The Role holds only the calls the controller really makes; no <code>secrets</code> and no <code>*</code>.</li><li>In a NetworkPolicy, two selectors in one element mean AND, two elements mean OR; always test with a Pod that is not allowed.</li><li>A mesh decision needs a real need, arithmetic (sidecars, the retry multiplication) and measurable revisit conditions; one VPS is still enough until that need exists.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Extend the Kubernetes API with CustomResourceDefinitions</span><span class="lc-sub">The official page on schemas, defaults, pruning and CEL for CRDs.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Finalizers</span><span class="lc-sub">Why an object stays in Terminating and when the marker may be removed.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Role, RoleBinding and least privilege for a controller.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies</span><span class="lc-sub">How Pods are selected, AND versus OR for sources, and the CNI that must enforce them.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Datadog — multi-region connectivity incident (08/03/2023)</span><span class="lc-sub">The official write-up: the cluster network beneath every policy and mesh can fail too.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105 (kubernetes #71411)</span><span class="lc-sub">The API-server flaw that allowed privilege escalation, and why you keep Kubernetes up to date.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · 🧪 Lab chương 12 + 🛠 Mốc dự án 12</span>
<h2>Mở rộng Kubernetes chỉ đáng tin khi schema chặn được phiếu sai, controller sống sót qua lần khởi động lại, và hồ sơ nói rõ vì sao chưa cần mesh</h2>
<p class="lead">Trưởng nhóm SWP391 muốn LabFlow có “phiếu phòng lab” là một loại đối tượng riêng của cụm, có một controller (chương trình đối soát) tự giữ ConfigMap và sổ ngoài cụm cho khớp, có quyền tối thiểu, có tường nội bộ, và có một trang giấy trả lời “có cần service mesh (lớp proxy quản lý mọi cuộc gọi giữa các dịch vụ) không”. Bạn nhận bản khởi đầu có lỗi ở cả năm chỗ. Bạn sửa tới khi máy chấm đạt 8/8, rồi bảo vệ quyết định bằng số.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2 — kiểm dữ liệu ngay cửa</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design 5.2 — thử lại, lùi dần và timeout</a>: dữ liệu xấu phải bị chặn ở cửa chứ không để lọt vào trong, và thử lại không idempotent (chạy hai lần ra kết quả khác một lần) thì nguy hiểm. Lab này không giảng lại hai ý đó. Nó đặt chúng vào cụm: schema của CRD là “cái cửa”, và thử lại lồng nhau là phép nhân ở trạm mesh.</p></div>
<p>Lab ghép bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">12.1 CRD</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">12.2 operator</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">12.3 service mesh</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-4-mesh-hay-khong">12.4 có cần mesh không</a>. Chương này nằm sau dự án cuối khoá, nên Mốc 12 là mốc <strong>mở rộng</strong>: bạn làm khi đã có LabFlow chạy trên cụm.</p>

<h3>1. Bối cảnh — kiểm tra từng cửa trước khi mở chi nhánh</h3>
<p>Tình huống giả định: nhóm bạn quản lý phòng lab bằng một bảng tính. Mỗi phòng có toà, sức chứa, số máy, giờ mở và cờ bảo trì. Có người gõ sức chứa 500, có người gõ giờ “7h-21h”. Trưởng nhóm chốt: biến “phòng lab” thành một loại đối tượng của Kubernetes (CRD, Custom Resource Definition, bản định nghĩa loại đối tượng tự đặt), để API server soát phiếu thay con người, và viết một operator (chương trình con luôn chạy, so điều bạn muốn với điều đang có rồi kéo hai thứ lại gần nhau) để mỗi phiếu tự sinh ConfigMap và dòng trong sổ đặt phòng ngoài cụm.</p>
<p>Liên tưởng đời thường: ban quản lý chuỗi quán in <strong>mẫu phiếu mở chi nhánh</strong> (CRD) với ô bắt buộc và mức tối đa. Lễ tân (API server) từ chối phiếu điền sai ngay tại quầy. Một quản lý ca (controller) cầm phiếu đã duyệt đi vòng: thấy chi nhánh thiếu bếp thì dựng bếp, thấy ai sửa tay bếp thì đặt lại đúng phiếu. Thẻ từ của quản lý ca (RBAC) chỉ mở đúng các phòng anh ấy cần. Cửa nội bộ (NetworkPolicy) chỉ mở cho người có phận sự. Và trước khi thuê thêm một đội “tài xế riêng” cho mỗi xe (mesh), ban quản lý đếm xem có đáng không.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Sửa CRD</span><span class="lz-d">Phiếu sai bị từ chối ngay tại cửa; phiếu đúng được nhận và điền mặc định.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Sửa operator</span><span class="lz-d">Sống sót qua sửa tay, đổi spec, khởi động lại và xoá.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Quyền tối thiểu</span><span class="lz-d">Role đủ cho việc controller làm, không hơn.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Tường nội bộ</span><span class="lz-d">13 luồng: luồng cần thì mở, luồng thừa thì đóng.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Hồ sơ mesh</span><span class="lz-d">Tính chi phí sidecar, tính phép nhân thử lại, chọn có số.</span></div><div class="lz-step"><span class="lz-k">Trạm 6</span><span class="lz-t">Thử trên kind</span><span class="lz-d">Cài CRD thật, thấy từ chối thật, kiểm quyền thật.</span></div></div>
<p>Trước khi bắt đầu, nhớ <strong>ba loại nội dung</strong> của khoá này. Lab dùng cả ba và luôn ghi rõ loại nào:</p>
<table><thead><tr><th>Loại</th><th>Trong lab này</th><th>Có output trong bài?</th></tr></thead><tbody>
<tr><td>Chạy thật trên máy soạn</td><td>js-yaml đọc mọi tệp YAML (chương trình 00); <code>kubectl</code> client sinh ServiceAccount và RoleBinding (chương trình 07)</td><td>Có, chép từ lần chạy</td></tr>
<tr><td>Mô phỏng Node</td><td>Schema CRD, cụm giả cho operator, RBAC, NetworkPolicy, phép tính mesh (chương trình 01–06). Dòng đầu mỗi chương trình ghi rõ “MÔ PHỎNG” và quy tắc theo trang tài liệu nào</td><td>Có, và không bao giờ là output của kubectl</td></tr>
<tr><td>Lệnh trên cụm kind của bạn</td><td>Trạm 6: cài CRD, apply phiếu, hỏi quyền</td><td>Không. Bài mô tả bằng lời điều cần thấy và “Đạt khi”</td></tr>
</tbody></table>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Mỗi thứ trong lab do một thành phần khác nhau xử lý. Khi hỏng, biết ai từ chối thì biết sửa ở đâu.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">API server (cửa nhận lệnh)</span><span class="lz-v">Nhận CRD, soát từng phiếu PhongLab theo openAPIV3Schema, điền giá trị mặc định, cắt trường lạ, hỏi RBAC “người này có quyền không”. Phiếu sai bị trả về ở đây, trước khi chạm kho.</span></div><div class="lz-layer"><span class="lz-k">etcd (kho trạng thái của cụm)</span><span class="lz-v">Lưu phiếu hợp lệ. Etcd dùng thuật toán đồng thuận Raft; lý thuyết nằm ở khoá distributed-systems, lab không đụng tới.</span></div><div class="lz-layer"><span class="lz-k">operator của bạn (một Pod trong cụm)</span><span class="lz-v">Liệt kê PhongLab, so với ConfigMap và sổ ngoài, ghi lại phần chênh. Nó là <em>khách</em> của API server, dùng ServiceAccount và Role bạn cấp.</span></div><div class="lz-layer"><span class="lz-k">garbage collector (bộ dọn rác, trong controller manager)</span><span class="lz-v">Thấy PhongLab biến mất thì dọn ConfigMap có ownerReferences trỏ về nó.</span></div><div class="lz-layer"><span class="lz-k">CNI plugin (phần mềm mạng của cụm) trên node</span><span class="lz-v">Thực thi NetworkPolicy. Không có CNI hỗ trợ thì policy tạo ra mà không có tác dụng (trang network-policies cảnh báo điều này).</span></div><div class="lz-layer"><span class="lz-k">Data plane của mesh (nếu bạn bật)</span><span class="lz-v">Proxy sidecar cạnh mỗi Pod. Lab tính cái giá của nó chứ không cài nó.</span></div></div>
<p>Ba từ cần nhớ. <strong>Reconcile</strong> (đối soát) là một lần so “điều spec muốn” với “điều đang có” rồi sửa chỗ lệch. <strong>Finalizer</strong> (chốt giữ việc dọn dẹp) là tên một việc còn dở; đối tượng có finalizer khi bị xoá thì chỉ đặt <code>deletionTimestamp</code> (thời điểm bị xoá) và đứng chờ ở trạng thái “Terminating” (đang xoá) tới khi controller làm xong việc và gỡ chốt. <strong>ownerReferences</strong> (tham chiếu chủ sở hữu) là dòng ghi trên ConfigMap con “tôi thuộc về PhongLab này”; chủ mất thì con bị dọn theo. Chi tiết ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">bài 12.2</a>.</p>

<h3>3. Đề bài — mười yêu cầu</h3>
<p>Giữ nguyên tên, vì máy chấm đọc đúng tên: tệp <code>crd-phonglab.yaml</code>, <code>controller.mjs</code>, <code>rbac-operator.yaml</code>, <code>netpol.yaml</code>, <code>ho-so-mesh.yaml</code> trong thư mục <code>starter/</code>; hàm <code>taoController(cum)</code> trả về một đối tượng có hàm <code>motVong()</code>.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody>
<tr><td>C1</td><td>CRD nhận hoặc từ chối đúng cả 9 phiếu mẫu trong <code>mau/</code> (kể cả cắt trường lạ)</td><td>12.1</td></tr>
<tr><td>C2</td><td>CRD đặt tên đúng dạng <code>plural.group</code>, có đúng một phiên bản lưu, có subresource <code>status</code>, có cột in cho <code>.spec.toa</code> và <code>.spec.sucChua</code></td><td>12.1</td></tr>
<tr><td>C3</td><td>Operator tạo đủ ConfigMap, sổ ngoài, finalizer, status; vòng sau không ghi gì thêm</td><td>12.2</td></tr>
<tr><td>C4</td><td>Operator tự sửa khi ConfigMap bị sửa tay và khi spec đổi</td><td>12.2</td></tr>
<tr><td>C5</td><td>Operator tắt rồi bật lại vẫn xử lý được phiếu mới và phiếu đổi trong lúc tắt</td><td>12.2</td></tr>
<tr><td>C6</td><td>Xoá PhongLab thì dọn sạch ConfigMap con và sổ ngoài, không kẹt Terminating</td><td>12.2</td></tr>
<tr><td>C7</td><td>Role đủ cho mọi lệnh gọi API của controller, không dấu <code>*</code>, không đụng <code>secrets</code>, RoleBinding trỏ đúng</td><td>8.1, 12.2</td></tr>
<tr><td>C8</td><td>NetworkPolicy: 13 luồng đúng (6 luồng được phép, 7 luồng bị chặn)</td><td>8.2, 12.4</td></tr>
<tr><td>C9</td><td>Hồ sơ mesh: chọn có số, ít nhất 2 lý do, ít nhất 1 điều kiện xem lại đo được</td><td>12.3, 12.4</td></tr>
<tr><td>C10</td><td>Trả lời miệng 3 câu hỏi ở mục 12, mỗi câu dưới 2 phút</td><td>12.1–12.4</td></tr>
</tbody></table>
<p>Các ngưỡng như “13 luồng” hay “không dấu *” là <strong>luật của đề lab</strong> để máy chấm được, không phải quy tắc của Kubernetes.</p>

<h3>4. Mã khởi đầu — chép về máy</h3>
<p>Trạm 1 tới 5 không cần cụm. Bạn cần Node 22.18 trở lên (chạy thẳng được tệp <code>.mjs</code>), gói js-yaml, và <code>kubectl</code> cho chương trình 07. Trên Windows, gõ lệnh trong WSL (môi trường Linux trong Windows). Mọi lệnh <code>node chay/…</code> chạy từ thư mục <code>lab-12-5</code>. Chép luôn thư mục <code>solution/</code> về máy nhưng <strong>chưa mở</strong>: chương trình 07 đọc <code>solution/rbac-operator.yaml</code> để đối chiếu, và các chương trình khác nhận tên thư mục <code>starter</code> hoặc <code>solution</code> làm tham số.</p>
<pre><code class="language-bash">mkdir -p lab-12-5/chay/k8s-12-5-lab/{starter,solution,mau,phathu-bo-owner} lab-12-5/tmp
cd lab-12-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Các tệp “khung” dùng chung. <code>chay/k8s-12-5-lab/lib.mjs</code> chọn thư mục bài làm và đọc YAML:</p>
<pre><code class="language-javascript">// Phần dùng chung: tìm thư mục bài làm, đọc YAML bằng js-yaml.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('.', import.meta.url));
// "starter" và "solution" là hai thư mục cạnh tệp này; đường dẫn khác thì dùng nguyên văn
export const thuMuc = (arg = 'starter') =&gt; (['starter', 'solution'].includes(arg) ? path.join(ROOT, arg) : path.resolve(arg));
export const doc = (...duong) =&gt; yaml.loadAll(fs.readFileSync(path.join(...duong), 'utf8')).filter(Boolean);
export const mot = (...duong) =&gt; doc(...duong)[0];
export const laChayTrucTiep = (url) =&gt; process.argv[1] &amp;&amp; url === new URL(&#96;file://&#36;{path.resolve(process.argv[1])}&#96;).href;</code></pre>
<p><code>chay/k8s-12-5-lab/schema.mjs</code> — bộ soát schema mô phỏng (giống bộ ở bài 12.1). Nó hiểu kiểu dữ liệu, <code>enum</code> (danh sách giá trị được phép), <code>minimum</code> và <code>maximum</code> (cận dưới, cận trên), <code>pattern</code> (mẫu chuỗi), <code>required</code> (trường bắt buộc), <code>default</code> (giá trị điền sẵn), cắt trường lạ và vài luật CEL (Common Expression Language, ngôn ngữ viết biểu thức kiểm tra ngắn) so sánh đơn giản. Nó <strong>không phải</strong> bộ CEL thật:</p>
<pre><code class="language-javascript">// Bản MÔ PHỎNG nhỏ cách API server xử lý một custom object theo openAPIV3Schema.
export function xuLy(schema, obj, cu) {
  const loi = [], cat = [], them = [];
  const di = (s, v, old, path) =&gt; {
    if (s.type === 'object') {
      if (typeof v !== 'object' || v === null || Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là object&#96;);
      for (const k of Object.keys(v)) if (!s.properties?.[k]) { cat.push(&#96;&#36;{path}.&#36;{k}&#96;); delete v[k]; }
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] === undefined &amp;&amp; sub.default !== undefined) { v[k] = sub.default; them.push(&#96;&#36;{path}.&#36;{k}=&#36;{sub.default}&#96;); }
      for (const k of s.required ?? []) if (v[k] === undefined) loi.push(&#96;&#36;{path}.&#36;{k}: bắt buộc&#96;);
      for (const [k, sub] of Object.entries(s.properties ?? {}))
        if (v[k] !== undefined) di(sub, v[k], old?.[k], &#96;&#36;{path}.&#36;{k}&#96;);
    } else if (s.type === 'array') {
      if (!Array.isArray(v)) return loi.push(&#96;&#36;{path}: phải là array&#96;);
      if (s.maxItems !== undefined &amp;&amp; v.length &gt; s.maxItems) loi.push(&#96;&#36;{path}: tối đa &#36;{s.maxItems} phần tử&#96;);
      v.forEach((x, i) =&gt; di(s.items, x, undefined, &#96;&#36;{path}[&#36;{i}]&#96;));
    } else {
      const dung = s.type === 'integer' ? Number.isInteger(v) : typeof v === s.type;
      if (!dung) return loi.push(&#96;&#36;{path}: phải là &#36;{s.type}, nhận &#36;{JSON.stringify(v)}&#96;);
      const doi = old === undefined || old !== v; // ratcheting: giá trị lá không đổi thì được tha
      const bao = (m) =&gt; doi &amp;&amp; loi.push(&#96;&#36;{path}: &#36;{m}&#96;);
      if (s.enum &amp;&amp; !s.enum.includes(v)) bao(&#96;chỉ nhận &#36;{s.enum.join('|')}, nhận &#36;{JSON.stringify(v)}&#96;);
      if (s.minimum !== undefined &amp;&amp; v &lt; s.minimum) bao(&#96;phải &gt;= &#36;{s.minimum}&#96;);
      if (s.maximum !== undefined &amp;&amp; v &gt; s.maximum) bao(&#96;phải &lt;= &#36;{s.maximum}, nhận &#36;{v}&#96;);
      if (s.maxLength !== undefined &amp;&amp; v.length &gt; s.maxLength) bao(&#96;dài tối đa &#36;{s.maxLength}&#96;);
      if (s.pattern &amp;&amp; !new RegExp(s.pattern).test(v)) bao(&#96;không khớp pattern, nhận &#36;{JSON.stringify(v)}&#96;);
    }
    for (const r of s['x-kubernetes-validations'] ?? []) {
      const chuyenTiep = r.rule.includes('oldSelf');
      if (chuyenTiep &amp;&amp; old === undefined) continue; // luật chuyển tiếp không chạy khi tạo mới
      if (loi.some((l) =&gt; l.startsWith(path))) continue;
      if (!tinh(r.rule, v, old)) loi.push(&#96;&#36;{path}: &#36;{r.message}&#96;);
    }
  };
  const moi = structuredClone(obj);
  for (const k of ['spec', 'status']) {
    if (moi[k] === undefined) { if (schema.required?.includes(k)) loi.push(&#96;&#36;{k}: bắt buộc&#96;); continue; }
    di(schema.properties[k], moi[k], cu?.[k], k);
  }
  return { loi, cat, them, obj: moi };
}
// Chỉ hiểu một mẩu rất nhỏ của CEL: self, oldSelf, .ten, so sánh. KHÔNG phải bộ chạy CEL thật.
function tinh(rule, self, oldSelf) {
  if (!/^(oldSelf|self)(&#92;.&#92;w+)? (==|!=|&lt;=|&gt;=|&lt;|&gt;) (oldSelf|self)(&#92;.&#92;w+)?$/.test(rule))
    throw new Error(&#96;mô phỏng không hiểu luật CEL: &#36;{rule}&#96;);
  return new Function('self', 'oldSelf', &#96;return &#36;{rule}&#96;)(self, oldSelf);
}</code></pre>
<p><code>chay/k8s-12-5-lab/cum-gia.mjs</code> — cụm giả trong bộ nhớ cho operator. Đọc kỹ đầu tệp: nó ghi rõ giữ quy tắc nào và bỏ qua gì.</p>
<pre><code class="language-javascript">// Cụm GIẢ trong bộ nhớ — KHÔNG phải Kubernetes thật. Chỉ đủ để thử một controller PhongLab.
// Giữ đúng các quy tắc sau (kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/ và .../owners-dependents/):
//  - xoá một đối tượng còn finalizer ⇒ chỉ đặt deletionTimestamp, đối tượng vẫn nằm đó ("Terminating") cho tới khi finalizer được gỡ hết;
//  - đối tượng con có ownerReferences trỏ uid của chủ ⇒ chủ biến mất thì con bị dọn theo (garbage collector);
//  - generation tăng khi spec đổi (không tăng khi chỉ đổi status);
//  - tạo trùng tên ⇒ lỗi AlreadyExists.
// BỎ QUA: etcd, resourceVersion/409, watch, RBAC, admission, schema CRD (mặc định điền tay ở apDung), mạng, nhiều controller cùng chạy.
export function mergePatch(dich, va) {
  if (va === null || typeof va !== 'object' || Array.isArray(va)) return va;
  const kq = dich &amp;&amp; typeof dich === 'object' &amp;&amp; !Array.isArray(dich) ? { ...dich } : {};
  for (const [k, v] of Object.entries(va)) { if (v === null) delete kq[k]; else kq[k] = mergePatch(kq[k], v); }
  return kq;
}
const G = 'labflow.example.com';

export class CumGia {
  labs = new Map(); cms = new Map(); soNgoai = new Map();
  calls = [];   // mỗi lệnh gọi API của controller: { verb, resource, group, lyDo? }
  ghi = 0;      // số lần GHI (tạo/sửa) mà controller đã làm, kể cả ghi vào sổ ngoài
  #uid = 0;

  // ---- phía NGƯỜI DÙNG (như kubectl) ----
  apDung(lab) {
    const o = structuredClone(lab);
    o.metadata = { ...o.metadata, uid: &#96;uid-&#36;{++this.#uid}&#96;, generation: 1 };
    o.spec = { soMay: 0, baoTri: false, ...o.spec };          // giả lập "default" của CRD
    this.labs.set(o.metadata.name, o);
  }
  suaSpec(ten, va) {
    const l = this.labs.get(ten), cu = JSON.stringify(l.spec);
    l.spec = mergePatch(l.spec, va);
    if (JSON.stringify(l.spec) !== cu) l.metadata.generation++;
  }
  xoa(ten) {
    const l = this.labs.get(ten);
    if ((l.metadata.finalizers ?? []).length) l.metadata.deletionTimestamp ??= 'da-dat';
    else this.#giaiPhong(l);
  }
  suaTayCM(ten, data) { Object.assign(this.cms.get(ten).data, data); }
  #giaiPhong(l) {
    this.labs.delete(l.metadata.name);
    for (const [ten, cm] of this.cms) if ((cm.metadata.ownerReferences ?? []).some((o) =&gt; o.uid === l.metadata.uid)) this.cms.delete(ten);
  }

  // ---- phía CONTROLLER (mỗi hàm là một lệnh gọi API, được ghi lại) ----
  #goi(verb, resource, group = '', lyDo) { this.calls.push({ verb, resource, group, ...(lyDo ? { lyDo } : {}) }); }
  list() { this.#goi('list', 'phonglabs', G); return [...this.labs.values()].map((x) =&gt; structuredClone(x)); }
  getCM(ten) { this.#goi('get', 'configmaps'); const c = this.cms.get(ten); return c ? structuredClone(c) : null; }
  createCM(cm) {
    this.#goi('create', 'configmaps');
    if ((cm.metadata.ownerReferences ?? []).some((o) =&gt; o.blockOwnerDeletion)) this.#goi('update', 'phonglabs/finalizers', G, 'blockOwnerDeletion: true');
    if (this.cms.has(cm.metadata.name)) throw new Error(&#96;AlreadyExists: configmap "&#36;{cm.metadata.name}"&#96;);
    this.cms.set(cm.metadata.name, structuredClone(cm)); this.ghi++;
  }
  patchCM(ten, va) { this.#goi('patch', 'configmaps'); const c = this.cms.get(ten); c.data = mergePatch(c.data, va.data); this.ghi++; }
  patchLab(ten, va) {
    this.#goi('patch', 'phonglabs', G);
    const l = this.labs.get(ten); if (!l) throw new Error(&#96;NotFound: phonglab "&#36;{ten}"&#96;);
    l.metadata = mergePatch(l.metadata, va.metadata); this.ghi++;
    if (l.metadata.deletionTimestamp &amp;&amp; !(l.metadata.finalizers ?? []).length) this.#giaiPhong(l);
    return structuredClone(l);
  }
  patchStatus(ten, status) { this.#goi('patch', 'phonglabs/status', G); this.labs.get(ten).status = structuredClone(status); this.ghi++; }
  // sổ ngoài cụm (vd hệ thống đặt phòng cũ): KHÔNG phải lệnh gọi API, nên không vào calls
  ghiSoNgoai(k, v) { this.soNgoai.set(k, structuredClone(v)); this.ghi++; }
  xoaSoNgoai(k) { this.soNgoai.delete(k); this.ghi++; }
}</code></pre>
<p><code>chay/k8s-12-5-lab/app.yaml</code> — LabFlow mini cộng ba “người ngoài” để thử tường: Prometheus và một agent lạ ở namespace <code>giam-sat</code>, một Pod lung tung ở <code>thu-nghiem</code>. Ảnh <code>labflow-*</code> là ảnh giả định của đề tài, không kéo về chạy trong lab.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow
---
apiVersion: v1
kind: Namespace
metadata:
  name: giam-sat
---
apiVersion: v1
kind: Namespace
metadata:
  name: thu-nghiem
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: labflow-web:1.0.0
          ports:
            - containerPort: 8080
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow
spec:
  replicas: 3
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
        - name: api
          image: labflow-api:1.0.0
          ports:
            - containerPort: 3000
            - containerPort: 9100
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: {app: worker}
  template:
    metadata:
      labels: {app: worker}
    spec:
      containers:
        - name: worker
          image: labflow-worker:1.0.0
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: phonglab-operator
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: {app: phonglab-operator}
  template:
    metadata:
      labels: {app: phonglab-operator}
    spec:
      serviceAccountName: phonglab-operator
      containers:
        - name: operator
          image: labflow-operator:1.0.0
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: labflow
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels: {app: postgres}
  template:
    metadata:
      labels: {app: postgres}
    spec:
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: {app: redis}
  template:
    metadata:
      labels: {app: redis}
    spec:
      containers:
        - name: redis
          image: redis:7.4
          ports:
            - containerPort: 6379
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: giam-sat
spec:
  replicas: 1
  selector:
    matchLabels: {app: prometheus}
  template:
    metadata:
      labels: {app: prometheus}
    spec:
      containers:
        - name: prometheus
          image: busybox:1.36
          command: ["sleep", "3600"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: agent-la
  namespace: giam-sat
spec:
  replicas: 1
  selector:
    matchLabels: {app: agent-la}
  template:
    metadata:
      labels: {app: agent-la}
    spec:
      containers:
        - name: agent
          image: busybox:1.36
          command: ["sleep", "3600"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: curl-lung-tung
  namespace: thu-nghiem
spec:
  replicas: 1
  selector:
    matchLabels: {app: curl-lung-tung}
  template:
    metadata:
      labels: {app: curl-lung-tung}
    spec:
      containers:
        - name: curl
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<p>Chín phiếu mẫu trong <code>chay/k8s-12-5-lab/mau/</code>. Tên tệp cho biết phiếu muốn thử điều gì; kết quả mong đợi nằm trong chương trình 01.</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p201
  namespace: labflow
spec:
  toa: A
  sucChua: 30
  soMay: 28
  gio: "07:00-21:00"
  thietBi: [may-chieu, bang-trang]</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p301
  namespace: labflow
spec:
  toa: B
  sucChua: 20
  gio: "08:00-17:30"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p302
  namespace: labflow
spec:
  toa: B
  sucChua: 24
  soMay: 24
  gio: "07:30-20:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p401
  namespace: labflow
spec:
  toa: C
  sucChua: 30
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p501
  namespace: labflow
spec:
  toa: A
  sucChua: 500
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p601
  namespace: labflow
spec:
  toa: A
  sucChua: 20
  soMay: 25
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p701
  namespace: labflow
spec:
  toa: B
  sucChua: 20
  gio: "7h-21h"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p801
  namespace: labflow
spec:
  sucChua: 20
  gio: "07:00-21:00"</code></pre>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1alpha1
kind: PhongLab
metadata:
  name: p901
  namespace: labflow
spec:
  toa: A
  sucChua: 20
  gio: "07:00-21:00"
  wifi: phong-lab-5g</code></pre>
<p>Năm tệp <strong>bạn sẽ sửa</strong>, trong <code>chay/k8s-12-5-lab/starter/</code>. Đầu tiên là CRD:</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglab.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [sucChua, gio]
              properties:
                toa:
                  type: string
                sucChua:
                  type: integer
                  minimum: 1
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer</code></pre>
<p>Controller (có ba lỗi, chưa nói ở đâu):</p>
<pre><code class="language-javascript">// controller.mjs (BẢN KHỞI ĐẦU) — operator PhongLab nhìn thì chạy được, nhưng có ba lỗi. Tìm và sửa.
// Hợp đồng với máy chạy thử: export hàm taoController(cum) trả về { motVong() }.
// Mỗi "vòng" là một lần controller đi qua mọi PhongLab (như vòng thăm dò ở bài 12.2).
const FIN = 'labflow.example.com/giu-so-ngoai';

export function taoController(cum) {
  const daXuLy = new Set();                       // "uid nào mình đã làm rồi" — nhớ trong RAM

  function lamMotPhong(lab) {
    const ten = lab.metadata.name;
    if (daXuLy.has(lab.metadata.uid)) return;     // làm rồi thì thôi
    daXuLy.add(lab.metadata.uid);

    cum.patchLab(ten, { metadata: { finalizers: [...(lab.metadata.finalizers ?? []), FIN] } });
    cum.ghiSoNgoai(ten, { toa: lab.spec.toa, sucChua: lab.spec.sucChua });
    cum.createCM({
      apiVersion: 'v1', kind: 'ConfigMap',
      metadata: { name: &#96;phong-&#36;{ten}&#96;, namespace: lab.metadata.namespace },
      data: { toa: lab.spec.toa, sucChua: String(lab.spec.sucChua), soMay: String(lab.spec.soMay), gio: lab.spec.gio, trangThai: lab.spec.baoTri ? 'bao-tri' : 'mo' },
    });
    cum.patchStatus(ten, { observedGeneration: lab.metadata.generation, phase: lab.spec.baoTri ? 'BaoTri' : 'Mo' });
  }

  return {
    motVong() { for (const lab of cum.list()) lamMotPhong(lab); },
  };
}</code></pre>
<p>Role cho controller:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: phonglab-operator
  namespace: labflow
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs"]
    verbs: ["get", "list"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/status"]
    verbs: ["get"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list", "create"]
  - apiGroups: [""]
    resources: ["secrets"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operater
subjects:
  - kind: ServiceAccount
    name: phonglab-operator
    namespace: labflow</code></pre>
<p>NetworkPolicy:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
      ports:
        - protocol: TCP
          port: 3000
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: giam-sat
        - podSelector:
            matchLabels: {app: prometheus}
      ports:
        - protocol: TCP
          port: 9100
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-postgres
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-redis
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: redis}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 6379</code></pre>
<p>Hồ sơ mesh:</p>
<pre><code class="language-yaml"># Hồ sơ "có cần mesh không" cho LabFlow. Phần giaDinh là số GIẢ ĐỊNH để tập tính — hãy đo lại trên cụm của bạn.
vps:
  ramMB: 6144                 # cuongthai.com: một VPS 6 GB RAM (bài 12.4 dùng cùng con số để so)
giaDinh:
  cpuMoiSidecar: 0.20         # vCPU mỗi sidecar — số lấy từ trang hiệu năng của Istio ở tải 1000 req/s, đã nêu ở bài 12.4
  ramMBMoiSidecar: 60         # MB RAM mỗi sidecar — cùng nguồn
  thuLaiThemMoiChang: 2       # mỗi chặng gọi được thử thêm tối đa 2 lần sau lần đầu (số bạn đặt để tập tính)
  soChangLongNhau: 3          # 3 chặng nối tiếp: GIẢ ĐỊNH một chuỗi dài hơn LabFlow hiện có (LabFlow thật chỉ web -&gt; api -&gt; DB = 2 chặng, (1+2)^2 = 9)
nhuCau:                       # đặt true nếu LabFlow THẬT SỰ có nhu cầu này ngay bây giờ
  mtlsGiuaService: false
  phanQuyenTheoPhuongThuc: false
  chiaLuuLuongTheoPhanTram: false
  quanSatMoiCuocGoi: false
quyetDinh:
  chon: ""                    # khong-mesh | mesh-sidecar (proxy trong mỗi Pod) | mesh-ambient (proxy theo node/waypoint, bài 12.3)
  lyDo: []                    # mỗi phần tử: {noi: "...", so: &lt;số&gt;, don_vi: "...", nguon: tinh | gia-dinh}
  dieuKienXemLai: []          # mỗi phần tử: {khi: "...", nguong: &lt;số&gt;, don_vi: "..."}</code></pre>
<p>Kiểm nhanh mọi tệp YAML đã chép đúng thụt lề chưa. <code>chay/k8s-12-5-lab/00-doc-yaml.mjs</code>:</p>
<pre><code class="language-javascript">// 00 — đọc lại MỌI tệp YAML của lab bằng js-yaml, in kind/tên từng tài liệu. Thụt lề sai là nổ ngay ở đây.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { ROOT } from './lib.mjs';
let tep = 0, tl = 0;
for (const thu of ['.', 'starter', 'solution', 'mau'].filter((t) =&gt; fs.existsSync(path.join(ROOT, t)))) {
  for (const f of fs.readdirSync(path.join(ROOT, thu)).filter((x) =&gt; x.endsWith('.yaml')).sort()) {
    const ds = yaml.loadAll(fs.readFileSync(path.join(ROOT, thu, f), 'utf8')).filter(Boolean);
    tep++; tl += ds.length;
    console.log(&#96;&#36;{(thu + '/' + f).replace(/^&#92;.&#92;//, '')}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind ?? '(không có kind)'}/&#36;{d.metadata?.name ?? '-'}&#96;).join(', ')}&#96;);
  }
}
console.log(&#96;đọc được &#36;{tep} tệp, &#36;{tl} tài liệu, không lỗi cú pháp&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/00-doc-yaml.mjs</code></pre>
<div class="out">app.yaml: Namespace/labflow, Namespace/giam-sat, Namespace/thu-nghiem, Deployment/web, Deployment/api, Deployment/worker, Deployment/phonglab-operator, StatefulSet/postgres, Deployment/redis, Deployment/prometheus, Deployment/agent-la, Deployment/curl-lung-tung
starter/crd-phonglab.yaml: CustomResourceDefinition/phonglab.labflow.example.com
starter/ho-so-mesh.yaml: (không có kind)/-
starter/netpol.yaml: NetworkPolicy/default-deny-ingress, NetworkPolicy/web-to-api, NetworkPolicy/api-to-postgres, NetworkPolicy/api-to-redis
starter/rbac-operator.yaml: ServiceAccount/phonglab-operator, Role/phonglab-operator, RoleBinding/phonglab-operator
solution/crd-phonglab.yaml: CustomResourceDefinition/phonglabs.labflow.example.com
solution/ho-so-mesh.yaml: (không có kind)/-
solution/netpol.yaml: NetworkPolicy/default-deny-ingress, NetworkPolicy/api-ingress, NetworkPolicy/api-to-postgres, NetworkPolicy/api-and-worker-to-redis
solution/rbac-operator.yaml: ServiceAccount/phonglab-operator, Role/phonglab-operator, RoleBinding/phonglab-operator
mau/p201-hop-le.yaml: PhongLab/p201
mau/p301-toi-thieu.yaml: PhongLab/p301
mau/p302-ky-thuat.yaml: PhongLab/p302
mau/p401-toa-la.yaml: PhongLab/p401
mau/p501-qua-lon.yaml: PhongLab/p501
mau/p601-may-nhieu-hon-cho.yaml: PhongLab/p601
mau/p701-gio-sai.yaml: PhongLab/p701
mau/p801-thieu-toa.yaml: PhongLab/p801
mau/p901-truong-la.yaml: PhongLab/p901
đọc được 18 tệp, 39 tài liệu, không lỗi cú pháp</div>
<p>Dòng <code>(không có kind)/-</code> ở hai tệp <code>ho-so-mesh.yaml</code> là bình thường: đó là hồ sơ của bạn, không phải đối tượng Kubernetes. Trên máy soạn, với đủ cả thư mục <code>solution/</code>, kết quả là 18 tệp và 39 tài liệu. Chương trình bỏ qua thư mục chưa có, nên khi bạn chưa chép <code>solution/</code> thì số nhỏ hơn; điều cần thấy là không có dòng báo lỗi cú pháp.</p>

<h3>5. Trạm 1 — Sửa CRD: phiếu sai phải bị chặn ở cửa</h3>
<p>Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">bài 12.1</a> bạn đã thấy schema chặn phiếu. Giờ bạn <strong>viết</strong> nó. Chương trình 01 đọc CRD trong thư mục bài làm, lấy <code>openAPIV3Schema</code> của phiên bản lưu, cho từng phiếu mẫu đi qua rồi so với kết quả mong đợi.</p>
<pre><code class="language-javascript">// 01 — MÔ PHỎNG (không phải API server thật): đọc CRD của thư mục bài làm, rồi cho 9 phiếu mẫu "đi qua" openAPIV3Schema.
// Quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/ :
// kiểu/enum/min/max/pattern/required, mặc định điền trước khi kiểm, trường lạ bị cắt, luật CEL (chỉ hiểu phép so sánh đơn giản).
// BỎ QUA: nhiều phiên bản, conversion webhook, mọi luật CEL phức tạp, field validation của kubectl.
import fs from 'node:fs';
import { thuMuc, doc, mot, ROOT, laChayTrucTiep } from './lib.mjs';
import { xuLy } from './schema.mjs';

// kết quả mong đợi của từng phiếu — luật của ĐỀ LAB (đúng với CRD chuẩn ở solution/)
const MONG = [
  ['p201-hop-le', 'CHẤP NHẬN'], ['p301-toi-thieu', 'CHẤP NHẬN'], ['p302-ky-thuat', 'CHẤP NHẬN'],
  ['p401-toa-la', 'TỪ CHỐI'], ['p501-qua-lon', 'TỪ CHỐI'], ['p601-may-nhieu-hon-cho', 'TỪ CHỐI'],
  ['p701-gio-sai', 'TỪ CHỐI'], ['p801-thieu-toa', 'TỪ CHỐI'], ['p901-truong-la', 'CHẤP NHẬN, CẮT spec.wifi'],
];

export function chayCRD(dir) {
  const dong = [];
  const crd = mot(dir, 'crd-phonglab.yaml');
  const v = crd.spec.versions.find((x) =&gt; x.storage) ?? crd.spec.versions[0];
  const schema = v.schema.openAPIV3Schema;
  let dungMau = 0;
  dong.push('--- 9 phiếu mẫu đi qua schema ---');
  for (const [ten, mong] of MONG) {
    const obj = mot(ROOT, 'mau', &#96;&#36;{ten}.yaml&#96;);
    let nhan;
    try {
      const r = xuLy(schema, obj);
      nhan = r.loi.length ? 'TỪ CHỐI' : r.cat.length ? &#96;CHẤP NHẬN, CẮT &#36;{r.cat.join(',')}&#96; : 'CHẤP NHẬN';
      var lyDo = r.loi.length ? r.loi[0] : '';
    } catch (e) { nhan = 'KHÔNG MÔ PHỎNG ĐƯỢC'; lyDo = e.message; }
    const ok = nhan === mong; if (ok) dungMau++;
    dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{ten.padEnd(24)} mong &#36;{mong.padEnd(26)} nhận &#36;{nhan}&#36;{lyDo ? &#96;  (&#36;{lyDo})&#96; : ''}&#96;);
  }
  // kiểm cấu trúc (luật của đề lab, dựa trên tài liệu CRD)
  dong.push('--- cấu trúc CRD ---');
  const so = (ok, t) =&gt; { dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{t}&#96;); return ok; };
  const a = so(crd.metadata.name === &#96;&#36;{crd.spec.names.plural}.&#36;{crd.spec.group}&#96;, &#96;metadata.name = "&#36;{crd.metadata.name}" (phải là &lt;plural&gt;.&lt;group&gt; = "&#36;{crd.spec.names.plural}.&#36;{crd.spec.group}")&#96;);
  const b = so(crd.spec.versions.filter((x) =&gt; x.storage).length === 1, &#96;đúng một phiên bản storage: true (có &#36;{crd.spec.versions.filter((x) =&gt; x.storage).length})&#96;);
  const c = so(v.subresources?.status !== undefined, 'phiên bản lưu có subresources.status (để controller ghi status riêng)');
  const cot = (v.additionalPrinterColumns ?? []).map((x) =&gt; x.jsonPath);
  const d = so(cot.includes('.spec.toa') &amp;&amp; cot.includes('.spec.sucChua'), &#96;cột in có .spec.toa và .spec.sucChua (hiện có: &#36;{cot.join(', ') || 'không có'})&#96;);
  return { dong, m1: dungMau === MONG.length, m2: a &amp;&amp; b &amp;&amp; c &amp;&amp; d, dungMau, tongMau: MONG.length };
}
if (laChayTrucTiep(import.meta.url)) {
  const dir = thuMuc(process.argv[2]);
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/');
  const r = chayCRD(dir);
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;phiếu xử lý đúng: &#36;{r.dungMau}/&#36;{r.tongMau}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/01-kiem-crd.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
--- 9 phiếu mẫu đi qua schema ---
✓ p201-hop-le              mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p301-toi-thieu           mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p302-ky-thuat            mong CHẤP NHẬN                  nhận CHẤP NHẬN
✗ p401-toa-la              mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p501-qua-lon             mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p601-may-nhieu-hon-cho   mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p701-gio-sai             mong TỪ CHỐI                    nhận CHẤP NHẬN
✗ p801-thieu-toa           mong TỪ CHỐI                    nhận CHẤP NHẬN
✓ p901-truong-la           mong CHẤP NHẬN, CẮT spec.wifi   nhận CHẤP NHẬN, CẮT spec.wifi
--- cấu trúc CRD ---
✗ metadata.name = "phonglab.labflow.example.com" (phải là &lt;plural&gt;.&lt;group&gt; = "phonglabs.labflow.example.com")
✓ đúng một phiên bản storage: true (có 1)
✗ phiên bản lưu có subresources.status (để controller ghi status riêng)
✗ cột in có .spec.toa và .spec.sucChua (hiện có: không có)
phiếu xử lý đúng: 4/9</div>
<p>Đọc output theo từng nhóm lỗi:</p>
<ul><li><strong>Năm phiếu sai lại được nhận.</strong> Toà C, sức chứa 500, nhiều máy hơn chỗ, giờ “7h-21h”, thiếu toà: schema khởi đầu không có <code>enum</code>, <code>maximum</code>, <code>pattern</code>, luật CEL, và <code>required</code> không liệt kê <code>toa</code>. Mỗi thứ là một dòng bạn thêm.</li><li><strong>Tên CRD sai.</strong> API server đòi <code>metadata.name</code> đúng bằng <code>plural</code> ghép dấu chấm với <code>group</code> (“phonglabs.labflow.example.com”). Tên số ít là lỗi người mới hay gặp.</li><li><strong>Thiếu <code>subresources.status</code>.</strong> Không có nó, controller không ghi riêng được <code>status</code>, và quyền ghi spec lẫn status trộn vào nhau (bài 12.1 mục 5).</li><li><strong>Chưa có cột in.</strong> <code>kubectl get phonglabs</code> sẽ chỉ hiện tên và tuổi, người trực không thấy ngay phòng nào đang bảo trì.</li></ul>
<div class="callout warn"><p><strong>Mô phỏng này giữ gì, bỏ gì.</strong> Giữ: kiểm kiểu, <code>enum</code>, giới hạn, <code>pattern</code>, <code>required</code>, điền <code>default</code> trước khi kiểm, cắt trường lạ, vài luật CEL so sánh (theo trang custom-resource-definitions). Bỏ: CEL đầy đủ, nhiều phiên bản, webhook chuyển đổi. Và một khác biệt dễ nhầm: dòng <code>p901-truong-la</code> mong “CHẤP NHẬN, CẮT spec.wifi” là hành vi của <em>API server</em> khi kiểm trường lạ ở chế độ bỏ qua. <code>kubectl apply</code> mặc định ở chế độ nghiêm ngặt (strict) và sẽ báo lỗi trường lạ ngay ở máy bạn (bài 12.1 mục 7 đã nói). Trạm 6 dùng <code>--validate=ignore</code> để tận mắt thấy việc cắt.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>maximum</code> cho đẹp mà quên dữ liệu cũ.</strong> Nếu cụm của bạn <em>đã có</em> phiếu sức chứa 70 rồi bạn mới thêm <code>maximum: 60</code>, phiếu cũ vẫn nằm trong etcd. Cụm hiện đại có “ratcheting validation” (giá trị không đổi thì được tha, ổn định từ 1.33 như bài 12.1 đã nói), nên phiếu cũ sức chứa 70 vẫn sửa được trường khác (như <code>baoTri</code>) miễn không đụng vào <code>sucChua</code>; chỉ khi sửa chính trường sai thì mới bị từ chối. Hai ngoại lệ không được tha là luật chuyển tiếp (<code>oldSelf</code>) và <code>required</code> mới thêm. Vì vậy phiếu sai vẫn nằm đó, yên lặng, tới ngày có người chạm vào nó. Cách tránh: trước khi siết schema, liệt kê phiếu hiện có (<code>kubectl get phonglabs -A</code>) và quyết định sửa dữ liệu trước.</p></div>
<p>Thử sửa một con số để thấy kết quả đổi. Đây là chạy <code>01-kiem-crd.mjs</code> trên bản sao của <code>solution</code> sau khi đổi <code>maximum: 60</code> thành <code>maximum: 25</code>:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
--- 9 phiếu mẫu đi qua schema ---
✗ p201-hop-le              mong CHẤP NHẬN                  nhận TỪ CHỐI  (spec.sucChua: phải &lt;= 25, nhận 30)
✓ p301-toi-thieu           mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p302-ky-thuat            mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p401-toa-la              mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: chỉ nhận A|B, nhận "C")
✓ p501-qua-lon             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.sucChua: phải &lt;= 25, nhận 500)
✓ p601-may-nhieu-hon-cho   mong TỪ CHỐI                    nhận TỪ CHỐI  (spec: soMay không được lớn hơn sucChua)
✓ p701-gio-sai             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.gio: không khớp pattern, nhận "7h-21h")
✓ p801-thieu-toa           mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: bắt buộc)
✓ p901-truong-la           mong CHẤP NHẬN, CẮT spec.wifi   nhận CHẤP NHẬN, CẮT spec.wifi
--- cấu trúc CRD ---
✓ metadata.name = "phonglabs.labflow.example.com" (phải là &lt;plural&gt;.&lt;group&gt; = "phonglabs.labflow.example.com")
✓ đúng một phiên bản storage: true (có 1)
✓ phiên bản lưu có subresources.status (để controller ghi status riêng)
✓ cột in có .spec.toa và .spec.sucChua (hiện có: .spec.toa, .spec.sucChua, .spec.baoTri, .status.dangDat, .metadata.creationTimestamp)
phiếu xử lý đúng: 8/9</div>
<p>Phiếu <code>p201</code> (sức chứa 30) giờ bị từ chối, và máy báo “mong CHẤP NHẬN” để bạn thấy luật vừa siết đã chạm vào phiếu hợp lệ. Đó là cách một PR (pull request, yêu cầu gộp mã) siết schema bị bắt ngay ở CI nếu bạn có bộ phiếu mẫu như thế này.</p>

<h3>6. Trạm 2 — Sửa operator: vòng đối soát phải đúng theo MỨC, không theo sự kiện</h3>
<p>Controller khởi đầu trông ổn: đặt finalizer, ghi sổ ngoài, tạo ConfigMap, ghi status. Nhưng nó dùng một <code>Set</code> trong RAM để nhớ “uid nào làm rồi”. Đó là tư duy theo <strong>sự kiện</strong> (edge-triggered: chỉ phản ứng khi có biến cố mới). Controller đúng nghĩ theo <strong>mức</strong> (level-triggered: mỗi vòng nhìn trạng thái hiện tại và sửa chỗ lệch, không cần nhớ biến cố nào đã qua).</p>
<p>Đây là phần lõi của <code>starter/controller.mjs</code> (rút gọn, đúng thứ tự trong tệp); ba chỗ đánh dấu ❶❷❸ chính là ba lỗi:</p>
<pre><code class="language-javascript">const daXuLy = new Set();                       // "uid nào mình đã làm rồi" — nhớ trong RAM
function lamMotPhong(lab) {
  const ten = lab.metadata.name;
  if (daXuLy.has(lab.metadata.uid)) return;     // ❶ thấy uid rồi là bỏ qua: không nhìn cụm, nên sửa tay / đổi spec không được đối soát
  daXuLy.add(lab.metadata.uid);                 //    (và cũng không có nhánh nào đọc lab.metadata.deletionTimestamp ⇒ ❸ kẹt Terminating)
  cum.patchLab(ten, { metadata: { finalizers: [...(lab.metadata.finalizers ?? []), FIN] } });  // ❷ luôn nối thêm finalizer, không kiểm tra đã có chưa
  cum.ghiSoNgoai(ten, { toa: lab.spec.toa, sucChua: lab.spec.sucChua });
  cum.createCM({ /* ... ConfigMap phong-&#36;{ten} ... */ });      // ❷ tạo thẳng, không getCM trước ⇒ ConfigMap đã có thì AlreadyExists
  cum.patchStatus(ten, { observedGeneration: lab.metadata.generation, phase: /* ... */ });
}</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Liệt kê</span><span class="lz-d">Lấy mọi PhongLab. Không nhớ gì từ vòng trước.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đang bị xoá?</span><span class="lz-d">Có deletionTimestamp thì dọn sổ ngoài, gỡ finalizer, dừng.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tính điều mong muốn</span><span class="lz-d">ConfigMap và dòng sổ ngoài suy thẳng từ spec.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">So với điều đang có</span><span class="lz-d">Chưa có thì tạo, lệch thì sửa, đúng rồi thì không làm gì.</span></div><div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Báo status</span><span class="lz-d">Chỉ ghi khi observedGeneration hoặc phase đổi.</span></div></div>
<p>Chương trình 02 chạy sáu kịch bản trên cụm giả. Mỗi kịch bản là một việc thật sẽ xảy ra ở công ty: apply, không làm gì, ai đó sửa tay, đổi spec, controller chết rồi sống lại, xoá.</p>
<pre><code class="language-javascript">// 02 — MÔ PHỎNG (không phải Kubernetes thật): chạy controller.mjs của thư mục bài làm trên CỤM GIẢ (cum-gia.mjs).
// Sáu kịch bản S1–S6 theo thứ tự; mỗi vòng có try/catch như controller thật (lỗi thì ghi lại, vòng sau thử lại).
// BỎ QUA: watch, xung đột phiên bản 409, nhiều bản controller, mạng.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { thuMuc, mot, ROOT, laChayTrucTiep } from './lib.mjs';
import { CumGia } from './cum-gia.mjs';

const phieu = (ten) =&gt; mot(ROOT, 'mau', &#96;&#36;{ten}.yaml&#96;);

export async function chayOperator(dir) {
  const { taoController } = await import(pathToFileURL(path.join(dir, 'controller.mjs')).href);
  const cum = new CumGia(); const dong = []; const ket = {};
  const log = (s) =&gt; dong.push(s);
  const vong = (c, nhan) =&gt; {
    const truoc = cum.ghi;
    try { c.motVong(); } catch (e) { log(&#96;   (vòng &#36;{nhan}: controller báo lỗi — &#36;{e.message}; vòng sau sẽ thử lại)&#96;); }
    return cum.ghi - truoc;
  };
  const kiem = (ok, t) =&gt; { log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{t}&#96;); return ok; };
  const cm = (ten) =&gt; cum.cms.get(&#96;phong-&#36;{ten}&#96;);
  const dongBo = (ten) =&gt; {
    const l = cum.labs.get(ten);
    return Boolean(l) &amp;&amp; (l.metadata.finalizers ?? []).includes('labflow.example.com/giu-so-ngoai') &amp;&amp; l.status?.observedGeneration === l.metadata.generation &amp;&amp; Boolean(cum.soNgoai.get(ten));
  };

  let c = taoController(cum);
  log('S1  apply p201 và p301, chạy 1 vòng');
  cum.apDung(phieu('p201-hop-le')); cum.apDung(phieu('p301-toi-thieu'));
  const ghi1 = vong(c, 1);
  const s1 = [kiem(cm('p201')?.data.soMay === '28' &amp;&amp; cm('p301')?.data.soMay === '0', &#96;ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi &#36;{ghi1} lần&#96;),
    kiem(dongBo('p201') &amp;&amp; dongBo('p301'), 'cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation')];
  log('S2  không ai làm gì, chạy thêm 1 vòng');
  const ghi2 = vong(c, 2);
  const s2 = kiem(ghi2 === 0, &#96;vòng yên lặng không ghi gì (ghi &#36;{ghi2} lần)&#96;);
  ket.m3 = [...s1, s2].every(Boolean);

  log('S3  ai đó sửa tay ConfigMap phong-p201: soMay=999');
  cum.suaTayCM('phong-p201', { soMay: '999' }); vong(c, 3);
  const s3 = kiem(cm('p201')?.data.soMay === '28', &#96;sau 1 vòng ConfigMap về lại soMay=&#36;{cm('p201')?.data.soMay} (mong 28)&#96;);
  log('S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)');
  cum.suaSpec('p201', { baoTri: true }); vong(c, 4);
  const l201 = cum.labs.get('p201');
  const s4 = kiem(cm('p201')?.data.trangThai === 'bao-tri' &amp;&amp; l201.status?.phase === 'BaoTri' &amp;&amp; l201.status?.observedGeneration === 2,
    &#96;trangThai=&#36;{cm('p201')?.data.trangThai}, status.phase=&#36;{l201.status?.phase}, observedGeneration=&#36;{l201.status?.observedGeneration} (mong bao-tri, BaoTri, 2)&#96;);
  ket.m4 = s3 &amp;&amp; s4;

  log('S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)');
  c = null; cum.apDung(phieu('p302-ky-thuat')); cum.suaSpec('p301', { soMay: 10 });
  c = taoController(cum); vong(c, 5); vong(c, 6);
  ket.m5 = kiem(Boolean(cm('p302')) &amp;&amp; cm('p301')?.data.soMay === '10', &#96;sau tối đa 2 vòng: ConfigMap p302 &#36;{cm('p302') ? 'có' : 'KHÔNG có'}, p301.soMay=&#36;{cm('p301')?.data.soMay} (mong 10)&#96;);

  log('S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng');
  cum.xoa('p201'); vong(c, 7); vong(c, 8);
  const con = cum.labs.get('p201');
  const s6 = [kiem(!con, con ? &#96;p201 còn đó, deletionTimestamp=&#36;{con.metadata.deletionTimestamp}, finalizers=&#36;{JSON.stringify(con.metadata.finalizers)} (kẹt Terminating)&#96; : 'p201 đã biến mất khỏi cụm'),
    kiem(!cm('p201'), cm('p201') ? 'ConfigMap phong-p201 vẫn còn (mồ côi)' : 'ConfigMap phong-p201 đã bị dọn theo chủ'),
    kiem(!cum.soNgoai.has('p201'), cum.soNgoai.has('p201') ? 'sổ ngoài vẫn còn dòng p201' : 'sổ ngoài đã xoá dòng p201')];
  ket.m6 = s6.every(Boolean);
  return { dong, ket, calls: cum.calls };
}

if (laChayTrucTiep(import.meta.url)) {
  const dir = thuMuc(process.argv[2]);
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/');
  const r = await chayOperator(dir);
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;M3 hội tụ + yên lặng: &#36;{r.ket.m3 ? 'đạt' : 'chưa'} | M4 tự sửa lệch: &#36;{r.ket.m4 ? 'đạt' : 'chưa'} | M5 khởi động lại: &#36;{r.ket.m5 ? 'đạt' : 'chưa'} | M6 xoá sạch: &#36;{r.ket.m6 ? 'đạt' : 'chưa'}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/02-chay-operator.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/
S1  apply p201 và p301, chạy 1 vòng
✓ ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi 8 lần
✓ cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation
S2  không ai làm gì, chạy thêm 1 vòng
✓ vòng yên lặng không ghi gì (ghi 0 lần)
S3  ai đó sửa tay ConfigMap phong-p201: soMay=999
✗ sau 1 vòng ConfigMap về lại soMay=999 (mong 28)
S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)
✗ trangThai=mo, status.phase=Mo, observedGeneration=1 (mong bao-tri, BaoTri, 2)
S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)
   (vòng 5: controller báo lỗi — AlreadyExists: configmap "phong-p201"; vòng sau sẽ thử lại)
   (vòng 6: controller báo lỗi — AlreadyExists: configmap "phong-p301"; vòng sau sẽ thử lại)
✗ sau tối đa 2 vòng: ConfigMap p302 KHÔNG có, p301.soMay=0 (mong 10)
S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng
✗ p201 còn đó, deletionTimestamp=da-dat, finalizers=["labflow.example.com/giu-so-ngoai","labflow.example.com/giu-so-ngoai"] (kẹt Terminating)
✗ ConfigMap phong-p201 vẫn còn (mồ côi)
✗ sổ ngoài vẫn còn dòng p201
M3 hội tụ + yên lặng: đạt | M4 tự sửa lệch: chưa | M5 khởi động lại: chưa | M6 xoá sạch: chưa</div>
<p>Ba lỗi, ba loại triệu chứng:</p>
<ul><li><strong>S3 và S4: không tự sửa.</strong> Vì <code>daXuLy</code> đã chứa uid, vòng sau bỏ qua phiếu đó. Sửa tay ConfigMap hay đổi spec đều không được đối soát. Thuốc chữa: bỏ <code>Set</code>, mỗi vòng đọc ConfigMap hiện có và so với bản mong muốn.</li><li><strong>S5: khởi động lại thì nổ.</strong> RAM trống nên controller tưởng chưa từng làm gì, gọi <code>createCM</code> lên ConfigMap đã có, nhận <code>AlreadyExists</code>. Vòng bị cắt giữa chừng nên phiếu <code>p302</code> không bao giờ được xử lý. Lưu ý dòng finalizer bị ghi lặp trong S6: cùng một lỗi “không nhìn trạng thái hiện tại”. Thuốc chữa: <em>tạo nếu chưa có, sửa nếu lệch</em> và chỉ đặt finalizer khi chưa có.</li><li><strong>S6: kẹt Terminating.</strong> Không có nhánh xử lý <code>deletionTimestamp</code>, nên không ai gỡ finalizer. Phiếu đứng đó mãi, kéo theo ConfigMap mồ côi (vì chưa có <code>ownerReferences</code>) và dòng sổ ngoài thừa.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “đã làm rồi thì nhớ trong RAM”.</strong> Mọi trạng thái trong RAM của controller mất khi Pod bị đuổi, bị OOM (hết bộ nhớ, thoát mã 137) hoặc nâng cấp. Nguồn sự thật phải là cụm (và sổ ngoài), không phải biến của bạn. Cách tránh: mỗi bước viết dưới dạng “nếu thiếu thì làm, nếu lệch thì sửa, nếu đúng thì im”, và có kịch bản kiểm “tắt rồi bật lại” như S5.</p></div>
<p>Sau khi bạn sửa xong, hãy <strong>cố tình phá một chỗ</strong> để thấy từng chốt có tác dụng. Thư mục <code>phathu-bo-owner/</code> là lời giải nhưng bỏ <code>ownerReferences</code> của ConfigMap con:</p>
<pre><code class="language-bash">node chay/k8s-12-5-lab/02-chay-operator.mjs chay/k8s-12-5-lab/phathu-bo-owner</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/
S1  apply p201 và p301, chạy 1 vòng
✓ ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi 8 lần
✓ cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation
S2  không ai làm gì, chạy thêm 1 vòng
✓ vòng yên lặng không ghi gì (ghi 0 lần)
S3  ai đó sửa tay ConfigMap phong-p201: soMay=999
✓ sau 1 vòng ConfigMap về lại soMay=28 (mong 28)
S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)
✓ trangThai=bao-tri, status.phase=BaoTri, observedGeneration=2 (mong bao-tri, BaoTri, 2)
S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)
✓ sau tối đa 2 vòng: ConfigMap p302 có, p301.soMay=10 (mong 10)
S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng
✓ p201 đã biến mất khỏi cụm
✗ ConfigMap phong-p201 vẫn còn (mồ côi)
✓ sổ ngoài đã xoá dòng p201
M3 hội tụ + yên lặng: đạt | M4 tự sửa lệch: đạt | M5 khởi động lại: đạt | M6 xoá sạch: chưa</div>
<p>Chỉ S6 hỏng, và hỏng đúng một dòng: ConfigMap mồ côi. Phiếu đã biến mất, sổ ngoài đã sạch, nhưng ConfigMap ở lại vì không có gì nói “tôi thuộc về phiếu đó”. Mỗi chốt (finalizer cho phần ngoài cụm, ownerReferences cho phần trong cụm) chữa một loại rác khác nhau.</p>
<div class="callout warn"><p><strong>Cụm giả này bỏ qua gì.</strong> Không có <code>resourceVersion</code> và lỗi 409 Conflict (hai bên cùng ghi đè nhau; bài 12.2 mục 2 dạy xử lý), không có <code>watch</code> (controller thật thường nghe sự kiện thay vì chỉ thăm dò, nhưng vẫn phải đúng theo mức), không có nhiều bản controller cùng chạy (cần chọn một bản dẫn đầu; bài 12.2 mục 5), không có etcd. Đạt 4/4 ở trạm này nghĩa là logic đối soát ổn, không phải “đã sẵn sàng cho production”.</p></div>

<h3>7. Trạm 3 — Quyền tối thiểu: controller chỉ xin đúng việc nó làm</h3>
<p>Controller là một chương trình chạy bằng ServiceAccount (danh tính của Pod trong cụm). Nó phải có Role (tập quyền trong một namespace) vừa đủ. RBAC chỉ có luật <em>cho phép</em>: không khớp rule nào thì bị từ chối (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>). Chương trình 03 làm ngược lại với cách thường làm: nó <strong>chạy controller trên cụm giả, ghi lại mọi lệnh gọi API</strong>, rồi hỏi Role của bạn có cho phép từng lệnh không.</p>
<pre><code class="language-javascript">// 03 — MÔ PHỎNG bộ đánh giá RBAC (quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/):
// RBAC chỉ có luật CHO phép, không có luật cấm; quyền = hợp của mọi rule; không khớp rule nào thì bị từ chối.
// Cách làm: chạy controller của thư mục bài làm trên cụm giả, gom mọi lệnh gọi API nó đã làm, rồi hỏi "Role có cho phép không?".
// BỎ QUA: ClusterRole, aggregation, resourceNames, nonResourceURLs, admission thật. "Quyền thừa" là luật của ĐỀ LAB.
import { thuMuc, doc, laChayTrucTiep } from './lib.mjs';
import { chayOperator } from './02-chay-operator.mjs';

export async function chayRBAC(dir) {
  const dong = [];
  const { calls } = await chayOperator(dir);
  const can = [...new Map(calls.map((c) =&gt; [&#96;&#36;{c.group}|&#36;{c.resource}|&#36;{c.verb}&#96;, c])).values()];
  const ds = doc(dir, 'rbac-operator.yaml');
  const role = ds.find((d) =&gt; d.kind === 'Role'), rb = ds.find((d) =&gt; d.kind === 'RoleBinding'), sa = ds.find((d) =&gt; d.kind === 'ServiceAccount');
  const rules = role?.rules ?? [];
  const cho = (c) =&gt; rules.some((r) =&gt; r.apiGroups.includes(c.group) &amp;&amp; r.resources.includes(c.resource) &amp;&amp; r.verbs.includes(c.verb));
  const ten = (c) =&gt; { const [r, sub] = c.resource.split('/'); return &#96;&#36;{r}&#36;{c.group ? '.' + c.group : ''}&#36;{sub ? '/' + sub : ''}&#96;; };
  let thieu = 0;
  dong.push(&#96;controller đã gọi &#36;{calls.length} lần, thuộc &#36;{can.length} loại khác nhau:&#96;);
  for (const c of can) {
    const ok = cho(c); if (!ok) thieu++;
    dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{c.verb.padEnd(7)} &#36;{ten(c).padEnd(40)}&#36;{c.lyDo ? &#96; (vì &#36;{c.lyDo})&#96; : ''}&#96;);
  }
  const thua = rules.flatMap((r) =&gt; r.apiGroups.flatMap((g) =&gt; r.resources.flatMap((res) =&gt; r.verbs.map((v) =&gt; ({ group: g, resource: res, verb: v })))))
    .filter((x) =&gt; !can.some((c) =&gt; c.group === x.group &amp;&amp; c.resource === x.resource &amp;&amp; c.verb === x.verb));
  dong.push(&#96;--- quyền thừa (có trong Role, controller chưa dùng): &#36;{thua.length ? thua.map((x) =&gt; &#96;&#36;{x.verb} &#36;{x.resource}&#96;).join(', ') : 'không'}&#96;);
  const nguyHiem = rules.some((r) =&gt; [...r.verbs, ...r.resources, ...r.apiGroups].includes('*') || r.resources.includes('secrets'));
  const rbOk = Boolean(rb) &amp;&amp; rb.roleRef?.name === role?.metadata.name &amp;&amp; rb.subjects?.some((s) =&gt; s.kind === 'ServiceAccount' &amp;&amp; s.name === sa?.metadata.name &amp;&amp; s.namespace === sa?.metadata.namespace);
  const ghi = (ok, t) =&gt; dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{t}&#96;);
  ghi(!nguyHiem, 'Role không có dấu * và không đụng tới secrets');
  ghi(rbOk, &#96;RoleBinding trỏ đúng Role "&#36;{role?.metadata.name}" và đúng ServiceAccount "&#36;{sa?.metadata.name}" (roleRef.name hiện là "&#36;{rb?.roleRef?.name}")&#96;);
  return { dong, m7: thieu === 0 &amp;&amp; !nguyHiem &amp;&amp; rbOk, thieu };
}
if (laChayTrucTiep(import.meta.url)) {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/');
  const r = await chayRBAC(thuMuc(process.argv[2]));
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;thiếu quyền: &#36;{r.thieu} loại → M7 &#36;{r.m7 ? 'đạt' : 'chưa'}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/03-kiem-rbac.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
controller đã gọi 21 lần, thuộc 4 loại khác nhau:
✓ list    phonglabs.labflow.example.com           
✗ patch   phonglabs.labflow.example.com           
✓ create  configmaps                              
✗ patch   phonglabs.labflow.example.com/status    
--- quyền thừa (có trong Role, controller chưa dùng): get phonglabs, get phonglabs/status, get configmaps, list configmaps, get secrets, list secrets
✗ Role không có dấu * và không đụng tới secrets
✗ RoleBinding trỏ đúng Role "phonglab-operator" và đúng ServiceAccount "phonglab-operator" (roleRef.name hiện là "phonglab-operater")
thiếu quyền: 2 loại → M7 chưa</div>
<p>Hai chỗ thiếu: controller cần <code>patch</code> trên <code>phonglabs</code> (đặt và gỡ finalizer) và <code>patch</code> trên <code>phonglabs/status</code> (ghi status), mà Role khởi đầu chỉ có <code>get</code> và <code>list</code>. Hai chỗ thừa nguy hiểm: Role cho đọc <code>secrets</code> dù controller không đụng, và <code>roleRef.name</code> gõ nhầm (“phonglab-operater”) nên RoleBinding trỏ vào hư không, tức controller không có quyền gì cả. Đó là lỗi gõ sai thật hay gặp: RoleBinding nói về một Role không có, nên ServiceAccount không nhận được quyền nào từ nó.</p>
<p>Một điểm tinh: khi ConfigMap con có <code>ownerReferences</code> với <code>blockOwnerDeletion: true</code>, máy ghi thêm yêu cầu <code>update</code> trên <code>phonglabs/finalizers</code>. Đó là điều kiện của admission controller <code>OwnerReferencesPermissionEnforcement</code> (cụm nào bật nó mới đòi; <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">bài 12.2</a> đã nêu). Lab xếp nó vào “cần có” cho an toàn.</p>
<p>Phần ServiceAccount và RoleBinding của lời giải được <strong>sinh bằng kubectl client thật</strong> rồi đối chiếu. Chương trình 07 chạy <code>kubectl create … --dry-run=client -o yaml</code> (không cần cụm):</p>
<pre><code class="language-javascript">// 07 — CHẠY THẬT kubectl client (không cần cụm): sinh Namespace, ServiceAccount, RoleBinding bằng &#96;--dry-run=client -o yaml&#96;,
// rồi đối chiếu với tệp solution/rbac-operator.yaml. (&#96;kubectl create role&#96; thì CẦN cụm để dò tài nguyên — Role của bài viết tay.)
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { ROOT, doc } from './lib.mjs';
const env = { ...process.env, KUBECONFIG: new URL('../../tmp/kubeconfig-trong', import.meta.url).pathname };
const k = (...a) =&gt; execFileSync('kubectl', [...a, '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
console.log(execFileSync('kubectl', ['version', '--client'], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
const sa = k('create', 'serviceaccount', 'phonglab-operator', '-n', 'labflow');
const rb = k('create', 'rolebinding', 'phonglab-operator', '-n', 'labflow', '--role=phonglab-operator', '--serviceaccount=labflow:phonglab-operator');
console.log('--- kubectl create serviceaccount ... ---&#92;n' + sa.trim());
console.log('--- kubectl create rolebinding ... ---&#92;n' + rb.trim());
const tep = doc(ROOT, 'solution', 'rbac-operator.yaml');
const bang = (kind) =&gt; tep.find((d) =&gt; d.kind === kind);
const gioiHan = (d, ...khoa) =&gt; JSON.stringify(khoa.map((x) =&gt; d[x]));
const sinh = (t) =&gt; yaml.load(t);
console.log('--- đối chiếu với solution/rbac-operator.yaml ---');
console.log(&#96;ServiceAccount giống: &#36;{gioiHan(sinh(sa), 'apiVersion', 'kind', 'metadata') === gioiHan(bang('ServiceAccount'), 'apiVersion', 'kind', 'metadata')}&#96;);
console.log(&#96;RoleBinding giống:   &#36;{gioiHan(sinh(rb), 'apiVersion', 'kind', 'metadata', 'roleRef', 'subjects') === gioiHan(bang('RoleBinding'), 'apiVersion', 'kind', 'metadata', 'roleRef', 'subjects')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/07-kubectl-sinh.mjs</code></pre>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- kubectl create serviceaccount ... ---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
--- kubectl create rolebinding ... ---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operator
subjects:
- kind: ServiceAccount
  name: phonglab-operator
  namespace: labflow
--- đối chiếu với solution/rbac-operator.yaml ---
ServiceAccount giống: true
RoleBinding giống:   true</div>
<p>Phiên bản kubectl ở đây là của máy soạn; máy bạn sẽ khác, và kết quả vẫn phải giống phần YAML bên dưới. Role thì phải viết tay: lệnh <code>kubectl create role</code> cần hỏi cụm để biết tài nguyên có thật không, mà máy soạn không có cụm (lệnh báo không kết nối được tới server).</p>

<h3>8. Trạm 4 — Tường nội bộ: mở đúng luồng, đóng phần còn lại</h3>
<p>Mặc định mọi Pod nói chuyện được với mọi Pod. <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">Bài 8.2</a> dạy khoá bằng “từ chối mặc định” rồi mở từng luồng. Chương trình 04 chấm ma trận 13 luồng của LabFlow. Nó là phiên bản mở rộng của mô phỏng ở bài 12.4, thêm hai thứ hay gặp ở công ty: <strong>namespace khác</strong> (Prometheus ở <code>giam-sat</code>) và <strong>Pod lạ</strong> ở namespace khác (<code>thu-nghiem</code>).</p>
<pre><code class="language-javascript">// 04 — MÔ PHỎNG (không phải Kubernetes thật, không có CNI thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
// Giữ: (1) Pod không bị policy Ingress nào chọn ⇒ nhận mọi kết nối; (2) Pod bị chọn ⇒ chỉ nhận cái khớp ÍT NHẤT một luật (hợp các luật);
// (3) trong MỘT phần tử của "from": podSelector VÀ namespaceSelector cùng có ⇒ phải khớp CẢ HAI (AND); nhiều phần tử "from" ⇒ khớp MỘT trong số đó (OR);
// (4) chỉ podSelector ⇒ chỉ Pod cùng namespace với policy; chỉ namespaceSelector ⇒ mọi Pod trong namespace khớp; (5) không có "ports" ⇒ mọi cổng.
// Namespace luôn có nhãn kubernetes.io/metadata.name = tên namespace. BỎ QUA: egress, ipBlock, matchExpressions, cổng đặt tên, endPort, CNI thật.
import { thuMuc, doc, ROOT, laChayTrucTiep } from './lib.mjs';

const khop = (sel, nhan) =&gt; Object.entries(sel?.matchLabels ?? {}).every(([k, v]) =&gt; nhan?.[k] === v);
export function taoMay(dir) {
  const app = doc(ROOT, 'app.yaml');
  const nsNhan = Object.fromEntries(app.filter((d) =&gt; d.kind === 'Namespace').map((d) =&gt; [d.metadata.name, { ...(d.metadata.labels ?? {}), 'kubernetes.io/metadata.name': d.metadata.name }]));
  const pods = app.filter((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind)).map((d) =&gt; ({ ten: d.metadata.name, ns: d.metadata.namespace, nhan: d.spec.template.metadata.labels }));
  const pol = doc(dir, 'netpol.yaml');
  function choPhep(nguon, dich, cong) {
    const chon = pol.filter((p) =&gt; p.metadata.namespace === dich.ns &amp;&amp; (p.spec.policyTypes ?? []).includes('Ingress') &amp;&amp; khop(p.spec.podSelector, dich.nhan));
    if (chon.length === 0) return { ok: true, vi: 'không policy nào chọn Pod đích' };
    for (const p of chon) for (const r of p.spec.ingress ?? []) {
      const congOk = !r.ports || r.ports.some((q) =&gt; q.port === cong &amp;&amp; (q.protocol ?? 'TCP') === 'TCP');
      const nguonOk = (r.from ?? []).some((f) =&gt; {
        if (f.namespaceSelector &amp;&amp; f.podSelector) return khop(f.namespaceSelector, nsNhan[nguon.ns]) &amp;&amp; khop(f.podSelector, nguon.nhan);
        if (f.namespaceSelector) return khop(f.namespaceSelector, nsNhan[nguon.ns]);
        return nguon.ns === p.metadata.namespace &amp;&amp; khop(f.podSelector, nguon.nhan);
      });
      if (nguonOk &amp;&amp; congOk) return { ok: true, vi: &#96;luật &#36;{p.metadata.name}&#96; };
    }
    return { ok: false, vi: 'Pod đích bị chọn, không luật nào khớp' };
  }
  return { pods, choPhep };
}
// ma trận của ĐỀ LAB: [nguồn, đích, cổng, mong muốn CHO?]
export const MA_TRAN = [
  ['web', 'api', 3000, true], ['worker', 'api', 3000, true], ['api', 'postgres', 5432, true], ['api', 'redis', 6379, true], ['worker', 'redis', 6379, true],
  ['prometheus', 'api', 9100, true],
  ['web', 'postgres', 5432, false], ['web', 'redis', 6379, false], ['worker', 'postgres', 5432, false], ['api', 'api', 3000, false],
  ['web', 'api', 22, false], ['agent-la', 'api', 9100, false], ['curl-lung-tung', 'postgres', 5432, false],
];
export function chayNetpol(dir) {
  const { pods, choPhep } = taoMay(dir); const dong = []; let dung = 0;
  const p = (t) =&gt; pods.find((x) =&gt; x.ten === t);
  for (const [a, b, c, mong] of MA_TRAN) {
    const r = choPhep(p(a), p(b), c); const ok = r.ok === mong; if (ok) dung++;
    dong.push(&#96;&#36;{ok ? '✓' : '✗'} &#36;{(p(a).ns + '/' + a).padEnd(22)} -&gt; &#36;{b.padEnd(9)}:&#36;{String(c).padEnd(5)} mong &#36;{mong ? 'CHO ' : 'CHẶN'}  nhận &#36;{r.ok ? 'CHO ' : 'CHẶN'} (&#36;{r.vi})&#96;);
  }
  return { dong, m8: dung === MA_TRAN.length, dung, tong: MA_TRAN.length };
}
if (laChayTrucTiep(import.meta.url)) {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/');
  const r = chayNetpol(thuMuc(process.argv[2]));
  console.log(r.dong.join('&#92;n'));
  console.log(&#96;đúng &#36;{r.dung}/&#36;{r.tong} luồng&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/04-netpol.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
✓ labflow/web            -&gt; api      :3000  mong CHO   nhận CHO  (luật web-to-api)
✗ labflow/worker         -&gt; api      :3000  mong CHO   nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✗ labflow/api            -&gt; postgres :5432  mong CHO   nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/api            -&gt; redis    :6379  mong CHO   nhận CHO  (luật api-to-redis)
✗ labflow/worker         -&gt; redis    :6379  mong CHO   nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ giam-sat/prometheus    -&gt; api      :9100  mong CHO   nhận CHO  (luật web-to-api)
✓ labflow/web            -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; redis    :6379  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/worker         -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/api            -&gt; api      :3000  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; api      :22    mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✗ giam-sat/agent-la      -&gt; api      :9100  mong CHẶN  nhận CHO  (luật web-to-api)
✓ thu-nghiem/curl-lung-tung -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
đúng 9/13 luồng</div>
<p>Bốn dòng sai, ba lỗi khác nhau:</p>
<ul><li><strong>postgres bị đóng với chính api.</strong> Policy chọn Pod có nhãn <code>app: db</code>, mà StatefulSet gắn <code>app: postgres</code>. Không Pod nào bị chọn bởi policy đó, nên Postgres vẫn chịu default-deny và không ai vào được.</li><li><strong>worker không tới được api và redis.</strong> Thiếu một phần tử trong <code>from</code>.</li><li><strong>agent lạ vào được cổng 9100 của api.</strong> Đây là bẫy kinh điển. Khối <code>from</code> viết hai phần tử: một <code>namespaceSelector</code> <em>và</em> một <code>podSelector</code>, mỗi cái đứng riêng. Hai phần tử trong <code>from</code> nghĩa là <strong>HOẶC</strong>: bất kỳ Pod nào trong namespace <code>giam-sat</code>, hoặc bất kỳ Pod nhãn <code>app: prometheus</code> cùng namespace với policy. Muốn “Pod prometheus ở namespace giam-sat”, <strong>cả hai selector phải nằm trong cùng một phần tử</strong> (VÀ).</li></ul>
<table><thead><tr><th>Cách viết</th><th>Nghĩa</th><th>Agent lạ ở giam-sat</th></tr></thead><tbody>
<tr><td>Hai phần tử <code>from</code>, mỗi phần tử một selector</td><td>namespace giam-sat HOẶC Pod prometheus cùng namespace policy</td><td>Vào được (sai)</td></tr>
<tr><td>Một phần tử <code>from</code> có cả <code>namespaceSelector</code> và <code>podSelector</code></td><td>Pod prometheus VÀ ở namespace giam-sat</td><td>Bị chặn (đúng)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gạch đầu dòng thụt vào hay không, nghĩa đổi hoàn toàn.</strong> Chỉ cần thêm hoặc bớt một dấu <code>-</code> trước <code>podSelector</code> là luật từ “VÀ” thành “HOẶC”. Không có lỗi cú pháp nào báo cho bạn. Cách tránh: kiểm bằng một Pod <em>không được phép</em> (như <code>agent-la</code>), không chỉ bằng Pod được phép.</p></div>
<div class="callout warn"><p><strong>NetworkPolicy chỉ thấy tầng 3/4.</strong> Nó nhìn IP, cổng và nhãn. Nó không phân biệt GET với DELETE, không mã hoá, và chỉ có tác dụng khi CNI của cụm thực thi nó. Mô phỏng này còn bỏ qua egress (chiều đi ra), <code>ipBlock</code>, <code>matchExpressions</code>, cổng đặt tên. Muốn thử trên cụm thật xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-4-mesh-hay-khong">bài 12.4 mục 9</a>.</p></div>

<h3>9. Trạm 5 — Hồ sơ mesh: tính trước, rồi mới chọn</h3>
<p>Chương trình 05 không mô phỏng Kubernetes. Nó làm <strong>phép tính ước lượng</strong> từ chính <code>app.yaml</code> và các giả định trong <code>ho-so-mesh.yaml</code>: đếm Pod, nhân với tài nguyên giả định của một sidecar (proxy gắn cạnh mỗi Pod), và tính phép nhân do thử lại lồng nhau. Hai số tài nguyên là số ở bài 12.4 (lấy từ trang hiệu năng của Istio ở tải 1000 yêu cầu mỗi giây); số của bạn sẽ khác, hãy đo trên cụm mình.</p>
<pre><code class="language-javascript">// 05 — PHÉP TÍNH ƯỚC LƯỢNG (không phải đo, không phải mô phỏng Kubernetes): chi phí sidecar nếu LabFlow dùng mesh,
// khuếch đại lần gọi do thử lại lồng nhau, và kiểm cấu trúc của hồ sơ quyết định. Mọi giả định nằm trong &lt;thư mục&gt;/ho-so-mesh.yaml.
// Máy chỉ kiểm HÌNH THỨC hồ sơ (đủ trường, có số, có nguồn); chọn có hợp lý hay không là việc của người chấm chéo.
import { thuMuc, doc, mot, ROOT, laChayTrucTiep } from './lib.mjs';

export function chayMesh(dir) {
  const dong = []; const hs = mot(dir, 'ho-so-mesh.yaml');
  const pod = doc(ROOT, 'app.yaml').filter((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind) &amp;&amp; d.metadata.namespace === 'labflow')
    .map((d) =&gt; ({ ten: d.metadata.name, n: d.spec.replicas }));
  const tong = pod.reduce((s, p) =&gt; s + p.n, 0), g = hs.giaDinh;
  dong.push(&#96;Pod trong namespace labflow: &#36;{pod.map((p) =&gt; &#96;&#36;{p.ten} &#36;{p.n}&#96;).join(', ')} → tổng &#36;{tong}&#96;);
  dong.push(&#96;Nếu mỗi Pod thêm một sidecar: +&#36;{(tong * g.cpuMoiSidecar).toFixed(2)} vCPU, +&#36;{tong * g.ramMBMoiSidecar} MB RAM&#96;);
  dong.push(&#96;Riêng RAM của proxy bằng &#36;{((tong * g.ramMBMoiSidecar / hs.vps.ramMB) * 100).toFixed(1)}% của &#36;{hs.vps.ramMB} MB&#96;);
  dong.push(&#96;Thử lại thêm &#36;{g.thuLaiThemMoiChang} lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:&#96;);
  for (let d = 1; d &lt;= g.soChangLongNhau; d++) dong.push(&#96;   &#36;{d} chặng: (1+&#36;{g.thuLaiThemMoiChang})^&#36;{d} = &#36;{(1 + g.thuLaiThemMoiChang) ** d}&#96;);
  const q = hs.quyetDinh ?? {}; const loi = [];
  if (!['khong-mesh', 'mesh-sidecar', 'mesh-ambient'].includes(q.chon)) loi.push('chon phải là khong-mesh | mesh-sidecar | mesh-ambient');
  const lyDo = q.lyDo ?? [];
  if (lyDo.length &lt; 2) loi.push(&#96;cần ít nhất 2 lý do (có &#36;{lyDo.length})&#96;);
  lyDo.forEach((l, i) =&gt; { if (typeof l.so !== 'number') loi.push(&#96;lý do &#36;{i + 1} thiếu số&#96;); if (!['tinh', 'gia-dinh'].includes(l.nguon)) loi.push(&#96;lý do &#36;{i + 1}: nguon phải là tinh hoặc gia-dinh&#96;); });
  const dk = q.dieuKienXemLai ?? [];
  if (dk.length &lt; 1) loi.push('cần ít nhất 1 điều kiện xem lại');
  dk.forEach((x, i) =&gt; { if (typeof x.nguong !== 'number') loi.push(&#96;điều kiện &#36;{i + 1} thiếu ngưỡng bằng số&#96;); });
  const coNhuCau = Object.values(hs.nhuCau ?? {}).some(Boolean);
  if (String(q.chon).startsWith('mesh') &amp;&amp; !coNhuCau) loi.push('chọn mesh nhưng không nhu cầu nào ở mục nhuCau được đặt true — mesh để làm gì?');
  dong.push(loi.length ? &#96;HỒ SƠ CHƯA ĐẠT: &#36;{loi.join('; ')}&#96; : &#96;HỒ SƠ ĐỦ HÌNH THỨC: chọn "&#36;{q.chon}", &#36;{lyDo.length} lý do có số, &#36;{dk.length} điều kiện xem lại&#96;);
  return { dong, hinhThuc: loi.length === 0 };
}
if (laChayTrucTiep(import.meta.url)) {
  console.log('PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml');
  console.log(chayMesh(thuMuc(process.argv[2])).dong.join('&#92;n'));
}</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/05-mesh-tinh.mjs solution</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml
Pod trong namespace labflow: web 2, api 3, worker 2, phonglab-operator 1, postgres 1, redis 1 → tổng 10
Nếu mỗi Pod thêm một sidecar: +2.00 vCPU, +600 MB RAM
Riêng RAM của proxy bằng 9.8% của 6144 MB
Thử lại thêm 2 lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:
   1 chặng: (1+2)^1 = 3
   2 chặng: (1+2)^2 = 9
   3 chặng: (1+2)^3 = 27
HỒ SƠ ĐỦ HÌNH THỨC: chọn "khong-mesh", 3 lý do có số, 2 điều kiện xem lại</div>
<p>Đọc ba con số. Mười Pod, mỗi Pod một sidecar: thêm 2,00 vCPU và 600 MB RAM <em>chỉ cho proxy</em>, gần mười phần trăm của một VPS 6 GB. Rồi phép nhân: mỗi chặng thử lại thêm 2 lần nghĩa là mỗi chặng có tối đa 3 lần thử; trong <strong>ví dụ chuỗi 3 chặng giả định</strong> (<code>soChangLongNhau: 3</code>), phép nhân dồn tối đa <code>3 × 3 × 3 = 27</code> lần gọi xuống dịch vụ cuối cho <em>một</em> yêu cầu của người dùng. Lưu ý: 27 <em>không phải</em> số đo trên LabFlow. LabFlow thật chỉ có chuỗi web → api → Postgres, tức 2 chặng, và chặng cuối là cơ sở dữ liệu chứ không phải dịch vụ HTTP được mesh thử lại; với 2 chặng con số chỉ là <code>(1+2)^2 = 9</code>. Con số 3 chặng là giả định để bạn thấy phép nhân tăng nhanh thế nào khi chuỗi dài ra (bạn có thể đặt lại <code>soChangLongNhau: 2</code> để khớp LabFlow). Đây là cực đại, không phải trung bình, và nó chính là lý do bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">12.3</a> cảnh báo thử lại ở nhiều tầng. Đổi <code>thuLaiThemMoiChang</code> từ 2 xuống 1 rồi chạy lại (trên bản sao):</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml
Pod trong namespace labflow: web 2, api 3, worker 2, phonglab-operator 1, postgres 1, redis 1 → tổng 10
Nếu mỗi Pod thêm một sidecar: +2.00 vCPU, +600 MB RAM
Riêng RAM của proxy bằng 9.8% của 6144 MB
Thử lại thêm 1 lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:
   1 chặng: (1+1)^1 = 2
   2 chặng: (1+1)^2 = 4
   3 chặng: (1+1)^3 = 8
HỒ SƠ ĐỦ HÌNH THỨC: chọn "khong-mesh", 3 lý do có số, 2 điều kiện xem lại</div>
<p>Với chuỗi 3 chặng giả định, phép nhân co từ 27 xuống 8. Một con số trong YAML đổi mức rủi ro hơn ba lần (27 chia 8): đó là lý do mọi quyết định cần có số kèm giả định.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn mesh vì “công ty lớn ai cũng dùng”.</strong> Chương trình 05 sẽ từ chối hồ sơ chọn mesh mà không có nhu cầu nào ở mục <code>nhuCau</code> được đặt <code>true</code>. Đó là luật của đề lab chứ không phải của Kubernetes, nhưng nó bắt bạn trả lời câu hỏi đầu tiên của người phỏng vấn: “mesh này giải quyết nhu cầu nào mà NetworkPolicy cộng thư viện không giải quyết được?”.</p></div>
<p>Ba giá trị hợp lệ của <code>quyetDinh.chon</code>: <code>khong-mesh</code>; <code>mesh-sidecar</code> (mỗi Pod có thêm một proxy đi kèm); <code>mesh-ambient</code> (<strong>ambient</strong> = proxy chạy theo node, kèm waypoint khi cần xử lý tầng HTTP, thay vì một sidecar cho mỗi Pod; xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">bài 12.3</a>). Lab không chấm bạn chọn loại nào, chỉ chấm hồ sơ có lý do kèm số.</p>
<p>Hồ sơ khởi đầu (<code>starter/ho-so-mesh.yaml</code>) trống phần <code>quyetDinh</code>, nên máy báo chưa đạt:</p>
<pre><code class="language-bash">node chay/k8s-12-5-lab/05-mesh-tinh.mjs starter</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (không phải đo) — mọi số nằm trong ho-so-mesh.yaml
Pod trong namespace labflow: web 2, api 3, worker 2, phonglab-operator 1, postgres 1, redis 1 → tổng 10
Nếu mỗi Pod thêm một sidecar: +2.00 vCPU, +600 MB RAM
Riêng RAM của proxy bằng 9.8% của 6144 MB
Thử lại thêm 2 lần ở mỗi chặng — số lần gọi TỐI ĐA tới dịch vụ ở cuối chuỗi cho một yêu cầu:
   1 chặng: (1+2)^1 = 3
   2 chặng: (1+2)^2 = 9
   3 chặng: (1+2)^3 = 27
HỒ SƠ CHƯA ĐẠT: chon phải là khong-mesh | mesh-sidecar | mesh-ambient; cần ít nhất 2 lý do (có 0); cần ít nhất 1 điều kiện xem lại</div>
<p>Máy chỉ kiểm <strong>hình thức</strong> (đủ trường, có số, có nguồn). Việc quyết định có <em>hợp lý</em> hay không là của người chấm chéo (tiêu chí C9).</p>

<h3>10. Trạm 6 — Thử trên cụm kind của bạn</h3>
<p>Cần cụm kind <code>labflow</code> (1 control-plane, 2 worker) dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Các lệnh dưới đây chạy từ thư mục <code>lab-12-5</code>. Chúng dùng <code>solution/</code> để chắc có đáp số; khi đã tự sửa <code>starter/</code> đạt 8/8 thì đổi sang tệp của bạn. Bước đầu: cài CRD và thử các phiếu.</p>
<pre><code class="language-bash">kubectl config use-context kind-labflow
kubectl create namespace labflow
kubectl apply -f chay/k8s-12-5-lab/solution/crd-phonglab.yaml
kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p201-hop-le.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p301-toi-thieu.yaml
kubectl -n labflow get phonglabs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nếu namespace <code>labflow</code> đã có từ các bài trước, lệnh <code>create namespace</code> báo đã tồn tại, bỏ qua được. Lệnh <code>wait</code> báo CRD đã được thiết lập (Established). Hai lệnh apply báo <code>created</code>. <code>get phonglabs</code> liệt kê hai dòng <code>p201</code> và <code>p301</code> với các cột Toa, SucChua, BaoTri, DangDat, Age; cột DangDat trống vì chưa có controller nào ghi status; cột BaoTri là <code>false</code> dù p301 không khai, vì schema điền mặc định. <strong>Đạt khi:</strong> thấy đủ hai phiếu và cột BaoTri của p301 là <code>false</code>.</p></div>
<pre><code class="language-bash">kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p401-toa-la.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p501-qua-lon.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p601-may-nhieu-hon-cho.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p701-gio-sai.yaml
kubectl -n labflow apply -f chay/k8s-12-5-lab/mau/p801-thieu-toa.yaml
kubectl -n labflow apply --validate=ignore -f chay/k8s-12-5-lab/mau/p901-truong-la.yaml
kubectl -n labflow get phonglab p901 -o jsonpath='{.spec}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> năm lệnh đầu đều bị từ chối với thông báo “invalid” nhắc đúng tên trường vi phạm (<code>spec.toa</code>, <code>spec.sucChua</code>, <code>spec.gio</code>); riêng p601 thông báo chứa đúng câu <em>soMay không được lớn hơn sucChua</em> bạn đã viết trong luật CEL. Lệnh p901 với <code>--validate=ignore</code> tạo được phiếu, và <code>jsonpath</code> in phần <code>spec</code> <em>không có</em> <code>wifi</code> (API server đã cắt). Nếu bạn bỏ <code>--validate=ignore</code>, kubectl mặc định nghiêm ngặt sẽ từ chối p901 vì trường lạ. <strong>Đạt khi:</strong> năm phiếu sai bị chặn, p901 tồn tại mà không có <code>wifi</code>.</p></div>
<p>Bước hai: kiểm quyền thật của ServiceAccount, bằng cách đóng vai nó (impersonation, mượn danh tính để thử):</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-12-5-lab/solution/rbac-operator.yaml
kubectl -n labflow auth can-i patch configmaps --as=system:serviceaccount:labflow:phonglab-operator
kubectl -n labflow auth can-i patch phonglabs.labflow.example.com --subresource=status --as=system:serviceaccount:labflow:phonglab-operator
kubectl -n labflow auth can-i get secrets --as=system:serviceaccount:labflow:phonglab-operator
kubectl -n labflow auth can-i delete configmaps --as=system:serviceaccount:labflow:phonglab-operator</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba tài nguyên được tạo (ServiceAccount, Role, RoleBinding); bốn lệnh <code>can-i</code> lần lượt in <code>yes</code>, <code>yes</code>, <code>no</code>, <code>no</code>. <strong>Đạt khi:</strong> hai quyền cần có trả lời yes và hai quyền không cần có trả lời no.</p></div>
<p>Bước ba: chạy operator thật. <strong>Đây là tệp <code>controller.mjs</code> KHÁC với <code>solution/controller.mjs</code> của lab:</strong> tệp trong lab chạy trên cụm giả (hàm <code>taoController(cum)</code>), còn tệp ở bài 12.2 nói chuyện với API thật qua <code>kubectl proxy</code>. Hãy để tệp của bài 12.2 trong thư mục riêng <code>bai-12-2/</code> và đừng ghi đè lên tệp của lab. Dùng lại <code>controller.mjs</code> bạn đã chép ở mục 10 của <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">bài 12.2</a> (bản thăm dò qua <code>kubectl proxy</code>), vì cụm giả của lab này không phải API thật:</p>
<pre><code class="language-bash"># terminal A
kubectl proxy --port=8001
# terminal B (thư mục bai-12-2/ có controller.mjs của bài 12.2)
cd bai-12-2
node controller.mjs http://127.0.0.1:8001 labflow so-ngoai.json
# terminal C
kubectl -n labflow get phonglabs,configmaps
kubectl -n labflow delete phonglab p201
kubectl -n labflow get phonglabs,configmaps</code></pre>
<div class="callout ok"><p><strong>Vì sao Role của lời giải chỉ có <code>list</code>.</strong> Controller của lab (và bản 12.2) <em>thăm dò</em>: mỗi vòng gọi <code>list</code> rồi so lệch, không giữ kết nối nghe sự kiện. Một controller dùng <strong>informer</strong> (nghe sự kiện bằng <code>watch</code>, có bộ nhớ đệm cục bộ) thật sẽ cần thêm <code>watch</code> trên <code>phonglabs</code> và <code>configmaps</code> (và <code>list</code> trên <code>configmaps</code>, vì informer phải liệt kê trước khi nghe). Quyền đi theo mã: đổi cách đọc thì Role phải đổi theo.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> terminal B in các dòng đặt finalizer, ghi sổ ngoài, tạo ConfigMap và cập nhật status cho p201 và p301; lần liệt kê đầu có ConfigMap <code>phong-p201</code> và <code>phong-p301</code> và cột DangDat của phiếu vẫn trống (controller của bài 12.2 chưa đếm số chỗ đang đặt, nó chỉ ghi <code>phase</code> và <code>observedGeneration</code>). Sau lệnh xoá, terminal B in dòng nhả finalizer; lần liệt kê thứ hai không còn p201 lẫn <code>phong-p201</code>, và <code>so-ngoai.json</code> không còn khoá p201. Lưu ý: bước này dùng quyền admin của kubeconfig qua proxy, nên nó chưa chứng minh Role đủ — bước hai làm việc đó. <strong>Đạt khi:</strong> p201 biến mất cùng ConfigMap của nó, không kẹt Terminating.</p></div>
<div class="callout danger"><p><strong>Kẻ xấu nhìn vào đâu, và bạn chặn thế nào.</strong></p><ul><li><strong>Role của controller.</strong> Nếu controller bị khai thác (lỗi trong mã, thư viện có lỗ hổng), kẻ xấu có đúng quyền của ServiceAccount đó. Bản khởi đầu cho đọc <code>secrets</code>: kẻ xấu đọc được mọi bí mật trong namespace (base64 chỉ là cách viết lại, không phải mã hoá). Chặn: quyền tối thiểu như lời giải, và kiểm bằng <code>auth can-i</code>.</li><li><strong>CRD là bề mặt API mới.</strong> Ai có quyền tạo PhongLab thì tạo được phiếu; schema chặn dữ liệu xấu nhưng không thay RBAC. Chặn: chỉ cấp quyền theo đúng loại và namespace (bài 12.1 mục 8).</li><li><strong>Cửa chính là API server.</strong> CVE-2018-1002105 (issue <code>kubernetes/kubernetes#71411</code>, 12/2018) là lỗi xử lý nâng cấp kết nối ở API server cho phép leo thang quyền, mức nghiêm trọng cao. Mọi CRD và operator đều đi qua cửa này. Chặn: giữ bản Kubernetes còn được hỗ trợ và nâng cấp theo lịch (bài 10.1).</li></ul></div>

<h3>11. Máy chấm, rubric và sự cố thật</h3>
<p>Chương trình 06 gọi cả năm bộ ở trên và in một bảng. Đây là bản khởi đầu: đúng 1/8, vì chỉ có phần “tạo đủ” của operator đạt.</p>
<pre><code class="language-javascript">// 06 — MÁY CHẤM 8 điểm đầu của rubric (luật do ĐỀ LAB đặt ra, không phải luật của Kubernetes). Hai điểm còn lại do bạn học chấm chéo.
import { thuMuc } from './lib.mjs';
import { chayCRD } from './01-kiem-crd.mjs';
import { chayOperator } from './02-chay-operator.mjs';
import { chayRBAC } from './03-kiem-rbac.mjs';
import { chayNetpol } from './04-netpol.mjs';
import { chayMesh } from './05-mesh-tinh.mjs';

const dir = thuMuc(process.argv[2]);
const crd = chayCRD(dir), op = await chayOperator(dir), rb = await chayRBAC(dir), np = chayNetpol(dir), ms = chayMesh(dir);
const bang = [
  ['M1', &#96;CRD: &#36;{crd.dungMau}/&#36;{crd.tongMau} phiếu mẫu được nhận hoặc từ chối đúng&#96;, crd.m1],
  ['M2', 'CRD: tên, một phiên bản lưu, subresource status, cột in', crd.m2],
  ['M3', 'Operator: tạo đủ mọi thứ và vòng sau yên lặng (S1, S2)', op.ket.m3],
  ['M4', 'Operator: tự sửa khi bị sửa tay và khi spec đổi (S3, S4)', op.ket.m4],
  ['M5', 'Operator: tắt rồi bật lại vẫn đúng (S5)', op.ket.m5],
  ['M6', 'Operator: xoá PhongLab thì dọn sạch, không kẹt Terminating (S6)', op.ket.m6],
  ['M7', 'RBAC: đủ quyền, không thừa quyền nguy hiểm, RoleBinding đúng', rb.m7],
  ['M8', &#96;NetworkPolicy: &#36;{np.dung}/&#36;{np.tong} luồng đúng&#96;, np.m8],
];
for (const [ma, mota, ok] of bang) console.log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{ma}  &#36;{mota}&#96;);
console.log(&#96;hồ sơ mesh (chỉ kiểm hình thức, không tính điểm máy): &#36;{ms.hinhThuc ? 'đủ hình thức' : 'chưa đủ hình thức'}&#96;);
console.log(&#96;MÁY CHẤM: &#36;{bang.filter((b) =&gt; b[2]).length}/8&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-12-5-lab/06-cham.mjs starter</code></pre>
<div class="out">✗ M1  CRD: 4/9 phiếu mẫu được nhận hoặc từ chối đúng
✗ M2  CRD: tên, một phiên bản lưu, subresource status, cột in
✓ M3  Operator: tạo đủ mọi thứ và vòng sau yên lặng (S1, S2)
✗ M4  Operator: tự sửa khi bị sửa tay và khi spec đổi (S3, S4)
✗ M5  Operator: tắt rồi bật lại vẫn đúng (S5)
✗ M6  Operator: xoá PhongLab thì dọn sạch, không kẹt Terminating (S6)
✗ M7  RBAC: đủ quyền, không thừa quyền nguy hiểm, RoleBinding đúng
✗ M8  NetworkPolicy: 9/13 luồng đúng
hồ sơ mesh (chỉ kiểm hình thức, không tính điểm máy): chưa đủ hình thức
MÁY CHẤM: 1/8</div>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Ai chấm</th></tr></thead><tbody><tr><td>C1–C2 (M1, M2): CRD</td><td>2</td><td>Máy</td></tr><tr><td>C3–C6 (M3–M6): operator, mỗi kịch bản 1 điểm</td><td>4</td><td>Máy</td></tr><tr><td>C7 (M7): RBAC</td><td>1</td><td>Máy</td></tr><tr><td>C8 (M8): NetworkPolicy</td><td>1</td><td>Máy</td></tr><tr><td>C9: hồ sơ mesh — chọn có lý do và số, nói rõ giả định, điều kiện xem lại đo được</td><td>1</td><td>Bạn học chấm chéo</td></tr><tr><td>C10: bảo vệ miệng 3 câu ở mục 12</td><td>1</td><td>Bạn học chấm chéo</td></tr></tbody></table>
<p>Đối chiếu với sự cố thật của chính cuongthai.com (đúng như đã ghi nhận), để thấy cơ chế nào của cụm <strong>chặn được</strong> và cơ chế nào <strong>không</strong>:</p>
<table><thead><tr><th>Sự cố thật của cuongthai.com</th><th>Trên Kubernetes</th></tr></thead><tbody>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, build xanh, tráo xanh, backend khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Chặn được phần lớn: Pod mới không qua readiness probe thì cập nhật dần không tắt hết Pod cũ (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>). CRD hay operator không liên quan chuyện này.</td></tr>
<tr><td>03/07 và 06/07/2026: hai quy trình deploy đua nhau; feed lỗi 500 vì schema CSDL đi sau ảnh mới</td><td>KHÔNG chặn tự động. Hai pipeline cùng <code>kubectl apply</code> vẫn có thể ghi đè nhau (API có <code>resourceVersion</code> cho bên biết dùng). Thứ tự migration phải do bạn thiết kế (Job chạy trước, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>) và GitOps giảm số bên cùng ghi (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>).</td></tr>
<tr><td>02/07/2026: chạy nhầm bản build dựng dở, route 404</td><td>Không tự chặn: cụm chạy đúng ảnh bạn khai. Cần smoke-test sau deploy (như cuongthai.com đã thêm) hoặc kiểm trong pipeline.</td></tr>
</tbody></table>
<p>Một sự cố thật có nguồn công khai, để nhớ rằng lớp mạng nằm <em>dưới</em> mọi policy bạn viết: <strong>Datadog, 08/03/2023</strong> (blog kỹ thuật chính thức của Datadog). Một bản cập nhật bảo mật systemd tự áp lên nhiều máy ảo; khi systemd-networkd khởi động lại (Ubuntu 22.04, systemd v249) nó xoá các route do CNI Cilium quản lý, làm mất kết nối giữa các node ở nhiều vùng. Bài học cho lab: NetworkPolicy và mesh chạy trên lớp mạng của cụm, nên chúng không bảo vệ bạn khỏi sự cố ở lớp dưới; phải kiểm kết nối thật sau mỗi lần cập nhật hệ điều hành của node.</p>

<h3>12. Phỏng vấn viên sẽ hỏi — dùng để chấm C10</h3>
<p><strong>Intern / fresher: “CRD khác ConfigMap chỗ nào, và vì sao không để mọi thứ trong ConfigMap?”</strong> Mẫu: ConfigMap nhận mọi chuỗi, không ai soát; CRD có schema nên API server từ chối phiếu sai ngay lúc ghi, có <code>kubectl get</code> riêng với cột riêng, và RBAC theo từng loại. Nhưng CRD chỉ lưu và kiểm; muốn nó làm gì thì cần controller. <em>Đào sâu:</em> “CRD tự tạo ConfigMap được không?” Không. <em>Lỗi hay gặp:</em> nghĩ cài CRD xong là có chức năng.</p>
<p><strong>1–2 năm: “Một custom resource kẹt Terminating, bạn xử lý thế nào?”</strong> Mẫu: <code>kubectl get -o yaml</code> xem <code>metadata.finalizers</code> và <code>deletionTimestamp</code>; tìm controller phụ trách chốt đó và xem nó chết hay thiếu quyền; sửa controller để nó dọn và nhả chốt. Gỡ chốt bằng tay chỉ khi đã chắc phần ngoài cụm đã được dọn. <em>Đào sâu:</em> “Vì sao gỡ bừa nguy hiểm?” Phần ngoài cụm (như sổ đặt phòng) sẽ mồ côi và không ai nhớ có nó. <em>Lỗi hay gặp:</em> <code>patch</code> xoá hết finalizer để “cho nhanh”.</p>
<p><strong>3+ năm: “Thiết kế vòng reconcile chịu lỗi: bạn chú ý những gì?”</strong> Mẫu: theo mức, không theo sự kiện; không giữ trạng thái quan trọng trong RAM; mỗi bước idempotent (chạy lại không đổi gì thêm); đặt finalizer trước khi tạo thứ ngoài cụm; ghi <code>observedGeneration</code> trong status; gặp 409 thì đọc lại và thử vòng sau; nhiều bản controller thì chọn một bản dẫn đầu. <em>Đào sâu:</em> “Làm sao biết đã idempotent?” Có kịch bản chạy hai lần và kiểm số lần ghi bằng 0 (như S2), và kịch bản tắt-bật (S5). <em>Lỗi hay gặp:</em> chỉ kiểm đường vui.</p>
<p><strong>3+ năm: “Thuyết phục tôi KHÔNG dùng service mesh cho dự án này.”</strong> Mẫu: liệt kê nhu cầu thật (mã hoá nội bộ có yêu cầu hợp đồng? phân quyền theo phương thức? chia lưu lượng theo phần trăm?); với mỗi nhu cầu nêu phương án rẻ hơn (NetworkPolicy, TLS ở thư viện, Gateway API); tính chi phí sidecar và phép nhân thử lại bằng số; nêu điều kiện sẽ đổi ý. <em>Đào sâu:</em> “Giả định nào sai thì kết luận đảo?” Số sidecar mỗi Pod và số dịch vụ. <em>Lỗi hay gặp:</em> bác bỏ mesh vì “phức tạp” mà không có số.</p>

<h3>13. Ở công ty làm thế nào</h3>
<ul><li><strong>CRD và manifest nằm trong Git, qua review như mã.</strong> Một PR đổi schema đi kèm bộ phiếu mẫu (như <code>mau/</code>) chạy trong CI (hệ thống tự chạy kiểm tra mỗi khi có thay đổi), để biết luật mới chặn nhầm phiếu hợp lệ ngay trước khi gộp.</li><li><strong>CRD cài trước và nâng cấp riêng khỏi ứng dụng.</strong> Với Helm, thư mục <code>crds/</code> không được nâng cấp hay xoá cùng chart (bài 12.1 mục 8), nên đội thường quản lý CRD ở một bước riêng. Xoá CRD là xoá luôn mọi phiếu của nó.</li><li><strong>Operator chạy bằng ServiceAccount riêng với Role tối thiểu</strong>, thường nhiều bản và có chọn bản dẫn đầu, có log và chỉ số về lỗi đối soát; có runbook cho “phiếu kẹt Terminating” và “controller liên tục báo lỗi”.</li><li><strong>NetworkPolicy từ chối mặc định cho mọi namespace</strong>, mở luồng bằng PR; kiểm bằng một Pod “kẻ lạ” sau khi đổi CNI hay nâng cấp node. Quyền theo vai: dev chỉ đọc production.</li><li><strong>Quyết định mesh được ghi thành một trang quyết định</strong> (lý do, giả định, điều kiện xem lại) để người sau khỏi hỏi lại.</li><li><strong>Nâng cấp cụm theo lịch</strong> vì mỗi bản minor chỉ được hỗ trợ khoảng một năm; thử CRD và operator trên staging trước.</li></ul>

<h3>14. cuongthai.com: một VPS vẫn đủ — và khi nào mới đáng</h3>
<p>cuongthai.com (Cloudflare → nginx → Docker Compose trên một VPS 6 GB) không có CRD, operator hay mesh, và <strong>không cần</strong>. Việc mà các cơ chế này làm, cuongthai.com làm bằng script và lịch:</p>
<ul><li><strong>Vòng đối soát tay.</strong> Bộ quét của CT Work chạy mỗi 60 giây: lease (thuê việc có hạn) hết hạn thì gắn cờ Blocked và báo người phụ trách. Đó đúng là một vòng so “điều phải có” với “điều đang có” rồi sửa chỗ lệch, viết bằng mã thường. Nó không cần operator vì đó là một chương trình quét của một ứng dụng, không phải một API dùng chung cho nhiều đội.</li><li><strong>“Tường nội bộ”:</strong> trên Compose, thứ đóng vai NetworkPolicy là mạng Docker riêng cho từng nhóm container và việc không publish cổng cơ sở dữ liệu ra ngoài (xem khoá <a href="/courses/docker">docker</a>). Đây là cách tương đương, không phải điều bài khẳng định cuongthai.com đang cấu hình.</li><li><strong>Mã hoá giữa dịch vụ:</strong> luồng giữa các container đi trong cùng một máy, không đi qua nhiều node như trong cụm; nhu cầu mesh vì thế nhỏ hơn nhiều.</li></ul>
<p>Khi nào mới đáng: CRD đáng khi <em>nhiều đội</em> dùng chung một cụm và cần một loại phiếu có schema, quyền và <code>kubectl get</code> riêng. Operator đáng khi có việc dài hạn phải tự khớp mà bạn sẽ chạy đi chạy lại cho nhiều phiếu. Mesh đáng khi có yêu cầu mã hoá và phân quyền giữa dịch vụ đến mức thư viện và NetworkPolicy không đáp ứng, và đội đủ người vận hành thêm một hệ thống. Một VPS và Compose vẫn đủ cho đa số đồ án (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">bài 10.2</a> tính bằng số).</p>
<p>Cơ chế rộng hơn như SLO, canary, khôi phục thảm hoạ nằm ở khoá <a href="/courses/van-hanh-he-thong-lon">van-hanh-he-thong-lon</a>; bảo mật cụm chuyên sâu (admission, chuỗi cung ứng) nằm ở khoá <a href="/courses/cloud-container-security">cloud-container-security</a>. Cả hai chưa soạn xong, đây chỉ là chỗ để bạn đọc tiếp.</p>

<h3>15. “Nếu… thì sao”</h3>
<ul><li><strong>Nếu controller chết 10 phút?</strong> Phiếu và ConfigMap vẫn nguyên trong cụm; phiếu đổi hoặc tạo trong lúc đó được xử lý khi nó chạy lại, nếu nó viết theo mức (S5 trong cụm giả). Trong thời gian chết, không ai đối soát hộ.</li><li><strong>Nếu hai bản controller cùng chạy?</strong> Cụm giả không mô phỏng. Hai bản cùng ghi sẽ tranh nhau; thực tế dùng cơ chế chọn một bản dẫn đầu (bài 12.2 mục 5).</li><li><strong>Nếu bạn tạo NetworkPolicy mà CNI không thực thi?</strong> Đối tượng được tạo bình thường nhưng không có tác dụng gì. Đó là lý do phải kiểm bằng Pod “kẻ lạ”.</li><li><strong>Nếu bật mTLS nghiêm ngặt mà một Pod không có sidecar gọi vào?</strong> Theo mô phỏng ở bài 12.3, kết nối không phải mTLS bị từ chối. Bật theo từng namespace, không bật cả cụm một lúc.</li><li><strong>Nếu xoá CRD?</strong> Mọi PhongLab thuộc nó bị xoá theo. Sao lưu phiếu trước.</li></ul>

<h3>💡 Gợi ý theo 3 bậc</h3>
<p>Thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, bậc 3.</p>
<ul><li><strong>Bậc 1 — hướng nghĩ.</strong> Máy báo đúng dòng sai; đọc cột “mong” và cột “nhận”. CRD: mỗi phiếu hỏng ứng với đúng một luật thiếu. Operator: câu hỏi là “nếu mình vừa khởi động và RAM trống, vòng này có làm đúng không?”. Tường: viết ra giấy ai được vào ai, rồi so với <code>app.yaml</code>.</li><li><strong>Bậc 2 — chỉ chỗ.</strong> CRD: <code>enum</code> cho <code>toa</code>, <code>maximum</code> cho <code>sucChua</code>, <code>pattern</code> cho <code>gio</code>, <code>required</code> thêm <code>toa</code>, một luật <code>x-kubernetes-validations</code> ở mức <code>spec</code>, tên số nhiều, <code>subresources</code>, <code>additionalPrinterColumns</code>. Operator: xoá <code>daXuLy</code>; đọc ConfigMap bằng <code>getCM</code> trước khi tạo; thêm nhánh <code>deletionTimestamp</code>; thêm <code>ownerReferences</code>. Role: thêm <code>patch</code>, bỏ <code>secrets</code>, sửa <code>roleRef.name</code>. Tường: sửa nhãn <code>db</code>, thêm phần tử <code>from</code> cho worker, gộp hai selector vào một phần tử.</li><li><strong>Bậc 3 — gần lời giải.</strong> So <code>starter/controller.mjs</code> với <code>solution/controller.mjs</code>: khác nhau ở bốn chỗ (nhánh xoá, tính ConfigMap mong muốn có ownerReferences, so lệch bằng <code>lech</code>, chỉ ghi status khi đổi). Với tệp YAML, dùng <code>diff starter/x.yaml solution/x.yaml</code> để thấy từng dòng.</li></ul>

<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm kịch bản <strong>S7: ghi lỗi giữa chừng</strong>. Cho <code>createCM</code> trong <code>cum-gia.mjs</code> ném lỗi ở lần gọi thứ hai, rồi kiểm sau hai vòng mọi phiếu vẫn đủ ConfigMap. Chương trình của bạn có idempotent thật không?</li><li>Thêm vào <code>04-netpol.mjs</code> hỗ trợ <code>egress</code> và thử viết default-deny cho cả chiều đi ra kèm luật cho DNS. Mô phỏng sẽ cho bạn thấy vì sao quên DNS làm mọi thứ “mất mạng”.</li><li>Viết CRD <code>v1</code> tách <code>gio</code> thành <code>gioMo</code> và <code>gioDong</code> như bài 12.1 mục 6, và kịch bản kiểm chuyển đổi hai chiều.</li><li>Trên kind, đếm số lệnh gọi API của controller bài 12.2 trong một phút yên lặng so với số bạn đo trong cụm giả (đo bằng chương trình đếm riêng của bạn, không phải số trong bài).</li></ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>chay/k8s-12-5-lab/solution/crd-phonglab.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
  versions:
    - name: v1alpha1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Toa
          type: string
          jsonPath: .spec.toa
        - name: SucChua
          type: integer
          jsonPath: .spec.sucChua
        - name: BaoTri
          type: boolean
          jsonPath: .spec.baoTri
        - name: DangDat
          type: integer
          jsonPath: .status.dangDat
        - name: Age
          type: date
          jsonPath: .metadata.creationTimestamp
      schema:
        openAPIV3Schema:
          type: object
          required: [spec]
          properties:
            spec:
              type: object
              required: [toa, sucChua, gio]
              x-kubernetes-validations:
                - rule: "self.soMay &lt;= self.sucChua"
                  message: "soMay không được lớn hơn sucChua"
              properties:
                toa:
                  type: string
                  enum: [A, B]
                  x-kubernetes-validations:
                    - rule: "self == oldSelf"
                      message: "không được đổi toà của một phòng"
                sucChua:
                  type: integer
                  minimum: 1
                  maximum: 60
                soMay:
                  type: integer
                  minimum: 0
                  default: 0
                gio:
                  type: string
                  pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]-([01][0-9]|2[0-3]):[0-5][0-9]$"
                baoTri:
                  type: boolean
                  default: false
                thietBi:
                  type: array
                  maxItems: 20
                  items:
                    type: string
                    maxLength: 40
            status:
              type: object
              properties:
                dangDat:
                  type: integer
                  minimum: 0
                observedGeneration:
                  type: integer
                phase:
                  type: string
                conditions:
                  type: array
                  items:
                    type: object
                    x-kubernetes-preserve-unknown-fields: true</code></pre>
<p><code>chay/k8s-12-5-lab/solution/controller.mjs</code></p>
<pre><code class="language-javascript">// controller.mjs (LỜI GIẢI) — vòng đối soát theo MỨC: mỗi vòng so "điều spec muốn" với "điều đang có", chỉ làm phần chênh.
// Không nhớ "đã làm gì" trong RAM: khởi động lại giữa chừng vẫn đúng. Mọi bước đều idempotent (chạy lại không đổi gì thêm).
const FIN = 'labflow.example.com/giu-so-ngoai';
const G = 'labflow.example.com/v1alpha1';

export function taoController(cum) {
  function mongMuonCM(lab) {
    const s = lab.spec;
    return {
      apiVersion: 'v1', kind: 'ConfigMap',
      metadata: {
        name: &#96;phong-&#36;{lab.metadata.name}&#96;, namespace: lab.metadata.namespace,
        ownerReferences: [{ apiVersion: G, kind: 'PhongLab', name: lab.metadata.name, uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
      },
      data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio, trangThai: s.baoTri ? 'bao-tri' : 'mo' },
    };
  }
  const lech = (hien, mong) =&gt; Object.keys(mong).some((k) =&gt; hien?.[k] !== mong[k]);

  function doiSoat(lab) {
    const ten = lab.metadata.name, fins = lab.metadata.finalizers ?? [];

    if (lab.metadata.deletionTimestamp) {          // đang bị xoá: dọn phần ngoài cụm rồi NHẢ finalizer
      if (fins.includes(FIN)) {
        cum.xoaSoNgoai(ten);
        cum.patchLab(ten, { metadata: { finalizers: fins.filter((f) =&gt; f !== FIN) } });
      }
      return;
    }
    if (!fins.includes(FIN)) lab = cum.patchLab(ten, { metadata: { finalizers: [...fins, FIN] } });  // đặt TRƯỚC khi tạo thứ ngoài cụm

    const mongNgoai = { toa: lab.spec.toa, sucChua: lab.spec.sucChua };
    if (JSON.stringify(cum.soNgoai.get(ten)) !== JSON.stringify(mongNgoai)) cum.ghiSoNgoai(ten, mongNgoai);

    const mong = mongMuonCM(lab), hien = cum.getCM(mong.metadata.name);
    if (!hien) cum.createCM(mong);
    else if (lech(hien.data, mong.data)) cum.patchCM(mong.metadata.name, { data: mong.data });

    const status = { observedGeneration: lab.metadata.generation, phase: lab.spec.baoTri ? 'BaoTri' : 'Mo' };
    if (lab.status?.observedGeneration !== status.observedGeneration || lab.status?.phase !== status.phase) cum.patchStatus(ten, status);
  }

  return {
    motVong() { for (const lab of cum.list()) doiSoat(lab); },
  };
}</code></pre>
<p><code>chay/k8s-12-5-lab/solution/rbac-operator.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: phonglab-operator
  namespace: labflow
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: phonglab-operator
  namespace: labflow
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs"]
    verbs: ["list", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/status"]
    verbs: ["patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["phonglabs/finalizers"]
    verbs: ["update"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "create", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: phonglab-operator
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: phonglab-operator
subjects:
  - kind: ServiceAccount
    name: phonglab-operator
    namespace: labflow</code></pre>
<p><code>chay/k8s-12-5-lab/solution/netpol.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: labflow
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-ingress
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
        - podSelector:
            matchLabels: {app: worker}
      ports:
        - protocol: TCP
          port: 3000
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: giam-sat
          podSelector:
            matchLabels: {app: prometheus}
      ports:
        - protocol: TCP
          port: 9100
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-to-postgres
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: postgres}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-and-worker-to-redis
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: redis}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: api}
        - podSelector:
            matchLabels: {app: worker}
      ports:
        - protocol: TCP
          port: 6379</code></pre>
<p><code>chay/k8s-12-5-lab/solution/ho-so-mesh.yaml</code></p>
<pre><code class="language-yaml"># Hồ sơ "có cần mesh không" cho LabFlow — bản lời giải tham khảo.
vps:
  ramMB: 6144
giaDinh:
  cpuMoiSidecar: 0.20
  ramMBMoiSidecar: 60
  thuLaiThemMoiChang: 2
  soChangLongNhau: 3
nhuCau:
  mtlsGiuaService: false         # NetworkPolicy chặn đường đi; chưa có yêu cầu "mã hoá trong cụm" từ khách hàng
  phanQuyenTheoPhuongThuc: false
  chiaLuuLuongTheoPhanTram: false  # canary đã làm được bằng Gateway API ở chương 3
  quanSatMoiCuocGoi: false         # đã có metric và log ở api
quyetDinh:
  chon: khong-mesh
  lyDo:
    - noi: "10 Pod mà mỗi Pod thêm sidecar thì tốn thêm CPU"
      so: 2.0
      don_vi: vCPU
      nguon: tinh                   # 10 Pod x 0,20 vCPU, in ra bởi 05-mesh-tinh.mjs
    - noi: "RAM thêm cho riêng proxy, so với 6144 MB của một VPS"
      so: 600
      don_vi: MB
      nguon: tinh                   # 10 Pod x 60 MB
    - noi: "thử lại 2 lần ở mỗi chặng, trong chuỗi 3 chặng GIẢ ĐỊNH (LabFlow thật chỉ có 2): tối đa lần gọi tới dịch vụ cuối cho MỘT yêu cầu của người dùng"
      so: 27
      don_vi: lần
      nguon: gia-dinh               # (1+2)^3: phép tính đúng, nhưng số chặng 3 là giả định
  dieuKienXemLai:
    - khi: "số dịch vụ riêng lẻ trong cụm (không tính Postgres, Redis) tăng tới"
      nguong: 12
      don_vi: dịch vụ               # ngưỡng do nhóm đặt, không phải chuẩn của Kubernetes
    - khi: "một khách hàng yêu cầu mã hoá mọi kết nối trong cụm và có hợp đồng ghi rõ"
      nguong: 1
      don_vi: hợp đồng</code></pre>
<p>Chạy máy chấm trên lời giải:</p>
<pre><code class="language-bash">node chay/k8s-12-5-lab/06-cham.mjs solution</code></pre>
<div class="out">✓ M1  CRD: 9/9 phiếu mẫu được nhận hoặc từ chối đúng
✓ M2  CRD: tên, một phiên bản lưu, subresource status, cột in
✓ M3  Operator: tạo đủ mọi thứ và vòng sau yên lặng (S1, S2)
✓ M4  Operator: tự sửa khi bị sửa tay và khi spec đổi (S3, S4)
✓ M5  Operator: tắt rồi bật lại vẫn đúng (S5)
✓ M6  Operator: xoá PhongLab thì dọn sạch, không kẹt Terminating (S6)
✓ M7  RBAC: đủ quyền, không thừa quyền nguy hiểm, RoleBinding đúng
✓ M8  NetworkPolicy: 13/13 luồng đúng
hồ sơ mesh (chỉ kiểm hình thức, không tính điểm máy): đủ hình thức
MÁY CHẤM: 8/8</div>
<p>Từng trạm riêng, để bạn đối chiếu với output của mình:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
--- 9 phiếu mẫu đi qua schema ---
✓ p201-hop-le              mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p301-toi-thieu           mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p302-ky-thuat            mong CHẤP NHẬN                  nhận CHẤP NHẬN
✓ p401-toa-la              mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: chỉ nhận A|B, nhận "C")
✓ p501-qua-lon             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.sucChua: phải &lt;= 60, nhận 500)
✓ p601-may-nhieu-hon-cho   mong TỪ CHỐI                    nhận TỪ CHỐI  (spec: soMay không được lớn hơn sucChua)
✓ p701-gio-sai             mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.gio: không khớp pattern, nhận "7h-21h")
✓ p801-thieu-toa           mong TỪ CHỐI                    nhận TỪ CHỐI  (spec.toa: bắt buộc)
✓ p901-truong-la           mong CHẤP NHẬN, CẮT spec.wifi   nhận CHẤP NHẬN, CẮT spec.wifi
--- cấu trúc CRD ---
✓ metadata.name = "phonglabs.labflow.example.com" (phải là &lt;plural&gt;.&lt;group&gt; = "phonglabs.labflow.example.com")
✓ đúng một phiên bản storage: true (có 1)
✓ phiên bản lưu có subresources.status (để controller ghi status riêng)
✓ cột in có .spec.toa và .spec.sucChua (hiện có: .spec.toa, .spec.sucChua, .spec.baoTri, .status.dangDat, .metadata.creationTimestamp)
phiếu xử lý đúng: 9/9</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cụm giả trong bộ nhớ; quy tắc finalizer/ownerReferences theo kubernetes.io/docs/concepts/overview/working-with-objects/
S1  apply p201 và p301, chạy 1 vòng
✓ ConfigMap của hai phòng có đúng dữ liệu (soMay 28 và 0), ghi 8 lần
✓ cả hai phòng có finalizer, sổ ngoài và status.observedGeneration = generation
S2  không ai làm gì, chạy thêm 1 vòng
✓ vòng yên lặng không ghi gì (ghi 0 lần)
S3  ai đó sửa tay ConfigMap phong-p201: soMay=999
✓ sau 1 vòng ConfigMap về lại soMay=28 (mong 28)
S4  bạn đặt baoTri=true cho p201 (spec đổi, generation tăng)
✓ trangThai=bao-tri, status.phase=BaoTri, observedGeneration=2 (mong bao-tri, BaoTri, 2)
S5  controller bị tắt; trong lúc đó apply p302 và đổi soMay của p301 thành 10; rồi bật lại (bộ nhớ RAM trống)
✓ sau tối đa 2 vòng: ConfigMap p302 có, p301.soMay=10 (mong 10)
S6  kubectl delete phonglab p201, cho controller tối đa 2 vòng
✓ p201 đã biến mất khỏi cụm
✓ ConfigMap phong-p201 đã bị dọn theo chủ
✓ sổ ngoài đã xoá dòng p201
M3 hội tụ + yên lặng: đạt | M4 tự sửa lệch: đạt | M5 khởi động lại: đạt | M6 xoá sạch: đạt</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
controller đã gọi 44 lần, thuộc 7 loại khác nhau:
✓ list    phonglabs.labflow.example.com           
✓ patch   phonglabs.labflow.example.com           
✓ get     configmaps                              
✓ create  configmaps                              
✓ update  phonglabs.labflow.example.com/finalizers (vì blockOwnerDeletion: true)
✓ patch   phonglabs.labflow.example.com/status    
✓ patch   configmaps                              
--- quyền thừa (có trong Role, controller chưa dùng): không
✓ Role không có dấu * và không đụng tới secrets
✓ RoleBinding trỏ đúng Role "phonglab-operator" và đúng ServiceAccount "phonglab-operator" (roleRef.name hiện là "phonglab-operator")
thiếu quyền: 0 loại → M7 đạt</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
✓ labflow/web            -&gt; api      :3000  mong CHO   nhận CHO  (luật api-ingress)
✓ labflow/worker         -&gt; api      :3000  mong CHO   nhận CHO  (luật api-ingress)
✓ labflow/api            -&gt; postgres :5432  mong CHO   nhận CHO  (luật api-to-postgres)
✓ labflow/api            -&gt; redis    :6379  mong CHO   nhận CHO  (luật api-and-worker-to-redis)
✓ labflow/worker         -&gt; redis    :6379  mong CHO   nhận CHO  (luật api-and-worker-to-redis)
✓ giam-sat/prometheus    -&gt; api      :9100  mong CHO   nhận CHO  (luật api-ingress)
✓ labflow/web            -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; redis    :6379  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/worker         -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/api            -&gt; api      :3000  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ labflow/web            -&gt; api      :22    mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ giam-sat/agent-la      -&gt; api      :9100  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
✓ thu-nghiem/curl-lung-tung -&gt; postgres :5432  mong CHẶN  nhận CHẶN (Pod đích bị chọn, không luật nào khớp)
đúng 13/13 luồng</div>
<p>Đọc kỹ ba điều. Một: hai điểm cuối (C9, C10) không có trong 8/8. Lời giải chọn “không mesh”, nhưng người chọn mesh vẫn được điểm C9 nếu có nhu cầu thật được đánh dấu và con số hợp lý. Hai: Role của lời giải <em>không có</em> <code>get</code> trên <code>phonglabs</code> vì controller không gọi nó; nếu bạn đổi controller sang đọc từng phiếu, máy chấm sẽ báo thiếu và bạn phải thêm. Quyền tối thiểu đi theo mã. Ba: 13/13 luồng đúng nhưng NetworkPolicy chỉ là một lớp: nó không thấy phương thức HTTP, không mã hoá, và không thay RBAC.</p>

<h3>🛠 Mốc dự án 12 — thêm một loại đối tượng của riêng bạn, và quyết định về mesh</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">bài mở đầu</a> của dự án “LabFlow lên Kubernetes”. Đây là mốc mở rộng, làm sau khi dự án cuối khoá ở chương 11 đã chạy. Với LabFlow mặc định, đối tượng là <code>PhongLab</code> như trong lab; đề tài khác chọn đối tượng cùng cỡ.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol><li>Một CRD cho đối tượng của đề tài, có schema với ít nhất: một <code>enum</code>, một giới hạn số, một <code>required</code>, một <code>default</code>, một luật CEL; kèm bộ phiếu mẫu (ít nhất 3 hợp lệ, 4 sai) và một chương trình kiểm tương tự chương trình 01</li><li>Một controller viết theo mức với kịch bản kiểm đủ sáu loại (tạo, yên lặng, sửa tay, đổi spec, khởi động lại, xoá), chạy được trên cụm giả hoặc cụm kind</li><li>Role tối thiểu cho controller, kiểm bằng <code>auth can-i</code> hoặc chương trình 03</li><li>Một NetworkPolicy từ chối mặc định cho namespace của đề tài, kèm ma trận luồng cho ít nhất 8 cặp</li><li><code>docs/mesh.md</code>: một trang quyết định có nhu cầu, phương án rẻ hơn, phép tính chi phí, và điều kiện xem lại</li></ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Một phiên bản thứ hai của CRD kèm kịch bản chuyển đổi hai chiều</li><li>Chứng minh trên kind rằng policy chặn thật (cụm của bạn có CNI thực thi) bằng một Pod “kẻ lạ”</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Đối tượng gợi ý và việc của controller</th><th>Điều cần soi trong hồ sơ mesh</th></tr></thead><tbody>
<tr><td>LabFlow</td><td><code>PhongLab</code>: ConfigMap giờ mở và sổ đặt phòng ngoài cụm</td><td>Worker gọi api, api gọi CSDL: mấy chặng nối tiếp?</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td><code>KhungGio</code> hoặc <code>San</code>: tạo CronJob nhắc hẹn theo giờ mở</td><td>Ngoài giờ cao điểm còn cần đủ sidecar không?</td></tr>
<tr><td>ShopFlow</td><td><code>ChienDich</code> khuyến mãi: bật và tắt cờ giảm giá theo lịch</td><td>Dịch vụ giỏ hàng và đơn hàng có yêu cầu mã hoá nội bộ không?</td></tr>
<tr><td>LMS mini</td><td><code>BaiTap</code>: tạo Job chấm bài theo hạn nộp</td><td>Job chạy ngắn có sidecar gây phiền không (Job chờ proxy)?</td></tr>
<tr><td>IoT</td><td><code>NguongCanhBao</code>: sinh cấu hình cho worker đánh giá ngưỡng</td><td>Số thiết bị tăng thì số Pod tăng, tiền sidecar tăng theo</td></tr>
<tr><td>Đề tài tự chọn</td><td>Tự chọn một đối tượng có quy tắc dữ liệu và một việc nền</td><td>Tự đặt một câu hỏi cho mesh và trả lời bằng số</td></tr>
</tbody></table>
<p><strong>Đầu ra nộp được:</strong> thư mục <code>ops/phonglab/</code> (đổi tên theo đề tài) chứa CRD, bộ phiếu mẫu, controller, Role, NetworkPolicy; chương trình kiểm in được bảng “✓/✗” như lab; <code>docs/mesh.md</code>. Nếu đổi tên đối tượng, sửa danh sách phiếu trong chương trình kiểm tương ứng.</p>
<p><strong>Đạt khi:</strong> chương trình kiểm của bạn in đủ ✓ cho sáu kịch bản controller và các phiếu mẫu; có ít nhất một điều kiện xem lại mesh dạng số đo được; và bạn trả lời được miệng ba câu ở mục 12 cho đề tài của mình. Khi cả mười mốc đã nộp, bạn có một kho mã chạy trọn trên cụm để khoe trong buổi phỏng vấn thực tập.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-kiem-crd.mjs starter</code> và <code>04-netpol.mjs starter</code>. Ghi ra giấy mỗi chương trình ba dòng ✗ đầu tiên và đoán luật nào thiếu trước khi đọc mục 5 và 8.</li><li>Sửa <code>starter/</code> từng tệp, chạy <code>node chay/k8s-12-5-lab/06-cham.mjs starter</code> sau mỗi lần sửa cho tới khi in <code>MÁY CHẤM: 8/8</code>.</li><li>Trong <code>solution/crd-phonglab.yaml</code> (xong thì trả lại), đổi <code>maximum: 60</code> thành <code>25</code>, chạy <code>node chay/k8s-12-5-lab/01-kiem-crd.mjs solution</code> và viết một câu: phiếu nào đổi kết quả, vì sao?</li><li>Trong <code>solution/ho-so-mesh.yaml</code> (xong thì trả lại), đổi <code>thuLaiThemMoiChang</code> từ 2 thành 1, chạy <code>node chay/k8s-12-5-lab/05-mesh-tinh.mjs solution</code> và ghi con số cực đại ở chuỗi 3 chặng giả định.</li></ol><p><strong>Đạt khi:</strong> bước 2 in <code>MÁY CHẤM: 8/8</code>; bước 3 báo <code>p201-hop-le</code> mong CHẤP NHẬN nhưng nhận TỪ CHỐI với “phải &lt;= 25, nhận 30”, và câu trả lời của bạn nêu phiếu đó; bước 4 in <code>(1+1)^3 = 8</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">CRD (bản định nghĩa loại đối tượng tự đặt)</span><span class="v">Dạy API server một loại đối tượng mới kèm schema; chỉ lưu và kiểm, không tự làm gì.</span></div><div class="kv"><span class="k">Reconcile (đối soát)</span><span class="v">Một lần so điều spec muốn với điều đang có rồi sửa chỗ lệch.</span></div><div class="kv"><span class="k">Level-triggered / edge-triggered (theo mức / theo sự kiện)</span><span class="v">Nhìn trạng thái hiện tại mỗi vòng, hay chỉ phản ứng với biến cố mới.</span></div><div class="kv"><span class="k">Finalizer (chốt giữ việc dọn dẹp)</span><span class="v">Giữ đối tượng ở trạng thái đang xoá cho tới khi controller dọn xong phần ngoài.</span></div><div class="kv"><span class="k">ownerReferences (tham chiếu chủ sở hữu)</span><span class="v">Ghi trên đối tượng con để bộ dọn rác xoá nó khi chủ biến mất.</span></div><div class="kv"><span class="k">Idempotent (chạy lại không đổi gì thêm)</span><span class="v">Làm hai lần cho kết quả như làm một lần.</span></div><div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">Luật cho phép luồng theo nhãn, namespace và cổng; cần CNI thực thi.</span></div><div class="kv"><span class="k">Sidecar (proxy gắn cạnh Pod)</span><span class="v">Container thêm vào mỗi Pod để làm mã hoá, thử lại, đo đếm; tốn CPU và RAM.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Schema của CRD là cái cửa: mỗi luật thiếu là một loại phiếu sai lọt vào, và nên có bộ phiếu mẫu chạy trong CI.</li><li>Controller đúng nghĩ theo mức và không nhớ gì trong RAM; kiểm bằng kịch bản yên lặng, sửa tay, đổi spec, tắt-bật và xoá.</li><li>Finalizer dọn phần ngoài cụm, ownerReferences dọn phần trong cụm; thiếu một trong hai là rác hoặc kẹt Terminating.</li><li>Role chỉ gồm những lệnh controller thật sự gọi; không <code>secrets</code> và không dấu <code>*</code>.</li><li>Trong NetworkPolicy, hai selector trong một phần tử là VÀ, hai phần tử là HOẶC; luôn kiểm bằng một Pod không được phép.</li><li>Quyết định về mesh cần nhu cầu thật, phép tính (sidecar, phép nhân thử lại), và điều kiện xem lại đo được; một VPS vẫn đủ khi chưa có nhu cầu đó.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Extend the Kubernetes API with CustomResourceDefinitions</span><span class="lc-sub">Trang chính thức về schema, mặc định, cắt trường lạ và CEL cho CRD.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Finalizers</span><span class="lc-sub">Vì sao đối tượng đứng ở Terminating và khi nào được gỡ chốt.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Role, RoleBinding và nguyên tắc quyền tối thiểu cho một controller.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies</span><span class="lc-sub">Quy tắc chọn Pod, nguồn VÀ/HOẶC và điều kiện CNI phải thực thi.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Datadog — sự cố mất kết nối nhiều vùng (08/03/2023)</span><span class="lc-sub">Bản mổ xẻ chính thức: lớp mạng của cụm dưới mọi policy và mesh cũng có thể hỏng.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105 (kubernetes #71411)</span><span class="lc-sub">Lỗi ở API server cho phép leo thang quyền, vì sao cần cập nhật bản Kubernetes.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.6 — Chapter 12 quiz|||12.6 — Kiểm tra Chương 12",
      slug: "k8s-12-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về CRD, operator và vòng đối soát, finalizer, mTLS, thử lại, chi phí sidecar và NetworkPolicy thay mesh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.6 · Chapter 12 Quiz</span>
<h2>Extending Kubernetes is only safe when you can say what each new piece checks and what it never sees</h2>
<p class="lead">Eight situations on CRDs (custom resource definitions: your own object types), operators (programs that keep those objects true), service mesh (a layer of proxies between services) and NetworkPolicy, in lesson order. You have 12 minutes; answer from memory.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> no cluster, no reopening the lessons. For each question ask three things: <em>which object or packet is this</em>, <em>who looks at it</em> (the API server, the controller, the proxy, the network plugin), and <em>what that one cannot see</em>. Then read every explanation, including those you got right by guessing. Questions 1–2 are lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">12.1</a>, 3–4 are <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">12.2</a>, 5–6 are <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">12.3</a>, 7–8 are <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-4-mesh-hay-khong">12.4</a>; the lab <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-5-lab">12.5</a> mixes them all.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can say how a CRD must be named and what happens to a field that its schema does not list.</li>
<li>I can explain why a controller that works on "wanted versus actual" survives a missed event.</li>
<li>I can say why a deleted object with a finalizer stays on the list, and who should release it.</li>
<li>I can tell what mTLS proves and what it leaves to an authorization rule.</li>
<li>I can say which requests are dangerous to retry, and what an ambient mesh without a waypoint can and cannot check.</li>
<li>I can read a "from" list of a NetworkPolicy and say whether its items are joined by AND or by OR.</li>
</ul>

<h3>Chapter 12 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 12.1</span><span class="lz-t">CRD and schema</span><span class="lz-d">A new object type, checked at the API server's door. Questions 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 12.2</span><span class="lz-t">Operator and reconcile</span><span class="lz-d">A loop that closes the gap between wanted and actual; finalizers for cleanup. Questions 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 12.3</span><span class="lz-t">Service mesh</span><span class="lz-d">mTLS (both sides prove who they are), authorization, retries. Questions 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 12.4</span><span class="lz-t">Do you need a mesh?</span><span class="lz-d">Sidecar versus ambient (cost per Pod or per node, layer 4 versus layer 7), and NetworkPolicy when it is enough. Questions 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 12.5</span><span class="lz-t">Lab 12</span><span class="lz-d">Fix a CRD, an operator, a Role, a policy and a mesh decision together.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">Receives every object, checks it against the CRD schema (unknown fields pruned, bad values refused), and stores it in etcd.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">The state store: keeps the wanted objects and the deletionTimestamp of an object that waits for its finalizers.</span></div>
<div class="lz-layer"><span class="lz-k">Your operator (a controller)</span><span class="lz-v">Runs as a Pod, reads wanted and actual, creates or repairs ConfigMaps and the like, then removes its finalizer after cleanup.</span></div>
<div class="lz-layer"><span class="lz-k">Sidecar proxies (a mesh)</span><span class="lz-v">One proxy per Pod: mTLS, authorization and retries happen here, costing CPU and memory in every Pod. In ambient mode a per-node ztunnel does layer 4 and an optional waypoint adds layer 7.</span></div>
<div class="lz-layer"><span class="lz-k">Network plugin (CNI)</span><span class="lz-v">Enforces NetworkPolicy on connections between Pods; the API server only stores the policy.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “the YAML was accepted, so the behaviour I meant is in place”.</strong> An accepted object is a stored wish. A schema that prunes a typo shows no error; a retry rule repeats a write that already happened (and <code>attempts</code> counts retries, so total sends = 1 + attempts); a mesh with mTLS still lets any valid caller do anything until an authorization rule says otherwise. After each change, try one request that must pass and one that must be refused.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server), so it needs no CRD, operator or mesh. What the chapter teaches still applies: on 03/07/2026 two deploys that ran on every push to main raced each other, and the fix was one script run by hand in a fixed order, which is the "one writer at a time" idea of a controller. A sidecar on every container would also eat memory on a small VPS. Reach for these tools when you manage many similar objects by hand, or when many teams share a cluster.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — CustomResourceDefinitions</span><span class="lc-sub">Review naming, schema and pruning (questions 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Controllers</span><span class="lc-sub">Review the wanted-versus-actual loop (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Network Policies</span><span class="lc-sub">Review from/to items and AND versus OR (question 8).</span></span>
</a>
<a class="link-card" href="https://istio.io/latest/docs/ambient/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Istio Docs — Ambient mode overview</span><span class="lc-sub">Review ztunnel (layer 4) versus waypoint (layer 7), the subject of question 7; check your Istio version.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.6 · Kiểm tra Chương 12</span>
<h2>Mở rộng Kubernetes chỉ an toàn khi bạn nói được mỗi mảnh mới kiểm gì và không bao giờ nhìn thấy gì</h2>
<p class="lead">Tám tình huống về CRD (định nghĩa loại đối tượng do bạn tự đặt), operator (chương trình giữ cho các đối tượng đó luôn đúng), service mesh (lớp proxy đặt giữa các dịch vụ) và NetworkPolicy (luật mạng giữa các Pod), theo thứ tự bài. Thời gian 12 phút; hãy trả lời bằng trí nhớ.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> không cần cụm, đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>đây là đối tượng hay gói tin nào</em>, <em>ai xét nó</em> (API server, controller, proxy, phần mềm mạng) và <em>người đó không nhìn thấy gì</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán. Câu 1–2 thuộc bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">12.1</a>, câu 3–4 thuộc <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">12.2</a>, câu 5–6 thuộc <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-3-service-mesh">12.3</a>, câu 7–8 thuộc <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-4-mesh-hay-khong">12.4</a>; lab <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-5-lab">12.5</a> trộn tất cả.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được CRD phải đặt tên thế nào và một trường không có trong schema (bản mô tả cấu trúc) của nó sẽ ra sao.</li>
<li>Tôi giải thích được vì sao controller làm việc theo “mong muốn so với thực tế” vẫn sống sót khi lỡ một sự kiện.</li>
<li>Tôi nói được vì sao đối tượng đã bị xoá nhưng còn finalizer (chốt giữ lại để dọn dẹp) vẫn nằm trong danh sách, và ai phải gỡ chốt.</li>
<li>Tôi phân biệt được mTLS (hai bên cùng chứng minh danh tính) chứng minh gì và để lại gì cho luật phân quyền.</li>
<li>Tôi nói được yêu cầu nào nguy hiểm khi thử lại, và nói được mesh kiểu ambient (không dùng sidecar) khi chưa có waypoint kiểm được gì, không kiểm được gì.</li>
<li>Tôi đọc được danh sách "from" của NetworkPolicy và nói các phần tử nối bằng VÀ hay HOẶC.</li>
</ul>

<h3>Mạch kiến thức Chương 12</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 12.1</span><span class="lz-t">CRD và schema</span><span class="lz-d">Một loại đối tượng mới, được kiểm ngay ở cửa API server. Câu 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Bài 12.2</span><span class="lz-t">Operator và đối soát</span><span class="lz-d">Vòng lặp bù khoảng cách giữa mong muốn và thực tế; finalizer để dọn dẹp. Câu 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Bài 12.3</span><span class="lz-t">Service mesh</span><span class="lz-d">mTLS, phân quyền, thử lại. Câu 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Bài 12.4</span><span class="lz-t">Có cần mesh không?</span><span class="lz-d">Sidecar so với ambient (chi phí theo Pod hay theo node, tầng 4 so với tầng 7), và NetworkPolicy khi đã đủ. Câu 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 12.5</span><span class="lz-t">Lab 12</span><span class="lz-d">Cùng sửa CRD, operator, Role, policy và quyết định về mesh.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">Nhận mọi đối tượng, kiểm theo schema của CRD (trường lạ bị cắt, giá trị sai bị từ chối) rồi lưu vào etcd.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Kho trạng thái: giữ các đối tượng mong muốn và deletionTimestamp (dấu giờ xoá) của đối tượng đang chờ gỡ finalizer.</span></div>
<div class="lz-layer"><span class="lz-k">Operator của bạn (một controller)</span><span class="lz-v">Chạy như một Pod, đọc mong muốn và thực tế, tạo hay sửa ConfigMap và các thứ tương tự, rồi gỡ finalizer của mình sau khi dọn xong.</span></div>
<div class="lz-layer"><span class="lz-k">Proxy sidecar (mesh)</span><span class="lz-v">Mỗi Pod một proxy: mTLS, phân quyền và thử lại diễn ra ở đây, tốn CPU và bộ nhớ trong từng Pod. Ở chế độ ambient, ztunnel mỗi node lo tầng 4 và waypoint tuỳ chọn thêm tầng 7.</span></div>
<div class="lz-layer"><span class="lz-k">Phần mềm mạng (CNI)</span><span class="lz-v">Thực thi NetworkPolicy trên các kết nối giữa Pod; API server chỉ lưu policy.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “YAML được nhận rồi, vậy hành vi tôi muốn đã có”.</strong> Đối tượng được nhận mới chỉ là một điều mong muốn đã lưu. Schema cắt một lỗi gõ thì không báo lỗi; luật thử lại lặp một lệnh ghi đã xảy ra (và <code>attempts</code> chỉ đếm lượt thử lại, tổng lượt gửi = 1 + attempts); mesh có mTLS vẫn để mọi bên gọi hợp lệ làm mọi việc cho tới khi có luật phân quyền. Sau mỗi thay đổi, hãy thử một yêu cầu phải qua và một yêu cầu phải bị từ chối.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Docker Compose trên một VPS (máy chủ ảo), nên không cần CRD, operator hay mesh. Điều chương dạy vẫn dùng được: ngày 03/07/2026 hai quy trình deploy tự chạy mỗi lần push lên main đã đua nhau, và cách sửa là một script chạy tay theo trình tự cố định, tức ý “mỗi lúc chỉ một người ghi” của một controller. Một sidecar trên mỗi container cũng sẽ ăn bộ nhớ của một VPS nhỏ. Hãy dùng các công cụ này khi bạn quản lý bằng tay nhiều đối tượng giống nhau, hoặc nhiều đội dùng chung một cụm.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — CustomResourceDefinitions (định nghĩa tài nguyên tự đặt)</span><span class="lc-sub">Ôn cách đặt tên, schema và việc cắt trường lạ (câu 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Controllers (bộ điều khiển)</span><span class="lc-sub">Ôn vòng lặp mong muốn so với thực tế (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Network Policies (chính sách mạng)</span><span class="lc-sub">Ôn các phần tử from/to và VÀ so với HOẶC (câu 8).</span></span>
</a>
<a class="link-card" href="https://istio.io/latest/docs/ambient/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Istio Docs — Ambient mode overview (tổng quan chế độ ambient)</span><span class="lc-sub">Ôn ztunnel (tầng 4) so với waypoint (tầng 7), chủ đề câu 7; hãy đối chiếu bản Istio của bạn.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You apply a CRD whose spec.group is labflow.example.com and spec.names.plural is phonglabs, but its metadata.name is phonglab.labflow.example.com. What does the API server do?|||Bạn apply một CRD có spec.group là labflow.example.com, spec.names.plural là phonglabs, nhưng metadata.name lại là phonglab.labflow.example.com. API server làm gì?",
            "options": [
              "It accepts the CRD and silently renames it to the plural form|||Nhận CRD và lặng lẽ đổi tên thành dạng số nhiều",
              "It accepts the CRD; only kubectl get phonglab will later fail|||Nhận CRD; chỉ về sau lệnh kubectl get phonglab mới lỗi",
              "It rejects the CRD, because the name must be exactly plural + \".\" + group|||Từ chối CRD, vì tên bắt buộc đúng bằng plural + \".\" + group",
              "It rejects the CRD, because the group of a CRD must end in k8s.io|||Từ chối CRD, vì group của CRD bắt buộc kết thúc bằng k8s.io"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Rule: metadata.name = spec.names.plural + \".\" + spec.group, here phonglabs.labflow.example.com. Mismatch is refused at apply time, not fixed silently or left to fail later. The k8s.io suffix is reserved for built-in groups, not required of yours.|||Quy tắc: metadata.name = spec.names.plural + \".\" + spec.group, ở đây là phonglabs.labflow.example.com. Lệch thì bị từ chối ngay lúc apply, không được tự sửa hay để lỗi về sau. Đuôi k8s.io dành riêng cho nhóm có sẵn của Kubernetes, nhóm của bạn không bắt buộc có."
          },
          {
            "question": "The PhongLab schema has spec.baoTri (boolean, default false) but not spec.baotri. A ticket for room p410 containing \"baotri: true\" is sent with kubectl apply --validate=ignore. Later, kubectl get phonglab p410 -o yaml shows…|||Schema PhongLab có spec.baoTri (boolean, mặc định false) nhưng không có spec.baotri. Một phiếu phòng p410 chứa \"baotri: true\" được gửi bằng kubectl apply --validate=ignore. Sau đó kubectl get phonglab p410 -o yaml cho thấy…",
            "options": [
              "no baotri field at all, and baoTri: false — the typo was pruned and the room looks open|||không còn trường baotri, và baoTri: false — lỗi gõ đã bị cắt và phòng trông như đang mở",
              "baotri: true kept as a stray field, harmless because nothing reads it|||baotri: true vẫn nằm đó như trường thừa, vô hại vì không ai đọc",
              "baoTri: true, because the API server matches field names without case|||baoTri: true, vì API server khớp tên trường không phân biệt hoa thường",
              "an error 422 whatever the client options, since unknown fields are always refused|||lỗi 422 bất kể tuỳ chọn của client, vì trường lạ luôn bị từ chối"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With a structural schema, unknown fields are pruned; with validation switched off in kubectl the request is not refused, so the typo vanishes and the default fills baoTri: false. The default kubectl would have said \"unknown field\". Per the CRD documentation, --validate=ignore makes the API server not reject but prune the unknown field (this was reasoned from the docs, not run on a real cluster). Names are case-sensitive.|||Với schema có cấu trúc, trường lạ bị CẮT; khi tắt kiểm ở kubectl thì yêu cầu không bị từ chối, lỗi gõ biến mất và giá trị mặc định điền baoTri: false. kubectl mặc định sẽ báo \"unknown field\". Theo tài liệu CRD, --validate=ignore làm API server không từ chối mà cắt trường lạ (suy từ tài liệu, chưa chạy trên cụm thật). Tên trường phân biệt hoa thường."
          },
          {
            "question": "Your operator was down for 10 minutes. Meanwhile someone deleted the ConfigMap it creates for PhongLab p202 (the PhongLab itself still exists). The operator restarts. What should a well-written reconcile do?|||Operator của bạn tắt 10 phút. Trong lúc đó có người xoá ConfigMap mà nó tạo cho PhongLab p202 (bản thân PhongLab p202 vẫn còn). Operator khởi động lại. Reconcile viết tốt sẽ làm gì?",
            "options": [
              "Nothing: the delete event passed while it was off, so it waits for someone to edit p202|||Không làm gì: sự kiện xoá đã trôi qua lúc nó tắt, nên nó chờ ai đó sửa p202",
              "Nothing: the Kubernetes garbage collector recreates objects that have an owner|||Không làm gì: bộ dọn rác của Kubernetes tự tạo lại đối tượng có chủ",
              "Nothing: the Deployment controller recreates the missing ConfigMap|||Không làm gì: controller của Deployment tự tạo lại ConfigMap bị thiếu",
              "Compare wanted with actual for every PhongLab, see the ConfigMap missing, and create it|||So điều mong muốn với thực tế của mọi PhongLab, thấy ConfigMap thiếu và tạo lại nó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A controller works on levels, not on events: it re-reads the desired objects and the real ones and closes the gap, so a missed event costs nothing (lesson 12.2). The garbage collector only deletes dependents whose owner is gone; it never creates. The Deployment controller manages ReplicaSets, not your ConfigMap.|||Controller làm việc theo MỨC chứ không theo sự kiện: nó đọc lại điều mong muốn và thực tế rồi bù chỗ thiếu, nên lỡ một sự kiện không mất gì (bài 12.2). Bộ dọn rác chỉ XOÁ đối tượng phụ thuộc khi chủ đã mất, không bao giờ tạo. Controller của Deployment quản lý ReplicaSet, không phải ConfigMap của bạn."
          },
          {
            "question": "The operator was uninstalled. You run kubectl delete phonglab p201 and the command hangs (you end it with Ctrl-C, or you used --wait=false), and the object is still listed. Its metadata shows a deletionTimestamp and finalizers: [\"labflow.example.com/giu-so-ngoai\"]. Why does it stay?|||Operator đã bị gỡ. Bạn chạy kubectl delete phonglab p201, lệnh treo (bạn Ctrl-C, hoặc đã dùng --wait=false) và đối tượng vẫn còn trong danh sách. Metadata có deletionTimestamp và finalizers: [\"labflow.example.com/giu-so-ngoai\"]. Vì sao nó còn?",
            "options": [
              "etcd keeps a lock on every object that has an ownerReference|||etcd giữ khoá trên mọi đối tượng có ownerReference",
              "The delete only marks it; the object is removed once the finalizers list is empty, and nobody is left to empty it|||Lệnh xoá chỉ đánh dấu; đối tượng bị gỡ khi danh sách finalizers rỗng, mà không còn ai để làm rỗng nó",
              "kubectl delete needs --force on custom resources, otherwise it only simulates|||kubectl delete trên tài nguyên tự định nghĩa cần --force, nếu không nó chỉ giả vờ",
              "The CRD forbids deleting objects while spec.baoTri is false|||CRD cấm xoá đối tượng khi spec.baoTri là false"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "kubectl delete waits by default (--wait=true) until the object is really gone, which is why it hangs. A delete sets deletionTimestamp; objects with finalizers stay Terminating until each finalizer is removed, normally by the controller after its cleanup. With no controller, fix it by reinstalling the operator; removing the finalizer by hand is the last resort and skips the cleanup. There is no such --force semantics or CRD rule.|||kubectl delete mặc định chờ (--wait=true) tới khi đối tượng thật sự biến mất, nên lệnh mới treo. Lệnh xoá đặt deletionTimestamp; đối tượng còn finalizer sẽ ở trạng thái Terminating tới khi mỗi finalizer bị gỡ, thường là controller làm sau khi dọn dẹp xong. Không có controller thì cài lại operator; gỡ finalizer bằng tay là cách cuối cùng và bỏ qua bước dọn. Không có ngữ nghĩa --force như vậy, cũng không có luật CRD đó."
          },
          {
            "question": "Istio namespace labflow-mesh has PeerAuthentication mode STRICT and no AuthorizationPolicy. A cron Pod that is in the mesh (its own ServiceAccount) sends DELETE /phong/p201 to the booking API. A plain Pod outside the mesh sends curl to it. What happens?|||Namespace Istio labflow-mesh có PeerAuthentication mode STRICT và không có AuthorizationPolicy nào. Một Pod cron nằm trong mesh (ServiceAccount riêng) gửi DELETE /phong/p201 tới API đặt phòng. Một Pod thường ngoài mesh gửi curl tới nó. Chuyện gì xảy ra?",
            "options": [
              "Both are refused: STRICT mTLS also checks which verb each caller may use|||Cả hai bị từ chối: mTLS STRICT còn kiểm mỗi bên được dùng động từ nào",
              "The cron call passes, the plain Pod is refused: mTLS proves who calls, it does not limit what they may do|||Lệnh của cron qua, Pod thường bị từ chối: mTLS chứng minh ai gọi, không giới hạn họ được làm gì",
              "Both pass: STRICT only encrypts traffic between sidecars and refuses nobody|||Cả hai qua: STRICT chỉ mã hoá giữa các sidecar và không từ chối ai",
              "The cron call is refused, the plain Pod passes: STRICT trusts the outside by default|||Lệnh của cron bị từ chối, Pod thường qua: STRICT mặc định tin bên ngoài"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "STRICT refuses a connection that is not mTLS, so the plain Pod fails. The cron Pod has a valid identity, and without an AuthorizationPolicy nothing limits its verbs, so the DELETE is allowed. Who and what-may-they-do are two separate layers (lesson 12.3). PERMISSIVE, not STRICT, is the mode that accepts plaintext.|||STRICT từ chối kết nối không phải mTLS nên Pod thường bị chặn. Pod cron có danh tính hợp lệ, và khi chưa có AuthorizationPolicy thì không gì giới hạn động từ của nó, nên DELETE được cho qua. “Ai gọi” và “được làm gì” là hai tầng riêng (bài 12.3). Mode nhận cả văn bản thường là PERMISSIVE, không phải STRICT."
          },
          {
            "question": "A VirtualService retries POST /dat-phong on 5xx, at most 3 sends in all (1 first send + 2 retries, attempts: 2). The API inserts the booking row, then crashes before replying; the proxy sees a 503 each time. How many rows can end up in the table, and what is the real fix?|||Một VirtualService thử lại POST /dat-phong khi gặp 5xx, tối đa 3 lượt gửi tất cả (1 lượt đầu + 2 lượt thử lại, attempts: 2). API chèn dòng đặt phòng rồi chết trước khi trả lời; proxy lần nào cũng thấy 503. Bảng có thể có bao nhiêu dòng, và cách sửa thật là gì?",
            "options": [
              "One row: the mesh deduplicates retried requests by their body|||Một dòng: mesh tự khử trùng các yêu cầu thử lại theo nội dung",
              "One row: HTTP POST is idempotent by definition, so the extra attempts do nothing|||Một dòng: HTTP POST theo định nghĩa là idempotent nên các lần thêm không có tác dụng",
              "Three rows; the fix is to raise retries so the API recovers in time|||Ba dòng; cách sửa là tăng số lần thử để API kịp hồi phục",
              "Three rows; the fix is an idempotency key the API honours, or retrying only idempotent requests|||Ba dòng; cách sửa là khoá chống lặp mà API tôn trọng, hoặc chỉ thử lại yêu cầu idempotent"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Each of the 3 sends reached an API that had already written, so three rows (in Istio, attempts counts retries only, so total sends = 1 + attempts; attempts: 3 would give four rows). A retry cannot tell \"not done\" from \"done but no reply\". Make the write safe to repeat (idempotency key, unique constraint) or retry only GET/PUT/DELETE-style calls. More retries make it worse. The mesh does not deduplicate.|||Cả 3 lượt gửi đều tới một API đã ghi rồi, nên ra ba dòng (trong Istio, attempts chỉ đếm lượt thử LẠI, tổng lượt = 1 + attempts; nếu đặt attempts: 3 thì ra bốn dòng). Thử lại không phân biệt được “chưa làm” với “làm rồi nhưng không có phản hồi”. Hãy làm việc ghi an toàn khi lặp (khoá chống lặp, ràng buộc duy nhất) hoặc chỉ thử lại các lời gọi kiểu GET/PUT/DELETE. Tăng số lần thử chỉ tệ thêm. Mesh không tự khử trùng."
          },
          {
            "question": "Namespace labflow-mesh moves from sidecars to Istio ambient mode: only the per-node ztunnel is on, no waypoint proxy. You want \"only the cron ServiceAccount may send DELETE to the booking API\". What can the mesh do now?|||Namespace labflow-mesh chuyển từ sidecar sang chế độ ambient của Istio: chỉ bật ztunnel (một proxy mỗi node), chưa có waypoint proxy. Bạn muốn \"chỉ ServiceAccount của cron được gửi DELETE tới API đặt phòng\". Lúc này mesh làm được gì?",
            "options": [
              "It gives mTLS and can allow or refuse by caller identity, but reading the HTTP verb needs a waypoint proxy|||Nó cho mTLS và có thể cho/chặn theo danh tính bên gọi, nhưng đọc được động từ HTTP thì cần waypoint proxy",
              "It enforces the DELETE rule as it did with sidecars, since ztunnel parses HTTP on every node|||Nó thực thi luật DELETE như hồi dùng sidecar, vì ztunnel đọc HTTP trên mọi node",
              "It does nothing: ambient has no mTLS, it only moves the sidecar into the node|||Nó không làm gì: ambient không có mTLS, chỉ chuyển sidecar vào node",
              "It enforces the rule once every Pod is restarted to receive its own sidecar|||Nó thực thi luật sau khi mọi Pod được khởi động lại để nhận sidecar riêng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Ambient splits the mesh in two layers: ztunnel (one per node) handles layer 4, meaning mTLS and identity-based rules; a waypoint proxy (optional, per namespace or service) adds layer 7, meaning HTTP verbs, paths and retries. So \"who may connect\" works without a waypoint, \"who may send DELETE\" does not. The price moves from every Pod to every node, which is the point of ambient. Check the exact behaviour and maturity in the Istio ambient docs for your version.|||Ambient chia mesh làm hai tầng: ztunnel (mỗi node một cái) lo tầng 4, tức mTLS và luật theo danh tính; waypoint proxy (tuỳ chọn, theo namespace hoặc service) thêm tầng 7, tức động từ HTTP, đường dẫn và thử lại. Vậy \"ai được kết nối\" chạy không cần waypoint, còn \"ai được gửi DELETE\" thì không. Chi phí chuyển từ mỗi Pod sang mỗi node, đó là lý do có ambient. Hãy đối chiếu hành vi và độ chín muồi đúng với bản Istio của bạn trong tài liệu ambient."
          },
          {
            "question": "In namespace labflow, a NetworkPolicy selects app=api and has ingress \"from\" with TWO items: (1) namespaceSelector name=giam-sat; (2) podSelector app=prometheus. Port 9100. The CNI enforces it. Which source can reach api:9100?|||Ở namespace labflow, một NetworkPolicy chọn app=api và có ingress \"from\" gồm HAI phần tử: (1) namespaceSelector tên giam-sat; (2) podSelector app=prometheus. Cổng 9100. CNI có thực thi. Nguồn nào tới được api:9100?",
            "options": [
              "Only Pods labelled app=prometheus that live in giam-sat|||Chỉ Pod nhãn app=prometheus nằm trong giam-sat",
              "Every Pod in the whole cluster, since \"from\" lists no ipBlock|||Mọi Pod trong cả cụm, vì \"from\" không ghi ipBlock",
              "Any Pod in giam-sat, or an app=prometheus Pod in labflow (not one in another namespace)|||Mọi Pod trong giam-sat, hoặc Pod app=prometheus ở labflow (không phải ở namespace khác)",
              "Only app=prometheus Pods, in any namespace|||Chỉ Pod app=prometheus, ở namespace nào cũng được"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Separate items in \"from\" are OR-ed. Item 1 admits every Pod of giam-sat. Item 2 has no namespaceSelector, so it means Pods of the policy's own namespace (labflow). Putting both selectors in ONE item would give AND and the first answer. Once api is selected, everything else is refused.|||Các phần tử riêng trong \"from\" nối bằng HOẶC. Phần tử 1 nhận mọi Pod của giam-sat. Phần tử 2 không có namespaceSelector nên chỉ nghĩa là Pod cùng namespace của policy (labflow). Muốn VÀ phải đặt cả hai bộ chọn trong MỘT phần tử, khi đó đáp án đầu mới đúng. Pod api đã bị chọn thì mọi nguồn khác bị từ chối."
          }
        ]
      },
    },
  ],
};
