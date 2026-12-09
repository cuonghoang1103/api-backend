/**
 * kubernetes — Chapter 8 — Security / Chương 8 — Bảo mật
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T20:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 8 — Security|||Chương 8 — Bảo mật",
  description: "RBAC, NetworkPolicy và Pod Security.",
  lessons: [
    {
      title: "8.1 — RBAC and service accounts|||8.1 — RBAC và service account",
      slug: "k8s-8-1-rbac",
      type: "LESSON",
      isFreePreview: true,
      description: "Ai được làm gì trong cụm: Role, ClusterRole, binding, ServiceAccount và token, quyền tối thiểu, kiểm bằng kubectl auth can-i và mô phỏng bộ đánh giá RBAC.",
      content: `${SL('k8s-08-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · RBAC and service accounts</span>
<h2>In a cluster, nobody can do a job unless some rule names them for it</h2>
<p class="lead">Which people and programs may read Secrets, delete a Deployment, or run commands inside a Pod? After this lesson you can write a Role and RoleBinding no wider than needed, give an application its own identity, and answer "who can do this?" with a command instead of a guess.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code> and <code>kubectl</code>. The programs in sections 3–8 run <em>without a cluster</em>; run them from the folder that contains <code>chay/</code>. Section 10 needs the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The output shown comes from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1). That kubectl version is out of support; use a supported one.</p>
<div class="callout warn"><p><strong>Copy the files before running anything.</strong> The three YAML files are in sections 2, 3 and 7; <code>lib.mjs</code> and the programs are in "Full code" near the end. Put them all in <code>chay/k8s-8-1-rbac/</code>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">Cloud AWS 1.3 — Least privilege in practice</a>: grant only what the job needs, on the resources it touches, because spare permissions decide the damage when a credential leaks. This lesson does not repeat that method. It teaches how <em>Kubernetes</em> records permissions, checks them and issues identities.</p></div>
<p>You met this briefly in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a> (who can read a Secret) and <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">lesson 7.3</a> (narrow rights for CI). Now we cover the whole thing. <em>RBAC inside your application code</em> (which web user may click which button) is a different topic, in <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">Authentication 9.2</a>.</p>

<h3>1. Every command is asked two questions</h3>
<p>The <strong>API server</strong> (the only door for reading and changing the cluster) receives every request: yours, your CI's, and those of programs inside Pods. For each one it asks, in order:</p>
<ul>
<li><strong>Authentication</strong>: who are you? No answer means <code>401 Unauthorized</code>.</li>
<li><strong>Authorization</strong>: may that identity do this? If not, <code>403 Forbidden</code>.</li>
</ul>
<p><strong>RBAC</strong> (Role-Based Access Control) is how most clusters, kind included, answer the second question.</p>
<p><strong>Picture it:</strong> a building with key cards. A guard checks who you are (authentication). Then the reader on each door checks whether your card opens that door (authorization). A freshly printed card opens nothing.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication</span><span class="lz-d">Certificate or token. The result is a user name and groups.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Authorization (RBAC)</span><span class="lz-d">Does any rule allow this verb on this resource?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Admission</span><span class="lz-d">Inspects the object itself and may change or reject it. Lessons 8.3 and 8.4.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stored in etcd</span><span class="lz-d">The cluster's state store. Only now do controllers see it.</span></div>
</div>
<p><strong>Not every request takes all four steps.</strong> Steps 3–4 apply only to requests that change something (<code>create</code>, <code>update</code>, <code>patch</code>, <code>delete</code>; admission also examines some CONNECT requests such as <code>exec</code>, although <code>exec</code> stores no object in etcd). Read requests (<code>get</code>, <code>list</code>, <code>watch</code>) pass authentication and authorization and then return data: no admission, nothing written. For example, <code>kubectl get pods</code> stops after step 2; <code>kubectl delete pod api</code> goes on through admission and only then changes data in etcd.</p>
<p>RBAC only looks at <em>who, doing what, on which kind, which name, where</em>. It does not read the YAML you send. "May create Pods" does not tell a harmless Pod from one that asks for root; that belongs to step 3.</p>

<h3>2. "Who": users, groups and ServiceAccounts</h3>
<p>Kubernetes <strong>has no User object</strong>. There is no <code>kubectl create user</code>. People are authenticated from outside: a certificate signed by the cluster (CN is the name, O is a group), or single sign-on with <strong>OIDC</strong> (like a "log in with your company account" button). RBAC only receives a name and a list of groups.</p>
<p>A <strong>ServiceAccount</strong> (SA) is the opposite: a real object in the cluster, inside a namespace, meant for <em>programs</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">User</span><span class="lz-v">A name supplied by the authentication system, for example <code>lan</code>. Not stored as an object in etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Group</span><span class="lz-v">A label carried with the identity, for example <code>labflow-interns</code>. Bind groups so RBAC need not change for every new person.</span></div>
<div class="lz-layer"><span class="lz-k">ServiceAccount</span><span class="lz-v">Full name <code>system:serviceaccount:NAMESPACE:NAME</code>. Automatically in <code>system:serviceaccounts</code> and <code>system:serviceaccounts:NAMESPACE</code>.</span></div>
</div>
<p>Every namespace gets an SA called <code>default</code>. A Pod without <code>serviceAccountName</code> uses it. By default it can do little more than ask the API server which resource types exist. The danger starts when someone grants rights to <code>default</code>: every Pod that "forgot" gets them.</p>
<p>The application file has two SAs and three Pods. Pod <code>forgot</code> deliberately declares nothing:</p>
<p><strong><code>chay/k8s-8-1-rbac/app.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: job-cleaner
  namespace: labflow
automountServiceAccountToken: false
---
apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: labflow
spec:
  serviceAccountName: labflow-api
  containers:
    - name: web
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: cleaner
  namespace: labflow
spec:
  serviceAccountName: job-cleaner
  automountServiceAccountToken: true
  containers:
    - name: shell
      image: busybox:1.36
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: forgot
  namespace: labflow
spec:
  containers:
    - name: web
      image: nginx:1.27</code></pre>

<h3>3. "Doing what": a Role is a list of allowed actions</h3>
<p>A <strong>Role</strong> is a list of rules. Each rule combines three columns:</p>
<div class="kv-grid">
<div class="kv"><span class="k">apiGroups</span><span class="v">The family of a resource. <code>""</code> is the core group (pods, secrets, services); <code>apps</code> has deployments; <code>batch</code> has jobs.</span></div>
<div class="kv"><span class="k">resources</span><span class="v">Plural: <code>pods</code>, <code>jobs</code>. Subresources follow a slash: <code>pods/log</code>, <code>pods/exec</code>.</span></div>
<div class="kv"><span class="k">verbs</span><span class="v"><code>get</code> one, <code>list</code>, <code>watch</code> changes, <code>create</code>, <code>update</code>, <code>patch</code> part of an object, <code>delete</code>.</span></div>
</div>
<p>A Role grants nothing to anyone. The <strong>RoleBinding</strong> hands out the card: it names <code>subjects</code> (to whom) and <code>roleRef</code> (which card). There are four objects, and this table is worth memorising:</p>
<table><thead><tr><th>Combination</th><th>Rights apply in</th><th>Use when</th></tr></thead><tbody>
<tr><td>Role + RoleBinding</td><td>One namespace</td><td>A job belonging to one application</td></tr>
<tr><td>ClusterRole + RoleBinding</td><td>The namespace of the <em>RoleBinding</em></td><td>Write rules once, reuse them in many namespaces</td></tr>
<tr><td>ClusterRole + ClusterRoleBinding</td><td>The whole cluster</td><td>Cluster-scoped resources (nodes) or a real cluster-wide need</td></tr>
<tr><td>Role + ClusterRoleBinding</td><td>Not valid</td><td>A ClusterRoleBinding can only point to a ClusterRole</td></tr>
</tbody></table>
<p>A <strong>ClusterRole</strong> is just a Role that belongs to no namespace. The word "Cluster" does <em>not</em> mean cluster-wide rights. The <em>binding</em> decides the scope.</p>
<p><code>roleRef</code> cannot be changed after creation. To point somewhere else, delete the binding and create it again.</p>
<p>The permission file serves three LabFlow characters: the program <code>job-cleaner</code> removing old Jobs, interns who only view Pods and logs, and the on-call group who view nodes and restart exactly one Deployment. (Finished Jobs already have <code>ttlSecondsAfterFinished</code> from <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>; we borrow the task because its permissions are small and easy to see.)</p>
<p><strong><code>chay/k8s-8-1-rbac/rbac.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: job-cleaner
  namespace: labflow
rules:
  - apiGroups: ["batch"]
    resources: ["jobs"]
    verbs: ["get", "list", "delete"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: job-cleaner
  namespace: labflow
subjects:
  - kind: ServiceAccount
    name: job-cleaner
    namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: job-cleaner
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: pod-reader
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: interns-read-pods
  namespace: labflow
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-interns
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: pod-reader
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-reader
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: oncall-read-nodes
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-oncall
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: node-reader
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: restart-api
  namespace: labflow
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    resourceNames: ["labflow-api"]
    verbs: ["get", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: oncall-restart-api
  namespace: labflow
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-oncall
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: restart-api</code></pre>
<p>The skeleton of a ServiceAccount and a RoleBinding can be generated by the real <code>kubectl</code> without a cluster. The program prints them, then parses every YAML file to catch indentation errors. <code>kubectl create role</code> does not run on the authoring machine because it must ask the server which resource types exist. The quick commands for a Role, ClusterRole and ClusterRoleBinding are in section 10, where you have a cluster to type them on.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/01-sinh.mjs</code></pre>
<div class="out">$ kubectl create serviceaccount job-cleaner -n labflow --dry-run=client -o yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: job-cleaner
  namespace: labflow
$ kubectl create rolebinding job-cleaner --role=job-cleaner --serviceaccount=labflow:job-cleaner -n labflow --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: job-cleaner
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: job-cleaner
subjects:
- kind: ServiceAccount
  name: job-cleaner
  namespace: labflow

app.yaml: Namespace/labflow, ServiceAccount/labflow-api, ServiceAccount/job-cleaner, Pod/api, Pod/cleaner, Pod/forgot
rbac.yaml: Role/job-cleaner, RoleBinding/job-cleaner, ClusterRole/pod-reader, RoleBinding/interns-read-pods, ClusterRole/node-reader, ClusterRoleBinding/oncall-read-nodes, Role/restart-api, RoleBinding/oncall-restart-api
too-wide.yaml: ClusterRole/quick-fix, ClusterRoleBinding/quick-fix-all-sa</div>

<h3>4. The evaluator: it only adds, never subtracts</h3>
<p>For each request RBAC looks for <em>one</em> rule that allows it. Found: allowed. Not found: denied. <strong>There are no "deny" rules</strong>. Two roles bound to the same identity add up.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Which bindings name me?</div><div class="lz-nsub">Compare user, group or ServiceAccount in subjects.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the binding apply in this namespace?</div><div class="lz-nsub">A RoleBinding counts only in its own namespace.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does the referenced role have a matching rule?</div><div class="lz-nsub">API group, resource, verb, and name (if resourceNames is set).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No binding left and nothing matched</div><div class="lz-nsub">Denied. The default is no.</div></div></div>
</div>
<p>The next program reads <code>rbac.yaml</code> and judges 15 requests. It is a simulation: it keeps additive rules, binding scope, subresources and <code>resourceNames</code>; it skips real authentication, aggregated ClusterRoles, <code>nonResourceURLs</code> and other authorizers. The <code>verb kind:name namespace</code> syntax belongs to this program, not to kubectl.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/02-danh-gia.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
YES  job-cleaner  list jobs labflow                        RoleBinding/job-cleaner -&gt; Role/job-cleaner
YES  job-cleaner  delete jobs:backup-1 labflow             RoleBinding/job-cleaner -&gt; Role/job-cleaner
no   job-cleaner  create jobs labflow
no   job-cleaner  list jobs kube-system
no   labflow-api  list jobs labflow
YES  intern lan   list pods labflow                        RoleBinding/interns-read-pods -&gt; ClusterRole/pod-reader
YES  intern lan   get pods/log:api labflow                 RoleBinding/interns-read-pods -&gt; ClusterRole/pod-reader
no   intern lan   create pods/exec:api labflow
no   intern lan   list pods default
no   intern lan   get secrets:db labflow
YES  oncall minh  list nodes -                             ClusterRoleBinding/oncall-read-nodes -&gt; ClusterRole/node-reader
YES  oncall minh  patch deployments:labflow-api labflow    RoleBinding/oncall-restart-api -&gt; Role/restart-api
no   oncall minh  patch deployments:labflow-web labflow
no   oncall minh  list deployments labflow
no   oncall minh  delete deployments:labflow-api labflow</div>
<p>Four lines worth stopping at:</p>
<ul>
<li><code>list jobs kube-system</code> is denied: a RoleBinding in <code>labflow</code> does not reach other namespaces.</li>
<li><code>intern lan</code> reads logs but cannot <code>create pods/exec</code>: reading logs and running commands are separate rights.</li>
<li><code>list pods default</code> is denied although the rule lives in a <em>ClusterRole</em>, because the card was handed out by a RoleBinding.</li>
<li><code>patch deployments:labflow-api</code> is allowed but <code>list deployments</code> is not. That is the limit of <code>resourceNames</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking resourceNames locks down every verb.</strong> Top-level <code>create</code> and <code>deletecollection</code> cannot be restricted by name (at creation the name may not exist yet). <code>list</code> and <code>watch</code> match only when the call includes a <code>metadata.name</code> field selector. After writing a rule, test both what must be <em>allowed</em> and what must be <em>blocked</em> with <code>kubectl auth can-i</code>.</p></div>
<p><strong>What if</strong> you want "see everything <em>except</em> Secrets"? You cannot write "except". List the kinds that may be seen and leave <code>secrets</code> out.</p>

<h3>5. Which card does a program in a Pod hold</h3>
<p>A Pod calling the API server needs a <strong>token</strong> (a string proving identity, like a temporary pass). By default Kubernetes mounts the SA's token into every container of the Pod, under <code>/var/run/secrets/kubernetes.io/serviceaccount/</code>, as three files: <code>token</code>, <code>ca.crt</code> (to verify it is really the API server) and <code>namespace</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Requests a token</span><span class="lz-d">Calls TokenRequest (an API issuing expiring tokens) for this SA and this Pod.</span></div>
<div class="lz-step"><span class="lz-k">volume</span><span class="lz-t">Places it in the Pod</span><span class="lz-d">The token sits in a special volume; the kubelet renews it before expiry.</span></div>
<div class="lz-step"><span class="lz-k">program</span><span class="lz-t">Sends it with requests</span><span class="lz-d">Header <code>Authorization: Bearer …</code>. Re-read the file; do not keep the start-up copy forever.</span></div>
<div class="lz-step"><span class="lz-k">Pod deleted</span><span class="lz-t">Token stops working</span><span class="lz-d">It is bound to the Pod, so the cluster invalidates it with the Pod.</span></div>
</div>
<p>Before 1.24, each SA automatically received a permanent token stored in a Secret. Expiring tokens replaced that. A guide telling you to "take the token from the SA's Secret" is outdated. For a short-lived token to test by hand, use <code>kubectl create token</code>.</p>
<p>Most web applications (an Express API, nginx) <strong>never call the Kubernetes API</strong>. For them, turn mounting off with <code>automountServiceAccountToken: false</code>. The field exists on the SA and on the Pod; when both are set, <strong>the Pod wins</strong>. The simulation reads <code>app.yaml</code>:</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/04-token-trong-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/
pod      identity                                      token mounted
api      system:serviceaccount:labflow:labflow-api     no  (ServiceAccount says so)
cleaner  system:serviceaccount:labflow:job-cleaner     YES (Pod says so)
forgot   system:serviceaccount:labflow:default         YES (nobody said: default)</div>
<p><code>api</code> has no token, so someone who takes over that container has no card to call the API with. <code>cleaner</code> needs the API, so the Pod switches it back on. <code>forgot</code> said nothing and still carries the <code>default</code> card.</p>
<p>The token is a <strong>JWT</strong> (JSON Web Token, three base64 parts separated by dots). Whoever holds it can <em>read</em> it but cannot <em>edit</em> it, because it is signed. This program signs a sample token itself; it is not a token from any cluster:</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/05-doc-token.mjs</code></pre>
<div class="out">SAMPLE token signed on this machine — read WITHOUT any key:
sub       system:serviceaccount:labflow:job-cleaner
namespace labflow
pod       cleaner
lifetime  60 minutes
signature of the original token: true
signature after editing "sub":   false</div>
<div class="callout danger"><p><strong>A token is a key, not encryption.</strong> Whoever copies the <code>token</code> file can use that identity until the token stops being valid. Do not log it, paste it into an online JWT decoder, or commit it to Git.</p></div>

<h3>6. 401 and 403 are different errors</h3>
<p>Reading the code correctly saves an evening of debugging. This program starts a tiny Node server on <code>127.0.0.1:19910</code> playing the API server: first "who are you", then RBAC. Its tokens are made-up test strings.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/06-server-tu-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/
GET  labflow  (no token)      -&gt; 401 Unauthorized: I do not know who you are
GET  labflow  sample-api      -&gt; 403 Forbidden: system:serviceaccount:labflow:labflow-api cannot list jobs in labflow
GET  labflow  sample-cleaner  -&gt; 200 OK: allowed by RoleBinding/job-cleaner -&gt; Role/job-cleaner
POST labflow  sample-cleaner  -&gt; 403 Forbidden: system:serviceaccount:labflow:job-cleaner cannot create jobs in labflow
GET  default  sample-cleaner  -&gt; 403 Forbidden: system:serviceaccount:labflow:job-cleaner cannot list jobs in default</div>
<table><thead><tr><th>You see</th><th>Meaning</th><th>Check</th></tr></thead><tbody>
<tr><td>401 Unauthorized</td><td>The server does not know who you are</td><td>Missing, wrong or expired token/certificate; right context?</td></tr>
<tr><td>403 Forbidden</td><td>It knows you, but you may not</td><td>Read the message: it names user, verb, resource, API group, namespace. Inspect the RoleBinding</td></tr>
</tbody></table>

<h4>Reading a 403 message from a real cluster</h4>
<p>The simulation’s error is shorter than the Kubernetes one. The line below is <strong>the format of the message, not output that was run</strong>; the parts in <code>&lt; &gt;</code> are filled in by the cluster:</p>
<pre><code class="language-text">Error from server (Forbidden): &lt;resource&gt; is forbidden: User "&lt;who&gt;" cannot &lt;verb&gt; resource "&lt;type&gt;" in API group "&lt;group&gt;" in the namespace "&lt;ns&gt;"</code></pre>
<table><thead><tr><th>Part</th><th>Question it answers</th><th>Example: SA <code>job-cleaner</code> asks to list Secrets</th></tr></thead><tbody>
<tr><td><code>&lt;resource&gt;</code> (at the start)</td><td>What was touched? May include the group and the object name</td><td><code>secrets</code></td></tr>
<tr><td><code>User "&lt;who&gt;"</code></td><td><strong>Who</strong> is calling (people and SAs are both written as User)</td><td><code>system:serviceaccount:labflow:job-cleaner</code></td></tr>
<tr><td><code>cannot &lt;verb&gt;</code></td><td>Which <strong>verb</strong> was blocked</td><td><code>list</code></td></tr>
<tr><td><code>resource "&lt;type&gt;"</code></td><td>Which <strong>resource</strong>, including a subresource such as <code>pods/exec</code></td><td><code>secrets</code></td></tr>
<tr><td><code>API group "&lt;group&gt;"</code></td><td>What goes in <code>apiGroups</code>; an empty string is the core group</td><td><code>""</code></td></tr>
<tr><td><code>in the namespace "&lt;ns&gt;"</code></td><td>In which <strong>namespace</strong>. For cluster-level resources, or a command across all namespaces, the ending is <code>at the cluster scope</code></td><td><code>labflow</code></td></tr>
</tbody></table>
<p>The message tells you what is missing: a rule with that API group, resource and verb, plus a binding that gives it to that identity in that namespace. In the Secret example the block is <em>intended</em>, so add nothing.</p>
<p><strong>Where a real cluster differs:</strong> the simulation returns 401 when no token is sent. On a real cluster with anonymous access enabled, a request carrying nothing is treated as user <code>system:anonymous</code> and usually gets <strong>403</strong>; a wrong or expired token gets 401. A 403 mentioning <code>system:anonymous</code> means your program <em>forgot to send</em> its card.</p>

<h3>7. A one-minute "quick fix" that opens the whole cluster</h3>
<p><strong>Situation:</strong> 11 p.m. before the SWP391 demo, one of the team's programs gets 403. A teammate finds some YAML online and applies it. The error disappears. This is what they applied:</p>
<p><strong><code>chay/k8s-8-1-rbac/too-wide.yaml</code></strong> (for reading and simulation only)</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: quick-fix
rules:
  - apiGroups: ["*"]
    resources: ["*"]
    verbs: ["*"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: quick-fix-all-sa
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: system:serviceaccounts:labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: quick-fix</code></pre>
<p>The "audit" program asks the reverse question: for each dangerous action, <em>who</em> in the list can do it, before and after that file.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/03-ai-lam-duoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/

== rbac.yaml
get secrets:db labflow                   (nobody in this list)
list secrets kube-system                 (nobody in this list)
create pods labflow                      (nobody in this list)
create rolebindings labflow              (nobody in this list)
delete deployments:coredns kube-system   (nobody in this list)

== rbac.yaml + too-wide.yaml
get secrets:db labflow                   sa labflow-api, sa job-cleaner, sa default
list secrets kube-system                 sa labflow-api, sa job-cleaner, sa default
create pods labflow                      sa labflow-api, sa job-cleaner, sa default
create rolebindings labflow              sa labflow-api, sa job-cleaner, sa default
delete deployments:coredns kube-system   sa labflow-api, sa job-cleaner, sa default</div>
<p>To clear one program's 403, every SA in <code>labflow</code> (including <code>default</code>) can now read <code>kube-system</code> Secrets and delete CoreDNS (the cluster's name resolution service). A hole in the web API is now a path to the whole cluster.</p>
<p>A machine can stop this at the pull request. The scanner below was written for this lesson and looks for a few signs that the <em>RBAC good practices</em> page warns about:</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/07-quet-rui-ro.mjs</code></pre>
<div class="out">Static check written for this lesson (not a Kubernetes tool).
rbac.yaml     Role/job-cleaner                      ok
rbac.yaml     ClusterRole/pod-reader                ok
rbac.yaml     ClusterRole/node-reader               ok
rbac.yaml     Role/restart-api                      ok
too-wide.yaml ClusterRole/quick-fix                 wildcard · reads Secrets · creates workloads · runs commands in Pods · can raise its own rights
too-wide.yaml ClusterRoleBinding/quick-fix-all-sa   binds a whole system group: system:serviceaccounts:labflow</div>
<p>It only looks at rules one by one. It does not know who is bound, so "ok" does not mean safe.</p>

<h3>8. Rights stronger than they look</h3>
<table><thead><tr><th>Right</th><th>Why it is strong</th></tr></thead><tbody>
<tr><td><code>list</code>, <code>watch</code> on <code>secrets</code></td><td>The listing contains the Secret contents; <code>get</code> is not needed</td></tr>
<tr><td><code>create</code> Pods, Deployments, Jobs…</td><td>A new Pod can mount Secrets, ConfigMaps and volumes of the namespace and run as <em>any</em> SA there</td></tr>
<tr><td><code>create</code> on <code>pods/exec</code></td><td>Run commands in a container: read its environment, files and token</td></tr>
<tr><td><code>bind</code>, <code>escalate</code>, <code>impersonate</code></td><td>Get past escalation protection, or act as someone else</td></tr>
<tr><td><code>create</code> on <code>serviceaccounts/token</code></td><td>Issue tokens for existing SAs</td></tr>
<tr><td><code>get</code> on <code>nodes/proxy</code></td><td>Not "read-only": goes straight to the kubelet, bypassing audit logging and admission</td></tr>
<tr><td>Group <code>system:masters</code></td><td>Skips every RBAC check; removing RoleBindings does not take it back</td></tr>
</tbody></table>
<p>Kubernetes protects against self-escalation: you can only create a role, or bind one, containing rights <em>you already hold</em>, unless you were granted <code>escalate</code> or <code>bind</code>.</p>
<p>The cluster also ships four ClusterRoles for people. Read before using:</p>
<table><thead><tr><th>ClusterRole</th><th>What it gives (summary)</th></tr></thead><tbody>
<tr><td><code>view</code></td><td>View most objects; <strong>not</strong> Secrets, Roles or RoleBindings</td></tr>
<tr><td><code>edit</code></td><td>Change application objects; <strong>can read Secrets</strong> and run Pods as any SA in the namespace</td></tr>
<tr><td><code>admin</code></td><td>Like edit, plus managing Roles and RoleBindings in the namespace</td></tr>
<tr><td><code>cluster-admin</code></td><td>Everything</td></tr>
</tbody></table>
<p>Granting <code>view</code> or <code>edit</code> through a <em>RoleBinding</em> keeps it inside one namespace. Add-ons with new resource types can merge rules into these roles (aggregation) using labels such as <code>rbac.authorization.k8s.io/aggregate-to-view: "true"</code>.</p>

<h3>9. The attacker's view: CVE-2018-1002105</h3>
<p>In December 2018 the Kubernetes project disclosed a flaw in how the API server proxied requests. Anyone allowed to open a connection <em>through</em> the API server to a backend (for example <code>exec</code> into a Pod) could keep sending arbitrary requests over it with the API server's own credentials. CVSS (severity scale) score: 9.8. Fixed in 1.10.11, 1.11.5, 1.12.3.</p>
<p><strong>Lesson:</strong> (1) RBAC holds only if the software enforcing it has no bug, so upgrade the cluster on a schedule; (2) <code>exec</code>, <code>attach</code> and <code>port-forward</code> open tunnels, so do not grant them widely; (3) do not expose the API server to the whole Internet without need.</p>
<p>The more common scenario needs no bug: a web application suffers command injection, the attacker reads the <code>token</code> file in the container, then asks the API server what that token may do. With no mounted token, or an SA with no rights, the path ends there.</p>

<h3>10. Try it step by step on your kind cluster</h3>
<p>The kubeconfig kind creates has admin rights, so you can <em>impersonate</em> others with <code>--as</code> (and <code>--as-group</code>) to test permissions.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-1-rbac/app.yaml
kubectl apply -f chay/k8s-8-1-rbac/rbac.yaml
SA=system:serviceaccount:labflow:job-cleaner

kubectl auth can-i list jobs.batch -n labflow --as=$SA
kubectl auth can-i get secrets -n labflow --as=$SA
kubectl auth can-i --list -n labflow --as=$SA
kubectl auth can-i get pods --subresource=log -n labflow --as=lan --as-group=labflow-interns
kubectl auth can-i patch deployments.apps/labflow-api -n labflow --as=minh --as-group=labflow-oncall

kubectl get jobs -n labflow --as=$SA
kubectl get secrets -n labflow --as=$SA</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> if the first apply reports a missing <code>default</code> ServiceAccount (the namespace was just created), run it again. The first two <code>can-i</code> commands answer <code>yes</code> then <code>no</code>. <code>--list</code> prints a table in which <code>jobs.batch</code> has get, list, delete (plus a few default discovery rights). The next two <code>can-i</code> commands answer <code>yes</code>. <code>get jobs</code> works (there may be no Jobs); <code>get secrets</code> fails with <code>Forbidden</code> naming the SA. <strong>Done when:</strong> you can point at who, verb, resource and namespace in the error message (compare with the table in section 6).</p></div>
<p>Now look at the token inside the Pods and try the on-call role:</p>
<pre><code class="language-bash">kubectl wait -n labflow --for=condition=Ready pod/api pod/cleaner pod/forgot --timeout=90s
kubectl exec -n labflow cleaner -- ls /var/run/secrets/kubernetes.io/serviceaccount
kubectl exec -n labflow forgot -- ls /var/run/secrets/kubernetes.io/serviceaccount
kubectl exec -n labflow api -- ls /var/run/secrets/kubernetes.io/serviceaccount

TOKEN=$(kubectl create token job-cleaner -n labflow --duration=10m)
node -e "console.log(Buffer.from(process.argv[1].split('.')[1],'base64url').toString())" "$TOKEN"

kubectl create deployment labflow-api --image=nginx:1.27 -n labflow
kubectl rollout restart deployment/labflow-api -n labflow --as=minh --as-group=labflow-oncall
kubectl delete deployment labflow-api -n labflow --as=minh --as-group=labflow-oncall</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>cleaner</code> and <code>forgot</code> list <code>ca.crt</code>, <code>namespace</code>, <code>token</code>; Pod <code>api</code> reports that the directory does not exist. The decoded JSON has <code>sub</code> equal to the SA's full name and the two times <code>iat</code>, <code>exp</code>. <code>rollout restart</code> succeeds; <code>delete</code> is <code>Forbidden</code>. <strong>Done when:</strong> exactly one of the three Pods has no token, and on-call can restart but not delete.</p></div>
<h4>Create a Role, ClusterRole or ClusterRoleBinding quickly</h4>
<p>In the CKA/CKAD exams and at work, generating YAML with a command is faster than typing it. <code>--dry-run=client -o yaml</code> only prints the object and <em>creates nothing</em> on the cluster. <code>create role</code> and <code>create clusterrole</code> still need to reach a cluster to look up resource types.</p>
<pre><code class="language-bash"><span class="tok-comment"># Role: one namespace; jobs.batch = resource jobs in API group batch</span>
kubectl create role job-cleaner --verb=get,list,delete --resource=jobs.batch -n labflow --dry-run=client -o yaml
<span class="tok-comment"># ClusterRole: no -n</span>
kubectl create clusterrole node-reader --verb=get,list --resource=nodes --dry-run=client -o yaml
<span class="tok-comment"># ClusterRoleBinding: gives the ClusterRole to a group across the whole cluster</span>
kubectl create clusterrolebinding oncall-read-nodes --clusterrole=node-reader --group=labflow-oncall --dry-run=client -o yaml</code></pre>
<p>To keep the result, add <code>&gt; file-name.yaml</code>, read it, then commit it to Git. To restrict by name, add <code>--resource-name=labflow-api</code>. A RoleBinding is created with <code>kubectl create rolebinding</code>, as in section 3.</p>
<div class="callout warn"><p><strong>Not run in this lesson against a cluster — you should see:</strong> three YAML documents whose <code>kind</code> is <code>Role</code>, <code>ClusterRole</code> and <code>ClusterRoleBinding</code>. <strong>Done when:</strong> their <code>rules</code>, or <code>roleRef</code> and <code>subjects</code>, match the objects of the same name in <code>rbac.yaml</code>.</p></div>
<h4>Answering "who can do this?"</h4>
<p><code>kubectl</code> has <strong>no built-in "who-can" command</strong>. <code>auth can-i</code> answers only for an identity you already know. To find the identities, list the bindings and trace each one to its role:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List the bindings</span><span class="lz-d">The ROLE column is the referenced role; USERS, GROUPS, SERVICEACCOUNTS are the recipients.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Open the referenced role</span><span class="lz-d">describe role or clusterrole: does it hold the verb and resource you are reviewing?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Note recipients and scope</span><span class="lz-d">RoleBinding: its namespace only. ClusterRoleBinding: the whole cluster.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Confirm</span><span class="lz-d">auth can-i with --as (and --as-group).</span></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># every binding in every namespace, with role and recipients</span>
kubectl get rolebindings,clusterrolebindings -A -o wide
<span class="tok-comment"># see whom one binding names, then what its role allows (swap in the names you are reviewing)</span>
kubectl describe rolebinding oncall-restart-api -n labflow
kubectl describe role restart-api -n labflow
kubectl describe clusterrole cluster-admin</code></pre>
<p>Example, "who can patch Deployment <code>labflow-api</code>?": step 1 shows binding <code>oncall-restart-api</code> pointing at <code>Role/restart-api</code> for group <code>labflow-oncall</code>; step 2 shows that role has <code>patch</code> on <code>deployments.apps</code> named <code>labflow-api</code>. So that group can. <strong>Do not stop at the first hit:</strong> other roles, especially ones with <code>*</code> such as <code>cluster-admin</code>, may allow it too.</p>
<p>To review who holds <code>cluster-admin</code>: in the step 1 table, find every row whose ROLE column is <code>ClusterRole/cluster-admin</code>, RoleBindings included (the rights then cover only that namespace). Limits of this method: a binding records only a <em>group name</em>, so group membership comes from the login system; rights granted outside RBAC (such as a cloud provider’s IAM) do not show here.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the list includes <code>oncall-restart-api</code> and a ClusterRoleBinding pointing at <code>ClusterRole/cluster-admin</code> for group <code>system:masters</code> (there may be other rows). <code>describe clusterrole cluster-admin</code> shows <code>*</code>. <strong>Done when:</strong> you can say who can patch <code>labflow-api</code>, and through which binding and role.</p></div>
<p>Clean up. Deleting the namespace does <em>not</em> delete ClusterRoles and ClusterRoleBindings, so delete with the files:</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-8-1-rbac/rbac.yaml
kubectl delete -f chay/k8s-8-1-rbac/app.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each object reported as deleted (removing the namespace may take a while). <strong>Done when:</strong> <code>kubectl get clusterrole pod-reader node-reader</code> reports not found.</p></div>

<h3>11. Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl / Pod</span><span class="lz-v">The asker, carrying a certificate or token.</span></div>
<div class="lz-layer"><span class="lz-k">API server ← this lesson</span><span class="lz-v">Authenticates, runs RBAC for <em>every</em> request, then admission (for requests that change something).</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Stores ServiceAccounts, Roles, bindings. Whoever reads etcd directly is outside RBAC.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Requests Pod tokens and renews them.</span></div>
<div class="lz-layer"><span class="lz-k">controllers, scheduler, CoreDNS</span><span class="lz-v">Also "users" of the API server, each with its own identity and rights.</span></div>
</div>
<p>RBAC does not block traffic between Pods. A Pod with no API rights can still connect straight to PostgreSQL over the network. That is the job of <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy, lesson 8.2</a>.</p>

<h3>How companies do it</h3>
<ul>
<li>RBAC is YAML in Git, changed through pull requests and reviewed by the platform or security team. No manual <code>kubectl edit</code> on production.</li>
<li>Rights are bound to <em>groups</em> from the company login system; an intern gains rights by joining a group and loses them by leaving.</li>
<li>Developers usually have read-only production access: Pods, logs, events. Urgent changes go through a recorded temporary-access process.</li>
<li>One ServiceAccount per application; nothing bound to <code>default</code>; tokens off when unused.</li>
<li>Periodic review: who holds <code>cluster-admin</code>, which bindings name people who left, which roles contain <code>*</code> (section 10 shows how to trace bindings to roles). When installing someone else's Helm chart, read the RBAC it creates (seen in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a>).</li>
</ul>
<p><strong>On your first internship day</strong> you type <code>kubectl get secrets</code> and get <code>Forbidden</code>. Your machine is not broken. Run <code>kubectl auth can-i --list -n NAME</code> to see what you have, then ask for exactly what is missing: "please give me <code>get</code>, <code>list</code> on <code>pods/log</code> in staging", not "make me admin".</p>

<h3>cuongthai.com, and when you do not need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS, so it has no Kubernetes RBAC. There, whoever can run Docker commands on the machine has almost every right on it. The barriers are: few people can get in, a separate key per job, production keys kept away from dev machines. The incident of 10/10/2026 (tests run on a personal machine with the real R2 key, test junk landing in the production bucket) is a least-privilege lesson <em>outside</em> a cluster: Kubernetes RBAC would not have stopped it either, because the R2 key belongs to another service.</p>
<p>One person, one VPS: you do not need Kubernetes just for permissions. RBAC pays off when many people, teams and programs share a cluster. It also does not prevent <em>duplicates</em>: two sufficiently privileged people can still deploy on top of each other.</p>

<h3>Interviewers will ask</h3>
<p><strong>Intern/fresher: "How does a Role differ from a ClusterRole?"</strong><br>Sample: a Role lives in a namespace; a ClusterRole lives in none and may cover cluster-scoped resources. The binding decides the real scope. <em>Follow-up:</em> "A RoleBinding to a ClusterRole grants rights where?" — only in the RoleBinding's namespace. <em>Common mistake:</em> "it says Cluster, so it is cluster-wide".</p>
<p><strong>Fresher: "Which identity does a Pod use to call the API server?"</strong><br>Sample: the Pod's ServiceAccount (<code>default</code> if unset), through an expiring token mounted by the kubelet. <em>Follow-up:</em> "Why disable automount?" — if the app never calls the API, the token is only something to steal. <em>Common mistake:</em> "the token is a permanent Secret created for every SA".</p>
<p><strong>1–2 years: "An app gets 403 listing Pods. What do you do?"</strong><br>Sample: read SA, verb and namespace from the message; reproduce with <code>kubectl auth can-i … --as</code>; check the RoleBinding (namespace, subject name and namespace, roleRef); add the one missing rule through Git. <em>Follow-up:</em> "Why does a misspelt SA in subjects still apply successfully?" — a binding does not check that subjects exist. <em>Common mistake:</em> binding <code>cluster-admin</code> to make the error go away.</p>
<p><strong>3+ years: "Someone may only create Deployments in a namespace. Can they read Secrets?"</strong><br>Sample: there is a path — a Pod template that mounts the Secret or runs as a stronger SA. Mitigate with separate namespaces, no powerful SA next to them, and admission checks. <em>Follow-up:</em> "Can RBAC block just the Secret mount?" — no, RBAC does not read object contents. <em>Common mistake:</em> "no <code>get secrets</code> means safe".</p>

<h3>Full code</h3>
<p><strong><code>chay/k8s-8-1-rbac/lib.mjs</code></strong> (shared RBAC evaluator)</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const DIR = fileURLToPath(new URL('.', import.meta.url));
export const load = (...files) =&gt; files.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(DIR + f, 'utf8'))).filter(Boolean);
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/';

// Identity of a ServiceAccount: one user name plus the groups Kubernetes adds by itself.
export const sa = (ns, name) =&gt; ({
  user: &#96;system:serviceaccount:&#36;{ns}:&#36;{name}&#96;,
  groups: ['system:serviceaccounts', &#96;system:serviceaccounts:&#36;{ns}&#96;, 'system:authenticated'],
});
export const human = (user, ...groups) =&gt; ({ user, groups: [...groups, 'system:authenticated'] });

const subjectMatches = (s, who) =&gt;
  s.kind === 'Group' ? who.groups.includes(s.name)
    : s.kind === 'User' ? who.user === s.name
      : who.user === &#96;system:serviceaccount:&#36;{s.namespace}:&#36;{s.name}&#96;;

const has = (list, value) =&gt; list.includes('*') || list.includes(value);

const ruleMatches = (rule, req) =&gt; {
  const resource = req.sub ? &#96;&#36;{req.resource}/&#36;{req.sub}&#96; : req.resource;
  if (!has(rule.verbs, req.verb)) return false;
  if (!has(rule.apiGroups ?? [], req.group)) return false;
  if (!has(rule.resources ?? [], resource)) return false;
  // resourceNames: an empty list means "every name".
  return !rule.resourceNames?.length || rule.resourceNames.includes(req.name);
};

// RBAC is additive: look for ONE rule that allows. Nothing found = denied.
export function can(objects, who, req) {
  for (const b of objects) {
    const cluster = b.kind === 'ClusterRoleBinding';
    if (!cluster &amp;&amp; b.kind !== 'RoleBinding') continue;
    // A RoleBinding only counts inside its own namespace.
    if (!cluster &amp;&amp; b.metadata.namespace !== req.ns) continue;
    if (!(b.subjects ?? []).some((s) =&gt; subjectMatches(s, who))) continue;
    const role = objects.find((r) =&gt; r.kind === b.roleRef.kind &amp;&amp; r.metadata.name === b.roleRef.name
      &amp;&amp; (r.kind === 'ClusterRole' || r.metadata.namespace === b.metadata.namespace));
    if (role?.rules?.some((rule) =&gt; ruleMatches(rule, req))) {
      return { ok: true, why: &#96;&#36;{b.kind}/&#36;{b.metadata.name} -&gt; &#36;{role.kind}/&#36;{role.metadata.name}&#96; };
    }
  }
  return { ok: false, why: 'no rule allows it' };
}

// "get pods/log labflow" -&gt; request object
const GROUPS = { jobs: 'batch', cronjobs: 'batch', deployments: 'apps', roles: 'rbac.authorization.k8s.io', rolebindings: 'rbac.authorization.k8s.io' };
export function request(text) {
  const [verb, target, ns] = text.split(' ');
  const [path, name] = target.split(':');
  const [resource, sub] = path.split('/');
  return { verb, resource, sub, name, ns: ns === '-' ? undefined : ns, group: GROUPS[resource] ?? '' };
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — manifests generated by the REAL kubectl (client only), then every YAML file of the lesson is parsed.
// "kubectl create role" is not here: it asks the server which resources exist, and this machine has no cluster.
import { execFileSync } from 'node:child_process';
import { load } from './lib.mjs';

const kubectl = (...a) =&gt; execFileSync('kubectl', [...a, '--dry-run=client', '-o', 'yaml'], {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
});
const show = (...a) =&gt; {
  console.log(&#96;$ kubectl &#36;{a.join(' ')} --dry-run=client -o yaml&#96;);
  console.log(kubectl(...a).trimEnd());
};
show('create', 'serviceaccount', 'job-cleaner', '-n', 'labflow');
show('create', 'rolebinding', 'job-cleaner', '--role=job-cleaner', '--serviceaccount=labflow:job-cleaner', '-n', 'labflow');

console.log('');
for (const f of ['app.yaml', 'rbac.yaml', 'too-wide.yaml']) {
  console.log(&#96;&#36;{f}: &#36;{load(f).map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;).join(', ')}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/02-danh-gia.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — the RBAC question, one request at a time: who + verb + resource + namespace.
import { load, can, request, sa, human, HEADER } from './lib.mjs';

const objects = load('rbac.yaml');
const people = {
  'job-cleaner': sa('labflow', 'job-cleaner'),
  'labflow-api': sa('labflow', 'labflow-api'),
  'intern lan': human('lan', 'labflow-interns'),
  'oncall minh': human('minh', 'labflow-oncall'),
};
const cases = [
  ['job-cleaner', 'list jobs labflow'],
  ['job-cleaner', 'delete jobs:backup-1 labflow'],
  ['job-cleaner', 'create jobs labflow'],
  ['job-cleaner', 'list jobs kube-system'],
  ['labflow-api', 'list jobs labflow'],
  ['intern lan', 'list pods labflow'],
  ['intern lan', 'get pods/log:api labflow'],
  ['intern lan', 'create pods/exec:api labflow'],
  ['intern lan', 'list pods default'],
  ['intern lan', 'get secrets:db labflow'],
  ['oncall minh', 'list nodes -'],
  ['oncall minh', 'patch deployments:labflow-api labflow'],
  ['oncall minh', 'patch deployments:labflow-web labflow'],
  ['oncall minh', 'list deployments labflow'],
  ['oncall minh', 'delete deployments:labflow-api labflow'],
];
console.log(HEADER);
for (const [name, text] of cases) {
  const r = can(objects, people[name], request(text));
  console.log(&#96;&#36;{r.ok ? 'YES' : 'no '}  &#36;{name.padEnd(12)} &#36;{text.padEnd(40)} &#36;{r.ok ? r.why : ''}&#96;.trimEnd());
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/03-ai-lam-duoc.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — audit: "who can do this?" before and after one hurried ClusterRoleBinding.
import { load, can, request, sa, human, HEADER } from './lib.mjs';

const people = {
  'sa labflow-api': sa('labflow', 'labflow-api'),
  'sa job-cleaner': sa('labflow', 'job-cleaner'),
  'sa default': sa('labflow', 'default'),
  'intern lan': human('lan', 'labflow-interns'),
  'oncall minh': human('minh', 'labflow-oncall'),
};
const dangerous = [
  'get secrets:db labflow',
  'list secrets kube-system',
  'create pods labflow',
  'create rolebindings labflow',
  'delete deployments:coredns kube-system',
];
const table = (title, objects) =&gt; {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  for (const text of dangerous) {
    const who = Object.keys(people).filter((n) =&gt; can(objects, people[n], request(text)).ok);
    console.log(&#96;&#36;{text.padEnd(40)} &#36;{who.join(', ') || '(nobody in this list)'}&#96;);
  }
};
console.log(HEADER);
table('rbac.yaml', load('rbac.yaml'));
table('rbac.yaml + too-wide.yaml', load('rbac.yaml', 'too-wide.yaml'));</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/04-token-trong-pod.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — which Pod gets an API token mounted, and under which identity.
import { load, HEADER } from './lib.mjs';

const objects = load('app.yaml');
console.log(HEADER.replace('reference/access-authn-authz/rbac/', 'tasks/configure-pod-container/configure-service-account/'));
console.log(&#96;&#36;{'pod'.padEnd(9)}&#36;{'identity'.padEnd(46)}token mounted&#96;);
for (const pod of objects.filter((o) =&gt; o.kind === 'Pod')) {
  const ns = pod.metadata.namespace;
  const name = pod.spec.serviceAccountName ?? 'default';
  const account = objects.find((o) =&gt; o.kind === 'ServiceAccount' &amp;&amp; o.metadata.name === name);
  // Order: the Pod field wins over the ServiceAccount field; both missing = mounted.
  const fromPod = pod.spec.automountServiceAccountToken;
  const fromSa = account?.automountServiceAccountToken;
  const mounted = fromPod ?? fromSa ?? true;
  const source = fromPod !== undefined ? 'Pod says so' : fromSa !== undefined ? 'ServiceAccount says so' : 'nobody said: default';
  console.log(&#96;&#36;{pod.metadata.name.padEnd(9)}&#36;{&#96;system:serviceaccount:&#36;{ns}:&#36;{name}&#96;.padEnd(46)}&#36;{mounted ? 'YES' : 'no '} (&#36;{source})&#96;);
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/05-doc-token.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — a ServiceAccount token is a JWT: anyone holding it can READ it. A SAMPLE token signed here, not a real cluster token.
import { generateKeyPairSync, sign, verify } from 'node:crypto';

const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const iat = Math.floor(Date.parse('2026-12-09T08:00:00Z') / 1000);
const claims = {
  aud: ['https://kubernetes.default.svc.cluster.local'],
  exp: iat + 3600,
  iat,
  iss: 'https://kubernetes.default.svc.cluster.local',
  'kubernetes.io': { namespace: 'labflow', pod: { name: 'cleaner' }, serviceaccount: { name: 'job-cleaner' } },
  sub: 'system:serviceaccount:labflow:job-cleaner',
};
const head = &#96;&#36;{b64({ alg: 'RS256', typ: 'JWT' })}.&#36;{b64(claims)}&#96;;
const token = &#96;&#36;{head}.&#36;{sign('sha256', Buffer.from(head), privateKey).toString('base64url')}&#96;;

const [h, p, s] = token.split('.');
const read = JSON.parse(Buffer.from(p, 'base64url'));
console.log('SAMPLE token signed on this machine — read WITHOUT any key:');
console.log('sub      ', read.sub);
console.log('namespace', read['kubernetes.io'].namespace);
console.log('pod      ', read['kubernetes.io'].pod.name);
console.log('lifetime ', (read.exp - read.iat) / 60, 'minutes');

const check = (payload) =&gt; verify('sha256', Buffer.from(&#96;&#36;{h}.&#36;{payload}&#96;), publicKey, Buffer.from(s, 'base64url'));
console.log('signature of the original token:', check(p));
const forged = b64({ ...read, sub: 'system:serviceaccount:kube-system:admin' });
console.log('signature after editing "sub":  ', check(forged));</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/06-server-tu-kiem.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — a tiny fake "API server" on 127.0.0.1: no token = 401, valid identity without permission = 403, allowed = 200.
// Only the order "who are you?" then "may you?" is real; tokens here are made-up strings.
import http from 'node:http';
import { load, can, sa } from './lib.mjs';

const objects = load('rbac.yaml');
const tokens = new Map([
  ['sample-cleaner', sa('labflow', 'job-cleaner')],
  ['sample-api', sa('labflow', 'labflow-api')],
]);
const server = http.createServer((req, res) =&gt; {
  const reply = (code, message) =&gt; { res.writeHead(code); res.end(message); };
  const who = tokens.get((req.headers.authorization ?? '').replace('Bearer ', ''));
  if (!who) return reply(401, 'Unauthorized: I do not know who you are');
  const m = req.url.match(/^&#92;/apis&#92;/batch&#92;/v1&#92;/namespaces&#92;/([^/]+)&#92;/jobs$/);
  if (!m) return reply(404, 'Not found');
  const verb = req.method === 'GET' ? 'list' : 'create';
  const r = can(objects, who, { verb, group: 'batch', resource: 'jobs', ns: m[1] });
  if (!r.ok) return reply(403, &#96;Forbidden: &#36;{who.user} cannot &#36;{verb} jobs in &#36;{m[1]}&#96;);
  return reply(200, &#96;OK: allowed by &#36;{r.why}&#96;);
});
const guard = setTimeout(() =&gt; process.exit(1), 10_000);
await new Promise((resolve) =&gt; server.listen(19910, '127.0.0.1', resolve));
try {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/');
  for (const [method, token, ns] of [['GET', '', 'labflow'], ['GET', 'sample-api', 'labflow'], ['GET', 'sample-cleaner', 'labflow'], ['POST', 'sample-cleaner', 'labflow'], ['GET', 'sample-cleaner', 'default']]) {
    const res = await fetch(&#96;http://127.0.0.1:19910/apis/batch/v1/namespaces/&#36;{ns}/jobs&#96;, { method, headers: token ? { authorization: &#96;Bearer &#36;{token}&#96; } : {} });
    console.log(&#96;&#36;{method.padEnd(5)}&#36;{ns.padEnd(9)}&#36;{(token || '(no token)').padEnd(16)}-&gt; &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  server.close();
  server.closeAllConnections();
  clearTimeout(guard);
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/07-quet-rui-ro.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — a small reviewer for pull requests: flag risky RBAC rules. The list follows "RBAC good practices".
import { load } from './lib.mjs';

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['rbac.yaml', 'too-wide.yaml'];
const any = (list = [], ...values) =&gt; list.includes('*') || values.some((v) =&gt; list.includes(v));
const checks = [
  ['wildcard', (r) =&gt; [r.apiGroups, r.resources, r.verbs].some((l) =&gt; l?.includes('*'))],
  ['reads Secrets', (r) =&gt; any(r.resources, 'secrets') &amp;&amp; any(r.verbs, 'get', 'list', 'watch')],
  ['creates workloads', (r) =&gt; any(r.resources, 'pods', 'deployments', 'jobs', 'cronjobs') &amp;&amp; any(r.verbs, 'create')],
  ['runs commands in Pods', (r) =&gt; any(r.resources, 'pods/exec') &amp;&amp; any(r.verbs, 'create', 'get')],
  ['can raise its own rights', (r) =&gt; any(r.verbs, 'escalate', 'bind', 'impersonate')],
];
console.log('Static check written for this lesson (not a Kubernetes tool).');
for (const file of files) {
  for (const o of load(file)) {
    if (o.kind === 'Role' || o.kind === 'ClusterRole') {
      const found = checks.filter(([, test]) =&gt; o.rules.some(test)).map(([label]) =&gt; label);
      console.log(&#96;&#36;{file.padEnd(14)}&#36;{&#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;.padEnd(38)}&#36;{found.join(' · ') || 'ok'}&#96;);
    }
    if (o.kind.endsWith('Binding')) {
      for (const s of o.subjects.filter((x) =&gt; x.name.startsWith('system:'))) {
        console.log(&#96;&#36;{file.padEnd(14)}&#36;{&#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;.padEnd(38)}binds a whole system group: &#36;{s.name}&#96;);
      }
    }
  }
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>rbac.yaml</code>, on binding <code>interns-read-pods</code> change <code>kind: RoleBinding</code> to <code>kind: ClusterRoleBinding</code> and delete its <code>namespace: labflow</code> line. Run <code>02-danh-gia.mjs</code> and read the <code>list pods default</code> line. Revert.</li>
<li>Add <code>"list"</code> to the <code>verbs</code> of Role <code>restart-api</code>. Run again: does the <code>list deployments</code> line change? Why? Revert.</li>
<li>In <code>app.yaml</code> add <code>automountServiceAccountToken: false</code> to the <code>spec</code> of Pod <code>forgot</code> and run <code>04-token-trong-pod.mjs</code>. Revert.</li>
<li>Add <code>"create"</code> to Role <code>job-cleaner</code> and run <code>07-quet-rui-ro.mjs</code> and <code>02-danh-gia.mjs</code>. Revert.</li>
<li>If you have a cluster: do section 10. Then write a three-column table for your project: who (group or SA), may do what, in which namespace.</li>
</ol><p><strong>Done when:</strong> in step 1 the <code>list pods default</code> line becomes <code>YES</code>; step 2 stays <code>no</code> because of <code>resourceNames</code>; step 3 the <code>forgot</code> line becomes <code>no (Pod says so)</code>; step 4 <code>Role/job-cleaner</code> shows <code>creates workloads</code> and <code>create jobs labflow</code> becomes <code>YES</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Authentication</span><span class="v">Establishing who the caller is.</span></div>
<div class="kv"><span class="k">Authorization</span><span class="v">Deciding whether that identity may do this.</span></div>
<div class="kv"><span class="k">ServiceAccount</span><span class="v">An identity for programs, inside a namespace.</span></div>
<div class="kv"><span class="k">Role / ClusterRole</span><span class="v">A list of allow rules.</span></div>
<div class="kv"><span class="k">RoleBinding / ClusterRoleBinding</span><span class="v">Gives a role to a user, group or SA.</span></div>
<div class="kv"><span class="k">Subresource</span><span class="v">A sub-part such as <code>pods/log</code>, granted separately.</span></div>
<div class="kv"><span class="k">Token</span><span class="v">Proof of identity usable by whoever holds it.</span></div>
<div class="kv"><span class="k">Least privilege</span><span class="v">Grant only what the job needs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>For every request the API server asks "who" (401) and then "may you" (403).</li>
<li>RBAC only adds rights; there is no deny rule, and no match means denied.</li>
<li>The binding sets the scope: a RoleBinding to a ClusterRole stays in one namespace.</li>
<li>One ServiceAccount per application; no API calls means no mounted token.</li>
<li>Creating workloads, listing Secrets, exec, bind, escalate and impersonate are strong rights.</li>
<li>Test both the allowed and the blocked actions with <code>kubectl auth can-i</code>.</li>
</ul>
<p>To go further into permission auditing, the course <a href="/courses/cloud-container-security">Cloud, Container and Kubernetes Security</a> will cover it in depth in its advanced RBAC lesson.</p>

<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Using RBAC Authorization</span><span class="lc-sub">The four objects, resourceNames, default roles, escalation protection.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — RBAC good practices</span><span class="lc-sub">Rights that are stronger than they look.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/service-accounts/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Service Accounts</span><span class="lc-sub">What a ServiceAccount is and how tokens are issued.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Configure Service Accounts for Pods</span><span class="lc-sub">Disabling automount, assigning an SA, audience-bound tokens.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/controlling-access/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Controlling Access to the API</span><span class="lc-sub">The order of authentication, authorization and admission.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">kubernetes#71411 — CVE-2018-1002105</span><span class="lc-sub">The original disclosure: impact and fixed versions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · RBAC và service account</span>
<h2>Trong cụm, ai không được ghi tên cho một việc thì không làm được việc đó</h2>
<p class="lead">Người và chương trình nào được đọc Secret, xoá Deployment, chạy lệnh trong Pod? Học xong, bạn viết được Role và RoleBinding đúng mức cần, cấp danh tính riêng cho ứng dụng, và trả lời “ai làm được việc này?” bằng lệnh chứ không bằng phỏng đoán.</p>
<p>Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code> và <code>kubectl</code>. Các chương trình mục 3–8 chạy <em>không cần cụm</em>; chạy chúng từ thư mục chứa <code>chay/</code>. Mục 10 cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1). Bản kubectl này đã hết hỗ trợ; máy bạn hãy dùng bản còn hỗ trợ.</p>
<div class="callout warn"><p><strong>Chép các tệp trước khi chạy.</strong> Ba tệp YAML nằm ở mục 2, 3 và 7; <code>lib.mjs</code> và các chương trình nằm ở mục “Mã đầy đủ” gần cuối bài. Đặt tất cả vào <code>chay/k8s-8-1-rbac/</code>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">Cloud AWS 1.3 — Quyền tối thiểu trong thực tế</a>: quyền tối thiểu là chỉ cấp đúng việc công việc cần, trên đúng tài nguyên nó chạm tới, vì quyền thừa quyết định thiệt hại khi một chìa khoá bị lộ. Bài này không giảng lại phương pháp đó. Bài này dạy cách <em>Kubernetes</em> ghi quyền, kiểm quyền và phát danh tính.</p></div>
<p>Bạn đã gặp thoáng qua ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a> (ai đọc được Secret) và <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">bài 7.3</a> (quyền hẹp cho CI). Giờ ta học trọn bộ. Còn <em>RBAC trong mã ứng dụng</em> (người dùng web nào được bấm nút nào) là chuyện khác, ở <a href="/courses/authentication/learn?lessonSlug=auth-9-2-rbac">Authentication 9.2</a>.</p>

<h3>1. Mỗi lệnh đều bị hỏi hai câu</h3>
<p><strong>API server</strong> (máy chủ API, cửa duy nhất để đọc và sửa cụm) nhận mọi lệnh: của bạn, của CI, của chương trình trong Pod. Với mỗi yêu cầu nó hỏi lần lượt:</p>
<ul>
<li><strong>Authentication</strong> (xác thực): bạn là ai? Không trả lời được thì nhận <code>401 Unauthorized</code>.</li>
<li><strong>Authorization</strong> (phân quyền): người đó có được làm việc này không? Không thì nhận <code>403 Forbidden</code>.</li>
</ul>
<p><strong>RBAC</strong> (Role-Based Access Control, phân quyền theo vai) là cách trả lời câu thứ hai mà hầu hết cụm dùng, kể cả cụm kind.</p>
<p><strong>Liên tưởng:</strong> toà nhà dùng thẻ từ. Bảo vệ nhìn mặt xem bạn là ai (xác thực). Sau đó đầu đọc ở từng cửa xem thẻ có mở được cửa này không (phân quyền). Thẻ mới phát ra chưa mở được gì.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực</span><span class="lz-d">Chứng chỉ, token. Ra được tên người dùng và các nhóm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân quyền (RBAC)</span><span class="lz-d">Có luật nào cho phép động từ này trên tài nguyên này không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Admission (kiểm soát nhận)</span><span class="lz-d">Xét nội dung đối tượng, có thể sửa hoặc từ chối. Học ở bài 8.3 và 8.4.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi vào etcd</span><span class="lz-d">Kho trạng thái của cụm. Từ đây controller mới thấy.</span></div>
</div>
<p><strong>Không phải yêu cầu nào cũng đi hết bốn bước.</strong> Bước 3–4 chỉ áp cho yêu cầu thay đổi (<code>create</code>, <code>update</code>, <code>patch</code>, <code>delete</code>; admission còn xét một số yêu cầu CONNECT như <code>exec</code>, nhưng <code>exec</code> không ghi đối tượng nào vào etcd). Yêu cầu đọc (<code>get</code>, <code>list</code>, <code>watch</code>) qua xác thực và phân quyền rồi trả dữ liệu: không qua admission, không ghi gì. Ví dụ: <code>kubectl get pods</code> dừng sau bước 2; <code>kubectl delete pod api</code> đi tiếp qua admission rồi mới đổi dữ liệu trong etcd.</p>
<p>RBAC chỉ nhìn <em>ai, làm gì, trên loại nào, tên gì, ở đâu</em>. Nó không đọc nội dung YAML bạn gửi. “Được tạo Pod” không phân biệt Pod hiền và Pod đòi quyền root; việc đó thuộc bước 3.</p>

<h3>2. “Ai”: người, nhóm và ServiceAccount</h3>
<p>Kubernetes <strong>không có đối tượng User</strong>. Bạn không <code>kubectl create user</code> được. Con người được xác thực từ bên ngoài: chứng chỉ do cụm ký (trường CN là tên, trường O là nhóm), hoặc đăng nhập qua <strong>OIDC</strong> (chuẩn đăng nhập một lần, giống nút “đăng nhập bằng tài khoản công ty”). RBAC chỉ nhận về hai thứ: một tên và danh sách nhóm.</p>
<p><strong>ServiceAccount</strong> (tài khoản dịch vụ, viết tắt SA) thì ngược lại: nó là đối tượng thật trong cụm, thuộc một namespace, dành cho <em>chương trình</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">User (người dùng)</span><span class="lz-v">Một tên do hệ xác thực đưa ra, vd <code>lan</code>. Không có trong etcd dưới dạng đối tượng.</span></div>
<div class="lz-layer"><span class="lz-k">Group (nhóm)</span><span class="lz-v">Nhãn đi kèm danh tính, vd <code>labflow-interns</code>. Gắn quyền cho nhóm để khỏi sửa RBAC mỗi khi có người mới.</span></div>
<div class="lz-layer"><span class="lz-k">ServiceAccount</span><span class="lz-v">Tên đầy đủ <code>system:serviceaccount:NAMESPACE:TÊN</code>. Tự thuộc các nhóm <code>system:serviceaccounts</code> và <code>system:serviceaccounts:NAMESPACE</code>.</span></div>
</div>
<p>Mỗi namespace có sẵn một SA tên <code>default</code>. Pod không khai <code>serviceAccountName</code> thì dùng nó. Mặc định SA này gần như không có quyền gì ngoài việc hỏi API server có những loại tài nguyên nào. Nguy hiểm đến từ lúc ai đó gắn thêm quyền cho <code>default</code>: mọi Pod “quên khai” đều được hưởng.</p>
<p>Tệp ứng dụng của bài có hai SA và ba Pod. Pod <code>forgot</code> cố tình không khai gì:</p>
<p><strong><code>chay/k8s-8-1-rbac/app.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: job-cleaner
  namespace: labflow
automountServiceAccountToken: false
---
apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: labflow
spec:
  serviceAccountName: labflow-api
  containers:
    - name: web
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: cleaner
  namespace: labflow
spec:
  serviceAccountName: job-cleaner
  automountServiceAccountToken: true
  containers:
    - name: shell
      image: busybox:1.36
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: forgot
  namespace: labflow
spec:
  containers:
    - name: web
      image: nginx:1.27</code></pre>

<h3>3. “Làm gì”: Role là danh sách việc được phép</h3>
<p><strong>Role</strong> (vai) là một danh sách luật. Mỗi luật ghép ba cột:</p>
<div class="kv-grid">
<div class="kv"><span class="k">apiGroups (nhóm API)</span><span class="v">Họ của tài nguyên. <code>""</code> là nhóm lõi (pods, secrets, services); <code>apps</code> có deployments; <code>batch</code> có jobs.</span></div>
<div class="kv"><span class="k">resources (loại tài nguyên)</span><span class="v">Số nhiều: <code>pods</code>, <code>jobs</code>. Tài nguyên con viết sau dấu gạch chéo: <code>pods/log</code>, <code>pods/exec</code>.</span></div>
<div class="kv"><span class="k">verbs (động từ)</span><span class="v"><code>get</code> xem một, <code>list</code> liệt kê, <code>watch</code> theo dõi thay đổi, <code>create</code>, <code>update</code>, <code>patch</code> sửa một phần, <code>delete</code>.</span></div>
</div>
<p>Role chưa trao quyền cho ai. <strong>RoleBinding</strong> (phiếu gắn vai) mới là hành động phát thẻ: nó ghi <code>subjects</code> (phát cho ai) và <code>roleRef</code> (thẻ loại nào). Có bốn đối tượng, và đây là bảng người đi làm phải thuộc:</p>
<table><thead><tr><th>Ghép</th><th>Quyền có hiệu lực ở</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td>Role + RoleBinding</td><td>Một namespace</td><td>Việc riêng của một ứng dụng</td></tr>
<tr><td>ClusterRole + RoleBinding</td><td>Namespace của <em>RoleBinding</em></td><td>Viết luật một lần, dùng lại ở nhiều namespace</td></tr>
<tr><td>ClusterRole + ClusterRoleBinding</td><td>Cả cụm, mọi namespace</td><td>Tài nguyên cấp cụm (nodes) hoặc thật sự cần toàn cụm</td></tr>
<tr><td>Role + ClusterRoleBinding</td><td>Không hợp lệ</td><td>ClusterRoleBinding chỉ trỏ được ClusterRole</td></tr>
</tbody></table>
<p><strong>ClusterRole</strong> (vai cấp cụm) chỉ là một Role không thuộc namespace nào. Chữ “Cluster” trong tên nó <em>không</em> có nghĩa là quyền toàn cụm. Phạm vi do <em>binding</em> quyết định.</p>
<p><code>roleRef</code> không sửa được sau khi tạo. Muốn trỏ sang vai khác thì xoá binding rồi tạo lại.</p>
<p>Tệp quyền của bài phục vụ ba “nhân vật” của LabFlow: chương trình <code>job-cleaner</code> dọn Job cũ, nhóm thực tập sinh chỉ xem Pod và log, nhóm trực sự cố xem node và khởi động lại đúng một Deployment. (Dọn Job đã xong thật ra có sẵn <code>ttlSecondsAfterFinished</code> ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>; ta mượn việc này vì quyền của nó nhỏ, dễ nhìn.)</p>
<p><strong><code>chay/k8s-8-1-rbac/rbac.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: job-cleaner
  namespace: labflow
rules:
  - apiGroups: ["batch"]
    resources: ["jobs"]
    verbs: ["get", "list", "delete"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: job-cleaner
  namespace: labflow
subjects:
  - kind: ServiceAccount
    name: job-cleaner
    namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: job-cleaner
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: pod-reader
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: interns-read-pods
  namespace: labflow
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-interns
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: pod-reader
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-reader
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: oncall-read-nodes
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-oncall
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: node-reader
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: restart-api
  namespace: labflow
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    resourceNames: ["labflow-api"]
    verbs: ["get", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: oncall-restart-api
  namespace: labflow
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-oncall
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: restart-api</code></pre>
<p>Phần khung của ServiceAccount và RoleBinding sinh được bằng <code>kubectl</code> thật mà không cần cụm. Chương trình dưới in chúng rồi đọc lại mọi tệp YAML để chắc không lỗi thụt lề. <code>kubectl create role</code> thì không chạy được ở máy soạn vì nó phải hỏi server xem có những loại tài nguyên nào. Cú pháp tạo nhanh Role, ClusterRole và ClusterRoleBinding nằm ở mục 10, nơi bạn có cụm để gõ.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/01-sinh.mjs</code></pre>
<div class="out">$ kubectl create serviceaccount job-cleaner -n labflow --dry-run=client -o yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: job-cleaner
  namespace: labflow
$ kubectl create rolebinding job-cleaner --role=job-cleaner --serviceaccount=labflow:job-cleaner -n labflow --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: job-cleaner
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: job-cleaner
subjects:
- kind: ServiceAccount
  name: job-cleaner
  namespace: labflow

app.yaml: Namespace/labflow, ServiceAccount/labflow-api, ServiceAccount/job-cleaner, Pod/api, Pod/cleaner, Pod/forgot
rbac.yaml: Role/job-cleaner, RoleBinding/job-cleaner, ClusterRole/pod-reader, RoleBinding/interns-read-pods, ClusterRole/node-reader, ClusterRoleBinding/oncall-read-nodes, Role/restart-api, RoleBinding/oncall-restart-api
too-wide.yaml: ClusterRole/quick-fix, ClusterRoleBinding/quick-fix-all-sa</div>

<h3>4. Bộ đánh giá: chỉ cộng, không trừ</h3>
<p>Khi một yêu cầu đến, RBAC tìm <em>một</em> luật cho phép. Thấy thì cho qua. Không thấy thì từ chối. <strong>Không có luật “cấm”</strong>. Hai vai gắn cho cùng một người thì quyền cộng lại.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Binding nào có tên tôi?</div><div class="lz-nsub">So user, nhóm hoặc ServiceAccount trong subjects.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Binding đó có hiệu lực ở namespace này?</div><div class="lz-nsub">RoleBinding chỉ tính trong namespace của nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vai được trỏ có luật khớp?</div><div class="lz-nsub">Đủ cả nhóm API, loại tài nguyên, động từ, và tên (nếu có resourceNames).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hết binding mà chưa khớp</div><div class="lz-nsub">Từ chối. Mặc định là không.</div></div></div>
</div>
<p>Chương trình sau đọc chính <code>rbac.yaml</code> và xét 15 yêu cầu. Nó là mô phỏng: giữ đúng quy tắc cộng dồn, phạm vi binding, tài nguyên con và <code>resourceNames</code>; nó bỏ qua xác thực thật, ClusterRole gộp, đường dẫn không phải tài nguyên (<code>nonResourceURLs</code>) và các bộ phân quyền khác. Cú pháp <code>verb loại:tên namespace</code> là của riêng chương trình, không phải của kubectl.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/02-danh-gia.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/
YES  job-cleaner  list jobs labflow                        RoleBinding/job-cleaner -&gt; Role/job-cleaner
YES  job-cleaner  delete jobs:backup-1 labflow             RoleBinding/job-cleaner -&gt; Role/job-cleaner
no   job-cleaner  create jobs labflow
no   job-cleaner  list jobs kube-system
no   labflow-api  list jobs labflow
YES  intern lan   list pods labflow                        RoleBinding/interns-read-pods -&gt; ClusterRole/pod-reader
YES  intern lan   get pods/log:api labflow                 RoleBinding/interns-read-pods -&gt; ClusterRole/pod-reader
no   intern lan   create pods/exec:api labflow
no   intern lan   list pods default
no   intern lan   get secrets:db labflow
YES  oncall minh  list nodes -                             ClusterRoleBinding/oncall-read-nodes -&gt; ClusterRole/node-reader
YES  oncall minh  patch deployments:labflow-api labflow    RoleBinding/oncall-restart-api -&gt; Role/restart-api
no   oncall minh  patch deployments:labflow-web labflow
no   oncall minh  list deployments labflow
no   oncall minh  delete deployments:labflow-api labflow</div>
<p>Bốn dòng đáng dừng lại:</p>
<ul>
<li><code>list jobs kube-system</code> bị từ chối: RoleBinding ở <code>labflow</code> không với sang namespace khác.</li>
<li><code>intern lan</code> xem được log nhưng không <code>create pods/exec</code>: xem log và chạy lệnh trong Pod là hai quyền khác nhau.</li>
<li><code>list pods default</code> bị từ chối dù luật nằm trong một <em>ClusterRole</em>, vì thẻ được phát bằng RoleBinding.</li>
<li><code>patch deployments:labflow-api</code> được, nhưng <code>list deployments</code> thì không. Đó là giới hạn của <code>resourceNames</code> (danh sách tên cụ thể).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng resourceNames mà tưởng khoá được mọi động từ.</strong> <code>create</code> ở cấp cao nhất và <code>deletecollection</code> không giới hạn theo tên được (lúc tạo, tên có thể chưa có). Còn <code>list</code>, <code>watch</code> chỉ khớp khi lệnh gọi kèm bộ lọc <code>metadata.name</code>. Viết xong hãy thử cả việc <em>được phép</em> lẫn việc <em>phải bị chặn</em> bằng <code>kubectl auth can-i</code>.</p></div>
<p><strong>Nếu</strong> bạn muốn “cho xem mọi thứ <em>trừ</em> Secret” <strong>thì sao?</strong> Không viết “trừ” được. Bạn phải liệt kê những loại được xem, và đừng ghi <code>secrets</code> vào đó.</p>

<h3>5. Chương trình trong Pod cầm thẻ nào</h3>
<p>Pod muốn gọi API server cần một <strong>token</strong> (chuỗi chứng minh danh tính, giống thẻ ra vào tạm). Mặc định Kubernetes gắn sẵn token của SA vào mọi container của Pod, ở thư mục <code>/var/run/secrets/kubernetes.io/serviceaccount/</code>, gồm ba tệp <code>token</code>, <code>ca.crt</code> (chứng chỉ để kiểm đúng API server) và <code>namespace</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Xin token</span><span class="lz-d">Gọi TokenRequest (API cấp token có hạn) cho đúng SA và đúng Pod này.</span></div>
<div class="lz-step"><span class="lz-k">volume</span><span class="lz-t">Đặt vào Pod</span><span class="lz-d">Token nằm trong một volume đặc biệt, kubelet thay mới trước khi hết hạn.</span></div>
<div class="lz-step"><span class="lz-k">chương trình</span><span class="lz-t">Gửi kèm yêu cầu</span><span class="lz-d">Header <code>Authorization: Bearer …</code>. Nên đọc lại tệp, đừng giữ mãi bản đọc lúc khởi động.</span></div>
<div class="lz-step"><span class="lz-k">Pod bị xoá</span><span class="lz-t">Token hết giá trị</span><span class="lz-d">Token gắn với Pod nên cụm vô hiệu nó theo Pod.</span></div>
</div>
<p>Trước bản 1.24, mỗi SA được tự tạo một token vĩnh viễn nằm trong Secret. Cách đó đã bị thay bằng token có hạn ở trên. Gặp bài hướng dẫn cũ bảo “lấy token từ Secret của SA” thì biết là nó lỗi thời. Cần token tạm để thử bằng tay, dùng <code>kubectl create token</code>.</p>
<p>Phần lớn ứng dụng web (API Express, nginx) <strong>không bao giờ gọi API Kubernetes</strong>. Với chúng, hãy tắt việc gắn token bằng <code>automountServiceAccountToken: false</code>. Trường này đặt được ở SA và ở Pod; khi cả hai cùng đặt, <strong>Pod thắng</strong>. Mô phỏng đọc <code>app.yaml</code>:</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/04-token-trong-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/
pod      identity                                      token mounted
api      system:serviceaccount:labflow:labflow-api     no  (ServiceAccount says so)
cleaner  system:serviceaccount:labflow:job-cleaner     YES (Pod says so)
forgot   system:serviceaccount:labflow:default         YES (nobody said: default)</div>
<p><code>api</code> không có token nên kẻ chiếm được container cũng không có thẻ để gọi API. <code>cleaner</code> cần gọi API nên Pod tự bật lại. <code>forgot</code> không ai nói gì nên vẫn cầm thẻ của <code>default</code>.</p>
<p>Token là một <strong>JWT</strong> (JSON Web Token, ba đoạn base64 ngăn bởi dấu chấm). Ai cầm nó đều <em>đọc</em> được nội dung, nhưng không <em>sửa</em> được vì có chữ ký. Chương trình sau tự ký một token mẫu để bạn thấy; đây không phải token của cụm nào:</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/05-doc-token.mjs</code></pre>
<div class="out">SAMPLE token signed on this machine — read WITHOUT any key:
sub       system:serviceaccount:labflow:job-cleaner
namespace labflow
pod       cleaner
lifetime  60 minutes
signature of the original token: true
signature after editing "sub":   false</div>
<div class="callout danger"><p><strong>Token là chìa khoá, không phải mã hoá.</strong> Ai chép được tệp <code>token</code> thì dùng được danh tính đó cho tới khi token hết hiệu lực. Đừng in nó vào log, đừng dán vào trang giải mã JWT trên mạng, đừng commit vào Git.</p></div>

<h3>6. 401 và 403 là hai lỗi khác nhau</h3>
<p>Đọc đúng mã lỗi tiết kiệm cả buổi gỡ lỗi. Chương trình sau bật một server Node nhỏ trên <code>127.0.0.1:19910</code> đóng vai API server: trước hết hỏi “bạn là ai”, sau đó hỏi RBAC. Token trong đó là chuỗi bịa để thử.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/06-server-tu-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/
GET  labflow  (no token)      -&gt; 401 Unauthorized: I do not know who you are
GET  labflow  sample-api      -&gt; 403 Forbidden: system:serviceaccount:labflow:labflow-api cannot list jobs in labflow
GET  labflow  sample-cleaner  -&gt; 200 OK: allowed by RoleBinding/job-cleaner -&gt; Role/job-cleaner
POST labflow  sample-cleaner  -&gt; 403 Forbidden: system:serviceaccount:labflow:job-cleaner cannot create jobs in labflow
GET  default  sample-cleaner  -&gt; 403 Forbidden: system:serviceaccount:labflow:job-cleaner cannot list jobs in default</div>
<table><thead><tr><th>Thấy</th><th>Nghĩa</th><th>Kiểm gì</th></tr></thead><tbody>
<tr><td>401 Unauthorized</td><td>Server không biết bạn là ai</td><td>Token/chứng chỉ thiếu, sai, hết hạn; đúng context chưa</td></tr>
<tr><td>403 Forbidden</td><td>Biết bạn là ai, nhưng không được</td><td>Đọc thông báo: nó nêu user, động từ, loại, nhóm API, namespace. Soi RoleBinding</td></tr>
</tbody></table>

<h4>Đọc một thông báo 403 của cụm thật</h4>
<p>Câu lỗi của server mô phỏng ở trên ngắn hơn của Kubernetes. Dòng dưới là <strong>dạng thông báo, không phải output đã chạy</strong>; phần trong <code>&lt; &gt;</code> là chỗ cụm điền vào:</p>
<pre><code class="language-text">Error from server (Forbidden): &lt;resource&gt; is forbidden: User "&lt;ai&gt;" cannot &lt;verb&gt; resource "&lt;loại&gt;" in API group "&lt;nhóm&gt;" in the namespace "&lt;ns&gt;"</code></pre>
<table><thead><tr><th>Phần</th><th>Trả lời câu hỏi</th><th>Ví dụ: SA <code>job-cleaner</code> xin liệt kê Secret</th></tr></thead><tbody>
<tr><td><code>&lt;resource&gt;</code> (đứng đầu)</td><td>Đụng vào cái gì? Có thể kèm nhóm và tên đối tượng</td><td><code>secrets</code></td></tr>
<tr><td><code>User "&lt;ai&gt;"</code></td><td><strong>Ai</strong> đang gọi (người hay SA đều ghi là User)</td><td><code>system:serviceaccount:labflow:job-cleaner</code></td></tr>
<tr><td><code>cannot &lt;verb&gt;</code></td><td><strong>Động từ</strong> nào bị chặn</td><td><code>list</code></td></tr>
<tr><td><code>resource "&lt;loại&gt;"</code></td><td><strong>Tài nguyên</strong> nào, kể cả tài nguyên con như <code>pods/exec</code></td><td><code>secrets</code></td></tr>
<tr><td><code>API group "&lt;nhóm&gt;"</code></td><td>Điền vào <code>apiGroups</code>; chuỗi rỗng là nhóm lõi</td><td><code>""</code></td></tr>
<tr><td><code>in the namespace "&lt;ns&gt;"</code></td><td>Ở <strong>namespace</strong> nào. Tài nguyên cấp cụm, hoặc lệnh hỏi mọi namespace, thì đuôi là <code>at the cluster scope</code></td><td><code>labflow</code></td></tr>
</tbody></table>
<p>Từ câu lỗi suy ra thứ còn thiếu: một luật có đúng nhóm API, loại và động từ đó, cùng một binding trao nó cho đúng “ai” ở đúng namespace. Ở ví dụ Secret, việc bị chặn là <em>đúng ý</em>, nên đừng thêm quyền.</p>
<p><strong>Chỗ khác với cụm thật:</strong> mô phỏng trả 401 khi không có token. Trên cụm thật, nếu cho phép truy cập ẩn danh (anonymous) thì yêu cầu không kèm gì được coi là người dùng <code>system:anonymous</code> và thường nhận <strong>403</strong>; còn token sai hoặc hết hạn thì nhận 401. Thấy 403 có chữ <code>system:anonymous</code> nghĩa là chương trình của bạn <em>quên gửi</em> thẻ.</p>

<h3>7. Một phút “sửa nhanh” mở toang cả cụm</h3>
<p><strong>Tình huống:</strong> 23 giờ trước hôm demo SWP391, một chương trình của nhóm báo 403. Một bạn tìm được đoạn YAML trên mạng và apply. Lỗi biến mất. Đoạn đó là thế này:</p>
<p><strong><code>chay/k8s-8-1-rbac/too-wide.yaml</code></strong> (chỉ để đọc và mô phỏng)</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: quick-fix
rules:
  - apiGroups: ["*"]
    resources: ["*"]
    verbs: ["*"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: quick-fix-all-sa
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: system:serviceaccounts:labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: quick-fix</code></pre>
<p>Chương trình “kiểm toán” sau hỏi ngược: với mỗi việc nguy hiểm, <em>ai</em> trong danh sách làm được, trước và sau khi apply tệp đó.</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/03-ai-lam-duoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/

== rbac.yaml
get secrets:db labflow                   (nobody in this list)
list secrets kube-system                 (nobody in this list)
create pods labflow                      (nobody in this list)
create rolebindings labflow              (nobody in this list)
delete deployments:coredns kube-system   (nobody in this list)

== rbac.yaml + too-wide.yaml
get secrets:db labflow                   sa labflow-api, sa job-cleaner, sa default
list secrets kube-system                 sa labflow-api, sa job-cleaner, sa default
create pods labflow                      sa labflow-api, sa job-cleaner, sa default
create rolebindings labflow              sa labflow-api, sa job-cleaner, sa default
delete deployments:coredns kube-system   sa labflow-api, sa job-cleaner, sa default</div>
<p>Chỉ để một chương trình hết 403, mọi SA của <code>labflow</code> (kể cả <code>default</code>) nay đọc được Secret của <code>kube-system</code> và xoá được CoreDNS (dịch vụ phân giải tên của cụm). Một lỗ hổng trong API web giờ là đường chiếm cả cụm.</p>
<p>Máy có thể chặn việc này ngay ở pull request. Bộ quét dưới đây do bài tự viết, dò vài dấu hiệu mà trang <em>RBAC good practices</em> cảnh báo:</p>
<pre><code class="language-bash">node chay/k8s-8-1-rbac/07-quet-rui-ro.mjs</code></pre>
<div class="out">Static check written for this lesson (not a Kubernetes tool).
rbac.yaml     Role/job-cleaner                      ok
rbac.yaml     ClusterRole/pod-reader                ok
rbac.yaml     ClusterRole/node-reader               ok
rbac.yaml     Role/restart-api                      ok
too-wide.yaml ClusterRole/quick-fix                 wildcard · reads Secrets · creates workloads · runs commands in Pods · can raise its own rights
too-wide.yaml ClusterRoleBinding/quick-fix-all-sa   binds a whole system group: system:serviceaccounts:labflow</div>
<p>Bộ quét này chỉ nhìn từng luật. Nó không biết ai được gắn vào, nên “ok” không có nghĩa là an toàn.</p>

<h3>8. Những quyền mạnh hơn vẻ ngoài</h3>
<table><thead><tr><th>Quyền</th><th>Vì sao mạnh</th></tr></thead><tbody>
<tr><td><code>list</code>, <code>watch</code> trên <code>secrets</code></td><td>Kết quả liệt kê chứa luôn nội dung Secret, không cần <code>get</code></td></tr>
<tr><td><code>create</code> Pod, Deployment, Job…</td><td>Pod mới gắn được Secret, ConfigMap, volume trong namespace và chạy dưới <em>bất kỳ</em> SA nào ở đó</td></tr>
<tr><td><code>create</code> trên <code>pods/exec</code></td><td>Chạy lệnh trong container: đọc được biến môi trường, tệp, token của nó</td></tr>
<tr><td><code>bind</code>, <code>escalate</code>, <code>impersonate</code></td><td>Vượt chốt chống tự nâng quyền, hoặc đóng giả người khác</td></tr>
<tr><td><code>create</code> trên <code>serviceaccounts/token</code></td><td>Xin token cho SA đang có sẵn</td></tr>
<tr><td><code>get</code> trên <code>nodes/proxy</code></td><td>Không phải “chỉ đọc”: đi thẳng tới kubelet, bỏ qua audit (nhật ký kiểm toán) và admission</td></tr>
<tr><td>Nhóm <code>system:masters</code></td><td>Bỏ qua mọi kiểm tra RBAC; gỡ RoleBinding cũng không lấy lại được</td></tr>
</tbody></table>
<p>Kubernetes có một chốt chống tự nâng quyền: bạn chỉ tạo được vai, hoặc gắn vai, chứa những quyền <em>chính bạn đang có</em>, trừ khi được cấp riêng động từ <code>escalate</code> hoặc <code>bind</code>.</p>
<p>Cụm cũng có sẵn bốn ClusterRole cho người. Đọc kỹ trước khi dùng:</p>
<table><thead><tr><th>ClusterRole</th><th>Được gì (tóm tắt)</th></tr></thead><tbody>
<tr><td><code>view</code></td><td>Xem phần lớn đối tượng; <strong>không</strong> xem Secret, Role, RoleBinding</td></tr>
<tr><td><code>edit</code></td><td>Sửa đối tượng ứng dụng; <strong>đọc được Secret</strong> và chạy Pod dưới SA bất kỳ trong namespace</td></tr>
<tr><td><code>admin</code></td><td>Như edit, thêm quản lý Role và RoleBinding trong namespace</td></tr>
<tr><td><code>cluster-admin</code></td><td>Mọi thứ</td></tr>
</tbody></table>
<p>Cấp <code>view</code> hay <code>edit</code> bằng <em>RoleBinding</em> thì chỉ trong một namespace. Công cụ cài thêm tài nguyên mới có thể gộp luật vào các vai này (aggregation, gộp vai) qua nhãn như <code>rbac.authorization.k8s.io/aggregate-to-view: "true"</code>.</p>

<h3>9. Góc kẻ xấu: CVE-2018-1002105</h3>
<p>Tháng 12/2018, dự án Kubernetes công bố một lỗi trong cách API server chuyển tiếp yêu cầu. Ai được phép mở một kết nối <em>xuyên qua</em> API server tới máy chủ phía sau (chẳng hạn <code>exec</code> vào Pod) có thể tiếp tục gửi yêu cầu tuỳ ý qua kết nối đó bằng chính chứng chỉ của API server. Điểm CVSS (thang mức nghiêm trọng) là 9.8. Bản vá: 1.10.11, 1.11.5, 1.12.3.</p>
<p><strong>Bài học:</strong> (1) RBAC chỉ đúng khi phần mềm thi hành nó không có lỗi, nên phải nâng cấp cụm theo lịch; (2) quyền <code>exec</code>, <code>attach</code>, <code>port-forward</code> là quyền mở đường hầm, đừng cấp rộng; (3) đừng để API server nhận kết nối từ cả Internet khi không cần.</p>
<p>Kịch bản thường gặp hơn không cần lỗi nào: ứng dụng web bị chèn lệnh, kẻ tấn công đọc tệp <code>token</code> trong container, rồi hỏi API server xem token đó làm được gì. Nếu Pod không gắn token, hoặc SA không có quyền, con đường dừng ở đó.</p>

<h3>10. Chạy thử từng bước trên cụm kind</h3>
<p>Kubeconfig mà kind tạo có quyền quản trị, nên bạn <em>đóng giả</em> người khác được bằng cờ <code>--as</code> (và <code>--as-group</code>) để thử quyền.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-1-rbac/app.yaml
kubectl apply -f chay/k8s-8-1-rbac/rbac.yaml
SA=system:serviceaccount:labflow:job-cleaner

kubectl auth can-i list jobs.batch -n labflow --as=$SA
kubectl auth can-i get secrets -n labflow --as=$SA
kubectl auth can-i --list -n labflow --as=$SA
kubectl auth can-i get pods --subresource=log -n labflow --as=lan --as-group=labflow-interns
kubectl auth can-i patch deployments.apps/labflow-api -n labflow --as=minh --as-group=labflow-oncall

kubectl get jobs -n labflow --as=$SA
kubectl get secrets -n labflow --as=$SA</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nếu lần apply đầu báo thiếu ServiceAccount <code>default</code> (namespace vừa tạo), chạy lại. Hai lệnh <code>can-i</code> đầu trả <code>yes</code> rồi <code>no</code>. <code>--list</code> in bảng quyền, trong đó <code>jobs.batch</code> có các động từ get, list, delete (kèm vài quyền tự khám phá mặc định). Hai lệnh <code>can-i</code> tiếp theo trả <code>yes</code>. <code>get jobs</code> chạy được (có thể chưa có Job nào); <code>get secrets</code> báo lỗi <code>Forbidden</code> có nêu tên SA. <strong>Đạt khi:</strong> bạn chỉ ra được trong thông báo lỗi đâu là ai, động từ, tài nguyên, namespace (đối chiếu bảng ở mục 6).</p></div>
<p>Giờ nhìn token bên trong Pod và thử vai trực sự cố:</p>
<pre><code class="language-bash">kubectl wait -n labflow --for=condition=Ready pod/api pod/cleaner pod/forgot --timeout=90s
kubectl exec -n labflow cleaner -- ls /var/run/secrets/kubernetes.io/serviceaccount
kubectl exec -n labflow forgot -- ls /var/run/secrets/kubernetes.io/serviceaccount
kubectl exec -n labflow api -- ls /var/run/secrets/kubernetes.io/serviceaccount

TOKEN=$(kubectl create token job-cleaner -n labflow --duration=10m)
node -e "console.log(Buffer.from(process.argv[1].split('.')[1],'base64url').toString())" "$TOKEN"

kubectl create deployment labflow-api --image=nginx:1.27 -n labflow
kubectl rollout restart deployment/labflow-api -n labflow --as=minh --as-group=labflow-oncall
kubectl delete deployment labflow-api -n labflow --as=minh --as-group=labflow-oncall</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>cleaner</code> và <code>forgot</code> liệt kê ra <code>ca.crt</code>, <code>namespace</code>, <code>token</code>; Pod <code>api</code> báo không có thư mục đó. Đoạn JSON giải mã có <code>sub</code> là tên đầy đủ của SA và hai mốc <code>iat</code>, <code>exp</code>. <code>rollout restart</code> thành công; <code>delete</code> bị <code>Forbidden</code>. <strong>Đạt khi:</strong> đúng một trong ba Pod không có token, và nhóm trực khởi động lại được nhưng không xoá được.</p></div>
<h4>Tạo nhanh Role, ClusterRole, ClusterRoleBinding</h4>
<p>Khi thi CKA/CKAD hay làm việc, gõ lệnh để sinh YAML nhanh hơn viết tay. <code>--dry-run=client -o yaml</code> nghĩa là chỉ in đối tượng ra, <em>không tạo gì</em> trên cụm. <code>create role</code> và <code>create clusterrole</code> vẫn cần nối được cụm để tra loại tài nguyên.</p>
<pre><code class="language-bash"><span class="tok-comment"># Role: một namespace; jobs.batch = loại jobs trong nhóm API batch</span>
kubectl create role job-cleaner --verb=get,list,delete --resource=jobs.batch -n labflow --dry-run=client -o yaml
<span class="tok-comment"># ClusterRole: không có -n</span>
kubectl create clusterrole node-reader --verb=get,list --resource=nodes --dry-run=client -o yaml
<span class="tok-comment"># ClusterRoleBinding: trao ClusterRole cho một nhóm trên cả cụm</span>
kubectl create clusterrolebinding oncall-read-nodes --clusterrole=node-reader --group=labflow-oncall --dry-run=client -o yaml</code></pre>
<p>Muốn lưu thành tệp thì thêm <code>&gt; ten-tep.yaml</code>, đọc lại rồi đưa vào Git. Cần giới hạn theo tên thì thêm <code>--resource-name=labflow-api</code>. RoleBinding tạo bằng <code>kubectl create rolebinding</code> như ở mục 3.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài trên cụm — cần thấy:</strong> ba đoạn YAML có <code>kind</code> lần lượt là <code>Role</code>, <code>ClusterRole</code>, <code>ClusterRoleBinding</code>. <strong>Đạt khi:</strong> phần <code>rules</code> hoặc <code>roleRef</code>, <code>subjects</code> khớp với đối tượng cùng tên trong <code>rbac.yaml</code>.</p></div>
<h4>Trả lời “ai làm được việc này?”</h4>
<p><code>kubectl</code> <strong>không có sẵn lệnh “who-can”</strong>. <code>auth can-i</code> chỉ trả lời cho một danh tính bạn đã biết. Muốn tìm ra danh tính, phải liệt kê binding rồi lần từ binding sang role:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê binding</span><span class="lz-d">Cột ROLE là vai được trỏ; USERS, GROUPS, SERVICEACCOUNTS là người nhận.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở vai được trỏ</span><span class="lz-d">describe role hoặc clusterrole: có động từ và tài nguyên bạn đang soát không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi người nhận và phạm vi</span><span class="lz-d">RoleBinding: chỉ namespace của nó. ClusterRoleBinding: cả cụm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thử lại</span><span class="lz-d">auth can-i với --as (và --as-group) để xác nhận.</span></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># mọi binding của mọi namespace, kèm vai và người nhận</span>
kubectl get rolebindings,clusterrolebindings -A -o wide
<span class="tok-comment"># xem một binding gắn cho ai, rồi xem vai đó cho làm gì (đổi tên theo thứ bạn đang soát)</span>
kubectl describe rolebinding oncall-restart-api -n labflow
kubectl describe role restart-api -n labflow
kubectl describe clusterrole cluster-admin</code></pre>
<p>Ví dụ “ai patch được Deployment <code>labflow-api</code>?”: ở bước 1 thấy binding <code>oncall-restart-api</code> trỏ <code>Role/restart-api</code> cho nhóm <code>labflow-oncall</code>; ở bước 2 vai đó có <code>patch</code> trên <code>deployments.apps</code> với tên <code>labflow-api</code>. Vậy nhóm này làm được. <strong>Chưa được dừng ở người đầu tiên:</strong> các vai khác, nhất là vai có <code>*</code> như <code>cluster-admin</code>, cũng có thể cho phép.</p>
<p>Soát ai giữ <code>cluster-admin</code>: trong bảng ở bước 1, tìm mọi dòng có cột ROLE là <code>ClusterRole/cluster-admin</code>, kể cả RoleBinding (khi đó quyền chỉ trong namespace ấy). Giới hạn của cách này: binding chỉ ghi <em>tên nhóm</em>, còn ai ở trong nhóm phải hỏi hệ đăng nhập; quyền cấp ngoài RBAC (như IAM của nhà cung cấp đám mây) không hiện ở đây.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> danh sách có <code>oncall-restart-api</code> và một ClusterRoleBinding trỏ <code>ClusterRole/cluster-admin</code> cho nhóm <code>system:masters</code> (có thể thêm dòng khác). <code>describe clusterrole cluster-admin</code> cho thấy ký tự <code>*</code>. <strong>Đạt khi:</strong> bạn nói được ai patch được <code>labflow-api</code> và nhờ binding, vai nào.</p></div>
<p>Dọn dẹp. Xoá namespace <em>không</em> xoá ClusterRole và ClusterRoleBinding, nên phải xoá bằng chính tệp:</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-8-1-rbac/rbac.yaml
kubectl delete -f chay/k8s-8-1-rbac/app.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> từng đối tượng được báo đã xoá (xoá namespace có thể mất một lúc). <strong>Đạt khi:</strong> <code>kubectl get clusterrole pod-reader node-reader</code> báo không tìm thấy.</p></div>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl / Pod</span><span class="lz-v">Bên hỏi, mang chứng chỉ hoặc token.</span></div>
<div class="lz-layer"><span class="lz-k">API server ← bài này ở đây</span><span class="lz-v">Xác thực, rồi chạy RBAC cho <em>từng</em> yêu cầu, rồi admission (với yêu cầu thay đổi).</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Lưu ServiceAccount, Role, binding. Ai đọc thẳng được etcd thì đứng ngoài RBAC.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Xin token cho Pod và thay mới nó.</span></div>
<div class="lz-layer"><span class="lz-k">controller, scheduler, CoreDNS</span><span class="lz-v">Cũng là “người dùng” của API server, mỗi bên có danh tính và quyền riêng.</span></div>
</div>
<p>RBAC không chặn lưu lượng giữa các Pod. Pod không có quyền API nào vẫn gọi được thẳng tới PostgreSQL qua mạng. Đó là việc của <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy, bài 8.2</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>RBAC là YAML trong Git, đổi qua pull request, có người của đội nền tảng hoặc bảo mật duyệt. Không <code>kubectl edit</code> tay trên production.</li>
<li>Quyền gắn cho <em>nhóm</em> lấy từ hệ đăng nhập của công ty; thực tập sinh vào nhóm là có quyền, ra khỏi nhóm là mất.</li>
<li>Lập trình viên thường chỉ đọc ở production: xem Pod, log, sự kiện. Cần sửa gấp thì xin quyền tạm theo quy trình, có ghi lại.</li>
<li>Mỗi ứng dụng một ServiceAccount; không gắn quyền cho <code>default</code>; tắt token nếu không dùng.</li>
<li>Định kỳ soát: ai gắn <code>cluster-admin</code>, binding nào trỏ người đã nghỉ, vai nào có ký tự <code>*</code> (cách lần từ binding sang vai ở mục 10). Khi cài chart Helm của người khác, đọc phần RBAC nó tạo (đã gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a>).</li>
</ul>
<p><strong>Ngày đầu OJT</strong> bạn gõ <code>kubectl get secrets</code> và nhận <code>Forbidden</code>. Đó không phải lỗi máy bạn. Hãy chạy <code>kubectl auth can-i --list -n TÊN</code> để biết mình được gì, rồi xin đúng việc mình thiếu: “cho em <code>get</code>, <code>list</code> trên <code>pods/log</code> ở namespace staging”, đừng xin “cho em admin”.</p>

<h3>cuongthai.com và khi nào chưa cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, nên không có RBAC của Kubernetes. Ở đó, ai chạy được lệnh Docker trên máy thì gần như có mọi quyền trên máy. Rào chắn là: ít người vào được máy, khoá riêng cho từng việc, tách khoá production khỏi máy dev. Sự cố ngày 10/10/2026 (chạy test ở máy cá nhân với khoá R2 thật, rác test rơi vào bucket production) là bài học quyền tối thiểu <em>ngoài</em> cụm: RBAC của Kubernetes cũng không chặn được, vì khoá R2 thuộc về dịch vụ khác.</p>
<p>Một người, một VPS: chưa cần Kubernetes chỉ để phân quyền. RBAC đáng giá khi nhiều người, nhiều đội và nhiều chương trình dùng chung một cụm. Nó cũng không chặn được việc <em>trùng</em>: hai người cùng đủ quyền vẫn deploy chồng lên nhau được.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: “Role khác ClusterRole thế nào?”</strong><br>Mẫu: Role thuộc một namespace; ClusterRole không thuộc namespace nào và có thể chứa tài nguyên cấp cụm. Phạm vi quyền thật do binding quyết định. <em>Đào sâu:</em> “RoleBinding trỏ ClusterRole thì quyền ở đâu?” — chỉ trong namespace của RoleBinding. <em>Hay sai:</em> “có chữ Cluster là quyền toàn cụm”.</p>
<p><strong>Fresher: “Pod gọi API server bằng danh tính nào?”</strong><br>Mẫu: ServiceAccount của Pod (mặc định <code>default</code>), qua token có hạn kubelet gắn vào. <em>Đào sâu:</em> “Vì sao nên tắt automount?” — ứng dụng không gọi API thì token chỉ là thứ để bị lấy cắp. <em>Hay sai:</em> “token là Secret vĩnh viễn tự tạo cho mỗi SA”.</p>
<p><strong>1–2 năm: “Ứng dụng báo 403 khi list Pod, bạn làm gì?”</strong><br>Mẫu: đọc thông báo để lấy SA, động từ, namespace; thử lại bằng <code>kubectl auth can-i … --as</code>; soi RoleBinding (đúng namespace, đúng tên và namespace của subject, đúng roleRef); thêm đúng luật thiếu qua Git. <em>Đào sâu:</em> “Vì sao gõ sai tên SA trong subjects mà apply vẫn thành công?” — binding không kiểm subject có tồn tại. <em>Hay sai:</em> gắn <code>cluster-admin</code> cho hết lỗi.</p>
<p><strong>3+ năm: “Một người chỉ được tạo Deployment trong namespace. Họ đọc được Secret không?”</strong><br>Mẫu: có đường đọc — tạo Pod mẫu gắn Secret đó hoặc chạy dưới SA mạnh hơn. Chặn bằng tách namespace, không để SA mạnh chung chỗ, và kiểm ở admission. <em>Đào sâu:</em> “RBAC chặn được riêng việc gắn Secret không?” — không, vì RBAC không đọc nội dung đối tượng. <em>Hay sai:</em> “không có <code>get secrets</code> là an toàn”.</p>

<h3>Mã đầy đủ</h3>
<p><strong><code>chay/k8s-8-1-rbac/lib.mjs</code></strong> (bộ đánh giá RBAC dùng chung)</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const DIR = fileURLToPath(new URL('.', import.meta.url));
export const load = (...files) =&gt; files.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(DIR + f, 'utf8'))).filter(Boolean);
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/';

// Danh tính của ServiceAccount: một tên người dùng và các nhóm Kubernetes tự thêm.
export const sa = (ns, name) =&gt; ({
  user: &#96;system:serviceaccount:&#36;{ns}:&#36;{name}&#96;,
  groups: ['system:serviceaccounts', &#96;system:serviceaccounts:&#36;{ns}&#96;, 'system:authenticated'],
});
export const human = (user, ...groups) =&gt; ({ user, groups: [...groups, 'system:authenticated'] });

const subjectMatches = (s, who) =&gt;
  s.kind === 'Group' ? who.groups.includes(s.name)
    : s.kind === 'User' ? who.user === s.name
      : who.user === &#96;system:serviceaccount:&#36;{s.namespace}:&#36;{s.name}&#96;;

const has = (list, value) =&gt; list.includes('*') || list.includes(value);

const ruleMatches = (rule, req) =&gt; {
  const resource = req.sub ? &#96;&#36;{req.resource}/&#36;{req.sub}&#96; : req.resource;
  if (!has(rule.verbs, req.verb)) return false;
  if (!has(rule.apiGroups ?? [], req.group)) return false;
  if (!has(rule.resources ?? [], resource)) return false;
  // resourceNames: danh sách trống nghĩa là "mọi tên".
  return !rule.resourceNames?.length || rule.resourceNames.includes(req.name);
};

// RBAC chỉ cộng dồn: tìm MỘT luật cho phép. Không thấy = từ chối.
export function can(objects, who, req) {
  for (const b of objects) {
    const cluster = b.kind === 'ClusterRoleBinding';
    if (!cluster &amp;&amp; b.kind !== 'RoleBinding') continue;
    // RoleBinding chỉ tính trong namespace của chính nó.
    if (!cluster &amp;&amp; b.metadata.namespace !== req.ns) continue;
    if (!(b.subjects ?? []).some((s) =&gt; subjectMatches(s, who))) continue;
    const role = objects.find((r) =&gt; r.kind === b.roleRef.kind &amp;&amp; r.metadata.name === b.roleRef.name
      &amp;&amp; (r.kind === 'ClusterRole' || r.metadata.namespace === b.metadata.namespace));
    if (role?.rules?.some((rule) =&gt; ruleMatches(rule, req))) {
      return { ok: true, why: &#96;&#36;{b.kind}/&#36;{b.metadata.name} -&gt; &#36;{role.kind}/&#36;{role.metadata.name}&#96; };
    }
  }
  return { ok: false, why: 'no rule allows it' };
}

// "get pods/log labflow" -&gt; đối tượng yêu cầu
const GROUPS = { jobs: 'batch', cronjobs: 'batch', deployments: 'apps', roles: 'rbac.authorization.k8s.io', rolebindings: 'rbac.authorization.k8s.io' };
export function request(text) {
  const [verb, target, ns] = text.split(' ');
  const [path, name] = target.split(':');
  const [resource, sub] = path.split('/');
  return { verb, resource, sub, name, ns: ns === '-' ? undefined : ns, group: GROUPS[resource] ?? '' };
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — manifest do kubectl THẬT (chỉ client) sinh ra, rồi đọc lại mọi tệp YAML của bài.
// Không có "kubectl create role": lệnh đó phải hỏi server có những tài nguyên nào, mà máy này không có cụm.
import { execFileSync } from 'node:child_process';
import { load } from './lib.mjs';

const kubectl = (...a) =&gt; execFileSync('kubectl', [...a, '--dry-run=client', '-o', 'yaml'], {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
});
const show = (...a) =&gt; {
  console.log(&#96;$ kubectl &#36;{a.join(' ')} --dry-run=client -o yaml&#96;);
  console.log(kubectl(...a).trimEnd());
};
show('create', 'serviceaccount', 'job-cleaner', '-n', 'labflow');
show('create', 'rolebinding', 'job-cleaner', '--role=job-cleaner', '--serviceaccount=labflow:job-cleaner', '-n', 'labflow');

console.log('');
for (const f of ['app.yaml', 'rbac.yaml', 'too-wide.yaml']) {
  console.log(&#96;&#36;{f}: &#36;{load(f).map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;).join(', ')}&#96;);
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/02-danh-gia.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — câu hỏi RBAC, từng yêu cầu một: ai + động từ + tài nguyên + namespace.
import { load, can, request, sa, human, HEADER } from './lib.mjs';

const objects = load('rbac.yaml');
const people = {
  'job-cleaner': sa('labflow', 'job-cleaner'),
  'labflow-api': sa('labflow', 'labflow-api'),
  'intern lan': human('lan', 'labflow-interns'),
  'oncall minh': human('minh', 'labflow-oncall'),
};
const cases = [
  ['job-cleaner', 'list jobs labflow'],
  ['job-cleaner', 'delete jobs:backup-1 labflow'],
  ['job-cleaner', 'create jobs labflow'],
  ['job-cleaner', 'list jobs kube-system'],
  ['labflow-api', 'list jobs labflow'],
  ['intern lan', 'list pods labflow'],
  ['intern lan', 'get pods/log:api labflow'],
  ['intern lan', 'create pods/exec:api labflow'],
  ['intern lan', 'list pods default'],
  ['intern lan', 'get secrets:db labflow'],
  ['oncall minh', 'list nodes -'],
  ['oncall minh', 'patch deployments:labflow-api labflow'],
  ['oncall minh', 'patch deployments:labflow-web labflow'],
  ['oncall minh', 'list deployments labflow'],
  ['oncall minh', 'delete deployments:labflow-api labflow'],
];
console.log(HEADER);
for (const [name, text] of cases) {
  const r = can(objects, people[name], request(text));
  console.log(&#96;&#36;{r.ok ? 'YES' : 'no '}  &#36;{name.padEnd(12)} &#36;{text.padEnd(40)} &#36;{r.ok ? r.why : ''}&#96;.trimEnd());
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/03-ai-lam-duoc.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — kiểm toán: "ai làm được việc này?" trước và sau một ClusterRoleBinding làm vội.
import { load, can, request, sa, human, HEADER } from './lib.mjs';

const people = {
  'sa labflow-api': sa('labflow', 'labflow-api'),
  'sa job-cleaner': sa('labflow', 'job-cleaner'),
  'sa default': sa('labflow', 'default'),
  'intern lan': human('lan', 'labflow-interns'),
  'oncall minh': human('minh', 'labflow-oncall'),
};
const dangerous = [
  'get secrets:db labflow',
  'list secrets kube-system',
  'create pods labflow',
  'create rolebindings labflow',
  'delete deployments:coredns kube-system',
];
const table = (title, objects) =&gt; {
  console.log(&#96;&#92;n== &#36;{title}&#96;);
  for (const text of dangerous) {
    const who = Object.keys(people).filter((n) =&gt; can(objects, people[n], request(text)).ok);
    console.log(&#96;&#36;{text.padEnd(40)} &#36;{who.join(', ') || '(nobody in this list)'}&#96;);
  }
};
console.log(HEADER);
table('rbac.yaml', load('rbac.yaml'));
table('rbac.yaml + too-wide.yaml', load('rbac.yaml', 'too-wide.yaml'));</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/04-token-trong-pod.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — Pod nào được gắn token API, và dưới danh tính nào.
import { load, HEADER } from './lib.mjs';

const objects = load('app.yaml');
console.log(HEADER.replace('reference/access-authn-authz/rbac/', 'tasks/configure-pod-container/configure-service-account/'));
console.log(&#96;&#36;{'pod'.padEnd(9)}&#36;{'identity'.padEnd(46)}token mounted&#96;);
for (const pod of objects.filter((o) =&gt; o.kind === 'Pod')) {
  const ns = pod.metadata.namespace;
  const name = pod.spec.serviceAccountName ?? 'default';
  const account = objects.find((o) =&gt; o.kind === 'ServiceAccount' &amp;&amp; o.metadata.name === name);
  // Thứ tự: trường ở Pod thắng trường ở ServiceAccount; cả hai trống = có gắn.
  const fromPod = pod.spec.automountServiceAccountToken;
  const fromSa = account?.automountServiceAccountToken;
  const mounted = fromPod ?? fromSa ?? true;
  const source = fromPod !== undefined ? 'Pod says so' : fromSa !== undefined ? 'ServiceAccount says so' : 'nobody said: default';
  console.log(&#96;&#36;{pod.metadata.name.padEnd(9)}&#36;{&#96;system:serviceaccount:&#36;{ns}:&#36;{name}&#96;.padEnd(46)}&#36;{mounted ? 'YES' : 'no '} (&#36;{source})&#96;);
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/05-doc-token.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — token ServiceAccount là JWT: ai cầm cũng ĐỌC được. Đây là token MẪU tự ký, không phải của cụm thật.
import { generateKeyPairSync, sign, verify } from 'node:crypto';

const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const iat = Math.floor(Date.parse('2026-12-09T08:00:00Z') / 1000);
const claims = {
  aud: ['https://kubernetes.default.svc.cluster.local'],
  exp: iat + 3600,
  iat,
  iss: 'https://kubernetes.default.svc.cluster.local',
  'kubernetes.io': { namespace: 'labflow', pod: { name: 'cleaner' }, serviceaccount: { name: 'job-cleaner' } },
  sub: 'system:serviceaccount:labflow:job-cleaner',
};
const head = &#96;&#36;{b64({ alg: 'RS256', typ: 'JWT' })}.&#36;{b64(claims)}&#96;;
const token = &#96;&#36;{head}.&#36;{sign('sha256', Buffer.from(head), privateKey).toString('base64url')}&#96;;

const [h, p, s] = token.split('.');
const read = JSON.parse(Buffer.from(p, 'base64url'));
console.log('SAMPLE token signed on this machine — read WITHOUT any key:');
console.log('sub      ', read.sub);
console.log('namespace', read['kubernetes.io'].namespace);
console.log('pod      ', read['kubernetes.io'].pod.name);
console.log('lifetime ', (read.exp - read.iat) / 60, 'minutes');

const check = (payload) =&gt; verify('sha256', Buffer.from(&#96;&#36;{h}.&#36;{payload}&#96;), publicKey, Buffer.from(s, 'base64url'));
console.log('signature of the original token:', check(p));
const forged = b64({ ...read, sub: 'system:serviceaccount:kube-system:admin' });
console.log('signature after editing "sub":  ', check(forged));</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/06-server-tu-kiem.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — "API server" giả tí hon trên 127.0.0.1: không token = 401, đúng danh tính mà thiếu quyền = 403, được phép = 200.
// Chỉ thứ tự "bạn là ai?" rồi "bạn được không?" là giống thật; token ở đây là chuỗi bịa.
import http from 'node:http';
import { load, can, sa } from './lib.mjs';

const objects = load('rbac.yaml');
const tokens = new Map([
  ['sample-cleaner', sa('labflow', 'job-cleaner')],
  ['sample-api', sa('labflow', 'labflow-api')],
]);
const server = http.createServer((req, res) =&gt; {
  const reply = (code, message) =&gt; { res.writeHead(code); res.end(message); };
  const who = tokens.get((req.headers.authorization ?? '').replace('Bearer ', ''));
  if (!who) return reply(401, 'Unauthorized: I do not know who you are');
  const m = req.url.match(/^&#92;/apis&#92;/batch&#92;/v1&#92;/namespaces&#92;/([^/]+)&#92;/jobs$/);
  if (!m) return reply(404, 'Not found');
  const verb = req.method === 'GET' ? 'list' : 'create';
  const r = can(objects, who, { verb, group: 'batch', resource: 'jobs', ns: m[1] });
  if (!r.ok) return reply(403, &#96;Forbidden: &#36;{who.user} cannot &#36;{verb} jobs in &#36;{m[1]}&#96;);
  return reply(200, &#96;OK: allowed by &#36;{r.why}&#96;);
});
const guard = setTimeout(() =&gt; process.exit(1), 10_000);
await new Promise((resolve) =&gt; server.listen(19910, '127.0.0.1', resolve));
try {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/');
  for (const [method, token, ns] of [['GET', '', 'labflow'], ['GET', 'sample-api', 'labflow'], ['GET', 'sample-cleaner', 'labflow'], ['POST', 'sample-cleaner', 'labflow'], ['GET', 'sample-cleaner', 'default']]) {
    const res = await fetch(&#96;http://127.0.0.1:19910/apis/batch/v1/namespaces/&#36;{ns}/jobs&#96;, { method, headers: token ? { authorization: &#96;Bearer &#36;{token}&#96; } : {} });
    console.log(&#96;&#36;{method.padEnd(5)}&#36;{ns.padEnd(9)}&#36;{(token || '(no token)').padEnd(16)}-&gt; &#36;{res.status} &#36;{await res.text()}&#96;);
  }
} finally {
  server.close();
  server.closeAllConnections();
  clearTimeout(guard);
}</code></pre>
<p><strong><code>chay/k8s-8-1-rbac/07-quet-rui-ro.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — bộ soát nhỏ cho pull request: đánh dấu luật RBAC rủi ro, theo trang "RBAC good practices".
import { load } from './lib.mjs';

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['rbac.yaml', 'too-wide.yaml'];
const any = (list = [], ...values) =&gt; list.includes('*') || values.some((v) =&gt; list.includes(v));
const checks = [
  ['wildcard', (r) =&gt; [r.apiGroups, r.resources, r.verbs].some((l) =&gt; l?.includes('*'))],
  ['reads Secrets', (r) =&gt; any(r.resources, 'secrets') &amp;&amp; any(r.verbs, 'get', 'list', 'watch')],
  ['creates workloads', (r) =&gt; any(r.resources, 'pods', 'deployments', 'jobs', 'cronjobs') &amp;&amp; any(r.verbs, 'create')],
  ['runs commands in Pods', (r) =&gt; any(r.resources, 'pods/exec') &amp;&amp; any(r.verbs, 'create', 'get')],
  ['can raise its own rights', (r) =&gt; any(r.verbs, 'escalate', 'bind', 'impersonate')],
];
console.log('Static check written for this lesson (not a Kubernetes tool).');
for (const file of files) {
  for (const o of load(file)) {
    if (o.kind === 'Role' || o.kind === 'ClusterRole') {
      const found = checks.filter(([, test]) =&gt; o.rules.some(test)).map(([label]) =&gt; label);
      console.log(&#96;&#36;{file.padEnd(14)}&#36;{&#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;.padEnd(38)}&#36;{found.join(' · ') || 'ok'}&#96;);
    }
    if (o.kind.endsWith('Binding')) {
      for (const s of o.subjects.filter((x) =&gt; x.name.startsWith('system:'))) {
        console.log(&#96;&#36;{file.padEnd(14)}&#36;{&#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;.padEnd(38)}binds a whole system group: &#36;{s.name}&#96;);
      }
    }
  }
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>rbac.yaml</code>, ở binding <code>interns-read-pods</code> đổi <code>kind: RoleBinding</code> thành <code>kind: ClusterRoleBinding</code> và xoá dòng <code>namespace: labflow</code> của nó. Chạy <code>02-danh-gia.mjs</code>, đọc dòng <code>list pods default</code>. Trả về.</li>
<li>Trong Role <code>restart-api</code> thêm <code>"list"</code> vào <code>verbs</code>. Chạy lại: dòng <code>list deployments</code> có đổi không? Vì sao? Trả về.</li>
<li>Trong <code>app.yaml</code> thêm <code>automountServiceAccountToken: false</code> vào <code>spec</code> của Pod <code>forgot</code>, chạy <code>04-token-trong-pod.mjs</code>. Trả về.</li>
<li>Thêm <code>"create"</code> vào Role <code>job-cleaner</code>, chạy <code>07-quet-rui-ro.mjs</code> và <code>02-danh-gia.mjs</code>. Trả về.</li>
<li>Nếu có cụm: làm mục 10. Rồi viết cho đồ án của bạn bảng ba cột: ai (nhóm hoặc SA), được làm gì, ở namespace nào.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 dòng <code>list pods default</code> thành <code>YES</code>; bước 2 vẫn <code>no</code> vì có <code>resourceNames</code>; bước 3 dòng <code>forgot</code> thành <code>no (Pod says so)</code>; bước 4 <code>Role/job-cleaner</code> hiện <code>creates workloads</code> và dòng <code>create jobs labflow</code> thành <code>YES</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Authentication (xác thực)</span><span class="v">Xác định người gọi là ai.</span></div>
<div class="kv"><span class="k">Authorization (phân quyền)</span><span class="v">Xét người đó có được làm việc này không.</span></div>
<div class="kv"><span class="k">ServiceAccount (tài khoản dịch vụ)</span><span class="v">Danh tính cho chương trình, thuộc một namespace.</span></div>
<div class="kv"><span class="k">Role / ClusterRole (vai / vai cấp cụm)</span><span class="v">Danh sách luật cho phép.</span></div>
<div class="kv"><span class="k">RoleBinding / ClusterRoleBinding (phiếu gắn vai)</span><span class="v">Trao một vai cho người, nhóm hoặc SA.</span></div>
<div class="kv"><span class="k">Subresource (tài nguyên con)</span><span class="v">Phần phụ như <code>pods/log</code>, phải cấp riêng.</span></div>
<div class="kv"><span class="k">Token (thẻ chứng minh danh tính)</span><span class="v">Ai cầm là dùng được, nên phải giữ kín.</span></div>
<div class="kv"><span class="k">Least privilege (quyền tối thiểu)</span><span class="v">Chỉ cấp đúng việc cần làm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>API server hỏi “là ai” (401) rồi “có được không” (403) cho từng yêu cầu.</li>
<li>RBAC chỉ cộng quyền, không có luật cấm; không khớp luật nào là bị từ chối.</li>
<li>Phạm vi do binding: RoleBinding trỏ ClusterRole vẫn chỉ trong một namespace.</li>
<li>Mỗi ứng dụng một ServiceAccount; không gọi API thì đừng gắn token.</li>
<li>Tạo workload, đọc danh sách Secret, exec, bind, escalate, impersonate đều là quyền mạnh.</li>
<li>Viết xong phải thử cả việc được phép lẫn việc phải bị chặn bằng <code>kubectl auth can-i</code>.</li>
</ul>
<p>Muốn đào tiếp về kiểm toán quyền, khoá <a href="/courses/cloud-container-security">Bảo mật Cloud, Container và Kubernetes</a> sẽ học kỹ ở bài RBAC đi sâu.</p>

<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Using RBAC Authorization</span><span class="lc-sub">Bốn đối tượng, resourceNames, vai mặc định, chống tự nâng quyền.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — RBAC good practices</span><span class="lc-sub">Danh sách quyền nguy hiểm hơn vẻ ngoài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/service-accounts/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Service Accounts</span><span class="lc-sub">ServiceAccount là gì và token được cấp ra sao.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Configure Service Accounts for Pods</span><span class="lc-sub">Tắt automount, gắn SA cho Pod, token theo audience.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/controlling-access/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Controlling Access to the API</span><span class="lc-sub">Thứ tự xác thực, phân quyền, admission.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">kubernetes#71411 — CVE-2018-1002105</span><span class="lc-sub">Thông báo gốc: phạm vi ảnh hưởng và bản vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — NetworkPolicies|||8.2 — NetworkPolicy",
      slug: "k8s-8-2-network-policy",
      type: "LESSON",
      isFreePreview: true,
      description: "Vì sao mạng trong cụm mặc định mở hết, và cách chặn mặc định rồi mở từng đường theo nhãn bằng NetworkPolicy mà không làm gãy DNS hay ứng dụng.",
      content: `${SL('k8s-08-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · NetworkPolicies</span>
<h2>In a fresh cluster every Pod can knock on the database until you lock the door</h2>
<p class="lead">Why can a stranger Pod connect straight to PostgreSQL, and how do you block it while the app keeps working? After this lesson you can write a default deny, open each path by label, and diagnose a sudden loss of network.</p>
<p>You need Node 22 or newer and <code>npm install js-yaml@4</code>. The seven programs run <em>without a cluster</em> (only program 01 needs <code>kubectl</code>); run them from the folder that contains <code>chay/</code>. Section 9 needs the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Outputs come from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1). That kubectl release is out of support; use a supported one.</p>
<p>Three kinds of content, do not mix them: <strong>really run</strong> on the authoring machine (generating manifests, reading YAML), <strong>simulated</strong> in Node (the first output line says so), and <strong>commands for you to type</strong> on your kind cluster (no results printed). Program output is in Vietnamese: QUA = allowed, CHẶN = blocked.</p>
<div class="callout warn"><p><strong>Copy the files before running.</strong> The YAML files appear in sections 1–8; <code>lib.mjs</code> and the programs are in “Full code” near the end. Put them all in <code>chay/k8s-8-2-network-policy/</code>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux &amp; Bash 9.5 — firewalls</a> and <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — publishing ports</a>: a firewall decides which packets pass, and publishing a container port opens a door out of the machine. This lesson does not repeat them. It teaches the firewall <em>between Pods inside the cluster</em>, written with labels instead of IP addresses.</p></div>
<p>A <strong>NetworkPolicy</strong> is a YAML object that says: “this group of Pods may accept connections from whom, and may call where”. <strong>Analogy:</strong> a restaurant chain. On opening day no inner door is locked, so a lost customer can walk into the cash room. A NetworkPolicy is an inner door that opens only for staff with business there, recognised by their job badge (label), not by the seat they occupy (IP).</p>

<h3>1. Everything is open by default</h3>
<p>While a namespace has no NetworkPolicy, all connections into and out of its Pods are allowed. A <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">namespace</a> only groups names; it is <em>not</em> a network wall.</p>
<p>The example is a mini LabFlow in namespace <code>bai-8-2</code>: <code>web</code>, <code>api</code>, <code>worker</code>, <code>postgres</code>, <code>redis</code>. Two Pods play the bad guys: <code>la</code> (a stranger who got in) and <code>gia-mao</code> (an impostor that labelled itself <code>app: prometheus</code>). Namespace <code>bai-8-2-giam-sat</code> (monitoring) has <code>prometheus</code> (collects metrics) and <code>tam</code> (a Pod someone started for a quick test).</p>
<p>The “postgres” and “redis” Pods are only <strong>stand-ins</strong>: busybox serves a tiny HTTP server on that port. We study network paths, so no real database is needed.</p>
<p><strong><code>chay/k8s-8-2-network-policy/app.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-2
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-2-giam-sat
---
apiVersion: v1
kind: Pod
metadata:
  name: web
  namespace: bai-8-2
  labels:
    app: web
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo web &gt; /www/index.html &amp;&amp; exec httpd -f -p 8080 -h /www"]
      ports:
        - name: http
          containerPort: 8080
---
apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: bai-8-2
  labels:
    app: api
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo api &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
      ports:
        - name: http
          containerPort: 3000
---
apiVersion: v1
kind: Pod
metadata:
  name: worker
  namespace: bai-8-2
  labels:
    app: worker
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: postgres
  namespace: bai-8-2
  labels:
    app: postgres
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo postgres &gt; /www/index.html &amp;&amp; exec httpd -f -p 5432 -h /www"]
      ports:
        - name: http
          containerPort: 5432
---
apiVersion: v1
kind: Pod
metadata:
  name: redis
  namespace: bai-8-2
  labels:
    app: redis
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo redis &gt; /www/index.html &amp;&amp; exec httpd -f -p 6379 -h /www"]
      ports:
        - name: http
          containerPort: 6379
---
apiVersion: v1
kind: Pod
metadata:
  name: la
  namespace: bai-8-2
  labels:
    app: la
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: gia-mao
  namespace: bai-8-2
  labels:
    app: prometheus
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: prometheus
  namespace: bai-8-2-giam-sat
  labels:
    app: prometheus
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: tam
  namespace: bai-8-2-giam-sat
  labels:
    app: tam
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: bai-8-2
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: bai-8-2
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: bai-8-2
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: bai-8-2
spec:
  selector:
    app: redis
  ports:
    - port: 6379
      targetPort: 6379</code></pre>
<p>Run program 01. There is no <code>kubectl create networkpolicy</code> command, so policies are written by hand; the program parses every file to be sure the indentation is valid.</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/01-sinh.mjs</code></pre>
<div class="out">$ kubectl create namespace bai-8-2 --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-2
spec: {}
status: {}
app.yaml: Namespace/bai-8-2 Namespace/bai-8-2-giam-sat Pod/web Pod/api Pod/worker Pod/postgres Pod/redis Pod/la Pod/gia-mao Pod/prometheus Pod/tam Service/web Service/api Service/postgres Service/redis
chan-het.yaml: NetworkPolicy/chan-het
dns.yaml: NetworkPolicy/cho-phep-dns
luong.yaml: NetworkPolicy/web NetworkPolicy/api NetworkPolicy/worker NetworkPolicy/postgres NetworkPolicy/redis
giam-sat.yaml: NetworkPolicy/api-cho-giam-sat
giam-sat-hoac.yaml: NetworkPolicy/api-cho-giam-sat
ra-ngoai.yaml: NetworkPolicy/worker-ra-ngoai
xau.yaml: NetworkPolicy/postgres-go-nham NetworkPolicy/redis-mo-toang NetworkPolicy/api-moi-namespace NetworkPolicy/worker-ra-het</div>
<p>Now the key question: with no policy, who reaches what?</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/02-mo-het.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
Số NetworkPolicy: 0
QUA  api → postgres:5432
QUA  la → postgres:5432
QUA  la → redis:6379
QUA  bai-8-2-giam-sat/tam → postgres:5432
QUA  la → ip:203.0.113.10:443</div>
<p>The stranger reaches PostgreSQL. So does a Pod from another namespace. The stranger can also call the Internet, so there is a way to carry data out.</p>
<p><strong>Real situation:</strong> a team project shares one cluster. A teammate tries an unknown image found online. If it scans port 5432, it sees the whole team's database. The PostgreSQL password is then the only barrier.</p>

<h3>2. Who actually blocks the packet?</h3>
<p>Kubernetes only <em>stores</em> a NetworkPolicy. Enforcement belongs to the <strong>CNI plugin</strong> (Container Network Interface, the software that provides Pod networking). The documentation is explicit: creating a NetworkPolicy without a component that implements it <strong>has no effect</strong>. And no error appears.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubectl apply</span><span class="lz-d">You send YAML. The API server validates its shape and stores it in etcd.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The CNI watches</span><span class="lz-d">The network software on each node sees the new object, the Pods and their labels.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Turned into packet rules</span><span class="lz-d">“Label app=api” becomes the IPs currently carrying it, updated continuously.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Drop or pass</span><span class="lz-d">Packets are judged on the node. The application Pod knows nothing about it.</span></div>
</div>
<p>Calico and Cilium are two CNIs that enforce NetworkPolicy. In kind, the default network <code>kindnet</code> enforces NetworkPolicy <strong>since kind v0.24.0</strong> (kind release notes). Older clusters accept the YAML but block nothing. On a company or cloud cluster, ask or read the documentation to confirm enforcement is enabled.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>kubectl get networkpolicy</code> shows a row, so you feel safe.</strong> An existing object does not prove anyone enforces it. Avoid it: after applying a deny rule, try a connection that <em>must be blocked</em>. If it still works, your rule is only a poster on the wall.</p></div>

<h3>3. Reading a NetworkPolicy</h3>
<div class="kv-grid">
<div class="kv"><span class="k">podSelector</span><span class="v">Which Pods the policy applies to, in the policy's own namespace. <code>{}</code> means every Pod there.</span></div>
<div class="kv"><span class="k">policyTypes</span><span class="v">Ingress is traffic into the Pod, Egress is traffic the Pod sends out.</span></div>
<div class="kv"><span class="k">ingress[].from / egress[].to</span><span class="v">The allowed other side, written inside a rule. A rule that exists but has no <code>from</code>/<code>to</code> matches anyone.</span></div>
<div class="kv"><span class="k">ports</span><span class="v">The allowed ports on the destination Pod. A rule without <code>ports</code> means every port.</span></div>
</div>
<p>Four rules let you read any policy:</p>
<ul>
<li>A Pod is <strong>isolated</strong> in a direction when at least one policy selects it and lists that direction. If nobody selects it, that direction is open.</li>
<li>Once isolated, only what is listed gets through.</li>
<li>Policies <strong>only add up</strong>. There is no “deny” rule and no priority order. Adding a policy only opens more doors.</li>
<li>Reply packets of an allowed connection are allowed automatically. No rule for the way back.</li>
</ul>
<p>If you omit <code>policyTypes</code>, Kubernetes fills it in: always Ingress, plus Egress when the policy has an <code>egress</code> section. Write it explicitly so readers need not guess.</p>
<p><strong>Two kinds of “empty” with opposite meanings.</strong> Ask first: <em>is there any rule in the list?</em> <code>ingress</code> is a list of rules, and each <code>-</code> is one allow rule. A list with no rule lets nobody in. A rule with no condition (<code>{}</code>) matches everyone. Compare these four <code>spec</code> fragments (read them one by one, do not apply the whole block):</p>
<pre><code class="language-yaml"># 1. no ingress: nobody is allowed
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
# 2. empty list: nobody either
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress: []
---
# 3. one empty rule: everyone
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
    - {}
---
# 4. ports but no from: every source, port 3000 only
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
    - ports:
        - port: 3000</code></pre>
<table><thead><tr><th>You write</th><th>Rules</th><th>Who gets in</th><th>Which ports</th></tr></thead><tbody>
<tr><td>no <code>ingress</code></td><td>0</td><td>nobody</td><td>none</td></tr>
<tr><td><code>ingress: []</code></td><td>0</td><td>nobody</td><td>none</td></tr>
<tr><td><code>ingress: [{}]</code></td><td>1</td><td>every source</td><td>every port</td></tr>
<tr><td>a rule with only <code>ports: [{port: 3000}]</code></td><td>1</td><td>every source</td><td>TCP 3000</td></tr>
</tbody></table>
<p>Outgoing traffic works the same way with <code>egress</code> and <code>to</code>, when <code>policyTypes</code> includes <code>Egress</code>. The table describes one policy on its own; another policy selecting the same Pod still adds openings.</p>
<p><strong>What if…</strong> you want “open api to everyone except Pod <code>la</code>”? Standard NetworkPolicy cannot express it. Think the other way round: block everything, then list who may enter.</p>

<h3>4. Block everything first, then open DNS</h3>
<p><strong><code>chay/k8s-8-2-network-policy/chan-het.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: chan-het
  namespace: bai-8-2
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress</code></pre>
<p>There is no <code>ingress</code> or <code>egress</code> section: select every Pod, allow nothing. This is a <strong>default deny</strong>. It covers only namespace <code>bai-8-2</code>; every namespace needs its own.</p>
<p>Blocking egress also blocks <strong>DNS</strong> (the system that turns names into IPs). A Pod can no longer ask CoreDNS “where is <code>postgres</code>?”. So the second rule opens exactly port 53 to the CoreDNS Pods, UDP and TCP:</p>
<p><strong><code>chay/k8s-8-2-network-policy/dns.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: cho-phep-dns
  namespace: bai-8-2
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53</code></pre>
<p><code>kubernetes.io/metadata.name</code> is a label the control plane sets on every namespace, with the namespace name as value. <code>k8s-app: kube-dns</code> is the usual label of CoreDNS Pods; verify it on your cluster with the command in section 9.</p>
<div class="callout warn"><p><strong>Clusters with NodeLocal DNSCache.</strong> This is a DNS cache running on every node, so a Pod may send its DNS queries to a link-local address (range <code>169.254.0.0/16</code>) on the node, and a rule selecting <code>k8s-app: kube-dns</code> Pods may not be enough. If you opened DNS exactly as above and names still fail, look at <code>/etc/resolv.conf</code> in the Pod and read the NodeLocal DNSCache and CNI documentation; you may have to add an <code>ipBlock</code> for that address, still on port 53 UDP and TCP. Note: when kube-proxy runs in iptables mode, <code>resolv.conf</code> may still show the DNS Service IP even though the node cache is answering, so also check whether <code>kube-system</code> has <code>node-local-dns</code> Pods.</p></div>

<h3>5. Open each path by label</h3>
<p>Before writing YAML, draw who needs to call whom:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">outside → web (8080)</div><div class="lz-nsub">The front door: open to any source.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web → api (3000)</div><div class="lz-nsub">Web may call api only, never the data stores.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">api → postgres (5432), redis (6379)</div><div class="lz-nsub">Api reads and writes data and cache.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">worker → postgres, redis</div><div class="lz-nsub">Nobody connects into the worker.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">giam-sat/prometheus → api (3000)</div><div class="lz-nsub">A guest from another namespace, exactly one Pod.</div></div></div>
</div>
<p>A connection from Pod A to Pod B passes <strong>two doors</strong>: A's egress <em>and</em> B's ingress. <code>chan-het</code> locked both, so every path must be opened at both ends.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Door 1</span><span class="lz-t">Egress of api</span><span class="lz-d">May api call postgres:5432?</span></div>
<div class="lz-step"><span class="lz-k">Path</span><span class="lz-t">Packet crosses the Pod network</span><span class="lz-d">Only if door 1 is open.</span></div>
<div class="lz-step"><span class="lz-k">Door 2</span><span class="lz-t">Ingress of postgres</span><span class="lz-d">Does postgres accept api? Both must say yes.</span></div>
</div>
<p><strong><code>chay/k8s-8-2-network-policy/luong.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - ports:
        - port: 8080
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: redis
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 6379</code></pre>
<p>Program 03 adds one layer at a time and retries the same four connections. “lỗi TRA TÊN” = name lookup fails, “nối được” = connects, “KHÔNG nối được” = cannot connect:</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/03-tung-buoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/

A. chưa có gì
  web → api:3000           nối được
  api → postgres:5432      nối được
  worker → redis:6379      nối được
  la → postgres:5432       nối được

B. chan-het
  web → api:3000           lỗi TRA TÊN
  api → postgres:5432      lỗi TRA TÊN
  worker → redis:6379      lỗi TRA TÊN
  la → postgres:5432       lỗi TRA TÊN

C. chan-het + dns
  web → api:3000           tra được tên, KHÔNG nối được
  api → postgres:5432      tra được tên, KHÔNG nối được
  worker → redis:6379      tra được tên, KHÔNG nối được
  la → postgres:5432       tra được tên, KHÔNG nối được

D. thêm luong
  web → api:3000           nối được
  api → postgres:5432      nối được
  worker → redis:6379      nối được
  la → postgres:5432       tra được tên, KHÔNG nối được

Bỏ riêng policy "postgres", thử api → postgres:5432
  chiều ra của api:      cho (luật của api)
  chiều vào của postgres: không (bị cô lập bởi chan-het)
  kết quả: KHÔNG nối được</div>
<p>Read from top to bottom. In B everything already fails at the name lookup, as <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a> announced. In C names resolve but connections do not pass. In D the three needed paths work and the stranger stays blocked. The last block: open one end, forget the other, and it still cannot connect.</p>
<div class="callout warn"><p><strong>A Job is a Pod too.</strong> A migration Job (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>) or a backup Job has its own labels. After a default deny it is blocked until you add a path for those labels.</p></div>

<h3>6. One dash turns AND into OR</h3>
<p>Two selectors describe the other side: <code>namespaceSelector</code> (namespaces by label) and <code>podSelector</code> (Pods by label). The next two files differ by exactly <strong>one <code>-</code></strong>.</p>
<p><strong><code>chay/k8s-8-2-network-policy/giam-sat.yaml</code></strong> — one element, both conditions must hold (AND):</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-cho-giam-sat
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: bai-8-2-giam-sat
          podSelector:
            matchLabels:
              app: prometheus
      ports:
        - port: 3000</code></pre>
<p><strong><code>chay/k8s-8-2-network-policy/giam-sat-hoac.yaml</code></strong> — two elements, either one is enough (OR):</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-cho-giam-sat
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: bai-8-2-giam-sat
        - podSelector:
            matchLabels:
              app: prometheus
      ports:
        - port: 3000</code></pre>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/04-va-hoac.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/

giam-sat.yaml: from có 1 phần tử
  cửa vào của api QUA   bai-8-2-giam-sat/prometheus
  cửa vào của api CHẶN  bai-8-2-giam-sat/tam
  cửa vào của api CHẶN  gia-mao
  cửa vào của api CHẶN  la

giam-sat-hoac.yaml: from có 2 phần tử
  cửa vào của api QUA   bai-8-2-giam-sat/prometheus
  cửa vào của api QUA   bai-8-2-giam-sat/tam
  cửa vào của api QUA   gia-mao
  cửa vào của api CHẶN  la</div>
<p>The OR version lets in two uninvited callers. <code>tam</code> gets in as “any Pod of the monitoring namespace”. <code>gia-mao</code> gets in because a lone <code>podSelector</code> looks only inside <em>the policy's namespace</em>, which is <code>bai-8-2</code>. (The program checks only api's entrance; on a cluster <code>gia-mao</code> is also stopped by its own egress.)</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">podSelector only</span><span class="lz-v">Matching Pods in the policy's own namespace.</span></div>
<div class="lz-layer"><span class="lz-k">namespaceSelector only</span><span class="lz-v">All Pods in matching namespaces.</span></div>
<div class="lz-layer"><span class="lz-k">Both in one element</span><span class="lz-v">Matching Pods AND inside matching namespaces.</span></div>
<div class="lz-layer"><span class="lz-k">ipBlock</span><span class="lz-v">By IP range, for destinations outside the cluster.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a dash before <code>podSelector</code> to “line things up”.</strong> The YAML stays valid, the API server accepts it, the app keeps working. Only the door is wider. Avoid it: write tests that include “must be blocked” lines (section 8) and read the result back with <code>kubectl describe networkpolicy</code>.</p></div>

<h3>7. Which port? And the way out of the cluster</h3>
<p>The <code>api</code> <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service</a> listens on 80 and forwards to Pod port 3000. A policy must name the <strong>Pod port</strong> (3000), not the Service port (80). The port name declared in the Pod (<code>http</code>) works too.</p>
<p>Destinations <em>outside the cluster</em> have no labels, so we use <code>ipBlock</code>. Ranges are written as CIDR (e.g. <code>10.0.0.0/8</code> is every address starting with 10; see <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">private ranges</a>). The LabFlow worker must call a mail API over HTTPS:</p>
<p><strong><code>chay/k8s-8-2-network-policy/ra-ngoai.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker-ra-ngoai
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              - 10.0.0.0/8
              - 172.16.0.0/12
              - 192.168.0.0/16
              - 169.254.0.0/16
      ports:
        - port: 443</code></pre>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/05-cong-va-ra-ngoai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/

Cổng nào ghi trong policy? Service api: port 80 → targetPort 3000
  ghi port: 80    CHẶN
  ghi port: 3000  QUA 
  ghi port: http  QUA 

worker đi ra ngoài — chưa có ra-ngoai.yaml
  CHẶN 203.0.113.10:443     API gửi mail (địa chỉ ví dụ)
  CHẶN 203.0.113.10:25      cùng máy, cổng 25
  CHẶN 169.254.169.254:80   địa chỉ metadata của cloud
  CHẶN 10.0.0.5:443         máy trong mạng riêng

worker đi ra ngoài — có ra-ngoai.yaml
  QUA  203.0.113.10:443     API gửi mail (địa chỉ ví dụ)
  CHẶN 203.0.113.10:25      cùng máy, cổng 25
  CHẶN 169.254.169.254:80   địa chỉ metadata của cloud
  CHẶN 10.0.0.5:443         máy trong mạng riêng</div>
<p><strong>Read the <code>169.254.169.254:80</code> line correctly.</strong> The metadata services of the popular clouds listen for HTTP on port 80. Here it is blocked because the rule only opens port 443. <code>except 169.254.0.0/16</code> keeps it blocked even if you later add port 80 to this same rule. <code>except</code> is not a deny: if another rule or policy allows that address, it is open, because policies only add up.</p>
<p><strong>Attacker's view:</strong> <code>169.254.169.254</code> is an internal address many clouds use to hand out virtual machine information, sometimes including temporary keys. An attacker tricks the app into calling it, a technique called <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a> (making the server fetch data for you). Blocking egress is one layer of defence. It does not replace URL checks in code or the provider's metadata settings.</p>
<p>Two limits. <code>ipBlock</code> knows no <em>domain names</em>: if an external service changes IPs, a narrow IP rule breaks. And source or destination addresses may be rewritten by NAT on the way, so behaviour with <code>ipBlock</code> depends on the CNI and cloud. The example covers IPv4 only.</p>

<h3>8. Test it as code and review before merging</h3>
<p>Write your intent as a “must pass / must block” table and let the machine compare. People forget the second half: only <em>must block</em> lines catch a door that is too wide (“phải qua” = must pass, “phải chặn” = must block).</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/06-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
ĐẠT  phải qua   web → api:3000
ĐẠT  phải qua   api → postgres:5432
ĐẠT  phải qua   api → redis:6379
ĐẠT  phải qua   worker → postgres:5432
ĐẠT  phải qua   worker → redis:6379
ĐẠT  phải qua   bai-8-2-giam-sat/prometheus → api:3000
ĐẠT  phải qua   worker → ip:203.0.113.10:443
ĐẠT  phải chặn  web → postgres:5432
ĐẠT  phải chặn  la → postgres:5432
ĐẠT  phải chặn  la → redis:6379
ĐẠT  phải chặn  postgres → ip:203.0.113.10:443
ĐẠT  phải chặn  gia-mao → api:3000
ĐẠT  phải chặn  bai-8-2-giam-sat/tam → api:3000
13/13 đạt</div>
<p>Some mistakes are accepted by the API server in silence. The worst is a mistyped label: the policy selects <em>no Pod</em>. The file <code>xau.yaml</code> collects four such mistakes:</p>
<p><strong><code>chay/k8s-8-2-network-policy/xau.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres-go-nham
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: postgre
  policyTypes:
    - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis-mo-toang
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: redis
  ingress:
    - {}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-moi-namespace
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  ingress:
    - from:
        - namespaceSelector: {}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker-ra-het
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0</code></pre>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/07-soat.mjs</code></pre>
<div class="out">Bộ soát tĩnh do bài này viết (không phải công cụ của Kubernetes)

bộ của bài: 0 cảnh báo

xau.yaml: 5 cảnh báo
  - postgres-go-nham: podSelector không khớp Pod nào
  - redis-mo-toang: luật ingress rỗng = mở cho tất cả
  - api-moi-namespace: namespaceSelector rỗng = mọi namespace
  - worker-ra-het: ipBlock 0.0.0.0/0 không có except
  - namespace bai-8-2: thiếu chặn mặc định chiều vào</div>
<p><strong>A real incident with the same lesson (not about NetworkPolicy):</strong> Reddit's “Pi-Day” outage of 14 March 2023, told in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Start here 2/2</a>. Calico network configuration selected nodes by a label that no longer existed after the upgrade to 1.24. Lesson: a label selector raises no error when the label disappears; it silently stops matching. When you rename a label, find every selector that uses it.</p>

<h3>9. Step by step on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>, with kind v0.24.0 or newer. Step 1: start the app and test it with no rules.</p>
<pre><code class="language-bash">kind version
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl apply -f chay/k8s-8-2-network-policy/app.yaml
kubectl wait --for=condition=Ready pod --all -n bai-8-2 --timeout=120s
kubectl wait --for=condition=Ready pod --all -n bai-8-2-giam-sat --timeout=120s
kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a kind version of 0.24.0 or newer; the second command lists Running CoreDNS Pods (if it lists none, fix the label in <code>dns.yaml</code>); both <code>wait</code> commands report the conditions met; the last command prints <code>postgres</code>. <strong>Done when</strong> Pod <code>la</code> reads an answer from the “database”.</p></div>
<p>Step 2: lock, then open layer by layer. Run the same test after each apply.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-2-network-policy/chan-het.yaml
kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
kubectl apply -f chay/k8s-8-2-network-policy/dns.yaml
kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
kubectl apply -f chay/k8s-8-2-network-policy/luong.yaml
kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
kubectl exec -n bai-8-2 web -- wget -qO- -T 3 http://api
kubectl exec -n bai-8-2 worker -- wget -qO- -T 3 http://redis:6379
kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after <code>chan-het</code> the command fails with a message about resolving the name; after <code>dns</code> it still fails but now as a timeout (the exact symptom depends on the CNI); after <code>luong</code> three commands print <code>postgres</code>, <code>api</code>, <code>redis</code>, while the command from <code>la</code> fails. A rule may take a few seconds to take effect. <strong>Done when</strong> exactly three paths work and <code>la</code> is blocked.</p></div>
<p>Step 3: a guest from another namespace, then “steal the badge”.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-2-network-policy/giam-sat.yaml
kubectl exec -n bai-8-2-giam-sat prometheus -- wget -qO- -T 3 http://api.bai-8-2
kubectl exec -n bai-8-2-giam-sat tam -- wget -qO- -T 3 http://api.bai-8-2
kubectl describe networkpolicy api-cho-giam-sat -n bai-8-2
kubectl label pod la -n bai-8-2 app=api --overwrite
kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432
kubectl label pod la -n bai-8-2 app=la --overwrite</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>prometheus</code> prints <code>api</code> and <code>tam</code> fails; <code>describe</code> shows NamespaceSelector and PodSelector inside one source block; after <code>la</code> is labelled <code>app=api</code> it can read <code>postgres</code>. <strong>Done when</strong> you can explain why changing one label changes network rights. (While wearing that label, <code>la</code> also becomes an endpoint of the <code>api</code> Service although it serves nothing, so give the label back.)</p></div>

<h3>10. “The network just died”: diagnose in order</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the name resolve?</span><span class="lz-d">No: check the egress rule to port 53 and CoreDNS; with NodeLocal DNSCache, see the note in section 4.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Is the source isolated for egress?</span><span class="lz-d">Yes: does a rule allow this destination and this Pod port?</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Is the destination isolated for ingress?</span><span class="lz-d">Yes: does a rule accept the source's label and namespace?</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Do the real labels match?</span><span class="lz-d">Compare <code>kubectl get pods --show-labels</code> with each selector.</span></div>
<div class="lz-step"><span class="lz-k">Question 5</span><span class="lz-t">Not the network at all?</span><span class="lz-d">App not listening, Service with no endpoints, wrong password.</span></div>
</div>
<pre><code class="language-bash">kubectl get networkpolicy -n bai-8-2
kubectl describe networkpolicy postgres -n bai-8-2
kubectl get pods -n bai-8-2 --show-labels
kubectl get endpointslices -n bai-8-2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the list of policies with their Pod selectors; a description naming the allowed ports and sources; the <code>app</code> label of each Pod; endpoint addresses for each Service. <strong>Done when</strong> you can point at the rule line that allows <code>api → postgres</code>. Clean up: <code>kubectl delete namespace bai-8-2 bai-8-2-giam-sat</code>.</p></div>
<p>Two things confuse people while diagnosing. First, whether a policy change cuts an <em>already open</em> connection depends on the CNI; test with a new connection. Second, a new Pod may be isolated before its allow rules are applied, so the application must retry its database connection.</p>

<h3>11. What NetworkPolicy cannot do</h3>
<ul>
<li>No <strong>encryption</strong>: allowed traffic travels exactly as before. TLS between services is a separate job.</li>
<li>It knows nothing about HTTP paths, users or tokens. Opening port 3000 opens it for every request.</li>
<li>No targeting by Service name or domain name, and no cluster-wide rule.</li>
<li>No logging of blocked connections (some CNIs add their own feature).</li>
<li>It does not block traffic between a Pod and the node it runs on: the documentation says that is always allowed.</li>
<li>For <code>hostNetwork: true</code> Pods (using the node's network directly) behaviour is undefined. The same for protocols other than TCP, UDP, SCTP (e.g. the ICMP of <code>ping</code>), so do not test with <code>ping</code>.</li>
</ul>
<p><strong>Attacker's view:</strong> rules rely on labels, so whoever can create Pods or edit labels in the namespace can call themselves <code>api</code>. Lock that with <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC</a>. <code>kubectl exec</code> and <code>port-forward</code> go through the API server and kubelet; they are governed by RBAC, not by NetworkPolicy. And a tight network still needs passwords on PostgreSQL and Redis: an attacker who owns <code>api</code> already stands inside the door.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">RBAC (lesson 8.1)</span><span class="lz-v">Who may create Pods, edit labels, edit NetworkPolicies.</span></div>
<div class="lz-layer"><span class="lz-k">Pod Security (lesson 8.3)</span><span class="lz-v">Pods may not demand dangerous rights such as using the node's network.</span></div>
<div class="lz-layer"><span class="lz-k">NetworkPolicy (this lesson)</span><span class="lz-v">Whom a running Pod can talk to.</span></div>
<div class="lz-layer"><span class="lz-k">Application and data</span><span class="lz-v">Passwords, TLS, user authorisation.</span></div>
</div>
<p>Deeper cluster security will be covered in <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-8-2-network-policy">Cloud &amp; Container Security 8.2</a> (still being written).</p>

<h3>12. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Accept and store the NetworkPolicy. They block no packet.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">CNI on each node (kind: kindnet)</div><div class="lz-nsub">The real doorkeeper: turns policies into packet rules.</div></div></div>
<div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Rewrites the Service address into a Pod address. Hence rules use Pod ports.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">The destination you must open on port 53 after blocking egress.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet</div><div class="lz-nsub">Runs Pods and probes from the node itself. The scheduler plays no part here.</div></div></div>
</div>

<h3>cuongthai.com: how Compose does it, and when you need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS. The equivalent needs no Kubernetes: separate <strong>Compose networks</strong> (only the backend shares a network with PostgreSQL and Redis), no published database ports, and the machine's firewall (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3</a>). For one operator and a few containers that is reasonable.</p>
<p>NetworkPolicy pays off when several teams or apps share a cluster, when you run third-party images, or when a customer requires network isolation and audits it.</p>
<div class="note-ct">Real incident on 10/10/2026: tests run on a personal machine with the real R2 key put test junk into the production bucket and sent real email outside. NetworkPolicy would <strong>not</strong> have stopped it, because the tests did not run in a cluster. What does stop it is a storage and email “sandbox” for non-production. Only if tests ran <em>inside</em> a namespace with default-deny egress would the network add another barrier.</div>

<h3>How it is done at a company</h3>
<ul>
<li>Policies live in Git next to the app manifests and change through pull requests. Reviewers look hard at the <code>-</code> inside <code>from</code> and at every line opening to the outside.</li>
<li>Each new namespace receives a default deny and a DNS rule from a shared template (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize</a> or Helm), delivered by CI or GitOps, not by hand-typed <code>kubectl apply</code> on production.</li>
<li>On a live cluster it is rolled out in steps: record existing paths, write allow rules, apply the whole set on staging, run connectivity tests, then move to production. Remember: the first allow rule is also the moment blocking starts; apply the full set of paths needed in that direction and try it on staging first. For example, applying <code>dns.yaml</code> alone cuts every outgoing path of every Pod in the namespace except DNS.</li>
<li>The runbook contains the diagnosis tree of section 10 and the rollback: revert the commit <em>and</em> make sure the object is deleted (GitOps with prune enabled, or <code>kubectl delete networkpolicy &lt;name&gt; -n &lt;ns&gt;</code>), then check with <code>kubectl get networkpolicy -n &lt;ns&gt;</code>. After a plain revert followed by <code>kubectl apply -f</code> or Kustomize without prune, the policy stays in the cluster and keeps blocking. Delete every policy that change added: if you remove only the default deny while allow rules remain, the Pods they select are still isolated.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher — “By default, can two Pods in two namespaces call each other?”</strong> Model answer: Yes. A namespace does not block traffic. Blocking needs a NetworkPolicy and a CNI that enforces it. <em>Follow-up:</em> why is traffic still flowing after creating a policy? Maybe the CNI does not enforce it, or the podSelector matches no Pod. <em>Common mistake:</em> “different namespaces are isolated automatically”.</p>
<p><strong>1–2 years — “After a default deny the app cannot resolve names. Why?”</strong> Model answer: egress to CoreDNS is blocked too; allow UDP and TCP 53. <em>Follow-up:</em> DNS is open but it still cannot connect? You need egress at the source and ingress at the destination. <em>Common mistake:</em> going off to fix CoreDNS.</p>
<p><strong>1–2 years — “Two policies select one Pod, one wide, one narrow. Which wins?”</strong> Model answer: neither; the result is the union. <em>Follow-up:</em> then how do you narrow access? Edit or delete the wide policy. <em>Common mistake:</em> “the newer one overrides”.</p>
<p><strong>3+ years — “How do you introduce default deny into a running cluster?”</strong> Model answer: confirm the CNI, map the flows, write allow rules first, knowing that the first allow rule is also the moment blocking starts: apply the full set of paths needed in that direction and try it on staging first, including Jobs, probes, monitoring and DNS; go namespace by namespace with a way back. <em>Follow-up:</em> limits of NetworkPolicy? No encryption, no HTTP awareness, no deny rules; for more, look at CNI-specific features or a service mesh. <em>Common mistake:</em> applying it to every namespace at once at peak hour.</p>

<h3>Full code</h3>
<p><strong><code>lib.mjs</code></strong> — the evaluator. It keeps: per-direction isolation, additivity, both ends must allow, AND/OR, ipBlock with except, numeric ports, named ports and <code>endPort</code>. It skips: reply packets, node traffic, NAT, <code>hostNetwork</code>, rule propagation delay, ipBlock aimed at Pod IPs, IPv6; there is no real network.</p>
<pre><code class="language-javascript">// A tiny NetworkPolicy evaluator. It reads the very YAML files of this lesson.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const HERE = fileURLToPath(new URL('.', import.meta.url));
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/';
export const load = (files, dir = HERE) =&gt;
  files.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(dir, f), 'utf8'))).filter(Boolean);

const NS = 'bai-8-2';
export const pods = load(['app.yaml']).filter((o) =&gt; o.kind === 'Pod');
// Assumption of the simulation: one CoreDNS Pod with the usual label.
pods.push({ metadata: { name: 'coredns', namespace: 'kube-system', labels: { 'k8s-app': 'kube-dns' } }, spec: { containers: [{}] } });

// "api" = Pod in bai-8-2; "namespace/name" = Pod elsewhere; "ip:1.2.3.4" = outside the cluster.
export const find = (id) =&gt; {
  if (id.startsWith('ip:')) return { ip: id.slice(3) };
  const [ns, name] = id.includes('/') ? id.split('/') : [NS, id];
  const pod = pods.find((p) =&gt; p.metadata.namespace === ns &amp;&amp; p.metadata.name === name);
  if (!pod) throw new Error(&#96;không có Pod &#36;{id}&#96;);
  return pod;
};

export const match = (selector, labels = {}) =&gt;
  Object.entries(selector.matchLabels ?? {}).every(([k, v]) =&gt; labels[k] === v) &amp;&amp;
  (selector.matchExpressions ?? []).every(({ key, operator, values }) =&gt; {
    if (operator === 'In') return values.includes(labels[key]);
    if (operator === 'NotIn') return !values.includes(labels[key]);
    if (operator === 'Exists') return key in labels;
    return !(key in labels); // DoesNotExist
  });

const toInt = (ip) =&gt; ip.split('.').reduce((n, part) =&gt; n * 256 + Number(part), 0);
const inCidr = (ip, cidr) =&gt; {
  const [base, bits] = cidr.split('/');
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
};

export const peerMatches = (peer, other, policyNs) =&gt; {
  if (peer.ipBlock) {
    return Boolean(other.ip) &amp;&amp; inCidr(other.ip, peer.ipBlock.cidr) &amp;&amp;
      !(peer.ipBlock.except ?? []).some((c) =&gt; inCidr(other.ip, c));
  }
  if (other.ip) return false;
  const { namespace, labels } = other.metadata;
  // Without namespaceSelector, a podSelector only looks inside the policy's own namespace.
  const nsOk = peer.namespaceSelector
    ? match(peer.namespaceSelector, { 'kubernetes.io/metadata.name': namespace })
    : namespace === policyNs;
  return nsOk &amp;&amp; (!peer.podSelector || match(peer.podSelector, labels));
};

// Ports are the ports of the destination POD, not of the Service.
const portMatches = (rule, port, protocol, dst) =&gt; {
  if ((rule.protocol ?? 'TCP') !== protocol) return false;
  if (rule.port === undefined) return true;
  if (typeof rule.port === 'string') {
    return (dst.spec?.containers ?? []).some((c) =&gt; (c.ports ?? []).some((p) =&gt; p.name === rule.port &amp;&amp; p.containerPort === port));
  }
  return port &gt;= rule.port &amp;&amp; port &lt;= (rule.endPort ?? rule.port);
};

export const typesOf = (np) =&gt; np.spec.policyTypes ?? ['Ingress', ...(np.spec.egress ? ['Egress'] : [])];

// One direction of one connection, seen from &#96;pod&#96;.
export const check = (policies, direction, pod, other, dst, port, protocol) =&gt; {
  const selecting = policies.filter((np) =&gt;
    np.metadata.namespace === pod.metadata.namespace &amp;&amp;
    match(np.spec.podSelector, pod.metadata.labels) &amp;&amp;
    typesOf(np).includes(direction));
  if (selecting.length === 0) return { ok: true, why: 'không bị cô lập' };
  const field = direction === 'Ingress' ? 'ingress' : 'egress';
  const side = direction === 'Ingress' ? 'from' : 'to';
  // Policies only add up: one matching rule anywhere is enough.
  for (const np of selecting) {
    for (const rule of np.spec[field] ?? []) {
      const peerOk = !rule[side]?.length || rule[side].some((p) =&gt; peerMatches(p, other, np.metadata.namespace));
      const portOk = !rule.ports?.length || rule.ports.some((p) =&gt; portMatches(p, port, protocol, dst));
      if (peerOk &amp;&amp; portOk) return { ok: true, why: &#96;luật của &#36;{np.metadata.name}&#96; };
    }
  }
  return { ok: false, why: &#96;bị cô lập bởi &#36;{selecting.map((n) =&gt; n.metadata.name).join(', ')}&#96; };
};

// A connection needs BOTH ends: egress of the source and ingress of the destination.
export const connect = (policies, from, to, port, protocol = 'TCP') =&gt; {
  const src = find(from);
  const dst = find(to);
  const egress = src.ip ? { ok: true } : check(policies, 'Egress', src, dst, dst, port, protocol);
  const ingress = dst.ip ? { ok: true } : check(policies, 'Ingress', dst, src, dst, port, protocol);
  return { ok: egress.ok &amp;&amp; ingress.ok, egress, ingress };
};

export const canResolve = (policies, from) =&gt; connect(policies, from, 'kube-system/coredns', 53, 'UDP').ok;
export const mark = (ok) =&gt; (ok ? 'QUA ' : 'CHẶN');</code></pre>
<p><strong><code>01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — there is no "kubectl create networkpolicy": you write the YAML by hand. Parse every file back.
import { execFileSync } from 'node:child_process';
import { load } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
console.log('$ kubectl create namespace bai-8-2 --dry-run=client -o yaml');
process.stdout.write(execFileSync('kubectl', ['create', 'namespace', 'bai-8-2', '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' }));

const files = ['app.yaml', 'chan-het.yaml', 'dns.yaml', 'luong.yaml', 'giam-sat.yaml', 'giam-sat-hoac.yaml', 'ra-ngoai.yaml', 'xau.yaml'];
for (const file of files) {
  const names = load([file]).map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;);
  console.log(&#96;&#36;{file}: &#36;{names.join(' ')}&#96;);
}</code></pre>
<p><strong><code>02-mo-het.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — no NetworkPolicy at all: who reaches what?
import { HEADER, connect, mark } from './lib.mjs';

console.log(HEADER);
console.log('Số NetworkPolicy: 0');
const tries = [
  ['api', 'postgres', 5432],
  ['la', 'postgres', 5432],
  ['la', 'redis', 6379],
  ['bai-8-2-giam-sat/tam', 'postgres', 5432],
  ['la', 'ip:203.0.113.10', 443],
];
for (const [from, to, port] of tries) {
  const r = connect([], from, to, port);
  console.log(&#96;&#36;{mark(r.ok)} &#36;{from} → &#36;{to}:&#36;{port}&#96;);
}</code></pre>
<p><strong><code>03-tung-buoc.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — add the policies one layer at a time and watch the same connections change.
import { HEADER, load, connect, canResolve } from './lib.mjs';

const stages = [
  ['A. chưa có gì', []],
  ['B. chan-het', ['chan-het.yaml']],
  ['C. chan-het + dns', ['chan-het.yaml', 'dns.yaml']],
  ['D. thêm luong', ['chan-het.yaml', 'dns.yaml', 'luong.yaml']],
];
const tries = [['web', 'api', 3000], ['api', 'postgres', 5432], ['worker', 'redis', 6379], ['la', 'postgres', 5432]];

console.log(HEADER);
for (const [title, files] of stages) {
  const policies = load(files);
  console.log(&#96;&#92;n&#36;{title}&#96;);
  for (const [from, to, port] of tries) {
    const dns = canResolve(policies, from);
    const r = connect(policies, from, to, port);
    const result = !dns ? 'lỗi TRA TÊN' : r.ok ? 'nối được' : 'tra được tên, KHÔNG nối được';
    console.log(&#96;  &#36;{&#96;&#36;{from} → &#36;{to}:&#36;{port}&#96;.padEnd(24)} &#36;{result}&#96;);
  }
}

// Only one side open: the egress of api allows it, the ingress of postgres does not.
const half = load(['chan-het.yaml', 'dns.yaml', 'luong.yaml']).filter((np) =&gt; np.metadata.name !== 'postgres');
const r = connect(half, 'api', 'postgres', 5432);
console.log('&#92;nBỏ riêng policy "postgres", thử api → postgres:5432');
console.log(&#96;  chiều ra của api:      &#36;{r.egress.ok ? 'cho' : 'không'} (&#36;{r.egress.why})&#96;);
console.log(&#96;  chiều vào của postgres: &#36;{r.ingress.ok ? 'cho' : 'không'} (&#36;{r.ingress.why})&#96;);
console.log(&#96;  kết quả: &#36;{r.ok ? 'nối được' : 'KHÔNG nối được'}&#96;);</code></pre>
<p><strong><code>04-va-hoac.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — one dash changes AND into OR. Compare who gets into the api Pod.
import { HEADER, load, connect, mark } from './lib.mjs';

const base = ['chan-het.yaml', 'dns.yaml', 'luong.yaml'];
const callers = ['bai-8-2-giam-sat/prometheus', 'bai-8-2-giam-sat/tam', 'gia-mao', 'la'];

console.log(HEADER);
for (const file of ['giam-sat.yaml', 'giam-sat-hoac.yaml']) {
  const policies = load([...base, file]);
  const rule = policies.at(-1).spec.ingress[0];
  console.log(&#96;&#92;n&#36;{file}: from có &#36;{rule.from.length} phần tử&#96;);
  for (const caller of callers) {
    // gia-mao and la sit in bai-8-2, where egress is locked: look at the api side only.
    const r = connect(policies, caller, 'api', 3000);
    console.log(&#96;  cửa vào của api &#36;{mark(r.ingress.ok)}  &#36;{caller}&#96;);
  }
}</code></pre>
<p><strong><code>05-cong-va-ra-ngoai.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — two classic mistakes about ports, then egress to the outside world with ipBlock.
import { HEADER, load, connect, mark } from './lib.mjs';

const base = ['chan-het.yaml', 'dns.yaml', 'luong.yaml'];
console.log(HEADER);

console.log('&#92;nCổng nào ghi trong policy? Service api: port 80 → targetPort 3000');
for (const port of [80, 3000, 'http']) {
  const policies = load(base);
  for (const np of policies) {
    if (np.metadata.name === 'api') np.spec.ingress[0].ports = [{ port }];
    if (np.metadata.name === 'web') np.spec.egress[0].ports = [{ port }];
  }
  // kube-proxy has already rewritten the packet: it arrives at Pod port 3000.
  const r = connect(policies, 'web', 'api', 3000);
  console.log(&#96;  ghi port: &#36;{String(port).padEnd(5)} &#36;{mark(r.ok)}&#96;);
}

const targets = [['203.0.113.10', 443, 'API gửi mail (địa chỉ ví dụ)'], ['203.0.113.10', 25, 'cùng máy, cổng 25'],
  ['169.254.169.254', 80, 'địa chỉ metadata của cloud'], ['10.0.0.5', 443, 'máy trong mạng riêng']];
for (const [title, files] of [['chưa có ra-ngoai.yaml', base], ['có ra-ngoai.yaml', [...base, 'ra-ngoai.yaml']]]) {
  console.log(&#96;&#92;nworker đi ra ngoài — &#36;{title}&#96;);
  const policies = load(files);
  for (const [ip, port, note] of targets) {
    console.log(&#96;  &#36;{mark(connect(policies, 'worker', &#96;ip:&#36;{ip}&#96;, port).ok)} &#36;{&#96;&#36;{ip}:&#36;{port}&#96;.padEnd(20)} &#36;{note}&#96;);
  }
}</code></pre>
<p><strong><code>06-kiem.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — the intended network, written as a test. Usage: node 06-kiem.mjs [folder-with-your-copy]
import { HERE, HEADER, load, connect } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
const policies = load(['chan-het.yaml', 'dns.yaml', 'luong.yaml', 'giam-sat.yaml', 'ra-ngoai.yaml'], dir);
const expected = [
  ['web', 'api', 3000, true],
  ['api', 'postgres', 5432, true],
  ['api', 'redis', 6379, true],
  ['worker', 'postgres', 5432, true],
  ['worker', 'redis', 6379, true],
  ['bai-8-2-giam-sat/prometheus', 'api', 3000, true],
  ['worker', 'ip:203.0.113.10', 443, true],
  ['web', 'postgres', 5432, false],
  ['la', 'postgres', 5432, false],
  ['la', 'redis', 6379, false],
  ['postgres', 'ip:203.0.113.10', 443, false],
  ['gia-mao', 'api', 3000, false],
  ['bai-8-2-giam-sat/tam', 'api', 3000, false],
];

console.log(HEADER);
let failed = 0;
for (const [from, to, port, want] of expected) {
  const got = connect(policies, from, to, port).ok;
  if (got !== want) failed += 1;
  console.log(&#96;&#36;{got === want ? 'ĐẠT ' : 'HỎNG'} &#36;{want ? 'phải qua ' : 'phải chặn'}  &#36;{from} → &#36;{to}:&#36;{port}&#96;);
}
console.log(&#96;&#36;{expected.length - failed}/&#36;{expected.length} đạt&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<p><strong><code>07-soat.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — a small reviewer: mistakes the API server accepts without a word.
import { load, pods, match, typesOf, peerMatches } from './lib.mjs';

const review = (policies) =&gt; {
  const found = [];
  for (const np of policies) {
    const { name, namespace } = np.metadata;
    const local = pods.filter((p) =&gt; p.metadata.namespace === namespace);
    if (!local.some((p) =&gt; match(np.spec.podSelector, p.metadata.labels))) found.push(&#96;&#36;{name}: podSelector không khớp Pod nào&#96;);
    for (const [field, side] of [['ingress', 'from'], ['egress', 'to']]) {
      for (const rule of np.spec[field] ?? []) {
        if (!rule[side]?.length &amp;&amp; !rule.ports?.length) found.push(&#96;&#36;{name}: luật &#36;{field} rỗng = mở cho tất cả&#96;);
        for (const peer of rule[side] ?? []) {
          if (peer.namespaceSelector &amp;&amp; !peer.podSelector &amp;&amp; !Object.keys(peer.namespaceSelector).length) {
            found.push(&#96;&#36;{name}: namespaceSelector rỗng = mọi namespace&#96;);
          }
          if (peer.ipBlock?.cidr === '0.0.0.0/0' &amp;&amp; !peer.ipBlock.except) found.push(&#96;&#36;{name}: ipBlock 0.0.0.0/0 không có except&#96;);
          if (peer.podSelector &amp;&amp; !pods.some((p) =&gt; peerMatches(peer, p, namespace))) found.push(&#96;&#36;{name}: &#36;{side} không khớp Pod nào&#96;);
        }
      }
    }
  }
  // Every namespace that owns a policy should also own a default deny for incoming traffic.
  for (const ns of new Set(policies.map((np) =&gt; np.metadata.namespace))) {
    const deny = policies.some((np) =&gt; np.metadata.namespace === ns &amp;&amp; !Object.keys(np.spec.podSelector).length &amp;&amp;
      typesOf(np).includes('Ingress') &amp;&amp; !np.spec.ingress?.length);
    if (!deny) found.push(&#96;namespace &#36;{ns}: thiếu chặn mặc định chiều vào&#96;);
  }
  return found;
};

console.log('Bộ soát tĩnh do bài này viết (không phải công cụ của Kubernetes)');
const sets = [['bộ của bài', ['chan-het.yaml', 'dns.yaml', 'luong.yaml', 'giam-sat.yaml', 'ra-ngoai.yaml']], ['xau.yaml', ['xau.yaml']]];
for (const [title, files] of sets) {
  const found = review(load(files));
  console.log(&#96;&#92;n&#36;{title}: &#36;{found.length} cảnh báo&#96;);
  for (const f of found) console.log(&#96;  - &#36;{f}&#96;);
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy every <code>.yaml</code> file into a folder <code>thu-8-2/</code>. Run <code>node chay/k8s-8-2-network-policy/06-kiem.mjs "&#36;PWD/thu-8-2"</code> (<code>&#36;PWD</code> works in PowerShell too). You must get 13/13.</li>
<li>In <code>thu-8-2/luong.yaml</code>, in the <code>redis</code> policy, delete the source <code>app: worker</code> (all three lines). Predict which line fails, then rerun. Restore it.</li>
<li>Copy the content of <code>giam-sat-hoac.yaml</code> over <code>thu-8-2/giam-sat.yaml</code>. Rerun and explain who got in. Restore it.</li>
<li>In <code>thu-8-2/ra-ngoai.yaml</code>, delete the <code>ports</code> section. Rerun: everything still passes! The table has a hole. Add the line <code>['worker', 'ip:203.0.113.10', 25, false],</code> to the <code>expected</code> array of <code>06-kiem.mjs</code> and rerun.</li>
</ol><p><strong>Done when:</strong> step 2 fails exactly the line <code>worker → redis:6379</code> (12/13); step 3 fails the line <code>bai-8-2-giam-sat/tam → api:3000</code> (12/13); step 4, after adding the line, gives 13/14. With a kind cluster, also do section 9.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">NetworkPolicy</span><span class="v">Object declaring which connections may enter or leave a group of Pods.</span></div>
<div class="kv"><span class="k">CNI plugin</span><span class="v">Component providing Pod networking and enforcing NetworkPolicy.</span></div>
<div class="kv"><span class="k">Ingress / Egress</span><span class="v">Two directions isolated independently. This Ingress is not the Ingress object of lesson 3.3.</span></div>
<div class="kv"><span class="k">Isolated</span><span class="v">A Pod selected by a policy in one direction accepts only what is listed.</span></div>
<div class="kv"><span class="k">Default deny</span><span class="v">A policy selecting every Pod while allowing nothing.</span></div>
<div class="kv"><span class="k">Selector</span><span class="v">A label condition that picks Pods or namespaces.</span></div>
<div class="kv"><span class="k">ipBlock / CIDR</span><span class="v">Allowing by IP range, for destinations outside the cluster.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>With no policy every Pod can call every other, across namespaces too.</li>
<li>A policy works only if the CNI enforces it; test a connection that must be blocked.</li>
<li>Deny everything first, open DNS, then open each path at both the egress and ingress ends.</li>
<li>Policies only add up; one <code>-</code> inside <code>from</code> turns AND into OR.</li>
<li>Name the Pod port, not the Service port.</li>
<li>NetworkPolicy does not encrypt and does not replace RBAC or passwords.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Policies — Kubernetes documentation</span><span class="lc-sub">The source rules: isolation, selectors, default-deny examples and what cannot be done.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/declare-network-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Declare Network Policy</span><span class="lc-sub">Short official walkthrough: restricting access to an nginx by label.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/kind/releases/tag/v0.24.0" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">kind v0.24.0 — release notes</span><span class="lc-sub">The release where kind gained built-in NetworkPolicy support.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Catalogue of real incidents, including Reddit's Pi-Day write-up.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · NetworkPolicy</span>
<h2>Trong cụm mới dựng, Pod nào cũng gõ cửa được cơ sở dữ liệu cho tới khi bạn khoá lại</h2>
<p class="lead">Vì sao một Pod lạ nối thẳng được tới PostgreSQL, và chặn thế nào mà ứng dụng vẫn chạy? Học xong, bạn viết được luật chặn mặc định, mở đúng từng đường theo nhãn, và biết chẩn đoán khi “tự nhiên mất mạng”.</p>
<p>Bạn cần Node 22 trở lên và <code>npm install js-yaml@4</code>. Bảy chương trình trong bài chạy <em>không cần cụm</em> (riêng chương trình 01 cần có <code>kubectl</code>); chạy chúng từ thư mục chứa <code>chay/</code>. Mục 9 cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1). Bản kubectl này đã hết hỗ trợ; máy bạn hãy dùng bản còn hỗ trợ.</p>
<p>Ba loại nội dung, đừng lẫn: <strong>chạy thật</strong> ở máy soạn (sinh manifest, đọc YAML), <strong>mô phỏng</strong> bằng Node (dòng đầu output ghi rõ), và <strong>lệnh cho bạn gõ</strong> trên cụm kind (không in kết quả).</p>
<div class="callout warn"><p><strong>Chép các tệp trước khi chạy.</strong> Các tệp YAML nằm rải trong mục 1–8; <code>lib.mjs</code> và các chương trình nằm ở mục “Mã đầy đủ” gần cuối bài. Đặt tất cả vào <code>chay/k8s-8-2-network-policy/</code>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux &amp; Bash 9.5 — Tường lửa</a> và <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Công bố cổng</a>: tường lửa quyết định gói tin nào được đi qua, và công bố cổng container là mở một cửa ra ngoài máy. Bài này không dạy lại hai việc đó. Bài này dạy tường lửa <em>giữa các Pod bên trong cụm</em>, viết bằng nhãn thay cho địa chỉ IP.</p></div>
<p><strong>NetworkPolicy</strong> (chính sách mạng) là một đối tượng YAML nói: “nhóm Pod này được nhận kết nối từ ai, và được gọi đi đâu”. <strong>Liên tưởng:</strong> chuỗi quán ăn. Lúc mới mở, mọi cửa trong toà nhà đều không khoá: khách đi lạc vào được cả kho tiền. NetworkPolicy là cửa nội bộ chỉ mở cho người có phận sự, nhận ra bằng thẻ chức danh (nhãn) chứ không bằng số ghế đang ngồi (IP).</p>

<h3>1. Mặc định mở hết</h3>
<p>Khi namespace chưa có NetworkPolicy nào, mọi kết nối vào và ra các Pod trong đó đều được phép. <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">Namespace</a> (không gian tên) chỉ chia tên cho gọn, <em>không phải</em> bức tường mạng.</p>
<p>Ví dụ của bài là LabFlow mini trong namespace <code>bai-8-2</code>: <code>web</code>, <code>api</code>, <code>worker</code>, <code>postgres</code>, <code>redis</code>. Thêm hai Pod đóng vai xấu: <code>la</code> (kẻ lạ lọt vào) và <code>gia-mao</code> (tự dán nhãn <code>app: prometheus</code>). Namespace <code>bai-8-2-giam-sat</code> có <code>prometheus</code> (công cụ thu số đo) và <code>tam</code> (Pod ai đó dựng tạm để thử).</p>
<p>Các Pod “postgres”, “redis” ở đây chỉ là <strong>đóng thế</strong>: busybox mở một máy chủ HTTP tí hon đúng cổng đó. Ta đang học đường mạng, chưa cần cơ sở dữ liệu thật.</p>
<p><strong><code>chay/k8s-8-2-network-policy/app.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-2
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-2-giam-sat
---
apiVersion: v1
kind: Pod
metadata:
  name: web
  namespace: bai-8-2
  labels:
    app: web
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo web &gt; /www/index.html &amp;&amp; exec httpd -f -p 8080 -h /www"]
      ports:
        - name: http
          containerPort: 8080
---
apiVersion: v1
kind: Pod
metadata:
  name: api
  namespace: bai-8-2
  labels:
    app: api
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo api &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
      ports:
        - name: http
          containerPort: 3000
---
apiVersion: v1
kind: Pod
metadata:
  name: worker
  namespace: bai-8-2
  labels:
    app: worker
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: postgres
  namespace: bai-8-2
  labels:
    app: postgres
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo postgres &gt; /www/index.html &amp;&amp; exec httpd -f -p 5432 -h /www"]
      ports:
        - name: http
          containerPort: 5432
---
apiVersion: v1
kind: Pod
metadata:
  name: redis
  namespace: bai-8-2
  labels:
    app: redis
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sh", "-c"]
      args: ["mkdir -p /www &amp;&amp; echo redis &gt; /www/index.html &amp;&amp; exec httpd -f -p 6379 -h /www"]
      ports:
        - name: http
          containerPort: 6379
---
apiVersion: v1
kind: Pod
metadata:
  name: la
  namespace: bai-8-2
  labels:
    app: la
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: gia-mao
  namespace: bai-8-2
  labels:
    app: prometheus
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: prometheus
  namespace: bai-8-2-giam-sat
  labels:
    app: prometheus
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: tam
  namespace: bai-8-2-giam-sat
  labels:
    app: tam
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: bai-8-2
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: bai-8-2
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: bai-8-2
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: bai-8-2
spec:
  selector:
    app: redis
  ports:
    - port: 6379
      targetPort: 6379</code></pre>
<p>Chạy chương trình 01. Không có lệnh <code>kubectl create networkpolicy</code>, nên NetworkPolicy phải viết tay; chương trình đọc lại mọi tệp để chắc không lỗi thụt lề.</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/01-sinh.mjs</code></pre>
<div class="out">$ kubectl create namespace bai-8-2 --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-2
spec: {}
status: {}
app.yaml: Namespace/bai-8-2 Namespace/bai-8-2-giam-sat Pod/web Pod/api Pod/worker Pod/postgres Pod/redis Pod/la Pod/gia-mao Pod/prometheus Pod/tam Service/web Service/api Service/postgres Service/redis
chan-het.yaml: NetworkPolicy/chan-het
dns.yaml: NetworkPolicy/cho-phep-dns
luong.yaml: NetworkPolicy/web NetworkPolicy/api NetworkPolicy/worker NetworkPolicy/postgres NetworkPolicy/redis
giam-sat.yaml: NetworkPolicy/api-cho-giam-sat
giam-sat-hoac.yaml: NetworkPolicy/api-cho-giam-sat
ra-ngoai.yaml: NetworkPolicy/worker-ra-ngoai
xau.yaml: NetworkPolicy/postgres-go-nham NetworkPolicy/redis-mo-toang NetworkPolicy/api-moi-namespace NetworkPolicy/worker-ra-het</div>
<p>Giờ hỏi câu quan trọng: chưa có policy nào thì ai nối được tới đâu?</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/02-mo-het.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
Số NetworkPolicy: 0
QUA  api → postgres:5432
QUA  la → postgres:5432
QUA  la → redis:6379
QUA  bai-8-2-giam-sat/tam → postgres:5432
QUA  la → ip:203.0.113.10:443</div>
<p>Pod lạ tới được PostgreSQL. Pod ở namespace khác cũng tới được. Pod lạ còn gọi được ra Internet, tức là có đường mang dữ liệu đi.</p>
<p><strong>Tình huống thật:</strong> đồ án SWP391 chạy chung một cụm cho nhóm. Một bạn cài thử một image lạ tìm trên mạng. Nếu image đó dò cổng 5432, nó thấy cơ sở dữ liệu của cả nhóm. Mật khẩu PostgreSQL lúc này là lớp chắn duy nhất.</p>

<h3>2. Ai thật sự chặn gói tin?</h3>
<p>Kubernetes chỉ <em>lưu</em> NetworkPolicy. Người thực thi là <strong>CNI plugin</strong> (Container Network Interface, phần mềm lo mạng cho Pod). Tài liệu nói rõ: tạo NetworkPolicy mà không có thành phần nào thực thi thì <strong>không có tác dụng gì</strong>. Và không có lỗi nào hiện ra.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubectl apply</span><span class="lz-d">Bạn gửi YAML. API server kiểm đúng khuôn rồi ghi vào etcd.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CNI theo dõi</span><span class="lz-d">Phần mềm mạng trên mỗi node thấy đối tượng mới và danh sách Pod, nhãn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dịch thành luật gói tin</span><span class="lz-d">“Nhãn app=api” được đổi thành các IP đang mang nhãn đó, cập nhật liên tục.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chặn hoặc cho qua</span><span class="lz-d">Gói tin tới node bị xét theo luật. Pod ứng dụng không hay biết gì.</span></div>
</div>
<p>Calico và Cilium là hai ví dụ CNI có thực thi NetworkPolicy. Với kind: mạng mặc định tên <code>kindnet</code> thực thi NetworkPolicy <strong>từ kind v0.24.0</strong> (ghi chú phát hành của kind). Cụm cũ hơn nhận YAML nhưng không chặn. Cụm công ty hay cụm thuê của nhà cung cấp cloud: hãy hỏi hoặc đọc tài liệu xem đã bật phần thực thi chưa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy <code>kubectl get networkpolicy</code> có dòng là tưởng đã an toàn.</strong> Đối tượng tồn tại không chứng minh có ai thực thi. Cách tránh: sau khi áp luật chặn, tự thử một kết nối <em>phải bị chặn</em>. Nếu vẫn thông, luật của bạn chỉ là tờ giấy dán tường.</p></div>

<h3>3. Đọc một NetworkPolicy</h3>
<div class="kv-grid">
<div class="kv"><span class="k">podSelector (chọn Pod bị quản)</span><span class="v">Luật áp lên Pod nào, trong chính namespace của policy. <code>{}</code> nghĩa là mọi Pod trong namespace.</span></div>
<div class="kv"><span class="k">policyTypes (chiều áp)</span><span class="v">Ingress là chiều vào Pod, Egress là chiều Pod gọi ra.</span></div>
<div class="kv"><span class="k">ingress[].from / egress[].to</span><span class="v">Danh sách bên kia được phép, nằm trong một luật. Luật có đó mà không ghi <code>from</code>/<code>to</code> thì bên kia là ai cũng được.</span></div>
<div class="kv"><span class="k">ports (cổng)</span><span class="v">Cổng được phép trên Pod đích. Luật không ghi <code>ports</code> thì là mọi cổng.</span></div>
</div>
<p>Bốn quy tắc, thuộc là đọc được mọi policy:</p>
<ul>
<li>Một Pod <strong>bị cô lập</strong> (isolated) theo một chiều khi có ít nhất một policy chọn nó và ghi chiều đó. Không ai chọn thì chiều đó mở.</li>
<li>Đã cô lập thì chỉ những gì được liệt kê mới qua.</li>
<li>Các policy <strong>chỉ cộng dồn</strong>. Không có luật “cấm”, không có thứ tự ưu tiên. Thêm policy chỉ mở thêm cửa.</li>
<li>Gói trả lời của một kết nối đã được phép thì tự được đi về. Không cần viết luật cho chiều về.</li>
</ul>
<p>Bỏ <code>policyTypes</code> thì Kubernetes tự đặt: luôn có Ingress, và có thêm Egress nếu policy có phần <code>egress</code>. Nên ghi rõ để người đọc khỏi đoán.</p>
<p><strong>Hai kiểu “trống” ngược nghĩa nhau.</strong> Hãy hỏi trước: <em>có luật nào trong danh sách không?</em> <code>ingress</code> là danh sách các luật, mỗi dấu <code>-</code> là một luật cho phép. Danh sách không có luật nào thì không ai được vào. Một luật không đặt điều kiện nào (<code>{}</code>) thì ai cũng khớp. Bốn mảnh <code>spec</code> sau để đối chiếu (đọc từng mảnh, không áp cả khối):</p>
<pre><code class="language-yaml"># 1. không có ingress: không cho ai
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
# 2. danh sách rỗng: cũng không cho ai
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress: []
---
# 3. một luật rỗng: cho tất cả
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
    - {}
---
# 4. có ports, không có from: mọi nguồn, chỉ cổng 3000
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
    - ports:
        - port: 3000</code></pre>
<table><thead><tr><th>Bạn viết</th><th>Số luật</th><th>Ai vào được</th><th>Cổng nào</th></tr></thead><tbody>
<tr><td>không có <code>ingress</code></td><td>0</td><td>không ai</td><td>không cổng nào</td></tr>
<tr><td><code>ingress: []</code></td><td>0</td><td>không ai</td><td>không cổng nào</td></tr>
<tr><td><code>ingress: [{}]</code></td><td>1</td><td>mọi nguồn</td><td>mọi cổng</td></tr>
<tr><td>luật chỉ có <code>ports: [{port: 3000}]</code></td><td>1</td><td>mọi nguồn</td><td>TCP 3000</td></tr>
</tbody></table>
<p>Chiều ra cũng vậy với <code>egress</code> và <code>to</code>, khi <code>policyTypes</code> có <code>Egress</code>. Bảng trên nói về riêng một policy; policy khác chọn cùng Pod vẫn cộng thêm cửa.</p>
<p><strong>Nếu… thì sao?</strong> Nếu bạn muốn “mở hết cho api, riêng chặn Pod <code>la</code>” thì sao? NetworkPolicy chuẩn không viết được. Bạn phải nghĩ ngược: chặn tất cả, rồi liệt kê những ai được vào.</p>

<h3>4. Chặn hết trước, rồi mở DNS</h3>
<p><strong><code>chay/k8s-8-2-network-policy/chan-het.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: chan-het
  namespace: bai-8-2
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress</code></pre>
<p>Không có phần <code>ingress</code> hay <code>egress</code> nào: chọn mọi Pod, cho phép số không. Đây gọi là <strong>default deny</strong> (chặn mặc định). Nó chỉ phủ namespace <code>bai-8-2</code>; mỗi namespace cần bản của mình.</p>
<p>Chặn chiều ra thì chặn luôn <strong>DNS</strong> (hệ thống đổi tên thành IP). Pod không hỏi được CoreDNS “<code>postgres</code> ở đâu?”. Vì vậy luật thứ hai mở đúng cổng 53 tới Pod CoreDNS, cả UDP lẫn TCP:</p>
<p><strong><code>chay/k8s-8-2-network-policy/dns.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: cho-phep-dns
  namespace: bai-8-2
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53</code></pre>
<p><code>kubernetes.io/metadata.name</code> là nhãn control plane tự gắn cho mọi namespace, giá trị bằng tên namespace. <code>k8s-app: kube-dns</code> là nhãn thường gặp của Pod CoreDNS; trên cụm của bạn hãy kiểm lại bằng lệnh ở mục 9.</p>
<div class="callout warn"><p><strong>Cụm dùng NodeLocal DNSCache.</strong> Đây là bộ đệm DNS chạy trên từng node, nên Pod có thể hỏi DNS qua một địa chỉ link-local (dải <code>169.254.0.0/16</code>) trên node, và luật chọn Pod <code>k8s-app: kube-dns</code> có thể không đủ. Nếu đã mở DNS đúng mẫu mà vẫn lỗi tra tên, hãy xem <code>/etc/resolv.conf</code> trong Pod và đọc tài liệu NodeLocal DNSCache cùng tài liệu CNI; có thể phải thêm <code>ipBlock</code> cho địa chỉ đó, vẫn ở cổng 53 UDP và TCP. Lưu ý: khi kube-proxy chạy chế độ iptables, <code>resolv.conf</code> có thể vẫn ghi IP của Service DNS dù bộ đệm trên node đang trả lời, nên hãy kiểm thêm trong <code>kube-system</code> có Pod <code>node-local-dns</code> không.</p></div>

<h3>5. Mở từng đường theo nhãn</h3>
<p>Trước khi viết YAML, vẽ ra ai cần gọi ai:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">bên ngoài → web (8080)</div><div class="lz-nsub">Cửa trước của quán: mở cho mọi nguồn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web → api (3000)</div><div class="lz-nsub">Web chỉ được gọi api, không được vào kho dữ liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">api → postgres (5432), redis (6379)</div><div class="lz-nsub">Api đọc ghi dữ liệu và cache.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">worker → postgres, redis</div><div class="lz-nsub">Worker không nhận kết nối nào từ ai.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">giam-sat/prometheus → api (3000)</div><div class="lz-nsub">Khách từ namespace khác, đúng một Pod.</div></div></div>
</div>
<p>Một kết nối từ Pod A sang Pod B phải qua <strong>hai cửa</strong>: chiều ra của A <em>và</em> chiều vào của B. Cả hai đã bị khoá bởi <code>chan-het</code>, nên đường nào cũng phải mở ở hai đầu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Egress của api</span><span class="lz-d">api có được gọi tới postgres:5432 không?</span></div>
<div class="lz-step"><span class="lz-k">Đường đi</span><span class="lz-t">Gói tin qua mạng Pod</span><span class="lz-d">Chỉ đi khi cửa 1 mở.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Ingress của postgres</span><span class="lz-d">postgres có nhận từ api không? Cả hai “có” thì mới nối được.</span></div>
</div>
<p><strong><code>chay/k8s-8-2-network-policy/luong.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - ports:
        - port: 8080
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: redis
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 6379</code></pre>
<p>Chương trình 03 thêm từng lớp luật và thử lại cùng bốn kết nối:</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/03-tung-buoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/

A. chưa có gì
  web → api:3000           nối được
  api → postgres:5432      nối được
  worker → redis:6379      nối được
  la → postgres:5432       nối được

B. chan-het
  web → api:3000           lỗi TRA TÊN
  api → postgres:5432      lỗi TRA TÊN
  worker → redis:6379      lỗi TRA TÊN
  la → postgres:5432       lỗi TRA TÊN

C. chan-het + dns
  web → api:3000           tra được tên, KHÔNG nối được
  api → postgres:5432      tra được tên, KHÔNG nối được
  worker → redis:6379      tra được tên, KHÔNG nối được
  la → postgres:5432       tra được tên, KHÔNG nối được

D. thêm luong
  web → api:3000           nối được
  api → postgres:5432      nối được
  worker → redis:6379      nối được
  la → postgres:5432       tra được tên, KHÔNG nối được

Bỏ riêng policy "postgres", thử api → postgres:5432
  chiều ra của api:      cho (luật của api)
  chiều vào của postgres: không (bị cô lập bởi chan-het)
  kết quả: KHÔNG nối được</div>
<p>Đọc từ trên xuống. Ở B, mọi thứ hỏng ngay từ lúc tra tên, như <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a> đã hẹn. Ở C, tên tra được nhưng kết nối không qua. Ở D, ba đường cần thiết chạy, Pod lạ vẫn bị chặn. Đoạn cuối: mở một đầu mà quên đầu kia thì vẫn không nối được.</p>
<div class="callout warn"><p><strong>Job cũng là Pod.</strong> Job chạy migration (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>) hay Job sao lưu có nhãn riêng. Sau khi bật default deny, chúng bị chặn cho tới khi bạn thêm đường cho đúng nhãn đó.</p></div>

<h3>6. Một dấu gạch đổi “VÀ” thành “HOẶC”</h3>
<p>Có hai bộ chọn cho phía bên kia: <code>namespaceSelector</code> (chọn namespace theo nhãn) và <code>podSelector</code> (chọn Pod theo nhãn). Hai tệp sau khác nhau đúng <strong>một dấu <code>-</code></strong>.</p>
<p><strong><code>chay/k8s-8-2-network-policy/giam-sat.yaml</code></strong> — một phần tử, hai điều kiện cùng đúng (VÀ):</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-cho-giam-sat
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: bai-8-2-giam-sat
          podSelector:
            matchLabels:
              app: prometheus
      ports:
        - port: 3000</code></pre>
<p><strong><code>chay/k8s-8-2-network-policy/giam-sat-hoac.yaml</code></strong> — hai phần tử, đúng một là đủ (HOẶC):</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-cho-giam-sat
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: bai-8-2-giam-sat
        - podSelector:
            matchLabels:
              app: prometheus
      ports:
        - port: 3000</code></pre>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/04-va-hoac.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/

giam-sat.yaml: from có 1 phần tử
  cửa vào của api QUA   bai-8-2-giam-sat/prometheus
  cửa vào của api CHẶN  bai-8-2-giam-sat/tam
  cửa vào của api CHẶN  gia-mao
  cửa vào của api CHẶN  la

giam-sat-hoac.yaml: from có 2 phần tử
  cửa vào của api QUA   bai-8-2-giam-sat/prometheus
  cửa vào của api QUA   bai-8-2-giam-sat/tam
  cửa vào của api QUA   gia-mao
  cửa vào của api CHẶN  la</div>
<p>Bản HOẶC cho vào hai kẻ không mời. <code>tam</code> lọt vì “mọi Pod của namespace giám sát”. <code>gia-mao</code> lọt vì <code>podSelector</code> đứng một mình chỉ nhìn trong <em>namespace của policy</em>, tức là <code>bai-8-2</code>. (Chương trình chỉ xét cửa vào của api; trên cụm, <code>gia-mao</code> còn bị cửa ra của chính nó chặn.)</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chỉ podSelector</span><span class="lz-v">Pod khớp nhãn, trong cùng namespace với policy.</span></div>
<div class="lz-layer"><span class="lz-k">Chỉ namespaceSelector</span><span class="lz-v">Mọi Pod trong các namespace khớp.</span></div>
<div class="lz-layer"><span class="lz-k">Cả hai trong một phần tử</span><span class="lz-v">Pod khớp nhãn VÀ nằm trong namespace khớp.</span></div>
<div class="lz-layer"><span class="lz-k">ipBlock (dải địa chỉ)</span><span class="lz-v">Theo IP, dùng cho đích ngoài cụm.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm một dấu gạch trước <code>podSelector</code> cho “đẹp hàng”.</strong> YAML vẫn hợp lệ, API server vẫn nhận, ứng dụng vẫn chạy. Chỉ có cửa là rộng hơn. Cách tránh: viết kiểm thử có cả dòng “phải chặn” (mục 8), và sau khi áp thì đọc lại bằng <code>kubectl describe networkpolicy</code>.</p></div>

<h3>7. Cổng nào? Và đường ra ngoài cụm</h3>
<p><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service</a> <code>api</code> nhận ở cổng 80 rồi chuyển vào cổng 3000 của Pod. Trong policy phải ghi <strong>cổng của Pod</strong> (3000), không phải cổng của Service (80). Ghi tên cổng khai trong Pod (<code>http</code>) cũng được.</p>
<p>Với đích <em>ngoài cụm</em> không có nhãn, ta dùng <code>ipBlock</code>. Dải viết dạng CIDR (vd <code>10.0.0.0/8</code> là mọi địa chỉ bắt đầu bằng 10; xem <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-3-nat">dải IP riêng</a>). Worker của LabFlow cần gọi API gửi mail qua HTTPS:</p>
<p><strong><code>chay/k8s-8-2-network-policy/ra-ngoai.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker-ra-ngoai
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              - 10.0.0.0/8
              - 172.16.0.0/12
              - 192.168.0.0/16
              - 169.254.0.0/16
      ports:
        - port: 443</code></pre>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/05-cong-va-ra-ngoai.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/

Cổng nào ghi trong policy? Service api: port 80 → targetPort 3000
  ghi port: 80    CHẶN
  ghi port: 3000  QUA 
  ghi port: http  QUA 

worker đi ra ngoài — chưa có ra-ngoai.yaml
  CHẶN 203.0.113.10:443     API gửi mail (địa chỉ ví dụ)
  CHẶN 203.0.113.10:25      cùng máy, cổng 25
  CHẶN 169.254.169.254:80   địa chỉ metadata của cloud
  CHẶN 10.0.0.5:443         máy trong mạng riêng

worker đi ra ngoài — có ra-ngoai.yaml
  QUA  203.0.113.10:443     API gửi mail (địa chỉ ví dụ)
  CHẶN 203.0.113.10:25      cùng máy, cổng 25
  CHẶN 169.254.169.254:80   địa chỉ metadata của cloud
  CHẶN 10.0.0.5:443         máy trong mạng riêng</div>
<p><strong>Đọc dòng <code>169.254.169.254:80</code> cho đúng.</strong> Dịch vụ metadata của các cloud phổ biến nghe HTTP ở cổng 80. Ở đây nó bị chặn vì luật chỉ mở cổng 443. <code>except 169.254.0.0/16</code> giữ nó bị chặn cả khi sau này bạn thêm cổng 80 vào chính luật này. <code>except</code> không phải lệnh cấm: một luật hay policy khác cho phép địa chỉ đó thì nó vẫn mở, vì policy chỉ cộng dồn.</p>
<p><strong>Góc kẻ xấu:</strong> <code>169.254.169.254</code> là địa chỉ nội bộ mà nhiều cloud dùng để phát thông tin máy ảo, có khi kèm khoá tạm. Kẻ tấn công lừa ứng dụng gọi vào đó, kỹ thuật tên <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">SSRF</a> (bắt máy chủ đi lấy dữ liệu hộ). Chặn chiều ra là một lớp phòng. Nó không thay việc kiểm URL trong mã và cấu hình metadata của nhà cung cấp.</p>
<p>Hai giới hạn cần nhớ. <code>ipBlock</code> không hiểu <em>tên miền</em>: dịch vụ ngoài đổi IP thì luật theo IP hẹp sẽ hỏng. Và địa chỉ nguồn hay đích có thể bị NAT (đổi địa chỉ) trên đường đi, nên kết quả với <code>ipBlock</code> tuỳ CNI và cloud. Ví dụ ở đây chỉ viết IPv4.</p>

<h3>8. Kiểm bằng mã và soát trước khi gộp</h3>
<p>Viết ý định thành bảng “phải qua / phải chặn”, rồi để máy so. Đây là cái người ta quên: dòng <em>phải chặn</em> mới bắt được cửa mở quá rộng.</p>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/06-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
ĐẠT  phải qua   web → api:3000
ĐẠT  phải qua   api → postgres:5432
ĐẠT  phải qua   api → redis:6379
ĐẠT  phải qua   worker → postgres:5432
ĐẠT  phải qua   worker → redis:6379
ĐẠT  phải qua   bai-8-2-giam-sat/prometheus → api:3000
ĐẠT  phải qua   worker → ip:203.0.113.10:443
ĐẠT  phải chặn  web → postgres:5432
ĐẠT  phải chặn  la → postgres:5432
ĐẠT  phải chặn  la → redis:6379
ĐẠT  phải chặn  postgres → ip:203.0.113.10:443
ĐẠT  phải chặn  gia-mao → api:3000
ĐẠT  phải chặn  bai-8-2-giam-sat/tam → api:3000
13/13 đạt</div>
<p>Có những lỗi API server nhận mà không nói gì. Nguy hiểm nhất là gõ sai nhãn: policy chọn <em>không Pod nào</em>. Tệp <code>xau.yaml</code> gom bốn lỗi như vậy:</p>
<p><strong><code>chay/k8s-8-2-network-policy/xau.yaml</code></strong></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres-go-nham
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: postgre
  policyTypes:
    - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis-mo-toang
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: redis
  ingress:
    - {}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-moi-namespace
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: api
  ingress:
    - from:
        - namespaceSelector: {}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker-ra-het
  namespace: bai-8-2
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0</code></pre>
<pre><code class="language-bash">node chay/k8s-8-2-network-policy/07-soat.mjs</code></pre>
<div class="out">Bộ soát tĩnh do bài này viết (không phải công cụ của Kubernetes)

bộ của bài: 0 cảnh báo

xau.yaml: 5 cảnh báo
  - postgres-go-nham: podSelector không khớp Pod nào
  - redis-mo-toang: luật ingress rỗng = mở cho tất cả
  - api-moi-namespace: namespaceSelector rỗng = mọi namespace
  - worker-ra-het: ipBlock 0.0.0.0/0 không có except
  - namespace bai-8-2: thiếu chặn mặc định chiều vào</div>
<p><strong>Sự cố thật có cùng bài học (không phải về NetworkPolicy):</strong> vụ Reddit “Pi-Day” 14/03/2023, đã kể ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">bài mở đầu 2/2</a>. Cấu hình mạng Calico chọn node theo một nhãn không còn tồn tại sau khi nâng lên 1.24. Bài học: bộ chọn theo nhãn không báo lỗi khi nhãn biến mất, nó chỉ lặng lẽ ngừng khớp. Đổi tên nhãn thì phải tìm mọi bộ chọn đang dùng nhãn đó.</p>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>, kind từ v0.24.0. Bước 1: dựng ứng dụng và thử khi chưa có luật.</p>
<pre><code class="language-bash">kind version
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl apply -f chay/k8s-8-2-network-policy/app.yaml
kubectl wait --for=condition=Ready pod --all -n bai-8-2 --timeout=120s
kubectl wait --for=condition=Ready pod --all -n bai-8-2-giam-sat --timeout=120s
kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> phiên bản kind từ 0.24.0; lệnh thứ hai liệt kê Pod CoreDNS đang Running (không thấy Pod nào thì nhãn trong <code>dns.yaml</code> phải sửa); hai lệnh <code>wait</code> báo các Pod đạt điều kiện; lệnh cuối in chữ <code>postgres</code>. <strong>Đạt khi</strong> Pod <code>la</code> đọc được trả lời từ “cơ sở dữ liệu”.</p></div>
<p>Bước 2: khoá lại, rồi mở từng lớp. Chạy cùng một phép thử sau mỗi lần áp.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-2-network-policy/chan-het.yaml
kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
kubectl apply -f chay/k8s-8-2-network-policy/dns.yaml
kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
kubectl apply -f chay/k8s-8-2-network-policy/luong.yaml
kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
kubectl exec -n bai-8-2 web -- wget -qO- -T 3 http://api
kubectl exec -n bai-8-2 worker -- wget -qO- -T 3 http://redis:6379
kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau <code>chan-het</code>, lệnh thất bại với thông báo liên quan tới việc phân giải tên; sau <code>dns</code>, vẫn thất bại nhưng chuyển sang kiểu hết giờ chờ (cách biểu hiện tuỳ CNI); sau <code>luong</code>, ba lệnh in lần lượt <code>postgres</code>, <code>api</code>, <code>redis</code>, còn lệnh của <code>la</code> thất bại. Luật có thể cần vài giây mới có hiệu lực. <strong>Đạt khi</strong> đúng ba đường thông và <code>la</code> bị chặn.</p></div>
<p>Bước 3: khách từ namespace khác, rồi thử “ăn cắp thẻ chức danh”.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-2-network-policy/giam-sat.yaml
kubectl exec -n bai-8-2-giam-sat prometheus -- wget -qO- -T 3 http://api.bai-8-2
kubectl exec -n bai-8-2-giam-sat tam -- wget -qO- -T 3 http://api.bai-8-2
kubectl describe networkpolicy api-cho-giam-sat -n bai-8-2
kubectl label pod la -n bai-8-2 app=api --overwrite
kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432
kubectl label pod la -n bai-8-2 app=la --overwrite</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>prometheus</code> in <code>api</code>, <code>tam</code> thất bại; <code>describe</code> cho thấy NamespaceSelector và PodSelector nằm chung một khối nguồn; sau khi <code>la</code> được dán nhãn <code>app=api</code>, nó đọc được <code>postgres</code>. <strong>Đạt khi</strong> bạn giải thích được vì sao đổi một nhãn là đổi quyền mạng. (Trong lúc mang nhãn đó, <code>la</code> cũng thành điểm cuối của Service <code>api</code> dù không phục vụ gì, nên nhớ trả nhãn.)</p></div>

<h3>10. “Tự nhiên mất mạng”: chẩn đoán theo thứ tự</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Tên tra được không?</span><span class="lz-d">Không: soát luật egress tới cổng 53 và CoreDNS; cụm có NodeLocal DNSCache thì xem ghi chú ở mục 4.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Pod nguồn bị cô lập chiều ra?</span><span class="lz-d">Có: có luật nào cho đúng đích và đúng cổng Pod không?</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Pod đích bị cô lập chiều vào?</span><span class="lz-d">Có: có luật nào nhận đúng nhãn và namespace của nguồn không?</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Nhãn thật có khớp không?</span><span class="lz-d">So <code>kubectl get pods --show-labels</code> với từng bộ chọn.</span></div>
<div class="lz-step"><span class="lz-k">Câu 5</span><span class="lz-t">Không phải do mạng?</span><span class="lz-d">Ứng dụng chưa lắng nghe, Service không có điểm cuối, sai mật khẩu.</span></div>
</div>
<pre><code class="language-bash">kubectl get networkpolicy -n bai-8-2
kubectl describe networkpolicy postgres -n bai-8-2
kubectl get pods -n bai-8-2 --show-labels
kubectl get endpointslices -n bai-8-2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> danh sách các policy kèm bộ chọn Pod; phần mô tả nêu cổng và nguồn được phép; nhãn <code>app</code> của từng Pod; mỗi Service có địa chỉ điểm cuối. <strong>Đạt khi</strong> bạn chỉ ra được dòng luật nào cho phép <code>api → postgres</code>. Dọn dẹp: <code>kubectl delete namespace bai-8-2 bai-8-2-giam-sat</code>.</p></div>
<p>Hai điều làm người ta rối khi chẩn đoán. Thứ nhất, đổi policy thì kết nối <em>đang mở sẵn</em> có bị cắt hay không là tuỳ CNI; hãy thử bằng kết nối mới. Thứ hai, Pod mới có thể bị cô lập trước khi luật cho phép kịp áp, nên ứng dụng phải biết thử lại khi nối cơ sở dữ liệu.</p>

<h3>11. NetworkPolicy không làm được gì</h3>
<ul>
<li>Không <strong>mã hoá</strong>: lưu lượng được phép vẫn đi y như cũ. TLS giữa các dịch vụ là việc khác.</li>
<li>Không hiểu đường dẫn HTTP, người dùng hay token. Đã mở cổng 3000 là mở cho mọi request.</li>
<li>Không chọn đích theo tên Service hay tên miền, và không có luật chung cho cả cụm.</li>
<li>Không ghi nhật ký kết nối bị chặn (một số CNI có tính năng riêng).</li>
<li>Không chặn lưu lượng giữa Pod và node đang chạy nó: tài liệu ghi là luôn được phép.</li>
<li>Với Pod <code>hostNetwork: true</code> (dùng thẳng mạng của node), hành vi không được định nghĩa. Với giao thức ngoài TCP, UDP, SCTP (vd ICMP của <code>ping</code>) cũng vậy, nên đừng dùng <code>ping</code> để kiểm.</li>
</ul>
<p><strong>Góc kẻ xấu:</strong> luật dựa trên nhãn, nên ai tạo được Pod hay sửa được nhãn trong namespace thì tự xưng là <code>api</code> được. Khoá việc đó bằng <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC</a>. <code>kubectl exec</code> và <code>port-forward</code> đi qua API server và kubelet, cũng do RBAC quản, không phải NetworkPolicy. Và mạng chặt vẫn cần mật khẩu ở PostgreSQL, Redis: kẻ đã chiếm được <code>api</code> thì đang đứng đúng bên trong cửa.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">RBAC (bài 8.1)</span><span class="lz-v">Ai được tạo Pod, sửa nhãn, sửa NetworkPolicy.</span></div>
<div class="lz-layer"><span class="lz-k">Pod Security (bài 8.3)</span><span class="lz-v">Pod không được đòi quyền nguy hiểm như dùng mạng của node.</span></div>
<div class="lz-layer"><span class="lz-k">NetworkPolicy (bài này)</span><span class="lz-v">Pod đã chạy thì nói chuyện được với ai.</span></div>
<div class="lz-layer"><span class="lz-k">Ứng dụng và dữ liệu</span><span class="lz-v">Mật khẩu, TLS, kiểm quyền người dùng.</span></div>
</div>
<p>Phần chuyên sâu về bảo mật cụm sẽ học kỹ ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-8-2-network-policy">Cloud &amp; Container Security 8.2</a> (bài đó đang soạn).</p>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Nhận và lưu NetworkPolicy. Không chặn gói tin nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">CNI trên mỗi node (kind: kindnet)</div><div class="lz-nsub">Người gác cửa thật: biến policy thành luật gói tin.</div></div></div>
<div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy</div><div class="lz-nsub">Đổi địa chỉ Service thành địa chỉ Pod. Vì thế luật viết theo cổng của Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Đích bạn phải mở cổng 53 sau khi chặn chiều ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet</div><div class="lz-nsub">Chạy Pod và probe từ chính node. Scheduler không tham gia việc này.</div></div></div>
</div>

<h3>cuongthai.com: Compose thì làm thế nào, khi nào mới cần cái này</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Việc tương đương làm được ngay mà không cần Kubernetes: chia <strong>mạng Compose</strong> (chỉ backend chung mạng với PostgreSQL và Redis), không công bố cổng cơ sở dữ liệu ra ngoài, và giữ tường lửa của máy (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3</a>). Với một người vận hành và vài container, vậy là hợp lý.</p>
<p>NetworkPolicy đáng dùng khi nhiều đội hay nhiều ứng dụng chung một cụm, khi chạy image của bên thứ ba, hoặc khi khách hàng yêu cầu cô lập mạng và có kiểm toán.</p>
<div class="note-ct">Sự cố thật ngày 10/10/2026: chạy test ở máy cá nhân với khoá R2 thật, rác test lên bucket production và email thật bị gửi ra ngoài. NetworkPolicy <strong>không</strong> chặn được vụ đó, vì test không chạy trong cụm. Cái chặn được là “hộp cát” lưu trữ và email cho môi trường không phải production. Nếu test chạy <em>trong</em> một namespace có default deny chiều ra thì mới thêm được một lớp chặn ở mạng.</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Policy nằm trong Git cạnh manifest của ứng dụng, đổi qua pull request. Người review nhìn kỹ dấu <code>-</code> trong <code>from</code> và mọi dòng mở rộng ra ngoài.</li>
<li>Mỗi namespace mới được cấp sẵn default deny và luật DNS, bằng mẫu chung (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize</a> hoặc Helm), đưa lên bằng CI hoặc GitOps, không <code>kubectl apply</code> tay lên production.</li>
<li>Đưa vào cụm đang chạy theo từng bước: ghi lại đường đang có, viết luật cho phép, áp cả bộ ở staging, chạy kiểm thử kết nối, rồi mới sang production. Nhớ: luật allow đầu tiên cũng là lúc bắt đầu chặn; phải áp đủ bộ đường cần thiết của chiều đó và thử ở staging trước. Ví dụ áp riêng <code>dns.yaml</code> là mọi Pod trong namespace mất mọi đường ra trừ DNS.</li>
<li>Runbook (sổ xử lý sự cố) có sẵn cây chẩn đoán ở mục 10 và cách quay lui: hoàn tác commit <em>và</em> bảo đảm đối tượng bị xoá (GitOps bật prune, hoặc <code>kubectl delete networkpolicy &lt;tên&gt; -n &lt;ns&gt;</code>), rồi kiểm bằng <code>kubectl get networkpolicy -n &lt;ns&gt;</code>. Chỉ revert rồi <code>kubectl apply -f</code> hay Kustomize không prune thì policy vẫn còn trong cụm và vẫn chặn. Xoá đủ mọi policy mà thay đổi đó đã thêm: bỏ riêng default deny nhưng còn luật allow thì các Pod được chọn vẫn bị cô lập.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Mặc định hai Pod ở hai namespace có gọi nhau được không?”</strong> Mẫu: Được. Namespace không chặn mạng. Muốn chặn phải có NetworkPolicy và CNI thực thi nó. <em>Đào sâu:</em> vì sao tạo policy rồi vẫn thông? Có thể CNI không thực thi, hoặc podSelector không khớp Pod nào. <em>Lỗi hay gặp:</em> “khác namespace nên tự cô lập”.</p>
<p><strong>1–2 năm — “Bật default deny xong ứng dụng báo không phân giải được tên. Vì sao?”</strong> Mẫu: egress bị chặn cả tới CoreDNS; thêm luật cho UDP và TCP 53. <em>Đào sâu:</em> mở xong DNS mà vẫn không nối được? Cần cả egress ở nguồn lẫn ingress ở đích. <em>Lỗi hay gặp:</em> đi sửa CoreDNS.</p>
<p><strong>1–2 năm — “Hai policy cùng chọn một Pod, một cái rộng một cái hẹp, cái nào thắng?”</strong> Mẫu: không cái nào thắng; kết quả là hợp của cả hai. <em>Đào sâu:</em> vậy muốn thu hẹp thì làm gì? Phải sửa hoặc xoá policy rộng. <em>Lỗi hay gặp:</em> nói “cái tạo sau ghi đè”.</p>
<p><strong>3+ năm — “Bạn đưa default deny vào một cụm đang chạy thế nào?”</strong> Mẫu: kiểm CNI, vẽ bản đồ luồng, viết luật cho phép trước, và biết rằng luật allow đầu tiên cũng là lúc bắt đầu chặn: phải áp đủ bộ đường cần thiết của chiều đó và thử ở staging trước, gồm cả Job, probe, giám sát, DNS; làm từng namespace và có đường quay lui. <em>Đào sâu:</em> giới hạn của NetworkPolicy? Không mã hoá, không hiểu HTTP, không có luật cấm; cần thêm thì xem tính năng riêng của CNI hoặc service mesh. <em>Lỗi hay gặp:</em> áp một lần cho mọi namespace giữa giờ cao điểm.</p>

<h3>Mã đầy đủ</h3>
<p><strong><code>lib.mjs</code></strong> — bộ đánh giá. Giữ đúng: cô lập theo chiều, cộng dồn, hai đầu cùng cho, VÀ/HOẶC, ipBlock có except, cổng số, cổng tên và <code>endPort</code>. Bỏ qua: gói trả lời, lưu lượng từ node, NAT, <code>hostNetwork</code>, độ trễ áp luật, ipBlock trỏ vào IP của Pod, IPv6; không có mạng thật.</p>
<pre><code class="language-javascript">// Bộ đánh giá NetworkPolicy tí hon. Nó đọc chính các tệp YAML của bài.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const HERE = fileURLToPath(new URL('.', import.meta.url));
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/';
export const load = (files, dir = HERE) =&gt;
  files.flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(dir, f), 'utf8'))).filter(Boolean);

const NS = 'bai-8-2';
export const pods = load(['app.yaml']).filter((o) =&gt; o.kind === 'Pod');
// Giả định của mô phỏng: một Pod CoreDNS mang nhãn thường gặp.
pods.push({ metadata: { name: 'coredns', namespace: 'kube-system', labels: { 'k8s-app': 'kube-dns' } }, spec: { containers: [{}] } });

// "api" = Pod trong bai-8-2; "namespace/tên" = Pod nơi khác; "ip:1.2.3.4" = ngoài cụm.
export const find = (id) =&gt; {
  if (id.startsWith('ip:')) return { ip: id.slice(3) };
  const [ns, name] = id.includes('/') ? id.split('/') : [NS, id];
  const pod = pods.find((p) =&gt; p.metadata.namespace === ns &amp;&amp; p.metadata.name === name);
  if (!pod) throw new Error(&#96;không có Pod &#36;{id}&#96;);
  return pod;
};

export const match = (selector, labels = {}) =&gt;
  Object.entries(selector.matchLabels ?? {}).every(([k, v]) =&gt; labels[k] === v) &amp;&amp;
  (selector.matchExpressions ?? []).every(({ key, operator, values }) =&gt; {
    if (operator === 'In') return values.includes(labels[key]);
    if (operator === 'NotIn') return !values.includes(labels[key]);
    if (operator === 'Exists') return key in labels;
    return !(key in labels); // DoesNotExist
  });

const toInt = (ip) =&gt; ip.split('.').reduce((n, part) =&gt; n * 256 + Number(part), 0);
const inCidr = (ip, cidr) =&gt; {
  const [base, bits] = cidr.split('/');
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
};

export const peerMatches = (peer, other, policyNs) =&gt; {
  if (peer.ipBlock) {
    return Boolean(other.ip) &amp;&amp; inCidr(other.ip, peer.ipBlock.cidr) &amp;&amp;
      !(peer.ipBlock.except ?? []).some((c) =&gt; inCidr(other.ip, c));
  }
  if (other.ip) return false;
  const { namespace, labels } = other.metadata;
  // Không có namespaceSelector thì podSelector chỉ nhìn trong namespace của policy.
  const nsOk = peer.namespaceSelector
    ? match(peer.namespaceSelector, { 'kubernetes.io/metadata.name': namespace })
    : namespace === policyNs;
  return nsOk &amp;&amp; (!peer.podSelector || match(peer.podSelector, labels));
};

// Cổng là cổng của POD đích, không phải của Service.
const portMatches = (rule, port, protocol, dst) =&gt; {
  if ((rule.protocol ?? 'TCP') !== protocol) return false;
  if (rule.port === undefined) return true;
  if (typeof rule.port === 'string') {
    return (dst.spec?.containers ?? []).some((c) =&gt; (c.ports ?? []).some((p) =&gt; p.name === rule.port &amp;&amp; p.containerPort === port));
  }
  return port &gt;= rule.port &amp;&amp; port &lt;= (rule.endPort ?? rule.port);
};

export const typesOf = (np) =&gt; np.spec.policyTypes ?? ['Ingress', ...(np.spec.egress ? ['Egress'] : [])];

// Một chiều của một kết nối, nhìn từ phía &#96;pod&#96;.
export const check = (policies, direction, pod, other, dst, port, protocol) =&gt; {
  const selecting = policies.filter((np) =&gt;
    np.metadata.namespace === pod.metadata.namespace &amp;&amp;
    match(np.spec.podSelector, pod.metadata.labels) &amp;&amp;
    typesOf(np).includes(direction));
  if (selecting.length === 0) return { ok: true, why: 'không bị cô lập' };
  const field = direction === 'Ingress' ? 'ingress' : 'egress';
  const side = direction === 'Ingress' ? 'from' : 'to';
  // Policy chỉ cộng dồn: một luật khớp ở bất kỳ đâu là đủ.
  for (const np of selecting) {
    for (const rule of np.spec[field] ?? []) {
      const peerOk = !rule[side]?.length || rule[side].some((p) =&gt; peerMatches(p, other, np.metadata.namespace));
      const portOk = !rule.ports?.length || rule.ports.some((p) =&gt; portMatches(p, port, protocol, dst));
      if (peerOk &amp;&amp; portOk) return { ok: true, why: &#96;luật của &#36;{np.metadata.name}&#96; };
    }
  }
  return { ok: false, why: &#96;bị cô lập bởi &#36;{selecting.map((n) =&gt; n.metadata.name).join(', ')}&#96; };
};

// Kết nối cần CẢ HAI đầu: chiều ra của nguồn và chiều vào của đích.
export const connect = (policies, from, to, port, protocol = 'TCP') =&gt; {
  const src = find(from);
  const dst = find(to);
  const egress = src.ip ? { ok: true } : check(policies, 'Egress', src, dst, dst, port, protocol);
  const ingress = dst.ip ? { ok: true } : check(policies, 'Ingress', dst, src, dst, port, protocol);
  return { ok: egress.ok &amp;&amp; ingress.ok, egress, ingress };
};

export const canResolve = (policies, from) =&gt; connect(policies, from, 'kube-system/coredns', 53, 'UDP').ok;
export const mark = (ok) =&gt; (ok ? 'QUA ' : 'CHẶN');</code></pre>
<p><strong><code>01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — không có "kubectl create networkpolicy": phải viết YAML bằng tay. Đọc lại mọi tệp.
import { execFileSync } from 'node:child_process';
import { load } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
console.log('$ kubectl create namespace bai-8-2 --dry-run=client -o yaml');
process.stdout.write(execFileSync('kubectl', ['create', 'namespace', 'bai-8-2', '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' }));

const files = ['app.yaml', 'chan-het.yaml', 'dns.yaml', 'luong.yaml', 'giam-sat.yaml', 'giam-sat-hoac.yaml', 'ra-ngoai.yaml', 'xau.yaml'];
for (const file of files) {
  const names = load([file]).map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;);
  console.log(&#96;&#36;{file}: &#36;{names.join(' ')}&#96;);
}</code></pre>
<p><strong><code>02-mo-het.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — không có NetworkPolicy nào: ai tới được đâu?
import { HEADER, connect, mark } from './lib.mjs';

console.log(HEADER);
console.log('Số NetworkPolicy: 0');
const tries = [
  ['api', 'postgres', 5432],
  ['la', 'postgres', 5432],
  ['la', 'redis', 6379],
  ['bai-8-2-giam-sat/tam', 'postgres', 5432],
  ['la', 'ip:203.0.113.10', 443],
];
for (const [from, to, port] of tries) {
  const r = connect([], from, to, port);
  console.log(&#96;&#36;{mark(r.ok)} &#36;{from} → &#36;{to}:&#36;{port}&#96;);
}</code></pre>
<p><strong><code>03-tung-buoc.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — thêm từng lớp policy và xem cùng các kết nối đó đổi ra sao.
import { HEADER, load, connect, canResolve } from './lib.mjs';

const stages = [
  ['A. chưa có gì', []],
  ['B. chan-het', ['chan-het.yaml']],
  ['C. chan-het + dns', ['chan-het.yaml', 'dns.yaml']],
  ['D. thêm luong', ['chan-het.yaml', 'dns.yaml', 'luong.yaml']],
];
const tries = [['web', 'api', 3000], ['api', 'postgres', 5432], ['worker', 'redis', 6379], ['la', 'postgres', 5432]];

console.log(HEADER);
for (const [title, files] of stages) {
  const policies = load(files);
  console.log(&#96;&#92;n&#36;{title}&#96;);
  for (const [from, to, port] of tries) {
    const dns = canResolve(policies, from);
    const r = connect(policies, from, to, port);
    const result = !dns ? 'lỗi TRA TÊN' : r.ok ? 'nối được' : 'tra được tên, KHÔNG nối được';
    console.log(&#96;  &#36;{&#96;&#36;{from} → &#36;{to}:&#36;{port}&#96;.padEnd(24)} &#36;{result}&#96;);
  }
}

// Chỉ mở một đầu: chiều ra của api cho, chiều vào của postgres không cho.
const half = load(['chan-het.yaml', 'dns.yaml', 'luong.yaml']).filter((np) =&gt; np.metadata.name !== 'postgres');
const r = connect(half, 'api', 'postgres', 5432);
console.log('&#92;nBỏ riêng policy "postgres", thử api → postgres:5432');
console.log(&#96;  chiều ra của api:      &#36;{r.egress.ok ? 'cho' : 'không'} (&#36;{r.egress.why})&#96;);
console.log(&#96;  chiều vào của postgres: &#36;{r.ingress.ok ? 'cho' : 'không'} (&#36;{r.ingress.why})&#96;);
console.log(&#96;  kết quả: &#36;{r.ok ? 'nối được' : 'KHÔNG nối được'}&#96;);</code></pre>
<p><strong><code>04-va-hoac.mjs</code></strong></p>
<pre><code class="language-javascript">// 04 — một dấu gạch đổi VÀ thành HOẶC. So xem ai vào được Pod api.
import { HEADER, load, connect, mark } from './lib.mjs';

const base = ['chan-het.yaml', 'dns.yaml', 'luong.yaml'];
const callers = ['bai-8-2-giam-sat/prometheus', 'bai-8-2-giam-sat/tam', 'gia-mao', 'la'];

console.log(HEADER);
for (const file of ['giam-sat.yaml', 'giam-sat-hoac.yaml']) {
  const policies = load([...base, file]);
  const rule = policies.at(-1).spec.ingress[0];
  console.log(&#96;&#92;n&#36;{file}: from có &#36;{rule.from.length} phần tử&#96;);
  for (const caller of callers) {
    // gia-mao và la nằm trong bai-8-2, nơi chiều ra đã khoá: chỉ xét phía api.
    const r = connect(policies, caller, 'api', 3000);
    console.log(&#96;  cửa vào của api &#36;{mark(r.ingress.ok)}  &#36;{caller}&#96;);
  }
}</code></pre>
<p><strong><code>05-cong-va-ra-ngoai.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — nhầm cổng, rồi đường ra thế giới bên ngoài bằng ipBlock.
import { HEADER, load, connect, mark } from './lib.mjs';

const base = ['chan-het.yaml', 'dns.yaml', 'luong.yaml'];
console.log(HEADER);

console.log('&#92;nCổng nào ghi trong policy? Service api: port 80 → targetPort 3000');
for (const port of [80, 3000, 'http']) {
  const policies = load(base);
  for (const np of policies) {
    if (np.metadata.name === 'api') np.spec.ingress[0].ports = [{ port }];
    if (np.metadata.name === 'web') np.spec.egress[0].ports = [{ port }];
  }
  // kube-proxy đã đổi địa chỉ gói tin: nó tới cổng 3000 của Pod.
  const r = connect(policies, 'web', 'api', 3000);
  console.log(&#96;  ghi port: &#36;{String(port).padEnd(5)} &#36;{mark(r.ok)}&#96;);
}

const targets = [['203.0.113.10', 443, 'API gửi mail (địa chỉ ví dụ)'], ['203.0.113.10', 25, 'cùng máy, cổng 25'],
  ['169.254.169.254', 80, 'địa chỉ metadata của cloud'], ['10.0.0.5', 443, 'máy trong mạng riêng']];
for (const [title, files] of [['chưa có ra-ngoai.yaml', base], ['có ra-ngoai.yaml', [...base, 'ra-ngoai.yaml']]]) {
  console.log(&#96;&#92;nworker đi ra ngoài — &#36;{title}&#96;);
  const policies = load(files);
  for (const [ip, port, note] of targets) {
    console.log(&#96;  &#36;{mark(connect(policies, 'worker', &#96;ip:&#36;{ip}&#96;, port).ok)} &#36;{&#96;&#36;{ip}:&#36;{port}&#96;.padEnd(20)} &#36;{note}&#96;);
  }
}</code></pre>
<p><strong><code>06-kiem.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — mạng mong muốn, viết thành bài kiểm. Cách dùng: node 06-kiem.mjs [thư-mục-bản-sao]
import { HERE, HEADER, load, connect } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
const policies = load(['chan-het.yaml', 'dns.yaml', 'luong.yaml', 'giam-sat.yaml', 'ra-ngoai.yaml'], dir);
const expected = [
  ['web', 'api', 3000, true],
  ['api', 'postgres', 5432, true],
  ['api', 'redis', 6379, true],
  ['worker', 'postgres', 5432, true],
  ['worker', 'redis', 6379, true],
  ['bai-8-2-giam-sat/prometheus', 'api', 3000, true],
  ['worker', 'ip:203.0.113.10', 443, true],
  ['web', 'postgres', 5432, false],
  ['la', 'postgres', 5432, false],
  ['la', 'redis', 6379, false],
  ['postgres', 'ip:203.0.113.10', 443, false],
  ['gia-mao', 'api', 3000, false],
  ['bai-8-2-giam-sat/tam', 'api', 3000, false],
];

console.log(HEADER);
let failed = 0;
for (const [from, to, port, want] of expected) {
  const got = connect(policies, from, to, port).ok;
  if (got !== want) failed += 1;
  console.log(&#96;&#36;{got === want ? 'ĐẠT ' : 'HỎNG'} &#36;{want ? 'phải qua ' : 'phải chặn'}  &#36;{from} → &#36;{to}:&#36;{port}&#96;);
}
console.log(&#96;&#36;{expected.length - failed}/&#36;{expected.length} đạt&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<p><strong><code>07-soat.mjs</code></strong></p>
<pre><code class="language-javascript">// 07 — bộ soát nhỏ: những lỗi API server nhận mà không nói gì.
import { load, pods, match, typesOf, peerMatches } from './lib.mjs';

const review = (policies) =&gt; {
  const found = [];
  for (const np of policies) {
    const { name, namespace } = np.metadata;
    const local = pods.filter((p) =&gt; p.metadata.namespace === namespace);
    if (!local.some((p) =&gt; match(np.spec.podSelector, p.metadata.labels))) found.push(&#96;&#36;{name}: podSelector không khớp Pod nào&#96;);
    for (const [field, side] of [['ingress', 'from'], ['egress', 'to']]) {
      for (const rule of np.spec[field] ?? []) {
        if (!rule[side]?.length &amp;&amp; !rule.ports?.length) found.push(&#96;&#36;{name}: luật &#36;{field} rỗng = mở cho tất cả&#96;);
        for (const peer of rule[side] ?? []) {
          if (peer.namespaceSelector &amp;&amp; !peer.podSelector &amp;&amp; !Object.keys(peer.namespaceSelector).length) {
            found.push(&#96;&#36;{name}: namespaceSelector rỗng = mọi namespace&#96;);
          }
          if (peer.ipBlock?.cidr === '0.0.0.0/0' &amp;&amp; !peer.ipBlock.except) found.push(&#96;&#36;{name}: ipBlock 0.0.0.0/0 không có except&#96;);
          if (peer.podSelector &amp;&amp; !pods.some((p) =&gt; peerMatches(peer, p, namespace))) found.push(&#96;&#36;{name}: &#36;{side} không khớp Pod nào&#96;);
        }
      }
    }
  }
  // Namespace nào có policy thì cũng nên có chặn mặc định chiều vào.
  for (const ns of new Set(policies.map((np) =&gt; np.metadata.namespace))) {
    const deny = policies.some((np) =&gt; np.metadata.namespace === ns &amp;&amp; !Object.keys(np.spec.podSelector).length &amp;&amp;
      typesOf(np).includes('Ingress') &amp;&amp; !np.spec.ingress?.length);
    if (!deny) found.push(&#96;namespace &#36;{ns}: thiếu chặn mặc định chiều vào&#96;);
  }
  return found;
};

console.log('Bộ soát tĩnh do bài này viết (không phải công cụ của Kubernetes)');
const sets = [['bộ của bài', ['chan-het.yaml', 'dns.yaml', 'luong.yaml', 'giam-sat.yaml', 'ra-ngoai.yaml']], ['xau.yaml', ['xau.yaml']]];
for (const [title, files] of sets) {
  const found = review(load(files));
  console.log(&#96;&#92;n&#36;{title}: &#36;{found.length} cảnh báo&#96;);
  for (const f of found) console.log(&#96;  - &#36;{f}&#96;);
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép mọi tệp <code>.yaml</code> sang thư mục <code>thu-8-2/</code>. Chạy <code>node chay/k8s-8-2-network-policy/06-kiem.mjs "&#36;PWD/thu-8-2"</code> (PowerShell cũng dùng được <code>&#36;PWD</code>). Phải ra 13/13.</li>
<li>Trong <code>thu-8-2/luong.yaml</code>, ở policy <code>redis</code>, xoá nguồn <code>app: worker</code> (cả ba dòng). Đoán dòng nào hỏng rồi chạy lại. Sửa lại.</li>
<li>Chép nội dung <code>giam-sat-hoac.yaml</code> đè lên <code>thu-8-2/giam-sat.yaml</code>. Chạy lại, giải thích kẻ lọt vào. Trả lại như cũ.</li>
<li>Trong <code>thu-8-2/ra-ngoai.yaml</code>, xoá phần <code>ports</code>. Chạy lại: vẫn đạt hết! Bảng kiểm có lỗ. Thêm vào mảng <code>expected</code> của <code>06-kiem.mjs</code> dòng <code>['worker', 'ip:203.0.113.10', 25, false],</code> rồi chạy lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 báo hỏng đúng dòng <code>worker → redis:6379</code> (12/13); bước 3 báo hỏng dòng <code>bai-8-2-giam-sat/tam → api:3000</code> (12/13); bước 4, sau khi thêm dòng, ra 13/14. Có cụm kind thì làm thêm mục 9.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">Đối tượng khai kết nối nào được phép vào, ra một nhóm Pod.</span></div>
<div class="kv"><span class="k">CNI plugin (phần mềm mạng của cụm)</span><span class="v">Thành phần lo mạng Pod và thực thi NetworkPolicy.</span></div>
<div class="kv"><span class="k">Ingress / Egress (chiều vào / chiều ra)</span><span class="v">Hai chiều được cô lập độc lập. Chữ Ingress này khác đối tượng Ingress của bài 3.3.</span></div>
<div class="kv"><span class="k">Isolated (bị cô lập)</span><span class="v">Pod có policy chọn theo một chiều, chỉ nhận cái được liệt kê.</span></div>
<div class="kv"><span class="k">Default deny (chặn mặc định)</span><span class="v">Policy chọn mọi Pod mà không cho phép gì.</span></div>
<div class="kv"><span class="k">Selector (bộ chọn)</span><span class="v">Điều kiện theo nhãn để chọn Pod hoặc namespace.</span></div>
<div class="kv"><span class="k">ipBlock / CIDR (dải địa chỉ)</span><span class="v">Cho phép theo khoảng IP, dùng cho đích ngoài cụm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chưa có policy thì mọi Pod gọi được nhau, kể cả khác namespace.</li>
<li>Policy chỉ có tác dụng khi CNI thực thi; hãy tự thử một kết nối phải bị chặn.</li>
<li>Chặn hết trước, mở DNS, rồi mở từng đường ở cả đầu ra lẫn đầu vào.</li>
<li>Policy chỉ cộng dồn; một dấu <code>-</code> trong <code>from</code> đổi VÀ thành HOẶC.</li>
<li>Ghi cổng của Pod, không phải cổng của Service.</li>
<li>NetworkPolicy không mã hoá và không thay RBAC hay mật khẩu.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Policies — tài liệu Kubernetes</span><span class="lc-sub">Quy tắc gốc: cô lập, bộ chọn, mẫu default deny và danh sách việc không làm được.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/declare-network-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Declare Network Policy</span><span class="lc-sub">Bài tập ngắn chính thức: hạn chế truy cập một nginx theo nhãn.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/kind/releases/tag/v0.24.0" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">kind v0.24.0 — ghi chú phát hành</span><span class="lc-sub">Mốc kind hỗ trợ sẵn NetworkPolicy.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật, có bài Pi-Day của Reddit.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Pod Security Standards|||8.3 — Pod Security Standards",
      slug: "k8s-8-3-pod-security",
      type: "LESSON",
      isFreePreview: true,
      description: "Cho Pod chạy không root, đĩa chỉ đọc, bỏ capability thừa, và bật Pod Security Admission để namespace tự từ chối Pod nguy hiểm.",
      content: `${SL('k8s-08-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Pod Security Standards</span>
<h2>A Pod should hold only the privileges it needs, and the cluster should refuse a Pod that asks for more</h2>
<p class="lead">If an attacker can run commands inside your container, what can they do next? After this lesson you can run an application as a non-root user, lock its disk read-only, drop spare privileges, and add one label so a namespace refuses dangerous Pods by itself.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code> and <code>kubectl</code> (only program 01 calls it). The eight programs run <em>without a cluster</em>; run them from the folder that contains <code>chay/</code>. Section 9 needs the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Output comes from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1). That kubectl release is out of support; use a supported one. Program output is in Vietnamese; each block is explained in the text.</p>
<p>Three kinds of content, do not mix them up: <strong>really run</strong> on the authoring machine (programs 01 and 07), <strong>simulated or computed in Node</strong> (02–06, 08), and <strong>commands for you to type</strong> on a kind cluster (no results printed).</p>
<div class="callout warn"><p><strong>Copy the files before running anything.</strong> The five YAML files are in sections 2–7; <code>lib.mjs</code> and the programs are in "Full code" near the end. Put them all in <code>chay/k8s-8-3-pod-security/</code>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4 — Running a container safely</a>, <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 — read-only root</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-7-capabilities">Operating Systems 9.7 — capabilities</a>: do not run containers as root, lock the root disk, and split root's power into small pieces. This lesson does not re-teach the Linux basics. It teaches how to <em>declare</em> them in Kubernetes and how to make a <em>whole namespace</em> obey.</p></div>

<h3>1. A container is not a virtual machine</h3>
<p>A <strong>container</strong> is just a fenced-in process. It shares the <strong>kernel</strong> (the core of the operating system) with its node (the machine running Pods) and with every other container on that node.</p>
<p><strong>Picture it:</strong> several kitchen teams rent one building. Each has its own partition, but the foundation and wiring are shared. <strong>root</strong> (the administrator user, UID 0) is whoever holds the master key. If a partition has one gap, the holder of the master key gets very far.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your code + libraries</span><span class="lz-v">Where a flaw usually appears first (for example remote command execution).</span></div>
<div class="lz-layer"><span class="lz-k">The process user</span><span class="lz-v">Without root, an intruder is limited to an ordinary user's rights.</span></div>
<div class="lz-layer"><span class="lz-k">Capabilities + seccomp</span><span class="lz-v">Fewer special actions and fewer calls into the kernel.</span></div>
<div class="lz-layer"><span class="lz-k">The container wall</span><span class="lz-v">privileged, hostPath, hostPID, hostNetwork punch holes in it.</span></div>
<div class="lz-layer"><span class="lz-k">The node's shared kernel</span><span class="lz-v">Getting this far means reaching every Pod on the node.</span></div>
</div>
<p><strong>securityContext</strong> is the place in a manifest where those layers are declared. It has two levels: <code>spec.securityContext</code> for the whole Pod and <code>spec.containers[*].securityContext</code> for one container. Where both set a field, the container value wins. Some fields exist on one level only: <code>capabilities</code>, <code>privileged</code>, <code>allowPrivilegeEscalation</code>, <code>readOnlyRootFilesystem</code> on containers; <code>fsGroup</code> on the Pod.</p>

<h3>2. The three levels of the Pod Security Standards</h3>
<p>The <strong>Pod Security Standards</strong> are three levels defined by the Kubernetes project. You do not have to invent your own list.</p>
<table><thead><tr><th>Level</th><th>Meaning</th><th>Forbids / requires</th><th>Used for</th></tr></thead><tbody>
<tr><td><code>privileged</code></td><td>No restrictions</td><td>Nothing</td><td>System components: network software, node log collectors</td></tr>
<tr><td><code>baseline</code></td><td>Blocks known privilege escalations</td><td>No privileged, hostNetwork/hostPID/hostIPC, hostPath, hostPort, unusual added capabilities, Unconfined seccomp…</td><td>Ordinary applications, the first step</td></tr>
<tr><td><code>restricted</code></td><td>Current hardening practice</td><td>All of baseline, plus: non-root, <code>allowPrivilegeEscalation: false</code>, drop capability <code>ALL</code>, choose seccomp, only some volume types</td><td>Your applications in production</td></tr>
</tbody></table>
<p>A common mix-up: baseline <em>forbids bad things</em> (declaring nothing passes). restricted <em>requires you to declare good things</em> (declaring nothing fails).</p>
<p>Look at about the worst Pod possible. <strong>Do not actually run</strong> this file on any cluster you care about: it mounts the node's whole disk into the container.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: nguy-hiem
  namespace: bai-8-3
spec:
  hostNetwork: true
  hostPID: true
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "3600"]
      securityContext:
        privileged: true
      volumeMounts:
        - name: node-root
          mountPath: /node
  volumes:
    - name: node-root
      hostPath:
        path: /</code></pre>
<p>Program 02 reads four files of the lesson and grades them at the three levels (<code>đạt</code> = passes, <code>lỗi</code> = violations):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/
tệp                  privileged  baseline  restricted
nguy-hiem.yaml       đạt         4 lỗi     9 lỗi
ngay-tho.yaml        đạt         đạt       4 lỗi
root-bi-chan.yaml    đạt         đạt       đạt
da-siet.yaml         đạt         đạt       đạt

Chi tiết nguy-hiem.yaml ở mức baseline:
 - hostNetwork: true
 - hostPID: true
 - volume node-root: hostPath
 - c: privileged: true</div>
<p>Remember the <code>root-bi-chan.yaml</code> row: it passes all three levels, yet in section 3 it still cannot run.</p>

<h3>3. No root: runAsNonRoot and runAsUser</h3>
<p>The two fields do different jobs:</p>
<div class="kv-grid">
<div class="kv"><span class="k">runAsUser</span><span class="v">An order: run the process with this user number, whatever the image says.</span></div>
<div class="kv"><span class="k">runAsNonRoot</span><span class="v">A gate: if it would run as UID 0, or that cannot be verified, do not start.</span></div>
<div class="kv"><span class="k">runAsGroup</span><span class="v">The process group number. Per the documentation, if omitted the primary group is 0 (root).</span></div>
<div class="kv"><span class="k">fsGroup</span><span class="v">Lets a non-root process use a volume, for example the 0400 Secret of lesson 4.5.</span></div>
</div>
<p>The Pod below already passes restricted. It does not set <code>runAsUser</code>, because that level does not require the field:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: root-bi-chan
  namespace: bai-8-3-chat
spec:
  securityContext:
    runAsNonRoot: true
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: node:22-alpine
      command: ["sleep", "3600"]
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop: ["ALL"]</code></pre>
<p>The <code>node:22-alpine</code> image sets no <code>USER</code>, so it runs as root by default. The admission gate only reads YAML and never opens the image, so it lets the Pod in. Then the <strong>kubelet</strong> (the agent on the node) checks the image and does not create the container. That is the second gate.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Admission</span><span class="lz-d">Reads YAML only. If it fails, the Pod is not created.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">kubelet</span><span class="lz-d">Knows the image user. If it fails, the Pod exists but the container is not created (<code>CreateContainerConfigError</code>).</span></div>
<div class="lz-step"><span class="lz-k">Runtime</span><span class="lz-t">kernel</span><span class="lz-d">A call without permission fails and the application reports an error.</span></div>
</div>
<p>Program 05 reproduces the rule of gate 2. The three English error messages are copied from the kubelet source code (<code>chạy</code> = runs):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã nguồn kubelet, hàm verifyRunAsNonRoot

image không có USER | (không đặt gì)
  → chạy (không ai kiểm)

image không có USER | runAsNonRoot=true
  → container has runAsNonRoot and image will run as root

Dockerfile: USER node | runAsNonRoot=true
  → container has runAsNonRoot and image has non-numeric user (node), cannot verify user is non-root

Dockerfile: USER 1000 | runAsNonRoot=true
  → chạy với UID 1000

Dockerfile: USER node | runAsNonRoot=true runAsUser=1000
  → chạy với UID 1000

image không có USER | runAsNonRoot=true runAsUser=0
  → container's runAsUser breaks non-root policy</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "my Dockerfile already says <code>USER node</code>, so I am done".</strong> With <code>runAsNonRoot: true</code>, the kubelet needs a <em>number</em> to know it is not UID 0. It cannot verify the word <code>node</code> and refuses. Fix either way: write <code>USER 1000</code> in the Dockerfile, or add <code>runAsUser: 1000</code> to the manifest. In the official Node image the <code>node</code> user has UID 1000.</p></div>
<p>The fixed Dockerfile (not run in this lesson, it needs Docker):</p>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY . .
USER 1000
CMD ["node", "server.js"]</code></pre>
<p><code>COPY . .</code> leaves the files owned by root; UID 1000 only needs to <em>read</em> them to run. If UID 1000 owned the source (<code>COPY --chown=1000:1000</code>), an intruder coming in through the app could modify that very code while the root disk is writable, and restricted does not require a read-only disk. <code>chown</code> only a folder the app really has to write to, for example by adding <code>RUN mkdir -p uploads &amp;&amp; chown 1000:1000 uploads</code> before the <code>USER</code> line.</p>
<p><strong>What if the app must listen on port 80?</strong> Do not. Let the app listen on a high port (3000, 8080) and let the <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service</a> map port 80 to it. Users see no difference.</p>

<h3>4. Capabilities, privilege escalation and seccomp</h3>
<p>A <strong>capability</strong> (one piece of root's power) allows one kind of special action. For example <code>NET_ADMIN</code> configures networking and <code>SYS_ADMIN</code> covers a very wide set of administration tasks. Picture it: instead of handing over the whole key ring, you take keys off one by one.</p>
<p>In a manifest the names are written <em>without</em> the <code>CAP_</code> prefix. The standard approach is to drop everything and add back only what is needed: <code>drop: ["ALL"]</code>. The restricted level only lets you add back <code>NET_BIND_SERVICE</code> (listen below port 1024).</p>
<p><strong>Note: for a non-root user, <code>add</code> alone is usually not enough to listen below port 1024; just listen on a high port as in section 3.</strong> Why: Linux keeps several capability sets per process. <code>CapBnd</code> is the <em>upper limit</em> (what the process may ever hold), while <code>CapEff</code> is what it <em>can use right now</em>. With a UID other than 0, a capability you <code>add</code> usually lands in <code>CapBnd</code> but not in <code>CapEff</code>. An illustration (not real program output; hexadecimal <code>400</code> is the bit of <code>NET_BIND_SERVICE</code>):</p>
<pre><code class="language-text">securityContext: runAsUser 1000, drop ["ALL"], add ["NET_BIND_SERVICE"]

CapBnd  0000000000000400   may hold NET_BIND_SERVICE
CapEff  0000000000000000   but holds nothing right now
listen(80)                 usually refused: EACCES</code></pre>
<p>Some runtimes lower the "low port" threshold (sysctl <code>net.ipv4.ip_unprivileged_port_start</code>), and then listening on port 80 works even with an empty <code>CapEff</code>. Since the result depends on the cluster, do not rely on it.</p>
<p>Linux records a process's capabilities as a hexadecimal number in <code>/proc/&lt;pid&gt;/status</code>, line <code>CapEff</code> (currently effective). Program 06 turns that number into names. <code>00000000a80425fb</code> is a sample commonly seen in a root container with default settings; yours may differ (<code>quyền</code> = capabilities).</p>
<div class="out">CapEff 00000000a80425fb → 14 quyền (chỉ giải mã bit 0–31)
  CHOWN DAC_OVERRIDE FOWNER FSETID KILL
  SETGID SETUID SETPCAP NET_BIND_SERVICE NET_RAW
  SYS_CHROOT MKNOD AUDIT_WRITE SETFCAP
CapEff 0000000000000000 → 0 quyền (chỉ giải mã bit 0–31)</div>
<p>Note that <code>NET_RAW</code> (craft raw packets) is in that default set. A root container that declares nothing still holds it. <code>drop: ["ALL"]</code> takes it away.</p>
<p>Two companion settings:</p>
<ul>
<li><code>allowPrivilegeEscalation: false</code>: a child process cannot gain more privileges than its parent (the Linux <code>no_new_privs</code> flag). For example a <em>setuid</em> program can no longer turn you into root. The default of this field is <em>true</em>.</li>
<li><code>seccompProfile.type: RuntimeDefault</code>: <strong>seccomp</strong> (a filter on calls into the kernel) uses the runtime's default allow-list profile (the runtime is the software that runs containers): only the system calls on the allow list get through, everything else is refused. Some calls are allowed only under conditions, for example on their arguments or on the capabilities held. If you declare nothing and the kubelet has not enabled a seccomp default, the container runs with no filter.</li>
</ul>

<h3>5. A read-only root filesystem</h3>
<p><code>readOnlyRootFilesystem: true</code> makes the image's filesystem read-only. An intruder cannot modify your code or drop tools next to the app. Where the application needs to write, you give it a separate <code>emptyDir</code> <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">volume</a> (a scratch folder that lives as long as the Pod).</p>
<div class="callout danger"><p><strong>The most important point of this lesson:</strong> <code>readOnlyRootFilesystem</code> is <em>not part of</em> any level of the Pod Security Standards. A <code>restricted</code> namespace still accepts a Pod with a writable disk. To require it, your team must check it in CI or use a policy tool (lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">8.4</a>).</p></div>
<p>What breaks when the disk is locked? Every place the app quietly writes: a cache next to the source, temporary uploads, the user's home folder. Program 07 really runs a miniature version. It uses a <code>chmod 555</code> folder to <em>stand in for</em> a read-only disk (<code>HỎNG</code> = failed, <code>ghi được</code> = write succeeded):</p>
<div class="callout warn"><p><strong>Program 07 works correctly only on macOS/Linux; on Windows, run it inside WSL</strong> (Linux running inside Windows). Windows has no <code>process.getuid</code>, and <code>chmod 555</code> on a folder does not block writes there, so when run directly on Windows the program only prints a notice and exits. In WSL, copy the file into your Linux home folder and run <code>node 07-ghi-dia.mjs</code> there: on a mounted Windows drive (<code>/mnt/c</code>), <code>chmod</code> may have no effect.</p></div>
<div class="out">UID đang chạy khác 0? true
ghi cạnh mã nguồn (app/cache.json): HỎNG, error.code = EACCES
ghi vào thư mục tạm (tmp/cache.json): ghi được</div>
<p>On the authoring machine the error code is <code>EACCES</code> (no permission), because only folder permissions were changed. In a container with a truly read-only disk on Linux, the expected error is <code>EROFS</code> (read-only file system). <code>chmod</code> does not stop root, which is why the program also prints the UID check.</p>
<p><strong>How to find where the app writes:</strong> turn read-only on in staging, exercise every feature, search the logs for <code>EROFS</code>, then mount <code>emptyDir</code> on exactly that folder. Data you need to keep does not belong in <code>emptyDir</code>: deleting the Pod deletes it.</p>

<h3>6. Fixing a Deployment until it passes restricted</h3>
<p>The starting point: a tiny LabFlow API that declares nothing about security.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-8-3-chat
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
        - name: api
          image: node:22-alpine
          command: ["node", "-e"]
          args:
            - |
              const fs = require('node:fs');
              require('node:http').createServer((req, res) =&gt; {
                fs.writeFileSync('/tmp/last-hit.txt', new Date().toISOString());
                res.end('uid=' + process.getuid() + '&#92;n');
              }).listen(3000);
              process.on('SIGTERM', () =&gt; process.exit(0));
          ports:
            - containerPort: 3000</code></pre>
<p>A manifest generated by <code>kubectl create deployment</code> is just like this, with no <code>securityContext</code> at all (program 01, section 7). Now add one setting at a time and count what is left (<code>còn N lỗi</code> = N violations left):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/

chưa sửa gì → còn 4 lỗi
  - api: chưa đặt allowPrivilegeEscalation: false
  - api: chưa đặt runAsNonRoot: true
  - api: chưa chọn seccompProfile
  - api: chưa bỏ capability ALL

+ runAsNonRoot, runAsUser 1000 → còn 3 lỗi
  - api: chưa đặt allowPrivilegeEscalation: false
  - api: chưa chọn seccompProfile
  - api: chưa bỏ capability ALL

+ seccompProfile RuntimeDefault → còn 2 lỗi
  - api: chưa đặt allowPrivilegeEscalation: false
  - api: chưa bỏ capability ALL

+ allowPrivilegeEscalation: false → còn 1 lỗi
  - api: chưa bỏ capability ALL

+ capabilities drop ALL → còn 0 lỗi

readOnlyRootFilesystem đã đặt chưa? CHƯA — vậy mà vẫn đạt restricted</div>
<p>The finished version also has the read-only disk, a separate <code>/tmp</code>, and no ServiceAccount token (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-8-3-chat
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
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        runAsGroup: 1000
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "-e"]
          args:
            - |
              const fs = require('node:fs');
              require('node:http').createServer((req, res) =&gt; {
                fs.writeFileSync('/tmp/last-hit.txt', new Date().toISOString());
                res.end('uid=' + process.getuid() + '&#92;n');
              }).listen(3000);
              process.on('SIGTERM', () =&gt; process.exit(0));
          ports:
            - containerPort: 3000
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir:
            sizeLimit: 64Mi</code></pre>
<p>The last line of output 03 above repeats the point of section 5: passing restricted does not mean the disk is locked. <code>sizeLimit</code> caps <code>/tmp</code>; going over it gets the Pod evicted instead of slowly eating the node's disk.</p>

<h3>7. Pod Security Admission: one label for a whole namespace</h3>
<p><strong>Pod Security Admission</strong> (a Pod checker built into the API server) enforces the three levels. It replaces <em>PodSecurityPolicy</em>, which was removed in Kubernetes 1.25. You switch it on with <strong>labels on a namespace</strong>. Picture it: a sign on the kitchen door saying "hats required past this point".</p>
<table><thead><tr><th>Mode (label <code>pod-security.kubernetes.io/…</code>)</th><th>A violating Pod is</th><th>Looks at Deployments, Jobs?</th></tr></thead><tbody>
<tr><td><code>enforce</code></td><td>Rejected</td><td>No, Pods only</td></tr>
<tr><td><code>warn</code></td><td>Accepted, the person typing sees a warning</td><td>Yes</td></tr>
<tr><td><code>audit</code></td><td>Accepted, annotated in the audit log (if the cluster has one enabled)</td><td>Yes</td></tr>
</tbody></table>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-3
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-3-chat
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted</code></pre>
<p>Namespace <code>bai-8-3</code> blocks at baseline and warns at restricted. Namespace <code>bai-8-3-chat</code> blocks at restricted. Program 01 really runs <code>kubectl</code> in modes that need no cluster:</p>
<div class="out">$ kubectl label --local -f &lt;namespace bai-8-3&gt; pod-security.kubernetes.io/enforce=baseline -o yaml
apiVersion: v1
kind: Namespace
metadata:
  labels:
    pod-security.kubernetes.io/enforce: baseline
  name: bai-8-3
spec: {}
status: {}
$ kubectl create deployment labflow-api --image=node:22-alpine --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - image: node:22-alpine
        name: node
        resources: {}
status: {}
da-siet.yaml: Deployment/labflow-api
ngay-tho.yaml: Deployment/labflow-api
nguy-hiem.yaml: Pod/nguy-hiem
ns.yaml: Namespace/bai-8-3 Namespace/bai-8-3-chat
root-bi-chan.yaml: Pod/root-bi-chan</div>
<p>Program 04 sends the same Pod and the same Deployment into both namespaces (<code>nhận</code> = accepted, <code>cảnh báo</code> = warning, <code>TỪ CHỐI</code> = rejected):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-admission/
bai-8-3 (enforce=baseline, warn=restricted)
  Pod        → nhận + cảnh báo (4 lỗi) + ghi audit log
  Deployment → nhận + cảnh báo (4 lỗi) + ghi audit log
  └ Pod do ReplicaSet tạo → nhận
bai-8-3-chat (enforce=restricted, warn=restricted)
  Pod        → TỪ CHỐI (4 lỗi)
  Deployment → nhận + cảnh báo (4 lỗi)
  └ Pod do ReplicaSet tạo → TỪ CHỐI (4 lỗi): Deployment có đó, Pod thì không</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "<code>kubectl apply</code> said created, so the Pod is running".</strong> In an enforcing namespace the Deployment is still created. What gets rejected is the Pod that the ReplicaSet creates afterwards. The Deployment stays at zero Pods and <code>kubectl get pods</code> is empty, with no logs to read. The reason is in the events of the <strong>ReplicaSet</strong>: <code>kubectl describe rs</code>.</p></div>
<p>Three more things to remember:</p>
<ul>
<li>Adding a label <strong>does not kill running Pods</strong>. Only create/update requests are checked. An old violating Pod lives on until it must be recreated (rollout, node failure) and is then blocked, sometimes in the middle of the night.</li>
<li><code>enforce-version</code> pins the rules to a release (for example <code>v1.37</code>), so a cluster upgrade does not change the rules by itself. Without it, <code>latest</code> is used.</li>
<li>A namespace without labels is unrestricted by default, unless the cluster administrator configured other defaults or exemptions.</li>
</ul>

<h3>8. The attacker's view, and a real vulnerability</h3>
<p>Whoever can create a Pod like <code>nguy-hiem.yaml</code> practically owns the node: <code>hostPath: /</code> allows reading and changing the machine's files; <code>hostPID</code> exposes the node's processes; <code>privileged</code> grants nearly everything. That is why "create Pods" is a powerful permission in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC</a>. RBAC answers <em>who</em> may create Pods; Pod Security answers what a created Pod <em>may look like</em>.</p>
<p><strong>A real incident: CVE-2019-5736 (2019).</strong> The official Kubernetes blog of 11 February 2019 describes a flaw in <strong>runc</strong> (the program that actually starts containers): a process running as UID 0 inside a container could gain root on the host. The direct mitigation they give is running containers as a non-zero user, alongside upgrading runc and using only trusted images. <em>Lesson:</em> "no root" can save you from a flaw nobody knew about when you wrote the manifest; and it does not replace patching.</p>

<h3>9. Step by step on your kind cluster</h3>
<p><strong>Step 1.</strong> Create both namespaces and try the dangerous Pod without saving anything (<code>--dry-run=server</code> makes the API server really check, then discard):</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-3-pod-security/ns.yaml
kubectl apply --dry-run=server -f chay/k8s-8-3-pod-security/nguy-hiem.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the second command is rejected, the message contains <code>violates PodSecurity</code> and the level <code>baseline</code>, naming hostNetwork, hostPID, hostPath, privileged. <strong>Done when:</strong> <code>kubectl get pods -n bai-8-3</code> shows no <code>nguy-hiem</code> Pod.</p></div>
<p><strong>Step 2.</strong> Send the naive Deployment into the restricted namespace:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-3-pod-security/ngay-tho.yaml
kubectl get deploy,rs,pods -n bai-8-3-chat
kubectl describe rs -n bai-8-3-chat</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> apply prints a warning but still creates the Deployment; the Deployment is at READY 0/1; there is no Pod; the ReplicaSet has a <code>FailedCreate</code> event mentioning <code>violates PodSecurity</code>. <strong>Done when:</strong> you can point at the four missing settings in that event.</p></div>
<p><strong>Step 3.</strong> Apply the hardened version, then look from inside:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-3-pod-security/da-siet.yaml
kubectl rollout status deploy/labflow-api -n bai-8-3-chat
kubectl exec -n bai-8-3-chat deploy/labflow-api -- id
kubectl exec -n bai-8-3-chat deploy/labflow-api -- grep -E "CapEff|CapBnd|NoNewPrivs|Seccomp" /proc/1/status
kubectl exec -n bai-8-3-chat deploy/labflow-api -- touch /home/node/thu
kubectl exec -n bai-8-3-chat deploy/labflow-api -- touch /tmp/thu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Pod at READY 1/1; <code>id</code> reports uid=1000; CapEff and CapBnd all zeros; NoNewPrivs is 1; Seccomp is 2 (filtering); <code>touch</code> in <code>/home/node</code> fails with <code>Read-only file system</code> although UID 1000 owns that folder; <code>touch /tmp/thu</code> succeeds silently. <strong>Done when:</strong> all six points hold.</p></div>
<p><strong>Step 4.</strong> Compare with a root container that declares nothing (placed in the baseline namespace), and see the second gate:</p>
<pre><code class="language-bash">kubectl run goc --image=busybox:1.36 -n bai-8-3 -- sleep 3600
kubectl wait --for=condition=Ready pod/goc -n bai-8-3
kubectl exec -n bai-8-3 goc -- grep -E "CapEff|CapBnd|NoNewPrivs|Seccomp" /proc/1/status
kubectl apply -f chay/k8s-8-3-pod-security/root-bi-chan.yaml
kubectl get pod root-bi-chan -n bai-8-3-chat
kubectl describe pod root-bi-chan -n bai-8-3-chat</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pod <code>goc</code> is accepted with a warning; CapEff is not zero (feed that number to program 06). Pod <code>root-bi-chan</code> is created but its STATUS is <code>CreateContainerConfigError</code>, and the event says the image will run as root. <strong>Done when:</strong> after adding <code>runAsUser: 1000</code>, deleting the Pod and applying again, it runs.</p></div>
<p>Clean up: <code>kubectl delete namespace bai-8-3 bai-8-3-chat</code>.</p>

<h3>10. A Pod does not come up after hardening: diagnose in order</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">No Pod at all?</span><span class="lz-d">Admission blocked it. Read the events of the ReplicaSet (or Job).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CreateContainerConfigError?</span><span class="lz-d">The kubelet blocked it. Usually root or a non-numeric USER.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">CrashLoopBackOff?</span><span class="lz-d">The app started and died. <code>kubectl logs --previous</code>: look for EROFS, EACCES, "permission denied".</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Running but one feature broken?</span><span class="lz-d">Usually a rarely used write path (export, upload). You need tests that cover every feature.</span></div>
</div>
<p><strong>What if a third-party image insists on root?</strong> Look in its documentation for a non-root variant. If there is none, put it in its own namespace at a lower level and record the reason and the approver. Do not lower the level of the whole application namespace. A database needs writable places besides its data volume: test each image, do not blindly copy the API's settings.</p>
<p>Temporary debug containers (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">lesson 9.3</a>) are checked against the namespace level too.</p>

<h3>11. What Pod Security cannot do</h3>
<ul>
<li>It does not patch flaws in your code or image. A buggy app can still be exploited; the damage is just narrower.</li>
<li>It does not stop reading what the app may already read: environment variables, its own database password.</li>
<li>It does not block networking. That is <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>.</li>
<li>It does not set CPU/memory limits (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>).</li>
<li>It does not require a read-only disk, check where images come from, or let you write your own rules (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">lesson 8.4</a>).</li>
</ul>
<p>Further reading: a <strong>user namespace</strong> (field <code>hostUsers: false</code>) makes root inside the Pod an ordinary user on the node. The documentation lists the feature as stable since 1.36, and it needs node support. For such Pods, restricted relaxes the <code>runAsNonRoot</code> and <code>runAsUser</code> checks. The Docker counterpart: <a href="/courses/docker/learn?lessonSlug=dk-15-2-rootless-podman">Docker 15.2</a>.</p>

<h3>12. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server — Pod Security Admission</div><div class="lz-nsub">Reads namespace labels, checks the YAML, accepts or rejects before writing.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Stores only accepted objects. A rejected Pod is not there.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">controller manager — ReplicaSet</div><div class="lz-nsub">Asks to create Pods; when rejected it records an event and retries later.</div></div></div>
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">scheduler</div><div class="lz-nsub">Picks a node for an accepted Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime + kernel</div><div class="lz-nsub">Checks runAsNonRoot, then the kernel applies UID, capabilities, seccomp, read-only disk.</div></div></div>
</div>

<h3>cuongthai.com: how Compose does it, and when you need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS. Equivalent settings work today, without Kubernetes (not run in this lesson, it needs Docker; try each line on your home machine first):</p>
<pre><code class="language-yaml">services:
  api:
    image: labflow-api:1.0
    user: "1000:1000"
    read_only: true
    tmpfs:
      - /tmp
    cap_drop: ["ALL"]
    security_opt:
      - "no-new-privileges:true"</code></pre>
<p>What Compose lacks is the <em>automatic door</em>: nothing rejects a compose file that forgets these lines. You review by hand. Namespace labels pay off when many people or teams put Pods on one cluster, when you run third-party images, or when a customer requires audits. For one operator with a few containers, hardening the Compose file is enough.</p>
<div class="note-ct">On 18 August 2026 a backend image was built from the wrong Dockerfile: the build was green, the swap was green, then the backend restarted endlessly and the API returned 502 for about seven minutes. Pod Security would <strong>not</strong> have stopped this. The lesson is the same though: passing a gate does not mean it runs. Changing <code>securityContext</code> can also kill an app, so try it in staging and run a smoke test.</div>

<h3>How companies do it</h3>
<ul>
<li>Manifests and namespace labels live in Git, change through pull requests, and are delivered by CI or <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps</a>. Lowering a namespace's level is a change someone must approve.</li>
<li>New namespaces start with <code>enforce=baseline</code>, <code>warn=restricted</code>; once an application has no warnings, raise it to <code>enforce=restricted</code>.</li>
<li>Before labelling a live cluster, ask first: <code>kubectl label --dry-run=server --overwrite ns --all pod-security.kubernetes.io/enforce=baseline</code>. It only warns about Pods that would violate and changes nothing (not run in this lesson).</li>
<li>CI has a check like program 08 for team rules that Pod Security lacks.</li>
<li>System components that need privileges live in separate namespaces, with deploy rights there limited by RBAC.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher — "Why not run containers as root?"</strong> Sample: containers share the node's kernel; after an escape, root is far more dangerous. A non-zero UID narrows the damage. <em>Follow-up:</em> why worry when there is already a container? Isolation relies on the kernel and runtime, and both can have bugs. <em>Common mistake:</em> "a container is a VM, so root is fine".</p>
<p><strong>1–2 years — "The Deployment applied fine but there is no Pod. What do you do?"</strong> Sample: <code>kubectl describe rs</code> and read the events; if it says <code>violates PodSecurity</code>, fix the securityContext line by line. <em>Follow-up:</em> why was the Deployment not rejected? <code>enforce</code> only checks Pods. <em>Common mistake:</em> hunting for logs of a Pod that does not exist.</p>
<p><strong>1–2 years — "How does runAsNonRoot differ from runAsUser?"</strong> Sample: one is a gate, the other picks the UID. <em>Follow-up:</em> why is <code>USER node</code> rejected? A name does not reveal the UID. <em>Common mistake:</em> thinking runAsNonRoot changes the user by itself.</p>
<p><strong>3+ years — "How would you roll restricted out to a live cluster?"</strong> Sample: warn/audit first, server-side dry run, fix applications one by one, test in staging, then enforce namespace by namespace, pin the version, keep an exception list and a way back. <em>Follow-up:</em> limits of Pod Security? Only three levels, per namespace, no custom rules; for more use ValidatingAdmissionPolicy or a tool such as Kyverno. <em>Common mistake:</em> forgetting running Pods are not evicted, and assuming everything is already clean.</p>

<h3>Full code</h3>
<p><strong><code>lib.mjs</code></strong> — the grader. It keeps: the baseline and restricted checks for Linux Pods based on manifest fields, container values winning over Pod values, and relaxing two checks when <code>hostUsers: false</code>. It skips: Windows Pods, legacy AppArmor annotations, differences between policy versions, exemptions. It is not Kubernetes code; the final answer must come from a real API server.</p>
<pre><code class="language-javascript">// A small Pod Security checker. It reads the very YAML files of this lesson.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const HERE = fileURLToPath(new URL('.', import.meta.url));
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/';
export const load = (file, dir = HERE) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(dir, file), 'utf8')).filter(Boolean);

// A Deployment carries its Pod inside spec.template.
export const podSpec = (object) =&gt; (object.kind === 'Pod' ? object.spec : object.spec.template.spec);
const containers = (spec) =&gt; [...(spec.initContainers ?? []), ...(spec.containers ?? []), ...(spec.ephemeralContainers ?? [])];

const BASELINE_CAPS = ['AUDIT_WRITE', 'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'KILL', 'MKNOD',
  'NET_BIND_SERVICE', 'SETFCAP', 'SETGID', 'SETPCAP', 'SETUID', 'SYS_CHROOT'];
const SAFE_SYSCTLS = ['kernel.shm_rmid_forced', 'net.ipv4.ip_local_port_range', 'net.ipv4.ip_unprivileged_port_start',
  'net.ipv4.tcp_syncookies', 'net.ipv4.ping_group_range', 'net.ipv4.ip_local_reserved_ports', 'net.ipv4.tcp_keepalive_time',
  'net.ipv4.tcp_fin_timeout', 'net.ipv4.tcp_keepalive_intvl', 'net.ipv4.tcp_keepalive_probes', 'net.ipv4.tcp_rmem',
  'net.ipv4.tcp_wmem', 'net.ipv4.tcp_slow_start_after_idle', 'net.ipv4.tcp_notsent_lowat'];
const SELINUX_TYPES = ['', 'container_t', 'container_init_t', 'container_kvm_t', 'container_engine_t'];
const RESTRICTED_VOLUMES = ['configMap', 'csi', 'downwardAPI', 'emptyDir', 'ephemeral', 'persistentVolumeClaim', 'projected', 'secret'];

const baseline = (spec) =&gt; {
  const found = [];
  const pod = spec.securityContext ?? {};
  for (const field of ['hostNetwork', 'hostPID', 'hostIPC']) if (spec[field]) found.push(&#96;&#36;{field}: true&#96;);
  for (const volume of spec.volumes ?? []) if (volume.hostPath) found.push(&#96;volume &#36;{volume.name}: hostPath&#96;);
  for (const { name } of pod.sysctls ?? []) if (!SAFE_SYSCTLS.includes(name)) found.push(&#96;sysctl &#36;{name} ngoài danh sách an toàn&#96;);
  const common = (context, who) =&gt; {
    if (context.windowsOptions?.hostProcess) found.push(&#96;&#36;{who}: hostProcess&#96;);
    if (context.seccompProfile?.type === 'Unconfined') found.push(&#96;&#36;{who}: seccomp Unconfined&#96;);
    if (context.appArmorProfile?.type === 'Unconfined') found.push(&#96;&#36;{who}: AppArmor Unconfined&#96;);
    const se = context.seLinuxOptions ?? {};
    if (!SELINUX_TYPES.includes(se.type ?? '') || se.user || se.role) found.push(&#96;&#36;{who}: seLinuxOptions không được phép&#96;);
  };
  common(pod, 'Pod');
  for (const c of containers(spec)) {
    const context = c.securityContext ?? {};
    common(context, c.name);
    if (context.privileged) found.push(&#96;&#36;{c.name}: privileged: true&#96;);
    if (context.procMount &amp;&amp; context.procMount !== 'Default') found.push(&#96;&#36;{c.name}: procMount &#36;{context.procMount}&#96;);
    for (const cap of context.capabilities?.add ?? []) if (!BASELINE_CAPS.includes(cap)) found.push(&#96;&#36;{c.name}: thêm capability &#36;{cap}&#96;);
    for (const port of c.ports ?? []) if (port.hostPort) found.push(&#96;&#36;{c.name}: hostPort &#36;{port.hostPort}&#96;);
    const handlers = [c.livenessProbe, c.readinessProbe, c.startupProbe, c.lifecycle?.postStart, c.lifecycle?.preStop];
    if (handlers.some((h) =&gt; h?.httpGet?.host || h?.tcpSocket?.host)) found.push(&#96;&#36;{c.name}: probe/hook đặt trường host&#96;);
  }
  return found;
};

const restrictedExtra = (spec) =&gt; {
  const found = [];
  const pod = spec.securityContext ?? {};
  // hostUsers: false = the Pod has its own user namespace, so the two root checks are relaxed.
  const ownUsers = spec.hostUsers === false;
  for (const volume of spec.volumes ?? []) {
    const type = Object.keys(volume).find((key) =&gt; key !== 'name');
    if (!RESTRICTED_VOLUMES.includes(type)) found.push(&#96;volume &#36;{volume.name}: loại &#36;{type} không được phép&#96;);
  }
  if (!ownUsers &amp;&amp; pod.runAsNonRoot === false) found.push('Pod: runAsNonRoot: false');
  if (!ownUsers &amp;&amp; pod.runAsUser === 0) found.push('Pod: runAsUser: 0');
  for (const c of containers(spec)) {
    const context = c.securityContext ?? {};
    if (context.allowPrivilegeEscalation !== false) found.push(&#96;&#36;{c.name}: chưa đặt allowPrivilegeEscalation: false&#96;);
    // A container value wins over the Pod value.
    if (!ownUsers &amp;&amp; (context.runAsNonRoot ?? pod.runAsNonRoot) !== true) found.push(&#96;&#36;{c.name}: chưa đặt runAsNonRoot: true&#96;);
    if (!ownUsers &amp;&amp; context.runAsUser === 0) found.push(&#96;&#36;{c.name}: runAsUser: 0&#96;);
    const seccomp = (context.seccompProfile ?? pod.seccompProfile)?.type;
    if (!['RuntimeDefault', 'Localhost'].includes(seccomp)) found.push(&#96;&#36;{c.name}: chưa chọn seccompProfile&#96;);
    if (!(context.capabilities?.drop ?? []).includes('ALL')) found.push(&#96;&#36;{c.name}: chưa bỏ capability ALL&#96;);
    for (const cap of context.capabilities?.add ?? []) {
      if (cap !== 'NET_BIND_SERVICE') found.push(&#96;&#36;{c.name}: restricted không cho thêm &#36;{cap}&#96;);
    }
  }
  return found;
};

export const violations = (level, spec) =&gt; {
  if (level === 'privileged') return [];
  if (level === 'baseline') return baseline(spec);
  return [...baseline(spec), ...restrictedExtra(spec)];
};</code></pre>
<p><strong><code>01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — real kubectl (client only): add the label to a Namespace, and see what a generated Deployment lacks.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { HERE, load, podSpec } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (args, input) =&gt; execFileSync('kubectl', args, { env, input, encoding: 'utf8' });

const namespace = kubectl(['create', 'namespace', 'bai-8-3', '--dry-run=client', '-o', 'yaml']);
console.log('$ kubectl label --local -f &lt;namespace bai-8-3&gt; pod-security.kubernetes.io/enforce=baseline -o yaml');
process.stdout.write(kubectl(['label', '--local', '-f', '-', 'pod-security.kubernetes.io/enforce=baseline', '-o', 'yaml'], namespace));

console.log('$ kubectl create deployment labflow-api --image=node:22-alpine --dry-run=client -o yaml');
process.stdout.write(kubectl(['create', 'deployment', 'labflow-api', '--image=node:22-alpine', '--dry-run=client', '-o', 'yaml']));

for (const file of fs.readdirSync(path.resolve(HERE)).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
  const objects = load(file);
  console.log(&#96;&#36;{file}: &#36;{objects.map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;).join(' ')}&#96;);
  // Also make sure the JavaScript embedded in the manifest at least parses.
  for (const o of objects) {
    if (o.kind === 'Namespace') continue;
    for (const c of podSpec(o).containers) if (c.command?.[1] === '-e') new Function(c.args[0]);
  }
}</code></pre>
<p><strong><code>02-ba-muc.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — every Pod of the lesson against the three levels.
import { HEADER, load, podSpec, violations } from './lib.mjs';

console.log(HEADER);
console.log('tệp'.padEnd(20), 'privileged'.padEnd(11), 'baseline'.padEnd(9), 'restricted');
for (const file of ['nguy-hiem.yaml', 'ngay-tho.yaml', 'root-bi-chan.yaml', 'da-siet.yaml']) {
  const spec = podSpec(load(file)[0]);
  const cell = (level) =&gt; {
    const n = violations(level, spec).length;
    return n === 0 ? 'đạt' : &#96;&#36;{n} lỗi&#96;;
  };
  console.log(file.padEnd(20), cell('privileged').padEnd(11), cell('baseline').padEnd(9), cell('restricted'));
}

console.log('&#92;nChi tiết nguy-hiem.yaml ở mức baseline:');
for (const line of violations('baseline', podSpec(load('nguy-hiem.yaml')[0]))) console.log(' -', line);</code></pre>
<p><strong><code>03-sua-tung-buoc.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — start from the naive Deployment and add one setting at a time.
import { HEADER, load, podSpec, violations } from './lib.mjs';

const spec = podSpec(load('ngay-tho.yaml')[0]);
const api = spec.containers[0];
const steps = [
  ['chưa sửa gì', () =&gt; {}],
  ['+ runAsNonRoot, runAsUser 1000', () =&gt; { spec.securityContext = { runAsNonRoot: true, runAsUser: 1000 }; }],
  ['+ seccompProfile RuntimeDefault', () =&gt; { spec.securityContext.seccompProfile = { type: 'RuntimeDefault' }; }],
  ['+ allowPrivilegeEscalation: false', () =&gt; { api.securityContext = { allowPrivilegeEscalation: false }; }],
  ['+ capabilities drop ALL', () =&gt; { api.securityContext.capabilities = { drop: ['ALL'] }; }],
];

console.log(HEADER);
for (const [title, apply] of steps) {
  apply();
  const left = violations('restricted', spec);
  console.log(&#96;&#92;n&#36;{title} → còn &#36;{left.length} lỗi&#96;);
  for (const line of left) console.log('  -', line);
}
console.log(&#96;&#92;nreadOnlyRootFilesystem đã đặt chưa? &#36;{api.securityContext.readOnlyRootFilesystem ? 'rồi' : 'CHƯA — vậy mà vẫn đạt restricted'}&#96;);</code></pre>
<p><strong><code>04-che-do.mjs</code></strong> — does not simulate a real audit log or warning text.</p>
<pre><code class="language-javascript">// 04 — enforce / warn / audit: what happens to a bare Pod and to a Deployment.
import { HEADER, load, podSpec, violations } from './lib.mjs';

const KEY = 'pod-security.kubernetes.io/';
const submit = (namespace, object) =&gt; {
  const labels = namespace.metadata.labels;
  const spec = podSpec(object);
  const bad = (mode) =&gt; (labels[KEY + mode] ? violations(labels[KEY + mode], spec).length : 0);
  const isPod = object.kind === 'Pod';
  // enforce only looks at Pods; warn and audit also look at workload objects.
  const rejected = isPod &amp;&amp; bad('enforce') &gt; 0;
  const notes = [];
  if (bad('warn') &amp;&amp; !rejected) notes.push(&#96;cảnh báo (&#36;{bad('warn')} lỗi)&#96;);
  if (bad('audit') &amp;&amp; !rejected) notes.push('ghi audit log');
  const result = rejected ? &#96;TỪ CHỐI (&#36;{bad('enforce')} lỗi)&#96; : 'nhận';
  console.log(&#96;  &#36;{object.kind.padEnd(10)} → &#36;{result}&#36;{notes.length ? ' + ' + notes.join(' + ') : ''}&#96;);
  // The controller then tries to create the Pod, and that request is checked again.
  if (!isPod &amp;&amp; !rejected) {
    const n = bad('enforce');
    console.log(&#96;  └ Pod do ReplicaSet tạo → &#36;{n ? &#96;TỪ CHỐI (&#36;{n} lỗi): Deployment có đó, Pod thì không&#96; : 'nhận'}&#96;);
  }
};

console.log(HEADER.replace('pod-security-standards/', 'pod-security-admission/'));
const deployment = load('ngay-tho.yaml')[0];
const pod = { kind: 'Pod', metadata: { name: 'thu' }, spec: deployment.spec.template.spec };
for (const namespace of load('ns.yaml')) {
  const { enforce, warn } = { enforce: namespace.metadata.labels[&#96;&#36;{KEY}enforce&#96;], warn: namespace.metadata.labels[&#96;&#36;{KEY}warn&#96;] };
  console.log(&#96;&#36;{namespace.metadata.name} (enforce=&#36;{enforce}, warn=&#36;{warn})&#96;);
  submit(namespace, pod);
  submit(namespace, deployment);
}</code></pre>
<p><strong><code>05-kubelet.mjs</code></strong> — simulates one check only and pulls no image.</p>
<pre><code class="language-javascript">// 05 — the second gate: when runAsNonRoot is true, the kubelet looks at the user of the IMAGE.
// The three error messages are copied from kubelet's verifyRunAsNonRoot (security_context_others.go).
const check = ({ runAsNonRoot, runAsUser }, image) =&gt; {
  if (!runAsNonRoot) return 'chạy (không ai kiểm)';
  if (runAsUser !== undefined) {
    return runAsUser === 0 ? "container's runAsUser breaks non-root policy" : &#96;chạy với UID &#36;{runAsUser}&#96;;
  }
  if (image.uid === 0) return 'container has runAsNonRoot and image will run as root';
  if (image.uid === undefined) {
    return &#96;container has runAsNonRoot and image has non-numeric user (&#36;{image.user}), cannot verify user is non-root&#96;;
  }
  return &#96;chạy với UID &#36;{image.uid}&#96;;
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã nguồn kubelet, hàm verifyRunAsNonRoot');
const cases = [
  ['image không có USER', { uid: 0 }, {}],
  ['image không có USER', { uid: 0 }, { runAsNonRoot: true }],
  ['Dockerfile: USER node', { user: 'node' }, { runAsNonRoot: true }],
  ['Dockerfile: USER 1000', { uid: 1000 }, { runAsNonRoot: true }],
  ['Dockerfile: USER node', { user: 'node' }, { runAsNonRoot: true, runAsUser: 1000 }],
  ['image không có USER', { uid: 0 }, { runAsNonRoot: true, runAsUser: 0 }],
];
for (const [title, image, context] of cases) {
  const shown = Object.entries(context).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ') || '(không đặt gì)';
  console.log(&#96;&#92;n&#36;{title} | &#36;{shown}&#92;n  → &#36;{check(context, image)}&#96;);
}</code></pre>
<p><strong><code>06-capability.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — turn the CapEff hex number of /proc/&lt;pid&gt;/status into capability names.
// Index in this list = bit number in the Linux kernel (linux/capability.h).
const NAMES = ['CHOWN', 'DAC_OVERRIDE', 'DAC_READ_SEARCH', 'FOWNER', 'FSETID', 'KILL', 'SETGID', 'SETUID', 'SETPCAP',
  'LINUX_IMMUTABLE', 'NET_BIND_SERVICE', 'NET_BROADCAST', 'NET_ADMIN', 'NET_RAW', 'IPC_LOCK', 'IPC_OWNER', 'SYS_MODULE',
  'SYS_RAWIO', 'SYS_CHROOT', 'SYS_PTRACE', 'SYS_PACCT', 'SYS_ADMIN', 'SYS_BOOT', 'SYS_NICE', 'SYS_RESOURCE', 'SYS_TIME',
  'SYS_TTY_CONFIG', 'MKNOD', 'LEASE', 'AUDIT_WRITE', 'AUDIT_CONTROL', 'SETFCAP'];

const decode = (hex) =&gt; NAMES.filter((_, bit) =&gt; (BigInt(&#96;0x&#36;{hex}&#96;) &gt;&gt; BigInt(bit)) &amp; 1n);

// Pass your own value as an argument; otherwise two sample masks are decoded.
const samples = process.argv[2] ? [process.argv[2]] : ['00000000a80425fb', '0000000000000000'];
for (const hex of samples) {
  const names = decode(hex);
  console.log(&#96;CapEff &#36;{hex} → &#36;{names.length} quyền (chỉ giải mã bit 0–31)&#96;);
  for (let i = 0; i &lt; names.length; i += 5) console.log('  ' + names.slice(i, i + 5).join(' '));
}</code></pre>
<p><strong><code>07-ghi-dia.mjs</code></strong> — works correctly only on macOS/Linux; on Windows, run it inside WSL (see section 5).</p>
<pre><code class="language-javascript">// 07 — which writes break on a read-only disk? Here a chmod 555 folder stands in for the read-only image.
import fs from 'node:fs';
import path from 'node:path';

// Windows has no process.getuid, and chmod 555 on a folder does not block writes there.
if (process.platform === 'win32') {
  console.log('Chương trình này cần macOS hoặc Linux. Trên Windows, hãy chạy trong WSL.');
  process.exit(0);
}

const root = path.resolve('tmp/bai-8-3-ghi');
const image = path.join(root, 'app');
const scratch = path.join(root, 'tmp');
if (fs.existsSync(image)) fs.chmodSync(image, 0o755);
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(image, { recursive: true });
fs.mkdirSync(scratch);

const attempt = (title, file) =&gt; {
  try {
    fs.writeFileSync(file, 'x');
    console.log(&#96;&#36;{title}: ghi được&#96;);
  } catch (error) {
    console.log(&#96;&#36;{title}: HỎNG, error.code = &#36;{error.code}&#96;);
  }
};

try {
  fs.chmodSync(image, 0o555);
  console.log(&#96;UID đang chạy khác 0? &#36;{process.getuid() !== 0}&#96;);
  attempt('ghi cạnh mã nguồn (app/cache.json)', path.join(image, 'cache.json'));
  attempt('ghi vào thư mục tạm (tmp/cache.json)', path.join(scratch, 'cache.json'));
} finally {
  fs.chmodSync(image, 0o755);
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<p><strong><code>08-soat.mjs</code></strong> — exits with code 1 when a file fails, so CI stops. Output for the lesson's original files (<code>ĐẠT</code> = pass, <code>HỎNG</code> = fail, <code>luật nhóm</code> = team rule):</p>
<pre><code class="language-javascript">// 08 — a CI gate. Usage: node 08-soat.mjs [folder-with-your-copy]
import { HERE, load, podSpec, violations } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
let failed = 0;
for (const file of ['da-siet.yaml', 'ngay-tho.yaml']) {
  const spec = podSpec(load(file, dir)[0]);
  const found = violations('restricted', spec);
  // Two rules of our own: they are NOT part of Pod Security Standards.
  for (const c of spec.containers) {
    if (c.securityContext?.readOnlyRootFilesystem !== true) found.push(&#96;&#36;{c.name}: (luật nhóm) đĩa gốc còn ghi được&#96;);
  }
  if (spec.automountServiceAccountToken !== false) found.push('(luật nhóm) còn gắn token ServiceAccount');
  console.log(&#96;&#36;{found.length ? 'HỎNG' : 'ĐẠT '} &#36;{file}&#96;);
  for (const line of found) console.log('     -', line);
  if (found.length) failed++;
}
console.log(&#96;&#36;{failed} tệp hỏng&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<div class="out">ĐẠT  da-siet.yaml
HỎNG ngay-tho.yaml
     - api: chưa đặt allowPrivilegeEscalation: false
     - api: chưa đặt runAsNonRoot: true
     - api: chưa chọn seccompProfile
     - api: chưa bỏ capability ALL
     - api: (luật nhóm) đĩa gốc còn ghi được
     - (luật nhóm) còn gắn token ServiceAccount
1 tệp hỏng</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy every <code>.yaml</code> file into a folder <code>thu-8-3/</code>. Run <code>node chay/k8s-8-3-pod-security/08-soat.mjs "&#36;PWD/thu-8-3"</code> (<code>&#36;PWD</code> works in PowerShell too).</li>
<li>In <code>thu-8-3/da-siet.yaml</code>, delete the line <code>readOnlyRootFilesystem: true</code>. Predict, then rerun. Restore it.</li>
<li>In the same file, under <code>drop: ["ALL"]</code> add the line <code>add: ["NET_ADMIN"]</code> (indented like <code>drop</code>). Rerun and read the two reasons. Remove the line.</li>
<li>Fix <code>thu-8-3/ngay-tho.yaml</code> until no violations remain. Include a <code>volumeMounts</code> entry for <code>/tmp</code>: the lesson's app writes there.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>1 tệp hỏng</code> (1 file failed); step 2 prints <code>2 tệp hỏng</code> with exactly one writable-root-disk line under <code>da-siet.yaml</code>; step 3 shows two lines naming <code>NET_ADMIN</code> under <code>da-siet.yaml</code>; step 4 prints <code>0 tệp hỏng</code>. With a kind cluster, also do section 9.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">securityContext</span><span class="v">The manifest block declaring a Pod's or container's privileges.</span></div>
<div class="kv"><span class="k">Pod Security Standards</span><span class="v">The three levels privileged, baseline, restricted.</span></div>
<div class="kv"><span class="k">Pod Security Admission</span><span class="v">The part of the API server that enforces them by namespace label.</span></div>
<div class="kv"><span class="k">Capability</span><span class="v">The right to do one kind of special action; can be dropped or added individually.</span></div>
<div class="kv"><span class="k">seccomp</span><span class="v">Limits which requests a process may send to the kernel.</span></div>
<div class="kv"><span class="k">Privilege escalation</span><span class="v">Getting more rights starting from fewer.</span></div>
<div class="kv"><span class="k">Root filesystem</span><span class="v">The disk a container sees from its image, starting at /.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Containers share the node's kernel, so the privileges of the process inside matter.</li>
<li>baseline forbids dangerous things; restricted makes you declare safe ones.</li>
<li>No root: set a numeric UID and turn on <code>runAsNonRoot</code>.</li>
<li>Drop <code>ALL</code> capabilities, forbid escalation, use the runtime's default seccomp.</li>
<li>A read-only disk is worth doing, but Pod Security will not require it for you.</li>
<li><code>enforce</code> only checks Pods: a "created" Deployment with zero Pods means read the ReplicaSet events.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pod Security Standards</span><span class="lc-sub">The authoritative table of forbidden and required fields per level.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-admission/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Pod Security Admission</span><span class="lc-sub">Namespace labels, the three modes and exemptions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Configure a Security Context</span><span class="lc-sub">The official exercise with runAsUser, capabilities, seccomp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2019/02/11/runc-and-cve-2019-5736/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">runc and CVE-2019-5736</span><span class="lc-sub">The official blog post on the container escape and its mitigations.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/user-namespaces/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">User Namespaces</span><span class="lc-sub">hostUsers: false and how it relates to Pod Security.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Pod Security Standards</span>
<h2>Một Pod chỉ nên có đúng những quyền nó cần, và cụm phải từ chối Pod đòi nhiều hơn</h2>
<p class="lead">Nếu kẻ xấu chạy được lệnh bên trong container của bạn, chúng làm được gì tiếp? Học xong, bạn cho ứng dụng chạy không phải root, khoá đĩa chỉ đọc, bỏ các quyền thừa, và dán một nhãn để namespace tự từ chối Pod nguy hiểm.</p>
<p>Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code> và <code>kubectl</code> (chỉ chương trình 01 gọi tới). Tám chương trình trong bài chạy <em>không cần cụm</em>; chạy chúng từ thư mục chứa <code>chay/</code>. Mục 9 cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output trong bài đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1). Bản kubectl này đã hết hỗ trợ; bạn hãy dùng bản còn hỗ trợ.</p>
<p>Ba loại nội dung, đừng lẫn: <strong>chạy thật</strong> ở máy soạn (chương trình 01 và 07), <strong>mô phỏng hoặc tính toán bằng Node</strong> (02–06, 08), và <strong>lệnh cho bạn gõ</strong> trên cụm kind (không in kết quả).</p>
<div class="callout warn"><p><strong>Chép các tệp trước khi chạy.</strong> Năm tệp YAML nằm trong các mục 2–7; <code>lib.mjs</code> và các chương trình nằm ở mục “Mã đầy đủ” gần cuối. Đặt tất cả vào <code>chay/k8s-8-3-pod-security/</code>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4 — Chạy một container cho an toàn</a>, <a href="/courses/docker/learn?lessonSlug=dk-7-4-tmpfs-bi-mat">Docker 7.4 — gốc chỉ đọc</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-7-capabilities">Operating Systems 9.7 — capabilities</a>: đừng chạy container bằng root, khoá đĩa gốc, và chia quyền root thành từng mẩu nhỏ. Bài này không dạy lại nền Linux. Bài này dạy cách <em>khai</em> những điều đó trong Kubernetes và cách bắt <em>cả namespace</em> phải tuân theo.</p></div>

<h3>1. Container không phải máy ảo</h3>
<p><strong>Container</strong> (hộp chạy ứng dụng) chỉ là một tiến trình bị rào lại. Nó dùng chung <strong>kernel</strong> (nhân hệ điều hành) với node (máy chạy Pod) và với mọi container khác trên node đó.</p>
<p><strong>Liên tưởng:</strong> nhiều tổ bếp thuê chung một toà nhà. Mỗi tổ có vách ngăn riêng, nhưng móng và đường điện là một. <strong>root</strong> (người dùng quản trị, UID 0) giống người cầm chìa vạn năng. Nếu vách ngăn có một kẽ hở, người cầm chìa vạn năng đi được rất xa.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã của bạn + thư viện</span><span class="lz-v">Nơi lỗ hổng thường xuất hiện đầu tiên (ví dụ chạy được lệnh từ xa).</span></div>
<div class="lz-layer"><span class="lz-k">Người dùng của tiến trình</span><span class="lz-v">Không root thì kẻ đột nhập bị bó trong quyền của một người dùng thường.</span></div>
<div class="lz-layer"><span class="lz-k">Capabilities + seccomp</span><span class="lz-v">Bớt những việc đặc biệt và những lời gọi vào kernel.</span></div>
<div class="lz-layer"><span class="lz-k">Vách của container</span><span class="lz-v">privileged, hostPath, hostPID, hostNetwork đục thủng vách này.</span></div>
<div class="lz-layer"><span class="lz-k">Kernel dùng chung của node</span><span class="lz-v">Vượt tới đây là chạm được mọi Pod trên node.</span></div>
</div>
<p><strong>securityContext</strong> (khối “bối cảnh bảo mật”) là chỗ trong manifest để khai các tầng đó. Nó có hai cấp: <code>spec.securityContext</code> cho cả Pod, và <code>spec.containers[*].securityContext</code> cho từng container. Trùng trường thì giá trị ở container thắng. Một số trường chỉ có ở một cấp: <code>capabilities</code>, <code>privileged</code>, <code>allowPrivilegeEscalation</code>, <code>readOnlyRootFilesystem</code> ở container; <code>fsGroup</code> ở Pod.</p>

<h3>2. Ba mức của Pod Security Standards</h3>
<p><strong>Pod Security Standards</strong> (bộ chuẩn an toàn cho Pod) là ba mức do dự án Kubernetes định nghĩa sẵn. Bạn không phải tự nghĩ danh sách.</p>
<table><thead><tr><th>Mức</th><th>Ý nghĩa</th><th>Cấm / bắt buộc</th><th>Dùng cho</th></tr></thead><tbody>
<tr><td><code>privileged</code> (đặc quyền)</td><td>Không hạn chế gì</td><td>Không</td><td>Thành phần hệ thống: phần mềm mạng, trình gom log của node</td></tr>
<tr><td><code>baseline</code> (nền)</td><td>Chặn các đường leo thang đã biết</td><td>Cấm privileged, hostNetwork/hostPID/hostIPC, hostPath, hostPort, thêm capability lạ, seccomp Unconfined…</td><td>Ứng dụng thường, bước đầu tiên</td></tr>
<tr><td><code>restricted</code> (siết chặt)</td><td>Thực hành tốt hiện hành</td><td>Mọi điều của baseline, cộng: không root, <code>allowPrivilegeEscalation: false</code>, bỏ capability <code>ALL</code>, chọn seccomp, chỉ vài loại volume</td><td>Ứng dụng của bạn trên production</td></tr>
</tbody></table>
<p>Điểm hay nhầm: baseline là <em>cấm làm điều xấu</em> (không khai gì vẫn đạt). restricted là <em>phải khai điều tốt</em> (không khai gì thì trượt).</p>
<p>Hãy nhìn một Pod xấu nhất có thể. <strong>Đừng chạy thật</strong> tệp này trên cụm nào bạn quan tâm: nó gắn toàn bộ đĩa của node vào container.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: nguy-hiem
  namespace: bai-8-3
spec:
  hostNetwork: true
  hostPID: true
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "3600"]
      securityContext:
        privileged: true
      volumeMounts:
        - name: node-root
          mountPath: /node
  volumes:
    - name: node-root
      hostPath:
        path: /</code></pre>
<p>Chương trình 02 đọc bốn tệp của bài và chấm theo ba mức:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/
tệp                  privileged  baseline  restricted
nguy-hiem.yaml       đạt         4 lỗi     9 lỗi
ngay-tho.yaml        đạt         đạt       4 lỗi
root-bi-chan.yaml    đạt         đạt       đạt
da-siet.yaml         đạt         đạt       đạt

Chi tiết nguy-hiem.yaml ở mức baseline:
 - hostNetwork: true
 - hostPID: true
 - volume node-root: hostPath
 - c: privileged: true</div>
<p>Nhớ dòng <code>root-bi-chan.yaml</code>: đạt cả ba mức, vậy mà ở mục 3 nó vẫn không chạy được.</p>

<h3>3. Không root: runAsNonRoot và runAsUser</h3>
<p>Hai trường này làm hai việc khác nhau:</p>
<div class="kv-grid">
<div class="kv"><span class="k">runAsUser (chạy bằng UID nào)</span><span class="v">Ra lệnh: chạy tiến trình bằng số người dùng này, bất kể image khai gì.</span></div>
<div class="kv"><span class="k">runAsNonRoot (bắt buộc không root)</span><span class="v">Chốt kiểm: nếu sắp chạy bằng UID 0, hoặc không chắc, thì đừng khởi động.</span></div>
<div class="kv"><span class="k">runAsGroup (nhóm chính)</span><span class="v">Số nhóm của tiến trình. Theo tài liệu, bỏ trống thì nhóm chính là 0 (root).</span></div>
<div class="kv"><span class="k">fsGroup (nhóm sở hữu volume)</span><span class="v">Giúp tiến trình không root đọc/ghi volume, ví dụ Secret chế độ 0400 ở bài 4.5.</span></div>
</div>
<p>Pod dưới đây đã đạt mức restricted. Nó không khai <code>runAsUser</code>, vì mức này không bắt buộc trường đó:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: root-bi-chan
  namespace: bai-8-3-chat
spec:
  securityContext:
    runAsNonRoot: true
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: node:22-alpine
      command: ["sleep", "3600"]
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop: ["ALL"]</code></pre>
<p>Image <code>node:22-alpine</code> không đặt <code>USER</code>, nên mặc định chạy bằng root. Cửa nhận Pod chỉ đọc YAML, không mở image ra xem, nên cho qua. Tới lượt <strong>kubelet</strong> (người quản lý trên node) kiểm image thì nó không tạo container. Đó là cửa thứ hai.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Admission (kiểm soát nhận)</span><span class="lz-d">Chỉ đọc YAML. Sai thì Pod không được tạo.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">kubelet</span><span class="lz-d">Biết người dùng của image. Sai thì Pod có đó nhưng container không được tạo (<code>CreateContainerConfigError</code>).</span></div>
<div class="lz-step"><span class="lz-k">Lúc chạy</span><span class="lz-t">kernel</span><span class="lz-d">Thiếu quyền thì lời gọi hỏng, ứng dụng báo lỗi.</span></div>
</div>
<p>Chương trình 05 tái hiện luật của cửa 2. Ba câu báo lỗi tiếng Anh được chép từ mã nguồn kubelet:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã nguồn kubelet, hàm verifyRunAsNonRoot

image không có USER | (không đặt gì)
  → chạy (không ai kiểm)

image không có USER | runAsNonRoot=true
  → container has runAsNonRoot and image will run as root

Dockerfile: USER node | runAsNonRoot=true
  → container has runAsNonRoot and image has non-numeric user (node), cannot verify user is non-root

Dockerfile: USER 1000 | runAsNonRoot=true
  → chạy với UID 1000

Dockerfile: USER node | runAsNonRoot=true runAsUser=1000
  → chạy với UID 1000

image không có USER | runAsNonRoot=true runAsUser=0
  → container's runAsUser breaks non-root policy</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Dockerfile của tôi đã có <code>USER node</code>, thế là xong”.</strong> Với <code>runAsNonRoot: true</code>, kubelet cần một <em>con số</em> để biết đó không phải UID 0. Chữ <code>node</code> thì nó không kiểm được và từ chối. Sửa một trong hai: viết <code>USER 1000</code> trong Dockerfile, hoặc thêm <code>runAsUser: 1000</code> trong manifest. Trong image Node chính thức, người dùng <code>node</code> có UID 1000.</p></div>
<p>Dockerfile đã sửa (không chạy trong bài, cần Docker):</p>
<pre><code class="language-text">FROM node:22-alpine
WORKDIR /app
COPY . .
USER 1000
CMD ["node", "server.js"]</code></pre>
<p><code>COPY . .</code> để các tệp thuộc về root; UID 1000 chỉ cần <em>đọc</em> chúng để chạy. Nếu cho UID 1000 sở hữu mã nguồn (<code>COPY --chown=1000:1000</code>), kẻ đột nhập qua app sửa được chính mã đó khi đĩa gốc còn ghi được, mà restricted không bắt đĩa chỉ đọc. Chỉ <code>chown</code> thư mục nào app thật sự phải ghi, ví dụ thêm <code>RUN mkdir -p uploads &amp;&amp; chown 1000:1000 uploads</code> trước dòng <code>USER</code>.</p>
<p><strong>Nếu app phải nghe cổng 80 thì sao?</strong> Đừng. Cho app nghe cổng cao (3000, 8080) rồi để <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service</a> đổi cổng 80 sang. Người dùng không thấy khác gì.</p>

<h3>4. Capabilities, leo thang quyền và seccomp</h3>
<p><strong>Capability</strong> (một mẩu quyền của root) cho phép làm một loại việc đặc biệt. Ví dụ <code>NET_ADMIN</code> cấu hình mạng, <code>SYS_ADMIN</code> làm được rất nhiều việc quản trị. Liên tưởng: thay vì đưa cả chùm chìa, ta tháo từng chiếc.</p>
<p>Trong manifest, tên viết <em>không có</em> tiền tố <code>CAP_</code>. Cách làm chuẩn là bỏ hết rồi thêm lại đúng cái cần: <code>drop: ["ALL"]</code>. Mức restricted chỉ cho thêm lại <code>NET_BIND_SERVICE</code> (nghe cổng dưới 1024).</p>
<p><strong>Lưu ý: với người dùng không root, chỉ <code>add</code> thường chưa đủ để nghe cổng dưới 1024; cứ nghe cổng cao như mục 3.</strong> Lý do: Linux giữ nhiều tập capability cho một tiến trình. <code>CapBnd</code> là <em>giới hạn trên</em> (những quyền được phép có), còn <code>CapEff</code> là quyền <em>đang dùng được</em>. Với UID khác 0, quyền bạn <code>add</code> thường vào <code>CapBnd</code> mà không vào <code>CapEff</code>. Ví dụ minh hoạ (không phải output chạy thật; <code>400</code> hệ 16 là bit của <code>NET_BIND_SERVICE</code>):</p>
<pre><code class="language-text">securityContext: runAsUser 1000, drop ["ALL"], add ["NET_BIND_SERVICE"]

CapBnd  0000000000000400   được phép có NET_BIND_SERVICE
CapEff  0000000000000000   nhưng đang không cầm quyền nào
listen(80)                 thường bị từ chối: EACCES</code></pre>
<p>Có runtime hạ ngưỡng “cổng thấp” (sysctl <code>net.ipv4.ip_unprivileged_port_start</code>), khi đó nghe cổng 80 lại được dù <code>CapEff</code> rỗng. Vì kết quả tuỳ cụm, đừng dựa vào nó.</p>
<p>Linux ghi quyền của một tiến trình thành một số hệ 16 trong <code>/proc/&lt;pid&gt;/status</code>, dòng <code>CapEff</code> (đang có hiệu lực). Chương trình 06 đổi số đó ra tên. <code>00000000a80425fb</code> là giá trị mẫu thường thấy ở container chạy root với thiết lập mặc định; máy bạn có thể khác.</p>
<div class="out">CapEff 00000000a80425fb → 14 quyền (chỉ giải mã bit 0–31)
  CHOWN DAC_OVERRIDE FOWNER FSETID KILL
  SETGID SETUID SETPCAP NET_BIND_SERVICE NET_RAW
  SYS_CHROOT MKNOD AUDIT_WRITE SETFCAP
CapEff 0000000000000000 → 0 quyền (chỉ giải mã bit 0–31)</div>
<p>Chú ý <code>NET_RAW</code> (tự tạo gói tin thô) nằm trong số mặc định đó. Container root không khai gì vẫn cầm nó. <code>drop: ["ALL"]</code> lấy nó đi.</p>
<p>Hai thiết lập đi kèm:</p>
<ul>
<li><code>allowPrivilegeEscalation: false</code>: tiến trình con không được có nhiều quyền hơn tiến trình cha (cờ <code>no_new_privs</code> của Linux). Ví dụ chương trình mang bit <em>setuid</em> không còn biến bạn thành root. Mặc định trường này là <em>true</em>.</li>
<li><code>seccompProfile.type: RuntimeDefault</code>: <strong>seccomp</strong> (bộ lọc lời gọi vào kernel) dùng bộ lọc mặc định của container runtime (phần mềm chạy container): chỉ cho những lời gọi hệ thống nằm trong danh sách cho phép, còn lại bị từ chối. Một số lời gọi chỉ được cho phép kèm điều kiện, ví dụ về tham số hoặc capability đang có. Không khai, và kubelet không bật mặc định seccomp, thì container chạy không có bộ lọc.</li>
</ul>

<h3>5. Đĩa gốc chỉ đọc</h3>
<p><code>readOnlyRootFilesystem: true</code> biến hệ tệp của image thành chỉ đọc. Kẻ đột nhập không sửa được mã nguồn, không thả thêm công cụ cạnh app. Ứng dụng cần chỗ ghi thì bạn cấp riêng một <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">volume</a> <code>emptyDir</code> (thư mục tạm sống cùng Pod).</p>
<div class="callout danger"><p><strong>Điều quan trọng nhất của bài:</strong> <code>readOnlyRootFilesystem</code> <em>không nằm trong</em> bất kỳ mức nào của Pod Security Standards. Namespace <code>restricted</code> vẫn nhận Pod có đĩa ghi được. Muốn bắt buộc, nhóm bạn phải tự kiểm trong CI hoặc dùng công cụ chính sách (bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">8.4</a>).</p></div>
<p>Chuyện gì hỏng khi khoá đĩa? Mọi chỗ app lén ghi: cache cạnh mã nguồn, tệp tải lên tạm, thư mục nhà của người dùng. Chương trình 07 chạy thật một phiên bản thu nhỏ. Nó dùng thư mục <code>chmod 555</code> <em>đóng vai</em> đĩa chỉ đọc:</p>
<div class="callout warn"><p><strong>Chương trình 07 chỉ chạy đúng trên macOS/Linux; Windows hãy chạy trong WSL</strong> (Linux chạy bên trong Windows). Windows không có <code>process.getuid</code>, và <code>chmod 555</code> trên thư mục không chặn ghi ở đó, nên khi chạy thẳng trên Windows chương trình chỉ in lời nhắc rồi thoát. Trong WSL, hãy chép tệp vào thư mục nhà của Linux rồi chạy <code>node 07-ghi-dia.mjs</code> ở đó: trên ổ Windows gắn vào (<code>/mnt/c</code>), <code>chmod</code> có thể không có tác dụng.</p></div>
<div class="out">UID đang chạy khác 0? true
ghi cạnh mã nguồn (app/cache.json): HỎNG, error.code = EACCES
ghi vào thư mục tạm (tmp/cache.json): ghi được</div>
<p>Trên máy soạn mã lỗi là <code>EACCES</code> (không có quyền), vì đây chỉ là đổi quyền thư mục. Trong container có đĩa chỉ đọc thật trên Linux, lỗi mong đợi là <code>EROFS</code> (read-only file system). Chạy bằng root thì <code>chmod</code> không chặn được, nên chương trình in thêm dòng kiểm UID.</p>
<p><strong>Cách tìm chỗ app ghi:</strong> bật chỉ đọc ở staging (môi trường chạy thử giống thật), chạy đủ các tính năng, đọc log tìm <code>EROFS</code>, rồi cấp <code>emptyDir</code> đúng thư mục đó. Dữ liệu cần giữ lâu thì không để ở <code>emptyDir</code>: Pod bị xoá là mất.</p>

<h3>6. Sửa một Deployment cho đạt restricted</h3>
<p>Đây là điểm xuất phát: API LabFlow tí hon, không khai gì về bảo mật.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-8-3-chat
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
        - name: api
          image: node:22-alpine
          command: ["node", "-e"]
          args:
            - |
              const fs = require('node:fs');
              require('node:http').createServer((req, res) =&gt; {
                fs.writeFileSync('/tmp/last-hit.txt', new Date().toISOString());
                res.end('uid=' + process.getuid() + '&#92;n');
              }).listen(3000);
              process.on('SIGTERM', () =&gt; process.exit(0));
          ports:
            - containerPort: 3000</code></pre>
<p>Manifest do <code>kubectl create deployment</code> sinh ra cũng y như vậy, không có <code>securityContext</code> nào (chương trình 01, mục 7). Giờ thêm từng thiết lập và đếm lỗi còn lại:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/

chưa sửa gì → còn 4 lỗi
  - api: chưa đặt allowPrivilegeEscalation: false
  - api: chưa đặt runAsNonRoot: true
  - api: chưa chọn seccompProfile
  - api: chưa bỏ capability ALL

+ runAsNonRoot, runAsUser 1000 → còn 3 lỗi
  - api: chưa đặt allowPrivilegeEscalation: false
  - api: chưa chọn seccompProfile
  - api: chưa bỏ capability ALL

+ seccompProfile RuntimeDefault → còn 2 lỗi
  - api: chưa đặt allowPrivilegeEscalation: false
  - api: chưa bỏ capability ALL

+ allowPrivilegeEscalation: false → còn 1 lỗi
  - api: chưa bỏ capability ALL

+ capabilities drop ALL → còn 0 lỗi

readOnlyRootFilesystem đã đặt chưa? CHƯA — vậy mà vẫn đạt restricted</div>
<p>Bản hoàn chỉnh, thêm đĩa chỉ đọc, <code>/tmp</code> riêng và tắt token ServiceAccount (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-8-3-chat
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
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        runAsGroup: 1000
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "-e"]
          args:
            - |
              const fs = require('node:fs');
              require('node:http').createServer((req, res) =&gt; {
                fs.writeFileSync('/tmp/last-hit.txt', new Date().toISOString());
                res.end('uid=' + process.getuid() + '&#92;n');
              }).listen(3000);
              process.on('SIGTERM', () =&gt; process.exit(0));
          ports:
            - containerPort: 3000
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir:
            sizeLimit: 64Mi</code></pre>
<p>Dòng cuối của đầu ra 03 ở trên nhắc lại điều ở mục 5: đạt restricted chưa chắc đã khoá đĩa. <code>sizeLimit</code> đặt trần cho <code>/tmp</code>; vượt trần thì Pod bị đuổi, thay vì ăn dần đĩa của node.</p>

<h3>7. Pod Security Admission: một nhãn cho cả namespace</h3>
<p><strong>Pod Security Admission</strong> (bộ kiểm nhận Pod có sẵn trong API server) thực thi ba mức trên. Nó thay cho <em>PodSecurityPolicy</em>, đã bị gỡ ở Kubernetes 1.25. Bạn bật nó bằng <strong>nhãn trên namespace</strong>. Liên tưởng: tấm biển trước cửa bếp ghi “vào đây phải đội mũ”.</p>
<table><thead><tr><th>Chế độ (nhãn <code>pod-security.kubernetes.io/…</code>)</th><th>Pod vi phạm thì</th><th>Xét Deployment, Job?</th></tr></thead><tbody>
<tr><td><code>enforce</code> (bắt buộc)</td><td>Bị từ chối</td><td>Không, chỉ xét Pod</td></tr>
<tr><td><code>warn</code> (cảnh báo)</td><td>Vẫn nhận, người gõ lệnh thấy cảnh báo</td><td>Có</td></tr>
<tr><td><code>audit</code> (ghi sổ)</td><td>Vẫn nhận, ghi chú vào nhật ký kiểm toán (nếu cụm có bật)</td><td>Có</td></tr>
</tbody></table>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-3
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-3-chat
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted</code></pre>
<p>Namespace <code>bai-8-3</code> chặn theo baseline và nhắc theo restricted. Namespace <code>bai-8-3-chat</code> chặn theo restricted. Chương trình 01 chạy thật <code>kubectl</code> ở chế độ không cần cụm:</p>
<div class="out">$ kubectl label --local -f &lt;namespace bai-8-3&gt; pod-security.kubernetes.io/enforce=baseline -o yaml
apiVersion: v1
kind: Namespace
metadata:
  labels:
    pod-security.kubernetes.io/enforce: baseline
  name: bai-8-3
spec: {}
status: {}
$ kubectl create deployment labflow-api --image=node:22-alpine --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - image: node:22-alpine
        name: node
        resources: {}
status: {}
da-siet.yaml: Deployment/labflow-api
ngay-tho.yaml: Deployment/labflow-api
nguy-hiem.yaml: Pod/nguy-hiem
ns.yaml: Namespace/bai-8-3 Namespace/bai-8-3-chat
root-bi-chan.yaml: Pod/root-bi-chan</div>
<p>Chương trình 04 gửi cùng một Pod và cùng một Deployment vào hai namespace:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-admission/
bai-8-3 (enforce=baseline, warn=restricted)
  Pod        → nhận + cảnh báo (4 lỗi) + ghi audit log
  Deployment → nhận + cảnh báo (4 lỗi) + ghi audit log
  └ Pod do ReplicaSet tạo → nhận
bai-8-3-chat (enforce=restricted, warn=restricted)
  Pod        → TỪ CHỐI (4 lỗi)
  Deployment → nhận + cảnh báo (4 lỗi)
  └ Pod do ReplicaSet tạo → TỪ CHỐI (4 lỗi): Deployment có đó, Pod thì không</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “<code>kubectl apply</code> báo created, vậy là Pod đang chạy”.</strong> Trong namespace enforce, Deployment vẫn được tạo. Thứ bị từ chối là Pod do ReplicaSet tạo sau đó. Bạn thấy Deployment mãi 0 Pod, và <code>kubectl get pods</code> trống trơn, không có gì để xem log. Lý do nằm ở sự kiện (event) của <strong>ReplicaSet</strong>: <code>kubectl describe rs</code>.</p></div>
<p>Thêm ba điều cần nhớ:</p>
<ul>
<li>Dán nhãn <strong>không giết Pod đang chạy</strong>. Chỉ yêu cầu tạo/sửa mới bị kiểm. Pod cũ vi phạm vẫn sống, tới khi cần tạo lại (rollout, node hỏng) thì bị chặn, đôi khi giữa đêm.</li>
<li><code>enforce-version</code> ghim luật theo một phiên bản (ví dụ <code>v1.37</code>), để nâng cụm không tự đổi luật. Không đặt thì dùng <code>latest</code>.</li>
<li>Namespace không có nhãn thì mặc định không bị hạn chế, trừ khi người quản trị cụm cấu hình mặc định khác hoặc đặt ngoại lệ (exemption).</li>
</ul>

<h3>8. Góc kẻ xấu, và một lỗ hổng thật</h3>
<p>Ai tạo được Pod như <code>nguy-hiem.yaml</code> thì gần như làm chủ node: <code>hostPath: /</code> cho đọc, sửa tệp của máy; <code>hostPID</code> cho thấy tiến trình của node; <code>privileged</code> trao gần hết quyền. Vì thế quyền “tạo Pod” ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC</a> là quyền mạnh. RBAC trả lời <em>ai</em> được tạo Pod; Pod Security trả lời Pod được tạo <em>trông ra sao</em>.</p>
<p><strong>Sự cố thật: CVE-2019-5736 (2019).</strong> Blog chính thức của Kubernetes ngày 11/02/2019 mô tả một lỗi trong <strong>runc</strong> (chương trình thật sự khởi tạo container): tiến trình trong container chạy bằng UID 0 có thể chiếm quyền root trên máy chủ. Cách giảm thiểu trực tiếp họ nêu là chạy container bằng người dùng khác 0, bên cạnh việc nâng cấp runc và chỉ dùng image tin cậy. <em>Bài học:</em> “không root” có thể cứu bạn trước một lỗi mà lúc viết manifest chưa ai biết; và nó không thay cho việc vá.</p>

<h3>9. Chạy thử từng bước trên cụm kind của bạn</h3>
<p><strong>Bước 1.</strong> Tạo hai namespace và thử Pod nguy hiểm mà không lưu gì (<code>--dry-run=server</code> cho API server kiểm thật rồi bỏ):</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-3-pod-security/ns.yaml
kubectl apply --dry-run=server -f chay/k8s-8-3-pod-security/nguy-hiem.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh thứ hai bị từ chối, thông báo có cụm chữ <code>violates PodSecurity</code> và mức <code>baseline</code>, kể tên hostNetwork, hostPID, hostPath, privileged. <strong>Đạt khi:</strong> <code>kubectl get pods -n bai-8-3</code> không có Pod <code>nguy-hiem</code>.</p></div>
<p><strong>Bước 2.</strong> Đưa Deployment ngây thơ vào namespace restricted:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-3-pod-security/ngay-tho.yaml
kubectl get deploy,rs,pods -n bai-8-3-chat
kubectl describe rs -n bai-8-3-chat</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh apply in cảnh báo nhưng vẫn tạo Deployment; Deployment ở READY 0/1; không có Pod; ReplicaSet có sự kiện <code>FailedCreate</code> nhắc <code>violates PodSecurity</code>. <strong>Đạt khi:</strong> bạn chỉ ra được bốn thiếu sót trong sự kiện đó.</p></div>
<p><strong>Bước 3.</strong> Áp bản đã siết, rồi soi từ bên trong:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-8-3-pod-security/da-siet.yaml
kubectl rollout status deploy/labflow-api -n bai-8-3-chat
kubectl exec -n bai-8-3-chat deploy/labflow-api -- id
kubectl exec -n bai-8-3-chat deploy/labflow-api -- grep -E "CapEff|CapBnd|NoNewPrivs|Seccomp" /proc/1/status
kubectl exec -n bai-8-3-chat deploy/labflow-api -- touch /home/node/thu
kubectl exec -n bai-8-3-chat deploy/labflow-api -- touch /tmp/thu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod READY 1/1; <code>id</code> báo uid=1000; CapEff và CapBnd toàn số 0; NoNewPrivs là 1; Seccomp là 2 (đang lọc); <code>touch</code> trong <code>/home/node</code> hỏng với <code>Read-only file system</code> dù thư mục đó thuộc UID 1000; <code>touch /tmp/thu</code> im lặng thành công. <strong>Đạt khi:</strong> đúng cả sáu điểm.</p></div>
<p><strong>Bước 4.</strong> So với một container root không khai gì (đặt ở namespace baseline), và xem cửa thứ hai:</p>
<pre><code class="language-bash">kubectl run goc --image=busybox:1.36 -n bai-8-3 -- sleep 3600
kubectl wait --for=condition=Ready pod/goc -n bai-8-3
kubectl exec -n bai-8-3 goc -- grep -E "CapEff|CapBnd|NoNewPrivs|Seccomp" /proc/1/status
kubectl apply -f chay/k8s-8-3-pod-security/root-bi-chan.yaml
kubectl get pod root-bi-chan -n bai-8-3-chat
kubectl describe pod root-bi-chan -n bai-8-3-chat</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>goc</code> được nhận kèm cảnh báo; CapEff khác 0 (đưa số đó cho chương trình 06). Pod <code>root-bi-chan</code> được tạo nhưng STATUS là <code>CreateContainerConfigError</code>, sự kiện nói image sẽ chạy bằng root. <strong>Đạt khi:</strong> thêm <code>runAsUser: 1000</code>, xoá Pod, áp lại thì Pod chạy.</p></div>
<p>Dọn: <code>kubectl delete namespace bai-8-3 bai-8-3-chat</code>.</p>

<h3>10. Pod không lên sau khi siết: chẩn đoán theo thứ tự</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Không có Pod nào?</span><span class="lz-d">Admission chặn. Đọc event của ReplicaSet (hoặc Job).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CreateContainerConfigError?</span><span class="lz-d">kubelet chặn. Thường là root hoặc USER dạng chữ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">CrashLoopBackOff?</span><span class="lz-d">App chạy rồi chết. <code>kubectl logs --previous</code>: tìm EROFS, EACCES, “permission denied”.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chạy mà một tính năng hỏng?</span><span class="lz-d">Thường là chỗ ghi ít dùng (xuất tệp, tải lên). Cần kiểm thử đủ tính năng.</span></div>
</div>
<p><strong>Nếu image bên thứ ba bắt buộc chạy root thì sao?</strong> Tìm biến thể không root của chính image đó trong tài liệu của nó. Không có thì để nó ở namespace riêng với mức thấp hơn, ghi lý do và người duyệt. Đừng hạ mức của cả namespace ứng dụng. Cơ sở dữ liệu cần chỗ ghi riêng ngoài volume dữ liệu: thử từng image, đừng chép mù cấu hình của API.</p>
<p>Container gỡ lỗi tạm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">bài 9.3</a>) cũng bị kiểm theo mức của namespace.</p>

<h3>11. Pod Security không làm được gì</h3>
<ul>
<li>Không vá lỗ hổng trong mã hay image. App có lỗi vẫn bị khai thác; chỉ là thiệt hại hẹp hơn.</li>
<li>Không ngăn đọc thứ app vốn được đọc: biến môi trường, mật khẩu cơ sở dữ liệu của chính nó.</li>
<li>Không chặn mạng. Việc đó của <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>.</li>
<li>Không đặt giới hạn CPU/RAM (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>).</li>
<li>Không bắt đĩa chỉ đọc, không kiểm image đến từ đâu, không cho viết luật riêng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">bài 8.4</a>).</li>
</ul>
<p>Đọc thêm: <strong>user namespace</strong> (không gian người dùng riêng, trường <code>hostUsers: false</code>) làm root trong Pod chỉ là người dùng thường trên node. Tài liệu ghi tính năng ổn định từ 1.36 và cần node hỗ trợ. Với Pod loại này, restricted nới hai phép kiểm <code>runAsNonRoot</code> và <code>runAsUser</code>. Khái niệm tương tự bên Docker: <a href="/courses/docker/learn?lessonSlug=dk-15-2-rootless-podman">Docker 15.2</a>.</p>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server — Pod Security Admission</div><div class="lz-nsub">Đọc nhãn namespace, kiểm YAML, nhận hoặc từ chối trước khi ghi.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Chỉ lưu đối tượng đã được nhận. Pod bị từ chối không có ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">controller manager — ReplicaSet</div><div class="lz-nsub">Xin tạo Pod, bị từ chối thì ghi event và thử lại sau.</div></div></div>
<div class="lz-node"><span class="lz-badge">S</span><div class="lz-nbody"><div class="lz-ntitle">scheduler</div><div class="lz-nsub">Chọn node cho Pod đã được nhận.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime + kernel</div><div class="lz-nsub">Kiểm runAsNonRoot, rồi kernel áp UID, capabilities, seccomp, đĩa chỉ đọc.</div></div></div>
</div>

<h3>cuongthai.com: Compose thì làm thế nào, khi nào mới cần cái này</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Những thiết lập tương đương làm được ngay, không cần Kubernetes (đoạn này không chạy trong bài, cần Docker; thử từng dòng ở máy nhà trước):</p>
<pre><code class="language-yaml">services:
  api:
    image: labflow-api:1.0
    user: "1000:1000"
    read_only: true
    tmpfs:
      - /tmp
    cap_drop: ["ALL"]
    security_opt:
      - "no-new-privileges:true"</code></pre>
<p>Cái Compose không có là <em>cánh cửa tự động</em>: không ai từ chối một tệp compose quên các dòng này. Bạn phải tự soát tay. Nhãn namespace đáng giá khi nhiều người, nhiều đội cùng đưa Pod lên một cụm, khi chạy image bên thứ ba, hoặc khi khách hàng có yêu cầu kiểm toán. Một người vận hành vài container thì siết ngay trong Compose là đủ.</p>
<div class="note-ct">Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile: build xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Pod Security <strong>không</strong> chặn được vụ này. Nhưng bài học giống nhau: qua được cửa kiểm chưa có nghĩa là chạy được. Đổi <code>securityContext</code> cũng có thể làm app chết, nên phải chạy thử ở staging và smoke-test.</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest và nhãn namespace nằm trong Git, đổi qua pull request, đưa lên bằng CI hoặc <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps</a>. Hạ mức của một namespace là thay đổi phải có người duyệt.</li>
<li>Namespace mới được cấp sẵn nhãn <code>enforce=baseline</code>, <code>warn=restricted</code>; ứng dụng đã sạch cảnh báo thì nâng lên <code>enforce=restricted</code>.</li>
<li>Trước khi dán nhãn lên cụm đang chạy, hỏi thử: <code>kubectl label --dry-run=server --overwrite ns --all pod-security.kubernetes.io/enforce=baseline</code>. Lệnh chỉ cảnh báo Pod nào sẽ vi phạm, không đổi gì (chưa chạy trong bài).</li>
<li>CI có bước soát như chương trình 08 cho các luật nhóm mà Pod Security không có.</li>
<li>Thành phần hệ thống cần đặc quyền nằm ở namespace riêng, quyền deploy vào đó bị hạn chế bằng RBAC.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Vì sao không nên chạy container bằng root?”</strong> Mẫu: container dùng chung kernel với node; nếu thoát ra được, root nguy hiểm hơn nhiều. Chạy UID khác 0 thu hẹp thiệt hại. <em>Đào sâu:</em> vì sao đã có container mà còn lo? Vì cách ly dựa vào kernel và runtime, cả hai đều có thể có lỗi. <em>Lỗi hay gặp:</em> “container là máy ảo nên root không sao”.</p>
<p><strong>1–2 năm — “Apply Deployment thành công mà không có Pod. Bạn làm gì?”</strong> Mẫu: <code>kubectl describe rs</code> đọc event; nếu thấy <code>violates PodSecurity</code> thì sửa securityContext theo từng dòng nó kể. <em>Đào sâu:</em> vì sao Deployment không bị từ chối? <code>enforce</code> chỉ xét Pod. <em>Lỗi hay gặp:</em> đi tìm log của Pod không tồn tại.</p>
<p><strong>1–2 năm — “runAsNonRoot khác runAsUser thế nào?”</strong> Mẫu: một bên là chốt kiểm, một bên là chọn UID. <em>Đào sâu:</em> vì sao <code>USER node</code> bị từ chối? Tên chữ không cho biết UID. <em>Lỗi hay gặp:</em> nghĩ runAsNonRoot tự đổi người dùng.</p>
<p><strong>3+ năm — “Bạn đưa restricted vào cụm đang chạy ra sao?”</strong> Mẫu: warn/audit trước, dry-run phía server, sửa từng ứng dụng, thử staging, rồi enforce từng namespace, ghim version, có danh sách ngoại lệ và đường lui. <em>Đào sâu:</em> giới hạn của Pod Security? Chỉ ba mức, theo namespace, không có luật riêng; cần thêm thì dùng ValidatingAdmissionPolicy hoặc công cụ như Kyverno. <em>Lỗi hay gặp:</em> quên rằng Pod đang chạy không bị đuổi, nên tưởng mọi thứ đã sạch.</p>

<h3>Mã đầy đủ</h3>
<p><strong><code>lib.mjs</code></strong> — bộ chấm. Giữ đúng: các phép kiểm baseline và restricted cho Pod Linux theo trường trong manifest, giá trị container thắng Pod, nới hai phép kiểm khi <code>hostUsers: false</code>. Bỏ qua: Pod Windows, chú thích (annotation) AppArmor kiểu cũ, khác biệt giữa các phiên bản luật, ngoại lệ. Nó không phải mã của Kubernetes; kết quả cuối cùng phải hỏi API server thật.</p>
<pre><code class="language-javascript">// Bộ chấm Pod Security tí hon. Nó đọc chính các tệp YAML của bài.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const HERE = fileURLToPath(new URL('.', import.meta.url));
export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/pod-security-standards/';
export const load = (file, dir = HERE) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(dir, file), 'utf8')).filter(Boolean);

// Deployment mang Pod của nó trong spec.template.
export const podSpec = (object) =&gt; (object.kind === 'Pod' ? object.spec : object.spec.template.spec);
const containers = (spec) =&gt; [...(spec.initContainers ?? []), ...(spec.containers ?? []), ...(spec.ephemeralContainers ?? [])];

const BASELINE_CAPS = ['AUDIT_WRITE', 'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'KILL', 'MKNOD',
  'NET_BIND_SERVICE', 'SETFCAP', 'SETGID', 'SETPCAP', 'SETUID', 'SYS_CHROOT'];
const SAFE_SYSCTLS = ['kernel.shm_rmid_forced', 'net.ipv4.ip_local_port_range', 'net.ipv4.ip_unprivileged_port_start',
  'net.ipv4.tcp_syncookies', 'net.ipv4.ping_group_range', 'net.ipv4.ip_local_reserved_ports', 'net.ipv4.tcp_keepalive_time',
  'net.ipv4.tcp_fin_timeout', 'net.ipv4.tcp_keepalive_intvl', 'net.ipv4.tcp_keepalive_probes', 'net.ipv4.tcp_rmem',
  'net.ipv4.tcp_wmem', 'net.ipv4.tcp_slow_start_after_idle', 'net.ipv4.tcp_notsent_lowat'];
const SELINUX_TYPES = ['', 'container_t', 'container_init_t', 'container_kvm_t', 'container_engine_t'];
const RESTRICTED_VOLUMES = ['configMap', 'csi', 'downwardAPI', 'emptyDir', 'ephemeral', 'persistentVolumeClaim', 'projected', 'secret'];

const baseline = (spec) =&gt; {
  const found = [];
  const pod = spec.securityContext ?? {};
  for (const field of ['hostNetwork', 'hostPID', 'hostIPC']) if (spec[field]) found.push(&#96;&#36;{field}: true&#96;);
  for (const volume of spec.volumes ?? []) if (volume.hostPath) found.push(&#96;volume &#36;{volume.name}: hostPath&#96;);
  for (const { name } of pod.sysctls ?? []) if (!SAFE_SYSCTLS.includes(name)) found.push(&#96;sysctl &#36;{name} ngoài danh sách an toàn&#96;);
  const common = (context, who) =&gt; {
    if (context.windowsOptions?.hostProcess) found.push(&#96;&#36;{who}: hostProcess&#96;);
    if (context.seccompProfile?.type === 'Unconfined') found.push(&#96;&#36;{who}: seccomp Unconfined&#96;);
    if (context.appArmorProfile?.type === 'Unconfined') found.push(&#96;&#36;{who}: AppArmor Unconfined&#96;);
    const se = context.seLinuxOptions ?? {};
    if (!SELINUX_TYPES.includes(se.type ?? '') || se.user || se.role) found.push(&#96;&#36;{who}: seLinuxOptions không được phép&#96;);
  };
  common(pod, 'Pod');
  for (const c of containers(spec)) {
    const context = c.securityContext ?? {};
    common(context, c.name);
    if (context.privileged) found.push(&#96;&#36;{c.name}: privileged: true&#96;);
    if (context.procMount &amp;&amp; context.procMount !== 'Default') found.push(&#96;&#36;{c.name}: procMount &#36;{context.procMount}&#96;);
    for (const cap of context.capabilities?.add ?? []) if (!BASELINE_CAPS.includes(cap)) found.push(&#96;&#36;{c.name}: thêm capability &#36;{cap}&#96;);
    for (const port of c.ports ?? []) if (port.hostPort) found.push(&#96;&#36;{c.name}: hostPort &#36;{port.hostPort}&#96;);
    const handlers = [c.livenessProbe, c.readinessProbe, c.startupProbe, c.lifecycle?.postStart, c.lifecycle?.preStop];
    if (handlers.some((h) =&gt; h?.httpGet?.host || h?.tcpSocket?.host)) found.push(&#96;&#36;{c.name}: probe/hook đặt trường host&#96;);
  }
  return found;
};

const restrictedExtra = (spec) =&gt; {
  const found = [];
  const pod = spec.securityContext ?? {};
  // hostUsers: false = Pod có không gian người dùng riêng, nên hai phép kiểm root được nới.
  const ownUsers = spec.hostUsers === false;
  for (const volume of spec.volumes ?? []) {
    const type = Object.keys(volume).find((key) =&gt; key !== 'name');
    if (!RESTRICTED_VOLUMES.includes(type)) found.push(&#96;volume &#36;{volume.name}: loại &#36;{type} không được phép&#96;);
  }
  if (!ownUsers &amp;&amp; pod.runAsNonRoot === false) found.push('Pod: runAsNonRoot: false');
  if (!ownUsers &amp;&amp; pod.runAsUser === 0) found.push('Pod: runAsUser: 0');
  for (const c of containers(spec)) {
    const context = c.securityContext ?? {};
    if (context.allowPrivilegeEscalation !== false) found.push(&#96;&#36;{c.name}: chưa đặt allowPrivilegeEscalation: false&#96;);
    // Giá trị ở container thắng giá trị ở Pod.
    if (!ownUsers &amp;&amp; (context.runAsNonRoot ?? pod.runAsNonRoot) !== true) found.push(&#96;&#36;{c.name}: chưa đặt runAsNonRoot: true&#96;);
    if (!ownUsers &amp;&amp; context.runAsUser === 0) found.push(&#96;&#36;{c.name}: runAsUser: 0&#96;);
    const seccomp = (context.seccompProfile ?? pod.seccompProfile)?.type;
    if (!['RuntimeDefault', 'Localhost'].includes(seccomp)) found.push(&#96;&#36;{c.name}: chưa chọn seccompProfile&#96;);
    if (!(context.capabilities?.drop ?? []).includes('ALL')) found.push(&#96;&#36;{c.name}: chưa bỏ capability ALL&#96;);
    for (const cap of context.capabilities?.add ?? []) {
      if (cap !== 'NET_BIND_SERVICE') found.push(&#96;&#36;{c.name}: restricted không cho thêm &#36;{cap}&#96;);
    }
  }
  return found;
};

export const violations = (level, spec) =&gt; {
  if (level === 'privileged') return [];
  if (level === 'baseline') return baseline(spec);
  return [...baseline(spec), ...restrictedExtra(spec)];
};</code></pre>
<p><strong><code>01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — kubectl thật (chỉ client): gắn nhãn cho Namespace, và xem Deployment sinh sẵn thiếu gì.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { HERE, load, podSpec } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (args, input) =&gt; execFileSync('kubectl', args, { env, input, encoding: 'utf8' });

const namespace = kubectl(['create', 'namespace', 'bai-8-3', '--dry-run=client', '-o', 'yaml']);
console.log('$ kubectl label --local -f &lt;namespace bai-8-3&gt; pod-security.kubernetes.io/enforce=baseline -o yaml');
process.stdout.write(kubectl(['label', '--local', '-f', '-', 'pod-security.kubernetes.io/enforce=baseline', '-o', 'yaml'], namespace));

console.log('$ kubectl create deployment labflow-api --image=node:22-alpine --dry-run=client -o yaml');
process.stdout.write(kubectl(['create', 'deployment', 'labflow-api', '--image=node:22-alpine', '--dry-run=client', '-o', 'yaml']));

for (const file of fs.readdirSync(path.resolve(HERE)).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
  const objects = load(file);
  console.log(&#96;&#36;{file}: &#36;{objects.map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;).join(' ')}&#96;);
  // Kiểm luôn đoạn JavaScript nằm trong manifest ít nhất đúng cú pháp.
  for (const o of objects) {
    if (o.kind === 'Namespace') continue;
    for (const c of podSpec(o).containers) if (c.command?.[1] === '-e') new Function(c.args[0]);
  }
}</code></pre>
<p><strong><code>02-ba-muc.mjs</code></strong></p>
<pre><code class="language-javascript">// 02 — mọi Pod của bài so với ba mức.
import { HEADER, load, podSpec, violations } from './lib.mjs';

console.log(HEADER);
console.log('tệp'.padEnd(20), 'privileged'.padEnd(11), 'baseline'.padEnd(9), 'restricted');
for (const file of ['nguy-hiem.yaml', 'ngay-tho.yaml', 'root-bi-chan.yaml', 'da-siet.yaml']) {
  const spec = podSpec(load(file)[0]);
  const cell = (level) =&gt; {
    const n = violations(level, spec).length;
    return n === 0 ? 'đạt' : &#96;&#36;{n} lỗi&#96;;
  };
  console.log(file.padEnd(20), cell('privileged').padEnd(11), cell('baseline').padEnd(9), cell('restricted'));
}

console.log('&#92;nChi tiết nguy-hiem.yaml ở mức baseline:');
for (const line of violations('baseline', podSpec(load('nguy-hiem.yaml')[0]))) console.log(' -', line);</code></pre>
<p><strong><code>03-sua-tung-buoc.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — bắt đầu từ Deployment ngây thơ, thêm từng thiết lập một.
import { HEADER, load, podSpec, violations } from './lib.mjs';

const spec = podSpec(load('ngay-tho.yaml')[0]);
const api = spec.containers[0];
const steps = [
  ['chưa sửa gì', () =&gt; {}],
  ['+ runAsNonRoot, runAsUser 1000', () =&gt; { spec.securityContext = { runAsNonRoot: true, runAsUser: 1000 }; }],
  ['+ seccompProfile RuntimeDefault', () =&gt; { spec.securityContext.seccompProfile = { type: 'RuntimeDefault' }; }],
  ['+ allowPrivilegeEscalation: false', () =&gt; { api.securityContext = { allowPrivilegeEscalation: false }; }],
  ['+ capabilities drop ALL', () =&gt; { api.securityContext.capabilities = { drop: ['ALL'] }; }],
];

console.log(HEADER);
for (const [title, apply] of steps) {
  apply();
  const left = violations('restricted', spec);
  console.log(&#96;&#92;n&#36;{title} → còn &#36;{left.length} lỗi&#96;);
  for (const line of left) console.log('  -', line);
}
console.log(&#96;&#92;nreadOnlyRootFilesystem đã đặt chưa? &#36;{api.securityContext.readOnlyRootFilesystem ? 'rồi' : 'CHƯA — vậy mà vẫn đạt restricted'}&#96;);</code></pre>
<p><strong><code>04-che-do.mjs</code></strong> — không mô phỏng nhật ký audit thật và nội dung cảnh báo.</p>
<pre><code class="language-javascript">// 04 — enforce / warn / audit: chuyện gì xảy ra với Pod trần và với Deployment.
import { HEADER, load, podSpec, violations } from './lib.mjs';

const KEY = 'pod-security.kubernetes.io/';
const submit = (namespace, object) =&gt; {
  const labels = namespace.metadata.labels;
  const spec = podSpec(object);
  const bad = (mode) =&gt; (labels[KEY + mode] ? violations(labels[KEY + mode], spec).length : 0);
  const isPod = object.kind === 'Pod';
  // enforce chỉ xét Pod; warn và audit xét cả đối tượng tạo Pod.
  const rejected = isPod &amp;&amp; bad('enforce') &gt; 0;
  const notes = [];
  if (bad('warn') &amp;&amp; !rejected) notes.push(&#96;cảnh báo (&#36;{bad('warn')} lỗi)&#96;);
  if (bad('audit') &amp;&amp; !rejected) notes.push('ghi audit log');
  const result = rejected ? &#96;TỪ CHỐI (&#36;{bad('enforce')} lỗi)&#96; : 'nhận';
  console.log(&#96;  &#36;{object.kind.padEnd(10)} → &#36;{result}&#36;{notes.length ? ' + ' + notes.join(' + ') : ''}&#96;);
  // Sau đó controller xin tạo Pod, và yêu cầu ấy lại bị kiểm.
  if (!isPod &amp;&amp; !rejected) {
    const n = bad('enforce');
    console.log(&#96;  └ Pod do ReplicaSet tạo → &#36;{n ? &#96;TỪ CHỐI (&#36;{n} lỗi): Deployment có đó, Pod thì không&#96; : 'nhận'}&#96;);
  }
};

console.log(HEADER.replace('pod-security-standards/', 'pod-security-admission/'));
const deployment = load('ngay-tho.yaml')[0];
const pod = { kind: 'Pod', metadata: { name: 'thu' }, spec: deployment.spec.template.spec };
for (const namespace of load('ns.yaml')) {
  const { enforce, warn } = { enforce: namespace.metadata.labels[&#96;&#36;{KEY}enforce&#96;], warn: namespace.metadata.labels[&#96;&#36;{KEY}warn&#96;] };
  console.log(&#96;&#36;{namespace.metadata.name} (enforce=&#36;{enforce}, warn=&#36;{warn})&#96;);
  submit(namespace, pod);
  submit(namespace, deployment);
}</code></pre>
<p><strong><code>05-kubelet.mjs</code></strong> — chỉ mô phỏng một phép kiểm, không tải image.</p>
<pre><code class="language-javascript">// 05 — cửa thứ hai: khi runAsNonRoot bật, kubelet xem người dùng của IMAGE.
// Ba câu báo lỗi chép từ hàm verifyRunAsNonRoot của kubelet (security_context_others.go).
const check = ({ runAsNonRoot, runAsUser }, image) =&gt; {
  if (!runAsNonRoot) return 'chạy (không ai kiểm)';
  if (runAsUser !== undefined) {
    return runAsUser === 0 ? "container's runAsUser breaks non-root policy" : &#96;chạy với UID &#36;{runAsUser}&#96;;
  }
  if (image.uid === 0) return 'container has runAsNonRoot and image will run as root';
  if (image.uid === undefined) {
    return &#96;container has runAsNonRoot and image has non-numeric user (&#36;{image.user}), cannot verify user is non-root&#96;;
  }
  return &#96;chạy với UID &#36;{image.uid}&#96;;
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã nguồn kubelet, hàm verifyRunAsNonRoot');
const cases = [
  ['image không có USER', { uid: 0 }, {}],
  ['image không có USER', { uid: 0 }, { runAsNonRoot: true }],
  ['Dockerfile: USER node', { user: 'node' }, { runAsNonRoot: true }],
  ['Dockerfile: USER 1000', { uid: 1000 }, { runAsNonRoot: true }],
  ['Dockerfile: USER node', { user: 'node' }, { runAsNonRoot: true, runAsUser: 1000 }],
  ['image không có USER', { uid: 0 }, { runAsNonRoot: true, runAsUser: 0 }],
];
for (const [title, image, context] of cases) {
  const shown = Object.entries(context).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ') || '(không đặt gì)';
  console.log(&#96;&#92;n&#36;{title} | &#36;{shown}&#92;n  → &#36;{check(context, image)}&#96;);
}</code></pre>
<p><strong><code>06-capability.mjs</code></strong></p>
<pre><code class="language-javascript">// 06 — đổi số hệ 16 CapEff trong /proc/&lt;pid&gt;/status ra tên capability.
// Vị trí trong danh sách = số bit trong kernel Linux (linux/capability.h).
const NAMES = ['CHOWN', 'DAC_OVERRIDE', 'DAC_READ_SEARCH', 'FOWNER', 'FSETID', 'KILL', 'SETGID', 'SETUID', 'SETPCAP',
  'LINUX_IMMUTABLE', 'NET_BIND_SERVICE', 'NET_BROADCAST', 'NET_ADMIN', 'NET_RAW', 'IPC_LOCK', 'IPC_OWNER', 'SYS_MODULE',
  'SYS_RAWIO', 'SYS_CHROOT', 'SYS_PTRACE', 'SYS_PACCT', 'SYS_ADMIN', 'SYS_BOOT', 'SYS_NICE', 'SYS_RESOURCE', 'SYS_TIME',
  'SYS_TTY_CONFIG', 'MKNOD', 'LEASE', 'AUDIT_WRITE', 'AUDIT_CONTROL', 'SETFCAP'];

const decode = (hex) =&gt; NAMES.filter((_, bit) =&gt; (BigInt(&#96;0x&#36;{hex}&#96;) &gt;&gt; BigInt(bit)) &amp; 1n);

// Truyền số của bạn làm tham số; không thì giải mã hai số mẫu.
const samples = process.argv[2] ? [process.argv[2]] : ['00000000a80425fb', '0000000000000000'];
for (const hex of samples) {
  const names = decode(hex);
  console.log(&#96;CapEff &#36;{hex} → &#36;{names.length} quyền (chỉ giải mã bit 0–31)&#96;);
  for (let i = 0; i &lt; names.length; i += 5) console.log('  ' + names.slice(i, i + 5).join(' '));
}</code></pre>
<p><strong><code>07-ghi-dia.mjs</code></strong> — chỉ chạy đúng trên macOS/Linux; Windows hãy chạy trong WSL (xem mục 5).</p>
<pre><code class="language-javascript">// 07 — đĩa chỉ đọc thì lần ghi nào hỏng? Ở đây thư mục chmod 555 đóng vai đĩa chỉ đọc.
import fs from 'node:fs';
import path from 'node:path';

// Windows không có process.getuid, và chmod 555 trên thư mục không chặn ghi ở đó.
if (process.platform === 'win32') {
  console.log('Chương trình này cần macOS hoặc Linux. Trên Windows, hãy chạy trong WSL.');
  process.exit(0);
}

const root = path.resolve('tmp/bai-8-3-ghi');
const image = path.join(root, 'app');
const scratch = path.join(root, 'tmp');
if (fs.existsSync(image)) fs.chmodSync(image, 0o755);
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(image, { recursive: true });
fs.mkdirSync(scratch);

const attempt = (title, file) =&gt; {
  try {
    fs.writeFileSync(file, 'x');
    console.log(&#96;&#36;{title}: ghi được&#96;);
  } catch (error) {
    console.log(&#96;&#36;{title}: HỎNG, error.code = &#36;{error.code}&#96;);
  }
};

try {
  fs.chmodSync(image, 0o555);
  console.log(&#96;UID đang chạy khác 0? &#36;{process.getuid() !== 0}&#96;);
  attempt('ghi cạnh mã nguồn (app/cache.json)', path.join(image, 'cache.json'));
  attempt('ghi vào thư mục tạm (tmp/cache.json)', path.join(scratch, 'cache.json'));
} finally {
  fs.chmodSync(image, 0o755);
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<p><strong><code>08-soat.mjs</code></strong> — thoát mã 1 khi có tệp hỏng, để CI dừng. Đầu ra với tệp gốc của bài:</p>
<pre><code class="language-javascript">// 08 — chốt trong CI. Cách dùng: node 08-soat.mjs [thư-mục-bản-sao]
import { HERE, load, podSpec, violations } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
let failed = 0;
for (const file of ['da-siet.yaml', 'ngay-tho.yaml']) {
  const spec = podSpec(load(file, dir)[0]);
  const found = violations('restricted', spec);
  // Hai luật của riêng nhóm: KHÔNG thuộc Pod Security Standards.
  for (const c of spec.containers) {
    if (c.securityContext?.readOnlyRootFilesystem !== true) found.push(&#96;&#36;{c.name}: (luật nhóm) đĩa gốc còn ghi được&#96;);
  }
  if (spec.automountServiceAccountToken !== false) found.push('(luật nhóm) còn gắn token ServiceAccount');
  console.log(&#96;&#36;{found.length ? 'HỎNG' : 'ĐẠT '} &#36;{file}&#96;);
  for (const line of found) console.log('     -', line);
  if (found.length) failed++;
}
console.log(&#96;&#36;{failed} tệp hỏng&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<div class="out">ĐẠT  da-siet.yaml
HỎNG ngay-tho.yaml
     - api: chưa đặt allowPrivilegeEscalation: false
     - api: chưa đặt runAsNonRoot: true
     - api: chưa chọn seccompProfile
     - api: chưa bỏ capability ALL
     - api: (luật nhóm) đĩa gốc còn ghi được
     - (luật nhóm) còn gắn token ServiceAccount
1 tệp hỏng</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép mọi tệp <code>.yaml</code> sang thư mục <code>thu-8-3/</code>. Chạy <code>node chay/k8s-8-3-pod-security/08-soat.mjs "&#36;PWD/thu-8-3"</code> (PowerShell cũng dùng được <code>&#36;PWD</code>).</li>
<li>Trong <code>thu-8-3/da-siet.yaml</code>, xoá dòng <code>readOnlyRootFilesystem: true</code>. Đoán trước rồi chạy lại. Sửa lại.</li>
<li>Cũng trong tệp đó, dưới <code>drop: ["ALL"]</code> thêm dòng <code>add: ["NET_ADMIN"]</code> (thụt lề ngang <code>drop</code>). Chạy lại, đọc hai lý do. Xoá dòng vừa thêm.</li>
<li>Sửa <code>thu-8-3/ngay-tho.yaml</code> cho tới khi hết lỗi. Nhớ cả <code>volumeMounts</code> cho <code>/tmp</code>: app của bài có ghi vào đó.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 ra <code>1 tệp hỏng</code>; bước 2 ra <code>2 tệp hỏng</code> với đúng một dòng “đĩa gốc còn ghi được” ở <code>da-siet.yaml</code>; bước 3 ở <code>da-siet.yaml</code> có hai dòng nhắc <code>NET_ADMIN</code>; bước 4 ra <code>0 tệp hỏng</code>. Có cụm kind thì làm thêm mục 9.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">securityContext (bối cảnh bảo mật)</span><span class="v">Khối trong manifest khai quyền của Pod hoặc container.</span></div>
<div class="kv"><span class="k">Pod Security Standards (chuẩn an toàn Pod)</span><span class="v">Ba mức privileged, baseline, restricted.</span></div>
<div class="kv"><span class="k">Pod Security Admission (kiểm nhận theo chuẩn)</span><span class="v">Phần của API server thực thi ba mức theo nhãn namespace.</span></div>
<div class="kv"><span class="k">Capability (mẩu quyền của root)</span><span class="v">Quyền làm một loại việc đặc biệt, bỏ hoặc thêm riêng được.</span></div>
<div class="kv"><span class="k">seccomp (lọc lời gọi hệ thống)</span><span class="v">Giới hạn những yêu cầu tiến trình được gửi vào kernel.</span></div>
<div class="kv"><span class="k">Privilege escalation (leo thang quyền)</span><span class="v">Từ ít quyền kiếm được nhiều quyền hơn.</span></div>
<div class="kv"><span class="k">Root filesystem (hệ tệp gốc)</span><span class="v">Đĩa mà container nhìn thấy từ image, tính từ thư mục /.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Container dùng chung kernel với node, nên quyền của tiến trình bên trong là chuyện nghiêm túc.</li>
<li>baseline cấm điều nguy hiểm; restricted bắt bạn khai điều an toàn.</li>
<li>Không root: đặt UID dạng số và bật <code>runAsNonRoot</code>.</li>
<li>Bỏ <code>ALL</code> capability, cấm leo thang, dùng seccomp mặc định của runtime.</li>
<li>Đĩa chỉ đọc là việc nên làm nhưng Pod Security không bắt hộ bạn.</li>
<li><code>enforce</code> chỉ xét Pod: Deployment “created” mà 0 Pod thì đọc event của ReplicaSet.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Pod Security Standards</span><span class="lc-sub">Bảng gốc từng trường bị cấm hoặc bắt buộc ở mỗi mức.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-admission/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Pod Security Admission</span><span class="lc-sub">Nhãn namespace, ba chế độ và ngoại lệ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Configure a Security Context</span><span class="lc-sub">Bài tập chính thức với runAsUser, capabilities, seccomp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2019/02/11/runc-and-cve-2019-5736/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">runc and CVE-2019-5736</span><span class="lc-sub">Bài blog chính thức về lỗi thoát container và cách giảm thiểu.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/user-namespaces/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">User Namespaces</span><span class="lc-sub">hostUsers: false và quan hệ với Pod Security.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Image security and admission|||8.4 — Bảo mật ảnh và kiểm soát nhận",
      slug: "k8s-8-4-chuoi-cung-ung",
      type: "LESSON",
      isFreePreview: true,
      description: "Quét ảnh, ghim digest, ký ảnh và để cửa admission của cụm tự từ chối ảnh lạ hoặc không có chữ ký.",
      content: `${SL('k8s-08-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Image security and admission</span>
<h2>A cluster should run exactly the image you checked, and its admission gate should refuse any other</h2>
<p class="lead">Who guarantees that the image running on your cluster is the one your team built? After this lesson you know what image scanning can and cannot do, you pin images by digest, you sign and verify them, and you write a policy so the API server itself refuses Pods with foreign images.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>openssl</code> (program 03) and <code>kubectl</code> (program 01). The programs run <em>without a cluster</em>, from the folder that contains <code>chay/</code>. Section 9 needs the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Output comes from the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1, OpenSSL 4.1.0). That kubectl release is out of support; use a supported one. Program output is in Vietnamese; each block is explained in the text.</p>
<p>Three kinds of content, do not mix them up: <strong>really run</strong> on the authoring machine (01 calls kubectl, 03 calls openssl), <strong>simulated in Node</strong> (02, 04, 05, 06), and <strong>commands for you to type</strong> on your cluster or machine (no results printed). The authoring machine has no cluster, Docker, Trivy or cosign.</p>
<div class="callout warn"><p><strong>Copy the files before running anything.</strong> The YAML and JSON files are in the sections below; <code>lib.mjs</code> and the programs are in "Full code" near the end. Put them all in <code>chay/k8s-8-4-chuoi-cung-ung/</code>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — vulnerability scanning, SBOM and the supply chain</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — tags move, digests do not</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — supply-chain security</a>: an image carries other people's dependencies, and the CI path that builds it needs protecting too. This lesson does not repeat that. It stands on the <em>cluster side</em>: how to make the cluster <em>refuse</em> an image that does not pass.</p></div>

<h3>1. Three questions about an image</h3>
<p>The <strong>software supply chain</strong> is the whole path from source code, libraries, base image, build machine and <strong>registry</strong> (image store) to the running Pod. Break one link and the Pod runs something you did not intend.</p>
<p><strong>Analogy:</strong> a central kitchen ships boxes of ingredients to branches. Whoever receives them asks three things, and stands at the storeroom door to turn bad boxes away.</p>
<table><thead><tr><th>Question</th><th>In real life</th><th>Tool</th><th>Cannot answer</th></tr></thead><tbody>
<tr><td>Is anything known to be dangerous inside?</td><td>Checking the recall list</td><td>Vulnerability scan, SBOM</td><td>Dangers nobody knows yet</td></tr>
<tr><td>Is it exactly that box?</td><td>The box's own seal number</td><td>Digest</td><td>Whether the box is good</td></tr>
<tr><td>Who sealed it?</td><td>The central kitchen's stamp</td><td>Signature</td><td>Whether the kitchen cooked it right</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Code + dependencies</span><span class="lz-d">A malicious or outdated package gets in here.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI build + scan</span><span class="lz-d">Build the image, list its parts, scan. Only a pass moves on.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Push + sign by digest</span><span class="lz-d">The registry keeps the image and the signature.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Manifest in Git</span><span class="lz-d">Records exactly the signed digest (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">lesson 7.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Cluster admission gate</span><span class="lz-d">Checks registry, digest, signature. If wrong, no Pod is created.</span></div>
</div>
<p>Steps 2 and 3 happen in CI, so an attacker can go around them: push an image by hand and edit the Deployment. Only step 5 lives in the cluster, so every Pod creation request sent through the API server has to pass it. (A <strong>static Pod</strong>, which the kubelet reads from a file on the node, does not take that road: whoever can edit files on the node is outside the gate.)</p>

<h3>2. Where the gate is: admission</h3>
<p><strong>Admission control</strong> is a checkpoint inside the API server. It runs after the server knows who you are and what you may do (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC, lesson 8.1</a>), and before the object is written to <strong>etcd</strong> (the cluster's state store). The <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security Admission</a> you just learned is one such checkpoint.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Authentication</span><span class="lz-v">Who are you?</span></div>
<div class="lz-layer"><span class="lz-k">Authorization (RBAC)</span><span class="lz-v">May you create Pods?</span></div>
<div class="lz-layer"><span class="lz-k">Mutating admission</span><span class="lz-v">May add or change fields. Runs first.</span></div>
<div class="lz-layer"><span class="lz-k">Schema validation</span><span class="lz-v">Does the object match the API shape?</span></div>
<div class="lz-layer"><span class="lz-k">Validating admission</span><span class="lz-v">Pod Security, ValidatingAdmissionPolicy, validating webhooks. One "no" fails the whole request.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Stores only what passed every gate.</span></div>
</div>
<p>RBAC looks at <em>who</em> and <em>what kind of action</em>. It does not read the image name inside your manifest. Judging content is the job of admission.</p>

<h3>3. Pin by digest</h3>
<p>A <strong>tag</strong> (a version label such as <code>1.0</code>) can be pointed at another image. A <strong>digest</strong> (a <code>sha256:…</code> hash computed from the content) cannot. <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">Lesson 7.3</a> simulated two nodes running different builds under one tag, and made CI write the digest into Git.</p>
<p>What is new here: pinning in CI is only a <em>habit</em>. The usual manifest generator writes a tag only (program 01 runs real kubectl):</p>
<div class="out">$ kubectl create deployment labflow-api --image=ghcr.io/your-name/labflow-api:1.0 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - image: ghcr.io/your-name/labflow-api:1.0
        name: labflow-api
        resources: {}
status: {}
chinh-sach.yaml: ValidatingAdmissionPolicy/bai-8-4-anh-tin-cay ValidatingAdmissionPolicyBinding/bai-8-4-anh-tin-cay
kyverno-chu-ky.yaml: ImageValidatingPolicy/bai-8-4-chu-ky
ns.yaml: Namespace/bai-8-4
pods.yaml: Pod/tag-only Pod/other-registry Pod/look-alike Pod/bad-init Pod/good-pod</div>
<p>Nothing stops anyone from applying that file. To make digests a <em>rule</em>, the gate has to demand them. Both <code>name@sha256:…</code> and <code>name:tag@sha256:…</code> are valid. According to the images documentation, when both are present only the digest is used for pulling.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I wrote <code>api:1.4@sha256:…</code>, to move to 1.5 I just edit the tag".</strong> Edit the tag and keep the digest, and the cluster still pulls the old build. The tag is now only text for humans. Upgrading means changing the digest; let CI change both together.</p></div>
<p>To get the digest of a pushed image (not run in this lesson, needs Docker): <code>docker buildx imagetools inspect ghcr.io/your-name/labflow-api:1.0</code>, then read the <code>Digest</code> line.</p>

<h3>4. Scanning: a gate, not a one-time check-up</h3>
<p>A <strong>vulnerability scanner</strong> does three things: lists the packages in the image, compares them with a list of published vulnerabilities (each usually has a <strong>CVE</strong> number), then applies your team's rules to decide pass or fail. An <strong>SBOM</strong> (software bill of materials) is that package list saved as a file.</p>
<p>To see the mechanism, we use <strong>completely invented</strong> data (<code>DEMO-…</code> IDs, <code>demo-…</code> packages). The image's parts list:</p>
<pre><code class="language-json">{
  "image": "labflow-api (invented example)",
  "components": [
    { "name": "demo-openssl", "version": "3.0.1" },
    { "name": "demo-zlib", "version": "1.2.0" },
    { "name": "demo-image-lib", "version": "2.4.0" },
    { "name": "demo-yaml", "version": "4.1.0" }
  ]
}</code></pre>
<p>The vulnerability list. <code>fixed</code> is the patched version (<code>null</code> = none yet), <code>published</code> is the disclosure date:</p>
<pre><code class="language-json">[
  { "id": "DEMO-0001", "pkg": "demo-openssl", "severity": "HIGH", "fixed": "3.0.9", "published": "2026-11-02" },
  { "id": "DEMO-0002", "pkg": "demo-zlib", "severity": "LOW", "fixed": "1.2.5", "published": "2026-11-05" },
  { "id": "DEMO-0003", "pkg": "demo-image-lib", "severity": "CRITICAL", "fixed": null, "published": "2026-11-20" },
  { "id": "DEMO-0004", "pkg": "demo-yaml", "severity": "CRITICAL", "fixed": "4.1.1", "published": "2026-12-10" }
]</code></pre>
<p>And the risks the team accepts for now, each with an expiry date:</p>
<pre><code class="language-text"># Accepted by the team until the date below: the vulnerable function is not called.
DEMO-0001 exp:2026-12-15</code></pre>
<p>The gate's rules: block only <code>HIGH</code> and <code>CRITICAL</code>, skip vulnerabilities with no fix, honour accepted risks that have not expired. Program 02 scans <em>the same image</em> on two dates; the first passes (exit code 0), the second fails with two blockers:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật, không phải Trivy) — dữ liệu GIẢ; ý tưởng lọc theo trivy.dev/latest/docs/configuration/filtering/

quét ngày 2026-12-01 (cùng một ảnh, không dựng lại)
  DEMO-0001 HIGH     demo-openssl 3.0.1 → bỏ qua: đã chấp nhận tới 2026-12-15
  DEMO-0002 LOW      demo-zlib 1.2.0 → bỏ qua: mức thấp
  DEMO-0003 CRITICAL demo-image-lib 2.4.0 → bỏ qua: chưa có bản vá (ignore-unfixed)
  kết quả: ĐẠT (mã thoát 0)

quét ngày 2026-12-20 (cùng một ảnh, không dựng lại)
  DEMO-0001 HIGH     demo-openssl 3.0.1 → CHẶN
  DEMO-0002 LOW      demo-zlib 1.2.0 → bỏ qua: mức thấp
  DEMO-0003 CRITICAL demo-image-lib 2.4.0 → bỏ qua: chưa có bản vá (ignore-unfixed)
  DEMO-0004 CRITICAL demo-yaml 4.1.0 → CHẶN
  kết quả: HỎNG (2 lỗ hổng chặn, mã thoát 1)</div>
<p>The two "exit code" lines are what a gate would return if <em>each date were its own run</em>. Program 02 puts both scans into one run, so its real exit code is <code>1</code> because one of them is blocked: type <code>echo $?</code> right after the command and you will see <code>1</code>. That number is what CI uses to stop a pipeline.</p>
<p>Not one byte of the image changed, yet it went from pass to fail: a new vulnerability was published and one acceptance expired. So you must <strong>rescan on a schedule</strong> the images that are running, not only at build time.</p>
<p>With a real tool, Trivy for example (not run in this lesson, needs a trustworthy Trivy release, see section 5):</p>
<pre><code class="language-bash">trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ghcr.io/your-name/labflow-api:1.0
trivy image --format cyclonedx --output sbom.cdx.json ghcr.io/your-name/labflow-api:1.0</code></pre>
<p>The first command is the gate: <code>--exit-code 1</code> makes CI stop when something is found. A <code>.trivyignore</code> file is the default accepted-risk list, with an <code>exp:</code> syntax for expiry. The second writes an SBOM.</p>
<p><strong>What if there is a CRITICAL with no fix?</strong> The gate above <em>lets it through</em>. That is a choice, not a law of nature: blocking would stop every release without letting anyone fix it. Report it separately to an owner, check whether your app reaches the vulnerable part, consider a smaller base image, and reduce Pod privileges (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3</a>) and network access (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2</a>).</p>

<h3>5. The attacker's angle: two real cases</h3>
<p><strong>The scanner itself was poisoned (Trivy, March 2026).</strong> According to the project's official security advisory (GHSA-69fq-xp46-6x23, CVE-2026-33634): on 19 March 2026 an attacker used compromised credentials to publish a malicious Trivy v0.69.4 release and to force-push 76 of 77 version tags of <code>aquasecurity/trivy-action</code> (the GitHub Action that runs Trivy); on 22 March malicious v0.69.5 and v0.69.6 images were published to Docker Hub. The advice includes rotating every secret that affected pipelines could reach, and pinning GitHub Actions to full commit SHAs.</p>
<p><em>Lesson:</em> a protective tool is part of the supply chain too. It runs in CI, next to the key that pushes images. Pin immutable versions (digest, SHA), and give the scan step as few secrets as possible.</p>
<p><strong>Malicious code inside an official package (xz-utils, 2024).</strong> The CVE-2024-3094 entry in GitHub's advisory database (published 29 March 2024): malicious code was discovered in the upstream release tarballs of xz, starting with version 5.6.0. <em>Lesson:</em> before disclosure, a scanner that matches a list of known issues has nothing to match. A signature does not save you either: an image containing that package is still built and signed correctly. Hence several layers, and an SBOM to answer quickly "which of our images contain this package?".</p>

<h3>6. Signing: who sealed the image</h3>
<p>A <strong>digital signature</strong> uses a key pair. The <strong>private key</strong> signs and only the signer holds it. The <strong>public key</strong> verifies and anyone may see it. Signing an image means signing its <em>digest</em>.</p>
<p>Program 03 runs real <code>openssl</code> to show the principle. This is <em>not</em> cosign's signature format, and the "image" is just a string. Cases: 1 the team's signature on image A is valid; 2 reusing it on a tampered image B fails; 3 an attacker's own signature on B fails; 4 a broken image built and signed by the team is valid.</p>
<div class="out">1. ảnh A, chữ ký của nhóm                            chữ ký HỢP LỆ (mã thoát 0)
2. ảnh B (bị chèn mã), dùng lại chữ ký của A         chữ ký SAI (mã thoát 1)
3. ảnh B, kẻ xấu tự ký bằng khoá của hắn             chữ ký SAI (mã thoát 1)
4. ảnh C hỏng, do chính nhóm dựng và ký              chữ ký HỢP LỆ (mã thoát 0)</div>
<p>Cases 2 and 3 are what you buy: change the content and the old signature is useless, and a stranger's signature does not pass the team's key. Case 4 is what you do <em>not</em> buy.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the image is signed, so it is safe".</strong> A signature only says "the holder of this key signed exactly this content". It says nothing about vulnerabilities, or whether the image even starts. If the build machine is compromised, it signs the malicious code too. You still have to scan, review and test.</p></div>
<p>In practice people use <strong>cosign</strong> (the signing tool of the Sigstore project). The signature is stored with the image in the registry. With a key pair you keep yourself (not run in this lesson, needs cosign and push access to a registry):</p>
<pre><code class="language-bash">cosign generate-key-pair
cosign sign --key cosign.key ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;
cosign verify --key cosign.pub ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;</code></pre>
<p><code>cosign.key</code> is a secret: never commit it.</p>
<div class="callout warn"><p><strong>Keeping your own key does not mean signing in private.</strong> When you sign with a private key, cosign by default still writes an entry to the public <strong>transparency log</strong> (an append-only record anyone can search; what is written stays). A private project must read the configuration documentation of the exact cosign version in use <em>before</em> signing: how to turn it off, and how to verify such a signature, differ between versions.</p></div>
<p>The second way is <strong>keyless</strong> (no long-lived key). It rests on <strong>OIDC</strong> (OpenID Connect): CI asks an <strong>issuer</strong> (here GitHub) for a <em>short-lived identity token</em>. The token states "which workflow I am, in which repository, on which branch". Think of a day visitor's badge: reception issues it, your name is on it, and it is useless once the time is up.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The job asks for a token</span><span class="lz-d">GitHub (the issuer) issues an OIDC token naming the workflow.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Token for certificate</span><span class="lz-d">Sigstore checks the token and issues a short-lived certificate carrying that identity.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sign and record</span><span class="lz-d">cosign signs the digest, pushes the signature to the registry and writes a transparency log entry.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Someone else verifies</span><span class="lz-d">verify compares the identity and issuer in the certificate with what you say you trust.</span></div>
</div>
<p>Because the identity comes from where the command runs, <strong><code>sign</code> must run inside the GitHub Actions workflow</strong> <code>.github/workflows/build.yml</code>, on branch <code>main</code>. Typed on a laptop, cosign makes you log in with your personal account, the signature carries your name, and the <code>verify</code> command below fails. The job needs permission to request the token (<code>id-token: write</code>) and to push to the registry (for GHCR, <code>packages: write</code>):</p>
<pre><code class="language-yaml">permissions:
  contents: read
  packages: write
  id-token: write</code></pre>
<p>In that job, after installing cosign, logging in to the registry and pushing the image, sign (<code>--yes</code> so it does not stop to wait for someone to agree):</p>
<pre><code class="language-bash">cosign sign --yes ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;</code></pre>
<p><code>verify</code>, on the other hand, runs anywhere (a laptop, another machine, another CI) as long as it can read the registry. The verifier must state which identity it trusts and who issued it:</p>
<pre><code class="language-bash">cosign verify ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt; --certificate-identity=https://github.com/your-name/labflow/.github/workflows/build.yml@refs/heads/main --certificate-oidc-issuer=https://token.actions.githubusercontent.com</code></pre>
<p>Those two flags are the most important part. "Some valid signature exists" is meaningless, because anyone can sign. It has to be the signature <em>of this workflow, on this branch</em>. Note: with keyless, the public log entry also carries the signer's identity, so a repository name, a workflow name or an email may become visible; private projects must weigh that first.</p>

<h3>7. Writing the gate's rule: ValidatingAdmissionPolicy</h3>
<p><strong>ValidatingAdmissionPolicy</strong> is built into the API server, stable since Kubernetes 1.30, nothing to install. Rules are written in <strong>CEL</strong> (Common Expression Language, a small expression language). It takes two objects:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ValidatingAdmissionPolicy (the rule book)</span><span class="v">Which objects are examined, and what must be true.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicyBinding (where it hangs)</span><span class="v">Where it applies, and what a violation does.</span></div>
</div>
<p>LabFlow's rule: every image must come from an allowed registry <em>and</em> be pinned by digest.</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: bai-8-4-anh-tin-cay
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  variables:
    - name: images
      expression: &gt;-
        object.spec.containers.map(c, c.image)
        + (has(object.spec.initContainers) ? object.spec.initContainers.map(c, c.image) : [])
        + (has(object.spec.ephemeralContainers) ? object.spec.ephemeralContainers.map(c, c.image) : [])
    - name: foreign
      expression: &gt;-
        variables.images.filter(i, !(i.startsWith('ghcr.io/your-name/') || i.startsWith('registry.k8s.io/')))
    - name: unpinned
      expression: &gt;-
        variables.images.filter(i, !i.matches('@sha256:[a-f0-9]{64}$'))
  validations:
    - expression: "size(variables.foreign) == 0"
      messageExpression: "'image from a registry that is not allowed: ' + variables.foreign[0]"
    - expression: "size(variables.unpinned) == 0"
      messageExpression: "'image not pinned by digest: ' + variables.unpinned[0]"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: bai-8-4-anh-tin-cay
spec:
  policyName: bai-8-4-anh-tin-cay
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.dev/image-policy: enforce</code></pre>
<p>Before reading the rule, here is every piece of CEL syntax in it. <code>object</code> is the Pod being submitted; the last column is "what goes in, what comes out":</p>
<table><thead><tr><th>Syntax</th><th>Meaning</th><th>In → out</th></tr></thead><tbody>
<tr><td><code>variables.images</code></td><td>Reuse a value named under <code>spec.variables</code></td><td>declare <code>images</code> → <code>variables.images</code></td></tr>
<tr><td><code>has(x)</code></td><td>Is this field present in the object</td><td>a Pod with no init container: <code>has(object.spec.initContainers)</code> → <code>false</code></td></tr>
<tr><td><code>a ? b : c</code></td><td>If a is true take b, otherwise c</td><td><code>false ? ['busybox'] : []</code> → <code>[]</code></td></tr>
<tr><td><code>+</code></td><td>Join two lists or two strings</td><td><code>['a'] + ['b']</code> → <code>['a', 'b']</code>; <code>'image: ' + 'nginx'</code> → <code>'image: nginx'</code></td></tr>
<tr><td><code>list.map(c, c.image)</code></td><td>Turn each element into something else; <code>c</code> is a temporary name for the element</td><td><code>[{name:'web', image:'nginx:1.27'}]</code> → <code>['nginx:1.27']</code></td></tr>
<tr><td><code>list.filter(i, …)</code></td><td>Keep the elements for which the condition is true; <code>i</code> is a temporary name</td><td><code>['a:1', 'b:2'].filter(i, i.startsWith('a'))</code> → <code>['a:1']</code></td></tr>
<tr><td><code>s.startsWith('p')</code></td><td>Does the string begin with the prefix</td><td><code>'registry.k8s.io/pause:3.5'.startsWith('registry.k8s.io/')</code> → <code>true</code></td></tr>
<tr><td><code>!</code>, <code>||</code></td><td><code>!</code> means "not", <code>||</code> means "or"</td><td><code>!(false || false)</code> → <code>true</code></td></tr>
<tr><td><code>s.matches('re')</code></td><td>Does the string contain a part matching the regular expression</td><td><code>'nginx:1.27'.matches('@sha256:[a-f0-9]{64}$')</code> → <code>false</code></td></tr>
<tr><td><code>@sha256:[a-f0-9]{64}$</code></td><td>Pattern: the text <code>@sha256:</code>, then exactly 64 characters from <code>a–f</code> or <code>0–9</code>, then the end of the string (<code>$</code>)</td><td><code>pause@sha256:</code> + 64 hex characters → match; + 63 hex characters → no match</td></tr>
<tr><td><code>size(list) == 0</code></td><td>Count elements; <code>== 0</code> means "there is none"</td><td><code>size([])</code> → <code>0</code>; <code>size(['nginx:1.27'])</code> → <code>1</code></td></tr>
<tr><td><code>list[0]</code></td><td>The first element (counting from 0)</td><td><code>['nginx:1.27', 'redis:7'][0]</code> → <code>'nginx:1.27'</code></td></tr>
</tbody></table>
<p>Put together for a Pod with a single <code>nginx:1.27</code> container:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">images</span><span class="lz-t">Collect images</span><span class="lz-d"><code>["nginx:1.27"] + [] + []</code> → <code>["nginx:1.27"]</code></span></div>
<div class="lz-step"><span class="lz-k">foreign</span><span class="lz-t">Filter foreign registries</span><span class="lz-d">It starts with neither allowed prefix, so <code>["nginx:1.27"]</code> remains.</span></div>
<div class="lz-step"><span class="lz-k">unpinned</span><span class="lz-t">Filter missing digests</span><span class="lz-d">It does not match the pattern, so <code>["nginx:1.27"]</code> remains.</span></div>
<div class="lz-step"><span class="lz-k">validations</span><span class="lz-t">Judge</span><span class="lz-d"><code>size(...) == 0</code> is <code>false</code> for both rules: the Pod is refused.</span></div>
</div>
<p>Reading from the top:</p>
<ul>
<li><code>matchConstraints</code>: examine Pod creation and update. <code>pods/ephemeralcontainers</code> is listed because temporary debug containers (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">lesson 9.3</a>) are added that way. <code>UPDATE</code> matters because a running Pod's image can be changed. Side effect: an update to an old non-compliant Pod is examined too.</li>
<li><code>variables.images</code>: collects the images of <em>all three</em> container kinds. <code>has(…)</code> asks whether the field exists.</li>
<li><code>validations</code>: the expression must be <code>true</code>. Otherwise <code>messageExpression</code> goes back to the person who typed the command.</li>
<li><code>failurePolicy: Fail</code>: if the policy errors while evaluating (or is misconfigured), refuse instead of ignoring.</li>
<li><code>validationActions: [Deny]</code>: refuse. The other values are <code>Warn</code> and <code>Audit</code> (write to the audit log). <code>Deny</code> cannot be combined with <code>Warn</code>.</li>
</ul>
<p>A namespace opts in with a label, so <code>kube-system</code> is not affected:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-4
  labels:
    labflow.dev/image-policy: enforce</code></pre>
<p>The flip side of selecting by label: an unlabelled namespace is not checked, and whoever can edit namespace labels can switch the gate off. Limit that permission with RBAC.</p>
<p>Five test Pods. Only the last one deserves to be admitted:</p>
<pre><code class="language-yaml"># The digests made of "abab..." are fake, only the shape matters here.
apiVersion: v1
kind: Pod
metadata: { name: tag-only, namespace: bai-8-4 }
spec:
  containers:
    - { name: api, image: "ghcr.io/your-name/labflow-api:1.0" }
---
apiVersion: v1
kind: Pod
metadata: { name: other-registry, namespace: bai-8-4 }
spec:
  containers:
    - { name: web, image: "nginx:1.27" }
---
apiVersion: v1
kind: Pod
metadata: { name: look-alike, namespace: bai-8-4 }
spec:
  containers:
    - { name: api, image: "ghcr.io/your-name-evil/labflow-api@sha256:abababababababababababababababababababababababababababababababab" }
---
apiVersion: v1
kind: Pod
metadata: { name: bad-init, namespace: bai-8-4 }
spec:
  initContainers:
    - { name: setup, image: "busybox:1.36" }
  containers:
    - { name: api, image: "ghcr.io/your-name/labflow-api@sha256:abababababababababababababababababababababababababababababababab" }
---
apiVersion: v1
kind: Pod
metadata: { name: good-pod, namespace: bai-8-4 }
spec:
  containers:
    - { name: pause, image: "registry.k8s.io/pause:3.5@sha256:1ff6c18fbef2045af6b9c16bf034cc421a29027b800e4f9b68ae9b1cb3e9ae07" }</code></pre>
<p>Program 04 reads these very files. It is a tiny translator for just the CEL used here, not Kubernetes' CEL engine. The first four Pods are refused with their reasons, <code>good-pod</code> is admitted:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
namespace bai-8-4: binding CÓ chọn, hành động [Deny]

tag-only        TỪ CHỐI
    - image not pinned by digest: ghcr.io/your-name/labflow-api:1.0
other-registry  TỪ CHỐI
    - image from a registry that is not allowed: nginx:1.27
    - image not pinned by digest: nginx:1.27
look-alike      TỪ CHỐI
    - image from a registry that is not allowed: ghcr.io/your-name-evil/labflow-api@sha256:abababababababababababababababababababababababababababababababab
bad-init        TỪ CHỐI
    - image from a registry that is not allowed: busybox:1.36
    - image not pinned by digest: busybox:1.36
good-pod        nhận</div>
<p>A small slip is enough to leave a hole. Program 05 alters the policy in memory in two ways: the correct version lets only <code>good-pod</code> through; dropping the slash also lets <code>look-alike</code> through; ignoring init containers lets <code>bad-init</code> through.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
bản đúng                         lọt: good-pod
quên dấu / sau your-name         lọt: look-alike, good-pod
chỉ soi containers, quên init    lọt: bad-init, good-pod</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — prefix matching without the <code>/</code>.</strong> <code>startsWith('ghcr.io/your-name')</code> is also true for <code>ghcr.io/your-name-evil/…</code>, an account an attacker could register. Always end the prefix with <code>/</code>. The second mistake is forgetting <code>initContainers</code>: an init container runs before the app and, if they are mounted, can read the same Secrets the app can.</p></div>
<p>This policy matches Pods only. As with Pod Security in lesson 8.3: the Deployment is still created, and the Pod the ReplicaSet asks for is refused. The reason is in the ReplicaSet's events.</p>
<h4>Turning on Deny does not clean up what is already running</h4>
<p>Admission only looks <strong>when there is a create or update request</strong>. After you turn on <code>Deny</code>, non-compliant Pods that are running <em>keep running</em> and are not evicted; if one of their containers crashes and the kubelet restarts it in place, it still starts, because admission is not consulted (nothing is checked or blocked). They are blocked only when a Pod has to be <strong>created again</strong>: a node drain (moving all Pods off for maintenance), a deleted Pod, a scale-up, or a rollout. That may happen days later, when nobody remembers the policy was switched on, and become an incident: the old Pod is gone and its replacement is not created.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Monday: Deny on</span><span class="lz-d">Every old Pod is still Running. Nothing seems to have happened.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thursday: a node is drained</span><span class="lz-d">Its Pods are evicted and the ReplicaSet asks for new ones.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The gate refuses</span><span class="lz-d">The image breaks the rule. Replicas drop and the service may go down.</span></div>
</div>
<p>So before turning on <code>Deny</code>, review the images that are running:</p>
<pre><code class="language-bash">kubectl get pods -A -o jsonpath='{..image}' | tr ' ' '&#92;n' | sort -u</code></pre>
<p>This list is not everything. It sees only Pods that <em>exist</em> when you type it: ephemeral or init containers show up only if a Pod has them; a CronJob not yet due, a Deployment scaled to 0 and old versions kept for rollback are all absent. Read the manifests in Git as well.</p>
<p>Then run <code>[Warn, Audit]</code> for a while. Remember that <code>Warn</code> <strong>shows nothing</strong> for a Pod that is already running unless some request creates or updates it. The warning goes only to whoever sent the request: for a Pod created by a ReplicaSet that is the controller, not you. <code>Audit</code> only helps if audit logging is enabled on the API server. Silence does not mean clean.</p>

<h3>8. Verifying signatures at admission</h3>
<p>The CEL above only reads the submitted object. It cannot go to a registry and fetch a signature. Signature verification needs an <strong>admission webhook</strong> (an external service the API server asks "may this pass?"). Two common choices are <strong>Kyverno</strong> and Sigstore's <strong>policy-controller</strong>. You have to install them in the cluster.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">API server receives a Pod</span><span class="lz-d">Calls the webhook, waits at most timeoutSeconds.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Webhook asks the registry</span><span class="lz-d">Looks for the signature of that exact image.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Verify with the public key</span><span class="lz-d">Or verify the identity, for keyless.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Answer</span><span class="lz-d">Yes: write to etcd. No: the error goes back to the sender.</span></div>
</div>
<p>Kyverno's current policy type is <code>ImageValidatingPolicy</code>. Kyverno's migration guide (read December 2026) says the older <code>ClusterPolicy</code> is deprecated as of v1.19 and will be removed in v1.20. Many blog posts still use the old form. A sample written from the official documentation, <em>not tried out</em>:</p>
<pre><code class="language-yaml">apiVersion: policies.kyverno.io/v1
kind: ImageValidatingPolicy
metadata:
  name: bai-8-4-chu-ky
spec:
  failurePolicy: Fail
  webhookConfiguration:
    timeoutSeconds: 15
  evaluation:
    background:
      enabled: false
  validationActions: [Deny]
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods"]
  matchImageReferences:
    - glob: "ghcr.io/your-name/*"
  attestors:
    - name: cosign
      cosign:
        key:
          data: |
            -----BEGIN PUBLIC KEY-----
            PASTE-THE-CONTENT-OF-YOUR-cosign.pub-HERE
            -----END PUBLIC KEY-----
  validations:
    - expression: &gt;-
        images.containers.map(image, verifyImageSignatures(image, [attestors.cosign])).all(e, e &gt; 0)
      message: "image signature verification failed"</code></pre>
<p>Know its three limits: you must paste a real public key in; it only speaks about images matching <code>ghcr.io/your-name/*</code>, so the policy in section 7 is still needed to block other registries; and the expression checks only <code>images.containers</code>. Before trusting it, read the documentation to cover init and ephemeral containers, then <em>try submitting an unsigned image</em>.</p>
<p><strong>What if the webhook is dead?</strong> <code>failurePolicy</code> decides. In the sample above it is the line <code>failurePolicy: Fail</code> directly under <code>spec</code> of the <code>ImageValidatingPolicy</code>. Do not confuse it with the <code>failurePolicy</code> of the ValidatingAdmissionPolicy in section 7: same name, but a field of a different object. In section 7 it covers a CEL expression failing to evaluate inside the API server; here it covers the API server getting no answer from the webhook. Setting one does not change the other. Program 06 works through four situations (the durations are assumptions). With a quick answer both policies obey the webhook; when it is too slow or down, <code>Fail</code> refuses and <code>Ignore</code> admits without checking anything:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/
timeoutSeconds đọc từ kyverno-chu-ky.yaml: 15

ảnh có chữ ký, trả lời sau 1 giây
  failurePolicy Fail   → nhận (webhook nói được)
  failurePolicy Ignore → nhận (webhook nói được)
ảnh không chữ ký, trả lời sau 1 giây
  failurePolicy Fail   → TỪ CHỐI (webhook nói không)
  failurePolicy Ignore → TỪ CHỐI (webhook nói không)
registry chậm, trả lời sau 20 giây
  failurePolicy Fail   → TỪ CHỐI (gọi webhook không được)
  failurePolicy Ignore → NHẬN mà KHÔNG kiểm gì
webhook chết, không trả lời
  failurePolicy Fail   → TỪ CHỐI (gọi webhook không được)
  failurePolicy Ignore → NHẬN mà KHÔNG kiểm gì</div>
<p><code>Fail</code> (the default for admission webhooks) is safe, but when the webhook is down no new Pod can be created. <code>Ignore</code> lets you keep shipping, but the door stands wide open exactly during an incident. The default webhook timeout is 10 seconds, and 1 to 30 is allowed. For a security gate: choose <code>Fail</code>, run several replicas of the webhook, do not apply it to its own namespace, and have an emergency procedure for removing the policy.</p>

<h3>9. Hands on a kind cluster</h3>
<p>This part uses only what ships with the cluster (version 1.30 or newer). The good Pod uses the <code>pause</code> image with the digest taken from the example on the images documentation page.</p>
<pre><code class="language-bash">kubectl version
kubectl apply -f chay/k8s-8-4-chuoi-cung-ung/ns.yaml
kubectl apply -f chay/k8s-8-4-chuoi-cung-ung/chinh-sach.yaml

kubectl run xau --image=nginx:1.27 -n bai-8-4
kubectl run chi-co-tag --image=registry.k8s.io/pause:3.5 -n bai-8-4
kubectl run tot --image=registry.k8s.io/pause:3.5@sha256:1ff6c18fbef2045af6b9c16bf034cc421a29027b800e4f9b68ae9b1cb3e9ae07 -n bai-8-4

kubectl create deployment web --image=nginx:1.27 -n bai-8-4
kubectl get deployment,pods -n bai-8-4
kubectl describe replicaset -n bai-8-4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>xau</code> is refused, with an error naming the policy and the disallowed registry; <code>chi-co-tag</code> is refused for lacking a digest; <code>tot</code> is created and reaches Running; the <code>web</code> Deployment is created but has no Pod of its own, and the ReplicaSet's events state the refusal. If <code>xau</code> is admitted, wait a few seconds for the policy to take effect, delete that Pod and retry. <strong>Done when:</strong> only <code>tot</code> is in the Pod list.</p></div>
<p>Clean up. The policy and binding are cluster-scoped, so delete both files:</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-8-4-chuoi-cung-ung/chinh-sach.yaml
kubectl delete -f chay/k8s-8-4-chuoi-cung-ung/ns.yaml</code></pre>
<p><strong>To try signatures</strong> (not run in this lesson): push a test image of yours to a registry, sign it with your own key pair as in section 6, install Kyverno following its official installation page, then apply <code>kyverno-chu-ky.yaml</code> with your public key pasted in.</p>
<div class="callout warn"><p><strong>Try this on the kind cluster only.</strong> The sample has no <code>namespaceSelector</code>, so it applies to matching Pods in <em>every</em> namespace, not just <code>bai-8-4</code>. Check <code>kubectl config current-context</code> before applying.</p></div>
<p><strong>Registry read access.</strong> A newly pushed GHCR package is private by default, so Kyverno cannot read the signature unless it is given access. The easiest way is to make the <em>test image</em> public (it must hold nothing secret; GitHub does not let a public package go back to private). If you keep it private, create a Secret in Kyverno's namespace with a token that can only read packages:</p>
<pre><code class="language-bash">kubectl create secret docker-registry ghcr-read -n kyverno --docker-server=ghcr.io --docker-username=your-name --docker-password=&lt;token&gt;</code></pre>
<p>then add this to the policy's <code>spec</code>:</p>
<pre><code class="language-yaml">spec:
  credentials:
    secrets:
      - ghcr-read</code></pre>
<p>This Secret is for Kyverno only. For the node to pull a private image, the Pod also needs <code>imagePullSecrets</code>.</p>
<p>Done when the signed image runs and an unsigned image from the same registry is refused. Afterwards remove the signature policy (the clean-up commands above do not delete it):</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-8-4-chuoi-cung-ung/kyverno-chu-ky.yaml</code></pre>

<h3>10. Run it step by step on your machine</h3>
<pre><code class="language-bash">npm install js-yaml@4
node chay/k8s-8-4-chuoi-cung-ung/01-sinh.mjs
node chay/k8s-8-4-chuoi-cung-ung/02-quet.mjs
node chay/k8s-8-4-chuoi-cung-ung/03-chu-ky.mjs
node chay/k8s-8-4-chuoi-cung-ung/04-cua-nhan.mjs
node chay/k8s-8-4-chuoi-cung-ung/05-bay.mjs
node chay/k8s-8-4-chuoi-cung-ung/06-webhook.mjs</code></pre>
<p>Program 03 makes new keys in <code>tmp/</code> each time and deletes them, so no key is left behind.</p>

<h3>11. When something is refused or will not pull</h3>
<table><thead><tr><th>You see</th><th>Usually</th><th>Do</th></tr></thead><tbody>
<tr><td>Creating a Pod returns an error naming a policy</td><td>The gate refused it</td><td>Read the message, fix the image. Do not remove the policy.</td></tr>
<tr><td>Deployment exists, no Pod</td><td>The Pod was refused when the ReplicaSet created it</td><td><code>kubectl describe replicaset</code></td></tr>
<tr><td><code>ImagePullBackOff</code></td><td>Past the gate, but the node cannot pull: wrong digest, no registry access, image cleaned up</td><td><code>kubectl describe pod</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>)</td></tr>
<tr><td>Errors calling a webhook, every new Pod fails</td><td>The signature webhook is down or too slow</td><td>Restore it following the runbook (incident handbook)</td></tr>
</tbody></table>
<p>A registry policy must also allow for <strong>rollback</strong>: if registry clean-up deleted an old digest, or the old image was never signed, you cannot go back exactly when you need to.</p>

<h3>12. Where you are in the cluster</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server</div><div class="lz-nsub">Evaluates the policy's CEL inside itself; calls the signature webhook.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Stores the policy, the binding, and only the Pods that were admitted.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">controller manager</div><div class="lz-nsub">The ReplicaSet asks to create Pods, and that request passes the gate too.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime</div><div class="lz-nsub">Pull the image by exactly that digest. They do not verify signatures in this lesson's setup.</div></div></div>
</div>

<h3>cuongthai.com: how a single VPS does it, and when you need this</h3>
<p>cuongthai.com builds images on a home machine, pushes them to a registry, and the VPS pulls them and swaps containers with Docker Compose. There is no admission gate. Worth doing (if the script does not already), in order: add a scan step to the deploy script before pushing; make Compose use <code>image: name@sha256:…</code> for exactly the image just pushed; keep the VPS registry credential pull-only.</p>
<div class="note-ct">Two real events. On 23 September 2026 the deploy script pushed <code>HEAD</code> at push time instead of the commit that had been deployed; the fix was to freeze the SHA at the start. Pinning a digest is the same idea for images: freeze exactly what you checked. And on 18 August 2026 a backend image built with the wrong Dockerfile made the API return 502 for about seven minutes: a signature would <strong>not</strong> have stopped it, because the owner built it and would have signed it (case 4 in section 6). Test-running the image before pushing is what stops that.</div>
<p>Signing and admission pay for themselves when several people or teams put Pods on one cluster, when those who push images are not those who operate, or when a customer requires an audit. One person who builds and deploys a single VPS gets most of the value from scanning and pinning digests.</p>

<h3>How it is done at work</h3>
<ul>
<li>Only CI may push to the production registry; no hand pushes.</li>
<li>CI scans, produces an SBOM, signs by digest, then updates the digest in the GitOps repository through a pull request.</li>
<li>Running images are rescanned on a schedule; every blocking finding has an owner and a deadline.</li>
<li>The accepted-risk list lives in Git, with a reason, an expiry and an approver.</li>
<li>Before enforcing a rule, review running images and the manifests in Git. A new policy runs as <code>[Warn, Audit]</code> first; it moves to <code>Deny</code> once every violation is fixed (not merely once warnings stop).</li>
<li>There is a runbook for a dead webhook; who may remove the policy is limited with RBAC.</li>
</ul>
<p>To go further: you will study this in depth in <a href="/courses/devsecops">DevSecOps</a> (signing, SBOM, deploy-time checks) and <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> (Trivy, cosign, Kyverno).</p>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "Tag versus digest, and which should production use?"</strong> Sample: a tag is a name that can be moved to another image, a digest is a hash of the content; production pins digests to know exactly what runs. <em>Follow-up:</em> why does <code>IfNotPresent</code> with an overwritten tag cause confusing bugs? Old nodes keep the old build, new nodes pull the new one. <em>Common mistake:</em> "I use version tags so they never change".</p>
<p><strong>1–2 years — "The scanner reports a CRITICAL with no fix. What do you do?"</strong> Sample: confirm the package is really used, assess exploitability, reduce risk with privileges and network rules, record an acceptance with an expiry, watch for the patch. <em>Follow-up:</em> why an expiry? So an old decision gets reviewed. <em>Common mistake:</em> "turn the scan gate off to ship on time".</p>
<p><strong>1–2 years — "How do you allow only company images on the cluster?"</strong> Sample: admission, for instance a ValidatingAdmissionPolicy checking the registry prefix and digest for all three container kinds. <em>Follow-up:</em> why can RBAC not do it? RBAC does not examine manifest content. <em>Common mistake:</em> checking only in CI.</p>
<p><strong>3+ years — "The image is signed. What risk remains?"</strong> Sample: a compromised build machine or key, a malicious dependency already inside, a policy that misses a container kind or namespace, a webhook set to <code>Ignore</code>. <em>Follow-up:</em> what do you check with keyless? The signer's identity and issuer, not merely "there is a signature". <em>Common mistake:</em> treating a signature as a safety certificate.</p>

<h3>Full code</h3>
<p><strong><code>lib.mjs</code></strong> — reads YAML and translates the small CEL subset. Keeps: <code>all</code>, <code>filter</code>, <code>map</code>, <code>has</code>, <code>size</code>, <code>startsWith</code>, <code>matches</code>, concatenation with <code>+</code>; any other function raises an error. Skips: type checking, cost limits, differences between RE2 and JavaScript regular expressions.</p>
<pre><code class="language-javascript">// Shared helpers: read the lesson YAML and evaluate the small CEL subset used by it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const HERE = fileURLToPath(new URL('.', import.meta.url));
export const load = (file, dir = HERE) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(dir, file), 'utf8')).filter(Boolean);

// Split "a + b + c" on the plus signs that are outside brackets and quotes.
const splitPlus = (text) =&gt; {
  const parts = [''];
  let depth = 0;
  let quoted = false;
  for (const ch of text) {
    if (ch === "'") quoted = !quoted;
    if (!quoted &amp;&amp; '([{'.includes(ch)) depth++;
    if (!quoted &amp;&amp; ')]}'.includes(ch)) depth--;
    if (ch === '+' &amp;&amp; depth === 0 &amp;&amp; !quoted) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts;
};

const ALLOWED = ['every', 'filter', 'map', 'startsWith', 'match'];
const toJs = (cel) =&gt; {
  const js = cel
    .replace(/&#92;.all&#92;((&#92;w+),/g, '.every(($1) =&gt;')
    .replace(/&#92;.(filter|map)&#92;((&#92;w+),/g, '.$1(($2) =&gt;')
    .replace(/has&#92;(([&#92;w.]+)&#92;)/g, '($1 !== undefined)')
    .replace(/size&#92;(([&#92;w.]+)&#92;)/g, '$1.length')
    .replace(/&#92;.matches&#92;(/g, '.match(');
  // Refuse anything this tiny translator does not know.
  for (const [, name] of js.replace(/'[^']*'/g, "''").matchAll(/(&#92;w+)&#92;(/g)) {
    if (!ALLOWED.includes(name)) throw new Error(&#96;CEL function not supported by the simulation: &#36;{name}&#96;);
  }
  return js;
};

const evaluate = (cel, object, variables) =&gt; {
  const values = splitPlus(cel).map((part) =&gt; new Function('object', 'variables', &#96;return (&#36;{toJs(part)});&#96;)(object, variables));
  if (values.length === 1) return values[0];
  return Array.isArray(values[0]) ? values.flat() : values.join('');
};

// Returns the list of reasons for refusal; an empty list means "admitted".
export const judge = (policy, pod) =&gt; {
  const variables = {};
  for (const v of policy.spec.variables ?? []) variables[v.name] = evaluate(v.expression, pod, variables);
  return policy.spec.validations
    .filter((rule) =&gt; !evaluate(rule.expression, pod, variables))
    .map((rule) =&gt; (rule.messageExpression ? evaluate(rule.messageExpression, pod, variables) : rule.message ?? rule.expression));
};

export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/';</code></pre>
<p><strong><code>01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — real kubectl (client only) plus a syntax check of every YAML file of the lesson.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { HERE, load } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (args) =&gt; execFileSync('kubectl', args, { env, encoding: 'utf8' });

console.log('$ kubectl create deployment labflow-api --image=ghcr.io/your-name/labflow-api:1.0 --dry-run=client -o yaml');
process.stdout.write(kubectl(['create', 'deployment', 'labflow-api', '--image=ghcr.io/your-name/labflow-api:1.0', '--dry-run=client', '-o', 'yaml']));

for (const file of fs.readdirSync(HERE).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
  console.log(&#96;&#36;{file}: &#36;{load(file).map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;).join(' ')}&#96;);
}</code></pre>
<p><strong><code>02-quet.mjs</code></strong> — pulls no image, has no real database, compares versions in a simple way.</p>
<pre><code class="language-javascript">// 02 — what a scanner gate does: components x vulnerability list x team rules.
// Usage: node 02-quet.mjs [folder-with-your-copy]
import fs from 'node:fs';
import path from 'node:path';
import { HERE } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
const read = (file) =&gt; fs.readFileSync(path.resolve(dir, file), 'utf8');
const { components } = JSON.parse(read('thanh-phan.json'));
const database = JSON.parse(read('co-so-lo-hong.json'));
const ignored = new Map(read('bo-qua.trivyignore').split('&#92;n')
  .filter((line) =&gt; line.trim() &amp;&amp; !line.startsWith('#'))
  .map((line) =&gt; { const [id, exp] = line.trim().split(/&#92;s+exp:/); return [id, exp ?? '9999-12-31']; }));

const older = (a, b) =&gt; a.localeCompare(b, undefined, { numeric: true }) &lt; 0;

const scan = (today) =&gt; {
  console.log(&#96;&#92;nquét ngày &#36;{today} (cùng một ảnh, không dựng lại)&#96;);
  let blocking = 0;
  // Only entries already published on that day are known to the scanner.
  for (const v of database.filter((entry) =&gt; entry.published &lt;= today)) {
    const found = components.find((c) =&gt; c.name === v.pkg &amp;&amp; (v.fixed === null || older(c.version, v.fixed)));
    if (!found) continue;
    let verdict = 'CHẶN';
    if (!['HIGH', 'CRITICAL'].includes(v.severity)) verdict = 'bỏ qua: mức thấp';
    else if (v.fixed === null) verdict = 'bỏ qua: chưa có bản vá (ignore-unfixed)';
    else if (ignored.get(v.id) &gt;= today) verdict = &#96;bỏ qua: đã chấp nhận tới &#36;{ignored.get(v.id)}&#96;;
    if (verdict === 'CHẶN') blocking++;
    console.log(&#96;  &#36;{v.id} &#36;{v.severity.padEnd(8)} &#36;{found.name} &#36;{found.version} → &#36;{verdict}&#96;);
  }
  // The whole program exits with 1 if any of its scans is blocked.
  if (blocking) process.exitCode = 1;
  console.log(&#96;  kết quả: &#36;{blocking ? &#96;HỎNG (&#36;{blocking} lỗ hổng chặn, mã thoát 1)&#96; : 'ĐẠT (mã thoát 0)'}&#96;);
};

console.log('MÔ PHỎNG (không phải Kubernetes thật, không phải Trivy) — dữ liệu GIẢ; ý tưởng lọc theo trivy.dev/latest/docs/configuration/filtering/');
scan('2026-12-01');
scan('2026-12-20');</code></pre>
<p><strong><code>03-chu-ky.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — the principle behind image signing, with real openssl. This is NOT the cosign format.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const dir = 'tmp/bai-8-4-ky';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const openssl = (args) =&gt; execFileSync('openssl', args, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });

const keyPair = (who) =&gt; {
  openssl(['genpkey', '-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-256', '-out', &#96;&#36;{who}.key&#96;]);
  openssl(['pkey', '-in', &#96;&#36;{who}.key&#96;, '-pubout', '-out', &#96;&#36;{who}.pub&#96;]);
};
// The "image" is just a string here; its digest is a real SHA-256.
const digestOf = (content, name) =&gt; {
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{name}.digest&#96;, 'sha256:' + createHash('sha256').update(content).digest('hex'));
};
const sign = (who, name, sig) =&gt; openssl(['dgst', '-sha256', '-sign', &#96;&#36;{who}.key&#96;, '-out', sig, &#96;&#36;{name}.digest&#96;]);
const verify = (title, pub, name, sig) =&gt; {
  const run = spawnSync('openssl', ['dgst', '-sha256', '-verify', &#96;&#36;{pub}.pub&#96;, '-signature', sig, &#96;&#36;{name}.digest&#96;], { cwd: dir });
  console.log(&#96;&#36;{title.padEnd(52)} &#36;{run.status === 0 ? 'chữ ký HỢP LỆ' : 'chữ ký SAI'} (mã thoát &#36;{run.status})&#96;);
};

try {
  keyPair('nhom');
  keyPair('ke-xau');
  digestOf('labflow-api build A', 'a');
  digestOf('labflow-api build A + backdoor', 'b');
  digestOf('labflow-api build C, built by the team, crashes on start', 'c');
  sign('nhom', 'a', 'a.sig');
  sign('ke-xau', 'b', 'b.sig');
  sign('nhom', 'c', 'c.sig');

  verify('1. ảnh A, chữ ký của nhóm', 'nhom', 'a', 'a.sig');
  verify('2. ảnh B (bị chèn mã), dùng lại chữ ký của A', 'nhom', 'b', 'a.sig');
  verify('3. ảnh B, kẻ xấu tự ký bằng khoá của hắn', 'nhom', 'b', 'b.sig');
  verify('4. ảnh C hỏng, do chính nhóm dựng và ký', 'nhom', 'c', 'c.sig');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p><strong><code>04-cua-nhan.mjs</code></strong> — examines the files in a folder only; it does not simulate an API server.</p>
<pre><code class="language-javascript">// 04 — send the five Pods of pods.yaml through the policy of chinh-sach.yaml.
// Usage: node 04-cua-nhan.mjs [folder-with-your-copy]
import { HEADER, HERE, judge, load } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
const [policy, binding] = load('chinh-sach.yaml', dir);
const [namespace] = load('ns.yaml', dir);
const wanted = Object.entries(binding.spec.matchResources.namespaceSelector.matchLabels);
const selected = wanted.every(([key, value]) =&gt; namespace.metadata.labels?.[key] === value);

console.log(HEADER);
console.log(&#96;namespace &#36;{namespace.metadata.name}: binding &#36;{selected ? 'CÓ' : 'KHÔNG'} chọn, hành động [&#36;{binding.spec.validationActions}]&#92;n&#96;);
for (const pod of load('pods.yaml', dir)) {
  const reasons = selected ? judge(policy, pod) : [];
  const denied = reasons.length &amp;&amp; binding.spec.validationActions.includes('Deny');
  console.log(&#96;&#36;{pod.metadata.name.padEnd(15)} &#36;{denied ? 'TỪ CHỐI' : reasons.length ? 'nhận, kèm cảnh báo/ghi sổ' : 'nhận'}&#96;);
  for (const reason of reasons) console.log(&#96;    - &#36;{reason}&#96;);
}</code></pre>
<p><strong><code>05-bay.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — two "small" mistakes in a policy, and which Pods slip through.
import { HEADER, judge, load } from './lib.mjs';

const pods = load('pods.yaml');
const through = (policy) =&gt; pods.filter((pod) =&gt; judge(policy, pod).length === 0).map((pod) =&gt; pod.metadata.name).join(', ');
const variant = (edit) =&gt; {
  const [policy] = load('chinh-sach.yaml');
  const byName = Object.fromEntries(policy.spec.variables.map((v) =&gt; [v.name, v]));
  edit(byName);
  return policy;
};

console.log(HEADER);
console.log(&#96;bản đúng                         lọt: &#36;{through(variant(() =&gt; {}))}&#96;);
console.log(&#96;quên dấu / sau your-name         lọt: &#36;{through(variant(({ foreign }) =&gt; {
  foreign.expression = foreign.expression.replace('ghcr.io/your-name/', 'ghcr.io/your-name');
}))}&#96;);
console.log(&#96;chỉ soi containers, quên init    lọt: &#36;{through(variant(({ images }) =&gt; {
  images.expression = 'object.spec.containers.map(c, c.image)';
}))}&#96;);</code></pre>
<p><strong><code>06-webhook.mjs</code></strong> — no network, no multiple webhooks, no reinvocation.</p>
<pre><code class="language-javascript">// 06 — the signature check is a webhook. What if it is slow or down?
import { load } from './lib.mjs';

const [kyverno] = load('kyverno-chu-ky.yaml');
const timeout = kyverno.spec.webhookConfiguration.timeoutSeconds;

const outcome = (failurePolicy, seconds, verdict) =&gt; {
  if (seconds !== null &amp;&amp; seconds &lt;= timeout) return verdict === 'deny' ? 'TỪ CHỐI (webhook nói không)' : 'nhận (webhook nói được)';
  return failurePolicy === 'Fail' ? 'TỪ CHỐI (gọi webhook không được)' : 'NHẬN mà KHÔNG kiểm gì';
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/');
console.log(&#96;timeoutSeconds đọc từ kyverno-chu-ky.yaml: &#36;{timeout}&#92;n&#96;);
for (const [title, seconds, verdict] of [
  ['ảnh có chữ ký, trả lời sau 1 giây', 1, 'allow'],
  ['ảnh không chữ ký, trả lời sau 1 giây', 1, 'deny'],
  [&#96;registry chậm, trả lời sau &#36;{timeout + 5} giây&#96;, timeout + 5, 'deny'],
  ['webhook chết, không trả lời', null, 'deny'],
]) {
  console.log(title);
  for (const policy of ['Fail', 'Ignore']) console.log(&#96;  failurePolicy &#36;{policy.padEnd(6)} → &#36;{outcome(policy, seconds, verdict)}&#96;);
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the <code>.yaml</code>, <code>.json</code> and <code>bo-qua.trivyignore</code> files into a folder <code>thu-8-4/</code>. In <code>pods.yaml</code>, change the image of <code>tag-only</code> from <code>:1.0</code> to <code>@sha256:</code> plus 64 characters (copy the <code>abab…</code> string of another Pod). Run <code>node chay/k8s-8-4-chuoi-cung-ung/04-cua-nhan.mjs "&#36;PWD/thu-8-4"</code>.</li>
<li>In <code>chinh-sach.yaml</code>, change <code>[Deny]</code> to <code>[Warn, Audit]</code>. Predict, then run again.</li>
<li>In <code>ns.yaml</code>, change the label value <code>enforce</code> to <code>off</code>. Run again and read the binding line.</li>
<li>In <code>bo-qua.trivyignore</code>, change the expiry to <code>2026-12-31</code>. Run <code>node chay/k8s-8-4-chuoi-cung-ung/02-quet.mjs "&#36;PWD/thu-8-4"</code>.</li>
</ol><p><strong>Done when:</strong> step 1 admits <code>tag-only</code> and <code>good-pod</code> and refuses the other three; step 2 shows no <code>TỪ CHỐI</code> (refused) any more, but those three read "nhận, kèm cảnh báo/ghi sổ" (admitted with warning/audit); step 3 says the binding does NOT select (<code>KHÔNG</code>) and all five are admitted; step 4 leaves only 1 blocking finding on the 20 December scan.</p></div>
<p>The chapter 8 project milestone (lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-5-lab">8.5</a>) brings RBAC, NetworkPolicy, Pod Security and the image gate together for LabFlow.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Supply chain</span><span class="v">Everything involved in building software and delivering it to where it runs.</span></div>
<div class="kv"><span class="k">Digest</span><span class="v">The <code>sha256:…</code> identifier of exactly one image.</span></div>
<div class="kv"><span class="k">CVE</span><span class="v">A shared number for talking about a published vulnerability.</span></div>
<div class="kv"><span class="k">SBOM</span><span class="v">The list of packages and versions inside a piece of software.</span></div>
<div class="kv"><span class="k">Image signature</span><span class="v">Evidence of who signed which digest.</span></div>
<div class="kv"><span class="k">Admission control</span><span class="v">The checkpoint in the API server that examines requests before storing them.</span></div>
<div class="kv"><span class="k">CEL</span><span class="v">The way to write true/false conditions in a policy.</span></div>
<div class="kv"><span class="k">Admission webhook</span><span class="v">A service the API server calls to get a decision.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Scanning answers "any known flaw?", a digest answers "which image?", a signature answers "who signed?".</li>
<li>Scan results change even when the image does not, so rescan.</li>
<li>Digest pinning becomes a rule only when the gate demands it, and the gate looks only at create or update, never evicting running Pods.</li>
<li>ValidatingAdmissionPolicy is built in; remember the <code>/</code> in prefixes and all three container kinds.</li>
<li>Signature verification needs a webhook; <code>Ignore</code> means nobody checks while it is down.</li>
<li>A signed image can still be malicious or broken.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">Policy and binding syntax, CEL variables and actions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control</span><span class="lc-sub">Webhooks, failurePolicy and timeouts.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/cosign/signing/signing_with_containers/" target="_blank" rel="noopener">
  <span class="lc-ico">✍️</span>
  <span class="lc-body"><span class="lc-title">Sigstore — Signing Containers</span><span class="lc-sub">Signing images with cosign, with and without keys.</span></span>
</a>
<a class="link-card" href="https://kyverno.io/docs/policy-types/image-validating-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Kyverno — ImageValidatingPolicy</span><span class="lc-sub">Verifying signatures and attestations (signed statements attached to an image) at admission.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Advisory on the March 2026 Trivy compromise</span><span class="lc-sub">Which releases were affected and what to do.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-rxwq-x6h5-x525" target="_blank" rel="noopener">
  <span class="lc-ico">🧨</span>
  <span class="lc-body"><span class="lc-title">CVE-2024-3094 (xz-utils)</span><span class="lc-sub">Malicious code in official source tarballs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Bảo mật ảnh và kiểm soát nhận</span>
<h2>Cụm chỉ nên chạy đúng cái ảnh bạn đã kiểm, và cửa nhận phải tự từ chối ảnh khác</h2>
<p class="lead">Ai bảo đảm cái ảnh đang chạy trên cụm đúng là ảnh nhóm bạn dựng ra? Học xong, bạn biết quét ảnh làm được gì và không làm được gì, ghim ảnh theo digest, ký và kiểm chữ ký, và viết một chính sách để API server tự từ chối Pod dùng ảnh lạ.</p>
<p>Bạn cần Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>openssl</code> (chương trình 03) và <code>kubectl</code> (chương trình 01). Các chương trình chạy <em>không cần cụm</em>, từ thư mục chứa <code>chay/</code>. Mục 9 cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Output đến từ máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1, OpenSSL 4.1.0). Bản kubectl đó đã hết hỗ trợ; bạn hãy dùng bản còn hỗ trợ.</p>
<p>Ba loại nội dung, đừng lẫn: <strong>chạy thật</strong> ở máy soạn (01 dùng kubectl, 03 dùng openssl), <strong>mô phỏng bằng Node</strong> (02, 04, 05, 06), và <strong>lệnh cho bạn gõ</strong> trên cụm hoặc máy của bạn (không in kết quả). Máy soạn không có cụm, Docker, Trivy hay cosign.</p>
<div class="callout warn"><p><strong>Chép các tệp trước khi chạy.</strong> Các tệp YAML và JSON nằm trong các mục dưới; <code>lib.mjs</code> và các chương trình nằm ở mục “Mã đầy đủ” gần cuối. Đặt tất cả vào <code>chay/k8s-8-4-chuoi-cung-ung/</code>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a>, <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — tag thì di chuyển, digest thì không</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — bảo mật chuỗi cung ứng</a>: ảnh mang theo phụ thuộc của người khác, và đường CI dựng ảnh cũng phải được bảo vệ. Bài này không dạy lại nền đó. Bài này đứng ở <em>phía cụm</em>: làm sao để cụm <em>từ chối</em> ảnh không đạt.</p></div>

<h3>1. Ba câu hỏi về một cái ảnh</h3>
<p><strong>Chuỗi cung ứng phần mềm</strong> (supply chain) là toàn bộ con đường từ mã nguồn, thư viện, ảnh nền, máy build, <strong>registry</strong> (kho chứa ảnh) tới Pod đang chạy. Hỏng một mắt xích là Pod chạy thứ bạn không định chạy.</p>
<p><strong>Liên tưởng:</strong> bếp trung tâm giao hộp nguyên liệu cho các chi nhánh. Người nhận hàng cần hỏi ba điều, và đứng ở cửa kho để chặn hộp không đạt.</p>
<table><thead><tr><th>Câu hỏi</th><th>Ngoài đời</th><th>Công cụ</th><th>Không trả lời được</th></tr></thead><tbody>
<tr><td>Bên trong có gì nguy hiểm đã biết?</td><td>Tra danh sách lô hàng bị thu hồi</td><td>Quét lỗ hổng, SBOM</td><td>Nguy hiểm chưa ai biết</td></tr>
<tr><td>Có đúng cái hộp đó không?</td><td>Số niêm phong riêng của hộp</td><td>Digest</td><td>Hộp đó có tốt không</td></tr>
<tr><td>Ai niêm phong?</td><td>Con dấu của bếp trung tâm</td><td>Chữ ký</td><td>Bếp trung tâm có nấu đúng không</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mã + phụ thuộc</span><span class="lz-d">Gói npm độc hoặc phụ thuộc cũ lọt vào từ đây.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI build + quét</span><span class="lz-d">Dựng ảnh, liệt kê thành phần, quét. Đạt mới đi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đẩy + ký theo digest</span><span class="lz-d">Registry giữ ảnh và chữ ký.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Manifest trong Git</span><span class="lz-d">Ghi đúng digest đã ký (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">bài 7.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Cửa nhận của cụm</span><span class="lz-d">Kiểm kho, digest, chữ ký. Sai thì Pod không được tạo.</span></div>
</div>
<p>Bước 2 và 3 chạy ở CI, nghĩa là kẻ xấu có thể đi vòng: đẩy tay một ảnh rồi sửa Deployment. Chỉ bước 5 nằm trong cụm, nên mọi yêu cầu tạo Pod gửi qua API server đều phải qua nó. (<strong>Static Pod</strong>, loại Pod kubelet tự đọc từ tệp trên node, không đi đường này: ai sửa được tệp trên node thì đứng ngoài cửa.)</p>

<h3>2. Cửa nhận nằm ở đâu: admission</h3>
<p><strong>Admission control</strong> (kiểm soát nhận) là trạm kiểm trong API server. Nó chạy sau khi biết bạn là ai và bạn được phép làm gì (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC, bài 8.1</a>), và trước khi đối tượng được ghi vào <strong>etcd</strong> (kho trạng thái của cụm). <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security Admission</a> bạn vừa học là một trạm như vậy.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Xác thực (authentication)</span><span class="lz-v">Bạn là ai?</span></div>
<div class="lz-layer"><span class="lz-k">Phân quyền (authorization, RBAC)</span><span class="lz-v">Bạn được tạo Pod không?</span></div>
<div class="lz-layer"><span class="lz-k">Mutating admission (nhóm được sửa)</span><span class="lz-v">Có thể thêm hoặc đổi trường. Chạy trước.</span></div>
<div class="lz-layer"><span class="lz-k">Kiểm schema</span><span class="lz-v">Đối tượng đúng cấu trúc API không?</span></div>
<div class="lz-layer"><span class="lz-k">Validating admission (nhóm chỉ xét)</span><span class="lz-v">Pod Security, ValidatingAdmissionPolicy, webhook kiểm. Một nơi nói không là hỏng cả yêu cầu.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Chỉ lưu thứ đã qua mọi cửa.</span></div>
</div>
<p>RBAC nhìn <em>ai</em> và <em>loại việc</em>. Nó không đọc được trong manifest ảnh tên gì. Muốn xét nội dung thì phải là admission.</p>

<h3>3. Ghim theo digest</h3>
<p><strong>Tag</strong> (nhãn phiên bản như <code>1.0</code>) có thể bị trỏ sang ảnh khác. <strong>Digest</strong> (mã băm <code>sha256:…</code> tính từ nội dung) thì không. <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">Bài 7.3</a> đã mô phỏng hai node chạy hai bản khác nhau dưới cùng một tag, và cho CI ghi digest vào Git.</p>
<p>Điều mới ở bài này: ghim digest trong CI mới là <em>thói quen</em>. Lệnh sinh manifest thông thường chỉ ghi tag (chương trình 01 chạy kubectl thật):</p>
<div class="out">$ kubectl create deployment labflow-api --image=ghcr.io/your-name/labflow-api:1.0 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - image: ghcr.io/your-name/labflow-api:1.0
        name: labflow-api
        resources: {}
status: {}
chinh-sach.yaml: ValidatingAdmissionPolicy/bai-8-4-anh-tin-cay ValidatingAdmissionPolicyBinding/bai-8-4-anh-tin-cay
kyverno-chu-ky.yaml: ImageValidatingPolicy/bai-8-4-chu-ky
ns.yaml: Namespace/bai-8-4
pods.yaml: Pod/tag-only Pod/other-registry Pod/look-alike Pod/bad-init Pod/good-pod</div>
<p>Không gì cản ai áp tệp này. Muốn digest thành <em>luật</em>, cửa nhận phải đòi. Hai cách viết hợp lệ là <code>tên@sha256:…</code> và <code>tên:tag@sha256:…</code>. Theo tài liệu về ảnh, khi có cả hai thì chỉ digest được dùng để kéo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “tôi ghi <code>api:1.4@sha256:…</code>, muốn lên 1.5 chỉ cần sửa tag”.</strong> Sửa tag mà giữ digest thì cụm vẫn kéo bản cũ. Tag lúc này chỉ là chữ cho người đọc. Lên phiên bản là đổi digest; để CI sửa cả hai cùng lúc.</p></div>
<p>Lấy digest của ảnh đã đẩy (không chạy trong bài, cần Docker): <code>docker buildx imagetools inspect ghcr.io/your-name/labflow-api:1.0</code>, đọc dòng <code>Digest</code>.</p>

<h3>4. Quét ảnh: một cái cổng, không phải một lần khám</h3>
<p><strong>Máy quét lỗ hổng</strong> (vulnerability scanner) làm ba việc: liệt kê gói có trong ảnh, đối chiếu với danh sách lỗ hổng đã công bố (mỗi lỗ hổng thường có mã <strong>CVE</strong>), rồi áp luật của nhóm để quyết định đạt hay hỏng. <strong>SBOM</strong> (bản kê thành phần) là danh sách gói đó được lưu lại thành tệp.</p>
<p>Để thấy rõ cơ chế, ta dùng dữ liệu <strong>bịa hoàn toàn</strong> (mã <code>DEMO-…</code>, gói <code>demo-…</code>). Bản kê của ảnh:</p>
<pre><code class="language-json">{
  "image": "labflow-api (invented example)",
  "components": [
    { "name": "demo-openssl", "version": "3.0.1" },
    { "name": "demo-zlib", "version": "1.2.0" },
    { "name": "demo-image-lib", "version": "2.4.0" },
    { "name": "demo-yaml", "version": "4.1.0" }
  ]
}</code></pre>
<p>Danh sách lỗ hổng. <code>fixed</code> là bản đã vá (<code>null</code> = chưa có), <code>published</code> là ngày công bố:</p>
<pre><code class="language-json">[
  { "id": "DEMO-0001", "pkg": "demo-openssl", "severity": "HIGH", "fixed": "3.0.9", "published": "2026-11-02" },
  { "id": "DEMO-0002", "pkg": "demo-zlib", "severity": "LOW", "fixed": "1.2.5", "published": "2026-11-05" },
  { "id": "DEMO-0003", "pkg": "demo-image-lib", "severity": "CRITICAL", "fixed": null, "published": "2026-11-20" },
  { "id": "DEMO-0004", "pkg": "demo-yaml", "severity": "CRITICAL", "fixed": "4.1.1", "published": "2026-12-10" }
]</code></pre>
<p>Và danh sách rủi ro nhóm chấp nhận tạm, mỗi dòng có hạn:</p>
<pre><code class="language-text"># Nhóm chấp nhận tạm tới ngày dưới đây: hàm có lỗi không được gọi tới.
DEMO-0001 exp:2026-12-15</code></pre>
<p>Luật của cổng: chỉ chặn <code>HIGH</code> và <code>CRITICAL</code>, bỏ qua lỗ hổng chưa có bản vá, tôn trọng danh sách tạm chấp nhận còn hạn. Chương trình 02 quét <em>cùng một ảnh</em> vào hai ngày:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật, không phải Trivy) — dữ liệu GIẢ; ý tưởng lọc theo trivy.dev/latest/docs/configuration/filtering/

quét ngày 2026-12-01 (cùng một ảnh, không dựng lại)
  DEMO-0001 HIGH     demo-openssl 3.0.1 → bỏ qua: đã chấp nhận tới 2026-12-15
  DEMO-0002 LOW      demo-zlib 1.2.0 → bỏ qua: mức thấp
  DEMO-0003 CRITICAL demo-image-lib 2.4.0 → bỏ qua: chưa có bản vá (ignore-unfixed)
  kết quả: ĐẠT (mã thoát 0)

quét ngày 2026-12-20 (cùng một ảnh, không dựng lại)
  DEMO-0001 HIGH     demo-openssl 3.0.1 → CHẶN
  DEMO-0002 LOW      demo-zlib 1.2.0 → bỏ qua: mức thấp
  DEMO-0003 CRITICAL demo-image-lib 2.4.0 → bỏ qua: chưa có bản vá (ignore-unfixed)
  DEMO-0004 CRITICAL demo-yaml 4.1.0 → CHẶN
  kết quả: HỎNG (2 lỗ hổng chặn, mã thoát 1)</div>
<p>Hai dòng “mã thoát” là điều một cổng sẽ trả về nếu <em>mỗi ngày chạy riêng một lần</em>. Chương trình 02 gộp cả hai lần quét vào một lần chạy, nên mã thoát thật của nó là <code>1</code> vì có một lần bị chặn: gõ <code>echo $?</code> ngay sau lệnh sẽ thấy <code>1</code>. CI dựa vào chính con số này để dừng đường ống.</p>
<p>Ảnh không đổi một byte nào, mà từ đạt thành hỏng: một lỗ hổng mới được công bố, và một lời chấp nhận hết hạn. Vì vậy phải <strong>quét lại theo lịch</strong> những ảnh đang chạy, không chỉ quét lúc build.</p>
<p>Với công cụ thật, ví dụ Trivy (không chạy trong bài, cần cài Trivy bản còn tin cậy, xem mục 5):</p>
<pre><code class="language-bash">trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ghcr.io/your-name/labflow-api:1.0
trivy image --format cyclonedx --output sbom.cdx.json ghcr.io/your-name/labflow-api:1.0</code></pre>
<p>Lệnh đầu làm cổng: <code>--exit-code 1</code> khiến CI dừng khi có phát hiện. Tệp <code>.trivyignore</code> là danh sách tạm chấp nhận mặc định, có cú pháp <code>exp:</code> để đặt hạn. Lệnh sau xuất SBOM.</p>
<p><strong>Nếu có CRITICAL mà chưa có bản vá thì sao?</strong> Cổng ở trên <em>cho qua</em>. Đó là một lựa chọn, không phải sự thật khoa học: chặn thì không ai phát hành được, mà cũng không sửa được. Hãy báo riêng cho người có trách nhiệm, đánh giá xem app có gọi tới phần lỗi không, cân nhắc đổi ảnh nền nhỏ hơn, và giảm quyền Pod (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3</a>), chặn mạng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2</a>).</p>

<h3>5. Góc kẻ xấu: hai vụ thật</h3>
<p><strong>Chính máy quét bị cài mã độc (Trivy, 03/2026).</strong> Theo thông báo bảo mật chính thức của dự án (GHSA-69fq-xp46-6x23, CVE-2026-33634): ngày 19/03/2026, kẻ tấn công dùng thông tin đăng nhập bị lộ để phát hành bản Trivy v0.69.4 độc hại và ghi đè 76 trên 77 tag phiên bản của <code>aquasecurity/trivy-action</code> (action chạy Trivy trên GitHub); ngày 22/03, ảnh v0.69.5 và v0.69.6 độc hại được đăng lên Docker Hub. Khuyến nghị gồm đổi mọi bí mật mà đường ống bị ảnh hưởng đã chạm tới, và ghim GitHub Action bằng mã commit đầy đủ.</p>
<p><em>Bài học:</em> công cụ bảo vệ cũng là một phần của chuỗi cung ứng. Nó chạy trong CI, cạnh khoá đẩy ảnh. Ghim phiên bản không đổi được (digest, SHA), và cho bước quét càng ít bí mật càng tốt.</p>
<p><strong>Mã độc nằm sẵn trong gói chính thức (xz-utils, 2024).</strong> Thông báo CVE-2024-3094 trong cơ sở dữ liệu của GitHub (công bố 29/03/2024): mã độc được phát hiện trong các gói nguồn phát hành của xz, bắt đầu từ bản 5.6.0. <em>Bài học:</em> trước ngày công bố, một máy quét so theo danh sách đã biết chưa có gì để so. Chữ ký cũng không cứu: ảnh chứa gói đó vẫn được dựng và ký hợp lệ. Vì thế cần nhiều lớp, và cần SBOM để trả lời nhanh “ảnh nào của ta có gói này?”.</p>

<h3>6. Ký ảnh: ai đã niêm phong</h3>
<p><strong>Chữ ký số</strong> dùng một cặp khoá. <strong>Khoá riêng</strong> (private key) để ký, chỉ người ký giữ. <strong>Khoá công khai</strong> (public key) để kiểm, ai cũng được xem. Ký ảnh là ký lên <em>digest</em> của ảnh.</p>
<p>Chương trình 03 chạy <code>openssl</code> thật để thấy nguyên lý. Đây <em>không phải</em> định dạng chữ ký của cosign, và “ảnh” chỉ là một chuỗi chữ:</p>
<div class="out">1. ảnh A, chữ ký của nhóm                            chữ ký HỢP LỆ (mã thoát 0)
2. ảnh B (bị chèn mã), dùng lại chữ ký của A         chữ ký SAI (mã thoát 1)
3. ảnh B, kẻ xấu tự ký bằng khoá của hắn             chữ ký SAI (mã thoát 1)
4. ảnh C hỏng, do chính nhóm dựng và ký              chữ ký HỢP LỆ (mã thoát 0)</div>
<p>Trường hợp 2 và 3 là điều bạn mua được: đổi nội dung thì chữ ký cũ vô dụng, còn chữ ký của người lạ không qua được khoá của nhóm. Trường hợp 4 là điều bạn <em>không</em> mua được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “ảnh đã ký nên an toàn”.</strong> Chữ ký chỉ nói “người giữ khoá này đã ký đúng nội dung này”. Nó không nói ảnh sạch lỗ hổng, cũng không nói ảnh chạy được. Nếu máy build bị chiếm, nó ký luôn mã độc. Vẫn phải quét, review và chạy thử.</p></div>
<p>Trong thực tế người ta dùng <strong>cosign</strong> (công cụ ký ảnh của dự án Sigstore). Chữ ký được lưu cùng ảnh trong registry. Với cặp khoá tự giữ (không chạy trong bài, cần cosign và quyền đẩy vào registry):</p>
<pre><code class="language-bash">cosign generate-key-pair
cosign sign --key cosign.key ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;
cosign verify --key cosign.pub ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;</code></pre>
<p><code>cosign.key</code> là bí mật: không bao giờ đưa vào Git.</p>
<div class="callout warn"><p><strong>Khoá tự giữ không có nghĩa là ký kín.</strong> Ký bằng khoá riêng, mặc định cosign vẫn ghi một mục vào <strong>nhật ký minh bạch</strong> công khai (sổ chỉ ghi thêm, ai cũng tra được; đã ghi thì không xoá). Dự án riêng tư phải đọc tài liệu cấu hình của đúng bản cosign đang dùng <em>trước khi</em> ký: cách tắt và cách kiểm chữ ký tương ứng thay đổi giữa các bản.</p></div>
<p>Cách thứ hai là <strong>keyless</strong> (không giữ khoá lâu dài). Nó dựa trên <strong>OIDC</strong> (OpenID Connect): CI xin một <em>thẻ danh tính ngắn hạn</em> từ <strong>bên cấp</strong> (issuer, ở đây là GitHub). Thẻ ghi rõ “tôi là workflow nào, của kho nào, trên nhánh nào”. Giống thẻ khách trong ngày: lễ tân cấp, ghi tên, hết giờ là vô dụng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Job xin thẻ</span><span class="lz-d">GitHub (issuer) cấp thẻ OIDC ghi danh tính của workflow.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đổi thẻ lấy chứng chỉ</span><span class="lz-d">Sigstore kiểm thẻ rồi cấp chứng chỉ ngắn hạn mang đúng danh tính đó.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ký và ghi sổ</span><span class="lz-d">cosign ký digest, đẩy chữ ký lên registry, ghi một mục vào nhật ký minh bạch.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Người khác kiểm</span><span class="lz-d">verify so danh tính và bên cấp trong chứng chỉ với điều bạn khai là tin.</span></div>
</div>
<p>Vì danh tính lấy từ nơi lệnh chạy, <strong>lệnh <code>sign</code> phải chạy bên trong workflow</strong> <code>.github/workflows/build.yml</code> của GitHub Actions, trên nhánh <code>main</code>. Gõ trên laptop thì cosign bắt bạn đăng nhập bằng tài khoản cá nhân, chữ ký mang tên bạn, và lệnh <code>verify</code> bên dưới sẽ thất bại. Job cần được xin thẻ (<code>id-token: write</code>) và được đẩy vào registry (với GHCR là <code>packages: write</code>):</p>
<pre><code class="language-yaml">permissions:
  contents: read
  packages: write
  id-token: write</code></pre>
<p>Trong job đó, sau khi cài cosign, đăng nhập registry và đẩy ảnh, mới ký (<code>--yes</code> để khỏi dừng chờ người bấm đồng ý):</p>
<pre><code class="language-bash">cosign sign --yes ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt;</code></pre>
<p>Còn <code>verify</code> chạy ở đâu cũng được (laptop, máy khác, CI khác), miễn đọc được registry. Người kiểm phải nói rõ họ tin danh tính nào, do ai cấp:</p>
<pre><code class="language-bash">cosign verify ghcr.io/your-name/labflow-api@sha256:&lt;digest&gt; --certificate-identity=https://github.com/your-name/labflow/.github/workflows/build.yml@refs/heads/main --certificate-oidc-issuer=https://token.actions.githubusercontent.com</code></pre>
<p>Hai cờ đó là phần quan trọng nhất. “Có một chữ ký hợp lệ nào đó” thì vô nghĩa, vì ai cũng ký được. Phải là chữ ký <em>của workflow này, trên nhánh này</em>. Lưu ý: với keyless, mục trong sổ công khai mang cả danh tính người ký, nên tên kho, tên workflow hoặc email có thể lộ ra; dự án riêng tư phải cân nhắc trước.</p>

<h3>7. Viết luật cho cửa nhận: ValidatingAdmissionPolicy</h3>
<p><strong>ValidatingAdmissionPolicy</strong> (chính sách kiểm nhận) có sẵn trong API server, ổn định từ Kubernetes 1.30, không phải cài thêm gì. Luật viết bằng <strong>CEL</strong> (Common Expression Language, ngôn ngữ biểu thức nhỏ). Nó gồm hai đối tượng:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ValidatingAdmissionPolicy (nội quy)</span><span class="v">Xét loại đối tượng nào, điều kiện nào phải đúng.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicyBinding (nơi treo nội quy)</span><span class="v">Áp ở đâu, và vi phạm thì làm gì.</span></div>
</div>
<p>Luật của LabFlow: mọi ảnh phải đến từ kho được phép <em>và</em> được ghim digest.</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: bai-8-4-anh-tin-cay
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  variables:
    - name: images
      expression: &gt;-
        object.spec.containers.map(c, c.image)
        + (has(object.spec.initContainers) ? object.spec.initContainers.map(c, c.image) : [])
        + (has(object.spec.ephemeralContainers) ? object.spec.ephemeralContainers.map(c, c.image) : [])
    - name: foreign
      expression: &gt;-
        variables.images.filter(i, !(i.startsWith('ghcr.io/your-name/') || i.startsWith('registry.k8s.io/')))
    - name: unpinned
      expression: &gt;-
        variables.images.filter(i, !i.matches('@sha256:[a-f0-9]{64}$'))
  validations:
    - expression: "size(variables.foreign) == 0"
      messageExpression: "'image from a registry that is not allowed: ' + variables.foreign[0]"
    - expression: "size(variables.unpinned) == 0"
      messageExpression: "'image not pinned by digest: ' + variables.unpinned[0]"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: bai-8-4-anh-tin-cay
spec:
  policyName: bai-8-4-anh-tin-cay
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.dev/image-policy: enforce</code></pre>
<p>Trước khi đọc luật, đây là mọi cú pháp CEL xuất hiện trong đó. <code>object</code> là Pod đang được gửi lên; cột cuối là “đưa vào gì, ra gì”:</p>
<table><thead><tr><th>Cú pháp</th><th>Nghĩa</th><th>Vào → ra</th></tr></thead><tbody>
<tr><td><code>variables.images</code></td><td>Gọi lại một giá trị đã đặt tên ở <code>spec.variables</code></td><td>khai <code>images</code> → <code>variables.images</code></td></tr>
<tr><td><code>has(x)</code></td><td>Trường này có trong đối tượng không</td><td>Pod không có init container: <code>has(object.spec.initContainers)</code> → <code>false</code></td></tr>
<tr><td><code>a ? b : c</code></td><td>Nếu a đúng thì lấy b, không thì lấy c</td><td><code>false ? ['busybox'] : []</code> → <code>[]</code></td></tr>
<tr><td><code>+</code></td><td>Nối hai danh sách hoặc hai chuỗi</td><td><code>['a'] + ['b']</code> → <code>['a', 'b']</code>; <code>'image: ' + 'nginx'</code> → <code>'image: nginx'</code></td></tr>
<tr><td><code>list.map(c, c.image)</code></td><td>Biến từng phần tử thành thứ khác; <code>c</code> là tên tạm của phần tử</td><td><code>[{name:'web', image:'nginx:1.27'}]</code> → <code>['nginx:1.27']</code></td></tr>
<tr><td><code>list.filter(i, …)</code></td><td>Giữ lại phần tử làm điều kiện đúng; <code>i</code> là tên tạm</td><td><code>['a:1', 'b:2'].filter(i, i.startsWith('a'))</code> → <code>['a:1']</code></td></tr>
<tr><td><code>s.startsWith('p')</code></td><td>Chuỗi có bắt đầu bằng tiền tố không</td><td><code>'registry.k8s.io/pause:3.5'.startsWith('registry.k8s.io/')</code> → <code>true</code></td></tr>
<tr><td><code>!</code>, <code>||</code></td><td><code>!</code> là “không”, <code>||</code> là “hoặc”</td><td><code>!(false || false)</code> → <code>true</code></td></tr>
<tr><td><code>s.matches('re')</code></td><td>Chuỗi có chứa đoạn khớp biểu thức chính quy không</td><td><code>'nginx:1.27'.matches('@sha256:[a-f0-9]{64}$')</code> → <code>false</code></td></tr>
<tr><td><code>@sha256:[a-f0-9]{64}$</code></td><td>Mẫu: chữ <code>@sha256:</code>, rồi đúng 64 ký tự thuộc <code>a–f</code> hoặc <code>0–9</code>, rồi hết chuỗi (<code>$</code>)</td><td><code>pause@sha256:</code> + 64 ký tự hex → khớp; + 63 ký tự hex → không khớp</td></tr>
<tr><td><code>size(list) == 0</code></td><td>Đếm phần tử; <code>== 0</code> nghĩa là “không có cái nào”</td><td><code>size([])</code> → <code>0</code>; <code>size(['nginx:1.27'])</code> → <code>1</code></td></tr>
<tr><td><code>list[0]</code></td><td>Phần tử đầu tiên (đếm từ 0)</td><td><code>['nginx:1.27', 'redis:7'][0]</code> → <code>'nginx:1.27'</code></td></tr>
</tbody></table>
<p>Ghép lại với một Pod chỉ có một container <code>nginx:1.27</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">images</span><span class="lz-t">Gom ảnh</span><span class="lz-d"><code>["nginx:1.27"] + [] + []</code> → <code>["nginx:1.27"]</code></span></div>
<div class="lz-step"><span class="lz-k">foreign</span><span class="lz-t">Lọc kho lạ</span><span class="lz-d">Không bắt đầu bằng tiền tố nào được phép, nên còn lại <code>["nginx:1.27"]</code>.</span></div>
<div class="lz-step"><span class="lz-k">unpinned</span><span class="lz-t">Lọc thiếu digest</span><span class="lz-d">Không khớp mẫu, nên còn lại <code>["nginx:1.27"]</code>.</span></div>
<div class="lz-step"><span class="lz-k">validations</span><span class="lz-t">Xét</span><span class="lz-d"><code>size(...) == 0</code> ra <code>false</code> ở cả hai luật: Pod bị từ chối.</span></div>
</div>
<p>Đọc từ trên xuống:</p>
<ul>
<li><code>matchConstraints</code>: xét lúc tạo và sửa Pod. Có cả <code>pods/ephemeralcontainers</code> vì container gỡ lỗi tạm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">bài 9.3</a>) được thêm qua đường đó. Xét cả <code>UPDATE</code> vì ảnh của Pod đang chạy sửa được. Hệ quả: một yêu cầu sửa Pod cũ vi phạm cũng bị xét.</li>
<li><code>variables.images</code>: gom ảnh của <em>cả ba</em> loại container. <code>has(…)</code> hỏi trường đó có tồn tại không.</li>
<li><code>validations</code>: biểu thức phải ra <code>true</code>. Sai thì trả <code>messageExpression</code> cho người gõ lệnh.</li>
<li><code>failurePolicy: Fail</code>: chính sách bị lỗi khi tính (hoặc cấu hình sai) thì từ chối, không lờ đi.</li>
<li><code>validationActions: [Deny]</code>: từ chối. Hai giá trị khác là <code>Warn</code> (cảnh báo) và <code>Audit</code> (ghi sổ kiểm toán). <code>Deny</code> không đi chung với <code>Warn</code>.</li>
</ul>
<p>Namespace tự chọn tham gia bằng nhãn, nên <code>kube-system</code> không bị ảnh hưởng:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-4
  labels:
    labflow.dev/image-policy: enforce</code></pre>
<p>Mặt trái của việc chọn bằng nhãn: namespace không có nhãn thì không bị kiểm, và ai sửa được nhãn namespace thì tắt được cửa. Hãy giới hạn quyền đó bằng RBAC.</p>
<p>Năm Pod để thử. Chỉ cái cuối đáng được nhận:</p>
<pre><code class="language-yaml"># Digest kiểu "abab..." là giả, ở đây chỉ cần đúng dạng.
apiVersion: v1
kind: Pod
metadata: { name: tag-only, namespace: bai-8-4 }
spec:
  containers:
    - { name: api, image: "ghcr.io/your-name/labflow-api:1.0" }
---
apiVersion: v1
kind: Pod
metadata: { name: other-registry, namespace: bai-8-4 }
spec:
  containers:
    - { name: web, image: "nginx:1.27" }
---
apiVersion: v1
kind: Pod
metadata: { name: look-alike, namespace: bai-8-4 }
spec:
  containers:
    - { name: api, image: "ghcr.io/your-name-evil/labflow-api@sha256:abababababababababababababababababababababababababababababababab" }
---
apiVersion: v1
kind: Pod
metadata: { name: bad-init, namespace: bai-8-4 }
spec:
  initContainers:
    - { name: setup, image: "busybox:1.36" }
  containers:
    - { name: api, image: "ghcr.io/your-name/labflow-api@sha256:abababababababababababababababababababababababababababababababab" }
---
apiVersion: v1
kind: Pod
metadata: { name: good-pod, namespace: bai-8-4 }
spec:
  containers:
    - { name: pause, image: "registry.k8s.io/pause:3.5@sha256:1ff6c18fbef2045af6b9c16bf034cc421a29027b800e4f9b68ae9b1cb3e9ae07" }</code></pre>
<p>Chương trình 04 đọc chính ba tệp này. Nó là bộ dịch tí hon cho đúng phần CEL dùng ở đây, không phải bộ máy CEL của Kubernetes:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
namespace bai-8-4: binding CÓ chọn, hành động [Deny]

tag-only        TỪ CHỐI
    - image not pinned by digest: ghcr.io/your-name/labflow-api:1.0
other-registry  TỪ CHỐI
    - image from a registry that is not allowed: nginx:1.27
    - image not pinned by digest: nginx:1.27
look-alike      TỪ CHỐI
    - image from a registry that is not allowed: ghcr.io/your-name-evil/labflow-api@sha256:abababababababababababababababababababababababababababababababab
bad-init        TỪ CHỐI
    - image from a registry that is not allowed: busybox:1.36
    - image not pinned by digest: busybox:1.36
good-pod        nhận</div>
<p>Chỉ cần sai một chút là có lỗ. Chương trình 05 sửa chính sách trong bộ nhớ theo hai cách:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
bản đúng                         lọt: good-pod
quên dấu / sau your-name         lọt: look-alike, good-pod
chỉ soi containers, quên init    lọt: bad-init, good-pod</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so tiền tố mà thiếu dấu <code>/</code>.</strong> <code>startsWith('ghcr.io/your-name')</code> cũng đúng với <code>ghcr.io/your-name-evil/…</code>, một tài khoản kẻ xấu có thể tự đăng ký. Luôn kết thúc tiền tố bằng <code>/</code>. Lỗi thứ hai là quên <code>initContainers</code>: init container chạy trước app và có thể đọc đúng những Secret app đọc được nếu được gắn.</p></div>
<p>Chính sách này chỉ khớp Pod. Cũng như Pod Security ở bài 8.3: Deployment vẫn được tạo, còn Pod do ReplicaSet xin tạo thì bị từ chối. Lý do nằm ở sự kiện của ReplicaSet.</p>
<h4>Bật Deny không dọn những gì đang chạy</h4>
<p>Admission chỉ xét <strong>lúc có yêu cầu tạo hoặc sửa</strong>. Bật <code>Deny</code> xong, Pod vi phạm đang chạy <em>vẫn chạy tiếp</em>, không bị đuổi; container của nó crash rồi được kubelet khởi động lại tại chỗ thì vẫn chạy được, vì việc đó không đi qua cửa nhận (không bị kiểm, không bị chặn). Pod đó chỉ bị chặn khi phải <strong>tạo lại</strong>: drain node (rút hết Pod để bảo trì), Pod bị xoá, tăng số bản sao, hay rollout. Chuyện đó có thể xảy ra nhiều ngày sau, đúng lúc không ai còn nhớ vừa bật chính sách, và thành sự cố: Pod cũ mất mà Pod thay thế không được tạo.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thứ Hai: bật Deny</span><span class="lz-d">Mọi Pod cũ vẫn Running. Trông như không có gì xảy ra.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thứ Năm: drain một node</span><span class="lz-d">Pod trên node đó bị đuổi, ReplicaSet xin tạo Pod mới.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cửa nhận từ chối</span><span class="lz-d">Ảnh không đạt luật. Số bản sao tụt, dịch vụ có thể sập.</span></div>
</div>
<p>Vì vậy trước khi bật <code>Deny</code>, rà ảnh đang chạy:</p>
<pre><code class="language-bash">kubectl get pods -A -o jsonpath='{..image}' | tr ' ' '&#92;n' | sort -u</code></pre>
<p>Danh sách này chưa phải tất cả. Nó chỉ thấy Pod <em>đang tồn tại</em> lúc bạn gõ: container ephemeral hay init chỉ hiện nếu Pod có; CronJob chưa tới giờ, Deployment đang ở 0 bản sao và bản cũ dùng để quay lui đều không có mặt. Hãy đọc thêm manifest trong Git.</p>
<p>Sau đó chạy <code>[Warn, Audit]</code> một thời gian. Nhớ rằng <code>Warn</code> <strong>không hiện gì</strong> cho Pod đã chạy sẵn nếu không có yêu cầu tạo hoặc sửa nó. Cảnh báo chỉ trả cho bên gửi yêu cầu: Pod do ReplicaSet tạo thì bên đó là controller, không phải bạn. <code>Audit</code> chỉ có ích khi API server đã bật ghi sổ kiểm toán. Im lặng không có nghĩa là sạch.</p>

<h3>8. Kiểm chữ ký lúc nhận</h3>
<p>CEL ở trên chỉ đọc được đối tượng gửi lên. Nó không vào registry tải chữ ký về được. Kiểm chữ ký cần một <strong>admission webhook</strong> (dịch vụ ngoài mà API server gọi tới để hỏi “cho qua không?”). Hai lựa chọn phổ biến: <strong>Kyverno</strong> và <strong>policy-controller</strong> của Sigstore. Bạn phải cài chúng vào cụm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">API server nhận Pod</span><span class="lz-d">Gọi webhook, chờ tối đa timeoutSeconds.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Webhook hỏi registry</span><span class="lz-d">Tìm chữ ký của đúng ảnh đó.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kiểm bằng khoá công khai</span><span class="lz-d">Hoặc kiểm danh tính, với keyless.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Trả lời</span><span class="lz-d">Được: ghi etcd. Không: lỗi trả về người gửi.</span></div>
</div>
<p>Dạng chính sách hiện hành của Kyverno là <code>ImageValidatingPolicy</code>. Hướng dẫn chuyển đổi của Kyverno (đọc 12/2026) ghi: <code>ClusterPolicy</code> kiểu cũ bị coi là lỗi thời từ v1.19 và sẽ bị gỡ ở v1.20. Nhiều bài blog vẫn dùng kiểu cũ. Mẫu viết theo tài liệu chính thức, <em>chưa chạy thử</em>:</p>
<pre><code class="language-yaml">apiVersion: policies.kyverno.io/v1
kind: ImageValidatingPolicy
metadata:
  name: bai-8-4-chu-ky
spec:
  failurePolicy: Fail
  webhookConfiguration:
    timeoutSeconds: 15
  evaluation:
    background:
      enabled: false
  validationActions: [Deny]
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods"]
  matchImageReferences:
    - glob: "ghcr.io/your-name/*"
  attestors:
    - name: cosign
      cosign:
        key:
          data: |
            -----BEGIN PUBLIC KEY-----
            PASTE-THE-CONTENT-OF-YOUR-cosign.pub-HERE
            -----END PUBLIC KEY-----
  validations:
    - expression: &gt;-
        images.containers.map(image, verifyImageSignatures(image, [attestors.cosign])).all(e, e &gt; 0)
      message: "image signature verification failed"</code></pre>
<p>Mẫu này có ba giới hạn bạn phải biết: bạn phải dán khoá công khai thật vào; nó chỉ nói về ảnh khớp <code>ghcr.io/your-name/*</code>, nên vẫn cần chính sách ở mục 7 để chặn kho khác; và biểu thức chỉ kiểm <code>images.containers</code>. Trước khi tin nó, đọc tài liệu để phủ cả init và ephemeral container, rồi <em>thử gửi một ảnh không ký</em>.</p>
<p><strong>Nếu webhook chết thì sao?</strong> <code>failurePolicy</code> quyết định. Trong mẫu trên nó là dòng <code>failurePolicy: Fail</code> nằm ngay dưới <code>spec</code> của <code>ImageValidatingPolicy</code>. Đừng lẫn với <code>failurePolicy</code> của ValidatingAdmissionPolicy ở mục 7: cùng tên nhưng là trường của một đối tượng khác. Ở mục 7 nó lo chuyện biểu thức CEL tính bị lỗi ngay trong API server; ở đây nó lo chuyện API server không nhận được câu trả lời từ webhook. Đặt cái này không đổi cái kia. Chương trình 06 tính bốn tình huống (con số thời gian là giả định):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/
timeoutSeconds đọc từ kyverno-chu-ky.yaml: 15

ảnh có chữ ký, trả lời sau 1 giây
  failurePolicy Fail   → nhận (webhook nói được)
  failurePolicy Ignore → nhận (webhook nói được)
ảnh không chữ ký, trả lời sau 1 giây
  failurePolicy Fail   → TỪ CHỐI (webhook nói không)
  failurePolicy Ignore → TỪ CHỐI (webhook nói không)
registry chậm, trả lời sau 20 giây
  failurePolicy Fail   → TỪ CHỐI (gọi webhook không được)
  failurePolicy Ignore → NHẬN mà KHÔNG kiểm gì
webhook chết, không trả lời
  failurePolicy Fail   → TỪ CHỐI (gọi webhook không được)
  failurePolicy Ignore → NHẬN mà KHÔNG kiểm gì</div>
<p><code>Fail</code> (mặc định của admission webhook) an toàn nhưng webhook sập thì không tạo được Pod mới. <code>Ignore</code> thì đẩy được tiếp, nhưng cửa mở toang đúng lúc đang có sự cố. Thời gian chờ mặc định của webhook là 10 giây, cho phép đặt 1 đến 30. Với cửa bảo mật: chọn <code>Fail</code>, chạy webhook nhiều bản sao, không áp nó lên namespace của chính nó, và có sẵn quy trình gỡ chính sách khi khẩn cấp.</p>

<h3>9. Tự tay trên cụm kind</h3>
<p>Phần này chỉ dùng thứ có sẵn trong cụm (cần cụm bản 1.30 trở lên). Pod tốt dùng ảnh <code>pause</code> với digest lấy từ ví dụ trên trang tài liệu về ảnh.</p>
<pre><code class="language-bash">kubectl version
kubectl apply -f chay/k8s-8-4-chuoi-cung-ung/ns.yaml
kubectl apply -f chay/k8s-8-4-chuoi-cung-ung/chinh-sach.yaml

kubectl run xau --image=nginx:1.27 -n bai-8-4
kubectl run chi-co-tag --image=registry.k8s.io/pause:3.5 -n bai-8-4
kubectl run tot --image=registry.k8s.io/pause:3.5@sha256:1ff6c18fbef2045af6b9c16bf034cc421a29027b800e4f9b68ae9b1cb3e9ae07 -n bai-8-4

kubectl create deployment web --image=nginx:1.27 -n bai-8-4
kubectl get deployment,pods -n bai-8-4
kubectl describe replicaset -n bai-8-4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>xau</code> bị từ chối, thông báo lỗi nhắc tên chính sách và kho không được phép; <code>chi-co-tag</code> bị từ chối vì chưa ghim digest; <code>tot</code> được tạo và chuyển sang Running; Deployment <code>web</code> được tạo nhưng không có Pod nào của nó, và sự kiện của ReplicaSet nêu lý do từ chối. Nếu <code>xau</code> lại được nhận, đợi vài giây cho chính sách có hiệu lực, xoá Pod đó rồi thử lại. <strong>Đạt khi:</strong> chỉ <code>tot</code> nằm trong danh sách Pod.</p></div>
<p>Dọn dẹp. Chính sách và binding là đối tượng cấp cụm, nên xoá cả hai tệp:</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-8-4-chuoi-cung-ung/chinh-sach.yaml
kubectl delete -f chay/k8s-8-4-chuoi-cung-ung/ns.yaml</code></pre>
<p><strong>Muốn thử chữ ký</strong> (chưa chạy trong bài): đẩy một ảnh thử của bạn lên registry, ký bằng cặp khoá tự giữ như mục 6, cài Kyverno theo trang cài đặt chính thức, rồi áp <code>kyverno-chu-ky.yaml</code> đã dán khoá công khai.</p>
<div class="callout warn"><p><strong>Chỉ thử trên cụm kind.</strong> Mẫu này không có <code>namespaceSelector</code>, nên nó áp cho Pod khớp ở <em>mọi</em> namespace, không riêng <code>bai-8-4</code>. Kiểm <code>kubectl config current-context</code> trước khi áp.</p></div>
<p><strong>Quyền đọc registry.</strong> Gói mới đẩy lên GHCR mặc định ở chế độ riêng tư, nên Kyverno không đọc được chữ ký nếu chưa được cấp quyền. Dễ nhất là để <em>ảnh thử</em> ở chế độ công khai (ảnh không chứa gì bí mật; GitHub không cho chuyển gói công khai về riêng tư). Nếu giữ riêng tư, tạo Secret trong namespace của Kyverno bằng một token chỉ có quyền đọc gói:</p>
<pre><code class="language-bash">kubectl create secret docker-registry ghcr-read -n kyverno --docker-server=ghcr.io --docker-username=your-name --docker-password=&lt;token&gt;</code></pre>
<p>rồi thêm vào <code>spec</code> của chính sách:</p>
<pre><code class="language-yaml">spec:
  credentials:
    secrets:
      - ghcr-read</code></pre>
<p>Secret này chỉ cho Kyverno. Node muốn kéo ảnh riêng tư còn cần <code>imagePullSecrets</code> trong Pod.</p>
<p>Đạt khi ảnh đã ký chạy được và một ảnh chưa ký cùng kho bị từ chối. Thử xong, gỡ chính sách chữ ký (các lệnh dọn ở trên không xoá nó):</p>
<pre><code class="language-bash">kubectl delete -f chay/k8s-8-4-chuoi-cung-ung/kyverno-chu-ky.yaml</code></pre>

<h3>10. Chạy thử từng bước trên máy bạn</h3>
<pre><code class="language-bash">npm install js-yaml@4
node chay/k8s-8-4-chuoi-cung-ung/01-sinh.mjs
node chay/k8s-8-4-chuoi-cung-ung/02-quet.mjs
node chay/k8s-8-4-chuoi-cung-ung/03-chu-ky.mjs
node chay/k8s-8-4-chuoi-cung-ung/04-cua-nhan.mjs
node chay/k8s-8-4-chuoi-cung-ung/05-bay.mjs
node chay/k8s-8-4-chuoi-cung-ung/06-webhook.mjs</code></pre>
<p>Chương trình 03 tạo khoá mới mỗi lần trong <code>tmp/</code> rồi xoá, nên không để lại khoá nào.</p>

<h3>11. Khi bị từ chối hoặc không kéo được ảnh</h3>
<table><thead><tr><th>Bạn thấy</th><th>Thường là</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>Lệnh tạo Pod trả lỗi nhắc tên chính sách</td><td>Cửa nhận từ chối</td><td>Đọc thông báo, sửa ảnh. Đừng gỡ chính sách.</td></tr>
<tr><td>Deployment có đó, không có Pod</td><td>Pod bị từ chối lúc ReplicaSet tạo</td><td><code>kubectl describe replicaset</code></td></tr>
<tr><td><code>ImagePullBackOff</code></td><td>Đã qua cửa nhưng node không kéo được: sai digest, thiếu quyền registry, ảnh đã bị dọn</td><td><code>kubectl describe pod</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>)</td></tr>
<tr><td>Lỗi gọi webhook, mọi Pod mới đều hỏng</td><td>Webhook kiểm chữ ký sập hoặc quá chậm</td><td>Khôi phục webhook theo runbook (sổ tay xử lý sự cố)</td></tr>
</tbody></table>
<p>Chính sách registry cũng phải tính việc <strong>quay lui</strong>: nếu dọn registry xoá mất digest cũ, hoặc ảnh cũ chưa từng được ký, bạn không lùi được đúng lúc cần.</p>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">API server</div><div class="lz-nsub">Tính CEL của ValidatingAdmissionPolicy ngay bên trong; gọi webhook kiểm chữ ký.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Lưu chính sách, binding, và chỉ những Pod đã được nhận.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">controller manager</div><div class="lz-nsub">ReplicaSet xin tạo Pod, và yêu cầu đó cũng qua cửa nhận.</div></div></div>
<div class="lz-node"><span class="lz-badge">K</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + container runtime</div><div class="lz-nsub">Kéo ảnh theo đúng digest. Không tự kiểm chữ ký trong các thiết lập của bài này.</div></div></div>
</div>

<h3>cuongthai.com: một VPS thì làm thế nào, khi nào mới cần cái này</h3>
<p>cuongthai.com build ảnh ở máy nhà, đẩy lên registry, VPS kéo về và tráo container bằng Docker Compose. Không có cửa admission nào. Việc đáng làm (nếu script chưa có), theo thứ tự: thêm bước quét vào script deploy trước khi đẩy; cho Compose dùng <code>image: tên@sha256:…</code> đúng ảnh vừa đẩy; giữ khoá registry trên VPS ở quyền chỉ kéo.</p>
<div class="note-ct">Hai chuyện thật. Ngày 23/09/2026, script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy; cách sửa là chốt SHA ngay từ đầu. Ghim digest là cùng một ý cho ảnh: chốt đúng thứ đã kiểm. Còn ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile làm API trả 502 khoảng bảy phút: chữ ký <strong>không</strong> chặn được vụ này, vì chính chủ dựng và sẽ ký nó (trường hợp 4 ở mục 6). Thứ chặn được là chạy thử ảnh trước khi đẩy.</div>
<p>Ký ảnh và admission đáng công khi nhiều người, nhiều đội cùng đưa Pod lên một cụm, khi người đẩy ảnh không phải người vận hành, hoặc khi khách hàng yêu cầu kiểm toán. Một người tự build, tự deploy một VPS thì quét và ghim digest đã được phần lớn giá trị.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chỉ CI được đẩy vào registry production; người không đẩy tay.</li>
<li>CI quét, tạo SBOM, ký theo digest, rồi sửa digest trong kho GitOps qua pull request.</li>
<li>Ảnh đang chạy được quét lại theo lịch; mỗi lỗ hổng chặn có người nhận và hạn xử lý.</li>
<li>Danh sách chấp nhận rủi ro nằm trong Git, có lý do, có hạn, có người duyệt.</li>
<li>Trước khi bật luật, rà ảnh đang chạy và manifest trong Git. Chính sách mới chạy <code>[Warn, Audit]</code> trước; sửa xong mọi chỗ vi phạm (không chỉ chờ hết cảnh báo) mới chuyển sang <code>Deny</code>.</li>
<li>Có runbook cho lúc webhook sập; ai được gỡ chính sách bị giới hạn bằng RBAC.</li>
</ul>
<p>Học kỹ hơn: sẽ học kỹ ở <a href="/courses/devsecops">DevSecOps</a> (ký, SBOM, kiểm khi deploy) và <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> (Trivy, cosign, Kyverno).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Tag khác digest thế nào, production nên dùng gì?”</strong> Mẫu: tag là tên trỏ được sang ảnh khác, digest là mã băm của nội dung; production ghim digest để biết chính xác đang chạy gì. <em>Đào sâu:</em> vì sao <code>IfNotPresent</code> với tag bị ghi đè gây lỗi khó hiểu? Node cũ giữ bản cũ, node mới kéo bản mới. <em>Lỗi hay gặp:</em> “tôi dùng tag số phiên bản nên không bao giờ đổi”.</p>
<p><strong>1–2 năm — “Máy quét báo CRITICAL chưa có bản vá, bạn làm gì?”</strong> Mẫu: xác nhận gói có thật sự được dùng, đánh giá khả năng khai thác, giảm rủi ro bằng quyền và mạng, ghi chấp nhận có hạn, theo dõi bản vá. <em>Đào sâu:</em> vì sao phải có hạn? Để quyết định cũ được xem lại. <em>Lỗi hay gặp:</em> “tắt cổng quét cho kịp phát hành”.</p>
<p><strong>1–2 năm — “Làm sao chỉ cho ảnh của công ty chạy trên cụm?”</strong> Mẫu: admission, ví dụ ValidatingAdmissionPolicy kiểm tiền tố registry và digest cho cả ba loại container. <em>Đào sâu:</em> vì sao RBAC không làm được? RBAC không xét nội dung manifest. <em>Lỗi hay gặp:</em> chỉ kiểm trong CI.</p>
<p><strong>3+ năm — “Ảnh đã ký thì còn rủi ro gì?”</strong> Mẫu: máy build hoặc khoá bị chiếm, phụ thuộc độc đã nằm trong ảnh, chính sách không phủ hết loại container hay namespace, webhook đặt <code>Ignore</code>. <em>Đào sâu:</em> keyless thì kiểm gì? Danh tính người ký và nơi cấp, chứ không chỉ “có chữ ký”. <em>Lỗi hay gặp:</em> coi chữ ký là chứng nhận an toàn.</p>

<h3>Mã đầy đủ</h3>
<p><strong><code>lib.mjs</code></strong> — đọc YAML và dịch phần CEL nhỏ. Giữ đúng: <code>all</code>, <code>filter</code>, <code>map</code>, <code>has</code>, <code>size</code>, <code>startsWith</code>, <code>matches</code>, nối bằng <code>+</code>; gặp hàm khác thì báo lỗi. Bỏ qua: kiểm kiểu, giới hạn chi phí, khác biệt giữa RE2 và biểu thức chính quy của JavaScript.</p>
<pre><code class="language-javascript">// Hàm dùng chung: đọc YAML của bài và tính phần CEL nhỏ mà bài dùng.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const HERE = fileURLToPath(new URL('.', import.meta.url));
export const load = (file, dir = HERE) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(dir, file), 'utf8')).filter(Boolean);

// Tách "a + b + c" tại các dấu cộng nằm ngoài ngoặc và nháy.
const splitPlus = (text) =&gt; {
  const parts = [''];
  let depth = 0;
  let quoted = false;
  for (const ch of text) {
    if (ch === "'") quoted = !quoted;
    if (!quoted &amp;&amp; '([{'.includes(ch)) depth++;
    if (!quoted &amp;&amp; ')]}'.includes(ch)) depth--;
    if (ch === '+' &amp;&amp; depth === 0 &amp;&amp; !quoted) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts;
};

const ALLOWED = ['every', 'filter', 'map', 'startsWith', 'match'];
const toJs = (cel) =&gt; {
  const js = cel
    .replace(/&#92;.all&#92;((&#92;w+),/g, '.every(($1) =&gt;')
    .replace(/&#92;.(filter|map)&#92;((&#92;w+),/g, '.$1(($2) =&gt;')
    .replace(/has&#92;(([&#92;w.]+)&#92;)/g, '($1 !== undefined)')
    .replace(/size&#92;(([&#92;w.]+)&#92;)/g, '$1.length')
    .replace(/&#92;.matches&#92;(/g, '.match(');
  // Gặp thứ bộ dịch tí hon này không biết thì từ chối.
  for (const [, name] of js.replace(/'[^']*'/g, "''").matchAll(/(&#92;w+)&#92;(/g)) {
    if (!ALLOWED.includes(name)) throw new Error(&#96;CEL function not supported by the simulation: &#36;{name}&#96;);
  }
  return js;
};

const evaluate = (cel, object, variables) =&gt; {
  const values = splitPlus(cel).map((part) =&gt; new Function('object', 'variables', &#96;return (&#36;{toJs(part)});&#96;)(object, variables));
  if (values.length === 1) return values[0];
  return Array.isArray(values[0]) ? values.flat() : values.join('');
};

// Trả về danh sách lý do từ chối; danh sách rỗng nghĩa là "được nhận".
export const judge = (policy, pod) =&gt; {
  const variables = {};
  for (const v of policy.spec.variables ?? []) variables[v.name] = evaluate(v.expression, pod, variables);
  return policy.spec.validations
    .filter((rule) =&gt; !evaluate(rule.expression, pod, variables))
    .map((rule) =&gt; (rule.messageExpression ? evaluate(rule.messageExpression, pod, variables) : rule.message ?? rule.expression));
};

export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/';</code></pre>
<p><strong><code>01-sinh.mjs</code></strong></p>
<pre><code class="language-javascript">// 01 — kubectl thật (chỉ client) và kiểm cú pháp mọi tệp YAML của bài.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { HERE, load } from './lib.mjs';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (args) =&gt; execFileSync('kubectl', args, { env, encoding: 'utf8' });

console.log('$ kubectl create deployment labflow-api --image=ghcr.io/your-name/labflow-api:1.0 --dry-run=client -o yaml');
process.stdout.write(kubectl(['create', 'deployment', 'labflow-api', '--image=ghcr.io/your-name/labflow-api:1.0', '--dry-run=client', '-o', 'yaml']));

for (const file of fs.readdirSync(HERE).filter((f) =&gt; f.endsWith('.yaml')).sort()) {
  console.log(&#96;&#36;{file}: &#36;{load(file).map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name}&#96;).join(' ')}&#96;);
}</code></pre>
<p><strong><code>02-quet.mjs</code></strong> — không tải ảnh, không có cơ sở dữ liệu thật, so phiên bản theo cách đơn giản.</p>
<pre><code class="language-javascript">// 02 — cổng quét làm gì: thành phần x danh sách lỗ hổng x luật của nhóm.
// Cách dùng: node 02-quet.mjs [thư-mục-bản-sao]
import fs from 'node:fs';
import path from 'node:path';
import { HERE } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
const read = (file) =&gt; fs.readFileSync(path.resolve(dir, file), 'utf8');
const { components } = JSON.parse(read('thanh-phan.json'));
const database = JSON.parse(read('co-so-lo-hong.json'));
const ignored = new Map(read('bo-qua.trivyignore').split('&#92;n')
  .filter((line) =&gt; line.trim() &amp;&amp; !line.startsWith('#'))
  .map((line) =&gt; { const [id, exp] = line.trim().split(/&#92;s+exp:/); return [id, exp ?? '9999-12-31']; }));

const older = (a, b) =&gt; a.localeCompare(b, undefined, { numeric: true }) &lt; 0;

const scan = (today) =&gt; {
  console.log(&#96;&#92;nquét ngày &#36;{today} (cùng một ảnh, không dựng lại)&#96;);
  let blocking = 0;
  // Máy quét chỉ biết những mục đã công bố tính tới ngày đó.
  for (const v of database.filter((entry) =&gt; entry.published &lt;= today)) {
    const found = components.find((c) =&gt; c.name === v.pkg &amp;&amp; (v.fixed === null || older(c.version, v.fixed)));
    if (!found) continue;
    let verdict = 'CHẶN';
    if (!['HIGH', 'CRITICAL'].includes(v.severity)) verdict = 'bỏ qua: mức thấp';
    else if (v.fixed === null) verdict = 'bỏ qua: chưa có bản vá (ignore-unfixed)';
    else if (ignored.get(v.id) &gt;= today) verdict = &#96;bỏ qua: đã chấp nhận tới &#36;{ignored.get(v.id)}&#96;;
    if (verdict === 'CHẶN') blocking++;
    console.log(&#96;  &#36;{v.id} &#36;{v.severity.padEnd(8)} &#36;{found.name} &#36;{found.version} → &#36;{verdict}&#96;);
  }
  // Chỉ cần một lần quét bị chặn là cả chương trình thoát với mã 1.
  if (blocking) process.exitCode = 1;
  console.log(&#96;  kết quả: &#36;{blocking ? &#96;HỎNG (&#36;{blocking} lỗ hổng chặn, mã thoát 1)&#96; : 'ĐẠT (mã thoát 0)'}&#96;);
};

console.log('MÔ PHỎNG (không phải Kubernetes thật, không phải Trivy) — dữ liệu GIẢ; ý tưởng lọc theo trivy.dev/latest/docs/configuration/filtering/');
scan('2026-12-01');
scan('2026-12-20');</code></pre>
<p><strong><code>03-chu-ky.mjs</code></strong></p>
<pre><code class="language-javascript">// 03 — nguyên lý của việc ký ảnh, bằng openssl thật. Đây KHÔNG phải định dạng cosign.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const dir = 'tmp/bai-8-4-ky';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const openssl = (args) =&gt; execFileSync('openssl', args, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });

const keyPair = (who) =&gt; {
  openssl(['genpkey', '-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-256', '-out', &#96;&#36;{who}.key&#96;]);
  openssl(['pkey', '-in', &#96;&#36;{who}.key&#96;, '-pubout', '-out', &#96;&#36;{who}.pub&#96;]);
};
// "Ảnh" ở đây chỉ là một chuỗi; digest của nó là SHA-256 thật.
const digestOf = (content, name) =&gt; {
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{name}.digest&#96;, 'sha256:' + createHash('sha256').update(content).digest('hex'));
};
const sign = (who, name, sig) =&gt; openssl(['dgst', '-sha256', '-sign', &#96;&#36;{who}.key&#96;, '-out', sig, &#96;&#36;{name}.digest&#96;]);
const verify = (title, pub, name, sig) =&gt; {
  const run = spawnSync('openssl', ['dgst', '-sha256', '-verify', &#96;&#36;{pub}.pub&#96;, '-signature', sig, &#96;&#36;{name}.digest&#96;], { cwd: dir });
  console.log(&#96;&#36;{title.padEnd(52)} &#36;{run.status === 0 ? 'chữ ký HỢP LỆ' : 'chữ ký SAI'} (mã thoát &#36;{run.status})&#96;);
};

try {
  keyPair('nhom');
  keyPair('ke-xau');
  digestOf('labflow-api build A', 'a');
  digestOf('labflow-api build A + backdoor', 'b');
  digestOf('labflow-api build C, built by the team, crashes on start', 'c');
  sign('nhom', 'a', 'a.sig');
  sign('ke-xau', 'b', 'b.sig');
  sign('nhom', 'c', 'c.sig');

  verify('1. ảnh A, chữ ký của nhóm', 'nhom', 'a', 'a.sig');
  verify('2. ảnh B (bị chèn mã), dùng lại chữ ký của A', 'nhom', 'b', 'a.sig');
  verify('3. ảnh B, kẻ xấu tự ký bằng khoá của hắn', 'nhom', 'b', 'b.sig');
  verify('4. ảnh C hỏng, do chính nhóm dựng và ký', 'nhom', 'c', 'c.sig');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p><strong><code>04-cua-nhan.mjs</code></strong> — chỉ xét các tệp trong thư mục, không mô phỏng API server.</p>
<pre><code class="language-javascript">// 04 — đưa năm Pod trong pods.yaml qua chính sách của chinh-sach.yaml.
// Cách dùng: node 04-cua-nhan.mjs [thư-mục-bản-sao]
import { HEADER, HERE, judge, load } from './lib.mjs';

const dir = process.argv[2] ?? HERE;
const [policy, binding] = load('chinh-sach.yaml', dir);
const [namespace] = load('ns.yaml', dir);
const wanted = Object.entries(binding.spec.matchResources.namespaceSelector.matchLabels);
const selected = wanted.every(([key, value]) =&gt; namespace.metadata.labels?.[key] === value);

console.log(HEADER);
console.log(&#96;namespace &#36;{namespace.metadata.name}: binding &#36;{selected ? 'CÓ' : 'KHÔNG'} chọn, hành động [&#36;{binding.spec.validationActions}]&#92;n&#96;);
for (const pod of load('pods.yaml', dir)) {
  const reasons = selected ? judge(policy, pod) : [];
  const denied = reasons.length &amp;&amp; binding.spec.validationActions.includes('Deny');
  console.log(&#96;&#36;{pod.metadata.name.padEnd(15)} &#36;{denied ? 'TỪ CHỐI' : reasons.length ? 'nhận, kèm cảnh báo/ghi sổ' : 'nhận'}&#96;);
  for (const reason of reasons) console.log(&#96;    - &#36;{reason}&#96;);
}</code></pre>
<p><strong><code>05-bay.mjs</code></strong></p>
<pre><code class="language-javascript">// 05 — hai lỗi "nhỏ" trong chính sách, và Pod nào lọt qua.
import { HEADER, judge, load } from './lib.mjs';

const pods = load('pods.yaml');
const through = (policy) =&gt; pods.filter((pod) =&gt; judge(policy, pod).length === 0).map((pod) =&gt; pod.metadata.name).join(', ');
const variant = (edit) =&gt; {
  const [policy] = load('chinh-sach.yaml');
  const byName = Object.fromEntries(policy.spec.variables.map((v) =&gt; [v.name, v]));
  edit(byName);
  return policy;
};

console.log(HEADER);
console.log(&#96;bản đúng                         lọt: &#36;{through(variant(() =&gt; {}))}&#96;);
console.log(&#96;quên dấu / sau your-name         lọt: &#36;{through(variant(({ foreign }) =&gt; {
  foreign.expression = foreign.expression.replace('ghcr.io/your-name/', 'ghcr.io/your-name');
}))}&#96;);
console.log(&#96;chỉ soi containers, quên init    lọt: &#36;{through(variant(({ images }) =&gt; {
  images.expression = 'object.spec.containers.map(c, c.image)';
}))}&#96;);</code></pre>
<p><strong><code>06-webhook.mjs</code></strong> — không mô phỏng mạng, nhiều webhook hay việc gọi lại.</p>
<pre><code class="language-javascript">// 06 — việc kiểm chữ ký là một webhook. Nó chậm hoặc sập thì sao?
import { load } from './lib.mjs';

const [kyverno] = load('kyverno-chu-ky.yaml');
const timeout = kyverno.spec.webhookConfiguration.timeoutSeconds;

const outcome = (failurePolicy, seconds, verdict) =&gt; {
  if (seconds !== null &amp;&amp; seconds &lt;= timeout) return verdict === 'deny' ? 'TỪ CHỐI (webhook nói không)' : 'nhận (webhook nói được)';
  return failurePolicy === 'Fail' ? 'TỪ CHỐI (gọi webhook không được)' : 'NHẬN mà KHÔNG kiểm gì';
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/');
console.log(&#96;timeoutSeconds đọc từ kyverno-chu-ky.yaml: &#36;{timeout}&#92;n&#96;);
for (const [title, seconds, verdict] of [
  ['ảnh có chữ ký, trả lời sau 1 giây', 1, 'allow'],
  ['ảnh không chữ ký, trả lời sau 1 giây', 1, 'deny'],
  [&#96;registry chậm, trả lời sau &#36;{timeout + 5} giây&#96;, timeout + 5, 'deny'],
  ['webhook chết, không trả lời', null, 'deny'],
]) {
  console.log(title);
  for (const policy of ['Fail', 'Ignore']) console.log(&#96;  failurePolicy &#36;{policy.padEnd(6)} → &#36;{outcome(policy, seconds, verdict)}&#96;);
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép các tệp <code>.yaml</code>, <code>.json</code> và <code>bo-qua.trivyignore</code> sang thư mục <code>thu-8-4/</code>. Trong <code>pods.yaml</code>, đổi ảnh của <code>tag-only</code> từ <code>:1.0</code> thành <code>@sha256:</code> kèm 64 ký tự (chép chuỗi <code>abab…</code> của Pod khác). Chạy <code>node chay/k8s-8-4-chuoi-cung-ung/04-cua-nhan.mjs "&#36;PWD/thu-8-4"</code>.</li>
<li>Trong <code>chinh-sach.yaml</code>, đổi <code>[Deny]</code> thành <code>[Warn, Audit]</code>. Đoán trước rồi chạy lại.</li>
<li>Trong <code>ns.yaml</code>, đổi giá trị nhãn <code>enforce</code> thành <code>off</code>. Chạy lại và đọc dòng binding.</li>
<li>Trong <code>bo-qua.trivyignore</code>, đổi hạn thành <code>2026-12-31</code>. Chạy <code>node chay/k8s-8-4-chuoi-cung-ung/02-quet.mjs "&#36;PWD/thu-8-4"</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 <code>tag-only</code> và <code>good-pod</code> được nhận, ba Pod còn lại bị từ chối; bước 2 không còn chữ <code>TỪ CHỐI</code> nhưng ba Pod đó hiện “nhận, kèm cảnh báo/ghi sổ”; bước 3 ghi binding KHÔNG chọn và cả năm được nhận; bước 4 lần quét ngày 20/12 chỉ còn 1 lỗ hổng chặn.</p></div>
<p>Mốc dự án chương 8 (bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-5-lab">8.5</a>) gom RBAC, NetworkPolicy, Pod Security và cửa nhận ảnh cho LabFlow.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Supply chain (chuỗi cung ứng)</span><span class="v">Mọi thứ tham gia tạo và giao phần mềm tới nơi chạy.</span></div>
<div class="kv"><span class="k">Digest (mã băm nội dung)</span><span class="v">Định danh <code>sha256:…</code> của đúng một ảnh.</span></div>
<div class="kv"><span class="k">CVE (mã lỗ hổng công khai)</span><span class="v">Số hiệu chung để nói về một lỗ hổng đã công bố.</span></div>
<div class="kv"><span class="k">SBOM (bản kê thành phần)</span><span class="v">Danh sách gói và phiên bản bên trong phần mềm.</span></div>
<div class="kv"><span class="k">Image signature (chữ ký ảnh)</span><span class="v">Bằng chứng ai đã ký đúng digest nào.</span></div>
<div class="kv"><span class="k">Admission control (kiểm soát nhận)</span><span class="v">Trạm trong API server xét yêu cầu trước khi ghi.</span></div>
<div class="kv"><span class="k">CEL (ngôn ngữ biểu thức)</span><span class="v">Cách viết điều kiện đúng/sai trong chính sách.</span></div>
<div class="kv"><span class="k">Admission webhook (cửa hỏi ra ngoài)</span><span class="v">Dịch vụ được API server gọi để quyết định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Quét trả lời “có lỗi đã biết không”, digest trả lời “đúng ảnh nào”, chữ ký trả lời “ai ký”.</li>
<li>Kết quả quét thay đổi dù ảnh không đổi, nên phải quét lại.</li>
<li>Ghim digest chỉ thành luật khi cửa nhận đòi, và cửa chỉ xét lúc tạo hoặc sửa, không đuổi Pod đang chạy.</li>
<li>ValidatingAdmissionPolicy có sẵn; nhớ dấu <code>/</code> ở tiền tố và đủ ba loại container.</li>
<li>Kiểm chữ ký cần webhook; <code>Ignore</code> nghĩa là webhook sập thì không ai kiểm.</li>
<li>Ảnh đã ký vẫn có thể độc hoặc hỏng.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">Cú pháp chính sách, binding, biến CEL và các hành động.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control</span><span class="lc-sub">Webhook, failurePolicy và thời gian chờ.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/cosign/signing/signing_with_containers/" target="_blank" rel="noopener">
  <span class="lc-ico">✍️</span>
  <span class="lc-body"><span class="lc-title">Sigstore — Signing Containers</span><span class="lc-sub">Ký ảnh bằng cosign, có khoá và không khoá.</span></span>
</a>
<a class="link-card" href="https://kyverno.io/docs/policy-types/image-validating-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Kyverno — ImageValidatingPolicy</span><span class="lc-sub">Kiểm chữ ký và attestation (bản chứng thực đi kèm ảnh) lúc nhận.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Thông báo vụ Trivy 03/2026</span><span class="lc-sub">Bản nào bị ảnh hưởng và phải làm gì.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-rxwq-x6h5-x525" target="_blank" rel="noopener">
  <span class="lc-ico">🧨</span>
  <span class="lc-body"><span class="lc-title">CVE-2024-3094 (xz-utils)</span><span class="lc-sub">Mã độc trong gói nguồn chính thức.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: Lock LabFlow with RBAC, NetworkPolicy, Pod Security and an image gate|||8.5 — 🧪 Lab 8: Khoá cửa LabFlow bằng RBAC, NetworkPolicy, Pod Security và cửa nhận ảnh",
      slug: "k8s-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa bộ manifest mở toang của LabFlow cho đạt 10/10, chặn bảy đòn của kẻ xấu mà app vẫn chạy, thử lách trên cụm kind và làm Mốc dự án 8 cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · 🧪 Chapter 8 lab + 🛠 Project milestone 8</span>
<h2>A cluster is locked only after you have tried to open it and failed</h2>
<p class="lead">You receive a set of LabFlow manifests (object description files) that “works” but is wide open. You tighten four layers: who may do what, what a Pod is allowed, who may call whom, which images may enter. The gate must go from 0/10 to 10/10 while the app keeps every path it needs. Then you attack your own cluster and complete Project milestone 8.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3 — Least privilege</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4 — Running a container safely</a> and <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Supply chain</a>: grant only what is needed, do not run as root (the all-powerful account), and know what is inside your image. This lab does not teach them again. It makes you write those ideas as cluster objects and prove them with results.</p></div>
<p>The lab combines all four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1 RBAC</a> (role-based access control), <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2 NetworkPolicy</a> (rules for who may call whom), <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3 Pod Security</a> (safety standards for Pods), <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">8.4 Images and admission</a>. If you forget something, open that lesson and come back.</p>

<h3>1. The situation — one week before the project defence</h3>
<p>A made-up scenario: the SWP391 team puts LabFlow (a lab-room booking app) on a cluster. Last night CI (the machine that builds and deploys) failed with 403 “forbidden”, and a teammate made a “quick fix” by granting everything. Another teammate mounted the Docker socket (the control door of the machine's Docker) into the API Pod “to read logs easily”. The lecturer will ask: if your API is taken over, what do you lose?</p>
<p>Everyday picture: a restaurant chain. <strong>RBAC</strong> is a key card that opens only your rooms. <strong>Pod Security</strong> is the kitchen rule: nobody brings the master key into the kitchen. <strong>NetworkPolicy</strong> is an internal door that opens only for people with business there. The <strong>image gate</strong> is the guard at the delivery entrance: only boxes from the right supplier with an intact seal number.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Play the attacker</span><span class="lz-d">Simulate seven moves on the starter: 7/7 open.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Grade G1–G10</span><span class="lz-d">Fix the manifests from 0/10 to 10/10.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Check on a cluster</span><span class="lz-d">Permission table and network table, answered by kind.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Try to get around</span><span class="lz-d">Go through side doors, write down what stays open.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Milestone 8</span><span class="lz-d">Redo it for your own topic.</span></div></div>

<h3>2. Where you are in the cluster</h3>
<p>Four layers of locking are enforced in four different places. When something is blocked (or is not), ask first: which layer is deciding?</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1. API server — authentication, then RBAC</span><span class="lz-v">Who are you? May you do this? If not, 403.</span></div><div class="lz-layer"><span class="lz-k">2. API server — admission control</span><span class="lz-v">Before anything is stored in etcd (the cluster state store): the ServiceAccount admission controller decides from <code>automountServiceAccountToken</code> whether the Pod gets a token (identity card), and if so adds the token volume to the Pod spec; then Pod Security Admission and ValidatingAdmissionPolicy inspect the Pod.</span></div><div class="lz-layer"><span class="lz-k">3. kubelet and container runtime on the node</span><span class="lz-v">Apply the UID, capabilities (pieces of root power) and read-only disk when creating the container; mount the volumes listed in the Pod spec (including the token volume, if layer 2 added it). This layer does not decide whether the Pod has a token.</span></div><div class="lz-layer"><span class="lz-k">4. CNI plugin (the cluster's network software)</span><span class="lz-v">Enforces NetworkPolicy on every connection. The API server only stores the policy and blocks no packet.</span></div></div>
<p>The scheduler picks a node, the controller manager (the reconcile loops) creates Pods from Deployments; kube-proxy handles the route to a Service and CoreDNS answers names. None of these protects your app for you.</p>

<h3>3. The task — numbered requirements</h3>
<p>Keep these names, because the grader reads them exactly: namespace (a “private room” in the cluster) <code>labflow-lab8</code>; five Deployments <code>web</code>, <code>api</code>, <code>worker</code>, <code>postgres</code>, <code>redis</code> with an <code>app</code> label equal to the name; the CI ServiceAccount (an identity for programs) <code>labflow-deployer</code>; the intern group <code>labflow-interns</code>; a Secret named <code>labflow-db</code> with key <code>DB_PASSWORD</code>; the notification ConfigMap the worker may read, <code>labflow-notify</code>.</p>
<table><thead><tr><th>Code</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody>
<tr><td>G1</td><td>The namespace has labels <code>enforce=restricted</code> (block) and <code>warn=restricted</code> (warn)</td><td>8.3</td></tr>
<tr><td>G2</td><td>Every Pod template passes the restricted level (the strictest)</td><td>8.3</td></tr>
<tr><td>G3</td><td>A numeric non-zero UID (user number); read-only root disk</td><td>8.3</td></tr>
<tr><td>G4</td><td>One ServiceAccount per workload; only <code>worker</code> gets a token</td><td>8.1</td></tr>
<tr><td>G5</td><td>No ClusterRoleBinding (cluster-wide grant), no <code>*</code></td><td>8.1</td></tr>
<tr><td>G6</td><td>All 18 rows of the permission table in <code>expect.json</code> are right</td><td>8.1</td></tr>
<tr><td>G7</td><td>A policy that denies everything in both directions; no policy that selects nothing</td><td>8.2</td></tr>
<tr><td>G8</td><td>All 20 rows of the network table are right: 10 paths must pass, 10 must be blocked</td><td>8.2</td></tr>
<tr><td>G9</td><td>No password written directly in a manifest</td><td>4.2</td></tr>
<tr><td>G10</td><td>The image gate admits your images and refuses five bad kinds; images are pinned by digest (content hash)</td><td>8.4</td></tr>
</tbody></table>
<p>These are <strong>the rules of this lab</strong>, chosen so a machine can grade them. For instance, Pod Security does not require a read-only root disk at all; G3 is an extra team rule.</p>
<div class="callout warn"><p><strong>Read the permission table correctly:</strong> the line <code>sa:labflow-deployer get secrets</code> = <code>no</code> only says the CI key cannot <em>read Secrets through the API</em>. It does <strong>not</strong> say CI cannot obtain the password: CI can change Deployments, and Pods can load Secrets. Section 7 explains.</p></div>
<p>Map of the allowed network paths (everything else must be blocked, except DNS lookups):</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">gateway (namespace labflow-lab8-edge) → web:8080</div><div class="lz-nsub">The front door. A “stranger” Pod in that same namespace must be blocked.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web → api:3000</div><div class="lz-nsub">The web tier never touches data directly.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">api, worker → postgres:5432 and redis:6379</div><div class="lz-nsub">Only these two Pods may reach the data stores.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">worker → Internet on port 443</div><div class="lz-nsub">To send notifications. Excluding private ranges and 169.254.0.0/16 (where the cloud metadata address lives).</div></div></div></div>

<h3>4. Starter code — copy it to your machine</h3>
<p>This part needs no cluster. You need Node 22.18 or newer and the js-yaml package. On Windows, type in Git Bash or WSL. Every result block in this lesson is a real run, on the authoring machine (macOS arm64, Node 26.8.1), of a program from this lesson; none of them is Kubernetes output. The real-image block in Project milestone 8 ran with Docker 29.8.0 on the same machine.</p>
<pre><code class="language-bash">mkdir -p lab-8-5/chay/k8s-8-5-lab lab-8-5/tmp
cd lab-8-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-8-5-lab/starter chay/k8s-8-5-lab/extra</code></pre>
<pre><code class="language-text">chay/k8s-8-5-lab/
  sz.mjs  expect.json
  01-cham.mjs  02-ke-xau.mjs  03-lenh-kiem.mjs  04-doc-yaml.mjs
  05-ngoai-pham-vi.mjs  06-anh-that.sh   (used in Project milestone 8)
  starter/   namespace.yaml  workloads.yaml  services.yaml  rbac.yaml  netpol.yaml  policy.yaml
  extra/     compose.yml  edge.yaml  lach-anh.yaml  gia-mao.yaml</code></pre>
<p>So that it runs on any laptop, all five “services” are stand-ins built on <code>busybox:1.36</code>: web, api, postgres and redis are tiny file servers answering with their own name; worker just sleeps. They are <strong>not</strong> real PostgreSQL or Redis. This lab trains the fence around the app, not the app. The password in the files is invented for the exercise.</p>
<div class="callout danger"><p><strong>Do not <code>apply</code> the starter to a cluster you use for anything else.</strong> It grants every cluster-wide permission to two ServiceAccounts. The starter is only for reading and grading.</p></div>
<p><code>chay/k8s-8-5-lab/starter/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab8</code></pre>
<p><code>chay/k8s-8-5-lab/starter/workloads.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo web &gt; /www/index.html &amp;&amp; exec httpd -f -p 8080 -h /www"]
          ports:
            - containerPort: 8080
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo api &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - containerPort: 3000
          env:
            - name: DB_PASSWORD
              value: chi-de-hoc
          volumeMounts:
            - name: www
              mountPath: /www
            - name: docker-sock
              mountPath: /var/run/docker.sock
      volumes:
        - name: www
          emptyDir: {}
        - name: docker-sock
          hostPath:
            path: /var/run/docker.sock
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sleep", "86400"]
          securityContext:
            capabilities:
              add: ["NET_ADMIN"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo postgres &gt; /www/index.html &amp;&amp; exec httpd -f -p 5432 -h /www"]
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo redis &gt; /www/index.html &amp;&amp; exec httpd -f -p 6379 -h /www"]
          ports:
            - containerPort: 6379
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}</code></pre>
<p><code>chay/k8s-8-5-lab/starter/services.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: labflow-lab8
spec:
  selector:
    app: web
  ports:
    - port: 8080
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: labflow-lab8
spec:
  selector:
    app: api
  ports:
    - port: 3000
      targetPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  selector:
    app: redis
  ports:
    - port: 6379
      targetPort: 6379</code></pre>
<p><code>chay/k8s-8-5-lab/starter/rbac.yaml</code></p>
<pre><code class="language-yaml"># "Quick fix" written the night CI returned 403.
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-deployer
  namespace: labflow-lab8
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-all
rules:
  - apiGroups: ["*"]
    resources: ["*"]
    verbs: ["*"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-all
subjects:
  - kind: ServiceAccount
    name: labflow-deployer
    namespace: labflow-lab8
  - kind: ServiceAccount
    name: default
    namespace: labflow-lab8
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-all
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: intern
  namespace: labflow-lab8
rules:
  - apiGroups: ["", "apps"]
    resources: ["pods", "pods/log", "pods/exec", "secrets", "deployments"]
    verbs: ["get", "list", "watch", "create", "delete"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: intern
  namespace: labflow-lab8
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-interns
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: intern</code></pre>
<p><code>chay/k8s-8-5-lab/starter/netpol.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres-only-api
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: postgresql
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 5432</code></pre>
<p><code>chay/k8s-8-5-lab/starter/policy.yaml</code></p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: labflow-lab8-images
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods"]
  validations:
    - expression: "object.spec.containers.all(c, c.image.startsWith('busybox') || c.image.startsWith('docker.io/'))"
      message: "image from a registry that is not allowed"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: labflow-lab8-images
spec:
  policyName: labflow-lab8-images
  validationActions: [Audit]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.dev/image-policy: enforce</code></pre>
<p><code>expect.json</code> is the <strong>expectation table</strong>: written before fixing. It states both what must be allowed and what must be blocked. With only one half, you cannot tell whether you locked too much or too little.</p>
<p><code>chay/k8s-8-5-lab/expect.json</code></p>
<pre><code class="language-json">{
  "namespace": "labflow-lab8",
  "needsToken": ["worker"],
  "outside": {
    "gateway": { "ns": "labflow-lab8-edge", "labels": { "app": "gateway" } },
    "stranger": { "ns": "labflow-lab8-edge", "labels": { "app": "stranger" } },
    "toolbox": { "ns": "labflow-lab8", "labels": { "app": "toolbox" } },
    "dns": { "ns": "kube-system", "labels": { "k8s-app": "kube-dns" } }
  },
  "permissions": [
    ["sa:labflow-deployer", "patch deployments", true],
    ["sa:labflow-deployer", "create services", true],
    ["sa:labflow-deployer", "update configmaps", true],
    ["sa:labflow-deployer", "get secrets", false],
    ["sa:labflow-deployer", "create rolebindings", false],
    ["sa:labflow-deployer", "create pods/exec", false],
    ["sa:labflow-deployer", "get secrets kube-system", false],
    ["group:labflow-interns", "list pods", true],
    ["group:labflow-interns", "get pods/log", true],
    ["group:labflow-interns", "list deployments", true],
    ["group:labflow-interns", "list secrets", false],
    ["group:labflow-interns", "create pods/exec", false],
    ["group:labflow-interns", "delete deployments", false],
    ["sa:labflow-worker", "get configmaps/labflow-notify", true],
    ["sa:labflow-worker", "get configmaps/other", false],
    ["sa:labflow-worker", "list secrets", false],
    ["sa:labflow-api", "list secrets", false],
    ["sa:default", "list secrets", false]
  ],
  "flows": [
    ["gateway", "web", 8080, true],
    ["web", "api", 3000, true],
    ["api", "postgres", 5432, true],
    ["api", "redis", 6379, true],
    ["worker", "postgres", 5432, true],
    ["worker", "redis", 6379, true],
    ["worker", "ip:203.0.113.10", 443, true],
    ["web", "dns", "53/UDP", true],
    ["api", "dns", "53/UDP", true],
    ["worker", "dns", "53/UDP", true],
    ["stranger", "web", 8080, false],
    ["gateway", "api", 3000, false],
    ["web", "postgres", 5432, false],
    ["web", "redis", 6379, false],
    ["toolbox", "postgres", 5432, false],
    ["worker", "api", 3000, false],
    ["redis", "postgres", 5432, false],
    ["api", "ip:203.0.113.10", 443, false],
    ["worker", "ip:169.254.169.254", 80, false],
    ["postgres", "ip:203.0.113.10", 443, false]
  ]
}</code></pre>
<p>Four programs. <code>sz.mjs</code> reads the very YAML of the folder you give it and applies the rules of the four layers.</p>
<p><code>chay/k8s-8-5-lab/sz.mjs</code></p>
<pre><code class="language-javascript">// Shared helpers of lab 8: read the YAML of one folder and apply four rule sets.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy';

const stop = (why) =&gt; { throw new Error(&#96;outside the simulation: &#36;{why}&#96;); };

export function loadDir(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() || e.name.endsWith('.yml')) stop(&#96;&#36;{e.name} would not be read (only *.yaml directly in the folder)&#96;);
  }
  return fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort()
    .flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(Boolean);
}

// ---------- Scope: stop instead of guessing ----------
const WORKLOADS = ['Deployment', 'StatefulSet', 'Job', 'CronJob'];
const CHECKED = [...WORKLOADS, 'Namespace', 'ServiceAccount', 'Role', 'ClusterRole', 'RoleBinding', 'ClusterRoleBinding',
  'NetworkPolicy', 'ValidatingAdmissionPolicy', 'ValidatingAdmissionPolicyBinding'];
// accepted but NOT inspected: no gate says anything about their content
const IGNORED = ['Service', 'ConfigMap', 'PersistentVolumeClaim', 'Ingress', 'HorizontalPodAutoscaler',
  'PodDisruptionBudget', 'SealedSecret', 'ExternalSecret'];
const NAMESPACED = [...WORKLOADS, 'ServiceAccount', 'Role', 'RoleBinding', 'NetworkPolicy'];
const NAME_LABEL = 'kubernetes.io/metadata.name';
const templateOf = (o) =&gt; (o.kind === 'CronJob' ? o.spec.jobTemplate.spec.template : o.spec.template);

function checkSelector(selector, where) {
  if (selector?.matchExpressions) stop(&#96;matchExpressions in &#36;{where}&#96;);
}
function checkPod(spec, where) {
  const unknown = ['sysctls', 'seLinuxOptions', 'appArmorProfile', 'windowsOptions', 'procMount'];
  for (const s of [spec.securityContext, ...containersOf(spec).map((c) =&gt; c.securityContext)]) {
    for (const f of unknown) if (s?.[f] !== undefined) stop(&#96;securityContext.&#36;{f} in &#36;{where}&#96;);
  }
  if (spec.os?.name === 'windows') stop(&#96;Windows Pod in &#36;{where}&#96;);
  if ((spec.volumes ?? []).some((v) =&gt; v.projected?.sources?.some((x) =&gt; x.serviceAccountToken))) stop(&#96;hand-made token volume in &#36;{where}&#96;);
  for (const c of containersOf(spec)) {
    const hooks = [c.livenessProbe, c.readinessProbe, c.startupProbe, c.lifecycle?.postStart, c.lifecycle?.preStop];
    if (hooks.some((h) =&gt; h?.httpGet?.host || h?.tcpSocket?.host)) stop(&#96;probe or hook with "host" in &#36;{where}&#96;);
  }
}
function checkNetworkPolicy(p) {
  const where = &#96;NetworkPolicy &#36;{p.metadata.name}&#96;;
  checkSelector(p.spec.podSelector, where);
  for (const r of [...(p.spec.ingress ?? []), ...(p.spec.egress ?? [])]) {
    for (const x of r.ports ?? []) {
      if (x.endPort !== undefined) stop(&#96;endPort in &#36;{where}&#96;);
      if (typeof x.port !== 'number') stop(&#96;named or missing port in &#36;{where}&#96;);
    }
    for (const peer of [...(r.from ?? []), ...(r.to ?? [])]) {
      checkSelector(peer.podSelector, where);
      checkSelector(peer.namespaceSelector, where);
      const other = Object.keys(peer.namespaceSelector?.matchLabels ?? {}).find((k) =&gt; k !== NAME_LABEL);
      if (other) stop(&#96;namespace label "&#36;{other}" in &#36;{where} (only &#36;{NAME_LABEL} is known)&#96;);
      if (peer.ipBlock &amp;&amp; [peer.ipBlock.cidr, ...(peer.ipBlock.except ?? [])].some((c) =&gt; c.includes(':'))) stop(&#96;IPv6 in &#36;{where}&#96;);
    }
  }
}
function checkScope(all, ns) {
  for (const o of all) {
    const where = &#96;&#36;{o.kind} &#36;{o.metadata?.name}&#96;;
    if (!CHECKED.includes(o.kind) &amp;&amp; !IGNORED.includes(o.kind)) stop(&#96;kind &#36;{o.kind} (&#36;{o.metadata?.name})&#96;);
    if (NAMESPACED.includes(o.kind) &amp;&amp; o.metadata.namespace !== ns) stop(&#96;&#36;{where} must say namespace: &#36;{ns}&#96;);
    if (WORKLOADS.includes(o.kind)) checkPod(templateOf(o).spec, where);
    if (o.kind === 'NetworkPolicy') checkNetworkPolicy(o);
    if (o.aggregationRule) stop(&#96;aggregationRule in &#36;{where}&#96;);
    if ((o.rules ?? []).some((r) =&gt; (r.resources ?? []).some((x) =&gt; x !== '*' &amp;&amp; x.includes('*')))) stop(&#96;partial wildcard in &#36;{where}&#96;);
    if (o.kind.endsWith('RoleBinding')) {
      if ((o.subjects ?? []).some((x) =&gt; x.kind === 'User')) stop(&#96;subject of kind User in &#36;{where}&#96;);
      if (!all.some((r) =&gt; r.kind === o.roleRef.kind &amp;&amp; r.metadata.name === o.roleRef.name)) {
        stop(&#96;&#36;{where} points to &#36;{o.roleRef.kind} &#36;{o.roleRef.name}, which is not in the folder&#96;);
      }
    }
    if (o.kind === 'ValidatingAdmissionPolicy') {
      if (o.spec.matchConditions || o.spec.paramKind) stop(&#96;matchConditions or paramKind in &#36;{where}&#96;);
      const m = o.spec.matchConstraints;
      if (m.objectSelector || m.namespaceSelector || m.excludeResourceRules) stop(&#96;selector or exclude rule in &#36;{where}&#96;);
    }
    if (o.kind === 'ValidatingAdmissionPolicyBinding') {
      const m = o.spec.matchResources ?? {};
      if (o.spec.paramRef || m.objectSelector || m.resourceRules || m.excludeResourceRules) stop(&#96;unsupported filter in &#36;{where}&#96;);
      checkSelector(m.namespaceSelector, where);
    }
  }
}

export function open(dir, expectFile) {
  const expect = JSON.parse(fs.readFileSync(expectFile, 'utf8'));
  const all = loadDir(dir);
  const ns = expect.namespace;
  checkScope(all, ns);
  const of = (kind) =&gt; all.filter((o) =&gt; o.kind === kind);
  // Every object that carries a Pod template is normalised to the Deployment shape.
  const workloads = all.filter((o) =&gt; WORKLOADS.includes(o.kind))
    .map((o) =&gt; ({ metadata: o.metadata, spec: { template: { metadata: {}, ...templateOf(o) } } }));
  const endpoints = { ...expect.outside };
  for (const w of workloads) endpoints[w.metadata.name] = { ns, labels: w.spec.template.metadata.labels };
  return { expect, all, ns, of, workloads, endpoints, namespace: of('Namespace').find((n) =&gt; n.metadata.name === ns) };
}
export const containersOf = (spec) =&gt; [...(spec.initContainers ?? []), ...(spec.containers ?? []), ...(spec.ephemeralContainers ?? [])];

// ---------- RBAC: additive; one matching rule is enough ----------
const GROUPS = {
  '': ['pods', 'services', 'configmaps', 'secrets', 'serviceaccounts', 'persistentvolumeclaims', 'events', 'endpoints', 'namespaces', 'nodes'],
  apps: ['deployments', 'statefulsets', 'daemonsets', 'replicasets'],
  batch: ['jobs', 'cronjobs'],
  'networking.k8s.io': ['ingresses', 'networkpolicies'],
  autoscaling: ['horizontalpodautoscalers'],
  policy: ['poddisruptionbudgets'],
  'discovery.k8s.io': ['endpointslices'],
  'rbac.authorization.k8s.io': ['roles', 'rolebindings', 'clusterroles', 'clusterrolebindings'],
};
export const groupOf = (resource) =&gt; {
  const base = resource.split('/')[0];
  const found = Object.keys(GROUPS).find((g) =&gt; GROUPS[g].includes(base));
  return found ?? stop(&#96;unknown resource "&#36;{base}" (add it to GROUPS with its apiGroup)&#96;);
};
const has = (list = [], v) =&gt; list.includes('*') || list.includes(v);

export function can(lab, who, action) {
  const [kind, name] = who.split(':');
  const [verb, target, ns = lab.ns] = action.split(' ');
  const [resource, object] = resourceAndName(target);
  const group = groupOf(resource);
  if (!['sa', 'group'].includes(kind)) stop(&#96;"&#36;{who}": write sa:&lt;name&gt; or group:&lt;name&gt;&#96;);
  const groups = kind === 'group' ? [name, 'system:authenticated']
    : ['system:serviceaccounts', &#96;system:serviceaccounts:&#36;{lab.ns}&#96;, 'system:authenticated'];
  const mine = (s, b) =&gt; (s.kind === 'Group' &amp;&amp; groups.includes(s.name))
    || (kind === 'sa' &amp;&amp; s.kind === 'ServiceAccount' &amp;&amp; s.name === name &amp;&amp; (s.namespace ?? b.metadata.namespace) === lab.ns);
  return [...lab.of('RoleBinding'), ...lab.of('ClusterRoleBinding')].some((b) =&gt; {
    if (b.kind === 'RoleBinding' &amp;&amp; b.metadata.namespace !== ns) return false;
    if (!(b.subjects ?? []).some((s) =&gt; mine(s, b))) return false;
    const role = lab.all.find((r) =&gt; r.kind === b.roleRef.kind &amp;&amp; r.metadata.name === b.roleRef.name
      &amp;&amp; (r.kind === 'ClusterRole' || r.metadata.namespace === b.metadata.namespace));
    return (role?.rules ?? []).some((r) =&gt; has(r.verbs, verb) &amp;&amp; has(r.apiGroups, group) &amp;&amp; has(r.resources, resource)
      &amp;&amp; (!r.resourceNames?.length || r.resourceNames.includes(object)));
  });
}
// "pods/log" is a subresource; "configmaps/labflow-notify" names one object.
const SUB = ['pods/log', 'pods/exec', 'pods/attach', 'pods/portforward', 'pods/ephemeralcontainers',
  'deployments/scale', 'deployments/status', 'serviceaccounts/token'];
export const resourceAndName = (target) =&gt; (SUB.includes(target) ? [target] : target.split('/'));

// ---------- NetworkPolicy: both ends must allow ----------
export const matches = (selector, labels = {}) =&gt; {
  checkSelector(selector, 'a selector');
  return Object.entries(selector?.matchLabels ?? {}).every(([k, v]) =&gt; labels[k] === v);
};
const toInt = (ip) =&gt; ip.split('.').reduce((n, p) =&gt; n * 256 + Number(p), 0);
const inCidr = (ip, cidr) =&gt; {
  const [base, bits] = cidr.split('/');
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
};
const peerOk = (peer, other, policyNs) =&gt; {
  if (peer.ipBlock) return Boolean(other.ip) &amp;&amp; inCidr(other.ip, peer.ipBlock.cidr) &amp;&amp; !(peer.ipBlock.except ?? []).some((c) =&gt; inCidr(other.ip, c));
  if (other.ip) return false;
  const nsOk = peer.namespaceSelector ? matches(peer.namespaceSelector, { 'kubernetes.io/metadata.name': other.ns }) : other.ns === policyNs;
  return nsOk &amp;&amp; (!peer.podSelector || matches(peer.podSelector, other.labels));
};
const side = (lab, direction, pod, other, port, protocol) =&gt; {
  const chosen = lab.of('NetworkPolicy').filter((p) =&gt; p.metadata.namespace === pod.ns &amp;&amp; matches(p.spec.podSelector, pod.labels)
    &amp;&amp; (p.spec.policyTypes ?? ['Ingress', ...(p.spec.egress ? ['Egress'] : [])]).includes(direction));
  if (!chosen.length) return true; // not isolated
  const [rules, end] = direction === 'Ingress' ? ['ingress', 'from'] : ['egress', 'to'];
  return chosen.some((p) =&gt; (p.spec[rules] ?? []).some((r) =&gt;
    (!r[end]?.length || r[end].some((x) =&gt; peerOk(x, other, p.metadata.namespace)))
    &amp;&amp; (!r.ports?.length || r.ports.some((x) =&gt; x.port === port &amp;&amp; (x.protocol ?? 'TCP') === protocol))));
};
export function connects(lab, from, to, portText) {
  const end = (id) =&gt; {
    if (id.startsWith('ip:')) return { ip: id.slice(3) };
    if (!lab.endpoints[id]) throw new Error(&#96;unknown endpoint &#36;{id}&#96;);
    return lab.endpoints[id];
  };
  const [port, protocol = 'TCP'] = String(portText).split('/');
  const a = end(from);
  const b = end(to);
  return Boolean((a.ip || side(lab, 'Egress', a, b, Number(port), protocol)) &amp;&amp; (b.ip || side(lab, 'Ingress', b, a, Number(port), protocol)));
}

// ---------- Pod Security "restricted" (the checks that matter for this lab) ----------
const VOLUMES = ['configMap', 'csi', 'downwardAPI', 'emptyDir', 'ephemeral', 'persistentVolumeClaim', 'projected', 'secret'];
export function restricted(spec) {
  const bad = [];
  const pod = spec.securityContext ?? {};
  for (const f of ['hostNetwork', 'hostPID', 'hostIPC']) if (spec[f]) bad.push(f);
  for (const v of spec.volumes ?? []) {
    const type = Object.keys(v).find((k) =&gt; k !== 'name');
    if (!VOLUMES.includes(type)) bad.push(&#96;volume &#36;{type}&#96;);
  }
  for (const c of containersOf(spec)) {
    const s = c.securityContext ?? {};
    if (s.privileged) bad.push('privileged');
    if ((c.ports ?? []).some((p) =&gt; p.hostPort)) bad.push('hostPort');
    if (s.allowPrivilegeEscalation !== false) bad.push('allowPrivilegeEscalation');
    if ((s.runAsNonRoot ?? pod.runAsNonRoot) !== true) bad.push('runAsNonRoot');
    if ((s.runAsUser ?? pod.runAsUser) === 0) bad.push('runAsUser 0');
    if (!['RuntimeDefault', 'Localhost'].includes((s.seccompProfile ?? pod.seccompProfile)?.type)) bad.push('seccompProfile');
    if (!(s.capabilities?.drop ?? []).includes('ALL')) bad.push('drop ALL');
    if ((s.capabilities?.add ?? []).some((x) =&gt; x !== 'NET_BIND_SERVICE')) bad.push('capabilities.add');
  }
  return [...new Set(bad)];
}

// ---------- ValidatingAdmissionPolicy: the small CEL subset used by this lab ----------
const FUNCTIONS = ['every', 'map', 'startsWith', 'match'];
const toJs = (cel) =&gt; {
  // "in" means something else in JavaScript, so it would give a wrong answer without an error
  if (/&#92;sin&#92;s/.test(cel.replace(/'[^']*'/g, "''"))) stop('the CEL operator "in"');
  const js = cel.replace(/&#92;.all&#92;((&#92;w+),/g, '.every(($1) =&gt;').replace(/&#92;.map&#92;((&#92;w+),/g, '.map(($1) =&gt;')
    .replace(/has&#92;(([&#92;w.]+)&#92;)/g, '($1 !== undefined)').replace(/&#92;.matches&#92;(/g, '.match(');
  for (const [, name] of js.replace(/'[^']*'/g, "''").matchAll(/(&#92;w+)&#92;(/g)) {
    if (!FUNCTIONS.includes(name)) throw new Error(&#96;the simulation does not know the CEL function "&#36;{name}"&#96;);
  }
  return js;
};
const run = (cel, object, variables) =&gt; new Function('object', 'variables', &#96;return (&#36;{toJs(cel)});&#96;)(object, variables);
// A top-level "a + (b) + (c)" over lists.
const value = (cel, object, variables) =&gt; {
  const parts = cel.split(/ &#92;+ (?=&#92;(has)/);
  if (parts.length === 1 &amp;&amp; cel.includes(' + ')) throw new Error('the simulation cannot evaluate this "+"');
  return parts.length === 1 ? run(cel, object, variables) : parts.flatMap((p) =&gt; run(p, object, variables));
};

// true = the API server would refuse this Pod in the lab namespace.
export function refused(lab, spec) {
  return lab.of('ValidatingAdmissionPolicyBinding').some((binding) =&gt; {
    const policy = lab.of('ValidatingAdmissionPolicy').find((p) =&gt; p.metadata.name === binding.spec.policyName);
    if (!policy || !(binding.spec.validationActions ?? []).includes('Deny')) return false;
    const nsLabels = { [NAME_LABEL]: lab.ns, ...lab.namespace?.metadata.labels };
    if (!matches(binding.spec.matchResources?.namespaceSelector, nsLabels)) return false;
    const wanted = spec.ephemeralContainers ? 'pods/ephemeralcontainers' : 'pods';
    const operation = spec.ephemeralContainers ? 'UPDATE' : 'CREATE';
    const covered = policy.spec.matchConstraints.resourceRules.some((r) =&gt;
      has(r.apiGroups, '') &amp;&amp; has(r.operations, operation) &amp;&amp; has(r.resources, wanted));
    if (!covered) return false;
    const variables = {};
    for (const v of policy.spec.variables ?? []) variables[v.name] = value(v.expression, { spec }, variables);
    return policy.spec.validations.some((rule) =&gt; !run(rule.expression, { spec }, variables));
  });
}
// Five Pods that a good image gate must refuse, built from your own first image.
export function badImagePods(lab) {
  const good = lab.workloads[0].spec.template.spec.containers[0].image;
  const repo = good.split('@')[0].replace(/:[^/:]+$/, '');
  const digest = &#96;sha256:&#36;{'cd'.repeat(32)}&#96;;
  const one = (image) =&gt; [{ name: 'x', image }];
  return [
    ['tag only', { containers: one(&#96;&#36;{repo}:1.36&#96;) }],
    ['other registry', { containers: one(&#96;evil.example/busybox@&#36;{digest}&#96;) }],
    ['look-alike name', { containers: one(&#96;&#36;{repo}-evil@&#36;{digest}&#96;) }],
    ['bad init container', { containers: one(good), initContainers: one('evil.example/setup:1') }],
    ['bad debug container', { containers: one(good), ephemeralContainers: one('evil.example/debug:1') }],
  ];
}</code></pre>
<p><code>chay/k8s-8-5-lab/01-cham.mjs</code></p>
<pre><code class="language-javascript">// node 01-cham.mjs &lt;folder&gt; [expect.json] — gate G1..G10 of lab 8
import { fileURLToPath } from 'node:url';
import { HEADER, open, containersOf, can, connects, matches, restricted, refused, badImagePods } from './sz.mjs';

const dir = process.argv[2];
const lab = open(dir, process.argv[3] ?? fileURLToPath(new URL('expect.json', import.meta.url)));
const { expect, ns, of, workloads } = lab;
const name = (w) =&gt; w.metadata.name;
const specs = workloads.map((w) =&gt; [name(w), w.spec.template.spec]);
const results = [];
const gate = (id, title, problems) =&gt; results.push({ id, title, problems });

const labels = lab.namespace?.metadata.labels ?? {};
gate('G1', 'namespace ép mức restricted',
  ['enforce', 'warn'].filter((m) =&gt; labels[&#96;pod-security.kubernetes.io/&#36;{m}&#96;] !== 'restricted').map((m) =&gt; &#96;thiếu &#36;{m}=restricted&#96;));

gate('G2', 'mọi mẫu Pod đạt restricted',
  specs.flatMap(([n, s]) =&gt; { const bad = restricted(s); return bad.length ? [&#96;&#36;{n}: &#36;{bad.join(', ')}&#96;] : []; }));

gate('G3', 'UID số khác 0 và đĩa gốc chỉ đọc', specs.flatMap(([n, s]) =&gt; containersOf(s).flatMap((c) =&gt; {
  const uid = c.securityContext?.runAsUser ?? s.securityContext?.runAsUser;
  return uid &gt; 0 &amp;&amp; c.securityContext?.readOnlyRootFilesystem === true ? [] : [n];
})));

const accounts = of('ServiceAccount').map(name);
const used = specs.map(([, s]) =&gt; s.serviceAccountName);
gate('G4', 'mỗi workload một ServiceAccount, token chỉ nơi cần', specs.flatMap(([n, s]) =&gt; {
  const sa = s.serviceAccountName;
  if (!sa || !accounts.includes(sa) || used.filter((x) =&gt; x === sa).length &gt; 1) return [&#96;&#36;{n}: dùng chung hoặc thiếu SA&#96;];
  const account = of('ServiceAccount').find((x) =&gt; name(x) === sa);
  const token = s.automountServiceAccountToken ?? account.automountServiceAccountToken ?? true;
  return token === expect.needsToken.includes(n) ? [] : [&#96;&#36;{n}: automount=&#36;{token}&#96;];
}));

gate('G5', 'không ClusterRoleBinding, không dấu *', [
  ...of('ClusterRoleBinding').map((b) =&gt; &#96;ClusterRoleBinding &#36;{name(b)}&#96;),
  ...[...of('Role'), ...of('ClusterRole')]
    .filter((r) =&gt; (r.rules ?? []).some((x) =&gt; [...(x.verbs ?? []), ...(x.resources ?? []), ...(x.apiGroups ?? [])].includes('*')))
    .map((r) =&gt; &#96;&#36;{r.kind} &#36;{name(r)} có *&#96;),
]);

const wrongPermissions = expect.permissions.filter(([who, action, want]) =&gt; can(lab, who, action) !== want);
gate('G6', &#96;bảng quyền &#36;{expect.permissions.length - wrongPermissions.length}/&#36;{expect.permissions.length} đúng&#96;,
  wrongPermissions.map(([who, action, want]) =&gt; &#96;&#36;{who} &#36;{action}: phải &#36;{want ? 'được' : 'bị chặn'}&#96;));

const policies = of('NetworkPolicy').filter((p) =&gt; p.metadata.namespace === ns);
const denyAll = policies.some((p) =&gt; !Object.keys(p.spec.podSelector).length &amp;&amp; !p.spec.ingress &amp;&amp; !p.spec.egress
  &amp;&amp; ['Ingress', 'Egress'].every((t) =&gt; p.spec.policyTypes?.includes(t)));
gate('G7', 'chặn mặc định hai chiều, không policy nào chọn hụt', [
  ...(denyAll ? [] : ['chưa có policy chặn hết']),
  ...policies.filter((p) =&gt; !workloads.some((w) =&gt; matches(p.spec.podSelector, w.spec.template.metadata.labels)))
    .map((p) =&gt; &#96;&#36;{name(p)} không chọn Pod nào&#96;),
]);

const wrongFlows = expect.flows.filter(([a, b, port, want]) =&gt; connects(lab, a, b, port) !== want);
gate('G8', &#96;bảng đường mạng &#36;{expect.flows.length - wrongFlows.length}/&#36;{expect.flows.length} đúng&#96;,
  wrongFlows.map(([a, b, port, want]) =&gt; &#96;&#36;{a} → &#36;{b}:&#36;{port} phải &#36;{want ? 'QUA' : 'CHẶN'}&#96;));

gate('G9', 'không mật khẩu viết thẳng trong manifest', specs.flatMap(([n, s]) =&gt; containersOf(s)
  .flatMap((c) =&gt; (c.env ?? []).filter((e) =&gt; /PASSWORD|TOKEN|SECRET|KEY/.test(e.name) &amp;&amp; e.value !== undefined)
    .map((e) =&gt; &#96;&#36;{n}: &#36;{e.name}&#96;))));

gate('G10', 'cửa nhận ảnh: ảnh của bạn qua, ảnh xấu bị từ chối', [
  ...specs.filter(([, s]) =&gt; refused(lab, s)).map(([n]) =&gt; &#96;&#36;{n}: chính ảnh của bạn bị từ chối&#96;),
  ...specs.filter(([, s]) =&gt; containersOf(s).some((c) =&gt; !c.image.includes('@sha256:'))).map(([n]) =&gt; &#96;&#36;{n}: chưa ghim digest&#96;),
  ...badImagePods(lab).filter(([, s]) =&gt; !refused(lab, s)).map(([label]) =&gt; &#96;lọt: &#36;{label}&#96;),
]);

console.log(HEADER);
for (const r of results) {
  console.log(&#96;&#36;{r.problems.length ? 'HỎNG' : 'ĐẠT '} &#36;{r.id} &#36;{r.title}&#96;);
  for (const p of r.problems.slice(0, 3)) console.log(&#96;       - &#36;{p}&#96;);
  if (r.problems.length &gt; 3) console.log(&#96;       - … còn &#36;{r.problems.length - 3} dòng nữa&#96;);
}
const passed = results.filter((r) =&gt; !r.problems.length).length;
console.log(&#96;ĐIỂM CỬA KIỂM: &#36;{passed}/&#36;{results.length}&#96;);
process.exitCode = passed === results.length ? 0 : 1;</code></pre>
<p><code>chay/k8s-8-5-lab/02-ke-xau.mjs</code></p>
<pre><code class="language-javascript">// node 02-ke-xau.mjs &lt;folder&gt; — SIMULATION: someone already runs commands inside the api Pod
import { fileURLToPath } from 'node:url';
import { HEADER, open, containersOf, can, connects, restricted, refused } from './sz.mjs';

const lab = open(process.argv[2], fileURLToPath(new URL('expect.json', import.meta.url)));
const spec = (n) =&gt; lab.workloads.find((w) =&gt; w.metadata.name === n).spec.template.spec;
const api = spec('api');
const sa = api.serviceAccountName ?? 'default';
const account = lab.of('ServiceAccount').find((a) =&gt; a.metadata.name === sa);
const token = api.automountServiceAccountToken ?? account?.automountServiceAccountToken ?? true;
const enforced = lab.namespace?.metadata.labels?.['pod-security.kubernetes.io/enforce'] === 'restricted';
const evil = { containers: [{ name: 'x', image: 'evil.example/miner:1', securityContext: { privileged: true } }] };

const attacks = [
  ['Dùng token trong Pod đọc mọi Secret', token &amp;&amp; can(lab, &#96;sa:&#36;{sa}&#96;, 'list secrets')],
  ['Cầm socket Docker hoặc thư mục của node', (api.volumes ?? []).some((v) =&gt; v.hostPath)],
  ['Ghi tệp lạ vào đĩa gốc của container', !containersOf(api)[0].securityContext?.readOnlyRootFilesystem],
  ['Gửi dữ liệu ra một máy lạ trên Internet', connects(lab, 'api', 'ip:203.0.113.10', 443)],
  ['Hỏi địa chỉ metadata của cloud', connects(lab, 'api', 'ip:169.254.169.254', 80)],
  ['Dựng thêm Pod privileged trong namespace', !(enforced &amp;&amp; restricted(evil).length)],
  ['Chạy ảnh lạ trong namespace', !refused(lab, evil)],
];

console.log(HEADER);
console.log('Giả định: kẻ xấu đã chạy được lệnh trong Pod api; với hai đòn cuối, giả định thêm là họ có quyền tạo Pod.');
attacks.forEach(([text, open_], i) =&gt; console.log(&#96;&#36;{i + 1}. &#36;{open_ ? 'HỞ  ' : 'CHẶN'} &#36;{text}&#96;));
console.log(&#96;ĐƯỜNG CÒN HỞ: &#36;{attacks.filter(([, o]) =&gt; o).length}/&#36;{attacks.length}&#96;);
console.log('Vẫn làm được vì chính app cần:');
for (const [to, port] of [['postgres', 5432], ['redis', 6379]]) {
  console.log(&#96;- api → &#36;{to}:&#36;{port}: &#36;{connects(lab, 'api', to, port) ? 'QUA' : 'CHẶN'}&#96;);
}
console.log(&#96;- đọc DB_PASSWORD trong biến môi trường của chính mình: &#36;{containersOf(api)[0].env?.some((e) =&gt; e.name === 'DB_PASSWORD') ? 'CÓ' : 'KHÔNG'}&#96;);</code></pre>
<p><code>chay/k8s-8-5-lab/03-lenh-kiem.mjs</code></p>
<pre><code class="language-javascript">// node 03-lenh-kiem.mjs [expect.json] — turn the expectation table into commands for YOUR cluster
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resourceAndName } from './sz.mjs';

const expect = JSON.parse(fs.readFileSync(process.argv[2] ?? fileURLToPath(new URL('expect.json', import.meta.url)), 'utf8'));
const ns = expect.namespace;
console.log('# RBAC: mỗi dòng phải in đúng chữ ghi sau dấu #');
for (const [who, action, want] of expect.permissions) {
  const [kind, name] = who.split(':');
  const [verb, target, where = ns] = action.split(' ');
  const [resource, object] = resourceAndName(target);
  const [base, sub] = resource.split('/');
  const as = kind === 'group' ? &#96;--as=thu --as-group=&#36;{name}&#96; : &#96;--as=system:serviceaccount:&#36;{ns}:&#36;{name}&#96;;
  const what = (object ? &#96;&#36;{base}/&#36;{object}&#96; : base) + (sub ? &#96; --subresource=&#36;{sub}&#96; : '');
  console.log(&#96;k auth can-i &#36;{verb} &#36;{what} -n &#36;{where} &#36;{as}   # &#36;{want ? 'yes' : 'no'}&#96;);
}
console.log('# Mạng: chỉ các đường giữa Pod có máy chủ đang nghe');
const listening = { web: 8080, api: 3000, postgres: 5432, redis: 6379 };
for (const [from, to, port, want] of expect.flows) {
  if (listening[to] !== port || from === 'toolbox') continue;
  const outside = expect.outside[from];
  const exec = outside ? &#96;k -n &#36;{outside.ns} exec &#36;{from} --&#96; : &#96;k -n &#36;{ns} exec deploy/&#36;{from} --&#96;;
  const host = outside ? &#96;&#36;{to}.&#36;{ns}&#96; : to;
  console.log(&#96;&#36;{exec} wget -qO- -T 3 http://&#36;{host}:&#36;{port}   # &#36;{want ? &#96;in "&#36;{to}"&#96; : 'lỗi hoặc hết giờ'}&#96;);
}</code></pre>
<p><code>chay/k8s-8-5-lab/04-doc-yaml.mjs</code></p>
<pre><code class="language-javascript">// Reads every YAML file of this lab again: kind/name per document.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = fileURLToPath(new URL('.', import.meta.url));
for (const dir of process.argv.slice(2)) {
  for (const file of fs.readdirSync(here + dir).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).sort()) {
    const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{here}&#36;{dir}/&#36;{file}&#96;, 'utf8')).filter(Boolean);
    const names = docs.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;Compose services &#36;{Object.keys(d.services).join(' ')}&#96;));
    console.log(&#96;&#36;{dir}/&#36;{file}: &#36;{names.join(' ')}&#96;);
  }
}</code></pre>
<p>This is a <strong>simulation</strong>. It keeps these rules: RBAC only adds permissions; a connection needs both the egress and the ingress side to allow it; policies add up; the main checks of restricted; an admission policy blocks only when its binding has <code>Deny</code> and selects the namespace. It has no real API server and no real CNI, and understands only the forms of CEL (the policy expression language) written in this lesson. On some things outside its scope (DaemonSet, bare Pod, <code>matchExpressions</code>, named ports, <code>endPort</code>…) it <strong>stops with an error</strong> instead of guessing. Many other things it <strong>skips silently</strong>. The full list is in Project milestone 8; read it before you trust a 10/10. The programs print their messages in Vietnamese: <code>ĐẠT</code> means pass, <code>HỎNG</code> fail, <code>HỞ</code> open, <code>CHẶN</code> blocked, <code>QUA</code> allowed, <code>phải</code> must.</p>

<h3>5. Run it step by step</h3>
<p>Step 1: play an attacker who can already run commands inside the api Pod. Read each line and answer “why is it open” before fixing. Line by line the moves are: read all Secrets with the token; hold the Docker socket or a node folder; write a file on the root disk; send data to an unknown Internet host; ask the cloud metadata address; create a privileged Pod; run a foreign image.</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/02-ke-xau.mjs chay/k8s-8-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
Giả định: kẻ xấu đã chạy được lệnh trong Pod api; với hai đòn cuối, giả định thêm là họ có quyền tạo Pod.
1. HỞ   Dùng token trong Pod đọc mọi Secret
2. HỞ   Cầm socket Docker hoặc thư mục của node
3. HỞ   Ghi tệp lạ vào đĩa gốc của container
4. HỞ   Gửi dữ liệu ra một máy lạ trên Internet
5. HỞ   Hỏi địa chỉ metadata của cloud
6. HỞ   Dựng thêm Pod privileged trong namespace
7. HỞ   Chạy ảnh lạ trong namespace
ĐƯỜNG CÒN HỞ: 7/7
Vẫn làm được vì chính app cần:
- api → postgres:5432: QUA
- api → redis:6379: QUA
- đọc DB_PASSWORD trong biến môi trường của chính mình: CÓ</div>
<p>Step 2: run the gate.</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/01-cham.mjs chay/k8s-8-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
HỎNG G1 namespace ép mức restricted
       - thiếu enforce=restricted
       - thiếu warn=restricted
HỎNG G2 mọi mẫu Pod đạt restricted
       - web: allowPrivilegeEscalation, runAsNonRoot, seccompProfile, drop ALL
       - api: volume hostPath, allowPrivilegeEscalation, runAsNonRoot, seccompProfile, drop ALL
       - worker: allowPrivilegeEscalation, runAsNonRoot, seccompProfile, drop ALL, capabilities.add
       - … còn 2 dòng nữa
HỎNG G3 UID số khác 0 và đĩa gốc chỉ đọc
       - web
       - api
       - worker
       - … còn 2 dòng nữa
HỎNG G4 mỗi workload một ServiceAccount, token chỉ nơi cần
       - web: dùng chung hoặc thiếu SA
       - api: dùng chung hoặc thiếu SA
       - worker: dùng chung hoặc thiếu SA
       - … còn 2 dòng nữa
HỎNG G5 không ClusterRoleBinding, không dấu *
       - ClusterRoleBinding labflow-all
       - ClusterRole labflow-all có *
HỎNG G6 bảng quyền 9/18 đúng
       - sa:labflow-deployer get secrets: phải bị chặn
       - sa:labflow-deployer create rolebindings: phải bị chặn
       - sa:labflow-deployer create pods/exec: phải bị chặn
       - … còn 6 dòng nữa
HỎNG G7 chặn mặc định hai chiều, không policy nào chọn hụt
       - chưa có policy chặn hết
       - postgres-only-api không chọn Pod nào
HỎNG G8 bảng đường mạng 10/20 đúng
       - stranger → web:8080 phải CHẶN
       - gateway → api:3000 phải CHẶN
       - web → postgres:5432 phải CHẶN
       - … còn 7 dòng nữa
HỎNG G9 không mật khẩu viết thẳng trong manifest
       - api: DB_PASSWORD
HỎNG G10 cửa nhận ảnh: ảnh của bạn qua, ảnh xấu bị từ chối
       - web: chưa ghim digest
       - api: chưa ghim digest
       - worker: chưa ghim digest
       - … còn 7 dòng nữa
ĐIỂM CỬA KIỂM: 0/10</div>
<p>The most telling line is G7: the starter <em>does</em> have a NetworkPolicy with a very reassuring name, <code>postgres-only-api</code>. It selects no Pod at all.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a policy file exists, so we are protected.</strong> The real label is <code>app: postgres</code>, the policy says <code>app: postgresql</code>. The API server accepts the file without any error: a selector that matches nobody is still a valid selector. The same family of mistake, “a selector silently matching nothing”, took part in Reddit's hours-long outage on 14 March 2023: while upgrading from 1.23 to 1.24, their Calico network configuration selected nodes by a label that no longer existed (per Reddit's own write-up, listed on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; that was Calico route configuration, not a NetworkPolicy). Avoid it: check that every selector matches at least one Pod, and <em>try a connection that must be blocked</em>.</p></div>
<p>Step 3: copy to a working folder <code>myfix</code>, fix, and rerun until green.</p>
<pre><code class="language-bash">cp -R chay/k8s-8-5-lab/starter chay/k8s-8-5-lab/myfix
node chay/k8s-8-5-lab/01-cham.mjs chay/k8s-8-5-lab/myfix
node chay/k8s-8-5-lab/02-ke-xau.mjs chay/k8s-8-5-lab/myfix</code></pre>

<h3>6. Hints in three levels</h3>
<p>Try first. If stuck read level 1, and go lower only if still stuck.</p>
<p><strong>Level 1 — how to think.</strong> Fix in the order with the fewest dependencies: Pods (G1–G3, G9) → identity and permissions (G4–G6) → network (G7, G8) → image gate (G10). For each permission ask: what breaks without it? If nothing, drop it. For each network path ask: who <em>opens</em> the connection and who <em>receives</em> it?</p>
<p><strong>Level 2 — tools.</strong> G2: the Pod-level <code>securityContext</code> covers <code>runAsNonRoot</code> and <code>seccompProfile</code> (a system-call filter); the container level covers <code>capabilities</code> and <code>allowPrivilegeEscalation</code>. G3: with a read-only disk, every place the app writes needs an <code>emptyDir</code> (temporary folder). G5–G6: Role + RoleBinding inside the namespace; <code>resourceNames</code> to point at exactly one ConfigMap. G7–G8: one deny-all policy, one DNS policy, then one policy per app. G10: three kinds of container, a prefix ending in <code>@</code>, <code>Deny</code>. Without a cluster yet, pin with the sample digest: <code>docker.io/library/busybox@sha256:</code> followed by <code>ab</code> repeated 32 times; drill A replaces exactly this pattern with the real digest.</p>
<p><strong>Level 3 — close to the answer.</strong></p>
<pre><code class="language-yaml"># Pod template, inside spec
      serviceAccountName: labflow-api
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile:
          type: RuntimeDefault
# each container
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
# deny-all policy: select every Pod, name both directions, give no rule
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">default-deny</span><span class="lz-d">Selects every Pod, allows nothing. Everything breaks now, name lookup too.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">allow-dns</span><span class="lz-d">Open egress to CoreDNS on port 53, both UDP and TCP.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Egress of the callers</span><span class="lz-d">web, api, worker declare where they may connect.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Ingress of the receivers</span><span class="lz-d">web, api, postgres, redis declare who may call them.</span></div></div>

<h3>7. Break it on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> (context <code>kind-labflow</code>), kind 0.24.0 or newer (the release that started enforcing NetworkPolicy out of the box), Kubernetes 1.30 or newer (ValidatingAdmissionPolicy is stable), and a <code>myfix</code> that scores 10/10. The digest in the solution is a sample <code>abab…</code> that no image has, so you replace it with the real digest of <code>busybox:1.36</code>.</p>
<p><strong>Drill A — bring up the locked version.</strong> The order is deliberate: namespace and fences first, app second.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
N=labflow-lab8
P=chay/k8s-8-5-lab
F=$P/myfix
docker pull busybox:1.36
D=$(docker inspect --format '{{index .RepoDigests 0}}' busybox:1.36 | cut -d@ -f2); echo "$D"
sed -i.bak "s|sha256:[ab]&#92;{64&#92;}|$D|" $F/workloads.yaml &amp;&amp; rm $F/workloads.yaml.bak
k apply -f $F/namespace.yaml
k -n $N create secret generic labflow-db --from-literal=DB_PASSWORD=for-learning-only
k apply -f $F/rbac.yaml -f $F/netpol.yaml -f $F/policy.yaml
k apply -f $F/services.yaml -f $F/workloads.yaml
k apply -f $P/extra/edge.yaml
k -n $N get deployment,pod
k -n kube-system get pod -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>echo</code> prints a string starting with <code>sha256:</code>; no <code>apply</code> prints a Pod Security warning; the five Deployments reach READY 1/1; the last command lists the CoreDNS Pods (so the label <code>k8s-app=kube-dns</code> is right for your cluster). <strong>Done when:</strong> every Pod in <code>labflow-lab8</code> is Running 1/1. If a Pod sits in <code>CreateContainerConfigError</code>, read <code>describe</code>: usually a missing Secret or UID.</p></div>
<p><strong>Drill B — let the cluster answer the expectation table.</strong> This program does not touch the cluster; it only turns <code>expect.json</code> into commands for you to type. Its comments say which answer to expect (<code>in "web"</code> means it prints “web”; <code>lỗi hoặc hết giờ</code> means error or timeout).</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/03-lenh-kiem.mjs</code></pre>
<div class="out"># RBAC: mỗi dòng phải in đúng chữ ghi sau dấu #
k auth can-i patch deployments -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # yes
k auth can-i create services -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # yes
k auth can-i update configmaps -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # yes
k auth can-i get secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i create rolebindings -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i create pods --subresource=exec -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i get secrets -n kube-system --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i list pods -n labflow-lab8 --as=thu --as-group=labflow-interns   # yes
k auth can-i get pods --subresource=log -n labflow-lab8 --as=thu --as-group=labflow-interns   # yes
k auth can-i list deployments -n labflow-lab8 --as=thu --as-group=labflow-interns   # yes
k auth can-i list secrets -n labflow-lab8 --as=thu --as-group=labflow-interns   # no
k auth can-i create pods --subresource=exec -n labflow-lab8 --as=thu --as-group=labflow-interns   # no
k auth can-i delete deployments -n labflow-lab8 --as=thu --as-group=labflow-interns   # no
k auth can-i get configmaps/labflow-notify -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-worker   # yes
k auth can-i get configmaps/other -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-worker   # no
k auth can-i list secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-worker   # no
k auth can-i list secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-api   # no
k auth can-i list secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:default   # no
# Mạng: chỉ các đường giữa Pod có máy chủ đang nghe
k -n labflow-lab8-edge exec gateway -- wget -qO- -T 3 http://web.labflow-lab8:8080   # in "web"
k -n labflow-lab8 exec deploy/web -- wget -qO- -T 3 http://api:3000   # in "api"
k -n labflow-lab8 exec deploy/api -- wget -qO- -T 3 http://postgres:5432   # in "postgres"
k -n labflow-lab8 exec deploy/api -- wget -qO- -T 3 http://redis:6379   # in "redis"
k -n labflow-lab8 exec deploy/worker -- wget -qO- -T 3 http://postgres:5432   # in "postgres"
k -n labflow-lab8 exec deploy/worker -- wget -qO- -T 3 http://redis:6379   # in "redis"
k -n labflow-lab8-edge exec stranger -- wget -qO- -T 3 http://web.labflow-lab8:8080   # lỗi hoặc hết giờ
k -n labflow-lab8-edge exec gateway -- wget -qO- -T 3 http://api.labflow-lab8:3000   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/web -- wget -qO- -T 3 http://postgres:5432   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/web -- wget -qO- -T 3 http://redis:6379   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/worker -- wget -qO- -T 3 http://api:3000   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/redis -- wget -qO- -T 3 http://postgres:5432   # lỗi hoặc hết giờ</div>
<p>Type the printed commands one by one (the <code>k</code> function exists from drill A), then look from <em>inside</em> the api Pod:</p>
<pre><code class="language-bash">k -n $N exec deploy/api -- id
k -n $N exec deploy/api -- ls /var/run/secrets/kubernetes.io/serviceaccount
k -n $N exec deploy/api -- touch /x
k -n $N exec deploy/api -- grep CapEff /proc/self/status
k -n $N exec deploy/api -- wget -qO- -T 3 http://example.com</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each <code>can-i</code> answers <code>yes</code> or <code>no</code> as in its comment; a “must pass” path prints the service name, a “must be blocked” path times out or errors. Inside the api Pod: <code>id</code> shows UID 10001; <code>ls</code> of the token folder says it does not exist; <code>touch</code> reports a read-only file system; <code>CapEff</code> is all zeros; <code>wget</code> to the outside gets no page. <strong>Done when:</strong> no line differs from the table. If every “must be blocked” path passes, your cluster's CNI is not enforcing NetworkPolicy.</p></div>
<p><strong>Drill C — try to get around.</strong> You are the administrator of the kind cluster, the most powerful person there. Admission must still stop you.</p>
<pre><code class="language-bash">IMG=docker.io/library/busybox@$D
# move 1: a Pod with no hardening
k -n $N run lach-1 --image=$IMG -- sleep 60
# move 2: fully hardened but the image is a tag
k apply -f $P/extra/lach-anh.yaml
# move 3: go around through a Deployment
k -n $N create deployment lach-2 --image=$IMG -- sleep 60
k -n $N get deployment lach-2
k -n $N get events --field-selector reason=FailedCreate
k -n $N delete deployment lach-2
# move 4: a legal Pod borrowing the label app: api
sed "s|sha256:[ab]&#92;{64&#92;}|$D|" $P/extra/gia-mao.yaml | k apply -f -
k -n $N wait --for=condition=Ready pod/gia-mao --timeout=60s
k -n $N exec gia-mao -- wget -qO- -T 3 http://postgres:5432
k -n $N get endpointslices -l kubernetes.io/service-name=api -o yaml
k -n $N get pod gia-mao -o wide
k -n $N delete pod gia-mao</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>lach-1</code> is refused with a reason mentioning Pod Security restricted; <code>lach-anh</code> is refused with the message about the repository or the digest (a newly created policy may need a few seconds to take effect). <code>lach-2</code>: the Deployment <em>is created</em> but READY 0/1, and a <code>FailedCreate</code> event gives the reason. <code>gia-mao</code> <strong>is admitted</strong>, can call postgres, and its address appears in the EndpointSlice (the address list behind a Service) of <code>api</code>. <strong>Done when:</strong> the first three moves create no Pod, and you can explain why the fourth got through.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — NetworkPolicy recognises the app.</strong> It only recognises <em>labels</em>. Whoever can create a Pod in the namespace can stick <code>app: api</code> on it and be trusted like the real api; worse, the Service then sends part of real traffic to the fake Pod. So the right to create Pods (and Deployments) is a powerful right: the table does not give it to interns, while <code>labflow-deployer</code> has it through Deployments, so the CI key must be guarded like a safe key.</p></div>
<h4>Whoever can change a Deployment can get the Secrets</h4>
<p>RBAC checks <em>your API call</em>. It does not check what <em>the Pod you create</em> will load. It is like a cashier who will not hand you the safe key, while you may write work orders and whoever receives your order may open the safe. With the <code>deployer</code> Role of the solution, the holder of the CI key has two ways to run a Pod like the one below: <strong>edit the <code>worker</code> Deployment itself</strong>, or <strong>create a new Deployment</strong> whose <code>selector.matchLabels</code> and Pod template label are both <code>app: worker</code> (the <code>deployer</code> Role has <code>create</code> on <code>deployments</code>).</p>
<p>Not every Deployment can be edited to carry this label. A Deployment's <code>spec.selector</code> is <strong>immutable</strong> (it cannot change after creation), and the Pod template labels must match it. For example, the <code>api</code> Deployment selects <code>app: api</code>: if you change its template label to <code>app: worker</code>, the API server refuses because the selector no longer matches. Editing <code>api</code> or <code>web</code> can still load a Secret, but the Pod keeps its old label and so does not get the network path of <code>worker</code>.</p>
<pre><code class="language-yaml"># shortened illustration (not a lab file): the Pod template (spec.template) of the
# edited worker Deployment, or of a new one with selector.matchLabels app: worker
metadata:
  labels:
    app: worker                          # borrows the worker's way out on port 443
spec:
  serviceAccountName: labflow-worker     # any ServiceAccount of the namespace may be chosen
  containers:
    - name: c
      env:
        - name: STOLEN
          valueFrom:
            secretKeyRef:                # the kubelet reads the Secret; the editor needs no get right
              name: labflow-db
              key: DB_PASSWORD</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">patch or create</span><span class="lz-d"><code>patch</code> the <code>worker</code> Deployment, or <code>create</code> a new one labelled <code>app: worker</code>. RBAC allows it: this is exactly the job of CI.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Passes admission</span><span class="lz-d">The Pod still meets restricted, the image is from the allowed repository and pinned by digest.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Loads the Secret</span><span class="lz-d">Through <code>env</code> or a volume, code in the container reads the value.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sends it out</span><span class="lz-d">The label <code>app: worker</code> is allowed by NetworkPolicy to the Internet on port 443.</span></div></div>
<p>In the same way that person can pick <strong>any ServiceAccount</strong> of the namespace for the Pod and use all of its rights. Check both halves of this fact on your cluster:</p>
<pre><code class="language-bash">AS=--as=system:serviceaccount:labflow-lab8:labflow-deployer
k auth can-i get secrets -n labflow-lab8 $AS         # no
k auth can-i patch deployments -n labflow-lab8 $AS   # yes</code></pre>
<div class="callout danger"><p><strong>The rule to remember: if the CI key leaks, treat every Secret of that namespace as leaked.</strong> Rotate both the CI key and the Secrets, not only the CI key. To narrow it: keep the app with important Secrets in a namespace this CI cannot deploy to; use GitOps so CI holds no cluster key (then the right to merge into Git is the powerful one and needs a reviewer); add admission rules limiting which Secrets and ServiceAccount each Deployment may use. The four layers of this lab do none of these three.</p></div>
<p>Clean up. The two policy objects are cluster-scoped, so deleting the namespace does not delete them.</p>
<pre><code class="language-bash">k delete namespace labflow-lab8 labflow-lab8-edge
k delete validatingadmissionpolicybinding labflow-lab8-images
k delete validatingadmissionpolicy labflow-lab8-images</code></pre>

<h3>8. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Gate G1–G10</td><td>Output of <code>01-cham.mjs</code>, 0.4 per passing line</td><td>4</td></tr>
<tr><td>Seven moves blocked</td><td><code>ĐƯỜNG CÒN HỞ: 0/7</code></td><td>1</td></tr>
<tr><td>Permission table on the cluster</td><td>18 <code>can-i</code> commands with answers</td><td>1.5</td></tr>
<tr><td>Network paths on the cluster</td><td>Results for passing and blocked paths</td><td>1.5</td></tr>
<tr><td>Bypass drill</td><td>Four moves: prediction, observation, explanation</td><td>1</td></tr>
<tr><td>Explanation</td><td><code>docs/lab-8.md</code>: one sentence per fix saying “what we lose without it”, and three things still open</td><td>1</td></tr>
</tbody></table>
<p>No cluster yet: at most 6 points (gate, seven moves, explanation). Write clearly “not checked on a cluster”.</p>

<h3>🛠 Project milestone 8 — lock the doors of your topic</h3>
<p>Apply this to the topic you registered in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">opening lesson</a> of the “LabFlow onto Kubernetes” project.</p>
<table><thead><tr><th>Topic</th><th>Sensitive path to lock</th><th>Hard question to answer in the document</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Only api and worker touch data</td><td>Which door do IoT devices send data through, and who authenticates them?</td></tr>
<tr><td>Clinic / court booking</td><td>Reminder CronJob: out to the Internet, into the database</td><td>Do reminder logs expose phone numbers, and who can read them?</td></tr>
<tr><td>ShopFlow</td><td>Order worker calling a payment gateway</td><td>Can you allow only the provider when they change IP addresses?</td></tr>
<tr><td>Mini LMS</td><td>Grading worker running strangers' code</td><td>What can a malicious submission do inside the grading Pod?</td></tr>
<tr><td>IoT</td><td>API receiving packets from outside</td><td>If the API is taken over, can it change alert thresholds?</td></tr>
<tr><td>Your own topic</td><td>At least one entry path, one data store, one background job</td><td>Pose one question and answer it</td></tr>
</tbody></table>
<p><strong>Deliverables:</strong> a <code>security/</code> folder holding all <code>.yaml</code> of one namespace; <em>your</em> <code>security/expect.json</code> shaped like the one in section 4 (at least 8 permission rows and 10 network rows, of which at least 4 must be blocked); <code>docs/mile-8.md</code> with: three imagined attackers, what each can do, and the risk you accept. Run the very same lab gate, passing your expectation file as the second argument:</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/01-cham.mjs security security/expect.json
node chay/k8s-8-5-lab/03-lenh-kiem.mjs security/expect.json</code></pre>
<p><strong>How far a 10/10 reaches.</strong> The gate grades the Pods of Deployment, StatefulSet, Job and CronJob. On the following it <strong>stops with an error</strong>; check that part by hand and note it:</p>
<ul><li>A kind outside its lists, including <strong>DaemonSet, bare Pod, ReplicaSet</strong>, and also a <code>Secret</code> manifest (do not keep one in <code>security/</code>).</li><li>A namespaced object that does not state the right <code>namespace</code>; a <code>.yml</code> file or a subfolder.</li><li><code>matchExpressions</code>, named ports, <code>endPort</code>, an entry in <code>ports</code> without a numeric port (a rule with no <code>ports</code> at all is accepted and means every port), a namespace label other than <code>kubernetes.io/metadata.name</code>, IPv6.</li><li>A RoleBinding that points to a role not in the folder (such as the built-in <code>view</code>, <code>edit</code>), a subject of kind <code>User</code>, <code>aggregationRule</code>, a resource name missing from <code>GROUPS</code>.</li><li>Sysctls, SELinux, AppArmor, procMount, Windows, a hand-made token volume, a probe with <code>host</code>; some filters of admission policies, the CEL operator <code>in</code> and unknown CEL functions.</li></ul>
<p>Try it: the next program copies the solution to a temporary folder, adds one thing, and shows whether the gate stops or answers.</p>
<p><code>chay/k8s-8-5-lab/05-ngoai-pham-vi.mjs</code></p>
<pre><code class="language-javascript">// node 05-ngoai-pham-vi.mjs — add one thing to a copy of the solution: does the gate stop, or answer?
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { HEADER, open, can } from './sz.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const meta = (name) =&gt; ({ name, namespace: 'labflow-lab8' });
const root = { containers: [{ name: 'c', image: 'x', securityContext: { privileged: true } }] };
const policy = (spec) =&gt; ({ kind: 'NetworkPolicy', metadata: meta('extra'), spec: { podSelector: {}, ...spec } });
const binding = (roleKind, role) =&gt; ({ kind: 'RoleBinding', metadata: meta('extra'),
  subjects: [{ kind: 'ServiceAccount', name: 'labflow-deployer', namespace: 'labflow-lab8' }],
  roleRef: { kind: roleKind, name: role } });

function withExtra(file, objects, ask = () =&gt; 'accepted') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab8-'));
  fs.cpSync(&#96;&#36;{here}solution&#96;, dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), objects.map((o) =&gt; yaml.dump(o)).join('---&#92;n'));
  try {
    return ask(open(dir, &#96;&#36;{here}expect.json&#96;));
  } catch (e) {
    return &#96;STOP  &#36;{e.message.replace('outside the simulation: ', '')}&#96;;
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
}

console.log(HEADER);
const cases = [
  ['privileged DaemonSet', [{ kind: 'DaemonSet', metadata: meta('agent'), spec: { template: { spec: root } } }]],
  ['bare Pod', [{ kind: 'Pod', metadata: meta('debug'), spec: root }]],
  ['named port', [policy({ ingress: [{ ports: [{ port: 'http' }] }] })]],
  ['endPort', [policy({ egress: [{ ports: [{ port: 1, endPort: 65535 }] }] })]],
  ['namespace label "team"', [policy({ ingress: [{ from: [{ namespaceSelector: { matchLabels: { team: 'a' } } }] }] })]],
  ['binding to built-in "edit"', [binding('ClusterRole', 'edit')]],
];
for (const [label, objects] of cases) console.log(&#96;&#36;{label}: &#36;{withExtra('extra.yaml', objects)}&#96;);
console.log(&#96;file named extra.yml: &#36;{withExtra('extra.yml', [policy({})])}&#96;);

const role = { kind: 'Role', metadata: meta('ingress-editor'),
  rules: [{ apiGroups: ['networking.k8s.io'], resources: ['ingresses'], verbs: ['patch'] }] };
const ask = (action) =&gt; (lab) =&gt; &#96;&#36;{can(lab, 'sa:labflow-deployer', action)}&#96;;
const grant = [role, binding('Role', 'ingress-editor')];
console.log(&#96;can patch ingresses: &#36;{withExtra('extra.yaml', grant, ask('patch ingresses'))}&#96;);
console.log(&#96;can patch widgets: &#36;{withExtra('extra.yaml', grant, ask('patch widgets'))}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-8-5-lab/05-ngoai-pham-vi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
privileged DaemonSet: STOP  kind DaemonSet (agent)
bare Pod: STOP  kind Pod (debug)
named port: STOP  named or missing port in NetworkPolicy extra
endPort: STOP  endPort in NetworkPolicy extra
namespace label "team": STOP  namespace label "team" in NetworkPolicy extra (only kubernetes.io/metadata.name is known)
binding to built-in "edit": STOP  RoleBinding extra points to ClusterRole edit, which is not in the folder
file named extra.yml: STOP  extra.yml would not be read (only *.yaml directly in the folder)
can patch ingresses: true
can patch widgets: STOP  unknown resource "widgets" (add it to GROUPS with its apiGroup)</div>
<div class="callout danger"><p><strong>What it skips silently — a 10/10 does NOT cover:</strong></p><ul><li>The content of <code>Service</code>, <code>ConfigMap</code>, <code>Ingress</code>, <code>PersistentVolumeClaim</code>, HPA, PodDisruptionBudget, <code>SealedSecret</code>, <code>ExternalSecret</code>: accepted but not read. A wrong Service selector or an Ingress exposing an admin path still scores 10/10.</li><li>A password in a ConfigMap, <code>args</code>, <code>command</code>, or in a variable whose name does not contain upper-case <code>PASSWORD</code>, <code>TOKEN</code>, <code>SECRET</code>, <code>KEY</code> (for example <code>DATABASE_URL</code>).</li><li>Which Pod loads which Secret, and who can change that Pod (section 7).</li><li>Every permission and network path you did not write as a line in <code>expect.json</code>.</li><li>What already exists on the cluster but not in the folder: other bindings, policies, webhooks.</li><li>An <code>ipBlock</code> may overlap the Pod address range on a real cluster; the simulation applies it only to addresses written as <code>ip:</code>. A Service port that differs from <code>targetPort</code> is not considered either.</li><li>Misspelled field names (ask the API server with <code>k apply --dry-run=server</code>); a <code>resource/x</code> outside a few familiar subresources is read as the object named <code>x</code>.</li><li>Whether the image exists, whether the container starts, whether the CNI enforces the policy.</li></ul></div>
<h4>G3 on a real topic: PostgreSQL, Redis and Node are not busybox</h4>
<p>The lab uses busybox stand-ins, so setting UID 10001 is enough. Real images differ: a read-only root disk takes away places they write to, and an unfamiliar UID loses access to the volume. Take three steps:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Use a UID the image supports</span><span class="lz-d">Ask the image with <code>id</code>. Write the numbers in <code>runAsUser</code>, <code>runAsGroup</code>.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Open the right writable places</span><span class="lz-d">A PVC for data, with <code>fsGroup</code> so that group can write; <code>emptyDir</code> for <code>/tmp</code> and runtime folders.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Deploy for real</span><span class="lz-d">Watch the Pod become Ready. If not, read <code>k logs --previous</code>.</span></div></div>
<table><thead><tr><th>Image tried</th><th>UID:GID in the image</th><th>Places it must write</th></tr></thead><tbody>
<tr><td><code>postgres:17</code></td><td>999:999</td><td><code>/var/lib/postgresql/data</code> (PVC), <code>/var/run/postgresql</code>, <code>/tmp</code></td></tr>
<tr><td><code>redis:7-alpine</code></td><td>999:1000</td><td><code>/data</code> when persistence is on</td></tr>
<tr><td><code>node:22-slim</code></td><td>1000:1000</td><td><code>/tmp</code> and every folder your app writes to</td></tr>
</tbody></table>
<p>Measured with Docker under the same limits (<code>--tmpfs</code> plays <code>emptyDir</code>). This does <strong>not</strong> test <code>fsGroup</code>, a PVC or a cluster:</p>
<p><code>chay/k8s-8-5-lab/06-anh-that.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Real images under the same limits as G3: foreign or supported UID, read-only root disk, no capability.
# Docker only: --tmpfs stands in for emptyDir; it does not test fsGroup or a PVC.
hard="--read-only --cap-drop ALL --security-opt no-new-privileges --network none"
t() { echo "--tmpfs $1:rw,mode=1777"; }

try() { # label, ready-command, docker run arguments...
  local label=$1 ready=$2; shift 2
  docker rm -fv lab85 &gt;/dev/null 2&gt;&amp;1
  docker run -d --name lab85 $hard "$@" &gt;/dev/null
  for _ in $(seq 30); do
    sleep 1
    [ "$(docker inspect -f '{{.State.Running}}' lab85)" = true ] || break
    docker exec lab85 sh -c "$ready" &gt;/dev/null 2&gt;&amp;1 &amp;&amp; { echo "READY  $label"; docker rm -fv lab85 &gt;/dev/null; return; }
  done
  echo "FAILED $label"
  docker logs lab85 2&gt;&amp;1 | grep -m1 -iE 'read-only|permission denied|could not|error|fatal' | sed 's/^/       /'
  docker rm -fv lab85 &gt;/dev/null
}

for i in postgres:17:postgres redis:7-alpine:redis node:22-slim:node; do
  echo "&#36;{i%:*}: $(docker run --rm --network none --entrypoint id "&#36;{i%:*}" "&#36;{i##*:}")"
done

PG="-e POSTGRES_PASSWORD=for-learning-only -e PGDATA=/var/lib/postgresql/data/pgdata"
pg="pg_isready -h 127.0.0.1 -U postgres"
try "postgres uid 10001, no writable place" "$pg" --user 10001:10001 $PG postgres:17
try "postgres uid 999, no writable place" "$pg" --user 999:999 $PG postgres:17
try "postgres uid 10001, data + /tmp + /var/run/postgresql" "$pg" --user 10001:10001 $PG &#92;
  $(t /var/lib/postgresql/data) $(t /tmp) $(t /var/run/postgresql) postgres:17
try "postgres uid 999, data + /tmp + /var/run/postgresql" "$pg" --user 999:999 $PG &#92;
  $(t /var/lib/postgresql/data) $(t /tmp) $(t /var/run/postgresql) postgres:17
# same server as above, but the ready check does not name a database user
try "postgres uid 10001, same places, pg_isready without -U" "pg_isready -h 127.0.0.1" --user 10001:10001 $PG &#92;
  $(t /var/lib/postgresql/data) $(t /tmp) $(t /var/run/postgresql) postgres:17

# the redis image declares VOLUME /data, so Docker creates that volume itself, owned by uid 999
try "redis uid 10001, appendonly, volume owned by uid 999" "redis-cli ping | grep PONG" --user 10001:10001 &#92;
  redis:7-alpine redis-server --appendonly yes
try "redis uid 999, appendonly, volume owned by uid 999" "redis-cli ping | grep PONG" --user 999:1000 &#92;
  redis:7-alpine redis-server --appendonly yes

js="require('fs').writeFileSync('/tmp/x','1');require('http').createServer((q,s)=&gt;s.end()).listen(3000)"
get="node -e &#92;"fetch('http://127.0.0.1:3000').catch(()=&gt;process.exit(1))&#92;""
try "node uid 1000, app writes /tmp, no emptyDir" "$get" --user 1000:1000 node:22-slim node -e "$js"
try "node uid 1000, app writes /tmp, with emptyDir" "$get" --user 1000:1000 $(t /tmp) node:22-slim node -e "$js"</code></pre>
<pre><code class="language-bash">bash chay/k8s-8-5-lab/06-anh-that.sh</code></pre>
<div class="out">postgres:17: uid=999(postgres) gid=999(postgres) groups=999(postgres),101(ssl-cert)
redis:7-alpine: uid=999(redis) gid=1000(redis) groups=1000(redis),1000(redis)
node:22-slim: uid=1000(node) gid=1000(node) groups=1000(node)
FAILED postgres uid 10001, no writable place
       chmod: changing permissions of '/run/postgresql': Read-only file system
FAILED postgres uid 999, no writable place
       chmod: changing permissions of '/run/postgresql': Read-only file system
READY  postgres uid 10001, data + /tmp + /var/run/postgresql
READY  postgres uid 999, data + /tmp + /var/run/postgresql
FAILED postgres uid 10001, same places, pg_isready without -U
FAILED redis uid 10001, appendonly, volume owned by uid 999
       1:M 08 Dec 2026 20:33:32.318 # Can't open or create append-only dir appendonlydir: Permission denied
READY  redis uid 999, appendonly, volume owned by uid 999
FAILED node uid 1000, app writes /tmp, no emptyDir
       Error: EROFS: read-only file system, open '/tmp/x'
READY  node uid 1000, app writes /tmp, with emptyDir</div>
<p>Two things to notice. UID 10001 can still run <code>postgres:17</code> when every writable place is open to everyone, but <code>pg_isready</code> without <code>-U</code> reports failure because that UID has no user name; a readinessProbe written that way keeps the Pod at 0/1 although the server is ready. And with Redis, a volume owned by UID 999 cannot be written by UID 10001. A skeleton for PostgreSQL (not run on a cluster; version 18 moved the data mount to <code>/var/lib/postgresql</code>):</p>
<pre><code class="language-yaml"># inside the Pod template of the postgres StatefulSet
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 999
    runAsGroup: 999
    fsGroup: 999                   # the group that may write to the PVC
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: postgres               # image, POSTGRES_PASSWORD from a Secret: keep what you have
      env:
        - name: PGDATA             # a subfolder, so lost+found at the volume root is not in the way
          value: /var/lib/postgresql/data/pgdata
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }
      readinessProbe:
        exec: { command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"] }
      volumeMounts:
        - { name: data, mountPath: /var/lib/postgresql/data }
        - { name: run, mountPath: /var/run/postgresql }
        - { name: tmp, mountPath: /tmp }
  volumes:                         # "data" comes from volumeClaimTemplates
    - { name: run, emptyDir: {} }
    - { name: tmp, emptyDir: {} }</code></pre>
<p>Not every volume type applies <code>fsGroup</code> (<code>hostPath</code> does not), so only a Ready Pod on your cluster is proof. Real images also mean the image gate (G10) must allow exactly those repositories.</p>
<p>If the gate stops with an error, check that part by hand and note it. <strong>Done when:</strong> the gate prints <code>10/10</code> for your topic (or you state which part it cannot grade); every Pod using a real image becomes Ready (or you state that you have not deployed it); <code>03-lenh-kiem.mjs security/expect.json</code> produces your <code>can-i</code> commands and you have run them on a cluster (or stated that you have not). The network commands of <code>03</code> are generated only for LabFlow's four names and ports; for another topic edit the <code>listening</code> variable.</p>

<h3>🚀 Extra challenges</h3>
<ul><li>Add an 8th move to <code>02-ke-xau.mjs</code>: a Pod with the fake label <code>app: api</code> calling postgres. Then decide which layer could stop it.</li><li>Write another ValidatingAdmissionPolicy refusing a Pod that uses <code>labflow-worker</code> while its <code>app</code> label is not <code>worker</code>; test it on the cluster.</li><li>Add image signing and signature verification at admission, following lesson 8.4.</li><li>Put <code>01-cham.mjs</code> into CI so a pull request that opens a layer turns red.</li></ul>

<h3>9. How cuongthai.com does this, and when you do not need it</h3>
<p>cuongthai.com runs Docker Compose on a single VPS and does not use Kubernetes yet. Much of the spirit of this lab works in Compose right away (a shortened excerpt that still lacks the settings to really run; not run in the lesson):</p>
<p><code>chay/k8s-8-5-lab/extra/compose.yml</code></p>
<pre><code class="language-yaml">services:
  api:
    image: ghcr.io/your-name/labflow-api:1.0
    user: "10001:10001"
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    networks: [front, data]
  postgres:
    image: postgres:17
    networks: [data]
networks:
  front: {}
  data:
    internal: true</code></pre>
<p><code>user</code>, <code>read_only</code>, <code>cap_drop</code>, <code>no-new-privileges</code> correspond to Pod Security; an <code>internal</code> network has no route outside and postgres sits only on it, a coarser split than NetworkPolicy. Compose has no counterpart of RBAC or admission: whoever can run Docker commands on the machine has almost every power.</p>
<table><thead><tr><th>What really happened</th><th>Which lab layer helps</th><th>Which does not</th></tr></thead><tbody>
<tr><td>10 Oct 2026: tests on a personal machine used the real R2 keys, junk landed in the production bucket</td><td>A Secret per namespace and RBAC limiting who can read the real key, including indirectly by deploying a Pod into that namespace</td><td>No layer helps once the real key has been copied to a personal machine</td></tr>
<tr><td>18 Aug 2026: an image built with the wrong Dockerfile, the API returned 502 for about seven minutes</td><td>No layer of chapter 8</td><td>Right repository and right digest can still be a broken image; you need to run the image and a readinessProbe</td></tr>
<tr><td>3 Jul 2026: two deployment processes raced</td><td>RBAC can let only one identity deploy</td><td>One identity can still run two rollouts at once</td></tr>
</tbody></table>
<p>One person, one machine: use the Compose lines above, keep dev keys apart from real keys, and do not expose the database port to the Internet. RBAC, NetworkPolicy and admission pay off once there is a cluster, several people deploying and several apps living together.</p>

<h3>How companies do it</h3>
<p>Roles, policies and namespace labels live in Git and change through pull requests like code, with a separate reviewer for the security part. CI runs rules like G1–G10 before merging. dev, staging and prod are split by namespace or by cluster; developers usually only read production; deployment is done by CI or GitOps, not by hand with <code>kubectl apply</code>. A running cluster is tightened in steps: <code>warn</code> and <code>audit</code> first, read the warnings, then <code>enforce</code>. There are runbooks (response notes) for “the network suddenly vanished” and “the Pod was refused”. Every cluster upgrade reruns the expectation table, and since each Kubernetes release is patched for only about a year, upgrading is regular work.</p>

<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher — “How do RBAC and NetworkPolicy differ?”</strong> Sample: “RBAC decides who may ask the API server to do what. NetworkPolicy decides which Pod may open network connections to which Pod.” Follow-up: with all RBAC removed, can the Pod still call postgres? Yes, that is a network connection and does not go through the API server. Common mistake: believing RBAC blocks packets.</p>
<p><strong>1–2 years — “You enabled default deny and the app died. How do you debug?”</strong> Sample: “Test name resolution first because DNS is often forgotten, then each path, looking at both the caller's egress and the receiver's ingress, and check labels and Pod ports.” Follow-up: why both ends? Each end is isolated independently. Common mistake: deleting all policies and never restoring them.</p>
<p><strong>1–2 years — “A Deployment says created but there is no Pod.”</strong> Sample: “Read the ReplicaSet events: usually admission refused the Pod, for example Pod Security.” Follow-up: why was the Deployment not refused right away? <code>enforce</code> only examines Pods. Common mistake: looking for logs of a Pod that does not exist.</p>
<p><strong>3+ years — “The API is compromised. How far does the damage go and how do you shrink it?”</strong> Sample: “The attacker has everything api has: the database password in its environment and the paths to postgres and redis. I remove the token, block Internet egress, harden the Pod, split database privileges, rotate secrets and watch.” Follow-up: does NetworkPolicy stop data theft? Only the direct paths it controls; data can still leave inside responses to clients. Common mistake: claiming it is “now completely secure”.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<p>Compared with the starter, <code>services.yaml</code> stays the same and the other five files are rewritten. From <code>lab-8-5</code>, create the folders and write each file at the path shown above its block:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-8-5-lab/solution
cp chay/k8s-8-5-lab/starter/services.yaml chay/k8s-8-5-lab/solution/</code></pre>
<p><code>chay/k8s-8-5-lab/solution/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab8
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
    labflow.dev/image-policy: enforce</code></pre>
<p><code>chay/k8s-8-5-lab/solution/workloads.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-web
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # sample digest, replace on your cluster
          command: ["sh", "-c"]
          args: ["echo web &gt; /www/index.html &amp;&amp; exec httpd -f -p 8080 -h /www"]
          ports:
            - containerPort: 8080
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-api
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # sample digest, replace on your cluster
          command: ["sh", "-c"]
          args: ["echo api &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - containerPort: 3000
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: labflow-db
                  key: DB_PASSWORD
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-worker
      automountServiceAccountToken: true
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # sample digest, replace on your cluster
          command: ["sleep", "86400"]
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-postgres
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # sample digest, replace on your cluster
          command: ["sh", "-c"]
          args: ["echo postgres &gt; /www/index.html &amp;&amp; exec httpd -f -p 5432 -h /www"]
          ports:
            - containerPort: 5432
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-redis
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # sample digest, replace on your cluster
          command: ["sh", "-c"]
          args: ["echo redis &gt; /www/index.html &amp;&amp; exec httpd -f -p 6379 -h /www"]
          ports:
            - containerPort: 6379
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}</code></pre>
<p><code>chay/k8s-8-5-lab/solution/rbac.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-web
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-worker
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-postgres
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-redis
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-deployer
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: labflow-lab8
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
  - apiGroups: [""]
    resources: ["services", "configmaps"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: deployer
  namespace: labflow-lab8
subjects:
  - kind: ServiceAccount
    name: labflow-deployer
    namespace: labflow-lab8
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: intern
  namespace: labflow-lab8
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: intern
  namespace: labflow-lab8
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-interns
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: intern
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: worker
  namespace: labflow-lab8
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["labflow-notify"]
    verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: worker
  namespace: labflow-lab8
subjects:
  - kind: ServiceAccount
    name: labflow-worker
    namespace: labflow-lab8
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: worker</code></pre>
<p><code>chay/k8s-8-5-lab/solution/netpol.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: labflow-lab8
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: labflow-lab8
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: labflow-lab8-edge
          podSelector:
            matchLabels:
              app: gateway
      ports:
        - port: 8080
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              - 10.0.0.0/8
              - 172.16.0.0/12
              - 192.168.0.0/16
              - 169.254.0.0/16
      ports:
        - port: 443
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: redis
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 6379</code></pre>
<p><code>chay/k8s-8-5-lab/solution/policy.yaml</code></p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: labflow-lab8-images
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  variables:
    - name: images
      expression: &gt;-
        object.spec.containers.map(c, c.image)
        + (has(object.spec.initContainers) ? object.spec.initContainers.map(c, c.image) : [])
        + (has(object.spec.ephemeralContainers) ? object.spec.ephemeralContainers.map(c, c.image) : [])
  validations:
    - expression: "variables.images.all(i, i.startsWith('docker.io/library/busybox@'))"
      message: "image from a repository that is not allowed"
    - expression: "variables.images.all(i, i.matches('@sha256:[a-f0-9]{64}$'))"
      message: "image not pinned by digest"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: labflow-lab8-images
spec:
  policyName: labflow-lab8-images
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.dev/image-policy: enforce</code></pre>
<p>Also copy the three helper files used on the cluster (section 7):</p>
<p><code>chay/k8s-8-5-lab/extra/edge.yaml</code></p>
<pre><code class="language-yaml"># Test Pods standing outside LabFlow: the real front door and a stranger.
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab8-edge
---
apiVersion: v1
kind: Pod
metadata:
  name: gateway
  namespace: labflow-lab8-edge
  labels:
    app: gateway
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: stranger
  namespace: labflow-lab8-edge
  labels:
    app: stranger
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]</code></pre>
<p><code>chay/k8s-8-5-lab/extra/lach-anh.yaml</code></p>
<pre><code class="language-yaml"># Passes Pod Security, but the image is a tag: only the image gate can stop it.
apiVersion: v1
kind: Pod
metadata:
  name: lach-anh
  namespace: labflow-lab8
  labels:
    app: toolbox
spec:
  terminationGracePeriodSeconds: 5
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "600"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]</code></pre>
<p><code>chay/k8s-8-5-lab/extra/gia-mao.yaml</code></p>
<pre><code class="language-yaml"># A perfectly legal Pod that borrows the label app: api.
apiVersion: v1
kind: Pod
metadata:
  name: gia-mao
  namespace: labflow-lab8
  labels:
    app: api
spec:
  terminationGracePeriodSeconds: 5
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab
      command: ["sleep", "600"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]</code></pre>
<p>The grading result:</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/01-cham.mjs chay/k8s-8-5-lab/solution
node chay/k8s-8-5-lab/02-ke-xau.mjs chay/k8s-8-5-lab/solution
node chay/k8s-8-5-lab/04-doc-yaml.mjs starter solution extra</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
ĐẠT  G1 namespace ép mức restricted
ĐẠT  G2 mọi mẫu Pod đạt restricted
ĐẠT  G3 UID số khác 0 và đĩa gốc chỉ đọc
ĐẠT  G4 mỗi workload một ServiceAccount, token chỉ nơi cần
ĐẠT  G5 không ClusterRoleBinding, không dấu *
ĐẠT  G6 bảng quyền 18/18 đúng
ĐẠT  G7 chặn mặc định hai chiều, không policy nào chọn hụt
ĐẠT  G8 bảng đường mạng 20/20 đúng
ĐẠT  G9 không mật khẩu viết thẳng trong manifest
ĐẠT  G10 cửa nhận ảnh: ảnh của bạn qua, ảnh xấu bị từ chối
ĐIỂM CỬA KIỂM: 10/10</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
Giả định: kẻ xấu đã chạy được lệnh trong Pod api; với hai đòn cuối, giả định thêm là họ có quyền tạo Pod.
1. CHẶN Dùng token trong Pod đọc mọi Secret
2. CHẶN Cầm socket Docker hoặc thư mục của node
3. CHẶN Ghi tệp lạ vào đĩa gốc của container
4. CHẶN Gửi dữ liệu ra một máy lạ trên Internet
5. CHẶN Hỏi địa chỉ metadata của cloud
6. CHẶN Dựng thêm Pod privileged trong namespace
7. CHẶN Chạy ảnh lạ trong namespace
ĐƯỜNG CÒN HỞ: 0/7
Vẫn làm được vì chính app cần:
- api → postgres:5432: QUA
- api → redis:6379: QUA
- đọc DB_PASSWORD trong biến môi trường của chính mình: CÓ</div>
<p>Read the end of the second result carefully: after locking, an attacker already inside api can <strong>still</strong> reach the data and read api's own password. Four layers shrink the damage; they do not erase it. Keeping the attacker out in the first place is the job of the application code (course <a href="/courses/web-security">Web security</a>).</p>
<p><strong>What stays open after 10/10</strong> (use it for the “Explanation” line of the rubric, but in your own words and with your own points):</p>
<ul><li>An attacker holding api still reads api's password and reaches the data.</li><li><strong>If the CI key leaks, treat the Secrets of the whole namespace as leaked</strong>, although <code>can-i get secrets</code> says <code>no</code> (section 7).</li><li>Whoever can create a Deployment can borrow another app's label and ServiceAccount; whoever can only edit one can swap its ServiceAccount but not the labels its selector uses.</li><li>worker may reach any public address on port 443, so that is a way to take data out.</li></ul>
<p>Reading every YAML file of the lab again:</p>
<div class="out">starter/namespace.yaml: Namespace/labflow-lab8
starter/netpol.yaml: NetworkPolicy/postgres-only-api
starter/policy.yaml: ValidatingAdmissionPolicy/labflow-lab8-images ValidatingAdmissionPolicyBinding/labflow-lab8-images
starter/rbac.yaml: ServiceAccount/labflow-deployer ClusterRole/labflow-all ClusterRoleBinding/labflow-all Role/intern RoleBinding/intern
starter/services.yaml: Service/web Service/api Service/postgres Service/redis
starter/workloads.yaml: Deployment/web Deployment/api Deployment/worker Deployment/postgres Deployment/redis
solution/namespace.yaml: Namespace/labflow-lab8
solution/netpol.yaml: NetworkPolicy/default-deny NetworkPolicy/allow-dns NetworkPolicy/web NetworkPolicy/api NetworkPolicy/worker NetworkPolicy/postgres NetworkPolicy/redis
solution/policy.yaml: ValidatingAdmissionPolicy/labflow-lab8-images ValidatingAdmissionPolicyBinding/labflow-lab8-images
solution/rbac.yaml: ServiceAccount/labflow-web ServiceAccount/labflow-api ServiceAccount/labflow-worker ServiceAccount/labflow-postgres ServiceAccount/labflow-redis ServiceAccount/labflow-deployer Role/deployer RoleBinding/deployer Role/intern RoleBinding/intern Role/worker RoleBinding/worker
solution/services.yaml: Service/web Service/api Service/postgres Service/redis
solution/workloads.yaml: Deployment/web Deployment/api Deployment/worker Deployment/postgres Deployment/redis
extra/compose.yml: Compose services api postgres
extra/edge.yaml: Namespace/labflow-lab8-edge Pod/gateway Pod/stranger
extra/gia-mao.yaml: Pod/gia-mao
extra/lach-anh.yaml: Pod/lach-anh</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — 10/10 means it runs.</strong> In <code>solution/workloads.yaml</code>, delete the <code>volumeMounts</code> and <code>volumes</code> blocks of <code>web</code> and grade again: still 10/10 and 0/7. But the container must write into <code>/www</code> on a read-only disk, so it cannot start. The grader reads text, it runs no container. Avoid it: after hardening, always deploy for real and watch Pods become Ready.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Copy <code>solution</code> (or a passing <code>myfix</code>) to <code>chay/k8s-8-5-lab/thu</code>. In <code>thu/netpol.yaml</code>, in the policy named <code>postgres</code>, change the label under <code>podSelector</code> to <code>app: postgresql</code>. Predict, then run <code>01-cham.mjs</code> on <code>thu</code>.</li><li>Restore. In policy <code>web</code>, add a <code>-</code> before the word <code>podSelector</code> inside <code>from</code> (replace the two spaces right before it with <code>- </code>). Rerun.</li><li>Restore. In <code>thu/policy.yaml</code> change <code>[Deny]</code> to <code>[Warn]</code>. Run <code>01-cham.mjs</code> and <code>02-ke-xau.mjs</code>.</li><li>Restore. In <code>thu/rbac.yaml</code>, add <code>"secrets"</code> to the first <code>resources</code> of Role <code>intern</code>. Grade again.</li></ol><p><strong>Done when:</strong> step 1 prints <code>8/10</code> (G7 and G8 fail); step 2 prints <code>9/10</code> and the line <code>stranger → web:8080 phải CHẶN</code>; step 3 prints <code>9/10</code> (G10) and <code>ĐƯỜNG CÒN HỞ: 1/7</code>; step 4 prints <code>9/10</code> with <code>bảng quyền 17/18 đúng</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Least privilege</span><span class="v">Grant only what the job needs.</span></div><div class="kv"><span class="k">Default deny</span><span class="v">Block everything first, then open paths one by one.</span></div><div class="kv"><span class="k">Restricted</span><span class="v">The strictest level of the Pod Security Standards.</span></div><div class="kv"><span class="k">Admission control</span><span class="v">The checkpoint after authorisation and before storage.</span></div><div class="kv"><span class="k">Digest</span><span class="v">An identifier of exactly one image that cannot be moved.</span></div><div class="kv"><span class="k">Defence in depth</span><span class="v">When one layer fails another still holds.</span></div><div class="kv"><span class="k">Blast radius</span><span class="v">What is lost when one component is taken over.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>Write the expectation table first, with both what must work and what must be blocked.</li><li>RBAC, admission, securityContext and NetworkPolicy block four different things; none replaces another.</li><li>A selector that matches nothing raises no error, so test the forbidden paths yourself.</li><li>The right to create or change Pods (also through a Deployment) is powerful: it can pick ServiceAccounts and load the Secrets of the namespace, and the right to create can also borrow another app's labels.</li><li>A green gate does not prove the app runs or the cluster enforces; only a real cluster answers.</li><li>After locking, you must still be able to say what remains open.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">RBAC — kubernetes.io</span><span class="lc-sub">How to write Roles, bindings and resourceNames, and which rights need care.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸</span>
  <span class="lc-body"><span class="lc-title">Network Policies — kubernetes.io</span><span class="lc-sub">Isolation rules, AND/OR in from and to, and what NetworkPolicy does not do.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Pod Security Standards — kubernetes.io</span><span class="lc-sub">The full list of baseline and restricted checks.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy — kubernetes.io</span><span class="lc-sub">Writing admission rules in CEL, bindings and validationActions.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real failure write-ups, including Reddit on 14 March 2023.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · 🧪 Lab chương 8 + 🛠 Mốc dự án 8</span>
<h2>Một cụm chỉ được khoá khi bạn đã thử mở nó và không mở được</h2>
<p class="lead">Bạn nhận bộ manifest (tệp mô tả đối tượng) của LabFlow đang “chạy được” nhưng mở toang. Bạn siết bốn lớp: ai được làm gì, Pod được quyền gì, ai gọi được ai, ảnh nào được vào. Cửa kiểm phải từ 0/10 lên 10/10, mà app vẫn thông những đường nó cần. Sau đó bạn phá thử trên cụm của mình và làm Mốc dự án 8.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3 — Quyền tối thiểu</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">Docker 6.4 — Chạy một container cho an toàn</a> và <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Chuỗi cung ứng</a>: chỉ cấp đúng quyền cần dùng, không chạy bằng root (tài khoản toàn quyền), và biết trong ảnh có gì. Lab này không giảng lại. Nó bắt bạn viết các ý đó thành đối tượng trên cụm và chứng minh bằng kết quả chạy.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1 RBAC</a> (phân quyền theo vai), <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2 NetworkPolicy</a> (luật “ai gọi được ai”), <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3 Pod Security</a> (chuẩn an toàn cho Pod), <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">8.4 Ảnh và cửa nhận</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>

<h3>1. Bối cảnh — một tuần trước buổi bảo vệ đồ án</h3>
<p>Tình huống giả định: nhóm SWP391 đưa LabFlow (app đặt phòng lab) lên cụm. Đêm trước, CI (máy tự dựng và triển khai) báo lỗi 403 “không đủ quyền”, một bạn “sửa nhanh” bằng cách cấp mọi quyền. Một bạn khác gắn socket Docker (cửa điều khiển Docker của máy) vào Pod API để “xem log cho tiện”. Giảng viên sẽ hỏi: nếu API của em bị chiếm thì mất những gì?</p>
<p>Liên tưởng đời thường: chuỗi quán ăn. <strong>RBAC</strong> là thẻ từ chỉ mở đúng phòng. <strong>Pod Security</strong> là nội quy bếp: không ai được mang chìa khoá tổng vào bếp. <strong>NetworkPolicy</strong> là cửa nội bộ chỉ mở cho người có phận sự. <strong>Cửa nhận ảnh</strong> là bảo vệ ở cổng giao hàng: chỉ nhận thùng đúng nhà cung cấp và còn nguyên số niêm phong.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Đóng vai kẻ xấu</span><span class="lz-d">Mô phỏng bảy đòn trên bộ khởi đầu: hở 7/7.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Chấm G1–G10</span><span class="lz-d">Sửa manifest từ 0/10 lên 10/10.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Kiểm trên cụm</span><span class="lz-d">Bảng quyền và bảng đường mạng, kind trả lời.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Thử lách</span><span class="lz-d">Qua cửa bằng đường vòng, ghi lại chỗ còn hở.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Mốc dự án 8</span><span class="lz-d">Làm lại cho đề tài của bạn.</span></div></div>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Bốn lớp khoá do bốn nơi khác nhau thực thi. Khi bị chặn (hoặc không bị chặn), câu hỏi đầu tiên là: lớp nào đang quyết định?</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1. API server — xác thực rồi RBAC</span><span class="lz-v">Bạn là ai? Bạn có được làm việc này không? Không được thì 403.</span></div><div class="lz-layer"><span class="lz-k">2. API server — admission (kiểm soát nhận)</span><span class="lz-v">Trước khi lưu vào etcd (kho trạng thái của cụm): admission controller ServiceAccount quyết định Pod có token (thẻ danh tính) hay không theo <code>automountServiceAccountToken</code>, nếu có thì tự thêm volume token vào Pod spec; rồi Pod Security Admission và ValidatingAdmissionPolicy xét nội dung Pod.</span></div><div class="lz-layer"><span class="lz-k">3. kubelet và container runtime trên node</span><span class="lz-v">Áp UID, capability (mẩu quyền của root), đĩa chỉ đọc khi tạo container; gắn các volume có trong Pod spec (kể cả volume token, nếu tầng 2 đã thêm). Tầng này không quyết định Pod có token hay không.</span></div><div class="lz-layer"><span class="lz-k">4. CNI plugin (phần mềm mạng của cụm)</span><span class="lz-v">Thực thi NetworkPolicy trên từng kết nối. API server chỉ lưu policy, không chặn gói tin nào.</span></div></div>
<p>Scheduler (bộ xếp chỗ) chọn node, controller manager (các vòng điều hoà) tạo Pod từ Deployment; kube-proxy lo đường tới Service và CoreDNS trả lời tên. Không thành phần nào trong số này tự bảo vệ app thay bạn.</p>

<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Giữ nguyên các tên sau, vì máy chấm đọc đúng tên: namespace (không gian tên, “phòng riêng” trong cụm) <code>labflow-lab8</code>; năm Deployment <code>web</code>, <code>api</code>, <code>worker</code>, <code>postgres</code>, <code>redis</code> với nhãn <code>app</code> trùng tên; ServiceAccount (tài khoản dịch vụ, danh tính cho chương trình) của CI là <code>labflow-deployer</code>; nhóm thực tập sinh là <code>labflow-interns</code>; Secret (bí mật) tên <code>labflow-db</code>, khoá <code>DB_PASSWORD</code>; ConfigMap thông báo mà worker được đọc tên <code>labflow-notify</code>.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody>
<tr><td>G1</td><td>Namespace có nhãn <code>enforce=restricted</code> (chặn) và <code>warn=restricted</code> (cảnh báo)</td><td>8.3</td></tr>
<tr><td>G2</td><td>Mọi mẫu Pod đạt mức restricted (mức chặt nhất)</td><td>8.3</td></tr>
<tr><td>G3</td><td>UID (số người dùng) khác 0 ghi bằng số; đĩa gốc chỉ đọc</td><td>8.3</td></tr>
<tr><td>G4</td><td>Mỗi workload (loại tải: Deployment…) một ServiceAccount; chỉ <code>worker</code> được gắn token</td><td>8.1</td></tr>
<tr><td>G5</td><td>Không ClusterRoleBinding (cấp quyền toàn cụm), không dấu <code>*</code></td><td>8.1</td></tr>
<tr><td>G6</td><td>Đúng cả 18 dòng của bảng quyền trong <code>expect.json</code></td><td>8.1</td></tr>
<tr><td>G7</td><td>Có policy chặn hết cả hai chiều; không policy nào chọn hụt (không khớp Pod nào)</td><td>8.2</td></tr>
<tr><td>G8</td><td>Đúng cả 20 dòng của bảng đường mạng: 10 đường phải qua, 10 đường phải bị chặn</td><td>8.2</td></tr>
<tr><td>G9</td><td>Không mật khẩu viết thẳng trong manifest</td><td>4.2</td></tr>
<tr><td>G10</td><td>Cửa nhận cho ảnh của bạn qua, từ chối năm kiểu ảnh xấu; ảnh ghim bằng digest (mã băm nội dung)</td><td>8.4</td></tr>
</tbody></table>
<p>Đây là <strong>luật của đề lab</strong> để máy chấm được. Ví dụ, Pod Security không hề bắt đĩa gốc chỉ đọc; G3 là luật nhóm tự đặt thêm.</p>
<div class="callout warn"><p><strong>Đọc bảng quyền cho đúng:</strong> dòng <code>sa:labflow-deployer get secrets</code> = <code>no</code> chỉ nói rằng khoá của CI không <em>đọc Secret qua API</em>. Nó <strong>không</strong> nói CI không lấy được mật khẩu: CI sửa được Deployment, và Pod thì nạp được Secret. Mục 7 giải thích.</p></div>
<p>Sơ đồ các đường mạng được phép (mọi đường khác phải bị chặn, trừ tra tên DNS):</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">gateway (namespace labflow-lab8-edge) → web:8080</div><div class="lz-nsub">Cửa trước. Một Pod “người lạ” cùng namespace đó phải bị chặn.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web → api:3000</div><div class="lz-nsub">Web không được chạm thẳng vào dữ liệu.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">api, worker → postgres:5432 và redis:6379</div><div class="lz-nsub">Chỉ hai Pod này được vào kho dữ liệu.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">worker → Internet cổng 443</div><div class="lz-nsub">Để gửi thông báo. Trừ các dải nội bộ và dải 169.254.0.0/16 (nơi có địa chỉ metadata của cloud).</div></div></div></div>

<h3>4. Mã khởi đầu — chép về máy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên và gói js-yaml. Trên Windows, gõ trong Git Bash hoặc WSL. Mọi khối kết quả trong bài là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1) của chương trình trong bài; không khối nào là output của Kubernetes. Riêng khối ảnh thật ở Mốc dự án 8 chạy bằng Docker 29.8.0 trên cùng máy.</p>
<pre><code class="language-bash">mkdir -p lab-8-5/chay/k8s-8-5-lab lab-8-5/tmp
cd lab-8-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-8-5-lab/starter chay/k8s-8-5-lab/extra</code></pre>
<pre><code class="language-text">chay/k8s-8-5-lab/
  sz.mjs  expect.json
  01-cham.mjs  02-ke-xau.mjs  03-lenh-kiem.mjs  04-doc-yaml.mjs
  05-ngoai-pham-vi.mjs  06-anh-that.sh   (dùng ở Mốc dự án 8)
  starter/   namespace.yaml  workloads.yaml  services.yaml  rbac.yaml  netpol.yaml  policy.yaml
  extra/     compose.yml  edge.yaml  lach-anh.yaml  gia-mao.yaml</code></pre>
<p>Để chạy được trên mọi laptop, cả năm “dịch vụ” đều là <code>busybox:1.36</code> đóng thế: web, api, postgres, redis là máy chủ tệp nhỏ trả về tên của mình; worker chỉ ngủ. Chúng <strong>không phải</strong> PostgreSQL hay Redis thật. Lab này luyện hàng rào quanh app, không luyện app. Mật khẩu trong tệp là chữ bịa để làm đề.</p>
<div class="callout danger"><p><strong>Không <code>apply</code> bộ khởi đầu lên cụm nào bạn còn dùng việc khác.</strong> Nó cấp mọi quyền toàn cụm cho hai ServiceAccount. Bộ khởi đầu chỉ để đọc và chấm.</p></div>
<p><code>chay/k8s-8-5-lab/starter/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab8</code></pre>
<p><code>chay/k8s-8-5-lab/starter/workloads.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo web &gt; /www/index.html &amp;&amp; exec httpd -f -p 8080 -h /www"]
          ports:
            - containerPort: 8080
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo api &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - containerPort: 3000
          env:
            - name: DB_PASSWORD
              value: chi-de-hoc
          volumeMounts:
            - name: www
              mountPath: /www
            - name: docker-sock
              mountPath: /var/run/docker.sock
      volumes:
        - name: www
          emptyDir: {}
        - name: docker-sock
          hostPath:
            path: /var/run/docker.sock
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sleep", "86400"]
          securityContext:
            capabilities:
              add: ["NET_ADMIN"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo postgres &gt; /www/index.html &amp;&amp; exec httpd -f -p 5432 -h /www"]
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: c
          image: busybox:1.36
          command: ["sh", "-c"]
          args: ["echo redis &gt; /www/index.html &amp;&amp; exec httpd -f -p 6379 -h /www"]
          ports:
            - containerPort: 6379
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}</code></pre>
<p><code>chay/k8s-8-5-lab/starter/services.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: labflow-lab8
spec:
  selector:
    app: web
  ports:
    - port: 8080
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: labflow-lab8
spec:
  selector:
    app: api
  ports:
    - port: 3000
      targetPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  selector:
    app: redis
  ports:
    - port: 6379
      targetPort: 6379</code></pre>
<p><code>chay/k8s-8-5-lab/starter/rbac.yaml</code></p>
<pre><code class="language-yaml"># "Sửa nhanh" viết đúng đêm CI báo lỗi 403.
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-deployer
  namespace: labflow-lab8
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-all
rules:
  - apiGroups: ["*"]
    resources: ["*"]
    verbs: ["*"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-all
subjects:
  - kind: ServiceAccount
    name: labflow-deployer
    namespace: labflow-lab8
  - kind: ServiceAccount
    name: default
    namespace: labflow-lab8
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-all
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: intern
  namespace: labflow-lab8
rules:
  - apiGroups: ["", "apps"]
    resources: ["pods", "pods/log", "pods/exec", "secrets", "deployments"]
    verbs: ["get", "list", "watch", "create", "delete"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: intern
  namespace: labflow-lab8
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-interns
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: intern</code></pre>
<p><code>chay/k8s-8-5-lab/starter/netpol.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres-only-api
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: postgresql
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 5432</code></pre>
<p><code>chay/k8s-8-5-lab/starter/policy.yaml</code></p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: labflow-lab8-images
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods"]
  validations:
    - expression: "object.spec.containers.all(c, c.image.startsWith('busybox') || c.image.startsWith('docker.io/'))"
      message: "image from a registry that is not allowed"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: labflow-lab8-images
spec:
  policyName: labflow-lab8-images
  validationActions: [Audit]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.dev/image-policy: enforce</code></pre>
<p><code>expect.json</code> là <strong>bảng kỳ vọng</strong>: viết ra trước khi sửa. Nó nói cả việc phải được và việc phải bị chặn. Thiếu một trong hai nửa, bạn không biết mình khoá quá tay hay quá lỏng.</p>
<p><code>chay/k8s-8-5-lab/expect.json</code></p>
<pre><code class="language-json">{
  "namespace": "labflow-lab8",
  "needsToken": ["worker"],
  "outside": {
    "gateway": { "ns": "labflow-lab8-edge", "labels": { "app": "gateway" } },
    "stranger": { "ns": "labflow-lab8-edge", "labels": { "app": "stranger" } },
    "toolbox": { "ns": "labflow-lab8", "labels": { "app": "toolbox" } },
    "dns": { "ns": "kube-system", "labels": { "k8s-app": "kube-dns" } }
  },
  "permissions": [
    ["sa:labflow-deployer", "patch deployments", true],
    ["sa:labflow-deployer", "create services", true],
    ["sa:labflow-deployer", "update configmaps", true],
    ["sa:labflow-deployer", "get secrets", false],
    ["sa:labflow-deployer", "create rolebindings", false],
    ["sa:labflow-deployer", "create pods/exec", false],
    ["sa:labflow-deployer", "get secrets kube-system", false],
    ["group:labflow-interns", "list pods", true],
    ["group:labflow-interns", "get pods/log", true],
    ["group:labflow-interns", "list deployments", true],
    ["group:labflow-interns", "list secrets", false],
    ["group:labflow-interns", "create pods/exec", false],
    ["group:labflow-interns", "delete deployments", false],
    ["sa:labflow-worker", "get configmaps/labflow-notify", true],
    ["sa:labflow-worker", "get configmaps/other", false],
    ["sa:labflow-worker", "list secrets", false],
    ["sa:labflow-api", "list secrets", false],
    ["sa:default", "list secrets", false]
  ],
  "flows": [
    ["gateway", "web", 8080, true],
    ["web", "api", 3000, true],
    ["api", "postgres", 5432, true],
    ["api", "redis", 6379, true],
    ["worker", "postgres", 5432, true],
    ["worker", "redis", 6379, true],
    ["worker", "ip:203.0.113.10", 443, true],
    ["web", "dns", "53/UDP", true],
    ["api", "dns", "53/UDP", true],
    ["worker", "dns", "53/UDP", true],
    ["stranger", "web", 8080, false],
    ["gateway", "api", 3000, false],
    ["web", "postgres", 5432, false],
    ["web", "redis", 6379, false],
    ["toolbox", "postgres", 5432, false],
    ["worker", "api", 3000, false],
    ["redis", "postgres", 5432, false],
    ["api", "ip:203.0.113.10", 443, false],
    ["worker", "ip:169.254.169.254", 80, false],
    ["postgres", "ip:203.0.113.10", 443, false]
  ]
}</code></pre>
<p>Bốn chương trình. <code>sz.mjs</code> đọc chính YAML trong thư mục bạn đưa vào rồi áp quy tắc của bốn lớp.</p>
<p><code>chay/k8s-8-5-lab/sz.mjs</code></p>
<pre><code class="language-javascript">// Hàm dùng chung của lab 8: đọc YAML trong một thư mục và áp bốn bộ quy tắc.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const HEADER = 'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy';

const stop = (why) =&gt; { throw new Error(&#96;outside the simulation: &#36;{why}&#96;); };

export function loadDir(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() || e.name.endsWith('.yml')) stop(&#96;&#36;{e.name} would not be read (only *.yaml directly in the folder)&#96;);
  }
  return fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort()
    .flatMap((f) =&gt; yaml.loadAll(fs.readFileSync(path.join(dir, f), 'utf8'))).filter(Boolean);
}

// ---------- Phạm vi: dừng lại thay vì đoán ----------
const WORKLOADS = ['Deployment', 'StatefulSet', 'Job', 'CronJob'];
const CHECKED = [...WORKLOADS, 'Namespace', 'ServiceAccount', 'Role', 'ClusterRole', 'RoleBinding', 'ClusterRoleBinding',
  'NetworkPolicy', 'ValidatingAdmissionPolicy', 'ValidatingAdmissionPolicyBinding'];
// được nhận nhưng KHÔNG được đọc: không cửa nào nói gì về nội dung của chúng
const IGNORED = ['Service', 'ConfigMap', 'PersistentVolumeClaim', 'Ingress', 'HorizontalPodAutoscaler',
  'PodDisruptionBudget', 'SealedSecret', 'ExternalSecret'];
const NAMESPACED = [...WORKLOADS, 'ServiceAccount', 'Role', 'RoleBinding', 'NetworkPolicy'];
const NAME_LABEL = 'kubernetes.io/metadata.name';
const templateOf = (o) =&gt; (o.kind === 'CronJob' ? o.spec.jobTemplate.spec.template : o.spec.template);

function checkSelector(selector, where) {
  if (selector?.matchExpressions) stop(&#96;matchExpressions in &#36;{where}&#96;);
}
function checkPod(spec, where) {
  const unknown = ['sysctls', 'seLinuxOptions', 'appArmorProfile', 'windowsOptions', 'procMount'];
  for (const s of [spec.securityContext, ...containersOf(spec).map((c) =&gt; c.securityContext)]) {
    for (const f of unknown) if (s?.[f] !== undefined) stop(&#96;securityContext.&#36;{f} in &#36;{where}&#96;);
  }
  if (spec.os?.name === 'windows') stop(&#96;Windows Pod in &#36;{where}&#96;);
  if ((spec.volumes ?? []).some((v) =&gt; v.projected?.sources?.some((x) =&gt; x.serviceAccountToken))) stop(&#96;hand-made token volume in &#36;{where}&#96;);
  for (const c of containersOf(spec)) {
    const hooks = [c.livenessProbe, c.readinessProbe, c.startupProbe, c.lifecycle?.postStart, c.lifecycle?.preStop];
    if (hooks.some((h) =&gt; h?.httpGet?.host || h?.tcpSocket?.host)) stop(&#96;probe or hook with "host" in &#36;{where}&#96;);
  }
}
function checkNetworkPolicy(p) {
  const where = &#96;NetworkPolicy &#36;{p.metadata.name}&#96;;
  checkSelector(p.spec.podSelector, where);
  for (const r of [...(p.spec.ingress ?? []), ...(p.spec.egress ?? [])]) {
    for (const x of r.ports ?? []) {
      if (x.endPort !== undefined) stop(&#96;endPort in &#36;{where}&#96;);
      if (typeof x.port !== 'number') stop(&#96;named or missing port in &#36;{where}&#96;);
    }
    for (const peer of [...(r.from ?? []), ...(r.to ?? [])]) {
      checkSelector(peer.podSelector, where);
      checkSelector(peer.namespaceSelector, where);
      const other = Object.keys(peer.namespaceSelector?.matchLabels ?? {}).find((k) =&gt; k !== NAME_LABEL);
      if (other) stop(&#96;namespace label "&#36;{other}" in &#36;{where} (only &#36;{NAME_LABEL} is known)&#96;);
      if (peer.ipBlock &amp;&amp; [peer.ipBlock.cidr, ...(peer.ipBlock.except ?? [])].some((c) =&gt; c.includes(':'))) stop(&#96;IPv6 in &#36;{where}&#96;);
    }
  }
}
function checkScope(all, ns) {
  for (const o of all) {
    const where = &#96;&#36;{o.kind} &#36;{o.metadata?.name}&#96;;
    if (!CHECKED.includes(o.kind) &amp;&amp; !IGNORED.includes(o.kind)) stop(&#96;kind &#36;{o.kind} (&#36;{o.metadata?.name})&#96;);
    if (NAMESPACED.includes(o.kind) &amp;&amp; o.metadata.namespace !== ns) stop(&#96;&#36;{where} must say namespace: &#36;{ns}&#96;);
    if (WORKLOADS.includes(o.kind)) checkPod(templateOf(o).spec, where);
    if (o.kind === 'NetworkPolicy') checkNetworkPolicy(o);
    if (o.aggregationRule) stop(&#96;aggregationRule in &#36;{where}&#96;);
    if ((o.rules ?? []).some((r) =&gt; (r.resources ?? []).some((x) =&gt; x !== '*' &amp;&amp; x.includes('*')))) stop(&#96;partial wildcard in &#36;{where}&#96;);
    if (o.kind.endsWith('RoleBinding')) {
      if ((o.subjects ?? []).some((x) =&gt; x.kind === 'User')) stop(&#96;subject of kind User in &#36;{where}&#96;);
      if (!all.some((r) =&gt; r.kind === o.roleRef.kind &amp;&amp; r.metadata.name === o.roleRef.name)) {
        stop(&#96;&#36;{where} points to &#36;{o.roleRef.kind} &#36;{o.roleRef.name}, which is not in the folder&#96;);
      }
    }
    if (o.kind === 'ValidatingAdmissionPolicy') {
      if (o.spec.matchConditions || o.spec.paramKind) stop(&#96;matchConditions or paramKind in &#36;{where}&#96;);
      const m = o.spec.matchConstraints;
      if (m.objectSelector || m.namespaceSelector || m.excludeResourceRules) stop(&#96;selector or exclude rule in &#36;{where}&#96;);
    }
    if (o.kind === 'ValidatingAdmissionPolicyBinding') {
      const m = o.spec.matchResources ?? {};
      if (o.spec.paramRef || m.objectSelector || m.resourceRules || m.excludeResourceRules) stop(&#96;unsupported filter in &#36;{where}&#96;);
      checkSelector(m.namespaceSelector, where);
    }
  }
}

export function open(dir, expectFile) {
  const expect = JSON.parse(fs.readFileSync(expectFile, 'utf8'));
  const all = loadDir(dir);
  const ns = expect.namespace;
  checkScope(all, ns);
  const of = (kind) =&gt; all.filter((o) =&gt; o.kind === kind);
  // Đối tượng nào mang mẫu Pod đều được đưa về cùng hình dạng như Deployment.
  const workloads = all.filter((o) =&gt; WORKLOADS.includes(o.kind))
    .map((o) =&gt; ({ metadata: o.metadata, spec: { template: { metadata: {}, ...templateOf(o) } } }));
  const endpoints = { ...expect.outside };
  for (const w of workloads) endpoints[w.metadata.name] = { ns, labels: w.spec.template.metadata.labels };
  return { expect, all, ns, of, workloads, endpoints, namespace: of('Namespace').find((n) =&gt; n.metadata.name === ns) };
}
export const containersOf = (spec) =&gt; [...(spec.initContainers ?? []), ...(spec.containers ?? []), ...(spec.ephemeralContainers ?? [])];

// ---------- RBAC: chỉ cộng quyền; một luật khớp là đủ ----------
const GROUPS = {
  '': ['pods', 'services', 'configmaps', 'secrets', 'serviceaccounts', 'persistentvolumeclaims', 'events', 'endpoints', 'namespaces', 'nodes'],
  apps: ['deployments', 'statefulsets', 'daemonsets', 'replicasets'],
  batch: ['jobs', 'cronjobs'],
  'networking.k8s.io': ['ingresses', 'networkpolicies'],
  autoscaling: ['horizontalpodautoscalers'],
  policy: ['poddisruptionbudgets'],
  'discovery.k8s.io': ['endpointslices'],
  'rbac.authorization.k8s.io': ['roles', 'rolebindings', 'clusterroles', 'clusterrolebindings'],
};
export const groupOf = (resource) =&gt; {
  const base = resource.split('/')[0];
  const found = Object.keys(GROUPS).find((g) =&gt; GROUPS[g].includes(base));
  return found ?? stop(&#96;unknown resource "&#36;{base}" (add it to GROUPS with its apiGroup)&#96;);
};
const has = (list = [], v) =&gt; list.includes('*') || list.includes(v);

export function can(lab, who, action) {
  const [kind, name] = who.split(':');
  const [verb, target, ns = lab.ns] = action.split(' ');
  const [resource, object] = resourceAndName(target);
  const group = groupOf(resource);
  if (!['sa', 'group'].includes(kind)) stop(&#96;"&#36;{who}": write sa:&lt;name&gt; or group:&lt;name&gt;&#96;);
  const groups = kind === 'group' ? [name, 'system:authenticated']
    : ['system:serviceaccounts', &#96;system:serviceaccounts:&#36;{lab.ns}&#96;, 'system:authenticated'];
  const mine = (s, b) =&gt; (s.kind === 'Group' &amp;&amp; groups.includes(s.name))
    || (kind === 'sa' &amp;&amp; s.kind === 'ServiceAccount' &amp;&amp; s.name === name &amp;&amp; (s.namespace ?? b.metadata.namespace) === lab.ns);
  return [...lab.of('RoleBinding'), ...lab.of('ClusterRoleBinding')].some((b) =&gt; {
    if (b.kind === 'RoleBinding' &amp;&amp; b.metadata.namespace !== ns) return false;
    if (!(b.subjects ?? []).some((s) =&gt; mine(s, b))) return false;
    const role = lab.all.find((r) =&gt; r.kind === b.roleRef.kind &amp;&amp; r.metadata.name === b.roleRef.name
      &amp;&amp; (r.kind === 'ClusterRole' || r.metadata.namespace === b.metadata.namespace));
    return (role?.rules ?? []).some((r) =&gt; has(r.verbs, verb) &amp;&amp; has(r.apiGroups, group) &amp;&amp; has(r.resources, resource)
      &amp;&amp; (!r.resourceNames?.length || r.resourceNames.includes(object)));
  });
}
// "pods/log" là tài nguyên con; "configmaps/labflow-notify" chỉ đích danh một đối tượng.
const SUB = ['pods/log', 'pods/exec', 'pods/attach', 'pods/portforward', 'pods/ephemeralcontainers',
  'deployments/scale', 'deployments/status', 'serviceaccounts/token'];
export const resourceAndName = (target) =&gt; (SUB.includes(target) ? [target] : target.split('/'));

// ---------- NetworkPolicy: cả hai đầu phải cho phép ----------
export const matches = (selector, labels = {}) =&gt; {
  checkSelector(selector, 'a selector');
  return Object.entries(selector?.matchLabels ?? {}).every(([k, v]) =&gt; labels[k] === v);
};
const toInt = (ip) =&gt; ip.split('.').reduce((n, p) =&gt; n * 256 + Number(p), 0);
const inCidr = (ip, cidr) =&gt; {
  const [base, bits] = cidr.split('/');
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
};
const peerOk = (peer, other, policyNs) =&gt; {
  if (peer.ipBlock) return Boolean(other.ip) &amp;&amp; inCidr(other.ip, peer.ipBlock.cidr) &amp;&amp; !(peer.ipBlock.except ?? []).some((c) =&gt; inCidr(other.ip, c));
  if (other.ip) return false;
  const nsOk = peer.namespaceSelector ? matches(peer.namespaceSelector, { 'kubernetes.io/metadata.name': other.ns }) : other.ns === policyNs;
  return nsOk &amp;&amp; (!peer.podSelector || matches(peer.podSelector, other.labels));
};
const side = (lab, direction, pod, other, port, protocol) =&gt; {
  const chosen = lab.of('NetworkPolicy').filter((p) =&gt; p.metadata.namespace === pod.ns &amp;&amp; matches(p.spec.podSelector, pod.labels)
    &amp;&amp; (p.spec.policyTypes ?? ['Ingress', ...(p.spec.egress ? ['Egress'] : [])]).includes(direction));
  if (!chosen.length) return true; // không bị cô lập
  const [rules, end] = direction === 'Ingress' ? ['ingress', 'from'] : ['egress', 'to'];
  return chosen.some((p) =&gt; (p.spec[rules] ?? []).some((r) =&gt;
    (!r[end]?.length || r[end].some((x) =&gt; peerOk(x, other, p.metadata.namespace)))
    &amp;&amp; (!r.ports?.length || r.ports.some((x) =&gt; x.port === port &amp;&amp; (x.protocol ?? 'TCP') === protocol))));
};
export function connects(lab, from, to, portText) {
  const end = (id) =&gt; {
    if (id.startsWith('ip:')) return { ip: id.slice(3) };
    if (!lab.endpoints[id]) throw new Error(&#96;unknown endpoint &#36;{id}&#96;);
    return lab.endpoints[id];
  };
  const [port, protocol = 'TCP'] = String(portText).split('/');
  const a = end(from);
  const b = end(to);
  return Boolean((a.ip || side(lab, 'Egress', a, b, Number(port), protocol)) &amp;&amp; (b.ip || side(lab, 'Ingress', b, a, Number(port), protocol)));
}

// ---------- Pod Security "restricted" (các điểm kiểm cần cho lab này) ----------
const VOLUMES = ['configMap', 'csi', 'downwardAPI', 'emptyDir', 'ephemeral', 'persistentVolumeClaim', 'projected', 'secret'];
export function restricted(spec) {
  const bad = [];
  const pod = spec.securityContext ?? {};
  for (const f of ['hostNetwork', 'hostPID', 'hostIPC']) if (spec[f]) bad.push(f);
  for (const v of spec.volumes ?? []) {
    const type = Object.keys(v).find((k) =&gt; k !== 'name');
    if (!VOLUMES.includes(type)) bad.push(&#96;volume &#36;{type}&#96;);
  }
  for (const c of containersOf(spec)) {
    const s = c.securityContext ?? {};
    if (s.privileged) bad.push('privileged');
    if ((c.ports ?? []).some((p) =&gt; p.hostPort)) bad.push('hostPort');
    if (s.allowPrivilegeEscalation !== false) bad.push('allowPrivilegeEscalation');
    if ((s.runAsNonRoot ?? pod.runAsNonRoot) !== true) bad.push('runAsNonRoot');
    if ((s.runAsUser ?? pod.runAsUser) === 0) bad.push('runAsUser 0');
    if (!['RuntimeDefault', 'Localhost'].includes((s.seccompProfile ?? pod.seccompProfile)?.type)) bad.push('seccompProfile');
    if (!(s.capabilities?.drop ?? []).includes('ALL')) bad.push('drop ALL');
    if ((s.capabilities?.add ?? []).some((x) =&gt; x !== 'NET_BIND_SERVICE')) bad.push('capabilities.add');
  }
  return [...new Set(bad)];
}

// ---------- ValidatingAdmissionPolicy: phần nhỏ của CEL mà lab này dùng ----------
const FUNCTIONS = ['every', 'map', 'startsWith', 'match'];
const toJs = (cel) =&gt; {
  // "in" trong JavaScript mang nghĩa khác, nên sẽ cho kết quả sai mà không báo lỗi
  if (/&#92;sin&#92;s/.test(cel.replace(/'[^']*'/g, "''"))) stop('the CEL operator "in"');
  const js = cel.replace(/&#92;.all&#92;((&#92;w+),/g, '.every(($1) =&gt;').replace(/&#92;.map&#92;((&#92;w+),/g, '.map(($1) =&gt;')
    .replace(/has&#92;(([&#92;w.]+)&#92;)/g, '($1 !== undefined)').replace(/&#92;.matches&#92;(/g, '.match(');
  for (const [, name] of js.replace(/'[^']*'/g, "''").matchAll(/(&#92;w+)&#92;(/g)) {
    if (!FUNCTIONS.includes(name)) throw new Error(&#96;the simulation does not know the CEL function "&#36;{name}"&#96;);
  }
  return js;
};
const run = (cel, object, variables) =&gt; new Function('object', 'variables', &#96;return (&#36;{toJs(cel)});&#96;)(object, variables);
// Phép "a + (b) + (c)" ở ngoài cùng, trên các danh sách.
const value = (cel, object, variables) =&gt; {
  const parts = cel.split(/ &#92;+ (?=&#92;(has)/);
  if (parts.length === 1 &amp;&amp; cel.includes(' + ')) throw new Error('the simulation cannot evaluate this "+"');
  return parts.length === 1 ? run(cel, object, variables) : parts.flatMap((p) =&gt; run(p, object, variables));
};

// true = API server sẽ từ chối Pod này trong namespace của lab.
export function refused(lab, spec) {
  return lab.of('ValidatingAdmissionPolicyBinding').some((binding) =&gt; {
    const policy = lab.of('ValidatingAdmissionPolicy').find((p) =&gt; p.metadata.name === binding.spec.policyName);
    if (!policy || !(binding.spec.validationActions ?? []).includes('Deny')) return false;
    const nsLabels = { [NAME_LABEL]: lab.ns, ...lab.namespace?.metadata.labels };
    if (!matches(binding.spec.matchResources?.namespaceSelector, nsLabels)) return false;
    const wanted = spec.ephemeralContainers ? 'pods/ephemeralcontainers' : 'pods';
    const operation = spec.ephemeralContainers ? 'UPDATE' : 'CREATE';
    const covered = policy.spec.matchConstraints.resourceRules.some((r) =&gt;
      has(r.apiGroups, '') &amp;&amp; has(r.operations, operation) &amp;&amp; has(r.resources, wanted));
    if (!covered) return false;
    const variables = {};
    for (const v of policy.spec.variables ?? []) variables[v.name] = value(v.expression, { spec }, variables);
    return policy.spec.validations.some((rule) =&gt; !run(rule.expression, { spec }, variables));
  });
}
// Năm Pod mà cửa nhận tốt phải từ chối, dựng từ chính ảnh đầu tiên của bạn.
export function badImagePods(lab) {
  const good = lab.workloads[0].spec.template.spec.containers[0].image;
  const repo = good.split('@')[0].replace(/:[^/:]+$/, '');
  const digest = &#96;sha256:&#36;{'cd'.repeat(32)}&#96;;
  const one = (image) =&gt; [{ name: 'x', image }];
  return [
    ['tag only', { containers: one(&#96;&#36;{repo}:1.36&#96;) }],
    ['other registry', { containers: one(&#96;evil.example/busybox@&#36;{digest}&#96;) }],
    ['look-alike name', { containers: one(&#96;&#36;{repo}-evil@&#36;{digest}&#96;) }],
    ['bad init container', { containers: one(good), initContainers: one('evil.example/setup:1') }],
    ['bad debug container', { containers: one(good), ephemeralContainers: one('evil.example/debug:1') }],
  ];
}</code></pre>
<p><code>chay/k8s-8-5-lab/01-cham.mjs</code></p>
<pre><code class="language-javascript">// node 01-cham.mjs &lt;thư-mục&gt; [expect.json] — cửa kiểm G1..G10 của lab 8
import { fileURLToPath } from 'node:url';
import { HEADER, open, containersOf, can, connects, matches, restricted, refused, badImagePods } from './sz.mjs';

const dir = process.argv[2];
const lab = open(dir, process.argv[3] ?? fileURLToPath(new URL('expect.json', import.meta.url)));
const { expect, ns, of, workloads } = lab;
const name = (w) =&gt; w.metadata.name;
const specs = workloads.map((w) =&gt; [name(w), w.spec.template.spec]);
const results = [];
const gate = (id, title, problems) =&gt; results.push({ id, title, problems });

const labels = lab.namespace?.metadata.labels ?? {};
gate('G1', 'namespace ép mức restricted',
  ['enforce', 'warn'].filter((m) =&gt; labels[&#96;pod-security.kubernetes.io/&#36;{m}&#96;] !== 'restricted').map((m) =&gt; &#96;thiếu &#36;{m}=restricted&#96;));

gate('G2', 'mọi mẫu Pod đạt restricted',
  specs.flatMap(([n, s]) =&gt; { const bad = restricted(s); return bad.length ? [&#96;&#36;{n}: &#36;{bad.join(', ')}&#96;] : []; }));

gate('G3', 'UID số khác 0 và đĩa gốc chỉ đọc', specs.flatMap(([n, s]) =&gt; containersOf(s).flatMap((c) =&gt; {
  const uid = c.securityContext?.runAsUser ?? s.securityContext?.runAsUser;
  return uid &gt; 0 &amp;&amp; c.securityContext?.readOnlyRootFilesystem === true ? [] : [n];
})));

const accounts = of('ServiceAccount').map(name);
const used = specs.map(([, s]) =&gt; s.serviceAccountName);
gate('G4', 'mỗi workload một ServiceAccount, token chỉ nơi cần', specs.flatMap(([n, s]) =&gt; {
  const sa = s.serviceAccountName;
  if (!sa || !accounts.includes(sa) || used.filter((x) =&gt; x === sa).length &gt; 1) return [&#96;&#36;{n}: dùng chung hoặc thiếu SA&#96;];
  const account = of('ServiceAccount').find((x) =&gt; name(x) === sa);
  const token = s.automountServiceAccountToken ?? account.automountServiceAccountToken ?? true;
  return token === expect.needsToken.includes(n) ? [] : [&#96;&#36;{n}: automount=&#36;{token}&#96;];
}));

gate('G5', 'không ClusterRoleBinding, không dấu *', [
  ...of('ClusterRoleBinding').map((b) =&gt; &#96;ClusterRoleBinding &#36;{name(b)}&#96;),
  ...[...of('Role'), ...of('ClusterRole')]
    .filter((r) =&gt; (r.rules ?? []).some((x) =&gt; [...(x.verbs ?? []), ...(x.resources ?? []), ...(x.apiGroups ?? [])].includes('*')))
    .map((r) =&gt; &#96;&#36;{r.kind} &#36;{name(r)} có *&#96;),
]);

const wrongPermissions = expect.permissions.filter(([who, action, want]) =&gt; can(lab, who, action) !== want);
gate('G6', &#96;bảng quyền &#36;{expect.permissions.length - wrongPermissions.length}/&#36;{expect.permissions.length} đúng&#96;,
  wrongPermissions.map(([who, action, want]) =&gt; &#96;&#36;{who} &#36;{action}: phải &#36;{want ? 'được' : 'bị chặn'}&#96;));

const policies = of('NetworkPolicy').filter((p) =&gt; p.metadata.namespace === ns);
const denyAll = policies.some((p) =&gt; !Object.keys(p.spec.podSelector).length &amp;&amp; !p.spec.ingress &amp;&amp; !p.spec.egress
  &amp;&amp; ['Ingress', 'Egress'].every((t) =&gt; p.spec.policyTypes?.includes(t)));
gate('G7', 'chặn mặc định hai chiều, không policy nào chọn hụt', [
  ...(denyAll ? [] : ['chưa có policy chặn hết']),
  ...policies.filter((p) =&gt; !workloads.some((w) =&gt; matches(p.spec.podSelector, w.spec.template.metadata.labels)))
    .map((p) =&gt; &#96;&#36;{name(p)} không chọn Pod nào&#96;),
]);

const wrongFlows = expect.flows.filter(([a, b, port, want]) =&gt; connects(lab, a, b, port) !== want);
gate('G8', &#96;bảng đường mạng &#36;{expect.flows.length - wrongFlows.length}/&#36;{expect.flows.length} đúng&#96;,
  wrongFlows.map(([a, b, port, want]) =&gt; &#96;&#36;{a} → &#36;{b}:&#36;{port} phải &#36;{want ? 'QUA' : 'CHẶN'}&#96;));

gate('G9', 'không mật khẩu viết thẳng trong manifest', specs.flatMap(([n, s]) =&gt; containersOf(s)
  .flatMap((c) =&gt; (c.env ?? []).filter((e) =&gt; /PASSWORD|TOKEN|SECRET|KEY/.test(e.name) &amp;&amp; e.value !== undefined)
    .map((e) =&gt; &#96;&#36;{n}: &#36;{e.name}&#96;))));

gate('G10', 'cửa nhận ảnh: ảnh của bạn qua, ảnh xấu bị từ chối', [
  ...specs.filter(([, s]) =&gt; refused(lab, s)).map(([n]) =&gt; &#96;&#36;{n}: chính ảnh của bạn bị từ chối&#96;),
  ...specs.filter(([, s]) =&gt; containersOf(s).some((c) =&gt; !c.image.includes('@sha256:'))).map(([n]) =&gt; &#96;&#36;{n}: chưa ghim digest&#96;),
  ...badImagePods(lab).filter(([, s]) =&gt; !refused(lab, s)).map(([label]) =&gt; &#96;lọt: &#36;{label}&#96;),
]);

console.log(HEADER);
for (const r of results) {
  console.log(&#96;&#36;{r.problems.length ? 'HỎNG' : 'ĐẠT '} &#36;{r.id} &#36;{r.title}&#96;);
  for (const p of r.problems.slice(0, 3)) console.log(&#96;       - &#36;{p}&#96;);
  if (r.problems.length &gt; 3) console.log(&#96;       - … còn &#36;{r.problems.length - 3} dòng nữa&#96;);
}
const passed = results.filter((r) =&gt; !r.problems.length).length;
console.log(&#96;ĐIỂM CỬA KIỂM: &#36;{passed}/&#36;{results.length}&#96;);
process.exitCode = passed === results.length ? 0 : 1;</code></pre>
<p><code>chay/k8s-8-5-lab/02-ke-xau.mjs</code></p>
<pre><code class="language-javascript">// node 02-ke-xau.mjs &lt;thư-mục&gt; — MÔ PHỎNG: có người đã chạy được lệnh trong Pod api
import { fileURLToPath } from 'node:url';
import { HEADER, open, containersOf, can, connects, restricted, refused } from './sz.mjs';

const lab = open(process.argv[2], fileURLToPath(new URL('expect.json', import.meta.url)));
const spec = (n) =&gt; lab.workloads.find((w) =&gt; w.metadata.name === n).spec.template.spec;
const api = spec('api');
const sa = api.serviceAccountName ?? 'default';
const account = lab.of('ServiceAccount').find((a) =&gt; a.metadata.name === sa);
const token = api.automountServiceAccountToken ?? account?.automountServiceAccountToken ?? true;
const enforced = lab.namespace?.metadata.labels?.['pod-security.kubernetes.io/enforce'] === 'restricted';
const evil = { containers: [{ name: 'x', image: 'evil.example/miner:1', securityContext: { privileged: true } }] };

const attacks = [
  ['Dùng token trong Pod đọc mọi Secret', token &amp;&amp; can(lab, &#96;sa:&#36;{sa}&#96;, 'list secrets')],
  ['Cầm socket Docker hoặc thư mục của node', (api.volumes ?? []).some((v) =&gt; v.hostPath)],
  ['Ghi tệp lạ vào đĩa gốc của container', !containersOf(api)[0].securityContext?.readOnlyRootFilesystem],
  ['Gửi dữ liệu ra một máy lạ trên Internet', connects(lab, 'api', 'ip:203.0.113.10', 443)],
  ['Hỏi địa chỉ metadata của cloud', connects(lab, 'api', 'ip:169.254.169.254', 80)],
  ['Dựng thêm Pod privileged trong namespace', !(enforced &amp;&amp; restricted(evil).length)],
  ['Chạy ảnh lạ trong namespace', !refused(lab, evil)],
];

console.log(HEADER);
console.log('Giả định: kẻ xấu đã chạy được lệnh trong Pod api; với hai đòn cuối, giả định thêm là họ có quyền tạo Pod.');
attacks.forEach(([text, open_], i) =&gt; console.log(&#96;&#36;{i + 1}. &#36;{open_ ? 'HỞ  ' : 'CHẶN'} &#36;{text}&#96;));
console.log(&#96;ĐƯỜNG CÒN HỞ: &#36;{attacks.filter(([, o]) =&gt; o).length}/&#36;{attacks.length}&#96;);
console.log('Vẫn làm được vì chính app cần:');
for (const [to, port] of [['postgres', 5432], ['redis', 6379]]) {
  console.log(&#96;- api → &#36;{to}:&#36;{port}: &#36;{connects(lab, 'api', to, port) ? 'QUA' : 'CHẶN'}&#96;);
}
console.log(&#96;- đọc DB_PASSWORD trong biến môi trường của chính mình: &#36;{containersOf(api)[0].env?.some((e) =&gt; e.name === 'DB_PASSWORD') ? 'CÓ' : 'KHÔNG'}&#96;);</code></pre>
<p><code>chay/k8s-8-5-lab/03-lenh-kiem.mjs</code></p>
<pre><code class="language-javascript">// node 03-lenh-kiem.mjs [expect.json] — đổi bảng kỳ vọng thành lệnh cho cụm CỦA BẠN
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resourceAndName } from './sz.mjs';

const expect = JSON.parse(fs.readFileSync(process.argv[2] ?? fileURLToPath(new URL('expect.json', import.meta.url)), 'utf8'));
const ns = expect.namespace;
console.log('# RBAC: mỗi dòng phải in đúng chữ ghi sau dấu #');
for (const [who, action, want] of expect.permissions) {
  const [kind, name] = who.split(':');
  const [verb, target, where = ns] = action.split(' ');
  const [resource, object] = resourceAndName(target);
  const [base, sub] = resource.split('/');
  const as = kind === 'group' ? &#96;--as=thu --as-group=&#36;{name}&#96; : &#96;--as=system:serviceaccount:&#36;{ns}:&#36;{name}&#96;;
  const what = (object ? &#96;&#36;{base}/&#36;{object}&#96; : base) + (sub ? &#96; --subresource=&#36;{sub}&#96; : '');
  console.log(&#96;k auth can-i &#36;{verb} &#36;{what} -n &#36;{where} &#36;{as}   # &#36;{want ? 'yes' : 'no'}&#96;);
}
console.log('# Mạng: chỉ các đường giữa Pod có máy chủ đang nghe');
const listening = { web: 8080, api: 3000, postgres: 5432, redis: 6379 };
for (const [from, to, port, want] of expect.flows) {
  if (listening[to] !== port || from === 'toolbox') continue;
  const outside = expect.outside[from];
  const exec = outside ? &#96;k -n &#36;{outside.ns} exec &#36;{from} --&#96; : &#96;k -n &#36;{ns} exec deploy/&#36;{from} --&#96;;
  const host = outside ? &#96;&#36;{to}.&#36;{ns}&#96; : to;
  console.log(&#96;&#36;{exec} wget -qO- -T 3 http://&#36;{host}:&#36;{port}   # &#36;{want ? &#96;in "&#36;{to}"&#96; : 'lỗi hoặc hết giờ'}&#96;);
}</code></pre>
<p><code>chay/k8s-8-5-lab/04-doc-yaml.mjs</code></p>
<pre><code class="language-javascript">// Đọc lại mọi tệp YAML của lab: in kind/name từng tài liệu.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = fileURLToPath(new URL('.', import.meta.url));
for (const dir of process.argv.slice(2)) {
  for (const file of fs.readdirSync(here + dir).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).sort()) {
    const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{here}&#36;{dir}/&#36;{file}&#96;, 'utf8')).filter(Boolean);
    const names = docs.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;Compose services &#36;{Object.keys(d.services).join(' ')}&#96;));
    console.log(&#96;&#36;{dir}/&#36;{file}: &#36;{names.join(' ')}&#96;);
  }
}</code></pre>
<p>Đây là <strong>mô phỏng</strong>. Nó giữ đúng: RBAC chỉ cộng quyền; một kết nối cần cả đầu ra lẫn đầu vào cho phép; policy cộng dồn; các điểm kiểm chính của restricted; chính sách nhận chỉ chặn khi binding có <code>Deny</code> và chọn đúng namespace. Nó không có API server thật hay CNI thật, và chỉ hiểu đúng các dạng CEL (ngôn ngữ biểu thức của chính sách) viết như trong bài. Gặp một số thứ ngoài phạm vi (DaemonSet, Pod trần, <code>matchExpressions</code>, cổng đặt tên, <code>endPort</code>…) nó <strong>dừng với lỗi</strong> thay vì đoán. Nhiều thứ khác nó <strong>bỏ qua trong im lặng</strong>. Danh sách đầy đủ nằm ở Mốc dự án 8; đọc trước khi tin con số 10/10.</p>

<h3>5. Chạy thử từng bước</h3>
<p>Bước 1: đóng vai kẻ xấu đã chạy được lệnh trong Pod api. Đọc từng dòng, tự trả lời “vì sao hở” trước khi sửa.</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/02-ke-xau.mjs chay/k8s-8-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
Giả định: kẻ xấu đã chạy được lệnh trong Pod api; với hai đòn cuối, giả định thêm là họ có quyền tạo Pod.
1. HỞ   Dùng token trong Pod đọc mọi Secret
2. HỞ   Cầm socket Docker hoặc thư mục của node
3. HỞ   Ghi tệp lạ vào đĩa gốc của container
4. HỞ   Gửi dữ liệu ra một máy lạ trên Internet
5. HỞ   Hỏi địa chỉ metadata của cloud
6. HỞ   Dựng thêm Pod privileged trong namespace
7. HỞ   Chạy ảnh lạ trong namespace
ĐƯỜNG CÒN HỞ: 7/7
Vẫn làm được vì chính app cần:
- api → postgres:5432: QUA
- api → redis:6379: QUA
- đọc DB_PASSWORD trong biến môi trường của chính mình: CÓ</div>
<p>Bước 2: chấm cửa kiểm.</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/01-cham.mjs chay/k8s-8-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
HỎNG G1 namespace ép mức restricted
       - thiếu enforce=restricted
       - thiếu warn=restricted
HỎNG G2 mọi mẫu Pod đạt restricted
       - web: allowPrivilegeEscalation, runAsNonRoot, seccompProfile, drop ALL
       - api: volume hostPath, allowPrivilegeEscalation, runAsNonRoot, seccompProfile, drop ALL
       - worker: allowPrivilegeEscalation, runAsNonRoot, seccompProfile, drop ALL, capabilities.add
       - … còn 2 dòng nữa
HỎNG G3 UID số khác 0 và đĩa gốc chỉ đọc
       - web
       - api
       - worker
       - … còn 2 dòng nữa
HỎNG G4 mỗi workload một ServiceAccount, token chỉ nơi cần
       - web: dùng chung hoặc thiếu SA
       - api: dùng chung hoặc thiếu SA
       - worker: dùng chung hoặc thiếu SA
       - … còn 2 dòng nữa
HỎNG G5 không ClusterRoleBinding, không dấu *
       - ClusterRoleBinding labflow-all
       - ClusterRole labflow-all có *
HỎNG G6 bảng quyền 9/18 đúng
       - sa:labflow-deployer get secrets: phải bị chặn
       - sa:labflow-deployer create rolebindings: phải bị chặn
       - sa:labflow-deployer create pods/exec: phải bị chặn
       - … còn 6 dòng nữa
HỎNG G7 chặn mặc định hai chiều, không policy nào chọn hụt
       - chưa có policy chặn hết
       - postgres-only-api không chọn Pod nào
HỎNG G8 bảng đường mạng 10/20 đúng
       - stranger → web:8080 phải CHẶN
       - gateway → api:3000 phải CHẶN
       - web → postgres:5432 phải CHẶN
       - … còn 7 dòng nữa
HỎNG G9 không mật khẩu viết thẳng trong manifest
       - api: DB_PASSWORD
HỎNG G10 cửa nhận ảnh: ảnh của bạn qua, ảnh xấu bị từ chối
       - web: chưa ghim digest
       - api: chưa ghim digest
       - worker: chưa ghim digest
       - … còn 7 dòng nữa
ĐIỂM CỬA KIỂM: 0/10</div>
<p>Đáng chú ý nhất là G7: bộ khởi đầu <em>có</em> một NetworkPolicy tên nghe rất yên tâm, <code>postgres-only-api</code>. Nó không chọn Pod nào cả.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — có tệp policy nghĩa là đã được bảo vệ.</strong> Nhãn thật là <code>app: postgres</code>, policy viết <code>app: postgresql</code>. API server nhận tệp đó bình thường, không báo lỗi: bộ chọn không khớp ai vẫn là bộ chọn hợp lệ. Cùng họ sai lầm “bộ chọn lặng lẽ chọn hụt” từng góp phần làm Reddit sập nhiều giờ ngày 14/03/2023: khi nâng cụm từ 1.23 lên 1.24, cấu hình mạng Calico chọn node theo một nhãn không còn tồn tại (theo bài kể của Reddit, liệt kê ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; đó là cấu hình route của Calico, không phải NetworkPolicy). Cách tránh: kiểm rằng mỗi bộ chọn khớp ít nhất một Pod, và <em>tự thử một kết nối phải bị chặn</em>.</p></div>
<p>Bước 3: chép ra bản làm việc <code>myfix</code>, sửa, rồi chạy lại cho tới khi xanh.</p>
<pre><code class="language-bash">cp -R chay/k8s-8-5-lab/starter chay/k8s-8-5-lab/myfix
node chay/k8s-8-5-lab/01-cham.mjs chay/k8s-8-5-lab/myfix
node chay/k8s-8-5-lab/02-ke-xau.mjs chay/k8s-8-5-lab/myfix</code></pre>

<h3>6. Gợi ý theo ba bậc</h3>
<p>Tự làm trước. Kẹt thì đọc bậc 1, vẫn kẹt mới xuống bậc dưới.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Sửa theo thứ tự ít phụ thuộc nhất: Pod (G1–G3, G9) → danh tính và quyền (G4–G6) → mạng (G7, G8) → cửa ảnh (G10). Với mỗi quyền, hỏi: bỏ nó đi thì việc gì hỏng? Không việc gì thì bỏ. Với mỗi đường mạng, hỏi: ai <em>mở</em> kết nối, ai <em>nhận</em>?</p>
<p><strong>Bậc 2 — công cụ.</strong> G2: <code>securityContext</code> ở cấp Pod lo <code>runAsNonRoot</code>, <code>seccompProfile</code> (bộ lọc lời gọi hệ thống); ở cấp container lo <code>capabilities</code> và <code>allowPrivilegeEscalation</code> (leo thang quyền). G3: đĩa chỉ đọc thì chỗ nào app ghi phải có <code>emptyDir</code> (thư mục tạm). G5–G6: Role + RoleBinding trong namespace; <code>resourceNames</code> để chỉ đúng một ConfigMap. G7–G8: một policy chặn hết, một policy mở DNS, rồi mỗi app một policy. G10: ba loại container, tiền tố kết thúc bằng <code>@</code>, <code>Deny</code>. Lúc chưa có cụm, ghim bằng digest mẫu: <code>docker.io/library/busybox@sha256:</code> rồi chữ <code>ab</code> lặp 32 lần; diễn tập A sẽ tự thay đúng mẫu này bằng digest thật.</p>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<pre><code class="language-yaml"># mẫu Pod, trong spec
      serviceAccountName: labflow-api
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile:
          type: RuntimeDefault
# từng container
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
# policy chặn hết: chọn mọi Pod, khai hai chiều, không có luật nào
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">default-deny</span><span class="lz-d">Chọn mọi Pod, không cho gì. Lúc này mọi thứ đứt, kể cả tra tên.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">allow-dns</span><span class="lz-d">Mở đầu ra tới CoreDNS cổng 53, cả UDP lẫn TCP.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đầu ra của bên gọi</span><span class="lz-d">web, api, worker khai nơi chúng được gọi tới.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đầu vào của bên nhận</span><span class="lz-d">web, api, postgres, redis khai ai được gọi chúng.</span></div></div>

<h3>7. Phá thử trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> (ngữ cảnh <code>kind-labflow</code>), kind từ bản 0.24.0 (bản bắt đầu thực thi NetworkPolicy sẵn), Kubernetes từ 1.30 (ValidatingAdmissionPolicy ổn định), và một bản <code>myfix</code> đã đạt 10/10. Digest trong lời giải là mã mẫu <code>abab…</code>, không có ảnh nào mang mã đó, nên bạn thay bằng digest thật của <code>busybox:1.36</code>.</p>
<p><strong>Diễn tập A — dựng bản đã khoá.</strong> Thứ tự có ý: namespace và hàng rào trước, app sau.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
N=labflow-lab8
P=chay/k8s-8-5-lab
F=$P/myfix
docker pull busybox:1.36
D=$(docker inspect --format '{{index .RepoDigests 0}}' busybox:1.36 | cut -d@ -f2); echo "$D"
sed -i.bak "s|sha256:[ab]&#92;{64&#92;}|$D|" $F/workloads.yaml &amp;&amp; rm $F/workloads.yaml.bak
k apply -f $F/namespace.yaml
k -n $N create secret generic labflow-db --from-literal=DB_PASSWORD=chi-de-hoc
k apply -f $F/rbac.yaml -f $F/netpol.yaml -f $F/policy.yaml
k apply -f $F/services.yaml -f $F/workloads.yaml
k apply -f $P/extra/edge.yaml
k -n $N get deployment,pod
k -n kube-system get pod -l k8s-app=kube-dns</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>echo</code> in chuỗi bắt đầu bằng <code>sha256:</code>; không lệnh <code>apply</code> nào in cảnh báo Pod Security; năm Deployment lên READY 1/1; lệnh cuối liệt kê Pod CoreDNS (tức nhãn <code>k8s-app=kube-dns</code> đúng với cụm của bạn). <strong>Đạt khi:</strong> mọi Pod trong <code>labflow-lab8</code> ở Running 1/1. Pod kẹt <code>CreateContainerConfigError</code> thì đọc <code>describe</code>: thường là thiếu Secret hoặc UID.</p></div>
<p><strong>Diễn tập B — để cụm trả lời bảng kỳ vọng.</strong> Chương trình này không đụng tới cụm; nó chỉ đổi <code>expect.json</code> thành lệnh để bạn gõ.</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/03-lenh-kiem.mjs</code></pre>
<div class="out"># RBAC: mỗi dòng phải in đúng chữ ghi sau dấu #
k auth can-i patch deployments -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # yes
k auth can-i create services -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # yes
k auth can-i update configmaps -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # yes
k auth can-i get secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i create rolebindings -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i create pods --subresource=exec -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i get secrets -n kube-system --as=system:serviceaccount:labflow-lab8:labflow-deployer   # no
k auth can-i list pods -n labflow-lab8 --as=thu --as-group=labflow-interns   # yes
k auth can-i get pods --subresource=log -n labflow-lab8 --as=thu --as-group=labflow-interns   # yes
k auth can-i list deployments -n labflow-lab8 --as=thu --as-group=labflow-interns   # yes
k auth can-i list secrets -n labflow-lab8 --as=thu --as-group=labflow-interns   # no
k auth can-i create pods --subresource=exec -n labflow-lab8 --as=thu --as-group=labflow-interns   # no
k auth can-i delete deployments -n labflow-lab8 --as=thu --as-group=labflow-interns   # no
k auth can-i get configmaps/labflow-notify -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-worker   # yes
k auth can-i get configmaps/other -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-worker   # no
k auth can-i list secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-worker   # no
k auth can-i list secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:labflow-api   # no
k auth can-i list secrets -n labflow-lab8 --as=system:serviceaccount:labflow-lab8:default   # no
# Mạng: chỉ các đường giữa Pod có máy chủ đang nghe
k -n labflow-lab8-edge exec gateway -- wget -qO- -T 3 http://web.labflow-lab8:8080   # in "web"
k -n labflow-lab8 exec deploy/web -- wget -qO- -T 3 http://api:3000   # in "api"
k -n labflow-lab8 exec deploy/api -- wget -qO- -T 3 http://postgres:5432   # in "postgres"
k -n labflow-lab8 exec deploy/api -- wget -qO- -T 3 http://redis:6379   # in "redis"
k -n labflow-lab8 exec deploy/worker -- wget -qO- -T 3 http://postgres:5432   # in "postgres"
k -n labflow-lab8 exec deploy/worker -- wget -qO- -T 3 http://redis:6379   # in "redis"
k -n labflow-lab8-edge exec stranger -- wget -qO- -T 3 http://web.labflow-lab8:8080   # lỗi hoặc hết giờ
k -n labflow-lab8-edge exec gateway -- wget -qO- -T 3 http://api.labflow-lab8:3000   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/web -- wget -qO- -T 3 http://postgres:5432   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/web -- wget -qO- -T 3 http://redis:6379   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/worker -- wget -qO- -T 3 http://api:3000   # lỗi hoặc hết giờ
k -n labflow-lab8 exec deploy/redis -- wget -qO- -T 3 http://postgres:5432   # lỗi hoặc hết giờ</div>
<p>Gõ lần lượt các lệnh vừa in (đã có hàm <code>k</code> ở diễn tập A), rồi nhìn từ <em>bên trong</em> Pod api:</p>
<pre><code class="language-bash">k -n $N exec deploy/api -- id
k -n $N exec deploy/api -- ls /var/run/secrets/kubernetes.io/serviceaccount
k -n $N exec deploy/api -- touch /x
k -n $N exec deploy/api -- grep CapEff /proc/self/status
k -n $N exec deploy/api -- wget -qO- -T 3 http://example.com</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi lệnh <code>can-i</code> trả đúng <code>yes</code> hoặc <code>no</code> như chú thích; đường “phải qua” in tên dịch vụ, đường “phải chặn” hết giờ hoặc báo lỗi. Trong Pod api: <code>id</code> cho UID 10001; <code>ls</code> thư mục token báo không tồn tại; <code>touch</code> báo hệ tệp chỉ đọc; <code>CapEff</code> toàn số 0; <code>wget</code> ra ngoài không lấy được trang. <strong>Đạt khi:</strong> không dòng nào khác bảng. Nếu mọi đường “phải chặn” đều qua, CNI của cụm không thực thi NetworkPolicy.</p></div>
<p><strong>Diễn tập C — thử lách.</strong> Bạn đang là quản trị cụm kind, tức người có nhiều quyền nhất. Cửa nhận vẫn phải chặn bạn.</p>
<pre><code class="language-bash">IMG=docker.io/library/busybox@$D
# đòn 1: Pod không siết gì
k -n $N run lach-1 --image=$IMG -- sleep 60
# đòn 2: siết đủ nhưng ảnh ghi bằng tag
k apply -f $P/extra/lach-anh.yaml
# đòn 3: đi vòng qua Deployment
k -n $N create deployment lach-2 --image=$IMG -- sleep 60
k -n $N get deployment lach-2
k -n $N get events --field-selector reason=FailedCreate
k -n $N delete deployment lach-2
# đòn 4: Pod hợp lệ, mượn nhãn app: api
sed "s|sha256:[ab]&#92;{64&#92;}|$D|" $P/extra/gia-mao.yaml | k apply -f -
k -n $N wait --for=condition=Ready pod/gia-mao --timeout=60s
k -n $N exec gia-mao -- wget -qO- -T 3 http://postgres:5432
k -n $N get endpointslices -l kubernetes.io/service-name=api -o yaml
k -n $N get pod gia-mao -o wide
k -n $N delete pod gia-mao</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>lach-1</code> bị từ chối với lý do nhắc Pod Security mức restricted; <code>lach-anh</code> bị từ chối với thông báo về kho ảnh hoặc digest (chính sách mới tạo có thể cần vài giây mới có hiệu lực). <code>lach-2</code>: Deployment <em>được tạo</em> nhưng READY 0/1, sự kiện <code>FailedCreate</code> nói lý do. <code>gia-mao</code> thì <strong>được nhận</strong>, gọi được postgres, và địa chỉ của nó xuất hiện trong EndpointSlice (danh sách địa chỉ sau Service) của <code>api</code>. <strong>Đạt khi:</strong> ba đòn đầu không tạo ra Pod nào, và bạn giải thích được vì sao đòn thứ tư lọt.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — NetworkPolicy nhận diện app.</strong> Nó chỉ nhận diện <em>nhãn</em>. Ai tạo được Pod trong namespace thì tự dán <code>app: api</code> và được tin như api thật; tệ hơn, Service còn chuyển một phần khách thật sang Pod giả. Vì vậy quyền tạo Pod (và tạo Deployment) là quyền mạnh: bảng quyền không cấp nó cho thực tập sinh, còn <code>labflow-deployer</code> có nó qua Deployment nên khoá của CI phải được giữ như chìa khoá két.</p></div>
<h4>Ai sửa được Deployment thì lấy được Secret</h4>
<p>RBAC kiểm <em>lời gọi API</em> của bạn. Nó không kiểm <em>Pod bạn tạo ra</em> sẽ nạp gì. Ví như thủ quỹ không đưa chìa két cho bạn, nhưng bạn được viết phiếu giao việc, và người nhận phiếu thì được mở két. Với Role <code>deployer</code> trong lời giải, người cầm khoá CI có hai cách để chạy một Pod như mẫu dưới đây: <strong>sửa chính Deployment <code>worker</code></strong>, hoặc <strong>tạo một Deployment mới</strong> có <code>selector.matchLabels</code> và nhãn mẫu Pod đều là <code>app: worker</code> (Role <code>deployer</code> có <code>create</code> trên <code>deployments</code>).</p>
<p>Không phải sửa Deployment nào cũng dán được nhãn này. <code>spec.selector</code> của Deployment là <strong>bất biến</strong> (đã tạo thì không đổi được), và nhãn mẫu Pod phải khớp selector. Ví dụ Deployment <code>api</code> có selector <code>app: api</code>: nếu đổi nhãn mẫu của nó thành <code>app: worker</code>, API server từ chối vì selector không còn khớp. Sửa <code>api</code> hay <code>web</code> vẫn nạp được Secret, nhưng Pod giữ nhãn cũ nên không được đi đường mạng của <code>worker</code>.</p>
<pre><code class="language-yaml"># đoạn minh hoạ, rút gọn (không phải tệp của lab): mẫu Pod (spec.template) của
# Deployment worker bị sửa, hoặc của Deployment mới có selector.matchLabels app: worker
metadata:
  labels:
    app: worker                          # mượn đường ra cổng 443 của worker
spec:
  serviceAccountName: labflow-worker     # chọn ServiceAccount nào của namespace cũng được
  containers:
    - name: c
      env:
        - name: STOLEN
          valueFrom:
            secretKeyRef:                # kubelet đọc Secret hộ, không cần quyền get của người sửa
              name: labflow-db
              key: DB_PASSWORD</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">patch hoặc create</span><span class="lz-d"><code>patch</code> Deployment <code>worker</code>, hoặc <code>create</code> một Deployment mới nhãn <code>app: worker</code>. RBAC cho phép: đây đúng là việc của CI.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Qua cửa nhận</span><span class="lz-d">Pod vẫn đạt restricted, ảnh vẫn đúng kho và ghim digest.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nạp Secret</span><span class="lz-d">Qua <code>env</code> hoặc volume, mã trong container đọc được giá trị.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Gửi ra ngoài</span><span class="lz-d">Nhãn <code>app: worker</code> được NetworkPolicy cho ra Internet cổng 443.</span></div></div>
<p>Tương tự, người đó chọn được <strong>bất kỳ ServiceAccount nào</strong> trong namespace cho Pod của mình, và dùng được mọi quyền của tài khoản đó. Tự kiểm hai nửa của sự thật này trên cụm của bạn:</p>
<pre><code class="language-bash">AS=--as=system:serviceaccount:labflow-lab8:labflow-deployer
k auth can-i get secrets -n labflow-lab8 $AS         # no
k auth can-i patch deployments -n labflow-lab8 $AS   # yes</code></pre>
<div class="callout danger"><p><strong>Quy tắc phải nhớ: khoá CI bị lộ thì coi như mọi Secret của namespace đó đã lộ.</strong> Đổi (rotate) cả khoá CI lẫn các Secret, đừng chỉ đổi khoá CI. Muốn thu hẹp: để app có Secret quan trọng ở namespace mà CI này không triển khai được; dùng GitOps để CI không cầm khoá cụm (khi đó quyền gộp vào Git là quyền mạnh, phải có người duyệt); thêm luật nhận giới hạn Secret và ServiceAccount mà mỗi Deployment được dùng. Bốn lớp của lab này chưa làm điều nào trong ba điều đó.</p></div>
<p>Dọn dẹp. Hai đối tượng chính sách thuộc cấp cụm nên xoá namespace không xoá chúng.</p>
<pre><code class="language-bash">k delete namespace labflow-lab8 labflow-lab8-edge
k delete validatingadmissionpolicybinding labflow-lab8-images
k delete validatingadmissionpolicy labflow-lab8-images</code></pre>

<h3>8. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Cửa kiểm G1–G10</td><td>Output <code>01-cham.mjs</code>, mỗi dòng đạt 0,4 điểm</td><td>4</td></tr>
<tr><td>Bảy đòn bị chặn</td><td><code>ĐƯỜNG CÒN HỞ: 0/7</code></td><td>1</td></tr>
<tr><td>Bảng quyền trên cụm</td><td>18 lệnh <code>can-i</code> kèm câu trả lời</td><td>1,5</td></tr>
<tr><td>Đường mạng trên cụm</td><td>Kết quả cả đường qua lẫn đường chặn</td><td>1,5</td></tr>
<tr><td>Diễn tập lách</td><td>Bốn đòn: dự đoán, điều thấy, giải thích</td><td>1</td></tr>
<tr><td>Giải thích</td><td><code>docs/lab-8.md</code>: mỗi chỗ sửa một câu “nếu không sửa thì mất gì”, và ba điều vẫn còn hở</td><td>1</td></tr>
</tbody></table>
<p>Chưa dựng được cụm: tối đa 6 điểm (cửa kiểm, bảy đòn, giải thích). Ghi rõ “chưa kiểm trên cụm”.</p>

<h3>🛠 Mốc dự án 8 — khoá cửa cho đề tài của bạn</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">bài mở đầu</a> của dự án “LabFlow lên Kubernetes”.</p>
<table><thead><tr><th>Đề tài</th><th>Đường nhạy cảm phải khoá</th><th>Câu hỏi khó cần trả lời trong tài liệu</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Chỉ api và worker chạm dữ liệu</td><td>Thiết bị IoT gửi dữ liệu vào bằng cửa nào, ai xác thực nó?</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td>CronJob nhắc hẹn: ra Internet, vào CSDL</td><td>Log của nhắc hẹn có lộ số điện thoại không, ai đọc được log?</td></tr>
<tr><td>ShopFlow</td><td>Worker đơn hàng gọi cổng thanh toán</td><td>Chỉ cho ra đúng nhà thanh toán được không khi họ đổi IP?</td></tr>
<tr><td>LMS mini</td><td>Worker chấm bài chạy mã người lạ</td><td>Bài nộp độc hại làm được gì trong Pod chấm?</td></tr>
<tr><td>IoT</td><td>API nhận gói tin từ ngoài</td><td>API bị chiếm thì có sửa được ngưỡng cảnh báo không?</td></tr>
<tr><td>Đề tài tự chọn</td><td>Ít nhất một đường vào, một kho dữ liệu, một việc nền</td><td>Tự đặt một câu và trả lời</td></tr>
</tbody></table>
<p><strong>Đầu ra nộp được:</strong> một thư mục <code>security/</code> chứa toàn bộ <code>.yaml</code> của một namespace; một <code>security/expect.json</code> của <em>bạn</em> cùng khuôn với tệp ở mục 4 (ít nhất 8 dòng quyền, 10 dòng đường mạng, trong đó ít nhất 4 dòng phải bị chặn); <code>docs/mile-8.md</code> gồm: ba kẻ xấu giả định, mỗi kẻ làm được gì, và rủi ro bạn chấp nhận. Chạy đúng cửa kiểm của lab, đưa thêm tệp kỳ vọng làm tham số thứ hai:</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/01-cham.mjs security security/expect.json
node chay/k8s-8-5-lab/03-lenh-kiem.mjs security/expect.json</code></pre>
<p><strong>10/10 phủ tới đâu.</strong> Cửa kiểm chấm Pod của Deployment, StatefulSet, Job và CronJob. Gặp những thứ sau nó <strong>dừng với lỗi</strong>, bạn phải kiểm tay phần đó và ghi lại:</p>
<ul><li>Kind ngoài danh sách, gồm <strong>DaemonSet, Pod trần, ReplicaSet</strong>, và cả manifest <code>Secret</code> (đừng để nó trong <code>security/</code>).</li><li>Đối tượng thuộc namespace mà không ghi đúng <code>namespace</code>; tệp <code>.yml</code> hoặc thư mục con.</li><li><code>matchExpressions</code>, cổng đặt tên, <code>endPort</code>, mục trong <code>ports</code> không ghi số cổng (luật bỏ hẳn <code>ports</code> thì được nhận và hiểu là mọi cổng), nhãn namespace khác <code>kubernetes.io/metadata.name</code>, IPv6.</li><li>RoleBinding trỏ tới role không có trong thư mục (như <code>view</code>, <code>edit</code> dựng sẵn), subject kiểu <code>User</code>, <code>aggregationRule</code>, tên tài nguyên chưa có trong <code>GROUPS</code>.</li><li>sysctl, SELinux, AppArmor, procMount, Windows, volume token tự khai, probe có <code>host</code>; vài bộ lọc của chính sách nhận, toán tử CEL <code>in</code> và hàm CEL lạ.</li></ul>
<p>Thử ngay: chương trình sau chép lời giải ra thư mục tạm, thêm một thứ, rồi xem cửa kiểm dừng hay trả lời.</p>
<p><code>chay/k8s-8-5-lab/05-ngoai-pham-vi.mjs</code></p>
<pre><code class="language-javascript">// node 05-ngoai-pham-vi.mjs — thêm một thứ vào bản chép của lời giải: cửa kiểm dừng hay trả lời?
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { HEADER, open, can } from './sz.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const meta = (name) =&gt; ({ name, namespace: 'labflow-lab8' });
const root = { containers: [{ name: 'c', image: 'x', securityContext: { privileged: true } }] };
const policy = (spec) =&gt; ({ kind: 'NetworkPolicy', metadata: meta('extra'), spec: { podSelector: {}, ...spec } });
const binding = (roleKind, role) =&gt; ({ kind: 'RoleBinding', metadata: meta('extra'),
  subjects: [{ kind: 'ServiceAccount', name: 'labflow-deployer', namespace: 'labflow-lab8' }],
  roleRef: { kind: roleKind, name: role } });

function withExtra(file, objects, ask = () =&gt; 'accepted') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab8-'));
  fs.cpSync(&#96;&#36;{here}solution&#96;, dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), objects.map((o) =&gt; yaml.dump(o)).join('---&#92;n'));
  try {
    return ask(open(dir, &#96;&#36;{here}expect.json&#96;));
  } catch (e) {
    return &#96;STOP  &#36;{e.message.replace('outside the simulation: ', '')}&#96;;
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
}

console.log(HEADER);
const cases = [
  ['privileged DaemonSet', [{ kind: 'DaemonSet', metadata: meta('agent'), spec: { template: { spec: root } } }]],
  ['bare Pod', [{ kind: 'Pod', metadata: meta('debug'), spec: root }]],
  ['named port', [policy({ ingress: [{ ports: [{ port: 'http' }] }] })]],
  ['endPort', [policy({ egress: [{ ports: [{ port: 1, endPort: 65535 }] }] })]],
  ['namespace label "team"', [policy({ ingress: [{ from: [{ namespaceSelector: { matchLabels: { team: 'a' } } }] }] })]],
  ['binding to built-in "edit"', [binding('ClusterRole', 'edit')]],
];
for (const [label, objects] of cases) console.log(&#96;&#36;{label}: &#36;{withExtra('extra.yaml', objects)}&#96;);
console.log(&#96;file named extra.yml: &#36;{withExtra('extra.yml', [policy({})])}&#96;);

const role = { kind: 'Role', metadata: meta('ingress-editor'),
  rules: [{ apiGroups: ['networking.k8s.io'], resources: ['ingresses'], verbs: ['patch'] }] };
const ask = (action) =&gt; (lab) =&gt; &#96;&#36;{can(lab, 'sa:labflow-deployer', action)}&#96;;
const grant = [role, binding('Role', 'ingress-editor')];
console.log(&#96;can patch ingresses: &#36;{withExtra('extra.yaml', grant, ask('patch ingresses'))}&#96;);
console.log(&#96;can patch widgets: &#36;{withExtra('extra.yaml', grant, ask('patch widgets'))}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-8-5-lab/05-ngoai-pham-vi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
privileged DaemonSet: STOP  kind DaemonSet (agent)
bare Pod: STOP  kind Pod (debug)
named port: STOP  named or missing port in NetworkPolicy extra
endPort: STOP  endPort in NetworkPolicy extra
namespace label "team": STOP  namespace label "team" in NetworkPolicy extra (only kubernetes.io/metadata.name is known)
binding to built-in "edit": STOP  RoleBinding extra points to ClusterRole edit, which is not in the folder
file named extra.yml: STOP  extra.yml would not be read (only *.yaml directly in the folder)
can patch ingresses: true
can patch widgets: STOP  unknown resource "widgets" (add it to GROUPS with its apiGroup)</div>
<div class="callout danger"><p><strong>Những thứ nó bỏ qua trong im lặng — 10/10 KHÔNG phủ:</strong></p><ul><li>Nội dung của <code>Service</code>, <code>ConfigMap</code>, <code>Ingress</code>, <code>PersistentVolumeClaim</code>, HPA, PodDisruptionBudget, <code>SealedSecret</code>, <code>ExternalSecret</code>: được nhận vào nhưng không được đọc. Bộ chọn Service sai hay Ingress mở cả đường quản trị vẫn 10/10.</li><li>Mật khẩu nằm trong ConfigMap, <code>args</code>, <code>command</code>, hoặc biến có tên không chứa <code>PASSWORD</code>, <code>TOKEN</code>, <code>SECRET</code>, <code>KEY</code> viết hoa (ví dụ <code>DATABASE_URL</code>).</li><li>Pod nào nạp Secret nào, và ai sửa được Pod đó (mục 7).</li><li>Mọi quyền và đường mạng bạn không viết thành dòng trong <code>expect.json</code>.</li><li>Thứ đã có trên cụm mà không nằm trong thư mục: binding, policy, webhook khác.</li><li><code>ipBlock</code> có thể trùng dải địa chỉ Pod trên cụm thật; mô phỏng chỉ áp nó cho địa chỉ viết dạng <code>ip:</code>. Cổng của Service khác <code>targetPort</code> cũng không được xét.</li><li>Tên trường viết sai (hỏi API server bằng <code>k apply --dry-run=server</code>); dạng <code>tài-nguyên/x</code> ngoài vài tài nguyên con quen thuộc bị hiểu là đối tượng tên <code>x</code>.</li><li>Ảnh có tồn tại không, container có khởi động không, CNI có thực thi policy không.</li></ul></div>
<h4>G3 với đề tài thật: PostgreSQL, Redis, Node không phải busybox</h4>
<p>Lab dùng busybox đóng thế nên đặt UID 10001 là xong. Ảnh thật thì khác: đĩa gốc chỉ đọc làm nó mất chỗ ghi, UID lạ làm nó mất quyền trên volume. Làm theo ba bước:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dùng UID ảnh hỗ trợ</span><span class="lz-d">Hỏi ảnh bằng lệnh <code>id</code>. Ghi bằng số vào <code>runAsUser</code>, <code>runAsGroup</code>.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Mở đúng chỗ ghi</span><span class="lz-d">PVC cho dữ liệu, kèm <code>fsGroup</code> để nhóm đó ghi được; <code>emptyDir</code> cho <code>/tmp</code> và thư mục runtime.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Dựng thật</span><span class="lz-d">Xem Pod Ready. Không Ready thì đọc <code>k logs --previous</code>.</span></div></div>
<table><thead><tr><th>Ảnh đã thử</th><th>UID:GID trong ảnh</th><th>Chỗ cần ghi</th></tr></thead><tbody>
<tr><td><code>postgres:17</code></td><td>999:999</td><td><code>/var/lib/postgresql/data</code> (PVC), <code>/var/run/postgresql</code>, <code>/tmp</code></td></tr>
<tr><td><code>redis:7-alpine</code></td><td>999:1000</td><td><code>/data</code> khi bật lưu xuống đĩa</td></tr>
<tr><td><code>node:22-slim</code></td><td>1000:1000</td><td><code>/tmp</code> và mọi thư mục app của bạn ghi vào</td></tr>
</tbody></table>
<p>Đo bằng Docker với cùng các giới hạn (<code>--tmpfs</code> đóng vai <code>emptyDir</code>). Cách này <strong>không</strong> kiểm được <code>fsGroup</code>, PVC hay cụm:</p>
<p><code>chay/k8s-8-5-lab/06-anh-that.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ảnh thật dưới cùng giới hạn như G3: UID lạ hoặc UID được hỗ trợ, đĩa gốc chỉ đọc, không capability.
# Chỉ dùng Docker: --tmpfs đóng vai emptyDir; không kiểm được fsGroup hay PVC.
hard="--read-only --cap-drop ALL --security-opt no-new-privileges --network none"
t() { echo "--tmpfs $1:rw,mode=1777"; }

try() { # nhãn, lệnh kiểm sẵn sàng, tham số của docker run...
  local label=$1 ready=$2; shift 2
  docker rm -fv lab85 &gt;/dev/null 2&gt;&amp;1
  docker run -d --name lab85 $hard "$@" &gt;/dev/null
  for _ in $(seq 30); do
    sleep 1
    [ "$(docker inspect -f '{{.State.Running}}' lab85)" = true ] || break
    docker exec lab85 sh -c "$ready" &gt;/dev/null 2&gt;&amp;1 &amp;&amp; { echo "READY  $label"; docker rm -fv lab85 &gt;/dev/null; return; }
  done
  echo "FAILED $label"
  docker logs lab85 2&gt;&amp;1 | grep -m1 -iE 'read-only|permission denied|could not|error|fatal' | sed 's/^/       /'
  docker rm -fv lab85 &gt;/dev/null
}

for i in postgres:17:postgres redis:7-alpine:redis node:22-slim:node; do
  echo "&#36;{i%:*}: $(docker run --rm --network none --entrypoint id "&#36;{i%:*}" "&#36;{i##*:}")"
done

PG="-e POSTGRES_PASSWORD=for-learning-only -e PGDATA=/var/lib/postgresql/data/pgdata"
pg="pg_isready -h 127.0.0.1 -U postgres"
try "postgres uid 10001, no writable place" "$pg" --user 10001:10001 $PG postgres:17
try "postgres uid 999, no writable place" "$pg" --user 999:999 $PG postgres:17
try "postgres uid 10001, data + /tmp + /var/run/postgresql" "$pg" --user 10001:10001 $PG &#92;
  $(t /var/lib/postgresql/data) $(t /tmp) $(t /var/run/postgresql) postgres:17
try "postgres uid 999, data + /tmp + /var/run/postgresql" "$pg" --user 999:999 $PG &#92;
  $(t /var/lib/postgresql/data) $(t /tmp) $(t /var/run/postgresql) postgres:17
# cùng máy chủ như trên, nhưng lệnh kiểm không ghi tên người dùng CSDL
try "postgres uid 10001, same places, pg_isready without -U" "pg_isready -h 127.0.0.1" --user 10001:10001 $PG &#92;
  $(t /var/lib/postgresql/data) $(t /tmp) $(t /var/run/postgresql) postgres:17

# ảnh redis khai VOLUME /data, nên Docker tự tạo volume đó, thuộc uid 999
try "redis uid 10001, appendonly, volume owned by uid 999" "redis-cli ping | grep PONG" --user 10001:10001 &#92;
  redis:7-alpine redis-server --appendonly yes
try "redis uid 999, appendonly, volume owned by uid 999" "redis-cli ping | grep PONG" --user 999:1000 &#92;
  redis:7-alpine redis-server --appendonly yes

js="require('fs').writeFileSync('/tmp/x','1');require('http').createServer((q,s)=&gt;s.end()).listen(3000)"
get="node -e &#92;"fetch('http://127.0.0.1:3000').catch(()=&gt;process.exit(1))&#92;""
try "node uid 1000, app writes /tmp, no emptyDir" "$get" --user 1000:1000 node:22-slim node -e "$js"
try "node uid 1000, app writes /tmp, with emptyDir" "$get" --user 1000:1000 $(t /tmp) node:22-slim node -e "$js"</code></pre>
<pre><code class="language-bash">bash chay/k8s-8-5-lab/06-anh-that.sh</code></pre>
<div class="out">postgres:17: uid=999(postgres) gid=999(postgres) groups=999(postgres),101(ssl-cert)
redis:7-alpine: uid=999(redis) gid=1000(redis) groups=1000(redis),1000(redis)
node:22-slim: uid=1000(node) gid=1000(node) groups=1000(node)
FAILED postgres uid 10001, no writable place
       chmod: changing permissions of '/run/postgresql': Read-only file system
FAILED postgres uid 999, no writable place
       chmod: changing permissions of '/run/postgresql': Read-only file system
READY  postgres uid 10001, data + /tmp + /var/run/postgresql
READY  postgres uid 999, data + /tmp + /var/run/postgresql
FAILED postgres uid 10001, same places, pg_isready without -U
FAILED redis uid 10001, appendonly, volume owned by uid 999
       1:M 08 Dec 2026 20:33:32.318 # Can't open or create append-only dir appendonlydir: Permission denied
READY  redis uid 999, appendonly, volume owned by uid 999
FAILED node uid 1000, app writes /tmp, no emptyDir
       Error: EROFS: read-only file system, open '/tmp/x'
READY  node uid 1000, app writes /tmp, with emptyDir</div>
<p>Hai điều đáng chú ý. UID 10001 vẫn chạy được <code>postgres:17</code> khi mọi chỗ ghi đều mở cho mọi người, nhưng <code>pg_isready</code> không có <code>-U</code> báo hỏng vì UID đó không có tên người dùng; readinessProbe viết như vậy sẽ giữ Pod ở 0/1 dù máy chủ đã sẵn sàng. Còn với Redis, volume thuộc UID 999 thì UID 10001 không ghi được. Khung cho PostgreSQL (chưa chạy trên cụm; phiên bản 18 đổi chỗ gắn dữ liệu sang <code>/var/lib/postgresql</code>):</p>
<pre><code class="language-yaml"># trong mẫu Pod của StatefulSet postgres
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 999
    runAsGroup: 999
    fsGroup: 999                   # nhóm được ghi vào PVC
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: postgres               # image, POSTGRES_PASSWORD từ Secret: giữ như bạn đang có
      env:
        - name: PGDATA             # thư mục con, tránh vướng lost+found ở gốc volume
          value: /var/lib/postgresql/data/pgdata
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }
      readinessProbe:
        exec: { command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"] }
      volumeMounts:
        - { name: data, mountPath: /var/lib/postgresql/data }
        - { name: run, mountPath: /var/run/postgresql }
        - { name: tmp, mountPath: /tmp }
  volumes:                         # "data" đến từ volumeClaimTemplates
    - { name: run, emptyDir: {} }
    - { name: tmp, emptyDir: {} }</code></pre>
<p>Không phải loại volume nào cũng áp <code>fsGroup</code> (<code>hostPath</code> thì không), nên chỉ Pod Ready trên cụm của bạn mới là bằng chứng. Ảnh thật cũng nghĩa là cửa nhận ảnh (G10) phải cho phép đúng các kho đó.</p>
<p>Cửa kiểm dừng với lỗi thì kiểm tay phần đó và ghi lại. <strong>Đạt khi:</strong> cửa kiểm in <code>10/10</code> trên đề tài của bạn (hoặc bạn ghi rõ phần nào nó không chấm được); mọi Pod dùng ảnh thật lên Ready (hoặc ghi rõ là chưa dựng); <code>03-lenh-kiem.mjs security/expect.json</code> cho ra lệnh <code>can-i</code> và bạn đã chạy chúng trên cụm (hoặc ghi rõ là chưa). Phần lệnh mạng của <code>03</code> chỉ sinh cho bốn tên và cổng của LabFlow, đề tài khác thì sửa biến <code>listening</code>.</p>

<h3>🚀 Thử thách thêm</h3>
<ul><li>Thêm đòn thứ 8 vào <code>02-ke-xau.mjs</code>: Pod dán nhãn giả <code>app: api</code> gọi postgres. Rồi nghĩ xem lớp nào chặn được nó.</li><li>Viết thêm một ValidatingAdmissionPolicy từ chối Pod gắn <code>labflow-worker</code> mà nhãn <code>app</code> khác <code>worker</code>; thử trên cụm.</li><li>Thêm bước ký ảnh và kiểm chữ ký lúc nhận theo bài 8.4.</li><li>Đưa <code>01-cham.mjs</code> vào CI để pull request làm hở một lớp thì đỏ.</li></ul>

<h3>9. cuongthai.com làm việc này thế nào, và khi nào không cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, chưa dùng Kubernetes. Phần lớn tinh thần của lab làm được ngay trong Compose (đoạn rút gọn, còn thiếu cấu hình để chạy thật; không chạy trong bài):</p>
<p><code>chay/k8s-8-5-lab/extra/compose.yml</code></p>
<pre><code class="language-yaml">services:
  api:
    image: ghcr.io/your-name/labflow-api:1.0
    user: "10001:10001"
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    networks: [front, data]
  postgres:
    image: postgres:17
    networks: [data]
networks:
  front: {}
  data:
    internal: true</code></pre>
<p><code>user</code>, <code>read_only</code>, <code>cap_drop</code>, <code>no-new-privileges</code> tương ứng với Pod Security; mạng <code>internal</code> không có đường ra ngoài và postgres chỉ nằm trong mạng đó, một cách chia thô hơn NetworkPolicy. Compose không có thứ tương đương RBAC và cửa nhận: ai chạy được lệnh Docker trên máy thì gần như có mọi quyền.</p>
<table><thead><tr><th>Chuyện thật</th><th>Lớp nào của lab giúp</th><th>Lớp nào không giúp</th></tr></thead><tbody>
<tr><td>10/10/2026: chạy test ở máy cá nhân bằng khoá R2 thật, rác nằm trên bucket production</td><td>Secret riêng theo namespace và RBAC giới hạn ai đọc được khoá thật, kể cả đọc gián tiếp bằng cách triển khai Pod vào namespace đó</td><td>Không lớp nào cứu khi khoá thật đã được chép ra máy cá nhân</td></tr>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, API chết 502 khoảng bảy phút</td><td>Không lớp nào của chương 8</td><td>Đúng kho, đúng digest vẫn có thể là ảnh hỏng; cần chạy thử ảnh và readinessProbe</td></tr>
<tr><td>03/07/2026: hai quy trình deploy đua nhau</td><td>RBAC có thể chỉ để một danh tính được triển khai</td><td>Một danh tính vẫn chạy được hai lượt cùng lúc</td></tr>
</tbody></table>
<p>Một người, một máy: dùng các dòng Compose ở trên, tách khoá dev khỏi khoá thật, và không mở cổng CSDL ra Internet. RBAC, NetworkPolicy và cửa nhận đáng công khi đã có cụm, nhiều người triển khai và nhiều app ở chung.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Role, policy và nhãn namespace nằm trong Git, đổi qua pull request như mã, có người duyệt riêng cho phần bảo mật. CI chạy các luật kiểu G1–G10 trước khi gộp. dev, staging, prod tách namespace hoặc tách cụm; lập trình viên thường chỉ đọc production; triển khai do CI hoặc GitOps làm, không <code>kubectl apply</code> tay. Siết một cụm đang chạy thì đi từng nấc: <code>warn</code> và <code>audit</code> trước, đọc cảnh báo, rồi mới <code>enforce</code>. Có runbook (sổ tay xử lý) cho “tự nhiên mất mạng” và “Pod bị từ chối”. Mỗi lần nâng cụm phải chạy lại bảng kỳ vọng, vì mỗi bản Kubernetes chỉ được vá khoảng một năm nên nâng là việc định kỳ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “RBAC và NetworkPolicy khác nhau thế nào?”</strong> Mẫu: “RBAC quyết định ai được gọi API server làm gì. NetworkPolicy quyết định Pod nào nối mạng được tới Pod nào.” Đào sâu: cấm hết RBAC rồi thì Pod còn gọi được postgres không? Còn, vì đó là kết nối mạng, không qua API server. Lỗi hay gặp: nghĩ RBAC chặn được gói tin.</p>
<p><strong>1–2 năm — “Bật default deny xong app chết, bạn tìm lỗi thế nào?”</strong> Mẫu: “Thử tra tên trước vì hay quên DNS, rồi thử từng đường, xem cả egress bên gọi và ingress bên nhận, kiểm nhãn và cổng của Pod.” Đào sâu: vì sao phải cả hai đầu? Mỗi đầu cô lập độc lập. Lỗi hay gặp: xoá hết policy rồi quên bật lại.</p>
<p><strong>1–2 năm — “Deployment báo created mà không có Pod nào.”</strong> Mẫu: “Đọc event của ReplicaSet: thường là admission từ chối Pod, ví dụ Pod Security.” Đào sâu: vì sao Deployment không bị từ chối ngay? <code>enforce</code> chỉ xét Pod. Lỗi hay gặp: đi đọc log của Pod không tồn tại.</p>
<p><strong>3+ năm — “API bị chiếm. Thiệt hại tới đâu và bạn thu hẹp thế nào?”</strong> Mẫu: “Kẻ đó có mọi thứ api có: mật khẩu CSDL trong môi trường, đường tới postgres và redis. Tôi bỏ token, chặn đường ra Internet, siết Pod, tách quyền CSDL, đổi bí mật và theo dõi.” Đào sâu: NetworkPolicy chặn được lấy trộm dữ liệu không? Chỉ chặn đường nó mở trực tiếp; dữ liệu vẫn có thể đi ra qua câu trả lời cho khách. Lỗi hay gặp: tuyên bố “đã an toàn tuyệt đối”.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>So với bộ khởi đầu: <code>services.yaml</code> giữ nguyên, năm tệp còn lại được viết lại. Đứng ở <code>lab-8-5</code>, tạo thư mục rồi ghi từng tệp theo đường dẫn trên mỗi khối:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-8-5-lab/solution
cp chay/k8s-8-5-lab/starter/services.yaml chay/k8s-8-5-lab/solution/</code></pre>
<p><code>chay/k8s-8-5-lab/solution/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab8
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted
    labflow.dev/image-policy: enforce</code></pre>
<p><code>chay/k8s-8-5-lab/solution/workloads.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-web
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # digest mẫu, thay trên cụm của bạn
          command: ["sh", "-c"]
          args: ["echo web &gt; /www/index.html &amp;&amp; exec httpd -f -p 8080 -h /www"]
          ports:
            - containerPort: 8080
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-api
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # digest mẫu, thay trên cụm của bạn
          command: ["sh", "-c"]
          args: ["echo api &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          ports:
            - containerPort: 3000
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: labflow-db
                  key: DB_PASSWORD
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-worker
      automountServiceAccountToken: true
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # digest mẫu, thay trên cụm của bạn
          command: ["sleep", "86400"]
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-postgres
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # digest mẫu, thay trên cụm của bạn
          command: ["sh", "-c"]
          args: ["echo postgres &gt; /www/index.html &amp;&amp; exec httpd -f -p 5432 -h /www"]
          ports:
            - containerPort: 5432
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      terminationGracePeriodSeconds: 5
      serviceAccountName: labflow-redis
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: c
          image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab   # digest mẫu, thay trên cụm của bạn
          command: ["sh", "-c"]
          args: ["echo redis &gt; /www/index.html &amp;&amp; exec httpd -f -p 6379 -h /www"]
          ports:
            - containerPort: 6379
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          volumeMounts:
            - name: www
              mountPath: /www
      volumes:
        - name: www
          emptyDir: {}</code></pre>
<p><code>chay/k8s-8-5-lab/solution/rbac.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-web
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-api
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-worker
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-postgres
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-redis
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-deployer
  namespace: labflow-lab8
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: labflow-lab8
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
  - apiGroups: [""]
    resources: ["services", "configmaps"]
    verbs: ["get", "list", "watch", "create", "update", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: deployer
  namespace: labflow-lab8
subjects:
  - kind: ServiceAccount
    name: labflow-deployer
    namespace: labflow-lab8
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: intern
  namespace: labflow-lab8
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: intern
  namespace: labflow-lab8
subjects:
  - kind: Group
    apiGroup: rbac.authorization.k8s.io
    name: labflow-interns
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: intern
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: worker
  namespace: labflow-lab8
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["labflow-notify"]
    verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: worker
  namespace: labflow-lab8
subjects:
  - kind: ServiceAccount
    name: labflow-worker
    namespace: labflow-lab8
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: worker</code></pre>
<p><code>chay/k8s-8-5-lab/solution/netpol.yaml</code></p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: labflow-lab8
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: labflow-lab8
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: labflow-lab8-edge
          podSelector:
            matchLabels:
              app: gateway
      ports:
        - port: 8080
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 3000
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: worker
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: worker
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - port: 6379
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              - 10.0.0.0/8
              - 172.16.0.0/12
              - 192.168.0.0/16
              - 169.254.0.0/16
      ports:
        - port: 443
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: postgres
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
  namespace: labflow-lab8
spec:
  podSelector:
    matchLabels:
      app: redis
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 6379</code></pre>
<p><code>chay/k8s-8-5-lab/solution/policy.yaml</code></p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: labflow-lab8-images
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  variables:
    - name: images
      expression: &gt;-
        object.spec.containers.map(c, c.image)
        + (has(object.spec.initContainers) ? object.spec.initContainers.map(c, c.image) : [])
        + (has(object.spec.ephemeralContainers) ? object.spec.ephemeralContainers.map(c, c.image) : [])
  validations:
    - expression: "variables.images.all(i, i.startsWith('docker.io/library/busybox@'))"
      message: "image from a repository that is not allowed"
    - expression: "variables.images.all(i, i.matches('@sha256:[a-f0-9]{64}$'))"
      message: "image not pinned by digest"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: labflow-lab8-images
spec:
  policyName: labflow-lab8-images
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.dev/image-policy: enforce</code></pre>
<p>Chép thêm ba tệp phụ dùng cho cụm (mục 7):</p>
<p><code>chay/k8s-8-5-lab/extra/edge.yaml</code></p>
<pre><code class="language-yaml"># Pod thử đứng ngoài LabFlow: cửa trước thật và một người lạ.
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab8-edge
---
apiVersion: v1
kind: Pod
metadata:
  name: gateway
  namespace: labflow-lab8-edge
  labels:
    app: gateway
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]
---
apiVersion: v1
kind: Pod
metadata:
  name: stranger
  namespace: labflow-lab8-edge
  labels:
    app: stranger
spec:
  terminationGracePeriodSeconds: 5
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "86400"]</code></pre>
<p><code>chay/k8s-8-5-lab/extra/lach-anh.yaml</code></p>
<pre><code class="language-yaml"># Đạt Pod Security nhưng ảnh ghi bằng tag: chỉ cửa nhận ảnh chặn được.
apiVersion: v1
kind: Pod
metadata:
  name: lach-anh
  namespace: labflow-lab8
  labels:
    app: toolbox
spec:
  terminationGracePeriodSeconds: 5
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "600"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]</code></pre>
<p><code>chay/k8s-8-5-lab/extra/gia-mao.yaml</code></p>
<pre><code class="language-yaml"># Một Pod hoàn toàn hợp lệ nhưng mượn nhãn app: api.
apiVersion: v1
kind: Pod
metadata:
  name: gia-mao
  namespace: labflow-lab8
  labels:
    app: api
spec:
  terminationGracePeriodSeconds: 5
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: docker.io/library/busybox@sha256:abababababababababababababababababababababababababababababababab
      command: ["sleep", "600"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]</code></pre>
<p>Kết quả chấm:</p>
<pre><code class="language-bash">node chay/k8s-8-5-lab/01-cham.mjs chay/k8s-8-5-lab/solution
node chay/k8s-8-5-lab/02-ke-xau.mjs chay/k8s-8-5-lab/solution
node chay/k8s-8-5-lab/04-doc-yaml.mjs starter solution extra</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
ĐẠT  G1 namespace ép mức restricted
ĐẠT  G2 mọi mẫu Pod đạt restricted
ĐẠT  G3 UID số khác 0 và đĩa gốc chỉ đọc
ĐẠT  G4 mỗi workload một ServiceAccount, token chỉ nơi cần
ĐẠT  G5 không ClusterRoleBinding, không dấu *
ĐẠT  G6 bảng quyền 18/18 đúng
ĐẠT  G7 chặn mặc định hai chiều, không policy nào chọn hụt
ĐẠT  G8 bảng đường mạng 20/20 đúng
ĐẠT  G9 không mật khẩu viết thẳng trong manifest
ĐẠT  G10 cửa nhận ảnh: ảnh của bạn qua, ảnh xấu bị từ chối
ĐIỂM CỬA KIỂM: 10/10</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: RBAC, NetworkPolicy, Pod Security Standards, ValidatingAdmissionPolicy
Giả định: kẻ xấu đã chạy được lệnh trong Pod api; với hai đòn cuối, giả định thêm là họ có quyền tạo Pod.
1. CHẶN Dùng token trong Pod đọc mọi Secret
2. CHẶN Cầm socket Docker hoặc thư mục của node
3. CHẶN Ghi tệp lạ vào đĩa gốc của container
4. CHẶN Gửi dữ liệu ra một máy lạ trên Internet
5. CHẶN Hỏi địa chỉ metadata của cloud
6. CHẶN Dựng thêm Pod privileged trong namespace
7. CHẶN Chạy ảnh lạ trong namespace
ĐƯỜNG CÒN HỞ: 0/7
Vẫn làm được vì chính app cần:
- api → postgres:5432: QUA
- api → redis:6379: QUA
- đọc DB_PASSWORD trong biến môi trường của chính mình: CÓ</div>
<p>Đọc phần cuối của kết quả thứ hai thật kỹ: khoá xong, kẻ đã ở trong api <strong>vẫn</strong> nối được tới dữ liệu và đọc được mật khẩu của chính api. Bốn lớp thu hẹp thiệt hại, không xoá được nó. Chặn kẻ đó từ đầu là việc của mã ứng dụng (khoá <a href="/courses/web-security">Bảo mật web</a>).</p>
<p><strong>Những điều còn hở sau khi đạt 10/10</strong> (dùng cho dòng “Giải thích” của rubric, nhưng tự diễn đạt và thêm ý của bạn):</p>
<ul><li>Kẻ chiếm được api vẫn đọc mật khẩu của api và nối tới dữ liệu.</li><li><strong>Khoá CI bị lộ thì coi như Secret của cả namespace bị lộ</strong>, dù <code>can-i get secrets</code> là <code>no</code> (mục 7).</li><li>Người tạo được Deployment mượn được nhãn và ServiceAccount của app khác; người chỉ sửa được thì đổi được ServiceAccount, nhưng không đổi được nhãn mà selector đang dùng.</li><li>worker ra được mọi địa chỉ công khai ở cổng 443, nên đó là một đường đưa dữ liệu ra ngoài.</li></ul>
<p>Đọc lại mọi tệp YAML của lab:</p>
<div class="out">starter/namespace.yaml: Namespace/labflow-lab8
starter/netpol.yaml: NetworkPolicy/postgres-only-api
starter/policy.yaml: ValidatingAdmissionPolicy/labflow-lab8-images ValidatingAdmissionPolicyBinding/labflow-lab8-images
starter/rbac.yaml: ServiceAccount/labflow-deployer ClusterRole/labflow-all ClusterRoleBinding/labflow-all Role/intern RoleBinding/intern
starter/services.yaml: Service/web Service/api Service/postgres Service/redis
starter/workloads.yaml: Deployment/web Deployment/api Deployment/worker Deployment/postgres Deployment/redis
solution/namespace.yaml: Namespace/labflow-lab8
solution/netpol.yaml: NetworkPolicy/default-deny NetworkPolicy/allow-dns NetworkPolicy/web NetworkPolicy/api NetworkPolicy/worker NetworkPolicy/postgres NetworkPolicy/redis
solution/policy.yaml: ValidatingAdmissionPolicy/labflow-lab8-images ValidatingAdmissionPolicyBinding/labflow-lab8-images
solution/rbac.yaml: ServiceAccount/labflow-web ServiceAccount/labflow-api ServiceAccount/labflow-worker ServiceAccount/labflow-postgres ServiceAccount/labflow-redis ServiceAccount/labflow-deployer Role/deployer RoleBinding/deployer Role/intern RoleBinding/intern Role/worker RoleBinding/worker
solution/services.yaml: Service/web Service/api Service/postgres Service/redis
solution/workloads.yaml: Deployment/web Deployment/api Deployment/worker Deployment/postgres Deployment/redis
extra/compose.yml: Compose services api postgres
extra/edge.yaml: Namespace/labflow-lab8-edge Pod/gateway Pod/stranger
extra/gia-mao.yaml: Pod/gia-mao
extra/lach-anh.yaml: Pod/lach-anh</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — 10/10 nghĩa là chạy được.</strong> Trong <code>solution/workloads.yaml</code>, xoá khối <code>volumeMounts</code> và <code>volumes</code> của <code>web</code> rồi chấm lại: vẫn 10/10 và 0/7. Nhưng container phải ghi vào <code>/www</code> trên đĩa chỉ đọc nên không khởi động nổi. Máy chấm đọc chữ, nó không chạy container. Cách tránh: sau khi siết, luôn dựng thật và xem Pod Ready.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chép <code>solution</code> (hoặc <code>myfix</code> đã đạt) thành <code>chay/k8s-8-5-lab/thu</code>. Trong <code>thu/netpol.yaml</code>, ở policy tên <code>postgres</code>, đổi nhãn dưới <code>podSelector</code> thành <code>app: postgresql</code>. Đoán trước rồi chạy <code>01-cham.mjs</code> trên <code>thu</code>.</li><li>Trả lại. Ở policy <code>web</code>, thêm dấu <code>-</code> trước chữ <code>podSelector</code> nằm trong <code>from</code> (đổi hai dấu cách ngay trước nó thành <code>- </code>). Chạy lại.</li><li>Trả lại. Trong <code>thu/policy.yaml</code> đổi <code>[Deny]</code> thành <code>[Warn]</code>. Chạy <code>01-cham.mjs</code> và <code>02-ke-xau.mjs</code>.</li><li>Trả lại. Trong <code>thu/rbac.yaml</code>, thêm <code>"secrets"</code> vào <code>resources</code> đầu tiên của Role <code>intern</code>. Chấm lại.</li></ol><p><strong>Đạt khi:</strong> bước 1 in <code>8/10</code> (G7 và G8 HỎNG); bước 2 in <code>9/10</code> và dòng <code>stranger → web:8080 phải CHẶN</code>; bước 3 in <code>9/10</code> (G10) và <code>ĐƯỜNG CÒN HỞ: 1/7</code>; bước 4 in <code>9/10</code> với <code>bảng quyền 17/18 đúng</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Least privilege (quyền tối thiểu)</span><span class="v">Chỉ cấp đúng việc cần làm.</span></div><div class="kv"><span class="k">Default deny (chặn mặc định)</span><span class="v">Chặn hết trước, mở từng đường sau.</span></div><div class="kv"><span class="k">Restricted (mức siết chặt)</span><span class="v">Mức cao nhất của Pod Security Standards.</span></div><div class="kv"><span class="k">Admission (kiểm soát nhận)</span><span class="v">Trạm xét yêu cầu sau phân quyền, trước khi lưu.</span></div><div class="kv"><span class="k">Digest (mã băm nội dung)</span><span class="v">Định danh đúng một ảnh, không dời được.</span></div><div class="kv"><span class="k">Defense in depth (phòng thủ nhiều lớp)</span><span class="v">Một lớp thủng thì lớp khác còn giữ.</span></div><div class="kv"><span class="k">Blast radius (bán kính thiệt hại)</span><span class="v">Những gì mất khi một thành phần bị chiếm.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Viết bảng kỳ vọng trước, gồm cả việc phải được và việc phải bị chặn.</li><li>RBAC, admission, securityContext và NetworkPolicy chặn bốn thứ khác nhau; không lớp nào thay lớp nào.</li><li>Bộ chọn khớp hụt không báo lỗi, nên phải tự thử đường bị cấm.</li><li>Quyền tạo hoặc sửa Pod (kể cả qua Deployment) là quyền mạnh: chọn được ServiceAccount và nạp được Secret của namespace, còn quyền tạo thì mượn được cả nhãn của app khác.</li><li>Cửa kiểm xanh chưa chứng minh app chạy hay cụm thực thi; chỉ cụm thật mới trả lời.</li><li>Khoá xong vẫn phải nói được điều gì còn hở.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">RBAC — kubernetes.io</span><span class="lc-sub">Tra cách viết Role, binding, resourceNames và các quyền cần cẩn thận.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸</span>
  <span class="lc-body"><span class="lc-title">Network Policies — kubernetes.io</span><span class="lc-sub">Quy tắc cô lập, VÀ/HOẶC trong from và to, và những việc NetworkPolicy không làm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Pod Security Standards — kubernetes.io</span><span class="lc-sub">Danh sách đầy đủ các điểm kiểm của baseline và restricted.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy — kubernetes.io</span><span class="lc-sub">Viết luật nhận bằng CEL, binding và validationActions.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục bài kể sự cố thật, trong đó có vụ Reddit ngày 14/03/2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8",
      slug: "k8s-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về RBAC, NetworkPolicy, Pod Security Standards, quét và ký ảnh và kiểm soát nhận.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Chapter 8 Quiz</span>
<h2>A cluster is only locked where you can say which door refuses which request</h2>
<p class="lead">Eight situations on RBAC (role-based access control), NetworkPolicy (rules for who may connect to whom), Pod Security Standards (safety levels for Pods) and image admission (checking images at the door), in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Lesson 9.1 — Debugging Pending, CrashLoopBackOff, ImagePullBackOff</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>who or what is asking</em> (a person, a program, a packet, a new Pod), <em>which door looks at it</em> (RBAC, admission, the kubelet, the network plugin), and <em>what that door cannot see</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can say where a permission applies, given the kind of role and the kind of binding.</li>
<li>I can read a 403 Forbidden message and write the one rule that is missing.</li>
<li>I can tell whether a connection passes by looking at the policies on both ends.</li>
<li>I can read a list of network peers and say whether its items are joined by AND or by OR.</li>
<li>I can find out why a container is not created, or why the app cannot write a file, after tightening security.</li>
<li>I can say what scanning, digest pinning, a name rule and a signature check each can and cannot catch, and when an admission policy takes effect.</li>
</ul>

<h3>Chapter 8 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 8.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC and service accounts</a></span><span class="lz-d">Who may do what, and where. Questions 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 8.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicies</a></span><span class="lz-d">Who may talk to whom, by labels. Questions 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 8.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security Standards</a></span><span class="lz-d">What a Pod is allowed to be: non-root, read-only filesystem, capabilities. Questions 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 8.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">Image security and admission</a></span><span class="lz-d">Scanning, signatures, and which images may enter. Questions 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 8.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-5-lab">Lab 8 and project milestone 8</a></span><span class="lz-d">All four layers together, then try to get round them.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server: authentication, then RBAC</span><span class="lz-v">Who are you, and may you do this verb on this resource in this namespace?</span></div>
<div class="lz-layer"><span class="lz-k">API server: admission</span><span class="lz-v">Checks requests to create, change, delete or connect (such as kubectl exec), not plain reads; each rule picks what it matches: Pod Security, image policies, webhooks (outside services the API server consults).</span></div>
<div class="lz-layer"><span class="lz-k">etcd and controllers</span><span class="lz-v">etcd (the cluster state store) keeps what was accepted; the ReplicaSet controller then asks for Pods, and those requests pass the same doors.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler and kubelet</span><span class="lz-v">The scheduler picks a node; the kubelet (agent on the node) checks the user and creates the container.</span></div>
<div class="lz-layer"><span class="lz-k">Network plugin (CNI)</span><span class="lz-v">Enforces NetworkPolicy on connections. The API server only stores the policy.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy and CoreDNS</span><span class="lz-v">Carry Service traffic and resolve names; they protect nothing here, and DNS must be opened when egress (outgoing traffic) is blocked.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “the YAML was accepted, so we are protected”.</strong> An accepted object is only a stored wish. A policy whose selector (label filter) matches no Pod is valid and does nothing; a NetworkPolicy without a plugin that enforces it blocks nothing. After every rule, try one thing that must be allowed and one that must be refused.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server), so it has no RBAC, NetworkPolicy or admission of Kubernetes. The habits still apply: narrow keys, no root, publish only the ports you need, pin the exact image you checked. On 10/10/2026, tests on a personal machine used real R2 (object storage) keys and left test files in the production bucket; rules inside a cluster would not have stopped it: the tests ran on a personal machine, outside the cluster, so RBAC, NetworkPolicy and admission never see them. What stops it is a storage and email sandbox (a safe stand-in) for every non-production environment. If you do run a cluster, NetworkPolicy, Pod Security, narrow ServiceAccount rights and image checks are needed even when only one team uses it, to limit the damage when a Pod or an image is taken over and keep it from spreading; the more people share the cluster, the less optional they are.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — RBAC</span><span class="lc-sub">Review scopes and subresources (questions 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Network Policies</span><span class="lc-sub">Review isolation and from/to selectors (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Security Standards</span><span class="lc-sub">Review the three levels (questions 5–6); read-only filesystem is in lesson 8.3, not in any level.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Validating Admission Policy</span><span class="lc-sub">Review rules and bindings (question 8).</span></span>
</a>
<a class="link-card" href="https://kyverno.io/docs/policy-types/image-validating-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">✍️</span>
  <span class="lc-body"><span class="lc-title">Kyverno Docs — ImageValidatingPolicy</span><span class="lc-sub">Review signature checks at admission (question 7).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra Chương 8</span>
<h2>Cụm chỉ được khoá ở chỗ bạn nói được cửa nào từ chối yêu cầu nào</h2>
<p class="lead">Tám tình huống về RBAC (phân quyền theo vai), NetworkPolicy (luật ai được nối tới ai), Pod Security Standards (các mức an toàn cho Pod) và kiểm soát nhận ảnh (soát ảnh ngay ở cửa), theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Bài 9.1 — Gỡ lỗi Pending, CrashLoopBackOff, ImagePullBackOff</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>ai hay cái gì đang xin</em> (người, chương trình, gói tin, Pod mới), <em>cửa nào xét nó</em> (RBAC, admission tức trạm kiểm soát nhận, kubelet, phần mềm mạng), và <em>cửa đó không nhìn thấy gì</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được một quyền có hiệu lực ở đâu khi biết loại vai và loại binding (phiếu gắn vai).</li>
<li>Tôi đọc được thông báo 403 Forbidden (bị cấm) và viết đúng một luật còn thiếu.</li>
<li>Tôi xét được một kết nối có qua không bằng cách nhìn policy (chính sách) ở cả hai đầu.</li>
<li>Tôi đọc được danh sách nguồn trong luật mạng và nói các phần tử nối bằng VÀ hay HOẶC.</li>
<li>Tôi tìm được vì sao container không được tạo, hoặc vì sao app không ghi được tệp, sau khi siết bảo mật.</li>
<li>Tôi nói được quét ảnh, ghim digest (mã băm nội dung), luật theo tên và kiểm chữ ký: mỗi thứ bắt được gì, bỏ lọt gì, và chính sách admission có tác dụng lúc nào.</li>
</ul>

<h3>Mạch kiến thức Chương 8</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 8.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">RBAC và service account</a></span><span class="lz-d">Ai được làm gì, ở đâu. Câu 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Bài 8.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a></span><span class="lz-d">Ai được gọi ai, nhận nhau bằng nhãn. Câu 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Bài 8.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security Standards</a></span><span class="lz-d">Một Pod được phép có những gì: không root, hệ tệp chỉ đọc, capabilities (mẩu quyền của root). Câu 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Bài 8.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">Bảo mật ảnh và kiểm soát nhận</a></span><span class="lz-d">Quét ảnh, chữ ký, và ảnh nào được vào. Câu 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 8.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-8-5-lab">Lab 8 và Mốc dự án 8</a></span><span class="lz-d">Ghép cả bốn lớp rồi tự tìm đường lách.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server: xác thực, rồi RBAC</span><span class="lz-v">Bạn là ai, và có được làm động từ này trên tài nguyên này ở namespace này không?</span></div>
<div class="lz-layer"><span class="lz-k">API server: admission</span><span class="lz-v">Xét yêu cầu tạo, sửa, xoá hoặc connect (nối vào, như kubectl exec), không xét lệnh chỉ đọc; mỗi luật tự chọn thứ nó khớp: Pod Security, chính sách ảnh, webhook (dịch vụ ngoài mà API server gọi tới để hỏi).</span></div>
<div class="lz-layer"><span class="lz-k">etcd và controller</span><span class="lz-v">etcd (kho trạng thái của cụm) giữ thứ đã được nhận; sau đó controller của ReplicaSet xin tạo Pod, và yêu cầu đó cũng qua đúng các cửa trên.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler và kubelet</span><span class="lz-v">Scheduler (bộ xếp chỗ) chọn node (máy của cụm); kubelet (người quản lý trên node) kiểm người dùng rồi tạo container.</span></div>
<div class="lz-layer"><span class="lz-k">Phần mềm mạng (CNI)</span><span class="lz-v">Thực thi NetworkPolicy trên các kết nối. API server chỉ lưu policy.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy và CoreDNS</span><span class="lz-v">Dẫn lưu lượng tới Service và phân giải tên; không bảo vệ gì ở đây, và phải mở DNS khi đã chặn egress (chiều đi ra).</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “YAML được nhận rồi, vậy là đã được bảo vệ”.</strong> Đối tượng được nhận mới chỉ là một điều mong muốn đã lưu lại. Policy có selector (bộ chọn theo nhãn) không khớp Pod nào vẫn hợp lệ và không làm gì; NetworkPolicy mà không có phần mềm mạng thực thi thì không chặn gì. Sau mỗi luật, hãy thử một việc phải được phép và một việc phải bị từ chối.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Docker Compose trên một VPS (máy chủ ảo), nên không có RBAC, NetworkPolicy hay admission của Kubernetes. Thói quen thì vẫn dùng được: khoá quyền hẹp, không chạy root, chỉ công bố cổng cần thiết, ghim đúng ảnh đã kiểm. Ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 (kho lưu tệp) thật làm rác test rơi vào bucket (thùng chứa) production; luật trong cụm không chặn được vụ đó, vì test chạy trên máy cá nhân, ngoài cụm, nên RBAC, NetworkPolicy và admission không nhìn thấy nó. Thứ chặn được là hộp cát (chỗ thử cách ly) lưu trữ và email cho môi trường không phải production. Còn khi đã chạy cụm, NetworkPolicy, Pod Security, quyền hẹp cho ServiceAccount và kiểm ảnh cần ngay cả khi chỉ một đội dùng cụm, để giới hạn thiệt hại khi một Pod hay một ảnh bị chiếm và để nó không lan ra; càng nhiều người dùng chung càng bắt buộc.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — RBAC (phân quyền theo vai)</span><span class="lc-sub">Ôn phạm vi quyền và tài nguyên con (câu 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Network Policies (chính sách mạng)</span><span class="lc-sub">Ôn cô lập và bộ chọn from/to (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Security Standards (chuẩn an toàn cho Pod)</span><span class="lc-sub">Ôn ba mức (câu 5–6); hệ tệp chỉ đọc học ở bài 8.3, không thuộc mức nào.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Validating Admission Policy (chính sách kiểm nhận)</span><span class="lc-sub">Ôn luật và binding (câu 8).</span></span>
</a>
<a class="link-card" href="https://kyverno.io/docs/policy-types/image-validating-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">✍️</span>
  <span class="lc-body"><span class="lc-title">Kyverno Docs — ImageValidatingPolicy (chính sách kiểm ảnh)</span><span class="lc-sub">Ôn kiểm chữ ký lúc admission (câu 7).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A ClusterRole deploy-viewer allows get and list on deployments. A RoleBinding in namespace shop-staging grants it to ServiceAccount bot of namespace ci. Where can bot list Deployments?|||ClusterRole (vai cấp cụm) deploy-viewer cho get và list trên deployments. Một RoleBinding (phiếu gắn vai) ở namespace shop-staging trao vai đó cho ServiceAccount (tài khoản dịch vụ) bot của namespace ci. bot liệt kê được Deployment ở đâu?",
            "options": [
              "In every namespace of the cluster, because the role being granted is a ClusterRole|||Ở mọi namespace của cụm, vì vai được trao là một ClusterRole",
              "Nowhere, because a RoleBinding cannot name a ServiceAccount from another namespace|||Không ở đâu cả, vì RoleBinding không được ghi ServiceAccount của namespace khác",
              "Only in shop-staging, because that is the namespace of the RoleBinding|||Chỉ ở shop-staging, vì đó là namespace của chính RoleBinding",
              "Only in ci, because rights always stay where the ServiceAccount lives|||Chỉ ở ci, vì quyền luôn nằm ở nơi ServiceAccount đang sống"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The binding decides the scope: a RoleBinding that points to a ClusterRole grants its rules only inside the namespace of the RoleBinding. The word \"Cluster\" is the tempting trap; cluster-wide rights would need a ClusterRoleBinding. A subject may well come from another namespace.|||Phạm vi do binding quyết định: RoleBinding trỏ ClusterRole chỉ trao luật trong namespace của RoleBinding. Phương án hấp dẫn nhất dựa vào chữ “Cluster”; muốn toàn cụm phải dùng ClusterRoleBinding. Còn người nhận quyền hoàn toàn có thể thuộc namespace khác."
          },
          {
            "question": "A program gets: Forbidden … User \"system:serviceaccount:shop:report\" cannot get resource \"pods/log\" in API group \"\" in the namespace \"shop\". Its Role, already bound correctly, allows get and list on pods. What is the right fix?|||Một chương trình nhận lỗi: Forbidden … User \"system:serviceaccount:shop:report\" cannot get resource \"pods/log\" in API group \"\" in the namespace \"shop\". Role của nó, đã gắn đúng, cho get và list trên pods. Sửa thế nào cho đúng?",
            "options": [
              "Add a rule: apiGroups [\"\"], resources [\"pods/log\"], verbs [\"get\"]|||Thêm một luật: apiGroups [\"\"], resources [\"pods/log\"], verbs [\"get\"]",
              "Add the verb \"logs\" to the existing rule on resources [\"pods\"]|||Thêm động từ \"logs\" vào luật đang có trên resources [\"pods\"]",
              "Bind cluster-admin to that ServiceAccount, then narrow it down later|||Gắn cluster-admin cho ServiceAccount đó, sau này rảnh thì thu hẹp lại",
              "Add a rule: apiGroups [\"\"], resources [\"logs\"], verbs [\"get\"]|||Thêm một luật: apiGroups [\"\"], resources [\"logs\"], verbs [\"get\"]"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "pods/log is a subresource and must be named on its own; permission on pods does not include it. Adding a \"logs\" verb feels natural because the command is kubectl logs, but the request is the verb get on pods/log. cluster-admin silences the error by handing over the whole cluster.|||pods/log là tài nguyên con, phải ghi riêng; có quyền trên pods không kéo theo nó. Thêm động từ \"logs\" nghe hợp lý vì lệnh tên là kubectl logs, nhưng yêu cầu thật là động từ get trên pods/log. Gắn cluster-admin thì hết lỗi bằng cách giao cả cụm."
          },
          {
            "question": "Namespace shop has a deny-all policy for both directions and a policy opening DNS. You then add an Ingress policy letting app=api reach app=postgres on TCP 5432. The CNI enforces policies, yet api still times out. What is missing?|||Namespace shop có policy chặn hết cả hai chiều và một policy mở DNS. Bạn thêm policy Ingress (chiều vào) cho app=api tới app=postgres ở TCP 5432. CNI (phần mềm mạng) có thực thi policy, vậy mà api vẫn hết giờ chờ. Còn thiếu gì?",
            "options": [
              "An egress rule on postgres, so that its reply packets can travel back to api|||Một luật egress trên postgres, để gói trả lời của nó đi ngược về được api",
              "Removing deny-all, because a deny policy always wins over a later allow policy|||Gỡ deny-all, vì policy chặn luôn thắng một policy cho phép được thêm sau",
              "Selecting the Service named postgres instead of selecting Pods by label|||Chọn thẳng Service tên postgres thay vì chọn Pod theo nhãn",
              "An egress rule on api that allows traffic to app=postgres on TCP 5432|||Một luật egress (chiều ra) trên api, cho tới app=postgres ở TCP 5432"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A Pod-to-Pod connection needs both ends: egress of the source and ingress of the destination. Only the second was opened. The reply of an allowed connection returns by itself, so an egress rule on postgres is not needed. Policies only add up; there is no order and no \"deny wins\".|||Một kết nối Pod tới Pod cần mở cả hai đầu: egress của bên gọi và ingress của bên nhận. Mới mở đầu thứ hai. Gói trả lời của kết nối đã được phép thì tự đi về, nên không cần egress trên postgres. Các policy chỉ cộng dồn, không có thứ tự, không có chuyện “chặn thắng”."
          },
          {
            "question": "In namespace shop, a policy selects app=api. Its single ingress rule has two list items under from: \"- namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: monitoring}}\" and, with its own dash, \"- podSelector: {matchLabels: {app: prometheus}}\", port 3000. Who may connect?|||Ở namespace shop, một policy chọn app=api. Luật ingress duy nhất của nó có hai phần tử dưới from: \"- namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: monitoring}}\" và, có dấu gạch riêng, \"- podSelector: {matchLabels: {app: prometheus}}\", cổng 3000. Ai nối vào được?",
            "options": [
              "Only Pods labelled app=prometheus that run inside namespace monitoring|||Chỉ Pod mang nhãn app=prometheus và đang chạy trong namespace monitoring",
              "Every Pod in monitoring, plus Pods labelled app=prometheus in shop|||Mọi Pod trong monitoring, cộng thêm Pod nhãn app=prometheus trong shop",
              "Every Pod labelled app=prometheus, in whichever namespace it runs|||Mọi Pod nhãn app=prometheus, bất kể nó chạy ở namespace nào",
              "Every Pod in monitoring and no one else, since the second item is ignored|||Mọi Pod trong monitoring và không ai khác, vì phần tử thứ hai bị bỏ qua"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Two dashes mean two peers joined by OR. A podSelector standing alone looks only in the namespace of the policy. The first option is what you get when both selectors sit in ONE item (AND) — one dash makes the difference. Here anyone who can create a Pod labelled app=prometheus in shop is let in.|||Hai dấu gạch là hai nguồn nối bằng HOẶC. podSelector đứng một mình chỉ tìm trong namespace của policy. Phương án đầu là kết quả khi hai bộ chọn nằm chung MỘT phần tử (VÀ): khác nhau đúng một dấu gạch. Với bản này, ai tạo được Pod nhãn app=prometheus trong shop cũng được vào."
          },
          {
            "question": "A Pod runs as UID 1000 with capabilities.drop: [\"ALL\"]. After you add readOnlyRootFilesystem: true, the app fails with \"EROFS: read-only file system\" while writing /tmp/upload.tmp. Which fix keeps the root filesystem read-only?|||Một Pod chạy bằng UID 1000, có capabilities.drop: [\"ALL\"] (bỏ hết các mẩu quyền của root). Sau khi thêm readOnlyRootFilesystem: true (hệ tệp gốc chỉ đọc), app hỏng với lỗi \"EROFS: read-only file system\" khi ghi /tmp/upload.tmp. Sửa nào vẫn giữ được hệ tệp gốc chỉ đọc?",
            "options": [
              "Mount an emptyDir volume at /tmp, so only that directory becomes writable|||Gắn một volume emptyDir vào /tmp, để chỉ riêng thư mục đó ghi được",
              "Remove capabilities.drop: [\"ALL\"], so the process may write to /tmp again|||Bỏ capabilities.drop: [\"ALL\"], để tiến trình ghi lại được vào /tmp",
              "Run chmod 1777 /tmp in the Dockerfile, so every user may write there|||Chạy chmod 1777 /tmp trong Dockerfile, để người dùng nào cũng ghi được",
              "Set runAsUser: 0, so the process runs as root and may write anywhere|||Đặt runAsUser: 0, để tiến trình chạy bằng root và ghi được mọi nơi"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A volume is mounted separately from the image filesystem, so an emptyDir at /tmp is writable while everything else stays read-only; restricted allows this volume type. Its content is lost when the Pod is deleted, so keep no lasting data there. EROFS means the filesystem itself is read-only: file modes (chmod), root and capabilities do not change that. Dropping \"ALL\" is required by restricted, so keep it.|||Volume được gắn riêng, tách khỏi hệ tệp của ảnh, nên emptyDir (thư mục tạm sống cùng Pod) ở /tmp ghi được còn mọi nơi khác vẫn chỉ đọc; mức restricted cho phép loại volume này. Pod bị xoá thì nội dung mất, nên đừng để dữ liệu cần giữ ở đó. EROFS nghĩa là chính hệ tệp đang chỉ đọc: chmod, root hay capability (mẩu quyền của root) đều không đổi được điều đó. drop \"ALL\" là điều restricted đòi, hãy giữ nguyên."
          },
          {
            "question": "A Pod passes restricted admission but shows CreateContainerConfigError: \"image has non-numeric user (node), cannot verify user is non-root\". In this image, user node has UID 1000. Which change fixes it and keeps the Pod restricted?|||Một Pod qua được cửa restricted nhưng báo CreateContainerConfigError: \"image has non-numeric user (node), cannot verify user is non-root\". Trong ảnh này người dùng node có UID 1000. Sửa nào chạy được mà Pod vẫn đạt restricted?",
            "options": [
              "Remove runAsNonRoot, since the Dockerfile already switches away from root|||Bỏ runAsNonRoot, vì Dockerfile đã tự đổi sang người dùng khác root rồi",
              "Add readOnlyRootFilesystem: true so the image cannot change its own user|||Thêm readOnlyRootFilesystem: true để ảnh không tự đổi được người dùng",
              "Set runAsUser: 1000, so the kubelet gets a numeric, non-zero user ID|||Đặt runAsUser: 1000, để kubelet có một số UID cụ thể và khác 0",
              "Relabel the namespace to privileged, so the kubelet stops checking the user|||Đổi nhãn namespace sang privileged, để kubelet thôi kiểm người dùng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "runAsNonRoot is a check, and a user name does not tell the kubelet the UID; runAsUser: 1000 (or USER 1000 in the Dockerfile) does. Removing runAsNonRoot makes it start but fails restricted. The namespace label drives admission, not this kubelet check.|||runAsNonRoot là chốt kiểm, mà một cái tên không cho kubelet biết UID; runAsUser: 1000 (hoặc USER 1000 trong Dockerfile) thì có. Bỏ runAsNonRoot thì chạy được nhưng trượt restricted. Nhãn namespace điều khiển cửa admission, không điều khiển phép kiểm này của kubelet."
          },
          {
            "question": "A thief steals a registry token that can push to ghcr.io/shopteam/ (not the team's signing key or CI identity) and pushes a backdoored api image. An update bot writes its sha256 digest into the manifest. The scan reports no CVE. Which check can still refuse the Pod?|||Kẻ gian trộm được token registry (thẻ đăng nhập kho ảnh) có quyền đẩy vào ghcr.io/shopteam/, nhưng không có khoá ký hay danh tính CI của nhóm, rồi đẩy lên một ảnh api cài cửa hậu. Bot cập nhật ghi digest sha256 của nó vào manifest. Quét ảnh không thấy CVE (lỗ hổng đã công bố). Lớp nào vẫn từ chối được Pod?",
            "options": [
              "A vulnerability scan that blocks the deploy on any critical CVE it finds|||Bước quét lỗ hổng, chặn deploy khi thấy bất kỳ CVE mức nghiêm trọng nào",
              "Signature verification at admission, trusting only the team key or identity|||Kiểm chữ ký lúc admission, chỉ tin khoá hoặc danh tính ký của nhóm",
              "A rule that every image must be pinned by a sha256 digest, not by a tag|||Luật bắt mọi ảnh phải ghim bằng digest sha256, không được dùng tag",
              "A startsWith('ghcr.io/shopteam/') rule on every image in the Pod|||Luật startsWith('ghcr.io/shopteam/') áp lên mọi ảnh trong Pod"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A signature answers \"who vouched for exactly this content?\". The thief can push but cannot sign as the team, so a webhook such as Kyverno finds no trusted signature and refuses. The scan only compares the image with known flaws; the digest only fixes which content runs, here the thief's; the prefix only names the repository, where the thief can write. This fails if the key or build pipeline is stolen too. The policy must match this repository and cover every container type; the lesson 8.4 sample checks images.containers only, not init containers.|||Chữ ký trả lời câu “ai đứng ra bảo đảm đúng nội dung này?”. Kẻ trộm đẩy được ảnh nhưng không ký được thay nhóm, nên webhook (dịch vụ được API server hỏi trước khi nhận) như Kyverno không thấy chữ ký đáng tin và từ chối. Quét ảnh chỉ so với lỗ hổng đã biết; digest chỉ chốt nội dung nào sẽ chạy, ở đây là của kẻ trộm; tiền tố chỉ nói tên kho, nơi kẻ đó đang ghi được. Nếu khoá ký hoặc máy build cũng bị chiếm thì lớp này thua. Chính sách phải khớp đúng kho ảnh này và phủ mọi loại container; mẫu ở bài 8.4 chỉ kiểm images.containers, chưa kiểm init container."
          },
          {
            "question": "On Monday the team switches an image policy, which matches creating and updating Pods, to Deny. Several running Pods use images that break it, yet all stay Running. What should the team expect?|||Thứ Hai, nhóm chuyển một chính sách ảnh, vốn khớp việc tạo và sửa Pod, sang Deny (từ chối). Vài Pod đang chạy dùng ảnh vi phạm, nhưng tất cả vẫn Running. Nhóm nên chờ đợi điều gì?",
            "options": [
              "Those Pods are evicted one by one as the policy rescans the cluster|||Các Pod đó sẽ bị đuổi dần khi chính sách quét lại toàn cụm",
              "They run until a container crashes; the kubelet restart is then refused|||Chúng chạy tới khi container crash; lúc đó kubelet khởi động lại sẽ bị từ chối",
              "Their Deployments are exempt for good, as they existed before the policy|||Deployment của chúng được miễn vĩnh viễn, vì đã có từ trước chính sách",
              "They keep running, but replacement Pods after a drain will be refused|||Chúng vẫn chạy, nhưng Pod thay thế sau khi drain node sẽ bị từ chối"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "This image policy is evaluated only on requests to create or update a Pod; admission does not rescan Pods that are already running. A container restarted in place by the kubelet sends no such request. The failure arrives later, when a new Pod is needed (drain, deletion, scale up, rollout). So list the running images and the manifests in Git before turning Deny on.|||Chính sách ảnh này chỉ được xét khi có yêu cầu tạo hoặc sửa Pod; admission không quét lại Pod đang chạy. kubelet khởi động lại container tại chỗ thì không gửi yêu cầu đó. Sự cố đến muộn, lúc cần Pod mới (drain tức rút Pod khỏi node, xoá Pod, tăng bản sao, rollout). Vì vậy phải rà ảnh đang chạy và manifest trong Git trước khi bật Deny."
          }
        ]
      },
    },
  ],
};
